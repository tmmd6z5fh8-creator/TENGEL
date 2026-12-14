# 第4.274版（2026.12.07-4）の テスト：思い出フィギュア ③ ロイヤルゴールデン（fg4）・④ ロイヤルフォーチュン（fg5）・⑤ 幻の馬＆神様馬（fg8）の
#   ボードの わく（縁）と うらの ビス
#   まさちゃん 2026/12/06 23:17・23:18：③④⑤ の 縁を フラットに・③④ の うらの 金の ビスを シルバーに・⑤ の ビスの 頭を まるく 自然な シルバーに
#   ① 道具（kisekae/fig/fig_rim.py・fig_screw2.py・作り直しの 手順）・fig_render.js は かえない（nrm と 赤 0 の しくみは 第4.263版の まま）
#   ② 形の データ（ios/fig_assets と アプリに 入る 軽い 版 ios/lite/fig_assets）：nrm・頂点と 三角の 数・ボードの 板は 前と 同じ・軽い 版は もとに もどる
#   ③ わく：金属／あらさ の 赤 0（頂点の 法線で 光らせる）の 所 ＝ わく だけ。色と つやが ひとつ（③④）・なめらかな グラデーション（⑤）。
#      わくの 頂点の 法線は 断面の 中（わくに そった 向きの 成分 なし）・面の 向きと 合う
#   ④ ビス：まるい 頭 4こ（球の 一部・高さ 0.45 × 半径・ふちは 板の 中・板の 4すみ）・前の 金の 頭は 板の 面まで 下げた・絵は 自然な シルバーと 十字の みぞ
#   ⑤ 描く（WebGL・軽い 版）：前から 見た わくの 帯（左右の まん中）の たての こまかい ゆれが 小さい・うらの ビス 4こが 銀色（③④ は 前は 金）
#   python3 test_v274.py    （ios/fig_assets が ない とき〈CI〉は ① だけ）
#   ※ 第4.275版から ③④⑤ の わくは 新しい 形（kisekae/fig/fig_frame.py：もとの りんかくの 断面 × 角の 丸い 四角：test_v275）→ ② の 数は 第4.275版・
#     ③ の わくの 三角は 新しい わく ＋ のこりの 古い わく（断面・法線は test_v275 で 見る）。ビス（④）と 描く（⑤）は 同じ
import base64, json, os, re, shutil, subprocess, sys, time, warnings
import numpy as np
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
sys.path.insert(0, W); sys.path.insert(0, os.path.join(W, 'kisekae')); sys.path.insert(0, os.path.join(W, 'kisekae', 'fig'))
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c:
        fails.append(label)


def done():
    print('\nぜんぶ OK' if not fails else f'\n❌ {len(fails)}こ：' + ' / '.join(fails))
    sys.exit(1 if fails else 0)


NAME = {4: '③ ロイヤルゴールデン', 5: '④ ロイヤルフォーチュン', 8: '⑤ 幻の馬＆神様馬'}
print('■ ① 道具（kisekae/fig）')
rim = open('kisekae/fig/fig_rim.py', encoding='utf8').read(); scr = open('kisekae/fig/fig_screw2.py', encoding='utf8').read()
rd = open('kisekae/fig/README.md', encoding='utf8').read(); fr = open('fig/fig_render.js', encoding='utf8').read()
check('def select(D, B, p, col):' in rim and 'def normals(D, sel, fn, area):' in rim and 'def paint(D, sel, col, nrm, mr, B, p, fn):' in rim and 'CREASE = 50.0' in rim
      and '4: dict(UIN=0.0133, RP=0.11, U=(-0.022, 0.108), V=(-0.11, 0.27), VC=0.012, TOL=0.22, GRAD=False),' in rim
      and '8: dict(UIN=0.012, RP=0.155, U=(-0.022, 0.165), V=(-0.335, 0.13), VC=0.012, TOL=0.22, GRAD=True),' in rim
      and "col[Wc] = gc; mr[Wm] = (0.0, gm[1], gm[2])" in rim and "Wn, _, _ = out['n']; nrm[Wn] = (0.5, 0.5, 1.0)" in rim,
      'fig_rim.py：わくの 三角（角の 丸い 四角の 外・わくに そって のびる 面・板と かざりは 入れない）→ 色と 金属／あらさ を ひとつに（⑤ は 3D で ぼかす）・赤 0・法線の 絵は まっすぐ')
check('def prof_normals(D, ts, B, fn, area, R3=0.05, DU=0.0025, SIG=0.001, ANG=45.0):' in rim and 'pdone, pall = prof_normals(D, np.nonzero(sel)[0], B, fn, area)' in rim
      and "nn = np.array([m[0] * g0[i, 0], m[0] * g0[i, 1], m[1]])" in rim,
      'fig_rim.py：わくの 頂点の 法線（50度 より 折れた 所は 頂点を 分ける）→ 断面で そろえる（そばを 通る わくの 三角の 向きの 平均・わくに そった 向きの 成分 0）')
check("PAR = {4: dict(mode='geo'), 5: dict(mode='geo'), 8: dict(mode='tex')}" in scr and 'HR = 0.45' in scr and 'zb + 0.0008 + Vn[:, 2] * R' in scr
      and 'SILVER, SLOT = np.array([0.74, 0.75, 0.77]), np.array([0.30, 0.31, 0.33])' in scr and 'near = nearV[T].any(1)' in scr
      and "mv = (dv < R * 1.3) & (V[:, 2] < zb - 1e-4); V[mv, 2] = zb" in scr and 'hit = onb & (np.hypot(pos[..., 0] - cx, pos[..., 1] - cy) < R * 1.25)' in scr,
      'fig_screw2.py：うらの ビス 4こ（③④：板から 出た 金の 頭 → 板の 面まで 下げる／⑤：板に 描いた 灰色 → 板の 色で ぬる）→ まるい 頭の シルバー（高さ 0.45 × 半径・ふちは 板の 中へ 0.8mm）')
check('9. **第4.274版：' in rd and 'python3 kisekae/fig/fig_rim.py <作業フォルダ> out out274r $n' in rd and 'python3 kisekae/fig/fig_screw2.py <作業フォルダ> out274r out274 $n' in rd
      and 'python3 kisekae/fig/collect_assets.py <作業フォルダ> ios/fig_assets --only $n --sub out274' in rd and 'test_v274.py' in rd,
      'kisekae/fig/README.md：作り直しの 手順（9. 第4.274版）')
check("'if(!bd&&uVN>0.5){n=normalize(mix(n,normalize(vN),clamp(1.0-mr.r,0.0,1.0)));}'" in fr and "nrm: L.nrm ? buf(new Int8Array(bin, L.nrm[0], meta.v * 3)) : null" in fr,
      'fig_render.js：そのまま（nrm の ある 形は 金属／あらさ の 赤 0 の 所を 頂点の 法線で 光らせる：第4.263版の しくみ）')

from assets_dir import adir
FULL = os.path.join(W, 'ios', 'fig_assets')
if not os.path.isfile(os.path.join(FULL, 'fg4.json')):
    print('※ 思い出フィギュアの 形と 絵（ios/fig_assets）が ないので ① だけ'); done()
LITE = adir('fig_assets')
import lite_assets as LA
import fig_rim as FR
from PIL import Image
from scipy import ndimage as nd


def load(d, n):
    m = json.load(open(os.path.join(d, f'fg{n}.json'), encoding='utf8')); raw = LA.unpack_idx(open(os.path.join(d, f'fg{n}.bin'), 'rb').read()); L = m['layout']; v, i = m['v'], m['i']
    P = np.array(m['qo']) + np.frombuffer(raw, np.uint16, v * 3, L['pos'][0]).reshape(-1, 3) / 65535.0 * np.array(m['qs'])
    UV = np.frombuffer(raw, np.uint16, v * 2, L['uv'][0]).reshape(-1, 2) / 65535.0
    N = np.frombuffer(raw, np.int8, v * 3, L['nrm'][0]).reshape(-1, 3) / 127.0 if 'nrm' in L else None
    I = np.frombuffer(raw, np.uint32 if m.get('idx32') else np.uint16, i, L['idx'][0]).reshape(-1, 3).astype(np.int64)
    return m, raw, P, UV, N, I


def img(d, f):
    return np.asarray(Image.open(os.path.join(d, f)).convert('RGB'))


print('■ ② 形の データ')
#   第4.275版：わくを 新しい 形に 入れかえた（頂点 69920・87980・90869／三角 83040・103040・103040 → わくの 皮を 消して 新しい わくを 足した：test_v275）
#   第4.286版：うらの 板の 三角に 板 だけの 頂点を 足した（頂点 79579・103357・102782 → 80534・104104・103342／三角は 同じ：kisekae/fig/fig_back.py・test_v286）
EXP = {4: (80534, 311277, 2292052, {'c': [0.0008, 0.9542, -0.0816], 'w': 1.23, 'h': 0.74}),
       5: (104104, 397248, 2942344, {'c': [0.0105, 0.9664, -0.189], 'w': 1.27, 'h': 0.85}),
       8: (103342, 388599, 2897844, {'c': [-0.0001, 1.0254, 0.1067], 'w': 1.21, 'h': 0.85})}
OLD = {4: (67841, 240000), 5: (85951, 300000), 8: (88709, 300000)}          # 第4.273版（nrm なし）
I274 = {4: 249120, 5: 309120, 8: 309120}                                    # 第4.274版の 三角（ビスの 頭を 足した）
FRM = {4: (4681, 25400), 5: (3224, 32600), 8: (3707, 30200)}                # 第4.275版：消した わくの 皮・新しい わくの 三角
DATA = {}
for n in (4, 5, 8):
    m, raw, P, UV, N, I = load(FULL, n); L = m['layout']; v, i, size, bd = EXP[n]
    check(list(L) == ['pos', 'uv', 'nrm', 'idx'] and m['v'] == v and m['i'] == i and m['idx32'] and L['nrm'] == [L['uv'][0] + L['uv'][1], v * 3]
          and L['idx'][0] + L['idx'][1] == len(raw) == size and m['board'] == bd and I274[n] - OLD[n][1] == 4 * 760 * 3 and i == I274[n] + 3 * (FRM[n][1] - FRM[n][0]),
          f"fg{n}.json（{NAME[n]}）：pos・uv・nrm・idx（頂点 {m['v']}・三角 {m['i'] // 3}：第4.273版 {OLD[n][1] // 3} ＋ ビスの 頭 4こ × 760 ＝ {I274[n] // 3}・"
          f"第4.275版で わくの 皮 {FRM[n][0]} → 新しい わく {FRM[n][1]}）・ボードの 板は 前と 同じ 場所")
    ln = np.linalg.norm(N, axis=1)
    check(0.98 < ln.min() and ln.max() < 1.02, f'fg{n}：頂点の 法線の 長さ 1（{ln.min():.3f}〜{ln.max():.3f}）')
    ml, rl, _, _, _, _ = load(LITE, n); lraw = open(os.path.join(LITE, f'fg{n}.bin'), 'rb').read()
    same = all(open(os.path.join(LITE, f'fg{n}{s}'), 'rb').read() == open(os.path.join(FULL, f'fg{n}{s}'), 'rb').read() for s in ('_m.webp', '_n.webp', '_ms.webp', '_ns.webp'))
    check(ml == m and lraw[:4] == b'TGIZ' and rl == raw and len(lraw) < len(raw) and same,
          f'fg{n}：軽い 版（アプリに 入る）は json が 同じ・形は 番号を 詰めた もの（{len(lraw):,} バイト）→ もどすと 同じ・金属／あらさ と 法線の 絵は 同じ')
    DATA[n] = (m, P, UV, N, I)

print('■ ③ わく（縁）')
COL = {4: (189, 125, 16), 5: (187, 137, 24)}; MRV = {4: (82, 233), 5: (89, 222)}
TRIS = {4: 5697, 5: 4616, 8: 7019}
NEWT = {4: 25400, 5: 32600, 8: 30200}       # 第4.275版：新しい わく（赤 0：断面・法線は test_v275）
for n in (4, 5, 8):
    m, P, UV, N, I = DATA[n]
    mr = img(FULL, f'fg{n}_m.webp'); col = img(FULL, f'fg{n}_c.webp').astype(np.float64); Sm, Sc = mr.shape[0], col.shape[0]
    r0 = mr[..., 0] < 128
    for x_, y_, s_ in m.get('p286', {}).values():          # 第4.286版：うらの 板の 四角（赤 0・灰色：test_v286）は わく では ない
        r0[int(y_ * Sm / 2048):int(np.ceil((y_ + s_) * Sm / 2048)), int(x_ * Sm / 2048):int(np.ceil((x_ + s_) * Sm / 2048))] = False
    gb = mr[r0][:, 1:]
    r0e = nd.binary_erosion(r0, iterations=3); up = np.repeat(np.repeat(r0e, Sc // Sm, 0), Sc // Sm, 1); c = col[up]
    if n in COL:
        ug = np.unique(gb, axis=0); med = np.median(c, 0); dev = np.abs(c - med).max(1)
        check(len(ug) == 1 and tuple(ug[0]) == MRV[n] and np.abs(med - COL[n]).max() <= 3 and np.percentile(dev, 99) < 12 and 0.04 < r0.mean() < 0.4,
              f'{NAME[n]}：わく（赤 0：絵の {r0.mean() * 100:.0f}%）の つや（あらさ・金属）が ひとつ {tuple(int(x) for x in ug[0]) if len(ug) == 1 else len(ug)}・'
              f'色が ひとつ（まん中 {tuple(int(x) for x in med)}・99% が ±{np.percentile(dev, 99):.0f} の 中：前は まだら・しみ）')
    else:
        hp = np.abs(col - np.stack([nd.gaussian_filter(col[..., k], 2) for k in range(3)], -1)).max(2)[up]
        gbm = mr[..., 1:].astype(np.float64); hm = np.abs(gbm - np.stack([nd.gaussian_filter(gbm[..., k], 2) for k in range(2)], -1)).max(2)[r0e]
        lo = np.percentile(c, 5, axis=0); hi = np.percentile(c, 95, axis=0)
        check(hp.mean() < 3 and np.percentile(hp, 99) < 20 and hm.mean() < 3 and np.percentile(hm, 99) < 25 and hi[0] - lo[0] > 30 and 0.04 < r0.mean() < 0.4,
              f'{NAME[n]}：わく（赤 0：絵の {r0.mean() * 100:.0f}%）は なめらかな グラデーション（色の こまかい ゆれ 平均 {hp.mean():.1f}・99% {np.percentile(hp, 99):.0f}・'
              f'つや 平均 {hm.mean():.1f}・99% {np.percentile(hm, 99):.0f}：前は 8.7・70・5.6・43／色の はば 赤 {lo[0]:.0f}〜{hi[0]:.0f}：左の 紫 → 右の 金 は のこす）')
    # わくの 三角（絵の 赤 0 を 読む 三角）と 頂点の 法線
    uc = UV[I].mean(1); rt = r0[np.clip((uc[:, 1] * Sm).astype(int), 0, Sm - 1), np.clip((uc[:, 0] * Sm).astype(int), 0, Sm - 1)]
    a, b_, c_ = P[I[rt, 0]], P[I[rt, 1]], P[I[rt, 2]]; fn = np.cross(b_ - a, c_ - a); ar = np.linalg.norm(fn, axis=1); ok = ar > 1e-12
    fn = fn[ok] / ar[ok, None]; vn = N[I[rt][ok]].mean(1); vn /= np.maximum(np.linalg.norm(vn, axis=1, keepdims=True), 1e-9); dt = (fn * vn).sum(1)
    aw = float((ar[ok] * (dt > 0.7)).sum() / ar[ok].sum())
    #   第4.275版：赤 0 を 読む 三角 ＝ 新しい わく（NEWT）＋ のこりの 古い わく（かざりの 下・断面の 先：第4.274版で 道具が えらんだ 三角の 一部）
    check(NEWT[n] < int(rt.sum()) < NEWT[n] + TRIS[n] and aw > 0.97,
          f'{NAME[n]}：絵の 赤 0 を 読む わくの 三角 {int(rt.sum())}（第4.275版の 新しい わく {NEWT[n]} ＋ のこりの 古い わく {int(rt.sum()) - NEWT[n]}：第4.274版で えらんだ {TRIS[n]} の 一部）・'
          f'頂点の 法線は 面の 向きと 合う（面積で {aw * 100:.1f}%）')

print('■ ④ うらの ビス')
H, RHO = 0.45, (1 + 0.45 ** 2) / (2 * 0.45)
DOMES = {}
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
for n in (4, 5, 8):
    m, P, UV, N, I = DATA[n]; bd = m['board']; cx, cy = bd['c'][0], bd['c'][1]
    a, b_, c_ = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]; fn = np.cross(b_ - a, c_ - a); ar = np.linalg.norm(fn, axis=1) / 2; fz = fn[:, 2] / np.maximum(2 * ar, 1e-12)
    C = P[I].mean(1); rect = (np.abs(C[:, 0] - cx) < bd['w'] / 2) & (np.abs(C[:, 1] - cy) < bd['h'] / 2)
    bk = np.nonzero(rect & (fz < -0.95))[0]; o = np.argsort(C[bk, 2]); cw = np.cumsum(ar[bk][o])
    zb = float(C[bk[o], 2][np.searchsorted(cw, cw[-1] / 2)])                           # うらの 板の 高さ（面積の まん中）
    # 板の まわり（うらの 板は 前の ボードより 大きい：⑤ の 下の ビスは ボードの 下の はしより 下）で 板より うしろの 頂点 → つながる かたまり（形 ぜんぶの 辺で）
    inr = (np.abs(P[:, 0] - cx) < bd['w'] / 2 + 0.15) & (np.abs(P[:, 1] - cy) < bd['h'] / 2 + 0.15); behind = inr & (P[:, 2] < zb - 0.002)
    e = np.concatenate([I[:, [0, 1]], I[:, [1, 2]]])
    G = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(P), len(P))); nc, lab = connected_components(G, directed=False)
    cnt = np.bincount(lab, minlength=nc)
    #   ビスの 頭 ＝ 小さい かたまり（100〜2000 頂点：かざりの 小さな かけらは 入れない）で、いちばん 前の 点が 板の 面（±2mm）・板の 上で 20cm より 小さい
    comps = []
    for k in np.unique(lab[behind]):
        if cnt[k] >= 2000: continue
        q = np.nonzero(lab == k)[0]
        if len(q) >= 100 and abs(float(P[q, 2].max()) - zb) < 0.002 and np.ptp(P[q, 0]) < 0.2 and np.ptp(P[q, 1]) < 0.2: comps.append(q)
    res = []
    for q in comps:
        Q = P[q]; c0 = Q[:, :2].mean(0); R = float(np.hypot(Q[:, 0] - c0[0], Q[:, 1] - c0[1]).max()); zt, zr = float(Q[:, 2].min()), float(Q[:, 2].max())
        sc = np.array([c0[0], c0[1], zr + (RHO - H) * R]); dd = np.linalg.norm(Q - sc, axis=1)
        nd_ = (N[q] * ((Q - sc) / dd[:, None])).sum(1)
        res.append(dict(n=len(q), c=c0, R=R, h=(zr - zt) / R, base=zr - zb, sph=float(np.abs(dd - RHO * R).max() / R), nrm=float(nd_.min()), q=q, tip=np.array([c0[0], c0[1], zt])))
    DOMES[n] = res
    quad = sorted((r['c'][0] > cx, r['c'][1] > cy) for r in res); Rs = [r['R'] for r in res]
    # 頭の まわり（1.3 × 半径）で 板より うしろに 出て いる ほかの 頂点（前の 金の 頭の のこり）
    mine = np.zeros(len(P), bool); mine[np.concatenate(comps) if comps else []] = True
    left = behind & ~mine; near_left = [int((left & (np.hypot(P[:, 0] - r['c'][0], P[:, 1] - r['c'][1]) < 1.3 * r['R'])).sum()) for r in res]
    check(len(res) == 4 and all(r['n'] == 401 for r in res) and quad == [(False, False), (False, True), (True, False), (True, True)]
          and all(abs(r['c'][0] - cx) > bd['w'] * 0.3 and abs(r['c'][1] - cy) > bd['h'] * 0.25 for r in res) and max(Rs) - min(Rs) < 1e-3 and not any(near_left),
          f'{NAME[n]}：うらの 板（高さ {zb - bd["c"][2]:+.4f}）の 4すみに まるい 頭 4こ（頂点 {"・".join(str(r["n"]) for r in res)}・半径 {np.mean(Rs) * 100:.2f}cm）・'
          f'頭の まわりで 板より うしろに 出て いる ほかの 頂点 {sum(near_left)}（'
          + ('前の 金の 頭は 板の 面まで 下げた）' if n != 8 else '前は 板に 描いた 平らな 灰色）'))
    check(all(abs(r['h'] - H) < 0.01 and 0.0003 < r['base'] < 0.0013 and r['sph'] < 0.01 and r['nrm'] > 0.99 for r in res),
          f'{NAME[n]}：頭は 球の 一部（高さ ÷ 半径 {"・".join(f"{r["h"]:.3f}" for r in res)}・ふちは 板の 中へ {np.mean([r["base"] for r in res]) * 1000:.1f}mm・'
          f'球から の ずれ {max(r["sph"] for r in res) * 100:.2f}%・法線は 球の 外向き〈いちばん 小さい 内積 {min(r["nrm"] for r in res):.3f}〉）')
    col = img(FULL, f'fg{n}_c.webp').astype(np.float64); S = col.shape[0]
    tq = np.nonzero(np.isin(I, np.concatenate([r['q'] for r in res])).all(1))[0]; u = UV[I[tq]].mean(1)
    cc = col[np.clip((u[:, 1] * S).astype(int), 0, S - 1), np.clip((u[:, 0] * S).astype(int), 0, S - 1)]
    mx, mn = cc.max(1), cc.min(1); lum = cc @ [0.299, 0.587, 0.114]
    sil = (mx - mn < 18) & (lum > 140); slot = (mx - mn < 18) & (lum < 100); gold = (cc[:, 0] > cc[:, 1] * 1.15) & (cc[:, 0] > cc[:, 2] * 1.3)
    med = np.median(cc[sil], 0) if sil.any() else np.zeros(3)
    #   第4.286版：頭の 面（まん中から 半径の 95% まで）で 見る。いちばん 外の 輪（95〜100%：板の 面から 0.5mm 以内＝板に うまる 所）は 絵の 四角の ふちを 読むので、
    #   WebP（劣化あり）の 色の にじみで 金っぽく なる 三角が ある（第4.285版から ④ で 68：見えない）
    Cq = P[I[tq]].mean(1); rrq = np.min([np.hypot(Cq[:, 0] - r['c'][0], Cq[:, 1] - r['c'][1]) / r['R'] for r in res], 0) if res else np.zeros(len(tq)); face = rrq < 0.95
    check(len(tq) == 3040 and sil.mean() > 0.6 and 0.03 < slot.mean() < 0.35 and not (gold & face).any() and np.abs(med - np.array([0.74, 0.75, 0.77]) * 255).max() < 10,
          f'{NAME[n]}：頭の 絵は 自然な シルバー（三角 {len(tq)}・銀 {sil.mean() * 100:.0f}%〈まん中 {tuple(int(x) for x in med)}〉・十字の みぞ {slot.mean() * 100:.0f}%・'
          f'頭の 面の 金 {int((gold & face).sum())}〈板に うまる ふちの 輪 {int((gold & ~face).sum())}〉）')

print('■ ⑤ 描く（WebGL・アプリに 入る 軽い 版）')
from playwright.sync_api import sync_playwright
from skimage.transform import ProjectiveTransform
SRV = os.path.join(W, 'srv_v274'); shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
shutil.copy('fig/fig_render.js', SRV)
for f in os.listdir(LITE):
    if re.fullmatch(r'fg[458][._].+', f):
        shutil.copy(os.path.join(LITE, f), SRV)
open(os.path.join(SRV, 'p.html'), 'w', encoding='utf8').write("""<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0"><canvas id="cv"></canvas><script>
const Q = new URLSearchParams(location.search), W = +Q.get('w'), H = +Q.get('h'), s = document.createElement('script');
s.src = 'fig_render.js'; document.head.appendChild(s);
s.onload = () => {
  const cv = document.getElementById('cv'); cv.width = W; cv.height = H; const R = FigGL.create(cv); let F = null;
  const prj = (VP, p) => { const x = VP[0]*p[0]+VP[4]*p[1]+VP[8]*p[2]+VP[12], y = VP[1]*p[0]+VP[5]*p[1]+VP[9]*p[2]+VP[13], w = VP[3]*p[0]+VP[7]*p[1]+VP[11]*p[2]+VP[15]; return [(x/w*0.5+0.5)*W, (0.5-y/w*0.5)*H]; };
  window.__load = async n => { F = await R.figure(n, 'l'); return true; };
  window.__shot = (yaw, pitch, zoom, pts) => {
    const cam = R.drawRoom(W, H, { F, boardT: null, yaw, pitch, zoom }), gl = R.gl, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
    let str = ''; for (let i = 0; i < px.length; i += 0x8000) str += String.fromCharCode.apply(null, px.subarray(i, i + 0x8000));
    const b = F.board;
    return { px: btoa(str), c: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => prj(cam.VP, [b.c[0] + sx * b.w / 2, b.c[1] + sy * b.h / 2, b.c[2]])), q: (pts || []).map(p => prj(cam.VP, p)) };
  };
  window.__ready = true;
};
</script></body></html>""")
PORT = 8799
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
errs = []


def shots(pw, n, views, w, h, pts=None):
    b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1)
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda x: errs.append(x.text) if x.type == 'error' else None)
    pg.goto(f'http://localhost:{PORT}/p.html?w={w}&h={h}'); pg.wait_for_function('() => window.__ready', timeout=20000); pg.evaluate(f'window.__load({n})')
    out = []
    for yaw, pitch, zoom in views:
        o = pg.evaluate('([y, p, z, q]) => window.__shot(y, p, z, q)', [yaw, pitch, zoom, pts or []])
        out.append((np.frombuffer(base64.b64decode(o['px']), np.uint8).reshape(h, w, 4)[::-1].astype(np.float64), np.array(o['c']), np.array(o['q'])))
    b.close()
    return out


def bands(im, Cz, m, n):
    """前から 見た わくの 帯（左右の まん中）：たての こまかい ゆれ（内 u 0.016〜0.045・外 u 0.045〜0.09）"""
    h, w = im.shape[:2]; bd = m['board']; cx, cy = bd['c'][0], bd['c'][1]; W2, H2 = bd['w'] / 2, bd['h'] / 2
    with warnings.catch_warnings():
        warnings.simplefilter('ignore'); T = ProjectiveTransform(); T.estimate(Cz, np.array([[cx - W2, cy - H2], [cx + W2, cy - H2], [cx + W2, cy + H2], [cx - W2, cy + H2]]))
    yy, xx = np.mgrid[0:h, 0:w]; Bp = T(np.c_[xx.ravel() + 0.5, yy.ravel() + 0.5]).reshape(h, w, 2)
    par = FR.PAR[n]; AX, AY, RP = W2 + par['UIN'] - par['RP'], H2 + par['UIN'] - par['RP'], par['RP']
    qx = np.abs(Bp[..., 0] - cx) - AX; qy = np.abs(Bp[..., 1] - cy) - AY
    u = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - RP
    side = (np.abs(Bp[..., 1] - cy) < 0.25 * bd['h']) & (np.abs(Bp[..., 0] - cx) > W2) & (im[..., 3] == 255)
    lum = im[..., :3] @ [0.299, 0.587, 0.114]; hf = np.abs(lum - nd.gaussian_filter1d(lum, 6, axis=0))
    return [float(hf[side & (u > lo) & (u < hi)].mean()) for lo, hi in ((0.016, 0.045), (0.045, 0.09))], [int((side & (u > lo) & (u < hi)).sum()) for lo, hi in ((0.016, 0.045), (0.045, 0.09))]


LIM = {4: (0.36, 1.0), 5: (0.51, 2.0), 8: (0.68, 1.9)}; BEF = {4: (0.46, 1.71), 5: (0.55, 2.38), 8: (0.84, 2.59)}      # 前（第4.273版）は はかった 数
try:
    with sync_playwright() as pw:
        for n in (4, 5, 8):
            m = DATA[n][0]
            (fz, Cz, _), = shots(pw, n, [(0, 0, 0.42)], 900, 700)
            hf, cnt = bands(fz, Cz, m, n)
            check(min(cnt) > 3000 and hf[0] < LIM[n][0] and hf[1] < LIM[n][1],
                  f'{NAME[n]}：前から 見た わくの 帯（左右の まん中）の たての こまかい ゆれ 内 {hf[0]:.2f}・外 {hf[1]:.2f}（前は {BEF[n][0]}・{BEF[n][1]}）')
            tips = [r['tip'].tolist() for r in DOMES[n]]; rim_ = [(r['tip'] + [r['R'] * 0.6, 0, 0]).tolist() for r in DOMES[n]]
            (bk, _, q), = shots(pw, n, [(180, 8, 1)], 600, 800, tips + rim_)
            lum = bk[..., :3] @ [0.299, 0.587, 0.114]; mx = bk[..., :3].max(-1); mn = bk[..., :3].min(-1); rC, gC, bC = bk[..., 0], bk[..., 1], bk[..., 2]
            silver = (mx - mn < 0.22 * mx + 6) & (lum > 90); gold = (rC > gC) & (gC > bC * 1.25) & (rC > 90) & ((rC - bC) > 0.4 * rC)
            yy, xx = np.mgrid[0:800, 0:600]; fr_ = []
            for k in range(4):
                rr = max(np.hypot(*(q[4 + k] - q[k])), 2.0); disk = np.hypot(xx + 0.5 - q[k][0], yy + 0.5 - q[k][1]) < rr
                fr_.append((int(disk.sum()), float(silver[disk].mean()), float(gold[disk].mean())))
            check(all(a_ >= 12 and s_ > 0.2 and g_ < 0.02 for a_, s_, g_ in fr_),
                  f'{NAME[n]}：うしろから 見た ビス 4こが 銀色（銀 {"・".join(f"{s_ * 100:.0f}%" for _, s_, _ in fr_)}・金 {"・".join(f"{g_ * 100:.0f}%" for _, _, g_ in fr_)}：'
                  + ('前は 金 70% くらい）' if n != 8 else '前は 平らな 灰色の 絵）'))
finally:
    srv.terminate()
check(not errs, f'ページの エラー なし（{errs[:2]}）')
shutil.rmtree(SRV, ignore_errors=True)
done()
