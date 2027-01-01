# 第4.257版のテスト
#   python3 test_v257.py
#   まさちゃん 2026/12/01 23:43「やって！」（サブスクの 所に「利用規約」と「プライバシーポリシー」の リンク）・
#   「トレーニングセンターの馬がうんち掃除お世話中にうんちをすると、そのうんちが取れないバグがある。直して！」
#   ① サブスクの 一覧（設定タブの ポイント・ポイントの 窓・ポイントの お知らせ）の 下に 自動更新の 説明・利用規約（EULA：Safari で 開く）・
#      プライバシーポリシー（その場で 重ねて 開く）。設定タブの「このアプリについて」にも 利用規約（App Store の 審査 3.1.2）
#   ② トレーニングセンター：おそうじの 途中で 馬が した うんちは その 回の 山に 足す（ほうきで 押せる）・うんちを して いる 途中は おしまいに しない・
#      おしまいの 間は 新しい うんちを 始めない・3こまでは はいて いる うんちを 数えない（本物の tc_horse.js・tc_care.js：ios/tc_assets が ある とき）
import os, re, shutil, subprocess, sys, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
pu, pwa, pn, care, horse, bl, lst = rd('points_ui.js'), rd('pwa_ui.js'), rd('pt_note.js'), rd('tc/tc_care.js'), rd('tc/tc_horse.js'), rd('legal/build_legal.py'), rd('store/listing7.py')
EULA = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/'
AUTO = 'サブスクは1か月ごとに自動で更新されるよ（今の期間が終わる24時間前までに解約すれば、次の月は払わないよ）。'

print('■ コード')
check(AUTO in pu and '<button type="button" class="ptlink" data-pt="privacy">プライバシーポリシー</button>' in pu and '<a href="${esc(L.eula)}" target="_blank" rel="noopener">利用規約（EULA）</a>' in pu
      and "if (act === 'privacy') { e.preventDefault(); privacyOpen(); return; }" in pu and 'function privacyOpen() {' in pu and 'function privacyClose() {' in pu
      and "legal: { open: privacyOpen, close: privacyClose, links: legalLinks }," in pu and "'#ptLegal{z-index:90}'" in pu and 'onclick' not in pu.lower().split('function privacyopen')[1][:3000],
      'points_ui.js：サブスクの 一覧の 下に 自動更新の 説明・利用規約（EULA）・プライバシーポリシー（その場で 重ねて 開く：お知らせ〈72〉の 上の90）・インラインの on〜 なし')
check('<details id="abEula"><summary>利用規約</summary>' in pwa and "lk(L.eula, '利用規約（EULA）を見る')" in pwa, 'pwa_ui.js：このアプリについて に「利用規約」（App Store版 だけ：links.eula）')
check("#ptNote .pnshop .ptlegal a,#ptNote .pnshop .ptlegal .ptlink{color:#f4dc96}" in pn, 'pt_note.js：お知らせの 暗い 地でも リンクの 色が 読める')
check(f"EULA = '{EULA}'" in bl and "    if app:\n        links['eula'] = EULA" in bl and f"EULA = '{EULA}'" in lst, 'build_legal.py：links.eula（App Store版 だけ）＝掲載文（store/listing7.py）と 同じ Appleの 標準の 利用規約')
import importlib.util
_s = importlib.util.spec_from_file_location('bl', os.path.join(W, 'legal', 'build_legal.py')); BL = importlib.util.module_from_spec(_s); _s.loader.exec_module(BL)
check(BL.about('app')['links'].get('eula') == EULA and 'eula' not in BL.about('web')['links'], 'about()：App Store版 だけ eula（Web版は なし）')
PV = BL.about('app')['links'].get('privacy')      # 第4.258版：販売者名と メールが 入ると 公開ページの URL（プライバシーポリシーの 窓に「Webで見る」）
check('function cleanAdopt(t) {' in care and 'function cleanFrame(t) {' in care and 'function cleanView(xs, ys) {' in care and 'const poopComing = () => !!(BR && BR.poopT != null && !BR.poopDone);' in care
      and "if (BR) BR.poopHold = !!(C && C.end != null && S.mode === 'clean');" in care and 'cleanAdopt(t); cleanFrame(t);' in care
      and care.index('cleanAdopt(t);                       // 第4.257版') < care.index('if (C.tg.every(q => q.done) && !poopComing()) {'),
      'tc_care.js：おそうじの 途中で 落ちた うんちを 足す（cleanAdopt）・画面の 外なら カメラを ひく（cleanFrame）・うんちを している 途中は おしまいに しない・おしまいの 間は poopHold')
check('st.poopReq && st.poopT == null && !st.poopHold' in horse and 'const live = st.poops.filter(q => !q.sw); if (live.length > 3) st.poops.splice(st.poops.indexOf(live[0]), 1);' in horse
      and 'if (st.poops.length > 3) st.poops.shift();' not in horse, 'tc_horse.js：おしまいの 間は うんちを 始めない・3こまでは はいている うんちを 数えない（消さない）')
st_js, run_sh, cip1 = rd('ios/ci/selftest.js'), rd('ios/ci/run.sh'), rd('test_ci_p1.py')
check("await step(R, 'legal', async function () {" in st_js and "\nLEGALPY='" in run_sh and 'say "   legal: $(python3 -c "$LEGALPY"' in run_sh and st_js.index("await mark('about');") < st_js.index("await step(R, 'legal'")
      and "mark('legal')" not in st_js and "'W5EPY', 'LEGALPY'" in cip1,
      'GitHub の Mac：selftest.js の legal（本物の WebKit で プライバシーポリシーの 窓・利用規約は 押さない・印は ふやさない）・run.sh の LEGALPY（test_ci_p1 でも 見る）')
body = set(rd(os.path.join('ios', 'fonts', 'ks', 'chars_body.txt')))
NEWTX = [AUTO, '利用規約（EULA）', 'プライバシーポリシー', '閉じる', '設定タブの「このアプリについて」で見られるよ。', 'Webで見る', '利用規約', '本アプリの利用規約は、Appleの標準の利用規約（EULA）です。', '利用規約（EULA）を見る']
lack = sorted({c for t in NEWTX for c in t if ord(c) > 0x20 and c not in body})
check(not lack, f'足した 言葉は テーマの しぼった 字（本文 {len(body)}字）に 入っている 字 だけ（足りない 字 {lack}）')
r = subprocess.run(['node', 'test_tc_care.js'], capture_output=True, text=True, timeout=1200)
nok, nng = r.stdout.count('✅'), r.stdout.count('❌')
check(r.returncode == 0 and nng == 0 and '第4.257版：おそうじの 途中で 馬が した うんちも ほうきで 片付く' in r.stdout and 'ほうきを 持っている間は 待つ → はなしたら カメラを ひく' in r.stdout,
      f'test_tc_care.js：{nok} OK・{nng} NG（おそうじの 途中で 落ちた うんち：足す・カメラ・うんちを している 途中・おしまいの 間・金のうんち・25秒・馬が かわる）')

print('■ アプリ（App Store版を localhost でアプリ版として 開く）')
from playwright.sync_api import sync_playwright
from assets_dir import adir
SRV = os.path.join(W, 'srv_v257'); PORT = 8897; APP = f'http://localhost:{PORT}/APP/'
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL,
               env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); html = rd(pth)
assert "window.__NATIVE = location.protocol === 'tengel:';" in html
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
check(f'"eula": "{EULA}"' in html and AUTO in html, 'App Store版のindex.html：links.eula・自動更新の 説明')
TCA = adir('tc_assets'); HAVE = os.path.isdir(TCA) and len(os.listdir(TCA)) > 100
if HAVE:
    for f in os.listdir(TCA): shutil.copy(os.path.join(TCA, f), os.path.join(SRV, 'APP', f))
else:
    print('※ トレーニングセンターの 絵と 音（ios/tc_assets）が ないので、② は node のテスト（test_tc_care.js）だけ')
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = re.search(r'\nFAKE = """(.*?)"""', rd(os.path.join(W, 'test_native.py')), re.S).group(1)
SHOT = os.path.join(W, 't4'); os.makedirs(SHOT, exist_ok=True)


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
        except Exception: pass
        pg.wait_for_timeout(150)


# 押した ときの 出来事が 止められて いないか（window の さいごで 見る → 見たら 止める：テストで Safari〈外の ページ〉を 開かない）
CLICKWATCH = "() => { window.__clk = []; if (window.__cw) return; window.__cw = 1; window.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href]'); if (!a) return; window.__clk.push({ href: a.getAttribute('href'), target: a.target, prevented: e.defaultPrevented }); e.preventDefault(); }); }"
LEGAL = """() => { const o = document.querySelector('#ptLegal'); if (!o) return null; const r = o.getBoundingClientRect(), at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return { z: getComputedStyle(o).zIndex, top: !!(at && o.contains(at)), txt: o.innerText, eula: [...o.querySelectorAll('a')].map(a => [a.textContent, a.getAttribute('href'), a.target]), mson: document.documentElement.classList.contains('mson'),
    focus: document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.lg || '' : '' }; }"""
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE)
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(800)
        pg.wait_for_function('() => window.TengelWallet && window.TengelWallet.legal', timeout=30000)
        print('■ ① 設定タブ：ポイントの「サブスク」')
        pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(500)
        pg.locator('#setPoints [data-pt=show][data-v=sub]').click(); pg.wait_for_timeout(600)
        pt = pg.locator('#setPoints').inner_text()
        lg = pg.locator('#setPoints .ptlegal')
        ea = pg.locator(f'#setPoints .ptlegal a[href="{EULA}"][target=_blank][rel=noopener]')
        check(lg.count() == 1 and AUTO in pt and '無料トライアルはないよ' in pt and ea.count() == 1 and ea.inner_text() == '利用規約（EULA）' and pg.locator('#setPoints .ptlegal [data-pt=privacy]').count() == 1
              and pg.locator('#setPoints [data-pt=buy]').count() == 3,
              'サブスクの 一覧の 下：自動更新（1か月ごと・24時間前までに 解約）・「利用規約（EULA）」（外の ページ）・「プライバシーポリシー」・3つの プラン')
        st = pg.evaluate("""() => { const a = document.querySelector('#setPoints .ptlegal a'), b = document.querySelector('#setPoints .ptlegal .ptlink'), ca = getComputedStyle(a), cb = getComputedStyle(b), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
          return { ca: ca.color, cb: cb.color, ua: ca.textDecorationLine, ub: cb.textDecorationLine, bg: cb.backgroundColor, bd: cb.borderTopWidth, ha: ra.height, hb: rb.height, w: document.documentElement.scrollWidth }; }""")
        check(st['ca'] == st['cb'] and 'underline' in st['ua'] and 'underline' in st['ub'] and st['bg'] in ('rgba(0, 0, 0, 0)', 'transparent') and st['bd'] == '0px' and st['ha'] >= 20 and st['hb'] >= 20 and st['w'] <= 390,
              f'2つの リンクは 同じ 見た目（色 {st["ca"]}・下線・押せる 高さ {round(st["ha"])}／{round(st["hb"])}px）・画面から はみ出さない')
        lg.scroll_into_view_if_needed(); pg.screenshot(path=os.path.join(SHOT, 'v257_sub_legal.png'))
        pg.evaluate(CLICKWATCH); ea.click(); pg.wait_for_timeout(200)
        ck = pg.evaluate('() => window.__clk')
        check(ck == [{'href': EULA, 'target': '_blank', 'prevented': False}], f'「利用規約（EULA）」を押す → アプリは 止めない（外の ページ＝アプリは Safari で開く）{ck}')
        pg.locator('#setPoints .ptlegal [data-pt=privacy]').click(); pg.wait_for_timeout(400)
        L1 = pg.evaluate(LEGAL)
        check(L1 is not None and L1['z'] == '90' and L1['top'] and '1. 基本の考え方' in L1['txt'] and '3. 外部に送る情報' in L1['txt'] and 'App内課金' in L1['txt'] and '本アプリは20歳以上の方を対象' in L1['txt']
              and ('Webで見る' in L1['txt']) == bool(PV) and L1['eula'] == ([['Webで見る', PV, '_blank']] if PV else []) + [['利用規約（EULA）', EULA, '_blank']] and L1['mson'] and L1['focus'] == 'close',
              'プライバシーポリシーを 押す → その場で 重ねて 開く（設定タブの「このアプリについて」と 同じ 文・電波が なくても 読める・利用規約も）')
        pg.screenshot(path=os.path.join(SHOT, 'v257_privacy.png'))
        pg.locator('#ptLegal [data-lg=close]').click(); pg.wait_for_timeout(300)
        check(pg.locator('#ptLegal').count() == 0 and not pg.evaluate("() => document.documentElement.classList.contains('mson')"), '「閉じる」→ 消える（うしろの 画面は また 動かせる）')
        print('■ ① このアプリについて')
        ab = pg.locator('#setAbout #abEula')
        check(ab.count() == 1 and ab.locator('summary').inner_text() == '利用規約' and ab.locator(f'a[href="{EULA}"][target=_blank]').count() == 1, 'このアプリについて に「利用規約」（Appleの 標準の 利用規約〈EULA〉へ）')
        ab.locator('summary').click(); pg.wait_for_timeout(200)
        check('本アプリの利用規約は、Appleの標準の利用規約（EULA）です。' in ab.inner_text() and pg.locator('#setAbout #abPrivacy').count() == 1, '開くと 説明と リンク・プライバシーポリシーの 欄も 前のまま')
        print('■ ① ポイントの 窓')
        pg.evaluate('() => TengelWallet.openPoints()'); pg.wait_for_timeout(700)
        check(pg.locator('#ptOv #ptSub .ptlegal').count() == 1 and pg.locator(f'#ptOv #ptSub .ptlegal a[href="{EULA}"]').count() == 1 and AUTO in pg.locator('#ptOv #ptSub').inner_text(), 'ポイントの 窓の「サブスク（毎月届く）」にも 同じ 説明と 2つの リンク')
        pg.locator('#ptOv #ptSub .ptlegal [data-pt=privacy]').click(); pg.wait_for_timeout(400)
        L2 = pg.evaluate(LEGAL)
        check(L2 is not None and L2['top'] and pg.locator('#ptOv').count() == 1, 'ポイントの 窓の 上に 重ねて 開く')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        check(pg.locator('#ptLegal').count() == 0 and pg.locator('#ptOv').count() == 1 and pg.evaluate("() => document.documentElement.classList.contains('mson')"), 'Esc → プライバシーポリシー だけ 閉じる（ポイントの 窓は のこる・うしろは 動かない まま）')
        pg.evaluate('() => TengelWallet.closePoints()'); pg.wait_for_timeout(300)
        print('■ ① ポイントのお知らせ（暗い 画面）')
        pg.evaluate('() => TengelPtNote.open()'); pg.wait_for_timeout(900)
        nl = pg.locator('#ptNote .ptlegal')
        if nl.count():
            col = pg.evaluate("() => getComputedStyle(document.querySelector('#ptNote .ptlegal .ptlink')).color")
            nl.scroll_into_view_if_needed(); pg.screenshot(path=os.path.join(SHOT, 'v257_note_legal.png'))
            pg.locator('#ptNote .ptlegal [data-pt=privacy]').click(); pg.wait_for_timeout(400)
            L3 = pg.evaluate(LEGAL)
            check(col == 'rgb(244, 220, 150)' and L3 is not None and L3['top'] and pg.locator('#ptNote').count() == 1, f'お知らせの「ポイントを購入」の サブスクにも 2つの リンク（金色 {col}）→ お知らせ（72）の 上に 開く')
            pg.locator('#ptLegal [data-lg=close]').click(); pg.wait_for_timeout(300)
            check(pg.locator('#ptLegal').count() == 0 and pg.locator('#ptNote').count() == 1, '閉じる → お知らせは のこる')
        else:
            check(False, 'お知らせに サブスクの 欄が ない')
        pg.evaluate('() => TengelPtNote.close()'); pg.wait_for_timeout(400)
        check(not errs, f'エラー なし {errs[:3]}')

        if HAVE:
            print('■ ② トレーニングセンター（本物の 馬：tc_horse.js・tc_care.js）')
            pg.click('.tabbar button[data-tab]:first-child'); pg.wait_for_timeout(400)
            pg.evaluate('() => window.scrollTo(0, 0)'); pg.wait_for_timeout(200)
            pg.locator('#tcFab').click()
            pg.wait_for_function("() => window.TCApp && document.querySelector('#tcOv.on') && !document.querySelector('#tcOv .tcld')", timeout=120000)
            pg.wait_for_timeout(2500)
            SETUP = """(n) => { const [HO, BR] = TCCare._hb, s = HO.opt.stage || 1; BR.poopReq = false; BR.poopT = null; BR.poopE = 0; BR.poopHold = false; BR.trash = []; TCApp.state.trash = []; TCApp.state.trashAt = Date.now() + 9e5;
              BR.poops = [[470, 1230], [640, 1180], [330, 1300]].slice(0, n).map(([x, y], i) => ({ x, y, img: i % 3, t0: -10, h0: 1.05, w: [0.3, 0.5, 0.42][i % 3] * s, gold: false }));
              const S = TCCare.S; S.stock = S.stockShow = Math.max(S.stock, 5); return BR.poops.length; }"""
            GO = """async () => { const S = TCCare.S, raf = () => new Promise(r => requestAnimationFrame(r)); TCCare.press(S.lastT, 'clean'); for (let i = 0; i < 30 && !S.ask && S.mode !== 'clean'; i++) await raf();
              if (S.ask) TCCare.press(S.lastT, 'ask:n'); for (let i = 0; i < 400 && S.phase !== 'clean'; i++) await raf(); return S.phase; }"""      # 抽選を しない おそうじ（PUSH は 出ない・トークンも 使わない）
            # ほうきの 先を つかんで 山の むこうがわへ → ちりとりへ 押す（第4.165版：つかんで 運ぶ）
            SWEEP = """async (i) => { const S = TCCare.S, C = S.clean, raf = () => new Promise(r => requestAnimationFrame(r)); if (!C) return null; const T = C.tg[i], o = T.o;
              const drag = async (from, to, k, stop) => { let q = from; for (let j = 1; j <= k && !(stop && stop()); j++) { await raf(); q = [from[0] + (to[0] - from[0]) * j / k, from[1] + (to[1] - from[1]) * j / k]; TCCare.input('move', q[0], q[1], S.lastT); } return q; };
              const pn = { x: C.pan.x, y: C.pan.y }, ux = o.x - pn.x, uy = o.y - pn.y, L = Math.hypot(ux, uy) || 1, far = [o.x + ux / L * 140, o.y + uy / L * 70], b0 = [C.bro.x, C.bro.y];
              TCCare.input('down', b0[0], b0[1], S.lastT); const p1 = await drag(b0, far, 20), p2 = await drag(p1, [pn.x, pn.y], 40, () => T.done);
              TCCare.input('up', p2[0], p2[1], S.lastT); for (let j = 0; j < 4; j++) await raf(); return !!T.done; }"""
            INFO = """() => { const S = TCCare.S, C = S.clean, [HO, BR] = TCCare._hb; return { phase: S.phase, mode: S.mode, tg: C ? C.tg.length : null, done: C ? C.tg.filter(T => T.done).length : null, late: C ? C.tg.filter(T => T.late != null).length : null,
              poops: (BR.poops || []).length, sw: (BR.poops || []).filter(q => q.sw).length, saved: TCApp.state.poops.length, hold: !!BR.poopHold, poopT: BR.poopT != null, end: C ? C.end != null : null, push: !!(S.push && S.push.hideT == null) }; }"""
            # 本物の 馬に うんちを させる（tc_horse.js：止まって しっぽを 上げる → 1.4秒 ほどで 落ちる）
            POOP = "() => { const [HO, BR] = TCCare._hb; BR.poopReq = true; return true; }"
            pg.evaluate(SETUP, 1); ph = pg.evaluate(GO)
            check(ph == 'clean' and pg.evaluate(INFO)['tg'] == 1, f'うんち 1つで おそうじを 始める（{ph}）')
            pg.evaluate(POOP)
            try: pg.wait_for_function("() => TCCare.S.clean && TCCare.S.clean.tg.length === 2", timeout=15000); ok1 = True
            except Exception: ok1 = False
            i1 = pg.evaluate(INFO); pg.wait_for_timeout(300); pg.screenshot(path=os.path.join(SHOT, 'v257_tc_drop.png'))
            check(ok1 and i1['late'] == 1 and i1['poops'] == 2 and i1['sw'] == 2 and i1['phase'] == 'clean', f'おそうじの 途中で 本物の 馬が うんちを した → この 回の 山に 入る（{i1}）')
            d0 = pg.evaluate(SWEEP, 0); i2 = pg.evaluate(INFO)
            check(d0 and i2['phase'] == 'clean' and i2['done'] == 1 and not i2['end'], f'前から ある うんちを ちりとりへ → まだ おしまいに ならない（{i2}）')
            d1 = pg.evaluate(SWEEP, 1); pg.wait_for_timeout(200); i3 = pg.evaluate(INFO)
            check(d1 and i3['phase'] in ('cleanwait', 'cleandone') and i3['poops'] == 0 and i3['saved'] == 0, f'落ちた うんちも ほうきで ちりとりへ → おしまい・うんちは 1つも のこらない（保存も 0：{i3}）')
            pg.evaluate(POOP); pg.wait_for_timeout(600); i4 = pg.evaluate(INFO)
            check(i4['hold'] and not i4['poopT'] and i4['poops'] == 0, f'おしまいの 間（「きれい！」→ 道具を たたむ）は 新しい うんちを 始めない（{i4}）')
            try: pg.wait_for_function("() => { const S = TCCare.S, BR = TCCare._hb[1]; return !S.clean && (BR.poops || []).length === 1; }", timeout=30000); ok5 = True
            except Exception: ok5 = False
            i5 = pg.evaluate(INFO)
            check(ok5 and not i5['hold'] and i5['sw'] == 0 and i5['saved'] == 1, f'おそうじが おわったら うんちをする（ふつうの うんち：保存も される）{i5}')
            pg.wait_for_function("() => TCCare.S.phase === 'idle' && !TCCare.S.mode", timeout=30000); pg.wait_for_timeout(400)
            ph = pg.evaluate(GO); i6 = pg.evaluate(INFO)
            check(ph == 'clean' and i6['tg'] == 1, f'→ 次の おそうじで 片付けられる（{i6}）')
            pg.evaluate(SWEEP, 0); pg.wait_for_function("() => TCCare.S.phase === 'idle' && !TCCare.S.mode", timeout=30000); pg.wait_for_timeout(400)
            # 3つを はいて いる 途中に 4つ目 → 3つは 消えない（前は 古い 順に 消して いた）
            pg.evaluate(SETUP, 3); ph = pg.evaluate(GO); pg.evaluate(POOP)
            try: pg.wait_for_function("() => TCCare.S.clean && TCCare.S.clean.tg.length === 4", timeout=15000); ok7 = True
            except Exception: ok7 = False
            i7 = pg.evaluate(INFO); kept = pg.evaluate("() => { const C = TCCare.S.clean, BR = TCCare._hb[1]; return C ? C.tg.every(T => BR.poops.includes(T.o)) : false; }")
            check(ph == 'clean' and ok7 and kept and i7['poops'] == 4 and i7['sw'] == 4, f'うんち 3つを はいている 途中に 4つ目 → 3つは 消えない（はいている うんちは 数えない）・4つとも この 回の 山（{i7}）')
            for k in range(4): pg.evaluate(SWEEP, k)
            pg.wait_for_timeout(200); i8 = pg.evaluate(INFO)
            check(i8['phase'] in ('cleanwait', 'cleandone', 'after', 'zoomout') and i8['poops'] == 0 and i8['done'] in (4, None), f'4つとも 片付く（{i8}）')      # 第4.278版：おそい ときは 0.2秒の 間に おしまい（after）まで 進む（GitHub では なく この 箱の 1回）
            pg.wait_for_function("() => TCCare.S.phase === 'idle' && !TCCare.S.mode", timeout=30000)
            check(not errs, f'エラー なし {errs[:3]}')
        ctx.close(); b.close()
finally:
    srv.terminate()
    shutil.rmtree(SRV, ignore_errors=True)
print('\n合計', len(fails), 'NG' if fails else 'OK')
sys.exit(1 if fails else 0)
