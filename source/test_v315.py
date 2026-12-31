# 第4.315版のテスト：的中の「シェア」と 評価の お願い（App Store版）
#   python3 test_v315.py [code] [app] [themes]（なしで ぜんぶ）
#   まさちゃん 2026/12/19 14:07「どれから始める？Xの毎日の投稿の型と、シェアボタン・評価のお願いは、すぐに姫が用意できるよ💕 これお願いします！」
#   ・的中の ボードの「閉じる」の 右に「シェア」（閉じると 同じ 時に 出る・同じ 行・舞台から はみ出さない）。ハズレ・ためし（結果ボードカスタム）・思い出には 出ない
#   ・押すと App Store の リンクを 聞いて（覚えて おく）→ 閉じる と シェアを かくして → アプリに 画像を お願い（shot：撮る ところ・文「見出し #テンゲル」＋ リンク）→ もとに もどす
#   ・評価の お願い：的中の ボードを 閉じた 後（3回目から・120日 あける・ボードを 見た とき だけ）。ハズレ・ためしは 数えない
#   アプリ（Swift）の 動きは GitHub の Mac（ios/ci の share の 段）で たしかめる。ここは 書き方 だけ 見る
import os, re, sys, json, shutil, subprocess, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
ALLP = ('code', 'app', 'themes')
PARTS = [a for a in sys.argv[1:] if a in ALLP] or list(ALLP)
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
fx, rbj, man = rd('fx.js'), rd('rboard.js'), rd('manual/content_app.html')
web, sc, pk = rd('ios/Tengel.swiftpm/TengelWebView.swift'), rd('ios/Tengel.swiftpm/StoreCheck.swift'), rd('ios/Tengel.swiftpm/Package.swift')
stj, runsh = rd('ios/ci/selftest.js'), rd('ios/ci/run.sh')

if 'code' in PARTS:
    print('■ 書き方')
    check('function shareBtn() {' in fx and "    shareBtn();                                                                             // 第4.315版：的中なら「シェア」" in fx
          and '<button class="fxshare" type="button" data-fx="share" aria-label="結果をシェア">${SHARE_SVG}<span>シェア</span></button>' in fx
          and "else if (b.dataset.fx === 'share') shareShot();" in fx,
          'fx.js：的中の ボードを 出した 時に「シェア」（data-fx="share"）・押すと shareShot')
    check("function shareable(c) { return !!(c && NAT() && c.kind !== 'miss' && c.phase !== 'mem' && c.ov && !c.ov.classList.contains('pv') && !c.ov.classList.contains('mem')); }" in fx,
          'fx.js：ハズレ・ためし（.pv）・思い出（.mem）には 出さない・アプリ（TengelNative）が ない ときも 出さない')
    check("N.call('shot', { rect: r, text: url ? text + '\\n' + url : text, dry: !!o.dry })" in fx and "const text = shareTitle(c.kind) + ' #テンゲル';" in fx
          and "c.ov.classList.add('fxshot');" in fx and "requestAnimationFrame(() => requestAnimationFrame(() => {" in fx,
          'fx.js：閉じる と シェアを かくしてから（2コマ 待つ）アプリに 画像を お願い（撮る ところ・文・dry）')
    check("const URL_KEY = 'tengel_store_url'" in fx and "N.call('store', {})" in fx and "'https://apps.apple.com/jp/app/id' + id" in fx and 'setTimeout(() => r(\'\'), 2500)' in fx,
          'fx.js：App Store の リンクは アプリに 聞く（番号から https://apps.apple.com/jp/app/id…・2.5秒 まで・覚えて おく）')
    check("const STILL_OF = { sd: '.sds', sgd: '.sgs', gk: '.gks' };" in fx and "st.style.display = 'block'; v.style.opacity = '0';" in fx
          and 'function confForShot(c) {' in fx and "const b1 = stillForShot(c), b2 = confForShot(c); back = () => { b1(); b2(); };" in fx,
          'fx.js：動画の 演出は 撮る 間だけ「さいごの 1まい」の 絵に かえる（あとで もどす）')
    check("const RV_KEY = 'tengel_review', RV_MIN = 3, RV_GAP = 120 * 864e5;" in fx and "if (!shareable(c) || !N || c.phase !== 'reveal') return false;" in fx
          and "N.call('review', {})" in fx and "if (!silent) { emit('close', c.kind); reviewMaybe(c); }" in fx,
          'fx.js：評価の お願いは 的中の ボードを 閉じた 後（3回目から・120日 あける・ボードを 見た とき だけ）')
    check("'.fxs .fxshare{position:absolute;z-index:8;left:calc(50% + 70px);bottom:64px;height:46px;" in fx
          and "#fxOv.fxshot .fxs .close,#fxOv.fxshot .fxs .fxshare{visibility:hidden!important}#fxOv.fxshot .fxs .conf{z-index:5!important}#fxOv.fxshot .fxs .ov{background:#060412!important}" in fx,
          'fx.js：シェアの 形は 閉じると 同じ（高さ 46・まるい・下から 64px）・撮る 間は かくす・紙吹雪は ボード（6）の うしろ（5）')
    check('data-fx="share" aria-label="結果をシェア">${SHARE}シェア</button>' in rbj and "me.info.share ? " in rbj and '#fxOv.fxshot .rbl .rbb,#fxOv.fxshot .rbl .rbv,#fxOv.fxshot .rbl .rbnm{visibility:hidden!important}' in rbj and '#fxOv.fxshot .rbl .rbmv{display:none}' in rbj
          and 'if (c.pic) { try { const r = window.TengelBoard.rect(); if (r) return r; }' in fx and "(c.pic && c.ov.querySelector('.rbl .rbsh')) || c.stage.querySelector('.fxshare')" in fx,
          '第4.329版 rboard.js：結果ボードでも「閉じる」の 右に シェア（的中だけ）・撮る 間は ボタンを かくす・撮る ところは 絵の 見えて いる ところ ぜんぶ')
    check('case "shot":' in web and 'shareShot(payload as? [String: Any] ?? [:], id: id)' in web and 'try await webView.takeSnapshot(configuration: config)' in web
          and 'config.afterScreenUpdates = true' in web and 'ShareCard.make(shot)' in web and 'self.presentSheet(text.isEmpty ? [card] : [card, text], id: id)' in web
          and 'enum ShareCard {' in web and '"テンゲル"' in web and '"画像を入れるだけで競馬を自動判定"' in web and '"thumb": thumb' in web,
          'TengelWebView.swift：shot＝撮る ところを 画像に（WKWebView の takeSnapshot）・下に テンゲルの 帯・共有シート（dry は 大きさ・明るさ・小さい 見本）')
    check('case "review":' in web and 'if !dry { AppStore.requestReview(in: scene) }' in web and '\nimport StoreKit\n' in web,
          'TengelWebView.swift：review＝Apple の 評価の 窓（StoreKit の AppStore.requestReview・dry は 出さない）')
    check('if Bundle.main.object(forInfoDictionaryKey: "NSPhotoLibraryAddUsageDescription") == nil {' in web and 'sheet.excludedActivityTypes = [.saveToCameraRoll]' in web
          and 'presentSheet([fileURL], id: id)' in web and 'guard webView != nil, let data = bytes, !data.isEmpty else {' in web,
          'TengelWebView.swift：共有シートは 1つの 関数（ファイルも 画像も）・写真の 説明が ない とき「画像を保存」を 出さない')
    check('.photoLibraryAdd(purposeString: "的中した結果の画像を、写真に保存するときに使います。"),' in pk and '.camera(purposeString:' in pk and '.localNetwork(purposeString:' in pk,
          'Package.swift：写真に 保存する 許可の 説明（photoLibraryAdd）・前の 2つ（カメラ・ローカルネットワーク）も そのまま')
    check('info.id = (first["trackId"] as? NSNumber).map { $0.stringValue } ?? ""' in sc and '"id": id,' in sc, 'StoreCheck.swift：App Store の 番号（trackId）も 返す')
    check("await step(R, 'share', async function () {" in stj and "res.shot = await F.share({ dry: true });" in stj and "TengelNative.call('review', { dry: true })" in stj
          and "localStorage.setItem('tengel_review', JSON.stringify({ hits: 0, at: Date.now() }))" in stj
          and 'SHAREPY=' in runsh and 'say "   share: $(python3 -c "$SHAREPY"' in runsh and 'say "   share (ipad): $(python3 -c "$SHAREPY"' in runsh
          and 'NSPhotoLibraryAddUsageDescription' in runsh and '(s.get("w") or 0) >= 500' in runsh,
          'ios/ci：share の 段（シェアの 場所・dry の 画像・ハズレに なし・評価の 窓を 出せる）・CI では 評価の 窓を 出さない・写真の 説明が Info.plist に ある')
    check('の右に<span class="ui alt">シェア</span>が出るよ。押すと結果のボードを画像にして、Xなどに送ったり写真に保存したりできるよ（画像にもお金は写らないよ）。' in man,
          '説明書：的中の ときの「シェア」')
    cb = rd('ios/fonts/ks/chars_body.txt')
    words = ['シェア', '結果をシェア', '的中のときは', 'の右に', 'が出るよ。押すと結果のボードを画像にして、Xなどに送ったり写真に保存したりできるよ（画像にもお金は写らないよ）。']
    miss = sorted({c for w in words for c in w if c not in cb and not c.isascii()})
    check(not miss, f'新しい 字は 本文の 字に ある（{miss}）')
    check('(?<' not in fx and ' onclick=' not in fx.lower() and 'onclick="' not in fx, 'fx.js：正規表現の 後読み なし・インラインの イベント なし')

FAKE_N = re.search(r'\nFAKE = """(.*?)"""', rd('test_native.py'), re.S).group(1)
FAKE_SHARE = r"""
(() => {
  // アプリの 更新の 確かめ（pwa_ui.js の nativeChecks：12時間に 1回 store を 聞く）は すんだ ことに する（シェアの store だけ 数える）
  try { localStorage.setItem('tengel.nchk', String(Date.now())); } catch (e) { /* なし */ }
  const base = window.webkit.messageHandlers.tengel.postMessage;
  window.__shots = []; window.__shotDelay = 400;
  window.__store = { found: true, id: 1234567890, version: '1.0', url: 'https://apps.apple.com/jp/app/tengel/id1234567890?uo=4' };
  window.webkit.messageHandlers.tengel.postMessage = function (m) {
    if (m.name === 'store' || m.name === 'shot' || m.name === 'review') {
      window.__bridge.push({ name: m.name, payload: m.payload });
      if (m.name === 'shot') {
        const ov = document.getElementById('fxOv'), cl = ov && ov.querySelector('.close'), sh = ov && ov.querySelector('.fxshare');
        const cf = ov && ov.querySelector('.ov .conf:not(.cb)'), hb = ov && ov.querySelector('.ov .hb');
        window.__shots.push({ p: m.payload, fxshot: !!(ov && ov.classList.contains('fxshot')), closeVis: cl ? getComputedStyle(cl).visibility : null, shareVis: sh ? getComputedStyle(sh).visibility : null,
          confZ: cf ? getComputedStyle(cf).zIndex : null, hbZ: hb ? getComputedStyle(hb).zIndex : null, ovBg: ov && ov.querySelector('.ov') ? getComputedStyle(ov.querySelector('.ov')).backgroundColor : null,
          confMask: cf ? (cf.style.webkitMaskImage || cf.style.maskImage || '') : null, hbBox: hb ? [hb.getBoundingClientRect().top, hb.getBoundingClientRect().bottom] : null });
        const v = m.payload && m.payload.dry ? { dry: true, w: 1170, h: 1660, shotW: 1170, shotH: 1462, lum: 0.31, thumb: 'x' } : true;
        setTimeout(() => window.__nativeReply(m.id, true, v), window.__shotDelay);
        return;
      }
      const v = m.name === 'store' ? window.__store : { scene: true, dry: !!(m.payload && m.payload.dry) };
      setTimeout(() => window.__nativeReply(m.id, true, v), 30);
      return;
    }
    return base.call(this, m);
  };
})();
"""
SPEC = {'r': 9, 'n': 12, 'ranks': {'6': 1, '2': 2, '10': 3}, 'rows': [{'t': '馬単', 'state': '的中', 'hits': [[6, 2]], 'n': 9}, {'t': '3連単', 'state': '不的中', 'hits': [], 'n': 18}]}
MISS = {'r': 9, 'n': 12, 'ranks': {'6': 1, '2': 2, '10': 3}, 'rows': [{'t': '馬単', 'state': '不的中', 'hits': [], 'n': 9}]}
WAITC = """() => { const c = document.querySelector('#fxOv .close'); if (!c) return false; const s = getComputedStyle(c); return s.visibility === 'visible' && s.opacity === '1'; }"""
GEO = """() => { const b = document.querySelector('#fxOv .fxshare'), c = document.querySelector('#fxOv .close'), st = document.querySelector('#fxOv .fxs');
  if (!b || !c || !st) return null; const rb = b.getBoundingClientRect(), rc = c.getBoundingClientRect(), rs = st.getBoundingClientRect(), s = getComputedStyle(b);
  return { gap: Math.round(rb.left - rc.right), row: Math.round(rb.top - rc.top), h: Math.round(rb.height), right: Math.round(rs.right - rb.right), vis: s.visibility, op: s.opacity,
    txt: b.innerText.trim(), ff: s.fontFamily, ffc: getComputedStyle(c).fontFamily }; }"""


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
        except Exception: pass
        pg.wait_for_timeout(150)


def wait(pg, js, ms=9000):
    t0 = time.time()
    while time.time() - t0 < ms / 1000:
        if pg.evaluate(js): return True
        pg.wait_for_timeout(100)
    return False


def hit(pg, force='hit', spec=SPEC):
    pg.evaluate("(s) => TengelFx.show(s)", dict(spec, force=force)); pg.wait_for_timeout(300)
    pg.evaluate("() => TengelFx.tap()")
    return wait(pg, WAITC)


if [x for x in PARTS if x in ('app', 'themes')]:
    from playwright.sync_api import sync_playwright
    srvd = os.path.join(W, 'srv_v315t'); shutil.rmtree(srvd, ignore_errors=True); os.makedirs(srvd)
    subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
    env = dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, TARGET='app', HIST='hist_280.json', DROP='')
    APPD = os.path.join(srvd, 'APP')
    subprocess.run(['python3', 'build_pwa.py', APPD], check=True, stdout=subprocess.DEVNULL, env=env)
    pth = os.path.join(APPD, 'index.html'); h = rd(pth)
    open(pth, 'w', encoding='utf8').write(h.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
    PORT = 8987
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', srvd], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
            ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo')
            ctx.add_init_script(FAKE_N); ctx.add_init_script(FAKE_SHARE)
            ctx.expose_binding('__saveBackup', lambda s_, t: None); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False})
            pg = ctx.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)))
            pg.goto(f'http://localhost:{PORT}/APP/'); pg.wait_for_timeout(1600); gate(pg); pg.wait_for_timeout(800)
            # 評価の お願いは 評価の 段 まで 止めて おく（CI の selftest と 同じ：さっき お願いした ことに する）
            pg.evaluate("() => { localStorage.removeItem('tengel_store_url'); localStorage.setItem('tengel_review', JSON.stringify({ hits: 0, at: Date.now() })); window.__bridge = []; }")
            names = lambda: [x['name'] for x in pg.evaluate('window.__bridge') if x['name'] in ('store', 'shot', 'review')]
            if 'app' in PARTS:
                print('■ 的中の「シェア」')
                pg.evaluate("(s) => TengelFx.show(s)", dict(SPEC, force='hit')); pg.wait_for_timeout(300)
                check(pg.evaluate("() => !document.querySelector('#fxOv .fxshare')"), 'PUSH の 画面には まだ シェアは ない')
                pg.evaluate("() => TengelFx.tap()"); pg.wait_for_timeout(120)
                g0 = pg.evaluate(GEO)
                check(bool(g0) and (g0['vis'] == 'hidden' or float(g0['op']) < 0.5), f'押した すぐ 後は シェアも 閉じるも まだ 見えない（{g0 and (g0["vis"], g0["op"])}）')
                ok = wait(pg, WAITC); pg.wait_for_timeout(250)
                g1 = pg.evaluate(GEO)
                print('    ', g1)
                check(ok and g1 and g1['vis'] == 'visible' and g1['op'] == '1' and g1['txt'] == 'シェア', f'閉じるが 出たら シェアも 出る（字「シェア」）')
                check(g1 and 6 <= g1['gap'] <= 14 and abs(g1['row']) <= 1 and g1['h'] == 46 and g1['right'] >= 4 and g1['ff'] == g1['ffc'],
                      f"閉じるの 右（すき間 {g1 and g1['gap']}px）・同じ 行・同じ 高さ 46・舞台の 中（右に {g1 and g1['right']}px）・同じ 字体")
                pg.screenshot(path=os.path.join(W, 't4', 'v315_share_btn.png'))
                pg.evaluate("() => { window.__store = { found: false }; }")       # まだ App Store に ない（審査の 前）
                pg.click('#fxOv .fxshare')
                try: pg.wait_for_function("() => window.__shots.length === 1 && !!document.querySelector('#fxOv .fxshare.busy') && document.getElementById('fxOv').classList.contains('fxshot')", timeout=3000); busy = True      # 撮って いる 間（写真を とる 前に 見る：重い ときに すぎて しまう）
                except Exception: busy = False
                s0 = pg.evaluate('window.__shots')
                if s0: pg.screenshot(path=os.path.join(W, 't4', 'v315_shot_area.png'), clip={k2: s0[0]['p']['rect'][k1] for k1, k2 in (('x', 'x'), ('y', 'y'), ('w', 'width'), ('h', 'height'))})
                check(len(s0) == 1 and s0[0]['fxshot'] and s0[0]['closeVis'] == 'hidden' and s0[0]['shareVis'] == 'hidden', f'撮る 時は 閉じる と シェアを かくす（{s0[:1]}）')
                pg.wait_for_timeout(500)
                g2 = pg.evaluate(GEO); back = pg.evaluate("() => ({ shot: document.getElementById('fxOv').classList.contains('fxshot'), busy: !!document.querySelector('#fxOv .fxshare.busy') })")
                check(busy and not back['shot'] and not back['busy'] and g2 and g2['vis'] == 'visible', f'アプリの 返事の 後は もとに もどる（{back}・{g2 and g2["vis"]}）')
                cz = pg.evaluate("() => getComputedStyle(document.querySelector('#fxOv .ov .conf')).zIndex")
                bg2 = pg.evaluate("() => getComputedStyle(document.querySelector('#fxOv .ov')).backgroundColor")
                mk = (s0[0].get('confMask') or '') if s0 else ''; nums = [int(x) for x in re.findall(r'(-?\d+)px', mk)]
                mk2 = pg.evaluate("() => { const e = document.querySelector('#fxOv .ov .conf'); return e.style.webkitMaskImage || e.style.maskImage || ''; }")
                hbb = s0[0].get('hbBox') if s0 else None
                nums = nums[-4:]
                check('linear-gradient' in mk and len(nums) == 4 and hbb and abs(nums[0] - (hbb[0] - 6)) <= 2 and abs(nums[3] - (hbb[1] + 6)) <= 2 and nums[0] == nums[1] and nums[2] == nums[3] and mk2 == '',
                      f"撮る 間は 紙吹雪を ボードの 帯（{nums[1:3] if len(nums) == 4 else nums}・ボード {hbb and [round(x) for x in hbb]}）から 外す → 後は もとに もどす（すき通る 見出しの テーマでも 字に かからない）")
                check(s0 and s0[0]['ovBg'] == 'rgb(6, 4, 18)' and bg2 == 'rgba(0, 0, 0, 0)',
                      f"撮る 間は 重ねの 下を こい 色に（{s0 and s0[0]['ovBg']}：うしろの アプリの 画面が 写らない）→ 後は もとの すき通り（{bg2}）")
                check(s0 and s0[0]['confZ'] == '5' and s0[0]['hbZ'] == '6' and cz == '7',
                      f"撮る 間は 紙吹雪を ボードの うしろへ（紙吹雪 {s0 and s0[0]['confZ']}・ボード {s0 and s0[0]['hbZ']}）→ 後は もとの 前（{cz}）：馬番に 紙吹雪が かからない")
                P = s0[0]['p'] if s0 else {}
                r = P.get('rect') or {}
                print('     shot:', json.dumps(P, ensure_ascii=False)[:260])
                check(names() == ['store', 'shot'] and P.get('text') == '的中！ #テンゲル' and P.get('dry') is False and not pg.evaluate("localStorage.getItem('tengel_store_url')"),
                      f"先に App Store の リンクを 聞く → まだ ない ので 文は「的中！ #テンゲル」だけ（リンク なし・覚えない）{'' if names() == ['store', 'shot'] else names()}")
                check(r and r['x'] == 0 and r['w'] == 390 and 0 <= r['y'] and r['y'] + r['h'] <= 844.5 and r['h'] >= 390 * 1.25 - 0.5, f'撮る ところ：舞台の はば ぜんぶ・たて＝よこ×1.25 以上・画面の 中（{r}）')
                hb = pg.evaluate("() => { const b = document.querySelector('#fxOv .hb').getBoundingClientRect(); return [b.top, b.bottom]; }")
                check(r and r['y'] <= hb[0] + 0.5 and r['y'] + r['h'] >= hb[1] - 0.5, f'撮る ところに ボードが ぜんぶ 入る（ボード {[round(x) for x in hb]}）')
                pg.evaluate("() => { window.__store = { found: true, id: 1234567890, version: '1.0', url: 'https://apps.apple.com/jp/app/tengel/id1234567890?uo=4' }; window.__bridge = []; window.__shots = []; }")
                pg.click('#fxOv .fxshare'); pg.wait_for_timeout(700)
                t2 = (pg.evaluate('window.__shots') or [{}])[0].get('p', {}).get('text', '')
                check(names() == ['store', 'shot'] and t2 == '的中！ #テンゲル\nhttps://apps.apple.com/jp/app/id1234567890'
                      and pg.evaluate("localStorage.getItem('tengel_store_url')") == 'https://apps.apple.com/jp/app/id1234567890',
                      f"App Store に 出たら：もう一度 聞いて 文に リンク（https://apps.apple.com/jp/app/id1234567890・覚える）")
                pg.evaluate('window.__bridge = []'); pg.click('#fxOv .fxshare'); pg.wait_for_timeout(700)
                check(names() == ['shot'], '3回目は 覚えた リンク（Apple に 聞かない）')
                d = pg.evaluate("() => TengelFx.share({ dry: true })")
                check(d.get('ok') is True and d.get('dry') is True and d.get('w') == 1170 and d.get('url') == 'https://apps.apple.com/jp/app/id1234567890' and d.get('text') == '的中！ #テンゲル',
                      f"TengelFx.share({{dry:true}})：アプリの 答え（大きさ・明るさ）を 返す（{ {k: d.get(k) for k in ('ok', 'dry', 'w', 'text')} }）")
                pg.evaluate("() => TengelFx.close()"); pg.wait_for_timeout(200)
                print('■ ハズレ・ためし・控えめ・極ど的中')
                pg.evaluate("(s) => TengelFx.show(s)", MISS); pg.wait_for_timeout(2500)
                check(pg.evaluate("() => (TengelFx.current() || {}).kind") == 'miss' and pg.evaluate("() => !!document.querySelector('#fxOv .close') && !document.querySelector('#fxOv .fxshare')"), 'ハズレの ボードには シェアが ない')
                pg.evaluate("() => TengelFx.close()"); pg.wait_for_timeout(200)
                pg.evaluate("(s) => TengelFx.preview(s, 'hit', {})", SPEC); pg.wait_for_timeout(2500)
                check(pg.evaluate("() => document.getElementById('fxOv').classList.contains('pv') && !document.querySelector('#fxOv .fxshare')"), 'ためしには シェアが ない')
                pg.evaluate("() => TengelFx.close()"); pg.wait_for_timeout(200)
                pg.evaluate("() => TengelFx.set({ effects: false })")
                pg.evaluate("(s) => TengelFx.show(s)", dict(SPEC, force='hit')); okq = wait(pg, WAITC); pg.wait_for_timeout(250)
                gq = pg.evaluate(GEO); qk = pg.evaluate("() => (TengelFx.current() || {}).quiet")
                check(okq and qk is True and gq and gq['vis'] == 'visible', f'的中エフェクト オフ（静かな ボード）でも シェアが 出る（quiet {qk}）')
                pg.evaluate("() => TengelFx.close()"); pg.evaluate("() => TengelFx.set({ effects: true })"); pg.wait_for_timeout(200)
                okd = hit(pg, 'sd'); pg.wait_for_timeout(300)
                gd = pg.evaluate(GEO)
                check(okd and gd and gd['vis'] == 'visible', f'極ど的中の ボードにも シェア（{gd and gd["gap"]}px）')
                pg.evaluate("() => { window.__shots = []; }"); pg.click('#fxOv .fxshare'); pg.wait_for_timeout(800)
                check(len(pg.evaluate('window.__shots')) == 1 and pg.evaluate("() => !document.getElementById('fxOv').classList.contains('fxshot')"), '極ど的中でも 画像の お願い → もとに もどる')
                pg.evaluate("() => TengelFx.close()"); pg.wait_for_timeout(200)
                print('■ 評価の お願い')
                pg.wait_for_timeout(1000)
                check(not [x for x in pg.evaluate('window.__bridge') if x['name'] == 'review'] and (pg.evaluate('TengelFx.review()') or {}).get('hits') == 3,
                      'さっき お願いした ばかりの 間は、的中を 閉じても お願いしない（数だけ 3）')
                pg.evaluate("() => { localStorage.removeItem('tengel_review'); window.__bridge = []; }")
                rv = []
                for i in range(4):
                    hit(pg); pg.wait_for_timeout(150); pg.evaluate("() => TengelFx.close()"); pg.wait_for_timeout(1000)
                    rv.append((names().count('review'), pg.evaluate('TengelFx.review()')))
                print('    ', rv)
                check([x[0] for x in rv] == [0, 0, 1, 1] and rv[2][1].get('hits') == 3 and rv[2][1].get('n') == 1 and rv[3][1].get('hits') == 4,
                      '3回目の 的中の ボードを 閉じた 後に 1回 お願い・4回目は お願いしない（120日 あける）')
                pg.evaluate("(s) => TengelFx.show(s)", MISS); pg.wait_for_timeout(2500); pg.evaluate("() => TengelFx.close()"); pg.wait_for_timeout(300)
                pg.evaluate("(s) => TengelFx.preview(s, 'hit', {})", SPEC); pg.wait_for_timeout(2500); pg.evaluate("() => TengelFx.close()"); pg.wait_for_timeout(300)
                pg.evaluate("(s) => TengelFx.show(s)", dict(SPEC, force='hit')); pg.wait_for_timeout(300); pg.evaluate("() => TengelFx.close()"); pg.wait_for_timeout(300)
                st = pg.evaluate('TengelFx.review()')
                check(st.get('hits') == 4, f"ハズレ・ためし・PUSH の 前に 閉じた ものは 数えない（{st}）")
                pg.evaluate("() => { const s = JSON.parse(localStorage.getItem('tengel_review')); s.at = Date.now() - 121 * 864e5; localStorage.setItem('tengel_review', JSON.stringify(s)); }")
                hit(pg); pg.wait_for_timeout(150); pg.evaluate("() => TengelFx.close()"); pg.wait_for_timeout(1000)
                st2 = pg.evaluate('TengelFx.review()')
                check(names().count('review') == 2 and st2.get('n') == 2, f'前の お願いから 120日 たったら また お願い（{st2}）')
                check(not er, f'エラーなし（{er[:2]}）')
            if 'themes' in PARTS:
                print('■ どの 壁紙でも シェアは 閉じるの 右・舞台の 中')
                pg.evaluate("() => TengelFx.set({ effects: false })")
                ids = [t['id'] for t in pg.evaluate('TengelKisekae.list()')]
                bad, gaps = [], {}
                for tid in ids:
                    pg.evaluate(f"() => TengelKisekae.apply('{tid}')"); pg.wait_for_timeout(150)
                    pg.evaluate("(s) => TengelFx.show(s)", dict(SPEC, force='hit')); wait(pg, WAITC, 6000); pg.wait_for_timeout(150)
                    g = pg.evaluate(GEO); gaps[tid] = g and (g['gap'], g['right'])
                    if not g or not (4 <= g['gap'] <= 16 and abs(g['row']) <= 1 and g['right'] >= 4 and g['vis'] == 'visible'): bad.append((tid, g))
                    pg.evaluate("() => TengelFx.close()"); pg.wait_for_timeout(100)
                pg.evaluate("() => TengelFx.set({ effects: true })")
                print('     ', dict(list(gaps.items())[:8]), '…')
                check(len(ids) >= 30 and not bad, f'壁紙 {len(ids)}こ ぜんぶ（{bad[:3]}）')
                check(not er, f'エラーなし（{er[:2]}）')
            ctx.close(); b.close()
    finally:
        srv.terminate()
        shutil.rmtree(srvd, ignore_errors=True)      # 鍵が 入る ので かならず 消す

print()
print('ぜんぶ OK' if not fails else f'NG {len(fails)}こ', flush=True)
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
