#!/usr/bin/env python3
"""トレーニングセンターの 馬（4段階目 s4・5段階目 s5）の しっぽに 残って いた「体の 色」の 直し
   （第4.322版・まさちゃん 2026/12/29 00:42「直して！」＝4段階目の 馬の しっぽの 内がわに 小さい オレンジの 所が ある）

   わけ：s4 の 形（tc_horse_bk_brown_s4.bin：5色とも 同じ 形・同じ 絵の 貼り方）は、しっぽの 内がわ（足の 方を 向いた 所・高さ 0.6〜0.88）の 小さい 面が、
     色の 絵で「体の 色」で ぬられて いる。茶と ぶちは こい 茶の しっぽに オレンジの 点・肌色は クリーム色の しっぽに 肌色の 点に 見えた（黒と 白は ほとんど 見えない が 同じ 所に ある）。
     s5 は 同じ ような 細い すじが 折り目に 1本（茶＝オレンジ・ぶち＝白）。s1〜s3 には ない（s3 の しっぽの つけ根の オレンジは おしりの 面 ＝ 体の 色で 正しい）。
   直し：その 所を、すぐ まわりの しっぽの 毛の 色に ぬり直す。
     ・どの 点か は 茶の 絵で 決める（5色とも 同じ 所）：しっぽの 面・箱（BOX）の 中・毛の 色（D）から 体の オレンジ（B）への 線の 上で 体の 方へ 進んだ 点（t > T0）と、肌色の 絵で 毛の 色から はなれた 点（にじんだ 影）
     ・ぬる 色＝形の 上で すぐ となりの（向きも 近い）しっぽの 毛の 点 24こ の 平均（色ごとに その 馬の 毛の 色 ＝ さかいが 見えない）
     ・絵の 島の まわり（形に 使わない 所）も 同じ 色で うめる（遠くから 見た とき＝小さく した 絵に 前の 色が にじまない）
     ・箱の そと・ほかの 面は 1点も かえない（書く ときの 圧縮の ゆれ だけ）
   もとの 絵（ios/tc_assets/tc_c_<色>_s4.webp・_s5.webp と tc_horse_bk_<色>_s4.json・_s5.json）は **読む だけ**（上書きしない・消さない）。
   新しく 作る もの：tc_c_<色>_s4v2.webp・_s5v2.webp（WebP quality 75・method 6：アプリの ほかの 色の 絵〈lite_assets.py〉と 同じ）と
     tc_horse_bk_<色>_s4v2.json・_s5v2.json（絵の 名前 だけ かえた もの。形 .bin と 法線の 絵は 今までの ものを 指す）。アプリは …v2 を 読む（tc/tc_app.js の HFIX）・
     前の .json と 絵は アプリに 入れない（assets_dir.superseded：2段目〈mane_fix.py〉と 同じ きまり）

   使い方：python3 kisekae/tc/tail_fix.py [出す フォルダ（なければ ios/tc_assets）] [--check]
     同じ 入力からは いつも 同じ 絵が できる。出す 先に もう ある ときは 絵の 中身（画素）が 同じか たしかめる だけ（ちがえば 止まる：上書きしない）。--check は 作らないで くらべる だけ
"""
import io, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
from scipy.spatial import cKDTree

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)
import assets_dir

COLORS = ('brown', 'black', 'white', 'hada', 'madara')
SUF = 'v2'
# しっぽの 上の 箱（形の 座標：x＝前・y＝上・z＝横）と、直す 点の 数の はんい（形や 絵が かわったら 止める）
BOX = {4: ((-1.290, 0.590, -0.070), (-1.160, 0.890, 0.070)), 5: ((-1.410, 0.615, -0.130), (-1.280, 0.865, -0.080))}
WANT = {4: (4000, 14000), 5: (700, 3500)}
T0, R0, HD, GROW, PAD, KN, NW = 0.12, 60.0, 26.0, 2, 14, 24, 0.04      # 体の 方へ 進んだ 割合・線からの はなれ・肌色の 絵で 毛の 色からの はなれ・広げる 点・島の まわりを うめる 点・平均する 点の 数・向きの 重み


def load(color, st, root):
    m = json.load(open(os.path.join(root, f'tc_horse_bk_{color}_s{st}.json'), encoding='utf8'))
    raw = open(os.path.join(root, m.get('bin') or f'tc_horse_bk_{color}_s{st}.bin'), 'rb').read()
    assert raw[:4] != b'TGIZ' and not m.get('idx32'), 'もとの 形（ios/tc_assets）を 読む こと'
    L, nv = m['layout'], m['v']
    f = lambda k, t, c: np.frombuffer(raw, t, nv * c, L[k][0]).reshape(nv, c)
    g = dict(pos=f('pos', '<f4', 3).astype(np.float64), nrm=f('nrm', np.int8, 4)[:, :3].astype(np.float64) / 127, uv=f('uv', '<u2', 2).astype(np.float64) / 65535.0, bone=f('bone', np.uint8, 1)[:, 0].astype(int),
             idx=np.frombuffer(raw, '<u2', m['i'], L['idx'][0]).reshape(-1, 3).astype(np.int64))
    return m, g, np.asarray(Image.open(os.path.join(root, m['tex'])).convert('RGB')).astype(np.float64)


def raster(g, tris, W, H):
    """三角を 絵の 上に ぬる → どの 点が 形に 使われるか・その 点の 形の 上の 場所・向き"""
    cov = np.zeros((H, W), bool); P = np.zeros((H, W, 3), np.float32); N = np.zeros((H, W, 3), np.float32)
    uv, idx, pos, nrm = g['uv'], g['idx'], g['pos'], g['nrm']
    for t in tris:
        p = uv[idx[t]] * [W, H]
        x0, x1 = int(max(0, np.floor(p[:, 0].min()))), int(min(W - 1, np.ceil(p[:, 0].max())))
        y0, y1 = int(max(0, np.floor(p[:, 1].min()))), int(min(H - 1, np.ceil(p[:, 1].max())))
        d = (p[1, 1] - p[2, 1]) * (p[0, 0] - p[2, 0]) + (p[2, 0] - p[1, 0]) * (p[0, 1] - p[2, 1])
        if abs(d) < 1e-12 or x1 < x0 or y1 < y0:
            continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        a = ((p[1, 1] - p[2, 1]) * (gx - p[2, 0]) + (p[2, 0] - p[1, 0]) * (gy - p[2, 1])) / d
        b = ((p[2, 1] - p[0, 1]) * (gx - p[2, 0]) + (p[0, 0] - p[2, 0]) * (gy - p[2, 1])) / d
        c = 1 - a - b; e = -0.75 / max(1.0, np.sqrt(abs(d))); m = (a >= e) & (b >= e) & (c >= e)      # ふちは 少し 広く（となりの 点と まざる 分）
        if not m.any():
            continue
        ys, xs = np.nonzero(m); w = np.stack([a[m], b[m], c[m]], 1); i = idx[t]
        cov[y0 + ys, x0 + xs] = True; P[y0 + ys, x0 + xs] = w @ pos[i]; N[y0 + ys, x0 + xs] = w @ nrm[i]
    return cov, P, N


def plan(st, root):
    """茶と 肌色の 絵から：直す 点（mask）・色を もらう 点の 番号（src：点ごとに KN こ）・うめる まわりの 点（pad → どの 点から）"""
    m, g, tb = load('brown', st, root); H, W = tb.shape[:2]
    _m, _g, th = load('hada', st, root)
    tb_ = [i for i, b in enumerate(m['bones']) if b['name'].startswith('tail')]
    tail = np.isin(g['bone'][g['idx']], tb_).all(1); lo, hi = np.array(BOX[st][0]), np.array(BOX[st][1])
    near = ((g['pos'][g['idx']] >= lo - 0.25) & (g['pos'][g['idx']] <= hi + 0.25)).all(axis=(1, 2))
    cov, P, N = raster(g, np.where(tail & near)[0], W, H)
    rest, _p, _n = raster(g, np.where(~(tail & near))[0], W, H)
    V = tb.max(2); sat = (V - tb.min(2)) / np.maximum(V, 1)
    D = np.median(tb[cov & (V < 95)], axis=0); B = np.median(tb[rest & (V > 150) & (sat > 0.5)], axis=0); ax = B - D      # 茶の 絵の 毛の 色・体の 色
    t = np.clip(((tb - D) @ ax) / float(ax @ ax), 0, 1); res = np.linalg.norm(tb - (D + t[..., None] * ax), axis=2)
    inbox = cov & (P >= lo).all(2) & (P <= hi).all(2)
    hair = np.median(th[cov & (t < 0.05) & (res < 20)], axis=0)
    body = inbox & (t > T0) & (res < R0)                                                      # 体の 色（と その にじみ）
    zone = ndimage.binary_dilation(body, iterations=5)
    bad = body | (inbox & zone & (np.abs(th - hair).max(2) > HD))                             # ＋ その すぐ まわりで 肌色の 絵が 毛の 色から はなれた 点（にじんだ 影・さかいの 線）
    bad = ndimage.binary_dilation(bad, iterations=GROW) & cov & ~rest
    n = int(bad.sum()); assert WANT[st][0] <= n <= WANT[st][1], f's{st}：直す 点の 数が ちがう（形か 絵が かわった？）：{n}'
    good = cov & ~ndimage.binary_dilation(bad, iterations=1) & (t < 0.10) & (res < 34) & (np.abs(th - hair).max(2) < 34)      # 色を もらう 毛の 点（紙の ふちの 白い すじ・影は 使わない）
    gy, gx = np.nonzero(good); by, bx = np.nonzero(bad)
    unit = lambda a: a / np.maximum(np.linalg.norm(a, axis=1, keepdims=True), 1e-9)
    tree = cKDTree(np.c_[P[gy, gx], unit(N[gy, gx]) * NW]); dist, k = tree.query(np.c_[P[by, bx], unit(N[by, bx]) * NW], k=KN)
    # 島の まわり（形に 使わない 点）で、いちばん 近い 形の 点が「直した 点」の 所
    used = cov | rest; dd, (iy, ix) = ndimage.distance_transform_edt(~used, return_indices=True)
    pad = ~used & (dd <= PAD) & bad[iy, ix]
    return dict(bad=(by, bx), src=(gy[k], gx[k]), pad=np.nonzero(pad), padsrc=(iy[pad], ix[pad]), mask=bad | pad,
                info=dict(texels=n, pad=int(pad.sum()), D=D.round(1).tolist(), B=B.round(1).tolist(), far=round(float(dist.max()), 3)))


def fix_tex(tex, P):
    new = tex.copy(); new[P['bad']] = tex[P['src']].mean(1); new[P['pad']] = new[P['padsrc']]
    out = np.clip(np.round(new), 0, 255).astype(np.uint8)
    assert not (np.abs(out.astype(int) - tex.astype(int)).max(2) > 0)[~P['mask']].any(), '直す 所の そとが かわった'
    return out


def webp_bytes(arr):
    b = io.BytesIO(); Image.fromarray(arr).save(b, 'WEBP', quality=75, method=6); return b.getvalue()


def build(root):
    """→ { ファイル名: 中身 }・段階ごとの しらべ"""
    out = {}; rep = {}
    for st in sorted(BOX):
        P = plan(st, root); rep[st] = dict(P['info'], colors={})
        for c in COLORS:
            m, _g, tex = load(c, st, root); arr = fix_tex(tex, P); name = f'tc_c_{c}_s{st}{SUF}.webp'; data = webp_bytes(arr)
            m2 = dict(m); m2['tex'] = name; m2['bin'] = m.get('bin') or f'tc_horse_bk_{c}_s{st}.bin'
            out[name] = data; out[f'tc_horse_bk_{c}_s{st}{SUF}.json'] = json.dumps(m2).encode('utf8')
            back = np.asarray(Image.open(io.BytesIO(data)).convert('RGB')).astype(int)
            rep[st]['colors'][c] = dict(changed=int((np.abs(arr.astype(int) - tex.astype(int)).max(2) > 12).sum()), before=tex[P['bad']].mean(0).round(0).tolist(), after=back[P['bad']].mean(0).round(0).tolist(),
                                        away=round(float(np.abs(back - tex)[~P['mask']].mean()), 2), bytes=len(data), old=os.path.getsize(os.path.join(root, m['tex'])))
    return out, rep


def same(p, data):
    if p.endswith('.webp'):
        return (np.asarray(Image.open(p).convert('RGB')) == np.asarray(Image.open(io.BytesIO(data)).convert('RGB'))).all()
    return json.load(open(p, encoding='utf8')) == json.loads(data)


def main(argv):
    check = '--check' in argv; args = [a for a in argv if not a.startswith('--')]
    root = assets_dir.master('tc_assets'); dst = args[0] if args else root
    files, rep = build(root)
    for st in sorted(rep):
        r = rep[st]; print(f'{st}段階目：直す 点 {r["texels"]:,}（まわり {r["pad"]:,}）・茶の 毛 {r["D"]}・体 {r["B"]}・色を もらう 所まで いちばん 遠くて {r["far"]}')
        for c in COLORS:
            q = r['colors'][c]; print(f'  {c}: {q["before"]} → {q["after"]}・かえた 点 {q["changed"]:,}・ほかの 所の ゆれ 平均 {q["away"]}・{q["old"]:,} → {q["bytes"]:,} バイト')
    bad = 0
    for f, data in sorted(files.items()):
        p = os.path.join(dst, f)
        if os.path.isfile(p):
            ok = same(p, data); print(f'  {f}: もう ある（{"同じ" if ok else "中身が ちがう ※ 上書きしない"}）'); bad += 0 if ok else 1
        elif check:
            print(f'  {f}: まだ ない'); bad += 1
        else:
            os.makedirs(dst, exist_ok=True)
            with open(p, 'xb') as fh:
                fh.write(data)
            print(f'  {f}: 作った（{len(data):,} バイト）')
    if bad:
        raise SystemExit(f'※ そろって いない／ちがう ファイルが {bad}こ')
    print('OK')


if __name__ == '__main__':
    main(sys.argv[1:])
