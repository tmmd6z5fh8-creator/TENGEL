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


def gutter(img, cov, chg):
    """すき間（どの 三角にも ない 点）は いちばん 近い 三角の 点の 色：その 点が かわって いれば 写す"""
    _, (ny, nx) = nd.distance_transform_edt(~cov, return_indices=True)
    near_chg = chg[ny, nx] & ~cov
    d = nd.distance_transform_edt(~cov)
    m = near_chg & (d <= 4)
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


JCT = ((-0.612, 0.600, 0.020), 0.05)      # 茶色い 子の 左の かた：首の かざりの 赤い 帯と うしろの 青い 布が ふれる 所（まん中・半径）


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


def run(src, out, viz=False):
    D = FB.load(src, 1)
    tc = tri_col(D); adj = tri_adj(D)
    C = D['P'][D['I']].mean(1)
    maps = {S: texmap(D, S) for S in (2048, 1024)}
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
            mz = k['white'] & (dh < HR[nm]) & Rf[t_]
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
            px = 1.0 if S == 2048 else 2.0          # 小さい 絵は 点が 2倍 大きい
            dG = dist_to(q, k['gold'], 0.006 * px); dPh = dist_to(q, k['pink'] & head, 0.008); dRh = dist_to(q, k['red'] & head, 0.006 * px)
            dK = dist_to(q, k['dark'], 0.006 * px); dB = dist_to(q, k['blue'], 0.006 * px)
            wG = ramp(dG, 0.0015 * px, 0.004 * px); wK = ramp(dK, 0.0015 * px, 0.004 * px); wB = ramp(dB, 0.0015 * px, 0.004 * px)
            wPh = ramp(dPh, 0.002, 0.007); wRh = ramp(dRh, 0.0015 * px, 0.004 * px)
            base = F(q)
            new = col.copy(); w = np.zeros(len(q))
            if nm == 'brown':
                dW = dist_to(q, k['white'] & head, 0.014)
                wW = np.where(head, ramp(dW, 0.006, 0.014), 1.0)      # マズルの やわらかい ふち（6mm）は のこす・14mm まで なめらかに
                st = inR & (k['stain'] | (k['pink'] & ~head)) & ~(k['white'] & head) & ~(head & (k['s'] < 0.3))      # 頭の 白っぽい ベージュ（マズルの ふち）は のこす
                w[st] = (wG * wW * wPh * wK)[st]
                # マズルの 灰色の すじ → マズルの 白
                mg = np.zeros(len(q), bool)
                if Fm is not None:
                    mg = (k['gray'] | (k['stain'] & (k['s'] < 0.3))) & head & ~k['dark'] & ~(k['red'] | k['pink'])
                    mg &= (dW <= 0.004) & (dK > 0.0025 * px) & (dRh > 0.0025 * px)
                    if mg.any(): new[mg] = Fm(q[mg])
                    mz = k['white'] & head & ~mg & Rf[t_]
                    if mz.any(): new[mz] = Fm(q[mz]) * (1 - KEEP) + col[mz] * KEEP
                info[nm][f'{key}_muzzle_gray'] = int(mg.sum())
            else:
                st = inR & k['stain'] & ~(k['pink'] & head)
                w[st] = (wG * wPh * wRh * np.where(head, wK, 1.0))[st]
                rd = inR & k['red'] & ~head
                w[rd] = np.maximum(w[rd], (wG * wB)[rd])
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
            core = inR & (k['soft'] if nm == 'white' else k['core']) & (w == 0) & ~(head & k['pink'])
            new[st] = new[st] * (1 - w[st, None]) + base[st] * w[st, None]
            new[core] = base[core] * (1 - KEEP) + col[core] * KEEP
            if viz:
                vv = st & (w > 0.5); new[vv] = [1.0, 0.0, 1.0]
            chg = np.zeros(cov.shape, bool); chg[ys, xs] = np.abs(new - col).max(1) > 1e-4
            img[ys, xs] = new
            g = gutter(img, cov, chg)
            info[nm][f'{key}_stain'] = int((st & (w > 0)).sum()); info[nm][f'{key}_core'] = int(core.sum()); info[nm][f'{key}_gutter'] = g
    info['collar'] = collar(D, maps)
    D['m'] = dict(D['m']); D['m']['p290'] = dict(v=1, collar=info['collar'].get('c', 0), **{nm: {k_: v_ for k_, v_ in info[nm].items() if k_ in ('tris', 'hair_tris', 'c_stain', 'c_core', 'c_hair')} for nm in ('brown', 'white')})
    os.makedirs(out, exist_ok=True)
    FB.save(out, 1, D)
    # 形は かえて いない：形の ファイルは もとの まま（書き直すと 法線の まるめで 1 ずつ ずれる）・json は もとに p290 を 足す だけ
    import shutil
    shutil.copyfile(os.path.join(src, 'fg1.bin'), os.path.join(out, 'fg1.bin'))
    m0 = json.load(open(os.path.join(src, 'fg1.json'))); m0['p290'] = D['m']['p290']
    json.dump(m0, open(os.path.join(out, 'fg1.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    tp = os.path.join(src, 'fg1_t.webp')
    if os.path.exists(tp): shutil.copyfile(tp, os.path.join(out, 'fg1_t.webp'))
    return info


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    print(json.dumps(run(a[0], a[1], '--viz' in sys.argv), ensure_ascii=False, indent=1))
