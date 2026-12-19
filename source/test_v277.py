# 第4.277版（2026.12.08-2）の テスト：画像の 読み取りの 距離（3けた）
#   まさちゃん 2026/12/08 18:20「レース読み込みで900m代の場合、mを読み込めないことがある 原因を明確にして改善して！」
#   原因：ocr_local.js の 距離の 読み方が「1〜2けた ＋（,）＋ 3けた」＝ 4けた だけ（「ダ」の あとの 数も 4けた・1000 以上 だけ）
#         → 900m・820m など 3けたの 距離（800〜999m）は 一度も 読めず、距離が 空（コースも 空）の まま だった
#   直し：3けたも 読む（800〜4000m の 間 だけ）・前に 数字・「,」・「.」が ある 時は 読まない・「ダート」の 読みまちがい（ダ一ト など）と「m」→「rn」も 読む
#   python3 test_v277.py
import json, os, re, shutil, subprocess, sys, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails, errs = [], []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c:
        fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
print('■ ① 距離の 読み方（ocr_local.js）')
ocr = rd('ocr_local.js')
check("var SURF = '(ダ\\\\s*[ーｰ一\\\\-~]?\\\\s*[トド卜]|ダ|芝|障\\\\s*害|障)';" in ocr
      and "var dre = new RegExp('(^|[^\\\\d,.])' + SURF + '?\\\\s*(\\\\d{1,2}[,.]\\\\d{3}|\\\\d{3,4})\\\\s*(?:m|M|ｍ|rn|メートル)(?![a-zA-Z])', 'gm');" in ocr      # 第4.316版：「1.600m」（くぎりの「,」が「.」）も
      and "var dist = +m[3].replace(/[,.]/, '');" in ocr and 'if (dist >= 800 && dist <= 4000) { H.dist = dist; if (m[2])' in ocr
      and "new RegExp('(^|[^\\\\d,.])(ダ\\\\s*[ーｰ一\\\\-~]?\\\\s*[トド卜]|ダ|芝)\\\\s*(\\\\d{3,4})(?![\\\\d,.])', 'm')" in ocr and 'if (d2 >= 800 && d2 <= 4000)' in ocr
      and '(\\d{1,2},?\\d{3})' not in ocr and "(\\d{4})(?!\\d)" not in ocr and '「レース読み込みで900m代の場合、mを読み込めないことがある 原因を明確にして改善して！」' in ocr
      and "if (/ダ\\s*[ーｰ一\\-~]\\s*[トド卜]/.test(text)) H.surface = 'ダ';" in ocr,
      'ocr_local.js：3けたの 距離も 読む（800〜4000m）・前に 数字や「,」「.」が ある 時は 読まない・ダートの 読みまちがいと「rn」も 読む（4けた だけの 形は ない）')
check('(?<' not in ocr.split("var SURF = ")[1].split('// 馬場（')[0], '後ろ読み（iOS 16.3 までの Safari が 読めない 形）は 使わない')

print('■ ② 読んだ 字から（node：ocr_local.js）')
JS = r'''
const O = require('./ocr_local.js');
const one = t => O.parse([[{ text: 'テンゲル賞', x: 0.05, y: 0.05, w: 0.6, h: 0.02 }, { text: t, x: 0.05, y: 0.08, w: 0.6, h: 0.02 }]]);
const T = JSON.parse(process.argv[1]); const out = {};
for (const t of T) { const r = one(t); out[t] = [r.dist, r.surface]; }
const Q = O.parse([JSON.parse(require('fs').readFileSync('testdata/ocr/q_spat_900.json', 'utf8')).lines]);
out.__q = [Q.venue, Q.r, Q.date, Q.dist, Q.surface, Q.n, Q.baba, Q.start, (Q.horses || []).length];
console.log(JSON.stringify(out));
'''
OK = {'ダート900m': [900, 'ダ'], 'ダ900m': [900, 'ダ'], '芝 820m': [820, '芝'], '900m': [900, None], '発走予定時刻：20:50　ダート900m　12頭': [900, 'ダ'],
      'ダ一ト900m': [900, 'ダ'], 'ダ-ト 900m': [900, 'ダ'], '900ｍ': [900, None], '９００ｍ': [900, None], 'ダート900rn': [900, 'ダ'], 'ダ 920m': [920, 'ダ'],
      'ダ1400m': [1400, 'ダ'], '芝 1,600m': [1600, '芝'], '1200m': [1200, None], '20:50ダート900m': [900, 'ダ'], 'ダ900': [900, 'ダ']}
NO = ['12900m', '残り600m', '600m', '単勝 900', '900円', '300m']      # 第4.316版：「1.900m」は くぎりの「,」が「.」に 読めた 距離（test_ocr_apps.js・test_ocr_local.js）
r = subprocess.run(['node', '-e', JS, json.dumps(list(OK) + NO, ensure_ascii=False)], capture_output=True, text=True, timeout=120)
res = json.loads(r.stdout or '{}')
bad = [t for t, (d, s) in OK.items() if not (res.get(t, [None])[0] == d and (s is None or res[t][1] == s))]
check(r.returncode == 0 and not bad, f'3けた・4けたの 距離 {len(OK)}こ → 距離と コース（ちがった もの：{[(t, res.get(t)) for t in bad]}）')
fp = [t for t in NO if res.get(t, [None])[0] is not None]
check(r.returncode == 0 and not fp, f'距離に しない {len(NO)}こ（大きな 数の 一部・800m より 下・m の ない 数）（ちがった もの：{fp}）')
q = res.get('__q') or []
check(q[:8] == ['川崎', 2, '2026-12-08', 900, 'ダ', 12, '良', '15:10'], f'架空の 画面 q_spat_900（ダート900m）→ {q}')
old = subprocess.run(['git', 'show', 'd68ac6ca:source/ocr_local.js'], capture_output=True, text=True).stdout      # 第4.276版（直す 前）の 読み方
check('var dre = /(ダート|ダ|芝|障害|障)?' in old, '前の 版（第4.276版）の ocr_local.js を 出せた')
if 'var dre = /(ダート|ダ|芝|障害|障)?' in old:
    open('/tmp/_ocr_old_v277.js', 'w', encoding='utf8').write(old)
    r2 = subprocess.run(['node', '-e', JS.replace("require('./ocr_local.js')", "require('/tmp/_ocr_old_v277.js')"), json.dumps(['ダート900m', 'ダ1400m'], ensure_ascii=False)], capture_output=True, text=True, timeout=120)
    o2 = json.loads(r2.stdout or '{}')
    check(o2.get('ダート900m', [1])[0] is None and o2.get('ダ1400m', [0])[0] == 1400 and (o2.get('__q') or [0, 0, 0, 1])[3] is None,
          f'前の 版の 読み方（4けた だけ）は「ダート900m」も 架空の 画面も 距離が 空（{o2.get("ダート900m")}・{(o2.get("__q") or [None] * 4)[3]}）＝ 原因の たしかめ')

print('■ ③ test_ocr_local.js と GitHub の Mac')
st, run, mk = rd('ios/ci/selftest.js'), rd('ios/ci/run.sh'), rd('testdata/ocr/make_mock.py')
r = subprocess.run(['node', 'test_ocr_local.js'], capture_output=True, text=True, timeout=900)
nok = r.stdout.count('✅'); nng = r.stdout.count('❌')
check(r.returncode == 0 and nng == 0 and '■ 第4.277版：3けたの 距離（900m など）も 読む' in r.stdout, f'test_ocr_local.js：{nok} OK・{nng} NG（第4.277版の 3けたの 距離）')
check("await step(R, 'ocr900', async function () {" in st and "fetch('__selftest/q_spat_900.jpg'" in st and "\nD9PY='" in run
      and 'o.get("dist") == 900 and o.get("surface") == "ダ"' in run and 'say "   ocr 900m: $(python3 -c "$D9PY"' in run
      and "'q_spat_900': page_q_900()" in mk and 'ダート900m　12頭' in mk
      and all(os.path.exists(p) for p in ('testdata/ocr/q_spat_900.jpg', 'testdata/ocr/q_spat_900.json', 'ios/ci/ocr/q_spat_900.jpg'))
      and open('testdata/ocr/q_spat_900.jpg', 'rb').read() == open('ios/ci/ocr/q_spat_900.jpg', 'rb').read(),
      'GitHub の Mac：架空の 画面（q_spat_900：ダート900m）を 本物の Vision で 読む（ocr900）→ 川崎 2R 900m ダ 12頭 良')

print('■ ④ アプリ（App Store版を localhost でアプリ版として 開く）：読み込む → 判定の 入力')
from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v277'); PORT = 8899; APP = f'http://localhost:{PORT}/APP/'
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL,
               env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read()
assert "window.__NATIVE = location.protocol === 'tengel:';" in html
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
check("(\\\\d{1,2}[,.]\\\\d{3}|\\\\d{3,4})" in html or "(\\d{1,2}[,.]\\d{3}|\\d{3,4})" in html, 'アプリの ページ（index.html）に 新しい 距離の 読み方が 入る（第4.316版：「1.600m」も）')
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


LQ = json.load(open('testdata/ocr/q_spat_900.json', encoding='utf8'))['lines']
DI = next(i for i, l in enumerate(LQ) if 'ダート900m' in l['text'])
var = lambda t: [dict(l, text=l['text'].replace('ダート900m', t)) if i == DI else l for i, l in enumerate(LQ)]
JPG = os.path.join('testdata', 'ocr', 'q_spat_900.jpg')
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True)
        ctx.add_init_script(FAKE); ctx.expose_binding('__saveBackup', lambda s, t: None); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
        ctx.route('**/__native/autobackup.json', lambda route: route.fulfill(status=404, body='not found'))
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_function(GATE_GONE, timeout=10000); pg.wait_for_timeout(400)
        pg.evaluate("TengelFx.set({ effects: false })")
        pg.wait_for_function("() => window.TengelWallet && TengelWallet.total", timeout=20000)
        if pg.evaluate('TengelWallet.total()') < 10 * pg.evaluate('TengelWallet.COST.read'):
            pg.evaluate("TengelWallet.grant('test-v277', 10 * TengelWallet.COST.read, 'テストの 足し')"); pg.wait_for_timeout(300)
        pg.evaluate("() => document.querySelector('.tabbar button[data-tab=judge]').click()"); pg.wait_for_timeout(400)

        def set_form(venue, r, start, dist):
            pg.locator('#fVenue').fill(venue); pg.locator('#fVenue').dispatch_event('input')
            pg.locator('#fDate').fill('2026-12-08'); pg.locator('#fDate').dispatch_event('input')
            pg.select_option('#fR', r); pg.locator('#fR').dispatch_event('input')
            pg.locator('#fStart').fill(start); pg.locator('#fStart').dispatch_event('input')
            pg.locator('#fDist').fill(dist); pg.locator('#fDist').dispatch_event('input'); pg.wait_for_timeout(400)

        def read(lines):
            pg.evaluate("(L) => { window.__ocrAskManual = true; window.__ocrLines = [L]; window.__ocrRe = []; window.__ocrCrop = null; document.getElementById('ocrMsg').textContent = ''; }", lines)
            pg.set_input_files('#ocrFile', [JPG]); ask = ''
            for _ in range(80):
                pg.wait_for_timeout(250)
                go = pg.locator('#ocrMsg [data-ocrask=go]')
                if go.count() and not ask:
                    ask = pg.evaluate("() => document.querySelector('#ocrMsg [data-k=ocrask]').innerText"); go.first.click(); pg.wait_for_timeout(300)
                if '読み取った' in (pg.evaluate("() => document.getElementById('ocrMsg').innerText") or ''): break
            pg.wait_for_timeout(800)
            o = pg.evaluate("() => ({ msg: document.getElementById('ocrMsg').innerText, dist: document.getElementById('fDist').value, f: JSON.parse(localStorage.getItem('tengel.form') || '{}') })")
            o['ask'] = ask; pg.evaluate("() => { window.__ocrAskManual = false; }")
            return o

        miss = lambda o: (o['msg'].split('読めなかった：')[1][:60] if '読めなかった：' in o['msg'] else '')
        # 前の レースが 1400m（川崎 1R・発走 14:40）→ ダート900m の 画面（2R）
        for t in ('ダート900m', 'ダ一ト900m', 'ダート900rn', 'ダート 900 m'):
            set_form('川崎', '1', '14:40', '1400')
            o = read(var(t)); f = o['f']
            print('   ', repr(t), o['dist'], f.get('surface'), f.get('r'), f.get('n'), f.get('baba'), '| ask', o['ask'][:60].replace('\n', ' '), '| miss', miss(o))
            check(o['dist'] == '900' and f.get('dist') == '900' and f.get('surface') == 'ダ' and f.get('r') == '2' and f.get('n') == '12' and f.get('baba') == '良'
                  and f.get('venue') == '川崎' and '距離' not in miss(o) and '距離' not in o['ask'],
                  f'前が 1400m の 1R → 画面「{t}」の 2R → 距離 900・ダ・2R・12頭・良（{o["dist"]}・{f.get("surface")}・{f.get("r")}R）：「読めなかった：距離」は 出ない')
        # 同じ レースの 読み直し（900m の まま）
        o = read(LQ); f = o['f']
        check(o['dist'] == '900' and f.get('r') == '2' and '距離' not in miss(o), f'同じ レースを もう一度 読む → 900m の まま（{o["dist"]}）')
        check(not errs, f'ページの エラー なし（{errs[:2]}）')
        b.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)
print('FAILS', len(fails), fails)
sys.exit(1 if fails else 0)
