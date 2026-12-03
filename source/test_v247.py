# 第4.247版の テスト（まさちゃん 2026/11/29 16:01「あと、これスクショの時間見ると分かると思うけど、締め切り前なのに締め切りレースにされた！理由見つけて改善して！
#   また、iPhone以外の端末の場合でも改善できるようにできないかな？」：15:34 の スクショ〈発走 15:40・オッズ「15:33現在」〉）
#   わけ：オッズの 画面の 下の 注意書き「発売締切直後に表示される最終オッズは、その後に競走除外が発生した場合、変動します。」の「発売締切」（と「最終オッズ」）を、
#         画像の 読み取り（ocr_local.js の closedWord）が「発売が 終わった 言葉」と みなして いた（この 注意書きは 締切の 前も ずっと 出て いる）
#   ① 説明の 文（注意書き）の 中の 言葉は 締切済みの 印に しない（文の しるし：「※」で 始まる・場合・ことがあります・変動・表示され・示します・ご注意・ご了承・直後・以降）。
#      「締切直後」「締切後」「締切以降」「締切間際」も 締切済みに しない。締切の あとの 見出し「最終オッズ」・「締切済み」「発売は終了しました」などは 前と 同じ
#   ② ほかの 端末の スクショ：注意書きの 折り返しが ちがって も 同じ（iPhone・Android・パソコン）・Android の 上の 時計（アイコンつき・「午後」）・
#      パソコンの タスクバーの 時計（右下の「15:34」「2026/11/29」）を 発走に しない（発走に なると、その 時刻を すぎた ところで「発走 ○○ をすぎている」で 締切済みに なる）
#   ③ 架空の オッズの 画面（testdata/ocr/make_mock.py の j_odds・j_odds_a・j_odds_pc・j_odds_fin）・GitHub の Mac の 本物の Vision（selftest.js の ocrodds・run.sh の ODDSPY）
#   ⑤ アプリで 読む（App Store版を アプリ版として 開く：15:35 に 読む → 締切済みに しない・15:41 → 時刻で 締切済み・「最終オッズ」の 見出し → 締切済み）
#   ④ 時刻での 締切（src.html の closedOf）は 前と 同じ：読み込んだ ときの 時刻（端末の 時計）と 発走を くらべる（スクショの 時計は 使わない＝あとから 読みこんで 予約する ことは できない）
#   python3 test_v247.py
import json, os, re, subprocess, sys
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


oc = open('ocr_local.js', encoding='utf8').read()
print('■ ① 説明の 文の 中の 言葉（ocr_local.js）')
check("var NOTICE = /場\\s*合|こ\\s*と\\s*が\\s*(?:あ\\s*り|ご\\s*ざ\\s*い)|変\\s*動|表\\s*示\\s*さ\\s*れ|示\\s*し\\s*ま\\s*す|ご\\s*注\\s*意|ご\\s*了\\s*承|直\\s*後|以\\s*[降後]/;" in oc
      and "if (notice(m.index, m.index + m[0].length)) continue;" in oc and "return /^\\s*※/.test(text.slice(a, s)) || NOTICE.test(text.slice(a, b));" in oc,
      '説明の 文の しるし（NOTICE）と、文の 中の 言葉を とばす しかけ（notice：前は 同じ 行の「。」まで・後ろは「。」か 2行 まで・60字 まで）')
check("締\\s*め?\\s*切(?!\\s*り?\\s*(?:前|直前|直後|後|以\\s*[降後]|間際|間近|" in oc and "AFTER_NG = /^\\s*(?:[:：]?\\s*\\d{1,2}:\\d{2}|前|直前|直後|後|以\\s*[降後]|間際|間近|" in oc,
      '「締切直後」「締切後」「締切以降」「締切間際」は 締切済みの 言葉に しない（すぐ 下・となりの 字も）')
print('■ ② ほかの 端末の 時計（ocr_local.js）')
check("function clocky(t) {" in oc and "if (!jp) return true;" in oc      # 第4.248版：アイコンの 読みまちがいも 時計（test_v248）
      and "it.yc < 0.045 || (it.yc > 0.955 && ((it.x >= 0.75 && it.w <= 0.25) ||" in oc,
      '上の はしの 時計（アイコン・午前／午後 つきも）・下の はしの パソコンの 時計（右の はしか 日付つき）')
print('■ ① ② の ふるまい（node：まさちゃんの スクショと 同じ 形の 字）')
JS = r'''
const O = require('./ocr_local.js');
const L = (ts, y0 = 0.05, dy = 0.03) => ts.map((t, i) => ({ text: t, x: 0.03, y: y0 + i * dy, w: 0.9, h: 0.02 }));
const head = ['2026年11月29日(日曜)', '5回東京8日 12R 15:33現在オッズ', 'テンゲルカップ GI 出馬表', '人気 馬番 馬名 単勝 複勝(3着払い)', '1 6 ミラクルアロー 2.4 1.1 - 1.3', '2 2 テンゲルクイーン 4.1 1.6 - 2.2'];
const note = ['単勝オッズの赤表示は、10倍未満を示します。', '発売締切直後に表示される最終オッズは、その後に競走除外が', '発生した場合、変動します。'];
const card = ['2026年11月29日(日曜) 5回東京8日', '12R テンゲルカップ GI', 'コース 2400m 芝・左 発走15:40', '天候:晴 芝:良'];
const clock = { text: '15:34', x: 0.07, y: 0.012, w: 0.12, h: 0.02 }, aclk = { text: '15:34 ✉ ◉ 4G 87%', x: 0.03, y: 0.01, w: 0.9, h: 0.015 };
const pcclk = [{ text: '15:34', x: 0.96, y: 0.965, w: 0.03, h: 0.012 }, { text: '2026/11/29', x: 0.93, y: 0.98, w: 0.06, h: 0.012 }];
const d3 = O.parse([[clock].concat(L(card, 0.08)), [clock].concat(L(head.concat(note), 0.08))]);
const fin = O.parse([L(head.map(t => t.replace('15:33現在オッズ', '最終オッズ')).concat(note))]);
const a = O.parse([[aclk].concat(L(head.concat(note), 0.08))]), pc = O.parse([L(head.concat([note.join('')]), 0.05).concat(pcclk)]);
console.log(JSON.stringify({ d3: [d3.closed, d3.soon, d3.start, d3.venue, d3.r, d3.date], fin: fin.closed, a: [a.closed, a.start], pc: [pc.closed, pc.start] }));
'''
r = subprocess.run(['node', '-e', JS], capture_output=True, text=True, cwd=W)
try: o = json.loads(r.stdout.strip().split('\n')[-1])
except Exception: o = {}
check(o.get('d3') == [None, False, '15:40', '東京', 12, '2026-11-29'], f'まさちゃんの スクショと 同じ 形（出馬表〈発走15:40〉＋ オッズ〈15:33現在・下に 注意書き〉・上に 時計 15:34）→ 締切済みに しない・発走 15:40（{o.get("d3")}）')
check(o.get('fin') == '最終オッズ', f'締切の あと：見出しが「最終オッズ」→ 締切済み（{o.get("fin")}）')
check(o.get('a') == [None, None] and o.get('pc') == [None, None], f'Android の 時計（アイコンつき）・パソコンの タスクバーの 時計 → 発走に しない・注意書きでは 締切済みに しない（{o.get("a")}・{o.get("pc")}）')
r2 = subprocess.run(['node', 'test_ocr_local.js'], capture_output=True, text=True, cwd=W)
tail = (r2.stdout.strip().split('\n') or [''])[-1]
check(r2.returncode == 0 and tail.startswith('FAILS 0') and r2.stdout.count('✅') >= 200, f'画像の 読み取りの テスト（test_ocr_local.js：{r2.stdout.count("✅")}こ・{tail[:40]}）')
print('■ ③ 架空の オッズの 画面・GitHub の Mac')
D = os.path.join(W, 'testdata', 'ocr'); C = os.path.join(W, 'ios', 'ci', 'ocr'); J = ['j_odds', 'j_odds_a', 'j_odds_pc', 'j_odds_fin']
mm = open(os.path.join(D, 'make_mock.py'), encoding='utf8').read()
check(all(os.path.isfile(os.path.join(D, n + '.jpg')) and os.path.isfile(os.path.join(D, n + '.json')) and os.path.isfile(os.path.join(C, n + '.jpg'))
          and open(os.path.join(D, n + '.jpg'), 'rb').read() == open(os.path.join(C, n + '.jpg'), 'rb').read() for n in J)
      and 'def page_j(' in mm and "VIEW = {'j_odds_a': (412, 915, 2.625), 'j_odds_pc': (1280, 800, 1)}" in mm and '発売締切直後に表示される最終オッズは、その後に競走除外が発生した場合、変動します。' in mm,
      '架空の オッズの 画面 4つ（iPhone・Android・パソコン・締切の あと：make_mock.py の page_j）・ci/ocr の 画像は testdata と 同じ')
sj = open('ios/ci/selftest.js', encoding='utf8').read(); rs = open('ios/ci/run.sh', encoding='utf8').read()
check("await step(R, 'ocrodds', async function () {" in sj and "list = ['j_odds', 'j_odds_a', 'j_odds_pc', 'j_odds_fin']" in sj and "ODDSPY='" in rs
      and 'say "   ocr odds note: $(python3 -c "$ODDSPY" "$OUT/iphone-report-1.json" 2>&1)"' in rs and 'want = {"j_odds": None, "j_odds_a": None, "j_odds_pc": None, "j_odds_fin": "最終オッズ"}' in rs,
      'GitHub の Mac：本物の Vision で 4つ 読む（selftest.js の ocrodds）→ 注意書きでは 締切済みに しない・時計を 発走に しない・「最終オッズ」は 締切済み（run.sh の ODDSPY）')
print('■ ④ 時刻での 締切（src.html の closedOf）は 前と 同じ')
src = open('src.html', encoding='utf8').read()
co = src[src.index('function closedOf(f, d) {'):src.index('const closedWhy')]
check("const now = new Date(), today = todayJST();" in co and ("return now.getTime() >= when ? { by: 'time', id, at: now.toISOString(), start: t || '' } : null;" in co
      or "return now.getTime() >= when + (t ? RSV_GRACE : 0) ? { by: 'time', id, at: now.toISOString(), start: t || '' } : null;" in co)      # 第4.259版：発走時刻の 1分後 まで は 締切済みに しない
      and "if (d && d.closed) return { by: 'kw', word: String(d.closed).slice(0, 12), id, at: now.toISOString() };" in co,
      '読み込んだ ときの 時刻（端末の 時計）と 発走を くらべる（スクショの 時計では 決めない）・画面の 言葉で 決める しくみも 前と 同じ')

print('■ ⑤ アプリで 読む（App Store版を localhost で アプリ版として 開く・Vision の かわりに 読めた 文字を わたす：test_native.py の FAKE）')
#   ページの いまは 2026/11/29 15:35（日本）＝ まさちゃんの スクショの すぐ あと（発走 15:40 の 前）。1枚目＝架空の 出馬表（g_card_t を 11/29 東京12R 発走15:40 に）・2枚目＝オッズの 画面（j_odds…）
import shutil, time
from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v247'); PORT = 8879; APP = f'http://localhost:{PORT}/APP/'
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL,
               env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read()
assert "window.__NATIVE = location.protocol === 'tengel:';" in html
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = re.search(r'\nFAKE = """(.*?)"""', open(os.path.join(W, 'test_native.py'), encoding='utf8').read(), re.S).group(1)      # アプリの 窓口の にせもの（画像の 読み取りは window.__ocrLines）
ld = lambda n: json.load(open(os.path.join(D, n + '.json'), encoding='utf-8'))['lines']


def card(start='15:40'):
    """1枚目：架空の 出馬表（g_card_t：東京 12R）の 見出しを 11/29・発走を 15:40 に"""
    out = []
    for ln in ld('g_card_t'):
        t = ln['text']
        if t == '2026年11月28日(土曜) 5回東京7日': t = '2026年11月29日(日曜) 5回東京8日'
        elif t.startswith('コース 2400m'): t = f'コース 2400m 芝・左 発走{start}'
        out.append(dict(ln, text=t))
    assert sum(1 for x in out if x['text'] == '2026年11月29日(日曜) 5回東京8日') == 1 and sum(1 for x in out if x['text'].endswith('発走' + start)) == 1
    return out


CL = """() => { const q = s => document.querySelector(s), t = s => (q(s) || {}).innerText || ''; const f = JSON.parse(localStorage.getItem('tengel.form') || '{}');
  return { msg: t('#ocrMsg'), chips: [...document.querySelectorAll('#result .chip')].map(c => c.innerText), reserve: document.querySelectorAll('#recCard [data-rsv=reserve]').length,
    closed: f.closed || null, r: q('#fR').value, date: f.date, start: f.start || '', venue: f.venue || '' }; }"""
DATE_AT = lambda hh, mm: ("(() => { const D = Date, OFF = Date.UTC(2026, 10, 29, %d, %d, 0) - D.now();" % (hh - 9, mm)) + """
  class FD extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + OFF); } static now() { return D.now() + OFF; } }
  FD.UTC = D.UTC; FD.parse = D.parse; window.Date = FD; })();"""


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
        b = p.chromium.launch()

        def page_at(hh, mm):
            ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
            ctx.add_init_script(DATE_AT(hh, mm)); ctx.add_init_script(FAKE)
            ctx.expose_binding('__saveBackup', lambda s, t: None); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
            pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(700)
            pg.evaluate("TengelWallet.grant('test-v247-read', 4000, 'テストの 足し')")
            return pg

        JPG = [os.path.join(D, 'g_card_t.jpg'), os.path.join(D, 'j_odds.jpg'), os.path.join(D, 'c_sanrentan.jpg')]
        #   第4.251版：別の レースを 読む ときは 前の レースの 3連単1位を 引きつがない → 同じ レース（12R）の 3連単の 人気順（見出し「12R　3連単」）も いっしょに 読む
        TRI = [dict(l, text=l['text'].replace('大井競馬場 9R', '12R')) for l in ld('c_sanrentan')]

        def read(pg, ims, wait=2600):
            pg.evaluate("(L) => { window.__ocrLines = L; }", ims)
            pg.set_input_files('#ocrFile', JPG[:len(ims)]); pg.wait_for_timeout(wait)
            return pg.evaluate(CL)

        ok_open = lambda c: c['closed'] is None and '締切済み' not in c['msg'] and not any('締切済み' in x for x in c['chips']) and c['reserve'] == 1
        pg = page_at(15, 35)
        check(pg.evaluate("() => new Date().toISOString()").startswith('2026-11-29T06:35'), 'ページの いまは 2026/11/29 15:35（日本）')
        c1 = read(pg, [card(), ld('j_odds'), TRI])
        check(c1['date'] == '2026-11-29' and c1['start'] == '15:40' and c1['r'] == '12' and ok_open(c1),
              f'⑤ 出馬表（発走 15:40）＋ オッズ（下に 注意書き）を 15:35 に 読む → 締切済みに しない・「買い目を予約」が 出る（{c1["closed"]}・{c1["date"]} {c1["start"]} {c1["r"]}R）')
        c2 = read(pg, [card(), ld('j_odds_a')])
        check(c2['start'] == '15:40' and ok_open(c2), f'⑤ Android の オッズの 画面（上に「15:34 ✉ ⊙」）でも 締切済みに しない・発走は 出馬表の 15:40（{c2["closed"]}・{c2["start"]}）')
        c3 = read(pg, [ld('j_odds_pc')])
        check(c3['r'] == '12' and c3['closed'] is None and '締切済み' not in c3['msg'] and c3['start'] in ('', '15:40'),
              f'⑤ パソコンの オッズの 画面 だけ（下の タスクバーに「15:34」）→ 締切済みに しない・時計を 発走に しない（{c3["closed"]}・発走「{c3["start"]}」）')
        c4 = read(pg, [card(), ld('j_odds_fin')])
        check(bool(c4['closed']) and c4['closed'].get('by') == 'kw' and '最終オッズ' in (c4['closed'].get('word') or '') and '締切済みのレース' in c4['msg'] and c4['reserve'] == 0,
              f'⑤ 締切の あとの オッズの 画面（見出し「最終オッズ」）→ 締切済み（前と 同じ：{c4["closed"] and c4["closed"].get("word")}）')
        pg2 = page_at(15, 41)
        c5 = read(pg2, [card(), ld('j_odds'), TRI])
        check(bool(c5['closed']) and c5['closed'].get('by') == 'time' and c5['closed'].get('start') == '15:40' and re.search(r'発走 15:40 を(?:す|過)ぎている', c5['msg']),
              f'⑤ 発走 15:40 を すぎた 15:41 に 読む → 締切済み（時刻：前と 同じ・{c5["closed"] and c5["closed"].get("by")}・{c5["closed"] and c5["closed"].get("start")}）')
        b.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)
check(not errs, f'⑤ ページの エラー なし（{errs[:2]}）')
print()
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
