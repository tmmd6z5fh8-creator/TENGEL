# App Storeの製品ページのスクリーンショット 第9版（2026/12/19：CM 第6版の 順番・アイコンの 色・アプリの 本物の 画面）
#   python3 shots9.py <出力フォルダ>  → <出力>/iphone_6.9/01.png … 10.png（1320×2868・RGB）
#   中身の 写真：/tmp/cm8/cap（アプリの 画面）・/tmp/cm8e/film（神様極的中の コマ）・/tmp/cm8d/fig（フィギュアの 棚）・/tmp/cm8c/push（お世話）・/tmp/cm8d/cb（カードバトル）
#   写真には まさちゃんの 絵が 写る → 写真も できた 画像も リポジトリに 入れない（/tmp で 作って 渡す）
#   iPhone 専用の アプリ なので iPad の スクショは いらない
import os, shutil, subprocess, sys, time
from PIL import Image
from playwright.sync_api import sync_playwright
CM = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(sys.argv[1]); WEB = os.path.join(OUT, '_web'); PORT = 8822
shutil.rmtree(WEB, ignore_errors=True); os.makedirs(WEB)
for n, to in (('shots9.html', CM + '/shots9.html'), ('fonts', CM + '/fonts'), ('cap', '/tmp/cm8/cap'), ('film4', '/tmp/cm8e/film'), ('fig3', '/tmp/cm8d/fig'),
              ('push', '/tmp/cm8c/push'), ('cb3', '/tmp/cm8d/cb')):
    os.symlink(to, os.path.join(WEB, n))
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
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
            pg.add_init_script('window.__SHOT = {"n": %d};' % n)
            pg.goto(f'http://127.0.0.1:{PORT}/shots9.html')
            pg.evaluate('window.__ready'); pg.wait_for_timeout(300)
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
