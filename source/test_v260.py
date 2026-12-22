# 第4.260版（2026.12.03-2）の テスト：フレンド（まさちゃん 2026/12/03 14:50〜15:08）
#   ① コード：Friend.swift（MultipeerConnectivity・暗号化・Bonjour は 部屋と 同じ）・アプリの 窓口・App Store版 だけ・CSP（字の 中に onclick など なし）・
#      プライバシーポリシー・説明書・GitHub の Mac の 2台の たしかめ（selftest.js の phaseFriend・run.sh・ios.yml）
#   ② 1台：上の 帯の「フレンド」の 札（テンゲルデータの 下＝3段目の 左：幅・左・高さ・作戦会議と まん中を そろえる）・フレンドの 画面・設定の カード（同じ スイッチ）・
#      見せる 項目（はじめは オフ）・名前・ランキング（高額的中・連続的中・戦績：10レース以下は 最下位）・フレンドの 中身・3Dで見る・外す
#   ③ 2台（2つの ブラウザ：localStorage も 別）：にせの Friend.swift（下の FRSIM）を Python が つなぐ。追加 → 近況 → 画面を 閉じたら 無線を 止める →
#      見せる 項目を オフ → もう一度「フレンドを追加」で 近況を 交換（相手の 画面から 消える）→ カードバトルの 部屋では 何も しない・にせの 申しこみは ことわる
#   第4.267版（まさちゃん 2026/12/06 11:30「サーバーあるなら、常に更新されるからフレンドの近況更新いらないよね？」→「近くの更新も全部なくす」）：
#      近くの 近況の 更新（合図 fb・テロップ・「近くのフレンドの近況を更新する」・お知らせの スイッチ・カードバトルの 部屋の あと）を なくした → この テストも その 形に
#   python3 test_v260.py
import json, os, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails, errs = [], []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c:
        fails.append(label)


print('■ ① コード')
sw = open('ios/Tengel.swiftpm/Friend.swift', encoding='utf8').read()
check('import MultipeerConnectivity' in sw and 'encryptionPreference: .required' in sw and 'private let friendService = "tengel-cb"' in sw and 'guard let info, info["k"] != nil else { return }' in sw
      and 'MCPeerID(displayName: "tengel-" + String(UInt32.random(in: 0...UInt32.max), radix: 16))' in sw and 'data.count <= 65536' in sw,
      'Friend.swift：近くの iPhone と直接（MultipeerConnectivity・暗号化）・Bonjour の名前は 部屋と 同じ（tengel-cb：Package.swift をかえない）・フレンドの 知らせ（k）だけ見る・名前は でたらめ・64KB まで')
check('let fresh = info == nil ? nil : FriendLink.freshPeer()' in sw and 'browse(fresh)' in sw and 'let gone = old == nil ? [] : Array(handles.values)' in sw
      and 'MCSession(peer: b.myPeerID, securityIdentity: nil, encryptionPreference: .required)' in sw and 'invites[h] = (invitationHandler, advertiser.myPeerID)' in sw and 'MCSession(peer: mine, securityIdentity: nil, encryptionPreference: .required)' in sw,
      'Friend.swift：知らせる 中身を かえる たびに 名前（MCPeerID）も 新しく・さがし役も 新しい 名前で さがし直す（前に 見つけた 相手は いったん「いなくなった」）・'
      'つなぐ ときは さがし役と 同じ 名前・受ける ときは 申しこみを 受けた ときの 名前（GitHub の Mac で 見つけた：同じ 名前のまま 中身を かえても 相手に 届かない）')
check('DispatchQueue.global().asyncAfter(deadline: .now() + 25)' in sw and 'if let old {\n            old.delegate = nil\n            old.disconnect()\n        }' in sw and 'final class FriendLink: NSObject, MCSessionDelegate, MCNearbyServiceAdvertiserDelegate, MCNearbyServiceBrowserDelegate, @unchecked Sendable' in sw,
      'Friend.swift：答えが ない 申しこみは25秒で ことわる・2人が 同時に 押したとき 受ける 方は 自分の 申しこみをやめる・Room.swift と同じ 形（lock・Sendable）')
wv = open('ios/Tengel.swiftpm/TengelWebView.swift', encoding='utf8').read()
check('case "friend":' in wv and 'Friend.shared.handle(payload as? [String: Any] ?? [:])' in wv and 'Friend.shared.onEvent = { [weak self] p in self?.event("friend", p) }' in wv, 'TengelWebView.swift：窓口 friend・知らせ friend')
pk = open('ios/Tengel.swiftpm/Package.swift', encoding='utf8').read()
check(pk.count('_tengel-cb._tcp') == 1 and pk.count('_tengel-cb._udp') == 1, 'Package.swift：Bonjour の名前は 2つの まま（ローカルネットワークの 許可も 同じ）')
fj = open('friend/friend.js', encoding='utf8').read(); fc = open('friend/friend_core.js', encoding='utf8').read()
check(not re.search(r'\son[a-z]+=', fj) and not re.search(r'\son[a-z]+=', fc), 'friend.js・friend_core.js：字の 中に onclick= など なし（CSP）')
check("if (!window.__NATIVE || !window.FriendCore) return;" in fj and "if (typeof window !== 'undefined') window.FriendCore = FriendCore;" in fc, 'App Store版 だけ 動く・FriendCore を window に')
bp = open('build_pwa.py', encoding='utf8').read()
_fl = next((x for x in ("for _f in ('friend_core.js', 'friend.js'):", "for _f in ('friend_core.js', 'friend_net.js', 'friend.js'):") if x in bp), None)   # 第4.262版：ネットの フレンド（friend_net.js）も
check(_fl is not None and bp.index(_fl) > bp.index("if TARGET == 'app':"), 'build_pwa.py：App Store版 だけ入れる')
sys.path.insert(0, 'legal'); import build_legal as BL
LG = json.load(open('legal/legal.json', encoding='utf8'))
pa, pw = BL.privacy(LG, 'app'), BL.privacy(LG, 'web')
check('<li><b>フレンド：</b>利用者が「近くの人とフレンドになる」（サーバーを使えないときは「フレンドを追加」）を押したときだけ（もうフレンドの相手ともう一度押したときは、近況を交換します）' in pa and '開発者のサーバーは使わず、開発者には届きません。一度送った情報は、相手の端末に残ります。</li>' in pa
      and 'フレンドの一覧（フレンドの名前・受け取った近況・つながるための鍵）' in pa and '合図' not in pa and '近況更新のお知らせ' not in pa and '改定：' + LG['revised'] in pa and 'フレンド' not in pw,
      'プライバシーポリシー：フレンド（送る もの・開発者に 届かない・相手に 残る）・端末に 保存する もの・改定日（Web版には 出さない）・第4.267版：近くの 合図・お知らせは なくした')
mb = open('manual/build_manual.py', encoding='utf8').read(); ma = open('manual/content_app.html', encoding='utf8').read()
check("dict(id='friend', g='set', t='フレンド'" in mb and "'friend')" in mb.split('WEB_SKIP = ')[1].split('\n')[0] and '<!--@friend-->' in ma and '<h3>近くの人とフレンドになる（その他）</h3>' in ma and '・結果確認のお知らせ・フレンド・的中の演出' in ma,
      '説明書：「フレンド」の 項目（App Store版 だけ）・設定の 一覧に フレンド')
st = open('ios/ci/selftest.js', encoding='utf8').read(); rs = open('ios/ci/run.sh', encoding='utf8').read(); yml = open('ios/ci/ios.yml', encoding='utf8').read()
check('async function phaseFriend(host) {' in st and 'return phaseRoom(true).then(function () { return phaseFriend(true); })' in st and 'return phaseRoom(false).then(function () { return phaseFriend(false); })' in st
      and 'waitfile "$DH/Documents/report-6f.json" 300' in rs and 'say "   friend: $(python3 -c' in rs and ('timeout-minutes: 120' in yml or 'timeout-minutes: 130' in yml),   # 第4.262版：ネットの フレンドの ぶん 130分
      'GitHub の Mac：部屋の あと 同じ 2台で フレンド（追加 → 近況 → 更新：report-6f／7f）・run.sh の friend の 行・時間の 上限 120分')
fa = open('fig/fig_app.js', encoding='utf8').read(); fl = open('fig/fig_launch.js', encoding='utf8').read()
check('async function peekView(opt) {' in fa and 'if (peek) return close();' in fa and 'return { booth, make, view: peekView, close,' in fa and "view: function (opt) { return go('view', opt); }" in fl,
      '思い出フィギュア：フレンドの フィギュアを 見る だけ（TengelFig.view：「← 戻る」で 閉じる）')
tl = open('tc/tc_launch.js', encoding='utf8').read()
check("var fb = document.getElementById('frBtn'), fq = document.getElementById('frTel');" in tl and "t0 = Math.max(below + 6, y0);" in tl and "window.TengelDock = {" in tl,
      'tc_launch.js：上の帯の 3段目の 左に フレンドの 札・テロップ（テスト版の 印は その 下）')
sys.path.insert(0, 'kisekae'); import build_fonts as BF
have = set(open(os.path.join('ios', 'fonts', 'ks', 'chars_body.txt'), encoding='utf8').read()); need = set(BF.body_chars()) - have
check(any(x in open('kisekae/build_fonts.py', encoding='utf8').read() for x in ("'reset_all.js', 'friend/friend.js'):", "'reset_all.js', 'friend/friend.js', 'friend/friend_net.js'):")) and not need and all(c in have for c in '近況を更新：フレンド交換申しこむ戦績鍵調査討伐挑戦中▲▼'),
      f'テーマの しぼった 字：フレンドの 文（friend.js）と プライバシーポリシーの フレンドも 入る（足りない 字 {len(need)}）・札「フレンド」・テロップ「近況を更新」は テーマの 字で出る')

# ---------- アプリの 形で 動かす ----------
SRV = os.path.join(W, 'srv_v260'); PORT = 8861; APP = f'http://localhost:{PORT}/APP/'
SHOT = os.environ.get('SHOTS') or SRV      # 写真の 置き場（SHOTS＝消さない 所）
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
env0 = {k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(env0, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); page = open(pth, encoding='utf8').read()
assert "window.__NATIVE = location.protocol === 'tengel:';" in page
open(pth, 'w', encoding='utf8').write(page.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
check(page.count('window.TengelFriend = {') == 1 and 'まさちゃん' not in page.split('window.FriendCore')[0][-20000:], 'アプリの index.html にフレンド（コメントは 外れる）')
man = open(os.path.join(SRV, 'APP', 'manual.html'), encoding='utf8').read()
check('近くの人とフレンドになる' in man and 'iPhoneどうしで直接（サーバーを通さずに）名前と近況を交換するよ' in man and '近くのフレンドの近況更新のお知らせ' not in man, 'アプリの 説明書に フレンドの 項目（第4.267版：近くの お知らせは なくした）')
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'WEB')], check=True, stdout=subprocess.DEVNULL, env=dict(env0, HIST='hist_280.json', DROP=''))
wp = open(os.path.join(SRV, 'WEB', 'index.html'), encoding='utf8').read(); wm = open(os.path.join(SRV, 'WEB', 'manual.html'), encoding='utf8').read()
check('TengelFriend' not in wp and 'FriendCore' not in wp and 'フレンドを追加する' not in wm, 'Web版には入らない（画面・説明書とも）')
NT = open(os.path.join(W, 'test_native.py'), encoding='utf8').read()
FAKE = re.search(r'\nFAKE = """(.*?)"""', NT, re.S).group(1)
# にせの Friend.swift：知らせる（adv）・さがす・申しこむ（invite）・答える（accept／decline）・字（data）・切る（bye）。外へ 出す 字は window.__frOut に ためる → Python が 相手の __frIn へ
FRSIM = r"""
(function () {
  // 第4.260版（GitHub の Mac で 見つけた）：本物の MultipeerConnectivity と同じように ①同じ 名前の 相手が 知らせる 中身を かえても、もう一度は 知らせない
  //   ②Friend.swift は知らせる 中身を かえる たびに 新しい 名前（前の 名前は「いなくなった」）・さがし役も 新しく（前に 見つけた 相手は いったん 消えて、また 見つける）
  //   ③つないだ あとは つないだ ときの 名前のまま（名前が かわっても 切れない）
  var mk = function () { return 'D' + Math.random().toString(36).slice(2, 8); };
  var me = mk(), ids = {}; ids[me] = 1;
  window.__frOut = []; window.__frLog = []; window.__frAns = []; window.__frIds = 1;
  var S = { on: false, info: null, peers: {}, pend: {}, sess: null };
  function ev(p) { window.__frLog.push(p.ev + ':' + (p.state || (p.info && p.info.k) || '')); setTimeout(function () { if (window.__nativeEvent) window.__nativeEvent('friend', p); }, 5); }
  function out(m, from) { m.from = from || me; window.__frOut.push(m); }
  window.__frIn = function (m) {
    if (m.to && !ids[m.to]) return;
    var id = 'p' + m.from;
    if (m.type === 'adv') { if (!S.on) return; if (m.info) { if (S.peers[id]) return; S.peers[id] = m.info; ev({ ev: 'peer', id: id, info: m.info }); } else if (S.peers[id]) { delete S.peers[id]; ev({ ev: 'lost', id: id }); } }
    else if (m.type === 'hello') { if (S.on && S.info) out({ type: 'adv', info: S.info, to: m.from }); }
    else if (m.type === 'invite') { if (!S.on || !S.info || m.to !== me) { out({ type: 'decline', to: m.from }, m.to); return; } S.pend[id] = m.to; ev({ ev: 'invite', id: id, ctx: m.ctx }); }
    else if (m.type === 'accept') { if (S.sess && S.sess.peer === id && S.sess.state === 'connecting' && m.to === S.sess.me) { S.sess.state = 'connected'; ev({ ev: 'state', state: 'connected', id: id }); } }
    else if (m.type === 'decline') { if (S.sess && S.sess.peer === id && S.sess.state === 'connecting' && m.to === S.sess.me) { S.sess = null; ev({ ev: 'state', state: 'failed', id: id }); } }
    else if (m.type === 'data') { if (S.sess && S.sess.peer === id && S.sess.state === 'connected' && m.to === S.sess.me) ev({ ev: 'data', data: m.data }); }
    else if (m.type === 'bye') { if (S.sess && S.sess.peer === id && m.to === S.sess.me) { var st = S.sess.state; S.sess = null; ev({ ev: 'state', state: st === 'connected' ? 'idle' : 'failed', id: id }); } }
  };
  function handle(P) {
    var op = P.op;
    if (op === 'start') {
      var first = !S.on; S.on = true;
      if (!first && S.info) out({ type: 'adv', info: null });      // 前の 名前の 知らせは 消える
      var gone = Object.keys(S.peers); S.peers = {}; gone.forEach(function (id) { ev({ ev: 'lost', id: id }); });      // さがし役も 新しく
      me = mk(); ids[me] = 1; window.__frIds++;
      S.info = P.info || null; if (S.info) out({ type: 'adv', info: S.info });
      out({ type: 'hello' }); return { ok: true };
    }
    if (op === 'stop') { if (S.on && S.info) out({ type: 'adv', info: null }); if (S.sess) out({ type: 'bye', to: S.sess.peer.slice(1) }, S.sess.me); S = { on: false, info: null, peers: {}, pend: {}, sess: null }; return { ok: true }; }
    if (op === 'call') { if (!S.on) return { ok: false, why: 'off' }; if (!S.peers[P.id]) return { ok: false, why: 'peer' }; if (S.sess) return { ok: false, why: 'busy' };
      S.sess = { peer: P.id, state: 'connecting', me: me }; out({ type: 'invite', to: P.id.slice(1), ctx: P.ctx }); ev({ ev: 'state', state: 'connecting', id: P.id }); return { ok: true }; }
    if (op === 'answer') { window.__frAns.push(!!P.ok); var at = S.pend[P.id]; if (!at) return { ok: false, why: 'gone' }; delete S.pend[P.id];
      if (!P.ok) { out({ type: 'decline', to: P.id.slice(1) }, at); return { ok: true }; }
      if (S.sess && S.sess.state === 'connected') { out({ type: 'decline', to: P.id.slice(1) }, at); return { ok: false, why: 'busy' }; }
      if (S.sess) out({ type: 'bye', to: S.sess.peer.slice(1) }, S.sess.me);
      S.sess = { peer: P.id, state: 'connected', me: at }; out({ type: 'accept', to: P.id.slice(1) }, at); ev({ ev: 'state', state: 'connecting', id: P.id });
      setTimeout(function () { if (S.sess && S.sess.peer === P.id) ev({ ev: 'state', state: 'connected', id: P.id }); }, 40); return { ok: true }; }
    if (op === 'send') { if (!S.sess || S.sess.state !== 'connected') return { ok: false }; out({ type: 'data', to: S.sess.peer.slice(1), data: P.data }, S.sess.me); return { ok: true }; }
    if (op === 'bye') { if (S.sess) { var pid = S.sess.peer; out({ type: 'bye', to: pid.slice(1) }, S.sess.me); S.sess = null; ev({ ev: 'state', state: 'idle', id: pid }); } return { ok: true }; }
    if (op === 'state') return { ok: true, on: S.on };
    return { ok: false, why: 'op' };
  }
  window.__frSim = { get S() { return S; }, get me() { return me; }, inject: function (ctx) { var id = 'pZZ' + Math.random().toString(36).slice(2, 5); S.pend[id] = me; ev({ ev: 'invite', id: id, ctx: ctx }); return id; } };
  var tg = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.tengel, pm = tg && tg.postMessage;
  if (tg) tg.postMessage = function (m) {
    if (m && m.name === 'friend') { var r = handle(m.payload || {}); (window.__frOps = window.__frOps || []).push((m.payload || {}).op); setTimeout(function () { window.__nativeReply(m.id, true, r); }, 10); return; }
    return pm.call(this, m);
  };
})();
// 第4.318版 AGREE：前の 版の テストは「フレンドの決まり」に 同意ずみ で 動かす（決まりの 窓は test_v318.py で ためす。test_v318 は この 段を 外して 使う）
(function () {
  var n = 0;
  var go = function () {
    try {
      var T = window.TengelFriend && window.TengelFriend._t;
      if (!T) { if (++n < 200) setTimeout(go, 50); return; }
      var fix = function () { if (!T.S.rules) { T.S.rules = 1; localStorage.setItem('tengel.friend', JSON.stringify(T.S)); } };
      fix(); var r0 = T.reload; T.reload = function () { r0(); fix(); };
    } catch (e) { /* なし */ }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
// 第4.318版 AGREE ここまで
"""
GATE_GONE = "() => { const g = document.querySelector('#gate'); return !g || g.hidden || getComputedStyle(g).display === 'none'; }"


def boot(pg):
    pg.goto(APP); pg.wait_for_timeout(1500)
    if pg.locator('#gateGo').count(): pg.click('#gateGo'); pg.wait_for_timeout(700)
    pg.wait_for_function(GATE_GONE, timeout=10000); pg.wait_for_timeout(600)
    pg.wait_for_function("() => window.TengelFriend && document.querySelector('#frBtn') && document.querySelector('#setFriend')", timeout=10000)


def pump(pages, ms):
    """2つの画面の あいだで にせの 無線の 字を 運ぶ（ms ミリ秒 だけ）"""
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


RECT = """(s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height, b: r.bottom, r: r.right, vis: !e.hidden && r.width > 0 }; }"""
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
try:
    with sync_playwright() as p:
        br = p.chromium.launch()
        print('■ ② 1台：札・画面・設定・ランキング')
        for vw, vh in ((390, 844), (375, 667), (430, 932)):
            ctx = br.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
            ctx.add_init_script(FAKE); ctx.add_init_script(FRSIM)
            pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            boot(pg); pg.wait_for_timeout(500)
            fr, db, pl = pg.evaluate(RECT, '#frBtn'), pg.evaluate(RECT, '#dbpill'), pg.evaluate(RECT, '#planBtn')
            dk = pg.evaluate("() => !!document.querySelector('header.top .top-in.dk3')")
            plc = pg.evaluate("() => { const b = document.querySelector('#planBtn'), k = getComputedStyle(b).getPropertyValue('--pk') || getComputedStyle(b).getPropertyValue('--dk') || '1', r = b.getBoundingClientRect(); return r.top + (30 + 140 / 2) / 200 * 47 * parseFloat(k); }")
            hd = pg.evaluate(RECT, 'header.top')
            ok = dk and fr and db and abs(fr['l'] - db['l']) < 1.5 and abs(fr['w'] - db['w']) < 1.5 and abs(fr['h'] - db['h']) < 1.5 and fr['t'] >= db['b'] + 3 and abs((fr['t'] + fr['h'] / 2) - plc) < 2.5 and fr['b'] <= hd['b'] - 2 and fr['r'] < pl['l']
            check(ok, f'{vw}×{vh}：フレンドの 札は テンゲルデータの 下（左・幅・高さ 同じ・まん中は 作戦会議の 見える 札の まん中・上の帯の 中）{fr} / テンゲルデータ {db} / 作戦会議の まん中 {round(plc, 1)}')
            if vw == 390:
                pg.screenshot(path=os.path.join(SHOT, 'head_390.png'), clip={'x': 0, 'y': 0, 'width': 390, 'height': 230})
                s0 = pg.evaluate("() => JSON.parse(localStorage.getItem('tengel.friend'))")
                check(s0 and 'near' not in s0 and all(v is False for v in s0['show'].values()) and re.match(r'^f[0-9a-f]{16}$', s0['me']['fid']) and s0['friends'] == [], 'はじめ：見せる項目は ぜんぶオフ・自分の番号・フレンド 0人（第4.267版：お知らせの オン／オフは なくした）')
                check(pg.evaluate("() => (window.__frOps || []).length") == 0, 'フレンドがいない 間は 無線を 使わない（知らせない・さがさない）')
                pg.click('#frBtn'); pg.wait_for_timeout(400)
                check(pg.evaluate("() => !!document.querySelector('#frOv.tgov') && document.documentElement.classList.contains('mson')"), '札を 押すとフレンドの画面')
                pg.click('#frOv [data-fr=add]'); pg.wait_for_timeout(300)
                check(not pg.evaluate("() => window.TengelFriend._t.P.look"), '名前が ないときは 追加 できない（先に 名前）')
                pg.fill('#frName', '  あきら\u202e<b>牧場の主123456789  '); pg.click('#frOv [data-fr=name]'); pg.wait_for_timeout(200)
                nm = pg.evaluate("() => window.TengelFriend._t.S.me.name")
                check(nm == 'あきら<b>牧場の主12', f'名前：前後の 空白・向きを かえる 字を消して12字まで（{nm}）')
                pg.click('#frOv [data-fr=show][data-k=pay]'); pg.click('#frOv [data-fr=show][data-k=fig]'); pg.wait_for_timeout(200)
                s1 = pg.evaluate("() => JSON.parse(localStorage.getItem('tengel.friend')).show")
                check(s1['pay'] is True and s1['fig'] is True and s1['rec'] is False, '見せる項目をオンに → 保存')
                ui = pg.evaluate("() => ({ near: document.querySelectorAll('#frOv [data-fr=near]').length, sweep: document.querySelectorAll('#frOv [data-fr=sweep]').length, seg: document.querySelectorAll('#frNearSeg').length, h2: [...document.querySelectorAll('#frOv h2')].map(h => h.textContent).join('|'), set: document.querySelector('#setFriend').innerText })")
                check(ui['near'] == 0 and ui['sweep'] == 0 and ui['seg'] == 0 and 'お知らせ' not in ui['h2'] and 'お知らせ' not in ui['set'] and 'フレンドを開く' in ui['set'],
                      f'第4.267版：近くの お知らせの スイッチ（フレンドの画面・設定タブ）・「近くのフレンドの近況を更新する」は ない・設定タブは「フレンドを開く」だけ {ui}')
                pg.click('#frOv [data-fr=close]'); pg.wait_for_timeout(200)
                pg.evaluate("() => document.querySelector('#setFriend [data-frs=open]').click()"); pg.wait_for_timeout(200)
                check(pg.evaluate("() => !!document.querySelector('#frOv')"), '設定タブの「フレンドを開く」→ フレンドの画面'); pg.click('#frOv [data-fr=close]'); pg.wait_for_timeout(150)
                order = pg.evaluate("() => [...document.querySelectorAll('#v-set > .card')].map(c => c.id).filter(Boolean)")
                check('setFriend' in order and (('setNotify' not in order) or order.index('setFriend') == order.index('setNotify') + 1), f'設定タブ：「フレンド」は「結果確認のお知らせ」の 下 {order[:6]}')
                # ランキング（フレンドを 入れて）
                C = 'window.FriendCore'
                inj = pg.evaluate("""() => { const C = window.FriendCore, S = JSON.parse(localStorage.getItem('tengel.friend'));
                  const mk = (name, snap) => { const m = C.newMe(); return { fid: m.fid, bk: m.bk, pk: C.rand(16), name, at: Date.now() - 86400000, up: Date.now() - 3600000, snap: Object.assign({ v: 1, fid: m.fid, name, at: 1 }, snap) }; };
                  S.friends = [mk('B', { pay: { yen: 15000, race: '12/1 X 11R' }, streak: 3, rec: { reads: 8, hits: 8, dec: 8 } }), mk('C', { pay: { yen: 900 }, rec: { reads: 50, hits: 20, dec: 40 }, quest: { m: '2026-12', clr: 5 }, farm: 'Cの牧場', horse: 'ハヤテ', oshi: ['アルファ', 'ベータ'],
                    fig: [{ n: 3, info: { v: 2, race: 'メモリアル', date: '2026/12/1', money: '購入 1,000円 → 回収 9,000円', lines: ['1着 6番'] } }] }), mk('D', {})];
                  S.friends.forEach(f => { f.snap = C.cleanSnap(f.snap, f.fid); }); localStorage.setItem('tengel.friend', JSON.stringify(S)); window.TengelFriend._t.reload(); return S.friends.map(f => f.fid); }""")
                pg.click('#frBtn'); pg.wait_for_timeout(300)
                rk = pg.evaluate("() => [...document.querySelectorAll('#frOv .frrk li')].map(li => li.querySelector('.n').textContent + ':' + li.querySelector('.nm').textContent)")
                check(rk[:2] == ['1:B', '2:C'], f'高額的中：払戻の 円で（見せていない 人は 出ない）{rk}')
                pg.click('#frOv [data-fr=rk][data-k=rec]'); pg.wait_for_timeout(150)
                rk2 = pg.evaluate("() => [...document.querySelectorAll('#frOv .frrk li')].map(li => li.querySelector('.n').textContent + ':' + li.querySelector('.nm').textContent + ':' + li.querySelector('.v').textContent)")
                check(rk2 and rk2[0].startswith('1:C:50.0%') and any(x.startswith('B') or ':B:' in x and '10レース以下' in x for x in rk2) and rk2[-1].split(':')[1] in ('B', 'あきら<b>牧場の主12（あなた）'), f'戦績：的中率で・10レース以下は 最下位 {rk2}')
                pg.click(f'#frOv [data-fr=open][data-fid="{inj[1]}"]'); pg.wait_for_timeout(200)
                pg.click('#frOv [data-fr=figs]'); pg.wait_for_timeout(150)      # 第4.272版：思い出フィギュアは 押すと ページで 出る
                det = pg.evaluate("() => document.querySelector('#frOv .frdet').innerText")
                check('12月討伐 5／12' in det and 'Cの牧場' in det and 'ハヤテ' in det and 'アルファ' in det and 'メモリアル' in det and '購入 1,000円 → 回収 9,000円' in det and '見せていないよ' in det,
                      'フレンドの 中身：決戦調査・牧場・馬・推し馬・思い出フィギュア（購入・回収の 金額も）・見せていない 項目')
                pg.evaluate("() => { window.__figView = []; window.TengelFig = Object.assign({}, window.TengelFig, { view: o => { window.__figView.push(o); return Promise.resolve(); } }); }")
                pg.click('#frOv [data-fr=fig]'); pg.wait_for_timeout(150)
                fv = pg.evaluate("() => window.__figView")
                check(fv and fv[0]['n'] == 3 and fv[0]['who'] == 'C' and fv[0]['info']['race'] == 'メモリアル', '「3Dで見る」→ 思い出フィギュアの 3D（デザイン・ボードの 字・名前）')
                pg.click(f'#frOv [data-fr=del][data-fid="{inj[2]}"]') if pg.locator(f'#frOv [data-fr=del][data-fid="{inj[2]}"]').count() else None
                pg.click(f'#frOv [data-fr=open][data-fid="{inj[2]}"]'); pg.wait_for_timeout(150)
                pg.click(f'#frOv [data-fr=del][data-fid="{inj[2]}"]'); pg.wait_for_timeout(100)
                n1 = pg.evaluate("() => window.TengelFriend._t.S.friends.length")
                pg.click(f'#frOv [data-fr=del][data-fid="{inj[2]}"]'); pg.wait_for_timeout(150)
                n2 = pg.evaluate("() => JSON.parse(localStorage.getItem('tengel.friend')).friends.length")
                check(n1 == 3 and n2 == 2, f'フレンドを外す：1回目は 確かめ・2回目で 外す（{n1} → {n2}）')
                pg.screenshot(path=os.path.join(SHOT, 'ov_390.png'))
                check(not pg.evaluate("() => (window.__frOps || []).includes('start')"), '第4.267版：フレンドが いても 無線は 使わない（近くの 合図で さがさない：知らせる・さがすは「フレンドを追加」の 間 だけ）')
                pg.click('#frOv [data-fr=add]'); pg.wait_for_timeout(200)
                check(pg.evaluate("() => window.__frOps[window.__frOps.length - 1]") == 'start' and pg.evaluate("() => window.__frSim.S.info && window.__frSim.S.info.k") == 'fl', '「フレンドを追加」→ 名前を 知らせる（start・fl）')
                pg.evaluate("() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); }"); pg.wait_for_timeout(150)
                check(pg.evaluate("() => window.__frOps[window.__frOps.length - 1]") == 'stop', 'アプリが うしろへ → 止める（stop）')
            ctx.close()

        print('■ ③ 2台：追加・近況・無線を 止める・もう一度 追加で 交換・カードバトル・にせの 申しこみ')
        cx = [br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo') for _ in range(2)]
        pgs = []
        for c in cx:
            c.add_init_script(FAKE); c.add_init_script(FRSIM)
            pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); boot(pg); pgs.append(pg)
        A, B = pgs
        for pg, nm in ((A, 'あきら'), (B, 'ゆうき')):
            pg.click('#frBtn'); pg.wait_for_timeout(200); pg.fill('#frName', nm); pg.click('#frOv [data-fr=name]'); pg.wait_for_timeout(100)
        A.click('#frOv [data-fr=show][data-k=pay]'); A.click('#frOv [data-fr=show][data-k=streak]'); A.click('#frOv [data-fr=show][data-k=rec]'); A.click('#frOv [data-fr=show][data-k=farm]')
        for pg in (A, B): pg.click('#frOv [data-fr=add]')
        ok = pump_until(pgs, "() => !!document.querySelector('#frOv [data-fr=req]')", 4000, A)
        check(ok and 'ゆうきさんに申しこむ' in A.evaluate("() => document.querySelector('#frOv .frlook').innerText"), '2人とも「フレンドを追加」→ 近くの 人の名前が出る')
        A.click('#frOv [data-fr=req]')
        ok = pump_until(pgs, "() => !!document.querySelector('#frOv [data-fr=askok]')", 4000, B)
        check(ok and 'あきらさん' in B.evaluate("() => document.querySelector('#frAsk').innerText"), '相手に「あきらさんからフレンドの申しこみが来たよ」')
        B.click('#frOv [data-fr=askok]')
        ok = pump_until(pgs, "() => { const s = window.TengelFriend._t.S; return s.friends.length === 1 && s.friends[0].snap && !window.TengelFriend._t.P.conn; }", 6000, A) and pump_until(pgs, "() => { const s = window.TengelFriend._t.S; return s.friends.length === 1 && s.friends[0].snap && !window.TengelFriend._t.P.conn; }", 6000, B)
        sa, sb = A.evaluate("() => window.TengelFriend._t.S"), B.evaluate("() => window.TengelFriend._t.S")
        if not (sa['friends'] and sb['friends']):
            for nm_, pg_ in (('A', A), ('B', B)): print('   DEBUG', nm_, pg_.evaluate("() => ({ log: window.__frLog.slice(-30), ops: (window.__frOps || []).slice(-30), conn: window.TengelFriend._t.P.conn && Object.assign({}, window.TengelFriend._t.P.conn, { timer: 0, cb: 0 }), msg: window.TengelFriend._t.P.addMsg })"))
        fa, fb = sa['friends'][0], sb['friends'][0]
        check(ok and fa['name'] == 'ゆうき' and fb['name'] == 'あきら' and fa['pk'] == fb['pk'] and fa['bk'] == sb['me']['bk'] and fb['bk'] == sa['me']['bk'] and fa['fid'] == sb['me']['fid'],
              'フレンドになった：名前・番号・合図の 鍵を 交換・2人の 鍵は 同じ（2人とも）')
        check('rec' in fb['snap'] and 'streak' in fb['snap'] and 'farm' not in fb['snap'] and sorted(fa['snap'].keys()) == ['at', 'fid', 'name', 'v'],
              f'近況：あきらは 見せる項目（戦績・連続的中…：牧場は トレーニングセンターを開いて いないので なし）・ゆうきは 名前だけ（ぜんぶオフ）{sorted(fb["snap"].keys())}')
        check('フレンドになったよ' in A.evaluate("() => document.querySelector('#frOv .frmsg').innerText"), '申しこんだ 方に「ゆうきさんとフレンドになったよ！」')
        # 第4.267版：画面を 閉じたら 無線を 止める（近くの 合図〈fb〉で さがさない）・テロップ「近況を更新：」は 出ない
        for pg in (A, B): pg.click('#frOv [data-fr=close]'); pg.wait_for_timeout(100)
        pump(pgs, 2500)
        st_ = [pg.evaluate("() => ({ on: window.TengelFriend._t.P.on, last: window.__frOps[window.__frOps.length - 1], tel: document.querySelector('#frTel').hidden, dot: document.querySelector('#frBtn .frdot').hidden, peers: window.TengelFriend._t.P.peers.size })") for pg in (A, B)]
        check(all(x == {'on': False, 'last': 'stop', 'tel': True, 'dot': True, 'peers': 0} for x in st_), f'第4.267版：画面を 閉じたら 無線を 止める・近くの フレンドを さがさない・テロップも 点も 出ない {st_}')
        A.click('#frBtn'); A.wait_for_timeout(200)
        ui = A.evaluate("() => ({ sweep: !!document.querySelector('#frOv [data-fr=sweep]'), msg: !!document.querySelector('#frSweepMsg'), near: !!document.querySelector('#frOv [data-fr=near]'), h2: [...document.querySelectorAll('#frOv h2')].map(h => h.textContent).join('|'), badge: !!document.querySelector('#frOv .frrow .nz') })")
        check(not ui['sweep'] and not ui['msg'] and not ui['near'] and 'お知らせ' not in ui['h2'] and not ui['badge'], f'第4.267版：フレンドの画面に「近くのフレンドの近況を更新する」・お知らせの カード・「近く」の しるしは ない {ui}')
        A.click(f"#frOv [data-fr=open][data-fid='{fa['fid']}']"); A.wait_for_timeout(150)
        det = A.evaluate("() => document.querySelector('#frOv .frdet').innerText")
        check('近況は近くで交換したときのままだよ（近くでもう一度「フレンドを追加」すると交換するよ）' in det, 'ネットでつながっていないフレンド（サーバーの ない アプリ）：近況は近くで交換したときのまま・もう一度 追加すると交換')
        A.click(f"#frOv [data-fr=open][data-fid='{fa['fid']}']"); A.wait_for_timeout(100)
        # 見せる 項目を オフ → もう一度「フレンドを追加」で 近況を 交換 → 相手の 画面から 消える（フレンドは ふえない）
        A.click('#frOv [data-fr=show][data-k=pay]'); A.click('#frOv [data-fr=show][data-k=streak]'); A.wait_for_timeout(100)
        up2 = B.evaluate("() => window.TengelFriend._t.S.friends[0].up"); B.wait_for_timeout(30)
        B.click('#frBtn'); B.wait_for_timeout(150)
        for pg in (A, B): pg.click('#frOv [data-fr=add]')
        ok = pump_until(pgs, "() => !!document.querySelector('#frOv [data-fr=req]')", 4000, A)
        A.click('#frOv [data-fr=req]')
        ok = pump_until(pgs, "() => !!document.querySelector('#frOv [data-fr=askok]')", 4000, B) and ok
        B.click('#frOv [data-fr=askok]')
        ok = pump_until(pgs, f"() => window.TengelFriend._t.S.friends[0].up > {up2} && !window.TengelFriend._t.P.conn", 6000, B) and pump_until(pgs, "() => !window.TengelFriend._t.P.conn", 4000, A) and ok
        snA = B.evaluate("() => window.TengelFriend._t.S.friends[0].snap"); nn = [pg.evaluate("() => window.TengelFriend._t.S.friends.length") for pg in (A, B)]
        msgA = A.evaluate("() => document.querySelector('#frOv .frmsg').innerText")
        check(ok and 'streak' not in snA and 'pay' not in snA and 'rec' in snA and nn == [1, 1] and 'ゆうきさんと近況を交換したよ' in msgA,
              f'もうフレンドの 人と もう一度「フレンドを追加」→ 近況を交換（フレンドは ふえない）・オフにした項目（連続的中）は 相手の画面から消えた {sorted(snA.keys())} {nn}「{msgA}」')
        for pg in (A, B): pg.click('#frOv [data-fr=addoff]'); pg.wait_for_timeout(50); pg.click('#frOv [data-fr=close]')
        pump(pgs, 300)
        # 第4.267版：カードバトルの 部屋で つながっても・終わっても フレンドは 何も しない（第4.266版の 部屋の あとの 交換も なくした）
        for pg in (A, B): pg.evaluate("() => { window.__frOps.length = 0; window.__nativeEvent('room', { ev: 'state', state: 'connected' }); }")
        pump(pgs, 600)
        for pg in (A, B): pg.evaluate("() => window.__nativeEvent('room', { ev: 'state', state: 'closed' })")
        pump(pgs, 2500)
        check(all(pg.evaluate("() => window.__frOps.length === 0 && !window.TengelFriend._t.P.conn && window.TengelFriend._t.P.on === false") for pg in (A, B)),
              '第4.267版：カードバトルの 部屋で つながっても・終わっても フレンドは 何も しない（無線を 使わない・交換しない）')
        # にせの 申しこみ・近況の 更新の 申しこみ（up：前の 版の アプリの 本物の 形でも）・追加の 画面で ない ときの 追加は ことわる
        fidA = A.evaluate("() => window.TengelFriend._t.S.me.fid")
        B.evaluate("() => { window.__frAns.length = 0; }")
        good = A.evaluate("() => { const C = window.FriendCore, S = window.TengelFriend._t.S, sl = Math.floor(Date.now() / 600000); return JSON.stringify({ t: 'up', v: 1, f: S.me.fid, s: sl, h: C.mac(S.friends[0].pk, 'u' + S.me.fid + ':' + sl, 24) }); }")
        bad = [json.dumps({'t': 'up', 'v': 1, 'f': fidA, 's': 1, 'h': '0' * 24}), json.dumps({'t': 'up', 'v': 1, 'f': 'f' + '0' * 16, 's': 1, 'h': '0' * 24}), 'zzz', json.dumps({'t': 'req', 'v': 1, 'f': fidA, 'n': 'x'}), good]
        for c in bad: B.evaluate('(c) => window.__frSim.inject(c)', c)
        B.wait_for_timeout(300)
        ans = B.evaluate("() => window.__frAns.slice()")
        check(ans == [False] * 5 and not B.evaluate("() => !!window.TengelFriend._t.P.conn"),
              f'第4.267版：にせの 申しこみ（しるしが ちがう・フレンドで ない・形が ちがう・追加の 画面で ないとき の追加）も、近況の 更新の 申しこみ（前の 版の 本物の 形）も ことわる {ans}')
        for c in cx: c.close()
        br.close()
finally:
    srv.terminate()
check(not errs, f'画面の エラー なし {errs[:3]}')
shutil.rmtree(SRV, ignore_errors=True) if not fails else None
print(f'\n❌ {len(fails)} NG' if fails else '\n✅ ぜんぶ OK')
sys.exit(1 if fails else 0)
