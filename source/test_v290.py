# 第4.290版の テスト（まさちゃん 2026/12/15）
#   ① 14:52「テンゲルカードバトル、の4の効果、手札とフィールドの交換なのに、表示が山札からになってる！ 他にもそういった間違えが無いか確認して！改善して！」
#      → 前の 効果の ふきだし（5 の「山札から1枚セットしたよ」）が 4 の 効果の 札と 行に 重なって まざって 読めた・交換する 番の 場の カードの 札が「山札から」の まま だった。
#        画面の 確かめは test_cb.py（■ 効果タイム：4・■ 4は一番あと・■ 4の効果で交換して5を出したら5の効果）。ここは コードの 確かめ
#   ② 15:02「あと、バトルコイン増幅チケットが決戦調査の時も使えるようにして！ 使えないのは、友達バトルと通信対戦の時ね！」
#      → 決戦調査に 行く 前に 聞く（今月 まだ 討伐して いない エリア だけ）・討伐の コインを ×5／×2・負けても へらない・もう一度挑戦でも のこる
#   ③ 15:14「赤丸のキャラクターの色が変だから綺麗に直して！」（思い出フィギュア ① ロイヤルポニー の 茶色い 子・白い 子）
#      → kisekae/fig/fig_pony.py（手元の ios/fig_assets と 前の 絵 /home/claude/work/fig290/bak_v4d が ある とき だけ 見る）
#   python3 test_v290.py [code|fig]   （code＝コードの 確かめ だけ・fig＝フィギュア だけ）
import os, re, sys, json
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, W)
ONLY = sys.argv[1] if len(sys.argv) > 1 else ''
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


A = open('cb/cb_app.js', encoding='utf-8').read()
print('■ code ① 4 の 効果の 見え方')
us = A[A.index('async function useShow(x)'):][:600]
check('toastOff();' in us, 'useShow：新しい 効果の 札が 出たら 前の ふきだしを 消す（toastOff）')
check("const msgUnder = on =>" in A and "toastEl.classList.add('on'); msgUnder(true);" in A and "#cbOv .cbmsg.und{opacity:0}" in A,
      'ふきだしが 出て いる 間は 下の ことばの 行を 見せない（und：字が まざらない）')
check("swapTurn(mine) ? (mine ? '交換する' : '交換中')" in A and "sw ? '交換でセット'" in A, '場の カードの 札：交換する 番＝「交換する」（自分）・「交換中」（相手）／交換した カード＝「交換でセット」')
check("tagTo(x.me ? 'op' : 'my', x.me ? '交換中' : '交換する')" in A, '4 の 効果の 札が 出る とき すぐ 交換する 番の 札に')
check("swapU[sd] = x.me ? x.u : (v && v.op.set ? v.op.set.u : null);" in A and "const sd = x.me ? 'my' : 'op'; swapU[sd] = null;" in A and 'swapU.my = swapU.op = null;' in A,
      '交換で セットした カードの 番号を 覚える（5 の 効果で 山札の カードに かわったら・新しい 対戦で 消す）')
check('セットしたカードを、手札の別のカードと交換するよ' in A and '4の効果で、\\nセットしたカードを手札と交換したよ' in A, '4 の 効果の 札・ふきだしは「手札」と 交換する ことが わかる 字')
check('1・2・5・7の効果・幻の馬の効果で捨てたカードがここに来るよ' in A, '捨て札の 窓：7 の 効果で 捨てた カードも ここに 来る（前は 1・2・5・幻の馬 だけ 書いて いた）')
# 効果の 字と ルール：山札から 来るのは 5（場）・7（引く）・幻の馬（引く）・配る だけ。4・3・6・神様馬・1・2 の 字に「山札から」は ない
for k, pat in (('4', r"x\.e === 'first'\) return \{[^\n]*"), ('3', r"x\.e === 'x3'\) return \{[^\n]*"), ('6', r"x\.e === 'p6'\) return \{[^\n]*"), ('k', r"x\.e === 'k'\) return \{[^\n]*")):
    m = re.search(pat, A)
    check(bool(m) and '山札' not in m.group(0), f'効果の 札（{k}）の 字に「山札」は ない')
ef4 = re.search(r"\+ ef\('4', [^\n]*", A).group(0)
check('手札の別のカードと交換' in ef4, '遊び方の 4：相手は セットした カードを 手札の 別の カードと 交換')
check("4: '4を見せて、相手にカードを交換させるよ'" in A, '効果タイムの 4 の 説明')

print('■ code ② バトルコイン増幅チケット（決戦調査）')
check("if (a === 'qgo') { const lv = +b.dataset.lv; if (ctAskQ(lv)) return; return qGo(lv); }" in A, '「決戦調査に行く」→ チケットを 持って いれば 先に 聞く')
ca = A[A.index('function ctAskQ(lv, retry)'):][:1500]
check('lv <= st.q.clr' in ca and 'T.total() > 0' in ca and 'qtNow().n < 1' in ca, '聞くのは チケットが ある・今月 まだ 討伐して いない エリア・切符が ある とき だけ')
check('data-x="0"' in ca and "使わないで${retry ? '挑戦' : '調査'}" in ca, '「使わないで調査」（もう一度挑戦は「使わないで挑戦」）も えらべる')
check("qRun = { lv: lv, won: 0, m: st.q.m, gu: [], ct: ctUse(qs.ct || 0) };" in A, 'バトルの はじめに 調査の チケットを 1枚 使う（第4.291版：qRun.ct）')
qs_ = A[A.index('function qSettle(res)'):][:2400]
check("if (cleared && coin > 0 && (r.ct === 5 || r.ct === 2)) { mult = r.ct; boost = coin * (mult - 1); }" in qs_ and 'want = coin + boost + msc' in qs_,
      '討伐の コインを もらえた とき ×5／×2（ミッションの コインは そのまま・チケットは はじめに 使った）')
rt = A[A.index('function qRetry(ct)'):][:1200]
check('ctAskQ(qRun.lv, true)' in rt and 'qRun.ct = ctUse(ct || 0)' in rt, '第4.291版：負けて「もう一度挑戦」：また 使うか 聞く（前の チケットは 使った）')
# 友達バトル・通信対戦では 聞かない（ctAsk は コンピュータ・ctAskQ は 決戦調査 だけ）
calls = [m.start() for m in re.finditer(r'ctAsk\(\)', A)]
check(len(re.findall(r'if \(ctAsk\(\)\) return;', A)) == 1 and "if (a === 'cpu') { se('tap'); if (ctAsk()) return;" in A, 'コンピュータとの 対戦は 前の まま（友達バトル・通信対戦では 聞かない）')
check(len(re.findall(r'ctAskQ\(', A)) == 3, 'ctAskQ は「決戦調査に行く」と「もう一度挑戦」だけ')
TCA = open('tc/tc_app.js', encoding='utf-8').read(); TCG = open('tc/tc_guide.js', encoding='utf-8').read(); MAN = open('manual/content_app.html', encoding='utf-8').read()
check('コンピュータとの対戦・\\n決戦調査の前に使えるよ' in TCA, 'トレーニングセンターの「GET！」の 知らせ：決戦調査でも 使える')
check('コンピュータとの対戦・決戦調査の前</b>に使うと' in TCG and '友達バトル・通信対戦では使えないよ' in TCG, 'トレーニングセンターの 説明書：決戦調査でも・友達バトル・通信対戦では 使えない')
check(('決戦調査に行く前に使うか選べるよ' in MAN and '友達バトル・通信対戦では使えないよ' in MAN) or '<!--@kisekae-->' not in MAN, 'アプリの 説明書：決戦調査でも・友達バトル・通信対戦では 使えない')  # 第4.295版（まさちゃん 12/16 01:46「説明書 用語集、いらない 着せ替え、いらない ポイント、いらない」）：その 項目は もう ない
check('<b>友達バトル・通信対戦では使えない</b>よ' in A and '討伐のバトルコインが×5か×2</b>' in A, 'カードバトルの 遊び方（バトルコイン・決戦調査）にも')

if ONLY in ('', 'fig') and os.path.isfile('ios/fig_assets/fg1.json') and os.path.isdir('/home/claude/work/fig290/bak_v4d'):
    # ③ 15:14「赤丸のキャラクターの色が変だから綺麗に直して！」：思い出フィギュア ① の 2頭（手元の 絵：ios/fig_assets はリポジトリに 入れない）
    print('■ fig ③ ① ロイヤルポニー の 茶色い 子・白い 子')
    sys.path.insert(0, 'kisekae/fig'); sys.path.insert(0, 'kisekae')
    import numpy as np
    import fig_back as FB, fig_pony as FPn
    NEW, OLD = FB.load('ios/fig_assets', 1), FB.load('/home/claude/work/fig290/bak_v4d', 1)
    m = json.load(open('ios/fig_assets/fg1.json'))
    same_bin = open('ios/fig_assets/fg1.bin', 'rb').read() == open('/home/claude/work/fig290/bak_v4d/fg1.bin', 'rb').read()
    nv0 = len(OLD['P']); same_v = len(NEW['P']) >= nv0 and np.array_equal(NEW['P'][:nv0], OLD['P'][:nv0]) and np.array_equal(NEW['UV'][:nv0], OLD['UV'][:nv0])
    check(m.get('p290', {}).get('v') == 1 and (same_bin or (m.get('p291', {}).get('vn', 0) == len(NEW['P']) - nv0 and same_v)),
          f'fg1.json に p290・形（fg1.bin）は 前と 同じ（第4.291版：頂点の 法線を 直した 頂点 {len(NEW["P"]) - nv0} だけ 足す・もとの 頂点の 場所と UV は 同じ）')
    pos, cov, tid = FPn.texmap(NEW, 2048)
    def zone(lo, hi): return cov & np.all((pos >= np.array(lo)) & (pos <= np.array(hi)), -1)
    belly = zone((-0.68, 0.30, 0.10), (-0.60, 0.52, 0.30))
    def beige(img, M):
        h, s, v = FPn.hsv(img[M]); return float(((s < 0.55) & (s >= 0.2) & (h >= 15) & (h <= 40) & (v >= 0.6)).mean())
    b0, b1 = beige(OLD['tex']['c'], belly), beige(NEW['tex']['c'], belly)
    check(b0 > 0.15 and b1 < 0.03, f'茶色い 子の おなかの ベージュの 帯 → 体の 色（ベージュの 点 {b0:.1%} → {b1:.1%}）')
    head = cov & (np.linalg.norm(pos - np.array(FPn.HEAD['brown']), axis=-1) < FPn.HR['brown'])
    def white(img): h, s, v = FPn.hsv(img[head]); return int(((s < 0.14) & (v >= 0.72)).sum())
    w0, w1 = white(OLD['tex']['c']), white(NEW['tex']['c'])
    check(w1 >= w0 * 0.95, f'茶色い 子の 口の まわりの 白（マズル）は ほぼ そのまま（{w0} → {w1}：絵の 書き直しの ゆれ 5% まで）')
    cen, rad = np.array(FPn.JCT[0]), FPn.JCT[1]; jz = cov & (np.linalg.norm(pos - cen, axis=-1) < rad)
    def purple(img): h, s, v = FPn.hsv(img[jz]); return int(((h >= 240) & (h < 340) & (s >= 0.2)).sum())
    p0, p1 = purple(OLD['tex']['c']), purple(NEW['tex']['c'])
    check(p0 > 50 and p1 <= p0 * 0.25, f'茶色い 子の 左の かた：首の かざりと 青い 布の あいだの むらさき（{p0} → {p1}：のこりは 赤と 青の さかいの 1点〈WebP の 色の 2×2〉）')
    # 白い 子の 体（前の 絵で たどった 体の 三角）の 点
    tcO = FPn.tri_col(OLD); adj = FPn.tri_adj(OLD); Ct = OLD['P'][OLD['I']].mean(1)
    lw_, hw_ = np.array(FPn.BOX['white'][0]), np.array(FPn.BOX['white'][1]); inb = np.all((Ct >= lw_) & (Ct <= hw_), 1)
    hdw = np.linalg.norm(Ct - np.array(FPn.HEAD['white']), axis=1) < FPn.HR['white']; Kw = FPn.classes('white', tcO)
    Rw = FPn.grow(adj, [FPn.nearest_tri(OLD, q_) for q_ in FPn.SEEDS['white']], Kw['core'] & inb, (Kw['tri_ext'] | Kw['core'] | (Kw['pink'] & ~hdw) | (Kw['red'] & ~hdw)) & inb, 6)
    body = cov & (tid >= 0) & Rw[np.maximum(tid, 0)] & (np.linalg.norm(pos - np.array(FPn.HEAD['white']), axis=-1) >= FPn.HR['white'])
    from scipy.spatial import cKDTree
    def specks(img):
        q_ = pos[body]; c_ = img[body]; h, s, v = FPn.hsv(c_)
        feat = ((h >= 37) & (h <= 60) & (s >= 0.6)) | (v < 0.42) | ((h >= 190) & (h <= 300) & (s >= 0.25)) | (((h >= 340) | (h <= 14)) & (s >= 0.12))      # 金・くらい 所・青・ピンク／赤
        far = cKDTree(q_[feat]).query(q_, k=1, distance_upper_bound=0.005)[0] == np.inf if feat.any() else np.ones(len(q_), bool)
        wh = far & (s < 0.25) & (v >= 0.5)
        tan = far & (h >= 10) & (h <= 48) & (s >= 0.25) & (v >= 0.5)      # 見える だいだいの しみ（うすい 色み 0.12〜0.25 は WebP の 色の 細かさで のこる ことが ある）
        return int(tan.sum()), float(np.std(c_[wh] @ np.array([0.299, 0.587, 0.114])))
    (t0, sd0), (t1, sd1) = specks(OLD['tex']['c']), specks(NEW['tex']['c'])
    check(t1 <= t0 * 0.2, f'白い 子の 体（頭より 下・金／青／線から 5mm より 遠い 所）の だいだいの しみ（あざやかさ 0.25 以上）が へった（{t0} → {t1}）')
    # 2頭 と かたの つなぎ目 の 外は かわらない（色の 絵 2048）
    lb, hb = np.array(FPn.BOX['brown'][0]), np.array(FPn.BOX['brown'][1]); lw, hw = np.array(FPn.BOX['white'][0]), np.array(FPn.BOX['white'][1])
    out_ = cov & ~np.all((pos >= lb) & (pos <= hb), -1) & ~np.all((pos >= lw) & (pos <= hw), -1) & (np.linalg.norm(pos - cen, axis=-1) > rad + 0.03)
    d = np.abs(NEW['tex']['c'][out_] - OLD['tex']['c'][out_]).max(1) * 255
    check(float(d.mean()) < 2.5 and float(np.percentile(d, 99.5)) <= 14, f'2頭の 外の 絵は 前と 同じ（WebP の 書き直しの ゆれ だけ：平均 {d.mean():.2f}・99.5% {np.percentile(d, 99.5):.0f} ／255）')
    check(np.array_equal(NEW['tex']['m'], OLD['tex']['m']) and (np.array_equal(NEW['tex']['n'], OLD['tex']['n']) or m.get('p291', {}).get('brown', {}).get('nsm', 0) > 0),
          '金属／あらさ の 絵は かえない（法線の 絵は 第4.291版の のど だけ）')

if ONLY in ('code', 'fig'):
    print('結果：', 'OK' if not fails else f'NG {len(fails)}')
    for f in fails: print('  ❌', f)
    sys.exit(1 if fails else 0)

# ---- 画面（test_cb_quest.py の 前半：ビルド・にせの アプリ・道具 を そのまま 使う）----
src = open('test_cb_quest.py', encoding='utf-8').read()
head = src.split('\ntry:\n    with sync_playwright() as p:')[0]
G = {'__file__': os.path.join(W, 'test_cb_quest.py'), '__name__': 'cbq_head'}
exec(compile(head, os.path.join(W, 'test_cb_quest.py'), 'exec'), G)
from playwright.sync_api import sync_playwright
gate, open_cb, said, st, q, use, battle, next_fight, mod_text, idle = (G[k] for k in ('gate', 'open_cb', 'said', 'st', 'q', 'use', 'battle', 'next_fight', 'mod_text', 'idle'))
WIN, LOSE, TKFULL, FAKE, APP, srv, SRV = G['WIN'], G['LOSE'], G['TKFULL'], G['FAKE'], G['APP'], G['srv'], G['SRV']
SHOT = os.environ.get('SHOT')
CT = lambda pg: pg.evaluate("() => TengelCTix.all()")
SETCT = lambda pg, x5, x2: pg.evaluate(f"() => localStorage.setItem('tengel.ctix', JSON.stringify({{ v: 1, x5: {x5}, x2: {x2}, got: [] }}))")
CTMOD = """() => { const m = document.querySelector('#cbOv .cbmod.on.cbct'); return m ? { h: m.querySelector('h3').textContent, p: m.querySelector('p').textContent, b: [...m.querySelectorAll('[data-cb=ctq],[data-cb=ctr]')].map(x => x.dataset.x + ':' + x.textContent + (x.disabled ? '(x)' : '')), map: !!m.querySelector('[data-cb=qmapgo]') } : null; }"""


def to_map(pg):
    pg.evaluate("() => { CBApp._t.menu(); }"); pg.wait_for_timeout(150)
    pg.locator('#cbOv .cbmenu [data-cb=quest]').click(); pg.wait_for_timeout(250)


def tap_go(pg, lv):
    pg.evaluate(TKFULL)
    pg.locator(f'#cbOv .qnd[data-lv="{lv}"]').click(); pg.wait_for_timeout(150)
    pg.locator('#cbOv .qpo [data-cb=qgo]').click(); pg.wait_for_timeout(250)


def lines(pg, lv):
    """フィールドの セリフを ぜんぶ 進めて 敵が 出るまで"""
    pg.wait_for_function("() => CBApp._t.quest.scene && CBApp._t.quest.scene.i >= 0", timeout=10000)
    n = len(pg.evaluate(f"() => CBApp._t.quest.data[{lv - 1}].say"))
    for i in range(n):
        pg.wait_for_function(f"() => CBApp._t.quest.scene.i === {i} && !CBApp._t.quest.scene.typing", timeout=10000)
        pg.locator('#cbOv .qfw').click(); pg.wait_for_timeout(40)
    pg.wait_for_function("() => document.querySelector('#cbOv .qtap.on')", timeout=10000)


try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2 if SHOT else 1, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE)
        pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(5200)
        open_cb(pg); pg.evaluate("() => { CBApp._t.load(); }")

        print('■ ② 決戦調査：チケットが ない ときは 聞かない')
        SETCT(pg, 0, 0); to_map(pg); tap_go(pg, 1)
        check(pg.evaluate(CTMOD) is None and pg.evaluate("() => CBApp._t.screen") == 'qf', 'チケットが ない → 聞かずに フィールドへ（前と 同じ）')
        pg.evaluate("() => { CBApp._t.menu(); }"); pg.wait_for_timeout(150)

        print('■ ② ×5 を 選んで レベル1 を 討伐 → 討伐の コインが 5倍・チケット 1枚 へる')
        SETCT(pg, 1, 1); to_map(pg); tap_go(pg, 1)
        cm = pg.evaluate(CTMOD)
        check(cm and cm['h'] == 'バトルコイン増幅チケット' and cm['b'] == ['5:×5を使う残り1枚', '2:×2を使う残り1枚', '0:使わないで調査'] and '討伐のバトルコイン（10枚）が×5か×2' in cm['p'],
              f'「決戦調査に行く」→ 先に 増幅チケットの 窓（×5・×2・使わないで調査・討伐の コイン 10枚）（{cm}）')
        if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v290_q_ct.png'))
        pg.locator('#cbOv .cbmod [data-cb=ctq][data-x="5"]').click(); pg.wait_for_timeout(200)
        check(pg.evaluate("() => CBApp._t.screen") == 'qf' and q(pg)['scene']['ct'] == 5 and CT(pg) == {'x5': 1, 'x2': 1}, f'×5 → フィールドへ（この 調査の チケット ×5・まだ へらない）')
        lines(pg, 1); use(pg, WIN); said(pg); c0 = st(pg)['coin']
        pg.locator('#cbOv .qfw').click()
        pg.wait_for_function("() => CBApp._t.screen === 'game' && CBApp._t.quest.run", timeout=20000); pg.wait_for_timeout(150)
        sd = said(pg); run = q(pg)['run']
        check(run and run['ct'] == 5 and any('増幅チケット ×5を使ったよ：討伐でバトルコイン5倍' in s for s in sd) and CT(pg) == {'x5': 0, 'x2': 1},
              f'バトルの はじめ：×5 を 1枚 使う（第4.291版）・調査隊切符の 知らせに「増幅チケット ×5を使ったよ：討伐でバトルコイン5倍」（{[s for s in sd if s.startswith("toast")]}・{CT(pg)}）')
        battle(pg, WIN, '7')
        pg.wait_for_function("() => document.querySelector('#cbOv .qget.on')", timeout=10000); pg.wait_for_timeout(1400)
        vic = pg.evaluate("() => ({ n: document.querySelector('#cbOv .qget .n').textContent, aria: document.querySelector('#cbOv .qget').getAttribute('aria-label'), ct: (document.querySelector('#cbOv .qvic .cbctn') || { textContent: '' }).textContent, ctv: !!document.querySelector('#cbOv .qvic .cbctn') && getComputedStyle(document.querySelector('#cbOv .qvic .cbctn')).display })")
        s1 = st(pg); left = CT(pg)
        check(vic['n'] == '50' and vic['aria'] == 'バトルコイン 50枚 GET' and '増幅チケット ×5！' in vic['ct'] and '＋40枚' in vic['ct'] and vic['ctv'] in ('flex', 'inline-flex'),
              f'討伐！ バトルコイン ＋50枚（10枚 × 5）・「増幅チケット ×5！ ＋40枚」の 札（{vic}）')
        check(s1['coin'] - c0 >= 50 and left == {'x5': 0, 'x2': 1}, f'バトルコインが 50枚 ふえた（ミッションの ぶんは そのまま）・×5 を 1枚 使った（{s1["coin"] - c0}・{left}）')
        if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v290_q_victory.png'))
        pg.locator('#cbOv .cbmod [data-cb=qmapgo]').click(); pg.wait_for_timeout(300)

        print('■ ② 討伐した エリア（今月 2回目：コインなし）では 聞かない')
        tap_go(pg, 1)
        check(pg.evaluate(CTMOD) is None and pg.evaluate("() => CBApp._t.screen") == 'qf', 'レベル1（討伐ずみ）→ 聞かずに フィールドへ')
        pg.evaluate("() => { CBApp._t.menu(); }"); pg.wait_for_timeout(150)

        print('■ ② 第4.291版：×2 で 負け → チケットは 使った まま（増幅なし）・もう一度挑戦で また 聞く → ×2 → 討伐で 2倍')
        to_map(pg); tap_go(pg, 2)
        pg.locator('#cbOv .cbmod [data-cb=ctq][data-x="2"]').click(); pg.wait_for_timeout(200)
        lines(pg, 2); use(pg, LOSE); pg.locator('#cbOv .qfw').click()
        battle(pg, LOSE, 'k')
        mt = mod_text(pg); run = q(pg)['run']
        check('調査失敗' in mt and '増幅チケット ×2' in mt and '使ったよ・負けたので増幅はなし' in mt and CT(pg) == {'x5': 0, 'x2': 0} and run['ct'] == 2,
              f'負け：「増幅チケット ×2（使ったよ・負けたので増幅はなし）」・チケットは もどらない（{CT(pg)}）')
        if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v290_q_lose.png'))
        SETCT(pg, 0, 1)
        use(pg, WIN); pg.locator('#cbOv .cbmod [data-cb=qretry]').click(); pg.wait_for_timeout(200)
        cm = pg.evaluate(CTMOD)
        check(cm and cm['b'] == ['5:×5を使う残り0枚(x)', '2:×2を使う残り1枚', '0:使わないで挑戦'] and cm['map'] and 'この挑戦で' in cm['p'], f'もう一度挑戦 → また 増幅チケットの 窓（×5・×2・使わないで挑戦・マップへ）（{cm}）')
        pg.locator('#cbOv .cbmod [data-cb=ctr][data-x="2"]').click()
        pg.wait_for_function("() => CBApp._t.view && CBApp._t.view.phase !== 'end'", timeout=20000)
        check(q(pg)['run']['ct'] == 2 and CT(pg) == {'x5': 0, 'x2': 0}, f'もう一度挑戦：×2 を 1枚 使った（{CT(pg)}）')
        battle(pg, WIN, '7'); mt = mod_text(pg)
        check('勝利！' in mt and '増幅チケット ×2' in mt and '討伐するとバトルコインが2倍' in mt, f'1勝（あと1連勝）：あいだの 窓にも「増幅チケット ×2（討伐するとバトルコインが2倍）」')
        c0 = st(pg)['coin']; next_fight(pg); battle(pg, WIN, '7')
        pg.wait_for_function("() => document.querySelector('#cbOv .qget.on')", timeout=10000); pg.wait_for_timeout(1400)
        n2 = pg.evaluate("() => document.querySelector('#cbOv .qget .n').textContent")
        check(n2 == '40' and st(pg)['coin'] - c0 >= 40 and CT(pg) == {'x5': 0, 'x2': 0}, f'討伐：20枚 × 2 ＝ ＋40枚（{n2}・{CT(pg)}）')
        pg.locator('#cbOv .cbmod [data-cb=qmapgo]').click(); pg.wait_for_timeout(300)

        print('■ ② 使わないで調査')
        SETCT(pg, 1, 0); tap_go(pg, 3)
        pg.locator('#cbOv .cbmod [data-cb=ctq][data-x="0"]').click(); pg.wait_for_timeout(200)
        check(pg.evaluate("() => CBApp._t.screen") == 'qf' and q(pg)['scene']['ct'] == 0 and CT(pg) == {'x5': 1, 'x2': 0}, '「使わないで調査」→ チケットなしで フィールドへ（チケットは そのまま）')
        pg.evaluate("() => { CBApp._t.menu(); }"); pg.wait_for_timeout(150)

        print('■ ② 友達バトル・通信対戦では 聞かない')
        pg.locator('#cbOv .cbmenu [data-cb=host]').click(); pg.wait_for_timeout(250)
        fr = pg.evaluate("() => [CBApp._t.screen, !!document.querySelector('#cbOv .cbmod.on.cbct')]")
        check(fr[0] != 'menu' and not fr[1], f'友達バトル（部屋を作る）：増幅チケットの 窓は 出ない（{fr}）')
        pg.evaluate("() => { CBApp._t.menu(); }"); pg.wait_for_timeout(150)
        nb = pg.locator('#cbOv .cbmenu [data-cb=net]')
        if nb.count():
            nb.click(); pg.wait_for_timeout(250)
            nt = pg.evaluate("() => [CBApp._t.screen, !!document.querySelector('#cbOv .cbmod.on.cbct')]")
            check(not nt[1], f'通信対戦の 画面：増幅チケットの 窓は 出ない（{nt}）')
            pg.evaluate("() => { CBApp._t.menu(); }"); pg.wait_for_timeout(150)
        check(not errs, f'ページの エラー なし（{errs[:2]}）')
        b.close()
finally:
    srv.terminate()
    import shutil
    shutil.rmtree(SRV, ignore_errors=True)
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
