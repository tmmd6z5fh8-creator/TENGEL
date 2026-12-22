# 第4.271版のテスト：フレンドの 近況（記録の 数）・見せている のに まだ ない 項目・名前の 禁止ワード・画面の 文字の 変な スペース
#   python3 test_v271.py
#   まさちゃん 2026/12/06 23:15「フレンドの画面で見ると、公開にしているところが、見せていないになっていたり、読み込みも的中もあるのに、フレンドには0と表示されている！
#     原因を見つけて、改善して！ あと、見せて　いないよ、って謎に見せて、と、いないよ、の間にスペースが空いてるからそういったところは全て直して！」
#   23:19「フレンドの名前、禁止ワードや性的な内容が入力できてしまうからフィルターかけて、そういった名前は使用できないようにして！」
#   ・原因：friend.js（別の script）が src.html の 中の betList・betStatus・payoutOf を 呼んで いた → 見えないので いつも 0件 → src.html の window.TengelBets から 読む
#   ・禁止ワードの 見本は 字の まま 書かない（base64）
import base64, json, os, re, shutil, subprocess, sys, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
fails, errs = [], []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
src, fj, fn, fc, man = rd('src.html'), rd('friend/friend.js'), rd('friend/friend_net.js'), rd('friend/friend_core.js'), rd('manual/content_app.html')
B = lambda s: base64.b64decode(s).decode('utf8')
NG_SAMPLES = [B('M1Djgrfjg6fjg4Pjgq8='), B('44GK44Gh44KT44G944G+44KL')]      # まさちゃんが 入れた 2つ（スクショ）

print('■ コード')
check("if (NATIVE_APP) window.TengelBets = { ready: () => st.betState === 'on', rows: () => betList().map(b =>" in src
      and "if (NATIVE_APP && st.betState === 'on') document.dispatchEvent(new Event('tengel:bets'));" in src
      and "if (NATIVE_APP) { memPing(false); document.dispatchEvent(new Event('tengel:bets')); }" in src,
      'src.html：記録の 数え方を window.TengelBets で 出す（記録を 読み終わる 前は ready が false）・記録が かわったら tengel:bets')
check("typeof betList === 'function'" not in fj and 'const TB = window.TengelBets;\n      if (TB && TB.ready()) {' in fj
      and "document.addEventListener('tengel:bets', () => { colV = null; if (ov) paintOv(); if (NET) NET.changed(); });" in fj
      and "ready: () => { const TB = window.TengelBets; return !TB || TB.ready(); }," in fj and 'if (H.ready && !H.ready()) return false;' in fn,
      'friend.js：src.html の 中の 関数を 呼ばない（前は 見えずに いつも 0件）→ TengelBets・記録が かわったら 数え直して ネットへ・読み終わる 前は 送らない')
check("if (C.ngName(n)) { note('この名前は使えないよ。他の名前にしてね'); nameUi(false); return; }" in fj and 'const ng = draft && C.ngName(v);' in fj
      and "no('pay', 'まだ的中がないよ')" in fj and "no('quest', 'まだ挑戦していないよ')" in fj and "'見せていないよ'" in fj and 'const sh = SHOW.filter(k => show[k]); if (sh.length) s.sh = sh;' in fc,
      'friend.js：名前の 禁止ワード（保存しない・打って いる 間に 知らせる）・見せて いる のに まだ ない 項目は「まだないよ」（近況に sh）')
check("const NGB = '" in fc and not [w for w in NG_SAMPLES if w in fc] and B('44Gh44KT44G9') not in fc and 'ngName, NG_MASK, safe };' in fc,
      'friend_core.js：禁止ワードの 一覧は base64（字の まま 書かない）')
check('性的な言葉・ひどい言葉・なりすまし（運営・公式など）・連絡先（URL・メールアドレス・電話番号）が入った名前は<b>使えない</b>よ' in man and 'まだ的中がないよ' in man,
      '説明書：使えない 名前・「まだないよ」と「見せていないよ」')
JPSP = re.compile(r'[ぁ-ゖァ-ヺー一-鿿] [ぁ-ゖァ-ヺー一-鿿]')
check('見せて いないよ' not in fj and 'まだ だれも いないよ' not in fj and 'ネットで つながって いるよ' not in fn and '見せていないよ' in fj,
      'friend.js・friend_net.js：「見せて いないよ」などの 変な スペース なし')

print('■ 禁止ワード（node）')
NODE = r"""
const C = require('./friend/friend_core.js');
const B = s => Buffer.from(s, 'base64').toString('utf8');
const NG = JSON.parse(B(process.argv[1])), OK = JSON.parse(B(process.argv[2]));
const st = C.normStore({ me: { fid: 'f0123456789abcdef', bk: 'a'.repeat(32), name: NG[0] }, show: {}, friends: [
  { fid: 'f1111111111111111', bk: 'b'.repeat(32), pk: 'c'.repeat(32), name: NG[1], at: 1, up: 1, snap: null },
  { fid: 'f2222222222222222', bk: 'd'.repeat(32), pk: 'e'.repeat(32), name: 'テンゲル', at: 1, up: 1, snap: null }] });
const sn = C.cleanSnap({ v: 1, fid: 'f1111111111111111', name: NG[1], at: 5, farm: NG[0] + '牧場', horse: NG[1], oshi: ['ハヤテ', NG[0]], sh: ['pay', 'rec', 'xx'] }, 'f1111111111111111');
const bs = C.buildSnap({ fid: 'f0123456789abcdef', name: 'テンゲル' }, { pay: true, rec: true, farm: false }, { rec: { reads: 5, hits: 3, dec: 4 } }, 9);
console.log(JSON.stringify({ ng: NG.map(C.ngName), ok: OK.map(C.ngName), me: st.me.name, fr: st.friends.map(f => f.name), sn,
  bs: { sh: bs.sh, rec: bs.rec, pay: bs.pay }, req: C.cleanReq({ f: 'A'.repeat(28), n: NG[0] }).n, safe: [C.safe(NG[1], 12), C.safe('テンゲル', 12)] }));
"""
ng = [B('M1Djgrfjg6fjg4Pjgq8='), B('44GK44Gh44KT44G944G+44KL'), B('44OB4peL44Kz'), B('776B776d776O776f'), B('44GhIOOCkyDjgb0='), B('Zipjaw=='), B('U0VY'),
      '運営です', 'taro@example.com', '090-1234-5678', 'www.tengel.jp', B('44Ko44Ot5aSq6YOO'), B('44OV44Kn44Op5aW944GN')]
ok = ['テンゲル', 'マサマサちゃん', 'ブロリー', 'シネマ好き', 'マンゴー', 'フェラーリ', 'かえろう', 'ちんすこう', 'インポート', 'バドミントン', 'TENGER牧場', 'テンゲルのお馬さん',
      '調教師', 'しゃせい大会', 'ちんちくりん', 'Tengel3', 'ゴールドシップ', 'ひろいん', '12月の王者']
o = json.loads(subprocess.run(['node', '-e', NODE, base64.b64encode(json.dumps(ng, ensure_ascii=False).encode()).decode(), base64.b64encode(json.dumps(ok, ensure_ascii=False).encode()).decode()],
                              capture_output=True, text=True, check=True).stdout)
check(all(o['ng']), f'使えない 名前 {len(ng)}こ（まさちゃんの 2つ・伏せ字・半角・すきま・英字・なりすまし・メール・電話・URL）：{o["ng"]}')
check(not any(o['ok']), f'ふつうの 名前 {len(ok)}こ は 使える（フェラーリ・ブロリー・マンゴー・シネマ・ちんすこう・インポート・バドミントン・調教師 など）：{[n for n, v in zip(ok, o["ok"]) if v]}')
check(o['me'] == '' and o['fr'] == ['***', 'テンゲル'] and o['req'] == '***' and o['safe'] == ['***', 'テンゲル'],
      f'保存から 読む：自分の 名前に 禁止ワード → 消す・フレンドの 名前・届いた 申請は「***」（{o["fr"]}）')
sn = o['sn']
check(sn['name'] == '***' and sn['farm'] == '***' and sn['horse'] == '***' and sn['oshi'] == ['ハヤテ', '***'] and sn['sh'] == ['pay', 'rec'],
      f'届いた 近況：名前・牧場・馬・推し馬の 禁止ワードは「***」・見せて いる 項目（sh）は 知って いる ものだけ（{sn}）')
check(o['bs']['sh'] == ['pay', 'rec'] and o['bs']['rec'] == {'reads': 5, 'hits': 3, 'dec': 4} and o['bs'].get('pay') is None,
      f'自分の 近況：見せる 項目（sh）を 入れる・高額的中が まだ ない ときは pay なし（相手は「まだ的中がないよ」）：{o["bs"]}')

print('■ アプリ（App Store版を localhost で アプリ版として 開く）')
from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v271'); PORT = 8899; APP = f'http://localhost:{PORT}/APP/'
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL,
               env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read()
assert "window.__NATIVE = location.protocol === 'tengel:';" in html
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
check(not [w for w in NG_SAMPLES if w in html] and B('44Gh44KT44G9') not in html, 'アプリの index.html に 禁止ワードの 字は ない（base64 だけ）')
# 組み立てた 束（コメントは 消えて いる）：画面の 文字に「日本語 スペース 日本語」が のこって いない
bund = {f: open(os.path.join(SRV, 'APP', f), encoding='utf8').read() for f in ('cb_bundle.js', 'tc_bundle.js', 'fig_bundle.js') if os.path.exists(os.path.join(SRV, 'APP', f))}
bund = {f: re.sub(r'/\* [^*]{1,400}? \*/', '', t) for f, t in bund.items()}      # 第4.314版：CSS の コメント（/* … */：画面に 出ない）は 見ない
left = {f: JPSP.findall(t)[:4] for f, t in bund.items() if JPSP.search(t)}
check(len(bund) == 3 and not left, f'カードバトル・トレーニングセンター・思い出フィギュアの 束：日本語の 間の スペース なし（{left}）')
# 説明書（アプリ）：判定の 下の「単勝5連勝に入れる」の 行は アプリに ない（写真の 番号・説明から 外す）・ゾーンの 図と 番号の 一覧は 第4.270版の ゾーン
mh = open(os.path.join(SRV, 'APP', 'manual.html'), encoding='utf8').read()
i2 = mh.find('s_result_a2.webp'); seg = mh[i2:mh.find('</ol>', i2)] if i2 >= 0 else ''
check(seg and '単勝5連勝に入れる' not in mh and re.findall(r'class="mk"[^>]*>(\d+)<', seg) in (['8', '9', '10', '11', '12'], ['8', '9', '10', '11']) and '19番人気より下は対象外' in seg
      and (('超超大穴は13〜15、超超超大穴は16〜18、19番人気より下は対象外' in mh and '>超超大穴〜</span>' in mh and '13〜15番人気は<b>超超大穴</b>' in mh) or 'id="s-glossary"' not in mh) and '13番人気より下は対象外で' not in mh,
      # 第4.295版：第4.291版から 判定の 下半分の 写真の 番号は 4つ（8〜11：build_manual.APP_MARKS の result_a2）・用語集は 第4.295版で なくした
      '説明書：判定の 写真の 番号 8〜12（「単勝5連勝に入れる」なし）・番号の 一覧と ゾーンの 図は 超超大穴・超超超大穴・19番人気より 下は 対象外')
srv = subprocess.Popen(['python3', os.path.join(W, 'range_http.py'), str(PORT), SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = re.search(r'\nFAKE = """(.*?)"""', rd(os.path.join(W, 'test_native.py')), re.S).group(1)
AGREE = re.search(r'(// 第4\.318版 AGREE：.*?// 第4\.318版 AGREE ここまで)', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'test_v260.py'), encoding='utf8').read(), re.S).group(1)      # 第4.318版：フレンドの決まりに 同意ずみ
DATE_AT = """(() => { const D = Date, OFF = Date.UTC(2026, 11, 6, 6, 0, 0) - D.now();
  class FD extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + OFF); } static now() { return D.now() + OFF; } }
  FD.UTC = D.UTC; FD.parse = D.parse; window.Date = FD; })();"""
SHOT = os.path.join(W, 't4'); os.makedirs(SHOT, exist_ok=True)
# 記録 5つ（単勝：払戻で 的中・不的中）：12/1 1R 的中 5,000・12/1 2R 的中 23,400・12/2 3R 不的中・12/3 4R 的中 1,000・12/3 5R 結果待ち
BETS = [dict(id=f'v271b{i}', date=d, venue='大井', r=r, rname=n, types=['単勝'], stake='1000', payout=p) for i, (d, r, n, p) in enumerate([
    ('2026-12-01', 1, 'テンゲル賞', '5000'), ('2026-12-01', 2, 'テンゲル特別', '23400'), ('2026-12-02', 3, '', '0'), ('2026-12-03', 4, '', '1000'), ('2026-12-03', 5, '', '')])]
try:
    with sync_playwright() as p:
        br = p.chromium.launch()
        ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True, is_mobile=True)
        ctx.add_init_script(DATE_AT); ctx.add_init_script(FAKE); ctx.add_init_script(AGREE)
        ctx.expose_binding('__saveBackup', lambda s, t: None); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        pg.goto(APP); pg.wait_for_timeout(1500)
        for _ in range(40):
            g = pg.locator('#gate')
            if not g.count() or g.evaluate('e => e.hidden'): break
            try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
            except Exception: pass
            pg.wait_for_timeout(150)
        pg.wait_for_timeout(800)
        try: pg.evaluate("() => { const o = document.querySelector('#lgOv [data-lg=ok]'); if (o) o.click(); }")
        except Exception: pass

        print('■ ① 記録 → フレンドの 近況（前は いつも 0）')
        pg.evaluate("() => { window.__bevt = 0; document.addEventListener('tengel:bets', () => { window.__bevt++; }); }")
        pg.evaluate(f"() => TengelLocal.putBets({json.dumps(BETS, ensure_ascii=False)})"); pg.wait_for_timeout(1200)
        tb = pg.evaluate("() => ({ ready: window.TengelBets.ready(), n: window.TengelBets.rows().length, s: window.TengelBets.rows().map(r => r.s + ':' + r.pay), ev: window.__bevt })")
        print('   ', tb)
        check(tb['ready'] and tb['n'] == 5 and sorted(tb['s']) == sorted(['的中:5000', '的中:23400', '不的中:0', '的中:1000', '結果待ち:0']) and tb['ev'] >= 1,
              f'window.TengelBets：記録 5つ（的中 3・不的中 1・結果待ち 1）・記録が かわると tengel:bets（{tb["ev"]}回）')
        col = pg.evaluate("() => { const F = window.TengelFriend._t; return F.collect(); }")
        print('   ', {k: col.get(k) for k in ('rec', 'streak', 'pay')})
        check(col.get('rec') == {'reads': 5, 'hits': 3, 'dec': 4} and col.get('streak') == 2 and (col.get('pay') or {}).get('yen') == 23400 and '2R' in (col.get('pay') or {}).get('race', ''),
              f'自分の 近況：読み込み 5・的中 3（結果 4）・連続的中 2・高額的中 23,400円（12/1 2R）')
        pg.evaluate("() => { const S = window.TengelFriend._t.S; Object.keys(S.show).forEach(k => { S.show[k] = true; }); S.me.name = 'テンゲル'; }")
        ms = pg.evaluate("() => window.TengelFriend._t.mySnap()")
        check(ms.get('rec') == {'reads': 5, 'hits': 3, 'dec': 4} and ms.get('streak') == 2 and ms.get('pay', {}).get('yen') == 23400 and ms.get('sh') == ['pay', 'streak', 'rec', 'quest', 'farm', 'horse', 'oshi', 'fig'],
              f'フレンドに 送る 近況（全部 オン）：戦績・連続・高額的中・見せる 項目（sh）')
        # 結果を 入れる（結果待ち → 的中 50,000）→ 数え直し
        b5 = dict(BETS[4], payout='50000')
        pg.evaluate(f"() => TengelLocal.putBets([{json.dumps(b5, ensure_ascii=False)}])"); pg.wait_for_timeout(2000)
        col2 = pg.evaluate("() => window.TengelFriend._t.collect()")
        check(col2.get('rec') == {'reads': 5, 'hits': 4, 'dec': 5} and col2.get('streak') == 2 and (col2.get('pay') or {}).get('yen') == 50000,
              f'結果を 入れた（12/3 5R 的中 50,000）→ 数え直す：的中 4／結果 5・高額的中 50,000円（{col2.get("rec")}・{(col2.get("pay") or {}).get("yen")}）')

        print('■ ② フレンドの 画面：ランキングの あなた・まだ ない 項目・見せて いない 項目')
        F2 = {'v': 1, 'fid': 'f2222222222222222', 'name': 'マサマサちゃん', 'at': 1, 'sh': ['pay', 'streak', 'rec', 'farm'], 'streak': 0, 'rec': {'reads': 6, 'hits': 0, 'dec': 5}}
        F3 = {'v': 1, 'fid': 'f3333333333333333', 'name': 'ゆうき', 'at': 1, 'rec': {'reads': 2, 'hits': 1, 'dec': 1}}
        pg.evaluate(f"""() => {{ const T = window.TengelFriend._t; T.S.friends = [
            {{ fid: 'f2222222222222222', bk: 'd'.repeat(32), pk: 'e'.repeat(32), name: 'マサマサちゃん', at: 1, up: Date.now(), snap: {json.dumps(F2, ensure_ascii=False)} }},
            {{ fid: 'f3333333333333333', bk: 'f'.repeat(32), pk: 'a'.repeat(32), name: 'ゆうき', at: 1, up: Date.now(), snap: {json.dumps(F3, ensure_ascii=False)} }}]; }}""")
        pg.evaluate("() => window.TengelFriend.open()"); pg.wait_for_timeout(800)
        rk = pg.evaluate("() => [...document.querySelectorAll('#frOv .frrk li')].map(li => li.innerText.replace(/\\s+/g, ' '))")
        print('   ', rk)
        check(rk and 'テンゲル' in rk[0] and '50,000円' in rk[0], f'ランキング（高額的中）：1位 あなた 50,000円（前は 0円で 出なかった）')
        pg.locator('#frOv [data-fr=open][data-fid=f2222222222222222]').click(); pg.wait_for_timeout(400)
        det = pg.evaluate("() => { const d = document.querySelector('#frOv .frdet'); return d ? [...d.querySelectorAll('dt')].map(t => [t.innerText, t.nextElementSibling.innerText]) : []; }")
        dd = dict(det); print('   ', dd)
        check(dd.get('高額的中') == 'まだ的中がないよ' and dd.get('連続的中') == '0連続（最高記録）' and dd.get('戦績', '').startswith('読み込み 6・的中 0') and dd.get('牧場の名前') == 'まだないよ'
              and dd.get('決戦調査') == '見せていないよ' and dd.get('馬の名前') == '見せていないよ',
              '見せて いる のに まだ ない 項目は「まだないよ」（高額的中は「まだ的中がないよ」）・見せて いない 項目は「見せていないよ」（すきま なし）')
        pg.locator('#frOv .frdet').screenshot(path=os.path.join(SHOT, 'v271_frdet.png'))
        pg.locator('#frOv [data-fr=open][data-fid=f3333333333333333]').click(); pg.wait_for_timeout(400)
        det3 = dict(pg.evaluate("() => { const d = document.querySelector('#frOv .frdet'); return d ? [...d.querySelectorAll('dt')].map(t => [t.innerText, t.nextElementSibling.innerText]) : []; }"))
        check(det3.get('高額的中') == '見せていないよ' and det3.get('戦績', '').startswith('読み込み 2・的中 1'), f'前の 版の 近況（sh なし）は 前と 同じ「見せていないよ」')
        txt = pg.evaluate("() => document.querySelector('#frOv').innerText")
        sp = [m.group(0) for m in JPSP.finditer(txt)]
        check(not sp, f'フレンドの 画面の 文字：日本語の 間の スペース なし（{sp[:6]}）')

        print('■ ③ 名前の 禁止ワード')
        nm = pg.locator('#frName')
        nm.fill(NG_SAMPLES[0]); pg.wait_for_timeout(200)
        hint = pg.locator('#frNameHint').inner_text()
        pg.locator('#frOv [data-fr=name]').click(); pg.wait_for_timeout(400)
        me1 = pg.evaluate("() => window.TengelFriend._t.S.me.name")
        check(hint == 'この名前は使えないよ。他の名前にしてね' and me1 == 'テンゲル', f'まさちゃんの 1つ目：打つと「この名前は使えないよ。他の名前にしてね」・保存できない（{me1}）')
        nm.fill(NG_SAMPLES[1]); pg.locator('#frOv [data-fr=name]').click(); pg.wait_for_timeout(400)
        me2 = pg.evaluate("() => window.TengelFriend._t.S.me.name")
        check(me2 == 'テンゲル', f'まさちゃんの 2つ目も 保存できない（{me2}）')
        pg.locator('#frName').fill('ゴールド'); pg.locator('#frOv [data-fr=name]').click(); pg.wait_for_timeout(400)
        check(pg.evaluate("() => window.TengelFriend._t.S.me.name") == 'ゴールド', 'ふつうの 名前は 保存できる')
        # 前に 保存した 名前に 禁止ワード → 消して 知らせる・フレンドの 名前は「***」
        pg.evaluate(f"""() => {{ const T = window.TengelFriend._t; const o = JSON.parse(localStorage.getItem('tengel.friend')); o.me.name = {json.dumps(NG_SAMPLES[1], ensure_ascii=False)};
          o.friends[0].name = {json.dumps(NG_SAMPLES[0], ensure_ascii=False)}; localStorage.setItem('tengel.friend', JSON.stringify(o)); T.reload(); }}""")
        pg.wait_for_timeout(500)
        st2 = pg.evaluate("() => ({ me: window.TengelFriend._t.S.me.name, fr: window.TengelFriend._t.S.friends.map(f => f.name), hint: (document.querySelector('#frNameHint') || {}).innerText,"
                          " rows: [...document.querySelectorAll('#frOv .frrow b')].map(b => b.innerText) })")
        print('   ', st2)
        check(st2['me'] == '' and st2['hint'] == '前の名前は使えないので消したよ。新しい名前を入れてね' and st2['fr'][0] == '***' and '***' in st2['rows'],
              '前に 保存した 名前に 禁止ワード → 消して「前の名前は使えないので消したよ…」・フレンドの 名前は「***」')
        pg.locator('#frOv .frcard, #frOv .card').first.screenshot(path=os.path.join(SHOT, 'v271_frname.png'))
        check(not errs, f'ページの エラー なし（{errs[:2]}）')
        br.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)
print('FAILS', len(fails), fails)
sys.exit(1 if fails else 0)
