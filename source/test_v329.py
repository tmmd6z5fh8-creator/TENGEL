# 第4.329版（2027.01.01-1）の テスト：結果ボード 35枚（rboard.js・kisekae/rb_art.py）
#   python3 test_v329.py        （SHOTS=フォルダ で 画面を 写す・ONLY=code,art,all,rows,flow,snd,share,sb,back で えらんで 回す・ios/rb_assets が ある とき だけ 絵の テスト）
#   まさちゃん 2026/12/31 23:18「結果ボードを変える！ 初期からある結果ボードは、壁紙のポイントより5000Pマイナスして入れて解放できるようにして！ 課金解放の壁紙パックと同じ条件で解放にして！
#     結果ボード課金は同じで条件で解放にして！元々あるやつと入れ替えて！ ウルトラパックも壁紙のポイントより5000Pマイナスして解放できるように入れて！」（TENGER_Results_01-36_Checked.zip）
#   解放・値段・選び方・設定の カードは test_points.js と test_native.py。ここは 出す 所：
#   ① 絵：35枚 × 5色が ぜんぶ 読める・字を 置く 所（見出し・小見出し・帯・行）は どの 絵でも 紺の 板の 上 だけ
#   ② 画面の 大きさ（7つ）× 結果の 種類 × 券種の 数（1〜9・単勝5連勝・組番が 多い 行）：はみ出さない・重ならない・字が 小さすぎない・「閉じる」「シェア」が 画面の 中
#   ③ 本番の 流れ：その 演出の ボードと 同じ 時に 出る・出おわったら うしろの 舞台を 止める・控えめ／的中エフェクト オフ
#   ④ 音：ボードの 音は 1回・演出の 音は 消える・効果音 オフでは 鳴らない・閉じると 止まる
#   ⑤ シェア：絵 ぜんぶ・ボタンと 動画は 写さない ⑥ 時計の 帯の 色 ⑦ 絵が 読めない・素材が ない → 壁紙の ボード
import json, os, re, shutil, subprocess, sys, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, W); sys.path.insert(0, os.path.join(W, 'kisekae'))
SRV = os.path.join(W, 'srv_v329'); PORT = 8929; APP = f'http://localhost:{PORT}/APP/'
SHOTS = os.environ.get('SHOTS'); fails = []; ONLY = os.environ.get('ONLY', '')
on = lambda k: not ONLY or k in ONLY.split(',')
rd = lambda p: open(p, encoding='utf8').read()


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


import rb_art as RB
rbj, fx, ks, pui, pj, bp, bi = rd('rboard.js'), rd('fx.js'), rd('kisekae.js'), rd('points_ui.js'), rd('points.js'), rd('build_pwa.py'), rd('build_ios.py')
strip = lambda s: re.sub(r'(?m)^\s*//.*$|(?<=[;{}),])\s*//.*$', '', s)
if on('code'):
    print('■ コード')
    check("import rb_art as _rb" in bp and "open('rboard.js', encoding='utf8')" in bp and "RB_ART='1' if rb_have else '0'" in bi and 'rb_have = _rb.files()' in bi and 'ios/rb_assets/' in rd('.gitignore'), 'build_pwa.py・build_ios.py：結果ボードの コードと 素材を 入れる（素材は リポジトリに 入れない）')
    check(not os.path.exists('bcx.js') and not os.path.exists('bcx_art.js') and not re.search(r'\bbcpic\b|TengelBoardArt|__BCP|bcx_hb_|noWall|boardWall|boardFits|boardNextReady', strip(fx) + strip(ks) + strip(pui) + strip(pj) + strip(rbj)) and '\nASSETS = {}\n' in rd('kisekae/build_fx.py'), '前の 結果ボード（絵の ボード・ボードを持つ馬）の コードは ない')
    check(all(x in fx for x in ("me.pic = T.decorate(me.stage, { kind: me.kind, n: me.spec.streak, quiet: me.quiet && !me.bcItem, calm: calm(), item: me.bcItem || '', v: me.bcItem ? me.bcV : '', pv: !!me.bcItem, share: shareable(me)", 'function soft(sec) {', "function board(spec, kind) {", 'board: board, soft: soft,'))
          and "{ sel: '#fxOv', data: true }" in ks and "'#ymOv', '#fxOv', '#planHost'" in ks, 'fx.js・kisekae.js：結果の 画面から よぶ 所・演出の 音を すっと 消す・時計の 帯の 色')
    check(not re.search(r'\bon(click|error|load)=', rbj) and '(?<' not in rbj and subprocess.run(['node', '--check', 'rboard.js']).returncode == 0 and rbj.count('clearTimeout(t._tm); t._tm = setTimeout(') == 1, 'rboard.js：書き方（インラインの on〜・後読み なし・お知らせの 時計は 1つ）')
    BL = json.load(open(os.path.join(RB.S, 'App', 'result_boards', 'BoardLayout.json'), encoding='utf8')) if os.path.exists(os.path.join(RB.S, 'App', 'result_boards', 'BoardLayout.json')) else None
    txt = json.dumps(BL) if BL else ''
    check(not BL or all(str(v) in txt for v in (165, 768, 929, 1345, 389, 2052, 691, 2172)), 'もらった BoardLayout.json の 場所（紺の 板 165,768〜929,1345・閉じる 389,2052〜691,2172）')
    q = 1080 / 390; ln = lambda a: re.search(a, rbj).groups()
    pl = [float(x) for x in ln(r"\.rbl \.rbp\{position:absolute;left:([\d.]+)px;top:([\d.]+)px;width:([\d.]+)px;height:([\d.]+)px")]; cl = [float(x) for x in ln(r"\.rbb \.rbc\{position:absolute;left:([\d.]+)px;top:0;width:([\d.]+)px")]
    check(all(abs(a * q - b) < 1.5 for a, b in zip(pl, (165, 768, 764, 577))) and abs(cl[0] * q - 389) < 1.5 and abs(cl[1] * q - 302) < 1.5 and 'const y = Math.min(741,' in rbj and abs(741 * q - 2052) < 1.5, f'rboard.js の 場所は BoardLayout と 同じ（板 {pl}・閉じる {cl}）')
    import build_fonts as BF
    have = set(rd('ios/fonts/ks/chars_body.txt')); need = set(BF.body_chars()) - have
    check(not need and "'rboard.js'" in rd('kisekae/build_fonts.py'), f'ボードの 名前と 画面の 字は 着せ替えの しぼった 字に ある（{"".join(sorted(need)) or "足りない 字 なし"}）')
    legal, man, l7, l9 = rd('legal/build_legal.py'), rd('manual/content_app.html'), rd('store/listing7.py'), rd('store/listing9.py')
    check('ボードを持つ馬' not in man + legal + l7 + l9 and '馬の飾りに変え' not in man + l7 + l9 and '結果ボード6枚' in legal and '壁紙とおそろいの絵のボード（35枚）' in man and '読み込んだレース5つごとに1枚' in man and '5,000P安い' in man and '35枚' in l7 and '35枚' in l9 and '10 boards, one per 5 races read' in l7, '説明書・規約・掲載文・審査メモも 新しい 結果ボードに')

ON = bool(RB.files())
if not ON:
    print('※ 結果ボードの 素材（ios/rb_assets）が ないので、画面の テストは しない'); print('結果：', 'OK' if not fails else f'NG {len(fails)}'); sys.exit(1 if fails else 0)

from PIL import Image
import numpy as np
if on('art'):
    print('■ 絵')
    # 字を 置く 所（390×845 の 点 → 1080×2340）：下の 画面の テスト（rows）で 出る いちばん 広い 形。見出し（はば 252）は 上 13.4・小見出し・帯・行
    P = (59.6, 277.3); box = lambda x0, y0, x1, y1: tuple(int(round(v * 1080 / 390)) for v in (P[0] + x0, P[1] + y0, P[0] + x1, P[1] + y1))
    # n＝ふつう（見出し 31px）・m＝4行から・z＝帯（金と 虹だけ）
    B = {'n': [box(12, 17, 264, 47), box(60, 58, 216, 72), box(10.1, 88.9, 268.3, 202.3)], 'm': [box(80, 13.6, 196, 38), box(60, 45, 216, 58), box(10.1, 62.5, 268.3, 202.3)], 'z': [box(20, 13.6, 256, 37), box(60, 42.5, 216, 55), box(7, 57, 269, 77), box(10.1, 78, 268.3, 202.3)]}
    worst, sizes = [], set(); navy = np.array([1, 20, 59])
    for i in RB.IDS:
        for v in RB.VAR:
            im = Image.open(os.path.join(RB.ROOT, RB.img(i, v))).convert('RGB'); sizes.add(im.size); a = np.asarray(im, np.int16)
            for k, bs in B.items():
                if k == 'z' and v == 'm': continue
                if v == 'm' and k == 'n': bs = [box(82, 17, 194, 47)] + bs[1:]      # ハズレの 見出しは みじかい（はば 105）
                if v in 'c' and k == 'n': bs = [box(74, 17, 202, 47)] + bs[1:]
                for j, (x0, y0, x1, y1) in enumerate(bs):
                    d = np.abs(a[y0:y1, x0:x1] - navy).max(2) > 26; worst.append((round(float(d.mean()) * 100, 2), i, v, k, j))
    worst.sort(reverse=True)
    check(sizes == {(1080, 2340)} and worst[0][0] < 1.2, f'35枚 × 5色 ＝ 175枚：1080×2340・見出し／小見出し／帯／行の 下は 紺の 板 だけ（板で ない 所 いちばん 多くて {worst[0][0]}%：{worst[:3]}）')
    mk = Image.open(os.path.join(RB.ROOT, RB.MASK)); al = np.asarray(mk.convert('RGBA'))[..., 3]
    check(mk.size == (RB.MV[2] // 2, RB.MV[3] // 2) and max(al[0].max(), al[-1].max(), al[:, 0].max(), al[:, -1].max()) == 0 and al.max() == 255 and RB.MV[1] + RB.MV[3] < 748, f'歯車時計の チェーンの 形：四角の はしは すき通し・結果の 板に かからない（{RB.MV}）')

from playwright.sync_api import sync_playwright
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, TARGET='app', TENGEL_DATA_KEY='0' * 32, RB_ART='1', YOMI_ART='0'))
p = os.path.join(SRV, 'APP', 'index.html'); h = rd(p); open(p, 'w', encoding='utf8').write(h.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
from assets_dir import adir, NAMES
for d in [adir(n) if n in NAMES else os.path.join('ios', n) for n in ('fx_assets', 'push_assets', 'rb_assets', 'ultra_assets')]:
    for f in (os.listdir(d) if os.path.isdir(d) else ()):
        q = os.path.join(SRV, 'APP', f)
        if os.path.isfile(os.path.join(d, f)) and not os.path.lexists(q): os.symlink(os.path.abspath(os.path.join(d, f)), q)
srv = subprocess.Popen([sys.executable, os.path.join(W, 'range_http.py'), str(PORT), SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
FAKE = re.search(r'\nFAKE = """(.*?)"""', rd('test_native.py'), re.S).group(1)
SPEC = """(k, n) => {
  const C = { big: [8, 6, 2], sd: [11, 6, 2], sgd: [11, 8, 2], gk: [11, 8, 2] }[k], hit = k !== 'miss';
  if (n === 'w5') { const Z = ['人気', '中穴', '大穴', '超大穴', '超超大穴'], R = [1, 5, 8, 11, 14]; return { n: 16, w5: [0, 1, 2, 3, 4].map(i => ({ mk: '①②③④⑤'[i], label: (7 + i) + 'R', no: [3, 7, 9, 12, 16][i], n: 16, hit: !(k === 'miss' && i === 3), zone: Z[i], rank: R[i] })) }; }
  if (n === 'many') return { r: 12, n: 18, ranks: { 11: 11, 14: 14, 17: 17, 12: 8 }, rows: [{ t: '3連単', state: hit ? '的中' : '不的中', hits: hit ? [[11, 14, 17]] : [], n: 60 }, { t: 'ワイド', state: hit ? '的中' : '不的中', hits: hit ? [[11, 14], [11, 17], [14, 17]] : [], n: 9 }, { t: '3連複', state: hit ? '的中' : '返還', hits: hit ? [[11, 14, 17], [11, 12, 14]] : [], n: 20 }] };
  let rows = [{ t: '3連単', state: C ? '的中' : '不的中', hits: C ? [C] : [], n: 18 }, { t: '馬単', state: hit ? '的中' : '不的中', hits: hit ? [(C || [6, 2]).slice(0, 2)] : [], n: 9 }, { t: 'ワイド', state: '不的中', hits: [], n: 6 }];
  if (n < 3) rows = rows.slice(0, n);
  if (n > 3) rows = rows.concat([{ t: '馬連', state: hit ? '的中' : '不的中', hits: hit ? [[6, 8]] : [], n: 3 }, { t: '3連複', state: '不的中', hits: [], n: 4 }, { t: '単勝', state: '不的中', hits: [], n: 1 }, { t: '複勝', state: hit ? '的中' : '不的中', hits: hit ? [[8], [6], [2]] : [], n: 3 }, { t: '枠複', state: '不的中', hits: [], n: 2 }, { t: '枠単', state: '不的中', hits: [], n: 2 }].slice(0, n - 3));
  return { r: 9, n: 14, rows, ranks: { 11: 11, 8: 8, 2: 2, 6: 1, 10: 3 } };
}"""
# 字と ボタンの 場所の 点検
GEO = """()=>{ const L=document.querySelector('#fxOv .rbl'), p=L.querySelector('.rbp'), P=p.getBoundingClientRect(), W=innerWidth, H=innerHeight, out=[], g=TengelBoard.now().geo, k=g.c;
  const R=e=>{ const r=e.getBoundingClientRect(); return [r.left,r.top,r.right,r.bottom]; }, rows=[...p.querySelectorAll('.rbr>li')], fs=e=>parseFloat(getComputedStyle(e).fontSize)*k, inP=r=>r[0]>=P.left-.5&&r[1]>=P.top-.5&&r[2]<=P.right+.5&&r[3]<=P.bottom+.5;
  [...p.querySelectorAll('.rbh,.rbz,.rbr>li')].forEach(e=>{ if(!inP(R(e))) out.push('はみ出し '+e.className+' '+R(e).map(Math.round)); });
  rows.forEach((li,i)=>{ const b=li.getBoundingClientRect(); [...li.children].forEach(c=>{ const r=c.getBoundingClientRect(); if(r.right>b.right-2||r.left<b.left+2||r.top<b.top-.6||r.bottom>b.bottom+.6) out.push('行'+i+' '+c.className+' '+[r.left-b.left,b.right-r.right,r.top-b.top,b.bottom-r.bottom].map(x=>x.toFixed(1))); }); });
  const z=p.querySelector('.rbz'), seq=[p.querySelector('.rbh'),p.querySelector('.rbs'),z,...rows].filter(Boolean).map(R); for(let i=0;i<seq.length;i++)for(let j=i+1;j<seq.length;j++){ const a=seq[i],b=seq[j]; if(Math.min(a[2],b[2])-Math.max(a[0],b[0])>1&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>(i<2?3.4:1)) out.push('重なり '+i+'-'+j); }
  if(z){ const b=z.getBoundingClientRect(); [...z.children].forEach(c=>{ const r=c.getBoundingClientRect(); if(r.right>b.right-1||r.left<b.left+1) out.push('帯 '+c.textContent); }); }
  const bt=[...L.querySelectorAll('.rbb button,.rbv button')].map(e=>[e.textContent.trim(),R(e)]); bt.forEach(([t,r])=>{ if(r[0]<3||r[2]>W-3||r[1]<0||r[3]>H-2) out.push('ボタン '+t+' '+r.map(Math.round)); }); if(bt.length&&bt[0][1][1]<(748+617)/1080*390*k+g.oy) out.push('閉じるが 板に');
  const im=R(L.querySelector('.rbbg')); if(im[0]>.6||im[1]>.6||im[2]<W-.6||im[3]<H-.6) out.push('絵の 外が 見える '+im.map(Math.round));
  return { out, f:Math.min(...rows.map(e=>+fs(e).toFixed(1))), t:+fs(p.querySelector('.rbh')).toFixed(1), z:z?+fs(z).toFixed(1):0, n:rows.length }; }"""
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])

        def start(w=390, hh=844, sat=47, sab=34, dpr=1):
            cx = b.new_context(viewport={'width': w, 'height': hh}, device_scale_factor=dpr, locale='ja-JP', timezone_id='Asia/Tokyo')
            cx.expose_binding('__saveBackup', lambda s_, t: None); cx.expose_binding('__marker', lambda s_, q: {'ok': True, 'has': False, 'value': None}); cx.add_init_script(FAKE); cx.route(re.compile(r'^https?://(?!localhost)'), lambda r: r.abort())
            pg = cx.new_page(); pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e)[:300])); pg.goto(APP); pg.wait_for_timeout(1200)
            if pg.locator('#gateGo').count(): pg.click('#gateGo'); pg.wait_for_timeout(700)
            pg.wait_for_function("()=>window.TengelFx&&window.TengelBoard&&window.TengelKisekae&&window.TengelWallet", timeout=30000); pg.wait_for_timeout(300)
            pg.evaluate("a=>{ const s=document.documentElement.style; s.setProperty('--top-inset',a[0]+'px'); s.setProperty('--bottom-inset',a[1]+'px'); }", [sat, sab]); return pg

        def done(pg, ms=9000):
            try: pg.wait_for_function("()=>{const n=TengelBoard.now();return n&&n.on&&n.end}", timeout=ms); ok = True
            except Exception: ok = False
            pg.evaluate("()=>document.fonts.ready.then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))"); return ok

        def real(pg, k, i, n=3, tap=True, st=1):      # 本番の 流れ（選んで いる ものを にせものに して TengelFx.show）。st＝続けて 当たった 数（いつもは 1回目＝銅）
            pg.evaluate("([k,i,n,st])=>{ TengelFx.close(true); TengelWallet.board.active=()=>i; const s=(" + SPEC + ")(k,n); s.force=k; if(st!=null) s.streak=st; TengelFx.show(s); }", [k, i, n, st])
            if k != 'miss' and tap: pg.wait_for_timeout(50); pg.evaluate("()=>TengelFx.tap()")
        shot = lambda pg, nm: (os.makedirs(SHOTS, exist_ok=True), pg.screenshot(path=os.path.join(SHOTS, nm + '.png'))) if SHOTS else None
        if on('all'):
            print('■ 35枚 × 5色')
            pg = start(); bad = []
            for i in RB.IDS:
                pg.evaluate("i=>TengelBoard.see(i,'g')", i)
                if not done(pg): bad.append((i, 'g', '出ない')); continue
                for v in ('c', 's', 'r', 'm', 'g'):
                        pg.click(f'#fxOv [data-rbv={v}]'); pg.wait_for_function("v=>TengelBoard.now()&&TengelBoard.now().v===v&&document.querySelector('#fxOv .rbp.v-'+v)&&/_'+v+'\\.webp$/.test(document.querySelector('#fxOv .rbbg:last-of-type').src)".replace("/_'+v+'\\.webp$/.test(", "((u)=>u.endsWith('_'+v+'.webp'))("), arg=v, timeout=9000)
                        q = pg.evaluate("()=>{const e=[...document.querySelectorAll('#fxOv .rbbg')].pop(), o=document.querySelector('#fxOv'); return [e.src.split('/').pop(), e.naturalWidth, e.naturalHeight, o.getAttribute('data-sb'), document.querySelector('#fxOv .rbnm').textContent]}")
                        if q[0] != RB.img(i, v) or q[1:3] != [1080, 2340] or q[3] != pg.evaluate("([i,v])=>TengelBoard._S.sb(i,v)", [i, v]): bad.append((i, v, q))
                pg.evaluate("()=>TengelFx.close()")
            check(not bad and not pg.errs, f'設定の「見る」：35枚 × 銅・銀・金・虹・ハズレ ぜんぶ その 絵が 出る（{bad[:2]}・エラー {pg.errs[:1]}）'); pg.context.close()
        if on('rows'):
            print('■ 画面の 大きさ × 券種の 数')
            bad, small, okn = [], [], 0; NS = [int(x) if x.isdigit() else x for x in os.environ.get('NS', '1,2,3,4,5,6,7,9,w5,many').split(',')]      # many＝ワイド 3組・3連複の 同着 2組
            for w, hh, sat, sab in ((320, 568, 20, 0), (375, 667, 20, 0), (414, 736, 20, 0), (375, 812, 50, 34), (390, 844, 47, 34), (402, 874, 62, 34), (440, 956, 62, 34)):
                pg = start(w, hh, sat, sab); pg.evaluate("()=>TengelFx.set({calm:true})")
                for k in ('hit', 'big', 'sd', 'gk', 'miss'):
                    for n in NS:
                        real(pg, k, 'ukiyoe', n, st=1 + okn % 4)
                        if not done(pg): bad.append((w, k, n, '出ない')); continue
                        g = pg.evaluate(GEO); okn += 1
                        if g['out']: bad.append((w, hh, k, n, g['out'][:3]))
                        lim = 8.4 * min(w / 390, 1) if n != 'many' else 7.4 * min(w / 390, 1)
                        if g['f'] < lim or (g['z'] and g['z'] < 8.3 * min(w / 390, 1)): small.append((w, k, n, g['f'], g['z']))
                        if (w, k, n) in ((375, 'gk', 'many'), (375, 'gk', 'w5'), (390, 'gk', 9)): shot(pg, f'v329_{w}_{hh}_{k}_{n}')
                # 見本（下の ボタンが 2つ・解放の 確認）
                pg.evaluate("()=>TengelBoard.see('moon','r')"); done(pg); g = pg.evaluate(GEO); bad += [(w, 'pv', g['out'][:3])] if g['out'] else []
                pg.evaluate("()=>TengelBoard.see('marble','g')"); done(pg); pg.click('#fxOv [data-rbp=act]'); pg.wait_for_timeout(150); g = pg.evaluate(GEO); q = pg.evaluate("()=>{const a=document.querySelector('#fxOv .rbq').getBoundingClientRect(),b=document.querySelector('#fxOv .rbb').getBoundingClientRect(),c=document.querySelector('#fxOv .rbp').getBoundingClientRect();return [a.top>c.bottom,a.bottom<=b.top,a.left>=0,a.right<=innerWidth]}")
                if g['out'] or q != [True] * 4: bad.append((w, 'ask', g['out'][:2], q))
                if pg.errs: bad.append((w, pg.errs[:1]))
                pg.context.close()
            check(okn == 7 * 5 * len(NS) and not bad, f'7つの 大きさ（320×568〜440×956）× 5つの 結果 × 1〜9つの 券種・単勝5連勝・組番が 多い 行（{okn}）：板から はみ出さない・重ならない・ボタンは 画面の 中・絵は 画面 いっぱい {bad[:3]}')
            check(not small, f'字は 小さく なりすぎない（390 の はばで 8.4px より 大きい・組番が 9こ ならぶ 行だけ 7.4px）{small[:4]}')
        pg = start(dpr=2)
        if on('flow'):
            print('■ 本番の 流れ')
            pg.evaluate("""()=>{ window.__log=[]; new MutationObserver(()=>{ const e=document.querySelector('#fxOv .rbl.on'); if(e&&!e.__s){ e.__s=1; __log.push(performance.now()-window.__t0); } }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']}); document.addEventListener('tengel:fx',e=>{ if(e.detail.phase==='reveal'||e.detail.phase==='film') window.__t0=performance.now(); }); }""")
            r = {}
            for k, w0, st in (('hit', .3, 1), ('big', .38, 2), ('miss', .1, 0), ('sd', 8.95, 3), ('gk', 12.53, 4)):
                pg.evaluate("()=>{ __log.length=0; }"); real(pg, k, 'course', st=st); ok = done(pg, 20000); t = pg.evaluate('__log[0]') / 1000 if ok else 99
                q = pg.evaluate("()=>({ v:TengelBoard.now().v, disp:getComputedStyle(document.querySelector('#fxOv .fxs')).display, an:getComputedStyle(document.querySelector('#fxOv .rbl')).animationName, sh:!!document.querySelector('#fxOv .rbsh') })") if ok else {}
                r[k] = [round(t, 2), q.get('v'), q.get('disp'), q.get('an'), q.get('sh')]; shot(pg, f'v329_flow_{k}'); pg.evaluate("()=>TengelFx.close()"); pg.wait_for_timeout(200)
                if not (ok and w0 - .06 <= t <= w0 + (.45 if k in ('hit', 'big', 'miss') else .7)): r[k].append('NG')
            check(all('NG' not in v and v[2:4] == ['none', 'none'] for v in r.values()) and [r[k][1] for k in ('hit', 'big', 'sd', 'gk', 'miss')] == ['c', 's', 'g', 'r', 'm'] and [r[k][4] for k in ('hit', 'miss')] == [True, False],
                  f'その 演出の ボードが 出る 時（的中 0.3・デカ的中 0.38・ハズレ 0.1・ど的中 8.95・神様極的中 12.53秒）に 出る・出おわったら うしろの 舞台は 止める（{r}）')
            # 色：続けて 当たった 数（1レースに 1回・同じ レースは 数えない・ハズレで 0 に もどる）。本番の 数え方（TengelWallet.board.result）→ その 数で 出す
            seq = []
            for rid, hit in (('q1', 1), ('q2', 1), ('q2', 1), ('q3', 1), ('q4', 1), ('q5', 1), ('q6', 0), ('q7', 1), ('q8', 0), ('q9', 0), ('q10', 1), ('q11', 1)):
                w = pg.evaluate("()=>{ TengelWallet.board.active=()=>'course'; TengelBoard.prime(); return TengelBoard._warm().map(u=>u.replace(/^.*_(.)\\.webp$/,'$1')); }")
                n = pg.evaluate("([r,h])=>TengelWallet.board.result(r,!!h)", [rid, hit]); real(pg, 'hit' if hit else 'miss', 'course', st=n); done(pg); v = pg.evaluate("()=>TengelBoard.now().v"); pg.evaluate("()=>TengelFx.close()"); seq.append((n if hit else 0, v, v in w or rid == 'q2'))
            check([x[:2] for x in seq] == [(1, 'c'), (2, 's'), (2, 's'), (3, 'g'), (4, 'r'), (5, 'r'), (0, 'm'), (1, 'c'), (0, 'm'), (0, 'm'), (1, 'c'), (2, 's')] and all(x[2] for x in seq), f'続けて 当たると 銅 → 銀 → 金 → 虹 → ずっと 虹・ハズレは ハズレ・次は また 銅から・「結果を保存」で その 色の 絵を 先に 読む（{seq}）')
            w5 = []
            for k in ('big', 'sd', 'sgd', 'gk'): real(pg, k, 'moon', 'w5', st=5); done(pg, 20000); w5.append(pg.evaluate("()=>TengelBoard.now().v")); pg.evaluate("()=>TengelFx.close()")
            check(w5 == ['r'] * 4 and rd('src.html').count("F.show(Object.assign(w5Spec(b), { force: kind, streak: 5 }))") == 1, f'単勝5連勝の 的中は いつも 虹（5つ 続けて 当てた）（{w5}）')
            pg.evaluate("()=>TengelFx.set({calm:true})"); real(pg, 'hit', 'gear'); done(pg); c1 = pg.evaluate("()=>[document.querySelector('#fxOv .rbl').className, !!document.querySelector('#fxOv .rbmv')]"); pg.evaluate("()=>TengelFx.close()")
            pg.evaluate("()=>TengelFx.set({calm:false,effects:false})"); real(pg, 'hit', 'gear', tap=False); done(pg, 1500); c2 = pg.evaluate("()=>[document.querySelector('#fxOv .rbl').className, !!document.querySelector('#fxOv .rbmv'), TengelBoard._A.live.length]"); pg.evaluate("()=>TengelFx.close()"); pg.evaluate("()=>TengelFx.set({effects:true})")
            real(pg, 'hit', 'gear'); done(pg); pg.wait_for_timeout(500); c3 = pg.evaluate("()=>{const m=document.querySelector('#fxOv .rbmv');return m?[m.src.split('/').pop(),m.muted,m.loop,m.paused]:null}"); pg.evaluate("()=>TengelFx.close()")
            check(c1 == ['rbl st on end', False] and c2 == ['rbl q on end', False, 0] and c3 == ['rb_gear_c.mp4', True, True, False], f'控えめ＝ふわっと だけ・的中エフェクト オフ＝すぐ 出る（音も なし）・どちらも チェーンは 動かさない／ふだんは 動く（{c1}・{c2}・{c3}）')
            real(pg, 'hit', 'none' and ''); pg.wait_for_timeout(1500); check(pg.evaluate("()=>!TengelBoard.now()&&!!document.querySelector('#fxOv .hb .rb')&&getComputedStyle(document.querySelector('#fxOv .hb .rb')).visibility==='visible'"), '付けて いない とき：壁紙の ボードの まま'); pg.evaluate("()=>TengelFx.close()")
            pg.evaluate("()=>{ TengelWallet.board.active=()=>'course'; const s=(" + SPEC + ")('hit',3); TengelFx.memory(s,{kind:'hit',name:'x',date:'2027/1/1',race:'9R',types:['馬単'],bets:{'馬単':[[6,2]]},result:'6→2',money:''}); }"); pg.wait_for_timeout(400); check(pg.evaluate("()=>!TengelBoard.now()&&!!document.querySelector('#fxOv .ov.mem')"), '思い出のレースは 今までどおり（壁紙の ボード）'); pg.evaluate("()=>TengelFx.close()")
        if on('snd'):
            print('■ 音')
            real(pg, 'hit', 'pirate'); done(pg); pg.wait_for_timeout(250); s1 = pg.evaluate("()=>[TengelBoard._A.live.map(x=>x.id+x.k), TengelFx.sfxState().playing, TengelFx.sfxState().more]"); pg.evaluate("()=>TengelFx.close()"); pg.wait_for_timeout(60); s2 = pg.evaluate("()=>TengelBoard._A.live.length")
            real(pg, 'miss', 'pirate'); done(pg); pg.wait_for_timeout(250); s3 = pg.evaluate("()=>TengelBoard._A.live.map(x=>x.id+x.k)"); pg.wait_for_timeout(2600); s4 = pg.evaluate("()=>TengelBoard._A.live.length"); pg.evaluate("()=>TengelFx.close()")
            pg.evaluate("()=>TengelFx.set({sound:false})"); real(pg, 'hit', 'pirate'); done(pg); pg.wait_for_timeout(250); s5 = pg.evaluate("()=>TengelBoard._A.live.length"); pg.evaluate("()=>TengelFx.close()"); pg.evaluate("()=>TengelFx.set({sound:true})")
            real(pg, 'hit', ''); pg.wait_for_timeout(700); s6 = pg.evaluate("()=>TengelFx.sfxState().playing"); pg.evaluate("()=>TengelFx.close()")
            check(s1 == [['pirateh'], False, 0] and s2 == 0 and s3 == ['piratex'] and s4 == 0 and s5 == 0 and s6 is True, f'ボードの 音は 1回（的中＝当たり・ハズレ＝ハズレの 音）・演出の 音は 消える・閉じると 止まる・くり返さない・効果音 オフでは 鳴らない・付けて いない ときの 演出の 音は 今までどおり（{s1}・{s2}・{s3}・{s4}・{s5}・{s6}）')
            du = [float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', os.path.join(RB.ROOT, RB.snd(i, k))], capture_output=True, text=True).stdout) for i in RB.IDS for k in RB.SND]
            check(len(du) == 70 and max(du) < 2.6 and min(du) > .8, f'音 70こ：{min(du):.1f}〜{max(du):.1f}秒')
        if on('share'):
            print('■ シェア')
            pg.evaluate("()=>{ window.__shots=[]; if(!TengelNative.__c){ TengelNative.__c=TengelNative.call.bind(TengelNative); TengelNative.call=(a,o)=>{ if(a==='shot'){ const L=document.querySelector('#fxOv .rbl'), v=e=>e?getComputedStyle(e):{}; __shots.push(Object.assign(JSON.parse(JSON.stringify(o)),{ b:v(L.querySelector('.rbb button')).visibility, m:v(L.querySelector('.rbmv')).display, busy:!!L.querySelector('.rbsh.busy') })); return Promise.resolve({done:true}); } return a==='store'?Promise.resolve({found:false}):TengelNative.__c(a,o); }; } }")
            real(pg, 'big', 'gear'); done(pg); pg.wait_for_timeout(500); pg.click('#fxOv .rbsh'); pg.wait_for_timeout(500); a = pg.evaluate("()=>[__shots[0], getComputedStyle(document.querySelector('#fxOv .rbb button')).visibility, !!document.querySelector('#fxOv .rbsh.busy'), document.querySelector('#fxOv').className]"); pg.evaluate("()=>TengelFx.close()")
            check(a[0] and a[0]['rect'] == {'x': 0, 'y': 0, 'w': 390, 'h': 844} and a[0]['text'].startswith('デカ的中') and a[0]['b'] == 'hidden' and a[0]['m'] == 'none' and a[0]['busy'] and a[1] == 'visible' and not a[2] and 'fxshot' not in a[3], f'「シェア」：絵 ぜんぶを 撮る・撮る 間だけ ボタンと 動画を かくす（{a}）')
        if on('sb'):
            print('■ 時計の 帯')
            pg.evaluate("()=>{ window.__bridge=[]; }"); real(pg, 'hit', 'cute'); done(pg); pg.wait_for_timeout(300); n1 = pg.evaluate("()=>window.__bridge.filter(x=>x.name==='statusBar').map(x=>x.payload)"); sb = pg.evaluate("()=>TengelBoard._S.sb('cute','c')"); pg.evaluate("()=>TengelFx.close()"); pg.wait_for_timeout(300); n2 = pg.evaluate("()=>window.__bridge.filter(x=>x.name==='statusBar').map(x=>x.payload)")
            check(n1 and n1[-1]['color'] == sb and len(n2) == len(n1) + 1 and n2[-1]['color'] != sb, f'結果ボードの 間は 時計の 帯の 色も 絵の 上の はしに 合わせる・閉じると もどる（{sb}・{n1[-1:]}・{n2[-1:]}）')
        if on('back'):
            print('■ 絵が 読めない・素材が ない')
            pg.evaluate("()=>{ TengelBoard._S.__img=TengelBoard._S.img; TengelBoard._S.img=(i,v)=>'none_'+i+v+'.webp'; }"); real(pg, 'hit', 'ink'); pg.wait_for_timeout(3000); q1 = pg.evaluate("()=>[!!TengelBoard.now(), document.querySelectorAll('#fxOv .rbl').length, getComputedStyle(document.querySelector('#fxOv .hb .rb')).visibility, getComputedStyle(document.querySelector('#fxOv .fxs .close')).visibility, document.querySelector('#fxOv').getAttribute('data-sb'), !!document.querySelector('#fxOv .hb').style]"); pg.evaluate("()=>{ TengelFx.close(); TengelBoard._S.img=TengelBoard._S.__img; }")
            pg.evaluate("()=>{ TengelBoard._S.on=false; }"); real(pg, 'hit', 'ink'); pg.wait_for_timeout(900); q2 = pg.evaluate("()=>[!!TengelBoard.now(), getComputedStyle(document.querySelector('#fxOv .hb .rb')).visibility]"); pg.evaluate("()=>TengelFx.close()"); q3 = pg.evaluate("()=>[TengelBoard.see('ink','g'), !!document.querySelector('#fxOv'), document.querySelector('#toast').textContent]"); pg.evaluate("()=>{ TengelBoard._S.on=true; }")
            check(q1 == [False, 0, 'visible', 'visible', None, True] and q2 == [False, 'visible'] and q3[0] is None and not q3[1] and '入っていない' in q3[2], f'壁紙の ボードで 出る（{q1}・{q2}・{q3}）')
        check(not pg.errs, f'エラー なし {pg.errs[:2]}'); b.close()
finally:
    srv.kill(); shutil.rmtree(SRV, ignore_errors=True)
print('結果：', 'OK' if not fails else f'NG {len(fails)}'); sys.exit(1 if fails else 0)
