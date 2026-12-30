# 第4.320版（2026.12.27-1）の テスト
#   python3 test_v320.py        （SHOTS=フォルダ で 画面を 写す・ios/tc_assets が ある とき だけ トレーニングセンターの 画面の テスト）
#   ① まさちゃん 2026/12/27 09:08「レースの買い目の予約や作戦会議のやりたいレースの予約など、完了した後が分かりにくいから、予約出来たなら予約ができたことが分かるようにして！」
#      → 予約できた 窓（rsv_ok.js の TengelRsv）・「予約済み」の しるし・一覧の 札が 光る
#   ② 09:17「トレーニングセンターのお世話トークンが25個溜まったら、通知をオンにしている人には、トレーニングセンターのお馬さんがお腹が減ってるよ！って通知送るようにしてほしい！
#      金のうんちをした時も、トレーニングセンター、何やらうんが良さそうだ！みたいな通知がユーザーに届くようにしてほしい！」→ 閉じて いる 間の うんち（tc_app.js の st.pq）・TCCareNotify・設定の オン／オフ
#   ③ 09:19「通知オフの人もアプリ開いた時には通知されるようにできる？」→ アプリの 中の お知らせ（app_note.js の TengelNote）
#   ④ 11:01「トレーニングセンターの撫でるは、少しルールを変更したい！ ハートを貰える時間に制限を無くして！ そのかわり一回にハートが貰える最大が３つにして！ 撫でるを開いて閉じるまでで1回計算
#      1/2でハート1個 1/5でハート2個 1/8でハート3個」→ tc_care.js の RULE.petHearts・petRoll（きまりの こまかい テストは test_tc_care.js）
import json, os, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
SRV = os.path.join(W, 'srv_v320'); PORT = 8920; APP = f'http://localhost:{PORT}/APP/'; STORE = f'http://localhost:{PORT}/STORE/'
SHOTS = os.environ.get('SHOTS'); fails = []; ONLY = os.environ.get('ONLY', '')      # ONLY=rsv,note,tc（とちゅうの 作業で えらんで 回す）


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


on = lambda k: not ONLY or k in ONLY.split(',')
rd = lambda p: open(p, encoding='utf8').read()
print('■ コード')
src, launch, tca, plan, noti, note, rok = rd('src.html'), rd('tc/tc_launch.js'), rd('tc/tc_app.js'), rd('tc/tc_plan.js'), rd('ios/Tengel.swiftpm/Notify.swift'), rd('app_note.js'), rd('rsv_ok.js')
check("completionHandler(notification.request.identifier.hasPrefix(notifyPrefix + \"tc-\") ? [] : [.banner, .list, .sound])" in noti and 'removeDeliveredNotifications' in noti and 'if let c = p["clear"] as? String' in noti,
      'Notify.swift：アプリを 開いて いる 間は トレーニングセンターの お知らせを 重ねて 出さない・開いたら 届いて いた 分を 消す')
check("if (st.betState === 'connecting') return;" in src and "items = items.concat(window.TCCareNotify())" in src and "'tengel:notesync'" in src, 'syncNotify：記録を 読む 前は 入れ直さない・トレーニングセンターの 分も 入れる')
check('const POOP_MAX = 3;' in tca and 'if (was && st && BR) awayPlan(tnow());' in tca and "if (st.pq && st.pq.length && t > 0.6) awayStep(gms);" in tca, 'tc_app.js：閉じる ときに 決めて・開いたら 地面に 出す')
check("/^tc-/.test(id) && window.TengelFront(true) && !tcIsOpen()" in launch and "/^tc-/.test(String(r.opened.id || ''))" in src, 'お知らせを 押すと トレーニングセンターが 開く（開いて いた とき・アプリを 閉じて いた とき）')

SRV_ENV = {k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(SRV_ENV, TARGET='app', TENGEL_TEST='1'))
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'STORE')], check=True, stdout=subprocess.DEVNULL, env=dict(SRV_ENV, HIST='hist_280.json', DROP='', TARGET='app'))
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'WEB')], check=True, stdout=subprocess.DEVNULL, env=dict(SRV_ENV, HIST='hist_280.json', DROP=''))
sys.path.insert(0, W)
from assets_dir import adir
TCA = adir('tc_assets'); HAVE = os.path.isdir(TCA) and len(os.listdir(TCA)) > 100
for d in ('APP', 'STORE'):
    p = os.path.join(SRV, d, 'index.html'); h = rd(p)
    open(p, 'w', encoding='utf8').write(h.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
    if HAVE:
        for f in os.listdir(TCA): os.path.exists(os.path.join(SRV, d, f)) or os.symlink(os.path.join(TCA, f), os.path.join(SRV, d, f))
ih, tb, wh = rd(os.path.join(SRV, 'STORE', 'index.html')), rd(os.path.join(SRV, 'STORE', 'tc_bundle.js')), rd(os.path.join(SRV, 'WEB', 'index.html'))
check('window.TengelRsv = {' in ih and 'window.TengelNote = {' in ih and 'window.TCCareNotify = function' in ih and 'awayPlan' in tb and 'まさちゃん' not in ih + tb and '10秒後に「お腹が減ってるよ」' not in tb,
      'App Store版の 中身：予約できた 窓・アプリの 中の お知らせ・閉じて いる 間の うんちが 入る／テストの 道具と 覚え書きは 入らない')
check('10秒後に「お腹が減ってるよ」' in rd(os.path.join(SRV, 'APP', 'tc_bundle.js')), 'テスト版の 道具：「10秒後に…」の ボタン')
check('window.TengelRsv = {' not in wh and 'window.TengelNote = {' not in wh, 'Web版には 入らない')
FAKE = re.search(r'\nFAKE = """(.*?)"""', rd('test_native.py'), re.S).group(1)
_ns = {}; exec(re.search(r'^FORM = .*?\n(?=DATE_AT)', rd('test_v233.py'), re.M | re.S).group(0), _ns); FORM = _ns['FORM']
# 時計：2026/10/10 14:38（日本）から すすむ。__shift(ミリ秒) で 進める・__hide(true/false) で 裏に まわす／もどる
CLOCK = """(() => { const D = Date; let OFF = +(sessionStorage.getItem('off') || (Date.UTC(2026, 9, 10, 5, 38, 30) - D.now())); sessionStorage.setItem('off', OFF); window.__shift = ms => { OFF += ms; sessionStorage.setItem('off', OFF); };
  class FD extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + OFF); } static now() { return D.now() + OFF; } }
  FD.UTC = D.UTC; FD.parse = D.parse; window.Date = FD;
  let hid = false; Object.defineProperty(document, 'hidden', { get: () => hid, configurable: true }); Object.defineProperty(document, 'visibilityState', { get: () => hid ? 'hidden' : 'visible', configurable: true });
  window.__hide = v => { hid = v; document.dispatchEvent(new Event('visibilitychange')); }; })();"""
GONE = "() => { const g = document.querySelector('#gate'); return !g || g.hidden || getComputedStyle(g).display === 'none'; }"
TXT = "(s) => { const o = document.querySelector(s); return o ? o.innerText.replace(/\\s+/g, ' ').trim() : null; }"
MIN = 60000


def ctx_of(b, auth='authorized', deny=False, form=FORM, w5=None, ls=None, size=(390, 844), sf=1, extra=''):
    cx = b.new_context(viewport={'width': size[0], 'height': size[1]}, device_scale_factor=sf, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True, is_mobile=True)
    cx.add_init_script(CLOCK); cx.add_init_script(FAKE)
    cx.add_init_script("window.__notify = { auth: sessionStorage.getItem('auth') || %s, deny: %s, items: [], calls: [], opened: JSON.parse(sessionStorage.getItem('opened') || 'null') }; sessionStorage.removeItem('opened');" % (json.dumps(auth), json.dumps(deny)))
    seed = {'tengel.form': json.dumps(form, ensure_ascii=False)}
    if w5: seed['tengel.win5'] = json.dumps(w5, ensure_ascii=False)
    seed.update(ls or {})
    cx.add_init_script("if (!sessionStorage.getItem('seeded')) { const s = %s; Object.keys(s).forEach(k => localStorage.setItem(k, s[k])); sessionStorage.setItem('seeded', '1'); } %s" % (json.dumps(seed), extra))
    cx.expose_binding('__saveBackup', lambda s, t: None); cx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
    return cx


def start(cx, errs, url=STORE):
    pg = cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.goto(url); enter(pg); return pg


def enter(pg):
    pg.wait_for_timeout(1300)
    for _ in range(40):
        if pg.evaluate(GONE): break
        if pg.locator('#gateGo').count():
            try: pg.locator('#gateGo').click(timeout=2000)
            except Exception: pass
        else:
            try: pg.locator('#gate').click(timeout=500)
            except Exception: pass
        pg.wait_for_timeout(200)
    pg.wait_for_timeout(1100); pg.evaluate("() => { const o = document.querySelector('#lgOv [data-lg=ok]'); if (o) o.click(); }"); pg.wait_for_timeout(500)


def shot(pg, name):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); pg.screenshot(path=os.path.join(SHOTS, name + '.png'))


def pop(pg): return pg.evaluate("() => { const o = document.querySelector('#rsvOk'); return o && !o.classList.contains('bye') ? { t: o.innerText.replace(/\\s+/g, ' ').trim(), ng: o.classList.contains('ng') } : null; }")
def bar(pg): return pg.evaluate("() => { const o = document.querySelector('#noteBar'); return o && !o.classList.contains('bye') ? o.innerText.replace(/\\s+/g, ' ').trim() : null; }")


def wait_bar(pg, ms=9000):
    try: pg.wait_for_function("() => window.TengelNote && TengelNote.isOpen()", timeout=ms)
    except Exception: return None
    pg.wait_for_timeout(550); return bar(pg)


def bets(pg): return pg.evaluate("async () => { await TengelLocal.ready; return TengelBets.rows().length; }")


srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        if on('rsv'):
            print('■ ① 予約できた 窓：買い目の 予約')
            errs = []; cx = ctx_of(b, 'notDetermined'); pg = start(cx, errs); T = lambda s: pg.evaluate(TXT, s)
            pg.locator('#result ol.zones > li:nth-child(1) .zrsv').click(); pg.wait_for_timeout(700); pg.locator('#recCard .rline.open [data-k=rldone]').click(); pg.wait_for_timeout(400)
            pg.evaluate("() => { const b = document.querySelector('#recCard [data-rsv=reserve]'); b.scrollIntoView({ block: 'center' }); b.click(); b.click(); }")      # 2回 つづけて 押す
            pg.wait_for_function("() => TengelRsv.isOpen()", timeout=8000); pg.evaluate("() => document.querySelector('#rsvOk').click()"); early = pop(pg); pg.wait_for_timeout(900); r = pop(pg)
            check(early and r and not r['ng'], '出て すぐに 外を 押しても 消えない（2回 押し）')
            check(all(x in r['t'] for x in ('予約できたよ！', '10/10（土） 15:40発走', '大井 8R', 'はなまる特別', '予約済み', '合計', '1点100円なら', '15:55に「結果を確認しよう！」とお知らせするよ', 'OK', '予約した買い目を見る')), f'窓の 中身：{r["t"][:150]}')
            check(pg.evaluate("() => window.__notify.calls.filter(c => c.op === 'permission').length") == 1 and bets(pg) == 1, '2回 押しても 予約は 1つ・はじめての 予約で「通知を許可しますか？」を 聞く')
            shot(pg, 'v320_rsv'); pg.wait_for_timeout(6000); check(pop(pg) is not None, 'OKを 押すまで 消えない（6秒 後も 出て いる）')
            pg.locator('#rsvOk [data-ro=ok]').click(); hit = pg.wait_for_function("() => { const b = document.querySelector('#rsvBtn'); return b && b.classList.contains('rohit'); }", timeout=4000)
            check(bool(hit) and pop(pg) is None, 'OK → 札が 上の「結果待ち」へ 飛んで 光る'); pg.wait_for_timeout(1300)
            r = pg.evaluate("() => { const c = document.querySelector('#recCard'), z = document.querySelector('#result .zrsv.on'); return { band: (c.querySelector('.rsvbd') || {}).innerText, z: z && z.textContent.trim(), n: document.querySelector('#rsvBtn').innerText.replace(/\\s+/g, ''), fly: document.querySelectorAll('.rofly').length }; }")
            check(r['band'] and '予約済み（結果待ち）' in r['band'] and '10/10 14:' in r['band'] and '点' in r['band'] and r['z'] == '予約済み' and r['n'].endswith('1') and r['fly'] == 0, f'買い目の カードに 緑の 帯「予約済み」・ゾーンの ボタンも「予約済み」・結果待ち 1 {r}')
            # 選び直す → 入れかえた ことが 分かる
            ed = pg.locator('#result ol.zones > li:nth-child(2) .zrsv')      # 2つめの ゾーンを 足す ＝ 予約した 行から 選び直す
            if ed.count():
                ed.click(); pg.wait_for_timeout(900)
                if pg.locator('#recCard .rline.open [data-k=rldone]').count(): pg.locator('#recCard .rline.open [data-k=rldone]').click(); pg.wait_for_timeout(300)
                pg.locator('#recCard [data-rsv=reserve]').click(); pg.wait_for_timeout(1000); r = pop(pg); check(r and '選び直した買い目に入れ替えたよ' in r['t'] and bets(pg) == 1, '選び直す → 「選び直した買い目に入れ替えたよ」')
                pg.locator('#rsvOk [data-ro=more]').click(); pg.wait_for_timeout(700); check(pg.locator('#rsvOv').count() == 1 and pop(pg) is None, '「予約した買い目を見る」→ 予約レースの 一覧'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
            check(not errs, f'エラー なし {errs[:2]}'); cx.close()
            errs = []; cx = ctx_of(b, 'notDetermined', deny=True, size=(320, 568)); pg = start(cx, errs)
            pg.locator('#result ol.zones > li:nth-child(1) .zrsv').click(); pg.wait_for_timeout(700); pg.locator('#recCard .rline.open [data-k=rldone]').click(); pg.wait_for_timeout(2600)
            pg.locator('#recCard [data-rsv=reserve]').click(); pg.wait_for_timeout(1300); r = pop(pg)
            q = pg.evaluate("() => { const t = document.querySelector('#toast'), g = document.querySelector('#rsvOk [data-ro=ok]').getBoundingClientRect(); return { toast: !t.hidden && t.textContent, ok: g.top > 0 && g.bottom < innerHeight, w: document.querySelector('#rsvOk .rok').scrollWidth <= document.querySelector('#rsvOk .rok').clientWidth }; }")
            check(r and '端末の通知が許可されていないよ。アプリを開いたときに画面の上でお知らせするね' in r['t'] and not (q['toast'] or '').startswith('お知らせが許可') and q['ok'] and q['w'], f'通知を 許可しない → 窓の 🔕 の 行が かわる・小さい 画面でも OK が 見える {q}'); shot(pg, 'v320_rsv_se')
            pg.keyboard.press('Escape'); pg.wait_for_timeout(500); check(pop(pg) is None, 'Escape でも 閉じる')
            check(not errs, f'エラー なし {errs[:2]}'); cx.close()
            # 発走の 1分後を すぎた
            errs = []; cx = ctx_of(b); pg = start(cx, errs)
            pg.locator('#result ol.zones > li:nth-child(1) .zrsv').click(); pg.wait_for_timeout(700); pg.locator('#recCard .rline.open [data-k=rldone]').click(); pg.wait_for_timeout(400)
            pg.evaluate("() => __shift(70 * 60000)"); pg.locator('#recCard [data-rsv=reserve]').click(); pg.wait_for_timeout(1300); r = pop(pg)
            check(r and r['ng'] and '予約できなかったよ' in r['t'] and '1分後を過ぎたので、予約できないよ' in r['t'] and '予約済み' not in r['t'] and '見る' not in r['t'], f'発走の 1分後を すぎた → 赤い「予約できなかったよ」：{(r or {}).get("t", "")[:120]}')
            pg.locator('#rsvOk [data-ro=ok]').click(); pg.wait_for_timeout(800); check(pg.locator('.rofly').count() == 0 and pg.locator('#result .zrsv.on').count() == 0, '予約できなかった ときは 飛ばない・「予約済み」に ならない')
            check(not errs, f'エラー なし {errs[:2]}'); cx.close()

            print('■ ① 予約できた 窓：単勝5連勝・作戦会議')
            def wf(r, v, s, n): f = json.loads(json.dumps(FORM)); f.update({'r': str(r), 'venue': v, 'start': s, 'rname': n}); return f
            W5 = {'date': '2026-10-10', 'budget': '10000', 'mode': 'auto', 'races': [{'form': wf(9 + i % 3, ['京都', '東京', '新潟', '京都', '東京'][i], ['14:50', '15:00', '15:10', '15:20', '15:40'][i], 'はなまる特別'), 'pick': None} for i in range(5)]}
            errs = []; cx = ctx_of(b, 'notDetermined', w5=W5); pg = start(cx, errs)
            pg.evaluate("() => document.querySelector('.tabbar button[data-tab=win5]').click()"); pg.wait_for_timeout(900)
            pg.evaluate("() => { const b = document.querySelector('[data-w5act=reserve]'); b.scrollIntoView({ block: 'center' }); b.click(); }"); pg.wait_for_timeout(1300); r = pop(pg)
            check(r and not r['ng'] and all(x in r['t'] for x in ('予約できたよ！', '単勝5連勝', '① 京都9R', '⑤ 東京10R', '合計', '最後の発走 15:40', '15:55に「結果を確認しよう！」とお知らせするよ')), f'単勝5連勝：{(r or {}).get("t", "")[:150]}')
            check(pg.evaluate("() => window.__notify.auth") == 'authorized' and len(pg.evaluate("() => window.__notify.items")) == 1, '通知の 許可を 聞いて、お知らせも 入る')
            pg.locator('#rsvOk [data-ro=ok]').click(); pg.wait_for_timeout(1500)
            if HAVE or True:      # 作戦会議（tc_bundle.js は 絵が なくても 読める）
                pg.evaluate("() => document.querySelector('#planBtn').click()"); pg.wait_for_selector('#tcPlan [data-p=add]', timeout=15000); pg.wait_for_timeout(500)
                pg.locator('#tcPlan [data-p=add]').click(); pg.wait_for_timeout(300)
                bt = pg.evaluate("() => document.querySelector('#tcPlan [data-p=save]').textContent.trim()")
                pg.fill('#tcPlan [data-f=name]', '京都11R はなまる特別'); pg.fill('#tcPlan [data-f=time]', '15:30'); pg.fill('#tcPlan [data-f=n]', '16'); pg.fill('#tcPlan [data-f=dist]', '1600')
                pg.locator('#tcPlan [data-p=save]').click(); pg.wait_for_timeout(1200); r = pop(pg)
                check(bt == '予約する' and r and '予約できたよ！' in r['t'] and '京都11R はなまる特別' in r['t'] and '16頭・1600m' in r['t'] and '通知はオフだよ。アプリを開いたときに画面の上でお知らせするね' in r['t'], f'作戦会議（ボタン「{bt}」）：{(r or {}).get("t", "")[:170]}')
                pg.locator('#rsvOk [data-ro=ok]').click(); pg.wait_for_timeout(1100)
                r = pg.evaluate("() => { const c = document.querySelector('#tcPlan .rc[data-rid]'); return c && [c.classList.contains('nw'), (c.querySelector('.okt') || {}).innerText]; }"); check(r and r[0] and '予約できたよ' in (r[1] or ''), f'一覧の 札が 光って「予約できたよ」{r}')
                pg.wait_for_timeout(6500); r = pg.evaluate("() => { const c = document.querySelector('#tcPlan .rc[data-rid]'); return c && [c.classList.contains('nw'), (c.querySelector('.okt') || {}).innerText]; }"); check(r and not r[0] and '予約済み' in (r[1] or ''), f'そのあとは いつも「予約済み」の しるし {r}')
            check(not errs, f'エラー なし {errs[:2]}'); cx.close()

        if on('sync'):
            print('■ ② iPhoneに 入れる お知らせ（お世話トークンが 25個・金のうんち）')
            TCS = "(o) => { const n = Date.now(); localStorage.setItem('tengel.tc', JSON.stringify(Object.assign({ v: 1, stock: 25, stockAt: n, cares: 3, seen: n, poops: [], pq: [] }, o, { stockAt: n + (o.dAt || 0), pq: (o.pq || []).map(q => ({ at: n + q[0], g: q[1] })) }))); }"
            GET = "() => { const n = Date.now(); return TCCareNotify().map(x => [x.id, Math.round((x.at - n) / 60000), x.title, x.body]); }"
            errs = []; cx = ctx_of(b); pg = start(cx, errs)
            check(pg.evaluate(GET) == [], 'トレーニングセンターを 開いた ことが ない 人には 出さない')
            for stock, dat, want in ((0, 0, 40), (3, 0, 40), (5, 0, 32), (20, 0, 8), (24, 0, 8), (21, -5 * MIN, 3), (0, -20 * MIN, 20)):
                pg.evaluate(TCS, {'stock': stock, 'dAt': dat}); r = pg.evaluate(GET); check(len(r) == 1 and r[0][0] == 'tc-full' and r[0][1] == want, f'トークン {stock}個（数えはじめ {int(-dat / MIN)}分前）→ {want}分後 {[x[:2] for x in r]}')
            check(r[0][2] == '🥕 お世話トークンが25個たまったよ' and r[0][3] == 'トレーニングセンターのお馬さんがお腹が減ってるよ！', f'文：{r[0][2]}／{r[0][3]}')
            pg.evaluate(TCS, {'stock': 25}); check(pg.evaluate(GET) == [], 'もう 25個 ある まま 閉じた → 出さない')
            pg.evaluate(TCS, {'stock': 25, 'pq': [[6 * MIN, 0], [12 * MIN, 1], [30 * MIN, 1]]}); r = pg.evaluate(GET); check(len(r) == 1 and r[0][:2] == ['tc-gold', 12] and '何やらうんが良さそうだ！' in r[0][3] and 'トレーニングセンター' in r[0][2], f'金のうんち：1つめの 時刻に {r}')
            pg.evaluate(TCS, {'stock': 25, 'pq': [[6 * MIN, 0]]}); check(pg.evaluate(GET) == [], 'ふつうの うんち だけ → 出さない')
            pg.evaluate(TCS, {'stock': 0, 'pq': [[12 * MIN, 1]]}); pg.evaluate("() => syncNotify()"); pg.wait_for_timeout(300)
            ids = lambda: pg.evaluate("() => window.__notify.items.map(x => x.id).sort()"); check(ids() == ['tc-full', 'tc-gold'], f'iPhoneに 入れた {ids()}')
            # つづけて よんでも 1つずつ：さいごの 中身が 残る
            r = pg.evaluate("""async () => { const n0 = window.__notify.calls.filter(c => c.op === 'sync').length, k = 'tengel.tc', s = JSON.parse(localStorage.getItem(k)); const a = syncNotify(); s.pq = []; localStorage.setItem(k, JSON.stringify(s)); const b = syncNotify(), c = syncNotify(); await Promise.all([a, b, c]);
              return { n: window.__notify.calls.filter(c => c.op === 'sync').length - n0, ids: window.__notify.items.map(x => x.id).sort() }; }""")
            check(r['n'] == 2 and r['ids'] == ['tc-full'], f'つづけて 3回 よぶ → 入れ直しは 2回（1つずつ）・さいごの 中身に なる {r}')
            # 夜：11時〜7時の 分は 朝 7時
            pg.evaluate("() => __shift(8 * 3600000 + 10 * 60000)"); at = "() => TCCareNotify().map(x => new Date(x.at).toLocaleString('ja-JP'))"      # 22:48
            pg.evaluate(TCS, {'stock': 20}); r = pg.evaluate(at); check(len(r) == 1 and '22:5' in r[0], f'夜 10時台は そのまま {r}')
            pg.evaluate(TCS, {'stock': 0}); r = pg.evaluate(at); check(r == ['2026/10/11 7:00:00'], f'夜 11時すぎに たまる 分 → 次の 朝 7時 {r}')
            pg.evaluate(TCS, {'stock': 0, 'pq': [[30 * MIN, 1]]}); r = pg.evaluate("() => TCCareNotify().map(x => [x.id, x.title, x.body])"); check(len(r) == 1 and 'お馬さんがお腹が減ってるよ！何やらうんも良さそうだ！' == r[0][2], f'朝 7時に 2つ 重なる → 1つに まとめる {r}')
            pg.evaluate("() => __shift(4 * 3600000)"); pg.evaluate(TCS, {'stock': 0}); r = pg.evaluate(at); check(r == ['2026/10/11 7:00:00'], f'夜中 2時台 → その 朝 7時 {r}')
            pg.evaluate("() => __shift(8 * 3600000)")
            # 設定の オン／オフ
            pg.evaluate(TCS, {'stock': 0, 'pq': [[12 * MIN, 1]]}); pg.evaluate("() => document.querySelector('.tabbar button[data-tab=set]').click()"); pg.wait_for_timeout(700)
            c = pg.locator('#setNotify'); t = c.inner_text(); check('トレーニングセンターのお知らせ' in t and 'お世話トークンが25個たまったとき' in t and '夜11時から7時までの分は、7時に届くよ' in t and 'アプリを開いたときに画面の上でお知らせするよ' in t and 'iPhone' not in re.sub(r'iPhoneの設定で', '', t), '設定に「トレーニングセンターのお知らせ」')
            pg.evaluate("() => syncNotify()"); pg.wait_for_timeout(300); a = ids(); c.locator('#notifyTcSeg button[data-v="0"]').click(); pg.wait_for_timeout(700); bb = ids(); tt = pg.evaluate(TXT, '#notifyTcState')
            c.locator('#notifyTcSeg button[data-v="1"]').click(); pg.wait_for_timeout(700); check(a == ['tc-full', 'tc-gold'] and bb == [] and '閉じている間のお知らせは出ないよ' in tt and ids() == a, f'オフ → 待って いた 分が 消える・オン → また 入る {a} {bb} {ids()}')
            c.locator('#notifyTcSeg button[data-v="0"]').click(); pg.wait_for_timeout(500); c.scroll_into_view_if_needed(); shot(pg, 'v320_set')
            pg.reload(); enter(pg); pg.evaluate("() => document.querySelector('.tabbar button[data-tab=set]').click()"); pg.wait_for_timeout(900); check(pg.evaluate("() => document.querySelector('#notifyTcSeg [aria-pressed=true]').dataset.v") == '0' and ids() == [], '開き直しても オフの まま')
            check(not errs, f'エラー なし {errs[:2]}'); cx.close()
            errs = []; cx = ctx_of(b, 'notDetermined'); pg = start(cx, errs); pg.evaluate("() => document.querySelector('.tabbar button[data-tab=set]').click()"); pg.wait_for_timeout(700)
            t0 = pg.evaluate(TXT, '#notifyTcState'); pg.locator('#notifyTcSeg button[data-v="1"]').click(); pg.wait_for_timeout(800); check('「オン」を押すと' in t0 and pg.evaluate("() => window.__notify.auth") == 'authorized' and '通知は許可されているよ' in pg.evaluate(TXT, '#notifyTcState'), f'まだ 許可を 聞いて いない → 「オン」で 聞く（{t0}）'); cx.close()

        if on('note'):
            print('■ ③ アプリの 中の お知らせ（通知オフの人）')
            PLAN = lambda on_, tm='14:52', ntf=(10,): json.dumps({'v': 1, 'on': on_, 'races': [{'id': 'p1', 'date': '2026-10-10', 'time': tm, 'name': '京都11R はなまる特別', 'n': 16, 'dist': 1600, 'venue': '京都', 'r': 11, 'memo': '', 'notify': list(ntf)}]}, ensure_ascii=False)
            SEED = "() => { const n = Date.now(); localStorage.setItem('tengel.tc', JSON.stringify({ v: 1, stock: 5, stockAt: n - 3600000, cares: 3, seen: n - 3600000, poops: [], pq: [{ at: n - 1500000, g: 0 }, { at: n - 600000, g: 1 }] })); }"
            errs = []; cx = ctx_of(b, 'denied', ls={'tengel.plan': PLAN(False)}); pg = start(cx, errs)
            r = wait_bar(pg); check(r and r.startswith('まもなく発走！') and '14:52 発走（あと1' in r, f'開いた とき：作戦会議の レース（発走の 20分前から）：{r}'); shot(pg, 'v320_note_plan')
            pg.locator('#noteBar [data-nb=go]').click(); pg.wait_for_selector('#tcPlan .rc', timeout=15000); check(bar(pg) is None, '押すと 作戦会議が 開く'); pg.wait_for_timeout(1500)
            pg.evaluate(SEED); pg.evaluate("() => syncNotify()"); pg.wait_for_timeout(2600); check(bar(pg) is None, '作戦会議を 開いて いる 間は トレーニングセンターの お知らせは 待つ')
            pg.evaluate("() => TCPlan.close()"); r = wait_bar(pg); check(r == 'トレーニングセンター お馬さんがお腹が減ってるよ！ 何やらうんも良さそうだ！', f'閉じると 出る（2つは 1枚に）：{r}'); shot(pg, 'v320_note_tc')
            t0 = time.time(); pg.wait_for_function("() => !document.querySelector('#noteBar')", timeout=12000); sec = time.time() - t0; check(6 < sec < 9, f'さわらなければ 8秒ぐらいで 消える（{sec:.1f}秒）')
            pg.wait_for_timeout(3000); pg.evaluate("() => { __hide(true); }"); pg.wait_for_timeout(200); pg.evaluate("() => { __shift(60000); __hide(false); }"); pg.wait_for_timeout(3500); check(bar(pg) is None, '同じ ことは 2回 出さない（裏に まわして もどっても）')
            pg.reload(); enter(pg); pg.wait_for_timeout(3500); check(bar(pg) is None, '開き直しても 出さない')
            check(not errs, f'エラー なし {errs[:2]}'); cx.close()

            errs = []; cx = ctx_of(b, 'authorized', ls={'tengel.plan': PLAN(True)}); pg = start(cx, errs); pg.evaluate(SEED); pg.evaluate("() => TengelNote._t.front(Date.now())"); pg.evaluate("() => syncNotify()"); pg.wait_for_timeout(3000)
            check(bar(pg) is None and pg.evaluate("() => { const S = JSON.parse(localStorage.getItem('tengel.note') || '{}').seen || {}; return Object.keys(S).length; }") >= 2, '通知オンの 人：閉じて いる 間に iPhoneに 届いた 分は 重ねて 出さない')
            pg.evaluate("() => { const n = Date.now(); localStorage.setItem('tengel.tc', JSON.stringify({ v: 1, stock: 20, stockAt: n - 8 * 60000 + 4000, cares: 3, seen: n, poops: [], pq: [] })); return syncNotify(); }")
            r = wait_bar(pg, 12000); check(r and r.startswith('🥕 お世話トークンが25個たまったよ') and 'お馬さんがお腹が減ってるよ！' in r, f'通知オンの 人でも、アプリを 開いて いる 間に たまった 分は 画面の 上に：{r}')
            check(not errs, f'エラー なし {errs[:2]}'); cx.close()

            # 結果を 確認しよう！：予約 → 裏に まわす → 4時間後に もどる
            errs = []; cx = ctx_of(b, 'denied'); pg = start(cx, errs)
            def rsv(r_, start_, name):
                pg.evaluate("([r, s, n]) => { document.querySelector('.tabbar button[data-tab=judge]').click(); const set = (id, v) => { const e = document.querySelector(id); if (e) { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); } }; set('#fR', r); set('#fStart', s); set('#fRname', n); }", [r_, start_, name]); pg.wait_for_timeout(700)
                pg.locator('#result ol.zones > li:nth-child(1) .zrsv').click(); pg.wait_for_timeout(600); pg.locator('#recCard .rline.open [data-k=rldone]').click(); pg.wait_for_timeout(300)
                pg.locator('#recCard [data-rsv=reserve]').click(); pg.wait_for_function("() => TengelRsv.isOpen()", timeout=8000); pg.evaluate("() => TengelRsv.drop()"); pg.wait_for_timeout(500)
            ids_ = pg.evaluate("() => [...document.querySelectorAll('#v-judge input,#v-judge select')].map(e => e.id).filter(Boolean)")
            rsv('8', '15:40', 'はなまる特別'); pg.evaluate("() => __hide(true)"); pg.wait_for_timeout(200); pg.evaluate("() => { __shift(4 * 3600000); __hide(false); }")
            r = wait_bar(pg); check(r and r.startswith('結果を確認しよう！') and '8R はなまる特別' in r, f'もどった とき：{r}'); shot(pg, 'v320_note_race')
            pg.locator('#noteBar [data-nb=go]').click(); pg.wait_for_timeout(1000); r = pg.evaluate("() => [document.querySelector('.tabbar button[aria-selected=true]').dataset.tab, !!document.querySelector('#recList .lrow.open, #recList .lrow[data-id]')]"); check(r == ['rec', True], f'押すと 記録タブの その レース {r}')
            pg.wait_for_timeout(1500); check(bar(pg) is None, '1回 だけ')
            # 上へ はらう
            pg.evaluate("() => { TengelNote._t.reset(); TengelNote.check(); }"); r = wait_bar(pg)
            pg.evaluate("""() => { const o = document.querySelector('#noteBar .nbg'), T = (y) => new Touch({ identifier: 1, target: o, clientX: 180, clientY: y }), f = (t, y) => o.dispatchEvent(new TouchEvent(t, { bubbles: true, cancelable: true, touches: t === 'touchend' ? [] : [T(y)], changedTouches: [T(y)] })); f('touchstart', 60); f('touchmove', 40); f('touchmove', 20); f('touchend', 20); }""")
            pg.wait_for_timeout(400); check(r and bar(pg) is None and pg.evaluate("() => document.querySelector('.tabbar button[aria-selected=true]').dataset.tab") == 'rec', '上へ はらうと 消える（画面は 移らない）')
            check(not errs, f'エラー なし {errs[:2]}'); cx.close()
            # まとめ方・古い もの・待つ とき（もとを 入れかえて 見る）
            errs = []; cx = ctx_of(b, 'denied'); pg = start(cx, errs); pg.wait_for_timeout(1500)
            r = pg.evaluate("""() => { const n = Date.now(), M = 60000, R = (i, d) => ({ id: 'r' + i, key: 'race-r' + i + '@1', at: n - d, title: '結果を確認しよう！', body: '京都 ' + i + 'R', name: '京都 ' + i + 'R', kind: 'race', on: true, go: () => { window.__go = i; }, list: () => { window.__go = 'list'; } });
              window.__noteSrc = [() => [R(1, 40 * M), R(2, 30 * M), R(3, 20 * M), R(4, 8 * 86400000), R(5, -5 * M)]]; const d = TengelNote._t.due(), g = TengelNote._t.groups(d.items); return { n: d.items.length, next: Math.round((d.next - n) / M), g: g.map(x => [x.title, x.body, x.keys.length]) }; }""")
            check(r == {'n': 3, 'next': 5, 'g': [['結果を確認しよう！', '京都 3R・京都 2R ほか1レース', 3]]}, f'結果の 確認が 3つ → 1枚・7日より 前は 出さない・つぎの 時刻 {r}')
            pg.evaluate("() => { const o = document.createElement('div'); o.id = 'lgOv'; o.style.cssText = 'position:fixed;inset:0;background:#0008;z-index:60'; document.body.appendChild(o); TengelNote.check(); }"); pg.wait_for_timeout(2500); w = bar(pg); pg.evaluate("() => document.querySelector('#lgOv').remove()"); r = wait_bar(pg)
            check(w is None and r and '京都 3R・京都 2R' in r, f'ログインボーナスの 窓が 出て いる 間は 待つ → 閉じたら 出る {r}'); pg.locator('#noteBar [data-nb=go]').click(); pg.wait_for_timeout(300); check(pg.evaluate("() => window.__go") == 'list', '押すと 予約レースの 一覧')
            # 的中の 演出の あとに 残る 部品（#fxVh）が あっても 出る・どの 着せ替えの どの タブでも「いつもの 画面」と 分かる
            r = pg.evaluate("""async () => { const w = ms => new Promise(r => setTimeout(r, ms)), bad = []; if (!document.querySelector('#fxVh')) { const h = document.createElement('div'); h.id = 'fxVh'; h.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden'; document.body.appendChild(h); }
              const ids = window.__KS.themes.map(t => t.id); for (const id of ids) { try { await TengelKisekae.apply(id, false); } catch (e) { bad.push(id + ':' + e.message); } await w(120);
                for (const t of ['judge', 'win5', 'rec', 'stats', 'set']) { const b = document.querySelector('.tabbar button[data-tab=' + t + ']'); if (!b) { bad.push('タブなし ' + t); continue; } b.click(); await w(30); for (const y of [0, 500, 1400]) { window.scrollTo(0, y); await w(10); if (TengelNote._t.held('race')) { const e = document.elementFromPoint(innerWidth / 2, Math.round(innerHeight * .52)); bad.push([id, t, y, e && (e.id || e.className || e.tagName)].join('/')); } } } }
              return { n: ids.length, bad: bad.slice(0, 6), k: bad.length }; }""")
            check(r['n'] == 36 and r['k'] == 0, f'36の 着せ替え × 5つの タブ：いつもの 画面では 待たない（{r}）')
            check(not errs, f'エラー なし {errs[:2]}'); cx.close()

        if on('tc') and HAVE:
            print('■ ② 閉じて いる 間の うんち')
            TCON = "() => window.TCApp && document.querySelector('#tcOv.on') && !document.querySelector('#tcOv .tcld')"
            def tc_on(pg): pg.evaluate("() => TCOpen()"); pg.wait_for_function(TCON, timeout=120000); pg.evaluate("() => TCApp._t.govSet(0, true)"); pg.wait_for_timeout(1000)
            errs = []; cx = ctx_of(b); pg = start(cx, errs); tc_on(pg)
            r = pg.evaluate("""() => { const st = TCApp.state, T = TCApp._t, n0 = Date.now(), keep = [st.pq, st.poops]; let first = 0, cnt = 0, gold = 0, any = 0, last = 0, bad = 0; const N = 20000;
              for (let i = 0; i < N; i++) { st.pq = []; st.poops = []; T.awayPlan(n0); const q = st.pq; cnt += q.length; first += q[0].at - n0; last += q[2].at - n0; const g = q.filter(x => x.g).length; gold += g; if (g) any++; if (q.some((x, k) => (x.at - n0) % 120000 || (k && x.at <= q[k - 1].at))) bad++; }
              const lens = [0, 1, 2, 3].map(k => { st.pq = []; st.poops = Array.from({ length: k }, () => ({ x: 1, y: 1 })); T.awayPlan(n0); return st.pq.length; }); [st.pq, st.poops] = keep;
              return { avg: cnt / N, first: first / N / 60000, last: last / N / 60000, gold: gold / cnt, any: any / N, bad, lens }; }""")
            check(r['avg'] == 3 and abs(r['first'] - 14) < 0.6 and abs(r['last'] - 42) < 1 and abs(r['gold'] - 0.05) < 0.006 and abs(r['any'] - 0.1426) < 0.012 and not r['bad'] and r['lens'] == [3, 2, 1, 0],
                  f'きまり：2分ごとに 1/7（1つめ 平均 {r["first"]:.1f}分・3つめ {r["last"]:.1f}分）・金 {r["gold"] * 100:.1f}%・3つ したとき 金が ある {r["any"] * 100:.1f}%・地面に 3こまで {r["lens"]}')
            CL = "() => { TCApp.close(); }"
            pg.evaluate("() => { const st = TCApp.state; st.poops = []; TCCare._hb[1].poops = []; st.trash = []; TCCare._hb[1].trash = []; st.trashAt = Date.now() + 9e7; }"); pg.wait_for_timeout(300); pg.evaluate(CL); pg.wait_for_timeout(500)
            r = pg.evaluate("() => { const s = JSON.parse(localStorage.getItem('tengel.tc')); return { q: s.pq.length, all: s.pq.every(x => x.at > Date.now()), ids: window.__notify.items.map(x => x.id), full: TCCareNotify().filter(x => x.id === 'tc-full').length }; }")
            check(r['q'] == 3 and r['all'] and r['full'] == (1 if 'tc-full' in r['ids'] else 0), f'閉じると 決めて 保存・お知らせを 入れ直す {r}')
            # 2つは もう した（1つは 金）・1つは まだ
            pg.evaluate("() => { const n = Date.now(), k = 'tengel.tc', s = JSON.parse(localStorage.getItem(k)); s.pq = [{ at: n - 1200000, g: 0 }, { at: n - 600000, g: 1 }, { at: n + 600000, g: 1 }]; s.stock = 25; s.stockAt = n; localStorage.setItem(k, JSON.stringify(s)); Object.assign(TCApp.state, s); }")
            tc_on(pg); pg.wait_for_function("() => (TCApp.state.poops || []).length >= 2", timeout=20000); pg.wait_for_timeout(400)
            r = pg.evaluate("() => { const s = TCApp.state, h = TCCare._hb[1]; return { p: s.poops.map(q => q.gold), pq: s.pq, msg: document.querySelector('#tcOv .tcmsg').textContent.replace(/\\s+/g, ''), far: Math.hypot(s.poops[0].x - s.poops[1].x, (s.poops[0].y - s.poops[1].y) * 2), inb: s.poops.every(q => Math.abs(q.x - 526) <= 345 && Math.abs(q.y - 1110) <= 260), clear: window.__notify.calls.filter(c => c.op === 'sync').pop().clear }; }")
            check(r['p'] == [False, True] and r['pq'] == [] and '何やらうんが良さそうだ！お掃除してみよう' in r['msg'] and r['far'] >= 78 and r['inb'] and r['clear'] == 'tc-', f'開くと 地面に ある（1つは 金）・まだの 分は すてる・「何やらうんが良さそうだ！」・届いて いた お知らせを 消す {r}')
            shot(pg, 'v320_tc_gold')
            # お掃除 → 高確ゾーン（いつもの しかけが そのまま 動く）
            r = pg.evaluate("() => { const h = TCCare._hb[1]; return [h.poops.length, h.poops.some(q => q.gold), TCCare.canClean ? TCCare.canClean() : null]; }"); check(r[0] == 2 and r[1], f'お掃除できる うんちに なって いる {r}')
            # アプリの 中の お知らせ：トレーニングセンターを 開いて いる 間は 出ない → 閉じた 後 も「見た」ので 出ない
            pg.evaluate("() => TengelNote.check()"); pg.wait_for_timeout(700); check(bar(pg) is None, 'トレーニングセンターを 開いて いる 間は 出さない')
            pg.evaluate(CL); pg.wait_for_timeout(2500); check(bar(pg) is None, '開いて 見た 後に 閉じても 出さない')
            # お知らせを 押して 開く（アプリを 開いて いる とき）
            pg.evaluate("() => document.dispatchEvent(new CustomEvent('tengel:native', { detail: { name: 'notify', payload: { race: '', id: 'tc-full' } } }))"); pg.wait_for_function(TCON, timeout=60000); check(True, 'お知らせを 押すと トレーニングセンターが 開く'); pg.evaluate(CL); pg.wait_for_timeout(400)
            # トレーニングセンターを 開いた まま「結果を確認しよう！」を 押す → 閉じて から 記録タブ（前は うしろで 開いて 見えなかった）
            pg.evaluate("() => TCOpen()"); pg.wait_for_function(TCON, timeout=60000); pg.wait_for_timeout(300)
            pg.evaluate("() => document.dispatchEvent(new CustomEvent('tengel:native', { detail: { name: 'notify', payload: { race: 'x-none', id: 'x-none' } } }))"); pg.wait_for_timeout(500)
            check(not pg.evaluate("() => !!document.querySelector('#tcOv.on')") and 'その記録が見つからないよ' in (pg.evaluate("() => document.querySelector('#toast').textContent") or ''), 'トレーニングセンターを 開いて いる ときに 結果の お知らせを 押す → 閉じて から 移る')
            # カードバトル：対戦の 途中は 閉じない（知らせる だけ）・対戦の 外なら 閉じて 開く
            r = pg.evaluate("""async () => { const w = ms => new Promise(r => setTimeout(r, ms)), o = document.createElement('div'); o.id = 'cbOv'; o.className = 'on'; document.body.appendChild(o); const L = [], keep = window.CBApp;
              window.CBApp = { close: () => { L.push('close'); o.remove(); }, _t: { match: {}, ended: false, toast: t => L.push(t) } };
              const f = id => document.dispatchEvent(new CustomEvent('tengel:native', { detail: { name: 'notify', payload: { race: '', id } } }));
              f('tc-full'); await w(400); const a = !!document.querySelector('#tcOv.on'); window.CBApp._t.ended = true; f('tc-full'); await w(1500); const b = !!document.querySelector('#tcOv.on'); window.CBApp = keep; o.remove(); return { L, a, b }; }""")
            check(r == {'L': ['対戦が終わったら見てね', 'close'], 'a': False, 'b': True}, f'カードバトルの 対戦の 途中 → 「対戦が終わったら見てね」・対戦の 外 → 閉じて トレーニングセンター {r}'); pg.evaluate(CL); pg.wait_for_timeout(400)
            # アプリを 閉じて いた とき
            pg.evaluate("() => sessionStorage.setItem('opened', JSON.stringify({ id: 'tc-gold', race: '' }))"); pg.reload(); enter(pg)
            try: pg.wait_for_function(TCON, timeout=90000); ok = True
            except Exception: ok = False
            check(ok, 'アプリを 閉じて いた ときに 押しても 開く'); check(not errs, f'エラー なし {errs[:2]}'); cx.close()
            print('■ テスト版の 道具：10秒後に お知らせ')
            errs = []; cx = ctx_of(b, 'denied'); pg = start(cx, errs, APP); pg.evaluate("() => __shift(12 * 3600000)"); tc_on(pg)      # 夜 2時台でも すぐ
            for k, w in (('full', 'お腹が減ってるよ'), ('gold', '何やらうんが良さそうだ！')):
                pg.evaluate("() => { const S = TCCare.S; S.busy = false; }"); pg.evaluate("() => { if (!TCTest.isOpen()) document.querySelector('#tcOv [data-tc=\"test\"]').click(); }"); pg.wait_for_timeout(400)
                bt = pg.locator(f'#tct .ttb[data-a="noti"]').nth(0 if k == 'full' else 1); bt.scroll_into_view_if_needed(); bt.click(); pg.wait_for_timeout(500)
                it = pg.evaluate("() => { const n = Date.now(); return window.__notify.items.filter(x => /^tc-/.test(x.id)).map(x => [x.id, Math.round((x.at - n) / 1000)]); }")
                r = wait_bar(pg, 16000); check(any(x[0] == 'tc-' + k and 6 <= x[1] <= 11 for x in it) and r and w in r, f'「{bt.text_content() if bt.count() else k}」：{it} → {r}')
                pg.evaluate("() => TengelNote.drop()"); tc_on(pg)
            check(not errs, f'エラー なし {errs[:2]}'); cx.close()
        if on('pet') and HAVE:
            print('■ ④ 撫でる：開いて 閉じるまでに 1回 くじ（時間の 制限なし）')
            TCON = "() => window.TCApp && document.querySelector('#tcOv.on') && !document.querySelector('#tcOv .tcld')"
            PTS = """() => { const [HO] = TCCare._hb, z = TCCare.view(), r = document.querySelector('#tcOv .tcst').getBoundingClientRect();
              return ['poll', 'withers'].map(n => { const p = TCHorse.where(HO, n); return [r.left + ((p[0] - z.cx) * z.z + 526) / 1052 * r.width, r.top + ((p[1] - z.cy) * z.z + 828.5) / 1657 * r.height]; }); }"""
            HOLD = "() => { const s = TCApp.state, n = Date.now(); s.stockAt = n + 9e6; s.trashAt = n + 9e6; s.trash = []; s.hauto = n + 9e6; TCCare._hb[1].trash = []; }"      # 時間で たまる ぶんは とめて おく
            errs = []; cx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1.5, locale='ja-JP', timezone_id='Asia/Tokyo'); cx.add_init_script(FAKE); cx.add_init_script("window.__notify = { auth: 'authorized', items: [], calls: [], opened: null };")
            cx.expose_binding('__saveBackup', lambda s_, t: None); cx.expose_binding('__marker', lambda s_, q: {'ok': True, 'has': False, 'value': None})
            def tco(pg): pg.evaluate("() => TCOpen()"); pg.wait_for_function(TCON, timeout=120000); pg.evaluate("() => TCApp._t.govSet(0, true)"); pg.wait_for_timeout(900); pg.evaluate(HOLD)
            def click(pg, x, y): q = pg.evaluate("() => { const b = document.querySelector('#tcOv .tcst').getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }"); pg.mouse.click(q[0] + x / 1052 * q[2], q[1] + y / 1657 * q[3])
            def calm(pg): pg.wait_for_function("() => { const S = TCCare.S; return S.phase === 'idle' && !S.mode && !S.busy && !S.lot && !S.push && S.drainT == null; }", timeout=60000); pg.wait_for_timeout(200)
            def stroke(pg, secs=60):      # 3回 なぞる（この 回の 反応が 始まったら おわり。おそい 機械では アプリの 時計が ゆっくり 進む ので、回数でなく 反応が 始まる まで）
                g0 = pg.evaluate("() => TCCare.S.petGen"); e_ = time.time() + secs
                while time.time() < e_:
                    if pg.evaluate("(g) => TCCare.S.petGen !== g", g0): break
                    a_, c_ = pg.evaluate(PTS); pg.mouse.move(a_[0], a_[1]); pg.mouse.down(); pg.mouse.move(c_[0], c_[1], steps=8); pg.mouse.up(); pg.wait_for_timeout(120)
            def op(pg): calm(pg); pg.evaluate("() => { const S = TCCare.S; S.coolUntil = -1e9; S.petN = 0; S.fx = S.fx.filter(f => f.k !== 'note' && f.k !== 'plusH'); }"); pg.evaluate(REC); click(pg, *pg.evaluate("() => TCCare.BTN ? TCCare.BTN.pet : [128, 1494]")); pg.wait_for_function("() => TCCare.S.phase === 'pet'", timeout=30000); pg.wait_for_timeout(200)
            REC = "() => { const seen = new WeakSet(); window.__fx = []; clearInterval(window.__fxIv); window.__fxIv = setInterval(() => { for (const f of TCCare.S.fx) if ((f.k === 'note' || f.k === 'plusH') && !seen.has(f)) { seen.add(f); window.__fx.push([f.k, f.txt]); } }, 15); }"      # 出た 字を その 時に 書きとめる（描くのが おそい 機械でも 見のがさない）
            ST = "() => ({ h: TCCare.S.heart, st: TCApp.state.heart, note: window.__fx.filter(f => f[0] === 'note').map(f => f[1]), plus: window.__fx.filter(f => f[0] === 'plusH').map(f => f[1]) })"
            pg = cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.goto(STORE); enter(pg)
            pg.evaluate("() => localStorage.setItem('tengel.tc', JSON.stringify({ v: 1, stock: 9, stockAt: Date.now(), heart: 0, heartAt: Date.now() - 1000, cares: 130, seen: Date.now() }))")      # 前の 版の 保存（撫でた すぐ あと：3分の 制限の 途中）
            tco(pg); op(pg); pg.evaluate("() => { TCCare.S.test = { hearts: 2 }; }"); stroke(pg); pg.wait_for_timeout(1500); r1 = pg.evaluate(ST); shot(pg, 'v320_pet2')
            check(r1['h'] == 2 and r1['st'] == 2 and r1['plus'] == ['+2'] and not r1['note'], f'前の 版で 撫でた すぐ あとでも ハートが 出る（制限なし）：＋2 {r1}')
            pg.evaluate("() => { TCCare.S.heart = TCCare.S.heartShow = 0; }"); op(pg)
            # 閉じる 前に もう 1回 なでる：開いた まま に して おく（ページの 中で とめる。外から とめると、おそい 機械では 先に 閉じて しまう）
            pg.evaluate("() => { const S = TCCare.S; S.test = { hearts: 2 }; window.__keep = setInterval(() => { if (S.phase === 'pet') { S.holdUntil = Infinity; S.petIdle = Infinity; } }, 8); }")
            stroke(pg); stroke(pg)      # はじめの 反応が おわる まで なで続ける
            try: pg.wait_for_function("() => window.__fx.some(f => f[0] === 'note')", timeout=30000)      # お知らせは 反応の 0.5秒 あと（時計は 1コマ ごとに 進む）
            except Exception: pass
            pg.wait_for_timeout(300); r2 = pg.evaluate(ST); shot(pg, 'v320_pet_again'); pg.evaluate("() => { clearInterval(window.__keep); const S = TCCare.S; S.petIdle = 0; if (S.holdUntil === Infinity) S.holdUntil = 0; }")
            check(r2['h'] == 2 and r2['plus'] == ['+2'] and r2['note'] == ['ハートは、開くたびに1回だけだよ'], f'閉じないで つづけて 撫でる → ふえない・お知らせ {r2["note"]}')
            op(pg); pg.evaluate("() => { TCCare.S.test = { hearts: 3 }; }"); stroke(pg); pg.wait_for_timeout(1700); r3 = pg.evaluate(ST); check(r3['h'] == 5 and r3['plus'] == ['+3'], f'閉じて すぐ 開き直す → また くじ：＋3（2 → {r3["h"]}）')
            op(pg); pg.evaluate("() => { TCCare.S.test = { hearts: 0 }; }"); stroke(pg); pg.wait_for_timeout(1000); r4 = pg.evaluate(ST); shot(pg, 'v320_pet0'); check(r4['h'] == 5 and r4['note'] == ['今回はハートが出なかったよ'], f'ハートなしの 回：{r4["note"]}')
            # 本物の くじで 何回か（0〜3こ・合計が 合う）
            calm(pg); got = []
            for _ in range(4):
                pg.evaluate("() => { TCCare.S.heart = TCCare.S.heartShow = 0; TCCare.S.test = null; }"); op(pg); stroke(pg); pg.wait_for_timeout(1300); got.append(pg.evaluate("() => TCCare.S.heart"))
            check(all(0 <= g <= 3 for g in got), f'くじ どおり 4回：{got}（1回で 3こ まで）'); calm(pg)
            pg.evaluate("() => TCApp.close()"); pg.wait_for_timeout(300); check(pg.evaluate("() => !('heartAt' in JSON.parse(localStorage.getItem('tengel.tc')))"), '前の 版の 時刻（heartAt）は 保存から 消える'); tco(pg)
            pg.evaluate("() => TCGuide.open(document.querySelector('#tcOv .tcst'), {})"); pg.wait_for_timeout(500)
            r = pg.evaluate("""() => { const h = [...document.querySelectorAll('#tcg .sec')].find(e => /撫でる → 仲良しハート/.test(e.textContent)), n = [...document.querySelectorAll('#tcg .sec')].find(e => /お掃除/.test(e.querySelector('h3').textContent)), k = [...document.querySelectorAll('#tcg .sec')].find(e => /^知/.test(e.querySelector('h3').textContent)); h.scrollIntoView({ block: 'start' });
              return { t: h.innerText.replace(/\\s+/g, ''), rows: [...h.querySelectorAll('table[data-tab=pet] tr')].map(x => [+x.dataset.d, +(x.querySelector('b') || {}).textContent.replace(/[^0-9]/g, '')]), rule: TCCare.RULE.petHearts.map(([p, c]) => [Math.round(1 / p), c]), clean: n.innerText, note: k ? k.innerText : '' }; }""")
            check(r['rows'] == r['rule'] == [[2, 1], [5, 2], [8, 3]] and '残りの17.5%は、ハートが出ないよ' in r['t'] and '時間の制限はないよ' in r['t'] and '3分に1回' not in r['t'], f'説明書：撫でる（{r["rows"]}・残り 17.5%・制限なし）')
            check('アプリを閉じている間も。3個まで' in r['clean'] and 'お馬さんがお腹が減ってるよ！' in r['note'] and '何やらうんが良さそうだ！' in r['note'] and '夜11時から朝7時までの分は、朝7時に届くよ' in r['note'], '説明書：うんちは 閉じて いる 間も・「お知らせ」の 項目')
            pg.wait_for_timeout(200); shot(pg, 'v320_guide_pet'); pg.evaluate("() => TCGuide.close()")
            check(pg.evaluate("() => TCApp.test.petHearts(3)") == 'off' and not errs, f'App Store版では 道具は 何も しない・エラー なし {errs[:2]}'); cx.close()
            errs = []; cx = ctx_of(b, 'authorized'); pg = start(cx, errs, APP); tco(pg); pg.evaluate("() => { TCApp.state.heart = TCCare.S.heart = TCCare.S.heartShow = 0; }")
            pg.evaluate("() => { if (!TCTest.isOpen()) document.querySelector('#tcOv [data-tc=\"test\"]').click(); }"); pg.wait_for_timeout(400); bt = pg.locator('#tct .ttb[data-a="pheart"]'); names = bt.all_inner_texts(); bt.nth(3).scroll_into_view_if_needed(); shot(pg, 'v320_tool'); bt.nth(3).click(); pg.wait_for_timeout(300); op(pg); stroke(pg); pg.wait_for_timeout(1700)
            r = pg.evaluate(ST); check(r['h'] == 3 and names == ['次の撫でる：ハートなし', '次の撫でる：ハート1個', '次の撫でる：ハート2個', '次の撫でる：ハート3個'], f'テスト版の 道具「{names[3]}」→ ＋3 {r}'); check(not errs, f'エラー なし {errs[:2]}'); cx.close()
        b.close()
finally:
    srv.terminate()
shutil.rmtree(SRV, ignore_errors=True)
if not HAVE: print('※ トレーニングセンターの 絵が ないので、その 画面の テストは とばした')
print('NG' if fails else 'OK', len(fails), fails)
sys.exit(1 if fails else 0)
