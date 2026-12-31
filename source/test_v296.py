# 第4.296版の テスト（まさちゃん 2026/12/16 14:10「カットイン演出 デザインは作成済み イメージ動画も載せるから、確認して作成して！」・14:11 参考動画）
#   ① 中身：cutin.js（App Store版 だけ）・絵（ios/cutin_assets/ → Resources/ の cin_<名前>.webp・リポジトリに 入れない・CI は 絵なし）・設定の 字・説明書
#   ② 判定（node）：当たりが 決まった（最後の 1頭）・あと1頭（3頭の 券種は 2頭目・2頭の 券種は 1頭目・単勝・複勝は なし）・枠・同着・取消・中止・くじの 確率
#   ③ 画面：結果の 欄で 打つ → まさちゃんの 例（3連単 6-3-9：6 → 3 で 青・緑の くじ → 9 で 当たりの くじ）・馬単・単勝・極ど的中・超神様的中・神様極的中
#      2けたに なる かも しれない 数は 待つ・欄を 出たら すぐ・同じ 組で もう ひかない・的中エフェクト オフ・記録を 直す ときは 出ない・タップで 早送り・控えめ
#   第4.297版（まさちゃん 15:28「出るのと戻るのもう少し早くして！ あと雷な光の演出は全体的に出してカッコよくしてほしい！」）：出る・戻るの 時間・稲妻の 数・画面の 光は 2回
#   第4.298版（まさちゃん 17:18「やっぱり雷無くして！…いい感じに馴染む背景も付け足して！…出る速度、戻る速度もっと早くして！…目とか光とか！」）：雷 なし・背景・目や 光・時間
#   第4.299版（まさちゃん 18:05「カットインの上下に一枚目のような分厚い雷追加して！ 色は、対象の色に合わせて！ あと、カットインの瞬間から枠全体に対象のカラーの炎をだして！」）：
#     太い 雷（上下・3つの 区切り × 3まい・どの 点も 1秒に 3回まで）・画面の ふち 4辺の 炎（WebGL・帯の うしろ・絵の 色）・WebGL なしの とき・控えめ
#   第4.300版（まさちゃん 18:46「いいね！ 炎大きくして！ あと、カットインの周りの演出はこの動画と同じにして！」・参考動画 TENGER_FlameSync_Preview.mov）：
#     ふちの 炎を 大きく・帯の 上と 下から 外へ 燃える 炎（帯の 絵の 下）・雷は 3本の 束・背景は 絵の うしろ だけ（光の かたまり・筋 なし）
#   第4.301版（まさちゃん 19:12「雷消して！ あと目は幻の馬以外、光らせなくていい！ あとカットインの出る速度もっと上げて！」）：雷 なし・目の 光は 幻の馬 だけ・開き きる まで 0.07秒 いか
#   第4.302版（まさちゃん 19:33「カットインの絵の切れ目が、絵だけくり抜いた感が強くて変だから、なんとか自然にできない？」）：絵の ふちを ぼかす 入れもの・帯の 炎は 絵の 上で ふちに かかる
#   第4.303版（まさちゃん 20:07「元々のカットインの絵は形は変えずに、絵のくり抜いた感を無くしてほしいの！」）：ぼかし・炎の かぶせ なし（絵の 形は 元の まま）・絵の 形の 光を ぼかして うしろに・背景の 帯は 絵の 内がわ だけ
#   第4.304版（まさちゃん 21:39・21:40）：絵の 中の 雷（cin_<名前>_bolt.webp）を 太く 光らせて ビリビリ・神様馬は 新しい 絵・絵を 1.16倍・青と 緑 なし（あと1頭は 出ない）
#   第4.305版（まさちゃん 23:24）：雷の 絵から 耳・頭 などを のぞく（EXCL）・炎は ぜんぶ 赤と 同じ 燃え方（ART の f）
#   python3 test_v296.py   （SHOT=フォルダ で 画面を 写す）
import json, os, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
SRV = os.path.join(W, 'srv_v296'); PORT = 8879; APP = f'http://localhost:{PORT}/APP/'
SHOT = os.environ.get('SHOT')
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


def shot(pg, name):
    if SHOT: os.makedirs(SHOT, exist_ok=True); pg.screenshot(path=os.path.join(SHOT, name + '.png'))


print('■ ① 中身')
cj = open('cutin.js', encoding='utf8').read(); src = open('src.html', encoding='utf8').read()
bp = open('build_pwa.py', encoding='utf8').read(); bi = open('build_ios.py', encoding='utf8').read(); gi = open('.gitignore', encoding='utf8').read()
ra = open(os.path.join('ios', 'restore_assets.py'), encoding='utf8').read(); ca = open(os.path.join('kisekae', 'cutin_art.py'), encoding='utf8').read()
man = open(os.path.join('manual', 'content_app.html'), encoding='utf8').read()
check("reach: { p: 0, ids: [] }" in cj and "hit: { p: 1 / 8, ids: ['red', 'pink', 'rose'] }" in cj and "sd: { p: 1 / 4, ids: ['phantom', 'clock'] }" in cj
      and "sgd: { p: 1 / 3, ids: ['god', 'five'] }" in cj and "gk: { p: 1 / 2, ids: ['duo'] }" in cj, 'くじ：あと1頭 なし（第4.304版：青・緑 なし）・赤・ピンク・赤薔薇 1/8・幻の馬・歯車時計 1/4（極ど）・神様馬・5体の雷馬 1/3（超神様）・幻の馬と神様馬 1/2（神様極）')
check("var ONE = { '単勝': 1, '複勝': 1 };" in cj and 'if (ONE[t] || !empty.length || noReach) return;' in cj, '単勝・複勝は「あと1頭」（青・緑）を 見ない（第4.306版：reach：false の ときも 見ない）')
check("html += '<script>\\n' + open('cutin.js', encoding='utf8').read() + '\\n</script>\\n'" in bp and bp.index("open('cutin.js'") > bp.index("open('fx.js'") and bp.index("open('cutin.js'") > bp.index("if TARGET == 'app':"),
      'cutin.js は App Store版 だけ（fx.js の あと）')
check('import cutin_art as _ci' in bi and 'shutil.copy(os.path.join(_ci.ROOT, _f), os.path.join(res, _f))' in bi and 'ios/cutin_assets/\n' in gi
      and "elif re.fullmatch(r'cin_[a-z]+(_bolt|_edge)?\\.webp', f): put('cutin_assets', f, f)" in ra and "IDS = ('red', 'pink', 'rose', 'phantom', 'clock', 'god', 'five', 'duo')" in ca and "SRCNAME = {'god': 'god2.png'}" in ca,
      '絵：ios/cutin_assets/（.gitignore）→ Resources/ の cin_<名前>.webp（build_ios.py）・パッケージから 戻せる（restore_assets.py）・作り方（kisekae/cutin_art.py）')
sys.path.insert(0, os.path.join(W, 'kisekae'))
import cutin_art
have = cutin_art.files()
check(len(have) == 24 or not os.path.isdir(cutin_art.ROOT), f'手元の 絵 {len(have)}/24 まい（8まい ＋ 雷 8まい ＋ ふちの 光 8まい〈第4.310版〉・CI では ない）')
# 第4.310版（まさちゃん 09:36「縁を光らせて、絵の切れ目を事前に炎と調和できないかな？ 少しだけ縁をぼかしてもいいよ！ 任せる！」）：
#   絵の ふちを 内がわ だけ 少し ぼかす（こい 所の かたい ふち だけ・うすい 光は そのまま・外へ 広げない）・ふちの 光の 形（cin_<名前>_edge.webp）
import numpy as _np
_sq = _np.zeros((80, 80, 4), _np.uint8); _sq[..., :3] = 200; _sq[20:60, 20:60, 3] = 255; _sq[70, 5:75, 3] = 60      # かたい 四角 ＋ うすい 線
_so = cutin_art.soften(_sq); _ed = cutin_art.edge_layer(_sq)
_ok_soft = _so[40, 20, 3] < 200 and _so[40, 40, 3] == 255 and _so[40, 10, 3] == 0 and abs(int(_so[70, 40, 3]) - 60) <= 1 and int(_so[..., 3].astype(int).max()) <= 255 and (_so[..., 3].astype(int) <= _sq[..., 3].astype(int)).all()
_ok_edge = _ed[40, 20, 3] >= 190 and _ed[40, 33, 3] < 40 and 160 <= _ed[40, 8, 3] <= 200 and _ed[40, 0, 3] < _ed[40, 8, 3] and (_ed[..., :3] == 255).all()      # 内へ 6px・外へ 26px で 1/e（第4.312版：＋ 90px の うすい 光）
# 第4.311版（まさちゃん 10:04「光は、もう少し外側に広がる感じ！ あと、光の色は炎の色に合わせて！」）：ふちの 光の 色 ＝ 炎と 同じ（そば しん → 中 → 外 もと）
#   第4.312版（まさちゃん 10:20「ぼやかしてる線も炎の色と同じにして！ ぼやかしてるあたりで出してる光もっと外側に広くして！」）：
#   ふちの 線（内がわ・すぐ そば）＝ 炎の 色（中の 色 寄り・白っぽく しない）→ 10px で 中の 色 → 80px で もとの 色・外へ 55px でも まだ 光る
_sq2 = _np.zeros((320, 320, 4), _np.uint8); _sq2[..., :3] = 200; _sq2[120:200, 120:200, 3] = 255
_eg = cutin_art.edge_layer(_sq2, cutin_art.flame_cols('god')); _ef = cutin_art.edge_layer(_sq2, cutin_art.flame_cols('five'))
_hx = lambda c: [int(c[1:3], 16), int(c[3:5], 16), int(c[5:7], 16)]
_lc = [a * 0.72 + b * 0.28 for a, b in zip(_hx('#ffd21e'), _hx('#fff3b0'))]
_line, _near, _mid, _far = [int(v) for v in _eg[160, 121, :3]], [int(v) for v in _eg[160, 118, :3]], [int(v) for v in _eg[160, 110, :3]], [int(v) for v in _eg[160, 5, :3]]
_wide = int(_eg[160, 65, 3])
_ok_col = (cutin_art.flame_cols('god') == (['#ff2f1a'], ('#ffd21e', '#fff3b0')) and max(abs(a - b) for a, b in zip(_line, _lc)) < 12 and max(abs(a - b) for a, b in zip(_near, _lc)) < 20
           and _line[2] < 110 and _mid[2] < 80 and _mid[1] > 170 and max(abs(a - b) for a, b in zip(_far, _hx('#ff2f1a'))) < 30 and _wide >= 65
           and len(cutin_art.flame_cols('five')[0]) == 5 and sum(abs(int(_ef[5, 5, c_]) - int(_ef[5, 314, c_])) for c_ in range(3)) > 120)
_edge_ok = True
if len(have) == 24:
    from PIL import Image as _Im
    for _k in cutin_art.IDS:
        _e = _Im.open(os.path.join(cutin_art.ROOT, cutin_art.edge_name(_k))); _a = _np.array(_e.convert('RGBA'))[..., 3]
        _edge_ok = (_edge_ok and _e.size == ((1280 + 2 * cutin_art.PAD) // 2, (692 + 2 * cutin_art.PAD) // 2) and _a.max() >= 240 and (_a == 0).mean() > 0.3 and os.path.getsize(os.path.join(cutin_art.ROOT, cutin_art.edge_name(_k))) < 90000
                    and max(int(_a[0].max()), int(_a[-1].max()), int(_a[:, 0].max()), int(_a[:, -1].max())) == 0)      # 第4.313版：上下左右に PAD・いちばん 外は 0
# 第4.313版（まさちゃん 10:41「光のエフェクトの上下切れ目が見えてるからなくして！」）：ふちの 光は 絵の 四角の 外まで（上下左右に PAD）→ 四角の ふちで 切れない・いちばん 外で 0。
#   絵の はしで 切れて いる 帯（左右の はし）には 光の 線を 作らない（外へ つづく と みる）
_PD = cutin_art.PAD
_sq3 = _np.zeros((120, 200, 4), _np.uint8); _sq3[..., :3] = 200; _sq3[10:60, 40:160, 3] = 255
_ep = cutin_art.edge_layer(_sq3, None, _PD)
_sq4 = _np.zeros((120, 200, 4), _np.uint8); _sq4[..., :3] = 200; _sq4[40:80, :, 3] = 255
_eb = cutin_art.edge_layer(_sq4, None, _PD)
_ok_pad = (_ep.shape == (120 + 2 * _PD, 200 + 2 * _PD, 4) and max(int(_ep[0, :, 3].max()), int(_ep[-1, :, 3].max()), int(_ep[:, 0, 3].max()), int(_ep[:, -1, 3].max())) == 0
           and abs(int(_ep[_PD, _PD + 100, 3]) - int(_ep[_PD - 1, _PD + 100, 3])) <= 12 and int(_ep[_PD, _PD + 100, 3]) > 150 and int(_ep[_PD - 40, _PD + 100, 3]) > 40 and _PD == round(1280 * 0.1)
           and int(_eb[_PD + 60, _PD, 3]) < 40 and int(_eb[_PD + 60, _PD + 100, 3]) < 40)
check(_ok_pad, f'第4.313版：ふちの 光は 絵の 四角の 外まで（PAD {_PD}px＝はばの 0.1・四角の ふちで {_ep[_PD, _PD + 100, 3]} → 1px 外 {_ep[_PD - 1, _PD + 100, 3]}・40px 外 {_ep[_PD - 40, _PD + 100, 3]}・いちばん 外 0）・切れた 帯の はしに 光の 線なし（{_eb[_PD + 60, _PD, 3]}）')
check(_ok_soft and _ok_edge and _edge_ok and _ok_col, f'第4.313版：8まい {(1280 + 2 * _PD) // 2}×{(692 + 2 * _PD) // 2}・まわり 0・90KB まで／第4.312版：ふちの 線も 炎の 色（神様馬：線 {_line}・そば {_near}）・外へ 55px でも 光る（{_wide}）／第4.311版：炎の 色（中 {_mid}・外 {_far}・5体は 左右で 色が かわる）／第4.310版：絵の ふちは 内がわ だけ 少し ぼかす（ふち {_so[40, 20, 3]}・中 {_so[40, 40, 3]}・外 {_so[40, 10, 3]}・うすい 線 {_so[70, 40, 3]}）・ふちの 光（ふち {_ed[40, 20, 3]}・内 13px {_ed[40, 33, 3]}・外 12px {_ed[40, 8, 3]}）')
# 第4.305版（まさちゃん 23:24「雷以外にも耳とか一緒に動いてるから直して！ 赤の演出が1番いい！ 他も合わせて！」→「炎の燃え方を赤と同じに」）
import re as _re
_excl_ok = all(k in cutin_art.EXCL for k in ('pink', 'rose', 'phantom', 'clock', 'god', 'five', 'duo'))
_bad = []
if len(have) == 24:
    from PIL import Image as _Im
    for _k, _ells in cutin_art.EXCL.items():
        _b = _Im.open(os.path.join(cutin_art.ROOT, cutin_art.bolt_name(_k))).split()[-1]
        _w, _h = _b.size
        for ex, ey, rx, ry in _ells:
            for _y in range(int((ey - ry * 0.95) * _h), int((ey + ry * 0.95) * _h), 3):
                for _x in range(int((ex - rx * 0.95) * _w), int((ex + rx * 0.95) * _w), 3):
                    if 0 <= _x < _w and 0 <= _y < _h and ((_x / _w - ex) / rx) ** 2 + ((_y / _h - ey) / ry) ** 2 <= 0.8 and _b.getpixel((_x, _y)) > 40:
                        _bad.append((_k, _x, _y)); break
check(_excl_ok and not _bad, f'第4.305版：雷の 絵に 耳・頭・かんむり・時計・水晶は 入らない（EXCL・{len(cutin_art.EXCL)}まい・はみ出し {_bad[:3]}）')
_f = {k: bool(_re.search(r"^    " + k + r": \{[^\n]*, f: \['#[0-9a-f]{6}', '#[0-9a-f]{6}'\]", cj, _re.M)) for k in ('red', 'pink', 'rose', 'phantom', 'clock', 'god')}
check(all(_f.values()) and 'vb=base/max(max(base.r,base.g),max(base.b,.001))' in cj, f'第4.305版：炎は ぜんぶ 赤と 同じ 燃え方（あざやかな 色 → うすい しん・何色かの 絵は シェーダ）{_f}')
check("$('#recList').addEventListener('input', e => { const box = e.target.closest('.rsvf'); if (box) { updateRsvPreview(box); ciInput(box, e.target); } });" in src
      and "$('#recList').addEventListener('focusin', e => { if (ciField(e.target)) ciPrime(e.target.closest('.rsvf')); });" in src
      and "$('#recList').addEventListener('focusout', e => { if (ciField(e.target)) ciFlush(); });" in src
      and 'updateRsvPreview(box); rsvNameFill(box, b, true); ciCheck(box);' in src and 'clearTimeout(ciT); ciBox = null; ciPrime(box);' in src,
      '結果の 欄：打つ たび（ciInput）・欄に 入る（ciPrime）・欄を 出る（ciFlush）・結果の 画像から 読んだ とき')
check("if (d.tier === 'g' && d.multi) { let g = 0; try { g = godCount(b, null, spec); } catch (e) { g = 0; } if (g >= 2) return 'gk'; }" in src
      and "return d.kind === 'sgd' || d.kind === 'sd' ? d.kind : 'hit';" in src, '当たりの 大きさ：fx.js の decide（神様極的中は godCount が 2以上）')
check("'オフにすると、PUSH・カットイン・演出・効果音なしで、結果のボードだけを静かに出すよ'" in src and '結果を入れているときに当たりが決まると、カットインが入ることもあるよ。' in src,
      '設定の 的中の演出：カットインの こと（オフで 出ない）')
check('<h3>カットイン（結果を入れている途中）</h3>' in man and '青・緑のカットイン' not in man and '（全部で8種類）' in man and 'PUSH・カットイン・演出・効果音なしで結果のボードだけ' in man,
      '説明書（当たり外れの決まり方）：カットイン（第4.304版：8種類・青・緑の 行は なし）')
sys.path.insert(0, os.path.join(W, 'kisekae')); import build_fonts
bad = [c for c in '結果を入れているときに当たりが決まると、カットインが入ることもあるよ。オフにすると、PUSH・カットイン・演出・効果音なしで' if c.strip() and c not in build_fonts.body_chars()]
check(not bad, f'設定の 字は 本文の 字の セットに ある（{bad}）')

print('■ ② 判定（node）')
NODE = r"""
const R = require('./reserve.js'), C = require('./cutin.js');
const st = (bets, p, n, extra) => { const s = C.status(R, bets, Object.assign({ p: p, cancel: [] }, extra || {}), n || 14, n || 14); return { hit: Object.keys(s.keys).sort(), reach: Object.keys(s.reach).sort() }; };
const out = {};
const B3 = { '3連単': [[6, 3, 9]] };
out.ex = [st(B3, [[], [], []]), st(B3, [[6], [], []]), st(B3, [[6], [3], []]), st(B3, [[6], [3], [9]]), st(B3, [[6], [3], [8]])];
out.umatan = [st({ '馬単': [[6, 3]] }, [[6], [], []]), st({ '馬単': [[6, 3]] }, [[6], [3], []]), st({ '馬単': [[6, 3]] }, [[3], [], []])];
out.umaren = [st({ '馬連': [[3, 6]] }, [[3], [], []]), st({ '馬連': [[3, 6]] }, [[6], [3], []]), st({ '馬連': [[3, 6]] }, [[1], [3], []])];
out.wide = [st({ 'ワイド': [[3, 9]] }, [[6], [], []]), st({ 'ワイド': [[3, 9]] }, [[6], [3], []]), st({ 'ワイド': [[3, 9]] }, [[6], [3], [9]]), st({ 'ワイド': [[3, 9]] }, [[3], [9], []])];
out.waku = [st({ '枠複': [[2, 5]] }, [[2], [], []]), st({ '枠複': [[2, 5]] }, [[2], [7], []]), st({ '枠複': [[2, 5]] }, [[3], [], []]), st({ '枠単': [[3, 8]] }, [[3], [], []], 8), st({ '枠単': [[3, 8]] }, [[3], [8], []], 8), st({ '枠複': [[3, 3]] }, [[3], [], []], 14), st({ '枠複': [[1, 1]] }, [[1], [], []], 14), st({ '枠複': [[3, 3]] }, [[3], [4], []], 14)];
out.tan = [st({ '単勝': [[6]] }, [[], [], []]), st({ '単勝': [[6]] }, [[6], [], []]), st({ '複勝': [[6]] }, [[1], [2], [6]], 7), st({ '複勝': [[6]] }, [[1], [2], [6]], 14), st({ '複勝': [[6]] }, [[6], [], []], 14)];
out.trio = [st({ '3連複': [[3, 6, 9]] }, [[6], [3], []]), st({ '3連複': [[3, 6, 9]] }, [[6], [7], []]), st({ '3連複': [[3, 6, 9]] }, [[9], [6], [3]])];
out.misc = [st({ '馬単': [[6, 3]] }, [[6, 3], [], []]), st(B3, [[6], [3], [9]], 14, { cancel: [9] }), st(B3, [[6], [3], [9]], 14, { abandoned: true }), st(B3, [[6], [], [9]])];
// 前 → いま（一度 ひいた 組は もう ひかない・当たりが 先）
const S = p => C.status(R, { '3連単': [[6, 3, 9]], '馬単': [[6, 3]] }, { p: p, cancel: [] }, 14, 14), done = {};
out.ev = [C.event(S([[6], [], []]), S([[6], [3], []]), done), C.event(S([[6], [3], []]), S([[6], [3], [9]]), done), C.event(S([[6], [3], []]), S([[6], [3], [9]]), done), C.event(S([[], [], []]), S([[6], [], []]), done)];
// くじ（ほんとうの 乱数で 多く ひく）
const cnt = {}, N = 200000; ['reach', 'hit', 'big', 'sd', 'sgd', 'gk'].forEach(k => { let hit = 0; const by = {}; for (let i = 0; i < N; i++) { const id = C.pick(k); if (id) { hit++; by[id] = (by[id] || 0) + 1; } } cnt[k] = { p: hit / N, by: by }; });
out.cnt = cnt;
C._rand = (() => { const q = [0.1249, 0.0, 0.1251]; let i = 0; return () => q[i++]; })(); out.edge = [C.pick('hit'), C.pick('hit')]; C._rand = () => 0; out.reach0 = C.pick('reach'); C._rand = null;
// 速さ（3連単 8頭 ボックス 336点）
const box = []; for (const a of [1,2,3,4,5,6,7,8]) for (const b of [1,2,3,4,5,6,7,8]) for (const c of [1,2,3,4,5,6,7,8]) if (a !== b && b !== c && a !== c) box.push([a, b, c]);
const t0 = Date.now(); for (let i = 0; i < 20; i++) C.status(R, { '3連単': box, '3連複': box.map(x => x.slice().sort((p, q) => p - q)) }, { p: [[1], [2], []], cancel: [] }, 14, 14); out.ms = (Date.now() - t0) / 20;
// 第4.306版：あと1頭を 調べない（opt.reach＝false）→ 当たりは 同じ・あと1頭は 空・速い
const BB = { '3連単': box, '3連複': box.map(x => x.slice().sort((p, q) => p - q)), '馬単': box.map(x => x.slice(0, 2)), 'ワイド': box.map(x => x.slice(0, 2)), '枠複': [[1, 2], [3, 4]] };
const PP = [[[], [], []], [[1], [], []], [[1], [2], []], [[1], [2], [3]]];
out.nr = PP.map(p => { const a = C.status(R, BB, { p: p, cancel: [] }, 16, 16), b = C.status(R, BB, { p: p, cancel: [] }, 16, 16, { reach: false }); return [JSON.stringify(a.keys) === JSON.stringify(b.keys) && JSON.stringify(a.hit) === JSON.stringify(b.hit), Object.keys(b.reach).length, Object.keys(a.reach).length]; });
const tm = o => { const t = Date.now(); for (let i = 0; i < 8; i++) PP.forEach(p => C.status(R, BB, { p: p, cancel: [] }, 16, 16, o)); return (Date.now() - t) / 8; };
out.msR = tm(undefined); out.msN = tm({ reach: false });
console.log(JSON.stringify(out));
"""
o = json.loads(subprocess.run(['node', '-e', NODE], capture_output=True, text=True, cwd=W).stdout)
E = lambda h=(), r=(): {'hit': sorted(h), 'reach': sorted(r)}
check(o['ex'] == [E(), E(), E(r=['3連単|6-3-9']), E(h=['3連単|6-3-9']), E()], 'まさちゃんの 例（3連単 6-3-9）：6 → なし・6,3 → あと1頭（青・緑）・6,3,9 → 当たり（赤 など）・6,3,8 → なし')
check(o['umatan'] == [E(r=['馬単|6-3']), E(h=['馬単|6-3']), E()] and o['umaren'] == [E(r=['馬連|3-6']), E(h=['馬連|3-6']), E()],
      '2頭の 券種：1頭目で あと1頭・2頭目で 当たり（馬単は 順番どおり・馬連は どちらでも・1着 ちがいは なし）')
check(o['wide'] == [E(), E(r=['ワイド|3-9']), E(h=['ワイド|3-9']), E(h=['ワイド|3-9'])], f'ワイド：組の 1頭目で あと1頭・2頭目で 当たり（3着まで 決まって いなくても 1・2着なら 当たり）{o["wide"]}')
check(o['waku'] == [E(r=['枠複|2-5']), E(h=['枠複|2-5']), E(), E(r=['枠単|3-8']), E(h=['枠単|3-8']), E(r=['枠複|3-3']), E(), E(h=['枠複|3-3'])],
      f'枠：その 枠の 馬で あと1頭・当たり（14頭：2番＝2枠・7番＝5枠・8頭：馬番＝枠番・ゾロ目 3-3 は 3枠の 3番と 4番・1枠は 1頭 だけ なので ゾロ目 1-1 は なし）{o["waku"]}')
check(o['tan'] == [E(), E(h=['単勝|6']), E(), E(h=['複勝|6']), E(h=['複勝|6'])], '単勝・複勝：あと1頭は なし（青・緑は 出ない）・入れた とき 当たり（複勝は 7頭以下は 2着まで）')
check(o['trio'] == [E(r=['3連複|3-6-9']), E(), E(h=['3連複|3-6-9'])], '3連複：2頭目で あと1頭・ちがう 馬が 入ったら なし・3頭目で 当たり')
check(o['misc'] == [E(h=['馬単|6-3']), E(), E(), E(r=['3連単|6-3-9'])], '同着（1着に 6・3）・取消の 馬（返還）・中止・2着が まだ（1着と 3着だけ）＝あと1頭')
ev = o['ev']
check(ev[0] == {'type': 'hit', 'hits': {'馬単': [[6, 3]]}} and ev[1] == {'type': 'hit', 'hits': {'3連単': [[6, 3, 9]]}} and ev[2] is None and ev[3] == {'type': 'reach', 'keys': ['馬単|6-3']},
      f'前 → いま：当たりが 先（馬単の 当たりと 3連単の あと1頭が 同じ とき）・一度 ひいた 組は もう ひかない {ev}')
cnt = o['cnt']
okp = all(abs(cnt[k]['p'] - p) < 0.006 for k, p in (('reach', 0), ('hit', 1 / 8), ('big', 1 / 8), ('sd', 1 / 4), ('sgd', 1 / 3), ('gk', 1 / 2)))
okby = set(cnt['reach']['by']) == set() and set(cnt['hit']['by']) == {'red', 'pink', 'rose'} and set(cnt['sd']['by']) == {'phantom', 'clock'} and set(cnt['sgd']['by']) == {'god', 'five'} and set(cnt['gk']['by']) == {'duo'}
even = all(abs(v / sum(cnt[k]['by'].values()) - 1 / len(cnt[k]['by'])) < 0.02 for k in ('reach', 'hit', 'sd', 'sgd') for v in cnt[k]['by'].values())
check(okp and okby and even, 'くじ（20万回）：' + '・'.join(f'{k} {cnt[k]["p"]:.4f}' for k in cnt) + '（どの 絵も 同じ 割合）')
check(o['edge'] == ['red', None] and o['reach0'] is None, f'くじの 境め：0.1249 は 出る・0.1251 は 出ない（1/8）・あと1頭は いつも 出ない（第4.304版：青・緑 なし）{o["edge"]}・{o["reach0"]}')
check(o['ms'] < 60, f'3連単・3連複 336点ずつ でも 1回 {o["ms"]:.1f}ミリ秒')
check(all(x[0] and x[1] == 0 for x in o['nr']) and any(x[2] > 0 for x in o['nr']) and o['msN'] * 3 < o['msR'],
      f'第4.306版：あと1頭を 調べない（reach：false）→ 当たりは 同じ・あと1頭は 空・打つ たびの 計算 {o["msR"]:.1f} → {o["msN"]:.1f}ミリ秒（{o["nr"]}）')
check("function ciState(box, b) { const C = Cutin(), R = Reserve(); if (!C || !R || !b || !b.rsv) return null; const v = readRsvf(box, b), rz = C.LOT && C.LOT.reach; return C.status(R, b.rsv.bets || {}, v.result, +b.n || 0, rsvWN(b), { reach: !!(rz && rz.p > 0 && rz.ids && rz.ids.length) }); }" in src,
      '第4.306版：結果の 欄は あと1頭の カットインが ない ときは あと1頭を 調べない（src.html の ciState）')

print('■ ③ 画面（App Store版）')
FIN_ALL = """() => { const c = document.querySelector('#recCard'); let n = 0;
  for (let k = 0; k < 40; k++) { const t = c.querySelector('.rline.todo:not(.zero)'); if (!t) break;
    if (!t.classList.contains('open')) t.querySelector('[data-k=rlopen]').click();
    const b = c.querySelector('.rline.open [data-k=rldone]'); if (!b || b.disabled) break; b.click(); n++; }
  return n; }"""
form = {"venue": "", "date": "2026-12-16", "r": "8", "dist": "1400", "surface": "ダ", "baba": "良", "n": "14", "s1": "41.3", "s1combo": "1-2-3", "s5": "58.2", "s10": "84.0",
        "rows": [{"no": no, "tan": str(round(1.6 + no * 1.9, 1)), "fuku": ''} for no in range(1, 15)]}
SEED = "if (!sessionStorage.getItem('seeded')) { localStorage.setItem('tengel.form', %s); localStorage.setItem('tengel.tab', '\"judge\"'); sessionStorage.setItem('seeded', '1'); }"
HORSES = [{'no': no, 'tan': round(1.6 + no * 1.9, 1), 'fuku': None} for no in range(1, 15)]      # 馬番＝人気（1番が 1番人気）
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
ENV = dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, HIST='hist_280.json', DROP='')
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(ENV, TARGET='app'))
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'WEB')], check=True, stdout=subprocess.DEVNULL, env=dict(ENV, TARGET='web'))
pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read(); web = open(os.path.join(SRV, 'WEB', 'index.html'), encoding='utf8').read()
check('root.TengelCutin = factory();' in html and 'root.TengelCutin = factory();' not in web, 'cutin.js は App Store版に 入る・Web版には 入らない（Web版には 結果の 欄が ない）')
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
for f in have: shutil.copy(os.path.join(cutin_art.ROOT, f), os.path.join(SRV, 'APP', f))      # 絵（build_ios.py と 同じ 名前）
# 第4.307版：テスト版（TENGEL_TEST=1）も 作る（設定の いちばん 上の「テスト版の道具」に カットインの ボタン）
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'TEST')], check=True, stdout=subprocess.DEVNULL, env=dict(ENV, TARGET='app', TENGEL_TEST='1'))
_tp = os.path.join(SRV, 'TEST', 'index.html'); _th = open(_tp, encoding='utf8').read(); open(_tp, 'w', encoding='utf8').write(_th.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
for f in have: shutil.copy(os.path.join(cutin_art.ROOT, f), os.path.join(SRV, 'TEST', f))
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = open(os.path.join(W, 'test_tc.py'), encoding='utf8').read().split('FAKE = """')[1].split('"""')[0]


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        if pg.locator('#gateGo').count():
            if not g.evaluate("e => e.classList.contains('fade')"):
                try: pg.locator('#gateGo').click(timeout=3000)
                except Exception: pass
        else:
            try: g.click(timeout=500)
            except Exception: pass
        pg.wait_for_timeout(150)


try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True)
        ctx.add_init_script(FAKE); ctx.add_init_script(SEED % json.dumps(json.dumps(form, ensure_ascii=False)))
        ctx.add_init_script("try { if (!localStorage.getItem('tengel.first')) localStorage.setItem('tengel.first', JSON.stringify({ oshi: '2026-11-30T00:00:00.000Z', fig: '2026-11-30T00:00:00.000Z' })); } catch (e) {}")
        pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(600)
        pg.wait_for_function("() => document.querySelector('#recCard [data-rsv=reserve]') && window.TengelCutin && window.TengelFx", timeout=30000)
        # 予約した レースの 形（画面で 1つ 予約 → それを まねて 買い目だけ かえた 予約を 入れる）
        card = pg.locator('#recCard')
        if card.locator('.rline').count() == 0 and card.locator('[data-k=radd]').count():
            card.locator('[data-k=radd] button[data-v="馬単"]').click(); pg.wait_for_timeout(150)
        pg.evaluate(FIN_ALL); card.locator('[data-rsv=reserve]').click(); pg.wait_for_timeout(900); pg.evaluate("() => { if (window.TengelRsv) TengelRsv.drop(); }")
        base = pg.evaluate("(() => { const b = [...TengelLocal.mem.bets.values()].find(x => x.kind !== 'win5' && x.rsv && x.rsv.state === 'reserved'); return b ? JSON.parse(JSON.stringify(b)) : null; })()")
        check(bool(base), '判定タブで 予約（形の 見本）')
        NOW = '2026-12-16T05:00:00.000Z'

        base['date'] = pg.evaluate("(() => { const d = new Date(), z = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); })()")      # 第4.330版：記録タブは「今月」から 開く（月が かわっても 動く ように、今日の 日付に）

        def put(rid, bets, r=9, state='reserved', result=None, judged=None, start=''):
            d = json.loads(json.dumps(base)); types = list(bets.keys())
            d.update({'id': rid, 'r': r, 'n': 14, 'horses': HORSES, 'types': types, 'amt': {t: {'stake': 100 * len(bets[t]), 'payout': None} for t in types}, 'createdAt': NOW, 'updatedAt': NOW})
            d['rsv'] = dict(d['rsv'], state=state, key=rid, bets=bets, types=types, points=sum(len(v) for v in bets.values()), wn=14, start=start, result=result, judged=judged, fx=None)
            pg.evaluate("(d) => TengelLocal.putBets([d])", d); pg.wait_for_timeout(500)

        def box(rid):
            pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(250)
            pg.click('.tabbar button[data-tab=rec]'); pg.wait_for_timeout(450)
            row = pg.locator(f'#recList .lrow[data-id="{rid}"]')
            if not row.locator('.ledit').count(): row.locator('.lmain').click(); pg.wait_for_timeout(450)
            return row.locator('.rsvf')

        def typ(bx, k, txt, wait=120):
            f = bx.locator(f'[data-k={k}]'); f.click(); pg.wait_for_timeout(80); pg.keyboard.type(txt, delay=40); pg.wait_for_timeout(wait)

        LAST = "() => TengelCutin.last"
        CIN = "() => { const c = document.querySelector('.cin'); const i = c && c.querySelector('img'); return c ? (i ? i.getAttribute('src') : '?') : null; }"
        RESET = "() => { TengelCutin.stop(); TengelCutin.last = null; }"
        pg.evaluate("() => { TengelCutin._rand = () => 0; }")      # いつも 出る・はじめの 絵

        print('■ まさちゃんの 例：3連単 6-3-9（馬番＝人気・9番は 大穴 ＝ デカ的中の 形 → 赤・ピンク・赤薔薇）')
        put('ci-ex', {'3連単': [[6, 3, 9]]}); bx = box('ci-ex'); pg.evaluate(RESET)
        check(bx.count() == 1 and bx.get_attribute('data-mode') == 'result', '記録タブ：予約した レースの 結果の 欄（結果を 入れる 形）')
        typ(bx, 'p1', '6'); l1 = pg.evaluate(LAST)
        typ(bx, 'p2', '3', 220); l2 = pg.evaluate(LAST); c2 = pg.evaluate(CIN)
        check(l1 is None and l2 is None and c2 is None, f'1着 6 → なし・2着 3 → なし（第4.306版：あと1頭の カットインは ない ので 打つ ときに 調べない）（{l1} → {l2}・{c2}）')
        pg.evaluate(RESET); typ(bx, 'p3', '9', 220); l3 = pg.evaluate(LAST); c3 = pg.evaluate(CIN); shot(pg, 'v296_2_red')
        check(l3 == {'type': 'hit', 'kind': 'hit', 'id': 'red', 'on': True} and c3 == 'cin_red.webp', f'3着 9 を 入れた 瞬間 → 当たりの くじ（デカ的中 → 赤）（{l3}・{c3}）')
        pg.wait_for_timeout(400); mid = pg.evaluate("() => { const c = document.querySelector('.cin'), r = c.getBoundingClientRect(), i = c.querySelector('img'); return { w: r.width, h: r.height, x: r.left, y: r.top, nat: i.naturalWidth, z: +getComputedStyle(c).zIndex, act: document.activeElement && document.activeElement.dataset.k }; }")
        check(mid['w'] == 390 and mid['h'] == 844 and mid['x'] == 0 and mid['y'] == 0 and mid['nat'] == 1280 and mid['z'] > 1e9 and mid['act'] == 'p3',
              f'カットイン：画面 いっぱい・いちばん 上・絵（1280）・打って いた 欄は そのまま（{mid}）')
        pg.wait_for_timeout(1700); gone = pg.evaluate(CIN)
        check(gone is None and not pg.evaluate("TengelCutin.busy()"), 'ぜんぶで 約1.5秒で 消える（第4.298版）')
        hint = bx.locator('[data-k=hint]').inner_text()
        check('3連単が的中だよ' in hint and bx.locator('[data-act=rsave]').is_visible(), f'まだ「結果を決める」を 押す 前（{hint[:30]}）')
        pg.evaluate(RESET); bx.locator('[data-k=p3]').fill(''); pg.wait_for_timeout(120); typ(bx, 'p3', '9', 220)
        check(pg.evaluate(LAST) is None and pg.evaluate(CIN) is None, '消して 打ち直しても 同じ 組では もう くじを ひかない')

        print('■ 2頭の 券種・単勝')
        put('ci-uma', {'馬単': [[2, 5]], '単勝': [[2]]}); bx = box('ci-uma'); pg.evaluate(RESET)
        pg.evaluate("() => { const q = [0, 0.99]; let i = 0; TengelCutin._rand = () => q[(i++) % 2]; }")      # 出る・さいごの 絵
        typ(bx, 'p1', '2', 220); u1 = pg.evaluate(LAST); uc1 = pg.evaluate(CIN)
        check(u1 == {'type': 'hit', 'kind': 'hit', 'id': 'rose', 'on': True} and uc1 == 'cin_rose.webp', f'1着 2：単勝の 当たり（馬単の あと1頭より 先）→ 赤薔薇（くじの さいご）（{u1}）')
        pg.evaluate(RESET); pg.evaluate("() => { TengelCutin._rand = () => 0; }")
        typ(bx, 'p2', '5', 220); u2 = pg.evaluate(LAST)
        check(u2 == {'type': 'hit', 'kind': 'hit', 'id': 'red', 'on': True}, f'2着 5：馬単の 当たり（2頭目）→ 赤（{u2}）')
        put('ci-uma2', {'馬単': [[4, 7]]}); bx = box('ci-uma2'); pg.evaluate(RESET)
        typ(bx, 'p1', '4', 220); v1 = pg.evaluate(LAST)
        check(v1 is None, f'馬単 4→7：1頭目（1着 4）→ なし（第4.306版：あと1頭は 調べない）（{v1}）')
        put('ci-tan', {'単勝': [[3]]}); bx = box('ci-tan'); pg.evaluate(RESET)
        typ(bx, 'p1', '5', 150); t0 = pg.evaluate(LAST)
        bx.locator('[data-k=p1]').fill(''); pg.wait_for_timeout(100); typ(bx, 'p1', '3', 220); t1 = pg.evaluate(LAST)
        check(t0 is None and t1 == {'type': 'hit', 'kind': 'hit', 'id': 'red', 'on': True}, f'単勝：青・緑は ない・入れた とき 当たりの くじ（{t0} → {t1}）')

        print('■ 当たりの 大きさ')
        put('ci-sd', {'3連複': [[1, 2, 12]]}); bx = box('ci-sd'); pg.evaluate(RESET)
        typ(bx, 'p1', '2'); typ(bx, 'p2', '1', 900); pg.evaluate(RESET)
        typ(bx, 'p3', '12', 220); s1 = pg.evaluate(LAST); sc = pg.evaluate(CIN); shot(pg, 'v296_3_phantom')
        check(s1 == {'type': 'hit', 'kind': 'sd', 'id': 'phantom', 'on': True} and sc == 'cin_phantom.webp', f'3連複 1-2-12（12番人気＝超大穴）→ 極ど的中 → 幻の馬・歯車時計（{s1}）')
        put('ci-sgd', {'3連単': [[2, 8, 11]]}); bx = box('ci-sgd'); pg.evaluate(RESET)
        typ(bx, 'p1', '2'); typ(bx, 'p2', '8', 220); pg.evaluate(RESET); typ(bx, 'p3', '11', 220); g1 = pg.evaluate(LAST)
        check(g1 == {'type': 'hit', 'kind': 'sgd', 'id': 'god', 'on': True} and pg.evaluate(CIN) == 'cin_god.webp', f'3連単 2-8-11（11番人気と 8番人気）→ 超神様的中 → 神様馬・5体の雷馬（{g1}）')
        # 神様極的中：G かつ M の レースが 前に 1つ（この レースで 2つ）
        put('ci-past', {'3連単': [[2, 8, 11]], '馬単': [[2, 8]]}, r=3, state='done', result={'p': [[2], [8], [11]], 'cancel': [], 'abandoned': False, 'pay': {}}, judged={'state': '的中', 'marks': []}, start='10:00')
        put('ci-gk', {'3連単': [[2, 8, 11]], '馬単': [[2, 8]]}, r=10, start='16:00'); bx = box('ci-gk'); pg.evaluate(RESET)
        typ(bx, 'p1', '2', 200); k1 = pg.evaluate(LAST); pg.evaluate(RESET)
        typ(bx, 'p2', '8', 220); k2 = pg.evaluate(LAST); pg.evaluate(RESET)
        typ(bx, 'p3', '11', 260); k3 = pg.evaluate(LAST); kc = pg.evaluate(CIN); shot(pg, 'v296_4_duo')
        check(k1 is None and k2 == {'type': 'hit', 'kind': 'hit', 'id': 'red', 'on': True} and k3 == {'type': 'hit', 'kind': 'gk', 'id': 'duo', 'on': True} and kc == 'cin_duo.webp',
              f'馬単 2→8 と 3連単 2-8-11：1着 → 青・緑／2着 → 馬単の 当たり（デカ）→ 赤／3着 → 3連単（G・M・前の レースと 2つ）→ 神様極的中 → 幻の馬と神様馬（{k2["kind"] if k2 else None} → {k3}）')

        print('■ 2けたの 馬番・欄を 出る')
        put('ci-two', {'単勝': [[1]]}); bx = box('ci-two'); pg.evaluate(RESET)
        typ(bx, 'p1', '1', 150); w0 = pg.evaluate(LAST); pg.wait_for_timeout(800); w1 = pg.evaluate(LAST)
        check(w0 is None and w1 and w1['type'] == 'hit', f'14頭で「1」→ 10〜14 かも しれない ので 0.7秒 待つ → 当たり（{w0} → {w1 and w1["type"]}）')
        put('ci-two2', {'単勝': [[1]]}); bx = box('ci-two2'); pg.evaluate(RESET)
        typ(bx, 'p1', '12', 900); w2 = pg.evaluate(LAST)
        check(w2 is None, f'「12」と 打つ → 途中の「1」では くじを ひかない（{w2}）')
        put('ci-two3', {'単勝': [[1]]}); bx = box('ci-two3'); pg.evaluate(RESET)
        typ(bx, 'p1', '1', 60); pg.evaluate("() => document.activeElement.blur()"); pg.wait_for_timeout(120); w3 = pg.evaluate(LAST)
        check(w3 and w3['type'] == 'hit', f'「1」で 欄を 出る → すぐ くじ（{w3 and w3["type"]}）')

        print('■ 出ない とき')
        put('ci-miss', {'3連単': [[6, 3, 9]]}); bx = box('ci-miss'); pg.evaluate(RESET); pg.evaluate("() => { TengelCutin._rand = () => 0.99; }")
        typ(bx, 'p1', '6'); typ(bx, 'p2', '3', 200); m1 = pg.evaluate(LAST); typ(bx, 'p3', '9', 200); m2 = pg.evaluate(LAST)
        check(m1 is None and m2 == {'type': 'hit', 'kind': 'hit', 'id': None, 'on': True} and pg.evaluate(CIN) is None, f'くじが はずれ → 出ない（{m2}）')
        pg.evaluate("() => { TengelCutin._rand = () => 0; TengelFx.set({ effects: false }); }")
        put('ci-off', {'単勝': [[4]]}); bx = box('ci-off'); pg.evaluate(RESET); typ(bx, 'p1', '4', 220); f1 = pg.evaluate(LAST)
        check(f1 == {'type': 'hit', 'kind': 'hit', 'id': None, 'on': False} and pg.evaluate(CIN) is None, f'設定の「的中エフェクト」オフ → 出ない（{f1}）')
        pg.evaluate("() => TengelFx.set({ effects: true })")
        bx = box('ci-past'); pg.evaluate(RESET)
        check(bx.get_attribute('data-mode') == 'edit', '結果を 決めた 記録を 開く（直す 形）')
        bx.locator('[data-k=p3]').fill(''); pg.wait_for_timeout(100); typ(bx, 'p3', '11', 220)
        check(pg.evaluate(LAST) is None and pg.evaluate(CIN) is None, '記録を 直す ときは 出ない')

        print('■ 第4.298版：雷 なし・なじむ 背景・目や 光・出る・戻るを もっと 早く（まさちゃん 17:18）')
        pg.evaluate(RESET); pg.evaluate("() => { TengelCutin.play('rose'); }"); pg.wait_for_timeout(300)
        lt = pg.evaluate("""() => { const c = document.querySelector('.cin'), T = TengelCutin.T, fl = c.querySelector('.cflash'), sh = c.querySelector('.csheen');
          return { open: T.open0 + T.open, close: T.close, end: T.end, bolt: c.querySelectorAll('.cbeam').length, line: !!c.querySelector('.cline'), bg: !!c.querySelector('.cbg'), blob: c.querySelectorAll('.cblob').length,
            eye: c.querySelectorAll('.ceye').length, star: c.querySelectorAll('.cstar').length, streak: c.querySelectorAll('.cstreak').length, sheen: sh ? (sh.style.webkitMaskImage || sh.style.maskImage) : '',
            fa: fl ? fl.getAnimations().length : -1, bgTop: c.querySelector('.cbg').getBoundingClientRect().top }; }""")
        check(lt['open'] <= 120 and lt['close'] <= 110 and lt['end'] <= 1500, f'出る（帯が 開き きる {lt["open"]}ミリ秒・第4.297版は 180）・戻る（細く なる {lt["close"]}ミリ秒・第4.297版は 160）・ぜんぶで {lt["end"]}ミリ秒')
        check(lt['bolt'] == 0 and lt['line'], f'第4.297版の 光の 線の 稲妻は ない・さいしょは まっすぐな 光の 線（{lt["bolt"]}）')
        check(lt['bg'] and lt['blob'] == 0 and lt['streak'] == 0, f'背景の 帯（絵の うしろ）・第4.300版で 光の かたまり・流れる 光の 筋は なし（まわりは 帯の 炎）{lt["blob"]}・{lt["streak"]}')
        check(lt['eye'] == 0 and lt['star'] == 0 and 'cin_rose.webp' in lt['sheen'], f'第4.301版：赤薔薇は 目を 光らせない（目 {lt["eye"]}・星 {lt["star"]}）・絵の 上を すべる 光は ある（絵の 形で 切りぬく：{lt["sheen"]}）')
        check(lt['fa'] == 1, f'画面 全体が 光るのは 1回だけ（開き きった とき）{lt["fa"]}')
        shot(pg, 'v296_5_rose'); pg.evaluate("() => TengelCutin.stop()")
        ey = pg.evaluate("() => Object.keys(TengelCutin.ART).map(k => [k, (TengelCutin.ART[k].e || []).length, TengelCutin.ART[k].d])")
        check(all(d.startswith('#') for _, n, d in ey) and [k for k, n, _ in ey if n] == ['phantom'], f'第4.301版：光る 目は 幻の馬 だけ・10この 絵 ぜんぶに 背景の 色：{[(k, n) for k, n, _ in ey]}')

        print('■ 第4.299版〜第4.301版：画面の ふち 4辺に 炎・帯の 炎（雷は 第4.301版で なし）')
        pg.evaluate(RESET); pg.evaluate("() => { TengelCutin.play('clock'); }"); pg.wait_for_function("() => document.querySelector('.cin .cbfire')", timeout=3000)
        bt = pg.evaluate("""() => { const c = document.querySelector('.cin'), kids = [...c.children].map(e => e.className);
          return { bolt: c.querySelectorAll('.cbolt,.cbeam').length, kids, fire: !!c.querySelector('.cfire'), fw: (c.querySelector('.cfire') || {}).width || 0,
            slit: [...c.querySelector('.cslit').children].map(e => e.className).filter((x, i, a) => a.indexOf(x) === i), T: TengelCutin.T }; }""")
        check(bt['bolt'] == 0, f'第4.301版：雷は ない（{bt["bolt"]}）')
        check(bt['T']['open0'] + bt['T']['open'] <= 70 and bt['T']['beam'] <= 30, f'第4.301版：出る 速さ（帯が 開き きる まで {bt["T"]["open0"] + bt["T"]["open"]}ミリ秒・第4.300版は 115・光の 線 {bt["T"]["beam"]}ミリ秒）')
        check(bt['fire'] and bt['kids'].index('cfire') < bt['kids'].index('crot') and bt['fw'] > 0, f'炎：WebGL の 絵が 帯の うしろ（{bt["kids"][:3]}）')
        check(bt['slit'][:3] == ['cbg', 'cbfire', 'cart'], f'第4.303版：背景の 帯 → 帯の 炎 → 絵（絵の 形は 元の まま・ぼかし なし・炎は 絵の 下）{bt["slit"]}')
        ft = pg.evaluate("""() => { const c = document.querySelector('.cin'), b = c.querySelector('.cart'), h = b.firstElementChild, i = h && h.firstElementChild, bg = c.querySelector('.cbg');
          return { feat: !!c.querySelector('.cfeat'), halo: !!h && h.className === 'chalo', blur: h ? (h.style.filter || h.style.webkitFilter || '') : '', mask: i ? (i.style.webkitMaskImage || i.style.maskImage || '') : '',
            img: b.querySelector(':scope > img') ? b.querySelector(':scope > img').style.webkitMaskImage || '' : 'none', bgH: parseFloat(bg.style.height), TB: TengelCutin.ART.clock.t * Math.min(innerWidth * 1.16, innerHeight * 1.43) * 922 / 1706 }; }""")
        check(not ft['feat'] and ft['img'] == '' and ft['halo'] and ft['blur'].startswith('blur(') and 'cin_clock.webp' in ft['mask'],
              f'第4.303版：絵は 元の まま（ぼかしの 入れもの なし・絵に mask なし）・うしろに 絵の 形の 光（{ft["blur"]}・{ft["mask"]}）')
        check(ft['bgH'] < ft['TB'] * 0.9, f'第4.303版：背景の 帯は 絵の 内がわ だけ（太さ {ft["bgH"]:.0f} ＜ 帯 {ft["TB"]:.0f} の 0.9倍）→ 絵と 炎の 間に 暗い 線が 出ない')
        bz = pg.evaluate("""() => { const c = document.querySelector('.cin'), b = c.querySelector('.cart'), z = b.querySelector(':scope > .cbz'), D = TengelCutin.T.end;
          if (!z) return null;
          const lay = [...z.children], jit = z.getAnimations()[0].effect.getKeyframes(), g = z.querySelector('.cbzg'), pk = g.getAnimations()[0].effect.getKeyframes();
          const ups = []; for (let i = 1; i < pk.length - 1; i++) if (+pk[i].opacity > +pk[i - 1].opacity && +pk[i].opacity >= 0.99) ups.push(pk[i].offset * D);
          const kids = [...b.children].map(e => e.className || e.tagName.toLowerCase());
          const ii = lay.map(x => x.querySelector('i'));
          return { n: lay.length, imgs: z.querySelectorAll('img').length, cls: lay.map(x => x.className), mask: ii.map(i => i ? (i.style.webkitMaskImage || i.style.maskImage) : ''), bgs: ii.map(i => i ? getComputedStyle(i).backgroundColor : ''),
            filt: lay.map(x => x.style.filter), blend: lay.map(x => getComputedStyle(x).mixBlendMode), jit: jit.length, ups, kids,
            boxW: parseFloat(b.style.width), IW: Math.min(innerWidth * 1.16, innerHeight * 1.43) }; }""")
        _rgb = lambda c_: [int(v_) for v_ in _re.findall(r'\d+', c_)[:3]]
        _bc2 = [_rgb(c_) for c_ in (bz['bgs'] if bz else [])]
        check(bz and bz['n'] == 3 and bz['imgs'] == 0 and bz['cls'] == ['cbzg', 'cbzt', 'cbzs'] and all('cin_clock_bolt.webp' in m_ for m_ in bz['mask'])
              and bz['filt'][0].startswith('blur(') and bz['filt'][1].startswith('blur(') and bz['filt'][2] == '' and bz['blend'][1] == 'screen'
              and _bc2[0] == [46, 255, 254] and all(min(c_) < 235 for c_ in _bc2) and _bc2[2][0] > _bc2[0][0]
              and [k_ for k_ in bz['kids'] if k_ != 'cegt'].index('cbz') == bz['kids'].index('img') + 2 and bz['kids'][bz['kids'].index('img') + 1] == 'cflh',
              f'第4.304版：絵の 中の 雷（cin_clock_bolt.webp）を 絵の すぐ 上に 重ねる／第4.313版：雷の 光は 炎の 色（白く しない：雷の 絵は 形 だけ）＝ 広い 光〈ぼかす〉{_bc2[:1]}・せまい 光〈screen〉・しん〈炎の うすい 色〉{_bc2[2:]}（{bz and bz["kids"]}）')
        ups = bz['ups'] if bz else []
        worst_up = max([sum(1 for x in ups if a_ <= x < a_ + 1000) for a_ in ups] or [0])
        check(bz and bz['jit'] > 30 and worst_up <= 3, f'第4.304版：ビリビリ（ずれる 回数 {bz and bz["jit"]}）・光が 強く なるのは 1秒に {worst_up}回 まで（説明書の「1秒に3回まで」）')
        check(bz and abs(bz['boxW'] - bz['IW']) < 0.5 and bz['IW'] > 390 * 1.15, f'第4.304版：絵を 一回り 大きく（はば {bz and round(bz["boxW"])}px・画面の 1.16倍）')
        def edge_rgb(name, t):
            pg.evaluate("(t) => TengelCutin.freeze(t)", t); pg.wait_for_timeout(120)
            from PIL import Image
            import io
            im = Image.open(io.BytesIO(pg.screenshot())).convert('RGB')
            sc = im.width / 390
            def mean(x0, y0, x1, y1):
                px = list(im.crop((int(x0 * sc), int(y0 * sc), int(x1 * sc), int(y1 * sc))).getdata()); n = len(px)
                return tuple(round(sum(p_[i] for p_ in px) / n) for i in range(3))
            return mean(2, 300, 16, 560), mean(150, 20, 240, 32)
        e1, top1 = edge_rgb('clock', 500)
        bnd = pg.evaluate("""() => { const a = TengelCutin.ART.clock, vv = window.visualViewport, vw = vv.width, vh = vv.height, IW = Math.min(vw * 1.16, vh * 1.43), TB = a.t * IW * 922 / 1706, r = a.a * Math.PI / 180;
          const d = TB * 0.47 + TB * 0.95 * 0.35; return [vw / 2 + Math.sin(r) * d, vh / 2 - Math.cos(r) * d, TB]; }""")
        from PIL import Image
        import io
        imb = Image.open(io.BytesIO(pg.screenshot())).convert('RGB'); sc = imb.width / 390
        pxs = list(imb.crop((int((bnd[0] - 12) * sc), int((bnd[1] - 6) * sc), int((bnd[0] + 12) * sc), int((bnd[1] + 6) * sc))).getdata())
        bm = tuple(round(sum(p_[i] for p_ in pxs) / len(pxs)) for i in range(3))
        check(bm[2] > bm[0] + 30 and bm[1] > bm[0] + 30 and sum(bm) > 300, f'第4.300版：帯の 上の ふちの 外が 青緑の 炎（歯車時計・{[round(x) for x in bnd[:2]]} の 色 {bm}）')
        check(e1[2] > e1[0] + 40 and e1[1] > e1[0] + 40 and sum(e1) > 300, f'歯車時計：画面の ふちが 青緑の 炎（左の ふち {e1}・上の ふち {top1}）')
        shot(pg, 'v299_clock_500'); pg.evaluate("() => TengelCutin.stop()"); pg.wait_for_timeout(100)
        pg.evaluate("() => { TengelCutin.play('red'); }"); pg.wait_for_function("() => document.querySelector('.cin .cfire')", timeout=3000)
        e2, top2 = edge_rgb('red', 500)
        check(e2[0] > e2[2] + 40 and sum(e2) > 300, f'赤：画面の ふちが 赤い 炎（左の ふち {e2}・上の ふち {top2}）')
        # 第4.308版（まさちゃん 09:11「神様馬のカットインの炎の色、赤黄にできる？」）：神様馬の 炎は 赤と 黄（前は 金と 黄）
        pg.evaluate("() => TengelCutin.stop()"); pg.wait_for_timeout(100)
        pg.evaluate("() => { TengelCutin.play('god'); }"); pg.wait_for_function("() => document.querySelector('.cin .cfire')", timeout=3000)
        e4, top4 = edge_rgb('god', 500)
        ga = pg.evaluate("() => { const a = TengelCutin.ART.god; return [a.fc, a.f, a.c1]; }")
        check(ga == ['#ff2f1a', ['#ffd21e', '#fff3b0'], '#ffbf2e'] and e4[0] - e4[1] > 40 and e4[0] - e4[2] > 80 and sum(e4) > 250 and 'var FC = art.fc || art.c1;' in cj and 'cols: (art.rb || [FC]).map(rgb01)' in cj,
              f'第4.308版：神様馬の 炎は 赤と 黄（炎の もと 赤 {ga[0]} → 黄 {ga[1]}・帯や 光の 金 {ga[2]} は そのまま／左の ふち {e4}・上の ふち {top4}）')
        # 第4.309版（まさちゃん 09:18「顔の前の光だけめちゃくちゃ輝かせられる？」）：神様馬の 顔の 前の 光（gl）
        gl = pg.evaluate("""() => { const b = document.querySelector('.cin .cart'), gA = [...b.querySelectorAll('img.cglw')], blm = b.querySelector('.cgblm'), ray = b.querySelector('.cgray'), tw = b.querySelector('.cgtw');
          if (!gA.length || !ray || !tw || !blm) return { n: gA.length, ray: !!ray, tw: !!tw, blm: !!blm };
          TengelCutin.freeze(600); const r = tw.getBoundingClientRect();
          const props = new Set(); gA.concat([blm, ray, tw]).forEach(e => e.getAnimations().forEach(a => a.effect.getKeyframes().forEach(k => Object.keys(k).forEach(x => { if (!['offset', 'computedOffset', 'easing', 'composite'].includes(x)) props.add(x); }))));
          const an = gA[0].getAnimations()[0], k = an.effect.getKeyframes(), D = an.effect.getTiming().duration, ups = [];
          for (let i = 1; i < k.length - 1; i++) if (k[i].opacity > k[i - 1].opacity && k[i].opacity >= k[i + 1].opacity) ups.push(k[i].offset * D);
          return { n: gA.length, ray: true, tw: true, blm: !!blm && !getComputedStyle(blm).filter.includes('blur') && /radial-gradient/.test(blm.style.background || blm.style.backgroundImage), x: r.left + r.width / 2, y: r.top + r.height / 2, props: [...props].sort(), ups, f: gA.map(e => e.style.filter), mask: gA.every(e => /radial-gradient/.test(e.style.webkitMaskImage || e.style.maskImage)), gl: TengelCutin.ART.god.gl }; }""")
        from PIL import Image
        import io
        def lum_at(x, y, h):
            im = Image.open(io.BytesIO(pg.screenshot())).convert('L'); sc = im.width / 390
            px = list(im.crop((int((x - h) * sc), int((y - h) * sc), int((x + h) * sc), int((y + h) * sc))).getdata()); return sum(px) / len(px)
        if gl.get('x') is not None:
            pg.wait_for_timeout(120); l_on = lum_at(gl['x'] + 4, gl['y'], 14)
            pg.evaluate("() => document.querySelectorAll('.cin img.cglw, .cin .cgblm, .cin .cgray, .cin .cgtw').forEach(e => { e.style.visibility = 'hidden'; })"); pg.wait_for_timeout(120)
            l_off = lum_at(gl['x'] + 4, gl['y'], 14)
            pg.evaluate("() => document.querySelectorAll('.cin img.cglw, .cin .cgblm, .cin .cgray, .cin .cgtw').forEach(e => { e.style.visibility = ''; })")
        else: l_on = l_off = 0
        ups_ = gl.get('ups') or []
        worst_g = max([sum(1 for x in ups_ if a_ <= x < a_ + 1000) for a_ in ups_] or [0])
        check(gl.get('n') == 1 and gl.get('blm') and gl.get('ray') and gl.get('tw') and gl.get('mask') and set(gl.get('props') or []) <= {'opacity', 'transform'} and worst_g <= 3 and len(ups_) >= 2
              and l_on > l_off + 15 and gl.get('gl') == [0.2508, 0.6387, 0.0852],
              f'第4.309版：神様馬の 顔の 前の 光が 強く 光る（明るい 絵〈{gl.get("f")}〉・あふれる 光〈グラデーション・ぼかし なし〉・光の すじ・キラッ／その あたりの 明るさ {l_off:.0f} → {l_on:.0f}・強く なるのは 1秒に {worst_g}回 まで・動くのは {gl.get("props")}）')
        pg.evaluate("() => TengelCutin.stop()"); pg.wait_for_timeout(100)
        pg.evaluate("() => { TengelCutin.play('god', { calm: true }); }"); pg.wait_for_function("() => document.querySelector('.cin .cart')", timeout=3000)
        gc_ = pg.evaluate("() => document.querySelectorAll('.cin img.cglw, .cin .cgblm, .cin .cgray, .cin .cgtw').length")
        ec_ = pg.evaluate("() => { const b = document.querySelector('.cin .cart'), e = b && b.querySelector('img.cegl'), t = b && b.querySelector('img.cegt'); return { edge: !!e, run: !!b.querySelector('.cegs'), mask: e ? e.getAttribute('src') : '', tint: !!t, tmask: t ? (t.style.webkitMaskImage || t.style.maskImage) : '' }; }")
        pg.evaluate("() => TengelCutin.stop()"); pg.wait_for_timeout(100)
        pg.evaluate("() => { TengelCutin.play('red'); }"); pg.wait_for_function("() => document.querySelector('.cin .cart')", timeout=3000)
        gr_ = pg.evaluate("() => document.querySelectorAll('.cin img.cglw, .cin .cgblm, .cin .cgray, .cin .cgtw').length")
        check(gc_ == 0 and gr_ == 0, f'第4.309版：顔の 前の 光は 神様馬 だけ・控えめ では 出さない（控えめ {gc_}・赤 {gr_}）')
        er_ = pg.evaluate("""() => { const b = document.querySelector('.cin .cart'), kids = [...b.children].map(e => e.className || e.tagName.toLowerCase()), e = b.querySelector('img.cegl'), r = b.querySelector('.cegs');
          const props = new Set(); [e, r, r && r.firstElementChild].filter(Boolean).forEach(x => x.getAnimations().forEach(a => a.effect.getKeyframes().forEach(k => Object.keys(k).forEach(y => { if (!['offset', 'computedOffset', 'easing', 'composite'].includes(y)) props.add(y); }))));
          const an = e && e.getAnimations()[0], k = an ? an.effect.getKeyframes() : [], D = an ? an.effect.getTiming().duration : 0, ups = [];
          for (let i = 1; i < k.length - 1; i++) if (k[i].opacity > k[i - 1].opacity && k[i].opacity >= k[i + 1].opacity) ups.push(k[i].offset * D);
          const runs = r && r.firstElementChild ? r.firstElementChild.getAnimations().length : 0;
          const t = b.querySelector('img.cegt'), tk = t ? t.getAnimations().map(a => a.effect.getKeyframes().map(k => Object.keys(k).filter(y => !['offset', 'computedOffset', 'easing', 'composite'].includes(y)).join(',')).join('|')) : [];
          const bar = r && r.firstElementChild, cw = b.getBoundingClientRect().width, BW = parseFloat(b.style.width), BH2 = parseFloat(b.style.height);
          const rot = document.querySelector('.cin .crot'), rr = rot.getBoundingClientRect(), HS = parseFloat(rot.style.height), A = TengelCutin.ART.red.a * Math.PI / 180, ccx = (rr.left + rr.right) / 2, ccy = (rr.top + rr.bottom) / 2;
          const er = e.getBoundingClientRect(); let YM = 0;
          [er.left, er.right].forEach(x => [er.top, er.bottom].forEach(y => { YM = Math.max(YM, Math.abs(-(x - ccx) * Math.sin(A) + (y - ccy) * Math.cos(A))); }));
          const sh = document.querySelector('.cin .csheen'), sb = sh && sh.firstElementChild;
          return { kids, edge: !!e, run: !!r, mask: e ? e.getAttribute('src') : '', rmask: r ? (r.style.webkitMaskImage || r.style.maskImage) : '', bg: e ? e.style.background : '', props: [...props].sort(), ups, runs, blend: e ? getComputedStyle(e).mixBlendMode : '',
            tint: !!t, tsrc: t ? t.getAttribute('src') : '', tmask: t ? (t.style.webkitMaskImage || t.style.maskImage) : '', tblend: t ? getComputedStyle(t).mixBlendMode : '', tk, tmax: t ? Math.max(0, ...t.getAnimations().map(a => Math.max(...a.effect.getKeyframes().map(k => +k.opacity || 0)))) : 0,
            barw: bar ? bar.getBoundingClientRect().width / (cw || 1) : 0, barbg: bar ? bar.style.background : '',
            ep: [e.style.left, e.style.top, e.style.width, e.style.height].map(parseFloat), rp: r ? [r.style.left, r.style.top, r.style.width, r.style.height].map(parseFloat) : [], tp: t ? [t.style.left, t.style.width] .map(parseFloat) : [],
            tms: t ? (t.style.webkitMaskSize || t.style.maskSize) : '', tmp: t ? (t.style.webkitMaskPosition || t.style.maskPosition) : '', BW, BH2, HS, YM, TB4: TengelCutin.ART.red.t * BH2 * 4.1,
            shb: sh ? getComputedStyle(sh).mixBlendMode : '', shw: sb ? parseFloat(sb.style.width) / BW : 0, shbg: sb ? sb.style.background : '' }; }""")
        ups2 = er_['ups']; worst_e = max([sum(1 for x in ups2 if a_ <= x < a_ + 1000) for a_ in ups2] or [0])
        check(er_['edge'] and er_['run'] and er_['mask'] == 'cin_red_edge.webp' and 'cin_red_edge.webp' in er_['rmask'] and er_['kids'].index('cegl') > er_['kids'].index('cbz') and er_['blend'] == 'screen' and er_['runs'] == 2
              and set(er_['props']) <= {'opacity', 'transform'} and worst_e <= 3 and len(ups2) >= 2 and er_['bg'] == '',
              f'第4.310版・第4.311版：絵の ふちが 炎の 色で 光る（炎の 色の 絵 {er_["mask"]} を そのまま・雷の 上・screen）・白い 光が ふちを 2回 走る・強く なるのは 1秒に {worst_e}回 まで・動くのは {er_["props"]}')
        check(ec_['edge'] and not ec_['run'] and 'cin_god_edge.webp' in ec_['mask'] and ec_['tint'] and 'cin_god.webp' in ec_['tmask'], f'第4.310版：控えめ でも ふちは 光る（走る 光は なし）・第4.312版：ふちの 線も 炎の 色 {ec_}')
        _EP = er_['BW'] * 0.1; _near2 = lambda a_, b_: abs(a_ - b_) < 0.6; _close = lambda p_, q_: len(p_) == len(q_) and all(abs(x_ - y_) <= 0.06 for x_, y_ in zip(p_, q_))
        _pos_ok = (len(er_['ep']) == 4 and _near2(er_['ep'][0], -_EP) and _near2(er_['ep'][1], -_EP) and _near2(er_['ep'][2], er_['BW'] + 2 * _EP) and _near2(er_['ep'][3], er_['BH2'] + 2 * _EP)
                   and er_['rp'] == er_['ep'] and er_['tp'] == er_['ep'][:1] + er_['ep'][2:3]
                   and _close([float(v_) for v_ in _re.findall(r'[-\d.]+', er_['tms'])], [er_['BW'], er_['BH2']]) and _close([float(v_) for v_ in _re.findall(r'[-\d.]+', er_['tmp'])], [_EP, _EP])
                   and er_['YM'] <= er_['HS'] / 2 + 0.5 and er_['HS'] >= er_['TB4'] - 1)
        check(_pos_ok, f'第4.313版：ふちの 光（img.cegl・走る 光・ふちの 線の 色）は 絵の 四角より 上下左右に {_EP:.1f}px 大きく 置く（{er_["ep"]}）・線の 色の マスクは もとの 四角（{er_["tms"]} @ {er_["tmp"]}）・窓で 切れない（角 {er_["YM"]:.1f} ≦ 窓の 半分 {er_["HS"] / 2:.1f}）')
        # 第4.314版（点検）：何色かの 絵（幻の馬と神様馬）も 走る 光の かさは 炎の 色（前は 白 0.8）。白いのは まん中 だけ
        pg.evaluate("() => TengelCutin.stop()"); pg.wait_for_timeout(100)
        pg.evaluate("() => { TengelCutin.play('duo'); }"); pg.wait_for_function("() => document.querySelector('.cin .cegs i')", timeout=3000)
        _dbg = _re.findall(r'rgba?\(([^)]*)\)', pg.evaluate("() => document.querySelector('.cin .cegs i').style.background"))
        _dw = [c_ for c_ in _dbg if c_.replace(' ', '').startswith('255,255,255,1') or c_.replace(' ', '') == '255,255,255']
        check(len(_dbg) == 8 and len(_dw) == 2 and not any(c_.replace(' ', '').startswith('255,255,255,0.8') for c_ in _dbg),
              f'第4.314版：幻の馬と神様馬の 走る 光も 炎の 色の かさ（白は まん中の 2つ だけ：{_dbg}）')
        pg.evaluate("() => TengelCutin.stop()"); pg.wait_for_timeout(100)
        _sc = _re.findall(r'rgba?\(([^)]*)\)', er_['shbg'])
        check(er_['shb'] == 'screen' and 0.44 <= er_['shw'] <= 0.48 and len(_sc) >= 9 and any(c_.replace(' ', '').startswith('255,255,255') for c_ in _sc) and any(not c_.replace(' ', '').startswith('255,255,255') for c_ in _sc),
              f'第4.313版：絵の 上を すべる 光（縦）は 光の 感じに（screen・はば {er_["shw"]:.2f}〈前は 0.34〉・炎の 色の 光の かさ ＋ 白い しん {len(_sc)}色）')
        _bc = _re.findall(r'rgba?\(([^)]*)\)', er_['barbg'])
        check(er_['tint'] and er_['tsrc'] == 'cin_red_edge.webp' and 'cin_red.webp' in er_['tmask'] and er_['tblend'] == 'normal' and er_['kids'].index('cegt') < er_['kids'].index('cbz') and er_['tk'] == ['opacity|opacity'] and 0.85 <= er_['tmax'] <= 0.95
              and 0.4 <= er_['barw'] <= 0.48 and len(_bc) >= 8 and any(c_.replace(' ', '').startswith('255,255,255') for c_ in _bc) and any(not c_.replace(' ', '').startswith('255,255,255') for c_ in _bc),
              f'第4.312版：ふちの 線を 炎の 色で ぬる（{er_["tsrc"]}・マスク＝絵・ふつうに 重ねる・雷の 下・光るのは 1回 だけ {er_["tmax"]}）・走る 光は はば {er_["barw"]:.2f}（前は 0.30）・炎の 色の 光の かさ ＋ 白い しん（{len(_bc)}色）')
        pg.evaluate("() => TengelCutin.stop()"); pg.wait_for_timeout(100)
        pg.evaluate("() => { TengelCutin.play('red'); }"); pg.wait_for_function("() => document.querySelector('.cin .cfire')", timeout=3000)
        e3, _ = edge_rgb('red', 5)
        check(abs(e3[0] - e3[2]) < 25 and e2[0] - e2[2] > 40, f'出る 前（0.005秒）は まだ 炎なし（ふちは 画面の 色）→ 出た 瞬間から 燃え上がる（{e3} → {e2}）')
        shot(pg, 'v299_red_500'); pg.evaluate("() => TengelCutin.stop()"); pg.wait_for_timeout(100)
        gone = pg.evaluate("() => ({ cin: !!document.querySelector('.cin'), fire: !!document.querySelector('.cfire'), busy: TengelCutin.busy() })")
        fx = pg.evaluate("() => TengelCutin._fx()")
        check(fx.get('gl') is True and len(fx.get('px') or []) == 4 and fx['px'][3] > 0 and fx.get('err') == 0 and 'bolt' not in fx
              and fx.get('glb') is True and len(fx.get('pxb') or []) == 4 and fx['pxb'][3] > 0 and fx['pxb'][2] > fx['pxb'][0] and fx.get('errb') == 0,
              f'CI 用の しかけ（_fx：画面の ふちと 帯の 炎の 作り方・1こま）{fx}')
        check(gone == {'cin': False, 'fire': False, 'busy': False}, f'終わったら 炎も 消える（{gone}）')
        pg.evaluate("() => { TengelCutin.play('phantom'); }"); pg.wait_for_function("() => document.querySelector('.cin .cbfire')", timeout=3000)
        ph = pg.evaluate("() => { const c = document.querySelector('.cin'); return { eye: c.querySelectorAll('.ceye').length, star: c.querySelectorAll('.cstar').length }; }")
        check(ph == {'eye': 2, 'star': 1}, f'第4.301版：幻の馬は 目が 光る（大きい 目と 光る 所・星 1つ）{ph}')
        pg.evaluate("() => TengelCutin.stop()"); pg.wait_for_timeout(100)

        print('■ 第4.306版：なめらか（画面の 合成 だけで 動く：clip-path・filter を 毎こま かえない）・炎の 準備')
        pg.evaluate(RESET); pg.evaluate("() => { TengelCutin.play('red'); }"); pg.wait_for_function("() => document.querySelector('.cin .cslit')", timeout=3000)
        sm = pg.evaluate("""() => { const c = document.querySelector('.cin'), T = TengelCutin.T, A = [...c.querySelectorAll('*')].flatMap(e => e.getAnimations().map(a => [e, a]));
          const props = new Set(); A.forEach(([e, a]) => a.effect.getKeyframes().forEach(k => Object.keys(k).forEach(x => { if (!['offset', 'computedOffset', 'easing', 'composite'].includes(x)) props.add(x); })));
          const sa = c.querySelector('.csa'), sb = sa && sa.querySelector(':scope > .csb'), sl = sb && sb.querySelector(':scope > .cslit'), lw = c.querySelector('.clw');
          const mt = (e) => { const m = new DOMMatrix(getComputedStyle(e).transform); return [Math.round(m.e * 10) / 10, Math.round(m.f * 10) / 10]; };
          const at = t => { TengelCutin.freeze(t); return { a: mt(sa), b: mt(sb), s: mt(sl), l: lw ? mt(lw) : null }; };
          const L = c.querySelector('.crot').offsetWidth, H = c.querySelector('.crot').offsetHeight;
          const r = { props: [...props].sort(), chain: !!(sa && sb && sl), ov: sa && getComputedStyle(sa).overflow + '/' + getComputedStyle(sb).overflow, clip: getComputedStyle(sl).clipPath, L, H,
            t5: at(5), t40: at(40), t200: at(200), tx: at(T.exit + T.close), flh: !!c.querySelector('.cart > img.cflh'), flhF: (c.querySelector('.cflh') || { style: {} }).style.filter };
          return r; }""")
        print('   ', {k: sm[k] for k in ('props', 'ov', 'clip', 'L', 'H', 't5', 't40', 't200', 'tx')})
        check(sm['chain'] and sm['ov'] == 'hidden/hidden' and sm['clip'] == 'none' and 'clipPath' not in sm['props'] and 'webkitClipPath' not in sm['props'] and 'filter' not in sm['props']
              and set(sm['props']) <= {'opacity', 'transform'}, f'第4.306版：動くのは transform と opacity だけ（clip-path・filter は 毎こま かえない）・帯の 窓 csa ＞ csb ＞ cslit（{sm["props"]}）')
        L_, H_ = sm['L'], sm['H']
        ok5 = sm['t5']['a'][0] == -L_ and sm['t5']['s'][0] == L_ and sm['t5']['l'][0] > -L_
        ok200 = sm['t200']['a'] == [0, 0] and sm['t200']['b'] == [0, 0] and sm['t200']['s'] == [0, 0] and sm['t200']['l'] == [0, 0]
        okx = abs(sm['tx']['a'][1] - H_ / 2) < 1 and abs(sm['tx']['b'][1] + H_) < 1 and abs(sm['tx']['s'][1] - H_ / 2) < 1
        ok40 = -L_ < sm['t40']['a'][0] < 0 and abs(sm['t40']['a'][0] + sm['t40']['s'][0]) < 0.2
        check(ok5 and ok40 and ok200 and okx, f'第4.306版：帯の 窓（出る 前は 左に かくれる → 開く 途中は 窓と 中身が 同じ だけ 反対へ → 開き きる → 上下から 細く なって 消える）{sm["t5"]}・{sm["t40"]}・{sm["tx"]}')
        check(sm['flh'] and 'brightness(1.7)' in sm['flhF'], f'第4.306版：開いた ときの 絵の 光は 明るい 絵を 重ねて 濃さを 下げる（{sm["flhF"]}）')
        jt = pg.evaluate("""() => { const z = document.querySelector('.cin .cbz'); if (!z) return null; const k = z.getAnimations()[0].effect.getKeyframes(), D = TengelCutin.T.end;
          const offs = k.map(x => x.offset); let dup = 0; for (let i = 1; i < offs.length; i++) if (offs[i] === offs[i - 1]) dup++;
          let gap = 0; for (let i = 2; i < offs.length - 1; i++) gap = Math.max(gap, (offs[i] - offs[i - 1]) * D);
          const amp = Math.max(...k.map(x => { const m = /translate\(([-0-9.]+)px, ?([-0-9.]+)px\)/.exec(x.transform); return m ? Math.max(Math.abs(+m[1]), Math.abs(+m[2])) : 0; }));
          return { n: k.length, dup, gap: Math.round(gap), amp }; }""")
        check(jt and jt['dup'] <= 1 and jt['gap'] <= 40 and jt['n'] > 30 and jt['amp'] <= 1.61, f'第4.306版：ビリビリは なめらか（とばない：同じ 時の 点 {jt and jt["dup"]}・点の 間 {jt and jt["gap"]}ミリ秒・{jt and jt["n"]}こ・1.6px まで）')
        pg.evaluate("() => TengelCutin.stop()"); pg.wait_for_timeout(100)
        fr0 = pg.evaluate("() => TengelCutin._fires()"); pg.evaluate("() => TengelCutin._free()"); fr1 = pg.evaluate("() => TengelCutin._fires()")
        pg.evaluate("() => TengelCutin.warm()"); pg.wait_for_timeout(1000); fr2 = pg.evaluate("() => TengelCutin._fires()")
        pg.evaluate("() => { TengelCutin.play('pink'); }"); pg.wait_for_function("() => document.querySelector('.cin .cfire') && document.querySelector('.cin .cbfire')", timeout=3000)
        fr3 = pg.evaluate("() => TengelCutin._fires()"); pg.evaluate("() => TengelCutin.stop()"); pg.wait_for_timeout(100)
        check(sorted(fr0) == ['b', 'f'] and fr1 == [] and sorted(fr2) == ['b', 'f'] and sorted(fr3) == ['b', 'f'] and "idleT = setTimeout(fireFree, 90000);" in cj and "if (q) play(q.id, q.opt); else fireIdle();" in cj,
              f'第4.306版：90秒 使わない ときは 炎の WebGL を 返す → 結果の 欄に 入れば また 作る・出せる（{fr0} → {fr1} → {fr2} → {fr3}）')
        check("setTimeout(function () { if (!missing) firePrep('f'); }, 400);" in cj and "setTimeout(function () { if (!missing) firePrep('b'); }, 750);" in cj and 'fireDraw(F, o, 500); fireDraw(F, o, -1);' in cj,
              '第4.306版：炎の 準備は 2つを 別々の 時に・小さく 1回 描いて おく（出はじめが なめらか）')

        print('■ タップで 早送り・控えめ')
        pg.evaluate(RESET); pg.evaluate("() => { TengelCutin.play('five'); }"); pg.wait_for_timeout(350)
        t_ = time.time(); pg.mouse.click(195, 420)
        pg.wait_for_function("() => !document.querySelector('.cin')", timeout=3000); dt = time.time() - t_
        check(0.12 < dt < 0.7, f'タップ → 消える ところへ 早送り（{dt:.2f}秒で 消えた）')
        pg.evaluate("() => TengelFx.set({ calm: true })"); pg.evaluate("() => { TengelCutin.play('god', { calm: TengelFx.calm() }); }"); pg.wait_for_timeout(500)
        cm = pg.evaluate("() => { const c = document.querySelector('.cin'); return c ? { line: !!c.querySelector('.cline'), sp: c.querySelectorAll('.csp').length, flare: !!c.querySelector('.cflare'), eye: c.querySelectorAll('.ceye,.cstar').length, sheen: !!c.querySelector('.csheen'), streak: c.querySelectorAll('.cstreak').length, flash: !!c.querySelector('.cflash'), bg: !!c.querySelector('.cbg'), bolt: c.querySelectorAll('.cbolt').length, fire: !!c.querySelector('.cfire,.cfire2,.cbfire,.cbfire2'), bz: !!c.querySelector('.cbz') } : null; }")
        check(cm == {'line': False, 'sp': 0, 'flare': False, 'eye': 0, 'sheen': False, 'streak': 0, 'flash': False, 'bg': True, 'bolt': 0, 'fire': False, 'bz': False}, f'控えめ：光の 線・光の 頭・目の 光・すべる 光・光の 筋・粒・画面の 光・雷・炎 なし（背景は ある・ふわっと 出す）{cm}')
        pg.evaluate("() => { TengelCutin.stop(); TengelFx.set({ calm: false }); }")
        print('■ 第4.299版：WebGL が 使えない とき')
        pg2 = ctx.new_page(); errs2 = []; pg2.on('pageerror', lambda e: errs2.append(str(e)))
        pg2.add_init_script("(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { return /webgl/.test(t) ? null : g.call(this, t, o); }; })()")
        pg2.goto(APP); pg2.wait_for_timeout(1500); gate(pg2)
        pg2.evaluate("() => { TengelCutin.play('rose'); }"); pg2.wait_for_function("() => document.querySelector('.cin .cbfire2')", timeout=4000)
        fbk = pg2.evaluate("() => { const c = document.querySelector('.cin'); return { gl: !!c.querySelector('.cfire,.cbfire'), css: !!c.querySelector('.cfire2') && !!c.querySelector('.cslit .cbfire2'), bolt: c.querySelectorAll('.cbolt').length }; }")
        check(fbk == {'gl': False, 'css': True, 'bolt': 0}, f'WebGL が ない → 炎の かわりに 画面の ふちと 帯の まわりの 光（{fbk}）')
        pg2.wait_for_function("() => !document.querySelector('.cin')", timeout=4000)
        fx2 = pg2.evaluate("() => TengelCutin._fx()")
        check(fx2.get('gl') is False and fx2.get('glb') is False, f'CI 用の しかけ：WebGL なし → gl False（Mac では CHECK に なる）{fx2}')
        check(not errs2, f'WebGL なしでも エラー なし（{errs2[:2]}）')
        pg2.close()

        print('■ 第4.307版：テスト版の 道具で カットインを 試す（まさちゃん 01:08「カットインのテストできるようにテスト版に入れて！」）')
        check(pg.evaluate("() => !document.querySelector('#setTest')"), 'App Store版（販売版）には テスト版の 道具が ない')
        pg.close()      # 同じ 場所（localhost）の アプリを 2つ 開いた ままだと、あとの ほうの 台帳が 読めない（1つの 画面 だけ）
        pT = ctx.new_page(); errsT = []; pT.on('pageerror', lambda e: errsT.append(str(e)))
        pT.goto(f'http://localhost:{PORT}/TEST/'); pT.wait_for_timeout(1500); gate(pT); pT.wait_for_timeout(500)
        for _i in range(12):
            _st = pT.evaluate("() => { const b = document.querySelector('[role=tab][data-tab=set]'); if (b) b.click(); return { ci: document.querySelectorAll('#setTest [data-test=ci]').length, wal: !!(window.TengelWallet && TengelWallet.on), test: window.__TEST === true, gate: !!(document.querySelector('#gate') && !document.querySelector('#gate').hidden), tab: (document.querySelector('[role=tab][aria-selected=true]') || { dataset: {} }).dataset.tab }; }")
            if _st['ci']: break
            print('    （待つ）', _st, errsT[:2]); pT.wait_for_timeout(800)
        tb = pT.evaluate("""() => { const c = document.querySelector('#setTest'); return { ids: [...c.querySelectorAll('[data-test=ci]')].map(b => b.dataset.id), names: [...c.querySelectorAll('[data-test=ci]')].map(b => b.textContent),
          all: (c.querySelector('[data-test=ciall]') || {}).textContent, alw: (c.querySelector('[data-test=cialw]') || {}).textContent, ids0: TengelCutin.IDS.slice() }; }""")
        check(tb['ids'] == tb['ids0'] and len(tb['ids']) == 8 and tb['names'] == ['赤', 'ピンク', '赤ばら', '幻の馬', '歯車時計', '神様馬', '5体の馬', '幻の馬と神様馬'] and tb['all'] == '8種類を順番に' and tb['alw'] == '結果を入れたとき必ず出す：オフ',
              f'テスト版の 道具：カットイン 8つの ボタン・順番に ぜんぶ・必ず 出す（{tb["names"]}）')
        pT.locator('#setTest [data-test=ci][data-id=phantom]').click(); pT.wait_for_function("() => document.querySelector('.cin')", timeout=4000)
        ts = pT.evaluate("() => { const c = document.querySelector('.cin'), i = c.querySelector('.cart > img'); return { src: i && i.getAttribute('src'), playing: TengelCutin.playing() }; }")
        check(ts == {'src': 'cin_phantom.webp', 'playing': 'phantom'}, f'ボタン「幻の馬」→ すぐ 幻の馬の カットイン（くじなし）{ts}')
        pT.wait_for_function("() => !document.querySelector('.cin')", timeout=4000)
        pT.evaluate("() => { window.__ciLog = []; const C = TengelCutin, p0 = C.play; window.__ciP0 = p0; C.play = (id, o) => { window.__ciLog.push(id); return Promise.resolve(true); }; }")
        pT.locator('#setTest [data-test=ciall]').click(); pT.wait_for_timeout(400)
        lg = pT.evaluate("() => { const l = window.__ciLog; TengelCutin.play = window.__ciP0; return l; }")
        check(lg == tb['ids0'], f'「8種類を順番に」→ 8つを 順番に 出す（{lg}）')
        pT.locator('#setTest [data-test=cialw]').click(); pT.wait_for_timeout(200)
        aw = pT.evaluate("""() => { const C = TengelCutin, b = document.querySelector('#setTest [data-test=cialw]'); C._rand = () => 0.99;
          const r = { on: C._always, label: b.textContent, pressed: b.getAttribute('aria-pressed'), hit: C.pick('hit'), sd: C.pick('sd'), gk: C.pick('gk'), reach: C.pick('reach') }; return r; }""")
        pT.locator('#setTest [data-test=cialw]').click(); pT.wait_for_timeout(200)
        aw2 = pT.evaluate("() => { const C = TengelCutin, b = document.querySelector('#setTest [data-test=cialw]'); const r = { on: C._always, label: b.textContent, hit: C.pick('hit') }; C._rand = null; return r; }")
        check(aw['on'] is True and aw['label'] == '結果を入れたとき必ず出す：オン' and aw['pressed'] == 'true' and aw['hit'] in ('red', 'pink', 'rose') and aw['sd'] in ('phantom', 'clock') and aw['gk'] == 'duo' and aw['reach'] is None
              and aw2 == {'on': False, 'label': '結果を入れたとき必ず出す：オフ', 'hit': None},
              f'「結果を入れたとき必ず出す」オン → くじ（0.99：ふだんは 出ない）でも 当たりの 大きさの 絵が 出る・オフで もとに もどる（{aw}・{aw2}）')
        check(not errsT, f'テスト版でも エラー なし（{errsT[:2]}）')
        pT.close()
        check(not errs, f'エラー なし（{errs[:2]}）')
        b.close()
finally:
    srv.terminate()
    shutil.rmtree(SRV, ignore_errors=True)
print(f'\n結果：{"OK" if not fails else str(len(fails)) + " NG"}')
sys.exit(1 if fails else 0)
