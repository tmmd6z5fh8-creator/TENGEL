# カットインの 絵（第4.296版・まさちゃん 2026/12/16 14:10「カットイン演出 デザインは作成済み」：10まい）
#   もとの 絵（まさちゃんの PNG・1706×922・まわりは 透明）＝ ios/cutin_assets/src/<名前>.png
#   アプリに 入れる 形 ＝ ios/cutin_assets/cin_<名前>.webp（はば 1280・透明 そのまま）。build_ios.py が Resources/ に 入れる
#   リポジトリには 入れない（.gitignore：ios/cutin_assets/）。CI（CUTIN_ASSETS=/tmp/empty_art）は 絵なし ＝ カットインは 出ない
#   python3 kisekae/cutin_art.py      （もとの 絵が 新しく なった ものだけ 作り直す・FORCE=1 で 全部）
import os, sys
SRC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.environ.get('CUTIN_ASSETS') or os.path.join(SRC, 'ios', 'cutin_assets')
# 名前（cutin.js の ART と 同じ 順）：青・緑・赤・ピンク・赤薔薇・幻の馬・歯車時計・神様馬・5体の雷馬・幻の馬と神様馬
IDS = ('blue', 'green', 'red', 'pink', 'rose', 'phantom', 'clock', 'god', 'five', 'duo')
W = 1280          # iPhone の はば（390pt）の 1.2倍 × 3倍の 画面で ちょうど くらい
Q, AQ = 84, 92    # 絵・透明の きれいさ


def name(i):
    return f'cin_{i}.webp'


def files():
    """アプリに 入れる 絵（ある もの だけ）"""
    return [name(i) for i in IDS if os.path.exists(os.path.join(ROOT, name(i)))]


def build(force=False):
    from PIL import Image
    made = []
    for i in IDS:
        s, d = os.path.join(ROOT, 'src', i + '.png'), os.path.join(ROOT, name(i))
        if not os.path.exists(s):
            continue
        if not force and os.path.exists(d) and os.path.getmtime(d) >= os.path.getmtime(s):
            continue
        im = Image.open(s).convert('RGBA')
        h = round(im.height * W / im.width)
        im.resize((W, h), Image.LANCZOS).save(d, 'WEBP', quality=Q, alpha_quality=AQ, method=6)
        made.append((name(i), os.path.getsize(d)))
    return made


if __name__ == '__main__':
    got = build(force=os.environ.get('FORCE') == '1')
    for f, n in got:
        print(f, n, 'B')
    have = files()
    print('カットインの 絵：', len(have), '/', len(IDS), 'まい（', ROOT, '）')
    if len(have) != len(IDS):
        sys.exit('※ 足りない 絵が ある：' + ', '.join(name(i) for i in IDS if name(i) not in have))
