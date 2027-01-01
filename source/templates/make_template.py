"""「まとめてデータを作成」に Excel から 入れる ための 雛形（第4.335版・2027/1/2 まさちゃん「まとめてデータ作成は、やっぱりExcelでも入れられるようにできる？ できる場合は、雛形も作成して！」）
     python3 templates/make_template.py   → templates/bulk_template.xlsx（リポジトリに 入れる・App Store版の「まとめてデータを作成」→「雛形をダウンロード」で 渡す）
   前の ひな形（第4.123版〜第4.248版：mother_template.xlsx）を 作り直した もの。
   ・シート「レース入力」：1行＝1レース（A〜O列＝アプリの 表と 同じ 並び）。5〜6行目は 記入例（A列が「例」で 始まる 行は 読み込まれない）・7〜506行目（500レース）が 黄色い 入力行
   ・きまりは アプリの 表（pwa_ui.js の bgParse）と 同じ：日付・馬場は 空けると 上の 行と 同じ・R は 空けると 上の 行の ＋1（16R の 次は 引きつがない・新しい 日付の 行は 1R）・おかしい 値の 下は 引きつがない・着順は 人気順
   ・P列の チェック：「OK」か「○○を確認」。アプリは 読まない（見出しの 名前で 列を 見る）。Q〜T列は 計算用（かくして ある）
   ・シート「使い方」：入れ方・列ごとの 入れ方・気をつける こと
   ・開催場の 名前・テンゲルデータの 中身は 入れない（架空の 記入例だけ）
   何回 作っても 中身は 同じ バイト（zip の 日付・作った 日時は 決めた 値に そろえる）。"""
import io
import os
import re
import zipfile

from openpyxl import Workbook
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.workbook.properties import CalcProperties
from openpyxl.worksheet.datavalidation import DataValidation

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'bulk_template.xlsx')
SHEET, GUIDE = 'レース入力', '使い方'
HEAD_ROW, EX, FIRST, LAST = 4, (5, 6), 7, 506          # 見出し・記入例・入れる 行（500レース）
FONT = '游ゴシック'
NAVY, GOLD, YEL, GRAY, LINE, RED, GREEN = '1B2A4A', 'B45309', 'FFF8D6', 'EEF0F4', 'C9CED8', 'B42318', '0F766E'
# [見出し, 印, 幅, 入れ方, 例, 形]
COLS = [('日付', '必ず', 13, '2027/1/5 のように（Excelの日付）。空けると上の行と同じ', '2027/1/5', 'yyyy/m/d'),
        ('R', '必ず', 6, 'レース番号（1〜16）。空けると上の行の＋1（新しい日付なら1R）', '9', '0'),
        ('馬場', '必ず', 9, '良・稍重・重・不良 から選ぶ。空けると上の行と同じ', '良', '@'),
        ('距離', '必ず', 8, 'm の数だけ', '1400', '0'),
        ('頭数', '必ず', 7, '出走頭数（2〜18）', '12', '0'),
        ('単勝1位', '必ず', 10, '一番低い単勝オッズ', '2.1', '0.0'),
        ('3連単1位', '必ず', 11, '一番低い3連単オッズ', '18.5', '0.0'),
        ('1着', '着順', 8, '1着の馬の人気（馬番じゃなく、人気順の数字）', '1', '0'),
        ('2着', '着順', 8, '2着の馬の人気', '4', '0'),
        ('3着', '着順', 8, '3着の馬の人気（なくてもOK）', '2', '0'),
        ('3連単5位', 'あれば', 11, '3連単の人気5位のオッズ', '42.6', '0.0'),
        ('3連単10位', 'あれば', 12, '3連単の人気10位のオッズ', '78.9', '0.0'),
        ('馬単払戻', 'あれば', 11, '100円あたりの払戻（円）', '780', '#,##0'),
        ('3連単払戻', 'あれば', 12, '100円あたりの払戻（円）', '2150', '#,##0'),
        ('備考', 'あれば', 20, 'メモ（自由・200文字まで）', '', '@')]
AZ = 'ABCDEFGHIJKLMNOPQRST'
EXAMPLE = [['例 2027/1/5', 9, '良', 1400, 12, 2.1, 18.5, 1, 4, 2, 42.6, 78.9, 780, 2150, None, '← 記入例（読み込まれないよ）'],
           ['例 ↑同じ', '↑＋1', '↑同じ', 1600, 14, 3.1, 61.0, 3, 1, 5, None, None, None, None, None, '← 日付・R・馬場は空けてもOK']]
thin = Side(style='thin', color=LINE)
BOX = Border(left=thin, right=thin, top=thin, bottom=thin)
fill = lambda c: PatternFill('solid', fgColor=c)


def f(size=11, bold=False, color='1F2937', italic=False):
    return Font(name=FONT, size=size, bold=bold, color=color, italic=italic)


def helper(r):
    """計算用（Q〜T列）：引きつぐ 日付・R・馬場 と、日付＋R の しるし（はじめの 行の 上＝記入例の Q〜T は 空なので、どの 行も 同じ 式）"""
    p = r - 1; up = lambda c: f'IF({c}{p}="","",{c}{p})'
    return {'Q': f'=IF(A{r}="",{up("Q")},IF(ISNUMBER(A{r}),IF(AND(A{r}>=36526,A{r}<73051),INT(A{r}),""),IFERROR(DATEVALUE(SUBSTITUTE(A{r},"/","-")),"")))',
            'R': (f'=IF(COUNTA(A{r}:O{r})=0,{up("R")},IF(B{r}<>"",IF(ISNUMBER(B{r}),IF(OR(B{r}<1,B{r}>16,B{r}<>INT(B{r})),"",B{r}),""),'
                  f'IF(AND(A{r}<>"",Q{r}<>"",Q{p}<>"",Q{r}<>Q{p}),1,IF(ISNUMBER(R{p}),IF(R{p}<16,R{p}+1,""),""))))'),
            'S': f'=IF(C{r}="",{up("S")},IF(OR(C{r}="良",C{r}="稍重",C{r}="重",C{r}="不良"),C{r},""))',
            'T': f'=IF(COUNTA(A{r}:O{r})=0,"",IF(AND(ISNUMBER(Q{r}),ISNUMBER(R{r})),Q{r}*100+R{r},""))'}


def check(r):
    """P列：アプリの 表（bgParse）と 同じ 決まりで「OK」か「○○を確認」"""
    rest = lambda ok: (f'IF(OR(COUNT(K{r}:N{r})<>COUNTA(K{r}:N{r}),MIN(K{r}:N{r})<0),"払戻・オッズを確認",'
                       f'IF(AND(T{r}<>"",COUNTIF(T${FIRST}:T{r},T{r})>1),"同じ日付・Rがあるよ","{ok}"))')
    rank = lambda c: f'IF(ISNUMBER({c}{r}),OR({c}{r}<1,{c}{r}>E{r},{c}{r}<>INT({c}{r})),TRUE)'      # 人気の 数字（1〜頭数）では ない
    num = lambda c, cond: f'IF(ISNUMBER({c}{r}),{cond},TRUE)'
    res = (f'IF(COUNTA(H{r}:J{r})=0,{rest("OK（着順なし）")},IF(OR(H{r}="",I{r}=""),"1着・2着を確認",'
           f'IF(OR({rank("H")},{rank("I")},IF(J{r}="",FALSE,{rank("J")})),"着順を確認（人気の数字）",'
           f'IF(OR(H{r}=I{r},AND(J{r}<>"",OR(J{r}=H{r},J{r}=I{r}))),"着順を確認（同じ人気）",{rest("OK")}))))')
    return (f'=IF(COUNTA(A{r}:O{r})=0,"",'
            f'IF(Q{r}="","日付を確認",IF(R{r}="","Rを確認",IF(S{r}="","馬場を確認",'
            f'IF({num("D", f"D{r}<=0")},"距離を確認",'
            f'IF({num("E", f"OR(E{r}<2,E{r}>18,E{r}<>INT(E{r}))")},"頭数を確認",'
            f'IF({num("F", f"F{r}<1")},"単勝1位を確認",'
            f'IF({num("G", f"OR(G{r}<1,G{r}<F{r})")},"3連単1位を確認",{res}))))))))')


def sheet_input(wb):
    ws = wb.active; ws.title = SHEET; ws.sheet_properties.tabColor = NAVY; ws.sheet_view.zoomScale = 100
    ws['A1'] = 'テンゲル　まとめてデータ 雛形'; ws['A1'].font = f(14, True, NAVY)
    ws['A2'] = '黄色い所に1行＝1レース。着順は馬番じゃなく、馬の人気順で打ち込んでね！（1着が3番人気・2着が1番人気なら、1着「3」・2着「1」）'; ws['A2'].font = f(11, True, GOLD)
    for r, h in ((1, 24), (2, 20), (3, 16), (HEAD_ROW, 34)): ws.row_dimensions[r].height = h
    for i, (nm, mark, w, how, ex, fmt) in enumerate(COLS):
        a = AZ[i]; ws.column_dimensions[a].width = w
        c = ws[f'{a}3']; c.value = mark; c.font = f(9, True, GOLD if mark == '必ず' else '475569'); c.alignment = Alignment(horizontal='center')
        c = ws[f'{a}{HEAD_ROW}']; c.value = nm + ('\n（人気）' if mark == '着順' else '\nオッズ' if nm in ('単勝1位', '3連単1位', '3連単5位', '3連単10位') else '')
        c.font = f(10, True, 'FFFFFF'); c.fill = fill(GOLD if mark == '着順' else NAVY if mark == '必ず' else '64748B'); c.border = BOX
        c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
    ws.column_dimensions['P'].width = 29
    c = ws[f'P{HEAD_ROW}']; c.value = 'チェック'; c.font = f(10, True, 'FFFFFF'); c.fill = fill(GREEN); c.border = BOX; c.alignment = Alignment(horizontal='center', vertical='center')
    for k, r in enumerate(EX):      # 記入例（A列が「例」で 始まる：アプリは とばす）
        ws.row_dimensions[r].height = 22
        for i, v in enumerate(EXAMPLE[k]):
            c = ws.cell(row=r, column=i + 1, value=v); c.font = f(9 if i == 15 else 11, False, '6B7280', True)
            if i < 15: c.fill = fill(GRAY); c.border = BOX; c.number_format = COLS[i][5]
            c.alignment = Alignment(horizontal='left' if i >= 14 else 'center', vertical='center')
    for r in range(FIRST, LAST + 1):
        ws.row_dimensions[r].height = 24
        for i in range(15):
            c = ws.cell(row=r, column=i + 1); c.fill = fill(YEL); c.border = BOX; c.number_format = COLS[i][5]; c.font = f(12)
            c.alignment = Alignment(horizontal='left' if i == 14 else 'center', vertical='center')
        c = ws[f'P{r}']; c.value = check(r); c.font = f(10, True, GREEN); c.alignment = Alignment(horizontal='left', vertical='center', indent=1)
        for a, v in helper(r).items(): ws[f'{a}{r}'] = v
    ws[f'Q{HEAD_ROW}'] = '（計算用）'
    for a in 'QRST': ws.column_dimensions[a].hidden = True
    ws.freeze_panes = f'C{HEAD_ROW + 1}'      # 右に 動かしても、日付と R は 見える
    ws.sheet_view.pane.activePane = 'bottomLeft'      # 開いた ときは、はじめの 入力の 行（A7）を 選んで いる
    for q in ws.sheet_view.selection: q.activeCell = q.sqref = {'topRight': 'C1', 'bottomLeft': f'A{FIRST}', 'bottomRight': f'C{FIRST}'}[q.pane]
    ws.page_setup.orientation = 'landscape'; ws.page_setup.paperSize = 9; ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 0; ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.print_title_rows = f'{HEAD_ROW}:{HEAD_ROW}'; ws.print_area = f'A1:P{LAST}'
    # 色（入れ忘れ・ちがう 所は 赤）
    bad = dict(fill=PatternFill(bgColor='FAD4D0', fill_type='solid')); R = lambda a, b: f'{a}{FIRST}:{b}{LAST}'; L = FIRST
    ws.conditional_formatting.add(R('A', 'A'), FormulaRule(formula=[f'LEFT($P{L},2)="日付"'], **bad))
    ws.conditional_formatting.add(R('B', 'B'), FormulaRule(formula=[f'LEFT($P{L},1)="R"'], **bad))
    ws.conditional_formatting.add(R('C', 'C'), FormulaRule(formula=[f'LEFT($P{L},2)="馬場"'], **bad))
    ws.conditional_formatting.add(R('D', 'G'), FormulaRule(formula=[f'AND(COUNTA($A{L}:$O{L})>0,D{L}="")'], **bad))
    ws.conditional_formatting.add(R('H', 'I'), FormulaRule(formula=[f'AND(COUNTA($H{L}:$J{L})>0,H{L}="")'], **bad))
    ws.conditional_formatting.add(R('P', 'P'), FormulaRule(formula=[f'AND($P{L}<>"",LEFT($P{L},2)<>"OK")'], font=Font(bold=True, color=RED), **bad))

    def dv(col, title, prompt, error, **kw):
        d = DataValidation(allow_blank=True, showErrorMessage=True, showInputMessage=True, promptTitle=title, prompt=prompt, errorTitle=title, error=error, **kw); d.add(R(col, col)); ws.add_data_validation(d)
    dv('A', '日付', '2027/1/5 のように。空けると上の行と同じ', '2027/1/5 のように、日付で入れてね', type='date', operator='between', formula1='36526', formula2='73050')
    dv('B', 'R', 'レース番号（1〜16）。空けると上の行の＋1（新しい日付なら1R）', '1〜16 の数で入れてね', type='whole', operator='between', formula1='1', formula2='16')
    dv('C', '馬場', '良・稍重・重・不良。空けると上の行と同じ', '良・稍重・重・不良 のどれかにしてね', type='list', formula1='"良,稍重,重,不良"')
    dv('D', '距離', 'm の数（例 1400）', 'm の数で入れてね（例 1400）', type='whole', operator='between', formula1='100', formula2='5000')
    dv('E', '頭数', '出走頭数（2〜18）', '2〜18 の数で入れてね', type='whole', operator='between', formula1='2', formula2='18')
    dv('F', '単勝1位', '一番低い単勝オッズ（例 2.1）', 'オッズの数で入れてね（例 2.1）', type='decimal', operator='between', formula1='1', formula2='9999')
    dv('G', '3連単1位', '一番低い3連単オッズ（例 18.5）', 'オッズの数で入れてね（例 18.5）', type='decimal', operator='between', formula1='1', formula2='9999999')
    for col, nm in (('H', '1着'), ('I', '2着'), ('J', '3着')):
        dv(col, f'{nm}（人気）', f'{nm}の馬の人気（馬番じゃなく、人気順の数字）', '人気の数字（1〜18）で入れてね', type='whole', operator='between', formula1='1', formula2='18')
    for col, nm in (('K', '3連単5位'), ('L', '3連単10位')):
        dv(col, nm, 'オッズの数（なくてもOK）', 'オッズの数で入れてね', type='decimal', operator='between', formula1='0', formula2='99999999')
    for col, nm in (('M', '馬単払戻'), ('N', '3連単払戻')):
        dv(col, nm, '100円あたりの払戻（円・なくてもOK）', '円の数で入れてね', type='decimal', operator='between', formula1='0', formula2='999999999')


def sheet_guide(wb):
    hs = wb.create_sheet(GUIDE); hs.sheet_properties.tabColor = GOLD; hs.sheet_view.showGridLines = False
    for a, w in zip('ABCDE', (6, 13, 9, 64, 13)): hs.column_dimensions[a].width = w
    rows = [('t', 'テンゲル　まとめてデータ 雛形の使い方'), ('', ''), ('h', '入れ方'),
            ('p', '① 「レース入力」の黄色い所に、1行＝1レースで打ち込む（記入例の行は、そのままでOK）'),
            ('p', '② 保存する（ファイルの形は .xlsx のまま）。Numbers や Google スプレッドシートなら、Excel形式（.xlsx）で書き出してね'),
            ('p', '③ テンゲルの 設定 →「まとめてデータを作成」→「Excelから入れる」で、このファイルを選ぶ'),
            ('p', '④ 表に入ったレースを確かめて（赤い行は、表で直せるよ）、「まとめてデータをこれで作成する」→ 入れるマザーデータを選ぶ'),
            ('', ''), ('h', '列ごとの入れ方'), ('c', ('列', '項目', '', '入れ方', '例'))]
    rows += [('r', (AZ[i], nm, mark, how, ex)) for i, (nm, mark, w, how, ex, fmt) in enumerate(COLS)]
    rows += [('', ''), ('h', '気をつけること'),
             ('p', '・着順は馬番じゃなく、馬の人気順。1着が3番人気・2着が1番人気・3着が5番人気なら、1着「3」・2着「1」・3着「5」だよ'),
             ('p', '・着順（1着・2着）がない行も入るけど、集計（参考的中率など）には入らないよ'),
             ('p', '・「チェック」に「OK」と出た行は、そのまま入るよ。「○○を確認」と出たら、そこを直してね（アプリの表でも直せるよ）'),
             ('p', f'・この雛形は{LAST - FIRST + 1}レースまで。もっとあるときは、ファイルを分けてね'),
             ('p', '・見出しの行（4行目）は消さないでね。列の順番は、そのままがおすすめだよ'),
             ('p', '・開催場の列はないよ。1つのマザーデータには、1つの開催場のレースを入れるのがおすすめだよ'),
             ('p', '・同じ日付・Rのレースがもう入っているときは、「上書きする」か「飛ばす」を選べるよ'),
             ('p', '・入れられるのは、自分のマザーデータ①〜③だけ（テンゲルデータには入れられないよ）'),
             ('p', '・ファイルは、端末の中で読むだけ。どこにも送らないよ')]
    r = 1
    for kind, v in rows:
        if kind == 't': c = hs.cell(row=r, column=1, value=v); c.font = f(14, True, NAVY); hs.row_dimensions[r].height = 26
        elif kind == 'h': c = hs.cell(row=r, column=1, value=v); c.font = f(12, True, GOLD); hs.row_dimensions[r].height = 22
        elif kind == 'p':
            hs.merge_cells(start_row=r, start_column=1, end_row=r, end_column=5); c = hs.cell(row=r, column=1, value=v); c.font = f(11)
            c.alignment = Alignment(vertical='center', wrap_text=True); hs.row_dimensions[r].height = 20 if sum(1 if ord(x) > 255 else .55 for x in v) <= 51 else 36
        elif kind in ('c', 'r'):
            hs.row_dimensions[r].height = 20
            for j, x in enumerate(v):
                c = hs.cell(row=r, column=j + 1, value=x); c.border = BOX
                c.font = f(10, kind == 'c' or j == 1, 'FFFFFF' if kind == 'c' else GOLD if (j == 2 and x == '必ず') else '1F2937')
                if kind == 'c': c.fill = fill(NAVY)
                c.alignment = Alignment(horizontal='left' if j == 3 else 'center', vertical='center', wrap_text=j == 3)
        r += 1
    hs.page_setup.orientation = 'portrait'; hs.page_setup.paperSize = 9; hs.page_setup.fitToWidth = 1; hs.page_setup.fitToHeight = 1; hs.sheet_properties.pageSetUpPr.fitToPage = True


def build():
    wb = Workbook(); wb.properties.creator = 'テンゲル'; wb.properties.title = 'テンゲル まとめてデータ 雛形'
    sheet_input(wb); sheet_guide(wb); wb.active = 0
    wb.calculation = CalcProperties(fullCalcOnLoad=True)
    bio = io.BytesIO(); wb.save(bio)
    return bio.getvalue()


def fixed_zip(data):
    """zip の 中の 日付を 決めた 値に（何回 作っても 同じ バイト）・式の 今の 答え（入力行は 全部 空なので「空の 字」）を 入れて おく（計算しない アプリで 開いても 空に 見える）"""
    zin = zipfile.ZipFile(io.BytesIO(data)); out = io.BytesIO()
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as zo:
        for it in zin.infolist():
            zi = zipfile.ZipInfo(it.filename, date_time=(2027, 1, 2, 0, 0, 0)); zi.compress_type = zipfile.ZIP_DEFLATED; zi.external_attr = 0o600 << 16
            body = zin.read(it.filename)
            if it.filename == 'docProps/core.xml':   # 作った 日時（openpyxl は いまの 時刻を 入れる）も 決めた 値に
                body = re.sub(rb'(<dcterms:(?:created|modified)[^>]*>)[^<]*(</dcterms:(?:created|modified)>)', rb'\g<1>2027-01-02T00:00:00Z\g<2>', body)
            if it.filename == 'xl/worksheets/sheet1.xml':   # 同じ 式が 500行：はじめの 行だけに 式を 書いて、下の 行は「同じ 式」（Excel が 下に うつした 時と 同じ 形・ファイルが 小さく なる）
                def one(m):
                    col, r, st, fx = m.group(1).decode(), int(m.group(2)), m.group(3) or b'', m.group(4); si = 'PQRST'.index(col); cell.append(r)
                    fm = b'<f t="shared" ref="%s%d:%s%d" si="%d">%s</f>' % (col.encode(), FIRST, col.encode(), LAST, si, fx) if r == FIRST else b'<f t="shared" si="%d"/>' % si
                    return b'<c r="%s%d"%s t="str">%s<v></v></c>' % (col.encode(), r, st, fm)
                cell = []; body = re.sub(rb'<c r="([P-T])(\d+)"( s="\d+")?><f>([^<]*)</f><v ?/?>(?:</v>)?</c>', one, body)
                assert len(cell) == 5 * (LAST - FIRST + 1), len(cell)
            zo.writestr(zi, body)
    return out.getvalue()


if __name__ == '__main__':
    data = fixed_zip(build()); open(OUT, 'wb').write(data); print(OUT, len(data), 'bytes')
