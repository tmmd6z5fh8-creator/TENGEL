# 第4.245版の テスト（まさちゃん 2026/11/29 11:50「プチュン音だけ気にかかってて、元々あった演出の音に近づけて作成してもらってたから、オリジナルで作成しようか迷ってる」
#   → 11:52「お願い！あと、オリジナルで作成してみてくれない！」→ 12:07「Cにして！音が切れるとことか綺麗にしてくれたらめちゃくちゃいい！もう一つの方は！」→ 12:09「ごめん！やっぱりAにして！」）
#   ① 激馬熱馬の プチュンの 音を テンゲルの オリジナル「電撃ブラックアウト」（tc_se_gk_pchun2.m4a：kisekae/tc/snd/sfx_pchun_alt.py の A）に。
#      見本の 音も 測った 数字も 使わない・流れ（0秒で 線と いっしょ・1.67秒で 切れる）と 大きさ（−17.6 dBA）は 前と 同じ・切れる 所は なめらか（0.04秒 cos）＋ 切れた あとの こだまは すぐ 消す
#   ② 前の 音（tc_se_gk_pchun.m4a）は アプリに 入れない（もとの フォルダには 残す）・PUSH も お世話チャレンジの 馬バレも 新しい 音（tc_fx.js の GK.sePc・tc_drop.js の gk_pchun2・tc_app.js の GEKI_SE）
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
check("APP = dict(a='tc_se_gk_pchun2.m4a')" in sa and re.search(r'^L = 1\.67\b', sa, re.M) and gk and pcd and float(gk.group(1)) == float(pcd.group(1)) == 1.67
      and "return chop(out, L, 0.04, True)" in sa and "out = chop(out, L, 0.04, True)" in sa and "if k in ('a', 'c'):" in sa and 'np.exp(-np.maximum(0, tg - g0) / 0.035)' in sa,
      f'A（電撃ブラックアウト）を アプリの 音に・切れる 時は 1.67秒（tc_fx.js の GK.dark・tc_drop.js の PC_DARK と 同じ）・切れる 所は 0.04秒 cos・切れた あとの こだまは 0.035秒で 消す')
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
    check(os.path.isfile(os.path.join(lite, NEW)) and sha(os.path.join(lite, NEW)) == sha(os.path.join(MAS, NEW)) and not os.path.exists(os.path.join(lite, OLD)) and os.path.isfile(os.path.join(MAS, OLD)),
          f'軽い 版にも 同じ ファイル・前の 音（{OLD}）は 軽い 版から 外れた・もとの フォルダには 残る（消さない）')
    fs = os.listdir(MAS)
    check(OLD in AD.superseded('tc_assets', fs) and NEW not in AD.superseded('tc_assets', fs), f'assets_dir.superseded：{OLD} は アプリに 入れない')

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

print('■ ② アプリの コード')
check("sePc: 'tc_se_gk_pchun2.m4a'" in fx and "if (!cm) se('gk_pchun2');" in dr and "const GEKI_SE = ['tc_se_gk_pchun2.m4a', 'tc_se_gk_heaven.m4a', 'tc_se_gk_tedeen.m4a'];" in ap
      and "tc_se_gk_pchun.m4a" not in fx + dr + ap and "'gk_pchun'" not in dr,
      'PUSH（tc_fx.js の GK.sePc）・お世話チャレンジの 馬バレ（tc_drop.js）・先に 読む 音（tc_app.js の GEKI_SE）は ぜんぶ 新しい 音')
src = subprocess.run(['git', 'grep', '-l', "tc_se_gk_pchun\\.m4a", '--', '*.js', '*.html', '*.swift'], capture_output=True, text=True).stdout.split()
left = [f for f in src if not f.startswith(('test', 'kisekae/')) and 'tc_se_gk_pchun.m4a' in nocom(open(f, encoding='utf8').read())]
check(not left, f'アプリの コードに 前の 音の 名前は 残って いない（コメントの 記録 だけ：{src}・コード {left}）')

print()
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
