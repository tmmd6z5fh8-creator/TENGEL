# 第4.264版：思い出フィギュア ① ロイヤルポニー（fig1・アプリの ①）の 絵の 直し（まさちゃん 2026/12/05 09:34）
#   「四枚目、五枚目の赤丸、尻尾の色を2本とも立髪の色に合わせて！後色むらを無くして！ 五枚目の赤丸、目や眉毛などの線が滲んでるから綺麗に描き直して！
#    六枚目の赤丸、身体に色むらがあるから綺麗に塗り直して！」
#   ① しっぽ 2本：それぞれの たてがみの 色（茶色い 子＝茶色・白い 子＝黒っぽい 灰色）に・大きな まだらを 消して 毛の すじ だけ 残す。しっぽの つけ根の 近くの 青い しみ
#   ② 顔の 線（目・まゆげ）：もとの 暗さ（肌との 差）を ガウスで なめらかな 場に して 0.55 の 線で くっきり 切る（点の 広さの 中で 4×4 の 小さな 点で 数える）・にじみを 肌の 色に
#   ③ 白い 子の 体：白い かたまり（3D で つながる）の 中の しみ（うすい だいだい・ピンク・灰色・細い 青い すじ）を まわりの きれいな 白で 塗り直す
#   ④ 白い 子の 体・茶色い 子の 顔は 頂点の 法線で 光らせる（法線の 絵の 島の つなぎ目が ガタガタの 線に 見えた）＝ npz に N（元の 細かい 形の 頂点の 法線）・金属／あらさ の 赤 0（fig_render.js の uVN：第4.263版の fig3 と 同じ）
#   python3 kisekae/fig/fig1_fix.py <作業フォルダ> [出す フォルダ out264]
#     もと：<作業フォルダ>/out/fig1.*（fig_prep.py の 出力：形・絵）と <作業フォルダ>/src/fig1.glb（頂点の 法線）
#     出す：<作業フォルダ>/<出す フォルダ>/fig1.*（形は 同じ・npz に N・色と 金属／あらさ の 絵）＋ fig1_board.json の 写し
#     → python3 kisekae/fig/collect_assets.py <作業フォルダ> ios/fig_assets --only 1 --sub <出す フォルダ> → python3 kisekae/lite_assets.py
import os, sys, json, time, shutil
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt
from scipy.sparse import coo_matrix as _coo
from scipy.sparse.csgraph import connected_components as _cc
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'r3d', 'glb'))
import fig_paint as FPT
import glb

WORK = os.path.abspath(sys.argv[1]); OUTD = sys.argv[2] if len(sys.argv) > 2 else 'out264'
SRC = os.path.join(WORK, 'out', 'fig1'); DST = os.path.join(WORK, OUTD, 'fig1'); os.makedirs(os.path.dirname(DST), exist_ok=True)
t0 = time.time()
D, col0, nrm, mr = FPT.load(SRC)
col = col0.copy(); S = col.shape[0]
pos, fn, tid, cov = FPT.texmaps(D, S); pos = pos.astype(np.float64); fn = fn.astype(np.float64)
cov1 = FPT.texmaps(D, mr.shape[0])[3]


def islands(D):
    """UV の 島（三角が UV の 辺を 共有）の 番号（三角ごと）"""
    T, UVc = D['T'], D['UVc']; nT = len(T)
    q = np.round(UVc * 65535).astype(np.int64); e = []
    for a, b in ((0, 1), (1, 2), (2, 0)):
        va, vb = T[:, a].astype(np.int64), T[:, b].astype(np.int64)
        ua = q[:, a, 0] * 65536 + q[:, a, 1]; ub = q[:, b, 0] * 65536 + q[:, b, 1]; sw = va > vb
        e.append(np.stack([np.where(sw, vb, va), np.where(sw, va, vb), np.where(sw, ub, ua), np.where(sw, ua, ub), np.arange(nT)], 1))
    e = np.concatenate(e); e = e[np.lexsort((e[:, 3], e[:, 2], e[:, 1], e[:, 0]))]
    same = np.all(e[1:, :4] == e[:-1, :4], 1)
    return _cc(_coo((np.ones(int(same.sum())), (e[:-1, 4][same], e[1:, 4][same])), shape=(nT, nT)), directed=False)[1]


def vertex_normals(glb_path, V2):
    """元の 細かい 形の 頂点の 法線（へらした 頂点は 元の 頂点の まま：fig_prep.py の FIG_VN と 同じ）"""
    prims = glb.load(glb_path).flatten()
    V = np.concatenate([p.pos.astype(np.float64) for p in prims]); N = np.concatenate([p.nrm.astype(np.float64) for p in prims])
    lo, hi = V.min(0), V.max(0); s = 2.15 / (hi[1] - lo[1]); off = np.array([(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2])
    dist, j = cKDTree((V - off) * s).query(np.asarray(V2, np.float64), workers=-1)
    assert float(dist.max()) < 1e-5, ('頂点が 元の 形に ない', float(dist.max()))
    N2 = N[j].astype(np.float32); N2 /= np.maximum(np.linalg.norm(N2, axis=1, keepdims=True), 1e-9)
    return N2


ISL = islands(D)
LW = np.array([0.299, 0.587, 0.114])
lum0 = col0 @ LW
mx0 = col0.max(2); mn0 = col0.min(2); sat0 = (mx0 - mn0) / np.maximum(mx0, 1e-6)
changed = np.zeros((S, S), bool)
log = {}


def inbox(bx):
    x0, x1, y0, y1, z0, z1 = bx
    return cov & (pos[..., 0] >= x0) & (pos[..., 0] <= x1) & (pos[..., 1] >= y0) & (pos[..., 1] <= y1) & (pos[..., 2] >= z0) & (pos[..., 2] <= z1)


def isl_mask(lst):
    t = np.where(cov, tid, 0)
    return cov & np.isin(ISL[t], lst)


# ---------- たてがみの 色（2頭）----------
r0, g0, b0 = col0[..., 0], col0[..., 1], col0[..., 2]
MANE = {
    'b': inbox((-1.2, -0.55, 0.6, 1.25, -0.4, 0.3)) & (r0 >= g0) & (g0 >= b0) & (lum0 > 0.1) & (lum0 < 0.45) & (r0 - g0 < 0.3) & (sat0 > 0.25),
    'w': inbox((0.55, 1.2, 0.6, 1.25, -0.4, 0.3)) & (lum0 < 0.32) & (sat0 < 0.5) & (r0 - b0 < 0.2),
}
MC = {k: np.median(col0[m], 0) for k, m in MANE.items()}
ML = {k: col0[m] @ LW for k, m in MANE.items()}
log['mane_rgb'] = {k: np.round(v * 255).astype(int).tolist() for k, v in MC.items()}

# ---------- ① しっぽ ----------
TAIL = {
    'b': [147, 142, 130, 180, 221, 261, 235, 264, 206, 178, 224, 316, 155],
    'w': [1910, 2015, 2031, 2013, 2017, 1971, 1660, 1919, 1741, 1712, 1661],
}


def tail_fix(k):
    m = isl_mask(TAIL[k])
    if k == 'w': m &= ~((lum0 > 0.55) & (sat0 < 0.22))        # 白い 子：しっぽの 島に まざった 体（白）は そのまま
    ys, xs = np.nonzero(m); P = pos[ys, xs]; L = lum0[ys, xs]
    tr = cKDTree(P); d, i = tr.query(P, k=96)
    # 色の 近い ものだけ まぜる 平らな 明るさ（大きな まだらを 消して 毛の すじ だけ 残す）
    ws = np.exp(-(d / 0.010) ** 2) * np.exp(-((L[i] - L[:, None]) / 0.06) ** 2)
    Lb = (ws * L[i]).sum(1) / ws.sum(1)
    rr = np.clip(L / np.maximum(Lb, 1e-3), 0.7, 1.35)
    # 毛の すじの 強さを たてがみと 同じ くらいに
    mrel = np.std(ML[k]) / np.mean(ML[k]); trel = np.std(rr)
    kk = float(np.clip(mrel / max(trel, 1e-3), 0.5, 1.4))
    rr = 1 + (rr - 1) * kk
    # 大きな 形で すこし 明るさを ゆらす（たてがみの 毛の 明るい 所・暗い 所 くらい）は つけない：色むら なし
    new = np.clip(MC[k][None, :] * rr[:, None], 0, 1)
    col[ys, xs] = new; changed[ys, xs] = True
    log[f'tail_{k}'] = dict(texels=int(m.sum()), k=round(kk, 3), mrel=round(float(mrel), 3), trel=round(float(trel), 3))


# ---------- 青い しみ（茶色い 子の 背中の 横：しっぽの つけ根の 近く）----------
def speck_fix(center, rad, isl, good, label):
    """center から rad の 中・島 isl の 点で good で ない 色を、まわりの good の 色で うめる"""
    m = isl_mask(isl) & (np.linalg.norm(pos - np.array(center), axis=2) < rad)
    ys, xs = np.nonzero(m); C = col0[ys, xs]; gd = good(C)
    # ふちの まざり色も：bad から 2点（0.0045）の 中は うめ直す
    Pb = pos[ys[~gd], xs[~gd]]
    if len(Pb):
        dd, _ = cKDTree(Pb).query(pos[ys, xs], k=1); gd &= dd >= 0.0045
    ring = isl_mask(isl) & (np.linalg.norm(pos - np.array(center), axis=2) < rad + 0.02)
    ry, rx = np.nonzero(ring); RC = col0[ry, rx]; rg = good(RC)
    Pg = pos[ry[rg], rx[rg]]; Cg = RC[rg]
    if len(Pb):
        dd, _ = cKDTree(Pb).query(Pg, k=1); keep = dd >= 0.0045; Pg, Cg = Pg[keep], Cg[keep]
    bd = ~gd
    d, i = cKDTree(Pg).query(pos[ys[bd], xs[bd]], k=24)
    w = np.exp(-(d / 0.006) ** 2) + 1e-6
    col[ys[bd], xs[bd]] = (w[..., None] * Cg[i]).sum(1) / w.sum(1)[:, None]; changed[ys[bd], xs[bd]] = True
    log['speck_' + label] = int(bd.sum())


TAN = lambda C: (C[:, 0] > C[:, 1]) & (C[:, 1] > C[:, 2]) & (C[:, 0] > 0.6) & (C[:, 0] - C[:, 1] > 0.12) & (C[:, 0] - C[:, 1] < 0.45) & ((C @ LW) > 0.42)


tail_fix('b'); tail_fix('w')
if True:
    # 青（b が r より 大きい）と まわりの 赤い にじみ（r−g が 大きく g が 小さい）
    speck_fix((-0.903, 0.565, -0.082), 0.026, [256], TAN, 'blue_b')


HEADS = {'b': np.array([-0.80, 0.93, 0.10]), 'w': np.array([0.82, 0.93, 0.10])}


def comps(P, idx, rad):
    """P[idx] を rad で つないだ かたまりの 番号"""
    tr = cKDTree(P[idx]); pr = tr.query_pairs(rad, output_type='ndarray')
    G = _coo((np.ones(len(pr)), (pr[:, 0], pr[:, 1])), shape=(len(idx), len(idx)))
    return _cc(G, directed=False)[1]


# ---------- 顔の 線の かたまり（暗い 所で、まわりが 肌）----------
def find_strokes(k):
    m = cov & (np.linalg.norm(pos - HEADS[k], axis=2) < 0.24)
    ys, xs = np.nonzero(m); P = pos[ys, xs]; L = lum0[ys, xs]; C = col0[ys, xs]
    dark = L < 0.16; light = L > 0.42
    di = np.nonzero(dark)[0]; lab = comps(P, di, 0.0032)
    trall = cKDTree(P); out = []
    for j in range(lab.max() + 1):
        q = di[lab == j]
        if len(q) < 10: continue
        rs = np.unique(np.concatenate(trall.query_ball_point(P[q], 0.012))); rs = rs[~dark[rs]]
        lf = light[rs].mean() if len(rs) else 0
        if lf < 0.5: continue                     # たてがみ・ひづめ（まわりが 肌で ない）
        out.append((ys[q], xs[q]))
    return out


# ---------- ③ 白い 子の 体 ----------
def body_white():
    box = (0.5, 1.2, 0.145, 1.25, -0.4, 0.45)                     # 台（y < 0.145）は 入れない
    m = inbox(box) & ~((pos[..., 2] < -0.15) & (pos[..., 1] < 0.45))  # うしろの 大理石の 台も 入れない
    ys, xs = np.nonzero(m); P = pos[ys, xs]; C = col0[ys, xs]; L = lum0[ys, xs]; Sa = sat0[ys, xs]
    white = (L > 0.5) & (Sa < 0.30)
    wi = np.nonzero(white)[0]; lab = comps(P, wi, 0.0030)
    tw = cKDTree(P[wi])
    seeds = [(0.80, 0.55, 0.24), (0.85, 0.85, 0.20), (0.68, 0.67, -0.04)]       # おなか・顔・上げた 手
    main = {int(lab[tw.query(s)[1]]) for s in seeds}
    # 足：絵の 点が あらい（点の 間が 0.003 より 広い）→ 0.006 で つないだ 下の 体と 足の かたまり
    labB = comps(P, wi, 0.0060)
    legs = {int(labB[tw.query(s)[1]]) for s in [(0.719, 0.238, 0.011), (0.909, 0.263, 0.203), (0.80, 0.55, 0.24)]}
    # となりの 小さい かたまり（0.008 の 中で 3点 以上 つながる）
    cnt = np.bincount(lab); big = np.nonzero(cnt >= 40)[0]; sel = np.isin(lab, big)
    trb = cKDTree(P[wi][sel]); pr = trb.query_pairs(0.008, output_type='ndarray'); lb = lab[sel]
    a, b = lb[pr[:, 0]], lb[pr[:, 1]]; d = a != b
    links = {}
    for x, y in zip(a[d], b[d]): links[(x, y)] = links.get((x, y), 0) + 1; links[(y, x)] = links.get((y, x), 0) + 1
    seen = set(main); q = list(main)
    while q:
        x = q.pop()
        for (u, v), n in links.items():
            if u == x and v not in seen and n >= 3: seen.add(v); q.append(v)
    bw = np.zeros(len(P), bool); bw[wi[np.isin(lab, list(seen))]] = True; bw[wi[np.isin(labB, list(legs))]] = True
    # まもる 色：ハーネスの 青・金、暗い 所（毛・ひづめ・線）、頭の ピンク（耳・ほお・口）
    r, g, b = C[:, 0], C[:, 1], C[:, 2]
    pink = (r - (g + b) / 2) * (1 - np.clip((g - b - 0.02) / 0.06, 0, 1))      # ピンク（だいだい色は のぞく：g が b より 大きい）
    # 金（そで・メダル・ふち：かげの 暗い 金も）＝ あざやかな だいだい〜黄色（Sa > 0.62）。うすい だいだい・ピンク・灰色の しみは 塗る
    gbig = (Sa > 0.62) & (r > g) & (g > b)
    # 青：ハーネスの 大きな かたまり だけ まもる（白い 手に ついた 細い 青い すじは 塗る）
    blue = (b > r + 0.08) & (b > 0.35)
    bi = np.nonzero(blue)[0]; blab = comps(P, bi, 0.0030); bcnt = np.bincount(blab)
    bbig = np.zeros(len(P), bool); bbig[bi[bcnt[blab] >= 300]] = True
    # 白の 中の 細い 青い すじ（まわりの 青が 少なく 白が 多い）は まもらない
    bq = np.nonzero(bbig)[0]; trq = cKDTree(P)
    nbq = trq.query_ball_point(P[bq], 0.006)
    bf = np.array([blue[n].mean() for n in nbq]); wf = np.array([white[n].mean() for n in nbq])
    bbig[bq[(bf < 0.45) & (wf > 0.35)]] = False
    log['blue_streak'] = int(((bf < 0.45) & (wf > 0.35)).sum())
    # 暗い 所（たてがみの ふちの 灰色・ひづめ・線・鼻の あな）は 0.4 より 暗ければ まもる
    prot = bbig | gbig | (L < 0.40) | \
           ((pink > 0.12) & (P[:, 1] > 0.76)) | ((Sa > 0.5) & (r > 0.5) & (g < 0.45))
    # 体の 中の しみ（白で ない 点で、まわりの 半分 以上が 体）：3回 ひろげる
    acc = bw.copy(); tr = cKDTree(P)
    for it in range(8):
        cand = np.nonzero(~acc & ~prot)[0]
        if not len(cand): break
        nb = tr.query_ball_point(P[cand], 0.012)
        fr = np.array([acc[n].mean() for n in nb])
        add = cand[fr >= 0.30]; acc[add] = True
        log[f'body_add{it}'] = int(len(add))
    # 顔の 線の まわり（線の ステップで 描き直す）は ここでは 塗らない
    zone = np.zeros(len(P), bool)
    for (sy, sx) in STROKES['w']:
        dd, _ = cKDTree(pos[sy, sx]).query(P, k=1, distance_upper_bound=0.011); zone |= np.isfinite(dd)
    tgt = acc & ~zone
    # なめらかな 白：近くの きれいな 白（体の 白い 点で、まわりより 暗く ない もの）の 平均（2回）
    smp = np.nonzero(bw & (L > 0.62) & (Sa < 0.12))[0]; ts = cKDTree(P[smp])          # きれいな 白（うすい ピンク・だいだいは 入れない）
    def wmean(ids_q, ok, sig):
        d, i = ts.query(P[ids_q], k=96, distance_upper_bound=2.5 * sig)
        val = np.isfinite(d); i = np.where(val, i, 0)
        w = np.exp(-(np.where(val, d, 9) / sig) ** 2) * val * ok[i]
        return (w[..., None] * C[smp][i]).sum(1) / np.maximum(w.sum(1), 1e-9)[:, None], w.sum(1)
    ok1 = np.ones(len(smp))
    m1, _ = wmean(smp, ok1, 0.015)
    dev = (L[smp] < (m1 @ LW) - 0.045) | (np.abs(C[smp] - m1).max(1) > 0.06)
    ok2 = (~dev).astype(float)
    allq = np.nonzero(tgt | zone & acc)[0]
    m2, ws = wmean(allq, ok2, 0.015)
    lo = ws < 1e-3
    if lo.any():
        m3, _ = wmean(allq[lo], ok2, 0.04); m2[lo] = m3
    new = m2
    # 頭の ほおの ピンク：ピンクの 強さで もとの 色を のこす（ふちを なめらかに）
    # ほおの ピンクは まわりで ならした ピンクの 強さで（点ごとに ばらつくと まだらに なる）・色も ならした もとの 色
    trp = cKDTree(P); dpk, ipk = trp.query(P[allq], k=48, distance_upper_bound=0.02)
    vpk = np.isfinite(dpk); ipk = np.where(vpk, ipk, 0); wpk = np.exp(-(np.where(vpk, dpk, 9) / 0.008) ** 2) * vpk
    pink_s = (wpk * pink[ipk]).sum(1) / np.maximum(wpk.sum(1), 1e-9)
    Cs_ = (wpk[..., None] * C[ipk]).sum(1) / np.maximum(wpk.sum(1), 1e-9)[:, None]
    pk = np.clip((pink_s - 0.03) / 0.09, 0, 1) * (P[allq, 1] > 0.76)
    new = new + pk[:, None] * (Cs_ - new)
    WSM = {}                                    # 線の ステップ用：線の まわりの 肌（白）の 色
    for j, q in enumerate(allq):
        pass
    sel_t = tgt[allq]
    col[ys[allq[sel_t]], xs[allq[sel_t]]] = new[sel_t]; changed[ys[allq[sel_t]], xs[allq[sel_t]]] = True
    log['body'] = dict(white=int(bw.sum()), comps=len(seen), target=int(tgt.sum()), dev=int(dev.sum()))
    BODY[ys[acc], xs[acc]] = True


# ---------- ② 顔の 線を くっきり ----------
# 絵の 点ごとの 3D の 向き（絵の 右へ 1点・下へ 1点 で 3D で どれだけ 動くか）：点の 広さ（4×4 の 小さな 点で 線に かかる 割合を 数える）
def _axes():
    ex = np.zeros_like(pos); ey = np.zeros_like(pos)
    okx = cov[:, 1:] & cov[:, :-1]; oky = cov[1:, :] & cov[:-1, :]
    dx = pos[:, 1:] - pos[:, :-1]; dy = pos[1:, :] - pos[:-1, :]
    # 同じ 三角の 島の 中 だけ（となりの 島へ とぶ ものは 使わない：長さで 見る）
    lx = np.linalg.norm(dx, axis=2); ly = np.linalg.norm(dy, axis=2)
    okx &= lx < 0.008; oky &= ly < 0.008
    ex[:, 1:][okx] += dx[okx]; ex[:, :-1][okx] += dx[okx]
    ey[1:, :][oky] += dy[oky]; ey[:-1, :][oky] += dy[oky]
    nx = np.zeros(cov.shape); ny = np.zeros(cov.shape)
    nx[:, 1:] += okx; nx[:, :-1] += okx; ny[1:, :] += oky; ny[:-1, :] += oky
    ex /= np.maximum(nx, 1)[..., None]; ey /= np.maximum(ny, 1)[..., None]
    return ex, ey, nx > 0, ny > 0


EX, EY, HX, HY = _axes()


def redraw(k, t=0.55, sigf=1.6, SUB=4):
    """線の かたまり ごとに：もとの 暗さ（肌との 差：0〜1）を ガウスで なめらかな 場に して、その t の 線で くっきり 切る。
    点ごとの 色＝点の 広さの 中で 場が t を こえる 割合（SUB×SUB）× 線の 色 ＋ のこり × 肌の 色"""
    n_done = 0; tex = 0
    for (sy, sx) in STROKES[k]:
        Pc = pos[sy, sx]; tc = cKDTree(Pc)
        cen = Pc.mean(0)
        reg = cov & (np.linalg.norm(pos - cen, axis=2) < np.linalg.norm(Pc - cen, axis=1).max() + 0.03)
        ry, rx = np.nonzero(reg); P = pos[ry, rx]
        dd, _ = tc.query(P, k=1)
        A = dd < 0.011                              # 描き直す 所（線と にじみ）
        ring = (dd >= 0.013) & (dd < 0.028)         # 肌の 色を とる 所
        Lr = lum0[ry, rx]; Cr = col0[ry, rx]
        skin = ring & (Lr > 0.4)
        Cs = col[ry[skin], rx[skin]]; Ps = P[skin]; Ls0 = Lr[skin]
        if len(Ps) < 20: continue
        tsk = cKDTree(Ps)
        # 場を 作る 点：A と その まわり（肌：暗さ 0）
        F = dd < 0.016
        PF = P[F]
        d2, i2 = tsk.query(PF, k=min(32, len(Ps)))
        w2 = np.exp(-(d2 / 0.008) ** 2) + 1e-9
        CskF = (w2[..., None] * Cs[i2]).sum(1) / w2.sum(1)[:, None]
        LskF = (w2 * Ls0[i2]).sum(1) / w2.sum(1)
        ink_m = A & (Lr < 0.12)
        ink = np.median(Cr[ink_m], 0) if ink_m.sum() > 5 else np.array([0.08, 0.06, 0.06])
        Lk = float(ink @ LW)
        dkF = np.clip((LskF - Lr[F]) / np.maximum(LskF - Lk, 0.05), 0, 1)
        tf = cKDTree(PF)
        sp = np.median(tf.query(PF, k=2)[0][:, 1])
        # A の 点ごとに SUB×SUB の 小さな 点
        ay, ax = ry[A], rx[A]
        e1 = np.where(HX[ay, ax][:, None], EX[ay, ax], 0); e2 = np.where(HY[ay, ax][:, None], EY[ay, ax], 0)
        # 向きが 分からない 点は まわりの 点の きょりで 丸い 広さ
        miss = (np.linalg.norm(e1, axis=1) < 1e-9) | (np.linalg.norm(e2, axis=1) < 1e-9)
        nrm_ = fn[ay, ax]; nrm_ = nrm_ / np.maximum(np.linalg.norm(nrm_, axis=1, keepdims=True), 1e-9)
        u0 = np.cross(nrm_, [0.0, 1.0, 0.0]); u0 /= np.maximum(np.linalg.norm(u0, axis=1, keepdims=True), 1e-9); v0 = np.cross(nrm_, u0)
        e1[miss] = u0[miss] * sp; e2[miss] = v0[miss] * sp
        g = (np.arange(SUB) + 0.5) / SUB - 0.5
        ga, gb = np.meshgrid(g, g); ga = ga.ravel(); gb = gb.ravel()
        Q = P[A][:, None, :] + ga[None, :, None] * e1[:, None, :] + gb[None, :, None] * e2[:, None, :]
        Qf = Q.reshape(-1, 3)
        dq, iq = tf.query(Qf, k=40, distance_upper_bound=3 * sigf * sp)
        vq = np.isfinite(dq); iq = np.where(vq, iq, 0)
        wq = np.exp(-0.5 * (np.where(vq, dq, 9) / (sigf * sp)) ** 2) * vq
        fq = (wq * dkF[iq]).sum(1) / np.maximum(wq.sum(1), 1e-9)
        alpha = (fq.reshape(-1, SUB * SUB) > t).mean(1)
        # 肌の 色（A の 点）
        Ask = CskF[np.searchsorted(np.nonzero(F)[0], np.nonzero(A)[0])]
        new = alpha[:, None] * ink[None, :] + (1 - alpha[:, None]) * Ask
        col[ay, ax] = new; changed[ay, ax] = True; AZ[k][ay, ax] = True
        n_done += 1; tex += int(A.sum())
    log[f'face_{k}'] = dict(strokes=n_done, texels=tex)


AZ = {k: np.zeros((S, S), bool) for k in HEADS}          # 顔の 線を 描き直した 所
BODY = np.zeros((S, S), bool)                 # 白い 子の 体（線の まわりも ふくむ）：頂点の 法線で 光らせる 所
STROKES = {k: find_strokes(k) for k in HEADS}
log['strokes_found'] = {k: [int(len(s[0])) for s in v] for k, v in STROKES.items()}
body_white()
for k in HEADS: redraw(k)


# ---------- 島の 外（すき間）へ 3点 のばす（ふちの 色の まざり：前の 色が にじまない）----------
def extend(img, chg, cov, px=3):
    d, (iy, ix) = distance_transform_edt(~cov, return_indices=True)
    m = (~cov) & (d <= px) & chg[iy, ix]
    img[m] = img[iy[m], ix[m]]
    return int(m.sum())


log['ext'] = extend(col, changed, cov)


# ---------- 白い 子の 体（と 顔の 線の まわり）は 頂点の 法線で 光らせる（法線の 絵の 島の つなぎ目が ガタガタの 線に 見える）----------
#   fig_render.js の uVN：金属／あらさ の 絵の 赤 が 0 の 所は 頂点の 法線（第4.263版の fig3 と 同じ しくみ）。頂点の 法線は 元の 細かい 形の もの（vertex_normals）
def vn_fix(mask2048, wface):
    """mask2048：頂点の 法線 100%（白い 子の 体・顔の 線）／wface：茶色い 子の 顔の 重み（0〜1・2048）"""
    D['N'] = vertex_normals(os.path.join(WORK, 'src', 'fig1.glb'), D['V'])
    S1 = mr.shape[0]; f = S // S1
    B1 = FPT.down(mask2048, S1) & cov1
    w1 = wface.reshape(S1, f, S1, f).max(axis=(1, 3)) * cov1
    w = np.maximum(B1.astype(float), w1)
    mr[..., 0] = mr[..., 0] * (1 - w)
    chg1 = w > 0; e = extend(mr, chg1, cov1)
    log['vn'] = dict(texels=int(chg1.sum()), body=int(B1.sum()), face_b=int((w1 > 0).sum()), ext=e)


def face_weight(k):
    """茶色い 子の 顔：頭の 中の 肌（だいだい・白・ほおの ピンク）と 線 → 1、頭の まわり 0.17〜0.21 で 0 へ"""
    c = HEADS[k]; d = np.linalg.norm(pos - c, axis=2)
    r_, g_, b_ = col0[..., 0], col0[..., 1], col0[..., 2]
    skin = (lum0 > 0.4) & ~((sat0 > 0.55) & (r_ > 0.5) & (g_ < 0.4)) & ~((sat0 > 0.62) & (g_ > 0.55 * r_) & (b_ < 0.35 * r_) & (r_ > 0.6))
    wgt = np.clip((0.21 - d) / 0.04, 0, 1) * (cov & skin)
    return np.maximum(wgt, AZ[k].astype(float))


vn_fix(BODY | AZ['w'], face_weight('b'))
log['changed'] = int(changed.sum())
FPT.save(DST, D, col, nrm, mr)
shutil.copy(SRC + '_board.json', DST + '_board.json')
log['sec'] = round(time.time() - t0, 1)
print(json.dumps(log, ensure_ascii=False))
