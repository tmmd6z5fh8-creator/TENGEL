# 思い出フィギュアの ボードの わく（縁）を、もとの 細かい 形の 断面の まま 作り直す（第4.275版）
#   まさちゃん 2026/12/07 19:52：「このフレームは、花束フィギュアみたいに綺麗にしてほしかったんだよね！
#     形が丸くなりすぎて、元々のりんかくが無くなってる！元々のりんかくのまま、表面のガダガタをなくしてフラットにしてほしいの！」
#   python3 kisekae/fig/fig_frame.py <作業フォルダ> <もと out274> <出す out275> <n>
#     もと：<作業フォルダ>/<もと>/figN.*（第4.274版の 出来上がり：うらの ビス 入り）→ 出す：<作業フォルダ>/<出す>/figN.*
#     使う もの：<作業フォルダ>/src/figN.glb（もとの 細かい 形：リポジトリには 入れない）・<作業フォルダ>/out/figN_board.json
#     作る もの：<出す>/figN_frame.json（数）・<出す>/figN_frameprof.json（辺ごとの 断面：作業フォルダ だけ）
#   ・第4.274版（fig_rim.py）は へらした 形の まま 頂点の 法線を ならした ので、断面の 段・ふちが 丸く なった（りんかくが 消えた）
#   ・第4.265版の ② フローラルゴールド（fig3_fix.py --shell）と 同じ 考え：もとの わくの 皮を 消して、新しい わく（断面 × 角の 丸い 四角）を 入れる。
#     ちがいは 断面を 手で 決めず、もとの 細かい 形（GLB）を わくに 直角に 切った 線から とる こと：
#     ① 内の かべ（板の まわりの いちばん 内の かべ）に 合う 道（辺ごとの 位置・角ごとの 丸み）
#     ② 辺ごとに 32本 切って、ほかと いちばん 似た 断面（medoid）を 選び、点ごとに ほかの 断面の いちばん 近い 点と 平均（でこぼこ・波が 消える）
#     ③ かざり（王冠・葉）に かくれた 所は となりの 辺の 断面を つなぐ（RECIPE）・板の 下へ すそ（板との すき間を 作らない）
#     ④ 角は となりの 2つの 辺の 断面を まぜる（同じ 列の 数：かけら〈錨の 間〉ごとに 長さの 割合で そろえる）
#     ⑤ 頂点の 法線は なめらかに した 断面の 向き（平らな 面は 平らに 光る）・折れ目（30度）は 頂点を 分ける
#   ・もとの わくの 皮（第4.274版の わくの 三角〈金属／あらさ の 赤 0〉・面の 向きが そろう 三角・板との つなぎ目）は 消す。
#     のこる 三角で 新しい 面の すぐ 外（1.5mm）に ある 頂点は 2mm 内へ（板・かざりは 動かさない）
#   ・色：③④ は 第4.274版の 金 ひとつ・⑤ は もとの 上の 面の x ごとの 色（紫 → 金）と あらさ・金属
import json, os, shutil, sys
import numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'r3d', 'glb'))
import fig_paint as FPa

# figN ごと：UIN・RP（第4.274版の 板の まわりの 四角：道の はじめの 形）・VM（内の かべを はかる 高さ）・LOUT（内の かべから 外へ たどる 長さ）
PAR = {4: dict(UIN=0.0133, RP=0.11, VM=0.13, LOUT=0.75), 5: dict(UIN=0.008, RP=0.12, VM=0.15, LOUT=0.75), 8: dict(UIN=0.012, RP=0.155, VM=0.05, LOUT=0.45)}
COL = {4: ((0.7412, 0.4902, 0.0627), (0.0, 0.3216, 0.9137)), 5: ((0.7333, 0.5373, 0.0941), (0.0, 0.349, 0.8706))}   # 第4.274版の わくの 色・金属／あらさ
APRON = (0.012, -0.0008)        # 板の 下の すそ（内へ 1.2cm・板の 0.8mm 下）
B = 48                          # 色の 場所（2048 の 絵の 48×48）


# ───── もとの 細かい 形 ─────
def load_hi(work, n, bd):
    """src/figN.glb（fig_prep.py と 同じ 置き方：高さ 2.15・地面 y=0・x／z まん中）の ボードの まわり：V・F・頂点の 色 C・あらさと 金属 M"""
    import glb
    m = glb.load(os.path.join(work, 'src', f'fig{n}.glb')); prims = m.flatten()
    V, F, C, M, base = [], [], [], [], 0
    for p in prims:
        uv = np.clip(np.asarray(p.uv if p.uv is not None else np.zeros((len(p.pos), 2)), np.float64), 0, 1)
        def tex(img, ch):
            hh, ww = img.shape[:2]; x = np.asarray(img[np.clip((uv[:, 1] * hh).astype(int), 0, hh - 1), np.clip((uv[:, 0] * ww).astype(int), 0, ww - 1)][..., ch], np.float64)
            return x / 255.0 if x.max() > 1.5 else x
        c = tex(p.mat.base_tex.tex.img, slice(0, 3)) if p.mat.base_tex is not None else np.tile(p.mat.base_color[:3], (len(p.pos), 1))
        if p.mat.mr_tex is not None:
            x = tex(p.mat.mr_tex.tex.img, slice(0, 3)); mm = np.stack([x[:, 1] * p.mat.roughness, x[:, 2] * p.mat.metallic], 1)
        else: mm = np.tile([float(p.mat.roughness), float(p.mat.metallic)], (len(p.pos), 1))
        V.append(np.asarray(p.pos, np.float64)); C.append(c); M.append(mm)
        F.append(np.asarray(p.idx, np.int64).reshape(-1, 3) + base); base += len(p.pos)
    V = np.concatenate(V); F = np.concatenate(F); C = np.concatenate(C); M = np.concatenate(M)
    lo, hi = V.min(0), V.max(0); s = 2.15 / (hi[1] - lo[1]); off = np.array([(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]); V = (V - off) * s
    cx, cy, cz = bd['c']; hw, hh = bd['w'] / 2, bd['h'] / 2
    inb = (np.abs(V[:, 0] - cx) < hw + 0.35) & (np.abs(V[:, 1] - cy) < hh + 0.35) & (V[:, 2] > cz - 0.4)
    F = F[inb[F].any(1)]; u, inv = np.unique(F.ravel(), return_inverse=True)
    return V[u], inv.reshape(-1, 3), C[u], M[u]


# ───── 道（角ごとに 丸みの ちがう 角の 丸い 四角）─────
class Path2:
    """辺：0 上（右→左）・2 左（上→下）・4 下（左→右）・6 右（下→上）／角：1 左上・3 左下・5 右下・7 右上。外向き（nx, ny）"""
    def __init__(self, x0, x1, y0, y1, r):
        self.x0, self.x1, self.y0, self.y1, self.r = x0, x1, y0, y1, r
        self.cc = {1: (x0 + r[1], y1 - r[1]), 3: (x0 + r[3], y0 + r[3]), 5: (x1 - r[5], y0 + r[5]), 7: (x1 - r[7], y1 - r[7])}
        self.a0 = {1: np.pi / 2, 3: np.pi, 5: 1.5 * np.pi, 7: 0.0}
        self.L = [(x1 - r[7]) - (x0 + r[1]), np.pi / 2 * r[1], (y1 - r[1]) - (y0 + r[3]), np.pi / 2 * r[3],
                  (x1 - r[5]) - (x0 + r[3]), np.pi / 2 * r[5], (y1 - r[7]) - (y0 + r[5]), np.pi / 2 * r[7]]
        self.cum = np.concatenate([[0], np.cumsum(self.L)]); self.tot = self.cum[-1]

    def at(self, s):
        s = np.mod(np.atleast_1d(np.asarray(s, np.float64)), self.tot); i = np.clip(np.searchsorted(self.cum, s, side='right') - 1, 0, 7); x = s - self.cum[i]
        px = np.zeros_like(s); py = np.zeros_like(s); nx = np.zeros_like(s); ny = np.zeros_like(s); r = self.r
        for k in range(8):
            m = i == k
            if not m.any(): continue
            if k == 0: px[m] = self.x1 - r[7] - x[m]; py[m] = self.y1; nx[m] = 0; ny[m] = 1
            elif k == 2: px[m] = self.x0; py[m] = self.y1 - r[1] - x[m]; nx[m] = -1; ny[m] = 0
            elif k == 4: px[m] = self.x0 + r[3] + x[m]; py[m] = self.y0; nx[m] = 0; ny[m] = -1
            elif k == 6: px[m] = self.x1; py[m] = self.y0 + r[5] + x[m]; nx[m] = 1; ny[m] = 0
            else:
                a = self.a0[k] + x[m] / r[k]; c = self.cc[k]; px[m] = c[0] + r[k] * np.cos(a); py[m] = c[1] + r[k] * np.sin(a); nx[m] = np.cos(a); ny[m] = np.sin(a)
        return px, py, nx, ny, i

    def locate(self, P):
        """点（xy）→ いちばん 近い 道の 点の s と 外向きの きょり u"""
        x, y = P[:, 0], P[:, 1]; best_d = np.full(len(x), np.inf); best_s = np.zeros(len(x)); best_u = np.zeros(len(x)); r = self.r
        for k in range(8):
            if k % 2 == 0:
                if k == 0: p0 = (self.x1 - r[7], self.y1); dv = (-1.0, 0.0); nn = (0.0, 1.0)
                elif k == 2: p0 = (self.x0, self.y1 - r[1]); dv = (0.0, -1.0); nn = (-1.0, 0.0)
                elif k == 4: p0 = (self.x0 + r[3], self.y0); dv = (1.0, 0.0); nn = (0.0, -1.0)
                else: p0 = (self.x1, self.y0 + r[5]); dv = (0.0, 1.0); nn = (1.0, 0.0)
                t = np.clip((x - p0[0]) * dv[0] + (y - p0[1]) * dv[1], 0, self.L[k])
                qx, qy = p0[0] + t * dv[0], p0[1] + t * dv[1]; d = np.hypot(x - qx, y - qy)
                u = (x - qx) * nn[0] + (y - qy) * nn[1]; s = self.cum[k] + t
            else:
                c = self.cc[k]; a = np.mod(np.arctan2(y - c[1], x - c[0]) - self.a0[k], 2 * np.pi); a = np.where(a > 1.25 * np.pi, a - 2 * np.pi, a); a = np.clip(a, 0, np.pi / 2)
                qx = c[0] + r[k] * np.cos(self.a0[k] + a); qy = c[1] + r[k] * np.sin(self.a0[k] + a); d = np.hypot(x - qx, y - qy)
                u = np.hypot(x - c[0], y - c[1]) - r[k]; s = self.cum[k] + a * r[k]
            m = d < best_d; best_d[m] = d[m]; best_s[m] = s[m]; best_u[m] = u[m]
        return best_s, best_u


def slice_plane(V, F, Pf, px, py, nx, ny, reach=0.35):
    """道の 点で 道に 直角な 面で 切る → 線（u0, v0, u1, v1：u は 外向き・v は z）"""
    t = np.array([-ny, nx]); dd = (V[:, 0] - px) * t[0] + (V[:, 1] - py) * t[1]
    df = dd[F]; cr = (df.max(1) > 0) & (df.min(1) < 0)
    cr &= np.abs((Pf[:, :, 0].mean(1) - px) * nx + (Pf[:, :, 1].mean(1) - py) * ny) < reach
    idx = np.nonzero(cr)[0]
    if len(idx) == 0: return np.zeros((0, 4))
    q = Pf[idx]; dq = df[idx]; ok = np.zeros(len(idx), int); P1 = np.zeros((len(idx), 3)); P2 = np.zeros((len(idx), 3))
    for a_, b_ in ((0, 1), (1, 2), (2, 0)):
        m = (dq[:, a_] > 0) != (dq[:, b_] > 0)
        w = np.where(m, dq[:, a_] / np.where(m, dq[:, a_] - dq[:, b_], 1), 0); p = q[:, a_] + w[:, None] * (q[:, b_] - q[:, a_])
        first = m & (ok == 0); second = m & (ok == 1); P1[first] = p[first]; P2[second] = p[second]; ok += m
    g = ok == 2; P1, P2 = P1[g], P2[g]
    u1 = (P1[:, 0] - px) * nx + (P1[:, 1] - py) * ny; u2 = (P2[:, 0] - px) * nx + (P2[:, 1] - py) * ny
    return np.stack([u1, P1[:, 2], u2, P2[:, 2]], 1)


def wall_u(sg, vm):
    """断面の 線で、高さ vm で u が 0 に いちばん 近い 所（内の かべ）"""
    m = (sg[:, 1] - vm) * (sg[:, 3] - vm) < 0
    w = (vm - sg[m, 1]) / (sg[m, 3] - sg[m, 1]); uu = sg[m, 0] + w * (sg[m, 2] - sg[m, 0]); uu = uu[(uu > -0.05) & (uu < 0.06)]
    return uu[np.argmin(np.abs(uu))] if len(uu) else np.nan


def fit_path(V, F, Pf, bd, p, cz):
    """内の かべに 合う 道：辺ごとの 位置（高さ VM で はかった 内の かべの ずれの まん中）と 角ごとの 丸み（45度と ±25度で ずれが いちばん 小さい）"""
    x0, x1 = bd['c'][0] - bd['w'] / 2 - p['UIN'], bd['c'][0] + bd['w'] / 2 + p['UIN']; y0, y1 = bd['c'][1] - bd['h'] / 2 - p['UIN'], bd['c'][1] + bd['h'] / 2 + p['UIN']
    P0 = Path2(x0, x1, y0, y1, {k: p['RP'] for k in (1, 3, 5, 7)}); Vz = V.copy(); Vz[:, 2] -= cz; Pz = Vz[F]
    off = {}
    for sd in (0, 2, 4, 6):
        us = []
        for f in np.linspace(0.1, 0.9, 30):
            px, py, nx, ny, _ = P0.at(P0.cum[sd] + f * P0.L[sd]); us.append(wall_u(slice_plane(Vz, F, Pz, px[0], py[0], nx[0], ny[0]), p['VM']))
        off[sd] = float(np.nanmedian(us))
    x0, x1, y0, y1 = x0 - off[2], x1 + off[6], y0 - off[4], y1 + off[0]
    rad = {}
    for k, (cxs, cys, a) in {1: (x0, y1, 135), 3: (x0, y0, 225), 5: (x1, y0, 315), 7: (x1, y1, 45)}.items():
        best = None
        for r in np.arange(0.06, 0.26, 0.01):
            cxx = cxs + (r if cxs == x0 else -r); cyy = cys + (r if cys == y0 else -r); us = []
            for aa in (a - 25, a, a + 25):
                th = np.radians(aa); us.append(wall_u(slice_plane(Vz, F, Pz, cxx + r * np.cos(th), cyy + r * np.sin(th), np.cos(th), np.sin(th)), p['VM']))
            e = np.nanmax(np.abs(us))
            if best is None or e < best[0]: best = (e, round(float(r), 3))
        rad[k] = best[1]
    return Path2(x0, x1, y0, y1, rad), off


# ───── 断面の 線 ─────
def chain(sg, anchor_v, tol=1e-6):
    """線を つないで、高さ anchor_v で 内の かべ（u が 0 に 近い）を 通る 1本の 線（板 → 内の かべ → 上 → 外）"""
    if len(sg) == 0: return None
    A = np.round(sg[:, 0:2] / tol).astype(np.int64); Bq = np.round(sg[:, 2:4] / tol).astype(np.int64); key = {}; pts = []
    def kid(k):
        t = (int(k[0]), int(k[1]))
        if t not in key: key[t] = len(key); pts.append(k * tol)
        return key[t]
    ia = np.array([kid(a) for a in A]); ib = np.array([kid(b) for b in Bq]); P = np.array(pts, np.float64)
    adj = [[] for _ in range(len(P))]
    for e, (a, b) in enumerate(zip(ia, ib)):
        if a != b: adj[a].append((b, e)); adj[b].append((a, e))
    cr = np.nonzero((sg[:, 1] - anchor_v) * (sg[:, 3] - anchor_v) < 0)[0]
    if len(cr) == 0: return None
    w = (anchor_v - sg[cr, 1]) / (sg[cr, 3] - sg[cr, 1]); uu = sg[cr, 0] + w * (sg[cr, 2] - sg[cr, 0]); k0 = np.argmin(np.abs(uu))
    if abs(uu[k0]) > 0.05: return None
    e0 = cr[k0]
    def walk(start, pe):
        out = [start]; cur = start; seen = {pe}
        for _ in range(200000):
            nxt = [(b, e) for b, e in adj[cur] if e not in seen]
            if not nxt: break
            b, e = nxt[0]; seen.add(e); out.append(b); cur = b
            if b == start: break
        return out
    a0, b0 = ia[e0], ib[e0]; lo, hi = (a0, b0) if P[b0, 1] > P[a0, 1] else (b0, a0)
    return P[list(reversed(walk(lo, e0))) + walk(hi, e0)]


def arclen(C): return np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]


def side_curves(n, sd, P, V, F, Pf, NSL=32, frac=0.1):
    """辺 sd の まん中 8割で NSL 本 切った 断面：板（v が 0.0005 より 下）から 内の かべの 高さ VM の 所を 通って 外へ LOUT まで（0.5mm ごと）"""
    VM = PAR[n]['VM']; out = []
    for s in np.linspace(P.cum[sd] + frac * P.L[sd], P.cum[sd + 1] - frac * P.L[sd], NSL):
        px, py, nx, ny, _ = P.at(s); C = chain(slice_plane(V, F, Pf, px[0], py[0], nx[0], ny[0]), VM)
        if C is None: continue
        L = arclen(C); m = np.nonzero((C[:-1, 1] - VM) * (C[1:, 1] - VM) <= 0)[0]
        if len(m) == 0: continue
        j = m[np.argmin(np.abs(C[m, 0]))]; w = (VM - C[j, 1]) / (C[j + 1, 1] - C[j, 1] + 1e-15); la = L[j] + w * (L[j + 1] - L[j])
        k = j
        while k > 0 and C[k, 1] > 0.0005: k -= 1
        t = np.arange(L[k], min(L[-1], la + PAR[n]['LOUT']), 0.0005)
        out.append(np.stack([np.interp(t, L, C[:, 0]), np.interp(t, L, C[:, 1])], 1))
    return out


def mean_curve(cs, R=0.006):
    """ほかと いちばん 似た 断面（medoid）の 点ごとに、ほかの 断面の いちばん 近い 点（R より 近い もの）と 平均"""
    trees = [cKDTree(c) for c in cs]; M_ = len(cs); D = np.zeros((M_, M_))
    for i in range(M_):
        for j in range(M_):
            if i != j: D[i, j] = np.median(trees[j].query(cs[i])[0])
    sc = np.median(D + D.T, 1); i = int(np.argmin(sc)); Q = cs[i]; acc = Q.copy(); cnt = np.ones(len(Q))
    for j, c in enumerate(cs):
        if j == i: continue
        d, k = trees[j].query(Q); ok = d < R; acc[ok] += c[k[ok]]; cnt[ok] += 1
    return acc / cnt[:, None], float(sc[i])


def smooth(Q, sig=0.0004, step=0.0005):
    L = arclen(Q); t = np.arange(0, L[-1], step); R = np.stack([np.interp(t, L, Q[:, 0]), np.interp(t, L, Q[:, 1])], 1)
    return np.stack([gaussian_filter1d(R[:, 0], sig / step, mode='nearest'), gaussian_filter1d(R[:, 1], sig / step, mode='nearest')], 1)


def tang(Q):
    d = np.gradient(Q, axis=0); return np.degrees(np.arctan2(d[:, 1], d[:, 0]))


def cross(Q, ang, start, up=False, vmin=None):
    """start より 後で 接線の 角度が ang を よこぎる 所（up：下から 上へ）"""
    a = tang(Q)
    for i in range(max(start, 1), len(Q)):
        if vmin is not None and Q[i, 1] < vmin: continue
        if (not up and a[i - 1] > ang >= a[i]) or (up and a[i - 1] < ang <= a[i]): return i
    return None


def first_where(n_, cond, start=0):
    for i in range(start, n_):
        if cond(i): return i
    return None


def rs(t, m):
    L = arclen(t); l = np.linspace(0, L[-1], m); return np.stack([np.interp(l, L, t[:, 0]), np.interp(l, L, t[:, 1])], 1)


def recipe(n, Q):
    """辺ごとの 断面（P）と 錨（a：かけらの 区切り）。Q：{辺: なめらかに した 平均の 断面}"""
    prof = {}
    if n == 4:
        # ③：辺 2・6 は 全部（上の 面 → 段 → 波の ふち → 坂 → 外の かべ を v 0 まで）・上（0）は 上の 面の 外の 角（A2）から 先を 2・6 の 平均で（王冠の 下）
        #     下（4）は 段の 終わり（u 0.065 より 外で v が 0.205 より 下）まで（その 先は 葉の かざり）
        A1 = {k: cross(Q[k], 45, 5, vmin=PAR[n]['VM']) for k in Q}; A2 = {k: cross(Q[k], -45, A1[k] + 2) for k in Q}
        def after(k):
            q = Q[k][A2[k]:]; e = np.nonzero((q[:, 1] <= 0.0) & (q[:, 0] > 0.08))[0]
            return (q[:e[0] + 1] if len(e) else q) - Q[k][A2[k]]
        t2, t6 = after(2), after(6); m = min(len(t2), len(t6)); T = 0.5 * (t2[:m] + t6[:m])
        for k in Q:
            head = Q[k][:A2[k] + 1]
            if k == 4:
                q = Q[k]; e = first_where(len(q), lambda i: q[i, 0] > 0.065 and q[i, 1] < 0.205, A2[k] + 1); tail = q[A2[k] + 1:e + 1]
            else: tail = T[1:] + Q[k][A2[k]]
            prof[k] = (np.vstack([head, tail]), [0, A1[k], A2[k], len(head) + len(tail) - 1])
    elif n == 5:
        # ④：辺 2・6 は 自分の 断面（小さな 段 → 玉ぶち → 平らな 帯 を u 0.104 まで → 下へ v 0.24 まで：外は カーテン・葉）
        #     上（0）は 段（A2）から 先を 辺 2 の 形で（王冠の 下）・下（4）は 上の 面 → 外の 太い 玉ぶち（階段の 前）→ 台へ 下りる 所まで（その 先は 下へ 1.2cm）
        A1 = {}; A2 = {}
        for k in Q:
            A1[k] = cross(Q[k], 45, 5, vmin=0.2); A2[k] = cross(Q[k], 10, A1[k] + 1) if k == 4 else cross(Q[k], 45, A1[k] + 2, up=True)
        def tmpl(k):
            q = Q[k]; e = first_where(len(q), lambda i: q[i, 0] > 0.103 and abs(q[i, 1] - 0.269) < 0.004, A2[k]); t = q[A2[k]:e + 1].copy()
            drop = np.stack([np.full(12, t[-1, 0] + 0.003), np.linspace(t[-1, 1] - 0.002, 0.24, 12)], 1)
            return np.vstack([t, [[t[-1, 0] + 0.0025, t[-1, 1] - 0.0008]], drop]) - q[A2[k]]
        for k in Q:
            q = Q[k]
            if k == 4:
                e = first_where(len(q), lambda i: q[i, 0] > 0.09 and q[i, 1] < 0.272, A2[k]); h = q[:e + 1]
                P = np.vstack([h, [[h[-1, 0] + 0.004, h[-1, 1] - 0.0005], [h[-1, 0] + 0.006, h[-1, 1] - 0.012]]])
            else: P = np.vstack([q[:A2[k] + 1], tmpl(k if k in (2, 6) else 2)[1:] + q[A2[k]]])
            prof[k] = (P, [0, A1[k], A2[k], len(P) - 1])
    else:
        # ⑤：どの 辺も 自分の 断面（内の かべ → 上の 面 → 小さな 段 → 坂 → 外の かべ を v 0.002 まで・下は 台の 上 0.036 まで）
        for k in Q:
            q = Q[k]; a1 = cross(q, 45, 5, vmin=0.04); a2 = cross(q, -30, a1 + 2); a3 = cross(q, -70, a2 + 2)
            vend = 0.036 if k == 4 else 0.002; e = first_where(len(q), lambda i: q[i, 0] > 0.1 and q[i, 1] <= vend, a3)
            prof[k] = (q[:e + 1], [0, a1, a2, a3, e])
    return prof


# ───── 道に そって まわす ─────
def dp(P, tol):
    keep = np.zeros(len(P), bool); keep[0] = keep[-1] = True; st = [(0, len(P) - 1)]
    while st:
        i, j = st.pop()
        if j <= i + 1: continue
        a, b = P[i], P[j]; ab = b - a; L = np.linalg.norm(ab)
        d = np.linalg.norm(P[i + 1:j] - a, axis=1) if L < 1e-12 else np.abs(ab[0] * (P[i + 1:j, 1] - a[1]) - ab[1] * (P[i + 1:j, 0] - a[0])) / L
        k = int(np.argmax(d))
        if d[k] > tol: keep[i + 1 + k] = True; st += [(i, i + 1 + k), (i + 1 + k, j)]
    return np.nonzero(keep)[0]


class Prof:
    """1本の 断面（0.5mm ごと）：長さ・外向きの 法線（左手：空気の 側）・錨"""
    def __init__(self, P, anchors):
        self.P = np.asarray(P, np.float64); self.L = arclen(self.P)
        tg = np.gradient(self.P, self.L, axis=0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-12)
        self.N = np.stack([-tg[:, 1], tg[:, 0]], 1); self.a = list(anchors)

    def at(self, l):
        l = np.clip(l, 0, self.L[-1]); p = np.stack([np.interp(l, self.L, self.P[:, 0]), np.interp(l, self.L, self.P[:, 1])], 1)
        nn = np.stack([np.interp(l, self.L, self.N[:, 0]), np.interp(l, self.L, self.N[:, 1])], 1); nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-12)
        return p, nn

    def piece_l(self, j, f):
        l0, l1 = self.L[self.a[j]], self.L[self.a[j + 1]]; return l0 + np.asarray(f) * (l1 - l0)


def columns(profs, tol=0.00006, merge=0.004, crease=30.0, near=0.0012):
    """全部の 辺に 共通の 列（かけらごとの 長さの 割合：どの 辺の 曲がり角も 入る）と 折れ目"""
    cols = []
    for j in range(len(profs[0].a) - 1):
        fs = []
        for pr in profs:
            i0, i1 = pr.a[j], pr.a[j + 1]
            if i1 <= i0: continue
            idx = dp(pr.P[i0:i1 + 1], tol) + i0; l0, l1 = pr.L[i0], pr.L[i1]; fs += list((pr.L[idx] - l0) / max(l1 - l0, 1e-12))
        out = [0.0]
        for f in np.sort(np.clip(fs, 0, 1)):
            if f - out[-1] > merge: out.append(float(f))
        if 1.0 - out[-1] < merge: out[-1] = 1.0
        else: out.append(1.0)
        cols += [(j, f) for f in (out if j == 0 else out[1:])]
    cr = []
    for j, f in cols:
        c = False
        for pr in profs:
            l = pr.piece_l(j, f); _, n0 = pr.at(np.array([l - near])); _, n1 = pr.at(np.array([l + near]))
            c |= np.degrees(np.arccos(np.clip((n0 * n1).sum(), -1, 1))) > crease
        cr.append(bool(c))
    return cols, cr


def ring(pr, cols, cr, near=0.0012):
    l = np.array([pr.piece_l(j, f) for j, f in cols]); p, nn = pr.at(l); _, nb = pr.at(l - near); _, na = pr.at(l + near)
    N2 = np.stack([nn, nn], 1); c = np.array(cr); N2[c, 0] = nb[c]; N2[c, 1] = na[c]
    return p, N2


def smoothstep(f): return f * f * (3 - 2 * f)


CORNER = {1: (0, 2), 3: (2, 4), 5: (4, 6), 7: (6, 0)}


def sweep(path, cz, sides, cr, K=24):
    """角ごとに K+1 行（となりの 辺の 断面を まぜる）・まっすぐな 辺は 角の さいごの 行と つぎの 角の はじめの 行を つなぐ"""
    rows = []
    for c, (sa, sb) in CORNER.items():
        for i in range(K + 1):
            f = i / K; w = smoothstep(f); p = (1 - w) * sides[sa][0] + w * sides[sb][0]
            N2 = (1 - w) * sides[sa][1] + w * sides[sb][1]; N2 /= np.maximum(np.linalg.norm(N2, axis=2, keepdims=True), 1e-12)
            rows.append((path.cum[c] + f * path.L[c], p, N2))
    colv = []
    for k, c in enumerate(cr): colv += [(k, 0), (k, 1)] if c else [(k, 0)]
    NR, NC = len(rows), len(colv); Vn = np.zeros((NR, NC, 3)); Nn = np.zeros((NR, NC, 3))
    for r, (s, p, N2) in enumerate(rows):
        px, py, nx, ny, _ = path.at(s)
        for ci, (k, h) in enumerate(colv):
            u, v = p[k]; Vn[r, ci] = (px[0] + u * nx[0], py[0] + u * ny[0], cz + v); nu, nv = N2[k, h]; Nn[r, ci] = (nu * nx[0], nu * ny[0], nv)
    tris = []
    for r in range(NR):
        for ci in range(NC - 1):
            if colv[ci][0] == colv[ci + 1][0]: continue
            a, b, c_, d = (r % NR) * NC + ci, (r % NR) * NC + ci + 1, ((r + 1) % NR) * NC + ci, ((r + 1) % NR) * NC + ci + 1
            tris += [(a, b, d), (a, d, c_)]
    T = np.array(tris, np.int64); V = Vn.reshape(-1, 3); N = Nn.reshape(-1, 3)
    P3 = V[T]; fn = np.cross(P3[:, 1] - P3[:, 0], P3[:, 2] - P3[:, 0]); flip = (fn * N[T].mean(1)).sum(1) < 0; T[flip] = T[flip][:, [0, 2, 1]]
    return V, N, T, NR, NC, colv


def run(work, src_d, dst_d, n):
    SRC = os.path.join(work, src_d, f'fig{n}'); DST = os.path.join(work, dst_d, f'fig{n}'); os.makedirs(os.path.dirname(DST), exist_ok=True)
    bd = json.load(open(os.path.join(work, 'out', f'fig{n}_board.json'))); cz = bd['c'][2]
    Vh, Fh, Ch, Mh = load_hi(work, n, bd); Ph = Vh[Fh]
    path, off = fit_path(Vh, Fh, Ph, bd, PAR[n], cz)
    Vz = Vh.copy(); Vz[:, 2] -= cz; Pz = Vz[Fh]
    Q, score = {}, {}
    for sd in (0, 2, 4, 6):
        M_, sc = mean_curve(side_curves(n, sd, path, Vz, Fh, Pz)); Q[sd] = smooth(M_); score[sd] = round(sc * 1000, 2)
    rc = recipe(n, Q)
    profs = {}
    for k, (P, a) in rc.items():
        profs[k] = Prof(np.vstack([[[P[0, 0] - APRON[0], APRON[1]]], P]), [0, 1] + [int(x) + 1 for x in a[1:]])
    json.dump(dict(path=dict(x0=path.x0, x1=path.x1, y0=path.y0, y1=path.y1, r=path.r, cz=cz, side_off=off), score_mm=score,
                   prof={str(k): dict(P=np.round(pr.P, 6).tolist(), a=pr.a) for k, pr in profs.items()}), open(DST + '_frameprof.json', 'w'))
    cols, cr = columns([profs[k] for k in (0, 2, 4, 6)]); sides = {k: ring(profs[k], cols, cr) for k in profs}
    Vn, Nn, Tn, NR, NC, colv = sweep(path, cz, sides, cr)
    # こまかい 断面（もとの 三角の きょりを はかる）
    fcols = []
    for j in range(len(profs[0].a) - 1):
        m = max(profs[k].a[j + 1] - profs[k].a[j] for k in profs) * 2 + 2; fs = np.linspace(0, 1, m); fcols += [(j, f) for f in (fs if j == 0 else fs[1:])]
    fine = {k: profs[k].at(np.array([profs[k].piece_l(j, f) for j, f in fcols])) for k in profs}; fpiece = np.array([j for j, f in fcols]); NFP = len(fcols)

    def prof_at_s(s):
        i = int(np.clip(np.searchsorted(path.cum, s, side='right') - 1, 0, 7))
        if i % 2 == 0: return fine[i]
        w = smoothstep((s - path.cum[i]) / path.L[i]); sa, sb = CORNER[i]
        p = (1 - w) * fine[sa][0] + w * fine[sb][0]; nn = (1 - w) * fine[sa][1] + w * fine[sb][1]; return p, nn / np.linalg.norm(nn, axis=1, keepdims=True)

    def sdist(Vp):
        """点 → 断面からの きょり（外 ＋）・いちばん 近い こまかい 点・その 法線（u, v）・s・u・v"""
        s_p, u_p = path.locate(Vp[:, :2]); v_p = Vp[:, 2] - cz; seg = np.clip(np.searchsorted(path.cum, s_p, side='right') - 1, 0, 7)
        key = np.where(seg % 2 == 0, seg * 100, seg * 100 + np.clip(((s_p - path.cum[seg]) / np.array(path.L)[seg] * 32).astype(int), 0, 31))
        dist = np.full(len(Vp), np.inf); sgn = np.zeros(len(Vp)); pcp = np.zeros(len(Vp), int); n2 = np.zeros((len(Vp), 2)); nr = np.abs(u_p) < 0.4
        for kk in np.unique(key[nr]):
            m = np.nonzero(nr & (key == kk))[0]; sg_ = kk // 100
            p, nn = prof_at_s(path.cum[sg_] + ((kk % 100) + 0.5) / 32 * path.L[sg_] if sg_ % 2 else path.cum[sg_])
            d, j = cKDTree(p).query(np.stack([u_p[m], v_p[m]], 1)); q = np.stack([u_p[m], v_p[m]], 1) - p[j]
            dist[m] = d; sgn[m] = np.sign((q * nn[j]).sum(1)); pcp[m] = j; n2[m] = nn[j]
        return np.where(np.isfinite(dist), dist * sgn, np.inf), pcp, n2, nr, s_p, u_p, v_p

    D, col, nrm, mr = FPa.load(SRC)
    V = D['V'].astype(np.float64); T = D['T']; UVc = D['UVc'].astype(np.float64); N = D['N'].astype(np.float64)
    sd_, pc, nrm2, near, s_v, u_v, v_v = sdist(V)
    S, S2 = mr.shape[0], col.shape[0]; uc = UVc.mean(1)
    rimflag = mr[np.clip((uc[:, 1] * S).astype(int), 0, S - 1), np.clip((uc[:, 0] * S).astype(int), 0, S - 1), 0] < 0.5     # 第4.274版の わく（赤 0）
    fn = FPa.face_normals(D); Cc = V[T].mean(1); sc_, _ = path.locate(Cc[:, :2]); _, _, nxc, nyc, _ = path.at(sc_)
    nm = nrm2[T].mean(1); nm /= np.maximum(np.linalg.norm(nm, axis=1, keepdims=True), 1e-12)
    agree = ((fn[:, 0] * nxc + fn[:, 1] * nyc) * nm[:, 0] + fn[:, 2] * nm[:, 1]) > 0.8                      # 面の 向きが 新しい わくと そろう
    cov_d = near & (pc < NFP - 10) & (pc > 0) & (u_v > -0.02)                                            # 断面の はし（外の 終わり・すその 先）でない
    cv3 = cov_d[T].all(1); smax = sd_[T].max(1); smin = sd_[T].min(1)
    junc = (v_v[T].max(1) < 0.03) & (fpiece[pc[T]].max(1) <= 1)                                         # 内の かべの 下と 板の つなぎ目
    plate_f = (np.abs(fn[:, 2]) > 0.9) & (np.abs(v_v[T]).max(1) < 0.004)                                 # ボードの 板（さわらない）
    dele = ((cv3 & rimflag & (smax < 0.012) & (smin > -0.02)) | (cv3 & agree & (smax < 0.004) & (smin > -0.008)) | (cv3 & junc & (smax < 0.012) & (smin > -0.02))) & ~plate_f
    keep = ~dele; used = np.zeros(len(V), bool); used[T[keep].ravel()] = True; platev = np.zeros(len(V), bool); platev[T[plate_f].ravel()] = True
    covered = (fpiece[pc] >= 1) & (pc < NFP - 10) & near
    push = used & covered & (sd_ > -0.002) & (sd_ < 0.0015) & ~platev                                     # 新しい 面の すぐ 外 → 2mm 内へ
    _, _, nxv, nyv, _ = path.at(s_v[push]); du = -(sd_[push] + 0.002) * nrm2[push, 0]; dv = -(sd_[push] + 0.002) * nrm2[push, 1]
    V[push, 0] += du * nxv; V[push, 1] += du * nyv; V[push, 2] += dv
    # 色の 場所：のこる 三角の 絵の あいた 所の 48×48
    T2, UV2 = T[keep], UVc[keep]; _, cov = FPa.FP.mesh_pos(FPa.FP.lib(), V, T2, UV2, S2)
    dt = nd.distance_transform_cdt(~nd.binary_dilation(cov, iterations=4), metric='chessboard'); assert dt.max() >= B // 2 + 2, ('色の 場所が ない', int(dt.max()))
    cy, cx = np.unravel_index(dt.argmax(), dt.shape); cy, cx = int(cy) // 2 * 2, int(cx) // 2 * 2; y0, x0 = cy - B // 2, cx - B // 2; f_ = S2 // S
    info = {}
    if n in COL:
        gcol, gmr = COL[n]; col[y0:y0 + B, x0:x0 + B] = gcol; mr[y0 // f_:(y0 + B) // f_, x0 // f_:(x0 + B) // f_] = gmr
        UVv = np.stack([(x0 + (0.1 + 0.8 * (np.arange(NR)[:, None] / NR).repeat(NC, 1)) * B) / S2, (y0 + (0.1 + 0.8 * (np.arange(NC)[None, :] / max(NC - 1, 1)).repeat(NR, 0)) * B) / S2], -1).reshape(-1, 2)
    else:
        # ⑤：もとの 細かい 形の 上の 面（わくの 面から 8mm の 中・前 向き）の x ごとの 色・あらさ・金属（かざりの 金が まざった 所は はずす）
        xmin, xmax = path.x0 - 0.2, path.x1 + 0.2
        fnh = np.cross(Ph[:, 1] - Ph[:, 0], Ph[:, 2] - Ph[:, 0]); fnh /= np.maximum(np.linalg.norm(fnh, axis=1, keepdims=True), 1e-12)
        Nh = np.zeros_like(Vh); np.add.at(Nh, Fh.ravel(), np.repeat(fnh, 3, 0)); Nh /= np.maximum(np.linalg.norm(Nh, axis=1, keepdims=True), 1e-12)
        sdh, _, _, _, _, uh, vh = sdist(Vh)
        topm = (uh > 0.015) & (uh < 0.065) & (vh > 0.09) & (Nh[:, 2] > 0.9) & (np.abs(sdh) < 0.008)
        xb = np.clip(((Vh[topm, 0] - xmin) / (xmax - xmin) * B).astype(int), 0, B - 1); Ct, Mt = Ch[topm], Mh[topm]
        gc = np.full((B, 3), np.nan); g2 = np.full((B, 2), np.nan)
        for i in range(B):
            m = xb == i
            if m.sum() >= 10: gc[i] = np.median(Ct[m], 0); g2[i] = np.median(Mt[m], 0)
        for c in range(3):
            rmed = nd.generic_filter(gc[:, c], lambda w: np.nanmedian(w) if np.isfinite(w).any() else np.nan, size=7, mode='nearest'); gc[np.abs(gc[:, c] - rmed) > 0.1] = np.nan
        idx = np.arange(B); ok = np.isfinite(gc[:, 0]); ok2 = np.isfinite(g2[:, 0]); gm = np.zeros((B, 3))
        for c in range(3): gc[:, c] = gaussian_filter1d(np.interp(idx, idx[ok], gc[ok, c]), 1.5, mode='nearest')
        for c in range(2): gm[:, c + 1] = gaussian_filter1d(np.interp(idx, idx[ok2], g2[ok2, c]), 3.0, mode='nearest')
        col[y0:y0 + B, x0:x0 + B] = gc[None]; mr[y0 // f_:(y0 + B) // f_, x0 // f_:(x0 + B) // f_] = gm[None, ::f_]
        UVv = np.stack([(x0 + 0.5 + np.clip((Vn[:, 0] - xmin) / (xmax - xmin), 0, 1) * (B - 1)) / S2, np.full(len(Vn), (y0 + B / 2) / S2)], 1)
        info['grad'] = np.round(gc[::8], 3).tolist(); info['rough_metal'] = np.round(gm[::8, 1:], 3).tolist()
    nrm[y0 // f_:(y0 + B) // f_, x0 // f_:(x0 + B) // f_] = (0.5, 0.5, 1.0)
    nb = len(V)
    D['V'] = np.concatenate([V, Vn]).astype(np.float32); D['N'] = np.concatenate([N, Nn]).astype(np.float32)
    D['T'] = np.concatenate([T2, Tn + nb]).astype(np.int32); D['UVc'] = np.concatenate([UV2, UVv[Tn]]).astype(np.float32)
    shutil.copy(SRC + '_board.json', DST + '_board.json')
    FPa.save(DST, D, col, nrm, mr)
    info.update(path=dict(x0=round(path.x0, 4), x1=round(path.x1, 4), y0=round(path.y0, 4), y1=round(path.y1, 4), r=path.r, side_off={k: round(v, 4) for k, v in off.items()}),
                score_mm=score, cols=len(cols), creases=int(sum(cr)), rows=NR, new_v=int(len(Vn)), new_t=int(len(Tn)), deleted=int(dele.sum()), pushed=int(push.sum()),
                block=[cy, cx, B], verts=int(len(D['V'])), tris=int(len(D['T'])))
    json.dump(info, open(DST + '_frame.json', 'w')); print('わく', n, info, flush=True)


if __name__ == '__main__':
    WORK = os.path.abspath(sys.argv[1]); run(WORK, sys.argv[2], sys.argv[3], int(sys.argv[4]))
