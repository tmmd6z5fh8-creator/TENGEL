# 第4.324版（2026.12.30-1）の テスト
#   python3 test_v324.py        （SHOTS=フォルダ で 画面を 写す・ONLY=cheer,resume,old,sound,train,style,full で えらんで 回す・ios/tc_assets が ある とき だけ 画面の テスト）
#   まさちゃん 2026/12/30 05:15「テンゲルのトレーニングセンターのレースアプリ変更点があるからzipから読み取って最新のバージョンにして！」（TENGER_Race_FarRail_Plus）
#   ① 応援：最初の直線（4〜8秒）・コーナー（8〜20秒）・最後の直線（20〜24秒）で 1回ずつ・1/15 で 発動・発動したら 1/3 で 逆転の 1着（4番・11番は 同着）。くじは 出走の ときに 決めて 保存・押した 所も その場で 保存（引き直せない・続きから 見ても のこる）・ポイントは アプリの 計算で 1回 だけ
#   ② 脚質と 枠が 合って 1着が 決まった ときの 特別な 走り方（脚質ごとに 5種類・順番に）
#   ③ まさちゃんの 音（rc_snd_*）：トレーニングセンターの 音の 出口から 鳴る（上の 🔊 で いっしょに 消える・とじたら のこらない・出口を 作り直しても つづく）
#   ④ 新しい 競馬場の 動画・森の トレーニングの 動画（前の ものは アプリに 入れない）
#   （前の 版の きまり・6戦・出走権・脚質・トレーニングトークンは test_v323.py）
import json, os, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, W)
SRV = os.path.join(W, 'srv_v324'); PORT = 8924; APP = f'http://localhost:{PORT}/APP/'
SHOTS = os.environ.get('SHOTS'); fails = []; ONLY = os.environ.get('ONLY', '')
on = lambda k: not ONLY or k in ONLY.split(',')
rd = lambda p: open(p, encoding='utf8').read()


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


print('■ ① 応援の きまり（tc/race/cheer.js・tc_run.js）')
run, app, guide, tst, snd, host = (rd(f) for f in ('tc/tc_run.js', 'tc/tc_app.js', 'tc/tc_guide.js', 'tc/tc_test.js', 'tc/race/sound.js', 'tc/race/host.js'))
HEAD = "const vm = require('vm'), fs = require('fs'); const c = vm.createContext({ console, window: undefined, performance }); for (const f of ['tc/race/skills.js', 'tc/race/cheer.js', 'tc/race/series.js', 'tc/tc_run.js']) vm.runInContext(fs.readFileSync(f, 'utf8').replace(/^if\\(typeof module.*$/m, ''), c); const [K, C, R, T] = vm.runInContext('[tengerSkills, TengerCheer, tengerRounds, TCRun]', c);\n"
node = lambda js: json.loads(subprocess.run(['node', '-e', HEAD + js], capture_output=True, text=True, check=True).stdout)
r = node(r"""
const N = 3000000, o = { act: 0, hit: 0, both: 0 }; for (let i = 0; i < N; i++) { const q = C.roll(Math.random(), Math.random()); if (q.active) o.act++; if (q.hit) o.hit++; if (q.hit && !q.active) o.both++; }
o.act /= N; o.hit /= N; o.edge = [C.roll(1 / 15 - 1e-12, 1 / 3 - 1e-12), C.roll(1 / 15, 0), C.roll(0, 1 / 3)].map(q => [q.active, q.hit]); o.st = [3.999, 4, 7.999, 8, 19.999, 20, 23.999, 24, -1, NaN].map(C.stageAt);
const D = n => ({ n, playerWon: false, winners: [3], first: 3, skills: { guaranteed: false } }); o.fin = [2, 4, 11, 16].map(n => C.finalDecision(D(n), true)).map(d => [d.playerWon, d.winners]); o.no = C.finalDecision(D(2), false).playerWon; const w = { n: 5, playerWon: true, winners: [5], first: 5, skills: { guaranteed: true } }; o.keep = C.finalDecision(w, true) === w;
console.log(JSON.stringify(o));""")
check(abs(r['act'] - 1 / 15) < 0.0008 and abs(r['hit'] - 1 / 45) < 0.0005 and r['both'] == 0, f"1回ごとに 1/15 で 発動（{r['act']:.4f}）・発動して 1/3 → 1/45 で 逆転（{r['hit']:.4f}）")
check(r['edge'] == [[True, True], [False, False], [True, False]] and r['st'] == [-1, 0, 0, 1, 1, 2, 2, -1, -1, -1], '区間：4〜8秒・8〜20秒・20〜24秒（その ほかは 押せない）')
check(r['fin'] == [[True, [2]], [True, [4, 11]], [True, [4, 11]], [True, [16]]] and r['no'] is False and r['keep'], '逆転：自分が 1着・4番と 11番は 2頭 いっしょに 1着・もう 1着の レースは そのまま')
r = node(r"""
const u = T.clean({ m: [4, 1, 2, 1], given: 8, bond: 30, train: 15, got: 1, tk: 5, places: [3] }), mk = () => T.entry({ gen: 7, name: 'ハル', color: 'hada', run: u, pts: 5000 }), out = {}; let E = mk();
out.shape = [E.cheer.rolls.length, E.cheer.rolls.every(p => p.length === 2 && p.every(x => x >= 0 && x < 1)), E.cheer.used, T.good(E)]; const old = JSON.parse(JSON.stringify(E)); delete old.cheer; out.old = [T.good(old), T.cheer(old, 0, 5), T.outcome(old).won === K.decide(old.profile, old.rolls).playerWon];
out.bad = [{}, null, { rolls: [[0, 0]], used: [] }, { rolls: [[0, 0], [0, 1], [0, 0]], used: [] }, { rolls: E.cheer.rolls, used: [{ stage: 0, raceTime: 9 }] }, { rolls: E.cheer.rolls, used: [{ stage: 1, raceTime: 9 }, { stage: 1, raceTime: 10 }] }].map(c => T.good({ ...E, cheer: c }));
const lose = () => { let e; do e = mk(); while (T.outcome(e).won); return e; }, win = () => { let e; do e = mk(); while (!T.outcome(e).won); return e; };
E = lose(); E.cheer.rolls = [[0.5, 0.5], [0.01, 0.9], [0.01, 0.01]]; out.step = []; for (const [s, t] of [[1, 5], [0, 3.9], [0, 4.2], [0, 5], [2, 21.5], [1, 9.25], [3, 25], [-1, 1]]) out.step.push([T.cheer(E, s, t), T.outcome(E).won]); out.used = E.cheer.used; const q = T.outcome(E); out.q = [q.prize, q.flip, q.no, T.good(E)];
E.fin = { rank: 1 }; const E2 = lose(); E2.fin = { rank: 5 }; out.late = T.cheer(E2, 0, 5);
E = win(); E.cheer.rolls = [[0, 0], [0, 0], [0, 0]]; T.cheer(E, 0, 5); const v = T.outcome(E); out.win = [v.won, v.flip, v.prize];
// 3回とも 押した ときの 1着の わりあい（スイッチも メーターも なし）
const z = T.fresh(); z.tk = 6; let a = 0, b = 0; const M = 400000; for (let i = 0; i < M; i++) { const e = T.entry({ gen: 1, name: 'a', color: 'black', run: z, pts: 0 }); if (T.outcome(e).won) a++; T.cheer(e, 0, 5); T.cheer(e, 1, 9); T.cheer(e, 2, 21); if (T.outcome(e).won) b++; } out.rate = [a / M, b / M];
console.log(JSON.stringify(out));""")
check(r['shape'] == [3, True, [], True] and r['old'] == [True, False, True] and not any(r['bad']), '出走の ときに 3区間ぶんの くじを 決める・前の 版の 途中の レース（くじ なし）も 読める・こわれた ものは 読まない')
check(r['step'] == [[False, False], [False, False], [True, False], [False, False], [True, True], [True, True], [False, True], [False, True]] and r['used'] == [{'stage': 0, 'raceTime': 4.2}, {'stage': 1, 'raceTime': 9.25}, {'stage': 2, 'raceTime': 21.5}] and r['q'] == [5000, True, 2, True], '押した 所：区間と 時刻が 合う もの だけ・1区間 1回・発動して 当たり → 逆転の 1着で 5,000P')
check(r['late'] is False and r['win'] == [True, False, 5000], '着順が 決まった あとは 受けつけない・もう 1着の レースは ポイントも そのまま（ふえない）')
a, b = r['rate']; w = a + (1 - a) * (1 - (1 - 1 / 45) ** 3); check(abs(b - w) < 0.0025, f'3回とも 応援 した ときの 1着：{a:.3f} → {b:.3f}（計算 {w:.3f}）')

print('■ 説明書・テスト版の 道具・つなぎ目')
g = guide[guide.index("['応', '#c8551a'"):guide.index("['枠', '#2f5fc0'")]
check("[['最初の直線', 4, 8], ['コーナー', 8, 20], ['最後の直線', 20, 24]]" in g and 'data-d="15"' in g and 'data-d="3"' in g and '3つの区間で1回ずつ' in g, '説明書：応援（3つの 区間・1/15・1/3）'); check('脚質ごとに<b>5種類</b>・全部で<b>20種類</b>' in guide, '説明書：特別な 走り方')
check(all(f"k: '{k}'" in tst for k in ('win', 'lose', 'cheer', 'cheer0')), 'テスト版の 道具：応援で 逆転勝ち・応援は 発動 逆転は なし')
check('soundToggle' not in rd('tc/race/race.html') and 'AudioContext(' not in snd and 'window.parent.TCRaceAudio' in snd and 'window.TCRaceAudio' in app and 'raceSound' not in ''.join(rd(os.path.join('tc/race', f)) for f in os.listdir('tc/race')) and 'tc_se_rc_' not in run, '音の 出口は 1つ（レースの 画面は 自分の 出口を 作らない）・姫が 作った 前の 音は つかわない')

from assets_dir import adir, expected
TCA = adir('tc_assets'); HAVE = os.path.isdir(TCA) and os.path.isfile(os.path.join(TCA, 'rc_course2.mp4')) and len(os.listdir(TCA)) > 100
if not HAVE:
    print('※ レースの 絵（ios/tc_assets）が ないので、きまりの 見くらべ だけ')
    print('結果：', 'OK' if not fails else f'NG {len(fails)}'); sys.exit(1 if fails else 0)
COL = ('brown', 'black', 'white', 'hada', 'madara'); SND = ['draw.mp3', 'press.mp3', 'spin.mp3', 'reveal.mp3', 'crest.mp3', 'cheer.mp3', 'page.mp3', 'stand.mp3', 'field.mp3', 'fanfare.mp3', 'hooves.wav']
ex = set(expected('tc_assets')); need = {'rc_course2.mp4', 'rc_cuts2.webp', 'rc_line2.webp', 'rc_cheer.webp'} | {'rc_snd_' + s for s in SND} | {f'rc_b{n:03d}.webp' for n in range(55)} | {f'tc_train2_{c}.mp4' for c in COL} | {f'tc_se_train2_{c}.m4a' for c in COL}
gone = {'rc_course.mp4', 'rc_cuts.webp', 'rc_line.webp'} | {f'rc_f{n:03d}.webp' for n in range(55)} | {f'tc_train_{c}.mp4' for c in COL} | {f'tc_se_train_{c}.m4a' for c in COL}
check(need <= ex and not (gone & ex) and not any(f.startswith('tc_se_rc_') for f in ex), f'④ 新しい 動画・絵・音（{len(need)}こ）が アプリに 入る・前の ものは 入れない（足りない {sorted(need - ex)[:5]}・のこり {sorted(gone & ex)[:5]}）')
kinds = set(re.findall(r"'(\w+)'", re.search(r"tc_have = sorted\(.*?in \(([^)]*)\)\)", rd('build_ios.py')).group(1))); check({f.rsplit('.', 1)[-1] for f in ex} <= kinds, f'iPhone の アプリに 入る 種類（{sorted(kinds)}）に、素材の 種類が ぜんぶ ある（mp3・wav も：はじめ ぬけて いて 音が 入らなかった）')
js = ''.join(rd(os.path.join('tc/race', f)) for f in os.listdir('tc/race')) + run; used = set(re.findall(r"rc_\w+\.(?:webp|bin|mp4)|tc_(?:fit|icon|race)_\w+\.webp", js)); check(used <= ex, f'使う 名前の ファイルが ぜんぶ ある（{len(used)}こ・ない もの {sorted(used - ex)}）')
pb = lambda f, *k: subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=' + ','.join(k), '-of', 'csv=p=0', os.path.join(TCA, f)], capture_output=True, text=True).stdout.strip()
v = [pb(f'tc_train2_{c}.mp4', 'codec_name', 'width', 'height', 'r_frame_rate', 'duration') for c in COL]; check(all(x.split(',')[:4] == ['h264', '1080', '1920', '60/1'] and abs(float(x.split(',')[4]) - 5) < .05 for x in v), f'森の トレーニング：5色とも 1080×1920・60コマ／秒・5秒（{v[0]}）'); check(pb('rc_course2.mp4', 'width', 'height', 'r_frame_rate', 'nb_frames') == '1080,1920,60/1,3000', '競馬場の 動画：1080×1920・60コマ／秒・50秒')

shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, TARGET='app', TENGEL_TEST='1', TENGEL_DATA_KEY='0' * 32))
p = os.path.join(SRV, 'APP', 'index.html'); h = rd(p); open(p, 'w', encoding='utf8').write(h.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
for f in ex: os.path.exists(os.path.join(SRV, 'APP', f)) or os.symlink(os.path.join(TCA, f), os.path.join(SRV, 'APP', f))      # アプリに 入る もの だけ（前の ものを つかって いたら 404 に なる）
open(os.path.join(SRV, 'APP', 't.html'), 'w', encoding='utf8').write("""<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>body{margin:0;background:#123}</style><div id="toast" hidden></div>
<script>window.__TEST=true;window.GR=[];window.OFFW=false;window.TengelWallet={on:true,_t:36180,total(){return this._t},avail(){return this._t},events:()=>window.GR,grant:async(id,n,w)=>{if(window.OFFW||window.GR.some(e=>e.id===id))return false;window.GR.push({id,n,w});window.TengelWallet._t+=n;return true},tc:null,toy:null};</script>
<script src="tc_bundle.js"></script></html>""")
open(os.path.join(SRV, 'srv.py'), 'w').write("""
import http.server, os, re, sys
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(self, *a): pass
    def do_GET(self):
        p = self.translate_path(self.path); m = re.fullmatch(r'bytes=(\\d+)-(\\d*)', self.headers.get('Range') or '')
        if not m or not os.path.isfile(p): return super().do_GET()
        n = os.path.getsize(p); a = int(m[1]); b = min(n - 1, int(m[2]) if m[2] else n - 1); self.send_response(206); self.send_header('Content-Type', self.guess_type(p)); self.send_header('Content-Range', f'bytes {a}-{b}/{n}'); self.send_header('Content-Length', str(b - a + 1)); self.send_header('Accept-Ranges', 'bytes'); self.end_headers()
        with open(p, 'rb') as fh:
            fh.seek(a); left = b - a + 1
            while left > 0:
                d = fh.read(min(65536, left))
                if not d: break
                try: self.wfile.write(d)
                except OSError: return
                left -= len(d)
os.chdir(sys.argv[2]); http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1])), H).serve_forever()
""")
srv = subprocess.Popen([sys.executable, os.path.join(SRV, 'srv.py'), str(PORT), SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
ST = dict(v=1, color=1, cares=230, total=300, stock=15, heart=0, lv=4, gv=3, gen=3, farm='広中調教師', tickets=2, snd=True, hn='ハルカゼ', run={'m': [4, 1, 2, 1], 'given': 8, 'got': 1, 'tk': 6, 'bond': 0, 'train': 0})
# 音の できごとを 数える：出口（AudioContext）を いくつ 作ったか・いま 鳴って いる 音（buffer の 長さ）
HOOK = """(()=>{const A=window.AudioContext;window.__AC=window.__AC||[];window.AudioContext=class extends A{constructor(...a){super(...a);try{(window.top.__AC=window.top.__AC||[]).push([window===window.top?'top':'race',this])}catch(e){}}};
const P=AudioBufferSourceNode.prototype,s=P.start,q=P.stop;window.__LIVE=new Set();P.start=function(...a){const W=window;W.__LIVE.add(this);this.addEventListener('ended',()=>W.__LIVE.delete(this));return s.apply(this,a)};P.stop=function(...a){this.__stop=1;return q.apply(this,a)};window.__playing=()=>[...window.__LIVE].filter(x=>!x.__stop&&x.context.state!=='closed').map(x=>+x.buffer.duration.toFixed(1))})()"""


def state(**k): now = int(time.time() * 1000); s = dict(ST, stockAt=now, hauto=now, trAt=now, trashAt=now + 600000); s.update(k); return s


def shot(pg, nm):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); pg.screenshot(path=os.path.join(SHOTS, nm + '.png'))


def page(b, st, w=390, h=844, dpr=1, hook=False):
    c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr, has_touch=True, is_mobile=True, locale='ja-JP', timezone_id='Asia/Tokyo'); pg = c.new_page(); pg.errs = []
    if hook: c.add_init_script(HOOK)
    pg.on('pageerror', lambda e: pg.errs.append('ERR ' + str(e)[:300])); pg.on('console', lambda m: pg.errs.append('CON ' + m.text[:200]) if m.type == 'error' and '404' not in m.text else None); pg.on('response', lambda q: pg.errs.append(f'{q.status} ' + q.url.split('/')[-1]) if q.status >= 400 and re.search(r'/(rc_|tc_)', q.url) else None)
    pg.goto(APP + 't.html'); pg.evaluate("s=>localStorage.setItem('tengel.tc',JSON.stringify(s))", st); pg.reload(); opened(pg); return pg


def opened(pg): pg.evaluate("async()=>{await TCApp.open()}"); pg.wait_for_function("()=>TCCare.on&&TCCare.S.fitK>0.9||TCApp.state.visit", timeout=60000); pg.wait_for_timeout(700)


def tap(pg, x, y):
    r = pg.evaluate("()=>{const r=document.querySelector('.tcst').getBoundingClientRect();return [r.left,r.top,r.width,r.height]}"); pg.touchscreen.tap(r[0] + x / 1052 * r[2], r[1] + y / 1657 * r[3])


TRAIN, RACE = (128, 1305), (813, 1320)
msgs = lambda pg: pg.evaluate("()=>{const m=document.querySelector('#tcOv .tcmsg');return m&&m.classList.contains('on')?m.textContent:''}")
S = lambda pg: pg.evaluate("()=>JSON.parse(JSON.stringify({run:TCApp.state.run,race:TCApp.state.race,rw:TCApp.state.rw,pts:TengelWallet._t,gr:window.GR,saved:JSON.parse(localStorage.getItem('tengel.tc')).race}))")
idle = lambda pg: pg.wait_for_function("()=>TCCare.S.phase==='idle'&&!TCCare.S.mode&&!TCCare.S.busy&&!TCCare.S.push&&!TCRun.isOpen()&&TCCare.S.runK>0.9", timeout=30000)


def race_in(pg, how=''):
    if how: pg.evaluate("h=>TCApp.test.run(h)", how); pg.wait_for_timeout(250); idle(pg)
    for _ in range(6):                                 # 重い ときは もう 1回 押す（第4.331版）
        pg.wait_for_function("()=>TCCare.S.phase==='idle'&&!TCCare.S.mode&&!TCCare.S.busy&&!TCCare.S.push&&!TCRun.isOpen()&&TCCare.S.runK>0.9", timeout=30000); tap(pg, *RACE)
        try: pg.wait_for_selector('#tcGo.on', timeout=4000); break
        except Exception: pass
    pg.wait_for_timeout(450); pg.locator('#tcGo .y').tap()


def frame(pg):
    for _ in range(200):
        f = [f for f in pg.frames if 'tc_race.html' in f.url]
        if f and f[0].evaluate("()=>{const b=document.getElementById('boot');return !!b&&b.hidden}"): return f[0]
        pg.wait_for_timeout(100)
    raise Exception('レースの 画面が 出ない')


def go(pg, f, wait=True):                # 抽選 → 出走表 → 出走する
    pg.wait_for_timeout(300); f.locator('#draw').tap(); f.wait_for_selector('#lineup:not([hidden])', timeout=15000); pg.wait_for_timeout(250); f.locator('#lineup').tap(); f.wait_for_selector('#enterRace:not([hidden])', timeout=5000); pg.wait_for_timeout(250); f.locator('#enterRace').tap()
    f.wait_for_selector('#finishRace:not([hidden])', timeout=90000)


# 応援の ボタン：見える まで 待つ → いまの 区間（0・1・2）。sec 秒 より あとに
NOW = "()=>{const b=document.getElementById('cheerRace'),t=document.getElementById('timer').textContent;return [!b.hidden,b.disabled,b.dataset.cue||'',+t.split(':')[1]||0,b.querySelector('.cheerLabel').textContent,!document.getElementById('cheerCutIn').hidden]}"


def cheer(pg, f, lo=0, hi=24):           # その 時刻の 間に ボタンが 出たら 押す → 押した すぐ あとの 見た目
    t0 = time.time()
    while time.time() - t0 < 90:
        q = f.evaluate(NOW)
        if q[0] and not q[1] and lo <= q[3] < hi:
            return f.evaluate("()=>{const b=document.getElementById('cheerRace');b.click();b.click();return ("+NOW+")()}")      # 続けて 2回 押しても 1回
        if q[3] >= hi: return None
        pg.wait_for_timeout(25)
    return None


def result(pg, f, back=True):            # 「結果へ」→ 着順 → トレーニングセンターへ
    f.locator('#finishRace').tap(); f.wait_for_selector('#afterRace:not([hidden])', timeout=8000); pg.wait_for_timeout(300); t = f.evaluate("()=>document.body.textContent")
    if back: f.locator('#afterRace').tap(); pg.wait_for_function("()=>!TCRun.isOpen()", timeout=5000); pg.wait_for_timeout(300)
    return t


ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required']
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=ARGS)
        if on('cheer'):
            print('■ ① 応援（画面）')
            pg = page(b, state()); race_in(pg, 'cheer'); f = frame(pg)
            # 実況の 札（キャンバスの 字）：応援で 逆転する レースでも、最後の ひと伸び まで「○番、リードを保てるか！」と 自分の 馬を 言わない（はじめ 12位の 自分の 馬を そう 言って いた）
            r = f.evaluate("""()=>{let n=0,bad=0,own=0;const P={horseId:'x',name:'テスト',coat:'黒',bond:0,training:0,meters:[0,0,0,0]};for(let i=0;i<400&&n<120;i++){const d=tengerSkills.decide(P,Array.from({length:8},()=>Math.random()));if(d.playerWon)continue;const h=Array.from({length:16},(_,k)=>['馬'+k,'茶色']),race={...d,horses:h,hostCheer:null},base=planRace(race),alt=TengerCheer.comeback(race,base);n++;if(alt===base)bad++;if(alt.story.featured[0]===base.story.featured[0])own++;}return [n,bad,own]}""")
            check(r[0] == 120 and r[1] == 0 and 'alternative.story.callers=plan.story.featured' in rd('tc/race/racing.js') and '[a,b]=s.callers||s.featured' in rd('tc/race/racing.js'), f'実況の 札：逆転する レースも もとの 先頭の 番号で 言う（{r}）'); go(pg, f); q = f.evaluate(NOW); check(not q[0], f'ゲートの 前・スタートは ボタンが 出ない（{q[:4]}）'); a = cheer(pg, f); s = S(pg); shot(pg, 'v324_cheer')
            check(a and a[1] and a[2] == 'active' and a[4] == '応援を届けた！' and a[5], f'押す →「応援を届けた！」・カットイン（{a}）'); check(len(s['race']['cheer']['used']) == 1 and s['saved']['cheer']['used'] == s['race']['cheer']['used'], f"押した 所は その場で 保存（{s['saved']['cheer']['used']}）・続けて 押しても 1回")
            t = result(pg, f); s = S(pg); check('1着' in t and '応援が届いた！' in t and s['run']['places'] == [1] and len(s['gr']) == 1 and s['gr'][0]['n'] == 5000 and s['pts'] == 41180 and s['race'] is None, f"逆転の 1着：5,000P が 1回だけ（{s['gr']}）"); m = msgs(pg); check('暁の蹄賞 1着！' in m and '応援が届いて逆転したよ！' in m and '5,000P GET！' in m, f'お知らせ（{m!r}）')
            pg.wait_for_timeout(4300); idle(pg); race_in(pg, 'cheer0'); f = frame(pg); go(pg, f); a = cheer(pg, f); check(a and a[2] == 'active' and a[5], '発動は する'); t = result(pg, f); s = S(pg); check(len(s['gr']) == 1 and s['run']['places'][1] > 1 and '応援が届いた' not in t, f"発動しても 1/3 に はずれたら 逆転しない（{s['run']['places']}着）")
            pg.wait_for_timeout(4300); idle(pg); race_in(pg, 'lose'); f = frame(pg); go(pg, f); a = cheer(pg, f); check(a and a[2] == 'sent' and a[4] == '応援を届けた！' and not a[5], f'発動しない ときは「応援を届けた！」だけ（カットインなし・{a}）'); t = result(pg, f); s = S(pg); check(s['run']['places'][2] > 1 and len(s['gr']) == 1, '負けは 負けの まま')
            pg.wait_for_timeout(4300); idle(pg); race_in(pg, 'win'); pg.evaluate("()=>{TCApp.state.race.cheer.rolls=[[0,0],[0,0],[0,0]]}"); f = frame(pg); go(pg, f); a = cheer(pg, f); t = result(pg, f); s = S(pg); check(a and s['run']['places'][3] == 1 and s['gr'][-1]['n'] == 10000 and s['pts'] == 36180 + 5000 + 10000 and '逆転' not in msgs(pg), f"もう 1着の レースを 応援：ポイントは 1回ぶん（{s['gr'][-1]}）")
            # にせの 知らせ：レースの 画面の ふりを した 知らせ・区間と 時刻が 合わない・ちがう レース
            pg.wait_for_timeout(4300); idle(pg); race_in(pg, 'cheer'); f = frame(pg); rid = S(pg)['race']['raceId']; pg.evaluate("id=>window.postMessage({tengelRace:'cheer',raceId:id,stage:0,raceTime:5},'*')", rid); f.evaluate("id=>{parent.postMessage({tengelRace:'cheer',raceId:id,stage:0,raceTime:9},'*');parent.postMessage({tengelRace:'cheer',raceId:'tcr-x',stage:0,raceTime:5},'*');parent.postMessage({tengelRace:'cheer',raceId:id,stage:7,raceTime:5},'*')}", rid); pg.wait_for_timeout(300); check(S(pg)['race']['cheer']['used'] == [], '合わない 知らせは 数えない'); check(not pg.errs, f'エラーなし（{pg.errs[:3]}）'); pg.context.close()

        if on('resume'):
            print('■ ① 途中で 閉じて 続きから')
            pg = page(b, state()); race_in(pg, 'cheer'); f = frame(pg); go(pg, f); a = cheer(pg, f); u = S(pg)['saved']['cheer']; pg.locator('[data-tc=back]').tap(); pg.wait_for_timeout(500); pg.reload(); opened(pg); pg.wait_for_timeout(900); s = S(pg); check(a and s['race']['cheer'] == u and len(u['used']) == 1 and s['run']['tk'] == 5, f"開き直しても 押した 所と くじは 同じ（{u['used']}）")
            idle(pg); tap(pg, *RACE); f = frame(pg); check(f.evaluate("()=>TengerRace.getState().cheerTaps") == u['used'], '続きの レースにも 押した 所が わたる'); go(pg, f); st = u['used'][0]['stage']; seen = set(); t0 = time.time()
            while time.time() - t0 < 80:
                q = f.evaluate(NOW)
                if q[0] and not q[1]: seen.add(0 if q[3] < 8 else 1 if q[3] < 20 else 2)
                if q[3] >= 24: break
                pg.wait_for_timeout(60)
            check(st not in seen and seen == {0, 1, 2} - {st}, f'もう 押した 区間（{st}）の ボタンは 出ない（出た 区間 {sorted(seen)}）'); t = result(pg, f); s = S(pg); check('1着' in t and s['run']['places'] == [1] and len(s['gr']) == 1 and s['gr'][0]['n'] == 5000, '続きから 見ても 逆転の 1着の まま・ポイントは 1回'); check(not pg.errs, f'エラーなし（{pg.errs[:3]}）'); pg.context.close()

        if on('old'):
            print('■ 前の 版（第4.323版）の 途中の レース')
            pg = page(b, state()); race_in(pg, 'win'); frame(pg); e0 = S(pg)['race']; pg.context.close(); del e0['cheer']; pg = page(b, state(race=e0, run=dict(ST['run'], tk=5))); pg.wait_for_timeout(900); tap(pg, *RACE); f = frame(pg); go(pg, f); seen = False; t0 = time.time()
            while time.time() - t0 < 60:
                q = f.evaluate(NOW); seen |= q[0]
                if q[3] >= 9: break
                pg.wait_for_timeout(80)
            t = result(pg, f); s = S(pg); check(q[3] >= 9 and not seen and '1着' in t and s['run']['places'] == [1] and s['gr'][0]['n'] == 5000, '応援の ない レースと して さいごまで 見られる（ボタンは 出ない）・ポイントも もらえる'); check(not pg.errs, f'エラーなし（{pg.errs[:3]}）'); pg.context.close()

        if on('sound'):
            print('■ ③ 音（出口は 1つ・🔊・作り直し・とじた あと）')
            pg = page(b, state(), hook=True); race_in(pg, 'win'); f = frame(pg); pg.wait_for_timeout(1500); L = lambda: f.evaluate("()=>[tengerSound.playing,tengerSound.loaded]")
            r = L(); ac = pg.evaluate("()=>__AC.map(x=>[x[0],x[1].state])"); check('draw' in r[0] and {'press', 'spin', 'reveal', 'draw', 'page', 'crest'} <= set(r[1]), f'枠番抽選：BGM が 鳴る（{r}）'); check([x[0] for x in ac].count('race') == 0 and any(x[1] == 'running' for x in ac), f'レースの 画面は 音の 出口を 作らない（{ac}）')
            g = lambda: pg.evaluate("()=>TCRaceAudio.out.gain.value"); pg.locator('[data-tc=snd]').tap(); pg.wait_for_timeout(300); m0 = g(); pg.locator('[data-tc=snd]').tap(); pg.wait_for_timeout(300); check(m0 == 0 and g() == 1, f'上の 🔊 で レースの 音も 消える・もどる（{m0} → {g()}）')
            go(pg, f); r = set()
            for _ in range(400):
                r |= set(L()[0]); q = f.evaluate(NOW)
                if q[3] >= 6: break
                pg.wait_for_timeout(50)
            check({'stand', 'field'} <= r and 'draw' not in L()[0], f'レース：歓声と 足音（{sorted(r)}）'); n0 = pg.evaluate("()=>__AC.length"); pg.evaluate("()=>TCApp._snd.rebuild()"); pg.wait_for_timeout(700); r = L(); check(pg.evaluate("()=>__AC.length") == n0 + 1 and 'field' in r[0] and pg.evaluate("()=>TCRaceAudio.ctx.state") == 'running', f'音の 出口を 作り直した あとも つづきから 鳴る（{r[0]}）')
            f.locator('#pauseRace').tap(); pg.wait_for_timeout(300); r1 = L()[0]; f.locator('#pauseRace').tap(); pg.wait_for_timeout(500); r2 = L()[0]; check(r1 == [] and 'field' in r2, f'一時停止で 止まる・再開で 鳴る（{r1} → {r2}）'); pg.locator('[data-tc=back]').tap(); pg.wait_for_timeout(700); live = pg.evaluate("()=>__playing()"); check(51.6 not in [round(x, 1) for x in live] and not any(50 < x < 53 or 7.5 < x < 8.3 or 15.5 < x < 16.5 for x in live), f'とじた あと レースの 音は のこらない（いま 鳴って いる 長さ {live}）'); check(not pg.errs, f'エラーなし（{pg.errs[:3]}）'); pg.context.close()

        if on('train'):
            print('■ ④ 森の トレーニング')
            for i, c in enumerate(('brown', 'madara', 'black', 'white', 'hada')):
                pg = page(b, state(color=i, tr=0), *((402, 874) if i % 2 else (375, 667))); tap(pg, *TRAIN); pg.wait_for_function("()=>TCRun._t.trn&&TCRun._t.trn.t0>0", timeout=8000); t0 = time.time(); v = pg.evaluate("()=>{const v=document.querySelector('#tcTrain video');return [v.src.split('/').pop(),v.muted,v.videoWidth,v.videoHeight,document.querySelector('#tcTrain').textContent]}")
                pg.wait_for_function("()=>document.querySelector('#tcTrain.sk')", timeout=4000); pg.wait_for_function("()=>!document.querySelector('#tcTrain')||document.querySelector('#tcTrain:not(.sk)')", timeout=6000); a = time.time() - t0; pg.wait_for_function("()=>!TCRun.isOpen()", timeout=9000); d = time.time() - t0
                check(v == [f'tc_train2_{c}.mp4', True, 1080, 1920, 'タップでスキップ'] and 3 < a < 5.2 and 4 < d < 8 and not pg.errs, f'{c}：{v[0]}（スキップの 字は {a:.1f}秒で しまう・{d:.1f}秒で おわる・{pg.errs[:2]}）'); pg.context.close()

        if on('style'):
            print('■ ② 特別な 走り方（脚質ごとに 5種類）')
            pg = page(b, state()); race_in(pg, 'win'); f = frame(pg)
            r = f.evaluate("""()=>{localStorage.removeItem('tengel.tcpace');const out=[[],[],[],[]],P={horseId:'x',name:'テスト',coat:'黒',bond:30,training:15,meters:[4,4,4,4]},Z={...P,bond:0,training:0,meters:[0,0,0,0]};let won=0,sp=0;
              for(let i=0;i<60000&&out.some(L=>L.length<11);i++){const d=tengerSkills.decide(P,Array.from({length:8},()=>Math.random())),k=(d.n-1)>>2;if(!d.skills.guaranteed||out[k].length>=11)continue;const s=raceStory(d);out[k].push([s.special?s.label:'',s.special?styleNames[s.special.style]:'',s.order[0]===d.n||(s.winnerCount===2&&s.order.slice(0,2).includes(d.n))])}
              for(let i=0;i<4000;i++){const d=tengerSkills.decide(Z,Array.from({length:8},()=>Math.random()));if(!d.playerWon)continue;won++;if(raceStory(d).special)sp++}return [out,won,sp,styleNames]}""")
            o = r[0]; nm = [[x[0] for x in L] for L in o]; check(all(len(L) == 11 and len(set(q[:5])) == 5 and len(set(q[5:10])) == 5 and q[4] != q[5] and '' not in q for L, q in zip(o, nm)) and len({x for q in nm for x in q}) == 20, f'5回で 5種類が 1回ずつ・つづけて 同じ ものは 出ない・全部で 20種類（逃げ {nm[0][:5]}）')
            check(all(x[1] == r[3][k] and x[2] for k, L in enumerate(o) for x in L), '枠と 同じ 脚質の 走り方・自分の 馬が 1着（4番・11番は 同着）'); check(r[1] > 100 and r[2] == 0, f'発動なしで 勝った ときは 今までの 走り方（{r[1]}回）'); check(not pg.errs, f'エラーなし（{pg.errs[:3]}）'); pg.context.close()

        if on('full'):
            print('■ さいごまで 見る（3回とも 応援・動画・3D・表彰）')
            pg = page(b, state(color=3, hn='ツキ'), hook=True); race_in(pg, 'cheer0'); f = frame(pg); go(pg, f); t0 = time.time(); got = []; snds = set(); vid = []; k = 0
            for lo, hi in ((4, 8), (8, 20), (20, 24)):
                a = cheer(pg, f, lo, hi); got.append(a[2] if a else None); snds |= set(f.evaluate("()=>tengerSound.playing"))
            while time.time() - t0 < 140:
                pg.wait_for_timeout(250); q = f.evaluate("()=>{const c=document.getElementById('course');return [document.getElementById('timer').textContent,!document.getElementById('showPlaces').hidden,c.videoWidth,c.videoHeight,document.getElementById('landscape').hidden,tengerSound.playing]}"); vid.append(q[2:5]); snds |= set(q[5])
                if q[1]: break
            u = S(pg)['race']; s = S(pg); check(got == ['active'] * 3, f'3つの 区間で 1回ずつ 応援できる（{got}）'); check(q[1] and int(q[0].split(':')[1]) == 50 and [1080, 1920, True] in vid and all(x[2] for x in vid), f'さいごまで 走る（時計 {q[0]}）・競馬場は 動画の まま'); check({'field', 'stride', 'fanfare'} <= snds, f'走る 音 → ウイニングランの ひづめの 音 → ファンファーレ（{sorted(snds)}）'); shot(pg, 'v324_podium')
            f.locator('#showPlaces').tap(); pg.wait_for_timeout(600); f.locator('#afterRace').tap(); pg.wait_for_timeout(900); s = S(pg); check(s['race'] is None and s['run']['places'][0] > 1 and s['gr'] == [], f"負け（{s['run']['places']}着）：ポイントは なし"); check(not pg.errs, f'エラーなし（{pg.errs[:3]}）'); pg.context.close()
        b.close()
finally:
    srv.kill(); shutil.rmtree(SRV, ignore_errors=True)
print('結果：', 'OK' if not fails else f'NG {len(fails)}'); sys.exit(1 if fails else 0)
