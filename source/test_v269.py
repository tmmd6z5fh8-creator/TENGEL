# 第4.269版（APP_VER 2026.12.06-5）のテスト
#   python3 test_v269.py
#   まさちゃん 2026/12/06 14:52「このレースな10Rじゃなくて、1Rになってしまう原因明確にして改善して！」（中央の 出馬表・オッズの スクショ 3枚）・
#   15:12「あと判定とか単勝5連単とか、選んでいるページがどこなのか分かりにくいから、分かりやすくして！」
#   原因：① 出馬表の 見出し「（ロゴ）① 10R ○○ステークス」の 丸数字が NFKC で「1」に なり、すきま なしで 読めると「…5110R」→ R が 読めない
#         ② Vision が「10R」の「0」を 英字の「O」に 読む（オッズの 見出し「5回○○2日 1OR」）→ R が 読めない
#         ③ R が 読めない まま だと、入力に 前から 入って いた R（同じ 日・同じ 開催場の 1R）が のこった
#   直し：ocr_local.js（norm・rFix・rSpots・名前の 行）・pwa_shim.js（読み直しの 字で R：rb・切りかえの 札の 色：tabFix）・src.html（ocrNewRace：発走・距離が ちがえば 別の レース）
#   下の タブ：選んで いる ページは 紺の 丸い 札（白い 字）＋ 上の ふちに 金の 線（着せ替えの ときは 札の ふち）
#   本物の Vision での たしかめは GitHub の Mac（ios/ci/selftest.js の ocrwin・run.sh の WINPY）
import os, re, shutil, subprocess, sys, time, json
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails, errs = [], []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
ocr, shim, src, st, run = rd('ocr_local.js'), rd('pwa_shim.js'), rd('src.html'), rd('ios/ci/selftest.js'), rd('ios/ci/run.sh')

print('■ コード')
check("replace(/([①-⑳⓪⓵-⓾❶-➓])(?=\\s*[0-9０-９])/g, '$1 ').normalize('NFKC')" in ocr and 'function rFix(s) {' in ocr and 'function rSpots(lines) {' in ocr
      and 'var rtext = all.map(function (s) { s = rFix(s); return tabRow(s, rPat) ? \'\' : s; }).join(\'\\n\');' in ocr and 'rFix: rFix, rSpots: rSpots' in ocr and 'WIN5' not in ocr,
      'ocr_local.js：丸数字の あとを あけて から NFKC・Rの読みまちがいの 直し（rFix）・Rの 所（rSpots）・ロゴの 名前は 書かない（WIN5 の字 なし）')
check('function tabFix(all, d, log) {' in shim and 'function tabPick(P, row) {' in shim and "p = p.then(function (d0) { return tabFix(all, d0, log); });" in shim
      and shim.index('return bandFix(all, d0, log)') < shim.index('return tabFix(all, d0, log)') and "var wantR = want.indexOf('r') >= 0 && !!O.rSpots, rb = [];" in shim,
      'pwa_shim.js：読み直しの 字で R（rb）→ まだないときは 切りかえの 札の 色（tabFix・読み直しの あと）')
# 第4.275版：R が 読めても 発走時刻・距離が ちがえば 別の レース（同じ 日の ちがう 開催場の 同じ R：test_v275.py）→ R が 読めない ときも そのまま 入る
check("|| (!!d.start && !!f.start && hm(d.start) !== hm(f.start)) || (+d.dist > 0 && +f.dist > 0 && +d.dist !== +f.dist);" in src,
      'src.html：R が 読めなくても 発走時刻・距離が ちがえば 別の レース（前の Rを のこさない：第4.275版から R が 読めても）')
check('.tabbar button[aria-selected="true"]{background:var(--primary);color:var(--primary-ink)}' in src and '.tabbar button[aria-selected="true"]::before{content:"";' in src
      and 'html[data-ks] .tabbar button[aria-selected="true"]{box-shadow:inset 0 0 0 2px var(--ks-tabOnInk)}' in src and '.tabs-top button[aria-selected="true"]{opacity:1;background:var(--lamp);color:var(--night-solid,var(--night));box-shadow:none}' in src,      # 第4.276版：字の 色は 帯の 1色の 版（グラデーションの 壁紙で 字が 消えない）
      'src.html：下の タブの 選んでいる ページ（紺の 札・金の 線・着せ替えの ふち）・広い 画面の 上の タブ（金の 札）')
check("await step(R, 'ocrwin', async function () {" in st and "\nWINPY='" in run and 'say "   ocr win: $(python3 -c "$WINPY"' in run and all(os.path.exists(f'ios/ci/ocr/{n}.jpg') and os.path.exists(f'testdata/ocr/{n}.json') for n in ('o_win', 'o_odds', 'o_odds_x')),
      'GitHub の Mac：架空の 出馬表・オッズ（o_win・o_odds・o_odds_x）を 本物の Vision で 読む（ocrwin）')
r = subprocess.run(['node', 'test_ocr_local.js'], capture_output=True, text=True, timeout=900)
nok = r.stdout.count('✅'); nng = r.stdout.count('❌')
check(r.returncode == 0 and nng == 0 and '■ 第4.269版：見出しの R' in r.stdout, f'test_ocr_local.js：{nok} OK・{nng} NG（第4.269版の 見出し・rFix・rSpots・架空の 画面）')

print('■ アプリ（App Store版を localhost でアプリ版として 開く）')
from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v269'); PORT = 8897; APP = f'http://localhost:{PORT}/APP/'
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL,
               env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read()
os.makedirs(os.path.join(SRV, 'APP', '__t'))
for _n in ('o_win', 'o_odds', 'o_odds_x'): shutil.copy(f'testdata/ocr/{_n}.jpg', os.path.join(SRV, 'APP', '__t', _n + '.jpg'))      # 架空の 見本
assert "window.__NATIVE = location.protocol === 'tengel:';" in html
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
srv = subprocess.Popen(['python3', os.path.join(W, 'range_http.py'), str(PORT), SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = re.search(r'\nFAKE = """(.*?)"""', rd(os.path.join(W, 'test_native.py')), re.S).group(1)
GATE_GONE = "() => { const g = document.querySelector('#gate'); return !g || g.hidden || getComputedStyle(g).display === 'none'; }"
SHOT = os.path.join(W, 't4'); os.makedirs(SHOT, exist_ok=True)


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
        except Exception: pass
        pg.wait_for_timeout(150)


L = {n: json.load(open(f'testdata/ocr/{n}.json', encoding='utf8'))['lines'] for n in ('o_win', 'o_odds', 'o_odds_x')}
HY = next(l['y'] for l in L['o_win'] if l['text'] == '10R' and l['y'] > 0.45)      # 出馬表の 見出しの 行（切りかえの 札より 下）
TABY = [l['y'] for l in L['o_win'] if l['text'] in ('1R', '7R')]                   # 切りかえの 札の 行（2行）
noR = lambda ls: [l for l in ls if not (l['text'] == '10R' and abs(l['y'] - HY) < 0.005)]          # 見出しの「10R」が 読めなかった
noTabs = lambda ls: [l for l in ls if not (re.fullmatch(r'\d{1,2}R', l['text']) and any(abs(l['y'] - ty) < 0.006 for ty in TABY))]
# 切り取って 読む（crop）の かわり：mode＝'none'（何も 読めない）・'src'（window.__bandSrc の うち 切り取った 所に ある 字）
CROP = """([mode, ty]) => {
  window.__ocrCrop = function (opt) {
    const c = opt.crop;
    if (!c || mode === 'none') return { ok: true, lines: [], w: 1170, h: 3135, ms: 40 };
    // edge1r：どの 読み直しでも 上の はしで 切れた 切りかえの 札が「1R」だけ 読めた ＋ 切りかえの 札と 同じ 高さに「1R」だけ（どちらも使っては いけない）
    if (mode === 'edge1r') { const L = [{ text: '1R', x: 0.06, y: c[1] - 0.003, w: 0.05, h: 0.022 }]; if (ty >= c[1] && ty <= c[1] + c[3] - 0.03) L.push({ text: '1R', x: 0.5, y: ty, w: 0.05, h: 0.022 }); return { ok: true, lines: L, w: 1170, h: 3135, ms: 40 }; }
    return { ok: true, lines: (window.__bandSrc || []).filter(l => { const yc = l.y + l.h / 2; return yc >= c[1] && yc <= c[1] + c[3]; }), w: 1170, h: 3135, ms: 40 };
  };
}"""
SJ = """async ([names, lines]) => { const S = await window.claude.use('sample'), fs = [];
  for (const n of names) { const r = await fetch('__t/' + n + '.jpg', { cache: 'no-store' }); fs.push(new File([await r.blob()], n + '.jpg', { type: 'image/jpeg' })); }
  window.__ocrLines = lines; window.__ocrRe = [];
  const d = await S.json('', { images: fs }), fx = (d._re && d._re.fix) || {};
  return { r: d.r, rname: d.rname || null, venue: d.venue, dist: d.dist, start: d.start, band: fx.band || null, tab: fx.tab || null, crops: window.__ocrRe.length }; }"""
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True)
        ctx.add_init_script(FAKE); ctx.expose_binding('__saveBackup', lambda s, t: None); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
        ctx.route('**/__native/autobackup.json', lambda route: route.fulfill(status=404, body='not found'))
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_function(GATE_GONE, timeout=10000); pg.wait_for_timeout(400)
        pg.evaluate("TengelFx.set({ effects: false })")

        print('■ ① 見出しの R（丸数字・「1OR」）')
        pg.evaluate(CROP, ['none', 0])
        hl = [l for l in L['o_win'] if abs(l['y'] - HY) > 0.02 or l['y'] < 0.45]
        for txt in ('WIN5①10Rテンゲルステークス', 'WIN5① 1OR テンゲルステークス', 'WIN5110R テンゲルステークス'):
            o = pg.evaluate(SJ, [['o_win'], [hl + [{'text': txt, 'x': 0.03, 'y': HY, 'w': 0.8, 'h': 0.026}]]])
            check(o['r'] == 10 and o['rname'] == 'テンゲルステークス' and not o['tab'], f'出馬表の 見出しが「{txt}」→ {o["r"]}R {o["rname"]}（切りかえの 札は 見ない：{o["tab"]}）')
        o = pg.evaluate(SJ, [['o_odds'], [[dict(l, text=l['text'].replace('10R', '1OR')) if '現在オッズ' in l['text'] or l['text'] == '10R' and l['y'] > 0.2 else l for l in L['o_odds']]]])
        check(o['r'] == 10 and o['rname'] == 'テンゲルステークス', f'オッズの 見出し「5回東京8日 1OR 14:38現在オッズ」→ {o["r"]}R・名前 {o["rname"]}（右の［出馬表］は とる）')

        print('■ ② 見出しの Rが 読めない → 読み直しの 字（rb）')
        pg.evaluate("(L) => { window.__bandSrc = L; }", L['o_win']); pg.evaluate(CROP, ['src', 0])
        o = pg.evaluate(SJ, [['o_win'], [noR(L['o_win'])]]); bd = o['band'] or {}
        print('   ', o)
        check(o['r'] == 10 and bd.get('rb') == 10 and 'r' in (bd.get('got') or []) and not o['tab'],
              f'見出しの「10R」が 読めない → 上・中・下の 読み直しで 見出しの10R（もとの 字と 重なって 足せなくても 使う：rb {bd.get("rb")}）→ {o["r"]}R（札の 色は 見ない）')
        # 読み直した 所の はしで 切れた 切りかえの 札（「1R」だけ）・もとの 画像の 切りかえの 札と 同じ 高さの「1R」は 使わない
        pg.evaluate(CROP, ['edge1r', TABY[0]])
        o = pg.evaluate(SJ, [['o_win'], [noR(L['o_win'])]]); bd = o['band'] or {}; tb = o['tab'] or {}
        print('   ', o)
        check(o['r'] == 10 and bd.get('rb') is None and tb.get('pick') == 10,
              f'読み直しで「1R」だけ（はしで 切れた 所・切りかえの 札と 同じ 高さ）→ 使わない（rb {bd.get("rb")}）→ 切りかえの 暗い 札で {o["r"]}R（{tb.get("pick")}）')

        print('■ ③ 切りかえの 並びで 選んでいる 札（色）')
        pg.evaluate(CROP, ['none', 0])
        o = pg.evaluate(SJ, [['o_odds_x'], [L['o_odds_x']]]); tb = o['tab'] or {}
        print('   ', o)
        check(o['r'] == 10 and tb.get('pick') == 10 and tb.get('rows') == 1 and tb.get('tabs') == 6, f'オッズ（見出しに R なし）→ 上の 7R〜12Rの 暗い 札 → {o["r"]}R（{tb}）')
        o = pg.evaluate(SJ, [['o_odds_x'], [[l for l in L['o_odds_x'] if l['text'] != '10R']]]); tb = o['tab'] or {}
        check(o['r'] == 10 and tb.get('pick') == 10 and tb.get('tabs') == 5, f'暗い 札の「10R」が 読めない（9R と11R のあいだ）→ その 所の 色で {o["r"]}R（{tb.get("v")}）')
        o = pg.evaluate(SJ, [['o_win'], [noR(L['o_win'])]]); tb = o['tab'] or {}
        check(o['r'] == 10 and tb.get('pick') == 10 and tb.get('rows') == 2, f'出馬表（見出しの Rが 読めない・読み直しも なし）→ 2行の 切りかえの うち 暗い 札 → {o["r"]}R（{tb.get("v")}）')
        row1 = [l for l in noR(L['o_win']) if not (re.fullmatch(r'(7|8|9|10|11|12)R', l['text']) and abs(l['y'] - TABY[1]) < 0.006)]
        o = pg.evaluate(SJ, [['o_win'], [row1]]); tb = o['tab'] or {}
        check(o['r'] is None and tb.get('pick') is None and tb.get('why') == 'flat', f'1R〜6R の札 だけ（どれも 同じ 色）→ 決めない（{o["r"]}・{tb.get("why")}）：1R に しない')
        o = pg.evaluate(SJ, [['o_win', 'o_odds_x'], [noR(L['o_win']), L['o_odds_x']]]); tb = o['tab'] or {}
        check(o['r'] == 10 and tb.get('pick') == 10 and tb.get('rows') == 3, f'2枚（出馬表・オッズ）→ どちらも 暗い 札は10R → {o["r"]}R（{tb.get("rows")}行）')

        print('■ ④ 判定画面：R が 読めないときに 前の レースの R（1R）を のこさない')
        pg.evaluate("() => document.querySelector('.tabbar button[data-tab=judge]').click()"); pg.wait_for_timeout(400)

        def set_form(r, start, dist):
            pg.locator('#fVenue').fill('東京'); pg.locator('#fVenue').dispatch_event('input')
            pg.locator('#fDate').fill('2026-11-29'); pg.locator('#fDate').dispatch_event('input')
            pg.select_option('#fR', r); pg.locator('#fR').dispatch_event('input')
            pg.locator('#fStart').fill(start); pg.locator('#fStart').dispatch_event('input')
            pg.locator('#fDist').fill(dist); pg.locator('#fDist').dispatch_event('input'); pg.wait_for_timeout(400)

        def load_files(names, lines):
            pg.evaluate(CROP, ['none', 0])
            pg.evaluate("(L) => { window.__ocrLines = L; window.__ocrRe = []; document.getElementById('ocrMsg').textContent = ''; }", lines)
            pg.set_input_files('#ocrFile', [os.path.join('testdata', 'ocr', n + '.jpg') for n in names])
            for _ in range(60):
                pg.wait_for_timeout(300)
                go = pg.locator('[data-ocrask=go]')
                if go.count(): go.first.click(); pg.wait_for_timeout(300)
                if '読み取った' in (pg.evaluate("() => document.getElementById('ocrMsg').innerText") or ''): break
            pg.wait_for_timeout(800)
            return pg.evaluate("() => ({ msg: document.getElementById('ocrMsg').innerText, r: document.getElementById('fR').value, f: JSON.parse(localStorage.getItem('tengel.form') || '{}') })")
        set_form('1', '10:05', '1200')
        g1 = load_files(['o_win'], [noTabs(noR(L['o_win']))])
        print('   ', g1['r'], g1['f'].get('start'), g1['f'].get('dist'), g1['msg'][:90].replace('\n', ' '))
        check(g1['r'] == '' and g1['f'].get('r') == '' and g1['f'].get('start') == '14:45' and g1['f'].get('dist') == '1800' and '読めなかった' in g1['msg'] and 'R' in g1['msg'].split('読めなかった')[1][:40],
              f'入力が 東京1R（発走 10:05・1200m）→ Rの 読めない 画像（発走 14:45・1800m）→ 別の レース：R は 空（「{g1["r"]}」・「読めなかった：R」）')
        set_form('1', '10:05', '1200')
        g2 = load_files(['o_win'], [L['o_win']])
        check(g2['r'] == '10' and g2['f'].get('rname') == 'テンゲルステークス', f'Rの 読める 画像 → {g2["r"]}R {g2["f"].get("rname")}')
        set_form('10', '14:45', '1800')
        g3 = load_files(['o_win'], [noTabs(noR(L['o_win']))])
        check(g3['r'] == '10', f'同じレース（発走・距離が 同じ）の 読み直しで Rが 読めない → いまの 10R のまま（「{g3["r"]}」）')

        print('■ ⑤ 下の タブ：選んでいる ページ')
        TB = """() => [...document.querySelectorAll('.tabbar button')].map(b => { const s = getComputedStyle(b), a = getComputedStyle(b, '::before'), r = b.getBoundingClientRect();
          return { tab: b.dataset.tab, on: b.getAttribute('aria-selected') === 'true', bg: s.backgroundColor, color: s.color, sh: s.boxShadow, bar: a.content !== 'none' && a.content !== 'normal' ? a.backgroundColor : null, top: Math.round(r.top), h: Math.round(r.height) }; })"""
        def tabs_ok(t, sel, bg, ink):
            on = [x for x in t if x['on']]
            return len(on) == 1 and on[0]['tab'] == sel and on[0]['bg'] == bg and on[0]['color'] == ink and on[0]['bar'] and all(x['bg'] in ('rgba(0, 0, 0, 0)', 'transparent') and not x['bar'] for x in t if not x['on'])
        pg.evaluate("() => { try { window.TengelNumpad && window.TengelNumpad.hide(); } catch (e) {} if (document.activeElement) document.activeElement.blur(); window.scrollTo(0, 0); }"); pg.wait_for_timeout(400)
        t = pg.evaluate(TB); th = pg.evaluate("() => Math.round(document.querySelector('.tabbar').getBoundingClientRect().height)")
        print('   ', [x for x in t if x['on']], 'tabbar', th)
        check(tabs_ok(t, 'judge', 'rgb(27, 42, 85)', 'rgb(255, 255, 255)') and t[0]['bar'] == 'rgb(226, 162, 59)' and 55 <= th <= 72,
              f'判定：紺の 札（白い 字）＋ 上に 金の 線・ほかの タブは 札 なし（タブの 高さ {th}px）')
        pg.screenshot(path=os.path.join(SHOT, 'v269_tab_judge.png'), clip={'x': 0, 'y': 844 - th - 40, 'width': 390, 'height': th + 40})
        pg.evaluate("() => document.querySelector('.tabbar button[data-tab=win5]').click()"); pg.wait_for_timeout(500)
        t = pg.evaluate(TB)
        check(tabs_ok(t, 'win5', 'rgb(27, 42, 85)', 'rgb(255, 255, 255)'), '単勝5連勝：その タブが 紺の 札（判定の タブは 札 なし）')
        pg.screenshot(path=os.path.join(SHOT, 'v269_tab_win5.png'))
        pg.emulate_media(color_scheme='dark'); pg.wait_for_timeout(300)
        t = pg.evaluate(TB)
        check(tabs_ok(t, 'win5', 'rgb(240, 181, 78)', 'rgb(28, 19, 0)'), 'ダークモード：金の 札（こい 字）')
        pg.screenshot(path=os.path.join(SHOT, 'v269_tab_dark.png'), clip={'x': 0, 'y': 844 - th - 40, 'width': 390, 'height': th + 40})
        pg.emulate_media(color_scheme='light'); pg.wait_for_timeout(200)
        ks = pg.evaluate("() => { try { const K = window.TengelKisekae; if (!K) return 'none'; K.apply('sunset'); return document.documentElement.dataset.ks || 'no'; } catch (e) { return 'err ' + e; } }"); pg.wait_for_timeout(600)
        t = pg.evaluate(TB); on = [x for x in t if x['on']]
        print('   着せ替え', ks, on)
        if ks == 'sunset':
            check(len(on) == 1 and on[0]['tab'] == 'win5' and 'inset' in on[0]['sh'] and on[0]['bar'], f'着せ替え（{ks}）：選んでいる タブに ふち（{on[0]["sh"][:40] if on else ""}）と 上の 線')
            pg.screenshot(path=os.path.join(SHOT, 'v269_tab_ks.png'), clip={'x': 0, 'y': 844 - th - 40, 'width': 390, 'height': th + 40})
            pg.evaluate("() => window.TengelKisekae.apply('default')"); pg.wait_for_timeout(400)
        else:
            print('    （着せ替えを 試せない：' + str(ks) + '）')
        pg.set_viewport_size({'width': 1024, 'height': 768}); pg.wait_for_timeout(500)
        tt = pg.evaluate("() => [...document.querySelectorAll('.tabs-top button')].map(b => { const s = getComputedStyle(b); return { tab: b.dataset.tab, on: b.getAttribute('aria-selected') === 'true', bg: s.backgroundColor, color: s.color }; })")
        ton = [x for x in tt if x['on']]
        check(len(ton) == 1 and ton[0]['bg'] == 'rgb(226, 162, 59)' and ton[0]['color'] == 'rgb(22, 32, 61)', f'広い 画面の 上の タブ：金の 札（紺の 字）（{ton}）')
        pg.screenshot(path=os.path.join(SHOT, 'v269_tabs_top.png'), clip={'x': 0, 'y': 0, 'width': 1024, 'height': 90})
        check(not errs, f'ページの エラー なし（{errs[:2]}）')
        b.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)
print('FAILS', len(fails), fails)
sys.exit(1 if fails else 0)
