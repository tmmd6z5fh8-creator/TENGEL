# 第4.264版：思い出フィギュア ③（fig3＝アプリの ② フローラルゴールド）の 直し（まさちゃん 2026/12/05 09:34）
#   「一枚目と二枚目の赤丸大理石のところに金の線が入ってるから直して！ 三枚目、縁の表面がガタガタだから綺麗にして！」
#   ① 大理石の 台（ブロック）の 4つの 角の 金の 線 → 大理石：角の まわりの 線（角の 丸い 四角）に そって、角から はなれた 所の 大理石を 写す
#      （色の 絵・金属／あらさ の 絵。島の すぐ 外 3点 まで：絵を なめらかに 読む とき まざる）
#   ② ボードの 金の わく（前の 半分）を 角の 丸い 四角の 形（内の かべ・内の 丸み・上の 面・外の 丸み・外の かべ）に そろえる・頂点の 法線も 形から
#      （うすい 皮の 内がわの 面は 形の すぐ 内へ：外の 面を 内へ そろえた ので、そのままだと 外に はみ出して 黒い すじに 見える）
#   ③ そろえた わくの 金の 色・あらさを ひとつに（まだらを なくす）
#   python3 kisekae/fig/fig3_fix.py <作業フォルダ> [もと out263c] [出す out264]
#     もと：<作業フォルダ>/<もと>/fig3.*（第4.263版：README の 6）→ 出す：<作業フォルダ>/<出す>/fig3.*
#     → python3 kisekae/fig/collect_assets.py <作業フォルダ> ios/fig_assets --only 3 --sub <出す> → python3 kisekae/lite_assets.py
#   ④ 第4.265版（まさちゃん 2026/12/06 00:04「一枚目、赤線のところやっぱりガタガタしてる！フラットに綺麗にして！」）：
#      わくの 皮の 三角は 7割が 金属で ない（金色の 絵・法線の 絵の でこぼこ・へらした 三角の 折れ）→ わくを 新しい 形に 入れかえる。
#      角の 丸い 四角（角 32 こまに 分ける）× 断面（内の かべ・内の 丸み 10・上の 面・外の 丸み 10・外の かべ）・頂点の 法線は 形から・金の 色は 絵の あいた 所の 48×48
#      （赤 0＝頂点の 法線・あらさ・金属は わくの 金属の 所の まん中）。もとの わくの 皮（形から 0.008 の 中・金色）は 消す・ふれて いた 花や 葉の 頂点は 形の 内へ 0.002
#   python3 kisekae/fig/fig3_fix.py <作業フォルダ> out264 out265 --shell     # ④ だけ（第4.264版の 出来上がりから）
import colorsys, json, os, shutil, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fig_paint as FPa

# 大理石の 台（ブロック）：上から 見て 角の 丸い 四角（まん中・半分の はば・角の 丸み）と 高さ（test_v264 も 使う）
MARBLE = dict(cx=-0.0153, cz=-0.0284, hx=0.8393, hz=0.1700, r=0.035, y0=0.10, y1=0.345)


# ---------- ① 大理石の 角の 金の 線 ----------
def marble(base):
    D, col, nrm, mr = FPa.load(base)
    BOX = MARBLE
    a, b, r = BOX['hx'] - BOX['r'], BOX['hz'] - BOX['r'], BOX['r']
    # まわりの 線（角の 丸い 四角）を 細かい 点で：右の 面 → 右手前の 角 → 手前の 面 → 左手前の 角 → 左の 面 → 左奥の 角 → 奥の 面 → 右奥の 角
    pts, arcs = [], []
    def seg(p0, p1, n=800): pts.extend(np.linspace(p0, p1, n, endpoint=False))
    def arc(c, a0, a1, n=200):
        t = np.linspace(a0, a1, n, endpoint=False); arcs.append(len(pts) + n // 2); pts.extend(np.stack([c[0] + r * np.cos(t), c[1] + r * np.sin(t)], 1))
    cx, cz = BOX['cx'], BOX['cz']
    seg([cx + a + r, cz - b], [cx + a + r, cz + b]); arc([cx + a, cz + b], 0, np.pi / 2)
    seg([cx + a, cz + b + r], [cx - a, cz + b + r]); arc([cx - a, cz + b], np.pi / 2, np.pi)
    seg([cx - a - r, cz + b], [cx - a - r, cz - b]); arc([cx - a, cz - b], np.pi, 1.5 * np.pi)
    seg([cx - a, cz - b - r], [cx + a, cz - b - r]); arc([cx + a, cz - b], 1.5 * np.pi, 2 * np.pi)
    pts = np.array(pts); sl = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.r_[pts, pts[:1]], axis=0), axis=1))]; PER = sl[-1]; sl = sl[:-1]
    SC = sl[arcs]                                 # 角の まん中の s
    otree = cKDTree(pts)
    CC = np.array([[cx + sx * a, cz + sz * b] for sx in (-1, 1) for sz in (-1, 1)])

    def sel(S, col_s, mr_s):
        pos, fn, tid, cov = FPa.texmaps(D, S)
        dt, (iy, ix) = nd.distance_transform_edt(~cov, return_indices=True)      # 島の すぐ 外（3点まで）も となりの 島の 中の 点と 同じ 場所 と みる
        pos, fn, cov = pos[iy, ix], fn[iy, ix], dt <= 3
        x, y, z = pos[..., 0], pos[..., 1], pos[..., 2]
        dd, oi = otree.query(np.stack([x.ravel(), z.ravel()], 1)); dd = dd.reshape(x.shape); oi = oi.reshape(x.shape)
        dcor = np.sqrt(((np.stack([x, z], -1)[..., None, :] - CC) ** 2).sum(-1)).min(-1)      # 角の 丸みの まん中から の きょり
        W = cov & ((np.abs(fn[..., 1]) < 0.5) | (y < 0.16) | (dcor < 0.07)) & (y > BOX['y0']) & (y < BOX['y1']) & (dd < 0.03)      # 下の 足もと・角の ななめの 三角も
        rr, gg, bb = col_s[..., 0], col_s[..., 1], col_s[..., 2]
        goldc = ((rr - bb > 0.30) & (gg - bb > 0.20) & (rr > 0.5)) | ((gg - bb > 0.06) & (rr > 0.45) & (dcor < 0.08))      # 金・角の 近くの 黄みの ある 色（大理石は ピンク：緑 ≒ 青）
        G = W & (goldc | (mr_s[..., 2] > 0.5))
        G = nd.binary_dilation(G, iterations=2) & W
        return pos, W, G, sl[oi]

    def wrap(s): return (s + PER / 2) % PER - PER / 2

    def fix(S, img_list, mr_s, col_s, label):
        pos, W, G, s = sel(S, col_s, mr_s)
        sG = s[G]; dc = wrap(sG[:, None] - SC[None]); k = np.argmin(np.abs(dc), 1); off = dc[np.arange(len(sG)), k]
        near = np.abs(off) <= 0.10                 # 角から 0.1 まで（上の 金の ふちの すぐ 下の にじみ は のこす）
        gy, gx = np.nonzero(G); G = np.zeros_like(G); G[gy[near], gx[near]] = True; sG, k, off = sG[near], k[near], off[near]
        ext = [np.abs(off[(k == j) & (off < 0)]).max(initial=0) for j in range(4)], [off[(k == j) & (off > 0)].max(initial=0) for j in range(4)]
        w = max(max(ext[0]), max(ext[1])) + 0.012
        s2 = (sG + np.where(off >= 0, 1, -1) * w) % PER
        q = np.interp(s2, np.r_[sl, PER], np.r_[pts[:, 0], pts[0, 0]]), np.interp(s2, np.r_[sl, PER], np.r_[pts[:, 1], pts[0, 1]])
        Q = np.stack([q[0], pos[G][:, 1], q[1]], 1)
        src = W & ~G
        d, i = FPa.nearest(pos[src], Q)
        ys, xs = np.nonzero(G); sy, sx = np.nonzero(src)
        for im in img_list: im[ys, xs] = im[sy[i], sx[i]]
        print(label, 'texels', G.sum(), 'shift', round(w, 3), 'src dist p50/p95/max', np.percentile(d, [50, 95]).round(4), d.max().round(4))
        return G
    S = col.shape[0]
    mr2 = np.asarray(Image.fromarray((mr * 255 + 0.5).astype(np.uint8)).resize((S, S), Image.NEAREST), np.float32) / 255
    fix(S, [col], mr2, col, 'color')
    Sm = mr.shape[0]
    colm = np.asarray(Image.fromarray((col * 255 + 0.5).astype(np.uint8)).resize((Sm, Sm), Image.BOX), np.float32) / 255
    Gm = fix(Sm, [mr], mr, colm, 'metal/rough')
    mr[Gm, 2] = 0.0; mr[Gm, 0] = 1.0          # 金属 なし・法線の 絵で 光らせる（金の 所 だけ 頂点の 法線）
    FPa.save(base, D, col, nrm, mr)


# ---------- ② ボードの わくの 形（角の 丸い 四角 × 断面）----------
UIN, RP = 0.0072, 0.138                       # わくの 内の かべの 位置（板の ふちから）・角の 丸み
VT, WT, R1, R2 = 0.1725, 0.0599, 0.0130, 0.0149   # 高さ・はば・内の 丸み・外の 丸み（元の 形の 点から あてた）
BD = {}


def board(base):
    bd = json.load(open(base + '_board.json')); BD.update(cxb=bd['c'][0], cyb=bd['c'][1], czb=bd['c'][2], hw=bd['w'] / 2, hh=bd['h'] / 2)
    BD['AX'], BD['AY'] = BD['hw'] + UIN - RP, BD['hh'] + UIN - RP


def sdf(P):
    dx, dy = P[:, 0] - BD['cxb'], P[:, 1] - BD['cyb']
    qx, qy = np.abs(dx) - BD['AX'], np.abs(dy) - BD['AY']
    d = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - RP
    gx = np.where(qx > 0, np.maximum(qx, 0), 0) * np.sign(dx); gy = np.where(qy > 0, np.maximum(qy, 0), 0) * np.sign(dy)      # 外向きの 向き（xy）
    both = (qx > 0) & (qy > 0)
    gx = np.where(both, gx, np.where(qx >= qy, np.sign(dx), 0.0)); gy = np.where(both, gy, np.where(qy > qx, np.sign(dy), 0.0))
    g = np.stack([gx, gy], 1); g /= np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-12)
    return d, g


def nearest_prof(u, v):
    """いちばん 近い 形の 点（u, v）と その 向き（nu, nv）・きょり"""
    cand = []
    vv = np.clip(v, 0.004, VT - R1); cand.append((np.zeros_like(u), vv, -np.ones_like(u), np.zeros_like(u)))      # 内の かべ u=0
    c = np.array([R1, VT - R1]); a = np.arctan2(v - c[1], u - c[0]); a = np.clip(a, np.pi / 2, np.pi)                 # 内の 丸み
    cand.append((c[0] + R1 * np.cos(a), c[1] + R1 * np.sin(a), np.cos(a), np.sin(a)))
    uu = np.clip(u, R1, WT - R2); cand.append((uu, np.full_like(u, VT), np.zeros_like(u), np.ones_like(u)))          # 上の 面 v=VT
    c = np.array([WT - R2, VT - R2]); a = np.arctan2(v - c[1], u - c[0]); a = np.clip(a, 0, np.pi / 2)                # 外の 丸み
    cand.append((c[0] + R2 * np.cos(a), c[1] + R2 * np.sin(a), np.cos(a), np.sin(a)))
    vv = np.clip(v, 0.0, VT - R2); cand.append((np.full_like(u, WT), vv, np.ones_like(u), np.zeros_like(u)))         # 外の かべ u=WT
    pu = np.stack([c_[0] for c_ in cand]); pv = np.stack([c_[1] for c_ in cand]); nu = np.stack([c_[2] for c_ in cand]); nv = np.stack([c_[3] for c_ in cand])
    dist = np.hypot(pu - u, pv - v); k = np.argmin(dist, 0); i = np.arange(len(u))
    return pu[k, i], pv[k, i], nu[k, i], nv[k, i], dist[k, i]


def snap(base):
    D, col, nrm, mr = FPa.load(base)
    V, T, UVc = D['V'].astype(np.float64), D['T'], D['UVc'].astype(np.float64); N = D['N'].astype(np.float64)
    cxb, cyb, czb, hw, hh = BD['cxb'], BD['cyb'], BD['czb'], BD['hw'], BD['hh']
    S = mr.shape[0]; uc = UVc.mean(1)
    tm = mr[np.clip((uc[:, 1] * S).astype(int), 0, S - 1), np.clip((uc[:, 0] * S).astype(int), 0, S - 1), 2] > 0.5
    vm = np.zeros(len(V), bool); vm[T[tm].ravel()] = True
    box = (np.abs(V[:, 0] - cxb) < hw + 0.25) & (np.abs(V[:, 1] - cyb) < hh + 0.25)
    up, g = sdf(V); vz = V[:, 2] - czb
    pu, pv, nu, nv, dist = nearest_prof(up, vz)
    n3 = np.stack([nu * g[:, 0], nu * g[:, 1], nv], 1); n3 /= np.maximum(np.linalg.norm(n3, axis=1, keepdims=True), 1e-12)
    agree = (N * n3).sum(1) / np.maximum(np.linalg.norm(N, axis=1), 1e-12)
    ok = vm & box & (dist < 0.02) & (agree > 0.5) & (vz > 0.003)
    key = np.round(V * 1e6).astype(np.int64); _, grp = np.unique(key, axis=0, return_inverse=True); grp = grp.ravel()      # 同じ 場所の 頂点は いっしょに
    gok = np.zeros(grp.max() + 1, bool); np.logical_or.at(gok, grp, ok); ok = gok[grp] & box & (dist < 0.02) & (vz > 0.003)
    back = vm & box & (dist < 0.02) & (agree < -0.5) & (vz > 0.003) & ~ok
    gb = np.zeros(grp.max() + 1, bool); np.logical_or.at(gb, grp, back); back = gb[grp] & box & (dist < 0.02) & (vz > 0.003) & ~ok
    IN = 0.003
    newP = V.copy()
    newP[ok, 0] = V[ok, 0] + (pu[ok] - up[ok]) * g[ok, 0]; newP[ok, 1] = V[ok, 1] + (pu[ok] - up[ok]) * g[ok, 1]; newP[ok, 2] = czb + pv[ok]
    tu, tv = pu[back] - IN * nu[back], pv[back] - IN * nv[back]
    newP[back, 0] = V[back, 0] + (tu - up[back]) * g[back, 0]; newP[back, 1] = V[back, 1] + (tu - up[back]) * g[back, 1]; newP[back, 2] = czb + tv
    mv = np.linalg.norm(newP - V, axis=1)
    print('snap verts', ok.sum(), 'inner-side', back.sum(), 'move p50/p95/max', np.percentile(mv[ok], [50, 95]).round(4), mv[ok].max().round(4))
    D['V'] = newP.astype(D['V'].dtype); N2 = N.copy(); N2[ok] = n3[ok]; N2[back] = -n3[back]; D['N'] = N2.astype(D['N'].dtype)
    FPa.save(base, D, col, nrm, mr)


# ---------- ③ わくの 金の 色・あらさを ひとつに ----------
def albedo(base):
    D, col, nrm, mr = FPa.load(base)
    def frame_mask(S, metal_img):
        pos, fn, tid, cov = FPa.texmaps(D, S)
        dt, (iy, ix) = nd.distance_transform_edt(~cov, return_indices=True); pos, cov = pos[iy, ix], dt <= 3
        P = pos.reshape(-1, 3); up, g = sdf(P); vz = P[:, 2] - BD['czb']
        pu, pv, nu, nv, dist = nearest_prof(up, vz)
        box = (np.abs(P[:, 0] - BD['cxb']) < BD['hw'] + 0.25) & (np.abs(P[:, 1] - BD['cyb']) < BD['hh'] + 0.25)
        on = (dist < 0.004) & box & (vz > 0.003)
        return on.reshape(S, S) & cov & (metal_img > 0.5)
    S = col.shape[0]
    mrS = np.asarray(Image.fromarray((mr * 255 + 0.5).astype(np.uint8)).resize((S, S), Image.NEAREST), np.float32) / 255
    F = frame_mask(S, mrS[..., 2]); Fm = frame_mask(mr.shape[0], mr[..., 2])
    print('frame texels', F.sum(), 'color', np.median(col[F], 0).round(3), 'rough', np.median(mr[Fm][:, 1]).round(3))
    col[F] = np.median(col[F], 0); mr[Fm, 1] = np.median(mr[Fm][:, 1])
    FPa.save(base, D, col, nrm, mr)


# ---------- ④ わくを 新しい 形に 入れかえる（第4.265版）----------
SH = dict(V0=-0.004, V1=0.020, EPS=0.0003, MB=0.008, IN=0.002, K=32, B=48)      # 内の かべの 下（板の 下へ）・外の かべの 下・形の 外へ・皮の はば・内へ・角の こま・金の 場所


def solid(u, v):
    """わくの 断面の 中（上の 2つの 角は 丸い）"""
    VT_, WT_ = VT, WT
    ins = (u > 0) & (u < WT_) & (v > SH['V0']) & (v < VT_)
    c1 = (u < R1) & (v > VT_ - R1) & (np.hypot(u - R1, v - (VT_ - R1)) > R1)
    c2 = (u > WT_ - R2) & (v > VT_ - R2) & (np.hypot(u - (WT_ - R2), v - (VT_ - R2)) > R2)
    return ins & ~(c1 | c2)


def frame_mesh():
    """新しい わく：頂点（NP×NQ×3）・頂点の 法線・三角（外から 見て 左回り：面の 向きが 法線と 同じ）と 三角の 角ごとの (i, j)"""
    prof = [(0.0, SH['V0'], -1.0, 0.0)]
    for a in np.linspace(np.pi, np.pi / 2, 11): prof.append((R1 + R1 * np.cos(a), VT - R1 + R1 * np.sin(a), np.cos(a), np.sin(a)))
    for a in np.linspace(np.pi / 2, 0, 11): prof.append((WT - R2 + R2 * np.cos(a), VT - R2 + R2 * np.sin(a), np.cos(a), np.sin(a)))
    prof.append((WT, SH['V1'], 1.0, 0.0)); prof = np.array(prof)
    prof[:, 0] += SH['EPS'] * prof[:, 2]; prof[:, 1] += SH['EPS'] * prof[:, 3]
    path = [(cxs * BD['AX'], cys * BD['AY'], np.cos(a), np.sin(a))
            for cxs, cys, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in np.radians(np.linspace(a0, a0 + 90, SH['K'] + 1))]
    path = np.array(path); NP, NQ = len(path), len(prof)
    r = RP + prof[:, 0]
    Vn = np.stack([BD['cxb'] + path[:, None, 0] + r[None] * path[:, None, 2], BD['cyb'] + path[:, None, 1] + r[None] * path[:, None, 3], np.broadcast_to(BD['czb'] + prof[None, :, 1], (NP, NQ))], -1)
    Nn = np.stack([prof[None, :, 2] * path[:, None, 2], prof[None, :, 2] * path[:, None, 3], np.broadcast_to(prof[None, :, 3], (NP, NQ))], -1)
    ij = []
    for i in range(NP):
        for j in range(NQ - 1):
            ij += [((i, j), (i + 1, j + 1), (i + 1, j)), ((i, j), (i, j + 1), (i + 1, j + 1))]
    ij = np.array(ij)                                                     # 三角 × 角 × (i, j)：i は NP まで（まわりの さいごは 0 に もどる）
    tris = (ij[..., 0] % NP) * NQ + ij[..., 1]
    P = Vn.reshape(-1, 3)[tris]; fnn = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0])
    flip = (fnn * Nn.reshape(-1, 3)[tris[:, 0]]).sum(1) < 0
    tris[flip] = tris[flip][:, [0, 2, 1]]; ij[flip] = ij[flip][:, [0, 2, 1]]
    return Vn.reshape(-1, 3), Nn.reshape(-1, 3), tris, ij, NP, NQ


def shell(base):
    D, col, nrm, mr = FPa.load(base)
    V = D['V'].astype(np.float64); T = D['T']; UVc = D['UVc'].astype(np.float64); N = D['N'].astype(np.float64)
    S, S2 = mr.shape[0], col.shape[0]; uc = UVc.mean(1)
    mrt = mr[np.clip((uc[:, 1] * S).astype(int), 0, S - 1), np.clip((uc[:, 0] * S).astype(int), 0, S - 1)]
    colt = col[np.clip((uc[:, 1] * S2).astype(int), 0, S2 - 1), np.clip((uc[:, 0] * S2).astype(int), 0, S2 - 1)]
    metal_t = mrt[:, 2] > 0.5
    up, g = sdf(V); vz = V[:, 2] - BD['czb']
    pu, pv, nu, nv, dist = nearest_prof(up, vz)
    box = (np.abs(V[:, 0] - BD['cxb']) < BD['hw'] + 0.25) & (np.abs(V[:, 1] - BD['cyb']) < BD['hh'] + 0.25)
    band = box & (vz > -0.003) & (solid(up, vz) | (dist < SH['MB']))        # わくの 皮（形から 0.008 の 中）と 中
    plate = (np.abs(FPa.face_normals(D)[:, 2]) > 0.9) & (vz[T].mean(1) < 0.01)  # ボードの 板（平らな 面）は のこす
    hsv = np.array([colorsys.rgb_to_hsv(*c_) for c_ in colt]); h = hsv[:, 0] * 360; sa = hsv[:, 1]
    leaf = ((h >= 60) & (h < 170) & (sa > 0.2)) | (((h >= 290) | (h < 15)) & (sa > 0.15))   # 葉の みどり・花の ピンク
    triband = band[T].all(1) & ~plate
    dele = triband & (metal_t | ~leaf)                                      # わくの 皮（金色）は 消す
    keep = ~dele
    used = np.zeros(len(V), bool); used[T[keep].ravel()] = True
    mv = used & band & (vz > 0.002)                                         # のこす 三角（ふれて いた 花・葉）の 頂点 → 形の 内へ
    tu, tv = pu[mv] - SH['IN'] * nu[mv], pv[mv] - SH['IN'] * nv[mv]
    V[mv, 0] += (tu - up[mv]) * g[mv, 0]; V[mv, 1] += (tu - up[mv]) * g[mv, 1]; V[mv, 2] = BD['czb'] + tv
    Vn, Nn, tris, ij, NP, NQ = frame_mesh()
    T2, UV2 = T[keep], UVc[keep]
    # 金の 色の 場所：のこる 三角の 絵の あいた 所（4点 はなして）の まん中 48×48
    _, cov = FPa.FP.mesh_pos(FPa.FP.lib(), V, T2, UV2, S2)
    dt = nd.distance_transform_cdt(~nd.binary_dilation(cov, iterations=4), metric='chessboard'); B = SH['B']
    assert dt.max() >= B // 2 + 2, ('金の 場所が ない', int(dt.max()))
    cy, cx = np.unravel_index(dt.argmax(), dt.shape); cy, cx = int(cy) // 2 * 2, int(cx) // 2 * 2
    gm = metal_t & triband
    gcol = np.median(colt[gm], 0); gmr = np.median(mrt[gm], 0)
    col[cy - B // 2:cy + B // 2, cx - B // 2:cx + B // 2] = gcol
    f = S2 // S
    mr[(cy - B // 2) // f:(cy + B // 2) // f, (cx - B // 2) // f:(cx + B // 2) // f] = (0.0, gmr[1], gmr[2])     # 赤 0＝頂点の 法線
    nrm[(cy - B // 2) // f:(cy + B // 2) // f, (cx - B // 2) // f:(cx + B // 2) // f] = (0.5, 0.5, 1.0)
    # 新しい わくの UV：金の 場所の 中の 8割（三角に 広さが ある ＝ 半分の 絵を 作る とき「塗れた 所」）
    x0, y0 = cx - B // 2, cy - B // 2
    UVn = np.stack([(x0 + (0.1 + 0.8 * ij[..., 0] / NP) * B) / S2, (y0 + (0.1 + 0.8 * ij[..., 1] / (NQ - 1)) * B) / S2], -1)
    nb = len(V)
    D['V'] = np.concatenate([V, Vn]).astype(np.float32); D['N'] = np.concatenate([N, Nn]).astype(np.float32)
    D['T'] = np.concatenate([T2, tris + nb]).astype(np.int32); D['UVc'] = np.concatenate([UV2, UVn]).astype(np.float32)
    FPa.save(base, D, col, nrm, mr)
    info = dict(deleted=int(dele.sum()), kept_leaf=int((triband & ~dele).sum()), pushed=int(mv.sum()), new_v=int(len(Vn)), new_t=int(len(tris)), tris=int(len(D['T'])),
                block=[cy, cx, B], col=np.round(gcol, 4).tolist(), mr=[0.0, round(float(gmr[1]), 4), round(float(gmr[2]), 4)])
    json.dump(info, open(base + '_shell.json', 'w')); print('わく', info)


if __name__ == '__main__':
    AV = [a for a in sys.argv[1:] if not a.startswith('--')]
    WORK = os.path.abspath(AV[0]); SRCD = AV[1] if len(AV) > 1 else 'out263c'; OUTD = AV[2] if len(AV) > 2 else 'out264'
    os.makedirs(os.path.join(WORK, OUTD), exist_ok=True)
    for s_ in ('.npz', '_c.webp', '_n.webp', '_m.webp', '_board.json'):
        shutil.copy(os.path.join(WORK, SRCD, 'fig3' + s_), os.path.join(WORK, OUTD, 'fig3' + s_))
    BASE = os.path.join(WORK, OUTD, 'fig3')
    if '--shell' in sys.argv:                 # ④ だけ（第4.265版：第4.264版の 出来上がり out264 から）
        board(BASE); shell(BASE)
    else:
        marble(BASE); board(BASE); snap(BASE); albedo(BASE)
    print('できた', BASE)
