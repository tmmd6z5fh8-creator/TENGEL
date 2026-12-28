# 第4.322版（2026.12.29-1）の テスト
#   python3 test_v322.py        （SHOTS=フォルダ で 画面を 写す・ONLY=drop,shoot,horse で えらんで 回す・ios/tc_assets が ある とき だけ 台と 馬の テスト）
#   まさちゃん 2026/12/29
#   ① 00:42「直して！」＝4段階目の 馬の しっぽの 内がわに 小さい オレンジの 所 → 毛の 色に（kisekae/tc/tail_fix.py・5段階目の 細い すじも）
#   ② 00:42「玉落とし抽選て落とした玉が、抽選のカップに入る前にもう一つの玉を落とせるようにできる？ 理想は、一つ玉を落として、抽選カップに入るまでに玉を2発落とせるくらいのサイクルで回してほしい！」
#   ③ 00:42「玉落とし抽選と射的抽選の保留は、もっと早く開封するようにして！」
#   ④ 01:05「1番大きくなるまでは、1段階の成長をお世話50回ずつで大きくなるようにして！ 1番大きくなってからは、400回で次の子に変わるようにして！」（くわしくは test_v321.py・test_v252_tc.py）
import json, os, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, W)
SRV = os.path.join(W, 'srv_v322'); PORT = 8922; APP = f'http://localhost:{PORT}/APP/'
SHOTS = os.environ.get('SHOTS'); fails = []; ONLY = os.environ.get('ONLY', '')
on = lambda k: not ONLY or k in ONLY.split(',')
rd = lambda p: open(p, encoding='utf8').read()


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


print('■ コード')
dj, sj, app, guide, pn, pts, tool = (rd(f) for f in ('tc/tc_drop.js', 'tc/tc_shoot.js', 'tc/tc_app.js', 'tc/tc_guide.js', 'pt_note.js', 'points.js', 'kisekae/tc/tail_fix.py'))
see = [re.search(r'const SEE = (\{[^}]*\})', s).group(1) for s in (dj, sj)]
check(see[0] == see[1] == '{ pre: 0.12, show: 0.1, pop: 0.5, big: 0.75, done: 0.06, cue: 0.55, back: 0.2, end: 0.2 }' and 'await wait(1.25)' not in dj + sj and 'await wait(1.0)' not in dj + sj,
      f'保留を 開く 時間は 玉落としと 射的で 同じ（{see[0]}）')
check('const GAP = 0.42, NEXT_AT = 0.18, BUF = 0.22, FREE = 54;' in dj and 'S.old' not in dj, '続けて 落とす 間は 0.42秒・落ちて いる 玉は 何こでも ならべて おぼえる')
check('END = { std: 0.8, gold: 2.0, geki: 3.6 }' in sj and 'if (S.skip != null) { if (S.pop)' in sj, '射的：撃ち 終わって 0.8秒で「保留結果を見る」・札の タップで 先へ')
check('前の玉が落ちている間も、<b>続けて落とせる</b>よ' in pn and '「<b>＋1</b>」で足されるよ' in pn and pn.count('ポイントの札は、タップするともっと早く進むよ') == 2 and '前の玉が落ちている間も、次の玉を落とせるよ' in guide and 'data-dp="plus"' in guide,
      '遊び方と 説明書：続けて 落とせる・＋1・札の タップ')
check("const HFIX = { 2: 'v2', 4: 'v2', 5: 'v2' };" in app and "'wb'" not in tool and "with open(p, 'xb') as fh:" in tool, '馬：4・5段階目は しっぽを 直した 絵を 読む・もとの 絵は 上書きしない')
check('const GROW_STEP = [50, 50, 50, 50, 50, 400], GV = 3, GROW_OLD = [[50, 50, 50, 50, 50, 50], [75, 75, 75, 75, 75, 75], [50, 75, 150, 225, 225, 150]]' in app
      and '[[50, 500, 1, 50], [100, 1000, 2, 100], [150, 1500, 3, 150], [200, 2000, 4, 200]]' in pts, '馬の 成長：50回ごと・一番 大きくなってから 400回・ミッションも 50・100・150・200回')
# 育つ 回数の うつしかえ（前の 決まり → 今の 決まり）：段は かわらない・へらない・次の 子の 手前を こえない
mv = re.search(r"const GROW_STEP = .*?\n  const lvOf = .*?\n  const growMove = .*?\n  \};\n", app, re.S).group(0)
o = json.loads(subprocess.run(['node', '-e', mv + """
const out = { bad: [], ex: [[120, 0], [299, 0], [200, 1], [449, 1], [300, 2], [874, 2], [880, 2]].map(q => growMove(q[0], q[1])), sw: SWITCH_AT, at: GROW_AT };
GROW_OLD.forEach((st, v) => { let sum = 0, at = st.map(q => sum += q), last = -1; for (let c = 0; c < sum; c++) { const lv = Math.min(5, at.filter(n => c >= n).length), n = growMove(c, v); if (lvOf(n) !== lv || n < last || n >= SWITCH_AT || !Number.isInteger(n)) out.bad.push([v, c, lv, n]); last = n; } });
console.log(JSON.stringify(out));"""], capture_output=True, text=True, check=True).stdout)
check(o['at'] == [50, 100, 150, 200, 250, 650] and o['sw'] == 650 and o['bad'] == [] and o['ex'] == [120, 642, 133, 644, 155, 647, 655], f'育つ 回数の うつしかえ：前の 3つの 決まりの どの 回数でも 同じ 段の まま（ちがい {len(o["bad"])}・例 {o["ex"]}）')

from assets_dir import adir, master, superseded
TCA = adir('tc_assets'); HAVE = os.path.isdir(TCA) and os.path.isfile(os.path.join(TCA, 'tc_dp.json')) and len(os.listdir(TCA)) > 100
if not HAVE:
    print('※ 台と 馬の 絵（ios/tc_assets）が ないので、コードの 見くらべ だけ')
    print('結果：', 'OK' if not fails else f'NG {len(fails)}'); sys.exit(1 if fails else 0)

print('■ ① しっぽの 色')
COL = ('brown', 'black', 'white', 'hada', 'madara'); M = master('tc_assets')
new = [f'tc_c_{c}_s{s}v2.webp' for c in COL for s in (4, 5)] + [f'tc_horse_bk_{c}_s{s}v2.json' for c in COL for s in (4, 5)]
check(all(os.path.isfile(os.path.join(TCA, f)) for f in new) and all(json.load(open(os.path.join(TCA, f'tc_horse_bk_{c}_s{s}v2.json'), encoding='utf8'))['tex'] == f'tc_c_{c}_s{s}v2.webp' for c in COL for s in (4, 5)), '直した 絵 10まいと 名前 10こが ある（5色 × 4・5段階目）')
old = superseded('tc_assets', set(os.listdir(M)) | set(new))
check(all(f'tc_c_{c}_s{s}.webp' in old and f'tc_horse_bk_{c}_s{s}.json' in old for c in COL for s in (4, 5)) and not any(f in old for f in new) and 'tc_horse_bk_brown_s4.bin' not in old, '前の 絵と 名前は アプリに 入れない（形は 同じ ものを 使う）')
if all(os.path.isfile(os.path.join(M, f'tc_c_{c}_s{s}.webp')) for c in COL for s in (4, 5)):
    import numpy as np
    from PIL import Image
    sys.path.insert(0, os.path.join(W, 'kisekae', 'tc')); import tail_fix as TF
    for st in (4, 5):
        P = TF.plan(st, M); r = []
        for c in COL:
            a, b = (np.asarray(Image.open(os.path.join(M, f'tc_c_{c}_s{st}{v}.webp')).convert('RGB')).astype(float) for v in ('', 'v2'))
            want = a[P['src']].mean(1); d1 = np.abs(b[P['bad']] - want).max(1); far = np.abs(a - b)[~P['mask']].mean()
            r.append([c, round(float(np.abs(a[P['bad']] - want).max(1).mean())), round(float(np.percentile(d1, 99))), round(float(far), 2)])
        check(all(q[2] <= 16 and q[3] < 1.6 for q in r) and r[0][1] > 40, f'{st}段階目：直した 所は となりの 毛の 色（前の ちがい → 今の ちがい・ほかの 所の ゆれ：{r}）')

shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, TARGET='app'))
p = os.path.join(SRV, 'APP', 'index.html'); h = rd(p); open(p, 'w', encoding='utf8').write(h.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
for f in os.listdir(TCA): os.path.exists(os.path.join(SRV, 'APP', f)) or os.symlink(os.path.join(TCA, f), os.path.join(SRV, 'APP', f))
# 台だけの ページ（アプリの 束 tc_bundle.js ＋ にせの api：くじの 結果を 決める）
open(os.path.join(SRV, 'APP', 'dp.html'), 'w', encoding='utf8').write("""<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#222}#st{position:relative;width:390px;height:614px;overflow:hidden}#st canvas{position:absolute;inset:0;width:100%;height:100%}</style>
<div id="st"><canvas class="tco" width="526" height="829"></canvas><canvas class="tcfx" width="526" height="829" style="pointer-events:none"></canvas></div><script src="tc_bundle.js"></script><script>
const Z = c => ({ k: c === 7 ? 'gk' : 'pt', v: c < 2 ? 10 : c < 5 ? 200 : 300 });
window.mk = o => { const A = { tok: o.tok || 60, n: 0, held: (o.held || []).slice(), given: [], se: [], quiet: [], calls: 0,
  stock: () => A.tok, left: () => (o.lim == null ? 1e6 : o.lim - A.n), high: () => 0, holds: () => A.held.map(z => JSON.parse(JSON.stringify(z))), help: () => { }, peek: () => 0,
  drop() { A.calls++; if (A.tok < 1 || A.api.left() < 1) return { ok: false }; A.tok--; const c = typeof o.res === 'function' ? o.res(A.n) : o.res[A.n] || 0; A.n++; if (!c) return { ok: true, z: null, c: 0 }; const z = Object.assign(Z(c), { id: 'z' + A.n, c }); A.held.push(z); return { ok: true, z: JSON.parse(JSON.stringify(z)), c }; },
  async show(z) { const i = A.held.findIndex(h => h.id === z.id); if (i < 0) A.given.push('ダブり' + z.id); else { A.held.splice(i, 1); A.given.push(z.id); } return z.v || 0; } };
  A.api = { stock: A.stock, left: A.left, high: A.high, holds: A.holds, help: A.help, peek: A.peek, drop: A.drop, show: A.show, se: (n, g) => A.se.push([o.S() ? +o.S().t.toFixed(3) : 0, n, g]), quiet: v => A.quiet.push(v) }; return A; };
window.OPEN = (T, o) => { window.R = null; o.S = () => T.state; window.A = mk(o); T._t.manual = true; T.open(document.getElementById('st'), A.api, { resume: !!o.held }).then(r => { window.R = r; }); };
window.TK = async (T, sec, cond, each) => { const f = cond || (() => false); let n = 0; const N = Math.round(sec * 60); for (; n < N; n++) { if (!T.state || f()) break; if (each) each(n); if (!T._t.tick(1 / 60)) break; for (let k = 0; k < 4; k++) await null; } return n / 60; };
</script>""")
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        errs = []
        def page():
            pg = b.new_page(viewport={'width': 390, 'height': 640}); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.goto(APP + 'dp.html'); return pg
        def shot(pg, name):
            if SHOTS: os.makedirs(SHOTS, exist_ok=True); pg.screenshot(path=os.path.join(SHOTS, name + '.png'))
        if on('drop'):
            print('■ ② 玉落とし：続けて 落とす')
            pg = page(); check(pg.evaluate("async () => await TCDrop.load()"), '台の 絵が 読めた')
            C = pg.evaluate("() => ({ GAP: TCDrop.GAP, FREE: TCDrop.FREE, SEE: TCDrop.SEE, FPS: TCDrop.FPS, balls: TCDrop.BALLS })")
            # 16とおりの 落ち方の どれでも、1つめが コップに 入る までに あと 2つ 以上 落とせる・玉 どうしは 重ならない
            r = pg.evaluate("""async () => { const T = TCDrop, out = [];
              for (let i = 0; i < T.data.paths.length; i++) {
                OPEN(T, { res: [] }); await TK(T, 0.6); T._t.path = i; const ok = T.tap('go'), b0 = T.state.ball, t0 = T.state.t; let near = 1e9, more = 0;
                await TK(T, 4, () => b0.inT != null, () => { if (T.tap('go')) more++; const q = T.state.balls.filter(b => b.inT == null).map(b => { const f = 3 * Math.min(b.p.n - 1, Math.round((T.state.t - b.t0) * T.FPS)); return [b.p.f[f] / 10, b.p.f[f + 1] / 10]; });
                  for (let a = 0; a < q.length; a++) for (let c = a + 1; c < q.length; c++) near = Math.min(near, Math.hypot(q[a][0] - q[c][0], q[a][1] - q[c][1])); });
                out.push([ok, +(b0.inT - t0).toFixed(2), T.state.n - 1, Math.round(near)]); T.close(); } return out; }""")
            check(all(q[0] and q[2] >= 2 for q in r) and len(r) == 16, f'落ち方 16とおり：1つめが コップに 入る まで（{min(q[1] for q in r)}〜{max(q[1] for q in r)}秒）に、あと 2〜{max(q[2] for q in r)}こ 落とせる（{[q[2] for q in r]}）')
            check(min(q[3] for q in r) >= 48, f'落ちて いる 玉 どうしは 重なって 見えない（いちばん 近くて {min(q[3] for q in r)}画素・玉の 直径 59）')
            # 結果：トークン・当たり・わたす 数が 合う（ふつうの 割合・高い 割合で たくさん）
            for pr, seed, nm in ((0.166, 11, 'ふだんの 割合'), (0.66, 5, '高確ゾーンの 割合')):
                q = pg.evaluate("""async ([pr, seed]) => { const T = TCDrop, o = { rounds: 0, n: 0, win: 0, given: 0, extra: 0, max: 0, bad: [], cups: [0, 0, 0, 0], see: [] }; let s = seed; const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
                  for (let k = 0; k < 6; k++) {
                    OPEN(T, { res: () => (rnd() < pr ? 1 + Math.floor(rnd() * 3) : 0) }); await TK(T, 0.6); const tok0 = A.tok; let last = null;
                    await TK(T, 60, () => T.state.phase === 'wait' || T.state.phase === 'none', () => { T.tap('go'); const b = T.state.balls[T.state.balls.length - 1]; if (b && b !== last) { last = b; o.cups[b.p.cup]++; } });
                    const S = T.state, w = A.held.length, i = T.info(); o.rounds++; o.n += S.n; o.win += w; o.max = Math.max(o.max, S.holds.length); if (S.holds.length > 5) o.extra++;
                    if (tok0 - A.tok !== S.n || A.calls !== S.n || S.holds.length !== w || i.fly || i.q || S.holds.some(h => h.state !== 'in')) o.bad.push([k, tok0 - A.tok, S.n, A.calls, S.holds.length, w, i.fly, i.q]);
                    if (S.phase === 'wait') { await TK(T, 0.5); const t0 = S.t; if (!T.tap('see')) o.bad.push('see'); await TK(T, 40, () => T.state.phase === 'end'); o.see.push([w, +(S.t - t0).toFixed(2)]); if (A.held.length || new Set(A.given).size !== w || A.given.length !== w || S.sum !== S.holds.reduce((a, h) => a + h.z.v, 0)) o.bad.push(['わたす', A.held.length, A.given.length, w]); }
                    else await TK(T, 5, () => T.state.phase === 'end');
                    await TK(T, 0.5); T.tap('end'); for (let j = 0; j < 4; j++) await null; if (!R || R.used !== tok0 - A.tok) o.bad.push(['used', R && R.used]); }
                  return o; }""", [pr, seed])
                check(q['bad'] == [] and q['win'] > 0 and min(q['cups']) > 0 and q['max'] <= 10, f'{nm}：{q["n"]}こ 落として 当たり {q["win"]}こ：トークン・保留・わたした 数が ぜんぶ 合う（5つより 多い 回 {q["extra"]}/{q["rounds"]}・いちばん 多くて {q["max"]}こ・コップ {q["cups"]}）{q["bad"][:3]}')
            # おまけの 保留（＋1）：4つ たまって から 3つ 続けて 落として、ぜんぶ 当たり
            pg.evaluate("async () => { const T = TCDrop; OPEN(T, { res: [1, 1, 1, 1, 2, 3, 1], tok: 20 }); await TK(T, 0.6); for (let i = 0; i < 4; i++) { T.tap('go'); await TK(T, 6, () => T.state.phase === 'ready' && T.state.holds.length === i + 1); } for (let i = 0; i < 3; i++) { T.tap('go'); await TK(T, 0.45); } }")
            i1 = pg.evaluate("() => TCDrop.info()"); pg.evaluate("async () => { await TK(TCDrop, 8, () => TCDrop.state.phase === 'wait'); await TK(TCDrop, 0.7); }"); i2 = pg.evaluate("() => TCDrop.info()"); shot(pg, 'dp_plus')
            check(i1['fly'] >= 1 and i1['n'] == 7 and i2['phase'] == 'wait' and len(i2['holds']) == 7 and sorted(h[0] for h in i2['holds']) == [1, 1, 1, 1, 1, 2, 3] and pg.evaluate("() => TCDrop.state.holds.filter(h => h.slot >= 5).length") == 2 and not pg.evaluate("() => TCDrop.tap('go')"),
                  f'保留 4つで 3こ 続けて 落として 3つとも 当たり：5つの ます ＋「＋2」（{[h[0] for h in i2["holds"]]}）・もう 落とせない（{i1["fly"]}・{i1["n"]}・{i2["phase"]}）')
            pg.evaluate("async () => { TCDrop.tap('see'); await TK(TCDrop, 20, () => TCDrop.state.holds[5].state === 'show'); }"); sl = pg.evaluate("() => TCDrop.state.holds.map(h => [h.slot, h.state])")
            pg.evaluate("async () => { await TK(TCDrop, 0.3); }"); shot(pg, 'dp_plus_open')
            pg.evaluate("async () => { await TK(TCDrop, 20, () => TCDrop.state.phase === 'end'); }"); g = pg.evaluate("() => [A.given.length, A.held.length, TCDrop.state.sum, TCDrop.state.phase]")
            check([q[0] for q in sl[5:]] == [0, 1] and [q[1] for q in sl[:5]] == ['done'] * 5 and g == [7, 0, 10 * 5 + 200 * 2, 'end'], f'「＋2」の ぶんは、5つを 開けた あと ますに 移って 開く・ぜんぶ 受け取れる（{g}）')
            pg.evaluate("() => TCDrop.close()")
            # 前に 閉じた ときの 保留が 7つ → 同じ ように ぜんぶ
            pg.evaluate("async () => { const T = TCDrop; OPEN(T, { res: [], held: [1, 1, 2, 1, 1, 3, 1].map((c, i) => ({ k: 'pt', v: 10, id: 'h' + i, c })) }); await TK(T, 0.8); }")
            g = pg.evaluate("async () => { const T = TCDrop, a = [T.info().phase, T.state.holds.length]; T.tap('see'); await TK(T, 20, () => T.state.phase === 'end'); return a.concat([A.given.length, A.held.length]); }"); check(g == ['wait', 7, 7, 0], f'途中で 閉じて 残った 保留 7つも、開き直すと ぜんぶ 受け取れる（{g}）'); pg.evaluate("() => TCDrop.close()")
            # 早めに 押した 指・ふるえた 指
            g = pg.evaluate("""async () => { const T = TCDrop, out = {}; OPEN(T, { res: [] }); await TK(T, 0.6); T.tap('go'); const t0 = T.state.t; await TK(T, 0.05); out.shake = [T.tap('go'), T.info().want]; await TK(T, 0.5); out.n1 = T.state.n;
              await TK(T, 3, () => T.state.phase === 'ready'); T.tap('go'); const t1 = T.state.t; await TK(T, 0.27); out.early = [T.tap('go'), T.info().want]; await TK(T, 1, () => T.state.n === 3); out.at = +(T.state.t - t1).toFixed(3); await TK(T, 0.5); out.n2 = T.state.n; T.close(); return out; }""")
            check(g['shake'] == [False, False] and g['n1'] == 1 and g['early'] == [False, True] and abs(g['at'] - C['GAP']) < 0.04 and g['n2'] == 3, f'押した すぐ あと（指の ふるえ）では 2つ 出ない・少し 早く 押した 指は おぼえて いて、{g["at"]}秒で 次が 出る（{g}）')
            # 投入終了：落ちて いる 間でも 押せる → のこりが 入って から 結果へ
            g = pg.evaluate("""async () => { const T = TCDrop, out = {}; OPEN(T, { res: [1, 0, 2], tok: 20 }); await TK(T, 0.6); for (let i = 0; i < 3; i++) { T.tap('go'); await TK(T, 0.44); } out.fly = T.info().fly; out.quit = T.tap('quit'); out.again = T.tap('quit'); out.go = T.tap('go'); await TK(T, 0.3); out.go2 = T.tap('go'); await TK(T, 8, () => T.state.phase === 'wait'); out.end = [T.info().phase, T.state.n, T.state.holds.length, A.tok]; T.close(); return out; }""")
            check(g['fly'] >= 2 and g['quit'] and not g['again'] and not g['go'] and not g['go2'] and g['end'] == ['wait', 3, 2, 17], f'「投入終了」：玉が 落ちて いる 間も 押せる・もう 落とさない・のこりの 玉も ちゃんと 数える（{g}）')
            # 激馬熱馬：プチュンの 間は 落とせない・ほかの 玉の 音も しない・その あと ほかの 当たり
            g = pg.evaluate("""async () => { const T = TCDrop, out = {}; OPEN(T, { res: [7, 1, 0, 0], tok: 20 }); await TK(T, 0.6); const slow = T.data.paths.map((q, i) => [q.tin, i]).sort((a, b) => b[0] - a[0])[0][1]; T._t.path = 0; T.tap('go'); await TK(T, 0.43); T._t.path = slow; T.tap('go'); await TK(T, 0.43); T.tap('go'); await TK(T, 6, () => !!T.state.pc); const t0 = T.state.t; out.go = T.tap('go'); await TK(T, 1.0); out.go2 = T.tap('go'); out.quit = T.tap('quit'); out.q = A.quiet.slice();
              await TK(T, 12, () => T.state.holds.length === 2 && T.state.phase === 'ready'); out.se = A.se.filter(q => q[0] > t0 + 0.01 && q[0] < t0 + 1.6 && q[1] !== 'gk_pchun3').map(q => q[1]); out.after = A.se.filter(q => q[0] >= t0 + 1.6).map(q => q[1]); out.holds = T.state.holds.map(h => h.c); out.q2 = A.quiet.slice(); out.more = T.tap('go'); T.close(); return out; }""")
            check(not g['go'] and not g['go2'] and not g['quit'] and g['se'] == [] and g['after'][0] == 'dp_umb6' and 'dp_umb1' in g['after'] and g['holds'] == [7, 1] and g['q'] == [True] and g['q2'] == [True, False] and g['more'],
                  f'激馬熱馬：プチュン〜真っ暗の 1.6秒は ほかの 音なし・落とせない → 虹の 音 → ほかの 当たり（青）も その あとに 出る（{g}）')
            # 青が 先に 入って、すぐ あとに 激馬熱馬：青の 保留が ますに 入って から プチュン（しずかな まま）
            g = pg.evaluate("""async () => { const T = TCDrop, out = {}, by = T.data.paths.map((q, i) => [q.tin, i]).sort((a, b) => a[0] - b[0]); OPEN(T, { res: [1, 7, 0], tok: 20 }); await TK(T, 0.6); T._t.path = by[0][1]; T.tap('go'); await TK(T, 0.43); T._t.path = by[1][1]; T.tap('go'); await TK(T, 0.43); T.tap('go');
              await TK(T, 8, () => !!T.state.pc); const t0 = T.state.t; out.fly = T.state.holds.filter(h => h.state === 'fly').length; out.n = T.state.holds.length; await TK(T, 12, () => T.state.phase === 'ready'); out.se = A.se.filter(q => q[0] > t0 + 0.01 && q[0] < t0 + 1.6 && q[1] !== 'gk_pchun3').map(q => q[1]); out.holds = T.state.holds.map(h => h.c); T.close(); return out; }""")
            check(g['fly'] == 0 and g['n'] == 1 and g['se'] == [] and g['holds'] == [1, 7], f'青の すぐ あとの 激馬熱馬：青の 保留が 入って から プチュン・音は しずかな まま（{g}）')
            print('■ ③ 玉落とし：保留を 早く 開く')
            g = pg.evaluate("""async () => { const T = TCDrop, out = []; for (const tap of [0, 1]) for (const c of [1, 2]) { OPEN(T, { res: [], held: [0, 1, 2, 3, 4].map(i => ({ k: 'pt', v: c === 1 ? 10 : 200, id: 'h' + i, c })) }); await TK(T, 0.8); T.tap('see'); const t0 = T.state.t, S = T.state, seen = [];
                await TK(T, 30, () => T.state.phase === 'end', () => { if (S.pop && seen.indexOf(S.pop.t0) < 0) { seen.push(S.pop.t0); if (tap) S.skip = S.t; } }); out.push([+(T.state.t - t0).toFixed(2), seen.length, +((seen[4] - seen[0]) / 4).toFixed(2)]); T.close(); } return out; }""")
            check(g[0][0] <= 4.0 and g[1][0] <= 5.2 and all(q[1] == 5 for q in g) and g[2][0] <= 2.2 and g[3][0] <= 2.2, f'保留 5つ：10P なら {g[0][0]}秒（1つ {g[0][2]}秒・前は 約10秒）・200P なら {g[1][0]}秒・札を タップすると {g[2][0]}秒')
            check(errs == [], f'エラーなし（{errs[:2]}）'); pg.close()
        if on('shoot'):
            print('■ ③ 射的：保留を 早く 開く')
            pg = page(); check(pg.evaluate("async () => await TCShoot.load()"), '射的の 絵が 読めた')
            g = pg.evaluate("""async () => { const T = TCShoot, out = {}; const LAND = async cs => { OPEN(T, { res: cs, tok: cs.length }); let s = 7; T._t.rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; await TK(T, 0.5); T.tap('start'); await TK(T, 0.8);
                await TK(T, 60, () => T.state.ended, n => { if (n % 10 === 0) { const q = T.plates(); if (q.length) { T.aim(q[0][0], q[0][1]); T.tap('fire'); } } }); const t0 = T.state.t; await TK(T, 8, () => T.state.phase === 'wait' || T.state.phase === 'end'); return +(T.state.t - t0).toFixed(2); };
              out.blue = await LAND([1, 1, 1, 1, 1]); await TK(T, 0.35); const a = T.tap('see'), t0 = T.state.t; await TK(T, 30, () => T.state.phase === 'end'); out.open = [a, +(T.state.t - t0).toFixed(2), A.given.length, A.held.length, T.state.sum]; T.close();
              out.rain = await LAND([1, 6]); T.close(); out.geki = await LAND([1, 7]); T.close(); out.miss = await LAND([1, 0]); await TK(T, 0.35);
              T.tap('see'); const S = T.state, t1 = S.t; let hit = 0; await TK(T, 30, () => T.state.phase === 'end', () => { if (S.pop && !hit) { hit = 1; const cv = document.querySelector('#st canvas.tcshf') || document.querySelector('#st'); S.skip = S.t; } }); out.tap = +(S.t - t1).toFixed(2); T.close(); return out; }""")
            check(g['blue'] <= 0.95 and g['miss'] <= 0.95 and 1.6 <= g['rain'] <= 2.1 and 3.2 <= g['geki'] <= 3.7, f'撃ち 終わって「保留結果を見る」まで：青 {g["blue"]}秒・はずれ {g["miss"]}秒（前は 2.0秒）・虹 {g["rain"]}秒・激馬熱馬 {g["geki"]}秒（音が 終わる まで）')
            check(g['open'][0] and g['open'][1] <= 4.0 and g['open'][2:] == [5, 0, 50], f'保留 5つを 開く：{g["open"][1]}秒（前は 約10秒）・ぜんぶ 受け取れる（{g["open"]}）')
            check(g['tap'] <= 0.75, f'ポイントの 札を タップすると 先へ 進む（1つで {g["tap"]}秒：前は 押しても 進まなかった）')
            check(errs == [], f'エラーなし（{errs[:2]}）'); pg.close()
        if on('horse'):
            print('■ ① アプリの 中の 馬')
            FAKE = re.search(r'\nFAKE = """(.*?)"""', rd('test_native.py'), re.S).group(1)
            for lv, st, c in ((3, 4, 1), (4, 5, 0), (5, 5, 1)):
                cx = b.new_context(viewport={'width': 390, 'height': 844}, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True, is_mobile=True); cx.add_init_script(FAKE)
                now = int(time.time() * 1000); cares = [0, 50, 100, 150, 200, 250][lv]
                cx.add_init_script("localStorage.setItem('tengel.tc', %s);" % json.dumps(json.dumps({'v': 1, 'stock': 20, 'stockAt': now, 'cares': cares, 'lv': lv, 'gv': 3, 'color': c, 'seen': now, 'poops': [], 'pq': []})))
                cx.expose_binding('__saveBackup', lambda s, t: None); cx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
                pg = cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); got = []; pg.on('request', lambda r: got.append(r.url.split('/')[-1])); pg.goto(APP); pg.wait_for_timeout(1500)
                for _ in range(40):
                    if pg.evaluate("() => { const g = document.querySelector('#gate'); return !g || g.hidden || getComputedStyle(g).display === 'none'; }"): break
                    if pg.locator('#gateGo').count():
                        try: pg.locator('#gateGo').click(timeout=2000)
                        except Exception: pass
                    pg.wait_for_timeout(200)
                pg.wait_for_timeout(800); pg.evaluate('() => TCOpen()'); pg.wait_for_function("() => window.TCApp && document.querySelector('#tcOv.on') && !document.querySelector('#tcOv .tcld')", timeout=120000); pg.wait_for_timeout(1200)
                nm = ('brown', 'madara')[c]; h = sorted({x for x in got if x.startswith(('tc_horse_bk_', 'tc_c_'))}); s = pg.evaluate("() => [TCApp.state.cares, TCApp.state.lv]")
                check(f'tc_horse_bk_{nm}_s{st}v2.json' in h and f'tc_c_{nm}_s{st}v2.webp' in h and not any(x in h for x in (f'tc_horse_bk_{nm}_s{st}.json', f'tc_c_{nm}_s{st}.webp')) and s == [cares, lv], f'お世話 {cares}回（{lv + 1}つめの 大きさ）の {nm}：直した 絵を 読む（{h}）')
                shot(pg, f'horse_{nm}_{lv}'); cx.close()
            check(errs == [], f'エラーなし（{errs[:2]}）')
        b.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)
print('結果：', 'OK' if not fails else f'NG {len(fails)}：' + ' ／ '.join(f[:80] for f in fails)); sys.exit(1 if fails else 0)
