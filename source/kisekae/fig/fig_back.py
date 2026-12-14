# 思い出フィギュアの ボードの うらの 板を 平らに きれいに・① の うらの ビスを シルバーに・① の 前の わくを 平らに きれいに（第4.286版）
#   まさちゃん 2026/12/14 14:28「1〜5枚目のフィギュアの背面がガタガタしていて汚いから表面をフラットに綺麗に直して！
#     2枚めの背面のビスが金色だから、周りに合わせてシルバーに綺麗に直して！ 6枚目、枠の表示がガタガタしていて汚いから表面をフラットに綺麗に直して！」
#   （1〜5枚目＝③ ロイヤルゴールデン fig4・① ロイヤルポニー fig1・② フローラルゴールド fig3・④ ロイヤルフォーチュン fig5・⑤ 幻の馬＆神様馬 fig8 の うら／6枚目＝① の 前）
#   python3 kisekae/fig/fig_back.py <もと ios/fig_assets> <出す フォルダ> [1 3 4 5 8]
#   ・もとの 大きな 形（src/figN.glb）と 作業フォルダ（out274 など）は 作業場の 作り直しで なくなった → アプリの 形（fgN.bin・fgN.json）と 絵（c・n・m と 半分の cs・ns・ms）を 直接 直す
#     （もとの フォルダは 読む だけ。出す フォルダに 書いた あと、確かめて から もとへ 写す）
#   ・うらの 板：形は もう 平らだった（板の 三角の 高さの ずれ 1.5mm 以下）。ガタガタに 見える もとは 絵（法線の 絵の ひび・色の しみ・島ごとに ちがう 金属／あらさ）。
#     → 板の 三角（うしろ 向き〈n・z < −0.95〉・板の 四角の 中・板の 高さ ±5mm・ビスの 頭 以外）を、絵の あいた 所の 小さな 四角（色 ひとつ・赤 0＝頂点の 法線）に はり直す。
#       頂点は 板の 三角 だけの 新しい 頂点（場所は 同じ・法線は まうしろ〈0, 0, −1〉）→ わく・ビスの 三角は そのまま
#   ・① の ビス：金の まるい 頭（もとの 形の 出っぱり 4こ）を 板の 面まで おしこんで 板の 色に → 第4.274版（fig_screw2.py）と 同じ まるい 頭の シルバーの ビスを 足す
#   ・① の 前の わく：fig_rim.py の 見つけ方（板の まわりの わく：わくに そって のびる 面・金色）で 三角を えらび、わくの 三角 だけの 新しい 頂点に
#     （法線：同じ 頂点で 30度 より 折れて いない わくの 面の 向きの 平均 → 断面で そろえる〈fig_rim.prof_normals：前後 5cm・25度〉・色と 金属／あらさ は ひとつ・赤 0）。
#     形（りんかく）は かえない
#   ・絵の 書き方：かえて いない 絵は もとの ファイルを そのまま 写す。かえた 劣化ありの 絵（c・cs・n・ns）は webp_yuv.py で もとの Y・U・V を そのまま 使い、
#     かえた 点（と その 2×2）だけ 作り直して 書く（ふつうに 書き直すと 書く たびに 色が ぼやける：法線の 絵で PSNR 30dB → この 書き方で 49dB）。金属／あらさ（m・ms）は 劣化なし
import json, os, shutil, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..'))
from lite_assets import pack_idx, unpack_idx      # noqa: E402
import fig_screw as FS                            # noqa: E402
import fig_screw2 as FS2                          # noqa: E402
import webp_yuv as WY                             # noqa: E402

NAME = {1: '① ロイヤルポニー', 3: '② フローラルゴールド', 4: '③ ロイヤルゴールデン', 5: '④ ロイヤルフォーチュン', 8: '⑤ 幻の馬＆神様馬'}
TEX = (('c', 2048, 'q', 75), ('n', 1024, 'q', 92), ('m', 1024, 'll', 0), ('cs', 1024, 'q', 75), ('ns', 512, 'q', 92), ('ms', 512, 'll', 0))
# ① の 前の わく（板の まわりの 内の かべ：板の 高さ ＋0.012〜0.06 で 切った 輪の いちばん 内：左右 0.6435・下 0.4393・上 0.4781〈板の まん中から〉）
RIM1 = dict(DY=0.0194, AXR=0.6435, AYR=0.4587, RP=0.08, U=(-0.022, 0.13), V=(-0.30, 0.25), VC=0.012, TOL=0.22, MINA=0.004)


def load(ad, n):
    m = json.load(open(os.path.join(ad, f'fg{n}.json')))
    raw = unpack_idx(open(os.path.join(ad, f'fg{n}.bin'), 'rb').read())
    L = m['layout']; nv, ni = m['v'], m['i']
    q = np.frombuffer(raw, np.uint16, nv * 3, L['pos'][0]).reshape(-1, 3).astype(np.float64)
    P = np.array(m['qo']) + q / 65535.0 * np.array(m['qs'])
    UV = np.frombuffer(raw, np.uint16, nv * 2, L['uv'][0]).reshape(-1, 2).astype(np.float64) / 65535.0
    N = np.frombuffer(raw, np.int8, nv * 3, L['nrm'][0]).reshape(-1, 3).astype(np.float64) / 127.0 if 'nrm' in L else None
    I = np.frombuffer(raw, np.uint32 if m['idx32'] else np.uint16, ni, L['idx'][0]).astype(np.int64).reshape(-1, 3)
    tex = {k: np.asarray(Image.open(os.path.join(ad, f'fg{n}_{k}.webp')).convert('RGB'), np.float64) / 255.0 for k, _, _, _ in TEX}
    return dict(m=m, P=P, UV=UV, N=N, I=I, tex=tex, tex0={k: v.copy() for k, v in tex.items()}, src={k: os.path.join(ad, f'fg{n}_{k}.webp') for k, _, _, _ in TEX})


def save(out, n, D):
    m = dict(D['m']); P, UV, N, I = D['P'], D['UV'], D['N'], D['I'].reshape(-1)
    lo, hi = P.min(0), P.max(0); sc = np.maximum(hi - lo, 1e-9)
    idx32 = len(P) > 65535
    parts = [('pos', np.round((P - lo) / sc * 65535).astype(np.uint16).tobytes()), ('uv', np.round(np.clip(UV, 0, 1) * 65535).astype(np.uint16).tobytes())]
    if N is not None:
        Nn = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
        parts.append(('nrm', np.clip(np.round(Nn * 127), -127, 127).astype(np.int8).tobytes()))
    parts.append(('idx', I.astype(np.uint32 if idx32 else np.uint16).tobytes()))
    lay = {}; buf = b''
    for k, b in parts:
        while len(buf) % 4: buf += b'\0'
        lay[k] = [len(buf), len(b)]; buf += b
    m.update({'v': int(len(P)), 'i': int(len(I)), 'idx32': bool(idx32), 'layout': lay, 'qo': lo.round(6).tolist(), 'qs': sc.round(6).tolist(),
              'bbox': [lo.round(4).tolist(), hi.round(4).tolist()]})
    pk = pack_idx(buf, lay['idx'][0], lay['idx'][1], len(I)) if idx32 else buf
    assert unpack_idx(pk) == buf
    open(os.path.join(out, f'fg{n}.bin'), 'wb').write(pk)
    json.dump(m, open(os.path.join(out, f'fg{n}.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    D['wrote'] = {}
    for k, size, how, q in TEX:
        new8 = (np.clip(D['tex'][k], 0, 1) * 255 + 0.5).astype(np.uint8); old8 = (D['tex0'][k] * 255 + 0.5).astype(np.uint8)
        assert new8.shape[1] == size, (k, new8.shape)
        p = os.path.join(out, f'fg{n}_{k}.webp')
        if np.array_equal(new8, old8):
            shutil.copyfile(D['src'][k], p); D['wrote'][k] = 'copy'                       # かえて いない 絵：もとの まま
        elif how == 'll':
            Image.fromarray(new8).save(p, 'WEBP', lossless=True, quality=100, method=6); D['wrote'][k] = 'lossless'
        else:
            D['wrote'][k] = WY.patch(D['src'][k], old8, new8, p, q)                          # かえた 点の 数


def face_normals(P, I):
    n = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); ar = np.linalg.norm(n, axis=1)
    return n / np.maximum(ar[:, None], 1e-15), ar * 0.5


def tex_at(img, uv):
    S = img.shape[0]
    return img[np.clip((uv[..., 1] * S).astype(int), 0, S - 1), np.clip((uv[..., 0] * S).astype(int), 0, S - 1)]


def new_spot(UV, I, extra, want):
    """絵の あいた 所の 四角（色の 絵 2048 の 点：x0, y0, 一辺）。extra＝もう 使った 四角"""
    UVc = UV[I]; occ = FS.occupied(UVc, np.ones(len(I), bool), 2048)
    for (x0, y0, b) in extra: occ[max(0, y0 - FS.PAD):y0 + b + FS.PAD, max(0, x0 - FS.PAD):x0 + b + FS.PAD] = True
    spot, Bk = FS.biggest(occ, FS.PAD)
    b = int(min(Bk, want)) // 4 * 4
    assert b >= 16, ('あいた 所が ない', Bk)
    x0, y0 = int(spot[0]) // 4 * 4 + 4, int(spot[1]) // 4 * 4 + 4
    if x0 + b > spot[0] + Bk: x0 = int(spot[0])
    if y0 + b > spot[1] + Bk: y0 = int(spot[1])
    return (x0, y0, b)


def fill(D, spot, col, nrm, mr):
    """四角 1つを 色・法線・金属／あらさ ひとつに（6まい：大きさに 合わせて）"""
    x0, y0, b = spot
    for k, val in (('c', col), ('cs', col), ('n', nrm), ('ns', nrm), ('m', mr), ('ms', mr)):
        img = D['tex'][k]; f = img.shape[0] / 2048
        a0, a1 = int(np.floor(x0 * f)), int(np.ceil((x0 + b) * f)); c0, c1 = int(np.floor(y0 * f)), int(np.ceil((y0 + b) * f))
        img[c0:c1, a0:a1] = val


def spot_uv(spot, xy, frac=0.5):
    """四角の まん中 frac の 中へ（xy の 範囲を 0〜1 に して）→ UV"""
    x0, y0, b = spot; lo, hi = xy.min(0), xy.max(0); t = (xy - lo) / np.maximum(hi - lo, 1e-9)
    m = (1 - frac) / 2
    return np.stack([(x0 + b * (m + frac * t[:, 0])) / 2048, (y0 + b * (m + frac * t[:, 1])) / 2048], 1)


def split(D, tris, UVnew, Nnew):
    """三角 tris の 頂点を その 三角 だけの 新しい 頂点に（場所は 同じ・UV と 法線は 頂点ごとの 関数の 値）"""
    P, I = D['P'], D['I']
    vs, inv = np.unique(I[tris].ravel(), return_inverse=True)
    base = len(P)
    D['P'] = np.concatenate([P, P[vs]])
    D['UV'] = np.concatenate([D['UV'], UVnew(P[vs])])
    N = D['N'] if D['N'] is not None else np.zeros_like(P)
    D['N'] = np.concatenate([N, Nnew(P[vs], vs)])
    I2 = I.copy(); I2[tris] = (base + inv).reshape(-1, 3); D['I'] = I2
    return vs


def screws_of(D, zp, rect):
    """うらの 板より うしろへ 出た かたまり（ビスの 頭）4こ：まん中・半径"""
    P, I = D['P'], D['I']; fn, ar = face_normals(P, I); C = P[I].mean(1)
    cx, cy, hw, hh = rect
    ins = (np.abs(C[:, 0] - cx) < hw) & (np.abs(C[:, 1] - cy) < hh)
    cand = ins & (C[:, 2] < zp - 0.002) & (C[:, 2] > zp - 0.08)
    cl = FS2.clusters(C[cand, :2], ar[cand])
    out = []
    for wsum, cen, q in cl:
        tq = np.nonzero(cand)[0][q]; vv = np.unique(I[tq])
        R = float(np.percentile(np.hypot(P[vv, 0] - cen[0], P[vv, 1] - cen[1]), 95))
        if R > 0.09 or len(tq) < 8: continue        # わくの はし など（小さい／大きい）
        out.append(dict(c=cen, R=R, tris=tq, depth=float(zp - C[tq, 2].min())))
    out.sort(key=lambda s: -len(s['tris']))
    return out[:4]


def back_plate(D, n, info):
    P, I = D['P'], D['I']; fn, ar = face_normals(P, I); C = P[I].mean(1)
    bd = D['m']['board']; cx, cy, cz = bd['c']; hw, hh = bd['w'] / 2, bd['h'] / 2
    ins = (np.abs(C[:, 0] - cx) < hw) & (np.abs(C[:, 1] - cy) < hh)
    lum = tex_at(D['tex']['c'], D['UV'][I].mean(1)) @ [0.299, 0.587, 0.114]
    dark = ins & (fn[:, 2] < -0.95) & (C[:, 2] < cz) & (lum < 0.2)
    zp = float(np.median(C[dark, 2]))
    sc = screws_of(D, zp, (cx, cy, hw, hh))
    near = np.zeros(len(I), bool)
    for s in sc: near |= np.hypot(C[:, 0] - s['c'][0], C[:, 1] - s['c'][1]) < s['R'] * 1.15
    # 板の 三角：うしろ 向き・板の 四角（板の 輪かくの 少し 外まで：角の 丸みの 平らな 所も）・板の 高さ ±5mm・ビスの 頭は 入れない
    xy = C[dark, :2]; lo, hi = np.percentile(xy, 0.2, 0) - 0.03, np.percentile(xy, 99.8, 0) + 0.03
    box = (C[:, 0] > lo[0]) & (C[:, 0] < hi[0]) & (C[:, 1] > lo[1]) & (C[:, 1] < hi[1])
    cl3 = tex_at(D['tex']['c'], D['UV'][I]).reshape(-1, 3, 3); cmed = np.median(cl3, 1)
    mx, mn = cmed.max(1), cmed.min(1)
    gold = (mx > 0.35) & ((mx - mn) > 0.25 * mx)                    # わくの 金・紫（板では ない）
    silver = (mx > 0.4) & ((mx - mn) < 0.12 * mx)                   # ビスの 頭（銀の 絵：② の ビスは 板の 高さの 平らな 所も ある）
    # ビスの まわりの 板も（もとの ひび・金の ねもとの 輪が のこらない ように）：銀の 絵の 所と ビスの 頭（うしろへ 出た 形・ななめの 面）は 入れない
    plate = box & (fn[:, 2] < -0.95) & (np.abs(C[:, 2] - zp) < 0.005) & ~silver & ~(gold & ~ins)
    pt = np.nonzero(plate)[0]
    # 板の 色（もとの 板の 点の まん中：ひび・しみ を のぞく）・金属／あらさ
    S = D['tex']['c'].shape[0]; uvs = D['UV'][I[pt]].mean(1)
    pc = np.median(tex_at(D['tex']['c'], uvs), 0); pm = np.median(tex_at(D['tex']['m'], uvs), 0)
    pc = np.clip(pc, 0.06, 0.16)                                    # 黒の 板（少し 明るい 黒：のっぺり しすぎない）
    rough = float(np.clip(pm[1], 0.35, 0.6)); metal = float(np.clip(pm[2], 0.0, 0.15))
    return dict(zp=zp, plate=pt, screws=sc, col=pc, rough=rough, metal=metal)


def fix_back(D, n, info):
    bp = back_plate(D, n, info)
    P, I = D['P'], D['I']; C = P[I].mean(1)
    extra = []
    if n == 1:
        # 金の まるい 頭（もとの 形）→ 板の 面まで おしこむ・その 三角も 板の 色へ
        zp = bp['zp']; add = []
        for s in bp['screws']:
            cx_, cy_ = s['c']; dv = np.hypot(P[:, 0] - cx_, P[:, 1] - cy_)
            mv = (dv < s['R'] * 1.3) & (P[:, 2] < zp - 1e-4); P[mv, 2] = zp
            tri = np.nonzero((np.hypot(C[:, 0] - cx_, C[:, 1] - cy_) < s['R'] * 1.35) & np.isin(I, np.nonzero(mv)[0]).any(1))[0]
            add.append(tri); s['moved'] = int(mv.sum()); s['old'] = int(len(tri))
        bp['plate'] = np.unique(np.concatenate([bp['plate']] + add))
    spot = new_spot(D['UV'], D['I'], extra, 48); extra.append(spot)
    fill(D, spot, bp['col'], (0.5, 0.5, 0.0), (0.0, bp['rough'], bp['metal']))
    pt = bp['plate']
    split(D, pt, lambda Q: spot_uv(spot, Q[:, :2], 0.5), lambda Q, vs: np.tile([0.0, 0.0, -1.0], (len(Q), 1)))
    info['back'] = dict(z=round(bp['zp'], 4), tris=int(len(pt)), col=[round(float(v), 3) for v in bp['col']], rough=round(bp['rough'], 3), metal=round(bp['metal'], 3),
                        spot=list(spot), screws=[dict(c=[round(float(v), 3) for v in s['c']], R=round(s['R'], 4)) for s in bp['screws']])
    if n == 1:
        # まるい 頭の シルバーの ビス（fig_screw2.py と 同じ 形・絵）
        Rm = float(np.median([s['R'] for s in bp['screws']])) * 0.9
        sp2 = new_spot(D['UV'], D['I'], extra, 96); extra.append(sp2)
        Vn, Nn, Tn, UVn, rho = FS2.dome((0, 0), 1.0, 0.0, FS2.HR)
        x0, y0, b = sp2
        for s in bp['screws']:
            cx_, cy_ = s['c']; nb = len(D['P'])
            Vd = np.stack([cx_ + Vn[:, 0] * Rm, cy_ + Vn[:, 1] * Rm, bp['zp'] + 0.0008 + Vn[:, 2] * Rm], 1)
            uvd = np.stack([(x0 + (UVn[:, 0] * 0.5 + 0.5) * b) / 2048, (y0 + (UVn[:, 1] * 0.5 + 0.5) * b) / 2048], 1)
            D['P'] = np.concatenate([D['P'], Vd]); D['UV'] = np.concatenate([D['UV'], uvd]); D['N'] = np.concatenate([D['N'], Nn])
            D['I'] = np.concatenate([D['I'], Tn + nb])
        FS2.paint(D['tex']['c'], D['tex']['n'], D['tex']['m'], (x0, y0), b, rho)
        FS2.paint(D['tex']['cs'], D['tex']['ns'], D['tex']['ms'], (x0, y0), b, rho)
        info['screw'] = dict(R=round(Rm, 4), spot=list(sp2))
    return extra


def fix_rim1(D, info, extra):
    """① の 前の わく：fig_rim.py の 見つけ方 → わくの 三角 だけの 頂点（断面で そろえた 法線・金 ひとつ）"""
    import fig_rim as FR
    P, I = D['P'], D['I']; bd = D['m']['board']
    p = dict(RIM1); B = dict(cx=bd['c'][0], cy=bd['c'][1] + p['DY'], cz=bd['c'][2], RP=p['RP'])
    B['AX'], B['AY'] = p['AXR'] - p['RP'], p['AYR'] - p['RP']; p['UIN'] = 0.0
    Dd = dict(V=P.astype(np.float32), T=I.astype(np.int32), UVc=D['UV'][I].astype(np.float32))
    sel, fn, area, _ = FR.select(Dd, B, p, D['tex']['c'])
    # 金色 だけ（青い リボン・白い 大理石・暗い 板は 入れない）
    cm = np.median(tex_at(D['tex']['c'], D['UV'][I]).reshape(-1, 3, 3), 1); mx, mn = cm.max(1), cm.min(1)
    hue_gold = (cm[:, 0] >= cm[:, 1]) & (cm[:, 1] >= cm[:, 2] * 0.9) & ((mx - mn) > 0.3 * mx) & (mx > 0.3)
    sel = sel & hue_gold
    ts = np.nonzero(sel)[0]
    # 頂点の 法線：同じ 頂点で 30度 より 折れて いない わくの 面（面積の 重み）
    fq, aq = fn[ts], area[ts]; cos30 = np.cos(np.radians(30.0))
    corner_n = np.zeros((len(ts), 3, 3))
    from collections import defaultdict
    by_v = defaultdict(list)
    for i, t in enumerate(ts):
        for k in range(3): by_v[int(I[t, k])].append(i)
    for v, lst in by_v.items():
        L = np.array(lst); F = fq[L]; A = aq[L]
        dots = F @ F.T
        for a_, i in enumerate(L):
            ok = dots[a_] > cos30; nn = (F[ok] * A[ok, None]).sum(0); nn /= max(np.linalg.norm(nn), 1e-12)
            k = int(np.nonzero(I[ts[i]] == v)[0][0]); corner_n[i, k] = nn
    # 角ごとの 新しい 頂点（同じ 頂点・同じ 向き は まとめる）
    spot = new_spot(D['UV'], D['I'], extra, 48); extra.append(spot)
    ci = I[ts].ravel(); cn = corner_n.reshape(-1, 3); key = np.c_[ci, np.round(cn * 2000).astype(np.int64)]
    uk, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    inv = inv.reshape(-1)
    base = len(D['P']); Pv = D['P'][ci[first]]
    D['P'] = np.concatenate([D['P'], Pv]); D['UV'] = np.concatenate([D['UV'], spot_uv(spot, Pv[:, :2], 0.5)])
    D['N'] = np.concatenate([D['N'], cn[first]])
    I2 = D['I'].copy(); I2[ts] = (base + inv).reshape(-1, 3); D['I'] = I2
    # 断面で そろえる（わくに そって 前後 5cm・25度：りんかくの 段は 分けた まま）
    Dd2 = dict(V=D['P'].astype(np.float32), T=D['I'].astype(np.int32), N=D['N'].astype(np.float32))
    fn2, ar2 = face_normals(D['P'], D['I'])
    done, nv = FR.prof_normals(Dd2, ts, B, fn2, ar2, ANG=25.0)
    newv = np.arange(base, len(D['P'])); D['N'][newv] = Dd2['N'].astype(np.float64)[newv]
    # 色・金属／あらさ：わくの もとの 点の まん中
    uvs = (Dd['UVc'][ts].astype(np.float64)).mean(1)
    gc = np.median(tex_at(D['tex']['c'], uvs), 0); gm = np.median(tex_at(D['tex']['m'], uvs), 0)
    fill(D, spot, gc, (0.5, 0.5, 1.0), (0.0, float(gm[1]), float(gm[2])))
    info['rim'] = dict(tris=int(len(ts)), verts=int(len(first)), prof=[int(done), int(nv)], col=[round(float(v), 3) for v in gc], mr=[0.0, round(float(gm[1]), 3), round(float(gm[2]), 3)], spot=list(spot))


def run(src, out, ns):
    os.makedirs(out, exist_ok=True); allinfo = {}
    for n in ns:
        D = load(src, n); info = dict(n=n, v0=int(len(D['P'])), f0=int(len(D['I'])))
        extra = fix_back(D, n, info)
        if n == 1: fix_rim1(D, info, extra)
        # 足した 四角（色の 絵 2048 の 点：x0・y0・一辺）：ためし（test_v263〜test_v275・test_v286）が「赤 0 は 金の わく だけ」などを 数える とき のぞく
        D['m']['p286'] = {k: list(map(int, info[k]['spot'])) for k in ('back', 'screw', 'rim') if k in info}
        save(out, n, D); info.update(v=int(len(D['P'])), f=int(len(D['I'])), wrote=D['wrote'])
        allinfo[n] = info; print(NAME[n], json.dumps(info, ensure_ascii=False))
    json.dump(allinfo, open(os.path.join(out, 'fig_back.json'), 'w'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    AV = [a for a in sys.argv[1:] if not a.startswith('--')]
    run(os.path.abspath(AV[0]), os.path.abspath(AV[1]), [int(a) for a in AV[2:]] or [1, 3, 4, 5, 8])
