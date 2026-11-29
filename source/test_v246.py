# 第4.246版の テスト（まさちゃん 2026/11/29 14:24「やっぱり青白プチュンの音、qからpに変更できる？」）
#   青白い プチュン（極ど的中・チケットの 扉・ルーレットの 高い 方）の 音を、第4.245版の Q「ガガガ振動」（sfx_sdp2.m4a）から
#   同じ 道具（kisekae/tc/snd/sfx_sdp_alt.py）の P「重低音フリーズ」（sfx_sdp3.m4a）に かえる：
#     ドゥンッ（重い 一撃）＋ ヴヴヴヴ（画面が ふるえる：1秒に 32回）→ ブォン → 線の 電気の うなり → ドゥゥゥン↓ → 0.8秒で 切れて 真っ暗で 小さく ドッ
#   ・まさちゃんが 聞きくらべの ページで 聞いた P と 1バイトも 同じ ファイル（作り直しても 同じ）
#   ・電話の スピーカーで 聞こえる 大きさは 前の 音（sfx_sdp.m4a・Q）と 同じ
#   ・的中の 演出（kisekae/build_fx.py の SFX['sdp']）と トレーニングセンター（tc/tc_fx.js・tc/tc_app.js）の 両方
#   ・Q（sfx_sdp2.m4a）と 前の 音（sfx_sdp.m4a）は アプリに 入れない（もとの フォルダには 残す：assets_dir の FX_NEW）
#   第4.251版（11/30 01:06「青白プチュン音をpからxに変更して！」）：同じ 道具の X（青い稲妻 ＝ sfx_sdp4.m4a：test_v251.py）に かえた。
#      ここでは P（sfx_sdp3.m4a）を 記録として 見る（もとの フォルダに 残る・作り直すと 1バイトも 同じ・音の 中身）・アプリには もう 入らない
#   python3 test_v246.py
import hashlib, os, re, shutil, subprocess, sys, tempfile
import numpy as np
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, W); sys.path.insert(0, os.path.join(W, 'kisekae', 'tc', 'snd'))
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


nocom = lambda s: re.sub(r'(?m)^\s*//.*$', '', s)
pycom = lambda s: re.sub(r'(?m)#.*$', '', s)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
import loud
import assets_dir as AD
SR = 44100
NEW, Q, OLD = 'sfx_sdp3.m4a', 'sfx_sdp2.m4a', 'sfx_sdp.m4a'

print('■ 音を 作る 道具（sfx_sdp_alt.py の P）')
sd = open('kisekae/tc/snd/sfx_sdp_alt.py', encoding='utf8').read(); gf = open('kisekae/gen_fx.py', encoding='utf8').read()
fx = nocom(open('tc/tc_fx.js', encoding='utf8').read()); ap = nocom(open('tc/tc_app.js', encoding='utf8').read()); bf = open('kisekae/build_fx.py', encoding='utf8').read()
fzt = re.search(r'^FZ_T = dict\(B=([0-9.]+), W=([0-9.]+), Z=([0-9.]+)', gf, re.M); pch = re.search(r'const PCH = \{ dark: ([0-9.]+), len: ([0-9.]+)', fx)
tt_ = re.search(r'^T_B, T_S, T_W, T_Z, T_D = ([0-9.]+), ([0-9.]+), ([0-9.]+), ([0-9.]+), ([0-9.]+)', sd, re.M)
cp = sd[sd.index('def cand_p'):sd.index('def cand_q')]
check("APP = dict(q='sfx_sdp2.m4a', p='sfx_sdp3.m4a', x='sfx_sdp4.m4a')" in sd and fzt and pch and tt_ and [float(x) for x in tt_.groups()[1:4]] == [float(x) for x in fzt.groups()]
      and float(tt_.group(5)) == 0.8 and float(pch.group(1)) == 0.82 and 'out = ending(out, T_D, 0.03)' in cp and 'sub_hit(0.25, 70, 40, 0.02, 0.06), T_D - 0.005)' in cp
      and "CANDS = dict(x=cand_x, y=cand_y, z=cand_z, p=cand_p, q=cand_q, r=cand_r, s=cand_s)" in sd and 'default_rng(1245)' in sd,
      'P（重低音フリーズ）を 作れる まま（APP の p ＝ sfx_sdp3.m4a・Q の sfx_sdp2.m4a も・第4.251版から アプリは X ＝ sfx_sdp4.m4a）・絵の 時刻（gen_fx.py の FZ_T）と 同じ・'
      '0.8秒で cos で 切る（真っ暗 0.82秒の すぐ 前）・切れた 所で 小さく ドッ・聞きくらべの ページと 同じ 作り方（同じ 順・同じ 種 1245）')
FXM = os.path.join(W, 'ios', 'fx_assets')
if os.path.isfile(os.path.join(FXM, NEW)):
    tmp = tempfile.mkdtemp()
    subprocess.run(['python3', 'kisekae/tc/snd/sfx_sdp_alt.py', tmp, 'app'], check=True, stdout=subprocess.DEVNULL)
    check(sha(os.path.join(tmp, NEW)) == sha(os.path.join(FXM, NEW)) and sha(os.path.join(tmp, Q)) == sha(os.path.join(FXM, Q)),
          f'作り直すと 1バイトも 同じ（もとの フォルダの {NEW}・{Q} も）')
    shutil.rmtree(tmp, ignore_errors=True)
    heard = os.path.join(W, 'ios', 'tc_src', 'pchun', '青白P_重低音フリーズ.m4a')
    if os.path.isfile(heard):
        check(sha(heard) == sha(os.path.join(FXM, NEW)), 'まさちゃんが 聞いた P（素材の 青白P_重低音フリーズ.m4a）と 1バイトも 同じ')
    lfx = os.path.join(W, 'ios', 'lite', 'fx_assets'); ffs = os.listdir(FXM); sup = AD.superseded('fx_assets', ffs)
    check(not os.path.exists(os.path.join(lfx, NEW)) and not os.path.exists(os.path.join(lfx, Q)) and not os.path.exists(os.path.join(lfx, OLD))
          and os.path.isfile(os.path.join(FXM, NEW)) and os.path.isfile(os.path.join(FXM, Q)) and os.path.isfile(os.path.join(FXM, OLD)) and {NEW, Q, OLD} <= sup and 'sfx_sdp4.m4a' not in sup
          and ((NEW,), (OLD, Q)) in AD.FX_NEW and AD.FX_NEW[-1] == (('sfx_sdp4.m4a',), (OLD, Q, NEW)),
          f'P（{NEW}）・Q（{Q}）・前の 音（{OLD}）は アプリにも 軽い 版にも 入らない（第4.251版から X）・もとの フォルダには 残す（assets_dir の FX_NEW）')

    print('■ 音の 中身（m4a を ほどいて 測る）')
    import amb
    from scipy.signal import hilbert
    p = loud.read(os.path.join(FXM, NEW)); pm = loud.mono(p); q = loud.read(os.path.join(FXM, Q)); prev = loud.read(os.path.join(FXM, OLD))
    phone = lambda v: loud.dba(amb.hp(amb.hp(loud.mono(v), 250, 2), 250, 2), SR)
    pk = float(np.abs(p).max())
    check(1.0 <= p.shape[1] / SR <= 1.12 and abs(phone(p) - phone(prev)) <= 0.7 and abs(phone(p) - phone(q)) <= 0.7 and pk <= 0.62,
          f'長さ {p.shape[1] / SR:.2f}秒・電話の スピーカーで 聞こえる 大きさ {phone(p):.1f} dBA（前の 音 {phone(prev):.1f}・Q {phone(q):.1f}）・山 {pk:.2f}（m4a で 0.62 まで）')
    sp = np.abs(np.fft.rfft(pm)) ** 2; fr = np.fft.rfftfreq(len(pm), 1 / SR); low, low80 = sp[fr < 150].sum() / sp.sum(), sp[fr < 80].sum() / sp.sum()
    sp0 = np.abs(np.fft.rfft(loud.mono(prev))) ** 2; fr0 = np.fft.rfftfreq(len(loud.mono(prev)), 1 / SR); low0 = sp0[fr0 < 150].sum() / sp0.sum()
    check(low >= 0.75 and low80 >= 0.6 and low > low0 + 0.3, f'重低音：150Hz より 下の 音の 割合 {low:.0%}（80Hz より 下 {low80:.0%}・前の 音 {low0:.0%}）')
    seg = amb.bp(pm[:int(0.38 * SR)], 250, 1600, 2); env = np.abs(hilbert(seg)); env = env - env.mean()
    es = np.abs(np.fft.rfft(env * np.hanning(len(env)))); ef = np.fft.rfftfreq(len(env), 1 / SR)
    band = (ef >= 24) & (ef <= 40); rest = (ef >= 4) & (ef <= 120) & ~band; fpk = float(ef[band][np.argmax(es[band])])
    check(es[band].max() >= 3 * np.median(es[rest]) and 28 <= fpk <= 36, f'ヴヴヴヴ（画面が ふるえる）：はじめの 0.38秒の 大きさが 1秒に {fpk:.0f}回 ゆれる（32回／秒）')

    def f0(a, b):
        n = int(b * SR) - int(a * SR); s = np.abs(np.fft.rfft(pm[int(a * SR):int(b * SR)] * np.hanning(n), 1 << 16)); f = np.fft.rfftfreq(1 << 16, 1 / SR)
        m = (f > 20) & (f < 200); return float(f[m][np.argmax(s[m])])
    fa, fb = f0(0.62, 0.66), f0(0.72, 0.79)
    check(fa >= 55 and fb <= 45, f'ドゥゥゥン↓：線が ちぢむ 所（0.62秒〜）で 低い 音が {fa:.0f}Hz → {fb:.0f}Hz へ 下がる')
    lv = lambda a, b: 10 * np.log10(np.mean(pm[int(a * SR):int(b * SR)] ** 2) + 1e-12)
    top = max(lv(i * 0.01, i * 0.01 + 0.06) for i in range(80))
    check(lv(0.70, 0.78) - top >= -14 and lv(0.80, 0.84) > lv(0.78, 0.80) and lv(0.84, 0.90) - top <= -15 and lv(0.90, 0.98) - top <= -38,
          f'0.8秒で 切れる（切れる 前 0.70〜0.78秒 {lv(0.70, 0.78) - top:.1f} dB → 0.78〜0.80 {lv(0.78, 0.80) - top:.1f} dB）→ 真っ暗で 小さく ドッ（0.80〜0.84 {lv(0.80, 0.84) - top:.1f} dB）'
          f'→ すぐ 消える（0.84〜0.90 {lv(0.84, 0.90) - top:.1f} dB・0.90〜0.98 {lv(0.90, 0.98) - top:.1f} dB）')
else:
    print('  （もとの フォルダに 音が ない ので とばす）')

print('■ アプリの コード')
check("sd='sfx_sd.m4a', sdp='sfx_sdp4.m4a'," in bf and "sdp='sfx_sdp2.m4a'" not in bf and "sdp='sfx_sdp3.m4a'" not in bf and fx.count("se(o, 'sfx_sdp4.m4a', PCH_GAIN, 0)") == 3
      and "'sfx_big.m4a', 'sfx_sdp4.m4a', 'tc_se_doon.m4a', 'tc_se_boom" in ap and "'tc_se_kyuin.m4a', 'sfx_sdp4.m4a']);" in ap
      and not any(n in fx + ap for n in ("'sfx_sdp2.m4a'", "'sfx_sdp.m4a'", "'sfx_sdp3.m4a'")) and re.search(r'PCH_GAIN = 0\.85\b', fx),
      '極ど的中の 演出（build_fx.py の SFX.sdp）・トレーニングセンター（プチュン・ルーレットの 高い 方・チケットの 扉・先に 読む 音 2か所）は ぜんぶ 同じ 音（第4.251版から X）・P は もう 鳴らない・トレーニングセンターでは 前と 同じ 0.85倍')
src = subprocess.run(['git', 'grep', '-l', '-e', "sfx_sdp2\\.m4a", '-e', "sfx_sdp\\.m4a", '-e', "sfx_sdp3\\.m4a", '--', '*.js', '*.html', '*.swift', '*.py'], capture_output=True, text=True).stdout.split()
left = []
for f in src:
    if f.startswith(('test', 'kisekae/tc/snd/')) or f == 'assets_dir.py': continue
    s = open(f, encoding='utf8').read(); s = pycom(s) if f.endswith('.py') else nocom(s)
    if 'sfx_sdp2.m4a' in s or 'sfx_sdp3.m4a' in s or re.search(r"['\"]sfx_sdp\.m4a", s): left.append(f)
check(not left, f'アプリの コードに P（sfx_sdp3.m4a）・Q（sfx_sdp2.m4a）・前の 音（sfx_sdp.m4a）の 名前は 残って いない（コメントの 記録 だけ：{src}・コード {left}）')

print()
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
