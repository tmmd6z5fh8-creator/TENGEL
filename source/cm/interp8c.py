# CM 第8弾 35秒版 第2版：割れて 出る 的中・神様極的中の 中身（30コマ/秒の 動画 → あいだの コマを 作って 60コマ/秒。interp9.py の make を つかう）
#   python3 interp8c.py → /tmp/cm8c/film/sdh_000〜037.jpg（極ど的中：虹色の「的中」が 光の 中から 出た ところ 5.25〜5.88秒・この あとは 次の 動きが 入る ので 使わない）
#                         /tmp/cm8c/film/gkh_000〜059.jpg（神様極的中：エンブレムが 出た ところ 9.40〜10.38秒）
import os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import interp9

W = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = '/tmp/cm8c/film'; os.makedirs(OUT, exist_ok=True)
interp9.FILM = OUT


def grab(src, t0, dur, prefix):
    for f in os.listdir(OUT):
        if f.startswith(prefix + '_'): os.remove(os.path.join(OUT, f))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-i', src, '-t', str(dur), '-q:v', '2', f'{OUT}/{prefix}_%03d.jpg'], check=True)
    return len([f for f in os.listdir(OUT) if f.startswith(prefix + '_')])


if __name__ == '__main__':
    n = grab(f'{W}/ios/fx_assets/sd_film5.mp4', 5.20, 0.75, 'sds'); print('sds', n)
    interp9.make('sds', n, 'sdh', [1.5 + k / 2 for k in range(38)])
    n = grab(f'{W}/ios/fx_assets/gk_film5.mp4', 9.35, 1.1, 'gks'); print('gks', n)
    interp9.make('gks', n, 'gkh', [1.5 + k / 2 for k in range(60)])
