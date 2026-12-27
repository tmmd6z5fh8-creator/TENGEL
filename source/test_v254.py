# 第4.254版（APP_VER 2026.11.30-4）のテスト
#   python3 test_v254.py
#   ① トレーニングセンターの 馬の 名前の 看板（まさちゃん 2026/11/30 13:40「馬の名前一枚目のように、二枚目の看板をおいて、そこで名前が表示、変更できるようにして！
#      二枚目の看板は、フィールドの時間、神様馬、幻の馬の色に合わせて！馬の頭の上の名前は消して！」）：
#      まさちゃんの 絵（ios/tc_src/horse_sign.png）→ kisekae/tc/hsign_asset.py → tc_hsign_<朝 夕方 夜 神様馬 幻の馬>.webp（色を フィールドに 合わせた 5まい）。
#      tc_app.js が 名前の 字を 書いて GL の 絵に（tc_horse.js の drawSign：馬と 奥行きで 前後）。押す 所（.tchs）で 名前の 窓。頭の 上の 名前は なし
#   ② 単勝5連勝の 入力（13:40「三枚目単勝5連勝は、単勝5連勝のページでのみ表示されるようにして！通常判定のページには表示しないで！読み込みも、単勝5連勝と通常の判定は別にして！
#      で、一度単勝5連勝の買い目を予約したら単勝5連勝は、新しくなるようにして！」）：
#      ①〜⑤の「レースを入れる」→ 単勝5連勝の ページの 上（#w5Edit）に 入力の 欄（判定と 同じ 欄を 借りる）。判定の 入力（tengel.form）は かわらない。
#      ほかの タブへ 行くと 入力を おわる。判定画面に「単勝5連勝に入れる」は ない。前の 版で 入力中の まま 閉じた ときは 判定の 入力に もどす。予約すると 新しい 単勝5連勝
#   ③ 14:34「トレーニングセンター抽選中にポイントをゲットしたタイミングで抽選のタップをすると、重くなることがあるから改善して！」：
#      当たりの ポイントは 台帳に 入れて 保存 だけ（points_ui.js の grant の quiet・saveQuiet）。下に かくれて いる 画面の 書き直し（paintAll・'tengel:wallet'）は
#      トレーニングセンターを 閉じた とき 1回（flushUI）。右上の 合計は トレーニングセンターが 自分で 読み直す（ptSoon）。自動バックアップも 遊んで いる 間は 書かない（pwa_ui.js の tcBusy）
#   ④ 予約すると 予約の 欄は 新しく なる → 予約した 記録の お知らせの 時刻は「WIN5の記録」の「結果を入れる」の 欄（w5RNtf）で 変える（test_v252.py で 流れを 見る）
import io, json, os, re, shutil, subprocess, sys, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
sys.path.insert(0, W); sys.path.insert(0, os.path.join(W, 'kisekae', 'tc'))
fails, errs = [], []
os.makedirs(os.path.join(W, 't4'), exist_ok=True)


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
app, hor, guide, man, src, note, tgt, hart = (rd('tc/tc_app.js'), rd('tc/tc_horse.js'), rd('tc/tc_guide.js'), rd('manual/content_app.html'), rd('src.html'), rd('pt_note.js'),
                                             rd('app_target.py'), rd('help/help_art.py'))
pui, pwa = rd('points_ui.js'), rd('pwa_ui.js')
from assets_dir import adir, master
from PIL import Image
import numpy as np
FIELDS = ('morning', 'evening', 'night', 'divine', 'abyss')

print('■ ① 馬の名前の看板（絵・コード）')
TCA, TCM = adir('tc_assets'), master('tc_assets')
HAVE_TC = all(os.path.exists(os.path.join(TCA, f'tc_hsign_{f}.webp')) for f in FIELDS)
if HAVE_TC:
    ims = {f: Image.open(os.path.join(TCA, f'tc_hsign_{f}.webp')) for f in FIELDS}
    sz = {f: os.path.getsize(os.path.join(TCA, f'tc_hsign_{f}.webp')) for f in FIELDS}
    check(all(im.size == (480, 384) and im.mode == 'RGBA' for im in ims.values()) and all(20000 < v < 60000 for v in sz.values()) and sum(sz.values()) < 200000
          and all(os.path.exists(os.path.join(TCM, f'tc_hsign_{f}.webp')) for f in FIELDS),
          f'看板の 絵 5まい（480×384・すき通し つき・あわせて {sum(sz.values()):,} B）・もとの フォルダにも ある')
    A = {f: np.asarray(ims[f].convert('RGBA')).astype(int) for f in FIELDS}
    roof = {f: A[f][20:40, 220:240, :3].reshape(-1, 3).mean(0) for f in FIELDS}
    board = {f: A[f][230:260, 120:160, :3].reshape(-1, 3).mean(0) for f in FIELDS}
    r, b = roof, board
    check(r['morning'][1] > r['morning'][0] and r['morning'][1] > r['morning'][2] and b['morning'][0] > 220
          and r['evening'][2] < .6 * r['evening'][0] and b['evening'][2] < b['morning'][2] - 20
          and r['night'].mean() < 90 and b['night'].mean() < b['morning'].mean() - 40 and b['night'][2] >= b['night'][1] - 5
          and r['divine'].mean() > 130 and b['divine'].mean() > 220
          and r['abyss'][2] > r['abyss'][1] + 30 and r['abyss'][0] > r['abyss'][1] and b['abyss'][2] > b['abyss'][1] + 30,
          '色：朝＝緑の 屋根・木の 板／夕方＝赤み／夜＝暗く 青み／神様馬＝白と 金（明るい）／幻の馬＝むらさき（'
          + '・'.join(f'{f} 屋根{tuple(int(v) for v in r[f])} 板{tuple(int(v) for v in b[f])}' for f in FIELDS) + '）')
    alpha_same = all((A[f][..., 3] == A['morning'][..., 3]).all() for f in FIELDS)
    check(alpha_same, '5まいとも すき通しは 同じ（形は かえない・色 だけ）')
    if os.path.exists(os.path.join(W, 'ios', 'tc_src', 'horse_sign.png')):
        import hsign_asset as HA
        out, pct = HA.make()
        check(all(out[f][1] == open(os.path.join(TCM, f'tc_hsign_{f}.webp'), 'rb').read() for f in FIELDS)
              and abs(pct['left'] - 15.5867) < 1e-3 and abs(pct['width'] - 68.3012) < 1e-3 and abs(pct['top'] - 26.1774) < 1e-3 and abs(pct['height'] - 43.8116) < 1e-3,
              f'作り直しても 同じ 絵（hsign_asset.py）・字を 書く 所（{ {k: round(v, 3) for k, v in pct.items()} }）＝ tc_app.js の HS.box')
    else:
        print('  ⚠️ もとの 絵（ios/tc_src/horse_sign.png）が ない → 作り直しは 見ない')
else:
    print('  ⚠️ 看板の 絵（tc_hsign_*.webp）が ない → 絵の 確かめは しない')
check("const HS = { x: 737, y: 428, w: 213, h: 170.3, base: 591, box: { l: .155867, w: .683012, t: .261774, h: .438116 } };" in app
      and "im.src = AP(`tc_hsign_${f}.webp`);" in app and "const sign = hid ? null : hsPrep(field.field || fieldName());" in app
      and "TCHorse.draw(HO, BR, t, { W: cvv.width, H: cvv.height, k: kk * Z, ox: cvv.width / 2 - ZX * kk * Z, oy: cvv.height / 2 - ZY * kk * Z, dry: hid, sign });" in app
      and "hsFrame(Z, ZX, ZY, hid);" in app and 'hnFrame' not in app and "'.tcun'" not in app and '.tcub' not in app.replace('（.tcun・.tcub：第4.252版）', '')
      and '<button type="button" class="tchs" data-tc="hname" aria-label="馬の名前の看板" style="display:none"></button><canvas class="tcfx"></canvas>' in app,
      'tc_app.js：看板の 場所（フィールドの px）・フィールドの 色の 絵・GL に わたす（view.sign）・押す 所（.tchs：演出の 紙より 下）・頭の 上の 名前は なし')
check("const sg = view.sign && view.sign.tex ? view.sign : null, sgBack = !!sg && sg.base <= st.y;" in hor and "    if (sgBack) drawSign(h, sg, view);" in hor
      and "    if (sg && !sgBack) drawSign(h, sg, view);" in hor and 'function drawSign(h, sg, view) {' in hor
      and hor.index('if (sgBack) drawSign(h, sg, view);') < hor.index('drawTrash(h, st, t, view, lt);      // ゴミは') < hor.index('if (sg && !sgBack) drawSign(h, sg, view);'),
      'tc_horse.js：看板の 足もとが 馬より 奥 → 馬より 先に（ゴミ・かげ・うんちの 下）・手前 → 馬の あとに')
check("厩舎の右（柵の前）の<b>看板</b>に、<b>馬の名前</b>が出るよ。看板を押すと、名前を決められるよ" in guide and '頭の上の名前' not in guide
      and '厩舎の右の<b>看板</b>に馬の名前が出て、看板を押すと馬の名前も決められるよ' in man and '頭の上の名前' not in man
      and "hint: `厩舎の右の看板に書く名前を入れてね（${HN_MAX}文字まで）`" in app,
      '説明書（トレーニングセンター・アプリ）と 名前の 窓の 説明：看板（頭の 上 ではない）')

print('■ ② 単勝5連勝の 入力（コード）')
check('<div id="w5Banner"' not in src and '<section class="view" id="v-win5" hidden>\n  <div id="w5Edit" hidden></div>\n  <div id="w5Body"></div>' in src
      and "if (st.w5edit && t !== 'win5') w5EndEdit(false);" in src and "st.draft = null; formToUI(); $('#ocrMsg').innerHTML = ''; if (st.tab !== 'win5') setTab('win5'); w5Banner(); window.scrollTo(0, 0);" in src
      and "chT = setTimeout(() => { if (st.w5edit) w5Sync(); else storeSet('tengel.form', st.form); renderResult(); }, 120);" in src
      and "if (!NATIVE_APP && !st.w5edit && !st.form.example) h += `<div class=\"w5push\">" in src
      and "st.w5 = w5Blank(w); w5Save();" in src and "function loadBetToForm(b) {\n  if (st.w5edit) w5EndEdit(false);" in src
      and "(() => { const e = storeGet('tengel.w5edit'); if (e && e.back) { st.form = Object.assign(blankForm(), e.back);" in src,
      'src.html：入力の 場所は 単勝5連勝のページの 上（判定画面の 帯は なし）・ほかの タブで おわる・入力中は 判定の 保存を 書かない・「単勝5連勝に入れる」は Web版 だけ・予約したら 新しく・前の 版の 入力中は もどす')
check("('WIN5', '単勝5連勝', 75)" in tgt and "('renderWin5', 'renderW5', 9)" in tgt, 'App Store版の 言いかえの 数（WIN5 75〈第4.320版 ＋6・第4.255版：記録タブ ＋8〉・renderWin5 9）')
check("pic('hp_w5edit.webp'" in note and 'hp_w5ban' not in note and "hp_w5edit: [716, 904]" in note and os.path.exists('help/img/hp_w5edit.webp') and not os.path.exists('help/img/hp_w5ban.webp')
      and list(Image.open('help/img/hp_w5edit.webp').size) == [716, 904] and "'hp_w5edit', '#w5Edit', '.w5banner', '#ocrRow'" in hart
      and '予約すると、単勝5連勝は<b>新しく</b>なるよ' in note,
      '使い方：hp_w5edit（単勝5連勝のページの 入力の 欄：716×904）・前の hp_w5ban は消した・予約すると 新しく')

print('■ ③ トレーニングセンターの 当たり（コード）')
check("grant: async (id, n, what, quiet) => {" in pui and "if (typeof quiet === 'function' ? quiet() : quiet) await saveQuiet(); else { await save(); paintAll(); }" in pui
      and 'function saveQuiet() {' in pui and 'function flushUI() { if (!uiLater || !W) return false; uiLater = false; emit(); paintAll(); return true; }' in pui
      and 'uiLater = false; emit(); paintAll();' in pui and "flush: flushUI," in pui and "if (W) { if (uiLater) { uiLater = false; emit(); } paintAll(); }" in pui
      and "if (!qPut) qPut = saving = saving.then(() => { qPut = null; return TL.putMeta(JSON.parse(JSON.stringify(W))); })" in pui,
      'points_ui.js：当たりは 保存 だけ（quiet・saveQuiet：つづけて当たっても 書くのは 1回に まとめる）・画面の 書き直しは 閉じたとき（flushUI）・ほかの 保存で 知らせる')
check("const tcOpen = () => !!(ov && ov.classList.contains('on'));" in app and ", v, what, tcOpen).then(ptSoon).catch(() => { });" in app
      and "function ptSoon() { if (!ptT) ptT = setTimeout(() => { ptT = 0; ptSync(); }, 0); }" in app,
      'tc_app.js：トレーニングセンターが 開いている間の 当たりは quiet・右上の 合計は 自分で 読み直す（ptSoon）')
check("const tcBusy = () => !!document.querySelector('#tcOv.on') && performance.now() - tapAt < 6000;" in pwa and "if (now !== true && tcBusy()) { autoT = setTimeout(runAuto, 2000); return autoChain; }" in pwa
      and "document.addEventListener('tengel:tc', () => { if (autoT) scheduleAuto(800); });" in pwa and "clearTimeout(autoT); runAuto(true); }" in pwa,
      'pwa_ui.js：トレーニングセンターで 遊んでいる 間（6秒）は 自動バックアップを 待つ・閉じたらすぐ・裏に 回す ときはいつも どおり すぐ')
print('■ ④ 予約した 記録の お知らせの時刻（コード）')
check("function w5NtfHTML(date, start, ntf, rid) {" in src and "const k = rid ? 'w5RNtf' : 'w5Ntf';" in src and "function w5NtfChanged(save, el) {" in src
      and "if (!rec) { w.ntf = n; w5Save(); }" in src and "w5NtfHTML(b.date, (b.rsv && b.rsv.start) || '', b.rsv && b.rsv.ntf, b.id) : '';" in src and "<div class=\"row\">${buttons}</div>${ntf}" in src
      and "/^w5R?Ntf(T)?$/.test(t.id || '')" in src and "t.id === 'w5RNtfT') w5NtfChanged(false, t);" in src
      and '予約した後は、下の<span class="ui alt">WIN5の記録</span>の<span class="ui">結果を入れる</span>で変えられるよ' in man and '予約した後は、下の「<b>単勝5連勝の記録</b>」の「<b>結果を入れる</b>」で変えられるよ' in note,
      'src.html：予約した 記録の「結果を入れる」の 欄に お知らせの時刻（w5RNtf：その 記録 だけ）・説明書と 使い方の 文')

print('■ アプリ（App Store版を localhost でアプリ版として 開く）')
from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v254'); PORT = 8897; APP = f'http://localhost:{PORT}/APP/'
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL,
               env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read()
assert "window.__NATIVE = location.protocol === 'tengel:';" in html
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
if HAVE_TC:
    for f in os.listdir(TCA): shutil.copy(os.path.join(TCA, f), os.path.join(SRV, 'APP', f))
srv = subprocess.Popen(['python3', os.path.join(W, 'range_http.py'), str(PORT), SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = re.search(r'\nFAKE = """(.*?)"""', rd(os.path.join(W, 'test_native.py')), re.S).group(1)
GATE_GONE = "() => { const g = document.querySelector('#gate'); return !g || g.hidden || getComputedStyle(g).display === 'none'; }"
TC_OPEN = "() => window.TCApp && document.querySelector('#tcOv.on') && !document.querySelector('#tcOv .tcld') && TCCare._hb[0]"
SG = """() => { const b = document.querySelector('#tcOv .tchs'), s = document.querySelector('#tcOv .tcst'); if (!b) return null;
  const br = b.getBoundingClientRect(), sr = s.getBoundingClientRect(), S = TCApp.horse.sign, key = S.key() || '', on = getComputedStyle(b).display !== 'none';
  return { key, f: key.split('|')[0] || '', txt: key.split('|')[1] || '', tw: +(key.split('|')[2] || 0), on, r: [br.left, br.top, br.width, br.height], st: [sr.left, sr.top, sr.width, sr.height],
    HS: S.HS, z: TCCare.view().z, old: !!document.querySelector('#tcOv .tcun, #tcOv .tcub'), field: TCApp._t.fieldName(), can: TCApp.horse.can(), aria: b.getAttribute('aria-label') }; }"""
ZN = ['人気', '中穴', '大穴', '超大穴']


def odds(n, tan1):
    xs = [tan1] + [round(tan1 + 1.9 * i + 0.35 * i * i, 1) for i in range(1, n)]
    nos = [(i * 5) % n + 1 for i in range(n)]
    return list(zip(nos, xs))


RACES = [('東京', 9, 1600, 12, '良', 1.8, 12.0), ('京都', 10, 1800, 14, '良', 2.0, 30.0), ('東京', 10, 1400, 12, '稍重', 3.0, 70.0),
         ('京都', 11, 2000, 16, '良', 3.2, 80.0), ('東京', 11, 1600, 12, '良', 1.5, 9.0)]


def fill_race(pg, venue, r, dist, n, baba, tan1, s1, date='2026-12-06'):
    pg.fill('#fVenue', venue); pg.fill('#fDate', date); pg.select_option('#fR', str(r)); pg.fill('#fDist', str(dist))
    pg.fill('#fN', str(n)); pg.wait_for_timeout(100); pg.click(f'#fBaba button[data-v="{baba}"]'); pg.click('#fSurf button[data-v="芝"]')
    for no, t in odds(n, tan1): pg.fill(f'#oddsGrid input[data-no="{no}"][data-k="tan"]', str(t))
    pg.fill('#fS1', str(s1)); pg.wait_for_timeout(450)


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
        except Exception: pass
        pg.wait_for_timeout(150)


def wait_for(pg, js, ms=20000, arg=None):
    try:
        pg.wait_for_function(js, arg=arg, timeout=ms); return True
    except Exception:
        return False


def png(b64):
    return np.asarray(Image.open(io.BytesIO(__import__('base64').b64decode(b64.split(',', 1)[1]))).convert('RGBA')).astype(int)


try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True)
        ctx.add_init_script(FAKE)
        BK = []      # 第4.254版：自動バックアップを 書いた 時刻（③）
        ctx.expose_binding('__saveBackup', lambda s, t: BK.append(time.time())); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
        ctx.route('**/__native/autobackup.json', lambda route: route.fulfill(status=404, body='not found'))
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_function(GATE_GONE, timeout=10000); pg.wait_for_timeout(400)
        pg.evaluate("TengelFx.set({ effects: false })")
        # ---------------- ② 単勝5連勝 ----------------
        print('■ ② 単勝5連勝の 入力（アプリ）')
        pg.evaluate("() => document.querySelector('.tabbar button[data-tab=judge]').click()"); pg.wait_for_timeout(300)
        pg.click('#clearBtn'); fill_race(pg, '大井', 9, 1200, 12, '良', 2.1, 18.5, date='2026-12-05')
        f0 = pg.evaluate("JSON.parse(localStorage.getItem('tengel.form'))")
        check(f0 and f0.get('r') == '9' and pg.locator('#v-judge .w5push').count() == 0 and pg.locator('#v-judge #w5Banner, #w5Banner').count() == 0,
              f'判定画面：ふつうの 判定（{f0 and f0.get("venue")}{f0 and f0.get("r")}R）・「単勝5連勝に入れる」も 入力中の 帯も ない')
        pg.evaluate("() => document.querySelector('.tabbar button[data-tab=win5]').click()"); pg.wait_for_timeout(500)
        pg.locator('#w5Races [data-w5act=edit][data-i="0"]').click(); pg.wait_for_timeout(500)
        e1 = pg.evaluate("""() => ({ tab: document.querySelector('.tabbar button[data-tab=win5]').getAttribute('aria-selected'), judge: !document.querySelector('#v-judge').hidden,
          ed: !document.querySelector('#w5Edit').hidden, body: !document.querySelector('#w5Body').hidden, col: !!document.querySelector('#w5Edit > .input-col #ocrBtn'),
          ban: (document.querySelector('#w5Edit .w5banner b') || {}).textContent || '', r: document.querySelector('#fR').value, btn: [...document.querySelectorAll('#w5Edit [data-w5back]')].length,
          edit: (JSON.parse(localStorage.getItem('tengel.w5edit')) || {}).n, label: (document.querySelector('#w5Races [data-w5act=edit][data-i="1"]') || {}).textContent || '' })""")
        check(e1['tab'] == 'true' and not e1['judge'] and e1['ed'] and not e1['body'] and e1['col'] and e1['ban'] == '単勝5連勝の①レース目を入力中' and e1['r'] == '' and e1['btn'] == 2 and e1['edit'] == 1
              and e1['label'] == 'レースを入れる',
              f'「レースを入れる」→ 単勝5連勝のページの まま 上に入力の 欄（判定と同じ 欄・オッズ画像の読み込み つき）・「{e1["ban"]}」・判定の 9R は出ない（{e1}）')
        pg.screenshot(path=os.path.join(W, 't4', 'v254_w5edit.png'))
        fill_race(pg, *RACES[0])
        w1 = pg.evaluate("() => { const w = JSON.parse(localStorage.getItem('tengel.win5')); return { r: (w.races[0].form || {}).r, v: (w.races[0].form || {}).venue, form: JSON.parse(localStorage.getItem('tengel.form')).r, ban: document.querySelector('#w5Edit .w5banner b').textContent }; }")
        check(w1['r'] == '9' and w1['v'] == '東京' and w1['form'] == '9' and w1['ban'] == '単勝5連勝の①レース目を入力中（東京9R）' and pg.evaluate("JSON.parse(localStorage.getItem('tengel.form'))") == f0,
              f'入れた内容は 単勝5連勝の ① に入る（{w1["v"]}{w1["r"]}R）・判定の 入力（tengel.form）は かわらない・上の帯の 字だけ かわる（{w1["ban"]}）')
        for i in range(1, 5):
            pg.locator(f'#w5Edit [data-w5go="{i + 1}"]').click(); pg.wait_for_timeout(350)
            fill_race(pg, *RACES[i])
        w5 = pg.evaluate("JSON.parse(localStorage.getItem('tengel.win5'))")
        check([(x['form'] or {}).get('r') for x in w5['races']] == ['9', '10', '10', '11', '11'] and pg.evaluate("JSON.parse(localStorage.getItem('tengel.form'))") == f0,
              f'上の ①〜⑤で 切りかえて 5レース 入れる（{[(x["form"] or {}).get("venue", "") + str((x["form"] or {}).get("r", "")) for x in w5["races"]]}）・判定の 入力はそのまま')
        # ほかの タブへ 行くと おわる（判定画面に 単勝5連勝の レースを 出さない）
        pg.evaluate("() => document.querySelector('.tabbar button[data-tab=judge]').click()"); pg.wait_for_timeout(400)
        j1 = pg.evaluate("""() => ({ r: document.querySelector('#fR').value, v: document.querySelector('#fVenue').value, ed: document.querySelector('#w5Edit').hidden, col: !!document.querySelector('#v-judge .judge-grid > .input-col'),
          edit: JSON.parse(localStorage.getItem('tengel.w5edit')), push: document.querySelectorAll('#v-judge .w5push').length, judge: !document.querySelector('#v-judge').hidden })""")
        check(j1 == {'r': '9', 'v': '大井', 'ed': True, 'col': True, 'edit': None, 'push': 0, 'judge': True},
              f'入力中に 判定タブへ → 入力を おわって 判定画面は ふつうの 判定（{j1["v"]}{j1["r"]}R）に もどる・入力の 欄も 判定画面へ（{j1}）')
        # 前の 版で 入力中の まま アプリを 閉じた（tengel.form に 単勝5連勝の レース・tengel.w5edit に 判定の 入力）→ 開くと 判定の 入力に もどる
        pg.evaluate("""() => { const f = JSON.parse(localStorage.getItem('tengel.form')), w = JSON.parse(localStorage.getItem('tengel.win5'));
          localStorage.setItem('tengel.w5edit', JSON.stringify({ n: 2, back: f })); localStorage.setItem('tengel.form', JSON.stringify(Object.assign({}, w.races[1].form))); }""")
        pg.reload(); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(800)
        j2 = pg.evaluate("""() => ({ r: document.querySelector('#fR').value, v: document.querySelector('#fVenue').value, edit: JSON.parse(localStorage.getItem('tengel.w5edit')), form: JSON.parse(localStorage.getItem('tengel.form')).r,
          ed: document.querySelector('#w5Edit').hidden, ban: document.querySelectorAll('#w5Banner').length })""")
        check(j2 == {'r': '9', 'v': '大井', 'edit': None, 'form': '9', 'ed': True, 'ban': 0}, f'前の 版で 入力中に 閉じた → 開くと 判定の 入力（大井9R）に もどる・入力中の しるしは 消える（{j2}）')
        # 「入力を終える」：単勝5連勝の 5レースへ もどる
        pg.evaluate("() => document.querySelector('.tabbar button[data-tab=win5]').click()"); pg.wait_for_timeout(500)
        pg.locator('#w5Races [data-w5act=edit][data-i="2"]').click(); pg.wait_for_timeout(400)
        lab = pg.evaluate("(document.querySelector('#w5Edit .w5banner b') || {}).textContent")
        pg.locator('#w5Edit .w5ef [data-w5back]').click(); pg.wait_for_timeout(500)
        e2 = pg.evaluate("""() => ({ ed: document.querySelector('#w5Edit').hidden, body: !document.querySelector('#w5Body').hidden, col: !!document.querySelector('#v-judge .judge-grid > .input-col'),
          tab: document.querySelector('.tabbar button[data-tab=win5]').getAttribute('aria-selected'), r: document.querySelector('#fR').value, n: document.querySelectorAll('#w5Races .w5race[data-i]').length,
          label: (document.querySelector('#w5Races [data-w5act=edit][data-i="2"]') || {}).textContent || '' })""")
        check(lab == '単勝5連勝の③レース目を入力中（東京10R）' and e2 == {'ed': True, 'body': True, 'col': True, 'tab': 'true', 'r': '9', 'n': 5, 'label': 'レースを直す'},
              f'③を 直す（「{lab}」）→ 下の「入力を終える」→ 単勝5連勝の5レースに もどる（入力の 欄は 判定画面へ・判定の 入力は 9R）（{e2}）')
        # 予約すると 新しい 単勝5連勝
        pg.fill('#w5Budget', '3000'); pg.wait_for_timeout(400)
        ok_r = pg.locator('#w5ResCard [data-w5act=reserve]:not([disabled])').count() == 1
        pg.locator('#w5ResCard [data-w5act=reserve]').click(); pg.wait_for_timeout(1600); okw = pg.evaluate("() => { const o = document.querySelector('#rsvOk'), t = o ? o.innerText : ''; if (window.TengelRsv) TengelRsv.drop(); return t; }")      # 第4.320版：下の お知らせ → 予約できた 窓
        rs = pg.evaluate("""() => { const w = JSON.parse(localStorage.getItem('tengel.win5')), b = [...TengelLocal.mem.bets.values()].filter(x => x.kind === 'win5' && x.rsv && x.rsv.state === 'reserved');
          return { empty: w.races.every(x => !x.form), id: w.id, fixed: w.fixed, budget: w.budget, n: b.length, picks: b.length ? b[0].races.map(r => (r.picks || []).length) : [],
            list: document.querySelectorAll('#w5ListCard .w5rec [data-w5act=res]').length, cards: [...document.querySelectorAll('#w5Races .w5race')].map(c => c.innerText.includes('まだ入っていないよ')),
            toast: (document.querySelector('#toast') || {}).innerText || '' }; }""")
        check(ok_r and rs['empty'] and rs['id'] is None and not rs['fixed'] and rs['budget'] == '3000' and rs['n'] == 1 and all(rs['picks']) and rs['list'] >= 1 and all(rs['cards'])
              and '予約できたよ！' in okw and '次の単勝5連勝を入れられるよ' in okw,
              f'「買い目を予約」→ 予約は 記録に 入って（{rs["n"]}こ・{rs["picks"]}頭）、単勝5連勝は 新しく（5レース 空・予算は そのまま）・「{okw[-60:]!r}」')
        # ---------------- ① トレーニングセンターの 看板 ----------------
        print('■ ① 馬の名前の看板（アプリ）')
        if not HAVE_TC:
            print('  ⚠️ トレーニングセンターの 絵が ない → 見ない')
        else:
            pg.evaluate("() => document.querySelector('.tabbar button[data-tab=judge]').click()"); pg.wait_for_timeout(300)
            pg.locator('#tcFab').click(); ok = wait_for(pg, TC_OPEN, 120000) and wait_for(pg, "() => !!TCApp.horse.sign.key()", 20000); pg.wait_for_timeout(1500)
            s1 = pg.evaluate(SG)
            k = s1['st'][2] / 1052; HS = s1['HS']
            exp = [s1['st'][0] + HS['x'] * k, s1['st'][1] + HS['y'] * k, HS['w'] * k, HS['h'] * k]
            check(ok and s1['txt'] == 'テンゲルのお馬さん' and s1['f'] == s1['field'] and s1['f'] in ('morning', 'evening', 'night') and s1['on'] and not s1['old'] and abs(s1['z'] - 1) < 1e-9
                  and all(abs(s1['r'][i] - exp[i]) < 1.2 for i in range(4)) and '「テンゲルのお馬さん」' in s1['aria'] and 160 <= s1['tw'] <= 640,
                  f'看板：「{s1["txt"]}」（{s1["f"]} の 色・幅 {s1["tw"]}px の絵）・押す 所は 看板の 場所（{[round(v) for v in s1["r"]]}）・頭の 上の 名前は ない')
            # 画面に 描けて いる（看板の 所が フィールドの 絵と ちがう・看板の 絵に 近い）。馬は 左下に 止めて おく（看板に 重ならない）
            pg.evaluate("() => { const B = TCCare._hb[1]; B.careHold = true; B.forcedWalk = false; B.x = 330; B.y = 1150; B.vx = 0; B.vy = 0; }"); pg.wait_for_timeout(700)
            shot = np.asarray(Image.open(io.BytesIO(pg.screenshot(clip={'x': exp[0], 'y': exp[1], 'width': exp[2], 'height': exp[3]}))).convert('RGB')).astype(int)
            fld = Image.open(os.path.join(TCA, f'tc_field_{s1["f"]}.webp')).convert('RGB').crop((HS['x'], HS['y'], HS['x'] + HS['w'], round(HS['y'] + HS['h']))).resize((shot.shape[1], shot.shape[0]))
            diff = float(np.abs(shot - np.asarray(fld).astype(int)).mean())
            sg_img = Image.open(os.path.join(TCA, f'tc_hsign_{s1["f"]}.webp')).convert('RGBA').resize((shot.shape[1], shot.shape[0]))
            sga = np.asarray(sg_img).astype(int); mask = sga[..., 3] > 250
            near = float(np.abs(shot[mask][:, :3] - sga[mask][:, :3]).mean())
            check(diff > 25 and near < 40, f'GL に 看板が 描けている（フィールドの 絵との ちがい {diff:.1f}・看板の 絵との ちがい {near:.1f}：字の 所と 馬を のぞけば 近い）')
            pg.screenshot(path=os.path.join(W, 't4', 'v254_tc_sign.png'))
            pg.evaluate("() => { const B = TCCare._hb[1]; B.careHold = false; }")
            # 行の 分け方
            ln = pg.evaluate("() => { const L = TCApp.horse.sign.lines; return [L('テンゲルのお馬さん'), L('マヤマヤ号'), L('アイウエオカキクケコサシ'), L('神様馬'), L('')]; }")
            check(ln == [['テンゲルの', 'お馬さん'], ['マヤマヤ号'], ['アイウエオカ', 'キクケコサシ'], ['神様馬'], ['']], f'字の 行：5字 までは 1行・6字 から 2行（まん中）（{ln}）')
            # 5つの フィールドの 看板（字 あり／なし）：字は 板の 中・色は フィールドごと
            for f in FIELDS:
                a = png(pg.evaluate("([f]) => TCApp.horse.sign.paint(f, 'テンゲルのお馬さん', 480)", [f])); z = png(pg.evaluate("([f]) => TCApp.horse.sign.paint(f, ' ', 480)", [f]))
                d = np.abs(a - z).max(axis=2) > 40
                ys, xs = np.where(d)
                inbox = len(xs) and xs.min() >= 0.155 * 480 - 2 and xs.max() <= (0.155867 + 0.683012) * 480 + 2 and ys.min() >= 0.2617 * 384 - 2 and ys.max() <= (0.2617 + 0.4381) * 384 + 6
                dark = a[d][:, :3]; col = dark[dark.sum(1).argsort()[:200]].mean(0) if len(dark) else np.zeros(3)
                want = np.array([int(pg.evaluate("([f]) => TCApp.horse.sign.TXT[f][0]", [f])[i:i + 2], 16) for i in (1, 3, 5)])
                check(inbox and d.mean() > 0.04 and np.abs(col - want).max() < 40, f'{f}：字は 板の 中（{len(xs)}点）・字の 色 {tuple(int(v) for v in col)}（{tuple(int(v) for v in want)}）')
            # 押すと 名前の 窓 → 名前を かえると 看板も かわる
            before = np.asarray(Image.open(io.BytesIO(pg.screenshot(clip={'x': exp[0], 'y': exp[1], 'width': exp[2], 'height': exp[3]}))).convert('RGB')).astype(int)
            pg.locator('#tcOv .tchs').click(); pg.wait_for_timeout(450)
            dlg = pg.evaluate("() => { const d = document.querySelector('#tcnmd'); return d && d.classList.contains('on') ? { head: d.querySelector('.nhb').textContent, hint: d.querySelector('.nhint').textContent } : null; }")
            check(dlg and dlg['head'] == '🐴 馬の名前' and '厩舎の右の看板に書く名前' in dlg['hint'], f'看板を 押すと 馬の名前の 窓（{dlg}）')
            pg.fill('#tcnmd .nin', 'マヤマヤ号'); pg.locator('#tcnmd [data-nm=ok]').click(); pg.wait_for_timeout(700)
            s2 = pg.evaluate(SG)
            after = np.asarray(Image.open(io.BytesIO(pg.screenshot(clip={'x': exp[0], 'y': exp[1], 'width': exp[2], 'height': exp[3]}))).convert('RGB')).astype(int)
            ch = float((np.abs(after - before).max(axis=2) > 60).mean())
            check(s2['txt'] == 'マヤマヤ号' and pg.evaluate("TCApp.state.hn") == 'マヤマヤ号' and ch > 0.03 and '「マヤマヤ号」' in s2['aria'],
                  f'名前を「{s2["txt"]}」に → 看板の 字が かわる（かわった 点 {ch:.2f}）')
            # 呼ぶ の 間は 押せない
            pg.evaluate("() => TCCare.press(TCCare.S.lastT, 'call')"); pg.wait_for_timeout(200)
            s3 = pg.evaluate(SG)
            pg.mouse.click(exp[0] + exp[2] / 2, exp[1] + exp[3] / 2); pg.wait_for_timeout(350)
            check(not s3['on'] and not pg.evaluate("document.querySelector('#tcnmd').classList.contains('on')") and s3['txt'] == 'マヤマヤ号', '「呼ぶ」の 間は 看板を 押しても 窓は 出ない（看板は 出ている）')
            okf = wait_for(pg, "() => TCApp.horse.can()", 20000); pg.wait_for_timeout(200)
            check(okf and pg.evaluate(SG)['on'], '呼ぶが おわると また 押せる')
            # 奥行き：馬が 看板の 足もとより 奥 → 看板が 手前（板の まん中は 看板の 色）／手前 → 馬が 看板の 前
            #   第4.263版：向きも 決める（横向き 0.12）。前は「呼ぶ」の あと 横向きに 回った 向きの まま 測って いた → 呼ぶの あと 回らなく なって 正面向き（体が 細く 見える）で 測って いた
            def at(y):
                pg.evaluate("([y]) => { const B = TCCare._hb[1]; B.careHold = true; B.forcedWalk = false; B.x = 843; B.y = y; B.vx = 0; B.vy = 0; B.dir = 0.12; }", [y]); pg.wait_for_timeout(600)
                im = np.asarray(Image.open(io.BytesIO(pg.screenshot(clip={'x': exp[0], 'y': exp[1], 'width': exp[2], 'height': exp[3]}))).convert('RGB')).astype(int)
                return float(np.abs(im[mask][:, :3] - sga[mask][:, :3]).mean())
            back_d, front_d = at(560), at(640)
            pg.evaluate("() => { const B = TCCare._hb[1]; B.careHold = false; }")
            check(back_d < 40 and front_d > back_d + 8, f'奥行き：馬が 看板の 奥（y 560）→ 看板が 手前（看板の 絵との ちがい {back_d:.1f}）／手前（y 640）→ 馬が 看板に 重なる（{front_d:.1f}）')
            # 神様馬・幻の馬：その 色の 看板と 決まった 名前
            for kind, fn, nm in (('kamisama', 'divine', '神様馬'), ('maboroshi', 'abyss', '幻の馬')):
                pg.evaluate("([k]) => TCApp._t.startVisit(k)", [kind])
                okv = wait_for(pg, "([k, f]) => TCApp.state.visit && TCApp.state.visit.kind === k && (TCApp.horse.sign.key() || '').startsWith(f + '|')", 120000, [kind, fn]); pg.wait_for_timeout(800)
                sv = pg.evaluate(SG)
                check(okv and sv['f'] == fn and sv['txt'] == nm and not sv['on'], f'{nm}が来ると 看板は {fn} の色で「{sv["txt"]}」（押せない）')
                pg.screenshot(path=os.path.join(W, 't4', f'v254_tc_sign_{fn}.png'))
            pg.evaluate("() => TCApp._t.endVisit()")
            okv = wait_for(pg, "() => !TCApp.state.visit && TCApp.horse.can() && !/^(divine|abyss)/.test(TCApp.horse.sign.key() || '')", 120000); s4 = pg.evaluate(SG)
            check(okv and s4['f'] == s4['field'] and s4['txt'] == 'テンゲルのお馬さん' and s4['on'], f'帰ると いつもの 色（{s4["f"]}）と「{s4["txt"]}」（馬が 切り替わったので もどる）・また 押せる')

            # ---------------- ③ トレーニングセンターの 当たりで 重く ならない ----------------
            print('■ ③ トレーニングセンターの 当たり（アプリ）')
            TAP = "() => document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))"      # さわった（pwa_ui.js の tapAt。トレーニングセンターの 中の ボタンには とどかない）
            r = pg.evaluate("""async () => {
              const W = TengelWallet; window.__wev = 0; document.addEventListener('tengel:wallet', () => { window.__wev++; });
              const box = document.querySelector('#setMission .ptbody'), pill = () => (document.querySelector('#ptsPill') || {}).textContent || '';
              let mut = 0; const mo = new MutationObserver(m => { mut += m.length; }); if (box) mo.observe(box, { childList: true, subtree: true, characterData: true });
              const t0 = W.total(), p0 = pill(), n0 = W.events().length;
              TCApp._t.onPrize({ k: 'pt', v: 100 }); TCApp._t.onPrize({ k: 'pt', v: 300 });
              await new Promise(r => setTimeout(r, 700));
              mo.disconnect();
              return { t0, t1: W.total(), p0, p1: pill(), wev: window.__wev, mut, box: !!box, n: W.events().length - n0, open: !!document.querySelector('#tcOv.on') };
            }""")
            okp = wait_for(pg, "(v) => TCCare.S.ptShow === v", 8000, r['t1'])
            check(r['open'] and r['t1'] == r['t0'] + 400 and r['n'] == 2 and r['wev'] == 0 and r['box'] and r['mut'] == 0 and r['p1'] == r['p0'] and okp,
                  f'当たり 2回（100P・300P）：台帳に 2行・合計 {r["t0"]:,} → {r["t1"]:,}P／下に かくれている 画面は 書き直さない（知らせ {r["wev"]}回・ミッションの 欄の 書き直し {r["mut"]}）・右上の 合計は すぐ {r["t1"]:,}P')
            # 自動バックアップ：遊んで いる 間は 書かない → 手が 止まったら 書く
            pg.evaluate(TAP); n0 = len(BK); pg.evaluate("() => TCApp._t.onPrize({ k: 'pt', v: 100 })")
            for _ in range(6): pg.wait_for_timeout(1000); pg.evaluate(TAP)
            n1 = len(BK); t_stop = time.time()
            for _ in range(40):
                if len(BK) > n1: break
                pg.wait_for_timeout(250)
            dt = (BK[n1] - t_stop) if len(BK) > n1 else None
            check(n1 == n0 and dt is not None and 5.0 <= dt <= 10.5, f'自動バックアップ：さわっている 6秒の 間は 書かない（{n1 - n0}回）→ 手を 止めて {dt if dt is None else round(dt, 1)}秒 で 書く')
            # 閉じると：下の 画面を 1回 書き直す・待って いた 自動バックアップも すぐ
            pg.evaluate(TAP); pg.evaluate("() => TCApp._t.onPrize({ k: 'pt', v: 100 })"); pg.wait_for_timeout(2600); pg.evaluate(TAP)
            n2 = len(BK); w0 = pg.evaluate('window.__wev'); t_cl = time.time()
            pg.evaluate("() => TCApp.close()"); pg.wait_for_timeout(500)
            tot = pg.evaluate('TengelWallet.total()'); pill = pg.evaluate("(document.querySelector('#ptsPill') || {}).textContent || ''"); w1 = pg.evaluate('window.__wev')
            for _ in range(20):
                if len(BK) > n2: break
                pg.wait_for_timeout(200)
            dtc = (BK[n2] - t_cl) if len(BK) > n2 else None
            check(w1 - w0 == 1 and f'{tot:,}' in pill and dtc is not None and dtc <= 3.0, f'閉じると 知らせ 1回・上の 帯は {tot:,}P（{pill.strip()[:30]!r}）・待っていた 自動バックアップも {dtc if dtc is None else round(dtc, 1)}秒で')
            # 台帳が 長い（3000行）とき：当たり 1回で 止まる 時間（quiet）と 前の 書き方（画面も 書き直す）
            tm = pg.evaluate("""async (n) => { await TengelWallet.ready; const s = TengelWallet.snapshot(), base = Date.now() - (n + 10) * 90000, ev = [];
              for (let i = 0; i < n; i++) { const at = new Date(base + i * 90000).toISOString(); ev.push({ id: 'tc-seed-' + i.toString(36), kind: 'mission', bucket: 'free', amount: 100, at, what: 'トレーニングセンターのお世話' });
                if (i % 40 === 39) ev.push({ id: 'spend-x-' + at.slice(0, 10) + '-' + i, kind: 'spend', bucket: '', amount: -3900, at, use: { paid_sub: 0, paid_pack: 0, free: 3900 }, what: ['read'], device: 'x' }); }
              s.events = s.events.concat(ev); await TengelWallet.restore(s);
              const blk = async (quiet, id) => { const t0 = performance.now(), p = TengelWallet.grant(id, 100, 'テスト', quiet); await new Promise(r => setTimeout(r, 0)); const t1 = performance.now(); await p; await new Promise(r => setTimeout(r, 60)); return t1 - t0; };
              const q = [], nm = [];
              for (let i = 0; i < 4; i++) { q.push(await blk(true, 'tc-lagq-' + i)); nm.push(await blk(false, 'tc-lagn-' + i)); }
              const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
              return { q: med(q), nm: med(nm), rows: TengelWallet.events().length, flush: TengelWallet.flush() }; }""", 3000)
            check(tm['rows'] > 3000 and tm['q'] < tm['nm'] * 0.5, f'台帳 {tm["rows"]}行：当たり 1回で 止まる 時間 {tm["q"]:.1f}ms（前の 書き方 {tm["nm"]:.1f}ms）')
        b.close()
finally:
    srv.terminate()
    shutil.rmtree(SRV, ignore_errors=True)
check(not errs, f'画面の エラー なし（{errs[:3]}）')

print()
print('結果：', 'OK' if not fails else f'NG {len(fails)}こ')
for f in fails:
    print('  -', f)
sys.exit(1 if fails else 0)
