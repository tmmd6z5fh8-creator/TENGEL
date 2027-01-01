# 第4.272版のテスト：買い目の 予約の 画面・自動の 締切・お世話の 確率・フレンドの 画面（コードと 探す 欄・申請・思い出フィギュアの ページ）
#   python3 test_v272.py
#   まさちゃん 2026/12/07
#   ・01:42「フレンドの申請の仕方が分かりにくい！…最初からフレンドコード表示して、検索のところも表示しててほしい！やることは名前を決めること、友達の申請を受けるか、
#     コードで検索して申請する、申請きたら受けるか拒否するか、くらい簡単にして！あとフレンドの思い出フィギュアは、…思い出フィギュアって項目をタップしたらページで分けて、1ページ最大10個まで表示するようにして！」
#   ・01:47「一枚目の赤四角の中の当選確率それぞれ100増やして、当たりにくくして！」
#   ・02:42「出走時間の1分後を超えたら締め切りレースになるようにしてほしい！買い目の変更も出走時間の1分後まで」
#   ・03:01「一枚目、赤四角のところにも買い目を予約の項目配置して！そこタップすると、第一なら第一が表示されて予約が始まるようにして！ 二枚目、買い目じゃなくて、買い目を追加、に変えて！
#     三枚目、買い目一つ一つに編集を完了、のボタンを配置して！完了した後も編集はできるようにね！(時間内であれば) 四枚目、編集が完了しているか、未完了かパッと見たら分かるようにして！」
#   ・09:50「的中演出の発動条件など、超超大穴と超超超大穴が追加されたことで見直しが必要なところがないか確認して！超大穴が条件の中に入っている場合、超大穴以上ってことね！」
#     → 的中演出（fx.js）・穴決着と 1着超大穴（engine.js）・番号の 一覧の 非表示（src.html）・説明書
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
src, tca, tcg, tct = rd('src.html'), rd('tc/tc_app.js'), rd('tc/tc_guide.js'), rd('tc/tc_test.js')
fj, fn, fc = rd('friend/friend.js'), rd('friend/friend_net.js'), rd('friend/friend_core.js')
man, at = rd('manual/content_app.html'), rd('app_target.py')

print('■ コード')
check('function zrsvOk(J) {' in src and 'function rsvZoneGo(J, t, i) {' in src and 'function rlFocus(i, always) {' in src and 'const rlTodo = (J, d) =>' in src
      and "data-zrsv=\"${i}\"" in src and '<span>買い目を予約</span></button>' in src and '<div class="zhead">${zf}${zrsvBtn(ty, i, z, on)}</div>' in src and 'on = zok && zoneReserved(J, ty, i);' in src and "$('#result').addEventListener('click', e => {" in src,
      'src.html：判定の ゾーンの 左の「買い目を予約」（押すと 下の「買い目を追加」で その 推奨の 行を 開く）')
check("let h = '<h2>買い目を追加</h2>'; const H_SEE = '<h2>買い目</h2>';" in src and '<h2>買い目を追加</h2><p class="small muted" style="margin:0">判定が出たら' in src
      and "h = H_SEE; const done = rs.state === 'done'" in src and src.count("card.innerHTML = H_SEE + `") == 2,
      'src.html：見出しは「買い目を追加」（予約ずみ・結果を 記録ずみ・締切済み・諦めたは「買い目」）')
check('data-k=\\"rldone\\"' in src or 'data-k="rldone"' in src, 'src.html：行の 下に「編集を完了」')
check("const fin = !!l.fin && pts > 0;" in src and "${fin ? ' fin' : ' todo'}" in src and "<span class=\"rlst\">${open ? '編集中' : fin ? RL_CHK + '完了' : '未完了'}</span>" in src
      and '.rline.fin::before{background:var(--ok)}' in src and '.rline::before{content:' in src,
      'src.html：行の 札（完了・未完了・編集中）と 左の 色')
check(src.count('l.fin = false;') == 3 and "l.fin = true; d.open = -1; redraw(); rlFocus(li, false);" in src and '.map(l => Object.assign(l, { fin: true }))' in src
      and "if (tplOf(J, l) && lineBets(J, l).length) l.fin = true; }); d.open = -1;" in src,
      'src.html：馬・推奨を かえると 未完了・編集を 完了で 完了・予約した 行（選び直し）と お任せの 行は 完了')
check("const todo = rlTodo(J, d);\n    if (todo.length) {" in src and '「編集を完了」していない行があるよ' in src and '<p class="rltodo">未完了の行：' in src,
      'src.html：未完了の 行が あると 予約 しない（その 行を 開いて 知らせる）・ボタンの 上に 未完了の 行')
check('function lateTick() {' in src and 'setInterval(lateTick, 15000)' in src and "document.addEventListener('visibilitychange', () => { if (!document.hidden) lateTick(); })" in src,
      'src.html：発走の 1分後を すぎたら 押さなくても 締切済みに（15秒ごと・アプリに もどった とき）')
#   第4.280版（まさちゃん 12/12 08:24：もう 1回 ＋100）：いつもの 表は ルーレット 1/475・1/595・1/749・チケット 1/970・ポイント特化ゾーン 1/1069。
#     第4.272版の 数（1/375・1/495・1/649・1/870・1/969）は 高確ゾーンの 間の 表（PRIZES_HIGH）と 幻の馬・神様馬の 表（ZONE.d0）に のこる
check('const ZONE = { d: 1069, d0: 969, start: 1000, add: 2000, rate: 0.6, max: 12 };' in tca and "[1 / 970, { k: 'tk' }], [1 / 749, { k: 'rt', tier: 'kamisama' }], [1 / 669, { k: 'ct' }], [1 / 595, { k: 'rt', tier: 'maboroshi' }], [1 / 475, { k: 'rt', tier: 'normal' }]," in tca
      and "[1 / 870, { k: 'tk' }], [1 / 649, { k: 'rt', tier: 'kamisama' }], [1 / 495, { k: 'rt', tier: 'maboroshi' }], [1 / 375, { k: 'rt', tier: 'normal' }]]" in tca
      and '1 / 869' not in tca and '1 / 275' not in tca and 'const RTD = [475, 595, 749], TKD = 970, CTD = 669, RTD0 = [375, 495, 649], TKD0 = 870, HX = 4;' in tcg and 'const ZONE = { d: 1069, d0: 969,' in tcg and '1/1069で入るよ' in tct,
      'トレーニングセンター：お世話の 抽選（説明書の 赤い 四角）の 分母：第4.272版 ＋100 → 第4.280版 もう ＋100（ルーレット 1/475・1/595・1/749・チケット 1/970・ポイント特化ゾーン 1/1069）・高確ゾーンの 間は 第4.272版の 数')
check('function auto() {' in fn and "start('auto')" in fn and 'あなたのフレンドコード' in fn and '友達のフレンドコードで探す' in fn and '>受ける</button>' in fn and '>ことわる</button>' in fn
      and 'この人をブロックする' in fn and 'ネットのフレンドをまた始める' in fn and 'ネットのフレンドを始める</button>' not in fn and "S.net = C.normNet({ stop: true });" in fn,
      'friend_net.js：名前が あれば 自分から 始める（ボタンなし）・あなたの フレンドコード・友達の コードで 探す・受ける／ことわる・やめた 後は「また始める」')
check("stop: o.stop === true" in fc, 'friend_core.js：やめた しるし（stop）')
check('const FIG_PER = 10;' in fj and 'data-fr="figs"' in fj and 'data-fr="figp"' in fj and "if (NET) { NET.changed(); NET.auto(); }" in fj and 'id="frMore"' in fj and '近くの人とフレンドになる' in fj,
      'friend.js：思い出フィギュアは 押すと ページ（1ページ 10体）・名前を 保存したら コードを 作る・その他（近くの 人と など）')
check('名前を決めると、あなたの<b>フレンドコード</b>が出るよ' in man and '<b>1ページ10体</b>ずつ出るよ' in man and 'ネットのフレンドを始める' not in man
      and '推奨（第1・第2…）の見出しの右の<span class="ui">買い目を予約</span>を押すと' in man and '<h3>買い目を追加（判定の下）</h3>' in man and '行の下の<span class="ui">編集を完了</span>を押す' in man,
      '説明書（アプリ）：フレンド（名前 → コード → 探す → 受ける）・思い出フィギュアの ページ・ゾーンの「買い目を予約」・「買い目を追加」・「編集を完了」')
fx_, eng = rd('fx.js'), rd('engine.js')
check('const SUPER = 10;' in fx_ and 'if (r >= SUPER) sp.push({ no: +no, rank: r });' in fx_ and "const SUPER_ZONES = [['超超超大穴', 16], ['超超大穴', 13], ['超大穴', 10]];" in fx_
      and 'function superTags(supers, n) {' in fx_ and '.fxs .rb .zrib{flex-wrap:wrap;row-gap:4px}' in fx_ and 'SUPER[0]' not in fx_,
      '第4.272版 fx.js：的中演出の 条件の 超大穴＝超大穴 以上（10番人気〜）・帯の 札は ゾーンの 名前・長い 帯は かたまりの 間で 2行に')
check("const ana = has12 && (OVER(z1, '大穴') || OVER(z2, '大穴'));" in eng and "sup1: OVER(z1, '超大穴')," in eng and 'const OVER = (z, z0) =>' in eng,
      '第4.272版 engine.js：穴決着（穴絡み）＝1・2着に 大穴 以上・1着超大穴＝1着が 超大穴 以上')
check("const HID_ = '買い目に使わないため非表示';" in src and "const defUse = (k, z) =>" in src and 'const zxHid = (J, z) =>' in src and src.count('!zxHid(J, z)') == 1,
      '第4.272版 src.html：超超大穴・超超超大穴は 超大穴が 非表示の 区分（A層・B層・序盤R・第1段階）で 同じく 非表示（第4.273版から 画面は うすい 字で 番号・全文コピーは 札だけ）')
check('<b>超大穴以上</b>（単勝10番人気以降：超大穴・超超大穴・超超超大穴）' in man and '13番人気より下の馬も数えないよ' not in man
      and (('「超大穴」は、超大穴以上（10番人気以降）のことだよ' in man and '1着か2着に、大穴以上（大穴・超大穴・超超大穴・超超超大穴）が入ったレース' in man and '<dt>記号A〜R</dt>' in man) or '<!--@glossary-->' not in man),      # 第4.291版：用語集は content_app.html（アプリの 中身）に
      '第4.272版 説明書（アプリ）：ど的中は 超大穴 以上・用語（ゾーン・記号A〜R・穴絡み）')
# 第4.272版（10:10）：説明書の 見直し・アプリの 言い方
bm, sa, pu, bx = rd('manual/build_manual.py'), rd('manual/tools/shots_app.py'), rd('points_ui.js'), rd('rboard.js')
check('<!--@win5-->' in man and 'の<span class="ui alt">レースを入れる</span>を押すと、WIN5のページの上に入力の欄が出るよ' in man and '<span class="ui">入力を終える</span>で戻る' in man
      and '<b>レースを直す・外す</b>' in man and '判定画面で入れる' not in man and '判定画面で直す' not in man,
      '説明書（アプリ）：単勝5連勝の 組み立て方は 単勝5連勝の ページで 入れる（レースを入れる・入力を終える・レースを直す・外す）')
check('前にあった壁紙' not in man and '光の輪の芝コース' not in man and '少しずつ増える' not in man and '5連の予想' not in man
      and 'フレンド（フレンドの一覧・フレンドコード）も、ファイルにも自動バックアップにも入らないよ' in man and '・フレンドは端末ごとなので' in man
      and '記録タブの「予約レース」からそのレースを開いて、着順を3着まで入れて' in man and '<b>ネットのフレンド</b>と<b>通信対戦</b>（TENGERカードバトル・馬バトル）を使うときだけ' in man,
      '説明書（アプリ）：もう ない 壁紙・前の 版の ど的中の わく・「絵は 増える」を 外した・フレンドは バックアップに 入らない・「結果待ち」の 直し方・サーバーを 通すもの')
check("d='名前・フレンドコード・申請・ランキング・見せる項目・近くの人と'" in bm and "'pick': {'d': '券種を選ぶ・「買い目を予約」・券種の行で馬を選んで「編集を完了」'" in bm
      and "'record': {'d': '買い目の予約・結果を決める・金額・着順'" in bm, '説明書の 目次の 説明（フレンド・買う馬を選ぶ・結果と収支を記録する）')
check("('単勝5連勝の' + READ_WHAT(race))" in pu and "'同じ単勝5連勝の読み込みなので0Pだよ'" in src and '読み直し（0P）と単勝5連勝の読み込みは数えないよ' in bx
      and "'5連の予想の'" not in pu and "'${esc(zName(n))}では${pv.n}走。'" in at and "'マザーデータにあるこのレース自身は外して" in at,
      'アプリの 言い方：「5連の予想」→ 単勝5連勝（ポイントの 履歴・読み込みの 一言・結果ボードカスタム）・「基盤データ」→ マザーデータの 名前（アプリ）')
dims = json.load(open('manual/dims_app.json', encoding='utf8'))
check("SHOT_NOW = os.environ.get('SHOT_NOW', '2026-11-14T08:30:00Z')" in sa and 'ctx.add_init_script(CLOCK)' in sa and "m.innerText.includes('判定へ')" in sa and dims['bottom_bars']['h'] > 150,
      f'説明書の 写真：時計は 架空の レースの 日・下の バーは 判定の 帯から（{dims["bottom_bars"]}）')
# 穴決着・1着超大穴（engine.js の derive）・テンゲルデータ（大井 280行）の 数は 第4.271版と 同じ
OLDE = os.path.join(W, 't4', 'engine_v271.js'); os.makedirs(os.path.dirname(OLDE), exist_ok=True)
open(OLDE, 'w', encoding='utf8').write(subprocess.run(['git', '-C', os.path.dirname(W), 'show', '97f8a41b:source/engine.js'], capture_output=True, text=True, check=True).stdout)
ENODE = r"""
const fs = require('fs'), A = require(process.argv[1]), B = require('./engine.js');
const base = { date: '2026-10-10', venue: '大井', r: 9, baba: '良', dist: 1600, surface: 'ダ', n: 18, tan1: 3.0, s1: 250.0, p3: 3, cnt: 1 };
const d = (p1, p2) => { const x = B.derive(Object.assign({}, base, { id: 'x' + p1 + '-' + p2, p1, p2 })); return [x.z1, x.z2, x.ana, x.sup1]; };
const lines = fs.readFileSync('hist.csv', 'utf8').trim().split('\n').slice(1);
const d0 = s => new Date(Date.UTC(1899, 11, 30) + s * 86400000).toISOString().slice(0, 10);
const recs = lines.map(l => { const f = l.split(','); const [serial, r, baba, dist, n, tan1, s1, p1, p2, p3, cnt] = f;
  return { id: d0(+serial) + '-' + r, date: d0(+serial), venue: '大井', r: +r, baba, dist: +dist, surface: 'ダ', n: +n, tan1: +tan1, s1: +s1, p1: +p1 || null, p2: +p2 || null, p3: +p3 || null, cnt: cnt === '' ? 1 : +cnt }; });
const pick = T => { const D = recs.map(T.derive), S = T.stats(D); return JSON.stringify({ per: D.map(x => [x.ana, x.sup1]), layer: S.layer, c20: S.c20, k: T.KEYS.map(k => S.k[k].ana) }); };
console.log(JSON.stringify({ d: [d(1, 13), d(14, 2), d(16, 17), d(8, 1), d(11, 1), d(1, 5), d(19, 1)], same: pick(A) === pick(B), n: recs.length }));
"""
eo = json.loads(subprocess.run(['node', '-e', ENODE, OLDE], capture_output=True, text=True, check=True).stdout)
check(eo['d'] == [['人気', '超超大穴', True, False], ['超超大穴', '人気', True, True], ['超超超大穴', '超超超大穴', True, True], ['大穴', '人気', True, False], ['超大穴', '人気', True, True],
                 ['人気', '中穴', False, False], ['対象外', '人気', True, True]],
      f'穴決着（1・2着に 大穴 以上）・1着超大穴（1着が 超大穴 以上）：人気→13番人気・14→2・16→17・8→1・11→1・1→5・19→1（{eo["d"]}）')
check(eo['same'] and eo['n'] >= 280, f'テンゲルデータ（大井 {eo["n"]}行）：穴決着・1着超大穴・層／区分ごとの 数は 第4.271版と 同じ（1・2着が 13番人気より 下の レースが ない）')
sys.path.insert(0, 'legal'); import build_legal as BL
LG = json.load(open('legal/legal.json', encoding='utf8'))
pa = BL.privacy(LG, 'app')
check(re.fullmatch(r'2026年12月([7-9]|[12]\d|3[01])日|20(2[7-9]|[3-9]\d)年\d{1,2}月\d{1,2}日', LG['revised']) and 'フレンドに見せる名前を保存したとき（名前を保存していれば、フレンドの画面を開いたとき）に、フレンドコードを作るため' in pa
      and '「ネットのフレンドをまた始める」を押すまでサーバーにはつなぎません' in pa and '「ネットのフレンドを始める」を押したときだけ' not in pa and ('改定：' + LG['revised']) in pa,      # 第4.280版：改定 12月12日（ウルトラパック）
      'プライバシーポリシー（アプリ版）：ネットのフレンドは 名前を 保存した ときに つなぐ・やめた 後は「また始める」まで つながない・改定 ' + LG['revised'])
sys.path.insert(0, 'kisekae'); import build_fonts as BF
have = set(open(os.path.join('ios', 'fonts', 'ks', 'chars_body.txt'), encoding='utf8').read()); need = set(BF.body_chars()) - have
check(not need, f'テーマの しぼった 字：新しい 字も 入る（足りない 字 {len(need)}：{"".join(sorted(need))[:40]}）')

# ---------- アプリの 形で 動かす ----------
SRV = os.path.join(W, 'srv_v272'); PORT = 8872; APP = f'http://localhost:{PORT}/APP/'
SHOT = os.environ.get('SHOTS') or SRV
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
env0 = {k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(env0, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); page = open(pth, encoding='utf8').read()
assert "window.__NATIVE = location.protocol === 'tengel:';" in page
open(pth, 'w', encoding='utf8').write(page.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
mh = open(os.path.join(SRV, 'APP', 'manual.html'), encoding='utf8').read()
check('第1・第2…の順。馬単の矢印は1着→2着。右の「買い目を予約」を押すと、下の「買い目を追加」でその推奨の行が開くよ' in mh and '下の「買い目を追加」のカード' in mh and '<b>1ページ10体</b>' in mh,
      'アプリの 説明書：判定の 見方（ゾーンの「買い目を予約」）・フレンド')
check('レースを入れる</span>を押すと、単勝5連勝のページの上に入力の欄が出るよ' in mh and 'WIN5' not in mh and '5連の予想' not in mh and '前にあった壁紙' not in mh
      and (('<dt>記号A〜R</dt>' in mh and '大穴以上（大穴・超大穴・超超大穴・超超超大穴）が入ったレース' in mh and '（判定＋着順・手で入れた・まとめてデータを作成で入れた）' in mh) or 'id="s-glossary"' not in mh)
      and '<b>レース名・発走時刻</b>（任意）は、画像から読めたら入るよ' in mh and '超大穴以上</b>（単勝10番人気以降：超大穴・超超大穴・超超超大穴）' in mh,
      'アプリの 説明書：単勝5連勝の 組み立て方・用語（記号A〜R・穴絡み・自分で入力）・レース名と 発走時刻・ど的中は 超大穴 以上')
ap = page
check('同じ単勝5連勝の読み込みなので0Pだよ' in ap and '同じ5連の予想' not in ap and 'この区分の合計（${esc(zName(n))} ${pv.n}走）' in ap and '基盤データでは' not in ap
      and 'マザーデータにあるこのレース自身は外して' in ap, 'アプリの index.html：単勝5連勝の 読み込み・買い目編集の 数は マザーデータの 名前')
tcb = open(os.path.join(SRV, 'APP', 'tc_bundle.js'), encoding='utf8').read()
check('d: 1069, d0: 969' in tcb and '1 / 475' in tcb and '1 / 970' in tcb and '1 / 669' in tcb and '1 / 275' not in tcb, 'アプリの tc_bundle.js：新しい 確率（第4.280版）')

NT = rd('test_native.py'); T33 = rd('test_v233.py')
FAKE = re.search(r'\nFAKE = """(.*?)"""', NT, re.S).group(1)
from test_oldz import OLDZ      # 第4.321版：前の 初期の 買い目を 入れて、前と 同じ 形で 見る
_ns = {}; exec(re.search(r'^FORM = .*?\n(?=DATE_AT)', T33, re.M | re.S).group(0), _ns); FORM = _ns['FORM']      # 大井 8R・14頭・発走 15:40（B層：第1 中穴→人気・第2 人気→大穴）
assert FORM['date'] == '2026-10-10' and FORM['start'] == '15:40'
# 時計：2026/10/10 15:38:30（発走 15:40 の 2分30秒前）。__shift(ms) で 進める
CLOCK = """(() => { const D = Date; let OFF = Date.UTC(2026, 9, 10, 6, 38, 30) - D.now(); window.__shift = ms => { OFF += ms; };
  class FD extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + OFF); } static now() { return D.now() + OFF; } }
  FD.UTC = D.UTC; FD.parse = D.parse; window.Date = FD; })();"""
FRSIM = re.search(r'\nFRSIM = r"""(.*?)"""', rd('test_v260.py'), re.S).group(1)
SRVSIM = re.search(r'\nSRVSIM = r"""(.*?)"""', rd('test_v262.py'), re.S).group(1)
GATE_GONE = "() => { const g = document.querySelector('#gate'); return !g || g.hidden || getComputedStyle(g).display === 'none'; }"
ST = srvsim.STORE
LINES = """() => [...document.querySelectorAll('#recCard .rline')].map(l => ({ i: +l.dataset.i, cls: l.className, t: l.querySelector('.rlt').innerText, z: l.querySelector('.rlz').innerText,
  n: l.querySelector('.rln').innerText, st: (l.querySelector('.rlst') || {}).innerText || '', done: !!l.querySelector('[data-k=rldone]'), doneOff: !!(l.querySelector('[data-k=rldone]') || {}).disabled,
  warn: (l.querySelector('.rlw') || {}).innerText || '' }))"""
CARD = """() => { const c = document.querySelector('#recCard'); return { h2: c.querySelector('h2').innerText, todo: (c.querySelector('.rltodo') || {}).innerText || '',
  reserve: !!c.querySelector('[data-rsv=reserve]'), redo: !!c.querySelector('[data-rsv=redo]'), back: !!c.querySelector('[data-rsv=back]'), text: c.innerText }; }"""
ZB = "() => [...document.querySelectorAll('#result .zrsv')].map(b => b.getAttribute('aria-label'))"
TOAST = "() => { const t = document.querySelector('#toast'); return t && !t.hidden ? t.innerText : ''; }"
BET = "() => { const b = [...TengelLocal.mem.bets.values()].find(x => +x.r === 8); return b ? { rsv: b.rsv, types: b.types } : null; }"
FIN_ALL = """() => { const c = document.querySelector('#recCard'); let n = 0;
  for (let k = 0; k < 40; k++) { const t = c.querySelector('.rline.todo:not(.zero)'); if (!t) break;
    if (!t.classList.contains('open')) t.querySelector('[data-k=rlopen]').click();
    const b = c.querySelector('.rline.open [data-k=rldone]'); if (!b || b.disabled) break; b.click(); n++; }
  return n; }"""


def boot(pg):
    pg.goto(APP); pg.wait_for_timeout(1500)
    if pg.locator('#gateGo').count(): pg.click('#gateGo'); pg.wait_for_timeout(700)
    pg.wait_for_function(GATE_GONE, timeout=10000); pg.wait_for_timeout(600)
    try: pg.evaluate("() => { const o = document.querySelector('#lgOv [data-lg=ok]'); if (o) o.click(); }")
    except Exception: pass
    pg.wait_for_timeout(300)


def until(pg, js, ms=6000):
    try:
        pg.wait_for_function(js, timeout=ms); return True
    except Exception:
        return False


NETS = lambda pg: pg.evaluate("() => window.TengelFriend._t.S.net")
srv = srvsim.serve(SRV, PORT); time.sleep(0.4)
try:
    with sync_playwright() as p:
        br = p.chromium.launch()
        print('■ ① 判定の ゾーンの「買い目を予約」・見出し「買い目を追加」・行の「編集を完了」と 札')
        cr = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True, is_mobile=True)
        cr.add_init_script(CLOCK); cr.add_init_script(FAKE); cr.add_init_script(OLDZ)
        cr.add_init_script("if (!sessionStorage.getItem('seeded')) { localStorage.setItem('tengel.form', %s); sessionStorage.setItem('seeded', '1'); }" % json.dumps(json.dumps(FORM, ensure_ascii=False)))
        cr.expose_binding('__saveBackup', lambda s, t: None); cr.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
        R = cr.new_page(); R.on('pageerror', lambda e: errs.append(str(e)[:300])); boot(R); R.wait_for_timeout(600)
        zb = R.evaluate(ZB); c0 = R.evaluate(CARD)
        note = R.evaluate("() => (document.querySelector('#result .hpnote') || {}).innerText || ''")
        lay = R.evaluate("""() => { const li = document.querySelector('#result ol.zones > li'), h = li.querySelector('.zhead'), f = h && h.querySelector('.zflow'), b = h && h.querySelector('.zrsv');
          if (!b) return null; const r = b.getBoundingClientRect(), fr = f.getBoundingClientRect(), lr = li.getBoundingClientRect(), sp = [...f.querySelectorAll('span')].map(s => s.getBoundingClientRect().right);
          return { bw: Math.round(r.width), bh: Math.round(r.height), right: r.left >= Math.max(...sp) + 4, inCard: r.right <= lr.right - 4, mid: Math.round(Math.abs((r.top + r.bottom) / 2 - (fr.top + fr.bottom) / 2) * 10) / 10,
            txt: b.innerText, fs: getComputedStyle(b).fontSize }; }""")
        print('   ', zb, lay)
        check(zb == ['馬単 第1（中穴→人気）の買い目を予約', '馬単 第2（人気→大穴）の買い目を予約'] and c0['h2'] == '買い目を追加' and not R.evaluate(LINES)
              and '「買い目を予約」を押すと、下で馬を選べるよ' in note,
              'ゾーン 2つの 左に「買い目を予約」・はじめの 見出しは「買い目を追加」（行は まだ ない）・判定の 一言')
        check(lay and lay['right'] and lay['inCard'] and lay['mid'] <= 3 and lay['bh'] < 40 and lay['txt'] == '買い目を予約',
              f'「買い目を予約」は ゾーンの 見出し（中穴 → 人気）の 右（同じ 行・カードの 中：まさちゃん 08:52 の 赤い 四角）{lay}')
        R.locator('#result ol.zones > li:nth-child(2) .zrsv').click(); R.wait_for_timeout(1300)
        L = R.evaluate(LINES); t1 = R.evaluate(TOAST)
        top = R.evaluate("() => { const l = document.querySelector('#recCard .rline.open'), h = document.querySelector('header.top'); return l ? [Math.round(l.getBoundingClientRect().top), Math.round(h.getBoundingClientRect().bottom)] : null; }")
        print('   ', L, t1, top)
        check(len(L) == 1 and L[0]['t'] == '馬単①' and L[0]['z'] == '第2 人気→大穴' and 'open' in L[0]['cls'] and L[0]['st'] == '編集中' and L[0]['done'] and not L[0]['doneOff']
              and '第2 人気→大穴：馬単①の行を足したよ' in t1 and top and 0 <= top[0] - top[1] <= 24,
              f'第2の「買い目を予約」→ 馬単①（第2 人気→大穴）を 足して 開く（札「編集中」・「編集を完了」）・画面は その 行へ（上の 帯の すぐ 下）')
        R.screenshot(path=os.path.join(SHOT, 'v272_zone_go.png'))
        R.locator('#result ol.zones > li:nth-child(1) .zrsv').click(); R.wait_for_timeout(900)
        L = R.evaluate(LINES); t2 = R.evaluate(TOAST)
        check([(x['t'], x['z'], x['st']) for x in L] == [('馬単①', '第2 人気→大穴', '未完了'), ('馬単②', '第1 中穴→人気', '編集中')] and '第1 中穴→人気：馬単②の行を足したよ' in t2,
              '第1の「買い目を予約」→ 馬単②（第1 中穴→人気）を 足して 開く（馬単①は 閉じて「未完了」）')
        R.locator('#result ol.zones > li:nth-child(2) .zrsv').click(); R.wait_for_timeout(900)
        L = R.evaluate(LINES)
        check('open' in L[0]['cls'] and 'open' not in L[1]['cls'] and len(L) == 2 and '馬単①を開いたよ' in R.evaluate(TOAST), 'もう 行が ある 推奨は その 行を 開く（足さない）')
        R.locator('#recCard .rline[data-i="0"] [data-k=rldone]').click(); R.wait_for_timeout(500)
        L = R.evaluate(LINES); c1 = R.evaluate(CARD)
        check('fin' in L[0]['cls'] and 'open' not in L[0]['cls'] and L[0]['st'] == '完了' and not L[0]['done'] and 'todo' in L[1]['cls'] and L[1]['st'] == '未完了'
              and '馬単①の編集を完了したよ' in R.evaluate(TOAST) and c1['todo'].startswith('未完了の行：馬単②。'),
              '「編集を完了」→ 行が 閉じて「完了」（緑）・のこりは「未完了」・予約の ボタンの 上に「未完了の行：馬単②」')
        col = R.evaluate("() => [...document.querySelectorAll('#recCard .rline')].map(l => getComputedStyle(l, '::before').backgroundColor)")
        check(len(set(col)) == 2, f'行の 左の 色：完了と 未完了で ちがう（{col}）')
        n0 = len(ST.docs)
        R.locator('#recCard [data-rsv=reserve]').click(); R.wait_for_timeout(1200); R.evaluate("() => { if (window.TengelRsv) TengelRsv.drop(); }")
        L = R.evaluate(LINES)
        check(R.evaluate(BET) is None and '「編集を完了」していない行があるよ（馬単②）' in R.evaluate(TOAST) and 'open' in L[1]['cls'],
              '未完了の 行が あると「買い目を予約」しても 予約 しない → その 行（馬単②）を 開いて 知らせる')
        # 0点：1着の 中穴を まとめて 外す →「編集を完了」は 押せない → もどす
        R.locator('#recCard .rline[data-i="1"] .rpos[data-side=a] [data-k=rzall][data-z="中穴"]').click(); R.wait_for_timeout(300)
        L = R.evaluate(LINES)
        check(L[1]['n'] == '0点' and L[1]['doneOff'] and '1着を選んでね（今は0点）' in L[1]['warn'], '0点の 行：「編集を完了」は 押せない（「1着を選んでね（今は0点）」）')
        R.locator('#recCard .rline[data-i="1"] .rpos[data-side=a] [data-k=rzall][data-z="中穴"]').click(); R.wait_for_timeout(300)
        R.locator('#recCard .rline[data-i="1"] [data-k=rldone]').click(); R.wait_for_timeout(400)
        L = R.evaluate(LINES)
        check([x['st'] for x in L] == ['完了', '完了'] and R.evaluate(CARD)['todo'] == '', '馬を もどして「編集を完了」→ 全部 完了（未完了の 行の お知らせは 消える）')
        # 完了した 行も 開いて 直せる（直すと 未完了に もどる）
        R.locator('#recCard .rline[data-i="0"] [data-k=rlopen]').click(); R.wait_for_timeout(300)
        L = R.evaluate(LINES)
        check(L[0]['st'] == '編集中' and 'fin' in L[0]['cls'], '完了した 行を 押すと 開く（札は「編集中」・まだ 完了のまま）')
        R.locator('#recCard .rline[data-i="0"] .rpos[data-side=b] button.num[aria-pressed=true]').first.click(); R.wait_for_timeout(300)
        R.locator('#recCard .rline[data-i="0"] [data-k=rlopen]').click(); R.wait_for_timeout(300)
        L = R.evaluate(LINES)
        check(L[0]['st'] == '未完了' and 'todo' in L[0]['cls'] and R.evaluate(CARD)['todo'].startswith('未完了の行：馬単①'), '馬を かえて 閉じると「未完了」に もどる')
        R.screenshot(path=os.path.join(SHOT, 'v272_lines.png'))
        check(R.evaluate(FIN_ALL) == 1, '全部「編集を完了」')
        R.locator('#recCard [data-rsv=reserve]').click(); R.wait_for_timeout(1300); R.evaluate("() => { if (window.TengelRsv) TengelRsv.drop(); }")
        b = R.evaluate(BET); c2 = R.evaluate(CARD)
        check(b and b['rsv']['state'] == 'reserved' and len(b['rsv']['lines']) == 2 and c2['h2'] == '買い目' and c2['redo'] and len(R.evaluate(ZB)) == 2,
              '全部 完了 → 予約できる（2行）・予約ずみの 見出しは「買い目」・ゾーンの「買い目を予約」は 出た まま（選び直し）')
        # 予約ずみ：ゾーンの「買い目を予約」→ 選び直し（予約した 行は 完了）・その 推奨の 行を 開く
        R.locator('#result ol.zones > li:nth-child(1) .zrsv').click(); R.wait_for_timeout(900)
        L = R.evaluate(LINES); c3 = R.evaluate(CARD)
        check(c3['h2'] == '買い目を追加' and c3['back'] and [x['st'] for x in L] == ['完了', '編集中'] and 'fin' in L[1]['cls'] and L[1]['z'] == '第1 中穴→人気',
              '予約ずみの レースで ゾーンの「買い目を予約」→ 選び直し（予約した 行は 完了・第1の 行が 開く）')
        R.locator('#recCard #omakaseBtn').click(); R.wait_for_timeout(400)
        L = R.evaluate(LINES)
        check([x['st'] for x in L] == ['完了', '完了'] and not [x for x in L if 'open' in x['cls']] and 'お任せで選んだよ' in R.evaluate(TOAST) and '「完了」' in R.evaluate(TOAST),
              'テンゲルにお任せ → 選んだ 行は「完了」（行は 閉じる）')
        R.locator('#recCard [data-rsv=back]').click(); R.wait_for_timeout(400)
        check(R.evaluate(CARD)['h2'] == '買い目' and R.evaluate(CARD)['redo'], '「やめる」→ 予約ずみの 表示に もどる')
        print('■ ② 発走の 1分後を すぎたら 自動で 締切（予約ずみ）')
        R.evaluate('() => window.__shift(3 * 60 * 1000)')      # 15:41:30 すぎ
        R.evaluate("() => document.dispatchEvent(new Event('visibilitychange'))"); R.wait_for_timeout(600)
        c4 = R.evaluate(CARD); chips = R.evaluate("() => [...document.querySelectorAll('#result .chip')].map(c => c.innerText)")
        check(not c4['redo'] and '締切済みのレース' in c4['text'] and '締切済み' in chips and R.evaluate(ZB) == [] and (R.evaluate(BET) or {}).get('rsv', {}).get('state') == 'reserved',
              '予約ずみの レース：発走の 1分後を すぎると 選び直しの ボタンが 消える（予約は そのまま）・ゾーンの「買い目を予約」も 消える・「締切済み」の 札')
        cr.close()

        print('■ ③ 予約して いない レース：判定の 画面を 開いた まま 1分後を すぎる → 15秒ごとに 見て 締切済み')
        cr = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True, is_mobile=True)
        cr.add_init_script(CLOCK); cr.add_init_script(FAKE); cr.add_init_script(OLDZ)
        cr.add_init_script("if (!sessionStorage.getItem('seeded')) { localStorage.setItem('tengel.form', %s); sessionStorage.setItem('seeded', '1'); }" % json.dumps(json.dumps(FORM, ensure_ascii=False)))
        cr.expose_binding('__saveBackup', lambda s, t: None); cr.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
        R = cr.new_page(); R.on('pageerror', lambda e: errs.append(str(e)[:300])); boot(R); R.wait_for_timeout(600)
        R.locator('#result ol.zones > li:nth-child(1) .zrsv').click(); R.wait_for_timeout(500)
        check(len(R.evaluate(LINES)) == 1 and R.evaluate(CARD)['reserve'], '締切の 前：行を 足せる・「買い目を予約」が ある')
        R.evaluate('() => window.__shift(3 * 60 * 1000)')      # 15:38:30 すぎ → 15:41:30 すぎ（発走 15:40 の 1分後を すぎる・ボタンは 押さない）
        ok = until(R, "() => !document.querySelector('#recCard [data-rsv=reserve]') && /「締切済みレース」に入っているよ/.test(document.querySelector('#recCard').innerText)", 25000)
        c5 = R.evaluate(CARD); print('   ', ok, c5['h2'], c5['text'][:160].replace('\n', ' '), R.evaluate(ZB), (R.evaluate(BET) or {}).get('rsv'))
        check(ok and '「締切済みレース」に入っているよ' in c5['text'] and R.evaluate(ZB) == [] and ((R.evaluate(BET) or {}).get('rsv') or {}).get('state') == 'closed',
              '予約して いない レース：押さなくても 15秒の うちに 締切済み（「締切済みレース」に 入る・ゾーンの「買い目を予約」も 消える）')
        R.screenshot(path=os.path.join(SHOT, 'v272_closed.png'))
        cr.close()

        print('■ ④ フレンド：名前 → あなたの フレンドコード → 友達の コードで 探す → 申請 → 受ける')
        cx = [br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo') for _ in range(2)]
        pgs = []
        for c in cx:
            c.add_init_script(FAKE); c.add_init_script(FRSIM); c.add_init_script(SRVSIM)
            pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); boot(pg)
            pg.wait_for_function("() => window.TengelFriend && document.querySelector('#frBtn')", timeout=10000); pgs.append(pg)
        A, B = pgs
        A.click('#frBtn'); A.wait_for_timeout(600)
        me = A.evaluate("""() => { const m = document.querySelector('#frMe'); return m ? { t: m.innerText, code: (m.querySelector('#frMyCode') || {}).innerText || '', inOff: !!(m.querySelector('#frCode') || {}).disabled,
          send: !!m.querySelector('[data-fn=send]'), start: document.querySelectorAll('#frOv [data-fn=start]').length, order: [...document.querySelectorAll('#frOv .card h2')].map(h => h.firstChild.textContent.trim()) } : null; }""")
        print('   ', me)
        check(me and 'あなたのフレンドコード' in me['t'] and '友達のフレンドコードで探す' in me['t'] and '上で名前を保存すると、あなたのフレンドコードが出るよ' in me['t'] and me['inOff'] and me['send'] and me['start'] == 0
              and not ST.users and me['order'][:2] == ['あなた', 'フレンド'],
              '名前が ない とき：「あなた」に あなたの フレンドコードの 場所と 友達の コードで 探す 欄（まだ 押せない）・始める ボタンは ない・サーバーには まだ つながない')
        A.fill('#frName', 'あきら'); A.click('#frOv [data-fr=name]')
        ok = until(A, "() => { const n = window.TengelFriend._t.S.net; return n.on && n.code && document.querySelector('#frMyCode').innerText.length === 9; }", 10000)
        na = NETS(A)
        check(ok and A.evaluate("() => document.querySelector('#frMyCode').innerText") == na['code'][:4] + '-' + na['code'][4:] and not A.evaluate("() => document.querySelector('#frCode').disabled")
              and A.evaluate("() => document.querySelectorAll('#frOv [data-fn=start]').length") == 0,
              f'名前を 保存 → 自分から 始めて あなたの フレンドコード（{na["code"][:4]}-…）が 出る・探す 欄が 使える')
        A.screenshot(path=os.path.join(SHOT, 'v272_friend_me.png'))
        B.click('#frBtn'); B.wait_for_timeout(300); B.fill('#frName', 'ゆうき'); B.click('#frOv [data-fr=name]')
        until(B, "() => { const n = window.TengelFriend._t.S.net; return n.on && n.code; }", 10000)
        nb = NETS(B)
        B.fill('#frCode', na['code']); B.click('#frOv [data-fn=send]')
        ok = until(B, "() => window.TengelFriend._t.S.net.outbox.length === 1 && !!document.querySelector('#frReq')")
        rq = B.evaluate("() => document.querySelector('#frReq').innerText")
        check(ok and '送った申請' in rq and '取り消す' in rq, '友達の コードで 探して「申請する」→「フレンド申請」の カードに 送った 申請（取り消す）')
        A.click('#frOv [data-fr=close]'); A.wait_for_timeout(200)
        A.evaluate("() => window.TengelFriend._t.net.light('now')")      # アプリを 開いた ときの 軽い 更新（画面を 開き直すだけでは 1分 あけないと 読まない）
        until(A, "() => window.TengelFriend._t.S.net.inbox.length === 1", 10000); A.click('#frBtn')
        ok = until(A, "() => !!document.querySelector('#frReq [data-fn=ok]')", 10000)
        ra = A.evaluate("() => { const r = document.querySelector('#frReq'); return { t: r.innerText, ok: r.querySelectorAll('[data-fn=ok]').length, no: r.querySelectorAll('[data-fn=no]').length, blk: r.querySelectorAll('.frlink[data-fn=blk]').length }; }")
        check(ok and 'ゆうきさん' in ra['t'] and '届いた申請' in ra['t'] and ra['ok'] == 1 and ra['no'] == 1 and ra['blk'] == 1 and '受ける' in ra['t'] and 'ことわる' in ra['t'],
              '届いた 申請：「受ける」「ことわる」（ブロックは 小さい 字の「この人をブロックする」）')
        A.screenshot(path=os.path.join(SHOT, 'v272_friend_req.png'))
        A.click('#frReq [data-fn=ok]')
        ok = until(A, "() => window.TengelFriend._t.S.friends.length === 1 && !document.querySelector('#frReq')", 10000)
        check(ok and A.evaluate("() => window.TengelFriend._t.S.friends[0].name") == 'ゆうき', '「受ける」→ フレンド（申請の カードは 消える）')

        print('■ ⑤ フレンドの 思い出フィギュア：押すと ページ（1ページ 10体）')
        A.evaluate("""() => { const f = window.TengelFriend._t.S.friends[0]; f.snap = Object.assign({}, f.snap || {}, { v: 1, fid: f.fid, name: f.name, at: Date.now(), sh: ['fig'],
          fig: Array.from({ length: 23 }, (_, i) => ({ n: [1, 3, 4, 5, 8][i % 5], info: { v: 2, race: 'テンゲル特別' + (i + 1), date: '2026/12/0' + (1 + i % 7) }, at: i + 1 })) }); }""")
        A.click(f'#frOv [data-fr=open][data-fid="{A.evaluate("() => window.TengelFriend._t.S.friends[0].fid")}"]'); A.wait_for_timeout(300)
        FG = "() => { const s = document.querySelector('#frFigs'); return { go: (document.querySelector('#frOv [data-fr=figs]') || {}).innerText || '', on: !!s, n: s ? s.querySelectorAll('.frfg').length : 0, h: s ? s.querySelector('.frfgh small').innerText : '', first: s ? s.querySelector('.frfg b').innerText : '', pages: s ? [...s.querySelectorAll('.frpg [data-fr=figp]')].map(b => [b.innerText, b.disabled, b.getAttribute('aria-pressed')]) : [] }; }"
        g0 = A.evaluate(FG)
        check(g0['go'] == '23体（見る ▶）' and not g0['on'], '思い出フィギュアは はじめは 数だけ（「23体（見る ▶）」・全部は 並べない）')
        A.click('#frOv [data-fr=figs]'); A.wait_for_timeout(300)
        g1 = A.evaluate(FG); print('   ', g1)
        check(g1['on'] and g1['n'] == 10 and g1['h'] == '1〜10体目／23体' and g1['first'] == 'テンゲル特別1' and [x[0] for x in g1['pages']] == ['‹', '1', '2', '3', '›'] and g1['pages'][0][1] and g1['pages'][1][2] == 'true'
              and g1['go'] == '23体（閉じる ▲）', '押すと 1ページ目（10体・1〜10体目／23体）・ページの ボタン（‹ 1 2 3 ›）')
        A.screenshot(path=os.path.join(SHOT, 'v272_friend_figs.png'))
        A.click('#frFigs [data-fr=figp][data-p="2"]'); A.wait_for_timeout(300)
        g2 = A.evaluate(FG)
        check(g2['n'] == 3 and g2['h'] == '21〜23体目／23体' and g2['first'] == 'テンゲル特別21' and g2['pages'][-1][1] and g2['pages'][3][2] == 'true', '3ページ目：のこりの 3体（21〜23体目）・次へは 押せない')
        A.click('#frFigs [data-fr=figp][aria-label="前のページ"]'); A.wait_for_timeout(300)
        g3 = A.evaluate(FG)
        check(g3['n'] == 10 and g3['h'] == '11〜20体目／23体', '‹ で 2ページ目（11〜20体目）')
        A.click('#frOv [data-fr=figs]'); A.wait_for_timeout(200)
        check(not A.evaluate(FG)['on'], 'もう一度 押すと 閉じる')

        print('■ ⑥ その他・やめる・また始める')
        A.click('#frOv [data-fr=more]'); A.wait_for_timeout(200)
        mo = A.evaluate("() => document.querySelector('#frMore').innerText")
        check('近くの人とフレンドになる' in mo and 'フレンドコードを変える' in mo and 'ネットのフレンドをやめる' in mo, '「その他」：近くの人とフレンドになる・フレンドコードを変える・ネットのフレンドをやめる')
        A.click('#frOv [data-fn=quit]'); A.wait_for_timeout(150); A.click('#frOv [data-fn=quit2]')
        ok = until(A, "() => { const n = window.TengelFriend._t.S.net; return !n.on && n.stop === true; }", 10000)
        st1 = A.evaluate("() => document.querySelector('#frNet').innerText")
        check(ok and 'ネットのフレンドはやめているよ' in st1 and 'ネットのフレンドをまた始める' in st1, 'やめる → 「ネットのフレンドはやめているよ」・「ネットのフレンドをまた始める」')
        A.click('#frOv [data-fr=close]'); A.wait_for_timeout(200); A.click('#frBtn'); A.wait_for_timeout(1500)
        check(not NETS(A)['on'] and NETS(A)['stop'], 'やめた 後は 画面を 開いても 自分からは 始めない')
        A.click('#frOv [data-fn=start]')
        ok = until(A, "() => { const n = window.TengelFriend._t.S.net; return n.on && n.code && !n.stop; }", 10000)
        ms = until(A, "() => ((document.querySelector('#frNetMsg') || {}).textContent || '').includes('ネットのフレンドを始めたよ')", 5000)      # 番号が できた すぐ 後に 出る
        check(ok and ms, '「また始める」→ もう一度 始まる（新しい フレンドコード）')
        setc = A.evaluate("() => (document.querySelector('#setFriend') || {}).innerText || ''")
        check('名前を決めると、あなたのフレンドコードが出るよ' in setc, '設定タブの フレンドの カードの 文')
        for c in cx: c.close()

        print('■ ⑦ 超大穴 以上（13〜18番人気）：番号の 一覧の 非表示・的中演出の 条件・帯（第4.272版 09:50）')
        cz = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True, is_mobile=True)
        cz.add_init_script(CLOCK); cz.add_init_script(FAKE)      # 第4.321版：ここは 初期の 買い目で 見る
        cz.add_init_script("if (!sessionStorage.getItem('seeded')) { localStorage.setItem('tengel.form', %s); sessionStorage.setItem('seeded', '1'); }" % json.dumps(json.dumps(FORM, ensure_ascii=False)))
        cz.expose_binding('__saveBackup', lambda s, t: None); cz.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
        Z = cz.new_page(); Z.on('pageerror', lambda e: errs.append(str(e)[:300])); boot(Z); Z.wait_for_timeout(600)
        NUMS = """() => { const n = document.querySelector('#result .numbers'); if (!n) return null; const out = []; const k = [...n.children];
          for (let i = 0; i + 1 < k.length; i += 2) out.push({ z: k[i].innerText, chips: [...k[i + 1].querySelectorAll('.num')].map(e => +e.innerText), hide: (k[i + 1].querySelector('.hidenote') || {}).innerText || '' });
          return out; }"""
        zs = {x['z']: x for x in (Z.evaluate(NUMS) or [])}; jt = Z.evaluate('() => window.__judgeText()')
        print('   ', zs.get('超大穴'), zs.get('超超大穴'))
        check(zs.get('超大穴', {}).get('hide') == '3・13・8（買い目に使わない）' and zs.get('超超大穴', {}).get('hide') == '12・14（13〜15番人気・買い目に使わない）' and not zs['超超大穴']['chips'] and not zs['超大穴']['chips']
              and '　超超大穴(M.N.O)＝買い目に使わないため非表示' in jt and '　超大穴(J.K.L)＝買い目に使わないため非表示' in jt and '（13〜15番人気：' not in jt,
              'B層（14頭）：超超大穴（13・14番人気）も 超大穴と 同じく 使わない（第4.291版：わけ〈B層固定〉は 書かない「買い目に使わないため非表示」）')
        RK = {str(i): i for i in range(1, 19)}
        tri = lambda c: {'r': 9, 'n': 18, 'rows': [{'t': '3連単', 'state': '的中', 'hits': [c], 'n': 18}], 'ranks': RK}
        rsp = lambda rows: {'r': 9, 'n': 18, 'rows': [{'t': t, 'state': '的中', 'hits': h, 'n': 9} for t, h in rows], 'ranks': RK}
        RIB = """() => { const o = document.querySelector('#fxOv'), z = o && o.querySelector('.rb .zrib'), hd = o && o.querySelector('.rb .hd');
          if (!z) return { rib: '' }; const r = z.getBoundingClientRect(), h = hd.getBoundingClientRect(), g = [...z.querySelectorAll('.zg')].map(e => Math.round(e.getBoundingClientRect().top));
          return { rib: z.textContent.replace(/\\s+/g, ''), fit: z.scrollWidth <= z.clientWidth + 1 && r.left >= h.left - 1 && r.right <= h.right + 1, lines: new Set(g).size, w: Math.round(r.width), hw: Math.round(h.width) }; }"""
        Z.evaluate('TengelFx.set({ effects: false })')      # 静かな ボード（すぐ 出る）で 見る
        FXC = [('13・8・2', tri([13, 8, 2]), 'sgd', '超超大穴13大穴8が3連単に！'), ('14・6・2', tri([14, 6, 2]), 'sd', '超超大穴1414番人気が3連単に！'),
               ('16・11・2', tri([16, 11, 2]), 'sgd', '超超超大穴16超大穴11が3連単に！'), ('11・6・2', tri([11, 6, 2]), 'sd', '超大穴1111番人気が3連単に！'),
               ('13・14・2', tri([13, 14, 2]), 'sgd', '超超大穴1314が3連単に！'), ('18 単勝', rsp([('単勝', [[18]])]), 'sd', '超超超大穴1818番人気が単勝に！'),
               ('複勝 11・14・2', rsp([('複勝', [[11], [14], [2]])]), 'sd', '超超大穴14超大穴11が複勝に！'), ('17・14・11', tri([17, 14, 11]), 'sgd', '超超超大穴17超超大穴14超大穴11が3連単に！'),
               ('ワイド 16-8・13-8・16-13', rsp([('ワイド', [[16, 8], [13, 8], [16, 13]])]), 'sgd', '超超超大穴16超超大穴13大穴8がワイドに！')]
        got = []
        for nm, sp_, k0, r0 in FXC:
            k_ = Z.evaluate('(s) => TengelFx.show(s)', sp_); Z.wait_for_timeout(300)
            got.append((nm, k_, Z.evaluate(RIB)))
            if nm in ('17・14・11', 'ワイド 16-8・13-8・16-13'): Z.locator('#fxOv .rb').screenshot(path=os.path.join(SHOT, 'v272_rib_' + str(len(got)) + '.png'))
            Z.evaluate('TengelFx.close()'); Z.wait_for_timeout(80)
        print('   ', [(g[0], g[1], g[2].get('rib'), g[2].get('lines'), g[2].get('w'), g[2].get('hw')) for g in got])
        check(all(g[1] == c[2] and g[2]['rib'] == c[3] for g, c in zip(got, FXC)),
              f'的中演出：13〜18番人気も 超大穴 以上（極ど的中・超神様的中）・帯の 札は ゾーンの 名前（{[(g[0], g[1], g[2]["rib"]) for g in got if (g[1], g[2]["rib"]) != next((c[2], c[3]) for c in FXC if c[0] == g[0])]}）')
        check(all(g[2].get('fit') for g in got), f'帯は ボードの はばに 入る（はみ出ない：長い ときは かたまりの 間で 2行）{[(g[0], g[2].get("w"), g[2].get("lines")) for g in got]}')
        W5 = {'id': 'w5x', 'r': '', 'n': 16, 'rows': [{'t': 'WIN5', 'state': '的中', 'hits': []}], 'ranks': {}, 'force': 'gk',
              'w5': [{'mk': m, 'label': f'テンゲル{i + 9}R', 'no': no, 'hit': True, 'zone': z, 'rank': r, 'n': 16} for i, (m, no, z, r) in enumerate([('①', 14, '超超大穴', 14), ('②', 11, '超大穴', 11), ('③', 8, '大穴', 8), ('④', 5, '中穴', 5), ('⑤', 1, '人気', 1)])]}
        k5 = Z.evaluate('(s) => TengelFx.show(s)', W5); Z.wait_for_timeout(300)
        r5 = Z.evaluate(RIB); Z.locator('#fxOv .rb').screenshot(path=os.path.join(SHOT, 'v272_rib_w5.png')); Z.evaluate('TengelFx.close()')
        print('   ', k5, r5)
        check(k5 == 'gk' and r5['rib'] == '超超大穴14超大穴11大穴8中穴5が単勝5連勝に！' and r5['fit'], f'単勝5連勝の 帯：ゾーンの 名前の 札（超超大穴・超大穴・大穴・中穴）・はみ出ない（{r5}）')
        cz.close()
        br.close()
finally:
    srv.shutdown() if hasattr(srv, 'shutdown') else srv.terminate()
    shutil.rmtree(SRV, ignore_errors=True) if not os.environ.get('SHOTS') else None

print('errs', errs[:5])
check(not errs, 'ページの エラー なし')
print('\n' + ('全部 OK' if not fails else f'NG {len(fails)}：' + ' / '.join(fails)))
sys.exit(1 if fails else 0)
