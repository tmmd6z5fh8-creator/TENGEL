# 第4.245版の テスト（まさちゃん 2026/11/29 11:50「プチュン音だけ気にかかってて、元々あった演出の音に近づけて作成してもらってたから、オリジナルで作成しようか迷ってる」
#   → 11:52「お願い！あと、オリジナルで作成してみてくれない！」→ 12:07「Cにして！音が切れるとことか綺麗にしてくれたらめちゃくちゃいい！もう一つの方は！」→ 12:09「ごめん！やっぱりAにして！」）
#   ① 激馬熱馬の プチュンの 音を テンゲルの オリジナル「電撃ブラックアウト」（tc_se_gk_pchun2.m4a：kisekae/tc/snd/sfx_pchun_alt.py の A）に。
#      見本の 音も 測った 数字も 使わない・流れ（0秒で 線と いっしょ・1.67秒で 切れる）と 大きさ（−17.6 dBA）は 前と 同じ・切れる 所は なめらか（0.04秒 cos）＋ 切れた あとの こだまは すぐ 消す
#   ② 前の 音（tc_se_gk_pchun.m4a）は アプリに 入れない（もとの フォルダには 残す）・PUSH も お世話チャレンジの 馬バレも 新しい 音（tc_fx.js の GK.sePc・tc_drop.js の gk_pchun2・tc_app.js の GEKI_SE）
#   ③ 12:07「もう一つの方は！」→ 12:24「青白いプチュン違うやつ何個か出してみて！低音が入ってる方がいいな！あと振動音！」→ 12:36「qで！」：
#      青白い プチュン（極ど的中・チケットの 扉・ルーレットの 高い 方）の 音を オリジナルの「ガガガ振動」（sfx_sdp2.m4a：kisekae/tc/snd/sfx_sdp_alt.py の Q）に。
#      ズンッ ＋ ガガガガッ（28回／秒・だんだん 小さく）→ 深い ブーン ＋ チリチリ → ギュウン↓ ＋ ガガガ → 0.8秒で きれいに 切れる。電話の スピーカーで 聞こえる 大きさは 前の 音と 同じ。
#      的中の 演出（kisekae/build_fx.py の SFX['sdp']）と トレーニングセンター（tc_fx.js・tc_app.js）の 両方。前の sfx_sdp.m4a は アプリに 入れない
#   第4.246版（14:24「やっぱり青白プチュンの音、qからpに変更できる？」）：青白い プチュンは P（重低音フリーズ ＝ sfx_sdp3.m4a：test_v246.py）に かえた。
#      ここでは Q（sfx_sdp2.m4a）を 記録として 見る（もとの フォルダに 残る・作り直すと 1バイトも 同じ・音の 中身）・アプリには もう 入らない
#   第4.251版（11/30 00:56「やっぱり激馬熱馬のプチュン音のやつAじゃなくてCにして！」・01:06「青白プチュン音をpからxに変更して！」）：
#      激馬熱馬の プチュンは 同じ 道具の C（重低音インパクト ＝ tc_se_gk_pchun3.m4a）・青白い プチュンは X（青い稲妻 ＝ sfx_sdp4.m4a）に かえた（test_v251.py）。
#      ここでは A（tc_se_gk_pchun2.m4a）も 記録として 見る（もとの フォルダに 残る・作り直すと 1バイトも 同じ・音の 中身）・アプリには もう 入らない
#   python3 test_v245.py
import hashlib, json, os, re, shutil, subprocess, sys, tempfile
import numpy as np
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, W); sys.path.insert(0, os.path.join(W, 'kisekae', 'tc', 'snd'))
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


nocom = lambda s: re.sub(r'(?m)^\s*//.*$', '', s)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
import loud
import assets_dir as AD
SR = 44100
NEW, OLD = 'tc_se_gk_pchun2.m4a', 'tc_se_gk_pchun.m4a'

print('■ ① 音を 作る 道具（sfx_pchun_alt.py）')
sa = open('kisekae/tc/snd/sfx_pchun_alt.py', encoding='utf8').read()
fx = nocom(open('tc/tc_fx.js', encoding='utf8').read()); dr = nocom(open('tc/tc_drop.js', encoding='utf8').read()); ap = nocom(open('tc/tc_app.js', encoding='utf8').read())
gk = re.search(r"const GK = \{[^}]*dark: ([0-9.]+)", fx); pcd = re.search(r'PC_DARK = ([0-9.]+)', dr)
check("APP = dict(a='tc_se_gk_pchun2.m4a', c='tc_se_gk_pchun3.m4a')" in sa and re.search(r'^L = 1\.67\b', sa, re.M) and gk and pcd and float(gk.group(1)) == float(pcd.group(1)) == 1.67
      and "return chop(out, L, 0.04, True)" in sa and "out = chop(out, L, 0.04, True)" in sa and "if k in ('a', 'c'):" in sa and 'np.exp(-np.maximum(0, tg - g0) / 0.035)' in sa,
      f'A（電撃ブラックアウト）を 作れる まま（第4.251版から アプリは C：test_v251）・切れる 時は 1.67秒（tc_fx.js の GK.dark・tc_drop.js の PC_DARK と 同じ）・切れる 所は 0.04秒 cos・切れた あとの こだまは 0.035秒で 消す')
check('見本も 測った 数字も 使わず' in sa and 'f0_main' not in sa and '7224' not in sa and '0.355' not in sa and 'import sfx_geki' not in sa and 'from sfx_geki' not in sa,
      'オリジナル：見本を 測った 形（sfx_geki.py の f0_main・7.2kHz の チュ・0.355秒の こだま）は 使って いない')
try: TCA = AD.adir('tc_assets')
except Exception: TCA = None
MAS = os.path.join(W, 'ios', 'tc_assets')
HAVE = os.path.isfile(os.path.join(MAS, NEW))
if HAVE:
    tmp = tempfile.mkdtemp()
    subprocess.run(['python3', 'kisekae/tc/snd/sfx_pchun_alt.py', tmp, 'app'], check=True, stdout=subprocess.DEVNULL)
    check(sha(os.path.join(tmp, NEW)) == sha(os.path.join(MAS, NEW)), f'作り直すと 1バイトも 同じ（もとの フォルダの {NEW}）')
    shutil.rmtree(tmp, ignore_errors=True)
    lite = os.path.join(W, 'ios', 'lite', 'tc_assets')
    check(not os.path.exists(os.path.join(lite, NEW)) and not os.path.exists(os.path.join(lite, OLD)) and os.path.isfile(os.path.join(MAS, OLD)) and os.path.isfile(os.path.join(MAS, NEW)),
          f'A（{NEW}）も 前の 音（{OLD}）も 軽い 版から 外れた（第4.251版から C）・もとの フォルダには 残る（消さない）')
    fs = os.listdir(MAS)
    check({OLD, NEW} <= AD.superseded('tc_assets', fs) and 'tc_se_gk_pchun3.m4a' not in AD.superseded('tc_assets', fs), f'assets_dir.superseded：{OLD}・{NEW} は アプリに 入れない（C の tc_se_gk_pchun3.m4a は 入れる）')

    print('■ ① 音の 中身（m4a を ほどいて 測る）')
    y = loud.read(os.path.join(MAS, NEW)); m = loud.mono(y); n = y.shape[1]
    t, d = loud.series(y, SR, 0.125, 0.01)
    lev = lambda a, b: 10 * np.log10(np.mean(m[int(a * SR):int(b * SR)] ** 2) + 1e-12)
    top = max(lev(i * 0.01, i * 0.01 + 0.125) for i in range(150))
    pk = float(np.abs(y).max())
    check(1.85 <= n / SR <= 2.0 and abs(loud.dba(y, SR) - (-17.6)) <= 0.7 and pk <= 0.75,
          f'長さ {n / SR:.2f}秒・聞こえる 大きさ {loud.dba(y, SR):.1f} dBA（前の 音と 同じ −17.6）・山 {pk:.2f}（m4a に しても 0.75 まで）')
    old = loud.read(os.path.join(MAS, OLD))
    check(abs(loud.dba(old, SR) - loud.dba(y, SR)) <= 0.7, f'前の 音と 大きさが そろう（{loud.dba(old, SR):.1f} ↔ {loud.dba(y, SR):.1f} dBA）')
    pre, cut, after = lev(1.50, 1.62), lev(1.68, 1.72), lev(1.74, 1.90)
    check(pre - top >= -10 and after - top <= -38 and cut < pre - 12,
          f'1.67秒で きれいに 切れる：切れる 前（1.50〜1.62秒）{pre - top:.1f} dB → 切れた すぐ あと（1.68〜1.72）{cut - top:.1f} dB → こだまも 消える（1.74〜1.90）{after - top:.1f} dB')
    # 切れる 所に デジタルの ブチッが ない（2kHz より 上の 音が 1.66〜1.69秒で とび出さない：プツンは 0.6ms で 立ち上がる 小さな 音）
    import amb
    hi = amb.hp(amb.hp(m, 2000, 2), 2000, 2); hl = lambda a, b: 10 * np.log10(np.mean(hi[int(a * SR):int(b * SR)] ** 2) + 1e-12)
    check(hl(1.66, 1.69) <= hl(1.40, 1.60) + 3, f'切れる 所の 高い 音（2kHz〜）{hl(1.66, 1.69):.1f} dB ≦ その 前 {hl(1.40, 1.60):.1f} dB ＋3（ブチッと 鳴らない）')
    # 電話の スピーカーでも 聞こえる（250Hz より 下を 切っても 大きさが ほぼ 同じ）
    ph = amb.hp(amb.hp(m, 250, 2), 250, 2)
    check(loud.dba(ph, SR) >= loud.dba(m, SR) - 1.5, f'電話の スピーカー（250Hz より 下を 切る）でも {loud.dba(ph, SR):.1f} dBA（全体 {loud.dba(m, SR):.1f}）')
else:
    print('  （もとの フォルダに 音が ない ので とばす）')

print('■ ③ 青白い プチュン（sfx_sdp_alt.py の Q ＝ sfx_sdp2.m4a）')
sd = open('kisekae/tc/snd/sfx_sdp_alt.py', encoding='utf8').read(); gf = open('kisekae/gen_fx.py', encoding='utf8').read(); bf = open('kisekae/build_fx.py', encoding='utf8').read()
fzt = re.search(r'^FZ_T = dict\(B=([0-9.]+), W=([0-9.]+), Z=([0-9.]+)', gf, re.M); pch = re.search(r'const PCH = \{ dark: ([0-9.]+), len: ([0-9.]+)', fx)
tt_ = re.search(r'^T_B, T_S, T_W, T_Z, T_D = ([0-9.]+), ([0-9.]+), ([0-9.]+), ([0-9.]+), ([0-9.]+)', sd, re.M)
check("APP = dict(q='sfx_sdp2.m4a'" in sd and fzt and pch and tt_ and float(tt_.group(2)) == float(fzt.group(1)) and float(tt_.group(3)) == float(fzt.group(2)) and float(tt_.group(4)) == float(fzt.group(3))
      and float(tt_.group(5)) == 0.8 and float(pch.group(1)) == 0.82 and "return ending(out, T_D, 0.03)" in sd[sd.index('def cand_q'):sd.index('def cand_r')],
      f'Q（ガガガ振動）を アプリの 音に・絵の 時刻（gen_fx.py の FZ_T：青い 画面 {fzt.group(1) if fzt else None}・線 {fzt.group(2) if fzt else None}・ちぢむ {fzt.group(3) if fzt else None}）と 同じ・0.8秒で cos で 切る（真っ暗 0.82秒の すぐ 前）')
check("sd='sfx_sd.m4a', sdp='sfx_sdp4.m4a'," in bf and 'sfx_sdp.m4a' not in nocom(fx) + ap and "'sfx_sdp2.m4a'" not in nocom(fx) + ap,
      '的中の 演出（build_fx.py の SFX.sdp：極ど的中）・トレーニングセンター（チケットの 扉・ルーレットの 高い 方・先に 読む 音）に 前の sfx_sdp.m4a は ない（第4.246版から P ＝ sfx_sdp3.m4a：test_v246・第4.251版から X ＝ sfx_sdp4.m4a：test_v251）')
FXM = os.path.join(W, 'ios', 'fx_assets')
if os.path.isfile(os.path.join(FXM, 'sfx_sdp2.m4a')):
    tmp = tempfile.mkdtemp()
    subprocess.run(['python3', 'kisekae/tc/snd/sfx_sdp_alt.py', tmp, 'app'], check=True, stdout=subprocess.DEVNULL)
    check(sha(os.path.join(tmp, 'sfx_sdp2.m4a')) == sha(os.path.join(FXM, 'sfx_sdp2.m4a')), '作り直すと 1バイトも 同じ（もとの フォルダの sfx_sdp2.m4a）')
    shutil.rmtree(tmp, ignore_errors=True)
    lfx = os.path.join(W, 'ios', 'lite', 'fx_assets'); ffs = os.listdir(FXM)
    check(not os.path.exists(os.path.join(lfx, 'sfx_sdp2.m4a')) and not os.path.exists(os.path.join(lfx, 'sfx_sdp.m4a')) and os.path.isfile(os.path.join(FXM, 'sfx_sdp.m4a'))
          and {'sfx_sdp.m4a', 'sfx_sdp2.m4a'} <= AD.superseded('fx_assets', ffs),
          '前の sfx_sdp.m4a も Q の sfx_sdp2.m4a も アプリ・軽い 版に 入らない（第4.246版から P）・もとの フォルダには 残す（assets_dir の FX_NEW）')
    import amb
    from scipy.signal import hilbert
    q = loud.read(os.path.join(FXM, 'sfx_sdp2.m4a')); qm = loud.mono(q); prev = loud.read(os.path.join(FXM, 'sfx_sdp.m4a'))
    phone = lambda v: loud.dba(amb.hp(amb.hp(loud.mono(v), 250, 2), 250, 2), SR)
    check(0.95 <= q.shape[1] / SR <= 1.1 and abs(phone(q) - phone(prev)) <= 0.7 and float(np.abs(q).max()) <= 0.62,
          f'長さ {q.shape[1] / SR:.2f}秒・電話の スピーカーで 聞こえる 大きさ {phone(q):.1f} dBA（前の 音 {phone(prev):.1f}）・山 {float(np.abs(q).max()):.2f}（m4a で 0.62 まで）')
    sp = np.abs(np.fft.rfft(qm)) ** 2; fr = np.fft.rfftfreq(len(qm), 1 / SR); low = sp[fr < 150].sum() / sp.sum()
    sp0 = np.abs(np.fft.rfft(loud.mono(prev))) ** 2; fr0 = np.fft.rfftfreq(len(loud.mono(prev)), 1 / SR); low0 = sp0[fr0 < 150].sum() / sp0.sum()
    check(low >= 0.6 and low > low0 + 0.2, f'低音が 入って いる：150Hz より 下の 音の 割合 {low:.0%}（前の 音 {low0:.0%}）')
    seg = amb.bp(qm[:int(0.42 * SR)], 250, 1600, 2); env = np.abs(hilbert(seg)); env = env - env.mean()
    es = np.abs(np.fft.rfft(env * np.hanning(len(env)))); ef = np.fft.rfftfreq(len(env), 1 / SR)
    band = (ef >= 20) & (ef <= 36); rest = (ef >= 4) & (ef <= 120) & ~band
    fpk = float(ef[band][np.argmax(es[band])])
    check(es[band].max() >= 3 * np.median(es[rest]) and 24 <= fpk <= 32, f'振動音：はじめの 0.42秒の 大きさが 1秒に {fpk:.0f}回 ゆれる（ガガガガッ：28回／秒）')
    lv = lambda a, b: 10 * np.log10(np.mean(qm[int(a * SR):int(b * SR)] ** 2) + 1e-12)
    topq = max(lv(i * 0.01, i * 0.01 + 0.06) for i in range(80))
    check(lv(0.70, 0.78) - topq >= -14 and lv(0.84, 0.98) - topq <= -38, f'0.8秒で きれいに 切れる：切れる 前（0.70〜0.78）{lv(0.70, 0.78) - topq:.1f} dB → あと（0.84〜0.98）{lv(0.84, 0.98) - topq:.1f} dB')
else:
    print('  （もとの フォルダに 音が ない ので とばす）')

print('■ ② アプリの コード')
check("sePc: 'tc_se_gk_pchun3.m4a'" in fx and "if (!cm) se('gk_pchun3');" in dr and "const GEKI_SE = ['tc_se_gk_pchun3.m4a', 'tc_se_gk_heaven.m4a', 'tc_se_gk_tedeen.m4a'];" in ap
      and "tc_se_gk_pchun.m4a" not in fx + dr + ap and "tc_se_gk_pchun2.m4a" not in fx + dr + ap and "'gk_pchun'" not in dr and "'gk_pchun2'" not in dr,
      'PUSH（tc_fx.js の GK.sePc）・お世話チャレンジの 馬バレ（tc_drop.js）・先に 読む 音（tc_app.js の GEKI_SE）は ぜんぶ 新しい 音（第4.251版から C ＝ tc_se_gk_pchun3.m4a・A も 前の 音も 鳴らない）')
src = subprocess.run(['git', 'grep', '-l', "tc_se_gk_pchun\\.m4a", '--', '*.js', '*.html', '*.swift'], capture_output=True, text=True).stdout.split()
left = [f for f in src if not f.startswith(('test', 'kisekae/')) and 'tc_se_gk_pchun.m4a' in nocom(open(f, encoding='utf8').read())]
check(not left, f'アプリの コードに 前の 音の 名前は 残って いない（コメントの 記録 だけ：{src}・コード {left}）')

print()
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
