# 第4.270版（APP_VER 2026.12.06-6）のテスト
#   python3 test_v270.py
#   まさちゃん 2026/12/06 22:36「ゾーンのを販売用に増やしたい！超大穴の次、超超大穴13〜15番人気、超超超大穴16〜18番人気にして！
#   買い目ゾーンには、最初の段階では入れなくていいから！ユーザーがカスタムで買い目ゾーンを編集する場合に、超超大穴と超超超大穴ゾーンも選べるようにして！意味分かる？」
#   ・engine.js：ZX＝超超大穴・超超超大穴／ZA＝ぜんぶ・zoneOf（13〜15・16〜18・19〜＝対象外）・記号 M〜R・買い目編集の 行に 使える・点数・複勝順・集計の 入れ物
#     初期の 買い目（SETS・THIRD）と 参考の 数え方（的中・穴決着・人気→人気・1着超大穴）は かわらない（大井 268走で 前の engine.js と くらべる）
#   ・src.html：買い目編集（6つ：3つ ずつ 2段・人気の 範囲）・判定の 番号の 表（使わない ときは うすく・使う ときは ふつう）・全文コピー・買い目の カードの 段・実測の 表
#   ・custom_rate.js：「選んだ馬で ○%」の ゾーン → 人気の 範囲・fx.js：単勝5連勝の 帯
#   ・単勝5連勝：買い目編集で 1着に した 超超大穴・超超超大穴 は 1着ゾーンの ボタンに 出る（推奨）・ふだんは 4つの まま
import json, os, re, shutil, subprocess, sys, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails, errs = [], []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
eng, src, cr, fx, man = rd('engine.js'), rd('src.html'), rd('custom_rate.js'), rd('fx.js'), rd('manual/content_app.html')

print('■ コード')
check("const ZX = ['超超大穴', '超超超大穴'];" in eng and 'const ZA = ZN.concat(ZX);' in eng and "const SYM = 'ABCDEFGHIJKLMNOPQR';" in eng and "if (rank <= 15) return '超超大穴';" in eng
      and "if (rank <= 18) return '超超超大穴';" in eng and 'const ordZ = arr => ZA.filter(' in eng and 'const i = ZA.indexOf(z); if (i < 0) return 0;' in eng
      and "const ZN = ['人気', '中穴', '大穴', '超大穴'];" in eng and "return { VERSION, ZN, ZX, ZA, ZR, SETS," in eng,
      'engine.js：超超大穴（13〜15）・超超超大穴（16〜18）・記号 M〜R・買い目編集と 点数に 使える・ZN（ふつうの 4つ）はそのまま')
check("'超超大穴': [13, 14, 15], '超超超大穴': [16, 17, 18]" in cr and "['超超大穴', x => x.zone === '超超大穴']" in fx and "['超超超大穴', x => x.zone === '超超超大穴' || (x.zone === '対象外' && +x.rank > 18)]" in fx,      # 第4.272版：帯の 札は ゾーンの 名前
      'custom_rate.js（選んだ馬で ○%）・fx.js（単勝5連勝の 帯）')
check("const zpick = (f, lab, sel) => `<div class=\"zr-line\"><span class=\"zr-lab\">${lab}</span><div class=\"zpick\" data-f=\"${f}\" role=\"group\" aria-label=\"${lab}\">${T.ZA.map(" in src
      and 'r[f] = T.ZA.filter(x => s.has(x));' in src and '.zpick{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px;' in src
      and 'const t3show = k => T.ZA.filter(' in src and "const rows = T.ZA.filter(z => T.ZN.includes(z) || (J.nums[z] || []).length || rec.includes(z))" in src,
      'src.html：買い目編集（6つ）・3着の 番号・買い目のカードの段')
check("const Z6 = T.ZN.concat([...T.ZX, '対象外'].filter(z => [0, 1, 2].some(i => S.ninki[i][z])));" in src and "const ZZ = T.ZN.concat([...T.ZX, '対象外'].filter(z => sub.some(r => r.z1 === z || r.z2 === z)" in src,
      'src.html：実測の ⑥・⑤の 表（13〜18番人気は 超超大穴・超超超大穴の 列：出た ときだけ）')
check('超超大穴</b>＝13〜15番人気・<b>超超超大穴</b>＝16〜18番人気の段も' in man and '<b>超超大穴</b>（13〜15番人気）・<b>超超超大穴</b>（16〜18番人気）も選べるよ。初期の買い目には入っていない' in man,
      '説明書：買い目の 段・買い目編集')

check('const w5Zs = cands => T.ZA.filter(z => T.ZN.includes(z) || cands.includes(z));' in src and 'const chips = w5Zs(r.cands).map(' in src
      and 'filter(z => w5Zs(cands).includes(z) && has(z));' in src and src.count('st.w5.randAll ? w5Zs(r.cands).filter(z => r.has(z))') == 2
      and '  for (const z of T.ZA) c[z] = rs.filter(r => r.z1 === z).length;' in src and 'r.cover = M.n >= 5 ? T.ZA.reduce(' in src,
      'src.html：単勝5連勝の 1着ゾーンの ボタン（買い目編集で 1着に した 超超大穴・超超超大穴 だけ 足す）・選ぶ・ランダム・目安')

print('■ 判定の しくみ（node）')
NODE = r"""
const T = require('./engine.js'), C = require('./custom_rate.js'), fs = require('fs');
const out = {};
out.zones = [1, 3, 4, 6, 7, 9, 10, 12, 13, 15, 16, 18, 19, 0].map(T.zoneOf);
out.za = T.ZA; out.zx = T.ZX; out.zr = T.ZR;
out.zsize = [[12, '超超大穴'], [13, '超超大穴'], [14, '超超大穴'], [15, '超超大穴'], [18, '超超大穴'], [15, '超超超大穴'], [16, '超超超大穴'], [18, '超超超大穴']].map(([n, z]) => T.combos({ a: '人気', b: [z] }, n));
const cfg = T.cleanCfg({ C2: [{ a: '人気', b: ['大穴', '超大穴', '超超大穴'], t: ['人気', '中穴', '超超超大穴'] }, { a: '超超大穴', b: ['人気'], t: [] }, { a: '中穴', b: ['超超超大穴', '人気'], t: ['超超大穴'] }] });
out.cfg = cfg.C2; out.def = T.isDefaultRows('C2', cfg.C2);
const rec = { id: 'x', date: '2026-10-10', venue: '大井', r: 9, baba: '良', dist: 1600, n: 16, tan1: 3.0, s1: 120.5, p1: 2, p2: 13, p3: 16, cnt: 1 };
const r0 = T.derive(rec);
T.setZones(cfg);
const r1 = T.derive(rec), r2 = T.derive(Object.assign({}, rec, { p1: 14, p2: 1, p3: 3 })), r3 = T.derive(Object.assign({}, rec, { p1: 5, p2: 17, p3: 15 }));
out.d0 = { kubun: r0.kubun, z1: r0.z1, z2: r0.z2, z3: r0.z3, hit: r0.hit, ana: r0.ana, pair: r0.pair };
out.d1 = { hit: r1.hit, hit3: r1.hit3, tri: r1.tri, anaHit13: r1.anaHit13, inv13: r1.inv13, hitLabel: r1.hitLabel };
out.d2 = { hit: r2.hit, hit3: r2.hit3, z1: r2.z1, anaHit13: r2.anaHit13 };
out.d3 = { hit: r3.hit, hit3: r3.hit3, z2: r3.z2, z3: r3.z3 };
out.custom = T.isCustom('C2');
T.setZones(null);
out.back = T.isCustom();
// 判定：16頭（C層・第2段階）
const tans = [5.2, 3.0, 12.5, 8.1, 22.0, 4.4, 15.3, 41.0, 9.6, 30.2, 66.0, 18.7, 52.5, 99.9, 120.3, 150.8];
const fuku = { 11: '12.0-20.0', 14: '9.5-15.0', 15: '20.1-30.0', 16: '30.0-50.0' };
const inp = { venue: '大井', date: '2026-10-10', r: 9, dist: 1600, baba: '良', n: 16, s1: 120.5, horses: tans.map((t, i) => ({ no: i + 1, tan: t, fuku: fuku[i + 1] || '' })) };
const J = T.judge(inp, null);
out.j = { kubun: J.c.kubun, nums: J.nums, outside: J.outside, syms: J.horses.map(h => h.sym).join(''), combosN: J.combosN };
T.setZones(cfg);
const J2 = T.judge(inp, null);
out.j2 = { combosN: J2.combosN, set: J2.set.map(z => z.label), third: J2.third };
T.setZones(null);
out.cr = [C.zoneRanks('超超大穴'), C.zoneRanks('超大穴／超超大穴'), C.zoneRanks('超超超大穴')];
console.log(JSON.stringify(out));
"""
o = json.loads(subprocess.run(['node', '-e', NODE], capture_output=True, text=True, check=True).stdout)
check(o['zones'] == ['人気', '人気', '中穴', '中穴', '大穴', '大穴', '超大穴', '超大穴', '超超大穴', '超超大穴', '超超超大穴', '超超超大穴', '対象外', None]
      and o['za'] == ['人気', '中穴', '大穴', '超大穴', '超超大穴', '超超超大穴'] and o['zr']['超超大穴'] == '13〜15' and o['zr']['超超超大穴'] == '16〜18',
      f'zoneOf：13〜15番人気＝超超大穴・16〜18番人気＝超超超大穴・19番人気〜＝対象外（{o["zones"][8:13]}）')
check(o['zsize'] == [0, 3, 6, 9, 9, 0, 3, 9], f'点数（人気→超超大穴・人気→超超超大穴：頭数ごと）：{o["zsize"]}（12頭 0・13頭 3・14頭 6・15頭〜 9／15頭 0・16頭 3・18頭 9）')
check([r['b'] for r in o['cfg']] == [['大穴', '超大穴', '超超大穴'], ['人気'], ['人気', '超超超大穴']] and o['cfg'][1]['a'] == '超超大穴' and o['cfg'][0]['t'] == ['人気', '中穴', '超超超大穴'] and not o['def'],
      f'買い目編集の 行に 超超大穴・超超超大穴（1着・2着・3着：順は 人気〜超超超大穴に そろう）：{[(r["a"], r["b"], r["t"]) for r in o["cfg"]]}')
check(o['d0']['kubun'] == 'C2' and o['d0']['z2'] == '超超大穴' and o['d0']['z3'] == '超超超大穴' and o['d0']['hit'] == 0 and o['d0']['ana'] is True and o['d0']['pair'] == '人気→超超大穴',
      f'初期の 買い目：人気→13番人気（超超大穴）は 当たらない・穴決着には 数える（第4.272版：穴決着は 1・2着に 大穴 以上）：{o["d0"]}')
check(o['d1']['hit'] == 1 and o['d1']['hit3'] is True and o['d1']['tri'] and o['d1']['anaHit13'] and o['d1']['hitLabel'] == '人気→大穴／超大穴／超超大穴' and o['d1']['inv13'] == (27 + 9 + 12) * 100
      and o['d2']['hit'] == 2 and o['d2']['z1'] == '超超大穴' and o['d2']['hit3'] is None and o['d3']['hit'] == 3 and o['d3']['z2'] == '超超超大穴' and o['d3']['hit3'] is True and o['custom'] and not o['back'],
      f'カスタム（2着に 超超大穴・3着に 超超超大穴 ほか）：的中 第{o["d1"]["hit"]}・3連単 {o["d1"]["tri"]}・穴ゾーン {o["d1"]["anaHit13"]}・投資 {o["d1"]["inv13"]}円（16頭：27＋9＋12点）／超超大穴→人気 第{o["d2"]["hit"]}／中穴→超超超大穴 第{o["d3"]["hit"]}')
check(o['j']['kubun'] == 'C2' and o['j']['nums']['超超大穴'] == [14, 11, 15] and o['j']['nums']['超超超大穴'] == [16] and o['j']['outside'] == [] and o['j']['syms'] == 'ABCDEFGHIJKLMNOP'
      and o['j']['combosN'] == [18, 18, 9] and o['j2']['combosN'] == [27, 9, 12] and o['j2']['set'] == ['人気→大穴／超大穴／超超大穴', '超超大穴→人気', '中穴→人気／超超超大穴'],
      f'判定（16頭・C層 第2段階）：超超大穴 {o["j"]["nums"]["超超大穴"]}（複勝の 低い 順）・超超超大穴 {o["j"]["nums"]["超超超大穴"]}・対象外 なし・記号 {o["j"]["syms"]}・点数 初期 {o["j"]["combosN"]} → カスタム {o["j2"]["combosN"]}')
check(o['cr'] == [[13, 14, 15], [10, 11, 12, 13, 14, 15], [16, 17, 18]], f'選んだ馬で ○%：ゾーン → 人気の 範囲 {o["cr"]}')
# 大井 268走：初期の 買い目の 参考の 数は 前の engine.js（第4.269版）と 同じ（13番人気〜の 3着が「対象外」→「超超大穴」に なる だけ）
OLD = os.path.join(W, 't4', 'engine_v269.js')
os.makedirs(os.path.dirname(OLD), exist_ok=True)
open(OLD, 'w', encoding='utf8').write(subprocess.run(['git', '-C', os.path.dirname(W), 'show', 'bfb3a8bb:source/engine.js'], capture_output=True, text=True, check=True).stdout)
CMP = r"""
const fs = require('fs'), A = require(process.argv[1]), B = require('./engine.js');
const lines = fs.readFileSync('hist.csv', 'utf8').trim().split('\n').slice(1);
const d0 = s => new Date(Date.UTC(1899, 11, 30) + s * 86400000).toISOString().slice(0, 10);
const recs = lines.map(l => { const f = l.split(','); const [serial, r, baba, dist, n, tan1, s1, p1, p2, p3, cnt] = f;
  return { id: d0(+serial) + '-' + r, date: d0(+serial), venue: '大井', r: +r, baba, dist: +dist, surface: 'ダ', n: +n, tan1: +tan1, s1: +s1, p1: +p1 || null, p2: +p2 || null, p3: +p3 || null, cnt: cnt === '' ? 1 : +cnt }; });
const pick = T => { const D = recs.map(T.derive), S = T.stats(D);
  const k = {}; for (const key of T.KEYS) { const K = S.k[key]; k[key] = { n: K.n, hit: K.hit, hitTot: K.hitTot, nn: K.nn, ana: K.ana, n3: K.n3, hit3n: K.hit3n, tri3: K.tri3, triTot: K.triTot, hitIn3: K.hitIn3,
    t13: (K.t['超超大穴'] || 0) + (K.t['超超超大穴'] || 0) + (K.t['対象外'] || 0), t4: ['人気', '中穴', '大穴', '超大穴'].map(z => K.t[z]) }; }
  return { n: S.n, k, layer: S.layer, c20: S.c20, early: S.early.n, hit: D.map(d => [d.hit, d.hit12, d.tri, d.ana, d.nn, d.sup1, d.anaHit13, d.inv13]) }; };
const a = pick(A), b = pick(B);
console.log(JSON.stringify({ same: JSON.stringify(a) === JSON.stringify(b), n: b.n, diff: Object.keys(a.k).filter(k => JSON.stringify(a.k[k]) !== JSON.stringify(b.k[k])) }));
"""
c = json.loads(subprocess.run(['node', '-e', CMP, OLD], capture_output=True, text=True, check=True).stdout)
check(c['same'] and c['n'] >= 268, f'大井 {c["n"]}走：初期の 買い目の 的中・3連単・穴決着・人気→人気・1着超大穴・投資・区分ごとの3着（13番人気〜は まとめて）が 第4.269版と同じ（ちがう 区分 {c["diff"]}）')

print('■ アプリ（App Store版を localhost でアプリ版として 開く）')
from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v270'); PORT = 8898; APP = f'http://localhost:{PORT}/APP/'
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL,
               env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read()
assert "window.__NATIVE = location.protocol === 'tengel:';" in html
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
srv = subprocess.Popen(['python3', os.path.join(W, 'range_http.py'), str(PORT), SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = re.search(r'\nFAKE = """(.*?)"""', rd(os.path.join(W, 'test_native.py')), re.S).group(1)
DATE_AT = """(() => { const D = Date, OFF = Date.UTC(2026, 9, 1, 3, 0, 0) - D.now();
  class FD extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + OFF); } static now() { return D.now() + OFF; } }
  FD.UTC = D.UTC; FD.parse = D.parse; window.Date = FD; })();"""
TANS = [5.2, 3.0, 12.5, 8.1, 22.0, 4.4, 15.3, 41.0, 9.6, 30.2, 66.0, 18.7, 52.5, 99.9, 120.3, 150.8]
FUKU = {11: '12.0-20.0', 14: '9.5-15.0', 15: '20.1-30.0', 16: '30.0-50.0'}
FORM = {"venue": "", "date": "2026-10-10", "r": "9", "dist": "1600", "surface": "ダ", "baba": "良", "n": "16", "s1": "120.5", "s1combo": "2-7-14", "s5": "210.0", "s10": "330.0", "rname": "テンゲル特別", "start": "16:10",
        "rows": [{"no": i + 1, "tan": str(t), "fuku": FUKU.get(i + 1, '')} for i, t in enumerate(TANS)]}
SHOT = os.path.join(W, 't4'); os.makedirs(SHOT, exist_ok=True)


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
        except Exception: pass
        pg.wait_for_timeout(150)


def tab(pg, name):
    pg.evaluate("() => { try { document.activeElement && document.activeElement.blur && document.activeElement.blur(); window.TengelNumpad && TengelNumpad.hide(); } catch (e) {} }")
    pg.locator(f'.tabbar button[data-tab={name}]').click(); pg.wait_for_timeout(700)


NUMS = """() => { const n = document.querySelector('#result .numbers'); if (!n) return null; const out = []; const k = [...n.children];
  for (let i = 0; i + 1 < k.length; i += 2) out.push({ z: k[i].innerText, chips: [...k[i + 1].querySelectorAll('.num')].map(e => +e.innerText), hide: (k[i + 1].querySelector('.hidenote') || {}).innerText || '' });
  return out; }"""
CARD = """() => { const c = document.querySelector('#recCard'); return [...c.querySelectorAll('.rline')].map(l => ({ z: (l.querySelector('.rlz') || {}).innerText, n: (l.querySelector('.rln') || {}).innerText,
  pos: [...l.querySelectorAll('.rpos')].map(p => [...p.querySelectorAll('.rzr')].map(r => ({ z: r.dataset.z, rec: r.classList.contains('rec'), nos: [...r.querySelectorAll('button.num')].map(b => +b.dataset.no), on: [...r.querySelectorAll('button.num[aria-pressed=true]')].map(b => +b.dataset.no) }))) })); }"""
try:
    with sync_playwright() as p:
        br = p.chromium.launch()
        ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True, is_mobile=True)
        ctx.add_init_script(DATE_AT); ctx.add_init_script(FAKE)
        W5S = {'races': [{'form': dict(FORM, venue='テンゲル')}], 'budget': '3000', 'mode': 'pick'}
        ctx.add_init_script("if (!sessionStorage.getItem('seeded')) { localStorage.setItem('tengel.form', %s); localStorage.setItem('tengel.win5', %s); sessionStorage.setItem('seeded', '1'); }"
                            % (json.dumps(json.dumps(FORM, ensure_ascii=False)), json.dumps(json.dumps(W5S, ensure_ascii=False))))
        ctx.expose_binding('__saveBackup', lambda s, t: None); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(1200)
        try: pg.evaluate("() => { const o = document.querySelector('#lgOv [data-lg=ok]'); if (o) o.click(); }")
        except Exception: pass
        pg.wait_for_timeout(500)

        print('■ ① 初期の 買い目（超超大穴・超超超大穴は 入らない）')
        FLOWS = "() => [...document.querySelectorAll('#result .zones .zflow')].map(e => [...e.querySelectorAll('span:not(.zn):not(.prov)')].map(x => x.textContent).join(''))"      # 第4.334版：馬単を 選んだ とき（第○・暫定の 札を のぞく）
        txt0 = pg.evaluate("() => window.__judgeText()")
        j0 = { 'kubun': 'C2' if '区分：【C層③】' in txt0 else txt0[:0], 'set': [f.replace('※暫定・同一ゾーン例外', '') for f in pg.evaluate(FLOWS)], 'custom': pg.evaluate("() => T.isCustom()") }
        nums = pg.evaluate(NUMS)
        print('   ', j0, nums)
        zs = {x['z']: x for x in nums or []}
        check(j0['kubun'] == 'C2' and not j0['custom'] and j0['set'] == ['人気→大穴／超大穴', '大穴→人気', '大穴→中穴'] and [x['z'] for x in nums] == ['人気', '中穴', '大穴', '超大穴', '超超大穴', '超超超大穴']
              and zs['超大穴']['chips'] == [10, 8, 13] and not zs['超超大穴']['chips'] and zs['超超大穴']['hide'] == '14・11・15（13〜15番人気・買い目に使わない）' and zs['超超超大穴']['hide'] == '16（16〜18番人気・買い目に使わない）',
              f'判定（16頭・C層 第2段階・初期）：番号の 表に 超超大穴・超超超大穴 は うすい 字（{zs.get("超超大穴", {}).get("hide")}・{zs.get("超超超大穴", {}).get("hide")}）・前の「対象外」の 段は ない')
        txt = txt0
        check('　超超大穴(M.N.O)＝買い目に使わないため非表示（13〜15番人気：14・11・15）' in txt and '　超超超大穴(P.Q.R)＝買い目に使わないため非表示（16〜18番人気：16）' in txt and '対象外：' not in txt
              and '|13|11|M|66.0|' in txt and '|16|16|P|150.8|' in txt,
              '全文コピー：超超大穴(M.N.O)・超超超大穴(P.Q.R)は 非表示と 番号・馬の 表の 記号 M〜P・「対象外」の 行は ない（19番人気〜 だけ）')
        pg.locator('#recCard [data-k=radd] button[data-v=馬単]').click(); pg.wait_for_timeout(400)
        c0 = pg.evaluate(CARD)
        rows = c0[0]['pos'][1] if c0 and len(c0[0]['pos']) > 1 else []
        print('   ', c0[0]['z'] if c0 else None, c0[0]['n'] if c0 else None, [(r['z'], r['nos'], r['rec']) for r in rows])
        check(c0 and [r['z'] for r in rows] == ['人気', '中穴', '大穴', '超大穴', '超超大穴', '超超超大穴'] and next(r for r in rows if r['z'] == '超超大穴')['nos'] == [14, 11, 15]
              and not next(r for r in rows if r['z'] == '超超大穴')['rec'] and not next(r for r in rows if r['z'] == '超超大穴')['on'] and c0[0]['n'] == '18点',
              f'買い目のカード：馬単①（第1 人気→大穴／超大穴・18点）の2着に 超超大穴（14・11・15）・超超超大穴（16）の 段（推奨 ではない・選ばれて いない）')
        pg.locator('#recCard .rline').first.locator('.rpos[data-side=b] .rzr[data-z=超超大穴] button.rzl').click(); pg.wait_for_timeout(300)
        c1 = pg.evaluate(CARD)
        check(c1[0]['n'] == '27点' and '✏️' in (c1[0]['z'] or ''), f'超超大穴の 段を まとめて 入れる → 27点・推奨の 外の 馬（✏️）：{c1[0]["z"]}・{c1[0]["n"]}')
        for _ in range(4):
            if not pg.locator('#recCard .rline [data-k=rldel]').count(): break
            pg.locator('#recCard .rline [data-k=rldel]').first.click(); pg.wait_for_timeout(250)

        print('■ ② 買い目編集（設定）：6つの ゾーン')
        tab(pg, 'set')
        pg.locator('#zoneCard [data-zk=C2]').click(); pg.wait_for_timeout(300)
        ed = pg.evaluate("""() => { const c = document.querySelector('#zoneCard'); return { hint: c.innerText.includes('超超大穴 13〜15・超超超大穴 16〜18'), rows: [...c.querySelectorAll('.zrow')].map(r => [...r.querySelectorAll('.zpick')].map(p => ({ f: p.dataset.f,
          b: [...p.querySelectorAll('button')].map(b => [b.dataset.z, (b.querySelector('small') || {}).innerText, b.getAttribute('aria-pressed')]) }))),
          cols: getComputedStyle(c.querySelector('.zpick')).gridTemplateColumns.split(' ').length, w: [...c.querySelectorAll('.zpick button')].every(b => b.scrollWidth <= b.clientWidth + 1) }; }""")
        r0 = ed['rows'][0] if ed['rows'] else []
        print('   ', ed['hint'], ed['cols'], r0[1] if len(r0) > 1 else None)
        check(ed['hint'] and len(ed['rows']) == 3 and all(len(p['b']) == 6 for r in ed['rows'] for p in r) and [b[0] for b in r0[1]['b']] == ['人気', '中穴', '大穴', '超大穴', '超超大穴', '超超超大穴']
              and [b[1] for b in r0[1]['b']] == ['1〜3', '4〜6', '7〜9', '10〜12', '13〜15', '16〜18'] and [b[2] for b in r0[1]['b']] == ['false', 'false', 'true', 'true', 'false', 'false'] and ed['cols'] == 3 and ed['w'],
              f'C層③（第4.326版の 名前）の 第1〜第3：1着・2着・3着とも6つ（人気の 範囲つき・3つ ずつ 2段・字が はみ出ない）・初期は 超超大穴・超超超大穴 なし・説明の 1行')
        pg.locator('#zoneCard .zrow').nth(0).screenshot(path=os.path.join(SHOT, 'v270_zedit_row.png'))
        row0 = pg.locator('#zoneCard .zrow').nth(0)
        row0.locator('.zpick[data-f=b] button[data-z="超超大穴"]').click(); pg.wait_for_timeout(200)
        pg.locator('#zoneCard .zrow').nth(0).locator('.zpick[data-f=t] button[data-z="超超超大穴"]').click(); pg.wait_for_timeout(200)
        lab = pg.locator('#zoneCard .zrow').nth(0).locator('.zr-label').inner_text()
        pg.locator('#zoneCard .zrow').nth(0).screenshot(path=os.path.join(SHOT, 'v270_zedit_row_on.png'))
        pg.click('#zoneCard [data-zact=save]'); pg.wait_for_timeout(600)
        z = pg.evaluate("() => ({ c2: T.getZones().C2[0], custom: T.isCustom('C2'), saved: JSON.parse(localStorage.getItem('tengel.zones') || 'null') })")
        print('   ', lab, z['c2'])
        check(lab == '人気→大穴／超大穴／超超大穴' and z['c2']['b'] == ['大穴', '超大穴', '超超大穴'] and z['c2']['t'] == ['人気', '中穴', '超超超大穴'] and z['custom']
              and z['saved'] and [s['C2'][0]['b'] for s in z['saved']['slots'].values() if 'C2' in s] == [['大穴', '超大穴', '超超大穴']],      # 第4.321版：データごとに 保存（slots）
              f'2着に 超超大穴・3着に 超超超大穴 を足して 保存（{lab}・3着 {z["c2"]["t"]}）')
        pg.locator('#zoneCard').screenshot(path=os.path.join(SHOT, 'v270_zedit.png'))

        print('■ ③ カスタムの 判定')
        tab(pg, 'judge'); pg.evaluate("() => window.scrollTo(0, 0)"); pg.wait_for_timeout(300)
        nums = pg.evaluate(NUMS); zs = {x['z']: x for x in nums or []}
        flows = pg.evaluate(FLOWS)
        print('   ', flows, zs.get('超超大穴'), zs.get('超超超大穴'))
        # 第4.334版：番号の 表は 選んだ 券種で 使う ゾーンだけ → 3着に 使う 超超超大穴は 3連単を 足すと ふつうの 番号に なる
        check(zs['超超超大穴']['chips'] == [] and '買い目に使わない' in zs['超超超大穴']['hide'], f'馬単だけ：3着の 超超超大穴は まだ 使わない（{zs["超超超大穴"]}）')
        pg.locator('#result [data-bty="3連単"]').click(); pg.wait_for_timeout(300); zs = {x['z']: x for x in pg.evaluate(NUMS) or []}; pg.locator('#result [data-bty="3連単"]').click(); pg.wait_for_timeout(300)
        check(flows[0].startswith('人気→大穴／超大穴／超超大穴') and zs['超超大穴']['chips'] == [14, 11, 15] and zs['超超大穴']['hide'] == '複勝順'
              and zs['超超超大穴']['chips'] == [16] and zs['超超超大穴']['hide'] == '複勝順', f'判定の 第1 人気→大穴／超大穴／超超大穴・番号の 表に 超超大穴 14・11・15・超超超大穴 16（3着に 使う）が ふつうの 番号で（複勝順）')
        txt = pg.evaluate("() => window.__judgeText()")
        check('　超超大穴(M.N.O)＝14・11・15　※複勝オッズ昇順' in txt and '　超超超大穴(P.Q.R)＝16　※複勝オッズ昇順' in txt and '　第1　人気→大穴／超大穴／超超大穴' in txt and '超超超大穴(P.Q.R)＝16' in txt.split('■STEP T3')[-1],
              '全文コピー：超超大穴・超超超大穴の 番号（複勝オッズ昇順）・第1 人気→大穴／超大穴／超超大穴・3着の 番号に 超超超大穴')
        pg.locator('#recCard [data-k=radd] button[data-v=馬単]').click(); pg.wait_for_timeout(400)
        c2 = pg.evaluate(CARD)
        rows = c2[0]['pos'][1] if c2 and len(c2[0]['pos']) > 1 else []
        zz = next((r for r in rows if r['z'] == '超超大穴'), {})
        check(c2 and c2[0]['n'] == '27点' and zz.get('rec') and sorted(zz.get('on') or []) == [11, 14, 15] and '✏️' not in (c2[0]['z'] or ''),
              f'買い目のカード：馬単①（第1）の2着の 超超大穴が 推奨（色つき・ぜんぶ 選ばれている）・27点・✏️ なし')
        pg.locator('#result').screenshot(path=os.path.join(SHOT, 'v270_judge.png'))
        for _ in range(4):
            if not pg.locator('#recCard .rline [data-k=rldel]').count(): break
            pg.locator('#recCard .rline [data-k=rldel]').first.click(); pg.wait_for_timeout(250)

        print('■ ③b 単勝5連勝（買い目編集で 1着に した 超超大穴 が 1着ゾーンの ボタンに 出る）')
        tab(pg, 'win5'); pg.wait_for_timeout(500)
        W5C = """() => { const c = document.querySelector('#w5Races .w5race[data-i="0"]'); if (!c) return null;
          return { chips: [...c.querySelectorAll('.w5zones button')].map(b => [b.dataset.w5z, b.getAttribute('aria-pressed'), b.innerText.includes('推奨'), b.disabled]),
            picks: [...c.querySelectorAll('.w5picks .num:not(.off)')].map(e => +e.innerText), ref: (c.querySelector('.zref') || {}).innerText || '' }; }"""
        w0 = pg.evaluate(W5C) or {}
        print('   ', w0)
        check(w0 and [c[0] for c in w0['chips']] == ['人気', '中穴', '大穴', '超大穴'] and [c[0] for c in w0['chips'] if c[2]] == ['人気', '大穴'],
              f'1着ゾーンの ボタンは ふだんの 4つ（推奨 人気・大穴：第4.321版の 初期＝第1 人気→・第2／第3 大穴→。買い目編集で 1着に 超超大穴を 入れて いないので 足さない）')
        tab(pg, 'set'); pg.locator('#zoneCard [data-zk=C2]').click(); pg.wait_for_timeout(300)
        pg.locator('#zoneCard .zrow').nth(2).locator('.zpick[data-f=a] button[data-z="超超大穴"]').click(); pg.wait_for_timeout(200)
        pg.click('#zoneCard [data-zact=save]'); pg.wait_for_timeout(600)
        z3 = pg.evaluate("() => T.getZones().C2[2]")
        check(z3['a'] == '超超大穴' and z3['b'] == ['中穴'], f'C層③の 第3の 1着を 超超大穴に して 保存（{z3}）')
        tab(pg, 'win5'); pg.wait_for_timeout(500)
        w1 = pg.evaluate(W5C) or {}
        print('   ', w1)
        ch = {c[0]: c for c in w1.get('chips', [])}
        check([c[0] for c in w1.get('chips', [])] == ['人気', '中穴', '大穴', '超大穴', '超超大穴'] and ch['超超大穴'][1:] == ['true', True, False] and '超超超大穴' not in ch
              and sorted(w1['picks']) == sorted([2, 6, 1, 7, 12, 5, 11, 14, 15]),
              f'1着ゾーンの ボタンに 超超大穴（推奨・選ばれている）・買う馬に 13〜15番人気（11・14・15）・超超超大穴の ボタンは 出ない（{w1.get("picks")}）')
        pg.locator('#w5Races .w5race[data-i="0"] .w5zones button[data-w5z="超超大穴"]').click(); pg.wait_for_timeout(400)
        w2 = pg.evaluate(W5C) or {}
        check(w2 and dict((c[0], c[1]) for c in w2['chips']).get('超超大穴') == 'false' and not {11, 14, 15} & set(w2['picks']) and sorted(w2['picks']) == [1, 2, 5, 6, 7, 12],
              f'超超大穴の ボタンを 押す → 外れる（買う馬 {w2.get("picks")}）')
        pg.locator('#w5Races .w5race[data-i="0"] .w5zones button[data-w5z="超超大穴"]').click(); pg.wait_for_timeout(400)
        w3 = pg.evaluate(W5C) or {}
        check(w3 and {11, 14, 15} <= set(w3['picks']) and ('超超大穴 ' in w3['ref'] or not w3['ref']),
              f'もう一度押す → 入る（目安の 文：{w3.get("ref", "")[:80] or "アプリの テンゲルデータ では 出さない"}）')
        pg.locator('#w5Races .w5race[data-i="0"]').screenshot(path=os.path.join(SHOT, 'v270_w5.png'))
        check(not errs, f'単勝5連勝で エラー なし（{errs[:1]}）')

        print('■ ④ 実測（アプリに 入っている テンゲルデータ では 表を 出さない：表の 列は コードで 見る）')
        tab(pg, 'stats'); pg.wait_for_timeout(800)
        check(not errs, f'実測タブを 開いても エラー なし（{errs[:1]}）')

        print('■ ⑤ もとに 戻す')
        tab(pg, 'set'); pg.evaluate("() => { const d = document.querySelector('#zoneCard details'); if (d) d.open = true; }")
        pg.click('#zoneCard [data-zact=allDef]'); pg.wait_for_timeout(600)
        check(not pg.evaluate("() => T.isCustom()"), '全区分を 初期に 戻す → カスタム なし')
        check(not errs, f'ページの エラー なし（{errs[:2]}）')
        br.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)
print('FAILS', len(fails), fails)
sys.exit(1 if fails else 0)
