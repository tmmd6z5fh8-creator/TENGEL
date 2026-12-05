# 思い出フィギュアの 絵を 3D の 場所で 塗り直す ための 道具（第4.264版・まさちゃん 2026/12/05 09:34）
#   load(base)・save(base, D, col, nrm, mr)：fig_prep.py の 作った もの（<base>.npz と <base>_c／_n／_m.webp：すき間なしの WebP）
#   texmaps(D, S)：絵の 1まい ごとの 3D の 位置・面の 向き・三角の 番号（塗れて いない 所は −1）
#   copy_from(src_mask, pos, want)：塗り直す 点ごとに「3D で いちばん 近い 元の 点」（ほかの 場所の 絵を そのまま 写す ため）
#   ※ 絵の 行は v×S（fig_prep.py の uv_raster と 同じ：上下を かえさない）
import os, sys
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import fig_prep as FP


def load(base):
    d = np.load(base + '.npz'); D = {k: d[k] for k in d.files}
    im = lambda k: np.asarray(Image.open(base + k).convert('RGB'), np.float32) / 255
    return D, im('_c.webp'), im('_n.webp'), im('_m.webp')


def save(base, D, col, nrm, mr):
    np.savez_compressed(base + '.npz', **D)
    sv = lambda a, nm: Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)).save(base + nm, 'WEBP', lossless=True, method=4)
    sv(col, '_c.webp'); sv(nrm, '_n.webp'); sv(mr, '_m.webp')


def face_normals(D):
    V, T = D['V'].astype(np.float64), D['T']
    P = V[T]; n = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0])
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)


def texmaps(D, S):
    L = FP.lib(); V, T, UVc = D['V'].astype(np.float64), D['T'], D['UVc'].astype(np.float64)
    pos, cov = FP.mesh_pos(L, V, T, UVc, S)
    idx = np.arange(len(T) * 3, dtype=np.int32).reshape(-1, 3); uvf = UVc.reshape(-1, 2)
    fn, _ = FP.uv_raster(L, uvf, idx, np.repeat(face_normals(D)[:, None, :], 3, 1), S, S)
    tid, _ = FP.uv_raster(L, uvf, idx, np.repeat(np.arange(len(T), dtype=np.float64)[:, None, None], 3, 1), S, S)
    tid = np.where(cov, np.rint(tid[..., 0]).astype(np.int64), -1)
    return pos, fn, tid, cov


def nearest(src_pts, want, k=1):
    tr = cKDTree(src_pts)
    d, i = tr.query(want, k=k)
    return d, i


def down(mask, S):
    """S×S の しるしを 小さい 絵（法線・金属の 1024）の 大きさへ（1まいでも かかれば しるし）"""
    f = mask.shape[0] // S
    return mask.reshape(S, f, S, f).any(axis=(1, 3)) if f > 1 else mask
