# 第4.251版の テスト その2（まさちゃん 2026/11/30 00:56・00:57・01:03・01:06）
#   00:56「やっぱり激馬熱馬のプチュン音のやつAじゃなくてCにして！」「あと神様極的中の入りプチュンの後少し間があって演出の迫力が薄いから、いい感じに調整して！」
#   00:57「あと、神、様、的、中、のカットインもう少し早くして！リズムよく！」
#   01:03「お世話の神様馬と幻の馬の登場と退場のタイミングで重くなるのかカクカクするから改善して直して！」
#   01:06「青白プチュン音をpからxに変更して！」
#   ① 赤金の プチュン＝C「重低音インパクト」（tc_se_gk_pchun3.m4a：kisekae/tc/snd/sfx_pchun_alt.py の C）：聞きくらべの 音と 1バイトも 同じ・作り直しても 同じ・
#      1.67秒で 切れる・大きさは A と 同じ。PUSH・お世話チャレンジの 馬バレ・超神様的中と 神様極的中の はじめ。A（tc_se_gk_pchun2.m4a）は 記録（アプリに 入れない）
#   ② 青白の プチュン＝X「青い稲妻」（sfx_sdp4.m4a：kisekae/tc/snd/sfx_sdp_alt.py の X）：同じ・0.8秒で 切れる・電話の スピーカーで 聞こえる 大きさは P と 同じ。
#      極ど的中・チケットの 扉・ルーレットの 高い 方・トレーニングセンターの プチュン。P（sfx_sdp3.m4a）は 記録
#   ③ 神様極的中の 入り：線が 消えて 一拍（t.PK.END.gk＝0.55秒）で 黒い 幕を 消す・プチュンの 音は 音の 0.5秒から 0.2秒で 消す（t.PK.SFADE.gk）・動画は 0.05秒から 黒い 幕の 下で。
#      超神様的中は 前の まま（1.67秒）。画面の 流れは test_v250.py・test_native.py・test_iphone_only.py・test_fx_flash.py
#   ④ 神・様・的・中 の カットイン：1つ 0.5秒（15コマ）で 同じ 間（第17稿：gk_film5.mp4・音 sfx_gk4.m4a）。動画の 切りかわりと 音の ドンが 同じ 時刻
#   ⑤ トレーニングセンター（神様馬・幻の馬の 登場／退場）：馬の 読みこみを コマに 分ける（形 → 色の 絵 → その ミップマップ → でこぼこの 絵 → その ミップマップ）・
#      シェーダーの 使い回し・点の 調べ方と ほどき方を 速く・作る 中身も 5回に 分ける（前の 版と 1ビットも 同じ 答え）・絵は RGBA で（見え方は 同じ）・
#      背景の とっておき・使わない 馬を 消す・いつもの 馬と 背景の 先読み
#   python3 test_v251b.py
import hashlib, json, os, re, shutil, subprocess, sys, tempfile, time
import numpy as np
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
sys.path.insert(0, W); sys.path.insert(0, os.path.join(W, 'kisekae')); sys.path.insert(0, os.path.join(W, 'kisekae', 'tc', 'snd'))
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
nocom = lambda s: re.sub(r'(?m)^\s*//.*$', '', s)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
import loud, amb
import assets_dir as AD, build_fx as BF, kami_kiwami as KK
SR = 44100
MAT = os.path.join(W, 'ios', 'tc_src', 'pchun')      # まさちゃんが 聞いた 音（リポジトリの 外）
TCM, FXM = os.path.join(W, 'ios', 'tc_assets'), os.path.join(W, 'ios', 'fx_assets')
TCL, FXL = os.path.join(W, 'ios', 'lite', 'tc_assets'), os.path.join(W, 'ios', 'lite', 'fx_assets')
fx, tcfx, dr, ap, hj, fj = rd('fx.js'), rd('tc/tc_fx.js'), rd('tc/tc_drop.js'), rd('tc/tc_app.js'), rd('tc/tc_horse.js'), rd('tc/tc_field.js')
B = BF.bundle()


def lev_of(m):
    return lambda a, b: 10 * np.log10(np.mean(m[int(a * SR):int(b * SR)] ** 2) + 1e-12)


print('■ ① 赤金の プチュン：C「重低音インパクト」（tc_se_gk_pchun3.m4a）')
sa = rd('kisekae/tc/snd/sfx_pchun_alt.py')
check("APP = dict(a='tc_se_gk_pchun2.m4a', c='tc_se_gk_pchun3.m4a')" in sa and "# ======================= C 重低音インパクト =======================" in sa,
      '作る 道具（sfx_pchun_alt.py の APP）：c ＝ tc_se_gk_pchun3.m4a（A ＝ tc_se_gk_pchun2.m4a は 記録として 作れる まま）')
C3, A2 = 'tc_se_gk_pchun3.m4a', 'tc_se_gk_pchun2.m4a'
if os.path.isfile(os.path.join(TCM, C3)):
    tmp = tempfile.mkdtemp()
    subprocess.run(['python3', 'kisekae/tc/snd/sfx_pchun_alt.py', tmp, 'app'], check=True, stdout=subprocess.DEVNULL)
    heard = os.path.join(MAT, '赤金C_重低音インパクト.m4a')
    check(sha(os.path.join(tmp, C3)) == sha(os.path.join(TCM, C3)) and sha(os.path.join(tmp, A2)) == sha(os.path.join(TCM, A2)) and (not os.path.isfile(heard) or sha(heard) == sha(os.path.join(TCM, C3))),
          f'作り直すと 1バイトも 同じ（{C3}・記録の {A2} も）・まさちゃんが 聞いた C（素材の 赤金C_重低音インパクト.m4a）とも 同じ（{os.path.isfile(heard)}）')
    shutil.rmtree(tmp, ignore_errors=True)
    tfs = os.listdir(TCM); sup = AD.superseded('tc_assets', tfs)
    check(os.path.isfile(os.path.join(TCL, C3)) and sha(os.path.join(TCL, C3)) == sha(os.path.join(TCM, C3)) and not os.path.exists(os.path.join(TCL, A2)) and not os.path.exists(os.path.join(TCL, 'tc_se_gk_pchun.m4a'))
          and {A2, 'tc_se_gk_pchun.m4a'} <= sup and C3 not in sup and os.path.isfile(os.path.join(TCM, A2)) and C3 in AD.expected('tc_assets'),
          f'アプリ（軽い 版）には C だけ・A と 前の 音は 入れない（もとの フォルダには 残す：assets_dir の tc_assets）')
    y = loud.read(os.path.join(TCM, C3)); m = loud.mono(y); lv = lev_of(m); n = y.shape[1]
    a2 = loud.read(os.path.join(TCM, A2))
    top = max(lv(i * 0.01, i * 0.01 + 0.06) for i in range(int((n / SR - 0.06) / 0.01)))
    check(1.85 <= n / SR <= 2.0 and abs(loud.dba(y, SR) - loud.dba(a2, SR)) <= 0.7 and float(np.abs(y).max()) < 0.98,
          f'長さ {n / SR:.2f}秒・聞こえる 大きさ {loud.dba(y, SR):.1f} dBA（A {loud.dba(a2, SR):.1f}）・山 {float(np.abs(y).max()):.2f}（1 より 下：音が われない）')
    check(lv(1.50, 1.62) - top >= -14 and lv(1.68, 1.72) - top <= -18 and lv(1.74, 1.90) - top <= -38,
          f'1.67秒（tc_fx.js の GK.dark：真っ暗に なる 時）で 切れる：前 {lv(1.50, 1.62) - top:.1f} dB → すぐ あと {lv(1.68, 1.72) - top:.1f} dB → こだまも 消える {lv(1.74, 1.90) - top:.1f} dB')
    sf = KK.PK_SFADE
    check(lv(0, sf[0]) - lv(sf[0] + sf[1], 1.66) >= 3,
          f'強い 所（ズドンッ・パキッ・ヒュッ・ゴゴゴ）は はじめの {sf[0]}秒（{lv(0, sf[0]) - top:.1f} dB）・そこから 先（暗闇の うなり・心臓）は {lv(sf[0] + sf[1], 1.66) - top:.1f} dB ＝ 神様極的中で 消す 所')
else:
    print('  （もとの フォルダに 音が ない ので とばす）')
gk = re.search(r'const GK = \{(.*?)\};', tcfx, re.S).group(1)
check("sePc: 'tc_se_gk_pchun3.m4a'" in gk and "if (!cm) se('gk_pchun3');" in dr and "const GEKI_SE = ['tc_se_gk_pchun3.m4a', 'tc_se_gk_heaven.m4a', 'tc_se_gk_tedeen.m4a'];" in ap
      and B['sfx']['gkp'] == C3 and not any(w in nocom(fx) + nocom(tcfx) + nocom(dr) + nocom(ap) for w in (A2, "'gk_pchun2'", 'tc_se_gk_pchun.m4a')),
      'PUSH（tc_fx.js の GK.sePc）・お世話チャレンジの 馬バレ（tc_drop.js）・先に 読む 音（tc_app.js の GEKI_SE）・超神様的中と 神様極的中の はじめ（window.__FX.sfx.gkp）は ぜんぶ C')

print('■ ② 青白の プチュン：X「青い稲妻」（sfx_sdp4.m4a）')
sd = rd('kisekae/tc/snd/sfx_sdp_alt.py')
X4, P3 = 'sfx_sdp4.m4a', 'sfx_sdp3.m4a'
check("APP = dict(q='sfx_sdp2.m4a', p='sfx_sdp3.m4a', x='sfx_sdp4.m4a')" in sd and '# ======================= X 青い稲妻' in sd and 'out = ending(out, T_D)' in sd[sd.index('def cand_x'):sd.index('def cand_y')],
      '作る 道具（sfx_sdp_alt.py の APP）：x ＝ sfx_sdp4.m4a（P・Q は 記録として 作れる まま）・0.8秒（T_D）で 切る')
if os.path.isfile(os.path.join(FXM, X4)):
    tmp = tempfile.mkdtemp()
    subprocess.run(['python3', 'kisekae/tc/snd/sfx_sdp_alt.py', tmp, 'app'], check=True, stdout=subprocess.DEVNULL)
    heard = os.path.join(MAT, '青白X_青い稲妻.m4a')
    check(sha(os.path.join(tmp, X4)) == sha(os.path.join(FXM, X4)) and sha(os.path.join(tmp, P3)) == sha(os.path.join(FXM, P3)) and (not os.path.isfile(heard) or sha(heard) == sha(os.path.join(FXM, X4))),
          f'作り直すと 1バイトも 同じ（{X4}・記録の {P3} も）・まさちゃんが 聞いた X（素材の 青白X_青い稲妻.m4a）とも 同じ（{os.path.isfile(heard)}）')
    shutil.rmtree(tmp, ignore_errors=True)
    ffs = os.listdir(FXM); sup = AD.superseded('fx_assets', ffs)
    check(os.path.isfile(os.path.join(FXL, X4)) and sha(os.path.join(FXL, X4)) == sha(os.path.join(FXM, X4)) and not any(os.path.exists(os.path.join(FXL, f)) for f in ('sfx_sdp.m4a', 'sfx_sdp2.m4a', P3))
          and {'sfx_sdp.m4a', 'sfx_sdp2.m4a', P3} <= sup and X4 not in sup and X4 in BF.ASSET_FILES and AD.FX_NEW[-1] == ((X4,), ('sfx_sdp.m4a', 'sfx_sdp2.m4a', P3)),
          'アプリ（軽い 版）には X だけ・前の 音・Q・P は 入れない（もとの フォルダには 残す：assets_dir の FX_NEW の さいご）')
    y = loud.read(os.path.join(FXM, X4)); m = loud.mono(y); lv = lev_of(m); n = y.shape[1]
    p3, s0 = loud.read(os.path.join(FXM, P3)), loud.read(os.path.join(FXM, 'sfx_sdp.m4a'))
    phone = lambda v: loud.dba(amb.hp(amb.hp(loud.mono(v), 250, 2), 250, 2), SR)
    top = max(lv(i * 0.01, i * 0.01 + 0.06) for i in range(80))
    check(0.95 <= n / SR <= 1.1 and abs(phone(y) - phone(p3)) <= 0.7 and abs(phone(y) - phone(s0)) <= 0.7 and float(np.abs(y).max()) <= 0.62,
          f'長さ {n / SR:.2f}秒・電話の スピーカーで 聞こえる 大きさ {phone(y):.1f} dBA（P {phone(p3):.1f}・前の 音 {phone(s0):.1f}）・山 {float(np.abs(y).max()):.2f}')
    pch = re.search(r'const PCH = \{ dark: ([0-9.]+)', tcfx)
    check(pch and float(pch.group(1)) == 0.82 and lv(0.70, 0.78) - top >= -14 and lv(0.84, 0.98) - top <= -38,
          f'0.8秒で 切れる（真っ暗 {pch.group(1) if pch else None}秒の すぐ 前）：前 {lv(0.70, 0.78) - top:.1f} dB → あと {lv(0.84, 0.98) - top:.1f} dB')
else:
    print('  （もとの フォルダに 音が ない ので とばす）')
check(BF.SFX['sdp'] == X4 and B['sfx']['sdp'] == X4 and nocom(tcfx).count("se(o, 'sfx_sdp4.m4a', PCH_GAIN, 0)") == 3
      and "'sfx_big.m4a', 'sfx_sdp4.m4a', 'tc_se_doon.m4a', 'tc_se_boom.m4a'" in ap and "'tc_se_kyuin.m4a', 'sfx_sdp4.m4a']);" in ap
      and not any(w in nocom(fx) + nocom(tcfx) + nocom(ap) for w in ("'sfx_sdp.m4a'", "'sfx_sdp2.m4a'", "'sfx_sdp3.m4a'")),
      '極ど的中（build_fx.py の SFX.sdp）・トレーニングセンター（プチュン・チケットの 扉・ルーレットの 高い 方 の 3か所・先に 読む 音 2か所）は ぜんぶ X')

print('■ ③ 神様極的中の 入り（線が 消えて 一拍で 顔へ）')
PK = B['t']['PK']
check(PK['END'] == {'gk': KK.PK_END} and PK['SFADE'] == {'gk': list(KK.PK_SFADE)} and KK.PK_END == 0.55 and KK.PK_SFADE == (0.5, 0.2)
      and PK['LINE'] < PK['END']['gk'] < PK['DARK'] and round(PK['END']['gk'] - PK['LEAD']['gk'], 3) == 0.05 > PK['DIM'] and 'sgd' not in PK['END'],
      f'window.__FX.t.PK：黒い 幕を 消す 時 END.gk {PK["END"]["gk"]}秒（線が 消える {PK["LINE"]}秒の あと 一拍・前は {PK["DARK"]}秒）・動画は {PK["END"]["gk"] - PK["LEAD"]["gk"]:.2f}秒から'
      f'（はじめの 真っ暗 {PK["LEAD"]["gk"]}秒を 黒い 幕に 重ねる）・音は {PK["SFADE"]["gk"][0]}秒から {PK["SFADE"]["gk"][1]}秒で 消す・超神様的中は 前の まま')
check("const pkDark = k => (PKT.END && +PKT.END[k]) || PKT.DARK;" in fx and "sfx('gkp', 0, 0, false, PKT.SFADE && PKT.SFADE[k]);" in fx
      and "g.gain.setValueAtTime(1, st); g.gain.setValueAtTime(1, fa); g.gain.linearRampToValueAtTime(0, fa + fade[1]);" in fx and "s.stop(st + Math.max(0, fade[0] - off) + fade[1] + .02);" in fx
      and "if (lead > 0) pkLater(() => pkFilm(k, true), Math.max(PKT.DIM + .005, dk - lead) * 1000);" in fx and "pkLater(() => { pkEnd(); pkFilm(k, false); }, dk * 1000);" in fx,
      'fx.js：黒い 幕を 消す 時は 種類ごと（pkDark）・音は GainNode で なめらかに 消して 止める（ブチッと 切らない）・動画は 黒い 幕の 下で 先に 流しはじめる')

print('■ ④ 神・様・的・中 の カットイン（1つ 0.5秒）')
F = KK.FILM; cu = F['CU']
check(all(abs((b - a) - 0.5) < 1e-6 for a, b in zip(cu, cu[1:])) and abs(F['WIDE'] - cu[-1] - 0.5) < 1e-6 and abs(F['END'] - 377 / 30) < 0.001 and KK.RES == 12.38
      and all(abs(t * 30 - round(t * 30)) < 0.02 for t in cu + (F['WIDE'],)),
      f'kami_kiwami.py の FILM：寄り {cu}（1つ 0.5秒＝15コマ・同じ 間）→ 引き {F["WIDE"]}・377コマ（{F["END"]}秒）・ボード {KK.RES}秒（第16稿は 0.6秒＝18コマ・ボード 12.78秒）')
import lite_assets as LA
check("slowcu.N_OUT = int(os.environ.get('GK_CU_N', '18'))" in rd('kisekae/gk16/assemble.py') and LA.FILM_P.get('gk_film5.mp4') == LA.FILM_P.get('gk_film4.mp4') and LA.TAIL_LAST.get('gk_film5.mp4') == 'gk_last3.webp'
      and BF.FILMS['gk_film'] == 'gk_film5.mp4' and BF.SFX['gk'] == 'sfx_gk4.m4a',
      '作り方：第16稿と 同じ 道具（kisekae/gk16/assemble.py）で 寄りを 15コマ（GK_CU_N=15）・アプリの 動画 gk_film5.mp4・音 sfx_gk4.m4a')
GKF = os.path.join(FXM, 'gk_film5.mp4')
if os.path.isfile(GKF) and shutil.which('ffmpeg'):
    w_, h_ = 130, 281
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', '4.9', '-t', '2.6', '-i', GKF, '-vf', f'scale={w_}:{h_},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, h_, w_).astype(np.float32)
    d = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2)); t = 4.9 + (np.arange(len(d)) + 1) / 30
    big = sorted(float(t[i]) for i in np.argsort(d)[::-1][:5]); med = float(np.median(d)); fifth = float(np.sort(d)[::-1][4])
    want = list(cu) + [F['WIDE']]
    check(all(abs(a - b) <= 0.02 for a, b in zip(big, want)) and fifth >= 3 * med,
          f'動画（gk_film5.mp4）：画面が 大きく 切りかわる 所 {[round(x, 3) for x in big]} ＝ 寄り 4つと 引き（{want}）・切りかわりの 強さ {fifth:.0f} ≧ ふつうの コマの 3倍（{med:.0f}）')
    lw = os.path.join(FXL, 'gk_film5.mp4')
    if os.path.isfile(lw):
        nb = lambda p: subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout.strip()
        check(nb(GKF) == nb(lw) == '377', f'アプリの 動画も 軽い 版の 動画も 377コマ（{nb(GKF)}・{nb(lw)}）')
else:
    print('  （もとの フォルダに 動画が ない ので とばす）')
SGK = os.path.join(FXM, 'sfx_gk4.m4a')
if os.path.isfile(SGK):
    m = loud.mono(loud.read(SGK)); lo = amb.lp(amb.lp(m, 160, 2), 160, 2); wn = int(0.01 * SR)
    e = np.array([np.mean(lo[i:i + wn] ** 2) for i in range(0, len(lo) - wn, wn)]); edb = 10 * np.log10(e + 1e-12)
    on = np.zeros_like(edb); on[3:] = edb[3:] - edb[:-3]
    rise = [float(on[int((c - .03) / .01):int((c + .03) / .01) + 1].max()) for c in cu]
    check(all(r >= 10 for r in rise), f'音（sfx_gk4.m4a）：寄りの 時刻ごとに ドン（160Hz より 下が 0.03秒で {[round(r, 1) for r in rise]} dB ふえる）＝ 動画の 切りかわりと 同じ 時刻')
else:
    print('  （もとの フォルダに 音が ない ので とばす）')

print('■ ⑤ トレーニングセンター（神様馬・幻の馬の 登場／退場）：コードの 形')
check("const PROGS = typeof WeakMap === 'function' ? new WeakMap() : null;" in hj and "const key = vs + '\\u0000' + fs, got = m && m.get(key);" in hj and 'if (got) return got;' in hj
      and 'function setTex(h, which, img, later)' in hj and 'function setMip(h, which)' in hj and 'function dispose(h)' in hj and 'walkSpeed, blendOf, setTex, setMip, dispose };' in hj
      and 'const BX = (() => {' in hj and 'const vOfN = bs =>' in hj and 'th = Float64Array.from(sc).sort()[m - n]' in hj
      and 'function create(gl, meta, bin, opt) { const it = make(gl, meta, bin, opt); let r = it.next(); while (!r.done) r = it.next(); return r.value; }' in hj and 'function* make(gl, meta, bin, opt) {' in hj
      and [l.strip().split(';')[0] for l in hj.split('\n') if l.strip().startswith('yield ')] == ["yield 'gl'", "yield 'probe'", "yield 'legs'", "yield 'head'", "yield 'body'"]
      and 'window.TCHorse = { create, createSteps: make,' in hj and 'gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);' in hj and 'gl.RGB, gl.RGB' not in hj
      and "v += (b & 127) * (s < 9 ? UNZ_W[s] : Math.pow(2, 7 * s)); s++;" in hj,
      'tc_horse.js：シェーダーは 1つの 絵の 場所で 1回 だけ 作る（PROGS）・絵は あとから（setTex・setMip）・消す（dispose）・骨ごとの 点の 番号（BX）・目印の 点の 選び方（並べかえない）・'
      '作る 中身は 5回 一休み（make の yield：create は 一気に）・絵は RGBA・ほどく 重みは 表（UNZ_W）')
check('const gap = () => new Promise(' in ap and 'if (hload[sp.key]) return hload[sp.key];' in ap and "texImg: null, nrmImg: null" in ap
      and "if (TCHorse.createSteps) { const it = TCHorse.createSteps(gl, meta, bin, ho); let r = it.next(); while (!r.done) { await gap(); r = it.next(); } h = r.value; }" in ap
      and "await gap(); TCHorse.setTex(h, 'c', texImg, true);" in ap and "await gap(); TCHorse.setMip(h, 'c');" in ap and "await gap(); TCHorse.setTex(h, 'n', nrmImg, true);" in ap and "await gap(); TCHorse.setMip(h, 'n');" in ap
      and 'function tidyHorses()' in ap and 'tidyHorses(); preloadNormal();' in ap and 'function preloadNormal(wait)' in ap and 'field.prefetch(tod())' in ap and 'clearTimeout(preT); SND.stopAll();' in ap
      and "im.decoding = 'async'" in ap,
      'tc_app.js：馬の 読みこみは 形を ほどく → 形を 作る（6回に 分けて）→ 色の 絵 → ミップマップ → でこぼこの 絵 → ミップマップ を 1コマずつ（gap）・同じ 馬を 2回 読まない（hload）・使わない 馬を 消す（tidyHorses）・'
      '幻の馬・神様馬の 間に いつもの 馬と 背景を 先に 読む（preloadNormal）・絵は 先に ほどく（decode）')
check('const FC = new Map(), FC_MAX = 3;' in fj and 'async function prefetch(name)' in fj and 'FC.delete(name); FC.set(name, e);' in fj and "im.decoding = 'async'" in fj
      and 'return { gl, setField, prefetch, render, get field() { return cur; }, get cached() { return [...FC.keys()]; } };' in fj,
      'tc_field.js：背景の テクスチャは 3つ まで とって おく（FC：もどる たびに 読み直さない）・先に 読む（prefetch）・絵は 先に ほどく')

cc = rd('tc/tc_care.js'); dp_ = cc[cc.index('function drawPush(t)'):cc.index('function drawPush(t)') + 9000]
check('let pushCap = null, pushBase = null, dpIcon = null, dpqG = null;' in cc and "if (!dpqG) { dpqG = g.createLinearGradient(0, -r, 0, r);" in dp_ and 'const qg = g.createLinearGradient' not in cc
      and cc.count('createLinearGradient(') == 1,
      'tc_care.js：PUSH の 横の「！」の 金の ぼかしは 1回 作って 使い回す（毎コマ 作ると 書きとめ役が 毎コマ 描き直す：PUSH が 出て いる 間の 重さ・test_tc_rec）')

print('■ ⑤ 馬の 形の 調べ方：前の 版（第4.250版 cbd60684）と 1ビットも 同じ 答え')
TCA = AD.adir('tc_assets') if os.path.isdir(AD.master('tc_assets')) else None
old = subprocess.run(['git', 'show', 'cbd60684:source/tc/tc_horse.js'], capture_output=True, text=True)
if TCA and old.returncode == 0 and shutil.which('node'):
    hd = tempfile.mkdtemp(); open(os.path.join(hd, 'old.js'), 'w', encoding='utf8').write(old.stdout)
    models = sorted(f[:-5] for f in os.listdir(TCA) if re.fullmatch(r'tc_horse_.*\.json', f))
    js = r"""const fs = require('fs'), path = require('path'), vm = require('vm');
const [A, OLD, NEW, ...files] = process.argv.slice(2);
function load(src) { const win = {}; const ctx = { window: win, console, Math, Float32Array, Float64Array, Uint8Array, Uint16Array, Uint32Array, Int8Array, Int16Array, Int32Array, ArrayBuffer, DataView, Map, Set, WeakMap, Array, Object, JSON, Number, isFinite, performance: { now: () => 0 } };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(src, 'utf8'), ctx); return win.TCHorse; }
const gl = new Proxy({}, { get: (t, k) => (typeof k === 'string' && /^[A-Z_0-9]+$/.test(k)) ? 1 : (k === 'getShaderParameter' || k === 'getProgramParameter') ? () => true : k === 'getExtension' ? () => null : () => ({}) });
const O = load(OLD), N = load(NEW); const out = [];
for (const f of files) {
  const meta = JSON.parse(fs.readFileSync(path.join(A, f + '.json'), 'utf8'));
  const raw = fs.readFileSync(path.join(A, meta.bin || (f + '.bin'))); const ab = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength);
  const pick = h => JSON.stringify({ probe: h.probe, tailTip: h.tailTip, tailProbe: h.tailProbe, under: h.under, hoof: h.hoof, anchors: h.anchors, legs: h.legs, lie: h.lie, legLen: h.legLen, H: h.H, eyes: h.eyes, samp: Array.from(h.sampP), sampB: Array.from(h.sampB || []) });
  const u0 = Date.now(); const b1 = O.unz(ab.slice(0)); const u1 = Date.now(); const b2 = N.unz(ab.slice(0)); const u2 = Date.now(); const b3 = N.unz(ab.slice(0));
  const sameBin = Buffer.compare(Buffer.from(b1), Buffer.from(b2)) === 0;
  const t0 = Date.now(); const h1 = O.create(gl, JSON.parse(JSON.stringify(meta)), b1, { base: 175 }); const t1 = Date.now(); const h2 = N.create(gl, JSON.parse(JSON.stringify(meta)), b2, { base: 175 }); const t2 = Date.now();
  const it = N.createSteps(gl, JSON.parse(JSON.stringify(meta)), b3, { base: 175 }); let r = it.next(), steps = 1; while (!r.done) { r = it.next(); steps++; }
  out.push({ f, nv: meta.v, same: pick(h1) === pick(h2) && pick(h1) === pick(r.value) && sameBin, steps, old: t1 - t0, new: t2 - t1, uold: u1 - u0, unew: u2 - u1, packed: b1 !== ab });
}
console.log(JSON.stringify(out));"""
    open(os.path.join(hd, 'cmp.js'), 'w', encoding='utf8').write(js)
    r = subprocess.run(['node', os.path.join(hd, 'cmp.js'), TCA, os.path.join(hd, 'old.js'), os.path.join(W, 'tc', 'tc_horse.js')] + models, capture_output=True, text=True, timeout=1800)
    try: res = json.loads(r.stdout.strip().split('\n')[-1])
    except Exception: res = []
    sp = [x for x in res if x['f'].endswith(('kamisama2', 'maboroshi2'))]
    check(len(res) == len(models) >= 20 and all(x['same'] for x in res) and len(sp) == 2 and all(x['steps'] == 6 for x in res),
          f'形 {len(res)}こ（いつもの 馬 25・神様馬・幻の馬）：ほどいた 形（unz）・足・しっぽ・ひづめ・胴・目印・寝る 形・見本の 点が ぜんぶ 同じ（一気に 作っても 6回に 分けても）'
          f'（ちがう もの：{[x["f"] for x in res if not x["same"]] or "なし"}・{r.stderr[-200:]}）')
    if sp:
        check(all(x['new'] <= 0.8 * x['old'] and x['packed'] and x['unew'] * 2 <= x['uold'] for x in sp),
              f'神様馬・幻の馬：形を 作る ' + '・'.join(f'{x["f"].split("_")[-1]} {x["old"]} → {x["new"]}ms' for x in sp) + '／形を ほどく ' + '・'.join(f'{x["uold"]} → {x["unew"]}ms' for x in sp) + '（この 機械の node）')
    shutil.rmtree(hd, ignore_errors=True)
else:
    print('  （馬の 形・git・node の どれかが ない ので とばす）')

print('■ ⑤ アプリ（App Store版を localhost で アプリ版として 開く：SwiftShader の WebGL）')
if not TCA or len(os.listdir(TCA)) < 100:
    print('  （トレーニングセンターの 絵と 音が ない ので とばす）')
else:
    from playwright.sync_api import sync_playwright
    SRV = os.path.join(W, 'srv_v251b'); PORT = 8871; APP = f'http://localhost:{PORT}/APP/'
    shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
    subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
    subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, TARGET='app'))
    pth = os.path.join(SRV, 'APP', 'index.html'); html = rd(pth)
    open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
    for f in os.listdir(TCA): shutil.copy(os.path.join(TCA, f), os.path.join(SRV, 'APP', f))
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
    FAKE = re.search(r'\nFAKE = """(.*?)"""', rd('test_tc.py'), re.S).group(1)
    # WebGL の 記録：GPU に わたした 絵（大きさ・コマの 番号）・ミップマップ・シェーダーを 作った 数・消した 数・馬を 作った 時間・コマの 間
    INST = """(() => {
  window.__F = 0; window.__gaps = []; let last = 0;
  const tick = t => { window.__F++; if (last) window.__gaps.push([Math.round(last), Math.round(t - last)]); last = t; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  const G = window.__g = { tex: [], mip: [], comp: 0, link: 0, delT: 0, delB: 0, create: [] }, SZ = new WeakMap(), P = WebGLRenderingContext.prototype;
  const TI = P.texImage2D; P.texImage2D = function () { const a = arguments[arguments.length - 1], w = a ? (a.naturalWidth || a.width || 0) : 0, h = a ? (a.naturalHeight || a.height || 0) : 0;
    const b = this.getParameter(this.TEXTURE_BINDING_2D); if (b) SZ.set(b, Math.max(w, h)); const t = performance.now(); const r = TI.apply(this, arguments);
    G.tex.push({ w, h, f: window.__F, t: Math.round(t), d: Math.round(performance.now() - t), src: a && a.src ? a.src.split('/').pop() : '' }); return r; };
  const GM = P.generateMipmap; P.generateMipmap = function () { const b = this.getParameter(this.TEXTURE_BINDING_2D), t = performance.now(); const r = GM.apply(this, arguments); G.mip.push({ s: (b && SZ.get(b)) || 0, f: window.__F, t: Math.round(t), d: Math.round(performance.now() - t) }); return r; };
  const CS = P.compileShader; P.compileShader = function () { G.comp++; return CS.apply(this, arguments); };
  const LP = P.linkProgram; P.linkProgram = function () { G.link++; return LP.apply(this, arguments); };
  const DT = P.deleteTexture; P.deleteTexture = function () { G.delT++; return DT.apply(this, arguments); };
  const DB = P.deleteBuffer; P.deleteBuffer = function () { G.delB++; return DB.apply(this, arguments); };
  let th; Object.defineProperty(window, 'TCHorse', { configurable: true, get() { return th; }, set(v) { th = v; const c0 = v.create, cs = v.createSteps, uz = v.unz;
    v.create = function () { const t = performance.now(); const r = c0.apply(this, arguments); G.create.push({ d: Math.round(performance.now() - t), nv: arguments[1] && arguments[1].v, f: window.__F, t: Math.round(t), steps: [] }); return r; };
    v.unz = function () { const t = performance.now(); const r = uz.apply(this, arguments); (G.unz = G.unz || []).push({ d: Math.round(performance.now() - t), f: window.__F }); return r; };
    if (cs) v.createSteps = function () { const it = cs.apply(this, arguments), rec = { d: 0, nv: arguments[1] && arguments[1].v, f: window.__F, t: Math.round(performance.now()), steps: [] }; G.create.push(rec);
      return { next() { const t = performance.now(); const r = it.next(); const d = performance.now() - t; rec.steps.push({ d: Math.round(d), f: window.__F }); rec.d += d; if (r.done) rec.d = Math.round(rec.d); return r; } }; }; } });
})();"""
    G0 = "() => { const g = window.__g; g.tex = []; g.mip = []; g.comp = g.link = g.delT = g.delB = 0; g.create = []; g.unz = []; window.__gaps = []; }"
    HS = "() => { const h = TCApp._t.horses(); return { key: h.key, keys: h.keys.slice().sort(), loading: h.loading, field: h.field.slice().sort(), tex: !!(h.ho && h.ho.tex), ntex: !!(h.ho && h.ho.ntex), gone: !!(h.ho && h.ho.gone) }; }"
    RUN = "async (k) => { const t = performance.now(); window.__run0 = t; if (k) await TCApp._t.startVisit(k); else await TCApp._t.endVisit(); return Math.round(performance.now() - t); }"
    TEXP = """() => { const h = TCApp._t.horses().ho, gl = h.gl, an = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
  const q = t => { gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, t); const r = [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER, gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].map(k => gl.getTexParameter(gl.TEXTURE_2D, k));
    if (an) r.push(gl.getTexParameter(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT)); gl.activeTexture(gl.TEXTURE0); return r; };
  const want = [gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR, gl.CLAMP_TO_EDGE, gl.CLAMP_TO_EDGE]; if (an) want.push(Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  return { c: q(h.tex), n: q(h.ntex), want }; }"""
    RGBCMP = """async () => {
  const m = await (await fetch('tc_horse_bk_kamisama2.json')).json(), out = [];
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const gl = cv.getContext('webgl', { preserveDrawingBuffer: true, premultipliedAlpha: false, alpha: false, antialias: false, depth: false });
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, P = gl.createProgram();
  gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=p*0.5+0.5;gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(P, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 o;uniform float k;void main(){gl_FragColor=vec4(texture2D(t,o+v*k).rgb,1.);}')); gl.linkProgram(P); gl.useProgram(P);
  const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  let nz = true;
  for (const src of [m.tex, m.ntex]) {
    const im = new Image(); im.src = src; await im.decode();
    const mk = f => { const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return tx; };
    const draw = (tx, k) => { gl.bindTexture(gl.TEXTURE_2D, tx); gl.uniform1f(gl.getUniformLocation(P, 'k'), k); gl.uniform2f(gl.getUniformLocation(P, 'o'), (1 - k) * 0.4, (1 - k) * 0.35); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      const px = new Uint8Array(256 * 256 * 4); gl.readPixels(0, 0, 256, 256, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
    const a = mk(gl.RGB), b = mk(gl.RGBA);
    for (const k of [1, 0.25, 0.0625]) { const pa = draw(a, k), pb = draw(b, k); let d = 0, s = 0; for (let i = 0; i < pa.length; i++) { if (pa[i] !== pb[i]) d++; if (i % 4 !== 3) s += pa[i]; } if (!s) nz = false; out.push({ k, diff: d }); }
    gl.deleteTexture(a); gl.deleteTexture(b);
  }
  return { r: out, nz, tex: [m.tex, m.ntex] };
}"""
    GAPS = "(a) => { const g = window.__gaps.filter(x => x[0] >= a); return { max: Math.max(0, ...g.map(x => x[1])), n: g.length, over100: g.filter(x => x[1] > 100).length }; }"

    def gate(pg):
        g = pg.locator('#gate')
        for _ in range(40):
            if not g.count() or g.evaluate('e => e.hidden'): return
            try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
            except Exception: pass
            pg.wait_for_timeout(150)

    def tc_open(pg):
        pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(600)
        pg.locator('#tcFab').click()
        pg.wait_for_function("() => window.TCApp && document.querySelector('#tcOv.on') && !document.querySelector('#tcOv .tcld')", timeout=120000)

    errs = []
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
            # ---- A：いつもの 馬で 開く → 神様馬・幻の馬が 来る → 帰る ----
            ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
            ctx.add_init_script(FAKE); ctx.add_init_script(INST)
            pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            tc_open(pg); pg.wait_for_timeout(4000)
            h0 = pg.evaluate(HS); NK = h0['key']; tod = pg.evaluate("TCApp._t.fieldName()")
            check(NK and not NK.startswith(('kamisama', 'maboroshi')) and h0['keys'] == [NK] and h0['tex'] and h0['ntex'] and h0['field'] == [tod],
                  f'はじめは いつもの 馬（{NK}）・色と でこぼこの 絵が 入って いる・背景は {tod}')
            pg.evaluate("() => { window.__h0 = TCApp._t.horses().ho; }")
            cmp = pg.evaluate(RGBCMP)
            check(cmp and all(x['diff'] == 0 for x in cmp['r']) and len(cmp['r']) == 6 and cmp['nz'],
                  f'絵を RGBA で わたしても 見え方は 同じ：神様馬の 色・でこぼこの 絵を RGB と RGBA で 描き くらべ（4096 → 256・1024・4096 の 大きさ・ミップマップ）ちがう 点 {[x["diff"] for x in cmp["r"]]}（{cmp["tex"]}）')
            for kind, fld in (('kamisama', 'divine'), ('maboroshi', 'abyss')):
                name = {'kamisama': '神様馬', 'maboroshi': '幻の馬'}[kind]
                pg.evaluate(G0); dt = pg.evaluate(RUN, kind); t0 = pg.evaluate('window.__run0'); pg.wait_for_timeout(2500)
                g = pg.evaluate("() => JSON.parse(JSON.stringify(window.__g))"); h1 = pg.evaluate(HS); gp = pg.evaluate(GAPS, t0)
                bt = [x for x in g['tex'] if max(x['w'], x['h']) >= 2048]; bm = [x for x in g['mip'] if x['s'] >= 2048]
                cs = g['create'][0]['steps'] if g['create'] else []
                seq = [x['f'] for x in (g.get('unz') or [])[:1]] + [x['f'] for x in cs] + [x['f'] for x in sorted(bt + bm, key=lambda x: x['t'])]
                check(len(g['create']) == 1 and len(cs) == 6 and len(bt) == 2 and len(bm) == 2 and len(seq) == 11 and all(a < b_ for a, b_ in zip(seq, seq[1:])),
                      f'{name}が 来る：形を ほどく → 形を 作る（6回）→ 色の 絵 → ミップマップ → でこぼこの 絵 → ミップマップ を ぜんぶ 別の コマで（コマの 番号 {seq}・4096 の 絵 {len(bt)}まい）')
                check(g['comp'] == 0 and g['link'] == 0 and pg.evaluate("() => { const a = TCApp._t.horses().ho, b = window.__h0; return a.P === b.P && a.S === b.S && a.G === b.G && a.PS === b.PS && a !== b; }"),
                      f'{name}：シェーダーは 作り直さない（組み立て {g["comp"]}回・つなぐ {g["link"]}回）・いつもの 馬と 同じ ものを 使う')
                cr = g['create'][0]['d'] if g['create'] else None; mx = max([x['d'] for x in cs] or [0]); uzd = [x['d'] for x in (g.get('unz') or [])]
                check(cr is not None and cr < 400 and mx < 120, f'{name}の 形を 作る 時間 {cr}ms（1コマで いちばん 長い {mx}ms：{[x["d"] for x in cs]}・ほどく {uzd}ms。第4.250版は 神様馬で 約1000ms を 1コマで）')
                tp = pg.evaluate(TEXP)
                check(h1['key'].startswith(kind + ':') and h1['keys'] == sorted([NK, h1['key']]) and h1['tex'] and h1['ntex'] and not h1['gone'] and tp['c'] == tp['want'] and tp['n'] == tp['want'] and fld in h1['field'] and tod in h1['field'],
                      f'{name}に かわった・いつもの 馬は とって おく（{h1["keys"]}）・絵の 設定は 前と 同じ（ミップマップ・ななめでも くっきり {tp["c"]}）・背景 {h1["field"]}')
                print(f'    （{name}が 来る：await {dt}ms・コマの 間 いちばん 長い {gp["max"]}ms・100ms より 長い コマ {gp["over100"]}／{gp["n"]}・GPU に わたす {[x["d"] for x in bt]}ms・ミップマップ {[x["d"] for x in bm]}ms）')
                pg.evaluate("() => { window.__hv = TCApp._t.horses().ho; }")
                pg.evaluate(G0); dt = pg.evaluate(RUN, None); t0 = pg.evaluate('window.__run0'); pg.wait_for_timeout(2500)
                g = pg.evaluate("() => JSON.parse(JSON.stringify(window.__g))"); h2 = pg.evaluate(HS); gp = pg.evaluate(GAPS, t0)
                check(dt < 200 and not g['tex'] and not g['create'] and g['comp'] == 0 and pg.evaluate("() => TCApp._t.horses().ho === window.__h0"),
                      f'{name}が 帰る：いつもの 馬は とって おいた ものを その まま（{dt}ms・GPU に わたす 絵 {len(g["tex"])}まい・形を 作る {len(g["create"])}回）・背景も とって おいた もの')
                check(h2['key'] == NK and h2['keys'] == [NK] and pg.evaluate("() => !!window.__hv.gone && !window.__hv.tex && !window.__hv.ntex") and g['delT'] >= 2 and g['delB'] >= 5,
                      f'{name}の 形と 絵は 消す（GPU の メモリ：絵 {g["delT"]}まい・形 {g["delB"]}こ）・のこるのは いつもの 馬 だけ')
                print(f'    （{name}が 帰る：コマの 間 いちばん 長い {gp["max"]}ms・100ms より 長い コマ {gp["over100"]}／{gp["n"]}）')
            ctx.close()
            # ---- B：幻の馬が いる 時に 開く → いつもの 馬と 背景を 先に 読む → 帰る ----
            ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
            ctx.add_init_script(FAKE); ctx.add_init_script(INST)
            ctx.add_init_script("try { if (!sessionStorage.getItem('v251b')) { sessionStorage.setItem('v251b', '1'); localStorage.setItem('tengel.tc', JSON.stringify({ v: 1, visit: { kind: 'maboroshi', until: Date.now() + 9 * 60000, el: 0 } })); } } catch (e) { }")
            pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            tc_open(pg); t_open = pg.evaluate('performance.now()')
            h0 = pg.evaluate(HS)
            check(h0['key'].startswith('maboroshi:') and h0['keys'] == [h0['key']] and h0['field'] == ['abyss'], f'幻の馬が いる 時に 開く → 幻の馬（{h0["keys"]}・背景 {h0["field"]}）')
            try: pg.wait_for_function("() => { const h = TCApp._t.horses(); return h.keys.length === 2 && h.field.length === 2 && !h.loading.length; }", timeout=30000); ok = True
            except Exception: ok = False
            g = pg.evaluate("() => JSON.parse(JSON.stringify(window.__g))"); h1 = pg.evaluate(HS); tod = pg.evaluate("(() => { const h = new Date().getHours(); return h >= 7 && h < 16 ? 'morning' : h >= 16 && h < 19 ? 'evening' : 'night'; })()")
            nk = [k for k in h1['keys'] if not k.startswith('maboroshi')]
            c2 = [x for x in g['create'] if x['t'] >= t_open - 50]
            check(ok and len(nk) == 1 and h1['key'] == h0['key'] and sorted(h1['field']) == sorted(['abyss', tod]) and len(c2) == 1 and c2[0]['t'] - t_open >= 2500,
                  f'少し あとに いつもの 馬（{nk}）と いつもの 背景（{tod}）を 先に 読んで おく（開いて {round(c2[0]["t"] - t_open) if c2 else None}ms あと・幻の馬は そのまま）')
            pg.evaluate(G0); dt = pg.evaluate(RUN, None); pg.wait_for_timeout(1500)
            g = pg.evaluate("() => JSON.parse(JSON.stringify(window.__g))"); h2 = pg.evaluate(HS)
            check(dt < 200 and not g['tex'] and not g['create'] and nk and h2['key'] == nk[0] and h2['keys'] == nk and h2['tex'] and h2['ntex'],
                  f'幻の馬が 帰る：先に 読んだ いつもの 馬と 背景を その まま（{dt}ms・GPU に わたす 絵 {len(g["tex"])}まい・形を 作る {len(g["create"])}回）')
            check(not errs, f'ページの エラー なし（{errs[:3]}）')
            b.close()
    finally:
        srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)

print()
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
