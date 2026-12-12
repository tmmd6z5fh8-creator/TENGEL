// ウルトラパックの 壁紙の 止まった 絵（判定タブの 上の絵が 読めるまで・選ぶ 画面の 小さな 絵）を アプリと 同じ コード（gl/<id>.js）で 描く
//   node kisekae/ultra/shoot_stills.js   → ios/ultra_assets/src/still_<id>.png（1170×480）→ python3 kisekae/ultra/ultra_art.py
const path = require('path'), fs = require('fs');
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/npm-tools/node_modules/playwright'); }
const K = __dirname, SRC = path.join(K, '..', '..'), AS = process.env.ULTRA_ASSETS || path.join(SRC, 'ios', 'ultra_assets');
const T = { gear: 6.0, farm: 2.5, eclipse: 2.2, tcb: 3.0, moon: 3.4, dawn: 3.0 };        // 止める 時刻（見ばえの よい こま）
const CLOCK = Date.UTC(2026, 11, 12, 1, 10, 8);                                            // 歯車時計の 針（10時10分）
const PAGE = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#000}#box{position:relative;width:585px;height:240px;overflow:hidden}#box canvas{position:absolute;inset:0;width:100%;height:100%;display:block}</style></head>
<body><div id="box"></div><script src="mod.js"></script><script>window.T={ready:0};window.mount=id=>{window.I=KSGL[id](document.getElementById('box'),'kg_'+id+'_',{hold:false,onReady:()=>{T.ready++;}});};</script></body></html>`;
(async () => {
  fs.mkdirSync(path.join(AS, 'src'), { recursive: true });
  const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const id of Object.keys(T)) {
    const page = await (await browser.newContext({ viewport: { width: 600, height: 260 }, deviceScaleFactor: 2 })).newPage();
    await page.route('https://t.local/**', async route => {
      const n = decodeURIComponent(new URL(route.request().url()).pathname.slice(1));
      if (n === '' || n === 'index.html') return route.fulfill({ status: 200, body: PAGE, headers: { 'content-type': 'text/html' } });
      if (n === 'mod.js') return route.fulfill({ status: 200, body: fs.readFileSync(path.join(K, 'gl', id + '.js')), headers: { 'content-type': 'text/javascript' } });
      const p = path.join(AS, n); if (!fs.existsSync(p)) return route.fulfill({ status: 404, body: '' });
      return route.fulfill({ status: 200, body: fs.readFileSync(p), headers: { 'content-type': n.endsWith('.json') ? 'application/json' : 'image/webp' } });
    });
    await page.goto('https://t.local/'); await page.evaluate(id => mount(id), id);
    await page.waitForFunction(() => T.ready > 0, null, { timeout: 60000 });
    const url = await page.evaluate(([t, c]) => { I.api.stop(); if (I.api.render.length >= 3) I.api.render(t, c, false); else I.api.render(t, false); return I.canvas.toDataURL('image/png'); }, [T[id], CLOCK]);
    const wh = await page.evaluate(() => [I.canvas.width, I.canvas.height]);
    fs.writeFileSync(path.join(AS, 'src', `still_${id}.png`), Buffer.from(url.split(',')[1], 'base64'));
    console.log(id, wh.join('x'));
    await page.close();
  }
  await browser.close();
})();
