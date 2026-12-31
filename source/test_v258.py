# 第4.258版のテスト
#   python3 test_v258.py
#   まさちゃん 2026/12/02 02:41「（お問い合わせ用の メールアドレス）これ新しくお問い合わせ用のメールアドレス作りました！どうすればいい？」・02:54「販売者名は、（本名）」
#   ① legal.json に 販売者名と お問い合わせの メール → 公開ページ 3つ（プライバシーポリシー・特定商取引法に基づく表記・サポート：gh-pages の legal/）
#   ② App Store版の「このアプリについて」：お問い合わせ（メール・サポートの ページ）・特商法の 表記・プライバシーポリシーの お問い合わせと「Webで見る」
#   ③ テーマの しぼった 字に 20字（特商法の 表・販売者名）を 足した（前からの 字の 形・幅は 同じ・字が ふえない 24書体は 前の ファイルの まま）
#   ④ 掲載キット（store/listing7.py）：著作権＝2026 販売者名・プライバシーポリシーURL は 左の メニューの「App Store」→「信頼と安全」→「アプリのプライバシー」・
#     キーワード 12こ（03:19 まさちゃんが 4つ 足した）・プロモーション用テキストは 記号の【】と→を 使わない（03:21「無効な文字」の エラー）
import importlib.util, json, os, re, shutil, subprocess, sys, tempfile, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


def load(name, path):
    s = importlib.util.spec_from_file_location(name, os.path.join(W, path)); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m


rd = lambda p: open(p, encoding='utf8').read()
EULA = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/'
LG = json.load(open(os.path.join(W, 'legal', 'legal.json'), encoding='utf8'))
SELLER, MAIL, WEB = LG['seller'], LG['email'], LG['web']
REQ = '請求があった場合は、遅滞なく開示します。'
PRIV, TOKU, SUPP = WEB + 'privacy.html', WEB + 'tokushoho.html', WEB + 'support.html'

print('■ 販売する人の 欄と 公開ページ')
check(bool(SELLER) and not re.search(r'\s', SELLER) and re.fullmatch(r'[A-Za-z0-9._+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+', MAIL or '') is not None
      and not LG['address'] and not LG['phone'] and WEB == 'https://tmmd6z5fh8-creator.github.io/TENGEL/legal/',
      'legal.json：販売者名（本名）・お問い合わせの メール（住所・電話は 空＝「請求が あれば 開示」）・公開ページの 場所')
BL = load('bl', 'legal/build_legal.py'); C = BL.cfg()
check(all(BL.ready(C, k) for k in ('privacy', 'tokushoho', 'support')), '3つの ページとも 公開できる（ready）')
A, Aw = BL.about('app'), BL.about('web')
check(A['links'] == {'privacy': PRIV, 'tokushoho': TOKU, 'support': SUPP, 'eula': EULA} and A['email'] == MAIL, f'about(app)：3つの ページと 利用規約の リンク・メール {A["links"]}')
check(bool(A['tokushoho']) and f'<th scope="row">販売事業者</th><td>{SELLER}</td>' in A['tokushoho'] and f'<th scope="row">運営責任者</th><td>{SELLER}</td>' in A['tokushoho']
      and A['tokushoho'].count(REQ) == 2 and f'<td>{MAIL}</td>' in A['tokushoho'], 'about(app)：特商法の 表記（販売事業者・運営責任者＝本名・所在地と 電話番号は 請求で 開示・メール）')
check(f'<h3>8. お問い合わせ</h3>\n<p>{SELLER}<br>メール：{MAIL}</p>' in A['privacy'], 'about(app)：プライバシーポリシーの「8. お問い合わせ」（本名・メール）')
check(Aw['links'] == {'privacy': None, 'tokushoho': None, 'support': None} and Aw['tokushoho'] is None, 'about(web)：Web版には ページの リンクと 特商法の 表記を 出さない（前と 同じ）')
tmp = tempfile.mkdtemp(); made = BL.pages(tmp)
PUB = os.path.join(os.path.dirname(W), 'legal')
same = [f for f in made if os.path.exists(os.path.join(PUB, f)) and open(os.path.join(PUB, f), 'rb').read() == open(os.path.join(tmp, 'legal', f), 'rb').read()]
check(made == ['privacy.html', 'tokushoho.html', 'support.html'] and same == made and sorted(os.listdir(PUB)) == sorted(made),
      f'公開ページ（gh-pages の legal/）は 今の legal.json・build_legal.py で 作った ものと 1バイトも 同じ（{len(same)}/3）・ほかの ファイルは ない')
shutil.rmtree(tmp, ignore_errors=True)
tk, sp, pv = (rd(os.path.join(PUB, f)) for f in ('tokushoho.html', 'support.html', 'privacy.html'))
check(f'<th scope="row">販売事業者</th><td>{SELLER}</td>' in tk and tk.count(REQ) == 2 and f'<td>{MAIL}</td>' in tk and f'© {SELLER}' in tk, '特定商取引法に基づく表記：本名・所在地と 電話番号は「請求があった場合は、遅滞なく開示します。」・メール・© 本名')
check(f'メール：{MAIL}' in sp and 'href="support.html"' in sp and 'href="privacy.html"' in sp and 'href="tokushoho.html"' in sp, 'サポート：お問い合わせの メール・3つの ページの 行き来')
check('<h3>8. お問い合わせ</h3>' in pv and f'メール：{MAIL}' in pv and '制定：2026年10月13日／改定：' + LG['revised'] in pv and re.fullmatch(r'20(26年1[12]|2[7-9]年\d{1,2})月\d{1,2}日', LG['revised']) and '<meta name="robots" content="noindex">' in pv, f'プライバシーポリシー：お問い合わせ・制定と 改定の 日（改定：{LG["revised"]}：第4.260版で フレンドを 足して 改定）・検索に 出さない')
tel = sorted({t for f in (tk, sp, pv) for t in re.findall(r'\d{2,4}-\d{2,4}-\d{3,4}', f)})
check(tel == ['0120-683-705'], f'電話番号は 相談窓口（サポートコール）だけ＝販売する人の 電話・住所は 出ない {tel}')
AT = load('at', 'app_target.py')
txt = re.sub(r'<[^>]+>', ' ', tk + sp + pv)
bad = [w for w in AT.FORBIDDEN if w in txt]
check(not bad, f'公開ページに App Store版の 出さない 言葉が ない {bad}')

print('■ テーマの しぼった 字')
sys.path.insert(0, os.path.join(W, 'kisekae')); import build_fonts as BF
have = set(rd(os.path.join('ios', 'fonts', 'ks', 'chars_body.txt')))
need = set(BF.body_chars()) - have
NEW20 = set('事価営在境応性格業求滞環請販責質遅') | (set(SELLER) - set('小'))   # 特商法の 表の 17字 ＋ 販売者名の 3字
check(not need and NEW20 <= have and len(have) >= 928, f'しぼった 字（本文 {len(have)}字：第4.260版で フレンドの 13字を 足して941字）に「このアプリについて」の 字が ぜんぶ 入っている（足りない 字 {"".join(sorted(need))}）')
FJ = json.load(open(os.path.join('ios', 'fonts', 'ks', 'fonts.json'), encoding='utf8'))
check(FJ['chars']['body'] == len(have) >= 928 and FJ['chars']['disp'] == len(open(os.path.join('ios', 'fonts', 'ks', 'chars_disp.txt'), encoding='utf8').read()) == 374 and FJ['total'] == sum(r['bytes'] for r in FJ['fonts']) and all(os.path.getsize(os.path.join('ios', 'fonts', 'ks', r['file'])) == r['bytes'] for r in FJ['fonts']),
      f'fonts.json と ファイルの 大きさが 合う（{len(FJ["fonts"])}こ・{FJ["total"]:,} B）')
try:
    import brotli  # noqa: F401
except ImportError:
    import brotli_node as _b; sys.modules['brotli'] = _b
from fontTools.ttLib import TTFont
miss = {}
for r in FJ['fonts']:
    if r['role'] != 'body' or r['glyphs'] < 800: continue
    cm = TTFont(os.path.join('ios', 'fonts', 'ks', r['file'])).getBestCmap()
    m = ''.join(sorted(c for c in NEW20 if ord(c) not in cm))
    if m: miss[r['file']] = m
check(len(NEW20) == 20 and set(miss) == {'Murecho-500.woff2', 'Murecho-700.woff2'} and all(len(v) == 1 and v in SELLER for v in miss.values()),
      f'漢字の ある 本文の 書体 21こに 20字が 入った（Murecho は もとの フォントに 販売者名の 1字が ない：{len(miss)}こ）')

print('■ 掲載キット（store/listing7.py）')
L7 = load('l7', 'store/listing7.py')
rows = {(f[0], f[1]): f[2] for f in L7.FIELDS}
check(L7.COPYRIGHT == f'2026 {SELLER}' and rows.get(('バージョン 1.0', '著作権')) == f'2026 {SELLER}' and rows.get(('アプリのプライバシー', 'プライバシーポリシーURL')) == PRIV
      and rows.get(('バージョン 1.0', 'サポートURL')) == SUPP and f'プライバシーポリシー：{PRIV}' in L7.DESCRIPTION and f'利用規約：{EULA}' in L7.DESCRIPTION,
      '著作権＝「2026 本名」・プライバシーポリシーURL（App Store → 信頼と安全 → アプリのプライバシー）・サポートURL・概要の 利用規約と プライバシーポリシー')
KW = L7.KEYWORDS.split(',')
check(KW == ['3連単', '三連単', '万馬券', '回収率', 'オッズ分析', 'データ分析', '競馬アプリ', '穴狙い', '牧場', '育成', '馬', 'カードゲーム'] and len(L7.KEYWORDS) <= 100
      and [f[4] for f in L7.FIELDS if f[1] == 'キーワード'] == ['chars'] and rows.get(('バージョン 1.0', 'キーワード')) == L7.KEYWORDS,
      f'キーワード：まさちゃんが 足した 4つ（牧場・育成・馬・カードゲーム）を入れた 12こ・{len(L7.KEYWORDS)}/100文字（App Store Connect の画面は 文字数）')
check(not any(c in L7.PROMO for c in '【】→') and L7.PROMO.startswith('初回ダウンロードで8000Pプレゼント！') and len(L7.PROMO) <= 170
      and rows.get(('バージョン 1.0', 'プロモーション用テキスト')) == L7.PROMO and L7.check()['プロモーション用テキスト'][0] == len(L7.PROMO),
      f'プロモーション用テキスト：記号の【】と→を 使わない 文（{len(L7.PROMO)}/170文字・「無効な文字」の エラーが 出た ため）')

print('■ アプリ（App Store版を localhost でアプリ版として 開く）')
from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v258'); PORT = 8898; APP = f'http://localhost:{PORT}/APP/'
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL,
               env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); html = rd(pth)
assert "window.__NATIVE = location.protocol === 'tengel:';" in html
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
check(f'"support": "{SUPP}"' in html and f'"email": "{MAIL}"' in html and f'"eula": "{EULA}"' in html and not os.path.exists(os.path.join(SRV, 'APP', 'legal')),
      'App Store版のindex.html：ページの リンク・メール（公開ページは アプリに 入らない）')
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = re.search(r'\nFAKE = """(.*?)"""', rd(os.path.join(W, 'test_native.py')), re.S).group(1)
SHOT = os.path.join(W, 't4'); os.makedirs(SHOT, exist_ok=True)


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
        except Exception: pass
        pg.wait_for_timeout(150)


# 押した ときの 出来事が 止められて いないか（window の さいごで 見る → 見たら 止める：テストで メールや Safari を 開かない）
CLICKWATCH = "() => { window.__clk = []; if (window.__cw) return; window.__cw = 1; window.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href]'); if (!a) return; window.__clk.push({ href: a.getAttribute('href'), target: a.target, prevented: e.defaultPrevented }); e.preventDefault(); }); }"
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        for vw in (390, 375):
            ctx = b.new_context(viewport={'width': vw, 'height': 844 if vw == 390 else 667}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
            ctx.add_init_script(FAKE)
            pg = ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(800)
            pg.wait_for_function('() => window.TengelWallet && window.TengelWallet.legal', timeout=30000)
            print(f'■ 設定タブ › このアプリについて（幅 {vw}px）')
            pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(500)
            ab = pg.locator('#setAbout'); ab.scroll_into_view_if_needed(); pg.wait_for_timeout(200)
            ml = pg.locator(f'#setAbout a[href="mailto:{MAIL}"]')
            su = pg.locator(f'#setAbout a[href="{SUPP}"][target=_blank][rel=noopener]')
            at = ab.inner_text()
            check(f'お問い合わせ：{MAIL}・サポートのページ' in at and ml.count() == 1 and ml.inner_text() == MAIL and su.count() == 1 and su.inner_text() == 'サポートのページ',
                  'いちばん 下に「お問い合わせ：メール・サポートのページ」（メールは メールの アプリ・サポートは Safari で開く）')
            pg.evaluate(CLICKWATCH); ml.click(); su.click(); pg.wait_for_timeout(200)
            ck = pg.evaluate('() => window.__clk')
            check(ck == [{'href': f'mailto:{MAIL}', 'target': '', 'prevented': False}, {'href': SUPP, 'target': '_blank', 'prevented': False}],
                  f'メールと サポートの ページを 押す → アプリは 止めない（アプリの 外で 開く：TengelWebView.swift の decidePolicyFor）{ck}')
            tks = pg.locator('#abTokusho')
            check(tks.count() == 1 and tks.locator('summary').inner_text() == '特定商取引法に基づく表記', '「特定商取引法に基づく表記」の 欄が ある')
            tks.locator('summary').click(); pg.wait_for_timeout(200)
            rws = pg.evaluate("() => [...document.querySelectorAll('#abTokusho tr')].map(r => [r.querySelector('th').innerText.trim(), r.querySelector('td').innerText.trim()])")
            check(rws[:5] == [['販売事業者', SELLER], ['運営責任者', SELLER], ['所在地', REQ], ['電話番号', REQ], ['メールアドレス', MAIL]] and len(rws) == 13,
                  f'特商法の 表：販売事業者・運営責任者＝本名・所在地と 電話番号は 請求で 開示・メール（ぜんぶで {len(rws)}行）')
            pvs = pg.locator('#abPrivacy'); pvs.locator('summary').click(); pg.wait_for_timeout(200)
            ptx = pvs.inner_text(); wv = pg.locator(f'#abPrivacy a[href="{PRIV}"][target=_blank]')
            check('8. お問い合わせ' in ptx and SELLER in ptx and f'メール：{MAIL}' in ptx and wv.count() == 1 and wv.inner_text() == 'Webで見る',
                  'プライバシーポリシーの 欄：「8. お問い合わせ」（本名・メール）と「Webで見る」（公開ページ）')
            check(pg.locator(f'#setAbout #abEula a[href="{EULA}"]').count() == 1, '利用規約（EULA）の 欄も 前のまま')
            sw = pg.evaluate('() => document.documentElement.scrollWidth')
            check(sw <= vw, f'開いても 画面から はみ出さない（{sw}px）')
            tks.scroll_into_view_if_needed(); pg.wait_for_timeout(150)
            pg.screenshot(path=os.path.join(SHOT, f'v258_about_tokusho_{vw}.png'))
            ab.locator('p.small').last.scroll_into_view_if_needed(); pg.wait_for_timeout(150)
            pg.screenshot(path=os.path.join(SHOT, f'v258_about_mail_{vw}.png'))
            print(f'■ サブスクの 所の「プライバシーポリシー」（幅 {vw}px）')
            pg.evaluate('() => TengelWallet.openPoints()'); pg.wait_for_timeout(700)
            pg.locator('#ptOv #ptSub .ptlegal [data-pt=privacy]').click(); pg.wait_for_timeout(400)
            lg = pg.evaluate("() => { const o = document.querySelector('#ptLegal'); return o ? { txt: o.innerText, a: [...o.querySelectorAll('a')].map(a => [a.textContent, a.getAttribute('href'), a.target]) } : null; }")
            check(lg is not None and '8. お問い合わせ' in lg['txt'] and f'メール：{MAIL}' in lg['txt'] and lg['a'] == [['Webで見る', PRIV, '_blank'], ['利用規約（EULA）', EULA, '_blank']],
                  f'窓に お問い合わせ・「Webで見る」（公開ページ）・「利用規約（EULA）」{lg["a"] if lg else None}')
            pg.screenshot(path=os.path.join(SHOT, f'v258_privacy_{vw}.png'))
            pg.locator('#ptLegal [data-lg=close]').click(); pg.wait_for_timeout(300)
            pg.evaluate('() => TengelWallet.closePoints()'); pg.wait_for_timeout(300)
            check(pg.locator('#ptLegal').count() == 0 and pg.locator('#ptOv').count() == 0, '閉じる')
            check(not errs, f'エラー なし {errs[:3]}')
            ctx.close()
        b.close()
finally:
    srv.terminate()
    shutil.rmtree(SRV, ignore_errors=True)
print('\n合計', len(fails), 'NG' if fails else 'OK')
sys.exit(1 if fails else 0)
