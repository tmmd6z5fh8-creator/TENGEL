# 第4.265版（2026.12.06-1）の テスト：思い出フィギュア ③（fig3＝アプリの ② フローラルゴールド）の ボードの わくを 新しい 形に ／
#   ①（fig1＝アプリの ① ロイヤルポニー）の 茶色い 子の 右目（金の 柱の そば）
#   まさちゃん 2026/12/06 00:04「一枚目、赤線のところやっぱりガタガタしてる！フラットに綺麗にして！ 二枚目、赤丸の目の線が変に入ってる！直して！」
#   ① 道具：kisekae/fig/fig3_fix.py の ④（--shell）・kisekae/fig/fig1_eye.py・README（8）
#   ② fig3（アプリに 入る 軽い 版 と もとの 画質）：わくは 新しい 形（角の 丸い 四角 × 断面：頂点は 形の 上・頂点の 法線は 形の 向き）・
#      わくの 面の 上に もとの わくの 皮（金色の でこぼこ）が のこって いない・金の 色の 場所（48×48）は ひとつの 色・頂点の 法線（赤 0）・金属
#   ③ fig1：茶色い 子の 顔の 線は 4本（目 2・まゆ 2：右目の 2本の 足・目の はしの 茶色い 点 なし）・右目は 左目を 顔の まん中の 面で うつした 形・
#      右目の まわりは 法線の 絵で 光らせる（赤 1）・法線の 絵が なめらか（頂点の 法線の まっすぐな すじ なし）
#   python3 test_v265.py    （ios/fig_assets が ない とき〈CI〉は ① だけ）
import json, os, sys
import numpy as np
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
sys.path.insert(0, W); sys.path.insert(0, os.path.join(W, 'kisekae')); sys.path.insert(0, os.path.join(W, 'kisekae', 'fig'))
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c:
        fails.append(label)


def done():
    print('\nぜんぶ OK' if not fails else f'\n❌ {len(fails)}こ：' + ' / '.join(fails))
    sys.exit(1 if fails else 0)


print('■ ① 道具')
f3 = open('kisekae/fig/fig3_fix.py', encoding='utf8').read(); fe = open('kisekae/fig/fig1_eye.py', encoding='utf8').read()
check('def shell(base):' in f3 and 'def frame_mesh():' in f3 and "if '--shell' in sys.argv:" in f3 and "board(BASE); shell(BASE)" in f3
      and "SH = dict(V0=-0.004, V1=0.020, EPS=0.0003, MB=0.008, IN=0.002, K=32, B=48)" in f3,
      'fig3_fix.py：④ わくを 新しい 形に 入れかえる（--shell：第4.264版の 出来上がりから）')
check('def plane(pos, cov, col0, ST):' in fe and 'def mirror_alpha(P, ex, ey, SUB=4):' in fe and 'def harmonic(P, val, known, k=8):' in fe and 'def smooth_n(ty, tx, wt):' in fe
      and "RA, FW = 0.030, 0.008" in fe,
      'fig1_eye.py：顔の まん中の 面・左目を うつす・まわりの 肌を ラプラスで・法線を 3Dで ぼかす')
rd = open('kisekae/fig/README.md', encoding='utf8').read()
check('8. **第4.265版：③ の わくを 新しい 形に・① の 茶色い 子の 右目**' in rd and 'python3 kisekae/fig/fig3_fix.py <作業フォルダ> out264 out265 --shell' in rd
      and 'python3 kisekae/fig/fig1_eye.py <作業フォルダ> out264 out265' in rd, 'kisekae/fig/README.md：作り直しの 手順（8）')

from assets_dir import adir
FULL = os.path.join(W, 'ios', 'fig_assets')
if not os.path.isfile(os.path.join(FULL, 'fg1.json')):
    print('※ 思い出フィギュアの 形と 絵（ios/fig_assets）が ないので ① だけ'); done()
LITE = adir('fig_assets')
import lite_assets as LA
import fig_prep as FP
import fig3_fix as F3
from PIL import Image
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
LW = np.array([0.299, 0.587, 0.114])
LIB = FP.lib()


def load(d, n):
    m = json.load(open(os.path.join(d, f'fg{n}.json'), encoding='utf8')); raw = LA.unpack_idx(open(os.path.join(d, f'fg{n}.bin'), 'rb').read())
    L = m['layout']; v, i = m['v'], m['i']
    P = np.array(m['qo']) + np.frombuffer(raw, np.uint16, v * 3, L['pos'][0]).reshape(-1, 3) / 65535.0 * np.array(m['qs'])
    UV = np.frombuffer(raw, np.uint16, v * 2, L['uv'][0]).reshape(-1, 2) / 65535.0
    N = np.frombuffer(raw, np.int8, v * 3, L['nrm'][0]).reshape(-1, 3) / 127.0 if 'nrm' in L else None
    I = np.frombuffer(raw, np.uint32 if m.get('idx32') else np.uint16, i, L['idx'][0]).reshape(-1, 3).astype(np.int64)
    return m, P, UV, N, I


def img(d, name):
    return np.asarray(Image.open(os.path.join(d, name)).convert('RGB'), np.float32) / 255


def texpos(P, UV, I, S):
    T = I.astype(np.int32); pos, cov = FP.mesh_pos(LIB, P, T, UV[I], S)
    return pos, cov


def comps(P, rad):
    pr = cKDTree(P).query_pairs(rad, output_type='ndarray')
    return connected_components(coo_matrix((np.ones(len(pr)), (pr[:, 0], pr[:, 1])), shape=(len(P), len(P))), directed=False)[1]


print('■ ② fig3（② フローラルゴールド）の わく')
for tag, d in (('軽い 版', LITE), ('もとの 画質', FULL)):
    m3, P3, UV3, N3, I3 = load(d, 3)
    check(m3['v'] == 163196 and m3['i'] == 449193 and N3 is not None and m3['board'] ==      # 第4.286版：頂点 162502 → 163196（うらの 板：test_v286）
          {'c': [0.0011, 1.2071, -0.1695], 'w': 1.3, 'h': 0.87},
          f"{tag}：fg3 の 頂点 {m3['v']}・三角 {m3['i'] // 3}（前は 147850：もとの わくの 皮 4191 を消して 新しい わく 6072）・ボードの 板は 前と 同じ 場所")
    bd = m3['board']; F3.BD.update(cxb=bd['c'][0], cyb=bd['c'][1], czb=bd['c'][2], hw=bd['w'] / 2, hh=bd['h'] / 2)
    F3.BD['AX'], F3.BD['AY'] = F3.BD['hw'] + F3.UIN - F3.RP, F3.BD['hh'] + F3.UIN - F3.RP
    c3, mr3 = img(d, 'fg3_c.webp'), img(d, 'fg3_m.webp'); S2 = c3.shape[0]
    # 新しい わくの 頂点：UV が 金の 場所（48×48）の 中
    up, g = F3.sdf(P3); vz = P3[:, 2] - F3.BD['czb']
    pu, pv, nu, nv, dist = F3.nearest_prof(up, vz)
    n3 = np.stack([nu * g[:, 0], nu * g[:, 1], nv], 1); n3 /= np.maximum(np.linalg.norm(n3, axis=1, keepdims=True), 1e-12)
    box = (np.abs(P3[:, 0] - F3.BD['cxb']) < F3.BD['hw'] + 0.25) & (np.abs(P3[:, 1] - F3.BD['cyb']) < F3.BD['hh'] + 0.25)
    # 金の 場所：新しい わくの UV の 範囲（どの 頂点も 同じ 小さな 四角の 中）
    on = box & (dist < 0.0006) & (vz > -0.006)
    uc0 = np.median(UV3[on], 0)                                   # 金の 場所の まん中（新しい わくの UV は ぜんぶ この 48×48 の 中）
    sh = on & (np.abs(UV3 - uc0) < 24 / 2048).all(1)
    u0, u1 = UV3[sh, 0].min(), UV3[sh, 0].max(); v0, v1 = UV3[sh, 1].min(), UV3[sh, 1].max()
    ag = (N3[sh] * n3[sh]).sum(1) / np.linalg.norm(N3[sh], axis=1)
    check(sh.sum() >= 3000 and (u1 - u0) * S2 < 48 and (v1 - v0) * S2 < 48 and dist[sh].max() < 0.0006 and ag.min() > 0.999,
          f'{tag}：新しい わくの 頂点 {int(sh.sum())}こ は 形の 上（ずれ 最大 {dist[sh].max():.5f}）・頂点の 法線は 形の 向き（いちばん ずれて {np.degrees(np.arccos(min(1, ag.min()))):.2f}°）・UV は 金の 場所の 中（{(u1 - u0) * S2:.0f}×{(v1 - v0) * S2:.0f} 点）')
    # わくの 面の 上（形から 0.0015 の 中）に ある 頂点は ぜんぶ 新しい わく（もとの わくの 皮・ふれて いた 花や 葉は 形の 内へ）
    surf = box & (dist < 0.0015) & (vz > 0.002) & (up > -0.002) & (up < F3.WT + 0.002)
    other = surf & ~sh
    check(int(other.sum()) == 0, f'{tag}：わくの 面の 上に 新しい わく 以外の 頂点 {int(other.sum())}こ（もとの わくの 皮〈金色の でこぼこ〉が のこっていない）')
    # もとの わくの 皮 だった 所：わくの まわり 0.008 の 中で 形の 外に ある 金属の 三角 が ない
    uc = UV3[I3].mean(1); S1 = mr3.shape[0]
    met = mr3[np.clip((uc[:, 1] * S1).astype(int), 0, S1 - 1), np.clip((uc[:, 0] * S1).astype(int), 0, S1 - 1), 2] > 0.5
    shT = sh[I3].all(1)
    outside = (dist > 0.0015) & ~F3.solid(up, vz) & box & (vz > 0.002) & (up > -0.006) & (up < F3.WT + 0.008) & (vz < F3.VT + 0.008)
    bumps = met & ~shT & outside[I3].all(1)
    check(int(bumps.sum()) <= 30, f'{tag}：わくの すぐ 外（0.008の 中）の 金属の 三角 {int(bumps.sum())}こ（前は もとの わくの 皮の でこぼこ）')
    # 金の 場所の 色・金属／あらさ（どの 大きさの 絵でも）
    for nm, S_ in (('c', 0), ('cs', 0), ('m', 1), ('ms', 1)):
        a = img(d, f'fg3_{nm}.webp'); SS = a.shape[0]
        x0, x1, y0, y1 = int(u0 * SS) + 1, int(np.ceil(u1 * SS)) - 1, int(v0 * SS) + 1, int(np.ceil(v1 * SS)) - 1
        q = a[y0:y1 + 1, x0:x1 + 1].reshape(-1, 3)
        if S_ == 0:
            ok_ = q.std(0).max() < 0.02 and abs(q[:, 0].mean() - 0.776) < 0.03 and abs(q[:, 1].mean() - 0.569) < 0.03 and q[:, 2].mean() < 0.1
            lab = f'色 {np.round(q.mean(0) * 255).astype(int).tolist()}'
        else:
            ok_ = q[:, 0].max() < 0.03 and q[:, 2].min() > 0.85 and q.std(0).max() < 0.02
            lab = f'赤（法線）{q[:, 0].max():.2f}・あらさ {q[:, 1].mean():.2f}・金属 {q[:, 2].min():.2f}'
        check(ok_, f'{tag}：fg3_{nm}.webp の 金の 場所（{len(q)} 点）：{lab}')

print('■ ③ fig1（① ロイヤルポニー）の 茶色い 子の 右目')
HEAD = np.array([-0.80, 0.93, 0.10])
for tag, d in (('軽い 版', LITE), ('もとの 画質', FULL)):
    m1, P1, UV1, N1, I1 = load(d, 1)
    # 第4.288版：うらの 板の ふちを 線で 切った 三角（1つに つき 2つ ふえる：fg1.json の p288.cut）
    check(m1['i'] == 249120 + 6 * int(m1.get('p288', {}).get('cut', 0)) and N1 is not None, f"{tag}：fg1 の 形（三角 {m1['i'] // 3}：第4.286版で うらの ビス 4こ × 760 を 足した・第4.288版で うらの 板の ふちを 切った・頂点の 法線 あり）")
    c1 = img(d, 'fg1_c.webp'); S = c1.shape[0]
    pos, cov = texpos(P1, UV1, I1, S)
    msk = cov & (np.linalg.norm(pos - HEAD, axis=2) < 0.24)
    ys, xs = np.nonzero(msk); P = pos[ys, xs]; L = c1[ys, xs] @ LW
    dark = L < 0.16; light = L > 0.42
    di = np.nonzero(dark)[0]; lab = comps(P[di], 0.0032)
    tr = cKDTree(P); ST = []
    for j in range(lab.max() + 1):
        q = di[lab == j]
        if len(q) < 10: continue
        rs = np.unique(np.concatenate(tr.query_ball_point(P[q], 0.012))); rs = rs[~dark[rs]]
        if (light[rs].mean() if len(rs) else 0) >= 0.5: ST.append(P[q])
    cen = {k: np.array(v) for k, v in (('eyeL', (-0.825, 0.851, 0.169)), ('browL', (-0.853, 0.909, 0.143)), ('browR', (-0.730, 0.935, 0.064)), ('eyeR', (-0.693, 0.883, 0.073)))}
    got = {k: min(ST, key=lambda s: np.linalg.norm(s.mean(0) - c)) for k, c in cen.items()} if ST else {}
    found = bool(ST) and all(np.linalg.norm(got[k].mean(0) - c) < 0.02 for k, c in cen.items())
    near = [s for s in ST if np.linalg.norm(s.mean(0) - cen['eyeR']) < 0.05 and not any(s is got[k] for k in got)] if found else []
    check(found and not near, f'{tag}：茶色い 子の 顔の 線（目 2・まゆ 2）が ある・右目の まわり 5cm に ほかの 線の かたまり {len(near)}こ')
    if not found: continue
    # 右目の 線：1つの かたまり（2本の 足 なし）・まわり 0.025 に ほかの 暗い 点 なし
    R = got['eyeR']; dR = cKDTree(R).query(P, k=1)[0]
    extra = (L < 0.3) & (dR > 0.003) & (dR < 0.025) & (cKDTree(got['browR']).query(P, k=1)[0] > 0.004)      # 目の はしの 茶色い 点（明るさ 0.2）も 数える
    check(int(extra.sum()) == 0 and comps(R, 0.0032).max() == 0, f'{tag}：右目の 線は 1つの かたまり・まわり 2.5cm に ほかの 暗い 点 {int(extra.sum())}こ（目の はしの 茶色い 点・2本の 足 なし）')
    # 右目 ＝ 左目を 顔の まん中の 面で うつした 形（面は fig1_eye.py と 同じ 作り方：顔の 肌の 点を 鏡に うつして 合わせる・おたがいの 点の 近さ）
    import fig1_eye as FE
    n, dpl, _ = FE.plane(pos, cov, c1, got)
    Lm = FE.refl(got['eyeL'], n, dpl)
    d1 = cKDTree(R).query(Lm, k=1)[0]; d2 = cKDTree(Lm).query(R, k=1)[0]
    check(np.percentile(d1, 90) < 0.005 and np.percentile(d2, 90) < 0.005,
          f'{tag}：右目は 左目を うつした 形（うつした 左目 → 右目 90% が {np.percentile(d1, 90):.4f}・右目 → うつした 左目 90% が {np.percentile(d2, 90):.4f} の 中）')
    # 光り方：右目の まわり（2cm）は 法線の 絵（赤 1）・法線の 絵が なめらか
    mr1 = img(d, 'fg1_m.webp'); n1 = img(d, 'fg1_n.webp'); S1 = mr1.shape[0]
    p1, cv1 = texpos(P1, UV1, I1, S1)
    zm = cv1 & (cKDTree(R).query(p1.reshape(-1, 3), k=1)[0].reshape(S1, S1) < 0.02)
    zy, zx = np.nonzero(zm); NN = n1[zy, zx] * 2 - 1; NN /= np.maximum(np.linalg.norm(NN, axis=1, keepdims=True), 1e-9)
    trz = cKDTree(p1[zy, zx]); dd, ii = trz.query(p1[zy, zx], k=12, distance_upper_bound=0.004)
    okk = np.isfinite(dd); ii = np.where(okk, ii, 0)
    avg = (NN[ii] * okk[..., None]).sum(1); avg /= np.maximum(np.linalg.norm(avg, axis=1, keepdims=True), 1e-9)
    ang = np.degrees(np.arccos(np.clip((avg * NN).sum(1), -1, 1)))
    check(mr1[zy, zx, 0].min() > 0.97 and np.percentile(ang, 99) < 4.0,
          f'{tag}：右目の まわり（{len(zy)} 点）は 法線の 絵で 光る（赤 {mr1[zy, zx, 0].min():.2f} 〜）・法線の 絵が なめらか（となりとの ちがい 99% が {np.percentile(ang, 99):.1f}° の 中）')
done()
