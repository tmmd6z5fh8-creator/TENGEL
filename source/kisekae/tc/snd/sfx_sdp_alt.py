# 青白い プチュン（極ど的中・チケットの 扉・ルーレットの 高い 方）の 音：テンゲルの オリジナルの 候補 3つ（第4.245版の ための ためし・まさちゃん 2026/11/29 12:07「もう一つの方は！」）
#   いまの 音（sfx_sdp.m4a）は ど的中の 音（kisekae/gen_sfx.py の sfx_fz：ドンッ＋ギュッ↓＋ビーーッ → ブツッ → バチバチッ・ジジッ → ヒュゥン↓ → プツッ）の はじめを 切りだした もの。
#   ここでは 新しく 3つ 作る（ぜんぶ 計算・録音は 使わない）。絵の 流れ（kisekae/gen_fx.py の FZ_HTML・tc/tc_fx.js の PCH）に 合わせる：
#     0秒 白く 光る（横に 流れる ノイズ）→ 0.2秒 水色〜青の 帯 → 0.3秒 青い 画面と 白い 光 → 0.45秒 暗く なって 青白い 横一本の 線（細い 電気）→
#     0.62秒 線が 点に ちぢむ → 0.8秒 真っ暗（光の 粒は 1.02秒 まで）。音も 0.8秒で きれいに 切る（そのあと 扉・爆発・極ど的中の 動画の 音へ）
#   X 青い稲妻：パシャッ（白い 光）＋ サァァッ → ヴォォン（青い 画面の 電気の うなり・0.3秒で ボン）→ チリチリ（線の 細い 電気）→ シュルルッ↑（線が 点に 吸いこまれる）→ 0.8秒で ピッ
#   Y 氷の結晶：キラァン（氷の 鐘）＋ シャララ → ヒュォォ（つめたい 風と やわらかい 和音）→ ピィィン（線の すんだ 音）→ キュッ↑（点に ちぢむ）→ 0.8秒で チン
#   Z デジタルフリーズ：ビビッ（画面が かたまる 電子音）＋ ザザッ → ピロロロ↓（青い 画面の ちらつき）→ ビーーー（走る 線）→ ピュゥン↓（点に ちぢむ）→ 0.8秒で プツ
#   大きさは いまの 音と 同じ（聞こえる 大きさ −24.0 dBA：loud.py）
#   python3 sfx_sdp_alt.py <出す フォルダ> [wav]     … sdp_x.m4a・sdp_y.m4a・sdp_z.m4a（12:24 から p・q・r・s も：低音と 振動）（wav：wav も）
#   python3 sfx_sdp_alt.py <出す フォルダ> app       … アプリ用（まさちゃんが えらんだ 音：第4.245版 Q ガガガ振動 ＝ sfx_sdp2.m4a〈12:36「qで！」〉→
#                                                     第4.246版 P 重低音フリーズ ＝ sfx_sdp3.m4a〈14:24「やっぱり青白プチュンの音、qからpに変更できる？」〉→
#                                                     第4.251版 X 青い稲妻 ＝ sfx_sdp4.m4a〈11/30 01:06「青白プチュン音をpからxに変更して！」〉：3つ とも 出す）
import os, subprocess, sys, tempfile
import numpy as np
from scipy.io import wavfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import amb, loud
from sfx_roulette import modes
from sfx_pchun_alt import tt, ip, ph, rms, chop, pf, sweep_noise, harm, TWO_PI
SR = amb.SR
T_B, T_S, T_W, T_Z, T_D = 0.2, 0.3, 0.45, 0.62, 0.80      # 水色の 帯・青い 画面・線・ちぢみ はじめ・真っ暗（gen_fx.py の FZ_T：B＝0.3・W＝0.45・Z＝0.62 ＋ 0.2秒の 白・0.8秒で 点が 消える）
GB = -24.0                    # 聞こえる 大きさ（いまの sfx_sdp.m4a を loud.py で 測った 数）
GB_PHONE = -24.3              # 電話の スピーカーで 聞こえる 大きさ（250Hz より 下を 切って 測る：いまの 音）
PEAK = 0.7


def crackle(rng, dur, rate, f1, f2, amp=1.0):
    """チリチリ（ばらばらの 小さな パチッ：1秒に rate こ）"""
    m, tm = tt(dur); y = np.zeros(m)
    for t0 in np.sort(rng.uniform(0, dur, int(rate * dur))):
        k, tk = tt(0.006); c = amb.bp(rng.normal(0, 1, k), f1, f2, 2) * np.exp(-tk / 0.0012) * np.minimum(1, tk / 0.0003)
        i = int(t0 * SR); j = min(m, i + k); y[i:j] += c[:j - i] * rng.uniform(0.3, 1.0)
    return amp * y / max(1e-9, np.abs(y).max())


def square(f, harmonics=25):
    """やわらかい 四角い 波（倍音を 足して 作る：電子音）"""
    p = ph(f); y = np.zeros(len(f))
    for k in range(1, 2 * harmonics, 2):
        if (k * f).min() > 15000: break
        y += np.sin(k * p) / k * (k * f < 15000)
    return y


def ending(out, at, fade=0.025):
    return chop(out, at, fade, True)


# ======================= X 青い稲妻 =======================
def cand_x(rng):
    n, t = tt(1.4); out = np.zeros(n)
    # パシャッ（白い 光：とても 短い ザッ ＋ 高い ピキッ ＋ 下がる シュッ）
    m, tm = tt(0.08); pf(out, 0.4 * amb.hp(rng.normal(0, 1, m), 1500, 2) * np.exp(-tm / 0.006) * np.minimum(1, tm / 0.0005), 0.0)
    m, tm = tt(0.12); pf(out, 0.22 * np.sin(TWO_PI * 3600 * tm) * np.exp(-tm / 0.02) * np.minimum(1, tm / 0.0005), 0.0)
    m, tm = tt(0.07); pf(out, 0.25 * np.sin(ph(800 + 1600 * np.exp(-tm / 0.02))) * np.exp(-tm / 0.03) * np.minimum(1, tm / 0.001), 0.003)
    # サァァッ（横に 流れる ノイズ：ゆらぐ 高い ざらざら・0.2秒で 消える）
    m, tm = tt(0.24); fl = amb.lp(np.repeat(rng.uniform(0.2, 1.0, m // 220 + 2), 220)[:m], 90, 1)
    pf(out, 0.16 * amb.bp(rng.normal(0, 1, m), 4000, 10000, 2) * fl * ip(tm, [(0, 1.0), (0.12, 0.7), (0.24, 0.0)]), 0.0)
    # ヴォォン（青い 画面の 電気の うなり：100Hz・12Hz で ふるえる）＋ 0.3秒で ボン
    m, tm = tt(T_W - T_B + 0.11); hm = harm(np.full(m, 100.0), np.full(m, 1500.0), 30, 1.0, rng); hm = amb.bp(hm, 150, 1500, 2); hm /= rms(hm)      # 0.14秒から ふくらむ（白い 光の あとの すきまを うめる）
    pf(out, 0.18 * hm * (1 + 0.25 * np.sin(TWO_PI * 12 * tm)) * ip(tm, [(0, 0.0), (0.06, 0.35), (0.11, 0.6), (0.16, 1.0), (0.31, 0.8), (0.36, 0.0)]), T_B - 0.06)
    m, tm = tt(0.2); pf(out, 0.3 * np.sin(ph(70 + 50 * np.exp(-tm / 0.02))) * np.minimum(1, tm / 0.003) * np.exp(-tm / 0.05), T_S)
    m, tm = tt(0.15); pf(out, 0.12 * amb.bp(rng.normal(0, 1, m), 300, 1500, 2) * np.minimum(1, tm / 0.002) * np.exp(-tm / 0.03), T_S)
    # チリチリ（線の 細い 電気：0.45〜0.66秒）＋ 細い 音（2.2kHz）
    pf(out, 0.28 * crackle(rng, T_Z - T_W + 0.04, 140, 2000, 8000) * ip(np.arange(int((T_Z - T_W + 0.04) * SR)) / SR, [(0, 0.6), (0.1, 1.0), (0.21, 0.4)]), T_W)
    m, tm = tt(T_Z - T_W); pf(out, 0.065 * np.sin(TWO_PI * 2200 * tm) * (1 + 0.3 * np.sin(TWO_PI * 30 * tm)) * ip(tm, [(0, 0.0), (0.02, 1.0), (T_Z - T_W, 1.0)]), T_W)
    # シュルルッ↑（線が 点に 吸いこまれる：2.2k → 5.5kHz・だんだん 小さく）＋ 空気が 吸われる ざらざら
    m, tm = tt(T_D - T_Z); f = 2200 * (5500 / 2200) ** (tm / (T_D - T_Z)) ** 1.5
    pf(out, 0.1 * np.sin(ph(f)) * ip(tm, [(0, 1.0), (0.12, 0.7), (T_D - T_Z, 0.0)]), T_Z)
    w = sweep_noise(rng, T_D - T_Z, 1500, 7000); pf(out, 0.05 * w * ip(tm, [(0, 0.3), (0.1, 1.0), (T_D - T_Z, 0.0)]), T_Z)
    out = ending(out, T_D)
    # 0.8秒で ピッ（点が 消える）
    m, tm = tt(0.03); pf(out, 0.1 * np.sin(TWO_PI * 5500 * tm) * np.exp(-tm / 0.006) * np.minimum(1, tm / 0.0005), T_D - 0.002)
    return out


# ======================= Y 氷の結晶 =======================
def cand_y(rng):
    n, t = tt(1.4); out = np.zeros(n)
    # キラァン（氷の 鐘：ド C7 の まわりの 整数倍 でない 響き）＋ 光る ざらざら
    f0 = 2093.0
    pf(out, 0.2 * modes([f0, f0 * 2.32, f0 * 4.25, f0 * 1.51, f0 * 3.1], [1.0, 0.5, 0.25, 0.4, 0.3], [0.35, 0.18, 0.08, 0.25, 0.12], 1.0, 0.0008), 0.0)
    m, tm = tt(0.1); pf(out, 0.25 * amb.hp(rng.normal(0, 1, m), 6000, 2) * np.exp(-tm / 0.03) * np.minimum(1, tm / 0.0008), 0.0)
    # シャララ（白い 光の 横の すじ：小さな 鈴が 上へ 6つ）
    for i, f in enumerate([2637.0, 3136.0, 3520.0, 4186.0, 4699.0, 5274.0]):
        pf(out, 0.07 * modes([f, f * 2.01], [1.0, 0.25], [0.12, 0.06], 0.4, 0.0008), 0.02 + 0.03 * i)
    # ヒュォォ（つめたい 風：800〜3000Hz・0.2〜0.5秒）＋ やわらかい 和音（ド・ソ：ゆっくり うなる）
    m, tm = tt(T_W - T_B + 0.06); wd = sweep_noise(rng, T_W - T_B + 0.06, 900, 2600, 0.3)
    pf(out, 0.05 * wd * ip(tm, [(0, 0.0), (0.08, 0.8), (0.2, 1.0), (T_W - T_B + 0.06, 0.0)]), T_B)
    pad = np.sin(TWO_PI * 523.25 * tm) + 0.8 * np.sin(TWO_PI * 525.6 * tm) + 0.7 * np.sin(TWO_PI * 784.0 * tm) + 0.5 * np.sin(TWO_PI * 787.1 * tm)
    pf(out, 0.035 * pad * ip(tm, [(0, 0.0), (0.1, 1.0), (0.22, 1.0), (T_W - T_B + 0.06, 0.0)]), T_B)
    # ピィィン（線の すんだ 音：ラ A6 1760Hz・少し ずらした 2本で きらめく）
    m, tm = tt(T_Z - T_W + 0.02); ln = np.sin(TWO_PI * 1760 * tm) + 0.6 * np.sin(TWO_PI * 1766 * tm + 1.0) + 0.2 * np.sin(TWO_PI * 3520 * tm)
    pf(out, 0.09 * ln * ip(tm, [(0, 0.0), (0.012, 1.0), (T_Z - T_W + 0.02, 1.0)]), T_W)
    # キュッ↑（点に ちぢむ：1760 → 3520Hz・小さく）＋ 速く なる 小さな 氷の チッ
    m, tm = tt(T_D - T_Z); f = 1760 * 2 ** ((tm / (T_D - T_Z)) ** 1.4)
    pf(out, 0.1 * (np.sin(ph(f)) + 0.2 * np.sin(2 * ph(f))) * ip(tm, [(0, 1.0), (0.1, 0.65), (T_D - T_Z, 0.0)]), T_Z)
    for j, dt in enumerate([0.0, 0.05, 0.09, 0.12, 0.145, 0.165]):
        fz = 6000 + 400 * j; pf(out, 0.03 * modes([fz], [1.0], [0.015], 0.05, 0.0005), T_Z + dt)
    out = ending(out, T_D)
    # 0.8秒で チン（小さな 鈴）
    pf(out, 0.06 * modes([4186.0, 8372.0], [1.0, 0.2], [0.05, 0.03], 0.2, 0.0006), T_D - 0.002)
    return out


# ======================= Z デジタルフリーズ =======================
def cand_z(rng):
    n, t = tt(1.4); out = np.zeros(n)
    # ビビッ（画面が かたまる：880Hz の 四角い 波を 30回／秒で 切る・0.07秒）＋ ザザッ（あらい デジタルの ざらざら：0.2秒）
    m, tm = tt(0.07); sq = square(np.full(m, 880.0)); gate = (np.sin(TWO_PI * 30 * tm) > -0.3).astype(float); gate = amb.lp(gate, 400, 1)
    pf(out, 0.12 * sq * gate * np.minimum(1, tm / 0.001), 0.0)
    m, tm = tt(0.24); hold = np.repeat(rng.uniform(-1, 1, m // 11 + 2), 11)[:m]      # 4kHz で つかんで はなす ＝ あらい ざらざら
    pf(out, 0.1 * amb.bp(hold, 800, 9000, 2) * ip(tm, [(0, 1.0), (0.12, 0.75), (0.22, 0.35), (0.24, 0.0)]) * np.minimum(1, tm / 0.001), 0.0)
    # ピロロロ↓（青い 画面の ちらつき：四角い 波で 速く 下がる 12音・0.2〜0.44秒）
    notes = [1760, 1480, 1319, 1175, 1047, 988, 880, 784, 698, 659, 587, 523]
    for i, f in enumerate(notes):
        m, tm = tt(0.022); pf(out, 0.06 * square(np.full(m, float(f)), 12) * np.minimum(1, tm / 0.001) * np.minimum(1, (0.022 - tm) / 0.003), T_B + 0.02 * i)
    # ビーーー（走る 線：ミ E6 1318Hz・8Hz で ゆれる）
    m, tm = tt(T_Z - T_W); f = 1318.5 * (1 + 0.006 * np.sin(TWO_PI * 8 * tm))
    pf(out, 0.05 * square(f, 10) * ip(tm, [(0, 0.0), (0.01, 1.0), (T_Z - T_W, 1.0)]), T_W)
    # ピュゥン↓（点に ちぢむ：1318 → 110Hz・だんだん 小さく）
    m, tm = tt(T_D - T_Z); f = 110 + 1208 * np.exp(-tm / 0.05)
    pf(out, 0.06 * square(f, 10) * ip(tm, [(0, 1.0), (0.1, 0.5), (T_D - T_Z, 0.0)]), T_Z)
    out = ending(out, T_D)
    # 0.8秒で プツ（ビットが 切れる 小さな 音）
    m, tm = tt(0.012); pf(out, 0.08 * square(np.full(m, 440.0), 6) * np.minimum(1, tm / 0.0005) * np.exp(-tm / 0.004), T_D - 0.002)
    return out


# ======================= 第4.245版の 2回め（まさちゃん 12:24「青白いプチュン違うやつ何個か出してみて！低音が入ってる方がいいな！あと振動音！」）=======================
#   P 重低音フリーズ：ドゥンッ（重い 一撃）＋ ヴヴヴヴ（画面が ふるえる）→ ブォン（青い 画面）→ 線の 電気の うなり → ドゥゥゥン↓（ちぢむ・もう一度 ふるえる）→ 0.8秒で 真っ暗に ドッ
#   Q ガガガ振動：ズンッ ＋ ガガガガッ（台が ゆれる・だんだん 小さく）→ 深い ブーン ＋ チリチリ → ギュウン↓ ＋ ガガガ（もう一度 ゆれて 止まる）
#   R 地鳴り：ドンッ ＋ ゴゴゴゴ（地鳴りが だんだん 速く ふるえて 大きく）→ ヴォォォ（線の 低い うなり）→ ズゥゥン↓
#   S 電磁バイブ：バチッ ＋ ヴゥゥゥン（電気の ふるえ：0.3秒で 低く）→ ブォン → ヴッ・ヴッ・ヴッ（線が 3回 ふるえる）→ ヴゥゥン↓
#   低い 音は ひずませて 倍音を 出す（電話の 小さい スピーカーでも 聞こえる）
def motor(rng, f, am=None, drive=3.0, rattle=0.25):
    """ヴヴヴヴ（ふるえる モーター）：f（Hz の 列）の ひずんだ 低い 音 ＋ 回る たびの ガタつき（ジジ）。am＝1秒に 何回 ゆれるか"""
    m = len(f); tm = np.arange(m) / SR; p = ph(f * (1 + 0.01 * np.sin(TWO_PI * 7 * tm)))
    core = np.tanh(drive * np.sin(p)) / np.tanh(drive)
    rat = amb.bp(rng.normal(0, 1, m), 700, 3200, 2) * (np.sin(p / 2) > 0)
    up = amb.bp(core, 300, 2000, 2)      # ブブブの 中の 帯（電話でも 聞こえる ふるえ）
    y = core + 0.9 * up / rms(up) * rms(core) + rattle * 1.6 * rat / rms(rat) * rms(core)
    if am: y = y * (0.55 + 0.45 * np.sin(TWO_PI * am * tm))
    return y


def knocks(rng, dur, rate, f=90.0, jitter=0.15, decay=None):
    """ガガガガ（低い コツンと ガタッを 1秒に rate 回）"""
    m, tm = tt(dur); y = np.zeros(m)
    for i in range(int(rate * dur)):
        t0 = (i + rng.uniform(-jitter, jitter)) / rate
        if t0 < 0 or t0 >= dur: continue
        g = decay(t0 / dur) if decay else 1.0
        k, tk = tt(0.06)
        hit = np.sin(ph(f * (1 + 0.8 * np.exp(-tk / 0.006)))) * np.exp(-tk / 0.018) * np.minimum(1, tk / 0.0015)
        rl = amb.bp(rng.normal(0, 1, k), 400, 2500, 2) * np.exp(-tk / 0.006) * np.minimum(1, tk / 0.0008)
        hb = np.tanh(2.2 * hit); hu = amb.bp(np.tanh(4.0 * hit), 250, 1600, 2)      # コツンの 中の 帯（電話でも ガガガが 聞こえる）
        c = (hb + 0.9 * hu / max(1e-9, np.abs(hu).max()) + 0.8 * rl / max(1e-9, np.abs(rl).max())) * g * rng.uniform(0.8, 1.0)
        i0 = int(t0 * SR); j = min(m, i0 + k); y[i0:j] += c[:j - i0]
    return y


def sub_hit(dur, f1, f0, tau_p, tau_a, drive=2.0, att=0.004):
    """ドン（f1 → f0 Hz へ 下がる 低い 一撃・少し ひずませて 倍音）"""
    m, tm = tt(dur); k = np.sin(ph(f0 + (f1 - f0) * np.exp(-tm / tau_p))) * np.minimum(1, tm / att) * np.exp(-tm / tau_a)
    return np.tanh(drive * k) / np.tanh(drive)


def flash(rng, g=0.3):
    """パシッ（白い 光：とても 短い ざらざら）"""
    m, tm = tt(0.08); return g * amb.hp(rng.normal(0, 1, m), 2000, 2) * np.exp(-tm / 0.008) * np.minimum(1, tm / 0.0006)


def cand_p(rng):
    n, t = tt(1.4); out = np.zeros(n)
    pf(out, 0.6 * sub_hit(0.7, 100, 38, 0.04, 0.3), 0.0)
    pf(out, flash(rng), 0.0)
    m, tm = tt(0.38); pf(out, 0.3 * motor(rng, np.full(m, 150.0), 32.0) * ip(tm, [(0, 0.0), (0.01, 1.0), (0.2, 0.8), (0.38, 0.0)]), 0.0)
    m, tm = tt(0.25); bw = harm(np.full(m, 45.0), np.full(m, 900.0), 40, 1.0, rng); bw = np.tanh(1.5 * bw / np.abs(bw).max())
    pf(out, 0.3 * bw * ip(tm, [(0, 0.0), (0.04, 1.0), (0.15, 0.8), (0.25, 0.0)]), T_S - 0.02)
    m, tm = tt(T_Z - T_W + 0.03); hm = amb.bp(harm(np.full(m, 100.0), np.full(m, 1600.0), 30, 1.0, rng), 120, 1600, 2); hm /= rms(hm)
    pf(out, 0.12 * hm * ip(tm, [(0, 0.0), (0.02, 1.0), (T_Z - T_W + 0.03, 0.8)]), T_W)
    pf(out, 0.035 * np.sin(TWO_PI * 2400 * tm) * ip(tm, [(0, 0.0), (0.01, 1.0), (T_Z - T_W + 0.03, 1.0)]), T_W)
    m, tm = tt(T_D - T_Z + 0.02); f = 28 + 52 * np.exp(-tm / 0.07)
    pf(out, 0.45 * np.tanh(2.0 * np.sin(ph(f))) * ip(tm, [(0, 0.6), (0.05, 1.0), (T_D - T_Z + 0.02, 0.4)]), T_Z)
    pf(out, 0.2 * motor(rng, np.full(m, 120.0), 24.0) * ip(tm, [(0, 1.0), (T_D - T_Z + 0.02, 0.0)]), T_Z)
    out = ending(out, T_D, 0.03)
    pf(out, 0.22 * sub_hit(0.25, 70, 40, 0.02, 0.06), T_D - 0.005)      # 真っ暗に なった 所で 小さく ドッ
    return out


def cand_q(rng):
    n, t = tt(1.4); out = np.zeros(n)
    pf(out, 0.45 * sub_hit(0.5, 80, 40, 0.03, 0.2), 0.0)
    pf(out, flash(rng, 0.25), 0.0)
    pf(out, 0.42 * knocks(rng, 0.42, 28, 85.0, 0.1, lambda x: (1 - x) ** 0.8), 0.0)
    m, tm = tt(T_Z - T_S + 0.02); d = harm(np.full(m, 55.0), np.full(m, 1200.0), 40, 1.0, rng); d = np.tanh(1.8 * d / np.abs(d).max())
    pf(out, 0.25 * d * ip(tm, [(0, 0.0), (0.05, 0.8), (0.15, 1.0), (T_Z - T_S + 0.02, 0.9)]), T_S)
    pf(out, 0.14 * crackle(rng, T_Z - T_W, 120, 1500, 6000), T_W)
    m, tm = tt(T_D - T_Z + 0.02); f = 40 + 120 * np.exp(-tm / 0.06)
    pf(out, 0.35 * np.tanh(2.0 * np.sin(ph(f))) * ip(tm, [(0, 1.0), (T_D - T_Z + 0.02, 0.3)]), T_Z)
    pf(out, 0.36 * knocks(rng, T_D - T_Z, 30, 75.0, 0.08, lambda x: 1 - 0.7 * x), T_Z)
    return ending(out, T_D, 0.03)


def cand_r(rng):
    n, t = tt(1.4); out = np.zeros(n)
    pf(out, 0.5 * sub_hit(0.8, 90, 33, 0.05, 0.35), 0.0)
    pf(out, flash(rng, 0.22), 0.0)
    m, tm = tt(T_D + 0.02); rn = amb.lp(rng.normal(0, 1, m), 220, 2); rn /= rms(rn); mid = amb.bp(rng.normal(0, 1, m), 220, 900, 2); mid /= rms(mid)
    trem = 0.55 + 0.45 * np.sin(ph(9 + 5 * tm))      # 地鳴りの ふるえ：9 → 13回／秒（だんだん 速く）
    pf(out, (0.22 * rn + 0.16 * mid) * trem * ip(tm, [(0, 0.3), (0.1, 0.6), (0.45, 0.85), (0.7, 1.0), (T_D + 0.02, 1.0)]), 0.0)
    m, tm = tt(T_D - T_W + 0.02); v = harm(np.full(m, 41.2), np.full(m, 1400.0), 40, 1.0, rng) + harm(np.full(m, 43.65), np.full(m, 1400.0), 40, 1.0, rng)
    vb, vl = amb.bp(v, 150, 1400, 2), amb.lp(v, 150, 2)
    pf(out, 0.12 * (vb / rms(vb) + 0.4 * vl / rms(vl)) * ip(tm, [(0, 0.0), (0.04, 1.0), (T_D - T_W + 0.02, 1.0)]), T_W)
    m, tm = tt(T_Z - T_W); pf(out, 0.03 * np.sin(TWO_PI * 3000 * tm) * ip(tm, [(0, 0.0), (0.01, 1.0), (T_Z - T_W, 1.0)]), T_W)
    m, tm = tt(T_D - T_Z + 0.02); f = 30 + 70 * np.exp(-tm / 0.05)
    pf(out, 0.35 * np.tanh(2.0 * np.sin(ph(f))) * ip(tm, [(0, 0.7), (0.04, 1.0), (T_D - T_Z + 0.02, 0.5)]), T_Z)
    return ending(out, T_D, 0.03)


def cand_s(rng):
    n, t = tt(1.4); out = np.zeros(n)
    for i, t0 in enumerate((0.0, 0.012, 0.03)):
        pf(out, flash(rng, 0.25 * (0.75 ** i)), t0)
    pf(out, 0.4 * sub_hit(0.4, 90, 45, 0.03, 0.12), 0.0)
    m, tm = tt(T_W + 0.02); f = np.where(tm < T_S, 120.0, 120.0 - 30.0 * np.minimum(1, (tm - T_S) / 0.08))
    pf(out, 0.3 * motor(rng, f, 40.0, 3.5, 0.35) * ip(tm, [(0, 0.0), (0.01, 1.0), (0.3, 0.9), (T_W + 0.02, 0.55)]), 0.0)
    m, tm = tt(0.25); bw = harm(np.full(m, 45.0), np.full(m, 900.0), 40, 1.0, rng); bw = np.tanh(1.5 * bw / np.abs(bw).max())
    pf(out, 0.26 * bw * ip(tm, [(0, 0.0), (0.04, 1.0), (0.15, 0.7), (0.25, 0.0)]), T_S - 0.02)
    for tb in (0.47, 0.52, 0.57):      # ヴッ・ヴッ・ヴッ（線が 3回 ふるえる）
        m, tm = tt(0.04); pf(out, 0.36 * motor(rng, np.full(m, 140.0), None, 3.5, 0.35) * np.sin(np.pi * np.minimum(1, tm / 0.04)) ** 0.6, tb)
    m, tm = tt(T_Z - T_W); pf(out, 0.03 * np.sin(TWO_PI * 2800 * tm) * ip(tm, [(0, 0.0), (0.01, 1.0), (T_Z - T_W, 1.0)]), T_W)
    m, tm = tt(T_D - T_Z + 0.02); f = 40 + 80 * np.exp(-tm / 0.06)
    pf(out, 0.3 * motor(rng, f, 30.0, 3.0, 0.3) * ip(tm, [(0, 1.0), (T_D - T_Z + 0.02, 0.2)]), T_Z)
    return ending(out, T_D, 0.03)


CANDS = dict(x=cand_x, y=cand_y, z=cand_z, p=cand_p, q=cand_q, r=cand_r, s=cand_s)


def render(only=None):
    rng = np.random.default_rng(1245); out = {}
    for k, fn in CANDS.items():
        x = fn(rng)
        if only and k not in only: continue
        y = amb.place(amb.lp(x, 15000, 2), 0.0, 0.5 * 1.41, 0.03, wet0=0.05)
        g0 = T_D + 0.03; tg = np.arange(y.shape[1]) / SR; y = y * np.where(tg < g0, 1.0, np.exp(-np.maximum(0, tg - g0) / 0.035))      # 切れた あとの ひびきは すぐ 消す
        y = y * 10 ** ((GB - loud.dba(y, SR)) / 20)
        for _ in range(8):
            if float(np.abs(y).max()) <= PEAK: break
            a = np.abs(y); top = 0.97 * PEAK; kk = 0.6 * top
            y = np.sign(y) * np.where(a <= kk, a, kk + (top - kk) * np.tanh((a - kk) / (top - kk)))
            y = y * 10 ** ((GB - loud.dba(y, SR)) / 20)
        if k in ('p', 'q', 'r', 's'):      # 低い 音が 強い：電話の スピーカーで 聞こえる 大きさ（250Hz より 上）を いまの 音に そろえる（イヤホンでは 低い 音の ぶん 重く 聞こえる）
            phone = lambda v: loud.dba(amb.hp(amb.hp(loud.mono(v), 250, 2), 250, 2), SR)
            for _ in range(10):
                y = y * 10 ** ((GB_PHONE - phone(y)) / 20)
                nn = int(0.05 * SR); a = np.abs(y[:, :nn]); top = 0.45; kk = 0.6 * top      # はじめの 0.05秒の 山を やわらかく（m4a に すると とび出す）
                y[:, :nn] = np.sign(y[:, :nn]) * np.where(a <= kk, a, kk + (top - kk) * np.tanh((a - kk) / (top - kk)))
                a = np.abs(y); top = 0.58; kk = 0.6 * top
                y = np.sign(y) * np.where(a <= kk, a, kk + (top - kk) * np.tanh((a - kk) / (top - kk)))
                if abs(phone(y) - GB_PHONE) < 0.1 and float(np.abs(y).max()) <= 0.6: break
        assert np.abs(y).max() <= PEAK + 1e-6, (k, float(np.abs(y).max()))
        a = np.abs(y).max(0); nz = np.nonzero(a > 1e-4)[0]
        y = y[:, :min(y.shape[1], nz[-1] + int(0.06 * SR))].copy()
        m = min(int(0.02 * SR), y.shape[1]); y[:, -m:] *= np.linspace(1, 0, m)
        out[k] = y
    return out


APP = dict(q='sfx_sdp2.m4a', p='sfx_sdp3.m4a', x='sfx_sdp4.m4a')      # まさちゃんが えらんだ 音 → アプリの ファイル（的中の 演出の 音：kisekae/build_fx.py の SFX['sdp']・tc/tc_fx.js・tc/tc_app.js）
#   第4.245版：Q（12:36「qで！」）＝ sfx_sdp2.m4a → 第4.246版：P（14:24「qからpに」）＝ sfx_sdp3.m4a
#   → 第4.251版：X 青い稲妻（まさちゃん 2026/11/30 01:06「青白プチュン音をpからxに変更して！」）＝ sfx_sdp4.m4a（いま アプリで 鳴らす もの。sfx_sdp2・sfx_sdp3 は もとの フォルダに 残す：記録）


if __name__ == '__main__':
    D = sys.argv[1]; os.makedirs(D, exist_ok=True); wav = len(sys.argv) > 2 and sys.argv[2] == 'wav'; app = len(sys.argv) > 2 and sys.argv[2] == 'app'
    tmp = tempfile.mkdtemp()
    if app:      # python3 sfx_sdp_alt.py <出す フォルダ> app … アプリ用の ファイル（sfx_sdp2.m4a・sfx_sdp3.m4a・sfx_sdp4.m4a）だけ
        for k, y in render(set(APP)).items():
            w = os.path.join(tmp, k + '.wav'); wavfile.write(w, SR, (np.clip(y.T, -1, 1) * 32767).astype(np.int16)); o = os.path.join(D, APP[k])
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', o], check=True)
            z = loud.read(o)
            print(APP[k], round(y.shape[1] / SR, 2), '秒', 'peak', round(float(np.abs(y).max()), 3), 'm4a peak', round(float(np.abs(z).max()), 3), 'dBA', round(loud.dba(y, SR), 1), f'{os.path.getsize(o)} B', flush=True)
        sys.exit(0)
    for k, y in render().items():
        w = os.path.join(D if wav else tmp, f'sdp_{k}.wav'); wavfile.write(w, SR, (np.clip(y.T, -1, 1) * 32767).astype(np.int16))
        o = os.path.join(D, f'sdp_{k}.m4a')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', o], check=True)
        z = loud.read(o)
        print(k, round(y.shape[1] / SR, 2), '秒', 'peak', round(float(np.abs(y).max()), 3), 'm4a peak', round(float(np.abs(z).max()), 3), 'dBA', round(loud.dba(y, SR), 1), f'{os.path.getsize(o)} B', flush=True)
