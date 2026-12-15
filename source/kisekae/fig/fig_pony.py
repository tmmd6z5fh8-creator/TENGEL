# 思い出フィギュア ① ロイヤルポニー の 2頭（茶色い 子・白い 子）の 色を きれいに（第4.290版）
#   まさちゃん 2026/12/15 15:14（茶色い 子・白い 子の 写真 2まい・赤丸）「赤丸のキャラクターの色が変だから綺麗に直して！」
#   python3 kisekae/fig/fig_pony.py <もと ios/fig_assets> <出す フォルダ> [--viz]
#   ・もとの 絵（AI で 作った 形の 絵）は、体の 色に うすい すじ・ひっかいた ような 線・まだら・おなかの たての ベージュの 帯（茶色い 子）、
#     頭の だいだいの しみ・赤い 点・灰色の よごれ（白い 子）が あった。第4.264版で 白い 子の 体の しみは 塗った（fig1_fix.py）が、茶色い 子の 体は そのまま だった
#   ・やり方（3D の 場所で 決める：絵の 島が こまかく 分かれて いても 同じ・手順と 数は kisekae/fig/README.md の 14）：
#     ① 三角の 色（4つの 点の まん中）で、種の 点（おなか・頭）から 体の 色の 三角を たどる（茶色：だいだい／白：白）→ その まわりの しみの 色の 三角も 6回 まで 足す
#        （3D の 箱の 中 だけ。白い 子の 白は 大理石〈ベージュ・あざやかさ 0.15〉と 分ける ため あざやかさ 0.10 より 下）
#     ② その 三角の 絵の 点を 色で 分ける：体の 色・しみ（茶色い 子：ベージュの すじ・おなかの 帯／白い 子：だいだい・赤い 点・灰色の よごれ）・顔の もの
#        （目・まゆげ・口・舌・ほおの ピンク・耳の 中・マズル・たてがみ・ひづめ・首の かざり・メダル・腕の 金：ふちから なめらかに まもる）
#     ③ 体の 色の 点の まわり 12mm の まん中の 色（3D）＝ なめらかな 体の 色 → しみの 点は その 色に・体の 色の 点も その 色へ 85%（すじ・ひっかき を 消す・大きな かげは のこる）
#     ④ 茶色い 子の マズルの 灰色の すじ → マズルの 白・白い 子の たてがみの だいだいの しみ → たてがみの 色・茶色い 子の 左の かたの 赤い 帯と 青い 布の つなぎ目の むらさき → 近い 方の 赤か 青
#     ⑤ 絵の 島の すぐ 外（すき間）の 点は いちばん 近い 島の 点の 色（絵を なめらかに 読む ときに まざる 所）
#   ・小さい 絵（cs 1024）も 同じ 3D の 色で 塗る。形（fg1.bin）・法線・金属／あらさ の 絵は かえない（fg1.json は もとに p290 を 足す）
#   --viz：しみと して 塗る 点を 赤むらさきに した 絵を 出す（確かめ用）
#
# 第4.291版（まさちゃん 2026/12/15 16:36・茶色い 子と 白い 子の アップの 写真・赤丸）「まだやっぱり汚い！ 線がガタガタ、紐の色が違う！ 紐の色は赤色ね！ 二枚目も！紐の色は青色！」
#   ・第4.290版の まちがい 2つ：① 茶色い 子の マズルの 下（頭の 球 0.17 の 外）の うすい 黄色の 白を しみと して 体の 色に 塗った → 白と こい 茶色の ギザギザの さかい
#     ② 2頭の 耳の 中（頭の 球の 外）の だいだいっぽい ピンクを しみと して 白（体の 色）に 塗った → 耳の 中の 白い しみ
#     → マズルの 球（MUZ）・耳の 球（EARS）の 中は 頭と 同じに まもる（マズル：白っぽい 点〈あざやかさ 0.3 より 下〉から 3〜8mm を なめらかに・耳：耳の ピンクに 近い 点は もとの まま）
#   ・小さい こい 点（茶色い 子の おでこの 点・すじ）：まわりより 0.15 より くらい 点の かたまりで 小さい もの（2048 で 40 点 より 少ない）は しみ（目・まゆげ・たてがみ は 大きい かたまり で のこる。
#     マズルの 鼻の あなは まわりが 白 なので のこす・白い 子は 頭の 外 だけ）
#   ・メダルの 紐（首から メダルへ の V の 2本）：金の ひも（茶色い 子の 左・白い 子の 右）→ 赤／青（金の かげ〈明るさの 比〉は のこす）・
#     もう 1本の 帯（赤／青の リボン）は 色を ひとつに（すじ・しみ を 消す）・V の 中（のど）の しみ・すじ → 体の 色（strings・vzone）
#   ・白い 子の むねの こい すじ：形の 頂点の 法線（えりの 金の わくの 下 向きの 法線を 体の 三角が 分けて いた）→ 体の 三角の 角で 頂点の 法線が 面と 60度 より 外れて いる 所は
#     まわりの 45度 以内の 面の 向きの 平均で 頂点を 分ける（vn_fix・場所と UV は 同じ・もとの 頂点の バイトは そのまま・足した 頂点 だけ ふえる）
import json, os, sys
import numpy as np
from scipy.spatial import cKDTree
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..'))
import fig_back as FB      # noqa: E402
import fig_prep as FP      # noqa: E402

# 種の 点（3D：レンダーで 当てた 体の 上の 点）と 3D の 箱
SEEDS = {'brown': [(-0.6983, 0.4645, 0.1842), (-0.7882, 0.8883, 0.1546)], 'white': [(0.7658, 0.4386, 0.2276), (0.8229, 0.8709, 0.1662)]}
BOX = {'brown': ((-1.12, 0.14, -0.20), (-0.40, 1.20, 0.42)), 'white': ((0.40, 0.14, -0.32), (1.12, 1.20, 0.42))}
HEAD = {'brown': (-0.79, 0.86, 0.13), 'white': (0.82, 0.85, 0.15)}       # 頭の まん中（ほおの ピンク・耳の 中・口 は ここから HR の 中 だけ）
HR = {'brown': 0.17, 'white': 0.19}                                       # 頭の 半径（耳の 先まで）
R_SM, R_SM2, KEEP = 0.012, 0.024, 0.15      # なめらかな 色の 半径（足りない ときは 2倍）・体の 色の 点に のこす もとの 色


def hsv(x):
    mx, mn = x.max(-1), x.min(-1); d = mx - mn; s = d / np.maximum(mx, 1e-6)
    r, g, b = x[..., 0], x[..., 1], x[..., 2]; dd = np.maximum(d, 1e-6)
    h = np.where(mx == r, ((g - b) / dd) % 6, np.where(mx == g, (b - r) / dd + 2, (r - g) / dd + 4)) * 60
    return h, s, mx


def classes(nm, col):
    """色の 種類（点ごと・三角ごと）"""
    h, s, v = hsv(col)
    gold = ((h >= 37) & (h <= 60) & (s >= 0.6) & (v >= 0.45)) | ((h >= 30) & (h <= 60) & (s >= 0.88) & (v >= 0.6))
    dark = v < 0.42
    pink = ((h >= 340) | (h <= 14)) & (s >= 0.12) & (s < 0.55) & (v >= 0.55)
    red = ((h >= 335) | (h <= 14)) & (s >= 0.55) & (v >= 0.3)
    blue = (h >= 190) & (h <= 300) & (s >= 0.25)
    if nm == 'brown':
        core = (h >= 26) & (h <= 35) & (s >= 0.60) & (s <= 0.88) & (v >= 0.62) & ~gold       # 体の だいだい（色あい 28〜32・あざやかさ 0.65〜0.85）：赤っぽい だいだい・くらい 金は 入れない
        stain = (h >= 12) & (h <= 45) & (s >= 0.2) & (s < 0.60) & (v >= 0.55) & ~gold           # ベージュの すじ・おなかの 帯（0.43〜0.51）。大理石（0.15）より あざやか
        white = (s < 0.14) & (v >= 0.72)                                                     # 口の まわりの 白（マズル）・歯
        gray = (s < 0.2) & (v >= 0.42) & (v < 0.72)                                          # マズルの 灰色の すじ
        tri_ext = stain & (s >= 0.33) & (h >= 24) & (h <= 34)                                # 三角で たどる ときは おなかの 帯の 色 だけ（大理石・うすい 金に のびない）
        return dict(core=core, stain=stain, tri_ext=tri_ext, white=white, gray=gray, pink=pink, red=red, blue=blue, dark=dark, gold=gold, h=h, s=s, v=v)
    core = (s < 0.10) & (v >= 0.72)
    stain = (h >= 10) & (h <= 48) & (s >= 0.10) & (s < 0.92) & (v >= 0.5) & ~gold            # だいだいの しみ（点：こい だいだいの 点も。金〈色あい 37 より 上〉は のぞく）
    tri_ext = stain & (s >= 0.2) & (s < 0.62)                                                # 三角で たどる ときは 大理石（0.15）・金茶の 三角と 分ける
    gray = (s < 0.14) & (v >= 0.42) & (v < 0.72)                                             # 灰色の よごれ（線・かげは まわりで 決める）
    soft = (s < 0.18) & (v >= 0.72)                                                          # うすい だいだいの 色みの 白（なめらかな 白へ よせる：体の 白の 85%）
    return dict(core=core, soft=soft, stain=stain, tri_ext=tri_ext, gray=gray, pink=pink, red=red, blue=blue, dark=dark, gold=gold, h=h, s=s, v=v)


def tri_col(D):
    """三角の 色：まん中と、まん中と 頂点の あいだの 3つ の 点の 色の まん中"""
    UVt = D['UV'][D['I']]; cen = UVt.mean(1)
    pts = [cen] + [(cen + UVt[:, j]) / 2 for j in range(3)]
    cs = np.stack([FB.tex_at(D['tex']['c'], p) for p in pts], 1)
    return np.median(cs, 1)


def tri_adj(D):
    """三角の となり（同じ 場所の 頂点を 1つに した 辺を わける）"""
    P, I = D['P'], D['I']
    key = np.round(P / 2e-4).astype(np.int64); _, inv = np.unique(key, axis=0, return_inverse=True); J = inv.reshape(-1)[I]
    E = np.concatenate([np.sort(J[:, [0, 1]], 1), np.sort(J[:, [1, 2]], 1), np.sort(J[:, [2, 0]], 1)])
    T = np.tile(np.arange(len(I)), 3)
    o = np.lexsort((E[:, 1], E[:, 0])); E, T = E[o], T[o]
    same = np.all(E[1:] == E[:-1], 1)
    a, b = T[:-1][same], T[1:][same]
    n = len(I)
    return coo_matrix((np.ones(len(a) * 2), (np.concatenate([a, b]), np.concatenate([b, a]))), shape=(n, n)).tocsr()


def grow(adj, seeds, ok, ext, rings):
    """seeds の 三角から ok を たどる → ext を rings 回 まで 足す"""
    sub = adj[ok][:, ok]; idx = np.nonzero(ok)[0]
    nc, lab = connected_components(sub, directed=False)
    seedlab = {lab[np.searchsorted(idx, s)] for s in seeds if ok[s]}
    R = np.zeros(len(ok), bool); R[idx[np.isin(lab, list(seedlab))]] = True
    for _ in range(rings):
        nb = (adj @ R.astype(np.float64)) > 0
        add = nb & ~R & ext
        if not add.any(): break
        R |= add
    return R


def texmap(D, S):
    L = FP.lib(); P, I, UV = D['P'], D['I'], D['UV']
    pos, cov = FP.mesh_pos(L, P, I, UV[I], S)
    idx = np.arange(len(I) * 3, dtype=np.int32).reshape(-1, 3)
    tid, _ = FP.uv_raster(L, UV[I].reshape(-1, 2), idx, np.repeat(np.arange(len(I), dtype=np.float64)[:, None, None], 3, 1), S, S)
    return pos, cov, np.where(cov, np.rint(tid[..., 0]).astype(np.int64), -1)


def nearest_tri(D, q):
    C = D['P'][D['I']].mean(1)
    return cKDTree(C).query(np.array(q))[1]


class Field:
    """3D の 点の 色の まん中：近い 48点 の うち まわり R_SM の 中（6点 より 少なければ R_SM2・それでも なければ 近い 8点）"""
    def __init__(self, pts, col):
        self.t = cKDTree(pts); self.c = np.asarray(col, np.float64)

    def __call__(self, q):
        out = np.zeros((len(q), 3))
        for a in range(0, len(q), 40000):
            qq = q[a:a + 40000]
            d, ii = self.t.query(qq, k=min(48, len(self.c)), workers=-1)
            cc = self.c[np.minimum(ii, len(self.c) - 1)]
            res = None
            for r in (R_SM, R_SM2):
                ok = d <= r; n = ok.sum(1)
                x = np.where(ok[..., None], cc, np.nan)
                with np.errstate(all='ignore'), __import__('warnings').catch_warnings():
                    __import__('warnings').simplefilter('ignore'); md = np.nanmedian(x, 1)
                if res is None: res = np.where((n >= 6)[:, None], md, np.nan)
                else: res = np.where(np.isnan(res) & (n >= 6)[:, None], md, res)
            miss = np.isnan(res).any(1)
            if miss.any(): res[miss] = np.median(cc[miss, :8], 1)
            out[a:a + 40000] = res
        return out


def gutter(img, cov, chg, dmax=None):
    """すき間（どの 三角にも ない 点）は いちばん 近い 三角の 点の 色：その 点が かわって いれば 写す
       第4.291版：すき間の 広さ（絵の 大きさの 1/85：2048 で 24 点）まで（ミップマップで 小さく 見た とき、前の 色が すき間から にじまない ように）"""
    if dmax is None: dmax = max(4, img.shape[0] // 85)
    _, (ny, nx) = nd.distance_transform_edt(~cov, return_indices=True)
    near_chg = chg[ny, nx] & ~cov
    d = nd.distance_transform_edt(~cov)
    m = near_chg & (d <= dmax)
    img[m] = img[ny[m], nx[m]]
    return int(m.sum())


def dist_to(q, src_mask, r):
    """q の 点から src_mask の 点まで の きょり（r より 遠ければ inf）"""
    if not src_mask.any(): return np.full(len(q), np.inf)
    d, _ = cKDTree(q[src_mask]).query(q, k=1, distance_upper_bound=r, workers=-1)
    return d


def ramp(d, a, b):
    """きょり d が a より 近い＝0（もとの まま）・b より 遠い＝1（ぜんぶ 塗る）・あいだは なめらか"""
    x = np.clip((d - a) / (b - a), 0, 1)
    return x * x * (3 - 2 * x)


def in_sph(q, s):
    """球（まん中・半径）の 中"""
    return np.linalg.norm(q - np.array(s[0]), axis=1) < s[1]


def split_comps(q, mask, link, nmin):
    """mask の 点を 3D で つなぐ（link より 近い）→ 点が nmin 以上の かたまり（big）と それより 小さい かたまり（small）"""
    from scipy.sparse.csgraph import connected_components as cc_
    big = np.zeros(len(q), bool); small = np.zeros(len(q), bool)
    idx = np.nonzero(mask)[0]
    if len(idx) == 0: return big, small
    pr = cKDTree(q[idx]).query_pairs(link, output_type='ndarray')
    M = coo_matrix((np.ones(len(pr)), (pr[:, 0], pr[:, 1])), shape=(len(idx), len(idx))) if len(pr) else coo_matrix((len(idx), len(idx)))
    _, lab = cc_(M, directed=False)
    n = np.bincount(lab)
    big[idx] = n[lab] >= nmin; small[idx] = n[lab] < nmin
    return big, small


def smooth01(x, a, b):
    """x が a で 0・b で 1（a > b も 可）・なめらか"""
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def seg_dist(q, poly):
    """折れ線 poly までの きょり と いちばん 近い 所の t（0〜点の 数−1）"""
    poly = np.asarray(poly, float); best = np.full(len(q), np.inf); bt = np.zeros(len(q))
    for i in range(len(poly) - 1):
        a, b = poly[i], poly[i + 1]; ab = b - a; L2 = ab @ ab
        t = np.clip(((q - a) @ ab) / L2, 0, 1); p = a + t[:, None] * ab
        d = np.linalg.norm(q - p, axis=1); m = d < best
        best[m] = d[m]; bt[m] = i + t[m]
    return best, bt


def resample(poly, step):
    poly = np.asarray(poly, float); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(poly, axis=0), axis=1))])
    tt = np.linspace(0, L[-1], max(2, int(L[-1] / step) + 1))
    return np.stack([np.interp(tt, L, poly[:, k]) for k in range(3)], 1)


def refine_axis(q, wgt, poly, step=0.002, slab=0.0015, rad=0.010, iters=3):
    """重み wgt の 点 q の 断面（はば 3mm）ごとの 重心で 折れ線を なおす（なめらかに 2回）"""
    P = resample(poly, step)
    for _ in range(iters):
        T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True)
        newP = P.copy()
        for i in range(len(P)):
            dq = q - P[i]; m = (np.abs(dq @ T[i]) < slab) & (np.linalg.norm(dq, axis=1) < rad) & (wgt > 0)
            if wgt[m].sum() > 0.5: newP[i] = (q[m] * wgt[m, None]).sum(0) / wgt[m].sum()
        for _ in range(2): newP[1:-1] = (newP[:-2] + 2 * newP[1:-1] + newP[2:]) / 4
        P = newP
    return P


JCT = ((-0.612, 0.600, 0.020), 0.05)      # 茶色い 子の 左の かた：首の かざりの 赤い 帯と うしろの 青い 布が ふれる 所（まん中・半径）

# 第4.291版
MUZ = {'brown': ((-0.77, 0.77, 0.20), 0.11)}                                                    # 茶色い 子の マズル（あご の 下まで）
EARS = {'brown': [((-0.773, 0.999, -0.046), 0.06), ((-0.958, 0.965, 0.110), 0.06)],             # 耳の 中の ピンクの まん中（v4d の ピンクの かたまり）
        'white': [((0.995, 0.945, 0.122), 0.06), ((0.818, 0.996, -0.030), 0.06)]}
SPECK_N = {2048: 40, 1024: 12}            # 小さい こい 点の かたまり（これ より 少ない 点の かたまりは しみ）
SPECK_DL = 0.15                           # まわりの 体の 色 より 明るさ が これ だけ くらい 点
# メダルの 紐（レンダーで 当てた 点）：ひも（金の 管）は 金の 点の 断面の 重心で なおす・帯（リボン）は 線の 横の きょり で 色の はば を 決める
CORD = {'brown': [(-0.7986, 0.6597, 0.0936), (-0.7807, 0.6583, 0.1034), (-0.7533, 0.6539, 0.1111), (-0.7196, 0.6430, 0.1188), (-0.6864, 0.6300, 0.1217), (-0.6696, 0.6229, 0.1199)],
        'white': [(0.7270, 0.6177, 0.1414), (0.7403, 0.6244, 0.1411), (0.7603, 0.6332, 0.1407), (0.7803, 0.6396, 0.1389), (0.8002, 0.6466, 0.1404), (0.8200, 0.6528, 0.1415),
                  (0.8405, 0.6569, 0.1329), (0.8584, 0.6594, 0.1218)]}
CORD_R = 0.006                            # ひもの 半分の 太さ（金の 点が 半分に なる きょり 5.5〜6.5mm）
BAND = {'brown': [(-0.6559, 0.6261, 0.0935), (-0.6583, 0.6300, 0.0869), (-0.6617, 0.6356, 0.0774), (-0.6654, 0.6446, 0.0617), (-0.6749, 0.6538, 0.0402), (-0.6789, 0.6646, 0.0236),
                  (-0.6847, 0.6742, 0.0065), (-0.7022, 0.6798, -0.0222)],
        'white': [(0.7024, 0.6201, 0.1147), (0.7054, 0.6276, 0.1035), (0.7102, 0.6351, 0.0896), (0.7152, 0.6433, 0.0753), (0.7225, 0.6516, 0.0576), (0.7287, 0.6594, 0.0415),
                  (0.7358, 0.6668, 0.0249)]}
BAND_EXT = {'brown': (0.0, 0.0), 'white': (0.0, 0.009)}            # 帯の 横の はばの 足し（白い 子の 帯は リボンの 色の 外に クリーム色の すじ〈もりあがった 帯の 左の 面〉が あり、そこも 帯）
MEDAL = {'brown': ((-0.622, 0.580, 0.160), 0.045), 'white': ((0.690, 0.580, 0.200), 0.045)}
VREG = {'brown': ((-0.705, 0.665, 0.065), 0.055), 'white': ((0.757, 0.663, 0.070), 0.055)}       # のど（V の 中・あご の 下から 首の かざり まで）
SPOT = {'white': [((0.715, 0.690, 0.000), 0.05), ((0.7173, 0.6358, -0.0043), 0.02)]}            # 白い 子の 帯の 上の はし・上げた 腕の つけね（だいだい茶の しみ・青い すじ）→ 近い 方の 色（体の 白か たてがみ）
VREG_Y = {'brown': (0.628, 0.636), 'white': (0.630, 0.638)}                                      # これ より 下（首の かざり）は 塗らない（なめらかに）


def collar(D, maps):
    """茶色い 子の 左の かたの 首の かざり（赤い 帯）と 青い 布の つなぎ目：むらさき・赤むらさきの にじみ（色あい 240〜340）を 近い 方の 色（帯の 赤か 布の 青）に
       （JCT の 球の 中 だけ。赤＝色あい 345〜10・あざやか 0.6 以上／青＝205〜235・0.55 以上。近い 方 ＝ 3D で いちばん 近い きれいな 点）"""
    out = {}
    cen, rad = np.array(JCT[0]), JCT[1]
    for S, key in ((2048, 'c'), (1024, 'cs')):
        pos, cov, tid = maps[S]; img = D['tex'][key]
        on = cov & (np.linalg.norm(pos - cen, axis=-1) < rad + 0.03)
        ys, xs = np.nonzero(on); q = pos[ys, xs]; col = img[ys, xs]; h, s, v = hsv(col)
        inner = np.linalg.norm(q - cen, axis=1) < rad
        red = ((h >= 345) | (h <= 10)) & (s >= 0.6) & (v >= 0.35)
        blue = (h >= 205) & (h <= 235) & (s >= 0.55) & (v >= 0.3)
        bad = inner & (((h >= 240) & (h < 345) & (s >= 0.2)) | (((h >= 335) | (h <= 15)) & (s >= 0.25) & (s < 0.6) & (v >= 0.5))) & ~red      # むらさき・赤むらさき・うすい ピンクの しみ
        if not (red.sum() > 20 and blue.sum() > 20 and bad.any()): out[key] = 0; continue
        dR = dist_to(q, red, 0.05); dB = dist_to(q, blue, 0.05)
        toR = bad & (dR <= dB); toB = bad & (dR > dB)
        new = col.copy()
        if toR.any(): new[toR] = Field(q[red], col[red])(q[toR])
        if toB.any(): new[toB] = Field(q[blue], col[blue])(q[toB])
        chg = np.zeros(cov.shape, bool); chg[ys, xs] = np.abs(new - col).max(1) > 1e-4
        img[ys, xs] = new; gutter(img, cov, chg)
        out[key] = [int(toR.sum()), int(toB.sum())]
    return out


def band_frame(q, band, B, slab=0.003, rad=0.02):
    """帯の 線 B の 点ごとの 接線と 横の 向き：帯の 色の 点（band）の 断面の 主な 向き（SVD）・向きを そろえて なめらかに"""
    Tg = np.gradient(B, axis=0); Tg /= np.linalg.norm(Tg, axis=1, keepdims=True)
    sd = np.full_like(B, np.nan)
    for i in range(len(B)):
        dq = q - B[i]; m = (np.abs(dq @ Tg[i]) < slab) & (np.linalg.norm(dq, axis=1) < rad) & band
        if m.sum() < 6: continue
        o = dq[m] - np.outer(dq[m] @ Tg[i], Tg[i])
        sd[i] = np.linalg.svd(o - o.mean(0), full_matrices=False)[2][0]
    ok = ~np.isnan(sd[:, 0]); idx = np.arange(len(B))
    for k in range(3): sd[:, k] = np.interp(idx, idx[ok], sd[ok, k])
    for i in range(1, len(B)):
        if sd[i] @ sd[i - 1] < 0: sd[i] = -sd[i]
    for _ in range(3): sd[1:-1] = (sd[:-2] + 2 * sd[1:-1] + sd[2:]) / 4
    sd -= (sd * Tg).sum(1)[:, None] * Tg; sd /= np.linalg.norm(sd, axis=1, keepdims=True)
    return Tg, sd


def band_side(q, B, Tg, sd):
    d, t = seg_dist(q, B)
    ti = np.clip(np.round(t).astype(int), 0, len(B) - 1)
    o = q - B[ti]; o -= (o * Tg[ti]).sum(1)[:, None] * Tg[ti]
    return d, t, (o * sd[ti]).sum(1)


def runs(frac, ok_lo):
    """0/1 の 列で、いちばん 大きい 値を ふくむ つづいた 所（frac ≥ ok_lo）"""
    i0 = int(np.argmax(frac)); a = b = i0
    while a > 0 and frac[a - 1] >= ok_lo: a -= 1
    while b < len(frac) - 1 and frac[b + 1] >= ok_lo: b += 1
    return a, b


def smooth_val(q, val, r):
    """3D の まわり r の 中の val の 重みつき 平均（ガウス σ = r/2）"""
    t = cKDTree(q); out = np.zeros(len(q))
    for a in range(0, len(q), 20000):
        d, ii = t.query(q[a:a + 20000], k=24, distance_upper_bound=r, workers=-1)
        ok = np.isfinite(d); ii = np.where(ok, ii, 0)
        wt = np.where(ok, np.exp(-0.5 * (d / (r / 2)) ** 2), 0)
        out[a:a + 20000] = (wt * val[ii]).sum(1) / np.maximum(wt.sum(1), 1e-9)
    return out


def goldness(nm, h, s, v):
    if nm == 'brown': return np.clip((h - 33) / 4, 0, 1) * (s >= 0.5) * (v >= 0.45) * (h <= 60)
    return np.clip((s - 0.22) / 0.2, 0, 1) * (h >= 28) * (h <= 62) * (v >= 0.35)


def strings(D, maps, viz=False):
    """第4.291版：メダルの 紐（V の 2本）と のど（紐の まわり）
       まさちゃん 17:17「ちゃんと塗るところは塗る、塗らないところは塗らない！綺麗にやってね！」→ 色の ふちで 決めず、3D の なめらかな 線で 決める
       ・ひも（金の 管：形は 大きな 三角 だけ で、管の 形は 法線の 絵）：断面の 金の 重心で なおした 軸から 半径 Rc（金らしさが 半分に なる きょり）の 中 → 紐の 色 ひとつ
       ・帯（リボン）：帯の 色の 点の 断面の 向き（SVD）で 横の きょりを 出し、リボン（赤／青 が 半分 より 多い）＋ となりの 金の ふち の はばの 中 → 紐の 色 ひとつ
       ・のど（V の 中の 球・ひもの まわり 12mm・帯の 外 10mm）：体の 色の なめらかな 色に（体の 色の 点は 15% もとを のこす）。
         まもる：マズルの 白（茶色い 子）・たてがみ（こい 大きな かたまり）・首の かざり（赤・青・金の 大きな かたまり）・メダル
       ・紐の ふちは 0.8mm（小さい 絵は 1.6mm）で なめらかに
       ・法線の 絵（n・ns）：のど の 中で 紐（＋2mm）の 外は、まわり 10mm の なめらかな 法線に（のどの カクカクした 光り方を 消す）"""
    info = {}
    for nm in ('brown', 'white'):
        inf = info[nm] = {}
        pos, cov, tid = maps[2048]; img = D['tex']['c']
        allp = np.array(CORD[nm] + BAND[nm]); lo = allp.min(0) - 0.05; hi = allp.max(0) + 0.05
        for sp_c, sp_r in SPOT.get(nm, []): lo = np.minimum(lo, np.array(sp_c) - sp_r); hi = np.maximum(hi, np.array(sp_c) + sp_r)
        on = cov & np.all((pos > lo) & (pos < hi), -1)
        ys, xs = np.nonzero(on); q = pos[ys, xs]; col = img[ys, xs]; h, s, v = hsv(col)
        g = goldness(nm, h, s, v)
        d0, _ = seg_dist(q, CORD[nm]); A = refine_axis(q, g * (d0 < 0.012), CORD[nm])
        dA, tA = seg_dist(q, A); gs = smooth_val(q, g, 0.003)
        midA = (tA > 3) & (tA < len(A) - 4)
        rr = np.arange(0.002, 0.0101, 0.0005); prof = np.array([gs[midA & (dA >= r - 0.0005) & (dA < r)].mean() if (midA & (dA >= r - 0.0005) & (dA < r)).sum() > 5 else 0 for r in rr])
        Rc = float(np.clip(rr[np.argmax(prof < 0.5)] if (prof < 0.5).any() else 0.006, 0.0045, 0.0075))
        main = (((h >= 340) | (h <= 15)) & (s >= 0.45) & (v >= 0.3)) if nm == 'brown' else ((h >= 190) & (h <= 300) & (s >= 0.2))
        gold = (h > 33) & (h <= 62) & (s >= 0.45) & (v >= 0.4)
        dB0, _ = seg_dist(q, BAND[nm])
        B = refine_axis(q, main * (dB0 < 0.012), BAND[nm], rad=0.010)          # リボンの 色の 断面の 重心（帯の まん中）
        Tg, sd = band_frame(q, main | gold, B)
        dB, tB, side = band_side(q, B, Tg, sd)
        mid = (dB < 0.025) & (tB > 0.5) & (tB < len(B) - 1.5)
        edges = np.arange(-0.022, 0.0221, 0.001); fr = np.zeros(len(edges) - 1); fg = np.zeros(len(edges) - 1)
        for i in range(len(edges) - 1):
            mm = mid & (side >= edges[i]) & (side < edges[i + 1])
            if mm.sum() >= 4: fr[i] = main[mm].mean(); fg[i] = gold[mm].mean()
        a, b = runs(fr, 0.2); sa, sb = float(edges[a]), float(edges[b + 1])          # リボンの 色が 2割 より 多い 所（ふちの にじんだ 赤も リボン）
        assert 0.009 <= sb - sa <= 0.026, (nm, sa, sb)
        ga, gb = sa, sb                                  # リボンの となり（2mm の すき間 まで）の 金の ふち（金 0.4 以上）も 紐に
        j = b + 1
        while j < len(fg) and j <= b + 3 and fg[j] < 0.4: j += 1
        if j < len(fg) and fg[j] >= 0.4:
            while j + 1 < len(fg) and fg[j + 1] >= 0.4: j += 1
            gb = float(edges[j + 1])
        j = a - 1
        while j >= 0 and j >= a - 3 and fg[j] < 0.4: j -= 1
        if j >= 0 and fg[j] >= 0.4:
            while j - 1 >= 0 and fg[j - 1] >= 0.4: j -= 1
            ga = float(edges[j])
        rib = mid & main & (side >= sa + 0.001) & (side <= sb - 0.001)
        ref = np.median(col[rib], 0)
        ga -= BAND_EXT[nm][0]; gb += BAND_EXT[nm][1]
        inf.update(axis=[A[0].round(4).tolist(), A[-1].round(4).tolist()], cord_r=round(Rc * 1000, 1), band_side=[round(sa * 1000, 1), round(sb * 1000, 1)],
                   paint_side=[round(ga * 1000, 1), round(gb * 1000, 1)], ref=(ref * 255).round().astype(int).tolist(), rib_texels=int(rib.sum()))
        med_c, med_r = np.array(MEDAL[nm][0]), MEDAL[nm][1]
        vc, vr = np.array(VREG[nm][0]), VREG[nm][1]

        # 帯の 横の 面（帯は 首から 少し 立った 形：体の 大きな 向き〈まわり 30mm〉と 50度 より 外れた 三角）
        fnD, arD = FB.face_normals(D['P'], D['I']); CD = D['P'][D['I']].mean(1)
        dBt, tBt = seg_dist(CD, B); nearT = np.nonzero((dBt < 0.016) & (tBt > -1) & (tBt < len(B)))[0]
        trD = cKDTree(CD); fin_tri = np.zeros(len(CD), bool)
        for i in nearT:
            js = np.asarray(trD.query_ball_point(CD[i], 0.03)); nb = (fnD[js] * arD[js, None]).sum(0); nb /= max(np.linalg.norm(nb), 1e-12)
            fin_tri[i] = (fnD[i] @ nb) < np.cos(np.radians(50))
        inf['fin_tris'] = int(fin_tri.sum())

        def band_col(nm, h, s, v):
            if nm == 'brown': return ((((h >= 340) | (h <= 18)) & (s >= 0.4) & (v >= 0.3))).astype(float)
            return (((h >= 190) & (h <= 300) & (s >= 0.2)) | ((h > 33) & (h <= 62) & (s >= 0.4) & (v >= 0.4))).astype(float)       # 白い 子：青＋金の ふち

        def masks(q, px, h=None, s=None, v=None, tid_=None):
            """3D の 点 q の 紐（ひも・帯）と のど の 重み（帯は 色と 横の 面：h・s・v・tid_ が ある とき）"""
            soft = 0.0008 * px
            fade = smooth01(np.linalg.norm(q - med_c, axis=1), med_r, med_r + 0.003)
            dA, tA = seg_dist(q, A); L = len(A) - 1
            mC = smooth01(dA, Rc + soft, Rc - soft) * smooth01(tA, 0, 1.0) * smooth01(L - tA, 0, 1.0) * fade
            dB, tB, side = band_side(q, B, Tg, sd); LB = len(B) - 1
            capB = smooth01(tB, -0.5, 0.5) * smooth01(LB - tB, 0, 1.0) * fade
            corr = smooth01(dB, 0.014, 0.011) * capB
            mB = smooth01(side, ga - soft, ga + soft) * smooth01(side, gb + soft, gb - soft) * smooth01(dB, 0.026, 0.022) * capB
            if h is not None:
                mcol = smooth01(smooth_val(q, band_col(nm, h, s, v), 0.0025 * px), 0.3, 0.55)
                mcol = np.maximum(mcol, smooth01(smooth_val(q, (mcol > 0.5).astype(float), 0.0045 * px), 0.35, 0.6))      # 帯の 中の 小さな あな（だいだい・白の すじ）を うめる
                fin = smooth01(smooth_val(q, (tid_ >= 0) & fin_tri[np.maximum(tid_, 0)], 0.002 * px), 0.3, 0.6)
                mB = np.maximum(mB, np.maximum(mcol, fin) * corr)
            dout = np.where(mB > 0.5, -1.0, np.maximum(ga - side, side - gb))
            thr = np.maximum.reduce([smooth01(np.linalg.norm(q - vc, axis=1), vr, vr - 0.006) * smooth01(q[:, 1], VREG_Y[nm][0], VREG_Y[nm][1]),
                                     smooth01(dA, Rc + 0.012, Rc + 0.009) * smooth01(tA, -1, 1) * smooth01(L - tA, -1, 1),
                                     smooth01(dout, 0.015, 0.011) * smooth01(dB, 0.030, 0.026) * smooth01(tB, -1, 0.5) * smooth01(LB - tB, -1, 0.5)]) * fade
            return mC, mB, thr, dA
        for S in (2048, 1024):
            key = 'c' if S == 2048 else 'cs'; px = 1.0 if S == 2048 else 2.0
            pos, cov, tid = maps[S]; img = D['tex'][key]
            on = cov & np.all((pos > lo) & (pos < hi), -1)
            ys, xs = np.nonzero(on); q = pos[ys, xs]; col = img[ys, xs]; k = classes(nm, col)
            mC, mB, thr, dA = masks(q, px, k['h'], k['s'], k['v'], tid[ys, xs])
            # まもる：首の かざり・メダル・腕の わ（赤／青／金の 大きな かたまり：紐の 外）・たてがみ（こい 大きな かたまり）・マズルの 白
            near_str = (mC > 0.3) | (mB > 0.3) | (dA < Rc + 0.003)          # 紐と ひもの すぐ 外（にじみ・金の ふち・かげの 線）は まもらない（紐に するか 体の 色に 塗る）
            colr = (k['red'] | k['blue'] | k['gold'] | ((k['h'] > 33) & (k['h'] <= 62) & (k['s'] >= 0.45))) & ~near_str
            big_c, _ = split_comps(q, colr, 0.0032 * px, 200 if S == 2048 else 50)
            big_d, _ = split_comps(q, k['dark'] & ~near_str, 0.0032 * px, SPECK_N[S])
            pc = ramp(dist_to(q, big_c, 0.006 * px), 0.0012 * px, 0.003 * px) * ramp(dist_to(q, big_d, 0.006 * px), 0.0015 * px, 0.004 * px)
            if nm == 'brown':
                hx = (np.linalg.norm(q - np.array(HEAD[nm]), axis=1) < HR[nm]) | in_sph(q, MUZ[nm])
                pc = pc * ramp(dist_to(q, hx & (k['s'] < 0.3) & (k['v'] >= 0.7), 0.008), 0.003, 0.008)
            wt = thr * pc * (1 - np.maximum(mC, mB))
            near = (thr > 0) & k['core'] & (mC < 0.01) & (mB < 0.01) & (pc > 0.99) & (goldness(nm, k['h'], k['s'], k['v']) < 0.05)
            if S == 2048: inf['body_texels'] = int(near.sum())
            Fb = Field(q[near], col[near])
            new = col.copy()
            sel = wt > 0
            if sel.any():
                fb = Fb(q[sel])
                nb = np.where(k['core'][sel][:, None], fb * (1 - KEEP) + col[sel] * KEEP, fb)
                new[sel] = col[sel] * (1 - wt[sel, None]) + nb * wt[sel, None]
            mS = np.maximum(mC, mB)
            new = new * (1 - mS[:, None]) + ref[None, :] * mS[:, None]
            if nm in SPOT:
                # 帯の 上の はし の まわりの しみ：だいだい茶の しみ・小さい 青の かたまり → 近い 方（体の 白／たてがみの こい 色）の なめらかな 色
                inS = np.zeros(len(q))
                for sp_c, sp_r in SPOT[nm]: inS = np.maximum(inS, smooth01(np.linalg.norm(q - np.array(sp_c), axis=1), sp_r, sp_r - 0.006))
                inS *= (1 - np.maximum(mC, mB))
                _, small_b = split_comps(q, k['blue'] & (mB < 0.3), 0.0032 * px, SPECK_N[S])
                stn = (k['stain'] | small_b) & (inS > 0)
                if stn.any():
                    hairc = k['dark'] & (k['s'] < 0.6) & (inS > 0); bodyc = k['soft'] & (inS > 0) & (mB < 0.01)
                    dHc = dist_to(q, hairc, 0.03); dBc = dist_to(q, bodyc, 0.03)
                    toH = stn & (dHc < dBc); toW = stn & ~toH
                    wG2 = ramp(dist_to(q, k['gold'], 0.006 * px), 0.0015 * px, 0.004 * px)
                    if toH.any() and hairc.sum() > 10: new[toH] = new[toH] * (1 - (inS * wG2)[toH, None]) + Field(q[hairc], col[hairc])(q[toH]) * (inS * wG2)[toH, None]
                    if toW.any() and bodyc.sum() > 10: new[toW] = new[toW] * (1 - (inS * wG2)[toW, None]) + Field(q[bodyc], col[bodyc])(q[toW]) * (inS * wG2)[toW, None]
                    inf[f'{key}_spot'] = [int(toH.sum()), int(toW.sum())]
            if viz:
                new[mC > 0.5] = [1, 0, 1]; new[mB > 0.5] = [0, 1, 1]; new[(wt > 0.5)] = [1, 1, 0]
            chg = np.zeros(cov.shape, bool); chg[ys, xs] = np.abs(new - col).max(1) > 1e-4
            img[ys, xs] = new
            gutter(img, cov, chg)
            inf[f'{key}_cord'] = int((mC > 0.5).sum()); inf[f'{key}_band'] = int((mB > 0.5).sum()); inf[f'{key}_throat'] = int((wt > 0.5).sum())
        # 法線の 絵：のど の 中で 紐（＋2mm）の 外は、形の なめらかな 法線（三角の 角ごとに 45度 以内の まわりの 面の 向きの 平均）を 焼く（のどの カクカクした 光り方を 消す）
        fnD, arD = FB.face_normals(D['P'], D['I']); CD = D['P'][D['I']].mean(1)
        for S, key in ((1024, 'n'), (512, 'ns')):
            px = 2048 / S
            pos, cov, tid = maps[S]; img = D['tex'][key]
            on = cov & np.all((pos > lo) & (pos < hi), -1) & (tid >= 0)
            ys, xs = np.nonzero(on); q = pos[ys, xs]; nn = img[ys, xs] * 2 - 1
            nv_ = smooth_fn(q, fnD[tid[ys, xs]], CD, fnD, arD)
            colS = maps_col(D, maps, S, ys, xs)
            k = classes(nm, colS)
            mC, mB, thr, dA = masks(q, px, k['h'], k['s'], k['v'], tid[ys, xs])
            grow_ = np.maximum(mC, mB)
            dS = dist_to(q, grow_ > 0.5, 0.004)
            keepS = 1 - ramp(dS, 0.001, 0.0025)                         # 紐の ちかく 1〜2.5mm は もとの 法線（管・帯の もりあがり）
            near_str = (mC > 0.3) | (mB > 0.3) | (dA < Rc + 0.003)
            colr = (k['red'] | k['blue'] | k['gold']) & ~near_str
            big_c, _ = split_comps(q, colr, 0.0032 * px, max(10, int(200 / px / px)))
            big_d, _ = split_comps(q, k['dark'] & ~near_str, 0.0032 * px, max(4, int(SPECK_N[2048] / px / px)))
            pc = ramp(dist_to(q, big_c, 0.006 * px), 0.0012 * px, 0.003 * px) * ramp(dist_to(q, big_d, 0.006 * px), 0.0015 * px, 0.004 * px)
            if nm == 'brown':
                hx = (np.linalg.norm(q - np.array(HEAD[nm]), axis=1) < HR[nm]) | in_sph(q, MUZ[nm])
                pc = pc * ramp(dist_to(q, hx & (k['s'] < 0.3) & (k['v'] >= 0.7), 0.008), 0.003, 0.008)
            wn = thr * pc * (1 - keepS)
            sel = np.nonzero(wn > 0)[0]
            if not len(sel): continue
            n2 = nn.copy()
            mix = nn[sel] * (1 - wn[sel, None]) + nv_[sel] * wn[sel, None]
            n2[sel] = mix / np.maximum(np.linalg.norm(mix, axis=1, keepdims=True), 1e-9)
            new = np.clip((n2 + 1) / 2, 0, 1)
            chg = np.zeros(cov.shape, bool); chg[ys, xs] = np.abs(new - img[ys, xs]).max(1) > 1e-4
            img[ys, xs] = new
            gutter(img, cov, chg)
            inf[f'{key}_smooth'] = int((wn > 0.5).sum())
    return info


def smooth_fn(q, f0, C, fn, ar, r=0.014, sig=0.007, deg=70):
    """点 q の なめらかな 法線：まわり r の 面（まん中 C）の 向き fn の 平均（面積 × ガウス sig・自分の 面 f0 と deg 以内 だけ：のどの 折れ目〈小さい ひだ〉を ならす）"""
    t = cKDTree(C); out = f0.copy(); cg = np.cos(np.radians(deg))
    for i, js in enumerate(t.query_ball_point(q, r)):
        if not js: continue
        js = np.asarray(js); d = np.linalg.norm(C[js] - q[i], axis=1)
        w = ar[js] * np.exp(-0.5 * (d / sig) ** 2) * ((fn[js] @ f0[i]) > cg)
        nn = (fn[js] * w[:, None]).sum(0); L = np.linalg.norm(nn)
        if L > 1e-12: out[i] = nn / L
    return out


def corner_normals(D, lo, hi, grp_deg=45):
    """箱の 中の 三角の 角ごとの なめらかな 法線（同じ 場所の まわりの 面の うち grp_deg 以内の 面の 向きの 平均・角の 大きさの 重み）。外の 三角は 0"""
    P, I = D['P'], D['I']
    fn, ar = FB.face_normals(P, I); C = P[I].mean(1)
    tri = np.nonzero(np.all((C > lo) & (C < hi), 1))[0]
    key = np.round(P / 2e-4).astype(np.int64); _, wid = np.unique(key, axis=0, return_inverse=True); wid = wid.reshape(-1)
    W = wid[I]; order = np.argsort(W.reshape(-1), kind='stable'); Wf = W.reshape(-1)[order]; Tf = np.repeat(np.arange(len(I)), 3)[order]
    starts = np.searchsorted(Wf, np.arange(wid.max() + 2))
    # 角の 大きさ
    e1 = P[I[:, [1, 2, 0]]] - P[I]; e2 = P[I[:, [2, 0, 1]]] - P[I]
    ang = np.arccos(np.clip((e1 * e2).sum(-1) / np.maximum(np.linalg.norm(e1, axis=-1) * np.linalg.norm(e2, axis=-1), 1e-15), -1, 1))
    cosg = np.cos(np.radians(grp_deg))
    CN = np.zeros((len(I), 3, 3))
    for t in tri:
        for k in range(3):
            w = W[t, k]; ts = Tf[starts[w]:starts[w + 1]]; ts = ts[(fn[ts] @ fn[t]) >= cosg]
            kk = np.argmax(W[ts] == w, axis=1)
            nn = (fn[ts] * ang[ts, kk][:, None]).sum(0)
            CN[t, k] = nn / max(np.linalg.norm(nn), 1e-12)
    return CN


def maps_col(D, maps, S, ys, xs):
    """S の 絵の 点（ys, xs）の 色：同じ 3D の 場所の 2048 の 色（いちばん 近い 点）"""
    p2, c2, _ = maps[2048]; pS = maps[S][0]
    if not hasattr(maps_col, 'tree'):
        yy, xx = np.nonzero(c2); maps_col.tree = cKDTree(p2[yy, xx]); maps_col.yx = (yy, xx)
    _, j = maps_col.tree.query(pS[ys, xs], k=1, workers=-1)
    yy, xx = maps_col.yx
    return D['tex']['c'][yy[j], xx[j]]


def vn_fix(D, bad_deg=60, grp_deg=45):
    """第4.291版：体の 三角（2頭の 箱・頂点の 法線で 光る 所＝金属／あらさ の 赤 0.5 より 下）の 角で、頂点の 法線が 面の 向きと bad_deg より 外れて いる 所 →
       同じ 場所の まわりの 面の うち grp_deg 以内の 面の 向きの 平均（角の 大きさ の 重み）を その 角の 法線に して 頂点を 分ける（新しい 頂点を 足す）"""
    P, I, N, UV = D['P'], D['I'], D['N'], D['UV']
    fn, ar = FB.face_normals(P, I); C = P[I].mean(1)
    mr = D['tex0']['m']; S = mr.shape[0]; cuv = UV[I].mean(1)
    mrr = mr[np.clip((cuv[:, 1] * S).astype(int), 0, S - 1), np.clip((cuv[:, 0] * S).astype(int), 0, S - 1), 0]
    ok = np.zeros(len(I), bool)
    for nm in BOX:
        lo, hi = np.array(BOX[nm][0]), np.array(BOX[nm][1]); ok |= np.all((C >= lo) & (C <= hi), 1)
    ok &= mrr < 0.5
    key = np.round(P / 2e-4).astype(np.int64); _, wid = np.unique(key, axis=0, return_inverse=True); wid = wid.reshape(-1)
    W = wid[I]; order = np.argsort(W.reshape(-1), kind='stable'); Wf = W.reshape(-1)[order]; Tf = np.repeat(np.arange(len(I)), 3)[order]
    starts = np.searchsorted(Wf, np.arange(wid.max() + 2))
    cosb, cosg = np.cos(np.radians(bad_deg)), np.cos(np.radians(grp_deg))
    I2 = I.copy(); newv = {}; src = []; n8 = []
    for t in np.nonzero(ok)[0]:
        for k in range(3):
            v = I[t, k]
            if fn[t] @ N[v] >= cosb: continue
            w = wid[v]; ts = Tf[starts[w]:starts[w + 1]]; ts = ts[(fn[ts] @ fn[t]) >= cosg]
            nn = np.zeros(3)
            for t2 in ts:
                kk = int(np.nonzero(W[t2] == w)[0][0])
                a = P[I[t2, (kk + 1) % 3]] - P[I[t2, kk]]; b = P[I[t2, (kk + 2) % 3]] - P[I[t2, kk]]
                nn += fn[t2] * np.arccos(np.clip((a @ b) / max(np.linalg.norm(a) * np.linalg.norm(b), 1e-15), -1, 1))
            nn /= max(np.linalg.norm(nn), 1e-12)
            q8 = tuple(int(x) for x in np.clip(np.round(nn * 127), -127, 127))
            kk2 = (int(v), q8)
            if kk2 not in newv:
                newv[kk2] = len(P) + len(src); src.append(int(v)); n8.append(q8)
            I2[t, k] = newv[kk2]
    return I2, np.array(src, np.int64), np.array(n8, np.int8).reshape(-1, 3)


def write_bin(src, out, I2, srcv, n8, n=1):
    """形の ファイル：もとの バイトを そのまま 使い、頂点を 足す（場所・UV は もとの 頂点の 値を 写す・法線は n8）。json の v・i・layout を かえて 返す"""
    from lite_assets import pack_idx, unpack_idx
    m = json.load(open(os.path.join(src, f'fg{n}.json')))
    raw = unpack_idx(open(os.path.join(src, f'fg{n}.bin'), 'rb').read())
    L = m['layout']; nv = m['v']
    pos = np.frombuffer(raw, np.uint16, nv * 3, L['pos'][0]).reshape(-1, 3)
    uv = np.frombuffer(raw, np.uint16, nv * 2, L['uv'][0]).reshape(-1, 2)
    nrm = np.frombuffer(raw, np.int8, nv * 3, L['nrm'][0]).reshape(-1, 3)
    pos2 = np.concatenate([pos, pos[srcv]]); uv2 = np.concatenate([uv, uv[srcv]]); nrm2 = np.concatenate([nrm, n8])
    idx32 = len(pos2) > 65535
    parts = [('pos', pos2.astype(np.uint16).tobytes()), ('uv', uv2.astype(np.uint16).tobytes()), ('nrm', nrm2.astype(np.int8).tobytes()),
             ('idx', I2.reshape(-1).astype(np.uint32 if idx32 else np.uint16).tobytes())]
    lay = {}; buf = b''
    for k, b in parts:
        while len(buf) % 4: buf += b'\0'
        lay[k] = [len(buf), len(b)]; buf += b
    m.update({'v': int(len(pos2)), 'i': int(I2.size), 'idx32': bool(idx32), 'layout': lay})
    pk = pack_idx(buf, lay['idx'][0], lay['idx'][1], int(I2.size)) if idx32 else buf
    assert unpack_idx(pk) == buf
    open(os.path.join(out, f'fg{n}.bin'), 'wb').write(pk)
    return m


def run(src, out, viz=False):
    D = FB.load(src, 1)
    tc = tri_col(D); adj = tri_adj(D)
    C = D['P'][D['I']].mean(1)
    maps = {S: texmap(D, S) for S in (2048, 1024, 512)}
    info = {}
    for nm in ('brown', 'white'):
        lo, hi = np.array(BOX[nm][0]), np.array(BOX[nm][1]); inb = np.all((C >= lo) & (C <= hi), 1)
        hd = np.linalg.norm(C - np.array(HEAD[nm]), axis=1) < HR[nm]
        K = classes(nm, tc)
        okc = K['core'] & inb
        ext = (K['tri_ext'] | K['core'] | (K['pink'] & ~hd) | ((K['red'] & ~hd) if nm == 'white' else False)) & inb
        seeds = [nearest_tri(D, q) for q in SEEDS[nm]]
        R = grow(adj, seeds, okc, ext, 6)
        # 顔の もの（目・口・耳）の 三角も 点で 分ける：頭の まわりで R の となり 3回
        Rf = R.copy()
        for _ in range(3): Rf |= ((adj @ Rf.astype(np.float64)) > 0) & hd & inb
        # 白い 子の たてがみ・しっぽ（くらい 三角を R の となりから たどる）：だいだいの しみ を たてがみの 色に
        Hh = np.zeros(len(C), bool)
        if nm == 'white':
            okh = ((K['dark'] & ((K['s'] < 0.25) | ((K['h'] >= 5) & (K['h'] <= 45)))) | ((K['h'] >= 15) & (K['h'] <= 48) & (K['s'] >= 0.3) & (K['v'] < 0.8) & ~K['gold'])) & inb & ~K['blue']
            dR = cKDTree(C[R]).query(C, k=1, distance_upper_bound=0.12)[0]; okh &= np.isfinite(dR)      # 体から 12cm の 中（たてがみ・しっぽ：本・台に のびない）
            Hh = ((adj @ Rf.astype(np.float64)) > 0) & okh & ~Rf
            for _ in range(60):
                add = ((adj @ Hh.astype(np.float64)) > 0) & okh & ~Hh & ~Rf
                if not add.any(): break
                Hh |= add
        # 茶色い 子の 首の かざり（赤）：R の となり 2回 の 赤・青むらさきの 三角（青い 布へ にじんだ 所）
        Cl = np.zeros(len(C), bool)
        if nm == 'brown': R_brown = R.copy()
        info[nm] = dict(tris=int(R.sum()), face_tris=int((Rf & ~R).sum()), hair_tris=int(Hh.sum()),
                        box=[C[R].min(0).round(3).tolist(), C[R].max(0).round(3).tolist()])
        if Hh.any(): info[nm]['hair_box'] = [C[Hh].min(0).round(3).tolist(), C[Hh].max(0).round(3).tolist()]
        # 2048 の 点で なめらかな 色の もと（体の 色・マズルの 白・たてがみ・首の かざりの 赤）
        pos, cov, tid = maps[2048]; img = D['tex']['c']
        on = cov & (tid >= 0) & (Rf | Hh | Cl)[np.maximum(tid, 0)]
        ys, xs = np.nonzero(on); q = pos[ys, xs]; col = img[ys, xs]; k = classes(nm, col); t_ = tid[ys, xs]
        dh = np.linalg.norm(q - np.array(HEAD[nm]), axis=1)
        core = k['core'] & R[t_]
        F = Field(q[core], col[core])
        Fm = Fh = Fr = None
        if nm == 'brown':
            mz = k['white'] & ((dh < HR[nm]) | in_sph(q, MUZ[nm])) & Rf[t_]
            Fm = Field(q[mz], col[mz]) if mz.sum() > 50 else None

        else:
            hc = k['dark'] & Hh[t_] & (k['s'] < 0.6)
            Fh = Field(q[hc], col[hc]) if hc.sum() > 50 else None
        info[nm]['core_texels'] = int(core.sum())
        for S in (2048, 1024):
            key = 'c' if S == 2048 else 'cs'
            pos, cov, tid = maps[S]; img = D['tex'][key]
            on = cov & (tid >= 0) & (Rf | Hh | Cl)[np.maximum(tid, 0)]
            ys, xs = np.nonzero(on); q = pos[ys, xs]; col = img[ys, xs]; k = classes(nm, col); t_ = tid[ys, xs]
            inR, inH, inC = R[t_], Hh[t_], Cl[t_]
            dh = np.linalg.norm(q - np.array(HEAD[nm]), axis=1); head = dh < HR[nm]
            ear = np.zeros(len(q), bool)
            for e in EARS[nm]: ear |= in_sph(q, e)
            headp = head | ear                      # 第4.291版：耳の 中の ピンクも 頭と 同じに まもる
            px = 1.0 if S == 2048 else 2.0          # 小さい 絵は 点が 2倍 大きい
            base = F(q)
            # 第4.291版：小さい こい 点（まわりの 体の 色 より 0.15 より くらい・小さい かたまり）は しみ。大きい かたまり（目・まゆげ・たてがみ）は まもる
            lum = col @ np.array([0.299, 0.587, 0.114]); bl = base @ np.array([0.299, 0.587, 0.114])
            dk2 = (lum < bl - SPECK_DL) & ~k['red'] & ~(k['pink'] & headp)
            big_dk, small_dk = split_comps(q, dk2 | k['dark'], 0.0032 * px, SPECK_N[S])
            dG = dist_to(q, k['gold'], 0.006 * px); dPh = dist_to(q, k['pink'] & headp, 0.008); dRh = dist_to(q, k['red'] & head, 0.006 * px)
            dK = dist_to(q, k['dark'] & ~small_dk, 0.006 * px); dB = dist_to(q, k['blue'], 0.006 * px)
            wG = ramp(dG, 0.0015 * px, 0.004 * px); wK = ramp(dK, 0.0015 * px, 0.004 * px); wB = ramp(dB, 0.0015 * px, 0.004 * px)
            wPh = ramp(dPh, 0.002, 0.007); wRh = ramp(dRh, 0.0015 * px, 0.004 * px)
            new = col.copy(); w = np.zeros(len(q))
            # 耳の 中：耳の ピンクに 近い 点（体の 色 より）は もとの まま（第4.290版は 耳の 中の だいだいっぽい ピンクを 白に 塗った）
            keep_ear = np.zeros(len(q), bool)
            if ear.any():
                dPe = dist_to(q, k['pink'] & ear, 0.03); dCe = dist_to(q, k['core'] & ear, 0.03)
                keep_ear = ear & (dPe < dCe)
            if nm == 'brown':
                muz = in_sph(q, MUZ[nm]); headx = head | muz      # 第4.291版：マズルは あごの 下まで（頭の 球の 外も）
                dW = dist_to(q, k['white'] & headx, 0.014)
                wW = np.where(headx, ramp(dW, 0.006, 0.014), 1.0)      # マズルの やわらかい ふち（6mm）は のこす・14mm まで なめらかに
                dMz = dist_to(q, muz & (k['s'] < 0.3) & (k['v'] >= 0.7), 0.008)
                wM = np.where(muz, ramp(dMz, 0.003, 0.008), 1.0)       # マズルの 下の うすい 黄色の 白（あざやかさ 0.3 より 下）から 3〜8mm も なめらかに
                st = inR & (k['stain'] | (k['pink'] & ~headp)) & ~(k['white'] & headx) & ~(headx & (k['s'] < 0.3))      # 頭・マズルの 白っぽい ベージュ（マズルの ふち）は のこす
                w[st] = (wG * wW * wM * wPh * wK)[st]
                # 小さい こい 点（おでこの 点・すじ）：まわりが 体の 色（マズルの 白の 鼻の あな でない）
                sp_ = inR & small_dk & (dW > 0.004) & ~muz
                w[sp_] = np.maximum(w[sp_], (wG * wPh)[sp_])
                st = st | sp_
                # マズルの 灰色の すじ → マズルの 白
                mg = np.zeros(len(q), bool)
                if Fm is not None:
                    mg = (k['gray'] | (k['stain'] & (k['s'] < 0.3))) & headx & ~k['dark'] & ~(k['red'] | k['pink'])
                    mg &= (dW <= 0.004) & (dK > 0.0025 * px) & (dRh > 0.0025 * px)
                    if mg.any(): new[mg] = Fm(q[mg])
                    mz = k['white'] & headx & ~mg & Rf[t_]
                    if mz.any(): new[mz] = Fm(q[mz]) * (1 - KEEP) + col[mz] * KEEP
                info[nm][f'{key}_muzzle_gray'] = int(mg.sum()); info[nm][f'{key}_speck'] = int(sp_.sum())
            else:
                st = inR & k['stain'] & ~(k['pink'] & headp)
                w[st] = (wG * wPh * wRh * np.where(head, wK, 1.0))[st]
                rd = inR & k['red'] & ~headp
                w[rd] = np.maximum(w[rd], (wG * wB)[rd])
                sp_ = inR & small_dk & ~headp                 # 体の 小さい こい 点（頭は 鼻の あな・目が あるので しない）
                w[sp_] = np.maximum(w[sp_], (wG * wB)[sp_])
                # 体の 小さい 青い すじ（かたの 青い 線：首の かざり・布・紐の 帯 から はなれた 小さい 青の かたまり）
                _, small_b = split_comps(q, k['blue'], 0.0032 * px, SPECK_N[S])
                sb_ = inR & small_b & (seg_dist(q, BAND[nm])[0] > 0.025) & ~headp
                w[sb_] = np.maximum(w[sb_], wG[sb_])
                rd = rd | sp_ | sb_; info[nm][f'{key}_speck'] = int(sp_.sum()); info[nm][f'{key}_blue_speck'] = int(sb_.sum())
                lum = col @ np.array([0.299, 0.587, 0.114]); bl = base @ np.array([0.299, 0.587, 0.114])
                gr = inR & k['gray'] & (lum < bl - 0.12)
                w[gr] = np.maximum(w[gr], (wK * wB * wG * wPh * wRh)[gr])
                # たてがみの だいだいの しみ → たてがみの 色
                hs = inH & (k['h'] >= 15) & (k['h'] <= 50) & (k['s'] >= 0.3) & (k['v'] >= 0.3)      # 金色っぽい しみも（たてがみの 三角の 中）
                if Fh is not None and hs.any():
                    dGb = dist_to(q, k['gold'] & ~inH, 0.006 * px)                                   # 腕の 金の わ（たてがみ で ない 三角の 金）の ふちは のこす
                    wh = ramp(dGb, 0.0015 * px, 0.004 * px)[hs]
                    hv = Fh(q[hs]); new[hs] = new[hs] * (1 - wh[:, None]) + hv * wh[:, None]; info[nm][f'{key}_hair'] = int(hs.sum())
                st = st | rd | gr
            w[keep_ear] = 0.0; st &= ~keep_ear
            core = inR & (k['soft'] if nm == 'white' else k['core']) & (w == 0) & ~(headp & k['pink']) & ~keep_ear
            new[st] = new[st] * (1 - w[st, None]) + base[st] * w[st, None]
            new[core] = base[core] * (1 - KEEP) + col[core] * KEEP
            if viz:
                vv = st & (w > 0.5); new[vv] = [1.0, 0.0, 1.0]
            chg = np.zeros(cov.shape, bool); chg[ys, xs] = np.abs(new - col).max(1) > 1e-4
            img[ys, xs] = new
            g = gutter(img, cov, chg)
            info[nm][f'{key}_stain'] = int((st & (w > 0)).sum()); info[nm][f'{key}_core'] = int(core.sum()); info[nm][f'{key}_gutter'] = g
    info['collar'] = collar(D, maps)
    info['strings'] = strings(D, maps, viz)
    D['m'] = dict(D['m']); D['m']['p290'] = dict(v=1, collar=info['collar'].get('c', 0), **{nm: {k_: v_ for k_, v_ in info[nm].items() if k_ in ('tris', 'hair_tris', 'c_stain', 'c_core', 'c_hair')} for nm in ('brown', 'white')})
    os.makedirs(out, exist_ok=True)
    FB.save(out, 1, D)
    # 形：もとの バイトは そのまま（書き直すと 法線の まるめで 1 ずつ ずれる）・第4.291版：体の 角の 法線を 直した 頂点 だけ 足す・json は もとに p290・p291 を 足す
    import shutil
    I2, srcv, n8 = vn_fix(D)
    m0 = write_bin(src, out, I2, srcv, n8)
    m0['p290'] = D['m']['p290']
    st = info['strings']
    m0['p291'] = dict(v=1, vn=int(len(srcv)), **{nm: dict(speck=info[nm].get('c_speck', 0), cord=st[nm]['c_cord'], band=st[nm]['c_band'], throat=st[nm]['c_throat'],
                                                         nsm=st[nm].get('n_smooth', 0), ref=st[nm]['ref'], side=st[nm]['paint_side'], r=st[nm]['cord_r']) for nm in ('brown', 'white')})
    info['vn_added'] = int(len(srcv))
    json.dump(m0, open(os.path.join(out, 'fg1.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    tp = os.path.join(src, 'fg1_t.webp')
    if os.path.exists(tp): shutil.copyfile(tp, os.path.join(out, 'fg1_t.webp'))
    return info


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    print(json.dumps(run(a[0], a[1], '--viz' in sys.argv), ensure_ascii=False, indent=1))
