# 第4.263版（2026.12.05-1）の テスト：思い出フィギュア fig3（アプリの ② フローラルゴールド）の 台の ふち・ボードの わく・うらの ビス ／ トレーニングセンターの「呼ぶ」
#   まさちゃん 2026/12/05 01:03「一枚目、二枚目の赤丸のところ一部欠けてるから直して！」「三枚目、ビスなのに、ビスの模様になってない！シルバーのビスにして！」
#     「四枚目、ボードの枠がガタガタで汚い、他のフィギュアの枠みたいに綺麗に直して！」「五枚目、呼ぶをした後に、馬が強制的に横向きになるのやめて！ 呼んだら近いて、そのまま演出に変えて！」
#   ① コード：fig/fig_render.js（形の 頂点の 法線 nrm：金の 所は 頂点の 法線で 光らせる）・tc/tc_care.js（呼んだら 近づいて、横向きに 回らずに そのまま 演出）・
#      形を 作る 道具（kisekae/fig：qem.c・fig_prep.py・collect_assets.py・fig_screw.py）
#   ② 形の データ（ios/fig_assets と アプリに 入る 軽い 版 ios/lite/fig_assets の fg3）：nrm（長さ 1・面の 向きと 合う）・金の 所だけ 頂点の 法線（金属／あらさ の 赤 0）・
#      軽い 版は もとに もどる・ほかの フィギュア（fg4・fg5・fg8）は nrm なし（前と 同じ）※ 第4.264版から fg1 も nrm あり（白い 子の 体・顔：test_v264）
#      ※ 第4.274版から fg4・fg5・fg8 も nrm あり（わく・うらの ビス：test_v274）→ ここでは nrm が ある ことを 見る
#   ③ 上から 見た 台の ふち：角が まるい（前は 角を 切り落とした 形＝欠けて 見えた：曲がりが 1か所で 50°）
#   ④ 描く（WebGL・軽い 版）：うらの ビス 4つが 銀色（前は 金）・金の 板に ひびの ような 光の すじが ない・nrm の ない 形（第4.274版から fg4 の json の nrm を 消した 写し fg9・第4.264版〜第4.273版は fg4・第4.263版は fg1）は 第4.262版の fig_render.js と 同じ 絵
#   python3 test_v263.py    （ios/fig_assets が ない とき〈CI〉は ① だけ）
import base64, json, os, re, shutil, subprocess, sys, time
import numpy as np
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
sys.path.insert(0, W); sys.path.insert(0, os.path.join(W, 'kisekae'))
fails = []
OLD = '24b4e022'          # 第4.262版の 最後の コミット（fig_render.js は 頂点の 法線 なし）


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c:
        fails.append(label)


def done():
    print('\nぜんぶ OK' if not fails else f'\n❌ {len(fails)}こ：' + ' / '.join(fails))
    sys.exit(1 if fails else 0)


print('■ ① コード')
fr = open('fig/fig_render.js', encoding='utf8').read()
check('attribute vec3 aN;' in fr and 'varying vec3 vN;' in fr and 'vN=aN;' in fr and 'uniform float uMode,uEnvSpot,uVN;' in fr
      and "'if(!bd&&uVN>0.5){n=normalize(mix(n,normalize(vN),clamp(1.0-mr.r,0.0,1.0)));}'" in fr,
      'fig_render.js：頂点の 法線（aN）・金属／あらさ の 赤が 0の 所は 頂点の 法線で 光らせる（uVN：nrm の ある 形 だけ・ボードの 板は 使わない）')
check("nrm: L.nrm ? buf(new Int8Array(bin, L.nrm[0], meta.v * 3)) : null" in fr and 'function nrmOn(b) {' in fr and 'nrmOn(m.nrm);' in fr and 'nrmOn(null);' in fr
      and 'gl.vertexAttribPointer(A.aN, 3, gl.BYTE, true, 0, 0)' in fr and 'gl.vertexAttrib3f(A.aN, 0, 0, 1)' in fr and "aN: gl.getAttribLocation(prog, 'aN')" in fr,
      'fig_render.js：形の layout.nrm（−127〜127の 3バイト）を 読む・ない 形と 板・床・かげ は使わない（uVN＝0）')
tc = open('tc/tc_care.js', encoding='utf8').read()
ap = tc[tc.index('function approach(t) {'):tc.index('function camYaw() {')]
check("S.route = [[ex, ey]]; S.turnAfter = false; S.phase = 'approach'; nextLeg(t);" in ap and 'turnAfter = true' not in ap,
      'tc_care.js：呼ぶ（近づく・甘える）は 着いた あと 横向きに 回らない（前は turnAfter で横向き）')
check("BR.want.look = [camYaw() * 0.5, 0.15];" in tc and "BR.want.look = [camYaw() * 0.55, 0.05];" in tc and 'return clamp(Math.atan2(-L.R3[8], L.R3[2]) / (Math.PI / 2), -1, 1);' in tc
      and "BR.want.look = [side * 1.0, 0.32]; ev(tt, 'turn');" in tc,
      'tc_care.js：着いたらその 向きのまま 首を こちら（カメラ）へ（camYaw）・振り向く は 前のまま')
tt = open('test_tc_care.js', encoding='utf8').read()
check("for (const k of ['come', 'amae']) {" in tt and '横向きに 回らずにそのまま 動きへ' in tt and "if (BR.mode === 'turn') turned = true;" in tt,
      'test_tc_care.js：呼ぶ（近づく・甘える）＝ 奥で むこう向き → 手前へ 歩いて 来て 横向きに 回らずに うなずく／すりすり')
q = open('kisekae/fig/qem.c', encoding='utf8').read(); fp = open('kisekae/fig/fig_prep.py', encoding='utf8').read()
ca = open('kisekae/fig/collect_assets.py', encoding='utf8').read(); fs = open('kisekae/fig/fig_screw.py', encoding='utf8').read()
check('const double *UV, double uvtol, const double *pmax,' in q and 'cc > pmax[u_] * (Ar[u_] + Ar[v_])' in q and 'if (Ar) Ar[pv] += Ar[pu];' in q
      and "GE = float(os.environ.get('FIG_GOLD_EPS', '0') or 0)" in fp and "np.maximum.at(PM, pid, np.asarray(vmax, np.float64))" in fp,
      '道具：金属の 所は へらす とき 動かして よい ずれを 決める（FIG_GOLD_EPS → qem.c の pmax）')
check("if os.environ.get('FIG_VN') == '1':" in fp and "mr[..., 0] = np.where(mr[..., 2] > 0.5, 0.0, 1.0)" in fp and "**({'N': N2} if N2 is not None else {})" in fp
      and "parts.append(('nrm', np.clip(np.round(Nn * 127), -127, 127).astype(np.int8).tobytes()))" in ca and "ONLY = int(_opt('--only'))" in ca
      and 'def find_screws(D, mr, col):' in fs and 'def paint_screw(col, nrm, mr, spot, B):' in fs,
      '道具：頂点の 法線（FIG_VN・collect_assets.pyの nrm）・1体 だけ 集める（--only・--sub）・うらの ビス（fig_screw.py）')
rd = open('kisekae/fig/README.md', encoding='utf8').read()
check('6. **第4.263版：③（fig3＝アプリの ② フローラルゴールド）だけ 作り直す**' in rd and 'python3 kisekae/fig/fig_screw.py out263c/fig3' in rd and '--only 3 --sub out263c' in rd,
      'kisekae/fig/README.md：作り直しの 手順')

from assets_dir import adir
FULL = os.path.join(W, 'ios', 'fig_assets')
if not os.path.isfile(os.path.join(FULL, 'fg3.json')):
    print('※ 思い出フィギュアの 形と 絵（ios/fig_assets）が ないので ① だけ'); done()
LITE = adir('fig_assets')
import lite_assets as LA
from PIL import Image


def load(d, n):
    m = json.load(open(os.path.join(d, f'fg{n}.json'), encoding='utf8')); raw = open(os.path.join(d, f'fg{n}.bin'), 'rb').read()
    raw = LA.unpack_idx(raw); L = m['layout']; v, i = m['v'], m['i']
    P = np.array(m['qo']) + np.frombuffer(raw, np.uint16, v * 3, L['pos'][0]).reshape(-1, 3) / 65535.0 * np.array(m['qs'])
    N = np.frombuffer(raw, np.int8, v * 3, L['nrm'][0]).reshape(-1, 3) / 127.0 if 'nrm' in L else None
    I = np.frombuffer(raw, np.uint32 if m.get('idx32') else np.uint16, i, L['idx'][0]).reshape(-1, 3).astype(np.int64)
    return m, raw, P, N, I


print('■ ② 形の データ（fg3）')
m, raw, P, N, I = load(FULL, 3)
L = m['layout']
# 第4.265版：わくを 新しい 形に 入れかえた（三角 147850 → 149731・頂点 163402 → 162502：kisekae/fig/fig3_fix.py の ④）
# 第4.286版：うらの 板の 三角に 板 だけの 頂点を 足した（頂点 162502 → 163196・三角は 同じ：kisekae/fig/fig_back.py・test_v286）
check(list(L) == ['pos', 'uv', 'nrm', 'idx'] and m['v'] == 163196 and m['i'] == 449193 and m['idx32'] and L['nrm'] == [L['uv'][0] + L['uv'][1], m['v'] * 3]
      and L['idx'][0] % 4 == 0 and L['idx'][0] + L['idx'][1] == len(raw) == 3918320 and m['board'] == {'c': [0.0011, 1.2071, -0.1695], 'w': 1.3, 'h': 0.87},
      f"fg3.json：pos・uv・nrm・idx（頂点 {m['v']}・三角 {m['i'] // 3}〈第4.263版は 147850・前は 139624・第4.265版で わくを 入れかえ〉）・ボードの 板は 前と 同じ 場所")
if N is None:
    check(False, '頂点の 法線（nrm）が ない')
else:
    ln = np.linalg.norm(N, axis=1)
    a, b, c = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]
    fn = np.cross(b - a, c - a); ar = np.linalg.norm(fn, axis=1); ok = ar > 1e-10; fn = fn[ok] / ar[ok, None]
    vn = N[I[ok]].mean(1); vn /= np.maximum(np.linalg.norm(vn, axis=1, keepdims=True), 1e-9); dt = (fn * vn).sum(1); w = ar[ok]
    aw = float((w * (dt > 0)).sum() / w.sum())
    check(0.99 < ln.min() and ln.max() < 1.01 and aw > 0.95 and float(np.median(dt)) > 0.9,
          f'頂点の 法線：長さ 1（{ln.min():.3f}〜{ln.max():.3f}）・面の 向きと 合う（面積で {aw * 100:.1f}%・まん中 {float(np.median(dt)):.2f}）')
mr = np.asarray(Image.open(os.path.join(FULL, 'fg3_m.webp')).convert('RGB')); r0 = mr[..., 0] < 128; metal = mr[..., 2] > 127
pk = np.zeros(mr.shape[:2], bool); kk = mr.shape[0] / 2048
for x_, y_, s_ in m.get('p286', {}).values():          # 第4.286版：うらの 板の 四角（赤 0・金属 なし：test_v286）は のぞく
    pk[int(y_ * kk):int(np.ceil((y_ + s_) * kk)), int(x_ * kk):int(np.ceil((x_ + s_) * kk))] = True
r0 &= ~pk
check(mr.shape == (1024, 1024, 3) and not (r0 & ~metal).any() and 0.05 < r0.mean() < 0.15 and (metal & ~r0).any() and 'back' in m.get('p286', {}),
      f'金属／あらさ：赤 0（頂点の 法線で 光らせる）は 金の 所 だけ（{r0.mean() * 100:.1f}%・ビスは 法線の 絵の まま）')
oth = {}
for n in (4, 5, 8):          # 第4.264版から fg1 は nrm あり（test_v264）・第4.274版から fg4・fg5・fg8 も nrm あり（わく：test_v274）
    mm = json.load(open(os.path.join(FULL, f'fg{n}.json'), encoding='utf8'))
    oth[n] = list(mm['layout']) == ['pos', 'uv', 'nrm', 'idx'] and int(np.asarray(Image.open(os.path.join(FULL, f'fg{n}_m.webp')).convert('RGB'))[..., 0].min()) == 0
check(all(oth.values()), f'ほかの フィギュア（fg4・fg5・fg8）も 第4.274版から nrm あり・金属／あらさ の 赤 0（わく）が ある（{oth}）')
ml, rl, _, _, _ = load(LITE, 3)
lraw = open(os.path.join(LITE, 'fg3.bin'), 'rb').read()
check(LITE != FULL and ml == m and lraw[:4] == b'TGIZ' and rl == raw and len(lraw) < len(raw)
      and open(os.path.join(LITE, 'fg3_m.webp'), 'rb').read() == open(os.path.join(FULL, 'fg3_m.webp'), 'rb').read(),
      f'軽い 版（アプリに 入る）：fg3.json は同じ・形は 三角の 番号を 詰めた もの（{len(lraw):,} バイト）→ もどすと 同じ・金属／あらさ は同じ')

print('■ ③ 上から 見た 台の ふち（角が まるい ＝ 欠けて いない）')
from PIL import ImageDraw
from scipy import ndimage as nd
from skimage import measure
_, _, P, _, I = load(LITE, 3)
S = 800; t = I[P[I][:, :, 1].max(1) < 0.14]        # 台（高さ 0.13 の 上の 面 まで）の 三角
x0, z0 = P[:, 0].min(), P[:, 2].min(); k = (S - 20) / (P[:, 0].max() - x0)
im = Image.new('L', (S, int((P[:, 2].max() - z0) * k) + 20)); dr = ImageDraw.Draw(im); X = (P[:, 0] - x0) * k + 10; Z = (P[:, 2] - z0) * k + 10
for p0, p1, p2 in t:
    dr.polygon([(X[p0], Z[p0]), (X[p1], Z[p1]), (X[p2], Z[p2])], fill=255)
msk = nd.binary_fill_holes(np.asarray(im) > 0); lab, nl = nd.label(msk); msk = lab == (np.argmax(np.bincount(lab.ravel())[1:]) + 1)
cs = max(measure.find_contours(msk.astype(float), 0.5), key=len)
dd = np.r_[0, np.cumsum(np.hypot(*np.diff(cs, axis=0).T))]; ss = np.arange(0, dd[-1], 1.0)
rr = np.c_[np.interp(ss, dd, cs[:, 0]), np.interp(ss, dd, cs[:, 1])]; K = 8; rr = np.r_[rr[-K:], rr, rr[:K]]
v1 = rr[K:-K] - rr[:-2 * K]; v2 = rr[2 * K:] - rr[K:-K]
turn = np.degrees(np.abs(np.arctan2(v1[:, 0] * v2[:, 1] - v1[:, 1] * v2[:, 0], (v1 * v2).sum(1))))
check(len(t) > 1000 and turn.max() < 30 and int((turn > 20).sum()) <= 3 and msk.sum() > 253000,
      f'台の ふちの 曲がり：8点 ごとに いちばん {turn.max():.0f}°（前は 50°：角を 切り落とした 形）・20° より 大きい 所 {int((turn > 20).sum())}（前は 49）・面積 {int(msk.sum()):,}（前は 249,322）')

print('■ ④ 描く（WebGL・アプリに 入る 軽い 版）')
from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v263'); shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
shutil.copy('fig/fig_render.js', SRV)
open(os.path.join(SRV, 'fig_render_old.js'), 'w', encoding='utf8').write(subprocess.run(['git', 'show', f'{OLD}:./fig/fig_render.js'], capture_output=True, text=True, check=True).stdout)
for f in os.listdir(LITE):
    if re.fullmatch(r'fg[34][._].+', f):
        shutil.copy(os.path.join(LITE, f), SRV)
    if re.fullmatch(r'fg4[._].+', f) and f != 'fg4.json':          # 第4.274版：fg4 にも nrm が ついた ので「nrm の ない 形」は nrm を 消した 写し（fg9）で 見る
        shutil.copy(os.path.join(LITE, f), os.path.join(SRV, 'fg9' + f[3:]))
m9 = json.load(open(os.path.join(LITE, 'fg4.json'), encoding='utf8')); del m9['layout']['nrm']
json.dump(m9, open(os.path.join(SRV, 'fg9.json'), 'w', encoding='utf8'))
open(os.path.join(SRV, 'p.html'), 'w', encoding='utf8').write("""<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0"><canvas id="cv"></canvas><script>
const Q = new URLSearchParams(location.search), W = +Q.get('w'), H = +Q.get('h'), s = document.createElement('script');
s.src = Q.get('r') === 'old' ? 'fig_render_old.js' : 'fig_render.js'; document.head.appendChild(s);
s.onload = () => {
  const cv = document.getElementById('cv'); cv.width = W; cv.height = H; const R = FigGL.create(cv); let F = null;
  const prj = (VP, p) => { const x = VP[0]*p[0]+VP[4]*p[1]+VP[8]*p[2]+VP[12], y = VP[1]*p[0]+VP[5]*p[1]+VP[9]*p[2]+VP[13], w = VP[3]*p[0]+VP[7]*p[1]+VP[11]*p[2]+VP[15]; return [(x/w*0.5+0.5)*W, (0.5-y/w*0.5)*H]; };
  window.__load = async n => { F = await R.figure(n, 'l'); return true; };
  window.__shot = (yaw, pitch, zoom) => {
    const cam = R.drawRoom(W, H, { F, boardT: null, yaw, pitch, zoom }), gl = R.gl, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
    let str = ''; for (let i = 0; i < px.length; i += 0x8000) str += String.fromCharCode.apply(null, px.subarray(i, i + 0x8000));
    const b = F.board; return { px: btoa(str), c: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => prj(cam.VP, [b.c[0] + sx * b.w / 2, b.c[1] + sy * b.h / 2, b.c[2]])) };
  };
  window.__ready = true;
};
</script></body></html>""")
PORT = 8797
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
errs = []


def shots(pw, n, views, w, h, r='new'):
    b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1)
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda x: errs.append(x.text) if x.type == 'error' else None)
    pg.goto(f'http://localhost:{PORT}/p.html?w={w}&h={h}&r={r}'); pg.wait_for_function('() => window.__ready', timeout=20000); pg.evaluate(f'window.__load({n})')
    out = []
    for yaw, pitch, zoom in views:
        o = pg.evaluate(f'window.__shot({yaw},{pitch},{zoom})')
        out.append((np.frombuffer(base64.b64decode(o['px']), np.uint8).reshape(h, w, 4)[::-1].astype(np.float64), np.array(o['c'])))
    b.close()
    return out


try:
    with sync_playwright() as pw:
        (bk, Cb), = shots(pw, 3, [(180, 8, 1)], 600, 800)
        lum = bk[..., :3] @ [0.299, 0.587, 0.114]; mx = bk[..., :3].max(-1); mn = bk[..., :3].min(-1); rC, gC, bC = bk[..., 0], bk[..., 1], bk[..., 2]
        dark = (bk[..., 3] == 255) & (lum < 40); lab, nl = nd.label(dark); cc = Cb.mean(0); pan = lab == lab[int(cc[1]), int(cc[0])]
        inside = nd.binary_fill_holes(pan) & ~pan; lab2, n2 = nd.label(inside)
        silver = (mx - mn < 0.22 * mx + 6) & (lum > 90); gold = (rC > gC) & (gC > bC * 1.25) & (rC > 90) & ((rC - bC) > 0.4 * rC)
        blobs = []
        for i in range(1, n2 + 1):
            bl = lab2 == i
            if bl.sum() >= 100:
                yx = np.argwhere(bl).mean(0); blobs.append((int(bl.sum()), (silver & bl).sum() / bl.sum(), (gold & bl).sum() / bl.sum(), yx[1] - cc[0], yx[0] - cc[1]))
        quad = sorted((x > 0, y > 0) for _, _, _, x, y in blobs)
        check(pan.sum() > 30000 and len(blobs) == 4 and quad == [(False, False), (False, True), (True, False), (True, True)] and all(s > 0.3 and g < 0.02 for _, s, g, _, _ in blobs),
              f'うら：黒い 板の 中の ビス {len(blobs)}こ（4すみ）が 銀色（銀 {"・".join(f"{s * 100:.0f}%" for _, s, _, _, _ in blobs)}・金 {"・".join(f"{g * 100:.0f}%" for _, _, g, _, _ in blobs)}：前は 金 70% くらい）')
        (fz, Cz), = shots(pw, 3, [(0, 0, 0.42)], 900, 700)
        from matplotlib.path import Path
        lz = fz[..., :3] @ [0.299, 0.587, 0.114]; rC, gC, bC = fz[..., 0], fz[..., 1], fz[..., 2]
        goldz = (rC > gC) & (gC > bC * 1.2) & (rC > 60) & (fz[..., 3] == 255) & ((rC - bC) > 0.35 * rC)
        yy, xx = np.mgrid[0:700, 0:900]; c0 = Cz.mean(0)
        plate = Path(c0 + (Cz - c0) * 0.85).contains_points(np.c_[xx.ravel() + 0.5, yy.ravel() + 0.5]).reshape(700, 900) & goldz
        hf = np.abs(lz - nd.gaussian_filter(lz, 1.5))[plate]
        check(plate.sum() > 100000 and hf.mean() < 0.2 and np.percentile(hf, 99) < 2,
              f'金の 板（ボードの 下・字の ないとき）に ひびの ような 光の すじが ない（こまかい ゆれ 平均 {hf.mean():.2f}・99% {np.percentile(hf, 99):.1f}：前は 0.37・6.1）')
        V1 = [(0, 8, 1), (-35, 4, 1), (180, 8, 1)]
        new1 = shots(pw, 9, V1, 600, 800); old1 = shots(pw, 9, V1, 600, 800, 'old')
        dmax = max(float(np.abs(x[0] - y[0]).max()) for x, y in zip(new1, old1)); fill = min(float((x[0][..., 3] == 255).mean()) for x in new1)
        check(dmax == 0 and fill > 0.1, f'nrm の ない 形（fg4 の json の nrm を 消した 写し fg9）は 第4.262版の fig_render.js と同じ 絵（3方向・いちばん大きい ちがい {dmax:.0f}）')
finally:
    srv.terminate()
check(not errs, f'ページの エラー なし（{errs[:2]}）')
shutil.rmtree(SRV, ignore_errors=True)
done()
