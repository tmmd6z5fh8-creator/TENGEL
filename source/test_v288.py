# 第4.288版のテスト
#   python3 test_v288.py [code] [app] [srv] [net] [sb] [fig]（なしで ぜんぶ）
#   まさちゃん 2026/12/15 01:27（判定の 下の 人気順位の 表の 写真・「判定へ」の 帯の 写真）
#     「一枚目の画像の人気順のところにカーソルがくると、二枚目の判定に飛ぶテロップが出るようにして！で判定のところは、◯↓矢印が出るようにして！」
#   → 判定の カード（#result）の 中を 判定の 中身（#jcore）と 人気順位の 表（.rankbox：App Store版）に 分けて、
#     下の 帯（#minibar「判定へ」）と 白い 丸の「↓」（#minidn）は 判定の 中身が 見えて いるか で 決める
#   まさちゃん 2026/12/15 08:22（通信対戦の 画面の 写真）「テンゲルカードバトルの通信対戦、決戦宝石ありかなしか選べるようにして！
#     ありの場合は、ありにしている人としかマッチングしない、なしの場合のそうにしてね！」
#   → srv：サーバー（server/battle/core.js）の すぐ 対戦の 待ちを 決戦宝石 ごとに・部屋に 入る ときは 同じ 決まり だけ・op v
#     net：通信対戦の 画面（あり／なし・覚える・すぐ 対戦は 同じ 決まりの 人 とだけ・番号の 部屋・前の サーバー）を にせの サーバー（test_v268_srv.js）と 相手の ボットで
#   まさちゃん 2026/12/15 08:26（時計・電池の 帯に 赤線の 写真）「この赤線のところ、トレーニングセンターやテンゲルカードバトル、推し馬&作成会議、思い出フィギュアとそのページと色合わせて！」
#   → sb：トレーニングセンター・作戦会議（推し馬）・カードバトル・思い出フィギュア を 開いて いる 間は 時計・電池の 帯を その 画面の いちばん 上の 色に（閉じたら いつもの 色）
#   まさちゃん 2026/12/15 01:44（思い出フィギュア ① ロイヤルポニー の 写真 4まい）「一枚目、二枚目の赤丸のところ大理石のデザインに変な金色が入ってる、
#     三枚目の赤丸、大理石のところがグレーになってる。四枚目の赤線のところ、ガタガタで絵が汚いから、表面フラットに綺麗に仕上げて！」
#   → fig：① の 台の 横の 大理石に 金 なし・上の 面と 筒の 上は 白い 大理石（灰色 なし）・うらの 黒い 板と 金の わくの さかいは 角の 丸い 四角 1本
#     （ios/fig_assets：リポジトリに 入れない。第4.286版の 前の 形（作業場の 写し）が あれば 前と くらべる：FIG_BEFORE=<フォルダ>）
#   SHOT=<dir>：写真を 出す
import json, os, re, shutil, subprocess, sys, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
ALLP = ('code', 'app', 'srv', 'net', 'sb', 'fig')
PARTS = [a for a in sys.argv[1:] if a in ALLP] or list(ALLP)
SHOT = os.environ.get('SHOT')
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
src, man, rm = rd('src.html'), rd('manual/content_app.html'), rd('README.md')
ca, co, ks = rd('cb/cb_app.js'), rd('server/battle/core.js'), rd('kisekae.js')
BUILT = {}


def app_build(SRV):
    """アプリの 形（App Store版）を SRV/APP に 作る（1回 だけ）：カードバトル・トレーニングセンター・フィギュアの 絵も"""
    if BUILT.get(SRV): return
    shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
    subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
    env0 = {k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}
    subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(env0, TARGET='app'))
    pth = os.path.join(SRV, 'APP', 'index.html'); page = open(pth, encoding='utf8').read()
    open(pth, 'w', encoding='utf8').write(page.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
    for d in ('cb_assets', 'tc_assets', 'fig_assets'):
        sd = os.path.join(W, 'ios', d)
        if os.path.isdir(sd):
            for f in os.listdir(sd):
                q = os.path.join(SRV, 'APP', f)
                if not os.path.exists(q): shutil.copy(os.path.join(sd, f), q)
    BUILT[SRV] = True

if 'code' in PARTS:
    print('■ 書き方')
    check("const miniEl = () => $('#jcore') || $('#result');" in src and 'function miniObserve() {' in src
          and "const e = es.filter(x => x.target === miniTgt).pop(); if (!e) return;" in src and '    miniTgt = null; miniObserve();' in src
          and "  const r = miniEl().getBoundingClientRect();" in src and "miniIO.observe($('#result'))" not in src,
          '下の 帯・白い 丸の「↓」は 判定の 中身（#jcore）を 見張る（描き直したら 見張り直す・外れた 前の 中身の 知らせは 見ない）')
    check("box.innerHTML = `<div class=\"jcore\" id=\"jcore\">${h}</div>` + (NATIVE_APP ? rankTableHTML(J) : '');" in src
          and "${NATIVE_APP ? '' : `<details class=\"full\"><summary>全STEPを表示（STEP0〜T3）</summary>" in src
          and 'miniObserve(); return;      // 第4.288版：判定が ない ときは 判定の カードを 見張る' in src,
          '判定の カード ＝ 判定の 中身（#jcore）＋ 人気順位の 表（App Store版：中身の 外）・Web版の「全STEPを表示」は 中身の 中（今までどおり）')
    check('上の入力のところと、判定の下の人気順位の表のところでは、代わりに<span class="ui alt">判定へ</span>の帯が出るよ（押すと判定へ戻る）' in man, '説明書：人気順位の 表の ところでも「判定へ」の 帯')
    check('第4.288版' in rm and '#jcore' in rm, 'README：第4.288版')
    print('■ 書き方（通信対戦の 決戦宝石）')
    check("const gmOk = g => g === true;" in co and "const qKey = (e, gm) => 'bq/' + e + (gm ? 'g' : '');" in co and "async v() { return { ok: true, gq: 1 }; }," in co
          and "const mid = newId(), M = newMatch(mid, e, gm, [qd.w, uid], t);" in co and "if (typeof b.gm === 'boolean' && b.gm !== !!d.gm) return { ok: false, why: 'gm', gm: !!d.gm };" in co,
          'core.js：すぐ 対戦の 待ちは 決戦宝石 ごと（なしは 前と 同じ bq/枚数）・試合に 決戦宝石・部屋に 入るは 同じ 決まり だけ（前の 版の アプリは 前と 同じ）・op v')
    check("st.ngm = st.ngm === true;" in ca and 'data-cb="ngon" data-v="1"' in ca and "netCall({ op: 'q', e: n.e, gm: !!n.gm })" in ca and "netCall({ op: 'rc', e: n.e, gm: !!n.gm })" in ca
          and "netCall({ op: 'rj', code, gm })" in ca and "netCall({ op: 'qx', e: n.e, gm: !!n.gm });" in ca and 'const okv = await netGqCheck();' in ca and 'netReset: () => { netOk = null; netGq = null; },' in ca,
          'cb_app.js：決戦宝石 あり／なし（覚える）・すぐ 対戦／番号を 作る／番号で 入る／やめる に 決戦宝石・あり の すぐ 対戦は サーバーの 決まりを 先に 聞く')
    check('<li><b>決戦宝石</b>は「あり／なし」を選べるよ' in ca and '<b>決戦宝石</b>のあり／なしも選べて、同じ決まりの人と対戦' in man, '遊び方（通信対戦）・説明書：決戦宝石 あり／なし・同じ 決まりの 人 とだけ')

if 'app' in PARTS:
    print('■ 判定タブ：人気順位の 表の 所では「判定へ」の 帯・判定の 所では 白い 丸の「↓」')
    from playwright.sync_api import sync_playwright
    FAKE_N = re.search(r'\nFAKE = """(.*?)"""', rd('test_native.py'), re.S).group(1)
    V233 = rd('test_v233.py')
    FORM = eval(re.search(r'\nFORM = (\{.*?\})\n', V233, re.S).group(1))
    DATE_AT = re.search(r'\nDATE_AT = """(.*?)"""', V233, re.S).group(1)

    def gate(pg):
        g = pg.locator('#gate')
        for _ in range(40):
            if not g.count() or g.evaluate('e => e.hidden'): return
            try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
            except Exception: pass
            pg.wait_for_timeout(150)
    srvd = os.path.join(W, 'srv_v288t'); shutil.rmtree(srvd, ignore_errors=True); os.makedirs(srvd)
    subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
    env = dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, TARGET='app', HIST='hist_280.json', DROP='', TENGEL_TEST='1')
    APPD = os.path.join(srvd, 'APP')
    subprocess.run(['python3', 'build_pwa.py', APPD], check=True, stdout=subprocess.DEVNULL, env=env)
    pth = os.path.join(APPD, 'index.html'); h = rd(pth)
    open(pth, 'w', encoding='utf8').write(h.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
    PORT = 8988
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', srvd], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
            ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True, is_mobile=True)
            ctx.add_init_script(DATE_AT); ctx.add_init_script(FAKE_N)
            ctx.add_init_script("if (!sessionStorage.getItem('seeded')) { localStorage.setItem('tengel.form', %s); sessionStorage.setItem('seeded', '1'); }" % json.dumps(json.dumps(FORM, ensure_ascii=False)))
            ctx.expose_binding('__saveBackup', lambda s_, t: None); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False})
            pg = ctx.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:300]))
            pg.goto(f'http://localhost:{PORT}/APP/'); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(1200)
            try: pg.evaluate("() => { const o = document.querySelector('#lgOv [data-lg=ok]'); if (o) o.click(); }")
            except Exception: pass
            pg.wait_for_timeout(500)
            S = """() => { const bar = document.getElementById('minibar'), dn = document.getElementById('minidn'), hd = document.querySelector('header.top').getBoundingClientRect();
              const jc = document.getElementById('jcore'), rk = document.querySelector('#result .rankbox'), rc = document.getElementById('recCard'), col = document.getElementById('fabCol');
              const R = e => e ? e.getBoundingClientRect() : null, j = R(jc), k = R(rk), c = R(rc), cr = R(col);
              return { bar: !bar.hidden, go: (bar.querySelector('.go') || {}).textContent || '', mz: (bar.querySelector('.mz') || {}).textContent || '', dn: !dn.hidden, hd: hd.bottom, ih: innerHeight,
                jT: j && j.top, jB: j && j.bottom, kT: k && k.top, kB: k && k.bottom, cT: c && c.top, col: cr && cr.top,
                inR: !!(jc && jc.parentElement && jc.parentElement.id === 'result'), rkOut: !!(rk && !rk.closest('#jcore')), rows: rk ? rk.querySelectorAll('table.rank tbody tr').length : 0,
                zones: jc ? jc.querySelectorAll('ol.zones li').length : 0 }; }"""

            def put(js):      # ページを 動かして 少し 待つ（見張りの 知らせ・↓の 見直し）
                pg.evaluate(js); pg.wait_for_timeout(700)
                return pg.evaluate(S)
            TOP = "(sel, off) => { const e = document.querySelector(sel), h = document.querySelector('header.top').getBoundingClientRect().bottom; window.scrollTo(0, scrollY + e.getBoundingClientRect()[%s] - h - off); }"
            to_top = lambda sel, off=8: put("() => (%s)('%s', %d)" % (TOP % "'top'", sel, off))
            to_bot = lambda sel, off: put("() => (%s)('%s', %d)" % (TOP % "'bottom'", sel, off))        # sel の 下の はしを 上の 帯の 下 off px に（off px だけ 見える）
            s0 = put('() => window.scrollTo(0, 0)')
            check(s0['inR'] and s0['rkOut'] and s0['rows'] >= 8 and s0['zones'] >= 2, f'判定の カードの 中：判定の 中身（#jcore：ゾーン {s0["zones"]}）と その 下の 人気順位の 表（中身の 外・{s0["rows"]}行）')
            check(s0['bar'] and s0['go'] == '判定へ' and not s0['dn'], 'ページの 上（入力）：「判定へ」の 帯（今までどおり）')
            s1 = to_top('#result')
            check(not s1['bar'] and s1['dn'], f'判定の 所：帯は 出ない・白い 丸の「↓」（買い目の カードは 下：{round(s1["cT"])}px）')
            if SHOT: os.makedirs(SHOT, exist_ok=True); pg.screenshot(path=os.path.join(SHOT, 'v288_judge.png'))
            s2 = to_top('#result .rankbox', 4)
            check(s2['bar'] and s2['go'] == '判定へ' and re.search(r'\d+R 第1 ', s2['mz']) and not s2['dn'] and s2['jB'] <= s2['hd'] + 1,
                  f'人気順位の 表の 所（判定の 中身は 上の 帯の 下）：「判定へ」の 帯（{s2["mz"]}）・↓は 出ない')
            if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v288_rank.png'))
            # まさちゃんの 写真と 同じ 所：表の 下の はし（3連単の 行）が 丸い ボタンの 列の すぐ 上
            lim = (s2['col'] or (s2['ih'] - 140)) - 10
            s3 = put("() => { const y = %d, k = document.querySelector('#result .rankbox').getBoundingClientRect(); window.scrollTo(0, scrollY + k.bottom - y); }" % lim)
            check(s3['bar'] and not s3['dn'] and abs(s3['kB'] - lim) < 3, f'表の 下の はし（{round(s3["kB"])}px）が 丸い ボタンの 列の すぐ 上（まさちゃんの 写真の 所）：「判定へ」の 帯・↓は 出ない')
            pg.locator('#miniBtn').click(); pg.wait_for_timeout(1200); s4 = pg.evaluate(S)
            rt = pg.evaluate("() => document.getElementById('result').getBoundingClientRect().top")
            check(not s4['bar'] and s4['dn'] and 4 <= rt - s4['hd'] <= 12, f'帯を 押す → 判定の 上の はしが 上の 帯の すぐ 下（{round(rt - s4["hd"], 1)}px）→ 帯は 消えて ↓')
            pg.locator('#dnBtn').click(); pg.wait_for_timeout(1200); s5 = pg.evaluate(S)
            check(4 <= s5['cT'] - s5['hd'] <= 12 and not s5['dn'] and s5['bar'], f'↓を 押す → 買い目の カードの 上の はしが 上の 帯の すぐ 下（{round(s5["cT"] - s5["hd"], 1)}px）・人気順位の 表は とばす・帯は「判定へ」')
            # 見えて いる＝48px 以上・見えて いない＝16px より 少ない（その 間は 前の まま）が 判定の 中身で はたらく
            a = to_top('#result'); t1 = to_bot('#jcore', 30)
            check(not a['bar'] and not t1['bar'], '判定の 中身の 下の はし 30px だけ 見える（判定の 所から 来た）：帯は 出ない まま（行ったり 来たり しない）')
            t2 = to_bot('#jcore', 8)
            check(t2['bar'] and not t2['dn'], '判定の 中身が 8px しか 見えない：「判定へ」の 帯')
            t3 = to_bot('#jcore', 30)
            check(t3['bar'], '判定の 中身が 30px（下から 来た）：帯は 出た まま')
            t4 = to_bot('#jcore', 80)
            check(not t4['bar'], '判定の 中身が 80px 見える：帯は 消える')
            pg.evaluate("() => document.querySelector('.tabbar button[data-tab=rec]').click()"); pg.wait_for_timeout(600)
            o = pg.evaluate(S)
            check(not o['bar'] and not o['dn'], 'ほかの タブ（記録）では 帯も ↓ も 出ない')
            pg.evaluate("() => document.querySelector('.tabbar button[data-tab=judge]').click()"); pg.wait_for_timeout(700)
            # 判定を 描き直しても（入力を かえる）見張りは 新しい 中身に つく
            pg.evaluate("() => { document.getElementById('jcore').dataset.old = '1'; }")
            d0 = pg.evaluate("() => { const e = document.getElementById('fDist'); const v = e.value; e.value = String((+v || 1200) + 200); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); return [v, e.value]; }")
            pg.wait_for_timeout(600)
            rep_ = pg.evaluate("() => !!document.getElementById('jcore') && !document.getElementById('jcore').dataset.old")
            r1 = to_top('#result .rankbox', 4); r2 = to_top('#result')
            check(rep_ and r1['bar'] and not r2['bar'] and r2['dn'], f'判定を 描き直した（距離 {d0[0]} → {d0[1]}m・中身を 作り直した {rep_}）あとも 同じ：人気順位の 表＝帯・判定＝↓')
            check(not er, f'エラー なし {er[:2]}')
            b.close()
    finally:
        srv.terminate()

if 'srv' in PARTS:
    print('■ サーバー（core.js を 手元の 入れ物で）：すぐ 対戦の 待ちを 決戦宝石 ごとに・部屋は 同じ 決まり だけ')
    JS = r"""
const S = process.argv[2];
global.CBRules = require(S + '/cb/cb_rules.js');
const R = global.CBRules, N = require(S + '/cb/cb_net.js'), B = require(S + '/server/battle/core.js');
let T = 1e12; const now = () => T;
const store = B.memStore(), core = B.make({ store, R, N, now });
const A = 'uidAAAAAAAAAAAA', Bu = 'uidBBBBBBBBBBBB', Cu = 'uidCCCCCCCCCCCC', Du = 'uidDDDDDDDDDDDD';
const out = [], ok = (c, l) => out.push([!!c, l]);
(async () => {
  const v = await core.handle(A, { op: 'v' }); ok(v.ok && v.gq === 1, 'op v：{ gq: 1 }');
  const r1 = await core.handle(A, { op: 'q', e: 5, gm: true }); ok(r1.wait && r1.gm === true, 'A：5枚・あり → 待つ');
  const r2 = await core.handle(Bu, { op: 'q', e: 5, gm: false }); ok(r2.wait && r2.gm === false, 'B：5枚・なし → A（あり）とは つながらず 待つ');
  const r3 = await core.handle(Cu, { op: 'q', e: 5 }); ok(!!r3.mid && r3.gm === false, 'C（前の 版の アプリ：gm を 送らない）＝なし → B と つながる');
  const M1 = JSON.parse(store.m.get('bt/' + r3.mid).j); ok(M1.gm === false && M1.u[0] === Bu && M1.u[1] === Cu, 'B×C の 試合は 決戦宝石 なし');
  const r4 = await core.handle(Du, { op: 'q', e: 5, gm: true }); ok(!!r4.mid && r4.gm === true, 'D：5枚・あり → A と つながる');
  const M2 = JSON.parse(store.m.get('bt/' + r4.mid).j); ok(M2.gm === true && M2.u[0] === A && M2.u[1] === Du, 'A×D の 試合は 決戦宝石 あり');
  const r5 = await core.handle(A, { op: 'q', e: 5, gm: true }); ok(r5.mid === r4.mid && r5.me === 0, 'A が もう一度 聞く → 同じ 試合（席 0）');
  const r6 = await core.handle(A, { op: 'q', e: 5, gm: false }); ok(!r6.mid, 'A が なし で 聞く → あり の 試合は 返さない');
  const hello = { t: 'hello', v: N.PROTO, dz: { b: '', f: {} } };
  for (const u of [A, Du]) await core.handle(u, { op: 's', mid: r4.mid, m: JSON.stringify(hello), k: 0 });
  for (const u of [A, Du]) await core.handle(u, { op: 's', mid: r4.mid, m: JSON.stringify({ t: 'join', stake: { e: 5, w: 10 } }), k: 0 });
  const M3 = JSON.parse(store.m.get('bt/' + r4.mid).j);
  ok(M3.gs === 'play' && M3.S.p[0].gems.length === 5 && M3.S.p[1].gems.length === 5 && M3.S.gpub, 'あり の 試合：配ると 2人とも 宝石 5つ（おたがいに 見える）');
  await core.handle(A, { op: 'qx', e: 5, gm: false }); ok(store.m.get('bq/5').w !== A, 'A：なし の 待ちを やめる');
  T += 60000;
  const q1 = await core.handle(Bu, { op: 'q', e: 10, gm: true }); ok(q1.wait, 'B：10枚・あり → 待つ');
  await core.handle(Bu, { op: 'qx', e: 10, gm: false }); ok(store.m.get('bq/10g').w === Bu, 'なし で やめても あり の 待ちは そのまま');
  await core.handle(Bu, { op: 'qx', e: 10, gm: true }); ok(store.m.get('bq/10g').w === '', 'あり で やめる → あり の 待ちから 消える');
  const rc = await core.handle(A, { op: 'rc', e: 15, gm: true }); ok(rc.ok && /^\d{6}$/.test(rc.code), '部屋（あり）を 作る → 6けたの 番号');
  const j1 = await core.handle(Bu, { op: 'rj', code: rc.code, gm: false }); ok(!j1.ok && j1.why === 'gm' && j1.gm === true, 'なし の 人は 入れない（why gm・部屋は あり）');
  const d1 = store.m.get('br/' + rc.code); ok(d1 && d1.mid === '', '部屋は そのまま（まだ だれも 入って いない）');
  const j2 = await core.handle(Cu, { op: 'rj', code: rc.code }); ok(j2.ok && j2.gm === true && !!j2.mid, '前の 版の アプリ（gm を 送らない）は 前と 同じ：部屋の 決まりで 入れる');
  const rc2 = await core.handle(A, { op: 'rc', e: 15, gm: false });
  const j3 = await core.handle(Du, { op: 'rj', code: rc2.code, gm: true }); ok(!j3.ok && j3.why === 'gm' && j3.gm === false, 'なし の 部屋に あり の 人は 入れない');
  const j4 = await core.handle(Bu, { op: 'rj', code: rc2.code, gm: false }); ok(j4.ok && j4.gm === false, 'なし の 部屋に なし の 人は 入れる');
  const bad = await core.handle(A, { op: 'q', e: 5, gm: 'yes' }); ok(bad.wait && bad.gm === false && store.m.get('bq/5').w === A, 'gm が おかしな 形 → なし');
  console.log(JSON.stringify(out));
})();
"""
    tmp = os.path.join(W, 'srv_v288_core.js'); open(tmp, 'w', encoding='utf8').write(JS)
    try:
        o = subprocess.run(['node', tmp, W], capture_output=True, text=True, timeout=120)
        res = json.loads(o.stdout.strip().splitlines()[-1]) if o.stdout.strip() else []
    finally:
        os.remove(tmp)
    check(len(res) == 21, f'サーバーの ためし {len(res)} こ（{o.stderr[-200:]}）')
    for c, l in res: check(c, l)
    o2 = subprocess.run(['node', 'test_battle.js'], capture_output=True, text=True, timeout=300)
    check(o2.returncode == 0 and 'ぜんぶ OK' in o2.stdout, 'test_battle.js（前からの サーバーの ためし）：ぜんぶ OK')

if 'net' in PARTS:
    print('■ 通信対戦の 画面：決戦宝石 あり／なし（にせの サーバー・相手の ボット）')
    import urllib.request
    from playwright.sync_api import sync_playwright
    sys.path.insert(0, os.path.join(W, 'kisekae'))
    from toys_for_test import open_toys
    SRV = os.path.join(W, 'srv_v288n'); PORT = 8869; BASE = f'http://localhost:{PORT}'; APP = BASE + '/APP/'
    app_build(SRV)
    UID = 'uidAAAAAAAAAAAAAAAAAAAAAA'
    # にせの アプリ側（test_v268.py と 同じ）：「server」の「battle」は にせの サーバーへ。window.__oldsrv＝前の サーバー（op v が ない）の まね
    FAKE = ("""
window.__NATIVE_INFO = { version: '1.0', build: '7', device: 'phone' };
window.__marks = {}; window.__calls = []; window.__oldsrv = false;
window.webkit = { messageHandlers: { tengel: { postMessage: function (m) {
  var P = m.payload || {}, val = true;
  if (m.name === 'notify') val = P.op === 'status' ? { ok: true, auth: 'notDetermined' } : P.op === 'opened' ? { ok: true, opened: null } : { ok: true, list: [], scheduled: 0, auth: 'notDetermined' };
  if (m.name === 'iap') val = P.op === 'products' ? { ok: true, products: [] } : { ok: true, list: [], current: [], unfinished: [], active: [] };
  if (m.name === 'marker') { var k = P.key || 'm', M = window.__marks; if (P.op === 'set') { M[k] = P.value || '1'; val = { ok: true }; } else if (P.op === 'del') { delete M[k]; val = { ok: true }; } else val = { ok: true, has: k in M, value: M[k] }; }
  if (m.name === 'zoom') val = { zoom: 1, pinch: false };
  if (m.name === 'friend') val = { ok: true };
  if (m.name === 'room') val = { ok: false, why: 'op' };
  if (m.name === 'server') {
    if (P.op === 'battle') {
      window.__calls.push(P.b && P.b.op + (P.b && 'gm' in P.b ? ':' + P.b.gm : ''));
      if (window.__oldsrv && P.b && P.b.op === 'v') { setTimeout(function () { window.__nativeReply(m.id, true, { ok: true, status: 200, r: { ok: false, why: 'op' } }); }, 10); return; }
      fetch('/fakeapi', { method: 'POST', body: JSON.stringify({ u: '%UID%', b: P.b }) })
        .then(function (r) { return r.json().then(function (j) { window.__nativeReply(m.id, true, { ok: r.status === 200, status: r.status, r: j }); }); })
        .catch(function () { window.__nativeReply(m.id, true, { ok: false, why: 'net' }); });
      return;
    }
    val = P.op === 'info' ? { ok: true, on: true, uid: '%UID%', p: 'demo', bt: true } : { ok: false, why: 'op' };
  }
  setTimeout(function () { window.__nativeReply(m.id, true, val); }, 10);
} } } };
""").replace('%UID%', UID)
    GATE_GONE = "() => { const g = document.querySelector('#gate'); return !g || g.hidden || getComputedStyle(g).display === 'none'; }"

    def bot(o, t=40):
        req = urllib.request.Request(BASE + '/bot', data=json.dumps(o).encode(), method='POST', headers={'Content-Type': 'application/json'})
        return json.loads(urllib.request.urlopen(req, timeout=t).read())

    NET = "() => { const s = document.querySelector('#cbOv .cbnet'); return s ? s.innerText.replace(/\\s+/g, ' ').trim() : ''; }"
    SEG = "() => [...document.querySelectorAll('#cbOv .cbnet [data-cb=ngon]')].map(b => b.textContent + (b.classList.contains('on') ? '*' : '') + (b.getAttribute('aria-pressed') === 'true' ? 'p' : ''))"
    srv = subprocess.Popen(['node', 'test_v268_srv.js', SRV, str(PORT)], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    assert 'ready' in srv.stdout.readline()
    try:
        with sync_playwright() as p:
            br = p.chromium.launch()
            ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo')
            ctx.add_init_script(FAKE); errs = []
            pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto(APP); pg.wait_for_timeout(1500)
            if pg.locator('#gateGo').count(): pg.click('#gateGo'); pg.wait_for_timeout(700)
            pg.wait_for_function(GATE_GONE, timeout=10000); pg.wait_for_timeout(400)
            pg.evaluate("() => { document.documentElement.style.setProperty('--top-inset', '47px'); document.documentElement.style.setProperty('--bottom-inset', '34px'); }")
            open_toys(pg, ('cb',)); pg.locator('#cbFab .fabi').click()
            pg.wait_for_function("() => !!window.CBApp && !!document.querySelector('#cbOv.on') && CBApp._t.screen === 'menu'", timeout=30000)
            pg.evaluate("() => { CBApp._t.speed(0.05); CBApp._guard = 0; CBApp._limit = 0; CBApp._netEvery = 120; CBApp._netLost = 1500; const s = CBApp._t.state; s.coin = 100; CBApp._t.save(); }")
            pg.locator('#cbOv .cbmenu [data-cb=net]').click(); pg.wait_for_timeout(400)
            t0, g0 = pg.evaluate(NET), pg.evaluate(SEG)
            check('決戦宝石' in t0 and g0 == ['なし*p', 'あり'] and 'すぐ対戦 同じ枚数・決戦宝石なしの人と' in t0 and not pg.locator('#cbOv .cbnet .gl5').count(),
                  f'はじめは 決戦宝石「なし」（参加コインの 下）・すぐ対戦は「同じ枚数・決戦宝石なしの人と」（{g0}）')
            if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v288_net_nashi.png'))
            pg.locator('#cbOv .cbnet [data-cb=ngon][data-v="1"]').click(); pg.wait_for_timeout(200)
            t1, g1 = pg.evaluate(NET), pg.evaluate(SEG); gl = pg.locator('#cbOv .cbnet .gl5 img').count()
            st1 = pg.evaluate("() => CBApp._t.state.ngm")
            check(g1 == ['なし', 'あり*p'] and gl == 5 and st1 is True and 'すぐ対戦 同じ枚数・決戦宝石ありの人と' in t1, f'「あり」→ 5つの 宝石の 絵・すぐ対戦は「決戦宝石ありの人と」・覚える（{g1}・絵 {gl}・{st1}）')
            lay = pg.evaluate("() => { const b = [...document.querySelectorAll('#cbOv .cbnet .cbstk .blk')], r = e => e.getBoundingClientRect(), q = document.querySelector('#cbOv .cbnet [data-cb=netq]');"
                              " const s = document.querySelector('#cbOv .cbnet'); return { n: b.length, gap: r(b[1]).top - r(b[0]).bottom, w: [r(b[0]).width, r(b[1]).width], qb: r(q).bottom, sh: s.scrollHeight, ch: s.clientHeight, vh: innerHeight }; }")
            check(lay['n'] == 2 and 0 <= lay['gap'] <= 14 and abs(lay['w'][0] - lay['w'][1]) < 1, f'参加コインと 決戦宝石の 箱は 同じ 幅で 上下に（すき間 {lay["gap"]}px）')
            if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v288_net_ari.png'))
            # 閉じて 開き直しても あり
            pg.locator('#cbOv .cbnet [data-cb=netx]').click(); pg.wait_for_timeout(200); pg.locator('#cbOv .cbmenu [data-cb=net]').click(); pg.wait_for_timeout(300)
            check(pg.evaluate(SEG) == ['なし', 'あり*p'], '閉じて 開き直しても「あり」のまま')

            print('■ すぐ対戦（あり）：あり の 人 とだけ（なし の 人とは つながらない）')
            pg.locator('#cbOv .cbnet [data-cb=nete][data-n="10"]').click(); pg.wait_for_timeout(100)
            pg.evaluate("() => { window.__calls = []; }")
            pg.locator('#cbOv .cbnet [data-cb=netq]').click(); pg.wait_for_timeout(700)
            w1 = pg.evaluate("() => ({ t: document.querySelector('#cbOv .cbnet').innerText.replace(/\\s+/g, ' '), calls: window.__calls.slice() })")
            check(w1['calls'][:2] == ['v', 'q:true'] and '決戦宝石あり（2人とも5つ）' in w1['t'] and '同じ10枚で、決戦宝石ありをえらんだ人が来たら始まるよ' in w1['t'],
                  f'「すぐ対戦」→ サーバーの 決まりを 聞いて（v）→ あり で さがす（{w1["calls"][:3]}）・画面に「決戦宝石あり」')
            if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v288_net_wait_ari.png'))
            bot({'do': 'new'}); rb = bot({'do': 'q', 'e': 10, 'gm': False, 'tries': 8})
            still = pg.evaluate("() => CBApp._t.screen === 'net' && !!CBApp._t.net && CBApp._t.net.step === 'q'")
            check(not rb.get('mid') and still, f'なし の 相手（同じ 10枚）とは つながらない（相手：{rb.get("why")}・こちらは さがした まま）')
            bot({'do': 'new'}); r2 = bot({'do': 'q', 'e': 10, 'gm': True})
            pg.wait_for_function("() => CBApp._t.screen === 'game' && CBApp._t.match && CBApp._t.match.kind === 'net' && CBApp._t.view && CBApp._t.idle", timeout=30000)
            v = pg.evaluate("() => { const v = CBApp._t.view; return { me: v.my && v.my.gem ? v.my.gem.list.length : 0, op: v.op && v.op.gem ? v.op.gem.list.length : 0, gm: CBApp._t.match.gm || null }; }")
            dc = bot({'do': 'doc', 'mid': r2.get('mid')})
            check(r2.get('mid') and dc['M']['gm'] is True and dc['M']['gems'] == [5, 5] and v['me'] == 5 and v['op'] == 5,
                  f'あり の 相手と つながる → 決戦宝石ありの 対戦（サーバー：{dc["M"]["gm"]}・{dc["M"]["gems"]}／画面：自分 {v["me"]}つ・相手 {v["op"]}つ）')
            if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v288_net_game_ari.png'))
            if pg.locator('#cbOv .cbmod.cbask [data-cb=askpeek]').count(): pg.locator('#cbOv .cbmod.cbask [data-cb=askpeek]').click(); pg.wait_for_timeout(100)
            pg.locator('#cbOv .cbtop [data-cb=quit]').click(); pg.wait_for_timeout(150); pg.locator('#cbOv .cbmod [data-cb=quitgo]').click(); pg.wait_for_timeout(600)
            bot({'do': 'stop'})

            print('■ すぐ対戦（なし）：なし の 人 とだけ')
            pg.locator('#cbOv .cbmenu [data-cb=net]').click(); pg.wait_for_timeout(300)
            pg.locator('#cbOv .cbnet [data-cb=ngon][data-v="0"]').click(); pg.wait_for_timeout(100)
            pg.locator('#cbOv .cbnet [data-cb=nete][data-n="5"]').click(); pg.evaluate("() => { window.__calls = []; }")
            pg.locator('#cbOv .cbnet [data-cb=netq]').click(); pg.wait_for_timeout(600)
            c2 = pg.evaluate("() => window.__calls.slice()")
            bot({'do': 'new'}); rb2 = bot({'do': 'q', 'e': 5, 'gm': True, 'tries': 8})
            check(c2[:1] == ['q:false'] and not rb2.get('mid'), f'なし で さがす（v は 聞かない：{c2[:2]}）→ あり の 相手とは つながらない')
            bot({'do': 'new'}); r3 = bot({'do': 'q', 'e': 5, 'gm': False})
            pg.wait_for_function("() => CBApp._t.screen === 'game' && CBApp._t.match && CBApp._t.match.kind === 'net' && CBApp._t.view && CBApp._t.idle", timeout=30000)
            v3 = pg.evaluate("() => { const v = CBApp._t.view; return { me: v.my && v.my.gem ? v.my.gem.list.length : 0, op: v.op && v.op.gem ? v.op.gem.list.length : 0 }; }")
            dc3 = bot({'do': 'doc', 'mid': r3.get('mid')})
            check(r3.get('mid') and dc3['M']['gm'] is False and v3 == {'me': 0, 'op': 0}, f'なし の 相手と つながる → 決戦宝石なしの 対戦（{dc3["M"]["gm"]}・{v3}）')
            if pg.locator('#cbOv .cbmod.cbask [data-cb=askpeek]').count(): pg.locator('#cbOv .cbmod.cbask [data-cb=askpeek]').click(); pg.wait_for_timeout(100)
            pg.locator('#cbOv .cbtop [data-cb=quit]').click(); pg.wait_for_timeout(150); pg.locator('#cbOv .cbmod [data-cb=quitgo]').click(); pg.wait_for_timeout(600)
            bot({'do': 'stop'})

            print('■ 番号を作る（あり）・番号で入る（同じ 決まり だけ）')
            pg.locator('#cbOv .cbmenu [data-cb=net]').click(); pg.wait_for_timeout(300)
            pg.locator('#cbOv .cbnet [data-cb=ngon][data-v="1"]').click(); pg.locator('#cbOv .cbnet [data-cb=nete][data-n="15"]').click()
            pg.evaluate("() => { window.__calls = []; }")
            pg.locator('#cbOv .cbnet [data-cb=netrc]').click()
            pg.wait_for_function("() => /番号を作ったよ/.test(document.querySelector('#cbOv .cbnet').innerText)", timeout=10000)
            t4 = pg.evaluate(NET); code = pg.evaluate("() => CBApp._t.net.code"); c4 = pg.evaluate("() => window.__calls.slice()")
            check('決戦宝石あり（2人とも5つ）' in t4 and '決戦宝石を「あり」にして' in t4 and c4[:1] == ['rc:true'], f'番号の 部屋（あり）：画面に「決戦宝石あり」・友達への 案内（{c4[:2]}）')
            if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v288_net_room_ari.png'))
            bot({'do': 'new'}); j1 = bot({'do': 'rj', 'code': code, 'gm': False})
            check(not j1.get('ok') and j1.get('why') == 'gm', f'なし の 人は 入れない（{j1.get("why")}）')
            j2 = bot({'do': 'rj', 'code': code, 'gm': True})
            pg.wait_for_function("() => CBApp._t.screen === 'game' && CBApp._t.match && CBApp._t.match.kind === 'net' && CBApp._t.view && CBApp._t.idle", timeout=30000)
            v4 = pg.evaluate("() => { const v = CBApp._t.view; return { me: v.my && v.my.gem ? v.my.gem.list.length : 0, op: v.op && v.op.gem ? v.op.gem.list.length : 0 }; }")
            check(j2.get('mid') and v4 == {'me': 5, 'op': 5}, f'あり の 人は 入れる → 決戦宝石ありの 対戦（{v4}）')
            if pg.locator('#cbOv .cbmod.cbask [data-cb=askpeek]').count(): pg.locator('#cbOv .cbmod.cbask [data-cb=askpeek]').click(); pg.wait_for_timeout(100)
            pg.locator('#cbOv .cbtop [data-cb=quit]').click(); pg.wait_for_timeout(150); pg.locator('#cbOv .cbmod [data-cb=quitgo]').click(); pg.wait_for_timeout(600)
            bot({'do': 'stop'})
            # 番号で 入る：決まりが ちがう → 知らせ（入らない）→ 戻って かえる → 入れる（「この部屋の決まり」に 決戦宝石あり）
            bot({'do': 'new'}); rc = bot({'do': 'rc', 'e': 5, 'gm': True})
            pg.locator('#cbOv .cbmenu [data-cb=net]').click(); pg.wait_for_timeout(300)
            pg.locator('#cbOv .cbnet [data-cb=ngon][data-v="0"]').click(); pg.wait_for_timeout(100)
            pg.locator('#cbOv .cbnet [data-cb=netrj]').click(); pg.wait_for_timeout(200)
            t5a = pg.evaluate(NET)
            for ch in rc['code']: pg.locator(f'#cbOv .cbnet [data-nkey="{ch}"]').click()
            pg.locator('#cbOv .cbnet [data-nkey=go]').click(); pg.wait_for_timeout(800)
            t5 = pg.evaluate(NET); stp = pg.evaluate("() => CBApp._t.net && CBApp._t.net.step")
            check('決戦宝石なし' in t5a and stp == 'rj' and 'この番号の部屋は決戦宝石ありだよ。「← 戻る」で決戦宝石を「あり」にしてから入ってね' in t5,
                  f'なし で あり の 部屋に 入る → 入らずに 知らせ（番号を 入れる 画面に「決戦宝石なし」）')
            if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v288_net_join_ng.png'))
            pg.locator('#cbOv .cbnet [data-cb=netx]').click(); pg.wait_for_timeout(200)
            pg.locator('#cbOv .cbnet [data-cb=ngon][data-v="1"]').click(); pg.wait_for_timeout(100)
            pg.locator('#cbOv .cbnet [data-cb=netrj]').click(); pg.wait_for_timeout(200)
            for ch in rc['code']: pg.locator(f'#cbOv .cbnet [data-nkey="{ch}"]').click()
            pg.locator('#cbOv .cbnet [data-nkey=go]').click()
            pg.wait_for_function("() => { const m = document.querySelector('#cbOv .cbmod.on'); return m && /この部屋の決まり/.test(m.innerText); }", timeout=15000)
            ja = pg.evaluate("() => document.querySelector('#cbOv .cbmod.on').innerText.replace(/\\s+/g, ' ')")
            check('決戦宝石あり' in ja and '参加コイン 5枚' in ja, f'あり に して 入る → 「この部屋の決まり」に 決戦宝石あり（{ja[:60]}）')
            pg.locator('#cbOv .cbmod [data-cb=joinno]').click(); pg.wait_for_timeout(600)
            bot({'do': 'stop'})

            print('■ 前の サーバー（op v が ない）：あり の すぐ対戦は 使わない')
            pg.evaluate("() => { window.__oldsrv = true; CBApp._t.netReset(); window.__calls = []; }")
            if pg.evaluate("() => CBApp._t.screen") != 'menu': pg.evaluate("() => CBApp._t.menu()"); pg.wait_for_timeout(300)
            pg.locator('#cbOv .cbmenu [data-cb=net]').click(); pg.wait_for_timeout(300)
            pg.locator('#cbOv .cbnet [data-cb=ngon][data-v="1"]').click(); pg.locator('#cbOv .cbnet [data-cb=netq]').click(); pg.wait_for_timeout(600)
            t6 = pg.evaluate(NET); c6 = pg.evaluate("() => window.__calls.slice()"); st6 = pg.evaluate("() => CBApp._t.net && CBApp._t.net.step")
            check(c6 == ['v'] and st6 == 'pick' and 'いまは決戦宝石ありのすぐ対戦を使えないよ（準備中）' in t6, f'前の サーバー：さがさない（{c6}）・「準備中」の 知らせ')
            pg.locator('#cbOv .cbnet [data-cb=ngon][data-v="0"]').click(); pg.evaluate("() => { window.__calls = []; }")
            pg.locator('#cbOv .cbnet [data-cb=netq]').click(); pg.wait_for_timeout(500)
            c7 = pg.evaluate("() => window.__calls.slice()")
            check(c7[:1] == ['q:false'], f'前の サーバーでも なし は いつもどおり さがす（{c7[:2]}）')
            pg.locator('#cbOv .cbnet [data-cb=netx]').click(); pg.wait_for_timeout(300)
            check(not errs, f'エラー なし {errs[:2]}')
            br.close()
    finally:
        srv.terminate()

if 'code' in PARTS:
    print('■ 書き方（時計・電池の 帯）')
    check("{ sel: '#cbOv', c: [17, 19, 31, 1] }," in ks and "{ sel: '#fgOv', c: [25, 16, 10, 1] }," in ks and "{ sel: '#tcOv', c: [42, 29, 18, 1] }," in ks
          and "{ sel: '#planHost #tcPlan', dim: [30, 18, 6, 0.55] }" in ks and "if (ov) { const oc = ov.c ? ov.c : sbMix(ov.dim, c); return { color: sbHex(oc), light: sbLight(oc, null) }; }" in ks
          and "['#cbOv', '#fgOv', '#tcOv', '#ymOv', '#planHost', '#tcPlan'].forEach(q => {" in ks,      # 第4.327版：判定の演出（#ymOv）も
          'kisekae.js：開いて いる 画面（カードバトル・フィギュア・トレーニングセンター・作戦会議）の 上の 色・開く／閉じるで はかり直す')

if 'sb' in PARTS:
    print('■ 時計・電池の 帯：トレーニングセンター・作戦会議（推し馬）・カードバトル・思い出フィギュア の 上の 色に（閉じたら いつもの 色）')
    from playwright.sync_api import sync_playwright
    sys.path.insert(0, os.path.join(W, 'kisekae'))
    from toys_for_test import open_toys
    import numpy as np
    from PIL import Image
    SRV = os.path.join(W, 'srv_v288n'); PORT = 8870
    app_build(SRV)
    FAKE = """
window.__NATIVE_INFO = { version: '1.0', build: '7', device: 'phone' };
window.__marks = {}; window.__sb = [];
window.webkit = { messageHandlers: { tengel: { postMessage: function (m) {
  var P = m.payload || {}, val = true;
  if (m.name === 'statusBar') { window.__sb.push(P); val = { ok: true }; }
  if (m.name === 'notify') val = P.op === 'status' ? { ok: true, auth: 'notDetermined' } : P.op === 'opened' ? { ok: true, opened: null } : { ok: true, list: [], scheduled: 0, auth: 'notDetermined' };
  if (m.name === 'iap') val = P.op === 'products' ? { ok: true, products: [] } : { ok: true, list: [], current: [], unfinished: [], active: [] };
  if (m.name === 'marker') { var k = P.key || 'm', M = window.__marks; if (P.op === 'set') { M[k] = P.value || '1'; val = { ok: true }; } else if (P.op === 'del') { delete M[k]; val = { ok: true }; } else val = { ok: true, has: k in M, value: M[k] }; }
  if (m.name === 'zoom') val = { zoom: 1, pinch: false };
  if (m.name === 'friend') val = { ok: true };
  if (m.name === 'room') val = { ok: false, why: 'op' };
  if (m.name === 'server') val = P.op === 'info' ? { ok: true, on: true, uid: 'uidAAAAAAAAAAAAAAAAA', p: 'demo', bt: true } : { ok: false, why: 'op' };
  setTimeout(function () { window.__nativeReply(m.id, true, val); }, 10);
} } } };
"""
    GATE_GONE = "() => { const g = document.querySelector('#gate'); return !g || g.hidden || getComputedStyle(g).display === 'none'; }"
    LAST = "() => { const a = window.__sb || []; return a.length ? Object.assign({ n: a.length }, a[a.length - 1]) : null; }"
    hx = lambda c: '#' + ''.join(f'{int(round(v)):02X}' for v in c[:3])
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)

    def boot(pg):
        pg.goto(f'http://localhost:{PORT}/APP/'); pg.wait_for_timeout(1500)
        if pg.locator('#gateGo').count(): pg.click('#gateGo'); pg.wait_for_timeout(700)
        pg.wait_for_function(GATE_GONE, timeout=15000); pg.wait_for_timeout(500)

    def top_row(pg, name):
        p_ = os.path.join(SHOT or SRV, f'v288_sb_{name}.png'); pg.screenshot(path=p_)
        a = np.asarray(Image.open(p_).convert('RGB')).astype(float)[0]
        n = a.shape[0]; mid = a[n // 2 - 40:n // 2 + 40]
        return [float(v) for v in np.median(mid, 0)]

    def near(c, hexs, tol):
        h = [int(hexs[i:i + 2], 16) for i in (1, 3, 5)]
        return max(abs(c[i] - h[i]) for i in range(3)) <= tol

    try:
        with sync_playwright() as p:
            br = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
            ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo')
            ctx.add_init_script(FAKE); errs = []
            pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            boot(pg); open_toys(pg, ('cb', 'drop'))
            pg.wait_for_timeout(300); base = pg.evaluate(LAST); hd = top_row(pg, 'main')
            check(base and base['color'] == '#16203D' and base['light'] is True and near(hd, base['color'], 2), f'はじめ：いつもの テーマの 上の 帯の 色（{base}）')
            # トレーニングセンター
            pg.evaluate("() => window.TCOpen()"); pg.wait_for_function("() => { const o = document.querySelector('#tcOv'); return o && o.classList.contains('on'); }", timeout=30000)
            pg.wait_for_timeout(2500); s1 = pg.evaluate(LAST); r1 = top_row(pg, 'tc')
            check(s1['color'] == '#2A1D12' and s1['light'] is True and near(r1, s1['color'], 3), f'トレーニングセンター：{s1["color"]}（描いた 上の 行 {hx(r1)}）・字は 白')
            pg.evaluate("() => window.TCApp.close()"); pg.wait_for_timeout(400); s1b = pg.evaluate(LAST)
            check(s1b['color'] == '#16203D', f'閉じる → いつもの 色（{s1b["color"]}）')
            # 作戦会議・推し馬
            pg.evaluate("() => window.TCPlanOpen()"); pg.wait_for_function("() => window.TCPlan && TCPlan.isOpen()", timeout=30000); pg.wait_for_timeout(800)
            s2 = pg.evaluate(LAST); r2 = top_row(pg, 'plan')
            want = hx([0.55 * a_ + 0.45 * b_ for a_, b_ in zip((30, 18, 6), (22, 32, 61))])
            check(s2['color'] == want and near(r2, s2['color'], 4), f'作戦会議：上の 帯の 色に うすい 茶色の 幕（{s2["color"]}＝{want}・描いた 上の 行 {hx(r2)}）')
            pg.evaluate("() => TCPlan.close()"); pg.wait_for_timeout(400); s2b = pg.evaluate(LAST)
            check(s2b['color'] == '#16203D', f'作戦会議を 閉じる → いつもの 色（{s2b["color"]}）')
            pg.evaluate("() => window.TCPlanOpen({ oshi: true })"); pg.wait_for_function("() => window.TCPlan && TCPlan.isOpen()", timeout=30000); pg.wait_for_timeout(600)
            s3 = pg.evaluate(LAST)
            check(s3['color'] == want, f'推し馬（作戦会議の 推し馬の 欄）：{s3["color"]}')
            pg.evaluate("() => TCPlan.close()"); pg.wait_for_timeout(400)
            # カードバトル（メニュー・通信対戦・遊び方 … どの ページも 同じ）
            pg.locator('#cbFab .fabi').click()
            pg.wait_for_function("() => !!window.CBApp && !!document.querySelector('#cbOv.on') && CBApp._t.screen === 'menu'", timeout=30000); pg.wait_for_timeout(600)
            s4 = pg.evaluate(LAST); r4 = top_row(pg, 'cb')
            pg.locator('#cbOv .cbmenu [data-cb=net]').click(); pg.wait_for_timeout(500); r4b = top_row(pg, 'cb_net'); s4b = pg.evaluate(LAST)
            check(s4['color'] == '#11131F' and s4['light'] is True and near(r4, s4['color'], 3) and near(r4b, s4['color'], 3) and s4b['color'] == '#11131F',
                  f'カードバトル：{s4["color"]}（メニュー {hx(r4)}・通信対戦 {hx(r4b)}）')
            pg.evaluate("() => CBApp.close()"); pg.wait_for_timeout(400); s4c = pg.evaluate(LAST)
            check(s4c['color'] == '#16203D', f'カードバトルを 閉じる → いつもの 色（{s4c["color"]}）')
            # 思い出フィギュア（ブース・作る）
            src_f = open(os.path.join(W, 'test_fig.py'), encoding='utf8').read(); SEED = src_f.split('SEED = """')[1].split('"""')[0]
            pg.evaluate(SEED); pg.wait_for_timeout(300)
            pg.evaluate("() => window.TengelFig.booth()"); pg.wait_for_function("() => { const o = document.querySelector('#fgOv'); return o && o.classList.contains('on'); }", timeout=30000)
            pg.wait_for_timeout(2000); s5 = pg.evaluate(LAST); r5 = top_row(pg, 'fig')
            check(s5['color'] == '#19100A' and near(r5, s5['color'], 3), f'思い出フィギュア：{s5["color"]}（描いた 上の 行 {hx(r5)}）')
            pg.evaluate("() => FigApp.close()"); pg.wait_for_timeout(400); s5b = pg.evaluate(LAST)
            check(s5b['color'] == '#16203D', f'フィギュアを 閉じる → いつもの 色（{s5b["color"]}）')
            # 着せ替えの テーマ（明るい 上の 帯）でも：作戦会議は その 色に 幕・閉じたら その テーマの 色
            th = pg.evaluate("""async () => { const K = window.TengelKisekae; if (!K || !K.list) return null;
              const L = K.list().filter(t => t.id !== 'default'); for (const t of L) { await K.apply(t.id); await new Promise(r => setTimeout(r, 120));
                const s = (window.__sb || []).slice(-1)[0]; if (s && !s.light) return { id: t.id, s }; } return null; }""")
            if th:
                c0 = th['s']['color']; cr = [int(c0[i:i + 2], 16) for i in (1, 3, 5)]
                pg.evaluate("() => window.TCPlanOpen()"); pg.wait_for_function("() => window.TCPlan && TCPlan.isOpen()", timeout=30000); pg.wait_for_timeout(600)
                s6 = pg.evaluate(LAST); r6 = top_row(pg, 'plan_light'); want6 = hx([0.55 * a_ + 0.45 * b_ for a_, b_ in zip((30, 18, 6), cr)])
                pg.evaluate("() => TCPlan.close()"); pg.wait_for_timeout(400); s6b = pg.evaluate(LAST)
                check(s6['color'] == want6 and near(r6, want6, 5) and s6b['color'] == c0, f'明るい テーマ（{th["id"]}：{c0}・黒い 字）：作戦会議 {s6["color"]}（描いた {hx(r6)}）→ 閉じると {s6b["color"]}')
            else:
                check(False, '明るい テーマが 見つからない（TengelKisekae.list／apply）')
            check(not errs, f'エラー なし {errs[:2]}')
            br.close()
    finally:
        srv.terminate()

if 'code' in PARTS:
    print('■ 書き方（思い出フィギュア ① の 大理石・うらの わく）')
    fm, fr = rd('kisekae/fig/fig_marble.py'), rd('kisekae/fig/README.md')
    check('def cut_plate(D, bspot, gspot, tsF' in fm and 'def select(D, D0, rim):' in fm and "info['cut'] = cut_plate(D, bspot, spot, tsF" in fm and ('def side_images(D0' in fm)
          and '12. **第4.288版' in fr and 'fig_marble.py' in fr,
          'fig_marble.py（大理石を 塗り直す・わくの 金・板の ふちを 線で 切る：第4.289版で 元の 大理石の 色に）・説明（kisekae/fig/README.md の 12）')

if 'fig' in PARTS:
    print('■ 思い出フィギュア ①：台の 大理石（横に 金 なし・上は 白）・うらの 板の ふち（角の 丸い 四角）')
    import numpy as np
    sys.path.insert(0, os.path.join(W, 'kisekae', 'fig')); sys.path.insert(0, os.path.join(W, 'kisekae'))
    FULL = os.path.join(W, 'ios', 'fig_assets')
    if not os.path.isfile(os.path.join(FULL, 'fg1.json')):
        print('※ 思い出フィギュアの 形と 絵（ios/fig_assets）が ないので ここまで')
    else:
        import fig_back as FB, fig_prep as FP
        LIB = FP.lib(); LW = np.array([0.299, 0.587, 0.114])

        def texels(d):
            D = FB.load(d, 1); P, I, UV = D['P'], D['I'], D['UV']
            pos, cov = FP.mesh_pos(LIB, P, I.astype(np.int32), UV[I], 2048)
            idx = np.arange(len(I) * 3, dtype=np.int32).reshape(-1, 3)
            tid, _ = FP.uv_raster(LIB, UV[I].reshape(-1, 2), idx, np.repeat(np.arange(len(I), dtype=np.float64)[:, None, None], 3, 1), 2048, 2048)
            tid = np.where(cov, np.rint(tid[..., 0]).astype(np.int64), -1)
            fn, _ = FB.face_normals(P, I)
            on = cov & (tid >= 0); Q = pos[on]; T = tid[on]; col = D['tex']['c'][on]; N_ = fn[T]
            return D, Q, N_, col

        def kinds(Q, N_, col):
            x, y, z = Q[:, 0], Q[:, 1], Q[:, 2]; mx, mn = col.max(1), col.min(1); sat = (mx - mn) / np.maximum(mx, 1e-6)
            gold = (col[:, 0] > 0.45) & (col[:, 0] > col[:, 2] * 1.8) & (sat > 0.45)
            #   第4.289版：まっすぐ 横 向きの 面の 上（外へ 8mm まで・金の ふちの 下 y＜1.50）だけ 数える（リボンの 金の ふちの 根もと・上の 金の ふちは 元の 金）
            dxo = np.where(x > 0, x - (0.72455 - 0.04048 * z + 0.00287 * y), -(x - (-0.68101 + 0.07246 * z - 0.00260 * y)))
            side = (np.abs(N_[:, 0]) > 0.9) & (y > 0.66) & (y < 1.50) & (z > -0.478) & (z < -0.312) & (dxo > -0.05) & (dxo < 0.008) & (np.sign(N_[:, 0]) == np.sign(x))
            rc = np.hypot(x - 0.045, z + 0.22)
            top = (N_[:, 1] > 0.9) & (y > 1.45) & (y < 1.625) & (x > -0.66) & (x < 0.68) & (z > -0.478) & (z < -0.19) & (rc > 0.16)
            cyl = (N_[:, 1] > 0.9) & (y > 1.88) & (y < 1.96) & (rc < 0.105)
            return gold, side, top, cyl, sat

        D, Q, N_, col = texels(FULL); m = D['m']; p8 = m.get('p288') or {}
        gold, side, top, cyl, sat = kinds(Q, N_, col); lum = col @ LW
        check(p8.get('cut', 0) > 50 and p8.get('M', 0) > 1000 and 'rr' in p8 and 'p286' in m, f'fg1.json：第4.288版の しるし（大理石の 三角 {p8.get("M")}・わく {p8.get("F")}・板の ふちで 切った 三角 {p8.get("cut")}）')
        g_side = float((gold & side).sum() / max(side.sum(), 1)); bl_top = (col[:, 2] > col[:, 0] * 1.25) & (sat > 0.3)
        check(side.sum() > 15000 and g_side < 0.002, f'台の 横（左右）の 大理石：絵の 点 {int(side.sum()):,}こ の うち 金の 色 {g_side * 100:.2f}%（0.2% より 少ない）')
        lt, lc = float(np.median(lum[top])), float(np.median(lum[cyl])); g_top = float(((gold | bl_top) & top).sum() / max(top.sum(), 1))
        check(top.sum() > 20000 and lt > 0.62 and g_top < 0.01 and float(np.median(sat[top])) < 0.2, f'台の 上の 面：白い 大理石（明るさ {lt:.2f}・あざやかさ {float(np.median(sat[top])):.2f}・金と 青の 点 {g_top * 100:.2f}%）')
        check(cyl.sum() > 1000 and lc > 0.62, f'王冠の 下の 筒の 上：白い 大理石（明るさ {lc:.2f}・点 {int(cyl.sum()):,}こ）')
        # うらの 板の ふち：黒の 四角の 三角は ぜんぶ 線（角の 丸い 四角）の 内・板の 高さの 金の 四角の 三角は ぜんぶ 線の 外（さかいは 線 1本）
        rr = p8['rr']; P_, I_, UV_ = D['P'], D['I'], D['UV']
        if 'k' in rr:          # 第4.289版：床の ふちの 八角形（角は わくの 角の ななめ）
            dx_, dy_ = P_[:, 0] - rr['cx'], P_[:, 1] - rr['cy']
            kk_ = np.where(dy_ > 0, np.where(dx_ > 0, rr['k'][0], rr['k'][1]), np.where(dx_ > 0, rr['k'][2], rr['k'][3]))
            sdv = np.maximum(np.maximum(np.abs(dx_) - rr['hx'], np.abs(dy_) - rr['hy']), (np.abs(dx_) + np.abs(dy_) - kk_) / np.sqrt(2.0))
        else:
            qx, qy = np.abs(P_[:, 0] - rr['cx']) - rr['AX'], np.abs(P_[:, 1] - rr['cy']) - rr['AY']
            sdv = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - rr['RP']

        def in_spot(sq):
            x0, y0, b = sq; u = UV_[I_] * 2048
            return ((u[..., 0] >= x0 - 1) & (u[..., 0] <= x0 + b + 1) & (u[..., 1] >= y0 - 1) & (u[..., 1] <= y0 + b + 1)).all(1)
        fnb, _ = FB.face_normals(P_, I_); Cb = P_[I_].mean(1)
        blk, gld = in_spot(m['p286']['back']), in_spot(m['p286']['rim'])
        zp = float(np.median(Cb[blk, 2])); flat = (fnb[:, 2] < -0.95) & (np.abs(Cb[:, 2] - zp) < 0.003)
        out_b = blk & (sdv[I_].max(1) > 0.0005); in_g = gld & flat & (sdv[I_].min(1) < -0.0005)
        edge_g = gld & flat & (sdv[I_].min(1) < 0.003)
        check(blk.sum() > 600 and not out_b.any() and not in_g.any() and edge_g.sum() > (20 if 'k' in rr else 50),          # 第4.289版：床は ぜんぶ 黒（線の すぐ 外の 金は 上の ゆるい 坂 だけ）
              f'うらの 板の ふち：黒の 三角 {int(blk.sum())}こ は ぜんぶ 線の 内（外に {int(out_b.sum())}こ）・線の すぐ 外の 板の 高さは 金（{int(edge_g.sum())}こ・内に はみ出す 金 {int(in_g.sum())}こ）')
        BEF = os.environ.get('FIG_BEFORE')
        if BEF and os.path.isfile(os.path.join(BEF, 'fg1.json')):
            D0, Q0, N0, c0 = texels(BEF); g0, s0, t0, cy0, sa0 = kinds(Q0, N0, c0); l0 = c0 @ LW
            print(f'  （前：横の 金の 点 {float((g0 & s0).sum() / max(s0.sum(), 1)) * 100:.2f}%・上の 面の 明るさ {float(np.median(l0[t0])):.2f}・筒の 上 {float(np.median(l0[cy0])):.2f}）')

print()
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
