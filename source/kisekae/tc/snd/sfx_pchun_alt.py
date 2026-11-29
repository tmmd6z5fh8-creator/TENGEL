# 激馬熱馬の プチュンの 音：テンゲルの オリジナルの 候補 3つ（第4.245版の ための ためし・まさちゃん 2026/11/29 11:50
#   「プチュン音だけ気にかかってて、元々あった演出の音に近づけて作成してもらってたから、オリジナルで作成しようか迷ってる」→ 11:52「お願い！あと、オリジナルで作成してみてくれない！」）
#   いまの 音（sfx_geki.py の pchun）は 見本の 動画の 音を 測って 同じ 形に 作った もの。ここでは 見本も 測った 数字も 使わず、テンゲルの 音として 1から 作る（ぜんぶ 計算・録音は 使わない）：
#   A 電撃ブラックアウト：バチィッ（電気の 火花）＋ ジジジッ（ちらつく 電気の うなり）＋ ドッ → 電気が 落ちて 低く なって いく うなり →
#                        暗闇で ゴォォと ふくらんで 1.67秒で プツン（小さな 切れる 音）
#   B 金の閃光：キィィン（金の 鐘：倍音が 整数倍 では ない 金属の 響き）＋ 金の 和音の きらめき・金の 粉 → 線に 吸いこまれる 風 →
#               暗闇で 金の 鐘の 余韻（ゆっくり うなる）＋ 低い ゴォン ＋ のぼって いく シュワァァ → 1.67秒で 手で 押さえた ように 止める（チッ）
#   C 重低音インパクト：ズドンッ（腹に ひびく 低い 音を 少し ひずませて 電話でも 聞こえる 倍音）＋ パキッ ＋ ヒュッ ＋ ゴゴゴ →
#                       暗闇で 重い うなりが だんだん 開いて 大きく なる ＋ 心臓の ドクン…ドクン → 1.67秒で 無音
#   流れは いまと 同じ：0秒で 線（赤と 金）と いっしょに 鳴る・線が 消える 0.24秒 までに はじめの 音が おさまる・1.67秒で 切れる（tc/tc_fx.js の GK.dark・tc/tc_drop.js の PC_DARK）
#   大きさも いまと 同じ（聞こえる 大きさ −17.6 dBA：loud.py・山 0.7 まで）。電話の 小さい スピーカー（200Hz より 下は ほとんど 出ない）でも 聞こえる ように 300〜2500Hz にも 中身を 入れる
#   python3 sfx_pchun_alt.py <出す フォルダ> [wav]     … pchun_a.m4a・pchun_b.m4a・pchun_c.m4a（wav：wav も）
#   python3 sfx_pchun_alt.py <出す フォルダ> app       … アプリ用（まさちゃんが えらんだ 音：第4.251版から C ＝ tc_se_gk_pchun3.m4a・第4.245版〜第4.250版は A ＝ tc_se_gk_pchun2.m4a）
#   第4.245版：A・C は 切れる 所を なめらかに（0.04秒・cos）・切れた あとの 部屋の こだまを 0.035秒で 消す（12:07「音が切れるとことか綺麗にしてくれたらめちゃくちゃいい！」）。
#     A の プツンは うなりが 消えた 静けさの 上に 1回（立ち上がり 0.6ms・下に 短い ン）
import os, subprocess, sys, tempfile
import numpy as np
from scipy.io import wavfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import amb, loud
from sfx_roulette import modes, put
SR = amb.SR
L = 1.67                      # 切れる 時（秒）：sfx_geki.py の PCHUN_LEN と 同じ
GB = -17.6                    # 聞こえる 大きさ（dBA）：sfx_geki.py の GB['pchun'] と 同じ
PEAK = 0.7
TWO_PI = 2 * np.pi


def tt(d):
    n = int(round(d * SR)); return n, np.arange(n) / SR


def pf(out, x, at, fo=0.006):
    """put と 同じ。かけらの おわりを fo 秒で 0 に する（切れた 所で プチッと 鳴らない）"""
    x = np.array(x, dtype=np.float64); k = min(len(x), max(1, int(fo * SR))); x[-k:] *= np.linspace(1, 0, k); put(out, x, at)


def ip(t, pts):
    xs, ys = zip(*pts); return np.interp(t, xs, ys)


def ph(f):
    return TWO_PI * np.cumsum(f) / SR


def rms(x):
    return float(np.sqrt(np.mean(x ** 2))) or 1e-9


def chop(x, at, fade=0.01, smooth=False):
    """at 秒で ぜんぶ 切る（fade 秒で 0 に。smooth＝なめらかな 形〈cos〉：低い 音でも ボコッと 鳴らない）"""
    i = int(at * SR); k = int(fade * SR); y = x.copy(); y[i:] = 0
    y[i - k:i] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, k))) if smooth else np.linspace(1, 0, k) ** 1.5
    return y


def sweep_noise(rng, dur, f0, f1, width=0.22):
    """ざらざらの 音の 高さが f0 → f1 へ 動く（帯を いくつか 用意して 重みを 動かす）"""
    m, tm = tt(dur); nz = rng.normal(0, 1, m)
    cs = f0 * (f1 / f0) ** (tm / dur)
    lo, hi = min(f0, f1), max(f0, f1); bands = lo * (hi / lo) ** np.linspace(-0.1, 1.1, 10)
    y = np.zeros(m)
    for c in bands:
        g = np.exp(-np.log(cs / c) ** 2 / (2 * width ** 2))
        y += amb.bp(nz, c / 1.22, min(c * 1.22, 20000), 2) * g
    return y / rms(y)


def harm(f, fc, kmax=80, tilt=1.0, rng=None, top=15000):
    """f（Hz の 列）の 倍音を 足した 音。fc（Hz の 列）より 上は 弱く（時間で かわる こもり方）"""
    p = ph(f); y = np.zeros(len(f))
    for k in range(1, kmax + 1):
        fk = k * f
        if fk.min() > top: break
        g = k ** -tilt / np.sqrt(1 + (fk / fc) ** 4) * (fk < top)
        y += g * np.sin(k * p + (rng.uniform(0, TWO_PI) if rng is not None else 0))
    return y


# ======================= A 電撃ブラックアウト =======================
def cand_a(rng):
    n, t = tt(2.1); out = np.zeros(n)
    # バチィッ：火花の パチパチ（はじめの 0.07秒に 9こ・だんだん 小さく）＋ 弧の シャー
    times = np.sort(np.concatenate([[0.0], rng.uniform(0.004, 0.07, 8)]))
    for i, t0 in enumerate(times):
        m, tm = tt(0.03)
        pf(out, 0.8 * np.exp(-i / 4.0) * rng.uniform(0.6, 1.0) * amb.bp(rng.normal(0, 1, m), 1500, 9000, 2) * np.exp(-tm / rng.uniform(0.003, 0.007)) * np.minimum(1, tm / 0.0005), t0)      # 立ち上がり 0.5ms（m4a に した とき 山が とび出さない）
    m, tm = tt(0.35); pf(out, 0.2 * amb.hp(rng.normal(0, 1, m), 2200, 2) * np.minimum(1, tm / 0.002) * np.exp(-tm / 0.06), 0.0)
    # ジジジッ：ちらつく 電気の うなり（150 → 118Hz の のこぎり・0.01秒ごとに 明るさが ゆれる）
    m, tm = tt(0.45); f = 118 + 32 * np.exp(-tm / 0.15)
    saw = harm(f, np.full(m, 9000.0), 60, 1.0, rng)
    fl = np.repeat(rng.uniform(0.3, 1.0, m // 441 + 2), 441)[:m]; fl = amb.lp(fl, 70, 1)
    pf(out, 0.55 * amb.bp(saw, 300, 4200, 2) / rms(saw) * fl * np.minimum(1, tm / 0.003) * np.exp(-tm / 0.12), 0.0)
    # ドッ（重み）
    m, tm = tt(0.3); pf(out, 0.3 * np.sin(ph(55 + 75 * np.exp(-tm / 0.035))) * np.minimum(1, tm / 0.002) * np.exp(-tm / 0.09), 0.0)
    # 電気が 落ちる（0.16〜0.76秒）：短く 低く なる うなり（202 → 52Hz）・こもって いく（3.6kHz → 0.5kHz）
    a0 = 0.16; m, tm = tt(0.6); f = 52 + 150 * np.exp(-tm / 0.16); fc = 480 + 3200 * np.exp(-tm / 0.16)
    tone = harm(f, fc, 80, 0.85, rng); tone /= rms(tone)
    pf(out, 0.14 * tone * np.minimum(1, tm / 0.03) * ip(tm, [(0, 1.0), (0.2, 0.6), (0.45, 0.2), (0.6, 0.0)]), a0)
    # 暗闇の ゴォォ（0.5〜1.67秒）：低い 2つの 音（41.2・43.65Hz：ゆっくり うなる）の 倍音（160〜1100Hz：電話でも 聞こえる）＋ 低い ざらざら。だんだん ふくらむ
    a1 = 0.35; m, tm = tt(L - a1 + 0.02)
    d = harm(np.full(m, 41.2), np.full(m, 1400.0), 40, 1.0, rng) + harm(np.full(m, 43.65), np.full(m, 1400.0), 40, 1.0, rng)
    d = amb.bp(d, 200, 1500, 2) / rms(amb.bp(d, 200, 1500, 2)) + 0.25 * amb.lp(d, 200, 2) / rms(amb.lp(d, 200, 2))
    rum = amb.bp(rng.normal(0, 1, m), 120, 500, 2); rum /= rms(rum)
    sw = ip(tm, [(0, 0.0), (0.15, 0.32), (0.85, 0.62), (1.2, 0.95), (L - a1 + 0.02, 1.0)]) ** 1.2
    pf(out, (0.2 * d + 0.05 * rum) * sw, a1)
    # 暗闇で 電気が たまって いく キィィィ↗（0.4〜1.67秒：880 → 1480Hz・少し ふるえる・だんだん 大きく）
    a2 = 0.4; m, tm = tt(L - a2 + 0.02); fw = 880 * (1480 / 880) ** ((tm / (L - a2)) ** 1.6); pw = ph(fw)
    wh = (np.sin(pw) + 0.35 * np.sin(2 * pw + 0.5) + 0.2 * np.sin(3 * pw + 1.0)) * (1 + 0.15 * np.sin(TWO_PI * 11 * tm))
    pf(out, 0.035 * wh * ip(tm, [(0, 0.0), (0.12, 0.45), (0.8, 0.75), (L - a2 + 0.02, 1.0)]) ** 1.3, a2)
    out = chop(out, L, 0.04, True)      # 第4.245版（まさちゃん 12:07「音が切れるとことか綺麗にしてくれたら」・12:09「やっぱりAにして！」）：0.04秒で なめらかに 0 へ
    # 1.67秒で プツン（小さな 切れる 音）：うなりが 消えた 静けさの 上に きれいに 1回。立ち上がり 0.6ms（デジタルの ブチッに しない）・下に 短い ン（190Hz）
    m, tm = tt(0.04); att = np.minimum(1, tm / 0.0006)
    pf(out, (0.2 * np.sin(TWO_PI * 1150 * tm) * np.exp(-tm / 0.007) + 0.11 * amb.bp(rng.normal(0, 1, m), 900, 4200, 2) * np.exp(-tm / 0.004)) * att, L - 0.004)
    m, tm = tt(0.08); pf(out, 0.1 * np.sin(TWO_PI * 190 * tm) * np.minimum(1, tm / 0.0015) * np.exp(-tm / 0.018), L - 0.004)
    return out


# ======================= B 金の閃光 =======================
def cand_b(rng):
    n, t = tt(2.1); out = np.zeros(n)
    # キィィン：金の 鐘（ソ G6：倍音は 整数倍 では ない 金属の 響き）。線に 吸いこまれる ように 少し 下がる
    f0 = 1568.0; m, tm = tt(1.75)
    rat = [1.0, 1.47, 2.09, 2.56, 3.37, 4.12, 5.2]; amp = [1.0, 0.55, 0.62, 0.35, 0.3, 0.18, 0.12]; tau = [0.55, 0.32, 0.26, 0.18, 0.14, 0.1, 0.07]
    bend = 1 - 0.035 * (1 - np.exp(-tm / 0.12)); y = np.zeros(m)
    for r, a, ta in zip(rat, amp, tau):
        y += a * np.sin(ph(f0 * r * bend) + rng.uniform(0, TWO_PI)) * np.exp(-tm / ta)
        y += 0.5 * a * np.sin(ph(f0 * r * 1.0035 * bend) + rng.uniform(0, TWO_PI)) * np.exp(-tm / ta)      # うなり
    pf(out, 0.3 * y * np.minimum(1, tm / 0.0015), 0.0)
    # 金の 和音の きらめき（ド・ミ・ソ・上の ド：C7 E7 G7 C8 を つぎつぎ）
    for i, (f, a) in enumerate([(2093.0, 1.0), (2637.0, 0.8), (3136.0, 0.75), (4186.0, 0.55)]):
        pf(out, 0.11 * a * modes([f, f * 2.01, f * 2.76], [1.0, 0.3, 0.15], [0.35, 0.18, 0.1], 1.7, 0.001), 0.012 + 0.028 * i)
    # チャッ（打った 瞬間の 明るい ざらざら）
    m, tm = tt(0.08); pf(out, 0.3 * amb.hp(rng.normal(0, 1, m), 3500, 2) * np.exp(-tm / 0.012), 0.0)
    # 金の 粉（0〜0.35秒に 14こ）
    for i in range(14):
        f = rng.uniform(4200, 9000)
        pf(out, rng.uniform(0.02, 0.05) * modes([f], [1.0], [rng.uniform(0.03, 0.09)], 0.25, 0.0008), rng.uniform(0.01, 0.35))
    # 線に 吸いこまれる 風（6k → 900Hz：0.03〜0.29秒）
    w = sweep_noise(rng, 0.26, 6000, 900); m, tm = tt(0.26)
    pf(out, 0.07 * w * ip(tm, [(0, 0), (0.08, 1.0), (0.2, 0.8), (0.26, 0)]), 0.03)
    # 暗闇の 金の 余韻（0.18〜1.67秒）：歌う 鉢の ような 音（ド C5・2.7Hz で うなる）＋ 低い ゴォン（ソ G2）
    a0 = 0.18; m, tm = tt(L - a0 + 0.02); fb = 523.25
    sing = (np.sin(TWO_PI * fb * tm) + 0.85 * np.sin(TWO_PI * (fb + 2.7) * tm + 1.0) + 0.38 * np.sin(TWO_PI * fb * 2.71 * tm + 0.3)
            + 0.3 * np.sin(TWO_PI * (fb * 2.71 + 3.9) * tm) + 0.14 * np.sin(TWO_PI * fb * 5.15 * tm + 2.0))
    gong = np.sin(TWO_PI * 98 * tm) + 0.7 * np.sin(TWO_PI * 99.3 * tm + 0.4) + 0.55 * np.sin(TWO_PI * 196.4 * tm) + 0.4 * np.sin(TWO_PI * 296 * tm) + 0.25 * np.sin(TWO_PI * 402 * tm)
    es = ip(tm, [(0, 0.0), (0.12, 0.55), (0.6, 0.8), (1.0, 1.05), (L - a0 + 0.02, 1.4)])
    pf(out, (0.15 * sing + 0.12 * gong) * es, a0)
    # のぼって いく シュワァァ（1.0〜1.67秒：さかさの シンバルの ような）
    a1 = 1.0; m, tm = tt(L - a1 + 0.02); sh = amb.hp(amb.bp(rng.normal(0, 1, m), 2500, 12000, 2), 3000, 2)
    pf(out, 0.15 * sh / rms(sh) * (tm / (L - a1)) ** 2.0, a1)
    out = chop(out, L)
    # 止めた 瞬間の チッ
    m, tm = tt(0.02); pf(out, 0.1 * amb.bp(rng.normal(0, 1, m), 2000, 8000, 2) * np.exp(-tm / 0.003), L - 0.003)
    return out


# ======================= C 重低音インパクト =======================
def cand_c(rng):
    n, t = tt(2.1); out = np.zeros(n)
    # ズドンッ：低い 打つ 音（110 → 38Hz）を 少し ひずませる（倍音が 出て 電話でも 聞こえる）
    m, tm = tt(0.9); k = np.sin(ph(38 + 72 * np.exp(-tm / 0.045))) * np.minimum(1, tm / 0.0015) * np.exp(-tm / 0.38)
    pf(out, 0.55 * np.tanh(2.4 * k) / np.tanh(2.4), 0.0)
    # ドッ（体の 音）・パキッ（割れる 高い 音）
    m, tm = tt(0.25); pf(out, 0.4 * amb.bp(rng.normal(0, 1, m), 120, 900, 2) * np.minimum(1, tm / 0.002) * np.exp(-tm / 0.06), 0.0)
    m, tm = tt(0.4); sl = np.tanh(3.0 * np.sin(ph(92 + 40 * np.exp(-tm / 0.03)))) * np.minimum(1, tm / 0.002) * np.exp(-tm / 0.11)      # 体の 音（ひずんだ 92Hz：倍音が 300〜1500Hz に）
    pf(out, 0.3 * amb.bp(sl, 250, 1600, 2), 0.0)
    m, tm = tt(0.05); pf(out, 0.3 * amb.hp(rng.normal(0, 1, m), 2500, 2) * np.exp(-tm / 0.007) + 0.16 * np.sin(TWO_PI * 2300 * tm) * np.exp(-tm / 0.005), 0.0)
    # ヒュッ（線と いっしょに 下がる 風：3k → 400Hz・0.02〜0.28秒）
    w = sweep_noise(rng, 0.26, 3000, 400); m, tm = tt(0.26)
    pf(out, 0.06 * w * ip(tm, [(0, 0), (0.06, 1.0), (0.2, 0.7), (0.26, 0)]), 0.02)
    # ゴゴゴ（打った あとの 地鳴り：0.05〜0.65秒）
    m, tm = tt(0.8); r = amb.lp(rng.normal(0, 1, m), 180, 2); r2 = amb.bp(rng.normal(0, 1, m), 180, 700, 2)
    pf(out, (0.5 * r / rms(r) + 0.6 * r2 / rms(r2)) * 0.1 * ip(tm, [(0, 0), (0.04, 1), (0.35, 0.7), (0.8, 0)]), 0.05)
    # 暗闇の 重い うなり（0.3〜1.67秒）：レ・ラ・ラ♯（D1・A1・A♯1）の のこぎりを だんだん 開いて（250 → 1300Hz）大きく
    a0 = 0.3; m, tm = tt(L - a0 + 0.02); fc = 250 * (1300 / 250) ** (tm / (L - a0)); dr = np.zeros(m)
    for f0, a in ((36.71, 1.0), (55.0, 0.8), (58.27, 0.6)):
        dr += a * harm(np.full(m, f0) * (1 + 0.002 * np.sin(TWO_PI * 0.3 * tm)), fc, 120, 1.0, rng, 6000)
    dr = np.tanh(1.6 * dr / np.abs(dr).max()); gr = amb.bp(np.tanh(3.0 * dr), 250, 1600, 2); gr /= rms(gr)      # グォォ（ひずませた 中の 帯：電話でも 聞こえる）
    pf(out, (0.12 * dr + 0.06 * gr) * ip(tm, [(0, 0.2), (0.2, 0.38), (0.8, 0.58), (1.2, 0.85), (L - a0 + 0.02, 1.0)]), a0)
    # 心臓の ドクン…ドクン（0.72秒・1.18秒：2つめが 少し 強い）
    for tb, g in ((0.72, 0.8), (1.18, 1.0)):
        for dt, gg in ((0.0, 1.0), (0.14, 0.7)):
            m, tm = tt(0.25); hb = np.sin(ph(48 + 30 * np.exp(-tm / 0.02))) * np.minimum(1, tm / 0.004) * np.exp(-tm / 0.07)
            hb = np.tanh(2.0 * hb) + 0.25 * amb.bp(rng.normal(0, 1, m), 150, 700, 2) * np.exp(-tm / 0.03) + 0.5 * amb.bp(np.tanh(3 * hb), 300, 1200, 2)      # コッ（中の 帯）
            pf(out, 0.32 * g * gg * hb, tb + dt)
    return chop(out, L, 0.04, True)      # 第4.245版：0.04秒で なめらかに 0 へ（低い うなりでも ボコッと 鳴らない）


CANDS = dict(a=cand_a, b=cand_b, c=cand_c)


def render(only=None):
    """→ { 'a'|'b'|'c': (2, n) の 音 }（大きさは いまの 音と 同じ −17.6 dBA）"""
    rng = np.random.default_rng(2445); out = {}
    for k, fn in CANDS.items():
        x = fn(rng)
        if only and k not in only: continue
        y = amb.place(amb.lp(x, 15000, 2), 0.0, 0.5 * 1.41, 0.03, wet0=0.05)
        if k in ('a', 'c'):      # 第4.245版：切れた あとの 低い ひびき（部屋の こだま）を すぐ 消す ＝ 1.67秒で すっきり（天国・虹の 音と 重ならない）。A は プツンの 余韻（0.03秒）の あとから
            g0 = L + (0.03 if k == 'a' else 0.0); tg = np.arange(y.shape[1]) / SR; y = y * np.where(tg < g0, 1.0, np.exp(-np.maximum(0, tg - g0) / 0.035))
        y = y * 10 ** ((GB - loud.dba(y, SR)) / 20)
        for _ in range(8):      # 山が 高い（火花・低い 音）：山 だけ やわらかく おさえて から もう一度 そろえる（おさまる まで）
            if float(np.abs(y).max()) <= PEAK: break
            a = np.abs(y); top = 0.97 * PEAK; kk = 0.6 * top
            y = np.sign(y) * np.where(a <= kk, a, kk + (top - kk) * np.tanh((a - kk) / (top - kk)))
            y = y * 10 ** ((GB - loud.dba(y, SR)) / 20)
        if k == 'a':      # 第4.245版：はじめの 0.05秒（火花・ドッ）の 山だけ やわらかく（m4a に すると はじめの 山が 3dB ほど とび出す：0.9 → 0.7）
            nn = int(0.05 * SR); a = np.abs(y[:, :nn]); top = 0.45; kk = 0.6 * top
            y[:, :nn] = np.sign(y[:, :nn]) * np.where(a <= kk, a, kk + (top - kk) * np.tanh((a - kk) / (top - kk)))
            y = y * 10 ** ((GB - loud.dba(y, SR)) / 20)
        assert np.abs(y).max() <= PEAK + 1e-6, (k, float(np.abs(y).max()))
        a = np.abs(y).max(0); nz = np.nonzero(a > 1e-4)[0]
        y = y[:, :min(y.shape[1], nz[-1] + int(0.06 * SR))].copy()
        m = min(int(0.02 * SR), y.shape[1]); y[:, -m:] *= np.linspace(1, 0, m)
        out[k] = y
    return out


APP = dict(a='tc_se_gk_pchun2.m4a', c='tc_se_gk_pchun3.m4a')      # 第4.251版（まさちゃん 2026/11/30 00:56「やっぱり激馬熱馬のプチュン音のやつAじゃなくてCにして！」）：C 重低音インパクト → アプリの ファイル
#   （tc/tc_fx.js の GK.sePc・tc/tc_drop.js の gk_pchun3・kisekae/build_fx.py が 的中の 演出の 束の sfx.gkp に）。聞きくらべの ページで 聞いた C と 1バイトも 同じ（同じ 順・同じ 種）
#   第4.245版〜第4.250版は A（tc_se_gk_pchun2.m4a：12:07「Cにして！」→ 12:09「ごめん！やっぱりAにして！」）。A の ファイルは もとの フォルダに 残す（アプリには 入れない：assets_dir.py）・
#   app で 2つ とも 出す（A は 記録：作り直すと 1バイトも 同じ）


if __name__ == '__main__':
    D = sys.argv[1]; os.makedirs(D, exist_ok=True); wav = len(sys.argv) > 2 and sys.argv[2] == 'wav'; app = len(sys.argv) > 2 and sys.argv[2] == 'app'
    tmp = tempfile.mkdtemp()
    if app:      # python3 sfx_pchun_alt.py <出す フォルダ> app … アプリ用の ファイル（第4.251版：tc_se_gk_pchun3.m4a・記録の tc_se_gk_pchun2.m4a）だけ
        for k, y in render(set(APP)).items():
            w = os.path.join(tmp, k + '.wav'); wavfile.write(w, SR, (np.clip(y.T, -1, 1) * 32767).astype(np.int16)); o = os.path.join(D, APP[k])
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', o], check=True)
            print(APP[k], round(y.shape[1] / SR, 2), '秒', 'peak', round(float(np.abs(y).max()), 3), 'dBA', round(loud.dba(y, SR), 1), f'{os.path.getsize(o)} B', flush=True)
        sys.exit(0)
    for k, y in render().items():
        w = os.path.join(D if wav else tmp, f'pchun_{k}.wav'); wavfile.write(w, SR, (np.clip(y.T, -1, 1) * 32767).astype(np.int16))
        o = os.path.join(D, f'pchun_{k}.m4a')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', o], check=True)
        print(k, round(y.shape[1] / SR, 2), '秒', 'peak', round(float(np.abs(y).max()), 3), 'dBA', round(loud.dba(y, SR), 1), f'{os.path.getsize(o)} B', flush=True)
