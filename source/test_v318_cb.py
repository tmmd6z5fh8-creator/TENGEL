# 第4.318版のテスト（カードバトル）：勝負が 決まった ターンの おわりに「効果を 使う？」の 窓が 一瞬 出ない
#   python3 test_v318_cb.py            SHOTS=<フォルダ> で 決着の ときの 写真
#   まさちゃん 2026/12/22 20:01「あとカードバトルで、勝利ターンで次に効果を使う意味がないのに、一瞬効果を使うか判定が出る時があるから確認して直して！」
#   わけ：効果タイムの 答え（使わない／使う）で その ターンが 終わり、そのまま 対戦も 終わる とき（決着・さいごの ターン）、「おわり」（end）の 所の 書き直し（render）が
#     前の 答えの とちゅう（mode＝eff）の ままで 走って、もう 答えた 窓を もう一度 出して いた。決着の 帯（1.5秒）・決戦調査の「ダメージ！／討伐！」の 帯の 間、見えて いた。
#     勝った ときも 負けた ときも・5 も 4 も 同じ。→ おわりの 書き直しの 前に とちゅうの 形を もどす（keepMode）・おわった 形では 聞かない（askInfo）
import json, os, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
from toys_for_test import open_toys
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails, errs = [], []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
SRV = os.path.join(W, 'srv_v318cb'); PORT = 8919; APP = f'http://localhost:{PORT}/APP/'
SHOT = os.environ.get('SHOTS') or ''
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
env0 = {k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}
if not os.environ.get('SKIP_BUILD'): subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(env0, TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); page = open(pth, encoding='utf8').read()
assert "window.__NATIVE = location.protocol === 'tengel:';" in page
open(pth, 'w', encoding='utf8').write(page.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
FAKE = re.search(r'\nFAKE = """(.*?)"""', rd('test_cb.py'), re.S).group(1)

# 出た 窓を ぜんぶ 覚える：聞く 窓（cbask）・結果の 窓（cbend）・帯（cbban）。同じ 間に 2回 かわっても 分かる ように 記録の 1つずつで 見る（attributeOldValue）
LOG = """() => { window.__log = []; const m = document.querySelector('#cbOv .cbmod'), b = document.querySelector('#cbOv .cbban'), g = document.querySelector('#cbOv .cbmsg'), t0 = performance.now();
  const add = (k, t) => window.__log.push([k, String(t || '').replace(/\\s+/g, ' ').trim(), Math.round(performance.now() - t0)]);
  let askOn = false;
  new MutationObserver(() => { const on = m.classList.contains('on') && m.classList.contains('cbask'); if (on && !askOn) add('ask', (m.querySelector('.askq b') || {}).textContent); askOn = on;
    if (m.classList.contains('cbend')) add('end', (m.querySelector('h3') || {}).textContent); }).observe(m, { attributes: true, childList: true });
  let bl = ''; new MutationObserver(() => { const s = b.classList.contains('on') ? b.textContent : ''; if (s && s !== bl) add('ban', s); bl = s; }).observe(b, { attributes: true, childList: true, subtree: true, characterData: true });
  let gl = ''; new MutationObserver(() => { const s = g.textContent; if (s && s !== gl) add('msg', s); gl = s; }).observe(g, { childList: true, characterData: true, subtree: true });
}"""
TAKE = "() => window.__log.splice(0)"


def idle(pg, t=30000):
    pg.wait_for_function("() => window.CBApp && CBApp._t.idle", timeout=t); pg.wait_for_timeout(60)


def start(pg, h0, h1, turns=3):
    pg.evaluate("""([h0, h1, tn]) => { CBApp._think = () => 1e9; CBApp._opt = { hands: [h0.split(''), h1.split('')], turns: tn, full: false }; }""", [h0, h1, turns])
    if pg.evaluate("() => CBApp._t.screen") != 'menu': pg.evaluate("() => CBApp._t.menu()")
    pg.locator('#cbOv .cbmenu [data-cb=cpu]').click(); idle(pg)


def opp(pg, k):
    r = pg.evaluate("""k => { const m = CBApp._t.match, S = m._.state(), c = S.p[1].hand.find(x => x.k === String(k)); return m._.apply(1, { t: 'set', u: c ? c.u : -1 }); }""", k)
    assert r['ok'], r; idle(pg)


def set_(pg, k, wait=True):
    pg.locator(f'#cbOv .cbhand .cbc[data-ck="{k}"]').first.click(); pg.wait_for_timeout(80)
    pg.locator('#cbOv .cbmod [data-cb=set]').click()
    if wait: idle(pg)


def ends(pg):
    """結果の 窓が 出る まで 待つ"""
    pg.wait_for_function("() => document.querySelector('#cbOv .cbmod.cbend')", timeout=30000)


print('■ ① コード')
ca = rd('cb/cb_app.js')
end = ca[ca.index("} else if (x.e === 'end') {"):]; end = end[:end.index('await endShow(x);')]
check('V = v; keepMode(); render();' in end, "cb_app.js：対戦の おわり（end）の 書き直しの 前に 聞いて いる とちゅうの 形を もどす（keepMode）")
check("if (!v || ended || !match || v.phase === 'end') return null;" in ca, "cb_app.js：おわった 形（phase 'end'）では 聞く 窓を 出さない（askInfo）")

srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
try:
    with sync_playwright() as p:
        br = p.chromium.launch()
        ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE)
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        pg.goto(APP); pg.wait_for_timeout(1500)
        for _ in range(40):
            g = pg.locator('#gate')
            if not g.count() or g.evaluate('e => e.hidden'): break
            if pg.locator('#gateGo').count():
                try: pg.locator('#gateGo').click(timeout=3000)
                except Exception: pass
            pg.wait_for_timeout(150)
        pg.wait_for_timeout(700)
        open_toys(pg, ('cb',)); pg.locator('#cbFab .fabi').click()
        pg.wait_for_function("() => !!window.CBApp && !!document.querySelector('#cbOv.on')", timeout=30000)
        # 本物の 速さの 1/4 で 動かす（一瞬でも 記録に のこる ように 止めない）・聞く 窓は すぐ 押せる
        pg.evaluate("() => { CBApp._t.speed(0.25); CBApp._guard = 0; CBApp._limit = 0; }"); pg.wait_for_timeout(150)
        pg.evaluate(LOG)

        # 5・4 の 効果を「使わない」で 答えた ターンで 決着（3ターン・2勝で 決着）。勝ち・負けの 両方
        #   強さ：1＞2＞…＞7。1ターン目は 1 と 7（逆転勝利は 出ない 組）→ 2ターン目に 5（か 4）を 出して 効果を 聞かれる → 使わない → 決着
        for name, my, his, seq, want in (
            ('5 を 使わない → 勝って 決着', '15432', '76432', (('1', '7'), ('5', '6')), 'あなたの勝ち！'),
            ('5 を 使わない → 負けて 決着', '75632', '14322', (('7', '1'), ('5', '3')), 'あなたの負け…'),
            ('4 を 使わない → 勝って 決着', '14632', '76522', (('1', '7'), ('4', '6')), 'あなたの勝ち！'),
        ):
            print(f'■ ② {name}')
            start(pg, my, his)
            pg.evaluate(TAKE)
            (m1, h1), (m2, h2) = seq
            set_(pg, m1); opp(pg, h1)
            t = pg.evaluate("() => [CBApp._t.view.turn, CBApp._t.view.my.wins, CBApp._t.view.op.wins]")
            check(t in ([2, 1, 0], [2, 0, 1]), f'1ターン目の あと（{t}）')
            set_(pg, m2, wait=False)
            r = pg.evaluate("""k => { const m = CBApp._t.match, S = m._.state(), c = S.p[1].hand.find(x => x.k === String(k)); return m._.apply(1, { t: 'set', u: c ? c.u : -1 }); }""", h2)
            assert r['ok'], r
            pg.wait_for_selector('#cbOv .cbmod.cbask', timeout=20000); pg.wait_for_timeout(80)
            q = pg.evaluate("() => document.querySelector('#cbOv .cbmod.cbask .askq b').textContent")
            check(q == f'{m2}の効果を使う？', f'効果タイム：「{q}」を 聞く（はじめの 1回は 出る）')
            lg0 = pg.evaluate(TAKE)
            pg.locator('#cbOv .cbmod.cbask [data-cb=effno]').click()
            ends(pg); pg.wait_for_timeout(300)
            lg = pg.evaluate(TAKE)
            asks = [x for x in lg if x[0] == 'ask']; bans = [x[1] for x in lg if x[0] == 'ban']; en = [x[1] for x in lg if x[0] == 'end']
            msgs = [x[1] for x in lg if x[0] == 'msg' and ('効果を使う' in x[1] or '効果タイム' in x[1] or '捨てるカード' in x[1])]
            print('    ', '帯', bans, '／結果', en[:1], '／聞く 窓', asks, '／下の 字', msgs)
            check(any('決着！' in b for b in bans) and en and en[0] == want, f'2ターン目で 決着 → 「{want}」（決着の 帯 → 結果の 窓）')
            check(not asks, f'答えた あと、決着の 帯の 間に「○の効果を使う？」の 窓が もう一度 出ない（出た 回数 {len(asks)}）')
            check(not msgs, f'下の 字・ボタンも 効果の 聞き直しに ならない（{msgs[:2]}）')

        print('■ ③ さいごの ターン（1ターンの 対戦）・決着の 帯が ない とき')
        start(pg, '15432', '76432', turns=1); pg.evaluate(TAKE)
        set_(pg, '5', wait=False)
        pg.evaluate("""() => { const m = CBApp._t.match, S = m._.state(), c = S.p[1].hand.find(x => x.k === '6'); return m._.apply(1, { t: 'set', u: c.u }); }""")
        pg.wait_for_selector('#cbOv .cbmod.cbask', timeout=20000); pg.wait_for_timeout(80); pg.evaluate(TAKE)
        if SHOT:
            os.makedirs(SHOT, exist_ok=True); pg.screenshot(path=os.path.join(SHOT, 'v318cb_ask.png'))
        pg.locator('#cbOv .cbmod.cbask [data-cb=effno]').click(); ends(pg); pg.wait_for_timeout(300)
        lg = pg.evaluate(TAKE); asks = [x for x in lg if x[0] == 'ask']
        check(not asks and [x[1] for x in lg if x[0] == 'end'][:1] == ['あなたの勝ち！'], f'さいごの ターンで 勝った ときも もう一度 聞かない（{asks}）')

        print('■ ④ ふつうの とき（対戦が 続く）は 前の まま 聞く')
        start(pg, '1543276', '7643215', turns=5); pg.evaluate(TAKE)      # 5 の 効果は 使った あとの 手札が のこりの ターンに 足りる とき だけ → 手札 7枚
        set_(pg, '5', wait=False)
        pg.evaluate("""() => { const m = CBApp._t.match, S = m._.state(), c = S.p[1].hand.find(x => x.k === '6'); return m._.apply(1, { t: 'set', u: c.u }); }""")
        pg.wait_for_selector('#cbOv .cbmod.cbask', timeout=20000); pg.wait_for_timeout(80)
        pg.locator('#cbOv .cbmod.cbask [data-cb=effno]').click(); idle(pg)
        t = pg.evaluate("() => [CBApp._t.view.turn, CBApp._t.view.phase, CBApp._t.view.my.wins]")
        lg = pg.evaluate(TAKE); asks = [x[1] for x in lg if x[0] == 'ask']
        check(t == [2, 'set', 1] and asks == ['5の効果を使う？'], f'対戦が 続く ときは 1回だけ 聞いて、次の ターンへ（{t}・{asks}）')
        # 神様馬で 勝った 次の ターン：いつもどおり 効果を 聞く
        start(pg, 'k5432', '76431', turns=5); pg.evaluate(TAKE)
        set_(pg, 'k'); opp(pg, '7')
        q = pg.evaluate("() => { const a = document.querySelector('#cbOv .cbmod.cbask .askq b'); return a ? a.textContent : null; }")
        check(q == '神様馬の効果を使う？' and pg.evaluate("() => CBApp._t.view.turn") == 2, f'神様馬で 勝った 次の ターン：効果を 聞く（{q}）')
        pg.locator('#cbOv .cbmod.cbask [data-cb=kskip]').click(); idle(pg)

        print('■ ⑤ 神様馬で 勝って 決着：次の ターンが ない ので 効果を 聞かない')
        start(pg, '1k432', '76532'); set_(pg, '1'); opp(pg, '7'); pg.evaluate(TAKE)
        set_(pg, 'k', wait=False)
        pg.evaluate("""() => { const m = CBApp._t.match, S = m._.state(), c = S.p[1].hand.find(x => x.k === '6'); return m._.apply(1, { t: 'set', u: c.u }); }""")
        ends(pg); pg.wait_for_timeout(300)
        lg = pg.evaluate(TAKE); asks = [x for x in lg if x[0] == 'ask']; en = [x[1] for x in lg if x[0] == 'end']
        check(not asks and en[:1] == ['あなたの勝ち！'] and not any('の効果' in x[1] for x in lg if x[0] == 'ban'), f'神様馬で 勝って 決着 → 効果の 帯も 窓も 出ない（{asks}・{[x[1] for x in lg if x[0] == "ban"]}）')
        br.close()
finally:
    srv.terminate()
    shutil.rmtree(SRV, ignore_errors=True)

check(not errs, f'ページの エラー なし（{errs[:2]}）')
print()
print('NG' if fails else 'ぜんぶ OK', f'（{len(fails)} NG）' if fails else '')
sys.exit(1 if fails else 0)
