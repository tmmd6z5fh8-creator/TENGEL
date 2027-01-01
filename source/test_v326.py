# 第4.326版（2026.12.30-3）の テスト
#   python3 test_v326.py        （SHOTS=フォルダ で 画面を 写す・ONLY=calc,name,race で えらんで 回す・ios/tc_assets が ある とき だけ レースの 画面の テスト）
#   ① まさちゃん 2026/12/30 15:33「これまた変更点あるから確認して導入して！」（TENGER_Race_Training_flow14）
#      ・16頭の 内と 外の 並びが、直線 → コーナー（8秒）→ 最終直線（20秒）の カメラの 切り替わりで 入れ替わらない（前は 120組の うち 30〜45組）
#      ・左上の 札：馬の 名前（12文字まで）と 順位（2けた でも）が 重ならない
#      ・24〜28秒：自分の 馬が 画面の 左に 出たら、左の 矢印と 馬番の 札
#      ・着順・走る 距離・応援の 逆転・脚質の 特別な 走り方は 前と 同じ 決まり
#   ② まさちゃん 15:39「C層非該当の名前をC層①に変更して！C層1段階は②、C層2段階は③にして！」（App Store版 だけ・名前 だけ：判定・買い目・保存の しるしは 同じ）
#   ③ 全文コピーの「④3着判定」：いつも 今の 買い目から（前は C層①で「3着【undefined】」・A層で 大穴が ぬけて いた）
import json, os, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, W)
SRV = os.path.join(W, 'srv_v326'); PORT = 8926; APP = f'http://localhost:{PORT}/APP/'
SHOTS = os.environ.get('SHOTS'); fails = []; ONLY = os.environ.get('ONLY', '')
on = lambda k: not ONLY or k in ONLY.split(',')
rd = lambda p: open(p, encoding='utf8').read()


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


# ---------- ① 計算 ----------
if on('calc'):
    print('■ ① レースの 展開（tc/race/course.js・cheer.js）')
    JS = r"""
const vm=require('vm'),fs=require('fs'),D='tc/race/';const c=vm.createContext({console,performance,localStorage:{getItem:()=>null,setItem:()=>{}}});c.window=c;
vm.runInContext(['skills.js','names.js','nose.js','course.js','cheer.js'].map(f=>fs.readFileSync(D+f,'utf8').replace(/^if\s*\(typeof module.*$/gm,'')).join('\n')+'\n;globalThis.__x={planRace,TengerCheer,horseNames,tengerSkills};',c);
const {planRace,TengerCheer,horseNames:N,tengerSkills:K}=c.__x,P={horseId:'x',name:'テスト',coat:'黒',bond:0,training:0,meters:[0,0,0,0]},C=['茶色','黒','白','月毛','ぶち柄'],med=v=>v.slice().sort((a,b)=>a-b)[v.length>>1];
const H=i=>Array.from({length:16},(_,k)=>[N[(k*7+i)%N.length],C[(k*3+i)%5]]),win=n=>n===4||n===11?[4,11]:[n];
const inv=(p,t0,t1)=>{const a=p.at(t0).pack,b=p.at(t1).pack,g=(q,n)=>q.find(e=>e.no===n);let k=0;for(let i=1;i<=16;i++)for(let j=i+1;j<=16;j++)if((g(a,i).y-g(a,j).y)*(g(b,i).x-g(b,j).x)<0)k++;return k};
const out=p=>{let k=0;for(let t=4;t<24;t+=.1)for(const e of p.at(t).pack)if(e.x<0||e.x>1080)k++;return k};
const ok=(p,w)=>{const r=p.results.map(e=>e.no);return new Set(r).size===16&&JSON.stringify(p.winners.map(e=>e.no).sort())===JSON.stringify([...w].sort())&&r.every((n,i)=>p.story.order[i]===n)};
const T={n:0,ord:0,i8:0,i20:0,out:0,back:0,bord:0,bi:0,bout:0,same:0,sp:0,sord:0,si:0,sout:0,left:0};const ms=[],mb=[];
for(let i=0;i<160;i++){const n=i%16+1,first=(i*5+3+(i>>4))%16+1,r={...K.decide(P,[(n-.5)/16,.9,.9,.9,.9,.9,.9,(first-.5)/16]),horses:H(i)},w=r.winners;let t=performance.now();const p=planRace(r);ms.push(performance.now()-t);T.n++;
 if(!ok(p,w))T.ord++;T.i8+=inv(p,7.999,8.001);T.i20+=inv(p,20.001,19.999);T.out+=out(p);for(let q=24;q<28;q+=.05)if(p.at(q).mine.x<0){T.left++;break}
 if(!r.playerWon){t=performance.now();const b=TengerCheer.comeback(r,p);mb.push(performance.now()-t);T.back++;if(!ok(b,win(n))||b.player.rank!==0)T.bord++;T.bi+=inv(b,7.999,8.001)+inv(b,20.001,19.999);T.bout+=out(b);
  for(const q of [4.5,7.9,8.1,15,19.9,20.1,23.9]){const x=p.at(q).pack,y=b.at(q).pack;if(x.some(e=>{const f=y.find(z=>z.no===e.no);return Math.abs(f.x-e.x)>.01||Math.abs(f.y-e.y)>.01}))T.same++}}}
for(let i=0;i<80;i++){const n=i%16+1,k=(n-1)>>2,p=planRace({n,first:n,winners:win(n),playerWon:true,horses:H(i),skills:{guaranteed:true,matchedStyle:k,effects:[{won:true,matched:true,style:k}]}});T.sp++;if(!p.story.special||!ok(p,win(n)))T.sord++;T.si+=inv(p,7.999,8.001)+inv(p,20.001,19.999);T.sout+=out(p)}
console.log(JSON.stringify({...T,ms:med(ms),mb:med(mb)}));"""
    r = json.loads(subprocess.run(['node', '-e', JS], capture_output=True, text=True, check=True).stdout)
    check(r['ord'] == 0 and r['i8'] == 0 and r['i20'] == 0 and r['out'] == 0, f"ふつうの レース {r['n']}回：決まった 着順の とおり・8秒と 20秒で 内と 外が 入れ替わらない（{r['i8']}・{r['i20']}組）・24秒まで 16頭とも 画面の 中")
    check(r['back'] > 100 and r['bord'] == 0 and r['bi'] == 0 and r['bout'] == 0 and r['same'] == 0, f"応援の 逆転 {r['back']}回：自分が 1着・24秒までは もとの レースと 同じ 場所・入れ替わり なし（{r['bi']}）")
    check(r['sp'] == 80 and r['sord'] == 0 and r['si'] == 0 and r['sout'] == 0, f"脚質と 枠が 合った 特別な 走り方 {r['sp']}回：1着・入れ替わり なし・画面の 中")
    check(r['left'] > 20 and r['ms'] < 200 and r['mb'] < 200, f"左に 離される レースも ある（{r['left']}回：矢印の 札の 出番）・計算は まん中 {r['ms']:.0f}ms・逆転 {r['mb']:.0f}ms")
    rc = rd('tc/race/racing.js')
    check('function leftRunner(e,t)' in rc and 'if(t>=24&&t<28&&frame.mine.x<0)leftRunner(frame.mine,t);' in rc and "const stacked=letters>9" in rc, '矢印の 札・名前と 順位の 場所（racing.js）')
    check("tengel.tcpace" in rd('tc/race/course.js') and 'rc_course2.mp4' in rc and 'alternative.story.callers=plan.story.featured' in rc and 'レースを読み込めなかったよ' in rc and 'lightDevice' not in rc, 'テンゲルの 直し（保存の 名前・素材の 名前・実況の 札・文）は のこって いる')

# ---------- ② 名前 ----------
print('■ ② C層の 名前（コード）')
s, eng, man, bm = rd('src.html'), rd('engine.js'), rd('manual/content_app.html'), rd('manual/build_manual.py')
check("if (NATIVE_APP) Object.assign(T.KUBUN_LABEL, { C0: 'C層①', C1: 'C層②', C2: 'C層③' });" in s and "C0: 'C層・非該当', C1: 'C層・第1段階', C2: 'C層・第2段階'" in eng, 'App Store版 だけ 名前を かえる（Web版の engine.js は そのまま）')
check(not re.search('非該当|第[12]段階', man) and 'C層①／C層②／C層③' in man and "'result_c': ('判定結果の画面（C層③の例）'" in bm, '説明書も 新しい 名前（前の 名前は のこって いない）')

from assets_dir import adir
TCA = adir('tc_assets'); HAVE = os.path.isdir(TCA) and os.path.isfile(os.path.join(TCA, 'rc_course2.mp4')) and len(os.listdir(TCA)) > 100
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, TARGET='app', TENGEL_TEST='1', TENGEL_DATA_KEY='0' * 32))
p = os.path.join(SRV, 'APP', 'index.html'); h = rd(p); open(p, 'w', encoding='utf8').write(h.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
mh = rd(os.path.join(SRV, 'APP', 'manual.html')); check(not re.search('C層・|第[12]段階', mh) and 'C層③の例' in mh, 'できた 説明書にも 前の 名前が ない')
if HAVE:
    for f in os.listdir(TCA): os.path.exists(os.path.join(SRV, 'APP', f)) or os.symlink(os.path.join(TCA, f), os.path.join(SRV, 'APP', f))
    # 見る ため だけの 口（この 写しに だけ）：時刻を きめて 1まい かく・名前と 順位を かえる
    q = os.path.join(SRV, 'APP', 'tc_race.js'); t = rd(q); a = 'return {start,warm,unlock,duel:duelEvent};'; assert t.count(a) == 1
    open(q, 'w', encoding='utf8').write(t.replace(a, """return {start,warm,unlock,duel:duelEvent,__d:{ready:()=>active&&notice.hidden,
 async at(v){if(playing)pause();cancelAnimationFrame(raf);if(video&&Math.abs(film.currentTime-v)>.001){film.currentTime=v;await new Promise(r=>{const d=setTimeout(r,4000);film.addEventListener('seeked',()=>{clearTimeout(d);r()},{once:true})})}photoKey=0;badgeKey=-1;time=v;if(v>=28&&v<30)draw(28.05);draw(v);const f=plan.at(v>=28&&v<30?28:v);return {x:Math.round(f.mine.x),rank:f.rank,n:race.n}},
 name(v){race.horses[race.n-1][0]=v;plan.entries[race.n-1].name=v},rank(k){const o=plan.__at||(plan.__at=plan.at);plan.at=k?(...q)=>({...o(...q),rank:k}):o},
 left(){for(let i=0;i<900;i++){const p=planRace(race);if(p.at(26.2).mine.x<-40&&p.at(24.4).mine.x>60){plan=race.plan=p;return true}}return false}}};"""))
    open(os.path.join(SRV, 'APP', 't.html'), 'w', encoding='utf8').write("""<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>body{margin:0;background:#123}</style><div id="toast" hidden></div>
<script>window.__TEST=true;window.TengelWallet={on:true,total:()=>5000,avail:()=>5000,events:()=>[],grant:async()=>true,spend:async()=>true};window.toast=t=>{};</script>
<script src="tc_bundle.js"></script></html>""")
srv = subprocess.Popen([sys.executable, '-c', """
import http.server,os,re,sys
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(self,*a): pass
    def do_GET(self):
        p=self.translate_path(self.path);m=re.fullmatch(r'bytes=(\\d+)-(\\d*)',self.headers.get('Range') or '')
        if not m or not os.path.isfile(p): return super().do_GET()
        n=os.path.getsize(p);a=int(m[1]);b=min(n-1,int(m[2]) if m[2] else n-1);self.send_response(206);self.send_header('Content-Type',self.guess_type(p));self.send_header('Content-Range',f'bytes {a}-{b}/{n}');self.send_header('Content-Length',str(b-a+1));self.end_headers()
        with open(p,'rb') as f:
            f.seek(a);left=b-a+1
            while left>0:
                d=f.read(min(65536,left))
                if not d: break
                try: self.wfile.write(d)
                except OSError: return
                left-=len(d)
os.chdir(sys.argv[2]);http.server.ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1])),H).serve_forever()
""", str(PORT), SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required']
FAKE = rd('test_cb.py').split('FAKE = """')[1].split('"""')[0]


def shot(x, nm):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); x.screenshot(path=os.path.join(SHOTS, nm + '.png'))


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        if pg.locator('#gateGo').count():
            if not g.evaluate("e => e.classList.contains('fade')"):
                try: pg.locator('#gateGo').click(timeout=3000)
                except Exception: pass
        pg.wait_for_timeout(150)


def form(r, dist, baba, odds, s1, s5, s10):
    return {"id": None, "venue": '', "date": '2026-11-14', "r": str(r), "dist": str(dist), "surface": "ダ", "baba": baba, "n": str(len(odds)), "tan1": "", "s1": str(s1), "s1combo": '', "s5": str(s5), "s5combo": "", "s10": str(s10), "s10combo": "",
            "rows": [{"no": i + 1, "tan": str(t), "fuku": ""} for i, t in enumerate(odds)], "rname": "", "start": ''}


O12 = [2.1, 3.4, 5.2, 7.8, 9.5, 12.4, 16.8, 22.5, 31.0, 45.6, 58.3, 82.1]; C12 = [3.0] + O12[1:]
RACES = [('A層（固定）', 'A層×固定', 'A層', '人気・中穴・大穴', form(9, 1400, '良', O12, 18.5, 42.6, 78.9)), ('B層（固定）', 'B層×固定', 'B層', '人気・大穴', form(10, 1600, '稍重', O12, 29.2, 58.4, 93.7)),
         ('C層①', 'C層①', 'C層①', '中穴・大穴', form(2, 1200, '良', C12, 70.0, 140.0, 260.0)), ('C層②', 'C層②', 'C層②', '人気・中穴・大穴・超大穴', form(8, 1600, '良', C12, 70.0, 140.0, 260.0)),
         ('C層③', 'C層③', 'C層③', '人気・中穴・超大穴', form(11, 1800, '良', C12 + [95.0, 120.0], 95.2, 204.6, 338.0))]
OLD = ('C層・', 'C層×', '第1段階', '第2段階', 'C非該当', 'C第1', 'C第2', '層・非該当')
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=ARGS)
        if on('name'):
            print('■ ② ③ 判定・買い目編集・実測・記録・書き出し（App Store版）')
            ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True); ctx.add_init_script(FAKE); ctx.add_init_script("window.__TYDEF = '馬単';")      # 第4.334版：判定は 券種を 選んで から（ここは 馬単を 選んだ ことに）
            ctx.expose_binding('__saveBackup', lambda s_, t_: None); ctx.expose_binding('__marker', lambda s_, q_: {'ok': True, 'has': False, 'value': None}); ctx.route('**/__native/autobackup.json', lambda r_: r_.fulfill(status=404, body='not found')); ctx.route(re.compile(r'^https?://(?!localhost)'), lambda r_: r_.abort())
            pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(1500)
            for lab, foot, short, third, f in RACES:
                pg.evaluate("f => localStorage.setItem('tengel.form', f)", json.dumps(f, ensure_ascii=False)); pg.reload(); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(700)
                q = pg.evaluate("()=>{const r=document.querySelector('#result');return {k:r.querySelector('.vkubun').textContent,f:r.querySelector('.vfoot .small').textContent,t:r.innerText,x:window.__judgeTextApp()}}")
                bad = [w for w in OLD if w in q['t'] or w in q['x']]
                check(q['k'].strip().endswith(lab) and q['f'].startswith('レース判定：' + foot) and not bad, f"判定：{q['k'].strip()}・{q['f'].split('　')[0]}（前の 名前 {bad}）")
                check(f'区分：【{short}】' in q['x'] and f'④3着判定：3着【{third}】' in q['x'] and 'undefined' not in q['x'] and 'undefined' not in q['t'] and '②馬単ゾーンごとの3着\n' in q['x'], f'全文コピー：区分【{short}】・④3着【{third}】')
                shot(pg.locator('#result'), 'v326_' + short)
            pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(700); z = pg.evaluate("()=>[...document.querySelectorAll('#zoneCard .zk-tabs button')].map(e=>e.textContent)"); check(z == ['A層', 'B層', 'C層①', 'C層②', 'C層③'], f'買い目編集の 区分（{z}）')
            g = []
            for k in ('C0', 'C1', 'C2'): g.append(pg.evaluate("k=>{document.querySelector(`#zoneCard [data-zk=${k}]`).click();const h=document.querySelector('.zk-head');return [h.querySelector('b').textContent,h.nextElementSibling.textContent]}", k))
            check([x[0] for x in g] == ['C層①', 'C層②', 'C層③'] and not any(w in x[1] for x in g for w in OLD), f'買い目編集の 見出しと 説明（{g}）')
            # 前の 版で 決めた 買い目・記録（しるしは C0／C1／C2 の まま）が 新しい 名前で 出る
            pg.evaluate("(z) => document.dispatchEvent(new CustomEvent('tengel:zones', { detail: z }))", {'v': 2, 'act': 1, 'slots': {'1': {'C2': [{'a': '超大穴', 'b': ['人気'], 't': ['人気']}]}}}); pg.wait_for_timeout(700)
            q = pg.evaluate("()=>[T.isCustom('C2'),[...document.querySelectorAll('#result .zone:first-child .zflow > span:not(.zn):not(.prov)')].map(e=>e.textContent).join(''),document.querySelector('#result .vkubun').textContent.trim(),window.__judgeTextApp()]")
            check(q[0] and q[1] == '超大穴→人気' and q[2].endswith('C層③') and '④3着判定：3着【人気】' in q[3], f'保存して ある 買い目（C2）は そのまま C層③に（{q[:3]}）'); pg.evaluate("() => document.dispatchEvent(new CustomEvent('tengel:zones', { detail: null }))"); pg.wait_for_timeout(400)
            import random; rnd = random.Random(5); mine = []
            for i in range(60):
                d = f'2026-09-{(i // 4) + 2:02d}'; r_, n = i % 4 * 3 + 1 + (i // 4) % 3, rnd.choice([10, 11, 12, 13, 14, 15]); t1 = round(rnd.uniform(1.4, 4.6), 1); x1 = round(t1 * rnd.uniform(5, 30), 1); o = rnd.sample(range(1, n + 1), 3)
                mine.append({'id': d.replace('-', '') + f'-m2-{r_:02d}', 'date': d, 'venue': '', 'r': r_, 'baba': '良', 'dist': 1400, 'surface': 'ダ', 'n': n, 'tan1': t1, 's1': x1, 's5': round(x1 * 2.4, 1), 's10': round(x1 * 4.1, 1), 'p1': o[0], 'p2': o[1], 'p3': o[2], 'umatanPay': None, 'sanrenPay': None, 'note': '', 'cnt': 1})
            pg.evaluate("(rows) => TengelLocal.slots.replace(2, rows, { source: 'input' })", mine); pg.wait_for_timeout(500); pg.evaluate("TengelLocal.slots.setActive(2)"); pg.wait_for_timeout(1200)
            for w in (390, 320):
                pg.set_viewport_size({'width': w, 'height': 780}); pg.click('.tabbar button[data-tab=stats]'); pg.wait_for_timeout(900)
                q = pg.evaluate("()=>({seg:[...document.querySelectorAll('#pairSeg button')].map(e=>[e.textContent,e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().height>44]),t:document.querySelector('#statsBody').innerText})")
                check([x[0] for x in q['seg']] == ['全体', 'A層', 'B層', 'C層①', 'C層②', 'C層③'] and not any(x[1] for x in q['seg']) and 'C層②' in q['t'] and 'C層③' in q['t'] and not [x for x in OLD if x in q['t']], f'実測（幅{w}）：④の 区分の ボタンが 入る・前の 名前は ない')
            pg.set_viewport_size({'width': 390, 'height': 844}); pg.evaluate("TengelLocal.slots.setActive(1)"); pg.wait_for_timeout(700)
            # 記録（前の 版で 入れた ものと 同じ しるし C0・C1・C2）・書き出し・単勝5連勝
            pg.evaluate("""async()=>{const d=new Date(),ym=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'),at=d.toISOString(),horses=Array.from({length:12},(_,i)=>({no:i+1,tan:+(1.8+i*2.7).toFixed(1),fuku:null}));
              await TengelLocal.putBets(['C0','C1','C2'].map((k,i)=>({id:'v326'+i,date:ym+'-0'+(i+1),venue:'',r:3+i,rname:'テスト',n:12,dist:1200,surface:'ダ',baba:'良',tan1:3,s1:70,s5:140,s10:260,horses,types:['馬単'],n1:5,n2:2,n3:1,p1:3,p2:1,p3:2,stake:'600',payout:'0',start:'15:00',snap:{L:'C',kubun:k,zones:[{label:'人気→大穴',a:'人気',b:['大穴'],t:[]}]},
                rsv:{state:'done',types:['馬単'],bets:{'馬単':[[1,2]]},result:{p:[[5],[2],[1]]},fx:'miss',at,start:'15:00'},createdAt:at,updatedAt:at})));}"""); pg.wait_for_timeout(500)
            pg.click('.tabbar button[data-tab=rec]'); pg.wait_for_timeout(800); q = pg.evaluate("()=>{document.querySelector('#recExportBtn').click();return [[...document.querySelectorAll('#recList .lrow .k')].map(e=>e.textContent.trim().split(' ')[0]),document.querySelector('#recExportText').value,document.querySelector('#recList').innerText]}")
            check(sorted(q[0]) == ['C層①', 'C層②', 'C層③'] and all(f'\tC層\t{x}\t' in q[1] for x in ('C層①', 'C層②', 'C層③')) and not [x for x in OLD if x in q[1] + q[2]], f'記録の 一覧と 書き出し：前の 記録も 新しい 名前（{q[0]}）')
            W5 = {'id': None, 'fixed': False, 'date': '2026-11-14', 'budget': '3000', 'mode': 'pick', 'randAll': False, 'stake': '', 'payout': '', 'other': '', 'note': '', 'races': [{'form': dict(RACES[k][4], venue='テスト'), 'sel': None, 'win': '', 'picks': None, 'man': None} for k in range(5)]}
            pg.evaluate("w=>localStorage.setItem('tengel.win5',JSON.stringify(w))", W5); pg.reload(); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(700); pg.evaluate("()=>document.querySelector('.tabbar button[data-tab=win5]').click()"); pg.wait_for_timeout(900)
            q = pg.evaluate("()=>[[...document.querySelectorAll('.w5race .w5h .small b')].map(e=>e.textContent),document.querySelector('[data-panel=win5],#tab-win5,#p-win5')?.innerText||document.body.innerText]"); check(q[0] == ['A層（固定）', 'B層（固定）', 'C層①', 'C層②', 'C層③'] and not [x for x in OLD if x in q[1]], f'単勝5連勝の 区分（{q[0]}）')
            lost = []
            for t_ in ('judge', 'win5', 'rec', 'stats', 'set'):
                pg.evaluate("t=>document.querySelector(`.tabbar button[data-tab=${t}]`).click()", t_); pg.wait_for_timeout(500); x_ = pg.evaluate("()=>document.body.innerText"); lost += [(t_, w) for w in OLD if w in x_]
            check(not lost, f'5つの タブの どこにも 前の 名前が ない（{lost}）')
            check(not errs, f'エラー なし {errs[:2]}'); ctx.close()

        if on('race') and HAVE:
            print('■ ① レースの 画面（左上の 札・左の 矢印）')
            E = None; NODE = "const vm=require('vm'),fs=require('fs');const c=vm.createContext({console,window:undefined,performance});for(const f of ['tc/race/skills.js','tc/race/cheer.js','tc/race/series.js','tc/tc_run.js'])vm.runInContext(fs.readFileSync(f,'utf8').replace(/^if\\(typeof module.*$/m,''),c);const T=vm.runInContext('TCRun',c);const u=T.clean({m:[4,1,2,1],given:8,bond:0,train:0,got:1,tk:5,places:[]});let e,o;do{e=T.entry({gen:3,name:'ハルカゼ',color:'black',run:u,pts:5000});o=T.outcome(e)}while(o.won||![1,2,6,7,12,14,15].includes(o.n));console.log(JSON.stringify(e))"
            E = json.loads(subprocess.run(['node', '-e', NODE], capture_output=True, text=True, check=True).stdout); now = int(time.time() * 1000)
            ST = dict(v=1, color=1, cares=230, total=300, stock=15, heart=0, lv=4, gv=3, gen=3, farm='', tickets=2, snd=False, hn='ハルカゼ', stockAt=now, hauto=now, trAt=now, trashAt=now + 600000, race=E, run={'m': [4, 1, 2, 1], 'given': 8, 'got': 1, 'tk': 5, 'bond': 0, 'train': 0})
            ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True, locale='ja-JP', timezone_id='Asia/Tokyo'); pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            pg.goto(APP + 't.html'); pg.evaluate("s=>localStorage.setItem('tengel.tc',JSON.stringify(s))", ST); pg.reload(); pg.evaluate("async()=>{await TCApp.open()}"); pg.wait_for_function("()=>TCCare.on&&TCCare.S.fitK>0.9", timeout=60000); pg.wait_for_timeout(700)
            r = pg.evaluate("()=>{const r=document.querySelector('.tcst').getBoundingClientRect();return [r.left,r.top,r.width,r.height]}"); pg.touchscreen.tap(r[0] + 813 / 1052 * r[2], r[1] + 1320 / 1657 * r[3]); f = None
            for _ in range(300):
                fs = [x for x in pg.frames if 'tc_race.html' in x.url]
                if fs and fs[0].evaluate("()=>{const b=document.getElementById('boot');return !!b&&b.hidden}"): f = fs[0]; break
                pg.wait_for_timeout(100)
            pg.wait_for_timeout(300); f.locator('#draw').tap(); f.wait_for_selector('#lineup:not([hidden])', timeout=15000); pg.wait_for_timeout(250); f.locator('#lineup').tap(); f.wait_for_selector('#enterRace:not([hidden])', timeout=5000); pg.wait_for_timeout(250); f.locator('#enterRace').tap(); f.wait_for_function('()=>raceView.__d.ready()', timeout=90000)
            # 札の 字の 場所（728×220 の キャンバス）：名前と 順位の 四角が 重ならない・札（42〜719 × 54〜210）から 出ない
            f.evaluate("""()=>{window.__L=[];const P=CanvasRenderingContext2D.prototype,o=P.fillText;P.fillText=function(s,x,y,m){if(this.canvas.width===728&&this.canvas.height===220){const w=Math.min(this.measureText(s).width,m==null?1e9:m),a=this.textAlign,l=a==='left'?x:a==='center'?x-w/2:x-w,z=parseFloat(/([\\d.]+)px/.exec(this.font)[1]);window.__L.push([String(s),l,l+w,y-z/2,y+z/2])}return o.apply(this,arguments)}}""")
            r = f.evaluate("""async()=>{const bad=[];let n=0,small=99;const names=['ア','ハルカゼ','テンゲルのお馬さ','テンゲルのお馬さん','テンゲルのお馬さん号','テンゲルのお馬さん二','ウウウウウウウウウウウウ','WWWWWWWWWWWW','WWWWWWWWW','🐴🐴🐴🐴🐴🐴🐴🐴🐴🐴🐴🐴'];
              for(const v of names)for(const [t,k] of [[1,0],[1.8,16],[5,9],[12,12],[24.5,16],[28.5,0],[29.5,10],[29.5,1]]){raceView.__d.name(v);raceView.__d.rank(k);__L.length=0;await raceView.__d.at(t);const L=__L.slice(),A=L.find(x=>x[0]===v),B=L.find(x=>/^(16頭|判定中|\\d+[位着])$/.test(x[0])),C=L.find(x=>/ゲートイン|スタート|直線|コーナー|ゴール/.test(x[0]));n++;
                if(!A||!B||!C){bad.push([v,t,'字が ない',L.map(x=>x[0])]);continue}const hit=(p,q)=>p[1]<q[2]-1&&q[1]<p[2]-1&&p[3]<q[4]-1&&q[3]<p[4]-1;if(hit(A,B)||hit(B,C)||hit(A,C)||[A,B,C].some(p=>p[1]<150||p[2]>712||p[3]<54||p[4]>210))bad.push([v,t,A,B,C]);small=Math.min(small,A[4]-A[3])}
              raceView.__d.rank(0);return {n,bad:bad.slice(0,3),small}}""")
            check(r['n'] == 80 and not r['bad'] and r['small'] >= 32, f"左上の 札：12文字の 名前と 2けたの 順位でも 重ならない・札から 出ない（{r['n']}とおり・{r['bad']}・名前の 字は いちばん 小さくて {r['small']}）")
            f.evaluate("()=>raceView.__d.name('ハルカゼ')"); PX = "()=>{const c=document.getElementById('track'),k=c.width/1080,d=c.getContext('2d').getImageData(Math.round(20*k),Math.round(900*k),Math.round(8*k),Math.round(8*k)).data;let g=0;for(let i=0;i<d.length;i+=4)if(d[i]<20&&d[i+1]>30&&d[i+1]<60&&d[i+2]>25&&d[i+2]<55&&d[i+3]>200)g++;return g/(d.length/4)}"
            ok = f.evaluate("()=>raceView.__d.left()"); seq = []
            for t in (22, 24.3, 26.2, 27, 27.8, 28.5): q = f.evaluate("t=>raceView.__d.at(t)", t); seq.append((t, q['x'], round(f.evaluate(PX), 2))); shot(pg, f'v326_left_{t}')
            check(ok and all((g > .9) == (24 <= t < 28 and x < 0) for t, x, g in seq) and seq[2][2] > .9, f'自分の 馬が 左に 出たら 矢印の 札（24〜28秒 だけ：{seq}）'); check(not errs, f'エラー なし {errs[:2]}'); ctx.close()
        b.close()
finally:
    srv.kill(); shutil.rmtree(SRV, ignore_errors=True)
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
