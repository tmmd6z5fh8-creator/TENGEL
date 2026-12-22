# 第4.318版のテスト：フレンドの決まり（審査 1.2）・プライバシーの 申告ファイル・審査へのメモ
#   python3 test_v318.py            SHOTS=<フォルダ> で 決まりの 窓の 写真（390×844・375×667）
#   まさちゃん 2026/12/22 19:12「本格的に販売の審査に出したい！」→ 姫の 提案（審査で 言われやすい 所 2つ）→ 19:32「作成して！」
#   ① フレンドの決まり：名前を はじめて 保存する とき・近くの人とフレンドになる とき・前から 名前が ある 人が フレンドの 画面を 開いた とき に 窓。
#      同意（S.rules）する までは 名前を 保存しない・近くの 人と やりとり しない・ネットの フレンドを 始めない・近況を 送らない・申請しない
#   ② PrivacyInfo.xcprivacy（UserDefaults の 理由 CA92.1・集める データ 3つ・トラッキング なし）を Resources へ（build_ios.py）
#   ③ 審査へのメモ（英語）：決まりへの 同意・通報は 24時間 以内・アカウントを 止める（4,000 バイト 以内）
import json, os, plistlib, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
sys.path.insert(0, W)
import srvsim
fails, errs = [], []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
fj, fn, fc = rd('friend/friend.js'), rd('friend/friend_net.js'), rd('friend/friend_core.js')
man, bi, st_js, run_sh = rd('manual/content_app.html'), rd('build_ios.py'), rd('ios/ci/selftest.js'), rd('ios/ci/run.sh')

print('■ ① コード')
check("rules: int(o.rules, 0, 99) || 0" in fc, 'friend_core.js：保存に「フレンドの決まり」に 同意した 版（rules）を のこす')
check('const RULES_V = 1;' in fj and 'function rulesOk() { return (S.rules | 0) >= RULES_V; }' in fj and fj.count("'人がいやな気持ちになる名前や近況") == 1
      and '一切ゆるしません' in fj and '通報は開発者が24時間以内に確かめて' in fj and '本名・住所・電話番号などは入れないでね' in fj,
      'friend.js：決まり（4つ：ひどい 名前や 近況は 使えない・一切 許さない・通報は 24時間 以内に 確かめて 消す／使えなくする・本名などは 入れない）')
check("if (!rulesOk()) { i.blur(); showRule('name'); return; }" in fj and "if (!rulesOk()) { showRule('add'); return; }" in fj
      and "if (S.me.name && !rulesOk()) showRule('');" in fj and 'id="frRule"' in fj and "if (P.rule) ruleAnswer(false);" in fj,
      'friend.js：名前の 保存・近くの 人と・前から 名前が ある 人が 開いた とき に 窓（Esc は やめる）')
check("rulesOk: () => rulesOk(), askRules:" in fj and "NET.startBtn()" in fj and 'data-fr="rules">フレンドの決まりを見る</button>' in fj,
      'friend.js：ネットの フレンドに 同意の しらべと 窓を わたす・知っておいてね に「フレンドの決まりを見る」')
check("const rulesOk = () => !H.rulesOk || H.rulesOk();" in fn and "if (!rulesOk()) return false;      // 第4.318版" in fn
      and "|| !S.me.name || !rulesOk() || N.busy" in fn and "if (!rulesOk()) { if (H.askRules) H.askRules('net'); return; }" in fn
      and "if (!N.avail || !s.on || N.syncing || !rulesOk()) return;" in fn and "if (!N.avail || !s.on || !rulesOk()) return null;" in fn
      and "if (!N.avail || !rulesOk()) return '';" in fn and "if ((a === 'send' || a === 'ok') && !rulesOk())" in fn and "startBtn: () => start('btn')" in fn,
      'friend_net.js：同意する までは 始めない（自分から・ボタン）・近況を 送らない・つながない（軽い／ぜんぶの 更新）・届いた 申請を 出さない・申請／受けるは 窓')
check('「フレンドの決まり」に同意すると、あなたのフレンドコードが出るよ' in fn and 'data-fr="rules">フレンドの決まりを読む</button>' in fn,
      'friend_net.js：名前は あるが 同意して いない とき「あなたのフレンドコード」の 所に「フレンドの決まりを読む」')
check('quit' in fn and 'async function quit()' in fn and fn[fn.index('async function quit()'):fn.index('// ---------- 見た目')].count('rulesOk') == 0
      and fn[fn.index('async function block('):fn.index('async function changeCode()')].count('rulesOk') == 0,
      'friend_net.js：やめる（サーバーの データを 消す）・ブロック・通報 は 同意して いなくても できる')
check('S.rules = 0;' in st_js and 'F.rulesBox = ' in st_js and 'F.rulesOk = TF._t.S.rules >= 1' in st_js and 'h.get("rulesBox") is True' in run_sh,
      'GitHub の Mac（selftest.js・run.sh）：前の 版から 来た 人と 同じ 形で 窓 → 同意 を ためす')
check('privacy manifest (release)' in run_sh and 'privacy manifest: ' in run_sh, 'run.sh：.app の いちばん 上に PrivacyInfo.xcprivacy（plist・理由・トラッキング）')

print('■ ② プライバシーの 申告ファイル')
pv = plistlib.load(open('ios/PrivacyInfo.xcprivacy', 'rb'))
api = pv.get('NSPrivacyAccessedAPITypes') or []
types = [(t.get('NSPrivacyCollectedDataType'), t.get('NSPrivacyCollectedDataTypeLinked'), t.get('NSPrivacyCollectedDataTypeTracking'), tuple(t.get('NSPrivacyCollectedDataTypePurposes') or [])) for t in pv.get('NSPrivacyCollectedDataTypes') or []]
check(pv.get('NSPrivacyTracking') is False and 'NSPrivacyTrackingDomains' not in pv, 'トラッキング なし（NSPrivacyTrackingDomains は 入れない：空でも あると エラーに なる ことが ある）')
check(api == [{'NSPrivacyAccessedAPIType': 'NSPrivacyAccessedAPICategoryUserDefaults', 'NSPrivacyAccessedAPITypeReasons': ['CA92.1']}], '理由が いる API：UserDefaults（CA92.1＝この アプリ だけの 保存）')
check(types == [(k, True, False, ('NSPrivacyCollectedDataTypePurposeAppFunctionality',)) for k in ('NSPrivacyCollectedDataTypeUserID', 'NSPrivacyCollectedDataTypeOtherUserContent', 'NSPrivacyCollectedDataTypeGameplayContent')],
      '集める データ：ユーザID・その他のユーザコンテンツ・ゲームプレイのコンテンツ（アプリの機能・関連付け あり・トラッキング なし＝App Store Connect の 答えと 同じ）')
sw = ''.join(rd(os.path.join('ios', 'Tengel.swiftpm', f)) for f in os.listdir(os.path.join('ios', 'Tengel.swiftpm')) if f.endswith('.swift'))
other = [w for w in ('systemUptime', 'mach_absolute_time', 'modificationDate', 'creationDate', 'volumeAvailableCapacity', 'SystemFreeSize', 'activeInputModes', 'attributesOfItem') if w in sw]
check('UserDefaults' in sw and not other, f'Swift で 使って いる 理由が いる API は UserDefaults だけ（ほか：{other}）')
check("shutil.copy(os.path.join(W, 'ios', 'PrivacyInfo.xcprivacy'), os.path.join(res, 'PrivacyInfo.xcprivacy'))" in bi and "assert 'privacyinfo.xcprivacy' not in names" in bi,
      'build_ios.py：Resources に 入れる（アプリの いちばん 上＝index.html と 同じ 場所）')

print('■ ③ 審査へのメモ・説明書・テーマの 字')
import importlib.util
spec = importlib.util.spec_from_file_location('l7', os.path.join('store', 'listing7.py')); L7 = importlib.util.module_from_spec(spec); spec.loader.exec_module(L7)
nb = len(L7.REVIEW_NOTES.encode('utf-8'))
check(nb <= 4000 and 'フレンドの決まり' in L7.REVIEW_NOTES and 'zero tolerance for objectionable names, status or abusive users' in L7.REVIEW_NOTES
      and 'we review reports within 24 hours, delete the content and disable the account' in L7.REVIEW_NOTES and 'Judging a race: 1,000' in L7.REVIEW_NOTES
      and '(no names shown)' in L7.REVIEW_NOTES, f'審査へのメモ（英語）：決まりへの 同意・通報は 24時間 以内に 消して アカウントを 止める（{nb}／4000 バイト）')
check('<b>フレンドの決まり</b>が出るよ' in man and '<span class="ui">決まりに同意する</span>を押すと保存されるよ' in man and '通報は開発者が24時間以内に確かめて' in man,
      '説明書（アプリ）：フレンドの決まり（はじめて 保存する とき・前から の 人は 次に 開いた とき・いつでも 見られる）')
sys.path.insert(0, os.path.join(W, 'kisekae'))
import build_fonts as BF
have = set(rd(os.path.join('ios', 'fonts', 'ks', 'chars_body.txt'))); need = set(BF.body_chars()) - have
check(not need, f'テーマの しぼった 字：決まりの 文は 今の 字 だけ（足りない 字 {len(need)}：{"".join(sorted(need))[:40]}）')
bad = [w for w in ('iPhone', 'まさちゃん', '姫に送', 'LINE') if w in fj[fj.index('function setCard()'):fj.index('function placeSet()')]]
check(not bad, f'設定の カードに 出さない 言葉なし（{bad}）')

# ---------- アプリの 形で 動かす ----------
SRV = os.path.join(W, 'srv_v318'); PORT = 8918; APP = f'http://localhost:{PORT}/APP/'
SHOT = os.environ.get('SHOTS') or ''
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
env0 = {k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(env0, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); page = open(pth, encoding='utf8').read()
assert "window.__NATIVE = location.protocol === 'tengel:';" in page
open(pth, 'w', encoding='utf8').write(page.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
mh = rd(os.path.join(SRV, 'APP', 'manual.html'))
check('<b>フレンドの決まり</b>が出るよ' in mh and 'フレンドの決まりを見る' in mh, 'アプリの 説明書（manual.html）にも 入る')

FAKE = re.search(r'\nFAKE = """(.*?)"""', rd('test_native.py'), re.S).group(1)
FRSIM = re.search(r'\nFRSIM = r"""(.*?)"""', rd('test_v260.py'), re.S).group(1)
FRSIM = re.sub(r'// 第4\.318版 AGREE：.*?// 第4\.318版 AGREE ここまで', '', FRSIM, flags=re.S)      # ここでは 同意ずみに しない
assert 'AGREE' not in FRSIM
SRVSIM = re.search(r'\nSRVSIM = r"""(.*?)"""', rd('test_v262.py'), re.S).group(1)
GATE_GONE = "() => { const g = document.querySelector('#gate'); return !g || g.hidden || getComputedStyle(g).display === 'none'; }"
ST = srvsim.STORE
BOX = """() => { const a = document.querySelector('#frOv #frRule'); if (!a) return null; const b = a.querySelector('.frbox');
  return { shown: !a.hidden, li: a.querySelectorAll('li').length, t: a.innerText, ok: !!a.querySelector('[data-fr=rulesok]'), no: (a.querySelector('[data-fr=rulesno]') || {}).textContent || '',
    focus: document.activeElement ? document.activeElement.getAttribute('data-fr') || '' : '', role: b ? b.getAttribute('role') : '', modal: b ? b.getAttribute('aria-modal') : '',
    fit: b ? (() => { const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1; })() : false }; }"""
TOAST = "() => { const t = document.querySelector('#frOv .frtoast'); return t && !t.hidden ? t.textContent : ''; }"
S_ = lambda pg: pg.evaluate("() => window.TengelFriend._t.S")
NETS = lambda pg: pg.evaluate("() => window.TengelFriend._t.S.net")


def boot(pg):
    pg.goto(APP); pg.wait_for_timeout(1500)
    if pg.locator('#gateGo').count(): pg.click('#gateGo'); pg.wait_for_timeout(700)
    pg.wait_for_function(GATE_GONE, timeout=10000); pg.wait_for_timeout(600)
    try: pg.evaluate("() => { const o = document.querySelector('#lgOv [data-lg=ok]'); if (o) o.click(); }")
    except Exception: pass
    pg.wait_for_function("() => window.TengelFriend && document.querySelector('#frBtn') && document.querySelector('#setFriend')", timeout=10000)


def until(pg, js, ms=6000):
    try:
        pg.wait_for_function(js, timeout=ms); return True
    except Exception:
        return False


def ctx(br, w=390, h=844, dpr=1):
    c = br.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True, is_mobile=True)
    c.add_init_script(FAKE); c.add_init_script(FRSIM); c.add_init_script(SRVSIM)
    pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); boot(pg)
    return c, pg


srv = srvsim.serve(SRV, PORT); time.sleep(0.4)
try:
    with sync_playwright() as p:
        br = p.chromium.launch()
        print('■ ④ はじめての 人：名前を 保存 → 決まりの 窓 → やめる（保存しない）→ もう一度 → 同意 → 保存・フレンドコード')
        cA, A = ctx(br, 390, 844, 2)
        A.click('#frBtn'); A.wait_for_timeout(400)
        b0 = A.evaluate(BOX)
        check(b0 and not b0['shown'] and S_(A)['rules'] == 0 and not ST.users, '名前が ない とき：窓は 出ない・サーバーにも つながない')
        A.fill('#frName', 'あきら'); A.click('#frOv [data-fr=name]'); A.wait_for_timeout(300)
        b1 = A.evaluate(BOX); s1 = S_(A)
        print('   ', {k: b1[k] for k in ('shown', 'li', 'ok', 'no', 'focus', 'role', 'modal', 'fit')})
        check(b1['shown'] and b1['li'] == 4 and b1['ok'] and b1['no'] == 'やめる' and b1['focus'] == 'rulesok' and b1['role'] == 'alertdialog' and b1['modal'] == 'true' and b1['fit']
              and 'フレンドの決まり' in b1['t'] and '一切ゆるしません' in b1['t'] and '24時間以内' in b1['t'] and '読んで同意してね' in b1['t'],
              '「保存」→ フレンドの決まりの 窓（4つ・決まりに同意する に フォーカス・画面の 中に おさまる）')
        check(s1['me']['name'] == '' and s1['rules'] == 0 and not ST.users and A.evaluate("() => document.querySelector('#frName').value") == 'あきら',
              '同意する 前は 名前を 保存しない・サーバーに つながない（打った 名前は のこる）')
        if SHOT:
            os.makedirs(SHOT, exist_ok=True); A.screenshot(path=os.path.join(SHOT, 'v318_rule_390.png'))
        A.click('#frRule [data-fr=rulesno]'); A.wait_for_timeout(250)
        check(not A.evaluate(BOX)['shown'] and S_(A)['me']['name'] == '' and A.evaluate(TOAST) == '決まりに同意すると、名前を保存できるよ', '「やめる」→ 窓を 閉じる・保存しない・「決まりに同意すると、名前を保存できるよ」')
        A.click('#frOv [data-fr=name]'); A.wait_for_timeout(250)
        check(A.evaluate(BOX)['shown'], 'もう一度「保存」→ また 窓')
        A.keyboard.press('Escape'); A.wait_for_timeout(250)
        check(not A.evaluate(BOX)['shown'] and A.evaluate("() => !!document.querySelector('#frOv')") and S_(A)['me']['name'] == '', 'Esc → 窓だけ 閉じる（フレンドの 画面は 開いた まま・保存しない）')
        A.press('#frName', 'Enter'); A.wait_for_timeout(250)
        check(A.evaluate(BOX)['shown'], '名前の 欄で Enter → 窓')
        A.click('#frRule [data-fr=rulesok]'); A.wait_for_timeout(300)
        s2 = S_(A)
        check(not A.evaluate(BOX)['shown'] and s2['rules'] == 1 and s2['me']['name'] == 'あきら' and A.evaluate(TOAST) == '✓ 名前を保存したよ'
              and json.loads(A.evaluate("() => localStorage.getItem('tengel.friend')"))['rules'] == 1, '「決まりに同意する」→ 同意（保存にも のこる）・名前を 保存')
        ok = until(A, "() => { const n = window.TengelFriend._t.S.net; return n.on && n.code && n.upH && document.querySelector('#frMyCode').textContent.length === 9; }", 10000)
        na = NETS(A)
        check(ok and ('pub/' + na['u']) in ST.docs and not A.evaluate("() => document.querySelector('#frCode').disabled"), '同意 → ネットの フレンドが 自分から 始まる（あなたの フレンドコード・近況を 送る・探す 欄が 使える）')

        print('■ ⑤ 同意ずみ：知っておいてね の「フレンドの決まりを見る」')
        A.click('#frOv .frnote [data-fr=rules]'); A.wait_for_timeout(250)
        b3 = A.evaluate(BOX)
        check(b3['shown'] and not b3['ok'] and b3['no'] == '閉じる' and b3['focus'] == 'rulesno' and '同意ずみだよ' in b3['t'] and b3['li'] == 4, '同意ずみ：「閉じる」だけ（同意ずみだよ）')
        A.click('#frRule [data-fr=rulesno]'); A.wait_for_timeout(200)
        check(not A.evaluate(BOX)['shown'] and A.evaluate(TOAST) != '決まりに同意すると、フレンドの機能を使えるよ', '「閉じる」→ 閉じる（同意ずみ なので 知らせは 出さない）')

        print('■ ⑥ 前から 名前が ある 人（この 版より 前に 保存した・同意 まだ）：アプリを 開く → つながない → フレンドの 画面で 窓')
        A.click('#frOv [data-fr=close]'); A.wait_for_timeout(200)
        A.evaluate("() => { const S = window.TengelFriend._t.S; S.rules = 0; localStorage.setItem('tengel.friend', JSON.stringify(S)); }")
        A.evaluate("() => { const S = window.TengelFriend._t.S; return S.net.on; }")
        n0 = len(ST.log)
        boot(A); A.wait_for_timeout(4500)      # 開いた とき：同意して いれば 2.5秒 後に 軽い 更新（近況・申請）
        n1 = len(ST.log)
        check(S_(A)['rules'] == 0 and S_(A)['me']['name'] == 'あきら' and NETS(A)['on'] and n1 == n0, f'同意 まだ：アプリを 開いても サーバーに 書かない・読まない（{n1 - n0}件）')
        A.click('#frBtn'); A.wait_for_timeout(500)
        b4 = A.evaluate(BOX)
        me4 = A.evaluate("() => { const m = document.querySelector('#frNet'); return { t: m ? m.innerText : '', code: !!document.querySelector('#frMyCode'), send: (document.querySelector('[data-fn=send]') || {}).disabled, inp: (document.querySelector('#frCode') || {}).disabled, req: !!document.querySelector('#frReq') }; }")
        check(b4['shown'] and b4['ok'] and b4['focus'] == 'rulesok', '前から 名前が ある 人：フレンドの 画面を 開くと 窓')
        check('フレンドの決まりを読む' in me4['t'] and '同意すると、あなたのフレンドコードが出るよ' in me4['t'] and not me4['code'] and me4['send'] is True and me4['inp'] is True and not me4['req'] and len(ST.log) == n1,
              '後ろの 画面：フレンドコードの 所は「フレンドの決まりを読む」・探す 欄と 申請は 使えない・届いた 申請は 出さない・まだ つながない')
        A.click('#frRule [data-fr=rulesno]'); A.wait_for_timeout(250)
        check(A.evaluate(TOAST) == '決まりに同意すると、フレンドの機能を使えるよ' and len(ST.log) == n1, '「やめる」→「決まりに同意すると、フレンドの機能を使えるよ」・つながない')
        A.click('#frNet [data-fr=rules]'); A.wait_for_timeout(250)
        check(A.evaluate(BOX)['shown'], '「フレンドの決まりを読む」→ 窓')
        A.click('#frRule [data-fr=rulesok]'); A.wait_for_timeout(300)
        ok = until(A, "() => { const n = window.TengelFriend._t.S.net; return n.on && !!document.querySelector('#frMyCode') && document.querySelector('#frMyCode').textContent.length === 9; }", 10000)
        A.wait_for_timeout(3500)
        wrote = [x for x in ST.log[n1:] if x[3] and x[1] in ('create', 'update')]
        check(ok and S_(A)['rules'] == 1, '同意 → フレンドコードが 出る')
        check(len(ST.log) > n1, f'同意 → また つながる（サーバーの 記録 {len(ST.log) - n1}件・書いた {len(wrote)}件）')
        cA.close()

        print('■ ⑦ 近くの人とフレンドになる（名前は あるが 同意 まだ）')
        cB, B = ctx(br)
        B.evaluate("() => { const S = window.TengelFriend._t.S; S.me.name = 'ゆうき'; S.rules = 0; S.net.stop = true; localStorage.setItem('tengel.friend', JSON.stringify(S)); }")
        boot(B); B.click('#frBtn'); B.wait_for_timeout(400)
        check(B.evaluate(BOX)['shown'], '開いた とき 窓')
        B.click('#frRule [data-fr=rulesno]'); B.wait_for_timeout(200)
        B.click('#frOv [data-fr=more]'); B.wait_for_timeout(200)
        B.click('#frOv [data-fr=add]'); B.wait_for_timeout(300)
        look0 = B.evaluate("() => window.TengelFriend._t.P.look")
        check(B.evaluate(BOX)['shown'] and not look0 and B.evaluate("() => window.TengelFriend._t.P.rule.next") == 'add', '「近くの人とフレンドになる」→ 窓（まだ 近くを さがさない）')
        B.click('#frRule [data-fr=rulesok]'); B.wait_for_timeout(400)
        check(B.evaluate("() => window.TengelFriend._t.P.look") and S_(B)['rules'] == 1 and B.evaluate("() => !!document.querySelector('#frAdd')"), '同意 → 近くの 人を さがす（続けて 始まる）')
        B.click('#frOv [data-fr=addoff]'); B.wait_for_timeout(200)
        cB.close()

        print('■ ⑧ やめた 人（stop）・同意 まだ：「また始める」は 同意して から')
        cC, C = ctx(br, 375, 667, 2)
        C.evaluate("() => { const S = window.TengelFriend._t.S; S.me.name = 'みき'; S.rules = 0; S.net.stop = true; localStorage.setItem('tengel.friend', JSON.stringify(S)); }")
        boot(C); C.click('#frBtn'); C.wait_for_timeout(400)
        b5 = C.evaluate(BOX)
        check(b5['shown'] and b5['fit'], '375×667（小さい 画面）でも 窓が 画面の 中に おさまる')
        if SHOT: C.screenshot(path=os.path.join(SHOT, 'v318_rule_375.png'))
        C.click('#frRule [data-fr=rulesno]'); C.wait_for_timeout(200)
        C.evaluate("() => window.TengelFriend._t.net.startBtn()"); C.wait_for_timeout(300)
        check(C.evaluate(BOX)['shown'] and C.evaluate("() => window.TengelFriend._t.P.rule.next") == 'net' and not NETS(C)['on'], '同意 まだ で 始めようと すると 窓（まだ 始めない）')
        C.click('#frRule [data-fr=rulesok]'); C.wait_for_timeout(300)
        ok = until(C, "() => { const n = window.TengelFriend._t.S.net; return n.on && n.code && !n.stop; }", 10000)
        check(ok and S_(C)['rules'] == 1, '同意 → 続けて ネットの フレンドを 始める（また始める）')
        cC.close()
        br.close()
finally:
    srv.shutdown()
    shutil.rmtree(SRV, ignore_errors=True)

check(not errs, f'ページの エラー なし（{errs[:2]}）')
print()
print('NG' if fails else 'ぜんぶ OK', f'（{len(fails)} NG）' if fails else '')
sys.exit(1 if fails else 0)
