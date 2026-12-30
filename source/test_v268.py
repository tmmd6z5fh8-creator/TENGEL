# 第4.268版（2026.12.06-4）の テスト：TENGERカードバトルの 通信対戦（ネット）
#   まさちゃん 2026/12/06 11:25「…最初の画面の…あいたスペースで、コンピュータと対戦の下に、通信対戦の入れて！」→「今から作る（おすすめ）」
#   決まり（第4.327版・まさちゃん 2026/12/31 01:38「友達バトルと通信バトルで参加メダル制度を無くす！ 勝利メダルも無し！」・答え「①」）：コインは 使わない・すぐ対戦で 勝つと 増幅チケット（番号で 友達と 対戦は なし）・
#     途中で やめた → 相手の 勝ち・切れて 60秒 → 残った 方の 勝ち・2人とも 切れた／配る 前に 抜けた → 数えない（前の 決まり：12/03 15:43 の「参加コイン 5・10・15・30・50枚 → 勝者 2倍」は なくした）
#   ① コード：cb_app.js（メニューの ボタン・通信対戦の 画面・結果の 数え方）・cb_net.js（サーバー用の つなぎ方）・server/battle（決まり・入口・組み立て）・Server.swift・build_ios.py・プライバシーポリシー・説明書
#   ② 画面（アプリの 形）：にせの サーバー（test_v268_srv.js：server/battle/core.js を 手元で）と 相手の ボット（アプリと 同じ CBNet・CBCpu）で 本物の 流れ
#      メニュー（コンピュータと 対戦の 下）・準備中・コインが 0枚でも・すぐ 対戦 → 最後まで（増幅チケット・ミッション）・もう 1回 → 途中で やめる（負け）・
#      番号を 作る → 相手が やめた（勝ち）・番号で 入る → アプリを 開き直す →「対戦に もどる」→ 最後まで・つながりが 切れた →「もう一度 つなぐ」・相手が 60秒 もどらない（勝ち）
#   python3 test_v268.py   （SHOTS＝写真の 置き場）
import json, os, plistlib, re, shutil, subprocess, sys, time, urllib.request
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, os.path.join(W, 'kisekae'))
from toys_for_test import open_toys
fails, errs = [], []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c:
        fails.append(label)


print('■ ① コード')
rd = lambda f: open(f, encoding='utf8').read()
ca, cn, co, ix, sw, bi, dp, pj = rd('cb/cb_app.js'), rd('cb/cb_net.js'), rd('server/battle/core.js'), rd('server/battle/index.js'), rd('ios/Tengel.swiftpm/Server.swift'), rd('build_ios.py'), rd('server/battle/deploy.sh'), rd('server/battle/package.json')
check("""'<div class="btns"><button type="button" class="cbb" data-cb="cpu">コンピュータと対戦</button>'\n      + '<button type="button" class="cbb nb" data-cb="net">🌐 通信対戦<small>ネットで対戦（離れていてもOK）</small></button>'""" in ca
      and """'<section class="cbs cbroom cbnet" data-s="net"></section>'""" in ca and 'const NET_E0 = 5;' in ca and ca.count('e: NET_E0') == 4 and 'NET_E.' not in ca,
      'cb_app.js：メニューの「コンピュータと対戦」の すぐ 下に「🌐 通信対戦」・通信対戦の 画面・サーバーへは いつも 同じ 数（待ちの 組 だけ・コインは 動かない）')
check("N.call('server', { op: 'battle', b })" in ca and "match && match.kind === 'net' ? '相手' : '友達'" in ca and "if (match.kind === 'net') return netEnd(s);" in ca
      and "function dealMark() { if (match && match.kind === 'net' && st.netp) { st.netp.g += 1; st.netp.paid = 1; save(); } }" in ca and "      st.netp.paid = 0;" in ca
      and "if (netPaid && st.ms.live === 'fr') { st.ms.live = ''; save(); }" in ca and 'st.coin -=' not in ca.split('function dealMark')[1].split('function ')[1],
      'cb_app.js：アプリ（Server.swift）経由で サーバーへ・相手の名前は「相手」・配ったとき しるし（st.netp）・数えたら 消す・アプリが閉じても 負けに しない（サーバーに 聞く）')
check('function serverLink(call, mid, opt)' in cn and 'serverLink,' in cn and "if (net && (!hello || !joined)) return;" in cn and 'link.onDone(String(r.done))' in cn and "link.slow ? every * 3 : every" in cn,
      'cb_net.js：サーバー用の つなぎ方（見に 行く・送る・2回 受けとらない）・つなぎ直したときの 前の 知らせは すてる・結果の 画面では 見に 行く 間を のばす')
check("const STAKES = [5, 10, 15, 30, 50];" in co and "M.ns && M.ns[w] >= N.MIN_SETS ? 'win' : 'void'" in co and "else { M.q[i] = []; push(M, i, hello(M, i)); }" in co and 'async x(uid, b)' in co
      and 'KEEP_BT = 30 * 86400000' in co and "ex: new Date(now() + KEEP_BT)" in co,
      'core.js：待ちの 組の 数・序盤の やめた／切れたは 残った 方を 数えない（にせの 相手で チケットを ふやせない）・つなぎ直し・やめる（op x）・30日で 自動で 消える（ex）')
check("admin.auth().verifyIdToken(tok)" in ix and 'size > 32768' in ix and 'return h[1] > 8;' in ix and "global.CBRules = require('./cb_rules.js');" in ix and '"firebase-admin"' in pj and '"node": "22"' in pj,
      'index.js：Firebase のログインの しるしを 確かめる・32KB まで・1秒 8回 まで・アプリと 同じ ルール（cb_rules.js・cb_net.js を 写す）・Node 22')
check('"https://tengel-battle-" + n + ".asia-northeast1.run.app"' in sw and 'body.count <= 32_000' in sw and '"Bearer " + tok' in sw and 'case "battle":' in sw and '"bt": config.battle != nil' in sw and '東京' not in sw,
      'Server.swift：行き先は srv.json の n（プロジェクトの 番号）から・ログインの しるしを つけて 送る・32KB まで・info に bt')
check("'n': str(_g.get('GCM_SENDER_ID', ''))" in bi and "re.fullmatch(r'[0-9]{6,16}', _srv['n'])" in bi, 'build_ios.py：srv.json に n（プロジェクトの 番号：数字 だけ）')
G = plistlib.load(open('xt/GoogleService-Info.plist' if os.path.isfile('xt/GoogleService-Info.plist') else 'xt/srv_restored.plist', 'rb'))      # 作業場の 作り直しの あとは パッケージから 戻した もの
pub = [rd(f) for f in ('server/battle/core.js', 'server/battle/index.js', 'server/battle/deploy.sh', 'server/battle/package.json', 'test_battle.js', 'test_v268_srv.js', 'test_v268.py', 'cb/cb_app.js', 'cb/cb_net.js', 'ios/ci/run.sh', 'ios/ci/selftest.js')]
leak = [k for k in ('API_KEY', 'PROJECT_ID', 'GCM_SENDER_ID', 'GOOGLE_APP_ID') if k in G and any(str(G[k]) in t for t in pub)]      # 戻した 写しに ない 名前は 見ない
check(not leak, f'公開の ファイル（サーバー・テスト・CI）に Firebase の キー・プロジェクトの 名前・番号は 入っていない（{leak}）')
check('REF="${1:-}"' in dp and '^[0-9a-f]{40}$' in dp and '--allow-unauthenticated' in dp and '--max-instances 3' in dp and 'roles/datastore.user' in dp and 'ttls update ex' in dp and 'raw.githubusercontent.com/tmmd6z5fh8-creator/TENGEL/$REF/source' in dp,
      'deploy.sh：版（コミット）を決めて その ファイル だけ・東京の Cloud Run・いちばん 多くて 3台・サーバー 専用の アカウント（Firestore だけ）・古い 記録を 消す 決まり')
sys.path.insert(0, 'legal'); import build_legal as BL
LG = json.load(open('legal/legal.json', encoding='utf8')); pa = BL.privacy(LG, 'app'); pw = BL.privacy(LG, 'web')
check('TENGERカードバトルの通信対戦：' in pa and '最後に動いてから30日たつと、サーバーから自動で削除します' in pa and '「通信対戦」を使ったときだけ' in pa and 'ネットのフレンドと通信対戦のサーバーの情報' in pa and '通信対戦' not in pw and '東京' not in pa,
      'プライバシーポリシー（App Store版）：通信対戦の ときだけ サーバー・送る もの・30日で 消す（Web版には 出さない）')
ma = rd('manual/content_app.html')
check('ネットでつながる<b>通信対戦</b>' in ma and 'TENGERカードバトルの通信対戦がつながらない・途中で切れた' in ma, '説明書：通信対戦（離れていても・参加コイン）と つながらないときの 答え')
check(not re.search(r'\son[a-z]+=', ca), 'cb_app.js：字の 中に onclick= など なし（CSP）')
import build_fonts as BF
have = set(open(os.path.join('ios', 'fonts', 'ks', 'chars_body.txt'), encoding='utf8').read()); need = set(BF.body_chars()) - have
check(not need, f'テーマの しぼった 字：足りない 字は ない（{sorted(need)}）')

# ---------- アプリの 形で 動かす（にせの サーバー＋相手の ボット）----------
SRV = os.path.join(W, 'srv_v268'); PORT = 8868; BASE = f'http://localhost:{PORT}'; APP = BASE + '/APP/'
SHOT = os.environ.get('SHOTS') or SRV
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV); os.makedirs(SHOT, exist_ok=True)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
env0 = {k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(env0, TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); page = open(pth, encoding='utf8').read()
open(pth, 'w', encoding='utf8').write(page.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
import cb_art, cb_sfx
CBA = os.path.join(W, 'ios', 'cb_assets'); CBF = cb_art.files() + cb_sfx.files()
if all(os.path.isfile(os.path.join(CBA, f)) for f in CBF):
    for f in CBF: shutil.copy(os.path.join(CBA, f), os.path.join(SRV, 'APP', f))
else:
    print('※ カードバトルの 絵（ios/cb_assets）が ないので 絵なしで 見る')
UID = 'uidAAAAAAAAAAAAAAAAAAAAAA'
FAKE = """
window.__NATIVE_INFO = { version: '1.0', build: '7', device: 'phone' };
window.__marks = {}; window.__bt = true; window.__calls = [];
window.webkit = { messageHandlers: { tengel: { postMessage: function (m) {
  var P = m.payload || {}, val = true;
  if (m.name === 'notify') val = P.op === 'status' ? { ok: true, auth: 'notDetermined' } : P.op === 'opened' ? { ok: true, opened: null } : { ok: true, list: [], scheduled: 0, auth: 'notDetermined' };
  if (m.name === 'iap') val = P.op === 'products' ? { ok: true, products: [] } : { ok: true, list: [], current: [], unfinished: [], active: [] };
  if (m.name === 'marker') { var k = P.key || 'm', M = window.__marks; if (P.op === 'set') { M[k] = P.value || '1'; val = { ok: true }; } else if (P.op === 'del') { delete M[k]; val = { ok: true }; } else val = { ok: true, has: k in M, value: M[k] }; }
  if (m.name === 'zoom') val = { zoom: 1, pinch: false };
  if (m.name === 'friend') val = { ok: true };
  if (m.name === 'room') val = { ok: false, why: 'op' };
  if (m.name === 'server') {
    if (P.op === 'battle') {      // Server.swift の かわり：ログインの しるしを つけて サーバーへ（ここでは にせの サーバー）
      window.__calls.push(P.b && P.b.op);
      fetch('/fakeapi', { method: 'POST', body: JSON.stringify({ u: '%UID%', b: P.b }) })
        .then(function (r) { return r.json().then(function (j) { window.__nativeReply(m.id, true, { ok: r.status === 200, status: r.status, r: j }); }); })
        .catch(function () { window.__nativeReply(m.id, true, { ok: false, why: 'net' }); });
      return;
    }
    val = P.op === 'info' ? { ok: true, on: true, uid: '%UID%', p: 'demo', bt: window.__bt !== false } : { ok: false, why: 'op' };
  }
  setTimeout(function () { window.__nativeReply(m.id, true, val); }, 10);
} } } };
""".replace('%UID%', UID)
GATE_GONE = "() => { const g = document.querySelector('#gate'); return !g || g.hidden || getComputedStyle(g).display === 'none'; }"
RECT = "(e) => { const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right, h: r.height, w: r.width }; }"


def bot(o, t=40):
    req = urllib.request.Request(BASE + '/bot', data=json.dumps(o).encode(), method='POST', headers={'Content-Type': 'application/json'})
    return json.loads(urllib.request.urlopen(req, timeout=t).read())


def boot(pg, inset=47):
    pg.goto(APP); pg.wait_for_timeout(1500)
    if pg.locator('#gateGo').count(): pg.click('#gateGo'); pg.wait_for_timeout(700)
    pg.wait_for_function(GATE_GONE, timeout=10000); pg.wait_for_timeout(400)
    pg.evaluate(f"() => {{ document.documentElement.style.setProperty('--top-inset', '{inset}px'); document.documentElement.style.setProperty('--bottom-inset', '34px'); }}")


def open_cb(pg, toys=True):
    if toys: open_toys(pg, ('cb',))
    pg.locator('#cbFab .fabi').click()
    pg.wait_for_function("() => !!window.CBApp && !!document.querySelector('#cbOv.on') && CBApp._t.screen === 'menu'", timeout=30000)
    pg.evaluate("() => { CBApp._t.speed(0.05); CBApp._guard = 0; CBApp._limit = 0; CBApp._netEvery = 120; CBApp._netLost = 1500; }"); pg.wait_for_timeout(200)


def idle(pg, t=30000):
    pg.wait_for_function("() => window.CBApp && CBApp._t.idle", timeout=t); pg.wait_for_timeout(50)


STT = """() => { const v = CBApp._t.view; return CBApp._t.ended ? 'end' : !CBApp._t.match ? 'gone' : !v ? 'none' : v.pend && v.pend.mine ? v.pend.type : v.can.six ? 'six' : v.can.eff ? 'eff'
  : v.can.set ? ((v.can.x7r || v.can.x7 || v.can.x3) && CBApp._t.ask ? 'x7' : 'set') : 'wait'; }"""


def step(q):
    idle(q)
    stt = q.evaluate(STT)
    try:
        if stt == 'x7': q.locator('#cbOv .cbask [data-cb=x7no], #cbOv .cbask [data-cb=x7bno], #cbOv .cbask [data-cb=p7no], #cbOv .cbask [data-cb=p3no]').first.click(timeout=3000)
        elif stt in ('k', 'm'): q.locator(f'#cbOv [data-cb={stt}skip]').first.click(timeout=3000)
        elif stt == 'rev': q.locator('#cbOv [data-cb=revno]').first.click(timeout=3000)
        elif stt == 'u5': q.locator('#cbOv [data-cb=u5no]').first.click(timeout=3000)
        elif stt == 'six': q.locator('#cbOv [data-cb=sixno]').first.click(timeout=3000)
        elif stt == 'eff': q.locator('#cbOv [data-cb=effno]').first.click(timeout=3000)
        elif stt == 'swap': q.locator('#cbOv .cbhand .cbc').first.click(timeout=3000); q.wait_for_timeout(60); q.locator('#cbOv .cbmod [data-cb=swap]').click(timeout=3000)
        elif stt == 'set': q.locator('#cbOv .cbhand .cbc').last.click(timeout=3000); q.wait_for_timeout(60); q.locator('#cbOv .cbmod [data-cb=set]').click(timeout=3000)
    except Exception as e:
        q.wait_for_timeout(150)
    return stt


def play(pg, until='end', n=240):
    for _ in range(n):
        s = step(pg)
        if s == until or s in ('end', 'gone'): return s
        if s in ('wait', 'none'): pg.wait_for_timeout(120)
    return 'timeout'


ST = "() => { const s = CBApp._t.state; return { coin: s.coin, win: s.win, lose: s.lose, draw: s.draw, streak: s.streak, live: s.ms.live, fr: s.ms.fr, netp: s.netp ? Object.assign({}, s.netp) : null, stake: 'stake' in s, tk: TengelCTix.all(), q: s.ctq.length }; }"
# 第4.278版：友達バトル・通信対戦の ミッション（連勝 3・5〜10 → コイン）。⑥・⑦・⑧ が 3つ とも 勝ちだと ⑧ で「3連勝」＋20枚が 足される（⑦ の 勝ち負けは 毎回 ちがう）
MS_FR = {3: 20, 5: 40, 6: 60, 7: 80, 8: 100, 9: 120, 10: 140}
GOT = "() => CBApp._t.state.ms.got.fr.slice()"
TKS = lambda a, b: {k: b['tk'][k] - a['tk'][k] for k in ('x5', 'x2')}      # ふえた 増幅チケット
RND = "k => { CBApp._randInt = k == null ? null : () => k; }"      # くじの 番号（0〜197）を 決める
msc = lambda a, b: sum(MS_FR.get(n, 0) for n in b if n not in a)
MOD = "() => { const m = document.querySelector('#cbOv .cbmod'); return m && m.classList.contains('on') ? m.innerText.replace(/\\s+/g, ' ').trim() : ''; }"
srv = subprocess.Popen(['node', 'test_v268_srv.js', SRV, str(PORT)], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
assert 'ready' in srv.stdout.readline()
try:
    with sync_playwright() as p:
        br = p.chromium.launch()
        ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE)
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append('net: ' + str(e)))
        boot(pg); open_cb(pg)
        print('■ ② メニュー：「コンピュータと対戦」の すぐ 下に「🌐 通信対戦」')
        mb = pg.evaluate("""() => { const b = [...document.querySelectorAll('#cbOv .cbmenu .btns .cbb')], r = e => e.getBoundingClientRect();
          return { names: b.map(x => x.textContent.replace(/\\s+/g, ' ').trim()).slice(0, 3), gap: r(b[1]).top - r(b[0]).bottom, dis: b[1].disabled, w: [r(b[0]).width, r(b[1]).width] }; }""")
        check(mb['names'][:2] == ['コンピュータと対戦', '🌐 通信対戦ネットで対戦（離れていてもOK）'] and mb['names'][2].startswith('⚔️ 決戦調査') and 0 <= mb['gap'] <= 14 and not mb['dis'] and abs(mb['w'][0] - mb['w'][1]) < 1,
              f'メニュー：コンピュータと対戦 → 🌐 通信対戦 → ⚔️ 決戦調査 の 順（すき間 {mb["gap"]}px・同じ 幅・押せる）{mb["names"]}')
        pg.screenshot(path=os.path.join(SHOT, 'v268_cb_menu_390.png'))

        print('■ ③ 通信対戦の 画面：準備中・コインが0枚でも遊べる（第4.327版）')
        pg.evaluate("() => { window.__bt = false; CBApp._t.netReset(); }")
        pg.locator('#cbOv .cbmenu [data-cb=net]').click(); pg.wait_for_timeout(400)
        n0 = pg.evaluate("""() => { const s = document.querySelector('#cbOv .cbnet'), d = q => { const b = s.querySelector(q); return b ? b.disabled : null; };
          return { scr: CBApp._t.screen, t: s.innerText, q: d('[data-cb=netq]'), rc: d('[data-cb=netrc]'), rj: d('[data-cb=netrj]') }; }""")
        check(n0['scr'] == 'net' and 'いまは通信対戦を使えないよ（準備中）' in n0['t'] and n0['q'] and n0['rc'] and n0['rj'], 'サーバーの 行き先が ない アプリ：「準備中」・どの ボタンも 押せない')
        pg.locator('#cbOv .cbnet [data-cb=netx]').click(); pg.wait_for_timeout(200)
        pg.evaluate("() => { window.__bt = true; CBApp._t.netReset(); const s = CBApp._t.state; s.coin = 0; CBApp._t.save(); }")
        pg.locator('#cbOv .cbmenu [data-cb=net]').click(); pg.wait_for_timeout(400)
        n1 = pg.evaluate("""() => { const s = document.querySelector('#cbOv .cbnet');
          const d = q => s.querySelector(q).disabled, im = s.querySelector('.ntb img');
          return { t: s.innerText.replace(/\\s+/g, ' '), chips: s.querySelectorAll('[data-cb=nete], .cbcoinl, .cbstkl').length, dis: [d('[data-cb=netq]'), d('[data-cb=netrc]'), d('[data-cb=netrj]')], im: im && [im.getAttribute('src'), im.naturalWidth > 0], h: s.scrollHeight - s.clientHeight }; }""")
        check(n1['chips'] == 0 and n1['dis'] == [False] * 3 and '参加' not in n1['t'] and '持っている' not in n1['t'] and '足りない' not in n1['t'] and 'コインは使わないよ。途中でやめると負け。' in n1['t']
              and 'すぐ対戦で勝つともらえる！ バトルコイン増幅チケットの×2か×5を1〜3枚。' in n1['t'] and n1['im'][0] == 'tk_coin.webp' and n1['h'] <= 1,
              f'コインが 0枚でも：「すぐ対戦」「番号を作る」「番号で入る」が 押せる・参加コインの 所は ない・「すぐ対戦で勝つともらえる！」と チケットの 絵（{n1["im"]}・スクロール なし）')
        pg.screenshot(path=os.path.join(SHOT, 'v268_net_nocoin.png'))
        pg.locator('#cbOv .cbnet [data-cb=ntodds]').click(); pg.wait_for_timeout(200)
        od = pg.evaluate("() => [...document.querySelectorAll('#cbOv .cbmod.on table tr')].map(r => r.innerText.replace(/\\s+/g, ' ').trim())"); ot = pg.evaluate(MOD)
        check(od == ['×2のチケット 1枚 通常 66.67%', '×2のチケット 2枚 1/6 16.67%', '×2のチケット 3枚 1/9 11.11%', '×5のチケット 1枚 1/33 3.03%', '×5のチケット 2枚 1/66 1.52%', '×5のチケット 3枚 1/99 1.01%'] and 'もらえる確率' in ot and '番号で友達と対戦・友達バトル・負け・同点のときはもらえないよ' in ot,
              f'「もらえる確率」：まさちゃんの 決めた とおり（{od}）')
        pg.screenshot(path=os.path.join(SHOT, 'v268_net_odds.png')); pg.locator('#cbOv .cbmod [data-cb=modx]').click(); pg.wait_for_timeout(150)
        pg.locator('#cbOv .cbnet [data-cb=netx]').click(); pg.wait_for_timeout(200)

        print('■ ④ すぐ対戦 → 最後まで（コインは 動かない・勝つと 増幅チケット）')
        pg.evaluate("() => { const s = CBApp._t.state; s.coin = 100; CBApp._t.save(); }"); pg.evaluate(RND, 0)      # くじは ×5 を 3枚（1/99）に
        pg.locator('#cbOv .cbmenu [data-cb=net]').click(); pg.wait_for_timeout(300)
        pg.screenshot(path=os.path.join(SHOT, 'v268_net_pick.png'))
        pg.locator('#cbOv .cbnet [data-cb=netq]').click(); pg.wait_for_timeout(700)
        w1 = pg.evaluate("() => ({ t: document.querySelector('#cbOv .cbnet').innerText, calls: window.__calls.slice() })")
        check('相手をさがしているよ' in w1['t'] and '← やめる' in w1['t'] and w1['calls'][:1] == ['q'], f'「すぐ対戦」→ 相手をさがす（サーバーに q：{w1["calls"]}）')
        pg.screenshot(path=os.path.join(SHOT, 'v268_net_wait.png'))
        bot({'do': 'new'}); r = bot({'do': 'q', 'e': 5})
        pg.wait_for_function("() => CBApp._t.screen === 'game' && CBApp._t.match && CBApp._t.match.kind === 'net' && CBApp._t.view && CBApp._t.idle", timeout=30000)
        s1 = pg.evaluate(ST); who = pg.locator('#cbOv .cbopp .cbwho b').inner_text()
        check(r.get('mid') and who == '相手' and s1['coin'] == 100 and s1['netp']['q'] == 1 and 'e' not in s1['netp'] and s1['netp']['g'] == 1 and s1['netp']['paid'] == 1 and s1['live'] == 'fr' and not s1['stake'],
              f'さがしている 人が来た → 対戦（相手の名前は「相手」）・配っても コインは へらない（{s1["coin"]}枚・しるし {s1["netp"]}）')
        pg.screenshot(path=os.path.join(SHOT, 'v268_net_game.png'))
        e1 = play(pg)
        pg.wait_for_function("() => { const g = document.querySelector('#cbOv .cbend .gift'); return g && g.textContent.length > 3; }", timeout=30000)
        s2 = pg.evaluate(ST); v2 = pg.evaluate("() => CBApp._t.view"); b2 = bot({'do': 'state'})['bot']
        res = v2['res']; want = {'x5': 3 if res == 'win' else 0, 'x2': 0}
        check(e1 == 'end' and b2['ends'] == [{'win': 'lose', 'lose': 'win', 'draw': 'draw'}[res]] and s2['coin'] == 100 and TKS(s1, s2) == want and s2['q'] == 0 and s2['netp']['paid'] == 0 and s2['netp']['g'] == 1 and s2['live'] == ''
              and (s2['win'], s2['lose'], s2['draw']) == (s1['win'] + (res == 'win'), s1['lose'] + (res == 'lose'), s1['draw'] + (res == 'draw')) and s2['fr'] == (1 if res == 'win' else s1['fr'] if res == 'draw' else 0),
              f'最後まで：あなた {res}・相手 {b2["ends"]} → バトルコイン {s2["coin"]}枚の まま・増幅チケット ＋{TKS(s1, s2)}（勝った とき だけ）・勝ち負けと 友達バトルの ミッションに数える')
        endt = pg.locator('#cbOv .cbmod').inner_text().replace('\n', ' ')
        nk = pg.evaluate("() => { const e = document.querySelector('#cbOv .cbend .cbntk'); return e ? [e.className, e.getAttribute('aria-label'), e.innerText.replace(/\\s+/g, ' ').trim()] : null; }")
        check((nk == ['cbntk x5', 'バトルコイン増幅チケット ×5を3枚もらったよ', '×5 バトルコイン増幅チケット ×5 を 3枚 GET！']) if res == 'win' else nk is None and '参加コイン' not in endt, f'結果の 画面：勝ったら 増幅チケットの 札（{nk}・{endt[:60]}…）')
        pg.screenshot(path=os.path.join(SHOT, 'v268_net_end.png'))

        print('■ ⑤ もう 1回 → 途中でやめる（負け・序盤なので 相手は 数えない）')
        c3 = s2['coin']; bot({'do': 'again'}); pg.locator('#cbOv .cbend [data-cb=again]').click()
        pg.wait_for_function("() => !CBApp._t.ended && CBApp._t.view && CBApp._t.view.turn === 1 && CBApp._t.state.netp && CBApp._t.state.netp.g === 2 && CBApp._t.idle", timeout=30000)
        s3 = pg.evaluate(ST)
        check(s3['coin'] == c3 and s3['netp']['paid'] == 1 and s3['netp']['q'] == 1, f'2人とも「もう 1回」→ 2試合目（すぐ対戦の しるしは そのまま・コインは {s3["coin"]}枚の まま）')
        if pg.locator('#cbOv .cbmod.cbask [data-cb=askpeek]').count(): pg.locator('#cbOv .cbmod.cbask [data-cb=askpeek]').click(); pg.wait_for_timeout(100)      # 聞く 窓が 出て いれば 下げて から
        pg.locator('#cbOv .cbtop [data-cb=quit]').click(); pg.wait_for_timeout(150)
        qt = pg.evaluate(MOD); pg.locator('#cbOv .cbmod [data-cb=quitgo]').click(); pg.wait_for_timeout(600)
        s4 = pg.evaluate(ST); b4 = bot({'do': 'state'})['bot']
        check('途中でやめると負けになるよ' in qt and 'コイン' not in qt and TKS(s3, s4) == {'x5': 0, 'x2': 0} and pg.evaluate("() => CBApp._t.screen") == 'menu' and s4['lose'] == s3['lose'] + 1 and s4['coin'] == s3['coin'] and s4['netp'] is None
              and b4['fins'][-1:] == [{'res': 'void', 'why': 'bye'}],
              f'途中でやめた → 負け（{s3["lose"]} → {s4["lose"]}）・チケットは なし・相手は 序盤なので 数えない（相手に {b4["fins"][-1:]}）')

        print('■ ⑥ 番号を作る（友達と）→ 相手が途中でやめた → 勝ち（番号の 部屋は チケットなし）')
        c5 = s4['coin']
        pg.locator('#cbOv .cbmenu [data-cb=net]').click(); pg.wait_for_timeout(300)
        pg.locator('#cbOv .cbnet [data-cb=netrc]').click()
        pg.wait_for_function("() => /番号を作ったよ/.test(document.querySelector('#cbOv .cbnet').innerText)", timeout=10000)
        code = pg.locator('#cbOv .cbnet .num').inner_text().strip()
        check(re.fullmatch(r'[1-9][0-9]{5}', code) is not None and '友達を待っているよ' in pg.locator('#cbOv .cbnet').inner_text(), f'番号を作る → 6けたの 番号（{code}）・友達を 待つ')
        pg.screenshot(path=os.path.join(SHOT, 'v268_net_room.png'))
        bot({'do': 'new'}); rj = bot({'do': 'rj', 'code': code})
        pg.wait_for_function("() => CBApp._t.screen === 'game' && CBApp._t.view && CBApp._t.state.netp && CBApp._t.state.netp.paid === 1 && CBApp._t.idle", timeout=30000)
        s5 = pg.evaluate(ST)
        check(rj.get('e') == 5 and s5['coin'] == c5 and s5['netp']['q'] == 0, f'友達が 番号で 入った → 対戦（コインは {s5["coin"]}枚の まま・すぐ対戦の しるしは なし）')
        step(pg); step(pg)
        bot({'do': 'patch', 'ns': [3, 3]}); bot({'do': 'leave'})
        pg.wait_for_function("() => /あなたの勝ち/.test(document.querySelector('#cbOv .cbmod').innerText) && /相手が途中でやめたよ/.test(document.querySelector('#cbOv .cbmod').innerText)", timeout=20000)
        pg.wait_for_timeout(300); s6 = pg.evaluate(ST); ft = pg.evaluate(MOD)
        check(s6['coin'] == s5['coin'] and s6['win'] == s5['win'] + 1 and s6['netp'] is None and TKS(s5, s6) == {'x5': 0, 'x2': 0} and s6['q'] == 0 and 'バトルコイン ' not in ft and '番号で友達と対戦のときは、チケットはもらえないよ' in ft and pg.evaluate("() => CBApp._t.ended"),
              f'相手が途中でやめた（3回 セットしたあと）→ あなたの勝ち・コインも チケットも なし（わけも 出す）「{ft[:70]}…」')
        pg.screenshot(path=os.path.join(SHOT, 'v268_net_fin.png'))
        pg.locator('#cbOv .cbmod [data-cb=menu]').click(); pg.wait_for_timeout(200)

        print('■ ⑦ 番号で入る → アプリを 開き直す →「対戦にもどる」→ 最後まで')
        bot({'do': 'new'}); rc = bot({'do': 'rc', 'e': 5}); code2 = rc['code']
        pg.locator('#cbOv .cbmenu [data-cb=net]').click(); pg.wait_for_timeout(300); pg.locator('#cbOv .cbnet [data-cb=netrj]').click(); pg.wait_for_timeout(150)
        k0 = pg.evaluate("() => ({ n: document.querySelectorAll('#cbOv .cbnet .cbkeys button').length, go: document.querySelector('#cbOv .cbnet [data-nkey=go]').disabled, box: document.querySelectorAll('#cbOv .cbnet .num.n6 span').length })")
        for d in '99': pg.locator(f'#cbOv .cbnet [data-nkey="{d}"]').click()
        pg.locator('#cbOv .cbnet [data-nkey=del]').click(); pg.locator('#cbOv .cbnet [data-nkey=del]').click()
        for d in code2: pg.locator(f'#cbOv .cbnet [data-nkey="{d}"]').click()
        pg.locator('#cbOv .cbnet [data-nkey="1"]').click()      # 7けた目は 入らない
        typed = pg.locator('#cbOv .cbnet .num').inner_text().replace('\n', '')
        check(k0 == {'n': 12, 'go': True, 'box': 6} and typed == code2 and pg.locator('#cbOv .cbnet [data-nkey=go]').is_enabled(), f'番号で入る：6けた（消す・7けた目は 入らない）→「入る」が 押せる（{typed}）')
        pg.screenshot(path=os.path.join(SHOT, 'v268_net_keys.png'))
        pg.evaluate("() => { window.__asks = 0; new MutationObserver(() => { if (document.querySelector('#cbOv .cbmod.cbjoin')) window.__asks += 1; }).observe(document.querySelector('#cbOv .cbmod'), { attributes: true, childList: true }); }")
        pg.locator('#cbOv .cbnet [data-nkey=go]').click()
        pg.wait_for_function("() => CBApp._t.screen === 'game' && CBApp._t.view && CBApp._t.state.netp && CBApp._t.state.netp.paid === 1 && CBApp._t.idle", timeout=30000)
        step(pg); idle(pg)
        s7 = pg.evaluate(ST); check(pg.evaluate('() => window.__asks') == 0 and s7['netp']['q'] == 0, '決戦宝石なしの 番号の 部屋：聞かれずに そのまま 対戦')
        t7 = pg.evaluate("() => CBApp._t.view.turn"); g7 = pg.evaluate(GOT)
        pg.reload(); boot(pg); open_cb(pg, toys=False)
        pg.wait_for_function("() => /通信対戦のとちゅうだよ/.test(document.querySelector('#cbOv .cbmod').innerText)", timeout=15000)
        s8 = pg.evaluate(ST); rt = pg.evaluate(MOD)
        check(s8['lose'] == s7['lose'] and s8['coin'] == s7['coin'] and s8['netp']['paid'] == 1 and s8['live'] == '' and '60秒以内にもどれば続けられるよ' in rt and 'やめる（負け）' in rt and '対戦にもどる' in rt,
              f'アプリを 開き直した → 負けに数えない（{s7["lose"]} → {s8["lose"]}）・コインも そのまま・「通信対戦のとちゅうだよ」→ もどる／やめる')
        pg.screenshot(path=os.path.join(SHOT, 'v268_net_resume.png'))
        pg.locator('#cbOv .cbmod [data-cb=netback]').click()
        pg.wait_for_function("() => CBApp._t.screen === 'game' && CBApp._t.view && CBApp._t.idle", timeout=30000)
        v9 = pg.evaluate("() => ({ turn: CBApp._t.view.turn, hand: CBApp._t.view.my.hand.length, who: document.querySelector('#cbOv .cbopp .cbwho b').textContent, stake: 'stake' in CBApp._t.state })")
        t9 = bot({'do': 'doc'})['M']['turn']
        check(v9['turn'] == t9 and t9 in (t7, t7 + 1) and v9['hand'] >= 4 and v9['who'] == '相手' and not v9['stake'], f'「対戦にもどる」→ いまの 場（ターン {v9["turn"]}・手札 {v9["hand"]}枚）から続ける')
        e9 = play(pg)
        pg.wait_for_function("() => { const g = document.querySelector('#cbOv .cbend .gift'); return g && g.textContent.length > 3; }", timeout=30000)
        s9 = pg.evaluate(ST); res9 = pg.evaluate("() => CBApp._t.view.res"); m9 = msc(g7, pg.evaluate(GOT))
        check(e9 == 'end' and s9['coin'] == s7['coin'] + m9 and TKS(s7, s9) == {'x5': 0, 'x2': 0} and s9['netp']['paid'] == 0 and (s9['win'] + s9['lose'] + s9['draw']) == (s7['win'] + s7['lose'] + s7['draw']) + 1,
              f'もどって 最後まで（{res9}）→ 勝ち負けは 1回だけ 数える・番号の 部屋なので チケットは なし（コイン {s7["coin"]} → {s9["coin"]}{"・ミッション ＋" + str(m9) if m9 else ""}）')
        pg.locator('#cbOv .cbmod [data-cb=menu]').click(); pg.wait_for_timeout(200)

        print('■ ⑧ つながりが切れた →「もう一度つなぐ」・相手が60秒もどらない → 勝ち')
        pg.locator('#cbOv .cbmenu [data-cb=net]').click(); pg.wait_for_timeout(300)
        pg.evaluate(RND, 33); pg.locator('#cbOv .cbnet [data-cb=netq]').click(); pg.wait_for_timeout(500)      # くじは ×2 を 2枚（1/6）に
        bot({'do': 'new'}); bot({'do': 'q', 'e': 5})
        pg.wait_for_function("() => CBApp._t.screen === 'game' && CBApp._t.view && CBApp._t.state.netp && CBApp._t.state.netp.paid === 1 && CBApp._t.idle", timeout=30000)
        s10 = pg.evaluate(ST); g10 = pg.evaluate(GOT)
        bot({'do': 'down', 'v': True})
        pg.wait_for_function("() => /つながりが切れたよ/.test(document.querySelector('#cbOv .cbmod').innerText)", timeout=15000)
        lt = pg.evaluate(MOD); s11 = pg.evaluate(ST)
        check('もう一度つなぐ' in lt and '60秒以内にもどれば続けられるよ' in lt and s11['netp']['paid'] == 1 and s11['coin'] == s10['coin'] and s11['lose'] == s10['lose'],
              'サーバーにつながらない → 「つながりが切れたよ」（もう一度つなぐ・メニューへ）・コインも 勝ち負けも まだ 数えない')
        pg.screenshot(path=os.path.join(SHOT, 'v268_net_lost.png'))
        bot({'do': 'down', 'v': False})
        pg.locator('#cbOv .cbmod [data-cb=netback]').click()
        pg.wait_for_function("() => CBApp._t.screen === 'game' && CBApp._t.view && CBApp._t.match && CBApp._t.match.back && CBApp._t.idle", timeout=30000)
        check(pg.evaluate("() => CBApp._t.view.turn") >= 1, '「もう一度つなぐ」→ 対戦にもどった')
        step(pg); idle(pg)
        bot({'do': 'stop'}); bot({'do': 'patch', 'ns': [3, 3]}); bot({'do': 'skew', 'ms': 31000})
        pg.wait_for_function("() => /待っているよ… あと/.test(document.querySelector('#cbOv .cbopp .cbwho b').textContent)", timeout=10000)
        gw = pg.locator('#cbOv .cbopp .cbwho b').inner_text()
        pg.screenshot(path=os.path.join(SHOT, 'v268_net_gone.png'))
        pg.wait_for_timeout(600); bot({'do': 'skew', 'ms': 31000})
        pg.wait_for_function("() => /相手のつながりが60秒もどらなかったよ/.test(document.querySelector('#cbOv .cbmod').innerText)", timeout=15000)
        pg.wait_for_timeout(300); s12 = pg.evaluate(ST); m12 = msc(g10, pg.evaluate(GOT))
        check(re.search(r'あと2[0-9]秒', gw) is not None and s12['coin'] == s10['coin'] + m12 and TKS(s10, s12) == {'x5': 0, 'x2': 2} and s12['q'] == 0 and pg.evaluate("() => (document.querySelector('#cbOv .cbmod .gift .cbntk') || { getAttribute() { return ''; } }).getAttribute('aria-label')") == 'バトルコイン増幅チケット ×2を2枚もらったよ' and s12['win'] == s10['win'] + 1 and s12['netp'] is None,
              f'相手が 来ない → 名前の 所に「{gw}」→ 60秒 → あなたの勝ち（開き直した あとでも すぐ対戦 → 増幅チケット ×2 を 2枚{"・ミッション ＋" + str(m12) if m12 else ""}）')
        pg.screenshot(path=os.path.join(SHOT, 'v268_net_fin2.png'))
        pg.locator('#cbOv .cbmod [data-cb=menu]').click(); pg.wait_for_timeout(200)
        calls = pg.evaluate("() => window.__calls")
        check(set(calls) <= {'q', 'qx', 'rc', 'rw', 'rj', 'rx', 'p', 's', 'r', 'x'}, f'アプリが 使う 窓口は q・qx・rc・rw・rj・rx・p・s・r・x だけ（{sorted(set(calls))}）')
        ctx.close()

        print('■ ⑨ 小さい 画面（SE）：メニューと 通信対戦の 画面')
        ctx = br.new_context(viewport={'width': 375, 'height': 667}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE)
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append('se: ' + str(e)))
        boot(pg, 20); open_cb(pg)
        pg.screenshot(path=os.path.join(SHOT, 'v268_cb_menu_se.png'))
        pg.evaluate("() => { const s = CBApp._t.state; s.coin = 40; CBApp._t.save(); }")
        pg.locator('#cbOv .cbmenu [data-cb=net]').click(); pg.wait_for_timeout(400)
        ov = pg.evaluate("""() => { const s = document.querySelector('#cbOv .cbnet'), w = innerWidth; return { over: [...s.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.left < -0.5 || r.right > w + 0.5); }).map(e => e.className || e.tagName).slice(0, 5),
          sh: s.scrollHeight, ch: s.clientHeight }; }""")
        check(not ov['over'], f'SE（375×667）：通信対戦の 画面は 横に はみ出さない（{ov}）')
        pg.screenshot(path=os.path.join(SHOT, 'v268_net_pick_se.png'))
        ctx.close()
        br.close()
finally:
    srv.terminate()
    try: srv.wait(5)
    except Exception: srv.kill()
check(not errs, f'画面の エラーなし（{errs[:3]}）')
print('合計', len(fails), 'NG' if fails else 'OK')
sys.exit(1 if fails else 0)
