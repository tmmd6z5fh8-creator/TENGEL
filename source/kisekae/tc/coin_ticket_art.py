# バトルコイン増幅チケットの 絵（第4.280版：まさちゃん 2026/12/12 08:24「一枚目がバトルコイン増幅チケットのデザイン！」）
#   もとの 絵：ios/tc_src/coin_ticket.png（まさちゃんの 絵・すき通った 背景・リポジトリに 入れない）
#   → ios/tc_assets/tk_coin.webp（1200px：トレーニングセンターの 扉の 演出・カードバトルの チケット選び）
#     ios/tc_assets/tk_coin_s.webp（360px：一覧の 小さい 絵）
#   build_ios.py が Resources/ に 入れる（tk_ で はじまる 名前 ＝ restore_assets.py も tc_assets に もどす）
import os, sys
from PIL import Image
W = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src = os.path.join(W, 'ios', 'tc_src', 'coin_ticket.png'); out = os.path.join(W, 'ios', 'tc_assets')
if not os.path.exists(src): sys.exit('もとの 絵が ない：' + src)
im = Image.open(src).convert('RGBA')
bb = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox(); im = im.crop(bb)      # まわりの すき間を 切る
os.makedirs(out, exist_ok=True)
for nm, w in (('tk_coin.webp', 1200), ('tk_coin_s.webp', 360)):
    h = round(im.height * w / im.width)
    im.resize((w, h), Image.LANCZOS).save(os.path.join(out, nm), 'WEBP', quality=90, method=6)
    print(nm, w, h, os.path.getsize(os.path.join(out, nm)))
