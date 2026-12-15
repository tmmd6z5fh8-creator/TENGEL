# 思い出フィギュア ① ロイヤルポニー（fig1）の 大理石の 台を きれいに・うらの わくを 平らに（第4.288版）
#   まさちゃん 2026/12/15 01:44（4まいの 写真）「思い出フィギュアの一枚目、二枚目の赤丸のところ大理石のデザインに変な金色が入ってる、三枚目の赤丸、大理石のところがグレーになってる。
#     四枚目の赤線のところ、ガタガタで絵が汚いから、表面フラットに綺麗に仕上げて！」
#   python3 kisekae/fig/fig_marble.py <今の ios/fig_assets の 写し> <第4.285版の fg1（直す 前）> <出す フォルダ>
#   ・横の 大理石の 金の とげ：第4.286版の 前の わく（fig_back.py の fix_rim1）が、前の わくの 帯の 中に ある 横・上の 大理石の 三角も
#     「わく」と して えらんで 金 ひとつに して いた（わくの 帯が 台の 奥まで とどいて いた）。→ その 三角は もとの 貼り方（第4.285版の 頂点）に もどす
#   ・大理石の 台（横 2つ・上の まるい 面・王冠の 下の 筒の 上）：3D の 場所で 決める 大理石（白・うすい 灰色の すじ：島の つなぎ目を またいでも 同じ）で 塗り直す。
#     もとの 絵の 金の しみ・ピンクの しみ・上の 面の 灰色は のこらない。うしろの 金の 帯（わくの まわり）と 前の 金の 帯は まっすぐな 線で 分ける
#     光り方：大理石の 三角 だけの 頂点に して、まわりの 面の 向きの 平均（なめらかな 頂点の 法線・金属／あらさ の 赤 0）
#   ・うらの わく（黒い 板の まわりの 金）：第4.286版の 前の わくと 同じ 金 ひとつ（同じ 四角）・頂点の 法線は 断面で そろえる（fig_rim.prof_normals）
#   ・絵の 書き方は fig_back.py（webp_yuv：かえた 点 だけ 作り直す・m／ms は 劣化なし）
import json, os, sys
import numpy as np
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..'))
import fig_back as FB                              # noqa: E402
import fig_prep as FP                              # noqa: E402

# 台の 決まり（① の 形：右の 横 x≈0.745・左の 横 x≈−0.712・上の まるい 面 y≈1.60・うらの 板 z≈−0.545・前の ボード z≈−0.31）
BOX = dict(x=(-0.735, 0.765), y=(0.585, 1.64), z=(-0.528, -0.10))
ZB = -0.488        # うしろの 金の 帯（うらの わくの まわり）の 前の はし（台の 横・上：これより うしろは 金）
ZF = -0.302        # 前の 金の 帯（前の わく）の うしろの はし（横 だけ：これより 前は 金）
ZT = -0.165        # 上の 面の 前の はし（月桂樹・王冠の 下）
CYL = dict(c=(0.045, -0.22), r=0.125, y=1.88)     # 王冠の 下の 筒の 上の 面（まるい 板）
YTOP = 1.625       # 上の まるい 面の いちばん 上（これより 上は 筒・月桂樹・王冠）


def spot_of(UV, I, sq):
    x0, y0, b = sq; u = UV[I] * 2048
    return ((u[..., 0] >= x0 - 1) & (u[..., 0] <= x0 + b + 1) & (u[..., 1] >= y0 - 1) & (u[..., 1] <= y0 + b + 1)).all(1)


def tri_colors(D):
    c = np.median(FB.tex_at(D['tex']['c'], D['UV'][D['I']]).reshape(-1, 3, 3), 1)
    mx, mn = c.max(1), c.min(1)
    return c, mx, (mx - mn) / np.maximum(mx, 1e-6)


def select(D, D0, rim):
    """大理石の 三角（M）・うらの わくの 三角（F）"""
    P, I = D['P'], D['I']; fn, ar = FB.face_normals(P, I); C = P[I].mean(1)
    # 色は 第4.285版の 貼り方で 見る（今の わくの 金の 四角に なった 三角も もとの 色で）
    I0 = D0['I']; n0 = len(I0)
    c0 = np.zeros((len(I), 3)); c0[:n0] = np.median(FB.tex_at(D0['tex']['c'], D0['UV'][I0]).reshape(-1, 3, 3), 1)
    c0[n0:] = np.median(FB.tex_at(D['tex']['c'], D['UV'][I[n0:]]).reshape(-1, 3, 3), 1)
    mx, mn = c0.max(1), c0.min(1); sat = (mx - mn) / np.maximum(mx, 1e-6)
    blue = (c0[:, 2] > c0[:, 0] * 1.4) & (c0[:, 2] > 0.3) & (sat > 0.45)          # リボンの 青（上の 面の 青っぽい 灰色は 入れない）
    red = (c0[:, 0] > 0.45) & (c0[:, 1] < c0[:, 0] * 0.45) & (c0[:, 2] < c0[:, 0] * 0.5)
    inb = (C[:, 0] > BOX['x'][0]) & (C[:, 0] < BOX['x'][1]) & (C[:, 1] > BOX['y'][0]) & (C[:, 1] < BOX['y'][1]) & (C[:, 2] > BOX['z'][0]) & (C[:, 2] < BOX['z'][1])
    side = (np.abs(fn[:, 0]) > np.abs(fn[:, 1])) & (np.abs(fn[:, 0]) > 0.6)
    up = (fn[:, 1] >= np.abs(fn[:, 0])) & (fn[:, 1] > 0.3)
    # 横：右は x ≈ 0.745・左は x ≈ −0.712 の 近く（リボン・本・ランプは 外）
    onR = side & (fn[:, 0] > 0) & (C[:, 0] > 0.70) & (C[:, 0] < 0.765)
    onL = side & (fn[:, 0] < 0) & (C[:, 0] < -0.675) & (C[:, 0] > -0.735)
    sideM = (onR | onL) & (C[:, 2] < ZF + 0.004)
    # 上の まるい 面（肩まで）：上 向き・高さ 1.40〜YTOP・前は ZT まで（筒の 下は 入れない）
    rc = np.hypot(C[:, 0] - CYL['c'][0], C[:, 2] - CYL['c'][1])
    #   灰色（もとの 上の 面の 色）は 前の はし まで・金色は ZT より うしろ だけ（前は 月桂樹・前の わく）
    lum = c0 @ [0.299, 0.587, 0.114]; grayish = (sat < 0.45) & (lum > 0.2) & (lum < 0.8) & ~((c0[:, 0] > c0[:, 2] * 1.25) & (sat > 0.3))
    topM = up & (C[:, 1] > 1.40) & (C[:, 1] < YTOP) & (grayish | ((C[:, 2] < ZT) & (rc > 0.17)))
    # 肩（横と 上の あいだ：向きが ななめ）
    shM = ~side & ~up & (C[:, 1] > 1.40) & (C[:, 1] < YTOP) & (np.abs(fn[:, 2]) < 0.5) & ((C[:, 0] > 0.55) | (C[:, 0] < -0.52)) & (C[:, 2] < ZF + 0.004)
    M = inb & (sideM | topM | shM) & ~blue & ~red
    # 筒の 上の まるい 板
    cylM = (fn[:, 1] > 0.9) & (C[:, 1] > CYL['y']) & (C[:, 1] < 1.96) & (rc < CYL['r'])
    M = M | cylM
    # 大理石の 中に はさまった 細い とげ（もとの 絵で 青・金・灰色の 三角：上の 面の リボンの そば・筒の まわり）：3つの 頂点が ぜんぶ 大理石の 三角の 頂点 ＝ 同じ 面 → 大理石へ
    #   （リボン・月桂樹・わくは 別の 形の 頂点を 持つ ので 入らない）。2回（とげの かたまり）
    pid = weld(P); area_ok = ((up | side) & inb) | ((fn[:, 1] > 0.5) & (C[:, 1] > CYL['y'] - 0.02) & (rc < CYL['r'] + 0.01))
    emb = 0
    for _ in range(2):
        mv = np.zeros(pid.max() + 1, bool); mv[pid[I[M]].ravel()] = True
        add = area_ok & ~M & ~red & mv[pid[I]].all(1)
        emb += int(add.sum()); M = M | add
    # うらの わく：うらの 板の 高さ（z≈−0.545）から 台の うしろの まるい ふち まで・板・ビス・青・暗い 所 は 入れない
    sp = D['m']['p286']
    plate = spot_of(D['UV'], I, sp['back']); screw = spot_of(D['UV'], I, sp['screw'])
    #   黒い 板の まわりの 暗い 三角（板の 高さの 平らな 所は 板へ：main の ②／わくの 内の かべ・板の まわりの みぞ は わくの 金へ：板の りんかくが ぎざぎざに 見えた）
    F = (C[:, 2] < BOX['z'][0]) & (C[:, 2] > -0.565) & (C[:, 0] > -0.75) & (C[:, 0] < 0.78) & (C[:, 1] > 0.59) & (C[:, 1] < 1.66) & ~plate & ~screw & ~blue & ~red
    F &= ~M
    return M, F, dict(rim_in_M=int((M & rim).sum()), rim_in_F=int((F & rim).sum()), cyl=int(cylM.sum()), embedded=emb)


def weld(P):
    """同じ 場所の 頂点を 1つに（UV の 継ぎ目で 分かれた 頂点）"""
    _, pid = np.unique(np.round(P / 1e-6).astype(np.int64), axis=0, return_inverse=True)
    return pid.reshape(-1)


def corner_normals(D, ts, crease, ctx=None):
    """三角 ts の 角ごとの 頂点の 法線：同じ 場所の 頂点を 使う 三角（ctx）の うち、面の 向きが crease 度 より 折れて いない ものの 向きの 平均（面積の 重み）"""
    P, I = D['P'], D['I']; fn, ar = FB.face_normals(P, I)
    pid = weld(P); ctx = np.arange(len(I)) if ctx is None else ctx
    cp = pid[I[ctx]].ravel(); ct = np.repeat(ctx, 3)
    o = np.argsort(cp, kind='stable'); cp, ct = cp[o], ct[o]
    st = np.searchsorted(cp, np.arange(pid.max() + 2))
    cosc = np.cos(np.radians(crease)); out = np.zeros((len(ts), 3, 3))
    for i, t in enumerate(ts):
        for k in range(3):
            v = pid[I[t, k]]; nb = np.unique(ct[st[v]:st[v + 1]])
            ok = nb[(fn[nb] @ fn[t]) > cosc]
            nn = (fn[ok] * ar[ok, None]).sum(0) if len(ok) else fn[t]
            out[i, k] = nn / max(np.linalg.norm(nn), 1e-12)
    return out


def split_corners(D, ts, cn, uvf):
    """角ごとの 新しい 頂点（同じ 頂点・同じ 向き は まとめる）：UV＝uvf(もとの 頂点の 番号, 場所)・法線＝cn"""
    I = D['I']; ci = I[ts].ravel(); c = cn.reshape(-1, 3)
    key = np.c_[ci, np.round(c * 2000).astype(np.int64)]
    _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)
    base = len(D['P']); vi = ci[first]
    D['P'] = np.concatenate([D['P'], D['P'][vi]]); D['UV'] = np.concatenate([D['UV'], uvf(vi, D['P'][vi])])
    D['N'] = np.concatenate([D['N'], c[first]])
    I2 = D['I'].copy(); I2[ts] = (base + inv).reshape(-1, 3); D['I'] = I2
    return base, len(first)


def paint_mask(D, sel, S):
    """絵（S×S）の 上で 三角 sel が 使う 点（ほかの 三角と 重なる 点・細い 三角の 点は のぞく）と 島の すぐ 外 3点：
       W（塗る 点）・Q（その 点の 3D の 位置：外の 点は いちばん 近い 中の 点）・T（三角の 番号）"""
    L = FP.lib(); P, I, UV = D['P'], D['I'], D['UV']
    pos, cov = FP.mesh_pos(L, P, I, UV[I], S)
    idx = np.arange(len(I) * 3, dtype=np.int32).reshape(-1, 3)
    tid, _ = FP.uv_raster(L, UV[I].reshape(-1, 2), idx, np.repeat(np.arange(len(I), dtype=np.float64)[:, None, None], 3, 1), S, S)
    tid = np.where(cov, np.rint(tid[..., 0]).astype(np.int64), -1)
    on = cov & (tid >= 0); on[on] = sel[tid[on]]
    nsel = ~sel
    _, covN = FP.mesh_pos(L, P, I[nsel], UV[I[nsel]], S)
    U = UV[I[nsel]]; f = np.linspace(0, 1, 9)[None, :, None]
    E = np.concatenate([U[:, a_, None] * (1 - f) + U[:, b_, None] * f for a_, b_ in ((0, 1), (1, 2), (2, 0))], 1).reshape(-1, 2)
    E = np.concatenate([E, U.mean(1)])
    thin = np.zeros((S, S), bool); thin[np.clip((E[:, 1] * S).astype(int), 0, S - 1), np.clip((E[:, 0] * S).astype(int), 0, S - 1)] = True
    covN = covN | nd.binary_dilation(thin, iterations=1)
    on &= ~covN
    dt, (iy, ix) = nd.distance_transform_edt(~on, return_indices=True)
    ring = (~cov) & (dt <= 3) & ~covN
    W = on | ring
    return W, pos[iy, ix], tid[iy, ix], on


def rr_sdf(Q, B):
    """角の 丸い 四角（xy）までの きょり（中は −）"""
    qx, qy = np.abs(Q[:, 0] - B['cx']) - B['AX'], np.abs(Q[:, 1] - B['cy']) - B['AY']
    return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - B['RP']


def cut_plate(D, bspot, gspot, tsF):
    """うらの 板（黒の 四角）と わく（金の 四角）の さかいを、角の 丸い 四角 1本（さかいの 線に あてはめた もの）で 切る：
       線の 中 ＝ 黒（板の 四角・法線は まうしろ）・外 ＝ 金（わくの 四角：板の 高さの 平らな 所は 法線 まうしろ・わくの かべは 今の 法線）。
       線を またぐ 三角は 線で 2つに 分ける（新しい 頂点は 線の 上）"""
    P, I, UV = D['P'], D['I'], D['UV']
    plate = spot_of(UV, I, bspot); gold = np.zeros(len(I), bool); gold[tsF] = True
    C = P[I].mean(1); zp = float(np.median(C[plate, 2]))
    # さかいの 点：板の 三角の ふちの 辺（板の 三角 1つ だけが 使う 辺）の まん中と はし（下の 辺は わくの 三角の 外で、わくとは 辺を 分けない ので 板の ふちで 見る）
    pid = weld(P); E = {}
    for t in np.nonzero(plate)[0]:
        for k in range(3):
            a, b = int(pid[I[t, k]]), int(pid[I[t, (k + 1) % 3]]); e = (min(a, b), max(a, b))
            E.setdefault(e, [0, None])[0] += 1; E[e][1] = (I[t, k], I[t, (k + 1) % 3])
    ed = [v[1] for v in E.values() if v[0] == 1]
    bp = np.array([(P[i, :2] + P[j, :2]) / 2 for i, j in ed] + [P[i, :2] for i, j in ed])
    lo, hi = np.percentile(bp, 1, 0), np.percentile(bp, 99, 0); cx, cy = (lo + hi) / 2
    hw, hh = (hi - lo) / 2
    # 辺ごとに まっすぐな 所（角から 0.15 はなれた 所）の さかいの 点の まん中 → 四角の 大きさ・角の 丸みは さかいに いちばん 合う もの
    st = lambda m: float(np.median(m)) if len(m) else None
    L_ = st(bp[(np.abs(bp[:, 1] - cy) < hh - 0.15) & (bp[:, 0] < cx)][:, 0]); R_ = st(bp[(np.abs(bp[:, 1] - cy) < hh - 0.15) & (bp[:, 0] > cx)][:, 0])
    B_ = st(bp[(np.abs(bp[:, 0] - cx) < hw - 0.15) & (bp[:, 1] < cy)][:, 1]); T_ = st(bp[(np.abs(bp[:, 0] - cx) < hw - 0.15) & (bp[:, 1] > cy)][:, 1])
    cx, cy = (L_ + R_) / 2, (B_ + T_) / 2; hw, hh = (R_ - L_) / 2, (T_ - B_) / 2
    best = None
    for rp in np.arange(0.02, 0.16, 0.005):
        Bq = dict(cx=cx, cy=cy, AX=hw - rp, AY=hh - rp, RP=rp); e_ = float(np.median(np.abs(rr_sdf(bp, Bq))))
        if best is None or e_ < best[0]: best = (e_, Bq)
    B = best[1]; dev = rr_sdf(bp, B)
    # 切る
    s = rr_sdf(P, B)
    tris = np.nonzero(plate | gold)[0]
    newP, newUV, newN, newT, drop = [], [], [], [], []
    nb = len(P)
    I2 = I.copy(); cur = [None]          # 三角の 番号は かえない：もとの 三角の 所に 1つ目・ふえた ぶんは うしろへ（ためしが 三角の 番号で 島を 見る：test_v264 の しっぽ）
    def add(pts, black, nrm):
        base = nb + len(newP)
        for q, n_ in zip(pts, nrm):
            newP.append(q); newN.append(n_)
            newUV.append(FB.spot_uv(bspot if black else gspot, q[None, :2] * 0 + 0.5, 0.5)[0])
        if cur[0] is not None: I2[cur[0]] = [base, base + 1, base + 2]; cur[0] = None
        else: newT.append([base, base + 1, base + 2])
    back = np.array([0.0, 0.0, -1.0]); nsplit = nflip = 0
    for t in tris:
        sv = s[I[t]]; isP = bool(plate[t])
        if (sv <= 0).all() and isP: continue
        if (sv >= 0).all() and not isP: continue
        Pt = P[I[t]]; Nt = D['N'][I[t]] if not isP else np.tile(back, (3, 1))
        if (sv <= 0).all() or (sv >= 0).all():      # 線の 向こうに まるごと ある：色 だけ かえる
            black = bool((sv <= 0).all()); drop.append(t); nflip += 1; cur[0] = t
            add(list(Pt), black, [back] * 3 if black or isP else list(Nt)); continue
        # 線で 分ける：1点 だけ ちがう がわ（k）
        neg = sv < 0; k = int(np.nonzero(neg if neg.sum() == 1 else ~neg)[0][0]); a_, b_ = (k + 1) % 3, (k + 2) % 3
        def cut(i, j):      # 辺の 上で 線（本当の きょり 0）の 所を 2つに 分けて さがす（角の 丸みでも 線の 上）
            lo_, hi_ = 0.0, 1.0
            for _ in range(32):
                mid = (lo_ + hi_) / 2; sm = rr_sdf((Pt[i] + mid * (Pt[j] - Pt[i]))[None], B)[0]
                if (sm < 0) == (sv[i] < 0): lo_ = mid
                else: hi_ = mid
            w = (lo_ + hi_) / 2; return Pt[i] + w * (Pt[j] - Pt[i]), Nt[i] + w * (Nt[j] - Nt[i])
        qa, na = cut(k, a_); qb, nb_ = cut(k, b_)
        kin = bool(sv[k] < 0)                        # k の がわが 中（黒）
        drop.append(t); nsplit += 1; cur[0] = t
        # k の がわ（三角 1つ）・のこり（四角 → 三角 2つ）：まわる 向きは もとと 同じ
        add([Pt[k], qa, qb], kin, [back] * 3 if kin or isP else [Nt[k], na, nb_])
        add([qa, Pt[a_], Pt[b_]], not kin, [back] * 3 if (not kin) or isP else [na, Nt[a_], Nt[b_]])
        add([qa, Pt[b_], qb], not kin, [back] * 3 if (not kin) or isP else [na, Nt[b_], nb_])
    D['P'] = np.concatenate([P, np.array(newP)]); D['UV'] = np.concatenate([UV, np.array(newUV)]); D['N'] = np.concatenate([D['N'], np.array(newN)])
    D['I'] = np.concatenate([I2, np.array(newT, np.int64).reshape(-1, 3)])
    return dict(B={k: round(float(v), 4) for k, v in B.items()}, zp=round(zp, 4), boundary=int(len(bp)), dev_med=round(float(np.median(np.abs(dev))), 4),
                dev_max=round(float(np.abs(dev).max()), 4), split=nsplit, flip=nflip)


def main(src, pre, out):
    D = FB.load(src, 1); D0 = FB.load(pre, 1)
    n0, nv0 = len(D0['I']), len(D0['P'])
    # 第4.285版の 頂点は 今の 頂点の はじめに そのまま ある（ふえた 頂点は うしろ）
    same = np.abs(D['P'][:nv0] - D0['P']).max(1) < 2e-4
    assert same.mean() > 0.995 and np.array_equal(D['UV'][:nv0], D0['UV']), ('頂点が ちがう', same.mean())
    sp = D['m']['p286']
    rim = spot_of(D['UV'], D['I'], sp['rim'])
    M, F, info = select(D, D0, rim)
    # ① 大理石に 入った わくの 三角 → もとの 貼り方へ
    back = np.nonzero(M & rim)[0]; assert (back < n0).all()
    D['I'][back] = D0['I'][back]
    info['revert'] = int(len(back))
    P, I = D['P'], D['I']; fn, ar = FB.face_normals(P, I); C = P[I].mean(1)
    # ② うらの 板の 高さの 平らな 三角（わくの 黒い はし）→ 板（第4.286版の 板の 四角：黒 ひとつ・法線は まうしろ）
    plate = spot_of(D['UV'], I, sp['back']); zp = float(np.median(C[plate, 2]))
    xl, xr = np.percentile(C[plate, 0], [0.5, 99.5]); yb, yt = np.percentile(C[plate, 1], [0.5, 99.5])
    pl2 = F & (np.abs(C[:, 2] - zp) < 0.0025) & (fn[:, 2] < -0.95) & (C[:, 0] > xl - 0.03) & (C[:, 0] < xr + 0.03) & (C[:, 1] > yb - 0.03) & (C[:, 1] < yt + 0.03)
    F = F & ~pl2
    # 金・大理石の 絵の 値（金＝第4.286版の 前の わくの 四角の 色・金属／あらさ）
    rx, ry, rb = sp['rim']; gc = D['tex']['c'][ry + rb // 2, rx + rb // 2].copy(); gm = D['tex']['m'][(ry + rb // 2) // 2, (rx + rb // 2) // 2].copy()
    mm = np.array([0.0, 0.482, 0.004])          # 大理石（① の 横の きれいな 所の あらさ・金属）
    info.update(plate_add=int(pl2.sum()), F=int(F.sum()), M=int(M.sum()), gold=[round(float(v), 3) for v in gc], gold_mr=[round(float(v), 3) for v in gm])
    # ③ 大理石の 頂点の 法線（なめらか：40度 より 折れて いない 面の 平均）→ 大理石の 三角 だけの 頂点
    tsM = np.nonzero(M)[0]
    cnM = corner_normals(D, tsM, 40.0)
    # 大理石の 三角で、絵の 点を ほかの（大理石で ない）三角と 分けあって いる もの（もとの 絵の 島の 重なり：前の わくの そばの 横）は その 場で 塗れない
    #   （塗ると ほかの 三角の 色も かわる）→ あとで 絵の あいた 所の 大理石の 四角（色 ひとつ）へ
    L0 = FP.lib(); tM0 = np.nonzero(M)[0]; nM0 = np.nonzero(~M)[0]
    _, covN0 = FP.mesh_pos(L0, P, I[nM0], D['UV'][I[nM0]], 2048)
    _, covM0 = FP.mesh_pos(L0, P, I[tM0], D['UV'][I[tM0]], 2048)
    tidM0, _ = FP.uv_raster(L0, D['UV'][I[tM0]].reshape(-1, 2), np.arange(len(tM0) * 3, dtype=np.int32).reshape(-1, 3),
                            np.repeat(np.arange(len(tM0), dtype=np.float64)[:, None, None], 3, 1), 2048, 2048)
    _, _, _, onM0 = paint_mask(D, M, 2048)                          # 塗れる 点（重なる 点・細い 三角が 読む 点は のぞいた もの）
    #   塗れない 点の 今の 色が 大理石で ない（金・青・灰色：あざやか か 暗い）三角 だけ（白い 点 だけ なら そのまま：すじの 模様を のこす）
    cc = D['tex']['c']; mxc, mnc = cc.max(2), cc.min(2); bad_px = ((mxc - mnc) / np.maximum(mxc, 1e-6) > 0.3) | (cc @ np.array([0.299, 0.587, 0.114]) < 0.5)
    hit = covM0 & ~onM0 & bad_px
    conf = np.unique(tM0[np.clip(np.rint(tidM0[..., 0][hit]).astype(np.int64), 0, len(tM0) - 1)]) if hit.any() else np.zeros(0, np.int64)
    info['shared'] = int(len(conf))
    # 絵を 塗る（頂点を 分ける 前の 形で：場所と 三角の 番号）
    sideT = (np.abs(fn[:, 0]) > np.abs(fn[:, 1])) & (np.abs(fn[:, 0]) > 0.6)
    import fig_marble_tex as MT
    for k, Sz in (('c', 2048), ('cs', 1024)):
        W, Q, T, _ = paint_mask(D, M, Sz)
        q = Q[W]; t = T[W]
        gold = (q[:, 2] < ZB) | (sideT[t] & (q[:, 2] > ZF))
        val = MT.marble(q, 8.2 / Sz)           # 1点の 大きさ（色の 絵 2048 で 約 4mm：① の 横の 大理石と 同じ 細かさ）
        val[gold] = gc
        D['tex'][k][W] = val
        info['texels_' + k] = int(W.sum()); info['gold_' + k] = int(gold.sum())
    # 法線の 絵（赤 0 なので 使わないが、ふちで まざっても 同じ 向きに）・金属／あらさ
    L = FP.lib()
    for kn, km, Sz in (('n', 'm', 1024), ('ns', 'ms', 512)):
        W, Q, T, on = paint_mask(D, M, Sz)
        nM, _ = FP.uv_raster(L, D['UV'][I[tsM]].reshape(-1, 2), np.arange(len(tsM) * 3, dtype=np.int32).reshape(-1, 3), cnM, Sz, Sz)
        q = Q[W]; t = T[W]
        gold = (q[:, 2] < ZB) | (sideT[t] & (q[:, 2] > ZF))
        _, (iy, ix) = nd.distance_transform_edt(~on, return_indices=True)
        nv = nM[iy, ix][W]; nv /= np.maximum(np.linalg.norm(nv, axis=1, keepdims=True), 1e-9)
        D['tex'][kn][W] = nv * 0.5 + 0.5
        mv = np.tile(mm, (len(q), 1)); mv[gold] = (0.0, gm[1], gm[2])
        D['tex'][km][W] = mv
    base, nnew = split_corners(D, tsM, cnM, lambda vi, Q: D['UV'][vi])
    info['M_verts'] = nnew
    if len(conf):
        spM = FB.new_spot(D['UV'], D['I'], [tuple(sp['back']), tuple(sp['screw']), tuple(sp['rim'])], 48)
        FB.fill(D, spM, np.array([199, 180, 172]) / 255.0, (0.5, 0.5, 1.0), tuple(mm))
        vs = D['I'][conf].ravel(); nb0 = len(D['P'])
        D['P'] = np.concatenate([D['P'], D['P'][vs]]); D['N'] = np.concatenate([D['N'], D['N'][vs]])
        D['UV'] = np.concatenate([D['UV'], FB.spot_uv(spM, D['P'][vs][:, :2] * 0 + 0.5, 0.5)])
        D['I'][conf] = (nb0 + np.arange(len(vs))).reshape(-1, 3)
        info['shared_spot'] = list(map(int, spM))
    # ④ うらの わく：前の わくと 同じ 金の 四角・断面で そろえた 頂点の 法線（fig_rim.prof_normals：わくに そって 前後 5cm）
    import fig_rim as FR
    tsF = np.nonzero(F)[0]
    cnF = corner_normals(D, tsF, 30.0, np.nonzero(F | M)[0])
    spot = tuple(sp['rim'])
    baseF, nF = split_corners(D, tsF, cnF, lambda vi, Q: FB.spot_uv(spot, Q[:, :2], 0.5))
    RP = 0.08
    B = dict(cx=(xl + xr) / 2, cy=(yb + yt) / 2, cz=zp, RP=RP, AX=(xr - xl) / 2 - RP, AY=(yt - yb) / 2 - RP)
    Dd = dict(V=D['P'].astype(np.float32), T=D['I'].astype(np.int32), N=D['N'].astype(np.float32))
    fn2, ar2 = FB.face_normals(D['P'], D['I'])
    done, nv_ = FR.prof_normals(Dd, tsF, B, fn2, ar2, ANG=25.0)
    newv = np.arange(baseF, len(D['P'])); D['N'][newv] = Dd['N'].astype(np.float64)[newv]
    info['F_verts'] = nF; info['F_prof'] = [int(done), int(nv_)]
    # ⑤ 板に 足す 三角：第4.286版の 板と 同じ 四角・法線は まうしろ
    tsP = np.nonzero(pl2)[0]
    bspot = tuple(sp['back'])
    FB.split(D, tsP, lambda Q: FB.spot_uv(bspot, Q[:, :2], 0.5), lambda Q, vs: np.tile([0.0, 0.0, -1.0], (len(Q), 1)))
    # ⑥ うらの 板と わくの さかい：角の 丸い 四角 1本で 切る（板の 黒と わくの 金の さかいが 三角の へりの ぎざぎざ だった）
    info['cut'] = cut_plate(D, bspot, spot, tsF)
    D['m']['p288'] = dict(zb=ZB, zf=ZF, M=int(len(tsM)), F=int(len(tsF)), cut=int(info['cut']['split']), rr=info['cut']['B'], ms=info.get('shared_spot'))      # cut：線で 2つに 分けた 三角（1つに つき 三角が 2つ ふえる）・rr：板の ふちの 線（角の 丸い 四角）
    os.makedirs(out, exist_ok=True)
    FB.save(out, 1, D); info['wrote'] = D['wrote']; info.update(v=int(len(D['P'])), f=int(len(D['I'])))
    json.dump(info, open(os.path.join(out, 'fig_marble.json'), 'w'), ensure_ascii=False, indent=1)
    print(json.dumps(info, ensure_ascii=False))
    return D, D0, M, F


if __name__ == '__main__':
    AV = [a for a in sys.argv[1:] if not a.startswith('--')]
    main(*[os.path.abspath(a) for a in AV[:3]])
