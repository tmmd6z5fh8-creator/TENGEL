# 第4.221版の テスト：右下の 丸い ボタンの 数と 🔔・作戦会議の 行き先の 札・画面の 上の データの 札・壁紙の 組（第4.222版：札は 上の ボタンの 名前の 札より 前・第4.230版：横 1列 ＝ 札は ほかの 名前の 札に かからない）
#   まさちゃん 2026/11/25 12:07「・トレーニングセンターのアイコンにお世話トークンの数が分かるように表示することって可能？ ・調査隊切符も同じようにしてほしい！
#     ・推し馬からも作戦会議に飛べるようにして！時間がやりたいレースの通知時間が来たら、推し馬のアイコンのところにも、通知が来てることが分かるようにして！」
#   12:11「壁紙のところ、無課金のポイントでGETできる組は、定番じゃなくてポイント壁紙カスタムにして、項目ごとに分けずに並べて！」
#   12:13「テンゲルデータのみは、記録数載せなくていい！他の解放したマザーデータは全て表示して！」（答え「使っているデータだけ」）
#   ・トレーニングセンターの 丸：今の お世話トークンの 数（tc_app.js の accrue と 同じ 数え方：8分ごとに 5個〈第4.230版：前は 5分〉・25個 まで・はじめは 5個・数が かわる 時刻に 書き直す）
#   ・TENGERカードバトルの 丸：第4.318版から 右上の 札（調査隊切符の 枚数）は 出さない・解放 して いない ときの 🔒 は そのまま（前は 枚数：解放 して いない（🔒）ときは 出さない
#   ・推し馬の 丸：通知が オンで、予約した レースの 選んだ お知らせの 時刻が 来て から 発走 まで 🔔（作戦会議を 開いたら 消える）。🔔 の ときに 押すと 予約した レースの 方が 開く
#   ・作戦会議：行き先の 札（📋 作戦会議／🐴 推し馬）は 見出しの すぐ 下に 止まる・見て いる 方の 色・まもなく 発走の レースに「🔔 まもなく発走」
#   ・データの 札（#dbpill）：テンゲルデータは 名前 だけ・マザーデータは 走数と 記録数も
#   ・着せ替え：壁紙パック・ポイント壁紙カスタム（17：組に 分けない）・帯 の 3つ
#   python3 test_fab_badge.py   （SHOT=<フォルダ> で 画面を 写す）
import json, os, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
SRV = os.path.join(W, 'srv_fb'); PORT = 8783; APP = f'http://localhost:{PORT}/APP/'
SHOT = os.environ.get('SHOT')
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, TARGET='app'))
from assets_dir import adir
from toys_for_test import open_toys
pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read()
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


print('■ 作った index.html（App Store版）')
check("motherName() : 'テンゲルデータ'}${st.canWrite ? '' : '（閲覧のみ）'}`" in html and "'テンゲルデータ'}・記録" not in html and "走・記録 ${st.bets.size}件" in html,
      'データの 札：テンゲルデータは 名前だけ（「・記録 ○件」を 外す）・マザーデータは「○走・記録 ○件」の まま')
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
ICONS = [('tc_assets', ('tc_icon_tc.webp', 'tc_icon_oshi.webp', 'tc_icon_plan.webp', 'tc_icon_kise2.webp')), ('fig_assets', ('fg_icon.webp',))]
for d, fs in ICONS:
    try: a = adir(d)
    except Exception: a = None
    for f in fs:
        if a and os.path.exists(os.path.join(a, f)): shutil.copy(os.path.join(a, f), os.path.join(SRV, 'APP', f))
for f in ('cb_icon.webp',):
    a = os.path.join(W, 'ios', 'cb_assets', f)
    if os.path.exists(a): shutil.copy(a, os.path.join(SRV, 'APP', f))
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = open(os.path.join(W, 'test_tc.py'), encoding='utf8').read().split('FAKE = """')[1].split('"""')[0]      # アプリの 窓口の にせもの（test_tc.py と 同じ）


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


def shot(pg, name, clip=None):
    if SHOT: os.makedirs(SHOT, exist_ok=True); pg.screenshot(path=os.path.join(SHOT, name + '.png'), clip=clip)


# 丸の 右上の 札（見えて いる もの）
BADGE = """id => { const b = document.getElementById(id); if (!b) return null; const i = b.querySelector('.fabi'), m = i && [...i.querySelectorAll('.fabc, .fabb')].find(e => !e.hidden);
  const al = b.getAttribute('aria-label'); if (!m) return { t: null, al };
  const r = m.getBoundingClientRect(), f = i.getBoundingClientRect(), cs = getComputedStyle(m);
  return { t: m.textContent, cls: m.className, al, ah: m.getAttribute('aria-hidden'), fs: Math.round(parseFloat(cs.fontSize) * 10) / 10, h: Math.round(r.height), w: Math.round(r.width),
    corner: r.top < f.top + f.height * 0.3 && r.bottom > f.top && r.right > f.right - f.width * 0.3, inView: r.left >= 0 && r.right <= innerWidth && r.top >= 0, pe: cs.pointerEvents }; }"""
SETTC = """o => { localStorage.setItem('tengel.tc', JSON.stringify(Object.assign({ v: 1 }, o.s, { stockAt: Date.now() + o.at * 60000 }, o.seen != null ? { seen: Date.now() + o.seen * 60000 } : {}))); document.dispatchEvent(new CustomEvent('tengel:tc')); }"""
SETQT = """o => { const s = Object.assign(JSON.parse(localStorage.getItem('tengel.cb') || '{}'), { v: 1 }); if (o.n == null) delete s.qt; else s.qt = { n: o.n, at: Date.now() + o.at * 60000 }; localStorage.setItem('tengel.cb', JSON.stringify(s)); document.dispatchEvent(new CustomEvent('tengel:cb')); }"""
# 作戦会議の レース 1つ：start 分 あと（分の はじめに そろえる）に 発走・notify＝[m]（lead 秒 あとに お知らせが 来る ように m を 決める ことも できる）・seen 分 あとを 見た 時刻に
SETPLAN = """o => { const pad = n => String(n).padStart(2, '0'); const s = new Date(Date.now() + o.start * 60000); s.setSeconds(0, 0);
  const date = s.getFullYear() + '-' + pad(s.getMonth() + 1) + '-' + pad(s.getDate()), time = pad(s.getHours()) + ':' + pad(s.getMinutes());
  const m = o.lead != null ? (s.getTime() - (Date.now() + o.lead * 1000)) / 60000 : o.m;
  localStorage.setItem('tengel.plan', JSON.stringify({ v: 1, on: o.on !== false, races: [{ id: 'p1', date, time, name: 'テスト特別', n: 12, dist: 1600, venue: '', r: '', memo: '', notify: [m] }] }));
  if (o.seen != null) localStorage.setItem('tengel.planseen', String(Date.now() + o.seen * 60000));
  document.dispatchEvent(new CustomEvent('tengel:plan')); return { date, time, m, left: Math.round((s.getTime() - Date.now()) / 1000) }; }"""
PLAN = """() => { const r = document.querySelector('#tcPlan'); if (!r || r.style.display === 'none') return { open: false };
  const pb = r.querySelector('.pb'), pj = r.querySelector('.pj'), q = pb.getBoundingClientRect(), ob = r.querySelector('.oboard'), sn = r.querySelector('.rc .sn');
  return { open: true, st: Math.round(pb.scrollTop), ob: ob ? Math.round(ob.getBoundingClientRect().top - q.top) : null, sn: sn ? !sn.hidden : null, snt: sn ? sn.textContent : null,
    pj: pj && !pj.hidden ? { see: pj.getBoundingClientRect().bottom <= q.top + 1 && pj.getBoundingClientRect().height > 20, on: [...pj.querySelectorAll('button')].map(b => b.getAttribute('aria-pressed')), t: [...pj.querySelectorAll('button')].map(b => b.innerText) } : null }; }"""
OSHI0 = '推し馬（押すと作戦会議の推し馬の欄を開くよ）'
# 第4.222版：丸の 右上の 札（数・🔔）が ほかの ボタンの 名前の 札に 重なる ところ ごとに、どちらが 前か（札を いっとき 押せる ように して、重なる 四角の 中の 7 × 4 点で
#   elementsFromPoint：札と 名前の 札の 両方が ある 点で 札が 先なら 前・🔔 の ゆれは 止める）・名前の 字（Range の 四角）の 上に 札の 形が あるか。
#   四角は 重なっても 形（丸）が 重ならない ときは 数えない。over＝[{ l：名前の 札の ボタン, h：重なる 高さ, n：両方 ある 点の 数, front, text }]
FRONT = """() => { const out = [], labs = [...document.querySelectorAll('#fabCol .fabl')];
  const pts = (r, f) => { let n = 0, k = 0; for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) { const v = f(document.elementsFromPoint(r[0] + (r[1] - r[0]) * (i + 0.5) / 7, r[2] + (r[3] - r[2]) * (j + 0.5) / 4)); if (v != null) { n++; if (v) k++; } } return [n, k]; };
  const cut = (a, c) => { const r = [Math.max(a.left, c.left), Math.min(a.right, c.right), Math.max(a.top, c.top), Math.min(a.bottom, c.bottom)]; return r[1] - r[0] >= 0.3 && r[3] - r[2] >= 0.3 ? r : null; };
  for (const m of [...document.querySelectorAll('#fabCol .fabc, #fabCol .fabb')].filter(e => !e.hidden && e.getClientRects().length)) {
    const own = m.closest('button'), pe = m.style.pointerEvents, an = m.style.animation; m.style.pointerEvents = 'auto'; m.style.animation = 'none';
    const a = m.getBoundingClientRect(), row = { b: own.id, t: m.textContent, over: [] };
    for (const l of labs) {
      if (l.closest('button') === own) continue;
      const r = cut(a, l.getBoundingClientRect()); if (!r) continue;
      const [n, k] = pts(r, st => { const im = st.findIndex(e => m.contains(e)), il = st.findIndex(e => l.contains(e)); return im >= 0 && il >= 0 ? im < il : null; });
      if (!n) continue;
      const rg = document.createRange(); rg.selectNodeContents(l);
      const tx = [...rg.getClientRects()].some(q => { const t = q.width > 0 && cut(a, q); return !!t && pts(t, st => st.some(e => m.contains(e)) || null)[0] > 0; });
      row.over.push({ l: l.closest('button').id, h: Math.round((r[3] - r[2]) * 10) / 10, n, front: k === n, text: tx });
    }
    m.style.pointerEvents = pe; m.style.animation = an; out.push(row);
  }
  return out; }"""


def fronts(pg):
    return [(x['b'], x['t'], o['l'], o['h'], o['front'], o['text'], o['n']) for x in pg.evaluate(FRONT) for o in x['over']]
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': 402, 'height': 874}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE)
        ctx.add_init_script("try { if (!localStorage.getItem('tengel.first')) localStorage.setItem('tengel.first', JSON.stringify({ oshi: '2026-11-30T00:00:00.000Z', fig: '2026-11-30T00:00:00.000Z' })); } catch (e) {}")      # 第4.252版：推し馬・思い出フィギュアの 鍵は 開けて おく
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.goto(APP); pg.wait_for_function("() => window.TengelWallet && TengelWallet.on && window.TengelFab && document.querySelector('#cbFab')", timeout=60000)
        pg.wait_for_timeout(800); gate(pg); pg.wait_for_timeout(600)
        pg.evaluate("() => { const o = document.querySelector('#lgOv [data-lg=ok]'); if (o) o.click(); }"); pg.wait_for_timeout(300)

        print('■ トレーニングセンターの 丸：お世話トークンの数')
        t0 = pg.evaluate(BADGE, 'tcFab')
        check(t0['t'] == '5' and t0['cls'] == 'fabc tk' and t0['al'] == 'トレーニングセンター（お世話トークン 5個・押すと開くよ）' and t0['ah'] == 'true' and t0['corner'] and t0['inView'] and t0['pe'] == 'none' and t0['fs'] >= 10.5 and t0['h'] >= 18,
              f'まだ 開いたことが ない：丸の 右上に はじめの 5（読み上げは「お世話トークン 5個」・押しても 丸が 押される）（{t0}）')
        res = []
        for s, at, seen, want in (({'stock': 7}, -17, None, '17'), ({'stock': 25}, -1, None, '25'), ({'stock': 20}, -30, None, '25'), ({'stock': 0}, 0, None, '0'),
                                  ({'stock': 10}, -1, 16, '20'), ({'stock': 10}, 3, None, '10')):
            pg.evaluate(SETTC, {'s': s, 'at': at, 'seen': seen}); pg.wait_for_timeout(80); g = pg.evaluate(BADGE, 'tcFab'); res.append((g['t'], want, g['cls']))
        check(all(a == w for a, w, _ in res) and res[3][2] == 'fabc tk z' and res[0][2] == 'fabc tk',
              f'たまる 数（8分ごとに 5個〈第4.230版〉・25個まで・もどらない 時計・時計が 先の とき は ふえない）・0は うすく：{[(a, w) for a, w, _ in res]}')
        pg.evaluate(SETTC, {'s': {'stock': 10}, 'at': -8 + 2.5 / 60}); pg.wait_for_timeout(100); a1 = pg.evaluate(BADGE, 'tcFab')['t']
        pg.wait_for_timeout(3600); a2 = pg.evaluate(BADGE, 'tcFab')
        check(a1 == '10' and a2['t'] == '15' and '15個' in a2['al'], f'8分たった 時刻に 自分で 書き直す（何も しなくても 10 → 15・読み上げも：{a1} → {a2["t"]}）')
        # トレーニングセンターの 中の 数と 同じ（tc_bundle.js の TCApp.tokens.now：アプリの 中と 同じ 数え方）
        pg.evaluate(SETTC, {'s': {'stock': 3}, 'at': -25}); pg.wait_for_timeout(80); b1 = pg.evaluate(BADGE, 'tcFab')['t']
        tcn = pg.evaluate("async () => { await new Promise((ok, ng) => { const s = document.createElement('script'); s.src = 'tc_bundle.js'; s.onload = ok; s.onerror = ng; document.head.appendChild(s); }); return TCApp.tokens.now().stock; }")
        pg.evaluate("() => document.dispatchEvent(new CustomEvent('tengel:tc'))"); pg.wait_for_timeout(80); b2 = pg.evaluate(BADGE, 'tcFab')['t']
        check(b1 == '18' and tcn == 18 and b2 == '18', f'トレーニングセンターの 中の 数（TCApp.tokens.now {tcn}）と 同じ（読む 前 {b1}・読んだ あと {b2}）')

        print('■ TENGERカードバトルの 丸：右上の 札は 出さない（第4.318版）・解放 前は 🔒')
        #   第4.318版（まさちゃん 2026/12/22 19:48「テンゲルカードバトルのアイコン右上の通知消して！」・19:49「解放前の鍵はそのままでいいよ！」）：
        #   前は 解放 したら 調査隊切符の 枚数（第4.221版）→ どの ときも 出さない。🔒 は そのまま
        LOCK = "() => { const b = document.getElementById('cbFab'); return { lock: b.classList.contains('lock'), pseudo: getComputedStyle(b, '::before').content }; }"
        c0 = pg.evaluate(BADGE, 'cbFab'); l0 = pg.evaluate(LOCK)
        check(c0['t'] is None and 'おもちゃ' in c0['al'] and l0['lock'] and '🔒' in l0['pseudo'], f'まだ解放していない：右上は 🔒 だけ（{c0}・{l0}）')
        open_toys(pg, ('cb',)); pg.wait_for_timeout(300)
        c1 = pg.evaluate(BADGE, 'cbFab'); l1 = pg.evaluate(LOCK)
        check(c1['t'] is None and c1['al'] == 'TENGERカードバトル（押すと開くよ）' and not l1['lock'], f'解放 したら 🔒 が 消える・枚数の 札も 出ない（{c1}・{l1}）')
        res = []
        for n, at in ((4, -65), (0, 0), (15, -300), (7, 10)):
            pg.evaluate(SETQT, {'n': n, 'at': at}); pg.wait_for_timeout(80); res.append(pg.evaluate(BADGE, 'cbFab')['t'])
        pg.evaluate("() => document.dispatchEvent(new CustomEvent('tengel:cb'))"); pg.wait_for_timeout(80); res.append(pg.evaluate(BADGE, 'cbFab')['t'])
        check(res == [None] * 5, f'調査隊切符が 何枚 でも・カードバトルを 閉じた あとも 札は 出ない（{res}）')
        cbn = pg.evaluate("async () => { await new Promise((ok, ng) => { const s = document.createElement('script'); s.src = 'cb_bundle.js'; s.onload = ok; s.onerror = ng; document.head.appendChild(s); }); CBApp._t.load(); return CBApp._t.qt.n; }")
        check(cbn == 7, f'調査隊切符の 数え方は カードバトルの 中で 前の まま（CBApp の qtNow {cbn}）')
        old = pg.evaluate("""() => { const i = document.querySelector('#cbFab .fabi'), m = document.createElement('span'); m.className = 'fabc qt'; m.textContent = '9'; i.appendChild(m);
          document.dispatchEvent(new CustomEvent('tengel:cb')); return [...i.querySelectorAll('.fabc')].filter(e => !e.hidden).length; }""")
        check(old == 0, f'前の 版の 札が 残って いても かくす（見えて いる 札 {old}）')

        print('■ 推し馬の 丸：お知らせの時刻が 来たら 🔔')
        o0 = pg.evaluate(BADGE, 'oshiFab')
        check(o0['t'] is None and o0['al'] == OSHI0, f'予約したレースが ない：🔔 なし（{o0}）')
        cases = []
        for o, want in (({'start': 4, 'm': 5, 'seen': -10}, True), ({'start': 4, 'm': 5, 'seen': -10, 'on': False}, False), ({'start': 4, 'm': 5, 'seen': 0}, False),
                        ({'start': -1, 'm': 5, 'seen': -30}, False), ({'start': 30, 'm': 5, 'seen': -10}, False), ({'start': 4, 'm': 5, 'seen': -10}, True)):
            pg.evaluate(SETPLAN, o); pg.wait_for_timeout(80); g = pg.evaluate(BADGE, 'oshiFab'); cases.append(((g['t'] == '🔔'), want))
        g = pg.evaluate(BADGE, 'oshiFab')
        check(all(a == w for a, w in cases) and g['cls'] == 'fabb' and g['al'].startswith('推し馬（🔔') and '作戦会議のレースを開くよ' in g['al'] and g['corner'] and g['inView'] and g['ah'] == 'true',
              f'🔔：通知 オン・お知らせの時刻が 来た・発走 前・見た あとに 来た ときだけ（通知 オフ・もう見た・発走 後・まだ 時刻 前 は出ない：{cases}）・読み上げにも（{g["al"]}）')
        shot(pg, 'fab_badges', {'x': 402 - 110, 'y': 874 - 420, 'width': 110, 'height': 420})

        print('■ 丸の 右上の 札は ほかの ボタンの 名前の 札に かからない（第4.222版：前に 出す → 第4.230版：横 1列 ＝ かさならない）')
        #   第4.222版（まさちゃん 11/25 14:39「推し馬の通知のベルがトレーニングセンターの文字の下に隠れてるから前に出てくるようにして！」）：たて 1列 では 札が 上の ボタンの 名前の 札に 2〜3px かかって いた → 前に 出した。
        #   第4.230版（11/26 22:46）：下の タブの すぐ 上に 横 1列 → 名前の 札は どれも 自分の 丸の 下 ＝ 札（数・🔔）は ほかの ボタンの 名前の 札に かからない。重なりの 順（z-index）は 前の まま 並びの 順
        z = pg.evaluate("() => [...document.querySelectorAll('#fabCol > button')].map(b => [b.id, getComputedStyle(b).zIndex, getComputedStyle(b).order])")
        f0 = fronts(pg)
        check(dict((i, (zi, o)) for i, zi, o in z) == {'tcFab': ('1', '0'), 'oshiFab': ('2', '1'), 'cbFab': ('3', '2'), 'figFab': ('4', '3')} and f0 == [],
              f'重なりの 順は 並びの 順（{z}）・推し馬の 🔔 も 数の 札も ほかの ボタンの 名前の 札に かからない（{f0}）')
        sizes = []
        # 丸の 大きさを かえて 測る（測る あいだ 大きさを 決め直さない：fabFit は 列の 大きさが 0 なら 何も しない ＝ 列の getBoundingClientRect を いっとき 0 に する）
        pg.evaluate("() => { const c = document.querySelector('#fabCol'); c.getBoundingClientRect = () => ({ x: 0, y: 0, width: 0, height: 0, top: 0, bottom: 0, left: 0, right: 0 }); }")
        for d in (80, 70, 56, 44):
            pg.evaluate("d => document.querySelector('#fabCol').style.setProperty('--fd', d + 'px')", d); pg.wait_for_timeout(200)
            st = pg.evaluate("() => { const c = document.querySelector('#fabCol'); return [parseFloat(getComputedStyle(c).getPropertyValue('--fd')), c.classList.contains('g2'), c.classList.contains('rw')]; }")
            sizes.append((d, fronts(pg), st == [d, False, True]))
        pg.evaluate("() => { const c = document.querySelector('#fabCol'); delete c.getBoundingClientRect; c._fit = ''; window.dispatchEvent(new Event('resize')); }"); pg.wait_for_timeout(500)
        check(all(ok and fr == [] for _, fr, ok in sizes),
              f'丸の 大きさを かえても（80・70・56・44px：横 1列の 大きさの はば）札は ほかの ボタンの 名前の 札に かからない（{[(d, len(fr)) for d, fr, _ in sizes]}）')
        # 第4.230版：横 1列は 着せ替えの ボタンの 場所に よらない（前は 着せ替えの ボタンが 下の 方に ある とき 2列 × 2段）
        G2 = """() => { const c = document.querySelector('#fabCol');
          return { g2: c.classList.contains('g2'), rw: c.classList.contains('rw'), fd: getComputedStyle(c).getPropertyValue('--fd'), z: [...c.children].map(b => [b.id, b.style.zIndex]).sort().map(x => x.join(':')).join(' ') }; }"""
        g0 = pg.evaluate(G2)
        kb0 = pg.evaluate("""() => { const c = document.querySelector('#fabCol'), k = document.getElementById('kiseBtn'), y = innerHeight - 258, kb = c._kb === undefined ? null : c._kb;
          c._kb = y; if (k) k.getBoundingClientRect = () => ({ x: 0, y: y - 80, width: 90, height: 80, top: y - 80, bottom: y, left: 0, right: 90 });
          c._fit = ''; window.dispatchEvent(new Event('resize')); return [kb, !!k]; }""")
        pg.wait_for_timeout(600)
        g = pg.evaluate(G2); fg = fronts(pg)
        shot(pg, 'fab_badges_row', {'x': 0, 'y': 874 - 200, 'width': 402, 'height': 200})
        pg.evaluate("""kb => { const c = document.querySelector('#fabCol'), k = document.getElementById('kiseBtn'); if (k) delete k.getBoundingClientRect;
          if (kb == null) delete c._kb; else c._kb = kb; c._fit = ''; window.dispatchEvent(new Event('resize')); }""", kb0[0])
        pg.wait_for_timeout(600)
        check(not g['g2'] and g['rw'] and g == g0 and g['z'] == 'cbFab:3 figFab:4 oshiFab:2 tcFab:1' and fg == [] and kb0[1],
              f'着せ替えの ボタンが 下の 方に ある ことに しても 横 1列の まま（2列 × 2段 に ならない・丸 {g["fd"]}・重なりの 順も 同じ：{g["z"]}）')
        # 押すと 作戦会議の 上（予約した レース）が 開く・まもなく 発走の 札・🔔 は 消える
        pg.locator('#oshiFab .fabi').click(); pg.wait_for_function("() => window.TCPlan && TCPlan.isOpen()", timeout=30000); pg.wait_for_timeout(700)
        p1 = pg.evaluate(PLAN); o1 = pg.evaluate(BADGE, 'oshiFab'); jb = pg.evaluate("() => { const j = document.querySelector('#tcPlan .pj .jb'); return j ? !j.hidden : null; }")
        shot(pg, 'plan_soon')
        check(p1['open'] and p1['st'] == 0 and p1['sn'] is True and p1['snt'] == '🔔 まもなく発走' and jb is True and p1['pj'] and p1['pj']['see'] and p1['pj']['on'] == ['true', 'false'] and p1['pj']['t'][0] == '📋 作戦会議 🔔'
              and o1['t'] is None and o1['al'] == OSHI0,
              f'🔔 のときに 押す → 作戦会議の 上（予約したレース）が 開く・レースに「🔔 まもなく発走」・「📋 作戦会議 🔔」・開いたら 丸の 🔔 は消える（{p1}・{o1["t"]}）')
        pg.locator('#tcPlan [data-p=jo]').click(); pg.wait_for_timeout(300); p2 = pg.evaluate(PLAN)
        shot(pg, 'plan_oshi')
        pg.locator('#tcPlan [data-p=jr]').click(); pg.wait_for_timeout(300); p3 = pg.evaluate(PLAN)
        check(p2['pj']['see'] and p2['pj']['on'] == ['false', 'true'] and p2['st'] > 0 and 0 <= p2['ob'] <= 12 and p3['st'] == 0 and p3['pj']['on'] == ['true', 'false'],
              f'推し馬の 欄でも 行き先の 札は 見えたまま →「📋 作戦会議」で予約したレースへ もどれる（{p2["pj"]} → {p3["pj"]["on"]}）')
        pg.locator('#tcPlan [data-p=close]').click(); pg.wait_for_timeout(300)
        o2 = pg.evaluate(BADGE, 'oshiFab')
        pg.locator('#oshiFab .fabi').click(); pg.wait_for_function("() => window.TCPlan && TCPlan.isOpen()", timeout=30000); pg.wait_for_timeout(700); p4 = pg.evaluate(PLAN)
        check(o2['t'] is None and p4['st'] > 0 and 0 <= p4['ob'] <= 12 and p4['pj']['on'] == ['false', 'true'], f'閉じても 🔔 は出ない（見た）・次に 押すと いつもの「推し馬」の 欄（{o2["t"]}・{p4["ob"]}px）')
        # 開いて いる 間に 時刻が すぎて「まもなく発走」が 出る（15秒 ごとに 見直す：ここは 自分で 呼ぶ かわりに 時刻を 進めて 待つ）
        pg.locator('#tcPlan [data-p=close]').click(); pg.wait_for_timeout(200)
        pg.evaluate(SETPLAN, {'start': 30, 'm': 5, 'seen': -10}); pg.locator('#planBtn').click(); pg.wait_for_function("() => TCPlan.isOpen()"); pg.wait_for_timeout(400)
        p5 = pg.evaluate(PLAN); pg.locator('#tcPlan [data-p=close]').click(); pg.wait_for_timeout(200)
        check(p5['sn'] is False and p5['pj']['t'][0] == '📋 作戦会議', f'まだ お知らせの時刻 前の レースには「まもなく発走」なし（{p5["sn"]}・{p5["pj"]["t"]}）')
        # 開いて いない 間に お知らせの 時刻が 来る（何も しなくても 🔔 が 出る）
        info = pg.evaluate(SETPLAN, {'start': 3, 'lead': 3, 'seen': -10}); pg.wait_for_timeout(100); e1 = pg.evaluate(BADGE, 'oshiFab')['t']
        pg.wait_for_timeout(3800); e2 = pg.evaluate(BADGE, 'oshiFab')['t']
        check(e1 is None and e2 == '🔔', f'お知らせの時刻（{info}）に 自分で 🔔 を出す（{e1} → {e2}）')
        nt = pg.evaluate("() => TCPlanNotify().map(x => x.id)")
        check(nt == [], f'作戦会議の 通知の 予定（TCPlanNotify）は 前と 同じ（すぎた お知らせは 入れない：{nt}）')
        pg.evaluate("() => { localStorage.removeItem('tengel.plan'); document.dispatchEvent(new CustomEvent('tengel:plan')); }"); pg.wait_for_timeout(80)

        print('■ 画面の 上の データの札')
        d0 = pg.evaluate("() => document.querySelector('#dbpill').textContent")
        shot(pg, 'pill', {'x': 0, 'y': 0, 'width': 402, 'height': 150})
        pg.evaluate("(async () => { const L = TengelLocal.slots; const rows = L.rows(1).slice(0, 40).map(r => Object.assign({}, r, { id: r.id.replace('-m1-', '-m2-'), src: undefined })); await L.replace(2, rows, { source: 'excel', file: 'テスト.xlsx' }); await L.setActive(2); })()")
        pg.wait_for_timeout(1500); d1 = pg.evaluate("() => document.querySelector('#dbpill').textContent")
        pg.evaluate("TengelLocal.slots.setActive(1)"); pg.wait_for_timeout(1200); d2 = pg.evaluate("() => document.querySelector('#dbpill').textContent")
        check(d0 == 'テンゲルデータ' and re.fullmatch(r'マザーデータ① 40走・記録 \d+件', d1 or '') and d2 == 'テンゲルデータ',
              f'テンゲルデータは 名前だけ（{d0!r}）・マザーデータ①に すると「○走・記録 ○件」（{d1!r}）・もどすと また 名前だけ（{d2!r}）')

        print('■ 着せ替え：壁紙の 組')
        pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(800)
        ks = pg.evaluate("""() => [...document.querySelectorAll('#setKisekae .ksg')].map(h => { let g = h.nextElementSibling; while (g && !g.classList.contains('ksgrid')) g = g.nextElementSibling;
          return [h.firstChild.textContent, h.querySelector('small').textContent, g ? [...g.querySelectorAll('.kst .ksn')].map(e => e.textContent) : null]; })""")
        PT = ['いつもの', '牧場', 'かわいいお馬さん', '毛糸のお馬とロボット', 'ぷりけつのお馬', '夕焼け', '花火', 'ナイター', '競馬新聞', '勝負服', '招き馬', '水墨画', '大理石の馬', 'ドット', '黒板', 'メリーゴーランド', '星座']
        # 第4.280版から いちばん 上に ウルトラパックの 組（6種類）
        check([k[:2] for k in ks] == [['ウルトラパック', '6'], ['壁紙パック', '10'], ['ポイント壁紙カスタム', '17'], ['帯', '3']] and ks[2][2] == PT and ks[3][2] == ['シルバー帯', 'ゴールド帯', 'マスター帯'],
              f'組は 4つ（ウルトラパック 6・壁紙パック・ポイント壁紙カスタム 17・帯）・ポイント壁紙カスタムは 組に 分けずに 並べる（前の 並びの まま：{ks[2][2][:3]} … {ks[2][2][-2:]}）')
        hs = pg.evaluate("() => [...document.querySelectorAll('#setKisekae h3')].map(h => h.firstChild.textContent)")
        check(not any(h in ('定番', '季節・行事', '競馬', '和・アート', 'レトロ・ポップ') for h in hs), f'前の 組の 見出し（定番・季節・行事 など）は ない（{hs}）')
        pg.evaluate("() => { const h = document.querySelectorAll('#setKisekae .ksg')[2]; h.scrollIntoView({ block: 'start' }); window.scrollBy(0, -120); }"); pg.wait_for_timeout(300)
        shot(pg, 'kisekae_groups')
        check(not errs, f'エラー なし {errs[:3]}')
        ctx.close()

        print('■ 小さい 画面（iPhone SE：第4.230版も 横 1列）')
        ctx2 = b.new_context(viewport={'width': 375, 'height': 667}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx2.add_init_script(FAKE)
        ctx2.add_init_script("try { if (!localStorage.getItem('tengel.first')) localStorage.setItem('tengel.first', JSON.stringify({ oshi: '2026-11-30T00:00:00.000Z', fig: '2026-11-30T00:00:00.000Z' })); } catch (e) {}")      # 第4.252版：推し馬・思い出フィギュアの 鍵は 開けて おく
        p2_ = ctx2.new_page(); errs2 = []; p2_.on('pageerror', lambda e: errs2.append(str(e)[:200]))
        p2_.goto(APP); p2_.wait_for_function("() => window.TengelWallet && TengelWallet.on && document.querySelector('#cbFab')", timeout=60000); p2_.wait_for_timeout(800); gate(p2_); p2_.wait_for_timeout(600)
        p2_.evaluate("() => { const o = document.querySelector('#lgOv [data-lg=ok]'); if (o) o.click(); }"); open_toys(p2_, ('cb',)); p2_.wait_for_timeout(300)
        p2_.evaluate(SETPLAN, {'start': 4, 'm': 5, 'seen': -10}); p2_.wait_for_timeout(300)
        sm = p2_.evaluate("""() => { const R = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
          const ms = [...document.querySelectorAll('#fabCol .fabc, #fabCol .fabb')].filter(e => !e.hidden), fi = [...document.querySelectorAll('#fabCol .fabi')];
          return { g2: document.querySelector('#fabCol').classList.contains('g2'), rw: document.querySelector('#fabCol').classList.contains('rw'), fd: getComputedStyle(document.querySelector('#fabCol')).getPropertyValue('--fd'), n: ms.length,
            inView: ms.every(m => { const r = m.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0; }),
            over: ms.some(m => { const a = R(m), own = m.closest('.fabi'); return fi.some(f => f !== own && (() => { const c = R(f); return a[0] < c[2] - 2 && c[0] < a[2] - 2 && a[1] < c[3] - 2 && c[1] < a[3] - 2; })()); }) }; }""")
        shot(p2_, 'fab_badges_se', {'x': 0, 'y': 667 - 200, 'width': 375, 'height': 200})
        f2 = fronts(p2_)
        check(sm['n'] == 2 and sm['inView'] and not sm['over'] and sm['rw'] and not sm['g2'] and sm['fd'] == '73px' and f2 == [] and not errs2,
              f'小さい 画面でも 横 1列（丸 {sm["fd"]}）・2つの 札（お世話トークンの 数・🔔：第4.318版から カードバトルの 枚数は 出さない）は 画面の 中・ほかの 丸に 重ならない・ほかの ボタンの 名前の 札に かからない（{sm}・{f2}）')
        ctx2.close()
        b.close()
finally:
    srv.terminate()
print('NG' if fails else 'OK', len(fails), fails)
sys.exit(1 if fails else 0)
