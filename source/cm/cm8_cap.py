# CM 第8弾（cm8.html）の 画面を 撮る：App Store版の 本物の パッケージを テスト用ブラウザで 動かして 撮る（443×868・3倍）
#   python3 cm8_cap.py <組み立てた パッケージの Resources> [名前,名前,…]   → /tmp/cm8/cap/<名前>.png と meta.json（OUT＝出す 所・SCALE＝倍率）
#   ・パッケージは 一時フォルダに 写して「window.__NATIVE = true」に してから 使い、おわったら 消す（Resources の index.html には データ更新の 鍵が 入って いる）
#   ・読み取りは アプリの 流れの まま（帯・ポイント・判定）。読み取った 中身だけ 例の 画面（assets/ex_odds0〜2.png：架空の レース「テンゲル賞」）と 同じ 値に 差しかえる
#   ・時計は 2026/10/14 17:32（例の 画面と 同じ 日・発走 18:05 の 前）。開催場の 名前・版の 名前は 撮る 前に 画面の 字から 消す（これまでの CM と 同じ）
#   ・撮った 画面には まさちゃんの 絵が 入るので リポジトリには 入れない
import os, sys, time, json, datetime, shutil, tempfile, threading, functools, http.server
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PORT = 8893; OUT = os.environ.get('OUT', '/tmp/cm8/cap'); os.makedirs(OUT, exist_ok=True)
FAKE = open(os.path.join(W, 'test_tc.py'), encoding='utf8').read().split('FAKE = """')[1].split('"""')[0]
sys.path.insert(0, W); from toys_for_test import OPEN_TOYS_JS
HIDE = '#toast,.toast,#minibar,.minibar,#minidn,.minidn{display:none!important}'
RES = sys.argv[1]
ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 else None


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


SCALE = float(os.environ.get('SCALE', '3'))
def want(n): return not ONLY or n in ONLY
# 例の 画面（cm/assets/ex_odds0〜2.png：架空の レース「テンゲル賞」）と 同じ 中身
H = [(6, 2.1, '1.1-1.3'), (2, 3.4, '1.3-1.8'), (10, 5.2, '1.6-2.3'), (7, 7.8, '2.0-2.9'), (1, 9.5, '2.4-3.6'), (4, 12.4, '2.9-4.4'),
     (11, 16.8, '3.6-5.5'), (5, 22.5, '4.5-6.9'), (9, 31.0, '5.8-8.9'), (3, 45.6, '7.9-12.1'), (8, 58.3, '9.8-15.0'), (12, 82.1, '13.5-20.6')]
OCR = {'venue': '大井', 'date': '2026-10-14', 'r': 9, 'rname': 'テンゲル賞', 'start': '18:05', 'dist': 1400, 'surface': 'ダ', 'baba': '良', 'n': 12,
       'horses': [{'no': n, 'tan': t, 'fuku': f} for n, t, f in sorted(H)],
       's1': {'combo': '6-2-10', 'odds': 18.5}, 's5': {'combo': '6-7-2', 'odds': 42.6}, 's10': {'combo': '10-6-2', 'odds': 78.9}}
APP = tempfile.mkdtemp(prefix='cm8app_'); shutil.copytree(RES, APP, dirs_exist_ok=True)
_ix = os.path.join(APP, 'index.html'); _h = open(_ix, encoding='utf8').read(); _a = "window.__NATIVE = location.protocol === 'tengel:';"
assert _h.count(_a) == 1, 'App Store版の パッケージでは ないかも'
open(_ix, 'w', encoding='utf8').write(_h.replace(_a, 'window.__NATIVE = true;')); del _h


class _H(http.server.SimpleHTTPRequestHandler):      # アプリの 中と 同じ 読み方（道の いちばん 後ろの 名前 だけ：AppFiles.swift の lastPathComponent）
    def translate_path(self, path):
        return os.path.join(APP, os.path.basename(path.split('?')[0].split('#')[0]) or 'index.html')
    def log_message(self, *a): pass


_srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(_H, directory=APP)); threading.Thread(target=_srv.serve_forever, daemon=True).start()
errs = []
META = json.load(open(OUT + '/meta.json')) if os.path.exists(OUT + '/meta.json') else {}
SCRUB = r"""() => { const R = [[/大井 第13改訂版/g, ''], [/第13改訂版/g, ''], [/大井 /g, ''], [/大井/g, ''], [/改訂版/g, '']];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  for (const n of nodes) { let t = n.nodeValue; if (!/大井|改訂版/.test(t)) continue; for (const [re, to] of R) t = t.replace(re, to); n.nodeValue = t; }
  for (const el of document.querySelectorAll('input, textarea')) { if (/大井/.test(el.value)) el.value = el.value.replace(/大井/g, ''); if (/大井/.test(el.placeholder || '')) el.placeholder = ''; }
  return [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && /大井|改訂版/.test(e.textContent)).length; }"""
def shot(pg, name, wait=500, rings=()):
    pg.wait_for_timeout(wait)
    left = pg.evaluate(SCRUB)
    if left: print('  ⚠️ 残った 文字', name, left, flush=True)
    META[name] = {'rings': pg.evaluate("""(sels) => sels.map(s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { s, x: b.left, y: b.top, w: b.width, h: b.height }; })""", list(rings))}
    pg.screenshot(path=f'{OUT}/{name}.png', animations='disabled'); print('📸', name, flush=True)
def scroll_to(pg, sel, pad=8):
    pg.evaluate("([s, p]) => { const e = document.querySelector(s); if (!e) return; const h = (document.querySelector('header.top') || { getBoundingClientRect: () => ({ bottom: 0 }) }).getBoundingClientRect().bottom; scrollTo(0, e.getBoundingClientRect().top + scrollY - h - p); }", [sel, pad])
    pg.wait_for_timeout(500)
try:
    with sync_playwright() as pw:
        bb = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        ctx = bb.new_context(viewport={'width': 443, 'height': 868}, device_scale_factor=SCALE, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE)
        ctx.add_init_script("try { if (!localStorage.getItem('tengel.first')) localStorage.setItem('tengel.first', JSON.stringify({ oshi: '2026-10-01T00:00:00.000Z', fig: '2026-10-01T00:00:00.000Z' })); } catch (e) {}")
        pg = ctx.new_page()
        pg.clock.install(time=datetime.datetime(2026, 10, 14, 17, 32, 0, tzinfo=datetime.timezone(datetime.timedelta(hours=9))))
        pg.clock.resume()
        pg.on('pageerror', lambda e: errs.append(str(e)[:150]))
        pg.goto(f'http://127.0.0.1:{PORT}/index.html'); pg.wait_for_timeout(2500); gate(pg); pg.wait_for_timeout(900)
        pg.add_style_tag(content=HIDE)
        print('now', pg.evaluate("() => new Date().toString()"))
        # 読み取りの 中身だけ 差しかえる（アプリの 流れ・帯・ポイントは 本物）：sample.json は __ocrGo() で 返す
        pg.evaluate("""async (d) => { const s = await window.claude.use('sample'); s.json = () => new Promise(res => { window.__ocrGo = () => res(JSON.parse(JSON.stringify(d))); }); }""", OCR)
        pg.click('#sampleBtn'); pg.wait_for_timeout(1500)
        scroll_to(pg, '#ocrBtn', 70)
        pg.set_input_files('#ocrFile', [f'{W}/cm/assets/ex_odds{i}.png' for i in range(3)]); pg.wait_for_timeout(700)
        if want('read'): shot(pg, 'read', rings=['#ocrMsg .banner', '#ocrMsg .spin', '#ocrBtn'])
        pg.evaluate("() => window.__ocrGo()"); pg.wait_for_timeout(2000)
        if want('read_done'):
            scroll_to(pg, '#ocrBtn', 70); shot(pg, 'read_done', rings=['#ocrMsg .banner'])
        if want('hero2'):
            scroll_to(pg, '#result', 6); shot(pg, 'hero2', rings=['#result .lbadge', '#result ol.zones > li:nth-child(1)', '#result ol.zones > li:nth-child(2)'])
        if want('zones2'):
            scroll_to(pg, '#result ol.zones', 14); shot(pg, 'zones2', rings=['.zrsv[data-zrsv="0"]'])
        # 予約：第1ゾーンの「買い目を予約」→ 予約の 札 → 予約 → 結果待ちの 一覧
        if any(want(n) for n in ('rsv_card', 'rsv_done', 'rsv_list')):
            pg.locator('.zrsv[data-zrsv="0"]').first.click(); pg.wait_for_timeout(1200)
            info = pg.evaluate("""() => { const r = document.querySelector('[data-rsv=reserve]'); const c = r && r.closest('.card, section, div[id]'); return { btn: !!r, card: c ? (c.id || c.className) : null, y: r ? r.getBoundingClientRect().top : null }; }""")
            print('rsv', info, flush=True)
            sel = '#' + info['card'] if info['card'] and not ' ' in info['card'] and pg.locator('#' + info['card']).count() else None
            if sel: scroll_to(pg, sel, 6)
            if want('rsv_card'): shot(pg, 'rsv_card')
            dn = pg.locator('#recCard button:has-text("編集を完了")')
            print('edit-done buttons', dn.count(), flush=True)
            for i in range(dn.count()):
                try: dn.nth(0).click(timeout=2000); pg.wait_for_timeout(400)
                except Exception as e: print('done fail', str(e)[:80])
            b = pg.locator('[data-rsv=reserve]').first; b.scroll_into_view_if_needed(); pg.wait_for_timeout(300)
            pg.evaluate("() => { window.__toasts = []; const t = document.querySelector('#toast'); if (t) new MutationObserver(() => window.__toasts.push(t.textContent)).observe(t, { childList: true, subtree: true, characterData: true }); }")
            if want('rsv_btn'): shot(pg, 'rsv_btn', rings=['[data-rsv=reserve]'])
            b.click(); pg.wait_for_timeout(1500); pg.evaluate("() => { if (window.TengelRsv) TengelRsv.drop(); }")
            print('toasts', pg.evaluate("() => window.__toasts"), flush=True)
            if sel: scroll_to(pg, sel, 6)
            if want('rsv_done'): shot(pg, 'rsv_done')
            pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(300)
            pg.locator('#rsvBtn').click(); pg.wait_for_timeout(1200)
            if want('rsv_list'): shot(pg, 'rsv_list', rings=['#rsvOv .msb > *:first-child', '#rsvOv .msb .card, #rsvOv .msb .rvrow'])
            pg.locator('#rsvOv [data-rv=close]').click(); pg.wait_for_timeout(500)
        # 結果を 入れる → PUSH → 演出 → ボード
        if any(want(n) for n in ('push', 'board_hit')):
            pg.click('.tabbar button[data-tab=rec]'); pg.wait_for_timeout(700)
            rid = pg.evaluate("(() => { const b = [...TengelLocal.mem.bets.values()].find(x => x.rsv && x.rsv.state === 'reserved'); return b ? b.id : null; })()")
            row = pg.locator(f'#recList .lrow[data-id="{rid}"]'); row.locator('.lmain').click(); pg.wait_for_timeout(600)
            fm = row.locator('.rsvf')
            for k, v in zip(('p1', 'p2', 'p3'), ('6', '2', '10')): fm.locator(f'[data-k={k}]').fill(v)
            fm.locator('[data-k=p3]').dispatch_event('input'); pg.wait_for_timeout(300)
            if want('res_in'): shot(pg, 'res_in')
            fm.locator('[data-act=rsave]').click(); pg.wait_for_timeout(2200)
            print('fx', pg.evaluate("() => TengelFx.current()"), flush=True)
            if want('push'): shot(pg, 'push', 300)
            pg.evaluate("() => TengelFx.tap()")
            ph = []
            for i in range(80):
                pg.wait_for_timeout(250); c = pg.evaluate("() => { const c = TengelFx.current(); const hb = document.querySelector('#fxOv .hb'); return [c && c.phase, !!hb, hb ? getComputedStyle(hb).opacity : null]; }")
                ph.append(c)
                if c[1] and c[2] == '1' and i > 8: break
            print('phases', ph[::4], flush=True)
            pg.wait_for_timeout(1500)
            if want('board_hit'): shot(pg, 'board_hit', 200)
            pg.evaluate("() => TengelFx.close()"); pg.wait_for_timeout(600)
        # 結果ボード（第4.329版の 35枚の うち、CM と 製品ページで 見せる 6枚：前の bcp_* は アプリに もう ない）。付けて いる ものを かえて、本番と 同じ 出し方（TengelFx.show）で 出す。色は 当たりの 大きさで かわる
        RANK = {'6': 1, '2': 2, '10': 3, '7': 4, '1': 5, '4': 6, '11': 7, '5': 8, '9': 9, '3': 10, '8': 11, '12': 12}
        TRI = {'hit': [6, 2, 10], 'big': [11, 6, 2], 'sd': [3, 6, 2], 'sgd': [3, 11, 6], 'gk': [3, 11, 6]}
        # 大きさ：nm＝時計の 帯と ホームバーの 所を のぞいた 画面・nm_890／nm_914＝画面の いちばん 下まで（本物の iPhone と 同じ：絵は ホームバーの 所まで ある。CM と 製品ページの 端末 22・プレビュー 46）
        for iid, kd in (('ukiyoe', 'gk'), ('gold', 'sd'), ('pirate', 'big'), ('cute', 'sd'), ('deepsea', 'sgd'), ('night', 'hit')):
            for hh, ins in ((868, 0), (890, 22), (914, 34)):
                nm = 'rb_' + iid + ('' if hh == 868 else f'_{hh}')
                if not want(nm): continue
                spec = {'force': kd, 'r': 9, 'n': 12, 'ranks': RANK, 'rows': [{'t': '3連単', 'state': '的中', 'hits': [TRI[kd]], 'n': 12}, {'t': '馬単', 'state': '的中', 'hits': [TRI[kd][:2]], 'n': 6}, {'t': 'ワイド', 'state': '不的中', 'hits': [], 'n': 3}]}
                pg.set_viewport_size({'width': 443, 'height': hh}); pg.evaluate("(v) => document.documentElement.style.setProperty('--bottom-inset', v + 'px')", ins); pg.wait_for_timeout(250)
                pg.evaluate("([s, id]) => { TengelFx.set({ calm: true }); TengelWallet.board.active = () => id; TengelFx.show(Object.assign({ streak: { hit: 1, big: 2, sd: 3, sgd: 4, gk: 4 }[s.force] || 1 }, s)); }", [spec, iid]); pg.wait_for_timeout(400); pg.evaluate("() => TengelFx.tap()")
                pg.wait_for_function("(id) => { const n = TengelBoard.now(); return n && n.id === id && n.on && n.end; }", arg=iid, timeout=15000); shot(pg, nm, 500)
                print(nm, kd, '時計の 帯', pg.evaluate("() => { const x = (window.__bridge || []).filter(q => q.name === 'statusBar').pop(); return x ? x.payload : document.querySelector('#fxOv').getAttribute('data-sb'); }"), flush=True)
                pg.evaluate("() => { TengelFx.close(); TengelFx.set({ calm: false }); document.documentElement.style.removeProperty('--bottom-inset'); }"); pg.wait_for_timeout(300)
        pg.set_viewport_size({'width': 443, 'height': 868}); pg.wait_for_timeout(200)
        # 推し馬（作戦会議の 推し馬の ボード：架空の 馬）
        if any(want(n) for n in ('oshi_form', 'oshi', 'plan')):
            pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(500); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(300)
            pg.locator('#planBtn').click(); pg.wait_for_function("() => window.TCPlan && TCPlan.isOpen()", timeout=60000); pg.wait_for_timeout(600)
            if want('plan'): shot(pg, 'plan')
            pg.locator('#tcPlan [data-p=oadd]').click(); pg.wait_for_timeout(400)
            vals = {'name': 'テンゲルスター', 'p0': 'テンゲルキング', 'p1': 'テンゲルクイーン', 'p2': 'キングテンゲル', 'p3': 'テンゲルビーナス', 'p4': 'テンゲルカイザー', 'p5': 'テンゲルプリマ',
                    'p6': 'テンゲルロード', 'p7': 'テンゲルレディ', 'p8': 'テンゲルナイト', 'p9': 'テンゲルティアラ', 'p10': 'テンゲルエース', 'p11': 'テンゲルルナ', 'p12': 'テンゲルボルト', 'p13': 'テンゲルソレイユ'}
            for k, v in vals.items():
                l = pg.locator(f'#tcPlan [data-o={k}]')
                if l.count(): l.fill(v)
            pg.locator('#tcPlan [data-o=memo]').fill('ダート1400mが得意\n雨の日も走れる')
            if want('oshi_form'): shot(pg, 'oshi_form')
            pg.locator('#tcPlan [data-p=osave]').click(); pg.wait_for_timeout(500)
            t = pg.locator('#tcPlan [data-p=otog]')
            if t.count(): t.first.click(); pg.wait_for_timeout(400)
            pg.evaluate("() => { const c = document.querySelector('#tcPlan .oboard'); if (c) c.scrollIntoView({ block: 'start' }); }"); pg.wait_for_timeout(400)
            if want('oshi'): shot(pg, 'oshi')
            pg.locator('#tcPlan [data-p=close]').click(); pg.wait_for_timeout(400)
        # カードバトル（コンピュータと 対戦）
        if any(want(n) for n in ('cb_menu', 'cb_game', 'cb_set')):
            pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(400); pg.evaluate('scrollTo(0,0)')
            print('toys', pg.evaluate(OPEN_TOYS_JS, ['cb', 'drop']), flush=True); pg.wait_for_timeout(500)
            pg.locator('#cbFab .fabi').click()
            pg.wait_for_function("() => !!window.CBApp && !!document.querySelector('#cbOv.on')", timeout=30000); pg.wait_for_timeout(1500)
            if want('cb_menu'): shot(pg, 'cb_menu')
            pg.evaluate("() => { CBApp._opt = { hands: [['k', '7', '5', '3', '2', '1', 'm'], ['6', '5', '4', '3', '2', '1', '1']], turns: 5 }; }")
            pg.locator('#cbOv .cbmenu [data-cb=cpu]').click()
            pg.wait_for_function("() => window.CBApp && CBApp._t.idle", timeout=30000); pg.wait_for_timeout(1500)
            if want('cb_game'): shot(pg, 'cb_game')
            c = pg.locator('#cbOv .cbhand .cbc').first; c.click(); pg.wait_for_timeout(600)
            if want('cb_card'): shot(pg, 'cb_card')
            b = pg.locator('#cbOv .cbmod .cbb').first
            if b.count(): b.click(); pg.wait_for_timeout(400)
            try: pg.wait_for_function("() => window.CBApp && CBApp._t.idle", timeout=20000)
            except Exception as e: print('idle?', str(e)[:60])
            pg.wait_for_timeout(1200)
            if want('cb_set'): shot(pg, 'cb_set')
            pg.evaluate("() => CBApp.close()"); pg.wait_for_timeout(600)
        if want('rec'):
            pg.click('.tabbar button[data-tab=rec]'); pg.wait_for_timeout(900); pg.evaluate('scrollTo(0,0)'); shot(pg, 'rec')
        if want('stats'):
            pg.click('.tabbar button[data-tab=stats]'); pg.wait_for_timeout(1200); pg.evaluate('scrollTo(0,0)'); shot(pg, 'stats')
            pg.evaluate('scrollTo(0, 700)'); shot(pg, 'stats2')
        if want('mother'):
            pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(1000); scroll_to(pg, '#setMother', 6); shot(pg, 'mother')
        if want('zone_edit'):      # 買い目編集（経験者まで）
            pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(1000); scroll_to(pg, '#zoneCard', 6); shot(pg, 'zone_edit')
        if want('manual'):
            pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(400); pg.evaluate('scrollTo(0,0)')
            pg.locator('#manBtn').click(); pg.wait_for_timeout(2500)
            print('manual url', pg.url, flush=True)
            shot(pg, 'manual')
            if 'manual.html' in pg.url: pg.go_back(); pg.wait_for_timeout(2500); gate(pg); pg.add_style_tag(content=HIDE)
            else: pg.evaluate("() => { const o = document.querySelector('#manOv'); if (o) o.remove(); document.documentElement.style.overflow = ''; document.body.style.overflow = ''; }"); pg.wait_for_timeout(400)
        # トレーニングセンター：PUSH → 落とし玉の 台
        if any(want(n) for n in ('tc_push', 'tc_drop', 'tc_ball')):
            pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(400); pg.evaluate('scrollTo(0,0)')
            pg.evaluate(OPEN_TOYS_JS, ['cb', 'drop']); pg.wait_for_timeout(300)
            pg.locator('#tcFab').click()
            pg.wait_for_function("() => window.TCApp && TCApp.state && window.TCCare && TCCare.on && !document.querySelector('#tcOv .tcld')", timeout=90000); pg.wait_for_timeout(1500)
            pg.wait_for_function("() => window.TCDrop && TCDrop.ready()", timeout=30000)
            pg.evaluate("n => { const S = TCCare.S, s = TCApp.state; S.stock = n; S.stockShow = n; s.stock = n; s.stockAt = Date.now(); S.high = 0; s.high = 0; }", 12)
            pg.evaluate("() => { const S = TCCare.S; if (!(S.push && S.push.hideT == null)) TCCare.pushShow(S.lastT + 0.05); }"); pg.wait_for_timeout(1600)
            if want('tc_push'): shot(pg, 'tc_push', 200, rings=['#tcOv .tcst'])
            META.setdefault('tc_push', {})['G'] = pg.evaluate('() => TCCare.PUSHG')
            G = pg.evaluate("() => TCCare.PUSHG")
            r = pg.evaluate("() => { const b = document.querySelector('#tcOv .tcst').getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }")
            pg.mouse.click(r[0] + G['dp'][0] / 1052 * r[2], r[1] + G['dp'][1] / 1657 * r[3])
            try: pg.wait_for_function("() => TCDrop.isOpen()", timeout=8000)
            except Exception as e: print('drop open?', str(e)[:60])
            pg.wait_for_timeout(1800)
            if want('tc_drop'): shot(pg, 'tc_drop', 200)
            try:
                pg.evaluate("() => TCDrop.tap('go')")
                pg.wait_for_timeout(900)
                if want('tc_ball'): shot(pg, 'tc_ball', 100)
            except Exception as e: print('ball?', str(e)[:80])
            pg.evaluate("() => { try { TCApp.close(); } catch (e) {} }"); pg.wait_for_timeout(800)
        # 思い出フィギュア（架空の レース）
        if any(want(n) for n in ('fig_race', 'fig_design', 'fig_prev', 'fig_booth', 'fig_booth5')):
            pg.evaluate("""async () => {
              const mk = (id, r, rname, bets, res, fx) => ({ id, date: '2026-10-1' + (r === 9 ? '4' : '1'), venue: '', r, rname, n: 12, types: Object.keys(bets),
                n1: res[0], n2: res[1], n3: res[2], p1: 1, p2: 2, p3: 3, stake: '', payout: '', horses: [], dist: 1400, surface: 'ダ', pn: ['テンゲルスター', 'テンゲルゴールド', ''],
                rsv: { state: 'done', types: Object.keys(bets), bets, result: { p: [[res[0]], [res[1]], [res[2]]] }, fx, at: new Date().toISOString() },
                mem: { at: new Date().toISOString(), v: 'a' } });
              await TengelLocal.putBets([mk('cmfig1', 9, 'テンゲル賞', { '3連単': [[6, 2, 10]], '馬単': [[6, 2]] }, [6, 2, 10], 'gd')]); }""")
            pg.evaluate("() => TengelWallet.grant('cm-fig-pts', 99999, 'CM')"); pg.wait_for_timeout(400)
            pg.reload(); pg.wait_for_timeout(2500); gate(pg); pg.wait_for_timeout(900); pg.add_style_tag(content=HIDE)
            pg.click('.tabbar button[data-tab=rec]'); pg.wait_for_timeout(800)
            fb = pg.locator('#recList [data-act=figmake]')
            print('figmake', fb.count(), flush=True)
            fb.first.click()
            pg.wait_for_function("() => window.FigApp && FigApp._t.mode === 'make'", timeout=30000); pg.wait_for_timeout(800)
            if want('fig_race'): shot(pg, 'fig_race')
            pg.locator('#fgOv .fgrace').first.click(); pg.wait_for_timeout(900)
            pg.wait_for_function("() => [...document.querySelectorAll('#fgOv .fgd img')].every(i => i.complete && i.naturalWidth > 0)", timeout=20000)
            if want('fig_design'): shot(pg, 'fig_design')
            pg.locator('#fgOv .fgd[data-n="8"]').click()
            pg.wait_for_function("() => FigApp._t.room && FigApp._t.room.F && document.querySelector('#fgOv .fgld').hidden", timeout=180000); pg.wait_for_timeout(2500)
            if want('fig_prev'): shot(pg, 'fig_prev', 200)
            pg.locator('#fgOv [data-fg=buy1]').click(); pg.wait_for_timeout(300); pg.locator('#fgOv [data-fg=buy2]').click()
            try:
                pg.wait_for_function("() => FigApp._t.mode === 'booth' && document.querySelector('#fgOv .fgld').hidden", timeout=180000); pg.wait_for_timeout(1200)
                pg.evaluate("() => FigApp._t.draw()"); pg.wait_for_timeout(800)
                if want('fig_booth'): shot(pg, 'fig_booth', 200)
                if want('fig_booth5'):
                    pg.evaluate("() => TengelWallet.grant('cm-fig-pts2', 99999, 'CM')"); pg.evaluate("() => TengelWallet.grant('cm-fig-pts3', 99999, 'CM')"); pg.wait_for_timeout(300)
                    pg.evaluate("() => FigApp._t.tapSlot(0)")
                    pg.wait_for_function("() => FigApp._t.mode === 'booth' && document.querySelector('#fgOv .fgld').hidden", timeout=180000); pg.wait_for_timeout(600)
                    for k, n in enumerate([1, 3, 4, 5]):
                        pg.evaluate("() => FigApp.make({ race: 'cmfig1' })"); pg.wait_for_timeout(600)
                        pg.locator(f'#fgOv .fgd[data-n="{n}"]').click()
                        pg.wait_for_function("() => FigApp._t.room && FigApp._t.room.F && document.querySelector('#fgOv .fgld').hidden", timeout=180000); pg.wait_for_timeout(800)
                        pg.locator('#fgOv [data-fg=buy1]').click(); pg.locator('#fgOv [data-fg=buy2]').click()
                        pg.wait_for_function("() => FigApp._t.mode === 'booth' && document.querySelector('#fgOv .fgld').hidden", timeout=180000); pg.wait_for_timeout(600)
                        pg.evaluate(f"() => FigApp._t.tapSlot({k + 1})")
                        pg.wait_for_function("() => FigApp._t.mode === 'booth' && document.querySelector('#fgOv .fgld').hidden", timeout=180000); pg.wait_for_timeout(600)
                        print('placed', k + 1, flush=True)
                    pg.evaluate("() => FigApp._t.draw()"); pg.wait_for_timeout(1200)
                    shot(pg, 'fig_booth5', 300)
            except Exception as e: print('booth?', str(e)[:80])
        bb.close()
finally:
    _srv.shutdown(); shutil.rmtree(APP, ignore_errors=True)      # 鍵の 入った 写しを 残さない
json.dump(META, open(OUT + '/meta.json', 'w'), ensure_ascii=False, indent=1)
print('errors', errs[:5])
