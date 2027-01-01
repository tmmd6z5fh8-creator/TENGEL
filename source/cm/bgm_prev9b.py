# App Store の プレビュー 2本目 第2版（25.92秒）の 音：bgm9.py（説明動画の BGM）に「券種を 選ぶ」STEP の 1小節（1.92秒）を 足して 作り直し、プレビューの 時刻に 切って つなぐ
#   python3 cm/bgm_prev9b.py   → /tmp/prev9b/bgm_pv2.wav（36.31秒・説明動画の 長さ）→ /tmp/prev9b/prev9b_audio2.wav（25.92秒・プレビューの 長さ）
#   ・時刻（中の 時刻）は prev9b.html の T と 同じ。bgm9.py の 字を 置きかえて そのまま 動かす（置きかえる 所が 1つも 見つからない ときは 止まる）
#   ・判定の演出の 音は アプリの 音（ios/yomi_assets/ym_01.m4a）・予約できた ときの 音は 前と 同じ 鐘
import os, re, subprocess
import numpy as np
from scipy.io import wavfile
CM = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.dirname(CM); OUT = '/tmp/prev9b'; os.makedirs(OUT, exist_ok=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', SRC + '/ios/yomi_assets/ym_01.m4a', '-ar', '48000', '-ac', '2', OUT + '/ym_01.wav'], check=True)
s = open(CM + '/bgm9.py', encoding='utf8').read()


def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a); s = s.replace(a, b)


rep("SR = 48000; DUR = 34.39;", "SR = 48000; DUR = 36.31;")
rep("T = {'s1': 1.6, 's2': 5.2, 's3': 8.8, 's4': 11.2, 's5': 14.4, 'mon': 19.2, 'fin': 22.4, 'pc': 23.87, 'end': 26.35, 'last': 30.55}",
    "T = {'s1': 1.6, 's2': 5.2, 's3': 8.8, 'sk': 11.2, 's4': 12.8, 's5': 16.0, 'mon': 20.8, 'fin': 24.0, 'pc': 25.47, 'end': 27.95, 'last': 32.15}")
rep("PROG = ['Am', 'F', 'C', 'G', 'Am', 'F', 'C', 'G', 'Am', 'F', 'E']", "PROG = ['Am', 'F', 'C', 'G', 'Am', 'F', 'C', 'G', 'Am', 'F', 'C', 'E']")      # 12小節
rep("for t0 in (TO['s1'], TO['s2'], TO['s3'], TO['s4'], TO['s5']):", "for t0 in (TO['s1'], TO['s2'], TO['s3'], TO['sk'], TO['s4'], TO['s5']):")
# STEP1 の スクショの 音（プレビューでは サイトの 画面を 出さない）
rep("put(SFXB, o(c0 + 0.8), shutter(), 0.55); whoosh_at(o(c0 + 1.05), 0.3, 0.1)", "pass")
rep("for t0 in (s2 + 0.4, s2 + 1.55, s4 + 0.3, s4 + 1.2, s4 + 2.0, s5 + 1.45, s5 + 1.85, s5 + 3.6):", "sk = T['sk']\nfor t0 in (s2 + 0.4, s2 + 1.55, sk + 0.3, sk + 0.65, sk + 1.05, s4 + 0.35, s4 + 1.15, s4 + 1.9, s5 + 1.45, s5 + 1.85, s5 + 3.6):")
rep("for q in range(9):   # 読み取り中の 電子音", "for q in range(17):   # 読み取り中の 電子音（判定が 分かる まで）")
rep("chimeB(o(s2 + 2.8), ['C6', 'E6', 'G6', 'C7'], 0.1, 0.05)", "for t0, nt in ((sk + 0.3, 'E6'), (sk + 0.65, 'G6')): put(SFXB, o(t0), bell(hz(nt), 0.6, 0.2, 1.0), 0.08)")      # 券種に ✓ が 付く 音
rep("chimeB(o(s3 + 0.12), ['E6', 'A6', 'C7'], 0.08, 0.05)", "_y = wav('/tmp/prev9b/ym_01.wav')[int(0.30 * SR):int(2.52 * SR)].copy(); _n = int(0.25 * SR); _y[-_n:] *= np.linspace(1, 0, _n)[:, None]; put(SFXB, o(s3), _y, 1.25); chimeB(o(s3) + 1.12, ['E6', 'A6', 'C7'], 0.08, 0.05)")
rep("chimeB(o(s4 + 2.2), ['A5', 'C6', 'E6', 'A6'], 0.1, 0.05)", "chimeB(o(s4 + 2.05), ['A5', 'C6', 'E6', 'A6'], 0.1, 0.05)")
os.environ['OUT'] = OUT + '/bgm_pv2.wav'; os.environ.setdefault('GAIN_DB', '-0.3')
exec(compile(s, 'bgm9.py（プレビュー 2本目）', 'exec'), {'__name__': '__main__', '__file__': CM + '/bgm9.py'})
# 切って つなぐ：プレビューの 時刻 ← 説明動画の 時刻（つなぎ目 10ミリ秒・さいご 0.45秒で 消える）
sr, x = wavfile.read(OUT + '/bgm_pv2.wav'); x = x.astype(np.float64) / 32768
SEG = [(1.92, 4.32), (6.24, 24.96), (28.16, 29.88), (32.11, 35.19)]; XF = int(0.01 * sr)
out = np.zeros((0, 2))
for a, b in SEG:
    p = x[int(round(a * sr)) - (XF if len(out) else 0):int(round(b * sr))].copy()
    if len(out):
        w = np.linspace(0, 1, XF)[:, None]; out[-XF:] = out[-XF:] * np.sqrt(1 - w) + p[:XF] * np.sqrt(w); p = p[XF:]
    out = np.concatenate([out, p])
n = int(0.45 * sr); out[-n:] *= (0.5 * (1 + np.cos(np.pi * np.linspace(0, 1, n))))[:, None]; out[:240] *= np.linspace(0, 1, 240)[:, None]
wavfile.write(OUT + '/prev9b_audio2.wav', sr, (np.clip(out, -1, 1) * 32767).astype(np.int16)); print('プレビューの 音', round(len(out) / sr, 3), '秒・いちばん 大きい', round(float(np.abs(out).max()), 3))
