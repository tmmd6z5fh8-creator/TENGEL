# 思い出フィギュアの 形・絵を アプリ用に 集める（ios/fig_assets/ に 名前だけで ならべる：build_ios.py が Resources/ に 入れる）
#   python3 kisekae/fig/collect_assets.py <作業フォルダ（out/ に figN.npz・figN_c/n/m.webp・figN_board.json・shelf.npz・shelf_c1〜7.webp／thumbs/figN.png）> [出す フォルダ ios/fig_assets]
#   ・まさちゃんの フィギュア 8体・棚の 3D・アイコン（icons/icon_memory_figure.png）と それから 作った もの は 公開の リポジトリに 入れない（.gitignore：ios/fig_assets/）。この スクリプトだけ 入れる
#   ・作り方（作業フォルダの 道具）：fig_bake.py（形を へらして 色・法線・金属／あらさ を 焼く）→ board_find.py（ボードの 板）→
#     shelf_align.py・shelf_proj.py（棚の 3D に 7色の 画像を 正面から 貼る）。くわしくは kisekae/fig/README.md
#   ・形：位置は 16bit（箱の 中の 割合）・UV 16bit・三角の 番号。絵：色 2048・法線 1024・金属／あらさ 1024（WebP：1体を 大きく 見る 部屋）
#     ブース（小さく 8体）用に 半分の 絵（fgN_cs・ns・ms：島を またいで まぜない）・作る 時に 選ぶ 写真（fgN_t：thumbs/figN.png を 高さ 360 に）
import json, os, shutil, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fig_prep import lib, mesh_pos, chart_down
# 第4.263版：1体 だけ 作り直す とき（fig3＝アプリの ② フローラルゴールド：まさちゃん 12/05 01:03）
#   python3 kisekae/fig/collect_assets.py <作業フォルダ> <出す フォルダ> --only 3 [--sub out263]
#   → 出す フォルダの fg3.*（形・絵 7まい）だけ 書く（フォルダは 消さない・棚・アイコン・fg_meta.json は さわらない。作る 時に 選ぶ 写真 fg3_t は thumbs/ から）
_av = [a for a in sys.argv[1:]]
_opt = lambda k: _av[_av.index(k) + 1] if k in _av else None
ONLY = int(_opt('--only')) if _opt('--only') else None
_pos = [a for i, a in enumerate(_av) if not a.startswith('--') and (i == 0 or _av[i - 1] not in ('--only', '--sub'))]
SRC = os.path.abspath(_pos[0]); O = os.path.join(SRC, _opt('--sub') or 'out')
OUT = os.path.abspath(_pos[1] if len(_pos) > 1 else os.path.join(os.path.dirname(__file__), '..', '..', 'ios', 'fig_assets'))
if ONLY is None: shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT)
else: assert os.path.isdir(OUT), OUT
got = {}
# フィギュアの 種類（値段は アプリの 中：通常 22000P・幻の馬 30000P・神様馬 32000P・幻の馬＆神様馬 36000P）と ボードの 色
KIND = {1: 'normal', 2: 'normal', 3: 'normal', 4: 'normal', 5: 'normal', 6: 'kami', 7: 'mab', 8: 'both'}
PAL = {6: 'gold', 7: 'amethyst', 8: 'duel'}


def pack(npz, name):
    d = np.load(npz); V = d['V'].astype(np.float64); T = d['T'].astype(np.int64); UVc = d['UVc'].astype(np.float64)
    cv = T.reshape(-1); cu = UVc.reshape(-1, 2); q = np.round(np.clip(cu, 0, 1) * 65535).astype(np.int64)
    key = cv * (65536 * 65536) + q[:, 0] * 65536 + q[:, 1]
    _, first, inv = np.unique(key, return_index=True, return_inverse=True)
    P = V[cv[first]]; UV = q[first]; I = inv.astype(np.uint32)
    lo, hi = P.min(0), P.max(0); sc = np.maximum(hi - lo, 1e-9)
    qp = np.round((P - lo) / sc * 65535).astype(np.uint16)
    idx32 = len(P) > 65535
    parts = [('pos', qp.tobytes()), ('uv', UV.astype(np.uint16).tobytes())]
    if 'N' in d.files:      # 第4.263版：頂点の 法線（−127〜127 の 3バイト：金の 所を 頂点の 法線で 光らせる 形 だけ・fig_prep.py の FIG_VN）
        Nn = d['N'].astype(np.float64)[cv[first]]; Nn /= np.maximum(np.linalg.norm(Nn, axis=1, keepdims=True), 1e-9)
        parts.append(('nrm', np.clip(np.round(Nn * 127), -127, 127).astype(np.int8).tobytes()))
    parts.append(('idx', I.astype(np.uint32 if idx32 else np.uint16).tobytes()))
    lay = {}; buf = b''
    for k, b in parts:
        while len(buf) % 4: buf += b'\0'
        lay[k] = [len(buf), len(b)]; buf += b
    open(os.path.join(OUT, name + '.bin'), 'wb').write(buf); got[name + '.bin'] = len(buf)
    return {'v': int(len(P)), 'i': int(len(I)), 'idx32': bool(idx32), 'layout': lay, 'qo': lo.round(6).tolist(), 'qs': sc.round(6).tolist(), 'bbox': [lo.round(4).tolist(), hi.round(4).tolist()]}


def webp(src, name, size, q=90, lossless=False):      # 金属／あらさ は 劣化なし（WebP の 圧縮は 色を 2×2 で まとめて ブロックの まだらに なる）
    im = Image.open(src).convert('RGB')
    if im.width != size: im = im.resize((size, size), Image.LANCZOS)
    p = os.path.join(OUT, name); im.save(p, 'WEBP', quality=100 if lossless else q, lossless=lossless, method=6); got[name] = os.path.getsize(p)


def lods(n):
    """ブース（小さく 8体）用の 半分の 絵：島を またいで まぜない（chart_down・となりの 島の 色や 金属が ふちに まざらない）"""
    d = np.load(os.path.join(O, f'fig{n}.npz')); V, T, UVc = d['V'], d['T'], d['UVc']; Lb = lib(); pc = {}
    def pos(S):
        if S not in pc: pc[S] = mesh_pos(Lb, V, T, UVc, S)
        return pc[S]
    for k, name, q in (('c', f'fg{n}_cs.webp', 88), ('n', f'fg{n}_ns.webp', 92), ('m', f'fg{n}_ms.webp', 90)):
        img = np.asarray(Image.open(os.path.join(O, f'fig{n}_{k}.webp')).convert('RGB'), np.float32) / 255; S = img.shape[0]
        (Ph, ch), (Pl, cl) = pos(S), pos(S // 2); out = chart_down(img, Ph, ch, Pl, cl)
        if k == 'n':
            v = out * 2 - 1; v /= np.maximum(np.linalg.norm(v, axis=2, keepdims=True), 1e-9); out = v * 0.5 + 0.5
        p = os.path.join(OUT, name); im = Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8))
        im.save(p, 'WEBP', quality=100 if k == 'm' else q, lossless=k == 'm', method=6); got[name] = os.path.getsize(p)


def thumb(src, name, h=360):
    im = Image.open(src).convert('RGBA'); w = round(im.width * h / im.height)
    im = im.resize((w, h), Image.LANCZOS); p = os.path.join(OUT, name); im.save(p, 'WEBP', quality=88, method=6); got[name] = os.path.getsize(p)
    return [w, h]


meta = {'v': 1, 'figs': {}, 'shelf': {}}
for n in ([ONLY] if ONLY else range(1, 9)):
    if not (os.path.exists(os.path.join(O, f'fig{n}.npz')) and os.path.exists(os.path.join(SRC, 'thumbs', f'fig{n}.png'))): print('※ まだ ない：fig', n); continue      # 作りかけでも ためせる ように
    m = pack(os.path.join(O, f'fig{n}.npz'), f'fg{n}')
    webp(os.path.join(O, f'fig{n}_c.webp'), f'fg{n}_c.webp', 2048, 90)
    webp(os.path.join(O, f'fig{n}_n.webp'), f'fg{n}_n.webp', 1024, 92)
    webp(os.path.join(O, f'fig{n}_m.webp'), f'fg{n}_m.webp', 1024, lossless=True)
    lods(n)                                                   # fgN_cs（1024）・ns（512）・ms（512）
    tsz = thumb(os.path.join(SRC, 'thumbs', f'fig{n}.png'), f'fg{n}_t.webp')
    bd = json.load(open(os.path.join(O, f'fig{n}_board.json')))
    m.update({'tex': f'fg{n}_c.webp', 'ntex': f'fg{n}_n.webp', 'mtex': f'fg{n}_m.webp', 'thumb': f'fg{n}_t.webp', 'tsz': tsz, 'board': {'c': [round(v, 4) for v in bd['c']], 'w': round(bd['w'], 4), 'h': round(bd['h'], 4)}, 'kind': KIND[n], 'pal': PAL.get(n, 'gold')})
    json.dump(m, open(os.path.join(OUT, f'fg{n}.json'), 'w')); meta['figs'][str(n)] = {'kind': KIND[n], 'pal': PAL.get(n, 'gold'), 'tsz': tsz}
# 第4.153版：アプリが 使う 棚は 貼り直した 形（fg_shelf2.*：kisekae/fig/shelf_reuv.py が 作る）。下の fg_shelf.* は shelf_reuv.py の もと として 残す（アプリには 入らない：assets_dir.superseded）
if ONLY:
    print('集めた（1体 だけ：fg%d）' % ONLY, sorted(got), round(sum(got.values()) / 1e6, 2), 'MB →', OUT); sys.exit(0)
if os.path.exists(os.path.join(O, 'shelf_c7.webp')):
    m = pack(os.path.join(O, 'shelf.npz'), 'fg_shelf')
    for c in range(1, 8): webp(os.path.join(O, f'shelf_c{c}.webp'), f'fg_shelf_c{c}.webp', 2048, 90)
    m.update({'tex': [f'fg_shelf_c{c}.webp' for c in range(1, 8)]})
    json.dump(m, open(os.path.join(OUT, 'fg_shelf.json'), 'w'))
else: print('※ まだ ない：棚')
# 右上の 丸い ボタンの 絵（まさちゃんの アイコン：<作業フォルダ>/icons/icon_memory_figure.png・11/10 09:49）→ fg_icon.webp（240×240）
#   丸の 大きさは トレーニングセンターの アイコン（tc_icon_tc.webp）と 同じ 作り方で そろえる（kisekae/fab_icon.py：丸を 切り出して 232px で まん中に）
ICON = os.path.join(SRC, 'icons', 'icon_memory_figure.png')
if os.path.exists(ICON):
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
    import fab_icon
    fab_icon.make(ICON, os.path.join(OUT, 'fg_icon.webp')); got['fg_icon.webp'] = os.path.getsize(os.path.join(OUT, 'fg_icon.webp'))
else: print('※ まだ ない：右上の ボタンの 絵（icons/icon_memory_figure.png）')
json.dump(meta, open(os.path.join(OUT, 'fg_meta.json'), 'w'))
for f in os.listdir(OUT): got.setdefault(f, os.path.getsize(os.path.join(OUT, f)))
print('集めた', len(got), 'こ', round(sum(got.values()) / 1e6, 1), 'MB →', OUT)
