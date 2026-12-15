# 思い出フィギュア ① ロイヤルポニー（fig1）の 大理石の 台を きれいに・うらの わくを 平らに（第4.288版・第4.289版）
#   まさちゃん 2026/12/15 01:44（4まいの 写真）「思い出フィギュアの一枚目、二枚目の赤丸のところ大理石のデザインに変な金色が入ってる、三枚目の赤丸、大理石のところがグレーになってる。
#     四枚目の赤線のところ、ガタガタで絵が汚いから、表面フラットに綺麗に仕上げて！」
#   まさちゃん 2026/12/15 11:47（3まいの 写真）「まだ全然汚いよ このフィギュアは元のデータから色合わせて、指示したところは指示通り綺麗に直して！」
#   python3 kisekae/fig/fig_marble.py <今の ios/fig_assets の 写し（第4.287版）> <第4.285版の fg1（直す 前＝元の データ）> <出す フォルダ>
#   第4.289版（元の データの 色）：
#   ・横の 大理石（右・左）：元の 横の 絵の きれいな 大理石の 点 だけで z・y の 平らな 絵を 作り（side_images）、横の 大理石の 所 ぜんぶを その 絵で 塗り直す
#     （島の つなぎ目・三角の へりを またいでも すじが つながる）。元の 絵の 金の しみ（リボンと 大理石の あいだの 金茶色）・ピンクの 落書き・暗い きざみは
#     反対の 横の 元の きれいな 大理石を 色・こさを 合わせて 入れる（さかいは 2cm で なめらかに）。金の ふちの 下の かた・リボンの 上の 角の ふくらみ も 大理石。
#     光り方は なめらかな 頂点の 法線（三角の 面の 向きの 平均）を 法線の 絵に（三角ごとの 明るさの ちがいが 出ない）
#   ・上の まるい 面・王冠の 下の 筒の 上：下の 台の うしろの 元の 大理石（plinth_marble）を 写す。上に のる リボンの 青は 元の まま（細い 青い 落書きの すじは 入れない・
#     ふちの うすい 青は 大理石と まぜる）・リボンの さかいの 三角に のこって いた 元の 灰色も 大理石に（③'）
#   ・うらの わく：下の 棒（板の 下の 暗い みぞ＝白い ぎざぎざの 線・棒の 面）まで 金 ひとつ・断面で そろえた 法線。黒い 板の ふちは 角の 丸い 四角 1本で 切る（はみ出す 金の とげ なし）
#   ・リボンの 上の 角の 金の ふちの 折れ目の 下（こげ茶の きざみ）は くらめの 金（⑤の 3つめ）
#   まさちゃん 2026/12/15 13:10「一枚目、二枚目みたいなのもなくして綺麗にして！三枚目の変なバリみたいなのなくして綺麗にして！」・13:11「左右にこれ残ってるよ！綺麗に直して！」
#   ・うらの 板の 線は 床の ふちの 八角形（角に 平らな 金の 三角 なし）・右の 横の 下の 前の ひれ（白い バリ）は 三角を 1点に つぶす・横の 下の まるい はしも 大理石・上の 面の リボンの 青も 大理石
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
YFB = 0.478        # うらの わくの 下の 棒の 下の はし（これより 下は 下の 台の 上の 棒）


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
    #   第4.289版：下の 棒（y 0.48〜0.59：板の 下の 暗い みぞ＝白い ぎざぎざの 線・棒の 上の 段・棒の 面）も わくへ（台の 上の 棒 y＜0.478 は 入れない）
    F = (C[:, 2] < BOX['z'][0]) & (C[:, 2] > -0.565) & (C[:, 0] > -0.75) & (C[:, 0] < 0.78) & (C[:, 1] > YFB) & (C[:, 1] < 1.66) & ~plate & ~screw & ~blue & ~red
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


PAINT_FAM = [None]          # 台の 中の 三角（main が 決める）


def paint_mask(D, sel, S, relax=False):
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
    if not relax: covN = covN | nd.binary_dilation(thin, iterations=1)      # relax：ほかの 三角が 本当に 使う 点 だけ よける（島の ふちの 点も 塗る：第4.289版の 上の 面）
    if S < 2048:          # 第4.289版：小さい 絵の 1点が 2048 の 絵で 台の 外の 三角の 点を ふくむ ときも よける（島の ふちで ほかの 所の 光り方を かえない）。
        #                   台の 中（PAINT_FAM：大理石の 台の 三角）どうしで 分けあう 点は 塗る（塗らないと 元の 金属の 値が のこって 大理石に 暗い しみ）
        fam = PAINT_FAM[0]; nsel2 = ~(sel | fam) if fam is not None and len(fam) == len(sel) else nsel
        f_ = 2048 // S; _, cN2 = FP.mesh_pos(L, P, I[nsel2], UV[I[nsel2]], 2048)
        covN = covN | cN2.reshape(S, f_, S, f_).any(axis=(1, 3))
    on &= ~covN
    dt, (iy, ix) = nd.distance_transform_edt(~on, return_indices=True)
    ring = (~cov) & (dt <= 3) & ~covN
    W = on | ring
    return W, pos[iy, ix], tid[iy, ix], on


def rr_sdf(Q, B):
    """角の 丸い 四角（xy）までの きょり（中は −）"""
    qx, qy = np.abs(Q[:, 0] - B['cx']) - B['AX'], np.abs(Q[:, 1] - B['cy']) - B['AY']
    return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - B['RP']


def oct_sdf(Q, B):
    """八角形（まっすぐな 辺 4本・角は ななめ：k は 角ごと〈右上・左上・右下・左下〉の |dx|+|dy| の 上限）までの きょり（中は −）"""
    dx, dy = Q[:, 0] - B['cx'], Q[:, 1] - B['cy']
    k = np.where(dy > 0, np.where(dx > 0, B['k'][0], B['k'][1]), np.where(dx > 0, B['k'][2], B['k'][3]))
    return np.maximum(np.maximum(np.abs(dx) - B['hx'], np.abs(dy) - B['hy']), (np.abs(dx) + np.abs(dy) - k) / np.sqrt(2.0))


def floor_octagon(D, zp, plate, sspot):
    """板の 高さの 平らな 床（板に つながる 所：わくの かべの 下 まで）の ふちに 合わせた 八角形：
       まっすぐな 辺は 床の ふち（上の 辺は ゆるい 坂の ぎざぎざを のみこむ 高さ）・角は わくの 角の ななめの 線"""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    P, I, UV = D['P'], D['I'], D['UV']; C = P[I].mean(1); fnT, _ = FB.face_normals(P, I)
    scr = spot_of(UV, I, sspot) if sspot is not None else np.zeros(len(I), bool)
    flat = (fnT[:, 2] < -0.985) & (np.abs(C[:, 2] - zp) < 0.003) & (np.abs(C[:, 0]) < 0.72) & (C[:, 1] > 0.5) & (C[:, 1] < 1.6) & ~scr
    ft = np.nonzero(flat | plate)[0]; pid = weld(P)
    _, inv = np.unique(pid[I[ft]].ravel(), return_inverse=True)
    A = coo_matrix((np.ones(len(ft) * 3), (np.repeat(np.arange(len(ft)), 3), inv)), shape=(len(ft), inv.max() + 1)).tocsr()
    _, lab = connected_components(A @ A.T, directed=False)
    fl = ft[np.isin(lab, np.unique(lab[plate[ft]]))]
    E = {}
    for t in fl:
        for k in range(3):
            a, b = int(pid[I[t, k]]), int(pid[I[t, (k + 1) % 3]]); e = (min(a, b), max(a, b)); E[e] = (E.get(e, (0, 0))[0] + 1, I[t, k])
    vs = {}
    for t in fl:
        for k in range(3): vs[int(pid[I[t, k]])] = P[I[t, k], :2]
    bd = [e for e, v in E.items() if v[0] == 1]
    bp = np.array([vs[a] for e in bd for a in e])
    cx0, cy0 = (bp[:, 0].min() + bp[:, 0].max()) / 2, (bp[:, 1].min() + bp[:, 1].max()) / 2
    hw0, hh0 = (bp[:, 0].max() - bp[:, 0].min()) / 2, (bp[:, 1].max() - bp[:, 1].min()) / 2
    midy = np.abs(bp[:, 1] - cy0) < hh0 - 0.15; midx = np.abs(bp[:, 0] - cx0) < hw0 - 0.15
    xR = float(np.median(bp[midy & (bp[:, 0] > cx0), 0])); xL = float(np.median(bp[midy & (bp[:, 0] < cx0), 0]))
    yB = float(np.median(bp[midx & (bp[:, 1] < cy0), 1])); yT = float(bp[midx & (bp[:, 1] > cy0), 1].max()) + 0.001
    B = dict(cx=(xL + xR) / 2, cy=(yB + yT) / 2, hx=(xR - xL) / 2, hy=(yT - yB) / 2)
    dx, dy = bp[:, 0] - B['cx'], bp[:, 1] - B['cy']; ks = []
    for sx, sy in ((1, 1), (-1, 1), (1, -1), (-1, -1)):
        q = (np.sign(dx) == sx) & (np.sign(dy) == sy) & (np.abs(dx) > B['hx'] - 0.12) & (np.abs(dy) > B['hy'] - 0.12)
        ks.append(float((np.abs(dx[q]) + np.abs(dy[q])).max()) + 0.001 if q.any() else B['hx'] + B['hy'])
    B['k'] = ks
    return B, int(len(fl)), int(len(bp))


def cut_plate(D, bspot, gspot, tsF, sspot=None):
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
    # 第4.289版：切る 線は 床の ふちの 八角形（角の 丸い 四角では 角に 平らな 金の 三角・上の 辺に 金の すじ が のこった：まさちゃん 13:10 の 写真）
    B, nfl, nbp = floor_octagon(D, zp, plate, sspot)
    s = oct_sdf(P, B)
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
                mid = (lo_ + hi_) / 2; sm = oct_sdf((Pt[i] + mid * (Pt[j] - Pt[i]))[None], B)[0]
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
    return dict(B={k: ([round(float(x), 4) for x in v] if isinstance(v, list) else round(float(v), 4)) for k, v in B.items()}, zp=round(zp, 4), boundary=int(len(bp)),
                dev_med=round(float(np.median(np.abs(dev))), 4), dev_max=round(float(np.abs(dev).max()), 4), split=nsplit, flip=nflip, floor=nfl, floor_edge=nbp)


def plinth_marble(D0):
    """下の 台の うしろの 面（うらの わくの 下：x −0.66〜0.69・y 0.13〜0.48）の 元の 大理石を 面の 絵に（1点 ＝ 1/256）：
       色の 絵（すき間は いちばん 近い 点）・金属／あらさ の まん中"""
    L = FP.lib(); P, I, UV = D0['P'], D0['I'], D0['UV']; S = 2048
    pos, cov = FP.mesh_pos(L, P, I, UV[I], S)
    idx = np.arange(len(I) * 3, dtype=np.int32).reshape(-1, 3)
    tid, _ = FP.uv_raster(L, UV[I].reshape(-1, 2), idx, np.repeat(np.arange(len(I), dtype=np.float64)[:, None, None], 3, 1), S, S)
    tid = np.where(cov, np.rint(tid[..., 0]).astype(np.int64), -1)
    fn, _ = FB.face_normals(P, I)
    on = cov & (tid >= 0); iy, ix = np.nonzero(on); q = pos[iy, ix]; nz = fn[tid[iy, ix], 2]; c = D0['tex']['c'][iy, ix]
    mx, mn = c.max(1), c.min(1); sat = (mx - mn) / np.maximum(mx, 1e-6); lum = c @ np.array([0.299, 0.587, 0.114])
    k = (nz < -0.9) & (q[:, 2] < -0.50) & (q[:, 0] > PX[0]) & (q[:, 0] < PX[1]) & (q[:, 1] > PY[0]) & (q[:, 1] < PY[1]) & (sat < 0.3) & (lum > 0.45)
    #   第4.289版 15-3：色みが 大理石の まん中に 近い 点 だけ（上の はしの 金の ふちとの あいだの 黄土色・茶色を 入れない：上の 面の 前の 角が 茶色っぽく なった）
    chq = c / np.maximum(lum, 1e-3)[:, None]; chm = np.median(chq[k], 0)
    k &= np.linalg.norm(chq - chm, axis=1) < 0.08
    Wd, Hd = int((PX[1] - PX[0]) * PPU), int((PY[1] - PY[0]) * PPU)
    gx = ((q[k, 0] - PX[0]) * PPU).astype(int).clip(0, Wd - 1); gy = ((q[k, 1] - PY[0]) * PPU).astype(int).clip(0, Hd - 1)
    img = np.zeros((Hd, Wd, 3)); cnt = np.zeros((Hd, Wd))
    np.add.at(img, (gy, gx), c[k]); np.add.at(cnt, (gy, gx), 1)
    has = cnt > 0; img[has] /= cnt[has][:, None]
    _, (ny, nx) = nd.distance_transform_edt(~has, return_indices=True); img = img[ny, nx]
    mr = np.median(D0['tex']['m'][iy[k] // 2, ix[k] // 2], 0)
    return img, mr, float(has.mean())


PX, PY, PPU = (-0.66, 0.69), (0.13, 0.48), 256      # 下の 台の うしろの 大理石（元の 色の みほん）
ZFS = -0.13        # 第4.289版：横の 前の 金の 帯（前の 角の 金）の うしろの はし。ここ〜大理石の あいだの 金茶色は リボンの かげの しみ（リボンと 大理石の すき間に 見えて いた）
SIDE_R = (0.72455, -0.04048, 0.00287)     # 右の 横の 面：x = a + b·z + c·y（前ほど 細い：元の 絵の 点に あてはめた）
SIDE_L = (-0.68101, 0.07246, -0.00260)    # 左の 横の 面


def side_dx(q):
    """横の 面（右 か 左：近い 方）からの x の ずれ"""
    xr = SIDE_R[0] + SIDE_R[1] * q[:, 2] + SIDE_R[2] * q[:, 1]; xl = SIDE_L[0] + SIDE_L[1] * q[:, 2] + SIDE_L[2] * q[:, 1]
    return np.where(q[:, 0] > 0, q[:, 0] - xr, q[:, 0] - xl)


def sample_img(img, u, v):
    """面の 絵を 場所（u＝x・v＝y）で 読む（2つの あいだは まぜる）"""
    Hd, Wd = img.shape[:2]
    fx = ((np.asarray(u) - PX[0]) * PPU - 0.5).clip(0, Wd - 1.001); fy = ((np.asarray(v) - PY[0]) * PPU - 0.5).clip(0, Hd - 1.001)
    x0, y0 = fx.astype(int), fy.astype(int); ax, ay = (fx - x0)[:, None], (fy - y0)[:, None]
    return (img[y0, x0] * (1 - ax) * (1 - ay) + img[y0, x0 + 1] * ax * (1 - ay) + img[y0 + 1, x0] * (1 - ax) * ay + img[y0 + 1, x0 + 1] * ax * ay)


def top_uv(q):
    """上の 面・筒の 上 → 下の 台の 大理石の 場所（x は そのまま・z は 0.78 倍で y へ）"""
    return np.clip(q[:, 0], PX[0] + 0.01, PX[1] - 0.01), PY[0] + 0.005 + (np.clip(q[:, 2], -0.53, -0.09) + 0.53) * 0.78


YLIP = 1.507       # 第4.289版：横の 上の 金の ふちの 下の はし（ふちの 下の かたの まるみ まで 横の 大理石・これより 上は 元の まま）
YSB = 0.515        # 横の 大理石の 下の はし（元の 絵：これより 下は 下の 台の 金の ふち。第4.289版の 1回目は 0.60 で 下の まるい はし・前の 下の 白い 所が 元の まま＝バリに 見えた）
FIN_R = ((0.714, 0.508, -0.2505), (0.756, 0.5965, -0.1735))     # 右の 横の 下の 前の うすい ひれ（元の 形の バリ）の はこ（x・y・z の 下と 上）
SPU = 256          # 横の 大理石の 絵の こまかさ（1 あたりの 点：元の 横の 絵と ほぼ 同じ）
SZ, SY = (ZB - 0.012, ZFS + 0.012), (YSB - 0.02, YLIP + 0.02)


def side_images(D0, pimg=None):
    """横の 面（右・左）の 大理石の 絵（z・y の 平らな 絵）：
       ・元の 横の 絵の きれいな 大理石の 点（色みが その 横の 大理石の まん中の 色みに 近い：金・ピンク・青・黄土色の しみ は 入れない）を そのまま 使う
       ・元が 金の しみ だった 所（リボンと 大理石の あいだ）は、反対の 横の 元の きれいな 大理石（同じ 高さ・前後に ずらす）を この 横の 色・こさに 合わせて 入れる
         （同じ 横の もようを くり返さない：同じ もようが ならんで 見えない）。さかいは 2cm ほどで なめらかに まぜる
       ・小さな しみの あなは まわりから のばして うめる"""
    import cv2
    L = FP.lib(); P, I, UV = D0['P'], D0['I'], D0['UV']; S = 2048
    fn, _ = FB.face_normals(P, I); C = P[I].mean(1)
    pos, cov = FP.mesh_pos(L, P, I, UV[I], S)
    idx = np.arange(len(I) * 3, dtype=np.int32).reshape(-1, 3)
    tid, _ = FP.uv_raster(L, UV[I].reshape(-1, 2), idx, np.repeat(np.arange(len(I), dtype=np.float64)[:, None, None], 3, 1), S, S)
    tid = np.where(cov, np.rint(tid[..., 0]).astype(np.int64), -1)
    iy, ix = np.nonzero(cov & (tid >= 0)); q = pos[iy, ix]; t = tid[iy, ix]; c = D0['tex']['c'][iy, ix]
    lum = c @ np.array([0.299, 0.587, 0.114]); ch = c / np.maximum(lum, 1e-3)[:, None]
    dxt = side_dx(C); dxo = side_dx(q) * np.sign(q[:, 0])
    Wd, Hd = int(round((SZ[1] - SZ[0]) * SPU)) + 1, int(round((SY[1] - SY[0]) * SPU)) + 1
    zc = SZ[0] + np.arange(Wd) / SPU
    ZZ = np.tile(zc, (Hd, 1))
    B, KK, KS, stat = {}, {}, {}, {}
    for sg in (1, -1):
        sideT = (fn[:, 0] * sg > 0.25) & (np.abs(dxt) < np.where(C[:, 1] < 0.60, 0.08, 0.05)) & (C[:, 1] < YLIP + 0.01)
        base = sideT[t] & (np.sign(q[:, 0]) == sg) & (dxo > np.where(q[:, 1] < 0.60, -0.08, -0.05)) & (dxo < 0.005) & (q[:, 2] > SZ[0]) & (q[:, 2] < SZ[1]) & (q[:, 1] > SY[0]) & (q[:, 1] < SY[1])
        mid0 = base & (q[:, 2] > ZB + 0.01) & (q[:, 2] < -0.33) & (q[:, 1] > 0.7) & (q[:, 1] < 1.4) & (lum > 0.45)
        chm = np.median(ch[mid0], 0)                                          # この 横の 大理石の まん中の 色み
        k = base & (np.linalg.norm(ch - chm, axis=1) < 0.075) & (lum > 0.28) & (lum < 0.97) & (q[:, 1] > YSB + 0.005) & (q[:, 1] < YLIP - 0.015)   # 上の 金の ふち・下の 金の ふちの きわは 使わない
        gx = np.rint((q[k, 2] - SZ[0]) * SPU).astype(int).clip(0, Wd - 1); gy = np.rint((q[k, 1] - SY[0]) * SPU).astype(int).clip(0, Hd - 1)
        sm = np.zeros((Hd, Wd, 3)); cnt = np.zeros((Hd, Wd))
        np.add.at(sm, (gy, gx), c[k]); np.add.at(cnt, (gy, gx), 1)
        has = cnt > 0; img = np.zeros((Hd, Wd, 3)); img[has] = sm[has] / cnt[has][:, None]
        num = np.stack([nd.gaussian_filter(sm[..., j], 1.0) for j in range(3)], -1); den = nd.gaussian_filter(cnt, 1.0)
        fillg = ~has & (den > 0.1); img[fillg] = num[fillg] / den[fillg][:, None]
        K = (has | fillg) & (ZZ > ZB + 0.004) & (ZZ < ZFS)
        lab, n = nd.label(K); sz = nd.sum(K, lab, np.arange(1, n + 1)) if n else np.zeros(0)
        K = np.isin(lab, 1 + np.nonzero(sz >= 0.004 * K.size)[0])           # 小さな 島（しみの 中の 大理石っぽい 点）は 使わない
        Ks = (nd.gaussian_filter(K.astype(float), 2.0) > 0.55) & (ZZ < ZFS)  # 大理石の 所（さかいを なめらかに）
        u8 = cv2.inpaint((np.clip(img, 0, 1) * 255).astype(np.uint8), (~K).astype(np.uint8), 5, cv2.INPAINT_TELEA)
        bi = u8.astype(np.float64) / 255.0; bi[K] = img[K]
        B[sg], KK[sg], KS[sg] = bi, K, Ks
        stat['R' if sg > 0 else 'L'] = dict(clean=round(float(has.mean()), 3), keep=round(float(Ks.mean()), 3), ch=[round(float(v), 3) for v in chm])
    out = {}
    for sg in (1, -1):
        o = -sg; Ks = KS[sg]
        H = ~Ks & (ZZ > ZB) & (ZZ < SZ[1])
        best = None
        for dz in np.arange(0.06, 0.30, 0.004):                              # 反対の 横の きれいな 所に いちばん 多く 入る ずらし
            sh = int(round(dz * SPU)); src = np.zeros_like(H); src[:, sh:] = KK[o][:, :Wd - sh]
            sc = float((H & src).sum()) / max(int(H.sum()), 1)
            if best is None or sc > best[0]: best = (sc, sh)
        sh = best[1]
        fill = np.empty_like(B[o]); fill[:, sh:] = B[o][:, :Wd - sh]; fill[:, :sh] = B[o][:, :1]
        ref = B[sg][KK[sg]]; pr = B[o][KK[o]]
        fill = np.clip((fill - pr.mean(0)) * (ref.std(0) / np.maximum(pr.std(0), 1e-4)) + ref.mean(0), 0, 1)
        dout = nd.distance_transform_edt(~Ks); din = nd.distance_transform_edt(Ks)
        a = np.clip((dout - din + 1.5) / 5.5, 0, 1)[..., None]
        out[sg] = np.clip(B[sg] * (1 - a) + fill * a, 0, 1)
        stat['R' if sg > 0 else 'L'].update(shift=round(sh / SPU, 3), cover=round(best[0], 3))
    return out, stat


def sample_side(SIM, q):
    """横の 大理石の 絵を 場所（z・y）で 読む（右 x＞0・左 x＜0）"""
    out = np.zeros((len(q), 3))
    for sg, img in SIM.items():
        m = np.sign(q[:, 0]) == sg
        if not m.any(): continue
        Hd, Wd = img.shape[:2]
        fx = ((q[m, 2] - SZ[0]) * SPU).clip(0, Wd - 1.001); fy = ((q[m, 1] - SY[0]) * SPU).clip(0, Hd - 1.001)
        x0, y0 = fx.astype(int), fy.astype(int); ax, ay = (fx - x0)[:, None], (fy - y0)[:, None]
        out[m] = img[y0, x0] * (1 - ax) * (1 - ay) + img[y0, x0 + 1] * ax * (1 - ay) + img[y0 + 1, x0] * (1 - ax) * ay + img[y0 + 1, x0 + 1] * ax * ay
    return out


def paint(D, sel, keys, fn_, relax=False):
    """三角 sel が 使う 点（paint_mask）を keys の 絵ごとに 塗る：fn_(Q, T, k, S) → (値, 塗る 点の 印 or None)"""
    n = 0
    for k, S in keys:
        W, Q, T, on = paint_mask(D, sel, S, relax)
        q = Q[W]; t = T[W]; val, keep = fn_(q, t, k, S, W, on)
        if keep is None: keep = np.ones(len(q), bool)
        sub = D['tex'][k][W]; sub[keep] = val[keep] if len(val) == len(q) else val; D['tex'][k][W] = sub
        n = max(n, int(keep.sum()))
    return n


def main(src, pre, out):
    """第4.289版：元の 色を のこす。横の 大理石は 元の 絵の まま（第4.286版の わくの 金の 四角から 元の 貼り方へ）・上の 面と 筒の 上は 下の 台の 元の 大理石を 写す・
       上の 面に はみ出した リボンの 青・横の しみ は 元の 大理石で・うしろの 金の 帯は まっすぐ・筒の 内がわは 金・うらの わくと 板は 第4.288版と 同じ"""
    from scipy.spatial import cKDTree
    D = FB.load(src, 1); D0 = FB.load(pre, 1)
    n0, nv0 = len(D0['I']), len(D0['P'])
    same = np.abs(D['P'][:nv0] - D0['P']).max(1) < 2e-4
    assert same.mean() > 0.995 and np.array_equal(D['UV'][:nv0], D0['UV']), ('頂点が ちがう', same.mean())
    sp = D['m']['p286']
    rim = spot_of(D['UV'], D['I'], sp['rim'])
    M, F, info = select(D, D0, rim)
    # ① 大理石に 入った わくの 三角 → もとの 貼り方へ（第4.286版の 前の わくの 金で 横に 出た 金の とげ を 消す：元の 大理石に もどる）
    P, I = D['P'], D['I']; fn, ar = FB.face_normals(P, I); C = P[I].mean(1)
    #   横の 面（右 x≈0.74・左 x≈−0.70）に ある わくの 金の 四角の 三角も ぜんぶ 元へ（前の 金の 帯も 元の 絵：元の 大理石との さかいが なめらか。
    #   一部 だけ 金 ひとつに すると、三角の へりで 大理石が 切れて 白い とげに 見えた）
    onSide = (np.abs(fn[:, 0]) > 0.75) & (np.abs(side_dx(C)) < 0.02) & (np.sign(fn[:, 0]) == np.sign(C[:, 0])) & (C[:, 1] > 0.58) & (C[:, 1] < 1.60) & (C[:, 2] > -0.535) & (C[:, 2] < -0.05)
    #   第4.289版の 2回目：横の 大理石の 所（ZB〜ZFS・YSB〜YLIP）の 横 向きの わくの 金の 四角の 三角（下の まるい はし・金の ふちの 下の かた：金の とげに 見えた）も 元へ
    dxo1 = side_dx(C) * np.sign(C[:, 0])
    onSide2 = (fn[:, 0] * np.sign(C[:, 0]) > 0.3) & (np.abs(C[:, 0]) > 0.55) & (C[:, 2] > ZB) & (C[:, 2] < ZFS) & (C[:, 1] > YSB) & (C[:, 1] < YLIP) & (dxo1 > -0.08) & (dxo1 < 0.02)
    back = np.nonzero((M | onSide | onSide2) & rim & (np.arange(len(I)) < n0))[0]; assert (back < n0).all()
    info['revert_side2'] = int((onSide2 & rim & ~M & ~onSide).sum())
    D['I'][back] = D0['I'][back]
    info['revert'] = int(len(back)); info['revert_side_front'] = int((onSide & rim & ~M).sum())
    rim = spot_of(D['UV'], D['I'], sp['rim'])
    P, I = D['P'], D['I']; fn, ar = FB.face_normals(P, I); C = P[I].mean(1)
    # ② うらの 板の 高さの 平らな 三角 → 板（第4.288版と 同じ）
    plate = spot_of(D['UV'], I, sp['back']); zp = float(np.median(C[plate, 2]))
    xl, xr = np.percentile(C[plate, 0], [0.5, 99.5]); yb, yt = np.percentile(C[plate, 1], [0.5, 99.5])
    pl2 = F & (np.abs(C[:, 2] - zp) < 0.0025) & (fn[:, 2] < -0.95) & (C[:, 0] > xl - 0.03) & (C[:, 0] < xr + 0.03) & (C[:, 1] > yb - 0.03) & (C[:, 1] < yt + 0.03)
    F = F & ~pl2
    rx, ry, rb = sp['rim']; gc = D['tex']['c'][ry + rb // 2, rx + rb // 2].copy(); gm = D['tex']['m'][(ry + rb // 2) // 2, (rx + rb // 2) // 2].copy()
    img, mrm, fill = plinth_marble(D0)
    pc = np.median(img.reshape(-1, 3), 0)
    info.update(plate_add=int(pl2.sum()), F=int(F.sum()), M=int(M.sum()), gold=[round(float(v), 3) for v in gc], marble=[round(float(v), 3) for v in pc],
                marble_mr=[round(float(v), 3) for v in mrm], panel_fill=round(fill, 3))
    rc = np.hypot(C[:, 0] - CYL['c'][0], C[:, 2] - CYL['c'][1])
    screw = spot_of(D['UV'], I, sp['screw'])
    PAINT_FAM[0] = (C[:, 0] > -0.76) & (C[:, 0] < 0.79) & (C[:, 1] > 0.58) & (C[:, 1] < 1.97) & (C[:, 2] > -0.57) & (C[:, 2] < -0.09) & ~F & ~plate & ~rim & ~screw & ~pl2
    c0t = tri_colors(D0)[0]; c0 = np.zeros((len(I), 3)); c0[:n0] = c0t; c0[n0:] = np.median(FB.tex_at(D['tex']['c'], D['UV'][I[n0:]]).reshape(-1, 3, 3), 1)
    mxa, mna = c0.max(1), c0.min(1); sata = (mxa - mna) / np.maximum(mxa, 1e-6); luma = c0 @ np.array([0.299, 0.587, 0.114])
    graybl = (c0[:, 2] >= c0[:, 0] - 0.03) & (sata < 0.3) & (luma > 0.3) & (luma < 0.75)        # 元の 上の 面の 青っぽい 灰色
    disc = (rc < CYL['r'] + 0.025) & (C[:, 1] > CYL['y'] - 0.02) & (C[:, 1] < 1.97) & (fn[:, 1] > 0.3) & graybl & ~rim     # 筒の 上の まるい 板の ふち（青っぽい 三日月）
    dxoC = side_dx(C) * np.sign(C[:, 0])
    sideTop = (C[:, 1] < YLIP) & (np.abs(C[:, 0]) > 0.55) & (dxoC > -0.05) & (dxoC < 0.035) & (fn[:, 0] * np.sign(C[:, 0]) > 0.25)   # 横の 上の かた（金の ふちの 下：横の 大理石）
    TOP = ((M & (((fn[:, 1] > 0.25) & (C[:, 1] > 1.42)) | ((fn[:, 1] > 0.9) & (C[:, 1] > CYL['y']) & (rc < CYL['r'])))) | disc) & ~sideTop
    info['disc_add'] = int((disc & ~M).sum())
    info['top'] = int(TOP.sum()); info['side_keep'] = int((M & ~TOP).sum())
    mmT = np.array([0.0, float(mrm[1]), float(mrm[2])])                    # 上の 面：赤 0（頂点の 法線）・あらさ と 金属は 下の 台の 大理石
    # ③ 上の 面・筒の 上：頂点の 法線（なめらか）→ 絵（下の 台の 大理石・うしろの 帯は 金）
    tsT = np.nonzero(TOP)[0]
    cnT = corner_normals(D, tsT, 40.0)
    L0 = FP.lib()
    _, covT0 = FP.mesh_pos(L0, P, I[tsT], D['UV'][I[tsT]], 2048)
    tidT0, _ = FP.uv_raster(L0, D['UV'][I[tsT]].reshape(-1, 2), np.arange(len(tsT) * 3, dtype=np.int32).reshape(-1, 3),
                            np.repeat(np.arange(len(tsT), dtype=np.float64)[:, None, None], 3, 1), 2048, 2048)
    _, _, _, onT0 = paint_mask(D, TOP, 2048, True)
    cc = D['tex']['c']; mxc, mnc = cc.max(2), cc.min(2); bad_px = ((mxc - mnc) / np.maximum(mxc, 1e-6) > 0.25) | (cc @ np.array([0.299, 0.587, 0.114]) < 0.55)
    hit = covT0 & ~onT0 & bad_px
    conf = np.unique(tsT[np.clip(np.rint(tidT0[..., 0][hit]).astype(np.int64), 0, len(tsT) - 1)]) if hit.any() else np.zeros(0, np.int64)
    info['shared'] = int(len(conf))

    ctex0 = D['tex']['c'].copy()
    #   第4.289版の 2回目（まさちゃん 13:11「左右にこれ残ってるよ！」）：上の 面に 塗られた リボンの 青も 大理石（リボンの 形〈上に 立つ わ〉は 別の 三角で 青の まま）
    def top_col(q, t, k, S, W, on):
        u, v = top_uv(q); val = sample_img(img, u, v)
        band = q[:, 2] < ZB; val[band] = gc
        return val, np.ones(len(q), bool)
    info['top_texels'] = paint(D, TOP, (('c', 2048), ('cs', 1024)), top_col, True)
    for kn, km, Sz in (('n', 'm', 1024), ('ns', 'ms', 512)):
        W, Q, T, on = paint_mask(D, TOP, Sz, True)
        nM, _ = FP.uv_raster(L0, D['UV'][I[tsT]].reshape(-1, 2), np.arange(len(tsT) * 3, dtype=np.int32).reshape(-1, 3), cnT, Sz, Sz)
        q = Q[W]; keep = np.ones(len(q), bool)
        _, (iy, ix) = nd.distance_transform_edt(~on, return_indices=True)
        nv = nM[iy, ix][W]; nv /= np.maximum(np.linalg.norm(nv, axis=1, keepdims=True), 1e-9)
        sub = D['tex'][kn][W]; sub[keep] = (nv * 0.5 + 0.5)[keep]; D['tex'][kn][W] = sub
        mv = np.tile(mmT, (len(q), 1)); mv[q[:, 2] < ZB] = (0.0, gm[1], gm[2])
        sub = D['tex'][km][W]; sub[keep] = mv[keep]; D['tex'][km][W] = sub
    # ③' 上の まるい 面の 上に ある ほかの 三角（中の 色が 青で 大理石に えらばれなかった＝上の 面に 塗られた リボンの 青・元の 灰色）：
    #     上の 面の 形（TOP の 三角に あてはめた なめらかな 高さ）から 6mm 以内・上 向き → 大理石（金の 点〈月桂樹・リボンの 金の ふち〉は のこす）
    #   上の 面の 高さ：近くの TOP の 三角 8つ（x・z で 近い 順）に あてはめた 平らな 面（前の はしは うしろから のばす）
    tD = np.nonzero(TOP & (rc > 0.18) & (C[:, 1] > 1.51))[0]
    kdT = cKDTree(C[tD][:, [0, 2]])
    candD = np.nonzero((fn[:, 1] > 0.25) & (C[:, 1] > 1.50) & (C[:, 1] < YTOP + 0.03) & (np.abs(C[:, 0]) < 0.73) & (C[:, 2] > ZB - 0.01) & (C[:, 2] < -0.10))[0]
    dd, ii = kdT.query(C[candD][:, [0, 2]], k=8)
    onDome = np.zeros(len(C), bool); dres = []
    for j, t in enumerate(candD):
        nb = tD[ii[j]]
        if dd[j, 0] > 0.10: continue
        Aq = np.c_[np.ones(8), C[nb, 0], C[nb, 2]]; cq = np.linalg.lstsq(Aq, C[nb, 1], rcond=None)[0]
        r = abs(C[t, 1] - (cq[0] + cq[1] * C[t, 0] + cq[2] * C[t, 2])); dres.append(r)
        onDome[t] = r < 0.006
    info['dome_res_med'] = round(float(np.median(dres)), 4) if dres else None
    EX = (fn[:, 1] > 0.25) & (fn[:, 1] > np.abs(fn[:, 0])) & ~TOP & ~sideTop & ~F & ~plate & ~rim & (C[:, 1] > 1.50) & (C[:, 1] < YTOP + 0.03) & (np.abs(C[:, 0]) < 0.73) & \
        (C[:, 2] > ZB - 0.01) & (C[:, 2] < -0.10) & (rc > 0.175) & onDome          # 横 向きの 方が 強い 三角（金の ふち）は 入れない（金の ふちが かけて とげに 見えた）
    tsE = np.nonzero(EX)[0]; info['top_edge'] = int(len(tsE))

    def not_gold(W):
        S_ = W.shape[0]; iy, ix = np.nonzero(W); f = 2048 // S_; cur = ctex0[iy * f, ix * f]
        mx_, mn_ = cur.max(1), cur.min(1); sat_ = (mx_ - mn_) / np.maximum(mx_, 1e-6)
        return ~((sat_ > 0.45) & (cur[:, 0] > cur[:, 2] * 1.6) & (mx_ > 0.35))

    def ex_col(q, t, k, S, W, on):
        u, v = top_uv(q); val = sample_img(img, u, v)
        return val, not_gold(W)
    info['top_edge_texels'] = paint(D, EX, (('c', 2048), ('cs', 1024)), ex_col, True)
    if len(tsE):
        cnE = corner_normals(D, tsE, 40.0)
        for kn, km, Sz in (('n', 'm', 1024), ('ns', 'ms', 512)):
            W, Q, T, on = paint_mask(D, EX, Sz, True)
            nM, _ = FP.uv_raster(L0, D['UV'][I[tsE]].reshape(-1, 2), np.arange(len(tsE) * 3, dtype=np.int32).reshape(-1, 3), cnE, Sz, Sz)
            keep = not_gold(W)
            _, (iy, ix) = nd.distance_transform_edt(~on, return_indices=True)
            nv = nM[iy, ix][W]; nv /= np.maximum(np.linalg.norm(nv, axis=1, keepdims=True), 1e-9)
            sub = D['tex'][kn][W]; sub[keep] = (nv * 0.5 + 0.5)[keep]; D['tex'][kn][W] = sub
            sub = D['tex'][km][W]; sub[keep] = mmT; D['tex'][km][W] = sub
    # ⑤ 横の 面（右・左）：大理石の 所（ZB〜ZFS・高さ YSB〜YLIP）は 元の 横の 大理石の 絵（side_images：きれいな 点 だけ）で 塗り直す
    #    （元が 金の しみ の 所は 下の 台の 元の 大理石を 色・こさを 合わせて 入れる）。うしろの 帯（z < ZB）と 前の 角（z ≥ ZFS）は 金。リボンの 上の 角の ふくらみ（外へ 3cm まで・暗い きざみ）も リボンの 色 で なければ 大理石。
    #    光り方は なめらかな 頂点の 法線（三角の 面の 向きの 平均）を 法線の 絵に（赤 1）：三角ごとの 光り方の ちがいが 出ない
    SIM, info['side_img'] = side_images(D0, img)
    zoneS = ~F & ~plate & ~TOP & (fn[:, 0] * np.sign(C[:, 0]) > 0.25) & (C[:, 1] > YSB - 0.01) & (C[:, 1] < YLIP + 0.01) & \
        (C[:, 2] > -0.56) & (C[:, 2] < -0.08) & (dxoC > np.where(C[:, 1] < 0.60, -0.08, -0.05)) & (dxoC < 0.035)      # 下の まるい はしは 内へ 8cm まで

    def rib_col(k, W, strict=False):       # 元の 絵で リボンの 色（青・金の ふち）。strict：あざやかな 青 だけ（くらい 紫の きざみ は 入れない）
        S_ = W.shape[0]; iy, ix = np.nonzero(W); f = 2048 // S_; cur = ctex0[iy * f, ix * f]
        mx_, mn_ = cur.max(1), cur.min(1); sat_ = (mx_ - mn_) / np.maximum(mx_, 1e-6); lum_ = cur @ np.array([0.299, 0.587, 0.114])
        blue_ = (cur[:, 2] > cur[:, 0] * 1.6) & (sat_ > 0.5) if strict else (cur[:, 2] > cur[:, 0] * 1.15) & (sat_ > 0.3)
        return blue_ | ((sat_ > 0.6) & (cur[:, 0] > 0.6) & (lum_ > 0.5))

    def side_zones(q, k, W, t):
        dxo = side_dx(q) * np.sign(q[:, 0]); rib = rib_col(k, W); fxT = fn[t, 0] * np.sign(q[:, 0])
        bul = (q[:, 1] > 1.33) & (q[:, 2] > -0.40) & (q[:, 2] < -0.20) & (dxo < 0.033) & ~rib_col(k, W, True)   # リボンの 上の 角の ふくらみ（くらい きざみ も 大理石）
        #   まっすぐ 横 向きの 三角の 面の 上（8mm まで）は 色に よらず 塗る（リボンの 形は 1cm より 外：面の 上の あざやかな 金は 金の しみ）
        ins = (dxo > np.where(q[:, 1] < 0.60, -0.08, -0.05)) & (((fxT > 0.9) & (dxo < 0.008)) | ((dxo < 0.005) & (~rib | (dxo < 0.0025))) | bul) & (q[:, 1] >= YSB) & (q[:, 1] < YLIP)
        band = ins & ((q[:, 2] < ZB) | (q[:, 2] >= ZFS))      # 金の 帯（うしろ・前の 角）：まっすぐ
        mid = ins & (q[:, 2] >= ZB) & (q[:, 2] < ZFS)          # 大理石の 所 ぜんぶ
        return band, mid

    def side_col(q, t, k, S, W, on):
        band, mid = side_zones(q, k, W, t)
        val = sample_side(SIM, q); val[band] = gc
        return val, band | mid

    info['side_texels'] = paint(D, zoneS, (('c', 2048), ('cs', 1024)), side_col, True)
    WS, QS, TS, onS = paint_mask(D, zoneS, 1024, True)
    qS = QS[WS]; iyy, ixx = np.nonzero(WS); curS = ctex0[iyy * 2, ixx * 2]
    mxs, mns = curS.max(1), curS.min(1); goodS = (np.abs(side_dx(qS)) < 0.005) & ((mxs - mns) / np.maximum(mxs, 1e-6) < 0.2) & (curS @ np.array([0.299, 0.587, 0.114]) > 0.55) & (qS[:, 2] > ZB) & (qS[:, 2] < ZFS)
    smr = np.median(D['tex']['m'][WS][goodS], 0) if goodS.any() else np.array([1.0, 0.5, 0.0])
    info['side_mr'] = [round(float(v), 3) for v in smr]
    nR = np.array([1.0, -SIDE_R[2], -SIDE_R[1]]); nR /= np.linalg.norm(nR); nL = np.array([-1.0, SIDE_L[2], SIDE_L[1]]); nL /= np.linalg.norm(nL)

    def side_mr(q, t, k, S, W, on):      # 大理石：元の 横の 大理石と 同じ 金属／あらさ。金の 帯：金の あらさ／金属。どちらも 赤 1（法線の 絵）
        band, mid = side_zones(q, k, W, t)
        v = np.tile(smr, (len(q), 1)); v[band] = (1.0, gm[1], gm[2])
        return v, band | mid
    paint(D, zoneS, (('m', 1024), ('ms', 512)), side_mr, True)
    tsS = np.nonzero(zoneS)[0]; cnS = corner_normals(D, tsS, 30.0)
    for kn, Sz in (('n', 1024), ('ns', 512)):
        W, Q, T, on = paint_mask(D, zoneS, Sz, True)
        nM, _ = FP.uv_raster(L0, D['UV'][I[tsS]].reshape(-1, 2), np.arange(len(tsS) * 3, dtype=np.int32).reshape(-1, 3), cnS, Sz, Sz)
        band, mid = side_zones(Q[W], kn, W, T[W]); keep = band | mid
        _, (iy, ix) = nd.distance_transform_edt(~on, return_indices=True)
        nv = nM[iy, ix][W]; nv /= np.maximum(np.linalg.norm(nv, axis=1, keepdims=True), 1e-9)
        sub = D['tex'][kn][W]; sub[keep] = (nv * 0.5 + 0.5)[keep]; D['tex'][kn][W] = sub
    info['side_tris'] = int(len(tsS))
    # ⑤' 筒の 上の まるい 板の ふち：上 向きの 三角の うち 元の 色が 青っぽい 灰色の 点 だけ 大理石（金の ふちは のこす：さかいは 元の なめらかな 丸）
    discU = (rc < 0.16) & (C[:, 1] > CYL['y']) & (C[:, 1] < 1.98) & (fn[:, 1] > 0.85) & ~TOP

    def disc_gb(k, W):
        S_ = W.shape[0]; iy, ix = np.nonzero(W); f = 2048 // S_; cur = ctex0[iy * f, ix * f]
        mx_, mn_ = cur.max(1), cur.min(1); sat_ = (mx_ - mn_) / np.maximum(mx_, 1e-6); lum_ = cur @ np.array([0.299, 0.587, 0.114])
        return (cur[:, 2] >= cur[:, 0] - 0.04) & (sat_ < 0.32) & (lum_ > 0.25) & (lum_ < 0.8)
    info['disc_texels'] = paint(D, discU, (('c', 2048), ('cs', 1024)), lambda q, t, k, S, W, on: (sample_img(img, *top_uv(q)), disc_gb(k, W)), True)
    for km, kc in (('m', 'c'), ('ms', 'cs')):
        Sz = D['tex'][km].shape[0]
        W, Q, T, on = paint_mask(D, discU, Sz, True)
        iy, ix = np.nonzero(W); f = 2048 // Sz; cur = ctex0[iy * f, ix * f]
        mx_, mn_ = cur.max(1), cur.min(1); sat_ = (mx_ - mn_) / np.maximum(mx_, 1e-6); lum_ = cur @ np.array([0.299, 0.587, 0.114])
        keep = (cur[:, 2] >= cur[:, 0] - 0.04) & (sat_ < 0.32) & (lum_ > 0.25) & (lum_ < 0.8)
        sub = D['tex'][km][W]; sub[keep] = mmT; D['tex'][km][W] = sub
    # ⑤'' 横の 面の すぐ そば（1.2cm）の 横 向きで ない 細い 三角（リボンの きわの 白い とげ・暗い きざみ）：大理石の 色・横の 面の 向きで 光らせる（横の 面と 同じに 見える）
    dxC = side_dx(C)
    c0all = c0
    whit = (luma > 0.55) & (sata < 0.35); dark = luma < 0.3
    SL = (np.abs(dxC) < 0.012) & ~((np.abs(fn[:, 0]) > 0.75) & (np.sign(fn[:, 0]) == np.sign(C[:, 0]))) & (C[:, 1] > 0.62) & (C[:, 1] < 1.53) & \
        (C[:, 2] > ZB) & (C[:, 2] < ZFS) & (whit | dark) & ~TOP & ~F & ~plate & ~rim & ~M
    info['slivers'] = int(SL.sum())
    paint(D, SL, (('c', 2048), ('cs', 1024)), lambda q, t, k, S, W, on: (sample_side(SIM, q), None), True)
    paint(D, SL, (('m', 1024), ('ms', 512)), lambda q, t, k, S, W, on: (np.tile(mmT, (len(q), 1)), None), True)
    tsSL = np.nonzero(SL)[0]
    cnSL = np.repeat(np.where(C[tsSL, 0:1] > 0, nR, nL)[:, None, :], 3, 1)
    # ⑤''' リボンの 上の 角の 金の ふちの 折れ目の 下 がわ（元の 絵で こげ茶：大理石の 横に 暗い きざみに 見えた）→ くらめの 金（同じ 金の ふちに 見える）
    NT = (np.abs(C[:, 0]) > 0.7) & (C[:, 1] > 1.35) & (C[:, 1] < 1.47) & (C[:, 2] > -0.36) & (C[:, 2] < -0.26) & (dxoC > 0.015) & (dxoC < 0.06) & (fn[:, 1] < -0.2) & ~F & ~TOP

    def notch_col(q, t, k, S, W, on):
        S_ = W.shape[0]; iy, ix = np.nonzero(W); f = 2048 // S_; cur = ctex0[iy * f, ix * f]
        lum_ = cur @ np.array([0.299, 0.587, 0.114])
        dk = (lum_ < 0.45) & (cur[:, 0] > cur[:, 2] * 1.2)
        return np.tile(gc * 0.72, (len(q), 1)), dk
    info['notch_texels'] = paint(D, NT, (('c', 2048), ('cs', 1024)), notch_col, True); info['notch_tris'] = int(NT.sum())
    # ⑥ 王冠の 下の 筒の 内がわ（まるい 板の まわりの かべ：青っぽい 灰色）→ 金
    rin = (rc < CYL['r'] + 0.02) & (C[:, 1] > CYL['y'] - 0.03) & (C[:, 1] < 2.05) & (np.abs(fn[:, 1]) < 0.75) & \
        (((C[:, 0] - CYL['c'][0]) * fn[:, 0] + (C[:, 2] - CYL['c'][1]) * fn[:, 2]) < 0) & ~TOP
    info['ring_in'] = int(rin.sum())
    paint(D, rin, (('c', 2048), ('cs', 1024)), lambda q, t, k, S, W, on: (np.tile(gc, (len(q), 1)), None))
    paint(D, rin, (('m', 1024), ('ms', 512)), lambda q, t, k, S, W, on: (np.tile([1.0, gm[1], gm[2]], (len(q), 1)), None))     # 赤 1：元の 法線の 絵（筒の 内がわの まるみ）
    # ⑦ 上の 面の 頂点を 分ける（なめらかな 法線）・塗れなかった 点が 大理石で ない 三角 → 大理石の 四角（色 ひとつ）
    base, nnew = split_corners(D, tsT, cnT, lambda vi, Q: D['UV'][vi])
    info['T_verts'] = nnew
    if len(tsE): info['E_verts'] = split_corners(D, tsE, cnE, lambda vi, Q: D['UV'][vi])[1]
    if len(tsSL): info['SL_verts'] = split_corners(D, tsSL, cnSL, lambda vi, Q: D['UV'][vi])[1]
    if len(conf):
        spM = FB.new_spot(D['UV'], D['I'], [tuple(sp['back']), tuple(sp['screw']), tuple(sp['rim'])], 48)
        FB.fill(D, spM, pc, (0.5, 0.5, 1.0), tuple(mmT))
        vs = D['I'][conf].ravel(); nb0 = len(D['P'])
        D['P'] = np.concatenate([D['P'], D['P'][vs]]); D['N'] = np.concatenate([D['N'], D['N'][vs]])
        D['UV'] = np.concatenate([D['UV'], FB.spot_uv(spM, D['P'][vs][:, :2] * 0 + 0.5, 0.5)])
        D['I'][conf] = (nb0 + np.arange(len(vs))).reshape(-1, 3)
        info['shared_spot'] = list(map(int, spM))
    # ⑧ うらの わく・板・板の ふち（第4.288版と 同じ）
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
    tsP = np.nonzero(pl2)[0]
    bspot = tuple(sp['back'])
    FB.split(D, tsP, lambda Q: FB.spot_uv(bspot, Q[:, :2], 0.5), lambda Q, vs: np.tile([0.0, 0.0, -1.0], (len(Q), 1)))
    info['cut'] = cut_plate(D, bspot, spot, tsF, tuple(sp['screw']))
    # ⑨ 右の 横の 下の 前の うすい ひれ（元の 形：下の まるい はしの 前に 下へ たれた 板 ＝ 白い バリ。まさちゃん 13:10 の 3まいめ）：
    #    三角を 1点に つぶす（三角の 数は かえない・うしろの まるい はしと その 下の すき間が 見える ＝ ほかの 所と 同じ）
    VF = D0['P'][D0['I']]; fnF, _ = FB.face_normals(D0['P'], D0['I']); dxF = side_dx(VF.mean(1)) * np.sign(VF.mean(1)[:, 0])
    fin = np.nonzero((VF >= np.array(FIN_R[0])).all((1, 2)) & (VF <= np.array(FIN_R[1])).all((1, 2)) & (dxF > -0.016) & (fnF[:, 1] < 0.8) & (VF[:, :, 1].min(1) < 0.578))[0]
    I2 = D['I'].copy(); I2[fin] = I2[fin, :1]; D['I'] = I2; info['fin'] = int(len(fin))
    D['m']['p288'] = dict(zb=ZB, zf=ZFS, M=int(M.sum()), T=int(len(tsT)), S=int(len(tsS)), F=int(len(tsF)), cut=int(info['cut']['split']), rr=info['cut']['B'], ms=info.get('shared_spot'), fin=int(len(fin)), v=3)
    os.makedirs(out, exist_ok=True)
    FB.save(out, 1, D); info['wrote'] = D['wrote']; info.update(v=int(len(D['P'])), f=int(len(D['I'])))
    json.dump(info, open(os.path.join(out, 'fig_marble.json'), 'w'), ensure_ascii=False, indent=1)
    print(json.dumps(info, ensure_ascii=False))
    return D, D0, M, F


if __name__ == '__main__':
    AV = [a for a in sys.argv[1:] if not a.startswith('--')]
    main(*[os.path.abspath(a) for a in AV[:3]])
