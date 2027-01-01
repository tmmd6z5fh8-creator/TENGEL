# 第4.334版（2027.01.01-6）の テスト：層が 決まったら、番号の 前に 券種を 選ぶ → その 券種に 合う 推奨と 番号（src.html の tset・betTy・betZonesHTML・tyAskHTML・App Store版 だけ）
#   python3 test_v334.py        （SHOTS=フォルダ で 画面を 写す・ONLY=form,ask,… で その ところ だけ）
#   まさちゃん 2027/1/1 20:51「レースの層が確定したあとの買い目は、番号を表示する前に、券種を選ぶようにして！ 例えば、3連複を選択したら、アプリの方で、3連複に合う買い目で表示するようにして！」
#     21:43「どの券種で買う？のところは複数も選ぶことができるようにしてね！」
#   ① 形（tset）：5つの 層 × 9つの 券種・買い目編集で 変えた 形（でたらめの 400通り）でも、前の 版と 同じ 組が もれなく 出る・順番なしの 券種は 同じ 組が 2回 出ない
#   ② 判定の カード：券種を 選ぶ 前は ゾーンも 番号も 出さない → いくつでも 選ぶ →「買い目を見る」→ 券種ごとの 段・足す 外す・覚える・レースごとに 聞く・🔒は その 場で 解放  ③「買い目を予約」の 画面（演出の あと）
#   ④ 買い目の 行・予約・予約ずみの しるし・お任せ・前の 版の 下書きと 予約  ⑤ 参考的中率（マザーデータ だけ）  ⑥ 小さい iPhone・Web版は 前の まま
import json, os, random, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
SRV = os.path.join(W, 'srv_v334'); PORT = 8934; B = f'http://localhost:{PORT}/'
SHOTS = os.environ.get('SHOTS'); ONLY = [x for x in os.environ.get('ONLY', '').split(',') if x]; fails = []
rd = lambda p: open(p, encoding='utf8').read(); on = lambda k: not ONLY or k in ONLY
TYPES = ['単勝', '複勝', '枠複', '枠単', '馬連', '馬単', 'ワイド', '3連複', '3連単']; LOCK = ['複勝', '枠複', '枠単', '馬連', 'ワイド', '3連複']


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
ENV = {k: v for k, v in os.environ.items() if k not in ('TENGEL_TEST', 'YOMI_ART')}
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(ENV, TARGET='app', TENGEL_DATA_KEY='0' * 32))
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'WEB')], check=True, stdout=subprocess.DEVNULL, env=dict(ENV, TARGET='web', TENGEL_DATA_KEY='0' * 32))
p = os.path.join(SRV, 'APP', 'index.html'); h = rd(p); a = "window.__NATIVE = location.protocol === 'tengel:';"; assert h.count(a) == 1; open(p, 'w', encoding='utf8').write(h.replace(a, 'window.__NATIVE = true;'))
srv = subprocess.Popen([sys.executable, os.path.join(W, 'range_http.py'), str(PORT), SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.8)
FAKE = re.search(r'\nFAKE = """(.*?)"""', rd('test_native.py'), re.S).group(1); assert "window.__TYDEF = '馬単';" in FAKE; FAKE = FAKE.replace("window.__TYDEF = '馬単';", '')      # ここでは 券種を 選ぶ 所から（印を 外す）
NOW = "(()=>{ const R=Date; window.__off=new R('%s').getTime()-R.now(); class D extends R{ constructor(...a){ a.length?super(...a):super(R.now()+window.__off); } static now(){ return R.now()+window.__off; } } window.Date=D; })()"
OD = os.path.join(W, 'testdata', 'ocr'); L = lambda n: json.load(open(os.path.join(OD, n + '.json'), encoding='utf8'))['lines']; JPG = [os.path.join(OD, 'a_tanfuku_waku.jpg'), os.path.join(OD, 'c_sanrentan.jpg')]
TAN = [(1, 12.4, '3.0-4.6'), (2, 4.1, '1.6-2.2'), (3, 31.5, '6.1-9.8'), (4, 9.8, '2.6-3.9'), (5, 18.2, '4.0-6.2'), (6, 2.4, '1.1-1.3'), (7, 7.6, '2.1-3.1'), (8, 54.0, '9.4-15.0'), (9, 25.9, '5.2-8.1'), (10, 6.3, '1.9-2.7'), (11, 14.7, '3.5-5.4'), (12, 88.1, '15.0-24.0'), (13, 120.3, '21.0-33.0'), (14, 43.0, '8.0-12.0')]


def form(r=8, n=14, s1='41.3', baba='良', date='2026-10-10', start='15:40', **k):      # 架空の レース
    return dict(dict(venue='大井', date=date, r=str(r), dist='1400', surface='ダ', baba=baba, n=str(n), s1=str(s1), s1combo='6-2-10', s5='58.2', s10='84.0', rname='はなまる特別', start=start,
                     rows=[dict(no=a, tan=str(b), fuku=c) for a, b, c in TAN[:n]]), **k)


LAY = {'A': form(s1='20.1'), 'B': form(s1='41.3'), 'C0': form(r=2, s1='70.2'), 'C1': form(n=12, s1='70.2'), 'C2': form(s1='70.2')}


def shot(pg, nm, el=None):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); (pg.locator(el) if el else pg).screenshot(path=os.path.join(SHOTS, 'v334_' + nm + '.png'))


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
        except Exception: pass
        pg.wait_for_timeout(150)


def page(b, frm, w=402, h_=812, now='2026-10-10T12:00:00+09:00', where='APP', init=None, seed=True):
    c = b.new_context(viewport={'width': w, 'height': h_}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True)
    if where == 'APP': c.add_init_script(FAKE)
    c.expose_binding('__saveBackup', lambda s_, t_: None); c.expose_binding('__marker', lambda s_, q_: {'ok': True, 'has': False, 'value': None}); c.route('**/__native/autobackup.json', lambda r_: r_.fulfill(status=404, body='not found'))
    c.route(re.compile(r'^https?://(?!localhost)'), lambda r_: r_.abort()); c.add_init_script(NOW % now)
    if frm: c.add_init_script("if (!sessionStorage.getItem('f0')) { sessionStorage.setItem('f0', '1'); localStorage.setItem('tengel.form', JSON.stringify(%s)); }" % json.dumps(frm, ensure_ascii=False))
    if init: c.add_init_script(init)
    pg = c.new_page(); pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e)[:300]))
    pg.goto(B + where + '/'); pg.wait_for_timeout(1200)
    if where == 'APP': gate(pg); pg.wait_for_function('()=>window.TengelWallet&&TengelWallet.total()>0', timeout=30000); pg.wait_for_timeout(700)
    return pg


def setform(pg, f):
    pg.evaluate("f=>localStorage.setItem('tengel.form',JSON.stringify(f))", f); pg.reload(); pg.wait_for_timeout(900); gate(pg); pg.wait_for_function('()=>window.TengelWallet&&TengelWallet.total()>0&&document.querySelector("#result .vkubun")', timeout=30000); pg.wait_for_timeout(400)


UNL = "async(ts)=>{ await TengelWallet.grant('t334-'+ts.length, 20000, 'テスト'); for (const t of ts) await TengelWallet.unlock('type:'+t); }"


def pick(pg, ts, root='#result'):      # その 券種 だけを 選んだ 形に（まだなら 選んで「買い目を見る」・もう 見て いるなら 足して 外す）
    ts = [ts] if isinstance(ts, str) else list(ts); ask = pg.locator(f'{root} .tyask').count() > 0
    st_ = lambda: pg.evaluate("r=>Object.fromEntries([...document.querySelectorAll(r+' [data-bty]')].map(b=>[b.dataset.bty,b.getAttribute('aria-pressed')==='true']))", root)
    for t in ts:
        if not st_()[t]: pg.locator(f'{root} [data-bty="{t}"]').click(); pg.wait_for_timeout(120)
    for t, o in st_().items():
        if o and t not in ts: pg.locator(f'{root} [data-bty="{t}"]').click(); pg.wait_for_timeout(120)
    if ask: pg.locator(f'{root} [data-tygo]').click()
    pg.wait_for_timeout(250)


# 判定の カードの 推奨：[見出し（第1 人気 → 中穴）, {着: 番号}]
LINES = """(root)=>[...document.querySelectorAll(root+' .zones.bz>li')].map(li=>[[...li.querySelectorAll('.zflow>span:not(.prov)')].map(e=>e.textContent).join(' '),
  Object.fromEntries([...li.querySelectorAll('.zsd')].map(d=>[d.querySelector('.zsl').textContent,[...d.querySelectorAll('.znums .num')].map(x=>+x.textContent)]))])"""
ROWS = """()=>[...document.querySelectorAll('#recCard .rline')].map(l=>({t:l.querySelector('.rlt').textContent,z:l.querySelector('.rlz').textContent,n:l.querySelector('.rln').textContent,s:l.querySelector('.rls').textContent,o:l.classList.contains('open'),f:l.classList.contains('fin')}))"""
FIN = """() => { const c = document.querySelector('#recCard'); for (let k = 0; k < 40; k++) { const t = c.querySelector('.rline.todo:not(.zero)'); if (!t) break; if (!t.classList.contains('open')) t.querySelector('[data-k=rlopen]').click(); const b = c.querySelector('.rline.open [data-k=rldone]'); if (!b || b.disabled) break; b.click(); } }"""
BET = "()=>{ const x=[...TengelLocal.mem.bets.values()].find(b=>b.rsv); return x?JSON.parse(JSON.stringify(x)):null }"
TOAST = "()=>document.querySelector('#toast').innerText"
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        if on('form'):
            print('■ ① 券種に 合う 形（tset）')
            pg = page(b, LAY['B']); pg.evaluate(UNL, LOCK); got = {}
            for k, f in LAY.items():
                setform(pg, f); check(pg.evaluate("()=>__bk.J().c.kubun") == k, f'{k}：{pg.locator("#result .vkubun").inner_text()}')
                got[k] = {t: pg.evaluate("t=>__bk.set(t).map(z=>z.label)", t) for t in TYPES}
            WANT = {
                'A': {'単勝': ['人気'], '馬連': ['人気－人気', '人気－中穴'], '馬単': ['人気→人気', '人気→中穴'], '3連複': ['人気－人気－人気・中穴', '人気－中穴－中穴・大穴'], '3連単': ['人気→人気→人気・中穴', '人気→中穴→中穴・大穴']},
                'B': {'単勝': ['人気', '中穴'], '馬連': ['人気－中穴'], '馬単': ['人気→中穴', '中穴→人気'], '3連複': ['人気－中穴－人気・大穴'], '3連単': ['人気→中穴→人気・大穴', '中穴→人気→人気・大穴']},
                'C0': {'単勝': ['人気'], '馬連': ['人気－人気', '人気－中穴'], '馬単': ['人気→人気', '人気→中穴'], '3連複': ['人気－人気－中穴・大穴', '人気－中穴－中穴'], '3連単': ['人気→人気→中穴・大穴', '人気→中穴→中穴']},
                'C1': {'単勝': ['人気', '大穴'], '馬連': ['人気－大穴', '人気－中穴'], '馬単': ['人気→大穴', '大穴→人気', '人気→中穴'], '3連複': ['人気－大穴－人気・中穴・大穴', '人気－中穴－超大穴'], '3連単': ['人気→大穴→人気・中穴', '大穴→人気→中穴・大穴', '人気→中穴→大穴・超大穴']},
                'C2': {'単勝': ['人気', '大穴'], '馬連': ['人気－大穴／超大穴', '中穴－大穴'], '馬単': ['人気→大穴／超大穴', '大穴→人気', '大穴→中穴'], '3連複': ['人気－大穴／超大穴－人気・中穴', '中穴－大穴－中穴・超大穴'], '3連単': ['人気→大穴／超大穴→人気・中穴', '大穴→人気→人気・中穴', '大穴→中穴→中穴・超大穴']}}
            for k, w in WANT.items():
                w.update({'複勝': w['単勝'], '枠複': w['馬連'], 'ワイド': w['馬連'], '枠単': w['馬単']}); bad = {t: got[k][t] for t in TYPES if got[k][t] != w[t]}
                check(not bad, f'{k}：9つの 券種の 形（3連複＝{"／".join(w["3連複"])}）{bad or ""}')
            # 前の 版の 形（どの 券種も 判定の ゾーンの まま）で 作った 組と、同じ 組が もれなく 出る。順番なしの 券種は 推奨どうしで 同じ 組が ない
            SAME = """(types)=>{ const J=__bk.J(), R=TengelReserve, nz=zs=>zs.flatMap(z=>J.nums[z]||[]), n=J.maxNo||+J.x.n, bad=[];
              for(const t of types){ const old=R.build(J.set.map((z,i)=>({a:nz([z.a]),b:nz(z.b),t:nz((J.third&&J.third[i])||[])})),[t],n)[t].map(c=>c.join('-')).sort().join();
                const ls=__bk.set(t), one=ls.map(z=>R.build([{a:nz(z.a),b:nz(z.b),t:nz(z.t)}],[t],n)[t].map(c=>c.join('-'))), all=one.flat(), uniq=[...new Set(all)];
                if(uniq.sort().join()!==old) bad.push([t,'組が ちがう',ls.map(z=>z.label)]); if(['単勝','複勝','馬連','ワイド','3連複'].includes(t)&&all.length!==uniq.length) bad.push([t,'同じ 組が 2回',ls.map(z=>z.label)]);
                if(ls.some(z=>!z.is.length||z.ks.join()!==z.is.map(i=>J.set[i].a+'→'+J.set[i].b.join('／')).join())) bad.push([t,'もとの ゾーン',ls.map(z=>z.is)]);
                if(new Set(ls.flatMap(z=>z.is)).size!==J.set.length) bad.push([t,'もとの ゾーンが 足りない',ls.map(z=>z.is)]); if(new Set(ls.map(z=>z.label)).size!==ls.length) bad.push([t,'同じ 名前',ls.map(z=>z.label)]); }
              return bad; }"""
            bad = []
            for k, f in LAY.items(): setform(pg, f); bad += [(k, x) for x in pg.evaluate(SAME, TYPES)]
            check(not bad, f'初期の 買い目：5つの 層 × 9つの 券種で、組は 前の 版と 同じ・順番なしの 券種は 推奨どうしで 同じ 組が ない（{bad[:3]}）')
            random.seed(334); Z = ['人気', '中穴', '大穴', '超大穴']; cfgs = []
            for _ in range(400):
                rows, used = [], set()
                for _ in range(random.randint(1, 3)):
                    a_, b_ = random.choice(Z), sorted(random.sample(Z, random.choice([1, 1, 1, 2, 3])), key=Z.index); ky = (a_, tuple(b_))
                    if ky in used: continue
                    used.add(ky); rows.append({'a': a_, 'b': b_, 't': sorted(random.sample(Z, random.choice([0, 1, 2, 2, 3])), key=Z.index)})
                cfgs.append(rows)
            r = pg.evaluate("""([cfgs, src])=>{ const same=eval(src), K=__bk.J().c.kubun, bad=[]; let n=0, mult=0; for(const rows of cfgs){ T.setZones({[K]:rows}); const J=__bk.J(); n++; if(J.set.length>1) mult++; const x=same(['単勝','複勝','枠複','枠単','馬連','馬単','ワイド','3連複','3連単']); if(x.length) bad.push([J.set.map(z=>z.label),J.third,x[0]]); }
              T.setZones(null); return [n,mult,bad.length,bad.slice(0,3)]; }""", [cfgs, '(' + SAME + ')'])
            check(r[0] == 400 and r[1] > 200 and r[2] == 0, f'買い目編集で 変えた でたらめの 400通りでも 同じ（{r}）')
            check(not pg.errs, f'エラーなし（{pg.errs}）'); pg.context.close()

        if on('ask'):
            print('■ ② 判定の カード：番号の 前に 券種を 選ぶ')
            pg = page(b, LAY['B'])
            S = """()=>{ const r=document.querySelector('#result'), c=document.querySelector('#jcore'); return { ask:r.querySelectorAll('[data-k=tyask]').length, btn:[...r.querySelectorAll('.tyask .tyb')].map(x=>[x.dataset.bty,x.classList.contains('lock'),x.querySelector('small').textContent]),
              zones:r.querySelectorAll('ol.zones').length, nums:r.querySelectorAll('.numbers').length, chips:c.querySelectorAll('.num').length, bar:r.querySelectorAll('.tybar').length, on:[...r.querySelectorAll('.tybar [aria-pressed=true]')].map(x=>x.dataset.bty).join(), rank:r.querySelectorAll('.rankbox tbody tr').length,
              h:(r.querySelector('.tyh')||{}).innerText||'', bt:(JSON.parse(localStorage.getItem('tengel.form'))||{}).bt||null, q:(r.querySelector('.tyq')||{}).textContent||'', sel:[...r.querySelectorAll('.tyask [aria-pressed=true]')].map(x=>x.dataset.bty).join(), go:(r.querySelector('[data-tygo]')||{}).textContent||'', off:!!(r.querySelector('[data-tygo]')||{}).disabled, sec:[...r.querySelectorAll('.tysec')].map(x=>x.dataset.ty+':'+x.querySelectorAll('.zones.bz>li').length) }; }"""
            s = pg.evaluate(S); shot(pg, 'ask', '#result')
            check(s['ask'] == 1 and s['q'] == 'どの券種で買う？いくつでも選べるよ' and s['off'] and s['go'] == '券種を選んでね' and not s['sel'] and [x[0] for x in s['btn']] == TYPES and [x[0] for x in s['btn'] if x[1]] == LOCK and all(x[2] for x in s['btn']), f'「どの券種で買う？」と 9つの 券種（🔒は 6つ）・短い 説明（{[x[2] for x in s["btn"]]}）')
            check(s['zones'] == 0 and s['nums'] == 0 and s['chips'] == 0 and s['bar'] == 0 and s['bt'] is None and s['rank'] == 14, '選ぶ 前：推奨の ゾーンも 番号も 出さない（人気順位の 表は ある）')
            # いくつでも 選べる（21:43）：選ぶ 間は 番号を 出さない・もう 一度 押すと 外れる・「○○の買い目を見る」→ 券種ごとの 段
            C = lambda t: (pg.locator(f'#result [data-bty="{t}"]').click(), pg.wait_for_timeout(150), pg.evaluate(S))[2]
            C('3連単'); s = C('単勝'); check(s['ask'] == 1 and s['sel'] == '単勝,3連単' and s['go'] == '単勝・3連単の買い目を見る' and not s['off'] and s['zones'] == 0 and s['chips'] == 0 and s['bt']['tys'] == ['単勝', '3連単'] and s['bt']['ok'] is False, f'単勝と 3連単を 選ぶ → 色が つく・下の ボタンは「{s["go"]}」（番号は まだ 出ない）'); shot(pg, 'ask2', '#result')
            pg.reload(); pg.wait_for_timeout(900); gate(pg); pg.wait_for_timeout(1200); s = pg.evaluate(S); check(s['ask'] == 1 and s['sel'] == '単勝,3連単' and not s['off'], 'アプリを 開き直しても 選んだ 所から')
            s = C('単勝'); s2 = C('3連単'); check(s['sel'] == '3連単' and s['go'] == '3連単の買い目を見る' and s2['sel'] == '' and s2['off'] and s2['go'] == '券種を選んでね', 'もう 一度 押すと 外れる・0こなら「見る」は 押せない')
            for t in ('馬単', '単勝'): C(t)
            pg.locator('#result [data-tygo]').click(); pg.wait_for_timeout(400); s = pg.evaluate(S); l = pg.evaluate(LINES, '#result'); shot(pg, 'two', '#result')
            check(s['ask'] == 0 and s['bar'] == 1 and s['on'] == '単勝,馬単' and s['bt'] == {'id': s['bt']['id'], 'tys': ['単勝', '馬単'], 'ok': True} and s['sec'] == ['単勝:2', '馬単:2'] and [x[0] for x in l] == ['第1 人気', '第2 中穴', '第1 人気 → 中穴', '第2 中穴 → 人気'] and s['nums'] == 1, f'見る → 券種ごとの 段（{s["sec"]}）')
            s = C('3連単'); check(s['on'] == '単勝,馬単,3連単' and s['sec'] == ['単勝:2', '馬単:2', '3連単:2'] and s['ask'] == 0, f'上の 列で 足す（{s["sec"]}）'); s = C('単勝'); check(s['sec'] == ['馬単:2', '3連単:2'], f'外す（{s["sec"]}）')
            C('馬単'); s = C('3連単'); check(s['ask'] == 1 and s['zones'] == 0 and s['sel'] == '' and s['off'], 'ぜんぶ 外すと もう 一度「どの券種で買う？」')
            pick(pg, '馬単'); s = pg.evaluate(S); l = pg.evaluate(LINES, '#result'); shot(pg, 'umatan', '#result')
            check(s['ask'] == 0 and s['bar'] == 1 and s['on'] == '馬単' and s['bt']['tys'] == ['馬単'] and s['nums'] == 1 and s['h'].startswith('馬単の買い目') and l == [['第1 人気 → 中穴', {'1着': [6, 2, 10], '2着': [7, 4, 1]}], ['第2 中穴 → 人気', {'1着': [7, 4, 1], '2着': [6, 2, 10]}]], f'馬単を 選ぶ → 人気→中穴・中穴→人気 と 着ごとの 番号（{l}）')
            g = pg.evaluate("()=>[...document.querySelectorAll('#result .numbers .zl')].map(e=>[e.textContent,!e.nextElementSibling.querySelector('.num'),e.nextElementSibling.innerText])")
            check([x[:2] for x in g[:4]] == [['人気', False], ['中穴', False], ['大穴', True], ['超大穴', True]] and '買い目に使わない' in g[2][2], f'番号の 表：馬単で 使わない 大穴・超大穴は うすい 字（{[x[2] for x in g[2:4]]}）')
            pick(pg, '3連単'); l = pg.evaluate(LINES, '#result'); g = pg.evaluate("()=>[...document.querySelectorAll('#result .numbers .zl')].map(e=>!!e.nextElementSibling.querySelector('.num'))"); tx = pg.locator('#jcore').inner_text()
            check(l == [['第1 人気 → 中穴 → 人気・大穴', {'1着': [6, 2, 10], '2着': [7, 4, 1], '3着': [6, 2, 10, 11, 5, 9]}], ['第2 中穴 → 人気 → 人気・大穴', {'1着': [7, 4, 1], '2着': [6, 2, 10], '3着': [6, 2, 10, 11, 5, 9]}]] and g[:4] == [True, True, True, False] and '※人気は配当低めになりやすい' in tx, '3連単に 切り替え → 3着も 出る・大穴も 使う・「※人気は配当低めになりやすい」')
            pick(pg, '単勝'); l = pg.evaluate(LINES, '#result'); check(l == [['第1 人気', {'1着': [6, 2, 10]}], ['第2 中穴', {'1着': [7, 4, 1]}]] and '配当低め' not in pg.locator('#jcore').inner_text(), f'単勝 → 1着の ゾーン だけ（{l}）')
            check(not re.search(r'\d%|点|／n=', pg.locator('#jcore').inner_text()), 'テンゲルデータ：％・数・点数は 出さない')
            # 🔒の 券種：その 場で 解放
            pt = pg.evaluate('()=>TengelWallet.total()'); pg.locator('#result [data-bty="3連複"]').click(); pg.wait_for_timeout(300); d = pg.evaluate("()=>{ const o=document.querySelector('#toyOv'); return o?[o.getAttribute('aria-label'),o.innerText.replace(/\\s+/g,' ')]:null }"); shot(pg, 'unlock')
            check(bool(d) and d[0] == '券種「3連複」の解放' and '券種「3連複」は、500Pで解放すると、ずっと使えるよ。' in d[1] and f'今 {pt:,}P' in d[1], f'🔒の 3連複 → 解放の 窓（{d}）')
            pg.locator('#toyOv [data-toy=no]').click(); pg.wait_for_timeout(250); s = pg.evaluate(S); check(s['on'] == '単勝' and pg.evaluate('()=>TengelWallet.total()') == pt and pg.locator('#toyOv').count() == 0, 'やめる → 前の 券種の まま・ポイントも 減らない')
            pg.locator('#result [data-bty="3連複"]').click(); pg.wait_for_timeout(300); pg.locator('#toyOv [data-toy=go]').click(); pg.wait_for_timeout(700); s = pg.evaluate(S); l = pg.evaluate(LINES, '#result'); shot(pg, 'sanrenpuku', '#result')
            check(s['on'] == '単勝,3連複' and s['sec'] == ['単勝:2', '3連複:1'] and pg.evaluate('()=>TengelWallet.total()') == pt - 500 and pg.evaluate("()=>TengelWallet.unlocked('type:3連複')") and '券種「3連複」を解放したよ' in pg.evaluate(TOAST) and l[2:] == [['第1 人気 － 中穴 － 人気・大穴', {'1頭目': [6, 2, 10], '2頭目': [7, 4, 1], '3頭目': [6, 2, 10, 11, 5, 9]}]],
                  f'解放する（−500P）→ すぐ 3連複も 足される：人気－中穴－人気・大穴 の 1つ（{l[2:]}）')
            mb0 = pg.evaluate("()=>{ const o=window.scrollY; window.scrollTo(0,0); return new Promise(r=>setTimeout(()=>{ r(document.querySelector('#minibar .mz').textContent); window.scrollTo(0,o); },600)); }"); check(mb0 == '8R 単勝・3連複', f'下の「判定へ」の 帯：2つ 以上なら 券種の 名前（{mb0}）')
            tx = pg.evaluate('()=>__judgeTextApp()'); check('■単勝の買い目' in tx and '■3連複の買い目' in tx, '全文コピーにも 選んだ 券種 ぜんぶ'); C('単勝')
            check(pg.locator('#recCard [data-k=radd] button[data-v="3連複"]:not(.lock)').count() == 1, '下の「＋3連複」の 🔒も 取れる')
            check('もとの推奨：人気→中穴・中穴→人気' in pg.locator('#jcore').inner_text(), 'まとめた 推奨は もとの ゾーンも 書く')
            # 下の 帯・全文コピー
            mb = pg.evaluate("()=>{ const o=window.scrollY; window.scrollTo(0,0); return new Promise(r=>setTimeout(()=>{ const m=document.querySelector('#minibar'); r([m.hidden,(m.querySelector('.mz')||{}).textContent]); window.scrollTo(0,o); },500)); }")
            check(mb[1] == '8R 3連複 第1 人気－中穴－人気・大穴', f'下の「判定へ」の 帯も 選んだ 券種の 形（{mb}）')
            tx = pg.evaluate('()=>__judgeTextApp()'); check('■3連複の買い目' in tx and '第1　人気－中穴－人気・大穴' in tx and '②推奨買い目ゾーン' in tx, '全文コピーにも 選んだ 券種の 推奨（前の 推奨ゾーンも そのまま）')
            # 覚える・レースごと
            pg.reload(); pg.wait_for_timeout(900); gate(pg); pg.wait_for_timeout(1200); s = pg.evaluate(S); check(s['on'] == '3連複' and s['ask'] == 0, 'アプリを 開き直しても 選んだ 券種の まま（🔒を 取った 券種も）')
            pg.select_option('#fR', '9'); pg.wait_for_timeout(600); s = pg.evaluate(S); check(s['ask'] == 1 and s['zones'] == 0, 'ほかの レース（9R）に すると もう 一度 聞く')
            pg.evaluate('()=>window.scrollTo(0,0)'); pg.wait_for_timeout(700); mb = pg.evaluate("()=>document.querySelector('#minibar .mz').textContent"); check(mb == '9R 券種を選んでね', f'下の 帯は「券種を選んでね」（{mb}）')
            pg.select_option('#fR', '8'); pg.wait_for_timeout(600); s = pg.evaluate(S); check(s['ask'] == 0 and s['on'] == '3連複', '8R に もどすと 前に 選んだ 券種')
            # ポイントが 足りない
            pg.evaluate("async()=>{ const a=await TengelWallet.readCharge({ form:{}, ocr:{ date:'2020-01-01', venue:'テスト', r:1 } }); let i=2; while(TengelWallet.total()>=1000) await TengelWallet.readCharge({ form:{}, ocr:{ date:'2020-01-01', venue:'テスト', r:i++ } }); while(TengelWallet.total()>=500) await TengelWallet.unlock('type:'+['複勝','枠複','枠単'].find(t=>!TengelWallet.unlocked('type:'+t))); }")
            pg.wait_for_timeout(400); pg.locator('#result [data-bty="ワイド"]').click(); pg.wait_for_timeout(300); d = pg.locator('#toyOv').inner_text(); check('ポイントが足りないよ' in d and 'ポイントを買う' in d and '500Pを使って解放する' not in d, f'足りない ときは「ポイントを買う」（{d!r}）'); pg.locator('#toyOv [data-toy=no]').click(); pg.wait_for_timeout(200)
            check(not pg.errs, f'エラーなし（{pg.errs}）'); pg.context.close()

        if on('read'):
            print('■ ③ 画像を 読み取った あとの「買い目を予約」の 画面')
            pg = page(b, form(r=3, n=9, date='2026-10-10'), now='2026-10-14T12:00:00+09:00', init="window.TengelYomi = { prep() {}, play: () => Promise.resolve(false), covered: () => false };"); pg.evaluate(UNL, ['3連複'])      # 判定の演出は「オフ」の ときの 流れ（素材が いらない：本物の 演出からの 流れは test_v327.py）
            def read(): pg.evaluate("L=>{ window.__ocrLines=L }", [L('a_tanfuku_waku'), L('c_sanrentan')]); pg.set_input_files('#ocrFile', JPG); pg.wait_for_function("()=>document.querySelector('#bkOv')", timeout=20000); pg.wait_for_timeout(700)
            K = """()=>{ const o=document.querySelector('#bkOv'); if(!o) return null; const vis=e=>{ const r=e&&e.getBoundingClientRect(); return !!r&&r.width>0&&r.height>0; }, b=[...o.querySelectorAll('.tyask .tyb')].map(e=>{ const r=e.getBoundingClientRect(); return [Math.round(r.width),Math.round(r.height),e.scrollWidth>e.clientWidth+1]; });
              return { pick:o.classList.contains('pick'), ask:o.querySelectorAll('.tyask').length, zones:o.querySelectorAll('ol.zones').length, nums:o.querySelectorAll('#bkZ .num').length, card:vis(o.querySelector('#recCard')), give:vis(o.querySelector('[data-bk=give]')), b, fit:o.querySelector('#bkB').scrollHeight<=o.querySelector('#bkB').clientHeight+1, on:[...o.querySelectorAll('.tybar [aria-pressed=true]')].map(x=>x.dataset.bty).join(), go:[...o.querySelectorAll('.bkgo')].map(e=>[e.textContent.trim(),Math.round(e.getBoundingClientRect().height)]) }; }"""
            read(); q = pg.evaluate(K); shot(pg, 'bk_ask')
            check(q['pick'] and q['ask'] == 1 and q['zones'] == 0 and q['nums'] == 0 and not q['card'] and q['give'] and q['fit'], f'まず「どの券種で買う？」だけ（ゾーン・番号・買い目を追加は まだ 出ない・「このレースを諦める」は ある・1画面に おさまる）（{ {k: v for k, v in q.items() if k != "b"} }）')
            check(all(x[1] >= 60 and x[0] >= 100 and not x[2] for x in q['b']) and len(q['b']) == 9, f'券種の ボタンは 大きい・字が はみ出さない（{q["b"][0]}）')
            pg.locator('#bkZ [data-bty="3連複"]').click(); pg.wait_for_timeout(150); q = pg.evaluate(K); check(q['pick'] and q['nums'] == 0 and pg.locator('#bkZ [data-tygo]').inner_text() == '3連複の買い目を見る' and pg.locator('#result [data-tygo]').inner_text() == '3連複の買い目を見る', '選ぶと 下の ボタンが「3連複の買い目を見る」に（うしろの 判定の カードも 同じ）・番号は まだ')
            pick(pg, '3連複', '#bkZ'); q = pg.evaluate(K); l = pg.evaluate(LINES, '#bkZ'); shot(pg, 'bk_sanrenpuku')
            check(not q['pick'] and q['on'] == '3連複' and q['card'] and not q['give'] and q['go'] and all(x[0] == '買い目を予約' and x[1] >= 48 for x in q['go']) and len(q['go']) == len(l) and l[0][0].startswith('第1 人気 －'), f'3連複 → 推奨ごとに 大きい「買い目を予約」・下に「買い目を追加」（{[x[0] for x in l]}）')
            n0 = len(l); pg.locator('#bkZ [data-zrsv="0"]').click(); pg.wait_for_timeout(900); r = pg.evaluate(ROWS); shot(pg, 'bk_row')
            check(len(r) == 1 and r[0]['t'] == '3連複①' and r[0]['o'] and r[0]['z'] == l[0][0].replace(' － ', '－') and '3連複①の行を足したよ' in pg.evaluate(TOAST), f'「買い目を予約」→ 3連複①の 行が 開く（{r}）')
            pg.evaluate("()=>{ document.querySelector('#bkB').scrollTop=0 }"); pick(pg, ['単勝', '3連複'], '#bkZ'); l2 = pg.evaluate(LINES, '#bkZ'); r2 = pg.evaluate(ROWS); check(l2[0][0] == '第1 人気' and len(l2) == 1 + n0 and len(r2) == 1, '券種を 足しても 作った 行は そのまま'); shot(pg, 'bk_two')
            pg.locator('#bkZ [data-zrsv="0"][data-zty="単勝"]').click(); pg.wait_for_timeout(700); r3 = pg.evaluate(ROWS); check([x['t'] for x in r3] == ['単勝①', '3連複①'] and r3[0]['o'], f'単勝の 行も 足せる（券種の 順に ならぶ）（{[x["t"] for x in r3]}）')
            pg.evaluate(FIN); pg.wait_for_timeout(200); pg.locator('#recCard [data-rsv=reserve]').click(); pg.wait_for_timeout(1300); w = pg.evaluate("()=>{ const o=document.querySelector('#rsvOk'); return o?o.innerText:'' }"); pg.evaluate("()=>{ if (window.TengelRsv) TengelRsv.drop(); }"); x = pg.evaluate(BET)
            check(pg.locator('#bkOv').count() == 0 and x['rsv']['types'] == ['単勝', '3連複'] and '3連複①' in w and '単勝①' in w, f'予約 できた → 画面は とじる（{x["rsv"]["types"]}・{w[:60]!r}）')
            # 同じ レースを 読み直す：予約ずみ → 予約した 券種（聞かない）・予約の ない 新しい レース → 聞く
            read(); q = pg.evaluate(K); check(not q['pick'] and q['on'] == '単勝,3連複' and [x[0] for x in q['go']] == ['予約済み', '予約済み', '買い目を予約'], f'同じ レースを 読み直す：予約した 券種 ぜんぶで 出る・ボタンは「予約済み」（{q["on"]}・{q["go"]}）'); pg.evaluate('()=>__bk.close()'); pg.wait_for_timeout(300)
            pg.locator('#recCard [data-rsv=cancel]').click(); pg.locator('#recCard [data-rsv=cancel]').click(); pg.wait_for_timeout(600); read(); q = pg.evaluate(K); check(q['pick'] and q['ask'] == 1, '予約を 消して 読み直すと もう 一度 聞く')
            pg.locator('#bkOv [data-bk=give]').click(); pg.wait_for_timeout(1000); x = pg.evaluate(BET); check(pg.locator('#bkOv').count() == 0 and x['rsv']['state'] == 'given', '券種を 選ぶ 前に「このレースを諦める」→ 諦めたレース・画面は とじる')
            check(not pg.errs, f'エラーなし（{pg.errs}）'); pg.context.close()

        if on('rsv'):
            print('■ ④ 買い目の 行・予約・お任せ・前の 版の もの')
            pg = page(b, LAY['C1']); pg.evaluate(UNL, LOCK); pick(pg, '3連複'); card = pg.locator('#recCard')
            pg.locator('#result [data-zrsv="1"]').click(); pg.wait_for_timeout(700); r = pg.evaluate(ROWS); check(len(r) == 1 and r[0]['t'] == '3連複①' and r[0]['z'] == '第2 人気－中穴－超大穴' and r[0]['n'] == '27点', f'第2の「買い目を予約」→ 3連複①（第2 人気－中穴－超大穴・27点）（{r}）')
            tp = pg.evaluate("()=>[...document.querySelectorAll('#recCard .rline.open [data-k=rltpl] button')].map(x=>x.textContent)"); check(tp == ['第1 人気－大穴－人気・中穴・大穴', '第2 人気－中穴－超大穴'], f'行の 中の 推奨の ボタンも 3連複の 形（{tp}）')
            rc = pg.evaluate("()=>[...document.querySelectorAll('#recCard .rline.open .rpos')].map(p=>[p.querySelector('.rph b').textContent,[...p.querySelectorAll('.rzr.rec')].map(z=>z.dataset.z)])"); check(rc == [['1頭目', ['人気']], ['2頭目', ['中穴']], ['3頭目', ['超大穴']]], f'「推奨」の 段（{rc}）')
            pg.locator('#result [data-zrsv="1"]').click(); pg.wait_for_timeout(400); check(len(pg.evaluate(ROWS)) == 1, 'もう 一度 押しても 行は 増えない（同じ 行が 開く）')
            card.locator('.rline.open [data-k=rltpl] button[data-v="0"]').click(); pg.wait_for_timeout(200); r = pg.evaluate(ROWS); check(r[0]['z'] == '第1 人気－大穴－人気・中穴・大穴' and '✏️' not in r[0]['z'], f'推奨の ボタンで 第1に（{r[0]["z"]}）')
            card.locator('.rline.open .rpos[data-side=t] button.num[data-no="3"]').click(); pg.wait_for_timeout(200); r = pg.evaluate(ROWS); check('✏️' in r[0]['z'], '推奨の 外の 馬（超大穴の 3番）を 入れると ✏️'); card.locator('.rline.open .rpos[data-side=t] button.num[data-no="3"]').click(); pg.wait_for_timeout(150)
            for t in ('3連複', '馬連', '3連単'): card.locator(f'[data-k=radd] button[data-v="{t}"]').click(); pg.wait_for_timeout(200)
            r = pg.evaluate(ROWS); check([(x['t'], x['z']) for x in r] == [('馬連①', '第1 人気－大穴'), ('3連複①', '第1 人気－大穴－人気・中穴・大穴'), ('3連複②', '第2 人気－中穴－超大穴'), ('3連単①', '第1 人気→大穴→人気・中穴')], f'「＋券種」も その 券種の 推奨の 順（{[(x["t"], x["z"]) for x in r]}）')
            check(pg.evaluate("()=>__bk.ty()") == '3連複', '「＋券種」で 足しても、上の 券種は 選んだ まま')
            pg.evaluate(FIN); pg.wait_for_timeout(200); card.locator('[data-rsv=reserve]').click(); pg.wait_for_timeout(1000); pg.evaluate("()=>{ if (window.TengelRsv) TengelRsv.drop(); }"); pg.wait_for_timeout(200); x = pg.evaluate(BET); rs = x['rsv']
            J3 = [set(c) for c in rs['bets']['3連複']]; check(rs['types'] == ['馬連', '3連複', '3連単'] and rs['zones'] == ['人気→大穴', '大穴→人気', '人気→中穴'] and x['buyZ'] == rs['zones'] and [l_['k'] for l_ in rs['lines']] == ['人気－大穴', '人気－大穴－人気・中穴・大穴', '人気－中穴－超大穴', '人気→大穴'] and len(J3) == len({frozenset(c) for c in J3}) == 72,
                  f'予約：券種・組（3連複 {len(J3)}点・同じ 組なし）・買った ゾーンは 判定の ゾーンの 名前（{rs["zones"]}）')
            pg.wait_for_timeout(300); al = pg.evaluate("()=>document.querySelector('#result .zrsv').getAttribute('aria-label')"); check(al.startswith('3連複 第1（人気－大穴－人気・中穴・大穴）は予約済み'), f'読み上げに 券種も（{al}）')
            z = pg.evaluate("()=>[__bk.ty(),[...document.querySelectorAll('#result .zrsv')].map(e=>e.textContent.trim())]"); check(z == ['3連複', ['予約済み', '予約済み']], f'選んだ 券種の 推奨が「予約済み」（{z}）')
            pick(pg, '馬連'); z = pg.evaluate("()=>[...document.querySelectorAll('#result .zrsv')].map(e=>e.textContent.trim())"); check(z == ['予約済み', '買い目を予約'], f'馬連は 第1 だけ「予約済み」（{z}）')
            pick(pg, '馬単'); z = pg.evaluate("()=>[...document.querySelectorAll('#result .zrsv')].map(e=>e.textContent.trim())"); check(z == ['買い目を予約'] * 3, f'予約して いない 馬単は「買い目を予約」（{z}）')
            pg.locator('#rsvBtn').click(); pg.wait_for_timeout(400); ov = pg.locator('#rsvOv').inner_text(); shot(pg, 'rsvlist'); check('3連複①　第1 人気－大穴－人気・中穴・大穴' in ov and '馬連①　第1 人気－大穴' in ov and '1頭目' in ov, '結果待ちの 一覧：券種の 行に その 形の 名前')
            bg = pg.evaluate("()=>[...new Set([...document.querySelectorAll('#rsvOv .rvsl')].map(e=>getComputedStyle(e).backgroundColor))]"); check(bg == ['rgba(0, 0, 0, 0)'], f'「1頭目」「2頭目」の 字の うしろに 枠の 色が つかない（前の 版からの 間違い：{bg}）'); pg.locator('#rsvOv [data-rv=close]').click(); pg.wait_for_timeout(300)
            pg.evaluate("()=>document.querySelector('.tabbar [data-tab=rec]').click()"); pg.wait_for_timeout(500); rt = pg.locator('#recList').inner_text(); check('馬連①（人気－大穴）・3連複①（人気－大穴－人気・中穴・大穴）・3連複②（人気－中穴－超大穴）・3連単①（人気→大穴→人気・中穴）' in rt, f'記録タブの 行（{rt[:200]!r}）')
            # 選び直し：行が そのまま もどる
            pg.evaluate("()=>document.querySelector('.tabbar [data-tab=judge]').click()"); pg.wait_for_timeout(400); card.locator('[data-rsv=redo]').click(); pg.wait_for_timeout(300); r2 = pg.evaluate(ROWS); check([(x_['t'], x_['z'], x_['n']) for x_ in r2] == [(x_['t'], x_['z'], x_['n']) for x_ in r], f'「選び直して予約し直す」→ 同じ 行（{[(x_["t"], x_["z"]) for x_ in r2]}）'); card.locator('[data-rsv=back]').click(); pg.wait_for_timeout(200)
            # お任せ：選んだ 券種の 行
            setform(pg, dict(LAY['C1'], r='9')); pick(pg, '3連複'); pg.locator('#omakaseBtn').click(); pg.wait_for_timeout(300); r = pg.evaluate(ROWS); check([x_['t'] for x_ in r] == ['3連複①', '3連複②'] and all(x_['f'] and not x_['z'].endswith('✏️') for x_ in r), f'お任せ：選んだ 3連複の 推奨ごとに 行（{[(x_["t"], x_["n"]) for x_ in r]}）')
            setform(pg, dict(LAY['C1'], r='10')); pg.locator('#omakaseBtn').click(); pg.wait_for_timeout(300); r = pg.evaluate(ROWS); check([x_['t'] for x_ in r] == ['馬単①', '馬単②', '馬単③', '3連単①', '3連単②', '3連単③'] and pg.evaluate('()=>__bk.ty()') == '馬単・3連単', f'券種を 選ぶ 前の お任せ：馬単と 3連単（前と 同じ）・上も 馬単と 3連単に（{[x_["t"] for x_ in r]}）')
            setform(pg, dict(LAY['C1'], r='3')); pick(pg, ['単勝', 'ワイド', '3連複']); pg.locator('#omakaseBtn').click(); pg.wait_for_timeout(300); r = pg.evaluate(ROWS); check(len(r) >= 3 and sorted({x_['t'][:-1] for x_ in r}) == sorted(['単勝', 'ワイド', '3連複']), f'複数 選んで お任せ：選んだ 券種 ぜんぶの 行（{[x_["t"] for x_ in r]}）')
            setform(pg, dict(LAY['C2'], r='10')); pick(pg, TYPES); pg.locator('#omakaseBtn').click(); pg.wait_for_timeout(500); r = pg.evaluate(ROWS); check(len(r) == 20, f'9つ ぜんぶ 選んで お任せ：行は 20個まで（{len(r)}）')
            # ＋から はじめた とき：上も その 券種に・カードは 動かない
            setform(pg, dict(LAY['C1'], r='11')); card.locator('[data-k=radd]').scroll_into_view_if_needed(); pg.wait_for_timeout(300); y0 = pg.evaluate("()=>document.querySelector('#recCard').getBoundingClientRect().top"); card.locator('[data-k=radd] button[data-v="ワイド"]').click(); pg.wait_for_timeout(120); y1 = pg.evaluate("()=>document.querySelector('#recCard').getBoundingClientRect().top"); pg.wait_for_timeout(700)
            check(pg.evaluate('()=>__bk.ty()') == 'ワイド' and [x_['t'] for x_ in pg.evaluate(ROWS)] == ['ワイド①'] and pg.evaluate(LINES, '#result')[0][0] == '第1 人気 － 大穴' and abs(y1 - y0) <= 2, f'下の「＋ワイド」から はじめると 上も ワイドに・カードの 場所は そのまま（{y0:.0f} → {y1:.0f}）')
            # 前の 版の 下書き（v なし：どの 券種も 判定の ゾーンの 番号・向き）→ 新しい 形に
            F = dict(LAY['C1'], r='12'); fid = pg.evaluate("()=>__bk.J().id").replace('-11', '-12')
            old = [dict(ty='単勝', tpl=2, a=[6, 2, 10], b=[], t=[]), dict(ty='馬連', tpl=1, a=[11, 5, 9], b=[6, 2], t=[]), dict(ty='馬単', tpl=1, a=[5, 9, 11], b=[2, 6, 10], t=[]), dict(ty='3連複', tpl=2, a=[6], b=[7, 4], t=[11, 3, 8]), dict(ty='3連単', tpl=0, a=[6], b=[11], t=[2]), dict(ty='馬単', tpl=None, a=[3], b=[6], t=[])]
            setform(pg, dict(F, rl=dict(id=fid, lines=old, open=-1))); r = pg.evaluate(ROWS); check([(x_['t'], x_['z']) for x_ in r] == [('単勝①', '第1 人気'), ('馬連①', '第1 人気－大穴'), ('馬単①', '第2 大穴→人気'), ('3連複①', '第2 人気－中穴－超大穴'), ('3連単①', '第1 人気→大穴→人気・中穴'), ('馬単②', '推奨なし')] and '1頭目 6・2　2頭目 11・5・9' in r[1]['s'].replace('2・6', '6・2'),
                  f'前の 版の 下書き：選んだ 馬は そのまま・推奨は 新しい 形（中穴→人気の 馬連は 1頭目と 2頭目を 入れかえ）（{[(x_["t"], x_["z"], x_["s"]) for x_ in r]}）')
            # 前の 版の 予約（行の 名前が 判定の ゾーン）→ 選び直し・予約ずみの しるし
            F2 = dict(LAY['C1'], r='7'); setform(pg, F2); pick(pg, '馬連'); pg.evaluate("""async()=>{ const J=__bk.J(), id=J.id, now=new Date().toISOString(); const L=[{ ty:'馬連', k:'大穴→人気', zl:'大穴→人気', zi:2, a:[5,9,11], b:[2,6,10], t:[], own:false, pts:9 }, { ty:'3連複', k:'人気→中穴', zl:'人気→中穴', zi:3, a:[2,6,10], b:[1,4,7], t:[3,5,8,9,11,12], own:false, pts:54 }];
              const doc={ date:'2026-10-10', venue:'大井', r:7, n:12, types:['馬連','3連複'], buyZ:['大穴→人気','人気→中穴'], rsv:{ state:'reserved', at:now, key:'', start:'15:40', types:['馬連','3連複'], zones:['大穴→人気','人気→中穴'], bets:{ '馬連':[[2,5]], '3連複':[[1,2,3]] }, points:2, lines:L, legs:[] }, snap:{ L:'C', kubun:'C1', zones:J.set.map(z=>({a:z.a,b:z.b.join('／'),label:z.label})), third:J.third.map(t=>t.join('・')) }, horses:[], note:'', createdAt:now, updatedAt:now };
              await TengelLocal.putBets([{ id, ...doc }]); }""")
            pg.wait_for_timeout(900); z = pg.evaluate("()=>[__bk.ty(),[...document.querySelectorAll('#result .zrsv')].map(e=>e.textContent.trim())]"); check(z == ['馬連', ['予約済み', '買い目を予約']], f'前の 版の 予約（馬連 大穴→人気）→ 馬連の 第1（人気－大穴）が「予約済み」（{z}）')
            card.locator('[data-rsv=redo]').click(); pg.wait_for_timeout(300); r = pg.evaluate(ROWS); check([(x_['t'], x_['z']) for x_ in r] == [('馬連①', '第1 人気－大穴'), ('3連複①', '第2 人気－中穴－超大穴')], f'選び直し：新しい 形の 行（{[(x_["t"], x_["z"], x_["s"]) for x_ in r]}）')
            check(not pg.errs, f'エラーなし（{pg.errs}）'); pg.context.close()

        if on('rate'):
            print('■ ⑤ 参考的中率（マザーデータ だけ）・締切済み・単勝5連勝')
            pg = page(b, form(n=12, s1='41.3')); pg.evaluate(UNL, LOCK)
            R = [dict(id=f'z2-{i}', date=f'2026-11-{i + 1:02d}', r=5 + i % 6, dist=1600, surface='芝', baba='良', n=14, tan1=2.0, s1=26, p1=p_[0], p2=p_[1], p3=p_[2], cnt=1, venue='ひがし') for i, p_ in enumerate([(1, 5, 8), (5, 2, 8), (4, 1, 3), (2, 6, 4), (8, 1, 5), (1, 2, 3), (6, 3, 9), (3, 4, 2), (9, 7, 1), (1, 8, 5)])]
            pg.evaluate("rows=>TengelLocal.slots.replace(2, rows, { source:'input', keepPrev:false })", R); pg.wait_for_timeout(400); pg.evaluate('()=>TengelLocal.slots.setActive(2)'); pg.wait_for_timeout(800)
            zo = lambda x_: 0 if x_ <= 3 else 1 if x_ <= 6 else 2 if x_ <= 9 else 3
            P3 = [tuple(zo(v) for v in (x_['p1'], x_['p2'], x_['p3'])) for x_ in R]; has3 = lambda z_, s_: any(z_[i] in s_[0] and z_[j] in s_[1] and z_[k_] in s_[2] for i, j, k_ in ((0, 1, 2), (0, 2, 1), (1, 0, 2), (1, 2, 0), (2, 0, 1), (2, 1, 0)))
            WT = {'単勝': [sum(z_[0] == 0 for z_ in P3), sum(z_[0] == 1 for z_ in P3)], '複勝': [sum(0 in z_ for z_ in P3), sum(1 in z_ for z_ in P3)], '馬連': [sum(sorted(z_[:2]) == [0, 1] for z_ in P3)], '馬単': [sum(z_[:2] == (0, 1) for z_ in P3), sum(z_[:2] == (1, 0) for z_ in P3)],
                  'ワイド': [sum(0 in z_ and 1 in z_ for z_ in P3)], '3連複': [sum(has3(z_, ((0,), (1,), (0, 2))) for z_ in P3)], '3連単': [sum(z_[:2] == (0, 1) and z_[2] in (0, 2) for z_ in P3), sum(z_[:2] == (1, 0) and z_[2] in (0, 2) for z_ in P3)]}
            bad = []
            for t in TYPES:
                pick(pg, t); g = [re.search(r'参考的中率 ([\d.]+)%.*?n=(\d+)', x_) for x_ in pg.evaluate("()=>[...document.querySelectorAll('#result .zones.bz>li')].map(l=>l.innerText.replace(/\\s+/g,' '))")]
                if t in ('枠複', '枠単'):
                    if any(g): bad.append((t, '枠は 出さない'))
                elif [(m_ and (float(m_[1]), int(m_[2]))) for m_ in g] != [(round(x_ * 10, 1), 10) for x_ in WT[t]]: bad.append((t, [m_ and m_[0] for m_ in g], WT[t]))
            shot(pg, 'rate', '#result'); check(not bad, f'券種ごとの 割合が 手で 数えた 数と 同じ（10走：{WT}）{bad}')
            pg.evaluate('()=>TengelLocal.slots.setActive(1)'); pg.wait_for_timeout(700); check(not re.search(r'\d%', pg.locator('#jcore').inner_text()), 'テンゲルデータに もどすと ％は 出ない')
            # 締切済み：券種を 選んで 推奨は 見られる・予約の ボタンは 出ない
            F = form(date='2026-10-09', r=5); F['closed'] = dict(by='time', id='x', at=''); setform(pg, F); i = pg.evaluate('()=>__bk.J().id'); F['closed']['id'] = i; setform(pg, F); s0 = pg.locator('#result .tyask').count(); pick(pg, '馬単')
            check(s0 == 1 and pg.locator('#result .chip.warn', has_text='締切済み').count() == 1 and pg.locator('#result .zones.bz>li').count() == 2 and pg.locator('#result .zrsv').count() == 0 and pg.evaluate('()=>__bk.open()') is False, '締切済み：券種を 選ぶと 推奨は 見られる・「買い目を予約」は 出ない')
            check(not pg.errs, f'エラーなし（{pg.errs}）'); pg.context.close()
            # 枠：8頭は 枠番＝馬番・使わない ゾーン
            pg = page(b, form(n=8, s1='41.3')); pg.evaluate(UNL, LOCK); pick(pg, '枠複'); tx = pg.locator('#result .zones.bz').inner_text(); w = pg.evaluate("()=>[...document.querySelectorAll('#result .zwaku')].map(z=>[z.querySelector('.arr').textContent,z.querySelector('[data-t]').dataset.t])"); check(w == [['－', '枠複']] and '8頭以下' in tx, f'枠複：枠と 組・8頭の お知らせ（{w}）'); shot(pg, 'waku', '#result'); pg.context.close()

        if on('fit'):
            print('■ ⑥ 小さい iPhone・Web版')
            for w in (320, 375, 440):
                pg = page(b, LAY['C2'], w=w, h_=640 if w == 320 else 812); pg.evaluate(UNL, LOCK); bad = []
                OVER = "(root)=>{ const W=innerWidth; return [...document.querySelectorAll(root+' *')].filter(e=>{ const r=e.getBoundingClientRect(); return r.width&&(r.right>W+.5||r.left<-.5)||(/(tyb|bettypes)/.test(e.className+' '+(e.parentElement||{}).className)&&e.tagName==='BUTTON'&&e.scrollWidth>e.clientWidth+1); }).map(e=>e.className+':'+e.textContent.slice(0,12)) }"
                bad += pg.evaluate(OVER, '#jcore')
                for t in TYPES[:5]: pg.locator(f'#result [data-bty="{t}"]').click(); pg.wait_for_timeout(60)
                bad += pg.evaluate(OVER, '#jcore'); shot(pg, f'ask_{w}', '#result'); check(pg.locator('#result [data-tygo]').inner_text() == '選んだ5つの券種の買い目を見る', f'幅 {w}：5つ 選んだ ときの ボタン')
                for t in ('3連単', '3連複', '枠単', 'ワイド', TYPES): pick(pg, t); bad += [(t, x_) for x_ in pg.evaluate(OVER, '#jcore')]
                pg.evaluate('()=>__bk.open()'); pg.wait_for_timeout(300); bad += pg.evaluate(OVER, '#bkOv'); shot(pg, f'bk_{w}'); pg.evaluate('()=>__bk.close()'); pg.wait_for_timeout(200)
                check(not bad and not pg.errs, f'幅 {w}：はみ出さない（{bad[:4]}{pg.errs}）'); pg.context.close()
            pg = page(b, LAY['B'], where='WEB'); q = pg.evaluate("()=>({ ask:document.querySelectorAll('.tyask,.tybar').length, z:[...document.querySelectorAll('#result ol.zones>li')].map(l=>l.querySelector('.zflow').innerText.replace(/\\s+/g,'')), hp:document.querySelectorAll('#result button.hp').length, t:document.querySelectorAll('#result .zthird').length, bk:typeof window.__bk })")
            check(q['ask'] == 0 and len(q['z']) == 2 and q['hp'] > 0 and q['t'] == 2 and q['bk'] == 'undefined', f'Web版は 前の まま（券種は 聞かない・番号を 押して 選ぶ）（{q}）'); check(not pg.errs, f'エラーなし（{pg.errs}）'); pg.context.close()
        b.close()
finally:
    srv.kill(); shutil.rmtree(SRV, ignore_errors=True)
print('結果：', 'NG ' + str(len(fails)) + '\n' + '\n'.join(fails) if fails else 'OK'); sys.exit(1 if fails else 0)
