# 思い出フィギュアの ボードの わく（縁）を なめらかに する（第4.274版）
#   まさちゃん 2026/12/06 23:17・23:18：③ ロイヤルゴールデン（fig4）・④ ロイヤルフォーチュン（fig5）・⑤ 幻の馬＆神様馬（fig8）の 縁を フラットに
#   python3 kisekae/fig/fig_rim.py <作業フォルダ> <もと out> <出す out274> <n>
#     もと：<作業フォルダ>/<もと>/figN.*（fig_prep.py の 出来上がり）→ 出す：<作業フォルダ>/<出す>/figN.*
#   ・へらした 形の わくは きれい（辺に そって 切った 断面が 25か所で 0.3mm も ずれない）。ガタガタに 見える もとは 絵：
#     法線の 絵（元の 細かい 形の でこぼこ）・色の 絵の しみ・島ごとに ちがう 金属／あらさ
#   ・わくの 三角を 見つける：ボードの 板の まわりの 角の 丸い 四角（板の ふちから UIN・角の 丸み RP）から 外へ u・板から 前へ v の はんいで、
#     面の 向きが わくに そった 向き（角の 丸い 四角の 接線）と 直角（|n・t| が 小さい ＝ わくに そって のびる 面）の 三角。
#     葉・宝石・王冠などの かざりは 面の 向きが ばらばら なので 入らない。ボードの 板（平らな 面）は 入れない
#   ・わくの 三角は 頂点の 法線で 光らせる（金属／あらさ の 絵の 赤 0：fig_render.js の uVN）。頂点の 法線は へらした 形の 面から
#     （まわりの 面の 向きの 平均：50度 より 折れて いる 所は 頂点を 分けて 角を のこす）
#   ・色・金属・あらさ は ひとつに（まだら・しみ なし）。⑤ は 左が 紫・右が 金の グラデーション：x ごとの 色（もとの わくの まん中の 色）を なめらかに
import json, os, shutil, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fig_paint as FPa

# figN ごとの はんい：UIN（板の ふちから 内の かべ）・RP（角の 丸み）・u（外へ）・v（前へ：板 0・うしろは −）・TOL（|n・t|）・グラデーション
#   VC：わくに そった 向き（接線）を とる 内の かべの 高さ（その 高さで 形を 切った 線の 向き：角の 丸みが 上と 下で ちがっても 合う）
PAR = {
    4: dict(UIN=0.0133, RP=0.11, U=(-0.022, 0.108), V=(-0.11, 0.27), VC=0.012, TOL=0.22, GRAD=False),
    5: dict(UIN=0.008, RP=0.12, U=(-0.022, 0.135), V=(-0.28, 0.31), VC=0.012, TOL=0.22, GRAD=False),
    8: dict(UIN=0.012, RP=0.155, U=(-0.022, 0.165), V=(-0.335, 0.13), VC=0.012, TOL=0.22, GRAD=True),
}
CREASE = 50.0          # これより 折れて いる 所は 頂点を 分ける（度）


def sdf(P, B):
    """角の 丸い 四角（板の まわり）からの 外向きの きょり u と 外向きの 向き g（xy）"""
    dx, dy = P[:, 0] - B['cx'], P[:, 1] - B['cy']
    qx, qy = np.abs(dx) - B['AX'], np.abs(dy) - B['AY']
    d = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - B['RP']
    both = (qx > 0) & (qy > 0)
    gx = np.where(both, np.maximum(qx, 0) * np.sign(dx), np.where(qx >= qy, np.sign(dx), 0.0))
    gy = np.where(both, np.maximum(qy, 0) * np.sign(dy), np.where(qy > qx, np.sign(dy), 0.0))
    g = np.stack([gx, gy], 1); g /= np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-12)
    return d, g


def tangent(V, T, B, p, C):
    """内の かべを 高さ VC で 切った 線（板の まわりの いちばん 内の 輪）の 向きを、いちばん 近い 線から もらう（xy・向きの 正負は 問わない）"""
    d = V[:, 2] - B['cz'] - p['VC']; dt = d[T]; sg = np.sign(dt); cr = np.nonzero((sg.max(1) > 0) & (sg.min(1) < 0))[0]
    segs = []
    for t_ in cr:
        q = V[T[t_]]; dd = dt[t_]; pts = []
        for a_, b_ in ((0, 1), (1, 2), (2, 0)):
            if (dd[a_] > 0) != (dd[b_] > 0): w = dd[a_] / (dd[a_] - dd[b_]); pts.append(q[a_] + w * (q[b_] - q[a_]))
        if len(pts) == 2: segs.append(pts)
    S = np.array(segs)[:, :, :2]; M = S.mean(1)
    um, _ = sdf(M, B); keep = np.abs(um) < 0.06                     # 内の かべの 輪 だけ
    S, M = S[keep], M[keep]; dvec = S[:, 1] - S[:, 0]; L = np.linalg.norm(dvec, axis=1); ok = L > 1e-6
    S, M, dvec = S[ok], M[ok], dvec[ok] / L[ok, None]
    from scipy.spatial import cKDTree
    _, i = cKDTree(M).query(C[:, :2], k=4)
    tv = dvec[i]; tv = tv * np.sign((tv * tv[:, :1]).sum(2, keepdims=True))     # 4本の 向きを そろえて 平均
    tv = tv.sum(1); tv /= np.maximum(np.linalg.norm(tv, axis=1, keepdims=True), 1e-12)
    return np.stack([tv[:, 0], tv[:, 1], np.zeros(len(tv))], 1), len(M)


def inside(V, T, B, p, Q, RES=0.002, SHRINK=0.004):
    """板の 高さ（VC）で 切った 内の かべの 輪の 中（xy）に あるか：板・うらの 板・ビスは わくに 入れない（角の 丸みが 四角の あてはめと ちがっても）"""
    d = V[:, 2] - B['cz'] - p['VC']; dt = d[T]; sg = np.sign(dt); cr = np.nonzero((sg.max(1) > 0) & (sg.min(1) < 0))[0]
    x0, y0 = B['cx'] - B['AX'] - B['RP'] - 0.3, B['cy'] - B['AY'] - B['RP'] - 0.3
    nx, ny = int((2 * (B['AX'] + B['RP'] + 0.3)) / RES) + 1, int((2 * (B['AY'] + B['RP'] + 0.3)) / RES) + 1
    wall = np.zeros((ny, nx), bool)
    for t_ in cr:
        q = V[T[t_]]; dd = dt[t_]; pts = []
        for a_, b_ in ((0, 1), (1, 2), (2, 0)):
            if (dd[a_] > 0) != (dd[b_] > 0): w = dd[a_] / (dd[a_] - dd[b_]); pts.append(q[a_] + w * (q[b_] - q[a_]))
        if len(pts) == 2:
            for f in np.linspace(0, 1, int(np.linalg.norm(pts[1][:2] - pts[0][:2]) / (RES / 2)) + 2):
                xy = pts[0] * (1 - f) + pts[1] * f; ix, iy = int((xy[0] - x0) / RES), int((xy[1] - y0) / RES)
                if 0 <= ix < nx and 0 <= iy < ny: wall[iy, ix] = True
    wall = nd.binary_dilation(wall, iterations=1)
    lab, _ = nd.label(~wall); cl = lab[int((B['cy'] - y0) / RES), int((B['cx'] - x0) / RES)]
    reg = lab == cl
    assert not (reg[0].any() or reg[-1].any() or reg[:, 0].any() or reg[:, -1].any()), '内の かべの 輪が とじて いない'
    ins = nd.binary_erosion(reg, iterations=int(SHRINK / RES))
    ix = np.clip(((Q[:, 0] - x0) / RES).astype(int), 0, nx - 1); iy = np.clip(((Q[:, 1] - y0) / RES).astype(int), 0, ny - 1)
    return ins[iy, ix]


def select(D, B, p, col):
    V, T = D['V'].astype(np.float64), D['T']
    P = V[T]; C = P.mean(1); fn = FPa.face_normals(D)
    u, g = sdf(C, B); v = C[:, 2] - B['cz']
    t, nseg = tangent(V, T, B, p, C)
    sweep = np.abs((fn * t).sum(1)) < p['TOL']
    band = (u > p['U'][0]) & (u < p['U'][1]) & (v > p['V'][0]) & (v < p['V'][1])
    uv_, _ = sdf(V, B); umin = uv_[T].min(1)
    plate = ((np.abs(fn[:, 2]) > 0.97) & (np.abs(v) < 0.004) & (u < 0.0)) | ((np.abs(fn[:, 2]) > 0.9) & (umin < -0.005)) | (umin < -0.03)   # ボードの 板（前・うしろ：板に かかる 細長い 三角も）
    # うらの 黒い 板（ビスの ある 面）は 入れない：暗くて あざやかで ない 色（⑤ の 紫は あざやか なので 入る）
    S2 = col.shape[0]; UVc = D['UVc'].astype(np.float64); uc = UVc.mean(1)
    ct = col[np.clip((uc[:, 1] * S2).astype(int), 0, S2 - 1), np.clip((uc[:, 0] * S2).astype(int), 0, S2 - 1)]
    mx, mn = ct.max(1), ct.min(1); dark = (mx < 0.22) & ((mx - mn) < 0.35 * np.maximum(mx, 1e-6) + 0.03)
    ins = inside(V, T, B, p, C); plate = plate | ins
    # うらの 板の 高さ（板の 中で うしろ 向きの 平らな 面の まん中）：角の 丸みの 外まで 板と 同じ 高さの 平らな 面は 板（ビスの 絵が ある 所も）
    back = ins & (fn[:, 2] < -0.95); vb = float(np.median(v[back])) if back.sum() > 20 else None
    if vb is not None: plate = plate | ((np.abs(fn[:, 2]) > 0.9) & (np.abs(v - vb) < 0.005))
    sel = band & sweep & ~plate & ~dark
    # 小さい かたまり（かざりの 一部が たまたま そろった 所）は 入れない・わくの 中の 小さな 穴は 入れる
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); te = np.tile(np.arange(len(T)), 3)
    key = np.sort(E, 1); kk = key[:, 0] * (len(V) + 1) + key[:, 1]
    o = np.argsort(kk); kk, te = kk[o], te[o]
    same = kk[1:] == kk[:-1]; a, b = te[:-1][same], te[1:][same]          # 辺で となりあう 三角
    area = 0.5 * np.linalg.norm(np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]), axis=1)
    for _ in range(2):
        m = sel[a] & sel[b]
        G = coo_matrix((np.ones(m.sum()), (a[m], b[m])), shape=(len(T), len(T)))
        nc, lab = connected_components(G, directed=False)
        ar = np.bincount(lab[sel], weights=area[sel], minlength=nc)
        big = ar >= p.get('MINA', 0.004)
        sel = sel & big[lab]
        # 穴：まわりの 2つ 以上が わくで、向きも ほぼ そろった 三角
        cnt = np.bincount(a[sel[b]], minlength=len(T)) + np.bincount(b[sel[a]], minlength=len(T))
        hole = ~sel & band & ~plate & ~dark & (cnt >= 2) & (np.abs((fn * t).sum(1)) < p['TOL'] * 2)
        sel = sel | hole
    return sel, fn, area, (a, b)


def normals(D, sel, fn, area):
    """わくの 三角の 頂点の 法線（50度 より 折れた 所は 頂点を 分ける）→ D['V']・D['T']・D['N'] を 書きかえる"""
    V, T = D['V'], D['T'].copy()
    nv = len(V)
    # すべての 頂点に ふつうの 法線（わく 以外は 使わない：赤 1 の 所は 法線の 絵）
    N = np.zeros((nv, 3)); np.add.at(N, T.ravel(), np.repeat(fn * area[:, None], 3, 0))
    N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
    # わくの 三角の 角（t, k）を、同じ 頂点で 辺を 共にし 折れが 小さい 三角どうし つなぐ
    ts = np.nonzero(sel)[0]; pos = {int(t_): i for i, t_ in enumerate(ts)}
    par = np.arange(len(ts) * 3)
    def find(x):
        r = x
        while par[r] != r: r = par[r]
        while par[x] != r: par[x], x = r, par[x]
        return r
    cosc = np.cos(np.radians(CREASE))
    edge = {}
    for i, t_ in enumerate(ts):
        tri = T[t_]
        for k in range(3):
            e = (min(tri[k], tri[(k + 1) % 3]), max(tri[k], tri[(k + 1) % 3]))
            edge.setdefault(e, []).append((i, k))
    for e, lst in edge.items():
        if len(lst) != 2: continue
        (i1, k1), (i2, k2) = lst
        if (fn[ts[i1]] * fn[ts[i2]]).sum() < cosc: continue
        t1, t2 = T[ts[i1]], T[ts[i2]]
        for vtx in e:                                      # 辺の 2つの 頂点で、その 角どうしを つなぐ
            c1 = i1 * 3 + int(np.nonzero(t1 == vtx)[0][0]); c2 = i2 * 3 + int(np.nonzero(t2 == vtx)[0][0])
            r1, r2 = find(c1), find(c2)
            if r1 != r2: par[r1] = r2
    roots = np.array([find(c) for c in range(len(ts) * 3)])
    cv = T[ts].ravel()                                      # 角の 頂点
    # 頂点ごとに いちばん 大きい かたまりは もとの 頂点・ほかは 新しい 頂点
    ur, inv = np.unique(roots, return_inverse=True)
    gN = np.zeros((len(ur), 3)); np.add.at(gN, inv, np.repeat(fn[ts] * area[ts][:, None], 3, 0))
    gN /= np.maximum(np.linalg.norm(gN, axis=1, keepdims=True), 1e-12)
    gv = np.zeros(len(ur), np.int64); gv[inv] = cv
    ga = np.zeros(len(ur)); np.add.at(ga, inv, np.repeat(area[ts], 3))
    order = np.lexsort((-ga, gv)); first = np.ones(len(ur), bool); first[1:] = gv[order][1:] != gv[order][:-1]
    newid = np.empty(len(ur), np.int64); main = order[first]; extra = order[~first]
    newid[main] = gv[main]; newid[extra] = nv + np.arange(len(extra))
    V2 = np.concatenate([V, V[gv[extra]]]); N2 = np.concatenate([N, gN[extra]]); N2[gv[main]] = gN[main]
    Tn = T.copy(); Tn[ts] = newid[inv].reshape(-1, 3)
    D['V'] = V2.astype(np.float32); D['T'] = Tn.astype(np.int32); D['N'] = N2.astype(np.float32)
    return len(extra)


def prof_normals(D, ts, B, fn, area, R3=0.05, DU=0.0025, SIG=0.001, ANG=45.0):
    """わくの 頂点の 法線を 断面で そろえる（へらした 形の 三角の 形に よらず、わくに そって 同じ 光り方）：
       頂点の 断面の 場所（u：外へ・v：前へ）の すぐ そばを 通る わくの 三角（3D で R3 の 中＝わくに そって 前後 5cm）の 面の 向きを、
       断面の 中の 向き（外 g と 前 z）に して 平均（面積 × 断面での きょりの ガウス）。頂点の 今の 向きから ANG 度 より ちがう 面（折れの 向こう）は 入れない。
       わくに そった 向き（接線）の 成分は 0（わくは 断面を わくに そって 動かした 形）"""
    from scipy.spatial import cKDTree
    V = D['V'].astype(np.float64); T = D['T']; N = D['N'].astype(np.float64)
    rv = np.unique(T[ts].ravel())
    Pf = V[T[ts]]; C = Pf.mean(1); fq = fn[ts]; aq = area[ts]
    _, gf = sdf(C, B)
    pr = np.stack([fq[:, 0] * gf[:, 0] + fq[:, 1] * gf[:, 1], fq[:, 2]], 1); pr /= np.maximum(np.linalg.norm(pr, axis=1, keepdims=True), 1e-12)
    # 三角の 断面の 線（3つの 頂点の (u, v) の いちばん 長い 辺）
    uk, _ = sdf(Pf.reshape(-1, 3), B); UVf = np.stack([uk.reshape(-1, 3), Pf[:, :, 2] - B['cz']], 2)
    L = np.stack([np.linalg.norm(UVf[:, (k + 1) % 3] - UVf[:, k], axis=1) for k in range(3)], 1); kk = L.argmax(1)
    A0 = UVf[np.arange(len(ts)), kk]; A1 = UVf[np.arange(len(ts)), (kk + 1) % 3]
    P = V[rv]; u0, g0 = sdf(P, B); v0 = P[:, 2] - B['cz']
    n0 = N[rv]; q0 = np.stack([n0[:, 0] * g0[:, 0] + n0[:, 1] * g0[:, 1], n0[:, 2]], 1); q0 /= np.maximum(np.linalg.norm(q0, axis=1, keepdims=True), 1e-12)
    tree = cKDTree(C); cosA = np.cos(np.radians(ANG)); out = n0.copy(); done = 0
    for i, lst in enumerate(tree.query_ball_point(P, R3)):
        if not lst: continue
        j = np.array(lst); a, b = A0[j], A1[j]; ab = b - a; q = np.array([u0[i], v0[i]])
        t_ = np.clip(((q - a) * ab).sum(1) / np.maximum((ab * ab).sum(1), 1e-18), 0, 1)
        d = np.linalg.norm(a + t_[:, None] * ab - q, axis=1)
        ok = (d < DU) & ((pr[j] @ q0[i]) > cosA)
        if ok.sum() < 2: continue
        w = aq[j[ok]] * np.exp(-0.5 * (d[ok] / SIG) ** 2)
        m = (pr[j[ok]] * w[:, None]).sum(0); m /= max(np.linalg.norm(m), 1e-12)
        nn = np.array([m[0] * g0[i, 0], m[0] * g0[i, 1], m[1]]); out[i] = nn / max(np.linalg.norm(nn), 1e-12); done += 1
    N[rv] = out; D['N'] = N.astype(np.float32)
    return done, len(rv)


def paint(D, sel, col, nrm, mr, B, p, fn):
    """わくの 絵：色・金属・あらさ を ひとつに（⑤ は x ごとの グラデーション）・赤 0（頂点の 法線）"""
    out = {}
    for name, img in (('c', col), ('m', mr), ('n', nrm)):
        S = img.shape[0]
        pos, _, tid, cov = FPa.texmaps(D, S)
        on = cov & (tid >= 0)
        on[on] = sel[tid[on]]
        # 絵の 上で わく 以外の 三角と 重なる 点（もとの UV の 重なり：⑤ の うらの ビスの 絵 など）は 塗らない
        _, covN = FPa.FP.mesh_pos(FPa.FP.lib(), D['V'], D['T'][~sel], D['UVc'][~sel], S)
        # 細い 三角（UV の 上で 点に ならない ほど 細い：⑤ の うらの 板の くさび）が 読む 点も：辺の 上を 細かく たどって しるし
        U = D['UVc'][~sel].astype(np.float64); f = np.linspace(0, 1, 9)[None, :, None]
        E = np.concatenate([U[:, a_, None] * (1 - f) + U[:, b_, None] * f for a_, b_ in ((0, 1), (1, 2), (2, 0))], 1).reshape(-1, 2)
        E = np.concatenate([E, U.mean(1)])
        thin = np.zeros((S, S), bool); thin[np.clip((E[:, 1] * S).astype(int), 0, S - 1), np.clip((E[:, 0] * S).astype(int), 0, S - 1)] = True
        covN = covN | nd.binary_dilation(thin, iterations=1)
        on &= ~covN
        # 島の すぐ 外（絵を なめらかに 読む とき まざる 3点）も
        dt, (iy, ix) = nd.distance_transform_edt(~cov, return_indices=True)
        ring = (~cov) & (dt <= 3) & on[iy, ix] & ~covN
        W = on | ring; P3 = pos[iy, ix]
        out[name] = (W, P3, on)
    # 色・金属／あらさ の もとの 値（わくの 点）
    Wc, Pc, onc = out['c']; Wm, Pm, onm = out['m']
    if os.environ.get('RIM_DEBUG'):                  # 確かめ用：わくの 三角を 赤く
        col[Wc] = (1.0, 0.1, 0.1); mr[Wm] = (0.0, 0.5, 0.0)
        info = dict(debug=True)
    elif p['GRAD']:
        # ⑤：もとの 色の 大きな ながれ（左の 紫 → 右の 金・うらは 形の 色の まま）は のこして、小さな しみ・でこぼこ だけ 消す：
        #   3D の 場所で ぼかす（1.5cm の 箱に 平均 → ガウス 2.5箱 ≒ 4cm：前と うしろは 33cm はなれて いる ので まざらない）
        def smooth3d(P_src, val, P_dst, cell=0.015, sig=2.5):
            lo = np.minimum(P_src.min(0), P_dst.min(0)) - 4 * cell; idx = np.floor((P_src - lo) / cell).astype(int)
            shp = tuple(np.floor((np.maximum(P_src.max(0), P_dst.max(0)) - lo) / cell).astype(int) + 2)
            acc = np.zeros(shp + (val.shape[1],)); cnt = np.zeros(shp)
            np.add.at(acc, tuple(idx.T), val); np.add.at(cnt, tuple(idx.T), 1)
            acc = np.stack([nd.gaussian_filter(acc[..., k], sig) for k in range(val.shape[1])], -1); cnt = nd.gaussian_filter(cnt, sig)
            q = np.clip(np.floor((P_dst - lo) / cell).astype(int), 0, np.array(shp) - 1)
            return acc[tuple(q.T)] / np.maximum(cnt[tuple(q.T)], 1e-9)[:, None]
        col[Wc] = smooth3d(Pc[onc], col[onc], Pc[Wc])
        sm = smooth3d(Pm[onm], mr[onm][:, 1:], Pm[Wm]); mr[Wm] = np.concatenate([np.zeros((len(sm), 1)), sm], 1)
        info = dict(grad='smooth3d', col=np.round(np.median(col[onc], 0), 3).tolist())
    else:
        gc = np.median(col[onc], 0); gm = np.median(mr[onm], 0)
        col[Wc] = gc; mr[Wm] = (0.0, gm[1], gm[2])
        info = dict(col=np.round(gc, 4).tolist(), mr=[0.0, round(float(gm[1]), 4), round(float(gm[2]), 4)])
    Wn, _, _ = out['n']; nrm[Wn] = (0.5, 0.5, 1.0)
    info.update(texels=int(onc.sum()))
    return info


def run(work, src, dst, n):
    p = PAR[n]
    os.makedirs(os.path.join(work, dst), exist_ok=True)
    for s_ in ('.npz', '_c.webp', '_n.webp', '_m.webp', '_board.json'):
        shutil.copy(os.path.join(work, src, f'fig{n}' + s_), os.path.join(work, dst, f'fig{n}' + s_))
    base = os.path.join(work, dst, f'fig{n}')
    D, col, nrm, mr = FPa.load(base)
    bd = json.load(open(base + '_board.json'))
    B = dict(cx=bd['c'][0], cy=bd['c'][1], cz=bd['c'][2], RP=p['RP'])
    B['AX'], B['AY'] = bd['w'] / 2 + p['UIN'] - p['RP'], bd['h'] / 2 + p['UIN'] - p['RP']
    sel, fn, area, _ = select(D, B, p, col)
    info = paint(D, sel, col, nrm, mr, B, p, fn)
    extra = normals(D, sel, fn, area)
    pdone, pall = prof_normals(D, np.nonzero(sel)[0], B, fn, area)
    FPa.save(base, D, col, nrm, mr)
    info.update(tris=int(sel.sum()), area=round(float(area[sel].sum()), 4), split=int(extra), prof=[int(pdone), int(pall)])
    json.dump(info, open(base + '_rim.json', 'w')); print(f'fig{n} わく', info)
    return sel


if __name__ == '__main__':
    AV = [a for a in sys.argv[1:] if not a.startswith('--')]
    run(os.path.abspath(AV[0]), AV[1], AV[2], int(AV[3]))
