# 第4.262版：テスト用の にせの サーバー（Firebase の 名前なしの ログイン・Firestore の REST の かわり）
#   ・server/firestore.rules と 同じ 決まりを Python で まねる（get・list・create・update・delete・exists は 書く 前の 中身で 見る）
#   ・アプリの 画面の ファイルも 同じ 所から 出す（/__srv/ の 下が サーバー）→ 2つの ブラウザが 同じ サーバーを 使う
#   ・にせの Server.swift（test_v262.py の SRVSIM）が fetch('/__srv/signup' 'fs' 'drop') で よぶ
#   python3 -c "import srvsim; srvsim.selftest()" で 決まりだけ たしかめる
import json, os, re, threading, time, random, string
from datetime import datetime, timezone
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

ABC = string.ascii_letters + string.digits


def _uid():
    return ''.join(random.choice(ABC) for _ in range(28))


def _now():
    return datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.%fZ')


def _err(code, status, msg):
    return code, {'error': {'code': code, 'message': msg, 'status': status}}


class Store:
    def __init__(self):
        self.docs = {}          # 'pub/U' → {'fields': {...}, 'updateTime': ...}
        self.users = set()
        self.log = []           # (uid, op, path, ok)
        self.lock = threading.Lock()
        self.fail = None        # テスト：次の 書きこみを わざと 失敗させる（'net'）

    # ---------- 決まり（server/firestore.rules）----------
    @staticmethod
    def is_uid(s):
        return isinstance(s, str) and re.fullmatch(r'[A-Za-z0-9]{20,40}', s) is not None

    @staticmethod
    def val(d, k):
        v = (d or {}).get(k)
        if not isinstance(v, dict): return None
        if 'stringValue' in v: return v['stringValue']
        if 'timestampValue' in v: return ('TS', v['timestampValue'])
        return ('X', json.dumps(v))

    def allow(self, op, path, uid, after, before, pre, req_ts):
        """op：get・list・create・update・delete。after／before＝fields（REST の 形）。pre＝書く 前の docs"""
        if not uid: return False
        seg = path.split('/')
        ex = lambda p: p in pre
        keys = set((after or {}).keys())
        stamped = lambda: self.val(after, 'at') == ('TS', req_ts)
        if seg[0] == 'codes' and len(seg) == 2:
            if op == 'get': return True
            if op == 'create': return re.fullmatch(r'[A-HJ-NP-Z2-9]{8}', seg[1]) is not None and keys <= {'u'} and self.val(after, 'u') == uid
            if op == 'delete': return before is not None and self.val(before, 'u') == uid
            return False
        if seg[0] == 'pub' and len(seg) == 2:
            o = seg[1]
            if op == 'get': return o == uid or ex(f'users/{o}/friends/{uid}')
            if op in ('create', 'update'):
                s = self.val(after, 's')
                return o == uid and keys <= {'s', 'at'} and isinstance(s, str) and len(s) <= 200000 and stamped()
            if op == 'delete': return o == uid
            return False
        if seg[0] == 'users' and len(seg) == 4 and seg[2] == 'friends':
            o, f = seg[1], seg[3]
            asked = lambda frm, to: ex(f'reqs/{to}_{frm}')
            if op == 'list': return o == uid
            if op == 'get': return o == uid or f == uid
            if op in ('create', 'update'): return o != f and keys <= {'at'} and stamped() and ((o == uid and asked(f, uid)) or (f == uid and asked(o, uid)))
            if op == 'delete': return o == uid or f == uid
            return False
        if seg[0] == 'users' and len(seg) == 4 and seg[2] == 'blocks':
            o, b = seg[1], seg[3]
            if op in ('get', 'list', 'delete'): return o == uid
            if op == 'create': return o == uid and b != o and keys <= {'at'} and stamped()
            return False
        if seg[0] == 'reqs' and len(seg) == 2:
            parts = seg[1].split('_')
            side = len(parts) == 2 and (parts[0] == uid or parts[1] == uid)
            if op in ('get', 'delete'): return side
            if op == 'create':
                t, f, n, i = (self.val(after, k) for k in ('t', 'f', 'n', 'i'))
                return (keys <= {'t', 'f', 'n', 'i', 'at'} and f == uid and self.is_uid(t) and t != uid and seg[1] == f'{t}_{uid}'
                        and isinstance(n, str) and 0 < len(n) <= 64 and isinstance(i, str) and re.fullmatch(r'f[0-9a-f]{16}', i) is not None
                        and stamped() and not ex(f'users/{t}/blocks/{uid}'))
            return False
        if seg[0] == 'reports' and len(seg) == 2:
            if op == 'create':
                w = self.val(after, 'w')
                return keys <= {'f', 't', 'w', 'at'} and self.val(after, 'f') == uid and self.is_uid(self.val(after, 't')) and isinstance(w, str) and len(w) <= 160 and stamped()
            return False
        return False

    # ---------- REST ----------
    def doc_json(self, path):
        d = self.docs[path]
        return {'name': f'projects/tengel-test/databases/(default)/documents/{path}', 'fields': d['fields'], 'createTime': d['c'], 'updateTime': d['u']}

    def fs(self, uid, m, p, b, q):
        with self.lock:
            if uid not in self.users: return _err(401, 'UNAUTHENTICATED', 'no user')
            if not re.fullmatch(r'(/[A-Za-z0-9_-]{1,128}){0,8}(:commit|:runQuery|:batchGet)?', p or ''):
                return _err(400, 'INVALID_ARGUMENT', 'path')
            if p == ':commit' and m == 'POST': return self.commit(uid, (b or {}).get('writes') or [])
            if p == ':runQuery' and m == 'POST': return self.query(uid, (b or {}).get('structuredQuery') or {})
            path = p.lstrip('/')
            seg = path.split('/')
            if m == 'GET' and len(seg) % 2 == 0:
                ok = self.allow('get', path, uid, None, self.docs.get(path, {}).get('fields') if path in self.docs else None, self.docs, None)
                self.log.append((uid, 'get', path, ok))
                if not ok: return _err(403, 'PERMISSION_DENIED', 'Missing or insufficient permissions.')
                if path not in self.docs: return _err(404, 'NOT_FOUND', 'No document to get.')
                return 200, self.doc_json(path)
            if m == 'GET' and len(seg) % 2 == 1:
                ok = self.allow('list', path + '/x', uid, None, None, self.docs, None)
                self.log.append((uid, 'list', path, ok))
                if not ok: return _err(403, 'PERMISSION_DENIED', 'Missing or insufficient permissions.')
                kids = sorted(k for k in self.docs if k.startswith(path + '/') and k.count('/') == path.count('/') + 1)
                n = int((q or {}).get('pageSize') or 300)
                out = [self.doc_json(k) for k in kids[:n]]
                return 200, ({'documents': out} if out else {})
            if m == 'DELETE' and len(seg) % 2 == 0:
                before = self.docs.get(path, {}).get('fields') if path in self.docs else None
                ok = self.allow('delete', path, uid, None, before, self.docs, None)
                self.log.append((uid, 'delete', path, ok))
                if not ok: return _err(403, 'PERMISSION_DENIED', 'Missing or insufficient permissions.')
                self.docs.pop(path, None)
                return 200, {}
            return _err(400, 'INVALID_ARGUMENT', 'method')

    def commit(self, uid, writes):
        if self.fail == 'commit':
            self.fail = None
            return _err(503, 'UNAVAILABLE', 'try again')
        ts = _now(); pre = dict(self.docs); post = dict(self.docs)
        pfx = 'projects/tengel-test/databases/(default)/documents/'
        for w in writes:
            if 'delete' in w:
                name = w['delete']
                if not name.startswith(pfx): return _err(400, 'INVALID_ARGUMENT', 'name')
                path = name[len(pfx):]
                before = pre[path]['fields'] if path in pre else None
                ok = self.allow('delete', path, uid, None, before, pre, ts)
                self.log.append((uid, 'delete', path, ok))
                if not ok: return _err(403, 'PERMISSION_DENIED', 'Missing or insufficient permissions.')
                post.pop(path, None)
                continue
            up = w.get('update') or {}
            name = up.get('name', '')
            if not name.startswith(pfx): return _err(400, 'INVALID_ARGUMENT', 'name')
            path = name[len(pfx):]
            if len(path.split('/')) % 2: return _err(400, 'INVALID_ARGUMENT', 'doc path')
            fields = dict(up.get('fields') or {})
            for t in w.get('updateTransforms') or []:
                if t.get('setToServerValue') == 'REQUEST_TIME': fields[t['fieldPath']] = {'timestampValue': ts}
            exists = path in pre
            op = 'update' if exists else 'create'
            before = pre[path]['fields'] if exists else None
            ok = self.allow(op, path, uid, fields, before, pre, ts)
            self.log.append((uid, op, path, ok))
            if not ok: return _err(403, 'PERMISSION_DENIED', 'Missing or insufficient permissions.')
            cd = w.get('currentDocument') or {}
            if cd.get('exists') is False and exists: return _err(409, 'ALREADY_EXISTS', 'Document already exists')
            if cd.get('exists') is True and not exists: return _err(404, 'NOT_FOUND', 'No document to update')
            post[path] = {'fields': fields, 'c': pre[path]['c'] if exists else ts, 'u': ts}
        self.docs = post
        return 200, {'writeResults': [{'updateTime': ts} for _ in writes], 'commitTime': ts}

    def query(self, uid, sq):
        frm = (sq.get('from') or [{}])[0].get('collectionId')
        ff = ((sq.get('where') or {}).get('fieldFilter') or {})
        field = (ff.get('field') or {}).get('fieldPath'); value = (ff.get('value') or {}).get('stringValue')
        # 決まり：reqs の list は t か f が 自分 ＝ その 条件の 問い合わせ だけ
        ok = frm == 'reqs' and ff.get('op') == 'EQUAL' and field in ('t', 'f') and value == uid
        self.log.append((uid, 'list', f'reqs?{field}', ok))
        if not ok: return _err(403, 'PERMISSION_DENIED', 'Missing or insufficient permissions.')
        rows = [k for k in sorted(self.docs) if k.startswith('reqs/') and k.count('/') == 1 and self.val(self.docs[k]['fields'], field) == value]
        lim = int(sq.get('limit') or 100)
        ts = _now()
        if not rows: return 200, [{'readTime': ts}]
        return 200, [{'document': self.doc_json(k), 'readTime': ts} for k in rows[:lim]]

    def signup(self):
        with self.lock:
            u = _uid(); self.users.add(u); return u

    def drop(self, uid):
        with self.lock:
            self.users.discard(uid); return True


STORE = Store()


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def do_POST(self):
        if not self.path.startswith('/__srv/'):
            self.send_error(404); return
        n = int(self.headers.get('Content-Length') or 0)
        try:
            body = json.loads(self.rfile.read(n) or b'{}')
        except Exception:
            body = {}
        what = self.path[len('/__srv/'):]
        if what == 'signup':
            out = {'ok': True, 'uid': STORE.signup()}
        elif what == 'fs':
            st, b = STORE.fs(body.get('uid'), (body.get('m') or 'GET').upper(), body.get('p') or '', body.get('b'), body.get('q'))
            out = {'ok': 200 <= st < 300, 'status': st, 'body': b}
        elif what == 'drop':
            out = {'ok': True, 'gone': STORE.drop(body.get('uid'))}
        else:
            out = {'ok': False, 'why': 'op'}
        data = json.dumps(out).encode()
        self.send_response(200); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(data))); self.end_headers()
        self.wfile.write(data)


def serve(directory, port):
    """directory の ファイルと /__srv/ を 出す（別の スレッド）"""
    h = lambda *a, **k: Handler(*a, directory=directory, **k)
    srv = ThreadingHTTPServer(('127.0.0.1', port), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def selftest():
    S = Store(); a, b, c = S.signup(), S.signup(), S.signup()
    pfx = 'projects/tengel-test/databases/(default)/documents/'
    up = lambda p, f, create=False, at=True: dict({'update': {'name': pfx + p, 'fields': f}}, **({'updateTransforms': [{'fieldPath': 'at', 'setToServerValue': 'REQUEST_TIME'}]} if at else {}), **({'currentDocument': {'exists': False}} if create else {}))
    s = lambda v: {'stringValue': v}
    ok = lambda r: r[0] == 200
    assert ok(S.commit(a, [up('codes/ABCDEFGH', {'u': s(a)}, True, False)]))
    assert not ok(S.commit(b, [up('codes/ABCDEFGH', {'u': s(b)}, True, False)])), 'コードの 横どり'
    assert not ok(S.commit(b, [up('codes/abcdefgh', {'u': s(b)}, True, False)])), 'コードの 形'
    assert ok(S.commit(a, [up('pub/' + a, {'s': s('{}')})]))
    assert not ok(S.commit(b, [up('pub/' + a, {'s': s('{}')})])), '人の 近況を 書く'
    assert S.fs(b, 'GET', '/pub/' + a, None, None)[0] == 403, 'フレンドで ない 人の 近況'
    assert ok(S.commit(a, [up(f'reqs/{b}_{a}', {'t': s(b), 'f': s(a), 'n': s('あ'), 'i': s('f0123456789abcdef')}, True)]))
    assert not ok(S.commit(a, [up(f'users/{a}/friends/{b}', {})])), '申請した 人は つながりを 作れない'
    assert not ok(S.commit(c, [up(f'users/{c}/friends/{a}', {})])), '申請されて いない 人'
    assert ok(S.commit(b, [up(f'users/{b}/friends/{a}', {}), up(f'users/{a}/friends/{b}', {}), {'delete': pfx + f'reqs/{b}_{a}'}]))
    assert S.fs(b, 'GET', '/pub/' + a, None, None)[0] == 200, 'フレンドの 近況'
    assert S.fs(c, 'GET', f'/users/{a}/friends', None, None)[0] == 403
    assert ok(S.commit(c, [up(f'users/{c}/blocks/{a}', {}, True)]))
    assert not ok(S.commit(a, [up(f'reqs/{c}_{a}', {'t': s(c), 'f': s(a), 'n': s('あ'), 'i': s('f0123456789abcdef')}, True)])), 'ブロックされた 人の 申請'
    assert S.query(a, {'from': [{'collectionId': 'reqs'}], 'where': {'fieldFilter': {'field': {'fieldPath': 't'}, 'op': 'EQUAL', 'value': s(b)}}})[0] == 403, '人の 申請を 見る'
    assert ok(S.commit(a, [{'delete': pfx + f'users/{a}/friends/{b}'}, {'delete': pfx + f'users/{b}/friends/{a}'}]))
    assert S.fs(b, 'GET', '/pub/' + a, None, None)[0] == 403, '外した あと'
    assert ok(S.commit(a, [up('reports/r1', {'f': s(a), 't': s(c), 'w': s('other')}, True)]))
    print('srvsim selftest OK')
