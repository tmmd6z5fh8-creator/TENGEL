# 説明動画「レースの読み取り方」（45秒）の BGM と 効果音：150BPM・48kHz ステレオ → /tmp/cm9/bgm9.wav
# 画面（cm9.html）と 同じ 時刻で 鳴らす。音色の 道具は bgm7.py・bgm8.py と 同じ（ここに 写した）
# アプリの 音：PUSH（ios/fx_assets/sfx_hit_push.m4a → /tmp/cm9/sfx_push.wav）・神様極的中の プチュン（ios/tc_assets/tc_se_gk_pchun3.m4a → /tmp/cm9/sfx_gkpchun.wav）
# 場面：題名 0〜2.4・STEP1 スクショ 2.4〜9.6・STEP2 読み取り 9.6〜16.0・STEP3 判定 16.0〜20.0・STEP4 予約 20.0〜25.6・STEP5 結果 25.6〜32.8
#       斜め 3分割 32.8〜36.8・神様が 顔を 上げる 36.8〜38.93・プチュン 38.93（真っ暗）・金の 字 40.6〜45.0
import os
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000; DUR = 45.0; N = int(SR * DUR)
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


# ---- 題名（0〜2.4） ----
put(FX, 0.0, orch_hit(['A2', 'E3', 'A3', 'C4', 'E4']), 0.6); put(DR, 0.0, crash(2.2, 0.8), 0.35); put(DR, 0.0, boom(1.2), 0.5)
chime(0.4, ['C6', 'E6', 'G6', 'C7'], 0.08)
pad(['A2', 'E3', 'A3', 'C4', 'E4'], 0.0, 2.0, 0.09)
put(DR, 0.0, kick(True), 0.7); put(FX, 0.0, kyuin(0.5, 600, 2400), 0.18)
put(FX, 0.55, brass(['F3', 'A3', 'C4', 'F4'], 0.6, 0.45), 0.5)
put(FX, 1.6, riser(0.8, 300, 6000), 0.22)

# ---- 説明の あいだ（2.4〜32.4）：ゴージャスに（王道進行 F→G→Em→Am・ストリングスの 和音・鐘の アルペジオ・低い ベース・やわらかい 刻み） ----
CHORD.update({'Fmaj7': (['F3', 'A3', 'C4', 'E4'], 'F1'), 'Em7': (['E3', 'G3', 'B3', 'D4'], 'E1'), 'Am7': (['A3', 'C4', 'E4', 'G4'], 'A1'), 'G6': (['G3', 'B3', 'D4', 'E4'], 'G1')})
LOOP = ['Fmaj7', 'G6', 'Em7', 'Am7']
PLAN = []
t = 2.4; k = 0
while t < 32.4 - 1e-6:
    PLAN.append((t, min(t + 1.6, 32.4), LOOP[k % 4])); t += 1.6; k += 1


def strings(notes, t0, length, g=0.1):      # ゆっくり ふくらむ ストリングス
    n = int((length + 0.6) * SR); tt_ = tt(n); y = np.zeros((n, 2))
    for nt in notes:
        y += supersaw(hz(nt), n, 7, 0.25)
    y = filt(y, 'lowpass', 1700) * np.interp(tt_, [0, 0.35, length, length + 0.6], [0, 1, 0.95, 0])[:, None]
    put(CH, t0, y, g)


for a, b, ch in PLAN:
    notes, root = CHORD[ch]; f = hz(root)
    j = 0; tb = a
    while tb < b - 1e-6:
        if j % 2 == 0:
            kicks.append(tb); put(DR, tb, kick(), 0.5)
        if j % 4 == 1 or j % 4 == 3:
            put(DR, tb, snare(0.5), 0.2); put(SEND, tb, snare(0.5), 0.14)
        put(DR, tb + BEAT / 2, hat(v=0.35), 0.08, 0.25)
        put(BS, tb, bass_note(f, 0.36), 0.36)
        # 鐘の アルペジオ（4分で 上へ・オクターブ 上）
        nt = (notes + notes)[j % len(notes)]; nt = nt[:-1] + str(int(nt[-1]) + 2)
        put(LD, tb, bell(hz(nt), 0.9, 0.25, 1.0), 0.05, (-0.45, 0.45)[j % 2])
        j += 1; tb += BEAT
    strings(notes, a, b - a, 0.075)
    put(LD, a, pluck(hz(notes[0][:-1] + str(int(notes[0][-1]) + 1)), 0.9, 1.2, 0.22), 0.07, -0.2)      # 和音の 頭に やわらかい つま弾き
for t0 in (2.4, 9.6, 16.0, 20.0, 25.6):   # STEP の 変わり目：シンバルの ふくらみ → ブラスの 和音 ＋ きらきら
    put(DR, t0 - 1.0, crash(1.0, 0.35, rev=True), 0.2); put(DR, t0, crash(2.0, 0.7), 0.16)
    ch0 = next((c for x0, x1, c in PLAN if x0 <= t0 < x1), LOOP[0])      # その 時の 和音で
    put(FX, t0, brass(CHORD[ch0][0][:3], 0.9, 0.35), 0.32); put(DR, t0, boom(1.0), 0.28)
    for i, nt in enumerate(['C6', 'E6', 'G6', 'C7', 'E7']):
        put(FX, t0 + 0.06 * i, bell(hz(nt), 0.8, 0.3, 1.2), 0.045, (-0.5, 0.5)[i % 2])
    whoosh_at(t0, 0.6, 0.16)

# ---- 効果音（説明） ----
for t0 in (3.6, 6.0, 8.4):
    put(FX, t0, shutter(), 0.55); whoosh_at(t0 + 0.5, 0.35, 0.12)
for t0 in (2.6, 4.8, 7.2):
    whoosh_at(t0 + 0.2, 0.3, 0.1)
for t0 in (10.45, 11.85, 20.7, 22.2, 23.4, 27.95, 28.62, 31.4):
    put(FX, t0, tap(), 0.4)
for t0, nt in ((11.0, 'E6'), (11.25, 'G6'), (11.5, 'C7')):
    put(FX, t0, bell(hz(nt), 0.6, 0.2, 1.0), 0.09)
whoosh_at(10.75, 0.4, 0.14); whoosh_at(12.1, 0.35, 0.12)
for q in range(16):   # 読み取り中の 電子音
    put(FX, 12.3 + 0.1 * q, beep(hz(('A6', 'E7', 'C7', 'A7')[q % 4]), 0.025), 0.035, (-0.4, 0.4)[q % 2])
chime(14.0, ['C6', 'E6', 'G6', 'C7'], 0.1)                       # 読み取り完了
put(FX, 16.0, orch_hit(['C3', 'G3', 'C4', 'E4', 'G4']), 0.45); put(FX, 16.0, kyuin(0.4, 700, 2800), 0.25); chime(16.15, ['E6', 'G6', 'C7'], 0.08)
chime(23.7, ['G5', 'C6', 'E6', 'G6'], 0.1)                       # 予約 完了
put(FX, 25.85, bell(hz('E6'), 0.8, 0.3, 1.0), 0.08)
for t0 in (28.85, 29.55, 30.2, 30.3):                            # テンキー
    put(FX, t0, beep(hz('A6'), 0.02), 0.06); put(FX, t0, tap(), 0.18)
put(FX, 31.65, wav('/tmp/cm9/sfx_push.wav'), 0.75)              # PUSH（アプリの 音）
put(FX, 32.0, riser(0.8, 300, 8000), 0.4); put(DR, 32.8 - 1.0, crash(1.0, 0.35, rev=True), 0.35)
put(FX, 32.5, tap(), 0.45)

# ---- 斜め 3分割（32.8〜36.8）：一気に 盛り上げる ----
MON = [(32.8, 'Am'), (33.6, 'F'), (34.4, 'G'), (35.2, 'E'), (36.0, 'Am')]
for (a, ch), b in zip(MON, [x[0] for x in MON[1:]] + [36.8]):
    notes, root = CHORD[ch]; f = hz(root); tb = a; j = 0
    while tb < b - 1e-6:
        kicks.append(tb); put(DR, tb, kick(), 0.95)
        if j % 2 == 1:
            put(DR, tb, snare(), 0.7); put(SEND, tb, snare(), 0.16)
        put(DR, tb + BEAT / 2, hat(True, 0.9), 0.26, 0.2)
        for q, d in enumerate((0.0, 0.1, 0.3)):
            put(DR, tb + d, hat(v=0.7), 0.2, (-0.3, 0.3, -0.2)[q])
        put(BS, tb, bass_note(f, 0.17), 0.5); put(BS, tb + BEAT / 2, bass_note(f * 2, 0.17), 0.5)
        put(CH, tb + BEAT / 2, stab(notes, 0.16, 3600), 0.55)
        j += 1; tb += BEAT
    pad(notes + [notes[0][:-1] + str(int(notes[0][-1]) + 1)], a, b - a, 0.13)
big_hit(32.8, ['A2', 'E3', 'A3', 'C4', 'E4', 'A4'], 1.0, True)
for t0, nts in ((33.2, ['F2', 'C3', 'F3', 'A3', 'C4']), (33.6, ['G2', 'D3', 'G3', 'B3', 'D4'])):
    put(FX, t0, orch_hit(nts), 0.75); put(DR, t0, crash(1.6, 0.6), 0.32); whoosh_at(t0, 0.35, 0.25)
whoosh_at(32.8, 0.45, 0.3)
put(FX, 32.85, kyuin(0.5, 800, 3400), 0.4)
for i, nt in enumerate(['A5', 'C6', 'E6', 'A6', 'C7', 'E7']):
    put(FX, 33.9 + 0.05 * i, bell(hz(nt), 0.8, 0.25, 1.2), 0.07, (-0.5, 0.5)[i % 2])
MEL = [('E6', 0, 2), ('A6', 2, 2), ('G6', 4, 1), ('F6', 5, 1), ('E6', 6, 2), ('D6', 8, 2), ('E6', 10, 1), ('F6', 11, 1), ('G6', 12, 3), ('B6', 15, 1)]
for nt, s_, d in MEL:   # 3分割の メロディ（ブラス 風）
    put(LD, 33.6 + 0.2 * s_, lead_note(hz(nt), 0.2 * d - 0.02, 0.26), 0.42)
for k in range(8):
    put(DR, 36.4 + 0.05 * k, snare(0.3 + 0.08 * k), 0.5, (-0.25, 0.25)[k % 2])

# ---- 神様が 顔を 上げる（36.8〜38.93）：低い うなり・鼓動 → プチュン ----
n = int(2.3 * SR); t_ = tt(n)
drone = filt(supersaw(hz('A1'), n, 5, 0.15) + 0.7 * supersaw(hz('E2'), n, 5, 0.12), 'lowpass', 420) * np.interp(t_, [0, 0.3, 2.13, 2.3], [0, 1, 1.3, 0])[:, None]
put(CH, 36.8, drone, 0.5)
big_hit(36.8, ['A1', 'E2', 'A2', 'C3', 'E3'], 0.75, True)
for t0, gg in ((37.4, 0.55), (37.95, 0.65), (38.4, 0.75), (38.7, 0.85)):
    put(DR, t0, boom(0.7, 30, 60, 0.25), gg); put(DR, t0 + 0.14, boom(0.5, 32, 50, 0.18), gg * 0.6)
put(FX, 37.3, riser(1.6, 200, 9000), 0.38)
put(FX, 37.0, thunder(1.4), 0.3); put(FX, 38.1, thunder(1.0), 0.28)
put(FX, 38.93, wav('/tmp/cm9/sfx_gkpchun.wav'), 0.95)          # プチュン（アプリの 音：重い インパクト → プツン）

# ---- おわり（40.6〜45.0）：金の 字 ----
pad(['A3', 'C#4', 'E4', 'B4'], 40.6, 3.8, 0.12, 3200)
put(BS, 40.6, ramp(np.sin(2 * np.pi * hz('A1') * tt(int(3.6 * SR))) * np.exp(-tt(int(3.6 * SR)) / 1.6), 0.01, 0.5), 0.5)
chime(40.6, ['A5', 'C#6', 'E6', 'A6', 'C#7', 'E7'], 0.07, 0.07)
for i in range(18):   # きらきら
    t0 = 40.8 + 0.18 * i + rng.uniform(0, 0.05)
    put(FX, t0, bell(hz(('E7', 'A7', 'C#7', 'B6')[i % 4]), 0.6, 0.2, 1.3), 0.03 + 0.015 * rng.random(), rng.uniform(-0.7, 0.7))
put(FX, 41.0, brass(['A3', 'C#4', 'E4', 'A4'], 1.2, 0.4), 0.45)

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
music = DR * 0.7 + BS * 1.9 + CH * 1.6 + LD * 2.6 + wet * 0.35
tut = np.ones(N); j0, j1 = int(32.4 * SR), int(32.8 * SR); tut[:j0] = 1.4; tut[j0:j1] = np.linspace(1.4, 1, j1 - j0)      # 説明の あいだの 音楽を 少し 大きく（3分割との 差を 小さく）
music *= tut[:, None]
# プチュンの あとは 音楽を 切る（アプリの プチュンの 音だけ 残す）・金の 字で また 鳴らす
cut = np.ones(N); i0, i1 = int(38.93 * SR), int(40.6 * SR); cut[i0:i1] = 0
cut[i0 - int(0.01 * SR):i0] = np.linspace(1, 0, int(0.01 * SR))
music *= cut[:, None]
mix = music + FX * 0.9
mix = filt(mix, 'highpass', 30)
fade = np.ones(N); i0 = int(44.2 * SR); fade[i0:] = 0.5 * (1 + np.cos(np.pi * np.linspace(0, 1, N - i0)))
mix *= fade[:, None]
fi = int(0.01 * SR); mix[:fi] *= np.linspace(0, 1, fi)[:, None]
_m = slice(int(2.4 * SR), int(38.9 * SR)); rms = np.sqrt(np.mean(mix[_m] ** 2)); mix *= float(os.environ.get('RMS', '0.19')) / rms
mix = np.tanh(mix * 1.2) / 1.2
mix *= 0.89 / np.max(np.abs(mix))
mix *= 10 ** (float(os.environ.get('GAIN_DB', '-2.4')) / 20)
wavfile.write(OUT, SR, (mix * 32767).astype(np.int16))
print('ok', OUT, 'peak', round(float(np.max(np.abs(mix))), 3))
