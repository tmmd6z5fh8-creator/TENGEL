# 第4.291版の テスト（まさちゃん 2026/12/15）
#   ① 16:36・17:17 思い出フィギュア ① ロイヤルポニー：茶色い 子の 紐は 赤・白い 子の 紐は 青・線の ガタガタ・塗るところは塗る（kisekae/fig/fig_pony.py の p291）
#   ② 17:07 バトルコイン増幅チケット：行く 直前に 使うか 聞く・使うと 1枚 へる・勝てば 増幅・負けたら 増幅なし（画面は test_v290.py・test_v280.py）
#   ③ 17:30 テンゲルの 仕組みが 分かる 表記（比の 式・層の 決まり方・C層の 帯・旧本線・見直し基準・STEP）を App Store版の 画面と 説明書から 消す・説明の ずれ
#   ④ 17:32 枠複・枠単：枠は 枠順を 決めた ときの 頭数（馬番の 一番 大きい 数）・取消の 返還（JRA の 例1〜3）・8頭以下の 一言
#   ⑤ 17:45 ウルトラパックの 説明の 絵文字・ポイントの 札の「ポイントを買う／サブスク／詳しく」で その 項目へ・折り紙の牧場（farm）の 上の 帯の 札
#   python3 test_v291.py [code]   （code＝コードの 確かめ だけ）
import json, os, random, re, shutil, subprocess, sys, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, W)
ONLY = sys.argv[1] if len(sys.argv) > 1 else ''
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


def nocom(s):
    return re.sub(r'^\s*//.*$', '', s, flags=re.M)


SRC = open('src.html', encoding='utf-8').read()
PU = open('points_ui.js', encoding='utf-8').read()
MANA = open('manual/content_app.html', encoding='utf-8').read()
AT = open('app_target.py', encoding='utf-8').read()
BM = open('manual/build_manual.py', encoding='utf-8').read()
BK = open('kisekae/build_kisekae.py', encoding='utf-8').read()
RS = open('reserve.js', encoding='utf-8').read()

# ---------- ① フィギュア ----------
print('■ ① 思い出フィギュア ① の 紐・口・耳（手元の 絵が ある とき だけ）')
FJ = os.path.join('ios', 'fig_assets', 'fg1.json')
if os.path.isfile(FJ):
    m = json.load(open(FJ, encoding='utf-8')); p = m.get('p291') or {}
    br, wh = p.get('brown') or {}, p.get('white') or {}
    rb, rw = br.get('ref') or [0, 0, 0], wh.get('ref') or [0, 0, 0]
    check(p.get('v') == 1 and p.get('vn', 0) > 0, f'p291（第4.291版の 直し）が ある・胸の すじの 頂点の 法線を 直した（{p.get("vn")}）')
    check(rb[0] > 150 and rb[0] > 4 * max(rb[1], rb[2]), f'茶色い 子の 紐の 色は 赤（{rb}）')
    check(rw[2] > 110 and rw[2] > 1.8 * max(rw[0], rw[1]), f'白い 子の 紐の 色は 青（{rw}）')
    check(br.get('cord', 0) > 0 and br.get('band', 0) > 0 and wh.get('cord', 0) > 0 and wh.get('band', 0) > 0, f'紐（ひも・首の 帯）を 塗った（茶 {br.get("cord")}・{br.get("band")}／白 {wh.get("cord")}・{wh.get("band")}）')
    check(br.get('nsm', 0) > 0 and wh.get('nsm', 0) > 0, 'のどの 角ばった 影（法線の 絵）を ならした')
else:
    print('  ※ ios/fig_assets が ないので とばす（CI）')
FP = open('kisekae/fig/fig_pony.py', encoding='utf-8').read()
check("MUZ = {'brown'" in FP and 'EARS = {' in FP and 'SPECK_N = ' in FP and 'def strings(' in FP and 'def vn_fix(' in FP and "m0['p291'] = dict(" in FP,
      'fig_pony.py：口の まわり・耳の 中を 守る・小さい 点・紐（strings）・胸の すじ（vn_fix）・p291')

# ---------- ② 増幅チケット ----------
print('■ ② バトルコイン増幅チケット（コード）')
CB = open('cb/cb_app.js', encoding='utf-8').read()
check("const ctUse = x => ((x === 5 || x === 2) && window.TengelCTix && window.TengelCTix.count(x) > 0 && window.TengelCTix.use(x) ? x : 0);" in CB, '使うと 決めた ときに 1枚 へる（ctUse）')
check("const ctUsed = cpu && match && (match.mult === 5 || match.mult === 2) ? match.mult : 0;" in CB and "if (res === 'win' && ctUsed && coin + cb > 0)" in CB, 'コンピュータ：勝った ときだけ 増幅')
check('function ctAskQ(lv, retry)' in CB and 'function qRetry(ct)' in CB and "ctAskQ(qRun.lv, true)" in CB, '決戦調査：もう一度挑戦でも また 聞く')
check('使ったよ・負けたので増幅はなし' in CB and "（使ったよ・${x.res === 'lose' ? '負け' : '同点'}なので増幅はなし）" in CB, '負けた ときの 知らせ（使ったよ・増幅はなし）')

# ---------- ③ 仕組みの 表記 ----------
print('■ ③ App Store版の 画面：仕組みが 分かる 表記を 出さない（コード）')
s = nocom(SRC)
check("const OLDC = !NATIVE_APP;" in s and "if (OLDC) h += recoveryCard(all) + reviewCard(all);" in s and "if (OLDC) h += `<div class=\"card\"><h2>② C層の比区分" in s,
      '実測：② C層の比区分・⑦ 本線と旧本線・見直し基準 は App Store版に 出さない')
check("window.TengelReview = () => (NATIVE_APP ? ''" in s and "(window.__NATIVE ? '' : '<div class=\"card\"><h2>見直し基準の進み具合</h2>" in PU,
      'ミッションの 窓の 見直し基準も 出さない')
check("const STN = NATIVE_APP ? '①〜⑤' : '①〜⑦';" in s and '${OLDC ? \'④\' : \'②\'} 区分ごとのレース判定' in s and "${NATIVE_APP ? '④' : '⑤'} 方向ペア分布" in s,
      '実測の 番号：App Store版は ①〜⑤（つめる）')
vr = re.search(r'<div class="vratio">[^\n]*</div>', s).group(0)
check('÷' not in vr and '3連単1位' not in vr and '比 <b>${c.hi.toFixed(1)}</b>' in vr, '判定の カード：比の 式（3連単1位 ÷ 単勝1位）を 出さない（比の 数は そのまま）')
check("NATIVE_APP ? buildTextApp(J) : buildText(J)" in s and 'function buildTextApp(J)' in s and 'window.__judgeTextApp' in s, '全文コピー：App Store版は STEP1〜3・T1・層・入口・旧本線を 外した 文')
check("NATIVE_APP ? '暫定' : '暫定・同一ゾーン例外'" in s and "NATIVE_APP ? 'この区分は3着を見送り'" in s, '「同一ゾーン例外」・見送りの わけ（序盤R）を 出さない')
zk = s[s.index('const ZK = ['):s.index('];', s.index('const ZK = ['))]
check(not re.search(r'比|頭|1〜3R|序盤|フィルター', zk), f'買い目編集の 区分の 名前と 説明に 条件（比・頭数・R・フィルター）が ない')
check('A層→人気、B層→中穴・人気' not in s and '推奨</b>はテンゲルの判定の推奨ゾーン（1着側）だよ。' in s, '単勝5連勝の 推奨の 一言に 層ごとの 対応を 書かない')
check('見直し基準は、判定して着順を入れて' not in PU, 'ミッションの 窓の 下の 一言から 見直し基準を 外す')
print('■ ③ App Store版の 説明書')
secs = {k: v for k, v in zip(re.findall(r'<!--@([a-z0-9]+)-->', MANA), re.split(r'<!--@[a-z0-9]+-->', MANA)[1:])}
check(all(k in secs for k in ('result', 'stats', 'zones')) and 'glossary' not in secs, '判定の 見方・実測・買い目編集・用語集を アプリの 中身で 書いた')  # 第4.295版（まさちゃん 12/16 01:46「説明書 用語集、いらない 着せ替え、いらない ポイント、いらない」）：その 項目は もう ない
BAD = ['÷', '62.4', '比12', '比16', '比10', '9頭以上', '14頭以上', '1〜3R', '序盤', 'フィルター', '旧本線', '見直し', '比20', 'STEP', '①〜⑦', '決まり方', '55%', '40倍', '同一ゾーン例外', '比区分', '第12', '第13']
bad = [(w, k) for k in secs for w in BAD if w in secs[k] and not (w == '決まり方' and k != 'glossary')]
check(not bad, f'説明書（アプリ）に 仕組みの 言葉が ない（{bad[:6]}）')
check('<th>区分</th><th>馬単（1着→2着）</th><th>3着</th>' not in secs['result'] and '旧本線' not in secs['result'] and secs['result'].count('<li><div><b>') == 11,
      '判定の 見方：区分ごとの 推奨ゾーンの 表・旧本線 の 説明を 出さない（写真の 番号 7＋4）')
check("('良・稍重・重・不良。<b>「重」だとA層</b>になるよ', '良・稍重・重・不良（判定に使うよ）', 1)" in AT and "('1位オッズは必ず入れる（層を決める「比」に使う）。', '1位オッズは必ず入れる（判定に使う）。', 1)" in AT,
      '入力の 項目（Web版と 同じ 中身）の 層の 決まり（重 → A層・比）を 言いかえる')
check("'stats': {'d': '自分の収支と、実測①〜⑤'" in BM and "'glossary': {'d': '層・比・ゾーン・参考判定…'}" in BM and "'result_a2': [('.numbers', .14), ('.vfoot', .045), ('#copyAll',), ('.rankbox', .06)]," in BM,
      '説明書の もくじ（実測①〜⑤・用語集）・判定の 写真の 番号（旧本線 なし）')
check('実測①〜⑦' not in MANA and '見直し基準' not in MANA and 'A層→人気、B層→中穴・人気' not in MANA, '説明書（アプリ）の ほかの 項目も ①〜⑤・見直し基準 なし・層ごとの 推奨 なし')

# ---------- ④ 枠複・枠単 ----------
print('■ ④ 枠複・枠単の 決まり（reserve.js）')
node = r"""
const R = require('./reserve.js'); const J = JSON.stringify; const out = {};
out.w17 = [14, 15, 17].map(h => R.waku(h, 17)); out.w18 = [12, 13, 15, 16, 18].map(h => R.waku(h, 18)); out.w9 = [7, 8, 9].map(h => R.waku(h, 9)); out.w8 = [1, 5, 8].map(h => R.waku(h, 8));
let r = R.judge({ '枠複': [[1, 2], [3, 7], [7, 7], [8, 8]], '枠単': [[2, 1], [7, 7]], '馬連': [[2, 3]] }, { p: [[3], [7], [1]], cancel: [2, 8] }, 10, 10);
out.ex12 = [r.per['枠複'].refund, r.per['枠複'].hit, r.per['枠単'].refund, r.per['馬連'].refund];
r = R.judge({ '枠複': [[8, 8], [1, 8]] }, { p: [[17], [18], [1]], cancel: [16] }, 18, 18); out.ex3 = [r.per['枠複'].refund, r.per['枠複'].hit];
r = R.judge({ '枠複': [[1, 2]] }, { p: [[2], [3], [4]], cancel: [5] }, 15, 16); out.wn = r.per['枠複'].state;
r = R.judge({ '枠複': [[1, 2]] }, { p: [[2], [3], [4]] }, 15); out.old = r.per['枠複'].state;
r = R.judge({ '枠複': [[2, 3]] }, { p: [[3], [5], [1]], cancel: [], abandoned: true }, 12, 12); out.ab = r.per['枠複'].state;
const b = R.build([{ a: [1, 2], b: [2, 3] }], ['枠複', '枠単'], 16); out.build = [b['枠複'], b['枠単']];
console.log(J(out));
"""
o = json.loads(subprocess.run(['node', '-e', node], capture_output=True, text=True, check=True).stdout)
check(o['w17'] == [7, 8, 8] and o['w18'] == [6, 7, 7, 8, 8] and o['w9'] == [7, 8, 8] and o['w8'] == [1, 5, 8], f'枠の 決まり（8頭以下＝馬番・9頭は 8枠に 2頭・17頭は 8枠・18頭は 7・8枠に 3頭）（{o["w17"]}・{o["w18"]}・{o["w9"]}）')
check(o['ex12'] == [[[1, 2], [7, 7]], [[3, 7]], [[2, 1], [7, 7]], [[2, 3]]], f'取消：例1（その 枠に 走る 馬が いない → その 枠の 組は 返還）・例2（1頭 残る → ゾロ目 だけ 返還）（{o["ex12"]}）')
check(o['ex3'] == [[], [[8, 8]]], f'取消：例3（2頭 残る → 返還 なし）（{o["ex3"]}）')
check(o['wn'] == '的中' and o['old'] == '不的中', '枠は 枠順の 頭数（wn＝16）で 見る・wn の ない 古い 予約は 前と 同じ（出走頭数）')
check(o['ab'] == '返還', '中止は 返還（前と 同じ）')
check(o['build'] == [[[1, 1], [1, 2]], [[1, 1], [1, 2]]], f'組：16頭で 1・2番（1枠）→ 2・3番（1枠・2枠）＝ 枠複 1-1・1-2／枠単 1→1・1→2（同じ 馬は 組に しない）（{o["build"]}）')
check('function wakuAlive(N, cancel)' in RS and 'function judge(bets, result, n, wn)' in RS, 'reserve.js：枠の 走る 馬の 数・judge の wn')
check("const n = J.maxNo || +J.x.n, wf = nos =>" in s and "[l.ty], J.maxNo || +J.x.n)[l.ty]" in s and "const R = Reserve(), n = J.maxNo || +J.x.n, bets = {}" in s and "legs: built.legs, wn: built.wn };" in s,
      '判定の 枠・買い目の 組・予約：枠は 馬番の 一番 大きい 数（予約に wn を 残す）')
check(s.count('rsvWN(b))') == 5 and "J.maxNo = Math.max(+f.n || 0, +f.extra || 0, ...f.rows.map(r => r.no));" in s, '結果の 判定は 5か所とも 予約の wn で（足した 空の 行も 数える）')
check("const WAKU8 = '8頭以下のレースは、枠複・枠単が発売されないことがあるよ（枠番＝馬番）';" in s and 'rlw8' in s, '8頭以下の 一言（判定の 枠・買い目の 行）')
check('<b>枠複・枠単の取消・除外</b>' in MANA and '枠は、枠順が決まったときの頭数（一番大きい馬番）で決まる' in MANA, '説明書：枠の 頭数・取消の 返還')

# ---------- ⑤ 絵文字・スクロール・牧場 ----------
print('■ ⑤ ウルトラパックの 絵文字・ポイントの 札・牧場（コード）')
uh = nocom(PU[PU.index('function ultraHtml()'):PU.index('function packsHtml()')])
us = nocom(PU[PU.index('function ultraSheet(from)'):PU.index('let ulBusy = null;')])
check(not re.search('[🎁🎯🃏🖼]', uh) and not re.search('[🎁🎯🃏🖼]', us), 'ウルトラパックの 札と 購入画面の 説明に 絵文字（🎁🎯🃏🖼）が ない')
check('<div class="ptshow" id="ptShow" data-v="${ui.show}">' in PU and 'function ptShowGo()' in PU and "if (ui.show) ptShowGo();" in PU and "const hd = $('header.top'), off = hd ? Math.max(0, Math.round(hd.getBoundingClientRect().bottom)) : 0;" in PU,
      'ポイントの 札：押した 項目（ポイントを買う・サブスク・詳しく）へ 動く')
check("APP_EXTRA = {" in BK and "'farm': (" in BK and 'R #rvBtn,R #rsBtn,R #kiseBtn .kisel{background:#FFFDF5' in BK, '牧場（おりがみ）：上の 帯の 札と 閉じる を クリーム色の 面に')

if ONLY == 'code':
    print('結果：', 'OK' if not fails else f'NG {len(fails)}')
    for f in fails: print('  ❌', f)
    sys.exit(1 if fails else 0)

# ---------- 画面（App Store版 を にせの アプリで）----------
from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v291'); PORT = 8891; APP = f'http://localhost:{PORT}/APP/'
SHOT = os.environ.get('SHOT')
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read()
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = open(os.path.join(W, 'test_cb.py'), encoding='utf8').read().split('FAKE = """')[1].split('"""')[0]


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        if pg.locator('#gateGo').count():
            if not g.evaluate("e => e.classList.contains('fade')"):
                try: pg.locator('#gateGo').click(timeout=3000)
                except Exception: pass
        else:
            try: g.click(timeout=500)
            except Exception: pass
        pg.wait_for_timeout(150)


def rows(nos, odds):
    return [{"no": n, "tan": str(t), "fuku": ""} for n, t in zip(nos, odds)]


def form(r, dist, n, baba, nos, odds, s1, s5, s10):
    return {"id": None, "venue": '', "date": '2026-11-14', "r": str(r), "dist": str(dist), "surface": "ダ", "baba": baba, "n": str(n), "tan1": "",
            "s1": str(s1), "s1combo": '', "s5": str(s5), "s5combo": "", "s10": str(s10), "s10combo": "", "rows": rows(nos, odds), "rname": "", "start": ''}


def tab(pg, name):
    pg.evaluate("() => { try { document.activeElement && document.activeElement.blur && document.activeElement.blur(); window.TengelNumpad && TengelNumpad.hide(); } catch (e) {} }")
    pg.click(f'.tabbar button[data-tab={name}]'); pg.wait_for_timeout(700)


def load_form(pg, f):
    pg.evaluate("(f) => localStorage.setItem('tengel.form', f)", json.dumps(f, ensure_ascii=False))
    pg.reload(); pg.wait_for_timeout(1800); gate(pg); pg.wait_for_timeout(700)


ODD12 = [2.1, 3.4, 5.2, 7.8, 9.5, 12.4, 16.8, 22.5, 31.0, 45.6, 58.3, 82.1]
FA = form(9, 1400, 12, '良', list(range(1, 13)), ODD12, 18.5, 42.6, 78.9)                      # A層（比 8.8）
FC1 = form(8, 1600, 12, '良', list(range(1, 13)), [3.0] + ODD12[1:], 70.0, 140.0, 260.0)         # C層②（第4.326版の 名前・前は C層・第1段階：比 23.3・12頭）：中穴→中穴（暫定）
FC0 = form(2, 1200, 12, '良', list(range(1, 13)), [3.0] + ODD12[1:], 70.0, 140.0, 260.0)         # C層①（前は C層・非該当：2R）：3着は 見送り
F8 = form(5, 1200, 8, '良', list(range(1, 9)), ODD12[:8], 12.0, 30.0, 60.0)                      # 8頭
CARD = "() => { const r = document.querySelector('#result'); return { t: r ? r.innerText : '', vr: (r.querySelector('.vratio') || {}).innerText || '', old: !!r.querySelector('.oldline'), prov: [...r.querySelectorAll('.prov')].map(e => e.textContent) }; }"
MECH = ['÷', '62.4', '旧本線', '観測メモ', '比区分', '本来の帯', '序盤R', '大穴フィルター', '同一ゾーン例外', 'STEP', '第12', '見直し基準', '比20']
rnd = random.Random(20261215); MINE = []
for i in range(40):
    d = f'2026-09-{(i // 4) + 2:02d}'; r, n = i % 4 * 3 + 1 + (i // 4) % 3, rnd.choice([10, 11, 12, 12, 13, 14])
    tan1 = round(rnd.uniform(1.4, 4.6), 1); s1 = round(tan1 * rnd.uniform(5, 30), 1); ws = [max(1, n - k) ** 2.2 for k in range(n)]; picks = []
    while len(picks) < 3:
        x = rnd.choices(range(1, n + 1), weights=ws)[0]
        if x not in picks: picks.append(x)
    MINE.append({'id': d.replace('-', '') + f'-m2-{r:02d}', 'date': d, 'venue': '', 'r': r, 'baba': rnd.choice(['良', '良', '稍重', '重']), 'dist': rnd.choice([1200, 1400, 1600]),
                 'surface': 'ダ', 'n': n, 'tan1': tan1, 's1': s1, 's5': round(s1 * 2.4, 1), 's10': round(s1 * 4.1, 1), 'p1': picks[0], 'p2': picks[1], 'p3': picks[2],
                 'umatanPay': None, 'sanrenPay': None, 'note': '', 'cnt': 1})
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2 if SHOT else 1, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True)
        ctx.add_init_script(FAKE); ctx.expose_binding('__saveBackup', lambda s_, t: None); ctx.expose_binding('__marker', lambda s_, q: {'ok': True, 'has': False, 'value': None})
        ctx.route('**/__native/autobackup.json', lambda route: route.fulfill(status=404, body='not found'))
        pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(2500)

        print('■ ③ 判定の カード（A層）と 全文コピー')
        load_form(pg, FA); c = pg.evaluate(CARD)
        check(c['vr'].startswith('比 8.8') and '÷' not in c['vr'] and '3連単1位' not in c['vr'], f'比の 数だけ（式なし）：「{c["vr"]}」')
        check(not c['old'] and not [w for w in MECH if w in c['t']], f'カードに 仕組みの 言葉が ない（{[w for w in MECH if w in c["t"]]}）')
        tx = pg.evaluate("() => window.__judgeTextApp ? window.__judgeTextApp() : ''")
        badt = [w for w in MECH + ['■STEP', '超大穴帯注意（', '入口：', '根拠：', '層：A層', '姫ゲート層判定', '大穴フィルター', '3着区分の確認'] if w in tx]
        check(tx.startswith('━') and '■テンゲルⅢ　馬単 最終判定' in tx and '②推奨買い目ゾーン' in tx and '■テンゲルⅢ　3連単3着 最終判定' in tx and not badt,
              f'全文コピー（App Store版）：判定の 結果 だけ（STEP1〜3・T1・層・入口・旧本線 なし）（{badt}）')
        if SHOT: open(os.path.join(SHOT, 'v291_copy_A.txt'), 'w', encoding='utf-8').write(tx)
        print('■ ③ C層②（12頭）・C層①（2R）')
        #   第4.321版：初期の 買い目（まさちゃんの 画像）には 中穴→中穴（暫定）も 3着の 見送りも ない → 札は 出ない。見送りは 3着を 空に した 買い目で 見る
        load_form(pg, FC1); c = pg.evaluate(CARD); tx = pg.evaluate("() => window.__judgeTextApp()")
        check('C層②' in c['t'] and '第1段階' not in c['t'] and '暫定' not in c['prov'] and '暫定' not in c['t'] and not [w for w in MECH if w in c['t']], f'C層②：「暫定」の 札は ない（第4.321版：{c["prov"]}）')
        check('※暫定' not in tx and '同一ゾーン例外' not in tx and not [w for w in MECH if w in tx], '全文コピー：「※暫定」・同一ゾーン例外・比区分・観測メモ なし')
        # 第4.334版：3着は 3連単を 選んだ とき
        T3 = lambda: (pg.locator('#result [data-bty="3連単"]').click(), pg.locator('#result [data-tygo]').click(), pg.wait_for_timeout(300))
        load_form(pg, FC0); T3(); c = pg.evaluate(CARD); tx = pg.evaluate("() => window.__judgeTextApp()")
        check('C層①' in c['t'] and '非該当' not in c['t'] and '見送り' not in c['t'] and '人気→人気→中穴・大穴' in c['t'].replace(' ', '').replace('\n', '') and '人気→中穴→中穴' in c['t'].replace(' ', '').replace('\n', ''), 'C層①（第4.321版の 初期）：3着は 見送らない（第1 中穴・大穴・第2 中穴）')
        pg.evaluate("(z) => document.dispatchEvent(new CustomEvent('tengel:zones', { detail: z }))", {'v': 2, 'act': 1, 'slots': {'1': {'C0': [{'a': '人気', 'b': ['人気'], 't': []}, {'a': '人気', 'b': ['中穴'], 't': []}]}}}); pg.wait_for_timeout(600)
        load_form(pg, FC0); T3(); c = pg.evaluate(CARD); tx = pg.evaluate("() => window.__judgeTextApp()")
        check('見送り' in c['t'] and 'この区分の買い目に3着を決めていないため' in c['t'] and '序盤' not in c['t'] and '1〜3R' not in tx and '序盤' not in tx and '見送り' in tx and 'この区分の買い目に3着を決めていないため' in tx,
              '3着の 見送り：わけ（序盤R）を 出さない（カード・全文コピー）')
        if SHOT: pg.locator('#result').screenshot(path=os.path.join(SHOT, 'v291_c0.png'))

        print('■ ③ 実測・回収（マザーデータ①）・ミッションの 窓・買い目編集')
        pg.evaluate("(rows) => TengelLocal.slots.replace(2, rows, { source: 'input' })", MINE); pg.wait_for_timeout(600)
        pg.evaluate("TengelLocal.slots.setActive(2)"); pg.wait_for_timeout(1200); tab(pg, 'judge'); tab(pg, 'stats'); pg.wait_for_timeout(800)
        st = pg.evaluate("() => ({ h: [...document.querySelectorAll('#statsBody h2')].map(e => e.textContent), t: (document.querySelector('#statsBody') || {}).innerText || '', th: [...document.querySelectorAll('#statsBody .card:first-child th')].map(e => e.textContent) })")
        hs = [h for h in st['h'] if re.match('[①②③④⑤⑥⑦]', h)]
        check([h[0] for h in hs] == ['①', '②', '③', '④', '⑤'] and hs[0] == '① 層別実測' and hs[1].startswith('② 区分ごとのレース判定') and hs[3].startswith('④ 方向ペア分布') and hs[4] == '⑤ 1・2着の人気頭数と3着',
              f'実測は ①〜⑤（STEP・T2 の 見出し なし）（{hs}）')
        check(not [w for w in MECH + ['回収率の物差し', '本線と旧本線'] if w in st['t']] and '推奨の的中' in st['th'] and '旧本線的中' not in st['th'],
              f'実測に 旧本線・比区分・見直し基準・第12の帯 が ない（{[w for w in MECH if w in st["t"]]}・{st["th"]}）')
        if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v291_stats.png'), full_page=True)
        pg.locator('#msBtn').click(); pg.wait_for_timeout(700)
        mt = pg.evaluate("() => (document.querySelector('#msOv') || {}).innerText || ''")
        check('ミッション' in mt and '見直し' not in mt, 'ミッションの 窓に 見直し基準が ない')
        pg.locator('#msOv [data-ms=close]').click(); pg.wait_for_timeout(300)
        tab(pg, 'set'); pg.wait_for_timeout(500)
        zt = pg.evaluate("() => (document.querySelector('#zoneCard') || {}).innerText || ''")
        check(zt and not re.search(r'序盤R|大穴フィルター|比12|比10|9〜13頭|14頭以上|1〜3R', zt), '買い目編集：区分の 名前・説明に 条件が ない')
        pg.evaluate("TengelLocal.slots.setActive(1)"); pg.wait_for_timeout(800)

        print('■ ⑤ ポイントの 札：押した 項目へ・ウルトラパックの 絵文字')
        tab(pg, 'set'); pg.evaluate("() => scrollTo(0, 0)"); pg.wait_for_timeout(200)
        for v, lab in (('buy', 'ポイントを買う'), ('sub', 'サブスク'), ('hist', '詳しく')):
            pg.evaluate("() => { const c = document.querySelector('#setPoints'); c.scrollIntoView({ block: 'start' }); }"); pg.wait_for_timeout(250)
            on = pg.evaluate(f"() => {{ const b = document.querySelector('#setPoints [data-pt=show][data-v={v}]'); return b && b.getAttribute('aria-pressed') === 'true'; }}")
            if on: pg.locator(f'#setPoints [data-pt=show][data-v={v}]').click(); pg.wait_for_timeout(300)      # 開いて いれば 一度 とじる
            pg.locator(f'#setPoints [data-pt=show][data-v={v}]').click(); pg.wait_for_timeout(1300)
            r = pg.evaluate("() => { const t = document.querySelector('#ptShow'); if (!t) return null; const b = t.getBoundingClientRect(); const hd = document.querySelector('header.top'); return { v: t.dataset.v, top: Math.round(b.top), hd: hd ? Math.round(hd.getBoundingClientRect().bottom) : 0 }; }")
            check(r and r['v'] == v and r['hd'] <= r['top'] <= r['hd'] + 30, f'「{lab}」→ その 項目へ 動く（項目の 上が 上の 帯の すぐ 下：{r}）')
            if v == 'buy':
                ut = pg.evaluate("() => (document.querySelector('#ptShow .ptultra') || {}).innerText || ''")
                check('ウルトラパック' in ut and not re.search('[🎁🎯🃏🖼]', ut), 'ウルトラパックの 札に 絵文字が ない')
                if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v291_ptbuy.png'))

        print('■ ⑤ 折り紙の牧場（farm）の 上の 帯')
        tab(pg, 'judge'); pg.evaluate("() => scrollTo(0, 0)")
        got = pg.evaluate("async () => { await TengelKisekae.apply('farm'); return document.documentElement.dataset.ks; }"); pg.wait_for_timeout(1200)
        cs = pg.evaluate("""() => { const g = s => { const e = document.querySelector(s); return e ? getComputedStyle(e).backgroundColor + '|' + getComputedStyle(e).borderTopColor : null; };
          return { rs: g('#rsBtn'), rv: g('#rvBtn'), ms: g('#msBtn'), rsv: g('#rsvBtn'), pt: g('#ptsPill'), man: g('#manBtn') }; }""")
        cream = 'rgb(255, 253, 245)|rgb(63, 127, 48)'
        check(got == 'farm' and all(v == cream for k, v in cs.items() if v is not None) and cs['rs'] and cs['ms'], f'上の 帯の 札（購入を復元・やりたいレースを予約！・結果待ち・ミッション・ポイント・説明書）は クリーム色の 面＋こい 緑の 枠（{cs}）')
        if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v291_farm_top.png'), clip={'x': 0, 'y': 0, 'width': 390, 'height': 160})
        pg.locator('#msBtn').click(); pg.wait_for_timeout(600)
        cl = pg.evaluate("() => { const e = document.querySelector('#msOv [data-ms=close]'); return e ? getComputedStyle(e).backgroundColor + '|' + getComputedStyle(e).color : null; }")
        check(cl == 'rgb(255, 253, 245)|rgb(31, 58, 23)', f'上に 開く 画面の「閉じる」も クリーム色の 面に こい 緑の 字（{cl}）')
        pg.locator('#msOv [data-ms=close]').click(); pg.wait_for_timeout(300)
        pg.evaluate("async () => { await TengelKisekae.apply('default'); }"); pg.wait_for_timeout(500)

        print('■ ④ 枠複・枠単（解放して）：判定の 枠・8頭以下の 一言')
        pg.evaluate("async () => { TengelWallet.grant('test-v291', 5000, 'テスト'); await TengelWallet.unlock('type:枠複', 500); await TengelWallet.unlock('type:枠単', 500); }"); pg.wait_for_timeout(500)
        WK = lambda: (pg.locator('#result [data-bty="枠複"]').click(), pg.locator('#result [data-tygo]').click(), pg.wait_for_function("() => document.querySelectorAll('#result .zwaku').length > 0", timeout=15000))      # 第4.334版：枠は 枠複・枠単を 選んだ とき
        load_form(pg, F8); WK()
        w = pg.evaluate("() => [...document.querySelectorAll('#result .zwaku')].map(e => e.innerText)")
        check(w and all('8頭以下のレースは、枠複・枠単が発売されないことがあるよ（枠番＝馬番）' in x for x in w), f'8頭：ゾーンの 枠の 下に 一言（{len(w)}）')
        load_form(pg, FA); pg.wait_for_function("() => document.querySelector('#result .vratio') && document.querySelector('#result .vratio').innerText.includes('12頭')", timeout=15000); WK()
        w = pg.evaluate("() => [...document.querySelectorAll('#result .zwaku')].map(e => e.innerText)")
        check(w and not any('8頭以下' in x for x in w) and '枠複' in w[0], f'12頭：一言は 出ない（枠複・枠単の 組は 出る）（{w[:1]}）')
        check(not errs, f'画面の エラー なし（{errs[:3]}）')
        b.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)

print('結果：', 'OK' if not fails else f'NG {len(fails)}')
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
