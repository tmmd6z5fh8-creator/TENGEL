# 第4.317版の テスト：今までに ない 形でも 読める しかけ（アプリの 流れ ぜんぶ：pwa_shim.js の 読み直し・src.html の 知らせ）
#   まさちゃん 2026/12/20 08:32「じゃあ今までにないパターンで来ても読み取れるようにして！いいアイディアがあれば導入して！アプリの構造を壊さないようにね！」
#   ① 16頭の 単勝が 2まい＋3連単 → つなげて 16頭・頭数 16（「読めなかった」が 出ない）
#   ② 横向きの iPad（左に 単勝・右に 3連単）→ 左右に 分けて 読む
#   ③ 単勝「1.1」の 点が 読めない「11」→「1 ÷ 単勝」の 合計で 1.1・入力に「たしかめてね：単勝の3番」
#   ④ 字の 小さい 画像で 見出し（R・距離）が 読めない → 画面ごと 2倍で 読み直す（smallFix）で 11R・1600m
#   ⑤ 3連単の 2まい目（6位〜）→ 1位の ある 画像を 先に・10位を つなげる
#   ⑥ カードの 馬番「9」が 読み直しでも 読めない → 9番は 入れない（順番から 決めない：第4.228版）・読めなかった：単勝の9番
#   python3 test_v317.py
import json, os, re, shutil, subprocess, sys, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
shim, ocr, html = rd('pwa_shim.js'), rd('ocr_local.js'), rd('src.html')
print('■ ファイル')
check('function smallFix(all, d, log)' in shim and 'return smallFix(all, d0, log);' in shim and shim.index('return smallFix(all, d0, log);') < shim.index('return bandFix(all, d0, log);')
      and 'SMALL_H = 0.0095' in shim, 'pwa_shim.js：字の 小さい 画像は 画面ごと 2倍で 読み直す（smallFix：bandFix の 前）')
check('function panes(lines)' in ocr and 'function quality(d)' in ocr and 'function textH(lines)' in ocr and 'var TAN_LO = 1.12, TAN_HI = 1.6;' in ocr and 'function fixDigits(w)' in ocr
      and 'panes: panes, quality: quality, textH: textH, invSum: invSum' in ocr, 'ocr_local.js：左右に 分ける・読み取りの よさ・字の 高さ・「1 ÷ 単勝」の 合計・数字の まちがえやすい 字')
check("確かめてね：<b data-chkw>${esc(warn.join('・'))}</b>（数字のつじつまが合わない所）" in html and "if (w.k === 'dot' && +w.no >= 1) warn.push(`単勝の${+w.no}番`);" in html,
      'src.html：数字の つじつまが 合わない 所を「たしかめてね」に 出す')

print('■ アプリ（App Store版を localhost でアプリ版として 開く）')
from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v317'); PORT = 8894; APP = f'http://localhost:{PORT}/APP/'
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
    if (m && m.name === 'ocr' && m.payload && m.payload.data) { const n = m.payload.data.length; if (m.payload.opt && m.payload.opt.clean === 'num') window.__numImg = m.payload.data; if (!m.payload.opt) window.__imgLen.push(n); else window.__cropIdx = window.__imgLen.indexOf(n); }
    return orig.call(this, m);
  };
  window.__ocrCrop = function (opt) {
    if (opt && opt.clean === 'num') return { ok: true, lines: window.__cleanLines || [], w: 600, h: 200, ms: 40 };      // 第4.317版：馬番の 丸を きれいに した 画像（numFix）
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
        pg.evaluate(f"TengelWallet.grant('test-v317', {10 * COST}, 'テストの 足し')")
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

        print('■ ① 16頭の 単勝が 2まい＋3連単（門別 9R）')
        E = json.load(open(os.path.join(OCR_DIR, 'u_expect.json'), encoding='utf8'))
        wantTan = lambda k: ' '.join(f"{int(no)}:{v:g}" for no, v in sorted(((int(a), b) for a, b in E[k]['tan'].items())))
        def readD(names, crops, wait=4200):
            pg.evaluate("([L, c]) => { window.__ocrLines = L; window.__cropSrcs = c; window.__ocrRe = []; window.__imgLen = []; document.getElementById('ocrMsg').textContent = ''; }",
                        [[DOM(n) for n in names], crops])
            pg.set_input_files('#ocrFile', [os.path.join(OCR_DIR, n + '.jpg') for n in names]); pg.wait_for_timeout(wait)
            return FORM(), pg.evaluate('window.__ocrRe || []')
        def readL(names, lines, crops, wait=4200, clean=None):
            pg.evaluate("([L, c, k]) => { window.__ocrLines = L; window.__cropSrcs = c; window.__cleanLines = k; window.__ocrRe = []; window.__imgLen = []; document.getElementById('ocrMsg').textContent = ''; }", [lines, crops, clean])
            pg.set_input_files('#ocrFile', [os.path.join(OCR_DIR, n + '.jpg') for n in names]); pg.wait_for_timeout(wait)
            return FORM(), pg.evaluate('window.__ocrRe || []')
        tan = lambda f: ' '.join(f"{r.get('no')}:{float(r.get('tan')):g}" for r in (f.get('rows') or []) if str(r.get('tan') or '') != '')
        f, _ = readD(['u_split_a', 'u_split_b', 'u_tri_b'], [[], [], []])
        m = MSG()
        check(tan(f) == wantTan('split') and str(f.get('n')) == '16' and f.get('venue') == '門別' and str(f.get('r')) == '9', f'つなげて 単勝 16頭・頭数 {f.get("n")}・{f.get("venue")} {f.get("r")}R')
        check(f.get('s1') == E['split']['s1'].split('/')[1] and f.get('s10') == E['split']['s10'].split('/')[1] and '読めなかった' not in m and '確かめてね：' not in m,
              f'3連単 1位 {f.get("s1")}・10位 {f.get("s10")}・「読めなかった」「たしかめてね」は 出ない（{m[:60]!r}）')

        print('■ ② 横向きの iPad（左に 単勝・右に 3連単：名古屋 7R）')
        f, _ = readD(['u_ipad'], [[]])
        check(tan(f) == wantTan('ipad') and str(f.get('n')) == '12' and f.get('s1') == E['ipad']['s1'].split('/')[1] and f.get('s5') == E['ipad']['s5'].split('/')[1]
              and f.get('s10') == E['ipad']['s10'].split('/')[1], f'左右に 分けて 単勝 12頭・3連単 1位 {f.get("s1")}・5位 {f.get("s5")}・10位 {f.get("s10")}')

        print('■ ③ 単勝「1.1」の 点が 読めない「11」（公式サイトの 形）')
        L = [[dict(l, text='11') if l['text'] == '1.1' else l for l in DOM('v_nr_tan')], DOM('v_nr_tri')]
        f, _ = readL(['v_nr_tan', 'v_nr_tri'], L, [[], []])
        m = MSG()
        check('3:1.1' in tan(f).split(' ') and str(f.get('n')) == '8' and '確かめてね：単勝の3番' in m, f'合計から 3番＝1.1・頭数 8・「たしかめてね：単勝の3番」（{m[m.find("たしかめてね"):][:40]!r}）')

        print('■ ④ 字の 小さい 画像で 見出しが 読めない → 画面ごと 2倍で 読み直す')
        drop = lambda L: [l for l in L if not re.search(r'第\s*1\s*1\s*競走|1,?600m|ダート|発走', str(l['text']))]
        L = [drop(VIS('v_nr_tan')), drop(VIS('v_nr_tri'))]
        f, re4 = readL(['v_nr_tan', 'v_nr_tri'], L, [DOM('v_nr_tan'), DOM('v_nr_tri')], wait=6000)
        bands = [x for x in re4 if x.get('crop') and x['crop'][0] == 0 and x['crop'][2] == 1 and round(x['crop'][3], 2) in (0.38,) and x.get('scale') == 2]
        check(str(f.get('r')) == '11', f'R {f.get("r")}・距離 {f.get("dist")}（画面ごと 2倍で 読み直した：上・中・下 {len(bands)}）')
        check(str(f.get('dist')) == '1600' and len(bands) >= 2, f'距離 1600m が 入る・上・中・下の 帯で 読み直した（{[x["crop"] for x in re4 if x.get("scale") == 2][:6]}）')

        print('■ ⑤ 3連単の 人気順が 2まい（1〜7位・6〜13位）')
        f, _ = readD(['u_tri2a', 'u_tri2b'], [[], []])
        check(f.get('s1') == E['tri2']['s1'].split('/')[1] and f.get('s5') == E['tri2']['s5'].split('/')[1] and f.get('s10') == E['tri2']['s10'].split('/')[1],
              f'1位 {f.get("s1")}・5位 {f.get("s5")}（1まい目）・10位 {f.get("s10")}（2まい目から つなげる）')
        print('■ ⑥ カードの 丸の 中の 馬番「9」が 読み直しでも 読めない（GitHub の Mac の 本物の Vision）→ 9番は 入れない（順番から 決めない）・「読めなかった：単勝の9番」')
        C9 = [l for l in DOM('u_card') if str(l['text']).strip() != '9']
        f, re6 = readL(['u_card', 'u_tri_cols'], [C9, DOM('u_tri_cols')], [C9, DOM('u_tri_cols')], wait=6000)
        m = MSG(); want9 = ' '.join(x for x in wantTan('card').split(' ') if not x.startswith('9:'))
        check(tan(f) == want9 and '読めなかった' in m and '単勝の9番' in m,
              f'9番は 入らない・ほかは そのまま・「読めなかった：単勝の9番」（{tan(f)} ／ {m[m.find("読めなかった"):][:40]!r}）')
        print('■ ⑦ 第4.317版（まさちゃん 12/21「直せる方法はない？」）：丸の 中の 字を きれいに して 上と 下の 馬番（8・10）と ならべて 読む → 9番が 入る')
        CL = lambda a, b2, c: [{'text': a, 'x': 0.12, 'y': 0.3, 'w': 0.08, 'h': 0.4}, {'text': b2, 'x': 0.40, 'y': 0.3, 'w': 0.08, 'h': 0.4}, {'text': c, 'x': 0.66, 'y': 0.3, 'w': 0.16, 'h': 0.4}]
        f, re7 = readL(['u_card', 'u_tri_cols'], [C9, DOM('u_tri_cols')], [C9, DOM('u_tri_cols')], wait=6000, clean=CL('8', '9', '10'))
        m = MSG(); nums = [x for x in re7 if x.get('clean') == 'num']
        if os.environ.get('V317_DUMP'):      # きれいに した 画像を 見る（テストの とき だけ）
            import base64; open(os.environ['V317_DUMP'], 'wb').write(base64.b64decode(pg.evaluate('window.__numImg || ""')))
        check(tan(f) == wantTan('card') and '読めなかった' not in m and len(nums) == 1, f'9番 13.5 が 入る・「読めなかった」は 出ない・きれいに した 画像を 1回 読む（{tan(f)} ／ {m[:50]!r} ／ {len(nums)}回）')
        print('■ ⑧ ならべた 上と 下の 数が ちがって 読めた・もう ある 数 → 入れない（読み方が たしかで ない）')
        for lab, cl in (('上が 3（8で ない）', CL('3', '9', '10')), ('6（もう ある）', CL('8', '6', '10')), ('11（下の 10 より 大きい）', CL('8', '11', '10'))):
            f, _ = readL(['u_card', 'u_tri_cols'], [C9, DOM('u_tri_cols')], [C9, DOM('u_tri_cols')], wait=6000, clean=cl)
            m = MSG()
            check(tan(f) == want9 and '単勝の9番' in m, f'{lab} → 9番は 入れない・「読めなかった：単勝の9番」（{tan(f)}）')
        check(not errs, f'ページの エラー なし（{errs[:3]}）')
        b.close()
finally:
    if srv: srv.terminate()
    shutil.rmtree(SRV, ignore_errors=True)      # 作った アプリ（鍵 入り）は のこさない

print('\n' + (f'結果： {len(fails)}件おかしい' if fails else '結果： OK'))
for x in fails: print('  ❌ ' + x)
sys.exit(1 if fails else 0)
