# 第4.325版（2026.12.30-2）の テスト
#   python3 test_v325.py        （SHOTS=フォルダ で 画面を 写す・ONLY=leak,fz,fit,mem,share,bang,fine で えらんで 回す・ios/ultra_assets などが ある とき だけ 画面の テスト）
#   まさちゃん 2026/12/30 11:54「ここの壁紙は、ボードを持つ馬はつけられないようにして！ 壁紙と結果ボードカスタムの組み合わせがバグが起きているところを見つけて改善して！」（着せ替えの ウルトラパックの 写真）
#   （①「ボードを持つ馬」は ウルトラパックの 壁紙では 付けられない・③ 絵の ボードの 見た目と 行：第4.329版で 結果ボードを 35枚に 入れかえた ので なくした。新しい ボードは test_v329.py）
#   ② 上の 帯の もよう（header.top::after）が「3連単」の 行（li.top）に 出ない（24この 壁紙・デカ的中〜・絵の ボードでも）
#   ④ ウルトラの ボード：ど的中〜でも 板が すけない・帯が 見出しや 行に 重ならない・券種が 多くても 飾りと 馬の 足が「閉じる」「シェア」に かからない
#   ⑤ 思い出のレース：下の 飾りが 記録の 字に 重ならない・記録の カードの 字が 読める
#   ⑥「シェア」の 画像：ボードを持つ馬の 頭と 足・牧場の 馬の 耳・歯車時計の 屋根も 入る（前は 頭が 33〜121px 切れて いた）
#   ⑧ 日蝕の王座と カードバトルの 板に 継ぎ目が ない・日蝕の王座と パドックの PUSH の かけらに 四角い わくが 付かない・見出しの「極」も 見出しの 書体（前は 1字だけ 端末の 字）・
#      単勝5連勝の 1行目の 字に 右上の 飾りが 重ならない（前は 14この 壁紙）・馬番の ピンクの 輪が「的中」の 札に かからない
#   ⑦ 全角の「！」が まっすぐ（Shippori Mincho は ななめで「的中／」に 見えた）・設定の「NEW」が 番号に くっつかない
import io, json, os, re, shutil, subprocess, sys, time
from PIL import Image
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, W); sys.path.insert(0, os.path.join(W, 'kisekae'))
SRV = os.path.join(W, 'srv_v325'); PORT = 8925; APP = f'http://localhost:{PORT}/APP/'
SHOTS = os.environ.get('SHOTS'); fails = []; ONLY = os.environ.get('ONLY', '')
on = lambda k: not ONLY or k in ONLY.split(',')
rd = lambda p: open(p, encoding='utf8').read()
UL = ['gear', 'farm', 'eclipse', 'tcb', 'moon', 'dawn']


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


print('■ コード')
fx, ks = rd('fx.js'), rd('kisekae.js')
import build_kisekae as BK
css = BK.COMMON_CSS + ''.join(BK.theme_css(t) for t in BK.THEMES) if hasattr(BK, 'THEMES') else BK.COMMON_CSS
check(not re.search(r'html\[data-ks[^\]]*\] \.top(?=[{:,])', css) and 'html[data-ks] header.top{' in css and BK.SEL_MAP['.hd'] == 'header.top', '② 壁紙の 上の 帯の 決まりは header.top だけに（結果ボードの 行 li.top に あたらない）')

import boards as BD, build_fonts as BF
disp, FJ = rd('ios/fonts/ks/chars_disp.txt'), json.load(open('ios/fonts/ks/fonts.json', encoding='utf8'))
lack = ''.join(sorted({c for v in list(BD.TITLES.values()) + ['極ど的中！！！', 'テンゲルデータの実測', '自'] for c in v if c not in disp}))
check(not lack and disp == BF.disp_chars() and FJ['chars']['disp'] == len(disp) and FJ['total'] == sum(r['bytes'] for r in FJ['fonts']) and all(os.path.getsize('ios/fonts/ks/' + r['file']) == r['bytes'] for r in FJ['fonts']), f'⑧ 結果ボードの 見出しの 字は ぜんぶ 見出しの 書体に ある（ない 字：{lack or "なし"}）')

from assets_dir import adir, NAMES
DIRS = [adir(n) if n in NAMES else os.path.join('ios', n) for n in sorted(os.listdir('ios')) if n.endswith('_assets')]
HAVE = all(any(os.path.basename(d.rstrip('/')).startswith(n) or n in d for d in DIRS if os.path.isdir(d) and len(os.listdir(d)) > 5) for n in ('ultra_assets', 'fx_assets'))
if not HAVE:
    print('※ 壁紙と 結果ボードの 絵が ないので、きまりの 見くらべ だけ')
    print('結果：', 'OK' if not fails else f'NG {len(fails)}'); sys.exit(1 if fails else 0)

import rb_art as RB      # 第4.329版：結果ボードの 素材（⑥シェアで 1枚 使う）
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, TARGET='app', TENGEL_DATA_KEY='0' * 32, RB_ART='1' if RB.files() else '0'))
p = os.path.join(SRV, 'APP', 'index.html'); h = rd(p); open(p, 'w', encoding='utf8').write(h.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
for d in DIRS:
    for f in (os.listdir(d) if os.path.isdir(d) else ()):
        q = os.path.join(SRV, 'APP', f)
        if os.path.isfile(os.path.join(d, f)) and not os.path.lexists(q): os.symlink(os.path.abspath(os.path.join(d, f)), q)
for f in os.listdir('ios/fonts/ks'):
    q = os.path.join(SRV, 'APP', 'fonts', f)
    if f.endswith('.woff2') and not os.path.lexists(q): os.makedirs(os.path.dirname(q), exist_ok=True); os.symlink(os.path.join(W, 'ios/fonts/ks', f), q)
srv = subprocess.Popen([sys.executable, os.path.join(W, 'range_http.py'), str(PORT), SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
FAKE = re.search(r'\nFAKE = """(.*?)"""', rd('test_native.py'), re.S).group(1)
SPEC = """(k, n) => {
  const tri = { t: '3連単', state: '的中', hits: [[11, 8, 2]], n: 18 }, um = { t: '馬単', state: '的中', hits: [[11, 8]], n: 9 }, wd = { t: 'ワイド', state: '不的中', hits: [], n: 6 }, x = k === 'miss';
  let rows = x ? [{ ...tri, state: '不的中', hits: [] }, { ...um, state: '不的中', hits: [] }, wd] : k === 'hit' ? [{ ...tri, state: '不的中', hits: [] }, um, wd] : [tri, um, wd];
  if (n > 3) rows = rows.concat([{ t: '馬連', state: x ? '不的中' : '的中', hits: x ? [] : [[8, 11]], n: 3 }, { t: '3連複', state: '不的中', hits: [], n: 4 }, { t: '単勝', state: '不的中', hits: [], n: 1 }, { t: '複勝', state: x ? '不的中' : '的中', hits: x ? [] : [[8]], n: 1 }, { t: '枠複', state: '不的中', hits: [], n: 2 }, { t: '枠単', state: '不的中', hits: [], n: 2 }].slice(0, n - 3));
  if (n === 'w5') { const Z = ['人気', '中穴', '大穴', '超大穴', '超超大穴'], R = [1, 5, 8, 11, 14]; return { n: 16, w5: [0, 1, 2, 3, 4].map(i => ({ mk: '①②③④⑤'[i], label: (7 + i) + 'R', no: [3, 7, 9, 12, 16][i], n: 16, hit: !(x && i === 3), zone: Z[i], rank: R[i] })) }; }
  return { r: 9, n: 14, rows, ranks: { 11: 11, 8: 8, 2: 2, 6: 1, 10: 3 } };
}"""
# 出おわる まで（終わりの ある 動きは すぐ おわりに する）
SETTLE = """()=>{ const o=document.querySelector('#fxOv'); if(!o) return 'none'; o.getAnimations({subtree:true}).forEach(a=>{ try{ if(isFinite(a.effect.getComputedTiming().endTime)&&a.playState!=='finished') a.finish(); }catch(x){} });
  const h=o.querySelector('.hb'); if(!h) return 'nohb'; if([...o.querySelectorAll('.hb img')].some(i=>!i.complete)) return 'img';
  const n=TengelBoard.now(); return n?(n.on&&n.end?'ok':'wait'):'ok'; }"""


def settle(pg):
    t = time.time(); r = ''
    while time.time() - t < 25:
        r = pg.evaluate(SETTLE)
        if r == 'ok': break
        pg.wait_for_timeout(60)
    pg.evaluate("()=>document.fonts.ready.then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))"); return r


def show(pg, kind, item, n=3, real=False):
    pg.evaluate("([k,i,n,real])=>{ TengelFx.close(true); const s=(" + SPEC + ")(k,n); if(real){ TengelWallet.board.active=()=>i==='none'?'':i; s.force=k; TengelFx.show(s); TengelFx.tap(); } else TengelFx.preview(s,k,i==='none'?{}:{item:i}); }", [kind, item, n, real]); return settle(pg)


def theme(pg, tid):
    pg.evaluate("(id)=>TengelKisekae.apply(id)", tid); pg.wait_for_function("(id)=>TengelKisekae.current()===id&&TengelKisekae.loaded()", arg=tid, timeout=20000)
    pg.evaluate("()=>document.fonts.ready.then(()=>1)"); pg.wait_for_timeout(100)


def shot(pg, nm):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); pg.screenshot(path=os.path.join(SHOTS, nm + '.png'))


GEO = """()=>{ const o=document.querySelector('#fxOv'), S=o.querySelector('.fxs').getBoundingClientRect(), k=S.width/390, R=e=>{ if(!e) return null; const r=e.getBoundingClientRect(); return [r.left-S.left,r.top-S.top,r.right-S.left,r.bottom-S.top].map(v=>+(v/k).toFixed(1)); }, q=s=>o.querySelector(s), hb=q('.hb'), rb=q('.hb .rb');
  const cs=getComputedStyle(rb,'::before'), top=q('.brows li.top'), ta=top?getComputedStyle(top,'::after'):null;
  return { fit:+(hb.dataset.fit||1), rb:R(rb), bh:R(q('.bh')), sub:R(q('.bsub')), rib:R(q('.zrib')), rows:[...o.querySelectorAll('.brows li')].map(R), card:R(q('.card')), close:R(q('[data-fx=close]')), share:R(q('.fxshare')),
    mask:(cs.webkitMaskImage||cs.maskImage||''), pad:cs.paddingTop, top:ta?[ta.content,ta.height,ta.backgroundImage.slice(0,40)]:null, liH:top?top.clientHeight:0, ovb:parseFloat(getComputedStyle(rb).getPropertyValue('--ovb'))||0 }; }"""
hit = lambda a, b: bool(a and b and a[0] < b[2] - .5 and b[0] < a[2] - .5 and a[1] < b[3] - .5 and b[1] < a[3] - .5)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])

        def start():
            cx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, reduced_motion='reduce', locale='ja-JP', timezone_id='Asia/Tokyo')
            cx.expose_binding('__saveBackup', lambda s_, t: None); cx.expose_binding('__marker', lambda s_, q: {'ok': True, 'has': False, 'value': None}); cx.add_init_script(FAKE)
            cx.route(re.compile(r'^https?://(?!localhost)'), lambda r: r.abort())
            pg = cx.new_page(); pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e)[:300])); pg.goto(APP); pg.wait_for_timeout(1200)
            if pg.locator('#gateGo').count(): pg.click('#gateGo'); pg.wait_for_timeout(700)
            pg.wait_for_function("()=>window.TengelFx&&window.TengelBoard&&window.TengelKisekae&&window.TengelWallet", timeout=30000); pg.wait_for_timeout(400); return pg
        pg = start(); T = pg.evaluate("()=>TengelKisekae.list().map(t=>[t.id,t.name,!!t.ultra])"); IDS = sorted((t[0] for t in T), key=lambda x: x != 'default'); NM = {t[0]: t[1] for t in T}
        check([t[0] for t in T if t[2]] == UL and all(pg.evaluate("id=>TengelKisekae.isUltra(id)", t) for t in UL) and not pg.evaluate("()=>TengelKisekae.isUltra()"), f'ウルトラパックの 壁紙 6つ（ぜんぶで {len(T)}）')
        if on('leak'):
            print('■ ② 「3連単」の 行に 上の 帯の もようが 出ない')
            bad = []
            for t in IDS:
                theme(pg, t)
                for k in ('big', 'sd'):
                    show(pg, k, 'none'); g = pg.evaluate(GEO); c = g['top']
                    if k == 'big' and c[0] not in ('none', 'normal') or k == 'sd' and abs(float(c[1].replace('px', '') or 0) - g['liH']) > 1.5 or pg.evaluate("()=>{const e=document.querySelector('#fxOv li.top');for(const s of document.styleSheets){for(const r of s.cssRules)if(r.selectorText&&/data-ks/.test(r.selectorText)&&r.selectorText.split(',').some(x=>{try{return e.matches(x.replace(/::?(before|after)/,''))}catch(z){return false}}))return true}return false}"): bad.append((t, k, c))
            check(not bad, f'{len(IDS)}の 壁紙 × デカ的中・ど的中（前は 24この 壁紙で、波・ちょうちん・しましま などが 行の 上に）{bad[:3]}')
        if on('fz'):
            print('■ ④ ウルトラの ボード：ど的中〜')
            bad = []
            for t in UL:
                theme(pg, t)
                for k in ('sd', 'sgd', 'gk'):
                    for n in (3, 'w5'):
                        show(pg, k, 'none', n); g = pg.evaluate(GEO); R = g['rows']
                        if g['mask'] not in ('none', '') or g['pad'] != '0px': bad.append((t, k, n, 'すける', g['mask'][:30], g['pad']))
                        if not (g['bh'][3] <= g['sub'][1] + 6 and g['sub'][3] <= g['rib'][1] + 1 and g['rib'][3] <= R[0][1] + 1 and g['rib'][0] >= g['rb'][0] and g['rib'][2] <= g['rb'][2] and abs((g['bh'][0] + g['bh'][2]) / 2 - 195) < 12): bad.append((t, k, n, g['bh'], g['sub'], g['rib'], R[0]))
                        if n == 3 and k == 'sd': shot(pg, f'v325_fz_{t}')
            check(not bad, f'6つ × ど的中・超神様的中・神様極的中 × 3連単・単勝5連勝：板が すけない・見出し → 小さい字 → 帯 → 行 の 順で 重ならない {bad[:2]}')
        if on('fit'):
            print('■ ④ 券種が 多い とき：「閉じる」「シェア」に かからない')
            p3 = start(); bad, small = [], []
            for t in ['default', 'news', 'ranch', 'pixel'] + UL:
                theme(p3, t)
                for k, n in (('hit', 9), ('gk', 9), ('miss', 9), ('big', 7), ('gk', 'w5')):
                    r = show(p3, k, 'none', n, True); g = p3.evaluate(GEO); low = g['rb'][3] + g['ovb'] * g['fit']
                    if r != 'ok' or low > g['close'][1] + .5 or (k != 'miss' and not g['share']): bad.append((t, k, n, low, g['close']))
                    if g['fit'] < .68: small.append((t, k, n, g['fit']))
            shot(p3, 'v325_fit'); check(not bad, f'10の 壁紙 × 7〜9つの 券種・単勝5連勝：草・雲も ボタンの 上まで {bad[:2]}'); check(not small, f'小さく しすぎない（0.68 より 上）{small[:3]}'); check(not p3.errs, f'エラー なし {p3.errs[:2]}'); p3.context.close()
        if on('mem'):
            print('■ ⑤ 思い出のレース')
            bad = []
            for t in IDS:
                theme(pg, t)
                pg.evaluate("""()=>{ TengelFx.close(true); const s=(%s)('hit',3); TengelFx.memory(s,{ kind:'sd', v:'a', name:'x', date:'2026/12/30', race:'9R', heads:14, course:'ダート 1,600m', types:['馬単'], bets:{'馬単':[[11,8]]}, result:'11→8→2', money:'<b class="plus">＋1,000円</b><b class="minus">−500円</b>' }); }""" % SPEC); settle(pg)
                r = pg.evaluate("""()=>{ const o=document.querySelector('#fxOv'), C=[...o.querySelectorAll('.rb > .card')], A=C.map(e=>getComputedStyle(e,'::after').content), mx=C[1], L=v=>{ const m=v.match(/[\\d.]+/g).map(Number); return (m[0]*.3+m[1]*.59+m[2]*.11); }, hb=o.querySelector('.hb'), rb=o.querySelector('.rb'), b=getComputedStyle(rb,'::after');
                  return { n:C.length, orn:A[0], ink:L(getComputedStyle(mx).color), dk:mx.classList.contains('dk'), plus:L(getComputedStyle(mx.querySelector('.plus')).color), rbm:rb.classList.contains('rbm'), up:b.content==='none'||b.content==='normal'?0:rb.offsetTop+parseFloat(b.top)*1, h:parseFloat(b.height), sc:hb.scrollHeight>hb.clientHeight, w:hb.offsetWidth, bg:getComputedStyle(mx).backgroundColor }; }""")
                if r['n'] != 2 or not r['rbm'] or r['w'] != 390 or (t in UL and r['orn'] not in ('none', 'normal')) or (r['ink'] > 140) != r['dk'] or r['dk'] != (r['plus'] > 150): bad.append((t, r))
                if t in UL: shot(pg, f'v325_mem_{t}')
            check(not bad, f'{len(IDS)}の 壁紙：下の 飾りは いちばん 下だけ・暗い カードは 明るい 金額の 字 {bad[:1]}')
            theme(pg, 'moon'); pg.evaluate("()=>TengelFx.close(true)"); show(pg, 'hit', 'none'); check(pg.evaluate("()=>getComputedStyle(document.querySelector('#fxOv .card'),'::after').content") == '""', '月影の星海：結果ボードの 下の 飾りは 今までどおり')
        if on('fine'):
            print('■ ⑧ こまかい ところ')
            bad = []
            for t in ('eclipse', 'paddock'):
                theme(pg, t); pg.evaluate("()=>{ TengelFx.close(true); TengelWallet.board.active=()=>''; const s=(" + SPEC + ")('hit',3); s.force='hit'; s.streak=1; TengelFx.show(s); TengelFx.tap(); }"); pg.wait_for_timeout(120)
                c = pg.evaluate("()=>{const e=document.querySelector('#fxOv .clips i.rb');if(!e)return null;const c=getComputedStyle(e);return [c.paddingTop,c.boxShadow,c.borderTopLeftRadius,c.backgroundColor,c.backgroundImage.slice(0,8)]}"); settle(pg)
                if c != ['0px', 'none', '0px', 'rgba(0, 0, 0, 0)', 'url("dat']: bad.append((t, c))
            check(not bad, f'日蝕の王座と パドックの PUSH の かけら：わく・影・あき なし {bad}')
            bad = []
            for t in ('eclipse', 'tcb'):
                theme(pg, t); show(pg, 'hit', 'none', 6); q = pg.evaluate("()=>{const e=document.querySelector('#fxOv .hb .rb'),r=e.getBoundingClientRect(),b=getComputedStyle(e,'::before').content,a=getComputedStyle(e,'::after').backgroundImage;return [r.left,r.top,r.right,r.bottom,b,(a.match(/board_[a-e]/g)||[]).join(),[...e.querySelectorAll('.brows li')].map(l=>[l.getBoundingClientRect().top,l.getBoundingClientRect().bottom]).flat()]}")
                im = Image.open(io.BytesIO(pg.screenshot())).convert('L'); x = 195; Y = [y for y in range(int(q[6][0]) - 3, int(q[6][-1]) + 3) if not any(q[6][i] - 1 <= y <= q[6][i + 1] + 1 for i in range(0, len(q[6]), 2))]; v = [im.getpixel((x, y)) for y in Y]      # 行と 行の あいだの 板の 明るさ（影が 落ちると 上の ほうが 暗い）
                if q[4] not in ('none', 'normal') or 'board_b' not in q[5] or max(v) - min(v) > 3: bad.append((t, q[4:6], v))
            check(not bad, f'日蝕の王座と カードバトル：板の 明るさが 上から 下まで 同じ（継ぎ目 なし）{bad}')
            bad, near = [], []
            for t in IDS:
                theme(pg, t)
                for k, n in (('gk', 'w5'), ('hit', 'w5'), ('gk', 3)):
                    show(pg, k, 'none', n); g = pg.evaluate("()=>{ const h=document.querySelector('#fxOv .hb'),o=h.querySelector('.orn'),R=o&&getComputedStyle(o).display!=='none'?o.getBoundingClientRect():null,m=h.querySelector('.brows li .more'),z=[...h.querySelectorAll('.brows li')].map(l=>{const a=l.querySelector('.zx'),b=l.querySelector('.rs');return a&&b?a.getBoundingClientRect().left-b.getBoundingClientRect().right:99}); const G=document.createRange(); let q=null; if(m){ G.selectNodeContents(m); const r=G.getBoundingClientRect(); q=[r.left,r.top,r.right,r.bottom]; } const f=+(h.dataset.fit||1); return [R?[R.left,R.top,R.right,R.bottom]:null,q,Math.min(...z)/f,h.querySelector('.rb').classList.contains('rw5')]; }")
                    if g[3] != (n == 'w5') or (n == 'w5' and hit(g[0], g[1])): bad.append((t, k, n, g))
                    if g[2] < 5.5: near.append((t, k, n, round(g[2], 1)))
            check(not bad, f'{len(IDS)}の 壁紙 × 単勝5連勝：右上の 飾りが「人気・1番人気」に 重ならない {bad[:2]}'); check(not near, f'馬番の ピンクの 輪（4px）と「的中」の 札の あきが 5.5px より 広い（前は 3px）{near[:3]}')
        if on('share'):
            print('■ ⑥「シェア」の 画像に 飾りが ぜんぶ 入る・結果ボード（第4.329版）は 絵 ぜんぶ')
            p4 = start(); bad = []
            p4.evaluate("()=>{ window.__shots=[]; const C=TengelNative.call.bind(TengelNative); TengelNative.call=(a,o)=>a==='shot'?(__shots.push(JSON.parse(JSON.stringify(o))),Promise.resolve({done:true})):a==='store'?Promise.resolve({found:false}):C(a,o); }")
            for t in ['default', 'news'] + UL:
                theme(p4, t)
                for k, n, it in (('hit', 3, 'none'), ('gk', 'w5', 'none'), ('hit', 9, 'none')) + ((('big', 3, 'course'),) if t == 'default' and RB.files() else ()):
                    show(p4, k, it, n, True); g = p4.evaluate(GEO); vt = p4.evaluate("()=>{const c=getComputedStyle(document.querySelector('#fxOv .hb .rb'));return parseFloat(c.getPropertyValue('--ovt'))||0}")
                    p4.evaluate("()=>{ __shots.length=0; return TengelFx.share({}) }"); r = p4.evaluate("()=>__shots[0].rect"); up = (g['rb'][1] if it == 'none' else 0) - vt * g['fit']; dn = (g['rb'][3] if it == 'none' else 0) + g['ovb'] * g['fit']
                    ok = (r['x'], r['y'], r['w'], r['h']) == (0, 0, 390, 844) if it != 'none' else r['y'] <= up - 5 and r['y'] + r['h'] >= dn + 5 and r['h'] >= 487 and r['y'] >= 0 and r['y'] + r['h'] <= 844 and r['x'] == 0 and r['w'] == 390
                    if not ok or (t in ('gear', 'farm')) != (vt > 0): bad.append((t, k, n, it, r, round(up), round(dn), vt))
            check(not bad, f'8つの 壁紙 × 的中・神様極的中の 単勝5連勝・9つの 券種：上と 下の 飾りの 外に 5px より 広く・結果ボードは 絵 ぜんぶ {bad[:2]}'); check(not p4.errs, f'エラー なし {p4.errs[:2]}'); p4.context.close()
        if on('bang'):
            print('■ ⑦ 全角の「！」')
            r = pg.evaluate('''async()=>{ const o={}; for(const [f,w] of [["'Shippori Mincho B1'",800],["'Shippori Mincho'",500],["'Shippori Mincho'",700],["'Kaisei Tokumin'",800],["'BIZ UDPMincho'",400]]){ await document.fonts.load(w+' 100px '+f,'！中'); const c=document.createElement('canvas'); c.width=c.height=140; const x=c.getContext('2d',{willReadFrequently:true}); x.font=w+' 100px '+f; x.textBaseline='middle'; x.fillText('！',10,70); const d=x.getImageData(0,0,140,140).data, row=y=>{ let a=1e9,b=-1; for(let i=0;i<140;i++) if(d[(y*140+i)*4+3]>90){ a=Math.min(a,i); b=Math.max(b,i); } return b<0?null:(a+b)/2; }; const Y=[]; for(let y=0;y<140;y++) if(row(y)!==null) Y.push(y); o[f+w]=[row(Y[4]),row(Y[Math.floor(Y.length*.55)]),Y.length]; } return o; }''')
            check(all(abs(v[0] - v[1]) <= 3 and v[2] > 40 for v in r.values()), f'「！」の 上と まん中が 同じ たての 線の 上（まっすぐ）{ {k: [round(x, 1) for x in v[:2]] for k, v in r.items()} }')
        check(not pg.errs, f'エラー なし {pg.errs[:2]}'); b.close()
finally:
    srv.kill(); shutil.rmtree(SRV, ignore_errors=True)
print('結果：', 'OK' if not fails else f'NG {len(fails)}'); sys.exit(1 if fails else 0)
