# 第4.262版（2026.12.04-1）の テスト：ネットの フレンド（サーバー：Google の Firebase）
#   まさちゃん 2026/12/03 15:32「サーバーに接続する項目・フレンド申請、許可または拒否・フレンドの近況更新」・12/04 00:27「順番にやる 1.サーバーを作る」
#   ① コード：Server.swift（名前なしの ログイン・Firestore の REST・キーチェーン）・アプリの 窓口 server・つなぐ 先は 作る ときだけ（srv.json）・ルール（server/firestore.rules）・
#      friend_net.js（App Store版 だけ・字の 中に onclick など なし）・テーマの 字・公開の リポジトリに API キーが ない
#   ② サーバーが ない アプリ（CI の ビルド など）：「ネットのフレンド」は 出ない
#   ③ 2台（2つの ブラウザ）＋ にせの サーバー（srvsim.py：ルールも まねる）：始める → コード → 申請 → テロップ → 許可 → 近況 → 外す → ブロック → 解除 → 通報 →
#      名前の 字（タグに ならない）→ にせの 近況（フレンド番号の 横どり）→ コードを かえる → 近くで フレンドに なった 2人が 自動で ネットでも つながる → やめる（サーバーの データを 消す）→ 通信の 失敗
#   python3 test_v262.py
import json, os, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
sys.path.insert(0, W)
import srvsim
fails, errs = [], []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c:
        fails.append(label)


print('■ ① コード')
sw = open('ios/Tengel.swiftpm/Server.swift', encoding='utf8').read()
check('final class Server {' in sw and 'https://identitytoolkit.googleapis.com/v1/accounts:signUp' in sw and '"https://securetoken.googleapis.com/v1/token"' in sw and 'forHTTPHeaderField: "X-Goog-Api-Key"' in sw
      and 'https://identitytoolkit.googleapis.com/v1/accounts:delete' in sw and '"https://firestore.googleapis.com/v1/projects/\\(config.project)/databases/(default)/documents" + path' in sw,
      'Server.swift：名前なしの ログイン（signUp）・しるしの 更新（securetoken）・アカウントを 消す・Firestoreの REST・API キーは 見出しで（道に 入れない＝記録に 残らない）')
check('kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly' in sw and 'private static let hereKey = "tengel.server.here"' in sw and 'Self.kcDelete()' in sw and 'forResource: "srv", withExtension: "json"' in sw
      and '"^(/[A-Za-z0-9_-]{1,128}){0,8}(:commit|:runQuery|:batchGet)?$"' in sw and 'req.setValue(config.bundle, forHTTPHeaderField: "X-Ios-Bundle-Identifier")' in sw and 'if status == 401 && attempt == 0 { continue }' in sw,
      'Server.swift：ログインの しるしは キーチェーン（この端末 だけ・入れ直したら 新しい アカウント）・つなぐ 先は srv.json・道の 字を たしかめる・しるしが 古ければ 1回だけ 作り直す')
wv = open('ios/Tengel.swiftpm/TengelWebView.swift', encoding='utf8').read()
check('case "server":' in wv and 'let r = await Server.shared.handle(p)' in wv, 'TengelWebView.swift：窓口 server')
bp = open('build_pwa.py', encoding='utf8').read(); bi = open('build_ios.py', encoding='utf8').read()
check("for _f in ('friend_core.js', 'friend_net.js', 'friend.js'):" in bp, 'build_pwa.py：friend_net.js を friend.js の前に（App Store版 だけ）')
check("SRV_PLIST = os.environ.get('SRV_PLIST', '').strip()" in bi and "open(os.path.join(res, 'srv.json'), 'w', encoding='utf8')" in bi and "_srv['b'] == 'jp.tengel.app'" in bi,
      'build_ios.py：つなぐ 先（srv.json）は SRV_PLIST を わたしたときだけ（公開の リポジトリには入れない）')
gi = subprocess.run(['git', 'check-ignore', '-q', 'xt/GoogleService-Info.plist'], cwd=W).returncode == 0
leak = subprocess.run(['git', 'grep', '-l', '-E', 'AIza[0-9A-Za-z_-]{30,}'], cwd=W, capture_output=True, text=True).stdout.strip()
check(gi and not leak, f'GoogleService-Info.plist は git に 入らない（xt/）・リポジトリに API キーの 字が ない（{leak or "なし"}）')
rl = open('server/firestore.rules', encoding='utf8').read()
check("rules_version = '2';" in rl and 'match /codes/{code}' in rl and 'match /pub/{uid}' in rl and 'match /users/{uid}/friends/{fid}' in rl and 'match /users/{uid}/blocks/{bid}' in rl
      and 'match /reqs/{rid}' in rl and 'match /reports/{id}' in rl and "((uid == me() && asked(fid, me())) || (fid == me() && asked(uid, me())))" in rl
      and "!exists(/databases/$(database)/documents/users/$(request.resource.data.t)/blocks/$(me()));" in rl and 'allow list: if signedIn() && (resource.data.t == me() || resource.data.f == me());' in rl,
      'ルール：コード・近況（フレンド だけ 読める）・つながり（申請を 受けた 人が 作る）・ブロック・申請（ブロックされていたら 出せない）・通報')
srvsim.selftest()
fn = open('friend/friend_net.js', encoding='utf8').read(); fj = open('friend/friend.js', encoding='utf8').read(); fc = open('friend/friend_core.js', encoding='utf8').read()
check(not re.search(r'\son[a-z]+=', fn) and "if (!window.__NATIVE || !window.FriendCore) return;" in fn and 'window.FriendNetMake = function (H) {' in fn, 'friend_net.js：字の 中に onclick= など なし（CSP）・App Store版 だけ')
check("S.friends.forEach(f => { if (f.pk) lp[C.linkKey(f.pk)] = C.linkProof(f.pk, u); });" in fj and "const near = isHex(f.bk, 32) && isHex(f.pk, 32)" in fc and 'const isUid = v =>' in fc and 'checkUp' not in fc and 'matchToken' not in fc,
      'friend_core.js・friend.js：ネットだけのフレンド（近くの 鍵なし）は「同じ 人」の しるしに 使わない（空の 鍵の しるしを 作れない）・第4.267版：近くの 合図・更新の 申しこみは なくした')
sys.path.insert(0, 'legal'); import build_legal as BL
LG = json.load(open('legal/legal.json', encoding='utf8'))
pa, pw = BL.privacy(LG, 'app'), BL.privacy(LG, 'web')
check('<li><b>ネットのフレンド：</b>利用者がフレンドの画面でフレンドに見せる名前を保存したとき（名前を保存していれば、フレンドの画面を開いたとき）に、フレンドコードを作るため' in pa and 'Google LLC の Firebase（Firebase Authentication・Cloud Firestore）' in pa and '保存した近況は、フレンドになった相手だけが読めます' in pa
      and 'サーバーは日本国内のデータセンターにあります。' in pa and '「ネットのフレンドをやめる」で削除できます' in pa and '法令にもとづく場合を除き、第三者に提供しません' in pa and '利用者が「ネットのフレンド」を始めたときと、TENGERカードバトル・馬バトルの「通信対戦」を使ったときだけ' in pa
      and '改定：' + LG['revised'] in pa and 'ネットのフレンド' not in pw and '開発者が集めることも、受け取ることもありません。本アプリには、広告' in pw,
      'プライバシーポリシー（アプリ版）：ネットのフレンド（保存する もの・読める 人・場所・開発者が 見る とき・消し方・第三者）・改定 12月6日（第4.267版。Web版は そのまま）')
ma = open('manual/content_app.html', encoding='utf8').read(); mb = open('manual/build_manual.py', encoding='utf8').read()
check('<h3>フレンドになる</h3>' in ma and '「友達のフレンドコードで探す」に入れて' in ma and '<h3>近くの人とフレンドになる（その他）</h3>' in ma and 'ネットのフレンド フレンドコード 申請 ブロック 通報 サーバー' in mb, '説明書（アプリ版）：ネットのフレンド・検索の 言葉')
st = open('ios/ci/selftest.js', encoding='utf8').read(); rs = open('ios/ci/run.sh', encoding='utf8').read(); yml = open('ios/ci/ios.yml', encoding='utf8').read()
check('async function phaseServer(host) {' in st and '.then(function () { return phaseServer(true); })' in st and '.then(function () { return phaseServer(false); })' in st and "NET.click({ dataset: { fn: 'quit2' } });" in st
      and 'printf \'%s\' "$TENGEL_SRV" > "$PKG/Resources/srv.json"' in rs and "window.__ST_CODE = '$SCODE';" in rs and 'waitfile "$DH/Documents/report-6s.json" 420' in rs and "s/AIza[0-9A-Za-z_-]{20,}/AIza(hidden)/g" in rs
      and 'TENGEL_SRV: ${{ secrets.TENGEL_SRV }}' in yml and 'timeout-minutes: 130' in yml,
      'GitHub の Mac：秘密（TENGEL_SRV）が あるときだけ つなぐ 先を 入れる・2台で 始める → コードで申請 → 許可 → つながる → やめる（report-6s／7s）・結果から API キーの 字を 消す')
sys.path.insert(0, 'kisekae'); import build_fonts as BF
have = set(open(os.path.join('ios', 'fonts', 'ks', 'chars_body.txt'), encoding='utf8').read()); need = set(BF.body_chars()) - have
check("'friend/friend.js', 'friend/friend_net.js'):" in open('kisekae/build_fonts.py', encoding='utf8').read() and not need,
      f'テーマの しぼった 字：ネットのフレンドの 文も 入る（足りない 字 {len(need)}：{"".join(sorted(need))[:40]}）')

# ---------- アプリの 形で 動かす ----------
SRV = os.path.join(W, 'srv_v262'); PORT = 8862; APP = f'http://localhost:{PORT}/APP/'
SHOT = os.environ.get('SHOTS') or SRV
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
env0 = {k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(env0, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); page = open(pth, encoding='utf8').read()
assert "window.__NATIVE = location.protocol === 'tengel:';" in page
open(pth, 'w', encoding='utf8').write(page.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
man = open(os.path.join(SRV, 'APP', 'manual.html'), encoding='utf8').read()
check('友達のフレンドコードで探す' in man and 'フレンドコード' in man, 'アプリの 説明書に ネットのフレンド')
check(page.count('window.FriendNetMake = function (H) {') == 1 and page.index('window.FriendNetMake') < page.index('window.TengelFriend = {') and 'まさちゃん' not in page.split('window.FriendNetMake')[1][:30000],
      'アプリの index.html に ネットのフレンド（friend.js より 前・コメントは 外れる）')
NT = open(os.path.join(W, 'test_native.py'), encoding='utf8').read()
FAKE = re.search(r'\nFAKE = """(.*?)"""', NT, re.S).group(1)
FRSIM = re.search(r'\nFRSIM = r"""(.*?)"""', open(os.path.join(W, 'test_v260.py'), encoding='utf8').read(), re.S).group(1)
# にせの Server.swift：ログインの しるし（uid）は その ブラウザの localStorage（＝キーチェーンの かわり）。サーバーは srvsim（/__srv/）
SRVSIM = r"""
(function () {
  var KEY = '__srvSim';
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function post(what, body) { return fetch('/__srv/' + what, { method: 'POST', body: JSON.stringify(body || {}) }).then(function (r) { return r.json(); }); }
  window.__srvOps = [];
  async function handle(P) {
    window.__srvOps.push(P.op + (P.op === 'fs' ? ' ' + P.m + ' ' + P.p : ''));
    if (window.__srvNet) return { ok: false, why: 'net', msg: 'offline' };
    var s = load();
    if (P.op === 'info') return { ok: true, on: true, uid: s ? s.uid : '', p: 'tengel-test' };
    if (P.op === 'signin' || P.op === 'fs') {
      if (!s) { var r = await post('signup'); s = { uid: r.uid }; localStorage.setItem(KEY, JSON.stringify(s)); }
      if (P.op === 'signin') return { ok: true, uid: s.uid, p: 'tengel-test' };
      return post('fs', { uid: s.uid, m: P.m, p: P.p, b: P.b, q: P.q });
    }
    if (P.op === 'drop') { if (s) await post('drop', { uid: s.uid }); localStorage.removeItem(KEY); return { ok: true, gone: true }; }
    if (P.op === 'forget') { localStorage.removeItem(KEY); return { ok: true }; }
    return { ok: false, why: 'op' };
  }
  var tg = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.tengel, pm = tg && tg.postMessage;
  if (tg) tg.postMessage = function (m) {
    if (m && m.name === 'server') { handle(m.payload || {}).then(function (r) { window.__nativeReply(m.id, true, r); }); return; }
    return pm.call(this, m);
  };
})();
"""
GATE_GONE = "() => { const g = document.querySelector('#gate'); return !g || g.hidden || getComputedStyle(g).display === 'none'; }"
ST = srvsim.STORE


def boot(pg):
    pg.goto(APP); pg.wait_for_timeout(1500)
    if pg.locator('#gateGo').count(): pg.click('#gateGo'); pg.wait_for_timeout(700)
    pg.wait_for_function(GATE_GONE, timeout=10000); pg.wait_for_timeout(600)
    pg.wait_for_function("() => window.TengelFriend && document.querySelector('#frBtn') && document.querySelector('#setFriend')", timeout=10000)


def until(pg, js, ms=6000):
    try:
        pg.wait_for_function(js, timeout=ms); return True
    except Exception:
        return False


def pump(pages, ms):
    t0 = time.time()
    while time.time() - t0 < ms / 1000:
        moved = 0
        for a, b in ((pages[0], pages[1]), (pages[1], pages[0])):
            ms_ = a.evaluate('() => window.__frOut.splice(0)')
            if ms_: b.evaluate('(ms) => ms.forEach(m => window.__frIn(m))', ms_); moved += len(ms_)
        pages[0].wait_for_timeout(25 if moved else 60)


def pump_until(pages, js, ms, pg=None):
    t0 = time.time()
    while time.time() - t0 < ms / 1000:
        pump(pages, 120)
        if (pg or pages[0]).evaluate(js): return True
    return False


S_ = lambda pg: pg.evaluate("() => window.TengelFriend._t.S")
NETS = lambda pg: pg.evaluate("() => window.TengelFriend._t.S.net")
MSG = "() => { const m = document.querySelector('#frNetMsg') || document.querySelector('#frNet .frmsg'); return m ? m.textContent : ''; }"


def set_name(pg, nm):
    pg.click('#frBtn'); pg.wait_for_timeout(200); pg.fill('#frName', nm); pg.click('#frOv [data-fr=name]'); pg.wait_for_timeout(150)


def docs(prefix):
    return {k: v for k, v in ST.docs.items() if k.startswith(prefix)}


def fval(path, k):
    d = ST.docs.get(path); return (d['fields'].get(k) or {}).get('stringValue') if d else None


srv = srvsim.serve(SRV, PORT); time.sleep(0.4)
try:
    with sync_playwright() as p:
        br = p.chromium.launch()
        print('■ ② サーバーの ない アプリ（つなぐ 先なし）')
        c0 = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
        c0.add_init_script(FAKE); c0.add_init_script(FRSIM)
        p0 = c0.new_page(); p0.on('pageerror', lambda e: errs.append(str(e))); boot(p0)
        p0.click('#frBtn'); p0.wait_for_timeout(500)
        check(p0.evaluate("() => !document.querySelector('#frNet') && !!document.querySelector('#frOv')") and '近況は、近くで交換したときのままだよ' in p0.evaluate("() => document.querySelector('#frOv .frnote:last-of-type').innerText"),
              'つなぐ 先が ない（CI の ビルド・Web版の 形）：「ネットのフレンド」の カードは 出ない・知っておいてね はネットの ない 形（第4.267版：近況は近くで交換したときのまま）')
        c0.close()

        print('■ ③ 2台：始める・申請・許可・近況')
        cx = [br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo') for _ in range(2)]
        pgs = []
        for c in cx:
            c.add_init_script(FAKE); c.add_init_script(FRSIM); c.add_init_script(SRVSIM)
            pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); boot(pg); pgs.append(pg)
        A, B = pgs
        A.click('#frBtn'); A.wait_for_timeout(300)
        card = A.evaluate("() => { const c = document.querySelector('#frNet'); return c ? c.innerText : ''; }")
        note = A.evaluate("() => [...document.querySelectorAll('#frOv .frnote li')].map(l => l.innerText).join(' ')")
        check('あなたのフレンドコード' in card and '上で名前を保存すると、あなたのフレンドコードが出るよ' in card and 'GoogleのFirebase・日本' in note and '本名・メール・電話番号は送らないよ' in note,
              '第4.272版：「あなた」に あなたの フレンドコードの 場所（名前を 保存すると 出る）・知っておいてね に 保存する もの・場所・送らないもの')
        check(A.locator('#frOv [data-fn=start]').count() == 0 and not NETS(A)['on'] and not ST.users, '名前が ないときは 始めない（始める ボタンも ない・サーバーにつながない）')
        A.click('#frOv [data-fr=close]'); A.wait_for_timeout(100)
        set_name(A, 'あきら'); set_name(B, 'ゆうき')
        A.screenshot(path=os.path.join(SHOT, 'net_start_390.png'), full_page=False)      # 第4.272版：名前を 保存すると 自分から 始める（ボタンは ない）
        ok = until(A, "() => { const n = window.TengelFriend._t.S.net; return n.on && n.code && n.upH; }")
        na = NETS(A)
        check(ok and re.fullmatch(r'[A-HJ-NP-Z2-9]{8}', na['code']) and A.evaluate("() => document.querySelector('#frMyCode').textContent") == na['code'][:4] + '-' + na['code'][4:]
              and fval('codes/' + na['code'], 'u') == na['u'] and 'pub/' + na['u'] in ST.docs, f'始める → 名前なしの ログイン・フレンドコード {na["code"][:4]}-…（サーバーに codes と近況）')
        snapA = json.loads(fval('pub/' + na['u'], 's'))
        check(snapA['u'] == na['u'] and snapA['name'] == 'あきら' and sorted(k for k in snapA if k not in ('v', 'fid', 'name', 'at', 'u')) == [], 'サーバーの 近況：名前と 番号 だけ（見せる項目は はじめ ぜんぶオフ）')
        until(B, "() => { const n = window.TengelFriend._t.S.net; return n.on && n.code; }")
        nb = NETS(B)
        B.fill('#frCode', 'ZZZZ-ZZZZ'); B.click('#frOv [data-fn=send]'); until(B, "() => !document.querySelector('#frOv [data-fn=send]').disabled")
        check('見つからなかった' in B.evaluate(MSG), 'ない コード → 「見つからなかったよ」')
        B.fill('#frCode', nb['code']); B.click('#frOv [data-fn=send]'); B.wait_for_timeout(300)
        check('あなたのフレンドコード' in B.evaluate(MSG), '自分の コード → 「それはあなたのフレンドコードだよ」')
        B.fill('#frCode', ' ' + na['code'][:4].lower() + 'ー' + na['code'][4:] + ' '); B.click('#frOv [data-fn=send]')
        ok = until(B, "() => window.TengelFriend._t.S.net.outbox.length === 1")
        check(ok and '申請したよ' in B.evaluate(MSG) and fval(f"reqs/{na['u']}_{nb['u']}", 'n') == 'ゆうき' and fval(f"reqs/{na['u']}_{nb['u']}", 'i') == S_(B)['me']['fid']
              and 'コード ' + na['code'][:4] in B.evaluate("() => [...document.querySelectorAll('#frNet, #frReq, #frMore')].map(e => e.innerText).join('\\n')"),
              'コードで申請（小文字・長音の 区切りも なおす）→ サーバーに 申請（名前・フレンド番号）・「送った申請」に 出る')
        B.screenshot(path=os.path.join(SHOT, 'net_sent_390.png'), full_page=False)
        # A：テロップ「フレンド申請：1件」→ 押すと フレンドの 画面
        A.click('#frOv [data-fr=close]'); A.wait_for_timeout(100)
        A.evaluate("() => window.TengelFriend._t.net.light('now')")
        ok = until(A, "() => { const t = document.querySelector('#frTel'); return t && !t.hidden && t.textContent === 'フレンド申請：1件'; }")
        check(ok and A.evaluate("() => !document.querySelector('#frBtn .frdot').hidden"), 'アプリを開いたとき（軽い 更新）：申請が 届いている → 札の 点・テロップ「フレンド申請：1件」')
        A.screenshot(path=os.path.join(SHOT, 'net_tel_390.png'), clip={'x': 0, 'y': 0, 'width': 390, 'height': 230})
        A.click('#frTel'); A.wait_for_timeout(400)
        inbox = A.evaluate("() => [...document.querySelectorAll('#frNet, #frReq, #frMore')].map(e => e.innerText).join('\\n')")
        check(A.evaluate("() => !!document.querySelector('#frOv')") and 'ゆうきさん' in inbox and '届いた申請' in inbox, 'テロップを 押す → フレンドの画面に「届いた申請：ゆうきさん」')
        A.screenshot(path=os.path.join(SHOT, 'net_inbox_390.png'), full_page=False)
        A.click(f"#frOv [data-fn=ok][data-u='{nb['u']}']")
        ok = until(A, f"() => window.TengelFriend._t.S.friends.some(f => f.u === '{nb['u']}')")
        fa = [f for f in S_(A)['friends'] if f.get('u') == nb['u']]
        check(ok and fa and fa[0]['name'] == 'ゆうき' and fa[0]['fid'] == S_(B)['me']['fid'] and not fa[0]['bk'] and f"users/{na['u']}/friends/{nb['u']}" in ST.docs and f"users/{nb['u']}/friends/{na['u']}" in ST.docs
              and not docs('reqs/') and 'フレンドになったよ' in A.evaluate(MSG) and A.evaluate("() => !!document.querySelector('#frOv .frrow .nt')"),
              '「フレンドになる」→ 2人分の つながり（1回で）・申請は 消える・フレンドの 一覧に「ネット」')
        B.evaluate("() => { window.TengelFriend._t.net.full('btn'); }")
        ok = until(B, f"() => window.TengelFriend._t.S.friends.some(f => f.u === '{na['u']}' && f.snap) && window.TengelFriend._t.S.net.outbox.length === 0 && ({MSG})().includes('更新したよ')", 9000)
        if not (ok and 'ネットのフレンド1人の近況を更新したよ' in B.evaluate(MSG)):
            B.wait_for_timeout(1500)
            print('   DEBUG B', B.evaluate(MSG), json.dumps({'fr': [{k: v for k, v in f.items() if k != 'snap'} for f in S_(B)['friends']], 'net': NETS(B), 'ops': B.evaluate('() => window.__srvOps.slice(-14)')}, ensure_ascii=False)[:1500])
        check(ok and 'ネットのフレンド1人の近況を更新したよ' in B.evaluate(MSG), '申請した 方：ネットの 更新（第4.267版から 自動：テストでは すぐ 呼ぶ）→ あきらさんが フレンドに（近況 つき）・送った申請は 消える')
        # 見せる 項目を オン → 少し 待って サーバーへ → 相手が 更新すると 届く
        A.click('#frOv [data-fr=show][data-k=rec]')
        time.sleep(3.2)
        s2 = json.loads(fval('pub/' + na['u'], 's') or '{}')
        check('rec' in s2, '見せる項目をオン → 少し 待って サーバーの 近況にも（戦績）')
        B.evaluate("() => { window.TengelFriend._t.net.full('btn'); }"); until(B, f"() => (window.TengelFriend._t.S.friends.find(f => f.u === '{na['u']}') || {{}}).snap && 'rec' in window.TengelFriend._t.S.friends.find(f => f.u === '{na['u']}').snap")
        fb_ = [f for f in S_(B)['friends'] if f.get('u') == na['u']]
        check(fb_ and 'rec' in (fb_[0]['snap'] or {}), '相手が 更新 → 戦績が 届く（離れていても）')
        B.click("#frOv [data-fr=rk][data-k=rec]"); B.wait_for_timeout(150)
        check('あきら' in B.evaluate("() => document.querySelector('#frOv .frrk').innerText"), 'フレンド内ランキング（戦績）に ネットのフレンドも')

        print('■ ④ 外す・ブロック・解除・通報・字・にせの 近況・コードをかえる')
        B.click(f"#frOv [data-fr=open][data-fid='{fb_[0]['fid']}']"); B.wait_for_timeout(150)
        check('ネットでつながっているよ' in B.evaluate("() => document.querySelector('#frOv .frdet').innerText") and B.locator('#frOv .frdet [data-fn=rep]').count() == 1, 'フレンドの 中身：ネットの つながり・通報・ブロック')
        B.click('#frOv .frdet [data-fr=del]'); B.click('#frOv .frdet [data-fr=del]')
        ok = until(B, "() => window.TengelFriend._t.S.friends.length === 0")
        check(ok and not docs('users/'), '「フレンドを外す」→ サーバーの つながりも 2人分 消える')
        A.evaluate("() => { window.TengelFriend._t.net.full('btn'); }"); ok = until(A, "() => window.TengelFriend._t.S.friends.length === 0")
        check(ok, '外された 方：更新すると ネットだけのフレンドは外れる')
        A.fill('#frCode', nb['code']); A.click('#frOv [data-fn=send]'); until(A, "() => window.TengelFriend._t.S.net.outbox.length === 1")
        B.evaluate("() => { window.TengelFriend._t.net.full('btn'); }"); until(B, "() => window.TengelFriend._t.S.net.inbox.length === 1")
        B.click(f"#frOv [data-fn=blk][data-u='{na['u']}']")
        ok = until(B, "() => window.TengelFriend._t.S.net.blocks.length === 1")
        check(ok and f"users/{nb['u']}/blocks/{na['u']}" in ST.docs and not docs('reqs/') and 'ブロックしたよ' in B.evaluate(MSG), '届いた申請を「ブロック」→ 申請は 消える・ブロックの 一覧に')
        A.evaluate("() => { window.TengelFriend._t.net.full('btn'); }"); until(A, "() => window.TengelFriend._t.S.net.outbox.length === 0")
        n0 = len([x for x in ST.log if not x[3]])
        A.fill('#frCode', nb['code']); A.click('#frOv [data-fn=send]'); until(A, "() => !document.querySelector('#frOv [data-fn=send]').disabled")
        check('申請できなかったよ' in A.evaluate(MSG) and len([x for x in ST.log if not x[3]]) > n0 and not docs('reqs/'), 'ブロックされた 人は もう申請できない（サーバーのルールが ことわる）')
        B.click('#frOv [data-fr=more]'); B.wait_for_timeout(100)      # 第4.272版：その他は フレンドの 画面の いちばん 下
        check('ゆうき' not in B.evaluate("() => document.querySelector('#frMore').innerText") and 'あきらさん' in B.evaluate("() => document.querySelector('#frMore').innerText"), '「その他」：ブロックした 人（あきらさん）')
        B.click(f"#frOv [data-fn=unblk][data-u='{na['u']}']"); ok = until(B, "() => window.TengelFriend._t.S.net.blocks.length === 0")
        check(ok and not docs(f"users/{nb['u']}/blocks/"), '「解除」→ ブロックが 消える')
        A.fill('#frCode', nb['code']); A.click('#frOv [data-fn=send]'); until(A, "() => window.TengelFriend._t.S.net.outbox.length === 1")
        B.evaluate("() => { window.TengelFriend._t.net.full('btn'); }"); until(B, "() => window.TengelFriend._t.S.net.inbox.length === 1")
        B.click(f"#frOv [data-fn=ok][data-u='{na['u']}']"); ok = until(B, f"() => window.TengelFriend._t.S.friends.some(f => f.u === '{na['u']}')")
        check(ok, '解除の あと：もう一度申請 → フレンドに')
        fidA = S_(A)['me']['fid']
        B.click(f"#frOv [data-fr=open][data-fid='{fidA}']"); B.wait_for_timeout(100); B.click('#frOv .frdet [data-fn=rep]'); B.wait_for_timeout(100)
        B.click("#frOv .frdet [data-fn=rep2][data-w=name]")
        ok = until(B, "() => (document.querySelector('#frNetMsg') || {}).textContent && document.querySelector('#frNetMsg').textContent.includes('通報したよ')")
        rp = [v for k, v in ST.docs.items() if k.startswith('reports/')]
        check(ok and len(rp) == 1 and rp[0]['fields']['f']['stringValue'] == nb['u'] and rp[0]['fields']['t']['stringValue'] == na['u'] and rp[0]['fields']['w']['stringValue'] == 'name', '「通報する」→ 理由を 選ぶ → サーバーに 通報（開発者が 見る）')
        # 名前の 字：タグに ならない
        bad = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAA'
        ST.docs[f"reqs/{na['u']}_{bad}"] = {'fields': {'t': {'stringValue': na['u']}, 'f': {'stringValue': bad}, 'n': {'stringValue': '<img src=x id=xss>あ'}, 'i': {'stringValue': 'f00000000000000aa'}, 'at': {'timestampValue': srvsim._now()}}, 'c': srvsim._now(), 'u': srvsim._now()}
        A.evaluate("() => { window.TengelFriend._t.net.full('btn'); }"); until(A, "() => window.TengelFriend._t.S.net.inbox.length === 1")
        until(A, "() => { const e = document.querySelector('#frReq'); return !!e && e.innerText.includes('<img src=x'); }")      # 第4.271版：画面を 書くのは 同期の さいご（申請の 一覧の あと）
        check(A.evaluate("() => !document.querySelector('#xss') && !document.querySelector('#frReq img') && document.querySelector('#frReq').innerText.includes('<img src=x')"), '申請の 名前は 字の まま出る（タグに ならない・12字まで）')
        A.click(f"#frOv [data-fn=no][data-u='{bad}']"); until(A, "() => window.TengelFriend._t.S.net.inbox.length === 0")
        check(f"reqs/{na['u']}_{bad}" not in ST.docs and 'ことわったよ' in A.evaluate(MSG), '「ことわる」→ 申請が 消える')
        # にせの 近況：知らない 人が 自分の 近況に フレンドの 番号（fid）を 入れても、その フレンドに つながない
        evil = 'EEEEEEEEEEEEEEEEEEEEEEEEEEEE'
        ST.docs[f"users/{na['u']}/friends/{evil}"] = {'fields': {'at': {'timestampValue': srvsim._now()}}, 'c': srvsim._now(), 'u': srvsim._now()}
        ST.docs[f'pub/{evil}'] = {'fields': {'s': {'stringValue': json.dumps({'v': 1, 'fid': S_(B)['me']['fid'], 'name': 'にせもの', 'at': 1})}, 'at': {'timestampValue': srvsim._now()}}, 'c': srvsim._now(), 'u': srvsim._now()}
        A.evaluate("() => { window.TengelFriend._t.net.full('btn'); }"); A.wait_for_timeout(1500); until(A, "() => !window.TengelFriend._t.net.N.syncing")
        fl = S_(A)['friends']
        check(len(fl) == 1 and fl[0]['u'] == nb['u'] and fl[0]['name'] == 'ゆうき', f'にせの 近況（ゆうきさんの フレンド番号を 名乗る 人）→ つながない・ゆうきさんの まま（{[(f["name"], f.get("u", "")[:4]) for f in fl]}）')
        ST.docs.pop(f"users/{na['u']}/friends/{evil}", None); ST.docs.pop(f'pub/{evil}', None)
        old = na['code']
        A.click('#frOv [data-fr=more]') if not A.locator('#frOv [data-fn=code]').count() else None; A.wait_for_timeout(100); A.click('#frOv [data-fn=code]'); A.wait_for_timeout(100); A.click('#frOv [data-fn=code2]')
        ok = until(A, f"() => window.TengelFriend._t.S.net.code && window.TengelFriend._t.S.net.code !== '{old}'")
        new = NETS(A)['code']
        check(ok and 'codes/' + old not in ST.docs and fval('codes/' + new, 'u') == na['u'], f'「フレンドコードをかえる」→ 新しい コード・前のコードは 消える')
        A.screenshot(path=os.path.join(SHOT, 'net_more_390.png'), full_page=False)

        print('■ ⑤ 近くでフレンドになった 2人：自動で ネットでもつながる')
        cy = [br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo') for _ in range(2)]
        pq = []
        for c in cy:
            c.add_init_script(FAKE); c.add_init_script(FRSIM); c.add_init_script(SRVSIM)
            pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); boot(pg); pq.append(pg)
        Cc, D = pq
        set_name(Cc, 'さくら'); set_name(D, 'たける')      # 第4.272版：名前を 保存すると 自分から 始める
        until(Cc, "() => window.TengelFriend._t.S.net.code"); until(D, "() => window.TengelFriend._t.S.net.code")
        for pg in (Cc, D): pg.click('#frOv [data-fr=more]'); pg.click('#frOv [data-fr=add]')      # 第4.272版：近くの 人とは「その他」の 中
        pump_until(pq, "() => !!document.querySelector('#frOv [data-fr=req]')", 4000, Cc)
        Cc.click('#frOv [data-fr=req]'); pump_until(pq, "() => !!document.querySelector('#frOv [data-fr=askok]')", 4000, D); D.click('#frOv [data-fr=askok]')
        ok = pump_until(pq, "() => { const s = window.TengelFriend._t.S; return s.friends.length === 1 && s.friends[0].snap && !window.TengelFriend._t.P.conn; }", 6000, Cc) and pump_until(pq, "() => { const s = window.TengelFriend._t.S; return s.friends.length === 1 && s.friends[0].snap; }", 6000, D)
        sc, sd = S_(Cc), S_(D)
        check(ok and sc['friends'][0].get('lu') == sd['net']['u'] and sd['friends'][0].get('lu') == sc['net']['u'] and sc['friends'][0]['bk'], '近くでフレンドになった：近況の 中の サーバーの 番号を 受けとる（まだ ネットでは つないで いない）')
        t0 = time.time(); ok = False
        while time.time() - t0 < 20 and not ok:
            for pg in (Cc, D): pg.evaluate("() => window.TengelFriend._t.net.light('now')")
            time.sleep(1.2)
            ok = Cc.evaluate("() => window.TengelFriend._t.S.friends[0].u") and D.evaluate("() => window.TengelFriend._t.S.friends[0].u")
        sc, sd = S_(Cc), S_(D)
        if not ok:
            for nm_, pg_, s_ in (('C', Cc, sc), ('D', D, sd)):
                print('   DEBUG', nm_, json.dumps({'friends': [{k: v for k, v in f.items() if k != 'snap'} for f in s_['friends']], 'net': s_['net'], 'ops': pg_.evaluate('() => window.__srvOps.slice(-25)'), 'N': pg_.evaluate('() => { const N = window.TengelFriend._t.net.N; return { avail: N.avail, busy: N.busy, syncing: N.syncing, msg: N.msg }; }')}, ensure_ascii=False)[:3000])
            print('   DEBUG log', [x for x in ST.log if not x[3]][-10:], [k for k in ST.docs if k.startswith('reqs/') or '/friends/' in k])
        check(bool(ok) and sc['friends'][0]['u'] == sd['net']['u'] and sd['friends'][0]['u'] == sc['net']['u'] and sc['friends'][0]['bk'] and not sc['friends'][0].get('lu')
              and f"users/{sc['net']['u']}/friends/{sd['net']['u']}" in ST.docs and not [k for k in ST.docs if k.startswith('reqs/') and (sc['net']['u'] in k or sd['net']['u'] in k)],
              '2人とも ネットのフレンドを始めて いる → 自動で 申請・自動で 許可 → ネットでもつながる（近くの 鍵も そのまま・申請は 残らない）')
        for c in cy: c.close()
        # 近くで フレンドに なった（ネットは まだ）→ あとで 2人とも 始めて、コードで 申請・許可 → 近くの フレンドに つながる（ふえない）
        cz = [br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo') for _ in range(2)]
        pz = []
        for c in cz:
            c.add_init_script(FAKE); c.add_init_script(FRSIM); c.add_init_script(SRVSIM)
            pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); boot(pg); pz.append(pg)
        E, F = pz
        for pg in (E, F): pg.evaluate("() => { window.__srvNet = true; }")      # 第4.272版：名前を 保存すると 自分から 始める → ネットに つながらない ように して「近くで 先に フレンド」を 作る
        set_name(E, 'えみ'); set_name(F, 'ふみ')
        for pg in (E, F): pg.click('#frOv [data-fr=more]'); pg.click('#frOv [data-fr=add]')
        pump_until(pz, "() => !!document.querySelector('#frOv [data-fr=req]')", 4000, E)
        E.click('#frOv [data-fr=req]'); pump_until(pz, "() => !!document.querySelector('#frOv [data-fr=askok]')", 4000, F); F.click('#frOv [data-fr=askok]')
        pump_until(pz, "() => window.TengelFriend._t.S.friends.length === 1 && !window.TengelFriend._t.P.conn", 6000, E); pump_until(pz, "() => window.TengelFriend._t.S.friends.length === 1", 6000, F)
        for pg in (E, F): pg.click('#frOv [data-fr=addoff]'); pg.wait_for_timeout(100); pg.evaluate("() => { window.__srvNet = false; }"); pg.click('#frOv [data-fn=start]')      # 「もう一度ためす」
        until(E, "() => window.TengelFriend._t.S.net.code"); until(F, "() => window.TengelFriend._t.S.net.code")
        E.fill('#frCode', NETS(F)['code']); E.click('#frOv [data-fn=send]'); until(E, "() => window.TengelFriend._t.S.net.outbox.length === 1")
        F.evaluate("() => { window.TengelFriend._t.net.full('btn'); }"); until(F, "() => window.TengelFriend._t.S.net.inbox.length === 1")
        F.click(f"#frOv [data-fn=ok][data-u='{NETS(E)['u']}']"); until(F, "() => window.TengelFriend._t.S.friends[0].u")
        E.evaluate("() => { window.TengelFriend._t.net.full('btn'); }"); until(E, "() => window.TengelFriend._t.S.friends[0].u && !window.TengelFriend._t.net.N.syncing")
        se, sf = S_(E), S_(F)
        check(len(se['friends']) == 1 and len(sf['friends']) == 1 and se['friends'][0].get('u') == sf['net']['u'] and sf['friends'][0].get('u') == se['net']['u'] and se['friends'][0]['bk'] and sf['friends'][0]['bk'],
              f'近くでフレンドになった 2人が あとから コードで申請・許可 → 同じ フレンドに つながる（2人の 鍵の しるし・ふえない）{[len(se["friends"]), len(sf["friends"])]}')
        for c in cz: c.close()

        print('■ ⑥ やめる（サーバーのデータを消す）・通信の 失敗')
        ua = na['u']
        A.click('#frOv [data-fr=more]') if not A.locator('#frOv [data-fn=quit]').count() else None
        A.wait_for_timeout(100); A.click('#frOv [data-fn=quit]'); A.wait_for_timeout(100)
        check('本当にやめる？' in A.evaluate("() => document.querySelector('#frMore').innerText"), '「やめる」は 2回 押す（サーバーのデータを消すよ）')
        A.click('#frOv [data-fn=quit2]')
        ok = until(A, "() => !window.TengelFriend._t.S.net.on", 8000)
        left = [k for k in ST.docs if not k.startswith('reports/') and (ua in k or fval(k, 'u') == ua or fval(k, 'f') == ua or fval(k, 't') == ua)]      # 通報は 通報した 人の もの（消さない）
        check(ok and not left and ua not in ST.users and S_(A)['friends'] == [] and 'やめたよ' in A.evaluate(MSG) and A.evaluate("() => document.querySelector('#frNet').innerText.includes('ネットのフレンドをまた始める')"),
              f'やめる → サーバーのデータ（コード・近況・つながり 2人分・申請）と アカウントを 消す・ネットだけのフレンドは外れる（残り {left}）')
        B.evaluate("() => { window.TengelFriend._t.net.full('btn'); }"); ok = until(B, "() => window.TengelFriend._t.S.friends.length === 0")
        check(ok, '相手：更新すると ネットのフレンドから 外れる')
        A.evaluate("() => { window.__srvNet = true; }"); A.click('#frOv [data-fn=start]'); until(A, "() => !document.querySelector('#frOv [data-fn=start]').disabled")
        check('つながらなかった' in A.evaluate(MSG) and not NETS(A)['on'], '通信 できない → 「サーバーにつながらなかったよ」（始めない）')
        A.evaluate("() => { window.__srvNet = false; }"); ST.fail = 'commit'
        A.click('#frOv [data-fn=start]'); ok = until(A, "() => window.TengelFriend._t.S.net.on && window.TengelFriend._t.S.net.code && !window.TengelFriend._t.net.N.syncing", 10000)
        check(ok and NETS(A)['code'] and ST.fail is None, 'サーバーが 1回 失敗しても、コードは 作り直す（始められる）')
        check(not errs, f'画面の エラー なし {errs[:3]}')
        br.close()
finally:
    srv.shutdown()
print('合計', len(fails), 'NG' if fails else 'OK')
sys.exit(1 if fails else 0)
