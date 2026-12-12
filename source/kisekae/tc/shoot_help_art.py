"""射的抽選の 説明（「！」）と ウルトラパックの 購入画面に 出す 画面の 写真（第4.284版）。
     python3 kisekae/tc/shoot_help_art.py [TARGET=app の フォルダ]   （なしで その場で 作る：node build.js → build_pwa.py）
   まさちゃん 2026/12/13 07:27「ウルトラパックの案内、全然購買意欲がそそられない。画像とか付けて…」「びっくりマークの説明に射的抽選の説明も画像付きで作成して！」
   射的抽選（tc/tc_shoot.js）を test_v280_shoot.js と 同じ 舞台（390×614・2倍）で 動かし、時計を 止めて 決まった 場面を 撮る（乱数も 決まった 数）。
   できる もの（ios/tc_assets/：リポジトリに 入れない。まさちゃんの 絵が 写って いる）
     tc_sh_help1.webp（① ねらう）・tc_sh_help2.webp（② 撃つ！：銃口の ほのお・お皿が 割れる）・tc_sh_help3.webp（③ 当たりがたまる：保留の 丸）… 360×567
     tc_sh_promo.webp（購入画面の いちばん 上：撃った 瞬間を 上 40px から 780×860 で 切って 520×573）
   アプリは 絵が ない ときは 写真の 段ごと 消す（pt_note.js の data-miss="ss"・points_ui.js の 購入画面）"""
import os
import shutil
import subprocess
import sys
import tempfile

K = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(os.path.dirname(K))
OUT = os.environ.get('TC_ASSETS') or os.path.join(SRC, 'ios', 'tc_assets')
PW = '/opt/npm-tools/node_modules/playwright'

JS = r"""
const path = require('path'), fs = require('fs');
const pw = require(process.env.PW);
const W = process.env.SRC, APP = process.argv[2], OUT = process.argv[3], AS = process.env.TCA;
const src = fs.readFileSync(path.join(W, 'test_v280_shoot.js'), 'utf8'); const PAGE = eval('`' + src.split('const PAGE = `')[1].split('`;\n')[0] + '`');
const TYPES = { '.html': 'text/html; charset=utf-8', '.webp': 'image/webp', '.json': 'application/json', '.js': 'text/javascript', '.m4a': 'audio/mp4' };
(async () => {
  const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: 390, height: 614 }, deviceScaleFactor: 2 })).newPage();
  await page.route('https://t.local/**', async route => { const n = decodeURIComponent(new URL(route.request().url()).pathname.slice(1));
    if (n === '' || n === 'index.html') return route.fulfill({ status: 200, body: PAGE, headers: { 'content-type': TYPES['.html'] } });
    for (const d of [APP, AS]) { const p = path.join(d, n); if (fs.existsSync(p)) return route.fulfill({ status: 200, body: fs.readFileSync(p), headers: { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' } }); }
    return route.fulfill({ status: 404, body: '' }); });
  await page.goto('https://t.local/'); await page.evaluate(() => go(false));
  await page.evaluate(() => { TCShoot._t.manual = true; let s = 11; TCShoot._t.rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; });
  const tick = n => page.evaluate(n => { for (let i = 0; i < n; i++) TCShoot._t.tick(1 / 60); return TCShoot.info(); }, n);
  await tick(30);
  await page.evaluate(() => TCShoot.tap('start')); await tick(70);
  await page.evaluate(() => { Q.next = [2, 4, 1, 6, 3]; });
  let pl = [];      // ねらう：お皿が 空の まん中 あたりに 来るまで まつ
  for (let k = 0; k < 200; k++) { pl = await page.evaluate(() => TCShoot.plates()); if (pl.length && pl[0][1] < 900 && pl[0][1] > 450 && pl[0][0] > 300 && pl[0][0] < 760) break; await tick(3); }
  await page.evaluate(([x, y]) => TCShoot.aim(x, y), pl[0]); await tick(1);
  await page.screenshot({ path: path.join(OUT, 's_aim.png') });
  pl = await page.evaluate(() => TCShoot.plates());      // 撃つ（銃口の ほのお・お皿が われる）：撃って 2コマ目
  await page.evaluate(([x, y]) => { TCShoot.aim(x, y); TCShoot.tap('fire'); }, pl[0]);
  await tick(2); await page.screenshot({ path: path.join(OUT, 's_hit2.png') }); await tick(6);      // 撃って 8コマまで 進めて から 次へ（同じ 場面に なる）
  for (let k = 0; k < 400; k++) {      // 当たり：保留の 丸に 馬バレ
    const st = await page.evaluate(() => TCShoot.info());
    if (st.holds.length >= 4) break;
    pl = await page.evaluate(() => TCShoot.plates());
    if (pl.length) await page.evaluate(([x, y]) => { TCShoot.aim(x, y); TCShoot.tap('fire'); }, pl[0]);
    await tick(20);
  }
  await tick(90);
  await page.screenshot({ path: path.join(OUT, 's_hold.png') });
  await browser.close();
})();
"""


def files():
    return ['tc_sh_help1.webp', 'tc_sh_help2.webp', 'tc_sh_help3.webp', 'tc_sh_promo.webp']


def main(app=None):
    from PIL import Image
    tmp = tempfile.mkdtemp(prefix='shoot_help_')
    try:
        if not app:
            subprocess.run(['node', 'build.js'], cwd=SRC, check=True, stdout=subprocess.DEVNULL)
            app = os.path.join(tmp, 'APP')
            env = dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, TARGET='app')
            subprocess.run(['python3', 'build_pwa.py', app], cwd=SRC, check=True, stdout=subprocess.DEVNULL, env=env)
        js = os.path.join(tmp, 'stills.js'); open(js, 'w', encoding='utf-8').write(JS)
        shots = os.path.join(tmp, 'shots'); os.makedirs(shots)
        subprocess.run(['node', js, os.path.abspath(app), shots], check=True, env=dict(os.environ, PW=PW, SRC=SRC, TCA=OUT))
        os.makedirs(OUT, exist_ok=True)
        for i, n in enumerate(('s_aim', 's_hit2', 's_hold'), 1):
            im = Image.open(os.path.join(shots, n + '.png')).convert('RGB')
            im.resize((360, 567), Image.LANCZOS).save(os.path.join(OUT, f'tc_sh_help{i}.webp'), 'WEBP', quality=80, method=6)
        im = Image.open(os.path.join(shots, 's_hit2.png')).convert('RGB')
        im.crop((0, 40, 780, 900)).resize((520, 573), Image.LANCZOS).save(os.path.join(OUT, 'tc_sh_promo.webp'), 'WEBP', quality=82, method=6)
        for f in files(): print(f, os.path.getsize(os.path.join(OUT, f)))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else None)
