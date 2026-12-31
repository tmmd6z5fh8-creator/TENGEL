# 第4.259版（2026.12.03-1）の テスト：まさちゃん 2026/12/03 12:43
#   ① 「前から言ってるスクロールするとピィーンて音がなるやつ、動画で確認して改善して！」（画面の 録画：トレーニングセンターで ホームバーを すべらせて アプリを 切りかえる）
#      録画の 音：切りかえ はじめた しゅんかんに 牧場の 音が 切れて、375Hz と その 倍音が ならぶ「ビィーン」が 約0.5秒（2回）。375Hz ＝ 48000 ÷ 128 ＝ 音の 出口の 1回ぶんの かけら。
#      音が 出て いる とちゅうで 出口を 止める（suspend：第4.238版）と さいごの かけらが くり返し 鳴る → fx.js の 元栓（TAP）：止める 前に 元栓を しめて 音を 0 に する
#      ・ためし（前の 形）：鳴って いる 出口を いきなり 止めると、出口の さいごの 音（analyser に のこる 音）は 鳴って いた 音の まま（＝くり返される かけら）
#      ・第4.259版：resign・画面が かくれた・pagehide で、先に 元栓を しめる → 0.15秒 あとに 止める。止めた ときの 音は 0（くり返されても 無音）・止める 前に もどれば 止めない
#      ・トレーニングセンター（牧場の 音）・カードバトルの 出口も 同じ 元栓（AudioContext を 包む）
#   ② 「読み込んで出走時間を超えたら買い目予約できなくなってる？ なってた場合は、出走時間の1分後までは買い目予約できるようにして！ あと、買い目予約の注意書きにも載せて！」
#      ・読み込んだ とき：発走時刻の 1分後 まで は 締切済みに しない（src.html の closedOf）
#      ・予約を 押した とき：先に 読み込んで おいた きょうの レースも、発走時刻の 1分後を すぎたら 予約・予約し直しは できない（lateOf：前は レースの あとでも 予約できた）
#      ・注意書き：読み取りの ボタンの 下・買い目の カード・使い方（！）・説明書
#   python3 test_v259.py
import json, os, re, shutil, subprocess, sys, time
# 第4.272版：買い目の 行を 全部「編集を完了」に する（未完了の 行が あると 予約 できない）
FIN_ALL = """() => { const c = document.querySelector('#recCard'); let n = 0;
  for (let k = 0; k < 40; k++) { const t = c.querySelector('.rline.todo:not(.zero)'); if (!t) break;
    if (!t.classList.contains('open')) t.querySelector('[data-k=rlopen]').click();
    const b = c.querySelector('.rline.open [data-k=rldone]'); if (!b || b.disabled) break; b.click(); n++; }
  return n; }"""
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails, errs = [], []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c:
        fails.append(label)


print('■ ① 音の 出口の 元栓（コード）')
fx = open('fx.js', encoding='utf8').read()
check("const TAP = new WeakMap(), SHUT = 0.012, HOLD = 150, OPEN = 0.15;" in fx and "Object.defineProperty(c, 'destination', { value: m, configurable: true }); TAP.set(c, m);" in fx
      and "if (window.AudioContext) window.AudioContext = T; if (window.webkitAudioContext) window.webkitAudioContext = T;" in fx and 'T.prototype = N.prototype; T.__tgTap = true;' in fx,
      'fx.js：出口を 作るときに 元栓（いちばん 最後の GainNode）を つける・c.destination が 元栓（効果音・牧場・カードバトルの コードは かえない）')
check("if (tapTo(c, 0, SHUT)) w.qt = setTimeout(stop, HOLD); else stop();" in fx and "w.qt = 0; if (!hushed || get(w) !== c || c.state !== 'running') return;" in fx
      and "function unhush() { hushed = false; L.forEach(w => { clearTimeout(w.qt); w.qt = 0; const c = get(w); if (c && c.state !== 'closed') tapTo(c, 1, OPEN); }); }" in fx
      and "function wake() { if (document.hidden) return; unhush();" in fx and "if (hushed && !document.hidden) { unhush(); backT = -1e9; L.forEach(probe); return; }" in fx,
      'fx.js：止める（quiet）＝ 元栓を 0.012秒で しめて0.15秒 あとに 止める・止める 前に もどれば 止めない・もどったら 元栓を 0.15秒で 開ける')
check("if (hushed || document.hidden || get(w) !== c || !used(w) || c.state === 'closed') return;" in fx,
      'fx.js：止めて いる 間（さわって 0.7秒以内に アプリが うしろへ・pagehide）は 出口を 作り直さない（止まっているのは わざと：test_v238の ③ で0.4秒 あとも 止まった まま）')
for f in ('tc/tc_app.js', 'cb/cb_app.js'):
    s = open(f, encoding='utf8').read()
    check('window.AudioContext || window.webkitAudioContext' in s and 'TengelAudioWake.watch(' in s, f'{f}：出口は window.AudioContext で 作る（＝元栓つき）・TengelAudioWake に知らせている')
st = open('ios/ci/selftest.js', encoding='utf8').read(); rs = open('ios/ci/run.sh', encoding='utf8').read()
check("out.tap = { has: !!tp, st0: fc ? fc.state : null, r0: rms(), g0: tg('g')" in st and "out.tap.g1 = tg('g')" in st and "out.tap.gs = tg('gs');" in st and "out.tap.g3 = tg('g'); out.tap.r3 = rms();" in st
      and "TAPPY='" in rs and 'audio tap: $(python3 -c "$TAPPY"' in rs and 'audio tap (ipad): $(python3 -c "$TAPPY"' in rs,
      'GitHub の Mac：audioQuiet で 元栓も 見る（本物の iOS の WebKit：しめた 元栓 g1・止めたときの 元栓 gs・ためしの 音 r）・run.sh の audio tap の 行（iPhone・iPad）')
pyt = re.search(r"\nTAPPY='\n(.*?)\n'\n", rs, re.S).group(1)
TMP = os.path.join(W, '_tappy.json')


def tappy(o):
    json.dump({'audioQuiet': {'tap': o}}, open(TMP, 'w', encoding='utf8'))
    r = subprocess.run(['python3', '-c', pyt, TMP], capture_output=True, text=True).stdout.strip()
    os.remove(TMP); return r


g_ok = {'has': True, 'g0': 1, 'g1': 0.0, 'gs': 0.0, 'g3': 1, 'r0': 0.14, 'r1': 0.0, 'r3': 0.14}
r_only = dict(g_ok, g1=1, gs=1, g3=1)                    # WebKit で value が 動きに ついて こない とき：音で 見る
bad = dict(g_ok, gs=1, r1=0.12)                          # 鳴った まま 止めた（前の 形）
check(tappy(g_ok).endswith('-> OK') and tappy(r_only).endswith('-> OK') and '-> CHECK' in tappy(bad) and '-> CHECK' in tappy(dict(g_ok, has=False)),
      'TAPPY：元栓で 0にして から 止めた → OK・元栓の 値が 読めなくても 音が 0 → OK・鳴った まま 止めた → CHECK・元栓が ない → CHECK')

print('■ ② 予約は 発走時刻の1分後 まで（コード・注意書き）')
TO = {f: open(f, encoding='utf8').read() for f in ('src.html', 'points_ui.js', 'pwa_ui.js', 'kisekae.js', 'rboard.js', 'old_reset.js')}
check(all(s.count('clearTimeout(t._tm); t._tm = setTimeout(') == 1 and 'toast._t' not in s for s in TO.values()),
      '知らせ（#toast）を 消す 時計は 要素に 1つ（6つの ファイル：前は 関数ごとに 時計が あって、前の 知らせの 時計が あとの 知らせを 早く 消した）')
src = open('src.html', encoding='utf8').read()
co = src[src.index('function closedOf(f, d) {'):src.index('const closedWhy')]
check("return now.getTime() >= when + (t ? RSV_GRACE : 0) ? { by: 'time', id, at: now.toISOString(), start: t || '' } : null;" in co and 'const RSV_GRACE = 60 * 1000;' in co
      and "if (d && d.closed) return { by: 'kw'" in co,
      'closedOf：読み込んだ とき、発走時刻の1分後 まで は 締切済みに しない（画面の「締切」などの 言葉は 前と 同じ）')
check("function lateOf(f) {" in co and "f.date !== todayJST()" in co and "now.getTime() >= when + RSV_GRACE ? { by: 'time', id, at: now.toISOString(), start: f.start, late: true } : null;" in co,
      'lateOf：予約を 押したとき、きょうの レースで 発走時刻の1分後を すぎて いれば 締切済み')
rr = src[src.index('async function reserveRace(J, giveUp) {'):src.index('async function cancelReserve(')]
check("const late = lateOf(f);" in rr and "st.form.closed = late; storeSet('tengel.form', st.form); st.rsvEdit = false;" in rr and rr.index('const late = lateOf(f);') < rr.index('await writeBet(')
      and rr.index('if (giveUp) {') < rr.index('const late = lateOf(f);'),
      'reserveRace：予約・予約し直しの 前に lateOf（すぎて いたら 書かない）・諦める は 前と 同じ')
check('※ 買い目の予約は、発走時刻の1分後までだよ。締切済みのレース（発走時刻の1分後をすぎている・画面に「締切」などがある）' in src
      and '予約・諦めるにポイントは使わないよ。<br>※ ${rsvLimitLine(st.form.start)}（過ぎると締切済みになるよ）。' in src and '予約し直しも発走時刻の1分後までだよ。' in src,
      '注意書き：読み取りの ボタンの 下（ocrNote）・買い目のカード（予約できる 時刻）・予約ずみの カード（予約し直しも）')
at = open('app_target.py', encoding='utf8').read()
check("('（発走時刻の1分後をすぎている', '（発走時刻の1分後を過ぎている', 1)," in at and "('（発走時刻をすぎている'," not in at, 'app_target.py：アプリの 字（過ぎて いる）を 新しい 注意書きに 合わせた')
pn = open('pt_note.js', encoding='utf8').read()
check('※ 買い目の予約は<b>発走時刻の1分後</b>まで（予約し直しも同じ）。過ぎると締切済みになって予約できないよ。' in pn, '使い方（！）の ② 買い目予約 に 注意書き')
mc = open('manual/content_app.html', encoding='utf8').read()
check('<li>買い目の予約は<b>発走時刻の1分後まで</b>だよ。' in mc and '（発走時刻の1分後を過ぎている／画面に「締切」「確定オッズ」などがある）' in mc and '（予約できるのは発走時刻の1分後まで）。「編集を完了」していない行があるときは予約しないで' in mc,
      '説明書：締切済みのレース・買い目のカード')

# ---------- アプリの 形で 動かす ----------
SRV = os.path.join(W, 'srv_v259'); PORT = 8899; APP = f'http://localhost:{PORT}/APP/'
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
env0 = {k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(env0, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); page = open(pth, encoding='utf8').read()
assert "window.__NATIVE = location.protocol === 'tengel:';" in page
open(pth, 'w', encoding='utf8').write(page.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
check('※ 買い目の予約は、発走時刻の1分後までだよ。締切済みのレース（発走時刻の1分後を過ぎている・' in page and '※ 買い目の予約は<b>発走時刻の1分後</b>まで' in page and 'T.__tgTap = true' in page,
      'アプリの index.html：注意書き（アプリの 字：過ぎている）・使い方の 注意書き・元栓')
man = open(os.path.join(SRV, 'APP', 'manual.html'), encoding='utf8').read()
check('買い目の予約は<b>発走時刻の1分後まで</b>だよ' in man and '（予約できるのは発走時刻の1分後まで）' in man, 'アプリの 説明書（manual.html）に 入っている')
BL = os.environ.get('KISEKAE_ASSETS') or os.path.join(W, 'ios', 'kisekae_blobs')
if os.path.isdir(BL):
    for f in os.listdir(BL):
        shutil.copy(os.path.join(BL, f), os.path.join(SRV, 'APP', 'ks_' + f))
from assets_dir import adir
TCA = adir('tc_assets'); HAVE_TC = os.path.isdir(TCA) and len(os.listdir(TCA)) > 100 and os.path.exists(os.path.join(TCA, 'tc_sign.webp'))
if HAVE_TC:
    for f in os.listdir(TCA): shutil.copy(os.path.join(TCA, f), os.path.join(SRV, 'APP', f))
NT = open(os.path.join(W, 'test_native.py'), encoding='utf8').read()
FAKE = re.search(r'\nFAKE = """(.*?)"""', NT, re.S).group(1)
GATE_GONE = "() => { const g = document.querySelector('#gate'); return !g || g.hidden || getComputedStyle(g).display === 'none'; }"
TC_OPEN = "() => window.TCApp && document.querySelector('#tcOv.on') && !document.querySelector('#tcOv .tcld')"
HID = "(h) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }"
NAT = "(w) => window.__nativeEvent('audio', { why: w })"
# 出口の 元栓に analyser を つないで、4ミリ秒ごとに { t：時刻・st：出口・r：出口から 出て いる 音〈RMS〉・g：元栓 } を 書く。止まった あとの r ＝ 出口に のこった 音の かけら（くり返される 音）
SAMP = """(c, tp) => { const an = c.createAnalyser(); an.fftSize = 2048; tp.connect(an); const b = new Float32Array(2048), log = [];
  const rms = () => { an.getFloatTimeDomainData(b); let s = 0; for (let i = 0; i < b.length; i++) s += b[i] * b[i]; return Math.sqrt(s / b.length); };
  const id = setInterval(() => log.push({ t: performance.now(), st: c.state, r: rms(), g: tp.gain.value }), 4); return { log, rms, stop: () => clearInterval(id), an }; }"""
TONE = """(c) => { const o = c.createOscillator(), g = c.createGain(); g.gain.value = 0.2; o.frequency.value = 330; o.connect(g); g.connect(c.destination); o.start(); return { o, g }; }"""


def boot(pg):
    pg.goto(APP); pg.wait_for_timeout(1500)
    if pg.locator('#gateGo').count(): pg.click('#gateGo'); pg.wait_for_timeout(700)
    pg.wait_for_function(GATE_GONE, timeout=10000); pg.wait_for_timeout(400)


def judge(log, t0, label):
    """resign のあと：止まるまで の時間・止まる 直前の 音・止まった あとに のこった 音（くり返される かけら）"""
    pre = [x['r'] for x in log if x['t'] < t0 - 20]
    sus = [x for x in log if x['t'] >= t0 and x['st'] != 'running']
    ts = sus[0]['t'] if sus else None
    mid = [x['r'] for x in log if ts is not None and t0 + 80 <= x['t'] < ts]
    left = [x['r'] for x in log if ts is not None and x['t'] >= ts + 40]
    out = {'pre': round(max(pre), 4) if pre else None, 'ms': round(ts - t0) if ts else None, 'mid': round(max(mid), 6) if mid else None, 'left': round(max(left), 6) if left else None, 'n': len(left)}
    print('   ', label, out)
    return out


srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
try:
    with sync_playwright() as p:
        if not os.environ.get('ONLY2'):
            print('■ ① 音の 出口（アプリの 形・Chromium の Web Audio）')
            br = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
            ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
            ctx.add_init_script(FAKE)
            pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            boot(pg)
            w0 = pg.evaluate("""() => { const c = new AudioContext(), W = window.TengelAudioWake, d = c.destination;
              const r = { inst: c instanceof AudioContext && c instanceof BaseAudioContext, gain: d instanceof GainNode, tap: W._tap(c) === d, wk: !window.webkitAudioContext || window.webkitAudioContext === window.AudioContext };
              c.close(); return r; }""")
            check(w0 == {'inst': True, 'gain': True, 'tap': True, 'wk': True}, f'new AudioContext() は ふつうの 出口（instanceof）・c.destination が 元栓（GainNode）{w0}')
            # ためし（前の 形）：鳴って いる 出口を いきなり 止める → 出口に 鳴って いた 音の かけらが のこる（これが くり返し 鳴る「ビィーン」）
            pg.evaluate("(a) => { const [S, T] = a; window.__S = eval(S); window.__T = eval(T); }", [SAMP, TONE])
            pg.evaluate("() => { const c = new AudioContext(); window.__c0 = c; window.__t0 = __T(c); window.__s0 = __S(c, TengelAudioWake._tap(c)); }")
            pg.wait_for_timeout(500)
            t0 = pg.evaluate("() => { const t = performance.now(); __c0.suspend(); return t; }")
            pg.wait_for_timeout(500)
            lg = pg.evaluate("() => { __s0.stop(); const l = __s0.log; __c0.close(); return l; }")
            j0 = judge(lg, t0, 'いきなり 止める（前の 形）')
            check(j0['pre'] and j0['pre'] > 0.1 and j0['left'] is not None and j0['left'] > 0.05,
                  f'ためし（前の 形）：鳴っている 出口を いきなり 止めると、出口に 音の かけらが のこる（{j0["left"]}：鳴っていた {j0["pre"]}）＝ くり返し 鳴る 音')
            # 第4.259版：ここの 効果音の 出口（fx）で resign
            pg.mouse.click(5, 420); pg.evaluate("() => TengelFx.prime()"); pg.wait_for_timeout(600)
            pg.evaluate("""() => { const W = TengelAudioWake, i = W.list.findIndex(q => q.name === 'fx'), c = W._ctx(i); window.__fi = i; window.__fc = c;
              window.__ft = __T(c); window.__fs = __S(c, W._tap(c)); }""")
            pg.wait_for_timeout(500)

            def run(trigger, back, wait=700):
                t = pg.evaluate("(a) => { const t = performance.now(); eval(a); return t; }", trigger)
                pg.wait_for_timeout(wait)
                lg = pg.evaluate("() => { const l = __fs.log.splice(0); return l; }")
                tp = pg.evaluate("() => TengelAudioWake.taps[__fi]")
                if back: pg.evaluate("(a) => eval(a)", back)
                return lg, t, tp
            lg, t1, tp1 = run("window.__nativeEvent('audio', { why: 'resign' })", None)
            j1 = judge(lg, t1, 'resign（第4.259版）')
            check(j1['pre'] > 0.1 and j1['ms'] is not None and j1['ms'] >= 120 and j1['mid'] is not None and j1['mid'] < 1e-3 and j1['left'] is not None and j1['left'] < 1e-3 and j1['n'] >= 5,
                  f'resign：先に 元栓を しめて 音を 0 に（止める 前 {j1["mid"]}）→ {j1["ms"]}ミリ秒 あとに 止める → 出口に のこった 音は 0（{j1["left"]}：前の 形 {j0["left"]}）')
            check(tp1['tap'] is True and tp1['gs'] is not None and tp1['gs'] < 0.01 and tp1['g'] < 0.01, f'止めたときの 元栓 gs＝{tp1["gs"]}（0 で 止めた）')
            pg.evaluate(NAT, 'active'); pg.wait_for_timeout(1000)
            a1 = pg.evaluate("() => ({ st: __fc.state, g: TengelAudioWake.taps[__fi].g, r: __fs.rms(), h: TengelAudioWake.hushed })")
            check(a1['st'] == 'running' and a1['g'] > 0.99 and a1['r'] > 0.1 and a1['h'] is False, f'active：出口が 動いて 元栓が 開く（{a1}）・音が もどる')
            # すぐ もどった（0.05秒）：止めない
            pg.evaluate("() => __fs.log.splice(0)")
            lg2, t2, tp2 = run("window.__nativeEvent('audio', { why: 'resign' }); setTimeout(() => window.__nativeEvent('audio', { why: 'active' }), 50)", None, 900)
            sus2 = [x for x in lg2 if x['st'] != 'running']
            g2 = pg.evaluate("() => TengelAudioWake.taps[__fi].g")
            check(not sus2 and g2 > 0.99 and pg.evaluate("() => __fs.rms()") > 0.1, f'resign の0.05秒 あとに もどった：出口は 止めない（止まった 記録 {len(sus2)}）・元栓は 開く（{g2}）')
            # 画面が かくれた・pagehide も 同じ
            lg3, t3, tp3 = run("(" + HID + ")(true)", "(" + HID + ")(false)")
            j3 = judge(lg3, t3, '画面が かくれた')
            pg.wait_for_timeout(1000)
            check(j3['ms'] is not None and j3['ms'] >= 120 and j3['left'] is not None and j3['left'] < 1e-3 and pg.evaluate("() => __fc.state") == 'running',
                  f'画面が かくれた：元栓を しめてから 止める（のこった 音 {j3["left"]}）・見えたら もどる')
            pg.evaluate("() => { delete document.hidden; __fs.log.splice(0); }")
            lg4, t4, tp4 = run("window.dispatchEvent(new Event('pagehide'))", "window.__nativeEvent('audio', { why: 'active' })")
            j4 = judge(lg4, t4, 'pagehide')
            pg.wait_for_timeout(1000)
            check(j4['ms'] is not None and j4['ms'] >= 120 and j4['left'] is not None and j4['left'] < 1e-3 and pg.evaluate("() => __fc.state") == 'running',
                  f'pagehide：元栓を しめてから 止める（のこった 音 {j4["left"]}）・もどる')
            # 止めた まま 画面に さわった（アプリは 前に いる）→ 起こす・元栓も 開く
            pg.evaluate(NAT, 'resign'); pg.wait_for_timeout(400)
            s5 = pg.evaluate("() => __fc.state"); pg.mouse.click(5, 420); pg.wait_for_timeout(700)
            a5 = pg.evaluate("() => ({ st: __fc.state, g: TengelAudioWake.taps[__fi].g, h: TengelAudioWake.hushed })")
            check(s5 == 'suspended' and a5['st'] == 'running' and a5['g'] > 0.99 and not a5['h'], f'止めた まま 画面に さわった → 出口も 元栓も もどる（{s5} → {a5}）')
            pg.evaluate("() => { __fs.stop(); __ft.o.stop(); }")
            check(not errs, f'① エラー なし {errs[:2]}')
            ctx.close(); br.close()
            if not HAVE_TC:
                print('※ トレーニングセンターの 絵（ios/tc_assets）が ないので、牧場の 音の 確かめは しない')
            else:
                b2r = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
                c2 = b2r.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True)
                c2.add_init_script(FAKE)
                pg = c2.new_page(); e2 = []; pg.on('pageerror', lambda e: e2.append(str(e)))
                boot(pg)
                pg.locator('#tcFab').click(); pg.wait_for_function(TC_OPEN, timeout=90000); pg.wait_for_timeout(1500)
                pg.wait_for_function("() => TCApp._snd.bed && TCApp._snd.ac && TCApp._snd.ac.state === 'running'", timeout=15000)
                pg.evaluate("(S) => { window.__S = eval(S); const c = TCApp._snd.ac; window.__tc = c; window.__ts = __S(c, TengelAudioWake._tap(c)); }", SAMP)
                pg.wait_for_timeout(1500)
                bed0 = pg.evaluate("() => TCApp._snd.bed")
                t5 = pg.evaluate("() => { const t = performance.now(); window.__nativeEvent('audio', { why: 'resign' }); return t; }")
                pg.wait_for_timeout(700)
                # 第4.260版：重い とき（夜の 牧場・CPU 2つ）は 止まるのが 0.57秒 あとに なり、0.7秒 では 止まった あとの 音を 読めなかった（n 0）→ 止まるのを 待って、あと0.4秒 見る
                pg.wait_for_function("() => TCApp._snd.ac.state !== 'running'", timeout=5000); pg.wait_for_timeout(400)
                lg5 = pg.evaluate("() => __ts.log.splice(0)")
                j5 = judge(lg5, t5, 'トレーニングセンター resign')
                check(bool(bed0) and j5['pre'] is not None and j5['pre'] > 1e-4 and j5['ms'] is not None and j5['ms'] >= 120 and j5['left'] is not None and j5['left'] < j5['pre'] / 100,
                      f'トレーニングセンター（{bed0}）：resign → 元栓を しめてから 止める（牧場の 音 {j5["pre"]} → 出口に のこった 音 {j5["left"]}）＝ 録画の「ビィーン」が 出ない')
                pg.evaluate(NAT, 'active'); pg.wait_for_timeout(1500)
                a6 = pg.evaluate("() => ({ st: TCApp._snd.ac.state, bed: TCApp._snd.bed, same: TCApp._snd.ac === __tc, g: TengelAudioWake._tap(TCApp._snd.ac).gain.value, r: __ts.rms() })")
                check(a6['st'] == 'running' and a6['bed'] == bed0 and a6['g'] > 0.99 and a6['r'] > 1e-4, f'トレーニングセンター：active → 同じ 牧場の 音が もどる（{a6}）')
                pg.evaluate("() => __ts.stop()")
                check(not e2, f'トレーニングセンター：エラー なし {e2[:2]}')
                c2.close(); b2r.close()

        print('■ ② 予約は 発走時刻の1分後 まで（アプリの 形：いまは 2026/10/01 12:00 ごろ〈日本〉）')
        OCR_DIR = os.path.join(W, 'testdata', 'ocr'); JPG = os.path.join(OCR_DIR, 'a_tanfuku_waku.jpg')
        A = json.load(open(os.path.join(OCR_DIR, 'a_tanfuku_waku.json'), encoding='utf-8'))['lines']
        C = json.load(open(os.path.join(OCR_DIR, 'c_sanrentan.json'), encoding='utf-8'))['lines']; CJPG = os.path.join(OCR_DIR, 'c_sanrentan.jpg')
        BASE = 1790823600000      # 2026-10-01 12:00:00 日本（03:00 UTC）
        assert BASE == int(__import__('datetime').datetime(2026, 10, 1, 3, 0, tzinfo=__import__('datetime').timezone.utc).timestamp() * 1000)
        DATE_AT = """(() => { const D = Date; let OFF = %d - D.now();
          const now = () => D.now() + OFF;
          class FD extends D { constructor(...a) { if (a.length) super(...a); else super(now()); } static now() { return now(); } }
          FD.UTC = D.UTC; FD.parse = D.parse; window.Date = FD; window.__setNow = ms => { OFF = ms - D.now(); }; })();""" % BASE

        def lines(r, start):
            out = []
            for ln in A:
                t = ln['text'].replace('第9競走', f'第{r}競走').replace('9R', f'{r}R').replace('10月14日(水)', '10月1日(木)').replace('発走 18:05', f'発走 {start}')
                out.append(dict(ln, text=t))
            return out

        def tri(r):
            return [dict(l, text=l['text'].replace('大井競馬場 9R', f'{r}R')) for l in C]
        CL = """() => { const q = s => document.querySelector(s), t = s => (q(s) || {}).innerText || ''; const f = JSON.parse(localStorage.getItem('tengel.form') || '{}');
          const bets = [...TengelLocal.mem.bets.values()]; return { now: new Date().toISOString(), msg: t('#ocrMsg'), chips: [...document.querySelectorAll('#result .chip')].map(c => c.innerText),
            reserve: document.querySelectorAll('#recCard [data-rsv=reserve]').length, redo: document.querySelectorAll('#recCard [data-rsv=redo]').length, card: t('#recCard'), toast: q('#toast') && !q('#toast').hidden ? t('#toast') : '',
            closed: f.closed || null, r: q('#fR').value, date: f.date, start: f.start || '', note: t('#ocrNote'),
            bets: bets.map(b => ({ id: b.id, r: b.r, state: b.rsv ? b.rsv.state : null, by: b.rsv ? b.rsv.by : null, at: b.rsv ? b.rsv.at : null, n: b.rsv && b.rsv.points, up: b.updatedAt })) }; }"""
        marks = {}

        def marker(source, q):
            op, key = q.get('op'), q.get('key')
            if op == 'set': marks[key] = q.get('value', '1'); return {'ok': True}
            if op == 'del': marks.pop(key, None); return {'ok': True}
            v = marks.get(key); return {'ok': True, 'has': v is not None, 'value': v}
        b3 = p.chromium.launch()
        ctx = b3.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(DATE_AT); ctx.add_init_script(FAKE)
        ctx.expose_binding('__saveBackup', lambda s, t: None); ctx.expose_binding('__marker', marker)
        pg = ctx.new_page(); e3 = []; pg.on('pageerror', lambda e: e3.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1500)
        pg.evaluate("() => { const el = document.querySelector('#toast'); window.__tl = []; new MutationObserver(() => window.__tl.push([new Date().toISOString().slice(14, 23), performance.now() | 0, el.hidden, el.textContent.slice(0, 30)])).observe(el, { attributes: true, childList: true, characterData: true, subtree: true }); }")
        for _ in range(40):
            g = pg.locator('#gate')
            if not g.count() or g.evaluate('e => e.hidden'): break
            try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
            except Exception: pass
            pg.wait_for_timeout(150)
        pg.wait_for_timeout(700)
        pg.evaluate("TengelWallet.grant('test-v259-read', 4000, 'テストの 足し')")
        at = lambda sec: pg.evaluate(f'window.__setNow({BASE + int(sec * 1000)})')

        def read(r, start, sec):
            at(sec)
            pg.evaluate("window.__ocrLines = %s" % json.dumps([lines(r, start), tri(r)], ensure_ascii=False))
            pg.set_input_files('#ocrFile', [JPG, CJPG]); pg.wait_for_timeout(2600)
            return pg.evaluate(CL)

        def add_lines():
            card = pg.locator('#recCard')
            if card.locator('.rline').count() or not card.locator('[data-k=radd]').count(): return
            card.locator('[data-k=radd] button[data-v="馬単"]').click(); pg.wait_for_timeout(150)

        def press(sel, sec, wait=900):
            at(sec)
            if sel == 'reserve': pg.evaluate(FIN_ALL)      # 第4.272版：行ごとに「編集を完了」してから 予約
            pg.locator(f'#recCard [data-rsv={sel}]').click(); pg.wait_for_timeout(wait)
            r = pg.evaluate(CL)      # 第4.320版：下の 知らせ → まん中の 窓（予約できたよ！／予約できなかったよ）：字を 読んで から 閉じる
            r['pop'] = pg.evaluate("() => { const o = document.querySelector('#rsvOk'), t = o ? o.innerText.replace(/\\s+/g, ' ') : ''; if (window.TengelRsv) TengelRsv.drop(); return t; }"); return r
        bet = lambda c, r: [x for x in c['bets'] if x['r'] == r]
        c0 = pg.evaluate(CL)
        check(c0['note'].startswith('※ 買い目の予約は、発走時刻の1分後までだよ。') and '発走時刻の1分後を過ぎている' in c0['note'] and '1,000P' in c0['note'],
              f'読み取りの ボタンの 下の 注意書き（{c0["note"][:44]}…）')
        # ⓐ 発走 12:00 の レースを 12:00:30 に 読む → 締切済みに しない → 予約できる（前は 締切済み）
        ca = read(9, '12:00', 30)
        check(ca['r'] == '9' and ca['date'] == '2026-10-01' and ca['start'] == '12:00' and ca['closed'] is None and '締切済み' not in ca['chips'] and ca['reserve'] == 1,
              f'ⓐ 発走 12:00の 9Rを12:00:30に 読む → 締切済みに しない・「買い目を予約」が出る（前は 締切済み）')
        check('予約できるのは発走 12:00の1分後（12:01）までだよ（過ぎると締切済みになるよ）' in ca['card'], '買い目のカードに 予約できる 時刻（発走 12:00の1分後＝12:01まで）')
        add_lines(); cb_ = press('reserve', 45)
        check([x['state'] for x in bet(cb_, 9)] == ['reserved'], f'ⓐ 12:00:45 に「買い目を予約」→ 予約できる（{bet(cb_, 9)}）')
        # ⓑ 発走 12:00 の レースを 12:01:05 に 読む → 締切済み（時刻）→ 締切済みレース
        cc = read(10, '12:00', 65)
        check(cc['closed'] is not None and cc['closed'].get('by') == 'time' and '締切済み' in cc['chips'] and cc['reserve'] == 0 and [x['state'] for x in bet(cc, 10)] == ['closed']
              and '発走 12:00を過ぎている' in cc['msg'], 'ⓑ 発走 12:00の10Rを12:01:05に 読む → 締切済み（発走の1分後を すぎた）・締切済みレースに 入る')
        # ⓒ 12:00:50 に 読む（まだ 予約できる）→ 12:01:01 に「買い目を予約」→ 予約できない・締切済みレースに 入る（前は 予約できた）
        cd = read(11, '12:00', 50)
        check(cd['closed'] is None and cd['reserve'] == 1, 'ⓒ 発走 12:00の11Rを12:00:50に 読む → まだ予約できる')
        add_lines(); ce = press('reserve', 61, 1400)
        check(not [x for x in bet(ce, 11) if x['state'] == 'reserved'] and [x['state'] for x in bet(ce, 11)] == ['closed'] and ce['closed'] and ce['closed'].get('late') is True
              and ce['reserve'] == 0 and '締切済み' in ce['card'] and '予約できなかったよ' in ce['pop'] and '発走 12:00の1分後を過ぎたので、予約できないよ' in ce['pop'],
              f'ⓒ 12:01:01 に「買い目を予約」→ 予約しない・締切済みレースに 入る（{bet(ce, 11)}・{ce["pop"][:90]}）')
        # ⓓ 発走 12:05 の 12R を 12:00 に 予約 → 12:05:30 に 予約し直す（できる）→ 12:06:01 に 予約し直す（できない・予約は そのまま）
        cf = read(12, '12:05', 0)
        add_lines(); cg = press('reserve', 10)
        g0 = bet(cg, 12)
        check([x['state'] for x in g0] == ['reserved'] and '予約し直しも発走時刻の1分後までだよ。' in cg['card'], f'ⓓ 発走 12:05の12Rを12:00:10に 予約（{g0}）・予約ずみの カードに「予約し直しも 発走時刻の1分後 まで」')
        press('redo', 330, 500); add_lines(); ch = press('reserve', 335)
        g1 = bet(ch, 12)
        check([x['state'] for x in g1] == ['reserved'] and g1[0]['at'] != g0[0]['at'], f'ⓓ 12:05:35に 予約し直す → できる（発走の1分後 まで）')
        press('redo', 361, 500); add_lines(); ci = press('reserve', 362, 1200)
        g2 = bet(ci, 12)
        check([x['state'] for x in g2] == ['reserved'] and g2[0]['at'] == g1[0]['at'] and g2[0]['up'] == g1[0]['up'] and ci['redo'] == 0 and '予約し直しはできないよ' in ci['card']
              and '発走 12:05の1分後を過ぎたので、予約し直しはできないよ（予約した買い目のままだよ）' in ci['pop'] and '予約できたよ！' in ch['pop'],
              f'ⓓ 12:06:02に 予約し直す → できない（予約は そのまま・「選び直して予約し直す」は もう 出ない：{ci["pop"][:90]}）')
        check(not e3, f'② エラー なし {e3[:2]}')
        ctx.close(); b3.close()
finally:
    srv.terminate()
    shutil.rmtree(SRV, ignore_errors=True)
print('合計', len(fails), 'NG' if fails else 'OK')
sys.exit(1 if fails else 0)
