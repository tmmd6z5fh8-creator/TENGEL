# 第4.251版の テスト（まさちゃん 2026/11/29 22:58・23:03・23:17・23:21）
#   22:58「単勝5連勝で①東京の7Rは、馬場を読み取れず ②東京の8Rは、3連単オッズの1位が読み取れなかった。③.④.⑤は普通に読み取った。原因を見つけて改善して！
#          読み込むごとにユーザーのポイントを消費するからレース判定はミスがない仕組みにして！改善！進化させて！他の機能は壊さないでね！」
#   23:03「単勝5連勝の一番上の単勝5連勝の文字もっと濃くして！その横にビックリマークつけて、画像付きの単勝5連勝の説明が出てくるようにして！」
#   23:17「単勝5連勝の買い目も、通常レースと同じ様に買い目予約…結果入力の時も最初は買い目非表示からスタートね！…（全部 的中の 演出：大穴 → 神様極的中・中穴 2つ 以上 → 超神様的中・
#          中穴 1つ → 極ど的中・人気のみ → デカPUSH）…これも説明に入れてね！」・23:21「思い出レースと思い出フィギュアも単勝5連勝に適用できるようにして！」
#   ① 読み直し（pwa_shim.js の fixMiss）：3連単1位の 行・馬場の 行を 切り取って もう一度 読む（にせものの 端末の __ocrCrop）
#   ② 読む 前の 確認：判定に いる 項目が 読めない（ポイントを 使う とき）・ちがう レースの 画像が まざった → 「○P使って入れる／やめる」（やめる＝ポイントは 使わない）
#   ③ 別の レースを 読んだ ときは 前の レースの 距離・馬場・頭数・オッズを 引きつがない
#   ④ 単勝5連勝：見出し（濃い 字）と「!」・使い方（絵つき）・買い目予約 → 結果待ち・お知らせ → 結果（買い目は 非表示から）→ 演出（gk／sgd／sd／big／miss）→ 金額（記録する／後で入れる）
#      → 直す・思い出（思い出のレース・思い出ボード・フィギュアに わたす 形）・前の 版の 記録・消す
#   python3 test_v251.py
import datetime, json, os, re, shutil, subprocess, sys, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
src, shim, ocr, pts, note, fxj, tgt = rd('src.html'), rd('pwa_shim.js'), rd('ocr_local.js'), rd('points_ui.js'), rd('pt_note.js'), rd('fx.js'), rd('app_target.py')
print('■ ファイル')
check('babaOf: babaOf, babaSpots: babaSpots, triSpots: triSpots, triMend: triMend' in ocr and 'function rankFix(list)' in ocr and 'function joinCombo(tk, i)' in ocr and 'function mixOf(docs)' in ocr,
      '読み取り（ocr_local.js）：馬場の 読みまちがい（babaOf）・3連単の 順位を 表の 並びで（rankFix）・組番を つなぐ・画像ごとの レースの ちがい・読み直しの 所')
check('function fixMiss(all, d, log)' in shim and "var MISS_TRIES = [{ scale: 2 }, { scale: 3, langs: ['ja-JP'] }];" in shim and 'all.imgs = imgs' in shim
      and 'return fixMiss(all, window.TengelOCR.parse(all), log)' in shim, '端末の 読み取り（pwa_shim.js）：読めなかった 所を 切り取って 読み直す（fixMiss）')
check('async function readWill(o)' in pts and 'readCharge, readWill, countRace' in pts and 'if (dry) return { charge: true, cost };' in pts,
      'ポイント（points_ui.js）：使う 前に 聞く ための readWill（何も かえない）')
check('function ocrCheck(pk, d)' in src and 'function ocrAsk(ck, cost)' in src and 'if (NATIVE_APP && ocrNewRace(d))' in src and 'msg.innerHTML = OCR_STOP; return;' in src,
      '判定画面（src.html）：読む 前の 確認・別の レースは 引きつがない')
check("const W5R = () => NATIVE_APP && !!Reserve();" in src and 'async function w5Reserve(btn)' in src and 'async function w5Decide(box, btn)' in src and 'function w5FxKind(b)' in src
      and "return big ? 'gk' : mid >= 2 ? 'sgd' : mid === 1 ? 'sd' : 'big';" in src and 'function w5MemOpen(b)' in src, '単勝5連勝（src.html）：予約・結果・演出の 決め方・思い出')
check('w5Unfix(); w5Save(); w5BannerTop();' in src and src.count("t.id === 'w5RandAll'") == 1, '「推奨以外のゾーンもまぜる」の しかけは 1回だけ（入力の たびに 足さない・第4.254版：入力中の 上の 帯は 字 だけ 書きかえる）')
check("w5: ['単勝5連勝の使い方', hW5]" in note and "closest('#w5Help')" in note, '使い方（pt_note.js）：単勝5連勝の「!」')
check("('WIN5', '単勝5連勝', 75)" in tgt and "('renderWin5', 'renderW5', 9)" in tgt, 'App Store版の 言いかえの 数（WIN5 75〈第4.320版：予約できた 窓・アプリの 中の お知らせ ＋6・第4.252版：予約の お知らせの時刻 ＋3・第4.254版：単勝5連勝のページで入力 ＋3・第4.255版：記録タブ ＋8〉・renderWin5 9〈第4.254版 ＋1〉）')
check('function w5RowsHTML(spec, kind)' in fxj and "if (spec && Array.isArray(spec.w5)) return w5RowsHTML(spec, kind);" in fxj and 'if (Array.isArray(info.w5))' in fxj,
      '演出（fx.js）：ボードと 思い出ボードに 5レースの 行')
HPI = json.loads('{' + re.sub(r'(\w+):', r'"\1":', re.search(r'const HPI = \{(.*?)\};', note).group(1)) + '}')
from PIL import Image
W5PICS = ['hp_w5edit', 'hp_w5top', 'hp_w5race', 'hp_w5rsv', 'hp_w5res', 'hp_w5amt', 'hp_w5mem']      # 第4.254版：hp_w5ban（判定画面の 入力中の 印）→ hp_w5edit（単勝5連勝の ページの 入力の 欄）
dims = {n: (list(Image.open(f'help/img/{n}.webp').size) if os.path.exists(f'help/img/{n}.webp') else None) for n in W5PICS}
check(all(dims[n] and HPI.get(n) == dims[n] for n in W5PICS), f'使い方の 絵 7まい（help/img）と 大きさ（HPI）が 合う（{[(n, dims[n], HPI.get(n)) for n in W5PICS if not dims[n] or HPI.get(n) != dims[n]]}）')
check(all(f"pic('{n}.webp'" in note for n in W5PICS), '使い方の 中で 7まい ぜんぶ 使う')

print('■ アプリ（App Store版を localhost でアプリ版として 開く）')
from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v251'); PORT = 8886; APP = f'http://localhost:{PORT}/APP/'
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL,
               env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read()
check('WIN5' not in html and html.count('単勝5連勝') >= 55, 'App Store版の 中は「単勝5連勝」（WIN5 の 字は ない）')
check(all(os.path.exists(os.path.join(SRV, 'APP', 'manual', n + '.webp')) for n in W5PICS), '使い方の 絵は アプリの manual/ に入る')
assert "window.__NATIVE = location.protocol === 'tengel:';" in html
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = re.search(r'\nFAKE = """(.*?)"""', rd(os.path.join(W, 'test_native.py')), re.S).group(1)
JST = datetime.timezone(datetime.timedelta(hours=9)); NOW = datetime.datetime.now(JST); D1 = (NOW + datetime.timedelta(days=1)).strftime('%Y-%m-%d')
OCR_DIR = os.path.join(W, 'testdata', 'ocr')
OL = lambda n: json.load(open(os.path.join(OCR_DIR, n + '.json'), encoding='utf8'))['lines']
A, C = OL('a_tanfuku_waku'), OL('c_sanrentan')


def rr(L, r):
    """Rをかえる（単勝の「第9競走」・3連単の「9R」）"""
    return [dict(l, text=l['text'].replace('第9競走', f'第{r}競走').replace('9R', f'{r}R')) for l in L]


def nobaba(L, wx=None):
    """馬場の 字を 消す（wx＝見出しの 下に 足す 行：読みまちがえた「天候:晴 ダ一ト:」など）"""
    out = [dict(l, text=l['text'].replace('馬場:良　', '')) for l in L]
    if wx: out.insert(1, {'text': wx, 'x': 0.0308, 'y': 0.043, 'w': 0.45, 'h': 0.019})
    return out


ROW1 = [l for l in C if 0.16 <= l['y'] <= 0.17]      # 3連単の 1位の 行（「1位」「6-2-10」「18.5」）
assert [l['text'] for l in ROW1] == ['1位', '6-2-10', '18.5'], ROW1
C_NO1 = [l for l in C if l not in ROW1]


# 単勝5連勝の 架空の 5レース（あした・開催場は 架空・発走つき）
def w5odds(n, tan1):
    xs = [tan1] + [round(tan1 + 1.9 * i + 0.35 * i * i, 1) for i in range(1, n)]
    return [{"no": (i * 5) % n + 1, "tan": str(x), "fuku": ""} for i, x in enumerate(xs)]


RACES = [('ひがし', 9, 1600, 12, '良', 1.8, 12.0, '14:25'), ('にし', 10, 1800, 14, '良', 2.0, 30.0, '14:50'), ('ひがし', 10, 1400, 12, '稍重', 3.0, 70.0, '15:05'),
         ('にし', 11, 2000, 16, '良', 3.2, 80.0, '15:25'), ('ひがし', 11, 1600, 12, '良', 1.5, 9.0, '15:40')]
FORMS = [{"venue": v, "date": D1, "r": str(r), "dist": str(d), "surface": "芝", "baba": b, "n": str(n), "rows": w5odds(n, t1), "tan1": "", "s1": str(s1), "s1combo": "", "s5": "", "s5combo": "",
          "s10": "", "s10combo": "", "start": stt} for v, r, d, n, b, t1, s1, stt in RACES]
NS = [int(f['n']) for f in FORMS]
LABELS = [f"{f['venue']}{f['r']}R" for f in FORMS]
W5 = {"id": None, "fixed": False, "date": D1, "budget": "3000", "mode": "pick", "randAll": False, "stake": "", "payout": "", "other": "", "note": "",
      "races": [{"form": f, "sel": None, "win": "", "picks": None, "man": None} for f in FORMS]}


def zone(n, no):
    """1着の馬の ゾーン（w5odds の人気順：(i*5)%n+1）"""
    k = [(i * 5) % n + 1 for i in range(n)].index(no) + 1
    return '人気' if k <= 3 else '中穴' if k <= 6 else '大穴' if k <= 9 else '超大穴' if k <= 12 else '対象外'


def kind_of(zs):
    big = sum(z in ('大穴', '超大穴', '対象外') for z in zs); mid = sum(z == '中穴' for z in zs)
    return 'gk' if big else 'sgd' if mid >= 2 else 'sd' if mid == 1 else 'big'


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
        except Exception: pass
        pg.wait_for_timeout(150)


def tab(pg, name):
    pg.evaluate("() => { try { document.activeElement && document.activeElement.blur && document.activeElement.blur(); window.TengelNumpad && TengelNumpad.hide(); } catch (e) {} }")
    pg.locator(f'.tabbar button[data-tab={name}]').click(); pg.wait_for_timeout(700)


CROP = """window.__ocrCrop = function (opt) {      // 読み直し：切り取った 所に 入る 字（__cropSrc：画面に 本当に ある 字）を 返す
  var c = opt.crop || [0, 0, 1, 1], L = (window.__cropSrc || []).filter(function (l) { var yc = l.y + l.h / 2; return yc >= c[1] && yc <= c[1] + c[3] && l.x < c[0] + c[2] && l.x + l.w > c[0]; });
  return { ok: true, lines: L, w: 1170, h: 2532, ms: 40 };
};"""
SPY = """(() => { const F = window.TengelFx; window.__fxs = []; window.__fxShow0 = window.__fxShow0 || F.show; F.set({ effects: true });
  F.show = s => { window.__fxs.push(JSON.parse(JSON.stringify(s))); return s.force; }; })()"""
errs = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script('window.__ocrAskManual = true;'); ctx.add_init_script(FAKE); ctx.add_init_script(CROP)      # 読む 前の 確認は 自分で 押す
        ctx.add_init_script("if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('tengel.win5', %s); }" % json.dumps(json.dumps(W5, ensure_ascii=False)))
        ctx.expose_binding('__saveBackup', lambda s, t: None); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
        ctx.route('**/__native/autobackup.json', lambda route: route.fulfill(status=404, body='not found'))
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1800); gate(pg); pg.wait_for_timeout(700)
        pg.evaluate("TengelFx.set({ effects: false })")
        T = lambda s: pg.evaluate("(s) => { const e = document.querySelector(s); return e ? e.innerText : null; }", s)
        N = lambda s: pg.evaluate("(s) => document.querySelectorAll(s).length", s)
        P = lambda: pg.evaluate('TengelWallet.total()')
        FORM = lambda: pg.evaluate("JSON.parse(localStorage.getItem('tengel.form') || '{}')")
        COST = pg.evaluate('TengelWallet.COST.read')
        if P() < 6 * COST: pg.evaluate(f"TengelWallet.grant('test-v251', {6 * COST}, 'テストの 足し')")

        def read(imgs, crop=None, wait=2600):
            pg.evaluate("([L, c]) => { window.__ocrLines = L; window.__cropSrc = c; window.__ocrRe = []; }", [imgs, crop or []])
            pg.set_input_files('#ocrFile', [os.path.join(OCR_DIR, 'a_tanfuku_waku.jpg')] * len(imgs)); pg.wait_for_timeout(wait)

        def calm():
            pg.evaluate("() => { try { document.activeElement && document.activeElement.blur && document.activeElement.blur(); window.TengelNumpad && TengelNumpad.hide(); } catch (e) {} }"); pg.wait_for_timeout(80)

        def click(sel):
            calm(); pg.locator(sel).first.click()

        def ask():
            for _ in range(30):
                if N('#ocrMsg [data-k=ocrask]'): return T('#ocrMsg [data-k=ocrask]')
                pg.wait_for_timeout(150)
            return None

        # ---- ① 3連単1位の 行が 読めなかった → 切り取って 読み直す ----
        print('■ ① 読み直し（3連単1位・馬場）')
        p0 = P(); read([A, C_NO1], ROW1)
        f = FORM(); re1 = pg.evaluate('window.__ocrRe')
        cr = [x for x in re1 if x.get('crop') and x['crop'][1] < 0.175 < x['crop'][1] + x['crop'][3] and x['crop'][3] < 0.08]
        check(f.get('s1') == '18.5' and f.get('s1combo') == '6-2-10' and f.get('s5') == '41.3' and f.get('r') == '9' and N('#ocrMsg [data-k=ocrask]') == 0,
              f'3連単の 1位の 行が 読めない → その 行を 切り取って 読み直し → 3連単1位 18.5（6-2-10）・聞かずに 入る（{f.get("s1")}・{f.get("s1combo")}）')
        check(len(cr) >= 1 and cr[0].get('scale') == 2, f'読み直しの お願い：1位の 行の 所だけ（{re1[:2]}）')
        check(P() == p0 - COST, f'ポイントは いつもどおり 1回（{p0} → {P()}）')
        # 馬場：「天候:晴 ダ一ト:」（馬場の 字が 読めない）→ その 行を 読み直し →「ダート:良」
        p0 = P(); read([nobaba(rr(A, 11), '天候:晴 ダ一ト:'), rr(C, 11)], [{'text': '天候:晴 ダート:良', 'x': 0.0308, 'y': 0.043, 'w': 0.45, 'h': 0.019}])
        f = FORM(); re2 = pg.evaluate('window.__ocrRe')
        full = [x for x in re2 if x.get('crop') and x['crop'][0] == 0 and x['crop'][2] == 1 and x['crop'][1] < 0.0525 < x['crop'][1] + x['crop'][3]]
        check(f.get('baba') == '良' and f.get('r') == '11' and N('#ocrMsg [data-k=ocrask]') == 0 and len(full) >= 1,
              f'馬場が 読めない（「天候:晴 ダ一ト:」）→ その 行を 読み直し → 良（{f.get("baba")}・{f.get("r")}R・読み直し {len(full)}回）')
        check(P() == p0 - COST, '別の レース（11R）なので 1回 ぶん')

        # ---- ② 読む 前の 確認（判定に いる 項目が 読めない・ちがう レースが まざった）----
        print('■ ② 読む 前の 確認')
        p0 = P(); read([nobaba(rr(A, 12)), rr(C, 12)])
        t = ask() or ''
        check('判定に必要な項目が読めなかったよ' in t and '馬場' in t and f'{COST:,}P使って入れる' in t and 'やめる' in t and P() == p0,
              f'12R（馬場が 写っていない）→ 使う 前に 聞く「{COST:,}P使って入れる／やめる」（まだ 使っていない：{t[:60]!r}）')
        click('#ocrMsg [data-ocrask=stop]'); pg.wait_for_timeout(500)
        f = FORM()
        check('ポイントは使っていないよ' in (T('#ocrMsg') or '') and P() == p0 and f.get('r') == '11' and f.get('baba') == '良',
              f'「やめる」→ ポイントは使わない・入力は 前のまま（{f.get("r")}R・{P()}P）')
        read([nobaba(rr(A, 12)), rr(C, 12)]); ask()
        click('#ocrMsg [data-ocrask=go]'); pg.wait_for_timeout(1500)
        f = FORM()
        check(P() == p0 - COST and f.get('r') == '12' and f.get('baba') == '' and f.get('s1') == '18.5' and len(f.get('rows') or []) == 12,
              f'「{COST:,}P使って入れる」→ 使って 入れる・馬場は 前の レース（11Rの 良）を 引きつがない（空：{f.get("baba")!r}）')
        check('馬場' in (T('#ocrMsg') or ''), '読めなかった項目（馬場）を 知らせる')
        p0 = P(); read([nobaba(rr(A, 12)), rr(C, 12)], wait=2200)
        check(N('#ocrMsg [data-k=ocrask]') == 0 and P() == p0 and '0P' in (T('#ocrMsg') or ''), '同じレースの読み直し（0P）なら 聞かない')
        # ちがう レースの 画像（9R の 単勝 ＋ 12R の 3連単）
        p0 = P(); read([A, rr(C, 12)])
        t = ask() or ''
        check('画像のレースが違うみたい' in t and '9Rと12R（1枚目と2枚目）' in t and 'このまま入れる' in t,
              f'ちがう レースの画像が まざった → 聞く（0Pの読み直しでも：{t[:60]!r}）')
        click('#ocrMsg [data-ocrask=stop]'); pg.wait_for_timeout(400)
        check(P() == p0 and FORM().get('r') == '12', 'やめる → そのまま')
        # 別の レースを 読む → 前の レースの 距離・馬場・頭数・単勝を 引きつがない（3連単の 画像 だけ）
        p0 = P(); read([rr(C, 7)])
        t = ask() or ''
        check('判定に必要な項目が読めなかったよ' in t and all(w in t for w in ('距離', '馬場', '頭数', '単勝')) and P() == p0,
              f'3連単の 画像 だけで 別の レース（7R）→ 距離・馬場・頭数・単勝が ないと 聞く（前の 12Rの 値で 判定しない：{t[:70]!r}）')
        click('#ocrMsg [data-ocrask=go]'); pg.wait_for_timeout(1300)
        f = FORM()
        check(f.get('r') == '7' and f.get('dist') == '' and f.get('n') == '' and not f.get('rows') and f.get('baba') == '' and f.get('s1') == '18.5' and P() == p0 - COST,
              f'入れる → 7R・3連単1位 18.5・距離／頭数／馬場／単勝は 空（{f.get("dist")!r}・{f.get("n")!r}・{f.get("baba")!r}・{len(f.get("rows") or [])}頭）')

        # ---- ④ 単勝5連勝 ----
        print('■ ④ 単勝5連勝：見出しと「!」')
        tab(pg, 'win5')
        h2 = pg.evaluate("(() => { const h = document.querySelector('#w5Body .w5top > h2.w5hd'); const s = getComputedStyle(h); return { t: h.innerText.replace(/\\s+/g, ''), fw: s.fontWeight, fs: s.fontSize, q: !!h.querySelector('#w5Help') }; })()")
        check(h2['t'] == '単勝5連勝!' and h2['fw'] == '900' and h2['fs'] == '19px' and h2['q'], f'見出し「単勝5連勝」は 濃く 大きく（{h2}）・横に「!」')
        check('買い目を予約' in pg.evaluate("document.querySelector('#w5Body details.full').textContent") and '記録する' in pg.evaluate("document.querySelector('#w5Body details.full').textContent"),
              '「使い方」の 文も 予約の 流れ')
        pg.locator('#w5Help').click(); pg.wait_for_timeout(500)
        ht = T('#tgHelp') or ''
        need = ['① 5レースを入れる', '② 予算と買う馬', '③ 買い目予約', '④ 結果入力', '⑤ 結果記録', '全部的中の演出', '神様極的中', '超神様的中', '極ど的中', 'デカ的中（デカPUSH）', '思い出のレース・思い出フィギュア', '非表示']
        check(N('#tgHelp[data-kind=w5]') == 1 and all(w in ht for w in need), f'「!」→ 単勝5連勝の使い方（{[w for w in need if w not in ht]}）')
        imgs = pg.evaluate("Promise.all([...document.querySelectorAll('#tgHelp img')].map(i => fetch(i.src).then(r => [i.src.split('/').pop().split('?')[0], r.status])))")
        check(sorted(n for n, s in imgs if s == 200) == sorted(n + '.webp' for n in W5PICS), f'使い方の 絵 7まい（読める：{imgs}）')
        pg.locator('#tgHelp .pnx').click(); pg.wait_for_timeout(300)

        print('■ ④ 買い目予約 → 結果待ち・お知らせ')
        sumt = T('#w5Sum') or ''; pts = int(re.search(r'(\d+)点', sumt).group(1))
        click('#w5ResCard [data-w5act=reserve]'); pg.wait_for_timeout(1500); pg.evaluate("() => { if (window.TengelRsv) TengelRsv.drop(); }")
        recs = pg.evaluate("[...TengelLocal.mem.bets.values()].filter(b => b.kind === 'win5')")
        r0 = recs[0] if len(recs) == 1 else {}
        rid = r0.get('id', '')
        check(len(recs) == 1 and r0['rsv']['state'] == 'reserved' and r0['rsv']['start'] == '15:40' and r0['points'] == pts and r0['stake'] == pts * 100 and all(x['picks'] for x in r0['races'])
              and [x['label'] for x in r0['races']] == LABELS, f'「買い目を予約」→ 記録に 結果待ちで 入る（{pts}点・最後の発走 15:40・5レースの 買う 馬）')
        check((T('#rsvBtn .rvn') or '') == '1', f'上の「結果待ち」に数える（{T("#rsvBtn .rvn")}）')
        ni = pg.evaluate("(window.__notify.items || []).filter(x => x.id === %s)" % json.dumps(rid))
        check(len(ni) == 1 and ni[0]['body'].startswith('単勝5連勝（') and ni[0]['at'], f'発走の15分後に お知らせ（{ni}）')
        # 第4.254版（まさちゃん 2026/11/30 13:40「一度単勝5連勝の買い目を予約したら単勝5連勝は、新しくなるようにして！」）：予約すると 単勝5連勝は 新しく（5レース 空）・
        #   予約は 下の 記録の 一覧（と 上の「結果待ち」）から「結果を入れる」
        w5n = pg.evaluate("() => { const w = JSON.parse(localStorage.getItem('tengel.win5')); return { empty: w.races.every(x => !x.form), id: w.id, list: document.querySelectorAll('#w5ListCard .w5rec [data-w5act=res]').length }; }")
        check('予約済み' not in (T('#w5ResCard') or '') and N('#w5ResCard [data-w5act=res]') == 0 and w5n['empty'] and w5n['id'] is None and w5n['list'] >= 1,
              f'予約すると 単勝5連勝は 新しく（5レース 空・予約済みの 欄は なし）・予約は 下の 記録の 一覧に「結果を入れる」（{w5n}）')
        pg.locator('#rsvBtn').click(); pg.wait_for_timeout(500)
        cd = f'#rsvOv [data-w5id="{rid}"]'
        check(N(cd) == 1 and N(cd + ' .rvleg') == 5 and (T(cd + ' .lb.w5k') or '') == '5連' and '最後の発走 15:40' in (T(cd) or '') and '単勝5連勝' in (T(cd) or ''),
              '結果待ちの 一覧に 単勝5連勝（5レースの 買う 馬・最後の発走）')
        pg.locator(cd + ' [data-rv=w5result]').click(); pg.wait_for_timeout(900)
        fb = f'#w5ListCard .w5f[data-id="{rid}"]'
        check(N('#rsvOv') == 0 and N(fb + '[data-mode=result]') == 1 and pg.evaluate(f"document.querySelector('{fb} [data-k=w5blist]').hidden")
              and pg.evaluate(f"document.querySelector('{fb} [data-k=w5show] button[data-v=\"0\"]').getAttribute('aria-pressed')") == 'true',
              '「結果を入れる」→ 単勝5連勝の 記録の 結果の 欄（買い目は非表示からスタート）')
        click(fb + ' [data-k=w5show] button[data-v="1"]'); pg.wait_for_timeout(200)
        on = pg.evaluate(f"!document.querySelector('{fb} [data-k=w5blist]').hidden && document.querySelectorAll('{fb} .w5bl').length")
        click(fb + ' [data-k=w5show] button[data-v="0"]'); pg.wait_for_timeout(200)
        check(on == 5 and pg.evaluate(f"document.querySelector('{fb} [data-k=w5blist]').hidden"), '「買い目を表示」オン → 5レースの 買い目・オフ → かくす')
        picks = [x['picks'] for x in r0['races']]
        pg.locator(fb + ' [data-w5w="0"]').fill(str(picks[0][0])); pg.wait_for_timeout(200)
        click(fb + ' [data-w5act=decide]'); pg.wait_for_timeout(700)
        check(pg.evaluate("TengelLocal.mem.bets.get(%s).rsv.state" % json.dumps(rid)) == 'reserved' and '結果待ち' in (T(fb + ' [data-k=w5st]') or ''),
              '1レースだけ 当たりを 入れて「結果を決める」→ まだ 決めない（5つ 入れてね）')

        print('■ ④ 結果を決める → 演出 → 金額')
        pg.evaluate(SPY)
        for i in range(5): pg.locator(fb + f' [data-w5w="{i}"]').fill(str(picks[i][0]))
        pg.wait_for_timeout(200)
        want = kind_of([zone(NS[i], picks[i][0]) for i in range(5)])
        check('的中' in (T(fb + ' [data-k=w5st]') or '') and N(fb + ' .w5mk.o') == 5, '5レース全部 当たり → ○ が5つ・「的中」')
        click(fb + ' [data-w5act=decide]'); pg.wait_for_timeout(1200)
        fx = pg.evaluate('window.__fxs')
        r1 = pg.evaluate("TengelLocal.mem.bets.get(%s)" % json.dumps(rid))
        check(len(fx) == 1 and fx[0]['force'] == want and len(fx[0]['w5']) == 5 and all(x['hit'] for x in fx[0]['w5']) and [x['label'] for x in fx[0]['w5']] == LABELS,
              f'演出：1着の 人気で 決まる（{[zone(NS[i], picks[i][0]) for i in range(5)]} → {fx[0]["force"] if fx else None}・5レースの 行）')
        check(r1['rsv']['state'] == 'done' and r1['rsv']['judged']['state'] == '的中' and r1['rsv']['fx'] == want and r1['payout'] is None,
              f'結果を 記録（的中・出した 演出 {r1["rsv"].get("fx")}）')
        check(N(fb + '[data-mode=amount]') == 1 and N(fb + ' [data-w5act=amt]') == 1 and N(fb + ' [data-w5act=later]') == 1 and pg.evaluate(f"document.querySelector('{fb} [data-w5k=stake]').value") == str(pts * 100),
              '演出の 後は 金額の 欄（購入額・払戻・「記録する」「後で入れる」）')
        check((T('#rsvBtn .rvn') or '') == '0' and not pg.evaluate("(window.__notify.items || []).some(x => x.id === %s)" % json.dumps(rid)), '結果待ち・お知らせから 外れる')
        pg.locator(fb + ' [data-w5k=payout]').fill('128600'); pg.wait_for_timeout(200)
        check('おめでとう' in (T(fb + ' [data-k=w5st]') or '') and '+' in (T(fb + ' [data-k=w5st] .balance') or ''), '払戻を 入れると 収支（プラス）')
        click(fb + ' [data-w5act=amt]'); pg.wait_for_timeout(900)
        r1 = pg.evaluate("TengelLocal.mem.bets.get(%s)" % json.dumps(rid))
        check(r1['payout'] == 128600 and r1['stake'] == pts * 100 and N(fb) == 0 and '128,600' in (T(f'#w5ListCard .w5rec[data-id="{rid}"]') or ''), '「記録する」→ 金額を 記録・欄を 閉じる')
        click(f'#w5ListCard .w5rec[data-id="{rid}"] [data-w5act=res]'); pg.wait_for_timeout(500)
        check(N(fb + '[data-mode=edit]') == 1 and N(fb + ' [data-w5w]') == 5 and N(fb + ' [data-w5k=payout]') == 1 and N(fb + ' [data-w5act=esave]') == 1 and N(fb + ' [data-w5act=memtog]') == 1,
              '決めた記録を 開く → 全部の 欄（直す 形）・「思い出のレースに記録する」')

        print('■ ④ 思い出（思い出のレース・思い出ボード・フィギュア）')
        click(fb + ' [data-w5act=memtog]'); pg.wait_for_timeout(900)
        check(bool(pg.evaluate("TengelLocal.mem.bets.get(%s).mem" % json.dumps(rid))) and '★思い出' in (T(f'#w5ListCard .w5rec[data-id="{rid}"]') or '') and N(fb + ' [data-w5act=memopen]') == 1,
              '「思い出のレースに記録する」→ ★思い出・「思い出ボードを見る」')
        ml = pg.evaluate("window.TengelMem ? TengelMem.list().filter(x => x.id === %s) : []" % json.dumps(rid))
        mg = pg.evaluate("window.TengelMem ? TengelMem.get(%s) : null" % json.dumps(rid))
        check(len(ml) == 1 and ml[0]['race'].startswith('単勝5連勝（') and ml[0]['info']['race'] == '単勝5連勝' and len(ml[0]['info']['lines']) == 2 and '128,600' in ml[0]['info']['money'] and mg and mg['id'] == rid,
              f'思い出フィギュアに わたす 思い出のレースに 入る（{ml[0]["info"] if ml else None}）')
        click(fb + ' [data-w5act=memopen]'); pg.wait_for_timeout(900)
        mb = T('#fxOv') or ''
        check(N('#fxOv.mem') == 1 and '単勝5連勝の5レースの結果' in mb and N('#fxOv .brows > li') == 5 and f'単勝5連勝 {pts}点' in mb and all(l in mb for l in LABELS),
              '思い出ボード：5レースの 行・買い目（単勝5連勝 ○点・レースごとの 馬）')
        pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(400)
        tab(pg, 'rec')
        row = f'.memtop [data-w5mid="{rid}"]'
        check(N(row) == 1 and (T(row + ' .lr-r') or '') == '5連' and '単勝5連勝' in (T(row) or ''), '記録タブの「思い出のレース」に 単勝5連勝')
        click(row + ' [data-act=w5memopen]'); pg.wait_for_timeout(800)
        check(N('#fxOv.mem') == 1 and N('#fxOv .brows > li') == 5, '押すと 思い出ボード')
        pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(400)
        tab(pg, 'win5')

        print('■ ④ 直す（記録を保存）')
        if not N(fb): click(f'#w5ListCard .w5rec[data-id="{rid}"] [data-w5act=res]'); pg.wait_for_timeout(500)
        check(N(fb + '[data-mode=edit]') == 1, 'タブを 行き来しても 開いていた 記録は 開いた まま')
        bad = next(x['no'] for x in FORMS[0]['rows'] if x['no'] not in picks[0])
        pg.locator(fb + ' [data-w5w="0"]').fill(str(bad)); pg.wait_for_timeout(200)
        click(fb + ' [data-w5act=esave]'); pg.wait_for_timeout(900)
        r1 = pg.evaluate("TengelLocal.mem.bets.get(%s)" % json.dumps(rid))
        check(r1['rsv']['judged']['state'] == '不的中' and r1['rsv']['judged']['marks'][0] == '×' and r1['rsv']['fx'] == want and len(pg.evaluate('window.__fxs')) == 1,
              '1着を 直して「記録を保存」→ 不的中に・演出は もう 出さない（1つの記録に1回）')
        check(N(fb) == 1, '直したあとも 欄は 開いた まま')
        click(f'#w5ListCard .w5rec[data-id="{rid}"] [data-w5act=res]'); pg.wait_for_timeout(300)

        print('■ ④ 演出の 決まり（5レース全部的中 のとき）')
        now = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')

        def doc(i, wins_picks, start='15:40'):
            ps = [p_ for _, p_ in wins_picks]
            pts_ = 1
            for p_ in ps: pts_ *= len(p_)
            return {'id': f'{D1.replace("-", "")}-win5-t{i}', 'kind': 'win5', 'date': D1, 'budget': 3000, 'mode': 'pick', 'points': pts_, 'stake': pts_ * 100, 'payout': None, 'other': '', 'note': '',
                    'races': [{'form': FORMS[k], 'sel': ['人気'], 'picks': ps[k], 'win': '', 'label': LABELS[k], 'L': 'A', 'kubun': 'A'} for k in range(5)],
                    'rsv': {'state': 'reserved', 'at': now, 'start': start}, 'createdAt': now, 'updatedAt': now}
        # [(1着, 買う 馬)…]：n＝12・14・12・16・12。人気＝1・6・11／中穴＝4・9・2（12頭）・2・7・12（14頭）・16・5・10（16頭）／大穴＝7・12・5（12頭）／超大穴＝14・3・8（16頭）／対象外＝13（16頭）
        CASES = [('人気だけ → デカPUSH（big）', [('1', [1]), ('1', [1]), ('1', [1]), ('1', [1]), ('1', [1])], 'big'),
                 ('中穴 1つ → 極ど的中（sd）', [('4', [4]), ('1', [1]), ('6', [6]), ('11', [11]), ('1', [1])], 'sd'),
                 ('中穴 2つ → 超神様的中（sgd）', [('4', [4]), ('2', [2]), ('1', [1]), ('1', [1]), ('1', [1])], 'sgd'),
                 ('中穴 3つ → 超神様的中（sgd）', [('9', [9]), ('7', [7]), ('2', [2]), ('1', [1]), ('6', [6])], 'sgd'),
                 ('大穴 1つ → 神様極的中（gk）', [('7', [7]), ('1', [1]), ('1', [1]), ('1', [1]), ('1', [1])], 'gk'),
                 ('超大穴 1つ → 神様極的中（gk）', [('1', [1]), ('1', [1]), ('1', [1]), ('14', [14]), ('1', [1])], 'gk'),
                 ('13番人気 → 神様極的中（gk）', [('1', [1]), ('1', [1]), ('1', [1]), ('13', [13]), ('1', [1])], 'gk'),
                 ('中穴 2つ ＋ 大穴 → 神様極的中（gk：大穴が 先）', [('4', [4]), ('2', [2]), ('7', [7]), ('1', [1]), ('1', [1])], 'gk'),
                 ('同着（6.4・両方 買った）→ 穴の 大きい 4（中穴）→ 極ど的中（sd）', [('6.4', [6, 4]), ('1', [1]), ('1', [1]), ('1', [1]), ('1', [1])], 'sd'),
                 ('同着（6.4・6 だけ 買った）→ 当たった 6（人気）→ デカPUSH（big）', [('6.4', [6]), ('1', [1]), ('1', [1]), ('1', [1]), ('1', [1])], 'big')]
        pg.evaluate("(L) => TengelLocal.putBets(L)", [doc(i, c[1]) for i, c in enumerate(CASES)]); pg.wait_for_timeout(900)
        check((T('#rsvBtn .rvn') or '') == str(len(CASES)), f'入れた 予約 {len(CASES)}つ が 結果待ちに')
        for i, (lab, wp, k) in enumerate(CASES):
            did = f'{D1.replace("-", "")}-win5-t{i}'; fbx = f'#w5ListCard .w5f[data-id="{did}"]'
            click(f'#w5ListCard .w5rec[data-id="{did}"] [data-w5act=res]'); pg.wait_for_timeout(400)
            for j, (w, _) in enumerate(wp): pg.locator(fbx + f' [data-w5w="{j}"]').fill(w)
            n0 = len(pg.evaluate('window.__fxs'))
            click(fbx + ' [data-w5act=decide]'); pg.wait_for_timeout(900)
            fx = pg.evaluate('window.__fxs')
            got = fx[-1]['force'] if len(fx) > n0 else None
            check(got == k, f'{lab}（{got}）')
            if N(fbx + ' [data-w5act=later]'): click(fbx + ' [data-w5act=later]'); pg.wait_for_timeout(500)
        # 打って いる 間に 記録が かわった（ほかの 記録の 保存・かき直しが 来た）→ 打った 字は のこる・そのまま「結果を決める」で 決まる（pass2 で 見つけた：前は 記録の 字に もどって 決まらなかった）
        kdoc = doc(80, [('4', [4]), ('1', [1]), ('1', [1]), ('1', [1]), ('1', [1])]); kid = kdoc['id']      # ① だけ 中穴（4）→ 極ど的中
        pg.evaluate("(L) => TengelLocal.putBets(L)", [kdoc]); pg.wait_for_timeout(700)
        fbx = f'#w5ListCard .w5f[data-id="{kid}"]'
        click(f'#w5ListCard .w5rec[data-id="{kid}"] [data-w5act=res]'); pg.wait_for_timeout(400)
        for j, w in enumerate(['4', '1', '1', '1', '1']): pg.locator(fbx + f' [data-w5w="{j}"]').fill(w)
        d81 = doc(81, [('1', [1])] * 5); d81['rsv'] = {'state': 'done', 'at': now, 'start': '15:40', 'judged': {'state': '的中', 'marks': ['○'] * 5}, 'fx': 'big'}      # 決めた 記録（結果待ちには 数えない）
        pg.evaluate("(L) => TengelLocal.putBets(L)", [d81]); pg.wait_for_timeout(500)      # 打って いる 間に べつの 記録が ふえた（かき直しは 欄を はなれる まで 待つ）
        n0 = len(pg.evaluate('window.__fxs'))
        pg.locator(fbx + ' [data-w5act=decide]').click(); pg.wait_for_timeout(900)
        rk = pg.evaluate("TengelLocal.mem.bets.get(%s)" % json.dumps(kid)); fx = pg.evaluate('window.__fxs')
        check(len(fx) == n0 + 1 and fx[-1]['force'] == 'sd' and rk['rsv']['state'] == 'done' and [r['win'] for r in rk['races']] == ['4', '1', '1', '1', '1'],
              f'打っている間に 記録の かき直しが 来ても、打った 1着は のこる →「結果を決める」で 決まる（{fx[-1]["force"] if len(fx) > n0 else None}・{rk["rsv"]["state"]}）')
        if N(fbx + ' [data-w5act=later]'): click(fbx + ' [data-w5act=later]'); pg.wait_for_timeout(500)
        # 外れ（1つでも × なら その とき 決まる）
        mdoc = doc(90, [('', [1]), ('', [1]), ('', [1]), ('', [1]), ('', [1])]); mid = mdoc['id']
        pg.evaluate("(L) => TengelLocal.putBets(L)", [mdoc]); pg.wait_for_timeout(700)
        fbx = f'#w5ListCard .w5f[data-id="{mid}"]'
        click(f'#w5ListCard .w5rec[data-id="{mid}"] [data-w5act=res]'); pg.wait_for_timeout(400)
        pg.locator(fbx + ' [data-w5w="2"]').fill('6'); pg.wait_for_timeout(200)
        n0 = len(pg.evaluate('window.__fxs'))
        click(fbx + ' [data-w5act=decide]'); pg.wait_for_timeout(900)
        rm = pg.evaluate("TengelLocal.mem.bets.get(%s)" % json.dumps(mid)); fx = pg.evaluate('window.__fxs')
        check(len(fx) == n0 + 1 and fx[-1]['force'] == 'miss' and rm['rsv']['judged']['state'] == '不的中' and rm['payout'] == 0,
              f'外れ：③だけ 外れを 入れて「結果を決める」→ そのとき決まる・ハズレのボード（miss）・払戻 0（{fx[-1]["force"] if len(fx) > n0 else None}・{rm["payout"]}）')
        # 「後で入れる」
        r_later = pg.evaluate("TengelLocal.mem.bets.get(%s)" % json.dumps(f'{D1.replace("-", "")}-win5-t0'))
        check(r_later['rsv']['state'] == 'done' and r_later['payout'] is None and r_later['stake'] == 100, '「後で入れる」→ 結果は 記録・金額は後から（払戻は 空）')
        click(f'#w5ListCard .w5rec[data-id="{D1.replace("-", "")}-win5-t0"] [data-w5act=res]'); pg.wait_for_timeout(400)
        check(N(f'#w5ListCard .w5f[data-id="{D1.replace("-", "")}-win5-t0"][data-mode=edit]') == 1, '後から 開くと 直す 形（金額の 欄も ある）')
        click(f'#w5ListCard .w5rec[data-id="{D1.replace("-", "")}-win5-t0"] [data-w5act=res]'); pg.wait_for_timeout(300)
        # 的中エフェクト オフ → 演出なし
        pg.evaluate("TengelFx.set({ effects: false })")
        odoc = doc(91, [('1', [1])] * 5); oid = odoc['id']
        pg.evaluate("(L) => TengelLocal.putBets(L)", [odoc]); pg.wait_for_timeout(700)
        fbx = f'#w5ListCard .w5f[data-id="{oid}"]'
        click(f'#w5ListCard .w5rec[data-id="{oid}"] [data-w5act=res]'); pg.wait_for_timeout(400)
        for j in range(5): pg.locator(fbx + f' [data-w5w="{j}"]').fill('1')
        n0 = len(pg.evaluate('window.__fxs'))
        click(fbx + ' [data-w5act=decide]'); pg.wait_for_timeout(900)
        ro = pg.evaluate("TengelLocal.mem.bets.get(%s)" % json.dumps(oid))
        check(len(pg.evaluate('window.__fxs')) == n0 and ro['rsv']['state'] == 'done' and not ro['rsv'].get('fx') and N(fbx + '[data-mode=amount]') == 1,
              '設定の「的中エフェクト」が オフ → 演出は 出さない（結果は 記録・金額の 欄）')
        click(fbx + ' [data-w5act=later]'); pg.wait_for_timeout(400)

        print('■ ④ 前の 版の 記録・消す')
        old = [{'id': 'w5-old-done', 'kind': 'win5', 'date': '2026-11-15', 'budget': 3000, 'mode': 'pick', 'points': 1, 'stake': 100, 'payout': 0, 'other': '', 'note': '',
                'races': [{'form': FORMS[k], 'sel': ['人気'], 'picks': [1], 'win': 6 if k == 0 else 1, 'label': LABELS[k]} for k in range(5)], 'createdAt': now, 'updatedAt': now},
               {'id': 'w5-old-wait', 'kind': 'win5', 'date': D1, 'budget': 3000, 'mode': 'pick', 'points': 1, 'stake': 100, 'payout': None, 'other': '', 'note': '',
                'races': [{'form': FORMS[k], 'sel': ['人気'], 'picks': [1], 'win': None, 'label': LABELS[k]} for k in range(5)], 'createdAt': now, 'updatedAt': now}]
        pg.evaluate("(L) => TengelLocal.putBets(L)", old); pg.wait_for_timeout(800)
        check('開く' in (T('#w5ListCard .w5rec[data-id="w5-old-done"] [data-w5act=res]') or '') and '結果を入れる' in (T('#w5ListCard .w5rec[data-id="w5-old-wait"] [data-w5act=res]') or '')
              and (T('#rsvBtn .rvn') or '') == '1', '前の 版の 記録：1着が 入っていれば 決めた記録・入っていなければ 結果待ち（予約と 同じ）')
        click('#w5ListCard .w5rec[data-id="w5-old-wait"] [data-w5act=res]'); pg.wait_for_timeout(400)
        dl = '#w5ListCard .w5f[data-id="w5-old-wait"] [data-w5act=rdel]'
        click(dl); pg.wait_for_timeout(300)
        check('本当に消す？' in (T(dl) or ''), '「予約を消す」→「本当に消す？」')
        click(dl); pg.wait_for_timeout(800)
        check(not pg.evaluate("TengelLocal.mem.bets.has('w5-old-wait')") and (T('#rsvBtn .rvn') or '') == '0', 'もう一度押すと 消える・結果待ちから 外れる')
        # 予約の 欄：新しい 単勝5連勝
        click('#w5ResCard [data-w5act=new]'); click('#w5ResCard [data-w5act=new]'); pg.wait_for_timeout(600)
        check(N('#w5Races .w5race .w5empty') == 5 and N('#w5ResCard [data-w5act=reserve][disabled]') == 1, '「新しい単勝5連勝にする」→ 5レースは 空・予約は まだ 押せない')
        b.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)
check(not errs, f'ページの エラーなし（{errs[:3]}）')
print()
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
