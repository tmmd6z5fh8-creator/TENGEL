# トレーニングセンターの 馬の 名前の 看板の 絵を アプリ用に 置く（第4.254版・まさちゃん 2026/11/30 13:40「馬の名前一枚目のように、二枚目の看板をおいて、
#   そこで名前が表示、変更できるようにして！二枚目の看板は、フィールドの時間、神様馬、幻の馬の色に合わせて！馬の頭の上の名前は消して！」）
#   python3 kisekae/tc/hsign_asset.py [ios/tc_assets]
#   もと：ios/tc_src/horse_sign.png（まさちゃんの 看板の 絵：緑の 屋根・蹄鉄・木の 板・2本の 柱・草・すき通し つき 1510×1042）。**読む だけ**（上書きしない・消さない）
#   → tc_hsign_<朝 夕方 夜 神様馬 幻の馬>.webp（幅 W_OUT px：まわりの すき通しを 切りぬいて、たてよこの 比は もとの まま）
#     フィールドの 絵（tc_field_<f>.webp）に 合わせて 色を かえる：
#       morning＝もとの まま・evening＝夕日の 色（赤み）・night＝夜の 青み＋右うしろの 洗い場の 明かり・
#       divine（神様馬）＝屋根 クリーム色・枠と 柱 金色の 木・板 白い 木・蹄鉄 金（神様馬の フィールドの 白と 金の 厩舎）・
#       abyss（幻の馬）＝屋根 むらさき・枠と 柱 こい むらさき・板 うすい むらさき・蹄鉄 銀（幻の馬の フィールドの むらさきの 厩舎）
#   ・名前の 字は 絵に 書かない（tc/tc_app.js が キャンバスに 書く：字を 書く 所は 出力の BOX〈切りぬいた 絵の 中の 割合〉）
#   ・もとの 絵と できた ファイルは リポジトリに 入れない（ios/tc_src/・ios/tc_assets/ は .gitignore）
#   ・**上書きしない**：同じ 名前の ファイルが もう あって 中身が ちがう ときは 止まる（かえる ときは 新しい 名前に して tc_app.js の 名前も）
#   ・足した あとは python3 kisekae/lite_assets.py（アプリに 入るのは 軽い 版の フォルダ ios/lite/tc_assets）
import hashlib, io, os, sys
import numpy as np, cv2
from PIL import Image
H_ = os.path.dirname(os.path.abspath(__file__)); WK = os.path.dirname(os.path.dirname(H_))
SRC = os.path.join(WK, 'ios', 'tc_src', 'horse_sign.png')
SRC_SHA1, SRC_SIZE = '4a6000bd14d0e9f5f64cca5bf20393856f3bef7f', (1510, 1042)
FIELDS = ('morning', 'evening', 'night', 'divine', 'abyss')
W_OUT, Q = 480, 90
CROP = (182, 86, 1324, 999)          # 絵（すき通しが 8 より 上：186〜1319 × 90〜994）に 4px の すきま
BOX = (360, 325, 1140, 725)          # 字を 書く 所（もとの 絵の 画素：板の 明るい 木目の 中・蹄鉄〈207〜306〉の 下）


def grade(src):
    rgb, A = src[..., :3], src[..., 3]
    hsv = cv2.cvtColor((rgb * 255).astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float64)
    Hh, Ss, Vv = hsv[..., 0] * 2, hsv[..., 1] / 255, hsv[..., 2] / 255
    Hn, Wn = A.shape
    yy, xx = np.mgrid[0:Hn, 0:Wn]
    Y = rgb @ np.array([.299, .587, .114])
    soft = lambda m, r=3: cv2.GaussianBlur(m.astype(np.float32), (0, 0), r).astype(np.float64)
    roof = soft((Hh > 85) & (Hh < 200) & (Ss > .12) & (yy < 430))
    grass = soft((yy > 820) & (Hh > 40) & (Hh < 130) & (Ss > .2))
    shoe = soft(((xx - 729) ** 2 / 75 ** 2 + (yy - 257) ** 2 / 62 ** 2) < 1) * soft((Ss < .45) | (Vv < .55), 1.5)
    board = soft((xx > 300) & (xx < 1185) & (yy > 200) & (yy < 795) & (Vv > .72) & (Ss < .6), 2) * (1 - roof) * (1 - shoe)
    wood = np.clip(1 - roof - grass - shoe - board, 0, 1)

    def recolor(col, mask, gain):
        med = np.median(Y[(mask > .02) & (A > .5)])
        s = np.clip(Y / max(med, 1e-3), 0, 2.2) ** gain
        return np.clip(np.array(col)[None, None, :] * s[..., None], 0, 1)
    mix = lambda base, layer, m: base * (1 - m[..., None]) + layer * m[..., None]

    def tint(x, mul, add=(0, 0, 0), sat=1.0):
        g = x @ np.array([.299, .587, .114])
        x = g[..., None] + (x - g[..., None]) * sat
        return np.clip(x * np.array(mul) + np.array(add), 0, 1)
    V = {'morning': rgb, 'evening': tint(rgb, (1.0, .84, .66), (.02, 0, 0), 1.05)}
    glow = np.clip(1 - np.hypot((xx - 1250) / 900, (yy - 300) / 700), 0, 1) ** 1.6      # 夜：右うしろの 洗い場の 明かり
    V['night'] = np.clip(tint(rgb, (.56, .6, .8), (0, .01, .04), .8) + rgb * np.array([.4, .28, .1]) * glow[..., None], 0, 1)
    dv = mix(rgb, recolor((.97, .93, .84), roof, 1.2), roof)
    dv = mix(dv, recolor((.92, .76, .45), wood, 1.1), wood)
    dv = mix(dv, recolor((.99, .95, .86), board, 1.4), board)
    dv = mix(dv, recolor((.93, .72, .25), shoe, 1.3), shoe)
    V['divine'] = tint(mix(dv, tint(rgb, (1.0, 1.0, .9), sat=.8), grass), (1.02, 1.0, .97))
    ab = mix(rgb, recolor((.55, .27, .7), roof, 1.2), roof)
    ab = mix(ab, recolor((.36, .24, .42), wood, 1.1), wood)
    ab = mix(ab, recolor((.66, .58, .76), board, 1.4), board)
    ab = mix(ab, recolor((.82, .78, .9), shoe, 1.3), shoe)
    V['abyss'] = tint(mix(ab, tint(rgb, (.45, .4, .7), sat=.6), grass), (.92, .9, 1.0))
    return {f: np.dstack([V[f], A]) for f in FIELDS}


def make():
    if not os.path.isfile(SRC): sys.exit('※ もとの 絵が ない：' + SRC)
    raw = open(SRC, 'rb').read()
    if SRC_SHA1 and hashlib.sha1(raw).hexdigest() != SRC_SHA1: sys.exit('※ もとの 絵が かわって いる（切りぬく 所・字の 所を 見直してね）：' + SRC)
    im = Image.open(io.BytesIO(raw)).convert('RGBA'); assert im.size == SRC_SIZE, im.size
    box = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    assert box == (186, 90, 1320, 995), box
    src = np.asarray(im).astype(np.float64) / 255
    out = {}
    w, h = CROP[2] - CROP[0], CROP[3] - CROP[1]; hh = int(round(W_OUT * h / w))
    for f, a in grade(src).items():
        g = Image.fromarray((a * 255 + .5).astype(np.uint8), 'RGBA').crop(CROP)
        g = g.convert('RGBa').resize((W_OUT, hh), Image.LANCZOS).convert('RGBA')
        buf = io.BytesIO(); g.save(buf, 'WEBP', quality=Q, method=6); out[f] = (g, buf.getvalue())
    pct = dict(left=(BOX[0] - CROP[0]) / w * 100, width=(BOX[2] - BOX[0]) / w * 100, top=(BOX[1] - CROP[1]) / h * 100, height=(BOX[3] - BOX[1]) / h * 100, ar=w / h)
    return out, pct


def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WK, 'ios', 'tc_assets')
    assert os.path.isdir(out_dir), out_dir
    out, pct = make()
    for f, (im, data) in out.items():
        name = f'tc_hsign_{f}.webp'; dst = os.path.join(out_dir, name)
        if os.path.exists(dst):
            if open(dst, 'rb').read() == data: print('同じ ものが もう ある：', dst); continue
            raise SystemExit(f'もう ある ファイルと 中身が ちがう（上書きしない）：{dst}')
        with open(dst, 'xb') as fo: fo.write(data)
        print(f'{name}：{im.size[0]}×{im.size[1]}・{len(data):,}B → {dst}')
    print('字の 所（切りぬいた 絵の 中の 割合）：', {k: round(v, 4) for k, v in pct.items()})


if __name__ == '__main__':
    main()
