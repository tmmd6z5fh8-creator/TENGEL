# 第4.280版（2026.12.12-1）の テスト：ウルトラパック（4,400円・アプリ内課金）の 中身
#   まさちゃん 2026/12/12 08:24「…完了したら4400円のウルトラパックとして課金式でアプリに入れて！ 入れる内容は、射的抽選、新弾パック、壁紙。…」
#   ■ cb：新弾パック「五宝の覚醒」（カードバトル）：パックを えらぶ・ウルトラパックで 開けられる・確率（デモと 同じ）・新しい レア度の 光（軽い 作り）・
#        ゴッドパック（入り・ぜんぶ めくる）・トークンの 着せ替え（対戦の 絵・友だちに 送る）・1弾は 前と 同じ
#   python3 test_v280.py            （PARTS=cb で 一部 だけ。SHOTS=<フォルダ> で 画面を 写す）
import json, os, re, shutil, subprocess, sys, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
sys.path.insert(0, os.path.join(W, 'kisekae')); sys.path.insert(0, os.path.join(W, 'kisekae', 'ultra'))
fails = []
PARTS = set((os.environ.get('PARTS') or 'cb').split(','))
SHOT = os.environ.get('SHOTS')


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c:
        fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
ca = rd(os.path.join('cb', 'cb_app.js'))
FAKE_CB = re.search(r'\nFAKE = """(.*?)"""', rd('test_cb.py'), re.S).group(1)


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): break
        try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
        except Exception: pass
        pg.wait_for_timeout(150)


def build(name, port, test=False):
    srv = os.path.join(W, name); shutil.rmtree(srv, ignore_errors=True); os.makedirs(srv)
    subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
    env = dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, TARGET='app')
    if test: env['TENGEL_TEST'] = '1'
    subprocess.run(['python3', 'build_pwa.py', os.path.join(srv, 'APP')], check=True, stdout=subprocess.DEVNULL, env=env)
    pth = os.path.join(srv, 'APP', 'index.html'); h = rd(pth)
    open(pth, 'w', encoding='utf8').write(h.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
    return srv


if 'cb' in PARTS:
    print('■ cb ① 新弾パック「五宝の覚醒」の 作り（cb_app.js）')
    import cb2_assets
    check(cb2_assets.check_js(ca) == '' and len(cb2_assets.IDS) == 55, 'カード 55種（NAMES2）と 絵の 一覧（cb2_assets.IDS）が 同じ')
    blk = ca[ca.index('  const SH2 = {'):ca.index("  // 光の 入れ物を 置く・はずす")]
    check('まさちゃん' not in blk.split('const SH2_CSS = ')[1] and '「' not in blk.split('const SH2_CSS = ')[1], 'css の 文字の 中に 名前・ことばは 入れない')
    check("SE.push('pchun');" in ca and "const SE_FILE = { pchun: 'tc_se_gk_pchun3.m4a' };" in ca, 'ゴッドパックの プチュンは トレーニングセンターの 激馬熱馬と 同じ 音の ファイル')
    net = rd(os.path.join('cb', 'cb_net.js'))
    check("const DZTOK = ['t1', 't3', 't7', 'tm', 'tk'];" in net and 'R.KINDS.concat(DZTOK).forEach' in net, '友だちバトル・通信対戦：トークンの 着せ替えも 送る・受け取る')

    print('■ cb ② カードバトル（App Store版を localhost で アプリ版として 開く）')
    from playwright.sync_api import sync_playwright
    from toys_for_test import open_toys
    import cb_art, cb_sfx
    SRV = build('srv_v280cb', 8931); PORT = 8931; APP = f'http://localhost:{PORT}/APP/'
    for f in cb2_assets.files(): shutil.copy(os.path.join(cb2_assets.CB2, f), os.path.join(SRV, 'APP', f))
    CBA = os.path.join(W, 'ios', 'cb_assets'); CBF = cb_art.files() + cb_sfx.files()
    if all(os.path.isfile(os.path.join(CBA, f)) for f in CBF):
        for f in CBF: shutil.copy(os.path.join(CBA, f), os.path.join(SRV, 'APP', f))
    else:      # 見る ための 絵（うら・コイン・トークン）だけ デモから（テストの フォルダ だけ・アプリには 入れない）
        dm = '/home/claude/work/pack/gohou/site/img'
        for f in ['cb_sb.webp', 'cb_cb.webp', 'cb_coin.webp'] + [f'cb_{z}{k}.webp' for z in ('s', 'c') for k in ('t1', 't3', 't7', 'tm', 'tk')]:
            if os.path.isfile(os.path.join(dm, f)): shutil.copy(os.path.join(dm, f), os.path.join(SRV, 'APP', f))
        print('※ カードバトルの 絵（ios/cb_assets）が ない：五宝の覚醒の 絵と デモの うら・コイン・トークン だけで 見る')
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
    TAB = """() => { const s = document.querySelector('#cbOv .cbdz'), T = e => e.textContent.replace(/\\s+/g, ' ').trim();
      return { sw: [...s.querySelectorAll('.pksw button')].map(b => (b.classList.contains('on') ? '*' : '') + T(b)), box: s.querySelector('.pkbox') ? s.querySelector('.pkbox').className : '',
        art: [...s.querySelectorAll('.pkbox .pkart img')].map(i => i.getAttribute('src')), ask: !!s.querySelector('[data-cb=pkask]'), need: [...s.querySelectorAll('.pkbox .cbneed')].map(T),
        h4: [...s.querySelectorAll('h4')].map(T), h3: [...s.querySelectorAll('h3.pkh3')].map(T), tiles: s.querySelectorAll('.dzt').length,
        hist: [...s.querySelectorAll('.pkhi')].map(h => [...h.querySelectorAll('.cs img')].map(i => i.getAttribute('src').replace('cb_fc_', '').replace('_s.webp', '') + (i.className ? ':' + i.className : '')).join(',') + '|' + T(h.querySelector('.rr'))) }; }"""
    PK = """() => { const s = document.querySelector('#cbOv .cbpk'), p = CBApp._t.pk;
      return { scr: CBApp._t.screen, st: p && p.st, ready: p && p.ready, god: p && p.god, msg: s.querySelector('.pkmsg').textContent, hd: s.querySelector('.pkhd b').textContent,
        cls: [...s.querySelectorAll('.pkc')].map(c => c.className), ft: [...s.querySelectorAll('.pkft button')].map(b => b.textContent + (b.disabled ? '(x)' : '')), god2: s.classList.contains('god'),
        art: [...s.querySelectorAll('.pkart.big img')].map(i => i.getAttribute('src')), fl: s.querySelector('.pkfl') ? s.querySelector('.pkfl').className : null }; }"""
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
            ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
            ctx.add_init_script(FAKE_CB); pg = ctx.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)))
            pg.goto(APP); pg.wait_for_timeout(1500); gate(pg)
            open_toys(pg, ('cb',)); pg.locator('#cbFab .fabi').click()
            pg.wait_for_function("() => !!window.CBApp && !!document.querySelector('#cbOv.on')", timeout=30000)
            pg.evaluate("() => { CBApp._t.speed(0.03); CBApp._guard = 0; CBApp._limit = 0; const T = CBApp._t; T.state.coin = 1000; T.state.faces = []; T.state.face = {}; T.state.pkh = []; T.state.packs = 0; T.state.pk2 = 0; T.state.pks = 1; T.save(); }")
            own = pg.evaluate("() => !!(window.TengelWallet && TengelWallet.ultra && TengelWallet.ultra.owned())")
            check(own is False, 'はじめは ウルトラパックを 持って いない')

            # 1弾は 前と 同じ
            m1 = pg.evaluate("""() => { const T = CBApp._t, P = CBApp.PACK; return { lot: P.lot, cost: P.cost, size: P.size, n1: CBApp.FACES.filter(f => f.set === 1).length, n2: CBApp.FACES.filter(f => f.set === 2).length,
              pool: ['n', 'r', 'gr', 'sr', 'gsr'].map(g => T.pkPool(g).length), pool2: ['n', 'r', 'gr', 'sr', 'gsr', 'se', 'use', 'xus', 'god'].map(g => T.pkPool(g, 2).length),
              edge: [0, 67, 68, 87, 88, 92, 93, 98, 99].map(k => T.pkGroup(k)), pct: [T.pct(0.25), T.pct(0.07), T.pct(0.68)] }; }""")
            check(m1['lot'] == 100 and m1['cost'] == 112 and m1['size'] == 5 and m1['edge'] == ['n', 'n', 'r', 'r', 'gr', 'gr', 'sr', 'sr', 'gsr'] and m1['pct'] == ['25%', '7%', '68%']
                  and m1['n2'] == 55 and m1['pool2'] == [18, 14, 4, 2, 2, 2, 4, 4, 5] and sum(m1['pool']) == m1['n1'],
                  f'1弾（カードパック）は 前と 同じ くじ（0〜99）・1弾の カードだけ／五宝の覚醒は 55種（ノーマル 18・レア 14＋4・超レア 2＋2・SEC 2・USEC 4・超USEC 4・ゴッド 5）（{m1}）')

            # 五宝の覚醒の くじ
            m2 = pg.evaluate("""() => { const T = CBApp._t, S = T.PACKS[2], P = S.P, R = P.ranges, c = {}; R.forEach(t => { c[t[0]] = t[2] - t[1] + 1; });
              const edge = R.map(t => [T.pkGroup(t[1], 2), T.pkGroup(t[2], 2)].join('')).join(',');
              return { lot: P.lot, god: P.god, cost: P.cost, c: c, last: R[R.length - 1][2], edge: edge,
                pct: ['n', 'r', 'gr', 'sr', 'gsr', 'se', 'use', 'xus', 'god'].map(g => T.pct(T.pkP(g, 2), 2)) }; }""")
            L = 7 * 11 * 17 * 200 * 1999 * 2857
            exp = {'r': L // 7, 'gr': L // 11, 'sr': L // 17, 'gsr': L // 100, 'se': L // 200, 'use': L // 1999, 'xus': L // 19999}
            exp['n'] = L - sum(exp.values())
            check(m2['lot'] == L == 1495177237400 and m2['god'] == 999 and m2['cost'] == 112 and m2['c'] == exp and m2['last'] == L - 1
                  and m2['edge'] == 'nn,rr,grgr,srsr,gsrgsr,sese,useuse,xusxus',
                  f'五宝の覚醒の くじ：0〜1,495,177,237,399 を ひとしく 1つ・レア 7・神様馬／幻の馬の レア 11・超レア 17・神様馬／幻の馬の 超レア 100・SEC 200・USEC 1,999・超USEC 19,999 パックに 1枚（デモと 同じ）')
            print('     確率：', m2['pct'])
            check(m2['pct'] == ['69.19%', '14.29%', '9.09%', '5.88%', '1%', '0.5%', '0.05%', '0.005%', '0.1%'],
                  f'確率の 書き方：小さい 確率も 0 に ならない（超USEC 0.005%・ゴッドパック 0.1%）（{m2["pct"]}）')
            # 53ビットの 乱数で 本物の くじ（20万回）：グループの 出かた
            dd = pg.evaluate("""() => { const T = CBApp._t; CBApp._randInt = null; const c = {}, R = 200000; let bad = 0;
              for (let i = 0; i < R; i++) { const d = T.pkDraw(2); c[d.g] = (c[d.g] || 0) + 1; if (d.cards.length !== 5) bad++; }
              const big = []; for (let i = 0; i < 2000; i++) big.push(T.randInt(1495177237400)); return { c: c, bad: bad, max: Math.max(...big), min: Math.min(...big), int: big.every(x => x === Math.floor(x)), hi: big.filter(x => x > 4294967296).length }; }""")
            c = dd['c']; R = 200000; ng = R - c.get('god', 0)
            ok = abs(c.get('god', 0) - R / 999) < 5 * (R / 999) ** 0.5 and abs(c.get('r', 0) - ng / 7) < 5 * (ng / 7) ** 0.5 and abs(c.get('gsr', 0) - ng / 100) < 5 * (ng / 100) ** 0.5 and abs(c.get('se', 0) - ng / 200) < 5 * (ng / 200) ** 0.5
            check(ok and dd['bad'] == 0 and dd['int'] and dd['hi'] > 1900 and dd['max'] < 1495177237400 and dd['min'] >= 0,
                  f'20万パック：ゴッドパック {c.get("god", 0)}（999に1回 ≈ 200）・レア {c.get("r", 0)}・神様馬／幻の馬の超レア {c.get("gsr", 0)}・SEC {c.get("se", 0)}・USEC {c.get("use", 0)}・超USEC {c.get("xus", 0)}／'
                  f'番号は 2^32 を こえても ひとしく（{dd["hi"]}/2000 が 2^32 より 大きい）')

            # 持って いない：五宝の覚醒は 中身と 確率 だけ
            pg.evaluate("() => CBApp._t.dz('p')"); pg.wait_for_timeout(150)
            t1 = pg.evaluate(TAB)
            check(t1['sw'] == ['*カードパックいつものパック', '五宝の覚醒新弾・ウルトラパック'] and t1['ask'] and t1['art'] == ['cb_pack.webp'] and len(t1['h4']) == 5,
                  f'カードパックの タブ：上で パックを えらぶ（はじめは 1弾）・1弾は 前と 同じ（{t1["sw"]}・{t1["h4"][:2]}）')
            pg.locator('#cbOv .pksw [data-s="2"]').click(); pg.wait_for_timeout(150)
            t2 = pg.evaluate(TAB)
            check(t2['sw'][1].startswith('*五宝の覚醒') and 'lk' in t2['box'] and not t2['ask'] and t2['art'] == ['cb_pack2.webp']
                  and t2['need'] == ['ウルトラパックを持っていると開けられるよ（パックをタップすると、ウルトラパックの画面が出るよ）'] and len(t2['h4']) == 9
                  and t2['h3'][0] == 'このパックで出るカード55種・持っている 0／55' and pg.evaluate('() => CBApp._t.state.pks') == 2,
                  f'ウルトラパックを 持って いない：五宝の覚醒は 開けられない（中身 55種・9グループと 確率は 見られる）（{t2["need"]}・{t2["h4"][-1]}）')
            if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v280_cb_tab_lock.png'))
            pg.locator('#cbOv .cbdz [data-cb=pkodds]').click(); pg.wait_for_timeout(150)
            od = pg.evaluate("() => { const m = document.querySelector('#cbOv .cbmod'); return { h: m.querySelector('h3').textContent, cap: m.querySelector('caption').textContent, rows: [...m.querySelectorAll('tr')].map(r => r.textContent), p: [...m.querySelectorAll('p')].map(x => x.textContent) }; }")
            check(od['h'] == '出る確率五宝の覚醒' and od['cap'] == 'くじの1枚（0〜1,495,177,237,399の番号を等しく1つ）' and len(od['rows']) == 8
                  and od['p'][0] == 'ゴッドパック：999パックに1回（0.1%）＝ 5枚ぜんぶトークンの着せ替え（5種）' and od['rows'][-1] == '超ウルトラシークレットレア？0.005%1種 ？'
                  and od['rows'][0].startswith('ノーマル18種・番号 0〜') and od['rows'][0].endswith('69.19%1種 3.84%'),
                  f'出る確率の 窓：ゴッドパック・くじの 番号・グループの 確率と 1種の 確率（デモと 同じ）（{od["rows"][-1]}）')
            if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v280_cb_odds.png'))
            pg.locator('#cbOv .cbmod [data-cb=dzback]').click(); pg.wait_for_timeout(100)
            pg.evaluate("() => CBApp._t.dz('f')"); pg.wait_for_timeout(150)
            f0 = pg.evaluate("() => [...document.querySelectorAll('#cbOv .cbdz .dzt img')].map(i => i.getAttribute('src')).filter(s => /cb_fc_(c|f|x|se|u|z|gt)/.test(s)).length")
            check(f0 == 0, '持って いない ときは「表」の タブに 五宝の覚醒の カードは 出ない')

            # ウルトラパックを 買った ことに する → 開けられる（開いて いる 画面も かきかわる）
            pg.evaluate("() => CBApp._t.dz('p')"); pg.wait_for_timeout(100)
            pg.evaluate("() => { TengelWallet.ultra.owned = () => true; document.dispatchEvent(new CustomEvent('tengel:ultra', { detail: { phase: 'owned', owned: true } })); }"); pg.wait_for_timeout(150)
            t3 = pg.evaluate(TAB)
            check(t3['ask'] and 'lk' not in t3['box'] and t3['need'] == [], f'ウルトラパックを 持って いる：五宝の覚醒を 開けられる（買った とき 開いて いる 画面も かきかわる）')
            if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v280_cb_tab.png'))

            # ゴッドパック（くじ：999 → 0）
            pg.evaluate("() => { window.__q = [0]; CBApp._randInt = n => (n === 1679616 ? 4242 : window.__q.shift()); }")
            pg.locator('#cbOv .cbdz [data-cb=pkask]').click(); pg.wait_for_timeout(120)
            ak = pg.evaluate("() => [document.querySelector('#cbOv .cbmod p').textContent, document.querySelector('#cbOv .cbmod .pkart').className, document.querySelector('#cbOv .cbmod .pkart img').getAttribute('src')]")
            check(ak == ['新弾パック「五宝の覚醒」（5枚）を1つ開けるよ', 'pkart p2 sm', 'cb_pack2.webp'], f'開ける？の 窓（{ak}）')
            pg.locator('#cbOv .cbmod [data-cb=pkgo]').click(); pg.wait_for_timeout(150)
            g0 = pg.evaluate(PK); s0 = pg.evaluate("() => { const s = CBApp._t.state, h = s.pkh[s.pkh.length - 1]; return [s.coin, s.packs, s.pk2, h.s, h.g, h.k, h.cards.join(','), s.faces.join(',')]; }")
            check(g0['st'] == 'pack' and g0['god'] and g0['hd'] == '五宝の覚醒' and g0['art'] == ['cb_pack2.webp', 'cb_pack2.webp'] and all(' g-god r-god' in x for x in g0['cls'])
                  and s0 == [888, 1, 1, 2, 'god', -1, 'gt1,gt3,gt7,gtm,gtk', 'gt1,gt3,gt7,gtm,gtk'],
                  f'ゴッドパック：コイン 112枚・5枚 ぜんぶ トークンの 着せ替え・記録（五宝の覚醒・god）（{s0}）')
            pg.evaluate("() => { window.__gd = []; const g = document.querySelector('#cbOv .cbgd'); new MutationObserver(() => window.__gd.push(g.className)).observe(g, { attributes: true, attributeFilter: ['class'] }); }")
            pg.locator('#cbOv .cbpk [data-cb=pkrip]').first.click()
            pg.wait_for_function("() => CBApp._t.pk.st === 'out' && CBApp._t.pk.ready", timeout=20000)
            g1 = pg.evaluate(PK); gd = pg.evaluate("() => [window.__gd, document.querySelector('#cbOv .cbgd .lg img').getAttribute('src'), document.querySelector('#cbOv .cbgd').className]")
            check(gd[0][:3] == ['cbgd on', 'cbgd on logo', 'cbgd on logo fade'] and gd[0][-1] == 'cbgd' and gd[1] == 'cb_god_logo.webp' and g1['god2']
                  and g1['ft'] == ['ぜんぶめくる'] and g1['msg'].startswith('ゴッドパック！！ 5枚ぜんぶトークンの着せ替え！'),
                  f'ゴッドパックの 入り：真っ暗（プチュン）→ GOD PACK の ロゴ → 消える → 5枚 光った まま（{gd[0]}・{g1["ft"]}）')
            pg.locator('#cbOv .cbpk .pkc[data-i="2"]').click(); pg.wait_for_timeout(200)
            g2 = pg.evaluate("() => CBApp._t.pk.up.join(',')")
            pg.locator('#cbOv .cbpk [data-cb=pkall]').click()
            pg.wait_for_function("() => CBApp._t.pk.st === 'done'", timeout=20000); pg.wait_for_timeout(100)
            g3 = pg.evaluate(PK)
            check(g2 == 'false,false,true,false,false' and g3['msg'] == '👑 ゴッドパック！ トークンの着せ替え 5種！\nNEW 5枚！（持っているカード 5／55）' and pg.evaluate("() => CBApp._t.state.pkh[0].v") is True,
                  f'1枚ずつ めくる・「ぜんぶめくる」→ おわり（{g3["msg"]!r}）')
            shg = pg.evaluate("() => [...document.querySelectorAll('#cbOv .cbpk .pkc .in > .cbsh')].map(s => s.className + ':' + s.querySelectorAll('b').length + ':' + s.querySelectorAll('u').length)")
            check(shg == ['cbsh s-god:1:0'] * 5, f'ゴッドパックの カードの 光（太い 金の ふち）（{shg}）')
            if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v280_cb_god_done.png'))
            pg.locator('#cbOv .cbpk [data-cb=pkx]').click(); pg.wait_for_timeout(150)

            # 超ウルトラシークレットレア（くじの 番号を 決める）・シークレットレア・ウルトラシークレットレア
            def open_forced(g, pick=0):
                k = pg.evaluate(f"() => CBApp._t.PACKS[2].P.ranges.find(t => t[0] === '{g}')[1]")
                pg.evaluate(f"() => {{ window.__q = [5, 0, 1, 2, 3, {k}, {pick}]; CBApp._randInt = n => (n === 1679616 ? 4243 + window.__q.length : window.__q.shift()); CBApp._t.dz('p'); }}"); pg.wait_for_timeout(100)
                pg.locator('#cbOv .cbdz [data-cb=pkask]').click(); pg.wait_for_timeout(100)
                pg.locator('#cbOv .cbmod [data-cb=pkgo]').click(); pg.wait_for_timeout(100)
                pg.locator('#cbOv .cbpk [data-cb=pkrip]').first.click()
                pg.wait_for_function("() => CBApp._t.pk.st === 'out' && CBApp._t.pk.ready", timeout=20000)
                pg.evaluate("() => { window.__fl = []; const f = document.querySelector('#cbOv .pkfl'); new MutationObserver(() => window.__fl.push(f.className)).observe(f, { attributes: true }); }")
                pg.locator('#cbOv .cbpk [data-cb=pklast]').click()
                pg.wait_for_function("() => CBApp._t.pk.st === 'done'", timeout=20000); pg.wait_for_timeout(120)
                return pg.evaluate(PK), pg.evaluate("() => window.__fl"), pg.evaluate("() => { const h = CBApp._t.state.pkh[CBApp._t.state.pkh.length - 1]; return [h.g, h.cards.join(',')]; }")
            for g, exp_id, emo in (('xus', 'zm1', '🌈'), ('se', 'se2', '💎'), ('use', 'u2', '👑')):
                v, fl, h = open_forced(g)
                check(h == [g, f'c1,c2,c3,c4,{exp_id}'] and 'pkfl ' + g in fl and v['msg'].startswith(emo) and f' g-{g} r-{g}' in v['cls'][4] and ' rv' in v['cls'][4],
                      f'{g}：くじの 1枚 → 画面 ぜんぶの 光（.pkfl.{g}）・{v["msg"].splitlines()[0]}')
                if g == 'xus':
                    sx = pg.evaluate("""() => { const s = document.querySelector('#cbOv .cbpk .pkc[data-i="4"] .in > .cbsh'), cs = (e, p) => getComputedStyle(e, p), bs = s.querySelectorAll('b'), us = s.querySelectorAll('u');
                      const an = e => { const a = e.getAnimations ? e.getAnimations({ subtree: true }) : []; return a.map(x => x.animationName + '@' + x.effect.getTiming().duration).sort(); };
                      return { cls: s.className, b: [...bs].map(x => x.className), u: us.length, be: cs(s, '::before').animationName, af: cs(s, '::after').animationName, rd: cs(bs[0], '::before').animationDuration, ri: cs(bs[1], '::before').animationDuration,
                        u1: cs(us[0]).animationName + '@' + cs(us[0]).animationDuration, u2: cs(us[1]).animationName, an: an(s) }; }""")
                    print('     ', sx)
                    check(sx['cls'] == 'cbsh s-xus' and sx['b'] == ['', 'i'] and sx['u'] == 2 and sx['be'] == 'cbshb-xus0' and sx['af'] == 'cbshp-xus' and sx['rd'] == '2.8s' and sx['ri'] == '3.36s'
                          and sx['u1'] == 'cbshb-xus1@3.6s' and sx['u2'] == 'cbshb-xus2',
                          '超ウルトラシークレットレアの 光：虹の すじ 3本・光沢・白と 虹の ふち（2.8秒）＋ 内がわの 細い 金の ふち（3.36秒）')
                    if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v280_cb_xus.png'))
                pg.locator('#cbOv .cbpk [data-cb=pkx]').click(); pg.wait_for_timeout(120)
            KEYS = """() => { const out = {}; for (const sh of document.styleSheets) { let rs; try { rs = sh.cssRules; } catch (e) { continue; }
              for (const r of rs) if (r.type === CSSRule.KEYFRAMES_RULE && /^cbsh/.test(r.name)) { const ps = new Set(); for (const k of r.cssRules) for (let i = 0; i < k.style.length; i++) ps.add(k.style[i]); out[r.name] = [...ps].sort(); } }
              return out; }"""
            ks = pg.evaluate(KEYS)
            check(all(set(v) <= {'transform', 'opacity'} for v in ks.values()) and {'cbshb-se0', 'cbshb-use1', 'cbshb-xus2', 'cbshp-god'} <= set(ks),
                  f'新しい レア度の 光も 位置（transform）と こさ（opacity）だけ（GPU が 動かす）（{len(ks)}こ）')

            # 表の タブ：五宝の覚醒の カード・トークンの 着せ替え
            pg.evaluate("() => CBApp._t.dz('f')"); pg.wait_for_timeout(150)
            ft = pg.evaluate("() => { const s = document.querySelector('#cbOv .cbdz'); return { h4: [...s.querySelectorAll('h4')].map(e => e.textContent), n2: [...s.querySelectorAll('.dzt img')].filter(i => /cb_fc_(c|f|x|se|u|z|gt)/.test(i.getAttribute('src'))).length, sec: [...s.querySelectorAll('.dzt.sec')].map(t => t.dataset.id).sort() }; }")
            # 第4.284版：超ウルトラシークレットレア・ゴッドパックの カードは 当てるまで ？（絵なし）→ 絵 ＋ ？ で 55
            check(ft['h4'][-5:] == ['1トークン持っている 1／1', '3トークン持っている 1／1', '7トークン持っている 1／1', '幻の馬トークン持っている 1／1', '神様馬トークン持っている 1／1']
                  and ft['n2'] + len(ft['sec']) == 55 and all(i in ('zm1', 'zm2', 'zk1', 'zk2', 'gt1', 'gt3', 'gt7', 'gtm', 'gtk') for i in ft['sec']),
                  f'「表」の タブ：五宝の覚醒の カードも 出る（持って いない 超USEC・ゴッドパックは ？：{ft["sec"]}）・いちばん 下に トークンの 着せ替え（{ft["h4"][-5:]}）')
            pg.locator('#cbOv .cbdz .dzt[data-id="gt1"]').click(); pg.wait_for_timeout(120)
            mt = pg.evaluate("() => document.querySelector('#cbOv .cbmod h3').textContent")
            pg.locator('#cbOv .cbmod [data-cb=dzuse]').click(); pg.wait_for_timeout(150)
            tk = pg.evaluate("() => [CBApp._t.state.face.t1, CBApp._t.pic('t1'), CBApp._t.pic('t1', true), CBApp._t.pic('t3')]")
            check(mt == '双炎のルビー1トークンの絵・ゴッドパック' and tk == ['gt1', 'cb_fc_gt1_s.webp', 'cb_fc_gt1_c.webp', 'cb_st3.webp'],
                  f'トークンの 着せ替えを 使う → 決戦宝石の トークンの 絵が かわる（ほかの トークンは いつもの）（{tk}）')
            if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v280_cb_face_tab.png'))
            sv = pg.evaluate("() => { CBApp._t.load(); return [CBApp._t.state.face.t1, CBApp._t.state.pks, CBApp._t.state.pk2, CBApp._t.state.packs]; }")
            check(sv == ['gt1', 2, 4, 4], f'保存して 読み直しても 同じ（トークン・えらんだ パック・開けた 五宝の覚醒の 数）（{sv}）')
            # 返金（持って いない）：開けられない・持って いる カードは 使える
            pg.evaluate("() => { TengelWallet.ultra.owned = () => false; CBApp._t.dz('p'); }"); pg.wait_for_timeout(120)
            t4 = pg.evaluate(TAB)
            check(not t4['ask'] and 'lk' in t4['box'] and len(t4['hist']) == 4 and t4['hist'][-1] == 'gt1:r-god,gt3:r-god,gt7:r-god,gtm:r-god,gtk:r-god|GOD',
                  f'ウルトラパックが なくなった（返金）：五宝の覚醒は 開けられない・記録は 見られる（{t4["hist"][-1]}）')
            pg.evaluate("() => CBApp._t.dz('f')"); pg.wait_for_timeout(100)
            f2 = pg.evaluate("() => [...document.querySelectorAll('#cbOv .cbdz .dzt img')].filter(i => /cb_fc_(c|f|x|se|u|z|gt)/.test(i.getAttribute('src'))).length")
            check(f2 == 12, f'「表」の タブには 持って いる 五宝の覚醒の カード だけ（{f2}）')
            # 2弾の 記録は 1弾の タブに 出ない
            pg.evaluate("() => { CBApp._t.state.pks = 1; CBApp._t.dz('p'); }"); pg.wait_for_timeout(100)
            t5 = pg.evaluate(TAB)
            check(t5['hist'] == [] and t5['ask'], f'1弾の タブには 1弾の 記録 だけ（{t5["hist"]}）')
            # バトルコイン増幅チケット（対戦の 前に 選ぶ・勝った ときに 1枚 使う）
            print('■ cb ③ バトルコイン増幅チケット・7が 4枚 以上の ときの 効果を 選ぶ')
            pg.evaluate("() => { localStorage.setItem('tengel.ctix', JSON.stringify({ v: 1, x5: 1, x2: 0, got: [] })); CBApp._think = () => 1e9; CBApp._opt = { hands: [['1', '2', '3', '4', '5'], ['2', '3', '4', '6', '6']], turns: 3, full: true }; CBApp._t.menu(); }")
            pg.wait_for_timeout(200)
            pg.locator('#cbOv .cbmenu [data-cb=cpu]').click(); pg.wait_for_timeout(250)
            ct = pg.evaluate("() => { const m = document.querySelector('#cbOv .cbmod.cbct'); return m ? { h: m.querySelector('h3').textContent, b: [...m.querySelectorAll('[data-cb=ctgo]')].map(x => x.dataset.x + ':' + x.textContent + (x.disabled ? '(x)' : '')), img: m.querySelector('.ctpic img').getAttribute('src') } : null; }")
            check(ct and ct['b'] == ['5:×5を使う残り1枚', '2:×2を使う残り0枚(x)', '0:使わないで対戦'] and ct['img'] == 'tk_coin.webp',
                  f'コンピュータと 対戦：チケットを 持って いれば 対戦の 前に 選ぶ（×5・×2・使わない）（{ct and ct["b"]}）')
            if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v280_cb_ct.png'))
            pg.locator('#cbOv .cbmod [data-cb=ctgo][data-x="5"]').click()
            pg.wait_for_function("() => CBApp._t.screen === 'game' && CBApp._t.match", timeout=20000); pg.wait_for_timeout(300)
            m5 = pg.evaluate("() => [CBApp._t.match.mult, TengelCTix.all()]")
            r5 = pg.evaluate("async () => { const T = CBApp._t, c0 = T.state.coin, r = await T.settle('win'); return { mult: r.mult, boost: r.boost, coin: r.coin, cb: r.cb, d: T.state.coin - c0, ms: r.msc, left: TengelCTix.all() }; }")
            check(m5 == [5, {'x5': 0, 'x2': 0}] and r5['mult'] == 5 and r5['boost'] == (r5['coin'] + r5['cb']) * 4 and r5['d'] == (r5['coin'] + r5['cb']) * 5 + r5['ms'] and r5['left'] == {'x5': 0, 'x2': 0},
                  f'×5 を 選ぶ → その とき 1枚 へる（第4.291版）・勝つ → その 対戦の バトルコインが 5倍（ミッションは そのまま）（{m5}・{r5}）')
            pg.evaluate("() => { CBApp._t.menu(); localStorage.setItem('tengel.ctix', JSON.stringify({ v: 1, x5: 0, x2: 1, got: [] })); }"); pg.wait_for_timeout(200)
            pg.locator('#cbOv .cbmenu [data-cb=cpu]').click(); pg.wait_for_timeout(250)
            pg.locator('#cbOv .cbmod [data-cb=ctgo][data-x="2"]').click()
            pg.wait_for_function("() => CBApp._t.screen === 'game' && CBApp._t.match", timeout=20000); pg.wait_for_timeout(300)
            r2 = pg.evaluate("async () => { const r = await CBApp._t.settle('lose'); return { mult: r.mult, used: r.ctUsed, left: TengelCTix.all() }; }")
            check(r2 == {'mult': 0, 'used': 2, 'left': {'x5': 0, 'x2': 0}}, f'第4.291版：負けた ときは 増幅なし・チケットは 使った まま（もどらない）（{r2}）')
            pg.evaluate("() => { CBApp._t.menu(); localStorage.setItem('tengel.ctix', JSON.stringify({ v: 1, x5: 0, x2: 0, got: [] })); }"); pg.wait_for_timeout(200)
            pg.locator('#cbOv .cbmenu [data-cb=cpu]').click(); pg.wait_for_timeout(250)
            n0 = pg.evaluate("() => [CBApp._t.screen, !!document.querySelector('#cbOv .cbmod.cbct.on')]")
            check(n0[0] == 'game' and not n0[1], f'チケットが ない ときは 聞かずに すぐ 対戦（{n0}）')
            # 7 が 4枚 以上：逆転と 3枚交換の どちらかを 選ぶ
            pg.evaluate("() => { CBApp._t.menu(); CBApp._opt = { hands: [['7', '7', '7', '7', '1'], ['2', '3', '4', '5', '1']], turns: 3, full: true }; }"); pg.wait_for_timeout(200)      # 相手に 6 が ない（6 の 効果で 止まらない）
            pg.locator('#cbOv .cbmenu [data-cb=cpu]').click()
            pg.wait_for_function("() => CBApp._t.screen === 'game' && CBApp._t.idle", timeout=30000); pg.wait_for_timeout(500)
            a7 = pg.evaluate("() => { const m = document.querySelector('#cbOv .cbmod.cbask'); return m ? { q: m.querySelector('.askq b') ? m.querySelector('.askq b').textContent : m.textContent.slice(0, 80), b: [...m.querySelectorAll('[data-cb]')].map(x => x.dataset.cb) } : null; }")
            print('     ', a7)
            check(a7 and a7['q'] == 'どちらの効果を使う？' and 'x7yes' in a7['b'] and 'p7yes' in a7['b'] and 'x7bno' in a7['b'],
                  f'手札に 7 が 4枚：「どちらの効果を使う？」①逆転・②3枚交換・使わない（{a7}）')
            if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v280_cb_7.png'))
            if a7:
                pg.locator('#cbOv .cbmod.cbask [data-cb=askpeek]').click(); pg.wait_for_timeout(150)
                low = pg.evaluate("() => [document.querySelector('#cbOv .cbmsg').textContent, [...document.querySelectorAll('#cbOv .cbact .cbb')].map(b => b.dataset.cb + ':' + b.textContent)]")
                check(low[1] == ['x7bno:使わない', 'x7yes:①逆転', 'p7yes:②3枚交換'] and low[0].endswith('7が4枚！セットの前なら逆転か3枚交換を使えるよ'),
                      f'「手札とボードを見る」→ 下の 行も 3つ（使わない・①逆転・②3枚交換）（{low}）')
                pg.locator('#cbOv .cbact [data-cb=p7yes]').click()
                pg.wait_for_function("() => CBApp._t.idle && !CBApp._t.view.can.x7", timeout=20000); pg.wait_for_timeout(300)
                v7 = pg.evaluate("() => { const v = CBApp._t.view; return { x7r: v.can.x7r, x7: v.can.x7, n7: v.my.hand.filter(c => c.k === '7').length, n: v.my.hand.length, ask: !!document.querySelector('#cbOv .cbmod.cbask.on') }; }")
                check(v7['x7r'] is False and v7['x7'] is False and v7['n'] == 5 and not v7['ask'], f'②3枚交換を 選ぶ → この ターンは ①逆転も もう 使えない（どちらか 1つ）（{v7}）')
            pg.evaluate("() => CBApp._t.menu()")
            check(not er, f'ページの エラー なし（{er[:3]}）')
            b.close()
    finally:
        srv.terminate()


if 'pt' in PARTS:
    print('■ pt ウルトラパックの 台帳（points.js：node）')
    js = r"""
const P = require('./points.js'); const D = s => new Date(s + 'T12:00:00+09:00').toISOString(), T0 = D('2026-12-12');
const tx = (id, product, date) => ({ id, originalId: 'o' + id, product, date: D(date) });
const Pd = P.PRODUCTS['jp.tengel.app.ultra1'], out = {};
out.prod = [Pd.kind, Pd.what, Pd.yen, Pd.points, Pd.name, P.PACKS.indexOf('jp.tengel.app.ultra1'), P.SUBS.indexOf('jp.tengel.app.ultra1')];
out.ultra = [P.ULTRA.product, P.ULTRA.points, P.ULTRA.wallTickets, JSON.stringify(P.ULTRA.ct), P.ULTRA.walls.map(w => w[0] + ':' + w[2]).join(',')];
let ev = [P.giftEvent(T0, 5000)]; out.own0 = P.ultraOwned(ev);
const u = P.txEvent(ev, tx('950', 'jp.tengel.app.ultra1', '2026-12-12')); ev.push(u);
const b = P.ultraBonusEvent(ev, tx('950', 'jp.tengel.app.ultra1', '2026-12-12'), T0); ev.push(b);
out.buy = [u.id, u.kind, u.what, u.amount, b.id, b.kind, b.bucket, b.amount, b.tx, P.ultraOwned(ev), P.balance(ev, T0).total, P.balance(ev, T0).paid_pack];
out.again = [P.txEvent(ev, tx('950', 'jp.tengel.app.ultra1', '2026-12-12')), P.ultraBonusEvent(ev, tx('950', 'jp.tengel.app.ultra1', '2026-12-12'), T0)];
const rf = P.refundEvent(ev, { id: '950', revokedAt: D('2026-12-13') }); ev.push(rf);
out.refund = [rf.id, rf.amount, P.ultraOwned(ev), P.balance(ev, D('2026-12-13')).total];
const ev2 = [P.giftEvent(T0, 5000), P.txEvent([], tx('951', 'jp.tengel.app.wallpack1', '2026-12-12')), P.txEvent([], tx('952', 'jp.tengel.app.bundle1', '2026-12-12'))];
out.other = [P.ultraOwned(ev2), P.packOwned(ev2), P.boardOwned(ev2)];
console.log(JSON.stringify(out));
"""
    r = subprocess.run(['node', '-e', js], capture_output=True, text=True, cwd=W)
    o = json.loads(r.stdout or '{}') if r.returncode == 0 else {}
    if r.returncode: print(r.stderr[-800:])
    check(o.get('prod') == ['unlock', 'ultra', 4400, 0, 'ウルトラパック', -1, -1], f'商品：jp.tengel.app.ultra1（買い切り・4,400円・what＝ultra・ポイントの パック・サブスクの 一覧には 入らない）（{o.get("prod")}）')
    check(o.get('ultra') == ['jp.tengel.app.ultra1', 10000, 1, '[[5,1],[2,3]]', 'gear:32000,farm:32000,eclipse:32000,tcb:22000,moon:42000,dawn:42000'],
          f'中身：特典 10,000P・壁紙チケット 1枚・バトルコイン増幅チケット ×5 1枚・×2 3枚／壁紙 6種類（歯車時計・牧場・日蝕の王座 32,000P・テンゲルカードバトル 22,000P・月影の星海・暁の天宮 42,000P：第4.321版で ぜんぶ ＋7,000P）（{o.get("ultra")}）')
    check(o.get('own0') is False and o.get('buy') == ['tx-950', 'unlock', 'ultra', 0, 'tx-950-bonus', 'purchase', 'paid_pack', 10000, '950', True, 15000, 10000],
          f'買う：tx-950（unlock・ultra・0P）＋ 特典 tx-950-bonus（買った ポイント 10,000P）（{o.get("buy")}）')
    check(o.get('again') == [None, None], '同じ 取引は 2回 足さない（特典も 1回）')
    check(o.get('refund') == ['refund-950', -10000, False, 5000], f'返金：使えなく なる・特典の 10,000P も 引く（{o.get("refund")}）')
    check(o.get('other') == [False, True, True], '壁紙パック・お得パックを 持って いても ウルトラパックは 持って いない 扱い')

if 'ultra' in PARTS:
    print('■ ultra ① 買う → 特典・着せ替えの 6種類（カギ → ポイント・チケットで 解放）・動く 壁紙・返金')
    from playwright.sync_api import sync_playwright
    import ultra as UL
    SRVU = build('srv_v280u', 8933); PORTU = 8933; APPU = f'http://localhost:{PORTU}/APP/'
    for f in UL.files(): shutil.copy(os.path.join(UL.ASSETS, f), os.path.join(SRVU, 'APP', f))
    FAKE_N = re.search(r'\nFAKE = """(.*?)"""', rd('test_native.py'), re.S).group(1)
    ADDP = "window.__iap.products.push({ id: 'jp.tengel.app.ultra1', title: 'ウルトラパック', price: '¥4,400', kind: 'unlock' });"
    srvu = subprocess.Popen(['python3', '-m', 'http.server', str(PORTU), '--directory', SRVU], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
    mk = {}

    def marker(source, q):
        op, key = q.get('op'), q.get('key')
        if op == 'set': mk[key] = q.get('value', '1'); return {'ok': True}
        if op == 'del': mk.pop(key, None); return {'ok': True}
        v = mk.get(key); return {'ok': True, 'has': v is not None, 'value': v}
    ULI = """() => { const c = document.querySelector('#setKisekae'); if (!c) return null; const box = c.querySelector('.ksul'), U = TengelKisekae.ultra();
      const tiles = U.ids.map(id => c.querySelector(`.kst[data-ks="${id}"]`)).filter(Boolean);
      return { box: box ? box.innerText.replace(/\\s+/g, ' ').trim() : '', buy: !!c.querySelector('.ksul [data-ksact=ulbuy]'), owned: U.owned, n: U.n, ids: U.ids, tiles: tiles.length,
        locks: tiles.map(t => t.querySelector('.kslock') ? t.querySelector('.kslock').innerText : ''), total: TengelWallet.total(), tk: TCInfo.tickets(),
        ct: window.TengelCTix ? JSON.stringify(TengelCTix.all()) : null }; }"""
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
            ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
            ctx.add_init_script(FAKE_N + '\n' + ADDP); ctx.expose_binding('__saveBackup', lambda s_, t: None); ctx.expose_binding('__marker', marker)
            pg = ctx.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)))
            pg.goto(APPU); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(700)
            pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(700)
            u0 = pg.evaluate(ULI)
            print('    ', u0)
            check(u0 and not u0['owned'] and u0['buy'] and '¥4,400で買う' in u0['box'] and '購入を復元' not in u0['box'] and u0['tiles'] == 6 and all('ウルトラパック' in x for x in u0['locks']) and u0['ids'] == ['gear', 'farm', 'eclipse', 'tcb', 'moon', 'dawn'],
                  f'着せ替え：ウルトラパックの 組（¥4,400で買う・第4.285版：購入を復元は 上の 1か所）・6種類は カギ（{u0 and u0["box"][:60]}）')
            if SHOT: pg.locator('#setKisekae').screenshot(path=os.path.join(SHOT, 'v280_ul_box0.png'))
            pg.locator('#setPoints [data-pt=show][data-v=buy]').click(); pg.wait_for_timeout(500)
            pc = pg.evaluate("() => { const u = document.querySelector('#setPoints .ptultra'); return u ? [u.innerText.replace(/\\s+/g, ' ').slice(0, 60), u.querySelectorAll('[data-pt=ulbuy]').length, u.querySelectorAll('[data-pt=ulrestore]').length, document.querySelectorAll('#setPoints [data-pt=buy]').length] : null; }")
            check(pc and pc[1] == 1 and pc[2] == 0 and pc[3] == 4 and '¥4,400' in pc[0], f'ポイントを買う の 一番上に ウルトラパックの 札（買う：ポイントの パック 4つとは 別の ボタン。第4.285版：購入を復元は 上の 1か所）（{pc}）')
            pg.locator('#setPoints [data-pt=show][data-v=buy]').click(); pg.wait_for_timeout(300)
            pg.evaluate("window.__iap.buy['jp.tengel.app.ultra1'] = () => ({ ok: true, state: 'ok', tx: { id: '9501', originalId: 'o9501', product: 'jp.tengel.app.ultra1', kind: 'unlock', date: new Date().toISOString(), revoked: false } }); window.__bridge = []; 0")
            t0 = pg.evaluate('TengelWallet.total()'); k0 = pg.evaluate('TCInfo.tickets()')
            pg.locator('#setKisekae .ksul [data-ksact=ulbuy]').click(); pg.wait_for_timeout(1200)
            u1 = pg.evaluate(ULI); fin = [x for x in pg.evaluate('window.__bridge') if x['name'] == 'iap' and x['payload']['op'] == 'finish']
            toast = pg.locator('#toast').inner_text() if pg.locator('#toast').count() else ''
            print('    ', u1, toast)
            check(u1['owned'] and u1['total'] == t0 + 10000 and u1['tk'] == k0 + 1 and len(fin) == 1 and 'granted-ultra' in mk and 'ウルトラパック' in toast,
                  f'買う → 持って いる・特典 10,000P・壁紙チケット ＋1・取引を 終わらせる・キーチェーンの しるし（{u1["total"] - t0}P・チケット {u1["tk"]}・{toast[:40]}）')
            ctn = pg.evaluate("() => { const T = window.TengelCTix; if (!T) return null; return [T.count(5), T.count(2)]; }")
            check(ctn == [1, 3], f'バトルコイン増幅チケット：×5 1枚・×2 3枚（{ctn}）')
            check(all(x == '🔒 ' + f'{UL.PRICE[i]:,}P' for x, i in zip(u1['locks'], u1['ids'])), f'6種類は ポイントの カギ（{u1["locks"]}）')
            # ポイントで 解放（テンゲルカードバトル 22,000P）
            pg.evaluate("() => TengelWallet.grant ? TengelWallet.grant('test-v280', 30000, 'テスト') : null"); pg.wait_for_timeout(300)
            pg.locator('#setKisekae .kst[data-ks=tcb]').click(); pg.wait_for_timeout(400)
            cf = pg.evaluate("() => [...document.querySelectorAll('#setKisekae .kst[data-ks=tcb] [data-ksact]')].map(b => b.dataset.ksact + ':' + b.innerText)")
            print('    ', cf)
            b_ = [x for x in cf if x.startswith('unlock')] or [x for x in cf if 'P' in x and not x.startswith('cancel')]
            if b_:
                act = b_[0].split(':')[0]; tb = pg.evaluate('TengelWallet.total()')
                pg.locator(f'#setKisekae .kst[data-ks=tcb] [data-ksact={act}]').first.click(); pg.wait_for_timeout(700)
                ok1 = pg.evaluate("TengelKisekae.usable('tcb')"); ta = pg.evaluate('TengelWallet.total()')
                check(ok1 and tb - ta == 22000, f'テンゲルカードバトル：22,000P で 解放（{tb} → {ta}）')
            else:
                check(False, f'カギの タイルを 押すと ポイントで 解放の ボタン（{cf}）')
            # 壁紙チケットで 解放（第4.321版：50%オフ ＝ 月影の星海 42,000P → 21,000P）
            pg.evaluate("() => TengelWallet.grant('test-v280b', 30000, 'テスト')"); pg.wait_for_timeout(400)
            pg.locator('#setKisekae .kst[data-ks=moon]').click(); pg.wait_for_timeout(400)
            tb = pg.evaluate('TengelWallet.total()')
            pg.locator('#setKisekae .kst[data-ks=moon] [data-ksact=ticket]').first.click(); pg.wait_for_timeout(700)
            mn = pg.evaluate("() => [TengelKisekae.usable('moon'), TCInfo.tickets(), TengelWallet.total(), TengelKisekae.ultra().n, TengelKisekae.count()]")
            check(mn[0] and mn[1] == 0 and mn[2] == tb - 21000 and mn[3] == 2, f'月影の星海：壁紙チケットで 50%オフの 21,000P で 解放（解放 2/6）（{mn}）')
            # 使う → 上の 帯に 動く 壁紙（WebGL）
            pg.evaluate("() => TengelKisekae.apply('moon')"); pg.wait_for_timeout(500)
            pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(600)      # 判定タブの 上の 絵（#ksBnr）
            for _ in range(40):
                gl = pg.evaluate("() => TengelKisekae.gl('b')")
                if gl and gl.get('inst') and gl.get('on') and gl.get('hold') is False: break
                pg.wait_for_timeout(250)
            gb = pg.evaluate("() => { const b = document.querySelector('#ksBnr'), c = b && b.querySelector('.ksgl canvas'); return { cur: TengelKisekae.current(), canvas: !!c, w: c ? c.width : 0, img: b ? [...b.querySelectorAll('img')].map(i => i.getAttribute('src')) : [] }; }")
            print('    ', gl, gb)
            check(gb['cur'] == 'moon' and gl and gl['id'] == 'moon' and gl['inst'] and gl['on'] and gl['hold'] is False and gb['canvas'] and gb['w'] > 100 and 'kg_moon_still.webp' in gb['img'],
                  f'月影の星海を 使う → 上の 帯は 止まった 絵の 上に 動く 壁紙（WebGL：ksgl_moon.js）（{gl and gl.get("id")}・{gb["w"]}px）')
            if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v280_ul_moon.png'))
            # 返金：使えなく なる・特典の 10,000P と のこった 増幅チケットを 引く・いつもの テーマに もどる
            pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(500)
            t1 = pg.evaluate('TengelWallet.total()'); pp = pg.evaluate('TengelWallet.balance().paid_pack')
            pg.evaluate("() => { window.__iap.unfinished = [{ id: '9501', originalId: 'o9501', product: 'jp.tengel.app.ultra1', kind: 'unlock', date: new Date().toISOString(), revoked: true, revokedAt: new Date().toISOString() }]; }")
            pg.evaluate("() => TengelWallet.ultra.restore()"); pg.wait_for_timeout(1500)
            rf = pg.evaluate("() => [TengelWallet.ultra.owned(), TengelWallet.total(), TengelCTix.all(), TengelKisekae.usable('moon'), TengelKisekae.usable('tcb'), TengelKisekae.current()]")
            print('    ', rf)
            check(rf[0] is False and t1 - rf[1] == min(10000, pp) and rf[2] == {'x5': 0, 'x2': 0} and not rf[3] and not rf[4] and rf[5] != 'moon',
                  f'返金 → 使えなく なる・特典の 10,000P（のこって いる 買った ポイントから：{min(10000, pp)}P）と のこった 増幅チケットを 引く・テーマは もどる（{rf}）')
            check(not er, f'ページの エラー なし（{er[:3]}）')
            if SHOT: pg.locator('#setKisekae').screenshot(path=os.path.join(SHOT, 'v280_ul_box1.png'))
            b.close()
    finally:
        srvu.terminate()

print('\n結果：', 'OK' if not fails else f'NG {len(fails)}こ')
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
