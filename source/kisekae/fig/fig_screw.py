# 思い出フィギュアの ボードの うらの びょう（金の まるい 頭）を シルバーの ビス（十字の みぞ）に する（第4.263版）
#   まさちゃん 12/05 01:03「三枚目、ビスなのに、ビスの模様になってない！シルバーのビスにして！」（fig3＝アプリの ② フローラルゴールド の ボードの うら・4こ）
#   python3 kisekae/fig/fig_screw.py <作業の 名前（…/out263c/fig3）>
#   → <名前>.npz の UV（ビスと 板の 三角 だけ）・<名前>_c.webp・_n.webp・_m.webp を 書きかえる（fig_prep.py の あと・collect_assets.py の 前。<名前>_board.json が いる）
#   ・ビスの 三角：金属の 絵が 金（0.5 より 大きい）・ボードの うらの 黒い 板（z ≒ 板の うら）より うしろへ 出て いる・板の 中（4すみ）→ xy で かたまりに 分けて 4こ
#   ・元の 絵では ビスの 島が 小さい（色の 絵で 20〜50点・いくつにも 分かれて いる）→ 4この ビスを 正面から 写して、絵の 中の 同じ 1つの 四角に 描く（4こ とも 同じ 模様）
#     絵に あいた 所が ない（いちばん 大きい すき間で 20点）→ ボードの 板（金の わくの 中の くぼんだ 面：アプリでは 文字の 板が かぶさって 角しか 見えない）の 島を
#     1点の 金に まとめて、あいた 所に ビスの 四角を 置く
#   ・色：シルバー（みぞの 中は 少し 暗い）・金属／あらさ：金属 1・つやつや（みぞは 少し あらい）・赤は 1（頂点の 法線で なく 法線の 絵で 光らせる：みぞの かげ）
#   ・法線（物の 向き）：まるい 頭（半球）＋ 十字の みぞ（V字）＋ まん中の くぼみ
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

PAD = 3          # まわりの すき間（色の 絵の 点）


def load(base):
    d = np.load(base + '.npz'); D = {k: d[k] for k in d.files}
    im = lambda k: np.asarray(Image.open(base + k).convert('RGB'), np.float32) / 255
    return D, im('_c.webp'), im('_n.webp'), im('_m.webp')


def tri_geom(D):
    V, T = D['V'].astype(np.float64), D['T']
    P = V[T]; c = P.mean(1); n = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
    return V, T, P, c, n


def tri_metal(D, mr):
    S = mr.shape[0]; uc = D['UVc'].astype(np.float64).mean(1)
    return mr[np.clip((uc[:, 1] * S).astype(int), 0, S - 1), np.clip((uc[:, 0] * S).astype(int), 0, S - 1), 2]


def find_screws(D, mr, col):
    V, T, P, c, n = tri_geom(D); metal = tri_metal(D, mr); tcol = tri_metal(D, col[..., [0, 0, 0]]), tri_metal(D, col[..., [2, 2, 2]])
    goldish = (tcol[0] > 0.47) & (tcol[0] - tcol[1] > 0.23)        # 色が 金っぽい（島の ふちで 金属の 値が まざった 頭の ねもと）
    # 黒い 板の うら（うしろ 向き・金属で ない・板の まん中）の z
    pan = (metal < 0.3) & (np.abs(c[:, 0]) < 0.3) & (c[:, 1] > 0.95) & (c[:, 1] < 1.45) & (n[:, 2] < -0.7)
    zp = float(np.median(c[pan, 2])); print('黒い 板の うら z', round(zp, 4), '（三角', int(pan.sum()), '）')
    cand = (metal > 0.5) & (c[:, 2] < zp - 0.008) & (np.abs(c[:, 0]) < 0.75) & (c[:, 1] > 0.55) & (c[:, 1] < 1.75)
    g = np.floor(c[cand, :2] / 0.02).astype(int); g -= g.min(0)            # xy の ます（2cm）で つながる かたまり
    grid = np.zeros(g.max(0) + 1, bool); grid[g[:, 0], g[:, 1]] = True
    lab, nl = ndimage.label(ndimage.binary_dilation(grid, iterations=1))
    li = lab[g[:, 0], g[:, 1]]; ids = np.nonzero(cand)[0]; cen = []
    for k in range(1, nl + 1):
        q = ids[li == k]
        if len(q) < 20: continue
        w = np.linalg.norm(np.cross(P[q, 1] - P[q, 0], P[q, 2] - P[q, 0]), axis=1)
        ext = c[q, :2].max(0) - c[q, :2].min(0)
        if 0.06 < ext.min() and ext.max() < 0.16: cen.append((c[q, :2] * w[:, None]).sum(0) / w.sum())
    assert len(cen) == 4, ('ビスが 4こ で ない', cen)
    screws = []
    for cx, cy in cen:
        r = np.hypot(c[:, 0] - cx, c[:, 1] - cy)
        # 頭：板から 出て いる 三角（6.8cm の 中）・金（金属 か 金っぽい 色）の 三角（8cm の 中・板の 高さの ねもとも）。金の わくは 13cm より 外
        q = np.nonzero(((r < 0.068) & (c[:, 2] < zp - 0.0008)) | (((metal > 0.5) | goldish) & (r < 0.08) & (c[:, 2] < zp + 0.002)))[0]
        vv = V[np.unique(T[q])]; rv = np.hypot(vv[:, 0] - cx, vv[:, 1] - cy)
        R = float(rv[vv[:, 2] < zp - 0.003].max())            # 頭の 半径：板から 3mm より 出て いる 頂点の いちばん 外
        far = np.hypot(V[T[q]][..., 0] - cx, V[T[q]][..., 1] - cy).max(1) > R * 1.18      # 板の 方へ 大きく のびる 三角は 頭に 入れない（入れると 銀の とげに なる）
        ring = np.nonzero((r < 0.095) & (c[:, 2] < zp + 0.004))[0]; ring = np.setdiff1d(ring, q[~far])      # 頭の まわりの 板：黒く ぬり直す（金の 色が のこって いた）
        q = q[~far]
        screws.append({'c': (float(cx), float(cy)), 'tri': q, 'R': R, 'h': float(zp - vv[:, 2].min()), 'ring': ring})
        print('ビス', (round(cx, 4), round(cy, 4)), '三角', len(q), '頭の 半径', round(R, 4), '高さ', round(zp - vv[:, 2].min(), 4))
    return screws


def find_plate(D, board):
    V, T, P, c, n = tri_geom(D); bx, by, bz = board['c']; bw, bh = board['w'], board['h']
    q = np.nonzero((np.abs(c[:, 0] - bx) < bw / 2 - 0.02) & (np.abs(c[:, 1] - by) < bh / 2 - 0.02) & (np.abs(c[:, 2] - bz) < 0.02) & (n[:, 2] > 0.9))[0]
    print('ボードの 板の 三角', len(q))
    return q


def occupied(UVc, keep, S=2048):
    m = Image.new('L', (S, S), 0); dr = ImageDraw.Draw(m)
    for t in UVc[keep]:
        dr.polygon([tuple(p) for p in (t * S).tolist()], fill=255, outline=255)
    return np.asarray(m) > 0


def biggest(occ, pad, even=4):
    """あいた 所の いちばん 大きい 正方形（左上・一辺）：一辺と 場所は even の 倍数（小さい 絵と 点が そろう）"""
    o = ndimage.binary_dilation(occ, iterations=pad)
    I = np.pad(o.astype(np.int32).cumsum(0).cumsum(1), ((1, 0), (1, 0))); S = occ.shape[0]
    dt = ndimage.distance_transform_cdt(~o, metric='chessboard')
    B = (2 * int(dt.max()) - 2) // even * even
    while B >= 16:
        for y in range(0, S - B, even):
            for x in range(0, S - B, even):
                if I[y + B, x + B] - I[y, x + B] - I[y + B, x] + I[y, x] == 0: return (x, y), B
        B -= even
    raise SystemExit('絵に あいた 所が ない')


def block(img, spot, B):
    """色の 絵（2048）の 四角（spot・一辺 B）→ この 絵の 大きさでの 四角（x0, y0, b）"""
    k = img.shape[0] / 2048
    return int(round(spot[0] * k)), int(round(spot[1] * k)), int(round(B * k))


def paint_screw(col, nrm, mr, spot, B):
    """ビスの 頭（u・v：四角の 中の −1〜1・x 右・y 下 ＝ ビスの x・y）"""
    a = np.array([0.0, 0.0, -1.0]); e1 = np.array([1.0, 0.0, 0.0]); e2 = np.array([0.0, 1.0, 0.0])      # 頭の 外向き（うしろ）・横・縦
    for img in (col, nrm, mr):
        x0, y0, b = block(img, spot, B)
        j, i = np.mgrid[0:b, 0:b].astype(np.float64)
        u = (i + 0.5) / b * 2 - 1; v = (j + 0.5) / b * 2 - 1
        r0 = np.hypot(u, v); rho = np.minimum(r0, 1.0); k = np.where(r0 > 1, 1 / np.maximum(r0, 1e-9), 1.0); uu, vv = u * k, v * k
        # 十字の みぞ（＋）：はば w・長さ L／まん中の くぼみ
        w, L, pit = 0.11, 0.62, 0.2
        inH = (np.abs(vv) < w) & (np.abs(uu) < L); inV = (np.abs(uu) < w) & (np.abs(vv) < L); inP = rho < pit
        groove = inH | inV | inP
        if img is nrm:
            nz = np.sqrt(np.maximum(1 - rho ** 2, 0.0025)); nx, ny = uu.copy(), vv.copy(); gk = 1.4
            tH = inH & ~inV; tV = inV & ~inH
            ny = np.where(tH, ny - np.sign(vv) * gk, ny); nx = np.where(tV, nx - np.sign(uu) * gk, nx)          # みぞの かべ：みぞの まん中の 線の 方を 向く
            endH = tH & (np.abs(uu) > L - w); endV = tV & (np.abs(vv) > L - w)
            nx = np.where(endH, nx - np.sign(uu) * gk * 0.8, nx); ny = np.where(endV, ny - np.sign(vv) * gk * 0.8, ny)
            rr = np.maximum(rho, 1e-6); nx = np.where(inP, nx - uu / rr * gk * 0.9, nx); ny = np.where(inP, ny - vv / rr * gk * 0.9, ny)
            N = nx[..., None] * e1 + ny[..., None] * e2 + nz[..., None] * a; N /= np.linalg.norm(N, axis=2, keepdims=True)
            img[y0:y0 + b, x0:x0 + b] = N * 0.5 + 0.5
        elif img is col:
            silver = np.array([0.80, 0.81, 0.83]); dark = np.array([0.36, 0.37, 0.39])
            edge = np.clip((rho - 0.88) / 0.12, 0, 1)[..., None]                  # ふちは 少し 暗く（板との さかい）
            img[y0:y0 + b, x0:x0 + b] = np.where(groove[..., None], dark, silver) * (1 - 0.3 * edge)
        else:
            rough = np.where(groove, 0.45, 0.22)
            img[y0:y0 + b, x0:x0 + b] = np.stack([np.ones_like(rough), rough, np.ones_like(rough)], 2)      # 赤 1：法線の 絵で 光らせる


def main():
    base = sys.argv[1]
    D, col, nrm, mr = load(base); board = json.load(open(base + '_board.json'))
    screws = find_screws(D, mr, col); plate = find_plate(D, board)
    UVc = D['UVc'].astype(np.float64); V, T = D['V'].astype(np.float64), D['T']
    # 板の 金（もとの 色・金属／あらさ の まん中の 値）
    pc = []; S = col.shape[0]
    for t in UVc[plate]:
        x, y = (t.mean(0) * S).astype(int); pc.append(col[min(y, S - 1), min(x, S - 1)])
    gold = np.median(np.array(pc), 0); Sm = mr.shape[0]
    gm = np.median(np.array([mr[min(int(t.mean(0)[1] * Sm), Sm - 1), min(int(t.mean(0)[0] * Sm), Sm - 1)] for t in UVc[plate]]), 0)
    print('板の 金', gold.round(3).tolist(), '金属／あらさ', gm.round(3).tolist())
    moved = np.concatenate([plate] + [s['tri'] for s in screws])
    keep = np.ones(len(UVc), bool); keep[moved] = False
    occ = occupied(UVc, keep)
    spot, B = biggest(occ, PAD)
    print('ビスの 四角（色の 絵の 点）', spot, '一辺', B)
    # 板：8×8 の 金の 四角の まん中 1点に まとめる（ビスの 四角の となり）
    occ2 = occ.copy(); occ2[spot[1]:spot[1] + B, spot[0]:spot[0] + B] = True
    pspot, PB = biggest(occ2, PAD)
    PB = 8 if PB >= 8 else PB
    for img, val in ((col, gold), (nrm, np.array([0.5, 0.5, 1.0])), (mr, np.array([0.0, gm[1], gm[2]]))):
        x0, y0, b = block(img, pspot, PB); img[y0:y0 + max(b, 2), x0:x0 + max(b, 2)] = val
    UVc[plate] = np.array([(pspot[0] + PB / 2) / 2048, (pspot[1] + PB / 2) / 2048])
    print('板の 金の 四角', pspot, '一辺', PB)
    for s in screws:
        Pp = V[T[s['tri']]]
        u = (Pp[..., 0] - s['c'][0]) / s['R']; v = (Pp[..., 1] - s['c'][1]) / s['R']
        r = np.hypot(u, v); k = np.where(r > 1, 1 / np.maximum(r, 1e-9), 1.0); u, v = u * k, v * k      # 頭の 外（板との さかいの 大きな 三角）は ふちに
        UVc[s['tri'], :, 0] = (spot[0] + (u * 0.5 + 0.5) * B) / 2048
        UVc[s['tri'], :, 1] = (spot[1] + (v * 0.5 + 0.5) * B) / 2048
    paint_screw(col, nrm, mr, spot, B)
    # 頭の まわりの 板（金の 色が まざって いた 所）を 黒い 板の 色に
    V_, T_, P_, c_, n_ = tri_geom(D); metal_ = tri_metal(D, mr)
    pan = (metal_ < 0.3) & (np.abs(c_[:, 0]) < 0.3) & (c_[:, 1] > 0.95) & (c_[:, 1] < 1.45) & (n_[:, 2] < -0.7)
    pcol = np.median(np.array([col[min(int(t.mean(0)[1] * S), S - 1), min(int(t.mean(0)[0] * S), S - 1)] for t in UVc[pan]]), 0)
    pm = np.median(np.array([mr[min(int(t.mean(0)[1] * Sm), Sm - 1), min(int(t.mean(0)[0] * Sm), Sm - 1)] for t in UVc[pan]]), 0)
    ring = np.unique(np.concatenate([s['ring'] for s in screws]))
    for img, val in ((col, pcol), (mr, pm)):
        Si = img.shape[0]; mk = Image.new('L', (Si, Si), 0); dr = ImageDraw.Draw(mk)
        for t in UVc[ring]: dr.polygon([tuple(p) for p in (t * Si).tolist()], fill=255, outline=255)
        img[np.asarray(mk) > 0] = val
    print('頭の まわりの 板を 黒く した 三角', len(ring), '色', (pcol * 255).round().astype(int).tolist())
    D['UVc'] = UVc.astype(np.float32)
    np.savez_compressed(base + '.npz', **D)
    sv = lambda a, nm: Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)).save(base + nm, 'WEBP', lossless=True, method=4)
    sv(col, '_c.webp'); sv(nrm, '_n.webp'); sv(mr, '_m.webp')
    print('ビス', len(screws), 'こ を シルバーに した →', base)


if __name__ == '__main__':
    main()
