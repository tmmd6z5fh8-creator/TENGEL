# 第4.323版（2026.12.29-2）の テスト
#   python3 test_v323.py        （SHOTS=フォルダ で 画面を 写す・ONLY=lock,care,gauge,train,race,full,visit,app,friend で えらんで 回す・ios/tc_assets が ある とき だけ 画面の テスト）
#   まさちゃん 2026/12/29
#   ① 08:23「トレーニングセンターの馬のレース機能を追加して！…」：脚質（お世話 25回ごと・エサ＝逃げ・りんご＝先行・にんじん＝差し・お掃除＝追込・200回まで → 第4.331版から 50回ごと・300回まで・全部で 6回）・トレーニングトークン（3分に 3個・最大 9個・10個で 1/5）・
#      本気スイッチ（10・20・30回＝1/6・1/4・1/2）・努力スイッチ（5・10・15回＝1/5・1/4・1/3）・メーター（1/10→1/3・1/8→1/3・1/6→1/2・1/4→1/2）・出走権 6枚・6戦（5,000・5,000・5,000・10,000・15,000・20,000P）
#   ② 08:33「3.これはこの馬で完結させて！ 6.は馬が切り替わるたびに、合わせて入れ替わっていく あと、馬の名前もトレーニングセンターの馬の名前と合わせてね！」
#   ③ 08:38「走るアイコンと出走アイコンは馬が5段階目の大きさに入ってから解放されるようにしてね！それまでは鍵を付けてタップしたら、お世話をして馬を成長させよう！、みたいな説明が出るようにして！」
#   ④ 近くの フレンド：交換の 途中で「追加をおわる」「閉じる」を 押しても、相手への 近況が 切れない
import json, os, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, W)
SRV = os.path.join(W, 'srv_v323'); PORT = 8923; APP = f'http://localhost:{PORT}/APP/'
SHOTS = os.environ.get('SHOTS'); fails = []; ONLY = os.environ.get('ONLY', '')
on = lambda k: not ONLY or k in ONLY.split(',')
rd = lambda p: open(p, encoding='utf8').read()


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


print('■ きまり（tc/race/skills.js・series.js・tc_run.js）')
run, app, care, guide, tst, man, fr = (rd(f) for f in ('tc/tc_run.js', 'tc/tc_app.js', 'tc/tc_care.js', 'tc/tc_guide.js', 'tc/tc_test.js', 'manual/content_app.html', 'friend/friend.js'))
HEAD = "const vm = require('vm'), fs = require('fs'); const c = vm.createContext({ console, window: undefined, performance }); for (const f of ['tc/race/skills.js', 'tc/race/cheer.js', 'tc/race/series.js', 'tc/tc_run.js']) vm.runInContext(fs.readFileSync(f, 'utf8').replace(/^if\\(typeof module.*$/m, '').replace(/^if \\(typeof module.*$/m, '').replace(/^const (tengerSkills|tengerRounds|TCRun)\\b/m, 'var $1'), c); const { tengerSkills: K, tengerRounds: R, TCRun: T } = c;\n"
node = lambda js: json.loads(subprocess.run(['node', '-e', HEAD + js], capture_output=True, text=True, check=True).stdout)
r = node("console.log(JSON.stringify({ rates: K.rates, styles: K.styles, rounds: R.map(x => [x.number, x.name, x.prize]), kind: T.KIND, rule: T.RULE, coat: T.COAT }));")
check(r['rates'] == {'bond': [[30, 2], [20, 4], [10, 6]], 'training': [[15, 3], [10, 4], [5, 5]], 'meter': [None, 10, 8, 6, 4], 'victory': [None, 3, 3, 2, 2]}, 'スイッチと メーターの 分数（本気 1/6・1/4・1/2／努力 1/5・1/4・1/3／メーター 1/10・1/8・1/6・1/4 → 1/3・1/3・1/2・1/2）')
check(r['rounds'] == [[1, '暁の蹄賞', 5000], [2, '疾風カップ', 5000], [3, '雲海ステークス', 5000], [4, '銀翼記念', 10000], [5, '天空王冠', 15000], [6, 'TENGERグランプリ', 20000]], '6戦の 名前と 優勝ポイント')
check(r['styles'] == ['逃げ', '先行', '差し', '追込'] and r['kind'] == {'esa': 0, 'apple': 1, 'carrot': 2, 'clean': 3} and [r['rule'][k] for k in ('step', 'marks', 'full', 'openLv', 'openAt', 'tickets')] == [50, 6, 4, 4, 200, 6], 'エサ＝逃げ・リンゴ＝先行・ニンジン＝差し・お掃除＝追込／50回ごとに 1つ・全部で 6つ（1つの 脚質は 4つまで）／5段階目＝200回・出走権 6枚')
check(r['coat'] == {'brown': '茶色', 'madara': 'ぶち柄', 'black': '黒', 'white': '白', 'hada': '月毛'} and re.search(r"tr: \{ win: 1 / 5, autoEvery: 180, autoGive: 3, autoMax: 9 \}", care), '毛の 色 5つ・トレーニングトークン（3分に 3個・最大 9個・抽選 1/5）')

# 抽選を 本当に 何回も ひいて みる（分数の とおりに 出るか・枠が 合えば 1着 確定か）
r = node(r"""
const N = 240000, P = (bond, training, meters) => ({ horseId: 'x', name: 'あ', coat: '黒', bond, training, meters }), out = {};
function many(p) { const q = { n: 0, act: [0, 0, 0], hit: [0, 0, 0], won: [0, 0, 0], win: 0, bad: 0, st: [0, 0, 0, 0], est: [0, 0, 0, 0], fr: Array(8).fill(0), base: [0, 0] };
  for (let i = 0; i < N; i++) { const d = K.decide(p, Array.from({ length: 8 }, () => Math.random())); q.n++; q.fr[d.frame - 1]++; d.skills.effects.forEach((e, k) => { if (e.active) { q.act[k]++; if (k === 0) q.st[e.style]++; if (k === 1) q.est[e.style]++; } if (e.matched) q.hit[k]++; if (e.won) q.won[k]++; });
    if (d.playerWon) q.win++; if (d.skills.guaranteed && !d.playerWon) q.bad++; if (d.skills.effects.slice(0, 2).some(e => e.matched) && !d.playerWon) q.bad++; if (!d.skills.guaranteed) { q.base[0]++; if (d.playerWon) q.base[1]++; } } return q; }
for (const b of [0, 9, 10, 19, 20, 29, 30, 99]) out['b' + b] = many(P(b, 0, [0, 0, 0, 0])); for (const t of [0, 4, 5, 9, 10, 14, 15, 40]) out['t' + t] = many(P(0, t, [1, 3, 2, 0])); for (const m of [0, 1, 2, 3, 4]) out['m' + m] = many(P(0, 0, [m, m, m, m])); out.tie = many(P(0, 15, [2, 2, 1, 2])); out.none = many(P(0, 15, [0, 0, 0, 0]));
console.log(JSON.stringify(out));""")
f = lambda q, k, a='act': q[a][k] / q['n']; near = lambda x, y, e=0.006: abs(x - y) < e
check(all(near(f(r[f'b{n}'], 0), w) for n, w in ((0, 0), (9, 0), (10, 1 / 6), (19, 1 / 6), (20, 1 / 4), (29, 1 / 4), (30, 1 / 2), (99, 1 / 2))), '本気スイッチ：9回まで なし・10回 1/6・20回 1/4・30回 1/2（' + '・'.join(f"{n}回 {f(r[f'b{n}'], 0) * 100:.1f}%" for n in (9, 10, 20, 30)) + '）')
check(all(near(r['b30']['st'][k] / r['b30']['act'][0], 1 / 4, 0.01) for k in range(4)) and near(f(r['b30'], 0, 'hit') / f(r['b30'], 0), 1 / 4, 0.01), '本気スイッチ：4つの 脚質の どれか（25%ずつ）・枠が 合うのは 1/4')
check(all(near(f(r[f't{n}'], 1), w) for n, w in ((0, 0), (4, 0), (5, 1 / 5), (9, 1 / 5), (10, 1 / 4), (14, 1 / 4), (15, 1 / 3), (40, 1 / 3))) and r['t15']['est'][0] == r['t15']['est'][2] == r['t15']['est'][3] == 0, '努力スイッチ：4回まで なし・5回 1/5・10回 1/4・15回 1/3（一番 メーターが 高い 脚質だけ）')
check(all(near(r['tie']['est'][k] / r['tie']['act'][1], 1 / 3, 0.012) for k in (0, 1, 3)) and r['tie']['est'][2] == 0 and r['none']['act'][1] == 0, '努力スイッチ：同じ 高さなら その 中から・全部 0 なら 発動しない')
check(all(near(f(r[f'm{m}'], 2), a) and (m == 0 or near(r[f'm{m}']['won'][2] / r[f'm{m}']['act'][2], w, 0.02)) for m, a, w in ((0, 0, 0), (1, 1 / 10, 1 / 3), (2, 1 / 8, 1 / 3), (3, 1 / 6, 1 / 2), (4, 1 / 4, 1 / 2))), 'メーター：発動 1/10・1/8・1/6・1/4 → 1着 確定 1/3・1/3・1/2・1/2')
check(all(q['bad'] == 0 for q in r.values()) and all(near(x / r['b0']['n'], 1 / 8) for x in r['b0']['fr']) and near(r['b0']['base'][1] / r['b0']['base'][0], 1 / 16 + 2 / 256, 0.003), f"枠が 合ったら かならず 1着・枠番は どれも 1/8・発動なしでも 1着の チャンス（{r['b0']['win'] / r['b0']['n'] * 100:.1f}%）")

# お世話 50回ごとの メーター（第4.331版・まさちゃん 2027/1/1 11:25「50回に1回だよ！50回目に選択していたお世話の種類によって…」・11:31「300回まで！全部で、6回！」。前は 25回ごと・8つ）
r = node(r"""
const go = (f, n = 310, u = T.fresh(), c0 = 0) => { const log = []; for (let c = c0 + 1; c <= c0 + n; c++) { u.use = 0; const s = T.care(u, c, f(c)); if (s >= 0) log.push([c, s]); } return { u, log }; }, K4 = ['esa', 'apple', 'carrot', 'clean'], sum = m => m.reduce((a, b) => a + b, 0);
const out = {}; out.last = go(c => (c % 50 === 0 ? 'carrot' : 'esa')); out.cyc = go(c => K4[(c / 50 | 0) % 4]);
out.one = go(() => 'esa'); out.spill = go(c => (c <= 260 ? 'esa' : c === 261 ? 'apple' : 'esa'));                                        // 5つめから 入らない → 次に えらんだ 別の お世話で
{ const u = T.fresh(), log = []; for (let k = 0; k < 8; k++) { u.use = 0; for (let j = 0; j < 5; j++) { const s = T.care(u, 330 + k * 5 + j + 1, K4[k % 4]); log.push(s); } } out.old = { u, log, nx: T.next(T.fresh(), 330) }; }      // もう 330回で 1つも ない 馬：えらぶ たびに 1つ（まとめて 5回 使っても 1つ）・6つで おわり
out.nx = [0, 1, 49, 50, 299, 300].map(c => { const u = T.fresh(); u.given = Math.floor(c / 50); for (let k = 0; k < u.given; k++) u.m[k % 4]++; return T.next(u, c); });
out.non = [T.care(T.fresh(), 50, ''), T.care(T.fresh(), 49, 'esa'), T.care(T.fresh(), 25, 'esa'), T.care(T.clean({ m: [2, 2, 1, 1], given: 6 }, 340), 350, 'esa')];
out.clean = [T.clean(null), T.clean({ m: [9, -1, 'x', 2], given: 99, tk: 9, places: [1, 2, 99], got: 1, bond: 3.4 }), T.clean({ tk: 6, places: [1, 1, 1, 1, 1, 1, 1, 1] })];
// 前の 版（25回ごと・200回までに 8つ）で 育てて いた 馬：どの 回数で 新しい 版に しても、メーターは へらない・次の 50回目から また 伸びる・ぜんぶで 6つ（もう 6つより 多い 馬は その まま）
{ const q = { n: 0, less: 0, over: 0, short: 0, off: 0, top: {} }; let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let k = 0; k < 4000; k++) { const c0 = Math.floor(rnd() * 640), o = { m: [0, 0, 0, 0], given: 0 }; for (let g = 0; g < Math.min(8, Math.floor(c0 / 25)); g++) { const i = [0, 1, 2, 3][Math.floor(rnd() * 4)]; if (rnd() < .9 && o.m[i] < 4) { o.m[i]++; o.given++; } }
    const a = sum(o.m), u = T.clean(JSON.parse(JSON.stringify(o)), c0); if (sum(u.m) !== a) q.less++; let p = T.next(u, c0), had = a;
    for (let c = c0 + 1; c <= 650; c++) { u.use = 0; const pend = T.next(u, c - 1), i = T.care(u, c, K4[Math.floor(rnd() * 4)]); if (i >= 0) { had++; if (c % 50 && !(pend && pend.pend)) q.off++; } }
    const e = sum(u.m); if (e !== had || e < a) q.less++; if (e > Math.max(6, a)) q.over++; if (e < Math.max(6, a)) q.short++; q.n++; q.top[e] = (q.top[e] || 0) + 1; } out.mig = q; }
console.log(JSON.stringify(out));""")
check(r['last']['log'] == [[50, 2], [100, 2], [150, 2], [200, 2], [251, 0], [301, 0]] and r['last']['u']['m'] == [2, 0, 4, 0], f"50回目の お世話で えらんだ 脚質が 伸びる（途中で えらんだ ものは 関係ない）・4つに なったら 次に えらんだ 別の お世話で（{r['last']['log']}）")
check(r['cyc']['u']['m'] == [1, 2, 2, 1] and [q[0] for q in r['cyc']['log']] == [50, 100, 150, 200, 250, 300] and r['cyc']['u']['given'] == 6, f"50・100・150・200・250・300回目の 6回だけ（{r['cyc']['log']}）")
check(r['one']['u']['m'] == [4, 0, 0, 0] and r['one']['u']['given'] == 4 and r['spill']['log'][:5] == [[50, 0], [100, 0], [150, 0], [200, 0], [261, 1]], 'もう 4つの 脚質：消えないで、次に えらんだ 別の お世話で 伸びる')
check(r['old']['u']['m'] == [2, 2, 1, 1] and [i for i, s in enumerate(r['old']['log']) if s >= 0] == [0, 5, 10, 15, 20, 25] and r['old']['nx'] == {'pend': 6}, 'もう すぎて いた 区切り：お世話を えらぶ たびに 1つずつ（まとめて 使っても 1つ）・6つで おわり')
check(r['nx'] == [{'left': 50}, {'left': 49}, {'left': 1}, {'left': 50}, {'left': 1}, None] and r['non'] == [-1, -1, -1, -1], '「次のメーターまで あと○回」・区切りで ない とき（25回目も）／300回の あとは 伸びない')
check(r['mig']['less'] == r['mig']['over'] == r['mig']['off'] == 0 and r['mig']['short'] < r['mig']['n'] * .01 and set(r['mig']['top']) <= {'5', '6', '7', '8'}, f"前の 版（25回ごと）の 馬 {r['mig']['n']}頭：メーターは へらない・次の 50回目から 伸びる・全部で 6つ（前の 版で 7つ・8つ ある 馬は その まま）（{r['mig']}）")
check(r['clean'][0]['m'] == [0, 0, 0, 0] and r['clean'][1]['m'] == [4, 0, 0, 2] and r['clean'][1]['tk'] == 3 and r['clean'][1]['places'] == [1, 2, 16] and r['clean'][2]['tk'] == 0 and len(r['clean'][2]['places']) == 6, 'こわれた 保存は 直して 読む（出走権＋走った 数は 6 まで）')
r = node(r"""
const u = T.clean({ m: [4, 0, 0, 0], given: 4, bond: 30, train: 15, got: 1, tk: 5, places: [3] }), E = T.entry({ gen: 7, name: ' ハル カゼ ', color: 'hada', run: u, pts: 5000 }), out = {};
out.E = E; out.good = T.good(E); out.bad = [null, {}, { ...E, rolls: [1] }, { ...E, at: 9 }, { ...E, profile: { ...E.profile, meters: [9, 0, 0, 0] } }, { ...E, series: { ...E.series, places: [] } }].map(x => T.good(x));
out.nm = ['', '\u200b\u200b', 'あ'.repeat(30), '\u202eabc'].map(n => T.entry({ gen: 1, name: n, color: 'zzz', run: T.fresh(), pts: 0 })).map(e => [e.profile.name, e.profile.coat, T.good(e)]);
let same = 0, prize = 0; for (let i = 0; i < 4000; i++) { const e = T.entry({ gen: 1, name: 'a', color: 'black', run: { ...u, places: [1, 1, 1, 1, 1], tk: 1 }, pts: 0 }), o = T.outcome(e), d = K.decide(e.profile, e.rolls); if (o.won === d.playerWon && o.prize === (d.playerWon ? 20000 : 0) && o.name === 'TENGERグランプリ') same++; } out.same = same;
console.log(JSON.stringify(out));""")
E = r['E']; check(r['good'] and not any(r['bad']) and E['profile'] == {'horseId': 'tc-7', 'name': ' ハル カゼ ', 'coat': '月毛', 'bond': 30, 'training': 15, 'meters': [4, 0, 0, 0]} and E['at'] == 1 and E['series'] == {'completed': 1, 'points': 5000, 'places': [3]} and len(E['rolls']) == 8 and r['same'] == 4000, '出走の 中身：名前・毛の 色・達成の 回数・メーターを 写す／こわれて いれば 使わない／1着の ポイントは その レースの もの')
check(all(q[1] == '茶色' and q[2] for q in r['nm']) and [q[0] for q in r['nm']] == ['テンゲルのお馬さん'] * 4, 'レースで 使えない 名前（空・見えない 字・長すぎ）は「テンゲルのお馬さん」で 走る')

print('■ 説明書・テスト版の 道具・使い方')
g = guide[guide.index("['脚', '#0c6b45'"):guide.index("['時', '#4a6aa8'")]
check(all(s in g for s in ("[['エサ', '逃げ', '1・2枠'], ['リンゴ', '先行', '3・4枠'], ['ニンジン', '差し', '5・6枠'], ['お掃除', '追込', '7・8枠']]", "['暁の蹄賞', 5000], ['疾風カップ', 5000], ['雲海ステークス', 5000], ['銀翼記念', 10000], ['天空王冠', 15000], ['TENGERグランプリ', 20000]", '[[10, 6], [20, 4], [30, 2]]', '[[5, 5], [10, 4], [15, 3]]', '[[1, 10, 3], [2, 8, 3], [3, 6, 2], [4, 4, 2]]', '3分ごとに3個', '<b>9個</b>まで', '出走権を6枚', '本物の競馬とは関係ないよ')), '説明書の 数が きまりと 同じ')
check('data-sec="run"' in tst and all(f"k: '{k}'" in tst for k in ('open', 'adult', 'marks', 'm', 'tr', 'ahead', 'bond', 'train', 'tickets', 'win', 'lose')), 'テスト版の 道具：⑥ 脚質・トレーニング・レース')
check('お世話<b>50回</b>ごとに大きく育って（<b>250回</b>で一番大きく）、<b>650回</b>で次の色の子' in man and '75回</b>ごとに大きく' not in man and '出走権6枚でゲームの中のレースに出られるよ' in man, '使い方：育つ 回数（50回ごと・650回）と レースの 説明')
check(re.search(r"const T_LATE = 3000;\n  function radio\(now\) \{", fr) and 'if (P.late) radio();' in fr, '近くの フレンド：交換が おわる まで 待って から 止める')

from assets_dir import adir
TCA = adir('tc_assets'); HAVE = os.path.isdir(TCA) and os.path.isfile(os.path.join(TCA, 'rc_course2.mp4')) and len(os.listdir(TCA)) > 100
if not HAVE:
    print('※ レースの 絵（ios/tc_assets）が ないので、きまりの 見くらべ だけ')
    print('結果：', 'OK' if not fails else f'NG {len(fails)}'); sys.exit(1 if fails else 0)
need = sorted(set(re.findall(r"tc_(?:fit|icon|race)_\w+\.webp", run)) | {f'tc_train2_{c}.mp4' for c in ('brown', 'black', 'white', 'hada', 'madara')} | {f'tc_se_train2_{c}.m4a' for c in ('brown', 'black', 'white', 'hada', 'madara')}
              | set(re.findall(r"rc_\w+\.(?:webp|bin|mp4)", ''.join(rd(os.path.join('tc/race', f)) for f in os.listdir('tc/race')))) | {f'rc_{k}{n}.webp' for k in ('field', 'victor', 'coat') for n in range(5)} | {f'rc_draw_{c}.webp' for c in ('black', 'white', 'hada', 'madara')} | {f'rc_b{n:03d}.webp' for n in range(55)})
miss = [f for f in need if not os.path.isfile(os.path.join(TCA, f))]; check(not miss, f'使う 絵・音・動画・3D（{len(need)}こ）が ぜんぶ ある（ない もの {miss}）')

shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, TARGET='app', TENGEL_TEST='1', TENGEL_DATA_KEY='0' * 32))
p = os.path.join(SRV, 'APP', 'index.html'); h = rd(p); open(p, 'w', encoding='utf8').write(h.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
for f in os.listdir(TCA): os.path.exists(os.path.join(SRV, 'APP', f)) or os.symlink(os.path.join(TCA, f), os.path.join(SRV, 'APP', f))
open(os.path.join(SRV, 'APP', 't.html'), 'w', encoding='utf8').write("""<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>body{margin:0;background:#123}</style><div id="toast" hidden></div>
<script>window.__TEST=true;window.GR=[];window.OFFW=false;window.TengelWallet={on:true,_t:36180,total(){return this._t},avail(){return this._t},events:()=>window.GR,grant:async(id,n,w)=>{if(window.OFFW||window.GR.some(e=>e.id===id))return false;window.GR.push({id,n,w});window.TengelWallet._t+=n;return true},tc:null,toy:null};</script>
<script src="tc_bundle.js"></script></html>""")
# 動画を 途中から 読める（Range）サーバー：iPhone の アプリ（tengel://）と 同じ
open(os.path.join(SRV, 'srv.py'), 'w').write("""
import http.server, os, re, sys
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(self, *a): pass
    def do_GET(self):
        p = self.translate_path(self.path); m = re.fullmatch(r'bytes=(\\d+)-(\\d*)', self.headers.get('Range') or '')
        if not m or not os.path.isfile(p): return super().do_GET()
        n = os.path.getsize(p); a = int(m[1]); b = min(n - 1, int(m[2]) if m[2] else n - 1); self.send_response(206); self.send_header('Content-Type', self.guess_type(p)); self.send_header('Content-Range', f'bytes {a}-{b}/{n}'); self.send_header('Content-Length', str(b - a + 1)); self.send_header('Accept-Ranges', 'bytes'); self.end_headers()
        with open(p, 'rb') as fh:
            fh.seek(a); left = b - a + 1
            while left > 0:
                d = fh.read(min(65536, left))
                if not d: break
                try: self.wfile.write(d)
                except OSError: return
                left -= len(d)
os.chdir(sys.argv[2]); http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1])), H).serve_forever()
""")
srv = subprocess.Popen([sys.executable, os.path.join(SRV, 'srv.py'), str(PORT), SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
ST = dict(v=1, color=0, cares=120, total=300, stock=15, heart=0, lv=2, gv=3, gen=3, farm='広中調教師', tickets=2, snd=True)


def state(**k): now = int(time.time() * 1000); s = dict(ST, stockAt=now, hauto=now, trAt=now, trashAt=now + 600000); s.update(k); return s


def shot(pg, nm):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); pg.screenshot(path=os.path.join(SHOTS, nm + '.png'))


def page(b, st, w=390, h=844, dpr=1):
    c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr, has_touch=True, is_mobile=True, locale='ja-JP', timezone_id='Asia/Tokyo'); pg = c.new_page(); pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append('ERR ' + str(e)[:300])); pg.on('console', lambda m: pg.errs.append('CON ' + m.text[:200]) if m.type == 'error' and '404' not in m.text else None)
    pg.goto(APP + 't.html'); pg.evaluate("s=>localStorage.setItem('tengel.tc',JSON.stringify(s))", st); pg.reload(); opened(pg); return pg


def opened(pg): pg.evaluate("async()=>{await TCApp.open()}"); pg.wait_for_function("()=>TCCare.on&&TCCare.S.fitK>0.9||TCApp.state.visit", timeout=60000); pg.wait_for_timeout(700)


def tap(pg, x, y):
    r = pg.evaluate("()=>{const r=document.querySelector('.tcst').getBoundingClientRect();return [r.left,r.top,r.width,r.height]}"); pg.touchscreen.tap(r[0] + x / 1052 * r[2], r[1] + y / 1657 * r[3])


TRAIN, RACE, BOARD, GAUGE = (128, 1305), (813, 1320), (210, 290), (300, 90)
msgs = lambda pg: pg.evaluate("()=>{const m=document.querySelector('#tcOv .tcmsg');return m&&m.classList.contains('on')?m.textContent:''}")
S = lambda pg: pg.evaluate("()=>JSON.parse(JSON.stringify({c:TCApp.state.cares,lv:TCApp.state.lv,run:TCApp.state.run,tr:TCCare.S.tr,trShow:TCCare.S.trShow,heart:TCCare.S.heart,stock:TCCare.S.stock,gs:TCCare.S.gs,runK:TCCare.S.runK,fitK:TCCare.S.fitK,race:TCApp.state.race,rw:TCApp.state.rw,ph:TCCare.S.phase,color:TCApp.state.color,gen:TCApp.state.gen,pts:TengelWallet._t,gr:window.GR}))")
idle = lambda pg: pg.wait_for_function("()=>TCCare.S.phase==='idle'&&!TCCare.S.mode&&!TCCare.S.busy&&!TCCare.S.push&&!TCRun.isOpen()&&TCCare.S.runK>0.9", timeout=30000)


def push(pg, kind):                      # お世話を えらぶ → PUSH 1回（結果は はずれ）
    if kind == 'clean': pg.evaluate("()=>TCApp.test.trash()"); pg.wait_for_timeout(900); tap(pg, 526, 1500)
    else: tap(pg, 327, 1500)
    pg.wait_for_function("()=>!!TCCare.S.ask", timeout=8000); pg.wait_for_timeout(500); tap(pg, 398, 1262)
    if kind != 'clean': pg.wait_for_function("()=>!!TCCare.S.chooser", timeout=8000); pg.wait_for_timeout(500); tap(pg, 270 + ['esa', 'apple', 'carrot'].index(kind) * 256, 1262)
    else:                                # ほうきは 指で 動かす → 早送り（道具の 動きは test_tc.py）
        pg.wait_for_timeout(400)
    pg.evaluate("()=>TCApp.test.prize(null)")


def go_race(pg):                         # 「レースへ出走する」を 押して 窓を 出す（お知らせや 馬の 動きの 間は 受けつけない ＝ 重い ときは もう 1回 押す：第4.331版）
    for _ in range(6):
        pg.wait_for_function("()=>TCCare.S.phase==='idle'&&!TCCare.S.mode&&!TCCare.S.busy&&!TCCare.S.push&&!TCRun.isOpen()&&TCCare.S.runK>0.9", timeout=30000); tap(pg, *RACE)
        try: pg.wait_for_selector('#tcGo.on', timeout=4000); return
        except Exception: pass
    raise Exception('出走確認の 窓が 出ない')


def race_in(pg, how=''):                 # 出走 → 枠番 → 出走表 →「結果へ」→ 着順
    if how: pg.evaluate("h=>TCApp.test.run(h)", how); pg.wait_for_timeout(250); idle(pg)
    go_race(pg); pg.wait_for_timeout(450); cap = pg.locator('#tcGo').inner_text(); pg.locator('#tcGo .y').tap(); return cap


def frame(pg):
    for _ in range(100):
        f = [f for f in pg.frames if 'tc_race.html' in f.url]
        if f and f[0].evaluate("()=>{const s=document.getElementById('lotteryStage');const b=document.getElementById('boot');return !!b&&b.hidden}"): return f[0]
        pg.wait_for_timeout(100)
    raise Exception('レースの 画面が 出ない')


def race_out(pg, back=True):
    f = frame(pg); pg.wait_for_timeout(300); f.locator('#draw').tap(); f.wait_for_selector('#lineup:not([hidden])', timeout=9000); pg.wait_for_timeout(250); f.locator('#lineup').tap(); f.wait_for_selector('#enterRace:not([hidden])', timeout=5000); pg.wait_for_timeout(250); f.locator('#enterRace').tap()
    f.wait_for_selector('#finishRace:not([hidden])', timeout=60000); pg.wait_for_timeout(300); f.locator('#finishRace').tap(); f.wait_for_selector('#afterRace:not([hidden])', timeout=8000); pg.wait_for_timeout(250); t = f.evaluate("()=>document.getElementById('draw-status')?document.getElementById('draw-status').textContent:document.body.innerText"); nm = f.evaluate("()=>document.getElementById('field')?document.getElementById('field').textContent:''")
    if back: f.locator('#afterRace').tap(); pg.wait_for_function("()=>!TCRun.isOpen()", timeout=5000); pg.wait_for_timeout(250)
    return t, nm


ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required']
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=ARGS)
        if on('lock'):
            print('■ ③ 鍵（5段階目の 大きさ まで）')
            pg = page(b, state(cares=120, lv=2, tr=0, trAt=1)); s = S(pg); shot(pg, 'v323_lock')
            check(s['runK'] > .9 and s['fitK'] > .9 and s['tr'] == 0 and s['run']['tk'] == 0, '4段階目まで：脚質ボードと、鍵つきの 2つの ボタンが 出る・トレーニングトークンは たまらない')
            tap(pg, *TRAIN); pg.wait_for_timeout(450); m = msgs(pg); check('お世話をして' in m and '馬を成長させよう！' in m and 'お世話あと80回' in m and 'トレーニング' in m and not pg.evaluate("()=>TCRun.isOpen()"), f'鍵つきの「トレーニング」を 押す：{m!r}')
            pg.wait_for_timeout(4000); tap(pg, *RACE); pg.wait_for_timeout(450); m = msgs(pg); check('お世話をして' in m and '馬を成長させよう！' in m and 'お世話あと80回' in m and 'レース' in m and not pg.evaluate("()=>TCRun.isOpen()") and pg.evaluate("()=>!TCApp.state.race"), f'鍵つきの「レースへ出走する」を 押す：{m!r}')
            w = [pg.evaluate("()=>{const m=document.querySelector('#tcOv .tcmsg').getBoundingClientRect();return [m.left>=0,m.right<=innerWidth,Math.round(m.width)]}")]; check(all(w[0][:2]), f'お知らせが 画面の 中に 入る（{w[0]}）'); check(not pg.errs, f'エラーなし（{pg.errs[:2]}）'); pg.context.close()

        if on('care'):
            print('■ ① 脚質（お世話 → メーター）・5段階目で 解放')
            pg = page(b, state(cares=199, lv=3, run={'m': [1, 1, 0, 1], 'given': 3}, last='apple')); push(pg, 'carrot'); pg.wait_for_function("()=>!!TCCare.S.push", timeout=30000); pg.wait_for_timeout(700)
            check(S(pg)['run']['m'] == [1, 1, 0, 1], '抽選を する：PUSH を 押す までは 伸びない（トークン 1こ＝お世話 1回）')
            tap(pg, 526, 1440); pg.wait_for_function("()=>TCApp.state.cares===200", timeout=5000); s = S(pg); check(s['run']['m'] == [1, 1, 1, 1] and s['run']['given'] == 4, 'ニンジンで 200回目 → 差しが 伸びる')
            pg.wait_for_function("()=>TCApp.state.lv===4&&TCApp.state.run.got===1", timeout=9000); s = S(pg); check(s['run']['tk'] == 6, '5段階目に 入った → 出走権 6枚')
            pg.wait_for_function("()=>document.querySelector('#tcOv .tcmsg').textContent.includes('出走権を6枚もらったよ')", timeout=9000); m = msgs(pg); check('「トレーニング」' in m and '「レースへ出走する」が解放' in m and S(pg)['run']['tell'] == 0, f'育った お知らせの あとに 解放の お知らせ（{m!r}）'); shot(pg, 'v323_open')
            pg.reload(); opened(pg); check(S(pg)['run'] == dict(s['run'], tell=0, use=S(pg)['run']['use']) and '出走権を' not in msgs(pg), '開き直しても 出走権は 6枚の まま（もう 知らせない）'); check(not pg.errs, f'エラーなし（{pg.errs[:2]}）'); pg.context.close()
            # 前の 版から：もう 5段階目・脚質なし → 出走権 6枚・メーターは お世話を えらぶ たびに 1つ
            old = state(cares=310, lv=5); pg = page(b, old); pg.wait_for_timeout(600); s = S(pg); check(s['run']['tk'] == 6 and s['run']['m'] == [0, 0, 0, 0] and pg.evaluate("()=>JSON.stringify(TCRun.next(TCApp.state.run,TCApp.state.cares))") == '{"pend":6}', '前の 版で もう 5段階目の 子：すぐ 出走権 6枚・すぎた 6つ分は これから 伸ばせる')
            pg.wait_for_timeout(4500); push(pg, 'esa'); pg.wait_for_function("()=>!!TCCare.S.push", timeout=30000); pg.wait_for_timeout(700); tap(pg, 526, 1440); pg.wait_for_function("()=>TCApp.state.cares===311", timeout=5000); check(S(pg)['run']['m'] == [1, 0, 0, 0], 'エサ → 逃げが 1つ'); pg.context.close()
            # お掃除＝追込（道具を 動かす ところは とばして、できごと だけ）・玉落とし（お世話チャレンジ）も 1こ＝お世話 1回
            pg = page(b, state(cares=48, lv=0, last='clean')); r = pg.evaluate("async()=>await TCApp.test.drop([0,0],true,'normal')"); pg.wait_for_function("()=>TCDrop.isOpen()&&TCDrop.info().phase==='ready'&&TCDrop.info().t>1", timeout=15000); a = []
            for _ in range(2): pg.evaluate("()=>TCDrop.tap('go')"); pg.wait_for_timeout(900); s = S(pg); a.append([s['c'], s['run']['m']])
            check(a == [[49, [0, 0, 0, 0]], [50, [0, 0, 0, 1]]], f'お掃除 → 追込。お世話チャレンジの 玉も 1こ＝お世話 1回（{a}）'); check(not pg.errs, f'エラーなし（{pg.errs[:2]}）'); pg.context.close()

        if on('gauge'):
            print('■ ① 左上の 欄（仲良し ⇄ トレーニング）・時間で たまる')
            now = int(time.time() * 1000); pg = page(b, state(cares=230, lv=4, run={'m': [2, 2, 2, 2], 'given': 8, 'got': 1, 'tk': 6}, tr=1, trAt=now - 7 * 60000, heart=2, hauto=now - 7 * 60000)); pg.wait_for_timeout(600); s = S(pg)
            check(s['tr'] == 7 and s['heart'] == 7 and s['gs'] == 'heart', f"閉じて いた 7分ぶん：トレーニング 1 → 7（3分に 3個）・ハート 2 → {s['heart']}（7個まで）")
            tap(pg, *GAUGE); pg.wait_for_timeout(500); s = S(pg); check(s['gs'] == 'tr', '欄を 押す → トレーニングに 入れ替わる'); shot(pg, 'v323_gauge'); tap(pg, *GAUGE); pg.wait_for_timeout(500); check(S(pg)['gs'] == 'heart', 'もう一度 押す → 仲良しに もどる')
            pg.evaluate("()=>TCApp.test.run('ahead')"); pg.wait_for_timeout(900); s = S(pg); check(s['tr'] == 9, f"3分 進める：7 → {s['tr']}（最大 9個）"); check(pg.evaluate("()=>TCApp.test.run('ahead')") == 'max' and S(pg)['run']['train'] == 0, '9個で 止まる・時間だけでは 10個に ならない（達成に 数えない）'); check(not pg.errs, f'エラーなし（{pg.errs[:2]}）'); pg.context.close()

        if on('train'):
            print('■ ① トレーニング（動画 → トークン → 1/5 の 抽選）')
            base = dict(cares=230, lv=4, run={'m': [2, 2, 2, 2], 'given': 8, 'got': 1, 'tk': 6, 'bond': 1, 'train': 4}, tr=8, stock=12)
            for win in (True, False):
                pg = page(b, state(color=2 if win else 4, **base)); pg.evaluate("w=>{TCCare.S.test={trHearts:3,trWin:w}}", win); tap(pg, *TRAIN); pg.wait_for_function("()=>TCRun._t.trn&&TCRun._t.trn.t0>0", timeout=5000); v = pg.evaluate("()=>{const v=document.querySelector('#tcTrain video');return [v.src.split('/').pop(),v.muted,v.videoWidth,v.videoHeight,JSON.parse(localStorage.getItem('tengel.tc')).tr]}")
                check(v[0] == ('tc_train2_black.mp4' if win else 'tc_train2_hada.mp4') and v[1] and v[2:4] == [1080, 1920], f'馬の 色の 動画が 流れる（{v[:4]}）'); check(v[4] == 10 and S(pg)['trShow'] == 8, '数は 押した ときに 決まって 保存（8＋2＝10個まで）・見せるのは 動画の あと')
                pg.wait_for_timeout(200); pg.touchscreen.tap(195, 500); pg.wait_for_timeout(150); check(pg.evaluate("()=>!!TCRun._t.trn"), 'はじまって すぐの タップでは とばさない'); pg.wait_for_timeout(1000); shot(pg, f'v323_train{int(win)}'); pg.touchscreen.tap(195, 500); pg.wait_for_function("()=>!TCRun.isOpen()", timeout=2000)
                pg.wait_for_function("()=>TCApp.state.run.train===5", timeout=4000); pg.wait_for_function("()=>TCCare.S.lot&&TCCare.S.lot.k==='tr'", timeout=9000); pg.wait_for_function("()=>TCCare.S.tr===0&&!TCCare.S.lot&&TCCare.S.phase==='idle'", timeout=15000); s = S(pg); check(s['stock'] == (17 if win else 12) and s['run']['train'] == 5 and s['run']['bond'] == 1 and s['tr'] == 0, f"10個 → 抽選（{'当たり：お世話トークン ＋5' if win else 'ハズレ：そのまま'}・{s['stock']}個）・達成 5回め・0個に もどる"); check(not pg.errs, f'エラーなし（{pg.errs[:2]}）'); pg.context.close()
            pg = page(b, state(color=0, **dict(base, stock=22, tr=9))); pg.evaluate("()=>{TCCare.S.test={trHearts:1,trWin:true}}"); tap(pg, *TRAIN); pg.wait_for_function("()=>TCRun._t.trn&&TCRun._t.trn.t0>0", timeout=5000); t0 = time.time(); pg.wait_for_function("()=>!TCRun.isOpen()", timeout=9000); d = time.time() - t0; pg.wait_for_timeout(4000); s = S(pg)
            check(4 < d < 7 and s['tr'] == 10 and s['stock'] == 22 and s['run']['train'] == 5, f'動画は さいごまで（{d:.1f}秒）・お世話トークンが 20個 以上なら 抽選は 待つ'); pg.evaluate("()=>{TCCare.S.stock=19}"); pg.wait_for_function("()=>TCCare.S.lot&&TCCare.S.lot.k==='tr'", timeout=9000); check(True, '20個を 切ったら 抽選が はじまる'); pg.context.close()
            # くじ：1/2 → 1こ・1/5 → 2こ・1/8 → 3こ（撫でると 同じ）／抽選 1/5
            r = subprocess.run(['node', '-e', "const s=require('fs').readFileSync('tc/tc_care.js','utf8');const f=s.match(/function petRoll\\(\\) \\{.*\\}/)[0],R={petHearts:[[1/2,1],[1/5,2],[1/8,3]]};const rnd=Math.random,RULE=R;const g=eval('('+f+')');const o=[0,0,0,0];for(let i=0;i<200000;i++)o[g()]++;console.log(JSON.stringify(o.map(x=>x/200000)))"], capture_output=True, text=True); q = json.loads(r.stdout); check(all(near(a, w) for a, w in zip(q, (.175, .5, .2, .125))), f'1回の トレーニングの くじ（なし・1・2・3こ＝{q}）')

        if on('race'):
            print('■ ① レース（出走確認 → 枠番 → 着順 → ポイント）・② 名前と 毛の 色')
            base = dict(cares=230, lv=4, hn='ハルカゼ', run={'m': [4, 1, 2, 1], 'given': 8, 'got': 1, 'tk': 6, 'bond': 30, 'train': 15})
            pg = page(b, state(color=1, **base)); tap(pg, *RACE); pg.wait_for_selector('#tcGo.on'); pg.wait_for_timeout(450); t = pg.locator('#tcGo').inner_text(); shot(pg, 'v323_go'); check('第1戦' in t and '暁の蹄賞' in t and '優勝 5,000P' in t and '6枚 → 5枚' in re.sub(r'\s+', ' ', t).replace(' 枚', '枚').replace('6枚→', '6枚 →'), f'出走確認：{re.sub(chr(10), " ", t)}')
            pg.locator('#tcGo .n').tap(); pg.wait_for_timeout(500); s = S(pg); check(s['run']['tk'] == 6 and not s['race'], 'やめておく：出走権は へらない')
            race_in(pg, 'win'); f = frame(pg); s = S(pg); e0 = s['race']; check(s['run']['tk'] == 5 and e0['profile']['name'] == 'ハルカゼ' and e0['profile']['coat'] == 'ぶち柄' and e0['profile']['bond'] == 30 and e0['profile']['training'] == 15 and e0['profile']['meters'] == [4, 1, 2, 1] and e0['fin'] is None, 'レースへ 向かう：出走権 1枚・名前と 毛の 色（まだら＝ぶち柄）・達成の 回数・メーターが 入る')
            t = f.evaluate("()=>document.body.innerText"); check('ハルカゼ' in t and f.evaluate("()=>{const a=document.getElementById('artCoat');return !!a&&/madara/.test(a.src||a.style.backgroundImage||'')}"), '枠番抽選の 画面：馬の 名前・まだらの 馬の 絵'); shot(pg, 'v323_draw')
            # 途中で もどる → 続き（同じ 中身・出走権は へらない）
            pg.locator('[data-tc=back]').tap(); pg.wait_for_timeout(500); check(pg.evaluate("()=>!TCRun.isOpen()&&document.querySelector('#tcOv').classList.contains('on')") and 'レースの続きは' in msgs(pg), '「← 戻る」：トレーニングセンターへ もどる だけ（お知らせ）')
            pg.reload(); opened(pg); pg.wait_for_timeout(1500); s = S(pg); check(s['race']['raceId'] == e0['raceId'] and s['race']['rolls'] == e0['rolls'] and s['run']['tk'] == 5, 'アプリを 開き直しても 同じ レース（引き直せない）'); idle(pg); tap(pg, *RACE); f = frame(pg); check(pg.evaluate("()=>!document.getElementById('tcGo')") and S(pg)['run']['tk'] == 5, '続きから：確認なし・出走権は へらない')
            t, nm = race_out(pg); s = S(pg); check(s['race'] is None and s['run']['places'] == [1] and s['gr'] == [{'id': e0['raceId'], 'n': 5000, 'w': 'トレーニングセンターのレース（暁の蹄賞）'}] and s['pts'] == 41180, f"1着：5,000P が 1回だけ（{s['gr']}）"); check('暁の蹄賞 1着！' in msgs(pg) and '5,000P GET！' in msgs(pg) and '出走権あと5枚' in msgs(pg), f'お知らせ（{msgs(pg)!r}）')
            # 負け・にせの 着順（レースの 画面が 1着と 言っても、ポイントは アプリの 計算）
            pg.wait_for_timeout(3500); idle(pg); cap = race_in(pg, 'lose'); check('第2戦' in cap and '疾風カップ' in cap, '次は 第2戦 疾風カップ'); f = frame(pg); f.evaluate("id=>parent.postMessage({tengelRace:'result',raceId:id,rank:1},'*')", S(pg)['race']['raceId']); pg.wait_for_timeout(300); s = S(pg); check(len(s['gr']) == 1 and s['run']['places'] == [1, 2] and s['race'] is None, 'にせの「1着」を 送っても ポイントは 入らない')
            pg.locator('[data-tc=back]').tap(); pg.wait_for_timeout(4500); idle(pg)
            # 残り 4戦：名前と ポイント
            got = []
            for k in range(3, 7): cap = race_in(pg, 'win'); race_out(pg); s = S(pg); got.append([re.sub(r'\s+', ' ', cap)[:40], s['gr'][-1]['n'], s['run']['tk']]); pg.wait_for_timeout(4300); idle(pg)
            check([g[1:] for g in got] == [[5000, 3], [10000, 2], [15000, 1], [20000, 0]] and all(n in g[0] for g, n in zip(got, ('雲海ステークス', '銀翼記念', '天空王冠', 'TENGERグランプリ'))), f'第3戦〜第6戦（{got}）'); s = S(pg); check(s['run']['places'] == [1, 2, 1, 1, 1, 1] and s['rw'] == {'n': 6, 'win': 5, 'pts': 55000} and s['pts'] == 36180 + 55000, f"6戦 すんだ：{s['run']['places']}・{s['rw']}")
            go_race(pg); pg.wait_for_timeout(450); q = pg.evaluate("()=>[document.querySelector('#tcGo').textContent,!!document.querySelector('#tcGo .y')]"); check('6戦おつかれさま' in q[0] and '馬バトルは何回でもできるよ' in q[0] and not q[1] and S(pg)['race'] is None, f'7戦目は ない（第4.330版：馬バトルの 入口だけ・{q[0]!r}）'); shot(pg, 'v323_over'); pg.locator('#tcGo .nn').tap(); pg.wait_for_function("()=>!TCRun.isOpen()", timeout=5000)
            # 次の 色の 子 → はじめから
            pg.wait_for_timeout(3600); pg.evaluate("()=>TCApp.test.grow('switch')"); pg.wait_for_timeout(1500); idle(pg); pg.evaluate("()=>{TCApp.test.prize(null);TCApp.test.push()}"); pg.wait_for_timeout(700); tap(pg, 526, 1440); pg.wait_for_function("()=>TCApp.state.color===2&&TCApp.state.cares===0", timeout=9000); pg.wait_for_timeout(1500); s = S(pg)
            check(s['run'] == {'m': [0, 0, 0, 0], 'given': 0, 'use': 0, 'bond': 0, 'train': 0, 'got': 0, 'tell': 0, 'tk': 0, 'places': []} and s['tr'] == 0 and s['lv'] == 0 and s['gen'] == 4, '次の 色の 子：脚質・達成・出走権・レースは はじめから（また 鍵つき）'); check(not pg.errs, f'エラーなし（{pg.errs[:3]}）'); pg.context.close()
            # 台帳に 入らなかった とき → 次に 開いた ときに もう一度（1回だけ）
            pg = page(b, state(color=3, **base)); race_in(pg, 'win'); pg.evaluate("()=>{window.OFFW=true}"); race_out(pg); s = S(pg); check(s['race'] and s['race']['fin'] and s['race']['fin']['prize'] == 5000 and s['gr'] == [], 'ポイントが 入らなかった：なくさないで 覚えて いる'); pg.reload(); opened(pg); pg.wait_for_timeout(800); s = S(pg); check(s['race'] is None and len(s['gr']) == 1 and s['gr'][0]['n'] == 5000 and s['run']['places'] == [1], '次に 開いた とき：ちゃんと もらえる（1回だけ）'); pg.context.close()
            # レースの 途中で 馬が かわって いた（次の 子）：続きは 見られる・今の 子の 着順には 入れない
            st = json.loads(json.dumps(state(color=2, cares=3, lv=0, gen=8, race=dict(e0, gen=3)))); pg = page(b, st); pg.wait_for_timeout(1200); tap(pg, *RACE); race_out(pg); s = S(pg); check(s['race'] is None and s['run']['places'] == [] and s['run']['tk'] == 0 and len(s['gr']) == 1, '前の 子の レースの 続き：ポイントは もらえる・今の 子の 記録には 入れない'); pg.context.close()

        if on('full'):
            print('■ レースを さいごまで 見る（音の じゅんばん・60コマ／秒の 動画・3D・表彰）')
            pg = page(b, state(cares=230, lv=4, color=2, hn='クロ', run={'m': [4, 4, 0, 0], 'given': 8, 'got': 1, 'tk': 6, 'bond': 30, 'train': 15}))
            race_in(pg, 'win'); f = frame(pg); pg.wait_for_timeout(500); act = pg.evaluate("()=>{const E=TCApp.state.race,d=tengerSkillsX(E);return d}".replace('tengerSkillsX(E)', 'TCRun.outcome(E)')); f.locator('#draw').tap(); f.wait_for_selector('#lineup:not([hidden])', timeout=9000); pg.wait_for_timeout(2600); f.locator('#lineup').tap(); f.wait_for_selector('#enterRace:not([hidden])'); pg.wait_for_timeout(250); f.locator('#enterRace').tap()
            f.wait_for_selector('#finishRace:not([hidden])', timeout=60000); t0 = time.time(); seen = set(); vid = []; order = []
            while time.time() - t0 < 120:
                pg.wait_for_timeout(250); q = f.evaluate("()=>{const c=document.getElementById('course'),v=document.getElementById('victor');return [document.getElementById('timer').textContent,!document.getElementById('showPlaces').hidden,c.videoWidth,c.videoHeight,document.getElementById('landscape').hidden,!!v&&!v.hidden,window.tengerSound?tengerSound.playing:[]]}"); vid.append(q[2:5]); order += [x for x in q[6] if x not in order]; k = int(q[0].split(':')[1]); seen.add((k, q[5]))
                if q[1]: break
            d = time.time() - t0; pg.wait_for_timeout(300); check(q[1] and 45 < d < 75 and k == 50, f'さいごまで 走って 止まる（{d:.0f}秒・時計 {q[0]}）'); check([1080, 1920, True] in vid and not any(not v[2] for v in vid), '競馬場は 動画（1080×1920）の まま（止まった 絵に 切りかわらない）')
            check(any(on3d for s_, on3d in seen if 5 <= s_ < 27) and any(on3d for s_, on3d in seen if s_ >= 31), '馬は まさちゃんの 3D（直線・優勝・表彰）'); s = S(pg); check(s['run']['places'] == [1] and s['pts'] == 41180, 'ゴールの ときに 1着・5,000P'); shot(pg, 'v323_podium')
            f.locator('#showPlaces').tap(); pg.wait_for_timeout(600); f.locator('#afterRace').tap(); pg.wait_for_timeout(1200); order = [x for x in order if x in ('field', 'stride', 'fanfare')]      # 第4.324版：音は まさちゃんの もの（race/sound.js：くわしくは test_v324.py）
            check(order == ['field', 'stride', 'fanfare'], f'音の じゅんばん：レース → ウイニングランの ひづめ → ファンファーレ（{order}）'); check(pg.evaluate("()=>TCRun._t.snd") is None and not pg.errs, f'とじた あとに 音が のこらない・エラーなし（{pg.errs[:2]}）'); pg.context.close()

        if on('visit'):
            print('■ 神様馬・幻の馬が いる 間・「← 戻る」')
            pg = page(b, state(cares=230, lv=4, run={'m': [2, 2, 2, 2], 'given': 8, 'got': 1, 'tk': 6}, tr=2)); tap(pg, *BOARD); pg.wait_for_timeout(700); check(pg.evaluate("()=>document.querySelector('#trainingPanel').open"), '脚質ボードを 押す → 脚質適性の 画面'); t = pg.locator('#trainingPanel').inner_text(); check('本気スイッチ' in t and '努力スイッチ' in t and '1/8' in t, '脚質適性：メーターと 発動の 確率'); pg.locator('[data-tc=back]').evaluate('e=>e.click()'); pg.wait_for_timeout(300); check(pg.evaluate("()=>!document.querySelector('#trainingPanel').open&&document.querySelector('#tcOv').classList.contains('on')"), '「← 戻る」で 脚質適性だけ とじる')
            for k in ('maboroshi', 'kamisama'):
                pg.evaluate("k=>TCApp.test.visit(k)", k); pg.wait_for_function("()=>!!TCApp.state.visit&&TCCare.S.fitK<0.01&&TCCare.S.runK<0.01", timeout=20000); pg.wait_for_timeout(4500); shot(pg, 'v323_' + k); tap(pg, *RACE); pg.wait_for_timeout(300); tap(pg, *TRAIN); pg.wait_for_timeout(300); tap(pg, *BOARD); pg.wait_for_timeout(300); check(pg.evaluate("()=>!TCRun.isOpen()") and S(pg)['run']['tk'] == 6, f'{k}：脚質ボードと 2つの ボタンは 出ない・押しても 何も おきない')
            pg.evaluate("()=>TCApp.test.visit(null)"); pg.wait_for_function("()=>!TCApp.state.visit&&TCCare.S.fitK>0.9", timeout=20000); s = S(pg); check(s['run']['m'] == [2, 2, 2, 2] and s['run']['tk'] == 6, 'いつもの 馬に もどる：脚質と 出走権は そのまま'); check(not pg.errs, f'エラーなし（{pg.errs[:2]}）'); pg.context.close()
            pg = page(b, state(cares=230, lv=4, run={'m': [2, 2, 2, 2], 'given': 8, 'got': 1, 'tk': 6}), 820, 1180); tap(pg, *BOARD); pg.wait_for_timeout(700); check(pg.evaluate("()=>document.querySelector('#trainingPanel').open"), 'iPad：脚質適性が 開いた ままに なる（開いた 指の クリックで とじない）'); pg.context.close()

        if on('app'):
            print('■ 本物の アプリの 中で（ポイントの 台帳・履歴）')
            cx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, locale='ja-JP', timezone_id='Asia/Tokyo'); cx.add_init_script("try{if(!localStorage.getItem('tengel.tc'))localStorage.setItem('tengel.tc'," + json.dumps(json.dumps(state(cares=230, lv=4, color=4, hn='キナコ', run={'m': [2, 2, 2, 2], 'given': 8, 'got': 1, 'tk': 6}))) + ")}catch(e){}"); pg = cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            pg.goto(APP); pg.wait_for_timeout(1500)
            if pg.locator('#gateGo').count(): pg.click('#gateGo'); pg.wait_for_timeout(700)
            pg.wait_for_function("()=>{const g=document.querySelector('#gate');return (!g||g.hidden||getComputedStyle(g).display==='none')&&window.TengelWallet&&window.TCOpen}", timeout=15000); pg.wait_for_timeout(800); t0 = pg.evaluate("()=>TengelWallet.total()"); pg.evaluate("()=>TCOpen()"); pg.wait_for_function("()=>window.TCApp&&TCCare.on&&TCCare.S.fitK>0.9", timeout=60000); pg.wait_for_timeout(1200)
            race_in(pg, 'win'); id_ = pg.evaluate("()=>TCApp.state.race.raceId"); race_out(pg); pg.wait_for_timeout(600); r = pg.evaluate("id=>({t:TengelWallet.total(),e:TengelWallet.snapshot().events.filter(e=>e.id===id).map(e=>e.amount),race:TCApp.state.race})", id_); check(r == {'t': t0 + 5000, 'e': [5000], 'race': None}, f'ポイントの 台帳に 5,000P（{t0} → {r["t"]}）'); shot(pg, 'v323_app')
            pg.evaluate("()=>TCApp.close()"); pg.wait_for_timeout(500); hs = pg.evaluate("()=>{const e=TengelWallet.snapshot().events.find(e=>/レース/.test(JSON.stringify(e)));return e?JSON.stringify(e):''}"); check('トレーニングセンターのレース（暁の蹄賞）' in hs, f'履歴の 名前（{hs[:120]}）'); check(not errs, f'エラーなし（{errs[:2]}）'); cx.close()
        if on('friend'):
            print('■ ④ 近くの フレンド：近況が 向かって いる 途中で「追加をおわる」「閉じる」')
            # にせの iPhone 2台（test_v260.py の FRSIM）：近況の 字だけ LAT ミリ秒 おくれて 届く。切る（bye・stop）と 途中の 字は 消える
            FAKE = re.search(r'\nFAKE = """(.*?)"""', rd('test_native.py'), re.S).group(1); FRSIM = re.search(r'\nFRSIM = r"""(.*?)"""', rd('test_v260.py'), re.S).group(1).split('// 第4.318版 AGREE：')[0]
            for LAT, how in ((60, 'addoff'), (700, 'addoff'), (700, 'close')):
                P = []
                for i, nm in enumerate(('あか', 'あお')):
                    c = b.new_context(viewport={'width': 390, 'height': 844}, locale='ja-JP', timezone_id='Asia/Tokyo'); c.add_init_script(FAKE); c.add_init_script(FRSIM); pg = c.new_page(); pg.goto(APP); pg.wait_for_timeout(1300)
                    if pg.locator('#gateGo').count(): pg.click('#gateGo'); pg.wait_for_timeout(600)
                    pg.wait_for_function("()=>{const g=document.querySelector('#gate');return (!g||g.hidden||getComputedStyle(g).display==='none')&&window.TengelFriend&&document.querySelector('#frBtn')}", timeout=15000)
                    pg.evaluate("n=>{const T=TengelFriend,S=T._t.S;S.me.name=n;S.rules=1;if(S.net)S.net.stop=true;localStorage.setItem('tengel.friend',JSON.stringify(S));T.open()}", nm); pg.wait_for_timeout(300)
                    if not pg.locator('#frOv [data-fr=add]').count(): pg.click('#frOv [data-fr=more]'); pg.wait_for_timeout(200)
                    pg.click('#frOv [data-fr=add]'); P.append(pg)
                fly, lost, asked, ended, t0 = [], 0, False, 0, time.time()
                while time.time() - t0 < 12:
                    now = time.time()
                    for i in (0, 1):
                        for m in P[i].evaluate('() => window.__frOut.splice(0)'):
                            if m['type'] in ('bye', 'stop'): n0 = len(fly); fly = [x for x in fly if not (x[1] == i and x[2]['type'] == 'data')]; lost += n0 - len(fly)
                            fly.append((now + (LAT if i == 1 and m['type'] == 'data' else 40) / 1000, i, m))
                    for x in [x for x in fly if x[0] <= time.time()]: fly.remove(x); P[1 - x[1]].evaluate('(m) => window.__frIn(m)', x[2])
                    if not asked and P[0].locator('#frOv [data-fr=req]:not([disabled])').count(): P[0].click('#frOv [data-fr=req]'); asked = True
                    if P[1].locator('#frOv [data-fr=askok]').count(): P[1].click('#frOv [data-fr=askok]')
                    if ended == 0 and P[1].evaluate("()=>{const f=TengelFriend._t.S.friends[0];return !!(f&&f.snap)}"): P[1].click(f'#frOv [data-fr={how}]'); ended = 1      # 自分に 届いた その とき（相手へは まだ 向かって いる）
                    P[0].wait_for_timeout(15)
                    if ended and all(p_.evaluate("()=>TengelFriend._t.P.conn===null") for p_ in P) and not fly: break
                P[0].wait_for_timeout(300); r = [p_.evaluate("()=>{const T=TengelFriend._t,f=T.S.friends[0];return [f?f.name:null,!!(f&&f.snap),T.P.on,T.P.conn===null]}") for p_ in P]
                check(ended == 1 and lost == 0 and r[0][:2] == ['あお', True] and r[1][:2] == ['あか', True] and r[1][2] is False, f"おくれ {LAT}ミリ秒・{'「追加をおわる」' if how == 'addoff' else '「閉じる」'}を すぐ 押す：2人とも 登録できて、電波は 止まる（消えた 字 {lost}・{r}）")
                for pg in P: pg.context.close()
        b.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
