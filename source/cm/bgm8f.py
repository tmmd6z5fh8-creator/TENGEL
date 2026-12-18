# CM第8弾 35秒版 第5版（34.4秒）の BGM と 効果音：150BPM・Aマイナー・48kHz ステレオ → /tmp/cm8f/bgm8f.wav（cm8f.html と 同じ 時刻）
#   第5版（12/18 18:24「BGMもっとかっこよくできない？」）：曲を 作り直した（効果音は 第4版と 同じ 時刻）
#     重い キック・クラップ・馬が 走る リズム（ギャロップ：ドン・タタ）の うなる ベース・弦の 16分・合唱・低い ブラーン・金属の ヒット
#     PUSH → 爆発（G）→ 神様極的中（A）は ♭VI → ♭VII → I の 決め。お世話・逆転勝利・さいごは リードの 決め フレーズ（ピンポン ディレイ）
#     カードバトルは 半分の 速さ（808）→ ためて 逆転の 爆発。射的の 前は スタッター → プチュンで 止まる。おわりは A → F → G → A
#   音色の 道具（kick・snare・brass・orch_hit・bell・whoosh・riser・glass など）は bgm8e.py と 同じ（ここに 写した）。アプリの 音は ios/fx_assets から 作った wav
import os
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000; DUR = 34.4; N = int(SR * DUR)
BEAT = 0.4; BAR = 1.6
rng = np.random.default_rng(20261217)
OUT = os.environ.get('OUT', '/tmp/cm8f/bgm8f.wav')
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



# ================= 第5版：新しい 音色（12/18 18:24「BGMもっとかっこよくできない？」）=================
#   重い キック ＋ クラップ・馬が 走る リズム（ギャロップ：ドン・タタ）の うなる ベース・弦の 16分・合唱・低い ブラーン・金属の ヒット・
#   リードの 決め フレーズ（ピンポン ディレイ）・カードバトルは 半分の 速さ（808）・射的の 前は 音を こまかく くり返す（スタッター）
S16 = BEAT / 4      # 16分（0.1秒）
NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']


def mhz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def mi(n):
    return 12 * (int(n[-1]) + 1) + NOTE[n[:-1]]


def m2n(m):
    return NAMES[m % 12] + str(m // 12 - 1)


def kick2(v=1.0):
    n = int(0.42 * SR); t = tt(n)
    f = 52 + 150 * np.exp(-t / 0.028) + 60 * np.exp(-t / 0.005)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16)
    click = filt(rng.standard_normal(n), 'bandpass', [3000, 9000]) * np.exp(-t / 0.0018) * 0.6
    y = np.tanh(3.0 * (body + click)) / np.tanh(3.0)
    return ramp(y * v, 0.0003, 0.03)


def clap(seed=7):
    r = np.random.default_rng(seed); n = int(0.45 * SR); t = tt(n); y = np.zeros((n, 2))
    for c in range(2):
        nz = filt(r.standard_normal(n), 'bandpass', [800, 5000])
        env = np.zeros(n)
        for d, a in ((0.0, 0.8), (0.011, 0.7), (0.022, 1.0)):
            i0 = int(d * SR); env[i0:] += a * np.exp(-tt(n - i0) / 0.0045)
        i0 = int(0.024 * SR); env[i0:] += 0.5 * np.exp(-tt(n - i0) / 0.11)
        y[:, c] = nz * env
    return ramp(y, 0.0003, 0.04)


def reese(f, length, cut=1800):
    """うなる ベース：少し ずらした ノコギリ波 3本 ＋ サブ"""
    n = int((length + 0.025) * SR); t = tt(n); y = np.zeros((n, 2))
    for det, pan, a in ((-0.13, -0.7, 0.8), (0.13, 0.7, 0.8), (0.0, 0.0, 0.6)):
        y += stereo(saw(f * 2 ** (det / 12), n, rng.uniform()), pan) * a
    y += stereo(saw(f * 2, n, rng.uniform())) * 0.4      # 1オクターブ 上（スマホでも 聞こえる 太さ）
    y = filt(y, 'lowpass', cut)
    y = np.tanh(1.8 * y) / np.tanh(1.8)
    sub = stereo(np.sin(2 * np.pi * f * t)) * 0.35
    env = np.interp(t, [0, 0.003, length, length + 0.025], [0, 1, 0.85, 0])[:, None]
    return (y * 0.55 + sub) * env


def b808(f0, length, f1=None):
    n = int((length + 0.06) * SR); t = tt(n)
    f = np.full(n, float(f0))
    if f1 is not None:
        gl = min(0.12, length * 0.5); f = f0 + (f1 - f0) * np.clip((t - (length - gl)) / gl, 0, 1)
    f = f * (1 + 0.8 * np.exp(-t / 0.01))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR); y = np.tanh(2.2 * y) / np.tanh(2.2)
    return y * np.interp(t, [0, 0.002, length, length + 0.06], [0, 1, 0.7, 0])


def hook_note(f, length):
    """リード：スーパーソー ＋ 下の 四角波 ＋ 上の きらめき（はじめ 明るく → 少し 丸く）"""
    n = int((length + 0.16) * SR); t = tt(n)
    vib = 1 + 0.0045 * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - 0.15) / 0.2, 0, 1)
    y = supersaw(f * vib, n, 7, 0.15) + 0.45 * stereo(square(f * vib * 0.5, n)) + 0.18 * supersaw(f * vib * 2, n, 3, 0.1)
    fe = np.exp(-t / 0.16)[:, None]
    y = filt(y, 'lowpass', 2200) * (1 - fe) + filt(y, 'lowpass', 7500) * fe
    return y * np.interp(t, [0, 0.004, 0.09, length, length + 0.16], [0, 1, 0.8, 0.72, 0])[:, None]


def strn(f, length=0.08):
    """弦の きざみ（スタッカート）"""
    n = int((length + 0.1) * SR); t = tt(n)
    y = filt(filt(supersaw(f, n, 5, 0.1), 'lowpass', 4200), 'highpass', 200)
    return y * np.interp(t, [0, 0.006, length, length + 0.1], [0, 1, 0.55, 0])[:, None]


def braam(ms, length=1.5):
    """低い ブラーン（映画の 予告 風）"""
    n = int((length + 0.45) * SR); t = tt(n); y = np.zeros((n, 2))
    for m in ms:
        for det in (-0.09, 0.0, 0.09):
            y += stereo(saw(mhz(m) * 2 ** (det / 12), n, rng.uniform()), rng.uniform(-0.6, 0.6))
    lo, hi = filt(y, 'lowpass', 260), filt(y, 'lowpass', 2600)
    k = np.interp(t, [0, 0.07, 0.5, length], [0.1, 1, 0.45, 0.15])[:, None]
    y = np.tanh(2.0 * (lo * (1 - k) + hi * k) / np.sqrt(len(ms) * 3))
    return y * np.interp(t, [0, 0.03, length, length + 0.45], [0, 1, 0.75, 0])[:, None]


def subdrop(length=1.1, f0=95, f1=30):
    n = int(length * SR); t = tt(n); f = f1 + (f0 - f1) * np.exp(-t / 0.22)
    return ramp(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.45), 0.002, 0.05)


def metal(f0=210, length=1.0, seed=0):
    """金属の ヒット（データ・機械の 感じ）"""
    r = np.random.default_rng(seed); n = int(length * SR); t = tt(n); y = np.zeros((n, 2))
    for k, ratio in enumerate((1.0, 2.32, 3.87, 5.61, 7.93, 10.7)):
        for c in range(2):
            y[:, c] += np.sin(2 * np.pi * f0 * ratio * (1 + 0.002 * (c - 0.5)) * t + r.uniform(0, 6.28)) * np.exp(-t / (0.5 / (1 + 0.7 * k))) / (1 + 0.6 * k)
    y += filt(r.standard_normal((n, 2)), 'highpass', 3500) * np.exp(-t / 0.015)[:, None] * 0.6
    return ramp(y * 0.35, 0.0004, 0.05)


def pingpong(x, d=0.3, fb=0.36, n_=6):
    """左右に はねる やまびこ（付点8分）"""
    D = int(d * SR); m = x.mean(1); y = np.zeros_like(x)
    for k in range(1, n_ + 1):
        s_ = k * D
        if s_ >= len(x):
            break
        y[s_:, k % 2] += m[:-s_] * fb ** k
    return filt(filt(y, 'lowpass', 4500), 'highpass', 350)


def stutter(x, a, b, L):
    """a〜b を a からの L 秒で くり返す"""
    i0, i1, m = int(a * SR), int(b * SR), int(L * SR)
    sl = x[i0:i0 + m].copy(); f = int(0.002 * SR)
    sl[:f] *= np.linspace(0, 1, f)[:, None]; sl[-f:] *= np.linspace(1, 0, f)[:, None]
    for j in range(i0, i1, m):
        k = min(m, i1 - j); x[j:j + k] = sl[:k]


# ================= 和音の 流れ（画面の 時刻）=================
#   はじめ Am → F → G／自動判定 Am → F → G → E → F／PUSH の あと 爆発 G → 神様極的中 A（♭VI → ♭VII → I）
#   お世話（決め フレーズ）A → F → G／激馬熱馬 A／カードバトル Am → E → 逆転 A → G／さいごの 決め フレーズ Am F G Am F G → おわり A F G A
HARM = [(0.0, 'Am'), (0.9, 'F'), (1.6, 'G'), (2.4, 'Am'), (4.0, 'F'), (5.6, 'G'), (6.4, 'E'), (7.2, 'F'), (7.72, 'G'), (7.97, 'A'),
        (9.6, 'F'), (11.2, 'G'), (13.45, 'A'), (15.2, 'Am'), (16.8, 'E'), (18.25, 'A'), (20.8, 'G'), (21.6, 'Am'), (23.2, 'F'),
        (24.8, 'G'), (26.4, 'Am'), (28.0, 'F'), (29.6, 'G'), (31.2, 'A'), (32.0, 'F'), (32.8, 'G'), (33.6, 'A')]
TRI = {'Am': (57, 60, 64), 'F': (53, 57, 60), 'G': (55, 59, 62), 'E': (52, 56, 59), 'A': (57, 61, 64)}
ROOT = {'Am': 33, 'F': 29, 'G': 31, 'E': 28, 'A': 33}


def ch_at(t):
    c = HARM[0][1]
    for a, n_ in HARM:
        if t >= a - 1e-9:
            c = n_
    return c


def spans(t0, t1):
    out = []
    for i, (a, n_) in enumerate(HARM):
        b = HARM[i + 1][0] if i + 1 < len(HARM) else 99.0
        lo, hi = max(a, t0), min(b, t1)
        if hi > lo + 1e-6:
            out.append((lo, hi, n_))
    return out


K2, CLP, SNR, OHT, CHT = kick2(), clap(), snare(0.8), hat(True, 0.9), hat(False, 1.0)


def four(t0, t1, g=1.0, clap_=True, oh=True, hats=True, kick_=True, skip_first=False):
    nb = int(round((t1 - t0) / BEAT))
    for j in range(nb):
        tb = t0 + BEAT * j
        if kick_ and not (skip_first and j == 0):
            put(DR, tb, K2, 0.95 * g); kicks.append(tb)
        if clap_ and j % 2 == 1:
            put(DR, tb, CLP, 0.6 * g); put(DR, tb, SNR, 0.3 * g); put(SEND, tb, CLP, 0.12 * g)
        if oh:
            put(DR, tb + 2 * S16, OHT, 0.2 * g, 0.15)
        if hats:
            put(DR, tb + S16, CHT, 0.1 * g, -0.25); put(DR, tb + 3 * S16, CHT, 0.17 * g, 0.25)
            if not oh:
                put(DR, tb + 2 * S16, CHT, 0.14 * g, 0.1)


def gallop(t0, t1, g=1.0, cut=(2200, 2200)):
    """馬が 走る リズム：キック（ドン）の あとの 16分 2つ（タタ）に うなる ベース"""
    nb = int(round((t1 - t0) / BEAT))
    for j in range(nb):
        tb = t0 + BEAT * j; f = mhz(ROOT[ch_at(tb + 1e-3)])
        c = cut[0] + (cut[1] - cut[0]) * j / max(1, nb - 1)
        put(BS, tb + 2 * S16, reese(f, S16 * 0.8, c), 0.5 * g)
        put(BS, tb + 3 * S16, reese(f, S16 * 0.85, c * 1.15), 0.58 * g)


def ost(t0, t1, g=0.1, up=12):
    k = 0; t = t0
    while t < t1 - 1e-6:
        a, b, c = TRI[ch_at(t + 1e-3)]
        put(CH, t, strn(mhz((a, c, a + 12, c, b, c, a + 12, c)[k % 8] + up)), g, (-0.35, 0.35)[k % 2])
        k += 1; t += S16


def padsw(t0, t1, g=0.06, cut=2800, rel=0.3):
    for a, b, ch in spans(t0, t1):
        ms = [ROOT[ch] + 24] + list(TRI[ch]) + [TRI[ch][0] + 12]
        L = b - a; n = int((L + rel) * SR); t_ = tt(n); y = np.zeros((n, 2))
        for m in ms:
            y += supersaw(mhz(m), n, 7, 0.2)
        put(CH, a, filt(y, 'lowpass', cut) * np.interp(t_, [0, 0.03, L, L + rel], [0, 1, 0.9, 0])[:, None], g / np.sqrt(len(ms)))


def arp(t0, t1, g=0.06, b0=0.8, b1=2.6):
    N_ = int(round((t1 - t0) / S16))
    for k in range(N_):
        t = t0 + S16 * k; a, b, c = TRI[ch_at(t + 1e-3)]
        put(LD, t, pluck(mhz((a + 12, b + 12, c + 12, a + 24)[k % 4]), 0.2, b0 + (b1 - b0) * k / max(1, N_ - 1), 0.07), g, (-0.4, 0.4)[k % 2])


HOOK = {1: [('E5', 0, 3), ('A5', 3, 3), ('C6', 6, 2), ('B5', 8, 2), ('A5', 10, 2), ('E5', 12, 4)],
        2: [('F5', 0, 3), ('A5', 3, 3), ('C6', 6, 2), ('A5', 8, 2), ('C6', 10, 2), ('D6', 12, 4)],
        3: [('D6', 0, 3), ('B5', 3, 3), ('G5', 6, 2), ('A5', 8, 2), ('B5', 10, 2), ('D6', 12, 4)],
        4: [('E6', 0, 6), ('C6', 6, 2), ('A5', 8, 8)]}


def lead(t0, bar, major=False, g=0.3, upto=16):
    for nt, s_, d in HOOK[bar]:
        if s_ >= upto:
            continue
        d = min(d, upto - s_)
        if major and nt[:-1] == 'C':
            nt = 'C#' + nt[-1]
        m = mi(nt); L = S16 * d - 0.02
        put(LD, t0 + S16 * s_, hook_note(mhz(m), L), g)
        put(LD, t0 + S16 * s_, hook_note(mhz(m - 12), L), g * 0.4)


def orchv(ch):
    r = ROOT[ch] + 12; a, b, c = TRI[ch]
    return [m2n(x) for x in (r, r + 7, a, b, c)]


def hit(t0, ch, g=1.0, kick_=True, braam_=False, metal_=False, crash_=True, boom_=True, orch=True):
    if kick_:
        put(DR, t0, kick(True), 0.85 * g); kicks.append(t0)
    if boom_:
        put(DR, t0, boom(1.4), 0.45 * g)
    if crash_:
        put(DR, t0, crash(2.2, 0.8), 0.36 * g)
    if orch:
        o = orch_hit(orchv(ch)); put(FX, t0, o, 0.7 * g); put(SEND, t0, o, 0.2 * g)
    if braam_:
        b = braam([ROOT[ch], ROOT[ch] + 7, ROOT[ch] + 12]); put(CH, t0, b, 0.5 * g); put(SEND, t0, b, 0.12 * g)
    if metal_:
        put(FX, t0, metal(seed=int(t0 * 10)), 0.3 * g)


def choir(ms, t0, L, g=0.1, att=0.15):
    n = int((L + 0.5) * SR); t_ = tt(n); y = np.zeros((n, 2))
    for m in ms:
        f = mhz(m) * (1 + 0.004 * np.sin(2 * np.pi * (4.6 + rng.uniform()) * t_ + rng.uniform(0, 6.28)))
        y += supersaw(f, n, 5, 0.12)
    out = sum(filt(y, 'bandpass', [fc * 0.88, fc * 1.12]) * a for fc, a in ((760, 1.0), (1180, 0.55), (2600, 0.22), (3400, 0.12)))
    out = out * np.interp(t_, [0, att, L, L + 0.5], [0, 1, 0.85, 0])[:, None] / np.sqrt(len(ms))
    put(CH, t0, out, g); put(SEND, t0, out, 0.3 * g)


def choir_ch(t0, t1, g=0.1, att=0.12):
    for a, b, ch in spans(t0, t1):
        tr = TRI[ch]; choir([tr[0], tr[1], tr[2], tr[0] + 12], a, b - a, g, att)


# ================= 効果音（第4版と 同じ：第3版の 時刻で 書いて put が うつす。音の 高さは 新しい 和音に 合わせた）=================
RAW = False
put(FX, 0.15, riser(0.45, 300, 6000), 0.3); put(FX, 0.26, zap_s(0.26, 1), 0.3)
for i, nt in enumerate(['E6', 'A6', 'C7', 'E7']):      # アイコンに 光が 走る
    put(FX, 0.55 + 0.06 * i, bell(hz(nt), 0.8, 0.25, 1.2), 0.08, (-0.4, 0.4)[i % 2])
for i, nt in enumerate(['C6', 'F6', 'A6', 'C7']):
    put(FX, 1.55 + 0.06 * i, bell(hz(nt), 0.8, 0.25, 1.2), 0.06, (-0.4, 0.4)[i % 2])
roll(2.0, 8, 0.05)
put(FX, 1.6, riser(0.8, 300, 8000), 0.35); put(DR, 1.4, crash(1.0, 0.35, rev=True), 0.35)
for i, nt in enumerate(['C6', 'E6', 'A6', 'C7']):      # 自動判定！！の 光
    put(FX, M(3.2) + 0.15 + 0.06 * i, bell(hz(nt), 0.8, 0.25, 1.2), 0.08, (-0.4, 0.4)[i % 2])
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
for t0, nt in ((12.4, 'C7'), (12.8, 'D7'), (13.2, 'E7'), (15.5, 'D7'), (17.6, 'A6')):
    put(FX, M(t0), bell(hz(nt), 0.9, 0.3, 1.1), 0.1, 0.2)
for i in range(8):
    put(FX, M(15.3) + 0.17 * i, pluck(hz(('D6', 'G6', 'B6', 'D7')[i % 4]), 0.25, 1.6, 0.1), 0.08, (-0.5, 0.5)[i % 2])
for k in range(14):
    put(FX, M(16.9) + 0.085 * k, beep(hz(('E6', 'A6', 'B6', 'E7')[k % 4]), 0.025), 0.04, (-0.6, 0.6)[k % 2])
put(FX, M(17.2), riser(0.4, 400, 6000), 0.22)
for t0 in (M(9.72), M(9.92), M(9.97), M(10.02), M(10.07), M(17.74), M(21.76), M(22.04), M(15.6)):      # 飛んで きた ものが 着いた 瞬間の 雷
    put(FX, t0, zap_s(0.24, int(t0 * 100)), 0.22, rng.uniform(-0.4, 0.4))
for tf in (12.4, 12.8, 13.2):      # 結果ボードを めくる 瞬間：火花の パチパチ
    put(FX, M(tf) + 0.1, zap_s(0.26, int(tf * 10)), 0.26, (-0.5, 0.5)[int(tf * 10) % 2])
    for i, nt in enumerate(('E7', 'A7')):
        put(FX, M(tf) + 0.12 + 0.05 * i, bell(hz(nt), 0.5, 0.15, 1.3), 0.05, rng.uniform(-0.6, 0.6))
# PUSH の あと（画面の 時刻）：7.72 爆発（どん！）→ 7.89 白い 光（ドン）→ 7.97 神様極的中
RAW = True
put(FX, 7.56, riser(0.18, 900, 9000), 0.42); put(FX, 7.6, whoosh(0.3, 5000, 900), 0.3)
put(FX, 7.72, glass(1.3, 11), 1.0); put(DR, 7.72, boom(1.8, 28, 60, 0.6), 0.85); put(FX, 7.74, zap_s(0.3, 4), 0.3); put(FX, 7.72, thunder(1.2), 0.4)
put(FX, 7.89, glass(1.0, 23), 0.6); put(DR, 7.89, boom(2.0, 26, 55, 0.7), 0.9); put(DR, 7.89, crash(2.2, 0.8), 0.45); put(FX, 7.89, thunder(1.2), 0.35)
put(FX, 7.97, brass(['A3', 'C#4', 'E4', 'A4', 'C#5'], 0.8, 0.5), 0.95); put(FX, 7.97, orch_hit(['A2', 'E3', 'A3', 'C#4', 'E4']), 0.7); put(FX, 7.97, kyuin(0.5, 700, 3600), 0.35)
for i, nt in enumerate(['A5', 'C#6', 'E6', 'A6', 'C#7', 'E7', 'A7']):
    put(FX, 8.1 + 0.05 * i, bell(hz(nt), 0.9, 0.3, 1.2), 0.09, (-0.5, 0.5)[i % 2])
RAW = False
# お世話の 抽選（第3版の 時刻）
for t0 in (11.1, 12.4, 13.8):      # スマホが 飛んで くる
    whoosh_at(t0 + 0.16, 0.42, 0.3, pan0=0.8, pan1=-0.5); put(FX, t0 + 0.2, zap_s(0.24, int(t0 * 10)), 0.26)
for t0 in (12.4 - 0.17, 13.8 - 0.17, 17.1 - 0.17):
    whoosh_at(t0 + 0.12, 0.32, 0.18, pan0=0.3, pan1=-0.9)
put(FX, 11.5, tap(), 0.4); put(FX, 11.5, APP['tc_se_token'], 0.6); put(FX, 11.52, APP['tc_se_dedeen'], 0.95)
coin_jingle(11.6, 0.08, ('F5', 'A5', 'C6', 'F6', 'A6', 'C7', 'F7'))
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
# カードバトル（第3版の 時刻）：めくる（1 対 幻の馬）→ チャンス → 逆転の チャンス → 使う → 1を 3まい・爆発 → 逆転勝利！ → あなたの勝ち！
B0 = 18.3
put(FX, B0 + 0.2, zap_s(0.24, 17), 0.24); whoosh_at(B0 + 0.2, 0.4, 0.25)
put(FX, B0 + 0.417, APP['cb_se_flip'], 0.8); put(DR, B0 + 0.417, kick(True), 0.8); put(FX, B0 + 0.417, orch_hit(['E2', 'B2', 'E3', 'G#3', 'B3']), 0.6)
put(FX, B0 + 0.417, zap_s(0.3, 31), 0.32); put(FX, B0 + 0.76, zap_s(0.26, 32), 0.22)
for i, nt in enumerate(['E6', 'G#6', 'B6']):      # チャンス！
    put(FX, B0 + 0.967 + 0.06 * i, bell(hz(nt), 0.8, 0.25, 1.2), 0.08)
put(FX, B0 + 1.167, riser(0.66, 300, 5000), 0.3)                                # 逆転のチャンス！
put(FX, B0 + 1.78, tap(), 0.5)                                                  # 使う
put(FX, B0 + 1.85, glass(0.9, 41), 0.5); put(FX, B0 + 1.85, APP['cb_se_magic'], 0.7)
put(DR, B0 + 1.853, boom(1.4), 0.85); put(DR, B0 + 1.853, crash(2.4, 0.85), 0.5); put(FX, B0 + 1.833, thunder(1.2), 0.45)
put(FX, B0 + 1.853, orch_hit(['A2', 'E3', 'A3', 'C#4', 'E4', 'A4']), 0.9); put(SEND, B0 + 1.853, orch_hit(['A2', 'E3', 'A3', 'C#4', 'E4', 'A4']), 0.28)
put(DR, B0 + 1.853, boom(1.8, 28, 60, 0.6), 0.85)
put(FX, B0 + 1.86, zap_s(0.32, 33), 0.34); put(FX, B0 + 1.9, brass(['A3', 'C#4', 'E4', 'A4'], 0.8, 0.5), 0.85)
put(FX, B0 + 2.567, APP['cb_se_win'], 0.9); put(FX, B0 + 2.567, orch_hit(['A2', 'E3', 'A3', 'C#4', 'E4']), 0.5); put(DR, B0 + 2.567, crash(1.6, 0.6), 0.3)
R0 = B0 + 3.017
put(FX, R0, APP['cb_se_fanfare'], 0.8); put(FX, R0, orch_hit(['A2', 'E3', 'A3', 'C#4', 'E4']), 0.5)
for k in range(9):      # コインが ザクザク
    put(FX, R0 + 0.3 + 0.17 * k + rng.uniform(0, 0.03), APP['cb_se_coin'], 0.28 + 0.04 * (k % 3), rng.uniform(-0.6, 0.6))
coin_jingle(R0 + 0.35, 0.1); coin_jingle(R0 + 0.75, 0.09, ('E6', 'A6', 'C#7', 'E7', 'A7', 'C#8'))
for k in range(18):     # 数が ふえる（＋312）
    put(FX, R0 + 0.42 + 0.05 * k, beep(hz(('A6', 'C#7', 'E7', 'A7')[k % 4]), 0.02), 0.035, (-0.3, 0.3)[k % 2])
put(FX, R0 + 0.46, zap_s(0.24, 35), 0.2)
roll(22.7, 8, 0.05, 0.5)
# 思い出フィギュア（第3版の 時刻 24.7〜）：棚が 1つずつ 飛んで くる → 光が 走る
F0 = 24.7
whoosh_at(F0, 0.5, 0.3); put(DR, F0, crash(1.6, 0.6), 0.3); put(FX, F0, orch_hit(['A2', 'E3', 'A3', 'C4', 'E4']), 0.5)
for i in range(5):
    t0 = F0 + 0.04 + 0.08 * i
    put(FX, t0 + 0.12, whoosh(0.3, 3000, 600, 0.62, -0.7 + 0.35 * i, 0.7 - 0.35 * i), 0.18)
    put(FX, t0 + 0.24, zap_s(0.22, 50 + i), 0.16, -0.6 + 0.3 * i); put(DR, t0 + 0.24, kick(), 0.35)
put(FX, F0 + 0.3, orch_hit(['A3', 'C4', 'E4', 'A4']), 0.45)
for s0 in (0.72, 1.42):
    for i in range(5):
        put(FX, F0 + s0 + 0.06 * i, bell(hz(('C6', 'F6', 'A6', 'C7', 'F7')[i]), 0.6, 0.2, 1.3), 0.05, -0.6 + 0.3 * i)
# 教科書（第3版の 時刻 31.9〜）：背景で 爆発
for t0, g_ in ((31.94, 1.0), (32.45, 0.7), (32.49, 0.7)):
    put(DR, t0, boom(1.6, 30, 60, 0.6), 0.8 * g_); put(DR, t0, kick(True), 0.8 * g_); put(FX, t0, glass(0.6, int(t0 * 10)), 0.18 * g_)
    put(FX, t0, thunder(1.0), 0.3 * g_)
roll(32.7, 8, 0.05, 0.6)
put(FX, 32.3, riser(0.8, 300, 8000), 0.4); put(DR, 33.1 - 1.0, crash(1.0, 0.35, rev=True), 0.4)
for i, nt in enumerate(['A5', 'C#6', 'E6', 'A6', 'C#7', 'E7']):      # おわりの きらめき
    put(FX, 35.5 + 0.07 * i, bell(hz(nt), 1.2, 0.4, 1.2), 0.08, (-0.5, 0.5)[i % 2])

# ================= 曲（画面の 時刻）=================
RAW = True
# ---- はじめ 0〜2.4：アイコンで ブラーン（Am）→ 0.9「競馬予想アプリ」（F）→ G で ためる ----
hit(0.0, 'Am', 1.0, braam_=True, metal_=True); put(FX, 0.0, subdrop(1.2, 90, 30), 0.35); put(FX, 0.0, thunder(1.2), 0.3)
choir_ch(0.0, 0.9, 0.09, 0.04)
hit(0.9, 'F', 0.85, braam_=True, boom_=False); put(FX, 0.9, brass(['F3', 'A3', 'C4', 'F4'], 0.6, 0.5), 0.55)
choir_ch(0.9, 1.6, 0.08, 0.04)
arp(1.6, 2.4, 0.07, 0.6, 3.0); padsw(1.6, 2.4, 0.05, 1600)
put(BS, 1.6, b808(mhz(31), 0.75), 0.45)
for tb in (1.6, 2.0):
    put(DR, tb, K2, 0.8); kicks.append(tb)
# ---- 自動判定 → 予約 2.4〜7.5：キックと 馬の リズムの ベース（だんだん 明るく）・電子の アルペジオ ----
hit(2.4, 'Am', 0.7, kick_=False, boom_=False)
four(2.4, 4.0, 0.85, clap_=False, oh=False); four(4.0, 7.2, 1.0)
gallop(2.4, 7.2, 0.9, (650, 2400))
arp(2.4, 7.2, 0.045, 0.8, 2.4); padsw(2.4, 7.2, 0.04, 1300)
hit(3.4, 'Am', 1.0, kick_=False, braam_=True, metal_=True)                     # 自動判定！！
for k in range(4):
    put(DR, 6.0 + S16 * k, SNR, 0.22 + 0.08 * k, (-0.3, 0.3)[k % 2])
hit(6.4, 'E', 0.8, kick_=False, boom_=False)                                   # レースを予約して
hit(7.2, 'F', 0.8, kick_=False, boom_=False)                                   # 結果を楽しもう！
for k in range(3):
    tb = 7.2 + S16 * k; put(DR, tb, K2, 0.7); kicks.append(tb); put(DR, tb, SNR, 0.35 + 0.12 * k)
put(BS, 7.2, reese(mhz(29), 0.28, 2400), 0.55); padsw(7.2, 7.5, 0.05, 2600, 0.1)
put(FX, 6.7, riser(0.8, 400, 9000), 0.25)
whoosh_at(9.36, 0.42, 0.3, pan0=0.8, pan1=-0.5)      # お世話の スマホが 飛んで くる（第4版で ぬけて いた 音）
# ---- PUSH → 7.72 爆発（G の ブラーン）→ 7.97 神様極的中（A：合唱）----
hit(7.72, 'G', 1.05, braam_=True, boom_=False); put(FX, 7.72, subdrop(1.0, 100, 32), 0.35)
choir_ch(7.97, 9.6, 0.1, 0.05)
# ---- 8.0〜12.9 決め フレーズ①（お世話の 抽選）：A → F → G。射的の 前（12.4〜12.8）は スタッター → プチュンで 止まる ----
put(DR, 8.0, crash(2.4, 0.9), 0.38)
four(8.0, 13.2, 1.0); gallop(8.0, 13.2, 1.0); ost(8.0, 12.9, 0.075); padsw(8.0, 12.9, 0.05, 3000)
lead(8.0, 1, major=True); lead(9.6, 2); lead(11.2, 3)
for tb in (9.6, 11.2):
    put(DR, tb, crash(1.6, 0.6), 0.22)
# ---- 13.45 激馬熱馬 → 13.6〜15.2（A）----
kicks.append(13.55)
four(13.6, 14.8, 1.0, skip_first=True); gallop(13.6, 14.8, 1.0); ost(13.6, 15.2, 0.075); padsw(13.6, 15.2, 0.05, 3000)
choir_ch(13.55, 15.2, 0.1, 0.05)
put(DR, 14.8, K2, 0.85); kicks.append(14.8); put(BS, 14.8, reese(mhz(33), 0.35, 2400), 0.5)
put(DR, 14.2, crash(1.0, 0.35, rev=True), 0.32)
# ---- 15.2 カードバトル：半分の 速さ（808・暗い 弦）→ 16.8 E で ためる → 18.25 逆転の 爆発 ----
hit(15.2, 'Am', 0.9, metal_=True)
put(FX, 15.48, orch_hit(['A3', 'C4', 'E4', 'A4']), 0.45)
put(DR, 16.0, CLP, 0.6); put(DR, 16.0, SNR, 0.35); put(SEND, 16.0, CLP, 0.15)
put(DR, 16.2, K2, 0.9); kicks.append(16.2)
for k in range(12):
    put(DR, 15.2 + S16 * k, CHT, 0.06 + 0.07 * (k % 2 == 0), (-0.2, 0.2)[k % 2])
for k in range(8):
    put(DR, 16.4 + 0.05 * k, CHT, 0.07 + 0.012 * k, (-0.2, 0.2)[k % 2])
put(BS, 15.2, b808(mhz(33), 0.6), 0.6); put(BS, 15.9, b808(mhz(33), 0.1), 0.5)
put(BS, 16.0, b808(mhz(36), 0.32, mhz(33)), 0.55); put(BS, 16.4, b808(mhz(28), 0.36), 0.55)
ost(15.2, 16.8, 0.05, 0); padsw(15.2, 16.8, 0.035, 1100)
kicks.append(16.817)
four(16.8, 18.0, 1.0, clap_=False, oh=False, skip_first=True); gallop(16.8, 18.0, 0.9, (900, 2600))
ost(16.8, 18.25, 0.08); padsw(16.8, 18.25, 0.04, 2000)
for a_, b_, st in ((17.6, 17.9, 0.2), (17.9, 18.05, 0.1), (18.05, 18.2, 0.05)):
    t = a_
    while t < b_ - 1e-6:
        put(DR, t, SNR, 0.22 + 0.4 * (t - 17.6) / 0.6, (-0.25, 0.25)[int(round(t * 20)) % 2]); t += st
# ---- 18.4〜21.6 逆転勝利 → バトルコイン（A → G）----
four(18.4, 20.8, 1.0); put(DR, 18.4, crash(2.0, 0.8), 0.3)
gallop(18.4, 21.6, 1.0); ost(18.4, 21.6, 0.075); padsw(18.4, 21.6, 0.05, 3000)
choir_ch(18.25, 20.8, 0.09, 0.05)
lead(18.4, 1, major=True); lead(20.0, 4, major=True, upto=8)
put(DR, 20.8, K2, 0.85); kicks.append(20.8)
hit(21.2, 'G', 0.8, boom_=False)                                               # 結果ボードの
for nt, s_, d in (('B4', 0, 2), ('D5', 2, 2)):
    put(LD, 21.2 + S16 * s_, hook_note(mhz(mi(nt)), S16 * d - 0.02), 0.3)
put(DR, 20.6, crash(1.0, 0.35, rev=True), 0.3)
# ---- 21.6〜31.2 さいごの 決め フレーズ（Am F G Am F G）：合唱も 入る ----
put(DR, 21.6, crash(2.4, 0.9), 0.4)
four(21.6, 31.2, 1.0); gallop(21.6, 31.2, 1.0); ost(21.6, 31.2, 0.08); padsw(21.6, 31.2, 0.055, 3200)
choir_ch(24.8, 31.2, 0.09, 0.1)
lead(21.6, 1); lead(23.2, 2); lead(24.8, 3); lead(26.4, 4); lead(28.0, 2); lead(29.6, 3)
for tb in (23.2, 24.8, 26.4, 28.0, 29.6):
    put(DR, tb, crash(1.6, 0.6), 0.2)
hit(24.8, 'G', 0.75, kick_=False, boom_=False)       # 推し馬を
hit(26.4, 'Am', 0.75, kick_=False, boom_=False)      # レースのデータを入れて
hit(28.4, 'F', 0.75, kick_=False, boom_=False)       # 初心者から！
hit(29.2, 'F', 0.75, kick_=False, boom_=False)       # 自分だけの 競馬の教科書を
hit(30.0, 'G', 0.9, kick_=False, boom_=False); put(FX, 30.0, brass(['G3', 'B3', 'D4', 'G4'], 0.8, 0.5), 0.7)      # 完成させよう！
# ---- 31.2 おわり：アイコン（A の ブラーン）→ TENGER Ⅲ → 完全自動分析エンジン → A F G → A ----
hit(31.22, 'A', 1.1, braam_=True, metal_=True); put(FX, 31.22, subdrop(1.2, 95, 30), 0.35); put(FX, 31.2, thunder(1.0), 0.3)
choir_ch(31.2, 34.4, 0.11, 0.04)
put(FX, 31.55, orch_hit(['A2', 'E3', 'A3', 'C#4', 'E4']), 0.8); put(DR, 31.55, kick(True), 0.85); put(DR, 31.55, crash(1.6, 0.6), 0.3); kicks.append(31.55)
put(FX, 32.0, brass(['F3', 'A3', 'C4', 'F4'], 0.7, 0.5), 0.8); put(FX, 32.8, brass(['G3', 'B3', 'D4', 'G4'], 0.7, 0.5), 0.8)
four(32.0, 33.2, 0.95); gallop(32.0, 33.6, 0.95); ost(32.0, 33.6, 0.07); padsw(32.0, 33.6, 0.05, 3000)
for k in range(8):
    put(DR, 33.2 + 0.05 * k, SNR, 0.25 + 0.06 * k, (-0.25, 0.25)[k % 2])
put(DR, 33.6, kick(True), 0.95); kicks.append(33.6); put(DR, 33.6, crash(2.0, 0.8), 0.4); put(DR, 33.6, boom(1.4), 0.5)
put(FX, 33.6, brass(['A3', 'C#4', 'E4', 'A4'], 0.75, 0.45), 0.85); put(FX, 33.6, orch_hit(['A2', 'E3', 'A3', 'C#4', 'E4']), 0.7)
put(BS, 33.6, reese(mhz(33), 0.75, 1800), 0.55)
for t0, nt, L in ((31.2, 'E6', 0.76), (32.0, 'F6', 0.76), (32.8, 'G6', 0.76), (33.6, 'A6', 0.78)):
    put(LD, t0, hook_note(mhz(mi(nt)), L), 0.3); put(LD, t0, hook_note(mhz(mi(nt) - 12), L), 0.12)

MUTE = [(T4(a), T4(b)) for a, b in MUTE if T4(a) is not None and T4(b) is not None]
# ================= サイドチェイン・ミックス =================
def duck(depth, tau=0.09):
    g = np.ones(N)
    for tk in kicks:
        i0 = int(tk * SR); n = min(int(0.35 * SR), N - i0)
        if n <= 0:
            continue
        t_ = tt(n)
        g[i0:i0 + n] = np.minimum(g[i0:i0 + n], 1 - depth * np.exp(-t_ / tau) * (1 - np.exp(-t_ / 0.003)))
    return g[:, None]


DR = filt(DR, 'highpass', 40); BS = filt(BS, 'highpass', 40); CH = filt(CH, 'highpass', 50)      # いちばん 低い 所（スマホでは 聞こえない）を へらす
BS *= duck(0.3); CH *= duck(0.5); LD *= duck(0.22)
DLY = pingpong(LD, 0.3, 0.36)
SEND += CH * 0.2 + LD * 0.22 + FX * 0.18 + DLY * 0.15
ir_n = int(1.6 * SR); t_ = tt(ir_n)
ir = rng.standard_normal((ir_n, 2)) * np.exp(-t_ / 0.42)[:, None]
ir = filt(ir, 'lowpass', 6000); ir[:int(0.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([fftconvolve(SEND[:, c], ir[:, c])[:N] for c in range(2)], 1)
GD, GB, GC, GL, GF, GR = (float(v) for v in os.environ.get('GAINS', '0.62,1.5,2.3,2.2,1.12,0.4').split(','))
parts = {'drums': DR * GD, 'bass': BS * GB, 'chords': CH * GC, 'lead': (LD + DLY * 0.3) * GL, 'fx': FX * GF, 'reverb': wet * GR}
for nm_ in ('drums', 'bass', 'chords', 'lead', 'reverb'):      # 射的の 前：音を こまかく くり返す（効果音は そのまま）
    stutter(parts[nm_], 12.4, 12.6, S16); stutter(parts[nm_], 12.6, 12.8, S16 / 2)
for a_, b_ in MUTE:      # 音楽を 止める 間（プチュンの 後：効果音は のこす）
    i0_, i1_ = int(a_ * SR), int(b_ * SR); k_ = np.ones(N); k_[i0_:i1_] = 0; k_[i0_ - 240:i0_] = np.linspace(1, 0, 240)
    for nm_ in ('drums', 'bass', 'chords', 'lead', 'reverb'):
        parts[nm_] = parts[nm_] * k_[:, None]
if os.environ.get('BANDS'):      # 確かめ 用：部分ごとの 低い 音の 量
    for k_, v_ in parts.items():
        sg_ = v_[int(2.4 * SR):int(31.2 * SR)].mean(1); F_ = np.abs(np.fft.rfft(sg_)) ** 2; f_ = np.fft.rfftfreq(len(sg_), 1 / SR)
        print('   ', k_, ' '.join(f'{lo}-{hi}:{10 * np.log10(F_[(f_ >= lo) & (f_ < hi)].sum() + 1e-9):5.1f}' for lo, hi in ((20, 60), (60, 120), (120, 250), (250, 500), (500, 2000), (2000, 8000))))
mix = sum(parts.values())
_m = slice(int(2.4 * SR), int(31.2 * SR)); _tot = np.sqrt(np.mean(mix[_m] ** 2))
for k_, v_ in parts.items():
    print(f'  {k_:7s} {20 * np.log10(np.sqrt(np.mean(v_[_m] ** 2)) / _tot + 1e-12):6.1f} dB')
mix = filt(mix, 'highpass', 30)
fade = np.ones(N); i0 = int(33.75 * SR); fade[i0:] = 0.5 * (1 + np.cos(np.pi * np.linspace(0, 1, N - i0) ** 2))
mix *= fade[:, None]
fi = int(0.01 * SR); mix[:fi] *= np.linspace(0, 1, fi)[:, None]
rms = np.sqrt(np.mean(mix[_m] ** 2)); mix *= float(os.environ.get('RMS', '0.2')) / rms
mix = np.tanh(mix * 1.2) / 1.2
mix *= 0.89 / np.max(np.abs(mix))
mix *= 10 ** (float(os.environ.get('GAIN_DB', '-2.9')) / 20)
wavfile.write(OUT, SR, (mix * 32767).astype(np.int16))
print('ok', OUT, 'peak', round(float(np.max(np.abs(mix))), 3))
