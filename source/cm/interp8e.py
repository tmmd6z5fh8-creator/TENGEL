# CM 第8弾 35秒版 第4版：PUSH → 爆発 → 神様極的中（12/18 18:01「一枚目のプッシュ押して二枚目のシーンからの三枚目にする！繋ぎ目自然に綺麗にしてね！」）
#   爆発は 第3版の コマ（/tmp/cm8d/film/sdk_062〜077＝極ど的中 7.08〜7.33秒）を そのまま 使う
#   python3 interp8e.py → /tmp/cm8e/film/gkm_000〜079.jpg（神様極的中：白い 光 9.10秒 → エンブレム → 10.42秒・60コマ/秒・速さは アプリと 同じ）
import os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import interp9

W = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = '/tmp/cm8e/film'; os.makedirs(OUT, exist_ok=True)
interp9.FILM = OUT

if __name__ == '__main__':
    for f in os.listdir(OUT):
        if f.startswith(('gkq_', 'gkm_')): os.remove(os.path.join(OUT, f))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '9.0', '-i', f'{W}/ios/fx_assets/gk_film5.mp4', '-t', '1.5', '-q:v', '2', f'{OUT}/gkq_%03d.jpg'], check=True)
    n = len([f for f in os.listdir(OUT) if f.startswith('gkq_')]); print('gkq', n)
    interp9.make('gkq', n, 'gkm', [3 + k / 2 for k in range(80)])
