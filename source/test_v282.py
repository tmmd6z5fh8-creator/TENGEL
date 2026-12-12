# 第4.282版のテスト
#   python3 test_v282.py [code] [shoot]（なしで ぜんぶ）
#   まさちゃん 2026/12/12 21:08（第4.281版の 火花の 見本を 見て）「火花は銃口から出して！リアルにね！」
#   射的：ほのお・光の 玉・火の粉・けむりを 鉄砲と 同じ 3D の 中で 描く（深さを くらべる）→ 銃身の 先の うしろに かくれて、銃口の むこうから 吹き出す
#         前の 画面（2D）は 空気に ちる うすい 光だけ（銃身の 上に 白い 玉・火の粉を 描かない）・ほのおの 光は 銃口の 先から（銃口の 面に 白い 点を 作らない）
import os, re, sys, shutil, subprocess, json
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
PARTS = [a for a in sys.argv[1:] if a in ('code', 'shoot')] or ['code', 'shoot']
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
shoot = rd('tc/tc_shoot.js')


def body(src, head):          # 関数の 中身（次の 2字 さげの 「}」まで）
    i = src.find(head)
    if i < 0: return ''
    j = src.find('\n  }\n', i)
    return src[i:j]


if 'code' in PARTS:
    print('■ 書き方')
    check("uniform vec3 uK;" in shoot and "gl_FragColor=vec4(c.rgb*uK*c.a,c.a)*uA;" in shoot and "uK: gl.getUniformLocation(fp, 'uK')" in shoot,
          '3D の 板に 色を つけられる（uK：火の粉の 色の うつり）')
    check(all(f in shoot for f in ("function streakMake() {", "function glowMake() {", "function smokeMake(seed) {"))
          and "if (!FLASH.st) FLASH.st = streakMake(); if (!FLASH.gw) FLASH.gw = glowMake(); if (!FLASH.sm) FLASH.sm = smokeMake(5113);" in shoot
          and "fs: FLASH.st ? ftex(FLASH.st) : null, fg: FLASH.gw ? ftex(FLASH.gw) : null, fm: FLASH.sm ? ftex(FLASH.sm) : null" in shoot,
          '火の粉の すじ・光の 玉・けむりの 絵（読みこみで 作って 3D の 絵に する）')
    fx = body(shoot, "  function flash3(gl, G, VP, M, F, sh, u) {")
    check("const quad = fxBegin(gl, G, VP)" in fx and "G.fs" in fx and "sparkCol(f)" in fx and "e.o = M.slice();" in fx and "fxEnd(gl, G);" in fx and "G.fg" in fx,
          'flash3：ほのお・光の 玉・火の粉を 3D で（出る 瞬間の 銃口から 銃身の 向きの 円すいへ）')
    fb = body(shoot, "  function fxBegin(gl, G, VP) {")
    check("gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false);" in fb, '3D の 板は 鉄砲と 深さを くらべる（銃身の かげに かくれる）・深さは 書かない')
    sm = body(shoot, "  function smoke3(gl, G, VP, M, F, u) {")
    check("u >= 0.75" in sm and "G.fm" in sm and "const shot = S && S.fxShot; if (shot) smoke3(gl, G, VP, m3, f3, tn - shot.t0);" in shoot,
          'けむりも 3D（動きを へらす 設定でも 前と 同じく 出す）')
    dm = body(shoot, "  function drawMuzzle(g, gi, sh, u) {")
    check(dm and "sh.em" not in dm and "clip(" not in dm and "lineTo" not in dm and "gi.glo" in dm and "'lighter'" in dm,
          '前の 画面（2D）は うすい まぶしさ だけ（火の粉・切りぬき なし・まん中は 銃口の 少し 先）')
    df = body(shoot, "  function drawFront(gi) {")
    check("// けむり" not in df and "rgba(240,236,228," not in df and "if (gi && sh && sh.em && u < 0.1 && !calm()) drawMuzzle(g, gi, sh, u);" in df,
          '2D の けむり（銃身の 上の 白い 玉）は やめた')
    check("const muz = world(P, [-1.3, BORE_Y + 0.04, 0]);" in shoot and "vec3(3.2,1.8,0.62)*uFk" in shoot and "fk = Math.pow(Math.max(0, 1 - (t - S.shotT) / 0.07), 1.5);" in shoot,
          'ほのおの 光は 銃口の 先から（銃口の 面に 白い 点を 作らない）・少し 弱く 短く')
    check("glo: project(v3.add(m3, v3.mul(f3, 0.1)))" in shoot and "bk: project(" not in shoot and "rad: Math.hypot" not in shoot,
          'gunDraw：銃身の 先の 2D の 形（bk・rad）は もう 使わない')
    check(not re.search(r'\bonclick=', shoot) and '(?<' not in shoot, 'インラインの onclick・正規表現の 後読み なし')
    r = subprocess.run(['node', '--check', 'tc/tc_shoot.js'], capture_output=True, text=True)
    check(r.returncode == 0, 'tc/tc_shoot.js：node --check')

if 'shoot' in PARTS:
    print('■ 射的：銃口から 出る ほのお・火の粉・けむり（本物の 絵と 3D の 鉄砲）')
    AS = os.path.join(W, 'ios', 'tc_assets')
    if not os.path.exists(os.path.join(AS, 'tc_sh_bg.webp')):
        print('※ 射的抽選の 絵（ios/tc_assets の tc_sh_*）が ないので しない')
    else:
        APPD = os.path.join(W, 'srv_v282s'); shutil.rmtree(APPD, ignore_errors=True)
        subprocess.run(['python3', 'build_pwa.py', APPD], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, HIST='hist_280.json', DROP='', TARGET='app'))
        JS = r"""
const path = require('path'), fs = require('fs');
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/npm-tools/node_modules/playwright'); }
const W = process.argv[2], APP = process.argv[3], AS = path.join(W, 'ios', 'tc_assets');
const src = fs.readFileSync(path.join(W, 'test_v280_shoot.js'), 'utf8'), PAGE = eval('`' + src.split('const PAGE = `')[1].split('`;\n')[0] + '`');
const TYPES = { '.html': 'text/html; charset=utf-8', '.webp': 'image/webp', '.json': 'application/json', '.js': 'text/javascript', '.m4a': 'audio/mp4' };
(async () => {
  const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: 390, height: 640 }, deviceScaleFactor: 2 })).newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.route('https://t.local/**', async route => {
    const n = decodeURIComponent(new URL(route.request().url()).pathname.slice(1));
    if (n === '' || n === 'index.html') return route.fulfill({ status: 200, body: PAGE, headers: { 'content-type': TYPES['.html'] } });
    for (const d of [APP, AS]) { const p = path.join(d, n); if (fs.existsSync(p)) return route.fulfill({ status: 200, body: fs.readFileSync(p), headers: { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' } }); }
    return route.fulfill({ status: 404, body: '' });
  });
  await page.goto('https://t.local/');
  const out = { loaded: await page.evaluate(() => go(false)) };
  await page.evaluate(() => { TCShoot._t.manual = true; let s = 5; TCShoot._t.rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; });
  // 同じ コマを 「効果あり」と 「効果なし」で 2回 描いて くらべる（3D の 鉄砲の 画面：鉄砲の 中〈すき通らない 所〉に 色が のったら だめ）
  await page.evaluate(() => {
    window.__cmp = (drop) => {
      const c = document.querySelector('#st canvas.tcshg'), gl = c.getContext('webgl'), w = c.width, h = c.height, A = new Uint8Array(w * h * 4), B = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, A);
      const S = TCShoot.state, keep = S.fxShot;
      if (drop === 'all') S.fxShot = null; else keep.em.forEach(e => { e._l = e.life; e.life = 0; });
      TCShoot._t.tick(0); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, B);
      if (drop === 'all') S.fxShot = keep; else keep.em.forEach(e => { e.life = e._l; });
      TCShoot._t.tick(0);
      let onGun = 0, off = 0, warm = 0, gun = 0;
      for (let i = 0; i < A.length; i += 4) {
        if (B[i + 3] === 255) gun++;
        const dd = Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) + Math.abs(A[i + 3] - B[i + 3]); if (dd < 24) continue;
        if (B[i + 3] === 255) onGun++; else { off++; if (A[i] > 150 && A[i] - A[i + 2] > 50) warm++; }
      }
      return { onGun, off, warm, gun };
    };
    window.__front = () => { const c = document.querySelector('#st canvas.tcshf'), g = TCShoot._t.gi, k = c.width / 1052; if (!g) return null;
      const x = Math.round(g.muz[0] * k), y = Math.round(g.muz[1] * k), d = c.getContext('2d').getImageData(x - 6, y - 6, 13, 13).data; let mx = 0; for (let i = 3; i < d.length; i += 4) mx = Math.max(mx, d[i]); return mx; };
  });
  const tick = n => page.evaluate(n => { for (let i = 0; i < n; i++) TCShoot._t.tick(1 / 60); return true; }, n);
  const at = (n, drop) => page.evaluate(([n, drop]) => { for (let i = 0; i < n; i++) TCShoot._t.tick(1 / 60); return { cmp: __cmp(drop), front: __front() }; }, [n, drop]);
  await tick(30); await page.evaluate(() => TCShoot.tap('start')); await tick(90);
  out.fired = await page.evaluate(() => { TCShoot.aim(420, 640); return TCShoot.tap('fire'); });
  out.f1 = await at(1, 'all');
  await page.screenshot({ path: path.join(W, 'srv_v282s', 'flash1.png') });
  out.f4 = await at(3, 'em');
  out.em = await page.evaluate(() => { const sh = TCShoot.state.fxShot; return { n: sh.em.length, o: sh.em.filter(e => e.o).length }; });
  await page.screenshot({ path: path.join(W, 'srv_v282s', 'flash4.png') });
  out.f15 = await at(11, 'all');
  out.f60 = await at(45, 'all');
  // 別の 向き（右上）でも 鉄砲の 上に のらない
  await tick(30); await page.evaluate(() => { TCShoot.aim(640, 560); TCShoot.tap('fire'); }); out.r1 = await at(1, 'all'); out.r4 = await at(3, 'em');
  // 動きを へらす 設定：ほのお・火の粉は 出さない（けむりは 前と 同じく 出す）
  await page.evaluate(() => { window.TengelFx = Object.assign(window.TengelFx || {}, { calm: () => true }); });
  await tick(60); await page.evaluate(() => { TCShoot.aim(560, 600); TCShoot.tap('fire'); }); out.c1 = await at(1, 'all'); out.c15 = await at(14, 'all');
  out.errs = errs.slice(0, 3);
  console.log(JSON.stringify(out));
  await browser.close();
})();
"""
        jsp = os.path.join(APPD, 'flash_test.js'); open(jsp, 'w', encoding='utf8').write(JS)
        r = subprocess.run(['node', jsp, W, APPD], capture_output=True, text=True, timeout=900)
        try:
            out = json.loads(r.stdout.strip().splitlines()[-1])
        except Exception:
            out = None; print(r.stdout[-800:], r.stderr[-800:])
        check(bool(out) and out['loaded'] is True and out['fired'] is True, f'絵が 読めて 撃てる（{out and {k: out[k] for k in ("loaded", "fired")}}）')
        if out:
            print('   ', json.dumps({k: out[k] for k in ('f1', 'f4', 'f15', 'f60', 'r1', 'r4', 'c1', 'c15', 'em')}, ensure_ascii=False))
            f1, f4, f15, f60 = out['f1']['cmp'], out['f4']['cmp'], out['f15']['cmp'], out['f60']['cmp']
            check(f1['gun'] > 20000 and f1['warm'] > 3000, f'撃った 1コマ目：銃口の むこうに オレンジの ほのお（色の 変わった 所 {f1["off"]}・オレンジ {f1["warm"]}）')
            check(f1['onGun'] <= 40 and out['r1']['cmp']['onGun'] <= 40, f'ほのおは 鉄砲の 上に のらない（銃身の かげに かくれる：{f1["onGun"]}・右上 {out["r1"]["cmp"]["onGun"]}）')
            check(out['em']['n'] == 41 and out['em']['o'] >= 30 and f4['off'] > 150, f'4コマ目：火の粉が 銃口から 出て とぶ（{out["em"]}・火の粉の 所 {f4["off"]}）')
            check(f4['onGun'] <= 10 and out['r4']['cmp']['onGun'] <= 10, f'火の粉は 鉄砲の 上に のらない（{f4["onGun"]}・右上 {out["r4"]["cmp"]["onGun"]}）')
            check(out['f1']['front'] is not None and out['f1']['front'] < 120 and out['f4']['front'] < 40, f'前の 画面（2D）：銃口の 上は うすい 光だけ（白い 玉・火の粉なし：1コマ目 {out["f1"]["front"]}・4コマ目 {out["f4"]["front"]}）')
            check(f15['off'] > 300 and f15['onGun'] <= 10 and f15['warm'] < f1['warm'] * 0.1, f'15コマ目：けむりが 銃口の むこうに（{f15["off"]}・鉄砲の 上 {f15["onGun"]}・オレンジ {f15["warm"]}）')
            check(f60['off'] == 0, f'1秒で ぜんぶ 消える（{f60["off"]}）')
            check(out['c1']['cmp']['warm'] < 50 and out['c15']['cmp']['off'] > 100, f'動きを へらす 設定：ほのお・火の粉は 出さない・けむりは 出す（オレンジ {out["c1"]["cmp"]["warm"]}・けむり {out["c15"]["cmp"]["off"]}）')
            check(not out['errs'], f'エラー なし {out["errs"]}')

print()
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
sys.exit(1 if fails else 0)
