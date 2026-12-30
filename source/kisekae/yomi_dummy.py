# 判定の演出の にせものの 素材（第4.327版）：動く 四角 だけの 小さな 動画・1色の 絵・1つの 高さの 音（まさちゃんの 絵は 使わない）
#   GitHub の Mac（公開の ios ブランチ）で、判定の演出（yomi.js）の 流れが 本物の WebKit で 動くかを 見る ために 使う（ios/ci/selftest.js の yomi）。test_v327.py も 素材が ない ときに 使う
#   python3 kisekae/yomi_dummy.py <出力フォルダ>   （名前は yomi_art.py の want() と 同じ・ぜんぶで 約 0.3MB）
import os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import yomi_art as Y
COL = {'A': '2a69ae', 'B': 'ac7000', 'C': 'bd2450'}


def make(out):
    from PIL import Image, ImageDraw
    os.makedirs(out, exist_ok=True); ff = lambda *a: subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)
    rgb = lambda b: tuple(int(COL[b][i:i + 2], 16) for i in (0, 2, 4))
    def pic(name, b, size, box=None):
        im = Image.new('RGB', size, rgb(b))
        if box: ImageDraw.Draw(im).rectangle(box, fill=(240, 240, 240))
        im.save(os.path.join(out, name), 'WEBP', quality=80, method=6)
    for t in Y.THEMES:
        for k in Y.KEYS:      # 白い 四角が 上から 下へ 3秒で 動く
            ff('-f', 'lavfi', '-i', f'color=c=0x{COL[k[0]]}:s=270x480:r=60:d=3', '-f', 'lavfi', '-i', 'color=c=0xf0f0f0:s=60x60:r=60:d=3', '-filter_complex', "[0][1]overlay=x=105:y='t/3*420':shortest=1,format=yuv420p",
               '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '32', '-profile:v', 'high', '-g', '60', '-movflags', '+faststart', os.path.join(out, Y.video(t, k)))
            pic(Y.still(t, k), k[0], (270, 480), (105, 418, 164, 477))
        for b in Y.BG: pic(Y.back(t, b), b, (18, 32)); pic(Y.strip(t, b), b, (36, 40)); pic(Y.first(t, b), b, (270, 480), (105, 0, 164, 59))
        ff('-f', 'lavfi', '-i', 'sine=440:r=48000:d=3', '-af', 'volume=0.05', '-c:a', 'aac', '-b:a', '48k', os.path.join(out, Y.sound(t)))
    assert sorted(os.listdir(out)) == sorted(Y.want()), 'もれ'
    return sum(os.path.getsize(os.path.join(out, f)) for f in os.listdir(out))


if __name__ == '__main__':
    d = sys.argv[1]; assert os.path.abspath(d) != os.path.abspath(Y.ROOT), '本物の 素材の 場所には 作らない'
    import shutil
    shutil.rmtree(d, ignore_errors=True); print('にせものの 素材', len(Y.want()), 'こ', f'{make(d):,} B')
