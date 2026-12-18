# CM 第8弾 35秒版 第3版（cm8d.html）の 新しい 場面を 撮る（しくみは cm8c_cap.py と 同じ：App Store版の 本物の パッケージを テスト用ブラウザで 動かす・443×868）
#   python3 cm8d_cap.py <Resources> cbrev   → /tmp/cm8d/cb/f_NNN.jpg（カードバトル：さいごの ターン 1 と 幻の馬 → 1の 逆転勝利 → あなたの勝ち！・1/60秒ずつ）
#   python3 cm8d_cap.py <Resources> figwall → /tmp/cm8d/fig/booth_N.png（思い出フィギュアブース 5つ ぜんぶに 8体ずつ 飾った 画面：架空の レース）
#   ・パッケージは 一時フォルダに 写して「window.__NATIVE = true」に してから 使い、おわったら 消す（Resources の index.html には データ更新の 鍵が 入って いる）
#   ・時計は 2026/10/14 17:32。開催場の 名前・版の 名前は 画面の 字から 消す
#   ・撮った 画面には まさちゃんの 絵が 入るので リポジトリには 入れない
import os, sys, time, json, datetime, shutil, tempfile, threading, functools, http.server
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PORT = 8897; OUT = os.environ.get('OUT', '/tmp/cm8d/cap'); os.makedirs(OUT, exist_ok=True)
FAKE = open(os.path.join(W, 'test_tc.py'), encoding='utf8').read().split('FAKE = """')[1].split('"""')[0]
sys.path.insert(0, W); from toys_for_test import OPEN_TOYS_JS
HIDE = '#toast,.toast,#minibar,.minibar,#minidn,.minidn{display:none!important}'
RES = sys.argv[1]
MODE = sys.argv[2] if len(sys.argv) > 2 else 'cbrev'
ONLY = None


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


SCALE = float(os.environ.get('SCALE', '2'))
def want(n): return not ONLY or n in ONLY
# 例の 画面（cm/assets/ex_odds0〜2.png：架空の レース「テンゲル賞」）と 同じ 中身
H = [(6, 2.1, '1.1-1.3'), (2, 3.4, '1.3-1.8'), (10, 5.2, '1.6-2.3'), (7, 7.8, '2.0-2.9'), (1, 9.5, '2.4-3.6'), (4, 12.4, '2.9-4.4'),
     (11, 16.8, '3.6-5.5'), (5, 22.5, '4.5-6.9'), (9, 31.0, '5.8-8.9'), (3, 45.6, '7.9-12.1'), (8, 58.3, '9.8-15.0'), (12, 82.1, '13.5-20.6')]
OCR = {'venue': '大井', 'date': '2026-10-14', 'r': 9, 'rname': 'テンゲル賞', 'start': '18:05', 'dist': 1400, 'surface': 'ダ', 'baba': '良', 'n': 12,
       'horses': [{'no': n, 'tan': t, 'fuku': f} for n, t, f in sorted(H)],
       's1': {'combo': '6-2-10', 'odds': 18.5}, 's5': {'combo': '6-7-2', 'odds': 42.6}, 's10': {'combo': '10-6-2', 'odds': 78.9}}
APP = tempfile.mkdtemp(prefix='cm8dapp_'); shutil.copytree(RES, APP, dirs_exist_ok=True)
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

TEST_ON = "() => { window.__TEST = true; window.TCTest = window.TCTest || { head: () => '', isOpen: () => false, open() {}, close() {}, html: () => '' }; }"
TEST_OFF = "() => { delete window.__TEST; const t = document.querySelector('#testTag'); if (t) t.remove(); }"
try:
    with sync_playwright() as pw:
        bb = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        ctx = bb.new_context(viewport={'width': 443, 'height': 868}, device_scale_factor=SCALE, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE)
        ctx.add_init_script("try { if (!localStorage.getItem('tengel.first')) localStorage.setItem('tengel.first', JSON.stringify({ oshi: '2026-10-01T00:00:00.000Z', fig: '2026-10-01T00:00:00.000Z' })); } catch (e) {}")
        if MODE == 'shoot': ctx.add_init_script('window.__TEST = true;')      # 射的抽選：ウルトラパックを「買ったことに」する 道具（TengelTestUltra）は テスト版の 印が 読みこみの 時に いる
        pg = ctx.new_page()
        pg.clock.install(time=datetime.datetime(2026, 10, 14, 17, 32, 0, tzinfo=datetime.timezone(datetime.timedelta(hours=9))))
        pg.clock.resume()
        pg.on('pageerror', lambda e: errs.append(str(e)[:150]))
        pg.goto(f'http://127.0.0.1:{PORT}/index.html'); pg.wait_for_timeout(2500); gate(pg); pg.wait_for_timeout(900)
        pg.add_style_tag(content=HIDE + '#testTag,#testWipe,#setTest{display:none!important}')
        def tc_open():
            pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(400); pg.evaluate('scrollTo(0,0)')
            pg.evaluate(OPEN_TOYS_JS, ['cb', 'drop']); pg.wait_for_timeout(300)
            pg.locator('#tcFab').click()
            pg.wait_for_function("() => window.TCApp && TCApp.state && window.TCCare && TCCare.on && !document.querySelector('#tcOv .tcld')", timeout=90000); pg.wait_for_timeout(1500)
        def fresh(d):
            os.makedirs(d, exist_ok=True)
            for f in os.listdir(d): os.remove(os.path.join(d, f))
        if MODE == 'cbrev':
            # カードバトル：ターン1 2 対 3（勝ち）→ ターン2 3 対 2（負け）→ ターン3 1 対 幻の馬（負け → 1を 3まい 見せて 逆転勝利！）→ 2-1 で あなたの勝ち！
            CD = '/tmp/cm8d/cb'; fresh(CD)
            STEP = """async (dt) => {
              const T = CBApp._t; T.tick(dt);
              for (let i = 0; i < 40; i++) await null;
              const now = T.now, ov = document.getElementById('cbOv'), V = window.__cbv || (window.__cbv = { track: [], seen: new WeakSet() });
              ov.getAnimations({ subtree: true }).forEach(a => { if (V.seen.has(a)) return; V.seen.add(a); try { a.pause(); } catch (e) { } V.track.push({ a, at: now }); });
              V.track = V.track.filter(o => { try { if (o.a.playState === 'idle') return false; o.a.currentTime = Math.max(0, now - o.at); return true; } catch (e) { return false; } });
              return V.track.length; }"""
            def settle(sec):
                for i in range(int(sec * 60)): pg.evaluate(STEP, 1000 / 60)
            pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(400); pg.evaluate('scrollTo(0,0)')
            pg.evaluate(OPEN_TOYS_JS, ['cb', 'drop']); pg.wait_for_timeout(300)
            pg.locator('#cbFab .fabi').click()
            pg.wait_for_function("() => !!window.CBApp && !!document.querySelector('#cbOv.on')", timeout=30000); pg.wait_for_timeout(1500)
            pg.evaluate("() => { CBApp._guard = 0; CBApp._limit = 0; CBApp._t.setSet('bgm', false); }")
            pg.evaluate("() => { const T = CBApp._t, s = T.state; s.coin = 128; s.streak = 4; s.cps = 0; s.qt = { n: 8, at: Date.now() }; s.ms = { m: T.msKey(), cpu: 9, fr: 0, got: { cpu: [3, 5, 6, 7, 8, 9], fr: [] }, live: '' }; T.save(); }")
            pg.evaluate("() => { CBApp._t.manual(true); CBApp._think = () => 1e9; CBApp._opt = { hands: [['1', '1', '1', '2', '3'], ['m', '2', '3', '5', '7']], turns: 3, full: true }; }")
            if pg.evaluate("() => CBApp._t.screen") != 'menu': pg.evaluate("() => CBApp._t.menu()")
            settle(0.5)
            def tapc(k): pg.locator(f'#cbOv .cbhand .cbc:has(img[src="cb_s{k}.webp"])').first.click(); pg.wait_for_timeout(40)
            def play(k): tapc(k); settle(0.3); pg.locator('#cbOv .cbmod [data-cb=set]').click(); pg.wait_for_timeout(40)
            def opp(a):
                return pg.evaluate("""a => { const m = CBApp._t.match, S = m._.state(), h = S.p[1].hand, U = k => { const c = h.find(x => x.k === String(k)); return c ? c.u : -1; };
                  const b = Object.assign({}, a); if (b.k != null) { b.u = U(b.k); delete b.k; } return m._.apply(1, b); }""", a)
            def clear_modals():
                for sel in ('sixno', 'kskip', 'mskip', 'p3no', 'revno', 'x7no', 'p7no', 'effno'):
                    if pg.locator(f'#cbOv [data-cb={sel}]').count():
                        try: pg.locator(f'#cbOv [data-cb={sel}]').first.click(timeout=1500); settle(0.8)
                        except Exception: pass
            pg.locator('#cbOv .cbmenu [data-cb=cpu]').click(); settle(5.0); clear_modals()
            play('2'); settle(0.8); print('opp1', opp({'t': 'set', 'k': 3}), flush=True); settle(7.5); clear_modals()
            play('3'); settle(0.8); print('opp2', opp({'t': 'set', 'k': 2}), flush=True); settle(7.5); clear_modals()
            print('view', pg.evaluate("() => { const v = CBApp._t.view; return v ? [v.phase, v.my.wins, v.op.wins, v.my.hand.map(c => c.k).join(''), v.turn] : null; }"), flush=True)
            fr = [0]; marks = {}
            def snap(n, stop=None):
                for i in range(n):
                    pg.evaluate(STEP, 1000 / 60); pg.screenshot(path=f'{CD}/f_{fr[0]:03d}.jpg', type='jpeg', quality=90); fr[0] += 1
                    if stop and stop(): return True
                return False
            snap(10)
            tapc('1'); marks['pick'] = fr[0]; snap(24)
            pg.locator('#cbOv .cbmod [data-cb=set]').click(); marks['set'] = fr[0]; snap(30)
            print('opp3', opp({'t': 'set', 'k': 'm'}), flush=True); marks['opp'] = fr[0]
            got = snap(900, lambda: pg.locator('#cbOv .cbask [data-cb=revyes]').count() > 0)
            marks['ask'] = fr[0]; print('ask', got, fr[0], flush=True)
            snap(int(os.environ.get('ASK_WAIT', '40')))
            pg.locator('#cbOv .cbask [data-cb=revyes]').first.click(); marks['yes'] = fr[0]; print('revyes', fr[0], flush=True)
            snap(int(os.environ.get('CB_N', '560')))
            print('gift', pg.evaluate("() => { const g = document.querySelector('#cbOv .cbend .gift'); return g ? g.innerText : null; }"), 'coin', pg.evaluate("() => CBApp._t.state.coin"), flush=True)
            print('end', pg.evaluate("() => { const e = document.querySelector('#cbOv .cbend'); return e ? e.innerText.slice(0, 80) : null; }"), flush=True)
            json.dump({'marks': marks, 'n': fr[0]}, open(f'{CD}/meta.json', 'w')); print('marks', marks, flush=True)
        elif MODE == 'figwall':
            # 思い出フィギュアブース：1体目は アプリの 流れで 作る（レースの 文 info を もらう）→ のこり 39体は 同じ 形で 名前を かえて 台帳に 足す（ポイントを 使って 作る 道具 fig.buy）
            FD = '/tmp/cm8d/fig'; fresh(FD)
            pg.evaluate("""async () => {
              const mk = (id, r, rname, bets, res, fx) => ({ id, date: '2026-10-1' + (r === 9 ? '4' : '1'), venue: '', r, rname, n: 12, types: Object.keys(bets),
                n1: res[0], n2: res[1], n3: res[2], p1: 1, p2: 2, p3: 3, stake: '', payout: '', horses: [], dist: 1400, surface: 'ダ', pn: ['テンゲルスター', 'テンゲルゴールド', ''],
                rsv: { state: 'done', types: Object.keys(bets), bets, result: { p: [[res[0]], [res[1]], [res[2]]] }, fx, at: new Date().toISOString() },
                mem: { at: new Date().toISOString(), v: 'a' } });
              await TengelLocal.putBets([mk('cmfig1', 9, 'テンゲル賞', { '3連単': [[6, 2, 10]], '馬単': [[6, 2]] }, [6, 2, 10], 'gd')]); }""")
            for k in range(14): pg.evaluate(f"() => TengelWallet.grant('cm-fig-pts{k}', 99999, 'CM')")
            pg.wait_for_timeout(400)
            pg.reload(); pg.wait_for_timeout(2500); gate(pg); pg.wait_for_timeout(900); pg.add_style_tag(content=HIDE + '#testTag{display:none!important}')
            pg.click('.tabbar button[data-tab=rec]'); pg.wait_for_timeout(800)
            pg.locator('#recList [data-act=figmake]').first.click()
            pg.wait_for_function("() => window.FigApp && FigApp._t.mode === 'make'", timeout=30000); pg.wait_for_timeout(800)
            pg.locator('#fgOv .fgrace').first.click(); pg.wait_for_timeout(900)
            pg.locator('#fgOv .fgd[data-n="8"]').click()
            pg.wait_for_function("() => FigApp._t.room && FigApp._t.room.F && document.querySelector('#fgOv .fgld').hidden", timeout=240000); pg.wait_for_timeout(1500)
            pg.locator('#fgOv [data-fg=buy1]').click(); pg.wait_for_timeout(300); pg.locator('#fgOv [data-fg=buy2]').click()
            pg.wait_for_function("() => FigApp._t.mode === 'booth' && document.querySelector('#fgOv .fgld').hidden", timeout=240000); pg.wait_for_timeout(1200)
            pg.evaluate("() => FigApp._t.tapSlot(0)"); pg.wait_for_timeout(1500)
            it0 = pg.evaluate("() => FigApp._t.items[0]"); print('item0', json.dumps(it0, ensure_ascii=False)[:600], flush=True)
            # のこりの 39体：名前・日付・着順を かえた 架空の レース（デザインは 1・3・4・5・8）
            names = ['テンゲル賞', 'テンゲルカップ', 'スターライト賞', 'テンゲル記念', 'ゴールドスプリント', 'ムーンライト杯', 'テンゲルダービー', 'サンライズ賞',
                     'ミッドナイト杯', 'テンゲルオークス', 'ブルースター賞', 'ローズカップ']
            res = pg.evaluate("""([it0, names]) => {
              const W = window.TengelWallet, out = [], DES = [8, 1, 3, 4, 5];
              const chg = (o, a, b) => JSON.parse(JSON.stringify(o).split(a).join(b));
              let k = 0;
              return (async () => {
                for (let slot = 1; slot < 40; slot++) {
                  const n = DES[(slot * 3 + Math.floor(slot / 8)) % DES.length], nm = names[slot % names.length], r = 1 + (slot * 5) % 12;
                  let info = chg(it0.info, 'テンゲル賞', nm); info = chg(info, '9R', r + 'R');
                  const it = { id: 'cmf' + slot, n, bet: it0.bet, info };
                  const cost = FigApp.PRICE[FigApp.KIND[n]] || 22000;
                  const z = await W.fig.buy(it, cost, slot); out.push(z && z.ok ? 1 : (z && z.why) || 0);
                }
                return out;
              })(); }""", [it0, names])
            print('buy', res, flush=True)
            pg.evaluate("() => { try { document.dispatchEvent(new CustomEvent('tengel:fig')); } catch (e) {} }")
            pg.evaluate("() => FigApp.close && FigApp.close()"); pg.wait_for_timeout(800)
            for p in range(5):
                pg.evaluate(f"() => {{ try {{ localStorage.setItem('tengel.figpage', '{p}'); }} catch (e) {{}} }}")
                pg.evaluate("() => FigApp.booth()")
                pg.wait_for_function("() => FigApp._t.mode === 'booth' && document.querySelector('#fgOv .fgld').hidden", timeout=300000); pg.wait_for_timeout(2500)
                pg.evaluate("() => FigApp._t.draw()"); pg.wait_for_timeout(1500)
                print('page', pg.evaluate("() => FigApp._t.page"), 'slots', sum(1 for v in pg.evaluate("() => FigApp._t.slots") if v), flush=True)
                pg.screenshot(path=f'{FD}/booth_{p}.png')
                pg.evaluate("() => FigApp.close && FigApp.close()"); pg.wait_for_timeout(800)
        elif MODE == 'push':
            # ボタン抽選：お世話の あとの PUSH（アプリの 赤い ボタン）を 押す → 300P（デデーン）。トレーニングセンターは requestAnimationFrame で 動くので、
            #   Playwright の 時計を 止めて 1/60秒ずつ 進めて 写す（馬の 3D も 同じ 時計）
            PD = '/tmp/cm8c/push'; fresh(PD); tc_open()
            pg.evaluate(TEST_ON)
            print('prize', pg.evaluate("async () => await TCApp.test.prize({ k: 'pt', v: 300 })"), 'push', pg.evaluate("() => TCApp.test.push()"), flush=True)
            pg.evaluate(TEST_OFF)
            pg.wait_for_timeout(int(os.environ.get('PUSH_WAIT', '1600')))
            # Playwright の 時計を 止めると（pause_at）この 画面は 止まって しまう（0秒の 待ちが つづく）→ requestAnimationFrame と performance.now を 手で 進める
            pg.evaluate("""() => { const V = window.__vt = { t: performance.now(), q: [] };
              performance.now = () => V.t; window.requestAnimationFrame = cb => { V.q.push(cb); return V.q.length; }; window.cancelAnimationFrame = () => {};
              window.__step = ms => { V.t += ms; const q = V.q; V.q = []; for (const cb of q) { try { cb(V.t); } catch (e) { console.error(e); } } return q.length; }; return true; }""")
            pg.wait_for_timeout(300)
            k = [0]
            def step():
                k[0] += 1; return pg.evaluate("(ms) => window.__step(ms)", 1000 / 60)
            for i in range(6): print('step', step(), flush=True)
            info = pg.evaluate("() => ({ push: !!TCCare.S.push, t: TCCare.S.lastT, stock: TCCare.S.stock, G: TCCare.PUSHG })"); print('info', info, flush=True)
            N0, N1 = int(os.environ.get('PUSH_PRE', '40')), int(os.environ.get('PUSH_N', '130'))
            for i in range(N0 + N1):
                if i == N0: print('press', pg.evaluate("() => { const t = TCCare.S.lastT; TCCare.press(t, 'push'); return [t, TCCare.S.push && TCCare.S.push.res]; }"), flush=True)
                step()
                pg.screenshot(path=f'{PD}/f_{i:03d}.jpg', type='jpeg', quality=90, timeout=20000)
                if i % 20 == 0: print('shot', i, flush=True)
            # PUSH の 場所（画面の CSS px）：トレーニングセンターの キャンバスと フィールドの 大きさから
            geo = pg.evaluate("""() => { const c = [...document.querySelectorAll('#tcOv canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0]; if (!c) return null;
              const r = c.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, cw: c.width, ch: c.height }; }""")
            print('geo', geo, flush=True); json.dump({'geo': geo, 'pre': N0}, open(f'{PD}/meta.json', 'w'))
        elif MODE == 'drop':
            # 玉落とし抽選（お世話チャレンジ）：金の 馬バレ（色 5）。台は 自分の 時計（TCDrop._t.manual・tick）
            DD = '/tmp/cm8c/drop'; fresh(DD); tc_open()
            pg.wait_for_function("() => window.TCDrop && TCDrop.ready()", timeout=30000)
            pg.evaluate(TEST_ON)
            print('drop', pg.evaluate("async () => await TCApp.test.drop([%s], true)" % os.environ.get('DROP_C', '5')), flush=True)
            pg.evaluate(TEST_OFF)
            pg.wait_for_function("() => TCDrop.isOpen()", timeout=15000); pg.wait_for_timeout(1800)
            pg.evaluate("() => { TCDrop._t.manual = true; }"); pg.wait_for_timeout(200)
            for i in range(12):
                pg.evaluate("() => TCDrop._t.tick(1 / 60)")
            print('go', pg.evaluate("() => TCDrop.tap('go')"), flush=True)
            N = int(os.environ.get('DROP_N', '200')); log = []
            for i in range(N):
                pg.evaluate("() => TCDrop._t.tick(1 / 60)")
                pg.screenshot(path=f'{DD}/f_{i:03d}.jpg', type='jpeg', quality=90)
                if i % 10 == 0:
                    inf = pg.evaluate("() => TCDrop.info()"); log.append((i, inf.get('phase'), inf.get('holds')))
                    print(' ', i, inf.get('phase'), inf.get('holds'), flush=True)
            json.dump(log, open(f'{DD}/log.json', 'w'), ensure_ascii=False)
        elif MODE == 'cbfilm':
            # カードバトル：手で 進める 時計（CBApp._t.manual・tick）＋ CSS の 動きも 同じ 時計（test_cb_flash.py の STEP と 同じ）。
            #   さいごの ターン（2 を セット → 相手 3 → オープン → 勝ち → 結果：5連勝ボーナス・ミッション達成 300枚）を 1/60秒ずつ
            CD = '/tmp/cm8c/cb'; fresh(CD)
            STEP = """async (dt) => {
              const T = CBApp._t; T.tick(dt);
              for (let i = 0; i < 40; i++) await null;
              const now = T.now, ov = document.getElementById('cbOv'), V = window.__cbv || (window.__cbv = { track: [], seen: new WeakSet() });
              ov.getAnimations({ subtree: true }).forEach(a => { if (V.seen.has(a)) return; V.seen.add(a); try { a.pause(); } catch (e) { } V.track.push({ a, at: now }); });
              V.track = V.track.filter(o => { try { if (o.a.playState === 'idle') return false; o.a.currentTime = Math.max(0, now - o.at); return true; } catch (e) { return false; } });
              return V.track.length; }"""
            def settle(sec):
                for i in range(int(sec * 60)): pg.evaluate(STEP, 1000 / 60)
            pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(400); pg.evaluate('scrollTo(0,0)')
            pg.evaluate(OPEN_TOYS_JS, ['cb', 'drop']); pg.wait_for_timeout(300)
            pg.locator('#cbFab .fabi').click()
            pg.wait_for_function("() => !!window.CBApp && !!document.querySelector('#cbOv.on')", timeout=30000); pg.wait_for_timeout(1500)
            pg.evaluate("() => { CBApp._guard = 0; CBApp._limit = 0; CBApp._t.setSet('bgm', false); }")
            pg.evaluate("() => { const T = CBApp._t, s = T.state; s.coin = 128; s.streak = 4; s.cps = 0; s.qt = { n: 8, at: Date.now() }; s.ms = { m: T.msKey(), cpu: 9, fr: 0, got: { cpu: [3, 5, 6, 7, 8, 9], fr: [] }, live: '' }; T.save(); }")
            pg.evaluate("() => { CBApp._t.manual(true); CBApp._think = () => 1e9; CBApp._opt = { hands: [['k', '1', '2', '3', '6'], ['2', '3', '5', '6', '7']], turns: 3, full: true }; }")
            if pg.evaluate("() => CBApp._t.screen") != 'menu': pg.evaluate("() => CBApp._t.menu()")
            settle(0.5)
            def tapc(k): pg.locator(f'#cbOv .cbhand .cbc:has(img[src="cb_s{k}.webp"])').first.click(); pg.wait_for_timeout(40)
            def play(k): tapc(k); settle(0.3); pg.locator('#cbOv .cbmod [data-cb=set]').click(); pg.wait_for_timeout(40)
            def opp(a):
                return pg.evaluate("""a => { const m = CBApp._t.match, S = m._.state(), h = S.p[1].hand, U = k => { const c = h.find(x => x.k === String(k)); return c ? c.u : -1; };
                  const b = Object.assign({}, a); if (b.k != null) { b.u = U(b.k); delete b.k; } return m._.apply(1, b); }""", a)
            pg.locator('#cbOv .cbmenu [data-cb=cpu]').click(); settle(5.0)
            def clear_modals():
                for sel in ('sixno', 'kskip', 'p3no'):
                    if pg.locator(f'#cbOv [data-cb={sel}]').count():
                        try: pg.locator(f'#cbOv [data-cb={sel}]').first.click(timeout=1500); settle(0.8)
                        except Exception: pass
            clear_modals()
            play('k'); settle(0.8); print('opp1', opp({'t': 'set', 'k': 6}), flush=True); settle(7.5); clear_modals()
            play('1'); settle(0.8); print('opp2', opp({'t': 'set', 'k': 7}), flush=True); settle(7.5); clear_modals()
            print('view', pg.evaluate("() => { const v = CBApp._t.view; return v ? [v.phase, v.my.wins, v.op.wins, v.my.hand.map(c => c.k).join('')] : null; }"), flush=True)
            fr = [0]
            def snap(n):
                for i in range(n):
                    pg.evaluate(STEP, 1000 / 60); pg.screenshot(path=f'{CD}/f_{fr[0]:03d}.jpg', type='jpeg', quality=90); fr[0] += 1
            snap(10)
            tapc('2'); marks = {'pick': fr[0]}; snap(24)
            pg.locator('#cbOv .cbmod [data-cb=set]').click(); marks['set'] = fr[0]; snap(30)
            print('opp3', opp({'t': 'set', 'k': 3}), flush=True); marks['opp'] = fr[0]
            snap(int(os.environ.get('CB_N', '540')))
            print('gift', pg.evaluate("() => { const g = document.querySelector('#cbOv .cbend .gift'); return g ? g.innerText : null; }"), 'coin', pg.evaluate("() => CBApp._t.state.coin"), flush=True)
            json.dump({'marks': marks, 'n': fr[0]}, open(f'{CD}/meta.json', 'w'))
        elif MODE == 'geki':
            GD, TD = '/tmp/cm8b/geki', '/tmp/cm8b/telop'
            for d in (GD, TD):
                os.makedirs(d, exist_ok=True)
                for f in os.listdir(d): os.remove(os.path.join(d, f))
            pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(400); pg.evaluate('scrollTo(0,0)')
            pg.evaluate(OPEN_TOYS_JS, ['cb', 'drop']); pg.wait_for_timeout(300)
            pg.locator('#tcFab').click()
            pg.wait_for_function("() => window.TCApp && TCApp.state && window.TCCare && TCCare.on && !document.querySelector('#tcOv .tcld')", timeout=90000); pg.wait_for_timeout(1500)
            pg.wait_for_function("() => window.TCDrop && TCDrop.ready()", timeout=30000)
            pg.evaluate(TEST_ON)
            r = pg.evaluate("async () => await TCApp.test.drop([7], true)")
            print('drop', r, flush=True)
            pg.evaluate(TEST_OFF)
            pg.wait_for_function("() => TCDrop.isOpen()", timeout=15000); pg.wait_for_timeout(1800)
            print('gekiArt', pg.evaluate("() => TCDrop.gekiArt()"), 'info', pg.evaluate("() => TCDrop.info()"), flush=True)
            pg.evaluate("() => { TCDrop._t.manual = true; }"); pg.wait_for_timeout(200)
            pg.evaluate("() => TCDrop._t.tick(1 / 60)")
            pg.screenshot(path=f'{GD}/pre.jpg', type='jpeg', quality=90)
            ok = pg.evaluate("() => TCDrop.tap('go')"); print('go', ok, flush=True)
            N = int(os.environ.get('GEKI_N', '420')); log = []
            for i in range(N):
                pg.evaluate("() => TCDrop._t.tick(1 / 60)")
                pg.screenshot(path=f'{GD}/f_{i:03d}.jpg', type='jpeg', quality=90)
                if i % 15 == 0:
                    inf = pg.evaluate("() => TCDrop.info()"); log.append((i, inf.get('phase'), inf.get('holds'), inf.get('lcd'), inf.get('aura')))
                    print(' ', i, inf.get('phase'), inf.get('holds'), 'lcd', inf.get('lcd'), flush=True)
            json.dump(log, open(f'{GD}/log.json', 'w'), ensure_ascii=False)
            # 「40000P獲得」の 字（tc_fx.js の gkFrame：動画と 同じ 1170×1842 の キャンバスに すきとおしで 描く）
            K = pg.evaluate("() => ({ text: TCFX.GK.text, land: TCFX.GK.land, v: TCFX.GK.v })"); print('GK', K, flush=True)
            n = 0
            for i in range(0, 121):
                url = pg.evaluate("(v) => { const c = document.createElement('canvas'); c.width = 1170; c.height = 1842; TCFX.gkFrame(c, 'telop', v, false); return c.toDataURL('image/png'); }", i / 60)
                import base64
                open(f'{TD}/t_{i:03d}.png', 'wb').write(base64.b64decode(url.split(',', 1)[1])); n += 1
            print('telop', n, flush=True)
        elif MODE == 'shoot':
            # 射的抽選（ウルトラパック）：お皿を ねらって 撃つ → 激馬熱馬（色 7）の 馬バレ（保留の 丸の 中）→ 1/60秒ずつ
            SD = '/tmp/cm8b/shoot'; os.makedirs(SD, exist_ok=True)
            for f in os.listdir(SD): os.remove(os.path.join(SD, f))
            pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(400); pg.evaluate('scrollTo(0,0)')
            pg.evaluate(OPEN_TOYS_JS, ['cb', 'drop']); pg.wait_for_timeout(300)
            pg.locator('#tcFab').click()
            pg.wait_for_function("() => window.TCApp && TCApp.state && window.TCCare && TCCare.on && !document.querySelector('#tcOv .tcld')", timeout=90000); pg.wait_for_timeout(1500)
            print('ultra', pg.evaluate("async () => window.TengelTestUltra ? await window.TengelTestUltra() : 'none'"), flush=True); pg.wait_for_timeout(800)
            pg.evaluate("() => { window.TCTest = window.TCTest || { head: () => '', isOpen: () => false, open() {}, close() {}, html: () => '' }; }")
            print('shoot', pg.evaluate("async () => await TCApp.test.shoot([7], true)"), flush=True)
            pg.evaluate(TEST_OFF)
            pg.wait_for_function("() => window.TCShoot && TCShoot.isOpen() && TCShoot.ready()", timeout=30000); pg.wait_for_timeout(2000)
            pg.evaluate("() => { TCShoot._t.manual = true; }"); pg.wait_for_timeout(200)
            fr = [0]; log = []
            def snap(tag=''):
                pg.evaluate("() => TCShoot._t.tick(1 / 60)")
                pg.screenshot(path=f'{SD}/f_{fr[0]:03d}.jpg', type='jpeg', quality=90)
                if fr[0] % 15 == 0:
                    inf = pg.evaluate("() => TCShoot.info()"); log.append((fr[0], tag, inf.get('phase'), inf.get('holds'), inf.get('plates'), inf.get('nextC')))
                    print(' ', fr[0], tag, inf.get('phase'), inf.get('holds'), 'plates', inf.get('plates'), 'next', inf.get('nextC'), flush=True)
                fr[0] += 1
            print('info0', pg.evaluate("() => TCShoot.info()"), flush=True)
            for i in range(20): snap('title')
            print('start', pg.evaluate("() => TCShoot.tap('start')"), flush=True)
            for i in range(240):
                snap('play')
                if i > 30 and pg.evaluate("() => TCShoot.plates().length") > 0 and i > 70: break
            # ねらう：いまの ねらいから お皿へ 0.45秒で
            a0 = pg.evaluate("() => TCShoot.info().aim")
            for i in range(27):
                pl = pg.evaluate("() => TCShoot.plates()")
                if pl:
                    tx, ty = pl[0]; q = (i + 1) / 27; q = q * q * (3 - 2 * q)
                    pg.evaluate("([x, y]) => TCShoot.aim(x, y)", [a0[0] + (tx - a0[0]) * q, a0[1] + (ty - a0[1]) * q])
                snap('aim')
            pl = pg.evaluate("() => TCShoot.plates()")
            if pl: pg.evaluate("([x, y]) => TCShoot.aim(x, y)", pl[0])
            print('fire', pg.evaluate("() => TCShoot.tap('fire')"), flush=True)
            for i in range(int(os.environ.get('SHOOT_N', '240'))): snap('hit')
            json.dump(log, open(f'{SD}/log.json', 'w'), ensure_ascii=False)
        elif MODE == 'cbwin':
            pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(400); pg.evaluate('scrollTo(0,0)')
            pg.evaluate(OPEN_TOYS_JS, ['cb', 'drop']); pg.wait_for_timeout(300)
            pg.locator('#cbFab .fabi').click()
            pg.wait_for_function("() => !!window.CBApp && !!document.querySelector('#cbOv.on')", timeout=30000); pg.wait_for_timeout(1500)
            pg.evaluate("() => { CBApp._t.speed(0.03); CBApp._guard = 0; CBApp._limit = 0; CBApp._t.setSet('bgm', false); }")
            # 大きな ごほうび：4連勝中 → 5連勝ボーナス・今月 コンピュータに 9連勝 → 10連勝ミッション（300枚）
            pg.evaluate("() => { const T = CBApp._t, s = T.state; s.coin = 128; s.streak = 4; s.cps = 0; s.qt = { n: 8, at: Date.now() }; s.ms = { m: T.msKey(), cpu: 9, fr: 0, got: { cpu: [3, 5, 6, 7, 8, 9], fr: [] }, live: '' }; T.save(); }")
            def idle(t=30000): pg.wait_for_function("() => window.CBApp && CBApp._t.idle", timeout=t); pg.wait_for_timeout(60)
            def tap(k): pg.locator(f'#cbOv .cbhand .cbc:has(img[src="cb_s{k}.webp"])').first.click(); pg.wait_for_timeout(80)
            def play(k, btn='set'): tap(k); pg.locator(f'#cbOv .cbmod [data-cb={btn}]').click(); idle()
            def opp(a):
                pg.evaluate("""a => { const m = CBApp._t.match, S = m._.state(), h = S.p[1].hand, U = k => { const c = h.find(x => x.k === String(k)); return c ? c.u : -1; };
                  const b = Object.assign({}, a); if (b.k != null) { b.u = U(b.k); delete b.k; } return m._.apply(1, b); }""", a); idle()
            pg.evaluate("() => { CBApp._think = () => 1e9; CBApp._opt = { hands: [['k', '1', '2', '3', '6'], ['2', '3', '5', '6', '7']], turns: 3, full: true }; }")
            if pg.evaluate("() => CBApp._t.screen") != 'menu': pg.evaluate("() => CBApp._t.menu()")
            pg.wait_for_timeout(400); shot(pg, 'cb_menu2', 300)
            pg.locator('#cbOv .cbmenu [data-cb=cpu]').click(); idle()
            shot(pg, 'cb_t1', 300)
            play('k'); opp({'t': 'set', 'k': 6})
            try: pg.locator('#cbOv [data-cb=kskip]').click(timeout=4000); idle()
            except Exception as e: print('kskip?', str(e)[:60])
            play('1'); opp({'t': 'set', 'k': 7})
            pg.evaluate("() => CBApp._t.speed(1)")
            tap('2'); pg.wait_for_timeout(300); shot(pg, 'cb_pick', 200)
            pg.locator('#cbOv .cbmod [data-cb=set]').click(); pg.wait_for_timeout(400)
            pg.evaluate("""a => { const m = CBApp._t.match, S = m._.state(), h = S.p[1].hand, c = h.find(x => x.k === '3'); return m._.apply(1, { t: 'set', u: c ? c.u : -1 }); }""", {})
            for k in range(26):      # めくって 勝つ ところ（0.15秒ごと）
                pg.wait_for_timeout(150); pg.screenshot(path=f'{OUT}/cb_open_{k:02d}.png', animations='allow')
            pg.wait_for_function("() => { const g = document.querySelector('#cbOv .cbend .gift'); return CBApp._t.ended && g && g.textContent.length > 3; }", timeout=30000)
            pg.wait_for_timeout(900); shot(pg, 'cb_end', 300)
            print('gift', pg.evaluate("() => document.querySelector('#cbOv .cbend .gift').innerText"), flush=True)
            print('coin', pg.evaluate("() => CBApp._t.state.coin"), flush=True)
        json.dump(META, open(OUT + '/meta.json', 'w'), ensure_ascii=False, indent=1)
        bb.close()
finally:
    _srv.shutdown(); shutil.rmtree(APP, ignore_errors=True)
    print('errors', errs[:5], flush=True)
