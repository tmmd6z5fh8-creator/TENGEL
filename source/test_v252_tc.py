# 第4.252版の テスト（トレーニングセンター：まさちゃん 2026/11/30 08:50・08:51）
#   08:50「トレーニングセンターの馬に名前を付けれるようにしたくて、できれば馬の頭の上に名前が常に表示されるようにしたい…名前は、タップしたら牧場の名前を決める時と
#     同じようにキーボードが出てきて変更できる。初期の名前はテンゲルのお馬さん、馬が切り替わるごとに名前はリセットして！神様馬と幻の馬は、神様馬、幻の馬、に変わる様にしてね！
#     ・呼ぶ ・撫でる ・お世話 ・抽選時など操作中は変更できなくして！ あと馬の成長は75回1段階成長にして！ミッションもそれに合わせて変更が必要なら変更して！
#     あと、抽選中は75回を超えても成長のテロップや演出は入れず、その抽選が終わったら出るようにして！(音付きで)」・08:51「馬の切り替わるタイミングも抽選のあとね！」
#   ⑨ 馬の 名前（字 だけ・10:14）：頭の 上に いつも・はじめは「テンゲルのお馬さん」・押すと 窓（12文字・もどす）・牧場の 名前の 窓は 前の まま
#   ⑩ 変えられない とき：呼ぶ・PUSH（抽選）の 間は ✏️ も 押す 所も ない・幻の馬／神様馬は「神様馬」「幻の馬」（変えられない）・切り替わると もどる
#   ⑪ 75回ごとに 育つ：抽選の 間（PUSH が 出て いる・押して すぐ）は 待つ → 終わってから テロップ・音（tc_se_grow）・450回で 次の 色の 子（名前も もどる）
#   ⑫ 前の 版の 回数は 1.5倍（同じ 大きさ）・ミッション 75・150・225・300回（しるしは 前の まま）・説明書・テスト版の 道具・新しい 音
#   python3 test_v252_tc.py
import json, os, re, shutil, subprocess, sys, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
SHOT = os.environ.get('SHOT_DIR') or os.path.join('/tmp', 'v252_tc_shots')
os.makedirs(SHOT, exist_ok=True)
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
app, care, pts, guide, tst, man = rd('tc/tc_app.js'), rd('tc/tc_care.js'), rd('points.js'), rd('tc/tc_guide.js'), rd('tc/tc_test.js'), rd('manual/content_app.html')
sfx, exp = rd('kisekae/tc/snd/sfx_care.py'), rd('kisekae/tc/snd/export_app.py')
print('■ ファイル')
check("const GROW = 75, LV_N = 6, SWITCH_AT = GROW * LV_N, SCALES = [0.6, 0.7, 0.8, 0.88, 0.94, 1.0];" in app and 'function stageOf' not in app and 'function scaleOf' not in app
      and 'function growCheck' not in app and 'later.push(() => growCheck())' not in app and 'if (!resetting) growStep();' in app,
      '育つのは 75回ごと（GROW）・450回で 次の 色の 子（SWITCH_AT）・お世話の すぐ 後では なく 毎コマ 見る（growStep）')
check("const growFree = () => !growing && !busy && !resetting && !buying && !dropping && careFree() && !(TCCare.on && TCCare.S.push) && !lotFx() && !st.pend && !panelOpen() && !nameIsOpen();" in app
      and "lotFx: () => { const t = S.lastT || 0; return !!S.fxHold || (S.lotT != null && t - S.lotT < 1.4) ||" in care and care.count("S.lotT = t;") == 2 and "SND.se('tc_se_grow.m4a')" in app,
      '育つのは 抽選が 全部 終わってから（PUSH・押して すぐ・結果の 札・キュイン・ルーレット／チケット・当たりを わたす 途中・お世話チャレンジ）・音つき')
check(app.count('!lotFx() && !growing) {') == 2, '馬の 入れかえ（リセット・タイムリミット）も 抽選の 演出が 終わってから')
check("const HN_DEF = 'テンゲルのお馬さん', HN_MAX = 12, VNAME = { kamisama: '神様馬', maboroshi: '幻の馬' };" in app and app.count("st.hn = '';") >= 3
      and '<div class="tcun" aria-hidden="true" style="display:none"><span class="tcunt" data-t=""></span></div>' in app and 'data-tc="hname"' in app and 'tcunp' not in app,
      '馬の 名前（st.hn）：はじめは「テンゲルのお馬さん」・12文字・切り替わると もどす（3か所）・頭の 上の 字 だけ（10:14：札と ✏️ を やめた）と 押す 所')
check("var TC_MISSIONS = [[75, 500, 1, 50], [150, 1000, 2, 100], [225, 1500, 3, 150], [300, 2000, 4, 200]];" in pts and "var id = 'mission-tc-' + (m[3] || m[0])" in pts,
      'ミッション：75・150・225・300回（ポイントは 同じ・しるしは 前の 回数の まま）')
check("<p>・お世話 <b>75・150・225・300・375回</b>で大きく育つ</p><p>・<b>450回</b>で次の色の子に" in guide and "['名', '#c2456f', '馬の名前'," in guide
      and '抽選の演出の間も 切り替わらないよ（終わってから）' in guide, '説明書（トレーニングセンター）：75回ごと・450回・抽選の 後・「馬の名前」の 項目')
check("grow(k) {" in app and "btn('次の 成長の 1回 前に', 'grow', { k: 'next' })" in tst and "75回で 500P、150回で 1,000P" in man and "合計 75 / 150 / 225 / 300回" in man,
      'テスト版の 道具（次の 成長の 1回 前に・次の 色の 子の 1回 前に）・説明書（アプリ）の ミッション')
check("def grow_snd(rng):" in sfx and "elif k == 'grow': add(grow_snd(rng), 0.24, t)" in sfx and "'doon', 'grow']" in exp, '育った 音（sfx_care.py の grow：ぽんっ → タ・タ・ターン）')
sys.path.insert(0, W)
from assets_dir import adir, master
TCA = adir('tc_assets')
g0, g1 = os.path.join(master('tc_assets'), 'tc_se_grow.m4a'), os.path.join(TCA, 'tc_se_grow.m4a')
check(os.path.isfile(g0) and os.path.isfile(g1) and 15000 < os.path.getsize(g1) < 60000, f'音の ファイル tc_se_grow.m4a（{os.path.getsize(g1) if os.path.isfile(g1) else 0} バイト・アプリに 入る フォルダにも）')

print('■ アプリ（App Store版を localhost で アプリ版として 開く・トレーニングセンター）')
from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v252t'); PORT = 8895; APP = f'http://localhost:{PORT}/APP/'
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL,
               env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read()
assert "window.__NATIVE = location.protocol === 'tengel:';" in html
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
for f in os.listdir(TCA): shutil.copy(os.path.join(TCA, f), os.path.join(SRV, 'APP', f))
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = re.search(r'\nFAKE = """(.*?)"""', rd(os.path.join(W, 'test_native.py')), re.S).group(1)
GATE_GONE = "() => { const g = document.querySelector('#gate'); return !g || g.hidden || getComputedStyle(g).display === 'none'; }"
TC_OPEN = "() => window.TCApp && document.querySelector('#tcOv.on') && !document.querySelector('#tcOv .tcld') && TCCare._hb[0]"
HN = """() => { const e = document.querySelector('#tcOv .tcun'), b = document.querySelector('#tcOv .tcub'), s = document.querySelector('#tcOv .tcst'); if (!e) return null;
  const r = e.getBoundingClientRect(), br = b.getBoundingClientRect(), sr = s.getBoundingClientRect(), HO = TCCare._hb[0], p = HO ? TCHorse.where(HO, 'poll') : null, z = TCCare.view(), k = sr.width / 1052;
  return { show: getComputedStyle(e).display !== 'none', txt: e.querySelector('.tcunt').textContent, ed: e.classList.contains('ed'), vk: e.dataset.vk || '', btn: getComputedStyle(b).display !== 'none',
    pen: !!e.querySelector('svg, img'), bg: getComputedStyle(e).backgroundColor, bd: getComputedStyle(e).borderTopWidth, col: getComputedStyle(e).color,
    sk: (() => { const q = getComputedStyle(e.querySelector('.tcunt'), '::before'); return { c: q.content, w: q.webkitTextStrokeWidth, sc: q.webkitTextStrokeColor, col: q.color, z: q.zIndex }; })(), r: [r.left, r.top, r.width, r.height], b: [br.left, br.top, br.width, br.height], st: [sr.left, sr.top, sr.width, sr.height],
    poll: p ? [((p[0] - z.cx) * z.z + 526) * k + sr.left, ((p[1] - z.cy) * z.z + 1657 / 2) * k + sr.top] : null, fs: parseFloat(getComputedStyle(e).fontSize), aria: b.getAttribute('aria-label'),
    can: TCApp.horse.can(), name: TCApp.horse.name() }; }"""
DLG = """() => { const d = document.querySelector('#tcnmd'); if (!d) return null; const inp = d.querySelector('.nin');
  return { on: d.classList.contains('on'), kind: d.dataset.kind, head: d.querySelector('.nhb').textContent, hint: d.querySelector('.nhint').textContent, def: d.querySelector('.ndef').textContent,
    val: inp.value, ph: inp.placeholder, cnt: d.querySelector('.ncnt').textContent, ng: d.querySelector('.ncnt').classList.contains('ng'), ok: !d.querySelector('[data-nm=ok]').disabled,
    focus: document.activeElement === inp, aria: d.getAttribute('aria-label') }; }"""
ST = """() => { const s = TCApp.state, sv = JSON.parse(localStorage.getItem('tengel.tc') || '{}'), HO = TCCare._hb[0];
  return { cares: s.cares, lv: s.lv, total: s.total, color: s.color, gen: s.gen, hn: s.hn, visit: s.visit ? s.visit.kind : null, stage: HO ? HO.opt.stage : null, push: !!TCCare.S.push,
    saved: { cares: sv.cares, lv: sv.lv, hn: sv.hn }, msg: document.querySelector('#tcOv .tcmsg').classList.contains('on') ? document.querySelector('#tcOv .tcmsg').textContent : '',
    se: (window.__seT || []).slice(), growing: TCApp.horse.growing, want: TCApp.horse.want() }; }"""
SE_HOOK = """() => { const S = TCApp._snd; window.__seT = []; if (!S.__wt) { S.__wt = 1; const o = S.se.bind(S); S.se = (n, g, l) => { window.__seT.push(String(n).replace('tc_se_', '').replace('.m4a', '')); return o(n, g, l); }; } }"""
NORND = "() => { if (!window.__rnd0) window.__rnd0 = Math.random; Math.random = () => 0.999999; }"      # くじは はずれ（ルーレット・チケットの 演出を 出さない）
RND = "() => { if (window.__rnd0) Math.random = window.__rnd0; }"
errs = []


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
        except Exception: pass
        pg.wait_for_timeout(150)


def wait_for(pg, js, ms=20000, arg=None):
    try:
        pg.wait_for_function(js, arg=arg, timeout=ms); return True
    except Exception:
        return False


def tap_name(pg):
    """名前の 押す 所を 指で 押す（馬が 歩いて いると 名前も 動く → 少しの 間 その 場に 止めて から）"""
    pg.evaluate("() => { const B = TCCare._hb[1]; if (B) { B.careHold = true; B.forcedWalk = false; } }")
    last = None
    for _ in range(40):
        pg.wait_for_timeout(150); r = pg.evaluate("() => { const b = document.querySelector('#tcOv .tcub').getBoundingClientRect(); return [Math.round(b.left * 2), Math.round(b.top * 2)]; }")
        if r == last: break
        last = r
    pg.locator('#tcOv .tcub').click(timeout=8000, force=True)      # 首の ゆれで 名前が 少し 動く（押す 所は 字より 10px ずつ 大きい）
    pg.evaluate("() => { const B = TCCare._hb[1]; if (B) B.careHold = false; }")


def above(h):
    """名前が 頭（poll）の すぐ 上・まん中（左右の はしで よせた とき 以外）"""
    if not h or not h['poll']: return False
    x, y, w, hh = h['r']; px, py = h['poll']; sx, sy, sw, sh = h['st']
    mid = abs(x + w / 2 - px) < 12 or x <= sx + 5 or x + w >= sx + sw - 5      # なめらかに 追う ぶん（歩いて いる 間は 少し おくれる）
    return mid and y + hh < py + 4 and y + hh > py - 90


try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True)
        ctx.add_init_script(FAKE)
        ctx.expose_binding('__saveBackup', lambda s, t: None); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
        ctx.route('**/__native/autobackup.json', lambda route: route.fulfill(status=404, body='not found'))
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_function(GATE_GONE, timeout=10000); pg.wait_for_timeout(400)
        pg.evaluate("TengelFx.set({ effects: false })")
        # ミッション（ポイントの 計算：points.js）
        ms = pg.evaluate("""() => { const P = TengelPoints, f = (n, ev) => P.tcMissions(n, ev || []);
          return { ids: f(0).map(m => m.id), ns: f(0).map(m => m.n), rw: f(0).map(m => m.reward), lb: f(0).map(m => m.label), c74: f(74).filter(m => m.claimable).length, c75: f(75).map(m => m.claimable),
            c300: f(300).filter(m => m.claimable).length, old: f(300, [{ id: 'mission-tc-150', at: '2026-11-01T00:00:00.000Z' }]).map(m => [m.n, m.claimed, m.claimable]) }; }""")
        check(ms['ids'] == ['mission-tc-50', 'mission-tc-100', 'mission-tc-150', 'mission-tc-200'] and ms['ns'] == [75, 150, 225, 300] and ms['rw'] == [500, 1000, 1500, 2000]
              and ms['lb'][0] == '馬をお世話して1段階目の成長させる' and ms['c74'] == 0 and ms['c75'] == [True, False, False, False] and ms['c300'] == 4
              and ms['old'][2] == [225, True, False] and ms['old'][1] == [150, False, True],
              f'⑫ ミッション：1〜4段階目は 75・150・225・300回（ポイント 500〜2,000P）・74回では まだ・前に 受け取った しるし（mission-tc-150）は 3段階目（225回）の まま 受け取り済み（{ms["ns"]}）')
        pg.locator('#tcFab').click(); ok = wait_for(pg, TC_OPEN, 120000); pg.wait_for_timeout(2500)
        check(ok, 'トレーニングセンターが 開く')
        pg.evaluate(SE_HOOK)
        h = pg.evaluate(HN); s0 = pg.evaluate(ST)
        check(h and h['show'] and h['txt'] == 'テンゲルのお馬さん' and h['ed'] and h['btn'] and not h['pen'] and above(h) and h['vk'] == '' and 10.5 <= h['fs'] <= 11.5
              and h['bg'] == 'rgba(0, 0, 0, 0)' and h['bd'] == '0px' and h['col'] == 'rgb(255, 250, 240)' and h['sk']['c'] == '"テンゲルのお馬さん"' and float(h['sk']['w'][:-2]) >= 3
              and h['sk']['sc'] == 'rgb(74, 37, 12)' and h['sk']['col'] == 'rgb(74, 37, 12)' and h['sk']['z'] == '-1'
              and h['b'][0] <= h['r'][0] - 9.5 and h['b'][1] <= h['r'][1] - 9.5 and h['b'][2] >= h['r'][2] + 19 and '「テンゲルのお馬さん」' in h['aria'] and s0['lv'] == 0 and s0['hn'] == '',
              f'⑨ 頭の 上に 名前の 字 だけ「{h and h["txt"]}」（字の 下 {h and h["r"][1] + h["r"][3]:.0f}・頭 {h and h["poll"] and h["poll"][1]:.0f}・{h and h["fs"]}px）：'
              f'札・✏️ は なし・白い 字に こげ茶の ふち（うしろの 層 {h and h["sk"]["w"]}）・押す 所は 字より 10px ずつ 大きい')
        pg.screenshot(path=os.path.join(SHOT, 'v252_tc_name.png'))
        fxo = pg.evaluate("""() => { const b = document.querySelector('#tcOv .tcub'), f = document.querySelector('#tcOv .tcfx'), m = document.querySelector('#tcOv .tco'), u = document.querySelector('#tcOv .tcun');
          const order = !!(b.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING) && !!(u.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_FOLLOWING);
          f.classList.add('on'); const c1 = TCApp.horse.can(); f.classList.remove('on'); return { order, c1, c0: TCApp.horse.can() }; }""")
        check(fxo['order'] and not fxo['c1'] and fxo['c0'], f'⑩ 押す 所は 演出の 紙（.tcfx：ルーレット・チケット）より 下・札は お世話の 紙より 下・演出の 紙が 出て いる 間は 変えられない（{fxo}）')
        pos = []
        for _ in range(4):
            pg.wait_for_timeout(1300); pos.append(pg.evaluate(HN))
        check(all(above(q) for q in pos), f'⑨ 馬が 動いても 名前は いつも 頭の 上（{[round(q["poll"][0]) for q in pos if q and q["poll"]]}）')
        # 押すと 窓
        tap_name(pg); pg.wait_for_timeout(450); d = pg.evaluate(DLG)
        check(d and d['on'] and d['kind'] == 'horse' and d['head'] == '🐴 馬の名前' and d['val'] == 'テンゲルのお馬さん' and d['cnt'] == '9/12文字' and d['ok'] and d['focus']
              and d['def'] == '「テンゲルのお馬さん」に もどす' and d['ph'] == 'テンゲルのお馬さん' and d['aria'] == '馬の名前' and '12文字まで' in d['hint'],
              f'⑨ 名前を 押すと 馬の 名前の 窓（{d and d["head"]}・{d and d["cnt"]}・打ちこめる）')
        hn2 = pg.evaluate(HN)
        check(not hn2['ed'] and not hn2['btn'], '⑨ 窓を 開いて いる 間は 名前を 押せない')
        pg.screenshot(path=os.path.join(SHOT, 'v252_tc_name_dlg.png'), clip=dict(x=0, y=0, width=390, height=420))
        pg.fill('#tcnmd .nin', 'ハナコ'); pg.locator('#tcnmd [data-nm=ok]').click(); pg.wait_for_timeout(400)
        h, s1, d = pg.evaluate(HN), pg.evaluate(ST), pg.evaluate(DLG)
        check(not d['on'] and h['txt'] == 'ハナコ' and s1['hn'] == 'ハナコ' and s1['saved']['hn'] == 'ハナコ' and '馬の 名前を「ハナコ」に したよ' in s1['msg'] and above(h) and h['ed'],
              f'⑨ 打ちこんで「決める」→ 名前が「{h["txt"]}」・保存（tengel.tc の hn）・お知らせ「{s1["msg"]}」')
        tap_name(pg); pg.wait_for_timeout(450)
        pg.fill('#tcnmd .nin', 'アイウエオカキクケコサシス'); d = pg.evaluate(DLG)
        check(d['ng'] and not d['ok'] and d['cnt'] == '13/12文字（12文字までだよ）', f'⑨ 13文字は 決められない（{d["cnt"]}）')
        pg.locator('#tcnmd [data-nm=def]').click(); d = pg.evaluate(DLG); pg.locator('#tcnmd [data-nm=ok]').click(); pg.wait_for_timeout(400)
        h, s1 = pg.evaluate(HN), pg.evaluate(ST)
        check(d['val'] == 'テンゲルのお馬さん' and h['txt'] == 'テンゲルのお馬さん' and s1['hn'] == '' and s1['saved']['hn'] == '', '⑨「テンゲルのお馬さん」に もどす → 保存は 空（はじめの 名前）')
        tap_name(pg); pg.wait_for_timeout(450); pg.fill('#tcnmd .nin', '   '); pg.keyboard.press('Enter'); pg.wait_for_timeout(400)
        check(pg.evaluate(HN)['txt'] == 'テンゲルのお馬さん' and not pg.evaluate(DLG)['on'], '⑨ 空で 決める（Enter）→「テンゲルのお馬さん」')
        # 牧場の 名前の 窓は 前の まま
        pg.locator('#tcOv .tcnm').click(); pg.wait_for_timeout(450); d = pg.evaluate(DLG)
        check(d['on'] and d['kind'] == 'farm' and d['head'] == '🪧 牧場の名前' and d['val'] == 'テンゲル牧場' and d['cnt'] == '6/12文字' and d['def'] == '「テンゲル牧場」に もどす'
              and d['aria'] == '牧場の名前' and d['hint'] == '看板に 書く 名前を 入れてね（12文字まで）' and d['ph'] == 'テンゲル牧場',
              f'⑨ 看板を 押すと 前と 同じ 牧場の 名前の 窓（{d["head"]}・{d["val"]}）')
        pg.locator('#tcnmd .nx').click(); pg.wait_for_timeout(300)
        # ⑩ 呼ぶ の 間は 変えられない
        pg.evaluate("() => TCCare.press(TCCare.S.lastT, 'call')"); pg.wait_for_timeout(150)
        h = pg.evaluate(HN); hb = h['r']
        pg.mouse.click(hb[0] + hb[2] / 2, hb[1] + hb[3] / 2); pg.wait_for_timeout(350)
        d = pg.evaluate(DLG)
        check(h['show'] and not h['ed'] and not h['btn'] and not d['on'], '⑩「呼ぶ」の 間：名前は 出て いる・押しても 窓は 出ない')
        okf = wait_for(pg, "() => TCApp.horse.can()", 20000); pg.wait_for_timeout(200); h = pg.evaluate(HN)
        check(okf and h['ed'] and h['btn'], '⑩ 呼ぶが 終わると また 変えられる（✏️）')
        # ⑪ 75回で 育つ：PUSH（まとめて 使う）の 間は 待つ → 終わってから テロップと 音
        pg.evaluate(NORND)
        pg.evaluate("() => { const s = TCApp.state; s.cares = 74; s.lv = 0; s.stock = Math.max(s.stock, 6); TCCare.S.stock = s.stock; TCCare.S.bulk = true; TCCare.pushShow(TCCare.S.lastT); }"); pg.wait_for_timeout(500)
        h = pg.evaluate(HN)
        check(h['show'] and not h['ed'] and not h['btn'], '⑩ PUSH（抽選）が 出て いる 間は 名前を 変えられない')
        pg.evaluate(SE_HOOK); pr = pg.evaluate("() => TCCare.pushPress(TCCare.S.lastT)"); pg.wait_for_timeout(2600)
        s2 = pg.evaluate(ST)
        check(pr and s2['cares'] == 75 and s2['lv'] == 0 and s2['push'] and '育った' not in s2['msg'] and 'grow' not in s2['se'] and abs(s2['stage'] - 0.6) < 1e-9 and s2['want'],
              f'⑪ 75回に なっても PUSH が 出て いる（まとめて 使う）間は 育たない（段 {s2["lv"]}・大きさ {s2["stage"]}・テロップ なし・音 {s2["se"]}）')
        pg.evaluate("() => TCCare.press(TCCare.S.lastT, 'pend')")
        okg = wait_for(pg, "() => TCApp.state.lv === 1 && !TCApp.horse.growing && document.querySelector('#tcOv .tcmsg').textContent.includes('育ったよ')", 30000)
        s3 = pg.evaluate(ST)
        check(okg and s3['lv'] == 1 and '🎉 お世話 75回！ 大きく 育ったよ' in s3['msg'] and 'grow' in s3['se'] and abs(s3['stage'] - 0.7) < 1e-9 and not s3['push'] and s3['saved']['lv'] == 1,
              f'⑪ PUSH を 終わると 育つ：「{s3["msg"]}」・音 {s3["se"]}・大きさ {s3["stage"]}（0.6 → 0.7）・保存 lv {s3["saved"]["lv"]}')
        pg.wait_for_timeout(600); pg.screenshot(path=os.path.join(SHOT, 'v252_tc_grow.png'))
        okf = wait_for(pg, "() => TCApp.horse.can()", 15000); h = pg.evaluate(HN)
        check(okf and above(h) and h['txt'] == 'テンゲルのお馬さん', '⑨ 育った 後も 名前は 頭の 上（大きく なった 馬）')
        # 1個 使う：押して すぐ（1.4秒）は 待つ → 150回
        pg.evaluate("() => { const s = TCApp.state; s.cares = 149; TCCare.S.bulk = false; TCCare.pushShow(TCCare.S.lastT); }"); pg.wait_for_timeout(500)
        pg.evaluate(SE_HOOK); pg.evaluate("() => TCCare.pushPress(TCCare.S.lastT)"); pg.wait_for_timeout(700)
        s4 = pg.evaluate(ST)
        okg = wait_for(pg, "() => TCApp.state.lv === 2 && !TCApp.horse.growing && document.querySelector('#tcOv .tcmsg').textContent.includes('150回')", 30000)
        s5 = pg.evaluate(ST)
        check(s4['cares'] == 150 and s4['lv'] == 1 and 'grow' not in s4['se'] and okg and '🎉 お世話 150回！ 大きく 育ったよ' in s5['msg'] and 'grow' in s5['se'] and abs(s5['stage'] - 0.8) < 1e-9,
              f'⑪ 1個 使う：押した すぐ 後（0.7秒）は まだ（段 {s4["lv"]}）→ PUSH が 消えて 演出が 終わってから「{s5["msg"]}」（大きさ {s5["stage"]}）')
        # 450回：次の 色の 子・名前は もどる
        pg.evaluate("() => { const s = TCApp.state; s.cares = 449; s.lv = 5; s.hn = 'タロウ'; }"); pg.wait_for_timeout(400)
        check(pg.evaluate(HN)['txt'] == 'タロウ', '⑨ 名前を かえると 頭の 上も すぐ かわる（タロウ）')
        okf = wait_for(pg, "() => TCApp.horse.can() && !TCCare.S.push", 15000)
        pg.evaluate("() => { TCCare.S.bulk = false; TCCare.pushShow(TCCare.S.lastT); }"); pg.wait_for_timeout(500)
        pg.evaluate(SE_HOOK); pg.evaluate("() => TCCare.pushPress(TCCare.S.lastT)")
        okg = wait_for(pg, "() => TCApp.state.color === 1 && !TCApp.horse.growing && document.querySelector('#tcOv .tcmsg').textContent.includes('450回')", 40000)
        s6 = pg.evaluate(ST); pg.wait_for_timeout(300); h = pg.evaluate(HN)
        check(okg and s6['color'] == 1 and s6['cares'] == 0 and s6['lv'] == 0 and s6['gen'] == 2 and s6['hn'] == '' and h['txt'] == 'テンゲルのお馬さん' and '🎉 お世話 450回！\nまだらの 子が やってきたよ' in s6['msg']
              and 'grow' in s6['se'] and abs(s6['stage'] - 0.6) < 1e-9 and s6['total'] >= 3,
              f'⑪ 450回 → 抽選の 後に 次の 色の 子（まだら・0回・大きさ {s6["stage"]}）・名前は「{h["txt"]}」に もどる・「{s6["msg"]}」')
        pg.evaluate(RND)
        # ⑩ 幻の馬・神様馬：決まった 名前（変えられない）・帰ると もどる
        pg.evaluate("() => { TCApp.state.hn = 'ジロウ'; }"); okf = wait_for(pg, "() => TCApp.horse.can() && !TCCare.S.push", 15000)
        pg.evaluate("() => TCApp._t.startVisit('kamisama')")
        okv = wait_for(pg, "() => TCApp.state.visit && TCApp.state.visit.kind === 'kamisama' && TCCare._hb[0] && TCCare._hb[0].meta.v > 80000", 120000); pg.wait_for_timeout(1500)
        h = pg.evaluate(HN); hb = h['r']; pg.mouse.click(hb[0] + hb[2] / 2, hb[1] + hb[3] / 2); pg.wait_for_timeout(350); d = pg.evaluate(DLG)
        check(okv and h['show'] and h['txt'] == '神様馬' and h['vk'] == 'kamisama' and not h['ed'] and not h['btn'] and not d['on'] and pg.evaluate(ST)['hn'] == '' and above(h)
              and h['col'] == 'rgb(255, 225, 122)' and h['sk']['sc'] == 'rgb(90, 54, 6)',
              f'⑩ 神様馬が 来ると「{h["txt"]}」（金の 字・変えられない：押しても 窓は 出ない）・いつもの 馬の 名前は もどる')
        pg.screenshot(path=os.path.join(SHOT, 'v252_tc_kamisama.png'))
        pg.evaluate("() => TCApp._t.startVisit('maboroshi')")
        okv = wait_for(pg, "() => TCApp.state.visit && TCApp.state.visit.kind === 'maboroshi' && TCCare._hb[0] && TCCare._hb[0].meta.v > 80000", 120000); pg.wait_for_timeout(1200)
        h = pg.evaluate(HN)
        check(okv and h['txt'] == '幻の馬' and h['vk'] == 'maboroshi' and not h['ed'] and h['col'] == 'rgb(236, 223, 255)' and h['sk']['sc'] == 'rgb(46, 25, 87)', f'⑩ 幻の馬は「{h["txt"]}」（むらさきの 字・変えられない）')
        pg.evaluate("() => TCApp._t.endVisit()")
        okv = wait_for(pg, "() => !TCApp.state.visit && TCApp.horse.can()", 120000); pg.wait_for_timeout(500); h = pg.evaluate(HN)
        check(okv and h['txt'] == 'テンゲルのお馬さん' and h['ed'] and h['vk'] == '', '⑩ 帰って いつもの 馬に もどると「テンゲルのお馬さん」（また 変えられる）')
        # ⑫ 前の 版の 回数（lv が ない）は 1.5倍 ＝ 同じ 大きさ
        pg.locator('#tcOv .tcbk').click(); pg.wait_for_timeout(800)
        pg.evaluate("() => { const v = JSON.parse(localStorage.getItem('tengel.tc')); delete v.lv; delete v.hn; v.cares = 120; localStorage.setItem('tengel.tc', JSON.stringify(v)); }")
        pg.evaluate(SE_HOOK)
        pg.locator('#tcFab').click(); ok = wait_for(pg, TC_OPEN, 120000) and wait_for(pg, "() => TCCare._hb[0] && Math.abs(TCCare._hb[0].opt.stage - 0.8) < 1e-9", 90000); pg.wait_for_timeout(2500)
        s7 = pg.evaluate(ST)
        check(ok and s7['cares'] == 180 and s7['lv'] == 2 and abs(s7['stage'] - 0.8) < 1e-9 and 'grow' not in s7['se'] and '育った' not in s7['msg'] and s7['saved']['lv'] == 2 and s7['saved']['cares'] == 180,
              f'⑫ 前の 版の 120回（3段目・0.8倍）→ 180回（3段目・0.8倍：小さく ならない・育った テロップも 出ない）・保存し直す（lv {s7["saved"]["lv"]}）{"" if ok else " 開かない"} {s7}')
        pg.locator('#tcOv .tcbk').click(); pg.wait_for_timeout(800)
        pg.locator('#tcFab').click(); ok = wait_for(pg, TC_OPEN, 120000); pg.wait_for_timeout(1500)
        check(pg.evaluate(ST)['cares'] == 180, '⑫ 開き直しても 1.5倍は 1回 だけ（180回の まま）')
        # 説明書
        gd = pg.evaluate("""() => { TCGuide.open(document.querySelector('#tcOv .tcst'), { anim: false }); const s = [...document.querySelectorAll('#tcg .sec')].map(x => [x.querySelector('h3').textContent, x.textContent]);
          TCGuide.close(); return s; }""")
        nm = [x for x in gd if x[0] == '名馬の名前']; gr = [x for x in gd if x[0] == '育育つ・色が変わる']
        check(gd[-1][0] == '名馬の名前' and nm and '頭の上の名前' in nm[0][1] and '✏️' not in nm[0][1] and '12文字' in nm[0][1] and '初めは「テンゲルのお馬さん」' in nm[0][1] and '「幻の馬」「神様馬」' in nm[0][1]
              and gr and '75・150・225・300・375回で大きく育つ' in gr[0][1] and '450回で次の色の子に' in gr[0][1] and '抽選の間は育たない' in gr[0][1],
              '⑫ トレーニングセンターの 説明書：「育つ・色が変わる」（75回ごと・450回・抽選の 後）・いちばん 下に「馬の名前」')
        ctx.close(); b.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)
check(not errs, f'ページの エラー なし（{errs[:3]}）')
print()
if fails:
    print(f'NG {len(fails)}'); [print('  - ' + f) for f in fails]; sys.exit(1)
print('ALL OK')
