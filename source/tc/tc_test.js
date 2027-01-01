// トレーニングセンター：テスト版の 道具箱（第4.154版・まさちゃん 2026/11/11 20:00「テスト版で、トレーニングセンターの幻の馬と神様馬の出現テストできるようにして！
//   お世話の当選パターン全種類テストできるようにして！」）
//   ・テスト版（TENGEL_TEST=1 で 作った アプリ）の tc_bundle.js に だけ 入る（build_pwa.py）。App Store版の 中身には 入らない
//   ・上の 帯の「🧪 テスト」→ 紙の 道具箱（下へ スクロール）。ボタンを 押すと とじて、フィールドに お知らせ → そのまま お世話を すると その 結果が 出る
//   ・馬：本番と 同じ 流れで やってくる／帰る（tc_app.js の TEST.visit）
//   ・ごはん・おそうじの 当たり：次の 1回 だけ 決める（TEST.prize）。その 当たりが 出る 馬（いつもの 馬・幻の馬・神様馬）が いない ときは 先に 入れかえる ＝ 本番で 起きる 組み合わせ だけ
//   ・そのほか：ハート 10この 抽選（ぴょん／ふぅ〜：第4.156版で ごろんを やめた）・金の ごはん（第4.230版：エサ・リンゴ・ニンジン）・おかわりの目・首を かしげる・ほうきを かじる・呼ぶの 3つ・ゴミ・うんち・金のうんち・高確ゾーン・トークン
//   第4.165版（まさちゃん 2026/11/13 11:46「トレーニングセンターのルーレット抽選や幻の馬、神様馬のテストができるようにする」）：
//     ・② の いちばん 上に「えらんだら すぐ PUSH を 出す（お世話を とばす）」の スイッチ（はじめは オン・端末に おぼえる）：当たりを えらぶと ごはん・おそうじを しなくても
//       お世話の あとの PUSH が すぐ 出る → 押すと その 当たり（ルーレット・ポイント・チケット・はずれ）。オフに すると 前と 同じ（そのまま お世話を すると 出る）。「PUSH を すぐ 出す」の ボタンも
//     ・③ に お世話トークンを 0こに・トークンの 時計を 8分 進める（第4.230版：お世話トークンは 8分ごとに 5つ。前は 5分）（＋5 を ためす）。お世話トークン購入は 下の 列の 1番 右の ボタン（テスト版の ポイントで 買える）
//     ・設定の「テスト版の道具」の「トレーニングセンターの テスト道具を ひらく」からも 開ける（tc_app.js の open({ test:true })）
//     ・12:51「ポイントの特化ゾーンを作る」：② に「🌈 ポイント特化ゾーン」（上乗せの 回数を えらぶ：0・1・3・6・11・12回〈MAX〉・くじどおり）。いまの 馬の まま 出る
//   TCTest.open(el, api)・TCTest.close()・TCTest.isOpen()　api＝tc_app.js の TEST
const TCTest = (() => {
  // 第4.225版：窓の 中も ダブルタップで 拡大しない（touch-action:auto → manipulation：スクロールと 2本指の 拡大は できる）
  const CSS = `
#tcOv .tctt{flex:none;height:34px;padding:0 10px;border-radius:17px;border:2px dashed #b98a4a;background:#fff4d6;color:#7a4520;font:700 13px/1 "BIZ UDPGothic","Hiragino Sans",sans-serif;white-space:nowrap}
#tct{position:absolute;inset:0;z-index:25;display:none;align-items:flex-end;justify-content:center;pointer-events:auto;touch-action:manipulation;font-family:"BIZ UDPGothic",BIZ,"Hiragino Sans","Noto Sans CJK JP",sans-serif}
#tct .ttk{position:absolute;inset:0;background:rgba(30,18,6,.5)}
#tct .tth{position:relative;width:calc(100% - 16px);height:90%;margin-bottom:8px;background:#fff8ec;border-radius:18px 18px 14px 14px;box-shadow:0 6px 18px rgba(0,0,0,.35);overflow:hidden;display:flex;flex-direction:column}
#tct .ttd{flex:none;display:flex;align-items:center;justify-content:space-between;padding:10px 12px 8px;background:linear-gradient(#f6e3bf,#efd6a8);border-bottom:2px dashed #b98a4a}
#tct .ttd b{font-size:16px;color:#6b3f1d;letter-spacing:.03em}
#tct .ttx{width:34px;height:34px;border-radius:50%;background:#fff8ec;border:2px solid #d9b77c;color:#8a5a2a;font:400 17px/1 "BIZ UDPGothic","Hiragino Sans",sans-serif;padding:0}
#tct .tty{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:8px 10px 28px}
#tct .ttn{background:#fff;border:1.5px solid #ead7b2;border-radius:10px;padding:7px 9px;margin:0 0 8px;font-size:12px;line-height:1.55;color:#5a3a1c}
#tct .ttn b{color:#c2456f}
#tct .tts{background:#fffdf7;border:1.5px solid #ead7b2;border-radius:12px;padding:8px 9px 9px;margin:0 0 9px}
#tct h3{margin:0 0 4px;font:700 14px/1.4 "BIZ UDPGothic","Hiragino Sans",sans-serif;color:#6b3f1d}
#tct p{margin:2px 0 5px;font-size:11.5px;line-height:1.5;color:#7a5a3a}
#tct .ttg{margin:8px 0 4px;font-size:12px;font-weight:700;color:#8a5a12}
#tct .ttr{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
#tct .ttr + .ttr{margin-top:5px}
#tct .ttl{flex:none;font:400 11.5px/1.3 "BIZ UDPGothic","Hiragino Sans",sans-serif;color:#7a5a3a;white-space:nowrap}
#tct .ttl.w{min-width:132px}
#tct .ttb{min-height:36px;padding:0 10px;border-radius:10px;border:1.5px solid #d9b77c;background:#fff4dc;color:#6b3f1d;font:700 13px/1.2 "BIZ UDPGothic","Hiragino Sans",sans-serif;-webkit-tap-highlight-color:transparent}
#tct .ttb:active{background:#f3dba8}
#tct .ttb.v{border-color:#a985d6;background:#f3e9ff;color:#5b3690}
#tct .ttb.k{border-color:#d9a443;background:#fff1c4;color:#7a5208}
#tct .ttb.n{border-color:#c9c0b2;background:#f6f2ea;color:#6a5a48}
#tct .ttb.z{border-color:#8a78e0;background:#eef0ff;color:#3f3690}
#tct .ttb.g{border-color:#d8352c;background:#fff0e6;color:#a01c14}
#tct .ttb.sw{width:100%;text-align:left;border-style:dashed;background:#fff}
#tct .ttb.sw[aria-pressed="true"]{border-style:solid;border-color:#3f9f5a;background:#eaf7ea;color:#2c6a3a}
`;
  const P = v => Number(v).toLocaleString('ja-JP') + 'P';
  // 当たりの 表：tc_app.js の PRIZES・RT・PRIZES_VISIT と 同じ 数（test_tc_test.py が 見くらべる）
  const PTS = [10, 20, 50, 100, 200, 300];
  const RTS = { normal: [['normal', 800, 1600], ['maboroshi', 1600, 3200], ['kamisama', 3200, 6400]],
    maboroshi: [['maboroshi', 800, 1600], ['maboroshi', 1600, 3200], ['maboroshi', 3200, 6400]],
    kamisama: [['kamisama', 2000, 4000], ['kamisama', 5000, 10000], ['kamisama', 10000, 20000]] };
  // 第4.165版：ポイント特化ゾーン（tc_app.js の ZONE と 同じ 数：スタート 1,000P・1回 ＋2,000P・12回で MAX）。えらべる 上乗せの 回数
  const ZNS = [0, 1, 3, 6, 11, 12], ZV = n => 1000 + 2000 * n, ZMAX = 12;
  const znName = z => z.n == null ? '特化ゾーン（上乗せはくじどおり）' : `特化ゾーン上乗せ ${z.n}回${z.n >= ZMAX ? '（MAX）' : ''} → ${P(ZV(z.n))}`;
  const HORSE = { normal: 'いつもの馬', maboroshi: '幻の馬', kamisama: '神様馬' };
  // 第4.173版：お世話チャレンジの 1こめの 玉（色の 番号・名前・中身：tc_app.js の TEST.drop の 番号と 同じ）
  const DROPS = [[1, '青', '100P'], [2, '緑', 'ルーレット800か1600'], [3, '紫', 'ルーレット1600か3200'], [4, '赤', 'ルーレット3200か6400'], [5, '金', '特化ゾーン'], [6, '虹', 'チケット'], [7, '激馬熱馬', '40,000P'], [8, '虹', 'コイン増幅×2'], [9, '虹', 'コイン増幅×5']];      // 第4.280版：8・9＝バトルコイン増幅チケット      // 第4.175版：7＝激馬熱馬
  const GKN = '激馬熱馬（40,000P）';
  const CALL = { come: '近づいてくる', turn: '振り向く', amae: '甘える' };
  const FLAG = { gold: '金のご飯', beg: 'おかわりの目', rare: '首をかしげる', nibble: 'ほうきをかじる', win: 'ハートの抽選', call: '呼ぶ' };
  const zName = z => z === undefined ? 'くじ（本番と同じ確率）' : !z ? '外れ（当たりなし）' : z.k === 'pt' ? P(z.v) : z.k === 'tk' ? `チケット ${z.n}枚` : z.k === 'ct' ? `バトルコイン増幅チケット ×${z.x}` : z.k === 'zn' ? znName(z) : z.k === 'gk' ? GKN
    : `ルーレット（${P(z.v[0])}か${P(z.v[1])}）→ ${P(z.v[z.win ? 1 : 0])}`;
  // フィールドの お知らせ用（1行は 短く：お知らせの 札は 画面の 半分の 幅）
  const zLines = z => !z ? '外れ（当たりなし）' : z.k === 'pt' ? `${P(z.v)}が当たる` : z.k === 'tk' ? `チケット ${z.n}枚` : z.k === 'ct' ? `コイン増幅チケット\n×${z.x}` : z.k === 'gk' ? '激馬熱馬\n（40,000P）' : z.k === 'zn' ? (z.n == null ? 'ポイント特化ゾーン\n（上乗せはくじどおり）' : `ポイント特化ゾーン\n上乗せ ${z.n}回${z.n >= ZMAX ? '（MAX）' : ''}\n→ ${P(ZV(z.n))}`) : `ルーレット\n${P(z.v[0])}か${P(z.v[1])}\n→ ${P(z.v[z.win ? 1 : 0])}`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const btn = (txt, a, o, cls) => `<button type="button" class="ttb${cls ? ' ' + cls : ''}" data-a="${a}"${o ? ` data-o="${esc(JSON.stringify(o))}"` : ''}>${txt}</button>`;
  const rtRows = (h, cls) => RTS[h].map(([tier, a, b]) => `<div class="ttr"><span class="ttl w">${P(a)}か${P(b)} →</span>`
    + [0, 1].map(w => btn(P(w ? b : a), 'prize', { h, z: { k: 'rt', tier, v: [a, b], win: w } }, cls)).join('') + '</div>').join('');
  // 第4.165版：えらんだら すぐ PUSH を 出す（お世話を とばす）。端末に おぼえる（はじめは オン）
  const SKIP_KEY = 'tengel.tctest.skip';
  let skip = true; try { skip = localStorage.getItem(SKIP_KEY) !== '0'; } catch (e) { skip = true; }
  const RUN_M = [[4, 2, 1, 1], [2, 2, 2, 2], [0, 0, 4, 4], [0, 0, 0, 0]];      // 第4.323版：脚質の メーターの 例
  const skipLabel = () => (skip ? '☑' : '☐') + ' 選んだらすぐ PUSHを出す（ご飯・お掃除をとばす）';
  const BODY = () => `<div class="ttn" data-now></div>`
    + `<div class="tts" data-sec="horse"><h3>① 馬を変える（出現のテスト）</h3>`
    + `<p>本番と同じ流れ（リセットの抽選で当たったとき）でやってくるよ。来てから30分・お世話 5回 → 5分で帰るのも本番と同じ。</p>`
    + `<div class="ttr">${btn('🌙 幻の馬を出す', 'visit', { k: 'maboroshi' }, 'v')}${btn('✨ 神様馬を出す', 'visit', { k: 'kamisama' }, 'k')}${btn('いつもの馬に戻す', 'visit', { k: null }, 'n')}</div></div>`
    + `<div class="tts" data-sec="prize"><h3>② 次のPUSHの当たり（ご飯・お掃除の後）</h3>`
    + `<p>選んだ当たりが、次にPUSHを押した 1回だけ出るよ（その後はいつものくじ）。その当たりが出る馬がいないときは、先に馬が変わるよ。お世話トークンが0のときは25個にするよ。</p>`
    + `<div class="ttr"><button type="button" class="ttb sw" data-a="skip" aria-pressed="${skip}">${skipLabel()}</button></div>`
    + `<p>オンのとき：選ぶとPUSHがすぐ出るよ（押すとその当たり）。オフのとき：そのままご飯・お掃除をすると、後のPUSHで出るよ。</p>`
    + `<div class="ttr">${btn('くじに戻す', 'prize', { z: 'lot' }, 'n')}${btn('外れ', 'prize', { z: null }, 'n')}${btn('PUSHをすぐ出す', 'push', null, 'n')}</div>`
    + `<div class="ttg">いつもの馬</div>`
    + `<div class="ttr"><span class="ttl">ポイント</span>${PTS.map(v => btn(P(v), 'prize', { h: 'normal', z: { k: 'pt', v } })).join('')}</div>`
    + `<div class="ttr"><span class="ttl">ルーレット（どちらに止まるかも選ぶ）</span></div>` + rtRows('normal')
    + `<div class="ttr"><span class="ttl">チケット</span>${[1, 2, 3].map(n => btn(n + '枚', 'prize', { h: 'normal', z: { k: 'tk', n } })).join('')}</div>`
    + `<div class="ttr"><span class="ttl">バトルコイン増幅チケット</span>${[2, 5].map(x => btn('×' + x, 'prize', { h: 'normal', z: { k: 'ct', x } })).join('')}</div>`
    + `<div class="ttg">🌈 ポイント特化ゾーン（上乗せできる回数を選ぶ・今の馬のまま出る）</div>`
    + `<div class="ttr">${ZNS.map(n => btn(`${n}回${n >= ZMAX ? '（MAX）' : ''} → ${P(ZV(n))}`, 'prize', { z: { k: 'zn', n } }, 'z')).join('')}${btn('くじどおり（1回ごとに60%）', 'prize', { z: { k: 'zn' } }, 'z')}</div>`
    + `<p>本番はPUSH 1回ごとに1/1069で入るよ（高確ゾーン・幻の馬・神様馬の間は1/969）。レバーをタップ → 60% で ＋2,000P上乗せ・失敗で終わり・12回続けて上乗せでMAX 25,000P。</p>`
    + `<div class="ttg">🔥 激馬熱馬（40,000P・今の馬のまま出る）</div>`
    + `<div class="ttr">${btn('激馬熱馬（PUSHでプチュン → 天国 → 40000P獲得）', 'prize', { z: { k: 'gk' } }, 'g')}</div>`
    + `<p>本番は抽選1回ごとに1/299999。お世話チャレンジで出すときは下の ④ の「激馬熱馬」（馬バレがプチュン →「保留結果を見る」で天国）。</p>`
    + `<div class="ttg">🌙 幻の馬がいる間のルーレット（押すと幻の馬が来る）</div>` + rtRows('maboroshi', 'v')
    + `<div class="ttg">✨ 神様馬がいる間のルーレット（押すと神様馬が来る）</div>` + rtRows('kamisama', 'k') + `</div>`
    + `<div class="tts" data-sec="other"><h3>③ その他の当たり・めずらしい動き</h3>`
    + `<p>どれも次の1回だけ。</p>`
    + `<div class="ttg">撫でる（ハート10個の抽選）</div>`
    + `<div class="ttr">${btn('当たり → ぴょん！（トークン +5）', 'heart', { win: true })}${btn('ハズレ → ふぅ〜', 'heart', { win: false })}</div>`
    + `<p>ハートを9個にするよ。1回撫でる（3回なぞる）とハートが1個出て、抽選が始まるよ。お世話トークンが20こ以上のときは、10個たまっても抽選は待ち（PUSHを押して20個を切ると始まる）。すぐ試すときは下の「19個に」。</p>`
    // 第4.320版：撫でる 1回（開いて 閉じるまで）の ハートの 数
    + `<div class="ttr">${[0, 1, 2, 3].map(n => btn('次の撫でる：' + (n ? 'ハート' + n + '個' : 'ハートなし'), 'pheart', { n })).join('')}</div>`
    + `<div class="ttr">${btn('ハートの時計を3分進める（＋3）', 'hahead')}${btn('首をかしげる「？」', 'flag', { k: 'rare', v: true })}</div>`
    + `<p>ハートは何もしなくても3分ごとに3個ずつたまるよ（自動は7個まで）。「3分進める」で待たずに試せるよ。</p>`
    + `<div class="ttg">ご飯</div>`
    + `<div class="ttr">${btn('金のご飯（仲良し +3）', 'flag', { k: 'gold', v: true })}${btn('おかわりの目', 'flag', { k: 'beg', v: true })}</div>`
    + `<div class="ttg">お掃除</div>`
    + `<div class="ttr">${btn('ゴミを出す', 'trash')}${btn('うんちをさせる', 'poop', { gold: false })}${btn('金のうんちをさせる', 'poop', { gold: true })}${btn('ほうきをかじる', 'flag', { k: 'nibble', v: true })}</div>`
    + `<div class="ttg">呼ぶ</div>`
    + `<div class="ttr">${Object.keys(CALL).map(k => btn(CALL[k], 'flag', { k: 'call', v: k })).join('')}</div>`
    + `<div class="ttg">チャンス・トークン</div>`
    + `<div class="ttr">${btn('高確ゾーン（お世話 5回）', 'high')}${btn('お世話トークンを25個に', 'tokens')}${btn('お世話トークンを19個に', 'tokens', { n: 19 })}${btn('お世話トークンを0個に', 'tokens', { n: 0 })}${btn('トークンの時計を8分進める（＋5）', 'ahead')}</div>`
    // 第4.320版：お知らせ（お世話トークンが 25個・金のうんち）
    + `<div class="ttg">お知らせ</div>`
    + `<div class="ttr">${btn('10秒後に「お腹が減ってるよ」', 'noti', { k: 'full' })}${btn('10秒後に「うんが良さそうだ」', 'noti', { k: 'gold' })}</div>`
    + `<p>押すとトレーニングセンターが閉じるよ。すぐホーム画面に戻ると、10秒後にお知らせが届くよ（通知がオフのときは、アプリに戻ったときに画面の上に出るよ）。</p>`
    + `<p>お世話トークンの購入は、下の列の1番右の「お世話トークン購入」から（テスト版のポイントで買えるよ。ポイントは設定の「テスト版の道具」で足せるよ）。</p>`
    // 第4.252版：育つ（第4.322版：50回ごと・いちばん 大きく なってから 400回で 次の 色の 子）。抽選の 間は 育たない（抽選が おわってから テロップと 音）
    + `<div class="ttg">育つ（50回ごと・一番大きくなったら400回）</div>`
    + `<div class="ttr">${btn('次の成長の1回前に', 'grow', { k: 'next' })}${btn('次の色の子の1回前に（649回）', 'grow', { k: 'switch' })}</div>`
    + `<p>あと1回お世話（PUSH・お世話チャレンジの玉）をすると育つよ。抽選の間は育たないで、抽選が全部終わってから「大きく育ったよ」（音つき）。</p></div>`
    // 第4.173版：お世話チャレンジ（玉を 落とす 台：tc_drop.js）。お世話を とばして 台を すぐ 開く・玉ごとの 馬バレの 色を えらぶ（中身は 本番の 当たり：tc_app.js の TEST.drop）
    + `<div class="tts" data-sec="drop"><h3>④ お世話チャレンジ（玉を落とす台）</h3>`
    + `<p>お世話をとばして台をすぐ開くよ。選んだ色の馬バレが玉の順に出る（中身は本番の当たり：「保留結果を見る」で本番と同じように受け取る）。選んでいない玉はいつものくじ。お世話トークンが5個ないときは25個にするよ。</p>`
    + `<div class="ttr">${btn('くじどおりで開く', 'drop', { l: [] }, 'n')}${btn('全部外れ', 'drop', { l: [0, 0, 0, 0, 0] }, 'n')}</div>`
    + `<div class="ttg">1こめの玉の馬バレ（いつもの馬）</div>`
    + `<div class="ttr">${DROPS.map(([c, nm, what]) => btn(`${nm}（${what}）`, 'drop', { l: [c], h: 'normal' })).join('')}</div>`
    + `<div class="ttg">5個まとめて（いつもの馬）</div>`
    + `<div class="ttr">${btn('青 → 緑 → 紫 → 赤 → 金', 'drop', { l: [1, 2, 3, 4, 5], h: 'normal' })}${btn('虹 → 外れ → 青 → 金 → 赤', 'drop', { l: [6, 0, 1, 5, 4], h: 'normal' })}${btn('青 5こ（10・50・100・200・300P）', 'drop', { l: [10, 50, 100, 200, 300].map(v => ({ k: 'pt', v })), h: 'normal' })}</div>`
    + `<div class="ttg">馬がいる間のルーレット（押すとその馬が来る）</div>`
    + `<div class="ttr">${btn('🌙 金（幻の馬のルーレット）', 'drop', { l: [{ k: 'rt', tier: 'maboroshi', v: [800, 1600] }], h: 'maboroshi' }, 'v')}${btn('✨ 虹（神様馬のルーレット）', 'drop', { l: [{ k: 'rt', tier: 'kamisama', v: [2000, 4000] }], h: 'kamisama' }, 'k')}</div>`
    + `<p>色：青＝10〜300P・緑／紫／赤＝ルーレット（800か1600／1600か3200／3200か6400）・金＝幻の馬のルーレットとポイント特化ゾーン・虹＝神様馬のルーレットとチケット・激馬熱馬＝40,000P（馬バレがプチュン → 激馬熱馬の絵）。</p></div>`
    // 第4.280版：射的抽選（ウルトラパック：tc_shoot.js）。お世話を とばして すぐ 開く・当てた お皿の 馬バレの 色を えらぶ（中身は 本番の 当たり：tc_app.js の TEST.shoot）
    + `<div class="tts" data-sec="shoot"><h3>⑤ 射的抽選（ウルトラパック）</h3>`
    + `<p>お世話をとばして射的抽選をすぐ開くよ（ウルトラパックを買っていないと開かない）。選んだ色の馬バレが、当てたお皿の順に出る（中身は本番の当たり）。選んでいないお皿はいつものくじ。</p>`
    // 第4.283版（まさちゃん 2026/12/12 23:54「射的抽選のやつ入ってなくない？」）：ウルトラパックを 買ったことに する（App Storeの 買い物は しない・設定の「テスト版の道具」と 同じ：points_ui.js の TengelTestUltra）
    + `<div class="ttg">ウルトラパック（App Storeの買い物はしない）</div>`
    + `<div class="ttr">${btn('🎁 ウルトラパックを買ったことにする', 'ultra', null, 'n')}</div>`
    + `<p>買う前は、左下の「お世話チャレンジ」の後ろに🔒の「射的抽選」（押すとウルトラパックの案内：第4.283版）。買ったことにすると、入れ替えボタンで射的抽選を前に出して遊べるよ。</p>`
    + `<div class="ttr">${btn('くじどおりで開く', 'shoot', { l: [] }, 'n')}${btn('全部外れ', 'shoot', { l: [0, 0, 0, 0, 0] }, 'n')}</div>`
    + `<div class="ttg">1枚めのお皿の馬バレ（いつもの馬）</div>`
    + `<div class="ttr">${DROPS.map(([c, nm, what]) => btn(`${nm}（${what}）`, 'shoot', { l: [c], h: 'normal' })).join('')}</div>`
    + `<div class="ttg">5枚まとめて（いつもの馬）</div>`
    + `<div class="ttr">${btn('青 → 緑 → 紫 → 赤 → 金', 'shoot', { l: [1, 2, 3, 4, 5], h: 'normal' })}${btn('虹 → 外れ → 青 → 金 → 赤', 'shoot', { l: [6, 0, 1, 5, 4], h: 'normal' })}</div></div>`
    // 第4.323版：脚質・トレーニング・レース（tc_app.js の TEST.run）
    + `<div class="tts" data-sec="run"><h3>⑥ 脚質・トレーニング・レース</h3>`
    + `<div class="ttg">解放（5段階目の大きさ・お世話200回）</div>`
    + `<div class="ttr">${btn('解放の1回前に（199回）', 'run', { k: 'open' })}${btn('すぐ5段階目に（出走権6枚）', 'run', { k: 'adult' })}</div>`
    + `<div class="ttg">脚質のメーター（50回ごと・全部で6回）</div>`
    + `<div class="ttr">${btn('次のメーターの1回前に', 'run', { k: 'marks' })}${RUN_M.map((m, i) => btn(m.join('・'), 'run', { k: 'm', v: m, i })).join('')}</div>`
    + `<p>数は「逃げ・先行・差し・追込」の順だよ。「1回前に」の後、エサ・リンゴ・ニンジン・お掃除のどれかをする（PUSH1回）と、その脚質が伸びるよ。</p>`
    + `<div class="ttg">トレーニングトークン（10個で1/5の抽選）</div>`
    + `<div class="ttr">${btn('9個に（次で当たり）', 'run', { k: 'tr', v: 1 })}${btn('9個に（次でハズレ）', 'run', { k: 'tr', v: 0 })}${btn('時計を3分進める（＋3）', 'run', { k: 'ahead' })}</div>`
    + `<div class="ttg">達成の回数（10個たまった回数）</div>`
    + `<div class="ttr"><span class="ttl">仲良し（本気スイッチ）</span>${[0, 9, 10, 19, 20, 29, 30].map(n => btn(n + '回', 'run', { k: 'bond', v: n })).join('')}</div>`
    + `<div class="ttr"><span class="ttl">トレーニング（努力スイッチ）</span>${[0, 4, 5, 9, 10, 14, 15].map(n => btn(n + '回', 'run', { k: 'train', v: n })).join('')}</div>`
    + `<div class="ttg">レース</div>`
    + `<div class="ttr">${btn('出走権6枚・第1戦から', 'run', { k: 'tickets' })}${btn('次のレースは1着', 'run', { k: 'win' })}${btn('次のレースは負け', 'run', { k: 'lose' })}</div>`
    + `<div class="ttr">${btn('応援で逆転勝ち', 'run', { k: 'cheer' })}${btn('応援は発動・逆転はなし', 'run', { k: 'cheer0' })}</div>`
    + `<p>本番は枠番を引くときの抽選と、16頭のレースで決まるよ。1着・負けを選んでも、レースの流れとポイントは本番と同じ。</p>`
    + `<p>応援の2つは、レース中に「応援する！」を押すと「応援発動！」になるよ（本番は1回ごとに1/15で発動、発動したら1/3で逆転1着）。</p></div>`      // 第4.324版
    // 第4.330版：馬バトル（tc_duel.js）を 1人で 試す
    + `<div class="tts" data-sec="duel"><h3>⑦ 馬バトル</h3>`
    + `<div class="ttr">${btn('友達とバトルを1人で試す', 'duel', { k: 'near' })}${btn('すぐ対戦を1人で試す', 'duel', { k: 'quick' })}${btn('トークン5個チケットを1枚もらう', 'duel', { k: 'tk' })}</div>`
    + `<p>1人で試す時の相手は、テスト用の馬（自分で出走・応援・もう1回に答えるよ）。勝ち負けの決まり方とご褒美は本番と同じ。5段階目の大きさの馬で使えるよ。</p></div>`;

  // 第4.330版：馬バトルの テスト用の 相手（つなぐ 部品の 形）
  function bot() {
    const L = { onText: null, onLost: null, close() { } }, say = (x, ms) => setTimeout(() => { if (L.onText) L.onText(JSON.stringify(x)); }, ms), pick = a => a[Math.floor(Math.random() * a.length)];
    L.send = t => { let x = null; try { x = JSON.parse(t); } catch (e) { return; } if (x.t === 'up') { L.g = x.g; say({ t: 'rd', g: x.g }, 2500); } else if (x.t === 'go') { say({ t: 'ch', g: L.g, s: 0 }, 9500); say({ t: 'cl', g: L.g, s: [0] }, 24500); } else if (x.t === 'ag') say({ t: 'ag' }, 900); };
    say({ t: 'in', v: TengerDuel.V, g: 'hb', p: { name: 'テストの相手', coat: pick(tengerSkills.coats), bond: pick([0, 10, 20, 30]), training: pick([0, 5, 10, 15]), meters: pick([[4, 2, 1, 1], [1, 4, 2, 1], [1, 1, 4, 2], [2, 1, 1, 4], [2, 2, 2, 2]]) } }, 600); return L;
  }
  let root = null, api = null, busy = false;
  function style() { if (!document.getElementById('tct-css')) { const st = document.createElement('style'); st.id = 'tct-css'; st.textContent = CSS; document.head.appendChild(st); } }
  // 上の 帯に 入れる 入口の ボタン（tc_app.js が 画面を 作る ときに よぶ：data-tc="test" を 押すと 道具箱）
  function head() { style(); return `<button type="button" class="tctt" data-tc="test" aria-label="テスト版の道具">🧪 テスト</button>`; }
  function build(el) {
    style();
    root = document.createElement('div'); root.id = 'tct'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'テスト版の道具');
    root.innerHTML = `<div class="ttk"></div><div class="tth"><div class="ttd"><b>🧪 テスト版の道具</b><button type="button" class="ttx" aria-label="閉じる">✕</button></div><div class="tty">${BODY()}</div></div>`;
    el.appendChild(root);
    root.querySelector('.ttx').addEventListener('click', close);
    root.querySelector('.ttk').addEventListener('click', close);
    for (const ev of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) root.addEventListener(ev, e => e.stopPropagation());      // 下の フィールド（撫でる・ほうき）へ とどけない
    root.addEventListener('click', e => {
      const b = e.target.closest('.ttb'); if (!b || busy) return;
      if (b.dataset.a === 'skip') { skip = !skip; try { localStorage.setItem(SKIP_KEY, skip ? '1' : '0'); } catch (x) { /* おぼえられなくても 動く */ } b.setAttribute('aria-pressed', String(skip)); b.textContent = skipLabel(); return; }      // スイッチ：道具箱は 閉じない
      act(b.dataset.a, b.dataset.o ? JSON.parse(b.dataset.o) : {});
    });
  }
  const BUSY0 = 'お世話が終わったら\nもう一度押してね', BUSY_PUSH = '先にPUSHを押して\nからもう一度\n押してね';      // 第4.159版：お世話の あとの PUSH が 出て いる 間も「途中」
  const busyMsg = () => { try { return api && api.info().push ? BUSY_PUSH : BUSY0; } catch (e) { return BUSY0; } };
  async function act(a, o) {
    busy = true;
    try {
      let m = null;
      if (a === 'visit') {
        close();
        const r = await api.visit(o.k);
        m = r === 'busy' ? busyMsg() : r === 'same' ? `もう${HORSE[o.k || 'normal']}が\nいるよ` : null;      // 来た・帰った お知らせは 本番の もの（tc_app.js）
      } else if (a === 'prize') {
        close();
        if (o.z === 'lot') { await api.prize(undefined); m = '当たりは\nいつものくじに\n戻したよ'; }
        else {
          const before = api.info().visit, r = await api.prize(o.z, o.h), now = api.info().visit;
          // 第4.165版：スイッチが オンなら お世話を とばして PUSH を すぐ 出す（もう 出て いる ときは その PUSH で 出る）
          const pushed = r !== 'busy' && r !== 'off' && skip && (api.info().push || api.push() === 'ok');
          m = r === 'busy' ? busyMsg() : (before !== now ? `${HORSE[now || 'normal']}に\n変わったよ\n` : '') + (pushed ? `PUSHを押すと\n${zLines(o.z)}` : `次のPUSHは\n（ご飯・お掃除の後）\n${zLines(o.z)}`);
        }
      } else if (a === 'heart') {
        close();
        const r = api.heart(o.win);
        m = r === 'busy' ? busyMsg() : `ハートを9個に\nしたよ\n1回撫でると抽選\n→ ${o.win ? 'ぴょん！' : 'ふぅ〜'}` + (api.info().stock >= 20 ? '\n（今はトークンが\n20こ以上：抽選は\n20個を切ってから）' : '');
      } else if (a === 'flag') {
        close(); api.flag(o.k, o.v);
        m = o.k === 'gold' ? '次のご飯は\n金色だよ\n（エサ・リンゴ・\nニンジンどれでも）'
          : o.k === 'beg' ? '次のご飯のあと\n「おかわりの目」が\n出るよ'
          : o.k === 'rare' ? '次に撫でると\n首をかしげるよ'
          : o.k === 'nibble' ? '次のお掃除で\nほうきをかじるよ\n（馬の顔の近くで\n2つ目を片付ける）'
          : `次の「呼ぶ」は\n「${CALL[o.v]}」だよ`;
      } else if (a === 'trash') {
        close(); const r = api.trash();
        m = r === 'busy' ? busyMsg() : r === 'have' ? 'ゴミはもう\n出ているよ' : null;      // 出た お知らせは 本番の もの
      } else if (a === 'poop') {
        close(); const r = api.poop(o.gold);
        m = r === 'busy' ? busyMsg() : r === 'full' ? 'うんちは3個まで\n（先にお掃除）'
          : (o.gold ? 'もうすぐ\n金のうんちをするよ\n（お掃除すると\n高確ゾーン）' : 'もうすぐ\nうんちをするよ');
      } else if (a === 'high') { close(); api.high(); m = '高確ゾーン\n（お世話 5回）を\n付けたよ'; }
      else if (a === 'tokens') { close(); api.tokens(o.n); m = `お世話トークンを\n${o.n == null ? 25 : o.n}個にしたよ`; }
      else if (a === 'push') { close(); const r = api.info().push ? 'have' : api.push(); m = r === 'busy' ? busyMsg() : r === 'have' ? 'PUSHはもう\n出ているよ' : 'PUSHを出したよ\n（お世話をとばした）'; }
      else if (a === 'grow') { close(); const r = api.grow(o.k); m = r === 'busy' ? busyMsg() : r && r.cares != null ? `お世話を\n${r.cares}回にしたよ\n（あと1回で${o.k === 'switch' ? '次の色の子' : '育つ'}）` : null; }      // 第4.252版
      else if (a === 'ahead') { close(); const r = api.ahead(8); m = r === 'max' ? 'お世話トークンは\nもう最大だよ' : 'トークンの時計を\n8分進めたよ\n（＋5）'; }
      else if (a === 'pheart') { close(); const r = api.petHearts(o.n); m = r === 'busy' ? busyMsg() : `次に撫でると\n${o.n ? `ハートが${o.n}個\n出るよ` : 'ハートは\n出ないよ'}`; }      // 第4.320版
      else if (a === 'noti') { close(); m = api.noti(o.k) === 'busy' ? busyMsg() : null; }      // 第4.320版
      else if (a === 'hahead') { close(); const r = api.heartAhead(3); m = r === 'max' ? 'ハートはもう\n7個以上あるよ\n（自動は7個まで）' : 'ハートの時計を\n3分進めたよ'; }      // 第4.319版
      else if (a === 'run') {      // 第4.323版
        close(); const r = api.run(o.k, o.k === 'tr' ? !!o.v : o.v);
        m = r === 'busy' ? busyMsg() : r === 'lock' ? '先に「すぐ5段階目に」を\n押してね' : r === 'max' ? 'トークンはもう\n9個以上あるよ' : r !== 'ok' ? null
          : ({ open: 'お世話を199回にしたよ\n（あと1回で解放）', adult: '5段階目の大きさに\nしたよ', marks: 'あと1回お世話すると\nメーターが伸びるよ', m: `メーターを\n${(o.v || []).join('・')}\nにしたよ`, tr: `トークンを9個にしたよ\n1回トレーニングすると抽選\n→ ${o.v ? '当たり' : 'ハズレ'}`, ahead: 'トークンの時計を\n3分進めたよ',
            bond: `仲良しの達成を\n${o.v}回にしたよ`, train: `トレーニングの達成を\n${o.v}回にしたよ`, tickets: '出走権を6枚にしたよ\n（第1戦から）', win: '次のレースは1着だよ', lose: '次のレースは負けるよ', cheer: '次のレースで\n応援すると\n逆転1着だよ', cheer0: '次のレースで\n応援すると発動\n（逆転はしない）' })[o.k];
      }
      else if (a === 'duel') { close(); const r = api.duel(o.k); m = r === 'busy' ? busyMsg() : r === 'lock' ? '先に「すぐ5段階目に」を\n押してね' : r === 'ok' && o.k === 'tk' ? 'トークン5個チケットを\n1枚もらったよ' : null; }      // 第4.330版
      else if (a === 'drop') { close(); const r = await api.drop(o.l || [], true, o.h); m = r === 'busy' ? busyMsg() : r === 'none' ? 'お世話チャレンジの\n絵が入っていないよ' : null; }
      else if (a === 'ultra') { close(); const f = window.TengelTestUltra, r = f ? await f() : 'no'; m = r === 'ok' ? 'ウルトラパックを\n買ったことにしたよ\n（射的抽選が\n遊べるよ）' : r === 'had' ? 'ウルトラパックは\nもう買ったことに\nなっているよ' : '買ったことに\nできなかったよ'; }      // 第4.283版
      else if (a === 'shoot') { close(); const r = await api.shoot(o.l || [], true, o.h); m = r === 'busy' ? busyMsg() : r === 'none' ? '射的抽選は\nウルトラパックを\n買うと遊べるよ\n（上の「買ったことにする」）' : null; }      // 第4.280版      // 第4.173版：台を すぐ 開く
      if (m) api.msg('🧪 ' + m, 3.6);
    } catch (e) { try { api.msg('🧪 うまく\nいかなかったよ', 3.4); } catch (x) { /* なし */ } }
    finally { busy = false; }
  }
  function paintNow() {
    const el = root && root.querySelector('[data-now]'); if (!el || !api) return;
    const i = api.info(), fl = Object.keys(i.flags || {}).map(k => k === 'call' ? `呼ぶ＝${CALL[i.flags.call]}` : k === 'win' ? `ハートの抽選＝${i.flags.win ? 'ぴょん！' : 'ふぅ〜'}` : FLAG[k] || k);
    if (i.gold) fl.push('金のうんち');
    el.innerHTML = `今の馬：<b>${i.visit ? `${i.visit === 'kamisama' ? '✨ ' : '🌙 '}${HORSE[i.visit]}</b>（残り ${Math.ceil((i.left || 0) / 60)}分）` : `${HORSE.normal}</b>（${esc(i.color)}・お世話 ${i.cares}回）`}<br>`
      + `トークン ${i.stock}・ハート ${i.heart}・高確 ${i.high}・ゴミ ${i.trash}・うんち ${i.poops}・チケット ${i.tickets}<br>`
      + (i.run ? `脚質 ${TCRun.STYLE.map((s, k) => s + i.run.m[k]).join('・')}・大きさ ${i.lv + 1}段階目<br>達成 仲良し${i.run.bond}回／トレーニング${i.run.train}回・トレーニングトークン ${i.tr}・出走権 ${i.run.tk}（${i.run.places.length}戦すみ）${i.race ? `・次のレース＝<b>${{ win: '1着', lose: '負け', cheer: '応援で逆転', cheer0: '応援は発動・逆転なし' }[i.race]}</b>` : ''}<br>` : '')
      + `次のPUSH（ご飯・お掃除の後）：<b>${esc(zName(i.prize))}</b>`
      + (fl.length ? `<br>次の1回：<b>${esc(fl.join('・'))}</b>` : '');
  }
  function open(el, a) { api = a; if (!root) build(el); paintNow(); root.querySelector('.tty').scrollTop = 0; root.style.display = 'flex'; }
  function close() { if (root) root.style.display = 'none'; }
  function isOpen() { return !!root && root.style.display !== 'none'; }
  return { bot, open, close, isOpen, head, PTS, RTS, ZNS, ZV, DROPS, zName, get skip() { return skip; }, get el() { return root; } };
})();
