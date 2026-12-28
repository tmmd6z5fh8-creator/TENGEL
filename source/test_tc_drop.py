# トレーニングセンターの「お世話チャレンジ」（玉を 落とす 台：第4.173版）の テスト
#   まさちゃん 2026/11/14 23:34「トレーニングセンターの抽選を、今のボタンと、もう一つボール落としができるようにしたい！…パチンコを選択すると5個玉を落とすことができる。
#     お世話トークンが5個以上ある場合は、5回の抽選が終わったら、続けてやる、終わり、を選べるボタンがでてくる。…確率とかは、今の抽選のまま…
#     先バレの光る色(示唆) 10P〜300Pは、青／ルーレット1/125は、緑／1/245は、紫／1/399は、赤／幻の馬ルーレットは、金／神様馬ルーレットとチケット扉は、虹色」
#   23:40「1個1トークン・5マス・（特化ゾーンは）金色」／11/15 00:40「コップに玉が入って、当選した瞬間に、音と一緒に…当選の色のデザインと光が付く…青から虹色にかけて光りは激しく大きく」
#   ・App Store版（TARGET=app）：PUSH の 左下の 入口 → 台 → 玉（くじは 決めた 数で）→ 馬バレ → 保留 → 保留結果を見る → 続けてやる／終わり・途中で 閉じた とき・絵が ない とき・光の 点めつ
#   ・テスト版（TENGEL_TEST=1）：道具箱の「④ お世話チャレンジ」
#   python3 test_tc_drop.py   （ios/tc_assets/ に 台の 絵（tc_dp.json）が ある とき だけ 画面の テスト。ない とき（CI）は 中身の 見くらべ だけ）
#   光の 点めつ（馬バレ 6色）は test_tc_drop_flash.py（コマを 写すので 時間が かかる：ふだんの テストとは 別）
import json, os, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
from toys_for_test import open_toys      # 第4.212版：おもちゃ（TENGERカードバトル・お世話チャレンジ）を 0P で 解放した ことに する（テスト用）
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
SRV = os.path.join(W, 'srv_tc'); PORT = 8812; APP = f'http://localhost:{PORT}/APP/'; TESTB = f'http://localhost:{PORT}/TEST/'
SHOT = os.environ.get('SHOT')          # 画面を 写す フォルダ（見る 用）
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, TARGET='app'))
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'TEST')], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, TARGET='app', TENGEL_TEST='1'))
from assets_dir import adir
TCA = adir('tc_assets'); HAVE = os.path.isfile(os.path.join(TCA, 'tc_dp.json')) and len(os.listdir(TCA)) > 100
for d in ('APP', 'TEST'):
    pth = os.path.join(SRV, d, 'index.html'); html = open(pth, encoding='utf8').read()
    open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
    if HAVE:
        for f in os.listdir(TCA): shutil.copy(os.path.join(TCA, f), os.path.join(SRV, d, f))
if not HAVE: print('※ お世話チャレンジの 絵と 音（ios/tc_assets の tc_dp.json）が ないので、中身の 見くらべ だけ')
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


FAKE = """
window.__NATIVE_INFO = { version: '1.0', build: '7', device: 'phone' };
window.__notify = { auth: 'notDetermined', items: [], calls: [] };
window.__marks = {};
window.webkit = { messageHandlers: { tengel: { postMessage: function (m) {
  var P = m.payload, val = true;
  if (m.name === 'notify') { var NN = window.__notify; NN.calls.push(P);
    if (P.op === 'status') val = { ok: true, auth: NN.auth };
    else if (P.op === 'permission') { NN.auth = 'authorized'; val = { ok: true, granted: true, auth: NN.auth }; }
    else if (P.op === 'sync') { NN.items = P.items; val = { ok: true, scheduled: P.items.length, auth: NN.auth }; }
    else if (P.op === 'opened') val = { ok: true, opened: null };
    else val = { ok: true, list: NN.items }; }
  if (m.name === 'iap') val = P.op === 'products' ? { ok: true, products: [] } : { ok: true, list: [], current: [], unfinished: [], active: [] };
  if (m.name === 'marker') { var k = P.key || 'm', M = window.__marks; if (P.op === 'set') { M[k] = P.value || '1'; val = { ok: true }; } else if (P.op === 'del') { delete M[k]; val = { ok: true }; } else val = { ok: true, has: k in M, value: M[k] }; }
  setTimeout(function () { window.__nativeReply(m.id, true, val); }, 20);
} } } };
"""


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


def stage_click(pg, x, y):            # フィールドの 座標（1052×1657）で タップ
    r = pg.evaluate("() => { const b = document.querySelector('#tcOv .tcst').getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }")
    pg.mouse.click(r[0] + x / 1052 * r[2], r[1] + y / 1657 * r[3])


def open_tc(pg, url, wait_drop=True, toy=True):
    pg.goto(url); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(600)
    if toy: open_toys(pg, ('drop',))      # 第4.212版：お世話チャレンジは おもちゃ（3,000P で 解放）→ ここでは 解放ずみに する（解放の 窓は「■ App Store版：入口」で 本物の 流れを 見る）
    pg.evaluate("() => document.querySelectorAll('.tabbar button')[2].click()"); pg.wait_for_timeout(300)
    pg.locator('#tcFab').click()
    pg.wait_for_function("() => window.TCApp && TCApp.state && window.TCCare && TCCare.on && !document.querySelector('#tcOv .tcld')", timeout=90000); pg.wait_for_timeout(1000)
    if wait_drop: pg.wait_for_function("() => window.TCDrop && TCDrop.ready()", timeout=30000)


# ---- ページの 中で 使う 小さな 道具 ----
INFO = "() => TCDrop.info()"
# いまの ようす（保存・財布）：wal＝財布（あずかりも）・dp＝わたして いない 当たり・saved＝localStorage の 中
ST = """() => { const s = TCApp.state, sv = JSON.parse(localStorage.getItem('tengel.tc')) || {}, S = TCCare.S; return { stock: S.stock, sstock: sv.stock, cares: s.cares, total: s.total || 0, rs: s.rs.n, tickets: s.tickets || 0,
  dp: (s.dp && s.dp.holds || []).map(z => [z.k, z.c, z.vis]), sdp: (sv.dp && sv.dp.holds || []).map(z => [z.k, z.c]), wal: TengelWallet.total() + TengelWallet.hold().total,
  push: !!(S.push && S.push.hideT == null), fxHold: !!S.fxHold, open: TCDrop.isOpen(), pend: s.pend ? s.pend.k : null }; }"""
SETTOK = "n => { const S = TCCare.S, s = TCApp.state; S.stock = n; S.stockShow = n; s.stock = n; s.stockAt = Date.now(); S.high = 0; s.high = 0; }"
PUSH_ON = "() => { const S = TCCare.S; if (!(S.push && S.push.hideT == null)) TCCare.pushShow(S.lastT + 0.05); }"
PUSH_LIVE = "() => { const S = TCCare.S; return !!(S.push && S.push.hideT == null); }"
# PUSH を 出して、その 場で（同じ 瞬間に）入口の 所へ 指を ふれる（本物の 指の 出来事：お世話の キャンバスへ）
EARLY = """() => { const S = TCCare.S, G = TCCare.PUSHG, st = document.querySelector('#tcOv .tcst'), cv = document.querySelector('#tcOv .tco'), r = st.getBoundingClientRect();
  if (!(S.push && S.push.hideT == null)) TCCare.pushShow(S.lastT + 0.05);
  const o = { bubbles: true, clientX: r.left + G.dp[0] / 1052 * r.width, clientY: r.top + G.dp[1] / 1657 * r.height, pointerId: 8, pointerType: 'touch', isPrimary: true };
  cv.dispatchEvent(new PointerEvent('pointerdown', o)); cv.dispatchEvent(new PointerEvent('pointerup', o)); return { shown: !!(S.push && S.push.hideT == null) }; }"""
# その 当たりが 出る くじの 数（いまの 馬の 表の 中で、その 当たりの 幅の まん中。高確ゾーンは なしで）
RND_FOR = """(want) => { const T = TCApp._t, tab = TCApp.state.visit ? T.PRIZES_VISIT[TCApp.state.visit.kind] : T.PRIZES; let a = 0;
  for (const [p, z] of tab) { if (z.k === want.k && (want.k !== 'pt' || z.v === want.v) && (want.k !== 'rt' || !want.tier || z.tier === want.tier)) return a + p / 2; a += p; } return null; }"""
# 「玉を落とす」を 押す：その 間 だけ くじ（Math.random）を 決めた 数の 列に する（列が おわったら さいごの 数）。押せた ときは true
GO = """([seq]) => { const R = Math.random, q = (seq || []).slice(); let last = q.length ? q[q.length - 1] : 0.995; TCCare.S.high = 0; TCApp.state.high = 0;
  Math.random = () => (q.length ? (last = q.shift()) : last);
  try { return TCDrop.tap('go'); } finally { Math.random = R; } }"""
# 「玉を落とす」を 本物の 指の 出来事（pointerdown：台の キャンバスへ）で 押す。その 間 だけ くじを 決めた 数の 列に する（test_tc.py の PRESS と 同じ やり方）
GO_PTR = """([seq]) => { const R = Math.random, q = (seq || []).slice(); let last = q.length ? q[q.length - 1] : 0.995; TCCare.S.high = 0; TCApp.state.high = 0;
  const st = document.querySelector('#tcOv .tcst'), cv = st.querySelector('canvas.tcdp'), r = st.getBoundingClientRect(), g = TCDrop.geo().go;
  const o = { bubbles: true, cancelable: true, clientX: r.left + g[0] / 1052 * r.width, clientY: r.top + g[1] / 1657 * r.height, pointerId: 9, pointerType: 'touch', isPrimary: true };
  Math.random = () => (q.length ? (last = q.shift()) : last);
  try { cv.dispatchEvent(new PointerEvent('pointerdown', o)); } finally { Math.random = R; }
  cv.dispatchEvent(new PointerEvent('pointerup', o)); return TCDrop.info().phase === 'fall'; }"""
# 時計を 手で 進める（1/60秒ずつ・1コマ ごとに 待って いる 続き〈await〉を 流す）。cond（文字列の 式）が 本当に なったら そこで 止まる。返り値＝進めた 秒
TICK = """async ([sec, cond]) => { const T = TCDrop._t, f = cond ? new Function('return (' + cond + ')') : null; let n = 0;
  for (; n < Math.round(sec * 60); n++) { if (f && f()) break; if (!T.tick(1 / 60)) break; await null; } return n / 60; }"""
SES = "() => { const a = TCDrop._t.rec.map(q => q[1]); TCDrop._t.rec.length = 0; return a; }"      # 台が 鳴らした 音（名前）を 取り出して 空に する
# 第4.174版：ランプ（馬バレの 丸）の ようす：色（−1＝ついて いない・0＝はずれの 白）・ついた 時刻・明るさ／馬バレ音が 鳴った 時刻（台の 時計）
LAMP = "() => { const S = TCDrop.state, L = S && S.lcd, q = TCDrop.info(), u = TCDrop._t.rec.filter(e => e[1].startsWith('dp_umb')).pop(); return { c: L ? L.c : -1, t0: L ? L.t0 : null, lamp: q ? q.lamp : 0, white: !!(q && q.white), seT: u ? u[0] : null }; }"
# 1コマずつ n コマ 進めて、ランプの 明るさ・オーラの 強さを ならべる
WAVE = "async n => { const T = TCDrop._t, out = []; for (let i = 0; i < n; i++) { const q = TCDrop.info(); out.push([q.lamp, q.aura]); T.tick(1 / 60); await null; } return out; }"
FX_ON = "() => !!document.querySelector('#tcOv .tcfx.on')"


def seq_for(pg, want):
    """その当たりを 出す くじの 列（外れ＝None）"""
    if want is None: return [0.995]
    r = pg.evaluate(RND_FOR, want); assert r is not None, want
    if want['k'] == 'tk': return [r, 0.9, 0.3]          # 枚数（1枚）・番号
    if want['k'] == 'zn': return [r, 0.3, 0.9]          # 番号・上乗せは 0回（1,000P）
    return [r, 0.3, 0.3]                               # 番号・ルーレットは 安い 方


def drop_ball(pg, want):
    """玉を 1個 落として、コップに入って 馬バレ（か 外れ）が 出て、次を 押せる ように なる まで 進める → (押した 直後, 入る 直前, 出た 直後, 音, 終わった あと)"""
    ok = pg.evaluate(GO, [seq_for(pg, want)]); a = pg.evaluate(INFO); sa = pg.evaluate(ST)
    fb = pg.evaluate("() => { const b = TCDrop.state.ball; return b ? [b.t0, b.p.tin] : null; }")      # 第4.261版：落とした 時刻と コップに 入る コマ
    pg.evaluate(TICK, [8, "TCDrop.state.ball && (TCDrop.state.t - TCDrop.state.ball.t0) * TCDrop.FPS >= TCDrop.state.ball.p.tin - 2 * TCDrop.RATE"]); b = pg.evaluate(INFO); pg.evaluate(SES)
    pg.evaluate(TICK, [8 / 60, None]); m1 = pg.evaluate(LAMP)    # 入って 0.1秒：当たりは 音 だけ 先に 鳴って いる（馬バレは まだ）
    inT = pg.evaluate("() => { const S = TCDrop.state, b = S.ball || S.balls[S.balls.length - 1]; return b ? b.inT : null; }")
    fall = [round(inT - fb[0], 4), round(fb[1] / pg.evaluate('TCDrop.FPS'), 4), fb[1]] if fb and inT is not None else None      # 入るまでの 秒（はかった・コマ ÷ FPS）・コマ
    pg.evaluate(TICK, [10 / 60, None]); m = pg.evaluate(LAMP)    # 入って 0.27秒：はずれは 音と いっしょに 白い 光
    pg.evaluate(TICK, [0.3, None]); c = pg.evaluate(INFO); lp = pg.evaluate(LAMP); snd = pg.evaluate(SES)
    pg.evaluate(TICK, [6, "TCDrop.state.phase !== 'fall'"]); pg.evaluate(TICK, [0.2, None]); d = pg.evaluate(INFO)
    return dict(ok=ok, a=a, sa=sa, b=b, m1=m1, m=m, c=c, lp=lp, snd=snd, d=d, fall=fall)


def tap_see(pg):
    """「保留結果を見る」を押す：かぎが あいて 0.25秒 たって から 押せる。時計を 手で 進めた すぐ あと（本当の 時間に もどした 所）は、台の 時計が そこまで 進むのを待って から 押す
       （第4.177版：台の 下を 描かなくなって 1コマが 速く なった ＝ 前は たまたま 1コマで 0.1秒 進んで 間に合っていた）"""
    pg.wait_for_function("() => { const S = TCDrop.state; return !!S && S.phase === 'wait' && S.t >= S.unlockT + 0.3; }", timeout=20000)
    return pg.evaluate("() => TCDrop.tap('see')")


def finish_fx(pg, limit=150):
    """「保留結果を見る」の あと：いつもの 演出（ルーレット・特化ゾーン・チケット）は タップで 進めて、おしまいの 札まで 待つ"""
    t0 = time.time(); ops = []
    while time.time() - t0 < limit:
        s = pg.evaluate(INFO)
        if not s or s['phase'] == 'end': break
        fx = pg.evaluate(FX_ON); ops.append(s['op'])
        if fx:
            q = pg.evaluate("() => { const r = document.querySelector('#tcOv .tcfx').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }")
            pg.mouse.click(q[0] + q[2] / 2, q[1] + q[3] * 0.62)
        pg.wait_for_timeout(250)
    return ops


try:
    # ---------- 中身の 見くらべ（絵が なくても）----------
    print('■ 中身')
    src = {n: open(os.path.join(W, 'tc', n), encoding='utf8').read() for n in ('tc_drop.js', 'tc_app.js', 'tc_care.js', 'tc_guide.js', 'tc_test.js')}
    bundle = open(os.path.join(SRV, 'APP', 'tc_bundle.js'), encoding='utf8').read(); bundle_t = open(os.path.join(SRV, 'TEST', 'tc_bundle.js'), encoding='utf8').read()
    check('window.TCDrop = TCDrop' in bundle and 'canvas.tcdp' in bundle and 'tc_dp.json' in bundle, 'アプリの 束（tc_bundle.js）に 台（TCDrop）が 入っている')
    check('data-sec="drop"' in bundle_t and 'data-sec="drop"' not in bundle and 'testList' in bundle, 'テスト版の道具箱の「④ お世話チャレンジ」は テスト版 だけ（App Store版の 束には入らない）')
    web = open(os.path.join(W, 'tengel3.html'), encoding='utf8').read() if os.path.exists(os.path.join(W, 'tengel3.html')) else ''
    check('TCDrop' not in web and 'tc_dp' not in web, 'Web版（tengel3.html）には入らない')
    low = bundle.lower()
    check(not any(w in low for w in ('パチンコ', 'pachinko', 'ぱちんこ', 'gambl', 'ギャンブル')), 'アプリの 束に その 言葉（遊技機・かけごとの 名前）は 入れない')
    # 第4.174版：ランプの 強弱は 音の 拍（ピ）に 合わせる（拍の 数・拍と 拍の 間・長い 拍の 数は 音を 作る 道具と 同じ 数字）・当たりの 音は 馬バレより 0.1秒 先・はずれの 白い レンズに うすい 字
    d_ = src['tc_drop.js']; sx = open(os.path.join(W, 'kisekae', 'tc', 'snd', 'sfx_drop.py'), encoding='utf8').read()
    n_beat = eval(re.search(r'^N_BEAT = (\{[^}]*\})', sx, re.M).group(1)); n_long = eval(re.search(r'^N_LONG = (\{[^}]*\})', sx, re.M).group(1))
    p_beat = float(re.search(r'^BEAT = ([0-9.]+)', sx, re.M).group(1)); p_gap = float(re.search(r'^LONG_GAP = ([0-9.]+)', sx, re.M).group(1))
    js_pip = [(int(a_), int(b_)) for a_, b_ in re.findall(r'pip: (\d+), long: (\d+), lo:', d_)]; js_c = re.search(r'const BEAT = ([0-9.]+), LONG_GAP = ([0-9.]+);', d_); js_l = re.search(r'const WIN_AT = ([0-9.]+), LEAD = ([0-9.]+);', d_)
    check(js_pip == [(1, 1)] + [(n_beat[c], n_long[c]) for c in range(1, 7)] + [(n_beat[6], n_long[6])] and [p for p, _ in js_pip] == [1, 2, 3, 4, 5, 7, 8, 8] and js_c is not None and float(js_c.group(1)) == p_beat == 0.1 and float(js_c.group(2)) == p_gap,
          f'ランプの 拍（数と 長い 拍 {js_pip}・間 {js_c and js_c.group(1)}秒・虹の 長い 拍の 間 {js_c and js_c.group(2)}秒）は 音を 作る 道具（sfx_drop.py：{n_beat}・{n_long}・{p_beat}・{p_gap}）と 同じ')
    check(js_l is not None and float(js_l.group(2)) == 0.1 and "later(LEAD, () => { S.lcd = { c, t0: S.t, off: null }; });" in d_ and d_.index("se('dp_umb' + Math.min(c, 6));") < d_.index("later(LEAD, () => { S.lcd"),
          '当たり：先に 音・0.1秒 後に 馬バレ（LEAD＝0.1）')
    import assets_dir as _A
    _um = {f'tc_se_dp_um{v}{c}.m4a' for v in 'ab' for c in range(1, 7)}; _old = {f for f in _um if 'uma' in f}
    check(_A.superseded('tc_assets', _um) == _old and _A.superseded('tc_assets', _um - {'tc_se_dp_umb4.m4a'}) == set() and "'tc_se_dp_umb6.m4a'" in src['tc_app.js'] and 'tc_se_dp_uma' not in src['tc_app.js'],
          '馬バレ音は 作り直した 6つ（umb1〜6）を 鳴らす・前の 6つ（uma1〜6）は アプリに 入れない（新しい 6つが そろっている ときだけ。元の フォルダには 残す）')
    check("label('ハズレ', cx, cy + 3" in d_ and "'ハズレ'" in bundle and 'rgba(96,112,160,0.17)' in d_, '外れの 白い レンズには とても 薄い 字で「ハズレ」（模様は なし）')
    a = src['tc_app.js']
    check('z = draw();' in a[a.index('function pendDraw()'):a.index('async function dropOpen')] and "const DROP = mkPlay('dp', 'drop')" in a and 'const z = draw(); if (!z) return null;' in a,      # 第4.287版から：次の 1回の くじは pendDraw（予告の もと）が 引く
          '抽選は PUSHと同じ くじ（draw）を 1回 引く（PUSH＝lottery・玉＝DROP.drop：確率は 今の まま）')
    check("TCCare.dropUse(clock())" in a and "ev(t, 'token', { mute: true })" in src['tc_care.js'] and "if (e.k === 'token') { st.cares += 1;" in a,
          '玉 1こ＝お世話トークン 1こ＝お世話 1回（PUSHを1回 押したのと 同じ 数え方：ev token）')

    if HAVE:
        dp = json.load(open(os.path.join(TCA, 'tc_dp.json')))
        P = dp['paths']; cups = [p['cup'] for p in P]
        check(dp['v'] == 1 and len(P) == 16 and all(cups.count(c) == 4 for c in range(4)) and len(dp['pegs']) == 18 and len(dp['cups']) == 4 and len(dp['hold']['x']) == 5,
              f'データ：落ち方 16とおり（コップごとに 4つ）・釘 18本・コップ 4つ・当選の ます 5つ（{len(P)}・{cups}）')
        okp = []
        for p in P:
            f = p['f']; n = p['n']; x0, y0 = f[0] / 10, f[1] / 10; xe, ye = f[3 * (n - 1)] / 10, f[3 * (n - 1) + 1] / 10; cx, cy = dp['cups'][p['cup']]
            step = max(((f[3 * i] - f[3 * i - 3]) ** 2 + (f[3 * i + 1] - f[3 * i - 2]) ** 2) ** 0.5 / 10 for i in range(1, n))
            okp.append(len(f) == 3 * n and 60 < p['tin'] < n and n <= 200 and abs(x0 - dp['ball']['start'][0]) < 3 and abs(y0 - dp['ball']['start'][1]) < 3
                       and abs(xe - cx) < 70 and ye > cy and step < 40 and all(h[0] <= n and h[1] in (0, 1, 2, 3) for h in p['h']) and sum(1 for h in p['h'] if h[1] == 0) >= 3)
        check(all(okp), f'落ち方：受け皿から 出て・釘に 3回 以上 当たって・その コップの中で終わる・3.4秒以内・1コマに 40画素より 動かない（{okp.count(True)}/16）')
        need = ['tc_dp.json', 'tc_dp_base.webp', 'tc_dp_front.webp', 'tc_dp_see.webp', 'tc_dp_ball.webp', 'tc_dp_icon.webp'] + [f'tc_dp_{k}{i}.webp' for k in ('uma', 'hold') for i in range(1, 8)]      # 第4.175版：激馬熱馬の 絵（uma7・hold7）
        snds = [f'tc_se_dp_{n}.m4a' for n in ['umb1', 'umb2', 'umb3', 'umb4', 'umb5', 'umb6', 'out', 'peg1', 'peg2', 'peg3', 'cup', 'miss', 'hold', 'open']]
        have = set(os.listdir(TCA)); used = set(re.findall(r"dp_[a-z]+\d?", ' '.join(re.findall(r"se\('(dp_[a-z0-9']*)", src['tc_drop.js']))))
        check(all(f in have for f in need + snds) and not [f for f in have if '_dp' in f and f not in need + snds],
              f'素材：絵と データ {len(need)}個・音 14個が そろっている（他の tc_dp の ファイルは ない）')
        sz = sum(os.path.getsize(os.path.join(TCA, f)) for f in need + snds)
        check(sz < 1.2e6 and not any(f.endswith('.png') for f in need), f'素材の 大きさ：合わせて {sz / 1e6:.2f}MB（1.2MB より 小さい・PNG はなし）')

        with sync_playwright() as p:
            b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])

            def page(url_ok=True, dsf=1):
                ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=dsf, locale='ja-JP', timezone_id='Asia/Tokyo'); ctx.add_init_script(FAKE)
                pg = ctx.new_page(); pg.errs = []; pg.bad = []
                pg.on('pageerror', lambda e: pg.errs.append(str(e)))
                pg.on('response', lambda r: pg.bad.append(r.url.split('/')[-1]) if r.status >= 400 and 'tc_' in r.url else None)
                return ctx, pg

            def shot(pg, name):
                if SHOT: os.makedirs(SHOT, exist_ok=True); pg.screenshot(path=os.path.join(SHOT, name + '.png'))

            # ================= App Store版 =================
            print('■ App Store版：入口・台・色')
            ctx, pg = page(); open_tc(pg, APP, toy=False)      # 第4.212版：まだ 解放して いない（下の「入口」で 解放する）
            T = pg.evaluate("() => ({ tone: TCDrop.TONE.slice(1), balls: TCDrop.BALLS, name: TCDrop.NAME.slice(1), test: typeof TCApp.test.drop === 'function' ? 1 : 0 })")
            inc = lambda k: all(T['tone'][i][k] < T['tone'][i + 1][k] for i in range(5))
            check(T['balls'] == 5 and T['name'] == ['青', '緑', '紫', '赤', '金', '虹', '激馬熱馬'] and all(inc(k) for k in ('R', 'a', 'dim', 'nt', 'tl', 'len', 'lock')),
                  '光は 青 → 緑 → 紫 → 赤 → 金 → 虹の 順に 大きく・こく・長く なる（オーラの 大きさ R・こさ・暗さ・炎の 数と 長さ・はげしい 間）')
            check([t['rays'] for t in T['tone']] == sorted(t['rays'] for t in T['tone']) and T['tone'][0]['rays'] == 0 and T['tone'][5]['rays'] > T['tone'][3]['rays'] > 0, '光の すじ：青・緑は なし → 紫 から 増える')
            tone = pg.evaluate("""() => { const f = TCApp._t.dropTone; return [f(null), f({ k: 'pt', v: 10 }), f({ k: 'pt', v: 300 }), f({ k: 'rt', tier: 'normal' }), f({ k: 'rt', tier: 'maboroshi' }), f({ k: 'rt', tier: 'kamisama' }),
              f({ k: 'rt', tier: 'maboroshi', vis: 'maboroshi' }), f({ k: 'zn' }), f({ k: 'zn', vis: 'kamisama' }), f({ k: 'rt', tier: 'kamisama', vis: 'kamisama' }), f({ k: 'tk', n: 1 })]; }""")
            check(tone == [0, 1, 1, 2, 3, 4, 5, 5, 5, 6, 6], f'色：10〜300P＝青・ルーレット 1/275＝緑・1/395＝紫・1/549＝赤（第4.236版：分母 ＋50）・幻の馬のルーレット＝金・特化ゾーン＝金・神様馬のルーレット＝虹・チケット＝虹（{tone}）')
            odds = pg.evaluate("() => TCApp._t.PRIZES.filter(q => q[1].k === 'rt').map(q => [Math.round(1 / q[0]), q[1].tier])")
            check(sorted(odds) == [[475, 'normal'], [595, 'maboroshi'], [749, 'kamisama']], f'その ルーレットの 確率は 今の 表の まま（第4.280版：1/475・1/595・1/749：{odds}）')
            check(pg.evaluate("async () => await TCApp.test.drop([1], true)") == 'off' and not pg.evaluate("() => TCDrop.isOpen()"), 'App Store版：テスト版の道具（玉の 結果を決める）は 動かない')

            # --- 入口 ---
            # PUSH を 出すのと 入口に 指が ふれるのを ページの 中で つづけて（テストの 機械が おそいと、外から 押す までに 0.4秒 たって しまう：第4.174版で 直した）
            pg.evaluate(SETTOK, 12); early = pg.evaluate(EARLY); pg.wait_for_timeout(250)
            check(early['shown'] and not pg.evaluate("() => TCDrop.isOpen()") and pg.evaluate(PUSH_LIVE), 'PUSHが出た すぐ あと（0.4秒）は 入口を 押しても 開かない（撫でるの ボタンの あった 所：お世話が終わる 瞬間に さわっていた 指で 開かない）')
            pg.wait_for_timeout(700)
            G = pg.evaluate("() => TCCare.PUSHG"); geo = pg.evaluate("() => TCDrop.geo()")
            px = pg.evaluate("""([x, y, w, h]) => { const cv = document.querySelector('#tcOv .tco'), g = cv.getContext('2d'), k = cv.width / 1052; const d = g.getImageData(Math.round((x - w / 2) * k), Math.round((y - h / 2) * k), Math.round(w * k), Math.round(h * k)).data;
              let n = 0, gold = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] > 200 && d[i] > 235 && d[i + 1] > 225 && d[i + 2] > 190) n++; if (d[i] > 200 && d[i + 1] > 140 && d[i + 1] < 200 && d[i + 2] < 90) gold++; } return [n / (d.length / 4), gold]; }""", [G['dp'][0], G['dp'][1], G['dpw'], G['dph']])
            check(px[0] > 0.3 and px[1] > 50 and G['dp'][1] + G['dph'] / 2 < 1657 and G['end'][1] + G['eh'] / 2 < 1657 and G['dp'][0] - G['dpw'] / 2 > 0,
                  f'PUSHの 左下に 入口の 札（紙の 色 {px[0]:.0%}・金のふち）が 出る・画面の 中に おさまる')
            shot(pg, 'dp_push')
            s0 = pg.evaluate(ST)
            # 第4.212版（まさちゃん 2026/11/23 10:12「⑤おもちゃを購入を追加 パチンコとテンゲルカードバトルとポイント解放型にして、3000Pで解放にする！」・答え「1つずつ 3,000P」）：
            #   お世話チャレンジは「おもちゃ」。まだ 解放して いない：入口の 札は「🔒 解放 3,000P」・押すと 解放の 窓（台は 開かない）→「やめる」で PUSH の まま →「解放する」で 3,000P 使って 台が 開く
            lk0 = pg.evaluate("() => ({ locked: TCApp._t.dropLocked(), has: TengelWallet.toy.has('drop'), total: TengelWallet.total(), lab: TCCare.S.dpLock })")
            stage_click(pg, *G['dp']); pg.wait_for_selector('#toyOv', timeout=8000); pg.wait_for_timeout(250)
            lk1 = pg.evaluate("""() => { const o = document.querySelector('#toyOv'), nb = o.querySelector('[data-toy=no]').getBoundingClientRect(), e = document.elementFromPoint(nb.left + nb.width / 2, nb.top + nb.height / 2), bx = o.querySelector('.toybox').getBoundingClientRect();
              return { t: o.innerText.replace(/\\s+/g, ' '), btn: [...o.querySelectorAll('[data-toy]')].map(x => x.dataset.toy), open: TCDrop.isOpen(), push: !!(TCCare.S.push && TCCare.S.push.hideT == null), z: +getComputedStyle(o).zIndex, tcz: +getComputedStyle(document.querySelector('#tcOv')).zIndex,
                top: !!e && o.contains(e), inside: bx.left >= 0 && bx.right <= innerWidth && bx.top >= 0 && bx.bottom <= innerHeight }; }""")
            check(lk0 == {'locked': True, 'has': False, 'total': 8000, 'lab': 3000} and 'お世話チャレンジ' in lk1['t'] and '3,000Pで解放すると、ずっと遊べるよ' in lk1['t'] and '今 8,000P' in lk1['t'] and lk1['btn'] == ['go', 'no'] and not lk1['open'] and lk1['push'] and lk1['z'] > lk1['tcz'] and lk1['top'] and lk1['inside'],
                  f'まだ解放していない：入口の 札に 値段（3,000P）・押すと 解放の 窓（トレーニングセンターの 上に 出る・台は 開かない・PUSHはそのまま）（{lk1["t"][:50]}…）')
            shot(pg, 'dp_toy_ask')
            pg.locator('#toyOv [data-toy=no]').click(); pg.wait_for_timeout(400)
            lk2 = pg.evaluate("() => ({ ov: !!document.querySelector('#toyOv'), open: TCDrop.isOpen(), push: !!(TCCare.S.push && TCCare.S.push.hideT == null), total: TengelWallet.total(), stock: TCCare.S.stock, locked: TCApp._t.dropLocked() })")
            check(lk2 == {'ov': False, 'open': False, 'push': True, 'total': 8000, 'stock': 12, 'locked': True}, f'「やめる」→ 何も 減らない・台は 開かない・PUSHのまま（PUSHの抽選は 解放しなくても できる）（{lk2}）')
            stage_click(pg, *G['dp']); pg.wait_for_selector('#toyOv', timeout=8000); pg.wait_for_timeout(250)
            pg.locator('#toyOv [data-toy=go]').click(); pg.wait_for_function("() => TCDrop.isOpen()", timeout=8000); pg.wait_for_timeout(900)
            lk3 = pg.evaluate("() => ({ ov: !!document.querySelector('#toyOv'), locked: TCApp._t.dropLocked(), total: TengelWallet.total(), ev: TengelWallet.events().filter(e => e.id === 'unlock-toy:drop').map(e => e.amount + ':' + e.what).join(), cb: TengelWallet.toy.has('cb'), pt: (document.querySelector('#tcOv .tcpt') || {}).textContent || '' })")
            check(lk3['ov'] is False and lk3['locked'] is False and lk3['total'] == 5000 and lk3['ev'] == '-3000:toy:drop' and lk3['cb'] is False,
                  f'「3,000Pを使って解放する」→ 8,000 → 5,000P・台帳に 1件・そのまま 台が 開く（TENGERカードバトルは べつ：まだ）（{lk3}）')
            i0 = pg.evaluate(INFO); s1 = pg.evaluate(ST)
            order = pg.evaluate("() => [...document.querySelector('#tcOv .tcst').children].map(e => e.className.split(' ')[0])")
            # 第4.177版：台は 1まいの 紙の まま（見え方は 前と 同じ）。動かない 所（幕 ＋ 台の 絵）は 重ねた 絵を 1回 だけ 作って、毎コマ そのまま 写す
            lay = pg.evaluate("""() => { const st = document.querySelector('#tcOv .tcst'), cv = st.querySelector('canvas.tcdp'), k = cv.width / 1052, g = cv.getContext('2d');
              const px = (x, y) => [...g.getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data];
              return { n: st.querySelectorAll('canvas.tcdp').length, extra: st.querySelectorAll('.tcdw, .tcdb, .tcdv, .tcdd').length, mid: px(526, 900), corner: px(4, 4), op: getComputedStyle(cv).opacity, cov: TCDrop.covers(), t: +TCDrop.state.t.toFixed(2) }; }""")
            check(lay['n'] == 1 and lay['extra'] == 0 and lay['mid'][3] == 255 and lay['corner'][3] >= 240 and lay['op'] == '1' and lay['cov'],
                  f'台は 1枚の 紙（前と 同じ 見え方）：台の 絵と うしろを 隠す 幕が 入っている・出おわったら 下を おおっている と 知らせる（真ん中 {lay["mid"]}・すみ {lay["corner"]}・{lay["t"]}秒）')
            check(i0['phase'] == 'ready' and i0['max'] == 12 and i0['n'] == 0 and i0['next'] and s1['fxHold'] and s1['stock'] == 12 and s1['cares'] == s0['cares'],
                  f'入口を 押すと 台が 出る：玉は トークンの 数（12こ）まで 落とせる（第4.233版：保留が5つたまるまで 続けて）・まだ 落としていない・トークンは減っていない・PUSHは 隠れる（{i0["phase"]}・あと {i0["max"]}個）')
            check(order.index('tcdp') > order.index('tco') and order.index('tcdp') < order.index('tcfx'), f'重なり：お世話の 絵の 上・当たりの 演出（tcfx）の 下（{order}）')
            shot(pg, 'dp_open')
            # --- やめる（まだ 落として いない）---
            pg.wait_for_function("() => TCDrop.info().t > 0.6"); stage_click(pg, *geo['quit']); pg.wait_for_timeout(700)
            s2 = pg.evaluate(ST)
            check(not s2['open'] and s2['push'] and s2['stock'] == 12 and s2['cares'] == s0['cares'] and not s2['fxHold'], '「やめる」（落とす 前）：台を 閉じて PUSH に戻る・トークンも お世話の 数も そのまま')

            # --- 1回り：青（100P）・はずれ・緑（ルーレット）・金（特化ゾーン）・虹（チケット）---
            print('■ App Store版：玉 → 馬バレ → 保留（保留が5つたまるまで 続けて）')
            stage_click(pg, *G['dp']); pg.wait_for_function("() => TCDrop.isOpen()", timeout=8000)
            pg.evaluate("() => { const T = TCDrop._t; T.manual = true; T.rec = []; }"); pg.evaluate(TICK, [0.7, None])
            w0 = pg.evaluate(ST); wants = [{'k': 'pt', 'v': 100}, None, {'k': 'rt', 'tier': 'normal'}, {'k': 'zn'}, {'k': 'tk'}, {'k': 'pt', 'v': 10}]; exp = [1, 0, 2, 5, 6, 1]; res = []; mid5 = None
            check(not pg.evaluate("() => TCDrop.tap('see')") and pg.evaluate(INFO)['phase'] == 'ready', '「保留結果を見る」は かぎが かかっている（玉を落とし 終わるまで 押せない）')
            for i, wnt in enumerate(wants):
                if i == 0:      # 1こめは 本物の 指で
                    pressed = pg.evaluate(GO_PTR, [seq_for(pg, wnt)])
                    a_ = pg.evaluate(INFO); sa_ = pg.evaluate(ST); again = pg.evaluate("() => TCDrop.tap('go')")
                    pg.evaluate(TICK, [8, "TCDrop.state.ball && (TCDrop.state.t - TCDrop.state.ball.t0) * TCDrop.FPS >= TCDrop.state.ball.p.tin - 2 * TCDrop.RATE"]); b_ = pg.evaluate(INFO); pre = pg.evaluate(SES)
                    pg.evaluate(TICK, [8 / 60, None]); m1_ = pg.evaluate(LAMP)
                    pg.evaluate(TICK, [10 / 60, None]); m_ = pg.evaluate(LAMP)
                    pg.evaluate(TICK, [0.3, None]); c_ = pg.evaluate(INFO); lp_ = pg.evaluate(LAMP); snd_ = pg.evaluate(SES)
                    pg.evaluate(TICK, [6, "TCDrop.state.phase !== 'fall'"]); pg.evaluate(TICK, [0.2, None]); d_ = pg.evaluate(INFO)
                    r = dict(ok=pressed and a_['phase'] == 'fall', a=a_, sa=sa_, b=b_, m1=m1_, m=m_, c=c_, lp=lp_, snd=snd_, d=d_)
                    check(r['ok'] and not again and 'dp_out' in pre and sum(1 for n in pre if n.startswith('dp_peg')) >= 3, f'「玉を落とす」を 指で 押すと玉が 1個 出る（ポンッ）・すぐ 続けては 押せない（第4.322版：0.42秒 あければ、落ちて いる間も 次を 落とせる：test_v322.py）・釘に 当たる 音（{sum(1 for n in pre if n.startswith("dp_peg"))}回）')
                    shot(pg, 'dp_uma1')
                else:
                    r = drop_ball(pg, wnt)
                res.append(r)
                if i == 4: mid5 = pg.evaluate(INFO); see5 = pg.evaluate("() => TCDrop.tap('see')")
            # 第4.233版（まさちゃん 11/27 21:59「玉落としは保留が5個溜まるまでは、お世話トークンがあれば連続でできるようにしてほしい」）：5個 落としても 外れが あって 保留が 4つ なら まだ 続く
            check(mid5['phase'] == 'ready' and mid5['n'] == 5 and len(mid5['holds']) == 4 and mid5['next'] and not see5,
                  f'玉を 5個 落としても 保留が4つ（外れ 1個）なら まだ 続けて落とせる（保留結果は まだ 押せない）（{mid5["phase"]}・保留 {len(mid5["holds"])}）')
            ok_cnt = all(r['ok'] and r['sa']['stock'] == 12 - (i + 1) and r['sa']['sstock'] == 12 - (i + 1) and r['sa']['cares'] == w0['cares'] + i + 1 and r['sa']['total'] == w0['total'] + i + 1 and r['sa']['rs'] == w0['rs'] + i + 1 for i, r in enumerate(res))
            check(ok_cnt, f'玉 1個 ごとに：お世話トークン −1（すぐ 保存）・お世話の 数 ＋1（育ち・ミッション・リセットの 数え）（{[r["sa"]["stock"] for r in res]}）')
            # 第4.261版（まさちゃん 2026/12/03 21:40「玉落とし抽選の玉の落下速度早くして！動きが不自然じゃない程度に！」）：落ち方（1秒 60コマ）を 1.4倍の 速さで 進める
            falls = [r['fall'] for r in res if r.get('fall')]
            check(pg.evaluate('[TCDrop.RATE, TCDrop.FPS]') == [1.4, 84] and len(falls) >= 4 and all(abs(f[0] - f[1]) <= 1 / 60 + 1e-6 and f[0] < f[2] / 60 * 0.75 for f in falls) and max(f[0] for f in falls) < 2.0,
                  f'第4.261版：玉は 1.4倍の 速さで 落ちる（コップに 入る まで ＝ 落ち方の コマ ÷ 84：{[f[0] for f in falls]}秒・前の 速さなら {[round(f[2] / 60, 2) for f in falls]}秒）')
            held = [len(r['sa']['sdp']) for r in res]
            check(held == [1, 1, 2, 3, 4, 5] and [q[1] for q in res[5]['sa']['sdp']] == [1, 2, 5, 6, 1], f'当たりは 玉を落とした 瞬間に 保存（コップに 入る 前に 閉じても なくならない）（{held}・色 {[q[1] for q in res[5]["sa"]["sdp"]]}）')
            check(all(r['b']['lcd'] == 0 for r in res) and all(r['a']['lcd'] == 0 or r['a']['lcdOff'] for r in res),
                  'コップに 入る 前は 馬バレは ついて いない（前の 玉の馬バレは 次の 玉を落とすと 消える）')
            lc = [r['lp']['c'] for r in res]
            check(lc == exp and all(r['lp']['lamp'] > 0.05 for i, r in enumerate(res) if exp[i]), f'コップに 入ると 馬バレの ランプが その 色に つく：青・（外れは 白＝0）・緑・金・虹・青（{lc}）')
            sd = [[n for n in r['snd'] if n.startswith('dp_um') or n in ('dp_miss', 'dp_cup')] for r in res]
            check(sd == [['dp_cup', 'dp_umb1'], ['dp_cup', 'dp_miss'], ['dp_cup', 'dp_umb2'], ['dp_cup', 'dp_umb5'], ['dp_cup', 'dp_umb6'], ['dp_cup', 'dp_umb1']], f'音：コトン → 当たりは その 色の馬バレ音・外れは ポスッ だけ（{sd}）')
            # 第4.174版（まさちゃん 10:44「当選してから馬バレよりも0.3秒音の方が先に出るようにして！」→ 12:29「やっぱり音0.1秒のずらしにして！」）
            mid = [[r['m1']['c'], r['m1']['seT'] is not None] for r in res]; lead = [round(r['lp']['t0'] - r['lp']['seT'], 3) for i, r in enumerate(res) if exp[i]]
            check(mid == [[-1, True], [-1, False], [-1, True], [-1, True], [-1, True], [-1, True]] and all(0.095 <= v <= 0.125 for v in lead),
                  f'当たり：音が 先に 鳴って、0.1秒 後に 馬バレが つく（入って 0.1秒の ランプ {[q[0] for q in mid]}＝まだ・音は 鳴っている・音から ランプまで {lead}秒）')
            check(res[1]['m']['white'] and res[1]['m']['lamp'] > 0.85 and res[1]['d']['lcd'] == 0 and res[1]['d']['lamp'] < 0.5 and len(res[1]['d']['holds']) == 1,
                  f'外れ（まさちゃん 10:19）：音（ポスッ）と 一緒に 馬バレが白く光る（明るさ {res[1]["m"]["lamp"]}）→ すぐ 消えて いく（0.7秒で {res[1]["d"]["lamp"]}）・保留は 増えない')
            hs = [[h[0] for h in r['d']['holds']] for r in res]
            check(hs == [[1], [1], [1, 2], [1, 2, 5], [1, 2, 5, 6], [1, 2, 5, 6, 1]] and all(h[1] == 'in' for h in res[5]['d']['holds']), f'当たりは「当選」のますに 左から たまる（{hs[-1]}）')
            fin = pg.evaluate(INFO)
            check(fin['phase'] == 'wait' and fin['n'] == 6 and not fin['next'] and not pg.evaluate("() => TCDrop.tap('go')") and not pg.evaluate("() => TCDrop.tap('quit')") and pg.evaluate("() => TCCare.S.stock") == 6,
                  '保留が5つたまると（6個め）「保留結果を見る」の かぎが あく（トークンが 残って いても もう 玉は 落とせない）')
            pg.evaluate(TICK, [0.8, None]); snd_w = pg.evaluate(SES); shot(pg, 'dp_wait')
            # --- 保留結果を見る ---
            print('■ App Store版：保留結果を見る')
            pg.evaluate("() => { const S = TCApp._snd; window.__seL = []; const o = S.se.bind(S); S.se = (n, g, l) => { window.__seL.push(n.replace('tc_se_', '').replace('.m4a', '')); return o(n, g, l); }; TCDrop._t.manual = false; }")
            stage_click(pg, *geo['see']); pg.wait_for_timeout(300)
            check(pg.evaluate(INFO)['phase'] == 'res', '「保留結果を見る」を 指で 押すと はじまる')
            ops = finish_fx(pg); pg.wait_for_timeout(1200)
            e1 = pg.evaluate(INFO); s3 = pg.evaluate(ST); sl = pg.evaluate("() => window.__seL")
            check(e1['phase'] == 'end' and [h[1] for h in e1['holds']] == ['done'] * 5 and s3['dp'] == [] and s3['sdp'] == [] and s3['wal'] == w0['wal'] + 100 + 800 + 1000 + 10 and s3['tickets'] == w0['tickets'] + 1,
                  f'順に 渡す：100P ＋ ルーレット 800P ＋ 特化ゾーン 1,000P ＋ チケット 1枚 ＋ 10P（財布 ＋{s3["wal"] - w0["wal"]}P・チケット ＋{s3["tickets"] - w0["tickets"]}）・保存の 保留は 空に')
            check(e1['sum'] == 1910 and e1['tk'] == 1, f'おしまいの 札の「今回の当たり」＝＋1,910P・チケット 1枚（{e1["sum"]}・{e1["tk"]}）')
            ix = lambda n: sl.index(n) if n in sl else -1
            check(0 <= ix('piron') < ix('kyuin') < ix('rt_lever') and sl.count('kyuin') == 2 and any(n.startswith('zn_') for n in sl),
                  f'渡す ときの 音・演出は PUSHと同じ（ピロン → キュインキュイーン → ルーレット → キュインキュイーン → 特化ゾーン → チケット）（{[n for n in sl if not n.startswith("dp_")][:14]}）')
            check(min(ops) == 0 and ops[0] == 1 and e1['op'] == 1, 'ルーレット・特化ゾーン・チケットの 演出の 間は 台を 隠す（いつもの 見え方）→ 終わると 戻る')
            shot(pg, 'dp_end')
            check(e1['more'] and s3['stock'] == 6, f'トークンが 残っている（{s3["stock"]}個）→「続けてやる」「終わり」')
            # --- 続けてやる → ぜんぶ はずれ → 終わり だけ ---
            stage_click(pg, *geo['more']); pg.wait_for_timeout(500)
            i2 = pg.evaluate(INFO)
            check(i2['phase'] == 'ready' and i2['max'] == 6 and i2['n'] == 0 and i2['holds'] == [], '「続けてやる」を 指で 押すと 新しい 回（トークン 6こ ぶん・保留は 空）')
            pg.evaluate("() => { TCDrop._t.manual = true; TCDrop._t.rec = []; }"); pg.evaluate(TICK, [0.6, None])
            mid_n = []
            for i in range(6): drop_ball(pg, None); mid_n.append(pg.evaluate(INFO)['phase'])
            pg.evaluate(TICK, [0.3, None]); n1 = pg.evaluate(INFO); pg.evaluate(TICK, [2.2, None]); n2 = pg.evaluate(INFO); s4 = pg.evaluate(ST)
            check(mid_n[:5] == ['ready'] * 5 and n1['phase'] == 'none' and n1['n'] == 6 and n2['phase'] == 'end' and not n2['more'] and s4['stock'] == 0 and s4['wal'] == s3['wal'] and n2['sum'] == 0,
                  f'全部外れ：トークンが なくなる まで 続けて落とせる（6個）→「残念…」→ おしまいの 札（当たり なし）・トークン {s4["stock"]}こ →「終わり」だけ（{mid_n}）')
            check(not pg.evaluate("() => TCDrop.tap('more')"), '「続けてやる」は 出ない・押せない')
            pg.evaluate("() => { TCDrop._t.manual = false; }"); pg.wait_for_timeout(500)
            stage_click(pg, *geo['end1']); pg.wait_for_timeout(900)
            s5 = pg.evaluate(ST)
            check(not s5['open'] and not s5['push'] and not s5['fxHold'] and s5['cares'] == w0['cares'] + 12, f'「終わり」を 指で 押すと 台を 閉じる・PUSH も消える（お世話の後の抽選は すんだ）・お世話 ＋12回')
            check(pg.errs == [] and not [f for f in pg.bad if '_dp' in f], f'エラーなし・読めない ファイルなし（{pg.errs[:2]}・{pg.bad[:3]}）')

            # --- トークンが 5こ ない・途中で「投入終了」---
            print('■ App Store版：トークンが 少ない・途中でやめる・馬の抽選の 上限')
            pg.evaluate(SETTOK, 3); pg.evaluate(PUSH_ON); pg.wait_for_timeout(900)
            stage_click(pg, *G['dp']); pg.wait_for_function("() => TCDrop.isOpen()", timeout=8000)
            pg.evaluate("() => { TCDrop._t.manual = true; TCDrop._t.rec = []; }"); pg.evaluate(TICK, [0.7, None])
            t3 = pg.evaluate(INFO); r = drop_ball(pg, {'k': 'pt', 'v': 10})
            check(t3['max'] == 3 and r['d']['phase'] == 'ready' and r['d']['n'] == 1, f'トークン 3こ：玉は 3個まで（あと {t3["max"]}個）')
            q1 = pg.evaluate("() => TCDrop.tap('quit')"); pg.evaluate(TICK, [0.5, None]); t4 = pg.evaluate(INFO); s6 = pg.evaluate(ST)
            check(q1 and t4['phase'] == 'wait' and s6['stock'] == 2 and len(s6['dp']) == 1, '1個 落とした 後の「投入終了」：残りの 玉は 落とさずに「保留結果を見る」へ（トークンは 使った分 だけ）')
            pg.evaluate("() => TCDrop.tap('see')"); pg.evaluate(TICK, [6, "TCDrop.state.phase === 'end'"]); pg.evaluate(TICK, [0.5, None]); t5 = pg.evaluate(INFO)
            check(t5['phase'] == 'end' and t5['more'] and t5['sum'] == 10, 'ポイントの 当たり だけ なら その まま おしまいの 札へ（＋10P）・トークンが2こ 残っていれば「続けてやる」も 出る（第4.233版：前は 5こ 以上）')
            pg.evaluate("() => TCDrop.tap('end')"); pg.evaluate("() => { TCDrop._t.manual = false; }"); pg.wait_for_timeout(600)

            # --- 神様馬：抽選の 上限（5回）・色 ---
            pg.evaluate("() => TCApp._t.startVisit('kamisama')"); pg.wait_for_function("() => TCCare.vinfoBox() && TCCare.S.vinfo", timeout=60000); pg.wait_for_timeout(800)
            pg.evaluate("() => { TCApp.state.rs.n = 3; }"); pg.evaluate(SETTOK, 20); pg.evaluate(PUSH_ON); pg.wait_for_timeout(900)
            stage_click(pg, *G['dp']); pg.wait_for_function("() => TCDrop.isOpen()", timeout=8000)
            pg.evaluate("() => { TCDrop._t.manual = true; TCDrop._t.rec = []; }"); pg.evaluate(TICK, [0.7, None])
            va = pg.evaluate("() => TCApp._t.PRIZES_VISIT.kamisama.find(q => q[1].k === 'rt')[1].v[0]")
            k0 = pg.evaluate(INFO); r1 = drop_ball(pg, {'k': 'rt', 'tier': 'kamisama'}); r2 = drop_ball(pg, {'k': 'zn'}); k2 = pg.evaluate(INFO)
            check(k0['max'] == 2 and r1['c']['lcd'] == 6 and r2['c']['lcd'] == 5 and k2['phase'] == 'wait' and r1['sa']['dp'][0][2] == 'kamisama',
                  f'神様馬（抽選は 5回 まで・もう 3回 使った）：玉は 2個まで・神様馬のルーレット＝虹・特化ゾーン＝金（あと {k0["max"]}個・色 {[r1["c"]["lcd"], r2["c"]["lcd"]]}）')
            pg.evaluate("() => { TCDrop._t.manual = false; }")
            tap_see(pg); finish_fx(pg, 240); pg.wait_for_timeout(1000); k3 = pg.evaluate(INFO)
            if k3['phase'] != 'end':      # 止まった ときの ようす（しらべる 用）
                print('   ※', pg.evaluate("() => { const S = TCDrop.state, C = TCCare.S; return { t: +S.t.toFixed(1), phase: S.phase, hold: S.hold, op: S.op, cur: S.cur ? S.cur.z.k : null, cov: TCDrop.covers(), fxOn: !!document.querySelector('#tcOv .tcfx.on'), fxHold: !!C.fxHold, hid: TCApp._t.hidN, rec: [TCCare.REC.ok, TCCare.REC.stat.frames, TCCare.REC.stat.drawn], manual: !!TCDrop._t.manual, vis: document.visibilityState, gov: [TCApp._t.gov.q, TCApp._t.gov.off], sizes: [...document.querySelectorAll('#tcOv canvas')].map(c => c.className + ' ' + c.width) }; }"), pg.errs[:4])
            check(k3['phase'] == 'end' and not k3['more'] and k3['sum'] == va + 1000, f'抽選を 使い切った：トークンが 残って いても「終わり」だけ（＋{k3["sum"]}P）')
            pg.evaluate("() => TCDrop.tap('end')"); pg.wait_for_timeout(600)
            pg.wait_for_function("() => !TCApp.state.visit", timeout=60000); pg.wait_for_timeout(1500)      # 抽選を つかい切った 神様馬は 帰る
            check(pg.evaluate("() => !TCApp.state.visit && !TCDrop.isOpen()"), '台を 閉じると（抽選を 使い切った）神様馬は 帰る')
            pg.evaluate("() => TCApp._t.startVisit('maboroshi')"); pg.wait_for_function("() => TCCare.vinfoBox() && TCCare.S.vinfo && TCApp.state.visit.kind === 'maboroshi'", timeout=60000); pg.wait_for_timeout(1200)
            pg.evaluate(SETTOK, 20); pg.evaluate(PUSH_ON); pg.wait_for_timeout(900)
            stage_click(pg, *G['dp']); pg.wait_for_function("() => TCDrop.isOpen()", timeout=8000)
            pg.evaluate("() => { TCDrop._t.manual = true; TCDrop._t.rec = []; }"); pg.evaluate(TICK, [0.7, None])
            m0 = pg.evaluate(INFO); m1 = drop_ball(pg, {'k': 'rt', 'tier': 'maboroshi'})
            check(m0['max'] == 10 and m1['c']['lcd'] == 5 and 'dp_umb5' in m1['snd'], f'幻の馬のルーレット＝金（色 {m1["c"]["lcd"]}）・玉は その 馬の抽選の のこり（10回）まで（あと {m0["max"]}個）')
            # 台を 開いた まま タイムリミットを すぎた：その 馬の 表では もう ひけない（台を 開いて 待つ 抜け穴を 作らない）→ 保留結果を 見て 閉じると 馬は 帰る
            pg.evaluate("() => { TCApp.state.visit.until = Date.now() - 1000; }")
            l0 = pg.evaluate("() => [TCApp._t.drawLeft(), TCApp._t.dropLeft()]"); g0 = pg.evaluate(GO, [seq_for(pg, {'k': 'rt', 'tier': 'maboroshi'})]); pg.evaluate(TICK, [0.5, None]); x0 = pg.evaluate(INFO); sx = pg.evaluate(ST)
            check(l0 == [9, 0] and not g0 and x0['phase'] == 'wait' and x0['n'] == 1 and sx['stock'] == 19, f'幻の馬の タイムリミットを 過ぎた あと：玉は もう 落とせない（トークンは 減らない）→「保留結果を見る」へ（上限の 残り {l0[0]}・落とせる 数 {l0[1]}）')
            pg.evaluate("() => { TCDrop._t.manual = false; }")
            tap_see(pg); finish_fx(pg, 240); pg.wait_for_timeout(1000); x1 = pg.evaluate(INFO)
            check(x1['phase'] == 'end' and not x1['more'], 'おしまいの 札：トークンが 残って いても「終わり」だけ')
            pg.evaluate("() => TCDrop.tap('end')"); pg.wait_for_function("() => !TCApp.state.visit", timeout=60000); pg.wait_for_timeout(800)
            check(pg.evaluate("() => !TCApp.state.visit && !TCDrop.isOpen() && TCApp._t.dropLeft() === Infinity"), '台を 閉じると 幻の馬は 帰る（いつもの 馬は 上限 なし）')
            ctx.close()

            # ================= 途中で 閉じる・開き直す =================
            print('■ App Store版：途中で 閉じたとき')
            ctx, pg = page(); open_tc(pg, APP)
            pg.evaluate(SETTOK, 9); pg.evaluate(PUSH_ON); pg.wait_for_timeout(900); G = pg.evaluate("() => TCCare.PUSHG")
            stage_click(pg, *G['dp']); pg.wait_for_function("() => TCDrop.isOpen()", timeout=8000)
            pg.evaluate("() => { TCDrop._t.manual = true; TCDrop._t.rec = []; }"); pg.evaluate(TICK, [0.7, None])
            w0 = pg.evaluate(ST); drop_ball(pg, {'k': 'pt', 'v': 200})
            pg.evaluate(GO, [seq_for(pg, {'k': 'rt', 'tier': 'maboroshi'})]); pg.evaluate(TICK, [0.3, None])       # 2こめは 落ちて いる 途中
            pg.evaluate("() => { TCDrop._t.manual = false; }")
            pg.evaluate("() => TCApp.close()"); pg.wait_for_timeout(700)
            c1 = pg.evaluate("() => { const sv = JSON.parse(localStorage.getItem('tengel.tc')); return { open: TCDrop.isOpen(), dp: sv.dp.holds.map(z => [z.k, z.c]), stock: sv.stock, wal: TengelWallet.total() + TengelWallet.hold().total }; }")
            check(not c1['open'] and c1['dp'] == [['pt', 1], ['rt', 3]] and c1['stock'] == 7 and c1['wal'] == w0['wal'], f'玉が 落ちて いる 途中で 閉じる：当たり 2つは 保存に 残る・まだ 渡していない（{c1["dp"]}）')
            pg.reload(); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(600)
            pg.evaluate("() => document.querySelectorAll('.tabbar button')[2].click()"); pg.wait_for_timeout(300); pg.locator('#tcFab').click()
            pg.wait_for_function("() => window.TCDrop && TCDrop.isOpen()", timeout=90000); pg.wait_for_timeout(1500)
            r0 = pg.evaluate(INFO); geo = pg.evaluate("() => TCDrop.geo()"); shot(pg, 'dp_resume')
            check(r0['phase'] == 'wait' and [h[0] for h in r0['holds']] == [1, 3] and r0['max'] == 0 and r0['used'] == 0, f'アプリを 開き直して トレーニングセンターを開くと、台が「保留結果を見る」から 出る（保留 {[h[0] for h in r0["holds"]]}）')
            check(not pg.evaluate("() => TCDrop.tap('go')") and not pg.evaluate("() => TCDrop.tap('quit')"), 'そのときは 玉は 落とせない（先に 受け取る）')
            stage_click(pg, *geo['see']); finish_fx(pg, 120); pg.wait_for_timeout(1000)
            r1 = pg.evaluate(INFO); s1 = pg.evaluate(ST)
            check(r1['phase'] == 'end' and s1['wal'] == w0['wal'] + 200 + 1600 and s1['dp'] == [] and s1['sdp'] == [], f'受け取る：200P ＋ ルーレット 1,600P（財布 ＋{s1["wal"] - w0["wal"]}P）・保存の 保留は 空に')
            check(r1['more'] and s1['stock'] == 7, 'トークンが あればそのまま「続けてやる」も できる')
            pg.evaluate("() => TCDrop.tap('end')"); pg.wait_for_timeout(700); s2 = pg.evaluate(ST)
            check(not s2['open'] and s2['stock'] == 7, '「終わり」→ 閉じる（玉を落としていないので トークンはそのまま）')
            pg.evaluate("() => TCApp.close()"); pg.wait_for_timeout(500); pg.locator('#tcFab').click(); pg.wait_for_function("() => TCCare.on", timeout=60000); pg.wait_for_timeout(2500)
            s3 = pg.evaluate(ST)
            check(not s3['open'] and s3['wal'] == s1['wal'], 'もう一度開いても 台は 出ない・同じ 当たりを 2回もらえない')
            check(pg.errs == [], f'エラーなし（{pg.errs[:2]}）')
            ctx.close()

            # ================= 絵が 読めない とき =================
            print('■ App Store版：台の 絵が 読めないとき')
            ctx, pg = page(); ctx.route('**/tc_dp.json', lambda r: r.fulfill(status=404, body=''))
            pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(600)
            pg.evaluate("""() => { const s = JSON.parse(localStorage.getItem('tengel.tc') || 'null') || { v: 1 }; s.dp = { holds: [{ k: 'pt', v: 300, id: 'tc-dp-test-1', c: 1 }, { k: 'tk', n: 2, id: 'tc-dp-test-2', c: 6 }] }; localStorage.setItem('tengel.tc', JSON.stringify(s)); }""")
            pg.reload(); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(600)
            w0 = pg.evaluate("() => TengelWallet.total() + TengelWallet.hold().total")
            pg.evaluate("() => document.querySelectorAll('.tabbar button')[2].click()"); pg.wait_for_timeout(300); pg.locator('#tcFab').click()
            pg.wait_for_function("() => window.TCApp && TCApp.state && window.TCCare && TCCare.on && !document.querySelector('#tcOv .tcld')", timeout=90000); pg.wait_for_timeout(2500)
            n0 = pg.evaluate("() => ({ ready: TCDrop.ready(), open: TCDrop.isOpen(), dp: (TCApp.state.dp && TCApp.state.dp.holds || []).length, tk: TCApp.state.tickets || 0, wal: TengelWallet.total() + TengelWallet.hold().total, msg: document.querySelector('#tcOv .tcmsg').textContent })")
            check(not n0['ready'] and not n0['open'] and n0['dp'] == 0 and n0['wal'] == w0 + 300 and n0['tk'] >= 2 and '300P' in n0['msg'] and 'チケット 2枚' in n0['msg'],
                  f'台の 絵が 読めない：残っていた 当たり（300P・チケット 2枚）はその場で 渡す（{n0["msg"]}）')
            pg.evaluate(SETTOK, 6); pg.evaluate(PUSH_ON); pg.wait_for_timeout(900); G = pg.evaluate("() => TCCare.PUSHG")
            stage_click(pg, *G['dp']); pg.wait_for_timeout(600)
            n1 = pg.evaluate(ST)
            check(not n1['open'] and n1['push'] and n1['stock'] == 6, '入口は 出ない・その 所を 押しても 何も おきない（PUSHはいつも どおり）')
            gd = pg.evaluate("() => { TCGuide.open(document.querySelector('#tcOv .tcst'), { anim: false }); const t = [...document.querySelectorAll('#tcg .sec h3')].map(e => e.textContent); TCGuide.close(); return t; }")
            check(not any('お世話チャレンジ' in t for t in gd) and len(gd) >= 12, f'説明書にも「お世話チャレンジ」の 項目は 出さない（項目 {len(gd)}）')
            ctx.close()

            # ================= 説明書 =================
            print('■ 説明書')
            ctx, pg = page(); open_tc(pg, APP)
            gd = pg.evaluate("""() => { TCGuide.open(document.querySelector('#tcOv .tcst'), { anim: false }); const sec = [...document.querySelectorAll('#tcg .sec')].find(e => e.querySelector('h3').textContent.includes('お世話チャレンジ'));
              const r = sec ? { rows: [...sec.querySelectorAll('table[data-tab=tone] tr')].map(tr => [tr.dataset.c, tr.children[1].textContent]), txt: sec.textContent, idx: [...document.querySelectorAll('#tcg .sec h3')].map(e => e.textContent.slice(1)) } : null; TCGuide.close(); return r; }""")
            want_rows = [['青', '10P〜300P'], ['緑', 'ルーレット（800Pか1600P）'], ['紫', 'ルーレット（1600Pか3200P）'], ['赤', 'ルーレット（3200Pか6400P）'], ['金', '幻の馬のルーレット・ポイント特化ゾーン'], ['虹', '神様馬のルーレット・チケット・コイン増幅チケット'], ['激馬熱馬', '激馬熱馬（40,000P）']]      # 第4.175版：＋激馬熱馬・コイン増幅チケット
            check(gd is not None and gd['rows'] == want_rows, f'説明書「お世話チャレンジ」：馬バレの 色の 表（{gd and gd["rows"]}）')
            check(gd is not None and all(x in gd['txt'] for x in ['玉を落とす台で抽選できるよ', 'トークンを1つ使って', 'マスが5つたまるまで、トークンがあれば続けて落とせるよ', 'PUSHとまったく同じ', '1こ以上残っていれば', '「保留結果を見る」で順に受け取ろう', '「続けてやる」か「終わり」', '玉1こ＝トークン1つ＝お世話1回', 'たまった当たりはなくならないよ', '外れのときは、馬バレが白く光るよ'])
                  and gd['idx'].index('お世話チャレンジ') == gd['idx'].index('お世話の後のPUSH') + 1, '説明書の 文：入口・玉 1こ＝トークン 1つ・保留が5つたまるまで 続けて・確率は PUSHと同じ・保留結果・トークン 1こ 以上で 続けてやる／終わり・途中で 閉じても なくならない（PUSHの 項目の すぐ 下）')
            if SHOT:
                pg.evaluate("() => { TCGuide.open(document.querySelector('#tcOv .tcst'), { anim: false }); [...document.querySelectorAll('#tcg .sec h3')].find(e => e.textContent.includes('お世話チャレンジ')).scrollIntoView(); }"); pg.wait_for_timeout(400); shot(pg, 'dp_guide'); pg.evaluate("() => TCGuide.close()")

            check(pg.errs == [], f'エラーなし（{pg.errs[:2]}）')
            ctx.close()

            # ================= テスト版：道具箱 =================
            print('■ テスト版：道具箱の「④ お世話チャレンジ」')
            ctx, pg = page(); open_tc(pg, TESTB)
            pg.evaluate("() => document.querySelector('#tcOv [data-tc=test]').click()"); pg.wait_for_timeout(500)
            tb = pg.evaluate("() => { const s = document.querySelector('#tct [data-sec=drop]'); return s ? { h: s.querySelector('h3').textContent, btn: [...s.querySelectorAll('.ttb')].map(b => b.textContent) } : null; }")
            check(tb is not None and tb['h'].startswith('④ お世話チャレンジ') and len(tb['btn']) == 16 and tb['btn'][0] == 'くじどおりで開く' and '青（100P）' in tb['btn'] and '虹（チケット）' in tb['btn'] and '激馬熱馬（40,000P）' in tb['btn']
                  and '青 → 緑 → 紫 → 赤 → 金' in tb['btn'] and any('幻の馬のルーレット' in t for t in tb['btn']) and any('神様馬のルーレット' in t for t in tb['btn']), f'道具箱に ④（ボタン {tb and len(tb["btn"])}個）')
            if SHOT: pg.evaluate("() => document.querySelector('#tct [data-sec=drop]').scrollIntoView()"); pg.wait_for_timeout(300); shot(pg, 'dp_tool')
            pg.evaluate("() => { const b = [...document.querySelectorAll('#tct [data-sec=drop] .ttb')].find(b => b.textContent === '青 → 緑 → 紫 → 赤 → 金'); b.click(); }")
            pg.wait_for_function("() => TCDrop.isOpen()", timeout=20000)
            pg.evaluate("() => { TCDrop._t.manual = true; TCDrop._t.rec = []; }"); pg.evaluate(TICK, [0.7, None])
            cols = []
            for i in range(5):
                pg.evaluate("() => TCDrop.tap('go')"); pg.evaluate(TICK, [8, "TCDrop.state.ball && TCDrop.state.ball.inT != null"]); pg.evaluate(TICK, [0.6, None]); cols.append(pg.evaluate(INFO)['lcd'])
                pg.evaluate(TICK, [6, "TCDrop.state.phase !== 'fall'"]); pg.evaluate(TICK, [0.2, None])
            st_t = pg.evaluate(ST)
            check(cols == [1, 2, 3, 4, 5] and [q[0] for q in st_t['dp']] == ['pt', 'rt', 'rt', 'rt', 'zn'], f'「青 → 緑 → 紫 → 赤 → 金」：お世話をとばして 台が 開く・玉の順に その 色（{cols}・中身 {[q[0] for q in st_t["dp"]]}）')
            pg.evaluate("() => { TCDrop._t.manual = false; TCDrop.close(); }"); pg.wait_for_timeout(500)
            pg.evaluate("() => { for (const z of (TCApp.state.dp && TCApp.state.dp.holds || []).slice()) TCApp._t.give(z); TCCare.pushDone(TCCare.S.lastT); }"); pg.wait_for_timeout(600)
            r6 = pg.evaluate("async () => await TCApp.test.drop([6, 6, 6], true)"); pg.wait_for_function("() => TCDrop.isOpen()", timeout=20000)
            pg.evaluate("() => { TCDrop._t.manual = true; }"); pg.evaluate(TICK, [0.7, None]); pg.evaluate("() => TCDrop.tap('go')")
            pg.evaluate(TICK, [8, "TCDrop.state.ball && TCDrop.state.ball.inT != null"]); pg.evaluate(TICK, [0.6, None]); c6 = pg.evaluate(INFO)['lcd']
            pg.evaluate("() => { TCDrop._t.manual = false; TCDrop.close(); }"); pg.wait_for_timeout(500)
            pg.evaluate("() => { for (const z of (TCApp.state.dp && TCApp.state.dp.holds || []).slice()) TCApp._t.give(z); TCCare.pushDone(TCCare.S.lastT); }"); pg.wait_for_timeout(600)
            lot = pg.evaluate("""() => { const R = Math.random; Math.random = () => 0.995; try { return TCApp._t.draw(); } finally { Math.random = R; } }""")
            check(r6 == 'ok' and c6 == 6 and lot is None, f'決めた結果（虹 3個）の うち 1個 だけ 落として 閉じる → 残りは 消える（後のPUSHはいつものくじ）（色 {c6}・{lot}）')
            # （神様馬を 呼ぶ 前に：馬が 来て いる 間は ルーレットの 色が かわる・抽選の 数に 上限が ある）
            # --- 第4.174版（まさちゃん 10:44「それぞれ光りの強弱は…このピのところにあわせて！」）：ランプは ピの 数 だけ 強く 光る・オーラは ピの 間 下がらない ---
            print('■ ランプの 強弱（音の 拍〈ピ〉に 合わせる）')
            pips = pg.evaluate("() => TCDrop.TONE.map(t => t.pip)"); bts = pg.evaluate("() => TCDrop.TONE.map((t, c) => TCDrop.beats(c).map(q => q[0]))"); got = []; mono = []; gaps = []
            for c in range(0, 8):      # 第4.175版：7＝激馬熱馬（プチュンの あと 虹と 同じ 音 ＝ 同じ 拍）
                pg.evaluate("() => { for (const z of (TCApp.state.dp && TCApp.state.dp.holds || []).slice()) TCApp._t.give(z); TCCare.pushDone(TCCare.S.lastT); TCApp.test.tokens(20); }"); pg.wait_for_timeout(400)
                pg.evaluate("async c => await TCApp.test.drop([c], true)", c); pg.wait_for_function("() => TCDrop.isOpen()", timeout=20000)
                pg.evaluate("() => { TCDrop._t.manual = true; TCDrop._t.rec = []; TCDrop._t.path = 5; }"); pg.evaluate(TICK, [0.7, None]); pg.evaluate("() => TCDrop.tap('go')")
                pg.evaluate(TICK, [8, "TCDrop.state.lcd && TCDrop.state.t >= TCDrop.state.lcd.t0"])
                w = pg.evaluate(WAVE, 76)
                up = [i for i in range(len(w)) if w[i][0] >= 0.9 and (i == 0 or w[i - 1][0] < 0.5)]      # 強く なった コマ
                got.append(len(up)); gaps.append([round(i / 60, 3) for i in up])
                n_p = int(round((bts[c][-1] + 0.1) * 60))
                mono.append(all(w[i + 1][1] >= w[i][1] - 1e-3 for i in range(n_p)) and w[n_p][1] > 0.97)
                pg.evaluate("() => { TCDrop._t.manual = false; TCDrop.close(); }"); pg.wait_for_timeout(400)
            check(got == pips == [1, 2, 3, 4, 5, 7, 8, 8], f'ランプが 強く光る 回数＝音の 拍（ピ）の 数：外れ 1・青 2・緑 3・紫 4・赤 5・金 7・虹 8・激馬熱馬 8（{got}）')
            check(bts[5] == [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6] and bts[6] == [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.9] and bts[7] == bts[6] and all(len(g_) == len(bt) and all(abs(x - y) <= 0.018 for x, y in zip(g_, bt)) for g_, bt in zip(gaps, bts)),
                  f'強く光る 時は 音の 拍と 同じ（0.1秒 ごと・虹の 最後の 2つは 0.3秒 あけて）：赤 {gaps[4]}・虹 {gaps[6]}')
            check(all(mono), f'まわりの オーラは 拍 ごとに 大きく なる だけ（拍の 間 下がらない＝広い 所は 点めつ しない）（{mono}）')
            pg.evaluate("() => { for (const z of (TCApp.state.dp && TCApp.state.dp.holds || []).slice()) TCApp._t.give(z); TCCare.pushDone(TCCare.S.lastT); }"); pg.wait_for_timeout(400)
            print('■ テスト版：神様馬のルーレット')
            r = pg.evaluate("async () => await TCApp.test.drop([{ k: 'rt', tier: 'kamisama', v: [2000, 4000] }], true, 'kamisama')")
            pg.wait_for_function("() => TCDrop.isOpen()", timeout=60000)
            pg.evaluate("() => { TCDrop._t.manual = true; }"); pg.evaluate(TICK, [0.7, None]); pg.evaluate("() => TCDrop.tap('go')")
            pg.evaluate(TICK, [8, "TCDrop.state.ball && TCDrop.state.ball.inT != null"]); pg.evaluate(TICK, [0.6, None]); kc = pg.evaluate(INFO)['lcd']; kv = pg.evaluate("() => TCApp.state.visit && TCApp.state.visit.kind")
            check(r == 'ok' and kc == 6 and kv == 'kamisama', f'「✨ 虹（神様馬のルーレット）」：神様馬が来て から 台が 開く → 虹（{r}・{kv}・色 {kc}）')
            pg.evaluate("() => { TCDrop._t.manual = false; TCDrop.close(); }"); pg.wait_for_timeout(300)
            check(pg.errs == [], f'エラーなし（{pg.errs[:2]}）')
            ctx.close(); b.close()
finally:
    srv.terminate()
print('\n' + ('❌ ' + str(len(fails)) + ' こ 失敗：\n  ' + '\n  '.join(fails) if fails else '✅ 全部 OK'))
sys.exit(1 if fails else 0)
