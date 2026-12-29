# 第4.292版の テスト（まさちゃん 2026/12/15 20:27「撫でるのお世話トークン抽選、確率1/4にして！」）
#   ・トレーニングセンターの「撫でる」：仲良しハート 10こで の お世話トークン抽選 1/6 → 1/4（tc/tc_care.js の RULE.win）
#   ・説明書（tc/tc_guide.js）：「ハート10個で抽選（25%・1/4）」・使い方の 見本（pet_g）の 字幕「抽選（1/4）」
#   ・画面（説明書の ％ と 分数が 抽選の 数と 同じか）は test_tc.py（'25%・1/4'）
#   ・テストで 見つけた：起動の 直後に 判定の 枠複・枠単が 出ない ことが あった → points_ui.js の boot で tengel:wallet を 出す（画面は test_v291.py の ④）
#   ・まさちゃん 21:02「なんかポイントのところがバグってる！ 原因見つけて改善して！」：カスタム買い目の とき ロゴの 右の「カスタム買い目」で ポイントの 札が せまく なって 数と「！」が 切れた → iPhone は ロゴの 下に
#   python3 test_v292.py [code]
import os, re, subprocess, sys
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


tc = open('tc/tc_care.js', encoding='utf-8').read()
tg = open('tc/tc_guide.js', encoding='utf-8').read()
tt = open('test_tc.py', encoding='utf-8').read()
print('■ 撫でるの お世話トークン抽選 1/4')
rule = tc.split('const RULE = ')[1].split(';')[0]
check('win: 1 / 4,' in rule and '1 / 6' not in rule, f'tc_care.js：RULE.win は 1/4（{re.search(r"win: [^,]+", rule).group(0)}）')
check("const win = S.demo && S.demo.win != null ? S.demo.win : T1(tr ? 'trWin' : 'win', () => rnd() < (tr ? RULE.tr.win : RULE.win))" in tc, '抽選は RULE.win を そのまま 使う（トレーニングの 抽選〈第4.323版〉は RULE.tr.win・当たり → お世話トークン ×5・ハズレ → ふぅ〜 は 前の まま）')
check("'抽選（1/4）→ ハズレはふぅ〜'" in tc and '抽選（1/6）' not in tc, '使い方の 見本（pet_g）の 字幕：抽選（1/4）')
check('<p>・ハート<b>10個</b>で抽選（<b>${pc(4)}</b>・1/4）</p>' in tg and 'pc(6)' not in tg, '説明書：ハート10個で抽選（25%・1/4）')
check("'25%・1/4', " in tt and '約16.7%・1/6' not in tt, 'test_tc.py の 説明書の 字の 確かめも 25%・1/4')
# 分数と ％ が 合って いるか（tc_guide.js の pc と 同じ きまりを node で）
js = r"""
const src = require('fs').readFileSync('tc/tc_guide.js', 'utf8');
const i = src.indexOf('const pc = (d, n) => {'), j = src.indexOf('\n  };', i); if (i < 0 || j < 0) { console.log('NOPC'); process.exit(0); }
eval(src.slice(i, j + 5).replace('const pc', 'global.pc'));
console.log(pc(4));
"""
r = subprocess.run(['node', '-e', js], capture_output=True, text=True)
out = r.stdout.strip()
check(out == '25%', f'1/4 は 25%（{out}）')
other = [l for l in tc.split('\n') if re.search(r'win: 1 / \d+', l)]
check(len(other) == 1, '抽選の 数は 1か所だけ（RULE）')
print('■ 起動の 直後に 台帳を 読んだ ことを 知らせる（テストで 見つけた：判定の 枠複・枠単が 起動の 直後に 出ない ことが あった）')
pu = open('points_ui.js', encoding='utf-8').read()
bt = pu[pu.index('  async function boot() {'):pu.index('  // 第4.212版：古い 履歴を まとめる')]
check('resolveReady();\n    paintAll();\n    emit();' in bt, 'points_ui.js の boot：台帳を 読んだら tengel:wallet を 1回 出す（src.html の 判定・着せ替え・フィギュア・トレーニングセンターの 札が 読み直す）')
pu = open('points_ui.js', encoding='utf-8').read()
check("header.top .brand{flex-direction:column;align-items:flex-start;gap:0}" in pu and "header.top .brand .ver{font-size:9.5px;" in pu,
      'points_ui.js：iPhone（599px まで）は「カスタム買い目」を ロゴの 下に（本の CSS より 強い header.top で）')
if len(sys.argv) > 1 and sys.argv[1] == 'code':
    print('結果：', 'OK' if not fails else f'NG {len(fails)}')
    for f in fails: print('  ❌', f)
    sys.exit(1 if fails else 0)

# ---------- 画面：カスタム買い目 ＋ ポイントが 少ない（まさちゃん 21:02 の 画面と 同じ 1,430P）----------
import json, shutil, time
from playwright.sync_api import sync_playwright
print('■ 上の 帯の ポイントの 札（カスタム買い目・1,430P）')
SRV = os.path.join(W, 'srv_v292'); PORT = 8892
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); h = open(pth, encoding='utf8').read()
open(pth, 'w', encoding='utf8').write(h.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = open(os.path.join(W, 'test_cb.py'), encoding='utf8').read().split('FAKE = """')[1].split('"""')[0]
SHOT = os.environ.get('SHOT')


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        if pg.locator('#gateGo').count():
            if not g.evaluate("e => e.classList.contains('fade')"):
                try: pg.locator('#gateGo').click(timeout=3000)
                except Exception: pass
        else:
            try: g.click(timeout=500)
            except Exception: pass
        pg.wait_for_timeout(150)


ZN = {'A': [{'a': '人気', 'b': ['人気'], 't': ['人気', '中穴']}, {'a': '人気', 'b': ['中穴'], 't': ['人気', '中穴']}, {'a': '人気', 'b': ['大穴'], 't': ['人気', '中穴']}]}
INFO = """() => { const r = e => e ? e.getBoundingClientRect() : null, p = document.querySelector('#ptsPill'), pv = p.querySelector('.pv'), pwn = p.querySelector('.pwn'), h1 = document.querySelector('.brand h1'), v = document.querySelector('.brand .ver');
  const rs = document.querySelector('#rsBtn'), kb = document.querySelector('#kiseBtn'), rsv = document.querySelector('#rsvBtn'), ms = document.querySelector('#msBtn'), man = document.querySelector('#manBtn');
  return { ver: v.textContent, brandW: r(document.querySelector('.brand')).width, h1W: r(h1).width, verBelow: r(v).top >= r(h1).bottom - 1, pill: [r(p).left, r(p).right], pv: [r(pv).left, r(pv).right], pwn: pwn ? [r(pwn).left, r(pwn).right] : null,
           sw: [p.scrollWidth, p.clientWidth], low: p.classList.contains('low'), txt: p.innerText.replace(/\\n/g, ' '), manTop: r(man).top, pillTop: r(p).top,
           row2: rsv && ms ? Math.abs(r(rsv).top - r(ms).top) : null, rs: rs && !rs.hidden ? [r(rs).left, r(rs).top, r(rs).bottom] : null, kb: kb && !kb.hidden ? [r(kb).right, r(kb).top, r(kb).bottom] : null }; }"""
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for vw in (390, 375, 320):
            ctx = b.new_context(viewport={'width': vw, 'height': 844}, device_scale_factor=3 if SHOT else 1, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True)
            ctx.add_init_script(FAKE); ctx.expose_binding('__saveBackup', lambda s_, t: None); ctx.expose_binding('__marker', lambda s_, q: {'ok': True, 'has': False, 'value': None})
            ctx.route('**/__native/autobackup.json', lambda route: route.fulfill(status=404, body='not found'))
            pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto(f'http://localhost:{PORT}/APP/'); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(2500)
            a0 = pg.evaluate(INFO)
            pg.evaluate("(z) => document.dispatchEvent(new CustomEvent('tengel:zones', { detail: z }))", ZN); pg.wait_for_timeout(600)
            pg.evaluate("async () => { await TengelWallet.unlock('theme:sunset', 6570); }"); pg.wait_for_timeout(1200)
            a = pg.evaluate(INFO)
            if SHOT: pg.screenshot(path=os.path.join(SHOT, f'v292_head_{vw}.png'), clip={'x': 0, 'y': 0, 'width': vw, 'height': 170})
            inside = lambda q: q is not None and q[0] >= a['pill'][0] - 0.5 and q[1] <= a['pill'][1] + 0.5
            check(a['ver'] in ('', 'カスタム買い目') and (a['ver'] == '' or a['verBelow']) and abs(a['brandW'] - a['h1W']) < 1 and abs(a['brandW'] - a0['brandW']) < 1,
                  f'{vw}px：ロゴの かたまりの はばは カスタムの 前と 同じ（{a0["brandW"]:.1f} → {a["brandW"]:.1f}・第4.293版から 上の 帯に「カスタム買い目」は 出さない：「{a["ver"]}」）')
            check(a['low'] and a['sw'][0] <= a['sw'][1] and inside(a['pv']) and inside(a['pwn']) and '1,430P' in a['txt'],
                  f'{vw}px：ポイントの 札の 中に「！」と「1,430P」が 切れずに 入る（{a["txt"]}・札 {a["pill"][0]:.0f}〜{a["pill"][1]:.0f}・数 {a["pv"][0]:.0f}〜{a["pv"][1]:.0f}・！ {a["pwn"]}）')
            # 1段目が「カスタム買い目」の 分 少し 高く なる ので、上下は 同じ だけ ずれる（横の 場所と ならびは カスタムの 前と 同じ）
            dy = (a['kb'][1] - a0['kb'][1]) if a['kb'] and a0['kb'] else 0      # 第4.293版から 上の 帯に 字は 出ない → 0
            same = lambda x, y: x is not None and y is not None and abs(x[0] - y[0]) < 1.5 and all(abs((p_ - dy) - q_) < 1.5 for p_, q_ in zip(x[1:], y[1:]))
            check(a['row2'] is not None and a['row2'] < 2 and -2 <= dy <= 14 and same(a['rs'], a0['rs']) and same(a['kb'], a0['kb']) and (vw < 375 or (a['rs'][1] < a['kb'][2] and a['rs'][0] >= a['kb'][0] - 1)),
                  f'{vw}px：2段目（結果待ち・ミッション）は 1行・「購入を復元」と「壁紙&ボード着せ替え」の ならびは カスタムの 前と 同じ（下へ {dy:.1f}px だけ・375px 以上は 右に ならぶ）（{a["rs"]}・{a["kb"]}／前 {a0["rs"]}・{a0["kb"]}）')
            check(not errs, f'{vw}px：画面の エラー なし（{errs[:2]}）')
            ctx.close()
        b.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)

print('結果：', 'OK' if not fails else f'NG {len(fails)}')
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
