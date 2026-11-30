# 的中ボタン（App Store版 第3弾）の光の点めつ（16.6）：画面を 60コマ/秒の絵にして kisekae/flash_px.py で数える（1秒に4回以上光る点が画面の10%をこえる1秒がないこと）
#   python3 test_fx_flash.py [hit,big,fz,miss,sd,sgd,gk,film]   （時間がかかるので、ふだんのテストとは別に動かす。コマは t5/fx_frames/<種類>/ に残す）
#   第4.250版（まさちゃん 2026/11/29 21:00「極ど的中の演出のプチュンの前消せる？」・21:02「超神様的中と神様極的中の最初に激馬熱馬のプチュン入れて！」）：
#     sd：入り（ノーマルど的中の 動画の コマ → 真っ黒）は なし ＝ 押した 瞬間に 極ど的中の 幕（プチュン → 動画）。ノーマルど的中の 動画は アプリに ない（film でも 数えない）
#     sgd・gk：押した 瞬間に 激馬熱馬の プチュン（キャンバス）→ 1.67秒（PK.DARK）で 黒い 幕が 0.12秒で 消えて 動画。プチュンの コマは TengelFx.pkFrame で PUSH の 上に 描いて 写す。
#       そのあと 幕（go）を 動画の 時刻から（神様極的中は 0.5秒＝PK.LEAD.gk の 所から：動画の はじめの 真っ暗は プチュンの 下）写す（幕の 背景に その 時刻の 動画の コマ・上に 消えて いく 黒）
#   第4.165版（まさちゃん 2026/11/13 11:52「あと、ノーマル的中の演出消して！」）：ノーマルど的中 nd の 演出は なくした（その 条件は 極ど的中 sd）。nd を 書いても 数えない（お知らせ だけ）。
#     ノーマルど的中の 動画（nd_film）は 極ど的中の 入り（はじめの 5.34秒）に 使う ので アプリに 残る → film では 今までどおり 数える
#   第4.86版：隠れど的中（hidden）・超プレミアムど的中（zp）・神様的中（gd）は アプリから 消した（押したあとの 形が ない）
#   第4.162版：プレミアムど的中（pc）・超プレミアム神様的中（昇格の 動画 spg_up）も アプリから 消した。film の 動画は kisekae/build_fx.py の FILMS（超神様は 新しい 動画 sgd_film2.mp4）
#   動きは CSS のアニメーションだけなので、Web Animations API で全部止めて 1/60秒ずつ進めながら写す（見本と同じ秒で数えられる）。
#   PUSHの画面を1秒 → タップ → 押したあと（的中 2.5秒・デカ 2.5秒・ハズレ 1.5秒・ど的中／隠れど的中 9.5秒）
#   第5弾（16.3）：プレミアムど的中 pc 13.1秒・超プレミアムど的中 zp 12.6秒・神様的中 gd 10.4秒（CSS と SVG：同じ やり方）。第4.66版：ど的中・紫電 sd
#   第4.70版：紫電の ② は 動画（sd_film.mp4）→ ③ は CSS。第4.71版：紫電は 押した 瞬間の プチュン（CSS）→ はじめから おわりまで 動画 → ボード（CSS）。
#     sd は 動画が 動いた 形（go）で、幕（.ov.sd）の 背景に その 時刻の 動画の コマ（60コマ/秒）を 入れて プチュン・ボードと いっしょに 写して 数える（動画が 手元に ある とき）
#   第4.77版：ノーマルど的中 nd（押すと 1秒 真っ暗 → はじめから おわりまで 動画 nd_film.mp4（10.5秒）→ ボード 10.05秒）：sd と 同じ やり方で 数える
#   第4.77版：極ど的中（紫電 sd）は ノーマルど的中の 動画から 入る → 5.34秒（白い 光に つつまれた 瞬間）で すぐ 極ど的中（プチュン → 動画）。
#     sd は 押した あと まず ノーマルど的中の 動画の コマ（5.34秒ぶん）を ならべて から、極ど的中の 幕を 写す（SD_UP の BLACK が あれば 真っ黒の コマも）
#     nd：第4.79版 押した 画面（.ndt：PUSH の 画面とは 別・押された PUSH が へこんで 光って はじける・火花 → 暗く → 1.05秒で 消える）も CSS なので いっしょに 進める
#   第4.117版：神様極的中 gk（虹色の PUSH → 押した 画面（.ndt）→ はじめから おわりまで 動画 gk_film.mp4（12.03秒）→ ボード 12.0秒）：nd と 同じ やり方で 数える
#     第4.215版：動画は gk_film3.mp4（顔・かけら・寄りを 直した 第15稿：13.77秒）→ ボード 13.73秒
#     第4.216版：動画は gk_film4.mp4（はじめの 顔を 3D から・寄りを 1つ 0.6秒：第16稿 12.97秒）→ ボード 12.93秒
#     第4.251版：動画は gk_film5.mp4（寄りを 1つ 0.5秒：第17稿 12.57秒）→ ボード 12.53秒・はじめの プチュンは 0.55秒（PK.END.gk）
#   film＝アプリに 入る 動画（超神様 sgd_film2.mp4・紫電 sd_film3.mp4・ノーマルど的中 nd_film3.mp4〈第4.163版：馬と 字は まさちゃんの 3D・第4.164版：字を 明るく〉・神様極的中 gk_film.mp4）を ffmpeg で 60コマ/秒の 絵に して 数える（手元の ios/fx_assets/ に ある とき）
#   第4.163版：sd・nd・gk の 幕の うしろに しく 動画も build_fx.py の FILMS の 名前（前は sd_film.mp4 などと 決め打ち）
import os, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
SRV = os.path.join(W, 'srv_fx'); PORT = 8796
OUT = os.path.join(W, 't5', 'fx_frames')
KINDS = (sys.argv[1].split(',') if len(sys.argv) > 1 else ['hit', 'big', 'fz', 'miss'])
AFTER = dict(hit=2.5, big=2.5, miss=1.5, fz=9.5, sd=11.5, gk=14.2, sgd=13.5)      # 第4.250版：超神様的中（ボード 12.93秒まで）も      # 第4.216版：神様極的中は 12.97秒（ボード 12.93秒）＝ボードが 出おわる まで（第4.215版 13.77秒・15.0／前は 12.03秒・13.2）   # 第4.66版：ど的中・紫電（第4.71版：プチュン → 動画 10.5秒 → ボード 10.05秒）
SDBG = "([u, c]) => new Promise(ok => { const im = new Image(); im.onload = im.onerror = () => { const o = document.querySelector('#fxOv .ov.' + c); if (o) o.style.background = '#000 url(' + u + ') center / cover no-repeat'; requestAnimationFrame(() => ok(1)); }; im.src = u; })"
from assets_dir import adir
FX_DIR = adir('fx_assets')   # 第4.146版：アプリに 入れる フォルダ（軽い 版 ios/lite/… が あれば そちら：assets_dir.py）
sys.path.insert(0, os.path.join(W, 'kisekae'))
from build_fx import FILMS as FX_FILMS                                                # 動画の ファイル名（第4.162版：超神様は sgd_film2.mp4）
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read()
assert "window.__NATIVE = location.protocol === 'tengel:';" in html
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
if os.path.isdir(FX_DIR):   # ネオンの線画・プレミアムと 神様の 絵（手元で作ったもの。なければ 絵なしで数える）
    for f in os.listdir(FX_DIR):
        if f.endswith('.webp'): shutil.copy(os.path.join(FX_DIR, f), os.path.join(SRV, 'APP', f))
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
SPEC = {'r': 9, 'n': 12, 'ranks': {'6': 1, '2': 2, '10': 3, '4': 5, '7': 4, '11': 11, '1': 9, '3': 8, '5': 7, '9': 6, '8': 12, '12': 10},
        'rows': [{'t': '3連単', 'state': '的中', 'hits': [[11, 6, 2]], 'n': 18}, {'t': '馬単', 'state': '的中', 'hits': [[11, 6]], 'n': 9}, {'t': 'ワイド', 'state': '不的中', 'hits': [], 'n': 9}]}
STEP = """(t) => { const ov = document.getElementById('fxOv'); if (!ov) return -1; const as = ov.getAnimations({ subtree: true }); as.forEach(a => { try { a.pause(); a.currentTime = t * 1000; } catch (e) {} }); return as.length; }"""
fails = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', reduced_motion='no-preference')
        pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'http://localhost:{PORT}/APP/'); pg.wait_for_timeout(1500)
        if pg.locator('#gateGo').count(): pg.click('#gateGo'); pg.wait_for_timeout(600)
        for kind in KINDS:
            if kind == 'nd':   # 第4.165版：ノーマルど的中の 演出は なくした（極ど的中 sd に なる）
                print('  ※ nd（ノーマルど的中）の 演出は 第4.165版で なくした → 数えない（極ど的中は sd・動画は film で 数える）'); continue
            d = os.path.join(OUT, kind); shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
            if kind == 'film':   # 動画：1コマずつ 描いた 絵（30コマ/秒）→ 60コマ/秒の 絵に して 数える（タップは 0コマ目）
                for f in ('sgd_film', 'sd_film', 'gk_film'):      # 第4.250版：ノーマルど的中の 動画は アプリに ない
                    mp4 = os.path.join(FX_DIR, FX_FILMS[f])
                    if not os.path.exists(mp4) or not shutil.which('ffmpeg'):
                        print(f'  ⚠️ {FX_FILMS[f]} が ない（ios/fx_assets/）か ffmpeg が ない'); continue
                    fd = os.path.join(d, f); os.makedirs(fd); t0 = time.time()
                    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp4, '-vf', 'scale=390:844,fps=60', '-start_number', '0', os.path.join(fd, 'f%04d.png')], check=True)
                    nfr = len(os.listdir(fd))
                    r = subprocess.run(['python3', os.path.join(W, 'kisekae', 'flash_px.py'), fd, '0'], capture_output=True, text=True, env=dict(os.environ, AREA='.1'))
                    out = r.stdout.strip().split('\n'); worst = out[-1] if out else ''; bad = out[0] if out else ''
                    ok = r.returncode == 0 and '窓 0個' in bad
                    print(('  ✅ ' if ok else '  ❌ ') + f'{FX_FILMS[f]}：{nfr}コマ（{time.time() - t0:.0f}秒）… {bad}／{worst}')
                    if not ok: fails.append(f + ': ' + (r.stderr[-300:] if r.returncode else bad))
                continue
            sdf = 0
            if kind in ('sd', 'gk', 'sgd'):   # 紫電・神様極的中・超神様的中の 動画の コマ（60コマ/秒・390×844）を 置いて、写す ときに 幕の 背景に する
                mp4 = os.path.join(FX_DIR, FX_FILMS[kind + '_film'])
                if os.path.exists(mp4) and shutil.which('ffmpeg'):
                    fd = os.path.join(SRV, 'APP', '_sdf'); shutil.rmtree(fd, ignore_errors=True); os.makedirs(fd)
                    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp4, '-vf', 'scale=390:844,fps=60', '-start_number', '0', os.path.join(fd, 'g%04d.png')], check=True)
                    sdf = len(os.listdir(fd))
                    print(f'  {kind}：動画の コマ {sdf}（60コマ/秒）を 幕の 背景に して 写す')
                else:
                    print(f'  ⚠️ {FX_FILMS[kind + "_film"]} が ない（CSS と ボードだけ 数える）')
            pg.evaluate("(s) => TengelFx.show(Object.assign({ force: %r }, s))" % kind, SPEC); pg.wait_for_timeout(400)
            idx = 0; t0 = time.time()
            if kind != 'miss':
                for i in range(60):
                    n = pg.evaluate(STEP, i / 60); pg.screenshot(path=os.path.join(d, f'f{idx:04d}.png'), clip={'x': 0, 'y': 0, 'width': 390, 'height': 844}); idx += 1
                tap = idx
                PK = pg.evaluate('TengelFx.T.PK') if kind in ('sgd', 'gk') else None
                if PK:   # 第4.250版：激馬熱馬の プチュン（PUSH の 上に 描く：はじめの 0.043秒は 45% の 黒）→ 真っ暗 1.67秒
                    pg.evaluate("() => { const c = document.createElement('canvas'); c.id = 'pkT'; c.width = 390; c.height = 844; c.style.cssText = 'position:fixed;left:0;top:0;width:390px;height:844px;z-index:99999;pointer-events:none'; document.body.appendChild(c); }")
                    dk = (PK.get('END') or {}).get(kind, PK['DARK'])      # 第4.251版：神様極的中は 黒い 幕を 0.55秒で 消す（PK.END.gk：一拍で 顔へ）・超神様は DARK（1.67秒）
                    for i in range(int(round(dk * 60))):
                        pg.evaluate("(u) => TengelFx.pkFrame(document.getElementById('pkT'), u)", i / 60)
                        pg.screenshot(path=os.path.join(d, f'f{idx:04d}.png'), clip={'x': 0, 'y': 0, 'width': 390, 'height': 844}); idx += 1
                    pg.evaluate("() => document.getElementById('pkT').remove()")
                pg.evaluate('TengelFx.tap()'); pg.wait_for_timeout(2000 if PK else 300)      # プチュンの あと（ここでは 動画が 読めない → さいごの 1まい）まで 待つ
                if PK:   # 本物の プチュンの キャンバスは 消して、かわりに 消えて いく 黒（PK.FADE 秒）を 上に 置く
                    pg.evaluate("() => { const c = document.querySelector('#fxOv canvas.fxpk'); if (c) c.remove(); const o = document.createElement('div'); o.id = 'pkO'; o.style.cssText = 'position:fixed;inset:0;background:#000;z-index:99999;pointer-events:none'; document.body.appendChild(o); }")
                if kind == 'big':   # 第4.168版：かけらの「光の輪」を 消す きまり（.fxs .clips .ring）は デカ的中の 虹の 輪 3つ（.ring.r1〜r3：かけらの 外）には 効かない
                    rb = pg.evaluate("() => { const r = [...document.querySelectorAll('#fxOv .ring.r1, #fxOv .ring.r2, #fxOv .ring.r3')]; return [r.length, r.filter(e => getComputedStyle(e).display !== 'none' && !e.closest('.clips')).length]; }")
                    print(('  ✅ ' if rb == [3, 3] else '  ❌ ') + f'big：デカ的中の 虹の 輪 3つは そのまま（{rb}）')
                    if rb != [3, 3]: fails.append('big rings')
                if kind == 'sd':   # 第4.250版：押した 瞬間に 極ど的中の 幕（入りは なし）。ここでは 動画が 読めない → さいごの 1まい（下で go に する）
                    pg.wait_for_function("() => !!document.querySelector('#fxOv .ov.sd')", timeout=10000)
                if kind in ('sd', 'gk', 'sgd'):   # 動画が 動いた 形（go）の ③ を 写す（動画は あとで コマを おきかえる）
                    pg.evaluate("(c) => { const o = document.querySelector('#fxOv .ov.' + c); o.classList.remove('still'); o.classList.add('go'); }", kind); pg.wait_for_timeout(200)
            else:
                tap = 0
            lead = int(round(PK['LEAD'][kind] * 60)) if kind != 'miss' and PK else 0      # 第4.250版：神様極的中は 動画の 0.5秒の 所から 見える
            skip = int(round((pg.evaluate('TengelFx.T.SDK') or 0) * 60)) if kind == 'sd' else 0      # 第4.253版：極ど的中の 動画は はじめの 1.1秒を とばして 流す（go の 0秒＝動画の 1.1秒）
            frames = int(AFTER[kind] * 60) - lead
            for i in range(frames):
                n = pg.evaluate(STEP, (lead + i) / 60)
                if kind in ('sd', 'gk', 'sgd') and sdf:   # 幕の 背景に その 時刻の 動画の コマ（おわった あとは さいごの コマ）
                    pg.evaluate(SDBG, [f'_sdf/g{min(lead + skip + i, sdf - 1):04d}.png', kind])
                if kind != 'miss' and PK:   # プチュンの 黒い 幕が 消えて いく（0.12秒）
                    pg.evaluate("(a) => { const o = document.getElementById('pkO'); if (o) o.style.opacity = String(Math.max(0, 1 - a)); }", (i / 60) / PK['FADE'])
                pg.screenshot(path=os.path.join(d, f'f{idx:04d}.png'), clip={'x': 0, 'y': 0, 'width': 390, 'height': 844}); idx += 1
            pg.evaluate("() => { const o = document.getElementById('pkO'); if (o) o.remove(); }")
            pg.evaluate('TengelFx.close()')
            if kind in ('sd', 'gk', 'sgd'):
                shutil.rmtree(os.path.join(SRV, 'APP', '_sdf'), ignore_errors=True)
            r = subprocess.run(['python3', os.path.join(W, 'kisekae', 'flash_px.py'), d, str(tap)], capture_output=True, text=True, env=dict(os.environ, AREA='.1'))
            out = r.stdout.strip().split('\n')
            worst = out[-1] if out else ''
            bad = out[0] if out else ''
            ok = r.returncode == 0 and '窓 0個' in bad
            print(('  ✅ ' if ok else '  ❌ ') + f'{kind}：{idx}コマ（{time.time() - t0:.0f}秒）… {bad}／{worst}')
            if not ok: fails.append(kind + ': ' + (r.stderr[-300:] if r.returncode else bad))
        if errs: print('  ⚠️ ページのエラー:', errs[:5]); fails.append('pageerror')
        b.close()
finally:
    srv.terminate()
print('結果：', 'NG ' + str(len(fails)) if fails else 'OK')
sys.exit(1 if fails else 0)
