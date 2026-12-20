# 第4.317版：いろいろな サイト・アプリの オッズ画面の 形を 組み合わせて 自動で たくさん 作る（読めない 形が ないか しらべる）
#   まさちゃん 2026/12/20 09:26「今やってくれてる改善にプラスして、色々なサイトやアプリの画面から実際に読み取れないレースが無いかチェックできない？
#   あった場合は、原因を見つけて改善して！」
#   実際の 画面の きまり（地方競馬情報サイト・SPAT4・楽天競馬・オッズパーク・netkeiba・JRA・Yahoo!競馬 などで 見られる 形）を 組み合わせる：
#     単勝の 表＝列の 並び（枠・馬番・馬名・騎手・斤量・性齢・馬体重・単勝・複勝・人気・買う 丸）・見出しの 言葉（単勝／単勝オッズ／オッズ／Win、馬番／番／No.）・
#       馬番順／人気順・複勝の 書き方（1.2-1.5／1.2 - 1.5／1.2〜1.5／下限と 上限の 2列／1つ／なし）・「倍」・大きい オッズ（1088.7／1,088.7）・取消／除外／競走除外／---／****・
#       人気の 書き方（1／(1)／1番人気／1人気）・1行／2行（名前の 下に オッズ）／カード・字の 大きさ（スマホ・パソコン向けを 縮めた 小さい 字・iPad）・明るい／暗い
#     3連単の 人気順＝順位の 書き方（1／1位／1番人気／なし）・組の 書き方（1-2-3／1 - 2 - 3／1→2→3／1＞2＞3／四角／1着・2着・3着の 列）・
#       オッズ（12.3／12.3倍／1,234.5）・20位ごとの 見出し・2列の 表
#     見出し（開催場・R・距離・馬場・頭数・発走）の 書き方もろもろ
#   名前・数は ぜんぶ 架空（オッズは 本物と 同じ きまり：単勝の「1 ÷ 単勝」の 合計＝約 1.27・3連単は ハーヴィルの 順）。
#   python3 fuzz_layouts.py <出力フォルダ> <数> [はじめの 番号] [--jpg]  → fz_<番号>.json（DOM の 字）・fz_expect.json（読めて ほしい 値と 形の 特ちょう）
import json, math, os, random, sys
from playwright.sync_api import sync_playwright

KANA = list('アイウカキクケコサシスセソタチツテトナニノハヒフホマミムメモヤユヨラリルレロワ')
TAIL = ['テンゲル', 'ノカゼ', 'スター', 'ボシ', 'ルナ', 'ミライ', 'ハヤテ', 'ソラ', 'ノユメ', 'リボン', 'ダンサー', 'キング', 'ヒメ', 'ロード', 'マーチ', 'ウイング', 'クイーン', 'サンバ']
JOCK = ['青木', '石川', '上田', '大野', '加藤', '北村', '工藤', '小池', '斎藤', '島田', '杉山', '高木', '竹内', '中川', '西田', '野口', '原田', '松田']
VEN = ['大井', '川崎', '船橋', '浦和', '門別', '盛岡', '水沢', '金沢', '笠松', '名古屋', '園田', '姫路', '高知', '佐賀', '東京', '中山', '京都', '阪神', '中京', '新潟', '小倉', '福島', '札幌', '函館']
WAKU = {1: '#fff;color:#111;border:1px solid #999', 2: '#222;color:#fff', 3: '#e33;color:#fff', 4: '#36c;color:#fff', 5: '#ec3;color:#111', 6: '#3a5;color:#fff', 7: '#f93;color:#111', 8: '#f9b;color:#111'}


def waku_of(n):
    if n <= 8: return {i: i for i in range(1, n + 1)}
    base = {i: i for i in range(1, 9)}
    extra = n - 8; w = {}; no = 1
    for k in range(1, 9):
        c = 1 + (1 if k > 8 - extra else 0)
        for _ in range(c): w[no] = k; no += 1
    return w


def race(rnd):
    n = rnd.choice([8, 9, 10, 11, 12, 12, 13, 14, 16])
    scr = set(rnd.sample(range(1, n + 1), rnd.choice([0, 0, 0, 1, 1, 2])))
    s = {i: math.exp(rnd.gauss(0, 1.15)) for i in range(1, n + 1) if i not in scr}
    tot = sum(s.values()); p = {i: v / tot for i, v in s.items()}
    tan = {i: max(1.0, math.floor(0.8 / p[i] * 10) / 10) for i in p}
    if rnd.random() < 0.25:      # 大きい オッズ（1000倍 こえ）
        lo = max(p, key=lambda i: tan[i]); tan[lo] = round(rnd.uniform(1000, 2500), 1)
    fk = {i: (max(1.0, math.floor((tan[i] * 0.25 + 0.8) * 10) / 10), max(1.1, math.floor((tan[i] * 0.42 + 1.1) * 10) / 10)) for i in p}
    pop = {i: k + 1 for k, i in enumerate(sorted(p, key=lambda i: (tan[i], i)))}
    cs = []
    for a in p:
        for b in p:
            if b == a: continue
            for c in p:
                if c in (a, b): continue
                P = p[a] * p[b] / (1 - p[a]) * p[c] / (1 - p[a] - p[b]) * math.exp(rnd.gauss(0, 0.12))
                cs.append(((a, b, c), P))
    cs.sort(key=lambda x: -x[1])
    tri = sorted(((cmb, max(1.0, math.floor(0.75 / P * 10) / 10)) for cmb, P in cs[:40]), key=lambda x: x[1])
    names, seen = [], set()
    while len(names) < n:
        nm = ''.join(rnd.choice(KANA) for _ in range(rnd.choice([2, 3]))) + rnd.choice(TAIL)
        if nm[:3] not in seen and len(nm) <= 9: seen.add(nm[:3]); names.append(nm)
    ven = rnd.choice(VEN)
    return {'n': n, 'scr': sorted(scr), 'tan': tan, 'fk': fk, 'pop': pop, 'tri': tri, 'names': names, 'waku': waku_of(n),
            'jock': [rnd.choice(JOCK) + rnd.choice(['一郎', '次郎', '三郎', '翔', '優', '健']) for _ in range(n)],
            'kin': [rnd.choice(['54.0', '55.0', '56.0', '57.0', '52.0', '53.0']) for _ in range(n)], 'wt': [rnd.randint(420, 520) for _ in range(n)],
            'sa': [rnd.choice(['牡', '牝', 'セ']) + str(rnd.randint(3, 8)) for _ in range(n)],
            'venue': ven, 'r': rnd.randint(1, 12), 'dist': rnd.choice([900, 1000, 1200, 1300, 1400, 1500, 1600, 1700, 1800, 2000, 2400]),
            'surf': rnd.choice(['ダ', 'ダ', 'ダ', '芝']), 'baba': rnd.choice(['良', '良', '稍重', '重', '不良']), 'wx': rnd.choice(['晴', '曇', '雨', '小雨']),
            'start': f'{rnd.randint(10, 20)}:{rnd.choice(["00", "05", "10", "15", "20", "25", "30", "35", "40", "45", "50", "55"])}'}


def fodds(v, L):
    s = f'{v:,.1f}' if (v >= 1000 and L.get('comma')) else f'{v:.1f}'
    return s + ('倍' if L.get('bai') else '')


def header(R, L):
    st = L['head']
    surf = 'ダート' if (R['surf'] == 'ダ' and L.get('longsurf')) else ('芝' if R['surf'] == '芝' else 'ダ')
    d = f'{R["dist"]:,}m' if L.get('distcomma') else f'{R["dist"]}m'
    if st == 'bar': return f'<div class="hb">{R["venue"]} {R["r"]}R　{surf}{d}　{R["baba"]}　{R["n"]}頭　{R["start"]}発走</div>'
    if st == 'two': return (f'<div class="hb">{R["venue"]}競馬　第{R["r"]}競走</div><div class="h2">{surf}{d}（右）　天候：{R["wx"]}　馬場：{R["baba"]}　{R["n"]}頭　発走 {R["start"]}</div>')
    if st == 'jra': return (f'<div class="hb">{R["venue"]} {R["r"]}レース</div><div class="h2">{R["start"]}発走 / {"ダート" if R["surf"] == "ダ" else "芝"}{d} (右) / 天候:{R["wx"]} / 馬場:{R["baba"]} / {R["n"]}頭</div>')
    if st == 'tabs': return (f'<div class="tb">{"".join(f"<span class={chr(34)}on{chr(34)}>{k}R</span>" if k == R["r"] else f"<span>{k}R</span>" for k in range(1, 13))}</div>'
                             f'<div class="hb">{R["venue"]} {R["r"]}R　{R["start"]}発走</div><div class="h2">{surf}{d}　{R["wx"]}　{R["baba"]}　{R["n"]}頭</div>')
    return ''


def has_head(L): return L['head'] != 'none'


BETS = ['単勝', '複勝', '枠連', '馬連', 'ワイド', '馬単', '3連複', '3連単']


def betlab(L, which):
    """券種の 見出し（実際の 画面には たいてい ある：題名・券種の タブ・並べかえの ボタン）。'none' は 切りぬいた 画面"""
    st = L['blab_t' if which == 'tri' else 'blab']
    if st == 'none': return ''
    if which == 'tan':
        if st == 'title': return f'<div class="h2"><b>{L["tantitle"]}</b></div>'
        if st == 'tabs': return '<div class="tb">' + ''.join(f'<span class="on">{b}</span>' if b in ('単勝', '複勝') else f'<span>{b}</span>' for b in BETS) + '</div>'
        return f'<div class="tb"><span class="on">単勝・複勝</span><span>馬連</span><span>3連単</span></div><div class="h2">並び：{"人気順" if L["sort"] == "pop" else "馬番順"}</div>'
    if st == 'title': return f'<div class="h2"><b>{L["trititle"]}</b></div>'
    if st == 'tabs': return '<div class="tb">' + ''.join(f'<span class="on">{b}</span>' if b == '3連単' else f'<span>{b}</span>' for b in BETS) + '</div><div class="h2">人気順</div>'
    return f'<div class="h2"><b>{L["trititle"]}</b>　<span class="tb" style="display:inline-flex"><span class="on">人気順</span><span>馬番順</span></span></div>'


def tan_cols(L):
    return {'A': ['waku', 'no', 'name', 'tan', 'fuku'], 'B': ['no', 'name', 'tan', 'fuku', 'pop'], 'C': ['pop', 'no', 'name', 'tan'], 'D': ['no', 'name', 'jock', 'kin', 'tan', 'pop'],
            'E': ['waku', 'no', 'name', 'sa', 'kin', 'jock', 'wt', 'tan', 'pop'], 'H': ['no', 'name', 'tan', 'pop', 'chk'],
            'I': ['waku', 'no', 'mark', 'box', 'name', 'tan', 'pop'], 'J': ['no', 'box', 'name', 'tan', 'fuku']}[L['cols']]      # I・J：印（◎○▲）・選ぶ 四角の 列


LAB = {'waku': ['枠', '枠番'], 'no': ['馬番', '番', 'No.'], 'name': ['馬名', '馬名/騎手', '馬名'], 'tan': ['単勝', '単勝オッズ', 'オッズ', 'Win'], 'fuku': ['複勝', '複勝オッズ'],
       'pop': ['人気', '人気'], 'jock': ['騎手'], 'kin': ['斤量'], 'sa': ['性齢'], 'wt': ['馬体重'], 'chk': [''], 'mark': ['印'], 'box': ['選択']}


def cell(k, i, R, L):
    if k == 'waku': w = R['waku'][i]; return f'<td><span class="wk" style="background:{WAKU[w]}">{w}</span></td>'
    if k == 'no': return f'<td class="no">{i}</td>'
    if k == 'name': return f'<td class="nm">{R["names"][i - 1]}</td>'
    if k == 'jock': return f'<td>{R["jock"][i - 1]}</td>'
    if k == 'kin': return f'<td>{R["kin"][i - 1]}</td>'
    if k == 'sa': return f'<td>{R["sa"][i - 1]}</td>'
    if k == 'wt': return f'<td>{R["wt"][i - 1]}({random.Random(i).choice(["+2", "-4", "0", "+6", "-8"])})</td>'
    if k == 'chk': return '<td class="ck">○</td>'
    if k == 'mark': return f'<td>{random.Random(i * 7 + R["r"]).choice(["◎", "○", "▲", "△", "☆", "", "", ""])}</td>'
    if k == 'box': return '<td class="ck">□</td>'
    if i in R['scr']:
        if k == 'tan': return f'<td class="x">{L["scrw"]}</td>'
        return '<td></td>'
    if k == 'tan': return f'<td class="o">{fodds(R["tan"][i], L)}</td>'
    if k == 'fuku':
        a, b = R['fk'][i]; f = L['fuku']
        if f == 'none': return '<td></td>'
        if f == 'one': return f'<td class="f">{a:.1f}</td>'
        if f == 'two': return f'<td class="f">{a:.1f}</td><td class="f">{b:.1f}</td>'
        sep = {'dash': '-', 'sdash': ' - ', 'wave': '〜'}[f]
        return f'<td class="f">{a:.1f}{sep}{b:.1f}</td>'
    if k == 'pop':
        p = R['pop'][i]; return f'<td class="pp">{ {"num": str(p), "paren": f"({p})", "ban": f"{p}番人気", "nin": f"{p}人気"}[L["popf"]] }</td>'
    return '<td></td>'


def order(R, L):
    nos = list(range(1, R['n'] + 1))
    if L['sort'] == 'pop': nos = sorted(nos, key=lambda i: (i in R['scr'], R['pop'].get(i, 99), i))
    return nos


def tan_page(R, L, rows=None):
    nos = rows if rows is not None else order(R, L)
    if L['cols'] in ('F', 'G'):      # 2行 ／ カード
        out = ''
        for i in nos:
            if i in R['scr']: v = f'<span class="x">{L["scrw"]}</span>'
            else:
                a, b = R['fk'][i]
                v = f'<span>単勝 <b>{fodds(R["tan"][i], L)}</b></span><span>複勝 {a:.1f}{"〜" if L["fuku"] == "wave" else "-"}{b:.1f}</span>'
            pop = '' if i in R['scr'] else f'<span class="pp">{R["pop"][i]}番人気</span>'
            if L['cols'] == 'G': out += f'<div class="card" data-no="{i}"><div class="l1"><span class="nb">{i}</span>{R["names"][i - 1]}{pop}</div><div class="l2">{v}</div></div>'
            else: out += f'<div class="r2" data-no="{i}"><div class="l1"><span class="no">{i}</span> {R["names"][i - 1]} <span class="jk">{R["jock"][i - 1]}</span></div><div class="l2">{v}</div></div>'
        return f'<div class="lst">{out}</div>'
    cols = tan_cols(L)
    th = ''.join((f'<th>{L["lab"].get(k, LAB[k][0])}</th>' if k != 'fuku' or L['fuku'] != 'two' else f'<th colspan="2">{L["lab"].get(k, LAB[k][0])}</th>') for k in cols)
    body = ''.join(f'<tr data-no="{i}">' + ''.join(cell(k, i, R, L) for k in cols) + '</tr>' for i in nos)
    return f'<table>{"<tr>" + th + "</tr>" if L["thead"] else ""}{body}</table>'


def tri_page(R, L, a=1, b=None):
    tri = R['tri']; b = b or L['trows']
    rows = ''
    for k in range(a, min(b, len(tri)) + 1):
        if L['trep'] and k > a and (k - 1) % 20 == 0: rows += f'<tr class="rh">{L["tth"]}</tr>'
        cmb, o = tri[k - 1]
        rk = {'num': str(k), 'i': f'{k}位', 'ban': f'{k}番人気', 'none': None}[L['rankf']]
        cf = L['combo']
        if cf == 'cells': cc = ''.join(f'<td>{x}</td>' for x in cmb)
        elif cf == 'box': cc = '<td class="cb">' + '<i>›</i>'.join(f'<span class="bx" style="background:{WAKU[R["waku"][x]]}">{x}</span>' for x in cmb) + '</td>'
        else: cc = '<td class="cb">' + {'dash': '-', 'sdash': ' - ', 'arrow': '→', 'gt': '＞'}[cf].join(map(str, cmb)) + '</td>'
        rows += f'<tr data-rk="{k}">' + (f'<td class="rk">{rk}</td>' if rk is not None else '') + cc + f'<td class="o">{fodds(o, L)}</td>' + (f'<td class="pp">{k}</td>' if L['rankr'] else '') + '</tr>'
    return f'<table class="tri">{"<tr>" + L["tth"] + "</tr>" if L["thead"] else ""}{rows}</table>'


CSS = '''<style>*{box-sizing:border-box}body{margin:0;font-family:-apple-system,"Hiragino Sans","Noto Sans CJK JP",sans-serif}
.pg{overflow:hidden;position:relative}.lt{background:#fff;color:#111}.dk{background:#121212;color:#e6e6e6}
.sb{display:flex;justify-content:space-between;align-items:center;height:44px;padding:0 26px 0 34px;font-weight:700}
.hb{padding:8px 12px;font-weight:700}.lt .hb{background:#1d4f91;color:#fff}.dk .hb{background:#24324f;color:#fff}.h2{padding:4px 12px}.lt .h2{background:#eef2f7}.dk .h2{background:#1c1c1c}
.tb{display:flex;gap:6px;padding:6px 8px;flex-wrap:nowrap;overflow:hidden}.tb span{padding:3px 6px;border:1px solid #888;border-radius:4px;white-space:nowrap;flex:none}.tb .on{background:#1d4f91;color:#fff}
table{border-collapse:collapse;width:100%}th{font-weight:600;padding:5px 4px}.lt th{background:#eef1ee;color:#555}.dk th{color:#9aa4b2;border-bottom:1px solid #333}
td{padding:7px 4px;text-align:center}.lt td{border-bottom:1px solid #e3e3e3}.dk td{border-bottom:1px solid #2a2a2a}td.nm{text-align:left}td.o{font-weight:700;text-align:right}
.lt td.o{color:#c21}.dk td.o{color:#ffd27a}td.f{opacity:.8}td.x{color:#d33}td.ck{color:#888}
.wk,.bx{display:inline-block;min-width:1.5em;line-height:1.5em;text-align:center;border-radius:3px}.cb i{font-style:normal;margin:0 3px;color:#999}
.lst .card{margin:5px 10px;border-radius:10px;padding:6px 10px}.lt .card{background:#f6f3ec}.dk .card{background:#1e1e1e}.l1{display:flex;gap:8px;align-items:center;font-weight:700}
.nb{display:inline-block;min-width:1.6em;height:1.6em;line-height:1.6em;border-radius:.8em;background:#333;color:#fff;text-align:center}.pp{margin-left:auto}
.l2{display:flex;gap:14px;margin-top:2px}.r2{padding:6px 12px;border-bottom:1px solid #8884}.jk{opacity:.7;font-weight:400}tr.rh td{font-weight:700;opacity:.7}
.two{display:flex;gap:40px;padding:8px 20px}.two>div{flex:1}
</style>'''


def layout(rnd):
    L = {'theme': rnd.choice(['lt', 'lt', 'dk']), 'dev': rnd.choice(['phone', 'phone', 'phone', 'pc', 'pad']), 'fs': rnd.choice([13, 14, 15, 16, 17]),
         'head': rnd.choice(['bar', 'two', 'jra', 'tabs', 'none']), 'longsurf': rnd.random() < 0.4, 'distcomma': rnd.random() < 0.3,
         'cols': rnd.choice(['A', 'A', 'B', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J']), 'sort': rnd.choice(['no', 'no', 'pop']), 'fuku': rnd.choice(['dash', 'sdash', 'wave', 'two', 'one', 'none']),
         'bai': rnd.random() < 0.2, 'comma': rnd.random() < 0.4, 'scrw': rnd.choice(['取消', '除外', '競走除外', '---', '****', '発走除外']), 'popf': rnd.choice(['num', 'num', 'paren', 'ban', 'nin']),
         'thead': rnd.random() < 0.85, 'combo': rnd.choice(['dash', 'sdash', 'arrow', 'gt', 'box', 'cells']), 'rankf': rnd.choice(['num', 'num', 'i', 'ban', 'none']),
         'rankr': False, 'trep': rnd.random() < 0.3, 'trows': rnd.choice([10, 12, 15, 20, 25, 30]), 'split': rnd.random() < 0.15, 'side': False}
    if L['cols'] == 'C': L['sort'] = 'pop'
    if L['cols'] == 'E' and L['dev'] == 'phone': L['fs'] = 12      # 列の 多い 出馬表は スマホでは 小さい 字（大きい 字では 1つの 行が 4段に 折り返す：実際の 画面には ない）
    if L['rankf'] == 'none' and rnd.random() < 0.5: L['rankr'] = True      # 順位は 右の「人気」の 列
    lab = {}
    for k in LAB:
        if k == 'no': lab[k] = rnd.choice(LAB[k])
        elif k == 'tan': lab[k] = rnd.choice(LAB[k])
        elif k == 'fuku': lab[k] = rnd.choice(LAB[k])
    L['lab'] = lab
    if L['dev'] == 'pad' and rnd.random() < 0.6: L['side'] = True      # 横向きの iPad：左に 単勝・右に 3連単
    L['blab'] = rnd.choice(['title', 'title', 'tabs', 'chips', 'none'])
    L['blab_t'] = rnd.choice(['title', 'title', 'tabs', 'chips', 'none'])
    L['tantitle'] = rnd.choice(['単勝・複勝オッズ', '単勝オッズ', '単複オッズ', '単勝/複勝'])
    L['trititle'] = rnd.choice(['3連単 人気順', '三連単オッズ', '3連単オッズ', '3連単'])
    L['t2col'] = L['dev'] != 'phone' and not L['side'] and rnd.random() < 0.35      # 3連単を 2列に（左 1〜n・右 n+1〜）：パソコン・iPad の 縦
    if L['t2col']: L['rankr'] = False; L['rankf'] = L['rankf'] if L['rankf'] != 'none' else 'num'      # 2列の 表には 左に 順位が 書いて ある
    L['upd'] = rnd.choice(['', '', f'{rnd.randint(10, 20)}:{rnd.randint(10, 59)}現在', '最終オッズ', f'オッズ更新 {rnd.randint(10, 20)}:{rnd.randint(10, 59)}'])
    rk = {'num': '人気', 'i': '順位', 'ban': '人気', 'none': ''}[L['rankf']]
    cmbh = ''.join(f'<th>{x}</th>' for x in ['1着', '2着', '3着']) if L['combo'] == 'cells' else f'<th>{rnd.choice(["組番", "組み合わせ", "馬番", "組合せ"])}</th>'
    L['tth'] = (f'<th>{rk}</th>' if L['rankf'] != 'none' else '') + cmbh + '<th>オッズ</th>' + ('<th>人気</th>' if L['rankr'] else '')
    return L


def pages(R, L, idx):
    """[(名前, html, (はば, 高さ, 倍))]：単勝の 画面・3連単の 画面（2まいに 分ける とき・横に ならべる とき）"""
    dev = L['dev']; fs = L['fs'] if dev != 'pc' else 12
    view = {'phone': (390, 844, 3), 'pc': (1100, 2381, 1170 / 1100), 'pad': (1180, 820, 2) if L['side'] else (820, 1180, 2)}[dev]
    sb = '<div class="sb"><span>12:34</span><span>▮▮▮ 5G ▭</span></div>' if dev != 'pc' else ''
    wrap = lambda inner: f'<div class="pg {L["theme"]}" style="width:{view[0]}px;height:{view[1]}px;font-size:{fs}px">{sb}{inner}</div>'
    hd = header(R, L)
    out = []
    if L['side']:
        out.append((f'fz_{idx}_a', wrap(hd + (f'<div class="h2">{L["upd"]}</div>' if L['upd'] else '') + f'<div class="two"><div><b>{L["tantitle"]}</b>{tan_page(R, L)}</div><div><b>{L["trititle"]}</b>{tri_page(R, L, 1, 15)}</div></div>'), view))
        return out
    bt, bh = betlab(L, 'tan'), betlab(L, 'tri')
    if L['upd']: bt += f'<div class="h2">{L["upd"]}</div>'; bh += f'<div class="h2">{L["upd"]}</div>'
    if L['split'] and R['n'] >= 12 and dev == 'phone':
        od = order(R, L); h = R['n'] // 2      # 画面の 並びで 2まいに 分ける（2行 重なる）
        out.append((f'fz_{idx}_a', wrap(hd + bt + tan_page(R, L, od[:h + 1])), view))
        out.append((f'fz_{idx}_b', wrap(tan_page(R, L, od[h - 1:])), view))
    else:
        out.append((f'fz_{idx}_a', wrap(hd + bt + tan_page(R, L)), view))
    if L['t2col']:
        hn = (L['trows'] + 1) // 2
        out.append((f'fz_{idx}_t', wrap(hd + bh + f'<div class="two"><div>{tri_page(R, L, 1, hn)}</div><div>{tri_page(R, L, hn + 1, L["trows"])}</div></div>'), view))
    else:
        out.append((f'fz_{idx}_t', wrap(hd + bh + tri_page(R, L)), view))
    return out[:3]


def expect(R, L, vno, vrk):
    """読めて ほしい 値：画面に 下まで 写って いる 行 だけ（写って いない 馬・順位は 読めなくて よい）。
    頭数：見出しが あれば 見出しの 頭数から 取消の 馬を 引いた 数（行が 写りきらない ときは 引かない 数でも よい）。見出しが なければ 表が ぜんぶ 写った とき だけ"""
    E = {'tan': {str(i): R['tan'][i] for i in R['tan'] if i in vno}}
    for k, s in ((1, 's1'), (5, 's5'), (10, 's10')):
        if k in vrk: E[s] = '%s/%g' % ('-'.join(map(str, R['tri'][k - 1][0])), R['tri'][k - 1][1])
    full = all(i in vno for i in range(1, R['n'] + 1))
    if has_head(L):
        E.update({'venue': R['venue'], 'r': R['r'], 'dist': R['dist'], 'baba': R['baba'], 'start': R['start']})
        E['n'] = R['n'] - len(R['scr'])
        if not full and R['scr']: E['n_any'] = [R['n'] - len(R['scr']), R['n']]
    elif full: E['n'] = R['n'] - len(R['scr'])
    E['full'] = full
    E['truth'] = {'tan': {str(i): R['tan'][i] for i in R['tan']}, **{s: '%s/%g' % ('-'.join(map(str, R['tri'][k - 1][0])), R['tri'][k - 1][1]) for k, s in ((1, 's1'), (5, 's5'), (10, 's10'))}}
    return E


LEAF_JS = '''() => {
  const out = []; const H = document.documentElement.scrollHeight, W = document.documentElement.scrollWidth;
  //   折り返した 字（1つの 字の かたまりが 2行 以上に なる）は 1字ずつの 位置で 行ごとに 分ける（行ごとに その 行の 字 だけ：文字認識と 同じ）
  const put = (t, l, tp, r, bt) => { t = t.trim(); if (t && r > l && bt > tp && r <= W + 1 && bt <= H + 1) out.push({ text: t, x: (l + scrollX) / W, y: (tp + scrollY) / H, w: (r - l) / W, h: (bt - tp) / H }); };
  const walk = n => { for (const c of n.childNodes) { if (c.nodeType === 3) { const raw = c.textContent; if (!raw.trim()) continue; const r = document.createRange(); r.selectNodeContents(c);
      const rects = [...r.getClientRects()].filter(b => b.width > 0 && b.height > 0);
      if (rects.length <= 1 && !/^\s|\s$/.test(raw)) { const b = rects[0]; if (b) put(raw, b.left, b.top, b.right, b.bottom); continue; }
      const gs = [];
      for (let i = 0; i < raw.length; i++) { const q = document.createRange(); q.setStart(c, i); q.setEnd(c, i + 1); const b = q.getBoundingClientRect(); if (!(b.width > 0 && b.height > 0) || /\s/.test(raw[i])) { if (gs.length) gs[gs.length - 1].s += raw[i]; continue; }
        const g = gs.find(g => Math.abs(g.t - b.top) < 0.5 * b.height); if (g) { g.s += raw[i]; g.l = Math.min(g.l, b.left); g.r = Math.max(g.r, b.right); g.b = Math.max(g.b, b.bottom); } else gs.push({ s: raw[i], l: b.left, t: b.top, r: b.right, b: b.bottom }); }
      gs.forEach(g => put(g.s, g.l, g.t, g.r, g.b)); } else walk(c); } };
  walk(document.body);
  //   見える 行（下まで 写って いる 行）：data-no＝単勝の 馬番・data-rk＝3連単の 順位
  const vis = { no: [], rk: [] }; const pg = document.querySelector('.pg').getBoundingClientRect();
  document.querySelectorAll('[data-no],[data-rk]').forEach(e => { const b = e.getBoundingClientRect(); if (b.top >= pg.top - 1 && b.bottom <= pg.bottom + 1 && b.height > 0) { if (e.dataset.no) vis.no.push(+e.dataset.no); else vis.rk.push(+e.dataset.rk); } });
  return { lines: out, W, H, vis };
}'''


def main():
    OUT = sys.argv[1]; N = int(sys.argv[2]); START = int(sys.argv[3]) if len(sys.argv) > 3 and sys.argv[3].isdigit() else 0
    JPG = '--jpg' in sys.argv
    os.makedirs(OUT, exist_ok=True)
    EXP = {}
    with sync_playwright() as p:
        b = p.chromium.launch(); pgs = {}
        for idx in range(START, START + N):
            rnd = random.Random(31700000 + idx)
            R = race(rnd); L = layout(rnd)
            imgs = []; vno = set(); vrk = set()
            for name, html, view in pages(R, L, idx):
                if view not in pgs: pgs[view] = b.new_context(viewport={'width': view[0], 'height': view[1]}, device_scale_factor=view[2], locale='ja-JP').new_page()
                pg = pgs[view]
                pg.set_content('<!doctype html><html lang="ja"><head><meta charset="utf-8">' + CSS + '</head><body>' + html + '</body></html>')
                d = pg.evaluate(LEAF_JS)
                vno |= set(d['vis']['no']); vrk |= set(d['vis']['rk']); del d['vis']
                json.dump(d, open(f'{OUT}/{name}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
                if JPG: pg.screenshot(path=f'{OUT}/{name}.jpg', type='jpeg', quality=85)
                imgs.append(name)
            feats = {k: L[k] for k in ('theme', 'dev', 'head', 'cols', 'sort', 'fuku', 'bai', 'comma', 'scrw', 'popf', 'thead', 'combo', 'rankf', 'rankr', 'trep', 'trows', 'split', 'side', 'blab', 'blab_t', 't2col', 'upd')}
            feats.update({'n': R['n'], 'scr': len(R['scr']), 'big': max(R['tan'].values()) >= 1000, 'lab_tan': L['lab'].get('tan'), 'lab_no': L['lab'].get('no')})
            EXP[str(idx)] = {'imgs': imgs, 'want': expect(R, L, vno, vrk), 'feats': feats}
        b.close()
    json.dump(EXP, open(f'{OUT}/fz_expect.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('cases', len(EXP))


if __name__ == '__main__':
    main()
