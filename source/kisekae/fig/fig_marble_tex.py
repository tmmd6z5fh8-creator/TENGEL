# 思い出フィギュアの 大理石の 絵（第4.288版）：3D の 場所 → 色（島の つなぎ目・面の かどを またいでも 同じ 模様）
#   白っぽい 地（① の 横の きれいな 大理石の 色：199, 180, 172）＋ ななめの 細い 灰色の すじ（ゆがめた サイン波の 線・とぎれる・小さな ぎざぎざ）＋ うすい 枝の すじ 2つ
#   texel＝絵の 1点の 大きさ（m）：小さい 絵では すじを 太く うすく（ちらつかない）
import numpy as np

def _hash(ix, iy, iz, seed):
    h = (ix * 374761393 + iy * 668265263 + iz * 2147483647 + seed * 144665) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((h ^ (h >> 16)) & 0xFFFFFF) / float(0xFFFFFF)

def vnoise(p, seed=0):
    """3D の 値の ノイズ（0〜1・なめらか）"""
    f = np.floor(p); t = p - f; i = f.astype(np.int64)
    w = t * t * (3 - 2 * t)
    out = 0.0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                h = _hash(i[:, 0] + dx, i[:, 1] + dy, i[:, 2] + dz, seed)
                wx = w[:, 0] if dx else 1 - w[:, 0]; wy = w[:, 1] if dy else 1 - w[:, 1]; wz = w[:, 2] if dz else 1 - w[:, 2]
                out = out + h * wx * wy * wz
    return out

def fbm(p, oct=5, seed=0):
    s, a, tot = 0.0, 1.0, 0.0
    for k in range(oct):
        s = s + a * (vnoise(p * (2.0 ** k), seed + 17 * k) - 0.5); tot += a; a *= 0.5
    return s / tot          # だいたい −0.5〜0.5


def lines(P, d, F, warp, texel, width=1.3):
    t = (P @ d) * F + warp
    s = np.abs(np.sin(np.pi * t))
    g = np.pi * F * texel * width + 0.02
    return np.clip(1.0 - s / g, 0, 1)

def marble(P, texel=0.004):
    P = np.asarray(P, np.float64)
    base = np.array([199, 180, 172]) / 255.0
    col = base[None, :] * (1.0 + 0.045 * fbm(P * 2.5, 3, 5)[:, None])
    d1 = np.array([0.60, 0.72, 0.35]); d1 /= np.linalg.norm(d1)
    d2 = np.array([-0.30, 0.45, 0.84]); d2 /= np.linalg.norm(d2)
    d3 = np.array([0.85, -0.20, 0.48]); d3 /= np.linalg.norm(d3)
    wA = fbm(P * 2.0, 5, 11) * 3.6 + fbm(P * 10.0, 3, 13) * 0.45          # 大きな ゆがみ ＋ 小さな ぎざぎざ
    v1 = lines(P, d1, 8.0, wA, texel) * np.clip(0.35 + 1.6 * fbm(P * 1.7, 3, 29), 0, 1)
    wB = fbm(P * 2.6, 5, 43) * 3.0 + fbm(P * 11.0, 3, 47) * 0.5
    v2 = lines(P, d2, 6.0, wB, texel, 1.1) * np.clip(-0.15 + 1.8 * fbm(P * 2.1, 3, 53), 0, 1)
    wC = fbm(P * 3.1, 4, 59) * 2.4 + fbm(P * 13.0, 2, 61) * 0.4
    v3 = lines(P, d3, 11.0, wC, texel, 0.9) * np.clip(-0.25 + 1.8 * fbm(P * 2.9, 3, 67), 0, 1)
    vein = np.array([116, 108, 111]) / 255.0; vein2 = np.array([150, 139, 137]) / 255.0
    a1 = (v1 * 0.85)[:, None]; a2 = (v2 * 0.6)[:, None]; a3 = (v3 * 0.45)[:, None]
    col = col * (1 - a3) + vein2[None, :] * a3
    col = col * (1 - a2) + vein2[None, :] * a2
    col = col * (1 - a1) + vein[None, :] * a1
    return np.clip(col, 0, 1)
