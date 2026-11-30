# 第4.255版（APP_VER 2026.11.30-5）のテスト
#   python3 test_v255.py
#   ① 記録タブに 単勝5連勝の 記録も（まさちゃん 2026/11/30 20:42「記録は、単勝5連勝も分けずに記録に一緒に入れて！」）：
#      結果を 決めた 記録 → その 日の 欄（ふつうの レースの 後・日の 見出しの 的中と 収支にも 入る）・予約中 → 上の「予約レース」（結果待ちの 数にも）。
#      月の まとめの 行は ふつうの レースと 単勝5連勝を 分けて、両方 ある ときは 合計も。絞り込み・月の しるし・書き出しにも 入る。押すと 単勝5連勝の ページの その 記録。
#      実測・回収（テンゲルの 回収率）には 入れない
#   ② 南関東の 公式アプリの 三連単（20:49「これの3連単のオッズが読めない理由ってなに？必ず改善して」）：ocr_local.js（くわしくは test_ocr_local.js）・
#      架空の 画面（testdata/ocr/make_mock.py の n_spat_*）・GitHub の Mac で 本物の Vision（ios/ci/selftest.js の ocrspat・run.sh の SPATPY）
import os, re, shutil, subprocess, sys, time, json
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails, errs = [], []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
src, man, note, tgt, ocr, mock, st, run = (rd('src.html'), rd('manual/content_app.html'), rd('pt_note.js'), rd('app_target.py'), rd('ocr_local.js'), rd('testdata/ocr/make_mock.py'),
                                           rd('ios/ci/selftest.js'), rd('ios/ci/run.sh'))

print('■ ① 記録タブの 単勝5連勝（コード・説明）')
check('function w5RecInYM() {' in src and 'const pend = new Set(w5Pending().map(b => b.id));' in src and 'function w5Agg(list) {' in src and 'function w5RecRow(b) {' in src
      and 'function w5ExportRow(b) {' in src and 'if (!W5R()) return [];' in src, 'src.html：w5RecInYM（App Store版 だけ・予約中は 外す）・w5Agg・w5RecRow・w5ExportRow')
check("for (const b of w5rows) grp(b.date).w5.push(b);" in src and "${bs.length || !w5.length ? `購入${g.n}走・` : ''}${w5.length ? `WIN5 ${gw.n}回・` : ''}的中${g.hit + gw.hit}" in src
      and "for (const b of w5) h += w5RecRow(b);" in src, 'renderRec：日付ごとの 欄に まぜる（ふつうの レースの 後）・日の 見出しに 単勝5連勝の 回数・的中・収支')
check("const w5p = w5Pending();" in src and "結果待ち ${res.length + w5p.length}件" in src and "${w5p.map(w5RecRow).join('')}" in src, 'rsvTopHTML：予約中の 単勝5連勝も「予約レース」（結果待ちの 数にも）')
check("$('#ymRec').innerHTML = ymHTML(true);" in src and 'function ymHTML(w5) {' in src and "w5 && W5R() ? [...st.win5.values()] : []" in src, '年・月：記録タブは 単勝5連勝の 月にも しるし（実測・回収は 今まで どおり）')
check("if (bx) w5OpenResult(bx.dataset.w5rid);" in src and "if (!W5R()) return rows;" in src and '.map(w5ExportRow)).sort((a, b) => a[0].localeCompare(b[0]));' in src,
      '押すと 単勝5連勝の ページの その 記録・書き出しにも（日付の 順）')
check('const list = betsInYM(), A = betAgg(list), decided = A.hit + A.miss;' in src, '実測・回収（renderMoney）は 今まで どおり（単勝5連勝を 入れない）')
check('WIN5の記録は、記録タブにも日付ごとに並ぶよ（予約中は「予約レース」）。実測・回収（テンゲルの回収率）には混ぜないよ。' in man and '結果を保存したレース（WIN5も）が日付ごとに並ぶよ' in man
      and 'WIN5の記録も、日付ごとに一緒に並ぶよ（日の合計・月のまとめにも入るよ。押すとWIN5タブのその記録が開くよ）' in man and 'WIN5の記録はWIN5タブにあるよ' not in man
      and '記録は <b>記録タブ</b>にも 日付ごとに 並ぶよ（予約中は「予約レース」・日の 合計にも 入るよ）' in note and 'WIN5の記録は、記録タブにも日付ごとに並ぶよ</li>' in src,
      '説明書・使い方（！）・単勝5連勝の ページの 使い方に 1行')
check("('WIN5', '単勝5連勝', 69)" in tgt, 'app_target.py：WIN5 → 単勝5連勝 の 数（61 → 69：記録タブの 行・見出し・まとめ・書き出し・使い方）')

print('■ ② 南関東の 公式アプリの 三連単（コード）')
check("var SEC_RE = /単勝|複勝|枠複|枠連|枠単|馬複|馬連|馬単|ワイド|[3三]連複|[3三]連単/g;" in ocr and 'function secs(rs)' in ocr and 'function triLoose(tk)' in ocr
      and "if (has3 ? sec[ri] !== '3連単' : sec[ri] === '3連複') return;" in ocr and "if (!x && !G && sec[ri] === '3連単') x = triLoose(r.toks);" in ocr
      and "list = list.filter(function (x) { return x.n !== 3 || Math.abs(x.x0 - cx) > 0.05; });" in ocr
      and "if (hasTan && sec[ri] && sec[ri] !== '単勝' && sec[ri] !== '複勝') return;" in ocr and '⟶' in ocr and "[ー一]" in ocr,
      'ocr_local.js：券種の 見出しで 表を 区切る・3連単の 見出しの 下は 区切りなしでも 読む（順位の 列で 数が 足りない 行は 使わない）・長い 矢印／罫線／漢字の「一」・単勝の 表に 組の 表を まぜない')
shim = rd('pwa_shim.js')
check('function triGrid(rs, sec, nmax) {' in ocr and 'function gridCols(G, arrowsOnly) {' in ocr and "return { b: [a - d, a, b, b + d], by: 'arrow' };" in ocr and "return { b: [cs[0] - p, cs[0] + p, cs[1] + q, cs[2] + q], by: 'num' };" in ocr
      and 'var x = gm[ri] || triRow(r.toks);' in ocr and 'function triCells(lines) {' in ocr and 'function triFix(lines, fixes) {' in ocr and 'triCells: triCells, triFix: triFix' in ocr,
      'ocr_local.js（2回目）：3連単の 表を 列の 位置で 読む（矢印の 列 2つ・なければ 数の 位置の かたまり）・欠けた 行は 組番なし・白い 四角を 見る 所（triCells）と 直し（triFix）')
check('function boxKind(P, x, y, g) {' in shim and 'function boxFix(all, d, log) {' in shim and 'var p = boxFix(all, d, log);' in shim and "if (!(n >= 2) && c2 < 2) { B.why = 'n'; return d; }" in shim
      and "if (!O.triCells || !O.triFix || n > 15 || nh > 15) return Promise.resolve(d);" in shim and "{ B.why = 'kind'; return d; }" in shim and '.catch(function () { return d; });' in shim,
      'pwa_shim.js：画像の 四角の 色（白い 四角＝1番：15頭 まで・枠の 色の 表 だけ）で 読めなかった「1」を 入れる・「11」を 直す（3連単1位の 読み直しの 前）')
check("if (NATIVE_APP && !o.combo) miss.push(`${lab}の組番`);" in src, 'src.html：オッズは 読めて 組番が 読めない →「読めなかった：3連単5位の組番」（App Store版）')
check(all(f"'{n}'" in mock for n in ('n_spat_top', 'n_spat_tan', 'n_spat_tri', 'n_spat_trx')) and all(os.path.exists(f'testdata/ocr/{n}.{e}') and os.path.exists(f'ios/ci/ocr/{n}.jpg')
      for n in ('n_spat_top', 'n_spat_tan', 'n_spat_tri', 'n_spat_trx') for e in ('jpg', 'json')) and '大井' in mock and 'SPAT' not in mock.upper().replace('N_SPAT', '').replace('SPAT_', ''),
      '架空の 画面 n_spat_*（make_mock.py → testdata/ocr・ios/ci/ocr）：アプリの 名前は 入れない')
check("await step(R, 'ocrspat', async function () {" in st and "\nSPATPY='" in run and 'say "   ocr spat: $(python3 -c "$SPATPY"' in run, 'GitHub の Mac：selftest.js の ocrspat・run.sh の SPATPY')
r = subprocess.run(['node', 'test_ocr_local.js'], capture_output=True, text=True, timeout=900)
nok = r.stdout.count('✅'); nng = r.stdout.count('❌')
check(r.returncode == 0 and nng == 0 and '三連単（矢印が 字に ならない）→ 1位 10-2-1/48.4' in r.stdout and '三連複の 表の 下に 三連単 → 三連単の 表 だけ' in r.stdout,
      f'test_ocr_local.js：{nok} OK・{nng} NG（南関東の 公式アプリの 三連単・矢印の 字・枠線・三連複の 表）')

print('■ アプリ（App Store版を localhost で アプリ版として 開く）')
from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v255'); PORT = 8899; APP = f'http://localhost:{PORT}/APP/'
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL,
               env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read()
os.makedirs(os.path.join(SRV, 'APP', '__t'))
for _n in ('n_spat_top', 'n_spat_tan', 'n_spat_tri', 'n_spat_trx'): shutil.copy(f'testdata/ocr/{_n}.jpg', os.path.join(SRV, 'APP', '__t', _n + '.jpg'))      # ③ の 画像（架空の 見本）
assert "window.__NATIVE = location.protocol === 'tengel:';" in html
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
srv = subprocess.Popen(['python3', os.path.join(W, 'range_http.py'), str(PORT), SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = re.search(r'\nFAKE = """(.*?)"""', rd(os.path.join(W, 'test_native.py')), re.S).group(1)
GATE_GONE = "() => { const g = document.querySelector('#gate'); return !g || g.hidden || getComputedStyle(g).display === 'none'; }"


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
        except Exception: pass
        pg.wait_for_timeout(150)


NOW = '2026-11-30T12:00:00.000Z'
# ふつうの レース（決めた 記録）：11/29 に 2つ（6,000円 → 0・600円 → 0）
BET = """(o) => ({ id: o.id, date: o.date, venue: 'テスト場', r: o.r, rname: 'テストの レース', n: 14, types: ['馬単'], n1: 5, n2: 2, n3: 1, p1: 3, p2: 1, p3: 2, stake: o.stake, payout: o.payout, horses: [],
  snap: { L: 'A', kubun: 'A' }, rsv: { state: 'done', types: ['馬単'], bets: { '馬単': [o.hit ? [5, 2] : [7, 8]] }, at: '2026-11-29T03:00:00.000Z', start: '23:59' }, createdAt: '2026-11-29T03:00:00.000Z', updatedAt: '2026-11-29T03:00:00.000Z' })"""
LAB = ['東京7R', '東京8R', '東京9R', '東京4R', '東京11R']


def w5doc(i, date, wins, picks, stake, payout, state='done', other='', mem=False, points=None):
    pts = points or 1
    if points is None:
        for p_ in picks: pts *= len(p_)
    fm = lambda k: {'venue': '東京', 'date': date, 'r': LAB[k][2:-1], 'dist': '1600', 'surface': '芝', 'baba': '良', 'n': '12', 'rows': [{'no': n, 'tan': str(1.5 + n), 'fuku': ''} for n in range(1, 13)],
                    'tan1': '', 's1': '30', 's1combo': '', 's5': '', 's5combo': '', 's10': '', 's10combo': '', 'start': '15:40'}
    d = {'id': f'{date.replace("-", "")}-win5-v{i}', 'kind': 'win5', 'date': date, 'budget': 30000, 'mode': 'pick', 'points': pts, 'stake': stake, 'payout': payout, 'other': other, 'note': f'メモ{i}',
         'races': [{'form': fm(k), 'sel': ['人気'], 'picks': picks[k], 'win': wins[k], 'label': LAB[k], 'L': 'A', 'kubun': 'A'} for k in range(5)],
         'rsv': {'state': state, 'at': NOW, 'start': '15:40'}, 'createdAt': NOW, 'updatedAt': NOW}
    if mem: d['mem'] = {'at': NOW}
    return d


P3 = [[1, 2, 3]] * 5
W1 = w5doc(1, '2026-11-30', ['5', '7', '9', '2', '4'], P3, 24300, 0, points=243)                  # × × × ○ × → 不的中
W2 = w5doc(2, '2026-11-29', ['1', '2', '1', '3', '3'], [[1, 2]] * 3 + [[3]] * 2, 800, 12500, mem=True)   # 全部 ○ → 的中（思い出）
W3 = w5doc(3, '2026-11-28', ['', '', '', '', ''], P3, 1200, None, state='reserved', points=12)      # 予約中（結果待ち）
W4 = w5doc(4, '2026-10-05', ['4', '', '', '', ''], P3, 300, 0, points=3)                            # 10月・不的中
W5 = w5doc(5, '2026-11-27', ['1', '1', '1', '1', '1'], P3, 900, None, other='未購入', points=9)     # 未購入
RECS = """() => { const t = e => e ? e.innerText.replace(/\\s+/g, ' ').trim() : null;
  return { sum: t(document.querySelector('#recSummary')), groups: [...document.querySelectorAll('#recList .dgroup')].map(g => ({ h: t(g.querySelector('h3')),
      rows: [...g.querySelectorAll('.lrow')].map(r => ({ w5: r.dataset.w5rid || null, id: r.dataset.id || null, t: t(r) })) })),
    top: t(document.querySelector('#recList .rsvtop h3')), topRows: [...document.querySelectorAll('#recList .rsvtop > .lrows > .lrow')].map(r => ({ w5: r.dataset.w5rid || null, t: t(r) })),
    has: [...document.querySelectorAll('#ymRec button[data-ym=m].has')].map(b => +b.dataset.v), sw: document.documentElement.scrollWidth, iw: innerWidth }; }"""


def ym(pg, m):
    pg.evaluate("""(m) => { const y = document.querySelector('#v-rec select[data-ym=y]'); if (y && y.value !== '2026') { y.value = '2026'; y.dispatchEvent(new Event('change', { bubbles: true })); }
      const b = document.querySelector(`#v-rec button[data-ym=m][data-v="${m}"]`); if (b) b.click(); }""", m); pg.wait_for_timeout(350)


def tab(pg, t):
    pg.evaluate(f"() => document.querySelector('.tabbar button[data-tab={t}]').click()"); pg.wait_for_timeout(400)


def chip(pg, f):
    pg.evaluate(f"() => document.querySelector('#rFilters .fchip[data-f={f}]').click()"); pg.wait_for_timeout(300)


yen = lambda v: f'{abs(v):,}'
sgn = lambda v: ('+' if v > 0 else '−' if v < 0 else '±') + yen(v)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True)
        ctx.add_init_script(FAKE); ctx.expose_binding('__saveBackup', lambda s, t: None); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
        ctx.route('**/__native/autobackup.json', lambda route: route.fulfill(status=404, body='not found'))
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_function(GATE_GONE, timeout=10000); pg.wait_for_timeout(400)
        pg.evaluate("TengelFx.set({ effects: false })")
        pg.evaluate("""async (BET) => { const mk = eval(BET); await TengelLocal.putBets([mk({ id: 'n1', date: '2026-11-29', r: 7, stake: '6000', payout: '0' }),
            mk({ id: 'n2', date: '2026-11-29', r: 9, stake: '600', payout: '1500', hit: 1 })]); }""", BET); pg.wait_for_timeout(800)
        tab(pg, 'rec'); ym(pg, 11)
        r0 = pg.evaluate(RECS)
        g0 = {g['h'].split(' ')[0]: g for g in r0['groups']}
        tab(pg, 'stats'); ym_s = pg.evaluate("() => document.querySelector('#moneyBody .money-tiles').innerText.replace(/\\s+/g, ' ')"); tab(pg, 'rec')
        print('   （単勝5連勝を 入れる 前）', r0['sum'], '／', [g['h'] for g in r0['groups']])
        pg.evaluate("(L) => TengelLocal.putBets(L)", [W1, W2, W3, W4, W5]); pg.wait_for_timeout(900)
        tab(pg, 'rec'); ym(pg, 11)
        r1 = pg.evaluate(RECS); G = {g['h'].split(' ')[0]: g for g in r1['groups']}
        print('   （入れた 後）', r1['sum'], '／', [g['h'] for g in r1['groups']])
        k30, k29, k28, k27 = '11/30（月）', '11/29（日）', '11/28（土）', '11/27（金）'
        g30 = G.get(k30, {}); w30 = [x for x in g30.get('rows', []) if x['w5']]
        check(g30.get('h') == f'{k30} 単勝5連勝 1回・的中0・−24,300円' and len(w30) == 1 and w30[0]['w5'] == W1['id'] and '単勝5連勝' in w30[0]['t'] and '243点' in w30[0]['t']
              and '①東京7R ×' in w30[0]['t'] and '④東京4R ○' in w30[0]['t'] and '不的中' in w30[0]['t'] and '24,300→0' in w30[0]['t'] and 'WIN5' not in json.dumps(r1, ensure_ascii=False),
              f'11/30：単勝5連勝 だけの 日 → 見出し「{g30.get("h")}」・行「{w30[0]["t"] if w30 else None}」')
        # 11/29：ふつうの レース 2つ ＋ 単勝5連勝（的中 800 → 12,500）
        h0 = g0.get(k29, {}).get('h', ''); m0 = re.search(r'購入(\d+)走・的中(\d+)・([+−±])([\d,]+)円', h0)
        n0, hit0, bal0 = (int(m0.group(1)), int(m0.group(2)), (-1 if m0.group(3) == '−' else 1) * int(m0.group(4).replace(',', ''))) if m0 else (None, None, None)
        g29 = G.get(k29, {}); rows29 = g29.get('rows', [])
        check(m0 and g29.get('h') == f'{k29} 購入{n0}走・単勝5連勝 1回・的中{hit0 + 1}・{sgn(bal0 + 11700)}円' and [x['w5'] or x['id'] for x in rows29] == ['n1', 'n2', W2['id']]
              and '的中' in rows29[-1]['t'] and '800→12,500' in rows29[-1]['t'] and '思い出' in rows29[-1]['t'],
              f'11/29：ふつうの レースの 後に 単勝5連勝・見出し「{h0}」→「{g29.get("h")}」（収支 {sgn(bal0 or 0)} ＋11,700）')
        check(k28 not in G and r1['top'] and '結果待ち 1件' in r1['top'] and [x['w5'] for x in r1['topRows']] == [W3['id']] and '結果待ち' in r1['topRows'][0]['t'] and '1,200→—' in r1['topRows'][0]['t'],
              f'予約中（11/28）→ 日付の 欄では なく 上の「予約レース」（{r1["top"]}・{r1["topRows"][0]["t"] if r1["topRows"] else None}）')
        g27 = G.get(k27, {})
        check(g27.get('h') == f'{k27} 単勝5連勝 0回・的中0・±0円' and len(g27.get('rows', [])) == 1 and '未購入' in g27['rows'][0]['t'] and '→' not in g27['rows'][0]['t'],
              f'未購入（11/27）→ その 日の 欄に 未購入（金額なし：{g27.get("h")}）')
        s0 = r0['sum']; tot_s, tot_p = 6600 + 24300 + 800, 1500 + 0 + 12500
        want_sum = f'{s0}／単勝5連勝 2回（的中1・不的中1）・未購入1回 購入25,100円 → 回収12,500円（−12,600円）'      # 画面の 字は 空白を 1つに して 読む
        check(r1['sum'].startswith(want_sum) and '／合計 購入' in r1['sum'] and r1['sum'].endswith('円）'), f'月の まとめ：「{r1["sum"]}」')
        mt = re.search(r'合計 購入([\d,]+)円 → 回収([\d,]+)円（([+−±])([\d,]+)円）', r1['sum']); ms = re.search(r'購入([\d,]+)円 → 回収([\d,]+)円', s0)
        if mt and ms:
            a_s, a_p = int(ms.group(1).replace(',', '')) + 25100, int(ms.group(2).replace(',', '')) + 12500
            check(int(mt.group(1).replace(',', '')) == a_s and int(mt.group(2).replace(',', '')) == a_p, f'合計 ＝ ふつうの レース ＋ 単勝5連勝（購入 {a_s:,}・回収 {a_p:,}）')
        else: check(False, '合計の 字が 読めない')
        check(10 in r1['has'] and 11 in r1['has'] and r1['sw'] <= r1['iw'], f'月の しるし：10月（単勝5連勝 だけ）にも（{r1["has"]}）・横に はみ出さない（{r1["sw"]}/{r1["iw"]}）')
        # 絞り込み
        F = {}
        for f in ('hit', 'miss', 'other', 'mem', 'wait'):
            chip(pg, f); F[f] = [x['w5'] for g in pg.evaluate(RECS)['groups'] for x in g['rows'] if x['w5']]
        chip(pg, 'all')
        check(F['hit'] == [W2['id']] and F['miss'] == [W1['id']] and F['other'] == [W5['id']] and F['mem'] == [W2['id']] and F['wait'] == [], f'絞り込み：的中・不的中・その他・思い出・結果待ち（{F}）')
        # 10月
        ym(pg, 10); r10 = pg.evaluate(RECS)
        check(r10['sum'] == '10月：単勝5連勝 1回（的中0・不的中1） 購入300円 → 回収0円（−300円）' and [x['w5'] for g in r10['groups'] for x in g['rows']] == [W4['id']],
              f'10月：単勝5連勝 だけの 月（{r10["sum"]}）')
        ym(pg, 11)
        # 書き出し
        pg.evaluate("() => document.querySelector('#recExportBtn').click()"); pg.wait_for_timeout(400)
        ex = pg.evaluate("() => document.querySelector('#recExportText').value").split('\n')
        w5x = [l for l in ex if '単勝5連勝' in l]
        head = ex[0].split('\t'); rowW1 = next((l.split('\t') for l in ex if l.startswith('2026/11/30')), [])
        check(len(w5x) == 4 and len(rowW1) == len(head) and rowW1[1] == '東京' and rowW1[4] == '単勝5連勝' and rowW1[10] == '不的中' and rowW1[11] == '24300' and rowW1[12] == '0' and rowW1[13] == '-24300'
              and '①東京7R：1・2・3' in rowW1[6] and '①5番' in rowW1[9] and rowW1[14] == 'メモ1' and [l[:10] for l in ex[1:]] == sorted(l[:10] for l in ex[1:]),
              f'書き出し：単勝5連勝 {len(w5x)}行（11/30：{rowW1[:5] + rowW1[9:14] if rowW1 else None}）・日付の 順・列の 数 {len(rowW1)}/{len(head)}')
        pg.evaluate("() => document.querySelector('#recExportBtn').click()")
        # 実測・回収は かわらない
        tab(pg, 'stats'); ym_s2 = pg.evaluate("() => document.querySelector('#moneyBody .money-tiles').innerText.replace(/\\s+/g, ' ')"); tab(pg, 'rec')
        check(ym_s2 == ym_s, f'実測・回収（テンゲルの 回収率）は かわらない（{ym_s2[:60]}…）')
        # 押すと 単勝5連勝の ページの その 記録
        pg.evaluate(f"() => document.querySelector('#recList .lrow[data-w5rid=\"{W1['id']}\"] .lmain').click()"); pg.wait_for_timeout(700)
        o1 = pg.evaluate(f"""() => ({{ tab: document.querySelector('.tabbar button[data-tab=win5]').getAttribute('aria-selected'), open: !!document.querySelector('#w5ListCard .w5rec.open[data-id="{W1['id']}"]'),
          form: !!document.querySelector('#w5ListCard .w5rec.open[data-id="{W1['id']}"] + .w5f, #w5ListCard .w5f[data-id="{W1['id']}"]') }})""")
        check(o1['tab'] == 'true' and o1['open'] and o1['form'], f'記録タブの 単勝5連勝の 行を 押す → 単勝5連勝の ページの その 記録が 開く（{o1}）')
        tab(pg, 'rec'); pg.evaluate(f"() => document.querySelector('#recList .lrow[data-w5rid=\"{W3['id']}\"] .lmain').click()"); pg.wait_for_timeout(700)
        o3 = pg.evaluate(f"""() => ({{ tab: document.querySelector('.tabbar button[data-tab=win5]').getAttribute('aria-selected'), res: !!document.querySelector('#w5ListCard .w5f[data-id="{W3['id']}"][data-mode=result]') }})""")
        check(o3['tab'] == 'true' and o3['res'], f'予約レースの 単勝5連勝 → 結果の 欄（{o3}）')
        # 結果を 決めると 予約レースから 日付の 欄へ（記録が かわると 書き直す）
        W3d = dict(W3, rsv=dict(W3['rsv'], state='done'), races=[dict(r_, win=w_) for r_, w_ in zip(W3['races'], ['2', '9', '', '', ''])], payout=0)
        pg.evaluate("(d) => TengelLocal.putBets([d])", W3d); pg.wait_for_timeout(800); tab(pg, 'rec'); ym(pg, 11)
        r2 = pg.evaluate(RECS); G2 = {g['h'].split(' ')[0]: g for g in r2['groups']}
        check(not r2['topRows'] and k28 in G2 and [x['w5'] for x in G2[k28]['rows']] == [W3['id']] and G2[k28]['h'] == f'{k28} 単勝5連勝 1回・的中0・−1,200円',
              f'結果を 決めた → 予約レースから 11/28 の 欄へ（{G2.get(k28, {}).get("h")}）')
        # 狭い 画面
        pg.set_viewport_size({'width': 320, 'height': 700}); pg.wait_for_timeout(300); rn = pg.evaluate(RECS)
        check(rn['sw'] <= rn['iw'], f'幅 320：横に はみ出さない（{rn["sw"]}/{rn["iw"]}）')
        pg.set_viewport_size({'width': 390, 'height': 844}); pg.wait_for_timeout(300)

        print('■ ③ 三連単の 表の 白い 四角（第4.255版・2回目：GitHub の Mac で 本物の Vision が 読んだ 字 ＋ 架空の 見本の 画像）')
        # 本物の Vision の 字（n_spat_tri_vision.json）：白い「1」を 4つ 読まない・4位の 白い「1」を「11」・順位 3つ 読まない → 画像の 四角の 色で 1番を 入れる
        LV = json.load(open('testdata/ocr/n_spat_tri_vision.json', encoding='utf8'))['lines']
        LTOP, LTAN = [json.load(open(f'testdata/ocr/{n}.json', encoding='utf8'))['lines'] for n in ('n_spat_top', 'n_spat_tan')]
        SJ = """async ([names, lines]) => { const S = await window.claude.use('sample'), fs = [];
          for (const n of names) { const r = await fetch('__t/' + n + '.jpg', { cache: 'no-store' }); fs.push(new File([await r.blob()], n + '.jpg', { type: 'image/jpeg' })); }
          window.__ocrLines = lines; window.__ocrRe = []; window.__ocrCrop = null;
          const d = await S.json('', { images: fs }); const P = x => x ? (x.combo || '') + '/' + x.odds : null;
          return { s1: P(d.s1), s5: P(d.s5), s10: P(d.s10), n: d.n, box: d._re && d._re.fix && d._re.fix.box || null, crops: window.__ocrRe.length }; }"""
        o1 = pg.evaluate(SJ, [['n_spat_tri'], [LV]])
        print('   ', o1)
        bx = o1['box'] or {}
        check(o1['s1'] == '10-2-1/48.4' and o1['s5'] == '1-2-10/66.1' and o1['s10'] == '10-2-7/82.5' and bx.get('set') == 5 and bx.get('cut') == 0
              and bx.get('n') == 30 and bx.get('color') == 22 and bx.get('white') == 1 and bx.get('one') == 3,
              f'三連単の 画像 だけ（頭数なし：「2」の 色の 四角で 15頭 までと わかる）→ 白い 四角 5つを 1番に（読めなかった 4つ・「11」1つ）→ 5位 {o1["s5"]}（{bx}）')
        o2 = pg.evaluate(SJ, [['n_spat_top', 'n_spat_tan', 'n_spat_tri'], [LTOP, LTAN, LV]])
        check(o2['s1'] == '10-2-1/48.4' and o2['s5'] == '1-2-10/66.1' and o2['s10'] == '10-2-7/82.5' and o2['n'] == 12 and (o2['box'] or {}).get('set') == 5,
              f'3枚 いっしょ（12頭）→ 5位 {o2["s5"]}（{o2["box"]}）')
        L16 = LV + [{'text': 'ダート2000m 16頭', 'x': 0.3, 'y': 0.05, 'w': 0.4, 'h': 0.016}]
        o3 = pg.evaluate(SJ, [['n_spat_tri'], [L16]])
        check(o3['n'] == 16 and o3['s5'] == '/66.1' and o3['s1'] == '10-2-1/48.4' and o3['s10'] == '10-2-7/82.5' and not o3['box'],
              f'16頭（1枠に 2頭：白い 四角が 1番とは 決まらない）→ 四角の 色は 見ない・5位は オッズ だけ（{o3["s5"]}・{o3["box"]}）')
        LA = [l for l in LV if l['text'] != '2' or l['x'] < 0.15]       # 順位 以外の「2」（黒い 四角）を ぜんぶ 読めなかった ことに する（頭数も わからない）
        o4 = pg.evaluate(SJ, [['n_spat_tri'], [LA]])
        check((o4['box'] or {}).get('why') == 'n' and (o4['box'] or {}).get('set') == 0,
              f'頭数が わからず「2」の 色の 四角も ない → 15頭 までか わからない ので 直さない（{o4["box"]}・1位 {o4["s1"]}）')
        # 縦に 長い 画像（1170×3879）は 小さく しないで 読む（GitHub の Mac run 236：784×2600 に 小さく したら 三連単の 色の 四角の 数字を 3つ 読まなかった）。
        #   ふつうの スクショは そのまま・大きい 写真（4032×3024）は 今まで どおり 長い 辺 2600
        SZ = """async () => { const T = window.TengelNative, orig = T.readText, got = [];
          T.readText = function (b64, opt) { if (!opt) got.push(b64); return orig.apply(this, arguments); };
          try {
            const S = await window.claude.use('sample'), fs = [];
            for (const n of ['n_spat_trx', 'n_spat_tri']) { const r = await fetch('__t/' + n + '.jpg', { cache: 'no-store' }); fs.push(new File([await r.blob()], n + '.jpg', { type: 'image/jpeg' })); }
            const c = document.createElement('canvas'); c.width = 4032; c.height = 3024; const g = c.getContext('2d'); g.fillStyle = '#eee'; g.fillRect(0, 0, 4032, 3024);
            fs.push(new File([await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.8))], 'photo.jpg', { type: 'image/jpeg' }));
            window.__ocrLines = [[], [], []]; window.__ocrCrop = null; await S.json('', { images: fs }).catch(() => null);
          } finally { T.readText = orig; }
          const dim = b => new Promise(ok => { const im = new Image(); im.onload = () => ok([im.naturalWidth, im.naturalHeight]); im.onerror = () => ok(null); im.src = 'data:image/jpeg;base64,' + b; });
          return Promise.all(got.map(dim)); }"""
        sz = pg.evaluate(SZ)
        check(sz == [[1170, 3879], [1170, 2532], [2600, 1950]], f'読む 画像の 大きさ：縦に 長い 画像（1170×3879）は 小さく しない・ふつうの スクショは そのまま・大きい 写真は 長い 辺 2600（{sz}）')
        check("function ocrScale(w, h) { var L = Math.max(w, h), S = Math.min(w, h); return Math.min(1, Math.max(2600 / L, Math.min(1600 / S, 4000 / L))); }" in shim
              and 'return toJpeg(f, ocrScale, 0.92);' in shim and "var k = typeof max === 'function' ? max(w, h) : Math.min(1, (max || 2000) / Math.max(w, h))" in shim,
              'pwa_shim.js：ocrScale（はば 1600・高さ 4000 までは 元の 大きさ）・Web版の 読み取り（toJpeg(f)：長い 辺 2000）は かわらない')
        # 画面：「読めなかった：3連単5位の組番」
        tab(pg, 'judge'); pg.wait_for_timeout(400)
        pg.evaluate("(L) => { window.__ocrLines = [L]; window.__ocrRe = []; window.__ocrCrop = null; document.getElementById('ocrMsg').textContent = ''; }", L16)
        pg.set_input_files('#ocrFile', [os.path.join('testdata', 'ocr', 'n_spat_tri.jpg')])
        pg.wait_for_function("() => (document.getElementById('ocrMsg').innerText || '').includes('読み取った')", timeout=20000); pg.wait_for_timeout(1200)
        m16 = pg.evaluate("() => ({ msg: document.getElementById('ocrMsg').innerText, f: JSON.parse(localStorage.getItem('tengel.form') || '{}') })")
        f16 = m16['f']
        check('読めなかった：' in m16['msg'] and '3連単5位の組番' in m16['msg'] and '3連単1位の組番' not in m16['msg'] and f16.get('s5') == '66.1' and f16.get('s5combo') == ''
              and f16.get('s1combo') == '10-2-1' and f16.get('s10combo') == '10-2-7',
              f'オッズは 読めて 組番が 読めない → 5位の オッズは 入れて「読めなかった：…3連単5位の組番」（{m16["msg"][:90]!r}）')
        pg.evaluate("(L) => { window.__ocrLines = [L]; document.getElementById('ocrMsg').textContent = ''; }", LV)
        pg.set_input_files('#ocrFile', [os.path.join('testdata', 'ocr', 'n_spat_tri.jpg')])
        pg.wait_for_function("() => (document.getElementById('ocrMsg').innerText || '').includes('読み取った')", timeout=20000); pg.wait_for_timeout(1200)
        mv = pg.evaluate("() => ({ msg: document.getElementById('ocrMsg').innerText, f: JSON.parse(localStorage.getItem('tengel.form') || '{}') })")
        check('組番' not in mv['msg'] and mv['f'].get('s5') == '66.1' and mv['f'].get('s5combo') == '1-2-10' and mv['f'].get('s1') == '48.4' and mv['f'].get('s10combo') == '10-2-7',
              f'白い 四角を 1番に → 入力欄 3連単5位 {mv["f"].get("s5")}（{mv["f"].get("s5combo")}）・「読めなかった」に 組番なし')
        check(not errs, f'ページの エラー なし（{errs[:2]}）')
        b.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)
print('FAILS', len(fails), fails)
sys.exit(1 if fails else 0)
