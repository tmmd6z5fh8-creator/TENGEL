# 第4.248版の テスト（GitHub の Mac の 本物の Vision〈run 224・第4.247版〉で 見つけた こと：架空の Android の オッズの 画面〈j_odds_a〉の 上の「15:34 ✉ ⊙」の
#   アイコンが 日本語の 字に 読めて、時計の 15:34 が 発走に なった ＝ 第4.247版の「iPhone以外の端末の場合でも」の 残り）
#   ① 上の はしの 時計：時刻の ほかの 字が アイコンの 読みまちがい くらい（日本語 1字まで・記号や 英数字と いっしょなら 3字まで）で、
#      R や レースの 言葉（CLOCK_NG）が ない ときも 時計（ocr_local.js の clocky）。見出しの 時刻（「東京 15:40」「大井 9R 18:05」「発走 18:05」）は 前と 同じ
#   ② GitHub の Mac：オッズの 画面 4つを 本物の Vision で 読んだ ときの 上と 下の はしの 字も 出す（selftest.js の ocrodds の edge・run.sh の ODDSPY）
#   python3 test_v248.py
import json, os, re, subprocess, sys
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


oc = open('ocr_local.js', encoding='utf8').read()
print('■ ① 上の はしの 時計（ocr_local.js の clocky）')
check("var CLOCK_NG = /発\\s*走|締|現\\s*在|更\\s*新|競\\s*走|レース|オッズ|競\\s*馬|出\\s*馬|単\\s*勝|複\\s*勝|\\d\\s*回|\\d\\s*R(?![a-zA-Z])/;" in oc
      and "return jp <= 1 || (jp <= 3 && /[^\\s぀-ヿ一-龥\\d]/.test(rest.replace(/[年月日曜火水木金土午前後()（）\\/.:\\-]/g, '')));" in oc and 'if (CLOCK_NG.test(t)) return false;' in oc,
      'アイコンの 読みまちがい（日本語 1字・記号と いっしょなら 3字まで）でも 時計・R や レースの 言葉が あれば 時計に しない')
JS = r'''
const O = require('./ocr_local.js');
const W = (t, x = 0.03, y = 0.01, w = 0.5, h = 0.015) => ({ text: t, x, y, w, h });
const body = [W('大井 9R', 0.05, 0.08, 0.3, 0.02), W('ダ1400m 12頭 良', 0.05, 0.11, 0.5, 0.02)], S = ls => O.parseOne(ls).start;
const icon = ['15:34 区 ◎', '15:34区', '15:34 図の ◎ 87%', '午後3:34 回', 'マム 87% 15:34'].map(t => S([W(t)].concat(body)));
const head = ['東京 15:40', '大井 9R 18:05', '発走 18:05', '東京競馬 15:40'].map(t => S([W(t)].concat(body)));
const fs = require('fs'), J = n => JSON.parse(fs.readFileSync('testdata/ocr/' + n + '.json', 'utf8')).lines;
const mock = ['j_odds', 'j_odds_a', 'j_odds_pc', 'j_odds_fin'].map(n => { const d = O.parse([J(n)]); return [d.closed, d.start]; });
console.log(JSON.stringify({ icon, head, mock }));
'''
r = subprocess.run(['node', '-e', JS], capture_output=True, text=True, cwd=W)
try: o = json.loads(r.stdout.strip().split('\n')[-1])
except Exception: o = {}
check(o.get('icon') == [None] * 5, f'上の 時計の アイコンが 日本語の 字に 読めても 発走に しない（「15:34 区 ◎」「15:34区」「15:34 図の ◎ 87%」「午後3:34 回」「マム 87% 15:34」→ {o.get("icon")}）')
check(o.get('head') == ['15:40', '18:05', '18:05', '15:40'], f'上の はしの 見出しの 時刻は 読む（「東京 15:40」「大井 9R 18:05」「発走 18:05」「東京競馬 15:40」→ {o.get("head")}）')
check(o.get('mock') == [[None, None], [None, None], [None, None], ['最終オッズ', None]], f'第4.247版の 架空の オッズの 画面 4つは 前と 同じ（{o.get("mock")}）')
r2 = subprocess.run(['node', 'test_ocr_local.js'], capture_output=True, text=True, cwd=W)
tail = (r2.stdout.strip().split('\n') or [''])[-1]
check(r2.returncode == 0 and tail.startswith('FAILS 0') and r2.stdout.count('✅') >= 225, f'画像の 読み取りの テスト（test_ocr_local.js：{r2.stdout.count("✅")}こ・{tail[:40]}）')
print('■ ② GitHub の Mac（上と 下の はしの 字）')
sj = open('ios/ci/selftest.js', encoding='utf8').read(); rs = open('ios/ci/run.sh', encoding='utf8').read()
check("edge: (raw && raw.lines || []).filter(function (l) { return l.y < 0.06 || l.y > 0.93; }).map(at) };" in sj and 'var raw = await TengelNative.readText(b64)' in sj[sj.index("await step(R, 'ocrodds'"):]
      and '" / edge android %s / pc %s" % (e("j_odds_a"), e("j_odds_pc"))' in rs,
      'オッズの 画面 4つの 上と 下の はしで 本物の Vision が 読んだ 字を 出す（ocrodds の edge・ODDSPY の「edge android … / pc …」）')
print()
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
