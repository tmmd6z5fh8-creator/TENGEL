# 第4.285版のテスト
#   python3 test_v285.py [code] [board] [art] [app]（なしで ぜんぶ）
#   まさちゃん 2026/12/13 09:34：①購入画面の 値段「買い切り無くして、4400円にして！」②テンゲルカードバトルの PUSH と 結果ボードを 新しい 絵に
#     ③「結果ボードに初めから入っていた的中！は消したから、このボードに合う、それぞれの的中が出るようにして！」
#   09:44「ボード着せ替えを左に寄せて、赤四角くらいの空いたスペースに、購入を復元、配置できない？できるならその1箇所でいいよ！」
import os, re, sys, json, shutil, subprocess, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
PARTS = [a for a in sys.argv[1:] if a in ('code', 'board', 'art', 'app')] or ['code', 'board', 'art', 'app']
SHOT = os.environ.get('SHOT')
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
pui, ksj, bcx, tcl, man = rd('points_ui.js'), rd('kisekae.js'), rd('rboard.js'), rd('tc/tc_launch.js'), rd('manual/content_app.html')
UA = os.path.join(W, 'ios', 'ultra_assets')
RS_BTNS = ('data-pt="restore"', 'data-pt="ulrestore"', 'data-ksact="pkrestore"', 'data-ksact="ulrestore"', 'data-rbact="restore"')

if 'code' in PARTS:
    print('■ 書き方')
    check("const yenTxt = s => { const m = /^[\\u00A5\\uFFE5]\\s*([0-9][0-9,]*)$/.exec(String(s == null ? '' : s).trim()); return m ? m[1] + '円' : s; };" in pui
          and "pr = esc(yenTxt(price(U.product)))" in pui and '<span class="ulpr"><b>${pr}</b></span>' in pui and '<small>買い切り</small>' not in pui,
          '①購入画面の 値段：「¥4,400」→「4,400円」（円の とき だけ）・上の 札に「買い切り」なし・下の ボタンも 同じ 値段')
    r = subprocess.run(['node', '-e', "const yenTxt = " + re.search(r"const yenTxt = (s => \{.*?\});", pui).group(1) + ";console.log(JSON.stringify(['¥4,400', '￥4,400', '4,400円', '$29.99', ''].map(yenTxt)))"], capture_output=True, text=True)
    check(r.stdout.strip() == '["4,400円","4,400円","4,400円","$29.99",""]', f'yenTxt：円 だけ 書きかえる（{r.stdout.strip()}）')
    bad = [(f, b) for f, src in (('points_ui.js', pui), ('kisekae.js', ksj), ('rboard.js', bcx)) for b in RS_BTNS if b in src]
    check(not bad, f'④購入を復元の ボタンは ほかの 画面から 消した（ポイント・着せ替え・結果ボードカスタム・購入画面）（{bad}）')
    check('ポイントの履歴（設定タブ）</button>' in pui and 'ポイントの履歴・購入を復元' not in pui and '「購入を復元」は、判定タブの「壁紙&ボード着せ替え」のとなりにあるよ。' in pui
          and "iapRestore: btn => restore(btn),      // 第4.285版" in pui and 'restore: async snap =>' in pui,
          'ミッションの 窓の ボタンは「ポイントの履歴（設定タブ）」・設定の ポイントに 場所の 案内・TengelWallet.iapRestore（restore は バックアップから 戻す 口の まま）')
    check("rs.id = 'rsBtn'" in tcl and "rs.innerHTML = '<span>購入を</span><span>復元</span>'; rs.addEventListener('click', rsGo);" in tcl and 'function rsGo() {' in tcl and 'w.iapRestore(null)' in tcl
          and 'function dockFit(a, k) {' in tcl and "[b, k, rvB, rsB].forEach(" in tcl and 'function planVis(on) { [planB, kiseB, rvB, rsB]' in tcl and "var sq = rsB && !rsB.hidden ? rsB.getBoundingClientRect() : null;" in tcl
          and "#rsBtn{position:fixed" in tcl and "if (!window.__NATIVE) return;" in tcl,
          '④tc_launch.js：上の 帯の「購入を復元」（#rsBtn：アプリ だけ・3段目の 右・カードの 右上の ときは カプセルの 左・データの 行も よける）')
    check('{{i:spark}}購入を復元</span>' in man and (man.count('画面の上の<span class="ui alt">購入を復元</span>') == 3 or '<!--@kisekae-->' not in man) and 'ポイントの出入りの履歴と<span class="ui">購入を復元</span>' not in man,
          '説明書：上の「購入を復元」の 説明・ほかの 所の 書き方も 上の ボタンへ')
    for f in ('points_ui.js', 'kisekae.js', 'rboard.js', 'tc/tc_launch.js'):
        r = subprocess.run(['node', '--check', f], capture_output=True, text=True)
        check(r.returncode == 0, f'{f}：node --check')
    check(not re.search(r'\bonclick=|\bonerror=|\bonload=', pui + tcl + ksj + bcx) and '(?<' not in pui + tcl, 'インラインの on〜・正規表現の 後読み なし')
    have = set(rd('ios/fonts/ks/chars_body.txt'))
    check(not (set('購入を復元確認中…') - have), f'「購入を／復元」「確認／中…」は 設定の 字（しぼった 字）に ある（{sorted(set("購入を復元確認中…") - have)}）')
    r = subprocess.run(['python3', '-c', "import sys; sys.path.insert(0, 'kisekae'); import build_fonts as BF; have = set(open('ios/fonts/ks/chars_body.txt', encoding='utf8').read()); print(''.join(sorted(set(BF.body_chars()) - have)))"], capture_output=True, text=True)
    check(r.returncode == 0 and r.stdout.strip() == '', f'設定の 字（テーマの しぼった 字）に ない 字を 使って いない（{r.stdout.strip()!r}）')

if 'board' in PARTS:
    print('■ テンゲルカードバトルの 結果ボード（見出しは アプリの 字）')
    sys.path.insert(0, os.path.join(W, 'kisekae'))
    import boards as B
    css = B.board_theme_css('tcb')
    check('visibility:hidden' not in css and ':not(.hit) .hd::before' not in css and '.rb.t-tcb .hd::before{content:"";position:absolute;left:64px;right:64px;top:8px;height:50px;z-index:-1' in css,      # 第4.325版：かげは 見出しの 段（64px）だけ（帯を 下の 段に した）
          '③見出しは どの 結果でも 出す（絵の「的中！」を かくす しかけ・緑の 札は なし）・字の 後ろに うすい 暗い かげ')
    check('.rb.t-tcb.hit .hd .bh{background:linear-gradient(180deg,#FFFEF4' in css and 'drop-shadow(0 0 7px rgba(255,214,110,.6))' in css
          and '.rb.t-tcb.rb.rb.big .hd .bh{font-size:27px;background:linear-gradient(105deg' in css and 'rgba(40,235,135,.8)' in css
          and '.rb.t-tcb.rb.rb.fz .hd .bh,.rb.t-tcb.rb.rb.hidden .hd .bh,.rb.t-tcb.rb.rb.gd .hd .bh{font-size:20px;letter-spacing:.02em;background:linear-gradient(105deg' in css and 'rgba(190,110,255,.95)' in css
          and '.rb.t-tcb.rb.rb.miss .hd .bh{font-size:26px;background:none;color:#D8CFB4' in css,
          '③的中＝金・デカ的中＝金に 白い 光（走る）＋ エメラルドの 光・ど的中／超神様／神様極＝白金に 光 ＋ 紫の 光・ハズレ＝光らない うすい 金')
    check('.rb.t-tcb.rb .hd .bh .bzx,.rb.t-tcb.rb .hd .bh .bx3{font-family:"Kaisei Tokumin","Shippori Mincho B1",serif;font-weight:800}' in css and '.rb.t-tcb.rb .hd .bh .bx3+.bzx{margin-left:0}' in css,
          '全角の「！」は まっすぐな 太い 字（Kaisei Tokumin）・「的中！」の あきを つめる')
    fj = json.load(open('ios/fonts/ks/fonts.json', encoding='utf-8'))
    fams = {(f['family'], f['weight']) for f in fj['fonts']}
    check(('Kaisei Tokumin', 800) in fams and ('Shippori Mincho B1', 800) in fams, 'Kaisei Tokumin 800・Shippori Mincho B1 800 は アプリに 入って いる（fonts.json）')
    disp = set(rd('ios/fonts/ks/chars_disp.txt'))
    check(not (set('的中！デカ!!ど超神様ハズレ') - disp), '見出しの 字は 見出し用の しぼった 字に ある（「極」は 前から ない：端末の 字）')

if 'art' in PARTS:
    print('■ 絵（ios/ultra_assets：リポジトリに 入れない）')
    if not os.path.exists(os.path.join(UA, 'ultra.json')):
        print('※ ウルトラパックの 絵が ないので しない')
    else:
        from PIL import Image
        src = Image.open(os.path.join(UA, 'src', 'board_tcb.png'))
        check(src.size == (1429, 1101), f'結果ボードの もとの 絵は 新しい 絵（「的中！」なし：1429×1101）（{src.size}）')
        sz = {f: Image.open(os.path.join(UA, f)).size for f in ('kg_tcb_t_board_a.webp', 'kg_tcb_t_board_b.webp', 'kg_tcb_t_board_e.webp')}
        check(sz == {'kg_tcb_t_board_a.webp': (1050, 500), 'kg_tcb_t_board_b.webp': (1050, 66), 'kg_tcb_t_board_e.webp': (1050, 229)}, f'3つに 切った（上 0〜680・まん中 690〜780・下 790〜1101）（{sz}）')
        sys.path.insert(0, os.path.join(W, 'kisekae', 'ultra')); sys.path.insert(0, os.path.join(W, 'kisekae'))
        import tempfile, filecmp
        import ultra_art as UAR
        d = tempfile.mkdtemp(); r2 = UAR.board_tcb(d)
        check(r2 and all(filecmp.cmp(os.path.join(d, f), os.path.join(UA, f), shallow=False) for f in r2), 'ultra_art.py の board_tcb で 同じ 絵が できる')
        man2 = json.load(open(os.path.join(UA, 'ultra.json'), encoding='utf-8'))
        e = man2['push']['tcb']; im = Image.open(os.path.join(UA, 'kg_tcb_push.webp'))
        ps = Image.open(os.path.join(UA, 'src', 'push_tcb.png'))
        check(ps.size == (1254, 1254) and e['iw'] == im.size[0] and e['ih'] == im.size[1] and im.mode == 'RGBA' and (e['iw'], e['ih']) == (810, 818), f'PUSH は 新しい 絵（もと 1254×1254 → {im.size}・台帳 {e}）')

if 'app' in PARTS:
    print('■ アプリ（テスト版：にせの App Store）')
    from playwright.sync_api import sync_playwright
    sys.path.insert(0, W)
    FAKE_N = re.search(r'\nFAKE = """(.*?)"""', rd('test_native.py'), re.S).group(1)
    ADDP = "window.__iap.products.push({ id: 'jp.tengel.app.ultra1', title: 'ウルトラパック', price: '¥4,400', kind: 'unlock' });"

    def gate(pg):
        g = pg.locator('#gate')
        for _ in range(40):
            if not g.count() or g.evaluate('e => e.hidden'): break
            try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
            except Exception: pass
            pg.wait_for_timeout(150)

    srvd = os.path.join(W, 'srv_v285t'); shutil.rmtree(srvd, ignore_errors=True); os.makedirs(srvd)
    subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
    env = dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, TARGET='app', HIST='hist_280.json', DROP='', TENGEL_TEST='1')
    APPD = os.path.join(srvd, 'APP')
    subprocess.run(['python3', 'build_pwa.py', APPD], check=True, stdout=subprocess.DEVNULL, env=env)
    pth = os.path.join(APPD, 'index.html'); h = rd(pth)
    open(os.path.join(APPD, 'web.html'), 'w', encoding='utf8').write(h)      # Web版 と 同じ（__NATIVE が false）
    open(pth, 'w', encoding='utf8').write(h.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
    CBW = ['購入', '課金', '買える', 'shop', 'iap', '換金', 'ポイントで', 'パチンコ', 'ギャンブル', '賭け']
    cbb = rd(os.path.join(APPD, 'cb_bundle.js'))
    check(not [w for w in CBW if w in cbb], f'カードバトル（cb_bundle.js）に 買い物・賭けの 字が ない（{[w for w in CBW if w in cbb]}）')
    PORT = 8971
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', srvd], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
    HDR = """() => { const g = id => { const e = document.getElementById(id); if (!e || e.hidden) return null; const r = e.getBoundingClientRect(); return r.width ? [r.left, r.top, r.right, r.bottom] : null; };
      const q = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? [r.left, r.top, r.right, r.bottom] : null; };
      const rs = document.getElementById('rsBtn'), k = document.getElementById('kiseBtn'), b = document.getElementById('planBtn'), hd = document.querySelector('header.top');
      return { rs: g('rsBtn'), ms: g('msBtn'), rsv: g('rsvBtn'), plan: g('planBtn'), kise: g('kiseBtn'), cap: q('#kiseBtn img, #kiseBtn .kft'), lab: q('#kiseBtn .kisel'), hdr: q('header.top'), rv: g('rvBtn'),
        dk: [b, k, rs].map(e => e ? parseFloat(e.style.getPropertyValue('--dk')) || null : null), pk: b ? parseFloat(b.style.getPropertyValue('--pk')) || null : null,
        inHd: !!(rs && hd && hd.contains(rs)), txt: rs ? [...rs.querySelectorAll('span')].map(s => s.textContent) : null, lbl: rs ? rs.getAttribute('aria-label') : '',
        hit: rs ? (() => { const r = rs.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!(e && rs.contains(e)); })() : false }; }"""
    PLAN_INK, PLAN_W = [16 / 500, 30 / 200, 483 / 500, 170 / 200], 118
    olap = lambda a, b, gx=0, gy=0: a and b and a[0] < b[2] + gx and b[0] < a[2] + gx and a[1] < b[3] + gy and b[1] < a[3] + gy
    try:
        with sync_playwright() as p:
            br = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
            for vw in (390, 375, 430, 320, 820):
                ctx = br.new_context(viewport={'width': vw, 'height': 844 if vw < 600 else 1180}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
                ctx.add_init_script(FAKE_N + '\n' + ADDP); ctx.expose_binding('__saveBackup', lambda s_, t: None); ctx.expose_binding('__marker', lambda s_, q: {'ok': True, 'has': False})
                pg = ctx.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)))
                pg.goto(f'http://localhost:{PORT}/APP/'); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(1500)
                q = pg.evaluate(HDR)
                rs, ms, cap, lab, plan, kise = q['rs'], q['ms'], q['cap'], q['lab'], q['plan'], q['kise']
                s = q['dk'][0]
                d = dict(s=s, rs=[round(v, 1) for v in rs] if rs else None)
                if vw >= 600:      # カードの 右上（iPad など）：カプセルの 左
                    check(rs and cap and abs(((rs[1] + rs[3]) / 2) - ((cap[1] + cap[3]) / 2)) <= 1.5 and rs[2] <= kise[0] - 1 and not olap(rs, lab, 1, 0) and not q['inHd'] and q['hit'],
                          f'{vw}px（カードの 右上）：購入を復元は 着せ替えの カプセルの 左・まん中の 高さを そろえる（{d}）')
                    chips = pg.evaluate("() => [...document.querySelectorAll('#slotJudge .slotbar > *')].filter(e => e.getBoundingClientRect().height > 0 && !e.classList.contains('kisesp')).map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })")
                    check(chips and not [c for c in chips if olap(c, rs, 2, 0)], f'{vw}px：データの 行の チップは 購入を復元に かからない（{len(chips)}こ）')
                else:
                    ink = [plan[0] + PLAN_INK[0] * PLAN_W * q['pk'], plan[1] + PLAN_INK[1] * 47 * q['pk'], plan[0] + PLAN_INK[2] * PLAN_W * q['pk'], plan[1] + PLAN_INK[3] * 47 * q['pk']] if plan and q['pk'] else None
                    same = q['dk'][0] == q['dk'][1] == q['dk'][2] and abs(q['pk'] - s * 1.0405) <= 0.002
                    if vw == 320:      # 入らない：名前の 札の 下（右よせ）
                        check(rs and q['inHd'] and abs(rs[2] - ms[2]) <= 1 and rs[1] >= lab[3] + 1 and same and abs(((kise[0] + kise[2]) / 2) - ((ms[0] + ms[2]) / 2)) <= 1 and q['hdr'][3] >= rs[3],
                              f'{vw}px：入らない ときは 名前の 札の 下（右よせ）・着せ替えは 前の とおり まん中（{d}）')
                    else:
                        check(rs and q['inHd'] and abs(rs[2] - ms[2]) <= 1 and abs(((rs[1] + rs[3]) / 2) - ((cap[1] + cap[3]) / 2)) <= 1.5 and q['hit'],
                              f'{vw}px：購入を復元は 3段目の 右はし（ミッションの 右はし）・カプセルと まん中の 高さを そろえる・押せる（{d}）')
                        kl = min(cap[0], lab[0]); kr = max(cap[2], lab[2])
                        check(kr <= rs[0] - 2 and (kl >= ms[0] - 0.6 or kl >= ink[2] + 3) and not olap([kl, cap[1], kr, lab[3]], ink, 2, 0) and same,
                              f'{vw}px：着せ替えは 左よせ（購入を復元・作戦会議に かからない）・3段目は 同じ 大きさ {s}（作戦会議の --pk {q["pk"]}）（左 {round(kl, 1)}・右 {round(kr, 1)}・購入を復元 {round(rs[0], 1)}・札 {ink and round(ink[2], 1)}）')
                        check(s >= 0.6 and s <= 1 and q['hdr'][3] >= max(rs[3], lab[3]), f'{vw}px：大きさ {s}・帯の 中に おさまる')
                if vw == 390:
                    check(q['txt'] == ['購入を', '復元'] and q['lbl'].startswith('購入を復元（'), f'字は「購入を／復元」（{q["txt"]}）')
                    if SHOT: os.makedirs(SHOT, exist_ok=True); pg.screenshot(path=os.path.join(SHOT, 'v285_hdr390.png'), clip={'x': 0, 'y': 0, 'width': 390, 'height': 200})
                    # 押す → App Store に 聞いて 戻す（にせの 取引：ウルトラパック）
                    pg.evaluate("window.__iap.current = [{ id: '9801', originalId: 'o9801', product: 'jp.tengel.app.ultra1', kind: 'unlock', date: new Date().toISOString(), revoked: false }]; 0")
                    own0 = pg.evaluate('TengelWallet.ultra.owned()')
                    pg.evaluate("window.__rsTxt = []; const r = document.getElementById('rsBtn'); new MutationObserver(() => window.__rsTxt.push([...r.querySelectorAll('span')].map(s => s.textContent).join('/'))).observe(r, { subtree: true, characterData: true, childList: true }); 0")
                    pg.evaluate("window.__toasts = []; const t = document.getElementById('toast'); if (t) new MutationObserver(() => window.__toasts.push(t.textContent)).observe(t, { subtree: true, characterData: true, childList: true }); 0")      # テスト版の お知らせと かさなっても 見のがさない
                    pg.locator('#rsBtn').click(); pg.wait_for_timeout(1500)
                    t = ' / '.join(x for x in pg.evaluate('window.__toasts') if '戻したよ' in x) or (pg.locator('#toast').inner_text() if pg.locator('#toast').count() else '')
                    seen = pg.evaluate('window.__rsTxt')
                    check(not own0 and pg.evaluate('TengelWallet.ultra.owned()') and '戻したよ' in t and 'ウルトラパック' in t and '確認/中…' in seen and pg.evaluate("[...document.querySelectorAll('#rsBtn span')].map(s => s.textContent).join('/')") == '購入を/復元' and not pg.evaluate("document.getElementById('rsBtn').disabled"),
                          f'押すと App Store に 聞いて 戻す（ウルトラパック）・聞いて いる 間は「確認／中…」（{t[:40]}・{seen[:3]}）')
                    # ほかの 画面に 購入を復元の ボタンは ない
                    pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(600)
                    pg.locator('#setPoints [data-pt=show][data-v=buy]').click(); pg.wait_for_timeout(400)
                    n_rs = pg.evaluate("() => document.querySelectorAll('[data-pt=restore],[data-pt=ulrestore],[data-ksact=pkrestore],[data-ksact=ulrestore],[data-rbact=restore]').length")
                    txt = pg.evaluate("() => [...document.querySelectorAll('button')].filter(b => b.id !== 'rsBtn' && /購入を復元/.test(b.textContent)).map(b => b.textContent)")
                    check(n_rs == 0 and not txt, f'設定（ポイント・着せ替え・結果ボードカスタム）に 購入を復元の ボタンは ない（{n_rs}・{txt}）')
                    check(pg.locator('#rsBtn').is_visible(), '設定タブでも 上の 帯の 購入を復元は 見える（どの タブでも）')
                if vw == 375:
                    # 購入画面：値段は「4,400円」・買い切りの 字なし・購入を復元 なし（持って いない とき）
                    pg.evaluate("() => { TengelWallet.ultra.guide({ from: 'custom' }); }"); pg.wait_for_timeout(700)      # 閉じるまで 待つ Promise を 返さない
                    gu = pg.evaluate("() => { const o = document.querySelector('#ulOv'); if (!o) return null; return { pr: (o.querySelector('.ulpr') || {}).textContent, buy: (o.querySelector('[data-pt=ulbuy]') || {}).textContent, rs: o.querySelectorAll('[data-pt=ulrestore]').length, btns: [...o.querySelectorAll('.ulcta button')].map(b => b.textContent) }; }")
                    check(gu and gu['pr'] == '4,400円' and gu['buy'] == '4,400円で買う' and gu['rs'] == 0 and gu['btns'] == ['4,400円で買う', 'やめる'], f'①購入画面：上の 札は「4,400円」（買い切りの 字なし）・下は「4,400円で買う」と「やめる」（{gu}）')
                    if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v285_guide.png'))
                    pg.locator('#ulOv [data-ul=no]').click(); pg.wait_for_timeout(300)
                check(not er, f'{vw}px：エラー なし {er[:2]}')
                ctx.close()
            # Web版（__NATIVE が false）：購入を復元の ボタンは 出ない
            ctx = br.new_context(viewport={'width': 390, 'height': 844}); pw = ctx.new_page()
            pw.goto(f'http://localhost:{PORT}/APP/web.html'); pw.wait_for_timeout(1500)
            check(pw.evaluate("!window.__NATIVE && !document.getElementById('rsBtn')"), 'Web版には 購入を復元の ボタンは 出ない')
            ctx.close()
            # テンゲルカードバトルの 結果ボード（見本の ページ：アプリと 同じ CSS・字）
            sys.path.insert(0, os.path.join(W, 'kisekae'))
            import boards as B
            for f in ('kg_tcb_t_board_a.webp', 'kg_tcb_t_board_b.webp', 'kg_tcb_t_board_e.webp'):
                if os.path.exists(os.path.join(UA, f)): shutil.copy(os.path.join(UA, f), srvd)
            FK = 'APP/fonts'
            fks = [f for f in os.listdir(os.path.join(APPD, 'fonts'))] if os.path.isdir(os.path.join(APPD, 'fonts')) else []
            ff = ''.join(f'@font-face{{font-family:"{n}";src:url("{FK}/{fn}");font-weight:{w}}}' for n, fn, w in (('Shippori Mincho B1', 'ShipporiMinchoB1-800.woff2', 800), ('Kaisei Tokumin', 'KaiseiTokumin-800.woff2', 800)) if fn in fks)
            rows = '<li><span class="bt">馬単</span><span class="bc"><span class="n w5">6</span><span class="ar">→</span><span class="n w2">2</span></span><span class="bp">1,230円</span></li>'
            rib = '<div class="zrib"><span class="zt">超大穴</span><span class="n w3">11</span><span>が3連単に！</span></div>'
            items = [('hit', None, ''), ('big', None, ''), ('fz', None, rib), ('fz', 'sgd', rib), ('fz', 'gk', rib), ('miss', None, '')]
            body = ''.join(f'<div class="w">{B.board_html("tcb", k, rows, "1,230円", rib=r, head=hh)}</div>' for k, hh, r in items)
            open(os.path.join(srvd, 'tcb.html'), 'w', encoding='utf-8').write(f'<!doctype html><meta charset="utf-8"><style>{ff}*{{box-sizing:border-box}}body{{margin:0;background:#222;display:flex;flex-wrap:wrap;gap:24px;padding:20px}}\n{B.board_css(["tcb"])}</style>{body}')
            ctx = br.new_context(viewport={'width': 1200, 'height': 900}); pb = ctx.new_page()
            pb.goto(f'http://localhost:{PORT}/tcb.html'); pb.evaluate('document.fonts.ready'); pb.wait_for_timeout(800)
            bd = pb.evaluate("""() => [...document.querySelectorAll('.rb')].map(e => { const a = e.getBoundingClientRect(), b = e.querySelector('.bh'), t = b.getBoundingClientRect(), cs = getComputedStyle(b), z = b.querySelector('.bzx');
              return { k: e.className, t: b.textContent, w: Math.round(a.width), x0: t.left - a.left, x1: t.right - a.left, y0: t.top - a.top, y1: t.bottom - a.top, vis: cs.visibility, fam: cs.fontFamily, clip: cs.webkitBackgroundClip || cs.backgroundClip, fill: cs.webkitTextFillColor,
                bz: z ? getComputedStyle(z).fontFamily : '' }; })""")
            print('    ', [(x['t'], round(x['x0']), round(x['x1']), round(x['y0']), round(x['y1'])) for x in bd])
            check(len(bd) == 6 and all(x['w'] == 350 and x['vis'] == 'visible' and 'Shippori Mincho B1' in x['fam'] for x in bd) and [x['t'] for x in bd] == ['的中！', 'デカ的中!!', 'ど的中！！！', '超神様的中！！！', '神様極的中！！！', 'ハズレ'],
                  '③6つの 結果 ぜんぶ 見出しの 字が 出る（的中！・デカ的中!!・ど的中！！！・超神様的中！！！・神様極的中！！！・ハズレ）')
            check(all(96 <= x['x0'] and x['x1'] <= 254 and 50 <= x['y0'] and x['y1'] <= 114 for x in bd), '③見出しは 冠の 下・2頭の 馬の 間（よこ 98〜252px・たて 50〜114px の 中）')
            check(all({c.strip() for c in x['clip'].split(',')} == {'text'} for x in bd[:5]) and 'text' not in bd[5]['clip'] and all('Kaisei Tokumin' in x['bz'] for x in bd if '！' in x['t']), '③金の 字（字の 形に 切る）・ハズレは 色の 字・全角の「！」は Kaisei Tokumin')
            if SHOT: pb.screenshot(path=os.path.join(SHOT, 'v285_tcb.png'), full_page=True)
            ctx.close()
            br.close()
    finally:
        srv.terminate()

print()
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
sys.exit(1 if fails else 0)
