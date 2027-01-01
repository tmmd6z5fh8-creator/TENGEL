# 第4.273版のテスト：番号の 一覧の 使わない ゾーンを うすい 字で・カードバトルの レア／超レアを 当たりにくく
#   python3 test_v273.py
#   まさちゃん 2026/12/07
#   ・11:16「このゾーンの表示、対象外でも薄く表示するようにして！もちろんカスタムでその層が入る場合は、普通に表示されるようにしてね！」
#   ・11:25「テンゲルカードバトルのレアと超レアの出る確率下げて！」・11:26「確率下げるってのは、当たりにくくしてってことね！」・11:59「①了解 ②もう少し下げて！」
#     → くじ 0〜99：レア 全部 25%（4パックに 1枚）・神様馬／幻の馬の レア 5%（20パックに 1枚）・超レア 全部 7%（約14パックに 1枚）・神様馬／幻の馬の 超レア 1%（100パックに 1枚）
import json, os, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
sys.path.insert(0, W)
import srvsim
fails, errs = [], []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
src, cba, at = rd('src.html'), rd('cb/cb_app.js'), rd('app_target.py')

print('■ コード')
check("const hideNums = (J, z, hn) => `${J.nums[z].join('・')}（${T.ZX.includes(z) ? T.ZR[z] + '番人気・' : ''}${hn === '買い目に使わないため非表示' ? '' : hn.replace(/非表示$/, '')}買い目に使わない）`;" in src
      and '<span class="hidenote">${J.nums[z].length ? hideNums(J, z, hn) : hn}</span>' in src and src.count('!zxHid(J, z)') == 1 and 'xz = T.ZX.includes(z)' not in src,
      'src.html：使わない ゾーンも 馬が いれば 番号を うすい 字で（理由つき）・全文コピーは 前の まま（zxHid は コピー だけ）')
check("const PACK = { cost: 112, size: 5, lot: 100, ranges: [['n', 0, 67], ['r', 68, 87], ['gr', 88, 92], ['sr', 93, 98], ['gsr', 99, 99]] };" in cba
      and '<b>レア4パックに1枚</b>・<b>超レア約14パックに1枚</b>（どちらも神様馬・幻の馬を含む）・<b>神様馬／幻の馬のレア20パックに1枚</b>・<b>神様馬／幻の馬の超レア100パックに1枚</b>' in cba
      and 'レアは全部で25%（4パックに1枚）・超レアは全部で7%（約14パックに1枚）' not in cba and '100パック開けても必ず出るわけではないよ' not in cba
      and 'lot: 230' not in cba and 'レア2パックに1枚' not in cba,
      'cb_app.js：くじ 0〜99（ノーマル 68・レア 20・神様馬／幻の馬の レア 5・超レア 6・神様馬／幻の馬の 超レア 1）・遊び方と「出る確率」の 文')
check('選んだ券種で使わないゾーンの馬番は薄い字で出るよ。19番人気より下は対象外' in (at + rd('manual/content_app.html')), 'app_target.py（第4.291版から content_app.html）：説明書（判定の 見方）の 番号の 一覧に「使わない ゾーンは 薄い 字」')
# くじの 数：全部 100・レア／超レア 全部・神様馬／幻の馬（丸めない）
m = re.search(r"ranges: (\[\[.*?\]\])", cba); rg = json.loads(m.group(1).replace("'", '"'))
cnt = {g: b - a + 1 for g, a, b in rg}
check(rg[0][1] == 0 and rg[-1][2] == 99 and all(rg[i][2] + 1 == rg[i + 1][1] for i in range(len(rg) - 1)) and cnt == {'n': 68, 'r': 20, 'gr': 5, 'sr': 6, 'gsr': 1}
      and cnt['r'] + cnt['gr'] == 25 and cnt['sr'] + cnt['gsr'] == 7,
      f'くじの 番号は 0〜99 で すきまなし：レア 全部 25%（前 50%）・超レア 全部 7%（前 20%）・神様馬／幻の馬の レア 5%（前 10%）・超レア 1%（前 約4.35%）（{cnt}）')
sys.path.insert(0, 'kisekae'); import build_fonts as BF
have = set(open(os.path.join('ios', 'fonts', 'ks', 'chars_body.txt'), encoding='utf8').read()); need = set(BF.body_chars()) - have
check(not need, f'テーマの しぼった 字：新しい 字も 入る（足りない 字 {len(need)}：{"".join(sorted(need))[:40]}）')

# ---------- アプリの 形で 動かす ----------
SRV = os.path.join(W, 'srv_v273'); PORT = 8873; APP = f'http://localhost:{PORT}/APP/'
SHOT = os.environ.get('SHOTS') or SRV
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
env0 = {k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(env0, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); page = open(pth, encoding='utf8').read()
assert "window.__NATIVE = location.protocol === 'tengel:';" in page
open(pth, 'w', encoding='utf8').write(page.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
mh = open(os.path.join(SRV, 'APP', 'manual.html'), encoding='utf8').read()
check('選んだ券種で使わないゾーンの馬番は薄い字で出るよ' in mh, 'アプリの 説明書：番号の 一覧（使わない ゾーンの 馬番は 薄い 字）')
cbb = open(os.path.join(SRV, 'APP', 'cb_bundle.js'), encoding='utf8').read()
check('lot: 100' in cbb and '神様馬／幻の馬の超レア100パックに1枚' in cbb and 'lot: 230' not in cbb, 'アプリの cb_bundle.js：新しい くじ（0〜99）')
check('hideNums(J, z, hn)' in page, 'アプリの index.html：使わない ゾーンの 番号（うすい 字）')

NT = rd('test_native.py'); T33 = rd('test_v233.py')
FAKE = re.search(r'\nFAKE = """(.*?)"""', NT, re.S).group(1)
_ns = {}; exec(re.search(r'^FORM = .*?\n(?=DATE_AT)', T33, re.M | re.S).group(0), _ns); FORM = _ns['FORM']      # 大井 8R・14頭・発走 15:40（B層：第1 中穴→人気・第2 人気→大穴）
assert FORM['date'] == '2026-10-10' and FORM['n'] == '14'
CLOCK = """(() => { const D = Date; let OFF = Date.UTC(2026, 9, 10, 6, 38, 30) - D.now();
  class FD extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + OFF); } static now() { return D.now() + OFF; } }
  FD.UTC = D.UTC; FD.parse = D.parse; window.Date = FD; })();"""
GATE_GONE = "() => { const g = document.querySelector('#gate'); return !g || g.hidden || getComputedStyle(g).display === 'none'; }"
NUMS = """() => { const n = document.querySelector('#result .numbers'); if (!n) return null; const out = []; const k = [...n.children];
  for (let i = 0; i + 1 < k.length; i += 2) { const h = k[i + 1].querySelector('.hidenote');
    out.push({ z: k[i].innerText, chips: [...k[i + 1].querySelectorAll('.num')].map(e => +e.innerText), hide: h ? h.innerText : '' }); }
  return out; }"""
MUTED = """() => { const h = document.querySelector('#result .numbers .hidenote'); if (!h) return null; const p = document.createElement('span'); p.style.color = 'var(--muted)'; document.body.appendChild(p);
  const c = getComputedStyle(p).color; p.remove(); const n = document.querySelector('#result .numbers .num'); return { hide: getComputedStyle(h).color, muted: c, num: n ? getComputedStyle(n).color : '' }; }"""


def boot(pg):
    pg.goto(APP); pg.wait_for_timeout(1500)
    if pg.locator('#gateGo').count(): pg.click('#gateGo'); pg.wait_for_timeout(700)
    pg.wait_for_function(GATE_GONE, timeout=10000); pg.wait_for_timeout(600)
    try: pg.evaluate("() => { const o = document.querySelector('#lgOv [data-lg=ok]'); if (o) o.click(); }")
    except Exception: pass
    pg.wait_for_timeout(300)


def open_with(br, form, zones=None):
    cx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True, is_mobile=True)
    cx.add_init_script(CLOCK); cx.add_init_script(FAKE)
    cx.add_init_script("if (!sessionStorage.getItem('seeded')) { localStorage.setItem('tengel.form', %s); sessionStorage.setItem('seeded', '1'); }" % json.dumps(json.dumps(form, ensure_ascii=False)))
    cx.expose_binding('__saveBackup', lambda s, t: None); cx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
    pg = cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); boot(pg); pg.wait_for_timeout(500)
    if zones is not None:
        pg.evaluate("(z) => document.dispatchEvent(new CustomEvent('tengel:zones', { detail: z }))", zones); pg.wait_for_timeout(500)
    return cx, pg


def judge(pg):
    pg.locator('#result [data-bty="3連単"]').click(); pg.wait_for_timeout(300)      # 第4.334版：番号の 表は 選んだ 券種で 使う ゾーン → 3着も 使う 3連単で 見る
    nums = pg.evaluate(NUMS) or []
    return {x['z']: x for x in nums}, [x['z'] for x in nums], pg.evaluate('() => window.__judgeText()'), pg.evaluate(MUTED)


srv = srvsim.serve(SRV, PORT); time.sleep(0.4)
try:
    with sync_playwright() as p:
        br = p.chromium.launch()
        print('■ ① 番号の 一覧：使わない ゾーンも うすい 字で 番号（11:16）')
        # 14頭の 人気順：6・2・10｜7・4・1｜11・5・9（複勝順）｜3・13・8（複勝順）｜12・14（13〜15番人気）
        cases = [('B層（14頭）', FORM, None, 'B'),
                 ('A層（重）', dict(FORM, baba='重'), None, 'A'),
                 ('C層・序盤R（2R）', dict(FORM, r='2', s1='70.0'), None, 'C0'),
                 ('A層・カスタム（人気→大穴 を 足す）', dict(FORM, baba='重'), {'A': [{'a': '人気', 'b': ['人気'], 't': ['人気', '中穴']}, {'a': '人気', 'b': ['中穴'], 't': ['人気', '中穴']},
                                                                               {'a': '人気', 'b': ['大穴'], 't': ['人気', '中穴']}]}, 'Ac')]
        # 第4.321版：初期の 買い目が かわって、A層と C層・非該当は 3着に 大穴を 使う → 使わない ときは 前の 買い目（A層の 3着 人気・中穴）で 見る
        cases.append(('A層・大穴を 使わない 買い目', dict(FORM, baba='重'), {'v': 2, 'act': 1, 'slots': {'1': {'A': [{'a': '人気', 'b': ['人気'], 't': ['人気', '中穴']}, {'a': '人気', 'b': ['中穴'], 't': ['人気', '中穴']}]}}}, 'Ao'))
        res = {}
        for nm, fm, zn, key in cases:
            cx, pg = open_with(br, fm, zn)
            zs, order, jt, mu = judge(pg)
            res[key] = (zs, order, jt, mu, pg.evaluate("() => T.isCustom()"))
            print('   ', nm, [(z, zs[z]['chips'], zs[z]['hide']) for z in order], mu)
            pg.locator('#result .numbers').screenshot(path=os.path.join(SHOT, f'v273_nums_{key}.png'))
            cx.close()
        zs, order, jt, mu, cus = res['B']
        check(order == ['人気', '中穴', '大穴', '超大穴', '超超大穴'] and zs['大穴']['chips'] == [11, 5, 9] and zs['大穴']['hide'] == '複勝順'
              and zs['超大穴']['hide'] == '3・13・8（買い目に使わない）' and not zs['超大穴']['chips']
              and zs['超超大穴']['hide'] == '12・14（13〜15番人気・買い目に使わない）' and not zs['超超大穴']['chips'],
              f'B層：超大穴「3・13・8（買い目に使わない）」・超超大穴「12・14（13〜15番人気・…）」を うすい 字で（第4.291版：わけ〈B層固定〉は 書かない）')
        check(mu and mu['hide'] == mu['muted'] and mu['num'] != mu['muted'], f'うすい 字：使わない ゾーンは 色が --muted（{mu}）')
        check('　超大穴(J.K.L)＝買い目に使わないため非表示' in jt and '　超超大穴(M.N.O)＝買い目に使わないため非表示' in jt and '　大穴(G.H.I)＝11・5・9' in jt,
              '全文：「超大穴(J.K.L)＝買い目に使わないため非表示」（第4.291版：わけは 書かない）')
        zs, order, jt, mu, cus = res['A']
        check(zs['大穴']['chips'] == [11, 5, 9] and zs['大穴']['hide'] == '複勝順' and zs['超大穴']['hide'] == '3・13・8（買い目に使わない）' and '　大穴(G.H.I)＝11・5・9' in jt and '　超大穴(J.K.L)＝買い目に使わないため非表示' in jt and not cus,
              'A層（第4.321版の 初期：3着に 中穴・大穴）：大穴は ふつうの 札（11・5・9）・使わない 超大穴は うすい 字')
        zs, order, jt, mu, cus = res['Ao']
        check(order == ['人気', '中穴', '大穴', '超大穴', '超超大穴'] and zs['大穴']['hide'] == '11・5・9（買い目に使わない）' and zs['超大穴']['hide'] == '3・13・8（買い目に使わない）'
              and zs['超超大穴']['hide'] == '12・14（13〜15番人気・買い目に使わない）' and not zs['大穴']['chips'] and not zs['超大穴']['chips'] and zs['人気']['chips'] == [6, 2, 10] and zs['中穴']['chips'] == [7, 4, 1],
              'A層（まさちゃんの 画像と 同じ 区分）：大穴・超大穴・超超大穴も うすい 字で 番号（11・5・9 など）・人気と 中穴は ふつうの 札')
        check('　大穴(G.H.I)＝買い目に使わないため非表示' in jt and '　超大穴(J.K.L)＝買い目に使わないため非表示' in jt and cus, 'A層（大穴を 使わない）の 全文：「買い目に使わないため非表示」（第4.291版）')
        zs, order, jt, mu, cus = res['C0']
        check(zs.get('大穴', {}).get('chips') == [11, 5, 9] and zs.get('大穴', {}).get('hide') == '複勝順' and zs.get('超大穴', {}).get('hide') == '3・13・8（買い目に使わない）'
              and zs.get('超超大穴', {}).get('hide') == '12・14（13〜15番人気・買い目に使わない）' and '　大穴(G.H.I)＝11・5・9' in jt and '　超大穴(J.K.L)＝買い目に使わないため非表示' in jt,
              f'C層①（2R・第4.321版の 初期：3着に 中穴・大穴）：大穴は ふつうの 札・超大穴は うすい 字で 番号（{zs.get("超大穴", {}).get("hide")}）・わけ（序盤R）は 書かない（第4.291版）')
        zs, order, jt, mu, cus = res['Ac']
        check(cus and zs['大穴']['chips'] == [11, 5, 9] and zs['大穴']['hide'] == '複勝順' and zs['超大穴']['hide'] == '3・13・8（買い目に使わない）' and zs['超超大穴']['hide'] == '12・14（13〜15番人気・買い目に使わない）'
              and '　大穴(G.H.I)＝11・5・9' in jt,
              'カスタム（A層に 人気→大穴 を 足す）：大穴は ふつうの 札（11・5・9）・使わない 超大穴は うすい 字「（買い目に使わない）」')

        print('■ ② カードバトルの くじ（アプリの 形で）')
        cx, pg = open_with(br, FORM)
        pg.add_script_tag(url=APP + 'cb_bundle.js'); pg.wait_for_function("() => window.CBApp && CBApp._t && CBApp.PACK", timeout=15000)      # カードバトルの 本体は 押した ときに 読む（ここでは 直接）
        o = pg.evaluate("""() => { const T = CBApp._t, P = CBApp.PACK, c = {}; for (let k = 0; k < P.lot; k++) { const g = T.pkGroup(k); c[g] = (c[g] || 0) + 1; }
          const s = {}, R = 100000; CBApp._randInt = null; for (let i = 0; i < R; i++) { const d = T.pkDraw(); s[d.g] = (s[d.g] || 0) + 1; }
          return { lot: P.lot, c: c, s: Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v / R])) }; }""")
        cx.close()
        s = o['s']
        print('   ', o)
        check(o['lot'] == 100 and o['c'] == {'n': 68, 'r': 20, 'gr': 5, 'sr': 6, 'gsr': 1} and abs(s['r'] + s['gr'] - .25) < .006 and abs(s['sr'] + s['gsr'] - .07) < .004 and abs(s['gsr'] - .01) < .0015,
              f'10万パック：レア 全部 {(s["r"] + s["gr"]) * 100:.2f}%（25%）・超レア 全部 {(s["sr"] + s["gsr"]) * 100:.2f}%（7%）・神様馬／幻の馬の 超レア {s["gsr"] * 100:.2f}%（1%）')
        br.close()
finally:
    srv.shutdown() if hasattr(srv, 'shutdown') else srv.terminate()
    shutil.rmtree(SRV, ignore_errors=True) if not os.environ.get('SHOTS') else None

print('errs', errs[:5])
check(not errs, 'ページの エラー なし')
print('\n' + ('全部 OK' if not fails else f'NG {len(fails)}：' + ' / '.join(fails)))
sys.exit(1 if fails else 0)
