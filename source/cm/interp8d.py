# CM 第8弾 35秒版 第3版：蹄カットインからの 極ど的中・神様極的中（12/18 17:19「極ど的中と神様極的中の演出で蹄カットインがあるでしょ！その蹄カットインから映像を入れてってこと！」）
#   30コマ/秒の 動画 → あいだの コマを 作って 60コマ/秒（interp9.py の make）。速さは アプリと 同じ（速く すると 光の 点めつが ふえる）
#   python3 interp8d.py → /tmp/cm8d/film/sdk_000〜140.jpg（極ど的中：蹄が 入って くる 6.05秒 → 7.10秒 割れて 爆発 →「ど!!!極的中」→ 8.40秒）
#                         /tmp/cm8d/film/gkk_000〜069.jpg（神様極的中：蹄が 落ちて くる 8.65秒 → ドン → 割れて エンブレム → 9.80秒）
import os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import interp9

W = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = '/tmp/cm8d/film'; os.makedirs(OUT, exist_ok=True)
interp9.FILM = OUT


def grab(src, t0, dur, prefix):
    for f in os.listdir(OUT):
        if f.startswith(prefix + '_'): os.remove(os.path.join(OUT, f))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-i', src, '-t', str(dur), '-q:v', '2', f'{OUT}/{prefix}_%03d.jpg'], check=True)
    return len([f for f in os.listdir(OUT) if f.startswith(prefix + '_')])


def sd_pos():
    T0 = 5.75      # grab の はじめ
    return [(6.05 + k / 60 - T0) * 30 for k in range(141)]


if __name__ == '__main__':
    n = grab(f'{W}/ios/fx_assets/sd_film5.mp4', 5.75, 2.8, 'sdr'); print('sdr', n)
    interp9.make('sdr', n, 'sdk', sd_pos())
    n = grab(f'{W}/ios/fx_assets/gk_film5.mp4', 8.60, 1.45, 'gkr'); print('gkr', n)
    interp9.make('gkr', n, 'gkk', [1.5 + k / 2 for k in range(70)])
