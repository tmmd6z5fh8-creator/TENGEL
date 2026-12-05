# 第4.266版（2026.12.06-2）の テスト
#   まさちゃん 2026/12/06 01:57「友達テストで、カードバトル部屋作ってやると、部屋は入れるのにすぐに接続切れちゃう… 原因を見つけて改善して！」
#   まさちゃん 2026/12/06 01:59「自分の名前の保存ができているのか分かりにくいから、分かりやすく演出出して！」
#   ① コード：Room.swift（つながって いる 間 1秒ごとの 合図・合図は Webの 画面に 渡さない・つながっても 知らせる／さがすを 止めない・自分で 閉じた 'closed'・合図の 数・画面を 自動で 消さない）・
#      friend.js（部屋で 対戦中は フレンドの 知らせ・さがす・つなぐ を しない）・cb_app.js・GitHub の Mac（selftest.js の alive・gone・run.sh の 判定）
#   ② フレンド（1つの 画面・にせの Friend.swift）：部屋で つながって いる 間は 何も しない → 部屋が 終わったら（closed・idle）近況の 交換を はじめる（2台の 交換は test_v260.py）
#   ③ 名前の 保存の 演出：保存 → 緑の「保存したよ ✓」（はねる）・名前の 枠が 光る・下の 一言・画面の 中の 知らせ（前は フレンドの 画面の 後ろで 見えなかった）→「保存ずみ ✓」・
#      ちがう 字を 入れて いる 間は「保存」と「まだ 保存して いないよ」・書きかけは 画面を 書き直しても 消えない（写真 v266_name_*.png）
#   ④ カードバトルの 部屋（2つの 画面・にせの Room.swift）：部屋を 作った 方が 結果を 見て すぐ 閉じた（ゲストは まだ 最後の 動きの とちゅう）→ ゲストも 結果の 画面まで 出る・
#      「友達が 部屋を 出たよ（もう 1回は できないよ）」・もう 1回は 押せない／対戦の とちゅうで 切れた → 「つながりが 切れたよ」＋「2人が 同じ Wi‑Fi に…」
#   python3 test_v266.py   （SHOTS＝写真の 置き場）
import ast, os, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
from toys_for_test import open_toys
fails, errs = [], []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c:
        fails.append(label)


print('■ ① コード')
rs = open('ios/Tengel.swiftpm/Room.swift', encoding='utf8').read()
check('private let roomAlive = Data([0])' in rs and 'DispatchSource.makeTimerSource(queue: DispatchQueue.global(qos: .userInitiated))' in rs and 't.schedule(deadline: .now() + 1, repeating: 1, leeway: .milliseconds(200))' in rs
      and 'try? session.send(roomAlive, toPeers: [to], with: .reliable)' in rs and 'let to = connected && !stopped ? other : nil' in rs,
      'Room.swift：つながって いる 間は 1秒ごとに 合図（1バイトの 0・とどく 形〈reliable〉・つながって いる 相手 だけ）')
i = rs.index('func session(_ session: MCSession, didReceive data: Data, fromPeer peerID: MCPeerID)'); seg = rs[i:i + 700]
check(seg.index('if data == roomAlive {') < seg.index('say("data", text)') and 'heard += 1' in seg and seg.index('return      // 第4.266版') < seg.index('let mine = connected && other == peerID'),
      'Room.swift：届いた 合図は 数えて、Webの 画面には 渡さない（対戦の 字の 前で 返す）')
j = rs.index('func session(_ session: MCSession, peer peerID: MCPeerID, didChange state: MCSessionState)'); body = rs[j:rs.index('func session(_ session: MCSession, didReceive data', j)]
check('stopAdvertisingPeer' not in body and 'quietA' not in body and 'quietB' not in body and body.count('stopBrowsingForPeers') == 1 and 'again.stopBrowsingForPeers()' in body
      and 'beatGo = true' in body and 'beatEnd = beat' in body and 'beatEnd?.cancel()' in body and 'beatOn()' in body,
      'Room.swift：つながっても 部屋を 知らせる・さがすを 止めない（前は ここで 止めて いた）・つながったら 合図を はじめる・切れたら 合図を 止める')
st = rs[rs.index('    func stop() {\n        lock.lock()'):rs.index('    private func say(')]
check('let t = beat' in st and 'beat = nil' in st and 't?.cancel()' in st and 'a?.stopAdvertisingPeer()' in st and 'b?.stopBrowsingForPeers()' in st and 'session.disconnect()' in st,
      'Room.swift：部屋を 閉じる ときに 合図・知らせる・さがすを 止めて 切る')
bo = rs[rs.index('    private func beatOn() {'):rs.index('    private func pulse() {')]
check(bo.index('t.resume()') < bo.index('t.cancel()') and 'let use = !stopped && connected && beat == nil' in bo and '[weak self]' in bo,
      'Room.swift：合図の 時計は 1つ だけ・使わない 時計も 動かしてから 止める（動かさない まま 手ばなすと 落ちる）')
check('let was = link != nil && state == "connected"' in rs and 'onEvent?(["ev": "state", "state": "closed"])' in rs and '"alive": link?.aliveHeard ?? lastAlive' in rs
      and rs.count('lastAlive = link.aliveHeard') == 2,
      'Room.swift：つながって いた 部屋を 自分で 閉じたら { state: "closed" }・{ op: "state" } に 届いた 合図の 数（alive：閉じた あとも 前の 部屋の 数）')
dl = rs[rs.index('    private func deliver(_ ev: RoomEvent) {'):rs.index('/// つなぎ役：')]
check('import UIKit' in rs and 'UIApplication.shared.isIdleTimerDisabled = on' in rs and 'if ev.text == "connected" {\n                awake(true)' in dl and dl.count('awake(false)') == 1
      and 'state = "idle"\n        awake(false)' in rs and 'UIDevice' not in rs,
      'Room.swift：部屋で つながって いる 間は 画面を 自動で 消さない（相手を 待つ 間に 画面が 消えると つながりが 切れる）・切れた／閉じたら もどす')
fj = open('friend/friend.js', encoding='utf8').read()
check("else if (d.name === 'room' && d.payload && d.payload.ev === 'state') roomState(String(d.payload.state || ''));" in fj and "if (s === 'connected') { P.room = true; return; }" in fj
      and "if ((s === 'closed' || s === 'idle') && P.room) {" in fj and "if (S.friends.length) startSweep('cb', SWEEP_CB); else radio();" in fj
      and "state === 'connected' && S.friends.length) startSweep" not in fj,
      'friend.js：部屋で つながった とたんの 近況の 交換を やめた → 部屋が 終わったら（closed・idle）交換')
check("    if (P.room) return;      // 第4.266版" in fj and "if (P.conn || P.room) return;      // 第4.266版" in fj and "if (!f || !nz || P.conn || P.room) return false;" in fj
      and "if (!p || P.conn || P.room || !S.me.name) return;" in fj and "if (!f || !vis() || P.room || !(S.near || P.sweepTo > Date.now()))" in fj,
      'friend.js：部屋で 対戦中は 知らせる・さがすを かえない・つながない・来た 申しこみも 受けない')
ca = open('cb/cb_app.js', encoding='utf8').read()
check("if ((s === 'bye' || s === 'lost') && fin && match.kind !== 'cpu' && !qRun) {" in ca and ca.count('goneNote();') == 3 and "if (!match || !ended || gone) return;" in ca
      and "2人が 同じ Wi‑Fi に つないで いると 切れにくいよ" in ca and ca.count("gone = '';") == 3,
      'cb_app.js：結果が 決まった あとに 相手が 出た・切れた → 結果の 画面まで 見せて 一言（もう 1回は できない）・切れた ときの 一言')
sj = open('ios/ci/selftest.js', encoding='utf8').read(); rn = open('ios/ci/run.sh', encoding='utf8').read()
check("var rs = await TengelNative.call('room', { op: 'state' }); R.alive = rs && typeof rs.alive === 'number' ? rs.alive : null;" in sj and "R.gone = (document.querySelector('#cbOv .cbend .gift2') || {}).textContent || '';" in sj
      and 'and isinstance(h.get("alive"), int) and isinstance(g.get("alive"), int) and h["alive"] >= 1 and g["alive"] >= 1)' in rn and 'alive %s gone %s evs %s' in rn,
      'GitHub の Mac：部屋の 2台で 合図が 届いた こと（alive：2台とも 1回 以上）を 見る・ゲストの 一言（gone）も 出す')
for f in ('friend/friend.js', 'cb/cb_app.js'):
    check(not re.search(r'\son[a-z]+=', open(f, encoding='utf8').read()), f'{f}：字の 中に onclick= など なし（CSP）')
sys.path.insert(0, 'kisekae'); import build_fonts as BF
have = set(open(os.path.join('ios', 'fonts', 'ks', 'chars_body.txt'), encoding='utf8').read()); need = set(BF.body_chars()) - have
check(not need, f'テーマの しぼった 字：フレンドの 新しい 文の 字は ぜんぶ ある（足りない {sorted(need)}）')

# ---------- アプリの 形で 動かす ----------
SRV = os.path.join(W, 'srv_v266'); PORT = 8866; APP = f'http://localhost:{PORT}/APP/'
SHOT = os.environ.get('SHOTS') or SRV
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
env0 = {k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(env0, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); page = open(pth, encoding='utf8').read()
assert "window.__NATIVE = location.protocol === 'tengel:';" in page
open(pth, 'w', encoding='utf8').write(page.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
man = open(os.path.join(SRV, 'APP', 'manual.html'), encoding='utf8').read()
check('友達バトルの部屋でフレンドと対戦した後にも交換するよ（対戦中は交換しないよ）' in man and 'フレンドとつながったときも交換するよ' not in man, 'アプリの 説明書：カードバトルの 部屋で フレンドと 対戦した 後にも 交換（対戦中は しない）')
cbb = open(os.path.join(SRV, 'APP', 'cb_bundle.js'), encoding='utf8').read()
check('まだ 保存して いないよ（「保存」を 押してね）' in page and '第4.266版' not in page and '2人が 同じ Wi‑Fi に つないで いると 切れにくいよ' in cbb and 'goneNote' in cbb and '第4.266版' not in cbb,
      'アプリの index.html（フレンド）・cb_bundle.js（カードバトル）に 新しい 文（コメントは 外れる）')
FAKE_N = re.search(r'\nFAKE = """(.*?)"""', open('test_native.py', encoding='utf8').read(), re.S).group(1)
FRSIM = re.search(r'\nFRSIM = r"""(.*?)"""', open('test_v260.py', encoding='utf8').read(), re.S).group(1)
CBSRC = open('test_cb.py', encoding='utf8').read()
FAKE_CB = next(ast.literal_eval(n.value) for n in ast.parse(CBSRC).body if isinstance(n, ast.Assign) and getattr(n.targets[0], 'id', '') == 'FAKE')
GATE_GONE = "() => { const g = document.querySelector('#gate'); return !g || g.hidden || getComputedStyle(g).display === 'none'; }"


def boot(pg, need):
    pg.goto(APP); pg.wait_for_timeout(1500)
    for _ in range(40):
        if pg.evaluate(GATE_GONE): break
        try:
            if pg.locator('#gateGo').count(): pg.locator('#gateGo').click(timeout=2000)
            else: pg.locator('#gate').click(timeout=500)
        except Exception: pass
        pg.wait_for_timeout(250)
    pg.wait_for_function(GATE_GONE, timeout=10000, polling=200); pg.wait_for_timeout(500)
    pg.wait_for_function(need, timeout=15000, polling=200)


AUTO = """({ ms, leave }) => { window.__autoDone = false; window.__endedAt = 0; (async () => {
  const T = window.CBApp._t, t0 = Date.now(); let n = 0;
  const sleep = t => new Promise(r => setTimeout(r, t));
  const click = sel => { const e = document.querySelector(sel); if (e && !e.disabled) { e.click(); return true; } return false; };
  while (Date.now() - t0 < ms && !T.ended && T.match) {
    if (T.idle && T.view) {
      const v = T.view, s = v.pend && v.pend.mine ? v.pend.type : v.can.six ? 'six' : v.can.eff ? 'eff' : v.can.set ? ((v.can.x7r || v.can.x7 || v.can.x3) && T.ask ? 'x7' : 'set') : 'wait';
      if (s === 'x7') { if (click('#cbOv .cbask [data-cb=x7no]') || click('#cbOv .cbask [data-cb=p7no]') || click('#cbOv .cbask [data-cb=p3no]')) n++; }
      else if (s === 'k' || s === 'm') { if (click('#cbOv [data-cb=' + s + 'skip]')) n++; }
      else if (s === 'rev') { if (click('#cbOv [data-cb=revyes]')) n++; }
      else if (s === 'u5') { if (click('#cbOv [data-cb=u5no]')) n++; }
      else if (s === 'six') { if (click('#cbOv [data-cb=sixno]')) n++; }
      else if (s === 'eff') { if (click('#cbOv [data-cb=effno]') || click('#cbOv .cbact [data-cb=effback]')) n++; }
      else if (s === 'swap' || s === 'set') { if (!T.modOn()) click('#cbOv .cbhand .cbc'); await sleep(120); if (click('#cbOv .cbmod [data-cb=' + s + ']')) n++; }
    }
    await sleep(100);
  }
  if (T.ended) window.__endedAt = Date.now();
  window.__autoRes = { clicks: n, ended: !!T.ended, match: !!T.match, ms: Date.now() - t0, res: T.view ? T.view.res : null };
  if (leave && T.ended) window.CBApp.close();
  window.__autoDone = true;
})(); }"""
BYE = """() => { window.__byeAt = 0; document.addEventListener('tengel:native', e => { const d = e.detail || {}; if (d.name === 'room' && d.payload && d.payload.ev === 'data' && String(d.payload.data || '').indexOf('"t":"bye"') >= 0 && !window.__byeAt) window.__byeAt = Date.now(); }); }"""
END = """() => { const m = document.querySelector('#cbOv .cbmod'); const on = m && m.classList.contains('cbopen'); const e = document.querySelector('#cbOv .cbend');
  return { end: !!e, head: e ? (e.querySelector('h3') || {}).textContent : null, gift2: e ? (e.querySelector('.gift2') || {}).textContent : null, again: e ? (e.querySelector('[data-cb=again]') || {}).disabled : null,
    text: m ? m.textContent.replace(/\\s+/g, ' ') : '', on: !!on }; }"""

srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
try:
    with sync_playwright() as p:
        br = p.chromium.launch()
        print('■ ② フレンド：部屋で 対戦中は 何も しない → 部屋が 終わったら 近況の 交換')
        ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE_N); ctx.add_init_script(FRSIM)
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append('friend: ' + str(e)))
        boot(pg, "() => window.TengelFriend && document.querySelector('#frBtn')")
        pg.evaluate("""() => { const S = window.TengelFriend._t.S; S.me.name = ''; S.near = false;
          S.friends.push({ fid: 'f' + 'a'.repeat(16), bk: 'b'.repeat(32), pk: 'c'.repeat(64), name: 'ゆうき', at: Date.now(), up: 0, snap: null });
          window.TengelFriend._t.radio(); window.__frOps = []; }""")
        ops = lambda: pg.evaluate("() => (window.__frOps || []).slice()")
        P = lambda: pg.evaluate("() => { const P = window.TengelFriend._t.P; return { room: P.room, on: P.on, sweepTo: P.sweepTo > Date.now(), why: P.sweepWhy, conn: !!P.conn }; }")
        pg.evaluate("() => window.__nativeEvent('room', { ev: 'state', state: 'connected' })"); pg.wait_for_timeout(300)
        p1, o1 = P(), ops()
        pg.evaluate("() => window.TengelFriend.sweep()"); pg.wait_for_timeout(400)
        pg.evaluate("() => window.__nativeEvent('friend', { ev: 'peer', id: 'pX1', info: { k: 'fb', t: 'zz', v: '1' } })"); pg.wait_for_timeout(200)
        p2, o2 = P(), ops()
        check(p1['room'] and not p1['on'] and o1 == [] and p2['room'] and not p2['on'] and o2 == [] and not p2['conn'],
              f'部屋で つながった：フレンドの 知らせる・さがすを はじめない（ボタンの 更新も 部屋の 間は 待つ）・つながない（{o2}）')
        pg.evaluate("() => window.__nativeEvent('room', { ev: 'state', state: 'closed' })"); pg.wait_for_timeout(400)
        p3, o3 = P(), ops()
        check(not p3['room'] and p3['on'] and p3['sweepTo'] and p3['why'] == 'cb' and o3[:1] == ['start'],
              f'自分で 部屋を 閉じた（closed）→ 近くの フレンドと 近況の 交換を はじめる（{p3}・{o3}）')
        pg.evaluate("() => { const P = window.TengelFriend._t.P; P.sweepTo = 0; P.sweepWhy = ''; window.TengelFriend._t.radio(); window.__frOps = []; }"); pg.wait_for_timeout(200)
        pg.evaluate("() => window.__nativeEvent('room', { ev: 'state', state: 'connected' })"); pg.wait_for_timeout(200)
        pg.evaluate("() => window.__nativeEvent('room', { ev: 'state', state: 'idle' })"); pg.wait_for_timeout(400)
        p4, o4 = P(), ops()
        check(not p4['room'] and p4['on'] and p4['why'] == 'cb' and 'start' in o4,
              f'部屋の つながりが 切れた（idle）→ 近況の 交換を はじめる（{o4}）')
        pg.evaluate("() => window.__nativeEvent('room', { ev: 'state', state: 'closed' })"); pg.wait_for_timeout(200)
        check(P()['why'] == 'cb', 'つながって いない 部屋の closed は 何も しない')

        print('■ ③ 名前の 保存の 演出')
        pg.click('#frBtn'); pg.wait_for_selector('#frOv #frName')
        NM = """() => { const i = document.querySelector('#frOv #frName'), b = document.querySelector('#frOv [data-fr=name]'), h = document.querySelector('#frOv #frNameHint'), t = document.querySelector('#frOv .frtoast');
          if (t) t.style.pointerEvents = 'auto';
          const tr = t && !t.hidden ? t.getBoundingClientRect() : null, top = tr ? document.elementFromPoint(tr.left + tr.width / 2, tr.top + tr.height / 2) : null;
          if (t) t.style.pointerEvents = '';
          return { v: i.value, btn: b.textContent, cls: b.className, inCls: i.className, hint: h.textContent, hcls: h.className, toast: t && !t.hidden ? t.textContent : null, toastTop: !!(top && t.contains(top)) }; }"""
        n0 = pg.evaluate(NM)
        check(n0['btn'] == '保存' and 'primary' in n0['cls'] and n0['hint'] == 'フレンドに 見せる 名前だよ（本名は 入れないでね）。' and n0['toast'] is None, f'まだ 名前が ない：「保存」（目立つ 色）・いつもの 一言（{n0}）')
        pg.fill('#frOv #frName', 'ゆうき'); pg.wait_for_timeout(100); n1 = pg.evaluate(NM)
        check(n1['btn'] == '保存' and 'primary' in n1['cls'] and 'todo' in n1['hcls'] and n1['hint'] == 'まだ 保存して いないよ（「保存」を 押してね）', f'名前を 入れた（まだ 保存して いない）：「まだ 保存して いないよ」（{n1["hint"]}）')
        pg.screenshot(path=os.path.join(SHOT, 'v266_name_1.png'))
        pg.click('#frOv [data-fr=name]'); pg.wait_for_timeout(250); n2 = pg.evaluate(NM)
        saved = pg.evaluate("() => window.TengelFriend._t.S.me.name")
        check(saved == 'ゆうき' and n2['btn'] == '保存したよ ✓' and ' ok' in n2['cls'] and 'pop' in n2['cls'] and 'ok' in n2['inCls'] and 'glow' in n2['inCls'] and 'ok' in n2['hcls']
              and n2['hint'] == '「ゆうき」で 保存したよ！ フレンドには この 名前で 見えるよ' and n2['toast'] == '✓ 名前を 保存したよ' and n2['toastTop'],
              f'保存を 押した：緑の「保存したよ ✓」（はねる）・名前の 枠が 光る・「「ゆうき」で 保存したよ！…」・画面の 中の 知らせが いちばん 上に 見える（{n2}）')
        pg.screenshot(path=os.path.join(SHOT, 'v266_name_2.png'))
        g0 = pg.evaluate("() => { const t = document.getElementById('toast'); return t && !t.hidden ? t.textContent : ''; }")
        check('名前を 保存' not in g0, f'アプリの 下の 知らせ（フレンドの 画面の 後ろ）には 出さない（{g0!r}）')
        pg.evaluate("() => window.TengelFriend._t.reload()"); pg.wait_for_timeout(150); n2b = pg.evaluate(NM)
        check(n2b['btn'] == '保存したよ ✓' and 'pop' not in n2b['cls'], f'画面を 書き直しても 2.6秒は「保存したよ ✓」（はねるのは 1回）（{n2b["btn"]}）')
        pg.wait_for_timeout(2700); n3 = pg.evaluate(NM)
        check(n3['btn'] == '保存ずみ ✓' and 'done' in n3['cls'] and n3['hint'] == 'フレンドに 見せる 名前だよ（本名は 入れないでね）。' and n3['toast'] is None and 'ok' in n3['inCls'],
              f'2.6秒 たつと「保存ずみ ✓」（緑の 字）・一言は いつもの 文（{n3["btn"]}・{n3["hint"]}）')
        pg.screenshot(path=os.path.join(SHOT, 'v266_name_3.png'))
        pg.fill('#frOv #frName', 'ゆうきち'); pg.wait_for_timeout(80); pg.evaluate("() => document.querySelector('#frOv #frName').blur()")
        pg.evaluate("() => window.TengelFriend._t.reload()"); pg.wait_for_timeout(150); n4 = pg.evaluate(NM)
        check(n4['v'] == 'ゆうきち' and n4['btn'] == '保存' and 'todo' in n4['hcls'], f'書きかけ（保存して いない 名前）は 画面を 書き直しても 消えない・「まだ 保存して いないよ」（{n4["v"]}）')
        pg.press('#frOv #frName', 'Enter'); pg.wait_for_timeout(200); n5 = pg.evaluate(NM)
        check(pg.evaluate("() => window.TengelFriend._t.S.me.name") == 'ゆうきち' and n5['btn'] == '保存したよ ✓' and n5['toast'] == '✓ 名前を 保存したよ', 'Enter でも 保存 → 同じ 演出')
        pg.fill('#frOv #frName', ''); pg.click('#frOv [data-fr=name]'); pg.wait_for_timeout(200); n6 = pg.evaluate(NM)
        check(n6['toast'] == '名前を 入れてね（12文字まで）' and n6['toastTop'] and pg.evaluate("() => window.TengelFriend._t.S.me.name") == 'ゆうきち', f'空の まま 保存 → 画面の 中に「名前を 入れてね」（保存しない）（{n6["toast"]}）')
        pg.click('#frOv [data-fr=close]'); pg.wait_for_timeout(2700)
        pg.click('#frBtn'); pg.wait_for_selector('#frOv #frName'); n7 = pg.evaluate(NM)
        check(n7['v'] == 'ゆうきち' and n7['btn'] == '保存ずみ ✓', f'閉じて 開き直す：保存した 名前で「保存ずみ ✓」（書きかけは 捨てる）（{n7["v"]}・{n7["btn"]}）')
        for vw, vh in ((320, 568), (430, 932)):
            pg.set_viewport_size({'width': vw, 'height': vh}); pg.wait_for_timeout(200)
            pg.click('#frOv [data-fr=name]'); pg.wait_for_timeout(200)
            r = pg.evaluate("() => { const i = document.querySelector('#frOv #frName').getBoundingClientRect(), b = document.querySelector('#frOv [data-fr=name]').getBoundingClientRect(); return { iy: Math.round(i.top), by: Math.round(b.top), br: Math.round(b.right), vw: document.documentElement.clientWidth, bw: Math.round(b.width), sw: b.width >= 0 && document.querySelector('#frOv [data-fr=name]').scrollWidth <= Math.ceil(b.width) + 1 }; }")
            check(abs(r['iy'] - r['by']) <= 6 and r['br'] <= r['vw'] and r['sw'], f'{vw}×{vh}：「保存したよ ✓」は 名前の 横に 1行で 入る（{r}）')
        pg.set_viewport_size({'width': 390, 'height': 844})
        ctx.close()

        print('■ ④ カードバトルの 部屋：結果が 決まった あとに 相手が 出た・とちゅうで 切れた')
        ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE_CB)
        H = ctx.new_page(); G = ctx.new_page()
        H.on('pageerror', lambda e: errs.append('host: ' + str(e))); G.on('pageerror', lambda e: errs.append('guest: ' + str(e)))
        for pg in (H, G):
            boot(pg, "() => window.TengelCB && document.querySelector('#cbFab')")
            open_toys(pg, ('cb',)); pg.wait_for_timeout(300)
            pg.locator('#cbFab .fabi').click(); pg.wait_for_function("() => !!window.CBApp && !!document.querySelector('#cbOv.on')", timeout=30000, polling=200)
            pg.evaluate("() => { CBApp._guard = 0; CBApp._limit = 0; }")

        def room(hs, gs):
            H.evaluate(f"() => {{ CBApp._t.speed({hs}); CBApp._opt = {{ hands: [['k', '1', '2', '6', '6'], ['m', '3', '4', '5', '7']], turns: 3 }}; }}")
            G.evaluate(f"() => {{ CBApp._t.speed({gs}); CBNet._t.minSets = 2; }}")
            for pg in (H, G):
                if pg.evaluate("() => CBApp._t.screen") != 'menu': pg.evaluate("() => CBApp._t.menu()")
            H.locator('#cbOv .cbmenu [data-cb=host]').click(); H.wait_for_timeout(300)
            if H.locator('#cbOv .cbroom [data-cb=stkgo]').count(): H.locator('#cbOv .cbroom [data-cb=stkgo]').click(); H.wait_for_timeout(300)
            num = H.evaluate("() => document.querySelector('#cbOv .cbroom .num').textContent")
            G.locator('#cbOv .cbmenu [data-cb=join]').click(); G.wait_for_timeout(150)
            for d in num: G.locator(f'#cbOv .cbkeys [data-key="{d}"]').click()
            G.locator('#cbOv .cbkeys [data-key=go]').click()
            for pg in (H, G): pg.wait_for_function("() => CBApp._t.screen === 'game' && CBApp._t.view", timeout=30000, polling=200)

        room(0.03, 1)
        G.evaluate(BYE)
        rec0 = G.evaluate("() => { const s = CBApp._t.state; return s.win + s.lose + s.draw; }")
        H.evaluate(AUTO, {'ms': 120000, 'leave': True}); G.evaluate(AUTO, {'ms': 120000, 'leave': False})
        H.wait_for_function("() => window.__autoDone", timeout=130000, polling=200)
        G.wait_for_function("() => window.__autoDone", timeout=130000, polling=200); G.wait_for_timeout(1500)
        ha, ga, ge = H.evaluate("() => window.__autoRes"), G.evaluate("() => window.__autoRes"), G.evaluate(END)
        times = G.evaluate("() => [window.__byeAt, window.__endedAt]")
        rec1 = G.evaluate("() => { const s = CBApp._t.state; return s.win + s.lose + s.draw; }")
        check(ha['ended'] and H.evaluate("() => !document.querySelector('#cbOv.on')"), f'部屋を 作った 方：結果を 見て すぐ 閉じた（{ha}）')
        check(times[0] and times[1] and times[0] < times[1], f'ゲストは 相手が 出た（bye）とき まだ 最後の 動きの とちゅう（bye {times[0]} → 結果の 画面 {times[1]}）＝ 前の 版で 結果が 出なかった 形')
        check(ga['ended'] and ga['res'] in ('win', 'lose', 'draw') and ge['end'] and ge['gift2'] == '友達が 部屋を 出たよ（もう 1回は できないよ）' and ge['again'] is True and '対戦は ここまで' not in ge['text'] and rec1 == rec0 + 1,
              f'ゲスト：結果の 画面まで 出る（{ga["res"]}・{ge["head"]}）・「{ge["gift2"]}」・もう 1回は 押せない・勝ち負けは 1回 数えた（{rec0} → {rec1}）')
        G.screenshot(path=os.path.join(SHOT, 'v266_cb_gone.png'))
        G.evaluate("() => { const b = document.querySelector('#cbOv .cbend [data-cb=again]'); if (b) { b.disabled = false; b.click(); } }"); G.wait_for_timeout(300)
        check(G.evaluate(END)['end'] and G.evaluate("() => CBApp._t.ended"), '「もう 1回」を むりに 押しても 何も おきない（相手は もう いない）')
        G.locator('#cbOv .cbend [data-cb=menu]').click(); G.wait_for_timeout(300)
        check(G.evaluate("() => CBApp._t.screen") == 'menu' and not G.evaluate("() => CBApp._t.match"), 'メニューへ → いつもの メニュー')
        H.locator('#cbFab .fabi').click(); H.wait_for_function("() => !!document.querySelector('#cbOv.on')", timeout=15000, polling=200); H.evaluate("() => { CBApp._guard = 0; CBApp._limit = 0; }")
        room(0.03, 0.03)
        G.wait_for_function("() => CBApp._t.idle", timeout=30000, polling=200); G.wait_for_timeout(300)
        G.evaluate("() => window.__nativeEvent('room', { ev: 'state', state: 'closed' })"); G.wait_for_timeout(200)
        check(G.evaluate("() => !!CBApp._t.match") and '対戦は ここまで' not in G.evaluate(END)['text'], 'アプリの「closed」（自分で 閉じた 知らせ）は 対戦の 係は 気に しない')
        G.evaluate("() => window.__nativeEvent('room', { ev: 'state', state: 'idle' })"); G.wait_for_timeout(500)
        gl = G.evaluate(END)
        for _ in range(50):
            hl = H.evaluate(END)
            if '対戦は ここまで' in hl['text']: break
            H.wait_for_timeout(200)
        if '対戦は ここまで' not in hl['text']: print('   host:', H.evaluate("() => ({ m: !!CBApp._t.match, scr: CBApp._t.screen, calls: window.__room.calls.slice(-4), peer: window.__room.st.peer, mode: window.__room.st.mode, txt: (document.querySelector('#cbOv .cbmod') || {}).textContent })"), 'guest:', G.evaluate("() => ({ calls: window.__room.calls.slice(-4), peer: window.__room.st.peer, mode: window.__room.st.mode })"))
        check('対戦は ここまで' in gl['text'] and 'つながりが 切れたよ。2人が 同じ Wi‑Fi に つないで いると 切れにくいよ' in gl['text'] and not gl['end'],
              f'対戦の とちゅうで 切れた：「対戦は ここまで」「つながりが 切れたよ。2人が 同じ Wi‑Fi に つないで いると 切れにくいよ」（{gl["text"][:90]}）')
        check('つながりが 切れたよ。' in hl['text'] or '友達が 部屋を 出たよ' in hl['text'], f'相手（部屋を 作った 方）も 対戦は ここまで（{hl["text"][:60]}）')
        G.screenshot(path=os.path.join(SHOT, 'v266_cb_lost.png'))
        ctx.close()
        br.close()
finally:
    srv.terminate()
    shutil.rmtree(SRV if SHOT != SRV else os.path.join(SRV, 'APP'), ignore_errors=True)
check(not errs, f'画面の エラー なし（{errs[:3]}）')
print('合計', len(fails), 'NG' if fails else 'OK')
sys.exit(1 if fails else 0)
