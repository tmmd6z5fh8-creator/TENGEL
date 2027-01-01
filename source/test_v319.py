# 第4.319版（2026.12.24-1）の テスト：トレーニングセンターの 仲良しハートが 時間で たまる（3分ごとに ＋3・自動は 7こまで）
#   python3 test_v319.py        （SHOTS=フォルダ で 画面を 写す・ios/tc_assets が ある とき だけ 画面の テスト）
#   まさちゃん 2026/12/24 12:20「トレーニングセンターの仲良しハート、3分に一回3個自動で貯まるようにできる？自動で貯めるのは最大7個までにして！」
#   ① コード ② App Store版：時間で たまる（3分・6分・9分・1時間・7こ 以上は そのまま・開いて いる 間・とじて いる 間・前の 版の 保存）
#   ③ 撫でる：7こ → 撫でて 10こ → 抽選 → 0こ → また 3分後に ＋3・3分の 間の お知らせ ④ 説明書 ⑤ テスト版の 道具（App Store版では 何も おきない）
import os, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
SRV = os.path.join(W, 'srv_v319'); PORT = 8919; APP = f'http://localhost:{PORT}/APP/'; STORE = f'http://localhost:{PORT}/STORE/'
SHOTS = os.environ.get('SHOTS'); fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
care, app, guide, tct = rd('tc/tc_care.js'), rd('tc/tc_app.js'), rd('tc/tc_guide.js'), rd('tc/tc_test.js')
print('■ ① コード')
check('lotStock: 20, autoEvery: 180, autoGive: 3, autoMax: 7, tr: {' in care, 'tc_care.js：きまり（180秒ごとに ＋3・自動は 7こまで）')
check('function heartAuto(t, n) {' in care and 'heartAuto: (n, t) => heartAuto(' in care and "auto: true, mute: true" in care, 'tc_care.js：ゲージに 1こずつ 入る・音は なし（mute）')
check("if (h >= R.autoMax) { st.hauto = now; return 0; }" in app and 'Math.min(n * R.autoGive, R.autoMax - h)' in app and 'const hg = heartAccrue(gms); if (hg > 0) TCCare.heartAuto(hg, t);' in app
      and app.count('heartAccrue(tnow())') == 2 and 'const ms = Date.now(), gms = tnow();' in app, 'tc_app.js：7こ 以上は 数えない・開いた とき／開いて いる 間に 数える・時計の 番人（tnow）で 数える')
check('ハートは3分に3個まで' not in care and "'今回はハートが出なかったよ' : 'ハートは、開くたびに1回だけだよ'" in care, 'お知らせ：第4.320版で「撫でるハートは3分に1回（あと …）」は なくなった → ハートなし・開くたびに 1回')

SRV_ENV = {k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(SRV_ENV, TARGET='app', TENGEL_TEST='1'))
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'STORE')], check=True, stdout=subprocess.DEVNULL, env=dict(SRV_ENV, TARGET='app'))
from assets_dir import adir
TCA = adir('tc_assets'); HAVE = os.path.isdir(TCA) and len(os.listdir(TCA)) > 100
for d in ('APP', 'STORE'):
    p = os.path.join(SRV, d, 'index.html'); h = rd(p)
    open(p, 'w', encoding='utf8').write(h.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
    if HAVE:
        for f in os.listdir(TCA): shutil.copy(os.path.join(TCA, f), os.path.join(SRV, d, f))
sb = rd(os.path.join(SRV, 'STORE', 'tc_bundle.js'))
check('autoMax: 7' in sb and 'heartAccrue' in sb and 'ハートの時計を3分進める' not in sb and 'まさちゃん' not in sb, 'App Store版の 中身：自動の しかけが 入る・道具と 覚え書きは 入らない')
FAKE = rd('test_tc.py').split('FAKE = """')[1].split('"""')[0]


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


def tc_on(pg):
    pg.locator('#tcFab .fabi').click()
    pg.wait_for_function("() => window.TCApp && document.querySelector('#tcOv.on') && !document.querySelector('#tcOv .tcld')", timeout=120000)
    pg.evaluate("() => TCApp._t.govSet(0, true)"); pg.wait_for_timeout(1000)


def open_tc(pg, url):
    pg.goto(url); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(600); tc_on(pg)


def shot(pg, name, full=False):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); pg.screenshot(path=os.path.join(SHOTS, name + '.png'))


# 時間が たった ことに する：数えはじめ（st.hauto）を 前に もどす（お世話トークンの テストと 同じ やり方）。お世話トークン・ゴミ・うんちは とめて おく
HOLD = "() => { const s = TCApp.state, n = Date.now(); s.stockAt = n + 7200000; s.trashAt = n + 7200000; s.trash = []; }"
SET = """async ([h, min]) => { const S = TCCare.S, st = TCApp.state, w = ms => new Promise(r => setTimeout(r, ms));
  S.heart = S.heartShow = h; st.heart = h; S.fx = S.fx.filter(f => f.k !== 'plusH' && f.k !== 'pop'); await w(120);
  const n0 = Math.max(Date.now(), +st.seen || 0); window.__se = []; st.hauto = n0 - min * 60000 - 300; await w(150);
  const fx = S.fx.filter(f => f.k === 'plusH').map(f => f.txt); await w(1700);
  return { heart: S.heart, show: S.heartShow, st: st.heart, fx, se: window.__se.filter(x => /slot|heart/.test(x)), next: Math.round((st.hauto + 180000 - Math.max(Date.now(), +st.seen || 0)) / 1000) }; }"""
SEHOOK = "() => { const o = TCApp._snd.se; window.__se = []; TCApp._snd.se = function (f) { window.__se.push(String(f)); return o.apply(this, arguments); }; }"
PTS = """() => { const [HO] = TCCare._hb, z = TCCare.view(), r = document.querySelector('#tcOv .tcst').getBoundingClientRect();
  return ['poll', 'withers'].map(n => { const p = TCHorse.where(HO, n); return [r.left + ((p[0] - z.cx) * z.z + 526) / 1052 * r.width, r.top + ((p[1] - z.cy) * z.z + 828.5) / 1657 * r.height]; }); }"""


def stage_click(pg, x, y):
    r = pg.evaluate("() => { const b = document.querySelector('#tcOv .tcst').getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }")
    pg.mouse.click(r[0] + x / 1052 * r[2], r[1] + y / 1657 * r[3])


def calm(pg, sec=60):
    pg.wait_for_function("() => { const S = TCCare.S; return S.phase === 'idle' && !S.mode && !S.busy && !S.lot && !S.push && S.drainT == null; }", timeout=sec * 1000); pg.wait_for_timeout(500)


def rub(pg):          # 撫でる ボタン → 頭から 背中へ 3回 なぞる
    calm(pg); pg.evaluate("() => { const S = TCCare.S; S.coolUntil = -1e9; S.petN = 0; }"); stage_click(pg, 128, 1494)
    pg.wait_for_function("() => TCCare.S.phase === 'pet'", timeout=30000); pg.wait_for_timeout(700)
    for i in range(6):          # 3回 なぞったら（ハートが 出たら・お知らせが 出たら）おわり
        if pg.evaluate("() => { const S = TCCare.S; return S.phase !== 'pet' || !!S.lot || !!(S.ses && S.ses.done) || S.fx.some(f => f.k === 'fly' || f.k === 'note'); }"): break
        a, c = pg.evaluate(PTS); pg.mouse.move(a[0], a[1]); pg.mouse.down(); pg.mouse.move(c[0], c[1], steps=10); pg.mouse.up(); pg.wait_for_timeout(200)


if not HAVE: print('※ トレーニングセンターの 絵が ないので、画面の テストは とばす')
else:
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
            ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1.5, locale='ja-JP', timezone_id='Asia/Tokyo'); ctx.add_init_script(FAKE)
            pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            open_tc(pg, STORE); pg.evaluate(SEHOOK); pg.evaluate(HOLD)
            print('■ ② App Store版：時間で たまる')
            q = pg.evaluate("() => { const s = TCApp.state; return [TCCare.S.heart, s.heart, Math.abs(Date.now() - s.hauto) < 60000]; }")
            check(q == [0, 0, True], f'はじめて：ハート 0こ・いまから 数える {q}')
            r = pg.evaluate(SET, [0, 2.9]); check(r['heart'] == 0 and r['show'] == 0 and not r['fx'], f'2分54秒：まだ ふえない {r}')
            r = pg.evaluate(SET, [0, 3]); check((r['heart'], r['show'], r['st']) == (3, 3, 3) and r['fx'] == ['+3'] and not r['se'] and 170 <= r['next'] <= 180, f'3分：＋3（0 → {r["heart"]}・ゲージの 中に「{r["fx"]}」・音なし・次は {r["next"]}秒後）')
            pg.evaluate("""async () => { const S = TCCare.S, st = TCApp.state; S.heart = S.heartShow = 0; st.heart = 0; S.fx = []; await new Promise(r => setTimeout(r, 100)); st.hauto = Math.max(Date.now(), +st.seen || 0) - 180300; await new Promise(r => setTimeout(r, 950)); }"""); shot(pg, 'v319_auto3')
            r = pg.evaluate(SET, [3, 3]); check((r['heart'], r['show']) == (6, 6) and r['fx'] == ['+3'], f'また 3分：3 → {r["heart"]}')
            r = pg.evaluate(SET, [6, 3]); check((r['heart'], r['show']) == (7, 7) and r['fx'] == ['+1'], f'6こ から は 7こまで（6 → {r["heart"]}・「{r["fx"]}」）')
            r = pg.evaluate(SET, [7, 60]); check((r['heart'], r['show']) == (7, 7) and not r['fx'], f'7こ：1時間 たっても 7こ の まま（{r["heart"]}）')
            r = pg.evaluate(SET, [5, 3]); check(r['heart'] == 7 and r['fx'] == ['+2'], f'5こ → 7こ（{r["fx"]}）')
            r = pg.evaluate(SET, [0, 6.5]); check(r['heart'] == 6 and r['fx'] == ['+6'] and 140 <= r['next'] <= 152, f'6分30秒を まとめて：＋6・あまりの 30秒も のこる（次は {r["next"]}秒後）')
            r = pg.evaluate(SET, [0, 600]); check(r['heart'] == 7 and r['show'] == 7 and r['fx'] == ['+7'] and 170 <= r['next'] <= 180, f'10時間を まとめて：7こまで（{r["heart"]}）')
            for h in (8, 9):
                r = pg.evaluate(SET, [h, 60]); check((r['heart'], r['show']) == (h, h) and not r['fx'], f'{h}こ（撫でた ぶん）：1時間 たっても そのまま（へらない・ふえない）')
            r = pg.evaluate(SET, [10, 60]); check(r['heart'] in (10, 0), f'10こ：自動では かわらない（抽選の 番：{r["heart"]}）'); calm(pg)

            print('  とじて いる 間・前の 版の 保存')
            SAVE = "(k) => { const s = JSON.parse(localStorage.getItem('tengel.tc')), n = Math.max(Date.now(), +s.seen || 0); Object.assign(s, { heart: k[0], push: false, stockAt: n + 7200000, trashAt: n + 7200000, trash: [] }); if (k[1] == null) delete s.hauto; else s.hauto = n - k[1] * 60000; localStorage.setItem('tengel.tc', JSON.stringify(s)); }"
            GET = "() => { const s = TCApp.state, l = JSON.parse(localStorage.getItem('tengel.tc')); return { heart: TCCare.S.heart, show: TCCare.S.heartShow, st: s.heart, now: Math.abs(Math.max(Date.now(), +s.seen || 0) - s.hauto) < 20000, has: l.hauto > 0 }; }"
            for h, m, want, why in ((0, 4, 3, '4分 とじて いた'), (3, 7, 7, '7分 とじて いた（3 → 7こまで）'), (0, 1440, 7, '1日 とじて いた'), (9, 1440, 9, '9こ で 1日')):
                pg.evaluate("() => TCApp.close()"); pg.wait_for_timeout(250); pg.evaluate(SAVE, [h, m]); tc_on(pg); r = pg.evaluate(GET)
                check((r['heart'], r['show'], r['st']) == (want, want, want), f'{why}：{h} → {r["heart"]}こ（開いた ときに もう 入って いる）')
            pg.evaluate("() => TCApp.close()"); pg.wait_for_timeout(250); pg.evaluate(SAVE, [2, None]); tc_on(pg); r = pg.evaluate(GET)
            check(r['heart'] == 2 and r['show'] == 2 and r['now'], f'前の 版の 保存（数えはじめが ない）：いまから 数える（2こ の まま・いきなり 7こに ならない）{r}')
            pg.evaluate("() => TCApp.close()"); pg.wait_for_timeout(300); r = pg.evaluate("() => JSON.parse(localStorage.getItem('tengel.tc')).hauto > 0"); check(r, 'とじた ときに 数えはじめも 保存する'); tc_on(pg)

            print('■ ③ 撫でる：残りの 3こ → 抽選')
            pg.evaluate(HOLD); pg.evaluate("""() => { const S = TCCare.S, st = TCApp.state; S.stock = S.stockShow = st.stock = 9; S.heart = S.heartShow = st.heart = 7; S.test = { win: false, hearts: 3 }; window.__se = [];
              window.__rec = []; clearInterval(window.__iv); window.__iv = setInterval(() => { const k = S.heart + '/' + S.heartShow + (S.lot ? ':抽選' : ''), R = window.__rec; if (R[R.length - 1] !== k) R.push(k); }, 15); }""")
            rub(pg); ok = True
            try: pg.wait_for_function("() => window.__rec.some(k => /抽選/.test(k))", timeout=30000)
            except Exception: ok = False
            shot(pg, 'v319_lot'); r = pg.evaluate("() => window.__rec"); check(ok and r[0] == '7/7' and '10/10:抽選' in r, f'自動で 7こ → 1回 撫でる → 10こ → 抽選が 始まる（{" → ".join(r)}）')
            r = pg.evaluate("() => window.__se.filter(x => /slot/.test(x)).length"); check(r == 3, f'撫でた ハートは 今まで どおり 音が 鳴る（{r}回）＝ 時間で たまる ぶん だけ 音なし')
            calm(pg, 60); r = pg.evaluate("() => [TCCare.S.heart, TCApp.state.heart, Math.round((Math.max(Date.now(), +TCApp.state.seen || 0) - TCApp.state.hauto) / 1000)]")
            check(r[0] == 0 and r[1] == 0 and 0 <= r[2] <= 12, f'抽選の あと 0こ・そこから 数え直し（{r[2]}秒 たった）')
            #   第4.320版：3分の 制限は なし。ハートなし（17.5%）の 回の お知らせ
            pg.evaluate("() => { TCCare.S.fx = TCCare.S.fx.filter(f => f.k !== 'note'); TCCare.S.test = { hearts: 0 }; window.__nt = []; clearInterval(window.__iv2); window.__iv2 = setInterval(() => { for (const f of TCCare.S.fx) if (f.k === 'note' && !window.__nt.includes(f.txt)) window.__nt.push(f.txt); }, 60); }"); rub(pg)      # 出た お知らせを ぜんぶ 書きとめる（機械が こんで いる とき、2.4秒の お知らせを 見のがさない）
            try: pg.wait_for_function("() => window.__nt.length", timeout=12000)
            except Exception: pass
            r = pg.evaluate("() => { clearInterval(window.__iv2); return [TCCare.S.heart, window.__nt.slice(0, 1)]; }")
            pg.evaluate("() => TCCare.S.fx.filter(f => f.k === 'note').forEach(f => { f.t0 = TCCare.S.lastT - 0.6; f.txt = 'ハートは、開くたびに1回だけだよ'; })"); pg.wait_for_timeout(150); shot(pg, 'v319_note')      # いちばん 長い 文
            import re
            check(r[0] == 0 and r[1] == ['今回はハートが出なかったよ'], f'ハートなしの 回：お知らせ「{r[1]}」・ハートは ふえない')
            w = pg.evaluate("() => { const c = document.createElement('canvas').getContext('2d'); c.font = '700 32px \"BIZ UDPGothic\", BIZ, \"Hiragino Sans\", \"Noto Sans CJK JP\", sans-serif'; return c.measureText('ハートは、開くたびに1回だけだよ').width + 32; }")
            check(w / 2 < 326 - 6, f'お知らせの 札は 画面の 左から はみ出さない（幅 {w:.0f}・まん中 326）')
            r = pg.evaluate(SET, [0, 3]); check(r['heart'] == 3 and r['fx'] == ['+3'], f'撫でて 出る ハートとは べつに、自動は たまる（{r["heart"]}）'); calm(pg)
            # 撫でた ハートが とんで いる 途中に 自動の ＋3：順番が 入れかわらない・数が 合う
            pg.evaluate("() => { const S = TCCare.S, st = TCApp.state; S.heart = S.heartShow = st.heart = 0; S.test = { hearts: 3 }; window.__sl = []; }")
            rub(pg); r = pg.evaluate("""async () => { const S = TCCare.S, st = TCApp.state, w = ms => new Promise(r => setTimeout(r, ms)); const L = []; const h0 = S.heart, s0 = S.heartShow; st.hauto = Math.max(Date.now(), +st.seen || 0) - 180300;
              for (let i = 0; i < 60; i++) { await w(50); if (!L.length || L[L.length - 1] !== S.heartShow) L.push(S.heartShow); } return { h0, s0, L, heart: S.heart, show: S.heartShow, st: st.heart }; }""")
            check(r['heart'] == 6 and r['show'] == 6 and r['st'] == 6 and r['L'] == sorted(r['L']), f'撫でた ＋3 と 自動の ＋3 が 重なっても 6こ（見える 数 {r["s0"]} → {r["L"]}）'); calm(pg)

            print('■ ④ 説明書')
            pg.evaluate("() => TCGuide.open(document.querySelector('#tcOv .tcst'), {})"); pg.wait_for_timeout(500)
            t = pg.evaluate("() => { const h = [...document.querySelectorAll('#tcg .sec')].find(e => /撫でる → 仲良しハート/.test(e.textContent)); h.scrollIntoView({ block: 'center' }); return h.innerText.replace(/\\s+/g, ''); }")
            check('3回撫でるとハートの抽選（撫でるを開いて閉じるまでで1回）' in t and '50%1/2ハート1個20%1/5ハート2個12.5%1/8ハート3個残りの17.5%は、ハートが出ないよ' in t and '時間の制限はないよ。' in t and '何もしなくても、3分ごとに3個ずつ自動でたまる（自動は7個まで・アプリを閉じている間もたまるよ）' in t and 'ハート10個で抽選（25%・1/4）' in t, f'撫でる → 仲良しハート：{t[:110]}…')
            pg.wait_for_timeout(200); shot(pg, 'v319_guide'); pg.evaluate("() => TCGuide.close()")
            r = pg.evaluate("() => [TCApp.test.heartAhead(3), TCCare.S.heart]"); check(r[0] == 'off' and r[1] == 6, f'App Store版：道具（時計を 進める）は 何も しない {r}')
            check(not errs, f'エラー なし {errs[:3]}'); ctx.close()

            print('■ ⑤ テスト版の 道具')
            c2 = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo'); c2.add_init_script(FAKE); p2 = c2.new_page(); e2 = []; p2.on('pageerror', lambda e: e2.append(str(e)))
            open_tc(p2, APP); p2.evaluate(HOLD); got = []
            for i in range(4):
                p2.evaluate("() => { if (!TCTest.isOpen()) document.querySelector('#tcOv [data-tc=\"test\"]').click(); }"); p2.wait_for_timeout(300)
                bt = p2.locator('#tct .ttb[data-a="hahead"]'); bt.scroll_into_view_if_needed(); tx = bt.text_content()
                if i == 0: shot(p2, 'v319_tool')
                bt.click(); p2.wait_for_timeout(1500); got.append((p2.evaluate("() => TCCare.S.heart"), p2.evaluate("() => document.querySelector('#tcOv .tcmsg').textContent")))
            check('ハートの時計を3分進める' in tx and [g[0] for g in got] == [3, 6, 7, 7] and '3分進めたよ' in got[0][1].replace('\n', '') and '7個以上' in got[3][1].replace('\n', ''), f'「{tx}」を 4回：{got}')
            check(not e2, f'エラー なし {e2[:3]}'); b.close()
    finally:
        srv.terminate()
shutil.rmtree(SRV, ignore_errors=True)
print('NG' if fails else 'OK', len(fails), fails)
sys.exit(1 if fails else 0)
