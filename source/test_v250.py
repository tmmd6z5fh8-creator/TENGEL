# 第4.250版の テスト（まさちゃん 2026/11/29 21:00・21:02）
#   21:00「極ど的中の演出のプチュンの前消せる？」
#   21:02「あとプチュンの音は全部変わってる？」「で、超神様的中と神様極的中の最初に激馬熱馬のプチュン入れて！」「どれも違和感なく仕上げて！」
#   ① 極ど的中：押した 瞬間に 青白い プチュン（CSS ＋ 音 sdp）→ 動画 → ボード。入り（ノーマルど的中の 押した 画面・幕・動画 → ブラックアウト）は なし
#   ② 超神様的中・神様極的中：押した 瞬間に 激馬熱馬と 同じ 赤と 金の プチュン（線・時刻・音は tc/tc_fx.js の GK・GKL）→ 真っ暗 → 1.67秒（音が プツンと 切れる）で 動画。
#      超神様は プツンの あとに 動画（金の 爆発から）・神様極的中は 0.5秒 早く 流して 動画の はじめの 真っ暗を プチュンの 真っ暗に 重ねる（プツンと 同時に 顔）。
#      神様極的中の 押した 画面（.ndt）は なし。控えめ・視差効果を減らす は プチュンなし（すぐ さいごの 1まい）・動画が 読めない ときは プチュンの あとに さいごの 1まい
#   ③ プチュンの 音：青白＝P「重低音フリーズ」（sfx_sdp3.m4a）・赤金＝A「電撃ブラックアウト」（tc_se_gk_pchun2.m4a）。前の 音（sfx_sdp.m4a・sfx_sdp2.m4a・tc_se_gk_pchun.m4a）は どこにも ない
#   ④ ノーマルど的中の 幕・動画・音と 押した 画面の 音は アプリに 入れない（束・ASSET_FILES・軽い 版）
#   ⑤ 光の 点めつ（16.6）：PUSH → 赤金の プチュン → 動画の はじめ（超神様・神様極的中）を 60コマ／秒の 絵に して 数える（kisekae/flash_px.py・AREA=.1）
#   第4.251版（11/30 00:56「やっぱり激馬熱馬のプチュン音のやつAじゃなくてCにして！」「神様極的中の入りプチュンの後少し間があって演出の迫力が薄いから、いい感じに調整して！」・
#      01:06「青白プチュン音をpからxに変更して！」）：赤金＝C「重低音インパクト」（tc_se_gk_pchun3.m4a）・青白＝X「青い稲妻」（sfx_sdp4.m4a）。
#      神様極的中は 線が 消えて 一拍（t.PK.END.gk＝0.55秒）で 黒い 幕を 消す（動画は 0.05秒から 黒い 幕の 下で）・プチュンの 音は 音の 0.5秒から 0.2秒で 消す（t.PK.SFADE.gk）。
#      超神様的中は 前の まま（1.67秒）。A・P・前の 音は コードにも アプリにも ない
#   python3 test_v250.py
import json, os, re, shutil, subprocess, sys, time, wave
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
sys.path.insert(0, W); sys.path.insert(0, os.path.join(W, 'kisekae'))
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


def nocmt(s):
    """JS の // の コメントを 消す（字の 中の // は この ファイルの くらべる 所には ない）"""
    return re.sub(r'(?m)(^|[^:\'"])//[^\n]*', r'\1', s)


def func(src, head):
    """head から はじまる 関数を まるごと（かっこの 数で おわりを 見る）→ コメントと 空白を 消した 形"""
    i = src.index(head); j = src.index('{', i); d = 0
    for k in range(j, len(src)):
        if src[k] == '{': d += 1
        elif src[k] == '}':
            d -= 1
            if d == 0: break
    return re.sub(r'\s+', '', nocmt(src[i:k + 1]))


import build_fx as BF, kami_kiwami as KK, assets_dir as AD, lite_assets as LA
fx = open('fx.js', encoding='utf8').read(); tcfx = open('tc/tc_fx.js', encoding='utf8').read()
fxc = nocmt(fx)
print('■ ① 極ど的中：プチュンの 前（入り）を 消した')
check(all(w not in fxc for w in ('sdPre', 'sdWatch', 'sdBlack', 'sdUp', 'ndGo', 'ndStill', 'ndOv', "video('nd_film')", "'ndt'", 'SDUP', 'cur.pre', 'sdHtml', 'tapScr'))
      and "else if (k === 'sd') { if (!calm()) sfx('sdp'); sdGo(); }" in fx and "if (kind === 'sd') video('sd_film');" in fx,
      'fx.js：入り（sdPre・sdBlack・sdUp）・ノーマルど的中（ndGo・nd_film・ndt）・押した 画面（tapScr）の コードは ない・極ど的中は 押した 瞬間に プチュン → 動画（第4.71版の 形）')
check("const NEED = { hit: ['hit_push', 'hit'], big: ['big_push', 'big'], sgd: ['fz_push', 'gkp', 'sgd'], sd: ['fz_push', 'sdp', 'sd'], gk: ['fz_push', 'gkp', 'gk'] };" in fx
      and "const SND = { hit: ['hit_push', 'hit'], big: ['big_push', 'big'], sgd: ['fz_push', 'sgd'], sd: ['fz_push', 'sd'], gk: ['fz_push', 'gk'] };" in fx,
      '読む 音：極ど的中は PUSH・プチュン（sdp）・動画の 音 だけ・超神様と 神様極的中は 激馬熱馬の プチュンの 音（gkp）')
B = BF.bundle()
check(sorted(B['reveal']) == ['big', 'gk', 'hit', 'hit_t', 'miss', 'sd', 'sgd'] and sorted(B['films']) == ['gk_film', 'sd_film', 'sgd_film'] and sorted(B['art']) == ['gk', 'sd', 'sgd']
      and sorted(B['sfx']) == ['big', 'big_push', 'fz_push', 'gk', 'gkp', 'hit', 'hit_push', 'sd', 'sdp', 'sgd'] and sorted(B['t']) == ['GK', 'GKB', 'GKS', 'PK', 'R', 'SD', 'SDK', 'SDS', 'SG']
      and '.ov.fz.nd' not in B['css'] and 'ndt' not in B['css'] and 'ndt' not in B['reveal']['gk'] and '{{PZ}}' not in B['reveal']['gk'] and 'nd_film' not in json.dumps(B),
      f'束（window.__FX）：ノーマルど的中の 幕・CSS・動画・音（nd・ndt）・入りの 時刻（ND・NDS・SDUP）は ない（{sorted(B["sfx"])}）')
check(len(BF.ASSET_FILES) == 20 and not [f for f in BF.ASSET_FILES if f.startswith(('nd_', 'sfx_nd'))] and BF.ND_OFF == {'nd_film': 'nd_film4.mp4', 'nd': 'sfx_nd.m4a', 'ndt': 'sfx_ndt.m4a'}
      and 'nd' not in BF.SFX and 'nd_film' not in BF.FILMS and 'nd' not in BF.ART and BF.STILL['nd_last'] == 'nd_last4.webp',
      f'アプリに 入れる 的中ボタンの 素材（ASSET_FILES）は 20こ（ノーマルど的中の 動画・音・押した 画面の 音は なし：名前は 作る 道具の ために ND_OFF）')
fxm = AD.master('fx_assets')
if os.path.isdir(fxm):
    fl = os.listdir(fxm); sup = AD.superseded('fx_assets', fl)
    check({'nd_film4.mp4', 'nd_last4.webp', 'sfx_nd.m4a', 'sfx_ndt.m4a'} <= sup and all(os.path.exists(os.path.join(fxm, f)) for f in ('nd_film4.mp4', 'sfx_nd.m4a', 'sfx_ndt.m4a'))
          and set(AD.expected('fx_assets')) == set(BF.ASSET_FILES) and LA.CUT == {} and LA.ACUT == {},
          '軽い 版にも 入れない（assets_dir.py の FX_GONE）・もとの ファイルは フォルダに 残す（消さない）・はじめ だけ 入れる しくみ（CUT・ACUT）は 空・軽い 版の fx_assets ＝ ASSET_FILES')
    lt = AD.stale('fx_assets')
    if lt == '':
        man = AD.manifest('fx_assets')
        check(sorted(man['files']) == sorted(BF.ASSET_FILES) and not [f for f in os.listdir(AD.lite('fx_assets')) if f.startswith(('nd_', 'sfx_nd'))], f'軽い 版（ios/lite/fx_assets）に ノーマルど的中の ファイルが ない（{len(man["files"])}こ）')
    else:
        check(False, f'軽い 版が 新しく ない（{lt}）：python3 kisekae/lite_assets.py')
else:
    print('  ※ ios/fx_assets が ない（CI）：素材の フォルダの たしかめは しない')

print('■ ② 超神様的中・神様極的中の はじめに 激馬熱馬の プチュン')
gk = re.search(r'const GK = \{(.*?)\};', tcfx, re.S).group(1)
num = lambda k: float(re.search(r'\b' + k + r': ([0-9.]+)\s*[,}]', gk + ',').group(1))
GKL = json.loads(re.search(r'const GKL = (\[\[.*?\]\]);', tcfx, re.S).group(1))
PK = B['t']['PK']
check(PK == {'DIM': num('dim'), 'LINE': num('line'), 'DARK': num('dark'), 'FADE': num('fade'), 'L': GKL, 'LEAD': {'gk': KK.FILM['DARK'], 'sgd': 0}, 'END': {'gk': KK.PK_END}, 'SFADE': {'gk': list(KK.PK_SFADE)}}
      and B['sfx']['gkp'] == re.search(r"sePc: '([^']+)'", gk).group(1) == 'tc_se_gk_pchun3.m4a'
      and (PK['DIM'], PK['LINE'], PK['DARK'], PK['FADE'], PK['LEAD']['gk'], PK['END']['gk'], PK['SFADE']['gk']) == (0.043, 0.243, 1.67, 0.12, 0.5, 0.55, [0.5, 0.2]),
      f'時刻・線の 形・音は 激馬熱馬（tc/tc_fx.js の GK・GKL）と 同じ：うすい 黒 {PK["DIM"]}秒・線 {PK["LINE"]}秒・真っ暗 {PK["DARK"]}秒・消える {PK["FADE"]}秒・音 {B["sfx"]["gkp"]}・'
      f'神様極的中は 黒い 幕を {PK["END"]["gk"]}秒で 消す（動画は {PK["LEAD"]["gk"]}秒 早く）・音は {PK["SFADE"]["gk"][0]}秒から {PK["SFADE"]["gk"][1]}秒で 消す')
DK = {k: PK['END'].get(k, PK['DARK']) for k in ('sgd', 'gk')}      # 黒い 幕を 消す 時（第4.251版：神様極的中は 0.55秒・超神様的中は 1.67秒）
check(func(fx, 'function gkAt(u)') == func(tcfx, 'function gkAt(u)') and func(fx, 'function gkLine(q, cx, cy, hw, u)') == func(tcfx, 'function gkLine(q, cx, cy, hw, u)')
      and 'clamp = (x, a, b) => Math.max(a, Math.min(b, x))' in fx and 'const clamp = (x, a, b) => Math.max(a, Math.min(b, x))' in tcfx,
      '線を 描く 中身（gkAt・gkLine）は 激馬熱馬の もの（tc/tc_fx.js）と 1字も ちがわない（コメントと 空白の ほか）')
check("if (!cur.quiet && pkOn(cur.kind)) { pkTap(cur.kind); return; }" in fx and "const pkOn = k => !!(PKT && PK_FILM[k]) && !calm();" in fx and "PK_FILM = { sgd: 'sgd_film', gk: 'gk_film' }" in fx
      and "pkLater(() => paint(false), PKT.DIM * 1000);" in fx and "if (lead > 0) pkLater(() => pkFilm(k, true), Math.max(PKT.DIM + .005, dk - lead) * 1000);" in fx
      and "pkLater(() => { pkEnd(); pkFilm(k, false); }, dk * 1000);" in fx and "sfx('gkp', 0, 0, false, PKT.SFADE && PKT.SFADE[k]);" in fx and "(c.pkT || []).forEach(clearTimeout)" in fx
      and "const pkDark = k => (PKT.END && +PKT.END[k]) || PKT.DARK;" in fx and "const lead = (PKT.LEAD && +PKT.LEAD[k]) || 0, dk = pkDark(k);" in fx
      and "if (!cur || cur.phase !== 'reveal' || cur.on || cur.pk === 1) return;" in fx,
      'fx.js：押した 瞬間に プチュン（pkTap）→ 0.043秒 真っ黒の 下で 幕 → 神様極的中は 0.05秒に 動画 → 0.55秒 黒い 幕を 消す・超神様は 1.67秒 黒い 幕を 消して 動画（pkFilm）・'
      'プチュンの 間は 動画の 知らせを 見ない・とじると 時計も 消す')
gkl = KK.gk_layers('{{BOARD}}', 'gk_last3.webp'); gkc = KK.gk_css()
check('プチュンと 画面が 消えて 真っ暗に なり、暗闇から' in B['reveal']['gk'] and 'プチュンと 画面が 消えて 真っ暗に なり、金色の 爆発から' in B['reveal']['sgd'] and '押した ボタンが 光って' not in B['reveal']['gk'],
      '読み上げの 文（VoiceOver）も はじめは プチュン（超神様的中・神様極的中）')
check('ndt' not in gkl and 'ndt' not in re.sub(r'/\*.*?\*/', '', gkc, flags=re.S) and '{{PZ}}' not in gkl and not hasattr(KK, 'TAP') and '.ov.fz.gk:not(.go):not(.still) *{animation-play-state:paused!important}' in gkc,
      '神様極的中の 押した 画面（.ndt）は 幕にも CSS にも ない（kisekae/kami_kiwami.py）')
check("'tc_se_gk_pchun3.m4a'" in tcfx and (not os.path.isdir(AD.master('tc_assets')) or 'tc_se_gk_pchun3.m4a' in AD.expected('tc_assets')) and 'tc_se_gk_pchun3.m4a' not in BF.ASSET_FILES,
      '激馬熱馬の プチュンの 音は トレーニングセンターの 素材（ios/tc_assets）から アプリに 入る（同じ ファイルを 2つ 入れない）')

print('■ ③ プチュンの 音（ぜんぶ 新しい 音）')
code = {f: nocmt(open(f, encoding='utf8').read()) for f in ['fx.js'] + ['tc/' + x for x in sorted(os.listdir('tc')) if x.endswith('.js')]}
sdp = {f: sorted(set(re.findall(r'sfx_sdp\d*\.m4a', s))) for f, s in code.items() if re.search(r'sfx_sdp\d*\.m4a', s)}
pch = {f: sorted(set(re.findall(r'tc_se_gk_pchun\d*\.m4a|\bgk_pchun\d*\b', s))) for f, s in code.items() if re.search(r'gk_pchun', s)}
check(BF.SFX['sdp'] == 'sfx_sdp4.m4a' and all(v == ['sfx_sdp4.m4a'] for v in sdp.values()) and 'tc/tc_fx.js' in sdp and 'tc/tc_app.js' in sdp
      and len(re.findall(r"se\(o, 'sfx_sdp4\.m4a', PCH_GAIN, 0\)", code['tc/tc_fx.js'])) == 3,
      f'青白い プチュン（極ど的中・チケットの 扉・ルーレットの 高い 方・トレーニングセンターの プチュン）は ぜんぶ X「青い稲妻」sfx_sdp4.m4a（第4.251版：{sdp}）')
check(all(set(v) <= {'tc_se_gk_pchun3.m4a', 'gk_pchun3'} for v in pch.values()) and "sePc: 'tc_se_gk_pchun3.m4a'" in tcfx and "se('gk_pchun3')" in code['tc/tc_drop.js'],
      f'赤金の プチュン（激馬熱馬の PUSH・お世話チャレンジの 馬バレ・超神様と 神様極的中の はじめ）は ぜんぶ C「重低音インパクト」tc_se_gk_pchun3.m4a（第4.251版：{pch}）')
old = [(f, w) for f, s in code.items() for w in ('sfx_sdp.m4a', 'sfx_sdp2.m4a', 'sfx_sdp3.m4a', 'tc_se_gk_pchun.m4a', 'tc_se_gk_pchun2.m4a') if w in s]
check(not old and (not os.path.isdir(fxm) or {'sfx_sdp.m4a', 'sfx_sdp2.m4a', 'sfx_sdp3.m4a'} <= AD.superseded('fx_assets', os.listdir(fxm)))
      and (not os.path.isdir(AD.master('tc_assets')) or {'tc_se_gk_pchun.m4a', 'tc_se_gk_pchun2.m4a'} <= AD.superseded('tc_assets', os.listdir(AD.master('tc_assets')))),
      f'前の 音（sfx_sdp.m4a・Q の sfx_sdp2.m4a・P の sfx_sdp3.m4a・前の 赤金 tc_se_gk_pchun.m4a・A の tc_se_gk_pchun2.m4a）は コードにも アプリにも ない（{old}）')

print('■ アプリ（App Store版を localhost で アプリ版として 開く）')
from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v250'); PORT = 8885; APP = f'http://localhost:{PORT}/APP/'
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
# 音：ほんものの m4a（AAC）は Chromium で ほどけない ので、同じ 名前で 長さの ちがう WAV（無音）を 置く（鳴らした 時と 長さで どの 音か わかる）
DUR = {'fz_push': 2.40, 'gkp': 1.93, 'sgd': 15.38, 'gk': 15.23, 'sdp': 1.05, 'sd': 12.35}
for k, d in DUR.items():
    with wave.open(os.path.join(SRV, 'APP', B['sfx'][k]), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(8000); w.writeframes(b'\x00\x00' * int(round(d * 8000)))
NAME = {v: k for k, v in DUR.items()}
srv = subprocess.Popen(['python3', os.path.join(W, 'range_http.py'), str(PORT), SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)      # 第4.253版：アプリと 同じく Range に 答える（極ど的中の 動画は はじめの 1.1秒を とばして 流す）
FAKE = re.search(r'\nFAKE = """(.*?)"""', open(os.path.join(W, 'test_native.py'), encoding='utf8').read(), re.S).group(1)
SNDLOG = """(() => { window.__snd = []; const P = AudioBufferSourceNode.prototype, st = P.start, sp = P.stop;
  const d = s => Math.round((s.buffer ? s.buffer.duration : 0) * 100) / 100, t = () => Math.round(performance.now() - (window.__t0 || 0));
  P.start = function (when, off) { try { window.__snd.push({ e: 'start', d: d(this), t: t(), w: Math.round(((when || 0) - this.context.currentTime) * 1000), off: Math.round((off || 0) * 100) / 100 }); } catch (e) { } return st.apply(this, arguments); };
  P.stop = function (when) { try { window.__snd.push({ e: 'stop', d: d(this), t: t(), w: Math.round(((when || 0) - this.context.currentTime) * 1000) }); } catch (e) { } return sp.apply(this, arguments); }; })();"""
EV = "window.__ev = []; document.addEventListener('tengel:fx', e => window.__ev.push([e.detail.phase, Math.round(performance.now() - (window.__t0 || 0))]))"
SPEC = {'r': 9, 'n': 14, 'ranks': {str(i): i for i in range(1, 15)},
        'rows': [{'t': '3連単', 'state': '的中', 'hits': [[11, 8, 2]], 'n': 18}, {'t': '馬単', 'state': '的中', 'hits': [[11, 8]], 'n': 9}]}
SPEC_SD = dict(SPEC, rows=[{'t': '3連単', 'state': '的中', 'hits': [[11, 6, 2]], 'n': 18}, {'t': '馬単', 'state': '的中', 'hits': [[11, 6]], 'n': 9}])
# 押した 瞬間（タップと 同じ 時）の ようす：プチュンの キャンバスの 点（まん中の 線・はなれた 所）
TAP = """() => { window.__snd = []; window.__ev = []; window.__t0 = performance.now(); TengelFx.tap(); return window.__look(); }"""
LOOK = """window.__look = () => { const c = TengelFx.current() || {}, cv = document.querySelector('#fxOv .fxs > canvas.fxpk'), g = cv && cv.getContext('2d');
  const px = (x, y) => g ? [...g.getImageData(Math.round(x * cv.width / 390), Math.round(y * cv.height / 844), 1, 1).data] : null;
  const v = document.querySelector('#fxOv video.sgv');
  return { pk: c.pk, phase: c.phase, film: c.film, push: !!document.querySelector('#fxOv .pbox .push'), ov: (document.querySelector('#fxOv .fxs > .ov') || {}).className || '',
           cv: !!cv, off: !!(cv && cv.classList.contains('off')), top: !!(cv && cv.parentNode.lastElementChild === cv), z: cv ? getComputedStyle(cv).zIndex : '', w: cv ? cv.width : 0,
           mid: px(195, 422), far: px(30, 120), vid: v ? { on: v.classList.contains('on'), paused: v.paused, t: Math.round(v.currentTime * 100) / 100, film: v.getAttribute('data-film') } : null,
           pc: document.querySelectorAll('#fxOv .ov.sd .pc').length, nd: document.querySelectorAll('#fxOv .ov.nd, #fxOv .ndt').length, t: Math.round(performance.now() - (window.__t0 || 0)) }; };"""
starts = lambda pg, k: [x for x in pg.evaluate('window.__snd') if x['e'] == 'start' and NAME.get(x['d']) == k]
stops = lambda pg, k: [x for x in pg.evaluate('window.__snd') if x['e'] == 'stop' and NAME.get(x['d']) == k]
evt = lambda pg, ph: [t for p_, t in pg.evaluate('window.__ev') if p_ == ph]


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
        except Exception: pass
        pg.wait_for_timeout(150)


def wait_ev(pg, ph, ms):
    try: pg.wait_for_function("(p) => window.__ev.some(e => e[0] === p)", arg=ph, timeout=ms); return True
    except Exception: return False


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
        pg.evaluate(EV); pg.evaluate(LOOK)
        pg.evaluate("TengelFx.set({ effects: true, calm: null, sound: true })"); pg.evaluate('TengelFx.prime()')
        pg.evaluate("window.__FX.films = { sgd_film: 'sgd_film.webm', sd_film: 'sd_film.webm', gk_film: 'gk_film.webm' }")
        print('  （動画の webm：' + '・'.join(k for k, v in HAVE.items() if v) + ('' if all(HAVE.values()) else ' ／ ない：' + '・'.join(k for k, v in HAVE.items() if not v)) + '）')

        # ---- ① 極ど的中 ----
        print('■ ① 極ど的中（押した 瞬間に 青白い プチュン）')
        pg.evaluate("(s) => TengelFx.show(Object.assign({ force: 'sd' }, s))", SPEC_SD); pg.wait_for_timeout(700)
        pre = pg.evaluate("(() => ({ vids: [...document.querySelectorAll('#fxVh video')].map(v => v.getAttribute('data-film')).sort(), keys: TengelFx.sfxState().keys }))()")
        check(pre['vids'] == ['sd_film'] or set(pre['vids']) <= {'sd_film', 'sgd_film', 'gk_film'} and 'nd_film' not in pre['vids'], f'出る 前に 読む 動画は 極ど的中の 動画 だけ（ノーマルど的中の 動画は 作らない：{pre["vids"]}）')
        check({'fz_push', 'sdp', 'sd'} <= set(pre['keys']) and not {'nd', 'ndt'} & set(pre['keys']), f'読む 音は PUSH・プチュン（sdp）・動画の 音（nd・ndt は ない：{pre["keys"]}）')
        s0 = pg.evaluate(TAP)
        pcrun = pg.evaluate("(() => { const p = document.querySelector('#fxOv .ov.sd .pc'); const a = p && p.getAnimations ? p.getAnimations({ subtree: true }) : []; return { vis: p ? getComputedStyle(p).visibility : '', run: a.length > 0 && a.some(x => x.playState === 'running') }; })()")
        check(s0['pk'] == 0 and s0['phase'] == 'reveal' and 'ov fz sd' in s0['ov'] and s0['pc'] == 1 and s0['nd'] == 0 and not s0['cv'] and not s0['push'] and pcrun['vis'] == 'visible' and pcrun['run'],
              f'押した 瞬間に 極ど的中の 幕で 青白い プチュン（CSS が 動く）・ノーマルど的中の 幕・押した 画面・赤金の キャンバスは なし（{s0["ov"]}・{pcrun}）')
        pg.wait_for_timeout(400)
        sdp_ = starts(pg, 'sdp')
        check(len(sdp_) == 1 and sdp_[0]['t'] <= 250 and sdp_[0]['w'] <= 30 and not starts(pg, 'fz_push'), f'押した 瞬間に プチュンの 音（sdp：{sdp_}）')
        if HAVE['sd_film']:
            okf = wait_ev(pg, 'film', 6000); s1 = pg.evaluate('window.__look()'); sd_ = starts(pg, 'sd')
            check(okf and s1['film'] == 1 and s1['vid'] and s1['vid']['film'] == 'sd_film' and not s1['vid']['paused'] and 'go' in s1['ov'] and len(sd_) == 1 and not stops(pg, 'sdp'),
                  f'すぐ 動画（sd_film）が 動きだす → 動画の 音を プチュンの 音に 重ねる（止めない）（film {evt(pg, "film")}ms・音 {sd_}）')
        else:
            print('  ⚠️ 極ど的中の 動画の webm が ない（test_native.py が 作る）')
        pg.wait_for_timeout(1200)
        evs = [e[0] for e in pg.evaluate('window.__ev')]
        check(pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.sd .pc')).visibility") == 'hidden' and not {'pre', 'blackout', 'up', 'pchun', 'dark'} & set(evs),
              f'プチュンは 約1秒で おわる・入りの 合図（pre・blackout・up）は もう ない（{evs}）')
        pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(200)

        # ---- ② 超神様的中 ----
        for kind, name in (('sgd', '超神様的中'), ('gk', '神様極的中')):
            print(f'■ ② {name}（押した 瞬間に 激馬熱馬の プチュン）')
            fk = kind + '_film'
            pg.evaluate("(a) => TengelFx.show(Object.assign({ force: a[0] }, a[1]))", [kind, SPEC]); pg.wait_for_timeout(700)
            keys = pg.evaluate('TengelFx.sfxState().keys')
            check({'fz_push', 'gkp', kind} <= set(keys) and 'ndt' not in keys and pg.locator(f'#fxVh video[data-film={fk}]').count() == 1, f'出る 前に 動画と 音（gkp・{kind}）を 読んで おく（{keys}）')
            a0 = pg.evaluate(TAP)
            check(a0['pk'] == 1 and a0['phase'] == 'reveal' and a0['cv'] and a0['push'] and a0['ov'] == 'ov fz' and a0['z'] == '90' and a0['w'] == 390 and a0['far'] == [0, 0, 0, 115] and a0['mid'][0] >= 250 and a0['mid'][1] >= 200 and a0['mid'][3] == 255,
                  f'押した 瞬間：PUSH の 画面の 上に 黒い 幕（45%：うしろが うすく 見える）と まん中に 明るい 赤金の 線（{a0["far"]}・{a0["mid"]}）')
            pg.wait_for_timeout(110); a1 = pg.evaluate('window.__look()')
            if kind == 'gk':      # 第4.251版：動画は 0.05秒から 黒い 幕の 下で（キャンバスは z-index 90 で 動画 .sgv（30）より 上）
                check(not a1['push'] and ('ov fz ' + kind) in a1['ov'] and a1['cv'] and a1['z'] == '90' and a1['far'] == [0, 0, 0, 255] and a1['mid'][0] >= 40 and a1['pk'] == (2 if HAVE[fk] else 1) and not a1['off'],
                      f'{a1["t"]}ms：真っ黒の 下で 幕（ボードの 入れもの）に 入れかわる・線は まだ 光って いる（細く・暗く：{a1["mid"]}）・動画は もう 黒い 幕の 下で 流しはじめた（pk {a1["pk"]}）')
                pg.wait_for_timeout(190); a2 = pg.evaluate('window.__look()')
                check(a2['mid'] == [0, 0, 0, 255] and a2['far'] == [0, 0, 0, 255] and a2['cv'] and not a2['off'] and a2['pk'] == (2 if HAVE[fk] else 1) and not evt(pg, 'dark'),
                      f'{a2["t"]}ms：線は 消えて 真っ暗は 一拍だけ（黒い 幕を 消す {DK[kind]}秒 まで）')
            else:
                check(not a1['push'] and ('ov fz ' + kind) in a1['ov'] and a1['cv'] and a1['top'] and a1['far'] == [0, 0, 0, 255] and a1['mid'][0] >= 40 and a1['film'] == 0 and a1['pk'] == 1,
                      f'{a1["t"]}ms：真っ黒の 下で 幕（ボードの 入れもの）に 入れかわる・線は まだ 光って いる（細く・暗く：{a1["mid"]}）・キャンバスは いちばん 上')
                pg.wait_for_timeout(450); a2 = pg.evaluate('window.__look()')
                check(a2['mid'] == [0, 0, 0, 255] and a2['far'] == [0, 0, 0, 255] and a2['pk'] == 1 and a2['film'] == 0 and not evt(pg, 'film') and not evt(pg, 'dark'),
                      f'{a2["t"]}ms：線は 消えて 真っ暗（音が プツンと 切れる まで）・動画は まだ 見えない')
            g0 = starts(pg, 'gkp')
            fs0 = starts(pg, kind)      # 第4.251版：神様極的中は 動画（と その 音）が 0.05秒から（黒い 幕の 下）・超神様的中は 黒い 幕が 消えて から
            check(len(g0) == 1 and g0[0]['t'] <= 250 and g0[0]['w'] <= 30 and g0[0]['off'] == 0 and not starts(pg, 'fz_push')
                  and (all(x['t'] >= 40 for x in fs0) if kind == 'gk' else not fs0),
                  f'押した 瞬間に 激馬熱馬の プチュンの 音（重低音インパクト：{g0}）・PUSH の 音は 止める・動画の 音は ' + ('動画と いっしょに 0.05秒 から' if kind == 'gk' else 'まだ') + f'（{fs0}）')
            gst = stops(pg, 'gkp')
            if kind == 'gk':      # 音の 0.5秒から 0.2秒で 消して 止める（止める 時を 鳴らした 時に 決める：fx.js の sfx の fade）
                sf = PK['SFADE']['gk']
                check(len(gst) == 1 and abs(gst[0]['t'] - g0[0]['t']) <= 30 and abs(gst[0]['w'] - (sf[0] + sf[1] + .02) * 1000) <= 40,
                      f'神様極的中：プチュンの 音は {sf[0]}秒から {sf[1]}秒で 消えて {sf[0] + sf[1] + .02:.2f}秒で 止まる（{gst}）')
            else:
                check(not gst, f'超神様的中：プチュンの 音は さいごまで（止めない：{gst}）')
            if HAVE[fk]:
                if kind == 'gk':
                    okf = wait_ev(pg, 'film', 2500); a3 = pg.evaluate('window.__look()'); tf = (evt(pg, 'film') or [0])[0]
                    check(okf and 40 <= tf < DK[kind] * 1000 and a3['cv'] and not a3['off'] and a3['vid'] and a3['vid']['on'] and not a3['vid']['paused'] and a3['far'] == [0, 0, 0, 255],
                          f'神様極的中：プチュンの 真っ暗の うち（{tf}ms：0.05秒〜）に 動画を 流しはじめる（動画の はじめの 真っ暗が 黒い 幕の 下）')
                okd = wait_ev(pg, 'dark', 3000); td = (evt(pg, 'dark') or [0])[0]
                pg.wait_for_timeout(60); a4 = pg.evaluate('window.__look()')
                check(okd and abs(td - DK[kind] * 1000) <= 120 and (a4['off'] or not a4['cv']),
                      f'{td}ms（{DK[kind]}秒：' + ('線が 消えて 一拍' if kind == 'gk' else '音が プツンと 切れる 時') + f'）に 黒い 幕が すっと 消える（{a4["off"]}・{a4["cv"]}）')
                okf = wait_ev(pg, 'film', 3000); tf = (evt(pg, 'film') or [0])[0]
                pg.wait_for_timeout(400); a5 = pg.evaluate('window.__look()')
                fs = starts(pg, kind)
                check(okf and not a5['cv'] and a5['film'] == 1 and a5['pk'] == 2 and a5['vid'] and a5['vid']['on'] and not a5['vid']['paused'] and 'go' in a5['ov'] and len(fs) == 1 and abs(fs[0]['t'] - tf) <= 120
                      and len(stops(pg, 'gkp')) == (1 if kind == 'gk' else 0),
                      f'{name}：動画が 見えて 動いて いる・動画の 音は 動画が 動きだした 時に（{fs[0]["t"] if fs else None}ms・プチュンの 音は ' + ('はじめに 決めた 時に 消える' if kind == 'gk' else '止めない') + '）・黒い 幕は もう ない')
                if kind == 'sgd':
                    check(tf >= td - 20 and tf >= 1600, f'超神様的中：動画は プツンの あとに 流しはじめる（金の 爆発から：{tf}ms）')
                else:
                    check(a5['vid']['t'] >= .3 + .35 and a4['vid'] and a4['vid']['t'] >= .25, f'神様極的中：黒い 幕が 消える 時に 動画は もう 0.5秒の 所（顔が 暗闇から：消えた すぐ あと {a4["vid"]["t"] if a4["vid"] else None}秒・いま {a5["vid"]["t"]}秒）')
            else:
                print(f'  ⚠️ {name}の 動画の webm が ない')
            pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(200)
            check(pg.locator('#fxOv').count() == 0 and pg.evaluate("[...document.querySelectorAll('#fxVh video')].every(v => v.paused && v.currentTime === 0 && !v.className)"), f'{name}：「閉じる」→ 動画を 止めて 置き場へ')

        print('■ 動画が 読めない・とじる・控えめ・静か・ためし')
        pg.evaluate("window.__FX.films = { sgd_film: 'nai_sgd_film.webm', sd_film: 'nai_sd_film.webm', gk_film: 'nai_gk_film.webm' }")   # ない 名前 → error
        for kind in ('sgd', 'gk'):
            pg.evaluate("(a) => TengelFx.show(Object.assign({ force: a[0] }, a[1]))", [kind, SPEC]); pg.wait_for_timeout(500)
            pg.evaluate(TAP); pg.wait_for_timeout(int(DK[kind] * 1000 - 370)); m1 = pg.evaluate('window.__look()')
            okst = wait_ev(pg, 'still', 2500); ts = (evt(pg, 'still') or [0])[0]
            check(m1['pk'] == 1 and m1['film'] == 0 and m1['cv'] and okst and ts >= DK[kind] * 1000 - 30 and pg.locator(f'#fxOv .ov.{kind}.still').count() == 1 and len(stops(pg, 'gkp')) == (1 if kind == 'gk' else 0),
                  f'{kind}：動画が 読めない ときも プチュンは そのまま（{m1["t"]}ms で まだ 真っ暗）→ 黒い 幕を 消す 時（{ts}ms）に さいごの 1まい（→ 1.3秒 ボード）')
            pg.wait_for_timeout(2100)      # さいごの 1まい → 1.3秒 から 0.5秒 で ふわっと
            check(pg.evaluate(f"getComputedStyle(document.querySelector('#fxOv .ov.{kind} .hb')).opacity") == '1', f'{kind}：さいごの 1まいの あと 1.3秒で ボード')
            pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(150)
        pg.evaluate("window.__FX.films = { sgd_film: 'sgd_film.webm', sd_film: 'sd_film.webm', gk_film: 'gk_film.webm' }")
        pg.evaluate("(s) => TengelFx.show(Object.assign({ force: 'gk' }, s))", SPEC); pg.wait_for_timeout(500)
        pg.evaluate(TAP); pg.wait_for_timeout(300); pg.evaluate("window.__tc = performance.now() - window.__t0; TengelFx.close()"); pg.wait_for_timeout(2200)
        late = [e for e in pg.evaluate('window.__ev') if e[1] > pg.evaluate('window.__tc') + 5 and e[0] != 'close']
        check(pg.locator('#fxOv').count() == 0 and not late and pg.evaluate("[...document.querySelectorAll('#fxVh video')].every(v => v.paused)") and pg.evaluate("!document.querySelector('canvas.fxpk')"),
              f'プチュンの 途中で「閉じる」→ あとから 幕・動画・合図が 出て こない（{late}）')
        pg.evaluate("TengelFx.set({ calm: true })")
        for kind in ('sgd', 'gk', 'sd'):
            pg.evaluate("(a) => TengelFx.show(Object.assign({ force: a[0] }, a[1]))", [kind, SPEC if kind != 'sd' else SPEC_SD]); pg.wait_for_timeout(500)
            c0 = pg.evaluate(TAP); pg.wait_for_timeout(350); c1 = pg.evaluate('window.__look()')
            pcd = pg.evaluate("(() => { const p = document.querySelector('#fxOv .ov.sd .pc'); return p ? getComputedStyle(p).display : ''; })()")
            check(not c0['cv'] and c0['pk'] == 0 and c1['film'] == 2 and pg.locator(f'#fxOv .fxs.calm .ov.{kind}.still').count() == 1 and not starts(pg, 'gkp') and not starts(pg, 'sdp') and (kind != 'sd' or pcd == 'none'),
                  f'控えめ：{kind} は プチュン（赤金・青白）なしで すぐ さいごの 1まい（いままで どおり）')
            pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(150)
        pg.evaluate("TengelFx.set({ calm: null, effects: false })")
        kq = pg.evaluate("(s) => TengelFx.show(Object.assign({ force: 'gk' }, s))", SPEC); pg.wait_for_timeout(300)
        check(kq == 'gk' and pg.locator('#fxOv .push').count() == 0 and pg.locator('#fxOv canvas.fxpk').count() == 0 and pg.locator('#fxOv .fxs .ov.miss.quiet').count() == 1, '的中エフェクト オフ：PUSH・プチュンなしで ボードだけ 静かに')
        pg.evaluate('TengelFx.close()'); pg.evaluate("TengelFx.set({ effects: true })"); pg.wait_for_timeout(100)
        pv = pg.evaluate("(s) => { window.__t0 = performance.now(); const k = TengelFx.preview(s, 'sgd'); return [k, window.__look()]; }", SPEC)
        check(pv[0] == 'sgd' and pv[1]['pk'] == 1 and pv[1]['cv'], f'ためし（結果ボードカスタムの「▶ 見る」）でも 超神様的中は プチュンから（{pv[1]["pk"]}）')
        pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(150)

        # ---- ⑤ 光の 点めつ（PUSH → 赤金の プチュン → 動画の はじめ）----
        print('■ ⑤ 光の 点めつ（16.6）：PUSH → プチュン → 動画の はじめ')
        FX_DIR = AD.adir('fx_assets') if os.path.isdir(AD.master('fx_assets')) else None
        STEP = """(t) => { const ov = document.getElementById('fxOv'); if (!ov) return -1; const as = ov.getAnimations({ subtree: true }); as.forEach(a => { try { a.pause(); a.currentTime = t * 1000; } catch (e) {} }); return as.length; }"""
        if FX_DIR and shutil.which('ffmpeg'):
            from PIL import Image
            for kind in ('sgd', 'gk'):
                d = os.path.join(W, 't5', 'v250_flash', kind); shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
                fd = os.path.join(W, 't5', 'v250_flash', '_' + kind); shutil.rmtree(fd, ignore_errors=True); os.makedirs(fd)
                lead = PK['LEAD'][kind]; t0 = time.time()
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{lead:.3f}', '-t', '2.6', '-i', os.path.join(FX_DIR, BF.FILMS[kind + '_film']), '-vf', 'scale=390:844,fps=60', '-start_number', '0', os.path.join(fd, 'g%04d.png')], check=True)
                pg.evaluate("(a) => TengelFx.show(Object.assign({ force: a[0] }, a[1]))", [kind, SPEC]); pg.wait_for_timeout(500)
                idx = 0
                for i in range(60):      # PUSH 1秒
                    pg.evaluate(STEP, i / 60); pg.screenshot(path=os.path.join(d, f'f{idx:04d}.png'), clip={'x': 0, 'y': 0, 'width': 390, 'height': 844}); idx += 1
                tap = idx
                pg.evaluate("() => { const c = document.createElement('canvas'); c.id = 'pkT'; c.width = 390; c.height = 844; c.style.cssText = 'position:fixed;left:0;top:0;width:390px;height:844px;z-index:99999;pointer-events:none'; document.body.appendChild(c); }")
                for i in range(int(round(DK[kind] * 60))):      # プチュン（PUSH の 上：はじめの 0.043秒は 45% の 黒・第4.251版：神様極的中は 0.55秒まで）
                    pg.evaluate("(u) => TengelFx.pkFrame(document.getElementById('pkT'), u)", i / 60)
                    pg.screenshot(path=os.path.join(d, f'f{idx:04d}.png'), clip={'x': 0, 'y': 0, 'width': 390, 'height': 844}); idx += 1
                pg.evaluate("() => document.getElementById('pkT').remove()"); pg.evaluate('TengelFx.close()')
                nf = len(os.listdir(fd))
                for i in range(nf):      # 動画（神様極的中は 0.5秒の 所から）＋ 黒い 幕が 0.12秒で 消える
                    im = Image.open(os.path.join(fd, f'g{i:04d}.png')).convert('RGB'); a = max(0.0, 1 - (i / 60) / PK['FADE'])
                    if a > 0: im = Image.blend(im, Image.new('RGB', im.size, (0, 0, 0)), a)
                    im.save(os.path.join(d, f'f{idx:04d}.png')); idx += 1
                r = subprocess.run(['python3', os.path.join(W, 'kisekae', 'flash_px.py'), d, str(tap)], capture_output=True, text=True, env=dict(os.environ, AREA='.1'))
                out = r.stdout.strip().split('\n'); bad = out[0] if out else ''; worst = out[-1] if out else ''
                check(r.returncode == 0 and '窓 0個' in bad, f'{kind}：PUSH 60コマ → プチュン {int(round(DK[kind] * 60))}コマ → 動画 {nf}コマ（{time.time() - t0:.0f}秒）… {bad}／{worst}')
                shutil.rmtree(fd, ignore_errors=True)
        else:
            print('  ⚠️ ios/fx_assets（動画）か ffmpeg が ない：点めつは 数えない')
        check(not errs, f'ページの エラー なし（{errs[:3]}）')
        b.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)
print('結果：', 'NG ' + str(len(fails)) if fails else 'OK', flush=True)
for f in fails: print('  ✗', f)
sys.exit(1 if fails else 0)
