// 第4.280版：射的抽選（tc/tc_shoot.js）を トレーニングセンターの 外で ためす（にせの api：トークン・くじ・わたす）。
//   node test_v280_shoot.js <TARGET=app で 作った フォルダ>   （絵は ios/tc_assets の tc_sh_*：kisekae/tc/shoot_assets.py。ない ときは しない）
const path = require('path'), fs = require('fs');
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/npm-tools/node_modules/playwright'); }
const W = __dirname, APP = process.argv[2], AS = path.join(W, 'ios', 'tc_assets'), OUT = path.join(W, 'srv_v280', 'chk');
if (!fs.existsSync(path.join(AS, 'tc_sh_bg.webp'))) { console.log('※ 射的抽選の 絵（ios/tc_assets の tc_sh_*）が ないので しない'); console.log('結果： OK'); process.exit(0); }
fs.mkdirSync(OUT, { recursive: true });
let fails = 0; const ok = (c, m) => { console.log((c ? '  ✅ ' : '  ❌ ') + m); if (!c) fails++; };
const PAGE = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#222}#st{position:relative;width:390px;height:614px;overflow:hidden}#st canvas{position:absolute;inset:0;width:100%;height:100%}</style></head><body>
<div id="st"><canvas class="tco" width="1170" height="1843"></canvas><canvas class="tcfx" width="1170" height="1843" style="pointer-events:none"></canvas></div>
<script>window.__TEST = true;</script><script src="tc_bundle.js"></script><script>
window.L = { se: [], shown: [], help: 0, quiet: [] }; window.Q = { stock: 25, left: 99, holds: [], next: [], n: 0 };
const ZS = [null, { k: 'pt', v: 100 }, { k: 'rt', tier: 'normal', a: 800, b: 1600, win: 1 }, { k: 'rt', tier: 'maboroshi', a: 1600, b: 3200, win: 0 }, { k: 'rt', tier: 'kamisama', a: 3200, b: 6400, win: 1 }, { k: 'zn', n: 2 }, { k: 'tk', n: 1 }, { k: 'gk' }];
window.API = { stock: () => Q.stock, left: () => Q.left, high: () => 0, holds: () => Q.holds.map(z => JSON.parse(JSON.stringify(z))), se: n => L.se.push(n), quiet: on => L.quiet.push(on), help: () => { L.help++; },
  drop() { if (Q.stock < 1 || Q.left < 1) return { ok: false }; Q.stock--; const c = Q.next.length ? Q.next.shift() : 0; if (!c) return { ok: true, z: null, c: 0 };
    const z = Object.assign(JSON.parse(JSON.stringify(ZS[c])), { id: 'z' + (++Q.n), c }); Q.holds.push(JSON.parse(JSON.stringify(z))); return { ok: true, z, c }; },
  async show(z) { L.shown.push(z.k); Q.holds = Q.holds.filter(q => q.id !== z.id); await new Promise(r => setTimeout(r, 80)); return z.k === 'pt' ? z.v : z.k === 'tk' ? 0 : 1000; } };
window.go = async (resume) => { const ok = await TCShoot.load(); window.R = null; TCShoot.open(document.getElementById('st'), API, { resume: !!resume }).then(r => { window.R = r; }); return ok; };
</script></body></html>`;
const TYPES = { '.html': 'text/html; charset=utf-8', '.webp': 'image/webp', '.json': 'application/json', '.js': 'text/javascript', '.m4a': 'audio/mp4' };
(async () => {
  const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: 390, height: 640 }, deviceScaleFactor: 2 })).newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.route('https://t.local/**', async route => {
    const n = decodeURIComponent(new URL(route.request().url()).pathname.slice(1));
    if (n === '' || n === 'index.html') return route.fulfill({ status: 200, body: PAGE, headers: { 'content-type': TYPES['.html'] } });
    for (const d of [APP, AS]) { const p = path.join(d, n); if (fs.existsSync(p)) return route.fulfill({ status: 200, body: fs.readFileSync(p), headers: { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' } }); }
    return route.fulfill({ status: 404, body: '' });
  });
  await page.goto('https://t.local/');
  console.log('■ 開く・はじめの 札');
  const loaded = await page.evaluate(() => go(false));
  ok(loaded === true, '絵と 3D の 形が 読めた（TCShoot.load）');
  await page.evaluate(() => { TCShoot._t.manual = true; let s = 7; TCShoot._t.rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; });
  const tick = (n, dt) => page.evaluate(([n, dt]) => { for (let i = 0; i < n; i++) TCShoot._t.tick(dt); return TCShoot.info(); }, [n, dt || 1 / 60]);
  let st = await tick(30);
  ok(st.phase === 'title' && st.gun === true, `はじめの 札（phase title）・3D の 鉄砲が 描ける ${JSON.stringify({ phase: st.phase, gun: st.gun })}`);
  await page.screenshot({ path: path.join(OUT, 'sh_title.png') });
  ok(await page.evaluate(() => TCShoot.tap('start')), '「はじめる」→ 撃つ 画面');
  st = await tick(60);
  ok(st.phase === 'play', '遊ぶ 画面（play）');
  console.log('■ ねらって 撃つ・当たると トークン −1・保留');
  await page.evaluate(() => { Q.next = [1, 0, 2, 6, 7]; });
  let fired = 0, used0 = await page.evaluate(() => Q.stock);
  for (let k = 0; k < 400; k++) {
    const pl = await page.evaluate(() => TCShoot.plates());
    if (pl.length) { await page.evaluate(([x, y]) => { TCShoot.aim(x, y); TCShoot.tap('fire'); }, pl[0]); fired++; }
    st = await tick(20);
    if (st.ended || st.phase !== 'play') break;
  }
  const q = await page.evaluate(() => ({ stock: Q.stock, holds: Q.holds.length }));
  ok(st.used === used0 && q.stock === 0, `お皿に 当たった 数 ＝ 使った トークン（保留が 5つ たまらない ので トークンが なくなる まで：${st.used}・のこり ${q.stock}）・撃った ${fired}回`);
  ok(st.holds.length === 4 && st.holds.map(h => h[0]).join() === '1,2,6,7', `当たりの 保留（青・緑・虹・激馬熱馬：はずれは 入らない）${JSON.stringify(st.holds)}`);
  const sev = await page.evaluate(() => L.se.slice());
  ok(sev.includes('sh_shot') && sev.includes('sh_break') && sev.includes('dp_umb1') && sev.includes('gk_pchun3') && sev.includes('dp_umb6'), `音（銃声・割れる・馬バレ・プチュン）${[...new Set(sev)].join(' ')}`);
  ok((await page.evaluate(() => L.quiet.slice())).join() === 'true,false', '激馬熱馬の プチュンの 間は フィールドの 音を 止めて もどす');
  await page.screenshot({ path: path.join(OUT, 'sh_play.png') });
  st = await tick(240);
  ok(st.phase === 'wait', `撃ち おわり → 「保留結果を見る」（phase ${st.phase}）`);
  console.log('    evaluate ok', await page.evaluate(() => 1));
  await page.screenshot({ path: path.join(OUT, 'sh_wait.png'), timeout: 15000 }).catch(e => console.log('    screenshot NG', e.message.split('\n')[0]));
  console.log('■ 保留結果を見る → 今回の 当たり');
  await page.evaluate(() => { Q.stock = 10; });      // トークンを 足して おく（「続けてやる」が 出る）
  ok(await page.evaluate(() => TCShoot.tap('see')), '「保留結果を見る」');
  for (let k = 0; k < 60; k++) { st = await tick(30); await page.waitForTimeout(30); if (st.phase === 'end') break; }
  const sh = await page.evaluate(() => L.shown.slice());
  ok(st.phase === 'end' && sh.join() === 'pt,rt,tk,gk', `当たりを 順に わたす（${sh.join()}）→ 今回の 当たり（${st.phase}）`);
  ok(st.more === true, `トークンが のこって いれば「続けてやる」（${st.more}）`);
  await page.screenshot({ path: path.join(OUT, 'sh_end.png') });
  ok(await page.evaluate(() => TCShoot.tap('more')), '「続けてやる」→ 次の 回');
  st = await tick(30);
  ok(st.phase === 'play' && st.holds.length === 0, '次の 回（保留は 空）');
  console.log('■ やめる・閉じる・前の 保留から');
  ok(await page.evaluate(() => TCShoot.tap('quit')), '「やめる」（まだ 当てて いない → 閉じる）');
  await page.waitForTimeout(50);
  let r = await page.evaluate(() => window.R);
  ok(r && r.used === 25 && !(await page.evaluate(() => TCShoot.isOpen())), `閉じた（この 開いた 間に 使った トークン ${r && r.used}）`);
  ok(await page.evaluate(() => document.querySelectorAll('#st canvas.tcshb,#st canvas.tcshg,#st canvas.tcshf').length) === 0, '閉じたら キャンバスを 外す');
  await page.evaluate(() => { Q.holds = [{ k: 'pt', v: 300, id: 'r1', c: 1 }, { k: 'zn', n: 1, id: 'r2', c: 5 }]; });
  await page.evaluate(() => go(true)); await page.evaluate(() => { TCShoot._t.manual = true; });
  st = await tick(45);
  ok(st.phase === 'wait' && st.holds.length === 2, `前の 保留から（${st.phase}・${st.holds.length}こ）`);
  ok(await page.evaluate(() => TCShoot.tap('see')), '「保留結果を見る」');
  for (let k = 0; k < 60; k++) { st = await tick(30); await page.waitForTimeout(30); if (st.phase === 'end') break; }
  ok(st.phase === 'end', '前の 保留を わたした');
  ok(await page.evaluate(() => TCShoot.tap('end')), '「終わり」');
  await page.waitForTimeout(50);
  r = await page.evaluate(() => window.R);
  ok(r && r.used === 0 && !r.aborted, `終わり（${JSON.stringify(r)}）`);
  ok(!errs.length, `エラー なし ${errs.slice(0, 3).join(' | ')}`);
  await browser.close();
  console.log(fails ? `結果： NG ${fails}` : '結果： OK'); process.exit(fails ? 1 : 0);
})();
