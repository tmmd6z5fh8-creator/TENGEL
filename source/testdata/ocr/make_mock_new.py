# 第4.317版：今までに ない 形の オッズ画面の 架空の 見本（まさちゃん 2026/12/20 08:32「じゃあ今までにないパターンで来ても読み取れるようにして！
#   いいアイディアがあれば導入して！アプリの構造を壊さないようにね！」）。make_mock_apps.py と 同じ しかけ（写真〈JPEG〉と 字の 位置〈DOM の 字・JSON〉）。
#   馬・騎手の 名前・レースは ぜんぶ 架空（まさちゃんの スクショは 使わない）。オッズは 本物と 同じ きまりで 作る：単勝は「1 ÷ 単勝」の 合計が 約 1.27
#   （払戻率 80%・0.1 で 切りすて）・3連単は 単勝の 強さから 計算した 当たりやすさ（ハーヴィル）の 順（払戻率 75%）。
#   u_dark_tan＝暗い 画面・英語の 見出し（No. Horse Win Place Pop.）・人気は かっこ「(3)」・取消の 行（佐賀 3R・14頭）
#   u_split_a／u_split_b／u_tri_b＝16頭の 単勝の 表が 2まいに 分かれた（9〜10番が 重なる）＋3連単の 人気順（門別 9R）
#   u_tri2a／u_tri2b＝3連単の 人気順が 2まいに 分かれた（1〜7位・6〜13位：門別 9R）
#   u_ipad＝横向きの iPad：左に 単勝の 表・右に 3連単の 人気順（名古屋 7R・12頭）
#   u_card／u_tri_cols＝馬ごとの カード（「単勝 2.4倍」）＋3連単の 1着・2着・3着が べつの 列（園田 5R・10頭）
#   python3 make_mock_new.py <出力フォルダ> [画面の 名前 …]  → <名前>.jpg・<名前>.json・u_expect.json（読めて ほしい 値）
import json, math, os, random, sys
from playwright.sync_api import sync_playwright
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
ONLY = sys.argv[2:]

KANA = ['ア', 'イ', 'カ', 'キ', 'サ', 'シ', 'タ', 'チ', 'ナ', 'ニ', 'ハ', 'ヒ', 'マ', 'ミ', 'ヤ', 'ラ', 'リ', 'ル', 'レ', 'ロ', 'ワ', 'ソ', 'ノ', 'ホ', 'モ', 'ユ', 'ヨ', 'セ', 'ケ', 'コ']
TAIL = ['テンゲル', 'ノカゼ', 'スター', 'ボシ', 'ルナ', 'ミライ', 'ハヤテ', 'ソラ', 'ノユメ', 'リボン', 'ダンサー', 'キング', 'ヒメ', 'ロード', 'マーチ', 'ウイング']


def names(n, seed):
    rnd = random.Random(seed); out, seen = [], set()
    while len(out) < n:
        nm = ''.join(rnd.choice(KANA) for _ in range(rnd.choice([2, 3]))) + rnd.choice(TAIL)
        if nm[:3] not in seen and len(nm) <= 9: seen.add(nm[:3]); out.append(nm)
    return out


def race(n, seed, scr=()):
    """単勝（払戻率 80%・切りすて）と 3連単の 人気順（ハーヴィル・払戻率 75%）"""
    rnd = random.Random(seed)
    s = {i: math.exp(rnd.gauss(0, 1.15)) for i in range(1, n + 1) if i not in scr}
    tot = sum(s.values()); p = {i: v / tot for i, v in s.items()}
    tan = {i: max(1.0, math.floor(0.8 / p[i] * 10) / 10) for i in p}
    fk = {i: (max(1.0, math.floor((tan[i] * 0.25 + 0.8) * 10) / 10), max(1.1, math.floor((tan[i] * 0.42 + 1.1) * 10) / 10)) for i in p}
    cs = []
    for a in p:
        for b in p:
            if b == a: continue
            for c in p:
                if c in (a, b): continue
                P = p[a] * p[b] / (1 - p[a]) * p[c] / (1 - p[a] - p[b]) * math.exp(rnd.gauss(0, 0.12))
                cs.append(((a, b, c), P))
    cs.sort(key=lambda x: -x[1])
    tri = []
    for cmb, P in cs[:30]:
        o = max(1.0, math.floor(0.75 / P * 10) / 10)
        tri.append((cmb, o))
    tri.sort(key=lambda x: x[1])
    pop = {i: k + 1 for k, i in enumerate(sorted(p, key=lambda i: tan[i]))}
    return tan, fk, tri, pop


f1 = lambda v: f'{v:.1f}'
EXP = {}
CSS = '''<style>*{box-sizing:border-box}body{margin:0;font-family:-apple-system,"Hiragino Sans","Noto Sans CJK JP",sans-serif;background:#fff;color:#111}
.ph{width:390px;height:844px;overflow:hidden;position:relative}.sb{display:flex;justify-content:space-between;align-items:center;height:47px;padding:0 30px 0 40px;font-weight:700;font-size:17px}
table{border-collapse:collapse;width:100%}
.dk{background:#121212;color:#e8e8e8}.dk .bar{background:#1f2a44;color:#fff;padding:10px 12px;font-size:15px;font-weight:700}.dk .tabs{display:flex;gap:18px;padding:10px 12px;font-size:14px;color:#9ab}
.dk .tabs b{color:#fff;border-bottom:2px solid #4fa3ff}.dk th{color:#9aa4b2;font-weight:600;font-size:12px;text-align:left;padding:6px 8px;border-bottom:1px solid #333}
.dk td{padding:9px 8px;font-size:15px;border-bottom:1px solid #262626}.dk td.o{color:#ffd27a;font-weight:700;text-align:right}.dk td.pl{color:#bbb;font-size:13px}.dk td.pp{color:#8fa;font-size:12px}
.dk td.no{font-weight:700;width:34px}.dk td.x{color:#f77;text-align:center}
.lt .ab{background:#0b7a3b;color:#fff;text-align:center;font-weight:700;font-size:17px;padding:11px}.lt .ri{padding:8px 12px;font-size:14px;background:#f3f6f4;border-bottom:1px solid #dde}
.lt th{background:#eef1ee;font-size:12px;color:#555;padding:5px 6px;text-align:center}.lt td{padding:8px 6px;font-size:15px;border-bottom:1px solid #e6e6e6;text-align:center}
.lt td.nm{text-align:left}.lt td.o{font-weight:700;color:#c21;text-align:right}.lt td.f{color:#555;font-size:13px}.lt .wk{display:inline-block;width:22px;height:22px;border:1px solid #999;font-size:13px;line-height:20px}
.lt .tb{position:absolute;bottom:0;left:0;right:0;height:84px;border-top:1px solid #ccc;display:flex;justify-content:space-around;padding-top:10px;font-size:11px;color:#666;background:#fafafa}
.lt td.rk{font-weight:700;width:36px}.lt td.cb{font-size:16px;letter-spacing:1px}
.pad{width:1180px;height:820px;overflow:hidden;background:#fff}.pad .top{background:#173a6b;color:#fff;font-size:18px;font-weight:700;padding:12px 18px}
.pad .cols{display:flex;gap:60px;padding:12px 24px}.pad .col{flex:1}.pad h3{margin:6px 0 8px;font-size:16px;color:#173a6b}
.pad th{font-size:13px;color:#555;border-bottom:2px solid #173a6b;padding:5px 6px;text-align:center}.pad td{font-size:15px;padding:6px 6px;border-bottom:1px solid #e4e4e4;text-align:center}
.pad td.nm{text-align:left}.pad td.o{text-align:right;font-weight:700}
.cd{background:#f4f1ea}.cd .hd{background:#7a2d2d;color:#fff;padding:10px 12px;font-size:15px;font-weight:700}.cd .card{margin:5px 10px;background:#fff;border-radius:10px;padding:6px 10px;box-shadow:0 1px 2px #0002}
.cd .l1{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:700}.cd .nb{display:inline-block;min-width:24px;height:24px;border-radius:12px;background:#333;color:#fff;text-align:center;line-height:24px;font-size:14px}
.cd .pp{margin-left:auto;font-size:12px;color:#7a2d2d}.cd .l2{display:flex;gap:16px;font-size:13px;color:#444;margin-top:2px}.cd .l2 b{color:#111;font-size:15px}
.tc th{background:#7a2d2d;color:#fff;font-size:12px;padding:6px;text-align:center}.tc td{padding:9px 6px;font-size:15px;text-align:center;border-bottom:1px solid #ddd;background:#fff}.tc td.o{text-align:right;font-weight:700}
</style>'''
SB = lambda t: f'<div class="sb"><span>{t}</span><span>▮▮▮ 5G ▭</span></div>'

# ---- 佐賀 3R：暗い 画面・英語の 見出し・取消 ----
A_N, A_SCR = 14, (9,)
A_TAN, A_FK, A_TRI, A_POP = race(A_N, 31703, A_SCR)
A_NM = names(A_N, 3)


def page_dark():
    rows = ''
    for i in range(1, A_N + 1):
        if i in A_SCR: rows += f'<tr><td class="no">{i}</td><td>{A_NM[i - 1]}</td><td class="x" colspan="3">取消</td></tr>'
        else: rows += f'<tr><td class="no">{i}</td><td>{A_NM[i - 1]}</td><td class="o">{f1(A_TAN[i])}</td><td class="pl">{f1(A_FK[i][0])}-{f1(A_FK[i][1])}</td><td class="pp">({A_POP[i]})</td></tr>'
    return (f'<div class="ph dk">{SB("12:31")}<div class="bar">佐賀 3R　C2-14組　ダ1300m　稍重　14頭　12:40発走</div>'
            '<div class="tabs"><b>Win/Place</b><span>Exacta</span><span>Trifecta</span></div>'
            f'<table><tr><th>No.</th><th>Horse</th><th style="text-align:right">Win</th><th>Place</th><th>Pop.</th></tr>{rows}</table></div>')


EXP['dark'] = {'imgs': ['u_dark_tan'], 'venue': '佐賀', 'r': 3, 'dist': 1300, 'baba': '稍重', 'n': A_N - len(A_SCR), 'start': '12:40',
               'tan': {str(i): A_TAN[i] for i in sorted(A_TAN)}}

# ---- 門別 9R：16頭（単勝が 2まい）・3連単 ----
B_N = 16
B_TAN, B_FK, B_TRI, B_POP = race(B_N, 31709)
B_NM = names(B_N, 9)
WAKU16 = {1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3, 7: 4, 8: 4, 9: 5, 10: 5, 11: 6, 12: 6, 13: 7, 14: 7, 15: 8, 16: 8}
WC = {1: '#fff;color:#111', 2: '#333;color:#fff', 3: '#e04848;color:#fff', 4: '#3c7de0;color:#fff', 5: '#f6c93b;color:#111', 6: '#3d9a58;color:#fff', 7: '#f39a2b;color:#111', 8: '#f2a0c0;color:#111'}
B_INFO = '<div class="ri">門別 9R　ダ1200m　良　16頭　19:50発走</div>'
TB = '<div class="tb"><span>ホーム</span><span>オッズ</span><span>投票</span><span>結果</span><span>メニュー</span></div>'


def b_rows(nos):
    return ''.join(f'<tr><td><span class="wk" style="background:{WC[WAKU16[i]]}">{WAKU16[i]}</span></td><td>{i}</td><td class="nm">{B_NM[i - 1]}</td>'
                   f'<td class="o">{f1(B_TAN[i])}</td><td class="f">{f1(B_FK[i][0])}-{f1(B_FK[i][1])}</td></tr>' for i in nos)


def page_split_a():
    return (f'<div class="ph lt">{SB("19:41")}<div class="ab">単勝・複勝オッズ</div>{B_INFO}'
            f'<table><tr><th>枠</th><th>馬番</th><th>馬名</th><th style="text-align:right">単勝</th><th>複勝</th></tr>{b_rows(range(1, 11))}</table>{TB}</div>')


def page_split_b():
    return (f'<div class="ph lt">{SB("19:41")}<div class="ab">単勝・複勝オッズ</div>'
            f'<table>{b_rows(range(9, 17))}</table><div style="padding:14px;text-align:center;color:#999;font-size:12px">オッズは 19:40 現在</div>{TB}</div>')


def tri_rows(tri, a, b, arrow='→'):
    return ''.join(f'<tr><td class="rk">{k}</td><td class="cb">{arrow.join(map(str, tri[k - 1][0]))}</td><td class="o">{f1(tri[k - 1][1])}</td></tr>' for k in range(a, b + 1))


def page_tri_b():
    return (f'<div class="ph lt">{SB("19:42")}<div class="ab">3連単 人気順</div>{B_INFO}'
            f'<table><tr><th>人気</th><th>組番</th><th style="text-align:right">オッズ</th></tr>{tri_rows(B_TRI, 1, 12)}</table>{TB}</div>')


def page_tri2a():
    return (f'<div class="ph lt">{SB("19:43")}<div class="ab">3連単 人気順</div>{B_INFO}'
            f'<table><tr><th>人気</th><th>組番</th><th style="text-align:right">オッズ</th></tr>{tri_rows(B_TRI, 1, 7)}</table>'
            '<div style="height:200px"></div>' + TB + '</div>')


def page_tri2b():
    return (f'<div class="ph lt">{SB("19:43")}<div class="ab">3連単 人気順</div>'
            f'<table>{tri_rows(B_TRI, 6, 13)}</table>{TB}</div>')


T = lambda x: f'{"-".join(map(str, x[0]))}/{x[1]:g}'
EXP['split'] = {'imgs': ['u_split_a', 'u_split_b', 'u_tri_b'], 'venue': '門別', 'r': 9, 'dist': 1200, 'baba': '良', 'n': B_N, 'start': '19:50',
                'tan': {str(i): B_TAN[i] for i in sorted(B_TAN)}, 's1': T(B_TRI[0]), 's5': T(B_TRI[4]), 's10': T(B_TRI[9])}
EXP['tri2'] = {'imgs': ['u_tri2a', 'u_tri2b'], 'venue': '門別', 'r': 9, 'dist': 1200, 'baba': '良', 'n': B_N, 'start': '19:50', 'tan': None,
               's1': T(B_TRI[0]), 's5': T(B_TRI[4]), 's10': T(B_TRI[9])}

# ---- 名古屋 7R：横向きの iPad（左 単勝・右 3連単）----
C_N = 12
C_TAN, C_FK, C_TRI, C_POP = race(C_N, 31707)
C_NM = names(C_N, 7)


def page_ipad():
    left = ''.join(f'<tr><td>{i}</td><td class="nm">{C_NM[i - 1]}</td><td class="o">{f1(C_TAN[i])}</td><td>{C_POP[i]}</td></tr>' for i in range(1, C_N + 1))
    right = ''.join(f'<tr><td>{k}</td><td>{"-".join(map(str, C_TRI[k - 1][0]))}</td><td class="o">{f1(C_TRI[k - 1][1])}</td></tr>' for k in range(1, 16))
    return (f'<div class="pad"><div class="top">名古屋 7R　C14組　ダ1500m　良　12頭　15:05発走</div><div class="cols">'
            f'<div class="col"><h3>単勝オッズ</h3><table><tr><th>馬番</th><th>馬名</th><th style="text-align:right">単勝</th><th>人気</th></tr>{left}</table></div>'
            f'<div class="col"><h3>3連単 人気順</h3><table><tr><th>順位</th><th>組番</th><th style="text-align:right">オッズ</th></tr>{right}</table></div></div></div>')


EXP['ipad'] = {'imgs': ['u_ipad'], 'venue': '名古屋', 'r': 7, 'dist': 1500, 'baba': '良', 'n': C_N, 'start': '15:05',
               'tan': {str(i): C_TAN[i] for i in sorted(C_TAN)}, 's1': T(C_TRI[0]), 's5': T(C_TRI[4]), 's10': T(C_TRI[9])}

# ---- 園田 5R：馬ごとの カード・3連単の 着順が べつの 列 ----
D_N = 10
D_TAN, D_FK, D_TRI, D_POP = race(D_N, 31705)
D_NM = names(D_N, 5)


def page_card():
    cards = ''.join(f'<div class="card"><div class="l1"><span class="nb">{i}</span>{D_NM[i - 1]}<span class="pp">{D_POP[i]}番人気</span></div>'
                    f'<div class="l2"><span>単勝 <b>{f1(D_TAN[i])}</b>倍</span><span>複勝 {f1(D_FK[i][0])}〜{f1(D_FK[i][1])}倍</span></div></div>' for i in range(1, D_N + 1))
    return f'<div class="ph cd">{SB("14:12")}<div class="hd">園田 5R　ダ1400m　重　10頭　14:20発走</div>{cards}</div>'


def page_tri_cols():
    rows = ''.join(f'<tr><td>{k}</td><td>{D_TRI[k - 1][0][0]}</td><td>{D_TRI[k - 1][0][1]}</td><td>{D_TRI[k - 1][0][2]}</td><td class="o">{f1(D_TRI[k - 1][1])}倍</td></tr>' for k in range(1, 13))
    return (f'<div class="ph cd tc">{SB("14:13")}<div class="hd">園田 5R　3連単　人気順</div>'
            f'<table><tr><th>人気</th><th>1着</th><th>2着</th><th>3着</th><th>オッズ</th></tr>{rows}</table></div>')


EXP['card'] = {'imgs': ['u_card', 'u_tri_cols'], 'venue': '園田', 'r': 5, 'dist': 1400, 'baba': '重', 'n': D_N, 'start': '14:20',
               'tan': {str(i): D_TAN[i] for i in sorted(D_TAN)}, 's1': T(D_TRI[0]), 's5': T(D_TRI[4]), 's10': T(D_TRI[9])}

PAGES = {'u_dark_tan': page_dark(), 'u_split_a': page_split_a(), 'u_split_b': page_split_b(), 'u_tri_b': page_tri_b(), 'u_tri2a': page_tri2a(), 'u_tri2b': page_tri2b(),
         'u_ipad': page_ipad(), 'u_card': page_card(), 'u_tri_cols': page_tri_cols()}
VIEW = {'u_ipad': (1180, 820, 2)}
LEAF_JS = '''() => {
  const out = []; const H = document.documentElement.scrollHeight, W = document.documentElement.scrollWidth;
  const walk = n => { for (const c of n.childNodes) { if (c.nodeType === 3) { const t = c.textContent.trim(); if (!t) continue; const r = document.createRange(); r.selectNodeContents(c);
      for (const b of r.getClientRects()) { if (b.width > 0 && b.height > 0 && b.right <= W + 1 && b.bottom <= H + 1) out.push({ text: t, x: (b.left + scrollX) / W, y: (b.top + scrollY) / H, w: b.width / W, h: b.height / H }); } } else walk(c); } };
  walk(document.body); return { lines: out, W, H };
}'''
with sync_playwright() as p:
    b = p.chromium.launch(); pgs = {}
    for name, body in PAGES.items():
        if ONLY and name not in ONLY: continue
        vw, vh, sc = VIEW.get(name, (390, 844, 3))
        if (vw, vh, sc) not in pgs: pgs[(vw, vh, sc)] = b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=sc, locale='ja-JP').new_page()
        pg = pgs[(vw, vh, sc)]
        pg.set_content('<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">' + CSS + '</head><body>' + body + '</body></html>')
        pg.wait_for_timeout(300)
        d = pg.evaluate(LEAF_JS)
        json.dump(d, open(f'{OUT}/{name}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
        pg.screenshot(path=f'{OUT}/{name}.jpg', full_page=False, type='jpeg', quality=85)
        print(name, len(d['lines']), d['W'], d['H'], os.path.getsize(f'{OUT}/{name}.jpg') // 1024, 'KB')
    b.close()
json.dump(EXP, open(f'{OUT}/u_expect.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for k, v in EXP.items():
    tan = v.get('tan')
    print(k, v['imgs'], 'Σ', round(sum(1 / x for x in tan.values()), 3) if tan else '-', v.get('s1'), v.get('s5'), v.get('s10'))
