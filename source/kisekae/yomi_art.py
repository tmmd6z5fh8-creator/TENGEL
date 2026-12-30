# 判定の 演出の 素材（第4.327版・まさちゃん 2026/12/30 21:43「これ、画像を読み込んだ瞬間に出る演出にして！」・TENGER_Duo.zip）
#   もと（まさちゃんの 動画・1080×1920・60コマ・3秒・約22Mbps）＝ ios/yomi_assets/src/<01|02>/TENGER_<A|B|C1|C2|C3>.mp4・音 src/<01|02>.wav・src/manifest.json・src/README.txt
#   アプリに 入れる 形 ＝ ios/yomi_assets/ の ym_*（build_ios.py が Resources/ に 入れる。リポジトリには 入れない：.gitignore。CI は なし ＝ 判定の 演出は 出ない）
#     ym_<絵>_<層>.mp4   … 動画（1080×1920・60コマの まま CRF 25・音なし：音は 下の m4a を 動画と いっしょに 鳴らす＝「効果音」の 設定を 守る）
#     ym_<絵>_<層>.webp  … 動画の さいごの 1まい（「演出を控えめにする」・動画が 動かない とき）
#     ym_<絵>_f<A|B|C>.webp … 動画の はじめの 1まい（C層①②③は 同じ）：判定が 分かった 瞬間に すぐ 出す → 動画が 動きだしたら どける（つなぎ目は 見えない）
#     ym_<絵>_b<A|B|C>.webp … 画面の 上と 下の あき（9:16 の 外）の いちばん 下に しく 絵：動画の 上と 下の はしの 色（小さい）
#     ym_<絵>_s<A|B|C>.webp … その 上に 重ねる 絵：動画の 上と 下の はしを 鏡に うつして ぼかした もの（上の 半分＝上の あき・下の 半分＝下の あき）
#     ym_<絵>.m4a        … 音（48kHz ステレオ・AAC 160kbps）
#   絵：01＝テンゲル・02＝仔馬の花園（かわいい 壁紙の とき：yomi.js の CUTE）
#   python3 kisekae/yomi_art.py        （もとが 新しい もの・ない もの だけ 作る。FORCE=1 で 全部。動画は 1本 約40秒）
import os, subprocess, sys
SRC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.environ.get('YOMI_ASSETS') or os.path.join(SRC, 'ios', 'yomi_assets')
THEMES = ('01', '02')
KEYS = ('A', 'B', 'C1', 'C2', 'C3')      # yomi.js の KEY と 同じ（C0 → C1・C1 → C2・C2 → C3）
BG = ('A', 'B', 'C')
CRF = 25
LAST = 179                                # さいごの コマ（60コマ × 3秒）
MIR = 300                                 # 鏡に うつす 高さ（1080 の はばで。画面の はば 402pt なら 111pt の あき まで：yomi.js の MIR と 同じ）


def video(t, k): return f'ym_{t}_{k}.mp4'
def still(t, k): return f'ym_{t}_{k}.webp'
def first(t, b): return f'ym_{t}_f{b}.webp'
def back(t, b): return f'ym_{t}_b{b}.webp'
def strip(t, b): return f'ym_{t}_s{b}.webp'
def sound(t): return f'ym_{t}.m4a'


def want():
    out = []
    for t in THEMES:
        out += [video(t, k) for k in KEYS] + [still(t, k) for k in KEYS] + [g(t, b) for g in (first, back, strip) for b in BG] + [sound(t)]
    return out


def files():
    """アプリに 入れる もの。1つでも 足りない ときは 1つも 入れない（とちゅうの 形で 出さない）"""
    w = want()
    return w if all(os.path.exists(os.path.join(ROOT, n)) for n in w) else []


def _ff(*a): subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)


def _new(dst, *src):
    return bool(os.environ.get('FORCE')) or not os.path.exists(dst) or any(os.path.getmtime(s) > os.path.getmtime(dst) for s in src)


def _frame(p, n):
    """動画 p の n コマめ（RGB・小数）"""
    import numpy as np
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-vf', f'select=eq(n\\,{n})', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.uint8).reshape(1920, 1080, 3).astype(np.float32)


# ---------- 上と 下の あきに しく 絵 ----------
def edges(a):
    """動画の 上の はし（5%）の 色 → 下の はし（5%）の 色 へ なめらかに かわる 絵（180×320・横は ぼかす）。画面 いっぱいに のばして しく"""
    import numpy as np
    from PIL import Image, ImageFilter
    def row(x):
        p = np.pad(x.mean(0, keepdims=True), ((0, 0), (300, 300), (0, 0)), mode='edge')
        im = Image.fromarray(np.clip(np.repeat(p, 9, 0), 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(100))
        return np.asarray(im).astype(np.float32)[4, 300:1380][3::6]                       # 180 こ
    top, bot = row(a[:96]), row(a[-96:]); y = np.clip((np.arange(320) / 319 - .1) / .8, 0, 1); w = (y * y * (3 - 2 * y))[:, None, None]
    im = top[None] * (1 - w) + bot[None] * w + np.random.default_rng(1).uniform(-.5, .5, (320, 180, 1))      # ごく 小さい ゆらぎ：暗い 色の だんだん（しま）を 出さない
    return Image.fromarray(np.clip(im, 0, 255).round().astype(np.uint8))


def mirror(a):
    """上の はし・下の はしを 鏡に うつして ぼかした 帯（どちらも 1080×600 → 360×200・まん中が さかい目）を 上下に ならべた 1まい（360×400）。
    あきが「ピントの 合って いない 花や 空の つづき」に 見える"""
    import numpy as np
    from PIL import Image, ImageFilter
    def soft(x):
        p = np.pad(x, ((80, 80), (80, 80), (0, 0)), mode='edge'); im = Image.fromarray(np.clip(p, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(17))
        return im.crop((80, 80, 80 + 1080, 80 + 2 * MIR)).resize((360, 200), Image.LANCZOS)
    # 上は いちばん 上の 120 行を のばして うつす（その 下の「TENGER」の 字が さかさまに うつらない ように）
    sky = a[np.linspace(119, 0, MIR).round().astype(int)]
    top = np.concatenate([sky, a[:MIR]]); bot = np.concatenate([a[-MIR:], a[-MIR:][::-1]])
    o = Image.new('RGB', (360, 400)); o.paste(soft(top), (0, 0)); o.paste(soft(bot), (0, 200)); return o


def main():
    import numpy as np
    from PIL import Image
    s = os.path.join(ROOT, 'src'); mp4 = lambda t, k: os.path.join(s, t, f'TENGER_{k}.mp4'); out = lambda n: os.path.join(ROOT, n)
    lack = [p for t in THEMES for p in [mp4(t, k) for k in KEYS] + [os.path.join(s, t + '.wav')] if not os.path.exists(p)]
    if lack: sys.exit('※ 判定の 演出の もとが ない：' + '・'.join(os.path.relpath(p, SRC) for p in lack))
    for t in THEMES:
        for k in KEYS:
            if _new(out(video(t, k)), mp4(t, k)):
                tmp = out('tmp_' + video(t, k))
                _ff('-i', mp4(t, k), '-an', '-c:v', 'libx264', '-preset', 'veryslow', '-profile:v', 'high', '-level', '4.2', '-crf', str(CRF), '-pix_fmt', 'yuv420p', '-bf', '3', '-refs', '4', '-g', '60', '-aq-mode', '3',
                    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-map_metadata', '-1', '-movflags', '+faststart', tmp)
                os.replace(tmp, out(video(t, k)))
            if _new(out(still(t, k)), mp4(t, k)):
                Image.fromarray(_frame(mp4(t, k), LAST).astype(np.uint8)).resize((810, 1440), Image.LANCZOS).save(out(still(t, k)), 'WEBP', quality=80, method=6)
        for b, k in zip(BG, ('A', 'B', 'C1')):
            p = mp4(t, k)
            if _new(out(first(t, b)), p): Image.fromarray(_frame(p, 0).astype(np.uint8)).save(out(first(t, b)), 'WEBP', quality=82, method=6)
            if _new(out(back(t, b)), p) or _new(out(strip(t, b)), p):
                a = (_frame(p, 60) + 2 * _frame(p, LAST)) / 3
                edges(a).save(out(back(t, b)), 'WEBP', quality=96, method=6); mirror(a).save(out(strip(t, b)), 'WEBP', quality=86, method=6)
        w = os.path.join(s, t + '.wav')
        if _new(out(sound(t)), w): _ff('-i', w, '-c:a', 'aac', '-b:a', '160k', '-map_metadata', '-1', '-movflags', '+faststart', out(sound(t)))
    old = [f for f in os.listdir(ROOT) if f.startswith('ym_') and f not in want()]      # 前の 形で 作った もの
    for f in old: os.remove(out(f))
    have = [n for n in want() if os.path.exists(out(n))]
    print('判定の 演出：', len(have), '/', len(want()), 'こ（', ROOT, '）', f'{sum(os.path.getsize(out(n)) for n in have):,} B・動画 {sum(os.path.getsize(out(n)) for n in have if n.endswith(".mp4")):,} B', f'・使わなく なった もの {len(old)}こ を 消した' if old else '')


if __name__ == '__main__':
    main()
