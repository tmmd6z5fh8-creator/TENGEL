# 第4.259版：トレーニングセンターの「撫でる」を つづけて した ときの 重さ（まさちゃん 2026/12/03 13:07「トレーニングセンターの撫でるを連続でタップした時に、
#   画面が重くなることがあったんだけど、これは通信の問題なのかアプリの問題なのか分かる？ アプリの問題なら改善して直して！」）
#   → 通信では ない（トレーニングセンターは 端末の 中 だけで 動く）。アプリの 描き方：撫でて いる 間（手が 指に ついて 動く）と 7秒の 輪っかが 減る 間、
#     お世話の 札（ゲージ・ボタン など 1コマ 約1,000この 命令）まで 毎コマ はじめから 描き直して いた（iPhone は 1170×1843 画素の 紙に CPU で 描く）。
#   直した こと：毎コマ かわる もの（手・きらきら・字幕・7秒の 輪っか）は 上の 紙（.tcup）に 描く。下の 紙（.tco）は かわらない 間 さわらない。
#   ① 中身：2まいの 紙・描く 順・上の 紙は 指を 通す（pointer-events:none）
#   ② 撫でて いる 間：下の 紙は ほとんど 描かない・上の 紙だけ 描く（書きとめた 絵と じかに 描いた 絵は 1画素も ちがわない：REC.check）
#   ③ 7秒の 輪っか：上の 紙（PUSH・ごはんの 札・抽選の 札が ある ときは 下の 紙：前と 同じ 重なり）
#   ④ 見た目は 前と 同じ：1まいの 紙に ぜんぶ 描いた 絵（前の 作り）と 2まいを 重ねた 絵を 1画素ずつ くらべる（手・きらきら・字・輪っか・PUSH・抽選の 札）
#   ⑤ GitHub の Mac の たしかめ（ios/ci/selftest.js の hudrec：書きとめ役 2つ目）を 手元の ブラウザで なぞる（run.sh の RECPY・REC2PY が OK）
#   python3 test_v259_tc.py   （ios/tc_assets/ に 絵が ある とき だけ 画面の テスト。ない とき（CI）は 中身の 見くらべ と ⑤）
import json, os, shutil, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright
from toys_for_test import open_toys
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
SRV = os.path.join(W, 'srv_v259tc'); PORT = 8857; APP = f'http://localhost:{PORT}/APP/'
SHOT = os.environ.get('SHOT')
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, TARGET='app'))
from assets_dir import adir
TCA = adir('tc_assets'); HAVE = os.path.isfile(os.path.join(TCA, 'tc_dp.json')) and len(os.listdir(TCA)) > 100
pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read()
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
if HAVE:
    for f in os.listdir(TCA): shutil.copy(os.path.join(TCA, f), os.path.join(SRV, 'APP', f))
else: print('※ トレーニングセンターの 絵と 音（ios/tc_assets）が ないので、中身の 見くらべ だけ')
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


TD = open(os.path.join(W, 'test_tc_drop.py'), encoding='utf8').read()
FAKE = TD.split('FAKE = """')[1].split('"""')[0]
# WebGL の 描く 命令は 数える だけで 実行しない（test_tc_rec.py と 同じ：この 機械は WebGL を CPU で まねる ので おそい。お世話の 札の 動きは 同じ）
NOGL = r"""(() => { window.__noGL = true; for (const G of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) { if (!G) continue; const Q = G.prototype;
  for (const k of ['drawArrays', 'drawElements']) { const o = Q[k]; Q[k] = function () { if (window.__noGL) return; return o.apply(this, arguments); }; } } })();"""


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        if pg.locator('#gateGo').count():
            if not g.evaluate("e => e.classList.contains('fade')"):
                try: pg.locator('#gateGo').click(timeout=3000)
                except Exception: pass
        else:
            try: g.click(timeout=500)
            except Exception: pass
        pg.wait_for_timeout(150)


def stage_xy(pg, x, y):
    r = pg.evaluate("() => { const b = document.querySelector('#tcOv .tcst').getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }")
    return r[0] + x / 1052 * r[2], r[1] + y / 1657 * r[3]


STAT = """() => { const f = R => { const s = R.stat; return { ok: R.ok, frames: s.frames, drawn: s.drawn, same: s.same, hidden: s.hidden, forced: s.forced, bad: s.bad, notes: s.notes.slice(0, 3), checks: R.checks }; };
  return { lo: f(TCCare.REC), up: f(TCCare.REC2) }; }"""
FRAMES = "async n => { for (let i = 0; i < n; i++) await new Promise(r => requestAnimationFrame(r)); }"


def dd(a, b):
    return {L: {k: b[L][k] - a[L][k] for k in ('frames', 'drawn', 'same', 'hidden', 'forced', 'bad', 'checks')} for L in ('lo', 'up')}


# ④ 見くらべ：アプリの 1コマを 止めて（TCCare.pre・post を 空に）、同じ 時刻 t で「1まいに ぜんぶ」と「2まい」を 描いて くらべる（smooth な 値が 落ちつく まで 何回か 描く）
CMP = r"""async (scene) => {
  const C = TCCare, S = C.S, P = C.post, Q = C.pre; C.post = () => { }; C.pre = () => { };
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const lo = document.querySelector('#tcOv .tco'), up = document.querySelector('#tcOv .tcup');
  const bak = { coolUntil: S.coolUntil, callCoolUntil: S.callCoolUntil, hand: S.hand, ses: S.ses, finger: S.finger, fx: S.fx.slice(), ask: S.ask, askOut: S.askOut, phase: S.phase, push: S.push };
  try {
    const t = S.lastT;
    if (scene.cool) { S.coolUntil = t + 3.35; S.callCoolUntil = t + 5.6; } else { S.coolUntil = -1e9; S.callCoolUntil = -1e9; }
    if (scene.hand) { S.finger = [210, 1430]; S.hand = { t0: t - 1, hideT: null, press: 1 }; S.ses = { t0: t - 1, n: 1, dist: 0, zone: 'neck', down: true, last: [210, 1430], upT: null, done: false }; }
    if (scene.fx) S.fx.push({ k: 'tagUI', t0: t - 0.5, x: 170, y: 1494, txt: 'あと3秒', size: 36, dur: 1.4 }, { k: 'tagUI', t0: t - 0.4, x: 881, y: 1470, txt: 'ハートは1分に5個まで', size: 30, dur: 2.6 },
      { k: 'fly', t0: t - 0.45, x: 300, y: 900, i: 3, dur: 0.8 }, { k: 'plus', t0: t - 0.3, txt: '+5' });
    if (scene.push) C.pushShow(t - 1);
    if (scene.ask) { S.ask = { t0: t - 1, kind: 'feed', pick: null, pickT: null }; S.phase = 'ask'; }
    const N = 60;
    C.ONE.on = true; for (let i = 0; i < N; i++) P(t, false);
    const w = lo.width, h = lo.height, BG = '#3d6b35';      // 紙の 下は フィールド（WebGL：すき間 なく ぬってある）→ 同じ 緑の 地に 重ねて くらべる
    const oa = document.createElement('canvas'); oa.width = w; oa.height = h; const qa = oa.getContext('2d'); qa.fillStyle = BG; qa.fillRect(0, 0, w, h); qa.drawImage(lo, 0, 0);
    const A = qa.getImageData(0, 0, w, h).data;
    const e0 = up.getContext('2d').getImageData(0, 0, w, h).data; let upPx0 = 0; for (let i = 3; i < e0.length; i += 4) if (e0[i]) upPx0++;
    const topc0 = C._topc();
    C.ONE.on = false; for (let i = 0; i < N; i++) P(t, false);
    const topc = C._topc();
    const o = document.createElement('canvas'); o.width = w; o.height = h; const og = o.getContext('2d'); og.fillStyle = BG; og.fillRect(0, 0, w, h); og.drawImage(lo, 0, 0); og.drawImage(up, 0, 0);
    const B = og.getImageData(0, 0, w, h).data, U = up.getContext('2d').getImageData(0, 0, w, h).data;
    let diff = 0, mx = 0, upPx = 0, any = 0;
    for (let i = 0; i < A.length; i += 4) {
      let d = 0; for (let c = 0; c < 4; c++) { const e = Math.abs(A[i + c] - B[i + c]); if (e > d) d = e; }
      if (d) { any++; if (d > 6) diff++; if (d > mx) mx = d; }      // 6まで：すき通った 色を 重ねる 順の 丸め（2まいに 分けると 重ねる 回数が 1回 ふえる）・目には 見えない
      if (U[i + 3]) upPx++;
    }
    return { w, h, diff, any, mx, upPx: upPx / (w * h), upPx0, topc, topc0, n: w * h };
  } finally {
    Object.assign(S, { coolUntil: bak.coolUntil, callCoolUntil: bak.callCoolUntil, hand: bak.hand, ses: bak.ses, finger: bak.finger, fx: bak.fx, ask: bak.ask, askOut: bak.askOut, phase: bak.phase, push: bak.push });
    C.ONE.on = false; C.post = P; C.pre = Q;
  }
}"""

try:
    print('■ ① 中身')
    care = open(os.path.join(W, 'tc', 'tc_care.js'), encoding='utf8').read(); app = open(os.path.join(W, 'tc', 'tc_app.js'), encoding='utf8').read()
    bundle = open(os.path.join(SRV, 'APP', 'tc_bundle.js'), encoding='utf8').read()
    check('  function mkRec() {' in care and 'const REC = mkRec(), REC2 = mkRec();' in care and 'const REC = (() => {' not in care, '書きとめ役（REC）を2つ 作る：下の 紙（REC）・上の 紙（REC2）')
    check("    layer(REC, G0, 1, t, hide);\n    layer(REC2, G1, 2, t, hide);" in care and "function layer(R, G, part, t, hide) {" in care and "layer(REC, G0, 0, t, hide); return; }" in care
          and "    if (part === 1) return;\n    if (part === 2 && TOPC) drawCools(t);\n    // 手（画面の 上で いつも 同じ 大きさ）\n    if (S.hand) {" in care
          and "drawUI(t, part === 1 && TOPC);" in care and "G1 = o.top ? o.top.getContext('2d') : null;" in care,
          '下の 紙：バナー・お世話の 絵・ゲージ・ボタン・PUSH・ごはんの 札・抽選の 札／上の 紙：7秒の 輪っか・手・きらきら・字幕（上の 紙が ないときは 1まいに ぜんぶ）')
    check("const coolTop = () => !!G1 && !ONE.on && !(S.push || S.chooser || S.ask || S.askOut);" in care and "TOPC = coolTop();" in care and care.count('coolRing(t, ') == 5 and care.count('  function coolRing(t, x, y, r, until, col) {') == 1
          and "if (k === 'pet' && t < S.coolUntil && !noCool) coolRing(t, x, y, r, S.coolUntil, '#ff9cbc');" in care and "if (k === 'call' && t < S.callCoolUntil && !noCool) coolRing(t, x, y, r, S.callCoolUntil, '#8fd0ff');" in care,
          '7秒の 輪っか：上に 札（PUSH・ごはんの 札・抽選の 札）が ないときは 上の 紙（コマの はじめに 1回 決める）・描く 命令は 前と 同じ（coolRing）')
    check('<canvas class="tco"></canvas><canvas class="tcup"></canvas><button type="button" class="tcpl"' in app and '#tcOv .tcst .tcup{pointer-events:none}' in app
          and "cvTop = ov.querySelector('.tcst .tcup');" in app and 'for (const c of [cvGL, cvOv, cvTop, cvFx])' in app and 'canvas: cvOv, top: cvTop,' in app and 'if (TCCare.REC2) TCCare.REC2.dirty();' in app,
          'アプリ：上の 紙（.tcup）は 下の 紙の すぐ上・作戦会議と 看板の ボタンより 下・指は 下の 紙へ 通す・大きさは ほかの 紙と 同じ・もどったときは 2まいとも 描き直す')
    check('const REC = mkRec(), REC2 = mkRec();' in bundle and 'class="tcup"' in bundle and 'top: cvTop' in bundle, 'アプリの 束（tc_bundle.js）に 入っている')

    print('■ ⑤ GitHub の Mac の たしかめ（selftest.js の hudrec）を 手元で')
    ST = open(os.path.join(W, 'ios', 'ci', 'selftest.js'), encoding='utf8').read(); RUN = open(os.path.join(W, 'ios', 'ci', 'run.sh'), encoding='utf8').read()
    A0 = "    await step(R, 'hudrec', async function () {\n"; i0 = ST.index(A0) + len(A0); i1 = ST.index("\n    });\n", i0)
    body = ST[i0:i1]
    snip = lambda name: RUN.split(name + "='\n")[1].split("\n'\n")[0]
    check("care recorder 2: $(python3 -c \"$REC2PY\"" in RUN and "care recorder 2 (ipad): $(python3 -c \"$REC2PY\"" in RUN and 'var R2 = window.TCCare.REC2;' in body, 'run.sh：iPhone・iPad で「care recorder 2」の 行を 出す')
    with sync_playwright() as p:
        b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo'); ctx.add_init_script(FAKE)
        pg = ctx.new_page(); e5 = []; pg.on('pageerror', lambda e: e5.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1200); gate(pg); pg.wait_for_timeout(400)
        out = pg.evaluate("async () => { const sleep = ms => new Promise(r => setTimeout(r, ms));\n" + body + "\n}")
        ctx.close(); b.close()
    tf = tempfile.NamedTemporaryFile('w', suffix='.json', delete=False); json.dump({'hudrec': out}, tf); tf.close()
    l1 = subprocess.run(['python3', '-c', snip('RECPY'), tf.name], capture_output=True, text=True).stdout.strip(); l2 = subprocess.run(['python3', '-c', snip('REC2PY'), tf.name], capture_output=True, text=True).stdout.strip(); os.unlink(tf.name)
    check(l1.endswith('-> OK') and l2.endswith('-> OK') and not e5, f'care recorder: {l1[:160]}… ／ care recorder 2: {l2[:200]}')

    if HAVE:
        with sync_playwright() as p:
            b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
            ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo'); ctx.add_init_script(NOGL); ctx.add_init_script(FAKE)
            pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(600)
            open_toys(pg, ('drop',))
            pg.evaluate("() => document.querySelectorAll('.tabbar button')[2].click()"); pg.wait_for_timeout(300)
            pg.locator('#tcFab').click()
            pg.wait_for_function("() => window.TCApp && TCApp.state && window.TCCare && TCCare.on && !document.querySelector('#tcOv .tcld')", timeout=120000); pg.wait_for_timeout(1500)

            def shot(name):
                if SHOT: os.makedirs(SHOT, exist_ok=True); pg.screenshot(path=os.path.join(SHOT, name + '.png'))

            print('■ ① 画面の 紙')
            dom = pg.evaluate("""() => { const st = document.querySelector('#tcOv .tcst'), cs = [...st.children].map(e => e.className.split(' ')[0]), lo = st.querySelector('.tco'), up = st.querySelector('.tcup'), r = st.getBoundingClientRect();
              const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height * 0.55);
              return { order: cs, w: [lo.width, up.width], h: [lo.height, up.height], pe: getComputedStyle(up).pointerEvents, hit: hit && hit.className, layers: TCCare.layers, head: !!document.querySelector('#tcOv > .tch .tcbk') }; }""")
            o = dom['order']
            check(dom['layers'] and o.index('tco') + 1 == o.index('tcup') and o.index('tcup') < o.index('tcpl') < o.index('tchs') < o.index('tcfx') and dom['w'][0] == dom['w'][1] and dom['h'][0] == dom['h'][1]
                  and dom['pe'] == 'none' and dom['hit'] == 'tco' and dom['head'], f'上の 紙：下の 紙の すぐ 上（{o}）・同じ 大きさ（{dom["w"]}）・指は 下の 紙へ（{dom["hit"]}）・上の 帯（戻る）はそのまま')

            print('■ ② 撫でて いる間')
            pg.evaluate("() => { TCCare.REC.check(true); TCCare.REC2.check(true); }"); pg.evaluate(FRAMES, 4)
            a0 = pg.evaluate(STAT)
            pg.evaluate("() => { const S = TCCare.S; S.coolUntil = -1e9; S.got = []; S.heart = S.heartShow = 0; TCApp.state.heart = 0; TCApp.state.hauto = Date.now() + 7200000; TCCare.RULE.petHearts = [[1, 2]]; TCCare.press(S.lastT, 'pet'); }")      # くじ（開いて 閉じるまでに 1回：第4.320版）の 運に よらない ように、この 試験では かならず 2こ
            pg.wait_for_function("() => TCCare.S.phase === 'pet'", timeout=30000); pg.wait_for_timeout(600)
            s1 = pg.evaluate(STAT); h0 = pg.evaluate("() => TCCare.S.heart"); hd = 0
            for k in range(4):                                  # 4回 なでる（1回：指を おいて 左右に 6回 なぞる → はなす）
                w = pg.evaluate("() => { const HO = TCCare._hb[0], n = TCHorse.where(HO, 'withers') || TCHorse.where(HO, 'poll'), Z = TCCare.S.zoom; return n ? [(n[0] - Z.cx) * Z.z + 1052 / 2, (n[1] - Z.cy) * Z.z + 1657 / 2] : [526, 800]; }")
                x0, y0 = stage_xy(pg, w[0] - 100, w[1] + 40); pg.mouse.move(x0, y0); pg.mouse.down()
                for i in range(6):
                    x, y = stage_xy(pg, w[0] - 100 + 200 * ((i + 1) % 2), w[1] + 40 + 10 * (i % 2)); pg.mouse.move(x, y, steps=5)
                    if i == 0: hd += pg.evaluate("() => TCCare.S.hand ? 1 : 0")      # なぞり はじめ（3回 なでると 手は 0.55秒で しまう）
                if k == 1: shot('v259tc_pet')
                pg.mouse.up(); pg.wait_for_timeout(900)
            s2 = pg.evaluate(STAT); h1 = pg.evaluate("() => TCCare.S.heart")
            d = dd(s1, s2)
            check(hd >= 3 and h1 == h0 + 2 and d['lo']['frames'] >= 20, f'撫でる（指でなぞる）は 今までどおり 動く（手が 出る {hd}/4回・ハート {h0} → {h1}）')
            check(d['up']['drawn'] >= d['up']['frames'] * 0.6 and d['lo']['drawn'] <= d['lo']['frames'] * 0.3 + 2,
                  f'なぞっている 間（{d["lo"]["frames"]}コマ）：上の 紙は {d["up"]["drawn"]}コマ 描く・下の 紙（ゲージ・ボタン）は {d["lo"]["drawn"]}コマ だけ（前は 手が 動く たびに 毎コマ ぜんぶ）')
            pg.wait_for_function("() => TCCare.S.phase === 'idle'", timeout=40000); pg.wait_for_timeout(600)

            print('■ ③ 7秒の 輪っか')
            c0 = pg.evaluate(STAT)
            pg.evaluate("() => { const S = TCCare.S; S.coolUntil = S.lastT + 4; S.coolFrom = S.lastT; S.callCoolUntil = S.lastT + 4; }"); pg.evaluate(FRAMES, 3)
            c1 = pg.evaluate(STAT); pg.wait_for_timeout(2000); c2 = pg.evaluate(STAT); shot('v259tc_cool')
            tp = pg.evaluate("() => TCCare._topc()")
            d = dd(c1, c2)
            check(tp and d['up']['drawn'] >= d['up']['frames'] * 0.6 and d['lo']['drawn'] <= max(d['lo']['frames'] * 0.3 + 2, 18),      # 下の 紙は 時間で きまった 回数（2秒で 15回 くらい）＝ 機械が こんで コマが 少ない ときの ぶん
                  f'輪っかが 減っている 間（{d["lo"]["frames"]}コマ）：上の 紙は {d["up"]["drawn"]}コマ 描く・下の 紙は {d["lo"]["drawn"]}コマ だけ')
            # ごはんの 札（抽選を する／しない）が 出た：輪っかは 下の 紙（札の 下：前と 同じ 重なり）
            pg.evaluate("() => { const S = TCCare.S; S.coolUntil = S.lastT + 4; S.callCoolUntil = S.lastT + 4; S.stock = Math.max(S.stock, 3); TCCare.press(S.lastT, 'feed'); }")
            pg.wait_for_function("() => !!TCCare.S.ask || !!TCCare.S.chooser", timeout=20000); pg.evaluate(FRAMES, 3)
            tp2 = pg.evaluate("() => TCCare._topc()"); q0 = pg.evaluate(STAT); pg.wait_for_timeout(1000); q1 = pg.evaluate(STAT); d = dd(q0, q1)
            check(not tp2 and d['lo']['drawn'] >= d['lo']['frames'] * 0.6, f'ごはんの 札が出ている 間：輪っかは 下の 紙（札の下）に 描く（{d["lo"]["frames"]}コマ 中 {d["lo"]["drawn"]}コマ）')
            if pg.evaluate("() => !!TCCare.S.ask"): pg.evaluate("() => TCCare.press(TCCare.S.lastT, 'askback')")
            pg.wait_for_timeout(300)
            if pg.evaluate("() => !!TCCare.S.chooser"): pg.evaluate("() => TCCare.press(TCCare.S.lastT, 'chback')")
            pg.wait_for_function("() => TCCare.S.phase === 'idle' && !TCCare.S.ask && !TCCare.S.chooser", timeout=20000); pg.wait_for_timeout(400)
            fin = pg.evaluate(STAT)
            check(fin['lo']['bad'] == 0 and fin['up']['bad'] == 0 and fin['lo']['checks'] > 100 and fin['up']['checks'] > 100,
                  f'ここまで：書きとめて 描いた 絵と じかに 描いた 絵は 1画素も ちがわない（下 {fin["lo"]["checks"]}コマ・上 {fin["up"]["checks"]}コマ・ちがい {fin["lo"]["bad"]}・{fin["up"]["bad"]}）{fin["lo"]["notes"]}{fin["up"]["notes"]}')
            pg.evaluate("() => { TCCare.REC.check(false); TCCare.REC2.check(false); }")

            print('■ ④ 見た目は 前（1まいの 紙）と 同じ')
            for nm, sc in (('何も ない', {}), ('7秒の 輪っか＋手＋字・ハート（輪っかの 上に 手と 字）', {'cool': 1, 'hand': 1, 'fx': 1}), ('PUSHが出ている（輪っかは 下の 紙）', {'cool': 1, 'push': 1, 'fx': 1}),
                           ('抽選の 札が出ている（輪っかは 下の 紙）', {'cool': 1, 'ask': 1, 'hand': 1})):
                r = pg.evaluate(CMP, sc)
                want_top = not sc.get('push') and not sc.get('ask')
                check(r['diff'] == 0 and r['mx'] <= 6 and r['any'] <= r['n'] * 0.01 and r['upPx0'] == 0 and r['topc'] == want_top and (r['upPx'] > 0.002 if (sc.get('hand') or sc.get('fx') or (want_top and sc.get('cool'))) else r['upPx'] == 0),
                      f'{nm}：1まいに 描いた 絵と 2まい 重ねた 絵の ちがい 最大 {r["mx"]}（色の 丸め：ちがう 画素 {r["any"] / r["n"]:.2%}）・上の 紙に 描いた 所 {r["upPx"]:.2%}・輪っかは {"上" if r["topc"] else "下"}の 紙')
            pg.evaluate(FRAMES, 4)
            check(errs == [], f'エラーなし（{errs[:3]}）')
            ctx.close(); b.close()
finally:
    srv.terminate()
print('\n' + ('✅ ぜんぶ OK' if not fails else f'❌ {len(fails)}件おかしい'))
for f in fails: print('  - ' + f)
sys.exit(1 if fails else 0)
