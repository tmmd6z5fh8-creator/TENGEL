# 第4.325版（2026.12.30-2）の テスト
#   python3 test_v325.py        （SHOTS=フォルダ で 画面を 写す・ONLY=carry,set,leak,pic,rows,fz,fit,mem,share,bang,fine で えらんで 回す・ios/ultra_assets などが ある とき だけ 画面の テスト）
#   まさちゃん 2026/12/30 11:54「ここの壁紙は、ボードを持つ馬はつけられないようにして！ 壁紙と結果ボードカスタムの組み合わせがバグが起きているところを見つけて改善して！」（着せ替えの ウルトラパックの 写真）
#   ① ウルトラパックの 6つの 壁紙では「ボードを持つ馬」を 付けられない（設定の 案内・付けて いる ときは お休み・ほかの 壁紙では 今までどおり）
#   ② 上の 帯の もよう（header.top::after）が「3連単」の 行（li.top）に 出ない（24この 壁紙・デカ的中〜・絵の ボードでも）
#   ③ 絵の ボード（1〜11）は どの 壁紙でも 同じ 見た目（ウルトラの 6つで 札が 四角く つぶれて いた）・券種が 多い ときは 1行に いくつか・帯は 板から はみ出さない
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
pts, bcx, fx, ks, man = (rd(f) for f in ('points.js', 'bcx.js', 'fx.js', 'kisekae.js', 'manual/content_app.html'))
r = json.loads(subprocess.run(['node', '-e', "const P=require('./points.js');const C=P.BOARD_ITEMS.find(i=>i.id==='carry');console.log(JSON.stringify([C.noWall,P.boardWall(C,true),P.boardWall(C,false),P.BOARD_ITEMS.filter(i=>i.noWall).map(i=>i.id),P.BOARD_ITEMS.filter(i=>!P.boardWall(i,true)).length,P.boardFits(C,'hit'),P.boardFits(C,'miss')]))"], capture_output=True, text=True, check=True).stdout)
check(r == ['ultra', False, True, ['carry'], 1, True, True], f'①「ボードを持つ馬」だけ：ウルトラパックの 壁紙では 付けられない（{r}）')
check('ウルトラパックの壁紙では付けられないよ' in man and 'ウルトラパックの壁紙では付けられないよ' in bcx, '説明書と 設定に 書いて ある')
import build_kisekae as BK
css = BK.COMMON_CSS + ''.join(BK.theme_css(t) for t in BK.THEMES) if hasattr(BK, 'THEMES') else BK.COMMON_CSS
check(not re.search(r'html\[data-ks[^\]]*\] \.top(?=[{:,])', css) and 'html[data-ks] header.top{' in css and BK.SEL_MAP['.hd'] == 'header.top', '② 壁紙の 上の 帯の 決まりは header.top だけに（結果ボードの 行 li.top に あたらない）')

import boards as BD, build_fonts as BF
disp, FJ = rd('ios/fonts/ks/chars_disp.txt'), json.load(open('ios/fonts/ks/fonts.json', encoding='utf8'))
lack = ''.join(sorted({c for v in list(BD.TITLES.values()) + ['極ど的中！！！', 'テンゲルデータの実測', '自'] for c in v if c not in disp}))
check(not lack and disp == BF.disp_chars() and FJ['chars']['disp'] == len(disp) and FJ['total'] == sum(r['bytes'] for r in FJ['fonts']) and all(os.path.getsize('ios/fonts/ks/' + r['file']) == r['bytes'] for r in FJ['fonts']), f'⑧ 結果ボードの 見出しの 字は ぜんぶ 見出しの 書体に ある（ない 字：{lack or "なし"}）')

from assets_dir import adir, NAMES
DIRS = [adir(n) if n in NAMES else os.path.join('ios', n) for n in sorted(os.listdir('ios')) if n.endswith('_assets')]
HAVE = all(any(os.path.basename(d.rstrip('/')).startswith(n) or n in d for d in DIRS if os.path.isdir(d) and len(os.listdir(d)) > 5) for n in ('ultra_assets', 'bcp_assets', 'fx_assets'))
if not HAVE:
    print('※ 壁紙と 結果ボードの 絵が ないので、きまりの 見くらべ だけ')
    print('結果：', 'OK' if not fails else f'NG {len(fails)}'); sys.exit(1 if fails else 0)

shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, TARGET='app', TENGEL_DATA_KEY='0' * 32))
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
  if(h.classList.contains('bcpic')) return o.querySelector('.ov.bcpdone')?'ok':'wait'; return h.dataset.bcx?(h.classList.contains('bcgo')?'ok':'wait'):'ok'; }"""


def settle(pg):
    t = time.time(); r = ''
    while time.time() - t < 25:
        r = pg.evaluate(SETTLE)
        if r == 'ok': break
        pg.wait_for_timeout(60)
    pg.evaluate("()=>document.fonts.ready.then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))"); return r


def show(pg, kind, item, n=3, real=False):
    pg.evaluate("([k,i,n,real])=>{ TengelFx.close(true); const s=(" + SPEC + ")(k,n); if(real){ TengelWallet.board.active=()=>i==='none'?'':i; s.force=k; s.streak=1; TengelFx.show(s); TengelFx.tap(); } else TengelFx.preview(s,k,{item:i,streak:1}); }", [kind, item, n, real]); return settle(pg)


def theme(pg, tid):
    pg.evaluate("(id)=>TengelKisekae.apply(id)", tid); pg.wait_for_function("(id)=>TengelKisekae.current()===id&&TengelKisekae.loaded()", arg=tid, timeout=20000)
    pg.evaluate("()=>document.fonts.ready.then(()=>1)"); pg.wait_for_timeout(100)


def shot(pg, nm):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); pg.screenshot(path=os.path.join(SHOTS, nm + '.png'))


GEO = """()=>{ const o=document.querySelector('#fxOv'), S=o.querySelector('.fxs').getBoundingClientRect(), k=S.width/390, R=e=>{ if(!e) return null; const r=e.getBoundingClientRect(); return [r.left-S.left,r.top-S.top,r.right-S.left,r.bottom-S.top].map(v=>+(v/k).toFixed(1)); }, q=s=>o.querySelector(s), hb=q('.hb'), rb=q('.hb .rb');
  const parts={}; hb.querySelectorAll('.bcx').forEach(e=>{ if(e.offsetHeight>0){ const c=/bc-hb[a-z]\\b/.exec(e.className.replace(/bc-hbr/g,'')); if(c&&!parts[c[0]]) parts[c[0]]=R(e); } });
  const cs=getComputedStyle(rb,'::before'), top=q('.brows li.top'), ta=top?getComputedStyle(top,'::after'):null;
  return { bcx:hb.dataset.bcx||'', fit:+(hb.dataset.fit||1), rb:R(rb), bh:R(q('.bh')), sub:R(q('.bsub')), rib:R(q('.zrib')), rows:[...o.querySelectorAll('.brows li')].map(R), card:R(q('.card')), close:R(q('[data-fx=close]')), share:R(q('.fxshare')), parts,
    mask:(cs.webkitMaskImage||cs.maskImage||''), pad:cs.paddingTop, top:ta?[ta.content,ta.height,ta.backgroundImage.slice(0,40)]:null, liH:top?top.clientHeight:0, ovb:parseFloat(getComputedStyle(rb).getPropertyValue('--ovb'))||0 }; }"""
hit = lambda a, b: bool(a and b and a[0] < b[2] - .5 and b[0] < a[2] - .5 and a[1] < b[3] - .5 and b[1] < a[3] - .5)
STUB = """()=>{ window.__sel={hit:'carry',miss:'carry'}; const B=TengelWallet.board; B.info=()=>({owned:true,reads:72,n:12,next:null,nextReady:null,selHit:__sel.hit,selMiss:__sel.miss,streak:0,mstreak:0,items:TengelPoints.BOARD_ITEMS,need:TengelPoints.BOARD_NEED});
  B.active=k=>{const v=__sel[k==='miss'?'miss':'hit'];return v==='none'?'':v}; B.select=async(id,k)=>{__sel[k]=id;return true}; }"""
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
        if on('carry'):
            print('■ ① ボードを持つ馬：ウルトラの 6つでは 出ない・ほかの 壁紙では 今までどおり ボードを 持って いる')
            bad, ul = [], []
            for t in IDS:
                theme(pg, t)
                for k in ('hit', 'big', 'sd', 'miss') if t in UL + ['default', 'news', 'kirie'] else ('hit', 'miss'):
                    r = show(pg, k, 'carry'); g = pg.evaluate(GEO)
                    if t in UL:
                        if g['bcx'] or g['parts'] or r != 'ok': ul.append((t, k, g['bcx']))
                        continue
                    P = g['parts']; s = g['fit']; d = [round((P[a][1] - (g['rb'][1] if a in ('bc-hbh', 'bc-hbf') else g['rb'][3])) / s, 1) for a in ('bc-hbh', 'bc-hbl', 'bc-hbt')] if len(P) >= 4 else None
                    if g['bcx'] != 'carry' or not d or max(abs(d[0] + 145), abs(d[1] + 30), abs(d[2] + 46)) > 1: bad.append((t, k, d))
            check(not ul, f'ウルトラの 6つ × 的中・デカ的中・ど的中・ハズレ：馬は 出ない＝その 壁紙の ボードの まま {ul[:3]}'); check(not bad, f'ほかの {len(IDS) - 6}：頭・後ろ足・しっぽが ボードの ふちに ぴったり（1px まで）{bad[:3]}')
        if on('set'):
            print('■ ① 設定の「結果ボードカスタム」')
            p2 = start(); p2.evaluate(STUB); toast = lambda: p2.evaluate("()=>{const t=document.querySelector('#toast');return t&&!t.hidden?t.textContent:''}"); hide = lambda: p2.evaluate("()=>{document.querySelector('#toast').hidden=true}")
            theme(p2, 'cute'); p2.evaluate("()=>document.querySelector('.tabbar button[data-tab=set],.tabbar button:last-child').click()"); p2.wait_for_timeout(600); p2.evaluate("()=>TengelBoard.paint()")
            ST = "()=>[...document.querySelectorAll('#setBoard .bct[data-bc=carry]')].map(e=>[e.querySelector('.bcs').innerText,e.querySelector('.bcpick').innerText.trim(),e.querySelector('.bcsee').getAttribute('aria-disabled')||'',e.classList.contains('bcrest'),/ウルトラパックの壁紙では付けられないよ/.test(e.innerText)])"
            r = p2.evaluate(ST); check(r == [['的中で付けている', '✓ 付けている', '', False, True], ['ハズレで付けている', '✓ 付けている', '', False, True]], f'かわいい：付けて いる（{r}）')
            theme(p2, 'moon'); r = p2.evaluate(ST); sl = p2.evaluate("()=>[...document.querySelectorAll('#setBoard .bcsn')].map(e=>e.innerText)")
            check(r == [['今の壁紙ではお休み中', '✓ 付けている', 'true', True, True]] * 2 and sl == ['ボードを持つ馬（今の壁紙ではお休み）'] * 2 and p2.evaluate("()=>TengelBoard.resting()") == 'ボードを持つ馬', f'月影の星海に 着せ替える → すぐ「お休み中」（{r[0]}・{sl[0]}）'); p2.evaluate("()=>document.querySelector('#setBoard .bct[data-bc=carry]').scrollIntoView({block:'center'})"); p2.wait_for_timeout(200); shot(p2, 'v325_set_moon')
            hide(); p2.locator('#setBoard .bct[data-bc=carry] .bcsee').first.click(force=True); p2.wait_for_timeout(300); a = (toast(), p2.locator('#fxOv').count()); hide()
            p2.locator('#setBoard .bct[data-bc=carry] .bcpick').first.click(force=True); p2.wait_for_timeout(300); o1 = (toast(), p2.evaluate("()=>__sel.hit")); hide()
            p2.locator('#setBoard .bct[data-bc=carry] .bcpick').first.click(force=True); p2.wait_for_timeout(300); o2 = (toast(), p2.evaluate("()=>__sel.hit")); st = p2.evaluate(ST)[0][:2]
            msg = '「ボードを持つ馬」は、ウルトラパックの壁紙では付けられないよ。他の壁紙に変えると使えるよ'
            check(a == (msg, 0) and o1 == ('的中のときはいつものボードに戻したよ', 'none') and o2 == (msg, 'none') and st == ['今の壁紙では付けられないよ', '付ける'], f'ウルトラの 間：「見る」「付ける」は 案内だけ・外す のは できる（{o1[1]} → {o2[1]}）')
            p2.locator('#setBoard .bcslot[data-slot=miss] [data-bcact=seeslot]').click(); settle(p2); g = p2.evaluate(GEO); p2.evaluate("()=>TengelFx.close(true)"); check(g['bcx'] == '' and not g['parts'], '枠の「見る」：馬なし（その 壁紙の ボード）')
            theme(p2, 'default'); check(p2.evaluate(ST)[1][:2] == ['ハズレで付けている', '✓ 付けている'] and p2.evaluate("()=>TengelBoard.resting()") == '', 'ほかの 壁紙に もどす → また 付けて いる')
            for t, w in (('ranch', '「牧場」に着せ替えたよ'), ('moon', '「月影の星海」に着せ替えたよ（「ボードを持つ馬」は、この壁紙ではお休みだよ）')):
                p2.evaluate("()=>{ TengelWallet.unlocked=()=>true; if(TengelWallet.ultra) TengelWallet.ultra.owned=()=>true; }"); hide(); p2.evaluate("t=>document.querySelector('#setKisekae .kst[data-ks=\"'+t+'\"]').click()", t); p2.wait_for_timeout(1500); m = toast(); check(m == w, f'着せ替えの お知らせ：{m}')
            check(not p2.errs, f'エラー なし {p2.errs[:2]}'); p2.context.close()
        if on('leak'):
            print('■ ② 「3連単」の 行に 上の 帯の もようが 出ない')
            bad = []
            for t in IDS:
                theme(pg, t)
                for k in ('big', 'sd'):
                    show(pg, k, 'none'); g = pg.evaluate(GEO); c = g['top']
                    if k == 'big' and c[0] not in ('none', 'normal') or k == 'sd' and abs(float(c[1].replace('px', '') or 0) - g['liH']) > 1.5 or pg.evaluate("()=>{const e=document.querySelector('#fxOv li.top');for(const s of document.styleSheets){for(const r of s.cssRules)if(r.selectorText&&/data-ks/.test(r.selectorText)&&r.selectorText.split(',').some(x=>{try{return e.matches(x.replace(/::?(before|after)/,''))}catch(z){return false}}))return true}return false}"): bad.append((t, k, c))
            check(not bad, f'{len(IDS)}の 壁紙 × デカ的中・ど的中（前は 24この 壁紙で、波・ちょうちん・しましま などが 行の 上に）{bad[:3]}')
        if on('pic'):
            print('■ ③ 絵の ボードは どの 壁紙でも 同じ')
            SIG = """()=>{ const rb=document.querySelector('#fxOv .rb'), o={}; for(const s of ['.bh','.bsub','.zrib','.card','.brows','.brows li','.bt','.rs.hit','.rs.miss','.n','.n.w2','.ar','.more','.bh .bz']){ const e=rb.querySelector(s); if(!e) continue; const c=getComputedStyle(e), r=e.getBoundingClientRect(); o[s]=[c.fontFamily.slice(0,24),c.fontSize,c.fontWeight,c.letterSpacing,c.lineHeight,[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())?c.color:'',c.borderRadius,c.borderTopWidth,c.padding,c.margin,c.backgroundImage.slice(0,60),c.backgroundColor,c.opacity,...[r.left,r.top,r.width,r.height].map(v=>v.toFixed(1))].join('|'); } return o; }"""
            ref, bad = {}, []
            for t in IDS:
                theme(pg, t)
                for it, k, n in (('toast', 'hit', 3), ('race', 'big', 9), ('seal', 'gk', 4), ('rain', 'miss', 3)):
                    r = show(pg, k, it, n); s = pg.evaluate(SIG); q = (it, k, n)
                    if t == 'default': ref[q] = s
                    elif s != ref[q] or r != 'ok': bad.append((t, q, [x for x in s if s[x] != ref[q].get(x)][:4]))
            check(len(ref) == 4 and not bad, f'{len(IDS)}の 壁紙 × 4つの 絵の ボード：札・字・馬番の 形と 場所が ぜんぶ 同じ（前は ウルトラの 6つで 札が 四角く つぶれて いた）{bad[:2]}')
        if on('rows'):
            print('■ ③ 絵の ボード：券種が 多い とき・札が 多い 帯')
            theme(pg, 'default'); bad, small = [], []
            IN = """()=>{ const rb=document.querySelector('#fxOv .rb'), L=e=>{ let x=0,y=0,w=e.offsetWidth,h=e.offsetHeight,p=e; const br=rb.querySelector('.brows'), m=/scale\\(([\\d.]+)\\)/.exec(br.style.transform||''), k=m?+m[1]:1; return [e.offsetLeft*k,e.offsetTop*k,(e.offsetLeft+w)*k,(e.offsetTop+h)*k]; };
              const br=rb.querySelector('.brows'), m=/scale\\(([\\d.]+)\\)/.exec(br.style.transform||''), k=m?+m[1]:1, card=rb.querySelector('.card'), li=[...br.children], q=li.map(e=>[e.offsetLeft*k,e.offsetTop*k,(e.offsetLeft+e.offsetWidth)*k,(e.offsetTop+e.offsetHeight)*k]), rib=rb.querySelector('.zrib'), rz=rib?+(/scale\\(([\\d.]+)\\)/.exec(rib.style.transform)||[0,1])[1]:1;
              return { k, pt:11.5*k, flow:br.classList.contains('bcpf'), rows:q, W:card.offsetWidth, top:parseFloat(card.style.top), over:li.some(e=>e.scrollWidth>e.clientWidth+1), rib:rib?[rib.offsetLeft,rib.offsetTop,rib.offsetLeft+rib.offsetWidth*rz,rib.offsetTop+rib.offsetHeight*rz]:null, cx:card.offsetLeft }; }"""
            BCP = pg.evaluate("()=>{const D=window.__BCP.d,o={};for(const k in D)o[k]=D[k].L.normal.rows_bottom;for(const k in D)if(D[k].L.many&&D[k].L.many.rows_bottom)o[k]=Math.max(o[k],D[k].L.many.rows_bottom);return o}")
            for it, ks_ in (('toast', 'hit,gk'), ('race', 'hit,gk'), ('snap', 'hit,sd'), ('seal', 'hit,gk'), ('cup', 'hit,sgd'), ('hoist', 'hit,gk'), ('bloom', 'hit,gk'), ('rain', 'miss'), ('next', 'miss'), ('wait', 'miss'), ('pen', 'miss')):
                for k in ks_.split(','):
                    for n in (1, 3, 4, 6, 9, 'w5'):
                        r = show(pg, k, it, n); g = pg.evaluate(IN); nm = pg.evaluate("()=>document.querySelector('#fxOv .hb').dataset.bcp"); Q = g['rows']
                        ov = [1 for i in range(len(Q)) for j in range(i) if hit(Q[i], Q[j]) and g['flow']]
                        if r != 'ok' or g['over'] or ov or max(q[2] for q in Q) > g['W'] + 1 or max(q[3] for q in Q) + g['top'] > BCP[nm] + 1.5 or (g['rib'] and (g['rib'][0] < g['cx'] - 1 or g['rib'][2] > g['cx'] + g['W'] + 1 or g['rib'][3] > g['top'] + 1)): bad.append((it, k, n, g))
                        if n in (1, 3) and g['flow']: bad.append((it, k, n, '3行までは 前の まま'))
                        if it != 'pen' and g['pt'] < (4.6 if n == 'w5' else 6.2): small.append((it, k, n, round(g['pt'], 1)))
            check(not bad, f'11この 絵の ボード × 1〜9つの 券種・単勝5連勝：行と 帯が 板の 中・重ならない・3行までは 前の 形 {bad[:1]}'); check(not small, f'9つの 券種でも 字が 6.2px より 大きい（前は 2.8px）{small[:4]}')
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
                    r = show(p3, k, 'carry', n, True); g = p3.evaluate(GEO); low = max([g['rb'][3] + g['ovb'] * g['fit']] + [v[3] for v in g['parts'].values()])
                    if r != 'ok' or low > g['close'][1] + .5 or (k != 'miss' and not g['share']) or (g['bcx'] == 'carry') != (t not in UL): bad.append((t, k, n, low, g['close'], g['bcx']))
                    if g['fit'] < .68: small.append((t, k, n, g['fit']))
            shot(p3, 'v325_fit'); check(not bad, f'10の 壁紙 × 7〜9つの 券種・単勝5連勝：馬の 足・草・雲も ボタンの 上まで {bad[:2]}'); check(not small, f'小さく しすぎない（0.68 より 上）{small[:3]}'); check(not p3.errs, f'エラー なし {p3.errs[:2]}'); p3.context.close()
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
            print('■ ⑥「シェア」の 画像に 馬と 飾りが ぜんぶ 入る')
            p4 = start(); bad = []
            p4.evaluate("()=>{ window.__shots=[]; const C=TengelNative.call.bind(TengelNative); TengelNative.call=(a,o)=>a==='shot'?(__shots.push(JSON.parse(JSON.stringify(o))),Promise.resolve({done:true})):a==='store'?Promise.resolve({found:false}):C(a,o); }")
            for t in ['default', 'news'] + UL:
                theme(p4, t)
                for k, n, it in (('hit', 3, 'carry'), ('gk', 'w5', 'carry'), ('hit', 9, 'carry')) + ((('big', 3, 'toast'),) if t == 'default' else ()):
                    show(p4, k, it, n, True); g = p4.evaluate(GEO); vt = p4.evaluate("()=>{const c=getComputedStyle(document.querySelector('#fxOv .hb .rb'));return parseFloat(c.getPropertyValue('--ovt'))||0}")
                    p4.evaluate("()=>{ __shots.length=0; return TengelFx.share({}) }"); r = p4.evaluate("()=>__shots[0].rect"); up = min([g['rb'][1] - vt * g['fit']] + [v[1] for v in g['parts'].values()]); dn = max([g['rb'][3] + g['ovb'] * g['fit']] + [v[3] for v in g['parts'].values()])
                    ok = (r['y'], r['h']) == (0, 844) if it == 'toast' else r['y'] <= up - 5 and r['y'] + r['h'] >= dn + 5 and r['h'] >= 487 and r['y'] >= 0 and r['y'] + r['h'] <= 844 and r['x'] == 0 and r['w'] == 390
                    if not ok or (t in ('gear', 'farm')) != (vt > 0): bad.append((t, k, n, it, r, round(up), round(dn), vt))
            check(not bad, f'8つの 壁紙 × 的中・神様極的中の 単勝5連勝・9つの 券種：馬の 頭と 足・上と 下の 飾りの 外に 5px より 広く・絵の ボードは 画面 ぜんぶ {bad[:2]}'); check(not p4.errs, f'エラー なし {p4.errs[:2]}'); p4.context.close()
        if on('bang'):
            print('■ ⑦ 全角の「！」と「NEW」')
            r = pg.evaluate('''async()=>{ const o={}; for(const [f,w] of [["'Shippori Mincho B1'",800],["'Shippori Mincho'",500],["'Shippori Mincho'",700],["'Kaisei Tokumin'",800],["'BIZ UDPMincho'",400]]){ await document.fonts.load(w+' 100px '+f,'！中'); const c=document.createElement('canvas'); c.width=c.height=140; const x=c.getContext('2d',{willReadFrequently:true}); x.font=w+' 100px '+f; x.textBaseline='middle'; x.fillText('！',10,70); const d=x.getImageData(0,0,140,140).data, row=y=>{ let a=1e9,b=-1; for(let i=0;i<140;i++) if(d[(y*140+i)*4+3]>90){ a=Math.min(a,i); b=Math.max(b,i); } return b<0?null:(a+b)/2; }; const Y=[]; for(let y=0;y<140;y++) if(row(y)!==null) Y.push(y); o[f+w]=[row(Y[4]),row(Y[Math.floor(Y.length*.55)]),Y.length]; } return o; }''')
            check(all(abs(v[0] - v[1]) <= 3 and v[2] > 40 for v in r.values()), f'「！」の 上と まん中が 同じ たての 線の 上（まっすぐ）{ {k: [round(x, 1) for x in v[:2]] for k, v in r.items()} }')
            p5 = start(); p5.evaluate(STUB.replace('owned:true', 'owned:true')); bad = []
            for t in ('default', 'gear', 'marble', 'pixel'):
                theme(p5, t); p5.evaluate("()=>{ document.querySelector('.tabbar button[data-tab=set],.tabbar button:last-child').click(); try{ localStorage.removeItem('tengel.bcseen2'); }catch(e){} TengelBoard.paint(); }"); p5.wait_for_timeout(300)
                r = p5.evaluate("()=>[...document.querySelectorAll('#setBoard .bct')].map(e=>{const a=e.querySelector('.bcno').getBoundingClientRect(),n=e.querySelector('.bcnew');if(!n)return null;const b=n.getBoundingClientRect();return [a.left,a.top,a.right,a.bottom,b.left,b.top,b.right,b.bottom]}).filter(Boolean)")
                bad += [(t, [round(v) for v in q]) for q in r if hit(q[:4], q[4:])]
                if t == 'default': n0 = len(r)
            check(n0 >= 10 and not bad, f'設定の「NEW」（{n0}こ）が 番号に 重ならない {bad[:2]}'); p5.context.close()
        check(not pg.errs, f'エラー なし {pg.errs[:2]}'); b.close()
finally:
    srv.kill(); shutil.rmtree(SRV, ignore_errors=True)
print('結果：', 'OK' if not fails else f'NG {len(fails)}'); sys.exit(1 if fails else 0)
