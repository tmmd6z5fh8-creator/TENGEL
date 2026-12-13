# 第4.244版の テスト（まさちゃん 2026/11/29 10:20「作戦会議のアイコンとテロップと、着せ替えのアイコンとテロップ、高さ合わせて自然に見えるようにして！」）
#   上の 帯の 中（iPhone）：
#   ① 作戦会議の 見える 札と 着せ替えの 見える カプセルの 上と 下が そろう（カプセルの 絵は まわりに 4px の すき通し：見える 高さ 34.2px × k。
#      札の 絵を --pk ＝ k × PLAN_PK（1.04）倍に して、見える 札の まん中を カプセルの まん中に）
#   ② テロップ「やりたいレースを予約！」と 名前の 札「壁紙&ボード着せ替え」の 上と 下が そろう（どちらも 自分の 絵の 下の ふちに 2px ほど 重なる）・テロップは 札の 上（z 3）
#   ③ 横の 場所は 前の まま（作戦会議と テロップは 結果待ちの 下・着せ替えは ミッションの 下：まん中を そろえる）・重ならない・押せる
#   ④ iPad など（カードの 右上：たてに ならぶ）は 前の まま（--pk なし・118×47）。幅を かえて 行き来しても 置き直す。壁紙を かえても そろう。テスト版も 同じ
#   python3 test_v244.py   （SHOT=フォルダ で 画面を 写す）
import io, json, os, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, W)
SHOT = os.environ.get('SHOT')
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


def shot(pg, name, clip=None):
    if SHOT: os.makedirs(SHOT, exist_ok=True); pg.screenshot(path=os.path.join(SHOT, name + '.png'), clip=clip)


nocom = lambda s: re.sub(r'(?m)^\s*//.*$', '', s)
# ---------- 静かな たしかめ ----------
tl = open('tc/tc_launch.js', encoding='utf8').read(); tlc = nocom(tl)
PLAN_W, PLAN_H, INK = 118, 47, (16 / 500, 30 / 200, 483 / 500, 170 / 200)
KISE_W, KISE_H, KISE_LAP, KISE_PAD = 100, 36, 3, 4 / 163
PLAN_PK = (1 - 2 * KISE_PAD) * KISE_H / ((INK[3] - INK[1]) * PLAN_H)
check("var PLAN_W = 118, PLAN_H = 47, PLAN_INK = [16 / 500, 30 / 200, 483 / 500, 170 / 200];" in tlc and "KISE_H = Math.round(KISE_W / KISE_AR);" in tlc
      and "var KISE_PAD = 4 / 163, PLAN_PK = (1 - 2 * KISE_PAD) * KISE_H / ((PLAN_INK[3] - PLAN_INK[1]) * PLAN_H);" in tlc and abs(PLAN_PK - 1.0405) < 0.0005,
      f'① tc_launch.js：KISE_PAD（カプセルの 絵の まわりの すき通し 4/163）・PLAN_PK＝見える カプセルの 高さ ÷ 見える 札の 高さ（{PLAN_PK:.4f}）')
check("'#planBtn.dk{width:calc(' + PLAN_W + 'px * var(--pk,var(--dk,1)));height:calc(' + PLAN_H + 'px * var(--pk,var(--dk,1)))}'" in tlc
      and "'#planBtn.dk .plt{width:calc(110px * var(--pk,var(--dk,1)));height:calc(33px * var(--pk,var(--dk,1)));" in tlc
      and "#rvBtn.dk{position:absolute;right:auto;z-index:3}#rvBtn.dk::after{top:0}" in tlc and "#kiseBtn.dk img,#kiseBtn.dk .kft{width:calc(' + KISE_W + 'px * var(--dk,1));height:calc(' + KISE_H + 'px * var(--dk,1))}" in tlc,
      '①② CSS：上の帯の 中の 作戦会議は --pk 倍（絵が ないときの 字の 札も）・着せ替えは 前のまま（--dk 倍）・テロップは 札の 上（z-index 3）・テロップの 押せる 所は 上へ 広げない')
dp = tlc[tlc.index('function dockPut(a) {'):tlc.index('function dockOff() {')]
check("pk = Math.round(s * PLAN_PK * 1000) / 1000" in dp and "b.style.setProperty('--pk', String(pk))" in dp and "inkT = k ? yk + capH / 2 - inkH / 2 : y0" in dp
      and "rt = lr && lr.height > 0 ? lr.top : inkT + inkH + 2 * s" in dp and "pxf(rvB, 'top', rt - hr.top)" in dp and "pxf(b, 'top', inkT - PLAN_INK[1] * PLAN_H * pk - hr.top)" in dp
      and "e.style.removeProperty('--pk')" in tlc[tlc.index('function dockOff() {'):tlc.index('function slotReset(card)')],
      '①② dockPut：--pk を つける・見える 札の まん中＝カプセルの まん中・テロップの 上＝名前の 札の 上（まるめない）／dockOff：--pk を はずす')
ka = open('kisekae/tc/kise_asset.py', encoding='utf8').read()
check("NAME, W_OUT, PAD, Q = 'tc_icon_kise2.webp', 440, 4, 92" in ka, '① kise_asset.py：カプセルの 絵は 幅 440・まわりに 4px（KISE_PAD の もと）')
from assets_dir import adir
try: TCA = adir('tc_assets')
except Exception: TCA = None
HAVE = bool(TCA) and os.path.isfile(os.path.join(TCA, 'tc_icon_kise2.webp')) and os.path.isfile(os.path.join(TCA, 'tc_icon_plan.webp'))
if HAVE:
    def vis(f):
        im = Image.open(os.path.join(TCA, f)).convert('RGBA'); a = np.array(im)[:, :, 3]; ys, xs = np.where(a > 8)
        return im.size, (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    (kw_, kh_), kb = vis('tc_icon_kise2.webp'); (pw_, ph_), pb = vis('tc_icon_plan.webp')
    check((kw_, kh_) == (440, 163) and kb == (4, 4, 436, 159), f'① カプセルの 絵 {kw_}×{kh_}・見える 所 {kb}（まわり 4px ＝ KISE_PAD 4/163）')
    check((pw_, ph_) == (500, 200) and abs(pb[0] - INK[0] * 500) <= 1 and abs(pb[1] - INK[1] * 200) <= 1 and abs(pb[2] - INK[2] * 500) <= 1 and abs(pb[3] - INK[3] * 200) <= 1,
          f'① 作戦会議の 絵 {pw_}×{ph_}・見える 札 {pb}（PLAN_INK と 1px 以内）')
else:
    print('  （トレーニングセンターの 絵が ないので 絵の たしかめは とばす）')
st = open('ios/ci/selftest.js', encoding='utf8').read(); rs = open('ios/ci/run.sh', encoding='utf8').read()
check("out.kl = R2(kl);" in st and 'line = bool(rv and kl) and abs(rv[1] - kl[1]) <= 1 and abs(rv[3] - kl[3]) <= 1' in rs and 'and line and bool(o.get("pk"))' in rs,
      '② GitHub の Mac（本物の WebKit）：テロップと 名前の 札の 上と 下が そろう ことも 見る（selftest.js の ptNote・run.sh の PTNPY）')

# ---------- アプリを 作る（App Store版・テスト版・Web版）----------
SRV = os.path.join(W, 'srv', 'v244'); PORT = 8877; URL = f'http://localhost:{PORT}/'
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
ENV = dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, HIST='hist_280.json', DROP='')
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(ENV, TARGET='app'))
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'TEST')], check=True, stdout=subprocess.DEVNULL, env=dict(ENV, TARGET='app', TENGEL_TEST='1'))
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'WEB')], check=True, stdout=subprocess.DEVNULL, env=dict(ENV, TARGET='web'))
app = open(os.path.join(SRV, 'APP', 'index.html'), encoding='utf8').read(); web = open(os.path.join(SRV, 'WEB', 'index.html'), encoding='utf8').read()
check('PLAN_PK' in app and 'KISE_PAD' in app and "var(--pk,var(--dk,1))" in app and 'PLAN_PK' not in web and 'planBtn' not in web,
      '① App Store版のindex.html に入る／Web版には 作戦会議の 札 ごと 入らない')
for d in ('APP', 'TEST'):
    p = os.path.join(SRV, d, 'index.html'); h = open(p, encoding='utf8').read()
    assert "window.__NATIVE = location.protocol === 'tengel:';" in h
    open(p, 'w', encoding='utf8').write(h.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
    if HAVE:
        for f_ in os.listdir(TCA):
            if f_.endswith('.webp'): shutil.copy(os.path.join(TCA, f_), os.path.join(SRV, d, f_))
BL = os.environ.get('KISEKAE_ASSETS') or os.path.join(W, 'ios', 'kisekae_blobs'); WALL = os.path.isdir(BL) and len(os.listdir(BL)) > 50
if WALL:
    for f_ in os.listdir(BL): shutil.copy(os.path.join(BL, f_), os.path.join(SRV, 'APP', 'ks_' + f_))
FAKE = open(os.path.join(W, 'test_tc.py'), encoding='utf8').read().split('FAKE = """')[1].split('"""')[0]      # アプリの 窓口の にせもの（test_tc.py と 同じ）

# 上の 帯の 3段目を 測る（ページを いちばん 上に して）
M = """() => { window.scrollTo(0, 0); const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 0 ? [r.left, r.top, r.right, r.bottom] : null; };
  const b = document.getElementById('planBtn'), k = document.getElementById('kiseBtn'), rv = document.getElementById('rvBtn'), kl = k && k.querySelector('.kisel'), kc = k && k.querySelector('img, .kft');
  const at = (x, y) => { const e = document.elementFromPoint(x, y); return e ? (e.closest('#rvBtn') ? 'rv' : e.closest('#planBtn') ? 'plan' : e.closest('#kiseBtn') ? 'kise' : e.tagName + '.' + e.className) : null; };
  const r = R(rv), p = R(b), q = R(kc), l = R(kl);
  return { dk: [b.classList.contains('dk'), k.classList.contains('dk'), rv.classList.contains('dk')], dkv: parseFloat(b.style.getPropertyValue('--dk')), pk: b.style.getPropertyValue('--pk'),
    kdk: parseFloat(k.style.getPropertyValue('--dk')), plan: p, cap: q, img: !!(k.querySelector('img') && b.querySelector('img')), kl: l, rv: r, rsv: R(document.getElementById('rsvBtn')), ms: R(document.getElementById('msBtn')),
    hd: R(document.querySelector('header.top')), z: [getComputedStyle(b).zIndex, getComputedStyle(rv).zIndex, getComputedStyle(k).zIndex],
    hitRv: r ? at((r[0] + r[2]) / 2, r[1] + 1) : null, hitPlan: p ? at((p[0] + p[2]) / 2, p[1] + (p[3] - p[1]) * 0.35) : null, hitKise: q ? at((q[0] + q[2]) / 2, (q[1] + q[3]) / 2) : null,
    hitAbove: r ? at((r[0] + r[2]) / 2, r[1] - 1) : null, hitBelow: r ? at((r[0] + r[2]) / 2, r[3] + 3) : null,
    rvh: rv.getBoundingClientRect().height, klh: kl.getBoundingClientRect().height, fs: [getComputedStyle(rv).fontSize, getComputedStyle(kl).fontSize] }; }"""

M = M[:M.rindex('}; }')] + ', ' + __import__('rs_dock').RS_JS + ' }; }'      # 第4.285版：購入を復元（#rsBtn）・テロップの 幅
from rs_dock import fit as rs_fit, kise_x_ok      # noqa: E402


def geo(q):
    """見える 札・見える カプセル・テロップ・名前の 札（くわしく）"""
    p, c, kl, rv = q['plan'], q['cap'], q['kl'], q['rv']
    pw, ph = p[2] - p[0], p[3] - p[1]
    ink = [p[0] + pw * INK[0], p[1] + ph * INK[1], p[0] + pw * INK[2], p[1] + ph * INK[3]]
    ch = c[3] - c[1]; pad = KISE_PAD * ch if q['img'] else 0
    cv = [c[0], c[1] + pad, c[2], c[3] - pad]
    return dict(ink=ink, cv=cv, top=round(ink[1] - cv[1], 2), bot=round(ink[3] - cv[3], 2), rvt=round(rv[1] - kl[1], 2), rvb=round(rv[3] - kl[3], 2),
                lapP=round(ink[3] - rv[1], 2), lapK=round(cv[3] - kl[1], 2), pmid=round((ink[0] + ink[2]) / 2 - (q['rsv'][0] + q['rsv'][2]) / 2, 2),
                rmid=round((rv[0] + rv[2]) / 2 - (q['rsv'][0] + q['rsv'][2]) / 2, 2), kmid=round((c[0] + c[2]) / 2 - (q['ms'][0] + q['ms'][2]) / 2, 2),
                gap=round(c[0] - ink[2], 1), hdr=round(q['hd'][3] - max(rv[3], kl[3], ink[3], cv[3]), 1), size=[round(pw, 2), round(ph, 2)])


def dock_ok(q):
    if not q or not all(q['dk']) or not q['plan'] or not q['cap'] or not q['kl'] or not q['rv']: return False, q and q['dk']
    g = geo(q); k = q['dkv']; pk = float(q['pk'] or 'nan')
    kw_, L_ = rs_fit(q['rsv'], q['ms'], k, q['kl'][2] - q['kl'][0], q.get('rvw'), bool(q.get('rs'))); g['L'] = L_ and round(L_, 1); g['want'] = kw_      # 第4.285版
    ok = (abs(pk - round(k * PLAN_PK, 3)) < 1e-9 and q['kdk'] == k and abs(k - kw_) <= 0.011 and abs(g['size'][0] - PLAN_W * pk) <= 0.3 and abs(g['size'][1] - PLAN_H * pk) <= 0.3
          and abs(g['top']) <= 0.35 and abs(g['bot']) <= 0.35 and abs(g['rvt']) <= 0.35 and abs(g['rvb']) <= 0.35 and abs(q['rvh'] - q['klh']) <= 0.2
          and abs(g['lapP'] - g['lapK']) <= 0.35 and 0 < g['lapP'] <= 3 and abs(g['pmid']) <= 1 and abs(g['rmid']) <= 1 and kise_x_ok(q['cap'], q['kl'], q['ms'], q.get('rs'), L_) and g['gap'] >= 4 and g['hdr'] >= 2
          and q['hitRv'] == 'rv' and q['hitPlan'] == 'plan' and q['hitKise'] == 'kise' and q['hitAbove'] == 'plan' and q['hitBelow'] == 'rv' and q['z'][1] == '3' and q['fs'][0] == q['fs'][1])
    return ok, g


def edges(png, q, S):
    """写した 画面で 見える 札と 見える カプセルの 上の ふち（地の 色から かわる 所）"""
    im = np.array(Image.open(io.BytesIO(png)).convert('RGB')).astype(int); y0 = q['hd'][1]
    bg = im[2, 2]; g = geo(q)
    def top(x0, x1, ya, yb):
        reg = im[int((ya - y0) * S):int((yb - y0) * S), int(x0 * S):int(x1 * S)]
        d = np.abs(reg - bg).sum(axis=2) > 60; rows = np.where(d.any(axis=1))[0]
        return ya + rows.min() / S if len(rows) else None
    ya = max(q['rsv'][3], q['ms'][3]) + 2
    return top(g['ink'][0] + 6, g['ink'][2] - 6, ya, q['rv'][1]), top(g['cv'][0] + 14, g['cv'][2] - 14, ya, q['kl'][1])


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


def boot(pg, d):
    pg.goto(URL + d + '/'); pg.wait_for_function("() => window.TengelFab && document.getElementById('kiseBtn') && document.getElementById('rvBtn')", timeout=60000)
    pg.wait_for_timeout(800); gate(pg); pg.wait_for_timeout(1500)


srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
try:
    with sync_playwright() as p:
        br = p.chromium.launch()
        S = 3
        print('■ iPhoneの 幅ごと（①②③）')
        res = {}
        for vw in (375, 390, 393, 402, 430, 440):
            c = br.new_context(viewport={'width': vw, 'height': 860}, device_scale_factor=S, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True, is_mobile=True)
            c.add_init_script(FAKE)
            pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            boot(pg, 'APP')
            q = pg.evaluate(M); ok, g = dock_ok(q)
            hd = q['hd']; clip = {'x': 0, 'y': hd[1], 'width': vw, 'height': hd[3] - hd[1]}
            png = pg.screenshot(clip=clip); shot(pg, f'v244_hdr_{vw}', clip)
            et = edges(png, q, S) if HAVE else (None, None)
            res[vw] = (ok, g if not ok else None)
            if isinstance(g, dict):
                lab = (f'[{vw}px] 見える 札と カプセル：上 {g["top"]:+.2f}・下 {g["bot"]:+.2f}／テロップと 名前の 札：上 {g["rvt"]:+.2f}・下 {g["rvb"]:+.2f}・重なり {g["lapP"]}・{g["lapK"]}／'
                       f'まん中 {g["pmid"]}・{g["rmid"]}・{g["kmid"]}・すきま {g["gap"]}・帯の 下 {g["hdr"]}・k {q["dkv"]}・pk {q["pk"]}・札 {g["size"]}・押す 所 {q["hitRv"]}/{q["hitPlan"]}/{q["hitKise"]}・テロップのすぐ上 {q["hitAbove"]}・すぐ 下 {q["hitBelow"]} {errs[:1]}')
            else: lab = f'[{vw}px] 上の帯の 中に ない {g} {errs[:1]}'
            check(ok and not errs, lab)
            if HAVE:
                check(et[0] is not None and et[1] is not None and abs(et[0] - et[1]) <= 0.7, f'[{vw}px] 写した 画面でも 札と カプセルの 上の ふちが そろう（{et[0]:.2f}・{et[1]:.2f}）' if et[0] and et[1] else f'[{vw}px] 上の ふちが 見つからない {et}')
            c.close()

        print('■ 壁紙・テスト版・幅を 行き来（④）')
        c = br.new_context(viewport={'width': 402, 'height': 874}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True, is_mobile=True)
        c.add_init_script(FAKE)
        pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        boot(pg, 'APP')
        if WALL:
            wr = {}
            for tid in ('news', 'ink', 'carousel', 'default'):
                pg.evaluate("(id) => TengelKisekae.apply(id, false)", tid)
                try: pg.wait_for_function("(id) => TengelKisekae.current() === id && TengelKisekae.loaded()", arg=tid, timeout=8000)
                except Exception: wr[tid] = '読めない'; continue
                pg.wait_for_timeout(1500); q = pg.evaluate(M); o, g = dock_ok(q); wr[tid] = (o, q['dkv'], g['top'] if isinstance(g, dict) else g, g['rvt'] if isinstance(g, dict) else None)
                if tid == 'news': shot(pg, 'v244_wall_news', {'x': 0, 'y': 0, 'width': 402, 'height': q['hd'][3] if q and q['hd'] else 200})
            check(all(isinstance(v, tuple) and v[0] for v in wr.values()), f'壁紙を かえても そろう（{wr}）')
        else:
            print('  （壁紙の 絵が ないので とばす）')
        pg.set_viewport_size({'width': 820, 'height': 1180}); pg.wait_for_timeout(1200)
        qi = pg.evaluate("""() => { const b = document.getElementById('planBtn'), rv = document.getElementById('rvBtn'), r = b.getBoundingClientRect(), v = rv.getBoundingClientRect(), k = document.getElementById('kiseBtn').getBoundingClientRect();
          return { dk: b.classList.contains('dk'), pk: b.style.getPropertyValue('--pk'), w: r.width, h: r.height, pos: getComputedStyle(b).position, rv: [v.top, v.bottom], ink: r.top + r.height * 170 / 200, k: k.top, z: getComputedStyle(rv).zIndex }; }""")
        check(not qi['dk'] and qi['pk'] == '' and abs(qi['w'] - 118) <= 0.1 and abs(qi['h'] - 47) <= 0.1 and qi['pos'] == 'fixed' and qi['rv'][0] >= qi['ink'] + 1 and qi['k'] >= qi['rv'][1] + 2 and qi['z'] == '28',
              f'④ 広い 幅（820px）：前の 場所（カードの 右上・118×47・--pk なし・テロップは 札の 下・着せ替えは その 下）{qi}')
        pg.set_viewport_size({'width': 402, 'height': 874}); pg.wait_for_timeout(1200)
        q = pg.evaluate(M); o, g = dock_ok(q)
        check(o, f'④ 402px にもどすと また 上の帯の 中で そろう（{g if not o else "OK"}）')
        pg.click('#rvBtn'); pg.wait_for_function("() => { const p = document.querySelector('#tcPlan'); return p && getComputedStyle(p).display !== 'none'; }", timeout=60000); pg.wait_for_timeout(600)
        add = pg.evaluate("() => !!document.querySelector('#tcPlan [data-f=name]')")
        check(add and not errs, f'③ テロップを 押すと作戦会議の「やりたいレースを予約」の 入力（札の 上に 出しても 押せる）{errs[:1]}')
        c.close()
        c = br.new_context(viewport={'width': 402, 'height': 874}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True, is_mobile=True)
        c.add_init_script(FAKE)
        pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        boot(pg, 'TEST')
        q = pg.evaluate(M); o, g = dock_ok(q); tt = pg.evaluate("() => { const t = document.getElementById('testTag'); return !!t && t.getBoundingClientRect().height > 0; }")
        shot(pg, 'v244_test', {'x': 0, 'y': 0, 'width': 402, 'height': q['hd'][3] if q and q['hd'] else 200})
        check(o and tt and not errs, f'④ テスト版（テスト版の 印つき）も そろう（{g if not o else "OK"}）{errs[:1]}')
        c.close()
        br.close()
finally:
    srv.terminate()
    shutil.rmtree(SRV, ignore_errors=True)
print()
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
