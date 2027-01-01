# 第4.278版（2026.12.09-1）の テスト：幻の馬の ルーレットの BGM を なくす・カードバトルの うらは 自分の うら・レア 以上の 光沢
#   ①〜③・⑥ まさちゃん 2026/12/09 00:23「これはアップデート版だけじゃなくて、販売版もなんだけど、幻の馬ルーレットのBGM消して！」
#     前：tc_app.js の ルーレットの BGM は「神様馬 だけ なし（'none'）・ほかは ルーレットの BGM（'roulette'）」→ 幻の馬の ルーレットでも ルーレットの BGM が 鳴っていた
#     直し：幻の馬も 神様馬と 同じ 'none'（ルーレットの 間は BGM なし・レバー・カチッ・止まる 音・プチュン・ドーン！！ などの 音は そのまま）。ノーマルの ルーレットは 今まで どおり
#   ④・⑦ まさちゃん 00:31「テンゲルカードバトルって、通信バトルや友達バトルの時に、相手がカスタムで使用しているカードデザインが表示されるようになってる？
#     背面やテーブルは自分がカスタムで選んでいるやつが表示されるようにしてね！カードデザインだけ、それぞれのカスタムで取り付けている物が表示されるようにして！」
#     前（第4.183版から）：友達バトル・通信対戦の 相手の カードは うらも おもても 相手の デザイン → 直し：うらは いつも 自分の うら・おもて だけ 相手の デザイン（ボードは 前から 自分の もの）
#   ⑤・⑦ まさちゃん 00:33「テンゲルカードのレア以上は、カードにレアカードの光、光沢をつけて！」：レア・超レアの おもてに 光沢（光が ななめに 流れる・うすい 虹）
#   python3 test_v278.py
import ast, json, os, re, shutil, subprocess, sys, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails, errs = [], []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c:
        fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
NEW = "SND.bgm(z.tier === 'kamisama' || z.tier === 'maboroshi' ? 'none' : 'roulette');"
OLD = "SND.bgm(z.tier === 'kamisama' ? 'none' : 'roulette');"
print('■ ① tc_app.js（ルーレットの BGM を 決める 所）')
ta = rd(os.path.join('tc', 'tc_app.js'))
check(ta.count(NEW) == 1 and OLD not in ta and ta.count('TCFX.roulette(') == 1
      and ta.index(NEW) < ta.index('try { await TCFX.roulette(cvFx, { th: z.tier, a, b, win: z.win, bg: fieldName(), se: SND.se, onCut: () => SND.bgm(\'\') }); } finally { SND.bgm(null); got = give(z); }'),
      'ルーレットの 前で BGM を 決める：神様馬・幻の馬は BGM なし（\'none\'）・ほかは ルーレットの BGM（前の「神様馬 だけ なし」の 行は ない・ルーレットを 回す 所は 1つ だけ）')
check('// 第4.278版（まさちゃん 2026/12/09 00:23「幻の馬ルーレットのBGM消して！」）：幻の馬の ルーレットも 神様馬と 同じ BGM なし。ルーレットの BGM は ノーマルの ルーレット だけ' in ta
      and 'ノーマル・幻の馬の ルーレットは いままで どおり' not in ta, 'まさちゃんの ことばと 直しの メモ（前の「ノーマル・幻の馬の ルーレットは いままで どおり」は けした）')
check("roulette: 'tc_bgm_roulette.m4a' };" in ta and 'const LOOPS = { roulette: { pre: 0.5, len: 8 * 4 * 60 / 132 }' in ta and "SND.preload(['tc_bgm_roulette.m4a'," in ta,
      'ルーレットの BGM の 音（tc_bgm_roulette.m4a）と くり返しの 長さは そのまま（ノーマルの ルーレットで 使う）')

print('■ ② どの ルーレットで どの BGM か（node：tc_app.js の 式を そのまま 使う）')
JS = r'''
const src = require('fs').readFileSync(process.argv[1], 'utf8');
const m = /SND\.bgm\((z\.tier === [^;]*?)\);\n\s*try \{ await TCFX\.roulette\(/.exec(src);
if (!m) { console.log(JSON.stringify({ none: true })); process.exit(0); }
const f = new Function('z', 'return ' + m[1]);
console.log(JSON.stringify({ normal: f({ tier: 'normal' }), notier: f({}), maboroshi: f({ tier: 'maboroshi' }), kamisama: f({ tier: 'kamisama' }) }));
'''
r = subprocess.run(['node', '-e', JS, os.path.join('tc', 'tc_app.js')], capture_output=True, text=True, timeout=60)
got = json.loads(r.stdout or '{}')
check(r.returncode == 0 and got == {'normal': 'roulette', 'notier': 'roulette', 'maboroshi': 'none', 'kamisama': 'none'},
      f'ノーマル → ルーレットの BGM・幻の馬 → なし・神様馬 → なし（{got}）')
old = subprocess.run(['git', 'show', '0850e3c8:source/tc/tc_app.js'], capture_output=True, text=True).stdout      # 第4.277版（直す 前）
check(OLD in old and NEW not in old, '前の 版（第4.277版）の tc_app.js を 出せた')
if OLD in old:
    open('/tmp/_tc_app_old_v278.js', 'w', encoding='utf8').write(old)
    r2 = subprocess.run(['node', '-e', JS, '/tmp/_tc_app_old_v278.js'], capture_output=True, text=True, timeout=60)
    o2 = json.loads(r2.stdout or '{}')
    check(o2.get('maboroshi') == 'roulette' and o2.get('kamisama') == 'none' and o2.get('normal') == 'roulette',
          f'前の 版は 幻の馬でも ルーレットの BGM（{o2}）＝ 直す 前の たしかめ')

print('■ ③ test_tc.py（ルーレットの BGM の 確かめ）')
tt = rd('test_tc.py')
check("check(bm1 == [None, 'none', 0] and bm2 == [None, '', 0] and bm3 == [fld, None, 1] and holds == ['none', '', 'null']" in tt
      and "bm1 == ['roulette', 'roulette', 1]" not in tt and "holds == ['roulette', '', 'null']" not in tt and '第4.278版' in tt
      and NEW in tt and "check(acs == 'running' and bd0 == [fld, None, 1] and bd1 == ['roulette', 'roulette', 1]" in tt and "check(bk1 == [None, 'none', 0] and bk2 == [None, 'none', 0]" in tt,
      'test_tc.py：幻の馬の ルーレットは BGM なし → プチュン（音なしの まま）→ ドーン！！ に 直した・ノーマル（ルーレットの BGM）と 神様馬（なし）の 確かめは そのまま')

print('■ ④ カードバトル：カードの うらは いつも 自分の うら（cb_app.js）')
ca = rd(os.path.join('cb', 'cb_app.js'))
check("const backNow = () => { const id = st ? st.back : ''; return id ? BACKS.find(b => b.id === id) || null : null; };" in ca
      and "const pic = (k, big, side) => { const d = k == null ? backNow() : faceNow(k, side);" in ca and 'const backNow = side =>' not in ca and 'back: o.b' not in ca
      and "return o ? { face: o.f || {} } : { face: st ? st.face : {} };" in ca,
      'うらは どの 対戦でも 自分が えらんだ うら・相手が えらんだ デザインを 使うのは おもて だけ（届いた dz の うらは 使わない）')
check('「通信バトルや友達バトルの時に…背面やテーブルは自分がカスタムで選んでいるやつが表示されるようにしてね！' in ca, 'まさちゃんの ことばの メモ')
NEWT = ['友達バトル・通信対戦では、<b>カードの表</b>は、それぞれが選んだデザインで出るよ（あなたのカードはあなたのデザイン・相手のカードは相手のデザイン）。<b>カードの裏</b>は、相手のカードもあなたが選んだ裏になるよ',
        'プレイボードは、あなたの画面に出るよ（友達バトル・通信対戦でも、あなたの画面はあなたが選んだボード）',
        '選んだ裏は、あなたの画面の山札・伏せたカード・相手の手札に出るよ。コンピュータとの対戦も、友達バトル・通信対戦も、相手のカードの裏はこの裏になるよ',
        '友達バトル・通信対戦では、相手のカードは相手が選んだデザインになるよ', '友達バトル・通信対戦でも、あなたの画面はあなたのボード（相手の画面は相手が選んだボード）']
OLDT = ['友達のカードは友達が選んだ裏になるよ', '<b>友達のカードは友達が選んだデザイン</b>で出るよ（山札はあなたの裏）', '友達と対戦するときは、友達のカードは友達が選んだデザインになるよ']
check(all(t in ca for t in NEWT) and not any(t in ca for t in OLDT), f'遊び方と デザインカスタムの 説明（{len(NEWT)}か所）を 新しい 形に（前の「友達の カードは 友達が 選んだ 裏」は ない）')
nd = subprocess.run(['git', 'diff', '--quiet', 'c42fdc14', '--', 'server/battle/core.js'], capture_output=True).returncode      # 第4.288版（c42fdc14）：すぐ 対戦の 待ちを 決戦宝石 ごとに 分けた（決まりの 形は 前と 同じ）→ そこから かえて いない
#   第4.280版：cb_net.js は デザインの 形（dzOf）に トークンの 着せ替え（DZTOK）を 足した だけ（前の 版の アプリは 知らない 種類を すてる＝対戦は できる）
nl = [l for l in subprocess.run(['git', 'diff', '-U0', '0850e3c8', '--', 'cb/cb_net.js'], capture_output=True, text=True).stdout.splitlines() if l[:1] in '+-' and not l.startswith(('+++', '---'))]
check(nd == 0 and 'PROTO = 15' in rd(os.path.join('cb', 'cb_net.js')) and all('DZTOK' in l or 'R.KINDS.forEach' in l or '__roomStop' in l or 'function stop() { if (!live)' in l or 'onStep = step || null; done = ok;' in l for l in nl),
      f'やりとりの 形は かえない（サーバーは 第4.288版の まま・PROTO 15：前の 版の アプリとも 対戦できる。第4.280版：cb_net.js は トークンの 着せ替えを 送る だけ・第4.331版：部屋を 続けて 作った ときの「閉じる」の 順番 だけ {len(nl)}行）')

print('■ ⑤ カードバトル：レア・超レアの 光沢（cb_app.js の css）※第4.279版で デモの 第4版の 見た目・軽い 作りに かえた（くわしくは test_v279.py）')
check('  // 第4.278版（まさちゃん 2026/12/09 00:33「テンゲルカードのレア以上は、カードにレアカードの光、光沢をつけて！」' in ca and '第4.278版：レア・超レアの おもての 絵に 光沢' in ca
      and "\n${SH_CSS}${SH2_CSS}\n`;\n  let ov = null, built = false" in ca and 'animation:cbshb-r 4.6s linear infinite' in ca and "animation-name:cbshb-sr;animation-duration:4.2s" in ca
      and "const SH_AT = '.cbc,.cbdis .pl,.cbmod .big,.cbuse .cd:not(.two),.cbflip .in,.pkc .in,.dzt';" in ca and '#cbOv .cbsh{position:absolute;inset:0;border-radius:6.5% / 4.3%;overflow:hidden;pointer-events:none}' in ca
      and '@media (prefers-reduced-motion: reduce){#cbOv .cbsh.s-r::before,#cbOv .cbsh.s-sr::before{display:none;animation:none}' in ca,
      'レア・超レアの 光：手札・場・効果の 窓・捨て札・大きく 見る・効果の 札・めくる とき・カードパック・デザインカスタム（タップは 下へ とおす・視差効果を減らす ときは 止める）')
check('「テンゲルカードのレア以上は、カードにレアカードの光、光沢をつけて！」' in ca and 'まさちゃん' not in ca.split('  const SH_CSS = ')[1].split('  // 光の 入れ物を 置く・はずす')[0], 'まさちゃんの ことばの メモ（css の 文字の 中には 入れない）')

print('■ ⑥ アプリ（App Store版を localhost で アプリ版として 開く）：ルーレットの 間の 音')
from assets_dir import adir
TCA = adir('tc_assets'); HAVE = os.path.isdir(TCA) and len(os.listdir(TCA)) > 100
if not HAVE:
    print('※ トレーニングセンターの 絵と 音（ios/tc_assets）が ないので ⑥は とばす')
else:
    from playwright.sync_api import sync_playwright
    SRV = os.path.join(W, 'srv_v278'); PORT = 8906; APP = f'http://localhost:{PORT}/APP/'
    shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
    subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
    subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL,
                   env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, TARGET='app'))
    pth = os.path.join(SRV, 'APP', 'index.html'); html = rd(pth)
    assert "window.__NATIVE = location.protocol === 'tengel:';" in html
    open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
    inapp = [f for f in os.listdir(os.path.join(SRV, 'APP')) if f.endswith(('.js', '.html')) and "z.tier === 'maboroshi' ? 'none' : 'roulette'" in rd(os.path.join(SRV, 'APP', f))]
    check(len(inapp) == 1, f'アプリの ファイルに 新しい 行が 入る（{inapp}）')
    for f in os.listdir(TCA): shutil.copy(os.path.join(TCA, f), os.path.join(SRV, 'APP', f))
    srv = subprocess.Popen(['python3', os.path.join(W, 'range_http.py'), str(PORT), SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
    FAKE = re.search(r'\nFAKE = """(.*?)"""', tt, re.S).group(1)
    SES = ast.literal_eval(re.search(r'\nSES = ("(?:[^"\\]|\\.)*")', tt).group(1))
    SE_WRAP = ast.literal_eval(re.search(r'\nSE_WRAP = ("(?:[^"\\]|\\.)*")', tt).group(1))
    # くり返す 音（BGM・フィールドの 音）の 数と、TCApp._snd の bed（鳴って いる 音）・hold（ルーレットなどで 決めた 音）の うつりかわり（test_tc.py と 同じ しかけ）
    WATCH = """() => { const A = AudioBufferSourceNode.prototype; if (!A.__w278) { A.__w278 = 1; window.__lp = []; window.__lp0 = null; const st = A.start, sp = A.stop;
        A.start = function () { if (this.loop) { this.__id = window.__lp.length; window.__lp.push({ on: performance.now(), off: null }); } return st.apply(this, arguments); };
        A.stop = function (when) { if (this.loop) { const off = performance.now() + Math.max(0, (when || 0) - this.context.currentTime) * 1000; if (this.__id != null) window.__lp[this.__id].off = off; else window.__lp0 = off; } return sp.apply(this, arguments); }; }
      window.__loops = () => { const n = performance.now(); return (window.__lp0 == null || window.__lp0 > n ? 1 : 0) + window.__lp.filter(q => q.on <= n && (q.off == null || q.off > n)).length; };
      const S = TCApp._snd; window.__bl = []; let last = null; clearInterval(window.__blT);
      window.__blT = setInterval(() => { const k = (S.bed || '-') + '|' + (S.hold == null ? 'null' : S.hold); if (k !== last) { last = k; window.__bl.push(k); } }, 25); }"""
    BD = "() => [TCApp._snd.bed, TCApp._snd.hold, window.__loops()]"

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

    def spin(pg, tier, win, tag):
        """ルーレットを 1回：回って いる 間・止めた あと・おわった あとの [bed, hold, くり返す 音の 数]・hold の うつりかわり・鳴らした 音・ふえた ポイント"""
        pg.evaluate("() => { window.__bl.length = 0; }"); pg.evaluate(SES); w0 = pg.evaluate("() => TengelWallet.total()")
        pg.evaluate("([t, w, id]) => { window.__opDone = false; TCApp._t.onPrize({ k: 'rt', tier: t, win: w, id }).then(() => { window.__opDone = true; }); }", [tier, win, tag])
        pg.wait_for_function("() => document.querySelector('#tcOv .tcfx.on')", timeout=20000); pg.wait_for_timeout(2500); b1 = pg.evaluate(BD)
        pg.mouse.click(300, 600)
        if win:
            pg.wait_for_function("() => (window.__seL || []).includes('doon')", timeout=30000); pg.wait_for_timeout(500)
        else:
            pg.wait_for_timeout(5600)
        b2 = pg.evaluate(BD)
        for _ in range(25):
            pg.wait_for_timeout(700)
            if pg.evaluate("() => window.__opDone"): break
            pg.mouse.click(200, 400)
        pg.wait_for_function("() => window.__opDone", timeout=30000); pg.wait_for_timeout(2600)
        b3 = pg.evaluate(BD); bl = pg.evaluate("() => window.__bl.slice()"); se = pg.evaluate(SES); w1 = pg.evaluate("() => TengelWallet.total()")
        holds = [k.split('|')[1] for k in bl]; holds = [v for i, v in enumerate(holds) if i == 0 or v != holds[i - 1]]
        beds = [k.split('|')[0] for k in bl if not k.startswith('-')]; beds = [v for i, v in enumerate(beds) if i == 0 or v != beds[i - 1]]
        return {'b1': b1, 'b2': b2, 'b3': b3, 'holds': holds, 'beds': beds, 'se': se, 'dw': w1 - w0}

    try:
        with sync_playwright() as p:
            b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
            ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
            ctx.add_init_script(FAKE)
            pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(600)
            pg.locator('#tcFab').click()
            pg.wait_for_function("() => window.TCApp && document.querySelector('#tcOv.on') && !document.querySelector('#tcOv .tcld')", timeout=90000)
            pg.wait_for_timeout(2500)
            pg.evaluate("() => { TCApp.state.stockAt = Date.now() + 7200000; }")
            pg.evaluate(WATCH); pg.evaluate(SE_WRAP); pg.wait_for_timeout(2400)
            fld = pg.evaluate("() => TCApp._t.fieldName()"); bd0 = pg.evaluate(BD); acs = pg.evaluate("() => TCApp._snd.ac ? TCApp._snd.ac.state : null")
            check(acs == 'running' and bd0 == [fld, None, 1], f'はじめは フィールドの 音（{fld}）だけ（{bd0}・音の しくみ {acs}）')
            m0 = spin(pg, 'maboroshi', 0, 'tc-rt-test-278m0')
            print('    幻の馬（安い 方）', {k: v for k, v in m0.items() if k != 'se'}, [x for x in m0['se'] if not x.startswith('rt_tick')][:12])
            check(m0['b1'] == [None, 'none', 0] and m0['b2'] == [None, 'none', 0] and m0['b3'] == [fld, None, 1] and m0['holds'] == ['none', 'null'] and 'roulette' not in m0['beds']
                  and 'rt_lever' in m0['se'] and 'rt_stop' in m0['se'] and m0['dw'] == 1600,
                  f'幻の馬の ルーレット（安い 方 1,600P）：回って いる 間も 止めた あとも BGM なし（くり返す 音 {m0["b1"][2]}つ・{m0["b2"][2]}つ）→ おわると フィールドの 音に もどる（{m0["holds"]}）・レバーと 止まる 音は 鳴る')
            m1 = spin(pg, 'maboroshi', 1, 'tc-rt-test-278m1')
            print('    幻の馬（高い 方）', {k: v for k, v in m1.items() if k != 'se'}, [x for x in m1['se'] if not x.startswith('rt_tick')][:12])
            im = lambda n: m1['se'].index(n) if n in m1['se'] else -1
            check(m1['b1'] == [None, 'none', 0] and m1['b2'] == [None, '', 0] and m1['b3'] == [fld, None, 1] and m1['holds'] == ['none', '', 'null'] and 'roulette' not in m1['beds']
                  and 0 <= im('rt_stop') < im('doon') and m1['dw'] == 3200,
                  f'幻の馬の ルーレット（高い 方 3,200P）：BGM なし → プチュン（音なしの まま）→ ドーン！！ → おわると フィールドの 音（{m1["holds"]}）')
            n0 = spin(pg, 'normal', 0, 'tc-rt-test-278n0')
            print('    ノーマル（安い 方）', {k: v for k, v in n0.items() if k != 'se'})
            check(n0['b1'] == ['roulette', 'roulette', 1] and n0['b3'] == [fld, None, 1] and n0['beds'] == ['roulette', fld] and n0['holds'] == ['roulette', 'null'] and n0['dw'] == 800,
                  f'ノーマルの ルーレットは 今まで どおり ルーレットの BGM（{n0["beds"]}・くり返す 音 {n0["b1"][2]}つ ＝ 重ねない）')
            k0 = spin(pg, 'kamisama', 0, 'tc-rt-test-278k0')
            check(k0['b1'] == [None, 'none', 0] and k0['b3'] == [fld, None, 1] and k0['holds'] == ['none', 'null'] and 'roulette' not in k0['beds'] and k0['dw'] == 3200,
                  f'神様馬の ルーレットは 今まで どおり BGM なし（{k0["holds"]}）')
            pg.evaluate("() => { clearInterval(window.__blT); }")
            check(not errs, f'ページの エラー なし（{errs[:2]}）')
            b.close()
    finally:
        srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)

print('■ ⑦ カードバトル（App Store版を localhost で アプリ版として 開く）：うらと おもて・光沢')
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.join(W, 'kisekae')); import cb_art, cb_sfx
from toys_for_test import open_toys
SRV2 = os.path.join(W, 'srv_v278cb'); PORT2 = 8907; APP2 = f'http://localhost:{PORT2}/APP/'
shutil.rmtree(SRV2, ignore_errors=True); os.makedirs(SRV2)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV2, 'APP')], check=True, stdout=subprocess.DEVNULL,
               env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, TARGET='app'))
pth2 = os.path.join(SRV2, 'APP', 'index.html'); h2 = rd(pth2)
open(pth2, 'w', encoding='utf8').write(h2.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
CBA = os.path.join(W, 'ios', 'cb_assets'); CBF = cb_art.files() + cb_sfx.files()
if all(os.path.isfile(os.path.join(CBA, f)) for f in CBF):
    for f in CBF: shutil.copy(os.path.join(CBA, f), os.path.join(SRV2, 'APP', f))
else:
    print('※ カードバトルの 絵（ios/cb_assets）が ない：絵の 名前と 光沢の 決まりだけ 見る（画面は 動く）')
srv2 = subprocess.Popen(['python3', '-m', 'http.server', str(PORT2), '--directory', SRV2], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE_CB = re.search(r'\nFAKE = """(.*?)"""', rd('test_cb.py'), re.S).group(1)
FAKEM = """(kind) => { const m = { kind, me: 0, stake: null, gm: null, opDz: { b: 'star', f: { k: 'kb', '1': '1r' } }, onUpdate: null, onState: null, onFin: null,
  start() { }, act() { return Promise.resolve({ ok: false, why: 'test' }); }, idle() { }, leave() { }, again() { }, join() { } };
  CBApp._t.start(m); const P = CBApp._t.pic;
  const r = [P(null, false, 'op'), P(null, true, 'op'), P('k', false, 'op'), P('k', true, 'op'), P('1', false, 'op'), P(null, false, 'my'), P('k', false, 'my'), document.querySelector('#cbOv .cbdeck img').getAttribute('src')];
  CBApp._t.menu(); return r; }"""
HANDSH = "() => [...document.querySelectorAll('#cbOv .cbhand .cbc')].map(c => { const e = c.querySelector(':scope > .cbsh'), s = e ? getComputedStyle(e, '::before') : null; return [c.dataset.ck, c.querySelector('img').getAttribute('src'), e ? e.className : '', s ? s.animationName : 'none', e ? getComputedStyle(e).pointerEvents : 'none']; })"      # 第4.279版：光は 絵の 後の 入れ物（i.cbsh）
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE_CB); pg = ctx.new_page(); er2 = []; pg.on('pageerror', lambda e: er2.append(str(e)))
        pg.goto(APP2); pg.wait_for_timeout(1500)
        g = pg.locator('#gate')
        for _ in range(40):
            if not g.count() or g.evaluate('e => e.hidden'): break
            try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
            except Exception: pass
            pg.wait_for_timeout(150)
        open_toys(pg, ('cb',)); pg.locator('#cbFab .fabi').click()
        pg.wait_for_function("() => !!window.CBApp && !!document.querySelector('#cbOv.on')", timeout=30000)
        pg.evaluate("() => { CBApp._t.speed(0.03); CBApp._guard = 0; CBApp._limit = 0; const T = CBApp._t; T.state.backs = ['sky', 'star']; T.state.back = 'sky'; T.state.faces = ['ka', 'kb', 'kr', 'msr', '1sr']; T.state.face = { k: 'ka' }; T.save(); }")
        got = {k: pg.evaluate(FAKEM, k) for k in ('net', 'host', 'guest', 'cpu')}
        mine = ['cb_bk_sky_s.webp', 'cb_bk_sky_c.webp', 'cb_fc_kb_s.webp', 'cb_fc_kb_c.webp', 'cb_fc_1r_s.webp', 'cb_bk_sky_s.webp', 'cb_fc_ka_s.webp', 'cb_bk_sky_d.webp']
        print('    ', got)
        check(got['net'] == mine and got['host'] == mine and got['guest'] == mine,
              '通信対戦・友達バトル（部屋を作った人・入った人）：相手の カードの うら＝自分が えらんだ うら『天馬の光』（相手の『星座の馬』では ない）・相手の おもて＝相手の デザイン（神様馬『天空の神殿』・1 の レア）・山札も 自分の うら')
        check(got['cpu'] == ['cb_bk_sky_s.webp', 'cb_bk_sky_c.webp', 'cb_fc_ka_s.webp', 'cb_fc_ka_c.webp', 'cb_s1.webp', 'cb_bk_sky_s.webp', 'cb_fc_ka_s.webp', 'cb_bk_sky_d.webp'],
              f'コンピュータとの 対戦は 今まで どおり 相手の カードも 自分の デザイン（{got["cpu"][:5]}）')
        # 光沢：手札（神様馬＝レア・幻の馬と 1＝超レア・5 と 7＝ノーマル）
        pg.evaluate("() => { const T = CBApp._t; T.state.face = { k: 'kr', m: 'msr', '1': '1sr' }; T.save(); CBApp._think = () => 1e9; CBApp._opt = { hands: [['k', 'm', '1', '5', '7'], ['2', '3', '4', '6', '6']], turns: 3, full: true }; CBApp._t.menu(); }")
        pg.locator('#cbOv .cbmenu [data-cb=cpu]').click()
        pg.wait_for_function("() => CBApp._t.idle && CBApp._t.screen === 'game'", timeout=30000); pg.wait_for_timeout(400)
        hs = {x[0]: x[1:] for x in pg.evaluate(HANDSH)}
        print('    ', hs)
        check(hs.get('k') == ['cb_fc_kr_s.webp', 'cbsh s-r', 'cbshb-r', 'none'] and hs.get('m') == ['cb_fc_msr_s.webp', 'cbsh s-sr', 'cbshb-sr', 'none'] and hs.get('1') == ['cb_fc_1sr_s.webp', 'cbsh s-sr', 'cbshb-sr', 'none']
              and hs.get('5', [0, 0, 0])[2] == 'none' and hs.get('7', [0, 0, 0])[2] == 'none',
              '手札：レアの カードに 光沢（第4.279版：虹の すじ cbshb-r）・超レアに 光沢（cbshb-sr）・ノーマルには なし・光は タップを じゃま しない')
        pg.locator('#cbOv .cbhand .cbc[data-ck="k"]').click(); pg.wait_for_timeout(400)
        bg = pg.evaluate("() => { const b = document.querySelector('#cbOv .cbmod .big'); if (!b) return null; const e = b.querySelector(':scope > .cbsh'); return [b.querySelector('img').getAttribute('src'), e ? e.className : '', e ? getComputedStyle(e, '::before').animationName : '', e ? getComputedStyle(e).position : '', getComputedStyle(b).position]; }")
        check(bg == ['cb_fc_kr_c.webp', 'cbsh s-r', 'cbshb-r', 'absolute', 'relative'], f'カードを 大きく 見る 窓でも 光沢（{bg}）')
        pg.evaluate("() => { document.querySelectorAll('#cbOv .cbmod [data-cb=modx]').forEach(x => x.click()); }"); pg.wait_for_timeout(200)
        pg.emulate_media(reduced_motion='reduce'); pg.wait_for_timeout(200)
        hr = {x[0]: x[1:] for x in pg.evaluate(HANDSH)}
        pg.emulate_media(reduced_motion='no-preference'); pg.wait_for_timeout(200)
        check(hr.get('k', [0, 0, 0])[1:3] == ['cbsh s-r', 'none'] and hr.get('m', [0, 0, 0])[1:3] == ['cbsh s-sr', 'none'], f'「視差効果を減らす」の ときは 光は 流れない（光沢 だけ のこる）（{hr.get("k")}）')
        pg.evaluate("() => CBApp._t.menu()"); pg.wait_for_timeout(200); pg.evaluate("() => CBApp._t.dz('f')"); pg.wait_for_timeout(500)
        dz = pg.evaluate("() => Object.fromEntries([...document.querySelectorAll('#cbOv .dzt[data-id]')].filter(t => ['kr', 'ksr', 'ka', 'msr'].includes(t.dataset.id)).map(t => { const e = t.querySelector(':scope > .cbsh'); return [t.dataset.id, [t.classList.contains('lk'), e ? getComputedStyle(e).display : '']]; }))")
        check(dz == {'ka': [False, ''], 'kr': [False, 'block'], 'ksr': [True, 'none'], 'msr': [False, 'block']}, f'デザインカスタム：持って いる レア・超レアの 絵に 光沢（第4.279版：一覧は 止まった 光沢）・持って いない もの（🔒）と ノーマルは なし（{dz}）')
        check(not er2, f'ページの エラー なし（{er2[:2]}）')
        b.close()
finally:
    srv2.terminate(); shutil.rmtree(SRV2, ignore_errors=True)
print('FAILS', len(fails), fails)
sys.exit(1 if fails else 0)
