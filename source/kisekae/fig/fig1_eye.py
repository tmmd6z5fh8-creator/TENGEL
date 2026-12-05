# 第4.265版：思い出フィギュア ① ロイヤルポニー（fig1）の 茶色い 子の 右目（顔の 右がわ・金の 柱の そば）を 描き直す
#   （まさちゃん 2026/12/06 00:04「二枚目、赤丸の目の線が変に入ってる！直して！」）
#   もとの 絵の 右目は 弧の はしが 下へ 2本に わかれて（まん中が うすい）、まわりに うすい ふちどり。第4.264版の くっきり 描き直しで 2本の 足に なった。
#   ① 顔の まん中の 面（左右の 鏡）を 顔の 肌の 点で 合わせる → 左目（第4.264版で くっきり 描き直した もの）を 鏡に うつして 右目に する
#      （点の 広さ〈絵の 右へ 1点・下へ 1点 の 3D の 向き〉の 中の 4×4 の 小さな 点で、うつした 左目の 濃さ 0.5 を こえる 割合）
#   ② 右目の まわりの 肌（いまの 右目の 線 と うつした 左目 から 0.03 の 中：ふちどり・2本の 足の あと・目の はしの 茶色い 点）は まわりの 肌から なめらかに
#      （3D で となりの 点の つながりで ラプラス：ふちの 外の 肌の 色を そのまま つなぐ）。右の まゆげ（0.006 の 中）・たてがみ・白い 鼻は さわらない
#   ③ 金属／あらさ の 絵：同じ 所の あらさ（もとの 右目の 2本の 足の 形が 入って いた）も まわりの 肌から なめらかに（線は 左目の 線の あらさ）。
#      光り方：この あたりは 形の 三角が 大きく、頂点の 法線（第4.264版）では 線の 上に まっすぐな 光の すじ（赤丸の 中の 白っぽい すじ）→
#      もとの 細かい 法線を 3D で ぼかした もの（σ 0.01）を 法線の 絵に して 法線の 絵で 光らせる（赤 1）。0.03〜0.038 で いままでの 光り方へ。
#      となりの 右の まゆげ（線から 0.012 の 中・0.018 で もとへ）も 光り方 だけ 同じに（横から 見ると まゆげの 上に 白っぽい すじ）
#   python3 kisekae/fig/fig1_eye.py <作業フォルダ> [もと out264] [出す out265]
#     もと：<作業フォルダ>/<もと>/fig1.*（第4.264版：fig1_fix.py の 出力）・もとの 絵 <作業フォルダ>/out/fig1_c.webp（線の 場所を 見つける）
#     → python3 kisekae/fig/collect_assets.py <作業フォルダ> ios/fig_assets --only 1 --sub <出す> → python3 kisekae/lite_assets.py
import os, sys, json, shutil
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.optimize import minimize
from scipy.sparse import coo_matrix, csr_matrix
from scipy.sparse.csgraph import connected_components
from scipy.sparse.linalg import spsolve
from scipy.ndimage import distance_transform_edt
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import fig_paint as FPT

LW = np.array([0.299, 0.587, 0.114])
HEAD = np.array([-0.80, 0.93, 0.10])                    # 茶色い 子の 頭（fig1_fix.py の HEADS['b']）
# 茶色い 子の 顔の 線（もとの 絵で 暗い かたまり：fig1_fix.py の find_strokes と 同じ）の だいたいの まん中
NEAR = {'eyeL': (-0.825, 0.851, 0.169), 'browL': (-0.853, 0.909, 0.143), 'browR': (-0.730, 0.935, 0.064), 'eyeR': (-0.693, 0.883, 0.073)}
RA, FW = 0.030, 0.008                                    # 塗り直す 所（線から）・ふち（法線の 絵を もとへ もどす はば）


def skin_c(C):
    """肌（だいだい・ほおの ピンク）"""
    return (C[:, 0] > 0.55) & (C[:, 0] - C[:, 2] > 0.25) & ((C @ LW) > 0.42)


def refl(P, n, d):
    return P - 2 * ((P @ n) - d)[:, None] * n[None, :]


def strokes(pos, cov, lum0):
    m = cov & (np.linalg.norm(pos - HEAD, axis=2) < 0.24)
    ys, xs = np.nonzero(m); P = pos[ys, xs]; L = lum0[ys, xs]
    dark = L < 0.16; light = L > 0.42
    di = np.nonzero(dark)[0]; pr = cKDTree(P[di]).query_pairs(0.0032, output_type='ndarray')
    lab = connected_components(coo_matrix((np.ones(len(pr)), (pr[:, 0], pr[:, 1])), shape=(len(di), len(di))), directed=False)[1]
    tr = cKDTree(P); out = []
    for j in range(lab.max() + 1):
        q = di[lab == j]
        if len(q) < 10: continue
        rs = np.unique(np.concatenate(tr.query_ball_point(P[q], 0.012))); rs = rs[~dark[rs]]
        if (light[rs].mean() if len(rs) else 0) < 0.5: continue
        out.append(P[q])
    got = {}
    for k, c in NEAR.items():
        i = int(np.argmin([np.linalg.norm(s.mean(0) - c) for s in out]))
        assert np.linalg.norm(out[i].mean(0) - c) < 0.02, (k, out[i].mean(0))
        got[k] = out[i]
    return got


def plane(pos, cov, col0, ST):
    """顔の まん中の 面 n・x = d：左右の 目・まゆの まん中から はじめて、顔の 肌の 点を 鏡に うつした ときの ずれ（1cm で 打ち切り）が 小さく なる ように"""
    n0 = (ST['eyeL'].mean(0) - ST['eyeR'].mean(0)) + (ST['browL'].mean(0) - ST['browR'].mean(0)); n0 /= np.linalg.norm(n0)
    d0 = n0 @ np.mean([ST[k].mean(0) for k in ST], 0)
    fm = cov & (np.linalg.norm(pos - (ST['eyeL'].mean(0) + ST['eyeR'].mean(0)) / 2, axis=2) < 0.12)
    r_, g_, b_ = col0[..., 0], col0[..., 1], col0[..., 2]
    fy, fx = np.nonzero(fm & (r_ > 0.6) & (g_ > 0.35) & (g_ < 0.75) & (b_ < 0.45) & (r_ - g_ > 0.12))
    P = pos[fy, fx]; P = P[np.random.default_rng(0).choice(len(P), min(6000, len(P)), replace=False)]; tr = cKDTree(P)
    nv = lambda th, ph: np.array([np.sin(th) * np.cos(ph), np.sin(th) * np.sin(ph), np.cos(th)])
    cost = lambda x: float(np.mean(np.minimum(tr.query(refl(P, nv(x[0], x[1]), x[2]), k=1)[0], 0.01) ** 2))
    x0 = [np.arccos(np.clip(n0[2], -1, 1)), np.arctan2(n0[1], n0[0]), d0]
    r = minimize(cost, x0, method='Nelder-Mead', options=dict(xatol=1e-5, fatol=1e-9, maxiter=600))
    return nv(r.x[0], r.x[1]), float(r.x[2]), float(r.fun ** 0.5)


def axes(pos, cov, fn, ys, xs, sp):
    """点の 広さ：絵の 右へ 1点・下へ 1点 の 3D の 向き（となりが 別の 島なら 面の 向きから 丸い 広さ）"""
    def nb(dy, dx):
        y2, x2 = np.clip(ys + dy, 0, cov.shape[0] - 1), np.clip(xs + dx, 0, cov.shape[1] - 1)
        ok = cov[y2, x2] & (np.linalg.norm(pos[y2, x2] - pos[ys, xs], axis=1) < 8 * sp)
        return np.where(ok[:, None], pos[y2, x2] - pos[ys, xs], np.nan)
    with np.errstate(invalid='ignore'):
        ex = np.nanmean(np.stack([nb(0, 1), -nb(0, -1)]), 0); ey = np.nanmean(np.stack([nb(1, 0), -nb(-1, 0)]), 0)
    bad = ~np.isfinite(ex).all(1) | ~np.isfinite(ey).all(1)
    nz = fn[ys, xs]; nz = nz / np.maximum(np.linalg.norm(nz, axis=1, keepdims=True), 1e-9)
    u0 = np.cross(nz, [0.0, 1.0, 0.0]); u0 /= np.maximum(np.linalg.norm(u0, axis=1, keepdims=True), 1e-9); v0 = np.cross(nz, u0)
    ex[bad] = u0[bad] * sp; ey[bad] = v0[bad] * sp
    return ex, ey, int(bad.sum())


def harmonic(P, val, known, k=8):
    """3D の となりの 点の つながり（k 近い 点）で、known で ない 点の 値を ラプラスで うめる（つながらない 所は 近い known の 平均）"""
    n = len(P); tr = cKDTree(P); dd, ii = tr.query(P, k=k + 1); dd, ii = dd[:, 1:], ii[:, 1:]
    w = 1.0 / np.maximum(dd, 1e-5)
    A = csr_matrix((w.ravel(), (np.repeat(np.arange(n), k), ii.ravel())), shape=(n, n)); A = A.maximum(A.T)
    deg = np.asarray(A.sum(1)).ravel(); U = np.nonzero(~known)[0]; K = np.nonzero(known)[0]
    Lu = (csr_matrix((deg[U], (np.arange(len(U)), np.arange(len(U)))), shape=(len(U), len(U))) - A[U][:, U]).tocsc()
    rhs = A[U][:, K] @ val[K]
    out = val.copy()
    lab = connected_components(A, directed=False)[1]
    has = np.zeros(lab.max() + 1, bool); has[lab[K]] = True
    ok = has[lab[U]]
    if ok.any():                                  # known に つながる 点（つながる かたまりの 中 だけで とける）
        sub = np.nonzero(ok)[0]
        out[U[sub]] = np.asarray(spsolve(Lu[sub][:, sub].tocsc(), np.asarray(rhs)[sub])).reshape(len(sub), -1)
    if (~ok).any():
        dk, ik = cKDTree(P[K]).query(P[U[~ok]], k=8); wk = np.exp(-(dk / 0.01) ** 2) + 1e-12
        out[U[~ok]] = (wk[..., None] * val[K][ik]).sum(1) / wk.sum(1)[:, None]
    return out


def extend(img, chg, cov, px=3):
    """島の 外（すき間）へ 3点 のばす（絵を なめらかに 読む とき まざる 所）"""
    d, (iy, ix) = distance_transform_edt(~cov, return_indices=True)
    m = (~cov) & (d <= px) & chg[iy, ix]
    img[m] = img[iy[m], ix[m]]
    return int(m.sum())


def main(WORK, SRCD='out264', OUTD='out265'):
    SRC, DST, ORIG = os.path.join(WORK, SRCD, 'fig1'), os.path.join(WORK, OUTD, 'fig1'), os.path.join(WORK, 'out', 'fig1')
    os.makedirs(os.path.dirname(DST), exist_ok=True)
    for s_ in ('.npz', '_c.webp', '_n.webp', '_m.webp', '_board.json'):
        shutil.copy(SRC + s_, DST + s_)
    D, col, nrm, mr = FPT.load(DST)
    col0 = np.asarray(Image.open(ORIG + '_c.webp').convert('RGB'), np.float32) / 255
    S, S1 = col.shape[0], mr.shape[0]; f = S // S1
    pos, fn, tid, cov = FPT.texmaps(D, S); pos = pos.astype(np.float64); fn = fn.astype(np.float64)
    pos1, fn1, tid1, cov1 = FPT.texmaps(D, S1); pos1 = pos1.astype(np.float64)
    log = {}
    ST = strokes(pos, cov, col0 @ LW)
    n, d, rms = plane(pos, cov, col0, ST)
    log['plane'] = dict(n=n.round(5).tolist(), d=round(d, 5), rms=round(rms, 5))
    PLm = refl(ST['eyeL'], n, d)
    deye = cKDTree(ST['eyeR']).query(PLm, k=1)[0]
    log['mirror_to_right_eye'] = np.percentile(deye, [50, 90]).round(4).tolist()

    # ---------- 左目の 濃さ（いまの 絵）----------
    c = ST['eyeL'].mean(0)
    m = cov & (np.linalg.norm(pos - c, axis=2) < np.linalg.norm(ST['eyeL'] - c, axis=1).max() + 0.05)
    ly, lx = np.nonzero(m); dl = cKDTree(ST['eyeL']).query(pos[ly, lx], k=1)[0]
    Lz = dl < 0.016; ring = (dl > 0.02) & (dl < 0.035)
    CR = col[ly[ring], lx[ring]]; okr = skin_c(CR)
    dk, ik = cKDTree(pos[ly[ring], lx[ring]][okr]).query(pos[ly[Lz], lx[Lz]], k=32); wk = np.exp(-(dk / 0.008) ** 2) + 1e-9
    skL = (wk[..., None] * CR[okr][ik]).sum(1) / wk.sum(1)[:, None]
    CL = col[ly[Lz], lx[Lz]]
    ink = np.median(CL[(CL @ LW) < 0.12], 0)
    dv = skL - ink[None, :]
    aL = np.clip(((skL - CL) * dv).sum(1) / np.maximum((dv * dv).sum(1), 1e-6), 0, 1)
    PL = pos[ly[Lz], lx[Lz]]; trL = cKDTree(PL)
    sp = float(np.median(trL.query(PL, k=2)[0][:, 1]))
    log['ink'] = (ink * 255).round().astype(int).tolist(); log['left_ink_texels'] = int((aL > 0.5).sum())

    def mirror_alpha(P, ex, ey, SUB=4):
        g = (np.arange(SUB) + 0.5) / SUB - 0.5; ga, gb = np.meshgrid(g, g); ga, gb = ga.ravel(), gb.ravel()
        Q = P[:, None, :] + ga[None, :, None] * ex[:, None, :] + gb[None, :, None] * ey[:, None, :]
        dq, iq = trL.query(refl(Q.reshape(-1, 3), n, d), k=12, distance_upper_bound=4 * sp)
        vq = np.isfinite(dq); iq = np.where(vq, iq, 0); wq = np.exp(-0.5 * (np.where(vq, dq, 9) / (0.8 * sp)) ** 2) * vq
        aq = np.where(wq.sum(1) > 1e-6, (wq * aL[iq]).sum(1) / np.maximum(wq.sum(1), 1e-9), 0.0)
        return (aq.reshape(-1, SUB * SUB) > 0.5).mean(1)

    def zone(P_, C0, Cn):
        """塗り直す 所：右目の 線 と うつした 左目 から の きょり・右の まゆ からの きょり・塗って よい 色"""
        dE = cKDTree(ST['eyeR']).query(P_, k=1)[0]; dM = cKDTree(PLm).query(P_, k=1)[0]; dB = cKDTree(ST['browR']).query(P_, k=1)[0]
        dz = np.minimum(dE, dM)
        face = skin_c(C0) | (dE < 0.006) | ((C0[:, 0] > 0.5) & (C0[:, 0] - C0[:, 2] > 0.15) & ((C0 @ LW) > 0.3)) | (dz < 0.025)      # 0.025 の 中は 小さな しみ（目の はしの 茶色い 点）も
        return dz, dB, face, skin_c(Cn)

    # ---------- ② 色（2048）----------
    c = (ST['eyeR'].mean(0) + PLm.mean(0)) / 2
    m = cov & (np.linalg.norm(pos - c, axis=2) < 0.12)
    ry, rx = np.nonzero(m); P = pos[ry, rx]
    dz, dB, face, skin_now = zone(P, col0[ry, rx], col[ry, rx])
    U = (dz < RA) & (dB > 0.006) & face
    K = (dz >= RA) & (dz < RA + 0.006) & (dB > 0.012) & skin_now
    sel = U | K
    val = np.zeros((len(P), 3)); val[K] = col[ry[K], rx[K]]
    skin = harmonic(P[sel], val[sel], K[sel])[U[sel]]
    uy, ux = ry[U], rx[U]
    ex, ey, nb = axes(pos, cov, fn, uy, ux, sp)
    alpha = mirror_alpha(pos[uy, ux], ex, ey)
    col[uy, ux] = alpha[:, None] * ink[None, :] + (1 - alpha[:, None]) * skin
    chg = np.zeros(cov.shape, bool); chg[uy, ux] = True
    log['color'] = dict(texels=int(U.sum()), known=int(K.sum()), ink=int((alpha > 0.5).sum()), axes_missing=nb, ext=extend(col, chg, cov))

    # ---------- ③ 金属／あらさ・法線（1024）----------
    col0s = col0.reshape(S1, f, S1, f, 3).mean((1, 3))
    m1 = cov1 & (np.linalg.norm(pos1 - c, axis=2) < 0.12)
    qy, qx = np.nonzero(m1); P1 = pos1[qy, qx]
    dz1, dB1, face1, skin1 = zone(P1, col0s[qy, qx], col.reshape(S1, f, S1, f, 3).mean((1, 3))[qy, qx])
    U1 = (dz1 < RA + FW) & (dB1 > 0.006) & face1
    K1 = (dz1 >= RA + FW) & (dz1 < RA + FW + 0.006) & (dB1 > 0.012) & skin1
    a1 = np.zeros(len(P1))
    au = np.zeros((S, S)); au[uy, ux] = alpha
    a1[U1] = au.reshape(S1, f, S1, f).mean((1, 3))[qy[U1], qx[U1]]
    # 左目の 線の あらさ（1024：左目の 濃い 所）
    al = np.zeros((S, S)); al[ly[Lz], lx[Lz]] = aL; al1 = al.reshape(S1, f, S1, f).mean((1, 3))
    rough_ink = float(np.median(mr[..., 1][al1 > 0.6])) if (al1 > 0.6).sum() > 3 else float(np.median(mr[qy[K1], qx[K1], 1]))
    sel1 = U1 | K1
    v1 = np.zeros((len(P1), 2)); v1[K1] = mr[qy[K1], qx[K1], 1:3]
    gb = harmonic(P1[sel1], v1[sel1], K1[sel1])[U1[sel1]]
    w = np.clip((RA + FW - dz1[U1]) / FW, 0, 1)                    # 1：0.03 の 中・0：0.038
    oy, ox = qy[U1], qx[U1]
    g_new = a1[U1] * rough_ink + (1 - a1[U1]) * gb[:, 0]
    mr[oy, ox, 1] = w * g_new + (1 - w) * mr[oy, ox, 1]
    mr[oy, ox, 2] = w * gb[:, 1] + (1 - w) * mr[oy, ox, 2]
    # 法線：この あたりの 形は 三角が 大きい（へりが 3〜5cm・となりの 頂点の 法線が 25〜80° ちがう）→ 頂点の 法線では 線の 上に まっすぐな 光の すじ。
    #   もとの 細かい 法線（法線の 絵）を 3D で ぼかした もの（σ 0.01：もとの 目の みぞ〈2本の 足の 形〉は 消える・頭の 丸みは のこる）を 法線の 絵に して、赤 1（法線の 絵で 光らせる）。
    #   ふち（0.03〜0.038）は いままでの 光り方（法線の 絵 と 頂点の 法線 を 赤で まぜた もの）へ もどす
    L_ = FPT.FP.lib(); T, UVc, N = D['T'], D['UVc'].astype(np.float64), D['N'].astype(np.float64)
    idx = np.arange(len(T) * 3, dtype=np.int32).reshape(-1, 3)
    NV, _ = FPT.FP.uv_raster(L_, UVc.reshape(-1, 2), idx, N[T], S1, S1)
    unit = lambda a: a / np.maximum(np.linalg.norm(a, axis=1, keepdims=True), 1e-9)
    nO = np.asarray(Image.open(ORIG + '_n.webp').convert('RGB'), np.float32) / 255 * 2 - 1
    trA = cKDTree(pos1[cov1]); NA = unit(nO[cov1].astype(np.float64))

    def smooth_n(ty, tx, wt):
        nv_ = unit(NV[ty, tx]); r_old = mr[ty, tx, 0][:, None]
        n_old = unit(r_old * unit(nrm[ty, tx] * 2 - 1) + (1 - r_old) * nv_)
        dd, ii = trA.query(pos1[ty, tx], k=600, distance_upper_bound=0.03)
        ok = np.isfinite(dd); ii = np.where(ok, ii, 0); wg = np.exp(-0.5 * (np.where(ok, dd, 9) / 0.01) ** 2) * ok
        n_sm = unit((wg[..., None] * NA[ii]).sum(1))
        nrm[ty, tx] = unit(wt[:, None] * n_sm + (1 - wt[:, None]) * n_old) * 0.5 + 0.5
        mr[ty, tx, 0] = 1.0
        return np.degrees(np.arccos(np.clip((n_old * n_sm).sum(1), -1, 1)))

    ang = smooth_n(oy, ox, w)
    # 右の まゆげ も 同じ（形の 三角が 大きい 所：横から 見ると まゆげの 上に 白っぽい すじ）。色・あらさ は そのまま
    Ub = ~U1 & (dB1 < 0.018); wb = np.clip((0.018 - dB1[Ub]) / 0.006, 0, 1)
    angb = smooth_n(qy[Ub], qx[Ub], wb)
    log['normal'] = dict(eye_deg=np.percentile(ang, [50, 90]).round(1).tolist(), brow_texels=int(Ub.sum()), brow_deg=np.percentile(angb, [50, 90]).round(1).tolist())
    chg1 = np.zeros(cov1.shape, bool); chg1[oy, ox] = True; chg1[qy[Ub], qx[Ub]] = True
    log['mr'] = dict(texels=int(U1.sum()), known=int(K1.sum()), rough_ink=round(rough_ink, 3), ext=extend(mr, chg1, cov1) + extend(nrm, chg1, cov1))
    FPT.save(DST, D, col, nrm, mr)
    json.dump(log, open(DST + '_eye.json', 'w'), ensure_ascii=False)
    print(json.dumps(log, ensure_ascii=False)); print('できた', DST)


if __name__ == '__main__':
    main(os.path.abspath(sys.argv[1]), *(sys.argv[2:4]))
