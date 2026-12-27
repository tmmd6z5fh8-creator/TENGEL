# 第4.252版の テスト（まさちゃん 2026/11/30 07:57）
#   「単勝5連勝の予約のお知らせは、いちばん遅い発走の15分後に来るよ。ここは、通知が来る時間を自分で選べる様にして！」
#   「演出は大穴がいちばん強いよ（中穴2つ＋大穴なら神様極的中）。ここは、大穴以上が1番強いね！」
#   ① 予約の 欄の「🔔 結果確認のお知らせ」：最後の 発走の 5分〜2時間後・時刻を 指定する・お知らせしない（初めは 15分後）・作業中に 覚える
#   ② 予約 → 記録の rsv.ntf・お知らせの 時刻（日本時間）・知らせの 字
#   ③ 予約した 後も 変えられる（時刻を 指定する・時計の 欄・お知らせしない・2時間後）→ すぐ 記録と お知らせ・結果待ちの 一覧・設定の 字
#   ④ 結果を 決めたら 欄は 出さない・お知らせも 消える
#   ⑤ 新しい WIN5 にも 引きつぐ・発走時刻が ない とき（時刻を 指定する）・前の 版の 予約（rsv.ntf なし＝15分後）・0時を こえる 時刻・過ぎた 時刻
#   ⑥ 演出：大穴 以上（大穴・超大穴・13番人気〜）が 1つでも 神様極的中（中穴が 何個 あっても）
#   ⑦ 使い方（「!」）・説明書の 文・設定の 文
#   ⑧ 08:40「推し馬と思い出フィギュアのアイコンにもアプリの最初は、鍵を付けて！…」：初めは 🔒・押すと 説明・作戦会議で やりたい レースを 予約 → 推し馬・思い出の レースを 記録 → 思い出フィギュア・ずっと 解放・前の 版から 使って いる 人・しるしが ない → また 🔒
#   python3 test_v252.py
import datetime, json, os, re, shutil, subprocess, sys, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
src, note, tgt, man, bm, sa = rd('src.html'), rd('pt_note.js'), rd('app_target.py'), rd('manual/content_app.html'), rd('manual/build_manual.py'), rd('manual/tools/shots_app.py')
print('■ ファイル')
check('const W5NTF_M = [5, 10, 15, 20, 30, 45, 60, 90, 120], W5NTF_DEF = 15;' in src and 'function w5NtfAt(date, start, ntf)' in src and 'function w5NtfChanged(save, el)' in src
      and "ntf: w5NtfNorm(w.ntf) } };" in src and src.count('+ w5NtfHTML(') == 2, '単勝5連勝の 予約（src.html）：お知らせの時刻の 欄（予約の 前と 予約済み）・記録の rsv.ntf')
check("at: w5FireAt(b), title: '結果を確認しよう！'" in src and "fa = w5FireAt(b), off = w5NtfNorm(b.rsv && b.rsv.ntf).off" in src and 'n5 = w5Pending().filter(b => w5FireAt(b)).length' in src,
      'お知らせ（syncNotify）・結果待ちの 一覧・設定の 数は 選んだ 時刻')
check(re.search(r"\('WIN5', '単勝5連勝', \d+\)", tgt) is not None, 'App Store版の 言いかえの 数（WIN5：第4.252版 58 → 第4.254版 61 …）')
check('「<b>🔔 結果確認のお知らせ</b>」でお知らせの時刻を選べるよ' in note and "t: '1着に<b>大穴以上</b>（7番人気〜）が1つでも（中穴が何個あってもこっち）'" in note and '発走の15分後に お知らせ）' not in note,
      '使い方（pt_note.js）：お知らせの時刻を選べる・神様極的中は 大穴以上')
check('<span class="ui alt">🔔 結果確認のお知らせ</span>で選べるよ' in man and '<td>大穴以上（7番人気〜）が1つでも（中穴がいくつあってもこっち）</td>' in man and '<b>結果確認のお知らせ</b><span>' in man
      and "[('.w5ntf',), ('[data-w5act=reserve]',)]" in bm and "['.w5ntf', '[data-w5act=reserve]']" in sa, '説明書：お知らせの時刻・神様極的中は 大穴以上・写真の 印（.w5ntf）')

print('■ アプリ（App Store版を localhost でアプリ版として 開く）')
from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v252'); PORT = 8893; APP = f'http://localhost:{PORT}/APP/'
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL,
               env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read()
check('WIN5' not in html and '（単勝5連勝は予約の欄で選んだ時刻）' in html and '🔕 この単勝5連勝のお知らせはしないよ' in html, 'App Store版の 中は「単勝5連勝」（設定の 文・知らせの 字）')
assert "window.__NATIVE = location.protocol === 'tengel:';" in html
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = re.search(r'\nFAKE = """(.*?)"""', rd(os.path.join(W, 'test_native.py')), re.S).group(1)
JST = datetime.timezone(datetime.timedelta(hours=9)); NOW = datetime.datetime.now(JST)
D1 = (NOW + datetime.timedelta(days=1)).strftime('%Y-%m-%d'); D2 = (NOW + datetime.timedelta(days=2)).strftime('%Y-%m-%d')
ms = lambda d, hm: int(datetime.datetime.strptime(f'{d} {hm}', '%Y-%m-%d %H:%M').replace(tzinfo=JST).timestamp() * 1000)


def w5odds(n, tan1):
    xs = [tan1] + [round(tan1 + 1.9 * i + 0.35 * i * i, 1) for i in range(1, n)]
    return [{"no": (i * 5) % n + 1, "tan": str(x), "fuku": ""} for i, x in enumerate(xs)]


RACES = [('ひがし', 9, 1600, 12, '良', 1.8, 12.0, '14:25'), ('にし', 10, 1800, 14, '良', 2.0, 30.0, '14:50'), ('ひがし', 10, 1400, 12, '稍重', 3.0, 70.0, '15:05'),
         ('にし', 11, 2000, 16, '良', 3.2, 80.0, '15:25'), ('ひがし', 11, 1600, 12, '良', 1.5, 9.0, '15:40')]
FORMS = [{"venue": v, "date": D1, "r": str(r), "dist": str(d), "surface": "芝", "baba": b, "n": str(n), "rows": w5odds(n, t1), "tan1": "", "s1": str(s1), "s1combo": "", "s5": "", "s5combo": "",
          "s10": "", "s10combo": "", "start": stt} for v, r, d, n, b, t1, s1, stt in RACES]
NOSTART = [dict(f, start='') for f in FORMS]
NS = [int(f['n']) for f in FORMS]
W5 = {"id": None, "fixed": False, "date": D1, "budget": "3000", "mode": "pick", "randAll": False, "stake": "", "payout": "", "other": "", "note": "",
      "races": [{"form": f, "sel": None, "win": "", "picks": None, "man": None} for f in FORMS]}
no_of = lambda n, k: ((k - 1) * 5) % n + 1      # k番人気の 馬番（w5odds）


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
        except Exception: pass
        pg.wait_for_timeout(150)


errs = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE)
        ctx.add_init_script("if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('tengel.win5', %s); }" % json.dumps(json.dumps(W5, ensure_ascii=False)))
        ctx.expose_binding('__saveBackup', lambda s, t: None); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
        ctx.route('**/__native/autobackup.json', lambda route: route.fulfill(status=404, body='not found'))
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1800); gate(pg); pg.wait_for_timeout(700)
        pg.evaluate("TengelFx.set({ effects: false })")
        T = lambda s: pg.evaluate("(s) => { const e = document.querySelector(s); return e ? e.innerText : null; }", s)
        N = lambda s: pg.evaluate("(s) => document.querySelectorAll(s).length", s)
        LS = lambda: pg.evaluate("JSON.parse(localStorage.getItem('tengel.win5') || '{}')")
        REC = lambda i: pg.evaluate("(i) => TengelLocal.mem.bets.get(i) || null", i)
        ITEMS = lambda i: pg.evaluate("(i) => (window.__notify.items || []).filter(x => x.id === i)", i)
        TOAST = lambda: pg.evaluate("(() => { const t = document.querySelector('#toast'); return t && !t.hidden ? t.textContent : ''; })()")

        def calm():
            pg.evaluate("() => { try { document.activeElement && document.activeElement.blur && document.activeElement.blur(); window.TengelNumpad && TengelNumpad.hide(); } catch (e) {} }"); pg.wait_for_timeout(80)

        def tab(name):
            calm(); pg.locator(f'.tabbar button[data-tab={name}]').click(); pg.wait_for_timeout(700)

        def pick(v, wait=900, k='w5Ntf'):
            pg.locator('#' + k).select_option(v); pg.wait_for_timeout(wait)

        def settime(v, wait=1400, k='w5Ntf'):
            pg.locator(f'#{k}T').fill(v); pg.locator(f'#{k}T').dispatch_event('change'); pg.wait_for_timeout(wait)

        print('■ ① 予約の 欄の「🔔 結果確認のお知らせ」')
        tab('win5')
        opts = pg.evaluate("[...document.querySelectorAll('#w5ResCard #w5Ntf option')].map(o => [o.value, o.textContent])")
        check(N('#w5ResCard .w5ntf') == 1 and [o[0] for o in opts] == ['5', '10', '15', '20', '30', '45', '60', '90', '120', 't', 'off']
              and [o[1] for o in opts][:9] == [f'最後の発走の{x}後' for x in ('5分', '10分', '15分', '20分', '30分', '45分', '1時間', '1時間30分', '2時間')] and opts[9][1] == '時刻を指定する' and opts[10][1] == 'お知らせしない',
              f'予約の欄に「🔔 結果確認のお知らせ」（最後の発走の5分〜2時間後・時刻を指定する・お知らせしない：{[o[1] for o in opts]}）')
        nt = T('#w5NtfNote') or ''
        check(pg.evaluate("document.querySelector('#w5Ntf').value") == '15' and pg.evaluate("document.querySelector('#w5NtfT').hidden") and '最後の発走 15:40 → 15:55にお知らせするよ' in nt,
              f'初めは最後の発走の15分後（{nt!r}）・時計の 欄は かくれている')
        lab = pg.evaluate("(() => { const r = document.querySelector('.w5ntf').getBoundingClientRect(), c = document.querySelector('#w5ResCard').getBoundingClientRect(), s = document.querySelector('#w5Ntf').getBoundingClientRect(), bt = document.querySelector('#w5ResCard [data-w5act=reserve]').getBoundingClientRect(); return { inCard: r.left >= c.left && r.right <= c.right + 0.5, sel: s.width, above: r.bottom <= bt.top, h: s.height }; })()")
        check(lab['inCard'] and lab['sel'] >= 200 and lab['above'] and lab['h'] >= 36, f'欄は カードの 中・選ぶ 欄は 広く・「買い目を予約」の 上（{lab}）')
        pick('30')
        nt = T('#w5NtfNote') or ''
        check(LS().get('ntf') == {'m': 30} and '15:40 → 16:10にお知らせするよ' in nt and pg.evaluate("document.querySelector('#w5NtfT').value") == '16:10',
              f'「最後の発走の30分後」→ 作業中に 覚える（{LS().get("ntf")}）・16:10（{nt!r}）')

        print('■ ② 予約 → 記録・お知らせ')
        calm(); pg.locator('#w5ResCard [data-w5act=reserve]').click(); pg.wait_for_timeout(1300)
        tt = pg.evaluate("() => { const o = document.querySelector('#rsvOk'), t = o ? o.innerText.replace(/\\s+/g, ' ') : ''; if (window.TengelRsv) TengelRsv.drop(); return t; }")      # 第4.320版：下の 知らせ → 予約できた 窓
        recs = pg.evaluate("[...TengelLocal.mem.bets.values()].filter(b => b.kind === 'win5')")
        r0 = recs[0] if len(recs) == 1 else {}; rid = r0.get('id', '')
        check(len(recs) == 1 and r0['rsv'] == {**r0['rsv'], 'state': 'reserved', 'start': '15:40', 'ntf': {'m': 30}}, f'「買い目を予約」→ 記録の rsv.ntf＝30分後（{r0.get("rsv")}）')
        it = ITEMS(rid)
        check(len(it) == 1 and it[0]['at'] == ms(D1, '16:10') and it[0]['body'].startswith('単勝5連勝（'), f'お知らせは 16:10（日本時間：{it}）')
        check('予約できたよ！' in tt and '🔔 16:10に「結果を確認しよう！」とお知らせするよ' in tt, f'予約できた 窓「🔔 16:10に…お知らせするよ」（{tt!r}）')

        print('■ ③ 予約した 後も 変えられる（第4.254版：予約すると 予約の 欄は 新しく なる → 下の「WIN5の記録」の「結果を入れる」の欄で）')
        # 第4.254版（まさちゃん 2026/11/30 13:40「一度単勝5連勝の買い目を予約したら単勝5連勝は、新しくなるようにして！」）：ページの 予約の 欄は 新しい 単勝5連勝（選び方 30分後は 引きつぐ）
        check('予約済み' not in (T('#w5ResCard') or '') and N('#w5ResCard .w5ntf') == 1 and pg.evaluate("document.querySelector('#w5Ntf').value") == '30' and LS().get('id') is None,
              '予約すると 予約の 欄は 新しい 単勝5連勝（お知らせの 選び方 30分後は 引きつぐ）')
        RK = 'w5RNtf'
        calm(); pg.locator(f'#w5ListCard .w5rec[data-id="{rid}"] [data-w5act=res]').click(); pg.wait_for_timeout(600)
        rf = f'#w5ListCard .w5f[data-id="{rid}"]'
        check(N(rf + f' .w5ntf[data-rid="{rid}"] #{RK}') == 1 and pg.evaluate(f"document.querySelector('#{RK}').value") == '30' and '15:40 → 16:10にお知らせするよ' in (T(f'#{RK}Note') or ''),
              '「WIN5の記録」の「結果を入れる」の 欄にも お知らせの時刻（30分後・16:10）')
        pick('t', 1300, RK)
        check(not pg.evaluate(f"document.querySelector('#{RK}T').hidden") and pg.evaluate(f"document.querySelector('#{RK}T').value") == '16:10' and REC(rid)['rsv']['ntf'] == {'t': '16:10'} and ITEMS(rid)[0]['at'] == ms(D1, '16:10'),
              f'「時刻を指定する」→ 時計の 欄（前の 時刻 16:10から）・記録も {REC(rid)["rsv"].get("ntf")}')
        settime('17:05', 1400, RK)
        tt = TOAST()
        check(REC(rid)['rsv']['ntf'] == {'t': '17:05'} and ITEMS(rid)[0]['at'] == ms(D1, '17:05') and '🔔 お知らせを17:05にしたよ' in tt and (T(f'#{RK}Note') or '') == '17:05にお知らせするよ（最後の発走 15:40）',
              f'時刻を 17:05に → すぐ 記録と お知らせ（{tt!r}）')
        pg.evaluate(f"() => {{ const t = document.querySelector('#{RK}T'); t.value = '17:20'; t.dispatchEvent(new Event('input', {{ bubbles: true }})); }}"); pg.wait_for_timeout(300)      # 打って いる 途中（input だけ）
        mid = REC(rid)['rsv']['ntf']; pg.wait_for_timeout(1300)
        check(mid == {'t': '17:05'} and REC(rid)['rsv']['ntf'] == {'t': '17:20'} and ITEMS(rid)[0]['at'] == ms(D1, '17:20'), f'時計の 欄に 打っている間は 少し 待って 書く（{mid} → {REC(rid)["rsv"]["ntf"]}）')
        calm(); pick('off', 1300, RK)
        tt = TOAST()
        check(REC(rid)['rsv']['ntf'] == {'off': True} and not ITEMS(rid) and '🔕 この単勝5連勝のお知らせはしないよ' in tt and 'お知らせはしないよ' in (T(f'#{RK}Note') or '') and (T('#rsvBtn .rvn') or '') == '1',
              f'「お知らせしない」→ お知らせを 消す・結果待ちには 残る（{tt!r}）')
        pg.locator('#rsvBtn').click(); pg.wait_for_timeout(500)
        cd = f'#rsvOv [data-w5id="{rid}"]'
        check('最後の発走 15:40（お知らせなし）' in (T(cd + ' .rvm') or ''), f'結果待ちの 一覧：「（お知らせなし）」（{T(cd + " .rvm")!r}）')
        pg.locator('#rsvOv [data-rv=close]').click(); pg.wait_for_timeout(300)
        pick('120', 1300, RK)
        check(REC(rid)['rsv']['ntf'] == {'m': 120} and ITEMS(rid)[0]['at'] == ms(D1, '17:40') and pg.evaluate(f"document.querySelector('#{RK}T').hidden"), '「2時間後」→ 17:40')
        pg.locator('#rsvBtn').click(); pg.wait_for_timeout(500)
        check('最後の発走 15:40（お知らせ 17:40）' in (T(cd + ' .rvm') or ''), f'結果待ちの 一覧：「（お知らせ 17:40）」（{T(cd + " .rvm")!r}）')
        pg.locator('#rsvOv [data-rv=close]').click(); pg.wait_for_timeout(300)
        check(LS().get('ntf') == {'m': 30} and pg.evaluate("document.querySelector('#w5Ntf').value") == '30', '記録の 欄で 変えても 新しい 単勝5連勝の 選び方（30分後）はそのまま')
        tab('set')
        sn = T('#setNotify') or ''
        check('（単勝5連勝は予約の欄で選んだ時刻）' in sn and 'お知らせを待っている単勝5連勝：1件' in sn, f'設定の「結果確認のお知らせ」（{sn[:160]!r}）')
        tab('win5')
        if not N(f'#{RK}'): calm(); pg.locator(f'#w5ListCard .w5rec[data-id="{rid}"] [data-w5act=res]').click(); pg.wait_for_timeout(600)
        check(pg.evaluate(f"document.querySelector('#{RK}').value") == '120', 'タブを 行き来しても 2時間後の まま')

        print('■ ④ 結果を決めたら 欄は 出さない')
        fb = f'#w5ListCard .w5f[data-id="{rid}"]'
        if not N(fb): pg.locator(f'#w5ListCard .w5rec[data-id="{rid}"] [data-w5act=res]').click(); pg.wait_for_timeout(600)      # 第4.254版：③で もう 開いて いる（もう 1回 押すと 閉じる）
        picks = [x['picks'] for x in REC(rid)['races']]
        for i in range(5): pg.locator(fb + f' [data-w5w="{i}"]').fill(str(picks[i][0]))
        calm(); pg.locator(fb + ' [data-w5act=decide]').click(); pg.wait_for_timeout(1400)
        if N('#fxOv'): pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(400)
        check(REC(rid)['rsv']['state'] == 'done' and not ITEMS(rid) and N('#w5ListCard .w5ntf') == 0 and REC(rid)['rsv']['ntf'] == {'m': 120},
              '結果を決めた → お知らせは 消える・記録の 欄に お知らせの 欄は 出さない（記録の ntf は のこる）')

        print('■ ⑤ 新しい WIN5・発走時刻が ない・前の 版の 予約・0時を こえる・過ぎた 時刻')
        b1 = pg.locator('#w5ResCard [data-w5act=new]'); calm(); b1.click(); pg.wait_for_timeout(200); pg.locator('#w5ResCard [data-w5act=new]').click(); pg.wait_for_timeout(700)
        check(LS().get('ntf') == {'m': 30} and LS().get('id') is None and pg.evaluate("document.querySelector('#w5Ntf').value") == '30'
              and '5レースに発走時刻が入っていないので' in (T('#w5NtfNote') or ''), f'新しい WIN5 にも 30分後を 引きつぐ・5レースが ないときは 知らせる（{T("#w5NtfNote")!r}）')
        def scene(w5, wait=900):
            """作業中の 単勝5連勝（tengel.win5）を入れて 開き直す（アプリの 中身には さわらない）"""
            pg.evaluate("(w) => localStorage.setItem('tengel.win5', w)", json.dumps(w5, ensure_ascii=False))
            pg.reload(); pg.wait_for_timeout(1800); gate(pg); pg.wait_for_timeout(500); pg.evaluate("TengelFx.set({ effects: false })"); tab('win5'); pg.wait_for_timeout(wait)
        W5NS = dict(W5, ntf={'m': 120}, races=[{"form": f, "sel": None, "win": "", "picks": None, "man": None} for f in NOSTART])
        scene(W5NS)
        check(pg.evaluate("document.querySelector('#w5Ntf').value") == '120' and '5レースに発走時刻が入っていないので、このままだとお知らせは出ないよ。「時刻を指定する」で選べるよ' in (T('#w5NtfNote') or ''),
              '5レースに 発走時刻が ない → 「時刻を指定する」で 選べる')
        pick('t', 400)
        check(not pg.evaluate("document.querySelector('#w5NtfT').hidden") and pg.evaluate("document.querySelector('#w5NtfT').value") == '' and 'お知らせの時刻を選んでね' in (T('#w5NtfNote') or '') and LS().get('ntf') == {'m': 120},
              '時刻を 選ぶ まで「お知らせの時刻を選んでね」（覚えている 選び方は そのまま）')
        settime('18:30', 500)
        check(LS().get('ntf') == {'t': '18:30'} and (T('#w5NtfNote') or '').startswith('18:30にお知らせするよ'), f'18:30 → 覚える（{T("#w5NtfNote")!r}）')
        calm(); pg.locator('#w5ResCard [data-w5act=reserve]').click(); pg.wait_for_timeout(1300); pg.evaluate("() => { if (window.TengelRsv) TengelRsv.drop(); }")
        r2 = [x for x in pg.evaluate("[...TengelLocal.mem.bets.values()].filter(b => b.kind === 'win5' && b.rsv && b.rsv.state === 'reserved')") if x['rsv'].get('ntf') == {'t': '18:30'}]
        rid2 = r2[0]['id'] if len(r2) == 1 else ''
        check(len(r2) == 1 and r2[0]['rsv']['start'] == '' and ITEMS(rid2) and ITEMS(rid2)[0]['at'] == ms(D1, '18:30'),
              f'発走時刻が なくても 時刻を 指定すれば お知らせ（18:30：{r2[0]["rsv"] if r2 else None}）')
        pg.locator('#rsvBtn').click(); pg.wait_for_timeout(500)
        check('発走時刻なし（お知らせ 18:30）' in (T(f'#rsvOv [data-w5id="{rid2}"] .rvm') or ''), '結果待ちの 一覧：「発走時刻なし（お知らせ 18:30）」')
        pg.locator('#rsvOv [data-rv=close]').click(); pg.wait_for_timeout(300)
        # 前の 版の 予約（rsv.ntf なし）＝ 15分後
        old = {'id': D2.replace('-', '') + '-win5', 'kind': 'win5', 'date': D2, 'budget': 3000, 'mode': 'pick', 'points': 1, 'stake': 100, 'payout': None, 'other': '', 'note': '',
               'races': [{'form': dict(f, date=D2), 'sel': ['人気'], 'picks': [no_of(int(f['n']), 1)], 'win': '', 'label': f"{f['venue']}{f['r']}R"} for f in FORMS],
               'rsv': {'state': 'reserved', 'at': '2026-11-29T00:00:00.000Z', 'start': '15:40'}, 'createdAt': '2026-11-29T00:00:00.000Z', 'updatedAt': '2026-11-29T00:00:00.000Z'}
        pg.evaluate("(d) => TengelLocal.putBets([d])", old); pg.wait_for_timeout(900)
        pg.evaluate("window.syncNotify()"); pg.wait_for_timeout(500)
        check(ITEMS(old['id']) and ITEMS(old['id'])[0]['at'] == ms(D2, '15:55'), f'前の 版の 予約（ntf なし）は15分後（{ITEMS(old["id"])}）')
        pg.locator('#rsvBtn').click(); pg.wait_for_timeout(500)
        check('最後の発走 15:40（お知らせ 15:55）' in (T(f'#rsvOv [data-w5id="{old["id"]}"] .rvm') or ''), '結果待ちの 一覧も 15:55')
        pg.locator('#rsvOv [data-rv=close]').click(); pg.wait_for_timeout(300)
        calm(); pg.locator(f'#w5ListCard .w5rec[data-id="{old["id"]}"] [data-w5act=res]').click(); pg.wait_for_timeout(500)
        calm(); pg.locator(f'#w5ListCard .w5f[data-id="{old["id"]}"] [data-w5act=open]').click(); pg.wait_for_timeout(900)      # 予想の画面で開く
        check('予約済み' in (T('#w5ResCard') or '') and pg.evaluate("document.querySelector('#w5Ntf').value") == '15' and '15:40 → 15:55にお知らせするよ' in (T('#w5NtfNote') or ''), '開くと 予約済みの 欄は 15分後')
        pick('45', 1300)
        check(REC(old['id'])['rsv']['ntf'] == {'m': 45} and ITEMS(old['id'])[0]['at'] == ms(D2, '16:25'), '前の 版の 予約も 変えられる（45分後 → 16:25）')
        # 0時を こえる（最後の 発走 23:30 の 1時間後）
        F2 = [dict(f) for f in FORMS]; F2[4]['start'] = '23:30'
        scene(dict(W5, ntf={'m': 60}, races=[{"form": f, "sel": None, "win": "", "picks": None, "man": None} for f in F2]))
        d2 = datetime.datetime.strptime(D2, '%Y-%m-%d')
        nt = T('#w5NtfNote') or ''
        check(f'最後の発走 23:30 → {d2.month}/{d2.day} 00:30にお知らせするよ' in nt, f'0時を こえる 時刻は 日付つき（{nt!r}）')
        # おかしな 値は 15分後
        scene(dict(W5, ntf={'m': 7}))
        check(pg.evaluate("document.querySelector('#w5Ntf').value") == '15' and '15:40 → 15:55にお知らせするよ' in (T('#w5NtfNote') or ''), 'おかしな 値（7分）は15分後')
        # 過ぎた 日・最後の 発走より 前の 時刻
        scene(dict(W5, date='2020-01-05', ntf={'t': '12:00'}))
        nt = T('#w5NtfNote') or ''
        check(pg.evaluate("document.querySelector('#w5Ntf').value") == 't' and pg.evaluate("document.querySelector('#w5NtfT').value") == '12:00' and not pg.evaluate("document.querySelector('#w5NtfT').hidden")
              and nt.startswith('12:00にお知らせするよ（最後の発走 15:40より前の時刻だよ）') and 'もう過ぎた時刻なので、お知らせは出ないよ' in nt, f'過ぎた 日・最後の発走より前の 時刻の 知らせ（{nt!r}）')

        print('■ ⑥ 演出：大穴以上が いちばん強い')
        pg.evaluate("""(() => { const F = window.TengelFx; window.__fxs = []; F.set({ effects: true }); F.show = s => { window.__fxs.push(JSON.parse(JSON.stringify(s))); return s.force; }; })()""")
        now = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')
        CASES = [('中穴 4つ ＋ 超大穴', [4, 5, 6, 4, 11], 'gk'), ('中穴 2つ ＋ 大穴', [4, 5, 7, 1, 2], 'gk'), ('中穴 4つ ＋ 13番人気（16頭の ④）', [4, 5, 6, 13, 4], 'gk'),
                 ('大穴 だけ（ほか 人気）', [8, 1, 1, 1, 1], 'gk'), ('中穴 5つ', [4, 5, 6, 4, 5], 'sgd')]
        docs = [{'id': f'{D1.replace("-", "")}-win5-x{i}', 'kind': 'win5', 'date': D1, 'budget': 3000, 'mode': 'pick', 'points': 1, 'stake': 100, 'payout': None, 'other': '', 'note': '',
                 'races': [{'form': FORMS[k], 'sel': ['人気'], 'picks': [no_of(NS[k], rk[k])], 'win': '', 'label': f"{FORMS[k]['venue']}{FORMS[k]['r']}R"} for k in range(5)],
                 'rsv': {'state': 'reserved', 'at': now, 'start': '15:40'}, 'createdAt': now, 'updatedAt': now} for i, (_, rk, _) in enumerate(CASES)]
        pg.evaluate("(L) => TengelLocal.putBets(L)", docs); pg.wait_for_timeout(900)
        for i, (lab, rk, want) in enumerate(CASES):
            did = docs[i]['id']; fbx = f'#w5ListCard .w5f[data-id="{did}"]'
            calm(); pg.locator(f'#w5ListCard .w5rec[data-id="{did}"] [data-w5act=res]').click(); pg.wait_for_timeout(400)
            for j in range(5): pg.locator(fbx + f' [data-w5w="{j}"]').fill(str(no_of(NS[j], rk[j])))
            n0 = len(pg.evaluate('window.__fxs'))
            calm(); pg.locator(fbx + ' [data-w5act=decide]').click(); pg.wait_for_timeout(900)
            fx = pg.evaluate('window.__fxs'); got = fx[-1]['force'] if len(fx) > n0 else None
            zs = [x['zone'] for x in fx[-1]['w5']] if len(fx) > n0 else None
            check(got == want, f'{lab}：1着 {zs} → {got}（{want}）')
            if N(fbx + ' [data-w5act=later]'): calm(); pg.locator(fbx + ' [data-w5act=later]').click(); pg.wait_for_timeout(400)
        pg.evaluate("TengelFx.set({ effects: false })")

        print('■ ⑦ 使い方（「!」）')
        calm(); pg.locator('#w5Help').click(); pg.wait_for_timeout(500)
        ht = T('#tgHelp') or ''
        check('「🔔 結果確認のお知らせ」でお知らせの時刻を選べるよ' in ht and '時刻を指定する' in ht and 'お知らせしない' in ht and '大穴以上（7番人気〜）が1つでも（中穴が何個あってもこっち）' in ht,
              '「!」の 使い方：お知らせの時刻を選べる・神様極的中は 大穴以上')
        pg.locator('#tgHelp .pnx').click(); pg.wait_for_timeout(300)

        print('■ ⑧ 推し馬・思い出フィギュアの 鍵（はじめの 1回で 解放）')
        ctx2 = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx2.add_init_script(FAKE)
        ctx2.expose_binding('__saveBackup', lambda s, t: None); ctx2.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
        ctx2.route('**/__native/autobackup.json', lambda route: route.fulfill(status=404, body='not found'))
        q = ctx2.new_page(); q.on('pageerror', lambda e: errs.append(str(e)))
        q.goto(APP); q.wait_for_timeout(1800); gate(q); q.wait_for_timeout(900)
        q.evaluate("TengelFx.set({ effects: false })")
        LK = "(id) => { const b = document.getElementById(id); if (!b) return null; const f = b.querySelector('.fabb'); return { lk: b.classList.contains('lk'), c: getComputedStyle(b, '::before').content, aria: b.getAttribute('aria-label'), bell: !!(f && !f.hidden) }; }"
        FST = lambda: q.evaluate("JSON.parse(localStorage.getItem('tengel.first') || 'null')")
        TQ = lambda: q.evaluate("(() => { const t = document.querySelector('#toast'); return t && !t.hidden ? t.textContent : ''; })()")
        OV = "(() => { const o = document.getElementById('firstOv'); return o ? { k: o.dataset.k, t: o.innerText, plan: !!(window.TCPlan && TCPlan.isOpen()), fig: !!window.FigApp } : null; })()"
        o0, f0 = q.evaluate(LK, 'oshiFab'), q.evaluate(LK, 'figFab')
        check(o0['lk'] and f0['lk'] and o0['c'] == '"🔒"' and f0['c'] == '"🔒"' and 'まだ使えないよ' in o0['aria'] and 'まだ使えないよ' in f0['aria'] and not o0['bell'] and FST() is None,
              f'初めは 推し馬・思い出フィギュアに 🔒（{o0["c"]}・{f0["c"]}・しるし {FST()}）')
        lkpos = q.evaluate("(() => { const b = document.getElementById('oshiFab'), i = b.querySelector('.fabi').getBoundingClientRect(), r = b.getBoundingClientRect(), s = getComputedStyle(b, '::before'); return { right: r.right - parseFloat(s.right), iright: i.right, fs: parseFloat(s.fontSize), fd: i.width }; })()")
        check(abs(lkpos['right'] - lkpos['iright']) <= 1.5 and lkpos['fs'] >= 15, f'🔒 は 丸の 右上（TENGERカードバトルの 鍵と 同じ 形：{lkpos}）')
        q.locator('#oshiFab .fabi').click(); q.wait_for_timeout(500)
        ot = q.evaluate(OV)
        check(bool(ot) and ot['k'] == 'oshi' and '作戦会議でやりたいレースを1回予約すると、推し馬が解放されるよ。' in ot['t'] and '25頭まで登録できるよ' in ot['t'] and 'やりたいレースを予約する' in ot['t'] and not ot['plan'],
              f'鍵の 推し馬を 押す → 説明（作戦会議は 開かない：{(ot or {}).get("t", "")[:60]!r}）')
        q.locator('#firstOv [data-first=no]').click(); q.wait_for_timeout(300)
        check(q.evaluate(OV) is None, '「閉じる」で 閉じる')
        q.locator('#figFab .fabi').click(); q.wait_for_timeout(500)
        ft = q.evaluate(OV)
        check(bool(ft) and ft['k'] == 'fig' and '思い出のレースを1回記録すると、思い出フィギュアが解放されるよ。' in ft['t'] and '記録タブを開く' in ft['t'] and not ft['fig'],
              f'鍵の 思い出フィギュアを 押す → 説明（ブースは 開かない：{(ft or {}).get("t", "")[:60]!r}）')
        q.locator('#firstOv').click(position={'x': 8, 'y': 8}); q.wait_for_timeout(300)
        check(q.evaluate(OV) is None, '外を 押しても 閉じる')
        q.locator('#figFab .fabi').click(); q.wait_for_timeout(400); q.locator('#firstOv [data-first=go]').click(); q.wait_for_timeout(700)
        check(q.evaluate(OV) is None and q.evaluate("document.querySelector('.tabbar button[data-tab=rec]').getAttribute('aria-selected')") == 'true', '「記録タブを開く」→ 記録タブ')
        # 「やりたいレースを予約する」→ 作戦会議の 予約の 入力 → 保存 → 推し馬が 解放
        q.locator('#oshiFab .fabi').click(); q.wait_for_timeout(400); q.locator('#firstOv [data-first=go]').click()
        q.wait_for_function("() => window.TCPlan && TCPlan.isOpen()", timeout=30000); q.wait_for_timeout(700)
        check(q.evaluate("!!document.querySelector('#tcPlan .fm [data-f=name]')"), '「やりたいレースを予約する」→ 作戦会議の 予約の 入力')
        q.locator('#tcPlan [data-p=cancel]').click(); q.wait_for_timeout(500)
        pl = q.evaluate("(() => { const r = document.querySelector('#tcPlan'); return { ob: (r.querySelector('.oboard') || {}).innerText || '', lk: !!r.querySelector('.oboard.olk'), add: !!r.querySelector('.oboard [data-p=oadd]'), pj: [...r.querySelectorAll('.pj button')].map(b => b.innerText) }; })()")
        check(pl['lk'] and not pl['add'] and '🔒 推し馬' in pl['ob'] and '1回予約すると、推し馬が解放されるよ' in pl['ob'] and any('🔒 推し馬' in x for x in pl['pj']),
              f'作戦会議の 中の 推し馬の 欄も 鍵（登録は 出ない・行き先の 札 {pl["pj"]}）')
        q.locator('#tcPlan [data-p=add]').click(); q.wait_for_timeout(400)
        q.locator('#tcPlan [data-f=name]').fill('テンゲル特別'); q.locator('#tcPlan [data-f=time]').fill('20:15')
        q.locator('#tcPlan [data-p=save]').click(); q.wait_for_timeout(800); q.evaluate("() => { if (window.TengelRsv) TengelRsv.drop(); }")
        pl2 = q.evaluate("(() => { const r = document.querySelector('#tcPlan'); return { ob: (r.querySelector('.oboard') || {}).innerText || '', lk: !!r.querySelector('.oboard.olk'), add: !!r.querySelector('.oboard [data-p=oadd]'), pj: [...r.querySelectorAll('.pj button')].map(b => b.innerText) }; })()")
        check(not pl2['lk'] and pl2['add'] and '🔓 推し馬が解放されたよ！' in pl2['ob'] and any('🐴 推し馬 0/25' in x for x in pl2['pj']) and bool(FST()) and bool(FST().get('oshi')),
              f'やりたいレースを予約 → その 場で 推し馬が解放（「🔓 解放されたよ」・しるし {FST()}）')
        check(not q.evaluate(LK, 'oshiFab')['lk'], '推し馬の 丸の 🔒 が 消える')
        q.wait_for_timeout(2200)
        check('解放' not in TQ(), f'作戦会議を 開いている間は 下の 黒い 札（作戦会議の 下に かくれる）を 出さない（{TQ()!r}）')
        q.locator('#tcPlan [data-p=del]').click(); q.wait_for_timeout(200); q.locator('#tcPlan [data-p=del]').click(); q.wait_for_timeout(500)
        q.locator('#tcPlan [data-p=close]').click(); q.wait_for_timeout(500)
        check(q.evaluate("(JSON.parse(localStorage.getItem('tengel.plan') || '{}').races || []).length") == 0 and not q.evaluate(LK, 'oshiFab')['lk'], 'レースを 消しても 解放の まま（ずっと）')
        q.locator('#oshiFab .fabi').click(); q.wait_for_function("() => window.TCPlan && TCPlan.isOpen()", timeout=30000); q.wait_for_timeout(600)
        pl3 = q.evaluate("(() => { const r = document.querySelector('#tcPlan'); return { ov: !!document.getElementById('firstOv'), lk: !!r.querySelector('.oboard.olk'), nw: !!r.querySelector('.onew') }; })()")
        check(not pl3['ov'] and not pl3['lk'] and not pl3['nw'], f'解放した後は 押すと作戦会議（説明は 出ない・「解放されたよ」も もう 出ない：{pl3}）')
        q.locator('#tcPlan [data-p=close]').click(); q.wait_for_timeout(400)
        # 思い出の レースを 記録 → 思い出フィギュアが 解放
        D0 = NOW.strftime('%Y-%m-%d')
        mrec = {'id': 'firstm1', 'date': D0, 'venue': '', 'r': 11, 'rname': 'テンゲル記念', 'n': 14, 'types': ['馬単'], 'n1': 5, 'n2': 2, 'n3': 1, 'p1': 3, 'p2': 1, 'p3': 2, 'stake': '1000', 'payout': '4560', 'horses': [],
                'rsv': {'state': 'done', 'types': ['馬単'], 'bets': {'馬単': [[5, 2]]}, 'result': {'p': [[5], [2], [1]]}, 'judged': {'state': '的中', 'per': {'馬単': '的中'}}, 'fx': 'big', 'at': '2026-11-30T00:00:00.000Z'},
                'createdAt': '2026-11-30T00:00:00.000Z', 'updatedAt': '2026-11-30T00:00:00.000Z'}
        q.evaluate("(d) => TengelLocal.putBets([d])", mrec); q.wait_for_timeout(900)
        q.locator('.tabbar button[data-tab=rec]').click(); q.wait_for_timeout(700)
        q.locator('#recList .lrow[data-id="firstm1"] .lmain').click(); q.wait_for_timeout(600)
        check(q.evaluate(LK, 'figFab')['lk'], 'まだ 思い出のレースが ない → 鍵の まま')
        q.locator('#recList [data-act=memtog]').first.click(); q.wait_for_timeout(2400)
        tt = TQ()
        check(bool(FST().get('fig')) and not q.evaluate(LK, 'figFab')['lk'] and '🔓 思い出フィギュアが解放されたよ！' in tt, f'「思い出のレースに記録する」→ 思い出フィギュアが解放（{tt!r}）')
        q.locator('#recList .lrow[data-id="firstm1"] .lmain').click(); q.wait_for_timeout(500)
        if not q.locator('#recList .rsvf [data-act=memtog]').count(): q.locator('#recList .lrow[data-id="firstm1"] .lmain').click(); q.wait_for_timeout(500)
        q.locator('#recList .rsvf [data-act=memtog]').first.click(); q.wait_for_timeout(800)
        check(not q.evaluate("!!TengelLocal.mem.bets.get('firstm1').mem") and not q.evaluate(LK, 'figFab')['lk'], '思い出から外しても 解放の まま（ずっと）')
        q.evaluate("() => { window.__booth = 0; window.TengelFig.booth = () => { window.__booth++; }; }")      # ブース（3D）は 開かない：押した ときに よぶ かだけ 見る
        q.locator('.tabbar button[data-tab=judge]').click(); q.wait_for_timeout(700)      # 記録を 開いて いる 間は 丸い ボタンの 列が 消える（html.fabhide）→ 判定タブへ
        q.locator('#figFab .fabi').click(); q.wait_for_timeout(600)
        check(q.evaluate(OV) is None and q.evaluate('window.__booth') == 1, '解放した後は 押すとフィギュアブース（説明は 出ない）')
        # 前の 版から 使って いる 人（この 版を はじめて 開いた）：推し馬が いる → 推し馬は 解放・思い出の レースが ある → 思い出フィギュアは 解放（知らせ なし）
        q.evaluate("(d) => TengelLocal.putBets([Object.assign({}, d, { mem: { at: '2026-11-30T00:00:00.000Z' } })])", mrec); q.wait_for_timeout(600)
        q.evaluate("() => { localStorage.removeItem('tengel.first'); localStorage.setItem('tengel.oshi', JSON.stringify({ v: 1, list: [{ id: 'o1', name: 'テンゲルいち', ped: Array(14).fill(''), memo: '', at: '' }] })); }")
        q.reload(); q.wait_for_timeout(1800); gate(q); q.wait_for_timeout(1500)
        mig = {'st': FST(), 'oshi': q.evaluate(LK, 'oshiFab'), 'fig': q.evaluate(LK, 'figFab'), 'mem': q.evaluate("window.TengelMem ? TengelMem.list().length : -1"), 'toast': TQ()}
        check(bool(mig['st']) and bool(mig['st'].get('oshi')) and not mig['oshi']['lk'] and '解放' not in mig['toast'], f'推し馬がいる → 推し馬は 解放（知らせ なし：{mig["st"]}）')
        check((mig['mem'] < 1) or (bool(mig['st'].get('fig')) and not mig['fig']['lk']), f'思い出のレースがある → 思い出フィギュアも 解放（記録 {mig["mem"]}件）')
        q.evaluate("(d) => TengelLocal.putBets([Object.assign({}, d, { mem: null })])", mrec); q.wait_for_timeout(600)      # アプリを 消すと 記録（思い出の レース）も 消える
        q.evaluate("() => { localStorage.clear(); }"); q.reload(); q.wait_for_timeout(1800); gate(q); q.wait_for_timeout(1200)
        rs = {'st': FST(), 'oshi': q.evaluate(LK, 'oshiFab'), 'fig': q.evaluate(LK, 'figFab'), 'mem': q.evaluate("window.TengelMem ? TengelMem.list().length : -1")}
        check(rs['st'] is None and rs['oshi']['lk'] and rs['fig']['lk'] and rs['mem'] == 0, f'アプリを 消したときと 同じ（このアプリの 中の しるし・思い出のレースが ない）→ 推し馬・思い出フィギュアは また 🔒（{rs}）')
        ctx2.close()
        b.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)
check(not errs, f'ページの エラー なし（{errs[:3]}）')
print()
if fails:
    print(f'NG {len(fails)}'); [print('  - ' + f) for f in fails]; sys.exit(1)
print('ALL OK')
