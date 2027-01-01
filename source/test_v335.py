# 第4.335版の テスト（まさちゃん 2027/1/2 03:06「まとめてデータ作成は、やっぱりExcelでも入れられるようにできる？ できる場合は、雛形も作成して！」・03:21「雛形はダウンロードできるようにしてね！」）
#   ① 雛形（templates/bulk_template.xlsx）：シート・見出し・記入例・式・入力の 決まり・開催場の 名前なし・何回 作っても 同じ・アプリに 入って いる（Web版には ない）
#   ② 読み方：雛形・共有文字列の Excel・列の 順が ちがう 表・見出しなし・CSV（UTF-8・Shift_JIS・アプリの「書き出す」）・1904年の 日付・時刻つき・年を またぐ 日付・「3番人気」「1400m」の ような 字・記入例や 注の 行・日付だけの 行
#   ③ 読めない とき：空の 雛形・列が たりない・古い Excel（.xls）・Numbers・Excel では ない・大きすぎる
#   ④ 表の 決まり（雛形の チェック列と 同じ 答え）・引きつぎ（赤い 日付の 下は 引きつがない・新しい 日付の R は 1R・年は 上の 行に 近い 方）
#   ⑤ 画面：「雛形をダウンロード」「Excelから入れる」・下書きの 後ろに 足す／入れ替える・1,000レースより 多い・赤い行へ・作成 → マザーデータ・1つ前に 戻す
#   ⑥ iOS 16.0〜16.3（DecompressionStream なし）でも 読める・1,000レースでも 重く ない
#   python3 test_v335.py
import base64, csv, datetime, io, json, os, random, re, shutil, subprocess, sys, tempfile, time, zipfile, zlib
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails = []; n_ok = 0


def check(c, label):
    global n_ok
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if c: n_ok += 1
    else: fails.append(label)


D = datetime.date; TPL = 'templates/bulk_template.xlsx'
import openpyxl
print('■ ① 雛形')
wb = openpyxl.load_workbook(TPL); ws = wb['レース入力']
check(wb.sheetnames == ['レース入力', '使い方'], f'シート：{wb.sheetnames}')
heads = [re.sub(r'\s|（人気）|オッズ', '', str(ws.cell(row=4, column=i).value)) for i in range(1, 17)]
check(heads == ['日付', 'R', '馬場', '距離', '頭数', '単勝1位', '3連単1位', '1着', '2着', '3着', '3連単5位', '3連単10位', '馬単払戻', '3連単払戻', '備考', 'チェック'], f'見出し（4行目）：{heads}')
check(all(str(ws.cell(row=r, column=1).value).startswith('例') for r in (5, 6)) and all(ws.cell(row=7, column=i).value is None for i in range(1, 16)), '5〜6行目は 記入例・7行目から 入力（空）')
check(ws['P7'].value.startswith('=IF(COUNTA(A7:O7)=0') and ws['P506'].value == ws['P7'].value.replace('7)', '506)').replace('7=', '506=') or 'A506:O506' in ws['P506'].value, '7〜506行目（500レース）に チェックの 式')
dv = {str(d.sqref): d.type for d in ws.data_validations.dataValidation}
check(dv.get('C7:C506') == 'list' and dv.get('A7:A506') == 'date' and dv.get('H7:H506') == 'whole' and len(dv) == 14, f'入力の 決まり（馬場は 選ぶ・日付・数）：{len(dv)}列')
check(ws.freeze_panes == 'C5' and all(ws.column_dimensions[a].hidden for a in 'QRST'), '日付と R・見出しは 動かない・計算用の 列は かくして ある')
alltx = ' '.join(str(c.value) for s in wb for row in s.iter_rows() for c in row if isinstance(c.value, str) and not c.value.startswith('='))
NG = ['大井', '川崎', '船橋', '浦和', '東京', '中山', '京都', '阪神', '中京', '姫', 'まさちゃん', '改訂版', 'フィルター']
check(not [w for w in NG if w in alltx] and '馬の人気順で打ち込んでね！' in alltx and 'Excelから入れる' in alltx, f'開催場の 名前など なし・使い方あり（{[w for w in NG if w in alltx]}）')
before = open(TPL, 'rb').read(); t = tempfile.mkdtemp(); shutil.copy('templates/make_template.py', t); subprocess.run([sys.executable, os.path.join(t, 'make_template.py')], check=True, stdout=subprocess.DEVNULL)
check(open(os.path.join(t, 'bulk_template.xlsx'), 'rb').read() == before and len(before) < 60000, f'何回 作っても 同じ バイト（{len(before):,}B）'); shutil.rmtree(t)
z = zipfile.ZipFile(TPL); sx = z.read('xl/worksheets/sheet1.xml').decode()
check(len(re.findall(r't="str"><f [^>]*(?:/>|>[^<]*</f>)<v></v>', sx)) == 2500 and sx.count('<f t="shared" ref="P7:P506"') == 1, '式の 今の 答え（空の 字）も 入って いる（計算しない アプリで 見ても 空）')

sf, rs = open('ios/ci/selftest.js', encoding='utf8').read(), open('ios/ci/run.sh', encoding='utf8').read()
check("await step(R, 'template', excelStep);" in sf and "await step(R, 'excelUi', excelScreen);" in sf and rs.count('v4.335 excel: $(python3 -c "$XLPY"') == 2, 'GitHub の Mac でも 確かめる（雛形が 読める・小さい Excel が 2レースに・本物の 画面の 写真）')

# ---- ためしの 行（雛形の チェック列の 答えつき：LibreOffice で 計算して 確かめた もの） ----
N = None
ROWS = [
    [D(2026, 12, 28), 1, '良', 1200, 11, 1.9, 15.2, 1, 3, 2, N, N, N, N, N, 'OK'], [N, N, N, 1400, 12, 2.6, 33.8, 2, 1, 5, 42.6, 78.9, 780, 2150, 'メモ', 'OK'], [N, N, N, 1600, 14, 3.1, 61, 1, 7, 2, N, N, N, N, N, 'OK'],
    [N, N, N, 1200, 10, 2.2, N, 4, 1, N, N, N, N, N, N, '3連単1位を確認'], [N] * 15 + [''], [N, N, '稍重', 1200, 10, 2.2, 20, 4, 1, N, N, N, N, N, N, 'OK'], [N, N, N, 1200, 10, 2.2, 20, N, N, N, N, N, N, N, N, 'OK（着順なし）'],
    [N, N, N, 1200, 10, 2.2, 20, 4, N, N, N, N, N, N, N, '1着・2着を確認'], [N, N, N, 1200, 10, 2.2, 20, 4, 4, N, N, N, N, N, N, '着順を確認（同じ人気）'], [N, N, N, 1200, 10, 2.2, 20, 4, 11, N, N, N, N, N, N, '着順を確認（人気の数字）'],
    [N, N, N, 1200, 10, 2.2, 20, 4, 1, 4, N, N, N, N, N, '着順を確認（同じ人気）'], [D(2026, 12, 29), 1, N, 1200, 10, 2.2, 2.0, 4, 1, 2, N, N, N, N, N, '3連単1位を確認'], [N, 1, N, 1200, 10, 2.2, 20, 4, 1, 2, N, N, N, N, N, '同じ日付・Rがあるよ'],
    [N, 16, '不良', 1200, 10, 2.2, 20, 4, 1, 2, N, N, N, N, N, 'OK'], [N, N, N, 1200, 10, 2.2, 20, 4, 1, 2, N, N, N, N, N, 'Rを確認'], [N, 17, N, 1200, 10, 2.2, 20, 4, 1, 2, N, N, N, N, N, 'Rを確認'], [N, 5, 'ダート', 1200, 10, 2.2, 20, 4, 1, 2, N, N, N, N, N, '馬場を確認'],
    [N, 6, '良', N, 10, 2.2, 20, 4, 1, 2, N, N, N, N, N, '距離を確認'], [N, 7, N, 1200, 19, 2.2, 20, 4, 1, 2, N, N, N, N, N, '頭数を確認'], [N, 8, N, 1200, 10, 0.5, 20, 4, 1, 2, N, N, N, N, N, '単勝1位を確認'],
    ['あした', 9, N, 1200, 10, 2.2, 20, 4, 1, 2, N, N, N, N, N, '日付を確認'], ['2027/1/5', 9, '重', 1200, 10, 2.2, 20, 4, 1, 2, N, N, N, N, N, 'OK'], [N, 10, N, 1200, 10, 2.2, 20, 4, 1, 2, N, N, '七百', N, N, '払戻・オッズを確認'],
    [N, 11, N, 1200, 10, 2.2, 20, 4, 1, 2, N, N, -5, N, N, '払戻・オッズを確認'], ['2027-13-45', 1, '良', 1200, 10, 2.2, 20, 4, 1, 2, N, N, N, N, N, '日付を確認'], [N, 2, N, 1200, 10, 2.2, 20, 4, 1, 2, N, N, N, N, N, '日付を確認'],
    [D(2027, 1, 7), 12, '良', 1200, 10, 2.2, 20, 4, 1, 2, N, N, N, N, N, 'OK'], [D(2027, 1, 8), N, N, 1200, 10, 2.2, 20, 4, 1, 2, N, N, N, N, N, 'OK'], [D(2027, 1, 8), N, N, 1200, 10, 2.2, 20, 4, 1, 2, N, N, N, N, N, 'OK'],
    [N, N, N, 1200, 10, 2.2, 20, 4, 1, 2, N, N, N, N, N, 'OK']]
COLKEY = {'日付': 'd', 'R': 'r', '馬場': 'b', '距離': 'dist', '頭数': 'n', '単勝1位': 't1', '3連単1位': 's1', '1着・2着': 'p', '着順': 'p', '同じ日付・R': 'r', '払戻・オッズ': 'um'}


def tpl(rows, first=7, edit=None):
    w = openpyxl.load_workbook(TPL); s = w['レース入力']
    for i, r in enumerate(rows):
        for j, v in enumerate(r[:15]):
            if v is not None: s.cell(row=first + i, column=j + 1).value = v
    if edit: edit(w)
    b = io.BytesIO(); w.save(b); return b.getvalue()


if shutil.which('soffice'):      # LibreOffice が ある 場所では、チェック列を 本当に 計算して くらべる
    d = tempfile.mkdtemp(); p = os.path.join(d, 'a.xlsx'); open(p, 'wb').write(tpl(ROWS))
    subprocess.run(['soffice', '--headless', '--convert-to', 'xlsx:Calc MS Excel 2007 XML', '--outdir', os.path.join(d, 'o'), p], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=180)
    calc = open(os.path.join(d, 'o', 'a.xlsx'), 'rb').read(); g = openpyxl.load_workbook(io.BytesIO(calc), data_only=True)['レース入力']; got = [g.cell(row=7 + i, column=16).value or '' for i in range(len(ROWS))]
    bad = [(i + 7, r[15], x) for i, (r, x) in enumerate(zip(ROWS, got)) if x != r[15]]
    check(not bad, f'チェック列の 答え {len(ROWS)}行（ちがい {bad[:3]}）'); LO = calc; shutil.rmtree(d)
else: LO = None; print('  （LibreOffice なし：チェック列の 計算は とばす）')


def xlsx(sheets, d1904=False, store=False, shared=True):
    """手で 組んだ Excel（共有文字列・ふりがな・式の 答え・真偽・エラーの セルも）。sheets＝[(名前, [行])]。セル：None・数・字・('f', 式, 答え)・('b', 1)・('e', '#N/A')・('rich', [字…], ふりがな)"""
    sst, o = [], io.BytesIO(); zf = zipfile.ZipFile(o, 'w', zipfile.ZIP_STORED if store else zipfile.ZIP_DEFLATED); E = lambda s: str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    L = lambda i: (L(i // 26 - 1) if i > 25 else '') + chr(65 + i % 26)
    def cell(v, r, c):
        a = f'{L(c)}{r}'
        if v is None: return ''
        if isinstance(v, datetime.datetime): v = (v - datetime.datetime(1904, 1, 1) if d1904 else v - datetime.datetime(1899, 12, 30)).total_seconds() / 86400
        elif isinstance(v, D): v = (v - (D(1904, 1, 1) if d1904 else D(1899, 12, 30))).days
        if isinstance(v, tuple):
            if v[0] == 'f': return f'<c r="{a}"{" t=" + chr(34) + "str" + chr(34) if isinstance(v[2], str) else ""}><f>{E(v[1])}</f><v>{E(v[2])}</v></c>'
            if v[0] == 'rich': sst.append('<si>' + ''.join(f'<r><t>{E(x)}</t></r>' for x in v[1]) + f'<rPh sb="0" eb="1"><t>{v[2]}</t></rPh></si>'); return f'<c r="{a}" t="s"><v>{len(sst) - 1}</v></c>'
            return f'<c r="{a}" t="{v[0]}"><v>{v[1]}</v></c>'
        if isinstance(v, str):
            if not shared: return f'<c r="{a}" t="inlineStr"><is><t>{E(v)}</t></is></c>'
            sst.append(f'<si><t xml:space="preserve">{E(v)}</t></si>'); return f'<c r="{a}" t="s"><v>{len(sst) - 1}</v></c>'
        return f'<c r="{a}"><v>{v!r}</v></c>'
    NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'
    zf.writestr('xl/workbook.xml', f'<?xml version="1.0"?><workbook {NS} xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><workbookPr{" date1904=" + chr(34) + "1" + chr(34) if d1904 else ""}/><sheets>' + ''.join(f'<sheet name="{E(n)}" sheetId="{i + 1}" r:id="rId{i + 1}"/>' for i, (n, _) in enumerate(sheets)) + '</sheets></workbook>')
    zf.writestr('xl/_rels/workbook.xml.rels', '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + ''.join(f'<Relationship Id="rId{i + 1}" Type="x" Target="{"/xl/" if i % 2 else ""}worksheets/sheet{i + 1}.xml"/>' for i in range(len(sheets))) + '</Relationships>')
    for i, (_, rows) in enumerate(sheets):
        zf.writestr(f'xl/worksheets/sheet{i + 1}.xml', f'<?xml version="1.0"?><worksheet {NS}><sheetData>' + ''.join(f'<row r="{r + 1}">' + ''.join(cell(v, r + 1, c) for c, v in enumerate(row)) + '</row>' for r, row in enumerate(rows) if row) + '</sheetData></worksheet>')
    zf.writestr('xl/sharedStrings.xml', f'<?xml version="1.0"?><sst {NS}>' + ''.join(sst) + '</sst>'); zf.close(); return o.getvalue()


H = ['日付', 'R', '馬場', '距離', '頭数', '単勝1位', '3連単1位', '1着人気', '2着人気', '3着人気', '3連単5位', '3連単10位', '馬単払戻', '3連単払戻', '備考', '集計対象']
R1 = [D(2026, 12, 30), 1, '良', 1400, 12, 2.1, 18.5, 1, 4, 2, 42.6, 78.9, 780, 2150, 'あいう', 1]; R2 = [D(2026, 12, 30), 2, '稍重', 1600, 14, 3.1, 61.0, 3, 1, 5, N, N, N, N, N, 0]
print('■ 組み立て')
from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v335'); PORT = 8897; APP = f'http://localhost:{PORT}/APP/'; shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL); ENV = {k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}
for tg, nm in (('app', 'APP'), ('web', 'WEB')): subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, nm)], check=True, stdout=subprocess.DEVNULL, env=dict(ENV, HIST='hist_280.json', DROP='', TARGET=tg, TENGEL_DATA_KEY='0' * 32))
pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read(); webh = open(os.path.join(SRV, 'WEB', 'index.html'), encoding='utf8').read()
check(open(os.path.join(SRV, 'APP', 'bulk_template.xlsx'), 'rb').read() == before and not os.path.exists(os.path.join(SRV, 'WEB', 'bulk_template.xlsx')), 'アプリに 雛形が 入って いる（リポジトリの ものと 同じ）・Web版には ない')
check("files['bulk_template.xlsx'] = 'bulk_template.xlsx'" in open('build_ios.py', encoding='utf8').read() and '雛形をダウンロード' in html and '雛形を保存' not in html, 'zip にも 入る（build_ios.py）・ボタンは「雛形をダウンロード」')
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = re.search(r'\nFAKE = """(.*?)"""', open('test_native.py', encoding='utf8').read(), re.S).group(1)
NOW = "(()=>{ const R=Date,off=new R('2027-01-02T12:00:00+09:00').getTime()-R.now(); class D extends R{ constructor(...a){ a.length?super(...a):super(R.now()+off); } static now(){ return R.now()+off; } } window.Date=D; })();"
SHARE = "(()=>{ window.__sh=[]; const t=setInterval(()=>{ if(window.TengelNative&&!TengelNative.__w){ TengelNative.__w=1; TengelNative.shareData=(n,b,m)=>{ window.__sh.push({n,b,m}); return Promise.resolve(window.__shOK!==false); }; clearInterval(t); } },10); })();"
MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(); errs = []

        def page(w=390, h=844, init=''):
            c = b.new_context(viewport={'width': w, 'height': h}, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True); c.add_init_script(NOW); c.add_init_script(FAKE); c.add_init_script(SHARE)
            if init: c.add_init_script(init)
            c.expose_binding('__saveBackup', lambda s, t: None); c.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None}); c.route('**/__native/autobackup.json', lambda r: r.fulfill(status=404, body='not found')); c.route(re.compile(r'^https?://(?!localhost)'), lambda r: r.abort())
            pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.goto(APP); pg.wait_for_timeout(1500); g = pg.locator('#gate')
            for _ in range(40):
                if not g.count() or g.evaluate('e => e.hidden'): break
                try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
                except Exception: pass
                pg.wait_for_timeout(150)
            pg.wait_for_timeout(600); pg.evaluate("TengelFx.set({ effects: false })"); return pg
        pg = page()

        def read(data, name='a.xlsx', q=None):      # アプリの 読み方だけ（画面は 出さない）
            return (q or pg).evaluate("""async ([b, n]) => { const u = Uint8Array.from(atob(b), c => c.charCodeAt(0)); const f = new File([u], n); try { const r = await TengelBulkGrid.read(f); return { rows: r.rows, sheet: r.sheet, pz: TengelBulkGrid.parse(r.rows).filter(x => !x.empty).map(x => ({ e: x.errs.map(q => q[0]), m: x.errs.map(q => q[1]).join('・'), w: x.warn, rec: x.rec })) }; } catch (e) { return { err: e.message, xl: !!e.xl }; } }""", [base64.b64encode(data).decode(), name])
        key = lambda x: [x['rec'][k] for k in ('date', 'r', 'baba', 'dist', 'n', 'tan1', 's1', 'p1', 'p2', 'p3', 's5', 's10', 'umatanPay', 'sanrenPay', 'note', 'cnt')]
        W1 = ['2026-12-30', 1, '良', 1400, 12, 2.1, 18.5, 1, 4, 2, 42.6, 78.9, 780, 2150, 'あいう', 1]; W2 = ['2026-12-30', 2, '稍重', 1600, 14, 3.1, 61, 3, 1, 5, N, N, N, N, '', 0]

        print('■ ② 読み方')
        x = read(tpl(ROWS)); g = x.get('pz', [])
        full = [r for r in ROWS if any(v is not None for v in r[:15])]
        bad = [(i, r[15], y['m']) for i, (r, y) in enumerate(zip(full, g)) if (r[15][:2] == 'OK') != (not y['e']) or (r[15] == 'OK（着順なし）') != (y['w'] == '着順なし' and not y['e'])]
        check(len(g) == len(full) == 29 and not bad, f'雛形：{len(g)}レース・アプリの 印は 雛形の チェック列と 同じ（ちがい {bad[:3]}）')
        k2 = [(r[15], y['e']) for r, y in zip(full, g) if r[15][:2] != 'OK' and not any(c.startswith(next(v for a, v in COLKEY.items() if r[15].startswith(a))) for c in y['e'])]
        check(not k2, f'赤く なる 列も 同じ（ちがい {k2[:3]}）')
        check([y['rec']['date'] for y in g][-4:] == ['2027-01-07', '2027-01-08', '2027-01-08', '2027-01-08'] and [y['rec']['r'] for y in g][-4:] == [12, 1, 2, 3], '新しい 日付の R は 1R から・同じ 日付は ＋1（12R → 次の日 1R・2R・3R）')
        if LO: check([key(y) for y in read(LO).get('pz', [])] == [key(y) for y in g], 'LibreOffice で 保存し直した 雛形（共有文字列・計算ずみ）でも 同じ')
        for lab, data in (('共有文字列の Excel', xlsx([('検証データ', [H, R1, R2])])), ('中に 書いた 字の Excel', xlsx([('表', [H, R1, R2])], shared=False)), ('圧縮なしの zip', xlsx([('表', [H, R1, R2])], store=True)), ('1904年から 数える Excel', xlsx([('表', [H, R1, R2])], d1904=True)),
                          ('見出しなし（A〜P列の 順）', xlsx([('表', [R1, R2])])), ('2枚目の シート', xlsx([('書き出しの概要', [['この書類について'], ['シート名', '表の名前']]), ('表1', [H, R1, R2])]))):
            x = read(data); check([key(y) for y in x.get('pz', [])] == [W1, W2] and not any(y['e'] for y in x['pz']), f'{lab}（{x.get("err") or len(x["pz"])}・集計対象 0 も 残る）')
        H3 = ['No.', 'レース番号', '開催日', 'メモ', '馬場状態', ('rich', ['距', '離'], 'キョリ'), '出走頭数', '天気', '単勝１番人気オッズ', '三連単1位\nオッズ', '１着（人気）', '２着（人気）', '３着（人気）', '馬単 払戻金']
        x = read(xlsx([('7月', [['レースのまとめ'], [], H3, [1, '9R', '2026年12月30日（水）', 'いい', '良馬場', '1400m', '12頭', '晴れ', '2.1倍', '18.5倍', '1番人気', '4番人気', '2人気', '¥1,780'],
                                            [2, '第10レース', '12/30', N, '稍', 'ダ1,600m', '14頭立て', '雨', ('f', 'A1', 3.1), ('f', 'B1', 61), 3, 1, '—', ('e', '#N/A')]])]))
        check([key(y) for y in x.get('pz', [])] == [['2026-12-30', 9, '良', 1400, 12, 2.1, 18.5, 1, 4, 2, N, N, 1780, N, 'いい', 1], ['2026-12-30', 10, '稍重', 1600, 14, 3.1, 61, 3, 1, N, N, N, N, N, '', 1]],
              f'列の 順・名前が ちがう 表・「9R」「1400m」「12頭」「2.1倍」「1番人気」「¥1,780」・式の 答え（{x.get("err") or x["pz"][0]["m"]}）')
        HX = ['日付', 'R', '馬場', '距離(m)', '頭数', '単勝1位', '3連単1位', '1着人気', '2着人気', '3着人気', '3連単5位', '3連単10位', '馬単払戻(円)', '3連単払戻(円)', '備考', '集計対象', '比', '層', 'ゲート（フィルター前）', '序盤R', '帯', '1着ゾーン', '2着ゾーン', '3着ゾーン', '3着的中（的中した馬単ゾーンの3着で判定）', '期']
        ex = lambda r: r + [('f', 'ROUND(G4/F4,1)', 8.8), ('f', 'X', 'A層'), ('f', 'X', '通過'), ('f', 'X', ''), ('f', 'X', '固定'), ('f', 'X', '人気'), ('f', 'X', '中穴'), ('f', 'X', '人気'), ('f', 'X', '的中'), ('f', 'X', '新規')]
        x = read(xlsx([('使い方', [['検証データ', '日付／R／馬場／距離…の明細'], ['R', 'レースの番号']]), ('当日入力', [['R', '距離(m)', '馬場', '頭数', '単勝1位', '3連単1位'], [8, 1200, '稍重', 14, 2.2, 28.6]]), ('検証データ', [['検証データ（馬単＋3連単3着）'], ['黄色＝入力（A〜P）／灰色＝数式。集計対象：1＝集計・0＝除外'], HX, ex(R1), ex(R2)] + [[N] * 16 + [('f', 'X', '')] * 10 for _ in range(300)]), ('①層別実測', [['層', 'n', '構成比'], ['A層', 1, 0.5]])]))
        check([key(y) for y in x.get('pz', [])] == [W1, W2] and x['sheet'] == '検証データ', f'題・説明の 行と 計算の 列が ある 表（「距離(m)」「馬単払戻(円)」・下に 空の 行・ほかの シートも）→ レースの シートだけ 読む（{x.get("err") or x["sheet"]}）')
        x = read(xlsx([('表', [H, ['例 2027/1/5'] + R1[1:], [D(2026, 12, 31)], [N] + R1[1:], [N, 2] + R1[2:], ['※12/31は1R〜2Rだけ'], H, [D(2027, 1, 1)], [N, 1] + R1[2:], [N] * 14 + ['ここまで']])]))
        check([(y['rec']['date'], y['rec']['r'], not y['e']) for y in x.get('pz', [])] == [('2026-12-31', 1, True), ('2026-12-31', 2, True), ('2027-01-01', 1, True)], f'記入例・注の 行・見出しの くりかえしは とばす・日付だけの 行は 下の レースの 日付に（{x.get("err") or [(y["rec"]["date"], y["rec"]["r"], y["m"]) for y in x["pz"]]}）')
        HR = ['日付', 'R', '馬場', '距離(m)', '出馬数', '単勝1位', '3連単1位', '結果']; rs = ['1位-4位-2位', '1-4-2', '1.4.2', '１位４位２位', '1番人気→4番人気→2番人気', '1位-4位', '', '10位-4位-4位', '的中', 3, '142']
        x = read(xlsx([('競馬分析表', [HR] + [[D(2026, 12, 30), i + 1, '良', 1400, 12, 2.1, 18.5, v] for i, v in enumerate(rs)])])); g2 = [([y['rec'][k] for k in ('p1', 'p2', 'p3')], bool(y['e'])) for y in x.get('pz', [])]
        check(g2 == [([1, 4, 2], False)] * 5 + [([1, 4, None], False), ([None] * 3, False)] + [([None] * 3, True)] * 4, f'着順が「結果」の 1列（1位-4位-2位・1-4-2・1.4.2・1位4位2位）でも 読む。読めない 字（「的中」「142」など）は 赤（{x.get("err") or g2[5:]}）')
        dts = [datetime.datetime(2026, 12, 30, 18, 5), '2026-12-30T00:00:00', 20261230, 1230, '12.30', '2026/12/30 18:05', 46386, '46386', '12/30(水)']
        x = read(xlsx([('表', [H] + [[d, i + 1] + R1[2:] for i, d in enumerate(dts)])])); check([y['rec']['date'] for y in x.get('pz', [])] == ['2026-12-30'] * 9, f'日付の いろいろな 形（{[y["rec"]["date"] for y in x.get("pz", [])]}）')
        x = read(xlsx([('表', [H, [11.3, 1] + R1[2:], [N, 2] + R1[2:]])])); check([y['e'] for y in x.get('pz', [])] == [['d'], ['d']] and '上の赤い日付を直してね' in x['pz'][1]['m'], '「11.3」（11/3 か 11/30 か 分からない）は 赤・その下の 空の 日付も 赤（ちがう 日付で 入らない）')
        yr = [D(2025, 12, 30), D(2025, 12, 31), D(2026, 1, 1), D(2026, 7, 1), D(2026, 12, 31), D(2027, 1, 1)]
        x = read(xlsx([('表', [H] + [[d, 1] + R1[2:] for d in yr])])); check([y['rec']['date'] for y in x.get('pz', [])] == [str(d) for d in yr], f'年を またぐ 表でも 日付は そのまま（{[r["d"] for r in x.get("rows", [])]}）')
        rows16 = [[str(v) if v is not None else '' for v in r] for r in ([str(R1[0]).replace('-', '/')] + R1[1:], [str(R2[0]).replace('-', '/')] + R2[1:])]
        s = io.StringIO(); w = csv.writer(s); w.writerow(H); [w.writerow(r) for r in rows16]
        for lab, data in (('UTF-8', ('﻿' + s.getvalue()).encode('utf8')), ('Shift_JIS', s.getvalue().encode('cp932'))):
            x = read(data, 'a.csv'); check([key(y) for y in x.get('pz', [])] == [W1, W2], f'CSV（{lab}）（{x.get("err") or len(x["pz"])}）')

        print('■ ③ 読めない とき')
        for lab, data, nm, want in (('空の 雛形', before, 'a.xlsx', 'レースの行が見つからなかったよ'), ('単勝・3連単の 列が ない 表', xlsx([('表', [['日付', 'R', '馬場', '距離', '出馬数', '結果'], [D(2026, 12, 30), 1, '良', 1400, 12, '1-4-2']])]), 'b.xlsx', '「単勝1位」「3連単1位」の列が見つからなかったよ'),
                                    ('レースの 表では ない Excel', xlsx([('家計簿', [['日付', '品目', '金額'], [D(2026, 12, 30), '米', 3000]])]), 'c.xlsx', 'レースの表が見つからなかったよ'), ('古い Excel・パスワードつき', bytes.fromhex('D0CF11E0A1B11AE1') + b'\0' * 600, 'd.xls', '古い形のExcel（.xls）か、パスワードつき'),
                                    ('写真', b'\x89PNG\r\n\x1a\n' + b'\0' * 200, 'e.xlsx', 'Excelファイル（.xlsx）かCSVを選んでね'), ('Numbers', b'PK\x03\x04' + b'\0' * 50, 'f.numbers', 'Numbersの「書き出す」で'), ('途中で 切れた Excel', xlsx([('表', [H, R1])])[:600], 'g.xlsx', 'Excelファイル（.xlsx）じゃないみたい')):
            x = read(data, nm); check(want in (x.get('err') or ''), f'{lab} → {x.get("err")}')
        zz = io.BytesIO(); zq = zipfile.ZipFile(zz, 'w'); zq.writestr('Index/Document.iwa', 'x'); zq.close(); x = read(zz.getvalue(), 'h.xlsx'); check('Numbers' in (x.get('err') or ''), f'中身が Numbers → {x.get("err")}')
        x = pg.evaluate("async () => { const f = new File([new Uint8Array(8)], 'big.xlsx'); Object.defineProperty(f, 'size', { value: 3e7 }); try { await TengelBulkGrid.read(f); return ''; } catch (e) { return e.message; } }"); check('大きすぎるよ' in x, f'大きすぎる ファイル → {x}')

        print('■ ④ 表の 決まり')
        P = lambda rows: pg.evaluate("(r) => TengelBulkGrid.parse(r).filter(x => !x.empty).map(x => [x.rec.date, x.rec.r, x.rec.baba, x.errs.map(e => e[0]).join()])", rows)
        base = dict(dist='1200', n='12', t1='2.1', s1='20', p1='1', p2='2')
        check(P([dict(base, d='12/31', r='12', b='良'), dict(base, d='1/1'), dict(base)]) == [['2026-12-31', 12, '良', ''], ['2027-01-01', 1, '良', ''], ['2027-01-01', 2, '良', '']], '12/31 の 次の「1/1」は 次の 年・1R から')
        check(P([dict(base, d='1/1', r='1', b='良'), dict(base, d='12/28', r='1')]) == [['2027-01-01', 1, '良', ''], ['2026-12-28', 1, '良', '']], '1/1 の 次の「12/28」は 前の 年')
        check(P([dict(base, d='2026/7/20', r='1', b='良'), dict(base, d='1/10', r='1'), dict(base, d='12/1', r='1')])[1][0] == '2026-01-10', '今日より 後の 日には しない（7/20 の 次の「1/10」は 同じ 年）')
        y = P([dict(base, d='12/28', r='5', b='良'), dict(base, d='13/45', r='1'), dict(base), dict(base, d='12/29', r='x'), dict(base), dict(base, r='3', b='砂'), dict(base)])
        check([q[3] for q in y] == ['', 'd', 'd', 'r', 'r', 'b', 'b'], f'赤い 日付・R・馬場の 下は 引きつがない（{[q[3] for q in y]}）')
        check([q[3] for q in P([dict(base, d='12/28', r='16', b='良'), dict(base), dict(base, d='12/29')])] == ['', 'r', ''], '16R の 次は 引きつがない・新しい 日付なら 1R')

        print('■ ⑤ 画面')
        T = lambda s: pg.evaluate("(s) => { const e = document.querySelector(s); return e ? e.innerText : null; }", s); NQ = lambda s: pg.evaluate("(s) => document.querySelectorAll(s).length", s)
        pick = lambda data, name='レース.xlsx': (pg.set_input_files('#bgFile', {'name': name, 'mimeType': MIME, 'buffer': data}), pg.wait_for_function("() => !document.querySelector('#bgXlMsg .spin')", timeout=20000), pg.wait_for_timeout(350))
        pg.locator('.tabbar button[data-tab=set]').click(); pg.wait_for_timeout(500); check('Excelの雛形で入れることもできるよ' in (T('#setMother') or ''), '設定の「まとめてデータを作成」の 下に「Excelの雛形で入れることもできるよ」')
        pg.locator('#bgOpenBtn').click(); pg.wait_for_timeout(500)
        check([x.strip() for x in pg.evaluate("[...document.querySelectorAll('#bgSheet .bgxl .btn')].map(e => e.innerText)")] == ['📗 Excelから入れる', '雛形をダウンロード'] and pg.evaluate("document.querySelector('#bgFile').accept").startswith('.xlsx'), '表の 上に「Excelから入れる」「雛形をダウンロード」')
        pg.locator('#bgSheet [data-bg=tpl]').click(); pg.wait_for_timeout(500); sh = pg.evaluate('window.__sh')
        check(len(sh) == 1 and sh[0]['n'] == 'テンゲル_まとめてデータ_雛形.xlsx' and sh[0]['m'] == MIME and base64.b64decode(sh[0]['b']) == before and '雛形をダウンロードしたよ' in (T('#toast') or ''), '「雛形をダウンロード」→ 共有シートに 雛形（リポジトリの ものと 1バイトも 同じ）')
        with pg.expect_file_chooser(timeout=4000) as fc: pg.locator('#bgSheet [data-bg=xl]').click()
        fc.value.set_files({'name': 'レース.xlsx', 'mimeType': MIME, 'buffer': tpl([ROWS[0], ROWS[1], ROWS[3]])}); pg.wait_for_timeout(900)
        check('「レース.xlsx」から3レースを下の表に入れたよ' in (T('#bgXlMsg') or '') and '赤い行が1行あるよ' in (T('#bgXlMsg') or '') and NQ('#bgBody tr.bgrow.ok') == 2 and NQ('#bgBody tr.bgrow.err') == 1, f'「Excelから入れる」→ 表に 入る（{(T("#bgXlMsg") or "")[:50]}）')
        check(pg.evaluate("[...document.querySelectorAll('#bgBody tr.bgrow')][0].querySelectorAll('input,select').length") == 15 and pg.evaluate("['d','r','b','dist','n','t1','s1','p1','p2','p3'].map(k => document.querySelector(`#bgBody [data-i=\"0\"][data-k=\"${k}\"]`).value).join()") == '2026/12/28,1,良,1200,11,1.9,15.2,1,3,2', '表の 欄に そのまま 入る（直せる）')
        fit = "(() => { const c = document.createElement('canvas').getContext('2d'); return [...document.querySelectorAll('#bgBody [data-k=d]')].filter(e => e.value || e.placeholder.length > 3).map(e => { const t = e.value || e.placeholder, s = getComputedStyle(e), p = getComputedStyle(e, '::placeholder'); c.font = (e.value ? s.fontSize : p.fontSize) + ' ' + s.fontFamily; return [t, Math.round(c.measureText(t).width * 10) / 10, e.offsetWidth - 2 - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight)]; }); })()"
        ft = pg.evaluate(fit); check(len(ft) >= 3 and all(w <= r + .5 for _, w, r in ft) and ft[0][0] == '2026/12/28' and ft[1][0] == '↑2026/12/28', f'去年の 日付（年つき）も 最後まで 見える：{ft[:2]}')
        pg.locator('#bgXlMsg [data-bg=tobad]').click(); pg.wait_for_timeout(300); check(pg.evaluate("(() => { const t = document.querySelector('#bgBody tr.bgrow.err'), e = t.querySelector('.bad'), w = document.querySelector('#bgWrap').getBoundingClientRect(), r = e.getBoundingClientRect(), b = document.querySelector('#bgBody').getBoundingClientRect(); return r.left >= w.left + 40 && r.right <= w.right + 1 && r.top >= b.top && r.bottom <= b.bottom; })()"), '「赤い行へ」→ 赤い 欄が 見える 所まで 動く')
        pg.locator('#bgBody [data-i="2"][data-k="s1"]').fill('25.5'); pg.wait_for_timeout(250); check(NQ('#bgBody tr.bgrow.err') == 0 and '確かめたら' in (T('#bgXlMsg') or ''), '表で 直すと 赤が 消えて「確かめたら…作成する」に')
        pick(tpl([ROWS[0]]), 'つづき.xlsx'); tx = T('#bgXlBox') or ''
        check('打ちかけの下書きが3レースあるよ' in tx and '下書きの後ろに足す' in tx and '合わせて4レース' in tx and '下書きを消して入れ替える' in tx, '下書きが ある とき：「後ろに足す」か「入れ替える」を 聞く')
        pg.locator('#bgXlBox [data-bg=xlx]').click(); pg.wait_for_timeout(150); check(NQ('#bgXlBox .bgpick') == 0 and '入力 3レース' in (T('#bgSum') or ''), '「やめる」→ 表は そのまま')
        ten = lambda *d: list(d) + [1200, 10, 2.2, 20, 4, 1]; pick(tpl([ten(D(2026, 12, 29), 1, '稍重'), ten(N, N, N)]), 'つづき.xlsx'); pg.locator('#bgXlBox [data-bg=xladd]').click(); pg.wait_for_timeout(300)
        w = pg.evaluate("TengelBulkGrid.parse(JSON.parse(localStorage.getItem('tengel.bulkgrid')).rows).slice(2, 5).map(x => [x.rec.date, x.rec.r, x.rec.baba, x.errs.length])")
        check('入力 5レース' in (T('#bgSum') or '') and w == [['2026-12-28', 3, '良', 0], ['2026-12-29', 1, '稍重', 0], ['2026-12-29', 2, '稍重', 0]], f'「後ろに足す」→ 5レース（前の 3レースは そのまま）：{w}')
        pick(tpl([ROWS[0], ROWS[1]]), '入れ替え.xlsx'); pg.locator('#bgXlBox [data-bg=xlnew]').click(); pg.wait_for_timeout(300); check('入力 2レース' in (T('#bgSum') or '') and '「入れ替え.xlsx」から2レース' in (T('#bgXlMsg') or ''), '「入れ替える」→ 2レースだけ')
        pick(b'\x89PNG1234567', '写真.xlsx'); check('「写真.xlsx」は入れられなかったよ' in (T('#bgXlMsg') or '') and '入力 2レース' in (T('#bgSum') or '') and pg.evaluate("document.querySelector('#bgBody').scrollTop") == 0, '読めない ファイル → わけを 出して、表は そのまま')
        # 作成 → マザーデータ① → ひとつ前に 戻す
        pg.evaluate("TengelLocal.slots.upsert(2, [0,1,2,3,4,5,6,7,8,9].map(i => ({ id: '20260901-m2-' + String(i + 1).padStart(2, '0'), date: '2026-09-01', venue: '', r: i + 1, baba: '良', dist: 1200, surface: 'ダ', n: 12, tan1: 2.1, s1: 20, p1: 1, p2: 2, p3: 3, note: '', cnt: 1, src: 'input' })))"); pg.wait_for_timeout(300)
        pick(xlsx([('表', [H, R1, R2])]), '集計.xlsx'); pg.locator('#bgXlBox [data-bg=xlnew]').click(); pg.wait_for_timeout(300); check('「集計対象」が0の行（1行）' in (T('#bgErr') or ''), '集計対象が 0の 行が あると 知らせる')
        pg.locator('#bgFoot [data-bg=make]').click(); pg.wait_for_timeout(250); pg.locator('#bgPickBox [data-bgn="2"]').click(); pg.wait_for_timeout(600)
        got = pg.evaluate("TengelLocal.slots.rows(2).filter(r => r.date === '2026-12-30').map(r => [r.id, r.r, r.baba, r.dist, r.n, r.tan1, r.s1, r.p1, r.p2, r.p3, r.s5, r.umatanPay, r.note, r.cnt, r.src])")
        check(got == [['20261230-m2-01', 1, '良', 1400, 12, 2.1, 18.5, 1, 4, 2, 42.6, 780, 'あいう', 1, 'input'], ['20261230-m2-02', 2, '稍重', 1600, 14, 3.1, 61, 3, 1, 5, N, N, '', 0, 'input']] and NQ('#bgSheet') == 0, f'作成 → マザーデータ①に 2レース（集計対象 0 も そのまま）・表は 閉じる')
        check(pg.evaluate("TengelLocal.slots.rows(2).length") == 12 and pg.evaluate("(TengelLocal.slots.prev(2) || {}).n") == 10 and '1つ前のデータに戻す（10走' in (T('#seUndo') or ''), '入れる 前の 中身（10走）を「1つ前のデータ」に 残す')
        pg.evaluate("TengelLocal.slots.undo(2)"); pg.wait_for_timeout(300); check(pg.evaluate("TengelLocal.slots.rows(2).length") == 10, '「1つ前のデータに戻す」で 入れる 前に 戻る'); pg.evaluate("TengelLocal.slots.undo(2)"); pg.wait_for_timeout(200)
        # アプリの「書き出す（CSV）」を そのまま 選ぶ
        out = pg.evaluate("TengelLocal.slots.rows(2).map(r => [r.date.replace(/-/g, '/'), r.r, r.baba, r.dist, r.n, r.tan1, r.s1, r.p1, r.p2, r.p3, r.s5, r.s10, r.umatanPay, r.sanrenPay, r.note || '', r.cnt].map(v => v == null ? '' : String(v)))")
        s = io.StringIO(); w = csv.writer(s); w.writerow(H); [w.writerow(r) for r in out]; x = read(('﻿' + s.getvalue()).encode('utf8'), 'マザーデータ①_20270102.csv')
        check(len(x.get('pz', [])) == 12 and not any(y['e'] for y in x['pz']) and sorted(y['rec']['cnt'] for y in x['pz'])[0] == 0, 'アプリの「書き出す（CSV）」の ファイルも そのまま 入る（12レース）')
        # レースの シートが 何枚も ある Excel（月ごとの 表など）
        mon = xlsx([('使い方', [['メモ']]), ('7月', [H, [D(2026, 7, 20), 1, '良'] + R1[3:], [N, N, N] + R1[3:]]), ('8月', [H, [N, 5, '重'] + R1[3:], [D(2026, 8, 2), 1, N] + R1[3:], [N, N, N] + R1[3:]]), ('9月', [H])])
        pg.evaluate("localStorage.removeItem('tengel.bulkgrid'); TengelBulkGrid.open()"); pg.wait_for_timeout(300); pick(mon, '月ごと.xlsx'); tx = [e.strip() for e in pg.evaluate("[...document.querySelectorAll('#bgXlBox .bgpl .btn')].map(e => e.innerText)")]
        check([re.sub(r'\s+', ' ', e) for e in tx] == ['7月 2レース', '8月 3レース', '全部入れる 上から順につなげて、合わせて5レース'] and 'レースの表が2枚あるよ' in (T('#bgXlBox') or ''), f'レースの シートが 2枚 → どれを 入れるか 聞く：{tx}')
        SH = lambda: pg.evaluate("TengelBulkGrid.parse(JSON.parse(localStorage.getItem('tengel.bulkgrid') || '{\"rows\":[]}').rows).filter(x => !x.empty).map(x => [x.rec.date, x.rec.r, x.rec.baba, x.errs.length])")
        pg.locator('#bgXlBox [data-bg=xlsheet][data-at="0"]').click(); pg.wait_for_timeout(300); check(SH() == [['2026-07-20', 1, '良', 0], ['2026-07-20', 2, '良', 0]] and '「月ごと.xlsx」の「7月」から2レース' in (T('#bgXlMsg') or ''), f'「7月」だけ 入れる：{SH()}')
        pick(mon, '月ごと.xlsx'); pg.locator('#bgXlBox [data-bg=xlsheet][data-at="-1"]').click(); pg.wait_for_timeout(200); pg.locator('#bgXlBox [data-bg=xlnew]').click(); pg.wait_for_timeout(300)
        check(SH() == [['2026-07-20', 1, '良', 0], ['2026-07-20', 2, '良', 0], [None, 5, '重', 1], ['2026-08-02', 1, '重', 0], ['2026-08-02', 2, '重', 0]] and '「月ごと.xlsx」から5レース' in (T('#bgXlMsg') or ''), f'「全部入れる」：つなげて 入る・2枚目の はじめの 行に 日付が なければ 赤（7月の 日付を 引きつがない）：{SH()}')
        pg.evaluate("TengelBulkGrid.close(); localStorage.removeItem('tengel.bulkgrid')")
        # 年が ずれない・だまって 引きつがない
        RW = lambda: pg.evaluate("TengelBulkGrid.parse(JSON.parse(localStorage.getItem('tengel.bulkgrid') || '{\"rows\":[]}').rows).filter(x => !x.empty).map(x => [x.rec.date, x.rec.r, x.rec.baba, x.errs.length])")
        CLR = lambda: pg.evaluate("TengelBulkGrid.close(); localStorage.removeItem('tengel.bulkgrid'); TengelBulkGrid.open()"); CELL = lambda i, k: pg.evaluate("([i, k]) => document.querySelector(`#bgBody [data-i=\"${i}\"][data-k=\"${k}\"]`).value", [i, k]); OKR = [1200, 10, 2.2, 20, 4, 1, 2]
        CLR(); pick(xlsx([('表', [H, [D(2025, 12, 30), 12, '良'] + OKR, [D(2026, 1, 3), 1, N] + OKR[:3] + [N] + OKR[4:], [N, N, N] + OKR[:3] + [N] + OKR[4:], [D(2027, 1, 1), 16, N] + OKR, [N, N, N] + OKR])])); w0 = RW()
        check(w0 == [['2025-12-30', 12, '良', 0], ['2026-01-03', 1, '良', 1], ['2026-01-03', 2, '良', 1], ['2027-01-01', 16, '良', 0], ['2027-01-01', None, '良', 1]], f'3つの 年に またがる 表：{w0}')
        pg.locator('#bgFoot [data-bg=make]').click(); pg.wait_for_timeout(250); pg.locator('#bgPickBox [data-bgn="2"]').click(); pg.wait_for_timeout(600); w1 = RW()
        check(w1 == [['2026-01-03', 1, '良', 1], ['2026-01-03', 2, '良', 1], ['2027-01-01', 17, '良', 1]] and CELL(0, 'd') == '2026/1/3' and CELL(2, 'd') in ('2027/1/1', '1/1') and CELL(2, 'r') == '17', f'作成した あとに 残る 赤い 行も、日付・R・馬場は そのまま（年が ずれない・16R の 下は「17」で 赤い まま）：{w1}')
        pg.locator('#bgBody [data-i="1"][data-k="d"]').fill('2024/12/31'); pg.locator('#bgBody [data-i="2"][data-k="d"]').fill('2027/1/1'); pg.locator('#bgBody [data-i="2"][data-k="n"]').focus(); pg.wait_for_timeout(200)
        check(CELL(2, 'd') == '2027/1/1' and RW()[2][0] == '2027-01-01', '打った「2027/1/1」は、上の 行が 2024年でも 年を 消さない（消すと 2025/1/1 に なって しまう）')
        CLR(); pick(tpl([ROWS[0]]), 'あ.xlsx'); pick(xlsx([('表', [H, [N, N, N] + OKR, [N, 5, N] + OKR, [D(2026, 12, 29), N, '重'] + OKR])]), 'い.xlsx'); pg.locator('#bgXlBox [data-bg=xladd]').click(); pg.wait_for_timeout(300); w2 = RW()
        check([q[3] for q in w2] == [0, 3, 2, 0] and [CELL(1, k) for k in ('d', 'r')] == ['？', '？'] and w2[3][:3] == ['2026-12-29', 1, '重'] and '馬場（「？」を選び直してね）' in (T('#bgErr') or ''), f'後ろに 足す：ファイルの はじめの 行に 日付・R・馬場が ない → 下書きの 日付を だまって 使わず「？」（赤）：{w2}')
        check(pg.evaluate("(() => { const s = document.querySelector('#bgBody [data-i=\"1\"][data-k=b]'); return s.value === '？' && s.options[0].textContent === '↑良'; })()"), '選べない 馬場の 字も 欄に 見せる（「↑良」を 選び直せる）')
        CLR()
        # 1,000レースより 多い
        many = [[D(2024, 1, 1) + datetime.timedelta(days=i // 12), i % 12 + 1] + R1[2:] for i in range(1230)]; data = xlsx([('表', [H] + many)])
        pick(data, 'たくさん.xlsx'); tx = T('#bgXlBox') or ''
        check('1,230レースあるよ' in tx and '1〜1,000レース目' in tx and '1,001〜1,230レース目' in tx, f'1,000レースより 多い → どこから 入れるか 選ぶ')
        t0 = time.time(); pg.locator('#bgXlBox [data-bg=xlpart][data-at="0"]').click(); pg.wait_for_timeout(300); check((T('#bgPgl') or '') == '1／100ページ' and '入力 1000レース' in (T('#bgSum') or '').replace(',', '') and pg.evaluate("document.querySelector('[data-bg=add]').disabled") and '（1〜1,000レース目）' in (T('#bgXlMsg') or '') and '続き（1,001レース目から）は、これを作成してから' in (T('#bgXlMsg') or ''), f'1,000レースが 表に（100ページ・{T("#bgSum")}・続きの 入れ方も 出る）')
        check(pg.evaluate("localStorage.getItem('tengel.bulkgrid').length") < 400000, f'下書きの 大きさ {pg.evaluate("localStorage.getItem(" + chr(39) + "tengel.bulkgrid" + chr(39) + ").length"):,} 字')
        gap = [[N if i % 12 else many[i][0], N if i % 12 else 1, N if i else '良'] + R1[3:] for i in range(1230)]
        pick(xlsx([('表', [H] + gap)]), 'つづき.xlsx'); pg.locator('#bgXlBox [data-bg=xlpart][data-at="1000"]').click(); pg.wait_for_timeout(200); pg.locator('#bgXlBox [data-bg=xlnew]').click(); pg.wait_for_timeout(300)
        w, want = RW(), [[str(many[i][0]), i % 12 + 1, '良', 0] for i in range(1000, 1230)]
        check(w == want and CELL(0, 'd') == many[1000][0].strftime('%Y/%-m/%-d') and '（1,001〜1,230レース目）' in (T('#bgXlMsg') or '') and '続き' not in (T('#bgXlMsg') or ''), f'1,001レース目から 入れても、日付・R・馬場は ファイルの まま（空けて ある 行も）：{len(RW())}レース')
        pick(data, 'たくさん.xlsx'); pg.locator('#bgXlBox [data-bg=xlpart][data-at="0"]').click(); pg.wait_for_timeout(200); pg.locator('#bgXlBox [data-bg=xlnew]').click(); pg.wait_for_timeout(300)
        cdp = pg.context.new_cdp_session(pg); cdp.send('Emulation.setCPUThrottlingRate', {'rate': 6})
        ms = pg.evaluate("""async () => { const el = document.querySelector('#bgBody [data-i="3"][data-k="dist"]'); const t = []; for (let i = 0; i < 12; i++) { const a = performance.now(); el.value = String(1200 + i); el.dispatchEvent(new Event('input', { bubbles: true })); t.push(performance.now() - a); } return t.sort((a, b) => a - b); }"""); cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1})
        check(ms[6] < 120, f'1,000レースの 表で 1字 打つ 重さ（6分の1の 速さの 機械）：まん中 {ms[6]:.0f}ms・最大 {ms[-1]:.0f}ms')
        pg.evaluate("TengelBulkGrid.close()"); pg.wait_for_timeout(200); ov = []
        for w_ in (390, 375, 320):
            pg.set_viewport_size({'width': w_, 'height': 800}); pg.wait_for_timeout(200)
            ov.append(pg.evaluate("[document.documentElement.scrollWidth - innerWidth, ...['#bgOpenBtn', '#mdBulkBtn'].map(s => { const e = document.querySelector(s), r = e.getBoundingClientRect(); return [e.textContent, Math.round(r.right) <= innerWidth - 16, r.height >= 42]; })]"))
        check(all(q[0] <= 0 and '（下書き 1,000レース）' in q[1][0] and '（下書き 1,000レース）' in q[2][0] and all(q[1][1:] + q[2][1:]) for q in ov), f'設定の ボタンに「（下書き 1,000レース）」が ついても 画面から はみ出さない（はば 390・375・320）：{[q[0] for q in ov]}')
        pg.set_viewport_size({'width': 390, 'height': 844}); pg.evaluate("localStorage.removeItem('tengel.bulkgrid')")

        print('■ ⑥ 古い iOS（DecompressionStream なし）・せまい 画面')
        rnd = random.Random(335); blobs = [bytes(rnd.choice(b'abcdefgh <>/="0123456789') for _ in range(rnd.randint(1, 60000))) for _ in range(12)] + [b'', b'a', b'ab' * 40000, os.urandom(70000), before]
        okc = 0; tot = 0
        for d in blobs:
            for lv, st in ((0, 0), (1, 0), (6, 0), (9, 0), (6, zlib.Z_FIXED), (6, zlib.Z_HUFFMAN_ONLY), (6, zlib.Z_RLE)):
                c = zlib.compressobj(lv, zlib.DEFLATED, -15, 9, st); z_ = c.compress(d) + c.flush(); tot += 1
                okc += pg.evaluate("([a, n]) => { const u = Uint8Array.from(atob(a), c => c.charCodeAt(0)), o = TengelBulkGrid.inflate(u, n); let s = ''; for (let i = 0; i < o.length; i += 8192) s += String.fromCharCode.apply(null, o.subarray(i, i + 8192)); return btoa(s); }", [base64.b64encode(z_).decode(), len(d) if lv else 0]) == base64.b64encode(d).decode()
        check(okc == tot, f'自分で ほどく 所：{okc}／{tot} とおり 同じ（圧縮の 強さ・決まった 表・動く 表・圧縮なし）')
        p2 = page(320, 568, init='delete window.DecompressionStream;'); check(p2.evaluate("typeof DecompressionStream") == 'undefined' and [key(y) for y in read(tpl(ROWS), q=p2).get('pz', [])] == [key(y) for y in g], 'DecompressionStream が ない 端末でも 雛形が 同じに 読める')
        p2.evaluate("TengelBulkGrid.open()"); p2.wait_for_timeout(500)
        check(p2.evaluate("(() => { const b = document.querySelector('#bgBody'); return b.scrollWidth <= b.clientWidth + 1 && [...document.querySelectorAll('.bgxl .btn')].every(e => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().height >= 44); })()"), 'せまい 画面（320）でも ボタンの 字が はみ出さない')
        check(not errs, f'エラーなし（{errs[:3]}）'); b.close()
finally: srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)
print(f'\n{n_ok} OK / {len(fails)} NG'); [print('  ❌', f) for f in fails]; sys.exit(1 if fails else 0)
