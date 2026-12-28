# 第4.294版の テスト（まさちゃん 2026/12/16 00:47「ポイントを買うで3200円で7800P 10500円　33000P を追加して！」）
#   ① 商品の 表・製品ID（points.js・Store.swift・掲載文 store/listing7.py・説明書・CI の 数）
#   ② ポイントを買う：パック 6つ（App Store の 値段）・7,800P と 33,000P を 買う → 合計に 入る・上限で 33,000P は 押せない
#   ③ ストアに まだ ない パックは 出さない（App Store Connect に 作る 前）・ストアから 何も 届かない ときは ぜんぶ（めやすの 値段）
#   ④ ストアに ない 商品を 押した ときの お知らせ（no_product）
#   ⑤ ポイントのお知らせ（！）の「ポイントを購入」の 買う ボタンの 数（パック ＋ サブスク 3）
#   ⑥ 01:12「恐竜の壁紙の恐竜の尻尾(赤丸)が変な段差がついてるから無くして！自然に仕上げて！」：背中に 板の ある 恐竜の しっぽの つけね（ゆれても 段が 出ない）
#   ⑦ 01:13「もし審査に影響が出そうなら突起だけ本当に綺麗に無くして！シルバー帯とゴールド帯！身体側は絶対に削らないで！」→ 01:48「やっぱりシルバー帯とゴールド帯の突起消さなくていいよ！」
#      ：壁紙の 絵は 元の まま（第4.293版と 同じ 絵）・突起を なめらかに する 道具（flat/metal_fix.py）は METAL_SHEATH=smooth の とき だけ
#   python3 test_v294.py [code]      SHOT=<フォルダ> で 審査用の 画面（1320×2868）も 撮る
import json, os, shutil, subprocess, sys, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, W)
ONLY = sys.argv[1] if len(sys.argv) > 1 else ''
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


NEW = ['jp.tengel.app.points7800', 'jp.tengel.app.points33000']
print('■ ① 商品の 表・製品ID')
pj = json.loads(subprocess.run(['node', '-e', "const P = require('./points.js'); console.log(JSON.stringify({ packs: P.PACKS, subs: P.SUBS, prod: P.PACKS.map(id => P.PRODUCTS[id]), cap: P.CAP }))"],
                               capture_output=True, text=True, check=True).stdout)
check(pj['packs'] == ['jp.tengel.app.points500', 'jp.tengel.app.points1000', 'jp.tengel.app.points2000', 'jp.tengel.app.points4000'] + NEW and len(pj['subs']) == 3,
      f'パックは 6つ（前の 4つ の あとに 7,800P・33,000P）・サブスクは 3つ の まま（{len(pj["packs"])}）')
pr = {p['name']: (p['kind'], p['points'], p['bonus'], p['yen']) for p in pj['prod']}
check(pr.get('7,800ポイント') == ('pack', 7800, 0, 3200) and pr.get('33,000ポイント') == ('pack', 33000, 0, 10500),
      f'7,800ポイント＝3,200円・33,000ポイント＝10,500円（消耗型・おまけ なし）（{pr.get("7,800ポイント")} {pr.get("33,000ポイント")}）')
check(all(p['yen'] % 100 == 0 and p['yen'] <= 15000 for p in pj['prod'] if p['yen'] > 2000), '2,000円を こえる 値段は 100円きざみ（15,000円まで）＝ App Store Connect で 選べる 値段')
st = open('ios/Tengel.swiftpm/Store.swift', encoding='utf-8').read()
pk = st.split('static let packIDs = [')[1].split(']')[0]
check(all(f'"{i}"' in pk for i in NEW) and pk.count('"jp.tengel.app.points') == 6, 'Store.swift：packIDs に 2つ（StoreKit で 読む・消耗型の あつかい）')
ls = open('store/listing7.py', encoding='utf-8').read()
check("('jp.tengel.app.points7800', 'ポイント7800', '7,800ポイント', 'レースの判定などに使える7,800P', 7800, 3200)," in ls
      and "('jp.tengel.app.points33000', 'ポイント33000', '33,000ポイント', 'レースの判定などに使える33,000P', 33000, 10500)," in ls,
      '掲載文（listing7.py）：参照名・表示名・説明・ポイント・値段（App Store の 説明の「◆ポイントの購入」にも 出る）')
check(all(len(x) <= 30 for x in ('7,800ポイント', '33,000ポイント')) and all(len(x) <= 45 for x in ('レースの判定などに使える7,800P', 'レースの判定などに使える33,000P')),
      'App Store Connect の 字数：表示名 30字・説明 45字 以内')
man = open('manual/content_app.html', encoding='utf-8').read()
check('400P・800P・1,600P・3,200P・7,800P・33,000Pのパック（買ったPに期限はないよ）' in man or '<!--@points-->' not in man, '説明書：ポイントを買うの パックの 一覧に 7,800P・33,000P')  # 第4.295版（まさちゃん 12/16 01:46「説明書 用語集、いらない 着せ替え、いらない ポイント、いらない」）：その 項目は もう ない
ui = open('points_ui.js', encoding='utf-8').read()
check("const shopPacks = () => {" in ui and 'const list = shopPacks();' in ui and "r.state === 'no_product'" in ui, 'points_ui.js：ストアから 届いた パック だけ 出す（shopPacks）・no_product の お知らせ')
ci = open('ios/ci/selftest.js', encoding='utf-8').read(); rs = open('ios/ci/run.sh', encoding='utf-8').read()
check('out.buysWant = (has.length ? has.length : P0.PACKS.length) + P0.SUBS.length;' in ci and 'o.get("buys") == o.get("buysWant") and o.get("buysWant") in (7, 8, 9)' in rs,
      'GitHub の Mac：ポイントのお知らせの 買う ボタンは ストアから 届いた パックの 数 ＋ サブスク 3（7〜9）')
print('■ ⑥ 恐竜の しっぽ・⑦ 帯の 馬の 像（コード）')
dn = open('kisekae/pack/dino.py', encoding='utf-8').read()
check('def stego_tail_paths():' in dn and "STG_J = (131.2, 57.35, 5.65)" in dn and "stego_tail_paths()[0]" in dn and "stego_tail_paths()[1]" in dn
      and "animation:dnSTail 3.6s ease-in-out infinite" in dn and "kf('dnSTail'" in dn and "transform-origin:120px 56px" not in dn,
      '恐竜（dino.py）：しっぽの 根もとは 体の 絵（せなか・おなか → つなぎめの 玉）・ゆれる しっぽは 玉に 接する 線・玉の まん中で ±6° ゆれる（dnSTail）')
mg = open('kisekae/flat/metal_glb.py', encoding='utf-8').read(); mf = open('kisekae/flat/metal_fix.py', encoding='utf-8').read()
check("if model == 'horse' and os.environ.get('METAL_SHEATH') == 'smooth':" in mg and 'prims = metal_fix.apply(prims)' in mg and '**使って いない**' in mf,
      '帯の 馬（01:48「やっぱり…消さなくていいよ！」）：突起を なめらかに する 道具は METAL_SHEATH=smooth の とき だけ（ふだんは 3D の まま）')
MB = json.load(open('kisekae/metal_blobs.json')); B20 = json.load(open('kisekae/blobs20.json'))
PRE = dict(silver_banner='3463e42626aa83b4245ca3d771f1ba87', silver_base='b2d27d720159c152f6d126c5f01df5d8', silver_statue='3d85330a42283f1e869bd94fb14bf0cc',
           gold_banner='fcaa91a66e0916054aee37609edaf75e', gold_base='fd43cd5bd9ad17753db2da531fbc41a5', gold_statue='25478422a5ab5d9fca74fd687c45f34b')      # 第4.293版までの 絵
check(all(MB[k] == v for k, v in PRE.items()) and B20['silver'] == PRE['silver_banner'] and B20['golden'] == PRE['gold_banner'],
      'シルバー帯・ゴールド帯の 絵は 元の まま（metal_blobs.json・選ぶ 画面の 小さい 絵：第4.293版と 同じ）')
if ONLY == 'code':
    print('結果：', 'OK' if not fails else f'NG {len(fails)}')
    for f in fails: print('  ❌', f)
    sys.exit(1 if fails else 0)

from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v294'); PORT = 8896
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); h = open(pth, encoding='utf8').read()
open(pth, 'w', encoding='utf8').write(h.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = open(os.path.join(W, 'test_native.py'), encoding='utf8').read().split('FAKE = """')[1].split('"""')[0]
SHOT = os.environ.get('SHOT')
ADD = ("window.__iap.products.splice(4, 0, { id: 'jp.tengel.app.points7800', title: '7,800ポイント', price: '¥3,200', kind: 'pack' }, "
       "{ id: 'jp.tengel.app.points33000', title: '33,000ポイント', price: '¥10,500', kind: 'pack' });")
ROWS = """() => [...document.querySelectorAll('#setPoints .ptlist .ptitem')].filter(e => e.querySelector('[data-pt=buy]')).map(e => {
  const b = e.querySelector('[data-pt=buy]'); return { id: b.dataset.id, n: e.querySelector('.pn').textContent.trim(), d: e.querySelector('.pd').textContent.trim(), p: e.querySelector('.pp').textContent.trim(), dis: b.disabled }; })"""
BUY = "(a) => { window.__iap.buy[a[0]] = () => ({ ok: true, state: 'ok', tx: { id: a[1], originalId: 'o' + a[1], product: a[0], kind: 'pack', date: new Date().toISOString(), revoked: false } }); return 0; }"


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


def open_app(b, extra='', vw=390, vh=844, dpr=1):
    marks = {}

    def marker(src_, q):
        k = q.get('key') if isinstance(q, dict) else None
        if isinstance(q, dict) and q.get('op') == 'set': marks[k] = q.get('value'); return {'ok': True}
        if isinstance(q, dict) and q.get('op') == 'del': marks.pop(k, None); return {'ok': True}
        return {'ok': True, 'has': k in marks, 'value': marks.get(k)}
    ctx = b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=dpr, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True)
    ctx.expose_binding('__saveBackup', lambda s_, t: None); ctx.expose_binding('__marker', marker)
    ctx.route('**/__native/autobackup.json', lambda route: route.fulfill(status=404, body='not found'))
    ctx.add_init_script(FAKE)
    if extra: ctx.add_init_script(extra)
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(f'http://localhost:{PORT}/APP/'); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(2500)
    return ctx, pg, errs


def show_buy(pg):
    pg.evaluate("() => document.querySelector('.tabbar button[data-tab=set]').click()"); pg.wait_for_timeout(500)
    if pg.evaluate("() => !document.querySelector('#setPoints .ptlist .ptitem [data-pt=buy]')"):
        pg.locator('#setPoints [data-pt=show][data-v=buy]').click(); pg.wait_for_timeout(900)


def note_buys(pg):
    pg.evaluate("() => { document.querySelector('.tabbar button[data-tab=judge]').click(); window.TengelPtNote.open(); }"); pg.wait_for_timeout(1500)
    n = pg.evaluate("() => [...document.querySelectorAll('#ptNote .pnshop [data-pt=buy]')].map(b => b.dataset.id)")
    pg.evaluate("() => window.TengelPtNote.close()"); pg.wait_for_timeout(400)
    return n


try:
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        print('■ ② ポイントを買う（ストアに 6つ ある とき）')
        ctx, pg, errs = open_app(b, ADD)
        t0 = pg.evaluate('TengelWallet.total()')
        show_buy(pg)
        rw = pg.evaluate(ROWS)
        check([r['n'] for r in rw] == ['400ポイント', '800ポイント', '1,600ポイント', '3,200ポイント', '7,800ポイント', '33,000ポイント']
              and [r['p'] for r in rw] == ['¥180', '¥350', '¥700', '¥1,400', '¥3,200', '¥10,500'] and rw[4]['d'] == '7,800P（期限なし）' and rw[5]['d'] == '33,000P（期限なし）'
              and not any(r['dis'] for r in rw), f'パック 6つ（安い 順・App Store の 値段）：…・7,800P ¥3,200・33,000P ¥10,500（{[(r["n"], r["p"]) for r in rw]}）')
        pg.evaluate(BUY, [NEW[0], '7801']); pg.locator(f'#setPoints [data-pt=buy][data-id="{NEW[0]}"]').click(); pg.wait_for_timeout(1500)
        t1 = pg.evaluate('TengelWallet.total()'); ts = pg.evaluate("() => document.querySelector('#toast').textContent")
        fin = pg.evaluate('window.__iap.finished.map(String)')
        check(t1 == t0 + 7800 and '7,800Pが届いたよ' in ts and '7801' in fin, f'7,800P を 買う → ＋7,800P（{t0:,} → {t1:,}）・お知らせ「{ts}」・取引を 終わらせた（finish）')
        pg.evaluate(BUY, [NEW[1], '33001']); pg.locator(f'#setPoints [data-pt=buy][data-id="{NEW[1]}"]').click(); pg.wait_for_timeout(1500)
        t2 = pg.evaluate('TengelWallet.total()'); ts = pg.evaluate("() => document.querySelector('#toast').textContent")
        bk = pg.evaluate("() => { const B = TengelWallet.balance ? TengelWallet.balance() : null; return B ? { pack: B.paid_pack, free: B.free } : null; }")
        check(t2 == t1 + 33000 and '33,000Pが届いたよ' in ts, f'33,000P を 買う → ＋33,000P（{t1:,} → {t2:,}）・お知らせ「{ts}」（内わけ {bk}）')
        pg.evaluate("() => TengelWallet.grant('t-294', 900000, 'テスト')"); pg.wait_for_timeout(500)      # 第4.321版：上限 999,999P → 900,000P 足して 上限の 近くで 見る（あと 18,199P に なる）
        pg.evaluate(BUY, [NEW[1], '33002']); pg.locator(f'#setPoints [data-pt=buy][data-id="{NEW[1]}"]').click(); pg.wait_for_timeout(1500)
        t3 = pg.evaluate('TengelWallet.total()')
        show_buy(pg)
        rw = pg.evaluate(ROWS); nt = pg.locator('#setPoints').inner_text()
        d = {r['id']: r['dis'] for r in rw}
        room = 999999 - t3
        check(t3 == t2 + 900000 + 33000 and room == 18199 and d.get(NEW[1]) is True and d.get(NEW[0]) is (7800 > room) and '足すと超えるパックは買えないよ' in nt,
              f'もう一度 33,000P → 合計 {t3:,}P（あと {room:,}P）→ 33,000P は 押せない・7,800P は {"押せない" if 7800 > room else "押せる"}・⚠️ 上限の お知らせ')
        nb = note_buys(pg)
        check(nb == pj['packs'] + pj['subs'], f'ポイントのお知らせ（！）の「ポイントを購入」：買う ボタン {len(nb)}（パック 6 ＋ サブスク 3）')
        check(not errs, f'エラー なし {errs[:2]}')
        ctx.close()

        print('■ ③ ストアに まだ ない パック（App Store Connect に 作る 前）')
        ctx, pg, errs = open_app(b)
        show_buy(pg)
        rw = pg.evaluate(ROWS)
        check([r['id'] for r in rw] == pj['packs'][:4], f'ストアから 届いた 4つ だけ（7,800P・33,000P は 出さない）（{[r["n"] for r in rw]}）')
        nb = note_buys(pg)
        check(len(nb) == 7 and not (set(nb) & set(NEW)), f'お知らせの「ポイントを購入」も 7（パック 4 ＋ サブスク 3）（{len(nb)}）')
        check(not errs, f'エラー なし {errs[:2]}')
        ctx.close()

        print('■ ③ ストアから 何も 届かない（読めない）とき・④ ストアに ない 商品')
        ctx, pg, errs = open_app(b, 'window.__iap.products = [];')
        t0 = pg.evaluate('TengelWallet.total()')
        show_buy(pg)
        rw = pg.evaluate(ROWS); nt = pg.locator('#setPoints').inner_text()
        check([r['id'] for r in rw] == pj['packs'] and rw[4]['p'] == '3,200円' and rw[5]['p'] == '10,500円' and '値段は税込のめやす' in nt,
              f'前と 同じ ぜんぶ 出す（値段は めやす：3,200円・10,500円）（{[r["p"] for r in rw]}）')
        pg.evaluate("(id) => { window.__iap.buy[id] = () => ({ ok: false, state: 'no_product' }); return 0; }", NEW[0])
        pg.locator(f'#setPoints [data-pt=buy][data-id="{NEW[0]}"]').click(); pg.wait_for_timeout(1200)
        ts = pg.evaluate("() => document.querySelector('#toast').textContent")
        check(ts.startswith('この商品は今はApp Storeで買えないよ') and pg.evaluate('TengelWallet.total()') == t0, f'押すと「{ts}」（前は「買えなかったよ：no_product」）・ポイントは そのまま')
        check(not errs, f'エラー なし {errs[:2]}')
        ctx.close()

        print('■ ⑥ 恐竜の しっぽの つけね（ゆれの はしと まん中で 形の ふちに 段が ない）')
        sys.path.insert(0, os.path.join(W, 'kisekae'))
        from pack import dino as DN
        import base64, io
        import numpy as np
        from PIL import Image
        u64 = lambda sv: 'data:image/svg+xml;base64,' + base64.b64encode(sv.encode()).decode()
        pgd = b.new_page(viewport={'width': 150, 'height': 82}, device_scale_factor=6); steps = []
        for ang in (-DN.STG_SWING, 0, DN.STG_SWING):
            pgd.set_content(f"<html><body style='margin:0;background:transparent'><div style='position:relative;width:150px;height:82px'>"
                            f"<img style='position:absolute;left:0;top:0;width:150px;height:82px;transform-origin:{DN.STG_J[0]}px {DN.STG_J[1]}px;transform:rotate({ang}deg)' src='{u64(DN.stego_svg('tail'))}'>"
                            f"<img style='position:absolute;left:0;top:0;width:150px;height:82px' src='{u64(DN.stego_svg('body'))}'></div></body></html>")
            pgd.wait_for_timeout(200)
            al = np.array(Image.open(io.BytesIO(pgd.screenshot(omit_background=True))).convert('RGBA'))[..., 3] > 128
            bt = [np.nonzero(al[:, int(x * 6)])[0].max() / 6 for x in np.arange(104, 136, 1 / 6)]                 # 下の ふち（おなか → しっぽ）
            tp = [np.nonzero(al[:312, int(x * 6)])[0].min() / 6 for x in np.arange(113, 128, 1 / 6)]            # 上の ふち（せなか → しっぽ：板と とげの ない 所）
            steps.append((ang, round(float(np.max(np.abs(np.diff(bt)))), 2), round(float(np.max(np.abs(np.diff(tp)))), 2)))
        pgd.close()
        check(all(sb <= 0.5 and st <= 0.5 for _, sb, st in steps), f'ゆれ −6°・0°・＋6° の どれでも 下の ふち・上の ふちの となり どうしの 差は 0.5 以下（前は 下の ふちに 約3 の 段）{steps}')
        if SHOT:
            os.makedirs(SHOT, exist_ok=True)
            ctx, pg, errs = open_app(b, ADD, 440, 956, 3)
            show_buy(pg)
            pg.evaluate("""() => { const l = document.querySelector('#setPoints .ptlist'), hd = document.querySelector('header.top');
              window.scrollTo(0, window.scrollY + l.getBoundingClientRect().top - (hd ? hd.getBoundingClientRect().bottom : 0) - 70); }""")
            pg.wait_for_timeout(800)
            pg.screenshot(path=os.path.join(SHOT, 'review_points.png'))
            ctx.close()
        b.close()
finally:
    srv.terminate()
    shutil.rmtree(SRV, ignore_errors=True)
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
