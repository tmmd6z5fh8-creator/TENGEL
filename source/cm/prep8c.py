# CM 第8弾 35秒版 第2版：撮った コマの 下ごしらえ（アプリの 馬バレの「ピ・ピ・ピ」に 合わせた 点めつ（1秒に 10回）を CM では 止める）
#   ・射的：保留の 1つ目の 丸（激馬熱馬）が ピの たびに 明るい／暗いを くり返す → 明るい ままの 丸（f_282）を はる
#   ・玉落とし：馬バレの 丸（金）が 同じく 点めつ → いちばん 近い 前の 明るい コマの 丸を はる
#   ・どちらも 丸の 中だけ（ふちは ぼかして なじませる）。ほかの 動き（お皿・光の 輪）は そのまま
#   python3 prep8c.py → /tmp/cm8c/shootf/f_NNN.jpg・/tmp/cm8c/dropf/f_NNN.jpg（JPEG 92）
import os, shutil
import cv2
import numpy as np


def mask(shape, cx, cy, r, feather):
    yy, xx = np.mgrid[0:shape[0], 0:shape[1]]
    d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
    return np.clip((r + feather - d) / feather, 0, 1)[..., None].astype(np.float32)


def fix(src, dst, cx, cy, r, feather, probe, on_level, rng, steady=None):
    os.makedirs(dst, exist_ok=True)
    for f in os.listdir(dst): os.remove(os.path.join(dst, f))
    names = sorted(f for f in os.listdir(src) if f.startswith('f_') and f.endswith('.jpg'))
    M = None; last_on = None; n_fix = 0
    for nm in names:
        i = int(nm[2:5]); im = cv2.imread(os.path.join(src, nm))
        if M is None: M = mask(im.shape, cx, cy, r, feather)
        g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); x0, y0, x1, y1 = probe; v = float(g[y0:y1, x0:x1].mean())
        if rng[0] <= i <= rng[1]:
            if v >= on_level: last_on = im
            else:
                ref = steady if steady is not None else last_on
                if ref is not None:
                    im = (im.astype(np.float32) * (1 - M) + ref.astype(np.float32) * M).astype(np.uint8); n_fix += 1
        cv2.imwrite(os.path.join(dst, nm), im, [cv2.IMWRITE_JPEG_QUALITY, 92])
    print(dst, len(names), 'fixed', n_fix)
    return n_fix


if __name__ == '__main__':
    st = cv2.imread('/tmp/cm8b/shoot/f_282.jpg')
    fix('/tmp/cm8b/shoot', '/tmp/cm8c/shootf', 245, 467, 40, 6, (220, 430, 270, 480), 100, (234, 281), steady=st)
    fix('/tmp/cm8c/drop', '/tmp/cm8c/dropf', 442, 1117, 96, 14, (428, 1080, 458, 1110), 120, (60, 104))
