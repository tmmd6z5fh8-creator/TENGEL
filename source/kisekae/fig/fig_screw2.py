# 思い出フィギュアの ボードの うらの ビスを、まるい 頭の シルバーの ビス（十字の みぞ）に する（第4.274版）
#   まさちゃん 2026/12/06 23:17・23:18：③ ロイヤルゴールデン（fig4）・④ ロイヤルフォーチュン（fig5）の ボードの うらの 金の ビス → シルバー、
#   ⑤ 幻の馬＆神様馬（fig8）の 平らな ビス（板に 描いた 絵）→ 頭を まるく・自然な シルバー
#   python3 kisekae/fig/fig_screw2.py <作業フォルダ> <もと> <出す> <n>
#     もと：<作業フォルダ>/<もと>/figN.*（fig_rim.py の あと）→ 出す：<作業フォルダ>/<出す>/figN.*
#   ・ビスを 見つける：うらの 板（ボードの 板の 輪の 中で うしろ 向きの 平らな 面）の 4すみ。
#     fig4・fig5：板から うしろへ 出た 形（金の まるい 頭）の かたまり 4こ／fig8：板の 絵の 明るい 灰色（ビスの 絵）の かたまり 4こ
#   ・もとの ビスは 消す：出た 形は 板の 面まで おしこむ（穴を あけない）・板の 色に ぬる／絵の ビスは 板の 色で ぬり直す
#   ・新しい ビス：まるい 頭（球の 一部：半径 R・高さ 0.45R）の 形を 足す（10 まわり × 40）。頂点の 法線は 球の 向き
#     絵：あいた 所の 四角 1つ（4こ とも 同じ）に シルバー（十字の みぞ・まん中の くぼみ：fig_screw.py と 同じ 形・法線の 絵で みぞの かげ）
import json, os, shutil, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fig_paint as FPa
import fig_rim as FR
import fig_screw as FS

PAR = {4: dict(mode='geo'), 5: dict(mode='geo'), 8: dict(mode='tex')}
HR = 0.45                                   # 頭の 高さ ÷ 半径
SILVER, SLOT = np.array([0.74, 0.75, 0.77]), np.array([0.30, 0.31, 0.33])      # 自然な シルバー（fig3 の 0.80 より すこし おちついた 色）
ROUGH, ROUGH_SLOT = 0.26, 0.5


def board(base, n):
    p = FR.PAR[n]; bd = json.load(open(base + '_board.json'))
    B = dict(cx=bd['c'][0], cy=bd['c'][1], cz=bd['c'][2], RP=p['RP'])
    B['AX'], B['AY'] = bd['w'] / 2 + p['UIN'] - p['RP'], bd['h'] / 2 + p['UIN'] - p['RP']
    return B, p


def clusters(xy, w, cell=0.01, minw=0.0):
    """xy の 点（重み w）を ます（1cm）で つながる かたまりに：まん中（重み つき）と 点の 番号"""
    g = np.floor(xy / cell).astype(int); g -= g.min(0)
    grid = np.zeros(g.max(0) + 1, bool); grid[g[:, 0], g[:, 1]] = True
    lab, nl = nd.label(nd.binary_dilation(grid, iterations=1))
    li = lab[g[:, 0], g[:, 1]]; out = []
    for k in range(1, nl + 1):
        q = np.nonzero(li == k)[0]
        if w[q].sum() <= minw: continue
        out.append((w[q].sum(), (xy[q] * w[q, None]).sum(0) / w[q].sum(), q))
    out.sort(key=lambda t: -t[0])
    return out


def find(D, col, mr, B, p, mode):
    V, T = D['V'].astype(np.float64), D['T']; P = V[T]; C = P.mean(1); fn = FPa.face_normals(D)
    v = C[:, 2] - B['cz']; ins = FR.inside(V, T, B, p, C)
    back = ins & (fn[:, 2] < -0.95); vb = float(np.median(v[back]))
    # 板の 角（輪の 中の 判定の ふち）も：同じ 高さの うしろ 向きの 平らな 面（板の ふちから 0.05 の 中）
    #   大きい 三角（まん中が 板の 外：⑤ の 下の ビスの 絵が のって いる）も 入る ように、頂点が 1つ でも 板の 近くなら
    nearV = (np.abs(V[:, 0] - B['cx']) < B['AX'] + B['RP'] + 0.05) & (np.abs(V[:, 1] - B['cy']) < B['AY'] + B['RP'] + 0.05)
    near = nearV[T].any(1)
    back = back | (near & (fn[:, 2] < -0.95) & (np.abs(v - vb) < 0.003))
    area = 0.5 * np.linalg.norm(np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]), axis=1)
    if mode == 'geo':
        cand = ins & (v < vb - 0.002)
        cl = clusters(C[cand, :2], area[cand])[:4]
        assert len(cl) == 4, ('ビスが 4こ で ない', len(cl))
        out = []
        for _, c, q in cl:
            ids = np.nonzero(cand)[0][q]
            vv = V[np.unique(T[ids])]; R = float(np.hypot(vv[:, 0] - c[0], vv[:, 1] - c[1])[vv[:, 2] - B['cz'] < vb - 0.0015].max())
            out.append(dict(c=c, R=R, h=float(vb - (vv[:, 2] - B['cz']).min())))
    else:
        S = col.shape[0]; pos, fnm, tid, cov = FPa.texmaps(D, S)
        on = cov & (tid >= 0); on[on] = back[tid[on]]
        c = col[on]; mx, mn = c.max(1), c.min(1)
        silver = (mx > 0.32) & ((mx - mn) < 0.25 * mx)
        Q = pos[on][silver]
        cl = clusters(Q[:, :2], np.ones(len(Q)), cell=0.006, minw=30)[:4]
        assert len(cl) == 4, ('絵の ビスが 4こ で ない', len(cl))
        out = []
        for _, cc, q in cl:
            R = float(np.percentile(np.hypot(Q[q, 0] - cc[0], Q[q, 1] - cc[1]), 98))
            out.append(dict(c=cc, R=R, h=0.0))
    out.sort(key=lambda s: (round(s['c'][1], 1), s['c'][0]))
    return out, vb, back


def dome(c, R, zb, H, NR=10, NS=40):
    """まるい 頭（球の 一部）：うしろ（−z）向き。頂点・法線・三角・板の 上の (u, v)（−1〜1）"""
    h = H / R; rho = (1 + h * h) / (2 * h)
    rr = np.concatenate([[0.0], np.sin(np.linspace(0, np.pi / 2, NR + 1)[1:]) ])        # ふちの 近くを こまかく
    Vs, Ns, UV = [], [], []
    for i, r in enumerate(rr):
        ks = [0] if i == 0 else range(NS)
        for k in ks:
            a = 2 * np.pi * k / NS; u, w = r * np.cos(a), r * np.sin(a)
            z = np.sqrt(max(rho * rho - r * r, 0)) - (rho - h)
            Vs.append([c[0] + u * R, c[1] + w * R, zb - z * R]); nn = np.array([u, w, -np.sqrt(max(rho * rho - r * r, 0))]) / rho
            Ns.append(nn); UV.append([u, w])
    Tl = []
    for k in range(NS): Tl.append([0, 1 + k, 1 + (k + 1) % NS])
    for i in range(1, NR):
        o0, o1 = 1 + (i - 1) * NS, 1 + i * NS
        for k in range(NS):
            a, b, c2, d = o0 + k, o0 + (k + 1) % NS, o1 + k, o1 + (k + 1) % NS
            Tl += [[a, c2, d], [a, d, b]]
    return np.array(Vs), np.array(Ns), np.array(Tl), np.array(UV), rho


def paint(col, nrm, mr, spot, Bk, rho):
    """ビスの 頭の 絵（u・v：四角の 中の −1〜1 ＝ ビスの x・y）：fig_screw.paint_screw と 同じ みぞ・球の 一部の 法線"""
    a = np.array([0.0, 0.0, -1.0]); e1 = np.array([1.0, 0.0, 0.0]); e2 = np.array([0.0, 1.0, 0.0])
    for img in (col, nrm, mr):
        x0, y0, b = FS.block(img, spot, Bk)
        j, i = np.mgrid[0:b, 0:b].astype(np.float64)
        u = (i + 0.5) / b * 2 - 1; v = (j + 0.5) / b * 2 - 1
        r0 = np.hypot(u, v); rr = np.minimum(r0, 1.0); k = np.where(r0 > 1, 1 / np.maximum(r0, 1e-9), 1.0); uu, vv = u * k, v * k
        w, L, pit = 0.11, 0.62, 0.2
        inH = (np.abs(vv) < w) & (np.abs(uu) < L); inV = (np.abs(uu) < w) & (np.abs(vv) < L); inP = rr < pit
        groove = inH | inV | inP
        if img is nrm:
            nz = np.sqrt(np.maximum(rho * rho - rr * rr, 1e-4)) / rho; nx, ny = uu / rho, vv / rho; gk = 1.1
            tH = inH & ~inV; tV = inV & ~inH
            ny = np.where(tH, ny - np.sign(vv) * gk, ny); nx = np.where(tV, nx - np.sign(uu) * gk, nx)
            endH = tH & (np.abs(uu) > L - w); endV = tV & (np.abs(vv) > L - w)
            nx = np.where(endH, nx - np.sign(uu) * gk * 0.8, nx); ny = np.where(endV, ny - np.sign(vv) * gk * 0.8, ny)
            rq = np.maximum(rr, 1e-6); nx = np.where(inP, nx - uu / rq * gk * 0.9, nx); ny = np.where(inP, ny - vv / rq * gk * 0.9, ny)
            N = nx[..., None] * e1 + ny[..., None] * e2 + nz[..., None] * a; N /= np.linalg.norm(N, axis=2, keepdims=True)
            img[y0:y0 + b, x0:x0 + b] = N * 0.5 + 0.5
        elif img is col:
            edge = np.clip((rr - 0.9) / 0.1, 0, 1)[..., None]
            img[y0:y0 + b, x0:x0 + b] = np.where(groove[..., None], SLOT, SILVER) * (1 - 0.25 * edge)
        else:
            rough = np.where(groove, ROUGH_SLOT, ROUGH)
            img[y0:y0 + b, x0:x0 + b] = np.stack([np.ones_like(rough), rough, np.ones_like(rough)], 2)      # 赤 1：法線の 絵（みぞの かげ）


def run(work, src, dst, n):
    p0 = PAR[n]
    os.makedirs(os.path.join(work, dst), exist_ok=True)
    if src != dst:
        for s_ in ('.npz', '_c.webp', '_n.webp', '_m.webp', '_board.json'):
            shutil.copy(os.path.join(work, src, f'fig{n}' + s_), os.path.join(work, dst, f'fig{n}' + s_))
    base = os.path.join(work, dst, f'fig{n}')
    D, col, nrm, mr = FPa.load(base); B, p = board(base, n)
    screws, vb, back = find(D, col, mr, B, p, p0['mode'])
    V, T, UVc = D['V'].astype(np.float64), D['T'], D['UVc'].astype(np.float64)
    N = D['N'].astype(np.float64) if 'N' in D else None
    zb = B['cz'] + vb
    # 板の 色（うしろの 平らな 面の まん中）
    S = col.shape[0]; Sm = mr.shape[0]; uc = UVc[back].mean(1)
    pcol = np.median(col[np.clip((uc[:, 1] * S).astype(int), 0, S - 1), np.clip((uc[:, 0] * S).astype(int), 0, S - 1)], 0)
    pmr = np.median(mr[np.clip((uc[:, 1] * Sm).astype(int), 0, Sm - 1), np.clip((uc[:, 0] * Sm).astype(int), 0, Sm - 1)], 0)
    C = V[T].mean(1)
    plate_uv = None
    for s in screws:
        R = s['R']; cx, cy = s['c']
        if p0['mode'] == 'geo':
            # もとの 頭：板より うしろの 頂点を 板の 面へ（xy の まわり 1.3R の 中）・その 三角は 板の 色の 点を 読む
            dv = np.hypot(V[:, 0] - cx, V[:, 1] - cy)
            mv = (dv < R * 1.3) & (V[:, 2] < zb - 1e-4); V[mv, 2] = zb
            tri = np.nonzero((np.hypot(C[:, 0] - cx, C[:, 1] - cy) < R * 1.3) & np.isin(T, np.nonzero(mv)[0]).any(1))[0]
            if plate_uv is None:
                # 板の 色・法線の まん中に いちばん 近い 点（ビスから はなれた 板の 三角の まん中）
                bi = np.nonzero(back)[0]; ub = UVc[bi].mean(1); Sn = nrm.shape[0]
                cc = col[np.clip((ub[:, 1] * S).astype(int), 0, S - 1), np.clip((ub[:, 0] * S).astype(int), 0, S - 1)]
                nn = nrm[np.clip((ub[:, 1] * Sn).astype(int), 0, Sn - 1), np.clip((ub[:, 0] * Sn).astype(int), 0, Sn - 1)]
                far = np.min([np.hypot(C[bi, 0] - s2['c'][0], C[bi, 1] - s2['c'][1]) for s2 in screws], 0) > 0.1
                score = np.abs(cc - pcol).sum(1) + np.abs(nn - np.median(nn, 0)).sum(1) + 10 * ~far
                plate_uv = ub[np.argmin(score)]
            UVc[tri] = plate_uv
            # 頭の まわりの 板（もとの 金の ねもとの 色が のこる 輪）も 板の 色の 点を 読む
            vC = C[:, 2] - B['cz']
            ring = np.nonzero((np.hypot(C[:, 0] - cx, C[:, 1] - cy) < R * 1.45) & (np.abs(vC - vb) < 0.006))[0]
            UVc[ring] = plate_uv
            s['old'] = int(len(tri)); s['moved'] = int(mv.sum()); s['ring'] = int(len(ring))
        else:
            # 絵の ビス：板の 点（R の 1.25 倍の 中）を 板の 色で ぬり直す
            for img, val in ((col, pcol), (mr, pmr), (nrm, None)):
                Si = img.shape[0]; pos, fnm, tid, cov = FPa.texmaps(D, Si)
                onb = cov & (tid >= 0); onb[onb] = back[tid[onb]]
                hit = onb & (np.hypot(pos[..., 0] - cx, pos[..., 1] - cy) < R * 1.25)
                if val is None: img[hit] = np.median(img[onb], 0)
                else: img[hit] = val
            s['old'] = 0
    D['V'] = V.astype(np.float32)
    # 新しい 頭の 絵の 場所：あいた 所の いちばん 大きい 四角
    occ = FS.occupied(UVc, np.ones(len(UVc), bool), S)
    spot, Bk = FS.biggest(occ, FS.PAD)
    Rm = float(np.median([s['R'] for s in screws]))
    Vn, Nn, Tn, UVn, rho = dome((0, 0), 1.0, 0.0, HR)
    addV, addN, addT, addUV = [], [], [], []
    nb = len(V)
    for s in screws:
        R = Rm; cx, cy = s['c']
        Vd = np.stack([cx + Vn[:, 0] * R, cy + Vn[:, 1] * R, zb + 0.0008 + Vn[:, 2] * R], 1)      # ふちは 板の 中へ 0.8mm（すき間 なし）
        addT.append(Tn + nb + sum(len(x) for x in addV)); addV.append(Vd); addN.append(Nn)
        uvc = np.stack([(spot[0] + (UVn[:, 0] * 0.5 + 0.5) * Bk) / S, (spot[1] + (UVn[:, 1] * 0.5 + 0.5) * Bk) / S], 1)
        addUV.append(uvc[Tn])
    if N is None:
        fn = FPa.face_normals(D); N = np.zeros((nb, 3)); np.add.at(N, T.ravel(), np.repeat(fn, 3, 0)); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
    D['V'] = np.concatenate([V] + addV).astype(np.float32); D['N'] = np.concatenate([N] + addN).astype(np.float32)
    D['T'] = np.concatenate([T] + addT).astype(np.int32); D['UVc'] = np.concatenate([UVc] + addUV).astype(np.float32)
    paint(col, nrm, mr, spot, Bk, rho)
    FPa.save(base, D, col, nrm, mr)
    info = dict(n=n, mode=p0['mode'], vb=round(vb, 4), R=round(Rm, 4), H=round(Rm * HR, 4), spot=list(map(int, spot)), B=int(Bk),
                screws=[dict(c=[round(float(s['c'][0]), 4), round(float(s['c'][1]), 4)], R=round(s['R'], 4), old=s['old']) for s in screws])
    json.dump(info, open(base + '_screw.json', 'w')); print(f'fig{n} ビス', info)


if __name__ == '__main__':
    AV = [a for a in sys.argv[1:] if not a.startswith('--')]
    run(os.path.abspath(AV[0]), AV[1], AV[2], int(AV[3]))
