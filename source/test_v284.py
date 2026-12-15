# 第4.284版のテスト
#   python3 test_v284.py [code] [board] [art] [app]（なしで ぜんぶ）
#   まさちゃん 2026/12/13 07:27（12まいの 写真）：
#   ①五宝の覚醒の パックを タップ → ウルトラパックの 購入画面 ②出る確率：超ウルトラシークレットレアは 名前と 確率 だけ（ほかは ？）・下の 長い 文は いらない
#   ③④超USEC・ゴッドパックの カードは 絵を 見せない（？）⑤おもちゃの ボタンを「射的抽選で遊ぶ」→ 購入画面 ⑥着せ替えの 上の 説明文は いらない
#   ⑦⑧結果ボードの 見出しの 帯の 左右の すき間（かわいい・恐竜時代）⑨ウルトラパックの 案内を 絵つきで ほしくなる 購入画面に・「！」の 説明に 射的抽選（絵つき）
#   ⑩テンゲルカードバトルの PUSH と 結果ボードは まさちゃんの 絵（11・12まい目）
import os, re, sys, json, shutil, subprocess, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
PARTS = [a for a in sys.argv[1:] if a in ('code', 'board', 'art', 'app')] or ['code', 'board', 'art', 'app']
SHOT = os.environ.get('SHOT')
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
cba, pui, ptn, ksj = rd('cb/cb_app.js'), rd('points_ui.js'), rd('pt_note.js'), rd('kisekae.js')
UA = os.path.join(W, 'ios', 'ultra_assets')

if 'code' in PARTS:
    print('■ 書き方')
    check("cls === 'ul' ? ' data-cb=\"ulpk\" role=\"button\" tabindex=\"0\" aria-label=\"ウルトラパックの画面を開く\"'" in cba and "${packArt(!can && ulGuideOk() ? 'ul' : '', S)}" in cba
          and "if (a === 'ulpk') { se('tap', 0.6); if (ulGuideOk()) window.TengelWallet.ultra.guide({ from: 'cb' })" in cba and '（パックをタップすると、ウルトラパックの画面が出るよ）' in cba
          and '（ウルトラパックは、テンゲルの設定の「着せ替え」にあるよ）' not in cba,
          '①カードバトル：持って いない 五宝の覚醒の パックは タップで 購入画面（パックの 下の 字も）')
    check("if (s === 2 && g === 'xus') return `<tr class=\"sec\"><th>${esc(S.G[g])}<small>？</small></th><td>${pct(pkP(g, s), s)}<small>1種 ？</small></td></tr>`;" in cba
          and 'どれもグループの全部をまとめた確率だよ' not in cba and '必ず出るわけではないよ' not in cba and 'const DENL2' not in cba,
          '②出る確率：超ウルトラシークレットレアは 名前と 確率 だけ・下の 長い 文は 消した（いつもの パックも）')
    check("const dzSecret = d => !!(d && d.k && d.set === 2 && (d.r === 'xus' || d.r === 'god') && !dzOwn(d));" in cba and "if (dzSecret(d)) return `<button type=\"button\" class=\"dzt lk sec r-${d.r}\"" in cba
          and '<span>？？？</span><em>パックで出る</em>' in cba and '当てるまで、どんなカードかはひみつ' in cba and '#cbOv .dzq{' in cba,
          '③④超USEC・ゴッドパックの カードは 持って いない 間 ？（タイル・カードの 窓）')
    check("'<button class=\"btn primary\" type=\"button\" data-pt=\"ulguide\">射的抽選で遊ぶ</button>'" in pui and 'ウルトラパックの案内</button>' not in pui,
          '⑤Pカスタムの おもちゃ：「射的抽選で遊ぶ」→ 購入画面')
    check("let h = '';      // 第4.284版" in ksj and '今のテーマ：<b>' not in ksj and '解放した壁紙：<b>' not in ksj, '⑥着せ替えの 上の 説明文は 出さない')
    check('const UL_CSS = ' in pui and 'function ultraSheet(from) {' in pui and 'tc_sh_promo.webp' in pui and 'cb_pack2.webp' in pui and 'kg_${esc(w[0])}_thumb.webp' in pui and 'tk_coin_s.webp' in pui
          and '<button class="ulbuy" type="button" data-pt="ulbuy">${pr}で買う</button>' in pui and "#ulOv .ulcta{position:sticky;bottom:0" in pui
          and "im.addEventListener('error'" in pui and 'ULTRA PACK' in pui,
          '⑨購入画面：射的抽選（写真）・新弾パック（パックの 絵）・壁紙6種類（小さな 絵）・購入特典（チケットの 絵）・いつも 見える「○○円で買う」・絵が ない ときは 消す')
    check('const shootShots = () =>' in ptn and "tc_sh_help1.webp" in ptn and 'function shootSec() {' in ptn and '+ shootSec();' in ptn and "data-hp=\"shoot\"" in ptn and "data-hp=\"ultra\"" in ptn
          and "w.ultra.guide({ from: 'help' })" in ptn and "ss: im => { const t = im.closest('.hpss'); if (t) t.classList.add('hpnone'); }" in ptn,
          '⑨「！」の 説明：お世話チャレンジの 最後に 射的抽選（写真3まい・遊び方へ・購入画面へ）・射的抽選の 説明にも 写真')
    for f in ('cb/cb_app.js', 'points_ui.js', 'pt_note.js', 'kisekae.js'):
        r = subprocess.run(['node', '--check', f], capture_output=True, text=True)
        check(r.returncode == 0, f'{f}：node --check')
    check(not re.search(r'\bonclick=|\bonerror=|\bonload=', cba + pui + ptn) and '(?<' not in cba + pui + ptn, 'インラインの on〜・正規表現の 後読み なし')
    r = subprocess.run(['python3', '-c', "import sys; sys.path.insert(0, 'kisekae'); import build_fonts as BF; have = set(open('ios/fonts/ks/chars_body.txt', encoding='utf8').read()); print(''.join(sorted(set(BF.body_chars()) - have)))"], capture_output=True, text=True)
    check(r.returncode == 0 and r.stdout.strip() == '', f'設定の 字（テーマの しぼった 字）に ない 字を 使って いない（{r.stdout.strip()!r}）')

if 'board' in PARTS:
    print('■ 結果ボード（kisekae/boards.py・ultra）')
    sys.path.insert(0, os.path.join(W, 'kisekae'))
    import boards as B
    for tid, n, h in (('cute', 24, 10), ('dino', 11, 11), ('whiteday', 21, 8), ('valentine', 5, 11)):
        css = B.board_theme_css(tid)
        check(f'.rb.t-{tid} .hd{{border-radius:var(--radius) var(--radius) 0 0}}' in css and f'.rb.t-{tid} .hd::after{{background-size:calc(100% / {n}) {h}px}}' in css,
              f'⑦⑧{tid}：帯の 下の すみは 角・もようは 帯の はばに {n}こ ちょうど（左右の すき間 なし）')
    css = B.board_theme_css('tcb')
    check('kg_tcb_t_board_a.webp' in css and 'kg_tcb_t_board_b.webp' in css and 'kg_tcb_t_board_e.webp' in css and 'visibility:hidden' not in css and '-webkit-mask:none;mask:none' in css,
          '⑩テンゲルカードバトルの 結果ボード：まさちゃんの 絵（上・まん中〈のばす〉・下）・ど的中の 枠の 切りぬきを 消す（第4.285版：見出しは アプリの 字：test_v285.py）')

if 'art' in PARTS:
    print('■ 絵（ios/ultra_assets・ios/tc_assets：リポジトリに 入れない）')
    if not os.path.exists(os.path.join(UA, 'ultra.json')):
        print('※ ウルトラパックの 絵が ないので しない')
    else:
        from PIL import Image
        man = json.load(open(os.path.join(UA, 'ultra.json'), encoding='utf-8'))
        pt = man.get('push', {}).get('tcb', {})
        im = Image.open(os.path.join(UA, 'kg_tcb_push.webp'))
        check(pt.get('iw') == im.size[0] and pt.get('ih') == im.size[1] and im.mode == 'RGBA' and 700 <= im.size[0] <= 900, f'⑩PUSH：11まい目の 絵（kg_tcb_push.webp {im.size}・台帳 {pt}）')
        sz = {f: Image.open(os.path.join(UA, f)).size for f in ('kg_tcb_t_board_a.webp', 'kg_tcb_t_board_b.webp', 'kg_tcb_t_board_e.webp')}
        check(sz['kg_tcb_t_board_a.webp'] == (1050, 500) and sz['kg_tcb_t_board_b.webp'] == (1050, 66) and sz['kg_tcb_t_board_e.webp'] in ((1050, 228), (1050, 229)), f'⑩結果ボード：まさちゃんの 絵を 3つに 切った（{sz}）')
        TA = os.path.join(W, 'ios', 'tc_assets')
        hs = {f: Image.open(os.path.join(TA, f)).size for f in ('tc_sh_help1.webp', 'tc_sh_help2.webp', 'tc_sh_help3.webp', 'tc_sh_promo.webp') if os.path.exists(os.path.join(TA, f))}
        check(len(hs) == 4 and all(v[0] in (360, 520) for v in hs.values()), f'⑨射的抽選の 画面の 写真（kisekae/tc/shoot_help_art.py）{hs}')

if 'app' in PARTS:
    print('■ アプリ（テスト版：にせの App Store）')
    from playwright.sync_api import sync_playwright
    sys.path.insert(0, W)
    from toys_for_test import open_toys
    FAKE_N = re.search(r'\nFAKE = """(.*?)"""', rd('test_native.py'), re.S).group(1)
    ADDP = "window.__iap.products.push({ id: 'jp.tengel.app.ultra1', title: 'ウルトラパック', price: '¥4,400', kind: 'unlock' });"
    mk = {}

    def marker(source, q):
        op, key = q.get('op'), q.get('key')
        if op == 'set': mk[key] = q.get('value', '1'); return {'ok': True}
        if op == 'del': mk.pop(key, None); return {'ok': True}
        v = mk.get(key); return {'ok': True, 'has': v is not None, 'value': v}

    def gate(pg):
        g = pg.locator('#gate')
        for _ in range(40):
            if not g.count() or g.evaluate('e => e.hidden'): break
            try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
            except Exception: pass
            pg.wait_for_timeout(150)

    srvd = os.path.join(W, 'srv_v284'); shutil.rmtree(srvd, ignore_errors=True); os.makedirs(srvd)
    subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
    env = dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, TARGET='app', HIST='hist_280.json', DROP='', TENGEL_TEST='1')
    APPD = os.path.join(srvd, 'APP')
    subprocess.run(['python3', 'build_pwa.py', APPD], check=True, stdout=subprocess.DEVNULL, env=env)
    pth = os.path.join(APPD, 'index.html'); h = rd(pth)      # 先に 読む（open(…, 'w') が 先に 空に する）
    open(pth, 'w', encoding='utf8').write(h.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
    art = os.path.exists(os.path.join(W, 'ios', 'tc_assets', 'tc_sh_promo.webp'))
    if art:      # 購入画面・説明の 絵（ある とき だけ：CI は 絵なし）
        for f in ['tc_sh_promo.webp', 'tc_sh_help1.webp', 'tc_sh_help2.webp', 'tc_sh_help3.webp', 'tk_coin_s.webp', 'tk_ticket.webp']: shutil.copy(os.path.join(W, 'ios', 'tc_assets', f), APPD)      # 第4.286版：壁紙チケットの 絵も
        shutil.copy(os.path.join(UA, 'cb2', 'cb_pack2.webp'), APPD)
        for t in ('gear', 'farm', 'eclipse', 'tcb', 'moon', 'dawn'): shutil.copy(os.path.join(UA, f'kg_{t}_thumb.webp'), APPD)
    CBW = ['購入', '課金', '買える', 'shop', 'iap', '換金', 'ポイントで', 'パチンコ', 'ギャンブル', '賭け']      # カードバトルの 中に 入れない 字（/tmp の scan_zip と 同じ）
    cbb = rd(os.path.join(APPD, 'cb_bundle.js'))
    check(not [w for w in CBW if w in cbb], f'カードバトル（cb_bundle.js）に 買い物・賭けの 字が ない（{[w for w in CBW if w in cbb]}）')
    PORT = 8961
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', srvd], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
            ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
            ctx.add_init_script(FAKE_N + '\n' + ADDP); ctx.expose_binding('__saveBackup', lambda s_, t: None); ctx.expose_binding('__marker', marker)
            pg = ctx.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)))
            pg.goto(f'http://localhost:{PORT}/APP/'); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(600)
            open_toys(pg, ('cb', 'drop')); pg.wait_for_timeout(300)
            # ⑤⑨ Pカスタムの おもちゃ → 購入画面
            pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(600)
            bt = pg.locator('.ptitem[data-key="ultra:shoot"] [data-pt=ulguide]')
            check(bt.count() == 1 and bt.inner_text() == '射的抽選で遊ぶ', f'⑤おもちゃの ボタンは「射的抽選で遊ぶ」（{bt.count() and bt.inner_text()}）')
            bt.scroll_into_view_if_needed(); bt.click(); pg.wait_for_timeout(900)
            G = """() => { const o = document.querySelector('#ulOv'); if (!o) return null; const s = o.querySelector('.ulsheet'), r = s.getBoundingClientRect(), cta = o.querySelector('.ulcta').getBoundingClientRect();
              return { t: o.innerText.replace(/\\s+/g, ' '), imgs: [...o.querySelectorAll('img')].map(i => i.getAttribute('src') + ':' + (i.complete && i.naturalWidth > 0)), walls: o.querySelectorAll('.ulwg figure').length,
                gifts: o.querySelectorAll('.ulgi').length, buy: (o.querySelector('[data-pt=ulbuy]') || {}).textContent, rs: o.querySelectorAll('[data-pt=ulrestore]').length, no: (o.querySelector('[data-ul=no]') || {}).textContent,
                z: getComputedStyle(o).zIndex, inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight + 1, ctaIn: cta.bottom <= innerHeight + 1 && cta.top < innerHeight, scroll: s.scrollHeight > s.clientHeight }; }"""
            g = pg.evaluate(G)
            print('    ', g and {k: g[k] for k in ('walls', 'gifts', 'buy', 'rs', 'no', 'z', 'inside', 'ctaIn', 'scroll')})
            if SHOT: os.makedirs(SHOT, exist_ok=True); pg.screenshot(path=os.path.join(SHOT, 'v284_guide.png'))
            check(g and 'ULTRA PACK' in g['t'] and 'ウルトラパック' in g['t'] and '射的抽選は、ウルトラパックを買うと遊べるよ' in g['t'] and '射的抽選' in g['t'] and '🎯' not in g['t'].replace('射的抽選は、ウルトラパックを買うと遊べるよ', '') and '新弾パック「五宝の覚醒」' in g['t']
                  and '新しい壁紙6種類' in g['t'] and '購入特典' in g['t'] and '10,000P' in g['t'] and '壁紙チケット ×1' in g['t'] and 'バトルコイン増幅チケット ×5' in g['t'] and 'バトルコイン増幅チケット ×2' in g['t'],
                  '⑨購入画面：見出し・射的抽選・新弾パック・壁紙6種類・購入特典（10,000P・壁紙チケット・コイン増幅チケット 2しゅ）')
            check(g and g['buy'] == '4,400円で買う' and g['rs'] == 0 and g['no'] == 'やめる' and g['z'] == '140' and g['inside'] and g['ctaIn'] and g['scroll'],
                  f'⑨「4,400円で買う」は 画面の 下に いつも 見える（スクロールしても）・やめる（第4.285版：値段は 円・購入を復元は 上の 1か所）（{g and g["buy"]}）')
            if art:
                check(g and g['walls'] == 6 and g['gifts'] == 4 and len(g['imgs']) == 11 and all(x.endswith(':true') for x in g['imgs']), f'⑨絵：射的抽選の 写真・パック・壁紙6・チケット3（第4.286版：壁紙チケットも 絵）（{g and g["imgs"]}）')
            pg.evaluate("() => { const s = document.querySelector('#ulOv .ulsheet'); s.scrollTop = 99999; }"); pg.wait_for_timeout(300)
            check(pg.evaluate("() => { const c = document.querySelector('#ulOv .ulcta').getBoundingClientRect(); return c.bottom <= innerHeight + 1 && c.top > 0; }"), 'スクロールの いちばん 下でも「買う」が 見える')
            pg.locator('#ulOv [data-ul=no]').click(); pg.wait_for_timeout(300)
            check(pg.locator('#ulOv').count() == 0, '「やめる」で 閉じる')
            # ⑥ 着せ替えの 上の 説明文
            kw = pg.locator('#setKisekae').inner_text()
            check('今のテーマ' not in kw and '解放した壁紙' not in kw and 'カギの壁紙をタップすると' not in kw, '⑥着せ替えの カードに 上の 説明文は ない')
            # ⑨「！」の 説明：お世話チャレンジの 最後に 射的抽選
            pg.evaluate("() => TengelHelp.open('drop')"); pg.wait_for_timeout(700)
            hd = pg.evaluate("() => { const h = document.querySelector('#tgHelp'); return { t: h.innerText.replace(/\\s+/g, ' '), ss: h.querySelectorAll('.hpss figure').length, shoot: h.querySelectorAll('[data-hp=shoot]').length, ul: h.querySelectorAll('[data-hp=ultra]').length }; }")
            check(hd['ss'] == 3 and hd['shoot'] == 1 and hd['ul'] == 1 and '射的抽選' in hd['t'] and '① ねらう' in hd['t'] and '② 撃つ！' in hd['t'] and '③ 当たりがたまる' in hd['t'],
                  f'⑨お世話チャレンジの 説明の 最後に 射的抽選（写真3まい・遊び方へ・購入画面へ）（{hd["ss"]}・{hd["shoot"]}・{hd["ul"]}）')
            pg.locator('#tgHelp [data-hp=shoot]').click(); pg.wait_for_timeout(700)
            hs = pg.evaluate("() => { const h = document.querySelector('#tgHelp'); return { k: h.dataset.kind, ss: h.querySelectorAll('.hpss figure').length, ul: h.querySelectorAll('[data-hp=ultra]').length }; }")
            check(hs == {'k': 'shoot', 'ss': 3, 'ul': 1}, f'⑨「射的抽選の遊び方を見る」→ 射的抽選の 説明（写真3まい・購入画面へ）（{hs}）')
            if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v284_help_shoot.png'))
            pg.locator('#tgHelp [data-hp=ultra]').first.scroll_into_view_if_needed(); pg.locator('#tgHelp [data-hp=ultra]').first.click(); pg.wait_for_timeout(800)
            check(pg.locator('#ulOv').count() == 1 and pg.evaluate("() => +getComputedStyle(document.querySelector('#ulOv')).zIndex > +getComputedStyle(document.querySelector('#tgHelp')).zIndex"), '説明の「ウルトラパックの購入画面へ」→ 購入画面（説明の 上）')
            pg.locator('#ulOv [data-ul=no]').click(); pg.wait_for_timeout(200); pg.evaluate("() => TengelHelp.close()")
            # ①②③④ カードバトル
            pg.locator('#cbFab .fabi').click()
            pg.wait_for_function("() => !!window.CBApp && !!document.querySelector('#cbOv.on')", timeout=60000); pg.wait_for_timeout(500)
            pg.evaluate("() => CBApp._t.dz('p')"); pg.wait_for_timeout(300)
            pg.locator('#cbOv .pksw [data-s="2"]').click(); pg.wait_for_timeout(400)
            pk = pg.evaluate("() => { const a = document.querySelector('#cbOv .cbdz .pkbox .pkart'); return { ul: a.classList.contains('ul'), cb: a.dataset.cb, role: a.getAttribute('role'), need: [...document.querySelectorAll('#cbOv .cbdz .pkbox .cbneed')].map(x => x.textContent) }; }")
            check(pk['ul'] and pk['cb'] == 'ulpk' and pk['role'] == 'button' and pk['need'] == ['ウルトラパックを持っていると開けられるよ（パックをタップすると、ウルトラパックの画面が出るよ）'], f'①持って いない 五宝の覚醒の パックは 押せる（{pk}）')
            sc = pg.evaluate("() => { const ts = [...document.querySelectorAll('#cbOv .cbdz .dzt.sec')]; return { n: ts.length, img: ts.filter(t => t.querySelector('img')).length, q: ts.filter(t => t.querySelector('.dzq')).length, names: [...new Set(ts.map(t => t.querySelector('span').textContent))], r: [...new Set(ts.map(t => [...t.classList].find(c => c.startsWith('r-'))))].sort() }; }")
            check(sc == {'n': 9, 'img': 0, 'q': 9, 'names': ['？？？'], 'r': ['r-god', 'r-xus']}, f'③④超USEC 4まい・ゴッドパック 5まいは 絵なしの ？・名前も ？？？（{sc}）')
            pg.locator('#cbOv .cbdz .dzt.sec').first.click(); pg.wait_for_timeout(300)
            dm = pg.evaluate("() => { const m = document.querySelector('#cbOv .cbmod'); return { h: m.querySelector('h3').textContent, img: m.querySelectorAll('.big img').length, q: m.querySelectorAll('.big .dzq').length, t: m.textContent }; }")
            check(dm['h'].startswith('？？？') and dm['img'] == 0 and dm['q'] == 1 and 'ひみつ' in dm['t'], f'カードの 窓も ？（{dm["h"]}）')
            pg.locator('#cbOv .cbmod [data-cb=dzback]').click(); pg.wait_for_timeout(200)
            pg.locator('#cbOv .cbdz [data-cb=pkodds]').click(); pg.wait_for_timeout(300)
            od = pg.evaluate("() => { const m = document.querySelector('#cbOv .cbmod'); return { rows: [...m.querySelectorAll('tr')].map(r => r.textContent), sm: m.querySelectorAll('p.sm').length, t: m.textContent }; }")
            check(od['rows'][-1] == '超ウルトラシークレットレア？0.005%1種 ？' and od['sm'] == 0 and 'パックに1枚・' not in od['t'] and len(od['rows']) == 8,
                  f'②出る確率：超USEC は 名前と 確率 だけ・下の 長い 文 なし（{od["rows"][-1]}）')
            pg.locator('#cbOv .cbmod [data-cb=dzback]').click(); pg.wait_for_timeout(200)
            pg.evaluate("() => { const b = document.querySelector('#cbOv .cbdz .bd'); b.scrollTop = 0; }")
            pg.locator('#cbOv .cbdz [data-cb=ulpk]').click(); pg.wait_for_timeout(800)
            cg = pg.evaluate("() => { const o = document.querySelector('#ulOv'); return o ? { lead: (o.querySelector('.ullead') || {}).textContent, z: +getComputedStyle(o).zIndex, cbz: +getComputedStyle(document.querySelector('#cbOv')).zIndex } : null; }")
            check(cg and cg['lead'] == '新弾パック「五宝の覚醒」は、ウルトラパックを買うと開けられるよ' and cg['z'] > cg['cbz'], f'①パックを タップ → 購入画面（カードバトルの 上・五宝の覚醒の 字）（{cg}）')
            if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v284_cb_guide.png'))
            # 買う（にせの App Store）→ 閉じる・開けられる・？の カードは 持って いない ものは ？の まま
            pg.evaluate("window.__iap.buy['jp.tengel.app.ultra1'] = () => ({ ok: true, state: 'ok', tx: { id: '9701', originalId: 'o9701', product: 'jp.tengel.app.ultra1', kind: 'unlock', date: new Date().toISOString(), revoked: false } })")
            pg.locator('#ulOv [data-pt=ulbuy]').click()
            pg.wait_for_function("() => !document.querySelector('#ulOv') && TengelWallet.ultra.owned()", timeout=30000); pg.wait_for_timeout(600)
            af = pg.evaluate("() => ({ ask: !!document.querySelector('#cbOv .cbdz [data-cb=pkask]'), ul: !!document.querySelector('#cbOv .cbdz [data-cb=ulpk]'), sec: document.querySelectorAll('#cbOv .cbdz .dzt.sec').length })")
            check(af == {'ask': True, 'ul': False, 'sec': 9}, f'買うと 五宝の覚醒を 開けられる（パックの タップは 開ける 方へ）・？の カードは 当てるまで ？（{af}）')
            pg.evaluate("() => CBApp._t.dz('f')"); pg.wait_for_timeout(300)
            fs = pg.evaluate("() => ({ sec: document.querySelectorAll('#cbOv .cbdz .dzt.sec').length, imgs: [...document.querySelectorAll('#cbOv .cbdz .dzt img')].map(i => i.getAttribute('src')).filter(s => /cb_fc_(z|gt)/.test(s)).length })")
            check(fs['sec'] >= 4 and fs['imgs'] == 0, f'「表」の タブでも 持って いない 超USEC・ゴッドパックは ？（{fs}）')
            check(not er, f'エラー なし {er[:2]}')
            b.close()
    finally:
        srv.terminate()

print()
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
sys.exit(1 if fails else 0)
