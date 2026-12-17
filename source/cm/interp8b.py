# CM 第8弾 35秒版：演出の 動画（30コマ/秒）の あいだの コマを 作って 60コマ/秒に（interp9.py と 同じ やり方・前へ 進むだけ）
#   python3 interp8b.py  → /tmp/cm8b/film/sdi_000〜098.jpg（極ど的中：的中の 字が 出て くる 3.9〜5.55秒）
#                          /tmp/cm8b/film/gki_000〜068.jpg（神様極的中：エンブレムが 出て くる 8.75〜9.9秒）
#                          /tmp/cm8b/film/hvi_000〜143.jpg（激馬熱馬の 天国：tc_gk_film2.mp4 の 0〜2.4秒）
import os, subprocess, sys, tempfile
import cv2
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import interp9      # make() と flow() を つかう

W = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = '/tmp/cm8b/film'; os.makedirs(OUT, exist_ok=True)
interp9.FILM = OUT


def grab(src, t0, dur, prefix):
    for f in os.listdir(OUT):
        if f.startswith(prefix + '_'): os.remove(os.path.join(OUT, f))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-i', src, '-t', str(dur), '-q:v', '2', f'{OUT}/{prefix}_%03d.jpg'], check=True)
    return len([f for f in os.listdir(OUT) if f.startswith(prefix + '_')])


if __name__ == '__main__':
    n = grab(f'{W}/ios/fx_assets/sd_film5.mp4', 3.9, 1.7, 'sds'); print('sds', n)
    interp9.make('sds', n, 'sdi', [k / 2 for k in range(99)])
    n = grab(f'{W}/ios/fx_assets/gk_film5.mp4', 8.75, 1.2, 'gks'); print('gks', n)
    interp9.make('gks', n, 'gki', [k / 2 for k in range(69)])
    n = grab(f'{W}/ios/tc_assets/tc_gk_film2.mp4', 0, 2.4, 'hvs'); print('hvs', n)
    interp9.make('hvs', n, 'hvi', [k / 2 for k in range(144)])
