# 説明動画「レースの読み取り方」（第10版・34.39秒）の BGM と 効果音：A マイナーの エピック・トラップ（説明 125BPM・3分割から 150BPM）・48kHz ステレオ → /tmp/cm9/bgm9.wav（時刻は cm9.html の T と 同じ）
# 画面（cm9.html）と 同じ 時刻で 鳴らす。音色の 道具は bgm7.py・bgm8.py と 同じ（ここに 写した）
# アプリの 音：PUSH（ios/fx_assets/sfx_hit_push.m4a → /tmp/cm9/sfx_push.wav）・神様極的中の プチュン（ios/tc_assets/tc_se_gk_pchun3.m4a → /tmp/cm9/sfx_gkpchun.wav）
# 場面（動画の 時刻）：題名 0〜1.92・STEP1 1.92〜6.24・STEP2 6.24〜10.56・STEP3 10.56〜13.44・STEP4 13.44〜17.28・STEP5 17.28〜23.04
#       横の 3分割 23.04〜26.24・神様が 顔を 上げる 26.24〜27.71・プチュン 27.71（上を 向ききる 前・真っ暗）→ 光の シーン（だんだん 強く）・金の 字 30.19〜34.39
import os
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000; DUR = 34.39; N = int(SR * DUR)      # 第8版（動画の 長さ）
BEAT = 0.4; BAR = 1.6
rng = np.random.default_rng(20261217)
OUT = os.environ.get('OUT', '/tmp/cm9/bgm9.wav')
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
    'Am': (['A3', 'C4', 'E4'], 'A1'), 'F': (['F3', 'A3', 'C4'], 'F1'), 'G': (['G3', 'B3', 'D4'], 'G1'), 'C': (['C4', 'E4', 'G4'], 'C2'),
    'E': (['E3', 'G#3', 'B3'], 'E1'), 'Em': (['E3', 'G3', 'B3'], 'E1'),
}


def pad(notes, t0, length, g=0.16, lp=2600):
    n = int((length + 0.4) * SR); tt_ = tt(n); y = np.zeros((n, 2))
    for nt in notes:
        y += supersaw(hz(nt), n, 7, 0.2)
    y = filt(y, 'lowpass', lp) * np.interp(tt_, [0, 0.08, length, length + 0.4], [0, 1, 0.9, 0])[:, None]
    put(CH, t0, y, g)


def wav(path):
    sr, x = wavfile.read(path); x = x.astype(np.float64) / 32768.0
    return x if x.ndim == 2 else np.stack([x, x], 1)


def whoosh_at(tc, length=0.55, g=0.32, **kw):
    put(FX, tc - 0.62 * length, whoosh(length, **kw), g)


def big_hit(t0, notes, g=1.0, thunder_=False):
    put(DR, t0, kick(True), 1.0 * g); put(DR, t0, boom(1.4), 0.8 * g); put(DR, t0, crash(2.4, 0.85), 0.45 * g)
    put(FX, t0, orch_hit(notes), 0.85 * g); put(SEND, t0, orch_hit(notes), 0.25 * g)
    if thunder_:
        put(FX, t0 - 0.02, thunder(1.2), 0.4 * g)


def shutter():      # スクショの「カシャ」（短い クリック 2つ ＋ 雑音）
    n = int(0.16 * SR); t_ = tt(n)
    c1 = filt(rng.standard_normal(n), 'bandpass', [1800, 7000]) * np.exp(-t_ / 0.006)
    c2 = np.zeros(n); i = int(0.07 * SR); c2[i:] = (filt(rng.standard_normal(n - i), 'bandpass', [1200, 6000]) * np.exp(-tt(n - i) / 0.012))
    body = np.sin(2 * np.pi * 220 * t_) * np.exp(-t_ / 0.02) * 0.3
    return ramp(c1 * 0.9 + c2 * 0.8 + body, 0.0005, 0.01)


def chime(t0, notes, g=0.11, gap=0.06):
    for i, nt in enumerate(notes):
        put(FX, t0 + gap * i, bell(hz(nt), 1.0, 0.3, 1.1), g, (-0.4, 0.4)[i % 2])


T = {'s1': 1.6, 's2': 5.2, 's3': 8.8, 's4': 11.2, 's5': 14.4, 'mon': 19.2, 'fin': 22.4, 'pc': 23.87, 'end': 26.35, 'last': 30.55}      # cm9.html の T と 同じ（中の 時刻）
SL = 1.2                      # 第5版：説明の あいだ（題名〜STEP5）を 1.2倍 ゆっくり（cm9.html の SLOW と 同じ）→ 150BPM が 125BPM に
TUT = T['mon'] * SL


def o(x):      # 中の 時刻 → 動画の 時刻
    return x * SL if x <= T['mon'] else x + TUT - T['mon']


TO = {k: o(v) for k, v in T.items()}
assert abs(TO['last'] - DUR) < 1e-6, (TO['last'], DUR)
BT = BEAT * SL                # 説明の あいだの 1拍
# ===== 第10版（12/18 1:56「BGMもうちょいカッコよく」）：A マイナーの エピック・トラップ =====
#   808 の 低い ベース・3拍めの クラップ・はねる キック・ハイハットの ロール・ブラーム（ブォーン）・スタッカートの 弦・のこぎり波の アルペジオ
SUB = bus()      # 808（キックで へこませない）
SFXB = bus()     # アプリの 操作の 音（鳴る ところで 音楽を 少し よけさせる）


def k808(f, length=0.9, g=1.0):
    n = int(length * SR); t = tt(n)
    fr = f * (1 + 0.9 * np.exp(-t / 0.025))
    y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / max(0.25, length * 0.6))
    y = np.tanh(2.6 * y) / np.tanh(2.6)
    return ramp(y * g, 0.001, 0.03)


def clap(v=1.0):
    n = int(0.32 * SR); y = np.zeros(n)
    for d in (0.0, 0.010, 0.021):
        i = int(d * SR); m = n - i
        y[i:] += filt(rng.standard_normal(m), 'bandpass', [900, 3400]) * np.exp(-tt(m) / 0.007)
    i = int(0.029 * SR); m = n - i
    y[i:] += filt(rng.standard_normal(m), 'bandpass', [700, 4200]) * np.exp(-tt(m) / 0.085) * 0.8
    return ramp(np.stack([y, np.roll(y, 37)], 1) * v * 0.7, 0.0005, 0.02)


def braam(notes, length=1.4, g=0.5):
    n = int(length * SR); t = tt(n); y = np.zeros((n, 2))
    for nt in notes:
        y += supersaw(hz(nt), n, 7, 0.32)
    k = np.interp(t, [0, 0.06, length * 0.45, length], [0.15, 1, 0.45, 0.1])[:, None]
    y = filt(y, 'lowpass', 420) * (1 - k) + filt(y, 'lowpass', 2800) * k
    y = np.tanh(2.0 * y) / np.tanh(2.0)
    env = np.interp(t, [0, 0.025, length * 0.65, length], [0, 1, 0.75, 0])[:, None]
    return y * env * g / np.sqrt(len(notes))


def stacc(notes, length=0.1, g=0.3):
    n = int((length + 0.1) * SR); t = tt(n); y = np.zeros((n, 2))
    for nt in notes:
        y += supersaw(hz(nt), n, 5, 0.12)
    y = filt(y, 'lowpass', 2400) * np.exp(-t / (length * 0.7))[:, None]
    return ramp(y * g / np.sqrt(len(notes)), 0.003, 0.03)


def sawpluck(f, length=0.22, g=0.3):
    n = int(length * SR); t = tt(n)
    y = saw(f, n) + 0.6 * saw(f * 1.006, n)
    k = np.exp(-t / 0.045)
    y = (filt(y, 'lowpass', 700) * (1 - k) + filt(y, 'lowpass', 5200) * k) * np.exp(-t / (length * 0.4))
    return ramp(y * g, 0.001, 0.02)


def timp(f, v=1.0):
    n = int(1.0 * SR); t = tt(n)
    fr = f * (1 + 0.22 * np.exp(-t / 0.04))
    y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / 0.45) + filt(rng.standard_normal(n), 'lowpass', 1000) * np.exp(-t / 0.03) * 0.35
    return ramp(y * v, 0.001, 0.05)


def tremolo(notes, length, g=0.2, rate=12.0):
    n = int(length * SR); t = tt(n); y = np.zeros((n, 2))
    for nt in notes:
        y += supersaw(hz(nt), n, 5, 0.15)
    y = filt(y, 'lowpass', 3200) * (0.55 + 0.45 * np.sin(2 * np.pi * rate * t))[:, None]
    return y * g / np.sqrt(len(notes))


def up(nt, k=1):
    return nt[:-1] + str(int(nt[-1]) + k)


CH2 = {'Am': (['A2', 'E3', 'A3', 'C4', 'E4'], 'A1'), 'F': (['F2', 'C3', 'F3', 'A3', 'C4'], 'F1'), 'C': (['C3', 'G3', 'C4', 'E4', 'G4'], 'C2'),
       'G': (['G2', 'D3', 'G3', 'B3', 'D4'], 'G1'), 'E': (['E2', 'B2', 'E3', 'G#3', 'B3'], 'E1')}

# ---- 題名（0〜1.92）：重い 一撃 ＋ ブラーム → 弦の きざみで 盛り上げて STEP1 へ ----
put(DR, 0.0, kick(True), 0.9); put(DR, 0.0, boom(1.8, 30, 70, 0.6), 0.75); put(DR, 0.0, crash(2.4, 0.9), 0.35)
put(FX, 0.0, orch_hit(['A2', 'E3', 'A3', 'C4', 'E4']), 0.5); put(FX, 0.0, braam(['A1', 'E2', 'A2', 'C3'], 1.9, 0.9), 0.75)
put(SEND, 0.0, braam(['A1', 'E2', 'A2'], 1.9, 0.5), 0.4); put(SUB, 0.0, k808(hz('A1'), 1.8, 0.9), 0.9)
for i, nt in enumerate(['E6', 'A6', 'C7']):      # アイコンに 光が 走る
    put(FX, o(0.6 + 0.08 * i), bell(hz(nt), 0.7, 0.25, 1.3), 0.05, (-0.4, 0.4)[i % 2])
for k in range(8):                              # 0.96〜1.92：弦の きざみ（16分）が だんだん 大きく
    put(CH, 2 * BT + k * BT / 4, stacc(['A2', 'E3', 'A3'] if k % 2 == 0 else ['E3', 'A3', 'C4'], 0.09), 0.2 + 0.5 * k / 7)
put(FX, 2 * BT, riser(2 * BT, 300, 7000), 0.2)

# ---- 説明の あいだ（1.92〜23.04・125BPM・11小節）：Am→F→C→G をくり返し、さいごは E で 3分割へ ----
PROG = ['Am', 'F', 'C', 'G', 'Am', 'F', 'C', 'G', 'Am', 'F', 'E']
BARL = 4 * BT; S16 = BT / 4
for bi, ch in enumerate(PROG):
    tb = TO['s1'] + bi * BARL
    if tb >= TO['mon'] - 1e-6: break
    notes, root = CH2[ch]; f = hz(root)
    pad(notes[1:], tb, BARL, 0.06, 1500)                                           # 暗い パッド（キックで へこむ）
    ks = sorted(set([0, 10] + ([7] if bi % 2 == 1 else []) + ([14] if bi % 4 == 3 else [])))
    for j, k in enumerate(ks):                                                      # はねる キック ＋ 808
        put(DR, tb + k * S16, kick(), 0.85 if k == 0 else 0.6); kicks.append(tb + k * S16)
        nx = ks[j + 1] if j + 1 < len(ks) else 16
        put(SUB, tb + k * S16, k808(f * (2 if k == 14 else 1), (nx - k) * S16 + 0.05, 0.9), 0.8)
    put(DR, tb + 8 * S16, clap(), 0.55); put(DR, tb + 8 * S16, snare(0.6), 0.22); put(SEND, tb + 8 * S16, clap(), 0.18)      # 3拍めの クラップ
    for k in range(0, 16, 2):                                                       # ハイハット（8分）
        put(DR, tb + k * S16, hat(v=0.55), 0.11, 0.25)
    if bi % 2 == 1:                                                                 # 2小節ごとに 16分
        for k in range(12, 16):
            put(DR, tb + k * S16, hat(v=0.45), 0.08, -0.25)
    if bi % 4 == 3:                                                                 # 4小節めの おわりは 32分の ロール
        for q in range(8):
            put(DR, tb + 14 * S16 + q * S16 / 4, hat(v=0.3 + 0.06 * q), 0.07, 0.2)
    arp = [notes[2], notes[3], notes[4], up(notes[2])]                               # のこぎり波の アルペジオ（16分）
    for k, p_ in enumerate([0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 3, 1, 2]):
        put(LD, tb + k * S16, sawpluck(hz(arp[p_]), 0.18), 0.045 if bi < 2 else 0.06, (-0.35, 0.35)[k % 2])
    if bi >= 2:                                                                     # スタッカートの 弦（8分・3小節めから）
        for k in range(0, 16, 2):
            put(CH, tb + k * S16, stacc([notes[0], notes[1]] if k % 4 == 0 else [notes[1], notes[2]], 0.09), 0.2)
for t0 in (TO['s1'], TO['s2'], TO['s3'], TO['s4'], TO['s5']):                      # STEP の 変わり目：逆シンバル → 一撃 ＋ ブラーム
    ch0 = PROG[min(len(PROG) - 1, int((t0 - TO['s1'] + 1e-6) // BARL))]
    put(DR, t0 - 0.8 * SL, crash(0.8 * SL, 0.35, rev=True), 0.2); put(DR, t0, crash(1.8, 0.7), 0.2)
    put(DR, t0, boom(1.0, 30, 65, 0.4), 0.45); put(DR, t0, kick(True), 0.45)
    put(FX, t0, braam([up(CH2[ch0][1], 1)] + CH2[ch0][0][:2], 0.9, 0.6), 0.4)
    whoosh_at(t0, 0.5, 0.15)
    for i, nt in enumerate(['A5', 'C6', 'E6', 'A6']):
        put(FX, t0 + 0.05 * i, bell(hz(nt), 0.6, 0.22, 1.2), 0.03, (-0.5, 0.5)[i % 2])

# ---- 効果音（説明・cm9.html と 同じ 中の 時刻 → o() で 動画の 時刻へ）：アプリの 操作の 音は SFXB ----
s1, s2, s3, s4, s5 = T['s1'], T['s2'], T['s3'], T['s4'], T['s5']
for i in range(3):
    c0 = s1 + 1.2 * i
    put(SFXB, o(c0 + 0.8), shutter(), 0.55); whoosh_at(o(c0 + 1.05), 0.3, 0.1)
    if i: whoosh_at(o(c0 + 0.12), 0.25, 0.08)
for t0 in (s2 + 0.4, s2 + 1.55, s4 + 0.3, s4 + 1.2, s4 + 2.0, s5 + 1.45, s5 + 1.85, s5 + 3.6):
    put(SFXB, o(t0), tap(), 0.4)
for t0, nt in ((s2 + 1.0, 'E6'), (s2 + 1.15, 'G6'), (s2 + 1.3, 'C7')):
    put(SFXB, o(t0), bell(hz(nt), 0.6, 0.2, 1.0), 0.09)
whoosh_at(o(s2 + 0.62), 0.35, 0.12); whoosh_at(o(s2 + 1.75), 0.3, 0.1)
for q in range(9):   # 読み取り中の 電子音
    put(SFXB, o(s2 + 1.95 + 0.09 * q), beep(hz(('A6', 'E7', 'C7', 'A7')[q % 4]), 0.022), 0.035, (-0.4, 0.4)[q % 2])


def chimeB(t0, notes, g=0.11, gap=0.06):
    for i, nt in enumerate(notes):
        put(SFXB, t0 + gap * i, bell(hz(nt), 1.0, 0.3, 1.1), g, (-0.4, 0.4)[i % 2])


chimeB(o(s2 + 2.8), ['C6', 'E6', 'G6', 'C7'], 0.1, 0.05)                    # 読み取り完了
put(FX, o(s3), orch_hit(['A2', 'E3', 'A3', 'C4', 'E4']), 0.4); put(FX, o(s3), kyuin(0.35, 700, 2800), 0.22); chimeB(o(s3 + 0.12), ['E6', 'A6', 'C7'], 0.08, 0.05)
chimeB(o(s4 + 2.2), ['A5', 'C6', 'E6', 'A6'], 0.1, 0.05)                    # 予約 完了
put(SFXB, o(s5 + 0.3), bell(hz('E6'), 0.8, 0.3, 1.0), 0.08)
for t0 in (s5 + 2.0, s5 + 2.4, s5 + 2.8, s5 + 2.88):                    # テンキー
    put(SFXB, o(t0), beep(hz('A6'), 0.02), 0.06); put(SFXB, o(t0), tap(), 0.16)
put(SFXB, o(s5 + 3.85), wav('/tmp/cm9/sfx_push.wav'), 0.7)                     # PUSH（アプリの 音）
put(FX, TO['mon'] - 0.8 * SL, riser(0.8 * SL, 300, 8000), 0.4); put(DR, TO['mon'] - 0.8 * SL, crash(0.8 * SL, 0.35, rev=True), 0.35)
put(SFXB, o(s5 + 4.5), tap(), 0.45)

# ---- 横の 3分割（23.04〜26.24・150BPM・2小節）：ドロップ（4つ打ち・808 の 8分・スタッカートの 弦・ブラス の メロディ） ----
m0 = TO['mon']; MB = BEAT; S16M = MB / 4
MONP = [(m0, 'Am'), (m0 + 0.8, 'F'), (m0 + 1.6, 'G'), (m0 + 2.4, 'E')]
for (a, ch), b in zip(MONP, [x[0] for x in MONP[1:]] + [TO['fin']]):
    notes, root = CH2[ch]; f = hz(root); tb = a; j = 0
    while tb < b - 1e-6:
        kicks.append(tb); put(DR, tb, kick(True), 0.85)
        if j % 2 == 1:
            put(DR, tb, clap(), 0.6); put(DR, tb, snare(), 0.45); put(SEND, tb, clap(), 0.2)
        for q in range(4):
            put(DR, tb + q * S16M, hat(v=0.75 if q % 2 else 0.5), 0.15, (-0.3, 0.3)[q % 2])
        put(DR, tb + MB / 2, hat(True, 0.8), 0.13, 0.2)
        for q in range(2):                                                          # 808 と ベース（8分で 走る）
            put(SUB, tb + q * MB / 2, k808(f * (1 if q == 0 else 2), MB / 2 + 0.02, 0.9), 0.75)
            put(BS, tb + q * MB / 2, bass_note(f * 2, MB / 2 - 0.02), 0.35)
        put(CH, tb + MB / 2, stab(notes[1:], 0.16, 3800), 0.45)
        for q in range(4):                                                          # スタッカートの 弦（16分）
            put(CH, tb + q * S16M, stacc([notes[1], notes[2]] if q % 2 == 0 else [notes[2], notes[3]], 0.07), 0.2)
        j += 1; tb += MB
    pad(notes[1:], a, b - a, 0.09, 2400)
big_hit(m0, ['A2', 'E3', 'A3', 'C4', 'E4', 'A4'], 1.0, True)
put(FX, m0, braam(['A1', 'E2', 'A2', 'C3', 'E3'], 1.3, 0.9), 0.6); put(SUB, m0, k808(hz('A1'), 0.8, 1.0), 0.6)
for t0, nts in ((m0 + 0.35, ['F2', 'C3', 'F3', 'A3', 'C4']), (m0 + 0.7, ['G2', 'D3', 'G3', 'B3', 'D4'])):      # 2本め・3本めの 帯が 入る
    put(FX, t0, orch_hit(nts), 0.72); put(DR, t0, crash(1.4, 0.6), 0.3); whoosh_at(t0, 0.3, 0.24)
whoosh_at(m0, 0.4, 0.3)
put(FX, m0 + 0.05, kyuin(0.45, 800, 3400), 0.35)
MEL = [('E6', 0, 2), ('A6', 2, 2), ('G6', 4, 1), ('F6', 5, 1), ('E6', 6, 2), ('D6', 8, 1), ('E6', 9, 1), ('G6', 10, 2), ('B6', 12, 2)]
for nt, s_, d in MEL:   # ブラス 風の メロディ（1オクターブ 下も かさねて 太く）
    put(LD, m0 + 0.4 + 0.2 * s_, lead_note(hz(nt), 0.2 * d - 0.02, 0.26), 0.36)
    put(LD, m0 + 0.4 + 0.2 * s_, lead_note(hz(up(nt, -1)), 0.2 * d - 0.02, 0.26), 0.18)
for k_ in range(8):
    put(DR, TO['fin'] - 0.4 + 0.05 * k_, snare(0.3 + 0.08 * k_), 0.5, (-0.25, 0.25)[k_ % 2])

# ---- 神様が 顔を 上げる（26.24〜27.71）：低い うなり・ティンパニの ロール・弦の トレモロが ふくらんで → 上を 向ききる 前に プチュン ----
f0, pc = TO['fin'], TO['pc']
n = int((pc - f0 + 0.2) * SR); t_ = tt(n)
drone = filt(supersaw(hz('A1'), n, 5, 0.15) + 0.7 * supersaw(hz('E2'), n, 5, 0.12), 'lowpass', 420) * np.interp(t_, [0, 0.3, pc - f0, pc - f0 + 0.2], [0, 1, 1.3, 0])[:, None]
put(CH, f0, drone, 0.5)
big_hit(f0, ['A1', 'E2', 'A2', 'C3', 'E3'], 0.75, True)
put(FX, f0, braam(['A1', 'E2', 'A2'], 1.2, 0.8), 0.5)
tr = tremolo(['A3', 'E4', 'A4', 'C5'], pc - f0 + 0.05, 0.3, 14.0); tr *= np.clip(tt(len(tr)) / (pc - f0), 0, 1)[:, None] ** 1.5
put(CH, f0, tr, 0.6)
tq, gq = f0 + 0.15, 0.16
while tq < pc - 0.02:                                                                # ティンパニ：だんだん 速く・大きく
    put(DR, tq, timp(hz('A1'), 0.45 + 0.55 * (tq - f0) / (pc - f0)), 0.4, rng.uniform(-0.2, 0.2)); tq += gq; gq = max(0.035, gq * 0.84)
for t0, gg in ((f0 + 0.45, 0.55), (f0 + 0.8, 0.65), (f0 + 1.1, 0.75), (f0 + 1.32, 0.85)):
    put(DR, t0, boom(0.7, 30, 60, 0.25), gg); put(DR, t0 + 0.14, boom(0.5, 32, 50, 0.18), gg * 0.6)
put(FX, f0 + 0.35, riser(pc - f0 - 0.35, 200, 9000), 0.38)
put(FX, f0 + 0.15, thunder(1.2), 0.3); put(FX, f0 + 0.95, thunder(0.9), 0.28)
put(FX, pc, wav('/tmp/cm9/sfx_gkpchun.wav'), 0.95)          # プチュン（アプリの 音：重い インパクト → プツン）

# ---- 光の シーン（27.96〜30.19）：光が だんだん 強く（第8版）→ 金の 字へ ----
d0, e1 = TO['pc'] + 0.3, TO['end']
put(FX, d0, riser(e1 - d0, 240, 7000), 0.12)
n_ = int((e1 - d0 + 0.3) * SR); t_ = tt(n_)
sw = sum(supersaw(hz(nt), n_, 5, 0.2) for nt in ['A3', 'E4', 'A4', 'C#5'])
sw = filt(sw, 'lowpass', 2400) * (np.clip(t_ / (e1 - d0), 0, 1) ** 2 * np.interp(t_, [0, e1 - d0, e1 - d0 + 0.3], [1, 1, 0]))[:, None]
put(FX, d0, sw, 0.05)                                                     # 小さく ふくらむ 和音（金の 字の 和音へ つなぐ）
for i in range(28):                                                        # きらきら：後ろほど 細かく・大きく
    q = ((i + rng.uniform(0, 0.6)) / 28) ** 0.6
    put(FX, d0 + (e1 - d0) * q, bell(hz(('E7', 'A7', 'C#7', 'B6', 'E6')[i % 5]), 0.6, 0.2, 1.3), 0.01 + 0.035 * q, rng.uniform(-0.7, 0.7))

# ---- おわり（30.19〜34.39）：金の 字・A メジャーの 大きな 和音（ブラーム ＋ 808 ＋ ブラス ＋ 鐘） ----
e0 = TO['end']
put(DR, e0, kick(True), 0.8); put(DR, e0, boom(2.2, 28, 60, 0.8), 0.7); put(DR, e0, crash(3.0, 1.1), 0.35)
put(FX, e0, orch_hit(['A2', 'E3', 'A3', 'C#4', 'E4']), 0.5); put(FX, e0, braam(['A1', 'E2', 'A2', 'C#3', 'E3'], 2.6, 0.8), 0.5)
put(SUB, e0, k808(hz('A1'), 3.0, 0.9), 0.8)
pad(['A3', 'C#4', 'E4', 'B4'], e0, 3.6, 0.12, 3200)
chime(e0, ['A5', 'C#6', 'E6', 'A6', 'C#7', 'E7'], 0.07, 0.07)
for i in range(16):
    t0 = e0 + 0.2 + 0.18 * i + rng.uniform(0, 0.05)
    put(FX, t0, bell(hz(('E7', 'A7', 'C#7', 'B6')[i % 4]), 0.6, 0.2, 1.3), 0.03 + 0.015 * rng.random(), rng.uniform(-0.7, 0.7))
put(FX, e0 + 0.4, brass(['A3', 'C#4', 'E4', 'A4'], 1.2, 0.4), 0.45)

# ================= ミックス =================
def duck(depth, tau=0.09):
    gg = np.ones(N)
    for tk in kicks:
        i0 = int(tk * SR); n_ = min(int(0.35 * SR), N - i0); t2 = tt(n_)
        gg[i0:i0 + n_] = np.minimum(gg[i0:i0 + n_], 1 - depth * np.exp(-t2 / tau) * (1 - np.exp(-t2 / 0.003)))
    return gg[:, None]


BS *= duck(0.5); CH *= duck(0.35); LD *= duck(0.15)
for b_, g_ in ((CH, 0.25), (LD, 0.3), (FX, 0.2)):
    SEND += b_ * g_
ir_n = int(1.6 * SR); t_ = tt(ir_n)
ir = rng.standard_normal((ir_n, 2)) * np.exp(-t_ / 0.42)[:, None]
ir = filt(ir, 'lowpass', 6000); ir[:int(0.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([fftconvolve(SEND[:, c], ir[:, c])[:N] for c in range(2)], 1)
music = DR * 0.7 + BS * 1.9 + CH * 1.6 + LD * 2.6 + SUB * float(os.environ.get('SUBG', '1.0')) + wet * 0.35
tut = np.ones(N); j0, j1 = int((TO['mon'] - 0.4) * SR), int(TO['mon'] * SR); tut[:j0] = float(os.environ.get('TUTG', '0.75')); tut[j0:j1] = np.linspace(tut[0], 1, j1 - j0)      # 説明の あいだの 音楽を 少し 大きく
music *= tut[:, None]
cut = np.ones(N); i0, i1 = int(TO['pc'] * SR), int(TO['end'] * SR); cut[i0:i1] = 0      # プチュンの あとは 音楽を 切る（アプリの プチュンの 音だけ）
cut[i0 - int(0.01 * SR):i0] = np.linspace(1, 0, int(0.01 * SR))
music *= cut[:, None]
# アプリの 操作の 音が 鳴る ところは 音楽を 少し よける（最大 -3.5dB）
fr_ = int(0.01 * SR); nf_ = N // fr_; ev = np.abs(SFXB[:nf_ * fr_]).max(1).reshape(nf_, fr_).max(1)
sm = np.zeros(nf_); acc = 0.0
for i_ in range(nf_):
    acc = max(ev[i_], acc * 0.86); sm[i_] = acc      # すぐ 下げて ゆっくり もどす
dk = 1 - 0.33 * np.clip(sm / 0.25, 0, 1)
music *= np.interp(np.arange(N), np.arange(nf_) * fr_, dk)[:, None]
if os.environ.get('DIAG'):
    w_ = slice(int(TO['s1'] * SR), int(TO['mon'] * SR)); print('説明の あいだ RMS：音楽', round(float(np.sqrt(np.mean(music[w_] ** 2))), 4), '操作の 音', round(float(np.sqrt(np.mean(SFXB[w_] ** 2))), 4))
mix = music + FX * 0.9 + SFXB * 0.9
mix = filt(mix, 'highpass', 30)
fade = np.ones(N); i0 = int((TO['last'] - 0.8) * SR); fade[i0:] = 0.5 * (1 + np.cos(np.pi * np.linspace(0, 1, N - i0)))
mix *= fade[:, None]
fi = int(0.01 * SR); mix[:fi] *= np.linspace(0, 1, fi)[:, None]
_m = slice(int(TO['s1'] * SR), int((TO['pc'] - 0.03) * SR)); rms = np.sqrt(np.mean(mix[_m] ** 2)); mix *= float(os.environ.get('RMS', '0.19')) / rms
mix = np.tanh(mix * 1.2) / 1.2
mix *= 0.89 / np.max(np.abs(mix))
mix *= 10 ** (float(os.environ.get('GAIN_DB', '-2.4')) / 20)
wavfile.write(OUT, SR, (mix * 32767).astype(np.int16))
print('ok', OUT, 'peak', round(float(np.max(np.abs(mix))), 3))
