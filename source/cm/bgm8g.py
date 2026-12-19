# CM第8弾 35秒版 第6版（35.2秒）の BGM と 効果音：150BPM・Aマイナー・48kHz ステレオ → /tmp/cm8g/bgm8g.wav（cm8g.html と 同じ 時刻）
#   第6版（12/19 12:05「BGMは最初の方がいい！」）：第4版までの 曲（bgm8e.py：オクターブの ベース・オフビートの コード・サビの メロディ）に もどして、
#   新しい 場面の 順番（的中演出 → 結果ボード → レースデータ → フィギュア → 推し馬 → 教科書 → 更に！ → お世話 → カードバトル → 全く新しい 競馬アプリ！ → TENGER Ⅲ）に 組み直した
#   効果音は 第3版の 時刻で 書いて、put が T4（→ 第4版）と V6（→ 第6版：場面ごとに 動かす）で うつす。曲（リズム・ベース・コード・メロディ）は 第6版の 時刻で 置く
#   音色の 道具は bgm8e.py と 同じ（ここに 写した）
import os
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000; DUR = 35.2; N = int(SR * DUR)
BEAT = 0.4; BAR = 1.6
rng = np.random.default_rng(20261217)
OUT = os.environ.get('OUT', '/tmp/cm8g/bgm8g.wav')
NOTE = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}


def hz(n):
    return 440.0 * 2 ** ((12 * (int(n[-1]) + 1) + NOTE[n[:-1]] - 69) / 12)


def tt(n):
    return np.arange(n) / SR


def bus():
    return np.zeros((N, 2))


def stereo(x, pan=0.0):
    if x.ndim == 2:
        return x
    a = (pan + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], 1) * np.sqrt(2)


def put(b, t0, x, g=1.0, pan=0.0):
    x = stereo(x, pan); i0 = int(round(t0 * SR))
    if i0 < 0:
        x = x[-i0:]; i0 = 0
    n = min(len(x), N - i0)
    if n > 0:
        b[i0:i0 + n] += g * x[:n]


def filt(x, kind, f, order=2):
    return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x, axis=0)


def ramp(y, a=0.003, r=0.01):
    na, nr = max(1, int(a * SR)), max(1, int(r * SR)); y = y.copy()
    ea, er = np.linspace(0, 1, na), np.linspace(1, 0, nr)
    if y.ndim == 2:
        ea, er = ea[:, None], er[:, None]
    y[:na] *= ea; y[-nr:] *= er
    return y


def saw(f, n, ph0=0.0):
    f = np.broadcast_to(np.asarray(f, float), (n,))
    dt = f / SR; ph = (ph0 + np.cumsum(dt) - dt[0]) % 1.0
    y = 2 * ph - 1
    m = ph < dt; x = ph[m] / dt[m]; y[m] -= x + x - x * x - 1
    m = ph > 1 - dt; x = (ph[m] - 1) / dt[m]; y[m] -= x * x + x + x + 1
    return y


def square(f, n, ph0=0.0):
    return 0.5 * (saw(f, n, ph0) - saw(f, n, (ph0 + 0.5) % 1))


def svf_bp(x, fc, q):
    g = np.tan(np.pi * np.minimum(fc, SR * 0.45) / SR); k = 1 / q
    ic1 = ic2 = 0.0; out = np.empty_like(x)
    for i in range(len(x)):
        gi = g[i]; a1 = 1 / (1 + gi * (gi + k)); a2 = gi * a1; a3 = gi * a2
        v3 = x[i] - ic2; v1 = a1 * ic1 + a2 * v3; v2 = ic2 + a2 * ic1 + a3 * v3
        ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2; out[i] = v1
    return out


# ================= 音色 =================
def kick(big=False):
    n = int((0.9 if big else 0.36) * SR); t = tt(n)
    f = 48 + 135 * np.exp(-t / 0.028)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (0.3 if big else 0.13))
    click = filt(rng.standard_normal(n), 'highpass', 2000) * np.exp(-t / 0.002) * 0.45
    return ramp(np.tanh(2.2 * (body + click)) / np.tanh(2.2), 0.0005, 0.02)


def snare(v=1.0):
    n = int(0.25 * SR); t = tt(n)
    tone = (np.sin(2 * np.pi * 185 * t) + 0.5 * np.sin(2 * np.pi * 330 * t)) * np.exp(-t / 0.045)
    nz = filt(rng.standard_normal(n), 'bandpass', [1200, 8000]) * np.exp(-t / 0.075)
    nz2 = filt(rng.standard_normal(n), 'bandpass', [1200, 8000]) * np.exp(-t / 0.075)
    return ramp(np.stack([0.55 * tone + 0.8 * nz, 0.55 * tone + 0.8 * nz2], 1) * v, 0.0005, 0.02)


def hat(open_=False, v=1.0):
    n = int((0.28 if open_ else 0.05) * SR); t = tt(n)
    y = filt(rng.standard_normal(n), 'highpass', 7500) * np.exp(-t / (0.09 if open_ else 0.012))
    return ramp(y * v, 0.0005, 0.01)


def crash(length=2.4, tau=0.8, rev=False):
    n = int(length * SR); t = tt(n); ys = []
    for _ in range(2):
        y = filt(rng.standard_normal(n), 'highpass', 4000) * 0.8
        for f in (3150, 4230, 5470, 6810, 8230, 9670):
            y += 0.06 * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28))
        ys.append(y * np.exp(-t / tau))
    y = np.stack(ys, 1)
    if rev:
        y = y[::-1]
    return ramp(y, 0.001 if not rev else 0.05, 0.05 if not rev else 0.004)


def boom(length=1.4, f0=34, f1=70, tau=0.45):
    n = int(length * SR); t = tt(n); f = f0 + f1 * np.exp(-t / 0.1)
    return ramp(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / tau), 0.001, 0.05)


def supersaw(f, n, voices=7, spread=0.22, ph=None):
    y = np.zeros((n, 2))
    for i in range(voices):
        d = (i - (voices - 1) / 2) / ((voices - 1) / 2) * spread   # 半音単位
        pan = (i - (voices - 1) / 2) / ((voices - 1) / 2) * 0.8
        y += stereo(saw(f * 2 ** (d / 12), n, rng.uniform()), pan)
    return y / np.sqrt(voices)


def stab(notes, length=0.18, bright=3200, g=0.3):
    """オフビートのシンセのコード（ユーロビート風）"""
    n = int((length + 0.08) * SR); t = tt(n); y = np.zeros((n, 2))
    for nt in notes:
        y += supersaw(hz(nt), n, 5, 0.18)
    dark, br = filt(y, 'lowpass', 900), filt(y, 'lowpass', bright)
    fe = np.exp(-t / 0.07)[:, None]
    y = dark * (1 - fe) + br * fe
    env = np.interp(t, [0, 0.004, length, length + 0.08], [0, 1, 0.55, 0])[:, None]
    return y * env * g


def brass(notes, length=0.5, g=0.35, attack=0.012):
    """ブラス（ヒット・ファンファーレ）"""
    n = int((length + 0.25) * SR); t = tt(n); y = np.zeros((n, 2))
    for nt in notes:
        f = hz(nt) * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * t) * np.clip((t - 0.12) / 0.2, 0, 1))
        y += stereo(saw(f, n, rng.uniform()), rng.uniform(-0.5, 0.5)) + 0.5 * stereo(saw(f * 1.004, n, rng.uniform()), rng.uniform(-0.6, 0.6))
    dark, br = filt(y, 'lowpass', 700), filt(y, 'lowpass', 4200)
    fe = np.clip(np.interp(t, [0, attack + 0.02, 0.25, length], [0.2, 1, 0.65, 0.5]), 0, 1)[:, None]
    y = dark * (1 - fe) + br * fe
    env = np.interp(t, [0, attack, 0.12, length, length + 0.25], [0, 1, 0.8, 0.7, 0])[:, None]
    return y * env * g / max(1, len(notes)) ** 0.5


def orch_hit(notes, g=1.0):
    """オーケストラヒット：ブラス＋弦っぽい雑音＋ティンパニの低音"""
    n = int(1.2 * SR); t = tt(n)
    y = brass(notes, 0.18, 0.9, 0.003)[:n]
    if len(y) < n:
        y = np.vstack([y, np.zeros((n - len(y), 2))])
    nz = filt(rng.standard_normal((n, 2)), 'bandpass', [400, 5000]) * np.exp(-t / 0.06)[:, None] * 0.35
    low = stereo(np.sin(2 * np.pi * np.cumsum(hz(notes[0]) / 2 * (1 + 0.6 * np.exp(-t / 0.03))) / SR) * np.exp(-t / 0.25)) * 0.5
    return ramp((y + nz + low) * g, 0.0008, 0.05)


def pluck(f, length=0.25, bright=2.4, tau=0.12):
    n = int(length * SR); t = tt(n); idx = bright * np.exp(-t / 0.04)
    return ramp(np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t)) * np.exp(-t / tau), 0.002, 0.03)


def bell(f, length=1.2, tau=0.4, idx=1.6):
    n = int(length * SR); t = tt(n); I = idx * np.exp(-t / 0.3)
    y = np.sin(2 * np.pi * f * t + I * np.sin(2 * np.pi * f * 3.5 * t)) * np.exp(-t / tau)
    y += 0.25 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / (tau * 0.4))
    return ramp(y, 0.002, 0.06)


def lead_note(f, length, g=0.3):
    n = int((length + 0.12) * SR); t = tt(n)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 6 * t) * np.clip((t - 0.1) / 0.15, 0, 1)
    y = supersaw(f * vib, n, 7, 0.16) + 0.6 * stereo(square(f * vib, n))
    y = filt(y, 'lowpass', 5200)
    env = np.interp(t, [0, 0.006, 0.08, length, length + 0.12], [0, 1, 0.85, 0.8, 0])[:, None]
    return y * env * g


def bass_note(f, length=0.18):
    n = int((length + 0.02) * SR); t = tt(n)
    y = 0.6 * saw(f, n) + 0.4 * square(f, n)
    br, dk = filt(y, 'lowpass', 1600), filt(y, 'lowpass', 500)
    fe = np.exp(-t / 0.05); y = dk * (1 - fe) + br * fe
    y += 0.5 * np.sin(2 * np.pi * f * t) * (f < 120)
    env = np.interp(t, [0, 0.003, 0.05, length, length + 0.02], [0, 1, 0.8, 0.7, 0])
    return y * env


def whoosh(length=0.6, f0=450, f1=5500, peak=0.62, pan0=-0.8, pan1=0.8):
    n = int(length * SR); t = tt(n); u = t / length
    fc = np.where(u < peak, f0 * (f1 / f0) ** (u / peak), f1 * 0.35 ** ((u - peak) / (1 - peak)))
    y = svf_bp(rng.standard_normal(n), fc, 1.4)
    env = np.where(u < peak, (u / peak) ** 2, (1 - (u - peak) / (1 - peak)) ** 1.6)
    pan = pan0 + (pan1 - pan0) * u; a = (pan + 1) * np.pi / 4
    return ramp(np.stack([y * env * np.cos(a), y * env * np.sin(a)], 1) * np.sqrt(2), 0.005, 0.02)


def riser(length, f0=250, f1=7000):
    n = int(length * SR); t = tt(n); u = t / length
    y = svf_bp(rng.standard_normal(n), f0 * (f1 / f0) ** u, 2.0) * 0.7
    y += 0.16 * np.sin(2 * np.pi * np.cumsum(220 * 2 ** (2.5 * u)) / SR)
    return ramp(y * u ** 2, 0.01, 0.02)


def kyuin(length=0.55, f0=650, f1=2900):
    """スロットの『キュイン』っぽい上昇音（オリジナル）"""
    n = int((length + 0.45) * SR); t = tt(n); u = np.clip(t / length, 0, 1)
    f = f0 * (f1 / f0) ** (u ** 0.7) * (1 + 0.012 * np.sin(2 * np.pi * 14 * t) * (t > length))
    y = np.zeros((n, 2))
    for det, pan in ((0, 0), (0.006, -0.7), (-0.006, 0.7)):
        ph = 2 * np.pi * np.cumsum(f * (1 + det)) / SR
        y += stereo(np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * square(f * (1 + det), n), pan)
    env = np.interp(t, [0, 0.03, length, length + 0.45], [0, 1, 1, 0])[:, None]
    return ramp(y * env * 0.33, 0.002, 0.05)


def tap():
    n = int(0.08 * SR); t = tt(n)
    y = np.sin(2 * np.pi * 1900 * t) * np.exp(-t / 0.008) + 0.6 * np.sin(2 * np.pi * 640 * t) * np.exp(-t / 0.02)
    return ramp(y, 0.0005, 0.01)


def thunder(length=1.4):
    n = int(length * SR); t = tt(n)
    crack = filt(rng.standard_normal(n), 'highpass', 1500) * np.exp(-t / 0.05) * (1 + 0.8 * (rng.random(n) > 0.995))
    rumble = filt(rng.standard_normal(n), 'lowpass', 180) * np.exp(-t / 0.55) * 3.0
    return ramp(np.stack([crack + rumble, filt(rng.standard_normal(n), 'highpass', 1500) * np.exp(-t / 0.05) + rumble], 1) * 0.5, 0.001, 0.05)


def reel_tick():
    n = int(0.012 * SR); t = tt(n)
    return ramp(filt(rng.standard_normal(n), 'bandpass', [2000, 5000]) * np.exp(-t / 0.0025) + 0.4 * np.sin(2 * np.pi * 900 * t) * np.exp(-t / 0.003), 0.0002, 0.002)


def reel_stop():
    n = int(0.5 * SR); t = tt(n)
    thump = np.sin(2 * np.pi * np.cumsum(60 + 110 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.07)
    click = filt(rng.standard_normal(n), 'highpass', 2500) * np.exp(-t / 0.004) * 0.6
    ring = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((1180, .25), (2330, .18), (3710, .12))) * np.exp(-t / 0.12)
    return ramp(thump + click + ring, 0.0005, 0.05)


def beep(f, length=0.03):
    n = int(length * SR)
    return ramp(square(f, n) * 0.6, 0.001, 0.006)


# ================= 曲の流れ =================
DR, BS, CH, LD, FX, SEND = bus(), bus(), bus(), bus(), bus(), bus()
kicks = []
CHORD = {
    'Am': (['A3', 'C4', 'E4'], 'A1'), 'F': (['F3', 'A3', 'C4'], 'F1'), 'G': (['G3', 'B3', 'D4'], 'G1'), 'Em': (['E3', 'G3', 'B3'], 'E1'),
    'E': (['E3', 'G#3', 'B3'], 'E1'), 'A': (['A3', 'C#4', 'E4'], 'A1'),
}
def wav(path):
    from scipy.io import wavfile as _w
    sr, x = _w.read(path); x = x.astype(np.float64) / 32768.0
    return x if x.ndim == 2 else np.stack([x, x], 1)


# ---- 第4版：第3版の 時刻を うつす（7.6〜11.1 は すてる・11.1 から 後ろは 1.9秒 前へ）。新しい 7.6〜9.2 は RAW で そのまま 置く ----
CUT0, CUT1, SHIFT = 7.6, 11.1, 1.9
RAW = False
def T4(t):
    if t < CUT0: return t
    if t < CUT1: return None
    return t - SHIFT
_put0 = put
def put(b, t0, x, g=1.0, pan=0.0):
    t = t0 if RAW else T4(t0)
    if t is not None: _put0(b, t, x, g, pan)


# ---- 第8弾の 時刻 → 第3版の 時刻（cm8d.html の SEG と 同じ）----
def M(t):
    if 1.6 <= t < 4.8: return 2.4 + (t - 1.6) * 1.25
    if 4.8 <= t < 6.0: return 6.4 + (t - 4.8)
    if 9.6 <= t < 10.45: return 17.1 + (t - 9.6) * 1.2 / 0.85
    if 12.0 <= t <= 13.6: return t + 11.1
    if t >= 15.2: return t + 11.5
    raise ValueError(t)


SFXD = '/tmp/cm8c/sfx/'
APP = {k: wav(SFXD + k + '.wav') for k in ('tc_se_dp_umb6', 'tc_se_dp_umb5', 'tc_se_gk_pchun3', 'tc_se_dp_peg1', 'tc_se_dp_peg2', 'tc_se_dp_peg3', 'tc_se_dp_cup',
                                         'tc_se_token', 'tc_se_dedeen', 'tc_se_sh_shot', 'tc_se_sh_break', 'tc_se_zoomin',
                                         'cb_se_flip', 'cb_se_win', 'cb_se_fanfare', 'cb_se_coin', 'cb_se_magic')}
MUTE = []      # 音楽を 止める 間（効果音は 鳴らす）

PLAN = []
def seg(t0, t1, ch):
    PLAN.append((t0, t1, ch))


def chord_at(t):
    for a, b, c in PLAN:
        if a <= t < b - 1e-9:
            return c
    return None


def pad(notes, t0, length, g=0.16):
    n = int((length + 0.4) * SR); tt_ = tt(n); y = np.zeros((n, 2))
    for nt in notes:
        y += supersaw(hz(nt), n, 7, 0.2)
    y = filt(y, 'lowpass', 2600) * np.interp(tt_, [0, 0.05, length, length + 0.4], [0, 1, 0.9, 0])[:, None]
    put(CH, t0, y, g)


def groove(t0, t1, hats16=True, kick_on=True, clap=True, offhat=True, g=1.0):
    nb = int(round((t1 - t0) / BEAT))
    for j in range(nb):
        tb = t0 + BEAT * j
        if kick_on:
            kicks.append(tb); put(DR, tb, kick(), 0.95 * g)
        if clap and j % 2 == 1:
            put(DR, tb, snare(), 0.75 * g); put(SEND, tb, snare(), 0.18)
        if offhat:
            put(DR, tb + BEAT / 2, hat(True, 0.9), 0.28 * g, 0.2)
        if hats16:
            for k, d in enumerate((0.0, 0.1, 0.3)):
                put(DR, tb + d, hat(v=0.6 if k else 0.8), 0.22 * g, (-0.3, 0.3, -0.2)[k])


def coin_jingle(t0, g=0.11, notes=('A5', 'C#6', 'E6', 'A6', 'C#7', 'E7', 'A7')):
    for i, nt in enumerate(notes):
        put(FX, t0 + 0.045 * i + rng.uniform(0, 0.01), bell(hz(nt), 0.7, 0.2, 1.4), g * (0.8 + 0.4 * rng.random()), rng.uniform(-0.6, 0.6))


def whoosh_at(tc, length=0.55, g=0.32, **kw):
    put(FX, tc - 0.62 * length, whoosh(length, **kw), g)


def big_hit(t0, notes, g=1.0, thunder_=True):
    put(DR, t0, kick(True), 1.0 * g); put(DR, t0, boom(1.4), 0.85 * g); put(DR, t0, crash(2.4, 0.85), 0.5 * g)
    put(FX, t0, orch_hit(notes), 0.9 * g); put(SEND, t0, orch_hit(notes), 0.28 * g)
    if thunder_:
        put(FX, t0 - 0.02, thunder(1.2), 0.45 * g)


def roll(t0, n=8, gap=0.05, g=0.55):
    for k in range(n):
        put(DR, t0 + gap * k, snare(0.3 + 0.7 * k / n), g, (-0.25, 0.25)[k % 2])


def glass(length=1.1, seed=1):      # ガラスが 割れる：はじける ノイズ ＋ たくさんの 小さな かけらの チリン
    r = np.random.default_rng(seed); n = int(length * SR); t = tt(n); y = np.zeros((n, 2))
    nz = r.standard_normal((n, 2)); y += filt(nz, 'highpass', 2500) * (np.exp(-t / 0.05) * 0.9 + np.exp(-t / 0.28) * 0.25)[:, None]
    y += filt(nz, 'bandpass' if False else 'highpass', 5000) * (np.exp(-t / 0.5) * 0.12)[:, None]
    for k in range(46):
        t0 = 0.004 + (r.random() ** 1.7) * (length * 0.85); f = r.uniform(2600, 9000); m = int(r.uniform(0.03, 0.12) * SR); i0 = int(t0 * SR)
        if i0 + m >= n: continue
        tk = tt(m); tone = np.sin(2 * np.pi * f * tk) * np.exp(-tk / r.uniform(0.012, 0.04)) * r.uniform(0.15, 0.5) * (1 - t0 / length)
        p = r.uniform(-0.8, 0.8); y[i0:i0 + m, 0] += tone * (1 - p) / 2 * 1.4; y[i0:i0 + m, 1] += tone * (1 + p) / 2 * 1.4
    return y


def zap_s(length=0.22, seed=3):     # 雷の パチパチ（小さく）
    r = np.random.default_rng(seed); n = int(length * SR); t = tt(n); y = np.zeros((n, 2))
    for k in range(14):
        i0 = int(r.uniform(0, length * 0.8) * SR); m = int(r.uniform(0.004, 0.012) * SR)
        if i0 + m >= n: continue
        burst = r.standard_normal((m, 2)) * np.exp(-tt(m) / 0.004)[:, None] * r.uniform(0.3, 1.0); y[i0:i0 + m] += burst
    return filt(y, 'highpass', 1800) * np.exp(-t / 0.12)[:, None]



# ================= 第6版：第4版の 時刻 → 第6版の 時刻（cm8g.html の SEG と 同じ）=================
#   効果音は 第3版の 時刻で 書いて、put が T4（→ 第4版）と V6（→ 第6版：場面ごとに 動かす）で うつす。曲は 第6版の 時刻で そのまま 置く（RAW）
V6B = [(0.0, 9.2, 0.0),          # はじめ・自動判定・予約・的中演出
       (9.2, 15.2, 10.8),        # お世話の 抽選（→ 20.0〜26.0）
       (15.2, 21.2, 10.8),       # カードバトル（→ 26.0〜32.0）
       (21.2, 22.8, -12.0),      # 結果ボード（→ 9.2〜10.8）
       (22.8, 24.8, -10.0),      # 思い出フィギュア（→ 12.8〜14.8）
       (24.8, 26.4, -10.0),      # 推し馬（→ 14.8〜16.4）
       (26.4, 28.4, -15.6),      # レースのデータ（→ 10.8〜12.8）
       (28.4, 31.2, -12.0)]      # 初心者から・教科書（→ 16.4〜19.2）。前の おわり（31.2〜）は 使わない


def V6(t):
    for a, b, d in V6B:
        if a <= t < b:
            return t + d
    return None


def MAP(t):
    t4 = T4(t)
    return None if t4 is None else V6(t4)


def put(b, t0, x, g=1.0, pan=0.0):
    t = t0 if RAW else MAP(t0)
    if t is not None:
        _put0(b, t, x, g, pan)


def whoosh_at(tc, length=0.55, g=0.32, **kw):      # 場面の 頭（tc）で うつす（前に はみ出す 分は うつした 後で 引く）
    t = tc if RAW else MAP(tc)
    if t is not None:
        _put0(FX, t - 0.62 * length, whoosh(length, **kw), g)


# ================= 和音の 流れ（第6版の 時刻）=================
def seg(t0, t1, ch):      # 時刻は 小数 4けたに そろえる（0.8 を 足して いく と すき間が できない ように）
    PLAN.append((round(t0, 4), round(t1, 4), ch))


def chord_at(t):
    for a, b, c in PLAN:
        if a - 1e-6 <= t < b - 1e-6:
            return c
    return None


for a, ch in ((2.4, 'Am'), (3.2, 'F'), (4.0, 'G'), (4.8, 'E'), (5.6, 'Am')): seg(a, a + 0.8, ch)            # 自動判定
seg(6.4, 7.2, 'F'); seg(7.2, 7.6, 'G')                                                                       # 予約 → PUSH
for k, ch in enumerate(['F', 'G', 'Em', 'Am', 'F', 'G', 'Am', 'E']):                                         # サビ（結果ボード・レースデータ・フィギュア・推し馬）
    seg(9.2 + 0.8 * k, 10.0 + 0.8 * k, ch)
seg(15.6, 16.4, 'E')
seg(16.4, 17.2, 'F'); seg(17.2, 18.0, 'G'); seg(18.0, 18.6, 'Am'); seg(18.6, 19.2, 'E')                      # 初心者から経験者まで → 教科書（爆発）
seg(19.2, 20.0, 'E')                                                                                         # 更に！
seg(20.0, 20.8, 'Am'); seg(20.8, 21.6, 'F'); seg(21.6, 22.4, 'G'); seg(22.4, 23.2, 'Em'); seg(23.2, 23.68, 'F')      # お世話の 抽選
seg(24.35, 25.2, 'A'); seg(25.2, 25.6, 'F'); seg(25.6, 26.0, 'G')                                            # 激馬熱馬 → 40000P 大量GET！
seg(26.0, 26.8, 'Am'); seg(26.8, 27.2, 'F')                                                                  # カードバトル
seg(27.2, 28.0, 'Am'); seg(28.0, 28.4, 'F'); seg(28.4, 29.03, 'E')                                           # オープン → チャンス → 逆転のチャンス
seg(29.03, 29.8, 'A'); seg(29.8, 30.2, 'F'); seg(30.2, 31.0, 'A'); seg(31.0, 31.6, 'F'); seg(31.6, 32.0, 'G')      # 逆転勝利 → バトルコインを GET
seg(32.0, 32.4, 'Am'); seg(32.4, 32.8, 'F'); seg(32.8, 33.2, 'G')                                            # 全く新しい 競馬アプリ！
seg(33.2, 34.0, 'A'); seg(34.0, 34.4, 'F'); seg(34.4, 35.2, 'A')                                             # アイコン → TENGER Ⅲ → 完全自動分析エンジン

# ================= 曲（第4版までと 同じ 音・同じ 作り：第6版の 時刻）=================
RAW = True
# ---- はじめ（0〜2.4）：ドン（アイコン）→ 0.6 光が 走る → 0.9「競馬予想アプリ」→ ロールで 自動判定へ ----
big_hit(0.0, ['A2', 'E3', 'A3', 'C4', 'E4'])
put(FX, 0.05, kyuin(0.45, 800, 3000), 0.4); put(FX, 0.15, riser(0.45, 300, 6000), 0.3)
put(FX, 0.26, zap_s(0.26, 1), 0.3)
for i, nt in enumerate(['E6', 'A6', 'C7', 'E7']):      # アイコンに 光が 走る
    put(FX, 0.55 + 0.06 * i, bell(hz(nt), 0.8, 0.25, 1.2), 0.08, (-0.4, 0.4)[i % 2])
big_hit(0.9, ['F2', 'C3', 'F3', 'A3', 'C4', 'F4'], 0.9, False)
put(FX, 0.9, brass(['F3', 'A3', 'C4', 'F4'], 0.7, 0.5), 0.8)
pad(['A2', 'E3', 'A3', 'C4', 'E4'], 0.0, 0.9, 0.1); pad(['F2', 'C3', 'F3', 'A3', 'C4'], 0.9, 1.1, 0.1)
for i, nt in enumerate(['C6', 'F6', 'A6', 'C7']):
    put(FX, 1.55 + 0.06 * i, bell(hz(nt), 0.8, 0.25, 1.2), 0.06, (-0.4, 0.4)[i % 2])
roll(2.0, 8, 0.05)
put(FX, 1.6, riser(0.8, 300, 8000), 0.35); put(DR, 1.4, crash(1.0, 0.35, rev=True), 0.35)

# ---- リズム（0.4秒の 拍：2.4 から）----
groove(2.4, 7.6)                                   # 自動判定 → 予約
groove(9.2, 15.6)                                  # サビ：結果ボード・レースデータ・フィギュア・推し馬
groove(15.6, 16.4, clap=False, offhat=False)
groove(16.4, 18.8)                                 # 初心者から経験者まで → 教科書
groove(20.0, 23.6)                                 # お世話の 抽選
groove(24.4, 26.0)                                 # 激馬熱馬 → 40000P
groove(26.0, 32.0)                                 # カードバトル
groove(32.0, 32.8)                                 # 全く新しい 競馬アプリ！
groove(33.2, 34.4, hats16=False, g=0.85)           # アイコン → TENGER Ⅲ
for t0 in (6.0, 12.4, 22.4, 26.8):                 # 場面の 前の フィル
    for k in range(4):
        put(DR, t0 + 0.1 * k, snare(0.4 + 0.15 * k), 0.5, (-0.3, 0.3)[k % 2])
roll(18.8, 8, 0.05, 0.6); put(FX, 18.4, riser(0.8, 300, 8000), 0.4); put(DR, 19.2 - 1.0, crash(1.0, 0.35, rev=True), 0.4)      # 教科書 → 更に！
roll(32.8, 8, 0.05, 0.6); put(FX, 32.6, riser(0.6, 300, 8000), 0.4); put(DR, 33.2 - 1.0, crash(1.0, 0.35, rev=True), 0.4)      # 競馬アプリ！ → アイコン

# ---- ベース（8分の オクターブ）と オフビートの コード（的中演出・更に！・さいごの 和音は 刻まない）----
BRIGHT = lambda t: 9.2 <= t < 15.6 or 18.0 <= t < 19.2 or 29.03 <= t < 32.0 or 24.35 <= t < 26.0
for a, b, ch in PLAN:
    if a >= 34.4 or 19.2 <= a < 20.0:
        continue
    notes, root = CHORD[ch]; f = hz(root)
    k = 0; t = a
    while t < b - 1e-6:
        put(BS, t, bass_note(f * (2 if k % 2 else 1), 0.17), 0.5)
        if k % 2 == 1:
            put(CH, t, stab(notes, 0.16, 3600 if BRIGHT(t) else 2800), 0.55 if BRIGHT(t) else 0.45)
        k += 1; t += BEAT / 2
for a, b, ch in PLAN:   # パッド（サビ・教科書・更に！・激馬熱馬・逆転・おわり）
    if 9.2 <= a < 15.6 or 18.0 <= a < 20.0 or 24.35 <= a < 26.0 or 29.03 <= a < 32.0 or a >= 32.0:
        pad(CHORD[ch][0] + [CHORD[ch][0][0][:-1] + str(int(CHORD[ch][0][0][-1]) + 1)], a, b - a + (0.6 if a >= 34.4 else 0), 0.14)
put(BS, 19.2, bass_note(hz('E1'), 0.8), 0.55)      # 更に！
put(BS, 34.4, bass_note(hz('A1'), 0.75), 0.6)      # さいご

# ---- メロディ：サビ（9.2〜15.6）・レースデータの アルペジオ（10.8〜12.8）・教科書（18.0〜）・激馬熱馬（24.35〜）・逆転勝利（29.03〜）----
MEL = [('C6', 0, 2), ('A5', 2, 1), ('C6', 3, 1), ('D6', 4, 2), ('B5', 6, 1), ('D6', 7, 1),
       ('E6', 8, 1), ('D6', 9, 1), ('B5', 10, 1), ('G5', 11, 1), ('A5', 12, 3), ('E6', 15, 1),
       ('C6', 16, 1), ('A5', 17, 1), ('C6', 18, 1), ('F6', 19, 1), ('D6', 20, 1), ('B5', 21, 1), ('D6', 22, 1), ('G6', 23, 1),
       ('A6', 24, 2), ('E6', 26, 1), ('C6', 27, 1), ('B5', 28, 2), ('G#5', 30, 1), ('B5', 31, 1)]
for nt, s_, d in MEL:
    put(LD, 9.2 + 0.2 * s_, lead_note(hz(nt), 0.2 * d - 0.02), 0.45)
    put(SEND, 9.2 + 0.2 * s_, lead_note(hz(nt), 0.2 * d - 0.02), 0.22)
for nt, s_, d in [('A5', 0, 1), ('C6', 1, 1), ('E6', 2, 1), ('A6', 3, 3), ('B6', 6, 1)]:
    put(LD, 18.0 + 0.2 * s_, lead_note(hz(nt), 0.2 * d - 0.02, 0.26), 0.45)
ARPN = {'F': ['F5', 'A5', 'C6', 'A5'], 'G': ['G5', 'B5', 'D6', 'B5'], 'Em': ['E5', 'G5', 'B5', 'G5'], 'Am': ['A5', 'C6', 'E6', 'C6'], 'E': ['E5', 'G#5', 'B5', 'G#5']}
t = 10.8
while t < 12.8 - 1e-6:
    ch = chord_at(t); seq = ARPN[ch]; i = int(round((t - 10.8) / 0.1))
    n = int(0.09 * SR); put(LD, t, ramp(filt(square(hz(seq[i % 4]), n), 'lowpass', 4000) * np.exp(-tt(n) / 0.05), 0.001, 0.01), 0.09, (-0.5, 0.5)[i % 2])
    t += 0.1
for nt, s_, d in [('E6', 0, 1), ('A6', 1, 1), ('C#7', 2, 2), ('B6', 4, 1), ('A6', 5, 1), ('C7', 8, 2), ('B6', 10, 1), ('A6', 11, 1), ('B6', 12, 2), ('G#6', 14, 2)]:
    put(LD, 29.03 + 0.2 * s_, lead_note(hz(nt), 0.2 * d - 0.02, 0.26), 0.38)
for nt, s_, d in [('A5', 0, 1), ('C#6', 1, 1), ('E6', 2, 1), ('A6', 3, 2), ('G#6', 5, 1), ('E6', 6, 2)]:
    put(LD, 24.35 + 0.2 * s_, lead_note(hz(nt), 0.2 * d - 0.02, 0.26), 0.36)

# ---- 的中演出（7.6〜9.2：第4版と 同じ）：PUSH → 白い 光 → 7.72 どん！（爆発）→ 7.89 ドン！ → 7.97 神様極的中 ----
put(FX, 7.56, riser(0.18, 900, 9000), 0.42); put(FX, 7.6, whoosh(0.3, 5000, 900), 0.3)
put(FX, 7.72, glass(1.3, 11), 1.0); big_hit(7.72, ['F2', 'C3', 'F3', 'A3', 'C4', 'F4'], 1.0, True); put(DR, 7.72, boom(1.8, 28, 60, 0.6), 0.85)
put(FX, 7.74, zap_s(0.3, 4), 0.3)
put(FX, 7.89, glass(1.0, 23), 0.6); put(DR, 7.89, boom(2.0, 26, 55, 0.7), 0.9); put(DR, 7.89, kick(True), 1.0); put(DR, 7.89, crash(2.2, 0.8), 0.45)
put(FX, 7.89, thunder(1.2), 0.4)
put(FX, 7.97, brass(['A3', 'C#4', 'E4', 'A4', 'C#5'], 0.8, 0.5), 0.95); put(FX, 7.97, orch_hit(['A2', 'E3', 'A3', 'C#4', 'E4']), 0.7); put(FX, 7.97, kyuin(0.5, 700, 3600), 0.4)
for i, nt in enumerate(['A5', 'C#6', 'E6', 'A6', 'C#7', 'E7', 'A7']):
    put(FX, 8.1 + 0.05 * i, bell(hz(nt), 0.9, 0.3, 1.2), 0.09, (-0.5, 0.5)[i % 2])
pad(['A2', 'E3', 'A3', 'C#4', 'E4', 'A4'], 7.97, 1.23, 0.16)
put(BS, 7.72, bass_note(hz('F1'), 0.25), 0.55); put(BS, 7.97, bass_note(hz('A1'), 1.2), 0.6)
for k in range(6):      # 神様極的中の 間：やわらかい 刻み
    put(DR, 8.0 + 0.2 * k, hat(True, 0.7), 0.12, (-0.3, 0.3)[k % 2])
put(FX, 8.85, riser(0.35, 500, 6000), 0.24); roll(8.8, 8, 0.05, 0.45)

# ---- 更に！（19.2〜20.0）：ドン → ロールで お世話へ ----
big_hit(19.2, ['E2', 'B2', 'E3', 'G#3', 'B3', 'E4'], 1.0, True); put(FX, 19.2, kyuin(0.45, 700, 3200), 0.4); put(FX, 19.22, zap_s(0.3, 61), 0.3)
put(FX, 19.25, brass(['E3', 'G#3', 'B3', 'E4'], 0.5, 0.45), 0.7)
for i, nt in enumerate(['E6', 'G#6', 'B6', 'E7']):
    put(FX, 19.32 + 0.05 * i, bell(hz(nt), 0.8, 0.25, 1.2), 0.08, (-0.4, 0.4)[i % 2])
roll(19.6, 8, 0.05, 0.55); put(FX, 19.5, riser(0.5, 400, 7000), 0.3)

# ---- おわり（32.0〜35.2）：全く新しい → 競馬アプリ！ → アイコン（ドン）→ TENGER Ⅲ → 完全自動分析エンジン → A ----
whoosh_at(32.02, 0.45, 0.3, pan0=-0.8, pan1=0.6); put(FX, 32.0, orch_hit(['A2', 'E3', 'A3', 'C4', 'E4']), 0.6); put(DR, 32.0, crash(2.0, 0.7), 0.38)
big_hit(32.38, ['F2', 'C3', 'F3', 'A3', 'C4', 'F4'], 0.85, False); put(FX, 32.38, brass(['F3', 'A3', 'C4', 'F4'], 0.4, 0.45), 0.6)
big_hit(33.2, ['A2', 'E3', 'A3', 'C#4', 'E4', 'A4'], 1.05, True); put(FX, 33.2, kyuin(0.45, 800, 3000), 0.4); put(FX, 33.36, zap_s(0.3, 71), 0.3)
for i, nt in enumerate(['A5', 'C#6', 'E6', 'A6']):
    put(FX, 33.45 + 0.06 * i, bell(hz(nt), 0.8, 0.25, 1.2), 0.08, (-0.4, 0.4)[i % 2])
put(FX, 33.55, orch_hit(['A2', 'E3', 'A3', 'C#4', 'E4']), 0.85); put(DR, 33.55, kick(True), 0.9); put(DR, 33.55, crash(1.6, 0.6), 0.3)      # TENGER Ⅲ
put(FX, 34.0, brass(['F3', 'A3', 'C4', 'F4'], 0.38, 0.5), 0.85); put(DR, 34.0, kick(), 0.8)                                            # 完全自動分析エンジン
for i, nt in enumerate(['A5', 'C#6', 'E6', 'A6', 'C#7', 'E7']):      # さいご
    put(FX, 34.4 + 0.07 * i, bell(hz(nt), 1.2, 0.4, 1.2), 0.08, (-0.5, 0.5)[i % 2])
put(FX, 34.4, brass(['A3', 'C#4', 'E4', 'A4'], 0.75, 0.45), 0.7); put(DR, 34.4, crash(1.4, 0.6), 0.3); put(DR, 34.4, kick(True), 0.8)

# ================= 大きな 文字の ヒット・効果音（第3版の 時刻で 書いて うつす：第4版と 同じ。音の 高さは 新しい 場所の 和音に）=================
RAW = False
big_hit(M(3.2), ['G2', 'D3', 'G3', 'B3', 'D4', 'G4'])
put(FX, M(3.2), kyuin(0.5, 700, 3000), 0.45)
for i, nt in enumerate(['B5', 'D6', 'G6', 'B6']):
    put(FX, M(3.2) + 0.15 + 0.06 * i, bell(hz(nt), 0.8, 0.25, 1.2), 0.08, (-0.4, 0.4)[i % 2])
HITS = [(1.6, ['A2', 'E3', 'A3', 'C4', 'E4'], 0.6), (4.8, ['F2', 'C3', 'F3', 'A3', 'C4'], 0.6), (5.6, ['G2', 'D3', 'G3', 'B3', 'D4'], 0.55),
        (9.6, ['A2', 'E3', 'A3', 'C4', 'E4'], 0.75), (9.8, ['A3', 'C4', 'E4', 'A4'], 0.55), (12.0, ['F2', 'C3', 'F3', 'A3', 'C4', 'F4'], 0.7),
        (13.6, ['F2', 'C3', 'F3', 'A3', 'C4'], 0.55), (15.2, ['E2', 'B2', 'E3', 'G#3', 'B3'], 0.55), (16.8, ['E2', 'B2', 'E3', 'G3', 'B3'], 0.55),
        (18.8, ['F2', 'C3', 'F3', 'A3', 'C4', 'F4'], 0.75), (19.6, ['G2', 'D3', 'G3', 'B3', 'D4', 'G4'], 0.75)]
for t0, nts, gg in HITS:
    put(FX, M(t0), orch_hit(nts), gg); put(SEND, M(t0), orch_hit(nts), 0.2 * gg)
for t0 in (1.6, 4.8, 9.6, 12.0, 13.6, 15.2, 16.8, 18.8, 19.6):
    put(DR, M(t0), crash(2.0, 0.7), 0.38)
big_hit(M(20.4), ['A2', 'E3', 'A3', 'C4', 'E4', 'A4'], 0.9, False)
put(FX, M(20.4), brass(['A3', 'C4', 'E4', 'A4'], 0.9, 0.5), 0.8)
for tc, kw in ((1.6, {}), (4.8, {'pan0': .7, 'pan1': -.7}), (9.6, {'pan0': .6, 'pan1': -.6}), (12.0, {}), (13.6, {'pan0': .6, 'pan1': -.6}),
               (15.2, {}), (16.8, {'pan0': .7, 'pan1': -.7}), (18.8, {}), (19.6, {'pan0': .8, 'pan1': -.8}), (20.4, {})):
    whoosh_at(M(tc), **kw)
for tc in (1.72, 1.81, 1.9, 2.2, 5.32, 9.75, 9.84, 9.93, 10.02, 10.35, 12.4, 12.8, 13.2):
    whoosh_at(M(tc), 0.3, 0.14)
put(FX, M(2.34), riser(0.52, 600, 6000), 0.25)                                 # 例の 画面が 吸いこまれる
for k in range(10):                                                            # 読み取り中の 電子音
    put(FX, M(2.62) + 0.075 * k, beep(hz(('A6', 'E7', 'C7', 'A7')[k % 4]), 0.03), 0.05, (-0.4, 0.4)[k % 2])
put(FX, M(5.16), tap(), 0.45)
put(FX, M(5.42), bell(hz('E6'), 0.9, 0.3, 1.0), 0.12)                          # 予約 できた
push = wav('/tmp/cm8/sfx_push.wav'); put(FX, M(5.9), push, 0.9)                # 的中の PUSH（アプリの 音）
for t0, nt in ((12.4, 'C7'), (12.8, 'D7'), (13.2, 'E7'), (15.5, 'E7'), (17.6, 'A6')):
    put(FX, M(t0), bell(hz(nt), 0.9, 0.3, 1.1), 0.1, 0.2)
for i in range(8):      # 推し馬（E の 上）
    put(FX, M(15.3) + 0.17 * i, pluck(hz(('E6', 'G#6', 'B6', 'E7')[i % 4]), 0.25, 1.6, 0.1), 0.08, (-0.5, 0.5)[i % 2])
for k in range(14):
    put(FX, M(16.9) + 0.085 * k, beep(hz(('E6', 'A6', 'B6', 'E7')[k % 4]), 0.025), 0.04, (-0.6, 0.6)[k % 2])
put(FX, M(17.2), riser(0.4, 400, 6000), 0.22); put(FX, M(17.6), kyuin(0.5, 650, 2900), 0.4)
for t0 in (M(9.72), M(9.92), M(9.97), M(10.02), M(10.07), M(17.74), M(21.76), M(22.04), M(15.6)):      # 飛んで きた ものが 着いた 瞬間の 雷
    put(FX, t0, zap_s(0.24, int(t0 * 100)), 0.22, rng.uniform(-0.4, 0.4))
for tf in (12.4, 12.8, 13.2):      # 結果ボードを めくる 瞬間：火花の パチパチ
    put(FX, M(tf) + 0.1, zap_s(0.26, int(tf * 10)), 0.26, (-0.5, 0.5)[int(tf * 10) % 2])
    for i, nt in enumerate(('E7', 'A7')):
        put(FX, M(tf) + 0.12 + 0.05 * i, bell(hz(nt), 0.5, 0.15, 1.3), 0.05, rng.uniform(-0.6, 0.6))
# ---- お世話の 抽選（第3版の 時刻 11.1〜17.1 → 20.0〜26.0）----
for t0 in (11.1, 12.4, 13.8):      # スマホが 飛んで くる
    whoosh_at(t0 + 0.16, 0.42, 0.3, pan0=0.8, pan1=-0.5); put(FX, t0 + 0.2, zap_s(0.24, int(t0 * 10)), 0.26)
for t0 in (12.4 - 0.17, 13.8 - 0.17, 17.1 - 0.17):
    whoosh_at(t0 + 0.12, 0.32, 0.18, pan0=0.3, pan1=-0.9)
put(FX, 11.5, tap(), 0.4); put(FX, 11.5, APP['tc_se_token'], 0.6); put(FX, 11.52, APP['tc_se_dedeen'], 0.95)
coin_jingle(11.6, 0.08)
for f, k in ((11, 1), (24, 2), (28, 3), (34, 1), (38, 2), (44, 3), (52, 1)):      # 玉が ピンに 当たる（アプリの 音）
    put(FX, 12.4 + (f - 4) / 60, APP['tc_se_dp_peg%d' % k], 0.5, (-0.3, 0.3)[k % 2])
put(FX, 12.4 + 52 / 60, APP['tc_se_dp_cup'], 0.55)
put(FX, 12.4 + 59 / 60, APP['tc_se_dp_umb5'], 0.9)                                                         # 金の 馬バレ（アプリの 音）
put(FX, 14.75, APP['tc_se_sh_shot'], 0.85); put(FX, 14.783, APP['tc_se_sh_break'], 0.75)
pc = 14.783
put(FX, pc, APP['tc_se_gk_pchun3'][:int(0.42 * SR)] * np.linspace(1, 0, int(0.42 * SR))[:, None] ** 0.5, 1.0)      # プチュン
MUTE.append((pc + 0.02, 15.35))
put(FX, 14.86, whoosh(0.4, 400, 4500), 0.3); put(FX, 15.0, zap_s(0.24, 7), 0.28)                            # 保留の 帯が 切り込む
put(FX, 15.35, APP['tc_se_dp_umb6'], 1.0)                                                                   # 激馬熱馬（アプリの 音）
big_hit(15.45, ['A2', 'E3', 'A3', 'C#4', 'E4', 'A4'], 0.9, True); put(FX, 15.45, zap_s(0.3, 9), 0.3)
put(FX, 15.51, brass(['A3', 'C#4', 'E4', 'A4'], 0.7, 0.45), 0.75); put(FX, 15.69, orch_hit(['A2', 'E3', 'A3', 'C#4', 'E4']), 0.55)
coin_jingle(15.7, 0.1); coin_jingle(16.0, 0.08, ('E6', 'A6', 'C#7', 'E7', 'A7', 'C#8'))
for i in range(10):
    put(FX, 15.75 + 0.07 * i + rng.uniform(0, 0.02), bell(hz(('A6', 'C#7', 'E7', 'A7')[i % 4]), 0.5, 0.15, 1.3), 0.04, rng.uniform(-0.7, 0.7))
roll(16.7, 8, 0.05, 0.5)
# ---- カードバトル（第3版の 時刻 18.3〜23.1 → 27.2〜32.0）----
B0 = 18.3
put(FX, B0 + 0.2, zap_s(0.24, 17), 0.24); whoosh_at(B0 + 0.2, 0.4, 0.25)
put(FX, B0 + 0.417, APP['cb_se_flip'], 0.8); put(DR, B0 + 0.417, kick(True), 0.8); put(FX, B0 + 0.417, orch_hit(['E2', 'B2', 'E3', 'G#3', 'B3']), 0.6)
put(FX, B0 + 0.417, zap_s(0.3, 31), 0.32); put(FX, B0 + 0.76, zap_s(0.26, 32), 0.22); put(FX, B0 + 0.417, kyuin(0.4, 500, 2400), 0.3)
for i, nt in enumerate(['E6', 'G#6', 'B6']):      # チャンス！
    put(FX, B0 + 0.967 + 0.06 * i, bell(hz(nt), 0.8, 0.25, 1.2), 0.08)
put(FX, B0 + 1.167, riser(0.66, 300, 5000), 0.3)                                # 逆転のチャンス！
put(FX, B0 + 1.78, tap(), 0.5)                                                  # 使う
put(FX, B0 + 1.85, glass(0.9, 41), 0.5); put(FX, B0 + 1.85, APP['cb_se_magic'], 0.7)
big_hit(B0 + 1.853, ['A2', 'E3', 'A3', 'C#4', 'E4', 'A4'], 1.05, True); put(DR, B0 + 1.853, boom(1.8, 28, 60, 0.6), 0.85)
put(FX, B0 + 1.86, zap_s(0.32, 33), 0.34); put(FX, B0 + 1.9, brass(['A3', 'C#4', 'E4', 'A4'], 0.8, 0.5), 0.85)
put(FX, B0 + 2.567, APP['cb_se_win'], 0.9); put(FX, B0 + 2.567, orch_hit(['F2', 'C3', 'F3', 'A3', 'C4']), 0.55); put(DR, B0 + 2.567, crash(1.6, 0.6), 0.3)
R0 = B0 + 3.017
put(FX, R0, APP['cb_se_fanfare'], 0.8); put(FX, R0, orch_hit(['A2', 'E3', 'A3', 'C#4', 'E4']), 0.5)
for k in range(9):      # コインが ザクザク
    put(FX, R0 + 0.3 + 0.17 * k + rng.uniform(0, 0.03), APP['cb_se_coin'], 0.28 + 0.04 * (k % 3), rng.uniform(-0.6, 0.6))
coin_jingle(R0 + 0.35, 0.1); coin_jingle(R0 + 0.75, 0.09, ('E6', 'A6', 'C#7', 'E7', 'A7', 'C#8'))
for k in range(18):     # 数が ふえる（＋312）
    put(FX, R0 + 0.42 + 0.05 * k, beep(hz(('A6', 'C#7', 'E7', 'A7')[k % 4]), 0.02), 0.035, (-0.3, 0.3)[k % 2])
put(FX, R0 + 0.46, zap_s(0.24, 35), 0.2)
roll(22.7, 8, 0.05, 0.5)
# ---- 思い出フィギュア（第3版の 時刻 24.7〜 → 12.8〜）：棚が 1つずつ 飛んで くる → 光が 走る ----
F0 = 24.7
whoosh_at(F0, 0.5, 0.3); put(DR, F0, crash(1.6, 0.6), 0.3); put(FX, F0, orch_hit(['F2', 'C3', 'F3', 'A3', 'C4']), 0.5)
for i in range(5):
    t0 = F0 + 0.04 + 0.08 * i
    put(FX, t0 + 0.12, whoosh(0.3, 3000, 600, 0.62, -0.7 + 0.35 * i, 0.7 - 0.35 * i), 0.18)
    put(FX, t0 + 0.24, zap_s(0.22, 50 + i), 0.16, -0.6 + 0.3 * i); put(DR, t0 + 0.24, kick(), 0.35)
put(FX, F0 + 0.3, orch_hit(['F3', 'A3', 'C4', 'F4']), 0.45)
for s0, nts in ((0.72, ('D6', 'G6', 'B6', 'D7', 'G7')), (1.42, ('E6', 'A6', 'C7', 'E7', 'A7'))):
    for i in range(5):
        put(FX, F0 + s0 + 0.06 * i, bell(hz(nts[i]), 0.6, 0.2, 1.3), 0.05, -0.6 + 0.3 * i)
# ---- 教科書（第3版の 時刻 31.9〜 → 18.0〜）：背景で 爆発 ----
for t0, g_ in ((31.94, 1.0), (32.45, 0.7), (32.49, 0.7)):
    put(DR, t0, boom(1.6, 30, 60, 0.6), 0.8 * g_); put(DR, t0, kick(True), 0.8 * g_); put(FX, t0, glass(0.6, int(t0 * 10)), 0.18 * g_)
    put(FX, t0, thunder(1.0), 0.3 * g_)

MUTE = [(MAP(a), MAP(b)) for a, b in MUTE if MAP(a) is not None and MAP(b) is not None]
print('  プチュンの 間:', [(round(a, 3), round(b, 3)) for a, b in MUTE])
# ================= サイドチェイン・ミックス（第4版と 同じ）=================
def duck(depth, tau=0.09):
    g = np.ones(N)
    for tk in kicks:
        i0 = int(tk * SR); n = min(int(0.35 * SR), N - i0)
        if n <= 0:
            continue
        t_ = tt(n)
        g[i0:i0 + n] = np.minimum(g[i0:i0 + n], 1 - depth * np.exp(-t_ / tau) * (1 - np.exp(-t_ / 0.003)))
    return g[:, None]


BS *= duck(0.6); CH *= duck(0.45); LD *= duck(0.2)
for b_, g_ in ((CH, 0.25), (LD, 0.3), (FX, 0.2)):
    SEND += b_ * g_
ir_n = int(1.6 * SR); t_ = tt(ir_n)
ir = rng.standard_normal((ir_n, 2)) * np.exp(-t_ / 0.42)[:, None]
ir = filt(ir, 'lowpass', 6000); ir[:int(0.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([fftconvolve(SEND[:, c], ir[:, c])[:N] for c in range(2)], 1)
parts = {'drums': DR * 0.7, 'bass': BS * 1.9, 'chords': CH * 1.6, 'lead': LD * 2.6, 'fx': FX * 0.9, 'reverb': wet * 0.35}
for a_, b_ in MUTE:      # 音楽を 止める 間（プチュンの 後：効果音は のこす）
    i0_, i1_ = int(a_ * SR), int(b_ * SR); k_ = np.ones(N); k_[i0_:i1_] = 0; k_[i0_ - 240:i0_] = np.linspace(1, 0, 240)
    for nm_ in ('drums', 'bass', 'chords', 'lead', 'reverb'):
        parts[nm_] = parts[nm_] * k_[:, None]
mix = sum(parts.values())
_m = slice(int(2.4 * SR), int(32.0 * SR)); _tot = np.sqrt(np.mean(mix[_m] ** 2))
for k_, v_ in parts.items():
    print(f'  {k_:7s} {20 * np.log10(np.sqrt(np.mean(v_[_m] ** 2)) / _tot + 1e-12):6.1f} dB')
mix = filt(mix, 'highpass', 30)
fade = np.ones(N); i0 = int(34.55 * SR); fade[i0:] = 0.5 * (1 + np.cos(np.pi * np.linspace(0, 1, N - i0) ** 2))
mix *= fade[:, None]
fi = int(0.01 * SR); mix[:fi] *= np.linspace(0, 1, fi)[:, None]
rms = np.sqrt(np.mean(mix[_m] ** 2)); mix *= float(os.environ.get('RMS', '0.2')) / rms
mix = np.tanh(mix * 1.2) / 1.2
mix *= 0.89 / np.max(np.abs(mix))
mix *= 10 ** (float(os.environ.get('GAIN_DB', '-2.4')) / 20)
wavfile.write(OUT, SR, (mix * 32767).astype(np.int16))
print('ok', OUT, 'peak', round(float(np.max(np.abs(mix))), 3))
