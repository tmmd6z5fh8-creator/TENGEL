# 第4.267版（2026.12.06-3）の テスト
#   まさちゃん 2026/12/06 11:25「最初の画面の何勝したら何が貰えるとか、ログインボーナスの説明は、ミッションのページに同じように説明文で入れて！」
#     「最初の画面のテンゲルアイコンの上の方が切れてるから切れないように調整して！」
#   11:30「あともうサーバーあるなら、常に更新されるからフレンドの近況更新いらないよね？」→「近くの更新も全部なくす（おすすめ）」
#   11:44「iPhoneの機能なのか、ダブルタップして一部ズームされる機能がテンゲルに入ってしまってるから、その機能は無くして！」
#   ① コード：cb_app.js（メニューは 勝ち負けと コインの 数 だけ・ミッションの 画面に 説明・ロゴが 切れない 並べ方）・friend.js／friend_net.js／friend_core.js（近くの 近況の 更新を なくした・
#      ネットの フレンドは 画面を 開いて いる 間 1分ごとに 自動で 更新）・points_ui.js／build_pwa.py／build_manual.py（拡大しない）・プライバシーポリシー・説明書
#   ② カードバトルの メニュー：いろいろな 画面の 大きさで ロゴの 上が 切れない（「← 戻る」とも 重ならない）・入りきらない ときは スクロールで 下まで 見える・
#      入りきる ときは まん中・ミッションの 画面に 説明（写真 v267_cb_*.png）
#   ③ 拡大：App Store版の 画面と 説明書は はじめから user-scalable=no（Web版は 今までどおり）・アプリへの お願いは 1回（1倍に もどして 2本指を 切る）・演出・カードバトルの あとも 止めた まま
#   ④ フレンド：画面を 開いて いる 間 だけ ネットの フレンドを 1分ごとに 更新（閉じたら 止める）・「ネットで近況を更新する」・近くの お知らせ・近くの 更新の 入口は ない（写真 v267_friend.png）
#   python3 test_v267.py   （SHOTS＝写真の 置き場）
import json, os, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, os.path.join(W, 'kisekae'))
from toys_for_test import open_toys
fails, errs = [], []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c:
        fails.append(label)


print('■ ① コード')
ca = open('cb/cb_app.js', encoding='utf8').read()
sm = ca[ca.index('  function showMenu() {'):ca.index('\n  }\n', ca.index('  function showMenu() {'))]
check("$('.cbcoinl', scr.menu).innerHTML = `${COINI}<span>バトルコイン <b>${st.coin}</b>枚</span>`;" in sm and 'TK_BONUS' not in sm and 'ptRule()' not in sm and 'coinHow()' not in sm and 'coinDay()' not in sm,
      'cb_app.js：メニューは 勝ち負けの 数と バトルコインの数 だけ（調査隊切符・ポイント・バトルコインの もらい方・ログインボーナスの 説明は 出さない）')
ms = ca[ca.index('  function showMs('):ca.index('\n  }\n', ca.index('  function showMs('))]
check('<small>${coinMs()}</small></p>`' in ms and '`<p class="msrule">${tkRule()}<br>${ptRuleMs()}</p>`' in ms and "const tkRule = () =>" in ca and 'coinHow' not in ca and 'coinDay' not in ca,
      'cb_app.js：ミッションの 画面に 同じ 説明（バトルコインの もらい方・ログインボーナス・調査隊切符・ポイント）')
check('#cbOv .cbmenu{align-items:center;justify-content:flex-start;' in ca and 'overflow-y:auto' in ca.split('#cbOv .cbmenu{')[1].split('}')[0] and '#cbOv .cbmenu>.lg{flex:none;margin-top:auto}#cbOv .cbmenu>.btns{flex:none;margin-bottom:auto}' in ca
      and 'padding-top:calc(var(--sat,env(safe-area-inset-top)) + 50px)' in ca and '#cbOv .cbmenu .rec:empty{display:none}' in ca,
      'cb_app.js：メニューの 並べ方（入りきるときはまん中・入りきらないときは上から スクロール：前はまん中にそろえて 上が切れた）・上は「← 戻る」の 分 あける')
code = lambda src: re.sub(r'(?m)^\s*//.*$', '', re.sub(r'(?m)\s{2,}//[^\n]*$', '', src))      # コメント（前の 頼まれごとの 引用・説明）は 見ない
fj = open('friend/friend.js', encoding='utf8').read(); fn = open('friend/friend_net.js', encoding='utf8').read(); fc = code(open('friend/friend_core.js', encoding='utf8').read())
gone = [w for w in ("k: 'fb'", 'C.token(', 'matchToken', 'upCtx', 'checkUp', 'startSweep', 'sweepFound', 'nextInQueue', 'callUp', 'roomState', 'P.room', 'setNear', 'frNearSeg', "data-fr=\"sweep\"",
                    '近くのフレンドの近況を更新する', '近況更新のお知らせ', '近況を更新：', 'UP_GAP', 'SWEEP_') if w in code(fj)]
check(not gone and "const info = vis() && P.look && S.me.name ? { k: 'fl', n: S.me.name, v: '1' } : null;" in fj and "if (!q || q.t !== 'req' || !P.look" in fj,
      f'friend.js：近くの 近況の 更新を ぜんぶ なくした（合図 fb・更新の 申しこみ up・テロップの 近況・ボタン・お知らせの スイッチ・カードバトルの 部屋）・無線は「フレンドを追加」の 間 だけ（残り {gone}）')
check("clearInterval(P.netT); P.netT = NET ? setInterval(() => { if (ov && vis()) NET.opened(); }, NET_TICK) : 0;" in fj and 'const NET_TICK = 65000;' in fj and fj.count('clearInterval(P.netT)') == 2
      and "if (vis() && NET) { if (ov) NET.opened(); else NET.light('vis'); }" in fj,
      'friend.js：フレンドの画面を開いている間は65秒ごとに ネットのフレンドを ぜんぶ 更新（閉じたら 止める）・アプリに 戻ったとき 画面が 開いて いれば ぜんぶ')
check("const txt = reqN && !ov ? `フレンド申請：${reqN}件` : ''" in fj and 'function telTap() { open(); }' in fj, 'friend.js：テロップは ネットのフレンドの 申請 だけ（押すとフレンドの画面）')
check("c.old = !!old;" in fj and "`${c.hi.name}さんと近況を交換したよ！`" in fj and "P.delSure === f.fid" in fj,
      'friend.js：もうフレンドの 人と もう一度 追加 → 「近況を交換したよ」・「フレンドを外す」の 確かめは 書き直しても 残る（P.delSure）')
check('data-fn="sync"' not in fn and "if (a === 'sync')" not in fn and '近況は自動で更新するよ（アプリを開いたとき・この画面を開いている間は1分ごと）。' in fn,
      'friend_net.js：「ネットで近況を更新する」の ボタンは なくした → 「近況は自動で更新するよ」')
check(all(w not in fc for w in ('const token', 'matchToken', 'upCtx', 'checkUp', 'SLOT_MS', 'slotOf', "o.t === 'up'", 'near: o.near')) and "if (o.t === 'req' && isFid(o.f))" in fc,
      'friend_core.js：近くの 合図・更新の 申しこみ・お知らせの オン／オフの 部品を 消した（追加の 申しこみ req だけ）')
pu = open('points_ui.js', encoding='utf8').read(); bp = open('build_pwa.py', encoding='utf8').read(); bm = open('manual/build_manual.py', encoding='utf8').read()
check("const VP = 'width=device-width,initial-scale=1,viewport-fit=cover,maximum-scale=1,user-scalable=no';" in pu and "N.zoom({ reset: true, lock: true })" in pu and 'maximum-scale=3' not in pu and '{ lock: false }' not in pu,
      'points_ui.js：拡大は いつも 止める（viewport の user-scalable=no・アプリへ 1倍に もどして 2本指を 切る お願い）・前の 3倍まで／ロックを 外す はなくした')
check("VIEWPORT = 'width=device-width,initial-scale=1,viewport-fit=cover' + (',maximum-scale=1,user-scalable=no' if TARGET == 'app' else '')" in bp and '<meta name="viewport" content="{VIEWPORT}">' in bp
      and 'content="width=device-width,initial-scale=1,viewport-fit=cover,maximum-scale=1,user-scalable=no"' in bm,
      'build_pwa.py・build_manual.py：App Store版の 画面と 説明書は はじめから 拡大しない（Web版は 今までどおり）')
sys.path.insert(0, 'legal'); import build_legal as BL
LG = json.load(open('legal/legal.json', encoding='utf8')); pa = BL.privacy(LG, 'app')
check('利用者が「近くの人とフレンドになる」（サーバーを使えないときは「フレンドを追加」）を押したときだけ' in pa and '合図' not in pa and 'お知らせ・TENGERカードバトル' not in pa and '本アプリを開いたときと、フレンドの画面を開いている間に、自動でサーバーに保存し' in pa and '改定：' + LG['revised'] in pa,
      'プライバシーポリシー：近くの フレンドは「近くの人とフレンドになる」（「フレンドを追加」）の ときだけ・合図は なくした・ネットのフレンドは 自動で更新・改定日')
ma = open('manual/content_app.html', encoding='utf8').read()
check('ネットで近況を更新する' not in ma and '近くのフレンドの近況を更新する' not in ma and '近況更新のお知らせ' not in ma and '<h3>近況の更新</h3>' in ma and ('近況は<b>自動で更新</b>されるよ' in ma or '<b>ネットでつながっているフレンド</b>：サーバーを通して自動で更新するよ' in ma) and 'もうフレンドの人ともう一度これをすると、近況を交換するよ' in ma,
      '説明書：近況の 更新は ネットのフレンドで 自動・近くでもう一度「フレンドを追加」で 交換・お知らせ／ボタンの 説明は なくした')
for f in ('friend/friend.js', 'friend/friend_net.js', 'cb/cb_app.js', 'points_ui.js'):
    check(not re.search(r'\son[a-z]+=', open(f, encoding='utf8').read()), f'{f}：字の 中に onclick= など なし（CSP）')
import build_fonts as BF
have = set(open(os.path.join('ios', 'fonts', 'ks', 'chars_body.txt'), encoding='utf8').read()); need = set(BF.body_chars()) - have
check(not need, f'テーマの しぼった 字：フレンドの 新しい 文の 字は ぜんぶ ある（足りない {sorted(need)}）')

# ---------- アプリの 形で 動かす ----------
SRV = os.path.join(W, 'srv_v267'); PORT = 8867; APP = f'http://localhost:{PORT}/APP/'
SHOT = os.environ.get('SHOTS') or SRV
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV); os.makedirs(SHOT, exist_ok=True)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
env0 = {k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(env0, TARGET='app'))
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'WEB')], check=True, stdout=subprocess.DEVNULL, env=dict(env0))
pth = os.path.join(SRV, 'APP', 'index.html'); page = open(pth, encoding='utf8').read()
open(pth, 'w', encoding='utf8').write(page.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
vpa = re.findall(r'<meta name="viewport" content="([^"]*)">', page); vpw = re.findall(r'<meta name="viewport" content="([^"]*)">', open(os.path.join(SRV, 'WEB', 'index.html'), encoding='utf8').read())
vma = re.findall(r'<meta name="viewport" content="([^"]*)">', open(os.path.join(SRV, 'APP', 'manual.html'), encoding='utf8').read())
vmw = re.findall(r'<meta name="viewport" content="([^"]*)">', open(os.path.join(SRV, 'WEB', 'manual.html'), encoding='utf8').read())
check(vpa == ['width=device-width,initial-scale=1,viewport-fit=cover,maximum-scale=1,user-scalable=no'] and vma == vpa and vpw == ['width=device-width,initial-scale=1,viewport-fit=cover'] and vmw == vpw
      and page.index('user-scalable=no') < page.index('<script'),
      f'ビルド：App Store版の 画面・説明書は はじめから（どの スクリプトより 前）拡大しない・Web版は 今までどおり（{vpa} {vma} / {vpw}）')
import cb_art, cb_sfx
CBA = os.path.join(W, 'ios', 'cb_assets'); CBF = cb_art.files() + cb_sfx.files()
HAVE = all(os.path.isfile(os.path.join(CBA, f)) for f in CBF)
if HAVE:
    for f in CBF: shutil.copy(os.path.join(CBA, f), os.path.join(SRV, 'APP', f))
else:
    print('※ カードバトルの 絵（ios/cb_assets）が ないので ロゴの 大きさは 絵なしで 見る')
FAKE = """
window.__NATIVE_INFO = { version: '1.0', build: '7', device: 'phone' };
window.__marks = {}; window.__zoom = []; window.__frOps = [];
window.webkit = { messageHandlers: { tengel: { postMessage: function (m) {
  var P = m.payload || {}, val = true;
  if (m.name === 'notify') val = P.op === 'status' ? { ok: true, auth: 'notDetermined' } : P.op === 'opened' ? { ok: true, opened: null } : { ok: true, list: [], scheduled: 0, auth: 'notDetermined' };
  if (m.name === 'iap') val = P.op === 'products' ? { ok: true, products: [] } : { ok: true, list: [], current: [], unfinished: [], active: [] };
  if (m.name === 'marker') { var k = P.key || 'm', M = window.__marks; if (P.op === 'set') { M[k] = P.value || '1'; val = { ok: true }; } else if (P.op === 'del') { delete M[k]; val = { ok: true }; } else val = { ok: true, has: k in M, value: M[k] }; }
  if (m.name === 'zoom') { window.__zoom.push(P); val = { zoom: 1, pinch: !P.lock }; }
  if (m.name === 'friend') { window.__frOps.push(P.op); val = { ok: true }; }
  if (m.name === 'room') val = { ok: false, why: 'op' };
  setTimeout(function () { window.__nativeReply(m.id, true, val); }, 10);
} } } };
"""
AGREE = re.search(r'(// 第4\.318版 AGREE：.*?// 第4\.318版 AGREE ここまで)', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'test_v260.py'), encoding='utf8').read(), re.S).group(1)      # 第4.318版：フレンドの決まりに 同意ずみ
GATE_GONE = "() => { const g = document.querySelector('#gate'); return !g || g.hidden || getComputedStyle(g).display === 'none'; }"


def boot(pg, inset=0):
    pg.goto(APP); pg.wait_for_timeout(1500)
    if pg.locator('#gateGo').count(): pg.click('#gateGo'); pg.wait_for_timeout(700)
    pg.wait_for_function(GATE_GONE, timeout=10000); pg.wait_for_timeout(400)
    if inset: pg.evaluate(f"() => {{ document.documentElement.style.setProperty('--top-inset', '{inset}px'); document.documentElement.style.setProperty('--bottom-inset', '34px'); }}")


RECT = "(e) => { const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right, h: r.height, w: r.width }; }"
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
try:
    with sync_playwright() as p:
        br = p.chromium.launch()
        print('■ ② カードバトルの メニュー：ロゴが 切れない・説明は ミッションの 画面')
        # （幅, 高さ, 上の すき間〈ノッチ〉, 名前）
        for vw, vh, inset, nm in ((375, 667, 20, 'se'), (390, 844, 47, '390'), (430, 932, 59, '430'), (320, 568, 20, '320'), (390, 664, 47, 'short'), (768, 1024, 24, 'ipad')):
            ctx = br.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=2 if nm == '390' else 1, locale='ja-JP', timezone_id='Asia/Tokyo')
            ctx.add_init_script(FAKE); ctx.add_init_script(AGREE)
            pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(f'cb {nm}: ' + str(e)))
            boot(pg, inset)
            open_toys(pg, ('cb',))
            pg.locator('#cbFab .fabi').click()
            pg.wait_for_function("() => !!window.CBApp && !!document.querySelector('#cbOv.on') && CBApp._t.screen === 'menu'", timeout=30000); pg.wait_for_timeout(500)
            if HAVE: pg.wait_for_function("() => { const i = document.querySelector('#cbOv .cbmenu .lg'); return i && i.complete && i.naturalWidth > 0; }", timeout=10000)
            mn = pg.locator('#cbOv .cbmenu'); lg = pg.locator('#cbOv .cbmenu .lg'); bx = pg.locator('#cbOv .cbmenu .cbx'); last = pg.locator('#cbOv .cbmenu .btns').last
            m0, l0, x0 = mn.evaluate(RECT), lg.evaluate(RECT), bx.evaluate(RECT)
            sc = mn.evaluate("e => ({ st: e.scrollTop, sh: e.scrollHeight, ch: e.clientHeight, ov: getComputedStyle(e).overflowY })")
            b0 = last.evaluate(RECT)
            fits = sc['sh'] <= sc['ch'] + 1
            ok = l0['t'] >= m0['t'] - 0.5 and l0['t'] >= x0['b'] - 1 and l0['h'] > 60 and sc['ov'] == 'auto'
            if fits:
                top_gap, bot_gap = l0['t'] - x0['b'], m0['b'] - b0['b']
                ok = ok and b0['b'] <= m0['b'] + 0.5 and abs(top_gap - bot_gap) < 60      # 入りきる：まん中ぐらい（上は「← 戻る」の 下から・下は 画面の 下まで）
            else:
                mn.evaluate("e => { e.scrollTop = e.scrollHeight; }"); pg.wait_for_timeout(100)
                b1 = last.evaluate(RECT); m1 = mn.evaluate(RECT)
                ok = ok and b1['b'] <= m1['b'] + 0.5      # 入りきらない：スクロールで いちばん 下の ボタンまで 見える
                mn.evaluate("e => { e.scrollTop = 0; }"); pg.wait_for_timeout(100)
            check(ok, f'{vw}×{vh}（上 {inset}px）：ロゴの上が切れない・「← 戻る」と 重ならない・{"まん中ぐらい" if fits else "スクロールで 下まで"}（ロゴ {round(l0["t"])}〜{round(l0["b"])} 戻る〜{round(x0["b"])} 画面 {round(m0["t"])}〜{round(m0["b"])} 中身 {sc["sh"]}/{sc["ch"]}）')
            if nm in ('390', 'se', 'short', 'ipad'): pg.screenshot(path=os.path.join(SHOT, f'v267_cb_menu_{nm}.png'))
            if nm == '390':
                t = pg.evaluate("() => ({ rec: document.querySelector('#cbOv .cbmenu .rec').textContent, recShow: getComputedStyle(document.querySelector('#cbOv .cbmenu .rec')).display, coin: document.querySelector('#cbOv .cbmenu .cbcoinl').textContent })")
                check(t == {'rec': '', 'recShow': 'none', 'coin': 'バトルコイン 0枚'}, f'メニュー：まだ 0戦 → 勝ち負けの 行は 出さない・バトルコインの数 だけ（説明は 出さない）{t}')
                pg.evaluate("() => { const T = CBApp._t; T.state.win = 3; T.state.lose = 1; T.state.draw = 0; T.state.streak = 2; T.save(); T.menu(); }"); pg.wait_for_timeout(150)
                t2 = pg.evaluate("() => document.querySelector('#cbOv .cbmenu .rec').textContent")
                check(t2 == '3勝 1敗 0分　今 2連勝！', f'メニュー：勝ち負けの 数と 今の 連勝は 出る（{t2}）')
                pg.screenshot(path=os.path.join(SHOT, 'v267_cb_menu_390_rec.png'))
                pg.locator('#cbOv .cbmenu [data-cb=ms]').click(); pg.wait_for_timeout(300)
                s = pg.evaluate("""() => { const s = document.querySelector('#cbOv .cbms'), T = e => e ? e.textContent.replace(/\\s+/g, ' ').trim() : null;
                  return { scr: CBApp._t.screen, coin: T(s.querySelector('.cbcoinl span')), how: T(s.querySelector('.cbcoinl small')), rule: T(s.querySelector('.msrule')), order: [...s.children].map(c => c.className.split(' ')[0]).slice(0, 5) }; }""")
                check(s['scr'] == 'ms' and s['coin'] == 'バトルコイン 0枚' and s['how'] == 'コンピュータに勝つと2枚（3連勝 ＋6枚・5連勝 ＋10枚）毎日のログインボーナスで2枚（7日目 ＋10枚）'
                      and s['rule'] == 'コンピュータに3連勝ごとに調査隊切符 1枚・5連勝ごとに調査隊切符 2枚コンピュータに4連勝で400P・6連勝で800P・7連勝から1勝ごとに300P' and s['order'].index('msrule') < s['order'].index('msm'),
                      f'ミッションの 画面：バトルコインの もらい方・ログインボーナス・調査隊切符・ポイントの 説明（ミッションの 月の 上）{s}')
                rr = pg.evaluate("""() => { const s = document.querySelector('#cbOv .cbms'), r = s.querySelector('.msrule').getBoundingClientRect(), nw = [...s.querySelectorAll('.cbcoinl small .nw, .msrule .nw')],
                    L1 = e => new Set([...e.getClientRects()].map(q => Math.round(q.top + q.height / 2))).size === 1 && e.getBoundingClientRect().right <= innerWidth;      // 1行の 中（中の <b> で 四角が 分かれても 同じ 高さ）
                  return { l: r.left, r: r.right, w: innerWidth, n: nw.length, one: nw.every(L1), bad: nw.filter(e => !L1(e)).map(e => [e.textContent, e.getClientRects().length, Math.round(e.getBoundingClientRect().right)]), tc: s.querySelector('.cbcoinl').getBoundingClientRect().left }; }""")
                check(rr['l'] >= 0 and rr['r'] <= rr['w'] and rr['n'] == 9 and rr['one'], f'ミッションの 画面：説明は 画面の 中・ことばの とちゅうで 切らない（区切り「・」の 所 だけで 次の 行）{rr}')
                pg.screenshot(path=os.path.join(SHOT, 'v267_cb_ms_390.png'))
                pg.locator('#cbOv .cbms [data-cb=msx]').click(); pg.wait_for_timeout(200)
                # カードバトルを 閉じても 拡大は 止めた まま
                pg.evaluate("() => CBApp.close()"); pg.wait_for_timeout(300)
                z = pg.evaluate("() => ({ vp: document.querySelector('meta[name=viewport]').content, n: window.__zoom.length, all: window.__zoom.every(z => z.lock === true && z.reset === true) })")
                check('user-scalable=no' in z['vp'] and z['n'] == 1 and z['all'], f'③ 拡大：カードバトルを 開いて 閉じても 止めた まま・アプリへの お願いは 1回（1倍に もどして 2本指を 切る）{z}')
            ctx.close()

        print('■ ④ フレンド：画面を開いている間 だけ 自動で更新・近くの 更新は ない')
        ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE); ctx.add_init_script(AGREE)
        ctx.add_init_script("""(function () { const o = window.setInterval; window.__iv = []; window.setInterval = function (fn, ms) { const id = o.apply(this, arguments); if (ms === 65000) window.__iv.push({ fn, id }); return id; }; })();""")
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append('friend: ' + str(e)))
        boot(pg, 47)
        pg.wait_for_function("() => window.TengelFriend && document.querySelector('#frBtn') && document.querySelector('#setFriend')", timeout=10000)
        pg.evaluate("""() => { const C = window.FriendCore, S = window.TengelFriend._t.S; S.me.name = 'あきら';
          S.friends.push({ fid: 'f' + 'a'.repeat(16), bk: 'b'.repeat(32), pk: 'c'.repeat(32), name: 'ゆうき', at: Date.now() - 86400000, up: Date.now() - 3600000, snap: C.cleanSnap({ v: 1, fid: 'f' + 'a'.repeat(16), name: 'ゆうき', at: 1, streak: 4 }, 'f' + 'a'.repeat(16)) });
          localStorage.setItem('tengel.friend', JSON.stringify(S)); window.TengelFriend._t.reload();
          const N = window.TengelFriend._t.net; window.__opened = 0; const o = N.opened; N.opened = function () { window.__opened++; return o.apply(this, arguments); }; }""")
        pg.wait_for_timeout(300)
        check(pg.evaluate("() => window.__frOps.length") == 0, 'フレンドが いても 無線は 使わない（近くの 合図で さがさない）')
        st0 = pg.evaluate("() => document.querySelector('#setFriend').innerText")
        check('お知らせ' not in st0 and 'フレンドを開く' in st0 and '近況は自動で更新されるよ' in st0 and '名前を決めると、あなたのフレンドコードが出るよ' in st0, f'設定タブの「フレンド」：お知らせの スイッチは ない・「フレンドを開く」（{st0[:80]}…）')
        pg.click('#frBtn'); pg.wait_for_timeout(400)
        iv = pg.evaluate("() => window.__iv.length"); o1 = pg.evaluate("() => window.__opened")
        check(iv == 1 and o1 == 1 and pg.evaluate("() => !!window.TengelFriend._t.P.netT"), f'フレンドの画面を開く → すぐ 1回 更新・65秒ごとの 更新を はじめる（{iv}・{o1}）')
        pg.evaluate("() => window.__iv[0].fn()"); pg.evaluate("() => window.__iv[0].fn()")
        check(pg.evaluate("() => window.__opened") == 3, '開いている 間：65秒ごとに 更新（ここでは すぐ 2回 呼んだ）')
        ui = pg.evaluate("""() => ({ sweep: !!document.querySelector('#frOv [data-fr=sweep]'), sync: !!document.querySelector('#frOv [data-fn=sync]'), near: !!document.querySelector('#frOv [data-fr=near]'),
          h2: [...document.querySelectorAll('#frOv h2')].map(h => h.textContent.trim()), add: !!document.querySelector('#frOv [data-fr=add]'), badge: !!document.querySelector('#frOv .frrow .nz'),
          note: document.querySelector('#frOv .frnote').innerText })""")
        check(not ui['sweep'] and not ui['sync'] and not ui['near'] and not ui['badge'] and ui['add'] and not any('お知らせ' in h for h in ui['h2']) and '近況を交換するよ' in ui['note'] and 'カードバトル' not in ui['note'],
              f'フレンドの画面：「近くのフレンドの近況を更新する」・お知らせの カード・「近く」の しるしは ない・「フレンドを追加」は ある・知っておいてね も新しい 形（{ui["h2"]}）')
        pg.click("#frOv [data-fr=open][data-fid='f" + 'a' * 16 + "']"); pg.wait_for_timeout(200)
        pg.click('#frOv .frdet [data-fr=del]'); pg.wait_for_timeout(150)
        d1 = pg.evaluate("() => document.querySelector('#frOv .frdet [data-fr=del]').textContent")
        pg.evaluate("() => window.__iv[0].fn()"); pg.wait_for_timeout(300)      # 自動の 更新で 画面を 書き直しても
        pg.evaluate("() => window.TengelFriend._t.reload()"); pg.wait_for_timeout(150)
        d2 = pg.evaluate("() => document.querySelector('#frOv .frdet [data-fr=del]').textContent")
        check(d1 == d2 == '本当にゆうきさんを外す？（もう一度押すと外すよ）', f'「フレンドを外す」の 確かめは、自動の 更新で 画面を 書き直しても消えない（{d2}）')
        dr = pg.evaluate("() => { const b = document.querySelector('#frOv .frdet [data-fr=del]').getBoundingClientRect(), c = document.querySelector('#frOv .frdet').getBoundingClientRect(); return { r: b.right, cr: c.right, w: innerWidth }; }")
        check(dr['r'] <= dr['cr'] + 0.5 and dr['r'] <= dr['w'], f'「本当に ○○さんを外す？…」の ボタンは 折り返して 画面の 中（前は はみ出した）{dr}')
        pg.screenshot(path=os.path.join(SHOT, 'v267_friend_390.png'))
        pg.click("#frOv [data-fr=open][data-fid='f" + 'a' * 16 + "']"); pg.wait_for_timeout(150)
        check(pg.evaluate("() => window.TengelFriend._t.P.delSure") == '', '別の フレンドを 開く／閉じる → 確かめは もどる')
        pg.click('#frOv [data-fr=close]'); pg.wait_for_timeout(200)
        n0 = pg.evaluate("() => window.__opened"); pg.evaluate("() => window.__iv[0].fn()")
        check(pg.evaluate("() => !window.TengelFriend._t.P.netT") and pg.evaluate("() => window.__opened") == n0, '画面を 閉じたら自動の 更新を 止める')
        pg.evaluate("() => window.__nativeEvent('room', { ev: 'state', state: 'connected' })"); pg.wait_for_timeout(200)
        pg.evaluate("() => window.__nativeEvent('room', { ev: 'state', state: 'closed' })"); pg.wait_for_timeout(500)
        check(pg.evaluate("() => window.__frOps.length") == 0, 'カードバトルの 部屋が 終わっても 近況の 交換を しない')
        ctx.close()
        br.close()
finally:
    srv.terminate()
check(not errs, f'画面の エラー なし {errs[:3]}')
shutil.rmtree(SRV, ignore_errors=True) if not fails and not os.environ.get('SHOTS') else None
print(f'\n❌ {len(fails)} NG' if fails else '\n✅ ぜんぶ OK')
sys.exit(1 if fails else 0)
