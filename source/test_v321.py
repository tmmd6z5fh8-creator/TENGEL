# 第4.321版（2026.12.28-1）の テスト
#   python3 test_v321.py        （SHOTS=フォルダ で 画面を 写す・ONLY=zone,wall,tc で えらんで 回す・ios/tc_assets が ある とき だけ トレーニングセンターの 画面の テスト）
#   まさちゃん 2026/12/28
#   ① 13:56「トレーニングセンターの扉のフリーズ重くなるかも！ 演出がそうなだけ？」→ プチュンの 幕の 間は 下の 牧場を 描かない・絵を 作るのは プチュンの 間に 1つずつ（tc_fx.js）
#   ② 14:00「買い目の純正は、画像のようにして！」（画像 12まい・C層・非該当の 第1の 3着は 14:05「中穴、大穴」）→ src.html の APP_ZONES
#   ③ 14:00「買い目は、マザーデータごと(テンゲルデータも含め)に分けて設定できるようにして！」→ ZB・買い目編集の「どのデータの買い目？」
#   ④ 14:07「馬の動きの速度がゆっくり過ぎて元気が無いように見える… もっと現実的なリアルな動きの速度にして！」→ tc_horse.js の WALK ほか
#   ⑤ 14:09「ポイントの上限を…最大に変えて！」→ 答え「A」＝999,999P
#   ⑥ 14:10「全ての壁紙をあと7000Pずつ高くして！」
#   ⑦ 14:17「壁紙チケットは、1個壁紙解放じゃなくて、50%オフにして！」
#   ⑧ 14:30「1番大きくなってから150回のお世話で次の子に切り替わるようにして！ 最初の子は、大きくなるのに50回、2回目は…プラス75回、3回目…150回、4回目…225回、5回目…225回」→ 50・125・275・500・725・875回
import json, os, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
SRV = os.path.join(W, 'srv_v321'); PORT = 8921; APP = f'http://localhost:{PORT}/APP/'; STORE = f'http://localhost:{PORT}/STORE/'
SHOTS = os.environ.get('SHOTS'); fails = []; ONLY = os.environ.get('ONLY', '')


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


on = lambda k: not ONLY or k in ONLY.split(',')
rd = lambda p: open(p, encoding='utf8').read()
P, M, O, S4 = '人気', '中穴', '大穴', '超大穴'
WANT = {      # まさちゃんの 画像 12まい ＋ 14:05「中穴、大穴」
    'A': [[P, [P], [P, M]], [P, [M], [M, O]]],
    'B': [[P, [M], [P, O]], [M, [P], [P, O]]],
    'C0': [[P, [P], [M, O]], [P, [M], [M]]],
    'C1': [[P, [O], [P, M]], [O, [P], [M, O]], [P, [M], [O, S4]]],
    'C2': [[P, [O, S4], [P, M]], [O, [P], [P, M]], [O, [M], [M, S4]]]}
OLD = {      # 前の 初期（第13改訂版）
    'A': [[P, [P], [P, M]], [P, [M], [P, M]]], 'B': [[M, [P], [P, O]], [P, [O], [P, O]]], 'C0': [[P, [P], []], [P, [M], []]],
    'C1': [[P, [O], [P, M]], [M, [M], [P, O]], [O, [P], [P, M]]], 'C2': [[P, [O, S4], [P, M]], [M, [O, S4], [P, S4]], [O, [P], [P, M]]]}
cfg = lambda z: {k: [{'a': r[0], 'b': r[1], 't': r[2]} for r in v] for k, v in z.items()}
flat = lambda c: {k: [[r['a'], r['b'], r['t']] for r in v] for k, v in c.items()}

print('■ コード')
src, fx, tca, care, horse, pts, ks, eng = (rd(f) for f in ('src.html', 'tc/tc_fx.js', 'tc/tc_app.js', 'tc/tc_care.js', 'tc/tc_horse.js', 'points.js', 'kisekae.js', 'engine.js'))
check("if (NATIVE_APP) T.setDefault(APP_ZONES);" in src and 'function setDefault(cfg)' in eng and 'const OLD = {' in eng, '初期の 買い目は App Store版だけ 入れかえる（Web版・旧本線は 前の まま）')
check("CURT++;" in fx and "covers: cv => CURT > 0 || (COVER" in fx and "if (!hid && fxCover()) hid = true;" in tca and 'const govHold = () => TCRun.isOpen() || TCDuel.isOpen() || fxCover() ||' in tca,
      '扉：プチュンの 幕が 出て いる 間は 下の 牧場を 描かない・自動の 画質の 調整も 数えない')
check('function pcParse()' in fx and 'function pcPaint(cv, t)' in fx and 'async function pcWarm(cv)' in fx and 'idle: pcWarm' in fx and 'await Promise.race([TCFX.idle(cvFx)' in tca and '564こ（HTML）' in fx,
      '扉：プチュンは 部品 564こ（HTML）を 動かす 代わりに 1まいの 紙に 描く・下ごしらえは 読み込みの 幕の うしろで')
check('function tkSteps(cv, n, coin, im)' in fx and 'if (performance.now() < dark - 40) await tick();' in fx and "soft('light', LQ_LIGHT" in fx and "soft('dust', LQ_DUST" in fx and 'doorFree(); softFree();' in fx,
      '扉：貼る 絵は プチュンの 間に 1つずつ 作る・光と ほこりは 小さな 紙に まとめて・おわったら すてる')
check('T: 0.98, stride: 1.65,' in horse and 'const HURRY = 2.0' in care and 'Math.pow(clamp(h.opt.stage || 1, 0.5, 1), 0.35)' in horse and '/ RUN_MIX, 0, 1)' in horse and '(2.0 - vWalk)' not in horse,
      '馬：1歩 0.98秒・歩はば 1.65（1分に 約100m）・小さい 子は もっと 速い 足・急ぎ足は 2倍')
check('const GROW_STEP = [50, 50, 50, 50, 50, 400], GV = 3' in tca and '[50, 75, 150, 225, 225, 150]]' in tca and 'var TC_MISSIONS = [[50, 500, 1, 50], [100, 1000, 2, 100], [150, 1500, 3, 150], [200, 2000, 4, 200]];' in pts,
      '馬の 育つ 回数（第4.322版で 50回ごと・大きくなってから 400回に）／ミッションの 回数も 50・100・150・200回')
check('var CAP = 999999;' in pts and 'var TICKET_OFF = 50;' in pts, 'ポイントの 上限 999,999P・チケット＝50%オフ')
js = """const P = require('./points.js'); const q = P.TengelPoints || P; console.log(JSON.stringify({ cap: q.CAP, room: q.room(999000), u: q.ULTRA.walls.map(w => w[2]), t: [17500, 22500, 32000, 42000, 1].map(q.ticketPrice),
  tc: q.tcMissions(150, []).map(m => [m.n, m.done, m.id]), un: q.goneUnlocks([{ id: 'unlock-theme:neon', kind: 'unlock', what: 'theme:neon', amount: -5000, off: 50 }, { id: 'unlock-theme:sea', kind: 'unlock', what: 'theme:sea', amount: 0 }, { id: 'unlock-theme:snow', kind: 'unlock', what: 'theme:snow', amount: -3000 }], []).map(g => [g.theme, g.cost, g.tk]) }));"""
o = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)
check(o['cap'] == 999999 and o['room'] == 999 and o['u'] == [32000, 32000, 32000, 22000, 42000, 42000], f'ウルトラパックの 壁紙：＋7,000P（{o["u"]}）')
check(o['t'] == [8750, 11250, 16000, 21000, 1], f'チケットの 値段：半分（{o["t"]}）')
check(o['tc'] == [[50, True, 'mission-tc-50'], [100, True, 'mission-tc-100'], [150, True, 'mission-tc-150'], [200, False, 'mission-tc-200']], 'トレーニングセンターの ミッション：しるし（id）は 前の まま')
check(o['un'] == [['neon', 5000, True], ['sea', 0, True], ['snow', 3000, False]], 'なくした 壁紙を 返す とき：50%オフで 解放して いたら ポイントと チケット')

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
_ms = re.split(r'<section[^>]*id="s-(\w+)"', rd(os.path.join(SRV, 'STORE', 'manual.html'))); _bad = []; _np = 0
for _i in range(1, len(_ms), 2):
    _b = _ms[_i + 1].split('</section>')[0]; _mk = len(re.findall(r'class="mk"', _b)); _lg = sum(len(re.findall('<li', m)) for m in re.findall(r'<ol class="legend"[^>]*>.*?</ol>', _b, re.S)); _np += _mk
    if _mk != _lg: _bad.append([_ms[_i], _mk, _lg])
check(_np >= 78 and not _bad, f'説明書：写真の 番号（{_np}こ）と 下の 説明の 数が どの 項目でも 同じ（{_bad}）')
for d in ('APP', 'STORE'):      # 本物の フォント（zip と 同じ 場所 fonts/）：字の はばは フォントで かわる ので、わくに おさまるかは 本物の 字で 見る
    f_ = os.path.join(SRV, d, 'fonts')
    if not os.path.exists(f_):
        os.makedirs(f_)
        for r_ in ('ios/fonts', 'ios/fonts/ks'):
            for n_ in os.listdir(r_):
                if n_.endswith(('.woff2', '.ttf')) and not os.path.exists(os.path.join(f_, n_)): os.symlink(os.path.join(W, r_, n_), os.path.join(f_, n_))
FAKE = re.search(r'\nFAKE = """(.*?)"""', rd('test_native.py'), re.S).group(1)
_ns = {}; exec(re.search(r'^FORM = .*?\n(?=DATE_AT)', rd('test_v233.py'), re.M | re.S).group(0), _ns); FORM = _ns['FORM']      # B層の 架空の レース
GONE = "() => { const g = document.querySelector('#gate'); return !g || g.hidden || getComputedStyle(g).display === 'none'; }"
TOAST = "() => { const t = document.querySelector('#toast'); return t && !t.hidden ? t.textContent : ''; }"


def ctx_of(b, ls=None, size=(390, 844), sf=1, form=FORM):
    cx = b.new_context(viewport={'width': size[0], 'height': size[1]}, device_scale_factor=sf, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True, is_mobile=True)
    cx.add_init_script(FAKE)
    seed = {'tengel.form': json.dumps(form, ensure_ascii=False)}; seed.update(ls or {})
    cx.add_init_script("if (!sessionStorage.getItem('seeded')) { const s = %s; Object.keys(s).forEach(k => localStorage.setItem(k, s[k])); sessionStorage.setItem('seeded', '1'); }" % json.dumps(seed))
    cx.expose_binding('__saveBackup', lambda s, t: None); cx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
    return cx


def enter(pg):
    pg.wait_for_timeout(1300)
    for _ in range(40):
        if pg.evaluate(GONE): break
        if pg.locator('#gateGo').count():
            try: pg.locator('#gateGo').click(timeout=2000)
            except Exception: pass
        pg.wait_for_timeout(200)
    pg.wait_for_timeout(1100); pg.evaluate("() => { const o = document.querySelector('#lgOv [data-lg=ok]'); if (o) o.click(); }"); pg.wait_for_timeout(500)


def start(cx, errs, url=STORE):
    pg = cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.goto(url); enter(pg); return pg


def shot(loc, name):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); loc.screenshot(path=os.path.join(SHOTS, name + '.png'))


def tab(pg, t): pg.evaluate("(t) => { const vis = getComputedStyle(document.querySelector('.tabbar')).display !== 'none'; document.querySelector((vis ? '.tabbar' : '.tabs-top') + ` [data-tab=${t}]`).click(); }", t); pg.wait_for_timeout(500)


ZG = "() => T.getZones()"
LSZ = "() => JSON.parse(localStorage.getItem('tengel.zones') || 'null')"
DBZ = "async () => { const z = await TengelLocal.getSetting('zones'); return z === undefined ? null : z; }"
# 第4.334版：判定は 券種を 選んで から（ここは 馬単：FAKE の __TYDEF）。3着は 3連単の 推奨（__bk.set）で 見る
JZ = "() => { const t3 = __bk.set('3連単'); return [...document.querySelectorAll('#result ol.zones > li')].map((l, i) => [[...l.querySelectorAll('.zflow > span:not(.zn):not(.prov)')].map(e => e.textContent).join(''), t3[i] && t3[i].t.length ? '3着：' + t3[i].t.join('・') : '']); }"
CARD = """() => { const c = document.querySelector('#zoneCard'); return { h: c.querySelector('h2').innerText.replace(/\\s+/g, ' ').trim(), on: (c.querySelector('.zdchip.on b') || {}).textContent, chips: [...c.querySelectorAll('.zdchip')].map(x => x.innerText.replace(/\\s+/g, ' ').trim()),
  rows: [...c.querySelectorAll('.zr-label')].map(x => x.textContent), note: (c.querySelector('.zdnote') || {}).textContent || '', stat: c.querySelectorAll('.zr-stat').length, sum: (c.querySelector('.zsum') || {}).innerText || '', msg: (document.querySelector('#zmsg') || {}).textContent, copy: [...c.querySelectorAll('[data-zact=copy]')].map(x => x.textContent), init: c.querySelector('.zk-head').innerText.replace(/\\s+/g, ' ') }; }"""
ROWS2 = """(n) => TengelLocal.slots.replace(n, Array.from({ length: 12 }, (_, i) => ({ id: 'z' + n + '-' + i, date: '2026-11-' + String(i + 1).padStart(2, '0'), r: 5 + i % 6, dist: 1600, surface: '芝', baba: '良', n: 14, tan1: 2.0, s1: 26, p1: i % 2 ? 1 : 5, p2: i % 2 ? 5 : 2, p3: 8, cnt: 1, venue: 'ひがし' })), { source: 'input', keepPrev: false })"""      # 比 13 ＝ B層・人気→中穴／中穴→人気・3着 大穴

srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        if on('zone'):
            print('■ ② 初期の 買い目')
            errs = []; cx = ctx_of(b); pg = start(cx, errs)
            z = flat(pg.evaluate(ZG)); check(z == WANT and not pg.evaluate('() => T.isCustom()'), '初期の 買い目＝画像の とおり（5区分・12本）・カスタムでは ない')
            j = pg.evaluate(JZ); check(j == [['人気→中穴', '3着：人気・大穴'], ['中穴→人気', '3着：人気・大穴']], f'判定（B層）：第1 人気→中穴・第2 中穴→人気（{j}）')
            tx = pg.evaluate("() => document.querySelector('#result').innerText"); check('カスタム買い目' not in tx and '暫定' not in tx and '1着人気・2着中穴' in tx and '1着中穴・2着人気' in tx, '判定：「カスタム買い目」「暫定」は 出ない・理由の 一言は 形の とおり')
            nm = pg.evaluate("() => T.KEYS.map(k => T.THIRD_PROV[k])"); check(all(not any(x or []) for x in nm), '「暫定」の しるしは ない')
            shot(pg.locator('#result'), 'v321_judge_B')
            check(pg.evaluate(LSZ) is None and pg.evaluate(DBZ) is None, '変えて いない あいだは 何も 保存しない')
            hz = pg.evaluate("""() => { const f = (k, x) => { const c = T.classify(x); return c.kubun === k; }; const D = TengelLocal.slots.rows(1).map(r => T.derive(r)).filter(r => r.inStats); let h = 0, t = 0; D.forEach(r => { if (r.hit) h++; if (r.tri) t++; }); return [D.length, h, t]; }""")
            print('   280走での 数（1・2着の わかる レース・馬単・3連単）', hz)

            print('■ ③ データごとの 買い目')
            tab(pg, 'set'); c = pg.evaluate(CARD)
            check(c['chips'] == ['テンゲルデータ 使用中', 'マザーデータ①', 'マザーデータ② 🔒', 'マザーデータ③ 🔒'] and c['on'] == 'テンゲルデータ' and c['h'] == '買い目編集' and c['stat'] == 0 and c['sum'] == '' and '初期の買い目' in c['init'],
                  f'買い目編集の 上に 4つの データ・使って いる データが 開く・テンゲルデータは 数を 出さない（{c["chips"]}）')
            pg.locator('#zoneCard [data-zn="3"]').click(); pg.wait_for_timeout(200); check('Pカスタム' in pg.evaluate(TOAST) and '23,000P' in pg.evaluate(TOAST) and pg.evaluate(CARD)['on'] == 'テンゲルデータ', f'🔒の データは 開かない（{pg.evaluate(TOAST)}）')
            # マザーデータ①の B層だけ 変える（使って いるのは テンゲルデータの まま）
            pg.locator('#zoneCard [data-zn="2"]').click(); pg.wait_for_timeout(250); pg.locator('#zoneCard [data-zk=B]').click(); pg.wait_for_timeout(150)
            r0 = pg.locator('#zoneCard .zrow').nth(0); r0.locator('.zpick[data-f=b] button[data-z="大穴"]').click(); pg.wait_for_timeout(200)
            c = pg.evaluate(CARD); check(c['rows'][0] == '人気→中穴／大穴' and '未保存' in c['chips'][1] and c['on'] == 'マザーデータ①' and '今、判定に使っているのは「テンゲルデータ」だよ' in c['note'], f'マザーデータ①を 直す：未保存の しるし（{c["chips"]}・{c["note"][:30]}…）')
            shot(pg.locator('#zoneCard .zdsel'), 'v321_zdsel')
            # 下書きは ほかの データを 開いても 消えない
            pg.locator('#zoneCard [data-zn="1"]').click(); pg.wait_for_timeout(200); c1 = pg.evaluate(CARD); pg.locator('#zoneCard [data-zn="2"]').click(); pg.wait_for_timeout(200); c2 = pg.evaluate(CARD)
            check(c1['rows'][0] == '人気→中穴' and c2['rows'][0] == '人気→中穴／大穴', '下書きは データごと（行ったり 来たり しても 消えない・まざらない）')
            pg.locator('#zoneCard [data-zact=save]').click(); pg.wait_for_timeout(600); c = pg.evaluate(CARD)
            check('カスタム' in c['chips'][1] and 'カスタム' not in c['chips'][0] and '買い目カスタム済み' in c['h'] and '「マザーデータ①」の買い目を保存したよ' in c['msg'], f'保存：マザーデータ①だけ「カスタム」（{c["chips"]}・{c["msg"]}）')
            ls = pg.evaluate(LSZ); db = pg.evaluate(DBZ); check(ls == db and ls['v'] == 2 and list(ls['slots']) == ['2'] and list(ls['slots']['2']) == ['B'], f'保存の 形：変えた データの 変えた 区分だけ（{json.dumps(ls, ensure_ascii=False)[:120]}）')
            check(flat(pg.evaluate(ZG)) == WANT and pg.evaluate(JZ)[0][0] == '人気→中穴', '使って いる テンゲルデータの 判定は 変わらない')
            # マザーデータ①を 使う → 買い目も 切り替わる
            pg.evaluate(ROWS2, 2); pg.wait_for_timeout(400); tab(pg, 'judge')
            pg.locator('#slotJudge .slotchip[data-slot="2"]').click(); pg.wait_for_timeout(900)
            j = pg.evaluate(JZ); t1 = pg.evaluate(TOAST)
            check(j[0][0] == '人気→中穴／大穴' and 'カスタム買い目' in pg.evaluate("() => document.querySelector('#result').innerText") and '買い目もこのデータの設定に変わったよ' in t1, f'使う データを 切り替える → 判定の 買い目も 切り替わる（{j}・{t1}）')
            tab(pg, 'set'); c = pg.evaluate(CARD); check(c['on'] == 'マザーデータ①' and c['chips'][1] == 'マザーデータ① 使用中・カスタム' and c['stat'] == 2 and 'マザーデータ① 12走' in c['sum'], f'買い目編集も その データに・的中の 数が 出る（{c["chips"][1]}・{c["sum"][:60]}）')
            shot(pg.locator('#zoneCard'), 'v321_zone_card')
            # テンゲルデータを 使った まま、マザーデータ①の 数を 見る（ほかの データの 数も その データの レースで 数える）
            pg.evaluate("() => TengelLocal.slots.setActive(1)"); pg.wait_for_timeout(700); check(flat(pg.evaluate(ZG)) == WANT and pg.evaluate(CARD)['on'] == 'テンゲルデータ', 'テンゲルデータに もどすと 買い目も もどる')
            pg.locator('#zoneCard [data-zn="2"]').click(); pg.wait_for_timeout(250); c = pg.evaluate(CARD); check('マザーデータ① 12走' in c['sum'] and '12/12' in c['sum'], f'使って いない マザーデータ①の 数も 出る（{c["sum"][:80]}）')
            # 写す・全部 初期に
            check(c['copy'] == ['テンゲルデータから写す'], f'他の データから 写す（🔒の データは 出さない）（{c["copy"]}）')
            pg.locator('#zoneCard [data-zn="1"]').click(); pg.wait_for_timeout(200); pg.evaluate("() => { document.querySelector('#zoneCard details.zcopy').open = true; }"); pg.locator('#zoneCard [data-zact=copy][data-from="2"]').click(); pg.wait_for_timeout(200)
            c = pg.evaluate(CARD); check(c['rows'][0] == '人気→中穴／大穴' and '未保存' in c['chips'][0], '写す：テンゲルデータに マザーデータ①の 買い目（まだ 保存して いない）')
            pg.locator('#zoneCard [data-zact=save]').click(); pg.wait_for_timeout(500); check(pg.evaluate(JZ)[0][0] == '人気→中穴／大穴' and list(pg.evaluate(LSZ)['slots']) == ['1', '2'], '保存すると テンゲルデータの 判定も 変わる')
            pg.evaluate("() => { document.querySelector('#zoneCard details').open = true; }"); pg.locator('#zoneCard [data-zact=allDef]').click(); pg.wait_for_timeout(500)
            ls = pg.evaluate(LSZ); check(flat(pg.evaluate(ZG)) == WANT and list(ls['slots']) == ['2'], f'「買い目を全部初期に戻す」は その データだけ（マザーデータ①は そのまま）（{list(ls["slots"])}）')
            # 開き直し
            pg.evaluate("() => TengelLocal.slots.setActive(2)"); pg.wait_for_timeout(600); pg.reload(); pg.wait_for_timeout(200)
            z = flat(pg.evaluate(ZG)); check(z['B'][0][1] == [M, O], '開き直した 直後から マザーデータ①の 買い目（使って いた データを おぼえて いる）')
            enter(pg); check(flat(pg.evaluate(ZG))['B'][0][1] == [M, O] and pg.evaluate('() => TengelLocal.slots.active()') == 2, '読みおわっても 同じ')
            # レースを 入れる 画面の 下見は 入れる 先の データの 買い目で
            r = pg.evaluate("""() => { const x = { id: 'x', venue: '', date: '2026-11-20', r: 7, dist: 1600, surface: '芝', baba: '良', n: 14, tan1: 2.0, s1: 26, p1: 1, p2: 8, p3: 5, cnt: 1 }; return [TengelZones.use(1, () => T.derive(x).hit), TengelZones.use(2, () => T.derive(x).hit), T.derive(x).hit, TengelZones.active]; }""")
            check(r == [0, 1, 1, 2], f'TengelZones.use：その データの 買い目で 計算して もどす（人気→大穴：{r}）')
            # バックアップ
            bk = pg.evaluate("() => TengelLocal.getSetting('zones')")
            pg.evaluate("(z) => document.dispatchEvent(new CustomEvent('tengel:zones', { detail: null }))", None); pg.wait_for_timeout(400); a1 = flat(pg.evaluate(ZG)) == WANT and pg.evaluate(LSZ) is None
            pg.evaluate("(z) => document.dispatchEvent(new CustomEvent('tengel:zones', { detail: z }))", bk); pg.wait_for_timeout(400); check(a1 and flat(pg.evaluate(ZG))['B'][0][1] == [M, O], 'バックアップから 戻す：null＝ぜんぶ 初期・データごとの 設定も もどる')
            check(not errs, f'エラーなし（{errs[:2]}）'); cx.close()

            print('■ ③ 前の 版からの 引きつぎ')
            old1 = cfg(OLD); old1['C1'] = [{'a': M, 'b': [M], 't': [P]}]      # C1 だけ 変えて いた 人
            errs = []; cx = ctx_of(b, {'tengel.zones': json.dumps(old1, ensure_ascii=False)}); pg = start(cx, errs)
            z = flat(pg.evaluate(ZG)); w = dict(WANT, C1=[[M, [M], [P]]]); ls = pg.evaluate(LSZ)
            check(z == w and sorted(ls['slots']) == ['1', '2', '3', '4'] and all(list(v) == ['C1'] for v in ls['slots'].values()), f'前の 版の 設定：変えて いなかった 区分は 新しい 初期・変えた 区分（C1）は どの データにも 同じ（{sorted(ls["slots"])}）')
            pg.reload(); enter(pg); check(flat(pg.evaluate(ZG)) == w, '開き直しても 同じ'); check(not errs, f'エラーなし（{errs[:2]}）'); cx.close()
            errs = []; cx = ctx_of(b, {'tengel.zones': json.dumps(cfg(OLD), ensure_ascii=False)}); pg = start(cx, errs); check(flat(pg.evaluate(ZG)) == WANT and pg.evaluate(LSZ) is None, '前の 初期の まま 保存されて いた 人 → 新しい 初期'); cx.close()
            errs = []; cx = ctx_of(b, {'tengel.zones': json.dumps(cfg(WANT), ensure_ascii=False)}); pg = start(cx, errs); check(flat(pg.evaluate(ZG)) == WANT and pg.evaluate(LSZ) is None and not pg.evaluate('() => T.isCustom()'), 'もう 画像の とおりに 変えて いた 人（まさちゃん）→ 初期と 同じ＝カスタムでは なくなる'); cx.close()
            bad = {'v': 2, 'act': 9, 'slots': {'1': {'A': [{'a': 'x', 'b': ['人気'], 't': []}]}, '2': {'B': 'こわれた'}, '7': cfg(OLD)}}
            errs = []; cx = ctx_of(b, {'tengel.zones': json.dumps(bad, ensure_ascii=False)}); pg = start(cx, errs); check(flat(pg.evaluate(ZG)) == WANT and pg.evaluate(LSZ) is None and not errs, f'こわれた 設定は すてる（{errs[:1]}）'); cx.close()
            # Web版：前の まま
            cx = b.new_context(viewport={'width': 390, 'height': 844}, locale='ja-JP', timezone_id='Asia/Tokyo'); pg = cx.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200])); pg.goto(f'http://localhost:{PORT}/WEB/'); pg.wait_for_timeout(1500)
            check(flat(pg.evaluate(ZG)) == OLD and pg.evaluate("() => document.querySelectorAll('.zdsel').length") == 0 and not er, f'Web版：初期の 買い目は 第13改訂版の まま・データごとの 札は ない（{er[:1]}）'); cx.close()

        if on('wall'):
            print('■ ⑤⑥⑦ ポイントの 上限・壁紙の 値段・チケット 50%オフ')
            errs = []; cx = ctx_of(b, size=(390, 844)); pg = start(cx, errs)
            K = pg.evaluate("() => TengelKisekae.list().filter(t => t.price).map(t => [t.id, t.price, !!t.ultra])"); pr = {i: p_ for i, p_, u in K if not u}; ul = {i: p_ for i, p_, u in K if u}
            check(len(pr) == 16 and sum(pr.values()) == 306000 and sorted(set(pr.values())) == [17500, 18500, 19500, 22500], f'ポイントの 壁紙 16枚：17,500〜22,500P（合計 {sum(pr.values()):,}P）')
            check(ul == {'gear': 32000, 'farm': 32000, 'eclipse': 32000, 'tcb': 22000, 'moon': 42000, 'dawn': 42000}, f'ウルトラパックの 壁紙 6枚：22,000〜42,000P（{ul}）')
            pg.evaluate("async () => { await TengelWallet.grant('t-1', 1200000, 'テスト'); }"); pg.wait_for_timeout(500)
            w = pg.evaluate("() => ({ t: TengelWallet.total(), h: TengelWallet.hold().total, p: document.querySelector('#ptsPill').innerText.replace(/\\s+/g, ' ') })")
            check(w == {'t': 999999, 'h': 1200000 + 8000 - 999999, 'p': 'ポイント 999,999P'}, f'上限は 999,999P・こえた ぶんは 預かり（{w}）')
            for wd in (375, 390, 430):
                pg.set_viewport_size({'width': wd, 'height': 844}); pg.wait_for_timeout(350)
                f = pg.evaluate("() => { const R = s => document.querySelector(s).getBoundingClientRect(), p = R('#ptsPill'), v = R('#ptsPill .pv'), m = R('#manBtn'); return [v.right <= p.right - 2 && v.left >= p.left + 2, Math.abs(p.top - m.top) < 8, document.documentElement.scrollWidth <= innerWidth]; }")
                check(all(f), f'上の帯：999,999P が 札の 中に 入る（幅 {wd}・{f}）')
            pg.set_viewport_size({'width': 390, 'height': 844})
            # カギの 札（値段）：どの 幅でも 字が 切れない（5けた・「壁紙を5枚集めると」は 2行）
            tab(pg, 'set'); pg.evaluate("() => { const c = document.querySelector('#setKisekae').closest('details'); if (c) c.open = true; }")
            for wd in (375, 390, 402, 430):
                pg.set_viewport_size({'width': wd, 'height': 844}); pg.wait_for_timeout(350)
                ct = pg.evaluate("() => [...document.querySelectorAll('#setKisekae .kslock')].filter(e => e.scrollWidth > e.clientWidth + 0.5).map(e => e.innerText)"); n = pg.locator('#setKisekae .kslock').count()
                check(n == 35 and not ct, f'着せ替えの 札 {n}こ：字が 切れて いない（幅 {wd}・{ct[:3]}）')
            pg.set_viewport_size({'width': 390, 'height': 844})
            # チケット
            pg.evaluate("() => { TCInfo.addTickets(2, 'v321'); document.dispatchEvent(new CustomEvent('tengel:tc')); }"); tab(pg, 'set'); pg.evaluate("() => { const d = document.querySelector('#setKisekae'); if (d.tagName === 'DETAILS') d.open = true; const c = d.closest('details'); if (c) c.open = true; }"); pg.wait_for_timeout(500)
            bx = pg.evaluate("() => (document.querySelector('#setKisekae .kstk') || {}).innerText"); check(bx and '50%オフ' in bx and '7,000Pに変える' in bx, f'チケットの 箱：50%オフか 7,000P（{(bx or "")[:60]!r}）')
            pg.evaluate("() => document.querySelector('#setKisekae .kst[data-ks=lucky]').click()"); pg.wait_for_timeout(600); cf = pg.locator('#setKisekae .kst[data-ks=lucky] .ksconf'); tx = cf.inner_text().replace('\n', ' ')
            check('22,500Pを使って解放する？' in tx and '50%オフ' in tx and '11,250P' in tx and '残り 2枚' in tx, f'確認：22,500P か チケットで 11,250P（{tx}）')
            g = pg.evaluate("() => { const t = document.querySelector('#setKisekae .kst[data-ks=lucky]').getBoundingClientRect(); const k = document.querySelector('#setKisekae .kst[data-ks=lucky] .kstkb').getBoundingClientRect(); return k.left >= t.left && k.right <= t.right && [...document.querySelectorAll('#setKisekae .kst[data-ks=lucky] .kstkb *')].every(e => { const r = e.getBoundingClientRect(); return r.left >= k.left + 2 && r.right <= k.right - 2; }); }"); check(g, 'チケットの ボタンは タイルの 中・字は ボタンの わくの 中に おさまる')
            pg.set_viewport_size({'width': 375, 'height': 844}); pg.wait_for_timeout(400); g = pg.evaluate("() => { const k = document.querySelector('#setKisekae .kst[data-ks=lucky] .kstkb').getBoundingClientRect(); return [...document.querySelectorAll('#setKisekae .kst[data-ks=lucky] .kstkb *')].map(e => { const r = e.getBoundingClientRect(); return [Math.round((r.left - k.left) * 10) / 10, Math.round((k.right - r.right) * 10) / 10]; }); }"); check(all(x >= 1 and y >= 1 for x, y in g), f'幅 375 でも ボタンの わくの 中（左・右の あき {g}）'); pg.set_viewport_size({'width': 390, 'height': 844}); pg.wait_for_timeout(300)
            shot(cf, 'v321_ticket')
            t0 = pg.evaluate('() => TengelWallet.total() + TengelWallet.hold().total'); pg.locator('#setKisekae .kst[data-ks=lucky] [data-ksact=ticket]').click(); pg.wait_for_timeout(1500)
            r = pg.evaluate("() => ({ t: TengelWallet.total() + TengelWallet.hold().total, tk: TCInfo.tickets(), cur: TengelKisekae.current(), ev: TengelWallet.snapshot().events.filter(e => e.id === 'unlock-theme:lucky').map(e => [e.amount, e.off]), toast: document.querySelector('#toast').textContent })")
            check(t0 - r['t'] == 11250 and r['tk'] == 1 and r['cur'] == 'lucky' and r['ev'] == [[-11250, 50]] and '50%オフの11,250P' in r['toast'], f'チケットで 解放：11,250P と チケット 1枚を 使って 着せ替わる（{r}）')
            pg.evaluate("() => { const b = document.querySelector('#setPoints [data-pt=show][data-v=hist]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); }"); pg.wait_for_timeout(500)
            hs = pg.evaluate("() => { const h = document.querySelector('#setPoints .pthist'); return h ? h.innerText.split('\\n').slice(0, 3).join(' ') : ''; }"); check('解放：壁紙「招き馬」（チケットで50%オフ）' in hs and '-11,250P' in hs, f'履歴にも「チケットで50%オフ」（{hs[:80]}）')
            cx.close()
            # 足りない とき：半分なら 足りる → チケットの ボタンだけ／半分も 足りない → 値段の お知らせだけ
            cx = ctx_of(b); pg = start(cx, errs); pg.evaluate("async () => { await TengelWallet.grant('t-2', 3000, 'テスト'); TCInfo.addTickets(1, 'v321b'); document.dispatchEvent(new CustomEvent('tengel:tc')); }"); tab(pg, 'set'); pg.wait_for_timeout(400)      # 8,000 ＋ 3,000 ＝ 11,000P
            q = lambda i: (pg.evaluate("(i) => document.querySelector(`#setKisekae .kst[data-ks=${i}]`).click()", i), pg.wait_for_timeout(400), pg.evaluate("(i) => { const c = document.querySelector(`#setKisekae .kst[data-ks=${i}] .ksconf`); return [c.innerText.replace(/\\s+/g, ' '), !!c.querySelector('[data-ksact=ticket]'), !!c.querySelector('[data-ksact=unlock]'), !!c.querySelector('[data-gopt=points]')]; }", i))[2]
            a, c = q('gold'), q('lucky')
            check(a[1] and not a[2] and not a[3] and '8,750P' in a[0], f'11,000P で 17,500P の 壁紙：チケットなら 解放できる（{a[0]}）')
            check(not c[1] and not c[2] and c[3] and '50%オフで11,250Pだよ' in c[0], f'11,000P で 22,500P の 壁紙：半分でも 足りない → ポイントを買う（{c[0]}）')
            check(not errs, f'エラーなし（{errs[:2]}）'); cx.close()

        if on('tc') and HAVE:
            print('■ ⑧ 馬の 育つ 回数・④ 馬の 動き・① 扉')
            now = int(time.time() * 1000); mk = lambda c, lv=None, **k: json.dumps(dict({'v': 1, 'stock': 20, 'stockAt': now, 'cares': c, 'seen': now, 'poops': [], 'pq': []}, **({} if lv is None else {'lv': lv}), **k))
            errs = []
            # 第4.322版（12/29 01:05）：50回ごと・大きくなってから 400回。前の 決まり（gv なし＝75回ごと・gv 2＝第4.321版）の 回数は 今の 段と 割合を そのまま
            for c0, lv0, c1, lv1, gv0 in ((30, 0, 20, 0, 0), (75, 1, 50, 1, 0), (200, 2, 133, 2, 0), (299, 3, 199, 3, 0), (375, 5, 250, 5, 0), (449, 5, 644, 5, 0), (125, 2, 100, 2, 2), (300, 3, 155, 3, 2), (725, 5, 250, 5, 2), (874, 5, 647, 5, 2)):
                cx = ctx_of(b, {'tengel.tc': mk(c0, lv0, **({'gv': gv0} if gv0 else {}))}); pg = start(cx, errs, APP); pg.evaluate('() => TCOpen()'); pg.wait_for_function("() => window.TCApp && TCApp.state && document.querySelector('#tcOv.on')", timeout=120000)
                s = pg.evaluate("() => [TCApp.state.cares, TCApp.state.lv, TCApp.state.gv]"); check(s == [c1, lv1, 3], f'前の 版の {c0}回（{lv0}段目{"・第4.321版" if gv0 else ""}）→ {s[0]}回（{s[1]}段目：小さく ならない）'); cx.close()
            cx = ctx_of(b, {'tengel.tc': mk(49, 0, gv=3)}); pg = start(cx, errs, APP); pg.evaluate('() => TCOpen()'); pg.wait_for_function("() => window.TCApp && document.querySelector('#tcOv.on') && !document.querySelector('#tcOv .tcld')", timeout=120000); pg.wait_for_timeout(2500)
            G = "() => ({ c: TCApp.state.cares, lv: TCApp.state.lv, col: TCApp.state.color, m: document.querySelector('#tcOv .tcmsg').textContent, st: TCCare.S && window.TCApp._t ? 0 : 0 })"
            check(pg.evaluate(G)['c'] == 49, '新しい 版の 保存は そのまま（49回）')
            for c, lv, txt in ((50, 1, 'お世話 50回！大きく育ったよ'), (100, 2, 'お世話 100回！大きく育ったよ'), (150, 3, 'お世話 150回！大きく育ったよ'), (200, 4, 'お世話 200回！大きく育ったよ'), (250, 5, 'お世話 250回！一番大きく育ったよ')):
                pg.evaluate("(c) => { TCApp.state.cares = c - 1; }", c); pg.wait_for_timeout(300); a = pg.evaluate(G)['lv']; pg.evaluate("(c) => { TCApp.state.cares = c; }", c)
                try: pg.wait_for_function("(t) => document.querySelector('#tcOv .tcmsg').textContent.includes(t)", arg=txt, timeout=30000); okm = True
                except Exception: okm = False
                g = pg.evaluate(G); check(a == lv - 1 and okm and g['lv'] == lv, f'{c - 1}回では 育たない → {c}回で「{txt}」（{g["m"]!r}）')
            pg.evaluate("() => { TCApp.state.cares = 649; }"); pg.wait_for_timeout(400); a = pg.evaluate(G); pg.evaluate("() => { TCApp.state.cares = 650; }")
            try: pg.wait_for_function("() => document.querySelector('#tcOv .tcmsg').textContent.includes('お世話 650回！')", timeout=60000); okm = True
            except Exception: okm = False
            g = pg.evaluate(G); check(a['lv'] == 5 and a['col'] == 0 and okm and g['c'] == 0 and g['lv'] == 0 and g['col'] == 1, f'650回で 次の 色の 子（{g["m"]!r}）')
            # 説明書（トレーニングセンターの「？」）
            gd = pg.evaluate("() => { TCGuide.open(document.querySelector('#tcOv .tcst'), {}); const t = document.querySelector('#tcOv').innerText; TCGuide.close(); return t; }"); check('50・100・150・200・250回' in gd and '400回（全部で650回）' in gd and '50%オフ' in gd and '450回' not in gd and '875回' not in gd, 'トレーニングセンターの 説明：50回ごと・大きくなってから 400回（650回）・チケットは 50%オフ')
            # 馬の 速さ：1分に 何 m（形の 1 ＝ 約1m）
            v = pg.evaluate("() => [0.6, 0.8, 1].map(s => +(TCHorse.walkSpeed({ opt: { stage: s } }, 1, 1) * 60).toFixed(0))"); check(95 <= v[2] <= 110 and v[0] > v[2], f'歩く 速さ：1分に 約{v[2]}m（前は 70m・本物は 約110m）・小さい 子は 足が 速い（{v}）')
            # 扉：プチュンの 間は 下の 牧場を 描かない
            pg.evaluate("() => { const f = TCField.create; window.__D = 0; const GLp = WebGLRenderingContext.prototype, GL2 = window.WebGL2RenderingContext && WebGL2RenderingContext.prototype; [GLp, GL2].forEach(P => { if (!P) return; ['drawArrays', 'drawElements'].forEach(k => { const o = P[k]; P[k] = function () { window.__D++; return o.apply(this, arguments); }; }); }); }")
            r = pg.evaluate("""async () => { const st = document.querySelector('#tcOv .tcst'), cv = st.querySelector('.tcfx'), nx = () => new Promise(r => requestAnimationFrame(r)); await nx(); await nx(); let a = window.__D; for (let i = 0; i < 4; i++) await nx(); const before = window.__D - a, sp0 = TCFX._spr.size, warm = ['glrays', 'glbeam', 'glcore'].every(k => TCFX._spr.has(k));
              const p = TCFX.ticket(cv, { n: 2, bg: 'morning', puchun: true, se: () => {} }), pc = !!st.querySelector('.tcpc'), nd = st.querySelectorAll('.tcpc *').length, pcv = !!st.querySelector('.tcpc > canvas'); await nx(); a = window.__D; let n = 0; while (!cv.classList.contains('on') && n < 900) { await nx(); n++; } const during = window.__D - a, sp1 = TCFX._spr.size;
              const t0 = performance.now(); let end = false; p.then(() => { end = true; }); while (performance.now() - t0 < 1400) await nx(); cv.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); while (!end && performance.now() - t0 < 30000) await nx(); await nx(); a = window.__D; for (let i = 0; i < 4; i++) await nx();
              return { before, during, after: window.__D - a, pc: pc && pcv, warm, nd, n, sp: sp1 - sp0, left: st.querySelectorAll('.tcpc').length, on: cv.classList.contains('on'), cov: TCFX.covers(cv) }; }""")
            check(r['before'] > 0 and r['pc'] and r['nd'] == 1 and r['during'] <= 0 and r['after'] > 0, f'プチュンの 幕の 間は 牧場の 絵を 1回も 描かない → おわったら また 描く（{r}）')
            # プチュンの 見た目：的中の 演出の 部品（HTML・CSS の 動き：gen_fx.py）と 1まいの 紙が 同じ（いろいろな 時刻で 絵を くらべる）
            pg.evaluate("""async () => { const mk = x => { const s = document.createElement('div'); s.style.cssText = `position:fixed;left:0;top:0;width:390px;height:614px;z-index:${2147483000 + x};overflow:hidden;background:#000`; document.body.appendChild(s); return s; }, A = mk(0), B = mk(1);
              const c = document.createElement('canvas'); c.width = 780; c.height = 1228; c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block'; B.appendChild(c); const P = TCFX._pc.parse();
              const e = new DOMParser().parseFromString(__FX.reveal.sd, 'text/html').querySelector('.pc'); A.innerHTML = `<div class="fxs" style="--fxk:1"><div class="ov fz">${e.outerHTML}</div></div>`; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
              const an = A.getAnimations({ subtree: true }); an.forEach(a => a.pause()); window.__pcS = t => { an.forEach(a => { a.currentTime = t; }); TCFX._pc.paint(c, t / 1000); }; window.__pcB = v => { B.style.visibility = v ? 'visible' : 'hidden'; }; window.__pcX = () => { A.remove(); B.remove(); }; return [P.sm.length, P.nz.length, P.dust.length, P.arcs.length]; }""")
            import io, numpy as np; from PIL import Image; bad = []; mx = 0
            for t in (10, 40, 75, 110, 145, 185, 215, 245, 275, 310, 345, 385, 425, 460, 480, 510, 545, 580, 615, 650, 685, 720, 755, 790, 830, 880, 950, 1010):
                pg.evaluate('(t) => __pcS(t)', t); q = []
                for v in (0, 1): pg.evaluate('(v) => __pcB(v)', v); pg.wait_for_timeout(60); q.append(np.asarray(Image.open(io.BytesIO(pg.screenshot(clip={'x': 0, 'y': 0, 'width': 390, 'height': 614}))).convert('RGB')).astype(int))
                d = np.abs(q[0] - q[1]).mean(); mx = max(mx, d)
                if d > 3: bad.append((t, round(float(d), 2)))
            pg.evaluate('() => __pcX()'); check(not bad, f'プチュンの 見た目：的中の 演出の 部品と 同じ（28の 時刻・ちがい 平均で 一番 大きい 所 {mx:.2f}/255）{bad}')
            check(r['warm'] and r['sp'] >= 2 and r['left'] == 0 and not r['on'] and not r['cov'], f'貼る 絵：光などは 開いた ときに（読み込みの 幕の うしろ）・チケットと GETの 札は プチュンの 間に できて いる（＋{r["sp"]}）・おわったら 幕も 残らない')
            check(not errs, f'エラーなし（{errs[:2]}）'); cx.close()
        b.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)
print(f'\n{len(fails)} 件 NG' if fails else '\nぜんぶ OK'); sys.exit(1 if fails else 0)
