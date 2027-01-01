# GitHub の Mac の 1回目（ios/ci/run.sh の P1：selftest.js の phase1 → 説明書 → もどる）を 手元の ブラウザで なぞる（第4.251版）
#   run 229（第4.251版）：単勝5連勝タブの #w5Win0 が なくなった（App Store版は 予約した 記録の「結果を入れる」の 中に 1着の 欄）ので、
#     テンキーの 手順が 印（numpad）を 出さずに 終わり、Mac は その 印を 90秒 待って 1回目を とちゅうで やめた（iPhone・iPad とも。そのあとの 手順と report-1 の 行が ぜんぶ 出なかった）
#   ① 印と 報告が run.sh の P1 と 同じ 順で ぜんぶ 出る（多くても 少なくても Mac は 止まる）・とちゅうで こわれない（report-crash が ない）
#   ② テンキー（run.sh の NUMPY）・丸い ボタンの 列（FABPY）・使い方（HELPPY）・第4.252版：単勝5連勝の 予約の お知らせの 時刻（NTFPY）の 行が OK
#   ③ ためしの 単勝5連勝の 予約は 最後に 消える（記録の 数は 前と 同じ）
#   ④ 前の selftest.js（run 229 の 形）だと ①で numpad が 出ない ことを この なぞり方で 見つけられる
#   python3 test_ci_p1.py
import json, os, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
SRV = os.path.join(W, 'srv_cip1'); PORT = 8891; STORE = f'http://localhost:{PORT}/STORE/'
OCR = os.path.join(W, 'ios', 'ci', 'ocr')
RUN_SH = open(os.path.join(W, 'ios', 'ci', 'run.sh'), encoding='utf8').read()
ST_JS = open(os.path.join(W, 'ios', 'ci', 'selftest.js'), encoding='utf8').read()
OLD_JS = subprocess.run(['git', 'show', '0dd5132c:source/ios/ci/selftest.js'], capture_output=True, text=True).stdout      # 第4.251版の はじめ（run 229 で 動いた 形）
P1 = re.search(r'^P1="([^"]+)"', RUN_SH, re.M).group(1).split()
ADDED = ('ks-news-big', 'ks-car-sd', 'w5-edit', 'fx-share', 'rsv-ok', 'app-note', 'ty-ask', 'ty-3t')      # 第4.253版・第4.254版で 足した 印（前の selftest.js は 出さない：④ は これを ぬいた 順で 見る）
P1_OLD = [x for x in P1 if x not in ADDED]
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


def snippet(name):
    """run.sh の 中の Python（NAME='…'）"""
    return RUN_SH.split(name + "='\n")[1].split("\n'\n")[0]


def inline(label, rep='iphone-report-1.json'):
    """run.sh の 中の 1行 まとめの Python（say "   <label>: $(python3 -c '…' "$OUT/<rep>" 2>&1)"：第4.264版）"""
    return RUN_SH.split('say "   ' + label + ": $(python3 -c '\n")[1].split("\n' \"$OUT/" + rep + '"')[0]


shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'STORE')], check=True, stdout=subprocess.DEVNULL, env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, TARGET='app'))
for fn in os.listdir(os.path.join(SRV, 'STORE')):
    if fn.endswith('.html'):
        p = os.path.join(SRV, 'STORE', fn); raw = open(p, encoding='utf8').read()
        if "window.__NATIVE = location.protocol === 'tengel:';" in raw: open(p, 'w', encoding='utf8').write(raw.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)

# アプリ（Swift）の にせもの（test_reset_all.py と 同じ 形）＋ テストの 合図（selftest：mark-*.txt・report-*.json）を 受け取る
FAKE = """
window.__NATIVE_INFO = { version: '1.0', build: '7', device: 'phone' };
window.webkit = { messageHandlers: { tengel: { postMessage: function (m) {
  window.__py({ id: m.id, name: m.name, payload: m.payload && m.payload.data ? null : m.payload }).then(function (v) { if (m.id > 0 && window.__nativeReply) window.__nativeReply(m.id, true, v); });
} } } };
window.__LOGIN_AUTO = true;
"""


class Native:
    def __init__(self):
        self.markers, self.backup, self.items, self.auth = {}, None, [], 'notDetermined'
        self.files, self.order = {}, []

    def handle(self, source, m):
        name, P = m.get('name'), m.get('payload') or {}
        if name == 'selftest':
            self.files[P.get('file')] = P.get('text'); self.order.append(P.get('file')); return True
        if name == 'backup': self.backup = P.get('text'); return True
        if name == 'marker':
            op, key = P.get('op'), P.get('key')
            if op == 'set': self.markers[key] = P.get('value', '1'); return {'ok': True}
            if op == 'del': self.markers.pop(key, None); return {'ok': True}
            v = self.markers.get(key); return {'ok': True, 'has': v is not None, 'value': v}
        if name == 'notify':
            op = P.get('op')
            if op == 'status': return {'ok': True, 'auth': self.auth}
            if op == 'permission': self.auth = 'authorized'; return {'ok': True, 'granted': True, 'auth': self.auth}
            if op == 'sync': self.items = P.get('items') or []; return {'ok': True, 'scheduled': len(self.items), 'auth': self.auth}
            if op == 'opened': return {'ok': True, 'opened': None}
            return {'ok': True, 'list': self.items}
        if name == 'iap':
            return {'ok': True, 'products': []} if P.get('op') == 'products' else {'ok': True, 'list': [], 'current': [], 'unfinished': [], 'active': []}
        if name == 'zoom': return {'zoom': 1, 'pinch': not P.get('lock')}
        return True


def names(order):
    """mark-<名前>.txt → <名前>・report-<名前>.json → report-<名前>（run.sh の P1 の 書き方）"""
    return [f[5:-4] if f.startswith('mark-') else f[:-5] for f in order]


def run_p1(b, st_js, dev, stop_bad=False, limit=1800, exp=None):
    exp = exp or P1
    N = Native()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo')
    ctx.expose_binding('__py', N.handle)
    ctx.route('**/__native/autobackup.json', lambda route: route.fulfill(status=200, content_type='application/json', body=N.backup) if N.backup else route.fulfill(status=404, body='not found'))
    ctx.route('**/__selftest/*.jpg', lambda route: route.fulfill(status=200, content_type='image/jpeg', body=open(os.path.join(OCR, route.request.url.split('/__selftest/')[1].split('?')[0]), 'rb').read())
              if os.path.exists(os.path.join(OCR, route.request.url.split('/__selftest/')[1].split('?')[0])) else route.fulfill(status=404, body='no'))
    # Mac は 印（mark-<名前>.txt）を 見つけて 写真を 撮ってから ack-<名前>.txt を 置く → ここでは 印が 出て いれば すぐ 返す
    ctx.route('**/__selftest/ack-*.txt', lambda route: route.fulfill(status=200, body='ok') if ('mark-' + route.request.url.split('/ack-')[1].split('?')[0]) in N.files else route.fulfill(status=404, body='no'))
    ctx.add_init_script(FAKE)
    # アプリの ページ（STORE/ の 中）だけ（はじめの about:blank では sessionStorage が 読めない：Mac の アプリも 自分の ページ だけに 入れる）
    ctx.add_init_script("if (location.pathname.indexOf('/STORE/') === 0) {\n" + f"window.__ST_PHASE = 1; window.__ST_DEVICE = '{dev}';\n" + st_js + "\n}")
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(STORE)
    t0 = last = time.time(); n = 0; why = 'limit'
    while time.time() - t0 < limit:
        pg.wait_for_timeout(500)
        if len(N.order) != n: n = len(N.order); last = time.time()
        if 'report-back.json' in N.files: why = 'done'; break
        if [f for f in N.files if f.startswith('report-crash')]: why = 'crash'; break
        got = names(N.order)
        if stop_bad and got != exp[:len(got)]: why = 'order'; break
        if time.time() - last > 150: why = 'stalled'; break
    secs = round(time.time() - t0)
    bets = pg.evaluate("() => window.TengelLocal ? TengelLocal.mem.bets.size : null") if why != 'crash' else None
    ctx.close()
    return N, why, secs, errs, bets


try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        print('■ ① いまの selftest.js：1回目（iPhone）の 印と 報告が P1 の 順で ぜんぶ 出る')
        N, why, secs, errs, bets = run_p1(b, ST_JS, 'iphone')
        got = names(N.order); miss = [x for x in P1 if x not in got]; extra = [x for x in got if x not in P1]
        for k in [f for f in N.files if f.startswith('report-crash')]: print('   ' + k + '：' + str(N.files[k])[:900])
        bad = next((i for i, (a, c) in enumerate(zip(got, P1)) if a != c), None)
        check(why == 'done' and got == P1 and not [f for f in N.files if f.startswith('report-crash')],
              f'{len(got)}/{len(P1)}こ・{secs}秒・{why}（足りない {miss[:5]}・多い {extra[:5]}・順が ちがう 所 {bad if bad is None else (bad, got[bad], P1[bad])}）')
        r1 = json.loads(N.files.get('report-1.json') or '{}')
        os.makedirs(os.path.join(SRV, 'ci'), exist_ok=True); f1 = os.path.join(SRV, 'ci', 'r1.json'); json.dump(r1, open(f1, 'w'), ensure_ascii=False)
        print('■ ② run.sh の 行（テンキー・丸い ボタンの 列・使い方・お知らせの時刻）')
        for nm in ('NUMPY', 'FABPY', 'HELPPY', 'NTFPY', 'W5EPY', 'LEGALPY', 'ROKPY', 'TYPY'):      # 第4.252版：単勝5連勝の 予約の お知らせの 時刻（NTFPY）・第4.254版：単勝5連勝の ページで 入力（W5EPY）・第4.257版：サブスクの 所の 利用規約・プライバシーポリシー（LEGALPY）
            o = subprocess.run(['python3', '-c', snippet(nm), f1], capture_output=True, text=True); out = (o.stdout + o.stderr).strip()
            check(o.returncode == 0 and out.endswith('-> OK'), f'{nm}：{out[:260]}')
        # 第4.264版：ログインボーナスは 窓の「受け取る」を タップした ときに 入る（ポイントの 知らせ）→ 上の絵は 夕焼けの まま すぐ 動く
        #   （run 251：買って いない 夕焼けを 着せた まま 受け取る → 着せ替えが いつもの に もどして 動き 0 ＝ CHECK。selftest.js が 夕焼けを 0P で 解放ずみに する）
        o = subprocess.run(['python3', '-c', inline('kisekae seen'), f1], capture_output=True, text=True); out = (o.stdout + o.stderr).strip()
        ks1 = r1.get('kisekae') or {}
        check(o.returncode == 0 and 'login-bonus pause True run 0 / OK tap run' in out and ' ks sunset' in out and out.endswith('-> OK') and ks1.get('openSunset') is True,
              f'kisekae seen（ログインボーナスの 受け取る のあとも 夕焼けの 上の絵が 動く）：{out[:300]}・夕焼けの 解放 {ks1.get("openSunset")}')
        np, cl = r1.get('numpad') or {}, r1.get('w5Clean') or {}
        print('■ ③ ためしの 単勝5連勝の 予約は 消える')
        check(cl.get('had') is True and cl.get('gone') is True and cl.get('row') is False and np.get('n') == 5 and str(np.get('id', '')).startswith('w5w-'),
              f'1着の 欄 {np.get("n")}こ（{np.get("id")}）→ 消したあと 記録に ない・一覧にも ない（{cl}）・最後の 記録の 数 {bets}')
        # 消した あとに 記録の 数が もどる（ためしの 予約を 入れる 前と 同じ）
        check(isinstance(cl.get('before'), int) and cl.get('bets') == cl.get('before') and (r1.get('save') or {}).get('bets', 0) >= 1,
              f'記録の 数：ためしの 予約の 前 {cl.get("before")} → 消したあと {cl.get("bets")}（判定画面で 予約した 記録 {(r1.get("save") or {}).get("bets")}）')
        b5 = [e for e in errs if 'w5' in e.lower() or 'win5' in e.lower()]
        check(not b5, f'ページの エラーに 単勝5連勝の ものが ない（{b5[:2]}）')

        print('■ ④ 前の selftest.js（run 229の形）：この なぞり方で numpad が出ない ことが わかる')
        check('#w5Win0' in OLD_JS and 'w5Try' not in OLD_JS, '前の selftest.js を 読めた（#w5Win0 を使う 形）')
        N0, why0, secs0, _, _ = run_p1(b, OLD_JS, 'iphone', stop_bad=True, exp=P1_OLD)
        g0 = names(N0.order); i0 = P1_OLD.index('numpad')
        check(why0 == 'order' and g0[:i0] == P1_OLD[:i0] and len(g0) > i0 and g0[i0] != 'numpad' and all(x in P1 for x in ADDED),
              f'{i0}こ目（numpad）の かわりに「{g0[i0] if len(g0) > i0 else "—"}」が 来る（{secs0}秒・{why0}）＝Mac はnumpad を待って 止まる（run 229 と同じ）')
        b.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)
print()
if fails:
    print(f'NG {len(fails)}'); [print('  - ' + f) for f in fails]; sys.exit(1)
print('ALL OK')
