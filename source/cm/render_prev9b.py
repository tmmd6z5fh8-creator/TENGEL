# App Store の プレビュー 2本目（レースの読み取り方・アプリの 画面だけ）の 映像を 作る：prev9b.html の render(t) を 1コマずつ 撮って ffmpeg に 渡す（886×1920・30コマ/秒・第2版は 25.92秒）
#   画面の 写真（/tmp/prev9b/cap2：prev9b_cap.py）・音（bgm_prev9b.py → /tmp/prev9b/prev9b_audio2.wav）・カットイン（/tmp/prev9b/cutin・cutin_red・cutin_red_s）・的中の 動画の コマ（/tmp/prev9b/film）・サイトの 結果（/tmp/prev9b/site）は リポジトリに 入れない → /tmp/prev9b/web に つないで 見せる
#   python3 render9.py test 1.5 3.4 …   → /tmp/prev9b/frames/f_<t>.jpg（確かめ 用）
#   python3 render9.py full             → 場面ごとに /tmp/prev9b/seg/sNN.mp4 → つないで /tmp/prev9b/video_prev9b.mp4（音なし）
#   python3 render9.py seg 3 5          → 場面 3 と 5 だけ 作り直して つなぎ直す
import base64, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
CM = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.dirname(CM)
WEB = '/tmp/prev9b/web'; OUT = '/tmp/prev9b'; PORT = 8821; FPS = 30      # App Store の プレビュー 2本目：30コマ
SCENES = [0, 2.4, 6.72, 9.6, 11.52, 15.36, 21.12, 22.84, 25.92]      # プレビューの 時刻（prev9b.html の PSEG・PEND）：STEP1・2・3・4〈券種〉・5・6・神様極的中・おわり
os.makedirs(WEB, exist_ok=True)
for name, to in (('prev9b.html', CM + '/prev9b.html'), ('fonts', CM + '/fonts'), ('assets', CM + '/assets'), ('cap', '/tmp/cm9/cap'), ('cap2', '/tmp/prev9b/cap2'), ('site', '/tmp/cm9/site'), ('cutin', '/tmp/cm9/cutin'), ('cutin_red', '/tmp/cm9/cutin_red'), ('cutin_red_s', '/tmp/cm9/cutin_red_s'), ('film', '/tmp/cm9/film'), ('icons', SRC + '/icons'), ('cap8', '/tmp/cm8/cap')):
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
        pg.goto(f'http://127.0.0.1:{PORT}/prev9b.html')
        pg.evaluate('window.__ready')
        pg.wait_for_timeout(300)
        if errs:
            print('ERR', errs); sys.exit(1)
        cdp = pg.context.new_cdp_session(pg)

        def shot(q=92):
            d = cdp.send('Page.captureScreenshot', {'format': 'jpeg', 'quality': q, 'optimizeForSpeed': True, 'clip': {'x': 48.5, 'y': 0, 'width': 443, 'height': 960, 'scale': 2}})
            return base64.b64decode(d['data'])

        def seg(i):
            t0, t1 = SCENES[i], SCENES[i + 1]; n0, n1 = int(round(t0 * FPS)), int(round(t1 * FPS))
            os.makedirs(OUT + '/seg', exist_ok=True); tmp = f'{OUT}/seg/_s{i:02d}.mp4'; dst = f'{OUT}/seg/s{i:02d}.mp4'
            ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-',
                                   '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-maxrate', '10M', '-bufsize', '20M', '-pix_fmt', 'yuv420p', '-r', str(FPS),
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
            r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', '-movflags', '+faststart', OUT + '/_video_prev9b.mp4'])
            if r.returncode == 0: os.replace(OUT + '/_video_prev9b.mp4', OUT + '/video_prev9b.mp4')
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
