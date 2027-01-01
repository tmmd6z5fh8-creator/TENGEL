"""ウルトラパック（第4.280版・まさちゃん 2026/12/12 08:24「4400円のウルトラパックとして課金式でアプリに入れて！」）の 壁紙 6つ。
   買った 人だけ 出る（未開放）。1つずつ ポイントか 壁紙チケットで 解放する（値段は まさちゃんの 指定）：
     1.歯車時計 25,000P（gear）・2.牧場 25,000P（farm）・3.日蝕の王座 25,000P（eclipse）・4.テンゲルカードバトル 15,000P（tcb）・
     5.月影の星海（幻の馬）35,000P（moon）・6.暁の天宮（神様馬）35,000P（dawn）
   上の絵は WebGL の 動く 壁紙（kisekae/ultra/gl/<id>.js：作業場の 見本ページから gl_conv.py が 作る）。アプリでは 絵が 読めるまで と 動かせない ときは 止まった 絵（kg_<id>_still.webp）。
   的中の PUSH は 見本と 同じ 絵（kg_<id>_push.webp：ultra_art.py）を「光る・へこむ・はじける」の コードで 動かす（ほかの テーマと 同じ：第4.148版）。
   結果の ボードは 見本の ボードの 絵（額縁・窓・帯・飾り）を アプリの ボードの 形（.rb › .hd・.card）に CSS で のせる（board_extra）。
   絵・形（kg_<id>_*）は リポジトリに 入れない（ios/ultra_assets/：collect_assets.py・ultra_art.py）。ここは 色・字・形・CSS だけ。
   pack/ と 同じ 形で themes20（色）・gen_fx（上の絵・PUSH の 記号）・push_events（PUSH）・boards（ボード）・build_kisekae（一覧）に 足す"""
import json
import os
import random

K = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(os.path.dirname(K))
ASSETS = os.environ.get('ULTRA_ASSETS') or os.path.join(SRC, 'ios', 'ultra_assets')

ORDER = ['gear', 'farm', 'eclipse', 'tcb', 'moon', 'dawn']      # まさちゃんの 指定の 順（1〜6）
IDS = list(ORDER)
CAT = 8
CAT_NAME = 'ウルトラパック'
PRODUCT = 'jp.tengel.app.ultra1'
# 第4.321版（まさちゃん 2026/12/28 14:10「全ての壁紙をあと7000Pずつ高くして！」）：6つとも ＋7,000P（25,000・15,000・35,000 → 32,000・22,000・42,000P）
PRICE = dict(gear=32000, farm=32000, eclipse=32000, tcb=22000, moon=42000, dawn=42000)
NAMES = dict(gear='歯車時計', farm='牧場', eclipse='日蝕の王座', tcb='テンゲルカードバトル', moon='月影の星海', dawn='暁の天宮')
DESC = dict(gear='時計とダービー', farm='おりがみのおひるね', eclipse='黒い太陽と紅の翼', tcb='幻の馬と神様馬のカード', moon='三日月の幻の馬', dawn='雲の上の神様馬')
ALT = dict(
    gear='木の大きな置き時計。文字盤の歯車と金のチェーンが回り、チェーンにつかまった4頭の馬が順番にコースを1周する。針は今の時刻',
    farm='おりがみの牧場。草の上でおりがみの馬がすやすや眠り、ときどき大きな手が頭を撫でて、ほうきとちりとりがお掃除をする',
    eclipse='黒い太陽の下、紅の翼が大きく羽ばたく王座の間。左右のバラがときどき赤く光る',
    tcb='夜の参道。灯籠とお堂の明かりがゆらめき、左の幻の馬のカードと右の神様馬のカードのオーラが強くなったり弱くなったりする',
    moon='三日月にもたれて眠る幻の馬。星がまたたき、オーロラがゆらめき、ときどき鼻から「ふんっ」と煙が出る。カードが神様馬の国へ飛んでいく',
    dawn='ふわふわの雲の上の神様馬。雲がもこもこ動き、ちょうちょが飛び、ときどきカードが飛んでくる')
CODES = dict(gear='ug', farm='uf', eclipse='ue', tcb='ut', moon='um', dawn='ud')      # 的中ボタンの 記号（ほかの テーマと かぶらない 2文字）
ASPECT = (1958, 803)                                                                      # 見本の 壁紙の 大きさ（390×160 と ほぼ 同じ 比）


def still(tid):
    return f'kg_{tid}_still.webp'


def thumb(tid):
    return f'kg_{tid}_thumb.webp'


def gl_file(tid):
    return f'ksgl_{tid}.js'


# ---------------------------------------------------------------- 色（アプリの 画面ぜんたい：themes20 と 同じ 形の v）
def pal(dark, bg, card, ink, sub, line, acc, hd, hdInk, logo, btn, btnInk, font, dfont, dw='800', **over):
    a = (lambda c, k: f'rgba({int(c[1:3], 16)},{int(c[3:5], 16)},{int(c[5:7], 16)},{k})')
    v = dict(bg=bg, ink=ink, sub=sub, card=card, cardB=f'1px solid {line}', cardO='0 solid transparent',
             cardS='0 8px 22px rgba(0,0,0,.42)' if dark else '0 6px 18px rgba(70,40,90,.12)',
             radius='12px', rs='8px', font=f'"{font}"', dfont=f'"{dfont}"', dw=dw, logo=logo,
             logoS=f'0 0 12px {a(logo, .45)}' if dark else 'none',
             iii=acc, iiiB='0 solid transparent', iiiR='2px', hd=hd, hdInk=hdInk, hdB='0 solid transparent',
             mBg=a(acc, .08), mLine=a(acc, .55), mInk=ink, pill=a(ink, .05) if dark else '#FFFFFF', pillLine=a(acc, .4), pillInk=ink,
             coin=acc, coinInk='#1A1205' if dark else '#FFFFFF', badge=card, badgeInk=logo if dark else acc, badgeB=f'1.5px solid {acc}',
             tagBg=a(acc, .08), tagInk=ink, tagLine=line, warnBg=a(acc, .16), warnInk=ink,
             zBg=a(ink, .03) if dark else a(acc, .04), zB=f'1px solid {line}', znBg=acc, znInk='#1A1205' if dark else '#FFFFFF',
             znB='0 solid transparent', znR='4px', znS='none', acc=acc, nR='6px', w2B='1.5px solid #8A8A8A', sep=f'1px solid {line}',
             btn=btn, btnInk=btnInk, btnB='0 solid transparent', btnR='10px', btnS=f'0 0 14px {a(btn, .35)}' if dark else f'0 3px 10px {a(btn, .3)}',
             btn2='transparent', btn2Ink=logo if dark else acc, btn2B=f'1.5px solid {acc}',
             tab=bg, tabB=f'1px solid {line}', tabInk=sub, tabOn=a(acc, .14), tabOnInk=logo if dark else acc,
             tabR='10px', sel=acc, selInk='#1A1205' if dark else '#FFFFFF', h1=logo if dark else acc)
    v.update(over)
    if 'tabOn' not in over:      # 第4.280版：選んだ タブの 面は 下の 帯に 重ねた 色（不透明）に して、字の 色の 直し（build_kisekae.fix_contrast）が 効くように
        t, k = v['tab'], .14
        v['tabOn'] = '#%02X%02X%02X' % tuple(round(int(acc[i:i + 2], 16) * k + int(t[i:i + 2], 16) * (1 - k)) for i in (1, 3, 5))
    return v


SERIF, GOTH, MARU = 'Shippori Mincho B1', 'Zen Kaku Gothic New', 'Zen Maru Gothic'
FONTS_SERIF = ['Shippori+Mincho+B1:wght@800', 'Zen+Kaku+Gothic+New:wght@500;700']
FONTS_MARU = ['Zen+Maru+Gothic:wght@500;700;900']

# 第4.280版：牧場と 暁の天宮の アクセントを 少し 濃く（前 #3F8A2F・#B5752A：選んだ タブ・流れの 字が 白い 面の 上で 4.5 に 届かなかった）
V = dict(
    gear=pal(True, '#0D1A12', '#14261B', '#F2EAD6', '#B9B09A', '#2F4A35', '#E2B85A', 'linear-gradient(180deg,#3B1B0D,#5C2C14)', '#F6E7C4', '#F4D27A',
             '#D4A24A', '#1A1205', GOTH, SERIF, tab='#0A140E'),
    farm=pal(False, '#F3EFE2', '#FFFDF5', '#34402C', '#5E6852', '#D8D0B6', '#367527', 'linear-gradient(180deg,#67B04F,#4F9A3F)', '#FFFFFF', '#FFFFFF',
             '#4F9A3F', '#FFFFFF', MARU, MARU, dw='900', tab='#FBF8EF', warnInk='#8A3A12', warnBg='rgba(224,112,58,.14)'),
    eclipse=pal(True, '#0B0608', '#170B0E', '#EEE3E6', '#B9A2A9', '#3B1C23', '#E8475A', 'linear-gradient(180deg,#24070D,#45101A)', '#F3DDE1', '#F3D27A',
                '#C21F34', '#FFFFFF', GOTH, SERIF, tab='#080405', coinInk='#FFFFFF', znInk='#FFFFFF', selInk='#FFFFFF'),
    tcb=pal(True, '#0C120F', '#152019', '#EFE6CF', '#B4AA8F', '#3B3A2B', '#D9B35F', 'linear-gradient(180deg,#0A1A12,#183526)', '#F3E9CC', '#F0C75C',
            '#D9B35F', '#1A1205', GOTH, SERIF, tab='#08100C'),
    moon=pal(False, '#F2EEFA', '#FFFFFF', '#33284F', '#665A88', '#DDD3F0', '#7B48D0', 'linear-gradient(180deg,#2A1A55,#3E2876)', '#F4EEFF', '#F6D27A',
             '#7B48D0', '#FFFFFF', GOTH, SERIF, tab='#FBF9FF', h1='#5B2FB0', btn2Ink='#5B2FB0'),
    dawn=pal(False, '#FBF1F4', '#FFFFFF', '#4A3145', '#7C5D73', '#ECD2DC', '#8E5C21', 'linear-gradient(180deg,#F9DCE8,#F3C8DB)', '#4A3145', '#B0741C',
             '#C45C8C', '#FFFFFF', MARU, MARU, dw='900', tab='#FFFAFC', h1='#B0741C'),
)
FONTS = dict(gear=FONTS_SERIF, farm=FONTS_MARU, eclipse=FONTS_SERIF, tcb=FONTS_SERIF, moon=FONTS_SERIF, dawn=FONTS_MARU)

# 画面の 背景（うすい 光）：テーマの 絵の 色を ほんのり
BGCSS = dict(
    gear='background-image:radial-gradient(ellipse 70% 28% at 50% 0%,rgba(226,184,90,.10),transparent 70%)',
    farm='background-image:radial-gradient(ellipse 80% 30% at 50% 0%,rgba(103,176,79,.12),transparent 70%)',
    eclipse='background-image:radial-gradient(ellipse 70% 30% at 50% 0%,rgba(232,71,90,.12),transparent 70%)',
    tcb='background-image:radial-gradient(ellipse 70% 28% at 50% 0%,rgba(217,179,95,.10),transparent 70%)',
    moon='background-image:radial-gradient(ellipse 80% 30% at 50% 0%,rgba(139,87,216,.10),transparent 70%)',
    dawn='background-image:radial-gradient(ellipse 80% 30% at 50% 0%,rgba(244,180,210,.22),transparent 70%)',
)


def theme(tid):
    return dict(id=tid, cat=CAT, name=NAMES[tid], desc=DESC[tid], title=NAMES[tid] + '（ウルトラパック）', banner=tid, alt=ALT[tid],
                fonts=FONTS[tid], v=dict(V[tid]), chk={}, css=[('', BGCSS[tid])], orn='',
                guide=dict(colors=[(V[tid]['bg'], '地'), (V[tid]['acc'], 'アクセント'), (V[tid]['card'], 'カード'), (V[tid]['ink'], '文字')],
                           fonts=f"見出し：{V[tid]['dfont'].strip(chr(34))}<br>本文：{V[tid]['font'].strip(chr(34))}", shape='WebGL の 動く 壁紙・見本の 絵の 的中ボタンと 結果ボード',
                           pic=ALT[tid]))


def themes():
    return [theme(t) for t in IDS]


# ---------------------------------------------------------------- 上の絵（判定タブの いちばん 上）
def banner(tid):
    """(html, css)：止まった 絵（WebGL が 読めるまで・動かせない とき）。動く 絵は kisekae.js が ksgl_<id>.js を 読んで 重ねる（payload の bnr.gl）"""
    html = f'<img class="bnr kgp" src="{still(tid)}" alt="{ALT[tid]}" decoding="async">'
    return html, '.kgp{object-fit:cover}'


# ---------------------------------------------------------------- 的中ボタン（絵は kg_<id>_push.webp：コードの 面は 使わない）
def _doc(w, h, body):
    return f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {w} {h}' width='{w}' height='{h}'>{body}</svg>"


def _url(svg):
    from urllib.parse import quote
    return 'data:image/svg+xml,' + quote(svg, safe="/:=,'() ")


def _piece(svg):
    return f'background-image:url("{_url(svg)}")'


def _star(c, c2='#FFFFFF'):
    return _doc(20, 20, f"<path d='M10 1 12.2 7.8 19 10 12.2 12.2 10 19 7.8 12.2 1 10 7.8 7.8Z' fill='{c}'/><circle cx='10' cy='10' r='2.2' fill='{c2}'/>")


def _gem(c, c2, c3):
    return _doc(20, 20, f"<path d='M10 1 19 10 10 19 1 10Z' fill='{c}'/><path d='M10 1 19 10 10 10Z' fill='{c2}'/><path d='M1 10 10 19 10 10Z' fill='{c3}'/>")


def _petal(c, c2):
    return _doc(20, 20, f"<path d='M10 1C15 5 15 13 10 19C5 13 5 5 10 1Z' fill='{c}'/><path d='M10 4C12 8 12 13 10 17' fill='none' stroke='{c2}' stroke-width='1'/>")


def _gear(c, c2):
    t = ''.join(f"<rect x='8.6' y='0.5' width='2.8' height='4' rx='.6' fill='{c}' transform='rotate({k * 45} 10 10)'/>" for k in range(8))
    return _doc(20, 20, t + f"<circle cx='10' cy='10' r='6.6' fill='{c}'/><circle cx='10' cy='10' r='2.6' fill='{c2}'/>")


def _daisy():
    p = ''.join(f"<ellipse cx='10' cy='4.2' rx='2.2' ry='3.8' fill='#FFFFFF' stroke='#E6DFC8' stroke-width='.5' transform='rotate({k * 40} 10 10)'/>" for k in range(9))
    return _doc(20, 20, p + "<circle cx='10' cy='10' r='3.2' fill='#F5C33B'/>")


def _carrot():
    return _doc(20, 20, "<path d='M6 7 14 5 10 19Z' fill='#F07A2A'/><path d='M8 4C7 1 9 1 10 4C10 1 12 1 12 4' fill='none' stroke='#5FA84A' stroke-width='1.8' stroke-linecap='round'/>")


def _tri(c, c2):
    return _doc(20, 20, f"<path d='M2 17 10 2 18 17Z' fill='{c}'/><path d='M10 2 18 17 10 13Z' fill='{c2}'/>")


def _moon(c):
    return _doc(20, 20, f"<path d='M13.5 2.5A8 8 0 1 0 17.5 15 6.6 6.6 0 1 1 13.5 2.5Z' fill='{c}'/>")


def _cloud():
    return _doc(24, 16, "<path d='M5 14C1 14 1 9 5 9 5 4 11 3 13 7 15 4 21 5 20 10 24 10 23 14 20 14Z' fill='#FFFFFF' stroke='#F3C8DB' stroke-width='1'/>")


def _feather():
    return _doc(20, 20, "<path d='M3 18C5 10 10 4 17 2 15 9 10 14 3 18Z' fill='#1A1014'/><path d='M3 18 15 4' stroke='#7A1A28' stroke-width='1'/>")


def _coin():
    return _doc(20, 20, "<circle cx='10' cy='10' r='8.5' fill='#E9B84A' stroke='#8A5A12' stroke-width='1.2'/><circle cx='10' cy='10' r='5.5' fill='none' stroke='#FFF0B0' stroke-width='1.2'/>")


def _flag():
    s = ''.join(f"<rect x='{2 + (k % 4) * 4}' y='{2 + (k // 4) * 4}' width='4' height='4' fill='{'#111' if (k + k // 4) % 2 == 0 else '#FFF'}'/>" for k in range(16))
    return _doc(20, 20, s + "<rect x='2' y='2' width='16' height='16' fill='none' stroke='#555' stroke-width='.8'/>")


def _leaf(c):
    return _doc(20, 20, f"<path d='M2 18C3 9 9 3 18 2 17 11 11 17 2 18Z' fill='{c}'/><path d='M2 18 16 4' stroke='#FFFFFF' stroke-opacity='.5' stroke-width='1'/>")


PIECES = dict(
    gear=(dict(g1=_piece(_gear('#E2B85A', '#5C2C14')), g2=_piece(_gear('#C8963A', '#1A1205')), fl=_piece(_flag()), lf=_piece(_leaf('#6FA54A')), st=_piece(_star('#F4D27A'))),
          ['g1', 'st', 'fl', 'g2', 'lf', 'g1', 'st', 'lf'], 'rgba(244,210,122,.85)'),
    farm=(dict(dz=_piece(_daisy()), cr=_piece(_carrot()), o1=_piece(_tri('#F07A2A', '#C85A1A')), o2=_piece(_tri('#7DBE5A', '#4F9A3F')), lf=_piece(_leaf('#8CCC6A'))),
          ['dz', 'o1', 'cr', 'lf', 'o2', 'dz', 'o1', 'lf'], 'rgba(255,250,232,.9)'),
    eclipse=(dict(p1=_piece(_petal('#D81E36', '#8A0A1A')), p2=_piece(_petal('#A3121F', '#5A0610')), fe=_piece(_feather()), rb=_piece(_gem('#E8475A', '#FF9AA6', '#8A0A1A')), st=_piece(_star('#F3D27A'))),
             ['p1', 'fe', 'rb', 'p2', 'st', 'p1', 'fe', 'p2'], 'rgba(232,71,90,.85)'),
    tcb=(dict(sk=_piece(_petal('#FFC6D8', '#E07FA0')), gp=_piece(_gem('#B77BFF', '#F3DCFF', '#6A2BD6')), gg=_piece(_gem('#FFD95A', '#FFFBE0', '#C8861A')), cn=_piece(_coin()), st=_piece(_star('#F0C75C'))),
         ['sk', 'gp', 'st', 'gg', 'sk', 'cn', 'gp', 'gg'], 'rgba(240,199,92,.85)'),
    moon=(dict(g1=_piece(_gem('#C98BFF', '#F3DCFF', '#7B3FB8')), g2=_piece(_gem('#FF8FCF', '#FFD6EE', '#C44F9A')), st=_piece(_star('#F2BF47', '#FFFDF2')), mo=_piece(_moon('#F4C95A'))),
          ['g1', 'st', 'mo', 'g2', 'st', 'g1', 'mo', 'g2'], 'rgba(201,139,255,.85)'),
    dawn=(dict(st=_piece(_star('#F7D77A', '#FFF8E0')), sp=_piece(_star('#F9B9D1', '#FFFFFF')), cl=_piece(_cloud()), gg=_piece(_gem('#FFD95A', '#FFFBE0', '#C8861A'))),
          ['st', 'cl', 'sp', 'gg', 'st', 'cl', 'sp', 'st'], 'rgba(249,185,209,.9)'),
)
TAP = dict(gear=('#F4D27A', SERIF, '800'), farm=('#FFFBE8', MARU, '900'), eclipse=('#F3D27A', SERIF, '800'), tcb=('#F0C75C', SERIF, '800'),
           moon=('#FFE9A6', SERIF, '800'), dawn=('#FFF6FA', MARU, '900'))


def _fly_burst(code, kinds, n, seed, spread=300, dist=(85, 170), up=-30):
    R = random.Random(seed)
    out = ''
    for i in range(n):
        import math
        a = math.radians(-90 + (i / n - .5) * spread + R.uniform(-8, 8))
        d = R.uniform(*dist)
        x, y = math.cos(a) * d * 1.25, math.sin(a) * d * .9 + up
        z = R.uniform(12, 19)
        r = R.choice((-1, 1)) * R.uniform(120, 360)
        out += f'<i class="{kinds[i % len(kinds)]}" style="--x:{x:.0f}px;--y:{y:.0f}px;--z:{z:.0f}px;--r:{r:.0f}deg;--d:{R.uniform(0, .12):.2f}s"></i>'
    out += '<i class="ring"></i>'
    return f'<div class="clips {code}" aria-hidden="true">{out}</div>'


def _fly_css(code, ring, pieces):
    css = (f'.clips.{code}{{position:absolute;z-index:4;left:50%;top:calc(50% - 40px);width:0;height:0}}\n'
           f'.clips.{code} i{{position:absolute;opacity:0;left:calc(var(--z) / -2);top:calc(var(--z) / -2);width:var(--z);height:var(--z);'
           f'animation:{code}Fly 1.5s cubic-bezier(.2,.6,.4,1) calc(var(--d) + .1s) both;background:center/contain no-repeat}}\n')
    for k, bg in pieces.items():
        css += f'.clips.{code} .{k}{{{bg}}}\n'
    css += (f'.clips.{code} .ring{{left:-70px;top:-70px;width:140px;height:140px;border-radius:50%;border:5px solid {ring};box-shadow:0 0 16px {ring};'
            f'animation:{code}Ring .8s ease-out .1s forwards}}\n'
            f'@keyframes {code}Fly{{0%{{opacity:0;transform:translate(0,0) rotate(0) scale(.35)}}8%{{opacity:1}}45%{{opacity:1;transform:translate(calc(var(--x) * .8),var(--y)) rotate(calc(var(--r) * .45)) scale(1)}}'
            f'100%{{opacity:0;transform:translate(var(--x),calc(var(--y) + 170px)) rotate(var(--r)) scale(.9)}}}}\n'
            f'@keyframes {code}Ring{{0%{{opacity:.95;transform:scale(.3)}}100%{{opacity:0;transform:scale(2.2)}}}}\n')
    return css


def _push_css(tid):
    c = CODES[tid]
    col, fam, w = TAP[tid]
    pieces, _, ring = PIECES[tid]
    return (f'/* ウルトラパック「{NAMES[tid]}」の 的中ボタン：見本の 絵（kg_{tid}_push.webp）。光る・へこむ・はじける は コード */\n'
            f'.{c}{{--pushA:#333;--pushB:#111;--pushC:{col};--rim:{col};--rimD:#111}}\n'
            f'.pshadow.{c}{{width:190px;background:rgba(0,0,0,.32)}}\n'
            f'.tap.{c}{{font-family:"{fam}",sans-serif;font-weight:{w};color:{col};letter-spacing:.16em;text-shadow:0 1px 0 rgba(0,0,0,.55),0 0 8px rgba(0,0,0,.35)}}\n'
            f'.pressed.{c}{{animation-name:{c}Press,fxH}}\n'
            f'@keyframes {c}Press{{0%{{transform:scale(1)}}22%{{transform:scale(.9)}}45%{{transform:scale(1.07)}}100%{{transform:scale(1.42);opacity:0}}}}\n'
            f'@media (prefers-reduced-motion:reduce){{.clips.{c}{{display:none}}}}\n') + _fly_css(c, ring, pieces)


def push(tid):
    c = CODES[tid]
    pieces, kinds, _ = PIECES[tid]
    return dict(code=c, face=lambda sfx='': '', decor=lambda sfx='': '', burst=lambda: _fly_burst(c, kinds, 28, 70 + IDS.index(tid)), css=_push_css(tid))


def push_codes():
    return {CODES[t]: push(t) for t in IDS}


def push_code(tid):
    return CODES.get(tid, '')


# ---------------------------------------------------------------- 結果の ボード（見本の 絵を アプリの ボードの 形に のせる）
#   .rb.t-<id>（＝R）は fx.js の boardHTML：.rb › .hd（.bh 見出し・.bsub・.zrib 帯）＋ .card（.orn・ul.brows › li：.bt 券種・.rs 結果・.bc 組番）。
#   飾りは ::before・::after と 背景の 重ね（絵は kg_<id>_t_*.webp）。見出しの 金の 字は 的中（.hit）と ハズレ（.miss）だけ（デカ的中〜は アプリの 虹の 字）
CROWN = ("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 46 34'><defs><linearGradient id='c' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#FFF6CC'/>"
         "<stop offset='.45' stop-color='#F0C75C'/><stop offset='1' stop-color='#8A5A12'/></linearGradient></defs>"
         "<path d='M4 30 L2 10 L13 19 L23 3 L33 19 L44 10 L42 30 Z' fill='url(#c)' stroke='#3A2406' stroke-width='1.6' stroke-linejoin='round'/>"
         "<rect x='4' y='27' width='38' height='5' rx='1.5' fill='url(#c)' stroke='#3A2406' stroke-width='1.4'/>"
         "<circle cx='2.5' cy='9.5' r='2.6' fill='#FFF0B0' stroke='#3A2406' stroke-width='1.1'/><circle cx='43.5' cy='9.5' r='2.6' fill='#FFF0B0' stroke='#3A2406' stroke-width='1.1'/>"
         "<circle cx='23' cy='3' r='2.8' fill='#FFF0B0' stroke='#3A2406' stroke-width='1.1'/><circle cx='23' cy='20' r='3.2' fill='#B77BFF' stroke='#3A2406' stroke-width='1'/>"
         "<circle cx='13' cy='23' r='2.2' fill='#E8455F' stroke='#3A2406' stroke-width='.9'/><circle cx='33' cy='23' r='2.2' fill='#E8455F' stroke='#3A2406' stroke-width='.9'/></svg>")
_P5 = ''.join(f"<path d='M0-11c3 2 3.5 6 0 9c-3.5-3-3-7 0-9z' transform='rotate({k * 72})'/>" for k in range(5))
SAKURA = ("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 34'><g stroke='#7A2A44' stroke-width='.9'>"
          f"<g transform='translate(32 18)'><g fill='#FFC6D8'>{_P5}</g><circle r='2.4' fill='#FFD95A'/></g>"
          f"<g transform='translate(12 22) scale(.62) rotate(20)'><g fill='#FFD9E6'>{_P5}</g><circle r='2.4' fill='#FFD95A'/></g>"
          f"<g transform='translate(52 22) scale(.62) rotate(-15)'><g fill='#FFD9E6'>{_P5}</g><circle r='2.4' fill='#FFD95A'/></g></g></svg>")
ROWS = dict(   # 行の 色（見本の .rbl li・.tg・.st）
    gear=('rgba(4,22,10,.55)', 'inset 0 0 0 1px rgba(214,180,100,.4)', '#F3DCA0', '1px solid rgba(214,180,100,.6)', 'transparent', '#FFD77A', '#B4C2AD', '#E6C27A'),
    # 第4.325版：明るい 3つの 字と 札を 少し 濃く（白い 面の 上で 4.5 に 届かなかった：不的中 3.6〜4.0・的中 4.2・札の 白い 字 3.4）
    farm=('#FFFAF0', 'inset 0 0 0 1px #E2D6B4,0 1px 0 rgba(120,100,50,.18)', '#FFFFFF', '0', '#47822E', '#C8331F', '#667058', '#6F7A55'),
    eclipse=('rgba(18,0,4,.55)', 'inset 0 0 0 1px rgba(214,170,96,.35)', '#F3D9A0', '1px solid rgba(214,170,96,.55)', 'transparent', '#FFD77A', '#C99AA3', '#E6C27A'),
    tcb=('rgba(4,16,10,.6)', 'inset 0 0 0 1px rgba(217,179,95,.4)', '#F3E2B0', '1px solid rgba(217,179,95,.6)', 'transparent', '#FFD77A', '#B4AA8F', '#E6C27A'),
    moon=('#F8F3FF', 'inset 0 0 0 1px #DCCBF4,0 1px 0 rgba(6,0,20,.35)', '#FFFFFF', '0', '#7B48D0', '#B8277B', '#6D6189', '#7A6899'),
    dawn=('#FFFBFD', 'inset 0 0 0 1px #F1D4E2,0 1px 0 rgba(160,90,130,.18)', '#FFFFFF', '0', '#8F5CBA', '#C22E5E', '#75658A', '#86687F'),
)
HEAD = dict(   # 見出し（的中）：字・色・影 と ハズレの 色、下の 小さい 字の 色
    gear=(f'800 31px/1.15 "{SERIF}",serif', 'linear-gradient(180deg,#FFF6D6 0%,#F2C862 42%,#A8741F 68%,#F6DC8E 100%)', 'drop-shadow(0 2px 0 #1D1404) drop-shadow(0 0 6px rgba(255,210,120,.35))', '#C9D2C0', '#EADFC0'),
    farm=(f'900 33px/1.15 "{MARU}",sans-serif', '', '0 -1px 0 rgba(255,255,250,.9),0 2px 0 #3C7F2B,0 3px 0 #2F6B22,0 5px 6px rgba(40,60,20,.22)', '#788368', '#5E6852'),      # 第4.325版：ハズレの 見出しを 少し 濃く（紙の 上で 2.8 → 3.7）
    eclipse=(f'800 31px/1.15 "{SERIF}",serif', 'linear-gradient(180deg,#FFF6D6 0%,#F7D27A 42%,#B8862E 68%,#F9E3A0 100%)', 'drop-shadow(0 2px 0 #3A0008) drop-shadow(0 0 7px rgba(255,70,80,.5))', '#D7B8BE', '#F1CBD0'),
    tcb=(f'800 32px/1.15 "{SERIF}",serif', 'linear-gradient(180deg,#FFFEF4 0%,#FFF2B8 26%,#F7D468 48%,#C98F28 70%,#FBE7A6 100%)',
         'drop-shadow(1px 0 0 #2A1404) drop-shadow(-1px 0 0 #2A1404) drop-shadow(0 1px 0 #2A1404) drop-shadow(0 -1px 0 #2A1404) drop-shadow(0 2px 0 #2A1404) drop-shadow(0 0 7px rgba(255,214,110,.6))',
         '#D8CFB4', '#EFE6CF'),      # 第4.285版：見出しを アプリの 字で 出す（絵の「的中！」を 消した）→ PUSH の 字と 同じ 金・こげ茶の ふち・金の 光
    moon=(f'800 29px/1 "{SERIF}",serif', 'linear-gradient(180deg,#FFFDF2 0%,#FFEEB0 36%,#F3C35A 62%,#D08F2A 100%)', 'drop-shadow(0 2px 0 #12022C) drop-shadow(0 0 2px #1C0640)', '#CFC4DE', '#DDD0F6'),
    dawn=(f'900 33px/1.15 "{MARU}",sans-serif', '', '0 -1px 0 rgba(255,255,255,.95),0 2px 0 #D1842B,0 3px 0 #B36A22,0 5px 8px rgba(120,50,90,.25)', '#8A7899', '#7E5E7B'),      # 第4.325版：ハズレの 見出しを 少し 濃く（2.6 → 3.5）
)
HEAD_COLOR = dict(farm='#55A33D', dawn='#F0A03A')


def _rows_css(tid):
    bg, sh, tgc, tgb, tgbg, st, no, ar = ROWS[tid]
    return (f'R .brows{{gap:6px}}'
            f'R .brows li{{min-height:28px;padding:3px 8px;border-radius:7px;background:{bg};border:0;box-shadow:{sh}}}'
            f'R .bt{{min-width:46px;height:22px;border-radius:5px;padding:0 4px;font-size:12px;font-weight:700;color:{tgc};border:{tgb};background:{tgbg}}}'
            f'R .rs,R .rs.hit{{height:22px;padding:0 2px;background:none;border:0;border-radius:0;font-size:13px;font-weight:800;color:{st}}}'
            f'R .rs.miss,R .rs.ref,R.miss .rs{{background:none;border:0;color:{no}}}'
            f'R .brows li.no .bt{{color:{no if tgbg == "transparent" else "#FFFFFF"};{"border-color:" + no if tgbg == "transparent" else "background:" + no}}}'
            f'R .ar{{color:{ar}}}R .more{{color:{no}}}')


def _head_css(tid):
    font, grad, shadow, miss, sub = HEAD[tid]
    css = f'R.rb .hd .bh{{font:{font};letter-spacing:.06em}}'
    if SERIF in font:      # 第4.325版：Shippori Mincho B1 の 4つ とも（前は カードバトル だけ：第4.285版）。全角の「！」は まっすぐな 太い 字に（Shippori は ななめ で「的中／」に 見える）
        css += ('R.rb .hd .bh .bzx,R.rb .hd .bh .bx3{font-family:"Kaisei Tokumin","Shippori Mincho B1",serif;font-weight:800}'
                'R.rb .hd .bh .bzx{margin-left:-.18em}R.rb .hd .bh .bx3+.bzx{margin-left:0}')      # 「的中！」の「中」と「！」の あき（「ど的中！！！」の .bx3 と 同じ つめ）
    if grad:
        css += (f'R.hit .hd .bh{{background:{grad};-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;filter:{shadow}}}')
    else:
        css += f'R.hit .hd .bh{{color:{HEAD_COLOR[tid]};text-shadow:{shadow}}}'
    css += (f'R.miss .hd .bh{{background:none;color:{miss};-webkit-text-fill-color:{miss};text-shadow:none;filter:none}}'
            f'R .hd .bsub{{color:{sub};font-size:13px;margin-top:2px;letter-spacing:.04em}}')
    return css


# 第4.325版（まさちゃん 2026/12/30 11:54「壁紙と結果ボードカスタムの組み合わせがバグが起きているところを見つけて改善して！」）：
#   ① ど的中〜（.rb.fz）の 虹の わく（boards.py の .rb.fz::before：虹の 背景・4px の あき・中を くりぬく mask）が 額縁の 絵（R::before）に 重なって、板の まん中が すけて うしろの 絵が
#      見えて いた・額縁の かどに 虹が はみ出して いた（カードバトルの ほかの 5つ）→ はじめに 消して から それぞれの 絵を おく
#   ② 下の かざり（.card::after）は いちばん 下の カード だけ（思い出のレースは カードが 2まい：まん中にも 出て 記録の 字に 重なって いた）
#   --ovb：ボードの 下の はしより 下に 出る 飾りの 高さ（牧場の 草・月影の 飾り・暁の 雲）。券種が 多い ときに「閉じる」「シェア」に かからない ように、fx.js の boardFit が 足す
#   --ovt：ボードの 上の はしより 上に 出る 飾りの 高さ（歯車時計の 屋根・牧場の 馬）。「シェア」の 画像で 切れない ように、fx.js の shareRect が 足す（暁の天宮は 箱〈.hb〉の 中に 入って いる）
#   ③ 思い出のレース（.rbm：fx.js の memory）の 記録の カードは 行と 同じ 面（月影の星海は こい むらさきの 上に こい 字で 読めなかった）・上の 絵は 切れない ように 下げる
MEM = dict(   # 第4.325版：思い出のレース（.rbm）だけの 形。上の 絵が 箱（中で 上下に 動かす）の 上の はしで 切れない ように、ボードを 下げる・絵を 小さく・ぼんやりした 光を はずす
    gear='R.rbm{margin-top:58px}',
    farm='R.rbm{margin-top:84px}R.rbm::after{transform:scale(.6);transform-origin:50% 100%}',
    dawn='R.rbm::after{background:url("kg_dawn_t_board_top.webp") 0 198px/400px 130px no-repeat,url("kg_dawn_t_head4.webp") 72px 109px/228px 164px no-repeat,url("kg_dawn_t_board_back.webp") 0 106px/400px 180px no-repeat}')


def _mem_css(tid):
    """思い出のレースの 記録の カード（.memx）：行（.brows li）と 同じ 面と ふち"""
    bg, sh = ROWS[tid][:2]
    return MEM.get(tid, '') + f'R .card.memx{{margin-top:9px;padding:9px 10px 8px;border-radius:9px;background:{bg};box-shadow:{sh}}}'


BASE = ('R{background:none;box-shadow:none;border-radius:0;border:0;isolation:isolate}'
        'R::before{padding:0;border-radius:0;background:none;-webkit-mask:none;mask:none}'
        'R .hd{background:none;border:0;box-shadow:none;padding:0}'
        'R .card{background:none;border:0;outline:0;box-shadow:none;padding:0;margin-top:8px;z-index:1}'
        'R .orn{display:none}')

BOARD = dict(
    # 歯車時計：木の 額縁（9つに 切る 絵・中は 緑の フェルト）＋ 上に 蹄鉄の 紋章・下に 月桂樹
    gear=('R{padding:40px 36px 40px;margin-top:28px;--ovt:56px}'
          'R::before{content:"";position:absolute;inset:0;z-index:-1;border:30px solid transparent;border-image:url("kg_gear_t_frame.webp") 90 fill / 30px round;filter:drop-shadow(0 14px 22px rgba(0,0,0,.6));pointer-events:none}'
          'R::after{content:"";position:absolute;left:50%;top:-56px;width:236px;height:76px;margin-left:-118px;background:url("kg_gear_t_crest.webp") center/contain no-repeat;filter:drop-shadow(0 3px 4px rgba(0,0,0,.5));pointer-events:none;z-index:2}'
          'R .card:last-child::after{content:"";position:absolute;left:50%;bottom:-37px;width:150px;height:22px;margin-left:-75px;background:url("kg_gear_t_laurel.webp") center/contain no-repeat;pointer-events:none}'),
    # 牧場：草の 額縁（中は 生成りの 紙）＋ 上から のぞく おりがみの 馬・下に 草と ひなぎく
    farm=('R{padding:40px 34px 46px;margin-top:56px;--ovt:146px;--ovb:24px}'
          'R::before{content:"";position:absolute;inset:0;z-index:-1;border:30px solid transparent;border-image:url("kg_farm_t_frame.webp") 90 fill / 30px round;filter:drop-shadow(0 14px 22px rgba(0,0,0,.45));pointer-events:none}'
          'R::after{content:"";position:absolute;left:50%;top:-146px;width:190px;height:165px;margin-left:-95px;background:url("kg_farm_t_horse_s.webp") center bottom/contain no-repeat;pointer-events:none;z-index:2}'
          'R .card:last-child::after{content:"";position:absolute;left:50%;bottom:-70px;width:300px;height:75px;margin-left:-150px;background:url("kg_farm_t_board_grass.webp") center/contain no-repeat;pointer-events:none}'),
    # 日蝕の王座：紅の 額縁（上の 王冠と 黒い 翼・まん中の 宝石・下の バラ）を 背景の 重ねで
    #   第4.325版：まん中の 板（_b）も 同じ 1まいに 重ねる（別の ::before だった とき、上の 額縁の 影が まん中の 板に 落ちて、見出しの 下に 暗い 帯の 継ぎ目が 見えて いた。カードバトルも 同じ）
    eclipse=('R{padding:44px 26px 66px;margin-top:6px}'
             'R::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;filter:drop-shadow(0 14px 22px rgba(0,0,0,.65));'
             'background:url("kg_eclipse_t_board_a.webp") center top/100% 93px no-repeat,url("kg_eclipse_t_board_e.webp") center bottom/100% 94px no-repeat,url("kg_eclipse_t_board_c.webp") center 58%/100% 50px no-repeat,url("kg_eclipse_t_board_b.webp") 0 92px/100% calc(100% - 185px) no-repeat}'),
    # テンゲルカードバトル：第4.284版（まさちゃん 2026/12/13 07:27「テンゲルカードバトルのプッシュボタンと結果ボードは、十一枚目と十二枚目を使用して！」）
    #   まさちゃんの 絵（幻の馬と 神様馬・王冠・緑の 板）を 3つに 切る：上（kg_tcb_t_board_a：0〜680）・まん中（_b：690〜780・のばす）・下（_e：790〜いちばん 下・エメラルド）。
    #   幅 350px で 上 166.6px（板の 中は 上から 126px〜下から 31px）。
    #   第4.285版（12/13 09:34「結果ボードに初めから入っていた的中！は消したから、このボードに合う、それぞれの的中が出るようにして！」）：新しい 絵（「的中！」なし）。
    #   見出しは アプリの 字（冠と 月桂樹の 下・2頭の 馬の 間：.hd＝上 50〜114px・左右 98〜252px）。字の まわりに うすい 暗い かげ（光の すじの 上でも 読める）。
    #   的中＝金（HEAD）・デカ的中＝金に 白い 光が 走る・エメラルドの 光（PUSH の 緑）・ど的中／超神様的中／神様極的中＝白金に 光が 走る・紫の 稲妻の 光（幻の馬）＋ 金の 光（神様馬）・
    #   ハズレ＝光らない うすい 金。光が 走るのは 判定の 画面の 動き（rbowText：background-position）を そのまま 使う
    #   全角の「！」だけ Kaisei Tokumin（Shippori Mincho B1 の「！」は ななめで「／」に 見える）
    tcb=('R{padding:50px 26px 40px;margin-top:4px;min-height:154px}'
         'R::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;filter:drop-shadow(0 14px 22px rgba(0,0,0,.6));'
         'background:url("kg_tcb_t_board_a.webp") center top/100% auto no-repeat,url("kg_tcb_t_board_e.webp") center bottom/100% auto no-repeat,url("kg_tcb_t_board_b.webp") 0 166px/100% calc(100% - 241px) no-repeat}'
         'R .hd{display:grid;grid-template:64px/minmax(0,1fr);justify-items:center;align-items:center}'      # 第4.325版：1段目＝見出し（64px）・下に 小さい 字と 帯（帯が 2行でも 行に かからない）
         'R .hd::before{content:"";position:absolute;left:64px;right:64px;top:8px;height:50px;z-index:-1;pointer-events:none;border-radius:50%;background:radial-gradient(closest-side,rgba(3,22,11,.62),rgba(3,22,11,.34) 55%,rgba(3,22,11,0))}'
         'R.rb .hd .bsub{margin:31px 0 0;white-space:nowrap}'
         'R .hd .zrib{margin:5px auto 0}'
         'R .card{margin-top:6px}'
         'R.rb .hd .bh{position:relative;max-width:none;padding:0 .06em}'
         'R.rb.rb.big .hd .bh{font-size:27px;background:linear-gradient(105deg,rgba(255,255,255,0) 0 40%,rgba(255,255,255,.95) 48%,rgba(255,255,255,0) 56% 100%) 0 0/200% 100%,'
         'linear-gradient(180deg,#FFFFF8 0%,#FFF4C0 24%,#F9D86E 46%,#C68A1E 70%,#FFEFAE 100%) 0 0/100% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;'
         'filter:drop-shadow(1px 0 0 #052414) drop-shadow(-1px 0 0 #052414) drop-shadow(0 1px 0 #052414) drop-shadow(0 -1px 0 #052414) drop-shadow(0 2px 0 #052414) drop-shadow(0 0 8px rgba(40,235,135,.8))}'
         'R.rb.rb.fz .hd .bh,R.rb.rb.hidden .hd .bh,R.rb.rb.gd .hd .bh{font-size:20px;letter-spacing:.02em;background:linear-gradient(105deg,rgba(255,255,255,0) 0 40%,#FFFFFF 48%,rgba(255,255,255,0) 56% 100%) 0 0/200% 100%,'
         'linear-gradient(180deg,#FFFFFF 0%,#FFF8DC 28%,#F3D57E 52%,#B98A3A 74%,#FFF3C8 100%) 0 0/100% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;'
         'filter:drop-shadow(1px 0 0 #1C0634) drop-shadow(-1px 0 0 #1C0634) drop-shadow(0 1px 0 #1C0634) drop-shadow(0 -1px 0 #1C0634) drop-shadow(0 2px 0 #1C0634) drop-shadow(0 0 6px rgba(190,110,255,.95)) drop-shadow(0 0 10px rgba(255,205,90,.55))}'
         'R.rb.rb.miss .hd .bh{font-size:26px;background:none;color:#D8CFB4;-webkit-text-fill-color:#D8CFB4;text-shadow:0 1px 0 #1A1206,0 2px 3px rgba(0,0,0,.6);filter:none}'),
    # 月影の星海：上に 窓（三日月の 幻の馬）・見出しは 金の 帯・むらさきの 板・下に 飾り
    moon=('R{padding:244px 30px 54px;--ovb:7px}'
          'R::before{content:"";position:absolute;left:0;right:0;top:262px;bottom:18px;z-index:-1;pointer-events:none;border-style:solid;border-width:0 36px 40px;'
          'border-image-source:url("kg_moon_t_board_panel.webp");border-image-slice:0 108 120 fill;border-image-width:0 36px 40px;border-image-repeat:stretch;filter:drop-shadow(0 18px 18px rgba(4,0,14,.55))}'
          'R::after{content:"";position:absolute;left:0;top:0;width:350px;height:280px;z-index:0;pointer-events:none;background:url("kg_moon_t_board_win2.webp") 0 0/350px 280px no-repeat}'
          'R .hd{position:relative;z-index:1;display:grid;grid-template:62px/minmax(0,1fr);justify-items:center;align-items:center;margin:0 5px;background:url("kg_moon_t_board_band.webp") center top/100% 62px no-repeat}'
          'R.rb .hd .bsub{margin-top:10px}'      # 第4.325版：1段目＝見出しの 帯（62px）・下に 小さい 字と 超大穴の 帯（前は 見出しの 上に 重なって いた）
          'R .hd .zrib{margin:6px auto 0}'
          'R .card{margin-top:7px}'
          'R .card:last-child::after{content:"";position:absolute;left:50%;bottom:-61px;width:160px;height:44px;margin-left:-80px;background:url("kg_moon_t_board_bot.webp") center/contain no-repeat;pointer-events:none}'),
    # 暁の天宮：雲の 上の 神様馬（うしろの 雲・顔・前の 雲）・やわらかい 板・下の 雲
    dawn=('R{padding:94px 30px 58px;margin-top:124px;--ovb:46px}'
          'R::before{content:"";position:absolute;left:6px;right:6px;top:46px;bottom:30px;z-index:-1;border-radius:28px;pointer-events:none;'
          'background:radial-gradient(ellipse 85% 55% at 50% 0%,rgba(255,226,190,.6),transparent 72%),linear-gradient(180deg,#FBE7F2 0%,#FFF2F3 46%,#FFF6EA 100%);'
          'box-shadow:inset 0 0 0 2px rgba(226,176,90,.9),inset 0 0 0 5px rgba(255,255,255,.6),inset 0 0 26px rgba(238,158,200,.32),0 18px 30px rgba(24,6,34,.5)}'
          'R::after{content:"";position:absolute;left:-25px;width:400px;top:-228px;height:358px;z-index:0;pointer-events:none;'
          'background:url("kg_dawn_t_board_top.webp") 0 198px/400px 130px no-repeat,url("kg_dawn_t_head4.webp") 72px 109px/228px 164px no-repeat,url("kg_dawn_t_board_back.webp") 0 106px/400px 180px no-repeat,'
          'radial-gradient(ellipse 50% 50% at 52% 50%,rgba(255,238,214,1) 0%,rgba(255,216,222,.86) 26%,rgba(244,176,216,.56) 46%,rgba(196,128,204,.24) 64%,rgba(150,90,170,0) 80%) -10px 0/400px 330px no-repeat}'
          'R .hd{position:relative;z-index:1}'
          'R .card:last-child::after{content:"";position:absolute;left:-55px;width:400px;bottom:-108px;height:110px;background:url("kg_dawn_t_board_bot.webp") center/contain no-repeat;pointer-events:none}'),
)


def board_extra():
    """boards.BOARD_EXTRA に 足す：{id: CSS}（{root} が .rb.t-<id> に なる：str.format の 形なので かっこは 2つに）。
       CSS の 中の セレクタの 頭の R ＝ 根（.rb.t-<id>）"""
    import re
    out = {}
    for tid in IDS:
        css = BASE + BOARD[tid] + _head_css(tid) + _rows_css(tid) + _mem_css(tid)
        css = css.replace('{', '{{').replace('}', '}}')
        css = re.sub(r'(^|\}\}|,)R(?=[ .:{\[])', lambda m: m.group(1) + '{root}', css)
        out[tid] = css
    return out


# ---------------------------------------------------------------- 絵の 台帳（ultra_art.py が 作る：PUSH の 絵の 大きさ）
def art():
    p = os.path.join(ASSETS, 'ultra.json')
    return json.load(open(p, encoding='utf-8')) if os.path.isfile(p) else {}


def push_art():
    """{id: {f, w, h, iw, ih}}（絵が ない＝CI では {}）"""
    return dict(art().get('push', {}))


# 第4.331版：もらった 絵の うち、動く 壁紙・PUSH・ボードの どれも 読まない もの（app_unused.py が 見つけた 13枚・約 0.2MB）は アプリに 入れない（もとの フォルダには 残す）
UNUSED = {f'kg_{n}.webp' for n in ('dawn_t_push_cloud', 'dawn_t_push_face', 'eclipse_t_board_d', 'eclipse_t_board_glow', 'eclipse_t_board_glow_a', 'farm_t_daisy', 'farm_t_grass', 'farm_t_push_face', 'farm_t_push_wind',
                                   'gear_t_felt', 'gear_t_push_horse', 'gear_t_push_ring', 'moon_t_push_face')}


def files():
    """アプリに 入れる 絵と 形（ios/ultra_assets/ の kg_*）"""
    if not os.path.isdir(ASSETS):
        return []
    return sorted(f for f in os.listdir(ASSETS) if f.startswith('kg_') and f.endswith(('.webp', '.json', '.bin')) and f not in UNUSED)      # 第4.280版：.bin（翼の 形）
