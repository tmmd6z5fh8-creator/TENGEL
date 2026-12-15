# 第4.264版（2026.12.05-2）の テスト：ログインボーナスは「受け取る」で 入る ／ トレーニングセンターの 仲良しハート（抽選 1/6・3分に 1回 ＋3）／
#   思い出フィギュア ③（fig3＝アプリの ② フローラルゴールド）の 大理石の 角の 金の 線・ボードの 縁 ／ ①（fig1＝アプリの ① ロイヤルポニー）の しっぽ・顔の 線・白い 子の 体
#   まさちゃん 2026/12/05 09:34「ログインボーナスは、タップしてからポイント加算されるようにして！分かりにくい！」
#     「トレーニングセンターの仲良しハート10個貯まったらお世話トークン抽選するやつ、1/6にして！ あと撫でるは、一回に貯められるハートを3つまでにして、インターバルを5分から3分に変更して！
#      あと、今までは撫でた回数でハートが溜まっていたけど、1回ハートが出たらその1回でハートが3個貯まる仕組みにして！」
#     「一枚目と二枚目の赤丸大理石のところに金の線が入ってるから直して！ 三枚目、縁の表面がガタガタだから綺麗にして！ 四枚目、五枚目の赤丸、尻尾の色を2本とも立髪の色に合わせて！後色むらを無くして！
#      五枚目の赤丸、目や眉毛などの線が滲んでるから綺麗に描き直して！ 六枚目の赤丸、身体に色むらがあるから綺麗に塗り直して！」
#   ① コード：login_bonus.js（窓は「とどいたよ」＋「受け取る」・タップで 入る）・tc/tc_care.js・tc_app.js・tc_guide.js（ハート）・説明書・道具（kisekae/fig：fig_paint.py・fig3_fix.py・fig1_fix.py）
#      ※ 動きの テストは test_login.py（受け取る 前は 入らない・窓の 外・つぎの 日）・test_tc_care.js（3分・＋3・1/6・とじて 開き直す）・test_tc.py（説明）
#   ② fig3（アプリに 入る 軽い 版）：大理石の 台の 4つの 角に 金の 色が ない・ボードの わくの 頂点が 角の 丸い 四角の 形に のる・わくの 金の 色が ひとつ
#   ③ fig1：頂点の 法線（白い 子の 体・茶色い 子の 顔）・しっぽ 2本が たてがみの 色・青い しみ なし・顔の 線の にじみ なし・白い 子の 体の しみ なし
#   python3 test_v264.py    （ios/fig_assets が ない とき〈CI〉は ① だけ）
import json, os, re, sys
import numpy as np
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
sys.path.insert(0, W); sys.path.insert(0, os.path.join(W, 'kisekae')); sys.path.insert(0, os.path.join(W, 'kisekae', 'fig'))
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c:
        fails.append(label)


def done():
    print('\nぜんぶ OK' if not fails else f'\n❌ {len(fails)}こ：' + ' / '.join(fails))
    sys.exit(1 if fails else 0)


print('■ ① コード')
lb = open('login_bonus.js', encoding='utf8').read()
chk = lb[lb.index('function check('):lb.index('function receive(')] if 'function check(' in lb else ''
check("pend = { t: t, day: s.n % DAYS };" in chk and 'grant(' not in chk and "if (pend && document.getElementById('lgOv')) return -1;" in chk,
      'login_bonus.js：日付が かわったら 窓に 出す 日を おぼえる だけ（pend）・ここでは 入れない（前は 窓を 出す 前に 入れていた）')
check('function take() {' in lb and "toast(NAME + ' +' + comma(BONUS[day]) + 'P・バトルコイン +' + cbCoins(day) + '枚を受け取ったよ');" in lb and '🎁' not in lb
      and '<button type="button" class="lgb" data-lg="ok">受け取る</button>' in lb and "'枚</b></span>がとどいたよ</p>'" in lb and 'receive: take' in lb,
      'login_bonus.js：窓は「とどいたよ」＋「受け取る」→ タップ（窓の 外も）で 入れて 下に「受け取ったよ」')
check("if (s.last && p.t <= s.last) { pend = null; return -1; }" in lb, 'login_bonus.js：同じ 日は 1回だけ（受け取る 前に 日付が かわっても 窓の 日の ぶん）')
tl = open('test_login.py', encoding='utf8').read()
check('TengelLogin.receive()' in tl and 'pending' in tl, 'test_login.py：受け取る 前は 入らない・受け取ると 入る')
mc = open('manual/content_app.html', encoding='utf8').read()
check('出てきた窓の<span class="ui">受け取る</span>をタップすると入るよ' in mc or '<!--@points-->' not in mc, '説明書：ログインボーナスは 窓の「受け取る」をタップすると 入る')  # 第4.295版（まさちゃん 12/16 01:46「説明書 用語集、いらない 着せ替え、いらない ポイント、いらない」）：その 項目は もう ない
tc = open('tc/tc_care.js', encoding='utf8').read()
check('heartEvery: 180, heartGive: 3, max: 10, win: 1 / 4,' in tc and 'perMin' not in tc.split('const RULE = ')[1].split(';')[0],
      'tc_care.js：抽選 1/4（第4.292版：前は 1/6・その前 1/22）・ハートは3分に 1回・1回で ＋3（前は 撫でる ごとに ＋1・1分に 5こ）')
check("const now = wallMs(), wait = Math.max(0, (+S.heartAt || 0) + RULE.heartEvery * 1000 - now);" in tc
      and 'ハートは3分に3個まで（あと${waitTxt(wait)}）' in tc and 'for (let k = 0; k < give; k++) {' in tc,
      'tc_care.js：本当の 時刻で 3分（さいごに 出た 時刻 S.heartAt）・待ちの お知らせ・ハートが 1こずつ とぶ')
check("S.heartAt = D.ago != null ? wallMs() - D.ago * 1000 : 0; S.greeted = !!D.greeted; S.stock = S.stockShow = D.stock != null ? D.stock : 3;" in tc,
      'tc_care.js：見本（デモ）の よみこみ：ハートの 時刻と トークン（S.stock が コメントに 入っていない）')
ta = open('tc/tc_app.js', encoding='utf8').read()
check('heart: 0, heartAt: 0,' in ta and 'st.heartAt = Math.max(0, +st.heartAt || 0);' in ta and 'drawLeft, now: tnow });' in ta
      and "if ((+S.heartAt || 0) !== (+st.heartAt || 0)) { st.heartAt = +S.heartAt || 0; touch(); }" in ta,
      'tc_app.js：さいごに ハートが 出た 時刻を 保存（とじて 開き直しても 3分を 数える）・もどらない 時計（tnow）を わたす')
tg = open('tc/tc_guide.js', encoding='utf8').read()
check('（1回で<b>ハート＋3</b>）' in tg and 'ハートが出るのは<b>3分に1回</b>（3分に<b>3個</b>まで）' in tg and '${pc(4)}</b>・1/4）' in tg and '1分に5個' not in tg,
      'tc_guide.js（トレーニングセンターの 説明）：1回で ＋3・3分に 1回・抽選 1/4（第4.292版）')
fp = open('kisekae/fig/fig_paint.py', encoding='utf8').read(); f3 = open('kisekae/fig/fig3_fix.py', encoding='utf8').read(); f1 = open('kisekae/fig/fig1_fix.py', encoding='utf8').read()
check('def texmaps(D, S):' in fp and 'def nearest(src_pts, want, k=1):' in fp and 'def marble(base):' in f3 and 'def snap(base):' in f3 and 'def albedo(base):' in f3
      and "if __name__ == '__main__':" in f3 and 'def tail_fix(k):' in f1 and 'def redraw(k, t=0.55, sigf=1.6, SUB=4):' in f1 and 'def body_white():' in f1 and 'def vn_fix(mask2048, wface):' in f1,
      '道具：fig_paint.py（絵の 点の 3D の 場所）・fig3_fix.py（大理石の 角・わくの 形・わくの 色）・fig1_fix.py（しっぽ・顔の 線・白い 体・頂点の 法線）')
rd = open('kisekae/fig/README.md', encoding='utf8').read()
check('7. **第4.264版：③（fig3＝アプリの ② フローラルゴールド）と ①（fig1＝アプリの ① ロイヤルポニー）の 絵を 直す**' in rd and 'python3 kisekae/fig/fig1_fix.py <作業フォルダ> out264' in rd,
      'kisekae/fig/README.md：作り直しの 手順（7）')

from assets_dir import adir
FULL = os.path.join(W, 'ios', 'fig_assets')
if not os.path.isfile(os.path.join(FULL, 'fg1.json')):
    print('※ 思い出フィギュアの 形と 絵（ios/fig_assets）が ないので ① だけ'); done()
LITE = adir('fig_assets')
import lite_assets as LA
import fig_prep as FP
import fig3_fix as F3
from PIL import Image
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
LW = np.array([0.299, 0.587, 0.114])


def load(d, n):
    m = json.load(open(os.path.join(d, f'fg{n}.json'), encoding='utf8')); raw = LA.unpack_idx(open(os.path.join(d, f'fg{n}.bin'), 'rb').read())
    L = m['layout']; v, i = m['v'], m['i']
    P = np.array(m['qo']) + np.frombuffer(raw, np.uint16, v * 3, L['pos'][0]).reshape(-1, 3) / 65535.0 * np.array(m['qs'])
    UV = np.frombuffer(raw, np.uint16, v * 2, L['uv'][0]).reshape(-1, 2) / 65535.0
    N = np.frombuffer(raw, np.int8, v * 3, L['nrm'][0]).reshape(-1, 3) / 127.0 if 'nrm' in L else None
    I = np.frombuffer(raw, np.uint32 if m.get('idx32') else np.uint16, i, L['idx'][0]).reshape(-1, 3).astype(np.int64)
    return m, P, UV, N, I


def img(d, name):
    return np.asarray(Image.open(os.path.join(d, name)).convert('RGB'), np.float32) / 255


LIB = FP.lib()


def texpos(P, UV, I, S):
    """絵の 1まい ごとの 3D の 位置・塗れたか・三角の 番号（S×S）"""
    T = I.astype(np.int32); UVc = UV[I]
    pos, cov = FP.mesh_pos(LIB, P, T, UVc, S)
    idx = np.arange(len(T) * 3, dtype=np.int32).reshape(-1, 3)
    tid, _ = FP.uv_raster(LIB, UVc.reshape(-1, 2), idx, np.repeat(np.arange(len(T), dtype=np.float64)[:, None, None], 3, 1), S, S)
    return pos, cov, np.where(cov, np.rint(tid[..., 0]).astype(np.int64), -1)


print('■ ② fig3（② フローラルゴールド：アプリに 入る 軽い 版）')
m3, P3, UV3, N3, I3 = load(LITE, 3)
check(m3['v'] == 163196 and m3['i'] == 449193 and N3 is not None,      # 第4.286版：うらの 板 だけの 頂点を 足した（162502 → 163196：test_v286）
      f"fg3：頂点 {m3['v']}・三角 {m3['i'] // 3}（第4.264版は 第4.263版と同じ 147850：わくの 頂点を 形に のせた だけ → 第4.265版で わくを 新しい 形に 入れかえ）・頂点の 法線 あり")
# わく：金の 頂点（金属／あらさ の 青）で、ボードの まわり・形の 近く・外を 向く もの → 形からの ずれ
bd = m3['board']; F3.BD.update(cxb=bd['c'][0], cyb=bd['c'][1], czb=bd['c'][2], hw=bd['w'] / 2, hh=bd['h'] / 2)
F3.BD['AX'], F3.BD['AY'] = F3.BD['hw'] + F3.UIN - F3.RP, F3.BD['hh'] + F3.UIN - F3.RP
mr3 = img(LITE, 'fg3_m.webp'); S3 = mr3.shape[0]
uc = UV3[I3].mean(1); tm = mr3[np.clip((uc[:, 1] * S3).astype(int), 0, S3 - 1), np.clip((uc[:, 0] * S3).astype(int), 0, S3 - 1), 2] > 0.5
vm = np.zeros(len(P3), bool); vm[I3[tm].ravel()] = True
up, g = F3.sdf(P3); vz = P3[:, 2] - F3.BD['czb']
pu, pv, nu, nv, dist = F3.nearest_prof(up, vz)
n3 = np.stack([nu * g[:, 0], nu * g[:, 1], nv], 1); n3 /= np.maximum(np.linalg.norm(n3, axis=1, keepdims=True), 1e-12)
agree = (N3 * n3).sum(1) / np.maximum(np.linalg.norm(N3, axis=1), 1e-12)
box = (np.abs(P3[:, 0] - F3.BD['cxb']) < F3.BD['hw'] + 0.25) & (np.abs(P3[:, 1] - F3.BD['cyb']) < F3.BD['hh'] + 0.25)
fr = vm & box & (dist < 0.02) & (agree > 0.9) & (vz > 0.003)
on = dist[fr] < 4e-4
check(fr.sum() > 1500 and on.mean() > 0.97, f'ボードの わく：外を 向く 金の 頂点 {int(fr.sum())}こ の {on.mean() * 100:.1f}% が 角の 丸い 四角の 形の 上（ずれ 0.0004より 小さい・まん中 {np.median(dist[fr]):.5f}：前は 43.7%・0.00049）')
# 大理石の 角：台の 4つの 角（角の 丸みの まん中から 0.07・高さ 0.10〜0.345・台の まわりの 線から 0.03）の 絵の 点に 金の 色が ない
pos3, cov3, tid3 = texpos(P3, UV3, I3, 2048)
c3 = img(LITE, 'fg3_c.webp')
B = F3.MARBLE; a_, b_ = B['hx'] - B['r'], B['hz'] - B['r']
CC = np.array([[B['cx'] + sx * a_, B['cz'] + sz * b_] for sx in (-1, 1) for sz in (-1, 1)])
x, y, z = pos3[..., 0], pos3[..., 1], pos3[..., 2]
dcor = np.sqrt(((np.stack([x, z], -1)[..., None, :] - CC) ** 2).sum(-1)).min(-1)
qx, qz = np.abs(x - B['cx']) - a_, np.abs(z - B['cz']) - b_
dout = np.abs(np.hypot(np.maximum(qx, 0), np.maximum(qz, 0)) + np.minimum(np.maximum(qx, qz), 0) - B['r'])      # 台の まわりの 線（角の 丸い 四角）から の きょり
cor = cov3 & (dcor < 0.07) & (y > B['y0'] + 0.01) & (y < B['y1'] - 0.03) & (dout < 0.02)
rr, gg, bb = c3[..., 0], c3[..., 1], c3[..., 2]
gold = (rr - bb > 0.30) & (gg - bb > 0.20) & (rr > 0.5)
check(cor.sum() > 3000 and (gold & cor).sum() <= 0.002 * cor.sum(), f'大理石の 台の 4つの 角：絵の 点 {int(cor.sum()):,}こ に 金の 色 {int((gold & cor).sum())}こ（前は 1,338こ：金の 線）')
# わくの 金の 色：形の 上の 絵の 点（もとの 画質 ios/fig_assets）の 明るさの ばらつき
cF = img(FULL, 'fg3_c.webp')
Pf = pos3.reshape(-1, 3); upf, gf = F3.sdf(Pf); vzf = Pf[:, 2] - F3.BD['czb']; _, _, _, _, df = F3.nearest_prof(upf, vzf)
boxf = (np.abs(Pf[:, 0] - F3.BD['cxb']) < F3.BD['hw'] + 0.25) & (np.abs(Pf[:, 1] - F3.BD['cyb']) < F3.BD['hh'] + 0.25)
mrF = np.asarray(Image.fromarray((img(FULL, 'fg3_m.webp') * 255 + 0.5).astype(np.uint8)).resize((2048, 2048), Image.NEAREST), np.float32) / 255
from scipy import ndimage as nd
frm = ((df < 0.003) & boxf & (vzf > 0.003)).reshape(2048, 2048) & cov3 & (mrF[..., 2] > 0.5)
frm = nd.binary_erosion(frm, iterations=2)
lf = cF[frm] @ LW
# 第4.265版：わくは 新しい 形（金の 色は 絵の あいた 所の 48×48 だけ：test_v265）→ 形の 上の 金の 点は その 場所の 点
check(frm.sum() > 1000 and lf.std() < 0.03, f'ボードの わくの 金の 色が ひとつ（絵の 点 {int(frm.sum()):,}こ・明るさの ばらつき {lf.std():.3f}：前は 0.098）')

print('■ ③ fig1（① ロイヤルポニー）')
m1, P1, UV1, N1, I1 = load(LITE, 1)
mF, _, _, _, _ = load(FULL, 1)
#   第4.286版：うらの ビス（まるい 頭 4こ × 760 三角）・うらの 板と 前の わく だけの 頂点を 足した（三角 80000 → 83040：kisekae/fig/fig_back.py・test_v286）
#   第4.288版：うらの 板と わくの さかいを 線で 切った 三角（1つに つき 三角が 2つ ふえる：fig_marble.py の cut_plate・fg1.json の p288.cut）
cut1 = int(m1.get('p288', {}).get('cut', 0))
check(list(m1['layout']) == ['pos', 'uv', 'nrm', 'idx'] and m1['v'] == mF['v'] and m1['i'] == 249120 + 6 * cut1 and N1 is not None,
      f"fg1.json：pos・uv・nrm・idx（頂点 {m1['v']}・三角 {m1['i'] // 3}：第4.264版の 80000 ＋ 第4.286版の うらの ビス 4こ × 760・頂点の 法線あり）")
ln = np.linalg.norm(N1, axis=1); a, b, c = P1[I1[:, 0]], P1[I1[:, 1]], P1[I1[:, 2]]
fn = np.cross(b - a, c - a); ar = np.linalg.norm(fn, axis=1); ok = ar > 1e-10; fn = fn[ok] / ar[ok, None]
vn = N1[I1[ok]].mean(1); vn /= np.maximum(np.linalg.norm(vn, axis=1, keepdims=True), 1e-9); dt = (fn * vn).sum(1); w = ar[ok]
check(0.99 < ln.min() and ln.max() < 1.01 and float((w * (dt > 0)).sum() / w.sum()) > 0.95,
      f'頂点の 法線：長さ 1（{ln.min():.3f}〜{ln.max():.3f}）・面の 向きと 合う（面積で {float((w * (dt > 0)).sum() / w.sum()) * 100:.1f}%）')
pos1, cov1, tid1 = texpos(P1, UV1, I1, 2048)
c1 = img(FULL, 'fg1_c.webp'); L1 = c1 @ LW; mx = c1.max(2); mn = c1.min(2); sa = (mx - mn) / np.maximum(mx, 1e-6)
mr1 = img(LITE, 'fg1_m.webp'); S1 = mr1.shape[0]
pos1s = pos1[::2, ::2]; cov1s = cov1[::2, ::2]
r0 = (mr1[..., 0] < 0.5) & cov1s
for x_, y_, s_ in m1.get('p286', {}).values():          # 第4.286版：うらの 板・ビス・前の わくの 四角（頂点の 法線で 光らせる：test_v286）は のぞく
    kk = S1 / 2048; r0[int(y_ * kk):int(np.ceil((y_ + s_) * kk)), int(x_ * kk):int(np.ceil((x_ + s_) * kk))] = False
if 'p288' in m1:          # 第4.288版：大理石の 台（横・上・筒の 上）も 頂点の 法線で 光らせる（fig_marble.py：test_v288 fig）→ 台の 場所は のぞく
    r0 &= ~((pos1s[..., 0] > -0.76) & (pos1s[..., 0] < 0.79) & (pos1s[..., 1] > 0.58) & (pos1s[..., 1] < 1.97) & (pos1s[..., 2] > -0.57) & (pos1s[..., 2] < -0.09))
HB, HW = np.array([-0.80, 0.93, 0.10]), np.array([0.82, 0.93, 0.10])
inW = (pos1s[..., 0] > 0.5); inB = np.linalg.norm(pos1s - HB, axis=2) < 0.215
out_ = int((r0 & ~(inW | inB)).sum())          # 島の ふちの 点（2×2 の 中に ほかの 島の 点）は 少し ある
check(0.02 < r0.mean() < 0.05 and out_ <= 0.001 * r0.sum(),
      f'頂点の 法線で 光らせる 所（金属／あらさ の 赤 0）：絵の {r0.mean() * 100:.1f}%・白い 子（x > 0.5）と 茶色い 子の 顔 だけ（ほかは 島の ふちの {out_}こ）')
# UV の 島（三角が 同じ 頂点 2つ＝同じ UV の 辺を 共有）
E = np.concatenate([np.sort(I1[:, [0, 1]], 1), np.sort(I1[:, [1, 2]], 1), np.sort(I1[:, [2, 0]], 1)]); fi = np.tile(np.arange(len(I1)), 3)
key = E[:, 0] * len(P1) + E[:, 1]; o = np.argsort(key, kind='stable'); key, fi = key[o], fi[o]; sm = key[1:] == key[:-1]
_, ISL = connected_components(coo_matrix((np.ones(int(sm.sum())), (fi[:-1][sm], fi[1:][sm])), shape=(len(I1), len(I1))), directed=False)
TAILSEED = {'b': [5430, 5173, 4649, 6803, 8661, 10919, 9518, 10965, 7816, 6677, 8867, 13530, 5782],     # しっぽの 島（1つに 1こ の 三角）
            'w': [67821, 71953, 72601, 71865, 72004, 69638, 61318, 68059, 63560, 62797, 61330]}
MANE = {'b': np.array([94, 55, 27]) / 255, 'w': np.array([63, 50, 44]) / 255}
for k, nm in (('b', '茶色い 子'), ('w', '白い 子')):
    tm_ = cov1 & np.isin(ISL[np.maximum(tid1, 0)], ISL[TAILSEED[k]])
    if k == 'w': tm_ &= ~((L1 > 0.55) & (sa < 0.22))
    cc = c1[tm_]; med = np.median(cc, 0); off = np.abs(cc - MANE[k]).max(1) > 0.16
    check(tm_.sum() > 15000 and np.abs(med - MANE[k]).max() < 0.035 and off.mean() < 0.02,
          f'{nm}の しっぽ：絵の 点 {int(tm_.sum()):,}こ の色の まん中 {np.round(med * 255).astype(int).tolist()}＝たてがみ {np.round(MANE[k] * 255).astype(int).tolist()}・大きく ちがう 色 {off.mean() * 100:.2f}%（前は だいだい・茶色の まだら）')
sp = cov1 & (ISL[np.maximum(tid1, 0)] == ISL[12340]) & (np.linalg.norm(pos1 - np.array([-0.903, 0.565, -0.082]), axis=2) < 0.026)
blue = sp & (c1[..., 2] > c1[..., 0] + 0.02)
check(sp.sum() > 300 and blue.sum() == 0, f'茶色い 子の 背中の 横（しっぽの つけ根の 近く）の 青い しみ：絵の 点 {int(sp.sum())}こ に 青 {int(blue.sum())}こ')
# 顔の 線：目・まゆげ（暗い かたまり）の まわり 0.011 の 中の 点の うち、線（暗さ 0.8 より 上）と 肌（0.2 より 下）の あいだ（にじみ）が 少ない
for k, hc, nm, lim, prev in (('b', HB, '茶色い 子', 0.25, 0.46), ('w', HW, '白い 子', 0.32, 0.37)):      # prev：第4.263版の 絵で 同じ 線を はかった 値
    hm = cov1 & (np.linalg.norm(pos1 - hc, axis=2) < 0.24)
    ys, xs = np.nonzero(hm); P = pos1[ys, xs]; L = L1[ys, xs]
    dk = np.nonzero(L < 0.16)[0]; tr = cKDTree(P[dk]); pr = tr.query_pairs(0.0032, output_type='ndarray')
    _, lab = connected_components(coo_matrix((np.ones(len(pr)), (pr[:, 0], pr[:, 1])), shape=(len(dk), len(dk))), directed=False)
    ta = cKDTree(P); mids = cores = 0; ns = 0
    for j in range(lab.max() + 1):
        q = dk[lab == j]
        if len(q) < 60: continue
        dd, _ = cKDTree(P[q]).query(P, k=1)
        zone = dd < 0.011; ring = (dd > 0.013) & (dd < 0.028) & (L > 0.4)
        if ring.sum() < 20 or (L[ring] > 0.42).mean() < 0.5: continue      # たてがみ・ひづめ
        skin = np.percentile(L[ring], 50); ink = np.percentile(L[q], 10)
        rel = np.clip((skin - L[zone]) / max(skin - ink, 0.05), 0, 1)
        mids += int(((rel > 0.2) & (rel < 0.8)).sum()); cores += int((rel >= 0.8).sum()); ns += 1
    check(ns >= 4 and cores > 300 and mids < lim * cores, f'{nm}の顔の 線 {ns}本：線の 点 {cores}こ に 対して にじみ（線と 肌の あいだの 色）{mids}こ（{mids / max(cores, 1):.2f}：前は {prev}・線の ふちの 1点 だけ になった）')
# 白い 子の 体：頂点の 法線の 所（＝体）の 絵の 点で 白で ない 色（しみ）が 少ない（首から 下・ハーネスや ひづめとの さかい〈3点〉は のぞく）
from scipy import ndimage as nd
r0f = np.kron(r0, np.ones((2, 2), bool)) & cov1
body = nd.binary_erosion(r0f, iterations=3) & cov1 & (pos1[..., 0] > 0.5) & (pos1[..., 1] < 0.78)
nonw = body & ((sa > 0.16) | (L1 < 0.6))
check(body.sum() > 50000 and nonw.sum() < 0.015 * body.sum(), f'白い 子の 体（首から 下）：絵の 点 {int(body.sum()):,}こ のうち 白で ない 色 {nonw.sum() / body.sum() * 100:.2f}%（前は 11% くらい：しみ・だいだい・ピンクの まだら・青い すじ）')
done()
