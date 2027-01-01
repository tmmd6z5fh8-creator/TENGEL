# 第4.330版（2027.01.01-2）の テスト：馬バトル（トレーニングセンターの レースで 友達・ネットの 相手と 競走）
#   python3 test_v330.py        （SHOTS=フォルダ で 画面を 写す・ONLY=rule,enter,near,back,leave,net,close,code,old,ticket,size で えらんで 回す・ios/tc_assets が ある とき だけ 画面の テスト）
#   まさちゃん 2027/1/1 01:25「トレーニングセンターの馬バトルで友達とバトルと通信対戦入れられない？」・01:35「①そう！ ②A ③A25個のトークンチケット×1枚」・01:38「5段階目の馬だけ 育てた馬の脚質ステータスもバトルに引き継いでね！」・01:54「お世話トークン5個×1枚にして！」
#   （決まり・進め役・サーバーの くわしい テストは node test_duel.js）
import json, os, re, shutil, subprocess, sys, time, urllib.request
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, W)
SRV = os.path.join(W, 'srv_v330'); PORT = 8930; HB = 8940; APP = f'http://localhost:{PORT}/APP/'
SHOTS = os.environ.get('SHOTS'); fails = []; ONLY = os.environ.get('ONLY', '')
on = lambda k: not ONLY or k in ONLY.split(',')
rd = lambda p: open(p, encoding='utf8').read()


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


if on('rule'):
    print('■ 決まり・説明・サーバーの 置き方')
    du, guide, app, ix, dp, rules, pkg, bp, tst = (rd(f) for f in ('tc/tc_duel.js', 'tc/tc_guide.js', 'tc/tc_app.js', 'server/battle/index.js', 'server/battle/deploy.sh', 'server/firestore.rules', 'ios/Tengel.swiftpm/Package.swift', 'build_pwa.py', 'tc/tc_test.js'))
    r = subprocess.run(['node', 'test_duel.js'], capture_output=True, text=True); check(r.returncode == 0 and '❌' not in r.stdout, f"node test_duel.js（{r.stdout.count('✅')}つ OK）")
    q = json.loads(subprocess.run(['node', '-e', "const D=require('./tc/race/duel.js'),R=require('./tc/race/duel_room.js');console.log(JSON.stringify([D.V,D.WINDOWS,D.CLOSE,R.LOCK]))"], capture_output=True, text=True, check=True).stdout)
    g = guide[guide.index("['戦', '#0e7a55'"):guide.index("['時', '#4a6aa8'")]; check('const TK = 5;' in du and 'data-tk="5"' in g and '<b>お世話トークン5個チケット×1枚</b>' in g and q[1] == 2 and '1回ずつ（<b>2回</b>）' in g and '5段階目の大きさ' in g and '出走権は使わない' in g, f'トレセンの 説明書：チケットは お世話トークン5個×1枚・応援 2回・5段階目の馬・出走権は 使わない（{q}）')
    check('horse.has(b.op)' in ix and 'out.hb = D.V' in ix and 'horse: D.V' in ix and all(f in dp for f in ('server/battle/horse.js', 'tc/race/skills.js', 'tc/race/cheer.js', 'tc/race/duel.js', 'tc/race/duel_room.js', 'for g in bt bu br ht hu hr;')) and not re.search(r'match /(ht|hq|hu|hr)/', rules), 'サーバー：馬バトルの 窓口・置く ファイル・古い 記録を 消す・アプリからは 読めない')
    nl = next(l for l in rd('build_ios.py').split('\n') if 'NSLocalNetworkUsageDescription' in l); check('馬バトル' in nl and 'フレンド' in nl and '_tengel-cb._tcp' in pkg, '近くの 通信の 許可の 文に 馬バトルと フレンド（第4.333版から InfoPlist.strings：設計図の 文は かえない）')
    sys.path.insert(0, 'legal'); sys.path.insert(0, 'store'); import build_legal as BL, listing7 as L7, listing9 as L9
    LG = json.load(open('legal/legal.json', encoding='utf8')); pa, pw = BL.privacy(LG, 'app'), BL.privacy(LG, 'web'); check('馬バトルの通信対戦：' in pa and '馬の名前・牧場の名前・フレンドの情報は送りません' in pa and '馬バトルの友達との対戦：' in pa and '馬バトル' not in pw, 'プライバシーポリシー：送る もの・名前は 送らない（Web版には 出さない）')
    ma = rd('manual/content_app.html'); check('<span class="ui alt">馬バトル</span>' in ma and '馬バトルがつながらない・途中で切れた' in ma and '（TENGERカードバトル・馬バトル）を使うときだけ' in ma, '説明書：馬バトル・つながらない ときの 答え')
    L9.check(); n = len(L7.REVIEW_NOTES.encode()); check('・馬バトル：' in L9.DESCRIPTION and '馬バトル (free' in L7.REVIEW_NOTES and n <= 3965, f'掲載文（{len(L9.DESCRIPTION)}/4000）・審査への メモ（{n}/4000 バイト）')
    check(not re.search(r'\son(click|input|change|load|error|pointer\w+)=["\']', du) and '(?<' not in du and 'リスト' not in du, 'tc_duel.js：字の 中に onclick= など なし・古い iOS で 動く 書き方'); check('bot()' in tst and "btn('友達とバトルを1人で試す'" in tst and "if (!testOn()) return 'off'; if (k === 'tk')" in app, 'テスト版の 道具：1人で 試す（本番では 動かない）')

from assets_dir import adir, expected
TCA = adir('tc_assets'); HAVE = os.path.isdir(TCA) and os.path.isfile(os.path.join(TCA, 'rc_course2.mp4')) and len(os.listdir(TCA)) > 100
if not HAVE:
    print('※ レースの 絵（ios/tc_assets）が ないので、きまりの 見くらべ だけ'); print('結果：', 'OK' if not fails else f'NG {len(fails)}'); sys.exit(1 if fails else 0)

shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run([sys.executable, 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, TARGET='app', TENGEL_TEST='1', TENGEL_DATA_KEY='0' * 32))
for f in expected('tc_assets'): os.path.exists(os.path.join(SRV, 'APP', f)) or os.symlink(os.path.join(TCA, f), os.path.join(SRV, 'APP', f))      # アプリに 入る もの だけ
open(os.path.join(SRV, 'APP', 't.html'), 'w', encoding='utf8').write("""<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>body{margin:0;background:#123}</style><div id="toast" hidden></div>
<script>window.__TEST=true;window.GR=[];window.TengelWallet={on:true,_t:36180,total(){return this._t},avail(){return this._t},events:()=>window.GR,grant:async(id,n,w)=>{window.GR.push({id,n,w});window.TengelWallet._t+=n;return true},tc:null,toy:null};</script>
<script src="fc.js"></script><script src="tc_bundle.js"></script></html>"""); shutil.copy('friend/friend_core.js', os.path.join(SRV, 'APP', 'fc.js'))
open(os.path.join(SRV, 'srv.py'), 'w').write(re.search(r"'srv\.py'\), 'w'\)\.write\(\"\"\"(.*?)\"\"\"\)", rd('test_v324.py'), re.S).group(1).replace('\\\\', '\\'))
srv = subprocess.Popen([sys.executable, os.path.join(SRV, 'srv.py'), str(PORT), SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); hb = subprocess.Popen(['node', 'test_v330_srv.js', str(HB)], stdout=subprocess.PIPE, text=True); hb.stdout.readline(); time.sleep(1)
ctl = lambda **o: json.loads(urllib.request.urlopen(urllib.request.Request(f'http://localhost:{HB}/ctl', data=json.dumps(o).encode()), timeout=10).read())
ST = dict(v=1, color=1, cares=230, total=300, stock=15, heart=0, lv=4, gv=3, gen=3, farm='広中調教師', tickets=2, snd=True, hn='ハルカゼ', run={'m': [4, 1, 2, 1], 'given': 8, 'got': 1, 'tk': 6, 'bond': 21, 'train': 6})
FOE = dict(color=2, hn='シロガネ', run={'m': [1, 1, 2, 4], 'given': 8, 'got': 1, 'tk': 0, 'bond': 30, 'train': 15, 'places': [1, 2, 3, 4, 5, 6]})
def state(**k): now = int(time.time() * 1000); s = dict(ST, stockAt=now, hauto=now, trAt=now, trashAt=now + 600000); s.update(k); return s
# 近くの 部屋の かわり：同じ ブラウザの 2つの ページを BroadcastChannel で つなぐ（本物は Swift の Room.swift）
ROOM = """()=>{ TCDuel._t.link=()=>{ let ch=null,link=null,live=false; return { open:(mode,code,step)=>new Promise((ok,ng)=>{ live=true; ch=new BroadcastChannel('hb'+code); step('wait'); const me=mode; let done=false;
  link={onText:null,onLost:null,send:t=>{ch.postMessage({f:me,t})},close:()=>{ch.postMessage({f:me,k:'bye'});setTimeout(()=>ch.close(),50)}}; window.__cut=()=>ch.postMessage({f:me,k:'bye'});
  ch.onmessage=e=>{const d=e.data;if(d.f===me)return; if(d.k==='hi'){ if(!done){done=true;ch.postMessage({f:me,k:'hi'});step('found');setTimeout(()=>ok(link),200)} } else if(d.k==='bye'){ if(link.onLost)link.onLost() } else if(d.t&&link.onText)link.onText(d.t)};
  ch.postMessage({f:me,k:'hi'}); }), cancel:()=>{ if(ch&&live){live=false;ch.close()} } } }; }"""
NET = "u=>{TCDuel._t.every=300;TCDuel._t.net=b=>fetch('http://localhost:%d/hb',{method:'POST',body:JSON.stringify({u,b})}).then(r=>r.json())}" % HB


def ctx(b): return b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True, locale='ja-JP', timezone_id='Asia/Tokyo')


def opened(pg, net=None):
    pg.evaluate("async()=>{await TCApp.open()}"); pg.wait_for_function("()=>(TCCare.on&&TCCare.S.fitK>0.9)||TCApp.state.visit", timeout=60000); pg.wait_for_timeout(500); pg.evaluate(ROOM); pg.evaluate("()=>{if(window.TCDuel)TCDuel._t.vs=25000}")      # 相手が 決まった 画面（ふだんは 6秒）：2つの 画面を 見る 間 待つ
    if net: pg.evaluate(NET, net)


def page(c, st, w=390, h=844, net=None):
    pg = c.new_page(); pg.set_viewport_size({'width': w, 'height': h}); pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append('ERR ' + str(e)[:200])); pg.on('console', lambda m: pg.errs.append('CON ' + m.text[:200]) if m.type == 'error' and '404' not in m.text else None); pg.on('response', lambda q: pg.errs.append(f'{q.status} ' + q.url.split('/')[-1]) if q.status >= 400 and re.search(r'/(rc_|tc_)', q.url) else None)
    pg.goto(APP + 't.html'); pg.evaluate("s=>localStorage.setItem('tengel.tc',JSON.stringify(s))", st); pg.reload(); opened(pg, net); return pg


def shot(pg, n):
    if SHOTS: pg.screenshot(path=os.path.join(SHOTS, n + '.png'))


def tap(pg, x, y): r = pg.evaluate("()=>{const r=document.querySelector('.tcst').getBoundingClientRect();return [r.left,r.top,r.width,r.height]}"); pg.touchscreen.tap(r[0] + x / 1052 * r[2], r[1] + y / 1657 * r[3])


RACE = (813, 1320)
P_ = lambda pg: pg.evaluate("()=>TCDuel._p&&TCDuel._p.s"); TXT = lambda pg: pg.evaluate("()=>{const e=document.querySelector('#tcd .dbd');return e?e.textContent:''}")
S = lambda pg: pg.evaluate("()=>JSON.parse(JSON.stringify({hb:TCApp.state.hb,stock:TCApp.state.stock,tk:TCApp.state.run.tk,race:TCApp.state.race||null,gr:window.GR}))")
CUR = lambda pg: pg.evaluate("()=>{const m=TCDuel._m,c=m&&m.cur;return c?{win:c.win,rank:c.rank,foe:c.foeRank,lk:c.lk,gift:c.gift,used:!!c.used,name:m.name,foeName:m.foe,g:c.g,E:JSON.stringify(c.E),me:c.me}:null}")


def ask(pg):                             # 「レースへ出走する」を 押して 窓を 出す（重い ときは もう 1回 押す）
    pg.bring_to_front()
    for _ in range(6):
        pg.wait_for_function("()=>TCCare.S.phase==='idle'&&!TCCare.S.mode&&!TCCare.S.busy&&!TCCare.S.push&&!TCRun.isOpen()&&TCCare.S.runK>0.9", timeout=30000); tap(pg, *RACE)
        try: pg.wait_for_selector('#tcGo.on', timeout=4000); pg.wait_for_timeout(450); return
        except Exception: pass
    raise Exception('出走確認の 窓が 出ない')


def enter(pg):
    ask(pg); pg.locator('#tcGo .du').tap(); pg.wait_for_selector('#tcd .db', timeout=8000); pg.wait_for_timeout(420)


def press(pg, d): pg.locator(f'#tcd [data-d="{d}"]').first.tap(); pg.wait_for_timeout(150)


def keys(pg, code):
    for k in code: pg.locator(f'#tcd [data-k="{k}"]').tap()
    pg.locator('#tcd [data-k=go]').tap()


def frame(pg):
    for _ in range(400):
        f = [f for f in pg.frames if 'tc_race.html' in f.url]
        if f:
            try:
                if f[0].evaluate("()=>{const b=document.getElementById('boot');return !!b&&b.hidden}"): return f[0]
            except Exception: pass
        pg.wait_for_timeout(100)
    raise Exception('レースの 画面が 出ない')


def ready(pg):                           # VS → 抽選 → 出走表 → 出走する（相手を 待つ ところ まで）
    if P_(pg) == 'vs':
        try: pg.locator('#tcd [data-d="race"]').first.tap(timeout=3000)
        except Exception: pass                       # 重い ときは 押す 前に 自分から レースへ 進む
        pg.wait_for_timeout(150)
    f = frame(pg); pg.bring_to_front(); pg.wait_for_timeout(250); f.locator('#draw').tap(); f.wait_for_selector('#lineup:not([hidden])', timeout=20000); pg.wait_for_timeout(250); f.locator('#lineup').tap(); f.wait_for_selector('#enterRace:not([hidden])', timeout=5000); pg.wait_for_timeout(250); f.locator('#enterRace').tap(); return f


SEEK = "t=>{const v=document.querySelector('#course');v.currentTime=t}"
CLK = "()=>+document.querySelector('#timer').textContent.split(':')[1]||0"
CHEER = "()=>{const b=document.querySelector('#cheerRace');if(!b||b.hidden||b.disabled)return false;b.click();return true}"
def upto(pg, f, t, sec=40):              # レースの 時計が t秒に なる まで（動画を すすめて）
    f.wait_for_function("()=>document.querySelector('#course').currentTime>.05", timeout=60000); f.evaluate(SEEK, t); f.wait_for_function(f"()=>{{const s=+document.querySelector('#timer').textContent.split(':')[1]||0;return s>={int(t)}}}", timeout=sec * 1000)


def until(pg, js, sec=20): pg.wait_for_function(js, timeout=sec * 1000)


def places(pg, f):                       # ゴールの あと → 着順 → バトルの 結果
    t0 = time.time()
    while time.time() - t0 < 60 and not f.evaluate("()=>{const p=document.querySelector('#afterRace');if(p&&!p.hidden)return true;for(const i of ['#showPlaces','#finishRace']){const b=document.querySelector(i);if(b&&!b.hidden&&b.offsetParent){b.click();break}}return false}"): pg.wait_for_timeout(200)
    pg.wait_for_timeout(300); t = f.evaluate("()=>document.body.textContent"); f.evaluate("()=>document.querySelector('#afterRace').click()"); pg.wait_for_selector('#tcd .rs', timeout=8000); pg.wait_for_timeout(250); return t


def race(A, B, cheers=((), ())):         # 2人とも 最後まで（cheers：押す 区間）
    ctl(do='ice', v=1); [q.evaluate("()=>clearInterval(TCDuel._m.tm)") for q in (A, B)]      # 応援を しめる いちばん おそい 時（27.65秒）は 止めて おく（重い パソコンでも 同じ 結果）
    fa = ready(A); wa = fa.evaluate("()=>document.querySelector('#duelWait').textContent"); fb = ready(B)
    for pg, f, c in ((A, fa, cheers[0]), (B, fb, cheers[1])):
        for s, t in ((0, 4.3), (1, 9)):
            if s in c:
                pg.bring_to_front(); upto(pg, f, t); f.wait_for_function(CHEER, timeout=30000)
    for pg, f in ((A, fa), (B, fb)): upto(pg, f, 20.5)
    for pg, f in ((A, fa), (B, fb)): f.evaluate(SEEK, 31); f.wait_for_function("()=>(+document.querySelector('#timer').textContent.split(':')[1]||0)>=30", timeout=60000)
    ta, tb = places(A, fa), places(B, fb); ctl(do='ice', v=0); return CUR(A), CUR(B), ta, tb, wa


def fits(pg): return pg.evaluate("()=>{const s=document.querySelector('#tcd .dsh').getBoundingClientRect(),b=document.querySelector('#tcd .dbd');return [s.left>=0&&s.right<=innerWidth+.5&&s.top>=0&&s.bottom<=innerHeight+.5,b.scrollWidth-b.clientWidth,Array.from(document.querySelectorAll('#tcd .dbd *')).filter(e=>e.children.length===0&&e.textContent.trim()&&(e.getBoundingClientRect().right>s.right+.5||e.getBoundingClientRect().left<s.left-.5)).length]}")


ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required']
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=ARGS)
        if on('enter'):
            print('■ 入口（5段階目の 馬だけ・出走権は 使わない）')
            c = ctx(b); A = page(c, state(cares=150, lv=3, run={'m': [2, 2, 1, 1], 'given': 6, 'got': 0, 'tk': 0, 'bond': 0, 'train': 0})); tap(A, *RACE); A.wait_for_timeout(900); check(A.evaluate("()=>!document.querySelector('#tcGo.on')&&!TCDuel.isOpen()"), '5段階目に なる 前は 馬バトルの 入口は 出ない'); c.close()
            c = ctx(b); A = page(c, state()); ask(A); t = A.evaluate("()=>document.querySelector('#tcGo').textContent"); shot(A, 'v330_ask'); A.locator('#tcGo .du').tap(); A.wait_for_selector('#tcd .db', timeout=5000); A.wait_for_timeout(420); shot(A, 'v330_pick'); x = TXT(A); s = S(A)
            check('馬バトル' in t and s['tk'] == 6 and s['race'] is None, f'「レースへ出走する」の 窓に 馬バトル・出走権は へらない（{t[:60]!r}）'); check(all(k in x for k in ('ハルカゼ', '逃げ', '本気スイッチ 1/4', '努力スイッチ 1/5', '先にゴールした方の勝ち', '部屋を作る', '部屋に入る', 'すぐ対戦', '勝つとお世話トークン5個チケット×1枚', '番号を作る', '番号で入る', '出走権は使わない')) and '25' not in x, '育てた 脚質メーターと スイッチ・3つの 遊び方・ごほうび')
            check(A.evaluate("()=>[...document.querySelectorAll('#tcd .hm')].map(m=>[...m.querySelectorAll('i')].map(i=>i.querySelectorAll('.on').length))") == [[4, 1, 2, 1]], '脚質メーターの 目もりは 育てた とおり'); check(A.evaluate("()=>[...document.querySelectorAll('#tcd [data-d=q],#tcd [data-d=rc],#tcd [data-d=rj]')].every(b=>b.disabled)") and '準備中' in x, 'サーバーが 使えない とき（ネットが ない 作り）は 通信対戦の ボタンは 押せない'); press(A, 'x'); check(not A.evaluate("()=>TCDuel.isOpen()"), '閉じる'); check(not A.errs, f'エラーなし（{A.errs[:3]}）'); c.close()
            c = ctx(b); A = page(c, state(**FOE)); ask(A); t = A.evaluate("()=>document.querySelector('#tcGo').textContent"); shot(A, 'v330_over'); A.locator('#tcGo .du').tap(); A.wait_for_selector('#tcd .db', timeout=5000); check('馬バトル' in t and P_(A) == 'pick', f'6戦 おわった 馬・出走権 0枚でも 馬バトルは できる（{t[:60]!r}）'); c.close()

        if on('near'):
            print('■ 友達とバトル（近くの iPhone）')
            c = ctx(b); A = page(c, state()); enter(A); press(A, 'host'); code = A.evaluate("()=>TCDuel._p.code"); shot(A, 'v330_host'); check(re.fullmatch(r'\d{4}', code) and code in TXT(A), f'部屋番号 4けた（{code}）')
            B = page(c, state(**FOE)); enter(B); press(B, 'join'); keys(B, code); [q.wait_for_selector('#tcd .vs', timeout=15000) for q in (A, B)]; ca, cb = CUR(A), CUR(B); shot(A, 'v330_vs'); x = TXT(A)
            check(ca['E'] == cb['E'] and [ca['me'], cb['me']] == [0, 1] and [ca['foeName'], cb['foeName']] == ['シロガネ', 'ハルカゼ'] and 'あなた' in x and '相手' in x, '2人に 同じ レースの 中身・馬の 名前'); e = json.loads(ca['E']); check([q['meters'] for q in e['ps']] == [[4, 1, 2, 1], [1, 1, 2, 4]] and [q['bond'] for q in e['ps']] == [21, 30] and [q['training'] for q in e['ps']] == [6, 15], '育てた 脚質メーター・仲良し・トレーニングが そのまま')
            ra, rb, ta, tb, wa = race(A, B, ((0, 1), (1,))); shot(A, 'v330_end_a'); shot(B, 'v330_end_b'); sa, sb = S(A), S(B)
            check('相手を待っているよ' in wa or '準備しているよ' in wa or 'まもなく' in wa, f'「出走する」の あと 相手を 待つ（{wa}）'); check(ra['win'] is not None and ra['win'] != rb['win'] and ra['rank'] == rb['foe'] and rb['rank'] == ra['foe'] and min(ra['rank'], rb['rank']) == 1 and 2 <= max(ra['rank'], rb['rank']) <= 4 and (ra['rank'] == 1) == ra['win'], f"2台で 同じ 結果（{ra['win']} {ra['rank']}着・{ra['foe']}着／{rb['win']} {rb['rank']}着・{rb['foe']}着）")
            check(sa['hb']['tk'] == 0 and sb['hb']['tk'] == 0 and [sa['hb']['win'] + sa['hb']['lose'], sb['hb']['win'] + sb['hb']['lose']] == [1, 1] and sa['tk'] == 6 and not sa['gr'] and not sb['gr'], '友達との バトルは ごほうび なし・出走権も ポイントも かわらない・勝ち負けは 数える'); check(('あなたの勝ち！' in TXT(A)) == ra['win'] and ('相手の勝ち' in TXT(B)) == ra['win'], '結果の 画面')
            A.bring_to_front(); press(A, 'again'); check('返事を待っている' in TXT(A), '「もう1回」→ 相手の 返事を 待つ'); B.wait_for_timeout(300); check('相手はもう1回やりたいって' in TXT(B), '相手の 画面に「もう1回やりたいって！」'); B.bring_to_front(); press(B, 'again'); [q.wait_for_selector('#tcd .vs', timeout=8000) for q in (A, B)]; ca2 = CUR(A); check(ca2['g'] == 2 and ca2['E'] != ca['E'] and ca2['E'] == CUR(B)['E'], '2戦目は 新しい 枠番と くじ')
            press(A, 'x'); B.wait_for_timeout(400); check(P_(A) == 'pick' and '相手がやめた' in TXT(B), f'出走の 前に やめる → 相手に 知らせる（{TXT(B)[:0]}{P_(B)}）'); check(not A.errs and not B.errs, f'エラーなし（{A.errs[:3]}{B.errs[:3]}）'); c.close()
            c = ctx(b); A = page(c, state()); enter(A); press(A, 'host'); code = A.evaluate("()=>TCDuel._p.code"); B = page(c, state(hn='公式運営スタッフ', color=2)); enter(B); press(B, 'join'); keys(B, code); A.wait_for_selector('#tcd .vs', timeout=15000); ng = A.evaluate("()=>FriendCore.ngName('公式運営スタッフ')"); check(ng and CUR(A)['foeName'] == '友達の馬' and '運営' not in TXT(A), f"使えない 言葉の 名前は 出さない（{CUR(A)['foeName']}）"); c.close()

        if on('back'):
            print('■ レースの 途中の「← 戻る」と 🔊')
            c = ctx(b); A = page(c, state()); A.evaluate("()=>TCApp.test.duel('near')"); A.wait_for_selector('#tcd .vs', timeout=15000); f = ready(A); A.wait_for_timeout(300); HIT = "q=>{const e=document.querySelector(q),r=e.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!h&&(h===e||e.contains(h))}"
            q = [A.evaluate(HIT, x) for x in ('[data-tc=back]', '[data-tc=snd]')]; g = A.evaluate("()=>{const r=document.querySelector('#tcdRace').getBoundingClientRect(),t=document.querySelector('[data-tc=back]').getBoundingClientRect();return [r.top>=t.bottom-1,Math.round(r.bottom)===innerHeight]}"); check(q == [True, True] and g == [True, True], f'レースの 間も 上の「← 戻る」と 🔊 が 見えて 押せる（{q}{g}）'); shot(A, 'v330_race_head')
            A.locator('[data-tc=back]').tap(); A.wait_for_selector('#tcdAsk', timeout=20000); t = A.evaluate("()=>document.querySelector('#tcdAsk').textContent"); shot(A, 'v330_quit'); A.locator('#tcdAsk [data-a=n]').tap(); A.wait_for_timeout(250); check('バトルをやめて戻る？' in t and A.evaluate("()=>!document.querySelector('#tcdAsk')&&TCDuel.raceOn()"), f'「← 戻る」→ やめるか 聞く → 続ける（{t[:40]}）')
            A.locator('[data-tc=back]').tap(); A.wait_for_selector('#tcdAsk', timeout=20000); A.locator('#tcdAsk [data-a=y]').tap(); A.wait_for_timeout(400); check(P_(A) == 'pick' and 'バトルをやめたよ' in TXT(A) and not A.evaluate("()=>TCDuel.raceOn()") and S(A)['hb']['win'] + S(A)['hb']['lose'] == 0, 'やめる → 馬バトルの はじめの 窓へ（勝ち負けに 数えない）'); check(not A.errs, f'エラーなし（{A.errs[:3]}）'); c.close()

        if on('leave'):
            print('■ レースの 途中で 相手が いなく なった')
            c = ctx(b); A = page(c, state()); enter(A); press(A, 'host'); code = A.evaluate("()=>TCDuel._p.code"); B = page(c, state(**FOE)); enter(B); press(B, 'join'); keys(B, code); [q.wait_for_selector('#tcd .vs', timeout=15000) for q in (A, B)]; fa = ready(A); fb = ready(B); upto(A, fa, 9); fa.wait_for_function(CHEER, timeout=20000); upto(B, fb, 5); B.evaluate("()=>TCDuel.close()"); A.bring_to_front(); upto(A, fa, 20.5); fa.evaluate(SEEK, 31); fa.wait_for_function("()=>(+document.querySelector('#timer').textContent.split(':')[1]||0)>=30", timeout=60000); places(A, fa); r = CUR(A); x = TXT(A)
            check(r['lk'] and r['win'] is not None and r['rank'] >= 1 and 'もう1回' not in x and '相手は帰ったよ' in x, f"残った 人は 最後まで 見られる・結果も 決まる（{r['win']}・{r['rank']}着）"); check(not A.errs, f'エラーなし（{A.errs[:3]}）'); c.close()
            c = ctx(b); A = page(c, state()); A.evaluate("()=>{TCDuel._t.L=null}"); enter(A); press(A, 'join'); keys(A, '9999'); A.wait_for_timeout(500); check('部屋を探しているよ' in TXT(A), '部屋を さがす'); press(A, 'x'); check(P_(A) == 'pick', 'さがす のを やめる'); c.close()

        if on('net'):
            print('■ 通信対戦（すぐ対戦・ごほうび）')
            ctl(do='win', v=1); cA, cB = ctx(b), ctx(b); A = page(cA, state(), net='userAAAA'); B = page(cB, state(**FOE), net='userBBBB'); enter(A); press(A, 'q'); A.wait_for_timeout(900); check(P_(A) == 'q' and '相手を探しているよ' in TXT(A), 'すぐ対戦：相手を さがす'); shot(A, 'v330_q'); enter(B); press(B, 'q'); [q.wait_for_selector('#tcd .vs', timeout=20000) for q in (A, B)]; ca = CUR(A)
            check(ca['E'] == CUR(B)['E'] and ca['foeName'] == '相手の馬' and 'シロガネ' not in ca['E'] and 'ハルカゼ' not in ca['E'] and 'シロガネ' not in TXT(A), '相手の 名前は 出ない・送らない'); sent = [json.loads(m) for u, op, m in ctl(do='log') if op == 'hs' and m]; i0 = [m for m in sent if m['t'] == 'in']; check(len(i0) == 2 and all(set(m['p']) <= {'coat', 'bond', 'training', 'meters'} for m in i0), f"サーバーに 送る もの：{sorted(i0[0]['p'])}")
            ra, rb, ta, tb, wa = race(A, B, ((0,), (1,))); sa, sb = S(A), S(B); shot(A, 'v330_net_lose'); shot(B, 'v330_net_win'); check(ra['win'] is False and rb['win'] is True and rb['rank'] == 1 and ra['foe'] == 1 and ra['rank'] == rb['foe'], f"サーバーが 決めた 勝ちと 同じ（{ra['rank']}着・{rb['rank']}着）")
            check(sb['hb']['tk'] == 1 and sa['hb']['tk'] == 0 and sa['hb']['pend'] is None and sb['hb']['pend'] is None and not sb['gr'], f"勝った 人に チケット 1枚・負けた 人は なし（{sb['hb']}）"); x = TXT(B); check('お世話トークン5個チケットを1枚もらったよ' in x and '次の相手を探す' in x and 'もう1回' not in x and '今すぐ使う' in x, '結果の 画面：チケット・次の 相手'); B.bring_to_front(); press(B, 'use'); s2 = S(B); check(s2['hb']['tk'] == 0 and s2['stock'] == 20 and '5個増えたよ' in TXT(B), f"今すぐ使う → お世話トークン 15 → {s2['stock']}")
            press(B, 'q'); B.wait_for_timeout(700); check(P_(B) in ('q', 'go'), '次の 相手を さがす'); press(B, 'x'); B.wait_for_timeout(300); check(P_(B) == 'pick' and '1勝0敗' in TXT(B), f'やめる・これまでの 勝ち負け'); check(not A.errs and not B.errs, f'エラーなし（{A.errs[:3]}{B.errs[:3]}）'); cA.close(); cB.close()

        if on('close'):
            print('■ 通信対戦の 途中で アプリを 閉じた')
            ctl(do='win', v=0); cA, cB = ctx(b), ctx(b); A = page(cA, state(), net='userCCCC'); B = page(cB, state(**FOE), net='userDDDD'); enter(A); press(A, 'q'); A.wait_for_timeout(500); enter(B); press(B, 'q'); [q.wait_for_selector('#tcd .vs', timeout=20000) for q in (A, B)]; mid = A.evaluate("()=>TCDuel._m.mid"); fa = ready(A); fb = ready(B); upto(A, fa, 5); s = S(A); check(s['hb']['pend'] and s['hb']['pend']['mid'] == mid, '出走したら「まだ 結果を 見て いない 試合」を おぼえる')
            A.reload(); upto(B, fb, 20.5); ctl(do='skew', v=40000); fb.evaluate(SEEK, 31); fb.wait_for_function("()=>(+document.querySelector('#timer').textContent.split(':')[1]||0)>=30", timeout=60000); places(B, fb); check(CUR(B)['win'] is False and CUR(B)['lk'], '残った 人は 最後まで・負け'); opened(A, 'userCCCC'); got = A.evaluate("async()=>await TCDuel.recover()"); s = S(A); check(got and s['hb']['tk'] == 1 and s['hb']['pend'] is None and s['hb']['win'] == 1, f"開き直した あと：勝って いたので チケット 1枚（{s['hb']}）"); got = A.evaluate("async()=>await TCDuel.recover()"); check(not got and S(A)['hb']['tk'] == 1, '2回 もらえない'); ctl(do='skew', v=-40000); check(not B.errs, f'エラーなし（{B.errs[:3]}）'); cA.close(); cB.close()

            # 途中で やめて、すぐ つぎの「すぐ対戦」：前の 結果を 先に 聞く（上書きして チケットを なくさない）
            ctl(do='win', v=0); cA, cB = ctx(b), ctx(b); A = page(cA, state(), net='userIIII'); B = page(cB, state(**FOE), net='userJJJJ'); enter(A); press(A, 'q'); A.wait_for_timeout(500); enter(B); press(B, 'q'); [q.wait_for_selector('#tcd .vs', timeout=20000) for q in (A, B)]; fa = ready(A); fb = ready(B); [until(q, '()=>TCDuel._m.cur.go', 30) for q in (A, B)]; B.evaluate("()=>{TCDuel._t.net=()=>new Promise(()=>{})}"); ctl(do='ice', v=1); upto(A, fa, 5); A.bring_to_front(); A.locator('[data-tc=back]').tap(); A.wait_for_selector('#tcdAsk', timeout=20000); A.locator('#tcdAsk [data-a=y]').tap(); A.wait_for_timeout(400); s = S(A); check(P_(A) == 'pick' and s['hb']['pend'] and s['hb']['tk'] == 0, '途中で やめる：結果は まだ（おぼえて いる）'); press(A, 'q'); A.wait_for_timeout(900); x = TXT(A); ctl(do='skew', v=40000); A.wait_for_function("()=>TCDuel._p.s==='q'", timeout=20000); A.wait_for_timeout(200); s = S(A); y = TXT(A); shot(A, 'v330_q_note'); check('前の対戦の結果を確かめているよ' in x and s['hb']['tk'] == 1 and s['hb']['pend'] is None and '前の対戦で勝っていたよ' in y and '相手を探しているよ' in y, f"つぎの 対戦の 前に 前の 結果を 聞く → チケット 1枚（{s['hb']['tk']}枚・{x[:24]!r} → {y[:60]!r}）"); press(A, 'x'); ctl(do='ice', v=0); ctl(do='skew', v=-40000); check(not A.errs and not B.errs, f'エラーなし（{A.errs[:3]}{B.errs[:3]}）'); cA.close(); cB.close()

        if on('code'):
            print('■ 番号で 友達と')
            ctl(do='win', v=-1); cA, cB = ctx(b), ctx(b); A = page(cA, state(), net='userEEEE'); B = page(cB, state(**FOE), net='userFFFF'); enter(A); press(A, 'rc'); A.wait_for_function("()=>TCDuel._p.s==='rc'", timeout=8000); code = A.evaluate("()=>TCDuel._p.code"); shot(A, 'v330_rc'); check(re.fullmatch(r'\d{6}', code) and code in TXT(A), f'番号 6けた（{code}）')
            enter(B); press(B, 'rj'); keys(B, '000000'); B.wait_for_function("()=>TCDuel._p.s==='rj'&&!!TCDuel._p.msg", timeout=8000); check('その番号は見つからない' in TXT(B), 'ない 番号'); shot(B, 'v330_rj'); keys(B, code); [q.wait_for_selector('#tcd .vs', timeout=20000) for q in (A, B)]; ra, rb, *_ = race(A, B); check(ra['win'] != rb['win'] and S(A)['hb']['tk'] == 0 and S(B)['hb']['tk'] == 0, '番号の 友達は ごほうび なし'); A.bring_to_front(); press(A, 'again'); B.wait_for_function("()=>TCDuel._m&&TCDuel._m.foeAgain", timeout=8000); press(B, 'again'); [q.wait_for_function("()=>TCDuel._p.s==='vs'", timeout=10000) for q in (A, B)]; check(CUR(A)['g'] == 2 and CUR(A)['E'] == CUR(B)['E'], '「もう1回」で 2戦目'); check(not A.errs and not B.errs, f'エラーなし（{A.errs[:3]}{B.errs[:3]}）'); cA.close(); cB.close()

        if on('old'):
            print('■ 前の サーバー・つながらない')
            c = ctx(b); A = page(c, state(), net='userGGGG'); ctl(do='mode', v='old'); enter(A); press(A, 'q'); A.wait_for_function("()=>TCDuel._p.s==='pick'&&!!TCDuel._p.msg", timeout=8000); check('今は馬バトルの通信対戦を使えないよ（準備中）' in TXT(A), 'サーバーを 新しく する 前：準備中（近くの 友達とは 遊べる）'); ctl(do='mode', v='down'); press(A, 'rc'); A.wait_for_function("()=>TCDuel._p.s==='pick'&&!!TCDuel._p.msg", timeout=8000); check('つながらなかった' in TXT(A), 'つながらない'); ctl(do='mode', v='on'); press(A, 'q'); A.wait_for_timeout(900); check(P_(A) == 'q', 'もどったら さがせる'); press(A, 'x'); check(not A.errs, f'エラーなし（{A.errs[:3]}）'); c.close()

        if on('ticket'):
            print('■ お世話トークン5個チケット（お世話トークン購入の 窓）')
            BUY = "()=>TCBuy.open(document.querySelector('#tcOv .tcst'),TCApp.buy)"; ROW = "()=>{const r=document.querySelector('[data-s=ticket]');return r?[r.textContent,!!r.querySelector('[data-b=tk]')]:null}"; HB = lambda n: {'tk': n, 'win': 2, 'lose': 1, 'pend': None, 'got': []}
            c = ctx(b); A = page(c, state(stock=12, hb=HB(2))); A.evaluate(BUY); A.wait_for_timeout(700); shot(A, 'v330_buy'); q = A.evaluate(ROW); check(q and q[1] and 'チケット ×2枚' in q[0] and '使う' in q[0], f'窓に チケットの 行（{q}）'); A.locator('[data-s=ticket] [data-b=tk]').tap(); A.wait_for_timeout(300); s = S(A); x = A.evaluate("()=>document.querySelector('.bmsg').textContent"); check(s['hb']['tk'] == 1 and s['stock'] == 17 and '＋5個' in x and s['gr'] == [], f"使う → 12 → {s['stock']}個・残り {s['hb']['tk']}枚・ポイントは へらない（{x}）")
            A.locator('[data-s=ticket] [data-b=tk]').tap(); A.wait_for_timeout(300); s = S(A); check(s['hb']['tk'] == 0 and s['stock'] == 22 and A.evaluate(ROW) is None, f"0枚に なったら 行は 出ない（{s['stock']}個）"); check(json.loads(A.evaluate("()=>localStorage.getItem('tengel.tc')"))['hb']['tk'] == 0, '保存も 0枚'); check(not A.errs, f'エラーなし（{A.errs[:3]}）'); c.close()
            c = ctx(b); A = page(c, state(stock=22, hb=HB(1))); A.evaluate(BUY); A.wait_for_timeout(700); q = A.evaluate(ROW); r = A.evaluate("()=>TCApp.buy.useTicket()"); s = S(A); check(q and not q[1] and '25個を超える' in q[0] and r['ok'] is False and s['hb']['tk'] == 1 and s['stock'] == 22, f'入りきらない とき（25個を 超える）は 使えない・チケットは のこる（{q}）'); c.close()

        if on('size'):
            print('■ 小さい 画面・長い 名前')
            for w, h in ((320, 568), (375, 667), (430, 932)):
                c = ctx(b); A = page(c, state(hn='アイウエオカキクケコサシ'), w, h, net='userHHHH'); enter(A); f1 = fits(A); shot(A, f'v330_pick_{w}'); press(A, 'rj'); f2 = fits(A); press(A, 'x'); press(A, 'host'); f3 = fits(A); press(A, 'x'); A.evaluate("()=>TCDuel.close()"); A.evaluate("()=>TCApp.test.duel('near')"); A.wait_for_selector('#tcd .vs', timeout=15000); f4 = fits(A); shot(A, f'v330_vs_{w}'); check(all(x == [True, 0, 0] for x in (f1, f2, f3, f4)), f'{w}×{h}：窓が 画面の 中・はみ出す 字は ない（{f1}{f2}{f3}{f4}）'); check(not A.errs, f'エラーなし（{A.errs[:3]}）'); c.close()
        b.close()
finally:
    srv.kill(); hb.kill(); shutil.rmtree(SRV, ignore_errors=True)
print('結果：', 'OK' if not fails else f'NG {len(fails)}'); sys.exit(1 if fails else 0)
