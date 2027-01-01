# 第4.331版（2027.01.01-3）の テスト：全体の 点検で 見つけた 所・脚質メーター 50回ごと・回数カウンター・「ハズレのとき」の 絵
#   python3 test_v331.py        （SHOTS=フォルダ で 画面を 写す・ONLY=code,ocr,tc,board,fx,login,rec で えらんで 回す・素材が ある とき だけ 画面の テスト）
#   まさちゃん 2027/1/1
#   ① 11:00「新しく機能を入れたから一度、全体的におかしな所が無いか確認して！」
#   ② 11:25「トレーニングセンターの馬の脚質ステータスのメーターが増えるのは、50回に1回だよ！50回目に選択していたお世話の種類によって、脚質ステータスが分かるってこと！」・11:31「300回まで！全部で、6回！」（計算は test_v323.py）
#   ③ 11:31「あと、仲良し回数カウンターとトレーニング回数カウンターも設置して！」
#   ④ 11:41「この壁紙着せ替えのところ、的中のとき、とハズレのとき、が表示が全部的中の時になってるよ！確認して！」
import json, os, re, shutil, subprocess, sys, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, W); sys.path.insert(0, os.path.join(W, 'kisekae'))
SRV = os.path.join(W, 'srv_v331'); PORT = 8931; APP = f'http://localhost:{PORT}/APP/'
SHOTS = os.environ.get('SHOTS'); fails = []; ONLY = os.environ.get('ONLY', '')
on = lambda k: not ONLY or k in ONLY.split(',')
rd = lambda p: open(p, encoding='utf8').read()


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


import rb_art as RB
run, guide, tui, man, src, pui, pj, pn, fr, pwa, rbj, fx, bk = (rd(f) for f in ('tc/tc_run.js', 'tc/tc_guide.js', 'tc/race/training-ui.js', 'manual/content_app.html', 'src.html', 'points_ui.js', 'points.js', 'pt_note.js', 'friend/friend.js', 'pwa_ui.js', 'rboard.js', 'fx.js', 'kisekae/build_kisekae.py'))
if on('code'):
    print('■ コード・文')
    check('const RULE = { step: 50, marks: 6, full: 4,' in run and 'お世話<b>50回ごと</b>に、脚質のメーターが<b>1つ</b>伸びるよ（<b>300回</b>まで・全部で<b>6回</b>。1つの脚質は<b>4つ</b>まで）' in guide and '<b>50回目のお世話</b>' in guide
          and 'お世話50回ごとに、50回目に選んだお世話で1つ伸びるよ（300回まで・全部で6回。1つの脚質は4つまで）' in tui and 'お世話50回ごとに伸びるよ（300回まで・全部で6回）' in man and not any('25回ごと' in t for t in (guide, tui, man)), '脚質：50回ごと・300回まで・全部で 6回（きまり・説明書・脚質適性の 画面・使い方が 同じ）')
    check('「仲良し回数」「トレーニング回数」</b>のカウンター' in guide and "tengerSkills.rates.bond.map" in run and "tengerSkills.rates.training.map" in run, '回数カウンター：スイッチの 回数は 抽選と 同じ 表から・説明書にも')
    w = RB.want(); check(len(w) == 35 * 9 + 6 and all(RB.thumb(i, 1) in w and RB.thumb(i) in w for i in RB.IDS) and "k === 'miss')}</button>" in rbj and "ms = where === 'miss'" in rbj, f'結果ボードの 小さな 絵：的中と ハズレの 2枚ずつ（素材 {len(w)}こ）')
    check('予約した（か諦めた）レースの数でポイントがもらえるよ' in pui and '結果を記録したレースの数でポイント' not in pui and "'段階目に成長させる'" in pj and "e.me && S.me.name ? '（あなた）'" in fr and 'サブスク（毎月届く）' in pui, 'ミッション・ランキング・サブスクの 文')
    check("toISOString().slice(0, 10).replace(/-/g, '') + '.json'" not in pwa and 'd0.getFullYear()' in pwa, 'バックアップの ファイルの 名前：日付は iPhone の 時刻で')
    check("near = b / a < 1.03" in fx and "classList.toggle('wide', !near)" in fx and '#fxOv.wide .fxs .ov>.dim' in rd('kisekae/build_fx.py') and 'html[data-ks] #v-rec>.row>.btn.ghost{color:var(--ks-pageInk)' in bk, '的中の 演出の 幕・記録タブの 字の 色')
    import build_fonts as BF
    have = set(rd('ios/fonts/ks/chars_body.txt')); need = set(BF.body_chars()) - have; check(not need, f'画面の 字は 着せ替えの しぼった 字に ある（{"".join(sorted(need)) or "足りない 字 なし"}）')
    bad = [f'{f}：{w}' for f, t in (('pt_note.js', pn), ('points_ui.js', pui), ('friend/friend.js', fr), ('tc/tc_guide.js', guide), ('tc/tc_buy.js', rd('tc/tc_buy.js')), ('tc/tc_duel.js', rd('tc/tc_duel.js')), ('cb/cb_app.js', rd('cb/cb_app.js'))) for w in re.findall(r"枚あつめ|カギの壁紙|カギつき|ごほうびなし|保存ずみ|同意ずみ|20こ(?:未満|以上)<|いっしょに選|レースのあとに|かならず）|かえられるよ|もどっているよ", re.sub(r'(?m)^\s*//.*$|(?<=[;{}),])\s*//.*$', '', t))]
    check(not bad, f'漢字に そろえた 所に ひらがなが もどって いない（{bad[:3]}）')
    import ultra; check(not (ultra.UNUSED & set(ultra.files())) and not any(u[:-5] in rd(os.path.join('kisekae/ultra/gl', f)) for u in ultra.UNUSED for f in os.listdir('kisekae/ultra/gl') if f.endswith('.js')) and not any(u in rd('kisekae/ultra/__init__.py').replace(repr(u), '') for u in ultra.UNUSED), f'ウルトラパックの 使わない 絵 {len(ultra.UNUSED)}枚は アプリに 入れない')
    print('■ 近くの 部屋：出て すぐ 次の 部屋を 作る')
    J = r"""const fs=require('fs');
global.CBRules=require(process.cwd()+'/cb/cb_rules.js');const NET=require(process.cwd()+'/cb/cb_net.js');const calls=[];global.window=global;window.__NATIVE=true;window.TengelNative={call:(n,o)=>{let t='';try{t=o.data?':'+JSON.parse(o.data).t:''}catch(e){}calls.push(o.op+(o.room?' '+o.room:'')+t);return Promise.resolve({ok:true})}};
const ET=new EventTarget();global.document=ET;const emit=(state,data)=>ET.dispatchEvent(Object.assign(new Event('tengel:native'),{detail:{name:'room',payload:data?{ev:'data',data}:{ev:'state',state}}}));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
global.tengerSkills=require(process.cwd()+'/tc/race/skills.js');global.TengerDuel=require(process.cwd()+'/tc/race/duel.js');global.TengerDuelRoom={};ET.createElement=()=>({style:{},appendChild(){},setAttribute(){}});ET.head=ET.body={appendChild(){}};const TCDuel=new Function('window','document',fs.readFileSync('tc/tc_duel.js','utf8')+';return TCDuel')(window,document);
(async()=>{const out={};
 for(const [k,room] of [['cb',()=>NET.nativeRoom()],['tc',()=>TCDuel._t.nativeRoom()]]){calls.length=0;
  const a=room();const p=a.open('host','1234',()=>{});await wait(5);emit('connected');const l=await p;l.send('{"t":"bye"}');setTimeout(()=>l.close(),k==='cb'?250:400);
  await wait(60);const b=room();const q=b.open('host','5678',()=>{});await wait(600);emit('connected');const l2=await q;l2.send('{"t":"hi"}');let lost=0;l2.onLost=()=>{lost++};await wait(20);out[k]=calls.slice();emit('idle');out[k+'lost']=lost;l2.close();await wait(5);out[k+'end']=calls.slice(-1)[0];out[k+'left']=!!window.__roomStop}
 console.log(JSON.stringify(out))})();"""
    r = json.loads(subprocess.run(['node', '-e', J], capture_output=True, text=True, check=True).stdout); want = ['host 1234', 'send:bye', 'stop', 'host 5678', 'send:hi']
    check(r['cb'] == r['tc'] == want and r['cblost'] == r['tclost'] == 1 and r['cbend'] == r['tcend'] == 'stop' and not r['cbleft'] and not r['tcleft'], f'カードバトル・馬バトル：前の 部屋の「閉じる」は 新しい 部屋を 開く 前に すむ（前は 後から 新しい 部屋を 閉じた）（{r["cb"]}・{r["tc"]}）')
if on('ocr'):
    print('■ 画像の 読み取り：年の ない 日付（年末・年始）')
    J = r"""const fs=require('fs');const RD=Date;let NOW=0;global.Date=class extends RD{constructor(...a){a.length?super(...a):super(NOW)}static now(){return NOW}};const O=require('./ocr_local.js');const L=JSON.parse(fs.readFileSync('testdata/ocr/a_tanfuku_waku.json','utf8')).lines;
const go=(now,d)=>{NOW=new RD(now).getTime();return O.parse([L.map(l=>Object.assign({},l,{text:l.text.replace('10月14日(水)',d)}))]).date};
console.log(JSON.stringify([go('2026-12-31T12:00:00+09:00','1月2日(土)'),go('2026-12-25T12:00:00+09:00','1月3日(日)'),go('2027-01-01T12:00:00+09:00','12月31日(木)'),go('2027-01-01T12:00:00+09:00','1月1日(金)'),go('2026-10-14T12:00:00+09:00','10月14日(水)'),go('2026-12-20T12:00:00+09:00','2月10日(火)'),go('2027-02-20T12:00:00+09:00','12月20日(日)')]));"""
    r = json.loads(subprocess.run(['node', '-e', J], capture_output=True, text=True, check=True, env=dict(os.environ, TZ='Asia/Tokyo')).stdout)
    check(r == ['2027-01-02', '2027-01-03', '2026-12-31', '2027-01-01', '2026-10-14', '2026-02-10', '2026-12-20'], f'12/31に「1月2日」→ 次の 年・1/1に「12月31日」→ 前の 年・ふだんは 今年（{r}）')

from assets_dir import adir, expected, NAMES
TCA = adir('tc_assets'); HAVE = os.path.isdir(TCA) and os.path.isfile(os.path.join(TCA, 'rc_course2.mp4')) and bool(RB.files())
if not HAVE or ONLY in ('code', 'ocr', 'code,ocr'):
    if not HAVE: print('※ 素材（ios/tc_assets・ios/rb_assets）が ないので、画面の テストは しない')
    print('結果：', 'OK' if not fails else f'NG {len(fails)}'); sys.exit(1 if fails else 0)

from playwright.sync_api import sync_playwright
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run([sys.executable, 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, TARGET='app', TENGEL_TEST='1', TENGEL_DATA_KEY='0' * 32, RB_ART='1', YOMI_ART='0'))
p = os.path.join(SRV, 'APP', 'index.html'); h = rd(p); open(p, 'w', encoding='utf8').write(h.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
for f in expected('tc_assets'): os.path.lexists(os.path.join(SRV, 'APP', f)) or os.symlink(os.path.join(TCA, f), os.path.join(SRV, 'APP', f))
for d in [adir(n) if n in NAMES else os.path.join('ios', n) for n in ('fx_assets', 'push_assets', 'rb_assets', 'ultra_assets')]:
    for f in (os.listdir(d) if os.path.isdir(d) else ()):
        q = os.path.join(SRV, 'APP', f)
        if os.path.isfile(os.path.join(d, f)) and not os.path.lexists(q): os.symlink(os.path.abspath(os.path.join(d, f)), q)
open(os.path.join(SRV, 'APP', 't.html'), 'w', encoding='utf8').write("""<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>body{margin:0;background:#123}</style><div id="toast" hidden></div>
<script>window.__TEST=true;window.GR=[];window.TengelWallet={on:true,_t:36180,total(){return this._t},avail(){return this._t},events:()=>window.GR,grant:async(id,n,w)=>{window.GR.push({id,n,w});window.TengelWallet._t+=n;return true},tc:null,toy:null};
window.TX=[];{const P=CanvasRenderingContext2D.prototype,o=P.fillText;P.fillText=function(t,...a){window.TX.push(String(t));if(window.TX.length>6000)window.TX.splice(0,3000);return o.call(this,t,...a)}}</script>
<script src="tc_bundle.js"></script></html>""")
open(os.path.join(SRV, 'srv.py'), 'w').write(re.search(r"'srv\.py'\), 'w'\)\.write\(\"\"\"(.*?)\"\"\"\)", rd('test_v324.py'), re.S).group(1).replace('\\\\', '\\'))
srv = subprocess.Popen([sys.executable, os.path.join(SRV, 'srv.py'), str(PORT), SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
FAKE = re.search(r'\nFAKE = """(.*?)"""', rd('test_native.py'), re.S).group(1)
ST = dict(v=1, color=1, cares=230, total=300, stock=15, heart=0, lv=4, gv=3, gen=3, farm='広中調教師', tickets=2, snd=True, hn='ハルカゼ', run={'m': [2, 1, 1, 0], 'given': 4, 'got': 1, 'tk': 6, 'bond': 12, 'train': 3})
def state(**k): now = int(time.time() * 1000); s = dict(ST, stockAt=now, hauto=now, trAt=now, trashAt=now + 600000); s.update(k); return s
shot = lambda pg, nm: (os.makedirs(SHOTS, exist_ok=True), pg.screenshot(path=os.path.join(SHOTS, nm + '.png'))) if SHOTS else None
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])

        def watch(pg):
            pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append('ERR ' + str(e)[:200])); pg.on('response', lambda q: pg.errs.append(f'{q.status} ' + q.url.split('/')[-1]) if q.status >= 400 and re.search(r'/(rc_|tc_|rb_|kg_)', q.url) else None); return pg

        def tcp(st, w=390, hh=844):
            cx = b.new_context(viewport={'width': w, 'height': hh}, has_touch=True, is_mobile=True, locale='ja-JP', timezone_id='Asia/Tokyo'); pg = watch(cx.new_page()); pg.goto(APP + 't.html'); pg.evaluate("s=>localStorage.setItem('tengel.tc',JSON.stringify(s))", st); pg.reload()
            pg.evaluate("async()=>{await TCApp.open()}"); pg.wait_for_function("()=>TCCare.on&&(TCCare.S.fitK>0.95||TCApp.state.visit)", timeout=60000); pg.wait_for_timeout(700); return pg
        words = lambda pg, ms=350: (pg.evaluate("()=>{window.TX.length=0;TCCare.REC.dirty();if(TCCare.REC2)TCCare.REC2.dirty()}"), pg.wait_for_timeout(ms), set(pg.evaluate("()=>[...new Set(window.TX)]")))[2]

        def tap(pg, x, y): r = pg.evaluate("()=>{const r=document.querySelector('.tcst').getBoundingClientRect();return [r.left,r.top,r.width,r.height]}"); pg.touchscreen.tap(r[0] + x / 1052 * r[2], r[1] + y / 1657 * r[3])
        if on('tc'):
            print('■ 回数カウンター・脚質ボード')
            pg = tcp(state()); t = words(pg); check({'仲良し回数', 'トレーニング回数', '12', '3', 'あと8回でUP', 'あと2回でUP', '次のメーターまであと20回'} <= t, f"仲良し回数 12回（あと8回でUP）・トレーニング回数 3回（あと2回でUP）・次のメーターまであと20回（{sorted(x for x in t if '回' in x)[:8]}）"); shot(pg, 'v331_cnt')
            g = pg.evaluate("()=>{const c=TCRun._t.CN,b=TCRun._t.BD;return {x:c.x,y:c.y,w:c.w,h:c.h,bx:b.x,bw:b.w,note:TCRun.noteY,top:TCRun._t.TAG.y+TCRun._t.TAG.h,train:TCRun._t.TI.y-TCRun._t.TI.r}}"); check(g['x'] == g['bx'] and g['w'] == g['bw'] and g['y'] >= g['top'] and g['y'] + g['h'] < g['note'] < g['train'], f'場所：脚質ボードの 札の すぐ 下・お知らせの 札は その 下（{g}）')
            tap(pg, 110, 510); pg.wait_for_timeout(600); q = pg.evaluate("()=>{const d=document.querySelector('#trainingPanel');return d&&d.open?[...d.querySelectorAll('.tr-counter')].map(e=>e.innerText.replace(/\\s+/g,' ').trim()):null}"); check(q == ['仲良し 12回 本気スイッチ 発動 1/6 あと8回で 1/4', 'トレーニング 3回 努力スイッチ 未達 あと2回で 1/5'], f'カウンターを 押す → 脚質適性の 画面（次まで あと 何回：{q}）'); shot(pg, 'v331_panel'); pg.evaluate("()=>document.querySelector('#trainingPanel').close()"); pg.wait_for_timeout(300)
            # 10こ たまって 1回 ふえる → 数が かわる・スイッチの 段が 上がったら 札
            pg.evaluate("()=>{const S=TCCare.S;TCApp.state.run.bond=19}"); pg.wait_for_timeout(400); pg.evaluate("()=>{window.TX.length=0;const S=TCCare.S;S.heart=S.heartShow=9;TCApp.state.heart=9}"); pg.wait_for_timeout(250); pg.evaluate("()=>{const S=TCCare.S;S.stock=S.stockShow=25;TCApp.state.stock=25;S.heart=S.heartShow=10}"); pg.wait_for_timeout(1500); t = set(pg.evaluate("()=>[...new Set(window.TX)]")); s = pg.evaluate("()=>[TCApp.state.run.bond,TCRun._t.cnt]")
            check(s == [20, [20, 3]] and '本気スイッチがUP！' in t and '20' in t and 'あと10回でUP' in t, f'ハートが 10こ → 仲良し回数 19 → 20・「本気スイッチがUP！」（{s}）'); shot(pg, 'v331_up')
            pg.evaluate("()=>{TCApp.state.run.train=15}"); pg.wait_for_timeout(1500); t = words(pg); check('スイッチMAX' in t and '15' in t, 'トレーニング回数 15回 → スイッチMAX'); check(not pg.errs, f'エラーなし（{pg.errs[:2]}）'); pg.context.close()
            # 50回目：えらんだ お世話の 脚質が 伸びる → 次まで 50回・300回で おわり（札が 消える）
            pg = tcp(state(cares=99, lv=1, last='carrot', run={'m': [0, 1, 0, 0], 'given': 1, 'bond': 0, 'train': 0})); t = words(pg); check('次のお世話でメーターUP！' in t and {'0', 'あと10回でUP', 'あと5回でUP'} <= t, '99回：「次のお世話でメーターUP！」・カウンターは 0回から')
            r = pg.evaluate("()=>{const r=TCApp.state.run,a=TCRun.care(JSON.parse(JSON.stringify(r)),100,'carrot');return [a,TCRun.due(100),TCRun.next(Object.assign({},r,{m:[0,1,1,0],given:2}),100)]}"); check(r == [2, 2, {'left': 50}], f'100回目の ニンジン → 差し・次まで あと50回（{r}）'); pg.context.close()
            pg = tcp(state(cares=300, lv=5, run={'m': [2, 2, 1, 1], 'given': 6, 'got': 1, 'tk': 6, 'bond': 30, 'train': 0})); t = words(pg); check(not any('メーター' in x for x in t) and 'スイッチMAX' in t, f'300回（6つ）：「次のメーターまで」の 札は 出ない（{[x for x in t if "メーター" in x]}）'); shot(pg, 'v331_300'); pg.context.close()
            # 前の 版から：8つ ある 馬は その まま・幻の馬の 間は 出さない
            pg = tcp(state(cares=230, run={'m': [4, 2, 1, 1], 'given': 8, 'got': 1, 'tk': 3, 'places': [1, 2, 3], 'bond': 7, 'train': 1})); s = pg.evaluate("()=>[TCApp.state.run.m,TCApp.state.run.given,TCRun.next(TCApp.state.run,230)]"); check(s == [[4, 2, 1, 1], 4, None], f'前の 版で 8つ ある 馬：メーターは その まま（{s}）'); pg.context.close()
            pg = tcp(state(visit={'kind': 'maboroshi', 'at': int(time.time() * 1000), 'use': 0})); t = words(pg, 600); check('仲良し回数' not in t or pg.evaluate("()=>TCCare.S.fitK") > .9, '幻の馬・神様馬が いる 間は ボードと いっしょに 出さない'); check(not pg.errs, f'エラーなし（{pg.errs[:2]}）'); pg.context.close()
            print('■ お世話トークン購入の 窓')
            bad = []
            for w, hh in ((320, 568), (375, 667), (375, 812), (393, 852)):
                pg = tcp(state(hb={'tk': 12, 'win': 1, 'lose': 0}), w, hh); pg.evaluate("()=>{TCBuy.open(document.querySelector('#tcOv .tcwr'),TCApp.buy)}"); pg.wait_for_timeout(500)
                q = pg.evaluate("()=>{const R=e=>e.getBoundingClientRect(),s=R(document.querySelector('#tcb .bsh')),g=R(document.querySelector('#tcb .bg')),t=document.querySelector('#tcb .tkr'),c=t.querySelector('.bc'),b=R(t.querySelector('.bb')),r=document.createRange();r.selectNodeContents(c);return {in:g.top>=s.top&&g.bottom<=s.bottom+.5&&g.bottom<=innerHeight,gap:b.left-r.getBoundingClientRect().right,ko:/\\dこ/.test(document.querySelector('#tcb').innerText),n:document.querySelectorAll('#tcb .brow').length}}")
                if not q['in'] or q['gap'] < 0 or q['ko'] or q['n'] != 7: bad.append((w, hh, q))
                shot(pg, f'v331_buy_{w}'); pg.context.close()
            check(not bad, f'「説明書を見る」が いつも 見える・チケットの 字が ボタンに 重ならない・「個」（{bad}）')

        def start(w=390, hh=844, now=''):
            cx = b.new_context(viewport={'width': w, 'height': hh}, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True, is_mobile=True)
            cx.expose_binding('__saveBackup', lambda s_, t: None); cx.expose_binding('__marker', lambda s_, q: {'ok': True, 'has': False, 'value': None}); cx.add_init_script(FAKE); cx.route(re.compile(r'^https?://(?!localhost)'), lambda r: r.abort())
            if now: cx.add_init_script("(()=>{const D=Date,B=new D('%s').getTime(),t0=D.now(),n=()=>B+D.now()-t0;class F extends D{constructor(...a){a.length?super(...a):super(n())}static now(){return n()}}window.Date=F})()" % now)
            pg = watch(cx.new_page()); pg.goto(APP); pg.wait_for_timeout(1200)
            if pg.locator('#gateGo').count(): pg.click('#gateGo'); pg.wait_for_timeout(700)
            pg.wait_for_function("()=>window.TengelFx&&window.TengelBoard&&window.TengelKisekae&&window.TengelWallet", timeout=30000); pg.wait_for_timeout(600); return pg
        tab = lambda pg, t: (pg.evaluate("t=>document.querySelector(`.tabbar button[data-tab=${t}]`).click()", t), pg.wait_for_timeout(500))
        if on('board'):
            print('■ 結果ボード：「ハズレのとき」の 絵')
            pg = start(); [pg.evaluate("()=>document.querySelector('#setTest [data-test=pts]').click()") for _ in range(3)]; [(pg.evaluate("t=>document.querySelector('#setTest [data-test='+t+']').click()", t), pg.wait_for_timeout(900)) for t in ('bown', 'ball', 'brest')]; tab(pg, 'set')
            L = pg.evaluate("async()=>{const o=[];for(const k of ['hit','miss'])o.push(await TengelWallet.board.select('pirate',k));TengelBoard.paint();await new Promise(r=>setTimeout(r,500));document.querySelector('#setBoard').scrollIntoView();await new Promise(r=>setTimeout(r,900));return o.concat([...document.querySelectorAll('#setBoard .rbslot img')].map(e=>[e.getAttribute('src'),e.naturalWidth]))}"); check(L == [True, True, ['rb_pirate_t.webp', 360], ['rb_pirate_tm.webp', 360]], f'的中のとき＝的中の 絵・ハズレのとき＝ハズレの 絵（{L}）'); shot(pg, 'v331_slot')
            a = pg.evaluate("()=>[...document.querySelectorAll('#setBoard .rbt img')].map(e=>e.getAttribute('src'))"); pg.evaluate("()=>document.querySelector('#setBoard [data-rbact=where][data-w=miss]').click()"); pg.wait_for_timeout(300); m = pg.evaluate("()=>[...document.querySelectorAll('#setBoard .rbt img')].map(e=>e.getAttribute('src'))")
            check(len(a) == len(m) == 35 and all(re.fullmatch(r'rb_\w+_t\.webp', x) for x in a) and m == [x.replace('_t.webp', '_tm.webp') for x in a], f'付ける所「ハズレだけ」→ 一覧も ハズレの 絵（{len(m)}枚）')
            pg.evaluate("()=>document.querySelector('#setBoard .rbt .rbim').click()"); pg.wait_for_function("()=>TengelBoard.now()&&TengelBoard.now().on", timeout=9000); v1 = pg.evaluate("()=>TengelBoard.now().v"); pg.evaluate("()=>TengelFx.close()"); pg.wait_for_timeout(300); pg.evaluate("()=>document.querySelector('#setBoard [data-rbact=where][data-w=both]').click()"); pg.wait_for_timeout(300)
            pg.evaluate("()=>document.querySelector('#setBoard .rbt .rbim').click()"); pg.wait_for_function("()=>TengelBoard.now()&&TengelBoard.now().on", timeout=9000); v2 = pg.evaluate("()=>TengelBoard.now().v"); pg.evaluate("()=>TengelFx.close()"); check(v1 == 'm' and v2 != 'm', f'「見る」：ハズレだけの とき ハズレから・いつもは 的中から（{v1}・{v2}）')
            from PIL import Image; import numpy as np
            d = [float(np.abs(np.asarray(Image.open(os.path.join(RB.ROOT, RB.thumb(i))).convert('L').crop((60, 260, 320, 320)), np.float32) - np.asarray(Image.open(os.path.join(RB.ROOT, RB.thumb(i, 1))).convert('L').crop((60, 260, 320, 320)), np.float32)).mean()) for i in RB.IDS]; check(min(d) > 4, f'35枚とも 的中と ハズレの 絵が ちがう（いちばん 近い もので {min(d):.1f}）'); check(not pg.errs, f'エラーなし（{pg.errs[:2]}）'); pg.context.close()
        if on('fx'):
            print('■ 的中の 演出：どの 画面でも すきまなし')
            bad = []
            for w, hh in ((375, 667), (375, 812), (390, 844), (393, 852), (402, 874), (430, 932), (440, 956), (820, 1180)):
                pg = start(w, hh); pg.evaluate("async()=>{for(const k of ['hit','miss'])await TengelWallet.board.select('none',k)}")
                for k in ('hit', 'miss', 'sd'):
                    pg.evaluate("k=>document.querySelector('#setTest [data-test=fx][data-kind='+k+']').click()", k); pg.wait_for_timeout(500)
                    q = pg.evaluate("()=>{const o=document.querySelector('#fxOv'),s=o.querySelector('.fxs').getBoundingClientRect(),d=o.querySelector('.dim'),r=d?d.getBoundingClientRect():s;return {wide:o.classList.contains('wide'),s:[s.left,s.top,innerWidth-s.right,innerHeight-s.bottom].map(x=>+x.toFixed(1)),d:[r.left,r.top,innerWidth-r.right,innerHeight-r.bottom].map(x=>+x.toFixed(1)),sc:document.documentElement.scrollWidth-innerWidth}}")
                    near = w not in (375, 820) or hh == 812
                    if q['wide'] == near or max(q['d']) > .6 or min(q['s']) < -5 and near or near and max(q['s']) > .6 or q['sc'] > 0: bad.append((w, hh, k, q))
                    if k == 'hit': shot(pg, f'v331_fx_{w}')
                    pg.evaluate("()=>TengelFx.close()"); pg.wait_for_timeout(200)
                if pg.errs: bad.append((w, pg.errs[:1]))
                pg.context.close()
            check(not bad, f'8つの 大きさ × 3つの 演出：幕が 画面の はしまで（{bad[:2]}）')
        if on('login'):
            print('■ ログインボーナス：時計の たしかめ中に「受け取る」')
            pg = start(); GOT = "()=>[!!document.getElementById('lgOv'),TengelWallet.events().filter(e=>String(e.id).startsWith('login-')).length,document.querySelector('#toast').textContent,TengelLogin.pending()]"
            pg.evaluate("async()=>{await TengelLogin.check()}"); pg.wait_for_selector('#lgOv .lgb'); pg.wait_for_timeout(400); q0 = pg.evaluate(GOT)
            pg.evaluate("()=>{window.__sy=TengelClock.sync;TengelClock.sync=()=>new Promise(r=>setTimeout(r,1500));window.__c2=TengelLogin.check()}"); pg.wait_for_timeout(200); pg.click('#lgOv .lgb'); pg.wait_for_timeout(300); q1 = pg.evaluate(GOT)
            pg.wait_for_timeout(2200); q2 = pg.evaluate(GOT); r = pg.evaluate("async()=>{const d=await window.__c2;TengelClock.sync=window.__sy;return [d,await TengelLogin.check(),!!document.getElementById('lgOv')]}")
            check(q0[0] and q0[1] == 0 and not q1[0] and not q2[0] and q2[1] == 1 and '受け取ったよ' in q2[2] and q2[3] is None and r == [-1, -1, False], f'窓は 1回で 閉じて、たしかめが 終わったら 入る（前は 入らずに 窓が もう 1回 出た）（{q0[:2]}→{q1[:2]}→{q2[:3]}・{r}）')
            pg.evaluate("()=>TengelLogin.receive()"); pg.wait_for_timeout(500); check(pg.evaluate(GOT)[1] == 1, '2回 押しても 1回 だけ'); check(not pg.errs, f'エラーなし（{pg.errs[:2]}）'); pg.context.close()
        if on('rec'):
            print('■ 記録タブ・実測タブ：年が 明けて 記録が ない 月')
            pg = start(now='2027-01-01T08:00:00+09:00'); rows = [dict(id='20261014-oi-09', date='2026-10-14', venue='大井', r=9, types=['馬単'], amt={'馬単': {'stake': 600, 'payout': 1120}}, stake=600, payout=1120, snap={'L': 'A'}, rsv={'state': 'done', 'at': '2026-10-14T09:00:00Z', 'types': ['馬単'], 'bets': {'馬単': [[6, 2]]}, 'points': 1, 'result': {'p': [[6], [2], [7]], 'cancel': [], 'abandoned': False, 'pay': {}}, 'judged': {'state': '的中', 'per': {'馬単': '的中'}}})]
            RSV0 = {'state': 'reserved', 'at': '2026-10-14T09:00:00Z', 'start': '18:05', 'types': ['馬単'], 'bets': {'馬単': [[6, 2]]}, 'points': 1}
            tab(pg, 'rec'); t0 = pg.evaluate("()=>document.querySelector('#recList').innerText"); pg.evaluate("rows=>TengelLocal.putBets(rows)", rows); pg.wait_for_timeout(900)
            q = pg.evaluate("()=>[...[+document.querySelector('#ymRec select').value,+(document.querySelector('#ymRec .months [aria-pressed=true]')||{dataset:{}}).dataset.v],document.querySelector('#recList .empty').innerText.replace(/\\s+/g,' '),document.querySelector('#recList [data-ymgo]')?.innerText]"); check('2026年' not in t0 and q[:2] == [2027, 1] and q[3] == '2026年10月の記録を見る', f'1月に 記録が ない → 「2026年10月の記録を見る」（{q}）'); shot(pg, 'v331_rec')
            tab(pg, 'stats'); q = pg.evaluate("()=>[document.querySelector('#moneyBody .banner').innerText.replace(/\\s+/g,' '),document.querySelector('#moneyBody').innerText.includes('予約した買い目と着順から券種ごとに自動で決まる'),document.querySelector('#moneyBody').innerText.includes('買ったゾーンを選んでいない')]"); check('予約したレースの結果を決めると、ここに数字が出るよ。' in q[0] and '2026年10月の記録を見る' in q[0] and q[1:] == [True, False], f'実測タブも・説明は アプリの 流れで（{q}）')
            pg.evaluate("()=>document.querySelector('#moneyBody [data-ymgo]').click()"); pg.wait_for_timeout(200); q = pg.evaluate("()=>[...[+document.querySelector('#ymStats select').value,+(document.querySelector('#ymStats .months [aria-pressed=true]')||{dataset:{}}).dataset.v],document.querySelectorAll('#moneyBody [data-ymgo]').length]"); check(q == [2026, 10, 0], f'押す → その 月へ（{q}）')
            tab(pg, 'rec'); check(pg.evaluate("()=>document.querySelector('#recList').innerText.includes('9R')"), '記録タブも その 月の 記録')
            n = pg.evaluate("async()=>{let nm='';const o=window.TengelNative.share;window.TengelNative.share=async(n)=>{nm=n;return false};document.querySelector('#pwaBackup').click();for(let i=0;i<40&&!nm;i++)await new Promise(r=>setTimeout(r,100));window.TengelNative.share=o;return nm}"); check(n == 'テンゲル記録_20270101.json', f'朝8時の バックアップ：名前の 日付は その日（{n}）')
            # ドット絵の 壁紙：カードの 外の 字が 読める
            pg.evaluate("()=>{for(const b of document.querySelectorAll('#setTest [data-test=pts]'))for(let i=0;i<6;i++)b.click()}"); pg.wait_for_timeout(600); pg.evaluate("async()=>{try{await TengelWallet.unlock('theme:pixel',18500)}catch(e){}TengelKisekae.apply('pixel')}"); pg.wait_for_timeout(900); pg.evaluate("r=>TengelLocal.putBets([r])", dict(rows[0], id='20270101-oi-09', date='2027-01-01', rsv=RSV0)); pg.wait_for_timeout(900)
            c = pg.evaluate("""()=>{const L=s=>{const c=getComputedStyle(document.querySelector(s)).color.match(/[\\d.]+/g).map(Number),f=x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};const bg=(0.0123);return ['.rsvtop>h3','.rsvtop>h3 .muted','#v-rec>.row>.btn.ghost'].map(s=>+((Math.max(L(s),bg)+.05)/(Math.min(L(s),bg)+.05)).toFixed(1))}"""); check(pg.evaluate("()=>TengelKisekae.current()") == 'pixel' and min(c) > 4.5, f'ドット絵の 壁紙：「予約レース」「結果待ち○件」「記録のバックアップ」が 読める（明るさの 比 {c}）'); shot(pg, 'v331_pixel'); check(not pg.errs, f'エラーなし（{pg.errs[:2]}）'); pg.context.close()
            print('■ 結果を 入れる 画面：はみ出さない')
            bad = []
            for w in (320, 375, 393, 430):
                pg = start(w, 852, now='2026-10-14T18:30:00+09:00'); tab(pg, 'rec'); pg.evaluate("r=>TengelLocal.putBets([r])", dict(rows[0], rsv=RSV0, amt={})); pg.wait_for_timeout(900); pg.evaluate("()=>{const f=document.querySelector('#recList .rsvtop .lmain');if(f)f.click()}"); pg.wait_for_timeout(500)
                q = pg.evaluate("()=>{const f=document.querySelector('#recList .rsvf');if(!f)return null;const o=[],R=e=>e.getBoundingClientRect(),F=R(f);for(const e of f.querySelectorAll('[data-k=abandon] button,[data-act=rimg],[data-k=start],[data-k=cancel]')){const r=R(e),c=R(e.closest('.f'));if(r.right>c.right+1||r.left<c.left-1||e.scrollWidth>e.clientWidth+1)o.push([e.dataset.k||e.dataset.act||e.innerText,Math.round(r.right-c.right),e.scrollWidth-e.clientWidth])}const t=getComputedStyle(f.querySelector('[data-k=start]')),n=getComputedStyle(f.querySelector('[data-k=cancel]'));if(t.borderRadius!==n.borderRadius||t.backgroundColor!==n.backgroundColor)o.push(['発走時刻の 形',t.borderRadius,t.backgroundColor]);return o}")
                if q is None or q: bad.append((w, q))
                if w == 375: shot(pg, 'v331_form')
                pg.context.close()
            check(not bad, f'4つの はば：「中止（全部返還）」「画像から読む」「発走時刻」（{bad}）')
        b.close()
finally:
    srv.terminate()
    if not os.environ.get('KEEP'): shutil.rmtree(SRV, ignore_errors=True)
print('結果：', 'OK' if not fails else f'NG {len(fails)}：' + ' ／ '.join(fails)[:600])
sys.exit(1 if fails else 0)
