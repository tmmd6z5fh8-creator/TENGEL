# 説明動画「レースの読み取り方」（cm9.html）の 画面を 撮る：App Store版の 本物の パッケージを テスト用ブラウザで 動かす
#   python3 cm9_cap.py <組み立てた パッケージの Resources> tut     → /tmp/cm9/cap/<名前>.png（443×868・3倍）と meta.json（押す 所の 場所）
#   python3 cm9_cap.py <組み立てた パッケージの Resources> bar     → /tmp/cm9/cap/bar.png（下の アイコンの 列だけ・すきとおし）
#   python3 cm9_cap.py <組み立てた パッケージの Resources> cutin   → /tmp/cm9/cutin/f_<番号>.jpg（カットイン：540×960・2倍・黒い 背景・1/60秒ずつ。CUTIN=red で 赤カットイン → /tmp/cm9/cutin_red・CUT_TIMES=a:b:n で a〜b ミリ秒を n コマ）
#   ・パッケージは 一時フォルダに 写して「window.__NATIVE = true」に してから 使い、おわったら 消す（index.html には データ更新の 鍵が 入って いる）
#   ・はじめは 何も 入って いない 判定タブ（入力例を 出さない）。読み取りは アプリの 流れの まま・中身だけ 例の 画面（架空の「テンゲル賞」）の 値
#   ・時計は 2026/10/14 17:32（例の 画面と 同じ 日・発走 18:05 の 前）。開催場の 名前は 撮る 前に 画面の 字から 消す（CM と 同じ）
#   ・撮った 画面には まさちゃんの 絵が 入るので リポジトリには 入れない
import os, sys, json, datetime, shutil, tempfile, threading, functools, http.server
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PORT = 8894
FAKE = open(os.path.join(W, 'test_tc.py'), encoding='utf8').read().split('FAKE = """')[1].split('"""')[0]
HIDE = '#toast,.toast,#minibar,.minibar,#minidn,.minidn{display:none!important}'
RES, MODE = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else 'tut')
CUT = os.environ.get('CUTIN', 'god')      # カットインの 種類（red・pink・rose・phantom・clock・god・five・duo）
OUT = os.environ.get('OUT', '/tmp/cm9/cap' if MODE in ('tut', 'bar') else '/tmp/cm9/cutin' + ('' if CUT == 'god' else '_' + CUT)); os.makedirs(OUT, exist_ok=True)
H = [(6, 2.1, '1.1-1.3'), (2, 3.4, '1.3-1.8'), (10, 5.2, '1.6-2.3'), (7, 7.8, '2.0-2.9'), (1, 9.5, '2.4-3.6'), (4, 12.4, '2.9-4.4'),
     (11, 16.8, '3.6-5.5'), (5, 22.5, '4.5-6.9'), (9, 31.0, '5.8-8.9'), (3, 45.6, '7.9-12.1'), (8, 58.3, '9.8-15.0'), (12, 82.1, '13.5-20.6')]
OCR = {'venue': '大井', 'date': '2026-10-14', 'r': 9, 'rname': 'テンゲル賞', 'start': '18:05', 'dist': 1400, 'surface': 'ダ', 'baba': '良', 'n': 12,
       'horses': [{'no': n, 'tan': t, 'fuku': f} for n, t, f in sorted(H)],
       's1': {'combo': '6-2-10', 'odds': 18.5}, 's5': {'combo': '6-7-2', 'odds': 42.6}, 's10': {'combo': '10-6-2', 'odds': 78.9}}
SCRUB = r"""() => { const R = [[/大井 第13改訂版/g, ''], [/第13改訂版/g, ''], [/大井 /g, ''], [/大井/g, ''], [/改訂版/g, '']];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  for (const n of nodes) { let t = n.nodeValue; if (!/大井|改訂版/.test(t)) continue; for (const [re, to] of R) t = t.replace(re, to); n.nodeValue = t; }
  for (const el of document.querySelectorAll('input, textarea')) { if (/大井/.test(el.value)) el.value = el.value.replace(/大井/g, ''); if (/大井/.test(el.placeholder || '')) el.placeholder = ''; }
  // お金の 字（例の 金額・買った 額と 払戻の 差）は 動画では 出さない
  for (const n of nodes) { if (/（1点100円なら[\d,]+円）/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/（1点100円なら[\d,]+円）/g, ''); }
  for (const e of document.querySelectorAll('body *')) { if (e.children.length <= 2 && /[\d,]+→[\d,]+（[−+\-±]?[\d,]+円）/.test(e.textContent) && e.textContent.length < 40) e.style.visibility = 'hidden'; }
  return [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && /大井|改訂版/.test(e.textContent)).length; }"""
BOX = """(sels) => sels.map(s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { s, x: b.left, y: b.top, w: b.width, h: b.height }; })"""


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


APP = tempfile.mkdtemp(prefix='cm9app_'); shutil.copytree(RES, APP, dirs_exist_ok=True)
_ix = os.path.join(APP, 'index.html'); _h = open(_ix, encoding='utf8').read(); _a = "window.__NATIVE = location.protocol === 'tengel:';"
assert _h.count(_a) == 1, 'App Store版の パッケージでは ないかも'
open(_ix, 'w', encoding='utf8').write(_h.replace(_a, 'window.__NATIVE = true;')); del _h


class _H(http.server.SimpleHTTPRequestHandler):      # アプリの 中と 同じ 読み方（道の いちばん 後ろの 名前 だけ）
    def translate_path(self, path):
        return os.path.join(APP, os.path.basename(path.split('?')[0].split('#')[0]) or 'index.html')
    def log_message(self, *a): pass


_srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(_H, directory=APP)); threading.Thread(target=_srv.serve_forever, daemon=True).start()
META = {}; errs = []


def shot(pg, name, rings=(), wait=500):
    pg.wait_for_timeout(wait)
    left = pg.evaluate(SCRUB)
    if left: print('  ⚠️ 残った 文字', name, left, flush=True)
    META[name] = {'rings': pg.evaluate(BOX, list(rings))}
    pg.screenshot(path=f'{OUT}/{name}.png', animations='disabled'); print('📸', name, [r and (r['s'][:22], round(r['x']), round(r['y']), round(r['w']), round(r['h'])) for r in META[name]['rings']], flush=True)


def scroll_to(pg, sel, pad=8):
    pg.evaluate("([s, p]) => { const e = document.querySelector(s); if (!e) return; const h = (document.querySelector('header.top') || { getBoundingClientRect: () => ({ bottom: 0 }) }).getBoundingClientRect().bottom; scrollTo(0, e.getBoundingClientRect().top + scrollY - h - p); }", [sel, pad])
    pg.wait_for_timeout(500)


def mark(pg, el, key):      # 押す 所に しるしを つけて 場所を 取る（data-cm9）
    el.evaluate("(e, k) => e.setAttribute('data-cm9', k)", key)
    return f'[data-cm9="{key}"]'


try:
    with sync_playwright() as pw:
        bb = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        if MODE in ('tut', 'bar'):
            ctx = bb.new_context(viewport={'width': 443, 'height': 868}, device_scale_factor=float(os.environ.get('SCALE', '3')), locale='ja-JP', timezone_id='Asia/Tokyo')
        else:
            ctx = bb.new_context(viewport={'width': 540, 'height': 960}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE)
        pg = ctx.new_page()
        pg.clock.install(time=datetime.datetime(2026, 10, 14, 17, 32, 0, tzinfo=datetime.timezone(datetime.timedelta(hours=9))))
        pg.clock.resume()
        pg.on('pageerror', lambda e: errs.append(str(e)[:150]))
        pg.goto(f'http://127.0.0.1:{PORT}/index.html'); pg.wait_for_timeout(2500); gate(pg); pg.wait_for_timeout(900)
        pg.add_style_tag(content=HIDE)
        if MODE == 'bar':
            # 第6版の 次（12/18 1:32「黄色の線よりアイコンが前に」）：下の アイコンの 列だけ（まわりは すきとおし）→ bar.png
            #   判定の 画面の 上に 金の わくを 描いた あとで これを かさねると、アイコンが わくより 前に 来る
            got = pg.evaluate("""() => {
              const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.y > 500; };      // 画面の 下に 見えて いる もの だけ
              const lab = [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && /推し馬/.test(e.textContent || '') && vis(e));
              let el = lab[0]; while (el && !(vis(el) && (el.innerText || '').includes('フィギュア') && (el.innerText || '').includes('レーニング'))) el = el.parentElement;
              if (!el) return null; el.setAttribute('data-cmbar', '1'); const r = el.getBoundingClientRect();
              return [el.tagName, el.id, String(el.className).slice(0, 40), Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; }""")
            print('bar', got, flush=True); assert got, 'アイコンの 列が ない'
            pg.add_style_tag(content='*{visibility:hidden!important}[data-cmbar],[data-cmbar] *{visibility:visible!important}html,body{background:transparent!important}')
            pg.wait_for_timeout(500)
            pg.screenshot(path=f'{OUT}/bar.png', animations='disabled', omit_background=True); print('📸 bar', flush=True)
        elif MODE == 'cutin':
            # カットイン（CUTIN）：アプリの 画面は 黒く かくす（カットインだけ 残す）
            pg.click('.tabbar button[data-tab=rec]'); pg.wait_for_timeout(600)
            # 出た すぐ あとに 止める（止めないと 1.49秒で 自然に おわって しまう）
            ok = pg.evaluate("""async (c) => { TengelCutin.stop(); TengelCutin.play(c);
              for (let i = 0; i < 300; i++) { await new Promise(r => setTimeout(r, 10)); if (TengelCutin.busy() && document.querySelector('.cin .cart')) { TengelCutin.freeze(0); return true; } }
              return false; }""", CUT)
            assert ok, 'カットインが 出ない'
            pg.wait_for_timeout(400)
            pg.add_style_tag(content='html,body{background:#000!important}body>*:not(.cin){opacity:0!important}')
            n = 0
            CT = os.environ.get('CUT_TIMES')      # 「a:b:n」＝ a〜b ミリ秒を n コマで（ゆっくり 再生 用の 本物の コマ）・なし＝1/60秒ずつ 91コマ
            if CT:
                a_, b_, n_ = CT.split(':'); a_, b_, n_ = float(a_), float(b_), int(n_)
                TS = [a_ + (b_ - a_) * k / (n_ - 1) for k in range(n_)]
            else:
                TS = [round(f * 1000 / 60) for f in range(0, 91)]
            for f, t in enumerate(TS):
                pg.evaluate("(t) => TengelCutin.freeze(t)", t); pg.wait_for_timeout(60)
                pg.screenshot(path=f'{OUT}/f_{f:03d}.jpg', type='jpeg', quality=92); n += 1
            print('cutin frames', n, flush=True)
        else:
            # 何も 入って いない 判定タブ：「オッズ画像から読み込む」
            pg.evaluate("""async (d) => { const s = await window.claude.use('sample'); s.json = () => new Promise(res => { window.__ocrGo = () => res(JSON.parse(JSON.stringify(d))); }); }""", OCR)
            scroll_to(pg, '#ocrBtn', 70)
            shot(pg, 'top0', ['#ocrBtn'])
            pg.set_input_files('#ocrFile', [f'{W}/cm/assets/ex_odds{i}.png' for i in range(3)]); pg.wait_for_timeout(700)
            shot(pg, 'read', ['#ocrMsg .banner', '#ocrMsg .spin', '#ocrBtn'])
            pg.evaluate("() => window.__ocrGo()"); pg.wait_for_timeout(2000)
            scroll_to(pg, '#ocrBtn', 70); shot(pg, 'read_done', ['#ocrMsg .banner'])
            scroll_to(pg, '#result', 6); shot(pg, 'hero2', ['#result .lbadge', '#result ol.zones > li:nth-child(1)', '#result ol.zones > li:nth-child(2)'])
            scroll_to(pg, '#result ol.zones', 14); shot(pg, 'zones2', ['.zrsv[data-zrsv="0"]'])
            # 予約
            pg.locator('.zrsv[data-zrsv="0"]').first.click(); pg.wait_for_timeout(1200)
            dn = pg.locator('#recCard button:has-text("編集を完了")').first
            if dn.count(): dn.evaluate("e => { const r = e.getBoundingClientRect(); scrollBy(0, r.top - innerHeight * 0.62); }"); pg.wait_for_timeout(500)
            sd = mark(pg, dn, 'done') if dn.count() else '#none'
            shot(pg, 'rsv_card', [sd])
            if dn.count(): dn.click(); pg.wait_for_timeout(500)
            b = pg.locator('[data-rsv=reserve]').first; b.scroll_into_view_if_needed(); pg.wait_for_timeout(300)
            shot(pg, 'rsv_btn', ['[data-rsv=reserve]'])
            b.click(); pg.wait_for_timeout(1500); pg.evaluate("() => { if (window.TengelRsv) TengelRsv.drop(); }")
            st = pg.locator('#recCard .rsvst, #recCard .stc').first
            ss = mark(pg, st, 'rst') if st.count() else '#none'
            st.scroll_into_view_if_needed() if st.count() else None; pg.wait_for_timeout(300)
            shot(pg, 'rsv_done', [ss])
            pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(300)
            pg.locator('#rsvBtn').click(); pg.wait_for_timeout(1200)
            shot(pg, 'rsv_list', ['#rsvOv [data-rv=result]', '#rsvOv .msb .card, #rsvOv .msb .rvrow'])
            pg.locator('#rsvOv [data-rv=close]').click(); pg.wait_for_timeout(500)
            # 結果を 入れる（記録タブ）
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
            sv.click(); pg.wait_for_timeout(2200)
            shot(pg, 'push', [], 300)
        bb.close()
finally:
    _srv.shutdown(); shutil.rmtree(APP, ignore_errors=True)      # 鍵の 入った 写しを 残さない
if MODE == 'tut': json.dump(META, open(OUT + '/meta.json', 'w'), ensure_ascii=False, indent=1)
print('errors', errs[:5])
