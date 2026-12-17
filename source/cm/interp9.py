# 説明動画「レースの読み取り方」第5版：30コマ/秒の 演出動画の あいだの コマを 作って 60コマ/秒で なめらかに（逆再生なし・前へ 進むだけ）
#   python3 interp9.py            → /tmp/cm9/film/phi_000〜170.jpg（幻の馬 44コマを 0.5倍の ゆっくり）
#                                    /tmp/cm9/film/sgi_000〜149.jpg（超神様的中の 25〜99コマめを そのままの 速さで 60コマ/秒）
#                                    /tmp/cm9/film/gki_000〜100.jpg（神様極的中 66コマの はじめ 50コマぶんを 60コマ/秒）
#   動きの 向き（DIS オプティカルフロー・半分の 大きさで 計算）で 前と 後ろの コマを ずらして まぜる（光って 大きく かわる ところは ふつうに まぜる）
import os, sys, time
import cv2
import numpy as np

FILM = '/tmp/cm9/film'
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
GRID = {}


def grid(h, w):
    if (h, w) not in GRID:
        GRID[(h, w)] = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    return GRID[(h, w)]


def flow(a, b, s=0.5):
    ga = cv2.cvtColor(cv2.resize(a, None, fx=s, fy=s, interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
    gb = cv2.cvtColor(cv2.resize(b, None, fx=s, fy=s, interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
    f = dis.calc(ga, gb, None)
    return cv2.resize(f, (a.shape[1], a.shape[0]), interpolation=cv2.INTER_LINEAR) / s


def make(prefix, n_src, out, positions):
    t0 = time.time(); src = {}; fl = {}

    def S(i):
        if i not in src:
            src[i] = cv2.imread(f'{FILM}/{prefix}_{i + 1:03d}.jpg')
            for k in [k for k in src if k < i - 1]: del src[k]
        return src[i]

    CUT = {}

    def cut(i):      # となりの コマとの ちがいが 大きい（ひかり・場面の 切りかわり）
        if i not in CUT:
            x = cv2.resize(S(i), (117, 253), interpolation=cv2.INTER_AREA).astype(np.float32)
            y = cv2.resize(S(i + 1), (117, 253), interpolation=cv2.INTER_AREA).astype(np.float32)
            CUT[i] = float(np.abs(x - y).mean()) > 25
        return CUT[i]

    def F(i):      # i → i+1 と i+1 → i
        if i not in fl:
            fl[i] = (flow(S(i), S(i + 1)), flow(S(i + 1), S(i)))
            for k in [k for k in fl if k < i - 1]: del fl[k]
        return fl[i]

    for k, p in enumerate(positions):
        p = min(max(p, 0.0), n_src - 1.0); a = int(np.floor(p)); al = p - a
        if al < 1e-3 or a >= n_src - 1:
            im = S(min(a, n_src - 1))
        elif cut(a):      # 光って 画面が 大きく かわる ところ（動きの 向きが 取れない）は ふつうに まぜる
            im = cv2.addWeighted(S(a), 1 - al, S(a + 1), al, 0)
        else:
            A, B = S(a), S(a + 1); fab, fba = F(a); gx, gy = grid(*A.shape[:2])
            wa = cv2.remap(A, gx - al * fab[..., 0], gy - al * fab[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            wb = cv2.remap(B, gx - (1 - al) * fba[..., 0], gy - (1 - al) * fba[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            im = cv2.addWeighted(wa, 1 - al, wb, al, 0)
        cv2.imwrite(f'{FILM}/{out}_{k:03d}.jpg', im, [cv2.IMWRITE_JPEG_QUALITY, 92])
    print(out, len(positions), 'コマ', round(time.time() - t0, 1), '秒', flush=True)


if __name__ == '__main__':
    which = sys.argv[1:] or ['ph', 'sg', 'gk']
    if 'ph' in which: make('ph', 44, 'phi', [43 * k / 170 for k in range(171)])      # 幻の馬：帯に 出て いる 2.85秒（171コマ）で 44コマを 前へ（第6版）
    if 'sg' in which: make('sg', 99, 'sgi', [24 + k / 2 for k in range(150)])        # 超神様的中：2.5秒（150コマ）・そのままの 速さ・25コマめから（さいごに「的中」が 出る）
    if 'gk' in which: make('gk', 66, 'gki', [k / 2 for k in range(101)])             # 神様極的中：プチュン（88コマめ）の 少し あとまで
