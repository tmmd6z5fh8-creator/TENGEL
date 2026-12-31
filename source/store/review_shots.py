# 第4.318版：App内課金の 審査用の スクリーンショット（1320×2868・透明 なし）を 販売版の zip の 中身から まとめて 撮る。写した 絵は リポジトリに 入れない（まさちゃんの 絵が 写る）
#   python3 store/review_shots.py <Tengel.swiftpm.zip> <出力フォルダ>
#   ① ポイントを買う（パック 6つ）② サブスク（3つ）③ ウルトラパック ④ 着せ替えの 壁紙パック（＋お得パック）⑤ 設定の 結果ボード（結果ボードカスタム＋お得パック）
import os, sys, shutil, subprocess, time, zipfile
sys.path.insert(0, '/home/claude/ghp/source')
from playwright.sync_api import sync_playwright
zp, outd = sys.argv[1], sys.argv[2]
os.makedirs(outd, exist_ok=True)
TMP = '/tmp/shot318_app'
shutil.rmtree(TMP, ignore_errors=True); os.makedirs(TMP)
try:
    with zipfile.ZipFile(zp) as z:
        for n in z.namelist():
            if '/Resources/' in n and not n.endswith('/'):
                dst = os.path.join(TMP, 'APP', n.split('/Resources/', 1)[1])
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                with z.open(n) as f, open(dst, 'wb') as g: g.write(f.read())
    # アプリの 中は 平らな 名前（fonts/x も x で 読める）→ テスト用の サーバーでも 本物の 書体が 出る ように、fonts/ から 同じ ファイルを 指す
    fd = os.path.join(TMP, 'APP', 'fonts'); os.makedirs(fd, exist_ok=True)
    for f in os.listdir(os.path.join(TMP, 'APP')):
        if f.endswith(('.woff2', '.woff', '.ttf', '.otf')) and not os.path.lexists(os.path.join(fd, f)): os.symlink(os.path.join(TMP, 'APP', f), os.path.join(fd, f))
    pth = os.path.join(TMP, 'APP', 'index.html'); h = open(pth, encoding='utf8').read()
    assert h.count("window.__NATIVE = location.protocol === 'tengel:';") == 1
    open(pth, 'w', encoding='utf8').write(h.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
    srv = subprocess.Popen(['python3', '-m', 'http.server', '8898', '--directory', TMP], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
    FAKE = open('/home/claude/ghp/source/test_native.py', encoding='utf8').read().split('FAKE = """')[1].split('"""')[0]
    # にせの App Store：商品 13こ（値段は 掲載テキストと 同じ）。FAKE に ない 商品だけ 足す
    ADD = """(() => { const want = [
      ['jp.tengel.app.points500', '400ポイント', '¥180', 'pack'], ['jp.tengel.app.points1000', '800ポイント', '¥350', 'pack'], ['jp.tengel.app.points2000', '1,600ポイント', '¥700', 'pack'],
      ['jp.tengel.app.points4000', '3,200ポイント', '¥1,400', 'pack'], ['jp.tengel.app.points7800', '7,800ポイント', '¥3,200', 'pack'], ['jp.tengel.app.points33000', '33,000ポイント', '¥10,500', 'pack'],
      ['jp.tengel.app.sub2000', '月3,800Pプラン', '¥1,250', 'sub'], ['jp.tengel.app.sub4400', '月7,600Pプラン', '¥1,950', 'sub'], ['jp.tengel.app.sub9200', '月12,500Pプラン', '¥3,200', 'sub'],
      ['jp.tengel.app.wallpack1', '壁紙パック', '¥1,500', 'non'], ['jp.tengel.app.boardcustom', '結果ボードカスタム', '¥1,500', 'non'], ['jp.tengel.app.bundle1', 'お得パック（壁紙パックと結果ボードカスタム）', '¥2,200', 'non'],
      ['jp.tengel.app.ultra1', 'ウルトラパック', '¥4,400', 'non']];
      const L = (window.__iap && window.__iap.products) || []; const have = new Set(L.map(p => p.id));
      want.forEach(([id, title, price, kind]) => { if (have.has(id)) { const p = L.find(x => x.id === id); p.price = price; p.title = title; } else L.push({ id, title, price, kind }); }); })();"""
    try:
        with sync_playwright() as pw:
            b = pw.chromium.launch()
            marks = {}
            def marker(src_, q):
                k = q.get('key')
                if q.get('op') == 'set': marks[k] = q.get('value'); return {'ok': True}
                if q.get('op') == 'del': marks.pop(k, None); return {'ok': True}
                return {'ok': True, 'has': k in marks, 'value': marks.get(k)}
            ctx = b.new_context(viewport={'width': 440, 'height': 956}, device_scale_factor=3, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True)
            ctx.expose_binding('__saveBackup', lambda s_, t: None); ctx.expose_binding('__marker', marker)
            ctx.route('**/__native/autobackup.json', lambda route: route.fulfill(status=404, body='not found'))
            ctx.add_init_script(FAKE); ctx.add_init_script(ADD)
            pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto('http://localhost:8898/APP/'); pg.wait_for_timeout(1500)
            g = pg.locator('#gate')
            for _ in range(40):
                if not g.count() or g.evaluate('e => e.hidden'): break
                if pg.locator('#gateGo').count():
                    try: pg.locator('#gateGo').click(timeout=3000)
                    except Exception: pass
                pg.wait_for_timeout(150)
            pg.wait_for_timeout(3000)
            try: pg.evaluate("() => { const o = document.querySelector('#lgOv [data-lg=ok]'); if (o) o.click(); }")
            except Exception: pass
            pg.wait_for_timeout(400)
            HIDE = "() => { const t = document.getElementById('toast'); if (t) t.hidden = true; }"
            def to(sel, pad=70):
                pg.evaluate("""([s, pad]) => { const l = document.querySelector(s), hd = document.querySelector('header.top');
                  window.scrollTo(0, window.scrollY + l.getBoundingClientRect().top - (hd ? hd.getBoundingClientRect().bottom : 0) - pad); }""", [sel, pad])
                pg.wait_for_timeout(1000); pg.evaluate(HIDE)
            out = {}
            # ①② ポイントを買う・サブスク・ウルトラパック（設定 → ポイント）
            pg.evaluate("() => document.querySelector('.tabbar button[data-tab=set]').click()"); pg.wait_for_timeout(700)
            pg.locator('#setPoints [data-pt=show][data-v=buy]').click(); pg.wait_for_timeout(1500)
            to('#setPoints .ptlist')
            out['points'] = pg.evaluate("() => [...document.querySelectorAll('#setPoints .ptlist .ptitem .pn')].map(e => e.textContent.trim())")
            pg.screenshot(path=os.path.join(outd, '01_ポイント（6つ共通）.png'))
            to('#setPoints .ptultra', 60)
            out['ultra'] = pg.evaluate("() => { const u = document.querySelector('#setPoints .ptultra'); return u ? u.querySelector('.uth').innerText : null; }")
            pg.screenshot(path=os.path.join(outd, '03_ウルトラパック.png'))
            pg.locator('#setPoints [data-pt=show][data-v=sub]').click(); pg.wait_for_timeout(1500)
            to('#setPoints .ptlist')
            out['subs'] = pg.evaluate("() => [...document.querySelectorAll('#setPoints .ptlist .ptitem .pn')].map(e => e.textContent.trim())")
            pg.screenshot(path=os.path.join(outd, '02_サブスク（3つ共通）.png'))
            # ⑤ 設定の 結果ボードカスタム（＋お得パック）
            to('#setBoard .rbg[data-g=pack]', 20)      # 第4.329版：結果ボード 35枚（結果ボードカスタムの 組）
            out['board'] = pg.evaluate("() => { const c = document.querySelector('#setBoard'); return c ? [(c.querySelector('.rbg[data-g=pack] .rbbx') || {}).innerText || '', (c.querySelector('.rbbx .bd') || {}).innerText || ''] : null; }")
            pg.screenshot(path=os.path.join(outd, '05_結果ボードカスタム・お得パック.png'))
            # ④ 着せ替え（壁紙パック＋お得パック）
            pg.evaluate("() => window.scrollTo(0, 0)"); pg.wait_for_timeout(300)
            kb = pg.locator('#kiseBtn')
            if kb.count():
                kb.first.click(); pg.wait_for_timeout(1800)
                out['pack'] = pg.evaluate("() => { const L = [...document.querySelectorAll('.kspk')]; const k = L.find(e => e.innerText.includes('¥1,500')) || L[L.length - 1]; if (!k) return null; k.scrollIntoView({ block: 'center' }); window.scrollBy(0, 120); return L.map(e => e.innerText.slice(0, 60)).concat(['選んだ：' + k.innerText.slice(0, 80)]); }")
                pg.wait_for_timeout(900); pg.evaluate(HIDE)
                pg.screenshot(path=os.path.join(outd, '04_壁紙パック・お得パック.png'))
            print('写した もの', out)
            print('ページの エラー', errs[:3])
            b.close()
        # Apple の 決まり（2026/07）：透明（アルファ）なし → RGB に する。大きさは 1320×2868
        from PIL import Image
        for n in sorted(os.listdir(outd)):
            if n.endswith('.png'):
                q = os.path.join(outd, n); im = Image.open(q); m0 = im.mode; im = im.convert('RGB'); im.save(q); print(n, m0, '→', Image.open(q).mode, im.size, os.path.getsize(q))
    finally:
        srv.terminate()
finally:
    shutil.rmtree(TMP, ignore_errors=True)
