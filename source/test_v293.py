# 第4.293版の テスト（まさちゃん 2026/12/15 22:38）
#   ① 「赤四角に、買い目カスタム済み、に変えて！」：設定の 買い目編集の 見出しの 横に「買い目カスタム済み」（保存した 買い目が 初期と ちがう とき）・上の 帯の「カスタム買い目」は 出さない（App Store版）
#   ② 「オッズ画像から読み取る、の下に、買い目をカスタム、の項目配置して！タップしたら買い目カスタムに移動するようにして！」：判定タブの ボタン → 設定タブの 買い目編集（上の 帯の すぐ 下）
#   python3 test_v293.py [code]
import json, os, re, shutil, subprocess, sys, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, W)
ONLY = sys.argv[1] if len(sys.argv) > 1 else ''
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


src = open('src.html', encoding='utf-8').read(); at = open('app_target.py', encoding='utf-8').read()
man = open('manual/content_app.html', encoding='utf-8').read(); bm = open('manual/build_manual.py', encoding='utf-8').read()
print('■ コード')
check("let h = `<h2>買い目編集${zCus(n) ? '<span class=\"chip cus zcdone\">買い目カスタム済み</span>' : ''}</h2>" in src, '買い目編集の 見出しの 横に「買い目カスタム済み」（zCus：えらんで いる データの 買い目。第4.321版）')
check("\"v.textContent = '';\", 1)," in at and "'カスタム買い目' : '';\", 1)" not in at, 'app_target：上の 帯（.brand .ver）は App Store版では 空')
check('<div class="row zgo" id="zoneGoRow" hidden><button class="btn" id="zoneGo" type="button">' in src and '買い目をカスタム</button></div>' in src
      and src.index('id="zoneGoRow"') > src.index('id="ocrRow"') and src.index('id="zoneGoRow"') < src.index('id="ocrNote"'), '判定タブ：「オッズ画像から読み取る」の 下（※の 注意より 上）に「買い目をカスタム」')
check("if (NATIVE_APP) { $('#zoneGoRow').hidden = false; $('#zoneGo').addEventListener('click', goZoneCard); }" in src and 'function goZoneCard()' in src, 'App Store版だけ ボタンを 出す・押すと goZoneCard')
check('<b>買い目をカスタム</b><span>押すと、設定タブの「買い目編集」に飛ぶよ' in at and "'judge_info': [('#slotJudge',), ('#ocrRow', .3), ('#zoneGo',)," in bm, '説明書：判定タブの 写真の 番号に「買い目をカスタム」')
check(('<span class="ui alt">買い目をカスタム</span>を押しても、ここに飛ぶよ' in man or '<b>買い目をカスタム</b><span>押すと、設定タブの「買い目編集」に飛ぶよ' in at) and '「買い目カスタム済み」' in man, '説明書：買い目編集の 項目に ボタンと「買い目カスタム済み」')
dims = json.load(open('manual/meta_app.json', encoding='utf-8'))
check(dims.get('judge_info', {}).get('b', {}).get('#zoneGo') is not None, '説明書の 写真（judge_info）を 撮り直した（#zoneGo の 場所が ある）')
if ONLY == 'code':
    print('結果：', 'OK' if not fails else f'NG {len(fails)}')
    for f in fails: print('  ❌', f)
    sys.exit(1 if fails else 0)

from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v293'); PORT = 8895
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
ZC = "() => { const c = document.querySelector('#zoneCard'), hd = document.querySelector('header.top'); return { tab: document.querySelector('.tabbar button[aria-selected=true]').dataset.tab, top: Math.round(c.getBoundingClientRect().top), hd: Math.round(hd.getBoundingClientRect().bottom), h2: c.querySelector('h2').innerText, badge: !!c.querySelector('h2 .zcdone') }; }"
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2 if SHOT else 1, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True)
        ctx.add_init_script(FAKE); ctx.expose_binding('__saveBackup', lambda s_, t: None); ctx.expose_binding('__marker', lambda s_, q: {'ok': True, 'has': False, 'value': None})
        ctx.route('**/__native/autobackup.json', lambda route: route.fulfill(status=404, body='not found'))
        pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'http://localhost:{PORT}/APP/'); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(2500)
        print('■ ② 判定タブの「買い目をカスタム」')
        bt = pg.evaluate("() => { const b = document.querySelector('#zoneGo'), o = document.querySelector('#ocrBtn'), r = b.getBoundingClientRect(), q = o.getBoundingClientRect(); return { t: b.textContent.trim(), show: !document.querySelector('#zoneGoRow').hidden && r.height > 0, below: r.top > q.bottom, left: Math.abs(r.left - q.left) < 2 }; }")
        check(bt['t'] == '買い目をカスタム' and bt['show'] and bt['below'] and bt['left'], f'「オッズ画像から読み取る」の 下に「買い目をカスタム」（左を そろえる）（{bt}）')
        pg.locator('#zoneGo').click(); pg.wait_for_timeout(1200)
        z = pg.evaluate(ZC)
        check(z['tab'] == 'set' and z['hd'] <= z['top'] <= z['hd'] + 20 and not z['badge'] and z['h2'] == '買い目編集', f'押すと 設定タブの 買い目編集へ（見出しが 上の 帯の すぐ 下）・初期の 買い目なら「買い目カスタム済み」は 出ない（{z}）')
        print('■ ① 買い目カスタム済み・上の 帯')
        pg.evaluate("(z) => document.dispatchEvent(new CustomEvent('tengel:zones', { detail: z }))", ZN); pg.wait_for_timeout(700)
        pg.evaluate("() => { document.querySelector('.tabbar button[data-tab=judge]').click(); }"); pg.wait_for_timeout(600)
        ver = pg.evaluate("() => { const v = document.querySelector('.brand .ver'); return [v.textContent, getComputedStyle(v).display]; }")
        check(ver == ['', 'none'], f'上の 帯に「カスタム買い目」は 出ない（{ver}）')
        chip = pg.evaluate("() => [...document.querySelectorAll('#result .chip.cus')].map(e => e.textContent)")
        pg.locator('#zoneGo').click(); pg.wait_for_timeout(1200)
        z = pg.evaluate(ZC)
        check(z['tab'] == 'set' and z['badge'] and z['h2'].replace('\n', '') == '買い目編集買い目カスタム済み' and z['hd'] <= z['top'] <= z['hd'] + 20, f'買い目を 変えて 保存 → 見出しの 横に「買い目カスタム済み」（{z}）')
        if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v293_zone.png'))
        pg.locator('#zoneCard [data-zact=allDef]').evaluate("e => e.click()"); pg.wait_for_timeout(900)
        z = pg.evaluate(ZC)
        check(not z['badge'], f'全部の 区分を 初期に 戻すと「買い目カスタム済み」は 消える（{z}）')
        check(not errs, f'画面の エラー なし（{errs[:2]}）')
        b.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)

print('結果：', 'OK' if not fails else f'NG {len(fails)}')
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
