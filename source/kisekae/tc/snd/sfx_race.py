# レースの 音（第4.323版・まさちゃん 2026/12/29 08:23「トレーニングセンターの馬のレース機能を追加して！」）
#   レースの アプリ（まさちゃんの 1個目の ファイル）は 音が なかった ので、絵の きっかけ（tc/race/racing.js の MARKS・draw.js の raceSound）に 合わせて 作った。
#   ぜんぶ 計算で 作る（録音・ほかの 人の 曲や ファンファーレは 使わない。ふしは この アプリの ために 作った もの）。楽器の 部品は bgm_tengel.py と 同じ
#   ・drum（抽選中 2.32秒：木の ガラガラ ＋ 小太鼓の ロール → 決まる 所で ぴたっと 止まる）・drawn（枠番決定 ジャジャーン）・switch（本気／努力スイッチ・脚質の 発動：カチッ → シュイーン → キララン）
#   ・call（ゲートイン：発走の ファンファーレ 2.9秒 ＝ ゲートが 開く まで 3.1秒）・gate（ガシャン！）・shutter（写真判定 カシャッ）・goal（着順が 出る ジャン！）
#   ・win（着順の 画面・1着）・place（2着から 下：やさしい 音）
#   ・hoof（足音）・crowd（歓声）＝ くり返す 音：1回り（4秒・8秒）の 前に おしりの 0.5秒・うしろに 頭の 0.5秒（tc/tc_app.js の SND.ring は まん中の 1回り だけを くり返す）
#   足音の 4つの 間（0・0.17・0.37・0.505）は まさちゃんの トレーニングの 動画（2個目の ファイル）の 音と 同じ 走り方
#   python3 kisekae/tc/snd/sfx_race.py <出す フォルダ> [名前,名前…]      … tc_se_rc_<名前>.m4a（出す 先に もう ある ものは 上書きしない：作り直す ときは FORCE=1）
import math, os, subprocess, sys, tempfile
import numpy as np
from scipy.io import wavfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import amb, loud
from bgm_tengel import adsr, brass, choir, crash, fade, glock, marimba, mtof, pad_note, saw, snare, timpani, vibe
SR = amb.SR; TAU = 2 * math.pi
bp, hp, lp = amb.bp, amb.hp, amb.lp


class Mix:
    """ステレオの 置き場。wet＝ひびきの 量"""
    def __init__(self, sec): self.b = np.zeros((2, int(sec * SR))); self.n = self.b.shape[1]
    def put(self, x, at, g=1.0, pan=0.0, wet=0.0, dist=0.1):
        x = np.asarray(x, float) * g; i = int(round(at * SR))
        y = amb.place(x, pan, 1.0, dist, wet0=wet) if wet else (x if x.ndim == 2 else np.stack([x * math.sqrt((1 - pan) / 2), x * math.sqrt((1 + pan) / 2)]) * math.sqrt(2))
        m = min(y.shape[1], self.n - i)
        if m > 0: self.b[:, i:i + m] += y[:, :m]
    def out(self, rel=0.05): r = int(rel * SR); y = self.b.copy(); y[:, -r:] *= np.linspace(1, 0, r); return y


def noise(sec, rng): return rng.normal(0, 1, int(sec * SR))
def tt(sec): return np.arange(int(sec * SR)) / SR


def chord(M, ms, at, dur, rng, g=0.3, hard=1.0, wet=0.2):
    for k, m in enumerate(ms): M.put(brass(m, dur, rng, hard), at, g * (1.0 if k == len(ms) - 1 else 0.62), (-0.35, 0.35, -0.15, 0.15, 0.0)[k % 5], wet)


# ---------------- 枠番の 抽選 ----------------
def drum(rng):
    T = 2.34; M = Mix(T); t = 0.0
    while t < T - 0.07:                                  # 小太鼓の ロール（だんだん 大きく）
        u = t / T; M.put(snare(rng, 0.045, 200, 6200), t, (0.10 + 0.34 * u ** 1.7) * rng.uniform(.8, 1.1), rng.uniform(-.12, .12)); t += rng.uniform(.028, .034)
    t = 0.02
    while t < T - 0.05:                                  # 紙の 玉が 木の 中で ころがる：カラカラ（だんだん 速く）
        u = t / T; M.put(marimba(rng.choice([79, 81, 84, 86, 88, 91]), 0.12), t, rng.uniform(.10, .30), rng.uniform(-.6, .6)); M.put(fade(bp(noise(.03, rng), 1200, 4800, 2) * np.exp(-tt(.03) / .006)), t, rng.uniform(.10, .26), rng.uniform(-.6, .6)); t += rng.uniform(.6, 1.4) / (11 + 13 * u)
    for k in range(7): M.put(timpani(41, .35), T - 0.98 + .14 * k, 0.06 + .025 * k)
    x = noise(T, rng); M.put(bp(x, 260, 900, 2) * (0.5 + 0.5 * np.sin(TAU * 2.2 * tt(T))) * np.linspace(.4, 1, len(x)), 0, .035)      # 台が まわる ゴロゴロ
    return M.out(0.03)


def drawn(rng):
    M = Mix(2.7); chord(M, [53, 60, 65, 69, 72], 0.0, .11, rng, .26, 1.2); M.put(timpani(41, .3), 0, .18)
    chord(M, [46, 58, 62, 65, 70, 74], .17, 1.0, rng, .26, 1.1, .25); M.put(timpani(46, .6), .17, .27); M.put(crash(rng, .55), .17, .07, .1, .1)
    for k, m in enumerate((82, 86, 89, 94, 98)): M.put(glock(m, .5), .26 + .06 * k, .10, -.4 + .2 * k, .3)
    return M.out(.5)


def switch(rng):
    M = Mix(2.0); c = fade(bp(noise(.03, rng), 1500, 6500, 2) * np.exp(-tt(.03) / .004)); M.put(c, 0, .5); M.put(marimba(72, .1), 0, .4); M.put(c, .035, .3)      # カチッ
    d = .46; t = tt(d); u = t / d; f = mtof(61) * 2 ** (1.55 * u ** 1.5); ph = TAU * np.cumsum(f) / SR      # シュイーン（上がる）
    y = (np.sin(ph) + .5 * np.sin(2 * ph) + .28 * np.sin(3 * ph) + .16 * np.sin(4 * ph)) * u ** 1.1 * np.minimum(1, (1 - u) / .06); M.put(y, .06, .17, 0, .15)
    M.put(hp(noise(d, rng), 3000) * u ** 2.2 * np.minimum(1, (1 - u) / .06), .06, .055)
    for m in (73, 77, 80, 85): M.put(fade(saw(mtof(m), int(1.0 * SR), 6500, 1.25) * np.exp(-tt(1.0) / .26), .004, .05), .52, .085, (m % 3 - 1) * .3, .25)
    M.put(timpani(49, .4), .52, .18)
    for k, m in enumerate((85, 89, 92, 97, 101)): M.put(glock(m, .6), .54 + .055 * k, .11, -.5 + .25 * k, .3)
    return M.out(.4)


# ---------------- レース ----------------
def call(rng):                                           # 発走の ファンファーレ（変ロ長調・16分音符 0.105秒）
    q = .105; M = Mix(2.98)
    tune = [(0, 70, 2), (2, 74, 1), (3, 77, 3), (6, 75, 1), (7, 77, 1), (8, 79, 3), (11, 77, 1), (12, 81, 2), (14, 82, 9.5)]
    low = {0: [58, 65], 3: [58, 62, 70], 8: [63, 67, 75], 12: [53, 60, 72], 14: [46, 58, 65, 74]}
    for at, m, ln in tune: M.put(brass(m, ln * q - (.012 if ln < 9 else 0), rng, 1.15), at * q, .34, -.12, .2); M.put(brass(m - (3 if m in (70, 77, 82) else 4), ln * q - .012, rng, .9), at * q, .15, .3, .2)
    keys = sorted(low)
    for k, at in enumerate(keys):
        ln = (keys[k + 1] if k + 1 < len(keys) else 23.5) - at
        for j, m in enumerate(low[at]): M.put(brass(m, ln * q - .03, rng, .7), at * q, .13, (-.5, .5, .15, -.2)[j], .2)
        M.put(timpani({0: 46, 3: 46, 8: 51, 12: 41, 14: 46}[at], .42), at * q, .20)
    for k in range(6): M.put(timpani(41, .2), (12 + k / 3) * q, .07 + .02 * k)
    for k in range(14): M.put(snare(rng, .05, 195, 6500), k * q, .15 if k % 4 else .24, .15)
    for k in range(30): M.put(snare(rng, .04, 195, 6000), (14 + k * .3) * q, .13 * (1 - k / 34), .15)
    M.put(crash(rng, .5), 14 * q, .06, -.1, .1)
    return M.out(.42)


def gate(rng):
    M = Mix(1.1)
    for at, g in ((0, 1.0), (.043, .55), (.10, .22)):      # ガ・シャン（ゲートが 16まい いっせいに 開く）
        n = tt(.5); y = np.zeros(len(n))
        for f, a, d in ((318, .7, .10), (517, .9, .13), (842, 1.0, .12), (1290, .85, .10), (1935, .7, .085), (2760, .55, .07), (3890, .4, .055), (5200, .25, .04)): y += a * np.sin(TAU * f * rng.uniform(.97, 1.03) * n + rng.uniform(0, 6)) * np.exp(-n / d)
        M.put(fade(y, .001, .05), at, .11 * g, rng.uniform(-.4, .4), .15); M.put(fade(hp(noise(.2, rng), 1500) * np.exp(-tt(.2) / .035), .001, .02), at, .15 * g, rng.uniform(-.4, .4))
    n = tt(.35); M.put(fade(np.sin(TAU * np.cumsum(58 + 70 * np.exp(-n / .02)) / SR) * np.exp(-n / .06), .001, .03), 0, .30); M.put(fade(bp(noise(.12, rng), 160, 700, 2) * np.exp(-tt(.12) / .03), .001, .02), 0, .55)
    n = tt(.7); M.put(bp(noise(.7, rng), 1700, 4200, 2) * (0.5 + 0.5 * np.sign(np.sin(TAU * np.cumsum(34 - 16 * n / .7) / SR))) * np.exp(-n / .16), .08, .10, .2)      # ばねが ふるえる
    return M.out(.2)


def shutter(rng):
    M = Mix(.6)
    for at, lo, hi, d, g in ((0, 1800, 7500, .006, .9), (.028, 900, 3600, .010, .5), (.088, 1500, 8000, .022, .7), (.118, 2500, 9000, .012, .4)): M.put(fade(bp(noise(.12, rng), lo, hi, 2) * np.exp(-tt(.12) / d), .0008, .02), at, g, rng.uniform(-.1, .1), .06)
    M.put(marimba(76, .08), 0, .25); M.put(marimba(69, .08), .088, .2)
    return M.out(.1)


def goal(rng):                                           # 着順が 出た：ジャン！
    M = Mix(2.6); chord(M, [46, 58, 65, 70, 74, 77], 0, .55, rng, .27, 1.25, .28); M.put(timpani(46, .6), 0, .30); M.put(timpani(41, .4), .02, .12); M.put(crash(rng, .8), 0, .10, -.1, .12)
    M.put(choir([70, 74, 77], .8, rng, .05, .8), 0, .5); M.put(snare(rng, .09, 185, 6500), 0, .3)
    for k, m in enumerate((86, 89, 94)): M.put(glock(m, .5), .05 * k, .08, -.3 + .3 * k, .3)
    return M.out(.6)


def win(rng):                                            # 1着の 着順の 画面
    q = .128; M = Mix(4.3)
    tune = [(0, 77, 1), (1, 79, 1), (2, 81, 1), (3, 82, 3), (6, 81, 1), (7, 82, 1), (8, 84, 2), (10, 81, 2), (12, 86, 1.5), (13.5, 84, 1.5), (15, 82, 11)]
    for at, m, ln in tune:
        M.put(brass(m, ln * q - .012, rng, 1.1), at * q, .31, -.1, .22); M.put(glock(m + 12, .35 if ln < 9 else .9), at * q, .07, .3, .25)
    for at, ms, ln, tp in ((3, [51, 58, 67, 70, 75], 4.7, 51), (8, [53, 60, 69, 72, 77], 3.8, 41), (12, [55, 58, 67, 70, 74], 2.8, 43), (15, [46, 58, 62, 65, 74, 77], 11, 46)):
        for j, m in enumerate(ms): M.put(brass(m, ln * q - .03, rng, .75), at * q, .125, (-.5, .5, -.2, .2, .35, -.35)[j], .22)
        M.put(timpani(tp, .45), at * q, .22)
    for k in range(6): M.put(timpani(41, .2), (13.5 + k / 4) * q, .06 + .02 * k)
    for at in (0, 1, 2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14): M.put(snare(rng, .06, 195, 6500), at * q, .2 if at in (3, 8, 12) else .13, .1)
    M.put(crash(rng, 1.0), 15 * q, .10, 0, .12); M.put(crash(rng, .5), 3 * q, .05, 0, .1); M.put(choir([70, 74, 77, 82], 1.3, rng, .12, .8), 15 * q, .4)
    for k, m in enumerate((82, 86, 89, 94, 98, 101)): M.put(glock(m, .7), (15.5 + .7 * k) * q, .07, -.5 + .2 * k, .3)
    return M.out(.6)


def place(rng):                                          # 2着から 下：おつかれさま（やさしく）
    M = Mix(2.6)
    for k, m in enumerate((70, 74, 77, 81)): M.put(vibe(m, .5), .13 * k, .20, -.3 + .2 * k, .3)
    M.put(vibe(82, .9), .60, .24, 0, .3); M.put(glock(94, .7), .60, .05, .2, .3)
    for m in (51, 58, 62, 65, 67): M.put(pad_note(m, 1.2, 1500), 0, .055, 0, .2)
    return M.out(.6)


# ---------------- くり返す 音 ----------------
class Ring:
    """輪の 置き場（はみ出した 所は 頭へ まわる ＝ つなぎ目が ない）"""
    def __init__(self, sec): self.n = int(round(sec * SR)); self.b = np.zeros((2, self.n))
    def put(self, x, at, g=1.0, pan=0.0):
        i = (int(round(at * SR)) + np.arange(len(x))) % self.n; np.add.at(self.b[0], i, x * g * math.sqrt((1 - pan) / 2)); np.add.at(self.b[1], i, x * g * math.sqrt((1 + pan) / 2))


def ring_noise(n, shape, rng):
    """n サンプルで ちょうど 一周する ざらざら（周波数の 形 shape(f) を きめて 作る）"""
    f = np.fft.rfftfreq(n, 1 / SR); y = np.fft.irfft(shape(f) * np.exp(1j * rng.uniform(0, TAU, len(f))), n); return y / np.sqrt(np.mean(y ** 2))


def bump(f, c, w): return np.exp(-.5 * (np.log2(np.maximum(f, 1) / c) / w) ** 2)      # c Hz を まん中に した 山（w オクターブ）


def hoof_hit(rng, k=1.0):                                # 芝を ける ひづめ：ドッ（低い 土）＋ ざっ（芝）
    n = tt(.17); f = 66 * k + 62 * np.exp(-n / .013)
    y = .42 * np.sin(TAU * np.cumsum(f) / SR) * np.exp(-n / .036) + 1.5 * bp(rng.normal(0, 1, len(n)), 150, 620, 2) * np.exp(-n / .024) + .55 * bp(rng.normal(0, 1, len(n)), 700, 2400, 2) * np.exp(-n / .013) + .12 * hp(rng.normal(0, 1, len(n)), 3000) * np.exp(-n / .03)
    return fade(y, .0015, .03)


def hoof(rng):
    T = 4.0; R = Ring(T); STEP = (0, .17, .37, .505); ACC = (.78, .9, 1.0, .84)
    for h in range(9):                                   # 1頭目＝近く（まん中・大きい）・ほかは 左右と うしろ
        st = 9 if h % 4 != 3 else 10; p = T / st; off = rng.uniform(0, p) if h else 0.0; g = 1.0 if h == 0 else rng.uniform(.13, .30); pan = 0.0 if h == 0 else rng.uniform(-.8, .8); k = rng.uniform(.9, 1.18)
        for s in range(st):
            for a, c in zip(STEP, ACC): R.put(hoof_hit(rng, k) if h < 5 else lp(hoof_hit(rng, k), 1500), off + (s + a) * p + rng.normal(0, .004), g * c * rng.uniform(.82, 1.1), pan)
    w = ring_noise(R.n, lambda f: bump(f, 520, .9) + .25 * bump(f, 2400, .7), rng); t = np.arange(R.n) / SR; am = 1 + .3 * np.sin(TAU * t * 1 / T) + .2 * np.sin(TAU * t * 3 / T + 1)
    R.b += np.stack([w * am, np.roll(w, 3001) * am]) * .022      # 風
    return R.b


def crowd(rng):
    T = 8.0; R = Ring(T); n = R.n; t = np.arange(n) / SR
    for ch in range(2):                                  # おおぜいの「わーー」（遠くの 声の かたまり）
        for c, w, g in ((420, .42, .55), (780, .34, 1.0), (1180, .30, .62), (2600, .30, .20)):
            am = 1 + sum(rng.uniform(.10, .22) * np.sin(TAU * k * t / T + rng.uniform(0, 6)) for k in (1, 2, 3, 5, 9, 14)); R.b[ch] += ring_noise(n, lambda f: bump(f, c, w), rng) * am * g * .5
    for _ in range(150):                                 # 1人ずつの 声（おー・いけー・わー）
        d = rng.uniform(.5, 1.7); m = int(d * SR); u = np.arange(m) / m; hi = rng.random() < .45; f0 = rng.uniform(300, 520) if hi else rng.uniform(140, 270)
        f = f0 * (1 + rng.uniform(.06, .3) * np.sin(np.pi * np.minimum(1, u * rng.uniform(1.0, 1.7)))) * (1 + .012 * np.sin(TAU * rng.uniform(4.5, 6.5) * u * d + rng.uniform(0, 6)))
        v = saw(f, m, 4200, 1.0, rng.uniform(0, 6)); a, b = ((700, 1150), (480, 860), (560, 1900))[rng.integers(3)]
        y = bp(v, a * .8, a * 1.25, 1) + .7 * bp(v, b * .85, b * 1.2, 1) + .25 * bp(v, 2300, 3300, 1)
        e = np.minimum(1, u / .12) * np.minimum(1, (1 - u) / .35); R.put(y * e / (np.sqrt(np.mean(y ** 2)) + 1e-9), rng.uniform(0, T), rng.uniform(.05, .17), rng.uniform(-.9, .9))
    for _ in range(26):                                  # 拍手
        per = rng.uniform(.21, .33); k = max(1, round(T / per)); off = rng.uniform(0, per); g = rng.uniform(.05, .16); pan = rng.uniform(-.9, .9); fc = rng.uniform(900, 1700)
        for i in range(k): x = rng.normal(0, 1, int(.05 * SR)); R.put(fade(bp(x, fc, fc * 2.4, 2) * np.exp(-tt(.05) / .009), .001, .01), off + i * T / k + rng.normal(0, .012), g * rng.uniform(.6, 1.1) * 4, pan)
    return R.b


LOOPS = {'hoof': 4.0, 'crowd': 8.0}
# 名前：（作り方・種・ねらいの 大きさ dBA〈0.125秒の 山：loud.py〉・m4a の 1秒の 量）
SND = {'drum': (drum, 3, -21.0, '96k'), 'drawn': (drawn, 5, -17.5, '96k'), 'switch': (switch, 7, -18.5, '96k'), 'call': (call, 11, -19.0, '112k'), 'gate': (gate, 13, -18.5, '96k'), 'shutter': (shutter, 17, -19.0, '96k'),
       'goal': (goal, 19, -18.0, '112k'), 'win': (win, 23, -18.0, '112k'), 'place': (place, 29, -21.0, '96k'), 'hoof': (hoof, 31, -23.0, '96k'), 'crowd': (crowd, 37, -23.0, '96k')}


def make(k):
    fn, seed, db, br = SND[k]; y = fn(np.random.default_rng(seed)); y = y * 10 ** ((db - loud.dba(y, SR)) / 20)
    if k in LOOPS:
        assert y.shape[1] == int(round(LOOPS[k] * SR)); y = np.tanh(y / .5) * .5; p = SR // 2; y = np.concatenate([y[:, -p:], y, y[:, :p]], 1)
    else: y = np.tanh(y / .62) * .62                     # 山を やわらかく おさえる（歓声・足音と 重なっても 割れない：−4dB まで）
    return y, br


if __name__ == '__main__':
    out = sys.argv[1]; only = set(sys.argv[2].split(',')) if len(sys.argv) > 2 else set(SND); os.makedirs(out, exist_ok=True); tmp = tempfile.mkdtemp()
    for k in SND:
        if k not in only: continue
        o = os.path.join(out, f'tc_se_rc_{k}.m4a')
        if os.path.exists(o) and os.environ.get('FORCE') != '1': print('  もう ある（上書きしない）：', os.path.basename(o)); continue
        y, br = make(k); w = os.path.join(tmp, k + '.wav'); wavfile.write(w, SR, y.T.astype(np.float32))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-map_metadata', '-1', '-c:a', 'aac', '-b:a', br, '-movflags', '+faststart', o], check=True); os.remove(w)
        print(f'{os.path.basename(o):22s} {y.shape[1] / SR:5.2f}秒 {os.path.getsize(o) / 1024:6.1f}KB  山 {20 * math.log10(np.abs(y).max()):6.1f}dB  聞こえる 大きさ {loud.dba(y, SR):6.1f}dBA', flush=True)
    os.rmdir(tmp)
