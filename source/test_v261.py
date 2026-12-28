# 第4.261版（2026.12.03-3）の テスト：値段の 変更・玉落としの 速さ・上の 帯の お知らせ
#   まさちゃん 2026/12/03 21:15「少し変更！ 1レース読み込み1000Pに変更して！ 単勝5連勝も1レースずつ1000P あと壁紙もそれぞれ2000Pずつ増やして！」
#              21:15「初回プレゼントは5000Pから8000Pに変更して！」
#              21:40「あと、玉落とし抽選の玉の落下速度早くして！動きが不自然じゃない程度に！」
#   ① コード：points.js の COST・壁紙の 値段（build_kisekae.py）・App Store版の 置きかえ（4けたの「,」）・説明書・App Store の 文・GitHub の Mac の たしかめ（run.sh）・
#      玉落とし（tc_drop.js：落ち方を 1.4倍の 速さ）・上の 帯の お知らせ（tc_launch.js：3段目の 下へ）・説明書の 写真の 道具（shots_app.py）
#   ② アプリ：初めて 開く → 8,000P（お知らせ・上の 帯・読み取りの ボタンの 横）・読み込み 1,000P（知らせは「1,000P」）・足りない とき（今 900P → 読み込みに 1,000P）・
#      5連も 1レースごとに 1,000P・壁紙の 札（10,500〜15,500P）・前に 5,000P を もらった 人は 5,000P の まま（足さない）・入れ直し（キーチェーンの 印）は 0P・
#      テスト版は 8,000＋2,000 ＝ 10,000P・上の 帯の お知らせは 3段目（フレンド・作戦会議・着せ替え）の 下
#   python3 test_v261.py
import json, os, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails, errs = [], []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c:
        fails.append(label)


print('■ ① コード')
P = open('points.js', encoding='utf8').read()
check('var COST = { gift: 8000, read: 1000, w5: 1000, type: 500, slot: 23000, toy: 3000 };' in P, 'points.js：初回 8,000P・読み込み 1,000P・5連 1レース 1,000P（券種 500P・マザーデータの 枠 23,000P・おもちゃ 3,000Pはそのまま）')
sys.path.insert(0, 'kisekae'); import build_kisekae as BK
import ultra as _UL      # 第4.280版から ウルトラパックの 壁紙 6つ（買ってから ポイントか チケットで 解放：別の 値段）は 数えない
pr = {t['id']: t['price'] for t in BK.bundle()['themes'] if t.get('price') and t['id'] not in _UL.IDS}
WANT = dict(gold=17500, news=17500, ink=17500, carousel=17500, stars=17500, sunset=17500, ranch=18500, silks=18500, pixel=18500,
            fireworks=19500, kids=19500, cute=19500, night=19500, marble=22500, chalk=22500, lucky=22500)      # 第4.321版（まさちゃん 12/28 14:10「全ての壁紙をあと7000Pずつ高くして！」）：ぜんぶ ＋7,000P（前は 10,500〜15,500P）
check(pr == WANT and sum(pr.values()) == 306000, f'壁紙（ポイントで解放する 16枚）：17,500〜22,500P（合計 {sum(pr.values()):,}P）')
AT = open('app_target.py', encoding='utf8').read()
check("""('${W.COST.read}P使ったよ', "${W.COST.read.toLocaleString('ja-JP')}P使ったよ", 2),""" in AT
      and """('読み込みに<b>${paid.need}P</b>・今 ${paid.have}P', "読み込みに<b>${(+paid.need).toLocaleString('ja-JP')}P</b>・今 ${(+paid.have).toLocaleString('ja-JP')}P", 1),""" in AT
      and "('読み込みの200Pは使うよ', '読み込みの1,000Pは使うよ', 2)," in AT,
      'App Store版の 置きかえ：使った・足りないときの 知らせも「1,000P」（3けたごとに「,」）・締切済みの 注意も 1,000P')
MA = open('manual/content_app.html', encoding='utf8').read()
check((all(w in MA for w in ('<h3>ポイント（1,000P）</h3>', '<b>1レース 1,000P</b>使うよ', '<td>初めてアプリを入れた</td><td><b>8,000P</b>もらえる', '<td>単勝5連勝の読み込み</td><td>1レースごとに<b>1,000P</b>',
                              '<td>壁紙の解放（着せ替え）</td><td>1枚 10,500〜15,500P', '<tr><td>10,500P</td><td>ぷりけつのお馬・競馬新聞・水墨画・メリーゴーランド・星座・夕焼け</td></tr>',
                              '<tr><td>15,500P</td><td>大理石の馬・黒板・招き馬</td></tr>', '初めての8,000Pは1回だけ')) or '<!--@points-->' not in MA)
      and not any(w in MA for w in ('1レース 800P', '<b>800P</b> 使う', '5,000Pもらえ', '初めての5,000P', '8,500P', '13,500P', '9,500P')),
      '説明書：読み込み 1,000P・初回 8,000P・5連 1,000P・壁紙 10,500〜15,500P（前の 値段は 残っていない）')
LS = open('store/listing7.py', encoding='utf8').read()
check('GIFT = 8000' in LS and 'READ = 1000' in LS and "PROMO = ('初回ダウンロードで8000Pプレゼント！" in LS and "'1枚17,500〜22,500P'" in LS, 'App Storeの 文（listing7.py）：初回 8,000P・読み込み 1,000P・壁紙 17,500〜22,500P（第4.321版）')
RS = open('ios/ci/run.sh', encoding='utf8').read()
check('c.get("gift") == 8000 and c.get("read") == 1000 and c.get("w5") == 1000' in RS, 'GitHub の Mac の たしかめ（run.sh）：本物の アプリの 値段も 8,000・1,000・1,000P')
TD = open('tc/tc_drop.js', encoding='utf8').read()
check('const RATE = 1.4, FPS = 60 * RATE;' in TD and TD.count('* FPS') == 4 and 'f = u * 60' not in TD and '(S.t - q.t0) * 60' not in TD and 'clamp(u * RATE / 0.34, 0, 1)' in TD and ', RATE, FPS,' in TD,
      '玉落とし（tc_drop.js）：落ち方（1秒 60コマ）を1.4倍の 速さで 進める（形・入る コップは そのまま・出だしの とび出しも同じ 速さ。第4.322版：落ちて いる 玉が 何こでも 同じ）')
TL = open('tc/tc_launch.js', encoding='utf8').read()
check("return e.classList.contains('updbar') && !e.hidden;" in TL and 'mt = Math.max(0, Math.ceil(bottom + DOCK_GAP - top0)) +' in TL and TL.count("e.style.marginTop = ''") == 2,
      '上の 帯（tc_launch.js）：お知らせ（.updbar）を 3段目の 下へ（3段目を はずす ときは もどす）')
SA = open('manual/tools/shots_app.py', encoding='utf8').read()
check('def new_ctx(b, hide_fab=None):' in SA and 'ctx2 = new_ctx(b, hide_fab=False)' in SA and "pg.select_option('#v-rec select[data-ym=y]', F9['date'][:4])" in SA,
      '説明書の 写真の 道具：結果を決めた記録は レースの 月を 開いて 撮る（撮る 日が 12月でも）・お知らせの 写真は 本物の 上の帯')
PU = open('points_ui.js', encoding='utf8').read()
check('初めてのプレゼントは、前にこのアプリを入れたときに受け取り済みだよ。' in PU and '初めてのプレゼント（${pts(P.COST.gift)}）は' not in PU, '入れ直した 人への 注意は 金額を 書かない（前の 版で もらった人は5,000P）')

# ---------- アプリの 形で 動かす ----------
SRV = os.path.join(W, 'srv_v261'); PORT = 8862; APP = f'http://localhost:{PORT}/APP/'; TEST = f'http://localhost:{PORT}/TEST/'
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
env0 = {k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}
for d, ex in (('APP', {}), ('TEST', {'TENGEL_TEST': '1'})):
    subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, d)], check=True, stdout=subprocess.DEVNULL, env=dict(env0, HIST='hist_280.json', DROP='', TARGET='app', **ex))
    pth = os.path.join(SRV, d, 'index.html'); page = open(pth, encoding='utf8').read()
    assert "window.__NATIVE = location.protocol === 'tengel:';" in page
    open(pth, 'w', encoding='utf8').write(page.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
    if d == 'APP':
        check(page.count("${W.COST.read.toLocaleString('ja-JP')}P使ったよ") == 2 and page.count('読み込みの1,000Pは使うよ') == 2 and page.count("読み込みに<b>${(+paid.need).toLocaleString('ja-JP')}P</b>・今 ") == 1
              and '読み込みの200Pは使うよ' not in page and '読み込みの800P' not in page, 'アプリの index.html：知らせの「1,000P」・締切済みの 注意（2か所）')
man = open(os.path.join(SRV, 'APP', 'manual.html'), encoding='utf8').read()
check(('1レース 1,000P</b>使う' in man and '<b>8,000P</b>もらえる' in man and '10,500P' in man and '15,500P' in man or 'id="s-points"' not in man) and '1レース 800P' not in man, 'アプリの 説明書：1,000P・8,000P・壁紙 10,500〜15,500P')  # 第4.295版（まさちゃん 12/16 01:46「説明書 用語集、いらない 着せ替え、いらない ポイント、いらない」）：その 項目は もう ない
NT = open(os.path.join(W, 'test_native.py'), encoding='utf8').read()
FAKE = re.search(r'\nFAKE = """(.*?)"""', NT, re.S).group(1)
OCR_DIR = os.path.join(W, 'testdata', 'ocr')
OCR = {k: json.load(open(os.path.join(OCR_DIR, k + '.json'), encoding='utf-8'))['lines'] for k in ('a_tanfuku_waku', 'c_sanrentan')}
JPG = [os.path.join(OCR_DIR, 'a_tanfuku_waku.jpg'), os.path.join(OCR_DIR, 'c_sanrentan.jpg')]
# 出た お知らせ（#toast）を ぜんぶ おぼえる（はじめの プレゼントの お知らせは 4.6秒で 消える）
TOASTS = """document.addEventListener('DOMContentLoaded', function () { window.__toasts = []; var last = '';
  new MutationObserver(function () { var t = document.getElementById('toast'); if (t && !t.hidden && t.textContent && t.textContent !== last) { last = t.textContent; window.__toasts.push(last); } })
    .observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden'] }); });"""


def lines_r(src, r):
    return [dict(l, text=l['text'].replace('第9競走', f'第{r}競走').replace('9R', f'{r}R')) for l in src]


def mk_ctx(br, markers):
    ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')

    def marker(source, q):
        op, key = q.get('op'), q.get('key')
        if op == 'set': markers[key] = q.get('value', '1'); return {'ok': True}
        if op == 'del': markers.pop(key, None); return {'ok': True}
        v = markers.get(key); return {'ok': True, 'has': v is not None, 'value': v}
    ctx.expose_binding('__saveBackup', lambda s, t: None); ctx.expose_binding('__marker', marker)
    ctx.add_init_script(FAKE); ctx.add_init_script(TOASTS)
    return ctx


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


def boot(pg, url):
    pg.goto(url); pg.wait_for_timeout(1500); gate(pg)
    pg.wait_for_function("() => window.TengelWallet && TengelWallet.on", timeout=20000); pg.wait_for_timeout(800)


def read(pg, r):
    pg.evaluate("window.__ocrLines = %s" % json.dumps([lines_r(OCR['a_tanfuku_waku'], r), lines_r(OCR['c_sanrentan'], r)], ensure_ascii=False))
    pg.set_input_files('#ocrFile', JPG); pg.wait_for_timeout(2600)
    return pg.evaluate("({ total: TengelWallet.total(), msg: document.querySelector('#ocrMsg').innerText.replace(/\\s+/g, ' '), r: document.querySelector('#fR').value })")


EV = "() => TengelWallet.events().map(e => e.id + ':' + e.amount)"
RECT = "(s) => { const e = document.querySelector(s); if (!e || e.hidden) return null; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 ? { t: r.top, b: r.bottom, l: r.left, r: r.right } : null; }"
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
try:
    with sync_playwright() as p:
        br = p.chromium.launch()
        print('■ ② 初めて 入れた 人（App Store版）')
        mk = {}; ctx = mk_ctx(br, mk); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        boot(pg, APP)
        tos = pg.evaluate('window.__toasts')
        check(pg.evaluate('TengelWallet.total()') == 8000 and pg.evaluate(EV) == ['gift-first:8000'] and 'gift-first' in mk, f'初めて 開く → 初回プレゼント 8,000P（台帳 {pg.evaluate(EV)}・キーチェーンに 印）')
        check('🎁 はじめまして！8,000Pをプレゼントしたよ。1レースの読み込みに1,000P使うよ' in tos, f'お知らせ「はじめまして！8,000P をプレゼントしたよ。1レースの読み込みに1,000P使うよ」（{tos[:2]}）')
        pill = pg.evaluate("document.querySelector('#ptsPill').innerText.replace(/\\s+/g, ' ')"); hint = pg.evaluate("document.querySelector('#ocrHint').innerText.replace(/\\s+/g, ' ')")
        check(pill == 'ポイント 8,000P' and '1レース 1,000P（今 8,000P）' in hint, f'上の 帯「{pill}」・読み取りの ボタンの 横「…{hint[-22:]}」')
        r9 = read(pg, 9)
        check(r9['total'] == 7000 and '1,000P使ったよ（残り 7,000P）' in r9['msg'] and '（読み込みの1,000Pは使うよ）' in r9['msg'], f'9Rを 読む → 1,000P使う・知らせは「1,000P使ったよ（残り 7,000P）」（{r9["msg"][-90:]}）')
        r9b = read(pg, 9)
        check(r9b['total'] == 7000 and '0P' in r9b['msg'], '同じレースの読み直しは0P')
        # 足りない とき：900P に して 別の レース
        pg.evaluate("async () => { const s = TengelWallet.snapshot(); s.events.push({ id: 'spend-test-v261', kind: 'spend', bucket: '', amount: -6100, at: new Date().toISOString(), what: 'テスト', device: 'test', use: { paid_sub: 0, paid_pack: 0, free: 6100 }, n: 99 }); await TengelWallet.restore(s); }")
        pg.wait_for_timeout(300)
        r10 = read(pg, 10)
        check(r10['total'] == 900 and 'ポイントが足りないよ（読み込みに1,000P・今 900P）' in r10['msg'] and r10['r'] == '9', f'900Pで 別の レース → 読めない・「読み込みに1,000P・今 900P」（{r10["msg"][:60]}）')
        # 5連：1レースごとに 1,000P
        w5 = pg.evaluate("""async () => { const W = TengelWallet, D = '2026-12-06'; await W.grant('test-v261-w5', 2100, 'テスト'); const t0 = W.total();
          const a = await W.readCharge({ form: { date: D, venue: 'か', r: 1 }, ocr: { date: D, venue: 'か', r: 1 }, w5: { date: D, n: 1 } });
          const b = await W.readCharge({ form: { date: D, venue: 'か', r: 2 }, ocr: { date: D, venue: 'か', r: 2 }, w5: { date: D, n: 2 } });
          const c = await W.readCharge({ form: { date: D, venue: 'か', r: 2 }, ocr: { date: D, venue: 'か', r: 2 }, w5: { date: D, n: 2 } });
          return { t0, out: [a, b, c].map(x => !!x.charged), total: W.total(), cost: [W.COST.read, W.COST.w5, W.COST.gift] }; }""")
        check(w5['t0'] == 3000 and w5['out'] == [True, True, False] and w5['total'] == 1000 and w5['cost'] == [1000, 1000, 8000], f'単勝5連勝：1レースごとに1,000P（読み直しは0P）（{w5}）')
        # 壁紙の 札
        pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(600)
        locks = pg.evaluate("[...document.querySelectorAll('#setKisekae .kst .kslock')].map(e => e.innerText.trim())")
        one = pg.evaluate("Object.fromEntries(['sunset', 'ranch', 'night', 'lucky'].map(k => { const e = document.querySelector('#setKisekae .kst[data-ks=' + k + '] .kslock'); return [k, e ? e.innerText.trim() : null]; }))")
        check(locks.count('🔒 17,500P') == 6 and locks.count('🔒 18,500P') == 3 and locks.count('🔒 19,500P') == 4 and locks.count('🔒 22,500P') == 3 and not any(x in locks for x in ('🔒 10,500P', '🔒 11,500P', '🔒 12,500P', '🔒 15,500P'))
              and one == {'sunset': '🔒 17,500P', 'ranch': '🔒 18,500P', 'night': '🔒 19,500P', 'lucky': '🔒 22,500P'}, f'着せ替えの 札：17,500P×6・18,500P×3・19,500P×4・22,500P×3（{one}）')
        # 上の 帯の お知らせ（App Store の 新しい版・新しい データ）：3段目（フレンド・作戦会議・着せ替え）の 下
        pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(500); pg.evaluate('scrollTo(0, 0)'); pg.wait_for_timeout(300)
        h0 = pg.evaluate("document.querySelector('header.top').getBoundingClientRect().height")
        dk = pg.evaluate("!!document.querySelector('header.top .top-in.dk3')")
        pg.evaluate("""() => { const top = document.querySelector('header.top .top-in');
          for (const [id, t] of [['nBar_t1', '✨ App Storeに新しい版（1.1）があるよ。記録はそのまま残るよ'], ['nBar_t2', '✨ テンゲルデータの新しいデータがあるよ']]) {
            const b = document.createElement('div'); b.id = id; b.className = 'updbar nbar'; b.innerHTML = '<span>' + t + '</span><button class="btn" type="button">見る</button>'; top.appendChild(b); } }""")
        pg.wait_for_timeout(700)
        DOCK = ['#frBtn', '#kiseBtn', '#rvBtn', '#dbpill', '#rsvBtn', '#msBtn']
        rs = {s: pg.evaluate(RECT, s) for s in DOCK}; b1 = pg.evaluate(RECT, '#nBar_t1'); b2 = pg.evaluate(RECT, '#nBar_t2')
        low = max(r['b'] for r in rs.values() if r)
        lap = [s for s, r in rs.items() if r and b1 and not (r['b'] <= b1['t'] or r['t'] >= b1['b'] or r['r'] <= b1['l'] or r['l'] >= b1['r'])]
        check(dk and all(rs[s] for s in ('#frBtn', '#kiseBtn', '#rvBtn')) and b1 and b2 and b1['t'] >= low + 7 and b2['t'] >= b1['b'] and not lap,
              f'お知らせは 3段目の 下（フレンド・作戦会議の テロップ・着せ替えの いちばん 下 {low:.0f} → お知らせ {b1 and round(b1["t"])}・重なり {lap}）')
        pg.evaluate("() => { document.getElementById('nBar_t1').hidden = true; }"); pg.wait_for_timeout(600)
        b2b = pg.evaluate(RECT, '#nBar_t2'); m1 = pg.evaluate("document.getElementById('nBar_t1').style.marginTop")
        check(b2b and b2b['t'] >= low + 7 and b2b['t'] <= low + 30 and m1 == '', f'1つ目を 閉じる → 2つ目が 3段目の すぐ 下へ（{b2b and round(b2b["t"])}）')
        pg.evaluate("() => { document.getElementById('nBar_t1').remove(); document.getElementById('nBar_t2').remove(); }"); pg.wait_for_timeout(600)
        h1 = pg.evaluate("document.querySelector('header.top').getBoundingClientRect().height")
        check(abs(h1 - h0) < 1.5, f'お知らせが ないときの 上の 帯は 前と 同じ 高さ（{h0:.1f} → {h1:.1f}）')
        pg.screenshot(path=os.path.join(SRV, 'head.png'), clip={'x': 0, 'y': 0, 'width': 390, 'height': 300})
        ctx.close()

        print('■ ③ 前の 版で 5,000Pをもらった 人・入れ直した 人・テスト版')
        mk2 = {}; ctx = mk_ctx(br, mk2); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        boot(pg, APP)
        pg.evaluate("async () => { const s = TengelWallet.snapshot(); const g = s.events.find(e => e.id === 'gift-first'); g.amount = 5000; await TengelWallet.restore(s); }"); pg.wait_for_timeout(400)
        pg.reload(); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_function("() => window.TengelWallet && TengelWallet.on", timeout=20000); pg.wait_for_timeout(1500)
        tos = pg.evaluate('window.__toasts')
        check(pg.evaluate('TengelWallet.total()') == 5000 and pg.evaluate(EV) == ['gift-first:5000'] and not any('プレゼント' in t for t in tos),
              f'前の 版で 5,000Pをもらった 人：開き直しても 5,000Pのまま（足さない・お知らせも 出ない）（{pg.evaluate(EV)}）')
        ctx.close()
        mk3 = {'gift-first': '2026-11-20T10:00:00.000Z'}; ctx = mk_ctx(br, mk3); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        boot(pg, APP); pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(500)
        st = pg.locator('#setPoints').inner_text()
        check(pg.evaluate('TengelWallet.total()') == 0 and pg.evaluate(EV) == [] and '初めてのプレゼントは、前にこのアプリを入れたときに受け取り済みだよ。' in st.replace('\n', ''),
              '入れ直した 人（キーチェーンに 印）：0P・「初めてのプレゼントは、前にこのアプリを入れたときに受け取り済みだよ。」（金額は 書かない）')
        ctx.close()
        mk4 = {}; ctx = mk_ctx(br, mk4); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        boot(pg, TEST); pg.wait_for_function("() => TengelWallet.total() >= 10000", timeout=10000)
        check(pg.evaluate('TengelWallet.total()') == 10000 and pg.evaluate(EV) == ['gift-first:8000', 'gift-test:2000'], f'テスト版：初回 8,000P ＋ テスト版 2,000P ＝ ちょうど 10,000P（{pg.evaluate(EV)}）')
        ctx.close()
        br.close()
finally:
    srv.terminate()
check(not errs, f'画面の エラー なし {errs[:3]}')
shutil.rmtree(SRV, ignore_errors=True) if not fails else None
print(f'\n❌ {len(fails)} NG' if fails else '\n✅ ぜんぶ OK')
sys.exit(1 if fails else 0)
