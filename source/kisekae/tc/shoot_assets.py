"""射的抽選（第4.280版・ウルトラパック）の 絵・形・音を アプリに 入れる 形に する。
     python3 kisekae/tc/shoot_assets.py   （もと：ios/tc_src/shoot/＝まさちゃんの 絵と 見本の 音。リポジトリに 入れない）
   できる もの（ios/tc_assets/：build_ios.py が Resources/ に 入れる）
     tc_sh_bg.webp（舞台 1052×1657 の 背景）・tc_sh_btn.webp（タップで撃つ）・tc_sh_hold.webp（保留当選の 板）・tc_sh_plate.webp（お皿の 24コマ）・
     tc_sh_uma1〜7.webp（馬バレの 丸）・tc_sh_icon.webp（入口カードの 絵）・tc_sh_gun_c／n／m.webp（3D の 鉄砲の 色・法線・金属と あらさ）・
     tc_sh_gun.json（3D の 鉄砲の 形の 決めごと：見本の gun_mesh.js の meta）・tc_sh_gun.bin（形の 中身：見本の bin〈base64〉を もどした バイト列）・
     tc_se_sh_shot.m4a（銃声）・tc_se_sh_break.m4a（お皿が 割れる）
   第4.280版：形の 中身を base64 の まま JSON に 入れると、文字の ならびが たまたま 出しては いけない 字（JRA など）に なる ので、バイト列の .bin に 分けた（日蝕の王座の 翼と 同じ）"""
import base64
import json
import os
import shutil
import subprocess

K = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(os.path.dirname(K))
IN = os.path.join(SRC, 'ios', 'tc_src', 'shoot')
OUT = os.environ.get('TC_ASSETS') or os.path.join(SRC, 'ios', 'tc_assets')
IMGS = ['bg', 'btn', 'hold', 'plate', 'gun_c', 'gun_n', 'gun_m'] + [f'uma{i}' for i in range(1, 8)]


def files():
    return ([f'tc_sh_{n}.webp' for n in IMGS] + ['tc_sh_icon.webp', 'tc_sh_gun.json', 'tc_sh_gun.bin', 'tc_se_sh_shot.m4a', 'tc_se_sh_break.m4a'])


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for n in IMGS:
        shutil.copyfile(os.path.join(IN, 'img', n + '.webp'), os.path.join(OUT, f'tc_sh_{n}.webp'))
    shutil.copyfile(os.path.join(IN, 'img', 'shoot_icon.webp'), os.path.join(OUT, 'tc_sh_icon.webp'))
    s = open(os.path.join(IN, 'gun_mesh.js'), encoding='utf-8').read().strip()
    assert s.startswith('window.GUN3D=') and s.endswith(';'), '見本の gun_mesh.js の 形が かわった'
    d = json.loads(s[len('window.GUN3D='):-1])
    assert set(d) == {'meta', 'bin'}, set(d)
    b = base64.b64decode(d['bin'], validate=True)
    L = d['meta']['layout']
    assert max(o + n for o, n in L.values()) <= len(b), '形の 中身が 短い'
    json.dump({'meta': d['meta']}, open(os.path.join(OUT, 'tc_sh_gun.json'), 'w', encoding='utf-8'), separators=(',', ':'))
    open(os.path.join(OUT, 'tc_sh_gun.bin'), 'wb').write(b)
    for n in ('shot', 'break'):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(IN, 'snd', n + '.mp3'), '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart',
                        os.path.join(OUT, f'tc_se_sh_{n}.m4a')], check=True)
    tot = sum(os.path.getsize(os.path.join(OUT, f)) for f in files())
    print(len(files()), 'files', round(tot / 1e6, 2), 'MB →', OUT)
