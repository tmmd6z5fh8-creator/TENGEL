# カットインの 絵（第4.296版・まさちゃん 2026/12/16 14:10「カットイン演出 デザインは作成済み」：10まい）
#   もとの 絵（まさちゃんの PNG・1706×922・まわりは 透明）＝ ios/cutin_assets/src/<名前>.png
#   アプリに 入れる 形 ＝ ios/cutin_assets/cin_<名前>.webp（はば 1280・透明 そのまま）。build_ios.py が Resources/ に 入れる
#   リポジトリには 入れない（.gitignore：ios/cutin_assets/）。CI（CUTIN_ASSETS=/tmp/empty_art）は 絵なし ＝ カットインは 出ない
#   第4.304版（まさちゃん 21:39「カットインの絵の雷を大きくしてビリビリさせて！ で雷めちゃくちゃ光らせて！ 神様馬のカットイン一枚目に入れ替えて！」・21:40「青と緑消していいや！」）：
#     ・青・緑は 入れない（もとの 絵は のこす）・神様馬は 新しい 絵（src/god2.png：白い 背景を 透明に した もの・もとの 白い 背景の 絵は src/god2_white.png）
#     ・絵の 中の 雷（帯の ふちの 白い しん・絵の 色の 明るい 細い 線）を ぬき出した 絵 ＝ cin_<名前>_bolt.webp（cutin.js が 太く 光らせて ビリビリ させる）
#   第4.310版（まさちゃん 2026/12/17 09:36「縁を光らせて、絵の切れ目を事前に炎と調和できないかな？ 少しだけ縁をぼかしてもいいよ！ 任せる！」）：
#     ・絵の ふち（透明との さかい）を 内がわ FEATHER px だけ ぼかす（形は そのまま：外へは 広げない）＝ cin_<名前>.webp
#     ・ふちの 光の 形（ふちで 1・内へ すぐ 消える・外へ やわらかく 広がる）＝ cin_<名前>_edge.webp（白・透明度 だけ：cutin.js が 炎の 色で 光らせる マスクに 使う）
#   python3 kisekae/cutin_art.py      （もとの 絵が 新しく なった ものだけ 作り直す・FORCE=1 で 全部）
import os, sys
SRC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.environ.get('CUTIN_ASSETS') or os.path.join(SRC, 'ios', 'cutin_assets')
# 名前（cutin.js の ART と 同じ 順）：赤・ピンク・赤薔薇・幻の馬・歯車時計・神様馬・5体の雷馬・幻の馬と神様馬（第4.304版：青・緑は なし）
IDS = ('red', 'pink', 'rose', 'phantom', 'clock', 'god', 'five', 'duo')
SRCNAME = {'god': 'god2.png'}      # 第4.304版：神様馬は 新しい 絵
# 第4.305版（まさちゃん 23:24「雷以外にも耳とか一緒に動いてるから直して！」）：雷と まちがえやすい 所（耳・頭・かんむり・時計・水晶）は 雷に しない
#   （絵の 割合で だ円：まん中 x, y・半径 x, y）
EXCL = {
    'pink': [(0.60, 0.22, 0.07, 0.10)],                                  # ペガサスの 頭と 耳
    'rose': [(0.51, 0.27, 0.08, 0.10), (0.51, 0.40, 0.10, 0.12)],        # 耳と かんむり
    'phantom': [(0.09, 0.52, 0.08, 0.10), (0.875, 0.36, 0.08, 0.10)],    # 左右の 水晶
    'clock': [(0.50, 0.48, 0.16, 0.32)],                                 # 時計 ぜんぶ（上の 輪・ふち）
    'god': [(0.33, 0.31, 0.09, 0.14), (0.41, 0.35, 0.06, 0.08)],         # 耳と 頭の 上
    'five': [(0.48, 0.25, 0.10, 0.09), (0.30, 0.40, 0.05, 0.07), (0.15, 0.55, 0.05, 0.07), (0.70, 0.30, 0.05, 0.07), (0.84, 0.25, 0.05, 0.07)],      # 5頭の 耳と 頭
    'duo': [(0.375, 0.31, 0.07, 0.10), (0.55, 0.24, 0.07, 0.10)],        # 2頭の 耳
}
W = 1280          # iPhone の はば（390pt）の 1.2倍 × 3倍の 画面で ちょうど くらい
Q, AQ = 84, 92    # 絵・透明の きれいさ


def name(i):
    return f'cin_{i}.webp'


def bolt_name(i):
    return f'cin_{i}_bolt.webp'


def edge_name(i):
    return f'cin_{i}_edge.webp'


def files():
    """アプリに 入れる 絵（ある もの だけ・絵と 雷と ふちの 光）"""
    return [n for i in IDS for n in (name(i), bolt_name(i), edge_name(i)) if os.path.exists(os.path.join(ROOT, n))]


def want():
    return [n for i in IDS for n in (name(i), bolt_name(i), edge_name(i))]


FEATHER = 5.0                 # 第4.310版：絵の ふちを 内がわ 5px（はば 1280 の 絵で）だけ ぼかす ＝ 画面で 約 1.7pt（「少しだけ」）
EDGE_IN, EDGE_OUT = 6.0, 18.0  # ふちの 光：内へ 6px・外へ 18px で 1/e（はば 1280 の 絵で）


def soften(rgba):
    """絵の ふちを 内がわだけ 少し ぼかす（RGBA の uint8）。こい 所の かたい ふち だけ：うすい 光・細い 雷（もとから やわらかい 所）は そのまま・外へは 広げない（形は 同じ）"""
    import cv2
    import numpy as np
    al = rgba[..., 3].astype(np.float32)
    bl = cv2.GaussianBlur(al, (0, 0), FEATHER / 2)                 # 絵の 外の はしは 折り返し ＝ ぼかさない
    w = np.clip((al - 96) / 64, 0, 1); w = w * w * (3 - 2 * w)     # こい 所 だけ
    out = rgba.copy(); out[..., 3] = np.clip(al * (1 - w) + np.minimum(al, bl) * w, 0, 255).astype(np.uint8)
    return out


def edge_layer(rgba):
    """ふちの 光の 形（白・透明度）：ふちで 1 → 内へ すぐ 消える・外へ やわらかく 広がる"""
    import cv2
    import numpy as np
    m = (rgba[..., 3] >= 128).astype(np.uint8)
    d_in = cv2.distanceTransform(m, cv2.DIST_L2, 5)
    d_out = cv2.distanceTransform(1 - m, cv2.DIST_L2, 5)
    g = np.where(m > 0, np.exp(-np.maximum(d_in - 1, 0) / EDGE_IN), np.exp(-np.maximum(d_out - 1, 0) / EDGE_OUT))      # ふちの 両がわ 1px は いちばん 明るい
    a = np.clip(g * 255.0, 0, 255).astype(np.uint8)
    a[a < 3] = 0
    return np.dstack([np.full(a.shape + (3,), 255, np.uint8), a])


def geometry():
    """cutin.js の ART から 帯の 形と 色（a, cx, cy, t, 色の ならび）"""
    import re
    cj = open(os.path.join(SRC, 'cutin.js'), encoding='utf8').read()
    out = {}
    for m in re.finditer(r"^\s+(\w+): \{ a: (-?[\d.]+), cx: ([\d.]+), cy: ([\d.]+), t: ([\d.]+), c1: '(#[0-9a-f]{6})'([^\n]*)", cj, re.M):
        rb = re.search(r"rb: \[([^\]]*)\]", m.group(7))
        cols = [m.group(6)] + (re.findall(r"#[0-9a-f]{6}", rb.group(1)) if rb else [])
        out[m.group(1)] = (float(m.group(2)), float(m.group(3)), float(m.group(4)), float(m.group(5)), cols)
    return out


def bolt_layer(rgba, geo, excl=()):
    """絵の 中の 雷（帯の ふちの あたりの 白い しん・絵の 色の 明るい 細い 線・長い もの）→ 少し 太らせた 白っぽい 雷の 絵（RGBA）"""
    import math
    import cv2
    import numpy as np
    a, cx, cy, t, cols = geo
    h, w = rgba.shape[:2]
    al = rgba[..., 3].astype(np.float32) / 255.0
    col = rgba[..., :3].astype(np.float32) * al[..., None]          # 黒の 上の 色（BGR）
    Y = 0.114 * col[..., 0] + 0.587 * col[..., 1] + 0.299 * col[..., 2]
    V = col.max(axis=2); mn = col.min(axis=2)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r = math.radians(a)
    v = -(xx - cx * w) * math.sin(r) + (yy - cy * h) * math.cos(r)
    TB = t * h; av = np.abs(v)
    zone = (av > TB * 0.36) & (av < TB * 0.85)                      # 帯の ふちの あたり
    k11 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11))
    th = Y - cv2.morphologyEx(Y, cv2.MORPH_OPEN, k11)               # 細くて まわりより 明るい
    thv = V - cv2.morphologyEx(V, cv2.MORPH_OPEN, k11)
    hsv = cv2.cvtColor(np.clip(col, 0, 255).astype(np.uint8), cv2.COLOR_BGR2HSV)
    hue = hsv[..., 0].astype(np.int16); sat = hsv[..., 1]
    hok = np.zeros(hue.shape, bool)
    for c in cols:
        hh = int(cv2.cvtColor(np.uint8([[[int(c[5:7], 16), int(c[3:5], 16), int(c[1:3], 16)]]]), cv2.COLOR_BGR2HSV)[0, 0, 0])
        d = np.abs(hue - hh); d = np.minimum(d, 180 - d); hok |= d <= 14
    white = (th > 28) & (mn > 135)
    colored = (thv > 45) & (V > 200) & (Y > 95) & hok & (sat > 70)
    M = (zone & (white | colored)).astype(np.uint8)
    for ex, ey, rx, ry in excl:          # 第4.305版：耳・頭 などは 雷に しない
        M[((xx / w - ex) / rx) ** 2 + ((yy / h - ey) / ry) ** 2 <= 1.0] = 0
    n, lab, stats, _ = cv2.connectedComponentsWithStats(M, 8)
    vmax = np.zeros(n, np.float32); np.maximum.at(vmax, lab.ravel(), av.ravel())
    big = np.maximum(stats[:, cv2.CC_STAT_WIDTH], stats[:, cv2.CC_STAT_HEIGHT])
    edge = M & (1 - cv2.erode(M, np.ones((3, 3), np.uint8)))
    per = np.bincount(lab.ravel(), weights=edge.ravel().astype(np.float32), minlength=n)
    wid = 2.0 * stats[:, cv2.CC_STAT_AREA] / np.maximum(per, 1)
    outer = np.bincount(lab.ravel(), weights=(av > TB * 0.48).ravel().astype(np.float32), minlength=n) / np.maximum(stats[:, cv2.CC_STAT_AREA], 1)
    keep = (stats[:, cv2.CC_STAT_AREA] >= 25) & (big >= 40) & (wid <= 7.0) & (vmax >= TB * 0.5) & (outer >= 0.3); keep[0] = False      # 帯の ふちから 外に 出て いる 長くて 細い もの だけ（馬の 鼻すじ などは 入れない）
    M = keep[lab].astype(np.uint8)
    # 太らせる（2px）・ふちを なめらかに
    D = cv2.dilate(M, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))).astype(np.float32)
    A = np.clip(cv2.GaussianBlur(D, (0, 0), 0.8) * 1.15, 0, 1)
    # 色：まわりの 色を 少し のせた 白（しんは 白・ふちは 絵の 色 より）
    tint = cv2.GaussianBlur(col, (0, 0), 2.5)
    tmax = np.maximum(tint.max(axis=2, keepdims=True), 1)
    tint = tint / tmax * 255.0
    rgb = tint * 0.45 + 255.0 * 0.55
    rgb = np.where(M[..., None] > 0, np.maximum(rgb, 235.0), rgb)
    return np.dstack([np.clip(rgb, 0, 255), A[..., None] * 255.0]).astype(np.uint8), int(M.sum())


def build(force=False):
    from PIL import Image
    made = []
    geo = None
    for i in IDS:
        s, d, db, de = os.path.join(ROOT, 'src', SRCNAME.get(i, i + '.png')), os.path.join(ROOT, name(i)), os.path.join(ROOT, bolt_name(i)), os.path.join(ROOT, edge_name(i))
        if not os.path.exists(s):
            continue
        if not force and all(os.path.exists(x) for x in (d, db, de)) and min(os.path.getmtime(x) for x in (d, db, de)) >= max(os.path.getmtime(s), os.path.getmtime(os.path.join(SRC, 'cutin.js')), os.path.getmtime(os.path.abspath(__file__))):
            continue
        im = Image.open(s).convert('RGBA')
        h = round(im.height * W / im.width)
        im = im.resize((W, h), Image.LANCZOS)
        import numpy as np
        a0 = np.array(im)
        Image.fromarray(soften(a0), 'RGBA').save(d, 'WEBP', quality=Q, alpha_quality=AQ, method=6)      # 第4.310版：ふちを 少し ぼかす
        made.append((name(i), os.path.getsize(d)))
        eg = Image.fromarray(edge_layer(a0), 'RGBA'); eg = eg.resize((W // 2, (h + 1) // 2), Image.LANCZOS)      # やわらかい 光 なので 半分の 大きさで（画面では 引きのばす）
        eg.save(de, 'WEBP', quality=60, alpha_quality=80, method=6)      # 第4.310版：ふちの 光の 形
        made.append((edge_name(i), os.path.getsize(de)))
        geo = geo or geometry()
        rgba = a0[..., [2, 1, 0, 3]]          # → BGRA（雷は ぼかす 前の 絵から）
        bl, npx = bolt_layer(rgba, geo[i], EXCL.get(i, ()))
        Image.fromarray(bl[..., [2, 1, 0, 3]], 'RGBA').save(db, 'WEBP', quality=88, alpha_quality=90, method=6)
        made.append((bolt_name(i), os.path.getsize(db)))
    return made


if __name__ == '__main__':
    got = build(force=os.environ.get('FORCE') == '1')
    for f, n in got:
        print(f, n, 'B')
    have = files()
    print('カットインの 絵と 雷と ふちの 光：', len(have), '/', len(want()), 'まい（', ROOT, '）')
    if len(have) != len(want()):
        sys.exit('※ 足りない 絵が ある：' + ', '.join(n for n in want() if n not in have))
