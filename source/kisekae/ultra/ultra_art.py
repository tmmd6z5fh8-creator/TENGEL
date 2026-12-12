"""ウルトラパックの 絵を アプリに 入れる 形に する（第4.280版）。
     python3 kisekae/ultra/ultra_art.py
   もと（ios/ultra_assets/src/：リポジトリに 入れない）
     push_<id>.png  … 的中ボタンの 絵（見本の PUSH を すき通りで 撮った もの・テンゲルカードバトルは 新しく 作った もの）
     still_<id>.png … 壁紙の 止まった 絵（shoot_stills.js：アプリと 同じ コードで 1170×480）
   できる もの（ios/ultra_assets/）
     kg_<id>_push.webp  … PUSHボタンの 絵（push_art.py と 同じ 作り方：すき通りを ととのえる・余白を 切る・面積を そろえた 大きさ・いちばん 大きく 出す ときの 幅 × DPR）
     kg_<id>_still.webp … 上の絵の 止まった 絵（1170×480）／ kg_<id>_thumb.webp … 選ぶ 画面の 小さな 絵（390×160）
     ultra.json         … 台帳（PUSH の 出す 大きさ w・h）"""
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


if __name__ == '__main__':
    man = dict(v=1, push={}, still={})
    for tid in UL.IDS:
        man['push'][tid] = push(tid)
        man['still'][tid] = stills(tid)
        e = man['push'][tid]
        print(f"{tid:8s} PUSH {e['w']}x{e['h']}（×{e['pz']}）→ {e['iw']}x{e['ih']} {e['size'] / 1e3:.0f}KB・止まった 絵 {man['still'][tid][0] / 1e3:.0f}KB・小さな 絵 {man['still'][tid][1] / 1e3:.0f}KB")
    json.dump(man, open(os.path.join(OUT, 'ultra.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
