# 第4.287版のテスト
#   python3 test_v287.py [code] [shoot] [fx] [app] [moon]（なしで ぜんぶ）
#   まさちゃん 2026/12/14 17:43「射的抽選の馬バレ紫は飛んでくるお皿を1.5倍、赤は2倍、虹色は2.5倍、激馬熱馬は3.5倍で飛んでくるようにできる？
#     あと、射的抽選で虹色の馬バレして、バトルコイン増幅チケット出る時、画面カクカクしても重くなってる、他にも無いかも含めて確認して改善して！」
#   17:44「やっぱり激馬熱馬はお皿3倍の大きさにして！」・21:46「なんか射的抽選のお皿全部大きくなってて、指示通りになってないよ」→ 答え「当たる前の予告にする」
#   19:42「あと、幻の馬の壁紙のカードが神様馬のエリアに飛んでいく時は、カードを表じゃなくて裏にして！」
#   ①射的抽選：次に 当てた ときの 馬バレの 色の 予告で 飛んで くる お皿の 大きさ：紫 1.5倍・赤 2倍・金 2.25倍（言われて いない：赤と 虹の 間）・虹 2.5倍・激馬熱馬 3倍（tc/tc_shoot.js の BIGP）
#     次の 1回の くじは アプリが 先に ひいて 保存（tc/tc_app.js の pendPeek・API.peek）＝ どの お皿に 当てても その 色・当てたら もとの 大きさへ
#   ②重さ：演出（チケット・ルーレット・特化ゾーン）と 射的抽選の 光・影・字・札は 1回 描いて 貼る・絵は 先に ほどく・舞台を おおう 間は 下の フィールドを 描かない・
#     演出／射的抽選／お世話チャレンジの 間は なめらかさの 見張り（GOV）が 画面の 細かさを かえない（途中で キャンバスを 作り直さない）・当たりが 決まったら 演出の 絵を 先に 読む
#   ③月影の星海（kisekae/ultra/gl/moon.js）：幻の馬の カードは 神様馬の 国へ 飛んで いく 間 ずっと うら（回らない）。帰りは 前の まま（おもてで 出て → 1回半 回って うら）
#   前の 版（OLD_REV：第4.286版）と 同じ 時刻の コマを くらべて、見た目が かわって いない ことも 確かめる（git が ない ときは くらべない）
#   SHOT=1：くらべた 絵を srv_v287/chk に 出す
import importlib.util, io, json, os, re, shutil, subprocess, sys, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
ALLP = ('code', 'shoot', 'fx', 'app', 'moon')
PARTS = [a for a in sys.argv[1:] if a in ALLP] or list(ALLP)
SHOT = os.environ.get('SHOT')
OLD_REV = '5ac5bcf'          # 第4.286版（gh-pages）
OUT = os.path.join(W, 'srv_v287'); CHK = os.path.join(OUT, 'chk')
AS = os.path.join(W, 'ios', 'tc_assets')
BIGP = [1, 1, 1, 1.5, 2, 2.25, 2.5, 3]
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
sh, fx, app, man = rd('tc/tc_shoot.js'), rd('tc/tc_fx.js'), rd('tc/tc_app.js'), rd('manual/content_app.html')

if 'code' in PARTS:
    print('■ 書き方')
    check('const BIGP = [1, 1, 1, 1.5, 2, 2.25, 2.5, 3];' in sh and 'bigNow' not in sh and 'function peekNext() {' in sh
          and "if (canMore() && API && API.peek) { try { S.nextC = Math.max(0, Math.min(7, +API.peek() || 0)); } catch (e) { S.nextC = 0; } }" in sh
          and 'const left = rnd() < 0.5, n = 3, big = S.bigT || 1; let t0 = 0;' in sh and 'const sc0 = 0.82 + rnd() * 0.3, m = PLATE_R * sc0 * Math.max(big, S.bigM || 1) * 1.2;' in sh
          and 'if (big > 1) peak = Math.max(peak, 352 + PLATE_R * 1.12 * big * 0.9);' in sh and '    peekNext(); S.bigM = S.bigT;' in sh
          and "    peekNext();                                        // 第4.287版：次の 色を 聞き直す" in sh
          and 'S.bigM += ((S.bigT || 1) - S.bigM) * (1 - Math.exp(-dt * 10)); if (Math.abs((S.bigT || 1) - S.bigM) < 0.002) S.bigM = S.bigT || 1;' in sh and 'p.sc = (p.sc0 || p.sc) * S.bigM;' in sh,
          '①tc_shoot.js：予告（次に 当てた ときの 色：API.peek）で お皿の 倍（BIGP：紫1.5・赤2・金2.25・虹2.5・激馬熱馬3）・回の はじめと 当てた あとに 聞き直す・飛んで いる お皿も なめらかに・大きい 波は 保留の 板に 大きく かからない 高さまで')
    check('function pendPeek(key) {' in app and 'function pendOk(P) {' in app and 'function pendDraw() {' in app
          and "      try { return pendPeek(key).c || 0; } catch (e) { return 0; }" in app
          and 'const had = !!st[key].next, P = pendOk(st[key].next) ? st[key].next : pendDraw();' in app and 'prep(z); z.vis = P.vis; z.c = P.c;' in app
          and 'if (st.sh && st.sh.next && st.sh.next.test) { st.sh.next = null; touch(); save(); }' in app,
          '①tc_app.js：次の 1回の くじを 先に ひいて すぐ 保存（peek）→ drop は その 結果・表が かわった ときは 見せて いない 結果 だけ 引き直す・テスト版の 道具の 結果は 先に／閉じたら 消える')
    check('function bgArt() {' in sh and 'g.drawImage(bgArt(), 0, 0);' in sh and 'function art(key, x0, y0, w, h, paint) {' in sh and 'const ARTC = new Map(), ARTMAX = 16e6;' in sh
          and 'function artFree() {' in sh and '    artFree();' in sh and 'function dot(rgb0, rgb1, mid) {' in sh and 'function btnPaint(g, w, h, txt, kind) {' in sh
          and 'function cardPaint(g, y, h, title, lines, gap) {' in sh and "putArt(g, 'tok|' + nk," in sh and "putArt(g, 'cue|' + txt," in sh and "putArt(g, 'pop|' + P.c" in sh,
          '②射的抽選：背景と 保留の 板・ボタン・札・トークンの 数・合図・ポイントの 札・光の 丸は 1回 描いた 絵（画面の 点に そろえる・64MB まで・閉じたら すてる）')
    check(len(re.findall(r'create(?:Radial|Linear)Gradient', sh)) == 2 and 'shadowBlur' not in sh,
          '②射的抽選：グラデーションを 作るのは 絵を 作る 所（光の 丸・ボタン）だけ・影の ぼかしは 使わない')
    check("i.decoding = 'async'; i.onload = () => { if (i.decode) i.decode().then(() => ok(i), () => ok(i)); else ok(i); };" in fx
          and 'const SPR = new Map(), SPRMAX = 12e6;' in fx and 'function spr(key, w, h, paint) {' in fx and 'function glowDot(rgb, stops, rgb1) {' in fx
          and 'COVER = !!(r && r.cover) && fade >= 1;' in fx and "covers: cv => CURT > 0 || (COVER && (!cv || cv.classList.contains('on')))" in fx and 'function warm(z) {' in fx and 'preload, warm, idle: pcWarm, covers' in fx
          and "let telop = null; if (big) img(TELOP.src).then(i => { telop = i; });" in fx,
          '②tc_fx.js：絵は ほどいて から 使う（decode）・光／影／字は 1回 描いて 貼る（48MB まで）・舞台を おおう 間（covers）・当たりの 演出の 絵を 先に 読む（warm）・テロップは 回って いる 間に 読む')
    for nm in ('glRays', 'glBeam', 'glCore', 'tkTapArt', 'ticketFront', 'tagArt', 'chevArt', 'bigBg', 'bigRays', 'bigGlow', 'znCore', 'znRays'):
        if f'function {nm}(' not in fx: check(False, f'②tc_fx.js：{nm}（1回 描く 絵）が ある')
    check("const govHold = () => TCRun.isOpen() || TCDuel.isOpen() || fxCover() || !!(cvFx && cvFx.classList.contains('on')) || !!(window.TCShoot && TCShoot.isOpen && TCShoot.isOpen()) || !!(window.TCDrop && TCDrop.isOpen && TCDrop.isOpen());" in app
          and 'if (govHold()) { GOV.n = GOV.slow = 0; GOV.wait = Math.max(GOV.wait, 30); return; }' in app
          and 'if (!hid && fxCover()) hid = true;' in app and 'TCFX.covers(cvFx)' in app
          and 'try { if (window.TCFX && TCFX.warm) TCFX.warm(z); } catch (e) { /* なし */ }' in app,
          '②tc_app.js：演出・射的抽選・お世話チャレンジ・レースの 窓（第4.323版）・馬バトルの 窓（第4.330版）の 間は なめらかさの 見張りを 止める・演出が 舞台を おおう 間は フィールドを 描かない・当たりが 決まったら warm')
    check(('次に当たると紫以上の馬バレになる時は、飛んでくるお皿が大きくなるよ（予告：紫1.5倍・赤2倍・金2.25倍・虹2.5倍・激馬熱馬3倍。どのお皿に当てても同じ結果）' in man or '<!--@kisekae-->' not in man) and '馬バレが紫以上だと、そのあとに' not in man,
          '説明書：射的抽選の お皿の 大きさ（予告）')
    mj = rd('kisekae/ultra/gl/moon.js')
    check("FC.yaw = T.spin * (leg === 1 ? 0 : SPIN + SPIN * sm5((u - 0.4) / 0.5)) + 0.22 * Math.sin(TAU * 0.45 * t + T.sd) * on;" in mj and 'SPIN * sm5((u - 0.05) / 0.5)' not in mj,
          '③moon.js：神様馬の 国へ 行く 間は 回らない（うらの まま）・帰りは 前の まま')
    rm = rd('README.md')
    check('第4.287版' in rm and 'BIGP' in rm and 'covers' in rm and '裏にして' in rm and '当たる前の予告にする' in rm and 'pendPeek' in rm, 'README：第4.287版')


# ---------- 前の 版と 今の 版の tc_bundle.js（build_pwa.py の TARGET=app と 同じ 作り方） ----------
def tcb(get):
    spec = importlib.util.spec_from_file_location('app_target', os.path.join(W, 'app_target.py'))
    at = importlib.util.module_from_spec(spec); spec.loader.exec_module(at)
    files = ('tc_horse.js', 'tc_field.js', 'tc_care.js', 'tc_guide.js', 'tc_fx.js', 'tc_plan.js', 'tc_buy.js', 'tc_drop.js', 'tc_shoot.js', 'tc_app.js')
    s = '\n;\n'.join(at.strip_js_comments(get(f)) for f in files) + '\n'
    return s + ';window.TCField = TCField; window.TCCare = TCCare; window.TCGuide = TCGuide; window.TCBuy = TCBuy; window.TCDrop = TCDrop; window.TCShoot = TCShoot; window.TCApp = TCApp;\n'


def old_get(f):
    r = subprocess.run(['git', 'show', f'{OLD_REV}:source/tc/{f}'], capture_output=True, text=True, cwd=W)
    if r.returncode: raise FileNotFoundError(f)
    return r.stdout


# 時計を 止めて 1コマずつ 進める（同じ 時刻の コマを くらべる）・乱数を そろえる・グラデーション／影の ぼかし／字を 数える
CLOCK = """<script>
(() => {
  window.__T = 1000; performance.now = () => window.__T;
  const RQ = []; let RID = 0;
  window.requestAnimationFrame = cb => { RQ.push([++RID, cb]); return RID; };
  window.cancelAnimationFrame = id => { const i = RQ.findIndex(x => x[0] === id); if (i >= 0) RQ.splice(i, 1); };
  window.__step = ms => { window.__T += ms; const q = RQ.splice(0); for (const [, cb] of q) { try { cb(window.__T); } catch (e) { console.error(String(e && e.stack || e)); } } return q.length; };
  let s = 12345; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
})();
</script>"""
COUNT = """<script>
(() => {
  window.__n = { grad: 0, blur: 0, text: 0 };
  const P = CanvasRenderingContext2D.prototype;
  for (const k of ['createRadialGradient', 'createLinearGradient', 'createConicGradient']) { const f = P[k]; if (f) P[k] = function () { window.__n.grad++; return f.apply(this, arguments); }; }
  const d = Object.getOwnPropertyDescriptor(P, 'shadowBlur');
  Object.defineProperty(P, 'shadowBlur', { configurable: true, get() { return d.get.call(this); }, set(v) { if (v > 0) window.__n.blur++; d.set.call(this, v); } });
  for (const k of ['fillText', 'strokeText']) { const f = P[k]; P[k] = function () { window.__n.text++; return f.apply(this, arguments); }; }
})();
</script>"""
FX_PAGE = """<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#222}#st{position:relative;width:390px;height:614px;overflow:hidden;background:#3a5a2a}#st canvas{position:absolute;inset:0;width:100%;height:100%}</style></head><body>
<div id="st"><canvas class="tcfx" width="1170" height="1843"></canvas></div>""" + CLOCK + COUNT + """<script src="tc_bundle.js"></script>
<script>
window.shot = (w) => { const cv = document.querySelector('.tcfx'), c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * cv.height / cv.width); const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(cv, 0, 0, c.width, c.height); return c.toDataURL('image/png'); };
window.tapFx = () => { const cv = document.querySelector('.tcfx'); cv.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); };
</script></body></html>"""
SHOOT_PAGE = """<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#222}#st{position:relative;width:390px;height:614px;overflow:hidden}#st canvas{position:absolute;inset:0;width:100%;height:100%}</style></head><body>
<div id="st"><canvas class="tco" width="1170" height="1843"></canvas><canvas class="tcfx" width="1170" height="1843" style="pointer-events:none"></canvas></div>
<script>window.__TEST = true;</script>""" + COUNT + """<script src="tc_bundle.js"></script><script>
window.L = { se: [], shown: [], help: 0, quiet: [] }; window.Q = { stock: 25, left: 99, holds: [], next: [], n: 0 };
const ZS = [null, { k: 'pt', v: 100 }, { k: 'rt', tier: 'normal', a: 800, b: 1600, win: 1 }, { k: 'rt', tier: 'maboroshi', a: 1600, b: 3200, win: 0 }, { k: 'rt', tier: 'kamisama', a: 3200, b: 6400, win: 1 }, { k: 'zn', n: 2 }, { k: 'tk', n: 1 }, { k: 'gk' }];
window.API = { stock: () => Q.stock, left: () => Q.left, high: () => 0, holds: () => Q.holds.map(z => JSON.parse(JSON.stringify(z))), se: n => L.se.push(n), quiet: on => L.quiet.push(on), help: () => { L.help++; },
  peek: () => { L.peek = (L.peek || 0) + 1; return Q.next.length ? Q.next[0] : 0; },
  drop() { if (Q.stock < 1 || Q.left < 1) return { ok: false }; Q.stock--; const c = Q.next.length ? Q.next.shift() : 0; if (!c) return { ok: true, z: null, c: 0 };
    const z = Object.assign(JSON.parse(JSON.stringify(ZS[c])), { id: 'z' + (++Q.n), c }); Q.holds.push(JSON.parse(JSON.stringify(z))); return { ok: true, z, c }; },
  async show(z) { L.shown.push(z.k); Q.holds = Q.holds.filter(q => q.id !== z.id); await new Promise(r => setTimeout(r, 30)); return z.k === 'pt' ? z.v : z.k === 'tk' ? 0 : 1000; } };
window.open1 = async (seed, next) => {
  if (TCShoot.isOpen()) TCShoot.close();
  Object.assign(Q, { stock: 25, left: 99, holds: [], next: (next || []).slice() });
  const ok = await TCShoot.load(); TCShoot.open(document.getElementById('st'), API, {});
  TCShoot._t.manual = true; let s = seed; TCShoot._t.rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  return ok;
};
window.tk = (n) => { for (let i = 0; i < n; i++) TCShoot._t.tick(1 / 60); return TCShoot.info(); };
window.pl = () => TCShoot.state.plates.map(p => ({ x: p.x, y: p.y, vx: p.vx, vy: p.vy, g: p.g, sc: p.sc, sc0: p.sc0 === undefined ? p.sc : p.sc0, big: p.big, spin: p.spin, ph: p.ph, wait: p.wait, tilt: p.tilt, alive: p.alive }));
// 当てる：狙いの 動く 所の 中の お皿を ねらって 撃つ（next＝当たりの 色。0＝はずれ）。返り値＝撃った 数（当たるまで）
window.hitOne = (next) => {
  const S = TCShoot.state, u0 = S.used; if (next !== undefined) Q.next = [next];
  for (let k = 0; k < 900; k++) {
    const ps = S.plates.filter(p => p.alive && p.wait <= 0 && p.x > 80 && p.x < 970 && p.y > 430 && p.y < 1090);
    if (ps.length && S.cool <= 0 && S.used === u0) { TCShoot.aim(ps[0].x, ps[0].y); TCShoot.tap('fire'); }
    TCShoot._t.tick(1 / 60);
    if (S.used > u0) return k + 1;
  }
  return 0;
};
</script></body></html>"""
TYPES = {'.webp': 'image/webp', '.json': 'application/json', '.js': 'text/javascript', '.m4a': 'audio/mp4', '.png': 'image/png', '.bin': 'application/octet-stream'}


def mk_route(bundles):
    def route(r):
        parts = r.request.url.split('://', 1)[1].split('/', 1)[1].split('?')[0].split('/')
        ver, name = (parts[0], '/'.join(parts[1:])) if len(parts) > 1 else ('new', parts[0])
        if name in ('fx.html', 'shoot.html'):
            return r.fulfill(status=200, body=FX_PAGE if name == 'fx.html' else SHOOT_PAGE, headers={'content-type': 'text/html; charset=utf-8'})
        if name == 'tc_bundle.js' and ver in bundles:
            return r.fulfill(status=200, body=bundles[ver], headers={'content-type': 'text/javascript'})
        p = os.path.join(AS, name)
        if name.endswith('.mp4') or not os.path.isfile(p):      # 爆発の 動画は 出さない（見本の ページ：前と 今で 同じ 道すじ）
            return r.fulfill(status=404, body='')
        return r.fulfill(status=200, body=open(p, 'rb').read(), headers={'content-type': TYPES.get(os.path.splitext(p)[1], 'application/octet-stream')})
    return route


def png(data_url):
    import base64
    from PIL import Image
    import numpy as np
    a = np.asarray(Image.open(io.BytesIO(base64.b64decode(data_url.split(',', 1)[1]))).convert('RGBA')).astype('float32')
    a[..., :3] *= a[..., 3:4] / 255.0      # すき通る 所は 色を かけて くらべる（ほぼ すき通る 点の 色の ちがいは 見えない）
    return a.round().astype('int16')


def cmp_img(a, b):
    import numpy as np
    d = np.abs(a - b).max(axis=2)
    return float(d.mean()), float((d > 48).mean() * 100), float(np.percentile(d, 99.5))


def save_pair(name, a, b):
    if not SHOT: return
    from PIL import Image
    import numpy as np
    os.makedirs(CHK, exist_ok=True)
    h = max(a.shape[0], b.shape[0]); im = np.zeros((h, a.shape[1] + b.shape[1] + 8, 4), dtype='uint8'); im[..., 3] = 255
    im[:a.shape[0], :a.shape[1]] = a.clip(0, 255).astype('uint8'); im[:b.shape[0], a.shape[1] + 8:] = b.clip(0, 255).astype('uint8')
    Image.fromarray(im).save(os.path.join(CHK, name + '.png'))


NEED_ASSETS = os.path.isfile(os.path.join(AS, 'tc_sh_bg.webp')) and os.path.isfile(os.path.join(AS, 'tk_door_closed.webp'))
if any(p in PARTS for p in ('shoot', 'fx')) and not NEED_ASSETS:
    print('※ トレーニングセンターの 絵（ios/tc_assets）が ないので 射的抽選・演出の 確かめは しない')
elif any(p in PARTS for p in ('shoot', 'fx')):
    from playwright.sync_api import sync_playwright
    B = {'new': tcb(lambda f: rd(os.path.join('tc', f)))}
    try: B['old'] = tcb(old_get)
    except Exception: print(f'※ 前の 版（{OLD_REV}）が 読めないので 前の 版との くらべは しない')
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])

        def page(ver, kind):
            ctx = b.new_context(viewport={'width': 390, 'height': 640}, device_scale_factor=3)
            pg = ctx.new_page(); errs = []      # 動画（.mp4）は わざと 出さない（404）：その 知らせは 数えない
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and not m.text.startswith('Failed to load resource') else None)
            pg.on('response', lambda r: errs.append('404 ' + r.url) if r.status >= 400 and not r.url.endswith('.mp4') else None)
            pg.route('https://t.local/**', mk_route(B)); pg.goto(f'https://t.local/{ver}/{kind}.html'); pg.wait_for_timeout(300)
            return ctx, pg, errs

        if 'shoot' in PARTS:
            print('■ 射的抽選：次に 当てた ときの 色の 予告で お皿の 大きさ（どの お皿に 当てても その 色・当てたら もとの 大きさ）')
            ctx, pg, errs = page('new', 'shoot')
            check(pg.evaluate('() => open1(7)') is True, '絵と 3D の 形が 読めた')
            NAMES = ["はずれ", "青", "緑", "紫", "赤", "金", "虹", "激馬熱馬"]
            for c in (0, 1, 2, 3, 4, 5, 6, 7):
                pg.evaluate('(c) => open1(7, [c])', c)
                r0 = pg.evaluate("""() => { tk(30); const title = TCShoot.state.plates.map(p => p.sc / (p.sc0 || p.sc)); TCShoot.tap('start'); tk(60);
                  return { title, info: TCShoot.info(), wave: pl().map(p => Object.assign(p, { k: p.sc / p.sc0 })) }; }""")
                if SHOT and c == 7:
                    os.makedirs(CHK, exist_ok=True); pg.screenshot(path=os.path.join(CHK, 'sh_big7.png'))
                shots = pg.evaluate('() => hitOne()')      # 予告どおりの 色（Q.next＝[c]）
                r1 = pg.evaluate("""() => { const S = TCShoot.state, broke = S.shards.length > 0, holds = S.holds.map(h => h.c), bigT = S.bigT, nextC = S.nextC; tk(60);
                  return { broke, holds, bigT, nextC, bigM: S.bigM, ks: S.plates.map(p => p.sc / p.sc0) }; }""")
                r2 = pg.evaluate("""() => { const S = TCShoot.state; S.plates.length = 0; let m = 0; while (!S.plates.length && m < 120) { TCShoot._t.tick(1 / 60); m++; } return pl(); }""")
                want = BIGP[c]; ws = r0['wave']; lim = 352 + 74 * 1.12 * want * 0.9
                apex = [q['y'] - q['vy'] ** 2 / (2 * q['g']) for q in ws if q['wait'] <= 0 or True]
                ok0 = (all(abs(k - 1) < 1e-9 for k in r0['title']) and r0['info']['nextC'] == c and abs(r0['info']['bigT'] - want) < 1e-9 and len(ws) == 3
                       and all(abs(q['big'] - want) < 1e-9 and abs(q['k'] - want) < 1e-6 and 0.82 - 1e-9 <= q['sc0'] <= 1.12 + 1e-9 for q in ws) and (want == 1 or all(x >= lim - 3 for x in apex)))
                check(ok0, f'色 {c}（{NAMES[c]}）の 予告：はじめの 波の お皿 ×{want}（{[round(q["k"], 2) for q in ws]}）' + (f'・いちばん 高い 所 {[round(x) for x in apex]} ≧ {round(lim)}' if want > 1 else '') + '・はじめの 札の お皿は ふつう')
                ok1 = shots > 0 and r1['holds'] == ([c] if c else []) and r1['nextC'] == 0 and r1['bigT'] == 1 and r1['bigM'] == 1 and all(k < 1.03 for k in r1['ks']) and all(abs(q['big'] - 1) < 1e-9 and abs(q['sc'] / q['sc0'] - 1) < 1e-9 for q in r2)
                check(ok1 and (want == 1 or r1['broke']), f'色 {c}：当てると 予告の 色（保留 {r1["holds"]}）→ 次は はずれ → 飛んで いる お皿も 1秒で もとの 大きさ（{[round(k, 2) for k in r1["ks"]]}）・次の 波も ふつう' + ('・大きい お皿も 当たって 割れる' if want > 1 else ''))
            print('■ 射的抽選：予告が つづく とき（紫 → 虹 → はずれ）・トークンが ない ときは 聞かない')
            sq = pg.evaluate("""async () => { await open1(7, [3, 6]); tk(30); TCShoot.tap('start'); tk(60); const S = TCShoot.state, a = S.bigT; hitOne(); const b = S.bigT; tk(40); const kb = S.plates.map(p => p.sc / p.sc0);
              hitOne(); const c = S.bigT; tk(40); return { a, b, kb, c, holds: S.holds.map(h => h.c), kc: S.plates.map(p => p.sc / p.sc0) }; }""")
            check(sq['a'] == 1.5 and sq['b'] == 2.5 and all(k > 2.4 for k in sq['kb']) and sq['c'] == 1 and sq['holds'] == [3, 6] and all(k < 1.03 for k in sq['kc']),
                  f'紫の 予告で 当てる → 次が 虹なら 飛んで いる お皿が 2.5倍に → 当てて 次が はずれなら もとへ（{sq["a"]} → {sq["b"]}（{[round(k, 2) for k in sq["kb"]]}）→ {sq["c"]}・保留 {sq["holds"]}）')
            nt = pg.evaluate("""async () => { await open1(7, [7]); Q.stock = 0; L.peek = 0; tk(30); TCShoot.tap('start'); tk(60); return { peek: L.peek, bigT: TCShoot.state.bigT }; }""")
            check(nt['peek'] == 0 and nt['bigT'] == 1, f'トークンが ない ときは 次の 色を 聞かない（くじを 先に ひかない：{nt}）')
            print('■ 射的抽選：閉じると 作って おいた 絵を すてる・絵の 大きさの 上限')
            a1 = pg.evaluate('() => TCShoot._art()')
            pg.evaluate('() => TCShoot.close()'); a2 = pg.evaluate('() => TCShoot._art()')
            check(0 < a1['n'] and a1['px'] <= 16e6 and a1['bg'] and a2 == {'n': 0, 'px': 0, 'bg': False}, f'開いて いる 間 {a1}・閉じた あと {a2}')
            check(not errs, f'エラー なし {errs[:3]}')
            ctx.close()
            if 'old' in B:
                print('■ 射的抽選：前の 版と くらべる（同じ 乱数・同じ 操作）')
                runs = {}
                for ver in ('old', 'new'):
                    ctx, pg, errs = page(ver, 'shoot')
                    pg.evaluate('() => open1(7)')
                    o = {'imgs': {}}
                    pg.evaluate('() => tk(30)'); o['imgs']['title'] = pg.locator('#st').screenshot()
                    pg.evaluate('() => { TCShoot.tap("start"); tk(60); }'); o['wave1'] = pg.evaluate('() => pl()')
                    o['imgs']['play'] = pg.locator('#st').screenshot()
                    pg.evaluate('() => { window.__n = { grad: 0, blur: 0, text: 0 }; }')
                    t0 = time.time(); pg.evaluate('() => hitOne(1)'); o['hit_ms'] = time.time() - t0
                    pg.evaluate('() => tk(3)'); o['imgs']['fire'] = pg.locator('#st').screenshot()
                    pg.evaluate('() => { window.__n = { grad: 0, blur: 0, text: 0 }; }')
                    o['cnt0'] = pg.evaluate('() => { tk(120); return window.__n; }')
                    pg.evaluate('() => { const S = TCShoot.state; while (S.holds[0].t0 == null) TCShoot._t.tick(1 / 60); S.plates.length = 0; for (let i = 0; i < 20; i++) TCShoot._t.tick(1 / 60); }')
                    o['wave2'] = pg.evaluate('() => pl()')
                    pg.evaluate('() => { window.__n = { grad: 0, blur: 0, text: 0 }; }')
                    o['cnt'] = pg.evaluate('() => { tk(120); return window.__n; }')
                    pg.evaluate('() => { TCShoot.tap("quit"); tk(120); }')
                    for k in range(200):      # 「保留結果を見る」→ 当たりを わたす（show は 本当の 時間で 待つ）→ 今回の 当たり
                        i = pg.evaluate('() => { const i = TCShoot.info(); if (i.phase === "wait") TCShoot.tap("see"); return tk(6); }')
                        if i and i['phase'] == 'end': break
                        pg.wait_for_timeout(20)
                    pg.evaluate('() => tk(60)'); o['imgs']['end'] = pg.locator('#st').screenshot()
                    o['errs'] = errs[:]; runs[ver] = o; ctx.close()
                O, N = runs['old'], runs['new']
                keys = ('x', 'y', 'vx', 'vy', 'sc', 'spin', 'ph', 'tilt', 'wait')
                same = lambda A, Bq: len(A) == len(Bq) and all(abs(a[k] - q[k]) < 1e-9 for a, q in zip(A, Bq) for k in keys)
                check(same(O['wave1'], N['wave1']) and same(O['wave2'], N['wave2']) and all(q['big'] == 1 for q in N['wave2']),
                      f'青の 馬バレ（1倍）までは お皿の 動きが 前の 版と 同じ（乱数の 順番も 同じ：{len(N["wave1"])}＋{len(N["wave2"])}まい）')
                from PIL import Image
                import numpy as np
                for k in ('title', 'play', 'fire', 'end'):
                    a = np.asarray(Image.open(io.BytesIO(O['imgs'][k])).convert('RGBA')).astype('int16'); c2 = np.asarray(Image.open(io.BytesIO(N['imgs'][k])).convert('RGBA')).astype('int16')
                    m, big, p995 = cmp_img(a, c2); save_pair('sh_' + k, a, c2)
                    check(a.shape == c2.shape and m < 1.2 and big < 0.3, f'見た目が 前の 版と 同じ（{k}：ちがい 平均 {m:.2f}・48 より 大きい 点 {big:.3f}%・99.5% {p995:.0f}）')
                print(f'    1コマの 数（120コマ）前の 版 {O["cnt"]} → 今 {N["cnt"]}')
                check(N['cnt']['grad'] == 0 and N['cnt']['blur'] == 0 and N['cnt']['text'] <= 4 and O['cnt']['text'] >= 120,
                      f'射的抽選：遊んで いる 間 毎コマの グラデーション・影の ぼかし・字は なし（前の 版 グラデーション {O["cnt"]["grad"]}・字 {O["cnt"]["text"]} → 今 {N["cnt"]}）')
                check(not O['errs'] and not N['errs'], f'エラー なし {O["errs"][:2]} {N["errs"][:2]}')

        if 'fx' in PARTS:
            print('■ 演出：前の 版と 同じ 時刻の コマを くらべる・毎コマの 重さ・舞台を おおう 間')
            # 名前, 呼び方, タップ（コマ）, くらべる コマ, おおう はずの コマ
            FXS = [
                ('ticket_coin5', "TCFX.ticket(cv, { n: 1, coin: 5, bg: 'morning', se: () => {} })", [130, 330], [20, 60, 140, 170, 200, 240, 300], [60, 140, 200, 300]),
                ('ticket_n3', "TCFX.ticket(cv, { n: 3, bg: 'night', se: () => {} })", [130, 360], [60, 170, 230, 300], [60, 230]),
                ('rt_normal_hi', "TCFX.roulette(cv, { th: 'normal', a: 800, b: 1600, win: 1, bg: 'morning', se: () => {} })", [60, 520], [30, 90, 200, 300, 330, 400], []),
                ('rt_maboroshi_lo', "TCFX.roulette(cv, { th: 'maboroshi', a: 1600, b: 3200, win: 0, bg: 'evening', se: () => {} })", [60, 520], [30, 150, 300, 340, 400], []),
                ('rt_kamisama_hi', "TCFX.roulette(cv, { th: 'kamisama', a: 3200, b: 6400, win: 1, bg: 'morning', se: () => {} })", [60, 720], [30, 150, 284, 330, 360, 420, 520], [330, 420, 520]),      # 第4.321版：290 → 284（プチュンの 幕の 下は もう 描かない：画面 ぜんぶでは 前と 同じ）
                ('zone', "TCFX.zone(cv, { n: 3, start: 1000, add: 500, max: 12, rate: 0.5, bg: 'morning', se: () => {} })", [60, 140, 220, 300, 380, 700], [40, 100, 180, 260, 340, 420, 500], []),
                ('zone_max', "TCFX.zone(cv, { n: 12, start: 1000, add: 2000, max: 12, rate: 0.6, bg: 'divine', se: () => {} })", [60 + 75 * i for i in range(14)], [300, 700, 1000, 1080, 1140, 1200], []),
                ('geki', "TCFX.geki(cv, { v: 40000, se: () => {}, puchun: false })", [], [12, 30, 58, 64, 80, 120, 200], [30, 64, 120, 200]),
            ]
            # うすく 出て くる 途中の コマ：字を 1まいの 絵に した ので、ふちどり どうしが すけて 重なって 見えなく なった（まとめて うすく なる）→ 形（すき通らない 所）が 同じ ことだけ 見る
            FADE = {('geki', 58)}
            runs = {}
            for ver in (['old', 'new'] if 'old' in B else ['new']):
                ctx, pg, errs = page(ver, 'fx'); R = {}
                for name, call, taps, snaps, cov in FXS:
                    pg.evaluate("(call) => { window.__done = false; const cv = document.querySelector('.tcfx'); new Function('cv', 'return ' + call)(cv).then(() => { window.__done = true; }); }", call)
                    for _ in range(300):      # 絵を 読む（本当の 時間）→ 1コマ目
                        if pg.evaluate("() => document.querySelector('.tcfx').classList.contains('on')"): break
                        pg.evaluate('() => __step(1000 / 60)'); pg.wait_for_timeout(20)      # 第4.321版：貼る 絵を 1コマに 1つずつ 作ってから 始まる ので、時計も 進める
                    pg.wait_for_timeout(150)
                    o = {'img': {}, 'per': [], 'cov': {}, 'ms': 0.0}
                    for f in range(1, max(snaps + taps) + 2):
                        if f in taps: pg.evaluate('() => tapFx()')
                        o['per'].append(pg.evaluate("() => { const n0 = Object.assign({}, window.__n); const t = performance.now; __step(1000 / 60); const n1 = window.__n; return [n1.grad - n0.grad, n1.blur - n0.blur, n1.text - n0.text]; }"))
                        if f in snaps: o['img'][f] = pg.evaluate('() => shot(585)')
                        if f in cov: o['cov'][f] = pg.evaluate('() => !!(TCFX.covers && TCFX.covers())')
                    for _ in range(900):      # おわり まで（タップで 閉じる）
                        if pg.evaluate('() => window.__done'): break
                        pg.evaluate('() => { tapFx(); for (let i = 0; i < 20; i++) __step(1000 / 60); }')
                    o['done'] = pg.evaluate('() => window.__done')
                    R[name] = o
                if ver == 'new':
                    spx = pg.evaluate('() => { let n = 0, px = 0; for (const c of TCFX._spr.values()) { n++; px += c.width * c.height; } return { n, px }; }')
                    check(spx['n'] <= 48 and spx['px'] <= 12e6, f'演出の 作って おいた 絵：{spx["n"]}まい・{spx["px"] / 1e6:.1f}M 点（48まい・1200万点 まで）')
                R['errs'] = errs[:]; runs[ver] = R; ctx.close()
            print('■ 当たりが 決まったら 演出の 絵を 先に 読む（warm）')
            ctx, pg, errs = page('new', 'fx')
            got = pg.evaluate("""async () => {
              const seen = () => performance.getEntriesByType('resource').map(e => decodeURIComponent(e.name.split('/').pop()));
              performance.clearResourceTimings(); TCFX.warm({ k: 'ct', x: 5 }); TCFX.warm({ k: 'rt', tier: 'maboroshi' }); TCFX.warm({ k: 'zn', n: 2 }); TCFX.warm(null); TCFX.warm({ k: 'pt', v: 100 });
              await new Promise(r => setTimeout(r, 900)); return seen();
            }""")
            want = ('tk_door_closed.webp', 'tk_door_open.webp', 'tk_coin.webp', 'rt_maboroshi_plate2.webp', 'tc_telop_big.webp', 'tc_zn_back.webp')
            check(all(n in got for n in want) and 'tk_ticket.webp' not in got and 'rt_kamisama_plate2.webp' not in got,
                  f'warm：増幅チケット＝扉と 絵・幻の馬の ルーレット＝盤と テロップ・特化ゾーン＝台（読んだ {len(set(got))}こ：{[n for n in want if n not in got]} が ない）')
            check(not errs, f'エラー なし {errs[:3]}'); ctx.close()
            N = runs['new']
            for name, call, taps, snaps, cov in FXS:
                o = N[name]
                check(o['done'], f'{name}：おわる（タップで 閉じる）')
                if cov: check(all(o['cov'][f] for f in cov), f'{name}：舞台を すっかり おおう 間は covers（{o["cov"]}）')
                if 'old' in runs:
                    O = runs['old'][name]
                    worst = (0, 0, 0, 0)
                    for f in snaps:
                        a, c2 = png(O['img'][f]), png(o['img'][f])
                        save_pair(f'fx_{name}_{f}', a, c2)
                        if (name, f) in FADE:
                            ma, mb = a[..., 3] > 8, c2[..., 3] > 8; iou = (ma & mb).sum() / max(1, (ma | mb).sum())
                            check(iou > 0.9, f'{name}：うすく 出て くる 途中（コマ {f}）は 形が 同じ（重なり {iou:.3f}）'); continue
                        m, big, p995 = cmp_img(a, c2)
                        if m > worst[1]: worst = (f, m, big, p995)
                    check(worst[1] < {'zone_max': 3.0, 'ticket_coin5': 5.5}.get(name, 2.5) and worst[2] < 1.5, f'{name}：見た目が 前の 版と 同じ（いちばん ちがう コマ {worst[0]}：平均 {worst[1]:.2f}・48 より 大きい 点 {worst[2]:.2f}%・99.5% {worst[3]:.0f}）')
                    sk = lambda per: [sum(x[i] for x in per[40:]) for i in range(3)]
                    so, sn = sk(O['per']), sk(o['per'])
                    check(sn[0] <= max(8, so[0] * 0.1) and sn[1] <= max(2, so[1] * 0.1), f'{name}：毎コマの グラデーション・影の ぼかし（41コマ目から）：前の 版 {so} → 今 {sn}（グラデーション・ぼかし・字）')
            check(not N['errs'] and (not runs.get('old') or not runs['old']['errs']), f'エラー なし {N["errs"][:3]}')
        b.close()

if 'app' in PARTS:
    print('■ アプリの 形：演出が 舞台を おおう 間は フィールドを 描かない・演出／射的抽選の 間は 画面の 細かさを かえない')
    from playwright.sync_api import sync_playwright
    APPD = os.path.join(OUT, 'APP'); shutil.rmtree(APPD, ignore_errors=True); os.makedirs(OUT, exist_ok=True)      # くらべた 絵（chk）は 消さない
    subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
    subprocess.run(['python3', 'build_pwa.py', APPD], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, TARGET='app'))
    pth = os.path.join(APPD, 'index.html'); html = rd(pth)
    open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
    if os.path.isdir(AS):
        for f in os.listdir(AS): shutil.copy(os.path.join(AS, f), os.path.join(APPD, f))
    FAKE = re.search(r'\nFAKE = """(.*?)"""', rd('test_tc.py'), re.S).group(1)
    GATE = "() => { const g = document.querySelector('#gate'); return !g || g.hidden || getComputedStyle(g).display === 'none'; }"
    PORT = 8887
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', OUT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
            ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, locale='ja-JP', timezone_id='Asia/Tokyo')
            ctx.add_init_script(FAKE); pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto(f'http://localhost:{PORT}/APP/'); pg.wait_for_timeout(1500)
            for _ in range(40):
                if pg.evaluate(GATE): break
                try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else pg.locator('#gate')).click(timeout=1500)
                except Exception: pass
                pg.wait_for_timeout(200)
            pg.locator('#tcFab').click(); pg.wait_for_timeout(4000)
            check(pg.evaluate("() => !!document.querySelector('#tcOv.on') && !!window.TCFX && typeof TCFX.covers === 'function'"), 'トレーニングセンターが 開く')
            # 遅い コマが つづいても 演出の 間は 見張りが 画面の 細かさを かえない（govern を じかに よぶ：1コマ 40ms）
            g = pg.evaluate("""() => {
              const T = TCApp._t, G = T.gov, cv = document.querySelector('#tcOv .tcfx');
              T.govSet(0, false); const w0 = cv.width, before = { off: G.off, step: G.step, wait: G.wait };      // はじめから 数える（この 作業場では 前の コマで 見張りが 止まって いる ことが ある）
              cv.classList.add('on'); let now = G.last || performance.now();
              for (let i = 0; i < 400; i++) { now += 40; T.govern(now); }
              const during = { step: G.step, n: G.n, w: cv.width };
              cv.classList.remove('on');
              let mx = 0, wmin = cv.width;      // おわった あとは いつもどおり：遅い コマが つづくと 1段 下げる（下げても かわらない ので もどして 止まる）
              for (let i = 0; i < 400; i++) { now += 40; T.govern(now); mx = Math.max(mx, G.step); wmin = Math.min(wmin, cv.width); }
              const after = { maxStep: mx, wmin, off: G.off };
              T.govSet(0, false);
              return { before, during, after, w0 };
            }""")
            check(g['during']['step'] == 0 and g['during']['n'] == 0 and g['during']['w'] == g['w0'] and g['after']['maxStep'] >= 1 and g['after']['wmin'] < g['w0'],
                  f'演出の 間（.tcfx.on）は 遅い コマが つづいても 細かさを かえない・おわったら いつもどおり 下げられる（{g}）')
            # チケット（プチュン → 扉）：扉が 着いたら covers → フィールドを 描かない（hidN が ふえる）
            pg.evaluate("() => { window.__tkDone = false; TCFX.ticket(document.querySelector('#tcOv .tcfx'), { n: 1, coin: 5, bg: 'morning', se: TCApp._snd.se, puchun: true }).then(() => { window.__tkDone = true; }); }")
            pg.wait_for_timeout(2400)
            h0 = pg.evaluate('() => [TCFX.covers(), TCApp._t.hidN, TCApp._t.gov.step]'); pg.wait_for_timeout(1000)
            h1 = pg.evaluate('() => [TCFX.covers(), TCApp._t.hidN, TCApp._t.gov.step]')
            check(h0[0] and h1[0] and h1[1] > h0[1] and h1[2] == 0, f'チケットの 扉が 舞台を おおう 間は フィールドを 描かない（covers・描かなかった コマ {h0[1]} → {h1[1]}）')
            pg.mouse.click(200, 600); pg.wait_for_timeout(5200); pg.mouse.click(200, 400)
            try: pg.wait_for_function('() => window.__tkDone', timeout=20000); tk_done = True
            except Exception: tk_done = False
            h2 = pg.evaluate('() => [TCFX.covers(), TCApp._t.hidN]'); pg.wait_for_timeout(800); h3 = pg.evaluate('() => [TCFX.covers(), TCApp._t.hidN]')
            check(tk_done and not h2[0] and not h3[0] and h3[1] == h2[1], f'おわったら covers は もどって フィールドを また 描く（{h2} → {h3}）')
            # ①予告の もと：次の 1回の くじを 先に ひいて すぐ 保存（peek）→ 当てる（drop）と その 結果（同じ mkPlay の お世話チャレンジ DROP で ためす）
            pd = pg.evaluate("""() => {
              const D = TCApp._t.DROP, st = TCApp.state; TCCare.S.stock = Math.max(TCCare.S.stock || 0, 14);
              const out = [];
              for (let i = 0; i < 10; i++) {
                const c1 = D.peek(), n1 = JSON.stringify(st.dp && st.dp.next), c2 = D.peek(), n2 = JSON.stringify(st.dp && st.dp.next);
                const saved = Object.keys(localStorage).some(k => { try { const o = JSON.parse(localStorage.getItem(k)); return !!(o && o.dp && JSON.stringify(o.dp.next) === n1); } catch (e) { return false; } });
                const r = D.drop(); out.push({ c1, c2, same: n1 === n2 && n1 !== 'null' && n1 !== undefined, saved, ok: r.ok, c: r.c, cleared: !st.dp.next });
              }
              const holds = (st.dp.holds || []).length; st.dp.holds = []; st.dp.next = null;
              return { out, holds };
            }""")
            okp = all(o['c1'] == o['c2'] and o['same'] and o['saved'] and o['ok'] and o['c'] == o['c1'] and o['cleared'] for o in pd['out'])
            check(okp, f'①アプリ：次の くじを 先に ひいて すぐ 保存（2回 聞いても 同じ）→ 当てると その 色・使ったら 消える（予告の 色 → 当たり：{[(o["c1"], o["c"]) for o in pd["out"]]}）')
            check(not errs, f'エラー なし {errs[:3]}')
            b.close()
    finally:
        srv.terminate()

if 'moon' in PARTS:
    print('■ ③月影の星海：幻の馬の カードが 神様馬の 国へ 飛んで いく 間は うら（回らない）・帰りは 前の まま')
    UA = os.path.join(W, 'ios', 'ultra_assets')
    if not os.path.exists(os.path.join(UA, 'kg_moon_bg2.webp')):
        print('  （ウルトラパックの 絵が ない：動きの ためしは とばす）')
    else:
        from playwright.sync_api import sync_playwright
        MODS = {'new': rd('kisekae/ultra/gl/moon.js')}
        r_old = subprocess.run(['git', 'show', f'{OLD_REV}:source/kisekae/ultra/gl/moon.js'], capture_output=True, text=True, cwd=W)
        if r_old.returncode == 0: MODS['old'] = r_old.stdout
        GLP = ('<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0}#box{position:relative;width:390px;height:160px;overflow:hidden}#box canvas{position:absolute;inset:0;width:100%;height:100%}</style></head>'
               '<body><div id="box"></div><script src="mod.js"></script><script>window.T = { ready: 0, fail: "" };'
               'const ctl = { hold: true, reduce: false, onReady: () => { T.ready++; }, fail: t => { T.fail = t; } };'
               'window.I = KSGL.moon(document.getElementById("box"), "kg_moon_", ctl);</script></body></html>')

        def gl_route(r):
            parts = r.request.url.split('://', 1)[1].split('/', 1)[1].split('?')[0].split('/')
            ver, name = parts[1], '/'.join(parts[2:])
            if name in ('', 'index.html'): return r.fulfill(status=200, body=GLP, headers={'content-type': 'text/html; charset=utf-8'})
            if name == 'mod.js' and ver in MODS: return r.fulfill(status=200, body=MODS[ver], headers={'content-type': 'text/javascript'})
            q = os.path.join(UA, name)
            if not os.path.isfile(q): return r.fulfill(status=404, body='')
            return r.fulfill(status=200, body=open(q, 'rb').read(), headers={'content-type': TYPES.get(os.path.splitext(q)[1], 'application/octet-stream')})
        with sync_playwright() as p:
            b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
            R = {}
            for ver in MODS:
                ctx = b.new_context(viewport={'width': 390, 'height': 300}, device_scale_factor=2); pg = ctx.new_page(); er = []
                pg.on('pageerror', lambda e: er.append(str(e))); pg.route('https://t.local/**', gl_route); pg.goto(f'https://t.local/gl/{ver}/')
                try: pg.wait_for_function('() => T.ready > 0 || T.fail', timeout=60000)
                except Exception: pass
                ok_ = pg.evaluate("() => !!(T.ready && !T.fail && window.I && I.api && I.api.card)")
                res = pg.evaluate('''() => {
                  const tr = I.api.trips(400).slice(0, 14), out = { n: tr.length, go: 0, goFace: 0, goOn: 0, lift: 0, back0: 0, back1: 0, land: 0, legs: true };
                  for (const T of tr) {
                    const D = T.tGone - T.tL;
                    for (let k = 0.02; k < 0.99; k += 0.02) { const c = I.api.card(T.tL + k * D); out.go++; if (c.on) { out.goOn++; if (c.face) out.goFace++; } }
                    const l = I.api.card(T.t0 + 0.2); if (l.on && !l.face) out.lift++;
                    const B = T.tLand - T.tRet, b0 = I.api.card(T.tRet + 0.12 * B), b1 = I.api.card(T.tRet + 0.95 * B), ld = I.api.card(T.tLand + 0.2);
                    if (b0.on && b0.face && b0.phase === 'back') out.back0++;
                    if (b1.on && !b1.face && b1.phase === 'back') out.back1++;
                    if (ld.on && !ld.face && ld.phase === 'land') out.land++;
                    if (Math.abs(T.tL - T.t0 - 0.4) > 1e-6 || Math.abs(D - 2.45) > 1e-6 || Math.abs(B - 2.45) > 1e-6 || !(T.tRet - T.tGone >= 3.0 && T.tRet - T.tGone <= 3.2)) out.legs = false;
                  }
                  return out; }''') if ok_ else None
                if SHOT and ok_:
                    os.makedirs(CHK, exist_ok=True)
                    T0 = pg.evaluate('() => I.api.trips(60)[1]')
                    for k in (0.3, 0.55, 0.8):
                        u = pg.evaluate('([t]) => I.api.render(t, true).url', [T0['tL'] + k * (T0['tGone'] - T0['tL'])])
                        import base64
                        open(os.path.join(CHK, f'moon_{ver}_go{int(k * 100)}.jpg'), 'wb').write(base64.b64decode(u.split(',', 1)[1]))
                R[ver] = {'ok': ok_, 'res': res, 'er': er[:]}; ctx.close()
            b.close()
        N = R['new']; r = N['res'] or {}
        check(N['ok'] and r.get('n', 0) >= 10 and r['goOn'] > r['go'] * 0.8 and r['goFace'] == 0 and r['lift'] == r['n'],
              f'③神様馬の 国へ 行く 間（うかぶ → 行き：{r.get("n")}回 × 49 こま）は いつも うら（おもて {r.get("goFace")}こま・見えて いた {r.get("goOn")}/{r.get("go")}こま）')
        check(N['ok'] and r['back0'] == r['n'] and r['back1'] == r['n'] and r['land'] == r['n'] and r['legs'],
              f'③帰りは 前の まま：出て すぐ おもて（{r.get("back0")}）→ 手もとの 前で うら（{r.get("back1")}）→ 手もとへ うら（{r.get("land")}）・旅の 時間も 前の まま')
        if 'old' in R and R['old']['res']:
            o = R['old']['res']; print(f'    前の 版：行きで おもてに なって いた こま {o["goFace"]}/{o["goOn"]}')
            check(o['goFace'] > 0, '前の 版は 行きの とちゅうで おもてに なって いた（この ためしで 見分けられる）')
        check(not N['er'], f'③エラー なし {N["er"][:2]}')

print()
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
