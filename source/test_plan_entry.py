# 作戦会議の 入口（判定タブの「レース情報」の カードの 右上の 札）の テスト（第4.160版）
#   まさちゃん 2026/11/12 14:58「作戦会議は、1番左の項目判定のページでも開けるようにして！アイコンは右上に設置して！」
#   ・App Store版（TARGET=app）：判定タブの いちばん 上の カード「レース情報」の 右上に 作戦会議の 札（tc_icon_plan.webp）→ 指で 押すと 判定タブの 上に 作戦会議が 開く
#     （トレーニングセンターは 開かない・開いた まま 表示される・うしろの 判定タブは 動かない・「とじる」で 判定タブに もどる）
#   第4.165版（まさちゃん 2026/11/13 13:55「赤枠の作戦会議のアイコンを青四角のあたりに設置して！黄丸のところに、タップすると壁紙や結果ボードカスタムのところに飛べるアイコン設置して！アイコン二枚目！」）：
#     ・札は カードの 右上の かど（見える 札の 上は カードの 上の ふちより 5px 上・右は カードの 右はしより 11px 外＝画面の 右はしから 5px）
#     → 14:16「何か変だから、2枚目のアイコンにして、作戦会議のすぐ下に設置してみて！あと下にテロップ入れて！壁紙&ボード着せ替え、って！」：
#     ・作戦会議の 札の すぐ 下に 横長の カプセルの ボタン（#kiseBtn・tc_icon_kise2.webp：100×36）＋ その 下に 名前の 札「壁紙&ボード着せ替え」
#       → 押すと 設定タブの「着せ替え」が 上の 帯の すぐ 下に 出る
#       「着せ替え」の カードの 右上の「結果ボードカスタムへ↓」（#kiseJump）→ 押すと「結果ボードカスタム」が 上の 帯の すぐ 下に 出る
#     ・データの チップは ボタンに かからない（1行めは ボタンの 手前で 折り返す：すきまの 部品 .kisesp。2行めも かかる ときは 行 ぜんぶの 右を あける）・
#       データの 行を 作り直しても（アプリが 中身を 入れかえる）すぐ もとどおり
#   ・どの 壁紙でも 札と ボタンは 見出しの 字・データの チップ・壁紙の 上の絵に 重ならない・画面から 出ない
#   ・トレーニングセンターの 中の 作戦会議とは 同じ もの（予約した レースは どちらからも 見える・行ったり 来たり しても こわれない）
#   ・Web版：札は 出ない（tc_launch.js は アプリ だけ）
#   第4.230版（まさちゃん 2026/11/26 22:46「赤四角のアイコンを黄四角の位置に大きさいい感じに調整して入れられない？」→ 23:23「結果待ちの下に作戦会議、ミッションの下に着せ替えボードの
#     アイコン入れて！テンゲルデータは、テンゲルⅢの文字の下に入れて！全体的に大きさなど違和感なく揃えて！」）：作戦会議の 札は 上の 帯（header.top）の 3段目・結果待ちの 下、
#     「壁紙&ボード着せ替え」の ボタンは ミッションの 下（大きさ k＝ min(1, 結果待ち・ミッションの 幅 ÷ 110)：--dk）。帯の ほかの もの（ロゴ・ポイント・説明書・結果待ち・ミッション・
#     データの 札）に 重ならない・データの チップは ずらさない（すきまの 部品 なし）。23:21：5つの タブ どれでも 出す。丸い ボタンは 下の タブの すぐ 上に 横 1列
#   python3 test_plan_entry.py   （ios/tc_assets/ が ない とき（CI）は 絵なしの 札〈字〉で 同じ ことを 確かめる。壁紙の 絵 ios/kisekae_blobs/ が ない ときは 標準の 見た目 だけ）
import datetime as _dt, json, math, os, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
SRV = os.path.join(W, 'srv_tc'); PORT = 8802; APP = f'http://localhost:{PORT}/APP/'; WEB = f'http://localhost:{PORT}/TENGEL/'
SHOT = os.environ.get('SHOT')          # 画面を 写す フォルダ（見る 用）
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'TENGEL')], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, HIST='hist_280.json', DROP=''))
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, HIST='hist_280.json', DROP='', TARGET='app'))
from assets_dir import adir
TCA = adir('tc_assets'); HAVE = os.path.isdir(TCA) and len(os.listdir(TCA)) > 100
BL = os.environ.get('KISEKAE_ASSETS') or os.path.join(W, 'ios', 'kisekae_blobs'); WALL = os.path.isdir(BL) and len(os.listdir(BL)) > 50
pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read()
assert "window.__NATIVE = location.protocol === 'tengel:';" in html
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
if HAVE:
    for f in os.listdir(TCA): shutil.copy(os.path.join(TCA, f), os.path.join(SRV, 'APP', f))
else: print('※ トレーニングセンターの 絵と 音（ios/tc_assets）が ないので、絵なしの 札（字）で 確かめる')
if WALL:
    for f in os.listdir(BL): shutil.copy(os.path.join(BL, f), os.path.join(SRV, 'APP', 'ks_' + f))
else: print('※ 壁紙の 絵（ios/kisekae_blobs）が ないので、標準の 見た目 だけ')
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


FAKE = open(os.path.join(W, 'test_tc.py'), encoding='utf8').read().split('FAKE = """')[1].split('"""')[0]      # アプリの 窓口の にせもの（test_tc.py と 同じ）
PW, PH, INK = 118, 47, (16 / 500, 30 / 200, 483 / 500, 170 / 200)      # 絵の 大きさ・絵の 中の 札の 場所（tc/tc_launch.js と 同じ）
PLAN_PK = (1 - 2 * 4 / 163) * 36 / ((INK[3] - INK[1]) * PH)      # 第4.244版：上の 帯の 中の 作戦会議の 絵の 大きさ ＝ --dk × これ（tc/tc_launch.js の PLAN_PK）
UP, OVER, EDGE, CLEAR = 5, 11, 5, 6                                    # 札：上へ はみ出す 長さ・右へ はみ出す 長さ・画面の 右はしから あける 長さ・すぐ 上の ものから あける 長さ（tc/tc_launch.js と 同じ）
KBOX, KW, KH, KUNDER, KLAP, KGAP = 110, 100, 36, 3, 3, 4               # 「壁紙&ボード着せ替え」の ボタン：幅（作戦会議の 見える 札と 同じ）・カプセルの 幅と 高さ・札の 下から あける 長さ・名前の 札が 重なる 長さ・チップから あける 長さ
KNAME = '壁紙&ボード着せ替え'; KLABEL = KNAME + '（押すと設定の着せ替え・結果ボードカスタムを開くよ）'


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


def shot(pg, name):
    if SHOT: os.makedirs(SHOT, exist_ok=True); pg.screenshot(path=os.path.join(SHOT, name + '.png'))


# 札・「壁紙&ボード着せ替え」の ボタン・上の 帯（header.top）と その 中の もの・データの チップの 場所
#   第4.230版：札と ボタンは 上の 帯の 中（position:absolute・帯と いっしょに 上に くっつく）・大きさ --dk 倍。ページを いちばん 上に して 測る
GEO = """() => { const b = document.getElementById('planBtn'); if (!b) return null; const card = document.querySelector('#v-judge .card.planc') || document.querySelector('#v-judge .card'), h = card.querySelector('h2'), k = document.getElementById('kiseBtn'), sj = document.getElementById('slotJudge');
  window.scrollTo(0, 0); const hd = document.querySelector('header.top'), hr = hd.getBoundingClientRect(), ti = hd.querySelector('.top-in'), tr = ti.getBoundingClientRect(), tcs = getComputedStyle(ti), brand = ti.querySelector('.brand');
  const R = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
  const g = document.createRange(); g.selectNodeContents(h); const t = g.getBoundingClientRect();
  const im = b.querySelector('img'), tx = b.querySelector('.plt'), r = b.getBoundingClientRect();
  const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  const kim = k ? k.querySelector('img') : null, kft = k ? k.querySelector('.kft') : null, kl = k ? k.querySelector('.kisel') : null, kc = kim || kft;
  const at = e => { if (!e) return false; const q = e.getBoundingClientRect(), t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return !!t && (t === k || k.contains(t)); };
  return { btn: R(b), card: R(card), h2: [t.left, t.top, t.right, t.bottom], img: im ? [im.naturalWidth, im.naturalHeight] : null, txt: tx ? [tx.textContent].concat(R(tx)) : null,
    hdr: hr.bottom, hdr2: R(hd), hit: hit === b || (hit && b.contains(hit)), par: b.parentNode === hd && getComputedStyle(b).position === 'absolute' && b.classList.contains('dk'),
    sc: parseFloat(b.style.getPropertyValue('--dk')), pk: parseFloat(b.style.getPropertyValue('--pk')) || null, ksc: k ? parseFloat(k.style.getPropertyValue('--dk')) : null,
    ti: [tr.left + parseFloat(tcs.paddingLeft), tr.top + parseFloat(tcs.paddingTop), tr.right - parseFloat(tcs.paddingRight), tr.bottom - parseFloat(tcs.paddingBottom)], brand: R(brand),
    kids: [...ti.children].filter(e => e !== brand && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().height > 0).map(e => [e.id || e.className, R(e)]),
    label: b.getAttribute('aria-label'), dis: b.disabled, vw: document.documentElement.clientWidth,
    chips: sj ? Array.from(sj.querySelectorAll('.slotchip')).map(R).filter(x => x[3] > x[1]) : [], pad: sj ? sj.style.paddingRight : '', spn: sj ? sj.querySelectorAll('.kisesp').length : 0,
    kise: k ? R(k) : null, kcap: kc ? R(kc) : null, klab: kl ? R(kl) : null, kname: kl ? kl.textContent : null, khit: at(kc) && at(kl), kimg: kim ? [kim.naturalWidth, kim.naturalHeight] : null, kft: !!kft,
    klabel: k ? k.getAttribute('aria-label') : null, kpar: !!k && k.parentNode === hd && getComputedStyle(k).position === 'absolute' && k.classList.contains('dk'),
    kfont: kl ? [getComputedStyle(kl).fontFamily.split(',')[0].trim().replace(/"/g, ''), getComputedStyle(kl).fontWeight, getComputedStyle(kl).backgroundColor, getComputedStyle(kl).color] : null,
    night: (() => { const h = getComputedStyle(document.querySelector('header.top')); return [h.backgroundColor, h.color]; })(),
    rs: (() => { const e = document.getElementById('rsBtn'); return e && !e.hidden && e.getBoundingClientRect().width ? R(e) : null; })(),
    rsk: (() => { const e = document.getElementById('rsBtn'); return e ? parseFloat(e.style.getPropertyValue('--dk')) || null : null; })(),
    rvw: (() => { const e = document.getElementById('rvBtn'); return e && !e.hidden ? e.getBoundingClientRect().width : 0; })() }; }"""


RS_GAP = 3      # 第4.285版：購入を復元（#rsBtn）と 着せ替えの あいだ（tc/tc_launch.js と 同じ）


def rsw(s):     # 購入を復元の 札の 幅（tc/tc_launch.js の rsW と 同じ式）
    return 3 * max(7.5, 9.5 * s) + 8 * s + 2


def fit_k(q):   # 第4.285版：3段目の 大きさ（購入を復元が ミッションの 下の 右はしに 入る いちばん 大きい 大きさ）と 着せ替えの 見える 左 L。入らない ときは (k, None)
    kd = dict(q['kids']); rv, ms = kd.get('rsvBtn'), kd.get('msBtn')
    kw = int(min(1, (rv[2] - rv[0]) / 110, (ms[2] - ms[0]) / 110) * 100) / 100
    if not q.get('rs') or not q.get('klab'): return kw, None
    k = q['sc']; l = q['klab']; em = ((l[2] - l[0]) - 12 * k - 2) / max(7.5, 9.5 * k); cx = (rv[0] + rv[2]) / 2; s = kw
    emv = (q['rvw'] - 14 * k - 2) / max(7.5, 9.5 * k) if q.get('rvw') else 0      # その 下の テロップ（やりたいレースを予約！）
    while s >= 0.6 - 1e-9:
        ink_r = cx + max((INK[2] - INK[0]) * PW * s * PLAN_PK, emv * max(7.5, 9.5 * s) + 14 * s + 2 if emv else 0) / 2
        kwid = max(100 * s, em * max(7.5, 9.5 * s) + 12 * s + 2)
        L = min(ms[0], ms[2] - kwid - RS_GAP - rsw(s))
        if L >= ink_r + 4 - 0.01: return s, L
        s = round(s * 100 - 1) / 100
    return kw, None


def plate(q):          # 見える 札（左・上・右・下）：絵の 中の 札の 場所 × 大きさ（--dk・第4.244版から 上の 帯の 中は --pk）
    l, t, k = q['btn'][0], q['btn'][1], q.get('pk') or q['sc']
    return [l + PW * k * INK[0], t + PH * k * INK[1], l + PW * k * INK[2], t + PH * k * INK[3]]


def olap(a, r, mx, my):   # a と r が 重なる（よこ mx・たて my の すきまを 入れて）
    return r[2] > a[0] - mx and r[0] < a[2] + mx and r[3] > a[1] - my and r[1] < a[3] + my


def geo_ok(q):         # 札は 上の 帯の 3段目・結果待ちの 下（まん中を そろえる・大きさ k＝ min(1, 結果待ちの 幅 ÷ 110, ミッションの 幅 ÷ 110)）・帯の ほかの もの から よこ 4px・たて 2px 以上 はなれる・帯の 中・押せる
    if not q: return False, 'ボタンがない'
    k = q['sc']; kd = dict(q['kids']); rv, ms = kd.get('rsvBtn'), kd.get('msBtn')
    if not (k == k and 0.6 <= k <= 1) or not rv or not ms: return False, f'大きさ {k}・結果待ち {rv}・ミッション {ms}'
    p = plate(q); w = [round(q['btn'][2] - q['btn'][0], 1), round(q['btn'][3] - q['btn'][1], 1)]
    hits = [n for n, r in q['kids'] if olap(p, r, 4, 2)]
    kw = fit_k(q)[0]      # 第4.285版：購入を復元が 入る 大きさ（前は min(1, 結果待ち・ミッションの 幅 ÷ 110)）
    d = dict(k=k, want=kw, size=w, mid=round((p[0] + p[2]) / 2 - (rv[0] + rv[2]) / 2, 1), under=round(p[1] - rv[3], 1), hdr=round(q['hdr'] - p[3], 1), hits=hits,
             room=round(min((r[0] for n, r in q['kids'] if r[3] > p[1] and r[1] < p[3] and r[0] > p[0]), default=q['ti'][2]) - p[2], 1))
    pk = q.get('pk') or k; d['pk'] = pk      # 第4.244版：上の 帯の 中の 作戦会議の 絵は k × 1.04（見える 札の 高さ＝見える カプセルの 高さ）
    ok = (abs(k - kw) <= 0.011 and abs(pk - k * PLAN_PK) <= 0.002 and abs(w[0] - PW * pk) <= 1 and abs(w[1] - PH * pk) <= 1 and abs(d['mid']) <= 1 and d['under'] >= 4 and d['hdr'] >= 2 and not hits and d['room'] >= 4
          and q['hit'] and q['par'] and not q['dis'])
    return ok, d


def kise_ok(q):        # 「壁紙&ボード着せ替え」の ボタン：上の 帯の 3段目・ミッションの 下（8px・まん中を そろえる）・カプセルの まん中の 高さ＝作戦会議の 見える 札の まん中・カプセル 100×36 × k・その 下に 名前の 札・帯の ほかの ものに 重ならない・帯の 中・押せる・データの チップは ずらさない
    if not q or not q.get('kise') or not q.get('kcap') or not q.get('klab') or not (q.get('sc') and q['sc'] == q['sc']): return False, 'ボタンがない'
    k = q['sc']; p = plate(q); c = q['kcap']; l = q['klab']; kk = q['kise']
    box = [min(kk[0], c[0], l[0]), min(kk[1], c[1]), max(kk[2], c[2], l[2]), max(kk[3], c[3], l[3])]            # ボタン ぜんぶ（カプセル ＋ 名前の 札）
    hits = [n for n, r in q['kids'] if olap(box, r, 4, 2)] + (['ロゴ'] if olap(box, q['brand'], 0, 0) else [])
    ms = dict(q['kids']).get('msBtn') or [0, 0, 0, 0]
    d = dict(k=k, cap=[round(c[2] - c[0], 1), round(c[3] - c[1], 1)], under=round(c[1] - ms[3], 1), mid=round((kk[0] + kk[2]) / 2 - (ms[0] + ms[2]) / 2, 1), cy=round((c[1] + c[3]) / 2 - (p[1] + p[3]) / 2, 1), lap=round(c[3] - l[1], 1),
             lmid=round((l[0] + l[2]) / 2 - (c[0] + c[2]) / 2, 1), lw=round(l[2] - l[0], 1), lh=round(l[3] - l[1], 1), hdr=round(q['hdr'] - box[3], 1), left=round(box[0] - q['ti'][0], 1),
             hits=hits, pad=q['pad'], sp=q['spn'], rows=len({round(r[1]) for r in q['chips']}))
    # 第4.285版：購入を復元が 右はし（ミッションの 右はし）に 入る ときは 着せ替えは 左よせ（見える 左＝fit_k の L）。入らない ときは 前の とおり まん中・購入を復元は 名前の 札の 下
    rs = q.get('rs'); fk, L = fit_k(q); kl, kr = min(c[0], l[0]), max(c[2], l[2]); d['rs'] = [round(v, 1) for v in rs] if rs else None; d['L'] = L and round(L, 1)
    if rs and L is not None: hz = abs(rs[2] - ms[2]) <= 1 and kr <= rs[0] - 2 and abs(kl - L) <= 1.5 and abs((rs[1] + rs[3]) / 2 - (c[1] + c[3]) / 2) <= 1.5 and q['rsk'] == k
    else: hz = abs(d['mid']) <= 1 and (not rs or (rs[1] >= l[3] and abs(rs[2] - ms[2]) <= 1))
    ok = (q['ksc'] == k and abs(d['cap'][0] - KW * k) <= 0.6 and abs(d['cap'][1] - KH * k) <= 0.6 and abs(d['under'] - 8) <= 1 and hz and abs(d['cy']) <= 1 and abs(d['lap'] - KLAP * k) <= 1 and abs(d['lmid']) <= 1
          and 10 <= d['lh'] <= 20 and d['hdr'] >= 0 and d['left'] >= -0.6 and not hits and q['kname'] == KNAME and q['khit'] and q['kpar'] and q['klabel'] == KLABEL and abs((kk[2] - kk[0]) - KBOX * k) <= 0.6
          and d['pad'] == '' and d['sp'] == 0)
    return ok, d

def swipe(cdp, pg, x, y0, y1):          # 指で なぞる（下から 上へ＝ページを 送る 向き）
    cdp.send('Input.dispatchTouchEvent', dict(type='touchStart', touchPoints=[dict(x=x, y=y0)]))
    for i in range(1, 11): cdp.send('Input.dispatchTouchEvent', dict(type='touchMove', touchPoints=[dict(x=x, y=y0 + (y1 - y0) * i / 10)])); pg.wait_for_timeout(16)
    cdp.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[])); pg.wait_for_timeout(450)


def tap_btn(pg, sel='#planBtn'):
    r = pg.evaluate("(s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }", sel)
    pg.touchscreen.tap(*r)


# 設定タブの 欄が 上の 帯の すぐ 下に 出て いるか（欄の 上の はし − 上の 帯の 下の はし）
SEC = """(id) => { const s = document.getElementById(id), hd = document.querySelector('header').getBoundingClientRect(), j = document.getElementById('kiseJump'), c = document.getElementById('setKisekae');
  const R = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }; let h2 = null;
  if (c) { const g = document.createRange(); g.selectNodeContents(c.querySelector('h2')); const t = g.getBoundingClientRect(); h2 = [t.left, t.top, t.right, t.bottom]; }
  const jr = j ? j.getBoundingClientRect() : null, jh = jr ? document.elementFromPoint(jr.left + jr.width / 2, jr.top + jr.height / 2) : null;
  return { tab: document.querySelector('.tabbar button[aria-selected="true"]').dataset.tab, gap: s ? s.getBoundingClientRect().top - hd.bottom : null, sy: window.scrollY,
    jump: j ? R(j) : null, jtxt: j ? j.textContent : null, jhit: !!j && jh === j, jpar: !!j && j.parentNode === c, card: c ? R(c) : null, h2: h2, next: c && c.nextElementSibling ? c.nextElementSibling.id : null,
    head: s ? s.querySelector('h2').textContent : null }; }"""


try:
    print('■ 中身')
    app = open(os.path.join(SRV, 'APP', 'index.html'), encoding='utf8').read(); web = open(os.path.join(SRV, 'TENGEL', 'index.html'), encoding='utf8').read()
    tb = open(os.path.join(SRV, 'APP', 'tc_bundle.js'), encoding='utf8').read()
    check("'planBtn'" in app and 'TCPlanOpen' in app and "'planHost'" in app and 'tc_icon_plan.webp' in app, 'App Store版：判定タブの 作戦会議の 札と 入れ物（planBtn・planHost・TCPlanOpen）が 入っている')
    check("'kiseBtn'" in app and "'kiseJump'" in app and 'tc_icon_kise2.webp' in app and "'tc_icon_kise.webp'" not in app and 'KiseGo' in app and KNAME in app,
          'App Store版：「壁紙&ボード着せ替え」の ボタンと「結果ボードカスタムへ↓」の 札（kiseBtn・kiseJump・tc_icon_kise2.webp）が 入っている')
    check('planBtn' not in web and 'TCPlanOpen' not in web and 'planHost' not in web and 'tc_bundle' not in web and 'kiseBtn' not in web and 'kiseJump' not in web and 'KiseGo' not in web and 'kisesp' not in web and KNAME not in web,
          'Web版：札も「壁紙&ボード着せ替え」の ボタンも 入っていない（かわらない）')
    if HAVE:
        from PIL import Image as _Im
        _k = _Im.open(os.path.join(TCA, 'tc_icon_kise2.webp')); _a = _k.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
        check(_k.size[0] == 440 and abs((_a[2] - _a[0]) / (_a[3] - _a[1]) - 2047 / 736) < 0.03 and abs(KW / KH - 2047 / 736) < 0.03 and not os.path.exists(os.path.join(TCA, 'tc_icon_kise.webp')),
              f'ボタンの 絵（tc_icon_kise2.webp：{_k.size}）の カプセルは よこ÷たて {(_a[2] - _a[0]) / (_a[3] - _a[1]):.3f}（画面では {KW}×{KH}）・はじめの 丸い 絵（tc_icon_kise.webp）は アプリに 入れない')
    check('window.TCPlan = TCPlan' in tb and 'planBtn' not in tb, '作戦会議の 本体は 押したときに 読む 束（tc_bundle.js）の 中')
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True, is_mobile=True)
        ctx.add_init_script(FAKE)
        pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        reqs = []; pg.on('request', lambda r: reqs.append(r.url.split('/')[-1]))
        pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(600)
        pg.evaluate("() => { const t = document.getElementById('toast'); if (t) t.hidden = true; }")
        cdp = ctx.new_cdp_session(pg)
        print('■ 判定タブ：上の帯の 3段目に 作戦会議の 札（結果待ちの 下）と「壁紙&ボード着せ替え」の ボタン（ミッションの 下）（第4.230版）')
        q = pg.evaluate(GEO); ok, d = geo_ok(q)
        check(ok and q['label'] == '作戦会議（押すと開くよ）',
              f'上の帯の 3段目・結果待ちの 下に 作戦会議の 札（大きさ {d["k"]} 倍＝{d["want"]}：絵 {d["size"]}）：結果待ちと まん中の ずれ {d["mid"]}・結果待ちの 下から {d["under"]}・右の もの（着せ替え）まで {d["room"]}・'
              f'帯の 下の はしまで {d["hdr"]}・ほかの ものに 重ならない（{d["hits"]}）・押せる')
        kok, kd = kise_ok(q)
        check(kok, f'ミッションの 下に「壁紙&ボード着せ替え」の ボタン：カプセル {kd["cap"]}（{kd["k"]} 倍）・ミッションの 下から {kd["under"]}・まん中の ずれ {kd["mid"]}・作戦会議の 札と 高さの まん中の ずれ {kd["cy"]}・'
                   f'帯の 下の はしまで {kd["hdr"]}・ほかの ものに 重ならない（{kd["hits"]}）・押せる（カプセルも 名前の 札も）')
        check(kok and q['kname'] == KNAME and q['kfont'][0] == 'BIZ UDPGothic' and q['kfont'][1] == '700' and [q['kfont'][2], q['kfont'][3]] == q['night'],
              f'カプセルの 下に 名前の 札「{q["kname"]}」（幅 {kd["lw"]}・高さ {kd["lh"]}・カプセルに {kd["lap"]} 重ねる・まん中の ずれ {kd["lmid"]}）：字は 本文の 字（{q["kfont"][0]}）・太さ {q["kfont"][1]}・色は 上の 帯と 同じ')
        check(kok and kd['pad'] == '' and kd['sp'] == 0 and kd['rows'] >= 1,
              f'データの チップは ずらさない（すきまの 部品 {kd["sp"]}こ・行の 右の あき「{kd["pad"]}」・{kd["rows"]}行：カードの 幅 いっぱいで 折り返す）')
        if HAVE: check(q['kimg'] == [440, 163] and not q['kft'], f'ボタンの 絵は まさちゃんの カプセルの アイコン（tc_icon_kise2.webp：{q["kimg"]}）')
        else: check(q['kimg'] is None and q['kft'] and q['kname'] == KNAME, f'絵が ないとき：色の カプセル ＋ 名前の 札「{q["kname"]}」')
        check(pg.evaluate("() => typeof window.TCApp === 'undefined' && typeof window.TCPlan === 'undefined' && !document.getElementById('tcOv') && !document.getElementById('planHost')")
              and 'tc_bundle.js' not in reqs, '押す 前：トレーニングセンターの 束は まだ 読んでいない（判定タブを 開く だけでは 重く ならない）')
        shot(pg, 'plan_btn')
        # ほかの タブでは 出ない
        vis = {}; where = {}
        for tab in ('win5', 'rec', 'stats', 'set', 'judge'):
            pg.locator(f'.tabbar button[data-tab="{tab}"]').click(); pg.wait_for_timeout(350)
            vis[tab] = pg.evaluate("() => ['planBtn', 'kiseBtn'].map(i => { const r = document.getElementById(i).getBoundingClientRect(); return r.width > 0 && r.height > 0; })")
            where[tab] = pg.evaluate("() => { window.scrollTo(0, 0); return ['planBtn', 'kiseBtn'].map(i => { const r = document.getElementById(i).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(v => Math.round(v * 10) / 10); }); }")
        check(all(v == [True, True] for v in vis.values()) and len({str(w) for w in where.values()}) == 1,
              f'第4.230版（まさちゃん 11/26 23:21「判定のところ以外、単勝5連勝、記録、実測・回収、設定のところでも表示されるようにして！」）：札と「壁紙&ボード着せ替え」の ボタンは 5つの タブ どれでも 出る・同じ 場所（{vis}）')
        print('■ 第4.168版：画面を 上下に 動かしても ボタン（作戦会議・壁紙&ボード着せ替え〈第4.230版：上の帯の 中〉・トレーニングセンター・推し馬・カードバトル・思い出フィギュア〈下の 横 1列〉）は 同じ 所')
        POS5 = "() => ['planBtn', 'kiseBtn', 'cbFab', 'oshiFab', 'tcFab', 'figFab'].map(i => { const e = document.getElementById(i); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(v => Math.round(v * 10) / 10); })"
        HIT5 = "() => ['planBtn', 'kiseBtn', 'cbFab', 'oshiFab', 'tcFab', 'figFab'].map(i => { const e = document.getElementById(i); if (!e) return null; const q = e.querySelector('img, .plt, .kft, .fabi') || e, r = q.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && (t === e || e.contains(t)); })"
        pg.evaluate("() => window.scrollTo(0, 0)"); pg.wait_for_timeout(400); p0 = pg.evaluate(POS5); h0 = pg.evaluate(HIT5)
        maxY = pg.evaluate("() => document.documentElement.scrollHeight - window.innerHeight"); seen = []
        for y in (40, 180, maxY // 2, maxY):
            pg.evaluate("(y) => window.scrollTo(0, y)", y); pg.wait_for_timeout(350); seen.append((pg.evaluate("() => Math.round(window.scrollY)"), pg.evaluate(POS5), pg.evaluate(HIT5)))
        shot(pg, 'dock_scrolled')
        pg.evaluate("() => window.scrollTo(0, 0)"); pg.wait_for_timeout(350); swipe(cdp, pg, 120, 620, 260); pf = (pg.evaluate("() => Math.round(window.scrollY)"), pg.evaluate(POS5))      # 指で なぞって 送る
        lay = pg.evaluate("""() => { const z = e => e ? +getComputedStyle(e).zIndex : null, f = e => e ? getComputedStyle(e).position : null, I = i => document.getElementById(i), hd = document.querySelector('header.top').getBoundingClientRect(), tb = document.querySelector('.tabbar').getBoundingClientRect();
          return { pos: [f(I('planBtn')), f(I('kiseBtn')), f(I('fabCol'))], z: [z(I('planBtn')), z(I('kiseBtn')), z(I('fabCol')), z(document.querySelector('header.top')), z(document.querySelector('.tabbar'))], body: [I('planBtn').parentNode === document.querySelector('header.top'), I('kiseBtn').parentNode === document.querySelector('header.top')],
            hd: hd.bottom, tb: tb.top }; }""")
        pg.evaluate("() => window.scrollTo(0, 0)"); pg.wait_for_timeout(350); p1 = pg.evaluate(POS5)
        need = [p0[0], p0[1], p0[2], p0[4]]      # 作戦会議・壁紙&ボード着せ替え・カードバトル・トレーニングセンター は いつも ある（推し馬・思い出フィギュアは 絵が ある とき）
        check(maxY > 200 and all(q is not None for q in need) and all(sc[1] == p0 for sc in seen) and seen[-1][0] >= maxY - 2 and seen[1][0] == 180 and pf[0] > 100 and pf[1] == p0 and p1 == p0,
              f'ページを 40・180・{maxY // 2}・{maxY}（いちばん 下）まで 送っても、指でなぞって 送っても（{pf[0]}）、6つとも 画面の 同じ 所（1つも 動かない）{[q and q[:2] for q in p0]}')
        check(all(v for v in h0 if v is not None) and all(all(v for v in sc[2] if v is not None) for sc in seen) and lay['pos'] == ['absolute', 'absolute', 'fixed'] and lay['body'] == [True, True]
              and lay['z'][0] == 2 and lay['z'][1] == 2 and lay['z'][2] == 29 and lay['z'][4] > 29 and all(q[1] + q[3] <= lay['hd'] + 0.5 for q in p0[:2]) and all(q is None or (q[1] > lay['hd'] + 300 and q[1] + q[3] <= lay['tb'] + 0.5) for q in p0[2:]),
              f'どこまで 送っても 6つとも 押せる（上に 何も かぶらない）・作戦会議と 着せ替えは 上の帯の 中（帯と いっしょに 上に くっつく）・丸い ボタンは 画面に 止める（position:fixed）・下の タブ（{lay["z"][4]}）より下')
        if WALL:
            print('■ どの壁紙でも')
            ids = pg.evaluate("() => TengelKisekae.list().map(t => t.id || t)"); bad = []; worst = dict(logo=99, room=99, hdr=99, khdr=99, kmin=9, kmax=0, lw=0); fonts = set()
            for tid in ids:
                pg.evaluate("(id) => TengelKisekae.apply(id, false)", tid)
                try: pg.wait_for_function("(id) => TengelKisekae.current() === id && TengelKisekae.loaded()", arg=tid, timeout=8000)
                except Exception: bad.append((tid, '読めない')); continue
                pg.wait_for_timeout(1400)          # 壁紙を かえた あとの 置き直し（すぐ・0.3秒・1.2秒）が おわる まで
                qq = pg.evaluate(GEO); ok, d = geo_ok(qq); kok, kd = kise_ok(qq)
                if not ok: bad.append((tid, d))
                elif not kok or [qq['kfont'][2], qq['kfont'][3]] != qq['night']: bad.append((tid, kd))
                else:
                    worst = dict(logo=min(worst['logo'], d['under']), room=min(worst['room'], d['room']), hdr=min(worst['hdr'], d['hdr']), khdr=min(worst['khdr'], kd['hdr']),
                                 kmin=min(worst['kmin'], d['k']), kmax=max(worst['kmax'], d['k']), lw=max(worst['lw'], kd['lw']))
                    fonts.add(qq['kfont'][0])
            check(not bad and len(ids) >= 25, f'{len(ids)}この 壁紙 ぜんぶで 札は 上の帯の 3段目・結果待ちの 下（大きさ {worst["kmin"]}〜{worst["kmax"]} 倍・いちばん せまい 所：結果待ちから {worst["logo"]}・右の もの まで {worst["room"]}・帯の 下まで {worst["hdr"]}）{bad[:4]}')
            check(not bad and len(fonts) >= 8, f'{len(ids)}この 壁紙 ぜんぶで「壁紙&ボード着せ替え」の ボタンは ミッションの 下・帯の ほかの ものに 重ならない（帯の 下まで いちばん せまい {worst["khdr"]}）・'
                  f'名前の 札の 幅 いちばん 広い {worst["lw"]}・字は その 壁紙の 本文の 字（{len(fonts)}種）・色は 上の 帯と 同じ')
            # 第4.176版：右下の 丸い ボタンが 4つに なった（カードバトル）。本物の iPhone では アプリの 画面は「iPhone の 高さ − 上の 時計の 帯」で、下は ホームバーの ぶん あける
            #   （Swift：TengelWebView は 上の 安全な 所から・下は 画面の はし まで／--bottom-inset）。上の テストの 大きさ（390×844・下 0）より たてが せまい ので、その 大きさでも 測る：
            #   まさちゃん 11/16 00:34「丸のアイコン組を少し小さくして！ピッタリ収まるようにできない？」・01:15「この青四角下の空間気になる。大きさ調整して空間があかないようにして！」
            #   ＝ たてに 4つの まま、「壁紙&ボード着せ替え」の すぐ 下 〜 下の タブの すぐ 上 を ぴったり うめる 大きさ（壁紙ごとに 着せ替えの ボタンの 場所が ちがう ので、丸の 大きさも 少し かわる）。
            #   iPhone SE（たてに 入らない）だけ 2列 × 2段（判定の 帯の 上）。どの 壁紙でも、ボタンの 列は「壁紙&ボード着せ替え」の 下に ある（重ならない）・着せ替えの ボタンは どこを 押しても 届く・丸い ボタンは 4つとも 押せる
            print('■ 本物の iPhoneの画面の 大きさで（第4.230版：下の 丸い ボタン 横 1列 と上の帯の 中の 作戦会議・着せ替え）')
            GRIDQ = """() => { const R = e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
              const k = document.getElementById('kiseBtn'), c = k.getBoundingClientRect(), who = e => e ? (e.id || (e.closest('[id]') || {}).id || '') : '';
              const pts = [[.5, .3], [.5, .85], [.15, .5], [.85, .5], [.85, .9], [.15, .9]].map(p => who(document.elementFromPoint(c.left + c.width * p[0], c.top + c.height * p[1])));
              const fabs = [...document.querySelectorAll('#fabCol > button')].sort((a, b) => getComputedStyle(a).order - getComputedStyle(b).order);
              const hitf = fabs.map(f => { const q = f.querySelector('.fabi').getBoundingClientRect(), e = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return !!e && !!e.closest('#' + f.id); });
              return { kise: R(k), plan: R(document.getElementById('planBtn')), col: R(document.getElementById('fabCol')), ids: fabs.map(f => f.id), rc: fabs.map(R), hitf, pts, tab: R(document.querySelector('.tabbar'))[1], iw: Math.round(fabs[0].querySelector('.fabi').getBoundingClientRect().width),
                dk: ['planBtn', 'kiseBtn'].map(i => document.getElementById(i).classList.contains('dk')), hb: R(document.querySelector('header.top'))[3], cw: document.documentElement.clientWidth,
                iws: fabs.map(f => Math.round(f.querySelector('.fabi').getBoundingClientRect().width)), g2: document.getElementById('fabCol').classList.contains('g2') }; }"""
            for dname, vw, vh, sab, two in (('iPhone SE', 375, 647, 0, False), ('iPhone 12/13 mini', 375, 762, 34, False), ('iPhone 12〜14', 390, 797, 34, False)):
                cx = b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo'); cx.add_init_script(FAKE)
                px = cx.new_page(); px.goto(APP); px.wait_for_timeout(1500); gate(px); px.wait_for_timeout(800)
                px.evaluate("(s) => document.documentElement.style.setProperty('--bottom-inset', s + 'px')", sab); px.wait_for_timeout(500)
                ng = []; tight = None; loose = None; q0 = None; ds = {}
                for tid in ids:
                    px.evaluate("(id) => TengelKisekae.apply(id, false)", tid)
                    try: px.wait_for_function("(id) => TengelKisekae.current() === id && TengelKisekae.loaded()", arg=tid, timeout=8000)
                    except Exception: ng.append((tid, '読めない')); continue
                    px.wait_for_timeout(700); px.wait_for_function("() => !TengelFab.busy()", timeout=8000); px.wait_for_timeout(500)      # 壁紙を かえた あとの 置き直し・丸の 大きさの 決め直し（1.5秒 あと）が おわる まで
                    q = px.evaluate(GRIDQ); gap = q['col'][1] - q['kise'][3]; low = q['tab'] - q['col'][3]; rc = q['rc']; q0 = q0 or q; d0 = q['iws'][0] if q['iws'] else 0; ds[tid] = d0
                    lap = any(x[0] < y[2] - 1 and y[0] < x[2] - 1 and x[1] < y[3] - 1 and y[1] < x[3] - 1 for i, x in enumerate(rc) for y in rc[i + 1:])
                    fdw = max(44, min(80, int((min(q['cw'], 480) - 8) / 4 * 0.8)))      # 第4.230版：丸の 大きさは 画面の 幅 だけで 決まる（tc/tc_launch.js の fabFit）
                    fit = 3 <= low <= 5 and all(abs(r[1] - rc[0][1]) <= 1 for r in rc) and all(abs(rc[i][2] - rc[i + 1][0]) <= 1 for i in range(len(rc) - 1))      # 横 1列：下の タブの すぐ 上・上が そろう・となり あう
                    if not (gap >= 200 and all(w == 'kiseBtn' for w in q['pts']) and all(q['hitf']) and not lap and q['col'][0] >= 0 and q['col'][2] <= vw and q['col'][3] <= q['tab'] - 3 and q['dk'] == [True, True] and q['kise'][3] <= q['hb'] + 0.5
                            and (not HAVE or (q['iws'] == [fdw] * 4 and not q['g2'] and fit))): ng.append((tid, gap, low, q['pts'], q['hitf'], q['iws'], q['g2'], q['dk']))
                    if tight is None or gap < tight[1]: tight = (tid, gap)
                    if loose is None or gap > loose[1]: loose = (tid, gap)
                r0 = q0['rc'] if q0 else []
                under = lambda a, c: a[3] <= c[1] + 1 and abs((a[0] + a[2]) - (c[0] + c[2])) <= 4
                if not HAVE: lay_ok = len(r0) >= 2
                else: lay_ok = len(r0) == 4 and q0['ids'] == ['tcFab', 'oshiFab', 'cbFab', 'figFab'] and all(r0[i][2] <= r0[i + 1][0] + 1 for i in range(3))      # 第4.230版：左から 順に
                dmin, dmax = (min(ds.values()), max(ds.values())) if ds else (0, 0)
                check(not ng and tight is not None and lay_ok, f'{dname}（アプリの 画面 {vw}×{vh}・下の あき {sab}）：{len(ids)}この 壁紙 ぜんぶで 下のボタン（丸 {dmin}〜{dmax}px・'
                      + '横 1列：左から トレーニングセンター → 推し馬 → カードバトル → 思い出フィギュア。下の タブの すぐ上' +
                      f'）は 上の帯の 中の「壁紙&ボード着せ替え」から はなれている（すきま：いちばん せまい {tight}・いちばん 広い {loose}）・着せ替えの ボタンは どこを 押しても 届く・4つとも 押せる {ng[:3]}')
                cx.close()
            pg.evaluate("(id) => TengelKisekae.apply(id, false)", 'default'); pg.wait_for_timeout(1500)
            # 第4.176版（まさちゃん 2026/11/16 01:26「いつもの(デフォルト)壁紙これにして！ バージョン2.1完全自動分析エンジンの文字だけ消して！」）：いつもの にも 上の絵（まさちゃんの TENGER の 絵・動かない 1まい）
            sys.path.insert(0, os.path.join(W, 'kisekae')); import build_kisekae as _bk, default_wall as _dw
            dfw = pg.evaluate("""() => { const b = document.getElementById('ksBnr'), im = b && b.querySelector('img.ksdf'), r = b ? b.getBoundingClientRect() : null, th = document.querySelector('#setKisekae .kst[data-ks=default] .ksth'), d = TengelKisekae.list().find(t => t.id === 'default');
              return { hidden: !b || b.hidden, src: im ? im.getAttribute('src') : null, nat: im ? [im.naturalWidth, im.naturalHeight] : null, box: r ? [Math.round(r.width), Math.round(r.height)] : null, anim: b ? b.getAnimations({ subtree: true }).length : -1,
                thumb: d && d.thumb, bnr: d && d.bnr, ks: document.documentElement.dataset.ks || null, fx: TengelKisekae.fx() }; }""")
            check(dfw['hidden'] is False and dfw['src'] == f'ks_{_bk.DEFAULT_WALL}.webp' and dfw['nat'] == [1170, 480] and dfw['box'] == [390, 160] and dfw['anim'] == 0 and dfw['thumb'] == dfw['bnr'] == dfw['src'] and dfw['ks'] is None and dfw['fx'] is None,
                  f'いつもの の上の絵：まさちゃんの TENGER の 絵（{dfw["src"]}・1170×480を390×160 で・動かない）・選ぶ 画面の 小さな絵も 同じ 絵・色と PUSHは 前のまま（data-ks なし）')
            check((not os.path.isfile(_dw.SRC) or _dw.blob_id() == _bk.DEFAULT_WALL) and os.path.isfile(os.path.join(BL, _bk.DEFAULT_WALL + '.webp')), f'その 絵は もとの 絵（ios/wall_src/default_tenger.jpg）から 今の 決めごとで 作った もの（kisekae/default_wall.py：小さい字 だけ 消す・上下を 切る）')
        q0 = pg.evaluate(GEO)
        check(geo_ok(q0)[0] and kise_ok(q0)[0] and q0['kfont'][0] == 'BIZ UDPGothic', 'いつもの 壁紙に もどすと 札も ボタンも もとどおり')
        print('■ データの 行を 作り直したとき・長く なったとき（第4.230版：ボタンは 上の帯の 中 ＝ データの 行は さわらない）')
        pg.evaluate("() => { const sj = document.getElementById('slotJudge'), t = document.createElement('div'); t.innerHTML = sj.innerHTML; sj.innerHTML = t.innerHTML; }")      # アプリが 中身を 入れかえる のと 同じ
        pg.wait_for_timeout(300)
        qr = pg.evaluate(GEO); kok, kd = kise_ok(qr)
        check(kok and kd['sp'] == 0 and kd['pad'] == '' and qr['kise'] == q0['kise'] and qr['btn'] == q0['btn'], f'データの 行を 作り直しても すきまの 部品は 入らない（{kd["sp"]}こ）・札と ボタンは動かない')
        ticks = pg.evaluate("() => new Promise(done => { let n = 0; const mo = new MutationObserver(() => { n++; }); mo.observe(document.getElementById('slotJudge'), { childList: true, subtree: true, attributes: true }); setTimeout(() => { mo.disconnect(); done(n); }, 700); })")
        check(ticks == 0, f'データの 行を さわり続けない（0.7秒の 間の 書きかえ {ticks}回）')
        pg.evaluate("() => { const s = document.querySelectorAll('#slotJudge .slotchip span')[0]; s.dataset.was = s.textContent; s.textContent = '1234走'; }"); pg.wait_for_timeout(400)
        qw = pg.evaluate(GEO); wok, wd = geo_ok(qw); kok, kd = kise_ok(qw)
        check(wok and kok and kd['sp'] == 0 and qw['btn'] == q0['btn'] and qw['kise'] == q0['kise'], f'チップが 長く なっても（走数が 入った）札と ボタンは動かない・すきまの 部品は 入らない')
        pg.evaluate("() => { const s = document.querySelectorAll('#slotJudge .slotchip span')[0]; s.textContent = s.dataset.was; }"); pg.wait_for_timeout(400)
        print('■「壁紙&ボード着せ替え」の ボタンを 指で 押す → 設定タブの「着せ替え」→「結果ボードカスタムへ↓」')
        pg.evaluate("() => window.scrollTo(0, 0)"); pg.wait_for_timeout(300)
        tap_btn(pg, '#kiseBtn'); pg.wait_for_timeout(900)
        g1 = pg.evaluate(SEC, 'setKisekae')
        check(g1['tab'] == 'set' and g1['gap'] is not None and abs(g1['gap'] - 8) <= 2 and g1['head'] == '着せ替え' and g1['next'] == 'setBoard',
              f'設定タブへ 移って「{g1["head"]}」が 上の帯の すぐ 下（すきま {g1["gap"] and round(g1["gap"], 1)}）・すぐ 下の 欄は 結果ボードカスタム（#{g1["next"]}）')
        jok = bool(g1['jump']) and g1['jtxt'] == '結果ボードカスタムへ↓' and g1['jhit'] and g1['jpar'] and g1['jump'][0] - g1['h2'][2] >= 8 and g1['jump'][2] <= g1['card'][2] - 6 and g1['jump'][1] >= g1['card'][1] + 4 and g1['jump'][3] - g1['jump'][1] >= 28
        check(jok, f'「着せ替え」の カードの 右上に「{g1["jtxt"]}」の 札（見出しの 字から {g1["jump"] and round(g1["jump"][0] - g1["h2"][2], 1)}・高さ {g1["jump"] and round(g1["jump"][3] - g1["jump"][1], 1)}・押せる）')
        shot(pg, 'kise_go')
        tap_btn(pg, '#kiseJump'); pg.wait_for_timeout(500)
        g2 = pg.evaluate(SEC, 'setBoard')
        check(g2['tab'] == 'set' and g2['gap'] is not None and abs(g2['gap'] - 8) <= 2 and g2['head'] == '結果ボードカスタム' and g2['sy'] > g1['sy'] + 300, f'札を 押すと「{g2["head"]}」が 上の帯の すぐ 下（すきま {g2["gap"] and round(g2["gap"], 1)}・{round(g1["sy"])} → {round(g2["sy"])}）')
        shot(pg, 'kise_board')
        check(pg.evaluate("() => document.querySelectorAll('#kiseJump').length === 1 && document.querySelectorAll('#kiseBtn').length === 1"), '札も ボタンも 1つずつ（何度 開いても ふえない）')
        pg.locator('.tabbar button[data-tab="judge"]').click(); pg.wait_for_timeout(500)
        qq = pg.evaluate(GEO); kok, kd = kise_ok(qq)
        check(geo_ok(qq)[0] and kok and qq['kise'] == q0['kise'] and qq['btn'] == q0['btn'] and qq['chips'] == q0['chips'], '判定タブに もどると 札と ボタン（上の帯の 中）と データの 行は もとの 場所')
        # 名前の 札を 押しても 同じ（ボタンの 一部）
        r = pg.evaluate("() => { window.scrollTo(0, 0); const r = document.querySelector('#kiseBtn .kisel').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }"); pg.wait_for_timeout(200); pg.touchscreen.tap(*r); pg.wait_for_timeout(900)
        g1b = pg.evaluate(SEC, 'setKisekae')
        check(g1b['tab'] == 'set' and g1b['gap'] is not None and abs(g1b['gap'] - 8) <= 2, f'名前の 札を 押しても 設定の「着せ替え」へ（すきま {g1b["gap"] and round(g1b["gap"], 1)}）')
        pg.locator('.tabbar button[data-tab="judge"]').click(); pg.wait_for_timeout(500)
        print('■ 指で 押す → 判定タブの 上に 作戦会議')
        pg.evaluate("() => window.scrollTo(0, 0)"); pg.wait_for_timeout(300)
        pg.evaluate("() => window.scrollTo(0, 10)"); pg.wait_for_timeout(200); sy0 = pg.evaluate('() => window.scrollY')      # ページを 少し 送って おく（札は 上の 帯の 下に 見えた まま）：開いても 位置が かわらない ことを 見る
        tap_btn(pg)
        pg.wait_for_function("() => window.TCPlan && TCPlan.isOpen()", timeout=30000); pg.wait_for_timeout(900)
        td = _dt.datetime.now(_dt.timezone(_dt.timedelta(hours=9)))
        st = pg.evaluate("""() => { const e = document.getElementById('tcPlan'), h = document.getElementById('planHost'), r = e.getBoundingClientRect(), pp = e.querySelector('.pp').getBoundingClientRect();
          return { open: TCPlan.isOpen(), host: e.parentNode.id, tcOv: !!document.getElementById('tcOv'), app: typeof window.TCApp, rect: [r.left, r.top, r.width, r.height], pp: [pp.left, pp.top, pp.width, pp.height],
            z: +getComputedStyle(h).zIndex, pos: getComputedStyle(h).position, date: e.querySelector('.bdt').textContent, sub: e.querySelector('.bsub').textContent, tab: document.querySelector('.tabbar button[aria-selected="true"]').dataset.tab,
            top: (() => { const t = document.elementFromPoint(195, 815); return !!(t && e.contains(t)); })(), dis: document.getElementById('planBtn').disabled, sy: window.scrollY,
            head: (() => { const i = e.querySelector('.ph img'); return i ? i.getAttribute('src') : null; })() }; }""")
        check(st['open'] and st['host'] == 'planHost' and not st['tcOv'] and st['app'] == 'object' and 'tc_bundle.js' in reqs, f'押すと 束を 読んで 作戦会議が 開く・入れ物は #planHost・トレーニングセンターは 開かない（#tcOv なし）{dict(host=st["host"], tcOv=st["tcOv"])}')
        check(st['open'] and st['date'].startswith(f'{td.year}年{td.month}月{td.day}日') and st['sub'] == 'お気に入りレース一覧' and st['head'] == 'tc_icon_plan.webp', f'開いた まま 表示される（押した 指の クリックで 閉じない）・ボード「{st["date"]}」「{st["sub"]}」')
        check(st['rect'] == [0, 0, 390, 844] and st['pos'] == 'fixed' and st['z'] >= 90 and st['top'] and st['tab'] == 'judge' and abs(st['pp'][2] - 374) <= 1 and st['sy'] == sy0 and not st['dis'],
              f'画面 いっぱい（{st["rect"]}）・下の タブと 丸い ボタンの 上に 出る（z {st["z"]}）・うしろは 判定タブの まま・ページの 位置は そのまま（{sy0} → {st["sy"]}）')
        shot(pg, 'plan_open')
        print('■ うしろの 判定タブは 動かない')
        mv = {}
        swipe(cdp, pg, 120, 640, 260); mv['中身'] = pg.evaluate('() => window.scrollY')
        swipe(cdp, pg, 120, 40, 420); mv['見出し'] = pg.evaluate('() => window.scrollY')
        swipe(cdp, pg, 3, 700, 300); mv['まわりの 幕'] = pg.evaluate('() => window.scrollY')
        check(all(v == sy0 for v in mv.values()) and pg.evaluate('() => TCPlan.isOpen()'), f'中身（短くて スクロール しない）・見出し・まわりの 幕を 指でなぞっても うしろの ページは 動かない（{sy0} のまま）{mv}・作戦会議は 開いた まま')
        print('■ 予約・通知（トレーニングセンターを 開かなくても 使える）')
        pg.locator('#tcPlan [data-p=on]').click(); pg.wait_for_timeout(500)
        check(pg.evaluate("() => JSON.parse(localStorage.getItem('tengel.plan')).on === true && window.__notify.auth === 'authorized'"), '通知を オン（iPhoneの 許可）')
        later = td + _dt.timedelta(days=1)
        pg.locator('#tcPlan [data-p=add]').click(); pg.wait_for_timeout(300)
        pg.fill('#tcPlan [data-f=name]', 'はなまる特別'); pg.fill('#tcPlan [data-f=time]', '15:40'); pg.fill('#tcPlan [data-f=date]', later.strftime('%Y-%m-%d'))
        pg.fill('#tcPlan [data-f=n]', '14'); pg.fill('#tcPlan [data-f=dist]', '1600'); pg.fill('#tcPlan [data-f=memo]', '本命は 5番')
        pg.locator('#tcPlan [data-p=save]').click(); pg.wait_for_timeout(500); pg.evaluate("() => { if (window.TengelRsv) TengelRsv.drop(); }")
        P = pg.evaluate("() => JSON.parse(localStorage.getItem('tengel.plan'))")
        check(len(P['races']) == 1 and P['races'][0]['name'] == 'はなまる特別' and P['races'][0]['n'] == 14 and P['races'][0]['dist'] == 1600 and P['races'][0]['memo'] == '本命は 5番', f'レースを予約（メモも）{P["races"]}')
        pg.locator('#tcPlan [data-p=nt][data-m="20"]').click(); pg.wait_for_timeout(200)
        pg.locator('#tcPlan [data-p=nt][data-m="5"]').click(); pg.wait_for_timeout(800)
        items = pg.evaluate("() => window.__notify.items.filter(i => /^plan-/.test(i.id)).map(i => [i.id.split('-').pop(), i.title, i.body])")
        check(len(items) == 2 and {i[0] for i in items} == {'20', '5'} and all('はなまる特別' in i[2] for i in items), f'20分前・5分前の 通知が 入る {items}')
        shot(pg, 'plan_race')
        # 中身が 長い とき：中身は 指で 送れる・うしろは 動かない
        pg.evaluate("""(d) => { const P = JSON.parse(localStorage.getItem('tengel.plan')); for (let i = 0; i < 7; i++) P.races.push({ id: 'x' + i, date: d, time: '1' + i + ':00', name: 'ならび' + i, n: 12, dist: 1200, venue: '', r: '', memo: '', notify: [] }); localStorage.setItem('tengel.plan', JSON.stringify(P)); }""", later.strftime('%Y-%m-%d'))
        pg.locator('#tcPlan [data-p=close]').click(); pg.wait_for_timeout(300)
        c1 = pg.evaluate("() => { const t = document.elementFromPoint(195, 420), h = document.getElementById('planHost'); return { open: TCPlan.isOpen(), through: !!t && !h.contains(t) && t !== h, hostPE: getComputedStyle(h).pointerEvents, tab: document.querySelector('.tabbar button[aria-selected=\"true\"]').dataset.tab, sy: window.scrollY, dis: document.getElementById('planBtn').disabled }; }")
        check(not c1['open'] and c1['through'] and c1['hostPE'] == 'none' and c1['tab'] == 'judge' and c1['sy'] == sy0 and not c1['dis'], f'「とじる」→ 判定タブに もどる（入れ物は 指を 通す・ページの 位置は そのまま）{c1}')
        swipe(cdp, pg, 120, 640, 400); s1 = pg.evaluate('() => window.scrollY')
        check(s1 > sy0, f'閉じた あとは 判定タブを ふつうに 送れる（{sy0} → {s1}）')
        pg.evaluate("(y) => window.scrollTo(0, y)", sy0); pg.wait_for_timeout(200)
        tap_btn(pg); pg.wait_for_function("() => TCPlan.isOpen()", timeout=10000); pg.wait_for_timeout(700)
        n8 = pg.evaluate("() => { const pb = document.querySelector('#tcPlan .pb'); return [document.querySelectorAll('#tcPlan .rc').length, pb.scrollHeight > pb.clientHeight + 50, pb.scrollTop]; }")
        swipe(cdp, pg, 120, 640, 300)
        n9 = pg.evaluate("() => [document.querySelector('#tcPlan .pb').scrollTop, window.scrollY]")
        for _ in range(6): swipe(cdp, pg, 120, 640, 200)       # いちばん 下まで 送って、さらに なぞる
        n10 = pg.evaluate("() => { const pb = document.querySelector('#tcPlan .pb'); return [Math.round(pb.scrollTop), pb.scrollHeight - pb.clientHeight, window.scrollY]; }")
        check(n8[0] == 8 and n8[1] and n9[0] > 50 and n9[1] == sy0 and abs(n10[0] - n10[1]) <= 2 and n10[2] == sy0,
              f'もう一度 開く（レース {n8[0]}こ：中身が 長い）→ 中身は 指で 送れる（{n8[2]} → {n9[0]:.0f}）・いちばん 下で さらに なぞっても うしろは 動かない（{sy0} のまま）')
        # まわりの 幕を 押すと 閉じる
        pg.touchscreen.tap(3, 420); pg.wait_for_timeout(400)
        check(not pg.evaluate('() => TCPlan.isOpen()'), 'まわりの 幕を 押すと 閉じる')
        if HAVE:
            print('■ トレーニングセンターの 中の 作戦会議と 行ったり 来たり')
            pg.locator('#tcFab .fabi').click()
            pg.wait_for_function("() => window.TCApp && document.querySelector('#tcOv.on') && !document.querySelector('#tcOv .tcld')", timeout=120000); pg.wait_for_timeout(1200)
            pg.locator('#tcOv .tcpl').click(); pg.wait_for_timeout(700)
            t1 = pg.evaluate("() => { const e = document.getElementById('tcPlan'); return { open: TCPlan.isOpen(), host: e.parentNode.id, n: e.querySelectorAll('.rc').length, one: document.querySelectorAll('#tcPlan').length, first: (e.querySelector('.rc .nm') || {}).textContent }; }")
            check(t1['open'] and t1['host'] == 'tcOv' and t1['n'] == 8 and t1['one'] == 1, f'トレーニングセンターの 作戦会議の 札 → 同じ 作戦会議が トレーニングセンターの 中に 開く（入れ物 #{t1["host"]}・レース {t1["n"]}こ・作戦会議は 1つ だけ）')
            pg.locator('#tcPlan [data-p=close]').click(); pg.wait_for_timeout(300)
            pg.locator('#tcOv [data-tc=back]').click(); pg.wait_for_timeout(600)
            tap_btn(pg); pg.wait_for_function("() => TCPlan.isOpen()", timeout=10000); pg.wait_for_timeout(600)
            t2 = pg.evaluate("() => { const e = document.getElementById('tcPlan'); return { open: TCPlan.isOpen(), host: e.parentNode.id, n: e.querySelectorAll('.rc').length, tc: !!document.querySelector('#tcOv.on'), names: Array.from(e.querySelectorAll('.rc .nm')).map(x => x.textContent).includes('はなまる特別') }; }")
            check(t2['open'] and t2['host'] == 'planHost' and t2['n'] == 8 and not t2['tc'] and t2['names'], f'トレーニングセンターを 閉じて、また 判定タブの 札 → 判定タブの 上に 開く（入れ物 #{t2["host"]}・予約したレースも ある）')
            pg.locator('#tcPlan [data-p=close]').click(); pg.wait_for_timeout(300)
        check(not errs, f'エラー なし {errs[:3]}')
        if HAVE:
            print('■ 絵が 読めないとき')
            pg2 = ctx.new_page(); e2 = []; pg2.on('pageerror', lambda e: e2.append(str(e)))
            pg2.route('**/tc_icon_plan.webp', lambda r: r.abort()); pg2.route('**/tc_icon_kise2.webp', lambda r: r.abort())
            pg2.goto(APP); pg2.wait_for_timeout(1500); gate(pg2); pg2.wait_for_timeout(800)
            q2 = pg2.evaluate(GEO); ok2, d2 = geo_ok(q2); k2ok, k2d = kise_ok(q2)
            check(k2ok and q2['kimg'] is None and q2['kft'] and q2['kname'] == KNAME, f'絵が 読めない → 色の カプセル ＋ 名前の 札「{q2["kname"]}」（同じ 場所・同じ 大きさ {k2d["cap"] if isinstance(k2d, dict) else k2d}）')
            p2 = q2.get('pk') or q2['sc']      # 第4.244版：上の 帯の 中は 絵と 同じ --pk 倍（見える 札の 箱に 入る）
            check(ok2 and q2['img'] is None and q2['txt'] and q2['txt'][0] == '作戦会議' and abs((q2['txt'][3] - q2['txt'][1]) - 110 * p2) <= 1 and abs((q2['txt'][4] - q2['txt'][2]) - 33 * p2) <= 1,
                  f'絵が 読めない → 字の 札「作戦会議」（110×33の {p2} 倍・同じ 場所）{d2}')
            tap_btn(pg2); pg2.wait_for_function("() => window.TCPlan && TCPlan.isOpen()", timeout=30000)
            check(pg2.evaluate("() => document.getElementById('tcPlan').parentNode.id === 'planHost'") and not e2, f'字の 札でも 開く・エラー なし {e2[:3]}')
            pg2.locator('#tcPlan [data-p=close]').click(); pg2.wait_for_timeout(300)
            tap_btn(pg2, '#kiseBtn'); pg2.wait_for_timeout(900); g3 = pg2.evaluate(SEC, 'setKisekae')
            check(g3['tab'] == 'set' and g3['gap'] is not None and abs(g3['gap'] - 8) <= 2 and not e2, f'色の カプセルでも 設定の「着せ替え」へ 移る（すきま {g3["gap"] and round(g3["gap"], 1)}）・エラー なし {e2[:3]}')
            pg2.close()
        print('■ 幅の せまい 画面（375）')
        c3 = b.new_context(viewport={'width': 375, 'height': 667}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True, is_mobile=True); c3.add_init_script(FAKE)
        p3 = c3.new_page(); e4 = []; p3.on('pageerror', lambda e: e4.append(str(e)))
        p3.goto(APP); p3.wait_for_timeout(1500); gate(p3); p3.wait_for_timeout(800)
        p3.evaluate("() => { const t = document.getElementById('toast'); if (t) t.hidden = true; }")
        q4 = p3.evaluate(GEO); ok4, d4 = geo_ok(q4); k4ok, k4d = kise_ok(q4)
        check(ok4 and k4ok and not e4, f'幅 375：札は 結果待ちの 下（{d4["k"] if isinstance(d4, dict) else d4} 倍・まん中の ずれ {d4["mid"] if isinstance(d4, dict) else "-"}・右の もの まで {d4["room"] if isinstance(d4, dict) else "-"}）・'
              f'ボタンは ミッションの 下（カプセル {k4d["cap"] if isinstance(k4d, dict) else k4d}・帯の 下まで {k4d["hdr"] if isinstance(k4d, dict) else "-"}）・エラー なし {e4[:3]}')
        if SHOT: os.makedirs(SHOT, exist_ok=True); p3.screenshot(path=os.path.join(SHOT, 'kise_375.png'))
        c3.close()
        print('■ Web版')
        pw = ctx.new_page(); e3 = []; pw.on('pageerror', lambda e: e3.append(str(e)))
        pw.goto(WEB); pw.wait_for_timeout(1500); gate(pw); pw.wait_for_timeout(500)
        check(pw.evaluate("() => !document.getElementById('planBtn') && !document.getElementById('planCss') && typeof window.TCPlanOpen === 'undefined' && !!document.querySelector('#v-judge .card h2')") and not e3, f'Web版：判定タブに 札は ない（かわらない）・エラー なし {e3[:3]}')
        pw.locator('.tabbar button[data-tab="set"]').click(); pw.wait_for_timeout(400)
        check(pw.evaluate("() => !document.getElementById('kiseBtn') && !document.getElementById('kiseJump') && typeof window.KiseGo === 'undefined' && document.getElementById('slotJudge').style.paddingRight === '' && !document.querySelector('.kisesp')") and not e3,
              f'Web版：「壁紙&ボード着せ替え」の ボタンも「結果ボードカスタムへ↓」の 札も すきまの 部品も ない（かわらない）・エラー なし {e3[:3]}')
        b.close()
finally:
    srv.terminate()
print('NG' if fails else 'OK', len(fails), fails)
sys.exit(1 if fails else 0)
