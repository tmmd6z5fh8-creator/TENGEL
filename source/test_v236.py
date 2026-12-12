# 第4.236版の テスト（まさちゃん 2026/11/28 10:28「赤丸のルーレットの確率あと50ずつ増やして当たりにくくできる？ その下のチケット扉と特化ゾーンは70ずつ増やして！」
#   ・画像：トレーニングセンターの 説明書の 表（ルーレット 1/225・1/345・1/499 に 赤丸／その 下は チケット 1/700・ポイント特化ゾーン 1/799・激馬熱馬 1/299999））
#   ① 抽選の 表（tc/tc_app.js の PRIZES・ZONE）：ルーレット 1/275・1/395・1/549（＋50）・チケット 1/770（＋70）・ポイント特化ゾーン 1/869（＋70：幻の馬・神様馬の 表も 同じ ZONE.d）
#      ほか（ポイントの 当たり 6つ・激馬熱馬・幻の馬／神様馬が いる 間の ルーレット・幻の馬／神様馬が 来る 確率）は そのまま
#   ② 説明書（tc/tc_guide.js）：同じ 数（RTD・TKD・ZONE）・テスト版の 道具（tc/tc_test.js）の 字も 1/869
#   ③ 合わせた 数：何か 当たる 約16.6% → 約16.4%・平均 約50.8P → 約46.2P・高確ゾーン（×4）でも 1 を こえない（約65.7%）
#   くわしい たしかめ（ブラウザで 説明書の 表・2万回 ひく）は test_tc.py・test_tc_zone.py・test_tc_drop.py
#   python3 test_v236.py
import os, re, sys
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c:
        fails.append(label)


app = open('tc/tc_app.js', encoding='utf8').read(); gd = open('tc/tc_guide.js', encoding='utf8').read(); tt = open('tc/tc_test.js', encoding='utf8').read()
nocom = lambda s: re.sub(r'(?m)^\s*//.*$', '', s)
a, g = nocom(app), nocom(gd)
pz = re.search(r'const PRIZES = \[(.*?\])\];', a, re.S).group(1)
tab = re.findall(r"\[1 / ([A-Za-z.0-9]+), \{ k: '(\w+)'(?:, (?:v: (\d+)|tier: '(\w+)'))? \}\]", pz)
zone = int(re.search(r'const ZONE = \{ d: (\d+),', a).group(1)); geki = int(re.search(r'const GEKI = \{ d: (\d+),', a).group(1))
num = lambda x: zone if x == 'ZONE.d' else geki if x == 'GEKI.d' else int(x)
rows = [(num(d), k, int(v) if v else tier) for d, k, v, tier in tab]
# 第4.272版（まさちゃん 2026/12/07 01:47「赤四角の中の当選確率それぞれ100増やして」）：ルーレット 1/375・1/495・1/649・チケット 1/870・ポイント特化ゾーン 1/969 → 今の 数で たしかめる
# 第4.280版（まさちゃん 2026/12/12 08:24・答え「分母を＋100ずつ」）：ルーレット 1/475・1/595・1/749・チケット 1/970・ポイント特化ゾーン 1/1069・バトルコイン増幅チケット 1/669（新しい 当たり）
want = [(299999, 'gk', ''), (1069, 'zn', ''), (970, 'tk', ''), (749, 'rt', 'kamisama'), (669, 'ct', ''), (595, 'rt', 'maboroshi'), (475, 'rt', 'normal'),
        (121, 'pt', 300), (99, 'pt', 200), (95, 'pt', 100), (55, 'pt', 50), (25, 'pt', 20), (15, 'pt', 10)]
check(rows == want and zone == 1069, f'① 抽選の 表：ルーレット 1/475・1/595・1/749（第4.272版 1/375・1/495・1/649 ＋100）・チケット 1/970（＋100）・ポイント特化ゾーン 1/1069（＋100）・バトルコイン増幅チケット 1/669・'
      f'ポイントの 当たり 6つと 激馬熱馬は そのまま（{[r[0] for r in rows]}）')
vis = re.search(r'const PRIZES_VISIT = \{(.*?)\n  \};', a, re.S).group(1)
check(vis.count('[1 / ZONE.d0, { k: \'zn\' }]') == 2 and '[1 / 60, ' in vis and '[1 / 30, ' in vis and '[1 / 15, ' in vis and '[1 / 32, ' in vis and '[1 / 16, ' in vis and '[1 / 8, ' in vis
      and re.search(r'P_MAB = 1 / 245\b', a) and re.search(r'P_KAMI = 1 / 399\b', a),
      '① 幻の馬・神様馬がいる間の 表：ポイント特化ゾーンは 前の 1/969 の まま（ZONE.d0：第4.280版）・ルーレット（1/15・1/30・1/60／1/8・1/16・1/32）と 幻の馬・神様馬が来る 確率（1/245・1/399）はそのまま')
check('const RTD = [475, 595, 749], TKD = 970, CTD = 669, RTD0 = [375, 495, 649], TKD0 = 870, HX = 4;' in g and 'const ZONE = { d: 1069, d0: 969, start: 1000, add: 2000, rate: 0.6, max: 12 };' in g and 'const GEKI = { d: 299999, v: 40000 };' in g
      and '本番はPUSH 1回ごとに1/1069で入るよ（高確ゾーン・幻の馬・神様馬の間は1/969）。' in tt and '1/869' not in nocom(tt),
      '② 説明書（tc_guide.js）の 表も 同じ 数（ルーレット 1/475・1/595・1/749・チケット 1/970・増幅チケット 1/669・ポイント特化ゾーン 1/1069／高確ゾーンの 間は 前の 数）・テスト版の道具の 字も 1/1069')
ps = [1 / d for d, _, _ in rows]; tot = sum(ps)
E_zone = sum((1000 + 2000 * n) * (0.6 ** n * 0.4 if n < 12 else 0.6 ** 12) for n in range(13))
tk = 7000 * (3 / 8 + 2 / 3 + 1 * (1 - 1 / 8 - 1 / 3))
val = {'gk': 40000, 'zn': E_zone, 'tk': tk, 'kamisama': 4800, 'maboroshi': 2400, 'normal': 1200, 'ct': 0}      # 第4.280版：増幅チケットは ポイント 0
avg = sum((val[k] if k in ('gk', 'zn', 'tk', 'ct') else val[v] if k == 'rt' else v) / d for d, k, v in rows)
check(round(tot * 100, 1) == 16.2 and round(avg, 1) == 36.2 and tot * 4 < 1 and round(tot * 400, 1) == 64.9,
      f'③ 何か当たる 約{tot * 100:.1f}%（第4.272版 約16.2%）・平均 約{avg:.1f}P（第4.272版 約40.4P）・高確ゾーン（×4）でも 約{tot * 400:.1f}%（1を こえない）')
print('合計', len(fails), 'NG' if fails else 'OK')
sys.exit(1 if fails else 0)
