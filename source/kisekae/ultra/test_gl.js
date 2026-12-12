// ウルトラパックの 動く 壁紙（kisekae/ultra/gl/<id>.js）：アプリの 形で 動くか・見本と 同じ 絵か・片づけられるか
//   node kisekae/ultra/test_gl.js [作業場のフォルダ]   （絵は ios/ultra_assets：python3 kisekae/ultra/collect_assets.py）
const path = require('path'), fs = require('fs');
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/npm-tools/node_modules/playwright'); }
const K = __dirname, SRC = path.join(K, '..', '..'), AS = process.env.ULTRA_ASSETS || path.join(SRC, 'ios', 'ultra_assets');
const WORK = process.argv[2] || '/home/claude/work/pack';
const DEMOS = { gear: 'clock', farm: 'nemuri', eclipse: 'wings', tcb: 'sando', moon: 'tsuki', dawn: 'kumo' };
const HOOK = { clock: '__clk', nemuri: '__nemu', wings: '__wall', sando: '__sando', tsuki: '__tsuki', kumo: '__kumo' };
const TYPES = { '.html': 'text/html; charset=utf-8', '.webp': 'image/webp', '.json': 'application/json', '.js': 'text/javascript' };
let fails = 0;
const ok = (c, m) => { console.log((c ? '  ✅ ' : '  ❌ ') + m); if (!c) fails++; };
if (!fs.existsSync(AS)) { console.log('※ 絵（ios/ultra_assets）が ないので しない'); console.log('結果： OK'); process.exit(0); }
const PAGE = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#111}#box{position:relative;width:390px;height:160px;overflow:hidden}#box canvas{position:absolute;inset:0;width:100%;height:100%;display:block}</style></head>
<body><div id="box"></div><script src="mod.js"></script><script>
window.T = { ready: 0, lost: 0, fail: '' };
window.mount = (id, reduce) => { const ctl = { hold: false, reduce: !!reduce, onReady: () => { T.ready++; }, onLost: () => { T.lost++; }, fail: t => { T.fail = t; } }; window.CTL = ctl; window.I = KSGL[id](document.getElementById('box'), 'kg_' + id + '_', ctl); return true; };
</script></body></html>`;
const diff = async (page, a, b) => page.evaluate(async ([a, b]) => {
  const ld = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; });
  const [x, y] = await Promise.all([ld(a), ld(b)]);
  const W = 390, H = 160, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.drawImage(x, 0, 0, W, H); const p = g.getImageData(0, 0, W, H).data; g.drawImage(y, 0, 0, W, H); const q = g.getImageData(0, 0, W, H).data;
  let s = 0, n = 0; for (let i = 0; i < p.length; i += 4) { const d = Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]); s += d; if (d > 60) n++; }
  return { mean: s / (W * H * 3), big: n / (W * H) };
}, [a, b]);
(async () => {
  const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [id, folder] of Object.entries(DEMOS)) {
    console.log(`■ ${id}（見本 ${folder}）`);
    const page = await (await browser.newContext({ viewport: { width: 390, height: 300 }, deviceScaleFactor: 2 })).newPage();
    const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await page.route('https://fonts.googleapis.com/**', r => r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/css' } }));
    await page.route('https://fonts.gstatic.com/**', r => r.fulfill({ status: 404, body: '' }));
    const miss = [];
    await page.route('https://t.local/**', async route => {
      const u = new URL(route.request().url()), n = decodeURIComponent(u.pathname.slice(1));
      if (n === '' || n === 'index.html') return route.fulfill({ status: 200, body: PAGE, headers: { 'content-type': TYPES['.html'] } });
      if (n === 'mod.js') return route.fulfill({ status: 200, body: fs.readFileSync(path.join(K, 'gl', id + '.js')), headers: { 'content-type': TYPES['.js'] } });
      const p = path.join(AS, n);
      if (!fs.existsSync(p)) { miss.push(n); return route.fulfill({ status: 404, body: '' }); }
      return route.fulfill({ status: 200, body: fs.readFileSync(p), headers: { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' } });
    });
    await page.goto('https://t.local/', { waitUntil: 'load' });
    await page.evaluate(id => mount(id), id);
    await page.waitForFunction(() => T.ready > 0 || T.fail, null, { timeout: 60000 }).catch(() => { });
    const st = await page.evaluate(() => ({ ready: T.ready, fail: T.fail, run: I.api.info ? I.api.info().running : null, cv: document.querySelectorAll('#box canvas').length }));
    ok(st.ready === 1 && !st.fail, `読めた（onReady 1回・エラーなし）${JSON.stringify(st)}`);
    ok(!miss.length, `ファイルが そろって いる ${miss.join(' ')}`);
    // 止める（hold）→ 動かない・動かす → 動く
    await page.waitForTimeout(400);
    const f0 = await page.evaluate(() => I.api.info().frames);
    await page.evaluate(() => { CTL.hold = true; I.api.halt(); });
    await page.waitForTimeout(500);
    const f1 = await page.evaluate(() => I.api.info().frames); await page.waitForTimeout(500);
    const f2 = await page.evaluate(() => I.api.info().frames);
    ok(f0 > 3 && f1 === f2, `アプリから 止める（hold）と こまが 進まない（${f0}→${f1}→${f2}）`);
    await page.evaluate(() => { CTL.hold = false; I.kick(); }); await page.waitForTimeout(600);
    const f3 = await page.evaluate(() => I.api.info().frames);
    ok(f3 > f2 + 3, `動かすと また 進む（${f2}→${f3}）`);
    // 見本と 同じ 絵（同じ 時刻の 1こま）
    const tt = 3.7;
    await page.evaluate(() => { I.api.stop(); });
    const a = await page.evaluate(t => { const r = I.api.render.length >= 3 ? I.api.render(t, Date.UTC(2026, 11, 12, 3, 10, 20), true) : I.api.render(t, true); return r.url; }, tt);
    const dp = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })).newPage();
    await dp.route('https://fonts.googleapis.com/**', r => r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/css' } }));
    await dp.route('https://fonts.gstatic.com/**', r => r.fulfill({ status: 404, body: '' }));
    await dp.route('https://demo.local/**', async route => {
      const u = new URL(route.request().url()); const p = path.join(WORK, folder, 'site', u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname));
      if (!fs.existsSync(p)) return route.fulfill({ status: 404, body: '' });
      return route.fulfill({ status: 200, body: fs.readFileSync(p), headers: { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' } });
    });
    await dp.goto('https://demo.local/', { waitUntil: 'load' });
    const H = HOOK[folder];
    await dp.waitForFunction(h => window[h] && window[h].ready, H, { timeout: 60000 });
    await dp.evaluate(h => window[h].stop(), H);
    await dp.evaluate(h => { document.getElementById('stage').classList.add('app'); }, H);
    await dp.waitForTimeout(300);
    const b = await dp.evaluate(([h, t]) => { const r = window[h].render.length >= 3 ? window[h].render(t, Date.UTC(2026, 11, 12, 3, 10, 20), true) : window[h].render(t, true); return r.url; }, [H, tt]);
    const d = await diff(page, a, b);
    const wa = await page.evaluate(() => [I.api.info().w, I.api.info().h, I.api.info().q]), wb = await dp.evaluate(h => [window[h].info().w, window[h].info().h, window[h].info().q], H);
    console.log('    キャンバス', JSON.stringify(wa), '見本', JSON.stringify(wb));
    fs.writeFileSync(path.join(K, 'chk', `demo_${id}.jpg`), Buffer.from(b.split(',')[1], 'base64'));
    // 絵の 大きさ（キャンバスの 解像度）と 速さの 調整で 細かい 線が 少し ずれる（目で 見て 同じ）：平均 5・大きく ちがう 点 2% まで
    ok(d.mean < 5 && d.big < 0.02, `見本と 同じ 絵（${tt}秒・ちがい 平均 ${d.mean.toFixed(2)}・大きく ちがう 点 ${(d.big * 100).toFixed(2)}%）`);
    fs.mkdirSync(path.join(K, 'chk'), { recursive: true });
    fs.writeFileSync(path.join(K, 'chk', `gl_${id}.jpg`), Buffer.from(a.split(',')[1], 'base64'));
    await dp.close();
    // 片づけ
    const cl = await page.evaluate(() => { I.destroy(); return { cv: document.querySelectorAll('#box canvas').length, dead: CTL.dead }; });
    await page.waitForTimeout(300);
    ok(cl.cv === 0 && cl.dead === true, `片づけ（キャンバスを 外す）${JSON.stringify(cl)}`);
    // 控えめ（動きを へらす）でも 読める
    await page.evaluate(id => { T.ready = 0; mount(id, true); }, id);
    await page.waitForFunction(() => T.ready > 0 || T.fail, null, { timeout: 60000 }).catch(() => { });
    const rd = await page.evaluate(() => ({ ready: T.ready, fail: T.fail, reduce: I.api.info().reduce }));
    ok(rd.ready === 1 && rd.reduce === true, `控えめ（ctl.reduce）でも 読める・動きを へらす 形 ${JSON.stringify(rd)}`);
    await page.evaluate(() => I.destroy());
    ok(!errs.length, `エラー なし ${errs.slice(0, 3).join(' | ')}`);
    await page.close();
  }
  await browser.close();
  console.log(fails ? `結果： NG ${fails}` : '結果： OK');
  process.exit(fails ? 1 : 0);
})();
