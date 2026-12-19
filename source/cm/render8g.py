# CM 第8弾 35秒版 第6版の 映像を 作る：cm8g.html の render(t) を 1コマずつ 撮って ffmpeg に 渡す（1080×1920・60fps・34.4秒）
#   画面の 写真（/tmp/cm8/cap）・撮った コマ（/tmp/cm8c/push・dropf・shootf・/tmp/cm8d/cb・fig・film）は まさちゃんの 絵が 入るので リポジトリに 入れない ・/tmp/cm8e/film（神様極的中の コマ）→ /tmp/cm8g/web に つないで 見せる
#   python3 render8g.py test 1.5 3.4 …  → /tmp/cm8g/frames/f_<t>.jpg（確かめ 用）
#   python3 render8g.py full            → 場面ごとに /tmp/cm8g/seg/sNN.mp4 → つないで /tmp/cm8g/video8g.mp4（音なし）
#   python3 render8g.py seg 3 5         → 場面 3 と 5 だけ 作り直して つなぎ直す
import base64, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
CM = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.dirname(CM)
WEB = '/tmp/cm8g/web'; OUT = '/tmp/cm8g'; PORT = 8819; FPS = 60
SCENES = [0, 2.4, 6.4, 7.6, 9.2, 10.8, 12.8, 14.8, 16.4, 19.2, 20.0, 21.3, 22.7, 26.0, 27.2, 32.0, 35.2]      # cm8g.html の SEG と 同じ
os.makedirs(WEB, exist_ok=True)
for name, to in (('cm8g.html', CM + '/cm8g.html'), ('fonts', CM + '/fonts'), ('assets', CM + '/assets'), ('ios', SRC + '/ios'), ('icons', SRC + '/icons'), ('cap', '/tmp/cm8/cap'),
                 ('film3', '/tmp/cm8d/film'), ('film4', '/tmp/cm8e/film'), ('push', '/tmp/cm8c/push'), ('dropf', '/tmp/cm8c/dropf'), ('shootf', '/tmp/cm8c/shootf'), ('cb3', '/tmp/cm8d/cb'), ('fig3', '/tmp/cm8d/fig')):
    p = os.path.join(WEB, name)
    if not os.path.lexists(p): os.symlink(to, p)
mode = sys.argv[1] if len(sys.argv) > 1 else 'test'
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--bind', '127.0.0.1', '--directory', WEB], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.8)
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': 540, 'height': 960}, device_scale_factor=2)
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.goto(f'http://127.0.0.1:{PORT}/cm8g.html')
        pg.evaluate('window.__ready')
        pg.wait_for_timeout(300)
        if errs:
            print('ERR', errs); sys.exit(1)
        cdp = pg.context.new_cdp_session(pg)

        def shot(q=92):
            d = cdp.send('Page.captureScreenshot', {'format': 'jpeg', 'quality': q, 'optimizeForSpeed': True, 'clip': {'x': 0, 'y': 0, 'width': 540, 'height': 960, 'scale': 2}})
            return base64.b64decode(d['data'])

        def seg(i):
            t0, t1 = SCENES[i], SCENES[i + 1]; n0, n1 = int(round(t0 * FPS)), int(round(t1 * FPS))
            os.makedirs(OUT + '/seg', exist_ok=True); tmp = f'{OUT}/seg/_s{i:02d}.mp4'; dst = f'{OUT}/seg/s{i:02d}.mp4'
            ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-',
                                   '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-maxrate', '10M', '-bufsize', '20M', '-pix_fmt', 'yuv420p', '-r', str(FPS),
                                   '-movflags', '+faststart', tmp], stdin=subprocess.PIPE)
            for k in range(n0, n1):
                pg.evaluate(f'render({k / FPS})')
                ff.stdin.write(shot())
            ff.stdin.close(); ff.wait()
            if ff.returncode == 0: os.replace(tmp, dst)
            print(f'  場面 {i}（{t0}〜{t1}秒・{n1 - n0}コマ）', 'ok' if ff.returncode == 0 else 'NG', flush=True)
            return ff.returncode == 0

        def join():
            lst = OUT + '/seg/list.txt'
            open(lst, 'w').write(''.join(f"file '{OUT}/seg/s{i:02d}.mp4'\n" for i in range(len(SCENES) - 1)))
            r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', '-movflags', '+faststart', OUT + '/_video8g.mp4'])
            if r.returncode == 0: os.replace(OUT + '/_video8g.mp4', OUT + '/video8g.mp4')
            print('つないだ', r.returncode)

        if mode == 'test':
            os.makedirs(OUT + '/frames', exist_ok=True)
            for a in sys.argv[2:]:
                pg.evaluate(f'render({float(a)})')
                open(f'{OUT}/frames/f_{a}.jpg', 'wb').write(shot(90))
            print('frames ok')
        else:
            t0 = time.time()
            idx = range(len(SCENES) - 1) if mode == 'full' else [int(x) for x in sys.argv[2:]]
            ok = all([seg(i) for i in idx])
            if ok: join()
            print(f'{time.time() - t0:.0f}秒')
        if errs: print('ERR', errs[:5])
        b.close()
finally:
    srv.terminate(); srv.wait()
