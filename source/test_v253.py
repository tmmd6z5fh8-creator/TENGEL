# 第4.253版（APP_VER 2026.11.30-3）のテスト
#   python3 test_v253.py
#   ① 極ど的中（まさちゃん 2026/11/30 12:14「極ど的中のプチュン音のあとの間があって、違和感あるから間をなくして！」）：
#      動画（sd_film5.mp4）は はじめの 1.8秒が 黒・1.8秒に 音（sfx_sd）の ドンッ・1.97秒に 目が 光る。押した 瞬間の プチュンの 音（sfx_sdp4）は 約0.8秒で 消える
#      → アプリは 動画を はじめの 1.1秒（kisekae/shiden.py の SKIP）を とばして 流す（fx.js の sdGo：A.t.SDK）＝ 動きだして 0.7秒で ドンッ・0.87秒で 目。
#      動画の 音も 同じ 所から（動きだした 時の currentTime）・ボードは 動きだして 8.95秒（前は 10.05秒）・行は 9.25秒から。控えめ（さいごの 1まい）は 前の まま
#   ② 結果ボードの 見出し（まさちゃん 12:14「デカ的中以降の結果ボードの名前出てこないから直して！」・12:38 iPad の 写真：競馬新聞の デカ的中の 見出しが 黒い 四角）：
#      見出しを 色の 箱に 入れる 着せ替え（競馬新聞・メリーゴーランド）の デカ的中〜は 背景 2まい（虹の 字＋箱の 色）。ぜんぶの 着せ替え × 的中・デカ的中・極ど的中・神様極的中で
#      見出しの 字が 見えるか（写した 点）・見出しの「！」の 字の 間（メリーゴーランドの 字体は「！」が 細い ので つめない：前は「！！！」が 重なって いた）
import json, os, re, shutil, subprocess, sys, time, wave
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
K = os.path.join(W, 'kisekae'); sys.path.insert(0, W); sys.path.insert(0, K)
import assets_dir as AD
import shiden as SD
import build_fx as BF
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label)
    if not c:
        fails.append(label)


print('■ ① 極ど的中：プチュンの あとの 間（コードと 束）')
B = BF.bundle()
fx = open('fx.js', encoding='utf8').read()
css = B['css']
check(SD.SKIP == 1.1 and SD.BOARD == 10.05 and SD.GO_BOARD == 8.95 and SD.GO_T0 == 9.25 and SD.SD_T['RES'] == 9.9 and SD.FILM['BLACK'] == 1.8,
      f'shiden.py：動画は 1.1秒 とばす・ボードは 動きだして8.95秒（動画の 時刻 10.05秒）・行は9.25秒（SKIP {SD.SKIP}・GO_BOARD {SD.GO_BOARD}・GO_T0 {SD.GO_T0}）')
check(B['t'].get('SDK') == 1.1 and B['t']['SD'] == 9.9 and B['t']['SDS'] == {'FROM': 9.8, 'WAIT': 1.0},
      f'束：t.SDK＝1.1（とばす 秒）・t.SD・t.SDS（さいごの 1まいの 音）は 前のまま（{B["t"].get("SDK")}・{B["t"]["SDS"]}）')
check('.ov.fz.sd{--t0:9.25s;--tc:.3s;z-index:31;background:#000}' in css and '.ov.fz.sd.go .sdk{animation:fxfadeIn .5s ease-out 8.9s both}' in css
      and '.ov.fz.sd.go .hb{visibility:visible;animation:fxsdBoard .5s cubic-bezier(.2,.9,.3,1.1) 8.95s both}' in css and '10.05s' not in re.sub(r'\.ov\.fz\.(?!sd)[^}]*\}', '', css.split('.ov.fz.sd{')[1].split('\n/*')[0] if '.ov.fz.sd{' in css else ''),
      'CSS：動きだして8.9秒で ボードの うしろを 暗く・8.95秒で ボード・行は9.25秒から（前は 10.0・10.05・10.35秒）')
check('.ov.fz.sd.still{--t0:1.55s}' in css and '.ov.fz.sd.still .hb{visibility:visible;animation:fxfadeIn .5s ease-out 1.3s both!important}' in css,
      'CSS：控えめ・動画が 読めない（さいごの 1まい）は 前のまま（1.3秒で ボード）')
check('const sdSkip = () => +A.t.SDK || 0;' in fx and fx.count('+A.t.SDK') == 1 and 'if (v.readyState >= 1) sdSeek(v);' in fx
      and "const sdCan = (v, k) => { try { const r = v.seekable; return !(r && r.length > 0 && r.end(r.length - 1) < k - .05); } catch (e) { return true; } };" in fx
      and "v.addEventListener('loadedmetadata', () => { if (cur === me && cur.v === v && !cur.on) sdSeek(v); }, { once: true });" in fx
      and "if (k > 0 && v.currentTime < k - .05 && !cur.sdNo && sdCan(v, k)) { sdWait(v); return; }" in fx
      and "v.addEventListener('seeked', () => { if (cur === me) onPlaying('sd_film', v); }, { once: true });" in fx
      and "if (v.seeking && Date.now() - t0 < 1200) { later(chk, 300); return; } me.sdNo = 1; onPlaying('sd_film', v); };" in fx
      and "if (lag > .05) later(() => ov.classList.add('go'), lag * 1000); else ov.classList.add('go');" in fx
      and "sfx('sd', v.currentTime || 0, 0, true);" in fx and "sfx('sd', A.t.SDS.FROM, A.t.SDS.WAIT);" in fx,
      'fx.js：極ど的中の 動画は A.t.SDK 秒から 流す（形が まだ 読めて いないときは 読めた 時に・とばす 前に 動きだしたら とばして から・とばせる 所〈seekable〉が とどかないときは とばさずに 流し、'
      'ボードは おくらせて 動画に 合わせる）・動画の 音は 動きだした 時の currentTime から・さいごの 1まいの 音は 前のまま')
check("v.currentTime = 0; } catch (e) { /* なし */ }\n    tryPlay(v, gkStill)" in fx and "v.currentTime = 0; } catch (e) { /* なし */ }\n    tryPlay(v, sgdStill)" in fx,
      'fx.js：神様極的中・超神様的中の 動画は 前のまま（0秒から）')

print('■ ② 見出しを 色の 箱に 入れる 着せ替え（kisekae/boards.py）')
import boards as BD
boxes = {tid: BD.logo_box(BD.BY_ID[tid]) for tid in BD.BY_ID}
check({k: v for k, v in boxes.items() if v} == {'news': '#141414', 'carousel': '#FFFFFF'},
      f'見出しを 色の 箱に 入れる 着せ替えは 競馬新聞（黒い 題字の 箱）と メリーゴーランド（白い 札）だけ（{ {k: v for k, v in boxes.items() if v} }）')
nc, cc = BD.board_theme_css('news'), BD.board_theme_css('carousel')
rule = lambda tid, box, st: f'.rb.t-{tid}.big .bh,.rb.t-{tid}.fz .bh{{background:{BD.RBOW} 0 0/200% 100%,{box};-webkit-background-clip:text,border-box;background-clip:text,border-box;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;filter:none;-webkit-text-stroke:{st}}}'
EXR = '\n.rb.t-carousel:not(.bcp) .bh .bx3{margin-left:0;letter-spacing:0}.rb.t-carousel:not(.bcp) .bh .bzx{margin-right:0}'
check(nc.endswith(rule('news', '#141414', '0')) and cc.endswith(rule('carousel', '#FFFFFF', '.9px #1E1030') + EXR)
      and all('.big .bh,' not in BD.board_theme_css(t) for t in BD.BY_ID if t not in ('news', 'carousel'))
      and f'.rb.big .bh,.rb.fz .bh{{background:{BD.RBOW};background-size:200% 100%;' in BD.BOARD_CSS,
      'boards.py：競馬新聞・メリーゴーランドの デカ的中〜の 見出しは 背景 2まい（上＝虹〈字の 形に 切る：いつもの デカ的中と 同じ 虹〉・下＝箱の 色）・ほかの 着せ替えは かわらない')
narrow = [t for t in BD.BY_ID if BD.BY_ID[t]['v'].get('dfont', '').strip('"') in BD.NARROW_EX]
check(BD.NARROW_EX == {'Cherry Bomb One'} and narrow == ['carousel'] and all(not re.search(r'\.bx3\{[^}]*(letter-spacing|margin)', BD.board_theme_css(t)) for t in BD.BY_ID if t != 'carousel')      # 第4.325版：「！」の 書体だけ かえる 決まり（大理石・ウルトラの 4つ）は ある
      and '.rb .bh .bx3{margin-left:-.18em;letter-spacing:-.42em}' in BD.BOARD_CSS and '.rb .bh .bzx{margin-right:-.35em}' in BD.BOARD_CSS,
      f'boards.py：見出しの「！」を つめない のは「！」が 細い はばの 字体（Cherry Bomb One）の 着せ替え だけ（{narrow}）・ほかは 前と 同じ（−0.42字・−0.35字）')
print('■ ① 音と 動画の 中身（ios/fx_assets があるとき）')
fxm, lite = AD.master('fx_assets'), AD.adir('fx_assets')
film = os.path.join(lite, BF.FILMS['sd_film'])
sdp, sdm = os.path.join(fxm, BF.SFX['sdp']), os.path.join(fxm, BF.SFX['sd'])
if all(os.path.exists(f) for f in (film, sdp, sdm)) and shutil.which('ffmpeg'):
    import numpy as np

    def env(f, t1, step=0.05):
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-t', str(t1), '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], capture_output=True).stdout
        a = np.frombuffer(raw, dtype=np.float32); n = int(48000 * step)
        return [(i / 48000, 20 * np.log10(np.sqrt(np.mean(a[i:i + n] ** 2)) + 1e-9)) for i in range(0, len(a), n)]
    e1 = env(sdp, 1.2); e2 = env(sdm, 3.0)
    end1 = max(t + .05 for t, db in e1 if db > -40)                       # プチュンの 音が 消える（−40dB より 小さく なる）
    hit = min(t for t, db in e2 if db > -20)                              # 動画の 音の ドンッ（−20dB より 大きく なる）
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', film, '-t', '2.6', '-vf', 'signalstats,metadata=print:key=lavfi.signalstats.YMAX:file=-', '-f', 'null', '-'], capture_output=True, text=True).stdout
    ys = [(float(a), float(b)) for a, b in re.findall(r'pts_time:([0-9.]+)[^\n]*\n[^\n]*YMAX=([0-9.]+)', raw)]
    eye = min(t for t, y in ys if y > 200)                                # 目が 光る（いちばん 明るい 点が 200 を こえる）
    black = all(y <= 17 for t, y in ys if t < SD.SKIP + .005)
    check(abs(end1 - .8) < .06 and abs(hit - 1.8) < .03 and abs(eye - 1.97) < .05 and black,
          f'もとの 時刻：プチュンの 音が 消える {end1:.2f}秒・動画の 音の ドンッ {hit:.2f}秒・目が 光る {eye:.2f}秒・とばす {SD.SKIP}秒の 間は 真っ黒（{black}）')
    g_old, g_new = hit - end1, (hit - SD.SKIP) - end1
    check(g_old > .9 and -0.2 <= g_new <= .05 and 0.75 <= eye - SD.SKIP <= 1.0,
          f'間：前は プチュンの 音が 消えて から ドンッまで {g_old:.2f}秒（ほぼ 音なしで 真っ暗）→ 今は {g_new:+.2f}秒（動きだす までの 遅れ ぶん だけ）・目は 動きだして {eye - SD.SKIP:.2f}秒（プチュンの 線〈1.02秒〉が 消える ころ）')
else:
    print('  ※ 手元に 動画・音（ios/fx_assets）や ffmpeg がないので 中身の 確かめは しない')

print('■ ① アプリ（App Store版を localhost でアプリ版として 開く）')
from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v253'); PORT = 8889; APP = f'http://127.0.0.1:{PORT}/APP/'
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL,
               env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read()
assert "window.__NATIVE = location.protocol === 'tengel:';" in html
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
FILMS = os.path.join(W, 't5', 'films'); HAVE = {}
for k in ('sgd_film', 'sd_film', 'gk_film'):      # Chromium は H.264 を 読めない ので、test_native.py が 作る 同じ 絵の webm（t5/films/）を <種類>_film.webm の 名前で
    src = os.path.join(FILMS, BF.FILMS[k][:-4] + '.webm'); HAVE[k] = os.path.exists(src)
    if HAVE[k]: shutil.copy(src, os.path.join(SRV, 'APP', k + '.webm'))
DUR = {'fz_push': 2.40, 'gkp': 1.93, 'sgd': 15.38, 'gk': 15.23, 'sdp': 1.05, 'sd': 12.35}
for k, d in DUR.items():
    with wave.open(os.path.join(SRV, 'APP', B['sfx'][k]), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(8000); w.writeframes(b'\x00\x00' * int(round(d * 8000)))
NAME = {v: k for k, v in DUR.items()}
srv = subprocess.Popen(['python3', os.path.join(W, 'range_http.py'), str(PORT), SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)      # アプリと 同じく Range に 答える（動画を とばして 流せる）
FAKE = re.search(r'\nFAKE = """(.*?)"""', open(os.path.join(W, 'test_native.py'), encoding='utf8').read(), re.S).group(1)
SNDLOG = """(() => { window.__snd = []; const P = AudioBufferSourceNode.prototype, st = P.start, sp = P.stop;
  const d = s => Math.round((s.buffer ? s.buffer.duration : 0) * 100) / 100, t = () => Math.round(performance.now() - (window.__t0 || 0));
  P.start = function (when, off) { try { window.__snd.push({ e: 'start', d: d(this), t: t(), w: Math.round(((when || 0) - this.context.currentTime) * 1000), off: Math.round((off || 0) * 100) / 100 }); } catch (e) { } return st.apply(this, arguments); };
  P.stop = function (when) { try { window.__snd.push({ e: 'stop', d: d(this), t: t(), w: Math.round(((when || 0) - this.context.currentTime) * 1000) }); } catch (e) { } return sp.apply(this, arguments); }; })();"""
EV = "window.__ev = []; document.addEventListener('tengel:fx', e => window.__ev.push([e.detail.phase, Math.round(performance.now() - (window.__t0 || 0))]))"
SPEC_SD = {'r': 9, 'n': 14, 'ranks': {str(i): i for i in range(1, 15)},
           'rows': [{'t': '3連単', 'state': '的中', 'hits': [[11, 6, 2]], 'n': 18}, {'t': '馬単', 'state': '的中', 'hits': [[11, 6]], 'n': 9}]}
starts = lambda pg, k: [x for x in pg.evaluate('window.__snd') if x['e'] == 'start' and NAME.get(x['d']) == k]
evt = lambda pg, ph: [t for p_, t in pg.evaluate('window.__ev') if p_ == ph]
HB = "(() => { const h = document.querySelector('#fxOv .ov.sd .hb'); return h ? +getComputedStyle(h).opacity : -1; })()"


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
        except Exception: pass
        pg.wait_for_timeout(150)


errs = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo', reduced_motion='no-preference')
        ctx.add_init_script(FAKE); ctx.add_init_script(SNDLOG)
        ctx.expose_binding('__saveBackup', lambda s, t: None); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
        ctx.route('**/__native/autobackup.json', lambda route: route.fulfill(status=404, body='not found'))
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1800); gate(pg); pg.wait_for_timeout(500)
        pg.evaluate(EV)
        pg.evaluate("TengelFx.set({ effects: true, calm: null, sound: true })"); pg.evaluate('TengelFx.prime()')
        pg.evaluate("window.__FX.films = { sgd_film: 'sgd_film.webm', sd_film: 'sd_film.webm', gk_film: 'gk_film.webm' }")
        check(pg.evaluate("window.__FX.t.SDK") == 1.1, 'アプリの 束：t.SDK＝1.1')
        if HAVE['sd_film']:
            for rep in range(3):     # 2回目は 同じ <video> を もう一度 使う（閉じると 0秒に もどる → また 1.1秒から）・3回目は 新しい <video> を 出て すぐ 押す（形が まだ 読めて いない）
                if rep == 2: pg.evaluate("window.__FX.films.sd_film = 'sd_film.webm?fresh=' + Date.now()")
                pg.evaluate("(s) => TengelFx.show(Object.assign({ force: 'sd' }, s))", SPEC_SD); pg.wait_for_timeout(700 if rep < 2 else 0)
                rs0 = pg.evaluate("(document.querySelector('#fxVh video[data-film=sd_film]') || {}).readyState")
                if rep == 2: print(f'  （3回目：押す 前の readyState {rs0}）')
                pg.evaluate("() => { window.__snd = []; window.__ev = []; window.__t0 = performance.now(); TengelFx.tap(); }")
                pg.wait_for_function("() => (TengelFx.current() || {}).film === 1", timeout=6000)
                go = evt(pg, 'film'); v = pg.evaluate("(() => { const v = document.querySelector('#fxOv video.sgv.on'); return v ? { t: v.currentTime, paused: v.paused } : null; })()")
                sdp_, sd_ = starts(pg, 'sdp'), starts(pg, 'sd')
                check(v and not v['paused'] and 1.08 <= v['t'] <= 1.5 and len(sdp_) == 1 and sdp_[0]['off'] == 0 and len(sd_) == 1 and 1.08 <= sd_[0]['off'] <= 1.5 and go and go[0] < (1500 if rep < 2 else 3000),
                      f'{rep + 1}回目：押した 瞬間にプチュンの 音（0秒から）→ 動画は 1.1秒から 動きだす（{go and go[0]}ms・{v and round(v["t"], 2)}秒）→ 動画の 音も 同じ 所から（{sd_ and sd_[0]["off"]}秒）')
                t_go = go[0] / 1000
                hit_at, eye_at = t_go + (1.8 - SD.SKIP), t_go + (1.97 - SD.SKIP)
                check(rep == 2 or (hit_at - 0.8 <= .25 and eye_at <= 1.3), f'{rep + 1}回目：押して {hit_at:.2f}秒で ドンッ（プチュンの 音は 0.8秒で 消える）・{eye_at:.2f}秒で 目（前は {t_go + 1.8:.2f}秒・{t_go + 1.97:.2f}秒）')
                pg.wait_for_timeout(1300)
                check(pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.sd .pc')).visibility") == 'hidden', f'{rep + 1}回目：プチュンの 線は 約1秒で おわる（あとは 動画）')
                rest = int((t_go + 8.5) * 1000 - pg.evaluate('performance.now() - window.__t0'))
                if rest > 0: pg.wait_for_timeout(rest)
                op1 = pg.evaluate(HB)
                pg.wait_for_timeout(1000)
                op2 = pg.evaluate(HB); cl = pg.evaluate("getComputedStyle(document.querySelector('#fxOv .close')).visibility")
                bh = pg.evaluate("(document.querySelector('#fxOv .rb.fz .bh') || {}).innerText")
                check(op1 == 0 and op2 == 1 and bh == 'ど的中！！！', f'{rep + 1}回目：動きだして8.5秒は まだ ボードなし → 9.5秒で ボード「{bh}」（8.95秒・前は 10.05秒）（{op1}→{op2}）')
                pg.wait_for_timeout(1200)
                check(pg.evaluate("getComputedStyle(document.querySelector('#fxOv .close')).visibility") == 'visible', f'{rep + 1}回目：「閉じる」が出る')
                pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(300)
                if rep == 2: pg.evaluate("window.__FX.films.sd_film = 'sd_film.webm'")
                check(pg.evaluate("[...document.querySelectorAll('#fxVh video')].every(v => v.paused && v.currentTime === 0)") and pg.locator('#fxOv').count() == 0,
                      f'{rep + 1}回目：「閉じる」→ 動画を 止めて 置き場へ（0秒に もどす）')
            # 4回目：とばせない（Range に 答えない：range_http.py の /norange/。Chromium は とばせる 所〈seekable〉を 0〜0秒と 言う）→ さいごの 1まいに しないで、とばさずに すぐ 流す。
            #   ボードは とばせなかった 分 おくらせて 動画に 合わせる（前は とばそうと して 止まった：動画 0.01秒の まま）
            pg.evaluate("window.__FX.films.sd_film = 'norange/sd_film.webm?n=' + Date.now()")
            pg.evaluate("(s) => TengelFx.show(Object.assign({ force: 'sd' }, s))", SPEC_SD); pg.wait_for_timeout(700)
            pg.evaluate("() => { window.__snd = []; window.__ev = []; window.__t0 = performance.now(); TengelFx.tap(); }")
            pg.wait_for_function("() => (TengelFx.current() || {}).film >= 1", timeout=6000)
            st4 = pg.evaluate("""(() => { const v = document.querySelector('#fxOv video.sgv.on'), ov = document.querySelector('#fxOv .ov.sd');
              return { film: (TengelFx.current() || {}).film, t: v ? v.currentTime : null, go: !!(ov && ov.classList.contains('go')), still: !!(ov && ov.classList.contains('still')) }; })()""")
            go4, sd4 = evt(pg, 'film'), starts(pg, 'sd')
            check(st4['film'] == 1 and not st4['still'] and st4['t'] is not None and st4['t'] < 1.0 and len(sd4) == 1 and abs(sd4[0]['off'] - st4['t']) < .25 and not st4['go'] and go4 and go4[0] < 1500,
                  f'4回目（とばせない：Range なし）：とばさずに すぐ 流す（さいごの 1まいに しない：{go4 and go4[0]}ms・動画 {st4["t"] is not None and round(st4["t"], 2)}秒・音 {sd4 and sd4[0]["off"]}秒・ボードの 時計 go はまだ）')
            pg.wait_for_function("() => { const h = document.querySelector('#fxOv .ov.sd .hb'); if (!h) return false; const c = getComputedStyle(h); return c.visibility === 'visible' && +c.opacity > 0; }", timeout=14000)      # go の 前は visibility:hidden（opacity は 1）
            vt = pg.evaluate("(document.querySelector('#fxOv video.sgv.on') || {}).currentTime")
            check(vt is not None and 9.85 <= vt <= 10.45, f'4回目：ボードは 動画の {vt and round(vt, 2)}秒で 出る（とばした 時と 同じ 所：10.05秒）')
            pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(300)
            pg.evaluate("window.__FX.films.sd_film = 'sd_film.webm'")
        else:
            print('  ⚠️ 極ど的中の 動画の webm がない（test_native.py が 作る）→ 動画の 流れは 見ない')
        # 控えめ（さいごの 1まい）は 前の まま：押して 1秒後に 音の 9.8秒から・1.3秒で ボード
        pg.evaluate("TengelFx.set({ calm: true })")
        pg.evaluate("(s) => TengelFx.show(Object.assign({ force: 'sd' }, s))", SPEC_SD); pg.wait_for_timeout(600)
        pg.evaluate("() => { window.__snd = []; window.__ev = []; window.__t0 = performance.now(); TengelFx.tap(); }"); pg.wait_for_timeout(1900)
        sd_ = starts(pg, 'sd'); cst = pg.evaluate('TengelFx.current()')
        check(cst['film'] == 2 and pg.locator('#fxOv .ov.sd.still').count() == 1 and len(sd_) == 1 and sd_[0]['off'] == 9.8 and 900 <= sd_[0]['w'] + sd_[0]['t'] <= 1300 and pg.evaluate(HB) == 1,
              f'控えめ：動画なしで さいごの 1まい → 1秒後に 音の 9.8秒から → 1.3秒で ボード（前と 同じ：{sd_}）')
        pg.evaluate('TengelFx.close()'); pg.evaluate("TengelFx.set({ calm: null })"); pg.wait_for_timeout(200)

        # ---- ② デカ的中〜の ボードの 見出し（まさちゃん 12:14「デカ的中以降の結果ボードの名前出てこないから直して！」・12:38 iPad の 写真：競馬新聞の デカ的中の 見出しが 黒い 四角）
        print('■ ② デカ的中〜の ボードの 見出し（ぜんぶの 着せ替え）')
        import io
        from PIL import Image
        import numpy as np
        TI = """() => { const e = document.querySelector('#fxOv .rb .bh'); if (!e) return null; const s = getComputedStyle(e), r = e.getBoundingClientRect();
          const fs = parseFloat(s.fontSize), c = document.createElement('canvas').getContext('2d'); c.font = s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily;
          const bx = e.querySelector('.bx3'), bz = e.querySelector('.bz');
          return { t: e.innerText, rb: e.closest('.rb').className, clip: (s.webkitBackgroundClip || s.backgroundClip || '').replace(/ /g, ''), col: s.color, img: s.backgroundImage.slice(0, 30), bgc: s.backgroundColor, op: s.opacity,
                   r: [r.left, r.top, r.width, r.height], fs: fs, ff: s.fontFamily.slice(0, 30), ex: Math.round(c.measureText('\uFF01').width / fs * 100) / 100,
                   bx: bx ? Math.round(bx.getBoundingClientRect().width) : null, bxls: bx ? getComputedStyle(bx).letterSpacing : null, bzmr: bz ? getComputedStyle(bz).marginRight : null }; }"""

        def look(pg_):
            info = pg_.evaluate(TI)
            if not info: return None, None
            x, y, w, h = info['r']
            png = pg_.screenshot(clip={'x': max(0, x), 'y': max(0, y), 'width': max(1, w), 'height': max(1, h)})
            a = np.asarray(Image.open(io.BytesIO(png)).convert('RGB')).astype(int)
            med = np.median(a.reshape(-1, 3), axis=0)
            glyph = float((np.abs(a - med).max(axis=2) > 60).mean())                      # 字の 所（まわりの 色と ちがう 点）の 割合
            colorful = float(((a.max(axis=2) - a.min(axis=2)) > 120).mean())                  # 色の こい 点（虹）の 割合
            cs = [a[1, 1], a[1, -2], a[-2, 1], a[-2, -2]]; corner = float(np.mean([c.mean() for c in cs]))   # 四すみの 明るさ（箱の 色）
            return info, dict(glyph=round(glyph, 3), colorful=round(colorful, 3), corner=round(corner, 1))
        TH = pg.evaluate("TengelKisekae.list().map(t => t.id)")
        pg.evaluate("TengelFx.set({ calm: true })")
        SPEC_B = {'r': 9, 'n': 14, 'ranks': {'11': 7, '8': 2, '2': 1}, 'rows': [{'t': '3連単', 'state': '的中', 'hits': [[11, 8, 2]], 'n': 18}, {'t': '馬単', 'state': '的中', 'hits': [[11, 8]], 'n': 9}]}
        bad, seen, exbad, exw = [], {}, [], {}
        for tid in TH:
            pg.evaluate("(id) => TengelKisekae.apply(id, false)", tid); pg.wait_for_timeout(700)
            for kind in ('hit', 'big', 'sd', 'gk'):
                pg.evaluate("([s, k]) => TengelFx.preview(s, k, {})", [SPEC_B, kind]); pg.wait_for_timeout(2600)
                info, px = look(pg)
                seen[(tid, kind)] = (info, px)
                ok = info is not None and info['op'] == '1' and px and px['glyph'] >= 0.06      # 箱 だけ（字が すきとおる）は ほぼ 0。字が 箱 いっぱいの 虹（cute・kids・gold の 神様極的中・勝負服の 的中）は 0.85 より 上
                if kind != 'hit':
                    ok = ok and ('text' in info['clip'] or info['col'] not in ('rgba(0, 0, 0, 0)', 'transparent'))      # 字の 形に 切る か 字に 色が ある（すきとおった 字に 箱 だけ ＝ だめ）
                if not ok: bad.append((tid, kind, info and info['clip'], info and info['col'], px))
                if info and kind != 'big':      # 見出しの「！」（的中！・ど的中！！！・神様極的中！！！）：1字の はばの「！」は つめる・細い「！」（0.6字 未満）は つめない・「！！」は 重ならない
                    thin = info['ex'] < 0.6
                    neg = lambda v: (v or '').startswith('-')
                    ex_ok = (info['bzmr'] == '0px') if thin else neg(info['bzmr'])
                    if kind != 'hit':
                        ex_ok = ex_ok and info['bx'] is not None and info['bx'] >= 0.5 * info['fs'] and ((info['bxls'] in ('0px', 'normal')) if thin else neg(info['bxls']))
                    exw.setdefault(tid, set()).add(info['ex'])
                    if not ex_ok: exbad.append((tid, kind, info['ff'], info['ex'], info['bx'], info['bxls'], info['bzmr']))
                pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(150)
        check(len(TH) >= 25 and not bad, f'{len(TH)}この 着せ替え × 的中・デカ的中・極ど的中・神様極的中：見出しの 字が 見える（字の 点の 割合 6% 以上・すきとおった 字に 箱 だけ はない）（だめ：{bad[:4]}）')
        thin_t = sorted(t for t, v in exw.items() if min(v) < 0.6)
        check(not exbad and thin_t == ['carousel'] and all((min(v) < 0.6) == (max(v) < 0.6) for v in exw.values()),
              f'見出しの「！」：1字の はばの 字体は 前と 同じように つめる・細い「！」の 字体（{thin_t}：{sorted(exw.get("carousel", []))}字）は つめない・「ど的中！！！」の「！！」は0.5字 以上（重ならない）（だめ：{exbad[:3]}）')
        for tid, box in (('news', 'dark'), ('carousel', 'light')):
            if tid not in TH: check(False, f'{tid} が 着せ替えに ない'); continue
            hi, hpx = seen[(tid, 'hit')]
            check(hi and hi['clip'].startswith('border-box') and hi['col'] not in ('rgba(0, 0, 0, 0)',) and (hpx['corner'] < 80 if box == 'dark' else hpx['corner'] > 150),
                  f'{tid}：的中の 見出しは 今までどおり（{"黒い 題字の 箱に 字の 色" if box == "dark" else "白い 札に 字の 色"}：{hi and hi["clip"]}・{hi and hi["col"]}・{hpx}）')
            for kind in ('big', 'sd', 'gk'):
                info, px = seen[(tid, kind)]
                check(info and info['clip'].startswith('text,') and 'gradient' in info['img'] and info['col'] == 'rgba(0, 0, 0, 0)' and px['colorful'] >= 0.04 and (px['corner'] < 80 if box == 'dark' else px['corner'] > 150),      # 四すみ：白い 札の 丸い すみは まわりの もようと まざる（197〜226）
                      f'{tid}：{info and info["t"]} は {"黒い 題字の 箱" if box == "dark" else "白い 札"}の中に 虹の 字（背景 2まい：{info and info["clip"]}・虹の 点 {px and px["colorful"]}・四すみ {px and px["corner"]}）')
        pg.evaluate("TengelKisekae.apply('news', false)"); pg.wait_for_timeout(700)
        pg.evaluate("([s, k]) => TengelFx.preview(s, k, {})", [SPEC_B, 'big']); pg.wait_for_timeout(2600)
        os.makedirs(os.path.join(W, 't4'), exist_ok=True); pg.screenshot(path=os.path.join(W, 't4', 'v253_news_big.png'))
        pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(150)
        pg.evaluate("TengelKisekae.apply('carousel', false)"); pg.wait_for_timeout(700)
        pg.evaluate("([s, k]) => TengelFx.preview(s, k, {})", [SPEC_B, 'sd']); pg.wait_for_timeout(2600)
        pg.screenshot(path=os.path.join(W, 't4', 'v253_carousel_sd.png'))
        bcp = pg.evaluate("""() => { const rb = document.querySelector('#fxOv .rb'), bx = rb && rb.querySelector('.bh .bx3'), bz = rb && rb.querySelector('.bh .bzx'); if (!bx || !bz) return null;
          const a = [getComputedStyle(bx).letterSpacing, getComputedStyle(bz).marginRight]; rb.classList.add('bcp'); const b = [getComputedStyle(bx).letterSpacing, getComputedStyle(bz).marginRight]; rb.classList.remove('bcp'); return { a, b }; }""")
        check(bcp and bcp['a'][0] in ('0px', 'normal') and bcp['a'][1] == '0px' and all(v.startswith('-') for v in bcp['b']),      # Chromium は letter-spacing:0 を normal と 返す
              f'メリーゴーランドの 極ど的中：見出しの「！」は つめない・結果ボードカスタム（.bcp：字体は Dela Gothic One）の 時は 前と 同じように つめる（{bcp}）')
        pg.evaluate('TengelFx.close()'); pg.evaluate("TengelKisekae.apply('default', false)"); pg.evaluate("TengelFx.set({ calm: null })"); pg.wait_for_timeout(300)
        b.close()
finally:
    srv.terminate()
    shutil.rmtree(SRV, ignore_errors=True)
check(not errs, f'画面の エラー なし（{errs[:3]}）')

print()
print('結果：', 'OK' if not fails else f'NG {len(fails)}こ')
for f in fails:
    print('  -', f)
sys.exit(1 if fails else 0)
