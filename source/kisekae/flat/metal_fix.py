"""シルバー帯・ゴールド帯の 馬の 像（まさちゃんの 3D「Silver Thunder」）の おなかの 下の 突起（さや）を なめらかに する（第4.294版）
   まさちゃん 2026/12/16 01:12「二枚目の赤丸のところ股間だと認識されて審査通らないとかありえる？」・01:13「もし審査に影響が出そうなら突起だけ本当に綺麗に無くして！
   シルバー帯とゴールド帯！身体側は絶対に削らないで！」
   - **使って いない**：まさちゃん 2026/12/16 01:48「やっぱりシルバー帯とゴールド帯の突起消さなくていいよ！」→ 壁紙の 絵は 3D の まま（第4.293版までと 同じ 絵）。
     もう一度 消す ときは METAL_SHEATH=smooth python3 flat/metal_run.py <出力> --only silver,gold --install（作り直しても ほかは かわらない：第4.294版で 確かめた）
   - 3D（GLB）は さわらない（読んだ あとの 頂点の ならびを なおす だけ：flat/metal_glb.py の _gbuf が 馬の 像で METAL_SHEATH=smooth の とき だけ 呼ぶ）
   - えらぶ 頂点：おなかの 下の まん中（ZONE の 箱：z＝馬の 長さの 向き・x＝左右・y＝上下）で、前（Z1）と うしろ（Z0）の「下の ふちの 形」を
     つないだ 面（yref）より 下に ある もの のうち、いちばん 下の 頂点（突起の 先）と つながって いる ひとかたまり（＝突起 だけ。体の わきや 後ろ足は 入らない）
   - その 頂点を、まわりの 体の 面から なめらかに つづく 面（重ね ラプラシアン＝まわり 2列を そのままに した 曲げの 少ない 面）へ 動かす。体の 頂点は 動かさない
   - 動かした 頂点と その まわり 2列の 法線を 形から 計算しなおす（光の うつり方が まわりと つながる）
   - テクスチャ（色・つや・こまかい でこぼこ）の 座標（uv）は そのまま"""
import numpy as np

ZONE = dict(z0=-0.186, z1=-0.108, xc=0.005, xw=0.055)     # 突起の まわりの 箱（3D の 単位：馬の 長さ 約1.9）
MARGIN = 0.003                                           # yref より これだけ 上 までを 突起に 入れる（根もとの なだらかな つなぎめ まで：おなかの 線が たるまない）
RING = 2                                                 # 法線を 計算しなおす まわりの 列の 数


def _weld(pos):
    key = np.round(pos.astype(np.float64) * 1e6).astype(np.int64)
    _, wid = np.unique(key, axis=0, return_inverse=True)
    wid = wid.reshape(-1)
    n = int(wid.max()) + 1
    wp = np.zeros((n, 3)); np.add.at(wp, wid, pos.astype(np.float64)); wp /= np.bincount(wid, minlength=n)[:, None]
    return wid, wp


def _prof(wp, zc, hw=0.003):
    """z＝zc の あたりの 下の ふちの 形（x ごとに いちばん 下の y）"""
    s = (np.abs(wp[:, 2] - zc) < hw) & (np.abs(wp[:, 0]) < 0.075) & (wp[:, 1] < 0.0) & (wp[:, 1] > -0.07)
    q = wp[s]; xs = np.arange(-0.07, 0.0751, 0.005); ys = []
    for x0 in xs:
        r = q[np.abs(q[:, 0] - x0) < 0.004]
        ys.append(r[:, 1].min() if len(r) else np.nan)
    ys = np.array(ys); ok = ~np.isnan(ys)
    return xs[ok], ys[ok]


def select(wp, tri):
    """突起の 頂点（つないだ 頂点の 番号の bool）"""
    from scipy import sparse
    from scipy.sparse.csgraph import connected_components
    Z = ZONE
    xf, yf = _prof(wp, Z['z1']); xb, yb = _prof(wp, Z['z0'])
    t = np.clip((wp[:, 2] - Z['z1']) / (Z['z0'] - Z['z1']), 0, 1)
    yref = (1 - t) * np.interp(wp[:, 0], xf, yf) + t * np.interp(wp[:, 0], xb, yb)
    box = (wp[:, 2] > Z['z0']) & (wp[:, 2] < Z['z1']) & (np.abs(wp[:, 0] - Z['xc']) < Z['xw'])
    below = box & (wp[:, 1] < yref + MARGIN)
    e = np.concatenate([tri[:, [0, 1]], tri[:, [1, 2]], tri[:, [2, 0]]])
    e = e[below[e[:, 0]] & below[e[:, 1]]]
    n = len(wp)
    A = sparse.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)).tocsr()
    _, lab = connected_components(A + A.T, directed=False)
    low = np.where(below)[0][np.argmin(wp[below, 1])]
    return below & (lab == lab[low])


def _normals(wp, tri):
    fn = np.cross(wp[tri[:, 1]] - wp[tri[:, 0]], wp[tri[:, 2]] - wp[tri[:, 0]])      # 面積 つきの 面の 法線
    vn = np.zeros_like(wp)
    for k in range(3):
        np.add.at(vn, tri[:, k], fn)
    return vn / np.maximum(np.linalg.norm(vn, axis=1, keepdims=True), 1e-12)


def smooth(pos, nrm, idx):
    """pos・nrm（頂点ごと）・idx（三角）→ なおした pos・nrm と えらんだ 頂点の 数"""
    from scipy import sparse
    from scipy.sparse.linalg import spsolve
    wid, wp = _weld(pos)
    tri = wid[idx]
    tri = tri[(tri[:, 0] != tri[:, 1]) & (tri[:, 1] != tri[:, 2]) & (tri[:, 0] != tri[:, 2])]
    n = len(wp)
    R = select(wp, tri)
    e = np.concatenate([tri[:, [0, 1]], tri[:, [1, 2]], tri[:, [2, 0]]])
    A = sparse.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)).tocsr()
    A = ((A + A.T) > 0).astype(np.float64)
    deg = np.asarray(A.sum(1)).ravel()
    L = sparse.identity(n, format='csr') - sparse.diags(1 / np.maximum(deg, 1)) @ A          # ラプラシアン（となりの 平均との ちがい）
    U = np.where(R)[0]; F = ~R
    B = (L[U] @ L).tocsc()                                                                  # 重ね ラプラシアン（まわり 2列が 決める）
    Buu, Buf = B[:, U], B[:, np.where(F)[0]]
    new = wp.copy()
    for c in range(3):
        new[U, c] = spsolve(Buu.tocsc(), -(Buf @ wp[F, c]))
    # 法線：動かした 頂点と まわり RING 列は 形から（ほかは 前の まま）
    near = R.copy()
    for _ in range(RING):
        near = near | (np.asarray(A[:, np.where(near)[0]].sum(1)).ravel() > 0)
    vn = _normals(new, tri)
    pos2 = pos.copy(); nrm2 = nrm.copy()
    sel = R[wid]
    pos2[sel] = new[wid[sel]].astype(pos.dtype)
    nsel = near[wid]
    nrm2[nsel] = vn[wid[nsel]].astype(nrm.dtype)
    return pos2, nrm2, int(R.sum())


def apply(prims):
    """馬の 像の プリミティブ（glb.Model.flatten() の 返り値）の 突起を なおす。1つ だけの 形（Silver Thunder）を 前提に して いる"""
    assert len(prims) == 1, len(prims)
    pr = prims[0]
    pr.pos, pr.nrm, k = smooth(pr.pos, pr.nrm, pr.idx)
    print('突起を なめらかに した 頂点', k)
    return prims
