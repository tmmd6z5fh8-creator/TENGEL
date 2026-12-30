# 第4.327版（2026.12.30-4）の テスト：判定の演出（yomi.js）・「買い目を予約」だけの 画面（src.html の bkOpen：#bkOv）
#   python3 test_v327.py        （SHOTS=フォルダ で 画面を 写す）
#   まさちゃん 2026/12/30 21:43「これ、画像を読み込んだ瞬間に出る演出にして！ イメージは、テンゲルが判定を読み込んでいる間に流れる演出！
#     壁紙 ・暁の天宮 ・かわいいお馬さん ・招き馬 ・メリーゴーランド ・毛糸のお馬とロボット ・牧場 は、かわいいパターン。それ以外は、テンゲルパターン」（TENGER_Duo.zip）
#   ① 素材（ios/yomi_assets/ の ym_*：動画 10本・絵・音）と 入れ方（build_ios.py の YOMI_ART・リポジトリには 入れない）
#     23:13「画像読み込んで、判定結果分かった段階で演出を出してほしい！ 読み込み中、の画面はいらない！」
#   ② 流れ：読み取って いる 間は 何も 出さない → 判定が 分かった 瞬間に その 層の 動画 → 判定の カード
#   ③ 壁紙と 絵・層と 動画の 組み合わせ  ④ 読めない・聞く・ポイント不足・とばす・控えめ・オフ・音なし・動画が 動かない・単勝5連勝・うしろへ・読み取りの 間に ほかの 画面へ  ⑤ 素材が ない 作り方は 今までどおり
#   ⑥「買い目を予約」の 画面（まさちゃん 2026/12/31 01:00「演出が終わったら、買い目を予約する画面を出して欲しい！ 買い目を予約する画像だけだすような画面にして欲しい！」）：
#     演出の あとに 画面 いっぱい・ゾーンごとの 大きい ボタン → 行 → 予約 → とじて「予約できたよ！」・予約ずみ・選び直し・諦める・オフ・確かめてね・締切・ほかの 画面・小さい iPhone・壁紙
import json, os, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, W); sys.path.insert(0, os.path.join(W, 'kisekae'))
SRV = os.path.join(W, 'srv_v327'); PORT = 8927; B = f'http://localhost:{PORT}/'
SHOTS = os.environ.get('SHOTS'); fails = []
rd = lambda p: open(p, encoding='utf8').read()


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


import yomi_art as Y
print('■ ① 素材と 入れ方')
yj, src, bp, bi, kj = rd('yomi.js'), rd('src.html'), rd('build_pwa.py'), rd('build_ios.py'), rd('kisekae.js')
check("if os.environ.get('YOMI_ART') == '1':" in bp and "window.__YM = 1" in bp and "YOMI_ART='1' if ym_have else '0'" in bi and 'shutil.copy(os.path.join(_ym.ROOT, _f), os.path.join(res, _f))' in bi
      and 'ios/yomi_assets/\n' in rd('.gitignore') and "put('yomi_assets', f, f)" in rd('ios/restore_assets.py'), '素材は リポジトリに 入れない・ある ときだけ アプリに 入る・パッケージから 戻せる')
check(len(Y.want()) == len(set(Y.want())) == 40 and sum(n.endswith('.mp4') for n in Y.want()) == 10, f'素材の 名前 {len(Y.want())}こ（動画 10本）')
HAVE = bool(Y.files())
if HAVE:
    import numpy as np
    from PIL import Image
    A = lambda n: os.path.join(Y.ROOT, n); bad = []; size = sum(os.path.getsize(A(n)) for n in Y.want())
    for t in Y.THEMES:
        for k in Y.KEYS:
            q = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,codec_type,width,height,r_frame_rate,nb_frames,pix_fmt', '-of', 'json', A(Y.video(t, k))], capture_output=True, text=True).stdout
            s = json.loads(q)['streams']; v = s[0]
            if len(s) != 1 or (v['codec_name'], v['width'], v['height'], v['r_frame_rate'], v['nb_frames'], v['pix_fmt']) != ('h264', 1080, 1920, '60/1', '180', 'yuv420p'): bad.append((t, k, s))
            # はじめの 1まい・さいごの 1まいが 動画と 同じ 絵（つなぎ目が 見えない）
            for n, im, lim in ((0, Y.first(t, k[0]), 6.0), (179, Y.still(t, k), 6.0)):
                if n == 0 and k in ('C2', 'C3'): continue
                f = Y._frame(A(Y.video(t, k)), n); g = np.asarray(Image.open(A(im)).convert('RGB').resize((1080, 1920), Image.BICUBIC)).astype(np.float32); d = float(np.abs(f - g).mean()); z = float(np.abs((f - g).mean((0, 1))).max())      # z＝色や 明るさの かたより
                if d > lim or z > 1.5: bad.append((t, k, n, round(d, 2), round(z, 2)))
    check(not bad and size < 27_000_000, f'動画 10本：1080×1920・60コマ・3秒・音なし・はじめと さいごの 1まいが 動画と 同じ 絵（{bad[:3]}）・ぜんぶで {size:,} B')
    sb = json.loads(re.sub(r"'", '"', re.sub(r'(\b[ABC])\s*:', r'"\1":', re.search(r'var SB = (\{.*?\} \});', yj).group(1)))); far = []
    for t in Y.THEMES:
        for b_ in Y.BG:
            c = np.asarray(Image.open(A(Y.back(t, b_))).convert('RGB'))[0:4].mean((0, 1)); w = [int(sb[t][b_][i:i + 2], 16) for i in (1, 3, 5)]
            if max(abs(x - y_) for x, y_ in zip(c, w)) > 6: far.append((t, b_, sb[t][b_], c.round().tolist()))
    check(not far, f'時計の 帯の 色（yomi.js の SB）＝ 画面の 上の はしの 色（{far}）')

# ---------- アプリを 作る：APP＝素材あり・TEST＝テスト版・OFF＝素材なし ----------
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
for d, e in (('APP', dict(YOMI_ART='1')), ('TEST', dict(YOMI_ART='1', TENGEL_TEST='1')), ('OFF', {})):
    subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, d)], check=True, stdout=subprocess.DEVNULL, env=dict({k: v for k, v in os.environ.items() if k not in ('TENGEL_TEST', 'YOMI_ART')}, TARGET='app', TENGEL_DATA_KEY='0' * 32, **e))
    p = os.path.join(SRV, d, 'index.html'); h = rd(p); a = "window.__NATIVE = location.protocol === 'tengel:';"; assert h.count(a) == 1; open(p, 'w', encoding='utf8').write(h.replace(a, 'window.__NATIVE = true;'))
art = Y.ROOT
if not HAVE:      # 素材の ない 所（写した ばかりの リポジトリ）では にせものの 素材（四角が 動く だけ）で 流れだけ 見る
    import yomi_dummy
    art = os.path.join(SRV, 'art'); yomi_dummy.make(art)
for d in ('APP', 'TEST'):
    for n in Y.want(): os.symlink(os.path.join(art, n), os.path.join(SRV, d, n))
h, o = rd(os.path.join(SRV, 'APP', 'index.html')), rd(os.path.join(SRV, 'OFF', 'index.html')); web = rd('src.html')
check('window.__YM = 1' in h and 'window.TengelYomi = {' in h and 'window.__YM = 1' not in o and 'window.TengelYomi = {' not in o, '素材が ある 作り方だけ 判定の演出の 部品が 入る')
srv = subprocess.Popen([sys.executable, '-c', """
import http.server,os,re,sys
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(self,*a): pass
    def do_GET(self):
        p=self.translate_path(self.path);m=re.fullmatch(r'bytes=(\\d+)-(\\d*)',self.headers.get('Range') or '')
        if not m or not os.path.isfile(p): return super().do_GET()
        n=os.path.getsize(p);a=int(m[1]);b=min(n-1,int(m[2]) if m[2] else n-1);self.send_response(206);self.send_header('Content-Type',self.guess_type(p));self.send_header('Content-Range',f'bytes {a}-{b}/{n}');self.send_header('Content-Length',str(b-a+1));self.send_header('Accept-Ranges','bytes');self.end_headers()
        with open(p,'rb') as f:
            f.seek(a);d=f.read(b-a+1)
            try: self.wfile.write(d)
            except OSError: return
os.chdir(sys.argv[2]);http.server.ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1])),H).serve_forever()
""", str(PORT), SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required']
FAKE = re.search(r'\nFAKE = """(.*?)"""', rd('test_native.py'), re.S).group(1)
OD = os.path.join(W, 'testdata', 'ocr'); L = lambda n: json.load(open(os.path.join(OD, n + '.json'), encoding='utf8'))['lines']; JPG = [os.path.join(OD, 'a_tanfuku_waku.jpg'), os.path.join(OD, 'c_sanrentan.jpg')]
LR = lambda L_, r: [dict(l, text=l['text'].replace('第9競走', f'第{r}競走').replace('9R', f'{r}R')) for l in L_]
ST = "()=>{ const s=window.TengelYomi&&TengelYomi.state(); return s?[s.phase,s.t,s.k,s.src]:null }"
GAP = "()=>document.querySelector('#result').getBoundingClientRect().top-document.querySelector('header.top').getBoundingClientRect().bottom"


def shot(pg, nm):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); pg.screenshot(path=os.path.join(SHOTS, 'v327_' + nm + '.png'))


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        if pg.locator('#gateGo').count() and not g.evaluate("e => e.classList.contains('fade')"):
            try: pg.locator('#gateGo').click(timeout=3000)
            except Exception: pass
        pg.wait_for_timeout(150)


NOW = "(()=>{ const R=Date; window.__off=new R('%s').getTime()-R.now(); class D extends R{ constructor(...a){ a.length?super(...a):super(R.now()+window.__off); } static now(){ return R.now()+window.__off; } } window.Date=D; })()"


def page(b, where='APP', calm=False, route=None, h_=812, w_=402, now=None):
    c = b.new_context(viewport={'width': w_, 'height': h_}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True, **(dict(reduced_motion='reduce') if calm else {})); c.add_init_script(FAKE)
    c.expose_binding('__saveBackup', lambda s_, t_: None); c.expose_binding('__marker', lambda s_, q_: {'ok': True, 'has': False, 'value': None}); c.route('**/__native/autobackup.json', lambda r_: r_.fulfill(status=404, body='not found'))
    c.route(re.compile(r'^https?://(?!localhost)'), lambda r: r.abort())
    if now: c.add_init_script(NOW % now)
    if route: route(c)
    pg = c.new_page(); pg.errs = []; pg.bad = []; pg.on('pageerror', lambda e: pg.errs.append(str(e)[:300])); pg.on('response', lambda r: pg.bad.append(r.url) if r.status >= 400 and '/ym_' in r.url else None)      # ほかの 素材（着せ替えの 絵 など）は この テストの アプリに 入れて いない
    pg.goto(B + where + '/'); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_function('()=>window.TengelFx&&window.TengelKisekae&&window.TengelWallet&&TengelWallet.total()>0', timeout=30000); pg.wait_for_timeout(900)
    # 読み取りに かかる 時間（端末の ふつうの 読み取り くらい）・演出の 段の 移り変わりを 覚える
    pg.evaluate("""async()=>{ const s=await window.claude.use('sample'), o=s.json; window.__slow=900; s.json=async function(...a){ await new Promise(r=>setTimeout(r,window.__slow)); return o.apply(s,a); };
      window.__ph=[]; let last=''; setInterval(()=>{ const s=window.TengelYomi&&TengelYomi.state(), k=s?s.phase+(s.k||''):''; if(k!==last){ last=k; __ph.push([k,Math.round(performance.now())]); } },10); }""")
    return pg


def read(pg, lines, files=JPG):
    pg.evaluate("L=>{ window.__ocrLines=L; window.__ph.length=0; window.__t0=performance.now(); }", lines); pg.set_input_files('#ocrFile', files)


phases = lambda pg: [x[0] for x in pg.evaluate('()=>__ph') if x[0] and not x[0].startswith('load')]      # load＝はじめの 1まいを ほどく 間（一瞬）
gone = lambda pg, ms=15000: pg.wait_for_function("()=>!TengelYomi.busy()&&!document.querySelector('#ocrBtn').disabled", timeout=ms)
RACE = [L('a_tanfuku_waku'), L('c_sanrentan')]
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=ARGS)
        print('■ ② 流れ（いつもの 壁紙）')
        pg = page(b); pt = pg.evaluate('()=>TengelWallet.total()')
        # 判定が 画面に 入った 時・演出が 出た 時・動きだした 時（ミリ秒）
        pg.evaluate("""()=>{ window.__tm={}; const m=document.querySelector('#ocrMsg'); new MutationObserver(()=>{ if(!__tm.read&&m.textContent.includes('読み取った')) __tm.read=performance.now(); }).observe(m,{childList:true,subtree:true,characterData:true}); setInterval(()=>{ const o=document.querySelector('#ymOv'); if(o&&!__tm.seen&&+getComputedStyle(o).opacity>.9) __tm.seen=performance.now(); },5); }""")
        read(pg, RACE); pg.wait_for_timeout(500)
        q = pg.evaluate("()=>({ov:!!document.querySelector('#ymOv'),busy:TengelYomi.busy(),msg:document.querySelector('#ocrMsg').textContent,y:scrollY})"); shot(pg, 'reading')
        check(not q['ov'] and not q['busy'] and '読み取り中' in q['msg'] and q['y'] == 0, f'読み取って いる 間：演出も「読み込み中」の 画面も 出さない（今までの 1行 だけ：{q["msg"].strip()[:14]}…）')
        pg.wait_for_function("()=>{ const s=TengelYomi.state(); return s&&s.phase==='film' }", timeout=8000)
        q = pg.evaluate("()=>{ const o=document.querySelector('#ymOv'), r=o.getBoundingClientRect(); return { s:TengelYomi.state(), sr:o.querySelector('.ysr').textContent, k:document.querySelector('#result .vkubun').textContent, muted:o.querySelector('video').muted, full:[r.width,r.height], top:document.elementFromPoint(200,400)===o } }")
        pg.wait_for_function("()=>__tm.seen&&__tm.read", timeout=3000); tm = pg.evaluate("()=>{ const f=__ph.find(x=>x[0].startsWith('film')); return [Math.round(__tm.seen-__tm.read),Math.round(f[1]-__tm.read)] }")
        check(tm[0] < 500 and tm[1] < 700, f'判定が 分かったら すぐ 出る（{tm[0]}ミリ秒で 画面 いっぱい・{tm[1]}ミリ秒で 動きだす）')
        check(q['s']['k'] == 'A' and q['s']['t'] == '01' and q['s']['src'] == 'ym_01_A.mp4' and q['sr'] == 'A層 堅 確定' and 'A層' in q['k'] and q['muted'] and q['full'] == [402, 812] and q['top'], f'A層の 動画（{q["s"]["src"]}・下の 判定は もう 出来て いる：{q["k"].strip()}）')
        lay = q['s']['lay']; check(abs(lay['w'] / lay['h'] - 9 / 16) < 1e-6 and lay['w'] == 402 and abs(lay['y'] - (812 - lay['h']) / 2) < .01, f'9:16 の 全体が まん中に 入る（{lay}）')
        pg.wait_for_timeout(400); q = pg.evaluate("()=>[TengelYomi.state().snd,document.querySelector('#ymOv').classList.contains('run'),+getComputedStyle(document.querySelector('#ymOv .yp')).opacity]"); check(q == [True, True, 0], f'音も 動画と いっしょに 鳴る（効果音 オン）・はじめの 1まいは どいて いる（{q}）'); pg.wait_for_timeout(1700); shot(pg, 'filmA')
        gone(pg); ph = pg.evaluate('()=>__ph'); dt = {x[0]: x[1] for x in ph}
        q = pg.evaluate("()=>{ const r=document.querySelector('#result').getBoundingClientRect(), h=document.querySelector('header.top').getBoundingClientRect(), t=document.querySelector('#toast'); return { gap:r.top-h.bottom, ov:!!document.querySelector('#ymOv'), toast:t.hidden?'':t.textContent, v:document.querySelector('#ymVh video').getAttribute('src'), ov2:getComputedStyle(document.documentElement).overflow } }")
        check(phases(pg) == ['openA', 'filmA', 'outA'] and 2900 < dt['outA'] - dt['filmA'] < 4200, f'流れは 出る → 動画 → 消える（動画は {dt["outA"] - dt["filmA"]}ミリ秒：{phases(pg)}）')
        check(0 <= q['gap'] <= 16 and not q['ov'] and q['v'] is None and not pg.evaluate("()=>!!document.querySelector('#bkOv')"), f'おわったら（締切済みの レース なので）判定の カードが 上の 帯の すぐ 下（{q["gap"]:.0f}px）・演出の 物は 残らない（動画も はなす）')
        check('締切済み' in q['toast'], f'演出の 間に 出た お知らせは おわって から 出し直す（{q["toast"][:24]}…）')
        check(pg.evaluate('()=>TengelWallet.total()') == pt - 1000 and '読み取った' in pg.evaluate("()=>document.querySelector('#ocrMsg').textContent"), 'ポイントは 1回分だけ・読み取りの お知らせは 前と 同じ'); shot(pg, 'after')
        bar = pg.evaluate("()=>__bridge.filter(x=>x.name==='statusBar').map(x=>x.payload.color)"); check(len(bar) >= 3 and bar[-2] == '#06193D' and bar[-1] == bar[-3], f'時計の 帯の 色：もとの 色 → 層の 色 → もとの 色（{bar}）')
        # とばす：動画の 間に タップ
        read(pg, RACE); pg.wait_for_function("()=>{ const s=TengelYomi.state(); return s&&s.phase==='film' }", timeout=30000); pg.wait_for_timeout(700); pg.evaluate("()=>{ window.__clk=0; document.addEventListener('click',()=>{ __clk++; }); }"); t = time.time(); pg.touchscreen.tap(200, 420); gone(pg, 3000); t = time.time() - t
        check(t < 1.2 and pg.evaluate('()=>__clk') == 0 and pg.evaluate('()=>TengelWallet.total()') == pt - 1000, f'タップで すぐ とばせる（{t:.1f}秒）・下の ボタンは 押されない・読み直しは 0P')

        print('■ ③ 壁紙と 絵・層と 動画')
        q = pg.evaluate("""async()=>{ const out=[]; for(const t of TengelKisekae.list()){ await TengelKisekae.apply(t.id); if(TengelKisekae.current()!==t.id) return [t.id,TengelKisekae.current()]; let c=0; for(const y of [0,180,420,760,1300,1e6]){ window.scrollTo({top:y,behavior:'instant'}); await new Promise(r=>requestAnimationFrame(r)); if(TengelYomi.covered()) c++; } out.push([t.id,t.name,TengelYomi.theme(),c]); } window.scrollTo({top:0,behavior:'instant'}); await TengelKisekae.apply('default'); return out; }""")
        cute = sorted(x[1] for x in q if x[2] == '02'); want = sorted(['暁の天宮', 'かわいいお馬さん', '招き馬', 'メリーゴーランド', '毛糸のお馬とロボット', '牧場', '牧場'])
        check(len(q) >= 36 and cute == want, f'壁紙 {len(q)}種類：かわいい 絵は {cute}・のこり {len(q) - len(cute)}種類は テンゲル')
        check(all(x[3] == 0 for x in q), f'どの 壁紙・どの 高さでも「ほかの 画面を 開いて いる」と まちがえない（{[x[1] for x in q if x[3]]}）')
        q = pg.evaluate("""async()=>{ const o=[]; for(const t of ['01','02']) for(const k of ['A','B','C0','C1','C2']){ const p=TengelYomi.play(k,{t}); await new Promise(r=>{ const i=setInterval(()=>{ const s=TengelYomi.state(); if(!s||s.phase==='film'||s.phase==='still'){ clearInterval(i); r(); } },20); }); const s=TengelYomi.state(), e=document.querySelector('#ymOv .ysr'); o.push([t,k,s&&s.phase,s&&s.src,e&&e.textContent]); TengelYomi.skip(); await p; } return o; }""")
        LB = {'A': ('A', 'A層 堅 確定'), 'B': ('B', 'B層 警戒 確定'), 'C0': ('C1', 'C層① 穴 確定'), 'C1': ('C2', 'C層② 穴 確定'), 'C2': ('C3', 'C層③ 穴 確定')}
        check(len(q) == 10 and all(x[2] == 'film' and x[3] == f'ym_{x[0]}_{LB[x[1]][0]}.mp4' and x[4] == LB[x[1]][1] for x in q), f'2つの 絵 × 5つの 判定 ＝ 10本が 合う（{[x[3] for x in q if x[2] != "film" or LB[x[1]][0] not in x[3]]}）')
        check("C0: 'C層①', C1: 'C層②', C2: 'C層③'" in src, '判定の 区分の 名前（C0＝①・C1＝②・C2＝③）と 同じ 決まり')
        # かわいい 壁紙で べつの レース（門別 9R・16頭：画像 3まい）を 読む → かわいい 絵の C層③
        pg.evaluate("()=>{ const w=TengelWallet, o=w.unlocked; w.unlocked=x=>x==='theme:cute'||o.call(w,x); return TengelKisekae.apply('cute'); }"); pg.wait_for_timeout(400); read(pg, [L('u_split_a'), L('u_split_b'), L('u_tri_b')], JPG + JPG[:1]); pg.wait_for_function("()=>{ const s=TengelYomi.state(); return s&&s.phase==='film' }", timeout=12000); a1 = pg.evaluate(ST); k = pg.evaluate("()=>document.querySelector('#result .vkubun').textContent.trim()"); pg.evaluate("()=>TengelYomi.skip()"); gone(pg); pg.wait_for_timeout(200); pg.evaluate('()=>__bk.close()')      # 日付の ない 画像 ＝ まだ 予約 できる レース → 「買い目を予約」の 画面を とじて から
        check(a1 == ['film', '02', 'C2', 'ym_02_C2.mp4'] and k.endswith('C層②') or a1 == ['film', '02', 'C3', 'ym_02_C3.mp4'] and k.endswith('C層③'), f'かわいいお馬さんの 壁紙で べつの レース：判定（{k}）と 同じ 層の かわいい 動画（{a1}）'); pg.evaluate("()=>TengelKisekae.apply('default')"); pg.wait_for_timeout(300)

        print('■ ④ いろいろな とき')
        y0 = pg.evaluate('()=>{ window.scrollTo(0,300); return scrollY }'); read(pg, [[{'text': 'ようこそ', 'x': .1, 'y': .1, 'w': .3, 'h': .03}]], JPG[:1]); pg.wait_for_timeout(300); gone(pg); pg.wait_for_timeout(300); ph = phases(pg)
        check(ph == [] and '見つからなかった' in pg.evaluate("()=>document.querySelector('#ocrMsg').textContent") and pg.evaluate('()=>scrollY') == y0, f'表の ない 画像：何も 流さず、今までの お知らせ（{ph}）')
        pg.evaluate('()=>{ window.__ocrAskManual=true }'); read(pg, [L('u_dark_tan')], JPG[:1]); pg.wait_for_selector('[data-k=ocrask]', timeout=30000); pg.wait_for_timeout(500); a1 = pg.evaluate("()=>[!!document.querySelector('#ymOv'),TengelYomi.busy()]"); pg.click('[data-ocrask=stop]'); gone(pg); pg.evaluate('()=>{ window.__ocrAskManual=false }')
        check(a1 == [False, False] and not any(x.startswith('film') for x in phases(pg)), f'足りない 項目が ある とき：演出は 出さずに 聞く（{a1}）')
        # 読み取りの 間に ほかの 画面へ：タブを かえた・画面 いっぱいの 窓（トレーニングセンターなど）を 開いた → 出さない（動かさない）
        read(pg, RACE); pg.wait_for_timeout(200); pg.click('.tabbar button[data-tab=rec]'); pg.wait_for_function("()=>document.querySelector('#ocrMsg').textContent.includes('読み取った')&&!document.querySelector('#ocrBtn').disabled", timeout=30000); pg.wait_for_timeout(500); a1 = [phases(pg), pg.evaluate("()=>document.querySelector('.tabbar button[data-tab=rec]').getAttribute('aria-selected')")]; pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(500)
        read(pg, RACE); pg.wait_for_timeout(200); pg.evaluate("()=>{ const d=document.createElement('div'); d.id='cvT'; d.style.cssText='position:fixed;inset:0;z-index:99999;background:#333'; document.body.appendChild(d); }"); pg.wait_for_function("()=>document.querySelector('#ocrMsg').textContent.includes('読み取った')&&!document.querySelector('#ocrBtn').disabled", timeout=30000); pg.wait_for_timeout(700); a2 = phases(pg); pg.evaluate("()=>document.querySelector('#cvT').remove()")
        check(a1 == [[], 'true'] and a2 == [] and 0 <= pg.evaluate(GAP) <= 16, f'読み取りの 間に ほかの タブ・ほかの 画面を 開いたら、演出で じゃま しない（{a1}・{a2}）・もどると 判定の カード')
        pg.evaluate("()=>TengelFx.set({sound:false})"); read(pg, RACE); pg.wait_for_function("()=>{ const s=TengelYomi.state(); return s&&s.phase==='film' }", timeout=30000); pg.wait_for_timeout(400); a1 = pg.evaluate("()=>TengelYomi.state().snd"); pg.evaluate("()=>TengelYomi.skip()"); gone(pg); pg.evaluate("()=>TengelFx.set({sound:true})"); check(a1 is False, '効果音 オフ：音なし')
        # アプリが うしろへ
        read(pg, RACE); pg.wait_for_function("()=>{ const s=TengelYomi.state(); return s&&s.phase==='film' }", timeout=30000)
        a1 = pg.evaluate("""async()=>{ Object.defineProperty(document,'hidden',{configurable:true,get:()=>true}); document.dispatchEvent(new Event('visibilitychange')); await new Promise(r=>setTimeout(r,60)); const s=TengelYomi.state(); delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); return s&&[s.phase,s.snd]; }"""); gone(pg); check(a1 == ['out', False], f'とちゅうで アプリが うしろへ：そこで おわって 音も 止まる（{a1}）')
        # 設定
        pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(700); s_ = pg.evaluate("()=>[...document.querySelectorAll('#setFx .fxrow')].map(r=>[r.querySelector('b').textContent,r.querySelector('.seg').dataset.fx,r.querySelector('[aria-pressed=true]').textContent])")
        pg.click('#setFx .seg[data-fx=yomi] button[data-v="0"]'); pg.wait_for_timeout(500); a1 = pg.evaluate("()=>[TengelFx.get().yomi,TengelFx.get().effects,TengelYomi.on(),document.querySelector('#toast').textContent]"); shot(pg, 'set')
        check([x[0] for x in s_] == ['的中エフェクト', '判定の演出', '演出を控えめにする', '効果音'] and s_[1][2] == 'オン' and a1 == [False, True, False, '判定の演出をオフにしたよ'], f'設定の「判定の演出」：はじめは オン・オフに できる（{a1}）')
        pg.reload(); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(1500); check(pg.evaluate("()=>TengelYomi.on()") is False, 'オフは 開き直しても 覚えて いる')
        pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(600); pg.evaluate("()=>window.scrollTo(0,0)"); pg.evaluate("L=>{window.__ocrLines=L}", RACE); pg.set_input_files('#ocrFile', JPG); pg.wait_for_function("()=>document.querySelector('#ocrMsg').textContent.includes('読み取った')", timeout=30000); a1 = pg.evaluate("()=>TengelYomi.busy()"); pg.wait_for_timeout(1200)
        g = pg.evaluate("()=>document.querySelector('#result').getBoundingClientRect().top-document.querySelector('header.top').getBoundingClientRect().bottom"); check(a1 is False and 0 <= g <= 16, f'オフの とき：演出なしで 判定の カードへ 進む（{g:.0f}px）')
        # 単勝5連勝
        pg.evaluate("()=>TengelFx.set({yomi:true})"); pg.click('.tabbar button[data-tab=win5]'); pg.wait_for_timeout(700); pg.locator('#w5Races [data-w5act=edit][data-i="0"]').click(); pg.wait_for_timeout(500); y0 = pg.evaluate('()=>scrollY'); pg.evaluate("L=>{window.__ocrLines=L}", [LR(RACE[0], 10), LR(RACE[1], 10)]); pg.set_input_files('#ocrFile', JPG)
        pg.wait_for_function("()=>{ const s=TengelYomi.state(); return s&&s.phase==='film' }", timeout=30000); a1 = pg.evaluate(ST); pg.evaluate("()=>TengelYomi.skip()"); pg.wait_for_function("()=>!TengelYomi.busy()", timeout=4000); a2 = pg.evaluate("()=>[scrollY,document.querySelector('.tabbar button[data-tab=win5]').getAttribute('aria-selected'),(JSON.parse(localStorage.getItem('tengel.win5')).races[0].form||{}).r]")
        check(a1[2] == 'A' and a2 == [y0, 'true', '10'], f'単勝5連勝の 読み込みでも 出る・入力の 場所は 動かさない（{a1}・{a2}）')
        check(not pg.errs and not pg.bad, f'エラー なし・読めない ファイル なし（{pg.errs[:2]}・{pg.bad[:2]}）'); pg.context.close()

        # 控えめ（視差効果を減らす）
        pg = page(b, calm=True); read(pg, RACE); pg.wait_for_function("()=>{ const s=TengelYomi.state(); return s&&s.phase==='still' }", timeout=30000); pg.wait_for_timeout(600)
        q = pg.evaluate("()=>{ const o=document.querySelector('#ymOv'); return [o.classList.contains('calm'),!!o.querySelector('.yst video'),(o.querySelector('.yp')||{getAttribute(){}}).getAttribute('src'),+getComputedStyle(o).opacity>.9] }"); shot(pg, 'calm'); gone(pg)
        check(q == [True, False, 'ym_01_A.webp', True] and not any(x.startswith('film') for x in phases(pg)) and not pg.errs, f'控えめ：動かない さいごの 1まいを ふわっと（{q}）'); pg.context.close()
        # 動画が 読めない・いつまでも 動かない
        for nm, rt in (('読めない', lambda c: c.route(re.compile(r'ym_.*\.mp4'), lambda r: r.abort())), ('動かない', lambda c: c.add_init_script("HTMLMediaElement.prototype.play=function(){return new Promise(()=>{})}"))):
            pg = page(b, route=rt); pg.evaluate('()=>{TengelYomi.T.WAKE=700}'); read(pg, RACE); pg.wait_for_function("()=>{ const s=TengelYomi.state(); return s&&s.phase==='still' }", timeout=30000); pg.wait_for_timeout(300); a1 = pg.evaluate("()=>document.querySelector('#ymOv .ylast').getAttribute('src')"); gone(pg)
            g = pg.evaluate("()=>document.querySelector('#result').getBoundingClientRect().top-document.querySelector('header.top').getBoundingClientRect().bottom"); check(a1 == 'ym_01_A.webp' and 0 <= g <= 16 and not pg.errs, f'動画が {nm} とき：さいごの 1まいを 出して 判定へ（{g:.0f}px）'); pg.context.close()
        # ポイントが 足りない
        pg = page(b); pg.evaluate("async()=>{ while(TengelWallet.total()>=1000){ await TengelWallet.readCharge({form:{date:'2026-10-20',venue:'あ',r:1+TengelWallet.total()/1000},ocr:{}}); } }"); read(pg, RACE); pg.wait_for_timeout(300); gone(pg); pg.wait_for_timeout(300); check(phases(pg) == [] and 'ポイントが足りないよ' in pg.evaluate("()=>document.querySelector('#ocrMsg').textContent"), f'ポイントが 足りない とき：何も 流さず お知らせ（{phases(pg)}）'); pg.context.close()
        # 読み取りの たしかめが いる とき（黄色の お知らせ）は お知らせの 所へ
        pg = page(b); lines = json.loads(json.dumps(RACE)); hit = [l for l in lines[0] if re.fullmatch(r'\d{4}m|.*1400m.*', l['text'])]
        pg.evaluate("""()=>{ const o=window.TengelOCR.parse; window.TengelOCR.parse=function(){ const d=o.apply(this,arguments); if(d) d._warn=[{k:'tanSum'}]; return d; }; }"""); read(pg, lines); pg.wait_for_function("()=>{ const s=TengelYomi.state(); return s&&s.phase==='film' }", timeout=30000); pg.evaluate('()=>TengelYomi.skip()'); gone(pg)
        q = pg.evaluate("()=>{ const w=document.querySelector('#ocrMsg [data-chk]'), h=document.querySelector('header.top').getBoundingClientRect().bottom; return w?[w.textContent.slice(0,40),w.getBoundingClientRect().top-h]:['',-1] }"); check(0 <= q[1] <= 16, f'たしかめる 所が ある とき：読み取りの お知らせの 所へ（{q}）'); pg.context.close()

        print('■ ⑥「買い目を予約」の 画面（発走の 前の レース：2026/10/14 18:05・いまは 17:00 に した 画面）')
        AM = '2026-10-14T17:00:00+09:00'
        film = lambda pg: (pg.wait_for_function("()=>{ const s=TengelYomi.state(); return s&&s.phase==='film' }", timeout=30000), pg.evaluate('()=>TengelYomi.skip()'), gone(pg), pg.wait_for_timeout(250))
        BK = """()=>{ const o=document.querySelector('#bkOv'); if(!o) return null; const hit=(x,y)=>{ const e=document.elementFromPoint(x,y); return !!(e&&o.contains(e)); }, W=innerWidth, H=innerHeight, q=(r,s)=>[...r.querySelectorAll(s)];
          return { head:o.querySelector('.msh h2').textContent.trim(), race:o.querySelector('.vkubun').textContent.replace(/\\s+/g,' ').trim(), cover:[hit(W/2,3),hit(20,H/2),hit(W/2,H-3),hit(W-20,H-60)], zones:q(o,'#bkZ .zone').length, btn:q(o,'#bkZ .bkgo').map(e=>[e.textContent.trim(),Math.round(e.getBoundingClientRect().width),Math.round(e.getBoundingClientRect().height)]),
            nums:q(o,'#bkZ .zone').map(z=>q(z,'.num').map(n=>n.textContent).join(' ')), nums2:q(document,'#result .zone').map(z=>q(z,'.num').map(n=>n.textContent).join(' ')), card:o.contains(document.querySelector('#recCard')), cls:document.documentElement.className, over:o.querySelector('.msb').scrollWidth-o.querySelector('.msb').clientWidth, txt:o.textContent }; }"""
        HOME = "()=>{ const c=document.querySelector('#recCard'); return [!document.querySelector('#bkOv'),c.parentNode.className,(c.previousElementSibling||{}).id,/mson|bkon/.test(document.documentElement.className)] }"
        AT = [True, 'result-col', 'result', False]; NOTO = "()=>{ const x=document.querySelector('#toast'); clearTimeout(x._tm); x.hidden=true; }"      # 知らせは 画面の 上に 出る（bkon）→ 重なりを 見る 前に 消す
        pg = page(b, now=AM); pt = pg.evaluate('()=>TengelWallet.total()'); bar0 = pg.evaluate("()=>__bridge.filter(x=>x.name==='statusBar').map(x=>x.payload.color).pop()")
        pg.evaluate("()=>{ window.__bkAt=null; new MutationObserver(()=>{ const o=document.querySelector('#bkOv'), s=TengelYomi.state(); if(o&&!__bkAt) __bkAt=[s&&s.phase,!!document.querySelector('#ymOv'),o.classList.contains('in')]; }).observe(document.body,{childList:true}); }")
        read(pg, RACE); pg.wait_for_function("()=>{ const s=TengelYomi.state(); return s&&s.phase==='film' }", timeout=30000); a0 = pg.evaluate("()=>!!document.querySelector('#bkOv')"); gone(pg); pg.wait_for_timeout(300); at = pg.evaluate('()=>__bkAt'); shot(pg, 'bk'); pg.evaluate(NOTO); q = pg.evaluate(BK)
        check(a0 is False and at and at[1] is True and at[2] is False and q and q['head'] == '買い目を予約' and q['race'].endswith('A層（固定）') and q['cover'] == [True] * 4, f'演出が おわる 時（まだ かくれて いる 間）に 出て いる・画面 いっぱい（上の 帯・下の タブ・丸い ボタンは 見えない：{q and [q["race"], q["cover"]]}）')
        check(q['zones'] >= 2 and len(q['btn']) == q['zones'] and all(x[0] == '買い目を予約' and x[1] > 280 and x[2] >= 44 for x in q['btn']) and q['nums'] == q['nums2'] and all(q['nums']) and q['card'] and 'mson' in q['cls'] and q['over'] <= 0 and '人気順位' not in q['txt'] and '全文コピー' not in q['txt'],
              f'ゾーン {q["zones"]}つ：番号は 判定の カードと 同じ・大きい「買い目を予約」（{q["btn"][0]}）・買い目の カードは 中・ほかの ものは 出さない')
        check(pg.evaluate("()=>__bridge.filter(x=>x.name==='statusBar').map(x=>x.payload.color).pop()") == bar0, f'時計の 帯は いつもの 色（{bar0}）')
        # ゾーンの ボタン → その 推奨の 行が 開いて 見える 所へ・知らせは 画面の 上
        pg.click('#bkZ [data-zrsv="1"]'); pg.wait_for_timeout(900); q = pg.evaluate("""()=>{ const l=document.querySelector('#recCard .rline.open'), b=document.querySelector('#bkB').getBoundingClientRect(), t=document.querySelector('#toast'), r=t.getBoundingClientRect(), e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
          return { n:document.querySelectorAll('#recCard .rline').length, lab:l&&l.querySelector('.rlz').textContent.trim(), top:l?Math.round(l.getBoundingClientRect().top-b.top):-1, on:l?l.querySelectorAll('.num:not(.off)').length:0, toast:t.hidden?'':t.textContent, tup:t===e||t.contains(e), y:scrollY }; }"""); shot(pg, 'bk_row')
        check(q['n'] == 1 and q['lab'].startswith('第2 ') and 0 <= q['top'] <= 16 and q['on'] >= 2 and '行を足したよ' in q['toast'] and q['tup'] and q['y'] == 0, f'第2の「買い目を予約」→ 第2の 行が 開いて すぐ 見える（上から {q["top"]}px・{q["lab"]}）・知らせも 見える')
        pg.click('#recCard [data-k=rldone]'); pg.wait_for_timeout(400); pg.click('#recCard [data-rsv=reserve]'); pg.wait_for_selector('#rsvOk [data-ro=ok]', timeout=6000); pg.wait_for_timeout(600); shot(pg, 'bk_ok')
        q = pg.evaluate("()=>[document.querySelector('#rsvOkT').textContent,scrollY,document.querySelector('#rsvBtn .rvn').textContent,TengelWallet.total()]"); h = pg.evaluate(HOME)
        check(q == ['予約できたよ！', 0, '1', pt - 1000] and h == AT, f'予約 → 画面が とじて「予約できたよ！」・買い目の カードは もとの 所へ・画面は 上（つぎの 画像を 読める）（{q}・{h}）')
        pg.wait_for_timeout(300); pg.click('#rsvOk [data-ro=ok]'); pg.wait_for_function("()=>!document.querySelector('#rsvOk')&&!document.querySelector('.rofly')", timeout=6000)
        # もう一度 読む（0P）→ 予約ずみ → 選び直し → 閉じる
        read(pg, RACE); film(pg); q = pg.evaluate(BK); shot(pg, 'bk_done'); a1 = [x[0] for x in q['btn']]; t1 = pg.evaluate("()=>document.querySelector('#recCard').innerText")
        check(a1.count('予約済み') == 1 and a1[1] == '予約済み' and '予約済み（結果待ち）' in t1 and pg.evaluate('()=>TengelWallet.total()') == pt - 1000, f'もう一度 読む（0P）：予約した ゾーンは「✓ 予約済み」・買い目の カードは「予約済み」（{a1}）')
        pg.click('#recCard [data-rsv=redo]'); pg.wait_for_timeout(300); a1 = pg.evaluate("()=>[document.querySelectorAll('#bkOv #recCard .rline.fin').length,!!document.querySelector('#recCard [data-rsv=back]')]"); pg.click('#recCard [data-rsv=back]'); pg.wait_for_timeout(200)
        pg.click('#bkOv .msh [data-bk=close]'); pg.wait_for_timeout(300); h = pg.evaluate(HOME); g = pg.evaluate(GAP); t2 = pg.evaluate("()=>document.querySelector('#recCard').innerText")
        check(a1 == [1, True] and h == AT and 0 <= g <= 16 and t1 == t2, f'「選び直して予約し直す」も この 画面で・「閉じる」→ いつもの 判定の カードの 所（{g:.0f}px）・買い目の カードは もとの 所へ（{h}）')
        # いつもの 判定の 画面の ボタンは 今までどおり（下の 買い目の カードへ 動く）
        pg.click('#result [data-zrsv="0"]'); pg.wait_for_timeout(900); a1 = pg.evaluate("()=>[!!document.querySelector('#bkOv'),Math.round(document.querySelector('#recCard .rline.open').getBoundingClientRect().top-document.querySelector('header.top').getBoundingClientRect().bottom)]"); check(a1[0] is False and 0 <= a1[1] <= 16, f'判定タブの「買い目を予約」は 今までどおり（{a1}）'); pg.click('#recCard [data-rsv=back]'); pg.wait_for_timeout(300)      # 予約済みの レースで 押したので「選び直し」→ やめて おく
        # Esc・「判定の画面を見る」・タブを かえる・記録へ
        read(pg, RACE); film(pg); pg.keyboard.press('Escape'); pg.wait_for_timeout(200); a1 = pg.evaluate(HOME); read(pg, RACE); film(pg); pg.click('#bkB > .row [data-bk=close]'); pg.wait_for_timeout(200); a2 = pg.evaluate(HOME)
        read(pg, RACE); film(pg); pg.click('#recCard [data-rsv=result]'); pg.wait_for_timeout(500); a3 = [pg.evaluate(HOME), pg.evaluate("()=>document.querySelector('.tabbar [data-tab=rec]').getAttribute('aria-selected')")]; pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(400)
        check(a1 == AT and a2 == AT and a3 == [AT, 'true'], f'Esc・「判定の画面を見る」・「結果を入れる（記録タブ）」でも きれいに とじる（{a1[0]}・{a2[0]}・{a3[1]}）')
        # 諦める
        read(pg, [LR(RACE[0], 8), LR(RACE[1], 8)]); film(pg); q = pg.evaluate(BK); pg.click('#recCard [data-rsv=give]'); pg.wait_for_function("()=>!document.querySelector('#bkOv')", timeout=5000); pg.wait_for_timeout(300); a1 = pg.evaluate("()=>[document.querySelector('#toast').textContent,document.querySelector('#recCard').innerText.includes('諦めたレース'),scrollY]")
        check('8R' in q['race'] and '諦めたレース' in a1[0] and a1[1] and a1[2] == 0 and pg.evaluate(HOME) == AT, f'「このレースを諦める」→ とじる（{a1[0]}）')
        # 演出が オフ：読み取りの すぐ あとに
        pg.evaluate("()=>TengelFx.set({yomi:false})"); read(pg, [LR(RACE[0], 7), LR(RACE[1], 7)]); pg.wait_for_selector('#bkOv', timeout=30000); a1 = pg.evaluate("()=>[document.querySelector('#bkOv').classList.contains('in'),!!document.querySelector('#ymOv')]"); pg.wait_for_timeout(500); q = pg.evaluate(BK); check(a1 == [True, False] and '7R' in q['race'], f'「判定の演出」が オフの とき：読み取ったら すぐ この 画面（{a1}・{q["race"]}）')
        # 発走の 1分後を すぎた → 自分で とじる
        pg.evaluate("()=>{ window.__off+=66*60000; document.dispatchEvent(new Event('visibilitychange')); }"); pg.wait_for_timeout(700); a1 = [pg.evaluate(HOME), pg.evaluate("()=>document.querySelector('#recCard').innerText.includes('締切済み')")]; check(a1 == [AT, True], f'開いて いる 間に 発走の 1分後を すぎた → 自分で とじて 締切済みに（{a1}）')
        read(pg, [LR(RACE[0], 6), LR(RACE[1], 6)]); pg.wait_for_function("()=>document.querySelector('#ocrMsg').textContent.includes('締切済み')", timeout=30000); pg.wait_for_timeout(900); check(pg.evaluate("()=>!document.querySelector('#bkOv')") and 0 <= pg.evaluate(GAP) <= 16, '締切済みの レース：この 画面は 出さずに 判定の カードへ')
        check(not pg.errs, f'エラー なし（{pg.errs[:2]}）'); pg.context.close()
        # 確かめる 所が ある・読み取りの 間に ほかの 画面・単勝5連勝
        pg = page(b, now=AM); pg.evaluate("""()=>{ const o=window.TengelOCR.parse; window.TengelOCR.parse=function(){ const d=o.apply(this,arguments); if(d&&window.__wn) d._warn=[{k:'tanSum'}]; return d; }; window.__wn=1; }"""); read(pg, RACE); film(pg); a1 = pg.evaluate("()=>(document.querySelector('#bkOv .bkw')||{textContent:''}).textContent"); shot(pg, 'bk_warn')
        pg.click('#bkOv [data-bk=chk]'); pg.wait_for_timeout(250); q = pg.evaluate("()=>{ const w=document.querySelector('#ocrMsg [data-chk]'); return [w.textContent.includes('確かめてね：'),w.getBoundingClientRect().top-document.querySelector('header.top').getBoundingClientRect().bottom] }"); check('確かめてね' in a1 and '単勝' in a1 and q[0] and 0 <= q[1] <= 16 and pg.evaluate(HOME) == AT, f'数字を 確かめる 所が ある とき：この 画面の 上に 出す →「読み取った所を見る」で お知らせの 所へ（{a1[:30]}…）'); pg.evaluate('()=>{ window.__wn=0 }')
        read(pg, RACE); pg.wait_for_timeout(200); pg.evaluate("()=>{ const d=document.createElement('div'); d.id='cvT'; d.style.cssText='position:fixed;inset:0;z-index:99999;background:#333'; document.body.appendChild(d); }"); pg.wait_for_function("()=>document.querySelector('#ocrMsg').textContent.includes('読み取った')&&!document.querySelector('#ocrBtn').disabled", timeout=30000); pg.wait_for_timeout(600); a1 = pg.evaluate("()=>!!document.querySelector('#bkOv')"); pg.evaluate("()=>document.querySelector('#cvT').remove()")
        pg.click('.tabbar button[data-tab=win5]'); pg.wait_for_timeout(700); pg.locator('#w5Races [data-w5act=edit][data-i="0"]').click(); pg.wait_for_timeout(500); read(pg, [LR(RACE[0], 10), LR(RACE[1], 10)]); film(pg); a2 = pg.evaluate("()=>!!document.querySelector('#bkOv')")
        check(a1 is False and a2 is False and not pg.errs, f'読み取りの 間に ほかの 画面を 開いた・単勝5連勝の 入力中：出さない（{a1}・{a2}）'); pg.context.close()
        # 小さい iPhone・かわいい 壁紙と 暗い 壁紙：はみ出さない・ボタンが 押せる 大きさ
        out = []
        for w_, h_, th in ((375, 647, 'default'), (320, 548, 'cute'), (440, 894, 'gold')):
            pg = page(b, now=AM, w_=w_, h_=h_)
            if th != 'default': pg.evaluate("t=>{ const w=TengelWallet, o=w.unlocked; w.unlocked=x=>x==='theme:'+t||o.call(w,x); return TengelKisekae.apply(t); }", th); pg.wait_for_timeout(400)
            read(pg, [L('u_split_a'), L('u_split_b'), L('u_tri_b')], JPG + JPG[:1]); film(pg); pg.evaluate(NOTO); q = pg.evaluate(BK); shot(pg, f'bk_{w_}_{th}')
            a1 = pg.evaluate("()=>{ const W=innerWidth; return [...document.querySelectorAll('#bkOv .msh *, #bkOv #bkZ *')].filter(e=>{ const r=e.getBoundingClientRect(); return r.width&&(r.right>W+.5||r.left<-.5); }).length }")
            out.append((w_, th, q and q['zones'], q and q['over'], a1, q and min(x[2] for x in q['btn']), q and q['cover'] == [True] * 4, pg.errs)); pg.context.close()
        check(all(x[2] == 3 and x[3] <= 0 and x[4] == 0 and x[5] >= 44 and x[6] and not x[7] for x in out), f'小さい iPhone・ほかの 壁紙・ゾーン 3つ でも はみ出さない（{[x[:6] for x in out]}）')

        print('■ テスト版の ボタン・素材なしの 作り方')
        pg = page(b, 'TEST'); pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(900); q = pg.evaluate("()=>[...document.querySelectorAll('#setTest [data-test=ym]')].map(e=>e.dataset.t+e.dataset.k+e.textContent)"); n0 = pg.evaluate('()=>TengelWallet.total()')
        pg.locator('#setTest [data-test=ym][data-t="02"][data-k=C1]').click(); pg.wait_for_function("()=>{ const s=TengelYomi.state(); return s&&s.phase==='film' }", timeout=8000); a1 = pg.evaluate(ST); pg.wait_for_timeout(2100); shot(pg, 'film02'); pg.wait_for_function("()=>!TengelYomi.busy()", timeout=6000)
        check(len(q) == 10 and q[0] == '01AA層' and q[9] == '02C2C層③' and a1 == ['film', '02', 'C2', 'ym_02_C2.mp4'] and pg.evaluate('()=>TengelWallet.total()') == n0 and pg.locator('#setTest [data-test=ymall]').count() == 1 and not pg.errs, f'テスト版：10種類を ボタンで 試せる・ポイントは 使わない（{a1}）'); pg.context.close()
        pg = page(b, 'OFF'); q = pg.evaluate("()=>[typeof window.TengelYomi,!!document.querySelector('#setFx .seg[data-fx=yomi]')]"); pg.evaluate("L=>{window.__ocrLines=L}", RACE); pg.set_input_files('#ocrFile', JPG); pg.wait_for_function("()=>document.querySelector('#ocrMsg').textContent.includes('読み取った')", timeout=30000); pg.wait_for_timeout(500)
        check(q == ['undefined', False] and pg.evaluate('()=>[scrollY,!!document.querySelector("#ymOv"),!!document.querySelector("#bkOv")]') == [0, False, False] and not pg.errs and not pg.bad, f'素材が ない 作り方（GitHub の Mac など）：今までどおり（{q}・{pg.bad[:2]}）'); pg.context.close(); b.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)
print('\nぜんぶ OK' if not fails else f'\nNG {len(fails)}こ：' + ' / '.join(fails)); sys.exit(1 if fails else 0)
