# 第4.327版（2026.12.30-4）の テスト：カードバトルの 増幅チケット（通信対戦の すぐ対戦で 勝つと）と、バトルコインを ポイントで 買う
#   まさちゃん 2026/12/31 01:38「友達バトルと通信バトルで参加メダル制度を無くす！ 勝利メダルも無し！ 勝利得点は、通信対戦のみ！ …増幅チケットがもらえるようにして！
#     通常、2倍増幅チケット×1 ／ 1/6で2倍増幅チケット×2 ／ 1/9で2倍増幅チケット×3 ／ 1/33で5倍増幅チケット×1 ／ 1/66で5倍増幅チケット×2 ／ 1/99で5倍増幅チケット×3」・答え「①」（通信対戦で 勝った とき だけ）
#   01:43「バトルコインをポイントで購入できるようにして！ バトルコイン30枚＝5000P バトルコイン120枚＝15000P バトルコイン360枚＝35000P バトルコイン1200枚＝100000P」
#   ① 中身：確率（0〜197 の 番号 ぜんぶ）・組と 値段・台帳・使う 字
#   ② 増幅チケット：だれが いつ もらえるか・同じ 試合で 2回 もらえない・わたす 前に アプリが 閉じても つぎに もらえる
#   ③ 買う 窓：組・たしかめる・買う・足りない・持てる 数・うっかり 2回 押し・出る 確率・画面の 大きさ
#   ④ 買う 途中で アプリが 閉じた：台帳に あれば コインが もらえる（1回 だけ）・なければ 何も へらない
#   ⑤ デザインカスタムの「足りない」から 買って もどる・ポイントの 履歴の 名前
#   python3 test_v327cb.py   （SHOTS＝写真の 置き場）。通信対戦の 流れ そのものは test_v268.py
import json, os, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, os.path.join(W, 'kisekae'))
from toys_for_test import open_toys
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda f: open(f, encoding='utf8').read()
ca, pu = rd('cb/cb_app.js'), rd('points_ui.js')
print('■ ① 中身')
nd = json.loads(subprocess.run(['node', '-e', """
const P = require('./points.js'), out = { packs: P.COIN_PACKS, one: [30, 120, 360, 1200, 31, 0, '30'].map(n => P.coinPack(n)) };
const at = d => new Date(d).toISOString(), ev0 = [{ id: 'g', kind: 'gift', bucket: 'free', amount: 6000, at: at('2026-12-01'), n: 1 }], D = new Date('2026-12-31T00:00:00Z');
const a = P.unlock(ev0, 'cbcoin:30:c1abc-x9', 5000, 'dv', D), b = P.unlock(a, 'cbcoin:30:c1abc-x9', 5000, 'dv', D), c = P.unlock(a, 'cbcoin:30:c2', 5000, 'dv', D);
const tot = e => P.balance(e, D).total; out.led = [a.length, a[1].id, a[1].amount, tot(a), b.length, tot(b), c]; out.drop = [P.carryDrop(a[1]), P.carryDrop({ id: 'unlock-theme:gold', kind: 'unlock' })];
const pk = P.coinPack(30); pk[1] = 1; out.safe = P.coinPack(30)[1]; console.log(JSON.stringify(out));"""], capture_output=True, text=True, check=True).stdout)
check(nd['packs'] == [[30, 5000], [120, 15000], [360, 35000], [1200, 100000]] and nd['one'] == [[30, 5000], [120, 15000], [360, 35000], [1200, 100000], None, None, [30, 5000]] and nd['safe'] == 5000,
      f'組と 値段は まさちゃんの とおり（{nd["packs"]}）・表に ない 数は ない')
check(nd['led'] == [2, 'unlock-cbcoin:30:c1abc-x9', -5000, 1000, 2, 1000, None] and nd['drop'] == [True, False], f'台帳：1つの 買い物は 1件・同じ 番号は 2回 へらない・足りない ときは 買えない（{nd["led"]}）・古い 台帳を まとめる ときに 消して よい もの')
check("if (k.startsWith('cbcoin:'))" in pu and 'buy: async (id, n) => {' in pu.split('    cb: {')[1] and 'confirm(' not in ca and 'alert(' not in ca, 'お財布：買い物の 窓口（TengelWallet.cb）・履歴の 名前・confirm()／alert() は 使わない（2回 押して 決める）')
code = '\n'.join(re.sub(r'(^|\s)//.*$', '', l) for l in ca.split('\n'))
check(not [w for w in ('購入', '課金', '買える', 'shop', 'iap', '換金', 'ポイントで', 'パチンコ', 'ギャンブル', '賭け') if w in code], 'カードバトルの 中に 入れない 字は ない')
check('参加コイン' not in code and '獲得コイン' not in code and '買うことはできない' not in code, '画面に 参加コイン・勝者の 獲得コイン・「買うことはできない」は もう ない')

SRV = os.path.join(W, 'srv_v327cb'); PORT = 8928; APP = f'http://localhost:{PORT}/APP/'
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV); SHOT = os.environ.get('SHOTS') or ''
if SHOT: os.makedirs(SHOT, exist_ok=True)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, TARGET='app', TENGEL_DATA_KEY='0' * 32))
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'TEST')], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, TARGET='app', TENGEL_TEST='1', TENGEL_DATA_KEY='0' * 32))
for d in ('APP', 'TEST'):
    pth = os.path.join(SRV, d, 'index.html'); h = rd(pth); open(pth, 'w', encoding='utf8').write(h.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
for d in ('cb_assets', 'tc_assets'):
    sd = os.path.join(W, 'ios', d)
    if os.path.isdir(sd):
        for f in os.listdir(sd):
            for q in ('APP', 'TEST'):
                if (d == 'cb_assets' or f.startswith('tk_coin')) and not os.path.exists(os.path.join(SRV, q, f)): shutil.copy(os.path.join(sd, f), os.path.join(SRV, q, f))
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = re.search(r'\nFAKE = """(.*?)"""', rd('test_v268.py'), re.S).group(1).replace("fetch('/fakeapi'", "fetch('/nai'").replace('%UID%', 'uidAAAAAAAAAAAAAAAAAAAAAA')
PTS = """async n => { await TengelWallet.ready; const s = TengelWallet.snapshot(); let m = 0; s.events.forEach(e => { if (e && +e.n > m) m = +e.n; });
  s.events.push({ id: 'tx-test' + n, kind: 'purchase', bucket: 'paid_pack', amount: n, at: new Date().toISOString(), tx: 'test' + n, product: '', n: m + 1 }); await TengelWallet.restore(s); return TengelWallet.total(); }"""
MOD = "() => { const m = document.querySelector('#cbOv .cbmod'); return m.classList.contains('on') ? m.innerText.replace(/\\s+/g, ' ').trim() : ''; }"
ROWS = "() => [...document.querySelectorAll('#cbOv .cbbuy .byr')].map(r => [+r.dataset.n, r.querySelector('.c b').textContent, r.querySelector('.c small').textContent, r.classList.contains('cf') ? 'cf' : r.querySelector('i:not(.cbci)') ? r.querySelector('i:not(.cbci)').textContent : 'ok'])"
S = "() => { const s = CBApp._t.state; return { coin: s.coin, buy: s.cbuy, q: s.ctq.length, pts: TengelWallet.total(), led: TengelWallet.events().filter(e => /^unlock-cbcoin:/.test(e.id)).length, x5: TengelCTix.count(5), x2: TengelCTix.count(2), sv: JSON.parse(localStorage.getItem('tengel.cb')).coin }; }"
LOAD = "()=>new Promise(r=>{ const go=()=>{ CBApp.open(); r(1); }; if(window.CBApp) go(); else { const s=document.createElement('script'); s.src='cb_bundle.js'; s.onload=go; document.head.appendChild(s); } })"


def boot(pg, inset=47):
    pg.goto(APP); pg.wait_for_timeout(1300)
    if pg.locator('#gateGo').count(): pg.click('#gateGo'); pg.wait_for_timeout(700)
    pg.wait_for_function("() => { const g = document.querySelector('#gate'); return !g || g.hidden || getComputedStyle(g).display === 'none'; }", timeout=10000); pg.wait_for_timeout(300)
    pg.evaluate("a => { document.documentElement.style.setProperty('--top-inset', a + 'px'); document.documentElement.style.setProperty('--bottom-inset', (a > 30 ? 34 : 0) + 'px'); }", inset)
    pg.evaluate(LOAD); pg.wait_for_function("() => CBApp._t.screen === 'menu'", timeout=20000); pg.evaluate("() => { CBApp._t.speed(0.05); }"); pg.wait_for_timeout(250)


def shot(pg, n):
    if SHOT: pg.screenshot(path=os.path.join(SHOT, f'v327cb_{n}.png'))


try:
    with sync_playwright() as p:
        b = p.chromium.launch(); errs = []
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo'); ctx.add_init_script(FAKE); ctx.route(re.compile(r'^https?://(?!localhost)'), lambda r: r.abort())
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); dlg = []; pg.on('dialog', lambda d: (dlg.append(d.type), d.dismiss())); boot(pg)
        print('■ ② 増幅チケット')
        d = pg.evaluate("() => { const o = {}, T = CBApp._t; for (let k = 0; k < T.NT_N; k++) { CBApp._randInt = () => k; const r = T.ntDraw(), q = '×' + r.x + '×' + r.n; o[q] = (o[q] || 0) + 1; } CBApp._randInt = null; return [T.NT_N, o]; }")
        check(d == [198, {'×5×3': 2, '×5×2': 3, '×5×1': 6, '×2×3': 22, '×2×2': 33, '×2×1': 132}] and [198 / x for x in (2, 3, 6, 22, 33)] == [99, 66, 33, 9, 6],
              f'くじの 番号 0〜197 を ぜんぶ ためした：×5を3枚 1/99・2枚 1/66・1枚 1/33／×2を3枚 1/9・2枚 1/6・のこり（2/3）は ×2を1枚（{d[1]}）')
        r = pg.evaluate("""async () => { const T = CBApp._t, C = TengelCTix, out = []; CBApp._randInt = () => 197;
          const run = async (kind, q, res) => { T.start({ kind, me: 0, stake: null, gm: null, opDz: null, start() { }, act() { return Promise.resolve({ ok: false }); }, idle() { }, leave() { }, again() { }, join() { } });
            const s = T.state; s.streak = 9; s.netp = kind === 'net' ? { mid: 'T' + out.length + 'aB3dE6gH9jK2', q, g: 1, paid: 1, at: 1 } : null; const c0 = s.coin, t0 = C.total(), r = await T.settle(res); out.push([kind + (q ? '・すぐ' : ''), res, s.coin - c0, C.total() - t0, !!r.nt, !!r.ntNo]); T.menu(); };
          for (const res of ['win', 'lose', 'draw']) { await run('net', 1, res); await run('net', 0, res); await run('host', 0, res); await run('guest', 0, res); } return out; }""")
        want = [[k, res, 0, 1 if (k, res) == ('net・すぐ', 'win') else 0, (k, res) == ('net・すぐ', 'win'), (k, res) == ('net', 'win')] for res in ('win', 'lose', 'draw') for k in ('net・すぐ', 'net', 'host', 'guest')]
        check(r == want, f'もらえるのは 通信対戦の すぐ対戦で 勝った とき だけ（番号の 部屋・友達の 部屋・負け・同点は なし）・10連勝目でも コインは どれも 動かない（第4.328版：友達バトルの ミッションは なくした）（{[x for x in r if x != want[r.index(x)]]}）')
        r = pg.evaluate("""() => { const T = CBApp._t, C = TengelCTix, s = T.state, t0 = C.total(), id = 'cbnet-Zz1Yy2Xx3Ww4Vv5-1'; s.ctq = [{ id, x: 2, n: 3 }]; const a = T.ctFlush(), t1 = C.total(); s.ctq = [{ id, x: 2, n: 3 }]; const b = T.ctFlush(); return [a, t1 - t0, b, C.total() - t0, s.ctq.length]; }""")
        check(r == [3, 3, 0, 3, 0], f'同じ 試合の チケットは 2回 わたさない（{r}）')
        # わたす 前に アプリが 閉じた → つぎに カードバトルを 開いた とき
        pg.evaluate("() => { const T = CBApp._t; T.state.ctq = [{ id: 'cbnet-Qq1Ww2Ee3Rr4Tt5-1', x: 5, n: 2 }, { id: 'cbnet-Qq1Ww2Ee3Rr4Tt5-2', x: 7, n: 99 }, { id: 'warui', x: 5, n: 3 }]; T.save(); }"); t0 = pg.evaluate("() => TengelCTix.count(5)")
        boot(pg); t1 = pg.evaluate("() => [TengelCTix.count(5), CBApp._t.state.ctq.length, document.querySelector('#cbOv .cbtoast').textContent]"); boot(pg); t2 = pg.evaluate("() => TengelCTix.count(5)")
        check(t1[:2] == [t0 + 2, 0] and 'バトルコイン増幅チケット2枚を' in t1[2] and '受け取ったよ' in t1[2] and t2 == t0 + 2, f'わたす 前に 閉じた 分は、つぎに 開いた ときに 受け取る（1回 だけ・おかしな 数は すてる）（{t0} → {t1} → {t2}）')

        print('■ ③ バトルコインを 買う 窓')
        pg.evaluate("() => { const T = CBApp._t; T.state.coin = 12; T.save(); T.menu(); CBApp._guard = null; }"); tot = pg.evaluate("() => TengelWallet.total()")
        z = pg.evaluate("() => { const r = e => { const q = document.querySelector(e).getBoundingClientRect(); return [q.left, q.right, q.top, q.bottom]; }; return [r('#cbOv .cbmenu .cbcoinl'), r('#cbOv .cbmenu [data-cb=by]'), document.querySelector('#cbOv .cbmenu [data-cb=by]').textContent]; }")
        check(z[2] == '＋買う' and z[1][0] >= z[0][1] and abs((z[1][2] + z[1][3]) - (z[0][2] + z[0][3])) <= 4, f'メニュー：バトルコインの 数の 右に「＋買う」')
        shot(pg, 'menu'); pg.click('#cbOv .cbmenu [data-cb=by]'); pg.wait_for_timeout(200); q, m0 = pg.evaluate(ROWS), pg.evaluate(MOD); shot(pg, 'shop')
        check(q == [[30, '5,000P', '約167P／枚', 'ok' if tot >= 5000 else 'ポイントが足りない'], [120, '15,000P', '約125P／枚', 'ポイントが足りない'], [360, '35,000P', '約97P／枚', 'ポイントが足りない'], [1200, '100,000P', '約83P／枚', 'ポイントが足りない']]
              and f'持っているコイン 12枚 使えるポイント {tot:,}P' in m0 and '買ったコインはポイントに戻せないよ' in m0, f'4つの 組・1枚あたりの 目安・足りない 組は 押せない（{tot:,}P：{[x[3] for x in q]}）')
        pg.evaluate(PTS, 200000); pg.click('#cbOv [data-cb=byx]'); pg.wait_for_timeout(150); pg.click('#cbOv .cbmenu [data-cb=by]'); pg.wait_for_timeout(200); s0 = pg.evaluate(S)
        pg.evaluate("() => document.querySelector('#cbOv [data-cb=byask][data-n=\"120\"]').click()"); a1 = pg.evaluate("() => { const b = document.querySelector('#cbOv [data-cb=bygo]'); b.click(); return [b.textContent, document.querySelectorAll('#cbOv [data-cb=byno]').length]; }"); pg.wait_for_timeout(300)
        check(a1 == ['15,000Pで買う', 1] and pg.evaluate(S) == s0 and [x[3] for x in pg.evaluate(ROWS)] == ['ok', 'cf', 'ok', 'ok'], f'「買う」→ その 行が「やめる／15,000Pで買う」に。すぐ 2回 押しても 買わない（うっかり 押し）（{a1}）')
        shot(pg, 'shop_ask'); pg.wait_for_timeout(300); pg.click('#cbOv [data-cb=bygo]'); pg.wait_for_function("() => /買ったよ/.test(document.querySelector('#cbOv .bymsg').textContent)", timeout=5000); s1 = pg.evaluate(S); m1 = pg.evaluate(MOD); shot(pg, 'shop_ok')
        check(s1['coin'] == 132 and s1['sv'] == 132 and s1['pts'] == s0['pts'] - 15000 and s1['led'] == 1 and s1['buy'] is None and 'バトルコイン120枚を買ったよ！（15,000P）' in m1 and '持っているコイン 132枚' in m1, f'買った → コイン 12 → {s1["coin"]}枚・{s0["pts"]:,} → {s1["pts"]:,}P・台帳に 1件')
        pg.click('#cbOv [data-cb=byask][data-n="30"]'); pg.wait_for_timeout(100); pg.click('#cbOv [data-cb=byno]'); pg.wait_for_timeout(100); check([x[3] for x in pg.evaluate(ROWS)] == ['ok'] * 4 and pg.evaluate(S) == s1, '「やめる」→ もとの 4つ・何も かわらない')
        pg.click('#cbOv [data-cb=byod]'); pg.wait_for_timeout(150); m2 = pg.evaluate(MOD); pg.click('#cbOv .cbmod [data-cb=dzback]'); pg.wait_for_timeout(150)
        check('出る確率' in m2 and '1パック 5枚' in m2 and 'バトルコインを買う' in pg.evaluate(MOD), '「出る確率」→ カードパックの 確率 →「閉じる」で 買う 窓に もどる')
        r = pg.evaluate("""async () => { const T = CBApp._t; T.state.coin = 8800; T.save(); T.buyWin(); const a = [...document.querySelectorAll('#cbOv .byr')].map(r => r.classList.contains('off') ? 'off' : 'ok'), w = document.querySelector('#cbOv .byr.off > i:not(.cbci)').textContent; T.state.coin = 9999; T.buyWin(); return [a, w, [...document.querySelectorAll('#cbOv .byr.off')].length]; }""")
        check(r == [['ok', 'ok', 'ok', 'off'], '9,999枚を超える', 4], f'持てる 数（9,999枚）を こえる 組は 買えない（{r}）')
        # お財布が「足りない」と 答えた・こわれた：何も へらない
        r = pg.evaluate("""async () => { const T = CBApp._t, w = TengelWallet.cb, b0 = w.buy, out = []; T.state.coin = 5; T.save(); CBApp._guard = 0; const go = async f => { w.buy = f; T.buyWin(); document.querySelector('#cbOv [data-cb=byask][data-n="30"]').click(); document.querySelector('#cbOv [data-cb=bygo]').click(); await new Promise(r => setTimeout(r, 120)); out.push([document.querySelector('#cbOv .bymsg').textContent, document.querySelector('#cbOv .bymsg').classList.contains('ng'), T.state.coin, T.state.cbuy, T.by.busy]); };
          await go(async () => ({ ok: false, why: 'short', need: 1200 })); await go(async () => { throw new Error('x'); }); w.buy = b0; CBApp._guard = null; return out; }""")
        check(r == [['ポイントが足りないよ（あと1,200P）', True, 5, None, False], ['うまく買えなかったよ。もう一度試してね', True, 5, None, False]] and pg.evaluate(S)['pts'] == s1['pts'], f'買えなかった とき：わけを 出して、コインも ポイントも そのまま（{[x[0] for x in r]}）')
        # 押して すぐ もう 1回（買って いる 間）→ 1回 だけ
        r = pg.evaluate("""async () => { const T = CBApp._t; CBApp._guard = 0; T.buyWin(); document.querySelector('#cbOv [data-cb=byask][data-n="30"]').click(); const p0 = TengelWallet.total(); for (let i = 0; i < 4; i++) { const b = document.querySelector('#cbOv [data-cb=bygo]'); if (b) b.click(); } document.querySelector('#cbOv [data-cb=byx]').click(); await new Promise(r => setTimeout(r, 300)); CBApp._guard = null; return [T.state.coin, p0 - TengelWallet.total(), /買ったよ/.test(document.querySelector('#cbOv .bymsg').textContent)]; }""")
        check(r == [35, 5000, True], f'4回 つづけて 押しても 1回 だけ（コイン 5 → {r[0]}・−{r[1]:,}P）・買って いる 間は 閉じない')
        pg.click('#cbOv [data-cb=byx]'); pg.wait_for_timeout(200); check(pg.evaluate("() => [CBApp._t.modOn(), document.querySelector('#cbOv .cbmenu .cbcoinl').textContent, CBApp._t.by]") == [False, 'バトルコイン 35枚', None], '「閉じる」→ メニューの コインの 数も 新しく')

        print('■ ④ 買う 途中で アプリが 閉じた')
        s2 = pg.evaluate(S)
        pg.evaluate("""() => { const T = CBApp._t, w = TengelWallet.cb, b0 = w.buy; CBApp._guard = 0; w.buy = async (id, n) => { await b0(id, n); return new Promise(() => { }); }; T.buyWin(); document.querySelector('#cbOv [data-cb=byask][data-n="360"]').click(); document.querySelector('#cbOv [data-cb=bygo]').click(); }"""); pg.wait_for_timeout(400); s3 = pg.evaluate(S)
        boot(pg); pg.wait_for_function("() => CBApp._t.state.cbuy === null", timeout=8000); pg.wait_for_timeout(250); s4 = pg.evaluate(S); tt = pg.evaluate("() => [document.querySelector('#cbOv .cbtoast').textContent, document.querySelector('#cbOv .cbmenu .cbcoinl').textContent]"); shot(pg, 'recover'); boot(pg); pg.wait_for_timeout(300); s5 = pg.evaluate(S)
        check(s3['coin'] == s2['coin'] and s3['pts'] == s2['pts'] - 35000 and s3['buy'] and s4['coin'] == s2['coin'] + 360 and s4['pts'] == s3['pts'] and s5['coin'] == s4['coin'] and '前に買ったバトルコイン360枚を' in tt[0] and tt[1] == f'バトルコイン {s4["coin"]}枚',
              f'ポイントを 使った あとで 閉じた → つぎに 開くと コインが 入る（1回 だけ：{s3["coin"]} → {s4["coin"]} → {s5["coin"]}枚）・「{tt[0]}」')
        pg.evaluate("() => { const T = CBApp._t; T.state.cbuy = { id: 'cnaimono-1', n: 1200 }; T.save(); }"); boot(pg); pg.wait_for_function("() => CBApp._t.state.cbuy === null", timeout=8000); s6 = pg.evaluate(S)
        check(s6['coin'] == s5['coin'] and s6['pts'] == s5['pts'], f'ポイントを 使う 前に 閉じた → 何も かわらない（{s6["coin"]}枚・{s6["pts"]:,}P）')

        print('■ ⑤ 「足りない」から 買って もどる・履歴の 名前')
        pg.evaluate("() => { const T = CBApp._t; T.state.coin = 200; T.state.backs = []; T.state.boards = []; T.save(); CBApp._guard = 0; T.dz('b'); }"); pg.wait_for_timeout(200); pg.locator('#cbOv .dzt.lk').first.click(); pg.wait_for_timeout(200); m3 = pg.evaluate(MOD); shot(pg, 'item'); pg.click('#cbOv .cbmod [data-cb=by]'); pg.wait_for_timeout(150)
        pg.click('#cbOv [data-cb=byask][data-n="120"]'); pg.wait_for_timeout(80); pg.click('#cbOv [data-cb=bygo]'); pg.wait_for_function("() => /買ったよ/.test(document.querySelector('#cbOv .bymsg').textContent)", timeout=5000); pg.click('#cbOv [data-cb=byx]'); pg.wait_for_timeout(200); m4 = pg.evaluate(MOD); en = pg.locator('#cbOv .cbmod [data-cb=dzopen]').is_enabled()
        check('あと100枚足りないよ' in m3 and 'バトルコインを買う' in m3 and en and '足りない' not in m4 and m4.split(' ')[0] == m3.split(' ')[0], f'カードの裏：あと100枚足りない →「バトルコインを買う」→ 120枚 買って 閉じる → 同じ カードの 窓に もどって 解放できる（{m4[:40]}…）')
        pg.click('#cbOv .cbmod [data-cb=dzback]'); pg.evaluate("() => { const T = CBApp._t; T.state.coin = 290; T.save(); T.dz('d'); }"); pg.wait_for_timeout(200); pg.locator('#cbOv .dzt.lk').first.click(); pg.wait_for_timeout(150); m5 = pg.evaluate(MOD); pg.click('#cbOv .cbmod [data-cb=by]'); pg.wait_for_timeout(150); pg.click('#cbOv [data-cb=byx]'); pg.wait_for_timeout(200); m6 = pg.evaluate(MOD)
        check('あと10枚足りないよ' in m5 and m6 == m5, 'プレイボード：買わずに 閉じても 同じ 窓に もどる')
        pg.click('#cbOv .cbmod [data-cb=dzback]'); pg.evaluate("() => { const T = CBApp._t; T.state.coin = 1; T.save(); T.dz('p'); }"); pg.wait_for_timeout(200); pk = pg.evaluate("() => { const x = document.querySelector('#cbOv .pkbox'); return [x.querySelector('[data-cb=pkask]').disabled, x.querySelector('.cbneed').textContent, !!x.querySelector('[data-cb=by]'), document.querySelectorAll('#cbOv .cbdz .cbcoinr [data-cb=by]').length]; }")
        check(pk[0] and pk[1].startswith('あと111枚足りないよ') and pk[2] and pk[3] == 1, f'カードパック：足りない ときは「バトルコインを買う」・上の コインの 数の 横にも「＋買う」（{pk[1][:12]}）')
        # パックを 開けた 画面（もう 1パックに 足りない）→ 買って 閉じる →「もう 1パック」が 押せる
        pg.evaluate("() => { const T = CBApp._t; T.state.coin = 112; T.save(); T.dz('p'); CBApp._guard = 0; }"); pg.wait_for_timeout(150); pg.click('#cbOv .pkbox [data-cb=pkask]'); pg.wait_for_timeout(100); pg.click('#cbOv .cbmod [data-cb=pkgo]'); pg.wait_for_timeout(200); pg.click('#cbOv .cbpk .pkft [data-cb=pkrip]'); pg.wait_for_function("() => CBApp._t.pk && CBApp._t.pk.ready", timeout=15000); pg.click('#cbOv .cbpk [data-cb=pklast]'); pg.wait_for_function("() => CBApp._t.pk && CBApp._t.pk.st === 'done'", timeout=10000); pg.wait_for_timeout(200)
        PF = "() => [...document.querySelectorAll('#cbOv .cbpk .pkft button')].map(b => b.textContent.replace(/\\s+/g, '') + (b.disabled ? '!' : ''))"; f0 = pg.evaluate(PF); shot(pg, 'pk'); pg.click('#cbOv .cbpk [data-cb=by]'); pg.wait_for_timeout(100); pg.click('#cbOv [data-cb=byask][data-n="120"]'); pg.wait_for_timeout(60); pg.click('#cbOv [data-cb=bygo]'); pg.wait_for_function("() => /買ったよ/.test(document.querySelector('#cbOv .bymsg').textContent)", timeout=5000); pg.click('#cbOv [data-cb=byx]'); pg.wait_for_timeout(150); f1 = pg.evaluate(PF)
        check(f0 == ['閉じる', 'もう1パック112枚!', 'バトルコインを買う'] and f1 == ['閉じる', 'もう1パック112枚'] and pg.evaluate("() => CBApp._t.state.coin") == 120, f'パックを 開けた 画面でも：足りない →「バトルコインを買う」→ 買って 閉じると「もう 1パック」が 押せる（{f0} → {f1}）'); pg.click('#cbOv .cbpk [data-cb=pkx]'); pg.wait_for_timeout(100)
        pg.evaluate("() => CBApp.close()"); pg.wait_for_timeout(300); pg.click('#ptsPill'); pg.wait_for_timeout(500); pg.click('#ptOv [data-ms=hist]'); pg.wait_for_timeout(900); ht = pg.evaluate("() => [...document.querySelectorAll('#setPoints, #setHist, [id^=set]')].map(e => e.textContent).join(' ')")
        check('カードバトルのバトルコイン120枚を購入' in ht and 'カードバトルのバトルコイン360枚を購入' in ht and 'cbcoin' not in ht, 'ポイントの 履歴：「カードバトルのバトルコイン120枚を購入」')
        check(not errs and not dlg, f'エラー・confirm() の 窓は なし（{errs[:2]}・{dlg}）'); ctx.close()

        out = []
        for w_, h_, ins in ((320, 568, 20), (375, 667, 20), (440, 956, 59)):
            ctx = b.new_context(viewport={'width': w_, 'height': h_}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo'); ctx.add_init_script(FAKE); ctx.route(re.compile(r'^https?://(?!localhost)'), lambda r: r.abort()); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            boot(pg, ins); pg.evaluate(PTS, 700000); lo = pg.evaluate("() => { const T = CBApp._t; T.state.coin = 9990; T.save(); T.buyWin(); const W = innerWidth, m = document.querySelector('#cbOv .cbmod'); return [document.querySelectorAll('#cbOv .byr.off').length, [...m.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.left < -.5 || r.right > W + .5); }).length, [...m.querySelectorAll('.byr')].some(r => r.scrollWidth > r.clientWidth + 1)]; }"); shot(pg, f'shop_off_{w_}'); pg.evaluate("() => { const T = CBApp._t; T.state.coin = 9876; T.save(); T.menu(); T.state.coin = 1234; T.buyWin(); document.querySelector('#cbOv [data-cb=byask][data-n=\"1200\"]').click(); }"); pg.wait_for_timeout(250); shot(pg, f'shop_{w_}')
            check(lo == [4, 0, False], f'{w_}px：買えない わけの 行も はみ出さない（{lo}）')
            out.append([w_] + pg.evaluate("""() => { const m = document.querySelector('#cbOv .cbmod'), W = innerWidth, a = [...m.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.left < -.5 || r.right > W + .5); }).length, B = [...m.querySelectorAll('button')].map(e => e.getBoundingClientRect().height), row = [...m.querySelectorAll('.byr')].some(r => r.scrollWidth > r.clientWidth + 1 || r.getBoundingClientRect().height > (W < 360 && r.classList.contains('cf') ? 100 : 60));
              m.scrollTop = 9999; const x = m.querySelector('[data-cb=byx]').getBoundingClientRect(); return [a, Math.min.apply(null, B) >= 40, row, x.bottom <= innerHeight + 1, m.querySelector('h3').getBoundingClientRect().height < 40]; }"""))
            pg.evaluate("() => { CBApp._t.menu(); }"); pg.wait_for_timeout(150); out[-1].append(pg.evaluate("() => { const a = document.querySelector('#cbOv .cbmenu .cbcoinr').getBoundingClientRect(), b = document.querySelector('#cbOv .cbmenu [data-cb=cpu]').getBoundingClientRect(), c = document.querySelector('#cbOv .cbmenu [data-cb=by]').getBoundingClientRect(); return [a.left >= 0 && a.right <= innerWidth, c.bottom <= b.top + 1]; }")); ctx.close()
        check(all(x[1:] == [0, True, False, True, True, [True, True]] for x in out) and not errs, f'小さい iPhone〜大きい iPhone：はみ出さない・ボタンは 押せる 大きさ・「＋買う」は 下の ボタンに 重ならない（{out}）')
        # テスト版の 道具：「もらえる確率」の 下（対戦しなくても 勝った ときの 札と チケットを 試せる・勝ち負けの 数は かわらない）／App Store版には ない
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo'); ctx.add_init_script(FAKE); ctx.route(re.compile(r'^https?://(?!localhost)'), lambda r: r.abort()); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); A0 = APP; out = []
        for d in ('APP', 'TEST'):
            APP = A0.replace('/APP/', f'/{d}/'); boot(pg); pg.evaluate("() => { CBApp._netCall = () => new Promise(() => { }); CBApp._t.menu(); }"); pg.click('#cbOv .cbmenu [data-cb=net]'); pg.wait_for_timeout(200); pg.click('#cbOv .cbnet [data-cb=ntodds]'); pg.wait_for_timeout(150); out.append(pg.locator('#cbOv .cbmod [data-cb=tstn]').count())
        r = pg.evaluate("""async () => { const T = CBApp._t, o = [], w0 = [T.state.win, T.state.ms.cpu]; for (const t of ['nw5', 'nw4', 'nw3', 'nw2', 'nw1', 'nw0']) { const c0 = TengelCTix.all(); document.querySelector('#cbOv .cbmod [data-cb=tstn][data-t=' + t + ']').click(); await new Promise(r => setTimeout(r, 60)); const c1 = TengelCTix.all(); o.push([document.querySelector('#cbOv .cbmod .cbntk').getAttribute('aria-label'), c1.x2 - c0.x2, c1.x5 - c0.x5]); document.querySelector('#cbOv .cbmod [data-cb=ntodds]').click(); await new Promise(r => setTimeout(r, 40)); }
          return [o, w0[0] === T.state.win && w0[1] === T.state.ms.cpu, T.state.ctq.length]; }""")
        check(out == [0, 7] and r == [[[f'バトルコイン増幅チケット ×{x}を{n}枚もらったよ', n if x == 2 else 0, n if x == 5 else 0] for x, n in ((2, 1), (2, 2), (2, 3), (5, 1), (5, 2), (5, 3))], True, 0] and not errs, f'テスト版：「もらえる確率」の 下の 道具で 6種類の チケットを 試せる・App Store版には ない（{out}・{errs[:2]}）'); ctx.close(); APP = A0
        b.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)
print('\nぜんぶ OK' if not fails else f'\nNG {len(fails)}こ：' + ' / '.join(fails)); sys.exit(1 if fails else 0)
