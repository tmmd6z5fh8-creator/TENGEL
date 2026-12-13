"""ウルトラパックの 絵を アプリに 入れる 形に する（第4.280版）。
     python3 kisekae/ultra/ultra_art.py
   もと（ios/ultra_assets/src/：リポジトリに 入れない）
     push_<id>.png  … 的中ボタンの 絵（見本の PUSH を すき通りで 撮った もの・テンゲルカードバトルは 新しく 作った もの）
     still_<id>.png … 壁紙の 止まった 絵（shoot_stills.js：アプリと 同じ コードで 1170×480）
     board_tcb.png  … テンゲルカードバトルの 結果ボード（まさちゃんの 絵・すき通り。第4.285版：見出しの「的中！」を 消した 絵 1429×1101 → 見出しは アプリの 字）
   できる もの（ios/ultra_assets/）
     kg_<id>_push.webp  … PUSHボタンの 絵（push_art.py と 同じ 作り方：すき通りを ととのえる・余白を 切る・面積を そろえた 大きさ・いちばん 大きく 出す ときの 幅 × DPR）
     kg_<id>_still.webp … 上の絵の 止まった 絵（1170×480）／ kg_<id>_thumb.webp … 選ぶ 画面の 小さな 絵（390×160）
     ultra.json         … 台帳（PUSH の 出す 大きさ w・h）
     kg_tcb_t_board_a／_b／_e.webp … テンゲルカードバトルの 結果ボードを 3つに 切った もの（上 0〜680・まん中 690〜780〈のばす〉・下 790〜いちばん 下 → はば 1050）"""
import json
import os
import sys

import numpy as np
from PIL import Image

K = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(K))
import push_art as PA  # noqa: E402
import ultra as UL  # noqa: E402

OUT = UL.ASSETS
IN = os.path.join(OUT, 'src')


def push(tid):
    im = PA.clean(Image.open(os.path.join(IN, f'push_{tid}.png')))
    w, h = PA.disp(im.width, im.height)
    pz = max(1, min(PA.PZ_MAX, PA.FIT_W / w, PA.FIT_H / h))
    iw = min(im.width, int(round(w * pz * PA.PARAMS['dpr'])))
    ih = int(round(im.height * iw / im.width))
    if iw < im.width:
        im = im.convert('RGBa').resize((iw, ih), Image.LANCZOS).convert('RGBA')
        a = np.array(im); a[a[..., 3] == 0, :3] = 0; im = Image.fromarray(a, 'RGBA')
    f = f'kg_{tid}_push.webp'
    im.save(os.path.join(OUT, f), 'WEBP', quality=PA.PARAMS['q'], method=PA.PARAMS['method'], alpha_quality=100, exact=False)
    back = Image.open(os.path.join(OUT, f))
    assert back.size == (iw, ih) and back.mode == 'RGBA', (tid, back.size, back.mode)
    return dict(f=f, w=w, h=h, iw=iw, ih=ih, pz=round(pz, 3), size=os.path.getsize(os.path.join(OUT, f)))


def stills(tid):
    im = Image.open(os.path.join(IN, f'still_{tid}.png')).convert('RGB')
    if im.size != (1170, 480):
        im = im.resize((1170, 480), Image.LANCZOS)
    im.save(os.path.join(OUT, UL.still(tid)), 'WEBP', quality=80, method=6)
    im.resize((390, 160), Image.LANCZOS).save(os.path.join(OUT, UL.thumb(tid)), 'WEBP', quality=80, method=6)
    return os.path.getsize(os.path.join(OUT, UL.still(tid))), os.path.getsize(os.path.join(OUT, UL.thumb(tid)))


# 第4.284版（まさちゃん 2026/12/13 07:27「テンゲルカードバトルのプッシュボタンと結果ボードは、十一枚目と十二枚目を使用して！」）：
#   結果ボードの 絵を 上（幻の馬と 神様馬・王冠・「的中！」・金の 枠の 上）・まん中（緑の 板：1行の 数で のばす）・下（金の 枠の 下・宝石）に 切る。
#   切る ところは 板の 横の 金の 線が まっすぐな ところ（680・690・780・790）。CSS は ultra/__init__.py の BOARD['tcb']
#   第4.285版（まさちゃん 12/13 09:34「結果ボードに初めから入っていた的中！は消したから…」）：新しい 絵（1429×1101）も 同じ 所で 切る（板の 形は 同じ）。下は いちばん 下まで
TCB_CUT = (('a', 0, 680), ('b', 690, 780), ('e', 790, None))


def board_tcb(out=OUT):
    src = os.path.join(IN, 'board_tcb.png')
    if not os.path.exists(src):
        return None
    im = Image.open(src).convert('RGBA')
    assert im.width == 1429 and 1090 <= im.height <= 1110, im.size
    res = {}
    for nm, y0, y1 in TCB_CUT:
        y1 = im.height if y1 is None else y1
        h = int(round((y1 - y0) * 1050 / im.width))
        f = f'kg_tcb_t_board_{nm}.webp'
        im.crop((0, y0, im.width, y1)).resize((1050, h), Image.LANCZOS).save(os.path.join(out, f), 'WEBP', quality=86, method=6, alpha_quality=100, exact=False)
        res[f] = os.path.getsize(os.path.join(out, f))
    return res


if __name__ == '__main__':
    man = dict(v=1, push={}, still={})
    for tid in UL.IDS:
        man['push'][tid] = push(tid)
        man['still'][tid] = stills(tid)
        e = man['push'][tid]
        print(f"{tid:8s} PUSH {e['w']}x{e['h']}（×{e['pz']}）→ {e['iw']}x{e['ih']} {e['size'] / 1e3:.0f}KB・止まった 絵 {man['still'][tid][0] / 1e3:.0f}KB・小さな 絵 {man['still'][tid][1] / 1e3:.0f}KB")
    json.dump(man, open(os.path.join(OUT, 'ultra.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('テンゲルカードバトルの 結果ボード', board_tcb())
