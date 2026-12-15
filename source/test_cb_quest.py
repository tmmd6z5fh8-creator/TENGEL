# 馬カードバトルの「決戦調査」（第4.196版・まさちゃん 2026/11/18 15:09）の 画面の テスト：App Store版（TARGET=app）を localhost で アプリ版として 開く
#   ・メニューの「⚔️ 決戦調査」→ マップ（エリア 1 だけ 開いて いる・ほかは 鍵）→ エリアを タップ → その 場に ふきだし（まさちゃん 16:47：開いて いる →「決戦調査に 行く」／「もどる」・鍵／討伐済み → わけ と「もどる」・マップは 見えた まま）
#   ・フィールド：セリフ（字が 1つずつ・タップで ぜんぶ → 次へ）→ テロップ「レベル○の 敵 出現！」→ 敵（蹄の 線が フィールドの 決めた 高さ）→ 名前 →「タップで バトル開始！」
#   ・バトル：上は 敵HP ゲージ（盾の 中に 顔・名前・HP のこま：赤い 帯は 枠の 中に ぴったり〈角も 枠と 同じ 形〉）・「ターン」は 出ない・相手の 名前は 敵の 短い 名前・BGM は 決戦調査の 曲
#   ・第4.210版：フィールドの 音（まさちゃんの 音：エリアの BGM・タップ〈行〉ごとの 効果音・前の 行と 同じ 音は つづく・Lv3 の ③は 0.8秒 あと・Lv12 の ③は 4タップ目では 止まらない）・ほかの 音は 鳴らない・
#     マップへ・アプリが うしろへ・効果音 オフ で 止まる・敵の 出方は transform と opacity だけ（カクカク しない）
#   ・勝ち → HP が へる（あいだの 窓「第2戦へ」）→ 討伐（勝利の 演出 3段階・バトルコイン GET）→ マップ（次の エリアが 開く・討伐の はんこ）
#   ・同点 → 同じ 戦を やり直し（HP は そのまま）／負け → 調査 失敗（もう 一度 → HP は 満タン）／とちゅうで やめる → マップ（ミッションの 連勝 0・いつもの 負けには 数えない）
#   ・確定カード（レベル 5〜12：決まった 戦で 敵の 手札に かならず）・ミッション（コンピュータに 連続勝利）は 数える・いつもの 勝ち負け・連勝・お世話トークン・いつもの コインは かわらない
#   ・毎月 1日に リセット・戦の とちゅうで 月が かわった・窓を 開いた まま 月が 進んだ（第4.206版：バトル開始・第○戦へ・もう 一度 挑戦 の 前に 止める・切符は 使わない）・戦の とちゅうで アプリを 閉じた（つぎに 開いた とき 調査 失敗）・テスト版の 道具（1ターンで 勝てる 手札 など）
#   python3 test_cb_quest.py   （SHOT=<フォルダ> で 画面を 写す。ios/cb_assets/ が ない とき（CI）は 絵の 確かめを とばす）
import json, os, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
from toys_for_test import open_toys      # 第4.212版：おもちゃ（TENGERカードバトル・お世話チャレンジ）を 0P で 解放した ことに する（テスト用）
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, os.path.join(W, 'kisekae'))
SRV = os.path.join(W, 'srv_cbq'); PORT = 8815; APP = f'http://localhost:{PORT}/APP/'
SHOT = os.environ.get('SHOT')
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, TARGET='app'))
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'TST')], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, TARGET='app', TENGEL_TEST='1'))      # テスト版（道具 あり）
for d in ('APP', 'TST'):
    pth = os.path.join(SRV, d, 'index.html'); html = open(pth, encoding='utf8').read()
    open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
import cb_art, cb_sfx, cb_quest_art
CBA = os.path.join(W, 'ios', 'cb_assets'); CBF = cb_art.files() + cb_sfx.files()
HAVE = all(os.path.isfile(os.path.join(CBA, f)) for f in CBF)
if HAVE:
    for d in ('APP', 'TST'):
        for f in CBF: shutil.copy(os.path.join(CBA, f), os.path.join(SRV, d, f))
else:
    print('※ 馬カードバトルの絵と音（ios/cb_assets）がないので、絵の確かめはとばす（画面は動く）')
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


FAKE = open(os.path.join(W, 'test_cb.py'), encoding='utf8').read().split('FAKE = """')[1].split('"""')[0]      # アプリの 窓口の にせもの（test_cb.py と 同じ）
OPP = """a => { const m = CBApp._t.match, S = m._.state(), h = S.p[1].hand, b = Object.assign({}, a); if (b.k != null) { b.u = h.find(x => x.k === String(b.k)).u; delete b.k; } return m._.apply(1, b); }"""
# 1ターンの 戦の 手札（あなた／敵）：勝つ・負ける・同点（相手の カードは OPP で 決める）
WIN = [['k', '1', '2', '3', '4', '5', '6'], ['7', '7', '6', '2', '3', '1', 'm']]
LOSE = [['7', '6', '5', '4', '3', '2', '1'], ['k', 'm', '1', '1', '2', '3', '6']]
DRAW = [['k', '1', '2', '3', '4', '5', '6'], ['m', '7', '7', '6', '2', '3', '1']]
# 第4.200版：まさちゃんの セリフの 表（11/18 22:54「セリフ変更と、タップ数、何タップ目に敵表示するか書いてるからこれ通り入れて！」）＝ [[セリフ（1タップで 1行）], 何行目で 敵が 出るか]（レベル 1〜12）
SAY = [[["「ふぅ、ここでひと休み……」　チリン♪", "チリンチリンッ！　ダダダッ！　「わっ、子馬がこっちに！」"], 2], [["バタバタバタッ！　「すごい風だ。……坂の上に馬？」", "ビュンッ！　「早い！こいつも敵か！」"], 2], [["ザク、ザク……。　「茨で行き止まりか。」", "ガサ……ガサッ。　「ん？　茨が動いたぞ。」", "ブルルッ！　「森番だ！　その茨、鎧だったのか！」"], 3], [["ジャラララ……。　「よし、門が開くぞ！」", "ギギギ……ガシャン！　門の奥から、カツン……カツン……ダンッ！", "関守のひと踏みで、門の鎖が揺れる。　「明らかに今までより強そうだ！」"], 3], [["ヒュゥゥ……。霧の奥で、ぴちゃん。……ぴちゃん。　「水面に、馬が映ってる。」", "そっと振り向く。　「……誰もいない。」", "背後で、ちゃぷ……。すぐ後ろで、ポチャン、、、すぐ後ろに何かいる…ブルルッ！　「……湖霊だ！」"], 3], [["ヒュオォ……。振り返ると、足跡が砂に消えていく。　「砂の王国……？　さっきもこの門を通ったぞ。」", "王墓の奥で、コン……コン……。大砂時計のガラスが内側から鳴る。　「なんだ、あれ……。砂が上に落ちてる？」", "――ドゴォンッ！　真横で砂が噴き上がり、黄金の馬が飛び出す！　「うわっ！　刻砂の時守だ！」"], 3], [["ハァ……ハァ……。震える足で、吊り橋を踏む。ギシッ。　「やっと六戦……。少し、息を――」", "ズドォン！ズドォンン！！ズドォン！そこらじゅうに落雷が落ちている…ズドドドォンッ！！　「うわっ！」", "キィィン……。爆煙が晴れる。パチッ。青い火花が、たてがみを走る。　「……雷鳴峡の迅雷だ！」"], 3], [["ヒュウゥ……。　「寒っ。息が真っ白だ。」", "門の裏で何かが。ズン、ズン…。ズシィンッ！「自分の足元まで揺れてるぞ……。」", "守将が頭をかがめて門をくぐる。蹄から足元へ、ピキピキピキッ！　「靴の先が凍っている！とてつもない大きさだ！」"], 3], [["カーン……カーン……。　「炉の奥で、誰かが鉄を打ってる。」", "カン、カン、カカカンッ！　音が止まった…？火の向こうで、蹄が鉄をこする。ギリッ……。　「……来る。」", "ガァンッ！　鉄床を蹴り、火花の幕を突き破って突進してくる！　「紅蓮の鉄槌だ！　来るぞ！」"], 3], [["ふわり。　「白い羽……どこから？」", "夜空の星が、すうっと動く。　「あの星座、翼だ……！」", "ファサ……バサッ、バサァッ！　風が頬を打つ。青い石床に、蹄がカツン。　「天馬が目の前に、こんなにデカいのか！」"], 3], [["ギィ……クルクルクルッ。　「天球儀が、勝手に……！」", "キリ……キリキリキリッ！　カチッ、カチッ、カチン！　金の輪が一直線に重なる。　「あれは…王冠？」", "コツ……コツ……。紫水晶が低くうなる。ヴゥゥン……。ダンッ！　王冠の馬が光の中へ踏み出す。　「こいつが、黒曜の覇王か！」"], 3], [["ギィィ……。　「ここが、最後の玉座か。」", "ザワ……ザワザワッ。薔薇が一斉に揺れる。玉座の陰から、羽のこすれる音。ファサ……。　「……そこにいるのか。」", "一瞬、静まり返る。――バサァァッ！！　黒い翼が花びらを払い、女王の蹄が最後の一段を降りる。　薔薇女王「十一勝、お見事。あと一勝、取れるかしら？」", "シャッ！　カードを構える。　「お前が最後だ！行くぞ！」"], 3]]

# 第4.210版：まさちゃんが デモで 決めた フィールドの 音（タップ〈行〉ごとの 効果音 a・b・c＝0・1・2〈None＝なし〉・遅らせる 秒・タップで 止まらない 音・BGM の くり返し：len＝前後 0.5秒の 形／(ls, le)＝頭から 鳴らして ls〜le〈le None＝おわりまで〉：サンプル）
QSPEC = {1: ([None, 0], {}, [], (132300, 438795)), 2: ([0, 1], {}, [], (26901, 531405)), 3: ([0, 1, 2], {2: 0.8}, [], 352297), 4: ([2, 0, 1], {}, [], (372646, 712216)),
         5: ([None, 0, 1], {}, [], 353682), 6: ([0, 0, 1], {}, [], 352800), 7: ([None, 0, 0], {}, [], 353259), 8: ([None, 0, 1], {}, [], 351477),
         9: ([None, 0, 1], {}, [], (0, None)), 10: ([None, 0, 1], {}, [], (371971, 587387)), 11: ([0, 0, 1], {}, [], 1904321), 12: ([0, 1, 2, None], {}, [2], 1839784)}
QSF = lambda lv, k: f'cb_q_se{lv:02d}{"abc"[k]}.mp3'
# 音の 出し方を 見る（AudioBufferSourceNode の start：その とき フィールドの 何行目か〈qi〉・くり返しか）
HOOK = """(function () { if (!window.AudioBufferSourceNode) return; window.__src = [];
  var P = AudioBufferSourceNode.prototype, st = P.start;
  P.start = function (when, off) { var Q = window.CBApp && CBApp._t && CBApp._t.quest.scene; window.__src.push({ qi: Q ? Q.i : null, d: this.buffer ? this.buffer.duration : 0, when: when || 0, now: this.context.currentTime, loop: !!this.loop }); return st.apply(this, arguments); };
})();"""
HID = "(h) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }"
# フィールドの 画面の 動き（CSS の アニメーション・トランジション）が 動かす もの
ANIM = """() => { const f = document.querySelector('#cbOv .cbqf'), out = [];
  for (const a of document.getAnimations()) { const t = a.effect && a.effect.target; if (!t || !f.contains(t)) continue;
    const ps = new Set(); a.effect.getKeyframes().forEach(k => Object.keys(k).forEach(x => { if (['offset', 'computedOffset', 'easing', 'composite'].indexOf(x) < 0) ps.add(x); }));
    out.push({ el: (t.className && t.className.baseVal == null ? t.className : t.tagName).toString(), name: a.animationName || a.transitionProperty || '', ps: [...ps] }); }
  return out; }"""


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


def shot(pg, name):
    if SHOT: os.makedirs(SHOT, exist_ok=True); pg.screenshot(path=os.path.join(SHOT, name + '.png'))


def idle(pg, t=30000):
    pg.wait_for_function("() => window.CBApp && CBApp._t.idle", timeout=t); pg.wait_for_timeout(60)


def open_cb(pg, speed=0.03):
    open_toys(pg, ('cb',))      # 第4.212版：TENGERカードバトルは おもちゃ（3,000P で 解放）→ ここでは 解放ずみに する
    pg.locator('#cbFab .fabi').click()
    pg.wait_for_function("() => !!window.CBApp && !!document.querySelector('#cbOv.on')", timeout=30000)
    pg.evaluate(f"() => {{ CBApp._t.speed({speed}); CBApp._guard = 0; CBApp._think = () => 1e9; CBApp._now = () => new Date(window.__now || '2026-11-18T12:00:00'); }}"); pg.wait_for_timeout(150)
    pg.evaluate("""() => { if (window.__said) return; window.__said = [];
      const W = (sel, tag) => { const e = document.querySelector('#cbOv ' + sel); let last = ''; new MutationObserver(() => { const s = e.classList.contains('on') ? e.textContent : ''; if (s && s !== last) window.__said.push(tag + ':' + s); last = s; }).observe(e, { attributes: true, childList: true, subtree: true, characterData: true }); };
      W('.cbban', 'ban'); W('.cbtoast', 'toast'); }""")


def said(pg):
    return pg.evaluate("() => { const a = window.__said.slice(); window.__said.length = 0; return a; }")


def st(pg):
    return pg.evaluate("() => JSON.parse(JSON.stringify(CBApp._t.state))")


def q(pg):
    return pg.evaluate("() => { const x = CBApp._t.quest; return { run: x.run, st: x.st, scene: x.scene, open: x.open, track: x.track }; }")


def scr(pg):
    return pg.evaluate("() => CBApp._t.screen")


def mod_text(pg):
    return pg.evaluate("() => { const m = document.querySelector('#cbOv .cbmod'); return m.classList.contains('on') ? m.innerText : ''; }")


def hp(pg):
    return pg.evaluate("""() => { const g = document.querySelector('#cbOv .qhp'), f = g.querySelector('.fill'), b = g.querySelector('.qbar');
      return { w: Math.round(parseFloat(f.style.width) * 10) / 10, style: f.style.width, n: g.querySelectorAll('.sg i').length, ko: g.classList.contains('ko'), lv: g.dataset.lv, img: g.querySelector('.l').getAttribute('src'), nm: g.querySelector('.nm').textContent }; }""")


def pop(pg):
    """マップのふきだし：文・場所（マップの中か）・しっぽがさす丸・上か下か"""
    return pg.evaluate("""() => { const e = document.querySelector('#cbOv .qmap .qpo'); if (!e) return null;
      const m = document.querySelector('#cbOv .qmap').getBoundingClientRect(), r = e.getBoundingClientRect(), t = e.querySelector('.qpot').getBoundingClientRect();
      const lv = +(document.querySelector('#cbOv .qnd.sel') || { dataset: {} }).dataset.lv || 0, rg = lv && document.querySelector(`#cbOv .qnd[data-lv="${lv}"] .ring`).getBoundingClientRect();
      return { t: e.innerText, lv: lv, n: document.querySelectorAll('#cbOv .qpo').length, go: !!e.querySelector('[data-cb=qgo]'), back: (e.querySelector('[data-cb=qpx]') || {}).textContent || '',
        inside: r.left >= m.left + 7 && r.right <= m.right - 7 && r.top >= m.top + 7 && r.bottom <= m.bottom - 7, dn: e.classList.contains('dn'),
        tx: t.left + t.width / 2, rx: rg ? rg.left + rg.width / 2 : -1, gap: rg ? (e.classList.contains('dn') ? r.top - rg.bottom : rg.top - r.bottom) : -1, mod: document.querySelector('#cbOv .cbmod').classList.contains('on') }; }""")


TKFULL = "() => { const T = CBApp._t; T.state.qt = { n: 15, at: Date.now() }; T.save(); }"      # 第4.203版：調査隊切符を 満タンに（たくさん 戦う テストで 切符が なくならない ように：切符 そのものは「■ 調査隊切符」で 見る）


def go_field(pg, lv, fill=True):
    """マップのエリア lvをタップ →「決戦調査に行く」→ セリフをぜんぶ進めて敵が出るまで（fill：調査隊切符を満タンにしてから）"""
    if fill: pg.evaluate(TKFULL)
    pg.locator(f'#cbOv .qnd[data-lv="{lv}"]').click(); pg.wait_for_timeout(120)
    pg.locator('#cbOv .qpo [data-cb=qgo]').click()
    pg.wait_for_function("() => CBApp._t.quest.scene && CBApp._t.quest.scene.i >= 0", timeout=10000)
    n = len(pg.evaluate(f"() => CBApp._t.quest.data[{lv - 1}].say"))
    for i in range(n):
        pg.wait_for_function(f"() => CBApp._t.quest.scene.i === {i} && !CBApp._t.quest.scene.typing", timeout=10000)
        pg.locator('#cbOv .qfw').click(); pg.wait_for_timeout(40)
    pg.wait_for_function("() => document.querySelector('#cbOv .qtap.on')", timeout=10000)


def use(pg, hands, fill=True):
    """次に配る戦の手札（1ターン）：配る前に決める（フィールドの敵をタップ・「第○戦へ」・「もう一度挑戦」の前）。fill：調査隊切符も満タンに"""
    pg.evaluate(f"() => {{ window.__qh = {json.dumps({'turns': 1, 'hands': hands})}; CBApp._qopt = () => window.__qh; }}")
    if fill: pg.evaluate(TKFULL)


def battle(pg, hands, opp):
    """配られた1ターンの戦（useで決めた手札）：あなたは手札の1まい目をセット・敵はopp → 結果の窓が出るまで"""
    pg.wait_for_function("() => CBApp._t.screen === 'game' && CBApp._t.view && CBApp._t.view.can.set", timeout=20000); idle(pg)
    k = hands[0][0]
    pg.locator(f'#cbOv .cbhand .cbc[data-ck="{k}"]').first.click(); pg.wait_for_timeout(60)
    pg.locator('#cbOv .cbmod [data-cb=set]').click(); pg.wait_for_timeout(80)
    pg.evaluate(OPP, {'t': 'set', 'k': opp})
    pg.wait_for_function("() => CBApp._t.ended && document.querySelector('#cbOv .cbmod.on.qend, #cbOv .cbmod.on.qvic')", timeout=30000)
    pg.wait_for_timeout(150)


def next_fight(pg):
    pg.locator('#cbOv .cbmod [data-cb=qnext]').click()
    pg.wait_for_function("() => CBApp._t.view && CBApp._t.view.phase !== 'end'", timeout=20000)


def tkg(pg):
    """第4.203版：調査隊切符のゲージ（マップの上）：枚数の字・うめたこま（右を何% かくすか）・次の1枚まで・場所（ゲージ・マップ・上の文・枚数の字）"""
    return pg.evaluate("""() => { const g = document.querySelector('#cbOv .qtg'), m = document.querySelector('#cbOv .qmap'), s = document.querySelector('#cbOv .qmst'), f = g.querySelector('.f');
      const r = g.getBoundingClientRect(), mr = m.getBoundingClientRect(), nr = g.querySelector('.n').getBoundingClientRect(), cp = /inset\\(\\S+ ([\\d.]+)%/.exec(f.style.clipPath);
      return { n: g.querySelector('.n').textContent, hide: cp ? parseFloat(cp[1]) : f.style.clipPath, rc: g.querySelector('.rc').textContent, aria: g.getAttribute('aria-label') || '',
        g: [r.left, r.top, r.width, r.height], m: [mr.left, mr.top, mr.width, mr.height], mst: s.getBoundingClientRect().bottom, num: [nr.right, nr.top + nr.height / 2, nr.height],
        iw: innerWidth, ih: innerHeight, img: [...g.querySelectorAll('img')].map(i => i.complete && i.naturalWidth > 0), vis: getComputedStyle(g).display !== 'none' && r.width > 0 }; }""")


try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2 if SHOT else 1, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE); ctx.add_init_script(HOOK)
        pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(5200)
        open_cb(pg); pg.evaluate("() => { CBApp._t.load(); CBApp._t.menu(); }"); pg.wait_for_timeout(200)
        pg.evaluate("() => { CBApp._t.state.cps = 2; CBApp._t.save(); }")      # 第4.230版：コンピュータに 2連勝（ポイント用）から：決戦調査では かわらない
        s0 = st(pg)
        print('■ メニュー → マップ')
        qb = pg.locator('#cbOv .cbmenu [data-cb=quest]')
        check(qb.is_visible() and '決戦調査' in qb.inner_text() and '今月 0／12討伐・次はレベル1' in qb.inner_text(), f'メニューに「⚔️ 決戦調査」（今月の討伐・次のレベル）：{qb.inner_text()!r}')
        mb = pg.evaluate("() => { const r = document.querySelector('#cbOv .cbmenu .btns').getBoundingClientRect(); return [r.top, r.bottom, innerHeight]; }")
        check(mb[1] <= mb[2], f'メニューのボタンが画面に入る（下 {mb[1]:.0f} ≦ {mb[2]}）')
        shot(pg, 'q00_menu')
        qb.click(); pg.wait_for_timeout(300)
        nd = pg.evaluate("() => [...document.querySelectorAll('#cbOv .qnd')].map(e => e.className.replace('qnd', '').trim())")
        check(len(nd) == 12 and nd[0] == 'op' and all(c == 'lk' for c in nd[1:]), f'マップ：12エリア・1だけ開いている・ほかは鍵 {nd}')
        mp = pg.evaluate("() => { const r = document.querySelector('#cbOv .qmap').getBoundingClientRect(); return [r.left, r.top, r.width, r.height, innerWidth, innerHeight]; }")
        check(abs(mp[3] / mp[2] - 1.5) < 0.01 and mp[0] >= 0 and mp[0] + mp[2] <= mp[4] and mp[1] >= 0 and mp[1] + mp[3] <= mp[5], f'マップはたて横 2:3のまま画面に入る {[round(x) for x in mp]}')
        # 丸の 場所：マップの 中の 丸（番号）に 重なる（ボタンの 左上 ＋40 ＝ 丸の まん中）
        c1 = pg.evaluate("() => { const m = document.querySelector('#cbOv .qmap').getBoundingClientRect(), r = document.querySelector('#cbOv .qnd[data-lv=\"1\"] .ring').getBoundingClientRect(); return [(r.left + r.width / 2 - m.left) / m.width * 1024, (r.top + r.height / 2 - m.top) / m.height * 1536]; }")
        check(abs(c1[0] - 135) < 3 and abs(c1[1] - 1376) < 3, f'エリア1の光る輪はマップの丸の上（{c1[0]:.0f}, {c1[1]:.0f}）')
        check('11月の討伐 0／12' in pg.locator('#cbOv .qmst').inner_text() and q(pg)['track'] == 'main', 'マップの上に「11月の討伐 0／12」・BGMはいつもの曲')
        shot(pg, 'q01_map')
        said(pg); pg.locator('#cbOv .qnd[data-lv="3"]').click(); pg.wait_for_timeout(250)
        o = pop(pg)
        check(o and o['lv'] == 3 and 'レベル2「風見峠」を' in o['t'] and '討伐すると行けるよ' in o['t'] and not o['go'] and o['back'] == 'もどる' and not o['mod'] and scr(pg) == 'qmap',
              f'鍵のエリア：その場にふきだし「🔒 レベル2「風見峠」を討伐すると行けるよ」＋「もどる」（窓は出ない・マップのまま）{o and o["t"]!r}')
        pg.locator('#cbOv .qnd[data-lv="1"]').click(); pg.wait_for_timeout(250)
        o = pop(pg)
        check(o and o['n'] == 1 and o['lv'] == 1 and all(x in o['t'] for x in ('レベル1', '若草の原', '1連勝', '10枚', '決戦調査に行く', 'もどる')) and o['go'] and not o['mod'],
              f'エリア1をタップ：ふきだしがエリア1にうつる（名前・1連勝で討伐・10枚・「決戦調査に行く」「もどる」）{o and o["t"]!r}')
        check(o and o['inside'] and abs(o['tx'] - o['rx']) < 2.5 and 4 <= o['gap'] <= 26 and not o['dn'], f'ふきだしはマップの中・エリア1の丸の上・しっぽが丸をさす（しっぽ {o and round(o["tx"], 1)}／丸 {o and round(o["rx"], 1)}・すきま {o and round(o["gap"], 1)}）')
        check(pg.evaluate("() => getComputedStyle(document.querySelector('#cbOv .qnd[data-lv=\"1\"] .go')).visibility") == 'hidden', 'ふきだしを出している間は丸の上の「挑戦！」をかくす（しっぽとかさならない）')
        check(pg.evaluate("() => !document.querySelector('#cbOv .qart') && !document.querySelector('#cbOv .cbmod.cbqa.on')"), '前の窓（フィールドの大きい絵）はもう出ない')
        shot(pg, 'q02_area')
        pg.locator('#cbOv .qpo [data-cb=qpx]').click(); pg.wait_for_timeout(120)
        check(scr(pg) == 'qmap' and pop(pg) is None and pg.evaluate("() => !document.querySelector('#cbOv .qnd.sel')"), '「もどる」→ ふきだしが消える・マップのまま')
        pg.locator('#cbOv .qnd[data-lv="1"]').click(); pg.wait_for_timeout(150)
        pg.locator('#cbOv .qnd[data-lv="1"]').click(); pg.wait_for_timeout(150)
        check(pop(pg) is None, '同じエリアをもう一度タップ → ふきだしが消える')
        pg.locator('#cbOv .qnd[data-lv="1"]').click(); pg.wait_for_timeout(150)
        pg.locator('#cbOv .qmst').click(); pg.wait_for_timeout(120)
        check(pop(pg) is None and scr(pg) == 'qmap', 'ふきだしの外（マップの上の文）をタップ → ふきだしが消える')
        pg.locator('#cbOv .qnd[data-lv="12"]').click(); pg.wait_for_timeout(250)
        o = pop(pg)
        check(o and o['lv'] == 12 and o['dn'] and o['inside'] and abs(o['tx'] - o['rx']) < 2.5 and 4 <= o['gap'] <= 26, f'いちばん上のエリア 12：ふきだしは丸の下（上に入らない）・しっぽが上の丸をさす')
        pg.set_viewport_size({'width': 360, 'height': 640}); pg.wait_for_timeout(300)
        o = pop(pg)
        check(o and o['inside'] and abs(o['tx'] - o['rx']) < 2.5, f'画面の大きさがかわってもふきだしはマップの中・しっぽが丸をさす（360×640）')
        pg.set_viewport_size({'width': 390, 'height': 844}); pg.wait_for_timeout(300)
        pg.locator('#cbOv .qpo [data-cb=qpx]').click(); pg.wait_for_timeout(100)

        print('■ フィールド（第4.200版：まさちゃんのセリフの表 → その行で敵出現）')
        pg.locator('#cbOv .qnd[data-lv="1"]').click(); pg.wait_for_timeout(120)
        pg.evaluate("() => CBApp._t.speed(3)")      # 字が 1つずつ 出る ところを 見る（第4.209版：ゆっくり＝1字 102ミリ秒。第4.210版：1行目が 出る 前に かえる＝前は 出てから かえて いて、短い 1行目が 先に 出おわる ことが あった）
        pg.locator('#cbOv .qpo [data-cb=qgo]').click()
        pg.wait_for_function("() => CBApp._t.quest.scene && CBApp._t.quest.scene.i === 0", timeout=15000)
        check(scr(pg) == 'qf' and q(pg)['track'] == 'field', 'フィールドの画面・BGMはそのエリアの曲（第4.210版：前の版は止めていた）')
        data = pg.evaluate("() => CBApp._t.quest.data.map(x => [x.say, x.en])")
        check(data == SAY, f'セリフ 12エリアぶん：まさちゃんの表（11/18 22:54）のまま・何行目で敵が出るか（{[len(x[0]) for x in data]} 行・敵 {[x[1] for x in data]} 行目）')
        say = data[0][0]
        check(not pg.locator('#cbOv .qsay .who').count(), 'セリフの窓に「あなた」の札は出さない（セリフに話す人が入っている）')
        pg.wait_for_timeout(300)
        tw = pg.evaluate("() => { const p = document.querySelector('#cbOv .qsay p'), S = CBApp._t.quest.scene; return [S.shown, S.typing, p.textContent, p.childNodes.length, getComputedStyle(p).clipPath, S.cut]; }")
        check(0 < tw[0] < len(say[0]) and tw[1] and tw[2] == say[0] and tw[3] == 1 and tw[4].startswith('polygon') and tw[5],
              f'セリフは字が1つずつ出る（{tw[0]}字 ／ {len(say[0])}字。第4.214版：行ぜんぶをはじめに置いて、見える所を広げる）')
        pg.locator('#cbOv .qfw').click(); pg.wait_for_timeout(60)
        tw2 = pg.evaluate("() => { const p = document.querySelector('#cbOv .qsay p'), S = CBApp._t.quest.scene; return [S.shown, S.typing, getComputedStyle(p).clipPath]; }")
        check(pg.locator('#cbOv .qsay p').inner_text() == say[0] and q(pg)['scene']['i'] == 0 and tw2 == [len(say[0]), False, 'none'], 'とちゅうでタップ → その行がすぐぜんぶ出る（次へはまだ）')
        fs = pg.evaluate("() => parseFloat(getComputedStyle(document.querySelector('#cbOv .qsay p')).fontSize)")
        check(fs >= 17, f'セリフの字は読みやすい大きさ（{fs}px）')
        en0 = pg.evaluate("() => [getComputedStyle(document.querySelector('#cbOv .qfld .qe')).opacity, !!document.querySelector('#cbOv .qtel.on'), CBApp._t.quest.scene.rv]")
        check(float(en0[0]) < 0.01 and not en0[1] and en0[2] == 0, f'1行目「{say[0]}」：敵はまだ見えない（透明度 {en0[0]}：第4.210版先に絵を用意するため 0.001）・テロップもまだ')
        shot(pg, 'q03_say')
        pg.evaluate("() => CBApp._t.speed(0.03)")
        pg.locator('#cbOv .qfw').click()
        pg.wait_for_function("() => CBApp._t.quest.scene.i === 1 && !CBApp._t.quest.scene.typing && CBApp._t.quest.scene.rv === 2", timeout=10000); pg.wait_for_timeout(900)
        tel = pg.locator('#cbOv .qtel').inner_text()
        r1 = pg.evaluate("() => [+getComputedStyle(document.querySelector('#cbOv .qfld .qe')).opacity, document.querySelector('#cbOv .qsay').classList.contains('on'), document.querySelector('#cbOv .qsay p').textContent, document.querySelector('#cbOv .qnm').classList.contains('on'), document.querySelector('#cbOv .qtap').classList.contains('on'), CBApp._t.quest.scene.step]")
        check('レベル1の敵出現！' in tel and '1連勝してバトルコインを10枚手に入れよう！' in tel and r1[0] > 0.99 and r1[1] and r1[2] == say[1],
              f'タップ → 2行目「{say[1]}」といっしょに上のテロップ・敵が出る（セリフの窓はそのまま）')
        check(not r1[3] and not r1[4] and r1[5] == 'say', '敵が出てもまだセリフのとちゅう（名前・「タップでバトル開始！」はまだ）')
        shot(pg, 'q04_reveal')
        pg.locator('#cbOv .qfw').click()
        pg.wait_for_function("() => document.querySelector('#cbOv .qtap.on')", timeout=10000); pg.wait_for_timeout(1200)
        check(pg.locator('#cbOv .qnm').inner_text() == '若草の鈴駒' and not pg.locator('#cbOv .qsay').evaluate("e => e.classList.contains('on')") and q(pg)['scene']['step'] == 'en',
              'さいごの行のあとタップ → セリフの窓が消える → 敵の名前「若草の鈴駒」→「タップでバトル開始！」')
        # 敵の 足もと：蹄の 線（絵の 上から 1/1.42）が フィールドの 0.80 の 高さ・横は まん中・画面に 入る
        g = pg.evaluate("""() => { const f = document.querySelector('#cbOv .qfld').getBoundingClientRect(), e = document.querySelector('#cbOv .qfld .qe').getBoundingClientRect();
          return { foot: (e.top + e.height / 1.42 - f.top) / f.height, cx: (e.left + e.width / 2 - f.left) / f.width, w: e.width / f.width, l: e.left, r: e.right, t: e.top, vw: innerWidth, op: +getComputedStyle(document.querySelector('#cbOv .qfld .qe')).opacity }; }""")
        check(abs(g['foot'] - 0.80) < 0.006 and abs(g['cx'] - 0.5) < 0.005 and abs(g['w'] - 0.74) < 0.005 and g['op'] > 0.99, f'敵の蹄の線はフィールドの決めた高さ（{g["foot"]:.3f}）・まん中（{g["cx"]:.3f}）・幅 {g["w"]:.3f}')
        check(g['l'] >= 0 and g['r'] <= g['vw'] and g['t'] > 150, f'敵は画面の中（左 {g["l"]:.0f}・右 {g["r"]:.0f}・上 {g["t"]:.0f}：テロップにかからない）')
        shot(pg, 'q04_enemy')

        print('■ バトル（敵HPゲージ）')
        said(pg)
        pg.evaluate(f"() => {{ window.__qh = {json.dumps({'turns': 1, 'hands': WIN})}; CBApp._qopt = () => window.__qh; }}")
        pg.locator('#cbOv .qfw').click()
        pg.wait_for_function("() => CBApp._t.screen === 'game' && CBApp._t.view && CBApp._t.view.can.set", timeout=20000); idle(pg)
        top = pg.evaluate("""() => { const g = document.querySelector('#cbOv .cbgame'), t = g.querySelector('.cbturn'), h = g.querySelector('.qhp');
          return { qm: g.classList.contains('qm'), turn: getComputedStyle(t).display, hp: h.getBoundingClientRect().height, hw: h.getBoundingClientRect().width, who: g.querySelector('.cbopp .cbwho b').textContent, qt: g.querySelector('.cbopp .qt').textContent }; }""")
        h = hp(pg)
        check(top['qm'] and top['turn'] == 'none' and top['hp'] >= 60, f'上の「ターン」の代わりに敵HPゲージ（高さ {top["hp"]:.0f}px・幅 {top["hw"]:.0f}px）')
        check(h['img'] == 'cb_q_hl01.webp' and h['nm'] == '若草の鈴駒' and h['w'] > 99 and h['n'] == 0 and not h['ko'], f'ゲージ：盾の顔（{h["img"]}）・名前・HP満タン（1連勝 ＝ 区切りなし）{h}')
        check(top['who'] == '鈴駒' and top['qt'] == '第1戦・ターン 1／1', f'相手の名前は「鈴駒」・小さく「{top["qt"]}」')
        ban = said(pg)
        check(any('第1戦スタート' in x and '若草の鈴駒と勝負！' in x for x in ban), f'はじめの帯「第1戦スタート／若草の鈴駒と勝負！」 {ban[:2]}')
        check(q(pg)['track'] == 'quest' and q(pg)['run'] == {'lv': 1, 'won': 0, 'm': '2026-11', 'gu': [], 'ct': 0}, 'BGMは決戦調査の曲・いまの調査（レベル1・0勝・第4.197版：使った決戦宝石なし・第4.290版：増幅チケットなし）')
        if HAVE:
            fl = pg.evaluate("() => { const im = document.querySelector('#cbOv .qhp .l'); return [im.complete, im.naturalWidth, im.naturalHeight]; }")
            check(fl[0] and fl[1] == 526 and fl[2] == 294, f'盾の絵が読めた {fl}')
        # 赤い 帯は 枠の 中に ぴったり（まさちゃん 16:47「HPは枠ピッタリに綺麗に入れて！」）：まさちゃんの ゲージの 絵の 中の 帯の 所（絵の 294px ＝ ゲージの 高さ）
        #   左 527・右 2029.5・上 310・下 408.5（絵の 中の 灰色の ふち の 内がわ）・角は 枠と 同じ ななめ（左 14.5px・右 24.5px）
        bx = pg.evaluate("""() => { const g = document.querySelector('#cbOv .qhp'), a = g.getBoundingClientRect(), b = g.querySelector('.qbar').getBoundingClientRect(), cs = getComputedStyle(g.querySelector('.qbar'));
          return { gl: a.left, gt: a.top, gr: a.right, gh: a.height, l: b.left, t: b.top, r: b.right, h: b.height, clip: cs.clipPath || cs.webkitClipPath || '', rad: cs.borderTopLeftRadius, bd: cs.borderTopWidth, mt: cs.marginTop }; }""")
        u = bx['gh'] / 294
        exp = {'l': bx['gl'] + (527 - 34) * u, 'r': bx['gr'] - (2146 - 2029.5) * u, 't': bx['gt'] + (310 - 206) * u, 'h': 98.5 * u}
        check(all(abs(bx[k] - exp[k]) < 0.6 for k in exp) and bx['clip'].startswith('polygon(') and bx['rad'] == '0px' and bx['bd'] == '0px' and bx['mt'] == '0px',
              f'赤い帯は枠の中にぴったり（左 {bx["l"] - bx["gl"]:.1f}・右 {bx["gr"] - bx["r"]:.1f}・上 {bx["t"] - bx["gt"]:.1f}・高さ {bx["h"]:.1f}px：丸い角・ふちなし・角は枠と同じななめ {bx["clip"][:24]}…）')
        try:
            from PIL import Image
            import io
        except Exception:
            Image = None
        if Image:
            x0, y0 = int(bx['l']) - 2, int(bx['t']) - 2
            im = Image.open(io.BytesIO(pg.screenshot(clip={'x': x0, 'y': y0, 'width': int(bx['r'] - x0) + 3, 'height': int(bx['h']) + 5}))).convert('RGB')
            sc = im.width / (int(bx['r'] - x0) + 3)
            px = lambda x, y: im.getpixel((min(im.width - 1, int((x - x0) * sc)), min(im.height - 1, int((y - y0) * sc))))
            red = lambda c: c[0] > 150 and c[1] < 110 and c[2] < 110
            mid = bx['t'] + bx['h'] / 2
            inn = [px(bx['l'] + 1.2, mid), px(bx['r'] - 1.2, mid), px(bx['r'] - 6, bx['t'] + bx['h'] * 0.3)]      # 名前の 字（白）が ない 所
            out = [px(bx['l'] + 0.4, bx['t'] + 0.4), px(bx['l'] + 0.4, bx['t'] + bx['h'] - 0.6), px(bx['r'] - 0.8, bx['t'] + 0.8), px(bx['r'] - 0.8, bx['t'] + bx['h'] - 1), px(bx['l'] - 1.5, mid), px(bx['r'] + 1.5, mid)]
            check(all(red(c) for c in inn) and not any(red(c) for c in out), f'画面でも：帯の中は赤・枠の角（ななめに切った所）と枠の外にははみ出さない {inn} {out}')
        shot(pg, 'q05_battle')
        k = WIN[0][0]
        pg.locator(f'#cbOv .cbhand .cbc[data-ck="{k}"]').first.click(); pg.wait_for_timeout(60)
        pg.locator('#cbOv .cbmod [data-cb=set]').click(); pg.wait_for_timeout(80)
        pg.evaluate(OPP, {'t': 'set', 'k': '7'})
        pg.wait_for_function("() => document.querySelector('#cbOv .cbmod.on.qvic')", timeout=30000)
        h = hp(pg)
        check(h['w'] < 1 and h['ko'], f'倒した：HP 0・盾の顔が暗くなる {h}')
        pg.wait_for_function("() => document.querySelector('#cbOv .qget.on') && document.querySelector('#cbOv .qget .n').textContent === '10'", timeout=10000); pg.wait_for_timeout(300)
        t = mod_text(pg)
        check('討伐成功！' in t and '若草の鈴駒を倒した！' in t and 'バトルコインをGETした！' in t and '＋10枚' in t, f'勝利の演出：討伐成功！・バトルコインをGETした！ ＋10枚')
        check(pg.evaluate("() => [document.querySelector('#cbOv .qv').className, document.querySelectorAll('#cbOv .qpt .cf').length, document.querySelectorAll('#cbOv .qpt .cn').length]") == ['qv t1', 0, 0], 'レベル1〜5：1段階目（光の筋・紙吹雪なし）')
        s1 = st(pg)
        check(s1['coin'] == s0['coin'] + 10 and s1['q']['clr'] == 1 and s1['ms']['cpu'] == s0['ms']['cpu'], f'コイン ＋10（{s0["coin"]} → {s1["coin"]}）・討伐 1・いつものミッションの連勝はそのまま（第4.209版：決戦調査は数えない）')
        check([s1[x] for x in ('win', 'lose', 'draw', 'streak', 'cps')] == [s0[x] for x in ('win', 'lose', 'draw', 'streak', 'cps')] and s1['cps'] == 2 and not s1['pq'] and 'owe' not in s1 and pg.evaluate("() => TengelWallet.events().filter(e => /^cbwin-/.test(e.id)).length") == 0, 'いつもの勝ち負け・連勝はかわらない（第4.212版：お世話トークンのごほうびはもうない）')
        shot(pg, 'q06_victory1')
        said(pg)
        pg.locator('#cbOv .cbmod [data-cb=qmapgo]').click(); pg.wait_for_timeout(400)
        nd = pg.evaluate("() => [...document.querySelectorAll('#cbOv .qnd')].map(e => e.className.replace('qnd', '').trim())")
        check(scr(pg) == 'qmap' and nd[0] == 'dn' and nd[1] == 'op nw' and all(c == 'lk' for c in nd[2:]), f'マップへ：エリア 1は討伐のはんこ・2が開く（開く動き）{nd[:3]}')
        check(any('レベル2「風見峠」が開いたよ' in x for x in said(pg)) and q(pg)['track'] == 'main' and q(pg)['run'] is None, 'ふきだし「🔓 レベル2「風見峠」が開いたよ！」・BGMはいつもの曲')
        shot(pg, 'q07_map_unlock')
        pg.locator('#cbOv .qnd[data-lv="1"]').click(); pg.wait_for_timeout(250)
        o = pop(pg)
        check(o and '討伐済み！' in o['t'] and '1連勝でもう一度討伐' in o['t'] and '討伐のバトルコインは毎月 1回目だけ' in o['t'] and '来月のリセットまで' not in o['t'] and o['go'] and o['back'] == 'もどる' and not o['mod'], f'討伐したエリア：その場にふきだし「討伐済み！1連勝でもう一度討伐」・「決戦調査に行く」も押せる（第4.209版）{o and o["t"]!r}')
        pg.locator('#cbOv .qpo [data-cb=qpx]').click(); pg.wait_for_timeout(80)

        print('■ レベル2（2連勝）：HPが半分 → 第2戦')
        go_field(pg, 2); said(pg); use(pg, WIN)
        pg.locator('#cbOv .qfw').click()
        battle(pg, WIN, '7')
        h = hp(pg); t = mod_text(pg)
        check(48 < h['w'] < 52 and h['n'] == 1 and not h['ko'], f'1勝：HPが半分（{h["w"]}%・区切り 1本）')
        check('勝利！' in t and '1連勝' in t and 'あと1連勝で討伐！' in t and '第2戦へ' in t and 'マップへ戻る' in t, 'あいだの窓：勝利！・あと1連勝で討伐！・「第2戦へ」「マップへ戻る」')
        ban = said(pg)
        check(any('ダメージ！' in x and '疾風のHPが減った！' in x for x in ban), f'帯「ダメージ！疾風のHPが減った！」')
        shot(pg, 'q08_between')
        next_fight(pg); pg.wait_for_timeout(200)
        ban = said(pg)
        check(any('第2戦スタート' in x and 'あと1連勝で討伐！' in x for x in ban), f'帯「第2戦スタート／あと1連勝で討伐！」')
        battle(pg, WIN, '7')
        pg.wait_for_function("() => document.querySelector('#cbOv .qget .n') && document.querySelector('#cbOv .qget .n').textContent === '20'", timeout=10000); pg.wait_for_timeout(400)
        t = mod_text(pg)
        check(st(pg)['q']['clr'] == 2 and st(pg)['ms']['cpu'] == s0['ms']['cpu'] and 'ミッション達成！' not in t, 'レベル2討伐：コイン ＋20・いつものミッション（コンピュータに連続勝利）には数えない（第4.209版）')
        check(st(pg)['coin'] == s0['coin'] + 30, f'コインは10 ＋ 20（{s0["coin"]} → {st(pg)["coin"]}）')
        pg.locator('#cbOv .cbmod [data-cb=qmapgo]').click(); pg.wait_for_timeout(300)

        print('■ レベル3（3連勝）：同点 → やり直し・負け → 1戦目から・やめる')
        ms0 = st(pg)['ms']['cpu']
        go_field(pg, 3); use(pg, WIN); pg.locator('#cbOv .qfw').click()
        battle(pg, WIN, '7')
        h = hp(pg)
        check(st(pg)['ms']['cpu'] == ms0 and 65 < h['w'] < 68 and h['n'] == 2, f'1勝：いつものミッションの連勝はそのまま・HP 3分の2（区切り 2本）')
        use(pg, DRAW); next_fight(pg)
        battle(pg, DRAW, 'm')
        h = hp(pg); t = mod_text(pg)
        check('同点！' in t and '第2戦をやり直す' in t and 65 < h['w'] < 68 and q(pg)['run']['won'] == 1, f'同点：「第2戦をやり直す」・HPはそのまま（{h["w"]}%）')
        shot(pg, 'q09_draw')
        said(pg); use(pg, LOSE); next_fight(pg)
        check(any('第2戦スタート' in x for x in said(pg)), '同じ戦（第2戦）をやり直す')
        battle(pg, LOSE, 'k')
        t = mod_text(pg)
        check('調査失敗…' in t and 'もう一度挑戦' in t and st(pg)['ms']['cpu'] == ms0, '負け：「調査失敗…」「もう一度挑戦」・いつものミッションの連勝はそのまま（第4.209版）')
        shot(pg, 'q10_lose')
        said(pg); use(pg, WIN); pg.locator('#cbOv .cbmod [data-cb=qretry]').click()
        pg.wait_for_function("() => CBApp._t.view && CBApp._t.view.phase !== 'end'", timeout=20000); idle(pg)
        h = hp(pg)
        check(h['w'] > 99 and q(pg)['run']['won'] == 0 and any('第1戦スタート' in x for x in said(pg)), f'もう一度：HP満タン・第1戦から')
        s2 = st(pg)
        pg.locator('#cbOv .cbtop [data-cb=quit]').click(); pg.wait_for_timeout(100)
        t = mod_text(pg)
        check('調査をやめる？' in t and '調査失敗' in t and 'ミッション' not in t, f'やめる：「調査をやめる？」（ミッションのことは書かない：第4.209版）')
        pg.evaluate("() => { CBApp._t.state.ms.cpu = 2; CBApp._t.save(); }")
        pg.locator('#cbOv .cbmod [data-cb=quitgo]').click(); pg.wait_for_timeout(300)
        s3 = st(pg)
        check(scr(pg) == 'qmap' and s3['ms']['cpu'] == 2 and s3['lose'] == s2['lose'] and s3['streak'] == s2['streak'] and s3['q']['clr'] == 2, 'やめた → マップ・いつものミッションの連勝（2）も負けもそのまま（第4.209版）')
        check([s3[x] for x in ('win', 'lose', 'draw', 'streak', 'cps')] == [s0[x] for x in ('win', 'lose', 'draw', 'streak', 'cps')] and not s3['pq'], 'ここまでいつもの勝ち負け・連勝・コンピュータに連勝（ポイント：第4.230版）はかわらない・ポイントもなし')

        print('■ 確定カード（レベル 5〜12）')
        want = {5: {4: ['1']}, 6: {4: ['1', '1']}, 7: {4: ['2', '2'], 5: ['2', '2']}, 8: {5: ['2', '2', '2']}, 9: {5: ['1', '1'], 6: ['1', '1']}, 10: {5: ['1', '1', '1'], 6: ['1', '1', '1']},
                11: {5: ['1', 'k'], 6: ['1', 'k']}, 12: {4: ['1', 'k'], 5: ['1', 'k'], 6: ['1', 'k']}}
        need = [1, 2, 3, 4, 4, 4, 5, 5, 6, 6, 6, 6]; coin = [10, 20, 30, 40, 50, 80, 100, 130, 160, 190, 220, 250]
        pg.evaluate("() => { CBApp._qopt = null; }")
        got = pg.evaluate("() => CBApp._t.quest.data.map(q => [q.w, q.c, Array.from({ length: q.w }, (_, i) => CBApp._t.qopt(q.lv, i + 1).rig[1])])")
        okr = all(got[i][0] == need[i] and got[i][1] == coin[i] and all(got[i][2][n - 1] == want.get(i + 1, {}).get(n, []) for n in range(1, need[i] + 1)) for i in range(12))
        check(okr, 'レベルごとの連勝・コイン・何戦目に敵の手札に必ず入るカード（まさちゃんの表のとおり）')
        names = pg.evaluate("() => CBApp._t.quest.data.map(q => q.n)")
        check(names == ['若草の鈴駒', '風見峠の疾風', '茨鎧の森番', '鉄門の関守', '霧鏡の湖霊', '刻砂の時守', '雷鳴峡の迅雷', '氷晶砦の守将', '紅蓮の鉄槌', '星月の天馬', '黒曜の覇王', '日蝕の薔薇女王'], f'敵の名前（フィールドの名前から）')
        # レベル5：1〜3戦は 勝てる 手札・4戦目は 確定カード（くじ）
        pg.evaluate("() => { CBApp._t.state.q.clr = 4; CBApp._t.save(); }"); pg.locator('#cbOv [data-cb=qx]').click(); pg.wait_for_timeout(100)
        pg.locator('#cbOv .cbmenu [data-cb=quest]').click(); pg.wait_for_timeout(200)
        go_field(pg, 5); use(pg, WIN); pg.locator('#cbOv .qfw').click()
        for n in range(1, 4):
            battle(pg, WIN, '7')
            if n < 3: next_fight(pg)
        said(pg)
        pg.evaluate("() => { CBApp._qopt = (lv, n) => (n === 4 ? null : window.__qh); }")
        next_fight(pg); idle(pg)
        cpu = pg.evaluate("() => CBApp._t.match._.state().p[1].hand.map(c => c.k)")
        ban = said(pg)
        check(cpu.count('1') >= 1 and len(cpu) == 7, f'レベル5の4戦目：敵の手札に必ず 1（{cpu}）')
        check(any('第4戦スタート' in x and '⚠ 敵の手札に必ず1が1枚！' in x for x in ban), f'4戦目の帯に「⚠ 敵の手札に必ず1が1枚！」')
        pg.evaluate("() => { const b = document.querySelector('#cbOv .cbmod.cbask [data-cb=askpeek]'); if (b) b.click(); }"); pg.wait_for_timeout(100)      # くじの 手札で 効果を 聞く 窓が 出て いたら 下げる
        shot(pg, 'q11_rig')
        pg.locator('#cbOv .cbtop [data-cb=quit]').click(); pg.wait_for_timeout(100); pg.locator('#cbOv .cbmod [data-cb=quitgo]').click(); pg.wait_for_timeout(300)

        print('■ 勝利の演出（3段階）')
        for lv, tier, nf in ((6, 2, 4), (10, 3, 6)):
            pg.evaluate(f"() => {{ CBApp._t.state.q.clr = {lv - 1}; CBApp._t.save(); }}"); pg.locator('#cbOv [data-cb=qx]').click(); pg.wait_for_timeout(100)
            pg.locator('#cbOv .cbmenu [data-cb=quest]').click(); pg.wait_for_timeout(200)
            go_field(pg, lv); c0 = st(pg)['coin']; use(pg, WIN); pg.locator('#cbOv .qfw').click()
            for n in range(1, nf + 1):
                battle(pg, WIN, '7')
                if n < nf: next_fight(pg)
            pg.wait_for_function("() => document.querySelector('#cbOv .qget.on')", timeout=10000); pg.wait_for_timeout(900)
            v = pg.evaluate("() => [document.querySelector('#cbOv .qv').className, document.querySelectorAll('#cbOv .qpt .cf').length, document.querySelectorAll('#cbOv .qpt .cn').length, document.querySelectorAll('#cbOv .qv .wave').length]")
            exp = ['qv t2', 26, 0, 0] if tier == 2 else ['qv t3', 26, 16, 2]
            check(v == exp, f'レベル{lv}：{tier}段階目の演出 {v}（{"紙吹雪" if tier == 2 else "紙吹雪・コインの雨・光の輪"}）')
            check(st(pg)['coin'] >= c0 + coin[lv - 1], f'レベル{lv}：バトルコイン ＋{coin[lv - 1]}')
            shot(pg, f'q12_victory{tier}')
            pg.locator('#cbOv .cbmod [data-cb=qmapgo]').click(); pg.wait_for_timeout(300)
        pg.evaluate("() => { CBApp._t.state.q.clr = 11; CBApp._t.save(); }"); pg.locator('#cbOv [data-cb=qx]').click(); pg.wait_for_timeout(100)
        pg.locator('#cbOv .cbmenu [data-cb=quest]').click(); pg.wait_for_timeout(200)
        go_field(pg, 12); use(pg, WIN); pg.locator('#cbOv .qfw').click()
        for n in range(1, 7):
            battle(pg, WIN, '7')
            if n < 6: next_fight(pg)
        said(pg); pg.locator('#cbOv .cbmod [data-cb=qmapgo]').click(); pg.wait_for_timeout(300)
        nd = pg.evaluate("() => [...document.querySelectorAll('#cbOv .qnd')].map(e => e.className.replace('qnd', '').trim())")
        check(all(c == 'dn' for c in nd) and '全部討伐！' in pg.locator('#cbOv .qmst').inner_text() and not any('開いたよ' in x for x in said(pg)), 'レベル12を倒した：全部討伐のはんこ・「全部討伐！」（次はない）')
        shot(pg, 'q13_map_all')
        pg.locator('#cbOv [data-cb=qx]').click(); pg.wait_for_timeout(100)
        check('今月は全部討伐！' in pg.locator('#cbOv .cbmenu [data-cb=quest]').inner_text(), 'メニュー：「今月は全部討伐！」')

        print('■ 毎月1日にリセット・戦のとちゅうで月がかわる・戦のとちゅうで閉じた')
        pg.evaluate("() => { window.__now = '2026-12-01T00:05:00'; }")
        pg.locator('#cbOv .cbmenu [data-cb=quest]').click(); pg.wait_for_timeout(200)
        nd = pg.evaluate("() => [...document.querySelectorAll('#cbOv .qnd')].map(e => e.className.replace('qnd', '').trim())")
        check(st(pg)['q'] == {'m': '2026-12', 'clr': 0} and nd[0] == 'op' and '12月の討伐 0／12' in pg.locator('#cbOv .qmst').inner_text(), '12月1日：リセット（討伐 0・エリア1から）')
        pg.evaluate("() => { window.__now = '2026-11-20T00:05:00'; }"); pg.locator('#cbOv [data-cb=qx]').click(); pg.locator('#cbOv .cbmenu [data-cb=quest]').click(); pg.wait_for_timeout(200)
        check(st(pg)['q']['m'] == '2026-12', '時計がもどってもリセットしない（月は進んだときだけ）')
        pg.evaluate("() => { window.__now = '2026-12-31T23:58:00'; }")
        go_field(pg, 1); use(pg, WIN); pg.locator('#cbOv .qfw').click()
        pg.wait_for_function("() => CBApp._t.screen === 'game' && CBApp._t.view && CBApp._t.view.can.set", timeout=20000); idle(pg)
        pg.evaluate("() => { window.__now = '2027-01-01T00:02:00'; }")
        c0 = st(pg)['coin']
        pg.locator('#cbOv .cbhand .cbc[data-ck="k"]').first.click(); pg.wait_for_timeout(60); pg.locator('#cbOv .cbmod [data-cb=set]').click(); pg.wait_for_timeout(80)
        pg.evaluate(OPP, {'t': 'set', 'k': '7'})
        pg.wait_for_function("() => document.querySelector('#cbOv .cbmod.on.qend')", timeout=30000)
        t = mod_text(pg)
        check('月が変わったよ' in t and st(pg)['q'] == {'m': '2027-01', 'clr': 0} and st(pg)['coin'] == c0, '戦のとちゅうで月がかわった：「月が変わったよ」・その調査はなし（コインもなし）')
        pg.locator('#cbOv .cbmod [data-cb=qmapgo]').click(); pg.wait_for_timeout(200)
        # 第4.206版（まさちゃん 11/19 19:07「決戦調査で、抜け穴やバクなどないか確認して！」）：窓を 開いた まま 月が 進んだ（月末の 夜中）→
        #   バトル開始・第○戦へ・もう 一度 挑戦 の 前に 止める（この 調査は なし・調査隊切符は 使わない）。前は 切符を 使って 戦った あとで「月が 変わったよ」
        TKN = lambda: pg.evaluate("() => CBApp._t.qt.n")
        pg.evaluate("() => { window.__now = '2027-01-31T23:58:00'; }")
        go_field(pg, 1); use(pg, WIN)
        pg.evaluate("() => { window.__now = '2027-02-01T00:02:00'; }")
        n0 = TKN(); pg.locator('#cbOv .qfw').click(); pg.wait_for_timeout(250)
        t = mod_text(pg)
        check('月が変わったよ' in t and '調査隊切符は使っていないよ' in t and TKN() == n0 and scr(pg) == 'qf' and st(pg)['q'] == {'m': '2027-02', 'clr': 0},
              f'フィールドで月が進んだ：バトルに入らない・切符は使わない（{n0} → {TKN()}）')
        pg.locator('#cbOv .cbmod [data-cb=qmapgo]').click(); pg.wait_for_timeout(200)
        check(scr(pg) == 'qmap' and '2月の討伐 0／12' in pg.locator('#cbOv .qmst').inner_text(), '「マップへ」→ 新しい月のマップ')
        pg.evaluate("() => CBApp._t.qApi.clr()"); pg.wait_for_timeout(150)      # レベル1 を 討伐済みに（レベル2 ＝ 2連勝）
        pg.evaluate("() => { window.__now = '2027-02-28T23:50:00'; }")
        go_field(pg, 2); use(pg, WIN); pg.locator('#cbOv .qfw').click(); battle(pg, WIN, '7')
        check('第2戦へ' in mod_text(pg), 'レベル2の1戦目に勝った（あいだの窓）')
        pg.evaluate("() => { window.__now = '2027-03-01T00:01:00'; }")
        n0 = TKN(); pg.locator('#cbOv .cbmod [data-cb=qnext]').click(); pg.wait_for_timeout(250)
        t = mod_text(pg)
        check('月が変わったよ' in t and TKN() == n0 and pg.evaluate("() => CBApp._t.ended") and st(pg)['q'] == {'m': '2027-03', 'clr': 0},
              f'あいだの窓で月が進んだ：「第2戦へ」で止める（次の戦は配らない・切符 {n0} → {TKN()}）')
        pg.locator('#cbOv .cbmod [data-cb=qmapgo]').click(); pg.wait_for_timeout(200)
        pg.evaluate("() => { window.__now = '2027-03-31T23:50:00'; }")
        go_field(pg, 1); use(pg, LOSE); pg.locator('#cbOv .qfw').click(); battle(pg, LOSE, 'k')
        check('調査失敗…' in mod_text(pg), 'レベル1に負けた（負けの窓）')
        pg.evaluate("() => { window.__now = '2027-04-01T00:01:00'; }")
        n0 = TKN(); pg.locator('#cbOv .cbmod [data-cb=qretry]').click(); pg.wait_for_timeout(250)
        t = mod_text(pg)
        check('月が変わったよ' in t and TKN() == n0 and pg.evaluate("() => CBApp._t.ended") and st(pg)['q'] == {'m': '2027-04', 'clr': 0},
              f'負けの窓で月が進んだ：「もう一度挑戦」で止める（切符は使わない {n0} → {TKN()}）')
        pg.locator('#cbOv .cbmod [data-cb=qmapgo]').click(); pg.wait_for_timeout(200)
        # 戦の とちゅうで アプリを 閉じた（live 'qc'）→ つぎに 開いた とき：調査 失敗・ミッションの 連勝 0・いつもの 負けには 数えない
        go_field(pg, 1); pg.locator('#cbOv .qfw').click()
        pg.wait_for_function("() => CBApp._t.screen === 'game' && CBApp._t.view && CBApp._t.view.can.set", timeout=20000); idle(pg)
        sv = pg.evaluate("() => { CBApp._t.state.ms.cpu = 4; CBApp._t.state.cps = 3; CBApp._t.save(); return JSON.parse(localStorage.getItem('tengel.cb')); }")
        check(sv['ms']['live'] == 'qc', f'決戦調査の戦のとちゅうのしるし（live＝{sv["ms"]["live"]!r}）')
        pg.evaluate("() => { CBApp._t.state.ms.live = 'qc'; CBApp._t.save(); }")
        s4 = st(pg); said(pg)
        pg.evaluate("() => { CBApp._t.load(); CBApp._t.menu(); }"); pg.wait_for_timeout(300)
        s5 = st(pg); tw = said(pg)
        check(s5['ms']['cpu'] == 4 and s5['ms']['live'] == '' and s5['lose'] == s4['lose'] and s5['streak'] == s4['streak'] and s5['cps'] == 3, 'つぎに開いたとき：いつものミッションの連勝（4）はそのまま・いつもの負けには数えない（第4.209版）')
        check(any('決戦調査は失敗になったよ' in x and 'ミッション' not in x for x in tw), f'メニューで知らせる（決戦調査の失敗だけ）：{tw[:1]}')

        print('■ 決戦調査ミッション・討伐したエリアにもう一度（第4.209版・まさちゃん 11/21 01:11「通常連勝ミッションと決戦調査の連勝ミッション分けてほしい！ … 決戦調査は、クリアしたエリアも調査に行けるようにして！ただクリア報酬は、最初の1回しか貰えないようにして！」・01:12・01:15）')
        pg.evaluate("() => { const T = CBApp._t; T.state.ms = { m: T.state.q.m, cpu: 5, fr: 0, got: { cpu: [], fr: [], q: [] }, live: '' }; T.state.coin = 0; T.state.q.clr = 2; T.save(); T.menu(); }"); pg.wait_for_timeout(150)
        s0 = st(pg); MSQ = lambda: st(pg)['ms']['got']['q']
        pg.locator('#cbOv .cbmenu [data-cb=quest]').click(); pg.wait_for_timeout(200)
        # (a) レベル3（3連勝）を 宝石 なしで：はじめての 討伐 ＋30枚・決戦調査ミッション 3つ（宝石 3・4・5個 残して 3連勝：30＋50＋90）
        go_field(pg, 3); use(pg, WIN); pg.locator('#cbOv .qfw').click()
        for n in range(1, 4):
            battle(pg, WIN, '7')
            if n < 3: next_fight(pg)
        pg.wait_for_function("() => document.querySelector('#cbOv .qget.on') && document.querySelector('#cbOv .qget .n') && document.querySelector('#cbOv .qget .n').textContent === '30'", timeout=10000); pg.wait_for_timeout(500)
        t = mod_text(pg); cards = pg.evaluate("() => [...document.querySelectorAll('#cbOv .qvic .cbmsn')].map(e => e.textContent.replace(/\\s+/g, ''))")
        check(MSQ() == ['g3w3', 'g4w3', 'g5w3'] and st(pg)['coin'] == 30 + 30 + 50 + 90 and cards == ['🎯ミッション達成！宝石3個残して3連勝＋30枚', '🎯ミッション達成！宝石4個残して3連勝＋50枚', '🎯ミッション達成！宝石5個残して3連勝＋90枚'] and st(pg)['q']['clr'] == 3,
              f'レベル3を宝石なしで3連勝：はじめての討伐 ＋30枚 ＋ 決戦調査ミッション 3つ（宝石 3・4・5個残して3連勝 ＝ 30＋50＋90枚）・討伐 3（{MSQ()}・{st(pg)["coin"]}枚・{cards}）')
        check(st(pg)['ms']['cpu'] == 5 and [st(pg)[x] for x in ('win', 'lose', 'streak')] == [s0[x] for x in ('win', 'lose', 'streak')], 'いつものミッションの連勝（5）・いつもの勝ち負けはそのまま')
        shot(pg, 'q20_qms_first')
        pg.locator('#cbOv .cbmod [data-cb=qmapgo]').click(); pg.wait_for_timeout(300)
        # (b) 討伐した レベル3 に もう 一度：ふきだしに「討伐済み！」と「決戦調査に 行く」→ 3連勝 → コインは なし（今月は もう もらったよ）・ミッションも もう 達成ずみ
        pg.evaluate(TKFULL); pg.locator('#cbOv .qnd[data-lv="3"]').click(); pg.wait_for_timeout(150); bb = pop(pg)
        check(bb and bb['go'] and '討伐済み！' in bb['t'] and '3連勝でもう一度討伐' in bb['t'] and '討伐のバトルコインは毎月 1回目だけ' in bb['t'] and '調査隊切符 1枚' in bb['t'] and bb['inside'],
              f'討伐したエリアのふきだし：「討伐済み！3連勝でもう一度討伐」・「決戦調査に行く」が押せる・切符 1枚（{bb and bb["t"]!r}）')
        shot(pg, 'q21_again_pop')
        coin1 = st(pg)['coin']; tk1 = pg.evaluate("() => CBApp._t.qt.n")
        pg.locator('#cbOv .qpo [data-cb=qgo]').click()
        pg.wait_for_function("() => CBApp._t.quest.scene && CBApp._t.quest.scene.i >= 0", timeout=10000)
        for i in range(3):
            pg.wait_for_function(f"() => CBApp._t.quest.scene.i === {i} && !CBApp._t.quest.scene.typing", timeout=10000)
            pg.locator('#cbOv .qfw').click(); pg.wait_for_timeout(40)
        pg.wait_for_function("() => document.querySelector('#cbOv .qtap.on')", timeout=10000)
        tel = pg.evaluate("() => document.querySelector('#cbOv .qtel').textContent")
        check('3連勝してもう一度討伐しよう！' in tel and 'バトルコインを' not in tel, f'テロップ「3連勝してもう一度討伐しよう！」（{tel}）')
        use(pg, WIN, fill=False); pg.locator('#cbOv .qfw').click()
        for n in range(1, 4):
            battle(pg, WIN, '7')
            if n < 3: next_fight(pg)
        pg.wait_for_function("() => document.querySelector('#cbOv .qget.on')", timeout=10000); pg.wait_for_timeout(500)
        t = mod_text(pg); v = pg.evaluate("() => [document.querySelector('#cbOv .qget').className, !!document.querySelector('#cbOv .qget .n'), document.querySelectorAll('#cbOv .qvic .cbmsn').length]")
        check('討伐成功！' in t and '今月はもうもらったよ' in t and '討伐のバトルコインは毎月 1回目だけ' in t and 'GETした' not in t and v == ['qget re on', False, 0] and st(pg)['coin'] == coin1 and pg.evaluate("() => CBApp._t.qt.n") == tk1 - 1 and st(pg)['q']['clr'] == 3,
              f'もう一度討伐：「討伐成功！」・バトルコインはなし（今月はもうもらったよ）・ミッションももう達成ずみ・切符は1枚（{tk1} → {pg.evaluate("() => CBApp._t.qt.n")}）・討伐の数はそのまま（{v}）')
        shot(pg, 'q22_again_victory')
        pg.locator('#cbOv .cbmod [data-cb=qmapgo]').click(); pg.wait_for_timeout(300)
        check(pg.evaluate("() => document.querySelectorAll('#cbOv .qnd.nw').length") == 0, 'もう一度討伐したあとは新しく開くエリアはない')
        # (c) レベル9（6連勝）：2戦目から 宝石を 2つ 使った（のこり 3）→ 5連勝・6連勝は「3個 残して」だけ
        pg.evaluate("() => { const T = CBApp._t; T.state.q.clr = 8; T.save(); }"); pg.locator('#cbOv [data-cb=qx]').click(); pg.wait_for_timeout(100)
        pg.locator('#cbOv .cbmenu [data-cb=quest]').click(); pg.wait_for_timeout(200)
        c9 = st(pg)['coin']
        go_field(pg, 9); use(pg, WIN); pg.locator('#cbOv .qfw').click()
        for n in range(1, 7):
            battle(pg, WIN, '7')
            if n == 1: pg.evaluate("() => CBApp._t.qGu(['m', 'k'])")      # 1戦目の あと：宝石 2つ 使った ことに（次の 戦から のこり 3）
            if n < 6: next_fight(pg)
        pg.wait_for_function("() => document.querySelector('#cbOv .qget.on') && document.querySelector('#cbOv .qget .n') && document.querySelector('#cbOv .qget .n').textContent === '160'", timeout=10000); pg.wait_for_timeout(500)
        check(MSQ() == ['g3w3', 'g4w3', 'g5w3', 'g3w5', 'g3w6'] and st(pg)['coin'] == c9 + 160 + 60 + 90,
              f'レベル9：宝石のこり3で5連勝・6連勝 →「3個残して」の5連勝 60枚・6連勝 90枚だけ（4個・5個残しはまだ）＋ はじめての討伐 160枚（{MSQ()}・{c9} → {st(pg)["coin"]}）')
        pg.locator('#cbOv .cbmod [data-cb=qmapgo]').click(); pg.wait_for_timeout(300)
        # (d) 討伐した レベル9 に もう 一度・宝石 なし → 4個・5個 残しの 5連勝・6連勝（100＋180＋150＋270）・討伐の コインは なし
        c9b = st(pg)['coin']
        go_field(pg, 9); use(pg, WIN); pg.locator('#cbOv .qfw').click()
        for n in range(1, 7):
            battle(pg, WIN, '7')
            if n < 6: next_fight(pg)
        pg.wait_for_function("() => document.querySelector('#cbOv .qget.on')", timeout=10000); pg.wait_for_timeout(500)
        cards = pg.evaluate("() => [...document.querySelectorAll('#cbOv .qvic .cbmsn')].map(e => e.textContent.replace(/\\s+/g, ''))")
        check(sorted(MSQ()) == sorted(['g3w3', 'g4w3', 'g5w3', 'g3w5', 'g3w6', 'g4w5', 'g5w5', 'g4w6', 'g5w6']) and st(pg)['coin'] == c9b + 100 + 180 + 150 + 270 and '今月はもうもらったよ' in mod_text(pg) and cards == ['🎯ミッション達成！宝石4個残して6連勝＋150枚', '🎯ミッション達成！宝石5個残して6連勝＋270枚'],
              f'もう一度レベル9（宝石なし）：5連勝で4個・5個残しの5連勝（＋100・＋180：あいだの窓）・6連勝で4個・5個残しの6連勝（＋150・＋270）→ 9つぜんぶ達成・討伐のコインはなし（{c9b} → {st(pg)["coin"]}・{cards}）')
        check(st(pg)['ms']['cpu'] == 5, 'いつものミッションの連勝（5）はずっとそのまま')
        pg.locator('#cbOv .cbmod [data-cb=qmapgo]').click(); pg.wait_for_timeout(300)
        # (e) 数え方（宝石の 数 × 連勝）：のこり 2 → なし・のこり 4 → 3個・4個 残し
        r = pg.evaluate("""() => { const T = CBApp._t, s = T.state.ms, keep = s.got.q.slice(), out = [];
          s.got.q = []; out.push(T.qmsWin({ won: 3, gu: ['m', 'k', '1'] }).map(x => `g${x.g}w${x.n}`));
          out.push(T.qmsWin({ won: 3, gu: ['m'] }).map(x => `g${x.g}w${x.n}`)); out.push(T.qmsWin({ won: 2, gu: [] }).map(x => `g${x.g}w${x.n}`));
          out.push(T.qmsWin({ won: 6, gu: [] }).map(x => `g${x.g}w${x.n}`)); out.push(T.qmsWin({ won: 6, gu: [] }).map(x => `g${x.g}w${x.n}`)); s.got.q = keep; return out; }""")
        check(r == [[], ['g3w3', 'g4w3'], [], ['g3w5', 'g3w6', 'g4w5', 'g4w6', 'g5w3', 'g5w5', 'g5w6'], []],
              f'数え方：宝石のこり 2 → なし・のこり4で3連勝 → 3個・4個残し・2連勝 → なし・のこり5で6連勝 → のこりぜんぶ・同じ月に2回目はなし（{r}）')
        # (f) ミッションの 画面：タブ「決戦調査 9／9 達成」・宝石の 数ごとに 3つずつ・メニューは 今月 9／23
        pg.locator('#cbOv [data-cb=qx]').click(); pg.wait_for_timeout(150)
        mb = pg.evaluate("() => document.querySelector('#cbOv .cbmenu [data-cb=ms]').textContent")
        pg.locator('#cbOv .cbmenu [data-cb=ms]').click(); pg.wait_for_timeout(200)
        pg.locator('#cbOv .cbms [data-cb=mstab][data-t=q]').click(); pg.wait_for_timeout(200)
        m = pg.evaluate("""() => { const s = document.querySelector('#cbOv .cbms'), t = e => e.textContent.replace(/\\s+/g, ' ').trim();
          return { tab: [...s.querySelectorAll('.tabs button')].map(b => t(b) + (b.classList.contains('on') ? '*' : '')), h4: t(s.querySelector('h4')), g: [...s.querySelectorAll('.qmsg')].map(t),
            imgs: [...s.querySelectorAll('.qmsg')].map(h => h.querySelectorAll('img:not(.u)').length), rows: [...s.querySelectorAll('.msr')].map(r => t(r) + (r.classList.contains('done') ? '*' : '')), note: t(s.querySelector('.note')),
            over: s.scrollWidth > s.clientWidth + 1 }; }""")
        check(mb == '🎯ミッション今月 9／23達成' and m['tab'] == ['コンピュータ0／7達成', '友達バトル0／7達成', '決戦調査9／9達成*'] and m['h4'] == '決戦調査で連続勝利'
              and m['g'] == ['決戦宝石を3個残して連続勝利', '決戦宝石を4個残して連続勝利', '決戦宝石を5個残して連続勝利'] and m['imgs'] == [3, 4, 5]
              and m['rows'] == ['3連勝30枚✓ 達成*', '5連勝60枚✓ 達成*', '6連勝90枚✓ 達成*', '3連勝50枚✓ 達成*', '5連勝100枚✓ 達成*', '6連勝150枚✓ 達成*', '3連勝90枚✓ 達成*', '5連勝180枚✓ 達成*', '6連勝270枚✓ 達成*']
              and '決戦調査の勝ち負けは、いつものミッション' in m['note'] and '毎月1日にリセット' in m['note'] and not m['over'],
              f'ミッションの画面：タブ「決戦調査 9／9達成」・宝石 3・4・5個残しで3つずつ（30・60・90／50・100・150／90・180・270枚）・メニュー「今月 9／23達成」（{mb}・{m["rows"][:3]}）')
        shot(pg, 'q23_ms_quest')
        # (g) 月が 変わった → 決戦調査ミッションも リセット（ほかの ミッションと いっしょ）
        pg.evaluate("() => { const T = CBApp._t; T.state.ms.m = '2000-01'; T.save(); }"); pg.locator('#cbOv .cbms [data-cb=mstab][data-t=q]').click(); pg.wait_for_timeout(200)
        m = pg.evaluate("() => [...document.querySelectorAll('#cbOv .cbms .tabs button')].map(b => b.textContent.replace(/\\s+/g, ' ').trim())")
        check(MSQ() == [] and m[2] == '決戦調査0／9達成', f'月が変わったら決戦調査ミッションもリセット（1か月に1回ずつ：{m}）')
        pg.locator('#cbOv .cbms [data-cb=msx]').click(); pg.wait_for_timeout(150)
        pg.evaluate("() => { const T = CBApp._t; T.state.q.clr = 0; T.state.ms.m = T.state.q.m; T.save(); }")

        print('■ 決戦宝石（第4.197版・まさちゃん 18:58「呼び寄せの決戦宝石」・19:46「決戦調査は、決戦宝石あり、なしの選択はいらないよ！無条件であり！」・20:20「1クエスト連勝継続中に合計5個しか使えない！」・「決戦調査の時は、自分だけが見える」・19:03「手札が6枚以下の場合ね！」）')
        pg.evaluate("() => { const T = CBApp._t; T.state.gq = false; T.save(); T.load(); }")      # 前の テスト版で 覚えた「なし」が のこって いても いつも あり
        pg.locator('#cbOv .cbmenu [data-cb=quest]').click(); pg.wait_for_timeout(250)
        lv0 = q(pg)['open']
        pg.locator(f'#cbOv .qnd[data-lv="{lv0}"]').click(); pg.wait_for_timeout(250)
        o0 = pop(pg)
        g0 = pg.evaluate("() => { const e = document.querySelector('#cbOv .qmap .qpo'); return e ? { seg: e.querySelectorAll('[data-cb=qgem], .cbseg').length, t: e.innerText } : null; }")
        qo = pg.evaluate(f"() => CBApp._t.qopt({lv0}, 0)")
        check(o0 and o0['go'] and g0 and g0['seg'] == 0 and '決戦宝石' not in g0['t'] and 'gq' not in st(pg),
              f'ふきだしに決戦宝石の「なし／あり」はない（決戦調査はいつもあり・前に覚えた設定もすてる）{g0 and g0["t"]!r}')
        check(qo.get('gems') == [['m', 'k', '1', '3', '7'], []] and qo.get('gused') == [[], []] and qo.get('gpub') is False, f'決戦調査の戦の決まり：いつもあなたに宝石 5つ・敵はなし・敵には知らせない（gems {qo.get("gems")}・gpub {qo.get("gpub")}）')
        pg.locator('#cbOv .qpo [data-cb=qpx]').click(); pg.wait_for_timeout(120)
        H6 = {'turns': 1, 'hands': [['1', '2', '3', '4', '5', '6'], ['7', '7', '6', '2', '3', '1']]}      # 手札 6まい（1ターン目から 宝石が 使える）
        GQS = """() => { const g = document.querySelector('#cbOv .cbgem'), o = document.querySelector('#cbOv .cbopp .ogem'), R = e => e.getBoundingClientRect();
          return { hid: g.hidden, gs: [...g.querySelectorAll('.g')].map(b => b.dataset.g + ':' + [...b.classList].filter(c => c !== 'g').join('.')).join(' '), og: o.hidden, msg: document.querySelector('#cbOv .cbmsg').textContent,
            ok: R(g).top >= Math.max(...[...document.querySelectorAll('#cbOv .cbhand .cbc')].map(c => R(c).bottom)) - 1 && R(g).bottom <= R(document.querySelector('#cbOv .cbact')).top + 1 && R(document.querySelector('#cbOv .cbact')).bottom <= innerHeight }; }"""
        # レベル lv1（2連勝 以上）：1戦目に 日輪の黄金石 → 2戦目は のこりの 4つ
        lv1 = lv0 + 1 if lv0 < 12 else lv0
        pg.evaluate(f"() => {{ CBApp._t.state.q.clr = {lv1 - 1}; CBApp._t.save(); }}"); pg.locator('#cbOv [data-cb=qx]').click(); pg.locator('#cbOv .cbmenu [data-cb=quest]').click(); pg.wait_for_timeout(250)
        go_field(pg, lv1); use(pg, H6['hands'])
        pg.locator('#cbOv .qfw').click()
        pg.wait_for_function("() => CBApp._t.screen === 'game' && CBApp._t.view && CBApp._t.view.can.set", timeout=20000); idle(pg)
        bq = pg.evaluate(GQS)
        check(not bq['hid'] and bq['gs'] == 'm:can k:can 1:can 3:can 7:can' and bq['og'] and 'セットの前なら決戦宝石を使えるよ' in bq['msg'] and bq['ok'],
              f'決戦調査の1戦目：手札の下に宝石ケース（5つ・手札 6枚 → 使える）・敵の宝石は出ない（{bq["gs"]}）')
        shot(pg, 'q15_gem_battle')
        pg.locator('#cbOv .cbgem .g[data-g="k"]').click(); pg.wait_for_timeout(80); pg.locator('#cbOv .cbmod.cbgemm [data-cb=gemgo]').click(); idle(pg)
        ban = said(pg)
        lk = pg.evaluate("() => { const S = CBApp._t.match._.state(), w = CBRules.view(S, 1), t = S.p[0].hand.find(c => c.tok); return { tok: t ? t.k + '×' + t.tok : '', known: w.op.hand.some(c => c.k), n: w.op.hand.length, eg: w.op.gem }; }")
        check(lk['tok'] == 'k×1' and not lk['known'] and lk['n'] == 7 and lk['eg'] is None and any('日輪の黄金石！' in x for x in ban),
              f'日輪の黄金石 → 神様馬トークン（敵には知らせない：敵から見るとふつうの伏せたカード・宝石も見えない {lk}）')
        pg.locator('#cbOv .cbhand .cbc.tok[data-ck="k"]').click(); pg.wait_for_timeout(60); pg.locator('#cbOv .cbmod [data-cb=set]').click(); pg.wait_for_timeout(80)
        pg.evaluate(OPP, {'t': 'set', 'k': '7'})
        pg.wait_for_function("() => CBApp._t.ended && document.querySelector('#cbOv .cbmod.on.qend')", timeout=30000); pg.wait_for_timeout(150)
        gl = pg.evaluate("() => { const e = document.querySelector('#cbOv .cbmod.qend .qgl'); return e ? { t: e.textContent, u: [...e.querySelectorAll('img')].map(i => i.classList.contains('u') ? 1 : 0).join('') } : null; }")
        check(gl and gl['t'].startswith('決戦宝石のこり 4／5') and gl['u'] == '01000' and q(pg)['run']['gu'] == ['k'], f'勝利！の窓に「決戦宝石のこり 4／5」（使った日輪の黄金石は暗く）{gl}')
        shot(pg, 'q16_gem_left')
        next_fight(pg); pg.wait_for_function("() => CBApp._t.view && CBApp._t.view.can.set", timeout=20000); idle(pg)
        b2 = pg.evaluate(GQS); s2 = said(pg)
        pg.locator('#cbOv .cbgem .g[data-g="k"]').click(); pg.wait_for_timeout(100); s3 = said(pg)
        check(b2['gs'] == 'm:can k:used 1:can 3:can 7:can' and any('この調査ではもう使ったよ' in x for x in s3) and pg.evaluate("() => CBApp._t.view.my.gem.used.join('')") == 'k',
              f'第2戦：1戦目で使った日輪の黄金石は使えない（暗いまま・タップ →「この調査ではもう使ったよ」）・のこり4つは使える（{b2["gs"]}）')
        pg.locator('#cbOv .cbgem .g[data-g="m"]').click(); pg.wait_for_timeout(80)
        mt = pg.evaluate("() => (document.querySelector('#cbOv .cbmod.cbgemm p') || {}).textContent || ''")
        check('この宝石はこの調査で1回（連勝が続く間）' in mt, f'宝石の窓：「この宝石はこの調査で1回」（{mt[-40:]!r}）')
        pg.locator('#cbOv .cbmod.cbgemm [data-cb=modx]').click(); pg.wait_for_timeout(80)
        # 負けて 連勝が 切れる → もう 一度 挑戦 → 5つに 戻る
        pg.locator('#cbOv .cbgem .g[data-g="m"]').click(); pg.wait_for_timeout(80); pg.locator('#cbOv .cbmod.cbgemm [data-cb=gemgo]').click(); idle(pg)
        pg.locator('#cbOv .cbhand .cbc:not(.tok)[data-ck="6"]').first.click(); pg.wait_for_timeout(60); pg.locator('#cbOv .cbmod [data-cb=set]').click(); pg.wait_for_timeout(80)
        pg.evaluate(OPP, {'t': 'set', 'k': '1'})      # 6 と 1（数字は 小さい ほど 強い）→ 負け
        pg.wait_for_function("() => CBApp._t.ended && document.querySelector('#cbOv .cbmod.on.qend')", timeout=30000); pg.wait_for_timeout(150)
        lt = mod_text(pg)
        check('調査失敗' in lt and '決戦宝石も5つに戻るよ' in lt and q(pg)['run']['gu'] == ['k', 'm'], f'負け（調査失敗）：「もう一度1戦目から挑戦できるよ（決戦宝石も5つに戻るよ）」（使ったのは{q(pg)["run"]["gu"]}）')
        pg.locator('#cbOv .cbmod [data-cb=qretry]').click()
        pg.wait_for_function("() => CBApp._t.view && CBApp._t.view.phase !== 'end' && CBApp._t.view.can.set", timeout=20000); idle(pg)
        b3 = pg.evaluate(GQS)
        check(b3['gs'] == 'm:can k:can 1:can 3:can 7:can' and q(pg)['run']['gu'] == [] and q(pg)['run']['won'] == 0, f'もう一度挑戦（1戦目から）→ 決戦宝石は5つぜんぶ使える（{b3["gs"]}）')
        # 1戦目：双炎のルビー → 同点（6 と 6）→ やり直しは 連勝が 続く ので 使った 宝石は 戻らない
        pg.locator('#cbOv .cbgem .g[data-g="1"]').click(); pg.wait_for_timeout(80); pg.locator('#cbOv .cbmod.cbgemm [data-cb=gemgo]').click(); idle(pg)
        pg.locator('#cbOv .cbhand .cbc:not(.tok)[data-ck="6"]').first.click(); pg.wait_for_timeout(60); pg.locator('#cbOv .cbmod [data-cb=set]').click(); pg.wait_for_timeout(80)
        pg.evaluate(OPP, {'t': 'set', 'k': '6'})
        pg.wait_for_function("() => CBApp._t.ended && document.querySelector('#cbOv .cbmod.on.qend')", timeout=30000); pg.wait_for_timeout(150)
        dt = mod_text(pg); gd = pg.evaluate("() => { const e = document.querySelector('#cbOv .cbmod.qend .qgl'); return e ? e.textContent : ''; }")
        next_fight(pg); pg.wait_for_function("() => CBApp._t.view && CBApp._t.view.can.set", timeout=20000); idle(pg)
        b4 = pg.evaluate(GQS)
        check('同点' in dt and gd.startswith('決戦宝石のこり 4／5') and b4['gs'] == 'm:can k:can 1:used 3:can 7:can', f'同点 → 同じ戦をやり直し：連勝は続くので使った双炎のルビーは戻らない（{b4["gs"]}）')
        pg.locator('#cbOv .cbtop [data-cb=quit]').click(); pg.wait_for_timeout(80); pg.locator('#cbOv .cbmod [data-cb=quitgo]').click(); pg.wait_for_timeout(300)
        if scr(pg) != 'qmap': pg.locator('#cbOv .cbmod [data-cb=qmapgo]').click(); pg.wait_for_timeout(200)
        pg.evaluate(f"() => {{ CBApp._t.state.q.clr = {lv0 - 1}; CBApp._t.save(); }}")
        if scr(pg) == 'qmap': pg.locator('#cbOv [data-cb=qx]').click(); pg.wait_for_timeout(150)
        else: pg.evaluate("() => CBApp._t.menu()"); pg.wait_for_timeout(150)

        print('■ 12エリアのセリフと敵が出る行（第4.200版・まさちゃんの表）')
        LAY = """() => { const b = document.querySelector('#cbOv .qsay').getBoundingClientRect(), e = document.querySelector('#cbOv .qfld .qe').getBoundingClientRect(), t = document.querySelector('#cbOv .qtel .bd').getBoundingClientRect();
          return { top: b.top, bot: b.bottom, hoof: e.top + e.height / 1.42, eh: e.height, et: e.top, tel: t.bottom, vh: innerHeight, op: +getComputedStyle(document.querySelector('#cbOv .qfld .qe')).opacity,
            on: document.querySelector('#cbOv .qsay').classList.contains('on'), telon: !!document.querySelector('#cbOv .qtel.on'), txt: document.querySelector('#cbOv .qsay p').textContent, rv: CBApp._t.quest.scene.rv }; }"""
        bad12 = []; cov = []
        # 第4.210版：フィールドの 音（まさちゃんの 音）も いっしょに 見る：BGM・効果音は オン（消音スイッチに 合わせられる iOS と 同じ 形）
        sv0 = pg.evaluate("() => { const s = CBApp._t.state, o = { bgm: s.bgm, se: s.se, as: CBApp._as }; s.bgm = true; s.se = true; CBApp._as = true; return o; }")
        badq = []; badb = []; badt = []; anim = []; dec = []; qplays = 0
        for lv in range(1, 13):
            pg.evaluate(f"() => {{ CBApp._t.state.q.clr = {lv - 1}; CBApp._t.save(); }}")
            if scr(pg) == 'qmap': pg.locator('#cbOv [data-cb=qx]').click(); pg.wait_for_timeout(100)
            elif scr(pg) != 'menu': pg.evaluate("() => CBApp._t.menu()"); pg.wait_for_timeout(100)
            pg.locator('#cbOv .cbmenu [data-cb=quest]').click(); pg.wait_for_timeout(200)
            pg.locator(f'#cbOv .qnd[data-lv="{lv}"]').click(); pg.wait_for_timeout(120)
            pg.evaluate("() => { CBApp._sl = []; window.__src.length = 0; }")
            pg.locator('#cbOv .qpo [data-cb=qgo]').click()
            sy, en = SAY[lv - 1]
            taps, dly, kp, bl = QSPEC[lv]
            if len(taps) != len(sy): badq.append(f'Lv{lv}：タップの数 {len(taps)} ≠ セリフ {len(sy)}行')
            for i in range(len(sy)):
                pg.wait_for_function(f"() => CBApp._t.quest.scene.i === {i} && !CBApp._t.quest.scene.typing", timeout=10000)
                k = taps[i]; cont = k is not None and i > 0 and taps[i - 1] == k
                if HAVE and k is not None and not cont: pg.wait_for_function(f"() => CBApp._sl.some(e => e[0] === 'play' && e[2] === {i})", timeout=10000)
                if i == 0:
                    if HAVE:
                        pg.wait_for_function("() => CBApp._t.bgm.on", timeout=10000)
                        bg = pg.evaluate("() => CBApp._t.bgm")
                        if isinstance(bl, int): L0, L1, off = 0.25, 0.25 + bl / 44100, 0.5
                        else: L0, L1, off = bl[0] / 44100, (bl[1] / 44100 if bl[1] else bg['dur']), 0
                        if not (bg['file'] == f'cb_q_bgm{lv:02d}.mp3' and bg['loop'] and abs(bg['loop'][0] - L0) < 1e-6 and abs(bg['loop'][1] - L1) < 1e-6 and abs(bg['off'] - off) < 1e-6 and abs(bg['vol'] - (0.8 if lv == 12 else 0.45)) < 1e-9 and bg['trk'] == 'field' and bg['dur'] >= L1 - 1e-6):
                            badb.append(f'Lv{lv} {bg["file"]} {bg["loop"]} {bg["off"]} {bg["vol"]} {bg["dur"]}')
                        dec.append(pg.evaluate("() => [...document.querySelectorAll('#cbOv .qfld img')].every(i => i.complete && i.naturalWidth > 0) && document.querySelectorAll('#cbOv .qfld .qe img').length === 2"))
                    elif q(pg)['track'] != 'field': badb.append(f'Lv{lv} track {q(pg)["track"]}')
                if i >= en - 1:
                    pg.wait_for_function("() => CBApp._t.quest.scene.rv === 2", timeout=10000)
                    if i == en - 1: anim.append((lv, pg.evaluate(ANIM)))
                    pg.wait_for_timeout(950)
                L = pg.evaluate(LAY)
                if L['txt'] != sy[i] or not L['on']: bad12.append(f'Lv{lv} {i + 1}行目の文')
                if i < en - 1 and (L['op'] > 0.01 or L['telon'] or L['rv']): bad12.append(f'Lv{lv} {i + 1}行目：敵がもう見える')
                if i >= en - 1:
                    if L['op'] < 0.99 or not L['telon']: bad12.append(f'Lv{lv} {i + 1}行目：敵・テロップが見えない')
                    cov.append(max(0.0, L['hoof'] - L['top']))
                    if L['hoof'] - L['top'] > 8 or L['et'] < L['tel'] - 2 or L['bot'] > L['vh']: bad12.append(f'Lv{lv} {i + 1}行目：窓が敵にかかる（{L["hoof"] - L["top"]:.0f}px）')
                if lv == 12 and i == 2: shot(pg, 'q17_lv12_reveal')
                pg.locator('#cbOv .qfw').click()
            pg.wait_for_function("() => document.querySelector('#cbOv .qtap.on')", timeout=10000); pg.wait_for_timeout(300)
            e1 = pg.evaluate("() => [document.querySelector('#cbOv .qnm').textContent, document.querySelector('#cbOv .qsay').classList.contains('on'), CBApp._t.quest.scene.step]")
            if e1 != [pg.evaluate(f"() => CBApp._t.quest.data[{lv - 1}].n"), False, 'en']: bad12.append(f'Lv{lv} さいご {e1}')
            # 第4.210版：この エリアの 効果音（行ごと）：決めた 音 だけ・前の 行と 同じ 音は つづく・遅らせる 秒・止まらない 音／ほかの 音（タップ・magic・appear）は 鳴らない
            sl = pg.evaluate("() => CBApp._sl.slice()"); src = [x for x in pg.evaluate("() => window.__src.slice()") if x['qi'] is not None and x['qi'] >= 0 and not x['loop']]
            want_p = [(QSF(lv, k), i, dly.get(k, 0), k in kp) for i, k in enumerate(taps) if k is not None and not (i > 0 and taps[i - 1] == k)] if HAVE else []
            want_c = [(QSF(lv, k), i) for i, k in enumerate(taps) if k is not None and i > 0 and taps[i - 1] == k]
            got_p = [tuple(e[1:5]) for e in sl if e[0] == 'play']; got_c = [tuple(e[1:3]) for e in sl if e[0] == 'cont']
            if got_p != want_p or got_c != want_c: badq.append(f'Lv{lv}：鳴らした {got_p}・つづけた {got_c}（決めた {want_p}・{want_c}）')
            if len(src) != len(got_p): badq.append(f'Lv{lv}：ほかの音が鳴った（{len(src)}こ／効果音 {len(got_p)}こ）')
            for f_, i, d, _k in got_p:
                xs = [x for x in src if x['qi'] == i]
                if not xs or abs((xs[0]['when'] - xs[0]['now']) - d) > 0.05: badt.append(f'Lv{lv} タップ{i + 1}：{xs and round(xs[0]["when"] - xs[0]["now"], 3)}秒あと（{d}）')
            qplays += len(got_p)
            pg.evaluate("() => { CBApp._sl = []; }")
            pg.locator('#cbOv [data-cb=qback]').click(); pg.wait_for_timeout(250)
            if scr(pg) != 'qmap': bad12.append(f'Lv{lv}：「← マップ」でマップに戻らない（{scr(pg)}）')
            qa = pg.evaluate("() => ({ q: CBApp._t.qsnd, sl: CBApp._sl.slice(), trk: CBApp._t.quest.track })")
            if qa['q']['cur'] or qa['q']['kept'] or any(e[0] != 'cut' or e[2] != 0.15 for e in qa['sl']) or qa['trk'] != 'main': badq.append(f'Lv{lv}：「← マップ」で止まらない {qa["q"]["cur"]} {qa["q"]["kept"]} {qa["sl"]} {qa["trk"]}')
        check(not bad12, f'12エリア：1タップで1行・表の行でテロップと敵が出る（その前は見えない）・Lv12は3行目で女王 → 4行目・さいごの行のあと名前と「タップでバトル開始！」・'
                         f'窓は敵の蹄にかからない（かかっていちばん {max(cov):.0f}px）{bad12[:4]}')
        print('■ フィールドの音（第4.210版・まさちゃん 11/21〜22の音：エリアのBGM・タップの効果音）')
        check(not badq, f'12エリア：タップ（行）ごとに決めた効果音（{qplays}回）・前の行と同じ音は鳴らし直さずつづく・ほかの音（進めるタップ・magic・appear）は鳴らない・「← マップ」でぜんぶ止まる（0.15秒）・BGMはいつもの曲へ{badq[:3]}')
        if HAVE:
            check(not badb, f'12エリアのBGM：cb_q_bgm01〜12.mp3・決めたくり返しの所（前後0.5秒の形／頭から鳴らしてls〜le）・頭から鳴る・大きさ 0.45（第4.214版：Lv12だけ 0.8＝まさちゃん 11/24「Lv12のBGMの大きさあげて！」）{badb[:3]}')
            check(not badt, f'効果音の鳴る時刻：行が出たとき（Lv3の ③は0.8秒あと）{badt[:3]}')
            check(all(dec) and len(dec) == 12, f'フィールドの絵（背景・敵 2まい）は出る前に読めている（12エリア）')
        else:
            check(not badb, 'フィールドではtrackがfield（音のファイルがないビルド：鳴らないだけ）')
        bada = [(lv, a) for lv, aa in anim for a in aa if not set(a['ps']) <= {'transform', 'opacity'}]
        names = sorted(set(a['name'] for _, aa in anim for a in aa))
        check(len(anim) == 12 and not bada and all(any(a['name'] == 'qein' for a in aa) and any(a['name'] == 'qeg' for a in aa) for _, aa in anim),
              f'なめらか：敵が出るときの動きは大きさ（transform）と透明度（opacity）だけ（光ってぼやけた絵は先に作ってうすくする：qein・qeg・qdu）・フィールドのほかの動きも同じ（{names}）{bada[:2]}')
        q2 = pg.evaluate("() => { const e = document.querySelector('#cbOv .qfld .qe .q2'); return e ? getComputedStyle(e).filter : ''; }")
        check('blur' in q2 and 'brightness' in q2, f'敵の光る絵（.q2）は明るさ・ぼかしを先につけておく（{q2}）')
        # Lv12：③は 4タップ目では 止まらない・「タップで バトル開始！」で 止まる（第4.214版：前の 版は バトルでも つづいて いた）・BGM は 決戦調査の 曲
        pg.evaluate("() => { CBApp._t.state.q.clr = 11; CBApp._t.save(); CBApp._t.qApi.tkf(); }"); pg.wait_for_timeout(200)      # 切符を 満タンに（マップが 出る）
        pg.locator('#cbOv .qnd[data-lv="12"]').click(); pg.wait_for_timeout(120); pg.evaluate("() => { CBApp._sl = []; }"); pg.locator('#cbOv .qpo [data-cb=qgo]').click()
        for i in range(4):
            pg.wait_for_function(f"() => CBApp._t.quest.scene.i === {i} && !CBApp._t.quest.scene.typing", timeout=10000)
            if HAVE and i < 3: pg.wait_for_function(f"() => CBApp._sl.some(e => e[0] === 'play' && e[2] === {i})", timeout=10000)
            pg.locator('#cbOv .qfw').click()
        pg.wait_for_function("() => document.querySelector('#cbOv .qtap.on')", timeout=10000); pg.wait_for_timeout(200)
        k4 = pg.evaluate("() => CBApp._t.qsnd")
        pg.evaluate(f"() => {{ window.__qh = {json.dumps({'turns': 1, 'hands': WIN})}; CBApp._qopt = () => window.__qh; CBApp._sl = []; }}")
        pg.locator('#cbOv .qfw').click()
        pg.wait_for_function("() => CBApp._t.screen === 'game' && CBApp._t.view && CBApp._t.view.can.set", timeout=20000); idle(pg)
        k5 = pg.evaluate("() => ({ q: CBApp._t.qsnd, sl: CBApp._sl.slice(), trk: CBApp._t.quest.track })")
        if HAVE:
            check(k4['kept'] == ['cb_q_se12c.mp3'] and not k5['q']['kept'] and not k5['q']['cur'] and [e for e in k5['sl'] if e[0] == 'cut'] == [['cut', 'cb_q_se12c.mp3', 0.05]] and k5['trk'] == 'quest',
                  f'Lv12：③（19秒）は4タップ目では止まらない（まさちゃん 11/21「4タップ目は3タップ目の音消せなくして！タップしても！」）・「タップでバトル開始！」ですぐ止まる（0.05秒：まさちゃん 11/24 00:26）・BGMは決戦調査の曲 {k4["kept"]} {k5["q"]["kept"]} {k5["sl"]} {k5["trk"]}')
        else:
            check(k5['trk'] == 'quest' and not k5['q']['kept'], 'Lv12：バトル開始 → BGMは決戦調査の曲（音のファイルがないビルド）')
        pg.evaluate("() => { CBApp._sl = []; }")
        pg.locator('#cbOv .cbtop [data-cb=quit]').click(); pg.wait_for_timeout(80); pg.locator('#cbOv .cbmod [data-cb=quitgo]').click(); pg.wait_for_timeout(300)
        if scr(pg) != 'qmap': pg.locator('#cbOv .cbmod [data-cb=qmapgo]').click(); pg.wait_for_timeout(200)
        k6 = pg.evaluate("() => ({ q: CBApp._t.qsnd, sl: CBApp._sl.slice(), trk: CBApp._t.quest.track })")
        check(scr(pg) == 'qmap' and not k6['q']['kept'] and not k6['q']['cur'] and k6['trk'] == 'main' and not [e for e in k6['sl'] if e[0] == 'play'], f'やめる → マップ：フィールドの効果音は鳴っていない・BGMはいつもの曲 {k6["sl"]} {k6["trk"]}')
        # 第4.214版（まさちゃん 11/24 00:26「カードバトル、タップ早く押して、バトルに入ってからも、3タップ目の効果音が入ってしまっているから、全部確認してそういったことが起きないようにして！」）
        #   12 エリア ぜんぶで、タップを 速く 押して バトルに 入る（0.04秒 ごと・0.2秒 ごと）→ バトルに 入ってから：
        #     ・フィールドの 効果音が 新しく 鳴りはじめない（遅らせた 音＝Lv3 の ③ も）・0.5秒 あとには 1つも 鳴って いない（タップで 止まらない 音＝Lv12 の ③ も）
        #   見方：音の 出口（AudioBufferSourceNode）を 見はって、フィールドで 鳴らした 音が「鳴って いて・つながって いて・音量が 0 で ない」かを 0.05秒 ごとに 見る
        print('■ 早押し：バトルに入ってからはフィールドの効果音は鳴らない（第4.214版・まさちゃん 11/24 00:26）')
        if HAVE:
            pg.evaluate("""() => { if (window.__probe) return; window.__probe = 1; window.__fld = [];
              const P = AudioBufferSourceNode.prototype, st = P.start, sp = P.stop, cn = AudioNode.prototype.connect, dc = AudioNode.prototype.disconnect;
              AudioNode.prototype.connect = function (d) { if (this instanceof AudioBufferSourceNode && d instanceof GainNode) this.__g = d; return cn.apply(this, arguments); };
              AudioNode.prototype.disconnect = function () { if (this instanceof AudioBufferSourceNode) this.__off = true; return dc.apply(this, arguments); };
              P.start = function (when) { const T = window.CBApp && CBApp._t, Q = T && T.quest.scene; this.__when = Math.max(when || 0, this.context.currentTime); window.__ac = this.context;
                if (!this.loop && T && T.screen === 'qf' && Q && Q.i >= 0 && Q.step !== 'go') window.__fld.push(this);
                this.addEventListener('ended', () => { this.__end = true; }); return st.apply(this, arguments); };
              P.stop = function (when) { this.__stop = Math.max(when || 0, this.context.currentTime); return sp.apply(this, arguments); };
              window.__aud = () => window.__fld.filter(s => { const n = s.context.currentTime, g = s.__g ? s.__g.gain.value : 1; return !s.__end && !s.__off && n >= s.__when && (s.__stop == null || n < s.__stop) && n < s.__when + s.buffer.duration && g > 0.02; })
                .map(s => ({ d: +s.buffer.duration.toFixed(2), g: +(s.__g ? s.__g.gain.value : 1).toFixed(3), when: s.__when }));
            }""")
            FAST = """async gap => {
              const T = CBApp._t, fw = document.querySelector('#cbOv .qfw'), sleep = ms => new Promise(r => setTimeout(r, ms)), ac = () => window.__ac.currentTime;
              window.__fld.length = 0; CBApp._sl = [];
              let taps = 0; while (T.screen !== 'game' && taps < 80) { fw.click(); taps += 1; if (T.screen === 'game') break; await sleep(gap); }
              const t0 = ac(), n0 = CBApp._sl.length, before = window.__aud().length, smp = [];
              for (let k = 0; k < 85; k++) { await sleep(k < 30 ? 20 : 50); const a = window.__aud(); if (a.length) smp.push({ t: +(ac() - t0).toFixed(3), a: a.map(x => ({ d: x.d, g: x.g, late: x.when > t0 + 0.001 })) }); }      // 0.6秒までは0.02秒ごと・そのあと2.75秒は0.05秒ごと
              return { taps, t0, before, made: window.__fld.length, smp, after: CBApp._sl.slice(n0), all: CBApp._sl.slice(), q: T.qsnd, scr: T.screen, trk: T.quest.track, got: window.__got ? window.__got.slice() : [] };
            }"""
            badf = []; seenf = []; ran = 0
            GAPS = (40, 200, 450, 900)      # タップの 速さ（ミリ秒 ごと）：連打・早押し・少し 早め・ふつう（Lv3 の ③〈0.8秒 あと〉が 鳴りはじめた あとに バトルに 入る）
            for gap in GAPS:
                for lv in range(1, 13):
                    pg.evaluate(f"() => {{ CBApp._t.state.q.clr = {lv - 1}; CBApp._t.save(); CBApp._t.qApi.tkf(); CBApp._t.speed(1); }}"); pg.wait_for_timeout(150)
                    if scr(pg) != 'qmap': pg.evaluate("() => { CBApp._t.menu(); }"); pg.wait_for_timeout(100); pg.locator('#cbOv .cbmenu [data-cb=quest]').click(); pg.wait_for_timeout(200)
                    pg.locator(f'#cbOv .qnd[data-lv="{lv}"]').click(); pg.wait_for_timeout(120); pg.locator('#cbOv .qpo [data-cb=qgo]').click()
                    pg.wait_for_function("() => CBApp._t.quest.scene && CBApp._t.quest.scene.i === 0 && !CBApp._t.quest.scene.typing", timeout=15000); pg.wait_for_timeout(450)      # 1行目が 出て、効果音も ほどけて いる
                    r = pg.evaluate(FAST, gap); ran += 1; pg.evaluate("() => CBApp._t.speed(0.03)")
                    late = [x for x in r['smp'] if any(a['late'] for a in x['a'])]; tail = [x for x in r['smp'] if x['t'] > 0.12]
                    plays = [e for e in r['after'] if e[0] == 'play']
                    seenf.append(f'Lv{lv}/{gap}ms：{r["made"]}こ鳴らした・バトルの時 {r["before"]}こ鳴っていた')
                    if r['scr'] != 'game' or late or tail or plays or r['q']['cur'] or r['q']['kept'] or r['trk'] != 'quest':
                        badf.append(f'Lv{lv}（{gap}msごと）：画面 {r["scr"]}・あとから鳴りはじめた {late[:2]}・0.12秒あとも鳴っている {tail[:2]}・鳴らした {plays}・のこり {r["q"]["cur"]} {r["q"]["kept"]}・{r["trk"]}')
                    idle(pg)
                    pg.locator('#cbOv .cbtop [data-cb=quit]').click(); pg.wait_for_timeout(80); pg.locator('#cbOv .cbmod [data-cb=quitgo]').click(); pg.wait_for_timeout(250)
                    if scr(pg) != 'qmap' and pg.locator('#cbOv .cbmod [data-cb=qmapgo]').count(): pg.locator('#cbOv .cbmod [data-cb=qmapgo]').click(); pg.wait_for_timeout(200)
            check(not badf and ran == 12 * len(GAPS), f'12エリア × 4つの速さ（0.04秒・0.2秒・0.45秒・0.9秒ごとにタップ）：バトルに入ってからフィールドの効果音は新しく鳴りはじめない・0.12秒あとには1つも鳴っていない（{len(seenf)}回）{badf[:4]}')
            l3 = [x for x in seenf if x.startswith('Lv3/')] + [x for x in seenf if x.startswith('Lv12/')]
            print('     ' + '／'.join(l3))
            # 音の 読みこみが おそい とき（はじめて 入る エリア・重い とき）：効果音が ほどける 前に バトルに 入った → あとから ほどけても 鳴らさない（12 エリア）
            pg.evaluate("""() => { if (window.__slowOn) return; window.__slowOn = 1; window.__got = []; const of = window.fetch;
              window.fetch = function (u) { const a = arguments, me = this; if (!window.__slow || !/cb_q_se\\d\\d[abc]\\.mp3/.test(String(u))) return of.apply(me, a);
                return new Promise(r => setTimeout(r, window.__slow)).then(() => of.apply(me, a)).then(x => { window.__got.push([String(u).split('/').pop(), window.__ac ? +window.__ac.currentTime.toFixed(3) : 0]); return x; }); }; }""")
            bads = []; rans = 0; lates = []
            for lv in range(1, 13):
                pg.evaluate(f"() => {{ CBApp._t.state.q.clr = {lv - 1}; CBApp._t.save(); CBApp._t.qApi.tkf(); CBApp._t.speed(1); window.__slow = 3200; window.__got.length = 0; }}"); pg.wait_for_timeout(150)
                if scr(pg) != 'qmap': pg.evaluate("() => { CBApp._t.menu(); }"); pg.wait_for_timeout(100); pg.locator('#cbOv .cbmenu [data-cb=quest]').click(); pg.wait_for_timeout(200)
                pg.locator(f'#cbOv .qnd[data-lv="{lv}"]').click(); pg.wait_for_timeout(120); pg.locator('#cbOv .qpo [data-cb=qgo]').click()
                pg.wait_for_function("() => CBApp._t.quest.scene && CBApp._t.quest.scene.i === 0", timeout=15000)      # 1行目が 出た すぐ（効果音は まだ とどいて いない）
                r = pg.evaluate(FAST, 40); rans += 1; pg.evaluate("() => { CBApp._t.speed(0.03); window.__slow = 0; }")
                plays = [e for e in r['all'] if e[0] == 'play']; lt = [g for g in r['got'] if g[1] > r['t0']]
                lates.append(len(lt))
                if r['scr'] != 'game' or r['smp'] or plays or r['made'] or r['q']['cur'] or r['q']['kept'] or r['trk'] != 'quest' or not lt:
                    bads.append(f'Lv{lv}：画面 {r["scr"]}・鳴っている {r["smp"][:2]}・鳴らした {plays}・作った音 {r["made"]}・のこり {r["q"]["cur"]} {r["q"]["kept"]}・{r["trk"]}・バトルのあとにとどいた音 {lt}')
                idle(pg)
                pg.locator('#cbOv .cbtop [data-cb=quit]').click(); pg.wait_for_timeout(80); pg.locator('#cbOv .cbmod [data-cb=quitgo]').click(); pg.wait_for_timeout(250)
                if scr(pg) != 'qmap' and pg.locator('#cbOv .cbmod [data-cb=qmapgo]').count(): pg.locator('#cbOv .cbmod [data-cb=qmapgo]').click(); pg.wait_for_timeout(200)
            check(not bads and rans == 12, f'音の読みこみがおそいとき（効果音がとどく前に連打でバトルへ）：あとからとどいても1つも鳴らさない（12エリア・バトルのあとにとどいた音 {lates}）{bads[:3]}')
            pg.evaluate("() => { CBApp._t.speed(0.03); CBApp._sl = []; }")
        else:
            print('  （音のファイルがないビルド：とばす）')
        # アプリが うしろへ → 効果音は 止まる（もどっても 鳴らし直さない）／効果音 オフ → 鳴らさない（読まない）／BGM オフ → フィールドの BGM も 鳴らない
        pg.evaluate("() => { CBApp._t.state.q.clr = 5; CBApp._t.save(); CBApp._sl = []; }")
        pg.locator('#cbOv [data-cb=qx]').click(); pg.wait_for_timeout(100); pg.locator('#cbOv .cbmenu [data-cb=quest]').click(); pg.wait_for_timeout(200)
        pg.locator('#cbOv .qnd[data-lv="6"]').click(); pg.wait_for_timeout(120); pg.locator('#cbOv .qpo [data-cb=qgo]').click()
        pg.wait_for_function("() => CBApp._t.quest.scene.i === 0 && !CBApp._t.quest.scene.typing", timeout=10000)
        if HAVE: pg.wait_for_function("() => CBApp._sl.some(e => e[0] === 'play' && e[2] === 0)", timeout=10000)
        pg.evaluate(HID, True); pg.wait_for_timeout(150)
        h1 = pg.evaluate("() => ({ q: CBApp._t.qsnd, sl: CBApp._sl.slice(), on: CBApp._t.bgm.on })")
        pg.evaluate(HID, False); pg.wait_for_timeout(400)
        h2 = pg.evaluate("() => ({ q: CBApp._t.qsnd, n: CBApp._sl.filter(e => e[0] === 'play').length })")
        check(not h1['q']['cur'] and not h1['on'] and (not HAVE or ['cut', 'cb_q_se06a.mp3', 0.05] in h1['sl']) and not h2['q']['cur'] and h2['n'] == (1 if HAVE else 0),
              f'アプリがうしろへ：フィールドの効果音とBGMは止まる・もどっても効果音は鳴らし直さない {h1["sl"]}')
        pg.locator('#cbOv [data-cb=qback]').click(); pg.wait_for_timeout(250)
        pg.evaluate("() => { CBApp._t.state.se = false; CBApp._t.state.q.clr = 1; CBApp._t.save(); CBApp._sl = []; window.__src.length = 0; }")
        pg.locator('#cbOv .qnd[data-lv="2"]').click(); pg.wait_for_timeout(120); pg.locator('#cbOv .qpo [data-cb=qgo]').click()
        for i in range(2):
            pg.wait_for_function(f"() => CBApp._t.quest.scene.i === {i} && !CBApp._t.quest.scene.typing", timeout=10000); pg.wait_for_timeout(300)
            pg.locator('#cbOv .qfw').click()
        pg.wait_for_timeout(300)
        o1 = pg.evaluate("() => ({ q: CBApp._t.qsnd, sl: CBApp._sl.slice(), n: window.__src.filter(x => x.qi !== null && x.qi >= 0 && !x.loop).length, bgm: CBApp._t.bgm.on })")
        check(not o1['sl'] and o1['n'] == 0 and not [f for f in o1['q']['have'] if f.startswith('cb_q_se02')] and (o1['bgm'] or not HAVE), f'効果音オフ：フィールドの効果音は鳴らない（読みもしない）・BGMは鳴る {o1["sl"]}')
        pg.locator('#cbOv [data-cb=qback]').click(); pg.wait_for_timeout(250)
        pg.evaluate("() => { CBApp._t.state.se = true; CBApp._t.state.bgm = false; CBApp._t.save(); }")
        pg.locator('#cbOv .qnd[data-lv="2"]').click(); pg.wait_for_timeout(120); pg.locator('#cbOv .qpo [data-cb=qgo]').click()
        pg.wait_for_function("() => CBApp._t.quest.scene.i === 0 && !CBApp._t.quest.scene.typing", timeout=10000); pg.wait_for_timeout(400)
        o2 = pg.evaluate("() => ({ on: CBApp._t.bgm.on, want: CBApp._t.bgm.want, trk: CBApp._t.quest.track })")
        check(not o2['on'] and not o2['want'] and o2['trk'] == 'field', f'BGMオフ：フィールドのBGMも鳴らない {o2}')
        pg.locator('#cbOv [data-cb=qback]').click(); pg.wait_for_timeout(250)
        pg.evaluate("o => { const s = CBApp._t.state; s.bgm = o.bgm; s.se = o.se; CBApp._as = o.as; CBApp._sl = null; CBApp._t.save(); }", sv0)
        pg.evaluate("() => { CBApp._t.state.q.clr = 0; CBApp._t.save(); }")
        if scr(pg) == 'qmap': pg.locator('#cbOv [data-cb=qx]').click(); pg.wait_for_timeout(100)
        pg.evaluate("() => { const T = CBApp._t; if (T.screen !== 'menu') T.menu(); }"); pg.wait_for_timeout(100)

        print('■ セリフの字は動かない・窓の高さはかわらない（第4.208版・まさちゃん 11/20 01:42「決戦調査のセリフが、文字の段が変わる時に、文字がガタガタ段が変わってるから！おかしくならないように改善して！」・'
              '第4.214版・11/24 00:00「セリフの文字が、戻ったり、行が変わる時にカタカタしたり枠の大きさが変わったりする！」＝書いてくれた 21このタップぜんぶ）')
        # 第4.214版：行 ぜんぶを はじめに 1つの テキストで 置いて、中身は かえない（＝折り返しは かわらない）。見える 所（clip-path）だけ 広がる。
        #   見る もの：字を 出して いる 間、p の 中身が 1回も 書きかわらない・字の 場所が 動かない・窓の 高さと 上の はしが 同じ・見えて いるのは はじめの n 字 だけ（切りぬきの 右の はし＝n 字目の 右）・おわったら 切りぬき なし
        WATCH = """() => new Promise(res => {
          const p = document.querySelector('#cbOv .qsay p'), box = document.querySelector('#cbOv .qsay'), S = () => CBApp._t.quest.scene;
          let muts = 0; const mo = new MutationObserver(l => { muts += l.length; }); mo.observe(p, { childList: true, characterData: true, subtree: true });
          const tn = p.firstChild, full = p.textContent, N = full.length, q0 = p.getBoundingClientRect();
          const at = k => { const r = document.createRange(); r.setStart(tn, k); r.setEnd(tn, k + 1); const b = r.getBoundingClientRect(), q = p.getBoundingClientRect(); return [b.left - q.left, b.top - q.top, b.right - q.left, b.bottom - q.top]; };      // pの左上から（窓が出る動きのとちゅうでも同じ）
          const pos0 = []; for (let k = 0; k < N; k++) pos0.push(at(k));
          const h0 = q0.height, b0 = box.getBoundingClientRect().top, bh0 = box.getBoundingClientRect().height; const bad = []; let seen = 0, steps = 0;
          const tick = () => {
            const s = S(), n = s.shown, cp = getComputedStyle(p).clipPath;
            if (p.childNodes.length !== 1 || p.firstChild !== tn || p.textContent !== full) bad.push('中身がかわった');
            if (Math.abs(p.getBoundingClientRect().height - h0) > 0.01 || Math.abs(box.getBoundingClientRect().height - bh0) > 0.01) bad.push('高さ ' + h0 + '→' + p.getBoundingClientRect().height);
            if (n > 0 && n < N) {
              steps += 1; seen = Math.max(seen, n);
              const m = cp.match(/-?[0-9.]+px/g);
              if (!cp.startsWith('polygon') || !m) bad.push('切りぬき ' + cp);
              else {
                const v = m.map(parseFloat), six = v.length === 12, x = six ? v[6] : v[2], yTop = six ? v[7] : v[1], yBot = six ? v[9] : v[5], c = pos0[n - 1], d = pos0[n];
                if (Math.abs(x - c[2]) > 1.01) bad.push(n + '字目の右 ' + c[2].toFixed(1) + ' ≠ 切りぬき ' + x);
                if (!(yTop <= c[1] + 1 && yBot >= c[3] - 1)) bad.push(n + '字目の行が切りぬきに入っていない');
                if (d[1] < c[3] - 2 && d[0] < x - 1) bad.push((n + 1) + '字目（まだ）が見える');                 // 同じ行の次の字は切りぬきの右
                if (d[1] >= c[3] - 2 && d[1] < yBot - 1) bad.push((n + 1) + '字目（次の行・まだ）が見える');      // 次の行の字は切りぬきの下
              }
            }
            if (s.typing) return setTimeout(tick, 5);
            mo.disconnect();
            const moved = []; for (let k = 0; k < N; k++) { const f = at(k); if (Math.abs(f[0] - pos0[k][0]) > 0.01 || Math.abs(f[1] - pos0[k][1]) > 0.01) moved.push(k); }
            const lines = new Set(pos0.map(v => Math.round(v[1]))).size;
            res({ n: N, seen, steps, muts, moved, bad: bad.slice(0, 4), h0, h1: p.getBoundingClientRect().height, b0, b1: box.getBoundingClientRect().top, lines, end: getComputedStyle(p).clipPath, shown: S().shown, one: p.childNodes.length === 1 && p.firstChild.nodeType === 3 });
          };
          tick();
        })"""
        MASA = ((3, 1), (3, 2), (4, 1), (6, 0), (6, 2), (7, 0), (7, 1), (7, 2), (8, 2), (9, 0), (9, 2), (10, 1), (10, 2), (11, 0), (11, 1), (11, 2), (12, 1), (12, 2))      # まさちゃんが 書いて くれた Lv・タップ（0 から）＋ 下で Lv5 の 3行目・Lv12 の 4行目
        bad_w = []; seen_w = []; multi = 0
        by_lv = {}
        for lv, li in MASA + ((5, 2), (12, 3), (1, 1)): by_lv.setdefault(lv, []).append(li)
        for lv in sorted(by_lv):
            want = sorted(by_lv[lv])
            pg.evaluate(f"() => {{ CBApp._t.state.q.clr = {lv - 1}; CBApp._t.save(); CBApp._t.speed({1 if 0 in want else 0.03}); }}")      # 1行目を 見る ときは はじめから ふつうの 速さ（1字 34ミリ秒）
            if scr(pg) == 'qmap': pg.locator('#cbOv [data-cb=qx]').click(); pg.wait_for_timeout(100)
            elif scr(pg) != 'menu': pg.evaluate("() => CBApp._t.menu()"); pg.wait_for_timeout(100)
            pg.locator('#cbOv .cbmenu [data-cb=quest]').click(); pg.wait_for_timeout(200)
            pg.locator(f'#cbOv .qnd[data-lv="{lv}"]').click(); pg.wait_for_timeout(120); pg.locator('#cbOv .qpo [data-cb=qgo]').click()
            cur = -1                                                    # ぜんぶ 出おわった 行
            for i in want:
                while cur < i - 1:                                      # 見ない 行は 速く 進める
                    if cur >= 0: pg.locator('#cbOv .qfw').click()
                    pg.wait_for_function(f"() => CBApp._t.quest.scene.i === {cur + 1} && !CBApp._t.quest.scene.typing", timeout=10000); cur += 1
                if i == 0:
                    pg.wait_for_function("() => CBApp._t.quest.scene.i === 0", timeout=10000)
                else:
                    pg.evaluate("() => CBApp._t.speed(1)"); pg.wait_for_timeout(420)      # この 行は 字を ふつうの 速さで（1字 34ミリ秒）・窓が 出る 動きが おわって から
                    pg.locator('#cbOv .qfw').click()
                    pg.wait_for_function(f"() => CBApp._t.quest.scene.i === {i}", timeout=10000)
                w = pg.evaluate(WATCH); pg.evaluate("() => CBApp._t.speed(0.03)"); cur = i
                seen_w.append(f'Lv{lv}-{i + 1}：{w["lines"]}段'); multi += w['lines'] >= 2
                if (w['moved'] or w['muts'] or w['bad'] or abs(w['h0'] - w['h1']) > 0.01 or (i > 0 and abs(w['b0'] - w['b1']) > 0.01) or w['end'] != 'none' or w['shown'] != w['n'] or not w['one']      # 1行目は 窓が 下から 出て くる 動きの とちゅう（上の はしは 見ない）
                        or w['steps'] < 3 or w['seen'] < w['n'] * 0.5):
                    bad_w.append(f"Lv{lv} {i + 1}行目：動いた字 {w['moved'][:6]}・書きかえ {w['muts']}回・{w['bad']}・高さ {w['h0']:.1f}→{w['h1']:.1f}・窓 {w['b0']:.1f}→{w['b1']:.1f}・おわり {w['end']}・見た {w['seen']}/{w['n']}字（{w['steps']}回）")
            pg.evaluate("() => CBApp._t.menu()"); pg.wait_for_timeout(150)
        check(not bad_w and len(seen_w) == 21 and multi >= 15, f'セリフの字は出た場所から動かない（中身を1回も書きかえない・行はふえない）・窓の高さははじめからさいごまで同じ・見えるのは出た字だけ（{"・".join(seen_w)}）{bad_w[:3]}')
        # 画面の 幅が かわった（たて・横）とき：字の 場所を はかり直す（出た 字の 数は そのまま）
        pg.evaluate("() => { CBApp._t.state.q.clr = 11; CBApp._t.save(); CBApp._t.speed(0.03); }")
        pg.locator('#cbOv .cbmenu [data-cb=quest]').click(); pg.wait_for_timeout(200)
        pg.locator('#cbOv .qnd[data-lv="12"]').click(); pg.wait_for_timeout(120); pg.locator('#cbOv .qpo [data-cb=qgo]').click()
        for i in range(2):
            pg.wait_for_function(f"() => CBApp._t.quest.scene.i === {i} && !CBApp._t.quest.scene.typing", timeout=10000)
            if i == 1: pg.evaluate("() => CBApp._t.speed(6)"); pg.wait_for_timeout(300)
            pg.locator('#cbOv .qfw').click()
        pg.wait_for_function("() => CBApp._t.quest.scene.i === 2 && CBApp._t.quest.scene.shown >= 6", timeout=10000)
        RS = """() => { const p = document.querySelector('#cbOv .qsay p'), S = CBApp._t.quest.scene, n = S.shown, r = document.createRange(); r.setStart(p.firstChild, n - 1); r.setEnd(p.firstChild, n);
          const b = r.getBoundingClientRect(), q = p.getBoundingClientRect(), m = getComputedStyle(p).clipPath.match(/-?[0-9.]+px/g).map(parseFloat); return { n, right: b.right - q.left, x: m.length === 12 ? m[6] : m[2], w: q.width, typing: S.typing }; }"""
        r0 = pg.evaluate(RS)
        vp0 = pg.viewport_size; pg.set_viewport_size({'width': 700, 'height': 390}); pg.wait_for_timeout(250)
        r1 = pg.evaluate(RS)
        pg.set_viewport_size(vp0); pg.wait_for_timeout(250)
        r2 = pg.evaluate(RS)
        check(abs(r0['x'] - r0['right']) <= 1.01 and abs(r1['x'] - r1['right']) <= 1.01 and abs(r2['x'] - r2['right']) <= 1.01 and r1['w'] > r0['w'] + 100 and r0['typing'] and r2['typing'],
              f'画面の幅がかわっても、見える所は出た字に合う（幅 {r0["w"]:.0f} → {r1["w"]:.0f} → {r2["w"]:.0f}・切りぬきの右 {r0["x"]:.1f}／{r1["x"]:.1f}／{r2["x"]:.1f}）')
        pg.evaluate("() => { CBApp._t.speed(0.03); CBApp._t.menu(); }"); pg.wait_for_timeout(150)
        pg.evaluate("() => { CBApp._t.state.q.clr = 0; CBApp._t.save(); }")

        print('■ あそび方・エラー')
        pg.locator('#cbOv .cbmenu [data-cb=help]').click(); pg.wait_for_timeout(200)
        hl = pg.evaluate("() => document.querySelector('#cbOv .cbhelp').textContent")      # 第4.225版：「そのほか」は 開いて 読む（閉じて いても 中の 字は ある）
        check('⚔️ 決戦調査' in hl and 'Lv12 6連勝 250枚' in hl and '毎月1日にリセット' in hl and '同じ戦をやり直し' in hl, '遊び方に「⚔️ 決戦調査」（連勝・コイン・同点・リセット）')
        check('決戦宝石' in hl and '⚔️ 決戦調査いつも使える！1つの調査（連勝が続く間）で5つを1回ずつ' in hl and '2人とも1試合で5つを1回ずつ' in hl and '幻影のアメジスト幻の馬トークン' in hl and '三峰の翡翠7トークン3頭分' in hl and '手札が6枚以下' in hl and 'そのターンだけ' in hl, '第4.197版：遊び方に「決戦宝石」（決戦調査はいつも・1つの調査で5つ 1回ずつ・友達との対戦は1試合で5つ・宝石とトークン・使えるとき・そのターンだけ）（第4.225版：絵の説明書の形）')
        hi = pg.evaluate("() => { const h = document.querySelector('#cbOv .cbhelp'), li = [...h.querySelectorAll('li')].find(e => e.textContent.trim().indexOf('調査隊切符') === 0), i = li && li.querySelector('img.tki'); return { emo: /[💎🎫]/u.test(h.textContent), first: !!(li && li.firstElementChild === i), src: i && i.getAttribute('src'), ok: !!i && i.complete && i.naturalWidth > 0, gh: [...h.querySelectorAll('h4')].map(e => e.textContent).filter(x => x.indexOf('決戦宝石') >= 0) }; }")
        check(not hi['emo'] and hi['first'] and hi['src'] == 'cb_q_tk.webp' and (hi['ok'] or not HAVE) and hi['gh'] == ['決戦宝石'], f'第4.205版：遊び方に 💎・🎫 はない（見出しは「決戦宝石」）・調査隊切符の行の頭は切符の絵 {hi}')
        check(not errs, f'画面のエラーなし {errs[:3]}')
        ctx.close()

        print('■ 調査隊切符（第4.203版・まさちゃん 01:42「調査隊切符」〜 01:53「調査隊切符ゲージの配置」：3分で1枚たまる・はじめ 15枚・0枚は行けない／第4.204版 09:35：挑戦1回に1枚・連勝中は使わない・負けたら1枚／第4.207版 11/20 00:44：8分で1枚／第4.208版 01:42：30分で1枚たまる）')
        src = open(os.path.join(W, 'cb', 'cb_app.js'), encoding='utf8').read()
        mq = re.search(r'const QTG = \{ cut: \[([^\]]+)\], right: ([\d.]+), mid: ([\d.]+), ar: ([\d.]+) \}', src)
        CUT = [float(x) for x in mq.group(1).split(',')]; QR, QM, QAR = (float(mq.group(i)) for i in (2, 3, 4))
        cg = re.search(r'#cbOv \.qtg\{[^}]*aspect-ratio:([\d.]+)', src); cn = re.search(r'#cbOv \.qtg \.n\{[^}]*right:([\d.]+)%;top:([\d.]+)%', src)
        check(len(CUT) == 16 and CUT[0] == 0 and CUT[-1] == 100 and all(x < y for x, y in zip(CUT, CUT[1:])) and float(cg.group(1)) == QAR and abs(float(cn.group(1)) - QR) < 0.01 and abs(float(cn.group(2)) - QM) < 0.01,
              f'ゲージの決まり（QTG）：こまの切れ目 16こ（0〜100%）・CSSのたて横（{cg.group(1)}）と枚数の字の場所（右 {cn.group(1)}%・上 {cn.group(2)}%）がQTGと同じ')
        if HAVE:
            from PIL import Image
            import numpy as np
            fa = np.asarray(Image.open(os.path.join(CBA, 'cb_q_tgf.webp')).convert('RGBA'))[..., 3].astype(int); gi = Image.open(os.path.join(CBA, 'cb_q_tg.webp')); FW = fa.shape[1]
            gap = [int(fa[:, max(0, int(c / 100 * FW) - 2):int(c / 100 * FW) + 3].max()) for c in CUT[1:-1]]
            box = [int((fa[:, int(np.ceil(CUT[i] / 100 * FW)):int(CUT[i + 1] / 100 * FW)] > 128).sum()) for i in range(15)]
            check(max(gap) <= 8 and min(box) > 600 and gi.size == (fa.shape[1], fa.shape[0]) and abs(gi.size[0] / gi.size[1] / QAR - 1) < 0.005,
                  f'絵：うめたこま（cb_q_tgf.webp）は切れ目ではすき通し（{max(gap)}）・こま 15こぜんぶ金（いちばん少ないこまで{min(box)}px）・ゲージ（cb_q_tg.webp）と同じ大きさ {gi.size}')
            if os.path.isfile(os.path.join(CBA, 'src', 'cb_quest_ticket_gauge.png')):
                import cb_ticket_art
                c = cb_ticket_art.css()
                check(c['cut'] == CUT and c['right'] == QR and c['mid'] == QM and c['ar'] == QAR, f'QTGはまさちゃんのゲージの絵から出した数（kisekae/cb_ticket_art.py css）と同じ')
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2 if SHOT else 1, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE)
        pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(5200)
        open_cb(pg); pg.evaluate("() => { CBApp._t.load(); CBApp._t.menu(); }"); pg.wait_for_timeout(200)
        T0 = '2026-11-18T12:00:00'      # open_cb の CBApp._now（window.__now が ない とき）
        TM = lambda t: pg.evaluate("t => { window.__now = t; CBApp._t.qtPaint(); }", t)      # 時計を すすめる（テスト用の CBApp._now）→ すぐ 書き直す（ふだんは 1秒 ごと）
        MSOF = lambda t: pg.evaluate("t => new Date(t).getTime()", t)
        TK = lambda: pg.evaluate("() => CBApp._t.qt")
        TKIMG = "s => { const i = document.querySelector(s); if (!i) return null; const r = i.getBoundingClientRect(); return { src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0, h: r.height, w: r.width, first: i.parentElement.firstElementChild === i && i.parentElement.firstChild === i }; }"      # 第4.205版：字の 横の 切符の 絵
        pg.locator('#cbOv .cbmenu [data-cb=quest]').click(); pg.wait_for_timeout(300)
        g = tkg(pg)
        check(g['vis'] and g['n'] == '15' and g['hide'] == 0 and g['rc'] == '' and TK()['n'] == 15 and '調査隊切符 15／15枚' in g['aria'], f'はじめは15枚：マップの上のゲージに「15」・こま 15こぜんぶ金・「次の1枚まで」は出ない {[g["n"], g["hide"], g["rc"]]}')
        check(abs(g['g'][2] - g['m'][2]) <= 1 and abs(g['g'][0] - g['m'][0]) <= 1 and 4 <= g['m'][1] - g['g'][1] - g['g'][3] <= 8 and g['g'][1] >= g['mst'] - 1,
              f'ゲージはマップのすぐ上（まさちゃんの配置の絵：マップと同じ幅 {g["g"][2]:.0f}／{g["m"][2]:.0f}px・あいだ{g["m"][1] - g["g"][1] - g["g"][3]:.1f}px・上の文と重ならない）')
        check(abs(g['g'][3] - g['g'][2] / QAR) <= 1 and g['g'][0] >= 0 and g['g'][0] + g['g'][2] <= g['iw'] and g['m'][1] + g['m'][3] <= g['ih'], f'ゲージのたて横は絵のまま（{g["g"][2]:.0f}×{g["g"][3]:.1f}）・ゲージもマップも画面の中')
        nx, ny = g['g'][0] + g['g'][2] * (1 - QR / 100), g['g'][1] + g['g'][3] * QM / 100
        check(abs(g['num'][0] - nx) <= 2 and abs(g['num'][1] - ny) <= 3 and g['num'][2] >= 12, f'枚数の字は絵の中の「0」があった所（右のはし {g["num"][0]:.1f}／{nx:.1f}・たてのまん中 {g["num"][1]:.1f}／{ny:.1f}・字の高さ {g["num"][2]:.0f}px）')
        if HAVE: check(g['img'] == [True, True], 'ゲージの絵（cb_q_tg.webp・うめたこま cb_q_tgf.webp）が出る')
        shot(pg, 'tk01_map15')
        pg.locator('#cbOv .qnd[data-lv="1"]').click(); pg.wait_for_timeout(250)
        o = pop(pg)
        check(o and '挑戦に調査隊切符 1枚（今 15枚）' in o['t'] and '連勝中は使わないよ' in o['t'] and o['inside'] and pg.locator('#cbOv .qpo [data-cb=qgo]').is_enabled(), f'エリアのふきだしに「挑戦に調査隊切符 1枚（今 15枚）連勝中は使わないよ」・「決戦調査に行く」は押せる {o and o["t"]!r}')
        tq = pg.evaluate(TKIMG, '#cbOv .qpo .qpotk img.tki')
        check(tq and tq['src'] == 'cb_q_tk.webp' and (tq['ok'] or not HAVE) and 15 <= tq['h'] <= 24 and 1.9 <= tq['w'] / tq['h'] <= 2.8 and tq['first'], f'第4.205版：ふきだしの切符は切符の絵（🎫 ではない）・字の高さに合わせた大きさ {tq}')
        shot(pg, 'tk02_pop15')
        pg.locator('#cbOv .qpo [data-cb=qpx]').click(); pg.wait_for_timeout(80)
        go_field(pg, 1, fill=False); use(pg, WIN, fill=False)
        check(TK()['n'] == 15, '「決戦調査に行く」・セリフの間はまだ使わない（15枚のまま）')
        said(pg); pg.locator('#cbOv .qfw').click()
        pg.wait_for_function("() => CBApp._t.screen === 'game'", timeout=20000)
        tq = pg.evaluate(TKIMG, '#cbOv .cbtoast img.tki')
        check(tq and tq['src'] == 'cb_q_tk.webp' and tq['first'] and '調査隊切符を1枚使ったよ' in pg.locator('#cbOv .cbtoast').inner_text(), f'第4.205版：知らせ「調査隊切符を1枚使ったよ」の頭も切符の絵 {tq}')
        battle(pg, WIN, '7')
        t1 = TK()
        check(t1['n'] == 14 and t1['at'] == MSOF(T0) and t1['left'] == 1800000 and any('調査隊切符を1枚使ったよ\n（のこり 14枚）' in x for x in said(pg)),
              f'バトル開始で1枚使う：14枚・満タンから使ったのでそこから30分数える・「調査隊切符を1枚使ったよ（のこり 14枚）」 {t1}')
        pg.wait_for_function("() => document.querySelector('#cbOv .qget.on') && document.querySelector('#cbOv .qget .n').textContent === '10'", timeout=10000); pg.wait_for_timeout(300)
        check(TK()['n'] == 14, '討伐（勝利の演出）では使わない')
        pg.locator('#cbOv .cbmod [data-cb=qmapgo]').click(); pg.wait_for_timeout(400)
        g = tkg(pg)
        check(g['n'] == '14' and abs(g['hide'] - (100 - CUT[14])) < 0.01 and g['rc'] == '次の1枚まで30:00' and '14／15枚・次の1枚まで30:00' in g['aria'], f'マップ：ゲージ「14」・こま 14こ金（右の1こは空き）・「次の1枚まで30:00」 {[g["n"], g["hide"], g["rc"]]}')
        shot(pg, 'tk03_map14')
        TM('2026-11-18T12:29:59'); g = tkg(pg)
        check(g['n'] == '14' and g['rc'] == '次の1枚まで0:01', f'29分59秒あと：まだ14枚・「次の1枚まで0:01」 {g["rc"]!r}')
        TM('2026-11-18T12:30:00'); g = tkg(pg)
        check(g['n'] == '15' and g['hide'] == 0 and g['rc'] == '' and TK()['n'] == 15, '30分で1枚たまる → 15枚（満タン：「次の1枚まで」は消える）')
        # 第4.204版（まさちゃん 09:35「1試合1枚だけど、連続勝利中は使わないになってる？ クエストが変わったら1枚使うし、負けたら1枚使う！ クエスト変わったらは、例えばLv3からLv4に移動したらってことね！」）
        pg.evaluate("() => { CBApp._t.state.q.clr = 2; CBApp._t.save(); }"); pg.locator('#cbOv [data-cb=qx]').click(); pg.wait_for_timeout(100)
        pg.locator('#cbOv .cbmenu [data-cb=quest]').click(); pg.wait_for_timeout(250)
        go_field(pg, 3, fill=False); use(pg, WIN, fill=False); said(pg); pg.locator('#cbOv .qfw').click()
        battle(pg, WIN, '7')
        t = mod_text(pg); t1 = TK()
        check(t1['n'] == 14 and t1['at'] == MSOF('2026-11-18T12:30:00') and any('調査隊切符を1枚使ったよ\n（のこり 14枚）' in x for x in said(pg)) and '調査隊切符のこり 14枚' in t and '連勝中は使わないよ' in t,
              f'レベル3に挑戦：1戦目のはじめに1枚（14枚）・1勝の窓に「調査隊切符のこり 14枚（連勝中は使わないよ）」')
        nb = pg.locator('#cbOv .cbmod [data-cb=qnext]')
        check(nb.is_enabled() and nb.get_attribute('data-qt') is None and nb.inner_text().strip() == '第2戦へ', f'「第2戦へ」は切符のいらないボタン {nb.inner_text()!r}')
        tq = pg.evaluate(TKIMG, '#cbOv .cbmod .qtl img.tki'); gl = pg.locator('#cbOv .cbmod .qgl').inner_text()
        check(tq and tq['src'] == 'cb_q_tk.webp' and (tq['ok'] or not HAVE) and tq['first'] and 15 <= tq['h'] <= 26 and '💎' not in t and '🎫' not in t and gl.startswith('決戦宝石のこり'),
              f'第4.205版：あいだの窓：切符の行の頭は切符の絵・決戦宝石の行に 💎 はない {tq} {gl!r}')
        shot(pg, 'tk04_between14')
        use(pg, DRAW, fill=False); said(pg); next_fight(pg)
        check(TK()['n'] == 14 and not any('調査隊切符' in x for x in said(pg)), '連勝中：「第2戦へ」では使わない（14枚のまま・知らせもない）')
        battle(pg, DRAW, 'm')
        t = mod_text(pg)
        check('同点！' in t and '調査隊切符のこり 14枚' in t and '連勝中は使わないよ' in t and pg.locator('#cbOv .cbmod [data-cb=qnext]').get_attribute('data-qt') is None, '同点の窓：のこり 14枚（連勝中は使わないよ）・「第2戦をやり直す」も切符なし')
        use(pg, WIN, fill=False); said(pg); next_fight(pg)
        check(TK()['n'] == 14 and not any('調査隊切符' in x for x in said(pg)), '同点の「第2戦をやり直す」でも使わない（14枚）')
        battle(pg, WIN, '7')
        use(pg, WIN, fill=False); said(pg); next_fight(pg)
        check(TK()['n'] == 14 and not any('調査隊切符' in x for x in said(pg)), '「第3戦へ」でも使わない（14枚）')
        battle(pg, WIN, '7')
        pg.wait_for_function("() => document.querySelector('#cbOv .qget.on') && document.querySelector('#cbOv .qget .n').textContent === '30'", timeout=10000); pg.wait_for_timeout(300)
        check(TK()['n'] == 14 and st(pg)['q']['clr'] == 3, 'レベル3を3連勝で討伐：使った切符は挑戦の1枚だけ（14枚）')
        pg.locator('#cbOv .cbmod [data-cb=qmapgo]').click(); pg.wait_for_timeout(400)
        pg.locator('#cbOv .qnd[data-lv="4"]').click(); pg.wait_for_timeout(250)
        o = pop(pg)
        check(o and '挑戦に調査隊切符 1枚（今 14枚）' in o['t'] and o['inside'], f'レベル4のふきだし：「挑戦に調査隊切符 1枚（今 14枚）」 {o and o["t"]!r}')
        pg.locator('#cbOv .qpo [data-cb=qpx]').click(); pg.wait_for_timeout(80)
        go_field(pg, 4, fill=False); use(pg, LOSE, fill=False); said(pg); pg.locator('#cbOv .qfw').click()
        battle(pg, LOSE, 'k')
        check(TK()['n'] == 13 and any('調査隊切符を1枚使ったよ\n（のこり 13枚）' in x for x in said(pg)), 'レベル3 → レベル4（クエストがかわった）：挑戦で1枚（13枚）')
        t = mod_text(pg); rb = pg.locator('#cbOv .cbmod [data-cb=qretry]')
        check('調査失敗…' in t and '調査隊切符のこり 13枚' in t and 'もう一度挑戦は1枚' in t and rb.is_enabled() and rb.get_attribute('data-qt') == '1', '負けの窓：のこり 13枚（もう一度挑戦は1枚）')
        shot(pg, 'tk05_lose13')
        use(pg, WIN, fill=False); said(pg); rb.click()
        pg.wait_for_function("() => CBApp._t.view && CBApp._t.view.phase !== 'end'", timeout=20000); idle(pg)
        check(TK()['n'] == 12 and any('調査隊切符を1枚使ったよ\n（のこり 12枚）' in x for x in said(pg)) and q(pg)['run']['won'] == 0, '負けて「もう一度挑戦」：1枚（12枚）・1戦目から')
        battle(pg, WIN, '7')
        pg.evaluate("t => { const T = CBApp._t; T.state.qt = { n: 0, at: t }; T.save(); T.qtPaint(); }", MSOF('2026-11-18T12:30:00'))
        nb = pg.locator('#cbOv .cbmod [data-cb=qnext]')
        check(nb.is_enabled() and nb.inner_text().strip() == '第2戦へ' and '調査隊切符のこり 0枚' in mod_text(pg), f'0枚でも連勝中は「第2戦へ」を押せる {nb.inner_text()!r}')
        shot(pg, 'tk06_between0')
        use(pg, LOSE, fill=False); said(pg); next_fight(pg)
        check(TK()['n'] == 0 and q(pg)['run']['won'] == 1 and not any('調査隊切符' in x for x in said(pg)), '0枚で「第2戦へ」：切符なしで進む（0枚のまま）')
        battle(pg, LOSE, 'k')
        rb = pg.locator('#cbOv .cbmod [data-cb=qretry]')
        check(rb.is_disabled() and '切符がたまるまであと30:00' in rb.inner_text() and '調査隊切符のこり 0枚' in mod_text(pg), f'0枚で負け：「もう一度挑戦」は押せない・「切符がたまるまであと30:00」 {rb.inner_text()!r}')
        shot(pg, 'tk07_lose0')
        said(pg); pg.evaluate("() => { const b = document.querySelector('#cbOv .cbmod [data-cb=qretry]'); b.disabled = false; b.click(); }"); pg.wait_for_timeout(150)      # 第4.212版：押せる ように して すぐ 押す（1秒ごとの 書き直しが 先に 来ると、また 押せなく なって 待ちつづける ことが あった）
        check(TK()['n'] == 0 and q(pg)['run']['won'] == 1 and rb.is_disabled() and '調査失敗…' in mod_text(pg) and any('切符がたまるまであと30:00' in x for x in said(pg)), '（もし押せても）0枚ならやり直さない（結果の窓のまま）・「切符がたまるまであと30:00」')
        TM('2026-11-18T12:59:59')
        check(rb.is_disabled() and 'あと0:01' in rb.inner_text(), '29分59秒あと：まだ押せない（あと0:01）')
        TM('2026-11-18T13:00:00')
        check(rb.is_enabled() and rb.inner_text().strip() == 'もう一度挑戦' and '調査隊切符のこり 1枚' in mod_text(pg), f'30分たって1枚 → 押せる（「あと」は消える・のこり 1枚）{rb.inner_text()!r}')
        use(pg, WIN, fill=False); said(pg); rb.click()
        pg.wait_for_function("() => CBApp._t.view && CBApp._t.view.phase !== 'end'", timeout=20000); idle(pg)
        t1 = TK()
        check(t1['n'] == 0 and t1['at'] == MSOF('2026-11-18T13:00:00') and hp(pg)['w'] > 99 and any('のこり 0枚' in x for x in said(pg)), f'「もう一度挑戦」で1枚（0枚）・HP満タン {t1}')
        battle(pg, WIN, '7')
        pg.locator('#cbOv .cbmod [data-cb=qmapgo]').click(); pg.wait_for_timeout(400)
        g = tkg(pg)
        check(scr(pg) == 'qmap' and g['n'] == '0' and abs(g['hide'] - 100) < 0.01 and g['rc'] == '次の1枚まで30:00', f'マップ：ゲージ「0」・こまはぜんぶ空き・「次の1枚まで30:00」 {[g["n"], g["hide"], g["rc"]]}')
        shot(pg, 'tk08_map0')
        pg.locator('#cbOv .qnd[data-lv="4"]').click(); pg.wait_for_timeout(250)
        o = pop(pg); gb = pg.locator('#cbOv .qpo [data-cb=qgo]')
        check(o and '（今 0枚）' in o['t'] and o['inside'] and gb.is_disabled() and '切符がたまるまであと30:00' in gb.inner_text(), f'0枚：ふきだしの「決戦調査に行く」は押せない（切符がたまるまであと30:00）{o and o["t"]!r}')
        shot(pg, 'tk08b_pop0')
        pg.evaluate("() => { const b = document.querySelector('#cbOv .qpo [data-cb=qgo]'); b.disabled = false; b.click(); }"); pg.wait_for_timeout(250)      # 第4.212版：同じ（すぐ 押す）
        t = mod_text(pg)
        check(scr(pg) == 'qmap' and '切符が足りないよ…' in t and '調査隊切符 0／15枚' in t and '次の1枚まであと30:00' in t, f'（もし押せても）0枚なら行けない：切符の窓「切符が足りないよ…」 {t!r}')
        if HAVE: check(pg.evaluate("() => { const i = document.querySelector('#cbOv .cbmod.cbqtk .tk'); return !!i && i.complete && i.naturalWidth > 0; }"), '切符の窓に切符の絵（cb_q_tk.webp）')
        shot(pg, 'tk09_lack')
        pg.locator('#cbOv .cbmod [data-cb=modx]').click(); pg.wait_for_timeout(150)
        if pg.locator('#cbOv .qpo [data-cb=qpx]').count(): pg.locator('#cbOv .qpo [data-cb=qpx]').click(); pg.wait_for_timeout(80)
        pg.locator('#cbOv .qtg').click(); pg.wait_for_timeout(200)
        t = mod_text(pg)
        check('切符が足りないよ' not in t and '調査隊切符 0／15枚' in t and '挑戦するとき 1枚' in t and '連勝中は使わない' in t and '30分で1枚' in t and '15枚まで' in t and '次の1枚まであと30:00' in t, f'ゲージをタップ → 切符の窓（枚数・挑戦するとき 1枚・連勝中は使わない・30分で1枚・15枚まで・次の1枚まで）{t!r}')
        TM('2026-11-18T13:29:30')
        check('次の1枚まであと0:30' in mod_text(pg), '窓を開いたまま時間がたつと書きかわる（あと0:30）')
        shot(pg, 'tk10_modal')
        pg.locator('#cbOv .cbmod [data-cb=modx]').click(); pg.wait_for_timeout(150)
        TM('2026-11-18T14:30:00'); g = tkg(pg); t1 = TK()
        check(g['n'] == '3' and abs(g['hide'] - (100 - CUT[3])) < 0.01 and g['rc'] == '次の1枚まで30:00' and t1['at'] == MSOF('2026-11-18T14:30:00'), f'90分たつと3枚（こま 3こ金）・次の1枚まで30:00 {[g["n"], g["hide"], g["rc"]]}')
        shot(pg, 'tk11_map3')
        TM('2026-11-18T21:00:00'); g = tkg(pg); t1 = TK()
        check(g['n'] == '15' and g['rc'] == '' and t1['n'] == 15 and t1['left'] == 0, '長くたっても15枚まで（満タン）')
        pg.locator('#cbOv .qtg').click(); pg.wait_for_timeout(200)
        check('満タン！（15枚）' in mod_text(pg) and '調査隊切符 15／15枚' in mod_text(pg), '満タンのときの窓：「満タン！（15枚）」')
        pg.locator('#cbOv .cbmod [data-cb=modx]').click(); pg.wait_for_timeout(150)
        pg.evaluate("t => { const T = CBApp._t; T.state.qt = { n: 7, at: t }; T.save(); T.load(); }", MSOF('2026-11-18T21:00:00'))
        check(st(pg)['qt'] == {'n': 7, 'at': MSOF('2026-11-18T21:00:00')}, '枚数と時刻はおぼえる（読み直しても7枚）')
        pg.evaluate("() => { const s = JSON.parse(localStorage.getItem('tengel.cb')); s.qt = { n: 99.7, at: 5 }; localStorage.setItem('tengel.cb', JSON.stringify(s)); CBApp._t.load(); }")
        check(st(pg)['qt'] == {'n': 15, 'at': 5}, 'おかしな枚数はなおす（99.7 → 15）')
        q0 = pg.evaluate("() => { const s = JSON.parse(localStorage.getItem('tengel.cb')); s.qt = { n: 'x', at: 1 }; localStorage.setItem('tengel.cb', JSON.stringify(s)); CBApp._t.load(); return CBApp._t.state.qt; }")      # 読み直した すぐ あと（1秒 ごとの 書き直しより 前）
        check(q0 is None and TK()['n'] == 15, f'読めない記録はすてる → 15枚から{q0}')
        pg.evaluate("t => { const T = CBApp._t; T.state.qt = { n: 5, at: t }; T.save(); }", MSOF('2026-11-18T22:00:00'))
        t1 = TK()
        check(t1['n'] == 5 and t1['at'] == MSOF('2026-11-18T21:00:00') and t1['left'] == 1800000, f'時刻がもどっていたら（ふつうはない：時計の番人）その時から数え直す・枚数はそのまま {t1}')
        check(not errs, f'画面のエラーなし {errs[:3]}')
        ctx.close()

        print('■ 小さい画面（iPhone SE：375×647）')
        ctx = b.new_context(viewport={'width': 375, 'height': 647}, device_scale_factor=2 if SHOT else 1, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE)
        pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(5200)
        open_cb(pg); pg.evaluate("() => { CBApp._t.load(); CBApp._t.menu(); }"); pg.wait_for_timeout(200)
        mb = pg.evaluate("() => { const r = [...document.querySelectorAll('#cbOv .cbmenu .cbb')].map(e => e.getBoundingClientRect()); return [Math.min(...r.map(x => x.top)), Math.max(...r.map(x => x.bottom)), innerHeight]; }")
        check(mb[0] >= 0 and mb[1] <= mb[2], f'SE：メニューのボタンがぜんぶ画面に入る（{mb[0]:.0f}〜{mb[1]:.0f} ／ {mb[2]}）')
        shot(pg, 'se0_menu')
        pg.locator('#cbOv .cbmenu [data-cb=quest]').click(); pg.wait_for_timeout(300)
        mp = pg.evaluate("() => { const r = document.querySelector('#cbOv .qmap').getBoundingClientRect(), f = document.querySelector('#cbOv .qmft').getBoundingClientRect(); return [r.top, r.bottom, r.width, f.bottom, innerHeight]; }")
        check(mp[0] >= 40 and mp[3] <= mp[4] + 1 and mp[2] > 280, f'SE：マップ（幅 {mp[2]:.0f}px）と下の行が画面に入る')
        g = tkg(pg)
        check(abs(g['g'][2] - g['m'][2]) <= 1 and 4 <= g['m'][1] - g['g'][1] - g['g'][3] <= 8 and g['g'][1] >= g['mst'] - 1 and g['n'] == '15', f'SE：調査隊切符のゲージもマップのすぐ上（幅 {g["g"][2]:.0f}px・あいだ{g["m"][1] - g["g"][1] - g["g"][3]:.1f}px）')
        shot(pg, 'se1_map')
        go_field(pg, 1); pg.wait_for_timeout(700)      # 名前と「タップで バトル開始！」が 出おわる まで（CSS の 動きは 本当の 時間）
        g = pg.evaluate("() => { const t = document.querySelector('#cbOv .qtel').getBoundingClientRect(), e = document.querySelector('#cbOv .qfld .qe').getBoundingClientRect(), n = document.querySelector('#cbOv .qnm').getBoundingClientRect(), p = document.querySelector('#cbOv .qtap').getBoundingClientRect(); return [t.bottom, e.top, e.left, e.right, n.top, n.bottom, p.top, p.bottom, innerWidth, innerHeight]; }")
        check(g[0] <= g[1] + 40 and g[2] >= -1 and g[3] <= g[8] + 1 and g[5] <= g[6] and g[7] <= g[9], f'SE：テロップ・敵・名前・「タップでバトル開始！」が重ならずに画面の中 {[round(x) for x in g]}')
        shot(pg, 'se2_enemy')
        use(pg, WIN); pg.locator('#cbOv .qfw').click()
        pg.wait_for_function("() => CBApp._t.screen === 'game' && CBApp._t.view && CBApp._t.view.can.set", timeout=20000); idle(pg)
        tb = pg.evaluate("() => { const q = document.querySelector('#cbOv .qhp').getBoundingClientRect(), a = document.querySelector('#cbOv .cbtop [data-cb=quit]').getBoundingClientRect(), h = document.querySelector('#cbOv .cbtop [data-cb=help]').getBoundingClientRect(), c = document.querySelector('#cbOv .cbhand .cbc').getBoundingClientRect(); return [a.right, q.left, q.right, h.left, q.height, c.width, c.bottom, innerHeight]; }")
        check(tb[0] <= tb[1] and tb[2] <= tb[3] and tb[4] >= 60 and tb[5] >= 44 and tb[6] <= tb[7], f'SE：上のやめる・ゲージ・？が重ならない（ゲージ高さ {tb[4]:.0f}px）・手札のカード幅 {tb[5]:.0f}px')
        shot(pg, 'se3_battle')
        battle(pg, WIN, '7')
        pg.wait_for_function("() => document.querySelector('#cbOv .qg2.on')", timeout=10000)
        v = pg.evaluate("() => { const b = document.querySelector('#cbOv .cbmod [data-cb=qmapgo]').getBoundingClientRect(), h = document.querySelector('#cbOv .qv h3').getBoundingClientRect(), e = document.querySelector('#cbOv .qv .en').getBoundingClientRect(); return [e.top, h.top, b.bottom, innerHeight]; }")
        check(v[0] >= -20 and v[2] <= v[3], f'SE：勝利の画面の「マップへ」が画面に入る {[round(x) for x in v]}')
        shot(pg, 'se4_victory')
        pg.locator('#cbOv .cbmod [data-cb=qmapgo]').click(); pg.wait_for_timeout(300)
        pg.evaluate("() => { CBApp._t.state.q.clr = 11; CBApp._t.save(); }"); pg.locator('#cbOv [data-cb=qx]').click(); pg.wait_for_timeout(100)
        pg.locator('#cbOv .cbmenu [data-cb=quest]').click(); pg.wait_for_timeout(200)
        pg.locator('#cbOv .qnd[data-lv="12"]').click(); pg.wait_for_timeout(120); pg.locator('#cbOv .qpo [data-cb=qgo]').click()
        for i in range(3):
            pg.wait_for_function(f"() => CBApp._t.quest.scene.i === {i} && !CBApp._t.quest.scene.typing", timeout=10000)
            if i < 2: pg.locator('#cbOv .qfw').click()
        pg.wait_for_function("() => CBApp._t.quest.scene.rv === 2", timeout=10000); pg.wait_for_timeout(950)
        L = pg.evaluate("""() => { const b = document.querySelector('#cbOv .qsay').getBoundingClientRect(), e = document.querySelector('#cbOv .qfld .qe').getBoundingClientRect(), t = document.querySelector('#cbOv .qtel .bd').getBoundingClientRect();
          return [b.top, b.bottom, e.top + e.height / 1.42, e.height, e.top, t.bottom, innerHeight]; }""")
        check(L[1] <= L[6] and (L[2] - L[0]) / L[3] <= 0.14 and L[4] >= L[5] - 2, f'SE：いちばん長いセリフ（Lv12の3行目・{len(SAY[11][0][2])}字）でも窓は画面の中・敵にかかるのは足もとだけ（敵の高さの{max(0, L[2] - L[0]) / L[3] * 100:.0f}%）・テロップと敵は重ならない')
        shot(pg, 'se5_lv12_reveal')
        check(not errs, f'SE：画面のエラーなし {errs[:3]}')
        ctx.close()

        print('■ テスト版の道具（右上の 🧪）・App Store版には出ない')
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE)
        pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(APP.replace('/APP/', '/TST/')); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(5200)
        open_cb(pg); pg.evaluate("() => { CBApp._think = null; }"); pg.locator('#cbOv .cbmenu [data-cb=quest]').click(); pg.wait_for_timeout(200)      # コンピュータは いつもの 速さで 考える
        check(pg.locator('#cbOv .qtt').is_visible(), 'テスト版：マップの右上に「🧪」')
        pg.locator('#cbOv .qtt').click(); pg.wait_for_timeout(100)
        pg.locator('#cbOv [data-cb=tstq][data-t=qclr]').click(); pg.wait_for_timeout(150)
        check(st(pg)['q']['clr'] == 1, '🧪「次のエリアを討伐済みに」')
        pg.locator('#cbOv .qtt').click(); pg.locator('#cbOv [data-cb=tstq][data-t=qt0]').click(); pg.wait_for_timeout(150)
        check(st(pg)['qt']['n'] == 0 and tkg(pg)['n'] == '0', '🧪「調査隊切符を0枚に」（ゲージも0）')
        pg.locator('#cbOv .qtt').click(); pg.locator('#cbOv [data-cb=tstq][data-t=qtf]').click(); pg.wait_for_timeout(150)
        check(st(pg)['qt']['n'] == 15 and tkg(pg)['n'] == '15', '🧪「調査隊切符を15枚に」（ゲージも15）')
        pg.locator('#cbOv .qtt').click(); pg.locator('#cbOv [data-cb=tstq][data-t=qez]').click(); pg.wait_for_timeout(150)
        go_field(pg, 2); pg.locator('#cbOv .qfw').click()
        pg.wait_for_function("() => CBApp._t.screen === 'game' && CBApp._t.view && CBApp._t.view.can.set", timeout=20000); idle(pg)
        v = pg.evaluate("() => [CBApp._t.view.turns, CBApp._t.view.my.hand.map(c => c.k).sort().join('')]")
        check(v[0] == 1 and v[1] == ''.join(sorted('k112233')), f'🧪「1ターンで勝てる手札」：1ターン・あなたは神様馬・1・2・3 {v}')
        # 第4.230版：ミッションの 画面の テスト版の 道具「コンピュータの 連勝を 3に・5に・6に（ポイント）」＝ 1勝で 400P・800P・300P を 試せる
        pg.evaluate("() => CBApp._t.menu()"); pg.wait_for_timeout(200); pg.locator('#cbOv .cbmenu [data-cb=ms]').click(); pg.wait_for_timeout(300)
        mp = [pg.locator(f'#cbOv [data-cb=tstm][data-t={t}]').count() for t in ('mp3', 'mp5', 'mp6')]
        pg.locator('#cbOv [data-cb=tstm][data-t=mp3]').click(); pg.wait_for_timeout(200); c3 = st(pg)['cps']
        pg.locator('#cbOv [data-cb=tstm][data-t=mp6]').click(); pg.wait_for_timeout(200); c6 = st(pg)['cps']
        check(mp == [1, 1, 1] and c3 == 3 and c6 == 6, f'🧪 ミッションの画面：「コンピュータの連勝を3に・5に・6に（ポイント）」（3 → {c3}・6 → {c6}）')
        ctx.close()
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE)
        pg = ctx.new_page()
        pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(5200)
        open_cb(pg); pg.locator('#cbOv .cbmenu [data-cb=quest]').click(); pg.wait_for_timeout(200)
        check(not pg.locator('#cbOv .qtt').is_visible() and 'qHtml' not in pg.evaluate("() => typeof window.CBTest === 'undefined' ? '' : Object.keys(window.CBTest).join()"), 'App Store版：「🧪」は出ない（道具も入っていない）')
        ctx.close()
        b.close()
finally:
    srv.terminate()
    shutil.rmtree(SRV, ignore_errors=True)
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
