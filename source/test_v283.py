# 第4.283版のテスト
#   python3 test_v283.py [code] [set] [tc]（なしで ぜんぶ）
#   まさちゃん 2026/12/12 23:54（テスト版の テンゲル牧場の 画面を 見て）「射的抽選のやつ入ってなくない？」
#   射的抽選は ウルトラパック（課金 4,400円）を 買った 人 だけ（入口が「お世話チャレンジ」と「射的抽選」の 2枚の 束）。絵は アプリに 入って いる（tc_sh_* 17こ）が、
#   テスト版には ウルトラパックを「買ったことにする」が なく、App Store の 買い物を しないと 出せなかった →
#   ・設定の「テスト版の道具」に「ウルトラパック：買ったことにする」（本当の 買い物と 同じ 道：持った しるし・特典 10,000P と チケット・tengel:ultra）
#   ・トレーニングセンターの 道具箱（🧪 テスト）の ⑤ 射的抽選にも 同じ ボタン（points_ui.js の TengelTestUltra）
#   ・トレーニングセンターを 開いた まま 持った ときも 射的抽選の 絵を 読む（tc_app.js：tengel:ultra）→ 開き直さなくても 入口が 2枚の 束に
#   まさちゃん 2026/12/13 00:31「最初から玉落とし抽選の後ろに見えるように設置しておいて！でタップしたらウルトラパックの案内に入るようにして！
#     おもちゃのところに射的抽選も追加して！同じようにウルトラパックの案内に入るようにして！」
#   ・買う 前も 射的抽選の カードを お世話チャレンジの 後ろに（🔒）→ 後ろの カード・丸い ボタンを 押すと ウルトラパックの 案内（points_ui.js の ultraGuide）
#   ・Pカスタムの おもちゃに「射的抽選」（ウルトラパックの案内）
import os, re, sys, shutil, subprocess, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
PARTS = [a for a in sys.argv[1:] if a in ('code', 'set', 'tc')] or ['code', 'set', 'tc']
SHOT = os.environ.get('SHOT')
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
pui, tct, tca = rd('points_ui.js'), rd('tc/tc_test.js'), rd('tc/tc_app.js')


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): break
        try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
        except Exception: pass
        pg.wait_for_timeout(150)


def build(name, test=False, tc_art=False):
    srv = os.path.join(W, name); shutil.rmtree(srv, ignore_errors=True); os.makedirs(srv)
    subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
    env = dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, TARGET='app', HIST='hist_280.json', DROP='')
    if test: env['TENGEL_TEST'] = '1'
    subprocess.run(['python3', 'build_pwa.py', os.path.join(srv, 'APP')], check=True, stdout=subprocess.DEVNULL, env=env)
    pth = os.path.join(srv, 'APP', 'index.html'); h = rd(pth)
    open(pth, 'w', encoding='utf8').write(h.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
    if tc_art:
        from assets_dir import adir
        TCA = adir('tc_assets')
        for f in os.listdir(TCA): shutil.copy(os.path.join(TCA, f), os.path.join(srv, 'APP', f))
    return srv


FAKE_N = re.search(r'\nFAKE = """(.*?)"""', rd('test_native.py'), re.S).group(1)
ADDP = "window.__iap.products.push({ id: 'jp.tengel.app.ultra1', title: 'ウルトラパック', price: '¥4,400', kind: 'unlock' });"
mk = {}


def marker(source, q):
    op, key = q.get('op'), q.get('key')
    if op == 'set': mk[key] = q.get('value', '1'); return {'ok': True}
    if op == 'del': mk.pop(key, None); return {'ok': True}
    v = mk.get(key); return {'ok': True, 'has': v is not None, 'value': v}


if 'code' in PARTS:
    print('■ 書き方')
    check("async function testUltraOwn() {" in pui and "if (!window.__TEST || !W) return 'no';" in pui and "if (window.__TEST) window.TengelTestUltra = testUltraOwn;" in pui
          and "await takeTx({ id, originalId: id, product: P.ULTRA.product, kind: 'unlock', date: new Date(now).toISOString() }, 'buy');" in pui,
          'points_ui.js：テスト版 だけ ウルトラパックを 買ったことに する（本当の 買い物と 同じ takeTx・App Store は 使わない）')
    check('data-test="lown"' in pui and '<span id="testUltra"></span>' in pui and "const eu = $('#testUltra');" in pui and "b.dataset.test === 'lown'" in pui,
          '設定の「テスト版の道具」：ウルトラパック の 行（今の 状態・買ったことにする）')
    check("btn('🎁 ウルトラパックを買ったことにする', 'ultra', null, 'n')" in tct and "else if (a === 'ultra') {" in tct and "window.TengelTestUltra" in tct,
          'トレーニングセンターの 道具箱 ⑤：ウルトラパックを 買ったことに する ボタン')
    check("document.addEventListener('tengel:ultra', e => { const d = (e && e.detail) || {}; if (d.owned && window.TCShoot && !TCShoot.ready()) TCShoot.load().catch(() => { }); });" in tca,
          'tc_app.js：持った とき（開いた まま でも）射的抽選の 絵を 読む')
    tcc = rd('tc/tc_care.js')
    check("const shootLk = () => !shootOk() && !!(O.shootLocked && O.shootLocked());" in tcc and "const stackOn = () => dropOk() && (shootOk() || shootLk());" in tcc
          and "const frontKind = () => (stackOn() ? (shootLk() ? 'drop' : ePick) : shootOk() ? 'shoot' : 'drop');" in tcc and "if (shootLk()) lockTap(t); else swapPick(t);" in tcc
          and "label(lk ? '🔒 ウルトラパック' : '的を撃つ'" in tcc and "txt = lk ? 'タップで ウルトラパックの案内'" in tcc,
          'tc_care.js：買う 前も 射的抽選の カードを 後ろに（🔒）・押すと 案内（入れ替えない）・前は いつも お世話チャレンジ')
    check("const shootLocked = () => !!window.TCShoot && ultraGuideOk() && !ultraOwned();" in tca and "shootLocked, onShootLocked:" in tca and "window.TengelWallet.ultra.guide({ from: 'tc' })" in tca,
          'tc_app.js：アプリで 買える ときだけ（TengelWallet.ultra.guide）・押すと 案内・買えたら お知らせ')
    check("function ultraGuide(o) {" in pui and "guide: o => ultraGuide(o)" in pui and 'data-pt="ulguide"' in pui and "if (act === 'ulguide') return ultraGuide({ from: 'custom' });" in pui and "#ulOv{position:fixed" in pui,
          'points_ui.js：ウルトラパックの 案内（窓）・Pカスタムの おもちゃ「射的抽選」')
    check(not re.search(r'\bonclick=', pui + tct + tca + tcc) and '(?<' not in pui + tct + tca + tcc, 'インラインの onclick・正規表現の 後読み なし')
    for f in ('points_ui.js', 'tc/tc_test.js', 'tc/tc_app.js', 'tc/tc_care.js'):
        r = subprocess.run(['node', '--check', f], capture_output=True, text=True)
        check(r.returncode == 0, f'{f}：node --check')

if 'set' in PARTS:
    print('■ 設定の「テスト版の道具」：ウルトラパックを 買ったことに する')
    from playwright.sync_api import sync_playwright
    SRVT = build('srv_v283t', test=True); SRVA = build('srv_v283a')
    PORT = 8941
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', W], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
            ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
            ctx.add_init_script(FAKE_N + '\n' + ADDP); ctx.expose_binding('__saveBackup', lambda s_, t: None); ctx.expose_binding('__marker', marker)
            pg = ctx.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)))
            pg.goto(f'http://localhost:{PORT}/srv_v283t/APP/'); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(700)
            pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(600)
            S0 = "() => ({ own: TengelWallet.ultra.owned(), st: (document.querySelector('#testUltra') || {}).innerText, btn: document.querySelectorAll('#setTest [data-test=lown]').length, total: TengelWallet.total(), tk: TCInfo.tickets(), ct: window.TengelCTix ? [TengelCTix.count(5), TengelCTix.count(2)] : null, hook: typeof window.TengelTestUltra, buys: (window.__bridge || []).filter(x => x.name === 'iap' && x.payload && x.payload.op === 'buy').length })"
            s0 = pg.evaluate(S0)
            print('    ', s0)
            check(s0['btn'] == 1 and s0['st'] == 'まだ' and not s0['own'] and s0['hook'] == 'function', f'テスト版の道具に「ウルトラパック：買ったことにする」（今は まだ）（{s0}）')
            # 第4.283版：Pカスタムの おもちゃに「射的抽選」→「ウルトラパックの案内」→ 窓（中身・買う・購入を復元・やめる）
            ty = pg.evaluate("() => { const it = document.querySelector('.ptitem[data-key=\"ultra:shoot\"]'); return it ? { t: it.innerText.replace(/\\s+/g, ' '), b: it.querySelectorAll('[data-pt=ulguide]').length, prev: (it.previousElementSibling || {}).dataset ? it.previousElementSibling.dataset.key : '' } : null; }")
            check(ty and ty['b'] == 1 and '射的抽選' in ty['t'] and 'ウルトラパック' in ty['t'] and (ty['prev'] or '').startswith('toy:'), f'Pカスタムの おもちゃに「射的抽選」（ウルトラパックの案内）（{ty}）')
            gb = pg.locator('.ptitem[data-key="ultra:shoot"] [data-pt=ulguide]'); gb.scroll_into_view_if_needed(); gb.click(); pg.wait_for_timeout(600)
            gd = pg.evaluate("() => { const o = document.querySelector('#ulOv'); if (!o) return null; const r = o.querySelector('.ulsheet').getBoundingClientRect(); return { t: o.innerText.replace(/\\s+/g, ' '), buy: o.querySelectorAll('[data-pt=ulbuy]').length, rs: o.querySelectorAll('[data-pt=ulrestore]').length, no: o.querySelectorAll('[data-ul=no]').length, z: getComputedStyle(o).zIndex, w: r.width, inside: r.left >= 0 && r.right <= innerWidth }; }")
            print('    ', gd and {k: gd[k] for k in ('buy', 'rs', 'no', 'z', 'w', 'inside')}, gd and gd['t'][:90])
            check(gd and gd['buy'] == 1 and gd['rs'] == 0 and gd['no'] == 1 and '射的抽選は、ウルトラパックを買うと遊べるよ' in gd['t'] and '4,400円' in gd['t'] and '五宝の覚醒' in gd['t'] and gd['z'] == '140' and gd['inside'],
                  f'押すと ウルトラパックの 案内（中身・4,400円・特典・買う・やめる・画面の 中。第4.285版：値段は「4,400円」・購入を復元は 上の 1か所）')
            pg.locator('#ulOv [data-ul=no]').click(); pg.wait_for_timeout(300)
            check(pg.locator('#ulOv').count() == 0 and not pg.evaluate('TengelWallet.ultra.owned()'), '「やめる」で 閉じる（買って いない まま）')
            pg.evaluate("window.__ulEv = []; document.addEventListener('tengel:ultra', e => window.__ulEv.push(e.detail && e.detail.phase))")
            pg.locator('#setTest [data-test=lown]').click(); pg.wait_for_timeout(1200)
            s1 = pg.evaluate(S0); toast = pg.locator('#toast').inner_text() if pg.locator('#toast').count() else ''
            ev = pg.evaluate('window.__ulEv')
            print('    ', s1, toast, ev)
            check(s1['own'] and s1['st'] == '買った' and s1['total'] == s0['total'] + 10000 and s1['tk'] == s0['tk'] + 1 and s1['ct'] == [1, 3] and s1['buys'] == s0['buys'] and ev == ['owned'] and 'granted-ultra' in mk,
                  f'押すと 持って いる・特典（10,000P・壁紙チケット ＋1・増幅チケット ×5 1枚 ×2 3枚）・tengel:ultra・App Store の 買い物は しない（{s1["total"] - s0["total"]}P・{s1["ct"]}・{ev}）')
            check('ウルトラパックを買ったことにしたよ' in toast and '射的抽選' in toast and '特典' in toast, f'お知らせ：射的抽選・五宝の覚醒・壁紙・特典（{toast[:70]}）')
            pg.wait_for_timeout(6500)
            pg.locator('#setTest [data-test=lown]').click(); pg.wait_for_timeout(700)
            s2 = pg.evaluate(S0); toast2 = pg.locator('#toast').inner_text() if pg.locator('#toast').count() else ''
            check(s2['total'] == s1['total'] and s2['tk'] == s1['tk'] and 'もう買ったことになっている' in toast2, f'2回目は 何も しない（{toast2[:40]}）')
            ku = pg.evaluate("() => { const c = document.querySelector('#setKisekae'); const U = TengelKisekae.ultra(); return { owned: U.owned, buy: !!(c && c.querySelector('.ksul [data-ksact=ulbuy]')) }; }")
            check(ku['owned'] and not ku['buy'], f'着せ替え：ウルトラパックの 組は 買った 形（買う ボタン なし）（{ku}）')
            ty2 = pg.evaluate("() => { const it = document.querySelector('.ptitem[data-key=\"ultra:shoot\"]'); return it ? [it.classList.contains('on'), it.querySelectorAll('[data-pt=ulguide]').length, it.innerText.includes('遊べるよ')] : null; }")
            check(ty2 == [True, 0, True], f'買った あとは おもちゃの「射的抽選」は「遊べるよ」（{ty2}）')
            check(not er, f'エラー なし {er[:2]}')
            pa = ctx.new_page(); pa.goto(f'http://localhost:{PORT}/srv_v283a/APP/'); pa.wait_for_timeout(1500); gate(pa); pa.wait_for_timeout(500)
            check(pa.evaluate("typeof window.TengelTestUltra === 'undefined' && !window.__TEST && !document.querySelector('#setTest')"), 'App Store版：買ったことにする しかけは ない（TengelTestUltra・テスト版の道具 なし）')
            b.close()
    finally:
        srv.terminate()

if 'tc' in PARTS:
    print('■ トレーニングセンター：道具箱から 買ったことに する → 開いた まま 入口が 2枚の 束（射的抽選）')
    from assets_dir import adir
    TCA = adir('tc_assets')
    if not (os.path.isdir(TCA) and os.path.exists(os.path.join(TCA, 'tc_sh_bg.webp'))):
        print('※ トレーニングセンターの 絵（ios/tc_assets）が ないので しない')
    else:
        from playwright.sync_api import sync_playwright
        SRVC = build('srv_v283c', test=True, tc_art=True)
        PORT = 8942
        srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', W], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
        try:
            with sync_playwright() as p:
                b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
                ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo')
                ctx.add_init_script(FAKE_N + '\n' + ADDP); ctx.expose_binding('__saveBackup', lambda s_, t: None); ctx.expose_binding('__marker', marker)
                pg = ctx.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)))
                pg.goto(f'http://localhost:{PORT}/srv_v283c/APP/'); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(600)
                pg.locator('#tcFab .fabi').click()
                pg.wait_for_function("() => window.TCApp && document.querySelector('#tcOv.on') && !document.querySelector('#tcOv .tcld')", timeout=120000)
                pg.evaluate("() => TCApp._t.govSet(0, true)"); pg.wait_for_timeout(2500)
                OK = "() => ({ own: TengelWallet.ultra.owned(), ready: !!(window.TCShoot && TCShoot.ready()), open: !!(window.TCShoot && TCShoot.isOpen && TCShoot.isOpen()), ul: !!document.querySelector('#ulOv') })"
                def stage_xy(x, y):
                    r = pg.evaluate("() => { const b = document.querySelector('#tcOv .tcst').getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }")
                    return r[0] + x / 1052 * r[2], r[1] + y / 1657 * r[3]
                def push_live():
                    pg.evaluate("() => { const st = TCApp.state, S = TCCare.S; st.stock = 5; S.stock = S.stockShow = 5; if (!(S.push && S.push.hideT == null)) TCCare.pushShow((S.lastT || 0) - 1); }"); pg.wait_for_timeout(1600)
                push_live()
                c0 = pg.evaluate(OK)
                if SHOT: os.makedirs(SHOT, exist_ok=True); pg.screenshot(path=os.path.join(SHOT, 'v283_tc0.png'))
                check(not c0['own'] and not c0['ready'] and pg.evaluate("() => !!TCApp && typeof TengelWallet.ultra.guide === 'function'"), f'買う 前：射的抽選の 絵は 読まない（{c0}）')
                # 後ろの カードの 見えて いる 所（左上の すき間）・丸い ボタン（🔒）→ ウルトラパックの 案内
                G = pg.evaluate("() => ({ dp: TCCare.PUSHG.dp, dpw: TCCare.PUSHG.dpw, dph: TCCare.PUSHG.dph })")
                pg.mouse.click(*stage_xy(318, 1556)); pg.wait_for_timeout(700)
                g1 = pg.evaluate("() => { const o = document.querySelector('#ulOv'); return o ? { t: o.innerText.replace(/\\s+/g, ' '), z: getComputedStyle(o).zIndex, top: document.elementFromPoint(innerWidth / 2, innerHeight / 2).closest('#ulOv') !== null } : null; }")
                if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v283_tc_guide.png'))
                check(g1 and '射的抽選は、ウルトラパックを買うと遊べるよ' in g1['t'] and g1['top'] and not pg.evaluate('TengelWallet.ultra.owned()') and pg.evaluate("() => localStorage.getItem('tengel.tcpick')") in (None, 'drop'),
                      f'買う 前：左下の 丸い ボタン（🔒）を 押すと ウルトラパックの 案内（トレーニングセンターの 上・入れ替えない）（{g1 and g1["t"][:40]}）')
                pg.locator('#ulOv [data-ul=no]').click(); pg.wait_for_timeout(400)
                bx, by_ = G['dp'][0] - 12 - G['dpw'] / 2 + 30, G['dp'][1] - 30 - G['dph'] / 2 + 10      # 後ろの カードの 左上の 見えて いる 所
                pg.mouse.click(*stage_xy(bx, by_)); pg.wait_for_timeout(700)
                check(pg.locator('#ulOv').count() == 1, '後ろの カード（射的抽選）の 見えて いる 所を 押しても 案内')
                # 案内の「買う」（にせの App Store）→ 閉じる・持って いる・開いた まま 射的抽選の 絵を 読む・トレーニングセンターの お知らせ
                pg.evaluate("window.__iap.buy['jp.tengel.app.ultra1'] = () => ({ ok: true, state: 'ok', tx: { id: '9601', originalId: 'o9601', product: 'jp.tengel.app.ultra1', kind: 'unlock', date: new Date().toISOString(), revoked: false } })")
                pg.locator('#ulOv [data-pt=ulbuy]').click()
                pg.wait_for_function("() => !document.querySelector('#ulOv') && TengelWallet.ultra.owned() && !!(window.TCShoot && TCShoot.ready())", timeout=60000); pg.wait_for_timeout(600)
                tm = pg.evaluate("() => { const m = document.querySelector('#tcOv .tcmsg'); return m ? [m.classList.contains('on'), m.textContent] : null; }")
                c1 = pg.evaluate(OK)
                if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v283_tc1.png'))
                check(c1['own'] and c1['ready'] and not c1['ul'] and tm and tm[0] and 'ウルトラパックを買ったよ' in tm[1], f'案内の「買う」→ 閉じる・持って いる・開いた まま 射的抽選の 絵を 読む・お知らせ（{c1}・{tm}）')
                pg.mouse.click(*stage_xy(318, 1556)); pg.wait_for_timeout(900)
                check(pg.evaluate("() => localStorage.getItem('tengel.tcpick')") == 'shoot' and pg.locator('#ulOv').count() == 0, '買った あとは 丸い ボタン（⇄）で 射的抽選を 前に（入れ替え）')
                if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v283_tc2.png'))
                if not pg.evaluate("() => TCTest.isOpen()"): pg.locator('#tcOv [data-tc="test"]').click(); pg.wait_for_timeout(400)
                nb = pg.evaluate("() => [...document.querySelectorAll('#tct .ttb')].filter(b => b.dataset.a === 'ultra').length")
                check(nb == 1, f'道具箱の ⑤ に「🎁 ウルトラパックを買ったことにする」（{nb}）')
                bt = pg.locator('#tct .ttb[data-a=ultra]'); bt.scroll_into_view_if_needed(); bt.click(); pg.wait_for_timeout(700)
                check('もう買ったことに' in (pg.evaluate("() => { const m = document.querySelector('#tcOv .tcmsg'); return m ? m.textContent : ''; }") or ''), '持って いる ときの 道具箱の ボタンは「もう買ったことになっているよ」')
                if not pg.evaluate("() => TCTest.isOpen()"): pg.locator('#tcOv [data-tc="test"]').click(); pg.wait_for_timeout(400)
                bs = pg.locator('#tct .ttb[data-a=shoot]').first; bs.scroll_into_view_if_needed(); bs.click()
                pg.wait_for_function("() => !!(window.TCShoot && TCShoot.isOpen())", timeout=30000)
                check(pg.evaluate("() => TCShoot.isOpen()"), '道具箱の「くじどおりで開く」で 射的抽選が 開く')
                # 道具箱の「🎁 ウルトラパックを買ったことにする」（持って いない 別の ページ）→ 開いた まま 射的抽選の 絵を 読む
                mk.clear()
                ctx2 = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
                ctx2.add_init_script(FAKE_N + '\n' + ADDP); ctx2.expose_binding('__saveBackup', lambda s_, t: None); ctx2.expose_binding('__marker', marker)
                p2 = ctx2.new_page(); p2.on('pageerror', lambda e: er.append(str(e)))
                p2.goto(f'http://localhost:{PORT}/srv_v283c/APP/'); p2.wait_for_timeout(1500); gate(p2); p2.wait_for_timeout(600)
                p2.locator('#tcFab .fabi').click()
                p2.wait_for_function("() => window.TCApp && document.querySelector('#tcOv.on') && !document.querySelector('#tcOv .tcld')", timeout=120000)
                p2.evaluate("() => TCApp._t.govSet(0, true)"); p2.wait_for_timeout(1500)
                if not p2.evaluate("() => TCTest.isOpen()"): p2.locator('#tcOv [data-tc="test"]').click(); p2.wait_for_timeout(400)
                b2 = p2.locator('#tct .ttb[data-a=ultra]'); b2.scroll_into_view_if_needed(); b2.click()
                p2.wait_for_function("() => !!(window.TCShoot && TCShoot.ready())", timeout=60000); p2.wait_for_timeout(600)
                check(p2.evaluate("() => TengelWallet.ultra.owned() && TCShoot.ready()") and 'ウルトラパックを' in (p2.evaluate("() => document.querySelector('#tcOv .tcmsg').textContent") or ''),
                      '道具箱の「🎁 ウルトラパックを買ったことにする」→ 持って いる・開いた まま 射的抽選の 絵を 読む')
                ctx2.close()
                check(not er, f'エラー なし {er[:2]}')
                b.close()
        finally:
            srv.terminate()

print()
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
sys.exit(1 if fails else 0)
