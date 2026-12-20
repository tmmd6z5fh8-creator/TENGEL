# 第4.256版（APP_VER 2026.12.01-1）のテスト
#   python3 test_v256.py
#   まさちゃん 2026/12/01 08:41「やって！ web版で読み取れなかったことが一度も無いのにアプリ版からいきなり何度も起きてる。無くして」・
#   08:43「アプリ内データの容量は空きを少し増やしたから、レース判定が問題なく動くために必要なことを(単勝5連勝も含めて)入れて！」
#   ① 3連単の 表で 組番が 欠けた 行（pwa_shim.js の holeFix）：四角の 中の 数字 だけを 白地に 黒い 字で 並べた きれいな 画像を 読む →
#      まだ 欠けた 1位・5位・10位の 行は 切り取って 大きく して 読む。枠の 色と 合わない 数は 入れない（読み直しても 合う 数が なければ 消す）
#   ② 判定に いる 項目（R・距離・頭数・馬場・3連単の オッズ）が 欠けた とき（bandFix）：画像を 上・中・下に 分けて 1.5倍で 読み直す
#   ③ 判定画面・単勝5連勝の 入力で 読み込む（同じ 読み取り）
#   本物の Vision での たしかめは GitHub の Mac（ios/ci/selftest.js の ocrhole・ocrband・run.sh の HOLEPY）
import os, re, shutil, subprocess, sys, time, json
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails, errs = [], []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
ocr, shim, st, run = rd('ocr_local.js'), rd('pwa_shim.js'), rd('ios/ci/selftest.js'), rd('ios/ci/run.sh')

print('■ コード')
check('function wakuOf(v, n) {' in ocr and 'function lineAdd(base, extra) {' in ocr and 'function triPick(lines, spec) {' in ocr and 'wakuOf: wakuOf, lineAdd: lineAdd, triPick: triPick' in ocr
      and 'rk: Object.keys(byRank).map(function (k) { return [byRank[k].row, +k]; }),' in ocr and 'var nHead = D.n;' in ocr and 'D._nHead = nHead;' in ocr and ocr.index('var nHead = D.n;') < ocr.index('if (sc > 0 && merged.length + sc === D.n) D.n = merged.length;') and "rank: rk[f.ri] || null" in ocr
      and 'return !!(d.venue || d.r != null || d.dist || d.n || d.date); })' in ocr,      # 第4.317版：左右に 分けた 画像は 1つに まとめる（head: ds.some(...)）
      'ocr_local.js：枠番（wakuOf）・読み直しの 字を 足す（lineAdd）・行の 1着〜3着を 選ぶ（triPick）・triCells の 順位・画面の 頭数（_nHead）・見出しの ある 画像（head）')
check('function holeFix(all, d, log) {' in shim and 'function bandFix(all, d, log) {' in shim and 'function bandWant(d, log) {' in shim and "if (d._tanGap && d.horses && d.horses.length >= 4 && !(log && log.gaps > 0)) w.push('tan');" in shim
      and "p = p.then(function (d0) { return holeFix(all, d0, log); });" in shim and "p = p.then(function (d0) { return bandFix(all, d0, log); });" in shim
      and shim.index('return holeFix(all, d0, log)') < shim.index('return tanFix(all, d0, log)') < shim.index('if (noC(d0.s1)) want.push(1);') < shim.index('return bandFix(all, d0, log)')      # 第4.316版（2回目）：単勝の 表 → 3連単（1位・5位・10位）
      and "var HOLE_TRIES = [{ scale: 2 }, { scale: 3, fast: true, langs: ['en-US'] }];" in shim and 'var BANDS = [[0, 0.4], [0.3, 0.7], [0.6, 1]];' in shim
      and "window.TengelNative.readText(b64, { clean: true })" in shim and 'if (opt && opt.keepClean) log.keepClean = true;' in shim
      and "var wakuT = nCol >= 3 && nCol >= 0.6 * two.length && two.length - nCol <= 0.25 * two.length;" in shim and 'if (agree < 4 || dis > Math.max(1, 0.15 * agree)) ok = false;' in shim,
      'pwa_shim.js：読み直しの 順（白い 四角 → 欠けた 組番 → 3連単1位 → 馬場 → 上・中・下）・きれいな 画像は 1回・枠の 色の 表 だけ 色で しばる・頭数が 表と 合う ときだけ 枠の 色')
r = subprocess.run(['node', 'test_ocr_local.js'], capture_output=True, text=True, timeout=900)
nok = r.stdout.count('✅'); nng = r.stdout.count('❌')
check(r.returncode == 0 and nng == 0 and '枠番（wakuOf）：12頭 1,2,3,4,5,5,6,6,7,7,8,8' in r.stdout and 'triPick：列ごとに 数を 1つ' in r.stdout and '縦に 長い 画像 n_spat_trx）：5位の 黒い 四角の「2」' in r.stdout,
      f'test_ocr_local.js：{nok} OK・{nng} NG（読み直しの 道具・本物の Vision の 縦に 長い 画像）')
check("await step(R, 'ocrhole', async function () {" in st and "await step(R, 'ocrband', async function () {" in st and "\nHOLEPY='" in run and 'say "   ocr hole: $(python3 -c "$HOLEPY"' in run,
      'GitHub の Mac：selftest.js の ocrhole・ocrband・run.sh の HOLEPY（本物の Vision で わざと 字を消して もどるか）')

print('■ アプリ（App Store版を localhost でアプリ版として 開く）')
from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v256'); PORT = 8896; APP = f'http://localhost:{PORT}/APP/'
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL,
               env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read()
os.makedirs(os.path.join(SRV, 'APP', '__t'))
for _n in ('n_spat_top', 'n_spat_tan', 'n_spat_tri', 'n_spat_trx'): shutil.copy(f'testdata/ocr/{_n}.jpg', os.path.join(SRV, 'APP', '__t', _n + '.jpg'))      # 架空の 見本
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


# 架空の 見本の 三連単（make_mock.py の SPAT_TRI：人気の 順）
TRUE = [[10, 2, 1], [10, 1, 2], [2, 10, 1], [2, 1, 10], [1, 2, 10], [1, 2, 3], [2, 1, 3], [10, 2, 5], [1, 10, 2], [10, 2, 7]]
LV = json.load(open('testdata/ocr/n_spat_tri_vision.json', encoding='utf8'))['lines']        # 本物の Vision（CI run 235）：三連単の 画像
LX = json.load(open('testdata/ocr/n_spat_trx_vision.json', encoding='utf8'))['lines']        # 本物の Vision（CI run 237）：縦に 長い 画像（三連複の 下に 三連単）
LTOP, LTAN = [json.load(open(f'testdata/ocr/{n}.json', encoding='utf8'))['lines'] for n in ('n_spat_top', 'n_spat_tan')]
# Vision の かわり（テスト）：きれいな 画像（PNG）の 黒い 字の かたまりを 行（上から）・列（はばの 3分の1 ずつ）で 見つけて、その 所に 正しい 数（truth：欠けた 行の 順）を 返す。
#   字の 位置は 本物の 画像から（行・列の 並べ方と 位置の もどし方を たしかめる）
SETUP = """() => {
  window.__cleanRead = async function (b64, truth) {
    const im = new Image(); await new Promise((ok, ng) => { im.onload = ok; im.onerror = ng; im.src = 'data:image/png;base64,' + b64; });
    const W = im.naturalWidth, H = im.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0); const D = g.getImageData(0, 0, W, H).data, dark = (x, y) => D[(y * W + x) * 4] < 128;
    const rows = []; let st = -1;
    for (let y = 0; y <= H; y++) { let k = false; if (y < H) for (let x = 0; x < W; x++) if (dark(x, y)) { k = true; break; } if (k && st < 0) st = y; if (!k && st >= 0) { rows.push([st, y - 1]); st = -1; } }
    const lines = [];
    rows.forEach((b, i) => {
      const hh = b[1] - b[0] + 1, cl = []; let s0 = -1, last = -1e9;
      for (let x = 0; x < W; x++) { let k = false; for (let y = b[0]; y <= b[1]; y++) if (dark(x, y)) { k = true; break; } if (!k) continue; if (s0 >= 0 && x - last > 0.5 * hh) { cl.push([s0, last]); s0 = -1; } if (s0 < 0) s0 = x; last = x; }
      if (s0 >= 0) cl.push([s0, last]);
      const tr = truth[i] || [];
      cl.forEach(q => { const j = Math.min(2, Math.floor(3 * (q[0] + q[1]) / 2 / W)), t = tr[j]; if (t != null) lines.push({ text: String(t), x: q[0] / W, y: b[0] / H, w: (q[1] - q[0] + 1) / W, h: hh / H }); });
    });
    window.__cleanSeen.push({ w: W, h: H, rows: rows.length });
    return { ok: true, lines, w: W, h: H, ms: 60 };
  };
  const T = window.TengelNative, orig = T.readText;
  window.__calls = []; window.__cleanSeen = []; window.__cleanTruth = [];
  T.readText = function (b64, opt) {
    if (opt && opt.clean) { window.__calls.push('clean'); return window.__cleanRead(b64, window.__cleanTruth); }
    if (opt) window.__calls.push(opt.crop ? 'crop' : 'opt');
    return orig.apply(this, arguments);
  };
}"""
# 切り取って 読む（crop）の かわり：その 所に ある 三連単の 行の 正しい 数（行の まん中・列の まん中：triCells）。mode＝'none'（何も 読めない）・'band'（見出しの 字）
CROP = """([mode, lines, truth, wrong]) => {
  const T = TengelOCR.triCells(lines), rows = T ? T.rows.map((r, i) => ({ y: r.y, h: r.h, cells: r.cells.map((c, j) => ({ x: c.x, t: (wrong && wrong[i] && wrong[i][j] != null) ? wrong[i][j] : (truth[i] || [])[j] })) })) : [];
  window.__ocrCrop = function (opt) {
    const c = opt.crop, out = [];
    if (!c || mode === 'none') return { ok: true, lines: [], w: 1170, h: 2532, ms: 40 };
    if (mode === 'band') return { ok: true, lines: window.__bandSrc.filter(l => { const yc = l.y + l.h / 2; return yc >= c[1] && yc <= c[1] + c[3]; }), w: 1170, h: 2532, ms: 40 };
    rows.forEach(r => { if (r.y >= c[1] && r.y <= c[1] + c[3]) r.cells.forEach(q => { if (q.t != null) out.push({ text: String(q.t), x: q.x - 0.012, y: r.y - r.h / 2, w: 0.024, h: r.h }); }); });
    return { ok: true, lines: out, w: 1170, h: 2532, ms: 40 };
  };
}"""
SJ = """async ([names, lines, truth]) => { const S = await window.claude.use('sample'), fs = [];
  for (const n of names) { const r = await fetch('__t/' + n + '.jpg', { cache: 'no-store' }); fs.push(new File([await r.blob()], n + '.jpg', { type: 'image/jpeg' })); }
  window.__ocrLines = lines; window.__ocrRe = []; window.__calls = []; window.__cleanSeen = []; window.__cleanTruth = truth || [];
  const d = await S.json('', { images: fs, keepClean: true }); const P = x => x ? (x.combo || '') + '/' + x.odds : null;
  let px = null;
  if (d._re && d._re.cleanImg) { const im = new Image(); await new Promise(ok => { im.onload = ok; im.onerror = ok; im.src = 'data:image/png;base64,' + d._re.cleanImg; });
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const D = g.getImageData(0, 0, c.width, c.height).data; let k = 0, col = 0; for (let i = 0; i < D.length; i += 4) { if (D[i] < 128) k++; if (Math.max(D[i], D[i + 1], D[i + 2]) - Math.min(D[i], D[i + 1], D[i + 2]) > 30) col++; }
    px = { w: c.width, h: c.height, dark: k, color: col }; }
  return { s1: P(d.s1), s5: P(d.s5), s10: P(d.s10), n: d.n, r: d.r, dist: d.dist, baba: d.baba, hs: (d.horses || []).length, t5: ((d.horses || []).find(h => h.no === 5) || {}).tan || null, box: d._re && d._re.fix && d._re.fix.box || null, hole: d._re && d._re.fix && d._re.fix.hole || null,
    band: d._re && d._re.fix && d._re.fix.band || null, tri: d._re && d._re.fix && d._re.fix.tri || null, calls: window.__calls.slice(), crops: window.__ocrRe.length, seen: window.__cleanSeen.slice(), px }; }"""
HX = [TRUE[2], TRUE[4], TRUE[5], TRUE[8]]       # 縦に 長い 画像：白い 四角を 1番に した あと 欠けて いる 行（3位・5位・6位・9位）
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True)
        ctx.add_init_script(FAKE); ctx.expose_binding('__saveBackup', lambda s, t: None); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
        ctx.route('**/__native/autobackup.json', lambda route: route.fulfill(status=404, body='not found'))
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_function(GATE_GONE, timeout=10000); pg.wait_for_timeout(400)
        pg.evaluate("TengelFx.set({ effects: false })"); pg.evaluate(SETUP)

        print('■ ① 3連単の 欠けた 組番（縦に 長い 画像：GitHub の Mac run 237の 本物の Vision の 字）')
        pg.evaluate(CROP, ['none', LX, TRUE, None])
        o1 = pg.evaluate(SJ, [['n_spat_trx'], [LX], HX]); print('   ', {k: o1[k] for k in ('s1', 's5', 's10', 'box', 'hole', 'calls', 'seen', 'px')})
        h1 = o1['hole'] or {}
        check(o1['s1'] == '10-2-1/48.4' and o1['s5'] == '1-2-10/66.1' and o1['s10'] == '10-2-7/82.5' and (o1['box'] or {}).get('set') == 5
              and h1 == {'rows': 4, 'cells': 4, 'clean': 4, 'crop': 0, 'cut': 0, 'left': 0, 'calls': 1, 'waku': 'kind'} and o1['calls'] == ['clean'] and o1['crops'] == 0,
              f'白い 四角を 1番に（5つ）→ まだ 欠けた 4行は きれいな 画像 1回で うまる → 5位 {o1["s5"]}（{h1}・読み直し {o1["calls"]}）')
        px = o1['px'] or {}; sn = (o1['seen'] or [{}])[0]
        check(px.get('dark', 0) > 500 and px.get('color', 1) == 0 and sn.get('rows') == 4 and 150 <= px.get('w', 0) <= 1400 and px.get('h', 0) < 1600 and px.get('w', 0) < px.get('h', 0) * 1.2,
              f'きれいな 画像：白地に 黒い 字 だけ（色なし）・欠けた 4行が 上から 並ぶ（{px}・行 {sn.get("rows")}）')
        # 読めなかった ことに する（きれいな 画像で 何も 読めない）→ 1位・5位・10位の 行は 切り取って 大きく して 読む
        pg.evaluate(CROP, ['rows', LX, TRUE, None])
        o2 = pg.evaluate(SJ, [['n_spat_trx'], [LX], []]); h2 = o2['hole'] or {}
        check(o2['s5'] == '1-2-10/66.1' and h2.get('clean') == 0 and h2.get('crop') == 1 and h2.get('left') == 3 and h2.get('calls') == 2 and o2['calls'] == ['clean', 'crop'] and h2.get('cut') == 1,
              f'きれいな 画像で 読めない → 5位の 行を 切り取って 読む（1回）→ 5位 {o2["s5"]}・ほかの 欠けた 行（3位・6位・9位）はそのまま・9位の「0」は 消す（{h2}）')
        pg.evaluate(CROP, ['none', LX, TRUE, None])
        o3 = pg.evaluate(SJ, [['n_spat_trx'], [LX], []]); h3 = o3['hole'] or {}
        check(o3['s5'] == '/66.1' and o3['s1'] == '10-2-1/48.4' and h3.get('calls') == 3 and o3['calls'] == ['clean', 'crop', 'crop'] and h3.get('left') == 4,
              f'どちらでも 読めない → 5位は オッズ だけ（組番は 手で：{o3["s5"]}）・読み直しは 3回まで（{o3["calls"]}）')

        print('■ ① 枠の 色と 合わない 数（頭数が わかる とき）')
        TRX = pg.evaluate("(L) => TengelOCR.triCells(L).rows.map(r => ({ rank: r.rank, li: r.cells.map(c => c.li) }))", LX)
        li10 = next(r['li'][2] for r in TRX if r['rank'] == 10); li8 = next(r['li'][2] for r in TRX if r['rank'] == 8)
        LXw = [dict(l) for l in LX]; LXw[li10]['text'] = '9'; LXw[li8]['text'] = '13'      # 10位の 緑の「7」を「9」（橙の 枠）・8位の 黄色の「5」を「13」（12頭の 外）
        HW = [TRUE[2], TRUE[4], TRUE[5], TRUE[7], TRUE[8], TRUE[9]]
        pg.evaluate(CROP, ['none', LXw, TRUE, None])
        o4 = pg.evaluate(SJ, [['n_spat_top', 'n_spat_trx'], [LTOP, LXw], HW]); h4 = o4['hole'] or {}
        print('   ', {k: o4[k] for k in ('s1', 's5', 's10', 'n', 'hole', 'calls')})
        check(o4['n'] == 12 and o4['s10'] == '10-2-7/82.5' and o4['s5'] == '1-2-10/66.1' and h4.get('waku') == 'n' and h4.get('rows') == 6 and h4.get('clean') == 6 and h4.get('cut') == 0,
              f'12頭：「9」（緑の 四角）・「13」→ 読み直しの「7」「5」に 直す → 10位 {o4["s10"]}（{h4}）')
        # 読み直しても 同じ まちがい（「9」「13」）→ 入れない（消す）
        HW2 = [TRUE[2], TRUE[4], TRUE[5], [10, 2, 13], TRUE[8], [10, 2, 9]]
        o5 = pg.evaluate(SJ, [['n_spat_top', 'n_spat_trx'], [LTOP, LXw], HW2]); h5 = o5['hole'] or {}
        check(o5['s10'] == '/82.5' and h5.get('cut') == 2 and h5.get('waku') == 'n' and o5['s5'] == '1-2-10/66.1' and o5['s1'] == '10-2-1/48.4',
              f'読み直しても「9」「13」→ 枠の 色と 合わない 数は 入れない（消す：{h5.get("cut")}つ）→ 10位は オッズ だけ（{o5["s10"]}：まちがった 組番を入れない）')
        # 頭数なし：色の 四角どうしの まちがい（「7」→「9」）は わからない（白い 四角と 色の 四角 だけ 見る）
        o6 = pg.evaluate(SJ, [['n_spat_trx'], [LXw], HX]); h6 = o6['hole'] or {}
        check(h6.get('waku') == 'kind' and o6['s10'] == '10-2-9/82.5' and h6.get('rows') == 4 and o6['s5'] == '1-2-10/66.1',
              f'頭数が わからないときは 色の 四角どうしの 読みまちがいは 見つけられない（10位 {o6["s10"]}・{h6.get("waku")}）※「13」は18までなので 直さない')
        # 画面の 頭数が この 表と 合わない（16頭：1枠に 2頭）→ 頭数の 枠の 色は 使わない（白い 四角と 色の 四角 だけ）
        L16 = LV + [{'text': 'ダート2000m 16頭', 'x': 0.3, 'y': 0.05, 'w': 0.4, 'h': 0.016}]
        H16 = [TRUE[2], TRUE[3], TRUE[4], TRUE[5], TRUE[6]]
        pg.evaluate(CROP, ['none', LV, TRUE, None])
        o7 = pg.evaluate(SJ, [['n_spat_tri'], [L16], H16]); h7 = o7['hole'] or {}
        print('   ', {k: o7[k] for k in ('s1', 's5', 's10', 'n', 'box', 'hole', 'calls')})
        check(o7['n'] == 16 and not o7['box'] and h7.get('waku') == 'kind' and o7['s5'] == '1-2-10/66.1' and o7['s1'] == '10-2-1/48.4' and o7['s10'] == '10-2-7/82.5' and h7.get('cut') == 0
              and h7.get('rows') == 5,
              f'16頭（表と 合わない・白い 四角を 1番と 決めない）→ 欠けた 5行（4位の 白い 四角の「11」も）を きれいな 画像で 読む → 5位 {o7["s5"]}（{h7}）')
        o8 = pg.evaluate(SJ, [['n_spat_tri'], [L16], []]); h8 = o8['hole'] or {}
        check(o8['s5'] == '/66.1' and o8['s1'] == '10-2-1/48.4' and o8['s10'] == '10-2-7/82.5' and h8.get('cut') == 1,
              f'16頭・読み直しで 読めない → 白い 四角の「11」は 消す（{h8.get("cut")}つ）・5位は オッズ だけ（{o8["s5"]}）')

        print('■ ② 判定に いる 項目が 欠けた（上・中・下に 分けて 読み直す）')
        drop = lambda l: (l['text'] == '12R' and l['y'] > 0.2) or 'ダート2000m' in l['text'] or '馬場状態' in l['text']
        LT2 = [l for l in LTOP if not drop(l)]
        pg.evaluate("(L) => { window.__bandSrc = L; }", LTOP); pg.evaluate(CROP, ['band', LV, TRUE, None])
        o9 = pg.evaluate(SJ, [['n_spat_top'], [LT2], []]); b9 = o9['band'] or {}
        print('   ', {k: o9[k] for k in ('r', 'dist', 'n', 'baba', 'band', 'calls')})
        check(o9['r'] == 12 and o9['dist'] == 2000 and o9['n'] == 12 and o9['baba'] == '重' and b9.get('want') == ['r', 'dist', 'n', 'baba'] and b9.get('got') == ['r', 'dist', 'n', 'baba']
              and b9.get('calls') == 3 and b9.get('add') == 3 and o9['calls'] == ['crop'] * 3,
              f'R・距離・頭数・馬場の 字を 読めなかった → 上・中・下を 1.5倍で 読み直す（3回）→ {o9["r"]}R・{o9["dist"]}m・{o9["n"]}頭・{o9["baba"]}（足した 字 {b9.get("add")}：重なる 字は 足さない）')
        re_ = pg.evaluate("() => window.__ocrRe.map(o => [o.crop.map(v => Math.round(v * 100) / 100), o.scale])")
        check(re_ == [[[0, 0, 1, 0.4], 1.5], [[0, 0.3, 1, 0.4], 1.5], [[0, 0.6, 1, 0.4], 1.5]], f'読み直す 所：上（0〜0.4）・中（0.3〜0.7）・下（0.6〜1）を1.5倍（{re_}）')
        pg.evaluate(CROP, ['none', LV, TRUE, None])
        o10 = pg.evaluate(SJ, [['n_spat_top'], [LT2], []]); b10 = o10['band'] or {}
        check(o10['r'] is None and o10['dist'] is None and b10.get('got') == [] and b10.get('calls') == 3, f'読み直しでも 読めない → 入れない（R {o10["r"]}・距離 {o10["dist"]}：「読めなかった」で 知らせる）')
        # 3連単の オッズが 欠けた（5位の 行が まるごと 読めない）→ 3連単の 表の 画像を 読み直す
        r5 = next(r for r in pg.evaluate("(L) => TengelOCR.triCells(L).rows.map(r => ({ rank: r.rank, y: r.y }))", LV) if r['rank'] == 5)
        LV5 = [l for l in LV if abs(l['y'] + l['h'] / 2 - r5['y']) > 0.012]
        pg.evaluate("(L) => { window.__bandSrc = L; }", LV); pg.evaluate(CROP, ['band', LV, TRUE, None])
        o11 = pg.evaluate(SJ, [['n_spat_tri'], [LV5], []]); b11 = o11['band'] or {}
        check(o11['s5'] == '1-2-10/66.1' and b11.get('want') == ['s5'] and b11.get('got') == ['s5'] and (b11.get('box') or {}).get('set', 0) >= 1 and o11['s1'] == '10-2-1/48.4' and o11['s10'] == '10-2-7/82.5',
              f'5位の 行が まるごと 読めない → 3連単の 画像を 上・中・下で 読み直す → 5位の 行（白い 四角の「1」は 読めない）→ 白い 四角も 見て 5位 {o11["s5"]}（{b11}）')
        # 単勝の 表の 中で 行が まるごと 読めない（4番人気の 5番 6.9）→ 単勝の 表の 画像を 読み直す
        LTAN4 = [l for l in LTAN if abs(l['y'] - 0.383) > 0.004]
        pg.evaluate("(L) => { window.__bandSrc = L; }", LTAN); pg.evaluate(CROP, ['band', LV, TRUE, None])
        o13 = pg.evaluate(SJ, [['n_spat_top', 'n_spat_tan'], [LTOP, LTAN4], []]); b13 = o13['band'] or {}
        check(b13.get('want') == ['tan'] and b13.get('got') == ['tan'] and b13.get('imgs') == 1 and b13.get('calls') == 3 and o13['n'] == 12 and o13['hs'] == 12 and o13['t5'] == 6.9,
              f'単勝の 表の 中で 1行 まるごと 読めない（11頭・行の すき間）→ 単勝の 表の画像を 上・中・下で 読み直す → {o13["hs"]}頭（5番 {o13["t5"]}・{b13}）')
        pg.evaluate(CROP, ['none', LV, TRUE, None])
        o14 = pg.evaluate(SJ, [['n_spat_tan'], [LTAN4], []]); b14 = o14['band'] or {}
        #   第4.316版（2回目）：表の 行が 抜けて いる ときは 馬の 数（11）を 頭数に しない（本当は 12頭：入力で「読めなかった：頭数」）
        check(b14.get('want') == ['tan'] and b14.get('got') == [] and o14['hs'] == 11 and o14['n'] is None,
              f'読み直しでも 読めない → 11頭の まま・頭数は 入れない（{o14["n"]}：入力で「読めなかった：頭数・単勝の5番」：{b14}）')
        # 欠けて いない → 読み直さない（時間を 使わない）
        pg.evaluate(CROP, ['none', LV, TRUE, None])
        o12 = pg.evaluate(SJ, [['n_spat_top', 'n_spat_tan', 'n_spat_tri'], [LTOP, LTAN, LV], []]); h12 = o12['hole'] or {}
        check(o12['s5'] == '1-2-10/66.1' and o12['calls'] == [] and o12['crops'] == 0 and h12.get('rows') == 0 and not o12['band'] and o12['n'] == 12 and o12['baba'] == '重',
              f'3枚 いっしょ（白い 四角を 1番に したあと 欠けて いない）→ 読み直さない（{o12["calls"]}・{h12}）')

        print('■ ③ 判定画面・単勝5連勝の 入力で 読み込む')
        def load_files(names, lines, truth, mode='none', src=None):
            if src is not None: pg.evaluate("(L) => { window.__bandSrc = L; }", src)
            pg.evaluate(CROP, [mode, LX, TRUE, None])
            pg.evaluate("([L, T]) => { window.__ocrLines = L; window.__ocrRe = []; window.__calls = []; window.__cleanTruth = T; document.getElementById('ocrMsg').textContent = ''; }", [lines, truth])
            pg.set_input_files('#ocrFile', [os.path.join('testdata', 'ocr', n + '.jpg') for n in names])
            pg.wait_for_function("() => (document.getElementById('ocrMsg').innerText || '').includes('読み取った')", timeout=30000); pg.wait_for_timeout(1200)
            return pg.evaluate("() => document.getElementById('ocrMsg').innerText")
        pg.evaluate("() => document.querySelector('.tabbar button[data-tab=judge]').click()"); pg.wait_for_timeout(400)
        m1 = load_files(['n_spat_top', 'n_spat_trx'], [LTOP, LX], HX)
        f1 = pg.evaluate("JSON.parse(localStorage.getItem('tengel.form') || '{}')")
        check('組番' not in m1 and f1.get('s5combo') == '1-2-10' and f1.get('s5') == '66.1' and f1.get('s1combo') == '10-2-1' and f1.get('s10combo') == '10-2-7' and f1.get('r') == '12' and f1.get('baba') == '重',
              f'判定画面：見出し＋縦に 長い 三連単の 画像 → 3連単5位 {f1.get("s5combo")}（{f1.get("s5")}）・「読めなかった」に 組番なし（{m1[:70]!r}）')
        pg.evaluate("() => document.querySelector('.tabbar button[data-tab=win5]').click()"); pg.wait_for_timeout(500)
        pg.locator('#w5Races [data-w5act=edit][data-i="0"]').click(); pg.wait_for_timeout(500)
        m2 = load_files(['n_spat_top', 'n_spat_trx'], [LTOP, LX], HX)
        w5 = pg.evaluate("() => { const w = JSON.parse(localStorage.getItem('tengel.win5') || '{}'); return (w.races || [])[0] && w.races[0].form || null; }") or {}
        check('組番' not in m2 and w5.get('s5combo') == '1-2-10' and w5.get('s1combo') == '10-2-1' and w5.get('r') == '12' and w5.get('n') == '12' and w5.get('baba') == '重',
              f'単勝5連勝の ①レース目：同じ 読み取り → 3連単5位 {w5.get("s5combo")}・{w5.get("venue")}{w5.get("r")}R {w5.get("n")}頭 {w5.get("baba")}（{m2[:60]!r}）')
        check(not errs, f'ページの エラー なし（{errs[:2]}）')
        b.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)
print('FAILS', len(fails), fails)
sys.exit(1 if fails else 0)
