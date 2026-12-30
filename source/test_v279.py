# 第4.279版（2026.12.09-2）の テスト：レア・超レアの 光沢（第4版の 見た目・軽い 作り）・丸い レンズ（ルーペ）を 出さない・サーバーが 決めた 終わりの ミッション達成
#   ①〜④ まさちゃん 2026/12/09 09:46「これでOK ただ、カードのエフェクトが同時に動くけらアプリが重くならないようにしてね！」
#     （09:18〜09:39 の デモ：うすい 虹色の すじ ＋ 同じ タイミングで 光る うすい 虹色の 光沢 ＋ 超レアの ふちの 金の 箔）
#     軽く する 作り：光の 部品は 止まった 絵・動かすのは 位置（transform）と こさ（opacity）だけ（GPU）。カードの 影は 絵に。たくさん 並ぶ 一覧と「視差効果を減らす」は 止める
#     ③：前の 版（4.278：背景の 位置を 動かす）と くらべて、ページの 仕事（スタイルの 計算・時間）が 増えない ことを はかる
#   ⑤ まさちゃん 08:51「あとこのダブルタップしてズームの機能は、もう無くなってるかな？」（お世話チャレンジの 画面で 丸い レンズ）：
#     タップの すぐ 後の 2回目の タッチ だけ ふだんの 動きを 止める（レンズが 出ない）・クリックは 出し直す（すばやい 連打も 入る）・入力欄は そのまま
#   ⑥ サーバーが 決めた 終わり（相手が やめた・切れた・打たない）と 前の 通信対戦の 結果でも「🎯 ミッション達成！」を 出す（第4.278版の テストで 見つけた：コインは 入って いたが 札が なかった）
#   python3 test_v279.py
import json, os, re, shutil, subprocess, sys, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
sys.path.insert(0, os.path.join(W, 'kisekae'))
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c:
        fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
ca = rd(os.path.join('cb', 'cb_app.js'))

print('■ ① カードバトル：光沢の 作り（cb_app.js）')
blk = ca[ca.index('  const shW = '):ca.index('  // 光の 入れ物を 置く・はずす')]
check('const SHI = ' not in ca and 'SH_BASE' not in ca and 'cbshr' not in ca and 'cbshs' not in ca and ':has(> :is(' not in ca,
      '前の 版の 光（:has() で 絵の 上に 背景を 動かす：cbshr・cbshs）は のこって いない')
check("\n${SH_CSS}${SH2_CSS}\n`;\n  let ov = null, built = false" in ca and '    shWatch(ov);      // 第4.279版' in ca and 'new MutationObserver(' in ca and "attributeFilter: ['src']" in ca,
      '光の 入れ物（i.cbsh）は MutationObserver が 自動で 置く・はずす（絵の ファイルの 名前が かわった ときも）')
check("const SH_AT = '.cbc,.cbdis .pl,.cbmod .big,.cbuse .cd:not(.two),.cbflip .in,.pkc .in,.dzt';" in ca and "const SH_STILL = ['.dzt', '.cbdl'];" in ca,
      '置く 所：手札・場・効果の 窓・捨て札（.cbc）・捨て札の 山・大きく 見る・効果の 札・めくる とき・カードパック・デザインカスタム／止める 所：デザインカスタムと 捨て札の 一覧')
check('まさちゃん' not in blk.split('const SH_CSS = ')[1] and '「' not in blk.split('const SH_CSS = ')[1], 'css の 文字の 中に 名前・ことばは 入れない（メモは // の 行 だけ）')
check('#cbOv .cbc>img{filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}' in ca and 'border-radius:6.5% / 4.3%;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}' not in ca
      and '#cbOv .cbdis .pl img{display:block;width:100%;height:100%;border-radius:inherit;filter:drop-shadow(0 2px 3px rgba(0,0,0,.55))}' in ca
      and '#cbOv .cbmod .big>img,#cbOv .cbmod .big.bd{filter:drop-shadow(0 10px 18px rgba(0,0,0,.6))}#cbOv .cbmod .big.bd>img{filter:none}' in ca,
      'カードの 影は 外の 箱 では なく 絵に（光が 動いても 影を 計算し直さない）・プレイボード（はみ出しを 切る 箱）は 今まで どおり 箱に')

print('■ ② カードバトル（App Store版を localhost で アプリ版として 開く）')
from playwright.sync_api import sync_playwright
import cb_art, cb_sfx
from toys_for_test import open_toys
SRV = os.path.join(W, 'srv_v279'); PORT = 8913; APP = f'http://localhost:{PORT}/APP/'
SHOT = os.environ.get('SHOTS')
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL,
               env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); h = rd(pth)
open(pth, 'w', encoding='utf8').write(h.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
CBA = os.path.join(W, 'ios', 'cb_assets'); CBF = cb_art.files() + cb_sfx.files()
ART = all(os.path.isfile(os.path.join(CBA, f)) for f in CBF)
if ART:
    for f in CBF: shutil.copy(os.path.join(CBA, f), os.path.join(SRV, 'APP', f))
else:
    print('※ カードバトルの 絵（ios/cb_assets）が ない：絵の 名前と 光の 入れ物だけ 見る（画面は 動く）')
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE_CB = re.search(r'\nFAKE = """(.*?)"""', rd('test_cb.py'), re.S).group(1)
# 手札の カード → [絵, 光の 入れ物の class, すじの 動き, 光沢の 動き, ふちの 動き, 入れ物の 前の 要素, pointer-events]
HANDSH = """() => [...document.querySelectorAll('#cbOv .cbhand .cbc')].map(c => { const s = c.querySelector(':scope > .cbsh'), b = s && s.querySelector('b');
  const cs = (e, p) => e ? getComputedStyle(e, p) : null;
  return [c.dataset.ck, c.querySelector('img').getAttribute('src'), s ? s.className : '', s ? cs(s, '::before').animationName : '', s ? cs(s, '::after').animationName : '', b ? cs(b, '::before').animationName : '',
    s ? s.previousElementSibling.tagName : '', s ? cs(s).pointerEvents : '']; })"""
KEYS = """() => { const out = {}; for (const sh of document.styleSheets) { let rs; try { rs = sh.cssRules; } catch (e) { continue; }
  for (const r of rs) if (r.type === CSSRule.KEYFRAMES_RULE && /^cbsh/.test(r.name)) { const ps = new Set(); for (const k of r.cssRules) for (let i = 0; i < k.style.length; i++) ps.add(k.style[i]); out[r.name] = [...ps].sort(); } }
  return out; }"""
OLD = """#cbOv .cbhand .cbc[data-ck]:not([data-ck="7"])::before{content:"";position:absolute;inset:0;border-radius:6.5% / 4.3%;pointer-events:none;background-repeat:no-repeat;opacity:.9;background-image:linear-gradient(112deg,rgba(255,255,255,0) 42%,rgba(255,255,255,.4) 48%,rgba(255,255,255,.78) 50%,rgba(210,236,255,.42) 52%,rgba(255,255,255,0) 58%),linear-gradient(160deg,rgba(255,255,255,.24) 0%,rgba(255,255,255,.06) 24%,rgba(255,255,255,0) 40%);background-size:340% 100%,100% 100%;background-position:100% 0,0 0;animation:oldsh 4.2s linear infinite}
#cbOv .cbhand .cbc{filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}
@keyframes oldsh{0%{background-position:100% 0,0 0}28%{background-position:0% 0,0 0}100%{background-position:0% 0,0 0}}"""      # 第4.278版の 光（くらべる ため だけ）


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): break
        try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
        except Exception: pass
        pg.wait_for_timeout(150)


def open_cb(pg):
    open_toys(pg, ('cb',)); pg.locator('#cbFab .fabi').click()
    pg.wait_for_function("() => !!window.CBApp && !!document.querySelector('#cbOv.on')", timeout=30000)


try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE_CB); pg = ctx.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); open_cb(pg)
        pg.evaluate("() => { CBApp._t.speed(0.03); CBApp._guard = 0; CBApp._limit = 0; const T = CBApp._t; T.state.backs = ['sky']; T.state.back = 'sky'; T.state.faces = ['ka', 'kr', 'ksr', 'msr', '1sr', '5r']; T.state.face = { k: 'kr', m: 'msr', '1': '1sr', '5': '5r' }; T.save();"
                    " CBApp._think = () => 1e9; CBApp._opt = { hands: [['k', 'm', '1', '5', '7'], ['2', '3', '4', '6', '6']], turns: 3, full: true }; CBApp._t.menu(); }")
        pg.locator('#cbOv .cbmenu [data-cb=cpu]').click()
        pg.wait_for_function("() => CBApp._t.idle && CBApp._t.screen === 'game'", timeout=30000); pg.wait_for_timeout(400)
        hs = {x[0]: x[1:] for x in pg.evaluate(HANDSH)}
        print('    ', hs)
        check(hs.get('k') == ['cb_fc_kr_s.webp', 'cbsh s-r', 'cbshb-r', 'cbshp-r', '', 'IMG', 'none'] and hs.get('5') == ['cb_fc_5r_s.webp', 'cbsh s-r', 'cbshb-r', 'cbshp-r', '', 'IMG', 'none']
              and hs.get('m') == ['cb_fc_msr_s.webp', 'cbsh s-sr', 'cbshb-sr', 'cbshp-sr', 'cbshg', 'IMG', 'none'] and hs.get('1') == ['cb_fc_1sr_s.webp', 'cbsh s-sr', 'cbshb-sr', 'cbshp-sr', 'cbshg', 'IMG', 'none']
              and hs.get('7', [0, ''])[1] == '',
              '手札：レア（神様馬・5）＝虹の すじ（cbshb-r）＋ 光沢（cbshp-r）・超レア（幻の馬・1）＝すじ ＋ 光沢 ＋ ふちの 金（cbshg）・ノーマル（7）は なし・入れ物は 絵の すぐ 後・タップは 下へ とおす')
        ks = pg.evaluate(KEYS)
        check({'cbshb-r', 'cbshb-sr', 'cbshg', 'cbshp-r', 'cbshp-sr'} <= set(ks) and all(re.fullmatch(r'cbsh(b-(r|sr|se0|use[01]|xus[012]|god0)|p-(r|sr|se|use|xus|god)|g)', k) for k in ks) and all(set(v) <= {'transform', 'opacity'} for v in ks.values()),      # 第4.280版：五宝の覚醒の レア度の 光も
              f'光の 動きは 位置（transform）と こさ（opacity）だけ（GPU が 動かす：カードの 描き直しは しない）（{ks}）')
        tm = pg.evaluate("""() => { const a = document.getAnimations().filter(x => /^cbsh/.test(x.animationName)); const by = n => a.filter(x => x.animationName === n).map(x => x.effect.getTiming().duration);
          const c = document.querySelector('#cbOv .cbhand .cbc[data-ck="m"]'), s = c.querySelector('.cbsh');
          return { r: by('cbshb-r').concat(by('cbshp-r')), sr: by('cbshb-sr').concat(by('cbshp-sr')), g: by('cbshg'),
            hit: document.elementFromPoint(c.getBoundingClientRect().left + 8, c.getBoundingClientRect().top + 40) === c,
            f: [getComputedStyle(c).filter, getComputedStyle(c.querySelector('img')).filter.indexOf('drop-shadow') >= 0], clip: [getComputedStyle(s).overflow, getComputedStyle(s).borderRadius] }; }""")
        check(set(tm['r']) == {4600} and len(tm['r']) == 4 and set(tm['sr']) == {4200} and len(tm['sr']) == 4 and tm['g'] == [3360, 3360],
              f'くり返し：レア 4.6秒・超レア 4.2秒（すじと 光沢は 同じ 時計）・ふちの 金は 3.36秒（デモと 同じ）（{tm["r"][:2]}・{tm["sr"][:2]}・{tm["g"]}）')
        check(tm['hit'] and tm['f'] == ['none', True] and tm['clip'][0] == 'hidden', f'カードを さわると カードの ボタン（光では ない）・影は 絵に（箱は filter なし）・光は カードの わくで 切る（{tm}）')
        if SHOT: pg.locator('#cbOv .cbhand').screenshot(path=os.path.join(SHOT, 'v279_hand.png'))

        print('■ ③ 重さ：手札の 4まいが 光る 画面で ページの 仕事を はかる（新しい 光・光 なし・前の 版の 光）')
        cdp = ctx.new_cdp_session(pg); cdp.send('Performance.enable')
        met = lambda: {m['name']: m['value'] for m in cdp.send('Performance.getMetrics')['metrics']}

        def measure(sec=4.7):
            pg.wait_for_timeout(400); m0 = met(); pg.wait_for_timeout(int(sec * 1000)); m1 = met()
            return {'style': int(m1['RecalcStyleCount'] - m0['RecalcStyleCount']), 'layout': int(m1['LayoutCount'] - m0['LayoutCount']), 'task': round(m1['TaskDuration'] - m0['TaskDuration'], 3)}
        A = measure()
        pg.evaluate("() => { const s = document.createElement('style'); s.id = 'v279off'; s.textContent = '#cbOv .cbsh{display:none}'; document.head.appendChild(s); }")
        B = measure()
        pg.evaluate("css => { const s = document.createElement('style'); s.id = 'v279old'; s.textContent = css; document.head.appendChild(s); }", OLD)
        C = measure()
        pg.evaluate("() => { document.getElementById('v279off').remove(); document.getElementById('v279old').remove(); }")
        print(f'     新しい 光 {A}／光 なし {B}／前の 版の 光 {C}')
        check(C['style'] - B['style'] >= 100 and A['style'] - B['style'] <= max(30, (C['style'] - B['style']) * 0.2) and A['task'] - B['task'] <= max(0.08, (C['task'] - B['task']) * 0.35),
              f'新しい 光は ページの 仕事が ほとんど 増えない（4.7秒で スタイルの 計算 +{A["style"] - B["style"]}回・{round((A["task"] - B["task"]) * 1000)}ms）'
              f'／前の 版の 光は +{C["style"] - B["style"]}回・{round((C["task"] - B["task"]) * 1000)}ms')

        print('■ ② の つづき：大きく 見る・視差効果を減らす・一覧・めくる とき・パック・絵の 入れかえ')
        pg.locator('#cbOv .cbhand .cbc[data-ck="m"]').click(); pg.wait_for_timeout(400)
        bg = pg.evaluate("() => { const b = document.querySelector('#cbOv .cbmod .big'); if (!b) return null; const s = b.querySelector(':scope > .cbsh'); return [b.querySelector('img').getAttribute('src'), s ? s.className : '', s ? getComputedStyle(s, '::before').animationName : '', getComputedStyle(b).position, getComputedStyle(b).filter, getComputedStyle(b.querySelector('img')).filter.indexOf('drop-shadow') >= 0]; }")
        check(bg == ['cb_fc_msr_c.webp', 'cbsh s-sr', 'cbshb-sr', 'relative', 'none', True], f'カードを 大きく 見る 窓でも 光（影は 絵に）（{bg}）')
        if SHOT: pg.locator('#cbOv .cbmod .big').screenshot(path=os.path.join(SHOT, 'v279_big.png'))
        pg.evaluate("() => { document.querySelectorAll('#cbOv .cbmod [data-cb=modx]').forEach(x => x.click()); }"); pg.wait_for_timeout(200)
        pg.emulate_media(reduced_motion='reduce'); pg.wait_for_timeout(200)
        RM = """() => { const s = document.querySelector('#cbOv .cbhand .cbc[data-ck="m"] .cbsh'), b = s.querySelector('b'); const a = getComputedStyle(s, '::after');
          return [getComputedStyle(s, '::before').display, a.animationName, a.opacity, getComputedStyle(b, '::before').animationName, document.getAnimations().filter(x => /^cbsh/.test(x.animationName)).length]; }"""
        rm = pg.evaluate(RM)
        pg.emulate_media(reduced_motion='no-preference'); pg.wait_for_timeout(200)
        check(rm == ['none', 'none', '0.28', 'none', 0], f'「視差効果を減らす」の ときは 光を 止める（すじ なし・光沢と ふちは うすく のこる・動きは 0）（{rm}）')
        # デザインカスタムの 一覧：持って いる レア・超レアは 止まった 光・持って いない（🔒）は なし・ノーマルは なし
        pg.evaluate("() => CBApp._t.menu()"); pg.wait_for_timeout(200); pg.evaluate("() => CBApp._t.dz('f')"); pg.wait_for_timeout(500)
        dz = pg.evaluate("""() => Object.fromEntries([...document.querySelectorAll('#cbOv .dzt[data-id]')].filter(t => ['kr', 'ksr', 'ka', 'msr', '1r'].includes(t.dataset.id)).map(t => { const s = t.querySelector(':scope > .cbsh');
          return [t.dataset.id, [t.classList.contains('lk'), s ? getComputedStyle(s).display : '', s ? getComputedStyle(s, '::after').animationName : '', s ? getComputedStyle(s, '::before').display : '']]; }))""")
        nmv = pg.evaluate("() => document.getAnimations().filter(x => /^cbsh/.test(x.animationName) && x.effect.target && x.effect.target.closest && x.effect.target.closest('.dzt')).length")
        check(dz == {'ka': [False, '', '', ''], 'kr': [False, 'block', 'none', 'none'], 'ksr': [False, 'block', 'none', 'none'], 'msr': [False, 'block', 'none', 'none'], '1r': [True, 'none', 'none', 'none']} and nmv == 0,
              f'デザインカスタムの 一覧（たくさん 並ぶ）：持って いる レア・超レアは 止まった 光沢・持って いない（🔒）と ノーマルは なし・動く 光は 0（{dz}）')
        if SHOT: pg.locator('#cbOv .cbdz').screenshot(path=os.path.join(SHOT, 'v279_dz.png'))
        # いろいろな 所（作った 箱で：捨て札の 一覧・めくる とき・パック・効果の 札（2まい））と 絵の 入れかえ・絵を 消す
        fk = pg.evaluate("""async () => { const ov = document.getElementById('cbOv'), box = document.createElement('div'); box.id = 'v279box'; box.style.cssText = 'position:fixed;left:0;top:0;width:200px'; ov.appendChild(box);
          box.innerHTML = '<div class="cbdl"><button type="button" class="cbc" style="width:60px"><img src="cb_fc_kr_s.webp" alt=""></button></div>'
            + '<div class="cbflip" style="width:60px"><div class="in"><img src="cb_bk_sky_c.webp" alt=""><img class="fc" src="cb_fc_1sr_c.webp" alt=""></div></div>'
            + '<div class="pkc r-sr" style="--cw:60px;--k:1"><span class="in"><img class="bk" src="cb_bk_sky_s.webp" alt=""><img class="fr" src="cb_fc_ksr_s.webp" alt=""><span class="sh"></span></span></div>'
            + '<div class="cbuse"><div class="in"><span class="cd two"><img src="cb_fc_kr_s.webp" alt=""><img src="cb_fc_msr_s.webp" alt=""></span></div></div>'
            + '<div class="cbdis"><div class="pl"><img src="cb_fc_5r_s.webp" alt=""></div></div>';
          await new Promise(ok => setTimeout(ok, 60));
          const sh = sel => { const e = box.querySelector(sel); return e ? [e.className, e.previousElementSibling ? (e.previousElementSibling.className || e.previousElementSibling.tagName) : ''] : null; };
          const dl = box.querySelector('.cbdl .cbsh'), fl = box.querySelector('.cbflip .cbsh'), pk = box.querySelector('.pkc .cbsh');
          const r = { dl: sh('.cbdl .cbsh'), dlMove: dl ? [getComputedStyle(dl, '::before').display, getComputedStyle(dl, '::after').animationName] : null,
            flip: sh('.cbflip .cbsh'), flipN: box.querySelectorAll('.cbflip .cbsh').length, flipT: fl ? [getComputedStyle(fl).transform !== 'none', getComputedStyle(fl).backfaceVisibility] : null,
            pk: sh('.pkc .cbsh'), pkN: box.querySelectorAll('.pkc .cbsh').length, pkNext: pk && pk.nextElementSibling ? pk.nextElementSibling.className : '', pkT: pk ? getComputedStyle(pk).backfaceVisibility : '',
            two: box.querySelectorAll('.cbuse .cbsh').length, pl: sh('.cbdis .pl .cbsh') };
          const im = box.querySelector('.cbdis .pl img');
          im.setAttribute('src', 'cb_s5.webp'); await new Promise(ok => setTimeout(ok, 30)); r.toN = box.querySelectorAll('.cbdis .cbsh').length;
          im.setAttribute('src', 'cb_fc_msr_s.webp'); await new Promise(ok => setTimeout(ok, 30)); r.toSR = sh('.cbdis .pl .cbsh');
          im.remove(); await new Promise(ok => setTimeout(ok, 30)); r.gone = box.querySelectorAll('.cbdis .cbsh').length;
          box.remove(); return r; }""")
        print('    ', fk)
        check(fk['dl'] == ['cbsh s-r', 'IMG'] and fk['dlMove'] == ['none', 'none'], f'捨て札の 一覧（たくさん 並ぶ）：光は 止まる（光沢だけ）（{fk["dl"]}・{fk["dlMove"]}）')
        check(fk['flip'] == ['cbsh s-sr', 'fc'] and fk['flipN'] == 1 and fk['flipT'] == [True, 'hidden'], f'めくる とき：おもての 絵（.fc）の 後に 1つ・うらがえして かくす（{fk["flip"]}・{fk["flipT"]}）')
        check(fk['pk'] == ['cbsh s-sr', 'fr'] and fk['pkN'] == 1 and fk['pkNext'] == 'sh' and fk['pkT'] == 'hidden', f'カードパック：おもての 絵（.fr）の 後・パックの 光（.sh）の 前（{fk["pk"]}・{fk["pkNext"]}）')
        check(fk['two'] == 0 and fk['pl'] == ['cbsh s-r', 'IMG'], f'効果の 札の 2まい（.two）は なし・捨て札の 山は あり（{fk["two"]}・{fk["pl"]}）')
        check(fk['toN'] == 0 and fk['toSR'] == ['cbsh s-sr', 'IMG'] and fk['gone'] == 0, f'絵が ノーマルに かわる → 光を はずす・超レアに かわる → 超レアの 光・絵を 消す → 光も 消える（{fk["toN"]}・{fk["toSR"]}・{fk["gone"]}）')
        check(not er, f'ページの エラー なし（{er[:2]}）')
        b.close()

        print('■ ⑤ 丸い レンズ（ルーペ）を 出さない：タップの すぐ 後の 2回目の タッチ（App Store版）')
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True, is_mobile=True)
        ctx.add_init_script(FAKE_CB); pg = ctx.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1500)
        gd = pg.evaluate("() => ({ on: window.__loupeGuard === true, n: [...document.scripts].filter(s => s.textContent.indexOf('window.__loupeGuard = true') >= 0).length })")
        check(gd == {'on': True, 'n': 1}, f'アプリの 画面に 1つ 入って いる（{gd}）')
        pg.evaluate("""() => { document.body.insertAdjacentHTML('beforeend', '<div id="lgw" style="position:fixed;inset:0;z-index:2147483647;background:#fff"><button id="lgb" type="button" style="position:absolute;left:100px;top:200px;width:160px;height:80px">ボタン</button>'
            + '<input id="lgi" style="position:absolute;left:100px;top:400px;width:160px;height:40px"><pre id="lgp" style="position:absolute;left:100px;top:500px;margin:0">ぜんぶの 字</pre></div>');
          window.__lg = { click: 0, pd: 0, ts: [] }; const bt = document.getElementById('lgb');
          bt.addEventListener('click', () => { window.__lg.click += 1; }); bt.addEventListener('pointerdown', () => { window.__lg.pd += 1; });
          window.addEventListener('touchstart', e => { window.__lg.ts.push(e.defaultPrevented); }); }""")
        cdp = ctx.new_cdp_session(pg)

        def touch(kind, x=0, y=0):
            cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [] if kind == 'touchEnd' else [{'x': x, 'y': y}]})

        def tap(x, y, hold=0.03):
            touch('touchStart', x, y); time.sleep(hold); touch('touchEnd')
        st = lambda: pg.evaluate("() => { const r = Object.assign({}, window.__lg); r.ts = window.__lg.ts.slice(); window.__lg.ts.length = 0; return r; }")
        tap(180, 240); pg.wait_for_timeout(700); s1 = st()
        check(s1['click'] == 1 and s1['ts'] == [False], f'1回の タップ：ふつうに クリック（止めない）（{s1}）')
        tap(180, 240); time.sleep(0.08); tap(182, 238); time.sleep(0.08); tap(181, 241); pg.wait_for_timeout(300); s2 = st()
        check(s2['click'] == 4 and s2['ts'] == [False, True, True] and s2['pd'] >= 4, f'すばやい 3回の タップ：2回目・3回目の さわり はじめを 止める（レンズが 出ない）→ クリックは 3回 とも 入る（{s2}）')
        pg.wait_for_timeout(700); tap(180, 240); pg.wait_for_timeout(300); s3 = st()
        check(s3['click'] == 5 and s3['ts'] == [False], f'0.4秒 より あとの タップは 止めない（{s3}）')
        pg.wait_for_timeout(700); tap(180, 240); time.sleep(0.08); tap(180, 330); pg.wait_for_timeout(300); s4 = st()
        check(s4['ts'] == [False, False], f'はなれた 所（90px）の タップは 止めない（{s4["ts"]}）')
        pg.wait_for_timeout(700); tap(180, 240); time.sleep(0.08)
        touch('touchStart', 180, 240); time.sleep(0.05); touch('touchMove', 180, 270); time.sleep(0.05); touch('touchMove', 180, 300); touch('touchEnd'); pg.wait_for_timeout(300); s5 = st()
        check(s5['ts'] == [False, True] and s5['click'] == s4['click'] + 1, f'タップの すぐ 後に 指を 動かした（レンズの 動き）：止めて クリックも 出さない（{s5}）')
        pg.wait_for_timeout(700); touch('touchStart', 180, 240); time.sleep(0.03); touch('touchMove', 180, 280); touch('touchEnd'); time.sleep(0.08); tap(180, 280); pg.wait_for_timeout(300); s6 = st()
        check(s6['ts'] == [False, False], f'指を 動かした（スクロール）すぐ 後の タッチは 止めない（{s6["ts"]}）')
        pg.wait_for_timeout(700); tap(180, 420); time.sleep(0.08); tap(181, 421); pg.wait_for_timeout(300); s7 = st()
        pg.wait_for_timeout(700); tap(150, 510); time.sleep(0.08); tap(151, 511); pg.wait_for_timeout(300); s8 = st()
        check(s7['ts'] == [False, False] and s8['ts'] == [False, False], f'入力欄・字を 選べる 所（pre）は 止めない（字を 選ぶ レンズは 使える）（{s7["ts"]}・{s8["ts"]}）')
        check(not er, f'ページの エラー なし（{er[:2]}）')
        b.close()

        print('■ ⑥ サーバーが 決めた 終わり・前の 通信対戦の 結果でも「🎯 ミッション達成！」')
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
        ctx.add_init_script(FAKE_CB); pg = ctx.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); open_cb(pg)
        FAKEM = """(kind) => { const m = { kind, me: 0, stake: null, gm: null, opDz: null, onUpdate: null, onState: null, onFin: null,
          start() { }, act() { return Promise.resolve({ ok: false, why: 'test' }); }, idle() { }, leave() { }, again() { }, join() { } };
          const T = CBApp._t; T.speed(0.03); T.start(m); return T.match === m; }"""
        pg.evaluate("() => { const T = CBApp._t; T.state.ms.m = '9999-12'; T.state.ms.fr = 2; T.state.ms.got.fr = []; T.save(); }")      # 月が かわって 数え直さない ように
        ok = pg.evaluate(FAKEM, 'net'); c0 = pg.evaluate("() => CBApp._t.state.coin")
        NETP = "g => { const T = CBApp._t; T.state.netp = { mid: 'v279A1b2C3d4E5', q: 1, g: g, paid: 1, at: 1 }; T.save(); }"      # 第4.327版：すぐ対戦の とちゅうの しるし（勝つと 増幅チケット・参加コインは なくした）
        pg.evaluate("() => { CBApp._randInt = () => 197; }"); pg.evaluate(NETP, 1); x0 = pg.evaluate("() => TengelCTix.all()")
        pg.evaluate("() => { CBApp._t.netFin({ res: 'win', why: 'bye' }); }")
        pg.wait_for_function("() => /あなたの勝ち/.test(document.querySelector('#cbOv .cbmod').innerText)", timeout=15000); pg.wait_for_timeout(200)
        ft = pg.evaluate("() => document.querySelector('#cbOv .cbmod').innerText"); c1 = pg.evaluate("() => CBApp._t.state.coin")
        ms1 = pg.evaluate("() => { const e = document.querySelector('#cbOv .cbmod .gift .cbmsn'); return e ? [e.getAttribute('aria-label'), getComputedStyle(e).display, getComputedStyle(e).borderTopColor] : null; }")
        print('    ', ft.replace('\n', '／'))
        x1 = pg.evaluate("() => TengelCTix.all()")
        check(ok and c1 == c0 + 20 and x1 == {'x5': x0['x5'], 'x2': x0['x2'] + 1} and '×2 を 1枚 GET！' in ft and 'ミッション達成！' in ft and '3連勝' in ft and '＋20枚' in ft and f'バトルコイン（今 {c1}枚）' in ft
              and ms1 == ['ミッション達成：3連勝・バトルコイン 20枚', 'flex', 'rgb(255, 215, 106)'],      # 札の 箱（flex）の 中なので inline-flex → flex
              f'相手が 途中で やめた（サーバーが 決めた 勝ち）→「🎯 ミッション達成！ 3連勝 ＋20枚」の 札（いつもの 終わりと 同じ 形）・増幅チケット ×2 を 1枚・コインは ミッションの ＋20 だけ（{c0} → {c1}・{ok}・{ms1}）')
        if SHOT: pg.locator('#cbOv .cbmod').screenshot(path=os.path.join(SHOT, 'v279_netfin_ms.png'))
        pg.evaluate("() => CBApp._t.menu()"); pg.wait_for_timeout(200)
        ok2 = pg.evaluate(FAKEM, 'net'); pg.evaluate(NETP, 2); pg.evaluate("() => { CBApp._t.netFin({ res: 'lose', why: 'gone' }); }")
        pg.wait_for_function("() => /あなたの負け/.test(document.querySelector('#cbOv .cbmod').innerText)", timeout=15000)
        ft2 = pg.evaluate("() => document.querySelector('#cbOv .cbmod').innerText")
        check(ok2 and 'ミッション達成' not in ft2 and not pg.evaluate("() => !!document.querySelector('#cbOv .cbmod .gift')"), f'負けた ときは 札なし（{ft2[:30]}…）')
        pg.evaluate("() => CBApp._t.menu()"); pg.wait_for_timeout(200)
        ap = pg.evaluate("""async () => { const T = CBApp._t; T.state.ms.fr = 4; T.state.ms.got.fr = [3]; const p = { mid: 'v279B1b2C3d4E5', q: 1, g: 1, paid: 1, at: Date.now() }; T.state.netp = p; T.save();
          const c0 = T.state.coin, a = await T.netApply(p, 'win'); T.netTold('win', a); await new Promise(ok => setTimeout(ok, 200));
          return { a: a, d: T.state.coin - c0, netp: T.state.netp, toast: document.querySelector('#cbOv .cbtoast').innerText }; }""")
        print('    ', ap)
        check(ap['a'] == {'nt': {'x': 2, 'n': 1, 'd': 0}, 'ms': [{'k': 'fr', 'n': 5, 'c': 40}]} and ap['d'] == 40 and ap['netp'] is None and 'あなたの勝ち！' in ap['toast'] and '×2を1枚もらったよ！' in ap['toast'] and '🎯 ミッション達成！ 5連勝 ＋40枚' in ap['toast'],
              f'前の 通信対戦の 結果（アプリを 開き直した とき）：ふきだしにも「🎯 ミッション達成！ 5連勝 ＋40枚」・増幅チケットも・コインは ミッションの ＋40 だけ（{ap["d"]}）')
        av = pg.evaluate("""async () => { const T = CBApp._t, p = { mid: 'v279C1b2C3d4E5', q: 1, g: 1, paid: 1, at: Date.now() }; T.state.netp = p; const c0 = T.state.coin; const a = await T.netApply(p, 'void'); T.netTold('void', a);
          await new Promise(ok => setTimeout(ok, 200)); return { a: a, d: T.state.coin - c0, toast: document.querySelector('#cbOv .cbtoast').innerText }; }""")
        check(av['a'] == {'nt': None, 'ms': []} and av['d'] == 0 and 'ミッション' not in av['toast'] and 'コイン' not in av['toast'] and 'なしになったよ' in av['toast'] and pg.evaluate("() => TengelCTix.all()") == {'x5': x0['x5'], 'x2': x0['x2'] + 2}, f'なしに なった ときは 何も かわらない（{av["toast"][:40]}）')
        check(not er, f'ページの エラー なし（{er[:2]}）')
        b.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)

print('■ ⑦ ビルド：ルーペの 守りは App Store版 だけ')
bp = rd('build_pwa.py')
check("open('loupe_guard.js', encoding='utf8').read()" in bp and bp.count('loupe_guard.js') == 2 and ") if TARGET == 'app' else ''" in bp.split("APP_LIBS = (")[1].split('\n')[0],
      'App Store版の 画面（index.html）だけ（Web版には 入れない）')
lg = rd('loupe_guard.js')
check('(?<' not in lg and '=>' not in lg and 'passive: false' in lg and "'input,textarea,select,video,audio,pre,pre *,[contenteditable],[contenteditable] *'" in lg,
      '古い iPhone でも 動く 書き方（矢印の 関数・後読み なし）・止めない 所（入力欄・pre・編集できる 所・動画）')
print('FAILS', len(fails), fails)
sys.exit(1 if fails else 0)
