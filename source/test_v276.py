# 第4.276版（2026.12.08-1）の テスト：壁紙（着せ替え）と 結果ボード の 見やすさ
#   まさちゃん 2026/12/07 23:19（競馬新聞の 壁紙で「1,000P使って入れる」の ボタンが 知らせの 色と 同じ 色で 見えない スクショ）
#   「この1000P使っていれる、みたいに色が背景と重なって、枠が消えていたり、文字が読みづらい、枠か分かりづらい壁紙やカスタム結果ボードが無いか全て確認して！
#    見つけたら改善して！」「見やすく改善してね！」
#   しらべ：30の 壁紙 ぜんぶ × 画面（判定・読み込む 前の たしかめ・ポイント 不足・単勝5連勝・記録・実測・設定・上の 帯・下の 列）と 知らせ（info・warn・bad）の 見本、
#          結果ボード（いつもの ボード × 30の 壁紙・結果ボードカスタム 11こ の 段 ぜんぶ）を 画素で はかった（字の コントラスト・枠／面の 色の ちがい）
#   直し：
#     ① kisekae/build_kisekae.py（guard_css）：知らせの 色の 上の ボタン（主・ふつう・うすい）と 札を 色の 計算で たしかめ、足りない 壁紙 だけ 規則を 足す
#        （競馬新聞：warn の 主ボタン・ボタン・札／墨：warn の ボタン・札／黒板：warn の ボタン）。上の 帯の ポイントの 札の 枠・判定へ↓・ロゴの Ⅲ・帯の 字（かわいい：白 → こい 赤むらさき）
#     ② ドット（pixel）：知らせの 色（info・bad）を ページの 地 では なく カードの 明るさで えらぶ（前は 暗い カードに 明るい 知らせ ＋ 白い 字 で 読めなかった）
#     ③ 結果ボード：的中の 札（.rs）＝ 明るい アクセント（夜・宇宙・深海・未来・金・花火・黒板・星・テンゲル）は 白い 字 → アクセントを こく した 字（--accInk：boards.board_inks）
#        かわいい：見出しの 下の 字・ハズレの 見出し（白 → こい 赤むらさき）。結果ボードカスタム（bcx.js）：的中の 札の 字を こい 茶色
#     ④ 設定の ゾーンの えらぶ 所（.zpick）：超超大穴・超超超大穴（.zx）の 面が すける 壁紙（金・黒板）で 下の 線の 色が 出て いた → いつもの 面の 上に 重ねる
#   まさちゃん 2026/12/08 03:57（6まいの スクショに 赤丸）「今の壁紙で、見えない、見えづらい、ところを赤丸でマークしたから確認して改善して！」
#     → ドット（発走時刻の 入れる 所・ミッションの 下の 説明・受け取れるよ！の 行）・競馬場（設定の ポイントの 大きい 数字：中が ぬけた 字体）・
#       招き馬（ミッションの 画面の 見出しの 数・上の 帯の アイコン・ポイントの 札の 枠・テンゲルデータの 札が 2行）
#     ⑤ 上に 開く 画面・ページの 地の 上の 字・上の 帯の アイコン・単勝5連勝の 番号・ポイントの 数字の 字体・テンゲルデータの 札（--dpw で 字を 少し 小さく）
#   python3 test_v276.py
import io, json, os, re, shutil, subprocess, sys, time
import numpy as np
from PIL import Image
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
sys.path.insert(0, W); sys.path.insert(0, os.path.join(W, 'kisekae')); sys.path.insert(0, os.path.join(W, 'kisekae', 'bcp'))
fails, errs = [], []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c:
        fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
QUOTE = '「この1000P使っていれる、みたいに色が背景と重なって、枠が消えていたり、文字が読みづらい、枠か分かりづらい壁紙や'

print('■ ① コード')
ct, bk, bd, bf, bx, bi, src = (rd('kisekae/contrast.py'), rd('kisekae/build_kisekae.py'), rd('kisekae/boards.py'), rd('kisekae/build_fx.py'), rd('bcx.js'),
                               rd('kisekae/bcp/bcp_inj.py'), rd('src.html'))
check(QUOTE in ct and all(f'def {f}(' in ct for f in ('rgba_of', 'stops', 'over', 'solid_of', '_lum3', 'cr3', 'de3', 'hex3', 'ink_on')),
      'kisekae/contrast.py：色の コントラストの 道具（まさちゃんの 言葉・rgba_of・stops・over・solid_of・cr3・de3・hex3・ink_on）')
check('from contrast import rgba_of, stops, over, solid_of, _lum3, cr3, de3, hex3, ink_on' in bk and 'def guard_css(t, v, sem):' in bk and 'GUARD_LOG = {}' in bk
      and "sem = DARK_SEM if card_dark(t) else LIGHT_SEM" in bk and "v['hdInk'] = ink_on(v['hdInk'], v['hd'], v['bg'])" in bk
      and "+ (guard_css(t, v, sem) if t['id'] != 'default' else '')" in bk,
      'build_kisekae.py：見やすさの まもり（guard_css・知らせの 色は カードの 明るさで・帯の 字は 4.5 以上・いつもの（data-ks なし）には 足さない）')
check('from contrast import stops, rgba_of, cr3, ink_on' in bd and 'def board_inks(t):' in bd and "(f';--accInk:{ai}' if ai else '')" in bd
      and "css += f'\\n{root} .bsub,{root}.miss .bh{{color:{si}}}'" in bd,
      'boards.py：ボードの 字の 色の まもり（board_inks：的中の 札の 字 --accInk・帯の 上の 小さい 字と ハズレの 見出し）')
check('letter-spacing:.02em;background:var(--acc);color:var(--accInk,#FFFFFF)}' in bf and 'background:var(--acc);color:#FFFFFF}' not in bf,
      'build_fx.py：的中の 札の 字は --accInk（ない ときは 白）')
HIT = '.rs.hit{background:linear-gradient(180deg,#FFEDB0,#F7C24C)!important;border:0!important;color:#4A2A00!important;-webkit-text-fill-color:#4A2A00!important;'
check(("'#fxOv .rb.bcp " + HIT) in bx and ('#fxOv .rb.bcp ' + HIT.replace('{', '{{').replace('}', '}}')) in bi and '.rs.hit{background:linear-gradient(180deg,#FFE9A8,#E8A838)' not in bx,
      'bcx.js・bcp_inj.py：結果ボードカスタムの 的中の 札は こい 茶色の 字（明るい 金の 上）')
tl = rd('tc/tc_launch.js'); fr = rd('friend/friend.js')
check("out['surface-solid'] = hex3(solid_of(v['card'], page_rgb(v))[0]); out['night-solid'] = hex3(solid_of(v['hd'], page_rgb(v))[0])" in bk
      and 'color:var(--surface-solid,var(--surface,#FFFFFF));font:700 11.5px/20px' in bx and 'color:var(--surface-solid,var(--surface));border-color:var(--ink)}' in fr
      and '.tabs-top button[aria-selected="true"]{opacity:1;background:var(--lamp);color:var(--night-solid,var(--night));box-shadow:none}' in src
      and "'--ninki:#7DB1EC;--chuana:#5FD39A;--oana:#F3A45B;--chooana:#F2867D'" in bk,
      '面・帯の 色を 字に 使う 所は 1色の 版（--surface-solid・--night-solid：マスター帯の 結果ボードの 番号が 見えなかった）・暗い カードの 人気順の 表の 記号は 明るい 色')
check('def deepen(color, bgs, min_c):' in ct and "OUTLINE_DFONT = {'Train One'}" in bk and '{R} .tgov .msh h2 svg,{R} .tgov .msh .msn,{R} .updbar b{{color:var(--night-ink)}}' in bk
      and '{R} .w5no{{color:' in bk and '{R} #setPoints .ptbig,{R} #ptOv .ptbig,{R} .zrank,' in bk
      and 'html[data-ks] .tgov .msb>p,html[data-ks] .tgov .msb>.hint,html[data-ks] #slotStats .sl-lab{color:var(--ks-pageSub)}' in bk
      and 'html[data-ks] .tgov .msb>.row>.btn.ghost{color:var(--ks-pageInk);border-color:var(--ks-pageSub)}' in bk,
      'build_kisekae.py（03:57 の 赤丸）：帯の 金色の 字・アイコンは 帯の 字の 色に・単勝5連勝の 番号・中が ぬけた 字体の 数字・上に 開く 画面の ページの 地の 上の 字と ボタン')
check("dp.style.setProperty('--dpw', w + 'px');" in tl and "'header.top .top-in.dk3 #dbpill{font-size:clamp(10.5px,calc((var(--dpw,200px) - 24px) / 7.6),12px)}'" in tl,
      'tc_launch.js：テンゲルデータの 札の はばが せまい ときは 字を 少し 小さく（12px → 10.5px まで）して 1行に')
check('.zpick button.zx{background:linear-gradient(var(--surface-2),var(--surface-2)),var(--surface)}' in src and '.zpick button.zx{background:var(--surface-2)}' not in src,
      'src.html：ゾーンの えらぶ 所の 超超大穴・超超超大穴は いつもの 面の 上に 重ねる（すける 面で 下の 線の 色が 出ない）')

print('■ ② 色の 計算（壁紙 ぜんぶ）')
import build_kisekae as BK, boards as BD
from contrast import rgba_of, stops, solid_of, cr3, over
css = BK.bundle()['css']
EXP_LOG = {'course': ['札の下を くらく', '数字の字体'], 'kirie': ['札の下を くらく', '帯の金の小さい字', '帯の字 #FFF4E0→#FFFFFF'], 'dino': ['帯の金の小さい字'], 'ranch': ['帯の金の字'], 'cute': ['帯の金の字', 'ロゴのⅢ', '帯の字 #FFFFFF→#592C3F'],
           'kids': ['ポイントの札の枠', '帯の金の字', '5連勝の番号', 'ロゴのⅢ'], 'pixel': ['5連勝の番号'],
           'night': ['info:うすいボタン'], 'news': ['warn:主ボタン', 'warn:ボタン', 'warn:札', 'ポイントの札の枠'], 'lucky': ['ポイントの札の枠', '帯の金の字', 'ロゴのⅢ'],
           'ink': ['warn:ボタン', 'warn:札', 'ポイントの札の枠'], 'marble': ['ポイントの札の枠', '帯の金の字'], 'chalk': ['warn:ボタン', '札の下を くらく', '帯の金の小さい字', '帯の字 #FBEBD3→#FEF8F0'],
           'carousel': ['ポイントの札の枠', '帯の金の字', 'ロゴのⅢ']}
# 第4.280版：ウルトラパックの 壁紙 6つ（直しが ある 5つ）・第4.286版：上に 開く 画面の 右上の「閉じる」（帯の 上で 字が 4.5 に とどかない 壁紙：月影の星海・牧場・暁の天宮・黒板）
EXP_LOG['chalk'] = ['warn:ボタン', '上に開く画面の閉じる', '札の下を くらく', '帯の金の小さい字', '帯の字 #FBEBD3→#FEF8F0']
EXP_LOG.update({'dawn': ['ポイントの札の枠', '上に開く画面の閉じる', '帯の金の小さい字'], 'eclipse': ['warn:うすいボタン', 'warn:札', '帯の金の小さい字'],
                'farm': ['bad:ボタン', '上に開く画面の閉じる', '帯の金の字', 'ロゴのⅢ', '帯の字 #FFFFFF→#142610'], 'moon': ['上に開く画面の閉じる', '帯の金の字'], 'tcb': ['warn:うすいボタン', 'warn:札']})
got = {k: v for k, v in BK.GUARD_LOG.items() if v}
check(got == EXP_LOG, f'直しを 足す 壁紙と 所：{len(got)}こ（{sorted(got)}）')
nw = re.search(r'html\[data-ks="news"\] \.banner\.warn \.btn\.primary\{background:(#[0-9A-F]{6});color:(#[0-9A-F]{6});border-color:#[0-9A-F]{6};box-shadow:none\}', css)
check(bool(nw) and cr3(rgba_of(nw.group(1)), rgba_of(nw.group(2))) >= 4.5 and 'html[data-ks="news"] .banner.warn .chip{' in css and 'html[data-ks="ink"] .banner.warn .btn:not(.primary):not(.ghost):not(.danger){' in css,
      f'競馬新聞：warn の「1,000P使って入れる」は 知らせの 字の 色で ぬる（{nw.group(1) if nw else None} に {nw.group(2) if nw else None}）・札・墨の ボタン')
pv = dict(BD.FALLBACK, **BK.BY_ID['pixel']['v'])
check(not BK.card_dark(BK.BY_ID['pixel']) and BK._lum3(BK.page_rgb(pv)) < .1 and BK.LIGHT_SEM in css.split('html[data-ks="pixel"]{', 1)[1].split('}', 1)[0]
      and all(BK.card_dark(BK.BY_ID[t]) for t in ('space', 'night', 'deepsea')),
      'ドット：ページの 地は 暗いが カードは 明るい → 知らせの 色は 明るい カード 用（LIGHT_SEM：前は 暗い 地で えらんで 白い 字が 読めなかった）・宇宙・ナイター・深海は 暗い カード 用')
okl = []
for tid in BK.ORDER:
    if tid == 'default': continue
    tv = dict(BD.FALLBACK, **BK.BY_ID[tid]['v']); tv, _ = BK.fix_contrast(tv)
    sem = BK.DARK_SEM if BK.card_dark(BK.BY_ID[tid]) else BK.LIGHT_SEM
    okbg = re.search(r'--ok-bg:(#[0-9A-F]{6})', sem).group(1)
    c = cr3(rgba_of(tv['ink'])[:3], rgba_of(okbg)[:3])
    if c < 4.5: okl.append((tid, round(c, 2)))
hp = css.split('html[data-ks="pixel"]{', 1)[1].split('}', 1)[0]
check(not okl and 'color-scheme:light' in hp and 'color-scheme:dark' not in hp,
      f'ドット（03:57 の 赤丸）：発走時刻の 入れる 所は 明るい 形（color-scheme:light：前は 暗い 地で えらんで 黒い 入れ物に 黒い 字）・「受け取れるよ！」の 行（--ok-bg）と 字は 4.5 以上（ぜんぶの 壁紙：{okl}）')
zl = []
for tid in BK.ORDER:
    if tid == 'default' or not BK.card_dark(BK.BY_ID[tid]): continue
    tv = dict(BD.FALLBACK, **BK.BY_ID[tid]['v']); tv, _ = BK.fix_contrast(tv); cd = BK.card_rgb(tv)
    for k in ('ninki', 'chuana', 'oana', 'chooana'):
        c = cr3(rgba_of(re.search('--' + k + r':(#[0-9A-F]{6})', BK.DARK_SEM).group(1))[:3], cd)
        if c < 3.5: zl.append((tid, k, round(c, 2)))
sv = {t: BK.app_vars(BK.BY_ID[t]) for t in ('tengel', 'pirate')}
check(not zl and cr3(rgba_of(sv['tengel']['surface-solid'])[:3], rgba_of(sv['tengel']['ink'])[:3]) >= 4.5 and all(rgba_of(sv[t]['night-solid']) for t in sv),
      f'暗い カードの 壁紙（{sum(1 for t in BK.ORDER if t != "default" and BK.card_dark(BK.BY_ID[t]))}こ）：人気順の 表の 記号（人気・中穴・大穴・超大穴）は 3.5 以上（{zl}）・マスター帯の 番号の 札（字 {sv["tengel"]["surface-solid"]}）')
low = []
for tid in BK.ORDER:
    if tid == 'default': continue
    v = BK.app_vars(BK.BY_ID[tid]); I = rgba_of(v['night-ink'])
    hd = solid_of(BK.BY_ID[tid]['v'].get('hd', ''), BK.page_rgb(dict(BD.FALLBACK, **BK.BY_ID[tid]['v'])))
    c = min(cr3(I, h) for h in hd)
    if c < 4.5: low.append((tid, round(c, 2)))
check(low == [('course', 4.34), ('kirie', 4.3)], f'上の 帯の 字：4.5 より 下は 競馬場・切り絵（帯の 明るい 方の 緑・赤に 白：白が いちばん 読める）だけ（{low}）')
acc = {tid: BD.board_inks(BD.BY_ID[tid]) for tid in BK.ORDER}
ACC9 = {'gold', 'fireworks', 'night', 'tengel', 'chalk', 'stars', 'space', 'deepsea', 'future'}
ACC9 |= {'gear', 'eclipse', 'tcb'}      # 第4.280版：ウルトラパックの 暗い 壁紙 3つ（歯車時計・日蝕の王座・テンゲルカードバトル）も こく した 字
check({t for t, (a, s) in acc.items() if a} == ACC9 and all(cr3(rgba_of(a or '#FFFFFF'), rgba_of(BD.BY_ID[t]['v']['acc'])) >= 4.5 for t, (a, s) in acc.items())
      and {t: s for t, (a, s) in acc.items() if s} == {'cute': '#592C3F', 'farm': '#142610'},      # 第4.280版：牧場（ウルトラパック）の 帯の 上の 字も
      f'結果ボード：的中の 札の 字が 4.5 以上（こく した 字 {len(ACC9)}こ：{sorted(ACC9)}）・かわいいの 帯の 上の 字 #592C3F・牧場 #142610')
check(all(cr3((0x4A, 0x2A, 0x00), c) >= 4.5 for c in ((0xFF, 0xED, 0xB0), (0xF7, 0xC2, 0x4C))), '結果ボードカスタム：的中の 札（金 #FFEDB0〜#F7C24C）に こい 茶色の 字 4.5 以上')

print('■ ③ アプリ（App Store版を localhost でアプリ版として 開く）：30の 壁紙 ぜんぶ')
from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v276'); PORT = 8899; APP = f'http://localhost:{PORT}/APP/'; D = 2
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL,
               env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read()
assert "window.__NATIVE = location.protocol === 'tengel:';" in html
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
import bcp_app as BC
from assets_dir import adir
BDIR = adir('bcp_assets'); BFILES = [f for f in BC.files() if os.path.exists(os.path.join(BDIR, f))]
for f in BFILES: shutil.copy(os.path.join(BDIR, f), os.path.join(SRV, 'APP', f))
UDIR = os.path.join('ios', 'ultra_assets')      # 第4.325版：ウルトラの 6つの ボードは 絵の 板（絵が ないと、うしろの 暗い 幕の 上の 字と して 測って しまう）
for f in (os.listdir(UDIR) if os.path.isdir(UDIR) else ()):
    if '_t_' in f and not os.path.exists(os.path.join(SRV, 'APP', f)): shutil.copy(os.path.join(UDIR, f), os.path.join(SRV, 'APP', f))
srv = subprocess.Popen(['python3', os.path.join(W, 'range_http.py'), str(PORT), SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = re.search(r'\nFAKE = """(.*?)"""', rd(os.path.join(W, 'test_native.py')), re.S).group(1)
GATE_GONE = "() => { const g = document.querySelector('#gate'); return !g || g.hidden || getComputedStyle(g).display === 'none'; }"
LCV = json.load(open('testdata/ocr/p_spat_cv.json', encoding='utf8'))['lines']
JPG = os.path.join('testdata', 'ocr', 'p_spat_cv.jpg')


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
        except Exception: pass
        pg.wait_for_timeout(150)


def lab(c):
    c = np.asarray(c, np.float64) / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    xyz = c @ np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]]).T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


dE = lambda a, b: float(np.linalg.norm(lab(a) - lab(b)))
cr = lambda a, b: cr3(tuple(a), tuple(b))


def rgb(s):
    m = re.match(r'rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)', s or '')
    return (np.array([float(m.group(i)) for i in (1, 2, 3)]), float(m.group(4)) if m.group(4) else 1.0) if m else (None, 0.0)


def grab(pg):
    return np.asarray(Image.open(io.BytesIO(pg.screenshot(type='png'))).convert('RGB')).astype(np.float64)


HIDE = """(on) => {
  if (on) { window.__t276h = []; for (const el of document.querySelectorAll('body *')) { const c = getComputedStyle(el);
      if ((c.position === 'fixed' || c.position === 'sticky') && c.visibility !== 'hidden' && !el.closest('#ocrMsg, #t276Panel')) { window.__t276h.push([el, el.style.visibility]); el.style.visibility = 'hidden'; } }
    return window.__t276h.length; }
  for (const [el, v] of (window.__t276h || [])) el.style.visibility = v; window.__t276h = []; return 0; }"""


def grab_c(pg):
    """止まって いる 部品（上の 帯・下の タブ・丸い ボタンの 列）を かくして 写す（知らせ・設定の 所が その 下に なっても はかれる）"""
    pg.evaluate(HIDE, True); pg.wait_for_timeout(100)
    try:
        return grab(pg)
    finally:
        pg.evaluate(HIDE, False)


def px(img, x0, y0, x1, y1):
    H, Wd = img.shape[:2]
    a, b, c, d = int(max(0, round(x0 * D))), int(max(0, round(y0 * D))), int(min(Wd, round(x1 * D))), int(min(H, round(y1 * D)))
    return img[b:d, a:c].reshape(-1, 3) if c > a and d > b else np.zeros((0, 3))


INFO = """(el) => { const cs = getComputedStyle(el), r = el.getBoundingClientRect();
  return { box: [r.left, r.top, r.width, r.height], color: cs.color, fill: cs.webkitTextFillColor, bw: parseFloat(cs.borderTopWidth) || 0, bs: cs.borderTopStyle, bc: cs.borderTopColor,
           bg: cs.backgroundColor, clip: cs.webkitBackgroundClip || cs.backgroundClip, text: (el.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 20) }; }"""


def face_of(img, e, inset=None):
    """部品の 面：字の 色から 遠い 内側の 画素の まん中"""
    x, y, w, h = e['box']; k = (inset if inset is not None else e['bw'] + 2)
    p = px(img, x + k, y + k, x + w - k, y + h - k)
    tc, _ = rgb(e['color'])
    if tc is not None and len(p):
        far = p[np.linalg.norm(p - tc, axis=1) > 90]
        if len(far) > 20: p = far
    return np.median(p, 0) if len(p) else None


def frame_vis(img, e, B):
    """枠の 見え方：面の 色の ちがい・枠の 線（線の 色を 知らせの 色に 重ねた 色）の ちがい の 大きい 方"""
    f = face_of(img, e)
    a = dE(f, B) if f is not None else 0
    c, al = rgb(e['bc'])
    b = dE(c * al + B * (1 - al), B) if c is not None and e['bw'] >= 1 and e['bs'] not in ('none', 'hidden') else 0
    return max(a, b), f


PANEL = """() => {
  const old = document.getElementById('t276Panel'); if (old) old.remove();
  const ctl = '<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px"><button class="btn primary" type="button">1,000P使って入れる</button><button class="btn" type="button">やめる</button><button class="btn ghost" type="button">あとで</button><span class="chip">札</span></div>';
  const ban = k => `<div class="banner ${k}">⚠️ 判定に必要な項目が読めなかったよ：<b>距離</b><br><span class="small">このまま入れると<b>1,000P</b>使うよ。</span>${ctl}</div>`;
  const p = document.createElement('div'); p.id = 't276Panel';
  p.innerHTML = `<div class="card" style="margin:0 0 12px">${ban('info')}${ban('warn')}${ban('bad')}</div>`;
  const v = document.getElementById('v-judge'); v.insertBefore(p, v.firstChild); window.scrollTo(0, 0); return true; }"""
SHEETS = (('ミッション', "() => { const b = document.querySelector('#msBtn'); if (b) b.click(); }", '#msOv', "() => { const b = document.querySelector('#msOv [data-ms=close]'); if (b) b.click(); }"),
          ('結果待ち', "() => { const b = document.querySelector('#rsvBtn'); if (b) b.click(); }", '#rsvOv', "() => { const b = document.querySelector('#rsvOv [data-rv=close]'); if (b) b.click(); }"),
          ('ポイント', "() => { const b = document.querySelector('#ptsPill'); if (b) b.click(); }", '#ptOv', "() => { const b = document.querySelector('#ptOv [data-ms=close]'); if (b) b.click(); }"))
SPEC = ("([k]) => { const tri = { t: '3連単', state: '的中', hits: [[11, 8, 2]], n: 18 }, um = { t: '馬単', state: '的中', hits: [[11, 8]], n: 9 }, wd = { t: 'ワイド', state: '不的中', hits: [], n: 6 };"
        " const rows = k === 'miss' ? [Object.assign({}, tri, { state: '不的中', hits: [] }), Object.assign({}, um, { state: '不的中', hits: [] }), wd] : [Object.assign({}, tri, { state: '不的中', hits: [] }), um, wd];"
        " TengelFx.preview({ r: 9, n: 14, rows, ranks: { 11: 11, 8: 8, 2: 2, 6: 1, 10: 3 } }, k, { item: 'none' }); return k; }")
BOARD_GONE = "() => { try { TengelFx.close(); } catch (e) {} }"
SETTLED = "() => { const r = document.querySelector('#fxOv .rb'); if (!r) return false; const a = r.getAnimations ? r.getAnimations({ subtree: true }).filter(x => x.playState === 'running' && isFinite(x.effect.getComputedTiming().endTime)) : []; return !a.length && +getComputedStyle(r).opacity > .99; }"
rows, themes, asks = [], [], {}
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=D, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True)
        ctx.add_init_script(FAKE); ctx.expose_binding('__saveBackup', lambda s, t: None); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
        ctx.route('**/__native/autobackup.json', lambda route: route.fulfill(status=404, body='not found'))
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_function(GATE_GONE, timeout=10000); pg.wait_for_timeout(400)
        pg.evaluate("TengelFx.set({ effects: false })")
        pg.wait_for_function("() => window.TengelKisekae && TengelKisekae.list && window.TengelWallet && TengelWallet.total && window.TengelFx && TengelFx.preview", timeout=20000)
        pg.evaluate("TengelWallet.grant('test-v276', 50 * TengelWallet.COST.read, 'テストの 足し')")
        themes = pg.evaluate("() => TengelKisekae.list().map(t => t.id)")
        print('    壁紙', len(themes), flush=True)
        for ti, tid in enumerate(themes):
            pg.evaluate("() => document.querySelector('.tabbar button[data-tab=judge]').click()"); pg.wait_for_timeout(300)
            got = pg.evaluate(f"async () => {{ await TengelKisekae.apply({json.dumps(tid)}); return document.documentElement.dataset.ks || 'default'; }}"); pg.wait_for_timeout(800)
            if got != tid: rows.append((tid, '壁紙が かわらない', 0, 1, got)); continue
            # (a) 知らせの 見本（info・warn・bad × 主・ふつう・うすい・札）
            pg.evaluate(PANEL); pg.wait_for_timeout(300)
            for bn in pg.query_selector_all('#t276Panel .banner'):
                bn.evaluate("el => el.scrollIntoView({ block: 'center' })"); pg.wait_for_timeout(150)
                img = grab_c(pg)
                be = pg.evaluate(INFO, bn); x, y, w, h = be['box']
                B = np.median(px(img, x + 16, y + be['bw'] + 1.5, x + w - 16, y + be['bw'] + 5), 0)
                kind = next((k for k in ('info', 'warn', 'bad') if k in (bn.get_attribute('class') or '')), '?')
                rows.append((tid, f'見本 {kind}:字', round(cr(rgb(be['color'])[0], B), 2), 4.5, be['text']))
                for el in bn.query_selector_all('.btn, .chip'):
                    e = pg.evaluate(INFO, el); cls = el.get_attribute('class') or ''
                    fv, f = frame_vis(img, e, B)
                    k = 'primary' if 'primary' in cls else 'ghost' if 'ghost' in cls else 'chip' if 'chip' in cls else 'btn'
                    rows.append((tid, f'見本 {kind}:{k}:枠', round(fv, 1), 10 if k == 'primary' else 6, e['text']))
                    rows.append((tid, f'見本 {kind}:{k}:字', round(cr(rgb(e['color'])[0], f), 2), 4.5, e['text']))
            pg.evaluate("() => { const p = document.getElementById('t276Panel'); if (p) p.remove(); window.scrollTo(0, 0); }"); pg.wait_for_timeout(200)
            # (b) 本物の 流れ：読み込む 前の たしかめ（まさちゃんの スクショの 所：架空の 画面・レースは 壁紙ごとに 別）
            pg.evaluate("(L) => { window.__ocrAskManual = true; window.__ocrLines = [L]; window.__ocrRe = []; window.__ocrCrop = null; document.getElementById('ocrMsg').textContent = ''; }",
                        [dict(l, text={'12R': f'{ti % 12 + 1}R', 'テンゲル賞 C1 選抜馬': f'テンゲル特別 {ti}', '発走予定時刻：20:50　ダート1800m　14頭': f'発走予定時刻：{11 + ti // 60}:{ti % 60:02d}　ダート1800m　14頭'}.get(l['text'], l['text'])) for l in LCV])
            pg.set_input_files('#ocrFile', [JPG]); ok = False
            for _ in range(40):
                pg.wait_for_timeout(250)
                if pg.locator('#ocrMsg [data-ocrask=go]').count(): ok = True; break
            asks[tid] = ok
            if ok:
                pg.evaluate("() => document.getElementById('ocrMsg').scrollIntoView({ block: 'center' })"); pg.wait_for_timeout(300)
                img = grab_c(pg); bn = pg.query_selector('#ocrMsg .banner')
                be = pg.evaluate(INFO, bn); x, y, w, h = be['box']
                B = np.median(px(img, x + 16, y + be['bw'] + 1.5, x + w - 16, y + be['bw'] + 5), 0)
                rows.append((tid, 'たしかめ:字', round(cr(rgb(be['color'])[0], B), 2), 4.5, be['text'][:12]))
                for el in bn.query_selector_all('.btn, .chip'):
                    e = pg.evaluate(INFO, el); cls = el.get_attribute('class') or ''
                    fv, f = frame_vis(img, e, B)
                    k = 'primary' if 'primary' in cls else 'ghost' if 'ghost' in cls else 'chip' if 'chip' in cls else 'btn'
                    rows.append((tid, f'たしかめ:{k}:枠', round(fv, 1), 10 if k == 'primary' else 6, e['text']))
                    rows.append((tid, f'たしかめ:{k}:字', round(cr(rgb(e['color'])[0], f), 2), 4.5, e['text']))
                if tid == 'news':
                    Image.fromarray(img.astype(np.uint8)[int(max(0, (y - 8) * D)):int((y + h + 8) * D)]).save(os.path.join(SRV, 'news_ask.png'))
                pg.locator('#ocrMsg [data-ocrask=stop]').click(); pg.wait_for_timeout(300)
            pg.evaluate("() => { window.__ocrAskManual = false; document.getElementById('ocrMsg').textContent = ''; window.scrollTo(0, 0); }"); pg.wait_for_timeout(250)
            # (c) 上の 帯：ポイントの 札（字・枠）・判定へ↓（下の 帯）
            img = grab(pg); e = pg.evaluate(INFO, pg.query_selector('#ptsPill')); x, y, w, h = e['box']
            ring = np.concatenate([px(img, x - 7, y + 4, x - 3, y + h - 4), px(img, x + w + 3, y + 4, x + w + 7, y + h - 4)])
            Bh = np.median(ring, 0); f = face_of(img, e, 3)
            pv = pg.evaluate(INFO, pg.query_selector('#ptsPill .pv'))
            c, al = rgb(e['bc'])
            rows.append((tid, '帯:ポイントの札:枠', round(max(dE(f, Bh), dE(c * al + Bh * (1 - al), Bh)), 1), 6, ''))
            rows.append((tid, '帯:ポイントの札:字', round(cr(rgb(pv['color'])[0], f), 2), 4.5, pv['text']))
            for mbn in pg.query_selector_all('header.top .manbtn'):
                e2 = pg.evaluate(INFO, mbn)
                if e2['box'][2] < 8 or e2['box'][1] > 200: continue
                f2 = face_of(img, e2, 3)
                rows.append((tid, '帯:説明書・結果待ちの札:字', round(cr(rgb(e2['color'])[0], f2), 2), 4.5, e2['text']))
            if pg.evaluate("() => !document.getElementById('minibar').hidden"):
                mb = pg.evaluate(INFO, pg.query_selector('#miniBtn')); go = pg.evaluate(INFO, pg.query_selector('#miniBtn .go'))
                fm = face_of(img, dict(mb, color=go['color']), 4)
                rows.append((tid, '判定へ:字', round(cr(rgb(go['color'])[0], fm), 2), 3.0, go['text']))
            # (d) 結果ボード（いつもの ボード：的中・ハズレ）
            for kind in ('hit', 'miss'):
                pg.evaluate(BOARD_GONE); pg.wait_for_timeout(200)
                pg.evaluate(SPEC, [kind])
                try: pg.wait_for_function(SETTLED, timeout=8000)
                except Exception: pass
                pg.wait_for_timeout(500)
                if not pg.locator('#fxOv .rb').count():
                    rows.append((tid, f'ボード {kind}:出ない', 0, 1, '')); continue
                img = grab(pg)
                hd = pg.evaluate(INFO, pg.query_selector('#fxOv .rb .hd'))
                sub = pg.evaluate(INFO, pg.query_selector('#fxOv .rb .bsub'))
                fs = face_of(img, dict(hd, box=sub['box'], color=sub['color'], bw=0), 0)
                rows.append((tid, f'ボード {kind}:見出しの下の字', round(cr(rgb(sub['color'])[0], fs), 2), 4.5 if tid == 'cute' else 3.0, sub['text']))
                if kind == 'hit':
                    rs = pg.evaluate(INFO, pg.query_selector('#fxOv .rb .rs.hit')); rsb, rsa = rgb(rs['bg'])
                    if rsa < .5: rsb = face_of(img, dict(rs, bw=0), 0)      # 第4.325版：札に 自分の 面が ない 壁紙（ウルトラの 6つ）は、本当に 見えて いる 行の 面で 測る（前は すき通りを「黒」と 数えて いた）
                    rows.append((tid, 'ボード hit:的中の札:字', round(cr(rgb(rs['color'])[0], rsb), 2), 4.5, rs['text']))
                else:
                    bh = pg.evaluate(INFO, pg.query_selector('#fxOv .rb .bh'))
                    if 'text' not in (bh['clip'] or '') and rgb(bh['fill'])[1] > .5:
                        fb = face_of(img, dict(bh, bw=0), 0)
                        rows.append((tid, 'ボード miss:ハズレの見出し', round(cr(rgb(bh['color'])[0], fb), 2), 3.0, bh['text']))
                if tid == 'cute':
                    Image.fromarray(img.astype(np.uint8)).save(os.path.join(SRV, f'cute_{kind}.png'))
            pg.evaluate(BOARD_GONE); pg.wait_for_timeout(250)
            # (e) 設定：ゾーンの えらぶ 所の 超超大穴（.zx）
            pg.evaluate("() => document.querySelector('.tabbar button[data-tab=set]').click()"); pg.wait_for_timeout(600)
            zx = pg.query_selector('.zpick button.zx[aria-pressed="false"]')
            if zx:
                zx.evaluate("el => el.scrollIntoView({ block: 'center' })"); pg.wait_for_timeout(150)
                img = grab_c(pg); e = pg.evaluate(INFO, zx); f = face_of(img, e, 2)
                rows.append((tid, '設定:超超大穴:字', round(cr(rgb(e['color'])[0], f), 2), 4.5, e['text']))
                if tid in ('gold', 'chalk', 'default'):
                    x, y, w, h = e['box']
                    Image.fromarray(img.astype(np.uint8)[int(max(0, (y - 50) * D)):int((y + h + 50) * D)]).save(os.path.join(SRV, f'zx_{tid}.png'))
            else:
                rows.append((tid, '設定:超超大穴が ない', 0, 1, ''))
            pg.evaluate("() => { document.querySelector('.tabbar button[data-tab=judge]').click(); window.scrollTo(0, 0); }"); pg.wait_for_timeout(300)
            # (g) まさちゃん 2026/12/08 03:57 の 赤丸：上の 帯の 札の アイコン・テンゲルデータの 札（1行）・上に 開く 画面（見出しの アイコンと 数・ページの 地の 上の 字・ボタン）
            img = grab(pg)
            for ic in pg.query_selector_all('header.top .manbtn svg'):
                e = pg.evaluate(INFO, ic)
                if e['box'][2] < 6 or e['box'][1] > 240: continue
                rows.append((tid, '帯:札のアイコン', round(cr(rgb(e['color'])[0], face_of(img, dict(e, bw=0), 0)), 2), 3.0, e['text']))
            nl = pg.evaluate("() => { const d = document.getElementById('dbpill'); if (!d) return 0; const r = document.createRange(); r.selectNodeContents(d); const ys = new Set(Array.from(r.getClientRects()).map(x => Math.round(x.top))); return ys.size; }")
            rows.append((tid, '帯:テンゲルデータの札:1行', 2 - nl, 1, pg.evaluate("() => (document.getElementById('dbpill') || {}).textContent || ''")))
            for name, opener, root, closer in SHEETS:
                pg.evaluate(opener); pg.wait_for_timeout(800)
                if not pg.locator(root).count():
                    rows.append((tid, f'画面 {name}:開かない', 0, 1, '')); continue
                img = grab(pg)
                for sel, lim in ((f'{root} .msh .msn', 4.5), (f'{root} .msh h2 svg', 3.0)):
                    el = pg.query_selector(sel)
                    if el and pg.evaluate(INFO, el)['box'][2] > 4:
                        e = pg.evaluate(INFO, el)
                        rows.append((tid, f'画面 {name}:見出し{"のアイコン" if "svg" in sel else "の字"}', round(cr(rgb(e['color'])[0], face_of(img, dict(e, bw=0), 0)), 2), lim, e['text']))
                for el in pg.query_selector_all(f'{root} .msb > p, {root} .msb > .hint, {root} .msb > .row > .btn.ghost'):
                    el.evaluate("e => e.scrollIntoView({ block: 'center' })"); pg.wait_for_timeout(200)
                    img = grab(pg); e = pg.evaluate(INFO, el)
                    if e['box'][2] < 6: continue
                    rows.append((tid, f'画面 {name}:地の上の字', round(cr(rgb(e['color'])[0], face_of(img, e, e['bw'] + 3)), 2), 4.5, e['text']))
                pg.evaluate(closer); pg.wait_for_timeout(400)
                pg.evaluate(f"() => {{ const o = document.querySelector('{root}'); if (o) o.remove(); if (!document.querySelector('.tgov')) document.documentElement.classList.remove('mson'); }}")
            if BK.card_dark(BK.BY_ID[tid]) if tid in BK.BY_ID else False:
                for zt in pg.query_selector_all('#v-judge .rankbox table.rank tr.z1 td:nth-child(3), #v-judge .rankbox table.rank tr.z4 td:nth-child(3)')[:4]:
                    zt.evaluate("e => e.scrollIntoView({ block: 'center' })"); pg.wait_for_timeout(150)
                    img = grab_c(pg); e = pg.evaluate(INFO, zt)
                    rows.append((tid, '判定:人気順の表の記号', round(cr(rgb(e['color'])[0], face_of(img, dict(e, bw=0), 1)), 2), 3.0, e['text']))
            # 単勝5連勝の 空の 枠の 番号・実測の「データ」の 札・ポイントの 大きい 数字の 字体
            pg.evaluate("() => document.querySelector('.tabbar button[data-tab=win5]').click()"); pg.wait_for_timeout(600)
            w5 = pg.query_selector('.w5no')
            if w5:
                w5.evaluate("e => e.scrollIntoView({ block: 'center' })"); pg.wait_for_timeout(200)
                img = grab_c(pg); e = pg.evaluate(INFO, w5)
                rows.append((tid, '5連勝:番号', round(cr(rgb(e['color'])[0], face_of(img, dict(e, bw=0), 0)), 2), 3.0, e['text']))
            pg.evaluate("() => document.querySelector('.tabbar button[data-tab=stats]').click()"); pg.wait_for_timeout(600)
            sl = pg.query_selector('#slotStats .sl-lab')
            if sl and pg.evaluate(INFO, sl)['box'][2] > 4:
                sl.evaluate("e => e.scrollIntoView({ block: 'center' })"); pg.wait_for_timeout(200)
                img = grab_c(pg); e = pg.evaluate(INFO, sl)
                rows.append((tid, '実測:データの札', round(cr(rgb(e['color'])[0], face_of(img, dict(e, bw=0), 0)), 2), 4.5, e['text']))
            pg.evaluate("() => document.querySelector('.tabbar button[data-tab=set]').click()"); pg.wait_for_timeout(600)
            bn = pg.query_selector('#setBoard .bcno')
            if bn:
                bn.evaluate("e => e.scrollIntoView({ block: 'center' })"); pg.wait_for_timeout(200)
                img = grab_c(pg); e = pg.evaluate(INFO, bn)
                rows.append((tid, '設定:結果ボードの番号', round(cr(rgb(e['color'])[0], face_of(img, dict(e, bw=0), 0)), 2), 4.5, e['text']))
            ffam = pg.evaluate("() => { const e = document.querySelector('#setPoints .ptbig'); return e ? getComputedStyle(e).fontFamily : ''; }")
            rows.append((tid, '設定:ポイントの数字の字体', 0 if 'Train One' in ffam else 1, 1, ffam.split(',')[0]))
            pg.evaluate("() => { document.querySelector('.tabbar button[data-tab=judge]').click(); window.scrollTo(0, 0); }"); pg.wait_for_timeout(300)
            print('    ', tid, 'たしかめ' if ok else 'たしかめ なし', len([r for r in rows if r[0] == tid]), flush=True)
        # (f) 結果ボードカスタム（絵の ボード：ローカルに 絵が ある とき）
        if BFILES:
            pg.evaluate("async () => { await TengelKisekae.apply('default'); }"); pg.wait_for_timeout(600)
            items = pg.evaluate("() => TengelBoard.items().filter(it => TengelBoard.pic(it.id) && TengelBoard.pic(it.id).k !== 'miss').map(it => it.id)")
            print('    結果ボードカスタム（的中の ボード）', items, flush=True)
            for bid in items:
                pg.evaluate(BOARD_GONE); pg.wait_for_timeout(200)
                pg.evaluate("([id]) => { try { TengelBoard.see(id, 'hit', 1); } catch (e) {} }", [bid])
                try: pg.wait_for_function(SETTLED, timeout=8000)
                except Exception: pass
                pg.wait_for_timeout(600)
                el = pg.query_selector('#fxOv .rb.bcp .rs.hit')
                if not el:
                    rows.append(('bcp', f'{bid}:的中の札が ない', 0, 1, '')); continue
                img = grab(pg); e = pg.evaluate(INFO, el); f = face_of(img, dict(e, bw=0), 2)
                rows.append(('bcp', f'{bid}:的中の札:字', round(cr(rgb(e['color'])[0], f), 2), 4.5, e['text']))
            pg.evaluate(BOARD_GONE)
        b.close()
finally:
    srv.terminate()

bad = [r for r in rows if r[2] < r[3]]
for r in bad[:40]: print('     NG', r)
need = {'見本 info:primary:枠', '見本 warn:btn:字', '見本 bad:chip:枠', 'たしかめ:primary:枠', 'たしかめ:primary:字', '帯:ポイントの札:字', 'ボード hit:的中の札:字', 'ボード miss:見出しの下の字', '設定:超超大穴:字',
        '帯:札のアイコン', '帯:テンゲルデータの札:1行', '画面 ミッション:見出しの字', '画面 ミッション:見出しのアイコン', '画面 ミッション:地の上の字', '画面 結果待ち:地の上の字', '画面 ポイント:地の上の字', '5連勝:番号', '設定:ポイントの数字の字体'}
per = {t: {r[1] for r in rows if r[0] == t} for t in themes}
check(len(themes) == 36 and all(asks.get(t) for t in themes) and all(need <= per[t] for t in themes),      # 第4.280版：ウルトラパックの 6つを 足して 36
      f'36の 壁紙 ぜんぶで はかれた（読み込む 前の たしかめ {sum(1 for t in themes if asks.get(t))}こ・はかった 所 {len(rows)}）')
for grp, keys in (('知らせ（見本）の 字・ボタン・札', ('見本 ',)), ('読み込む 前の たしかめ（「1,000P使って入れる」）', ('たしかめ:',)), ('上の 帯（ポイント・説明書の 札・アイコン・テンゲルデータの 札は 1行）・判定へ↓', ('帯:', '判定へ')),
                  ('上に 開く 画面（ミッション・結果待ち・ポイント：見出しの アイコンと 数・ページの 地の 上の 字）', ('画面 ',)),
                  ('単勝5連勝の 番号・実測の データの 札・ポイントの 数字の 字体・結果ボードの 番号の 札・暗い カードの 人気順の 表の 記号', ('5連勝:', '実測:', '設定:ポイント', '設定:結果ボード', '判定:人気順')),
                  ('結果ボード（いつもの）', ('ボード ',)), ('設定の 超超大穴', ('設定:',))):
    rs = [r for r in rows if r[0] != 'bcp' and r[1].startswith(keys)]
    ng = [r for r in rs if r[2] < r[3]]
    check(rs and not ng, f'{grp}：{len(rs)}こ ぜんぶ 見える（枠の 色の ちがい 主ボタン 10・ほか 6 以上／字の コントラスト 4.5 以上・判定へ と ボードの 小さい 字 3 以上）NG {len(ng)}')
nws = {r[1]: r[2] for r in rows if r[0] == 'news' and r[1].startswith('たしかめ:primary')}
check(nws.get('たしかめ:primary:枠', 0) >= 20 and nws.get('たしかめ:primary:字', 0) >= 5,
      f'競馬新聞の「1,000P使って入れる」（まさちゃんの スクショ）：知らせの 色との ちがい {nws.get("たしかめ:primary:枠")}・字 {nws.get("たしかめ:primary:字")}')
fl = {}
for r in rows: fl[(r[0], r[1])] = min(fl.get((r[0], r[1]), 99), r[2])
check(fl.get(('lucky', '画面 ミッション:見出しの字'), 0) >= 4.5 and fl.get(('lucky', '帯:札のアイコン'), 0) >= 3 and fl.get(('lucky', '帯:ポイントの札:枠'), 0) >= 6
      and fl.get(('pixel', '画面 ミッション:地の上の字'), 0) >= 4.5 and fl.get(('pixel', '画面 ポイント:地の上の字'), 0) >= 4.5 and fl.get(('course', '設定:ポイントの数字の字体')) == 1,
      f"03:57 の 赤丸：招き馬（ミッションの 見出しの 数 {fl.get(('lucky', '画面 ミッション:見出しの字'))}・帯の アイコン {fl.get(('lucky', '帯:札のアイコン'))}・ポイントの 枠 {fl.get(('lucky', '帯:ポイントの札:枠'))}）・"
      f"ドット（ミッションの 下の 説明 {fl.get(('pixel', '画面 ミッション:地の上の字'))}・ポイントの 画面の ボタン {fl.get(('pixel', '画面 ポイント:地の上の字'))}）・競馬場の ポイントの 数字は 本文の 字体")
cu = {r[1]: r[2] for r in rows if r[0] == 'cute'}
check(cu.get('ボード miss:見出しの下の字', 0) >= 4.5 and cu.get('ボード miss:ハズレの見出し', 0) >= 4.5 and cu.get('帯:ポイントの札:字', 0) >= 4.5,
      f'かわいい：ボードの 見出しの 下の 字 {cu.get("ボード miss:見出しの下の字")}・ハズレ {cu.get("ボード miss:ハズレの見出し")}・上の 帯の ポイント {cu.get("帯:ポイントの札:字")}')
zx = {r[0]: r[2] for r in rows if r[1] == '設定:超超大穴:字'}
check(zx.get('gold', 0) >= 7 and zx.get('chalk', 0) >= 7, f'金・黒板：設定の 超超大穴の 字 {zx.get("gold")}・{zx.get("chalk")}（前は 2.2）')
if BFILES:
    rb = [r for r in rows if r[0] == 'bcp']
    check(len(rb) >= 6 and all(r[2] >= r[3] for r in rb), f'結果ボードカスタム（絵 {len(BFILES)}こ）：的中の ボード {len(rb)}こ ぜんぶ 的中の 札の 字 4.5 以上（{min([r[2] for r in rb] or [0])} 〜）')
else:
    print('  ⏭ 結果ボードカスタムの 絵が ない（CI）→ とばす')
check(not errs, f'ページの エラー なし（{errs[:2]}）')
shutil.rmtree(SRV, ignore_errors=True) if not fails else print('    のこす：', SRV)
print('合計', len(fails), 'NG' if fails else 'OK')
sys.exit(1 if fails else 0)
