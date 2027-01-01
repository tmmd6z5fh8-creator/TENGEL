# 結果ボード 35枚の 素材（第4.329版・まさちゃん 2026/12/31 23:18「結果ボードを変える！…元々あるやつと入れ替えて！」・TENGER_Results_01-36_Checked.zip）
#   もと（まさちゃんの 絵 175枚〈1080×2340 の WebP〉・音 70こ・歯車時計の チェーンの 動画 5本）＝ ios/rb_assets/src/（もらった zip の まま・さわらない）
#   アプリに 入れる 形 ＝ ios/rb_assets/ の rb_*（build_ios.py が Resources/ に 入れる。リポジトリには 入れない：.gitignore。CI は なし ＝ 今までどおり 壁紙の ボードで 出る）
#     rb_<壁紙の id>_<c|s|g|r|m>.webp … ボードの 絵（銅・銀・金・虹・ハズレ：1080×2340 の まま quality 80）
#     rb_<壁紙の id>_t.webp           … 選ぶ 画面の 小さな 絵（360×780・金の ボードに もらった 見本の 字〈Preview.html〉を のせた もの）
#     rb_<壁紙の id>_tm.webp          … その ハズレの 絵（第4.331版・まさちゃん 2027/1/1 11:41「的中のとき、とハズレのとき、が表示が全部的中の時になってるよ！」。見本の ハズレの 字）
#     rb_<壁紙の id>_<h|x>.mp3        … 音（h＝当たり・x＝ハズレ：もらった mp3 の まま）
#     rb_gear_<c|s|g|r|m>.mp4         … 歯車時計の チェーン（動く 所だけ 切り出した 無音の 4秒の くり返し：MV の 四角）
#     rb_gear_mk.webp                 … その 動画を 見せる 所の 形（ふちを ぼかした 白：動画と 絵の 色が 少し ちがっても 四角い さかい目が 見えない）
#     （sb.json：それぞれの 絵の 上の はしの 色〈時計・電池の 帯の 色〉。アプリには window.__RB の sb で 入る：bundle_js）
#   順番と 名前・解放の しかた・値段は points.js の BOARD_ITEMS（ここの IDS と 同じ：test_points.js が 確かめる）
#   python3 kisekae/rb_art.py        （ない もの・もとが 新しい もの だけ 作る。FORCE=1 で 全部）
import base64, io, json, os, re, subprocess, sys
from concurrent.futures import ProcessPoolExecutor

SRC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.environ.get('RB_ASSETS') or os.path.join(SRC, 'ios', 'rb_assets')
S = os.path.join(ROOT, 'src')
# 壁紙の id → もらった 番号（24 は ない：25 と 同じ 絵なので まとめて ある）
IDS = {'pirate': '01', 'course': '02', 'space': '03', 'paddock': '04', 'deepsea': '05', 'dino': '06', 'kirie': '07', 'ukiyoe': '08', 'steam': '09', 'future': '10',      # 壁紙パックの 10枚
       'ranch': '11', 'cute': '12', 'kids': '13', 'gold': '14', 'sunset': '15', 'fireworks': '16', 'night': '17', 'news': '18', 'silks': '19', 'lucky': '20',              # ポイントの 16枚
       'ink': '21', 'marble': '22', 'carousel': '23', 'pixel': '25', 'chalk': '26', 'stars': '27',
       'silver': '28', 'golden': '29', 'tengel': '30',                                                                                                                    # 帯の 3枚
       'dawn': '31', 'moon': '32', 'tcb': '33', 'eclipse': '34', 'farm': '35', 'gear': '36'}                                                                              # ウルトラパックの 6枚
VAR = {'c': 'copper', 's': 'silver', 'g': 'gold', 'r': 'rainbow', 'm': 'miss'}
SND = {'h': 'hit', 'x': 'miss'}
SIZE = (1080, 2340)
Q = 80                                     # もとの 絵と 等倍で 見くらべて ちがいが 見えない（SSIM 0.98〜0.99）
T_SIZE, T_Q = (360, 780), 78
MOTION = 'gear'
MV = (64, 232, 968, 480)                   # 動く 所（x・y・はば・高さ：1080×2340 の 絵の 中）。もらった 動画は 左上から 1080×720
CRF = 22


def img(i, v): return f'rb_{i}_{v}.webp'
def thumb(i, m=0): return f'rb_{i}_t{"m" if m else ""}.webp'
def snd(i, k): return f'rb_{i}_{k}.mp3'
def mov(v): return f'rb_{MOTION}_{v}.mp4'
MASK = f'rb_{MOTION}_mk.webp'
SB = 'sb.json'


def want():
    out = []
    for i in IDS:
        out += [img(i, v) for v in VAR] + [thumb(i), thumb(i, 1)] + [snd(i, k) for k in SND]
    return out + [mov(v) for v in VAR] + [MASK]


def files():
    """アプリに 入れる もの。1つでも 足りない ときは 1つも 入れない（とちゅうの 形で 出さない）"""
    w = want()
    return w if all(os.path.exists(os.path.join(ROOT, n)) for n in w) else []


def bundle_js(art=None):
    """index.html に 入れる window.__RB（rboard.js が 使う）。art＝素材が ある 作り方（build_ios.py が RB_ART=1 で 知らせる）"""
    if art is None: art = os.environ.get('RB_ART') == '1'
    d = {'art': 1 if art else 0}
    if art:
        d['mv'] = list(MV); p = os.path.join(ROOT, SB)
        if os.path.exists(p): d['sb'] = json.load(open(p, encoding='utf8'))
    return 'window.__RB=' + json.dumps(d, separators=(',', ':')) + ';'


def _sb(i):
    """時計（左）と 電池（右）の うしろの 色の 平均（上から 140px）。VAR の 順の [色, …]"""
    import numpy as np
    from PIL import Image
    out = []
    for v in VAR:
        a = np.asarray(Image.open(src_img(i, v)).convert('RGB').crop((0, 0, SIZE[0], 140)), np.float32)
        c = np.concatenate([a[30:, 60:400].reshape(-1, 3), a[30:, 680:1020].reshape(-1, 3)]).mean(0)
        out.append('#' + ''.join(f'{int(round(x)):02X}' for x in c))
    return i, out


def src_img(i, v): return os.path.join(S, 'App', 'result_boards', 'images', f'result_{IDS[i]}_{VAR[v]}.webp')
def src_snd(i, k): return os.path.join(S, 'App', 'result_sounds', 'mp3', f'result_{IDS[i]}_{SND[k]}.mp3')
def src_mov(v): return os.path.join(S, 'App', 'motion', f'result_{IDS[MOTION]}_{VAR[v]}.mp4')


def _new(dst, *src): return bool(os.environ.get('FORCE')) or not os.path.exists(dst) or any(os.path.getmtime(s) > os.path.getmtime(dst) for s in src)


def _put(dst, im, **kw):
    tmp = dst + '.tmp'; im.save(tmp, 'WEBP', method=6, **kw); os.replace(tmp, dst)


def ui(m=0):
    """もらった 見本の 字（Preview.html の 1まいめ＝9R・馬単 11 → 8 的中・2まいめ＝ハズレ）"""
    from PIL import Image
    t = open(os.path.join(S, 'Preview.html'), encoding='utf8').read()
    L = re.findall(r'data:image/png;base64,([A-Za-z0-9+/=]{200,})', t); assert len(L) == 2, len(L)
    im = Image.open(io.BytesIO(base64.b64decode(L[1 if m else 0]))).convert('RGBA'); assert im.size == SIZE, im.size
    return im


def _one(a):
    from PIL import Image
    kind, i, v = a
    if kind == 'img':
        d, s = os.path.join(ROOT, img(i, v)), src_img(i, v)
        if not _new(d, s): return 0
        im = Image.open(s).convert('RGB'); assert im.size == SIZE, (s, im.size)
        _put(d, im, quality=Q); return 1
    m = kind == 'tm'; d, s = os.path.join(ROOT, thumb(i, m)), src_img(i, 'm' if m else 'g')
    if not _new(d, s): return 0
    im = Image.open(s).convert('RGBA'); u = ui(m); u.paste((0, 0, 0, 0), (0, 1500, SIZE[0], SIZE[1])); im.alpha_composite(u)      # 「閉じる」の 字は のせない
    _put(d, im.convert('RGB').resize(T_SIZE, Image.LANCZOS), quality=T_Q); return 1


def _motion():
    import numpy as np
    from PIL import Image, ImageFilter
    from scipy import ndimage as nd
    x, y, w, h = MV; n = 0
    for v in VAR:
        d, s = os.path.join(ROOT, mov(v)), src_mov(v)
        if not _new(d, s): continue
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', s, '-an', '-vf', f'crop={w}:{h}:{x}:{y}', '-c:v', 'libx264', '-preset', 'veryslow', '-profile:v', 'high', '-crf', str(CRF), '-pix_fmt', 'yuv420p', '-bf', '2', '-refs', '4', '-g', '30',
                        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-map_metadata', '-1', '-movflags', '+faststart', '-f', 'mp4', d + '.tmp'], check=True)
        os.replace(d + '.tmp', d); n += 1
    d = os.path.join(ROOT, MASK)
    if _new(d, *[src_mov(v) for v in VAR]):
        m = np.zeros((h, w), bool)
        for v in VAR:
            r = subprocess.run(['ffmpeg', '-v', 'error', '-i', src_mov(v), '-vf', f'crop={w}:{h}:{x}:{y}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
            F = np.frombuffer(r, np.uint8).reshape(-1, h, w, 3).astype(np.int16); m |= nd.binary_opening((F.max(0) - F.min(0)).max(2) > 14)
        lab, k = nd.label(nd.binary_dilation(m, iterations=3)); big = np.bincount(lab.ravel()); big[0] = 0; m = np.isin(lab, np.nonzero(big > 4000)[0])      # 小さな ゆれ（圧縮の つぶ）は のぞく
        a = Image.fromarray((nd.binary_dilation(m, iterations=9) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3.2))
        o = Image.new('RGBA', (w, h), (255, 255, 255, 0)); o.putalpha(a); e = np.asarray(a); assert max(e[0].max(), e[-1].max(), e[:, 0].max(), e[:, -1].max()) == 0, '動く 所が 四角から はみ出して いる'
        _put(d, o.resize((w // 2, h // 2), Image.LANCZOS), quality=90, alpha_quality=100); n += 1
    return n


def main():
    import shutil
    lack = [p for i in IDS for p in [src_img(i, v) for v in VAR] + [src_snd(i, k) for k in SND] if not os.path.exists(p)] + [src_mov(v) for v in VAR if not os.path.exists(src_mov(v))]
    if lack: sys.exit('※ 結果ボードの もとが ない：' + '・'.join(os.path.relpath(p, SRC) for p in lack[:6]))
    names = {t['id']: t for t in json.load(open(os.path.join(S, 'App', 'result_boards', 'manifest.json'), encoding='utf8'))['themes']}
    assert sorted(names) == sorted(IDS.values()), '番号が 合わない'
    with ProcessPoolExecutor(int(os.environ.get('JOBS', '2'))) as ex:
        n = sum(ex.map(_one, [('img', i, v) for i in IDS for v in VAR] + [(k, i, '') for k in ('t', 'tm') for i in IDS]))
    for i in IDS:
        for k in SND:
            if _new(os.path.join(ROOT, snd(i, k)), src_snd(i, k)): shutil.copy2(src_snd(i, k), os.path.join(ROOT, snd(i, k))); n += 1
    n += _motion()
    p = os.path.join(ROOT, SB)
    if _new(p, *[src_img(i, v) for i in IDS for v in VAR]):
        with ProcessPoolExecutor(int(os.environ.get('JOBS', '2'))) as ex: json.dump(dict(ex.map(_sb, IDS)), open(p, 'w', encoding='utf8'), separators=(',', ':'))
        n += 1
    old = [f for f in os.listdir(ROOT) if f.startswith('rb_') and f not in want()]
    for f in old: os.remove(os.path.join(ROOT, f))
    sz = lambda f: sum(os.path.getsize(os.path.join(ROOT, x)) for x in want() if x.endswith(f) and os.path.exists(os.path.join(ROOT, x)))
    print('結果ボード：', len(IDS), '枚・作った', n, 'こ・そろって いる' if files() else '足りない', f'・絵 {sz(".webp"):,} B・音 {sz(".mp3"):,} B・動画 {sz(".mp4"):,} B・ぜんぶ {sz(""):,} B', f'・使わなく なった もの {len(old)}' if old else '')


if __name__ == '__main__':
    main()
