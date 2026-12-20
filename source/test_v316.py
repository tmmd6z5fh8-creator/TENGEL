# 第4.316版（2回目）の テスト：いろいろな アプリ・サイトの オッズ画面の 読み取り（アプリの 流れ ぜんぶ：pwa_shim.js の 読み直し）
#   まさちゃん 2026/12/19 20:14「一枚目〜三枚目、テンゲルで読み取れない … ユーザーは色々なソフトを使用する可能性があるから、どんなパターンでも解決できるようにして！」・20:15「このパターンとか！」
#   GitHub の Mac の 本物の Vision が 架空の 見本を 読んだ 字（testdata/ocr/v_vision_316.json）を 最初の 読み取りに 使い、切り取って 読み直す 所（readText の opt）は
#   画面に 本当に ある 字（見本の DOM の 字：testdata/ocr/v_*.json）を 返す にせものの 端末で、アプリの 判定画面に 入る 値を 見る
#   ① 公式サイトの 形：小さい 字の 馬番の 列が 読めない → 単勝の 表を 切り取り 大きく して 読み直す（tanFix）→ 8頭・頭数 8
#   ② 読み直しでも 読めない → まちがった 頭数（7頭）を 入れない
#   ③ ネットの 形：「右9頭曇の重」・3連単の 5位の 行の 四角が 読めない → 四角の 下の 名前から（単勝の 画面の 名前）
#   ④ 3連単の 画面 だけ（名前の 表が ない）：5位の 行を 切り取って 読み直す（triSpots の 5位）
#   python3 test_v316.py
import json, os, re, shutil, subprocess, sys, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
shim, ocr = rd('pwa_shim.js'), rd('ocr_local.js')
print('■ ファイル')
check('function tanFix(all, d, log)' in shim and 'var TAN_TRIES = [{ scale: 2 }, { scale: 3 }];' in shim and 'return tanFix(all, d0, log);' in shim,
      'pwa_shim.js：単勝の 表の 読み直し（tanFix：2倍・3倍・いちばん よく 読めた もの）')
check("if (best >= 6 && noC(d0.s5)) want.push(5); if (best >= 11 && noC(d0.s10)) want.push(10);" in shim, 'pwa_shim.js：3連単の 5位（6行 以上）・10位（11行 以上）も 読み直す（第4.317版：オッズ だけで 組の 読めない 順位も）')
check('function tanSpots(lines)' in ocr and 'function tanMend(lines, spot, got)' in ocr and 'function tanCol(rs, area)' in ocr and 'function triBest(rs, nmax, names)' in ocr
      and 'function nameCells(B, hs, names, pk)' in ocr and 'tanSpots: tanSpots, tanMend: tanMend' in ocr, 'ocr_local.js：読み直しの 所（tanSpots・tanMend・triSpots の 5位・10位）・四角の 下の 名前（nameCells）')
check('if (D.n == null && D.horses && D.horses.length >= 4 && !D._tanGap) D.n = D.horses.length;' in ocr, 'ocr_local.js：表の 行が 抜けて いる ときは 馬の 数を 頭数に しない')
check('function tanAgree(oldL, newL)' in ocr and 'tanAgree: tanAgree' in ocr and 'if (O.tanAgree && !O.tanAgree(all[jb.i], m))' in shim and 'tolD = Math.min(0.035, Math.max(0.012, 1.5 * hd))' in ocr
      and '[hT, hO].forEach(function (head) {' in ocr, '第4.316版（3回目）：単勝の 列の はばは 字の 大きさに 合わせる・見出しは「単勝」→「オッズ」・読み直しの 前と 単勝が ちがう 読み直しは 使わない')

print('■ アプリ（App Store版を localhost でアプリ版として 開く）')
from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v316'); PORT = 8893; APP = f'http://localhost:{PORT}/APP/'
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
srv = None
try:
    subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
    subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL,
                   env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, HIST='hist_280.json', DROP='', TARGET='app'))
    pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read()
    assert "window.__NATIVE = location.protocol === 'tengel:';" in html
    open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
    FAKE = re.search(r'\nFAKE = """(.*?)"""', rd(os.path.join(W, 'test_native.py')), re.S).group(1)
    OCR_DIR = os.path.join(W, 'testdata', 'ocr')
    DOM = lambda n: json.load(open(os.path.join(OCR_DIR, n + '.json'), encoding='utf8'))['lines']
    VJ = json.load(open(os.path.join(OCR_DIR, 'v_vision_316.json'), encoding='utf8'))['raw']
    VIS = lambda n: [{'text': a[0], 'x': a[1], 'y': a[2], 'w': a[3], 'h': a[4]} for a in VJ[n]]
    # 切り取りの 読み直し：どの 画像か（最初の 読み取りの 画像の 長さ）を 見て、その 画像の 本当に ある 字（__cropSrcs）から 切り取った 所の 字を 返す
    WRAP = """(() => { const H = window.webkit.messageHandlers.tengel, orig = H.postMessage; window.__imgLen = [];
  H.postMessage = function (m) {
    if (m && m.name === 'ocr' && m.payload && m.payload.data) { const n = m.payload.data.length; if (!m.payload.opt) window.__imgLen.push(n); else window.__cropIdx = window.__imgLen.indexOf(n); }
    return orig.call(this, m);
  };
  window.__ocrCrop = function (opt) {
    const c = opt.crop || [0, 0, 1, 1], src = (window.__cropSrcs || [])[window.__cropIdx] || [];
    const L = src.filter(l => { const yc = l.y + l.h / 2; return yc >= c[1] && yc <= c[1] + c[3] && l.x < c[0] + c[2] && l.x + l.w > c[0]; });
    return { ok: true, lines: L, w: 1170, h: 2532, ms: 40 };
  };
})();"""
    errs = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE); ctx.add_init_script(WRAP)
        ctx.expose_binding('__saveBackup', lambda s, t: None); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
        ctx.route('**/__native/autobackup.json', lambda route: route.fulfill(status=404, body='not found'))
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1800)
        g = pg.locator('#gate')
        for _ in range(40):
            if not g.count() or g.evaluate('e => e.hidden'): break
            try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
            except Exception: pass
            pg.wait_for_timeout(150)
        pg.wait_for_timeout(700)
        pg.evaluate("TengelFx.set({ effects: false })")
        COST = pg.evaluate('TengelWallet.COST.read')
        pg.evaluate(f"TengelWallet.grant('test-v316', {10 * COST}, 'テストの 足し')")
        FORM = lambda: pg.evaluate("JSON.parse(localStorage.getItem('tengel.form') || '{}')")
        MSG = lambda: pg.evaluate("(document.getElementById('ocrMsg') || {}).innerText || ''")

        def read(names, crops, wait=4200, r12=False, rr=None):
            L = [VIS(n) for n in names]
            if r12: rr = 12
            if rr: L = [[dict(l, text=l['text'].replace('第11競走', f'第{rr}競走')) for l in x] for x in L]      # 別の レース（前の レースの 値を 引きつがない）
            pg.evaluate("([L, c]) => { window.__ocrLines = L; window.__cropSrcs = c; window.__ocrRe = []; window.__imgLen = []; document.getElementById('ocrMsg').textContent = ''; }",
                        [L, crops])
            pg.set_input_files('#ocrFile', [os.path.join(OCR_DIR, n + '.jpg') for n in names]); pg.wait_for_timeout(wait)
            return FORM(), pg.evaluate('window.__ocrRe || []')

        tan = lambda f: ' '.join(f"{r.get('no')}:{r.get('tan')}" for r in (f.get('rows') or []) if str(r.get('tan') or '') != '')

        print('■ ① 公式サイトの 形（馬番の 列が 読めない → 単勝の 表を 読み直す）')
        f, re1 = read(['v_nr_tan', 'v_nr_tri'], [DOM('v_nr_tan'), DOM('v_nr_tri')])
        tb = [x for x in re1 if x.get('crop') and x['crop'][0] == 0 and x['crop'][2] == 1 and x['crop'][1] < 0.41 and x['crop'][1] + x['crop'][3] > 0.53 and x.get('scale') == 2]
        check(tan(f) == '1:25.8 2:27.6 3:1.1 4:6.4 5:85.8 6:9.5 7:25.5 8:40.5' and str(f.get('n')) == '8',
              f'単勝 8頭（{tan(f)}）・頭数 {f.get("n")}')
        check(len(tb) >= 1, f'単勝の 表の 所（見出し〜表の 下・はば ぜんぶ）を 2倍で 読み直した（{[x["crop"] for x in re1][:4]}）')
        check(f.get('venue') == '高知' and str(f.get('r')) == '11' and str(f.get('dist')) == '1600' and f.get('baba') == '重' and f.get('start') == '20:20',
              f'開催場 {f.get("venue")}・{f.get("r")}R・{f.get("dist")}m・馬場 {f.get("baba")}・発走 {f.get("start")}')
        check(str(f.get('s1')) == '6.1' and f.get('s1combo') == '3-4-6' and str(f.get('s5')) == '18.1' and str(f.get('s10')) == '29',
              f'3連単 1位 {f.get("s1")}（{f.get("s1combo")}）・5位 {f.get("s5")}・10位 {f.get("s10")}')
        m1 = MSG()
        check('読めなかった' not in m1, f'「読めなかった」は 出ない（{m1[:80]!r}）')

        print('■ ② 読み直しでも 読めない → まちがった 頭数を 入れない')
        f, re2 = read(['v_nr_tan', 'v_nr_tri'], [[], DOM('v_nr_tri')], r12=True)
        check(str(f.get('r')) == '12' and str(f.get('n') or '') == '' and tan(f) == '', f'12R：頭数は 入れない（{f.get("n")!r}）・単勝も 入れない（{tan(f)!r}）')
        m2 = MSG()
        check('頭数' in m2 and '単勝' in m2, f'読めなかった 項目（頭数・単勝）を 知らせる（{m2[:120]!r}）')

        print('■ ②の2 読み直しで 単勝の 字の 高さが ずれる（GitHub の Mac で 起きた 形）・読み直しの 単勝が 前と ちがう')
        is47 = lambda l: re.fullmatch(r'\d+\.\d', l['text']) and 0.28 < l['x'] < 0.33 and 0.465 < l['y'] < 0.52
        f, _ = read(['v_nr_tan', 'v_nr_tri'], [[dict(l, y=l['y'] + 0.0065) if is47(l) else l for l in DOM('v_nr_tan')], DOM('v_nr_tri')], rr=10)
        check(str(f.get('r')) == '10' and tan(f) == '1:25.8 2:27.6 3:1.1 4:6.4 5:85.8 6:9.5 7:25.5 8:40.5' and str(f.get('n')) == '8',
              f'4〜7番の 単勝の 字が 下に ずれた → 単勝と 複勝の 列を 分けて 正しく 読む（{tan(f)}・頭数 {f.get("n")}）')
        WRONG = {'6.4': '1.2', '85.8': '5.6', '9.5': '1.9', '25.5': '1.9'}
        f, _ = read(['v_nr_tan', 'v_nr_tri'], [[dict(l, text=WRONG.get(l['text'], l['text'])) if is47(l) else l for l in DOM('v_nr_tan')], DOM('v_nr_tri')], rr=9)
        check(str(f.get('r')) == '9' and not re.search(r'(^| )[4-7]:', tan(f)) and str(f.get('n') or '') == '',
              f'読み直しの 単勝が 前の 字（6.4・85.8・9.5・25.5）と ちがう → その 読み直しは 使わない（{tan(f)!r}・頭数 {f.get("n")!r}）')

        print('■ ③ ネットの 形（「右9頭曇の重」・5位は 四角の 下の 名前）')
        f, re3 = read(['v_nk_card', 'v_nk_tan', 'v_nk_tri'], [[], [], []])
        check(f.get('baba') == '重' and str(f.get('n')) == '8' and tan(f) == '1:4.6 2:2.5 3:41 4:23.7 5:33.1 6:3 7:9 8:9.3',
              f'馬場 {f.get("baba")}・頭数 {f.get("n")}・単勝 {tan(f)}')
        check(str(f.get('s1')) == '23' and f.get('s1combo') == '2-1-7' and str(f.get('s5')) == '30.1' and f.get('s5combo') == '1-2-7' and str(f.get('s10') or '') == '',
              f'3連単 1位 {f.get("s1")}（{f.get("s1combo")}）・5位 {f.get("s5")}（{f.get("s5combo")}：名前から）・10位 なし（{f.get("s10")!r}）')

        print('■ ④ 3連単の 画面 だけ：5位の 行を 切り取って 読み直す')
        f, re4 = read(['v_nk_tri'], [DOM('v_nk_tri')])
        r5 = [x for x in re4 if x.get('crop') and x['crop'][1] < 0.487 < x['crop'][1] + x['crop'][3] and x['crop'][3] < 0.1]
        check(str(f.get('s5')) == '30.1' and f.get('s5combo') == '1-2-7' and len(r5) >= 1, f'5位 {f.get("s5")}（{f.get("s5combo")}）・5位の 行の 所を 読み直した（{[x["crop"] for x in r5][:2]}）')
        check(not errs, f'ページの エラー なし（{errs[:3]}）')
        b.close()
finally:
    if srv: srv.terminate()
    shutil.rmtree(SRV, ignore_errors=True)      # 作った アプリ（鍵 入り）は のこさない

print('\n' + (f'結果： {len(fails)}件おかしい' if fails else '結果： OK'))
for x in fails: print('  ❌ ' + x)
sys.exit(1 if fails else 0)
