# App Storeの製品ページのスクリーンショット 第8版（2026/12/17：今の アプリの 本物の 画面・今の 値段で 作り直した）
#   1) 画面を 撮る（本物の パッケージ）：/tmp/cbp/ci_tools/caps8.py（手元の 道具：Resources を 写して 開く・鍵が 入る ので 使い終わったら 消す）→ <写真の フォルダ>/<名前>.png・meta.json
#   2) python3 store_shots8.py <写真の フォルダ> <出力フォルダ>  → <出力>/iphone_6.9/01.png … 10.png（1320×2868・RGB）
#   写真には まさちゃんの 絵（テーマ・トレセン・丸い ボタン）が 写る → 写真も できた 画像も リポジトリに 入れない（/tmp で 作って 渡す）
#   iPhone 専用の アプリ なので iPad の スクショは いらない（App Store Connect に 欄が 出ない）
import json, os, shutil, subprocess, sys, time
from PIL import Image
from playwright.sync_api import sync_playwright
CM = os.path.dirname(os.path.abspath(__file__))
CAP = os.path.abspath(sys.argv[1]); OUT = os.path.abspath(sys.argv[2])
WEB = os.path.join(OUT, '_web'); PORT = 8806
shutil.rmtree(WEB, ignore_errors=True); os.makedirs(WEB)
for n in ('store_shots8.html', 'assets', 'fonts'):
    os.symlink(os.path.join(CM, n), os.path.join(WEB, n))
os.symlink(CAP, os.path.join(WEB, 'shots8'))
meta = json.load(open(os.path.join(CAP, 'meta.json'), encoding='utf-8'))
NS = [int(x) for x in os.environ['ONLY'].split(',')] if os.environ.get('ONLY') else list(range(1, 11))
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--bind', '127.0.0.1', '--directory', WEB], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.8)
errs = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        os.makedirs(os.path.join(OUT, 'iphone_6.9'), exist_ok=True)
        for n in NS:
            pg = b.new_page(viewport={'width': 440, 'height': 956}, device_scale_factor=3)
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.add_init_script('window.__META = ' + json.dumps(meta) + '; window.__SHOTS = "shots8"; window.__SHOT = ' + json.dumps({'dev': 'phone', 'n': n}) + ';')
            pg.goto(f'http://127.0.0.1:{PORT}/store_shots8.html')
            pg.evaluate('window.__ready'); pg.wait_for_timeout(400)
            raw = os.path.join(OUT, 'iphone_6.9', f'_{n:02d}.png')
            pg.screenshot(path=raw)
            im = Image.open(raw).convert('RGB'); os.remove(raw)
            assert im.size == (1320, 2868), (n, im.size)
            im.save(os.path.join(OUT, 'iphone_6.9', f'{n:02d}.png'))
            pg.close()
        b.close()
finally:
    srv.terminate()
    shutil.rmtree(WEB, ignore_errors=True)
print('done', len(NS), 'errors', errs[:3])
