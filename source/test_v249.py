# 第4.249版の テスト（まさちゃん 2026/11/29 18:01・18:09）
#   「1番改善したいのが、まとめてデータを入れるのがExcelだとやっぱり分かりにくいし使いにくい。…アプリ内にExcelのような雛壇の項目を作成し、まとめてデータを作成する。の項目を
#    タップすると、1ページ分のスマホでも打ちやすい大きさのデータを打ち込む雛壇が表示されて、2ページ目も必要な場合は、➕ボタンで2ページ目を追加、最大何ページまで追加できるかは、
#    アプリの動作に影響が出ない範囲で姫の判断に任せる。自分が作成した、まとめてデータをこれで作成する、のボタンを設置して、タップすると、どのマザーデータに追加するか選べるようにする。
#    あと、着順は馬番じゃなく、馬の人気順で打ち込んでね！みたいな説明を上に追加してほしい！で、最初のまとめてデータを作成のボタンの隣にビックリマーク付けて、まとめてデータの説明が
#    でるようにして！あと、今買い目などに表示されている買い目ごとの%や何本のデータを元に、みたいな表示はテンゲルデータでは出ないようにして！テンゲルデータでは、文字だけ！
#    その他、自分で作成するマザーデータには、今まで通り表示されるようにして！」・18:09「Excelから入れる形は無くしていいよ！」
#   ① まとめてデータを作成（表）：1ページ 10レース・➕で 100ページまで（第4.335版）・見せるのは 今の ページ だけ・日付／馬場は 上の 行・R は ＋1 を 引きつぐ・赤い 行・下書き・入れる 先を 選ぶ（テンゲルデータは だめ・🔒）・上書き／とばす
#   ② 設定の「📝 まとめてデータを作成」と 横の「!」（説明：TengelHelp の 'bulk'）・表の 上の「!」
#   ③ App Store版は Excel・CSV・貼り付けで 入れる 形 なし（マザーデータの 編集の 中。第4.335版から「まとめてデータを作成」の 表に Excel の 雛形から 入れられる：test_v335.py）・書き出す（CSV）は 残る
#   ④ テンゲルデータ（1つ目）の ときは 文字だけ（参考的中率・レース判定の 率・3連単ゾーン的中・全文コピー・買い目の「選んだ馬で ○%」・買い目編集の 数と ％・単勝5連勝の 目安）。マザーデータ①〜③は 前と 同じ
#   python3 test_v249.py
import datetime, json, os, random, re, shutil, subprocess, sys, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


ui = open('pwa_ui.js', encoding='utf8').read(); note = open('pt_note.js', encoding='utf8').read(); src = open('src.html', encoding='utf8').read()
print('■ ファイル')
check("const BG_ROWS = 10, BG_MAXP = 100, BG_KEY = 'tengel.bulkgrid', BG_MAX = BG_ROWS * BG_MAXP;" in ui and 'function bgOpen(pre)' in ui and 'function bgApply(n, mode)' in ui,
      '表：1ページ 10レース・100ページまで・下書きは tengel.bulkgrid（pwa_ui.js）')
check("id=\"bgOpenBtn\">📝 まとめてデータを作成</button><button class=\"bgq\" type=\"button\" id=\"bgHelpBtn\"" in ui and "window.TengelHelp.open('bulk', bh)" in ui,
      '設定の「📝 まとめてデータを作成」の 隣に「!」（説明は TengelHelp の bulk）')
check("${NATIVE ? '<div id=\"smPreview\"></div>' : `" in ui and "if ($('#smPick')) $('#smPick').onclick" in ui and "if ($('#smFile')) $('#smFile').onchange" in ui
      and "if ($('#smParse')) $('#smParse').onclick" in ui and "id=\"smTpl\"" not in ui and 'mother_template.xlsx' not in ui,
      'App Store版は Excel・CSV・貼り付けの 入れ方を 出さない（Web版 だけ）・ひな形の ボタンは なし')
check("bulk: ['まとめてデータの作り方', hBulk]" in note and '<b>馬の人気順</b>で入れる（馬番じゃないよ' in note, '説明（pt_note.js）：まとめてデータの作り方（着順は 人気順）')
bp = open('build_pwa.py', encoding='utf8').read(); bi = open('build_ios.py', encoding='utf8').read()
check("shutil.copy(os.path.join(HERE, 'templates', 'mother_template.xlsx')" not in bp and "files['mother_template.xlsx']" not in bi and not os.path.exists('templates/mother_template.xlsx') and os.path.exists('templates/bulk_template.xlsx'),
      '前の 入力用 Excel（mother_template.xlsx）は ない（第4.335版で 表の 雛形 bulk_template.xlsx に）')
check(src.count('HIDEN(J)') >= 14 and "if (HIDEN(J)) return '';      // 第4.249版：テンゲルデータは 文字だけ" in src and '${fxd ? \'\' : `<div class="zr-stat">' in src
      and "${noData || fxd ? '' : `<div class=\"zsum\">" in src and "plan.races.some(r => r.J && HIDEN(r.J))" in src,
      'テンゲルデータの ときは ％・数を 出さない（判定・全文・買い目の 行・買い目編集・単勝5連勝：src.html）')

print('■ アプリ（App Store版を localhost でアプリ版として 開く）')
from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v249'); PORT = 8883; APP = f'http://localhost:{PORT}/APP/'
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL,
               env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read()
check(not os.path.exists(os.path.join(SRV, 'APP', 'mother_template.xlsx')) and 'mother_template' not in html and 'smTpl' not in html,
      'アプリの 中に 前の ひな形（mother_template.xlsx）が ない')
assert "window.__NATIVE = location.protocol === 'tengel:';" in html
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = re.search(r'\nFAKE = """(.*?)"""', open(os.path.join(W, 'test_native.py'), encoding='utf8').read(), re.S).group(1)
TODAY = (datetime.datetime.utcnow() + datetime.timedelta(hours=9)).strftime('%Y-%m-%d')


def infer(m, d):
    """年の ない 日付（「1018」）の 年：今年。1か月より 先なら 前の 年（pwa_ui.js の bgDate と同じ）"""
    t = datetime.date.fromisoformat(TODAY); y = t.year
    if (datetime.date(y, m, d) - t).days > 31: y -= 1
    return f'{y}-{m:02d}-{d:02d}'


D18 = infer(10, 18); SHOW18 = ('' if D18[:4] == TODAY[:4] else D18[:4] + '/') + '10/18'


def rows(nos, odds):
    return [{"no": n, "tan": str(t), "fuku": ""} for n, t in zip(nos, odds)]


# 判定する 架空の レース（A層：比 8.8・今日・発走なし＝締め切って いない）
F9 = {"id": None, "venue": '', "date": TODAY, "r": "9", "dist": "1400", "surface": "ダ", "baba": "良", "n": "12", "tan1": "", "s1": "18.5", "s1combo": "6-2-10", "s5": "42.6", "s5combo": "",
      "s10": "78.9", "s10combo": "", "rows": rows([6, 2, 10, 7, 1, 4, 11, 5, 9, 3, 8, 12], [2.1, 3.4, 5.2, 7.8, 9.5, 12.4, 16.8, 22.5, 31.0, 45.6, 58.3, 82.1]), "rname": "", "start": ""}


def w5odds(n, tan1):
    xs = [tan1] + [round(tan1 + 1.9 * i + 0.35 * i * i, 1) for i in range(1, n)]
    return [{"no": (i * 5) % n + 1, "tan": str(x), "fuku": ""} for i, x in enumerate(xs)]


RACES = [('ひがし', 9, 1600, 12, '良', 1.8, 12.0), ('にし', 10, 1800, 14, '良', 2.0, 30.0), ('ひがし', 10, 1400, 12, '稍重', 3.0, 70.0), ('にし', 11, 2000, 16, '良', 3.2, 80.0), ('ひがし', 11, 1600, 12, '良', 1.5, 9.0)]
W5 = {"id": None, "fixed": False, "date": TODAY, "budget": "3000", "mode": "pick", "randAll": False, "stake": "", "payout": "", "other": "", "note": "",
      "races": [{"form": {"venue": v, "date": TODAY, "r": str(r), "dist": str(d), "surface": "芝", "baba": b, "n": str(n), "rows": w5odds(n, t1), "tan1": "",
                          "s1": str(s1), "s1combo": "", "s5": "", "s5combo": "", "s10": "", "s10combo": ""}, "sel": None, "win": "", "picks": None, "man": None}
                for v, r, d, n, b, t1, s1 in RACES]}
# マザーデータ①に 入れる 架空の レース（60走）
rnd = random.Random(20261129); MINE = []
for i in range(60):
    d = f'2026-09-{(i // 4) + 1:02d}'; r, n = i % 4 * 3 + 1 + (i // 4) % 3, rnd.choice([10, 11, 12, 12, 13, 14])
    tan1 = round(rnd.uniform(1.4, 4.6), 1); s1 = round(tan1 * rnd.uniform(4, 11), 1)
    ws = [max(1, n - k) ** 2.2 for k in range(n)]; pk = []
    while len(pk) < 3:
        x = rnd.choices(range(1, n + 1), weights=ws)[0]
        if x not in pk: pk.append(x)
    MINE.append({'id': d.replace('-', '') + f'-m2-{r:02d}', 'date': d, 'venue': '', 'r': r, 'baba': '良', 'dist': 1400, 'surface': 'ダ', 'n': n, 'tan1': tan1, 's1': s1, 's5': None, 's10': None,
                 'p1': pk[0], 'p2': pk[1], 'p3': pk[2], 'umatanPay': None, 'sanrenPay': None, 'note': '', 'cnt': 1})


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
        except Exception: pass
        pg.wait_for_timeout(150)


def tab(pg, name):
    pg.evaluate("() => { try { document.activeElement && document.activeElement.blur && document.activeElement.blur(); window.TengelNumpad && TengelNumpad.hide(); } catch (e) {} }")
    pg.locator(f'.tabbar button[data-tab={name}]').click(); pg.wait_for_timeout(700)


errs = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE)
        ctx.add_init_script("if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('tengel.form', %s); localStorage.setItem('tengel.win5', %s); }"
                            % (json.dumps(json.dumps(F9, ensure_ascii=False)), json.dumps(json.dumps(W5, ensure_ascii=False))))
        ctx.expose_binding('__saveBackup', lambda s, t: None); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
        ctx.route('**/__native/autobackup.json', lambda route: route.fulfill(status=404, body='not found'))
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1800); gate(pg); pg.wait_for_timeout(700)
        pg.evaluate("TengelFx.set({ effects: false })")
        T = lambda s: pg.evaluate("(s) => { const e = document.querySelector(s); return e ? e.innerText : null; }", s)
        N = lambda s: pg.evaluate("(s) => document.querySelectorAll(s).length", s)

        # ---- ④ テンゲルデータ（1つ目）で 判定 → 文字だけ ----
        print('■ ④ テンゲルデータの ときは 文字だけ')
        check(pg.evaluate("TengelLocal.slots.active()") == 1 and N('#result ol.zones > li') == 2, f'テンゲルデータで 判定（推奨 {N("#result ol.zones > li")}本）')
        rt = T('#result') or ''
        check('参考的中率' not in rt and '%' not in rt and '人気→人気率' not in rt and '3連単ゾーン的中' not in rt and 'n=' not in rt,
              f'判定に ％・参考的中率・人気→人気率・3連単ゾーン的中・n が出ない（{[w for w in ("参考的中率", "%", "人気→人気率", "3連単ゾーン的中", "n=") if w in rt]}）')
        check('もとの推奨' not in rt and '→' in rt and 'レース判定：A層' in rt and '※人気は配当低めになりやすい' not in rt, '馬単の 推奨・レース判定の 区分（文字）は 出る')
        pg.locator('#result [data-bty="3連単"]').click(); pg.wait_for_timeout(300); r3 = T('#result') or ''      # 第4.334版：3着は 3連単を 選んだ とき
        check('※人気は配当低めになりやすい' in r3 and '参考的中率' not in r3 and '%' not in r3 and 'n=' not in r3, '3連単を 選ぶと 3着の 注意（文字）も 出る・％と 数は 出ない')
        pg.locator('#result [data-bty="3連単"]').click(); pg.wait_for_timeout(300)      # もう 一度 押すと 外れる（馬単だけに もどる）
        jt = pg.evaluate("window.__judgeText()") or ''
        check('参考的中率' not in jt and '%' not in jt and '人気→人気率' not in jt and '3連単ゾーン的中' not in jt and '■STEP4' in jt and '理由：' in jt,
              '全文コピーにも ％・参考的中率が ない（理由・区分は ある）')
        pg.locator('#recCard [data-k=radd] button[data-v="馬単"]').click(); pg.wait_for_timeout(300)
        check(N('#recCard .rline') == 1 and N('#recCard .rline.open') == 1 and N('#recCard .rlpct') == 0, '買い目の 行を開いても「選んだ馬で ○%」が 出ない')
        tab(pg, 'win5')
        w5 = T('#w5Races') or ''; ws = T('#w5Sum') or ''
        check(N('#w5Races .w5race[data-i]') == 5 and '1着が入る目安' not in w5 and '%' not in w5 and '当たる目安' not in ws and '点' in ws,
              f'単勝5連勝：1着が 入る 目安・5レース全部 当たる 目安（％）が 出ない（{N("#w5Races .w5race[data-i]")}レース・合計「{ws[:30]}」）')
        tab(pg, 'set')
        check(N('#zoneCard') == 1 and N('#zoneCard .zr-stat') == 0 and N('#zoneCard .zsum') == 0, '買い目編集：的中の 数・％（zr-stat・zsum）が 出ない')
        # マザーデータ①（60走）を 使う → 前と 同じ（％・数が 出る）
        pg.evaluate("(rows) => TengelLocal.slots.replace(2, rows, { source: 'input' })", MINE); pg.wait_for_timeout(500)
        pg.evaluate("TengelLocal.slots.setActive(2)"); pg.wait_for_timeout(1000)
        tab(pg, 'judge')
        rt2 = T('#result') or ''
        check(pg.evaluate("TengelLocal.slots.active()") == 2 and '参考的中率' in rt2 and '%' in rt2 and '人気→人気率' in rt2 and '3連単ゾーン的中' in rt2,
              'マザーデータ①の ときは 前と 同じ（参考的中率・人気→人気率・3連単ゾーン的中・％）')
        jt2 = pg.evaluate("window.__judgeText()") or ''
        check('参考的中率：' in jt2 and '人気→人気率' in jt2, '全文コピーも 前と 同じ（参考的中率・人気→人気率）')
        check(N('#recCard .rline') == 1 and N('#recCard .rline.open') == 1 and N('#recCard .rlpct') == 1 and '選んだ馬で' in (T('#recCard .rlpct') or ''),
              f'データを 切りかえると 買い目の 行も 描き直す →「選んだ馬で ○%」（{T("#recCard .rlpct")}）')
        pg.evaluate("TengelLocal.slots.setActive(1)"); pg.wait_for_timeout(900); tab(pg, 'set'); tab(pg, 'judge')
        check(N('#recCard .rline') == 1 and N('#recCard .rlpct') == 0, 'テンゲルデータに 戻すと ％は 消える（行は そのまま）')
        pg.evaluate("TengelLocal.slots.setActive(2)"); pg.wait_for_timeout(900); tab(pg, 'set'); tab(pg, 'judge')
        tab(pg, 'win5')
        check('1着が入る目安' in (T('#w5Races') or '') and '5レース全部当たる目安' in (T('#w5Sum') or ''), '単勝5連勝の 目安も 出る')
        tab(pg, 'set')
        check(N('#zoneCard .zr-stat') >= 1 and N('#zoneCard .zsum') == 1 and '/' in (T('#zoneCard .zsum') or ''), '買い目編集の 的中の 数と ％も 出る')
        pg.evaluate("TengelLocal.slots.setActive(1)"); pg.wait_for_timeout(800); tab(pg, 'judge'); tab(pg, 'set')

        # ---- ③ Excel・CSV・貼り付けは なし ----
        print('■ ③ Excel から入れる 形は なし')
        sm = T('#setMother') or ''
        check(N('#smPick') + N('#smFile') + N('#smText') + N('#smParse') + N('#smTpl') == 0 and 'Excel・CSVファイルを選ぶ' not in sm and 'ひな形' not in sm and '貼り付け' not in sm,
              '設定の マザーデータに Excel・CSV・貼り付け・ひな形の 入れ方が ない')
        check(N('#slotEdit #mdBulkBtn') == 1 and N('#slotEdit #mdExpBtn') == 1 and N('#slotEdit #mdAddBtn') == 1, '編集には「まとめてデータを作成（表）」「＋レースを1つ入れる」「書き出す（CSV）」')

        # ---- ② 設定の ボタンと「!」 ----
        print('■ ② 設定の「📝 まとめてデータを作成」と「!」')
        check(N('#setMother .bgentry #bgOpenBtn') == 1 and N('#setMother .bgentry #bgHelpBtn') == 1 and (T('#bgHelpBtn') or '').strip() == '!'
              and pg.evaluate("document.querySelector('#bgOpenBtn').nextElementSibling.id") == 'bgHelpBtn', '「📝 まとめてデータを作成」の 隣に「!」')
        pg.locator('#bgHelpBtn').click(); pg.wait_for_timeout(400)
        ht = T('#tgHelp') or ''
        check(N('#tgHelp[data-kind=bulk]') == 1 and 'まとめてデータの作り方' in ht and '人気順' in ht and '1,000レース' in ht and '雛形をダウンロード' in ht and 'テンゲルデータには入れられないよ' in ht,
              '「!」→ まとめてデータの作り方（人気順・1,000レース・Excelの雛形・テンゲルデータには入れられない）')
        pg.locator('#tgHelp .pnx').click(); pg.wait_for_timeout(300)
        check(N('#tgHelp') == 0, '説明を 閉じる')

        # ---- ① 表 ----
        print('■ ① まとめてデータを作成（表）')
        pg.locator('#bgOpenBtn').click(); pg.wait_for_timeout(500)
        check(N('#bgSheet') == 1 and '着順は馬番じゃなく、馬の人気順で打ち込んでね！' in (T('#bgSheet .bgnote') or '') and N('#bgBody tr.bgrow') == 10 and (T('#bgPgl') or '') == '1／1ページ',
              '開く → 上に「着順は馬番じゃなく、馬の人気順で打ち込んでね！」・1ページ 10行')
        cols = pg.evaluate("[...document.querySelectorAll('#bgBody thead th')].map(t => t.innerText.replace(/\\s+/g, ''))")
        check(cols[:11] == ['No.', '日付', 'R', '馬場', '距離', '頭数', '単勝1位', '3連単1位', '1着（人気）', '2着（人気）', '3着（人気）'], f'列：日付・R・馬場・距離・頭数・単勝1位・3連単1位・着順（人気）…（{cols[:11]}）')
        hs = pg.evaluate("[...document.querySelectorAll('#bgBody input, #bgBody select')].slice(0, 15).map(e => Math.round(e.getBoundingClientRect().height))")
        check(min(hs) >= 44 and pg.evaluate("getComputedStyle(document.querySelector('#bgBody input[data-k=dist]')).fontSize") == '16px', f'スマホでも 打ちやすい 大きさ（高さ {min(hs)}px・字 16px）')
        modes = pg.evaluate("Object.fromEntries([...document.querySelectorAll('#bgBody tr.bgrow[data-i=\"0\"] input')].map(e => [e.dataset.k, e.inputMode]))")
        check(modes.get('d') == 'decimal' and modes.get('r') == 'numeric' and modes.get('t1') == 'decimal' and modes.get('p1') == 'numeric' and modes.get('note') == '', f'数字の 欄は 数字の キーボード（{modes}）')
        pg.locator('#bgSheet [data-bg=help]').click(); pg.wait_for_timeout(300)
        check(N('#tgHelp[data-kind=bulk]') == 1 and N('#bgSheet') == 1, '表の 上の「!」でも 説明（表の 上に 出る）')
        pg.locator('#tgHelp .pnx').click(); pg.wait_for_timeout(200)
        cell = lambda i, k: pg.locator(f'#bgBody [data-i="{i}"][data-k="{k}"]')
        calm = lambda: pg.evaluate("() => { try { document.activeElement && document.activeElement.blur && document.activeElement.blur(); window.TengelNumpad && TengelNumpad.hide(); } catch (e) {} }")

        def press(sel):
            calm(); pg.wait_for_timeout(80); pg.locator(sel).click()

        def put(i, row):
            for k, v in row.items():
                if k == 'b': cell(i, k).select_option(v)
                else: cell(i, k).fill(v)
        put(0, {'d': '1018', 'r': '1', 'b': '良', 'dist': '1200', 'n': '11', 't1': '1.9', 's1': '15.2', 'p1': '1', 'p2': '3', 'p3': '2', 'um': '560'})
        put(1, {'dist': '1400', 'n': '12', 't1': '2.6', 's1': '33.8', 'p1': '2', 'p2': '1', 'p3': '5'})
        put(2, {'dist': '1600', 'n': '12', 't1': '3.1', 's1': '61.0', 'p1': '15', 'p2': '7'})
        cell(3, 'note').click(); pg.wait_for_timeout(300)
        st = pg.evaluate("[...document.querySelectorAll('#bgBody tr.bgrow')].slice(0, 4).map(t => t.className.replace('bgrow', '').trim() + ':' + t.querySelector('.bgno i').textContent)")
        check(st == ['ok:✓', 'ok:✓', 'err:!', ':'], f'行の 印：✓・✓・!（赤）・空（{st}）')
        check(pg.evaluate("document.querySelector('#bgBody [data-i=\"0\"][data-k=d]').value") == SHOW18, f'日付「1018」→ 打ち終わると「{SHOW18}」')
        ph = pg.evaluate("[1, 2].map(i => ['d', 'r'].map(k => document.querySelector(`#bgBody [data-i=\"${i}\"][data-k=${k}]`).placeholder).concat(document.querySelector(`#bgBody [data-i=\"${i}\"][data-k=b] option`).textContent))")
        check(ph == [['↑' + SHOW18, '↑2', '↑良'], ['↑' + SHOW18, '↑3', '↑良']], f'空けた 日付・R・馬場は 上の 行から（うすい 字：{ph}）')
        ph2 = pg.evaluate("[3, 4].map(i => ['d', 'r'].map(k => document.querySelector(`#bgBody [data-i=\"${i}\"][data-k=${k}]`).placeholder).concat(document.querySelector(`#bgBody [data-i=\"${i}\"][data-k=b] option`).textContent))")
        check(ph2 == [['↑' + SHOW18, '↑4', '↑良'], ['', '', '—']], f'うすい 字は 次に 打つ 空の 行 まで（その 下の 空の 行は 何も 出さない：{ph2}）')
        er = T('#bgErr') or ''
        check('3行目：着順（1〜頭数の人気）' in er and N('#bgBody tr.bgrow[data-i="2"] .bad') == 1 and N('#bgBody tr.bgrow[data-i="2"] [data-k=p1].bad') == 1, f'赤い 行の わけ（{er.strip()[:40]}）')
        check('まとめてデータをこれで作成する（2レース）' in (T('#bgFoot [data-bg=make]') or '') and '赤い行 1行' in (T('#bgSum') or ''), '「まとめてデータをこれで作成する（2レース）」・赤い行 1行')
        # ページ：➕で 100ページまで（DOM は 10行 だけ）
        for _ in range(99): pg.evaluate("document.querySelector('#bgBody [data-bg=add]').click()")
        check((T('#bgPgl') or '') == '100／100ページ' and N('#bgBody tr.bgrow') == 10 and pg.evaluate("document.querySelector('#bgBody tr.bgrow').dataset.i") == '990'
              and pg.evaluate("document.querySelector('#bgBody [data-bg=add]').disabled") and '100ページまで' in (T('#bgBody [data-bg=add]') or ''),
              f'➕で100ページ（1,000レース）まで・見せるのは 今の ページの 10行 だけ（{T("#bgPgl")}）')
        pg.locator('#bgBody [data-bg=prev]').click(); pg.wait_for_timeout(100)
        check((T('#bgPgl') or '') == '99／100ページ', '◀ で 前のページ')
        # 下書き：閉じて 開いても 残る（空の ページは 1ページに）
        pg.locator('#bgSheet .mdx').click(); pg.wait_for_timeout(300)
        check(N('#bgSheet') == 0 and '（下書き 3レース）' in (T('#bgOpenBtn') or '') and '（下書き 3レース）' in (T('#mdBulkBtn') or ''), f'閉じると ボタンに「（下書き 3レース）」（{T("#bgOpenBtn")}）')
        pg.reload(); pg.wait_for_timeout(1600); gate(pg); pg.wait_for_timeout(500); tab(pg, 'set')
        pg.locator('#bgOpenBtn').click(); pg.wait_for_timeout(500)
        check(pg.evaluate("document.querySelector('#bgBody [data-i=\"1\"][data-k=s1]').value") == '33.8' and (T('#bgPgl') or '') == '1／1ページ', '開き直しても 下書きが 残る（アプリを 開き直しても）')
        # 作成 → 入れる 先
        pg.locator('#bgFoot [data-bg=make]').click(); pg.wait_for_timeout(300)
        pk = pg.evaluate("[...document.querySelectorAll('#bgPickBox .bgpl .btn')].map(b => [b.disabled, b.dataset.bgn || '', b.innerText.replace(/\\s+/g, ' ').trim()])")
        check(len(pk) == 4 and pk[0][0] and 'テンゲルデータには入れられないよ' in pk[0][2] and not pk[1][0] and pk[1][1] == '2' and pk[2][0] and '🔒' in pk[2][2] and pk[3][0] and '🔒' in pk[3][2],
              f'入れる 先：テンゲルデータは だめ・マザーデータ①・②③は 🔒（{[x[2][:16] for x in pk]}）')
        pg.locator('#bgPickBox [data-bgn="2"]').click(); pg.wait_for_timeout(800)
        r2 = pg.evaluate("TengelLocal.slots.rows(2).filter(r => r.date === " + json.dumps(D18) + ").sort((a, b) => a.r - b.r).map(r => [r.r, r.baba, r.dist, r.n, r.tan1, r.s1, r.p1, r.p2, r.p3, r.umatanPay, r.src, r.cnt])")
        check(r2 == [[1, '良', 1200, 11, 1.9, 15.2, 1, 3, 2, 560, 'input', 1], [2, '良', 1400, 12, 2.6, 33.8, 2, 1, 5, None, 'input', 1]],
              f'マザーデータ①に 2レース（R・馬場の 引きつぎ・着順（人気）・払戻：{r2}）')
        left = pg.evaluate("JSON.parse(localStorage.getItem('tengel.bulkgrid')).rows")
        check(N('#bgSheet') == 1 and len(left) == 1 and left[0]['d'] == SHOW18 and left[0]['r'] == '3' and left[0]['b'] == '良' and left[0]['p1'] == '15',
              f'入れた行は 下書きから 外す・赤い行は 残る（引きついで いた 日付・R・馬場を 書く：{[left[0][k] for k in ("d", "r", "b", "p1")]}）')
        # 赤い 行を 直して 入れる → 空に なったら 閉じる
        cell(0, 'p1').fill('5'); pg.wait_for_timeout(150)
        pg.locator('#bgFoot [data-bg=make]').click(); pg.wait_for_timeout(300)      # 欄に いる まま 押す（欄を 離れた 時の 書きかえで ボタンが 入れかわらない）
        check(N('#bgPickBox .bgpl') == 1, '打った すぐ あとに「まとめてデータをこれで作成する」を押しても 1回で 開く')
        press('#bgPickBox [data-bgn="2"]'); pg.wait_for_timeout(800)
        check(N('#bgSheet') == 0 and pg.evaluate("TengelLocal.slots.rows(2).filter(r => r.date === " + json.dumps(D18) + ").length") == 3 and pg.evaluate("localStorage.getItem('tengel.bulkgrid')") is None
              and (T('#bgOpenBtn') or '').strip() == '📝 まとめてデータを作成', '直して 入れると 下書きは 空・表は 閉じる')
        # もう ある レース：とばす／上書き
        def again(s1, mode):
            pg.locator('#bgOpenBtn').click(); pg.wait_for_timeout(400)
            put(0, {'d': '10.18', 'r': '1', 'b': '良', 'dist': '1200', 'n': '11', 't1': '1.9', 's1': s1, 'p1': '1', 'p2': '3'})
            put(1, {'r': '9', 'dist': '1800', 'n': '13', 't1': '2.4', 's1': '41.0', 'p1': '3', 'p2': '4', 'p3': '1'})
            press('#bgFoot [data-bg=make]'); pg.wait_for_timeout(300); press('#bgPickBox [data-bgn="2"]'); pg.wait_for_timeout(400)
            a = T('#bgPickBox .bgask') or ''
            press(f'#bgPickBox [data-bgdo={mode}]'); pg.wait_for_timeout(800)
            return a, pg.evaluate("TengelLocal.slots.rows(2).filter(r => r.date === " + json.dumps(D18) + ").sort((a, b) => a.r - b.r).map(r => [r.r, r.s1, r.p3])")
        a1, x1 = again('99.9', 'skip')
        check('同じ日付・Rのレースが1走もう入っているよ' in a1.replace(' ', '') and x1 == [[1, 15.2, 2], [2, 33.8, 5], [3, 61.0, None], [9, 41.0, 1]] and N('#bgSheet') == 0,
              f'もう ある レース → 「とばす」：前のまま・新しい レースだけ 入る（{x1}）')
        a2, x2 = again('20.5', 'over')
        check('2走' in a2 and x2 == [[1, 20.5, None], [2, 33.8, 5], [3, 61.0, None], [9, 41.0, 1]], f'「上書きする」：同じ日付・Rのレースを入れ替える（{x2}）')
        # 下書きを 消す
        pg.locator('#bgOpenBtn').click(); pg.wait_for_timeout(400); put(0, {'d': '1101', 'r': '16'}); put(1, {'dist': '1000'}); pg.wait_for_timeout(200)
        r16 = pg.evaluate("[document.querySelector('#bgBody [data-i=\"1\"][data-k=r]').placeholder, (document.querySelector('#bgErr') || {}).innerText || '']")
        check(r16[0] == '' and '2行目：' in r16[1] and 'R（1〜16）' in r16[1], f'16Rの 次の 行は Rを 引きつがない（R を 打ってね：{r16[0]!r}・{r16[1][:40]}）')
        pg.locator('#bgFoot [data-bg=reset]').click(); pg.locator('#bgFoot [data-bg=reset]').click(); pg.wait_for_timeout(300)
        check(pg.evaluate("localStorage.getItem('tengel.bulkgrid')") is None and pg.evaluate("document.querySelector('#bgBody [data-i=\"0\"][data-k=d]').value") == '', '「下書きを消す」（2回 押す）')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        check(N('#bgSheet') == 0, 'Esc で閉じる')
        # マザーデータ①の 編集の「まとめてデータを作成（表）」からも 開く（入れる 先の 候補は その 枠）
        pg.locator('#mdBulkBtn').click(); pg.wait_for_timeout(400); put(0, {'d': '1101', 'r': '1', 'b': '良', 'dist': '1000', 'n': '9', 't1': '1.5', 's1': '9.9', 'p1': '1', 'p2': '2'})
        pg.locator('#bgFoot [data-bg=make]').click(); pg.wait_for_timeout(300)
        check(N('#bgPickBox .bgpl .btn.pre[data-bgn="2"]') == 1, '編集の「まとめてデータを作成（表）」から 開くと、その マザーデータが 候補（色つき）')
        pg.locator('#bgPickBox [data-bg=pickx]').click(); pg.locator('#bgFoot [data-bg=reset]').click(); pg.locator('#bgFoot [data-bg=reset]').click(); pg.locator('#bgSheet .mdx').click()
        b.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)
check(not errs, f'ページの エラーなし（{errs[:3]}）')
print()
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
