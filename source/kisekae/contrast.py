# 色の コントラストの 道具（第4.276版：build_kisekae.py の 見やすさの まもり・boards.py の 結果の ボード）
#   まさちゃん 2026/12/07 23:19「この1000P使っていれる、みたいに色が背景と重なって、枠が消えていたり、文字が読みづらい、枠か分かりづらい壁紙や
#   カスタム結果ボードが無いか全て確認して！見つけたら改善して！」
import re


def rgba_of(c):
    """'#RRGGBB'・'#RGB'・'rgb(…)'・'rgba(…)' → (r, g, b, a)。読めない（transparent など）→ None"""
    c = (c or '').strip()
    m = re.fullmatch(r'#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})', c)
    if m:
        h = m.group(1)
        h = ''.join(x * 2 for x in h) if len(h) == 3 else h
        return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), 1.0)
    m = re.fullmatch(r'rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)', c)
    if m:
        return (float(m.group(1)), float(m.group(2)), float(m.group(3)), float(m.group(4)) if m.group(4) else 1.0)
    return None


def stops(val):
    """色・グラデーションの 中の 色 ぜんぶ（url(…) は 見ない）→ [(r, g, b, a)]"""
    out = []
    for m in re.finditer(r'#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b|rgba?\([^)]*\)', re.sub(r'url\([^)]*\)', '', val or '')):
        x = rgba_of(m.group(0))
        if x: out.append(x)
    return out


def over(fg, bg):
    """fg（r, g, b, a）を bg（r, g, b）の 上に 重ねた 色"""
    a = fg[3]
    return tuple(fg[i] * a + bg[i] * (1 - a) for i in range(3))


def solid_of(val, under):
    """色の 値（グラデーションは 色 ぜんぶ）を under（r, g, b）の 上に 重ねた 色の ならび。色が ない（transparent）→ [under]"""
    st = stops(val)
    return [over(x, under) for x in st] if st else [under]


def _lum3(c):
    f = lambda x: x / 12.92 if x <= .03928 else ((x + .055) / 1.055) ** 2.4
    r, g, b = (x / 255 for x in c[:3])
    return .2126 * f(r) + .7152 * f(g) + .0722 * f(b)


def cr3(a, b):
    la, lb = _lum3(a), _lum3(b)
    return (max(la, lb) + .05) / (min(la, lb) + .05)


def de3(a, b):
    """色の ちがい（CIE76：Lab の きょり）"""
    def lab(c):
        def f(x):
            x /= 255
            return x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4
        r, g, b = (f(x) for x in c[:3])
        X, Y, Z = (.4124 * r + .3576 * g + .1805 * b) / .95047, .2126 * r + .7152 * g + .0722 * b, (.0193 * r + .1192 * g + .9505 * b) / 1.08883
        g_ = lambda t: t ** (1 / 3) if t > .008856 else 7.787 * t + 16 / 116
        return 116 * g_(Y) - 16, 500 * (g_(X) - g_(Y)), 200 * (g_(Y) - g_(Z))
    A, B = lab(a), lab(b)
    return sum((x - y) ** 2 for x, y in zip(A, B)) ** .5


def hex3(c):
    return '#%02X%02X%02X' % tuple(max(0, min(255, round(x))) for x in c[:3])


def ink_on(ink, bgval, page, min_c=4.5):
    """bgval（グラデーション・模様も）の どの 色の 上でも min_c 以上に なる 字の 色。足りて いれば ink の まま。
       明るい 字が 明るい 帯で 足りない（かわいい：白い 字・ピンクの 帯）→ 帯の いちばん こい 色を くらく した 色"""
    pg = over(stops(page)[0], (255, 255, 255)) if stops(page) else (255, 255, 255)
    bgs = solid_of(bgval, pg); a = rgba_of(ink)
    if not a or not bgs:
        return ink
    a = a[:3]
    worst = lambda c: min(cr3(c, b) for b in bgs)
    if worst(a) >= min_c:
        return ink
    dark = min(bgs, key=_lum3)
    lighter = _lum3(a) > sum(_lum3(b) for b in bgs) / len(bgs)
    if lighter:
        for k in range(1, 21):          # まず 字を 明るく
            c = tuple(x + (255 - x) * k / 20 for x in a)
            if worst(c) >= min_c:
                return hex3(c)
    for k in range(1, 41):              # 帯の こい 色を くらく（色みは 帯の まま）
        c = tuple(x * (1 - k / 40) for x in dark)
        if worst(c) >= min_c:
            return hex3(c)
    return '#000000' if worst((0, 0, 0)) >= worst((255, 255, 255)) else '#FFFFFF'


def deepen(color, bgs, min_c):
    """色みは そのまま、bgs（(r, g, b) の ならび）の どれの 上でも min_c 以上に なるまで こく または 明るく する
       （近い 方を えらぶ・16進に まるめても 下まわらない ように 少し 上を めざす）。どちらでも 届かない → None"""
    a = rgba_of(color)
    if not a or not bgs:
        return None
    c = a[:3]
    worst = lambda x: min(cr3(x, b) for b in bgs)
    if worst(c) >= min_c:
        return hex3(c)
    for k in range(1, 81):
        f = k / 80
        for x in (tuple(v * (1 - f) for v in c), tuple(v + (255 - v) * f for v in c)):
            h = hex3(x)
            if worst(rgba_of(h)[:3]) >= min_c + 0.05:
                return h
    return None
