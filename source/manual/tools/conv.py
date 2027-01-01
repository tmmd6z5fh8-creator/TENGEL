# 撮った画面を説明書用のWebPにする（切り出し・つなぎ合わせ）。座標は2倍のピクセル
#   python3 conv.py <作業フォルダ>       … Web版の写真（man/raw → man/img・man/dims.json・man/raw/meta2.json）
#   python3 conv.py <作業フォルダ> app   … App Store版の写真（man_app/…）。manual/img_app・dims_app.json・meta_app.json にコピーして使う
import json, os, sys
from PIL import Image, ImageDraw
SP = sys.argv[1]
D = '/man_app' if len(sys.argv) > 2 and sys.argv[2] == 'app' else '/man'
RAW = SP + D + '/raw'; IMG = SP + D + '/img'; os.makedirs(IMG, exist_ok=True)
meta = json.load(open(RAW + '/meta.json', encoding='utf-8'))


def top(name, sel, pad):   # 要素の上のふちから pad 上（raw px）。その写真がないときは 0
    m = meta.get(name); b = m and m['b'].get(sel)
    return round((b['y'] - pad) * 2) if b else 0


def gap(name, a, b):   # 要素 a の下と要素 b の上のまん中（raw px）
    m = meta.get(name, {}).get('b', {})
    return round(m[a]['y'] + m[a]['h'] + m[b]['y']) if m.get(a) and m.get(b) else 0


def bottom(name, sel, pad):   # 要素の下のふちから pad 下（raw px）。その写真がないときは None
    m = meta.get(name); b = m and m['b'].get(sel)
    return round((b['y'] + b['h'] + pad) * 2) if b else None


CROP = {  # name: (top, bottom) in raw px。画面が変わっても切る場所がずれないように、要素の位置から決めるものもある
    'result_c': (0, bottom('result_c', '.numbers', 12) if D == '/man_app' else 1330), 'ocr_need': (0, 720),      # 第4.334版：App Store版は 番号の 表まで
    'result_ask': (0, bottom('result_ask', '.tyask', 14)),                       # App Store版（第4.334版）：「どの券種で買う？」まで
    'ocr_done': (0, bottom('ocr_done', '#ocrMsg', 14)),                          # App Store版：読み取ったあとの案内まで
    'record_open': (top('record_open', '[data-act=save]', 21), None),           # 開いた記録の下のボタンから
    'set_mother': (0, top('set_mother', '#slotEdit .mdtools', 12)),             # レースのデータのボタンの前まで（ボタンは md_tools の写真）
}
CROP = {k: v for k, v in CROP.items() if k in meta}
out = {}
_rec = gap('record', '[data-k=amtsum]', '[data-k=buyzf]')   # 記録の欄は「合計」と「買ったゾーン」のあいだで分ける
# App Store版（shots_app.py・第4.123版〜）：判定の 上半分と 下半分は 第2の ゾーンの 上で 分ける（Web版は 今までどおり 1104）
_ra = (top('result_a', 'ol.zones > li:nth-child(2)', 8) or 1104) if D == '/man_app' else 1104
PARTS = {'result_a1': ('result_a', 0, _ra), 'result_a2': ('result_a', _ra, None), 'record_1': ('record', 0, _rec), 'record_2': ('record', _rec, None)}


def save(name, im):
    p = f'{IMG}/s_{name}.webp'
    im.save(p, 'WEBP', quality=80, method=6)
    out[name] = {'w': im.width // 2, 'h': im.height // 2, 'kb': round(os.path.getsize(p) / 1024)}


for f in sorted(os.listdir(RAW)):
    if not f.endswith('.png'):
        continue
    name = f[:-4]
    im = Image.open(f'{RAW}/{f}').convert('RGB')
    if name == 'judge_odds':
        top = im.crop((0, 0, im.width, 480)); bot = im.crop((0, 1140, im.width, im.height))
        gap = 44
        c = Image.new('RGB', (im.width, top.height + gap + bot.height), im.getpixel((20, 300)))
        c.paste(top, (0, 0)); c.paste(bot, (0, top.height + gap))
        d = ImageDraw.Draw(c)
        for k in range(3):
            x = 64 + k * 14; y = top.height + gap // 2
            d.ellipse((x - 3, y - 3, x + 3, y + 3), fill=(150, 156, 172))
        # 左右のふち（カードの線）をつなぐ
        edge = im.getpixel((1, 300));
        d.line((0, top.height, 0, top.height + gap), fill=edge, width=3); d.line((im.width - 1, top.height, im.width - 1, top.height + gap), fill=edge, width=3)
        save(name, c); continue
    if name in CROP:
        a, b = CROP[name]
        im = im.crop((0, a, im.width, b or im.height))
        m = meta.get(name)
        if m:
            m['cropTop'] = a / 2; m['H'] = im.height / 2
    save(name, im)
for pn, (src, a, b) in PARTS.items():
    if not os.path.exists(f'{RAW}/{src}.png'):   # App Store版は「記録」の 写真を 撮らない（予約から 記録まで は 別の 流れ）
        continue
    im = Image.open(f'{RAW}/{src}.png').convert('RGB')
    im = im.crop((0, a, im.width, b or im.height))
    m = json.loads(json.dumps(meta[src])); m['cropTop'] = a / 2; m['H'] = im.height / 2; meta[pn] = m
    save(pn, im)
json.dump(meta, open(RAW + '/meta2.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(out, open(IMG + '/../dims.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
tot = sum(v['kb'] for v in out.values())
for k, v in out.items():
    print(k, v)
print('total KB', tot)
