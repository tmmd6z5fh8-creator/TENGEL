# 第4.281版のテスト
#   python3 test_v281.py [code] [pan] [shoot]（なしで ぜんぶ）
#   まさちゃん 2026/12/12 20:15「トレーニングセンターのお世話のお掃除、ちりとりの下にゴミが入ることがあるからちゃんとちりとりの中に入るようにして！」
#   20:21「あと、射的抽選の撃った瞬間の火花の絵が安っぽいからもっとしっかりとリアルな火花にして！」
#   ① おそうじ：入った ゴミ・うんちは 地面の 絵を すぐ 消して、3D の ちりとりの 床の 上へ すべり こみ（tc_care.js の inPan3 → tc_horse.js の drawInPan：深さを くらべる）、たたむ まで 中に のこる
#   ② 射的：銃口の ほのおの 絵（読みこみで 3まい 作る）・まわりを 照らす 光・火の粉の すじ・当たる 所の 光の 十字と はじける すじ
import os, re, sys, shutil, subprocess, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
sys.path.insert(0, '/opt/npm-tools/node_modules')
PARTS = [a for a in sys.argv[1:] if a in ('code', 'pan', 'shoot')] or ['code', 'pan', 'shoot']
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
care, horse, shoot = rd('tc/tc_care.js'), rd('tc/tc_horse.js'), rd('tc/tc_shoot.js')

if 'code' in PARTS:
    print('■ コード')
    check("if (PROPS && PROPS.broom && PROPS.pan) {      // 第4.281版" in care and "C.inp.push({ t0: t, poop: !!T.poop" in care
          and "if (T.poop) BR.poops = (BR.poops || []).filter(q => q !== o); else BR.trash = (BR.trash || []).filter(q => q !== o);" in care
          and "} else if (T.poop) { BR.poops = (BR.poops || []).filter(q => q !== o); C.pg.push(" in care and "else { o.out = t; o.from = [o.x, o.y, o.sp != null ? o.sp : 1]; o.to = inn; }" in care,
          'tc_care.js：3D の ちりとりなら 入った ゴミ・うんちを C.inp へ（地面の 絵は すぐ 消す）・3D が ない とき（紙の ちりとり）は 前の まま')
    check("function inPan3(t) {" in care and "const PAN_SLOT = [" in care and "const panFloor = x => 0.075 + 0.055 * x + 0.022;" in care and "C.pm = { m: pm.m, op, py: pn.y };" in care
          and "const ip = pp && S.mode === 'clean' ? inPan3(t) : null; if (ip) BR.inpan = ip; else if (BR.inpan) BR.inpan = null;" in care
          and "inp: [], pm: null," in care, 'tc_care.js：inPan3（床の 上の 置き場・床の 高さ・ちりとりと 同じ 行列）→ BR.inpan')
    check("uniform vec2 uZ;" in horse and "uE.z+uZ.x*p.x+uZ.y*p.y" in horse and "tZ: gl.getUniformLocation(TS, 'uZ')" in horse and "function drawInPan(h, st, view, lt, V, cx, cy) {" in horse
          and "gl.depthMask(false)" in horse and "gl.uniform2f(h.loc.tZ, 0, 0); gl.depthMask(true);" in horse
          and horse.index('drawProps(h, st, view);      // バケツ') < horse.index('drawInPan(h, st, view, lt, V, cx, cy);      // 第4.281版') < horse.index('gl.disable(gl.DEPTH_TEST);\n    if (gk > 0) drawEyeGlow'),
          'tc_horse.js：ちりとりの 中の 絵は 3D の 物の あと・深さを くらべて（書かない）描く・地面の ゴミの 深さは 0 の まま')
    check("function flashMake(seed) {" in shoot and "function flashShot() {" in shoot and "function drawMuzzle(g, gi, sh, u) {" in shoot and "function drawImpacts(g, t) {" in shoot
          and "const FLASH = { im: [], n: 3, w: 208, h: 144, ox: 16 };" in shoot and "S.fxShot = Object.assign({ t0: S.t, aim: S.aim.slice() }, flashShot());" in shoot
          and "銃口の 爆発（2コマ ほど）" not in shoot and "Math.abs(i - 4) === 1 ? 1.1 : 0.65" not in shoot and "S.sparks = S.sparks.filter(s => S.t - s.t0 < 0.3);" in shoot
          and "if (gi && sh && sh.em && u < 0.7 && !calm()) drawMuzzle(g, gi, sh, u);" in shoot,
          'tc_shoot.js：ほのおの 絵・火の粉・当たる 所の 火花（前の 平たい 三角 9本と 白い 丸は やめた）・動きを へらす 設定では 出さない')
    check(not re.search(r'\bonclick=', shoot + care + horse) and '(?<' not in shoot + care, 'インラインの onclick・正規表現の 後読み なし')
    for f in ('tc/tc_care.js', 'tc/tc_horse.js', 'tc/tc_shoot.js'):
        r = subprocess.run(['node', '--check', f], capture_output=True, text=True)
        check(r.returncode == 0, f'{f}：node --check')

if 'pan' in PARTS:
    print('■ ① おそうじ：ちりとりの 中（本物の 馬と 3D の 道具・テスト版の ビルド）')
    TCA = os.path.join(W, 'ios', 'tc_assets')
    if not (os.path.isdir(TCA) and os.path.exists(os.path.join(TCA, 'tc_prop_pan.json'))):
        print('※ トレーニングセンターの 絵と 形（ios/tc_assets）が ないので しない')
    else:
        from playwright.sync_api import sync_playwright
        SRV = os.path.join(W, 'srv_v281'); PORT = 8899; APP = f'http://localhost:{PORT}/APP/'
        shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
        subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
        subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, HIST='hist_280.json', DROP='', TARGET='app', TENGEL_TEST='1'))
        pth = os.path.join(SRV, 'APP', 'index.html'); html = rd(pth)
        open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
        for f in os.listdir(TCA): shutil.copy(os.path.join(TCA, f), os.path.join(SRV, 'APP', f))
        srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
        FAKE = re.search(r'\nFAKE = """(.*?)"""', rd(os.path.join(W, 'test_native.py')), re.S).group(1)
        GO = """async () => { const S = TCCare.S, raf = () => new Promise(r => requestAnimationFrame(r)); TCCare.press(S.lastT, 'clean'); for (let i = 0; i < 30 && !S.ask && S.mode !== 'clean'; i++) await raf();
          if (S.ask) TCCare.press(S.lastT, 'ask:n'); for (let i = 0; i < 400 && S.phase !== 'clean'; i++) await raf(); return S.phase; }"""
        SWEEP = """async (i) => { const S = TCCare.S, C = S.clean, raf = () => new Promise(r => requestAnimationFrame(r)); if (!C) return null; const T = C.tg[i]; if (!T || T.done) return 'skip'; const o = T.o;
          const drag = async (from, to, k, stop) => { let q = from; for (let j = 1; j <= k && !(stop && stop()); j++) { await raf(); q = [from[0] + (to[0] - from[0]) * j / k, from[1] + (to[1] - from[1]) * j / k]; TCCare.input('move', q[0], q[1], S.lastT); } return q; };
          const pn = { x: C.pan.x, y: C.pan.y }, ux = o.x - pn.x, uy = o.y - pn.y, L = Math.hypot(ux, uy) || 1, far = [o.x + ux / L * 140, o.y + uy / L * 70], b0 = [C.bro.x, C.bro.y];
          TCCare.input('down', b0[0], b0[1], S.lastT); const p1 = await drag(b0, far, 16); const p2 = await drag(p1, [pn.x, pn.y], 60, () => T.done);
          const [HO, BR] = TCCare._hb, inTrash = (BR.trash || []).includes(o), inPoops = (BR.poops || []).includes(o);
          TCCare.input('up', p2[0], p2[1], S.lastT); return { done: !!T.done, ground: inTrash || inPoops }; }"""
        # ちりとりの 中の 絵の まん中を ちりとりの 形の 座標に もどす（C.pm.m の 列＝形の 軸：回転 × 同じ 大きさ）
        LOCAL = """() => { const S = TCCare.S, C = S.clean, [HO, BR] = TCCare._hb; if (!C || !C.pm || !BR.inpan) return null; const m = C.pm.m, o = [m[12], m[13], m[14]];
          const ax = [[m[0], m[1], m[2]], [m[4], m[5], m[6]], [m[8], m[9], m[10]]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
          return BR.inpan.map(e => { const d = [e.c[0] - o[0], e.c[1] - o[1], e.c[2] - o[2]]; return [dot(d, ax[0]) / dot(ax[0], ax[0]), dot(d, ax[1]) / dot(ax[1], ax[1]), dot(d, ax[2]) / dot(ax[2], ax[2]), !!e.poop]; }); }"""
        try:
            with sync_playwright() as p:
                b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
                ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
                ctx.add_init_script(FAKE)
                pg = ctx.new_page(); errs = []
                pg.on('pageerror', lambda e: errs.append(str(e)))
                pg.goto(APP); pg.wait_for_timeout(1500)
                g = pg.locator('#gate')
                for _ in range(40):
                    if not g.count() or g.evaluate('e => e.hidden'): break
                    try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
                    except Exception: pass
                    pg.wait_for_timeout(150)
                pg.click('.tabbar button[data-tab]:first-child'); pg.wait_for_timeout(400)
                pg.evaluate('() => window.scrollTo(0, 0)'); pg.locator('#tcFab').click()
                pg.wait_for_function("() => window.TCApp && document.querySelector('#tcOv.on') && !document.querySelector('#tcOv .tcld')", timeout=120000)
                pg.wait_for_timeout(2500)
                pg.evaluate("() => { const [HO, BR] = TCCare._hb; BR.poops = []; BR.poopReq = false; BR.poopT = null; }")
                tr = pg.evaluate('() => TCApp.test.trash()'); pg.wait_for_timeout(2200)
                check(tr in ('ok', 'have') and pg.evaluate('() => (TCCare._hb[1].trash || []).length') >= 3, f'ゴミが 散らばる（{tr}）')
                ph = pg.evaluate(GO); pg.wait_for_timeout(500)
                check(ph == 'clean' and pg.evaluate('() => !!(TCCare._hb[1].props || []).length'), f'おそうじを 始める（3D の ほうき・ちりとり：{ph}）')
                n = pg.evaluate('() => TCCare.S.clean.tg.length'); items = 0; ok_all = True; got = []; fold = None
                EXP = "() => { const C = TCCare.S.clean; return C ? C.tg.filter(T => T.done).reduce((a, T) => a + (T.poop ? 1 : (T.o.items ? T.o.items.length : 0)), 0) : -1; }"      # 入った 山の 絵の 数（1回で 2つ 入る ことも ある）
                for i in range(n):
                    r = pg.evaluate(SWEEP, i)
                    if r == 'skip' or not r: continue
                    pg.wait_for_timeout(380)
                    items = pg.evaluate(EXP); loc = pg.evaluate(LOCAL) or []
                    got.append((r['done'], r['ground'], len(loc), items))
                    nit = items
                    inside = all(-0.86 <= x <= -0.02 and abs(z) <= 0.47 and 0.075 + 0.055 * x - 0.005 <= y <= 0.25 for x, y, z, pp in loc)
                    ok_all = ok_all and r['done'] and not r['ground'] and len(loc) == items and inside
                    if i == 0:
                        check(r['done'] and not r['ground'] and len(loc) == nit and inside, f'1つ目：入った とき 地面の 絵は すぐ 消える・ちりとりの 床の 上（形の 座標で 奥 −0.85〜口 0・横 ±0.45・床より 上）に {len(loc)}こ（{[[round(v, 2) for v in q[:3]] for q in loc[:3]]}）')
                    if pg.evaluate('() => !TCCare.S.clean || TCCare.S.clean.end != null'):
                        fold = pg.evaluate("() => { const C = TCCare.S.clean; return C ? { end: C.end != null, n: (TCCare._hb[1].inpan || []).length } : null; }"); break
                check(ok_all and items > 0, f'ぜんぶ 床の 上に のこる（入った 数だけ ふえる：{got}）')
                check(fold is not None and fold['end'] and fold['n'] == items, f'おしまいの 合図の あと（たたむ 前）も 中に のこる（{fold}）')
                pg.wait_for_timeout(2600)
                check(pg.evaluate('() => !TCCare._hb[1].inpan && !(TCCare._hb[1].trash || []).length'), 'たたんだ あとは 何も のこらない（地面にも ちりとりの 中にも）')
                check(not errs, f'エラー なし {errs[:2]}')
                b.close()
        finally:
            srv.terminate()

if 'shoot' in PARTS:
    print('■ ② 射的：銃口の 火花')
    AS = os.path.join(W, 'ios', 'tc_assets')
    if not os.path.exists(os.path.join(AS, 'tc_sh_bg.webp')):
        print('※ 射的抽選の 絵（ios/tc_assets の tc_sh_*）が ないので しない')
    else:
        APPD = os.path.join(W, 'srv_v281s'); shutil.rmtree(APPD, ignore_errors=True)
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
  const tick = n => page.evaluate(n => { for (let i = 0; i < n; i++) TCShoot._t.tick(1 / 60); return true; }, n);
  // 前の 画面（cvF）の 明るい オレンジ・黄色の 点の 数（火花）と 白く 熱い 点
  const hot = () => page.evaluate(() => { const c = document.querySelector('#st canvas.tcshf'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let o = 0, w = 0;
    for (let i = 0; i < d.length; i += 16) { const r = d[i], g = d[i + 1], b = d[i + 2], a = d[i + 3]; if (a > 60 && r > 200 && g > 90 && b < 150 && r - b > 90) o++; if (a > 120 && r > 245 && g > 235 && b > 200) w++; } return [o, w]; });
  await tick(30); await page.evaluate(() => TCShoot.tap('start')); await tick(90);
  out.base = await hot();
  out.fired = await page.evaluate(() => { TCShoot.aim(420, 640); return TCShoot.tap('fire'); });
  await tick(1); out.f1 = await hot(); await page.screenshot({ path: path.join(W, 'srv_v281s', 'flash1.png') });
  await tick(4); out.f5 = await hot();
  out.em = await page.evaluate(() => { const S = TCShoot.state, sh = S.fxShot; return sh ? { em: sh.em.length, fv: sh.fv, sparks: S.sparks.length, st: S.sparks.every(s => s.st && s.st.length === 4) } : null; });
  await tick(50); out.f55 = await hot();
  // 動きを へらす 設定：ほのお・火の粉は 出さない
  await page.evaluate(() => { window.TengelFx = Object.assign(window.TengelFx || {}, { calm: () => true }); });
  await tick(30); out.calm0 = await hot(); await page.evaluate(() => { TCShoot.aim(560, 600); TCShoot.tap('fire'); }); await tick(1); out.calm1 = await hot();
  out.errs = errs.slice(0, 3);
  console.log(JSON.stringify(out));
  await browser.close();
})();
"""
        jsp = os.path.join(W, 'srv_v281s', 'flash_test.js'); open(jsp, 'w', encoding='utf8').write(JS)
        r = subprocess.run(['node', jsp, W, APPD], capture_output=True, text=True, timeout=600)
        try:
            out = __import__('json').loads(r.stdout.strip().splitlines()[-1])
        except Exception:
            out = None; print(r.stdout[-500:], r.stderr[-500:])
        check(bool(out) and out['loaded'] is True and out['fired'] is True, f'絵が 読めて 撃てる（{out and {k: out[k] for k in ("loaded", "fired")}}）')
        if out:
            o0, o1, o5, o55 = out['base'][0], out['f1'][0], out['f5'][0], out['f55'][0]
            check(o1 > o0 + 400 and out['f1'][1] > 20, f'撃った 1コマ目：銃口に オレンジ・黄色の ほのお と 白く 熱い 芯（オレンジ {o0} → {o1}・白 {out["f1"][1]}）')
            check(out['em'] and out['em']['em'] == 41 and out['em']['sparks'] == 7 and out['em']['st'], f'火の粉 41こ・当たる 所 7つぶ（はじける すじ 4本ずつ）を 撃った ときに 決める（{out["em"]}）')
            check(o5 < o1 * 0.5, f'5コマ目には ほのおは 消えて 火の粉 だけ（{o1} → {o5}）')
            check(o55 <= o0 + 30, f'約0.9秒で ぜんぶ 消える（{o55}）')
            check(out['calm1'][0] <= out['calm0'][0] + 30, f'動きを へらす 設定：ほのお・火の粉は 出さない（{out["calm0"][0]} → {out["calm1"][0]}）')
            check(not out['errs'], f'エラー なし {out["errs"]}')

print()
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
sys.exit(1 if fails else 0)
