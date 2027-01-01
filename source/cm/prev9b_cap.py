# App Store の プレビュー 2本目（レースの読み取り方）第2版の 画面を 撮る（第4.334版：判定の演出 → 券種を 選ぶ → 買い目を 予約）
#   python3 cm/prev9b_cap.py <できた zip（.swiftpm.zip）か 組み立てた Resources> [出す 所＝/tmp/prev9b/cap2]
#   ・443×868・3倍（時計と 下の 線は prev9b.html が かく）。押す 所の 場所は meta.json
#   ・判定の演出（A層）：本物の 箱（#ymOv）の 中の 絵を 動画の コマ（ffmpeg で 分けた もの）に 1枚ずつ かえて 撮る → ym/f_###.jpg（30コマ/秒・はじめ YM0 秒から）
#   ・zip の 中の index.html には データ更新の 鍵が 入って いる：一時フォルダに 出して、おわったら 消す
#   ・読み取りは アプリの 流れの まま・中身だけ 例の 画面（架空の「テンゲル賞」）。開催場の 名前と お金の 字は 画面の 字から 消す（CM と 同じ）
#   ・撮った 画面には まさちゃんの 絵が 入るので リポジトリには 入れない
import base64, datetime, functools, glob, http.server, json, os, shutil, subprocess, sys, tempfile, threading
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PORT = 8895
SRC = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/prev9b/cap2'; os.makedirs(OUT + '/ym', exist_ok=True)
SCALE = float(os.environ.get('SCALE', '3')); YM0, YM1 = 0.30, 2.70      # 演出の 使う ところ（動画の 秒）
FAKE = open(os.path.join(W, 'test_tc.py'), encoding='utf8').read().split('FAKE = """')[1].split('"""')[0].replace("window.__TYDEF = '馬単';", ''); assert '__TYDEF' not in FAKE
HIDE = '#toast,.toast,#minibar,.minibar,#minidn,.minidn{display:none!important}'
H = [(6, 2.1, '1.1-1.3'), (2, 3.4, '1.3-1.8'), (10, 5.2, '1.6-2.3'), (7, 7.8, '2.0-2.9'), (1, 9.5, '2.4-3.6'), (4, 12.4, '2.9-4.4'),
     (11, 16.8, '3.6-5.5'), (5, 22.5, '4.5-6.9'), (9, 31.0, '5.8-8.9'), (3, 45.6, '7.9-12.1'), (8, 58.3, '9.8-15.0'), (12, 82.1, '13.5-20.6')]
OCR = {'venue': '大井', 'date': '2026-10-14', 'r': 9, 'rname': 'テンゲル賞', 'start': '18:05', 'dist': 1400, 'surface': 'ダ', 'baba': '良', 'n': 12,
       'horses': [{'no': n, 'tan': t, 'fuku': f} for n, t, f in sorted(H)],
       's1': {'combo': '6-2-10', 'odds': 18.5}, 's5': {'combo': '6-7-2', 'odds': 42.6}, 's10': {'combo': '10-6-2', 'odds': 78.9}}
SCRUB = open(os.path.join(W, 'cm', 'cm9_cap.py'), encoding='utf8').read().split('SCRUB = r"""')[1].split('"""')[0]
BOX = """(sels) => sels.map(s => { const e = typeof s === 'string' ? document.querySelector(s) : null; if (!e) return null; const b = e.getBoundingClientRect(); return { s, x: b.left, y: b.top, w: b.width, h: b.height }; })"""
APP = tempfile.mkdtemp(prefix='pv9b_')
if os.path.isdir(SRC): shutil.copytree(SRC, APP, dirs_exist_ok=True)
else:
    sys.path.insert(0, os.path.join(W, 'ios')); import appbox as pack
    for f, b in pack.unpack(SRC).items(): open(os.path.join(APP, os.path.basename(f)), 'wb').write(b)
_ix = os.path.join(APP, 'index.html'); _h = open(_ix, encoding='utf8').read(); _a = "window.__NATIVE = location.protocol === 'tengel:';"; assert _h.count(_a) == 1, 'App Store版の パッケージでは ないかも'
open(_ix, 'w', encoding='utf8').write(_h.replace(_a, 'window.__NATIVE = true;')); del _h
FR = tempfile.mkdtemp(prefix='pv9f_')      # 演出の 動画の コマ（30コマ/秒）
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(YM0), '-t', str(YM1 - YM0), '-i', os.path.join(APP, 'ym_01_A.mp4'), '-r', '30', '-q:v', '2', FR + '/y_%03d.jpg'], check=True)


class _H(http.server.SimpleHTTPRequestHandler):      # アプリの 中と 同じ 読み方（道の いちばん 後ろの 名前 だけ）
    def translate_path(self, path):
        n = os.path.basename(path.split('?')[0].split('#')[0]) or 'index.html'
        return os.path.join(FR if n.startswith('y_') else APP, n)
    def log_message(self, *a): pass


_srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(_H, directory=APP)); threading.Thread(target=_srv.serve_forever, daemon=True).start()
META, errs = {}, []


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


def shot(pg, name, rings=(), wait=500):
    pg.wait_for_timeout(wait); left = pg.evaluate(SCRUB)
    if left: print('  ⚠️ 残った 文字', name, left, flush=True)
    META[name] = {'rings': pg.evaluate(BOX, list(rings))}
    pg.screenshot(path=f'{OUT}/{name}.png', animations='disabled'); print('📸', name, [r and (r['s'][:26], round(r['x']), round(r['y']), round(r['w']), round(r['h'])) for r in META[name]['rings']], flush=True)


def scroll_to(pg, sel, pad=8):
    pg.evaluate("([s, p]) => { const e = document.querySelector(s); if (!e) return; const h = (document.querySelector('header.top') || { getBoundingClientRect: () => ({ bottom: 0 }) }).getBoundingClientRect().bottom; scrollTo(0, e.getBoundingClientRect().top + scrollY - h - p); }", [sel, pad])
    pg.wait_for_timeout(500)


def mark(pg, el, key):      # 押す 所に しるしを つけて 場所を 取る（data-cm9）
    el.evaluate("(e, k) => e.setAttribute('data-cm9', k)", key); return f'[data-cm9="{key}"]'


try:
    with sync_playwright() as pw:
        bb = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        ctx = bb.new_context(viewport={'width': 443, 'height': 868}, device_scale_factor=SCALE, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE); ctx.add_init_script("try { if (!localStorage.getItem('tengel.first')) localStorage.setItem('tengel.first', JSON.stringify({ oshi: '2026-10-01T00:00:00.000Z', fig: '2026-10-01T00:00:00.000Z' })); } catch (e) {}")
        pg = ctx.new_page(); pg.clock.install(time=datetime.datetime(2026, 10, 14, 17, 32, 0, tzinfo=datetime.timezone(datetime.timedelta(hours=9)))); pg.clock.resume()
        pg.on('pageerror', lambda e: errs.append(str(e)[:150]))
        pg.goto(f'http://127.0.0.1:{PORT}/index.html'); pg.wait_for_timeout(2500); gate(pg); pg.wait_for_timeout(900); pg.add_style_tag(content=HIDE)
        print('版', pg.evaluate('window.__APP_VER'), 'テスト版', pg.evaluate('!!window.__TEST'))
        pg.evaluate("""async (d) => { const s = await window.claude.use('sample'); s.json = () => new Promise(res => { window.__ocrGo = () => res(JSON.parse(JSON.stringify(d))); }); }""", OCR)
        # STEP1・2：はじめの 画面 → 読み取り中
        scroll_to(pg, '#ocrBtn', 70); shot(pg, 'top0', ['#ocrBtn'])
        pg.set_input_files('#ocrFile', [f'{W}/cm/assets/ex_odds{i}.png' for i in range(3)]); pg.wait_for_timeout(700)
        shot(pg, 'read', ['#ocrMsg .banner', '#ocrMsg .spin', '#ocrBtn'])
        # STEP3：判定の演出（A層）。動画の かわりに コマの 絵を 入れて 1枚ずつ 撮る
        pg.evaluate("""() => { const P = window.TengelYomi; window.__ymHold = true; window.__ocrGo(); }""")
        pg.wait_for_function("() => document.querySelector('#ymOv .yst')", timeout=20000)
        n = len(glob.glob(FR + '/y_*.jpg'))
        geo = pg.evaluate("""() => { const o = document.querySelector('#ymOv'); const c = o.cloneNode(true); c.id = 'ymOv'; c.setAttribute('data-cap', '1');
          c.querySelectorAll('video').forEach(v => v.remove()); document.body.appendChild(c); c.classList.add('in', 'run'); c.classList.remove('out');
          const st = c.querySelector('.yst'), im = new Image(); im.className = 'ycap'; im.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover'; st.appendChild(im);
          c.style.transition = 'none'; c.style.opacity = '1'; window.__ymC = c; window.__ymI = im; const b = st.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }""")
        print('演出の 箱', [round(x) for x in geo], 'コマ', n, flush=True)
        for i in range(1, n + 1):
            pg.evaluate("(k) => new Promise(r => { window.__ymI.onload = () => requestAnimationFrame(() => r(1)); window.__ymI.onerror = () => r(0); window.__ymI.src = 'y_' + String(k).padStart(3, '0') + '.jpg'; })", i)
            pg.screenshot(path=f'{OUT}/ym/f_{i:03d}.jpg', type='jpeg', quality=90, animations='disabled')
        pg.evaluate("() => { window.__ymC.remove(); }")
        for i in range(60):
            pg.wait_for_timeout(300)
            if pg.evaluate("() => { const b = document.querySelector('#bkOv'); return !!b && getComputedStyle(b).display !== 'none' && b.innerText.includes('どの券種で買う？') && !(window.TengelYomi && TengelYomi.busy()); }"): break
        # STEP3 の おわり〜STEP4：層の 札 → どの券種で 買う？
        R4 = ['#bkOv .lbadge', '#bkOv [data-bty="馬単"]', '#bkOv [data-bty="3連単"]', '#bkOv [data-tygo]']
        shot(pg, 'ask0', R4, 700)
        pg.locator('#bkOv [data-bty="馬単"]').click(); pg.wait_for_timeout(250); shot(pg, 'ask1', R4, 250)
        pg.locator('#bkOv [data-bty="3連単"]').click(); pg.wait_for_timeout(250); shot(pg, 'ask2', R4, 250)
        pg.locator('#bkOv [data-tygo]').click(); pg.wait_for_timeout(700)
        z = pg.locator('#bkOv [data-zrsv]').first; zs = mark(pg, z, 'zr')
        zl = z.locator('xpath=ancestor::li[1]'); zb = mark(pg, zl, 'zl') if zl.count() else '#none'
        shot(pg, 'zones', [zb, zs])
        # STEP5：買い目を 予約
        z.click(); pg.wait_for_timeout(1200)
        dn = pg.locator('#bkOv button:has-text("編集を完了")').first; sd = mark(pg, dn, 'done')
        pg.evaluate("""() => { const d = document.querySelector('[data-cm9="done"]'); let s = d.parentElement; while (s && !(s.scrollHeight > s.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement;
          const r = d.getBoundingClientRect(); (s || window).scrollBy(0, r.top - innerHeight * 0.66); }""")
        shot(pg, 'rsv_card', [sd])
        dn.click(); pg.wait_for_timeout(600)
        b = pg.locator('#bkOv [data-rsv=reserve]').first; b.scroll_into_view_if_needed(); pg.wait_for_timeout(300)
        shot(pg, 'rsv_btn', ['#bkOv [data-rsv=reserve]'])
        b.click(); pg.wait_for_timeout(1700)
        ok = pg.locator('#rsvokOv button, .rsvok button, [data-rok]').first
        print('予約の 窓', pg.evaluate("() => [...document.querySelectorAll('body > *')].filter(e => getComputedStyle(e).display !== 'none' && /予約できたよ/.test(e.textContent)).map(e => [e.tagName, e.id, String(e.className).slice(0, 40), (e.innerText || '').slice(0, 60)])"), ok.count(), flush=True)
        oks = mark(pg, pg.locator('button:visible', has_text='OK').last, 'rok') if pg.locator('button:visible', has_text='OK').count() else '#none'
        shot(pg, 'rsv_ok', [oks], 300)
        pg.evaluate("() => { if (window.TengelRsv) TengelRsv.drop(); }"); pg.wait_for_timeout(700)
        if pg.evaluate("() => { const b = document.querySelector('#bkOv'); return !!b && getComputedStyle(b).display !== 'none'; }"): pg.evaluate("() => window.__bk && __bk.close()"); pg.wait_for_timeout(500)
        # STEP6：予約した レースの 一覧 → 結果を 入れる
        pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(300); pg.locator('#rsvBtn').click(); pg.wait_for_timeout(1200)
        shot(pg, 'rsv_list', ['#rsvOv [data-rv=result]'])
        pg.locator('#rsvOv [data-rv=close]').click(); pg.wait_for_timeout(500)
        pg.click('.tabbar button[data-tab=rec]'); pg.wait_for_timeout(700)
        rid = pg.evaluate("(() => { const b = [...TengelLocal.mem.bets.values()].find(x => x.rsv && x.rsv.state === 'reserved'); return b ? b.id : null; })()")
        row = pg.locator(f'#recList .lrow[data-id="{rid}"]'); row.locator('.lmain').click(); pg.wait_for_timeout(700)
        fm = row.locator('.rsvf'); fm.scroll_into_view_if_needed(); pg.wait_for_timeout(300)
        pg.evaluate("() => { const f = document.querySelector('.rsvf'); if (f) { const h = document.querySelector('header.top').getBoundingClientRect().bottom; scrollTo(0, f.getBoundingClientRect().top + scrollY - h - 10); } }"); pg.wait_for_timeout(400)
        ks = [mark(pg, fm.locator(f'[data-k={k}]'), k) for k in ('p1', 'p2', 'p3')]
        shot(pg, 'res_empty', ks)
        for i, (k, v) in enumerate(zip(('p1', 'p2', 'p3'), ('6', '2', '10'))):
            el = fm.locator(f'[data-k={k}]'); el.click(); pg.wait_for_timeout(250); el.fill(v); el.dispatch_event('input'); pg.wait_for_timeout(350)
            shot(pg, f'res_{i + 1}', ks)
        pg.evaluate("() => { document.activeElement && document.activeElement.blur(); }"); pg.wait_for_timeout(500)
        sv = fm.locator('[data-act=rsave]').first; sv.scroll_into_view_if_needed(); pg.wait_for_timeout(300)
        shot(pg, 'res_done', ['[data-act=rsave]'] + ks)
        sv.click(); pg.wait_for_timeout(2200); shot(pg, 'push', [], 300)
        bb.close()
finally:
    _srv.shutdown(); shutil.rmtree(APP, ignore_errors=True); shutil.rmtree(FR, ignore_errors=True)      # 鍵の 入った 写しを 残さない
json.dump(META, open(OUT + '/meta.json', 'w'), ensure_ascii=False, indent=1)
print('errors', errs[:5], '写しを 消した', not os.path.exists(APP))
