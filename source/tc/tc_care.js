// トレーニングセンターの お世話（撫でる・食事・掃除）の 演出：馬の 上に 重ねる 紙の 絵（2D キャンバス）
//   11/09 08:29 まさちゃん「お世話のアイディア全部組み込んで！」
//   ・絵は ぜんぶ 計算で 描く 折り紙ふう（紙の 手・ハート・札・きらきら）。下の ボタンの 絵は かり（まさちゃんの アイコン 待ち）
//   ・撫でる：指で なぞると 紙の 手が ついてくる。3回 なでると 撫でる 1回 → なかよしハート +1
//       体の 場所で 反応が かわる：頭 → すりすり・首 → しっぽ ふりふり・背中 → ぐーっと のび・鼻 → ぷしゅっ
//       時間帯：朝 → 手を 出すと 元気に うなずく・夕方 → ゆったり よりかかる・夜 → あくび（第4.156版：あくびの あと ねむる のは やめた）
//       育ち：小さい ころ（1〜2段目）→ はしゃぐ（とばない）・大きく なると → 手の 方へ 顔を よせる
//       たまに（1/20）：首を かしげる
//   ・なかよしハート（11/09 08:37 まさちゃん）：ハートは 1分に 5こまで（6回目からは ハートなし ※仮）
//       第4.151版（11/11 09:07 まさちゃん「撫でるは、連続で5回までにして！7秒間は5回撫でたら撫でられないように！」「呼ぶ、も連続で5回まで！5回超えたら7秒間はできない」）：
//         撫でる・呼ぶは つづけて 5回まで（RULE.streak）→ 5回目が おわったら 7秒（RULE.cool）できない（ボタンに 残りの 秒）。7秒 あけたら 数え直し。前は 撫でる たびに 7秒
//         つづけて 撫でた ときは 前の 反応を すっと 止めて 新しい 反応に かえる（重ねない）・前の 回の あとの 動き（はしゃぐ・あくび・ねむる）は とり消す（petGen）
//         「ボタンを押してから行われるまでが遅すぎる」→ 撫でる・ごはんは 歩いて 来ない：その場で 横向きに なる（急ぎ足 HURRY 倍）・カメラは 押した ときから 寄る・仕上げの ズームは 待たない
//           （comeNear：押して から 撫でられる まで 約0.8秒。前は いちばん 手前まで 歩いて 来て 7〜15秒）。奥に いる ぶん 大きく 寄る（zCap）。
//           呼ぶ（近づく・甘える）は いちばん 手前まで 歩かない（approach：いまの 所から STEP_Y だけ 手前）・ごはんと おそうじの 出だしの 待ちも 短く
//         09:45「トレーニングセンターの掃除した後の花消して！掃除した後のエフェクトは特にいらない！」→ おそうじの あとの お花と 地面の キラッ は 出さない（「きれい！」の 札 だけ）。
//           おそうじの あと 馬が くんくん しに 行く 間も、ボタンを 押せば すぐ 次の お世話が 始まる（cancelAfter）
//         「連続で撫ですぎると、馬がバグる。撫でたあとのごろんをすると、馬が宙に少し浮き、地面と空中をいったりきたりする」→
//           もと：10こ目の ハートの 反応（のび 4.6秒・小さい 馬の はしゃぐ）が ごろん（横に なる）と 重なって、横に なった まま 体が はずんで いた。
//           抽選は 反応が おわって から・はしゃぐ／あくび などは 抽選の ときは 出さない・横に なる 間は お世話の 反応を 止める（tc_horse.js）
//       10こで 1/66 の 抽選 → 当たり：ぴょん ＋ お世話 5回 解放／ハズレ：ふぅ〜（どちらも 少し しゃがんで ためてから）
//       第4.230版（まさちゃん 2026/11/27 00:29「撫でるのハート10個でお世話トークン抽選の確率を1/22に変更して！」）：1/66 → 1/22（RULE.win）。お世話トークンが たまる のは 8分ごとに 5つ（RULE.stockEvery 480秒：tc_app.js の TOKEN_MIN）
//       第4.156版（まさちゃん 2026/11/12 04:20「トレーニングセンターの馬の寝転ぶ演出は全部消して！」）：ハズレの ごろん・夜の ねむる を なくした（横に なる 動きは どこにも 出ない）
//       第4.264版（まさちゃん 2026/12/05 09:34「仲良しハート10個貯まったらお世話トークン抽選するやつ、1/6にして！ あと撫でるは、一回に貯められるハートを3つまでにして、
//         インターバルを5分から3分に変更して！ あと、今までは撫でた回数でハートが溜まっていたけど、1回ハートが出たらその1回でハートが3個貯まる仕組みにして！」）：
//         ・抽選 1/22 → 1/6（RULE.win）
//       第4.292版（まさちゃん 2026/12/15 20:27「撫でるのお世話トークン抽選、確率1/4にして！」）：ハート 10こで の 抽選 1/6 → 1/4（RULE.win）。当たり・ハズレの 動き・トークン ×5 は 前の まま
//         ・前は 撫でる 1回（3回 なでる）ごとに ハート ＋1（1分に 5こまで）→ ハートが 出る ときは 1回で ＋3（RULE.heartGive）・つぎに 出るのは 3分 あと（RULE.heartEvery 180秒）
//           ＝ 3分に 3こまで。3分の あいだに 撫でても ハートは 出ない（お知らせ「ハートは 3分に 3個まで（あと …）」：反応は いつも どおり）
//         ・3分は 本当の 時刻（アプリの もどらない 時計 O.now ＝ tc_app.js の tnow）で 数えて、さいごに ハートが 出た 時刻（S.heartAt）を おぼえる（st.heartAt：とじて 開き直しても 数える）
//         ・10この 手前（8こ・9こ）で 出た ときは 10こまで（あまりは 入らない）
//       第4.319版（まさちゃん 2026/12/24 12:20「トレーニングセンターの仲良しハート、3分に一回3個自動で貯まるようにできる？自動で貯めるのは最大7個までにして！」）：
//         ・何も しなくても ハートが 時間で たまる：3分ごとに ＋3（RULE.autoEvery・autoGive）・自動で たまるのは 7こまで（RULE.autoMax）。とじて いる 間も 進む（お世話トークンと 同じ 数え方：tc_app.js の heartAccrue）
//         ・7こ 以上（撫でた・金の ごはんで 8こ・9こ・10こ）の ときは 自動では ふえない（へりも しない）。のこりは 撫でて 10こに すると 抽選
//         ・撫でて ハートが 出るのは 前と 同じ（3分に 1回・＋3：S.heartAt）＝ 自動の 時計（st.hauto）とは べつ。お知らせの 文は「撫でるハートは3分に1回（あと …）」に（自動でも ふえる ので「3分に3個まで」は あわない）
//       第4.320版（まさちゃん 2026/12/27 11:01「トレーニングセンターの撫でるは、少しルールを変更したい！ ハートを貰える時間に制限を無くして！ そのかわり一回にハートが貰える最大が３つにして！
//         撫でるを開いて閉じるまでで1回計算 1/2でハート1個 1/5でハート2個 1/8でハート3個」）：
//         ・3分に 1回 の 制限を なくした（RULE.heartEvery・heartGive・S.heartAt は なし）
//         ・撫でるを 開いて 閉じるまでに 1回 だけ くじ（3回 なでた とき）：1/2 → 1こ・1/5 → 2こ・1/8 → 3こ・のこり（17.5%）は なし（RULE.petHearts・petRoll・S.petDraw）。平均 1.275こ
//         ・同じ 回の 中で つづけて 撫でても ハートは もう 出ない（お知らせ「ハートは、開くたびに1回だけだよ」・反応は いつも どおり）。閉じて また 開けば 何回でも
//         ・時間で たまる ＋3（7こまで）・10この 抽選 1/4・つづけて 5回 → 7秒 休みは 前の まま
//       ※ぴょんは 当たりの 合図 なので、ほかの 場面では とばない（小さい 子の はしゃぎも とばない）
//   ・お世話の ストック（お世話トークン）：8分ごとに +5・最高 25（第4.230版：5分 → 8分・第4.165版：10分 → 5分。数えるのは tc_app.js。下の 列の 1番 右の「お世話トークン購入」から ポイントで 買える：tc_buy.js）
//   ・ちかちか しない（光らせない・ふくらむ ものは ゆっくり）
//   TCCare.init(o)・TCCare.pre(t, dt)（馬を 動かす 前）・TCCare.post(t)（馬を 描いた あと）・TCCare.input(kind, x, y, t)（フィールドの 絵の px）
//   見本：preview3d.html?care=pet_a など（決まった 指の 動きを 時間で 流す・音の きっかけは window.__events()）
//   ・撫でる の 流れ（11/09 09:23 まさちゃん → 第4.151版で 早く）：ボタンを 押す → 馬が その場で 横向きに なる（前は 画面の いちばん 手前まで 歩いて 来た）
//       → 画面が ふわっと ズーム（ゲージ・ボタンは ズーム しない）→ 撫でる → 反応が 終わったら ゆっくり もとに もどる
//   ・呼ぶ（11/09 09:27 まさちゃん）：近づいて くる／振り向く／甘える を ランダム（1/3 ずつ：09:35 まさちゃん「それでいいよ！」）
//   ・ごはん（お世話トークン 1つ）：エサ・リンゴ・ニンジンから えらぶ（今日の 好物は 日ごとに かわる）
//       エサ → その場で バケツから もぐもぐ（3回で からっぽ）→ ぺろっ／リンゴ・ニンジン → 手から 3口（シャクッ）
//       好物 → 大よろこび・金のニンジン（ニンジンの 1/30）→ なかよし +3・ときどき おかわりの目（こちらを じっと 見る：見た目 だけ）
//       第4.230版（まさちゃん 2026/11/27 00:37「トレーニングセンター今ニンジンしか金色ないけど、りんごとバケツのエサも金色作れる？効果は金のニンジンと同じでいいから！」）：
//         金の リンゴ・金の エサ（バケツごと 金色）も 出る。どれも 1/30・なかよし +3・抽選を しない ごはんでは 出ない（金のニンジンと 同じ）。絵は 下の goldify
//       第4.168版（まさちゃん 2026/11/14 01:26「ごはんをあげたあと、おかわり？の時だけ抽選ボタンが出るのが遅すぎる。通常の時と同じ速度で表示して！」）：
//         前は おかわりの目が 出ると、なでて もらう（→ まんぞく）のを 6.5秒 まで 待って から おしまい ＝ お世話の あとの PUSH が その ぶん おそく 出て いた。
//         → 待たない：「おかわり…？」の 札と 目は 出す が、おしまいは いつもと 同じ 時（PUSH も 同じ はやさ）。なでて まんぞく、は なくした（PUSH が 出て いる 間は なでられない ため）
//   ・おそうじ（お世話トークン 1つ・第4.152版で 作り直し）：ゴミ（15分ごとに 5か所）か うんちが ある とき だけ。3D の ほうきで 山を 押して 3D の ちりとりへ はき入れる
//       →「きれい！」の 札（地面の キラッ と 花は なし）→ うんちを 片付けた ときは 馬が くんくん・金のうんち（うんちの 1/20）→「運がついた！」高確ゾーン（お世話 5回）
//       ときどき 馬が ほうきを かじろうと する。前（〜第4.151版）：うんちを 3回 はく・うんちが ない 時は 季節の 落ち葉（いつでも できた）
//   ・お世話（ごはん・おそうじ）の 演出が おわったら、当たって いれば「ピロン」と ポイント
const TCCare = (() => {
  const TAU = Math.PI * 2, W = 1052, H = 1657;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const lerp = (a, b, u) => a + (b - a) * u, mixP = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  const backOut = x => { x = clamp(x, 0, 1); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const easeOut = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3), easeIO = x => { x = clamp(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
  const FONT = '"BIZ UDPGothic", BIZ, "Hiragino Sans", "Noto Sans CJK JP", sans-serif';
  const AP = p => (typeof window !== 'undefined' && typeof window.TC_ASSET === 'function') ? window.TC_ASSET(p) : p;      // 絵の 場所（アプリは 名前だけ）
  const RULE = { strokes: 3, strokeLen: 34, cool: 7, streak: 5, petHearts: [[1 / 2, 1], [1 / 5, 2], [1 / 8, 3]], max: 10, win: 1 / 4, unlock: 5, stockMax: 25, stockEvery: 480, stockStep: 5, lotStock: 20, autoEvery: 180, autoGive: 3, autoMax: 7, tr: { win: 1 / 5, autoEvery: 180, autoGive: 3, autoMax: 9 } };      // 第4.323版：tr＝トレーニングトークン（10こで 1/5 の 抽選・180秒ごとに ＋3・9こまで。1回の トレーニングで もらえる 数は 撫でると 同じ petHearts）      // 第4.320版：petHearts＝撫でる 1回（開いて 閉じるまで）の ハート：[確率, こ数]（heartEvery・heartGive は なくした）      // 第4.319版：auto…＝時間で たまる ハート（180秒ごとに ＋3・7こまで）      // 第4.292版：win 1/6 → 1/4      // 第4.264版：perMin 5（1分に 5こ）→ heartEvery 180秒・heartGive 3（3分に 1回 ＋3）・win 1/22 → 1/6      // 第4.230版：stockEvery 300 → 480秒（8分ごとに 5つ：tc_app.js の TOKEN_MIN と 同じ）・win 1/66 → 1/22／第4.165版：600 → 300秒／第4.159版（まさちゃん 11/12 10:37「お世話の最大トークン25回にして！」）：stockMax 20 → 25
  // 第4.321版（まさちゃん 2026/12/28 14:07「馬の動きの速度がゆっくり過ぎて元気が無いように見える… もっと現実的なリアルな動きの速度にして！」）：
  //   ふだんの 歩きを 本物の 常歩の 速さに した（tc_horse.js の WALK：1.17 → 1.68）ので、急ぎ足の 倍率は 2.8 → 2.0（進む 速さは 前と 同じくらい・足の 運びは 前より 自然に）。
  //   食べる・すりすり・のび などの 長さも 少しずつ 短く（動きを 速く した ぶん・待ち時間も 短く）
  const HURRY = 2.0, ZOOM_IN = 0.5, ZOOM_OUT = 0.6, NEAR_Y = 1040, STEP_Y = 230, ZOOM_MIN = 2.2, ZOOM_MAX = 2.7;
  //   第4.151版：急ぎ足（歩く・向きを かえる 速さの 倍）・ズームの 秒（前は 0.95）・呼ぶで 来る 所（いちばん 手前まで 歩かない：いまの 所から STEP_Y だけ 手前・NEAR_Y より 奥なら NEAR_Y まで）
  //   ズームの 上限：いちばん 手前まで 来た とき（2.2倍）と 同じ 大きさに 見える 倍率（奥に 立って いる ぶん 大きく 寄る・2.7倍まで）

  let g = null, G0 = null, G1 = null, HO = null, BR = null, O = {}, rnd = Math.random, apple = null, carrot = null, carrotG = null, bucket = null, BANNER = null, PROPS = null, appleG = null, PROPG = null;      // appleG・PROPG：金の リンゴ・金の バケツと エサ（第4.230版：はじめて 出た ときに 作る）
  const FRONT = { x: 526, y: 1372 };          // 画面の いちばん 手前（撫でる・呼ぶで 来る 所）
  function front() {                          // 大きな 馬（幻の馬・神様馬：5段階の 1.7倍）は 横向きで 画面に 収まる 所まで 下がる（11/09 11:38 まさちゃん「他の馬と同じ動きにして！」）
    let y = FRONT.y; while (y > 960 && TCHorse.scaleAt(HO, y) * 1.8 > 0.47 * W) y -= 8; return { x: FRONT.x, y, big: y < FRONT.y };      // 大きな 馬は まん中（頭も しっぽも 画面に 入る）
  }
  const BTN = { pet: [170, 1494], feed: [407, 1494], clean: [644, 1494], call: [881, 1494] }, BTN_R = 70, HELP = [678, 97];      // HELP：説明書の「？」
  // 第4.165版（まさちゃん 2026/11/13 12:36「お世話トークン購入のアイコンやっぱりこっちで！お世話とかのところに上手く入れられない？」・12:38「1番右側に入れて！」）：
  //   下の 列の 1番 右に「お世話トークン購入」（まさちゃんの 丸い 絵：tc_icon_buy2.webp）を 入れる。入れる とき（O.onBuy が ある ＝ アプリ）は お世話の 4つを 左へ つめる（BTN_X5）。
  //   12:46「周りの大きさと合わせて！バランス調整して！」：絵の 金の 輪を ほかの 丸と 同じ 大きさ（直径 140）・同じ 高さに。5つを 同じ 間かく（まん中から まん中 199・
  //   はしと すきまは 58〜59）で ならべ、下に ほかと 同じ 字で 名前「トークン購入」（はじめは 直径 216 で 名前なし＝ほかより 大きく、列が かたよって 見えた）
  const BTN_X5 = { pet: 128, feed: 327, clean: 526, call: 725 }, BUYG = { x: 924, y: 1494, d: 142, name: 'トークン購入' };      // d：絵の 幅（まわりに 少し 余白が ある ので 輪は 140）
  let buyIm = null;
  const S = { on: false, heart: 0, heartShow: 0, stock: 3, stockShow: 3, coolUntil: -1e9, coolFrom: -1e9, ses: null, hand: null, fx: [], ev: [], sched: [],
    greeted: false, busy: false, lot: null, holdUntil: -1, drainT: null, demo: null, t0: null, finger: null, readyT: null, stockBump: null,
    petN: 0, petLast: -1e9, petGen: 0, petDraw: false, callN: 0, callLast: -1e9, callCoolUntil: -1e9, callCoolFrom: -1e9,
    phase: 'idle', mode: null, route: null, zoom: { z: 1, cx: W / 2, cy: H / 2 }, zA: null, zB: null, zT0: 0, zDur: 1, marks: {}, press: { pet: -9, call: -9, feed: -9, clean: -9 }, petIdle: 0, callKind: null,
    chooser: null, feed: null, clean: null, fav: 'apple', high: 0, highBump: null, stockDrop: null, test: null, push: null, bulk: false, ask: null, askOut: null, withLot: true,
    tr: 0, trShow: 0, trDrainT: null, lotKind: null, gs: 'heart', gsFrom: null, gsT: -9, runK: 0, fitK: 0 };      // 第4.323版：tr＝トレーニングトークン・gs＝左上の 欄に 出て いる ゲージ（'heart'・'tr'）・runK／fitK＝2つの ボタン／脚質ボードの 出て いる 度合い　      // push＝お世話の あとの PUSH（第4.159版）・bulk＝トークンを まとめて 使う
  const POOP = [];          // うんちの 絵（おそうじで ほうきで 動かす とき）

  // ---------- 紙の 絵 ----------
  function tone(hex, k) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
    if (k >= 1) { const u = k - 1; r += (255 - r) * u; gg += (255 - gg) * u; b += (255 - b) * u; } else { r *= k; gg *= k; b *= k; }
    return `rgb(${r | 0},${gg | 0},${b | 0})`;
  }
  // 第4.177版：ゆっくり した ゆれ（ずっと つづく もの）は 時間を hz 回／秒に きざんで 動かす。きざみ 1つで 動くのは 画面の 1画素 ほど まで（0.4〜0.9画素：下の 3か所）なので 見た目は なめらかな まま、
  //   動かない コマは 前と 同じ 絵 ＝ 紙に 描かない（下の REC）。指に ついて 動く もの・押した ときの 動き・出る／消える 動きは きざまない（毎コマ）。
  //   きざみは 同じ 時計（t）の 30・15・7.5回／秒 ＝ たがいに そろう（別々の 時に 動いて 描き直しが ふえない）：PUSH 30回・降臨の バナー 15回・おそうじの「！」7.5回
  const tq = (t, hz) => Math.floor(t * hz) / hz;
  function pf(pts, fill) {            // 面（となりの 面との すきまが 見えない ように 同じ 色で ふちも ぬる）
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath();
    g.fillStyle = fill; g.fill(); g.strokeStyle = fill; g.stroke();
  }
  function polyP(q, x, y, r, n, rot) { q.beginPath(); for (let i = 0; i < n; i++) { const an = rot + i * TAU / n; if (i) q.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); else q.moveTo(x + Math.cos(an) * r, y + Math.sin(an) * r); } q.closePath(); }      // 角ばった 丸（折り紙の かじった あと）
  function line(a, b, col) { g.strokeStyle = col; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  function label(txt, x, y, size, fill, edge, ew, align) {
    g.font = `700 ${size}px ${FONT}`; g.textAlign = align || 'center'; g.textBaseline = 'middle';
    if (edge) { g.lineJoin = 'round'; g.lineWidth = ew; g.strokeStyle = edge; g.strokeText(txt, x, y); }
    g.fillStyle = fill; g.fillText(txt, x, y);
  }
  // 折り紙の ハート（左は 光が 当たって 明るく・右は かげ）
  const HP = [[0, 0.95], [-0.98, -0.02], [-1.0, -0.42], [-0.72, -0.82], [-0.3, -0.86], [0, -0.5], [0.3, -0.86], [0.72, -0.82], [1.0, -0.42], [0.98, -0.02]];
  function heart(x, y, r, rot, a, col) {
    if (a <= 0.003 || r <= 0.3) return;
    col = col || '#ff7aa6';
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot || 0); g.scale(r, r); g.lineWidth = 0.9 / r; g.lineJoin = 'round';
    const [B, L1, L2, L3, L4, C, R4, R3, R2, R1] = HP;
    pf([B, L1, C], tone(col, 1.05)); pf([L1, L2, L3, C], tone(col, 1.15)); pf([L3, L4, C], tone(col, 1.3));
    pf([B, C, R1], tone(col, 0.84)); pf([C, R3, R2, R1], tone(col, 0.93)); pf([C, R4, R3], tone(col, 1.05));
    g.lineWidth = 1.2 / r; line(B, C, 'rgba(120,40,70,0.22)'); line(L1, C, 'rgba(120,40,70,0.1)'); line(R1, C, 'rgba(120,40,70,0.12)'); line(L3, C, 'rgba(255,255,255,0.25)'); line(R3, C, 'rgba(120,40,70,0.1)');
    g.restore();
  }
  function heartSlot(x, y, r) {        // ハートの 入る 所（うすい 紙の くぼみ）
    g.save(); g.translate(x, y); g.scale(r, r); g.lineWidth = 2 / r;
    g.beginPath(); HP.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
    g.fillStyle = '#f6e2e6'; g.fill(); g.strokeStyle = '#e8c1cc'; g.stroke(); g.restore();
  }
  // 紙の 星（4つの 角）
  function star(x, y, r, rot, a, col) {
    if (a <= 0.003 || r <= 0.3) return; col = col || '#f5d06a';
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot || 0); g.lineWidth = 0.8;
    const k = 0.3;
    pf([[0, -r], [r * k, -r * k], [r, 0], [r * k, r * k], [0, r], [-r * k, r * k], [-r, 0], [-r * k, -r * k]], tone(col, 1.18));
    pf([[0, -r], [r * k, -r * k], [r, 0], [0, 0]], col); pf([[0, r], [-r * k, r * k], [-r, 0], [0, 0]], col);
    g.restore();
  }
  // 紙の 手（右手の こう・中指の 先が さわる 所：x,y）。s：大きさ・press：0 浮く〜1 さわる・open：0〜1 ひらく
  const HAND = (() => {
    const F = [[-0.335, 0.15, 0.215], [-0.105, 0.0, 0.225], [0.125, 0.08, 0.215], [0.34, 0.3, 0.19]], base = 0.76;
    const fingers = F.map(([cx, tip, w]) => ({
      L: [[cx - w / 2, base], [cx - w / 2, tip + w * 0.45], [cx - w * 0.2, tip], [cx, tip], [cx, base]],
      R: [[cx, base], [cx, tip], [cx + w * 0.2, tip], [cx + w / 2, tip + w * 0.45], [cx + w / 2, base]],
      k: [[cx - w / 2, tip + (base - tip) * 0.5], [cx + w / 2, tip + (base - tip) * 0.5]] }));
    const T = [[-0.47, 1.12], [-0.73, 0.82], [-0.8, 0.55], [-0.69, 0.46], [-0.56, 0.62], [-0.46, 0.8]];
    return { fingers, thumb: [[T[0], T[1], T[2], T[3]], [T[0], T[3], T[4], T[5]]],
      palm: [[[-0.47, 0.72], [0.47, 0.72], [0.0, 1.08]], [[0.47, 0.72], [0.5, 1.2], [0.28, 1.5], [0.0, 1.08]], [[-0.47, 0.72], [0.0, 1.08], [-0.27, 1.5], [-0.49, 1.18]], [[0.0, 1.08], [0.28, 1.5], [-0.27, 1.5]]],
      cuff: [[[-0.31, 1.45], [0.31, 1.45], [0.34, 1.62], [-0.34, 1.62]], [[-0.34, 1.62], [0.34, 1.62], [0.36, 1.82], [-0.36, 1.82]]] };
  })();
  let HAND_PATH = null, HAND_BB = null;
  function handPath() {                // 手の 形（1つの 形に まとめる）
    if (!HAND_PATH) {
      HAND_PATH = new Path2D(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const p of [...HAND.thumb, ...HAND.palm, ...HAND.cuff, ...HAND.fingers.flatMap(f => [f.L, f.R])]) {
        HAND_PATH.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) HAND_PATH.lineTo(p[i][0], p[i][1]); HAND_PATH.closePath();
        for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
      }
      HAND_BB = [x0, y0, x1, y1];
    }
    return HAND_PATH;
  }
  const HAND_SH = {};
  function handShadow(lv) {            // 手の かげ（ぼかした 絵を 5だんかい 先に 作って おく：ctx.filter は 使わない＝前の コマの 手が 消えずに のこる 不具合の 元・iPhone でも 重く ない）
    if (HAND_SH[lv]) return HAND_SH[lv];
    const path = handPath(), [x0, y0, x1, y1] = HAND_BB, S0 = 64, bl = (1.5 + 3.5 * lv / 4) * S0 / 62, pad = Math.ceil(bl * 3) + 2;
    const c = document.createElement('canvas'); c.width = Math.ceil((x1 - x0) * S0) + pad * 2; c.height = Math.ceil((y1 - y0) * S0) + pad * 2;
    const q = c.getContext('2d'), off = c.width + 60;
    q.shadowColor = '#2b1a0e'; q.shadowBlur = bl * 2; q.shadowOffsetX = off;      // 形は 絵の 外（左）に かいて、かげ だけを 絵の 中へ
    q.setTransform(S0, 0, 0, S0, pad - x0 * S0 - off, pad - y0 * S0); q.fillStyle = '#2b1a0e'; q.fill(path, 'nonzero');
    c._fix = true;                                    // 作った あと 中身が かわらない 紙（REC：書きとめた まま あとで 描いて よい）
    return (HAND_SH[lv] = { c, S0, ox: pad - x0 * S0, oy: pad - y0 * S0 });
  }
  function hand(x, y, s, rot, press, a, open) {
    if (a <= 0.003 || open <= 0.003) return;
    const lift = 1 - press, P = '#fdf1dd';
    const sh = handShadow(Math.round(clamp(lift, 0, 1) * 4));
    g.save(); g.globalAlpha *= a * (0.2 + 0.08 * press);
    g.translate(x + (4 + 12 * lift) * s / 46, y + (6 + 16 * lift) * s / 46); g.rotate(rot); g.scale(s * open / sh.S0, s / sh.S0); g.drawImage(sh.c, -sh.ox, -sh.oy);
    g.restore();
    g.save(); g.globalAlpha *= a; g.translate(x, y - 5 * lift * s / 46); g.rotate(rot); const sc = s * (1 + 0.05 * lift); g.scale(sc * open, sc); g.lineWidth = 0.9 / sc; g.lineJoin = 'round';
    const [c0, c1] = HAND.cuff; pf(c0, '#9fd0f0'); pf(c1, '#7db9e2'); g.lineWidth = 1.2 / sc; line([-0.34, 1.62], [0.34, 1.62], 'rgba(40,80,120,0.25)'); g.lineWidth = 0.9 / sc;
    const [p0, p1, p2, p3] = HAND.palm; pf(p0, tone(P, 1.04)); pf(p2, tone(P, 0.97)); pf(p1, tone(P, 0.88)); pf(p3, tone(P, 0.92));
    pf(HAND.thumb[0], tone(P, 1.02)); pf(HAND.thumb[1], tone(P, 0.9));
    for (const f of HAND.fingers) { pf(f.L, tone(P, 1.03)); pf(f.R, tone(P, 0.9)); }
    g.lineWidth = 1.3 / sc;
    for (const f of HAND.fingers) line(f.k[0], f.k[1], 'rgba(150,100,60,0.22)');
    line([-0.47, 0.72], [0.47, 0.72], 'rgba(150,100,60,0.18)'); line([0, 1.08], [-0.47, 0.72], 'rgba(150,100,60,0.12)'); line([0, 1.08], [0.47, 0.72], 'rgba(150,100,60,0.16)');
    g.restore();
  }
  function paperSquare(x, y, r, rot, a) {       // たたんだ 紙（手が ひらく 前・とじた 後）
    if (a <= 0.003 || r <= 0.3) return;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.lineWidth = 0.8;
    pf([[0, -r], [r, 0], [0, r], [-r, 0]], '#fbeeda'); pf([[0, -r], [r, 0], [0, r]], '#ecd9bb'); pf([[-r, 0], [0, -r], [0, 0]], '#fff6e8');
    g.restore();
  }
  // 小さな 紙の 札（音の ことば：すりすり など）
  function tag(x, y, txt, size, a, sc, rot, col) {
    if (a <= 0.003 || sc <= 0.01) return;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot || 0); g.scale(sc, sc);
    g.font = `700 ${size}px ${FONT}`; const w = g.measureText(txt).width + size * 1.0, h = size * 1.55, c = size * 0.38; g.lineWidth = 0.8;
    pf([[-w / 2 + 4, -h / 2 + 6], [w / 2 + 4, -h / 2 + 6], [w / 2 + 4, h / 2 + 6], [-w / 2 + 4, h / 2 + 6]], 'rgba(40,20,5,0.18)');
    pf([[-w / 2, -h / 2], [w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2, h / 2], [-w / 2, h / 2]], '#fff8ea');
    pf([[-w / 2, 0.06 * h], [w / 2, 0.06 * h], [w / 2, h / 2], [-w / 2, h / 2]], '#f6e8cc');
    pf([[w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2 - c, -h / 2 + c]], '#e3c993');
    label(txt, 0, 1, size, col || '#7a4520');
    g.restore();
  }
  // 紙の 板（上の なかよしゲージ・ストック）
  function panel(x, y, w, h, c) {
    g.save(); g.lineWidth = 0.8;
    pf([[x + 5, y + 7], [x + w + 5, y + 7], [x + w + 5, y + h + 7], [x + 5, y + h + 7]], 'rgba(40,20,5,0.2)');
    pf([[x, y], [x + w - c, y], [x + w, y + c], [x + w, y + h], [x, y + h]], '#fff8ec');
    pf([[x, y + h * 0.55], [x + w, y + h * 0.55], [x + w, y + h], [x, y + h]], '#f8ecd4');
    pf([[x + w - c, y], [x + w, y + c], [x + w - c, y + c]], '#e6cf9f');
    g.restore();
  }

  // ---------- ズーム（撫でる 間だけ・ゲージと ボタンは ズーム しない）----------
  const toS = p => [(p[0] - S.zoom.cx) * S.zoom.z + W / 2, (p[1] - S.zoom.cy) * S.zoom.z + H / 2];       // フィールドの px → 画面（ズーム後）
  const toW = q => [(q[0] - W / 2) / S.zoom.z + S.zoom.cx, (q[1] - H / 2) / S.zoom.z + S.zoom.cy];
  function setZoom(t, to, dur) { S.zA = Object.assign({}, S.zoom); S.zB = to; S.zT0 = t; S.zDur = dur; }
  const zCap = y => clamp(ZOOM_MIN * TCHorse.scaleAt(HO, FRONT.y) / TCHorse.scaleAt(HO, y), ZOOM_MIN, ZOOM_MAX);      // その 所での ズームの 上限
  function zoomFor() {                 // 馬が 画面の 8割の 幅に なる ズーム（まん中は 体の まん中）
    const e = TCHorse.extent(HO); if (!e) return { z: 1, cx: W / 2, cy: H / 2 };
    const z = clamp(Math.min(0.8 * W / (e[2] - e[0]), 0.56 * H / (e[3] - e[1])), 1, zCap(BR.y));
    const hw = W / (2 * z), hh = H / (2 * z);
    return { z, cx: clamp((e[0] + e[2]) / 2, hw, W - hw), cy: clamp((e[1] + e[3]) / 2 + 0.01 * H / z, hh, H - hh) };
  }

  // ---------- 体の 場所 ----------
  const P = n => TCHorse.where(HO, n);
  const CHAIN = [['nose', 'nose'], ['eye', 'head'], ['poll', 'head'], ['neck', 'neck'], ['withers', 'neck'], ['back', 'back'], ['rump', 'back']];
  function zoneAt(x, y) {              // さわった 所（フィールドの px）→ 体の 場所（はなれて いれば null）
    const pts = CHAIN.map(([n, z]) => [P(n), z]).filter(q => q[0]);
    if (pts.length < 2) return null;
    const R = 0.46 * TCHorse.scaleAt(HO, BR.y); let best = null;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i][0], b = pts[i + 1][0], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L2, 0, 1), d = Math.hypot(x - a[0] - dx * u, y - a[1] - dy * u);
      if (d < R && (!best || d < best.d)) best = { d, zone: u < 0.5 ? pts[i][1] : pts[i + 1][1] };
    }
    return best;
  }
  function sideToward(x, y) {          // 首を どちらに ふると 人（画面の こちら側）の 方を 向くか：＋1／−1
    //   首を ＋に ふると 鼻は 体の −z へ。体の ＋z が こちらを 向いて いれば −1。正面・後ろ 向きの ときは 指の 左右で きめる
    const L = HO.last, n = P('nose'); if (!L || !n) return 1;
    const zz = L.R3[8], zx = L.R3[6];
    if (Math.abs(zz) > 0.25) return zz > 0 ? -1 : 1;
    return ((x - n[0]) * -zx) >= 0 ? 1 : -1;
  }
  const react = (k, dur, t, o) => TCHorse.react(BR, k, dur, t, o);
  const ev = (t, k, o) => { const e = Object.assign({ t: +t.toFixed(4), k }, o || {}); if (S.demo || !O.onEvent) S.ev.push(e); if (O.onEvent) { try { O.onEvent(e); } catch (er) { } } };
  const at = (t, fn) => S.sched.push({ t, fn });
  const fx = o => S.fx.push(o);
  const SLOT = i => [26 + 134 + i * 44, 34 + 86];          // ゲージの ハートの 場所
  const mark = (k, t) => { if (S.marks[k] == null) S.marks[k] = t - S.t0; };
  // テスト版の 道具（第4.154版・tc_test.js）：S.test に 名前が あれば、次の 1回 だけ その 結果に する（使ったら 消す）。ふだんは S.test＝null ＝ いつもの くじ（rnd を ひく 回数も 順も 前と 同じ）
  const T1 = (k, f) => { const T = S.test; if (T && T[k] != null) { const v = T[k]; delete T[k]; return v; } return f(); };
  const tagW = (p, txt, t, o) => { if (p) fx(Object.assign({ k: 'tag', t0: t, w: p.slice(), txt, size: 36, dur: 1.5, rot: (hash(t) - 0.5) * 0.16 }, o || {})); };      // 体の 所に 札（ズームに ついて 動く）

  // ---------- 手前へ 来る（撫でる・呼ぶ）----------
  function zoomGuess(x, y) {            // 横向きで (x, y) に 立った ときの ズーム（着く 前から カメラを 寄せる：体の 幅 2.75・高さ 1.8 × 体の 高さ）
    const sc = TCHorse.scaleAt(HO, y), z = clamp(Math.min(0.8 * W / (2.75 * sc), 0.56 * H / (1.8 * sc)), 1, zCap(y)), hw = W / (2 * z), hh = H / (2 * z);
    return { z, cx: clamp(x, hw, W - hw), cy: clamp(y - 0.83 * sc + 0.01 * H / z, hh, H - hh) };
  }
  function approach(t) {               // 呼ぶ（近づく・甘える）：近くへ 急ぎ足で 来て、着いたら その まま の 向きで 動き（演出）へ
    //   第4.151版（まさちゃん「ボタンを押してから行われるまでが遅すぎる」）：いちばん 手前まで 歩かない（いまの 所から STEP_Y だけ 手前。NEAR_Y より 奥なら NEAR_Y まで）。大きな 馬（幻の馬・神様馬の 歩く 形）は 前と 同じ 所へ
    //   第4.263版（まさちゃん 12/05 01:03「呼ぶをした後に、馬が強制的に横向きになるのやめて！ 呼んだら近づいて、そのまま演出に変えて！」）：
    //     着いた あと 横向きに 回らない（前は turnAfter で 横向き）。首は こちら（カメラ）の 方へ（camYaw：正面を 向いて 来たら まっすぐ）
    const fr = front(), ex = fr.big ? fr.x : lerp(fr.x, clamp(BR.x, fr.x - 170, fr.x + 170), 0.45), ey = fr.big ? fr.y : clamp(BR.y + STEP_Y, NEAR_Y, fr.y);
    S.route = [[ex, ey]]; S.turnAfter = false; S.phase = 'approach'; nextLeg(t);
  }
  // 首を こちら（カメラ）の 方へ 向ける 向き：−1〜＋1（＋は 鼻が 体の −z へ）。横向き＝±1・正面＝0・後ろ向きでも ±1（ふり返る）。体の 向きは 見る 向きの 座標（R3）で 見る
  function camYaw() {
    const L = HO.last; if (!L) return 0;
    return clamp(Math.atan2(-L.R3[8], L.R3[2]) / (Math.PI / 2), -1, 1);      // R3：体の x（前）＝0〜2・z＝6〜8／見る 向きの z ＝ 手前
  }
  // 横向きに なる ときの 向き：はしの 方に いる ときは 顔を まん中へ（顔・バケツ・手が 画面から はみ出さない）・まん中 あたりは いまの 向きに 近い 方
  const sideDir = () => (BR.x > FRONT.x + 170 ? Math.PI - 0.12 : BR.x < FRONT.x - 170 ? 0.12 : Math.cos(BR.dir) >= 0 ? 0.12 : Math.PI - 0.12);
  function comeNear(t) {                // 撫でる・ごはん：歩かないで その場で 横向きに なる（カメラは 押した ときから 寄る）＝どこに いても すぐ 始まる（第4.151版）
    //   少し 歩く のは、横向きに なると 体が 画面から はみ出す 所に いる とき・大きな 馬（幻の馬・神様馬の 歩く 形）が まん中に いない とき だけ
    //   第4.152版：はみ出すか どうかは 顔の がわ（体の 高さの 1.9倍・ごはんは バケツと 手の ぶん 2.4倍）と しっぽの がわ（1.75倍）を べつべつに 見る
    const fr = front(), sc = TCHorse.scaleAt(HO, BR.y), want = sideDir(), right = Math.cos(want) >= 0;
    const headM = (S.mode === 'feed' ? 2.4 : 1.9) * sc + 12, tailM = 1.75 * sc + 12, x0 = right ? tailM : headM, x1 = W - (right ? headM : tailM);
    let tx = BR.x, ty = BR.y;
    if (fr.big) { if (Math.abs(BR.x - fr.x) > 50) tx = fr.x; if (BR.y > fr.y + 36) ty = fr.y; }
    else if (x0 < x1 && (BR.x < x0 - 20 || BR.x > x1 + 20)) tx = clamp(BR.x, Math.min(x0 + 44, (x0 + x1) / 2), Math.max(x1 - 44, (x0 + x1) / 2));      // 歩く ときは 着いた あつかいの 半径（40）の ぶん 内がわを ねらう
    const here = Math.abs(tx - BR.x) < 20 && ty === BR.y, side = Math.abs(Math.sin(BR.dir)) < 0.4 && (Math.cos(BR.dir) >= 0) === right;
    if (here && side) { if (BR.mode === 'walk' || BR.mode === 'run') { BR.mode = 'idle'; BR.until = t + 30; } arrived(t); return; }
    S.turnAfter = true; S.phase = 'approach'; BR.want.graze = 0; BR.want.look = [0, 0];
    if (here) { S.route = []; BR.hurry = HURRY; BR.mode = 'idle'; BR.until = t + 30; }      // その場で 横向きに（つぎの コマで 回りはじめる）
    else { S.route = [[tx, ty]]; nextLeg(t); }
    setZoom(t, zoomGuess(tx, ty), 0.8); ev(t, 'zoomin');
  }
  function nextLeg(t) {                 // つぎの 行き先へ 急ぎ足で
    //   第4.152版（バグ直し）：行き先が 近くて 向きが ちがう ときは、先に その場で 行き先の 方を 向く。歩きながら 曲がると 行き先の まわりを 回りつづけて 着かない ことが あった
    //   （第4.151版で 行き先が 近く なった：走って いる 馬を 撫でる／ごはん → 画面に 入る 所まで 少し だけ 歩く、で いつまでも 始まらなかった）
    const p = S.route[0], dx = p[0] - BR.x, dz = (p[1] - BR.y) / 0.5, d = Math.hypot(dx, dz), want = Math.atan2(dz, dx);
    BR.want.graze = 0; BR.want.look = [0, 0]; if (S.apprT == null) S.apprT = t;
    if (d < 36) { S.route.shift(); S.legTurn = false; Object.assign(BR, { mode: 'idle', until: t + 30, forcedWalk: true, hurry: HURRY }); return; }      // もう そこに いる
    if (d < 190 && !S.legTurn && Math.abs(angDiff(BR.dir, want)) > 0.45) { S.legTurn = true; Object.assign(BR, { mode: 'turn', turnTo: want, until: t + 30, forcedWalk: true, hurry: HURRY }); return; }
    S.legTurn = false; S.route.shift(); Object.assign(BR, { tgt: p, mode: 'walk', until: t + 30, forcedWalk: true, hurry: HURRY });
  }
  function arrived(t) {
    mark('A', t); BR.hurry = 1; S.apprT = null; S.legTurn = false;
    if (S.mode === 'pet' || S.mode === 'feed') {
      const zf = zoomFor();
      if (S.mode === 'feed') { const n = P('nose'); if (n) { const hw = W / (2 * zf.z); zf.cx = clamp(lerp(zf.cx, n[0], 0.3), hw, W - hw); } }      // ごはんは 顔（口もと）が よく 見える ように 少し 顔の 方へ
      if (S.zoom.z > 1.05 || S.zB) {      // 向きを かえる 間に もう 寄せて ある：仕上げ（0.25秒）は 待たないで すぐ 始める
        setZoom(t, zf, 0.25);
        if (S.mode === 'feed') feedStart(t); else { S.phase = 'pet'; S.petIdle = t; mark('R', t); ev(t, 'ready2'); }
      } else { S.phase = 'zoomin'; setZoom(t, zf, ZOOM_IN); ev(t, 'zoomin'); }
    }
    else callArrive(t);
  }
  function endCare(t) {                 // 撫でる・呼ぶ おしまい：ズームを もどして 馬を 自由に
    if (S.zoom.z > 1.001 || S.zB) { S.phase = 'zoomout'; setZoom(t, { z: 1, cx: W / 2, cy: H / 2 }, ZOOM_OUT); ev(t, 'zoomout'); }
    else release(t);
  }
  function release(t) {
    const m = S.mode; S.phase = 'idle'; S.mode = null; mark('Z', t); BR.careHold = false; BR.want.look = [0, 0]; BR.until = t + 2.5; BR.forcedWalk = false; BR.hurry = 1; S.grazeOK = false;
    if (m === 'call') { S.callLast = t; if (S.callN >= RULE.streak) { S.callN = 0; S.callCoolUntil = t + RULE.cool; S.callCoolFrom = t; ev(t, 'callcool'); } }      // 呼ぶ：5回目が おわったら 7秒 できない
    if ((m === 'feed' || m === 'clean') && S.withLot) pushOpen(t + 0.15);      // 第4.159版：お世話（ごはん・おそうじ）が おわった → PUSH（押した ときに 抽選と 結果）。前は ここで 当たりの 札を 出して いた
    else if (m === 'feed' || m === 'clean') { fx({ k: 'tagUI', t0: t + 0.15, x: W / 2, y: PUSHG.y - 300, txt: '抽選なしのお世話（トークンはそのまま）', size: 32, dur: 2.0 }); ev(t, 'nolot'); }      // 第4.175版：抽選を しない お世話：PUSH は 出ない・トークンも 使わない
    if (m === 'clean' && S.clean && S.clean.sniff && !BR.stand) {          // うんちを 片付けた：きれいに なった 所へ 行って くんくん
      const c = { x: S.clean.sniff[0], y: S.clean.sniff[1] }; S.clean = null; BR.careHold = true; S.mode = 'after'; S.phase = 'after'; S.holdUntil = Infinity; S.afterT = t;
      const d = Math.atan2((c.y - BR.y) / 0.5, c.x - BR.x), sc = TCHorse.scaleAt(HO, c.y);
      Object.assign(BR, { tgt: [c.x - Math.cos(d) * 1.05 * sc, c.y - Math.sin(d) * 0.5 * 1.05 * sc], mode: 'walk', until: t + 30, forcedWalk: true, hurry: HURRY });
      S.afterSniff = true;
    } else if (m === 'clean') { S.clean = null; mark('Z2', t); }
    if (m === 'feed') S.feed = null;
  }

  // ---------- ごはん ----------
  const FOOD = { esa: 'エサ', apple: 'リンゴ', carrot: 'ニンジン' };
  // 第4.159版（まさちゃん 2026/11/12 10:37）：トークンを 使うのは お世話の あとの PUSH を 押した とき（押した 回数ぶん）。お世話を 始める には 1つ 以上 いる（前は 始めた ときに 1つ 使って、抽選も そこで ひいて いた）
  // 第4.159版（まさちゃん 11/12 12:48「25MAXの時に撫でてても、お世話トークンが最大だよ！って表示されるようにして！」）：トークンが 上限（25）の ときに「撫でる」を 押した → 札（3秒に 1回 まで）。
  //   撫でて ためる ハートの 抽選の 当たり（トークン ＋5）は、上限の ときは ふえない から（下の lottery）
  const stockFull = () => S.stock >= (O.stockMax || RULE.stockMax);
  const LOT_WAIT = 1.0;                  // 待って いた 抽選を 始める までの 間（秒）
  function maxTag(t) { if (t - (S.maxTagT || -9) < 3) return; S.maxTagT = t; fx({ k: 'tagUI', t0: t, x: 256, y: BTN.pet[1] - 150, txt: 'お世話トークンが最大だよ！', size: 32, dur: 2.4 }); }
  // 第4.159版（まさちゃん 11/12 13:27「お世話トークンが25MAXの場合、なかよしハートが10個溜まっても抽選せずに、お世話トークンが20個を切ってから、お世話トークンゲットできるか抽選するようにしてほしい！」）：
  //   なかよしハートの 抽選は お世話トークンが 20こ未満（RULE.lotStock）の とき だけ。20こ以上（25こ MAX も）で 10こ たまったら ハートは 10この まま 待つ（もう ふえない・ゲージに「抽選まち」）。
  //   トークンが 20こを 切ったら（PUSH を 押して へった あと・何も して いない とき）ひとりでに 抽選を 始める（馬が こちらを 向いて → ためて → ぴょん！／ふぅ〜：いつもの 抽選と 同じ 動き）。
  //   ＝当たりの ＋5 が 上限（25）で むだに ならない。待って いる 間に「撫でる」を 押した・なでた ときは お知らせ（3秒に 1回 まで）
  const lotOK = () => S.stock < RULE.lotStock;
  const lotWaiting = () => S.heart >= RULE.max && !S.lot && !S.busy && S.drainT == null;      // ハート 10こ・抽選は まだ（待って いる）
  function lotNote(t) { if (t - (S.lotNoteT || -9) < 3) return; S.lotNoteT = t; fx({ k: 'note', t0: t, txt: `トークンが${RULE.lotStock}個を切ったら抽選だよ`, dur: 3.0 }); ev(t, 'wait'); }
  // 第4.320版：撫でる 1回（開いて 閉じるまで）の ハートの くじ：1/2 → 1こ・1/5 → 2こ・1/8 → 3こ・のこりは 0
  function petRoll() { const r = rnd(); let a = 0; for (const [p, n] of RULE.petHearts) { a += p; if (r < a) return n; } return 0; }
  function petStart(t) {                 // 撫でる 見え方に する（馬が 横向きに なって カメラが 寄る）
    S.petDraw = false;                   // 第4.320版：この 回の くじは まだ
    if (!S.lotKind) gaugeTo(t, 'heart');
    S.mode = 'pet'; BR.careHold = true; S.holdUntil = Infinity;
    if (BR.stand) { BR.reacts = []; S.phase = 'pet'; S.petIdle = t; mark('A', t); mark('R', t); ev(t, 'ready2'); return; }      // 幻の馬・神様馬：正面の まま その場で 撫でる（11/09 09:40 まさちゃん）
    comeNear(t);
  }
  function lotAuto(t, kind) {            // 待って いた 抽選を 始める（撫でる 見え方に なったら すぐ 抽選：下の pre）
    S.lotGo = true; S.lotKind = kind === 'tr' ? 'tr' : null; gaugeTo(t, S.lotKind || 'heart'); fx({ k: 'note', t0: t, txt: S.lotKind ? 'トレーニングトークンの抽選！' : '仲良しハートの抽選！', dur: 2.6 }); ev(t, 'ready'); petStart(t);
  }
  // ---------- トレーニングトークン（第4.323版・まさちゃん 2026/12/29 08:23）----------
  //   「トレーニングトークンも仲良しトークンと同じで、3分に3個溜まって最大9個まで。1/5でお世話トークンの抽選して！トレーニングトークンは、仲良しトークンの欄を、入れ替え式で確認できるようにして！」
  //   ・左上の 欄（ゲージ）を 押すと 仲良し ⇄ トレーニング が くるっと 入れ替わる（撫でると 仲良し・トレーニングすると トレーニングに ひとりでに なる）
  //   ・3分ごとに ＋3・自動で たまるのは 9こまで（数えるのは tc_app.js の trAccrue）。「トレーニング」1回ごとに 0〜3こ（撫でると 同じ くじ）。10こで お世話トークン ×5 の 抽選（1/5）→ 0に もどる
  //   ・10こ たまった 回数（達成）は 努力スイッチに（tc_app.js の run.train）。抽選の 動き・トークンが 20こ以上の ときに 待つ のは 仲良しハートと 同じ
  const trWaiting = () => !!O.run && S.tr >= RULE.max && !S.lot && !S.busy && S.trDrainT == null;
  function gaugeTo(t, side) { if (!O.run || S.gs === side) return false; S.gsFrom = S.gs; S.gs = side; S.gsT = t; return true; }
  function trAuto(t, n) {                // 時間で たまった ぶんを ゲージに 入れる（heartAuto と 同じ）
    const i0 = S.tr; n = Math.max(0, Math.min(Math.round(+n || 0), RULE.max - i0)); if (!n) return 0;
    S.tr = i0 + n; for (let k = 0; k < n; k++) at(t + 0.1 + 0.16 * k, tt => { const i = i0 + k; if (S.tr <= i) return; S.trShow = Math.max(S.trShow, i + 1); if (S.gs === 'tr') fx({ k: 'pop', t0: tt, x: SLOT(i)[0], y: SLOT(i)[1] }); });
    fx({ k: 'plusH', g: 'tr', t0: plusAt(t + 0.1), txt: '+' + n, dur: 2.0 }); return n;
  }
  function pressTrain(t) {
    S.press.train = t; O.run.press('train', t); ev(t, 'button');
    if (!O.run.open()) { O.run.tap('lockTrain'); ev(t, 'wait'); return; }
    if (S.busy || S.phase !== 'idle' || S.mode) return;
    gaugeTo(t, 'tr');
    const full = S.tr >= RULE.max, i0 = S.tr, give = full ? 0 : Math.min(T1('trHearts', petRoll), RULE.max - i0);
    S.tr = i0 + give;                    // 数は 押した ときに 決めて 入れる（動画の 途中で 閉じても もらえる）。見せるのは 動画の あと
    S.mode = 'train'; S.phase = 'train'; S.busy = true; BR.careHold = true; S.holdUntil = Infinity;
    O.run.train(() => trainBack(S.lastT || t, i0, give, full));
  }
  function trainBack(t, i0, give, full) {
    if (S.phase !== 'train') { S.trShow = S.tr; return; }
    S.phase = 'idle'; S.mode = null; S.busy = false; BR.careHold = false; S.holdUntil = -1; BR.until = t + 2;
    if (full) { at(t + 0.4, lotNote); return; }                                    // もう 10こ（トークンが 20こ以上で 抽選まち）
    if (!give) { at(t + 0.35, tt => { fx({ k: 'note', t0: tt, txt: '今回はトークンが出なかったよ', dur: 2.4 }); ev(tt, 'nope'); }); return; }
    const gap = 0.22;
    for (let k = 0; k < give; k++) {
      const i = i0 + k; fx({ k: 'fly', g: 'tr', t0: t + 0.25 + gap * k, x: W / 2 + (k - (give - 1) / 2) * 74, y: 800 - (k % 2) * 18, i, dur: 0.8 }); ev(t + 0.25 + gap * k, 'heart');
      at(t + 1.05 + gap * k, tt => { S.trShow = Math.max(S.trShow, i + 1); ev(tt, 'slot', { n: i + 1 }); fx({ k: 'pop', t0: tt, x: SLOT(i)[0], y: SLOT(i)[1] }); });
    }
    fx({ k: 'plusH', g: 'tr', t0: plusAt(t + 1.05 + gap * (give - 1)), txt: '+' + give, dur: 1.8 });
    if (S.tr >= RULE.max && !lotOK()) at(t + 1.4 + gap * give, lotNote);           // 20こ未満なら 少し あとで ひとりでに 抽選（下の pre）
  }
  // 第4.319版：時間で たまった ハートを ゲージに 入れる（数えるのは tc_app.js の heartAccrue）。1こずつ ぽんと 入って、ゲージの 中に「＋3」。音は なし（お世話トークンが 時間で ふえる ときと 同じ）。
  //   撫でた ハートが とんで いる 間は、それが ゲージに 入って から（順番が 入れかわらない）
  const plusAt = t0 => S.fx.reduce((m, f) => (f.k === 'plusH' ? Math.max(m, f.t0 + f.dur) : m), t0);      // 第4.320版：「＋N」の 字は 前の 字が 消えて から（撫でた ぶんと 時間の ぶんが 重ならない）
  function heartAuto(t, n) {
    const i0 = S.heart; n = Math.max(0, Math.min(Math.round(+n || 0), RULE.max - i0)); if (!n) return 0;
    S.heart = i0 + n;
    const t1 = S.fx.reduce((m, f) => (f.k === 'fly' ? Math.max(m, f.t0 + f.dur) : m), t) + 0.1;
    for (let k = 0; k < n; k++) at(t1 + 0.16 * k, tt => { const i = i0 + k; if (S.heart <= i) return; S.heartShow = Math.max(S.heartShow, i + 1); ev(tt, 'slot', { n: i + 1, auto: true, mute: true }); fx({ k: 'pop', t0: tt, x: SLOT(i)[0], y: SLOT(i)[1] }); });
    fx({ k: 'plusH', t0: plusAt(t1), txt: '+' + n, dur: 2.0 });
    return n;
  }
  function haveToken(t, k) {
    if (S.stock < 1) { fx({ k: 'tagUI', t0: t, x: BTN[k][0], y: BTN[k][1] - 150, txt: 'お世話トークンがたまるまで待ってね', size: 30, dur: 1.8 }); ev(t, 'wait'); return false; }
    return true;
  }
  function careLottery() {               // お世話の 抽選（見本：ポイントだけ。アプリ：O.lottery() → { k: 'pt', v } ・{ k: 'rt', tier }・{ k: 'tk', n }）
    if (O.lottery) return O.lottery();
    if (S.demo && S.demo.pt !== undefined) return S.demo.pt;
    const r = rnd(); let a = 0;
    for (const [p, v] of [[1 / 85, 100], [1 / 99, 200], [1 / 121, 300]]) { a += p; if (r < a) return v; }
    return null;
  }
  // 第4.168版：幻の馬・神様馬の 抽選の 上限を つかい切った（O.drawLeft() が 0）→ 馬は すぐ 帰る（tc_app.js）。その 間は ごはん・おそうじを 始めない
  //   （「まとめて 使う」で つづけて 押した 指が、PUSH が 消えた あと 下の「おそうじ」に 当たって、帰る 前に おそうじが 始まる ことが ない ように）
  const drawOut = () => !!(O.drawLeft && O.drawLeft() < 1);
  function drawOutTag(t) { if (t - (S.drawOutT == null ? -9 : S.drawOutT) < 1.2) return; S.drawOutT = t; fx({ k: 'tagUI', t0: t, x: W / 2, y: PUSHG.y - 300, txt: 'この馬の抽選は終わったよ', size: 34, dur: 1.6 }); ev(t, 'wait'); }
  function pressFeed(t) {
    if (pushLive()) { pushWait(t); return; }
    if (drawOut()) { drawOutTag(t); return; }
    cancelAfter(t);
    S.press.feed = t; ev(t, 'button');
    if (S.phase === 'ask' && S.ask) { askBack(t); return; }      // 第4.175版：「抽選を する／しない」の 札が 出て いる ときに もう一度 押す＝とじる
    if (S.phase === 'choose' && S.chooser && !S.chooser.pick) { chooserBack(t); return; }      // 第4.168版：えらぶ 札が 出て いる ときに もう一度「ごはん」＝ とじる
    if (S.busy || S.phase !== 'idle' || BR.sl > 0.001) return;
    if (askOn()) askOpen(t, 'feed'); else { S.withLot = true; feedOpen(t); }
  }
  function feedOpen(t) { S.chooser = { t0: t, pick: null, pickT: null }; S.phase = 'choose'; S.mode = 'feed'; BR.careHold = true; S.holdUntil = Infinity; ev(t, 'chooser'); }
  // 第4.175版（まさちゃん 2026/11/15 13:56「お世話ボタンを押した時に、・抽選をする・抽選をしない を選べるようにする！」）：
  //   ごはん・おそうじの ボタンを 押したら、先に 札「抽選を する」「抽選を しない」（左上に「← もどる」・もう一度 同じ ボタンでも とじる）。
  //   ・抽選を する＝いままで どおり：お世話が おわったら PUSH（押した ときに トークン −1 → 抽選）。トークンが 1つ 以上 いる（ない ときは 札「お世話トークンが ないよ」）
  //   ・抽選を しない＝お世話 だけ：PUSH は 出ない・トークンは 使わない（0こ でも できる）。トークンを 使わない ので、お世話の 回数（馬の 成長・馬の 入れかえの 5回・ミッション）には 数えない
  //     （数えるのは トークン 1こ＝お世話 1回：第4.159版）。ただで なかよしハートを ふやせない ように、金のニンジン（なかよし ＋3）は 出ない（第4.230版：金の リンゴ・金の エサも 出ない）。
  //     ゴミ・うんちは 片付く（金のうんちの 高確ゾーンも つく）・好物の「だいすき！」・おかわりの目は いつもと 同じ
  //   ・えらんだら すぐ 次へ（ごはん＝えらぶ 札・おそうじ＝ほうきと ちりとり）。札は 0.25秒で 消える（askOut）
  //   ・見本（S.demo）と、アプリで ない とき（O.lottery が ない）は 札を 出さない（いままで どおり）
  const ASKG = { y: 1268, w: 400, h: 196, dx: 216 };      // 札の まん中の 高さ・大きさ・まん中からの 左右の ずれ
  const askOn = () => !S.demo && !!O.lottery;
  function askOpen(t, kind) { S.ask = { t0: t, kind, pick: null, pickT: null }; S.askOut = null; S.phase = 'ask'; S.mode = 'ask'; BR.careHold = true; S.holdUntil = Infinity; ev(t, 'chooser'); }
  function askEnd(A, t, how) { A.pick = how; A.pickT = t; S.askOut = A; S.ask = null; S.phase = 'idle'; S.mode = null; BR.careHold = false; S.holdUntil = -1; }
  function askBack(t) { const A = S.ask; if (!A) return; ev(t, 'fold'); askEnd(A, t, '-'); }
  function askPick(t, yes) {
    const A = S.ask; if (!A) return;
    if (yes && S.stock < 1) { if (t - (A.noT == null ? -9 : A.noT) > 1.2) { A.noT = t; fx({ k: 'tagUI', t0: t, x: W / 2 - ASKG.dx, y: ASKG.y - ASKG.h / 2 - 46, txt: 'お世話トークンがないよ', size: 32, dur: 1.8 }); ev(t, 'wait'); } return; }
    ev(t, 'pick'); askEnd(A, t, yes ? 'y' : 'n'); S.withLot = !!yes;
    if (A.kind === 'feed') feedOpen(t); else cleanGo(t);
  }
  // 第4.168版（まさちゃん 2026/11/14 01:26「ごはんを押しちゃうと戻れないから、戻るボタンを追加して！」）：えらぶ 札の 左上の「← もどる」（CHBACK）か、もう一度「ごはん」で とじる。
  //   まだ 何も えらんで いない とき だけ（えらんだ あとは ごはんが 始まる）。トークンは 使わない（使うのは おわった あとの PUSH）・PUSH も 出ない
  const CHBACK = { x: 262, y: 1109, w: 200, h: 58 };
  function chooserBack(t) {
    const C = S.chooser; if (!C || C.pick) return;
    C.pick = '-'; C.pickT = t; ev(t, 'fold');                                 // 3まいの 札は そろって 消える（えらんだ 札は ない）
    at(t + 0.25, tt => { if (S.chooser === C) { S.chooser = null; S.phase = 'idle'; S.mode = null; BR.careHold = false; S.holdUntil = -1; } });
  }
  function pick(t, kind) {
    if (!S.chooser || S.chooser.pick) return;
    S.chooser.pick = kind; S.chooser.pickT = t; ev(t, 'pick'); ev(t, 'care', { kind });      // 第4.323版：care＝えらんだ お世話（脚質の メーター：tc_app.js）
    at(t + 0.25, tt => {
      S.chooser = null;
      if (S.withLot && !haveToken(tt, 'feed')) { S.phase = 'idle'; S.mode = null; BR.careHold = false; return; }
      // 第4.175版：抽選を しない ごはんでは 金のニンジンは 出ない／第4.230版：エサ・リンゴも 1/30 で 金色（見本は 決めた とおり：gold が ない 見本は ふつう）
      const gold = !!S.withLot && (S.demo ? !!S.demo.gold : !!T1('gold', () => rnd() < 1 / 30));
      if (gold) { if (kind === 'apple') appleGold(); else if (kind === 'esa') propsGold(); }      // 金の 絵を 先に 作る（はじめての とき だけ：馬が 来る 前）
      S.feed = { kind, gold, fav: kind === S.fav, bites: 0, t0: tt };
      if (BR.stand) { BR.reacts = []; mark('A', tt); feedStart(tt); return; }          // 幻の馬・神様馬：正面の まま
      comeNear(tt);
    });
  }
  function feedStart(t) {
    const F = S.feed; S.phase = 'feed'; mark('F', t); ev(t, 'feedstart');
    BR.want.look = [0, 0]; BR.reacts = (BR.reacts || []).filter(r => r.k !== 'look');      // 顔は まっすぐ（11/09 13:44 まさちゃん「顔がバケツから避けちゃってるからバケツに真っ直ぐにして！」）
    const s = TCHorse.scaleAt(HO, BR.y), n = P('nose');
    if (F.kind === 'esa') {             // バケツ：草を 食べる 時に 鼻が 来る 所の 下の 地面（いまの 場所・向きで 体の 形を 先に 計算）
      const tmp = Object.assign({}, BR, { graze: 1, look: [0, 0], lookS: [0, 0], reacts: [{ k: 'deep', t0: t - 2, dur: 4.4 }] }), mats = TCHorse.pose(HO, tmp, t);
      const gq = TCHorse.wherePose(HO, mats, 'nose', true) || [BR.x, BR.y], nq = TCHorse.wherePose(HO, mats, 'nose'), pq = TCHorse.wherePose(HO, mats, 'poll');
      // 鼻先だけ バケツに 入る（11/09 13:35 まさちゃん「顔がバケツに埋まりすぎてるから顔が少し入るくらいにして！」）：
      //   バケツの まん中は 鼻の 下・ふちの 高さは 鼻と 目の あいだの 下から 3わり（台の 足の 長さで 合わせる）
      const eq = TCHorse.wherePose(HO, mats, 'eye'), bx = nq ? (pq ? nq[0] * 0.86 + pq[0] * 0.14 : nq[0]) : gq[0];
      const by = gq[1] + 4, rimW = nq && eq ? nq[1] - 0.3 * (nq[1] - eq[1]) : by - 0.78 * s;
      const lh = clamp((by - rimW) / s - 0.48, 0.04, 0.9);          // 台の 足（体の 高さ 1 に 対して）：ふち ＝ 足 ＋ 台 0.06 ＋ バケツ 0.42
      F.bucket = { x: bx, y: by, lh, level: 3, t0: t, hideT: null }; ev(t, 'unfold'); at(t + 0.25, tt => ev(tt, 'bucket'));
      const M0 = 1.0, MG = 0.85, ME = 3.65, ds = [0, 1, 2].map(k => t + M0 + k * MG);          // エサが 減る 時刻（もぐもぐ）。第4.321版：1.2秒から 1秒ごと → 1.0秒から 0.85秒ごと・食べおわり 4.4 → 3.65秒
      if (PROPS && PROPS.bucket) {                      // まさちゃんの 3D の バケツ・エサ：エサが 減るたびに 顔が バケツの 中へ（11/09 14:02・14:13）
        const tmp1 = Object.assign({}, tmp, { reacts: [{ k: 'deep', t0: t - 2, dur: 4.4, ds: [t - 10] }] }), mats1 = TCHorse.pose(HO, tmp1, t);
        F.b3 = place3(TCHorse.anchorPose(HO, mats, 'nose'), TCHorse.anchorPose(HO, mats, 'eye'), TCHorse.anchorPose(HO, mats, 'poll'), TCHorse.anchorPose(HO, mats1, 'nose'), ds);
      }
      at(t + 0.3, tt => { S.grazeOK = true; BR.want.graze = 1; react('deep', F.b3 ? 4.0 : 3.7, tt, F.b3 ? { ds } : null); });
      const rim = () => { const b = F.bucket; return (F.b3 ? TCHorse.project(HO, [F.b3.cx, F.b3.R, F.b3.cz]) : null) || [b.x, b.y - (b.lh + 0.48) * s]; };      // バケツの 口（体の 座標 → フィールド）
      if (F.gold) at(t + 0.3, tt => { F.glintW = rim(); goldTag(tt); });      // 第4.230版：金の エサ（バケツごと 金色）
      for (let k = 0; k < 3; k++) at(t + M0 + k * MG, tt => { F.bucket.level = 2 - k; ev(tt, 'munch', { n: k }); fx({ k: 'crumbs', t0: tt, w: rim(), col: F.gold ? GOLD_CRUMBS : ['#e8c46a', '#d9a94a', '#f2dc94'] }); });
      at(t + ME, tt => { BR.want.graze = 0; S.grazeOK = false; });
      at(t + ME + 0.35, tt => { react('lick', 1.1, tt, { side: sideToward(BR.x, BR.y + 200) }); ev(tt, 'lick'); tagW(P('nose'), 'ぺろっ', tt + 0.2, { off: [0, -90], size: 34 }); });
      at(t + ME + 1.35, tt => { F.bucket.hideT = tt; ev(tt, 'fold'); });
      at(t + ME + 1.85, tt => feedAfter(tt));
    } else {                            // リンゴ・ニンジン：手から 3口
      F.handT = t; F.itemW = itemPos(); ev(t, 'unfold');
      if (F.gold) at(t + 0.3, tt => goldTag(tt));      // 金の リンゴ（第4.230版）・金の ニンジン
      for (let k = 0; k < 3; k++) at(t + (F.gold ? 1.1 : 0.6) + k * 0.85, tt => {
        F.bites = k + 1; react('eat', 0.82, tt, { side: sideToward(BR.x, BR.y + 200) }); ev(tt, 'bite', { n: k, kind: F.kind });
        const q = F.itemW; fx({ k: 'crumbs', t0: tt, w: q, col: F.gold ? GOLD_CRUMBS : F.kind === 'apple' ? ['#f4efe0', '#d9343c', '#f7e9c8'] : ['#f08a2a', '#ffb25c', '#f6c38a'] });
        if (k === 0) tagW(P('nose'), 'シャクッ', tt + 0.05, { off: [-20, -100], size: 34, dur: 1.0 });
      });
      at(t + (F.gold ? 3.5 : 3.0), tt => { F.handHide = tt; ev(tt, 'fold'); });
      at(t + (F.gold ? 3.85 : 3.35), tt => feedAfter(tt));
    }
  }
  const GOLD_NAME = { esa: '金のエサ！', apple: '金のリンゴ！', carrot: '金のニンジン！' }, GOLD_CRUMBS = ['#ffd65c', '#fff1b0', '#e9b13a'];
  function goldTag(t) {                   // 金の ごはん：きらきら・キラーン・札（第4.230版：エサ・リンゴも）
    const F = S.feed; fx({ k: 'glint', t0: t, dur: 3.2 }); ev(t, 'gold');
    tagW(P('nose'), GOLD_NAME[F.kind] || GOLD_NAME.carrot, t + 0.1, { off: [0, -150], size: 36, dur: 1.8, col: '#b07a10' });
  }
  function feedAfter(t) {                // 食べた あと：好物・金の ごはん（ニンジン・リンゴ・エサ）・おかわりの目
    const F = S.feed; let end = t + 0.4;
    if (F.fav) { at(t + 0.1, tt => { react('happy', 2.3, tt); react('nod', 1.2, tt + 0.3); ev(tt, 'yummy'); tagW(P('poll'), '大好き！', tt + 0.1, { off: [30, -100], size: 40, dur: 2.0 });
      for (let k = 0; k < 5; k++) at(tt + 0.2 + k * 0.3, t2 => { const p = P('poll'); if (p) fx({ k: 'mini', t0: t2, w: [p[0] + (hash(t2 * 3) - 0.5) * 120, p[1] - 10], r: 22, dx: (hash(t2 * 7) - 0.5) * 70 }); ev(t2, 'heartpop'); }); }); end = t + 2.5; }
    if (F.gold) {                       // なかよし +3
      for (let k = 0; k < 3; k++) at(t + 0.3 + k * 0.3, tt => {
        const q = toS(F.itemW || F.glintW || itemPos()), i = Math.min(S.heart, RULE.max - 1); fx({ k: 'fly', t0: tt, x: q[0], y: q[1], i, dur: 0.8 }); ev(tt, 'heart'); S.heart = Math.min(RULE.max, S.heart + 1);
        at(tt + 0.8, t2 => { S.heartShow = Math.max(S.heartShow, i + 1); ev(t2, 'slot', { n: i + 1 }); fx({ k: 'pop', t0: t2, x: SLOT(i)[0], y: SLOT(i)[1] }); });
      });
      at(t + 0.3, tt => tagW(P('poll'), '仲良し +3', tt, { off: [30, -110], size: 38, dur: 1.8, col: '#c2456f' }));
      end = Math.max(end, t + 2.2);
    }
    const beg = S.demo && S.demo.beg != null ? S.demo.beg : T1('beg', () => rnd() < 1 / 4);
    if (beg) {                          // おかわりの目：こちらを じっと 見る（第4.168版：見た目 だけ・なでるのを 待たない ＝ おしまいと PUSH は いつもと 同じ 時）
      at(end, tt => { mark('B', tt); const side = sideToward(BR.x, BR.y + 200); react('beg', 2.4, tt, { side }); BR.want.look = [side * 0.6, 0.2]; ev(tt, 'beg');
        tagW(P('poll'), 'おかわり…？', tt + 0.2, { off: [30, -100], size: 34, dur: 2.4 }); S.begT = tt; });
    }
    S.phase = 'feedwait'; S.holdUntil = end; at(end, tt => { S.phase = 'feeddone'; });
  }
  function itemPos() {                   // 手で 持つ リンゴ・ニンジンの 場所（口もと）
    const n = P('nose') || [BR.x, BR.y - 200], s = TCHorse.scaleAt(HO, BR.y);
    return [n[0] + Math.cos(BR.dir) * 0.02 * s, n[1] + 0.07 * s];
  }

  // ---------- おそうじ（第4.152版）----------
  //   まさちゃん 11/11 10:13「お掃除は、15分に一回、ゴミがフィールドに散乱する仕組みにして！片付けられない限りは、新しいゴミが出ないようにして！」
  //     「お掃除は、連続はできない。ゴミが出現した時のみ。」「ちりとりとほうきで、散乱したゴミを片付ける仕組みにして！ゴミは落ちる場所は5箇所」
  //   10:16「うんちはそのまま！うんちが出たら掃除できるようにして！」・09:43「掃除のちりとりとほうきはこの3Dのやつ使ってリアルにして！」
  //   ・おそうじ できる のは ゴミ（BR.trash：tc_app.js が 15分ごとに 5か所へ）か うんち（BR.poops）が ある とき だけ。ない ときは 札
  //   ・1回で フィールドの ゴミと うんちを ぜんぶ 片付ける（トークンは 1つ 以上 いる：使うのは おわった あとの PUSH＝第4.159版）：ほうきを 指で 動かして、山を 押して ちりとりの 口まで 運ぶ
  //       ちりとりは ねらう 山（指に いちばん 近い 山）の むこうがわへ すっと 回りこんで 口を 山に 向ける → 指を 山に 通して そのまま 進めば 入る
  //   ・ぜんぶ 入ったら 道具を たたんで「きれい！」（うんちを 片付けた ときは 馬が くんくん しに 来る・金のうんちは「運がついた！」）
  //   ・ほうき・ちりとりは まさちゃんの 3D（PROPS.broom・PROPS.pan：馬と 同じ 光・同じ 深さで 描く）。3D が ない ときは 紙の 絵（broomArt・panArt）
  // 第4.165版（まさちゃん 2026/11/13 12:59「トレーニングセンターの掃除は、ほうきと、ちりとりも自由に動かして、ゴミのところまで持っていってほうきで片付けられるようにして！
  //   今は、触れると瞬間移動しちゃう！」）：道具は「つかんで 運ぶ」
  //   ・前は 指を 置いた 所へ ほうきが 一瞬で 飛んで（瞬間移動）、ちりとりも ねらう 山の むこうへ ひとりでに 回りこんで いた
  //   ・いまは 指を 置いた 所の 近くに ある 道具を つかむ（grabAt：ほうき＝毛の 先から 柄まで・ちりとり＝まわり）→ 指に ついて 動く。つかんだ ときの ずれ（道具 − 指：C.goff）を 保つ
  //     ＝ つかんだ 瞬間に 道具は 動かない。道具の ない 所を さわっても 何も 動かない（札「ほうきか ちりとりを つかんでね」）
  //   ・ちりとりは 置いた 所に いる（ひとりでに 山へ 回りこまない）。口は ほうきで 押して いる 山（なければ いちばん 近い のこりの 山）の 方へ その場で 向く（panAim：場所は かえない）
  //   ・片付くのは 前と 同じ：ほうきの 先で 押した 山が ちりとりの 口に 入った とき（ちりとりを 山に かぶせる だけでは 片付かない ＝ ほうきで はく）
  //   ・はじめの 置き方は 前と 同じ（いちばん 手前の 山の 右に ほうき・左に ちりとり）。さわらない まま 25秒で のこりを 片付けるのも 前と 同じ
  //   ・見本（S.demo）は 前の まま（指＝ほうきの 先・ちりとりは 回りこむ）
  const CLEAN = { hit: 0.46, mouth: 0.45, panD: 1.0, broom: 1.35, pan: 0.75, idle: 25 };      // 馬の 体の 高さ 1 を 1 と して：ほうきが 山に とどく 半径・ちりとりの 口に 入る 半径・山から ちりとり まで・ほうきの 長さ・ちりとりの 幅／idle：さわらない 秒（のこりを 片付けて おしまい）
  const PITCH = 0.49;                                      // 見下ろし（tc_horse.js の draw と 同じ）
  const psAt = y => TCHorse.scaleAt(HO, y) / ((HO && HO.opt && HO.opt.stage) || 1);      // その 所の 大きさ（px／体の 高さ 1：馬の 大きさ 抜き）
  const gdist = (ax, ay, bx, by) => Math.hypot(ax - bx, (ay - by) * 2);      // 地面の 上の 長さ（縦は 画面の 2倍）
  const cleanTargets = () => [...(BR.trash || []).filter(q => q.items && q.out == null).map(o => ({ o })), ...(BR.poops || []).filter(q => !q.sw).map(o => ({ o, poop: true }))];
  const canClean = () => cleanTargets().length > 0;
  // 第4.257版（まさちゃん 2026/12/01 23:43「トレーニングセンターの馬がうんち掃除お世話中にうんちをすると、そのうんちが取れないバグがある。直して！」）：
  //   前は おそうじを 始めた ときの 山（C.tg）だけを ほうきで 押せた ＝ おそうじの 途中で 馬が した うんちは ほうきが 通りぬけて ちりとりへ 入らず、「きれい！」の あとも のこって いた
  //   ・おそうじの 途中（ズーム・はく 間）に 落ちた うんちは、その 回の 山に 足す（cleanAdopt：sw を つけて C.tg へ。金のうんちなら「金のうんち！」→ おわったら 運がついた）
  //   ・馬が うんちを して いる 途中（しっぽを 上げて まだ 落ちて いない）は おしまいに しない（落ちたら 足して、はいて から おしまい）
  //   ・おしまいの 間（「きれい！」→ 道具を たたむ → ズームが もどる）は 新しい うんちを 始めない（BR.poopHold：tc_horse.js が 待つ。おわったら する）
  //   ・足した うんちが 画面の 外（寄って いる とき）なら、指を はなして いる 間に カメラを ひいて 見せる（cleanFrame：のこりの 山と 道具が ぜんぶ 入る ように）
  function cleanView(xs, ys) {           // おそうじの カメラ：ぜんぶの 山と 道具が 入る ように（1つ だけ なら 寄る）
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const z = BR.stand ? 1 : clamp(Math.min(W / (x1 - x0 + 520), H * 0.62 / (y1 - y0 + 430)), 1, 1.7), hw = W / (2 * z), hh = H / (2 * z);
    return { z, cx: clamp((x0 + x1) / 2 - 20, hw, W - hw), cy: clamp((y0 + y1) / 2 - 70, hh, H - hh) };
  }
  const poopComing = () => !!(BR && BR.poopT != null && !BR.poopDone);      // 馬が うんちを して いる 途中（まだ 落ちて いない）
  function cleanAdopt(t) {               // おそうじの 途中で 落ちた うんちを この 回の 山に 足す（足した 数）
    const C = S.clean; if (!C || (S.phase !== 'zoomin' && S.phase !== 'clean')) return 0;
    let n = 0;
    for (const o of (BR.poops || [])) {
      if (o.sw || C.tg.some(T => T.o === o)) continue;
      o.sw = true; C.tg.push({ o, poop: true, late: t }); n++;
      if (!C.sniff) C.sniff = [o.x, o.y];          // ゴミ だけの おそうじでも、うんちを 片付けたら くんくん しに 来る
      if (o.gold) { C.gold = true; if (S.phase === 'clean') at(t + 0.2, tt => { tagW([o.x, o.y], '金のうんち！', tt, { off: [0, -120], size: 36, dur: 1.8, col: '#b07a10' }); ev(tt, 'gold'); }); }      // ズームの 間に 足した ときは cleanStart が 出す
    }
    if (n) { C.frame = true; if (S.phase === 'clean' && C.pan && !S.demo) panAim(t); }      // ちりとりの 口も のこりの 山の 方へ
    return n;
  }
  function cleanFrame(t) {               // 足した うんちが 画面の 外：指を はなして いる 間に カメラを ひいて 見せる
    const C = S.clean; if (!C || !C.frame || C.down || (S.phase !== 'zoomin' && S.phase !== 'clean')) return;
    if (S.phase === 'clean' && S.zB) return;          // カメラが 動いて いる 途中：おわって から
    C.frame = false;
    const v = S.zB || S.zoom, left = C.tg.filter(T => !T.done);
    const off = T => { const sx = (T.o.x - v.cx) * v.z + W / 2, sy = (T.o.y - v.cy) * v.z + H / 2; return sx < 70 || sx > W - 70 || sy < 240 || sy > 1400; };      // 上の ゲージ・下の ボタンに かからない 所
    if (!left.some(T => T.late != null && off(T))) return;
    const pts = left.map(T => [T.o.x, T.o.y]); if (C.bro) pts.push([C.bro.x, C.bro.y]); if (C.pan) { const pn = panNow(t); pts.push([pn.x, pn.y]); }
    let nv = cleanView(pts.map(p => p[0]), pts.map(p => p[1])); if (nv.z <= 1.02) nv = { z: 1, cx: W / 2, cy: H / 2 };
    if (Math.abs(nv.z - v.z) < 0.01 && Math.abs(nv.cx - v.cx) < 2 && Math.abs(nv.cy - v.cy) < 2) return;
    setZoom(t, nv, ZOOM_IN);
  }
  function pressClean(t) {
    if (pushLive()) { pushWait(t); return; }
    if (drawOut()) { drawOutTag(t); return; }
    cancelAfter(t);
    S.press.clean = t; ev(t, 'button');
    if (S.phase === 'ask' && S.ask) { askBack(t); return; }      // 第4.175版：「抽選を する／しない」の 札が 出て いる ときに もう一度 押す＝とじる
    if (S.busy || S.phase !== 'idle') return;
    const tg = cleanTargets();
    if (!tg.length) {                    // 片付ける ものが ない：できない（トークンは 使わない）
      const m = S.trashIn > 0 ? Math.ceil(S.trashIn / 60) : 0;
      fx({ k: 'tagUI', t0: t, x: BTN.clean[0] - 30, y: BTN.clean[1] - 150, txt: m ? `ゴミはあと${m}分で出るよ` : 'ゴミが出たらお掃除できるよ', size: 30, dur: 1.8 }); ev(t, 'wait'); return;
    }
    if (askOn()) { askOpen(t, 'clean'); return; }      // 第4.175版：先に「抽選を する／しない」
    S.withLot = true; cleanGo(t);
  }
  function cleanGo(t) {                  // おそうじを 始める（「抽選を する／しない」を えらんだ あと）
    const tg = cleanTargets(); if (!tg.length) return;
    if (S.withLot && !haveToken(t, 'clean')) return;
    ev(t, 'care', { kind: 'clean' });
    S.mode = 'clean'; BR.careHold = true; S.holdUntil = Infinity;
    if (tg.some(T => !T.poop)) BR.trashDone = true;          // ここで 片付けた あつかい（tc_app.js：次の 15分が 始まる・とちゅうで 閉じても のこらない）
    for (const T of tg) { if (T.poop) T.o.sw = true; else delete T.o.t0; }
    const lp = tg.filter(T => T.poop).pop(), xs = tg.map(T => T.o.x), ys = tg.map(T => T.o.y);
    S.clean = { t0: t, tg, got: 0, sw: 0, gold: tg.some(T => T.poop && T.o.gold), sniff: lp ? [lp.o.x, lp.o.y] : null, pan: null, bro: null, side: -1, pg: [], inp: [], pm: null, actT: t, grab: null, goff: [0, 0] };      // grab＝つかんで いる 道具（'broom'・'pan'）・goff＝つかんだ ときの ずれ（道具 − 指）
    const v = cleanView(xs, ys);          // カメラ：ぜんぶの 山と 道具が 入る ように（1つ だけ なら 寄る）
    if (v.z > 1.02) { S.phase = 'zoomin'; setZoom(t, v, ZOOM_IN); ev(t, 'zoomin'); }
    else cleanStart(t);
    if (!BR.stand) { const side = sideToward((Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2); BR.want.look = [side * 0.6, -0.1]; }
  }
  function cleanStart(t) {
    const C = S.clean; S.phase = 'clean'; mark('C', t); C.toolT = t; C.actT = t; ev(t, 'unfold'); at(t + 0.2, tt => ev(tt, 'unfold'));
    const T0 = C.tg.reduce((a, b) => (b.o.y > a.o.y ? b : a)), ps = psAt(T0.o.y);      // はじめは いちばん 手前の 山：ほうきは 右・ちりとりは 左
    C.bro = { x: clamp(T0.o.x + 0.8 * ps, 80, W - 80), y: T0.o.y + 8 };
    aimPan(t, T0, [C.bro.x, C.bro.y], true);
    if (!S.demo) at(t + 0.55, tt => { if (S.clean === C && !C.down && !C.got) tagW([(C.bro.x + C.pan.x) / 2, Math.min(C.bro.y, C.pan.y)], 'ほうきとちりとりは指で運べるよ', tt, { off: [0, -170], size: 30, dur: 2.4, rot: 0 }); });      // 第4.165版：つかんで 運ぶ ことを 知らせる
    const gp = C.tg.find(T => T.poop && T.o.gold);
    if (gp) at(t + 0.2, tt => { tagW([gp.o.x, gp.o.y], '金のうんち！', tt, { off: [0, -120], size: 36, dur: 1.8, col: '#b07a10' }); ev(tt, 'gold'); });
  }
  function aimPan(t, T, from, snap) {    // ちりとりを T の むこうがわ（from から 見て）へ：口を T に 向ける
    const C = S.clean, o = T.o, ps = psAt(o.y); let ux = o.x - from[0], uz = (o.y - from[1]) * 2; const L = Math.hypot(ux, uz);
    if (L < 24) { ux = -1; uz = 0; } else { ux /= L; uz /= L; }
    let px = o.x + ux * CLEAN.panD * ps, py = o.y + uz * CLEAN.panD * ps * 0.5;
    if (px < 90 || px > W - 90 || py < 790 || py > 1430) {          // はしで 置けない：置ける 所へ ずらす（山より 手前には しない）
      px = clamp(px, 90, W - 90); py = clamp(py, 790, 1430); const dx = o.x - px, dz = (o.y - py) * 2, d = Math.hypot(dx, dz) || 1;
      if (d < 0.5 * ps) { px = clamp(o.x + (o.x > W / 2 ? -1 : 1) * CLEAN.panD * ps, 90, W - 90); py = clamp(o.y, 790, 1430); }
    }
    const fx_ = o.x - px, fz = (o.y - py) * 2, yaw = Math.atan2(-fz, fx_);          // 口（形の +x）を 山の 方へ：ry(yaw) が +x を（cos, 0, −sin）へ
    const cur = C.pan ? panNow(t) : null;
    C.pan = snap || !cur ? { x: px, y: py, yaw, fx: px, fy: py, fyaw: yaw, t0: t - 1 } : { x: px, y: py, yaw, fx: cur.x, fy: cur.y, fyaw: cur.yaw, t0: t };
    C.act = T;
  }
  const GRAB = { pan: 0.62, tip: 0.5, rod: 0.24, pad: 34, bx: [40, W - 40], by: [770, 1460], px: [90, W - 90], py: [790, 1430] };      // つかめる 近さ（体の 高さ 1 を 1 と して：ちりとりの 幅の 何倍・ほうきの 毛の 先・柄）＋ 指の ぶん（px）／ほうきの 先・ちりとりを 置ける 所
  const segDist = (px, py, ax, ay, bx, by) => { const vx = bx - ax, vy = by - ay, k = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1); return Math.hypot(px - ax - vx * k, py - ay - vy * k); };
  function broomRod() {                  // ほうきの 柄（画面の 上へ のびる・はく 向きの うしろへ 少し かたむく）：［毛の 先 x, y, 柄の 先 x, y］
    const C = S.clean, L = CLEAN.broom * psAt(C.bro.y) * 0.86, sd = C.sideS == null ? C.side : C.sideS; return [C.bro.x, C.bro.y, C.bro.x - sd * 0.22 * L, C.bro.y - L];
  }
  function grabAt(t, x, y) {             // 指の 所に ある 道具：'broom'・'pan'・null（どちらにも とどく ときは 近い 方）
    const C = S.clean, pn = panNow(t), bs = psAt(C.bro.y), rod = broomRod();
    const dp = gdist(x, y, pn.x, pn.y) / (GRAB.pan * CLEAN.pan * psAt(pn.y) + GRAB.pad);
    const db = Math.min(gdist(x, y, C.bro.x, C.bro.y) / (GRAB.tip * bs + GRAB.pad), segDist(x, y, rod[0], rod[1], rod[2], rod[3]) / (GRAB.rod * bs + GRAB.pad));
    return dp >= 1 && db >= 1 ? null : db <= dp ? 'broom' : 'pan';
  }
  function panAim(t) {                   // ちりとりの 口を 向ける：ほうきで 押して いる 山 → なければ いちばん 近い のこりの 山（場所は かえない・向きは すっと 0.22秒）
    const C = S.clean, q = C.pan, left = C.tg.filter(T => !T.done); if (!q || !left.length) return;
    const pn = panNow(t), T = left.find(z => z.held) || left.reduce((a, b) => (gdist(b.o.x, b.o.y, pn.x, pn.y) < gdist(a.o.x, a.o.y, pn.x, pn.y) ? b : a));
    C.act = T; const fx_ = T.o.x - pn.x, fz = (T.o.y - pn.y) * 2; if (Math.hypot(fx_, fz) < 14) return;      // 山が 真上：向きは そのまま
    const yaw = Math.atan2(-fz, fx_); if (Math.abs(angDiff(q.yaw, yaw)) < 0.03) return;
    q.fx = q.x = pn.x; q.fy = q.y = pn.y; q.fyaw = pn.yaw; q.yaw = yaw; q.t0 = t;
  }
  function panNow(t) {                   // ちりとりの いまの 場所と 向き（すっと 動く：0.22秒）
    const q = S.clean.pan, k = easeOut((t - q.t0) / 0.22);
    return { x: lerp(q.fx, q.x, k), y: lerp(q.fy, q.y, k), yaw: q.fyaw + angDiff(q.fyaw, q.yaw) * k };
  }
  function retarget(t, from, force) {    // 指に いちばん 近い のこりの 山を ねらう（force：同じ 山でも ちりとりを 置き直す＝指を 置いた とき）
    const C = S.clean, left = C.tg.filter(T => !T.done); if (!left.length) return;
    const T = left.reduce((a, b) => (gdist(b.o.x, b.o.y, from[0], from[1]) < gdist(a.o.x, a.o.y, from[0], from[1]) ? b : a));
    if (force || T !== C.act) aimPan(t, T, from, false);
  }
  function sweepMove(t, x, y, dx, dy) {  // ほうきの 先（指）が 動いた：とどいた 山は ほうきに 押されて ついて くる → ちりとりの 口に 入ったら 片付く
    const C = S.clean, pn = panNow(t);
    for (const T of C.tg) {
      if (T.done) continue; const o = T.o, ps = psAt(o.y);
      if (!T.held && gdist(o.x, o.y, x, y) < CLEAN.hit * ps) {
        T.held = true; T.off = [o.x - x, o.y - y];
        if (!T.touched) { T.touched = true; C.sw++; ev(t, 'sweep', { n: C.sw }); fx({ k: 'dust', t0: t, w: [o.x, o.y] }); }
      }
      if (!T.held) continue;
      T.off[0] *= 0.9; T.off[1] *= 0.9; o.x = clamp(x + T.off[0], 60, W - 60); o.y = clamp(y + T.off[1], 780, 1440);
      if (!T.poop) { o.sp = Math.max(0.6, (o.sp != null ? o.sp : 1) - 0.003 * Math.hypot(dx, dy)); o.tw = (o.tw || 0) + 0.006 * dx; }
      if (gdist(o.x, o.y, pn.x, pn.y) < CLEAN.mouth * ps) collect(t, T);
    }
    if (!S.demo) panAim(t);                                                  // 第4.165版：ちりとりは 動かない（口 だけ 押して いる 山の 方へ）
    else if ((!C.act || C.act.done) && C.moved > 46) retarget(t, [x, y]);    // 見本：入った → 少し 動かしたら つぎの 山へ ちりとりが 回りこむ
  }
  function collect(t, T) {               // 1つ 片付いた（ちりとりに 入った）
    const C = S.clean, o = T.o, pn = panNow(t), ps = psAt(pn.y), c = Math.cos(pn.yaw), sn = Math.sin(pn.yaw);
    const inn = [pn.x - c * 0.42 * CLEAN.pan * ps, pn.y + sn * 0.42 * CLEAN.pan * ps * 0.5];          // ちりとりの 中（口から 少し 奥）
    T.done = true; T.held = false; C.got++; C.moved = 0; C.actT = t; ev(t, 'inpan'); fx({ k: 'dust', t0: t, w: [pn.x, pn.y] });
    if (PROPS && PROPS.broom && PROPS.pan) {      // 第4.281版：3D の ちりとり ＝ 口を こえて 床の 上へ 入り、たたむ まで 中に のこる（inPan3 → tc_horse.js の drawInPan：壁の うしろは かくれる）
      C.inp.push({ t0: t, poop: !!T.poop, from: [o.x, o.y], sp: o.sp != null ? o.sp : 1, tw: o.tw || 0, items: T.poop ? null : o.items, img: o.img || 0, w: o.w || 0.42, gold: !!o.gold, slot: PAN_SLOT[C.inp.length % PAN_SLOT.length], n: C.inp.length });
      if (T.poop) BR.poops = (BR.poops || []).filter(q => q !== o); else BR.trash = (BR.trash || []).filter(q => q !== o);      // 地面の 絵は すぐ 消す（前は 地面の まま 口の 奥へ すべって ちりとりの 下に もぐって いた）
    } else if (T.poop) { BR.poops = (BR.poops || []).filter(q => q !== o); C.pg.push({ img: o.img || 0, w: o.w || 0.42, gold: !!o.gold, t0: t, from: [o.x, o.y], to: inn, y: o.y }); }      // 3D が ない とき（紙の ちりとり）は 前の まま
    else { o.out = t; o.from = [o.x, o.y, o.sp != null ? o.sp : 1]; o.to = inn; }
    if (!S.demo) panAim(t);                                                  // つぎの 山へ 口を 向ける（場所は そのまま）
    const nose = P('nose'), br = S.demo ? S.finger : [C.bro.x, C.bro.y];     // ほうきの 先（見本は 指）
    if (!C.nibbled && !BR.stand && C.got === 2 && nose && br && Math.hypot(nose[0] - br[0], nose[1] - br[1]) < 300 && (S.demo && S.demo.nibble != null ? S.demo.nibble : T1('nibble', () => rnd() < 1 / 4))) {
      C.nibbled = true; at(t + 0.1, tt => { react('nibble', 1.6, tt, { side: sideToward(br[0], br[1]) }); ev(tt, 'nibble'); tagW(P('nose'), 'もぐっ？', tt + 0.3, { off: [0, -100], size: 34, dur: 1.3 }); });
    }
    cleanAdopt(t);                       // 第4.257版：この コマで 落ちた うんちも この 回の 山に 入れて から「ぜんぶ」を 見る
    if (C.tg.every(q => q.done) && !poopComing()) {       // ぜんぶ 片付いた（馬が うんちを して いる 途中は まだ：落ちたら 足して、はいて から）
      C.end = t;
      at(t + 0.45, tt => { C.foldT = tt; ev(tt, 'fold'); });
      at(t + 0.75, tt => { ev(tt, 'kira'); tagW([pn.x, pn.y], 'きれい！', tt, { off: [0, -130], size: 38, dur: 1.6 }); });      // 第4.151版：地面の キラッ と お花は 出さない（札 だけ）
      if (C.gold) at(t + 1.9, tt => { S.high = 5; S.highBump = tt; fx({ k: 'luck', t0: tt, dur: 2.6 }); ev(tt, 'luck'); });
      S.holdUntil = t + (C.gold ? 4.7 : 2.4); S.phase = 'cleanwait'; at(S.holdUntil - 0.01, tt => { if (S.phase === 'cleanwait') S.phase = 'cleandone'; });
    }
  }
  function cleanStep(t) {                // 1コマ：ちりとりに 入る 山を 動かす・さわらない まま なら のこりを 片付ける
    const C = S.clean;
    if (BR) BR.poopHold = !!(C && C.end != null && S.mode === 'clean');      // 第4.257版：おしまいの 間は 新しい うんちを 始めない（tc_horse.js が 待つ）
    if (!C) return;
    cleanAdopt(t); cleanFrame(t);          // 第4.257版：おそうじの 途中で 落ちた うんちを 足す・画面の 外なら カメラを ひく
    if (BR.trash && BR.trash.length) {
      for (const o of BR.trash) if (o.out != null) { const u = clamp((t - o.out) / 0.3, 0, 1), e = easeOut(u); o.x = lerp(o.from[0], o.to[0], e); o.y = lerp(o.from[1], o.to[1], e); o.sp = lerp(o.from[2], 0.2, e); o.a = 1 - sm((u - 0.45) / 0.55); }
      if (BR.trash.some(o => o.out != null && t - o.out >= 0.3)) BR.trash = BR.trash.filter(o => !(o.out != null && t - o.out >= 0.3));
    }
    C.pg = C.pg.filter(q => t - q.t0 < 0.32);
    if (S.phase === 'clean' && !C.down && t - C.actT > CLEAN.idle) { const left = C.tg.filter(T => !T.done); C.actT = t; if (left.length) { const T = left[0]; aimPan(t, T, [T.o.x + 100, T.o.y], true); collect(t, T); if (S.phase === 'clean') C.actT = t - CLEAN.idle + 0.25; } }
  }
  function worldProp(P3, wx, wy, R, kpx, sh) {      // フィールドの (wx, wy) の 地面に 3D の 物を 置く：馬の 体の 座標の 行列に 直す（馬と 同じ 光・同じ 深さで 描く：tc_horse.js の drawProps）
    const M = TCHorse.M, sH = TCHorse.scaleAt(HO, BR.y), x = (wx - BR.x) / sH, z = (wy - BR.y) / (sH * Math.sin(PITCH)), k = kpx / sH;
    const c = Math.cos(BR.dir), sn = Math.sin(BR.dir);
    return { P: P3, m: M.mul(M.ry(BR.dir), M.mul(M.tr(x, 0, z), M.mul(R, M.sc(k, k, k)))), sh: sh ? [c * x + sn * z, -sn * x + c * z, sh[0] * k, sh[1]] : null };
  }
  function broomPose(t) {                // ほうきの 先の 場所（指）・向き（side：右へ はく ＋1／左へ はく −1 → 柄は うしろへ かたむく）
    const C = S.clean, f = S.demo && C.down && S.finger ? S.finger : null;      // 見本：指＝ほうきの 先。アプリ：つかんで 運ぶ（input が C.bro を 動かす）
    if (f) { C.bro.x = f[0]; C.bro.y = f[1]; }
    C.sideS = C.sideS == null ? C.side : C.sideS + (C.side - C.sideS) * 0.22;
    return { x: C.bro.x, y: C.bro.y, yaw: Math.PI * (0.5 - 0.5 * C.sideS), wob: 0.1 * Math.sin((C.dist || 0) * 0.045) };
  }
  function tools3(t) {                   // 3D の ほうき・ちりとり（馬と いっしょに 描く）
    const C = S.clean; if (!C || C.toolT == null || !C.pan || !PROPS || !PROPS.broom || !PROPS.pan) return null;
    const ft = C.foldT != null ? sm((t - C.foldT) / 0.4) : 0, op = clamp(backOut((t - C.toolT) / 0.4), 0, 1.15) * (1 - ft); if (op <= 0.02) return null;
    const M = TCHorse.M, pn = panNow(t), b = broomPose(t), out = [];
    const pm = worldProp(PROPS.pan, pn.x, pn.y, M.ry(pn.yaw), CLEAN.pan * psAt(pn.y) * op, [0.95, 0.5 * Math.min(1, op)]); out.push(pm);          // 形の 幅 1・口の まん中が 原点・口は +x
    C.pm = { m: pm.m, op, py: pn.y };      // 第4.281版：ちりとりの 中の ゴミ（inPan3）を 同じ 行列で 置く
    out.push(worldProp(PROPS.broom, b.x, b.y, M.mul(M.rx(0.22), M.mul(M.ry(b.yaw), M.rz(b.wob))), CLEAN.broom * psAt(b.y) * op, [0.3, 0.42 * Math.min(1, op)]));      // 形の 長さ 1・毛の 先が 原点・柄は 少し こちらへ たおす
    return out;
  }
  // 第4.281版（まさちゃん 2026/12/12 20:15「トレーニングセンターのお世話のお掃除、ちりとりの下にゴミが入ることがあるからちゃんとちりとりの中に入るようにして！」）：
  //   前は 入った ゴミを 地面の 絵（drawTrash：馬より 先に 地面に 描く）の まま 口の 奥（地面）へ すべらせて 消して いた ＝ 3D の ちりとりの 床（地面より 少し 高い）の 下に もぐって、
  //   口の 手前の ふちから はみ出して 見えて いた（うんちは 紙の 上に 描くので ちりとりの 壁の 上に 重なって いた）
  //   ・入ったら 地面の 絵は すぐ 消して、この 絵（3D の 中の 絵：tc_horse.js の drawInPan）で 口の ふちを ぴょんと こえて 床の 上の 置き場（PAN_SLOT）へ 0.32秒で すべり こむ
  //   ・床の 上に のった まま のこる（小さく まとまる）。たたむ ときは ちりとりと いっしょに 小さく なって 消える
  //   ・深さを 馬・ちりとり・ほうきと くらべて 描く ＝ 手前の 壁・ほうき・馬の 足の うしろは かくれる。床より 少し 上に 置くので 床には かくれない
  //   ・ゴミは 床に ねて いる 絵（地面の ときと 同じ 形から すべり 出す）・うんちは 床に 立てた 絵
  const PAN_SLOT = [[-0.45, 0], [-0.6, -0.2], [-0.6, 0.2], [-0.32, -0.18], [-0.32, 0.18], [-0.7, 0], [-0.46, -0.3], [-0.46, 0.3], [-0.22, 0]];      // 床の 上の 置き場（形の 単位：口が 0・奥の 壁が −0.85・横の 壁が ±0.45）
  const panFloor = x => 0.075 + 0.055 * x + 0.022;      // 床の 上の 高さ（tc_prop_pan の 床：奥 0.03 → 口 0.075）＋ 少し 浮かす（床に かくれない）
  const IN = { dur: 0.32, hop: 0.12, s: 0.4, w: 0.5, p: 0.6 };      // すべり こむ 秒・ふちを こえる 高さ（体の 単位）・山の ひろがり／ゴミの 幅／うんちの 幅（地面の 何倍）
  function inPan3(t) {                   // ちりとりの 中の 絵の ならび（体の 座標：c まん中・u 横はばの 半分・v 絵の 上むきの 半分〈幅の 半分の 長さ：tc_horse.js が 絵の たて横比を かける〉）
    const C = S.clean; if (!C || !C.inp || !C.inp.length || !C.pm || !HO) return null;
    const m = C.pm.m, op = C.pm.op, sH = TCHorse.scaleAt(HO, BR.y), cd = Math.cos(BR.dir), sd = Math.sin(BR.dir), sp = Math.sin(PITCH), cp = Math.cos(PITCH), out = [];
    const Mp = (x, y, z) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];      // 形の 点 → 体の 座標
    const Mv = (x, y, z) => [m[0] * x + m[4] * y + m[8] * z, m[1] * x + m[5] * y + m[9] * z, m[2] * x + m[6] * y + m[10] * z];      // 形の 向き → 体の 座標
    const Fv = (dx, dy, up) => { const x = dx / sH, z = dy / (sH * sp); return [cd * x + sd * z, (up || 0) / (sH * cp), -sd * x + cd * z]; };      // フィールドの 向き（px：dy は 画面の 下・up は 画面の 上へ 立てる px）→ 体の 座標（worldProp と 同じ ry(dir)）
    const Fp = (fx, fy) => { const v = Fv(fx - BR.x, fy - BR.y); return v; };
    const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    const KY = 0.6, al = clamp(op * 1.4, 0, 1);      // KY：地面の ゴミの つぶし（tc_horse.js の TRASH_KY）・al：たたむ ときに うすく
    for (const e of C.inp) {
      const u = clamp((t - e.t0) / IN.dur, 0, 1), k = easeOut(u), hop = Math.sin(Math.PI * Math.min(1, u * 1.15)) * IN.hop * (1 - k * 0.4), ps0 = psAt(e.from[1]), lx = e.slot[0], lz = e.slot[1];
      const fl = (x, n) => panFloor(x) + 0.006 * n;      // あとから 入った ものを 少し 上に（重なりの 順）
      if (e.poop) {                        // うんち：床に 立てた 絵（地面の ときと 同じ 大きさ・場所から）
        const w0 = e.w * ps0 / 2, w1 = e.w * IN.p * psAt(C.pm.py) * op / 2;
        const c0 = Fp(e.from[0], e.from[1]), c1 = Mp(lx, fl(lx, e.n), lz), c = mix(c0, c1, k); c[1] += hop;
        const uu = mix(Fv(w0, 0), Fv(w1, 0), k), vv = mix(Fv(0, 0, w0), Fv(0, 0, w1), k);
        out.push({ poop: true, k: e.img, c, u: uu, v: vv, cy: 0.92, a: al, gold: e.gold });
        continue;
      }
      e.items.forEach((it, j) => {         // ゴミ：床に ねて いる 絵（drawTrash と 同じ 形から すべり 出す）
        const r = it.r + e.tw * (it.k % 2 ? 1 : -1), c_ = Math.cos(r), s_ = Math.sin(r), kk = 0.55 + 0.45 * e.sp, w0 = it.w * ps0 * kk / 2;
        const c0 = Fp(e.from[0] + it.dx * e.sp * ps0, e.from[1] + it.dy * e.sp * KY * ps0);
        const u0 = Fv(c_ * w0, -s_ * w0 * KY), v0 = Fv(-s_ * w0, -c_ * w0 * KY);
        const x = lx + it.dx * IN.s / CLEAN.pan, z = lz + it.dy * IN.s / CLEAN.pan, hw = it.w * IN.w / CLEAN.pan / 2, sl = 0.055;      // 体の 単位 → 形の 単位（ちりとりの 幅 ＝ CLEAN.pan）
        const c1 = Mp(x, fl(x, e.n * 4 + j), z), u1 = Mv(c_ * hw, sl * c_ * hw, s_ * hw), v1 = Mv(-s_ * hw, -sl * s_ * hw, c_ * hw);
        const c = mix(c0, c1, k); c[1] += hop;
        out.push({ poop: false, k: it.k, c, u: mix(u0, u1, k), v: mix(v0, v1, k), cy: 0, a: al });
      });
    }
    return out.length ? out : null;
  }

  // ---------- お世話の あとの PUSH（第4.159版）----------
  //   まさちゃん 2026/11/12 10:37「②お世話が終わったあとに、pushボタンが出てくるようにして(pushボタンは俺が準備する)、当選なら押したタイミングで、当選した内容がでてくるようにして！
  //     ハズレは音だけで知らせて！プフォって空気が抜けるような音がでるようにして！タップは、結果が出てすぐに押せるようにして！
  //     ・10〜100p ピロン！・200〜300 デデーン！・ルーレット当選 キュインキュイーン！…」
  //   「③お世話を1度すると、お世話トークンを1個使う、か、お世話トークンをまとめて使う、が選べるようにして欲しい！・1個の場合は、トークンを1個減らして
  //     ・まとめての場合は、pushボタンを押した回数分トークンが減っていく(溜まっているトークン分しかpushボタンは押せない、表示されないにして！」
  //   → 聞いて 決めた こと：選び方＝PUSH の 横の スイッチ（前に 選んだ 方を おぼえる）・まとめて 使った 分も お世話 1回ずつに 数える・ボタンの 絵に 字は 入れない・チケットは プチュン → いまの 演出
  //   ・ごはん／おそうじが おわる（release）→ PUSH が ぽんっと 出る（S.push）。出て いる 間は ほかの お世話は できない（「PUSH を 押してね」）
  //   ・押した 瞬間（指を 置いた とき）に：トークン −1（ev 'token'＝アプリが お世話 1回に 数える）→ 抽選（careLottery）→ 結果
  //       ハズレ＝音 だけ（ev 'pfo'）／ポイント＝札（pointpop）＋ 10〜100P は ev 'piron'・200〜300P は ev 'dedeen'／ルーレット・ポイント特化ゾーン（第4.165版）＝ev 'kyuin' → 1.0秒 あとに アプリの 演出（O.onPrize）／チケット＝すぐ アプリの 演出（プチュン → 扉）
  //   ・1個（S.bulk＝false）：1回 押したら PUSH は 消える。まとめて（S.bulk＝true）：トークンが ある 間 のこる（押すたびに −1・前の 結果の 札は 消して すぐ 次を 出す）。
  //     「おわる」は まとめてで 1回 以上 押した あと だけ（お世話 1回には トークンを 1つは 使う：前と 同じ）。トークンが 0 に なったら 消える
  //   ・ルーレット・チケットの 演出の 間（S.fxHold）は かくす・押せない。おわったら（まとめてで トークンが あれば）また 出る
  //   ・絵は まさちゃんの 赤い ボタン（tc_push_cap.webp＝赤い ボタン・tc_push_base.webp＝黒い 台：kisekae/tc/push_asset.py）。押すと 赤い ボタン だけが 台の 中へ 沈んで もどる（0.34秒）。
  //     絵が 読めない ときは 紙の 絵の ボタン。ちかちか しない（光らせない・ゆっくり 息を する 大きさ ±1.8%）
  //   ・場所：画面の いちばん 下（お世話の 4つの ボタンの 所）。出て いる 間は お世話の ボタンを かくす（どうせ 押せない）＝ 馬を かくさない（はじめは 画面の まん中に 置いて いた：子馬が ボタンの うしろに すっぽり かくれた）。
  //     ボタンは 馬より 手前の 地面に 置いて ある 見え方（馬が いちばん 手前〈y 1372〉に いても、ボタンの 下の はし〈影 y 1560〉の 方が 手前）。結果の 札（pointpop・ルーレット！）は 画面の まん中（y 720）
  // 第4.173版（まさちゃん 2026/11/14 23:34「トレーニングセンターの抽選を、今のボタンと、もう一つボール落としができるようにしたい！」）：
  //   PUSH の 左下（のこりの トークンの 札の 下）に「お世話チャレンジ」の 入口（dp：台の 小さい 絵と 名前の 札。押すと アプリが 玉を 落とす 台を 開く＝O.onDrop）。
  //   絵と データが 読めて いる とき だけ 出す（O.dropOk）。「おわる」（まとめてで 1回 以上 押した あと）は その 所から 右の 列の 下（「まとめて 使う」の 下）へ うつした
  const PUSHG = { x: 526, y: 1436, w: 360, ar: 646 / 660, depth: 12, m1: [894, 1386], mn: [894, 1492], mw: 270, mh: 92, tok: [158, 1392], tw: 270, th: 124, end: [894, 1598], ew: 220, eh: 84, tap: [526, 1232], dp: [158, 1556], dpw: 270, dph: 172, dpq: [318, 1490], dpqr: 25 };
  // 第4.243版（まさちゃん 2026/11/29 01:14「トレーニングセンターの玉落とし抽選の横にもビックリマークをつけて、画像をつけて説明が出てくるようにして！」）：
  //   お世話チャレンジの 入口の 右上の 横に 金の 丸の「！」（dpq：まん中・dpqr：半径）。押すと アプリが 遊び方を 出す（O.onDropHelp → pt_note.js の TengelHelp.open('drop')）。
  //   PUSH の 台（だ円：左の はし 約 346）に かからない 所。O.onDropHelp が ない（使い方が ない）ときは 出さない
  let pushCap = null, pushBase = null, dpIcon = null, dpqG = null;      // dpqG：入口の 横の「！」の 金の ぼかし（第4.251版：使い回す）
  const dropOk = () => !!(O.dropOk && O.dropOk());
  // 第4.280版（射的抽選・ウルトラパック）：入口カードを 2枚の 束に（お世話チャレンジ⇄射的抽選：まさちゃん 12/09 08:56「玉おとし抽選のテロップとタップで入れ替えられるようにして！
  //   びっくりマークのしたにトレードマークみたいなの付けて、タップするたびトレードされるようにして！ 常に後ろにテロップが重なって少し見えるようにして！ ユーザーができるだけ分かりやすく！」）
  //   ・「！」の 下に 入れ替えボタン（⇄：同じ 金の 丸）と 小さく「入れ替え」。押すたびに 前後が 入れ替わる（後ろの カードの 見えて いる 所を 押しても）
  //   ・後ろの カードは いつも 左上に ずらして 少し かたむけて 見せる（少し 暗く）。ふちの 色：お世話チャレンジ＝金・射的抽選＝赤
  //   ・カードを 重ねる 場所の ため、お世話トークンの 札を 少し 上へ（tok の y −26）
  //   ・はじめて だけ「タップで○○と入れ替え」の 吹き出しと 光る 輪（1回 入れ替えたら 出さない）。入れ替えたら「○○にしたよ」。前に 出した 方を おぼえる
  //   ・「！」は 前の カードの 遊び方
  const shootOk = () => !!(O.shootOk && O.shootOk());
  const SWAP = { sw: [318, 1556], back: { x: -12, y: -30, a: -0.052 }, dur: 0.46, key: 'tengel.tcpick', hintKey: 'tengel.tcpickhint', lockKey: 'tengel.tcshlockhint' };
  let shIcon = null, ePick = 'drop', pickHint = true, lockHint = true, swapA = null;
  try { ePick = localStorage.getItem(SWAP.key) === 'shoot' ? 'shoot' : 'drop'; pickHint = localStorage.getItem(SWAP.hintKey) !== '0'; lockHint = localStorage.getItem(SWAP.lockKey) !== '0'; } catch (e) { /* なし */ }
  // 第4.283版（まさちゃん 2026/12/13 00:31「最初から玉落とし抽選の後ろに見えるように設置しておいて！でタップしたらウルトラパックの案内に入るようにして！」）：
  //   ウルトラパックを 持って いない（アプリで 買える とき：tc_app.js の shootLocked）も、射的抽選の カードを お世話チャレンジの 後ろに 見せる（前は いつも お世話チャレンジ）。
  //   後ろの カード・下の 丸い ボタン（🔒・「射的抽選」）を 押すと ウルトラパックの 案内（onShootLocked）。はじめて だけ「タップで ウルトラパックの案内」の 吹き出し。買ったら いつもの 入れ替え
  const shootLk = () => !shootOk() && !!(O.shootLocked && O.shootLocked());
  const stackOn = () => dropOk() && (shootOk() || shootLk());       // 2枚の 束（どちらか だけの ときは 1枚）
  const frontKind = () => (stackOn() ? (shootLk() ? 'drop' : ePick) : shootOk() ? 'shoot' : 'drop');
  const entryOk = () => dropOk() || shootOk();
  const tokY = () => (stackOn() ? PUSHG.tok[1] - 26 : PUSHG.tok[1]);
  const DROP_WAIT = 0.4;      // PUSH が 出て から この 秒は 入口を 押しても 開かない（入口は 撫でるの ボタンの あった 所：お世話が おわる 瞬間に そこを さわって いた 指で 開かない ように）
  const pushLive = () => !!(S.push && S.push.hideT == null);
  function pushK(t) { const Pn = S.push; if (!Pn) return 0; const u = t - Pn.t0; return u < 0 ? 0 : sm(u / 0.2) * (Pn.hideT != null ? 1 - sm((t - Pn.hideT) / 0.22) : 1); }      // PUSH が 出て いる 度合い 0〜1（お世話の ボタンを かくす）
  function pushOpen(t) {
    if (pushLive()) return;
    if (O.drawLeft && O.drawLeft() < 1) return;      // 第4.168版：幻の馬・神様馬の 抽選の 上限を つかい切った → PUSH は 出さない（馬は すぐ 帰る：tc_app.js）
    if (S.demo && !(S.demo.press || []).some(q => q[1] === 'push')) return;      // 見本：PUSH を 押す 見本 だけ 出す
    if (S.stock < 1) return;
    S.push = { t0: t, n: 0, hitT: -9, hideT: null, lock: t + 0.1, res: null, modeT: -9, waitT: -9 };
    ev(t, 'pushin'); if (O.onPush) O.onPush(true);
  }
  function pushClose(t) { const Pn = S.push; if (!Pn || Pn.hideT != null) return; Pn.hideT = t; if (O.onPush) O.onPush(false); }
  function pushPress(t) {                // PUSH を 押した：トークン −1 → 抽選 → 結果。押せた ときは true
    const Pn = S.push; if (!Pn || Pn.hideT != null || t < Pn.lock || S.fxHold) return false;
    if (S.stock < 1) { pushClose(t); return false; }
    if (O.drawLeft && O.drawLeft() < 1) { pushClose(t); return false; }      // 第4.168版：抽選の 上限（幻の馬 10回・神様馬 5回）を こえては 押せない
    S.stock -= 1; S.stockDrop = t; Pn.n++; Pn.hitT = t; S.lotT = t; ev(t, 'token');      // lotT（第4.252版）：さいごに 抽選した 時刻（アプリは 少しの 間 育てない）
    const z = careLottery(), pz = z == null ? null : typeof z === 'object' ? z : { k: 'pt', v: z };
    Pn.res = pz ? (pz.k === 'pt' ? pz.v : pz.k) : 0;
    S.fx = S.fx.filter(f => f.k !== 'pointpop' && f.k !== 'rtcue');      // 前の 結果の 札は 消す（つづけて 押した とき：すぐ 次の 結果）
    if (!pz) ev(t, 'pfo');                                               // ハズレ：音 だけ（プフォ）
    else if (pz.k === 'pt') { fx({ k: 'pointpop', t0: t, v: pz.v, dur: 2.0 }); if (pz.v >= 200) ev(t, 'dedeen'); else ev(t, 'piron'); if (O.onPrize) O.onPrize(pz); }      // 10〜100P：ピロン・200〜300P：デデーン
    else if (pz.k === 'rt' || pz.k === 'zn') { ev(t, 'kyuin'); fx({ k: 'rtcue', t0: t, dur: 1.1, txt: pz.k === 'zn' ? '特化ゾーン！' : null }); Pn.lock = t + 1.3; at(t + 1.0, tt => { if (O.onPrize) O.onPrize(pz); }); }      // キュインキュイーン → ルーレット／ポイント特化ゾーン（第4.165版）
    else { Pn.lock = t + 0.5; if (O.onPrize) O.onPrize(pz); }            // チケット：アプリが プチュン → 扉の 演出
    if (!S.bulk || S.stock < 1 || (O.drawLeft && O.drawLeft() < 1)) pushClose(t + 0.3);      // 1個 使う・トークンが なくなった・抽選の 上限に なった（第4.168版：ev('token') で アプリが もう 数えて いる）→ 押した 動きの あと 消える
    return true;
  }
  // 第4.173版：お世話チャレンジ（tc_drop.js）から。dropUse＝玉 1こ ぶんの トークンを 使う（PUSH を 1回 押したのと 同じ 数え方：ev 'token'＝お世話 1回）・
  //   pushDone＝チャレンジで 1こ 以上 落として もどった → PUSH は 消える（お世話の あとの 抽選は すんだ）
  function dropUse(t) { if (S.stock < 1) return false; S.stock -= 1; S.stockDrop = t; S.lotT = t; if (S.push) S.push.n++; ev(t, 'token', { mute: true }); return true; }      // mute：トークンの 音は 鳴らさない（玉が 出る 音が ある）
  function pushDone(t) { if (pushLive()) pushClose(t); }
  function pushMode(t, bulk) { const Pn = S.push; if (!pushLive() || S.bulk === !!bulk) return; S.bulk = !!bulk; Pn.modeT = t; ev(t, 'button'); if (O.onBulk) O.onBulk(S.bulk); }
  function pushEnd(t) { const Pn = S.push; if (!pushLive() || !S.bulk || Pn.n < 1) return; ev(t, 'fold'); pushClose(t); }      // おわる（まとめてで 1回 以上 押した あと）
  function pushWait(t) { const Pn = S.push; if (t - Pn.waitT < 1.2) return; Pn.waitT = t; fx({ k: 'tagUI', t0: t, x: PUSHG.x, y: PUSHG.y - 300, txt: '先にPUSHを押してね', size: 34, dur: 1.6 }); ev(t, 'wait'); }
  function chip(c, w, h, txt, on, size, pop, btn) {      // 紙の 札の ボタン（on：えらんで いる＝金色・btn：ふつうの 押せる ボタン＝こい 字）
    g.save(); g.translate(c[0], c[1]); g.scale(pop, pop); g.lineWidth = 0.8; const k = 18;
    pf([[-w / 2 + 5, -h / 2 + 7], [w / 2 + 5, -h / 2 + 7], [w / 2 + 5, h / 2 + 7], [-w / 2 + 5, h / 2 + 7]], 'rgba(40,20,5,0.22)');
    pf([[-w / 2, -h / 2], [w / 2 - k, -h / 2], [w / 2, -h / 2 + k], [w / 2, h / 2], [-w / 2, h / 2]], on ? '#f6c24a' : '#fff8ec');
    pf([[-w / 2, h * 0.08], [w / 2, h * 0.08], [w / 2, h / 2], [-w / 2, h / 2]], on ? '#eaae32' : '#f8ecd4');
    pf([[w / 2 - k, -h / 2], [w / 2, -h / 2 + k], [w / 2 - k, -h / 2 + k]], on ? '#c98a1c' : '#e6cf9f');
    if (on) { g.strokeStyle = '#8a5a12'; g.lineWidth = 4; g.strokeRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6); }
    if (btn) { g.strokeStyle = '#d9b77c'; g.lineWidth = 3; g.strokeRect(-w / 2 + 2.5, -h / 2 + 2.5, w - 5, h - 5); }
    label(txt, 0, 2, size, on ? '#5b3412' : btn ? '#7a4520' : '#9a7a55', on ? '#fff3cf' : null, on ? 6 : 0);
    g.restore();
  }
  function drawPush(t) {
    const Pn = S.push; if (!Pn) return;
    const u = t - Pn.t0; if (u < 0) return;
    const G = PUSHG, out = Pn.hideT != null ? sm((t - Pn.hideT) / 0.22) : 0;
    Pn.cov = (Pn.cov || 0) + ((S.fxHold ? 1 : 0) - (Pn.cov || 0)) * 0.3;                      // ルーレット・チケットの 演出の 間は かくす
    const a = sm(u / 0.16) * (1 - out) * (1 - Pn.cov); if (a <= 0.01) return;
    const hv = t - Pn.hitT, pd = hv < 0 || hv > 0.34 ? 0 : hv < 0.05 ? hv / 0.05 : hv < 0.12 ? 1 : Math.max(-0.12, 1 - backOut((hv - 0.12) / 0.22));      // 押しこみ 0〜1（すっと 沈んで ぽよんと もどる）
    const uq = tq(t, 30) - Pn.t0;                      // ゆっくり した ゆれ用の 時間（第4.177版：1秒に 30回）
    const s = backOut(u / 0.32) * (1 - 0.2 * out) * (1 + 0.018 * Math.sin(TAU * 0.7 * uq)) * (1 - 0.025 * Math.max(0, pd)), w = G.w, h = w * G.ar;
    g.save(); g.globalAlpha *= a;
    // 地面の 影
    g.save(); g.translate(G.x, G.y + h * 0.36 * s); g.scale(1, 0.26); g.fillStyle = 'rgba(30,16,4,0.28)'; g.beginPath(); g.arc(0, 0, w * 0.47 * s, 0, TAU); g.fill(); g.restore();
    // 押した ときの 輪（1回：ふわっと 広がって 消える）
    if (hv >= 0 && hv < 0.45) { const q = hv / 0.45; g.save(); g.strokeStyle = `rgba(255,255,255,${0.85 * (1 - q)})`; g.lineWidth = 10 * (1 - 0.6 * q); g.beginPath(); g.ellipse(G.x, G.y + 6, w * (0.5 + 0.2 * easeOut(q)), h * (0.49 + 0.19 * easeOut(q)), 0, 0, TAU); g.stroke(); g.restore(); }
    g.save(); g.translate(G.x, G.y); g.scale(s, s);
    if (pushCap && pushCap.naturalWidth && pushBase && pushBase.naturalWidth) {
      g.drawImage(pushCap, -w / 2, -h / 2 + Math.max(-1.6, pd * G.depth), w, h);            // 赤い ボタン：押した ぶん 下へ（台の うしろへ 沈む）
      g.drawImage(pushBase, -w / 2, -h / 2, w, h);
    } else {                             // 絵が 読めない：紙の 絵の ボタン
      const r = w * 0.44, dy = Math.max(0, pd) * G.depth; g.lineWidth = 1;
      g.fillStyle = '#3a3a3c'; g.beginPath(); g.ellipse(0, h * 0.2, r * 1.08, r * 0.62, 0, 0, TAU); g.fill();
      g.fillStyle = '#b3201b'; g.beginPath(); g.ellipse(0, h * 0.1 + dy * 0.4, r, r * 0.6, 0, 0, TAU); g.fill();
      g.fillStyle = '#e8302a'; g.beginPath(); g.ellipse(0, -h * 0.06 + dy, r, r * 0.6, 0, 0, TAU); g.fill();
    }
    g.restore();
    // 「タップ！」の 札（はじめて 押す まで：ゆっくり ゆれる）
    if (Pn.n === 0) { const k = sm((u - 0.3) / 0.25); if (k > 0) { g.save(); g.globalAlpha *= k; tag(G.tap[0], G.tap[1] + 5 * Math.sin(TAU * 0.9 * uq), 'タップ！', 40, 1, 1, 0, '#c2362b'); g.restore(); } }
    // 左：のこりの トークン
    const pop = backOut(clamp((u - 0.08) / 0.3, 0, 1));
    if (pop > 0.01) {
      g.save(); g.translate(G.tok[0], tokY()); g.scale(pop, pop); panel(-G.tw / 2, -G.th / 2, G.tw, G.th, 20);
      label('お世話トークン', 0, -30, 27, '#7a4520');
      const bq = hv >= 0 && hv < 0.4 ? 1 + 0.16 * Math.sin(Math.PI * hv / 0.4) : 1;
      label('残り', -62, 22, 28, '#9a7a55'); g.save(); g.translate(34, 20); g.scale(bq, bq); label(String(S.stock), 0, 0, 52, '#3f7f3a', '#fff8ec', 6); g.restore(); label('こ', 96, 24, 26, '#9a7a55');
      g.restore();
      // 右：1個 使う／まとめて 使う の スイッチ（えらんで いる 方が 金色）
      const mq = t - Pn.modeT, mp = mq >= 0 && mq < 0.3 ? 1 + 0.08 * Math.sin(Math.PI * mq / 0.3) : 1;
      chip(G.m1, G.mw, G.mh, '1個使う', !S.bulk, 36, pop * (!S.bulk ? mp : 1));
      chip(G.mn, G.mw, G.mh, 'まとめて使う', S.bulk, 36, pop * (S.bulk ? mp : 1));
      // おわる（まとめてで 1回 以上 押した あと）
      if (S.bulk && Pn.n >= 1) chip(G.end, G.ew, G.eh, '終わる', false, 36, pop, true);
      // 左下：お世話チャレンジ（玉を 落とす 台）・射的抽選（第4.280版）の 入口：小さい 絵 ＋ 名前（2枚の ときは 束）
      if (entryOk()) {
        const dq = t - (S.press.dp == null ? -9 : S.press.dp), ds = pop * (dq >= 0 && dq < 0.22 ? 0.95 : 1) * (1 + 0.012 * Math.sin(TAU * 0.6 * uq));
        const F = frontKind(), B = SWAP.back;
        if (stackOn()) {
          const back = F === 'drop' ? 'shoot' : 'drop';
          if (swapA) {
            const p = clamp((t - swapA.t) / SWAP.dur, 0, 1), e = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2, sn = Math.sin(Math.PI * p);
            const out = { x: B.x * e - 46 * sn, y: B.y * e + 12 * sn, a: B.a * e - 0.06 * sn, s: 1 - 0.05 * sn, d: 0.16 * e };
            const inn = { x: B.x * (1 - e) + 24 * sn, y: B.y * (1 - e) - 6 * sn, a: B.a * (1 - e), s: 1 + 0.03 * sn, d: 0.16 * (1 - e) };
            const dOut = () => entryCard(swapA.from, G.dp[0] + out.x, G.dp[1] + out.y, out.a, pop * out.s, out.d), dIn = () => entryCard(F, G.dp[0] + inn.x, G.dp[1] + inn.y, inn.a, pop * inn.s, inn.d);
            if (p < 0.5) { dIn(); dOut(); } else { dOut(); dIn(); }
            if (p >= 1) swapA = null;
          } else {
            entryCard(back, G.dp[0] + B.x, G.dp[1] + B.y, B.a, pop, 0.16);
            entryCard(F, G.dp[0], G.dp[1], 0, ds, 0);
          }
        } else entryCard(F, G.dp[0], G.dp[1], 0, ds, 0);
        const helpFn = F === 'shoot' ? O.onShootHelp : O.onDropHelp;
        if (helpFn) {      // 第4.243版：入口の 横の「！」（遊び方）。第4.280版：前の カードの 遊び方
          const qq = t - (S.press.dpq == null ? -9 : S.press.dpq), qs = pop * (qq >= 0 && qq < 0.22 ? 0.9 : 1), r = G.dpqr;
          g.save(); g.translate(G.dpq[0], G.dpq[1]); g.scale(qs, qs);
          g.fillStyle = 'rgba(40,20,5,0.3)'; g.beginPath(); g.arc(3, 5, r + 3, 0, TAU); g.fill();
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, r + 3, 0, TAU); g.fill();
          if (!dpqG) { dpqG = g.createLinearGradient(0, -r, 0, r); dpqG.addColorStop(0, '#ffd76a'); dpqG.addColorStop(1, '#e2a23b'); }
          g.fillStyle = dpqG; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
          label('!', 0, 2, 34, '#3a2405');
          g.restore();
        }
        if (stackOn()) {   // 第4.280版：入れ替えボタン（⇄）と「入れ替え」・はじめて だけ 光る 輪と 吹き出し
          const sq = t - (S.press.sw == null ? -9 : S.press.sw), ss = pop * (sq >= 0 && sq < 0.22 ? 0.88 : 1), r = G.dpqr, c = SWAP.sw;
          const lk = shootLk(), hint = lk ? lockHint : pickHint;      // 第4.283版：射的抽選が まだ（ウルトラパック）→ 🔒・押すと 案内
          if (hint && !swapA) { const hs = Math.sin(tq(t, 30) * 5); g.save(); g.translate(c[0], c[1]); g.strokeStyle = `rgba(255,215,106,${0.55 + 0.45 * hs})`; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, r + 9 + 3 * hs, 0, TAU); g.stroke(); g.restore(); }      // 第4.319版：ゆれは 1秒に 30回（tq：PUSH と 同じ コマで うごく＝毎コマは 描き直さない）
          g.save(); g.translate(c[0], c[1]); g.scale(ss, ss);
          g.fillStyle = 'rgba(40,20,5,0.3)'; g.beginPath(); g.arc(3, 5, r + 3, 0, TAU); g.fill();
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, r + 3, 0, TAU); g.fill();
          if (!dpqG) { dpqG = g.createLinearGradient(0, -r, 0, r); dpqG.addColorStop(0, '#ffd76a'); dpqG.addColorStop(1, '#e2a23b'); }
          g.fillStyle = dpqG; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
          g.strokeStyle = '#3a2405'; g.fillStyle = '#3a2405'; g.lineWidth = 4.2; g.lineCap = 'round';
          if (lk) label('🔒', 0, 2, 28, '#3a2405');
          else {
            const ar = (y, dir) => { g.beginPath(); g.moveTo(-12 * dir, y); g.lineTo(8 * dir, y); g.stroke(); g.beginPath(); g.moveTo(14 * dir, y); g.lineTo(5 * dir, y - 7); g.lineTo(5 * dir, y + 7); g.closePath(); g.fill(); };
            ar(-7, 1); ar(7, -1);
          }
          g.restore();
          label(lk ? '射的抽選' : '入れ替え', c[0], c[1] + 44, 19, '#7a4520', '#fff8ec', 6);
          if (hint && !swapA && pop > 0.99) {
            const nm = F === 'drop' ? '射的抽選' : 'お世話チャレンジ', txt = lk ? 'タップでウルトラパックの案内' : `タップで${nm}と入れ替え`;      // 第4.314版：画面の 字の 間の スペースを とった
            g.save(); g.font = `700 24px ${FONT}`; const tw = g.measureText(txt).width, w = tw + 32, h = 48, x = c[0] + 40, y = c[1], bob = Math.sin(tq(t, 30) * 4) * 3;
            g.translate(bob, 0);
            pf([[x + 8, y - h / 2], [x + 8 + w, y - h / 2], [x + 8 + w, y + h / 2], [x + 8, y + h / 2], [x + 8, y + 8], [x - 4, y], [x + 8, y - 8]], 'rgba(60,30,8,.92)');
            g.strokeStyle = '#ffd76a'; g.lineWidth = 2.5; g.stroke(); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#ffe9a8'; g.fillText(txt, x + 24, y + 1); g.restore();
          }
        }
      }
    }
    g.restore();
  }
  // 第4.280版：入口カード 1枚（kind：'drop'・'shoot'）。x・y＝まん中・a＝かたむき・sc＝大きさ・dim＝暗さ（後ろの カード）
  function entryCard(kind, x, y, a, sc, dim) {
    const w = PUSHG.dpw, h = PUSHG.dph, k = 22, sh = kind === 'shoot';
    g.save(); g.translate(x, y); g.rotate(a); g.scale(sc, sc); g.lineWidth = 0.8;
    pf([[-w / 2 + 6, -h / 2 + 8], [w / 2 + 6, -h / 2 + 8], [w / 2 + 6, h / 2 + 8], [-w / 2 + 6, h / 2 + 8]], 'rgba(40,20,5,0.24)');
    pf([[-w / 2, -h / 2], [w / 2 - k, -h / 2], [w / 2, -h / 2 + k], [w / 2, h / 2], [-w / 2, h / 2]], '#fff8ec');
    pf([[-w / 2, h * 0.16], [w / 2, h * 0.16], [w / 2, h / 2], [-w / 2, h / 2]], '#f8ecd4');
    pf([[w / 2 - k, -h / 2], [w / 2, -h / 2 + k], [w / 2 - k, -h / 2 + k]], '#e6cf9f');
    g.strokeStyle = sh ? '#d0453a' : '#e0a21f'; g.lineWidth = 4; g.strokeRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6);
    const ic = sh ? shIcon : dpIcon;
    if (ic && ic.naturalWidth) { const ih = h - 20, iw = ih * ic.naturalWidth / ic.naturalHeight; g.drawImage(ic, -w / 2 + 12, -ih / 2, iw, ih); }
    if (sh) { const lk = shootLk(); label('射的抽選', 46, -25, 33, '#7a4520'); label(lk ? '🔒 ウルトラパック' : '的を撃つ', 46, 44, lk ? 20 : 24, '#c2362b'); }      // 第4.283版：まだ（ウルトラパック）
    else {
      label('お世話', 46, -44, 31, '#7a4520'); label('チャレンジ', 46, -6, 31, '#7a4520');
      const lk = O.dropLock ? +O.dropLock() || 0 : 0; S.dpLock = lk; label(lk ? `🔒 解放 ${lk.toLocaleString('ja-JP')}P` : '玉を落とす', 46, 44, lk ? 22 : 24, '#c2362b');      // 第4.212版：解放して いない（おもちゃ）ときは 値段
    }
    if (dim > 0.001) pf([[-w / 2, -h / 2], [w / 2 - k, -h / 2], [w / 2, -h / 2 + k], [w / 2, h / 2], [-w / 2, h / 2]], `rgba(70,40,15,${dim})`);
    g.restore();
  }
  function lockTap(t) {                      // 第4.283版：射的抽選が まだ（ウルトラパック）→ ウルトラパックの 案内（tc_app.js → points_ui.js）
    S.press.sw = t; ev(t, 'button');
    if (lockHint) { lockHint = false; try { localStorage.setItem(SWAP.lockKey, '0'); } catch (e) { /* なし */ } }
    if (O.onShootLocked) O.onShootLocked();
  }
  function swapPick(t) {                     // 第4.280版：入口カードを 入れ替える（前に 出した 方を おぼえる・はじめての 吹き出しは 1回 入れ替えたら 出さない）
    if (!stackOn() || swapA) return;
    S.press.sw = t; const from = ePick; ePick = ePick === 'drop' ? 'shoot' : 'drop';
    let cm = false; try { cm = !!(window.TengelFx && window.TengelFx.calm && window.TengelFx.calm()) || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { cm = false; }
    swapA = cm ? null : { t, from };
    try { localStorage.setItem(SWAP.key, ePick); } catch (e) { /* なし */ }
    if (pickHint) { pickHint = false; try { localStorage.setItem(SWAP.hintKey, '0'); } catch (e) { /* なし */ } }
    ev(t, 'fold');
    fx({ k: 'tagUI', t0: t, x: PUSHG.dp[0] + 60, y: PUSHG.dp[1] - 140, txt: `${ePick === 'shoot' ? '射的抽選' : 'お世話チャレンジ'}にしたよ`, size: 30, dur: 1.4 });
  }
  function hitEntry(x, y, base) {            // 回した カードの 中か（左上 基準に もどして 見る）
    const G = PUSHG, cx = G.dp[0] + base.x, cy = G.dp[1] + base.y, c = Math.cos(-base.a), sn = Math.sin(-base.a), dx = x - cx, dy = y - cy;
    const u = dx * c - dy * sn, v = dx * sn + dy * c; return Math.abs(u) <= G.dpw / 2 && Math.abs(v) <= G.dph / 2;
  }

  // ---------- ボタン ----------
  function cancelAfter(t) {              // おそうじの あとの くんくん（歩いて 行く・かぐ）の 間に ボタンを 押した：やめて すぐ 次の お世話へ（第4.151版）
    if (S.phase !== 'after') return;
    S.afterSniff = false; S.mode = null; S.phase = 'idle'; BR.careHold = false; BR.forcedWalk = false; BR.hurry = 1; S.holdUntil = -1; mark('Z2', t);
    for (const r of (BR.reacts || [])) if ((r.k === 'sniff' || r.k === 'swish') && r.cut == null) r.cut = Math.max(t, r.t0);
    if (BR.mode === 'walk') { BR.mode = 'idle'; BR.until = t + 2; }
  }
  function pressPet(t) {
    if (pushLive()) { pushWait(t); return; }
    cancelAfter(t);
    S.press.pet = t; ev(t, 'button');
    if (S.busy || S.phase !== 'idle') return;
    if (t < S.coolUntil) { fx({ k: 'tagUI', t0: t, x: BTN.pet[0] + 40, y: BTN.pet[1] - 150, txt: `あと${Math.ceil(S.coolUntil - t)}秒`, size: 36, dur: 1.4 }); ev(t, 'wait'); return; }
    if (stockFull()) maxTag(t);          // トークンが 最大：撫でても ハートの 抽選は 待ち（トークンは ふえない）ことを 知らせる
    else if (lotWaiting() && !lotOK()) lotNote(t);      // ハート 10こ・トークン 20〜24こ：抽選は 待ち
    if (lotWaiting() && lotOK()) S.lotGo = true;        // ハート 10こ・トークン 20こ未満：なでなくても すぐ 抽選
    petStart(t);
  }
  function pressCall(t, kind) {
    if (pushLive()) { pushWait(t); return; }
    cancelAfter(t);
    S.press.call = t; ev(t, 'button');
    if (S.busy || S.phase !== 'idle' || BR.sl > 0.001) return;
    if (t < S.callCoolUntil) { fx({ k: 'tagUI', t0: t, x: BTN.call[0] - 40, y: BTN.call[1] - 150, txt: `あと${Math.ceil(S.callCoolUntil - t)}秒`, size: 36, dur: 1.4 }); ev(t, 'wait'); return; }
    if (t - S.callLast > RULE.cool) S.callN = 0;          // 7秒 あけたら 数え直し
    S.callN++;
    kind = kind || T1('call', () => ['come', 'turn', 'amae'][Math.floor(rnd() * 3) % 3]);
    S.mode = 'call'; S.callKind = kind; BR.careHold = true; S.holdUntil = Infinity; ev(t, 'call', { kind });
    fx({ k: 'notes', t0: t });
    if (BR.stand) { BR.reacts = []; callArrive(t + 0.1); return; }       // 幻の馬・神様馬：正面の まま（歩かない）
    if (kind === 'turn') {             // 振り向く：その場で 体を こちらへ 向けて（ななめ 前）から 顔を こちらへ
      if (BR.mode === 'walk') BR.mode = 'idle';
      const want = Math.cos(BR.dir) >= 0 ? 0.6 : Math.PI - 0.6;
      if (Math.abs(angDiff(BR.dir, want)) > 0.25) { S.route = []; S.turnAfter = true; S.turnTarget = want; S.phase = 'approach'; BR.hurry = HURRY; }
      else callArrive(t + 0.1);
    } else approach(t);
  }
  function callArrive(t) {
    S.phase = 'callact'; BR.mode = 'idle'; BR.until = Math.max(BR.until, t + 6);
    const side = sideToward(BR.x, BR.y + 200);
    if (BR.stand) {                    // 幻の馬・神様馬：正面の まま（近づく → 首を 下げて 顔を よせる・振り向く → よそ見から こちらへ・甘える → すりすり）
      if (S.callKind === 'come') { at(t, tt => { react('nod', 1.8, tt); react('happy', 2.2, tt); ev(tt, 'nod'); tagW(P('poll'), 'ぶるるっ', tt + 0.2, { off: [60, -60] }); }); S.holdUntil = t + 2.6; }
      else if (S.callKind === 'turn') { at(t, tt => { BR.want.look = [0.75, 0.05]; }); at(t + 0.9, tt => { BR.want.look = [0, 0.28]; ev(tt, 'turn'); tagW(P('poll'), '！', tt + 0.4, { off: [60, -60], size: 44 }); }); S.holdUntil = t + 3.6; }
      else { at(t, tt => { react('nuzzle', 3.4, tt, { side: 1 }); react('happy', 3.4, tt); ev(tt, 'amae'); tagW(P('poll'), 'すりすり', tt + 0.4, { off: [70, -60], dur: 2.0 }); });
        for (let k = 0; k < 4; k++) at(t + 0.5 + k * 0.62, tt => { const p = P('poll'); if (p) fx({ k: 'mini', t0: tt, w: [p[0] + (hash(tt * 3) - 0.5) * 90, p[1] - 10], r: 22, dx: (hash(tt * 7) - 0.5) * 60 }); ev(tt, 'heartpop'); });
        S.holdUntil = t + 4.0; }
      return;
    }
    if (S.callKind === 'come') {       // 近づいて くる：着いたら ぶるるっと うなずく（第4.263版：着いた 向きの まま・首は こちらへ）
      at(t + 0.05, tt => { react('nod', 1.6, tt); react('swish', 2.0, tt + 0.3); ev(tt, 'nod'); tagW(P('poll'), 'ぶるるっ', tt + 0.2, { off: [30, -90] }); BR.want.look = [camYaw() * 0.5, 0.15]; });
      S.holdUntil = t + 2.6;
    } else if (S.callKind === 'turn') {  // 振り向く：首を こちらへ ぐっと 向けて 見つめる
      at(t, tt => { BR.want.look = [side * 1.0, 0.32]; ev(tt, 'turn'); });
      at(t + 0.7, tt => { tagW(P('poll'), '！', tt, { off: [20, -96], size: 44 }); react('swish', 1.8, tt); });
      S.holdUntil = t + 3.4;
    } else {                           // 甘える：近くで 頭を すりすり・ハートが ぽわっ（第4.263版：着いた 向きの まま・首は こちらへ）
      at(t + 0.05, tt => { react('nuzzle', 3.4, tt, { side }); react('happy', 3.4, tt); BR.want.look = [camYaw() * 0.55, 0.05]; ev(tt, 'amae'); tagW(P('poll'), 'すりすり', tt + 0.4, { off: [30, -96], dur: 2.0 }); });
      for (let k = 0; k < 4; k++) at(t + 0.5 + k * 0.62, tt => { const p = P('poll'); if (p) fx({ k: 'mini', t0: tt, w: [p[0] + (hash(tt * 3) - 0.5) * 60, p[1] - 20], r: 22, dx: (hash(tt * 7) - 0.5) * 60 }); ev(tt, 'heartpop'); });
      S.holdUntil = t + 4.0;
    }
  }

  // ---------- 撫でる ----------
  function startSession(t, x, y, z) {
    S.ses = { t0: t, n: 0, dist: 0, zone: z.zone, down: false, last: [x, y], upT: null };
    S.hand = { t0: t, hideT: null };
    ev(t, 'unfold');
    if (O.tod === 'morning' && !S.greeted) { S.greeted = true; at(t + 0.35, tt => { react('nod', 1.5, tt); ev(tt, 'nod'); }); }      // 朝：元気に うなずく
  }
  function stroke(t, x, y) {
    S.ses.n++; S.petIdle = t; ev(t, 'rub', { n: S.ses.n });
    fx({ k: 'mini', t0: t, w: [x + (hash(t * 7) - 0.5) * 24, y - 14], r: 19, dx: (hash(t * 3) - 0.5) * 40 });
    if (S.ses.n >= RULE.strokes) complete(t, x, y);
  }
  function cutReacts(t) {               // つづけて 撫でた：前の 反応を すっと 止める（tc_horse.js の pose が 0.25秒で 弱める）
    for (const r of (BR.reacts || [])) if (r.cut == null && r.k !== 'look' && r.k !== 'deep' && t < r.t0 + r.dur) r.cut = Math.max(t, r.t0);
  }
  function complete(t, x, y) {
    const z = S.ses.zone, side = sideToward(x, y), slow = O.tod === 'evening' ? 1.35 : 1;
    const ZR = { head: ['nuzzle', 2.2, 'すりすり'], neck: ['swish', 2.0, 'ふりふり'], back: ['stretch', 3.8, 'ぐーっ'], nose: ['sneeze', 1.3, 'ぷしゅっ'] };
    let [rk, rd, rt] = ZR[z] || ZR.neck;
    const rare = S.demo && S.demo.rare != null ? S.demo.rare : T1('rare', () => rnd() < 1 / 20);
    if (rare) { rk = 'tilt'; rd = 1.7; rt = '？'; }
    rd *= slow;
    const gen = ++S.petGen, live = fn => tt => { if (S.petGen === gen) fn(tt); };      // 次に 撫でたら、この 回の あとの 動きは とり消す
    cutReacts(t);
    // 第4.159版：もう 10こ（full＝抽選を 待って いる）なら ハートは ふえない。抽選（ぴょん／ふぅ〜）は トークンが 20こ未満の とき だけ（lotOK）
    //   第4.320版：ハートは 撫でるを 開いて 閉じるまでに 1回 だけ くじ（petRoll：0〜3こ・10こまで）。時間の 制限は なし
    const full = S.heart >= RULE.max, first = !full && !S.petDraw, got = first ? (S.demo ? (S.demo.hearts != null ? S.demo.hearts : 3) : T1('hearts', petRoll)) : 0;
    const give = Math.min(got, RULE.max - S.heart), willLot = (full || give > 0 && S.heart + give >= RULE.max) && lotOK(); if (first) S.petDraw = true;
    at(t + 0.25, live(tt => {
      react(rk, rd, tt, { side }); ev(tt, rk);
      const hp = rk === 'sneeze' ? P('nose') : rk === 'swish' ? P('rump') : rk === 'stretch' ? P('withers') : P('poll');
      tagW(hp || [x, y], rt, tt, { off: rk === 'swish' ? [-40, -60] : [26, -96], dur: 1.5 * slow });
      if (rk === 'sneeze' && hp) fx({ k: 'bits', t0: tt + 0.54, w: hp.slice() });
    }));
    let end = t + 0.25 + rd;
    if (!willLot) {                      // 抽選の ときは あとの 動き（ゆったり・はしゃぐ・あくび）を 出さない：抽選の 動き（ぴょん／ふぅ〜）と 重ならない
      if (O.tod === 'evening') { at(end - 0.6, live(tt => { react('calm', 3.6, tt, { side }); ev(tt, 'calm'); tagW(P('poll'), 'ふぅ〜', tt + 0.4, { off: [36, -90], size: 34, dur: 2.0, rot: 0.06 }); })); end += 3.0; }
      if (O.stageNo <= 2) { at(end - 0.3, live(tt => { react('frisk', 2.2, tt, { side }); ev(tt, 'frisk'); tagW(P('poll'), 'るんっ', tt + 0.2, { off: [30, -96], dur: 1.4, rot: -0.08 }); })); end += 1.9; }
      if (O.tod === 'night') {
        at(end - 0.4, live(tt => { react('yawn', 2.0, tt); ev(tt, 'yawn'); tagW(P('poll'), 'ふわぁ…', tt + 0.3, { off: [36, -96], size: 34, dur: 1.8, rot: 0.05 }); }));
        end += 1.8;                      // 第4.156版：あくび だけ（前は この あと 横に なって ねむった：寝転ぶ 演出は ぜんぶ なくした）
      }
    }
    // なかよしハート（第4.320版：開いて 閉じるまでに 1回 くじ）
    if (full) {                          // もう 10こ：トークンが 20こ未満なら 抽選・20こ以上なら 待ち（お知らせ）
      if (willLot) { S.busy = true; at(Math.max(t + 1.45, end - 0.15), lottery); } else at(t + 0.5, lotNote);
    } else if (!give) { const txt = first ? '今回はハートが出なかったよ' : 'ハートは、開くたびに1回だけだよ'; at(t + 0.5, tt => { fx({ k: 'note', t0: tt, txt, dur: 2.4 }); ev(tt, 'nope'); }); }
    else {
      const q = toS([x, y - 24]), gap = 0.22;
      for (let k = 0; k < give; k++) {   // ハートが 1こずつ とんで ゲージへ（0.22秒 ずつ）
        const i = Math.min(S.heart + k, RULE.max - 1);
        fx({ k: 'fly', t0: t + 0.15 + gap * k, x: q[0] + (k - (give - 1) / 2) * 46, y: q[1] - (k % 2) * 18, i, dur: 0.8 }); ev(t + 0.15 + gap * k, 'heart');
        at(t + 0.95 + gap * k, tt => { S.heartShow = Math.max(S.heartShow, i + 1); ev(tt, 'slot', { n: i + 1 }); fx({ k: 'pop', t0: tt, x: SLOT(i)[0], y: SLOT(i)[1] }); });
      }
      S.heart = Math.min(RULE.max, S.heart + give); fx({ k: 'plusH', t0: plusAt(t + 0.95 + gap * (give - 1)), txt: '+' + give, dur: 1.8 });      // 第4.320版：何こ 出たか（ゲージの 中に「＋1」〜「＋3」）
      if (S.heart >= RULE.max) {         // 10こ たまった
        const last = gap * (give - 1);   // さいごの ハートが ゲージに 入って から
        if (willLot) { S.busy = true; at(Math.max(t + 1.45 + last, end - 0.15), lottery); }      // 抽選は 反応が おわって から（前は 1.45秒後＝のび などの 途中で ためる 動きが 重なった）
        else at(t + 1.3 + last, lotNote);       // トークンが 20こ以上：抽選は 待ち（10こめの ハートが ゲージに 入って から お知らせ）
      }
    }
    // つづけて 5回まで → 7秒 できない（7秒 あけたら 数え直し）
    if (t - S.petLast > RULE.cool) S.petN = 0;
    S.petN++; S.petLast = t;
    if (S.petN >= RULE.streak) { S.petN = 0; S.coolUntil = t + RULE.cool; S.coolFrom = t; S.readyT = S.coolUntil; }
    S.hand.hideT = t + 0.55; at(t + 0.55, tt => ev(tt, 'fold'));
    S.holdUntil = end + 0.5; S.ses.done = true;
  }
  // なかよしハート 10こ：1/4 の 抽選（第4.292版：1/6 → 1/4・第4.264版：1/22 → 1/6・第4.230版：1/66 → 1/22。当たり：ぴょん ＋ お世話 5回 解放／ハズレ：ふぅ〜〈第4.155版までは ごろん〉）
  function lottery(t) {
    const tr = S.lotKind === 'tr'; S.lotKind = null;      // 第4.323版：トレーニングトークンの 抽選（1/5）も 同じ 動き
    const win = S.demo && S.demo.win != null ? S.demo.win : T1(tr ? 'trWin' : 'win', () => rnd() < (tr ? RULE.tr.win : RULE.win)), drain = tt => { if (tr) S.trDrainT = tt; else S.drainT = tt; };
    S.lot = { t0: t, win, k: tr ? 'tr' : 'heart' }; ev(t, 'max'); S.holdUntil = Infinity; S.petGen++; cutReacts(t);
    at(t + 0.9, tt => { react('gather', 1.0, tt); ev(tt, 'gather'); });
    if (win) {
      at(t + 1.7, tt => { react('hop', 2.4, tt); for (let k = 0; k < 2; k++) ev(tt + 0.1 + 1.12 * k, 'frisk', { n: k }); fx({ k: 'burst', t0: tt + 0.35, w: (P('withers') || [BR.x, BR.y - 200]).slice() }); });      // ぴょん → 足を バタバタ（11/09 14:36）
      // 第4.159版（まさちゃん 11/12 12:48「お世話トークンは25がMAX」）：当たりの ＋5 も 上限（25）まで。足せる 数（0〜5）を 札（お世話 N回 解放！）と 右上の「＋N」の 両方に 出す
      //   （第4.140版の バグ＝「＋5」と 出るのに 5つ ふえない、は 起きない：出す 数と 足す 数が 同じ）。もう 上限 → 足さずに「お世話トークンが 最大だよ！」の 札（音は「まだ だよ」と 同じ）
      const room = () => Math.max(0, Math.min(RULE.unlock, (O.stockMax || RULE.stockMax) - S.stock));
      at(t + 4.1, tt => { const n = room(); fx({ k: 'unlock', t0: tt, dur: 2.6, n }); if (n > 0) ev(tt, 'unlock'); else ev(tt, 'wait'); });
      at(t + 4.6, tt => { const n = room(); S.stockBump = tt; if (n > 0) { S.stock += n; fx({ k: 'plus', t0: tt, txt: '+' + n }); ev(tt, 'stock'); } });
      at(t + 2.6, drain);
      at(t + 6.6, tt => { S.busy = false; S.lot = null; S.holdUntil = tt + 0.3; });
    } else {
      // 第4.156版（まさちゃん 2026/11/12「寝転ぶ演出は全部消して！」）：ハズレは ごろん（横に なる）を やめて、ためいき「ふぅ〜」（立った まま ゆったり：夕方に 撫でた ときと 同じ 動き）
      at(t + 1.7, tt => { react('calm', 2.8, tt); ev(tt, 'calm'); tagW(P('poll') || [BR.x, BR.y], 'ふぅ〜', tt + 0.4, { off: [36, -90], size: 36, dur: 2.0, rot: 0.06 }); });
      at(t + 3.3, drain);
      at(t + 5.0, tt => { S.busy = false; S.lot = null; S.holdUntil = tt + 0.2; });
    }
  }
  // さわる（x,y：フィールドの px）
  function input(kind, x, y, t) {
    if (S.mode === 'clean' && S.phase === 'clean' && !S.demo) {      // 第4.165版：ほうき・ちりとりを つかんで 運ぶ（つかんだ ときの ずれを 保つ ＝ 道具は 飛ばない）
      const C = S.clean; S.finger = [x, y]; C.actT = t;
      if (kind === 'down') {
        C.grab = grabAt(t, x, y); C.down = !!C.grab; C.last = [x, y]; C.moved = 0;
        if (C.grab === 'broom') { C.goff = [C.bro.x - x, C.bro.y - y]; ev(t, 'pick'); }
        else if (C.grab === 'pan') { const q = C.pan, pn = panNow(t); q.fx = q.x = pn.x; q.fy = q.y = pn.y; q.fyaw = q.yaw = pn.yaw; q.t0 = t - 1; C.goff = [pn.x - x, pn.y - y]; ev(t, 'pick'); }
        else if (t - (C.hintT == null ? -9 : C.hintT) > 2.5) { C.hintT = t; tagW([x, y], 'ほうきかちりとりをつかんでね', t, { off: [0, -90], size: 30, dur: 1.7, rot: 0 }); ev(t, 'wait'); }
      } else if (kind === 'move' && C.grab === 'broom') {
        const nx = clamp(x + C.goff[0], GRAB.bx[0], GRAB.bx[1]), ny = clamp(y + C.goff[1], GRAB.by[0], GRAB.by[1]), dx = nx - C.bro.x, dy = ny - C.bro.y, d = Math.hypot(dx, dy * 2);
        C.bro.x = nx; C.bro.y = ny; C.last = [x, y]; C.moved += d; C.dist = (C.dist || 0) + d; if (Math.abs(dx) > 1.5) C.side = dx > 0 ? 1 : -1;
        sweepMove(t, nx, ny, dx, dy);
      } else if (kind === 'move' && C.grab === 'pan') {
        const q = C.pan; q.fx = q.x = clamp(x + C.goff[0], GRAB.px[0], GRAB.px[1]); q.fy = q.y = clamp(y + C.goff[1], GRAB.py[0], GRAB.py[1]); C.last = [x, y]; panAim(t);
      } else if (kind === 'up') { if (C.grab) panAim(t); C.grab = null; C.down = false; for (const T of C.tg) T.held = false; }
      return;
    }
    if (S.mode === 'clean' && S.phase === 'clean') {         // 見本：ほうきで はく（指＝ほうきの 先。山を 押して ちりとりの 口へ・ちりとりは 回りこむ）
      const C = S.clean; S.finger = [x, y]; C.actT = t;
      if (kind === 'down') { C.down = true; C.last = [x, y]; C.moved = 0; retarget(t, [x, y], true); }
      else if (kind === 'move' && C.down) { const dx = x - C.last[0], dy = y - C.last[1]; C.last = [x, y]; const d = Math.hypot(dx, dy * 2); C.moved += d; C.dist = (C.dist || 0) + d; if (Math.abs(dx) > 1.5) C.side = dx > 0 ? 1 : -1; sweepMove(t, x, y, dx, dy); }
      else if (kind === 'up') { C.down = false; for (const T of C.tg) T.held = false; }
      return;
    }
    if (kind === 'down') {
      if (S.ses && !S.ses.done) { S.ses.down = true; S.ses.last = [x, y]; S.ses.dist = 0; S.ses.counted = false; S.ses.sdir = null; S.finger = [x, y]; return; }
      if (S.phase !== 'pet' || S.busy) return;
      if (t < S.coolUntil) {              // 5回 撫でた あとの 7秒
        if (zoneAt(x, y) && t - (S.coolTagT || -9) > 1.2) { S.coolTagT = t; fx({ k: 'tagUI', t0: t, x: BTN.pet[0] + 40, y: BTN.pet[1] - 150, txt: `あと${Math.ceil(S.coolUntil - t)}秒`, size: 36, dur: 1.4 }); ev(t, 'wait'); }
        return;
      }
      const z = zoneAt(x, y); if (!z) return;
      startSession(t, x, y, z); S.ses.down = true; S.finger = [x, y]; S.petIdle = t;
    } else if (kind === 'move') {
      S.finger = [x, y]; const s = S.ses; if (!s || s.done || !s.down) return;
      const dx = x - s.last[0], dy = y - s.last[1], d = Math.hypot(dx, dy); s.last = [x, y]; if (d < 0.01) return;
      // 1回の なでる：押して なぞった 長さ（画面の 長さ）が strokeLen を こえたら 1回（指を はなすか 向きを 反対に するまで 次は 数えない）
      if (s.sdir && (dx * s.sdir[0] + dy * s.sdir[1]) / d < -0.3) { s.dist = 0; s.counted = false; }
      s.sdir = [dx / d, dy / d];
      const z = zoneAt(x, y); if (z) { s.dist += d * S.zoom.z; s.zone = z.zone; }
      if (s.dist >= RULE.strokeLen && !s.counted) { s.counted = true; stroke(t, x, y); }
    } else if (kind === 'up') { if (S.ses) { S.ses.down = false; S.ses.upT = t; S.ses.dist = 0; S.ses.counted = false; S.ses.sdir = null; } }
  }

  // ---------- 見本（決まった 指の 動き）----------
  //   体の 場所は 目印から（馬が 動いても その 場所を なでる）。指の 時間は「撫でられる ように なった 時（R）」から
  const SPOT = {
    neckA: () => mixP(P('poll'), P('withers'), 0.3), neckB: () => mixP(P('poll'), P('withers'), 0.74),
    headA: () => mixP(P('poll'), P('eye'), 0.1), headB: () => mixP(P('eye'), P('nose'), 0.45),
    backA: () => mixP(P('withers'), P('rump'), 0.12), backB: () => mixP(P('withers'), P('rump'), 0.66),
    noseA: () => mixP(P('eye'), P('nose'), 0.3), noseB: () => mixP(P('eye'), P('nose'), 1.0),
    awayR: () => { const n = P('nose'), b = P('withers'); return toW(n && b && n[0] > b[0] ? [W * 0.2, H * 0.8] : [W * 0.8, H * 0.8]); },     // 顔と 反対の 下から 手が 来る
    brA: () => { const C = S.clean, T = C && (C.tg.find(q => !q.done && q.held) || C.tg.find(q => !q.done)); if (!T || !C.pan) return null; const o = T.o, q = C.pan, L = gdist(o.x, o.y, q.x, q.y) || 1; return [o.x + (o.x - q.x) / L * 120, o.y + (o.y - q.y) / L * 120]; },      // ほうき：山の 外がわ（ちりとりと 反対）→ ちりとりの 口へ
    brB: () => { const C = S.clean; return C && C.pan ? [C.pan.x, C.pan.y] : null; },
  };
  // [開始, 終わり, から, まで, 押して いるか]（時間は R から）
  function strokes(u0, A, B, n, ds, dr) {
    ds = ds || 0.6; dr = dr || 0.34; const out = []; let u = u0;
    for (let i = 0; i < n; i++) { out.push([u, u + ds, A, B, true]); u += ds; if (i < n - 1) { out.push([u, u + dr, B, A, false]); u += dr; } }
    return out;
  }
  const PET3 = (A, B, ds, dr, u0) => { u0 = u0 || 0.25; const st = strokes(u0 + 0.7, A, B, 3, ds || 0.58, dr || 0.33), e = st[st.length - 1][1]; return [[u0, u0 + 0.7, 'awayR', A, false], ...st, [e + 0.1, e + 1.0, B, 'awayR', false]]; };
  const DEMOS = {
    // ① 撫でる の 流れ・④ 朝（ボタン → 手前へ → ズーム → 撫でる → もどる → 7秒）
    pet_a: { press: [[1.0, 'pet'], ['Z+1.4', 'pet']], cap: [[0.2, 'A+0.3', '「撫でる」を押すとその場で横向きになるよ'], ['A+0.3', 'R+3.0', '近くでズーム → 指でなぞってね'], ['R+3.0', 'Z-0.2', '3回撫でると仲良しハート +1'], ['Z-0.2', 'Z+4.4', '続けて5回まで → 5回撫でたら7秒お休み']],
      path: [[0.25, 0.95, 'awayR', 'neckA', false], [0.95, 2.3, 'neckA', 'neckA', true], ...strokes(2.3, 'neckA', 'neckB', 3, 0.6, 0.34), [4.3, 5.3, 'neckB', 'awayR', false]], greeted: false, end: 'Z+4.6' },
    // ② 体の 場所（はじめから 手前・ズーム）
    pet_b: { front: 1, heart: 1, greeted: true, cap: [[0.2, 'R+5.6', '頭を撫でると → すりすり']], path: PET3('headA', 'headB', 0.55, 0.32), end: 'R+5.8' },
    pet_d: { front: 1, heart: 2, greeted: true, cap: [[0.2, 'R+8.0', '背中を撫でると → ぐーっと伸び']], path: PET3('backA', 'backB', 0.6, 0.34), end: 'R+8.2' },
    pet_e: { front: 1, heart: 3, greeted: true, cap: [[0.2, 'R+5.0', '鼻を撫でると → ぷしゅっ']], path: PET3('noseA', 'noseB', 0.5, 0.3), end: 'R+5.2' },
    // 第4.320版：ハートが 出ない とき（17.5%）
    pet_f: { front: 1, heart: 6, hearts: 0, greeted: true, cap: [[0.2, 'R+6.0', 'ハートが出ないときもあるよ']], path: PET3('neckA', 'neckB'), end: 'R+6.2' },
    // なかよしハート 10こ → 抽選
    pet_g: { front: 1, heart: 9, greeted: true, win: false, cap: [[0.2, 'R+3.4', 'ハートが10個になると…'], ['R+3.4', 'R+9.6', '抽選（1/4）→ ハズレはふぅ〜']], path: PET3('neckA', 'neckB'), end: 'R+9.8' },
    pet_h: { front: 1, heart: 9, greeted: true, win: true, cap: [[0.2, 'R+3.4', 'ハートが10個になると…'], ['R+3.4', 'R+11.2', '当たり → ぴょん！お世話 5回解放']], path: PET3('neckA', 'neckB'), end: 'R+11.4' },
    // ④ 時間帯・⑤ 育ち・たまに
    pet_i: { front: 1, heart: 2, greeted: true, cap: [[0.2, 'R+9.6', '夕方はゆったり寄りかかる']], path: PET3('neckA', 'neckB', 0.7, 0.4), end: 'R+9.8' },
    pet_j: { front: 1, heart: 3, greeted: true, cap: [[0.2, 'R+8.2', '夜はあくび']], path: PET3('neckA', 'neckB', 0.7, 0.4), end: 'R+8.4' },
    pet_k: { front: 1, heart: 2, greeted: true, cap: [[0.2, 'R+7.2', '小さい頃ははしゃぐ']], path: PET3('neckA', 'neckB', 0.5, 0.3), end: 'R+7.4' },
    pet_l: { front: 1, heart: 2, greeted: true, rare: true, cap: [[0.2, 'R+5.4', 'たまに（1/20）首をかしげる']], path: PET3('headA', 'headB', 0.55, 0.32), end: 'R+5.6' },
    // 呼ぶ
    call_a: { press: [[0.9, 'call', 'come']], cap: [[0.2, 'Z+0.4', '呼ぶ：近づいてくる']], end: 'Z+0.6' },
    call_b: { press: [[0.9, 'call', 'turn']], cap: [[0.2, 'Z+0.4', '呼ぶ：振り向く']], end: 'Z+0.6' },
    call_c: { press: [[0.9, 'call', 'amae']], cap: [[0.2, 'Z+0.4', '呼ぶ：甘える']], end: 'Z+0.6' },
    // ごはん（エサ・リンゴ・ニンジン）
    feed_a: { press: [[0.8, 'feed'], [2.3, 'pick', 'esa']], pt: null, beg: false, cap: [[0.2, 2.7, 'ご飯：エサ・リンゴ・ニンジンから選ぶ'], [2.7, 'Z-0.2', 'エサ → バケツからもぐもぐ（3回で空っぽ）']], end: 'Z+0.6' },
    feed_b: { press: [[0.6, 'feed'], [1.9, 'pick', 'apple'], ['Z+1.3', 'push']], pt: 100, beg: false, cap: [[0.2, 'F+0.2', 'リンゴ・ニンジン → 手から3口'], ['F+0.2', 'F+3.8', 'シャクッ・シャクッ・シャクッ'], ['F+3.8', 'Z+0.1', '今日の好物だと大喜び'], ['Z+0.1', 'Z+1.3', 'お世話の後にPUSH！'], ['Z+1.3', 'Z+3.5', '押すと抽選 → 当たり → ピロン']], end: 'Z+3.6' },      // 第4.159版：当たりは PUSH を 押した とき
    feed_c: { heart: 2, press: [[0.6, 'feed'], [1.9, 'pick', 'carrot']], gold: true, pt: null, beg: true,      // 第4.168版：おかわりの目は 見た目 だけ（なでる 手の 見本は なくした）
      cap: [[0.2, 'F+0.4', 'エサ・リンゴ・ニンジンは1/30で金色'], ['F+0.4', 'B-0.2', '金のごはん → 仲良し +3'], ['B-0.2', 'Z+0.6', '時々おかわりの目（こっちを見つめる）']], end: 'Z+1.6' },
    feed_d: { press: [[0.6, 'feed'], [1.9, 'pick', 'carrot']], gold: false, pt: null, beg: false, cap: [[0.2, 'F+0.2', 'ニンジン → 手から3口'], ['F+0.2', 'Z+0.2', '先からシャクッ・シャクッ・シャクッ']], end: 'Z+0.6' },
    ban_k: { rt: [6.4, 6.7], cap: [], end: 10.6 },          // 神様馬の フィールド：降臨の バナー → 当選で ルーレット → 消える → もどる
    ban_m: { rt: [6.4, 6.7], cap: [], end: 10.6 },
    // おそうじ
    clean_a: { poop: [770, 1240, 0], nibble: true, pt: null, press: [[0.8, 'clean']], pathBase: 'C', path: [[0.15, 0.6, 'brA', 'brA', false], ...strokes(0.6, 'brA', 'brB', 3, 0.5, 0.36)],
      cap: [[0.2, 'C+0.5', 'お掃除：うんちをほうきで掃く'], ['C+0.5', 'C+3.5', 'ちりとりへ掃き入れる（時々かじられる）'], ['C+3.5', 'Z2+0.2', 'きれいになるとくんくんしに来る']], end: 'Z2+0.4' },
    clean_b: { pt: 200, trash: [[300, 1010], [760, 980], [520, 1160], [250, 1290], [800, 1300]], press: [[0.8, 'clean'], ['Z+1.3', 'push']], pathBase: 'C', path: [[0.15, 0.6, 'brA', 'brA', false], ...strokes(0.6, 'brA', 'brB', 5, 0.5, 0.36)],
      cap: [[0.2, 'C+4.6', '15分ごとにゴミが5か所に散らばる → ちりとりへ掃き入れる'], ['C+4.6', 'Z+0.1', 'きれい！'], ['Z+0.1', 'Z+1.3', 'お世話の後にPUSH！'], ['Z+1.3', 'Z+3.5', '押すと抽選 → 当たり → デデーン']], end: 'Z+3.6' },
    guide: { press: [[0.8, 'help']], guideEnd: 15.8, cap: [], end: 16.8 },
    clean_c: { poop: [700, 1250, 2, true], pt: null, press: [[0.8, 'clean']], pathBase: 'C', path: [[0.15, 0.6, 'brA', 'brA', false], ...strokes(0.6, 'brA', 'brB', 3, 0.5, 0.36)],
      cap: [[0.2, 'C+3.4', '金のうんち（うんちの1/20）'], ['C+3.4', 'Z2+0.2', '運がついた！高確ゾーン（お世話 5回）']], end: 'Z2+0.4' },
  };
  function tu(v) {                     // 見本の 時間：数（はじめから）か 'R+1.2'（撫でられる ように なって から）・'A'（着いた）・'Z'（もとに もどった）
    if (typeof v === 'number') return v;
    const m = /^([A-Z][0-9]?)([+-][\d.]+)?$/.exec(v); const b = S.marks[m[1]]; return b == null ? Infinity : b + Number(m[2] || 0);
  }
  function demoFinger(u) {             // → { p, down }（その 時の 指：フィールドの px）
    const D = S.demo, R = S.marks[D.pathBase || 'R']; if (R == null || !D.path) return null; const v = u - R; let cur = null;
    for (const sg of D.path) if (v >= sg[0]) cur = sg;
    if (!cur) return null;
    const [u0, u1, A, B, down] = cur, k = clamp((v - u0) / (u1 - u0), 0, 1);
    if (v > u1 + 0.5) return null;                                       // 道の おわりから 少し たったら 指は もう 動かさない
    if (A === B) { if (cur.hold == null) cur.hold = SPOT[A](); return cur.hold ? { p: cur.hold.slice(), down: down && v < u1 } : null; }      // じっと さわる（指は 動かさない）
    const a = SPOT[A](), b = SPOT[B](); if (!a || !b) return null;
    const e = down ? easeIO(k) : easeOut(k), p = mixP(a, b, e);
    if (!down && k > 0 && k < 1) p[1] -= 22 / S.zoom.z * Math.sin(Math.PI * k);      // 指を 浮かせて もどる
    return { p, down: down && v < u1 };
  }

  // ---------- ごはん・おそうじの 絵（折り紙ふう・画面の px で 描く）----------
  // ---------- 3D の バケツ・エサ（まさちゃんの 3D：11/09 14:13「これエサとバケツの3Dモデル！これでやって！」）----------
  //   馬の 体の 座標（x 前・y 上・z 横・地面 0）に 置いて 馬と いっしょに 描く（tc_horse.js の st.props）→ 顔が 手前の ふちに かくれて、奥の かべの 前に 見える
  //   ・口（ふちの 上）の 高さ＝食べはじめの 鼻 と 目の 間（下から B3.rimK）：鼻先が 少し 入る（13:35 まさちゃん）
  //   ・エサ（金の 山）は もぐもぐの たびに 鼻と いっしょに 下がって ひらたく なる → 顔が だんだん バケツの 中へ（14:02 まさちゃん）
  const B3 = { yaw: 0.31, rimK: 0.25, feedR: 0.88, feedH: 0.62, inner: [[1.0, 0.43], [1.2, 0.46], [1.4, 0.5], [1.6, 0.53], [1.8, 0.55], [2.0, 0.52], [2.15, 0.48]] };      // バケツの 内がわの 半径（物の 単位：高さ 2.15）
  function innerR(yp) { const T = B3.inner; if (yp <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (yp <= T[i][0]) { const [y0, r0] = T[i - 1], [y1, r1] = T[i]; return lerp(r0, r1, (yp - y0) / (y1 - y0)); } return T[T.length - 1][1]; }
  function place3(n0, e0, p0, n1, ds) {
    if (!n0 || !e0 || !p0 || !n1) return null;
    const R = n0[1] + B3.rimK * (e0[1] - n0[1]);
    return { cx: n0[0] * 0.86 + p0[0] * 0.14, cz: n0[2] * 0.86 + p0[2] * 0.14, R, sB: R / 2.15, top0: n0[1] + 0.012, top1: n1[1] + 0.012, ds };
  }
  function props3(t) {
    const F = S.feed, b = F && F.bucket, q = F && F.b3; if (!b || !q || !PROPS) return null;
    const op = b.hideT != null ? 1 - sm((t - b.hideT) / 0.45) : backOut((t - b.t0) / 0.45); if (op <= 0.01) return null;
    const M = TCHorse.M, ox = 0.86 + 0.14 * clamp(op, 0, 1.2), oy = Math.max(0.02, op);
    const mB = M.mul(M.tr(q.cx, 0, q.cz), M.mul(M.ry(B3.yaw), M.sc(q.sB * ox, q.sB * oy, q.sB * ox)));
    const GP = F.gold ? propsGold() : null, PB = (GP && GP.bucket) || PROPS.bucket, PF = (GP && GP.feed) || PROPS.feed;      // 第4.230版：金の エサは バケツごと 金色
    const lift = GP ? GOLD_LIFT : 0;      // 金は 少し 自分で 光る（夜・夕方の 青い 光でも 金に 見える：uLift）
    const out = [{ P: PB, m: mB, sh: [q.cx, q.cz, 0.8 * q.sB * ox, 0.8 * clamp(op, 0, 1)], lift }];
    if (PF) {
      const d = q.ds.reduce((a, s) => a + sm((t - s) / 0.45), 0) / q.ds.length;          // 0〜1：エサが 減った わりあい（馬の 首と 同じ 時刻）
      const top = lerp(q.top0, q.top1, d) * oy, rf0 = B3.feedR * innerR(1.75) * q.sB;      // エサの 山の 半径（バケツの 上の 方の 内がわに 合わせる）
      const hf = B3.feedH * rf0 * (1 - 0.6 * d) * oy, base = top - hf, rf = Math.min(rf0, B3.feedR * innerR(base / q.sB) * q.sB) * ox;
      out.push({ P: PF, m: M.mul(M.tr(q.cx, base, q.cz), M.mul(M.ry(0.7), M.sc(rf / 2.65, hf / 2.15, rf / 2.65))), lift });
    }
    return out;
  }
  async function loadProps() {          // tc_items/tc_prop_*.json＋bin＋絵（まさちゃんの 3D から 作った もの：リポジトリに 入れない）
    if (!HO || !HO.gl || typeof TCHorse === 'undefined' || !TCHorse.createProp) return null;
    const one = async nm => {
      const meta = await fetch(AP(`tc_items/${nm}.json`)).then(r => { if (!r.ok) throw new Error(nm); return r.json(); });
      const bin = TCHorse.unz(await fetch(AP(`tc_items/${meta.bin || nm + '.bin'}`)).then(r => { if (!r.ok) throw new Error(nm); return r.arrayBuffer(); }));
      const im = f => f ? new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = AP(`tc_items/${f}`); }) : Promise.resolve(null);
      const [texImg, nrmImg] = await Promise.all([im(meta.tex), im(meta.ntex)]);
      const pr = TCHorse.createProp(HO.gl, meta, bin, { texImg, nrmImg }); if (pr) pr.img = texImg; return pr;      // img：金の 絵を 作る もと（第4.230版）
    };
    try { const [b3, f3, br, pn] = await Promise.all([one('tc_prop_bucket'), one('tc_prop_feed').catch(() => null), one('tc_prop_broom').catch(() => null), one('tc_prop_pan').catch(() => null)]); return { bucket: b3, feed: f3, broom: br, pan: pn }; } catch (e) { return null; }
  }
  // ---------- 金の ごはん（第4.230版・まさちゃん 2026/11/27 00:37「りんごとバケツのエサも金色作れる？効果は金のニンジンと同じでいいから！」）----------
  //   金の リンゴ（手で あげる 絵）・金の エサ（3D の バケツと エサ：馬と 同じ 光で 描く）は、もとの 絵を その場で 金色に ぬり直す（ファイルは ふやさない・1回 作って とっておく）。
  //   明るさ（3〜97% の はば：GOLD_Y）→ 金の 色の 表（GOLD_STOPS：暗い 所は こい 金・明るい 所は 白っぽい 金 ＝ 金のニンジンの 絵と 同じ 色あい）。
  //   絵が 読めない（getImageData が できない）ときは 金色を 重ねる（金の うんちと 同じ）
  const GOLD_STOPS = [[0, 110, 60, 0], [0.3, 165, 105, 2], [0.55, 205, 142, 12], [0.8, 245, 192, 42], [1, 255, 226, 110]];
  const GOLD_Y = { apple: [50, 161], bucket: [20, 175], feed: [60, 210] }, GOLD_LIFT = 0.3;      // 3D は 少し 明るめ（GOLD_LIFT：かげも 明るく）
  let GLUT = null;
  function goldLut() {
    if (GLUT) return GLUT; const L = new Uint8Array(768);
    for (let i = 0; i < 256; i++) { const x = i / 255; let j = 1; while (j < GOLD_STOPS.length - 1 && x > GOLD_STOPS[j][0]) j++; const a = GOLD_STOPS[j - 1], b = GOLD_STOPS[j], u = clamp((x - a[0]) / (b[0] - a[0]), 0, 1); for (let c = 0; c < 3; c++) L[i * 3 + c] = Math.round(a[c + 1] + (b[c + 1] - a[c + 1]) * u); }
    return (GLUT = L);
  }
  function goldify(src, y) {             // 金色に ぬり直した 紙（作った あと 中身は かわらない：_fix）
    const w = src && (src.naturalWidth || src.width), h = src && (src.naturalHeight || src.height); if (!w || !h || typeof document === 'undefined') return null;
    const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); if (!q) return null; q.drawImage(src, 0, 0);
    try {
      const d = q.getImageData(0, 0, w, h), a = d.data, L = goldLut(), k = 255 / (y[1] - y[0]);
      for (let i = 0; i < a.length; i += 4) { const v = (0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2] - y[0]) * k, n = (v <= 0 ? 0 : v >= 255 ? 255 : Math.round(v)) * 3; a[i] = L[n]; a[i + 1] = L[n + 1]; a[i + 2] = L[n + 2]; }
      q.putImageData(d, 0, 0); c._how = 'lut';
    } catch (e) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(255,200,60,0.62)'; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'source-over'; c._how = 'tint'; }
    c._fix = true; return c;
  }
  function appleGold() { if (!appleG && apple && apple.naturalWidth) appleG = goldify(apple, GOLD_Y.apple); return appleG; }
  function propsGold() {                 // 金の バケツ・エサ（同じ 形に 金の 絵：TCHorse.propSkin）
    if (PROPG || !PROPS || !PROPS.bucket || typeof TCHorse === 'undefined' || !TCHorse.propSkin) return PROPG;
    const sk = (P, y) => { try { const c = P && P.img ? goldify(P.img, y) : null; return c ? TCHorse.propSkin(P, c) : null; } catch (e) { return null; } };
    PROPG = { bucket: sk(PROPS.bucket, GOLD_Y.bucket), feed: sk(PROPS.feed, GOLD_Y.feed) };
    return PROPG;
  }
  function bucketArt(x, y, k, level, op, legH, gold) {      // x,y：足もと（画面）・k：px／体の 高さ 1・level：0〜3・op：0〜1 ひらく・legH：台の 足の 長さ（体の 高さ 1 に 対して・ふつう 0.3）・gold：金の エサ（第4.230版）
    if (op <= 0.01) return;
    g.save(); g.translate(x, y); g.scale(1, op); g.lineWidth = 0.8;
    const sw = 0.5 * k, lh = (legH != null ? legH : 0.3) * k, bh = 0.42 * k, tw = 0.5 * k, bw = 0.38 * k;
    g.fillStyle = 'rgba(40,20,5,0.22)'; g.beginPath(); g.ellipse(0, 0, sw * 0.62, sw * 0.16, 0, 0, TAU); g.fill();
    for (const sx of [-1, 1]) { pf([[sx * sw * 0.36 - 4, -lh], [sx * sw * 0.36 + 4, -lh], [sx * sw * 0.42 + 4, 0], [sx * sw * 0.42 - 4, 0]], sx < 0 ? '#9c6a3c' : '#7e5330'); }      // 台の 足
    pf([[-sw / 2, -lh - 0.06 * k], [sw / 2, -lh - 0.06 * k], [sw / 2, -lh], [-sw / 2, -lh]], '#b98552'); pf([[-sw / 2, -lh], [sw / 2, -lh], [sw / 2, -lh + 6], [-sw / 2, -lh + 6]], '#8e6238');      // 台
    const y0 = -lh - 0.06 * k, y1 = y0 - bh;
    pf([[-bw / 2, y0], [0, y0], [0, y1], [-tw / 2, y1]], gold ? '#f2c446' : '#d49a5c'); pf([[0, y0], [bw / 2, y0], [tw / 2, y1], [0, y1]], gold ? '#cf9a24' : '#b9793f');      // バケツ（左は 光・右は かげ）
    for (const f of [0.2, 0.75]) { const yy = lerp(y0, y1, f), hw = lerp(bw, tw, f) / 2; pf([[-hw - 1, yy - 4], [hw + 1, yy - 4], [hw + 1, yy + 4], [-hw - 1, yy + 4]], gold ? '#b8841c' : '#8d8f96'); pf([[0, yy - 4], [hw + 1, yy - 4], [hw + 1, yy + 4], [0, yy + 4]], gold ? '#976812' : '#6f7178'); }
    g.lineWidth = 1.2; for (let q = -2; q <= 2; q++) line([q * bw / 6, y0], [q * tw / 6, y1], 'rgba(90,50,20,0.25)');
    g.fillStyle = '#7a4a22'; g.beginPath(); g.ellipse(0, y1, tw / 2, tw * 0.16, 0, 0, TAU); g.fill();       // 口
    if (level > 0) {                                   // エサ（えん麦：小さな 金色の 紙）
      const hh = [0, 0.05, 0.1, 0.16][level] * k;
      g.fillStyle = gold ? '#f5c93a' : '#e2b858'; g.beginPath(); g.ellipse(0, y1 - hh * 0.3, tw * 0.44, tw * 0.13, 0, 0, TAU); g.fill();
      pf([[-tw * 0.4, y1], [-tw * 0.15, y1 - hh], [tw * 0.12, y1 - hh * 0.8], [tw * 0.4, y1]], gold ? '#ffe27a' : '#f0cf73'); pf([[tw * 0.12, y1 - hh * 0.8], [tw * 0.4, y1], [0, y1 + 2]], gold ? '#e3ad2a' : '#d6aa4a');
      for (let i = 0; i < 9; i++) { const gx = (hash(i * 3.3) - 0.5) * tw * 0.7, gy = y1 - hh * (0.2 + 0.6 * hash(i * 7.7)); pf([[gx - 4, gy], [gx, gy - 3], [gx + 4, gy], [gx, gy + 3]], i % 2 ? '#fff0b8' : '#c99a3c'); }
    }
    g.restore();
  }
  const APPLE_C = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  function appleArt(x, y, r, bites, a, flip, gold) {   // まさちゃんの りんごの 絵に かじった あと（右から・flip で 左から：かじった ふちは 白っぽい 実の 色）・gold：金の リンゴ（第4.230版）
    if (!apple || !apple.naturalWidth || a <= 0.01) return;
    const im = (gold && appleGold()) || apple;
    const w = r * 2, h = w * apple.naturalHeight / apple.naturalWidth, c = APPLE_C; c.width = Math.ceil(w) + 4; c.height = Math.ceil(h) + 4; const q = c.getContext('2d');
    q.clearRect(0, 0, c.width, c.height); q.drawImage(im, 2, 2, w, h);
    const nb = Math.min(3, bites | 0);
    if (nb > 0) {
      const B = [[1.0, 0.45, 0.13], [0.98, 0.66, 0.15], [0.86, 0.56, 0.19]];          // 体の 右の ふち（体は 横 0.03〜0.95・縦 0.22〜0.97）
      q.globalCompositeOperation = 'source-atop'; q.fillStyle = gold ? '#fff0ad' : '#fff2d6';
      for (let i = 0; i < nb; i++) { const [bx, by, br] = B[i]; polyP(q, 2 + w * bx, 2 + h * by, w * (br + 0.035), 11, i * 0.8); q.fill(); }
      q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000';
      for (let i = 0; i < nb; i++) { const [bx, by, br] = B[i]; polyP(q, 2 + w * bx, 2 + h * by, w * br, 11, i * 0.8); q.fill(); }
      q.globalCompositeOperation = 'source-over';
    }
    g.save(); g.globalAlpha *= a; g.translate(x, y); if (flip) g.scale(-1, 1); g.drawImage(c, -w / 2 - 2, -h / 2 - 2); g.restore();
  }
  // ニンジン（まさちゃんの 絵・金は その絵を 金色に した 絵）：先から かじる（かじった ふちは 明るい 実の 色・歯の あとの 角ばった 丸）
  const CAR = { tip: [8.8, 498.9], u: [0.6852, -0.7283], len: 411.5, wp: [3.6, 26.2, 48.1, 68.6, 84.9, 102.6, 120.2, 133.7, 141.6, 129.4, 31.9] };     // 絵の 中の 先・向き（先 → 根もと）・体の 長さ・はば（先から 0〜1）
  const carW = f => { const i = clamp(f, 0, 0.9999) * 10, k = Math.floor(i); return lerp(CAR.wp[k], CAR.wp[k + 1], i - k); };
  const CAR_C = {};
  function carrotCanvas(bites, gold) {
    const im = gold ? carrotG : carrot; if (!im || !im.naturalWidth) return null;
    const nb = Math.min(3, bites | 0), key = (gold ? 'g' : 'n') + nb; if (CAR_C[key]) return CAR_C[key];
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const q = c.getContext('2d'); q.drawImage(im, 0, 0);
    if (nb > 0) {
      const [ux, uy] = CAR.u, nx = -uy, ny = ux, dc = CAR.len * 0.27 * nb, w = carW(dc / CAR.len), rim = 9;
      const cut = (o, grow) => {           // 先の 方を けす 形：半分の 平面 ＋ 歯の あとの 丸 3つ
        const bx = CAR.tip[0] + ux * (dc + o), by = CAR.tip[1] + uy * (dc + o);
        q.beginPath(); q.moveTo(bx + nx * 500, by + ny * 500); q.lineTo(bx + nx * 500 - ux * 1200, by + ny * 500 - uy * 1200); q.lineTo(bx - nx * 500 - ux * 1200, by - ny * 500 - uy * 1200); q.lineTo(bx - nx * 500, by - ny * 500); q.closePath(); q.fill();
        for (let j = -1; j <= 1; j++) { polyP(q, bx + nx * j * w * 0.32 + ux * w * 0.02, by + ny * j * w * 0.32 + uy * w * 0.02, w * 0.24 + grow, 9, j * 0.7 + nb); q.fill(); }
      };
      q.globalCompositeOperation = 'source-atop'; q.fillStyle = gold ? '#fff0ad' : '#ffc684'; cut(rim, rim * 0.6);
      q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; cut(0, 0);
      q.globalCompositeOperation = 'source-over';
    }
    c._fix = true;                                    // 作った あと 中身が かわらない 紙（REC）
    return (CAR_C[key] = c);
  }
  function carrotHeld(qx, qy, side, L, bites, gold, a) {   // 先（かじった 所）を 口もと（qx,qy）に・根もとは 手の 方（side：馬の 向き）・L：体の 長さ（画面）
    const c = carrotCanvas(bites, gold); if (!c || a <= 0.01) return;
    const nb = Math.min(3, bites | 0), dc = CAR.len * 0.27 * nb, px = CAR.tip[0] + CAR.u[0] * dc, py = CAR.tip[1] + CAR.u[1] * dc;
    const s = L / CAR.len, th = Math.atan2(-0.27, 0.96) - Math.atan2(CAR.u[1], CAR.u[0]);
    g.save(); g.globalAlpha *= a; g.translate(qx, qy); g.scale(side, 1); g.rotate(th); g.scale(s, s); g.drawImage(c, -px, -py); g.restore();
  }
  function broomArt(x, y, k, rot, a) {                 // ほうき（はく 所＝毛の 先が x,y）
    if (a <= 0.01) return;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.lineWidth = 0.8;
    const bw = 0.34 * k, bh = 0.26 * k, hl = 0.95 * k;
    g.fillStyle = 'rgba(40,20,5,0.18)'; g.beginPath(); g.ellipse(4, 4, bw * 0.6, 7, 0, 0, TAU); g.fill();
    pf([[-4, -bh - hl], [4, -bh - hl], [5, -bh], [-5, -bh]], '#b07a46'); pf([[0, -bh - hl], [4, -bh - hl], [5, -bh], [0, -bh]], '#8c5c32');       // 柄
    pf([[-bw * 0.32, -bh], [bw * 0.32, -bh], [bw / 2, 0], [-bw / 2, 0]], '#f2cd62'); pf([[0, -bh], [bw * 0.32, -bh], [bw / 2, 0], [0, 0]], '#d9ad43');      // 毛
    pf([[-bw * 0.34, -bh - 6], [bw * 0.34, -bh - 6], [bw * 0.33, -bh + 6], [-bw * 0.33, -bh + 6]], '#d9534f');       // しばり
    g.lineWidth = 1.6; for (let q = -3; q <= 3; q++) line([q * bw * 0.08, -bh + 8], [q * bw * 0.14, -2], 'rgba(120,80,20,0.35)');
    g.restore();
  }
  function panArt(x, y, k, dirX, a, fold) {            // ちりとり（口が dirX の 向き）・fold：0〜1 たたむ
    if (a <= 0.01 || fold >= 0.999) return;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(dirX * (1 - fold), 1 - 0.3 * fold); g.lineWidth = 0.8;
    const w = 0.42 * k, d = 0.18 * k, hw = 0.2 * k;
    g.fillStyle = 'rgba(40,20,5,0.2)'; g.beginPath(); g.ellipse(0, 4, w * 0.62, 9, 0, 0, TAU); g.fill();
    pf([[-w * 0.1, -hw * 0.5], [w * 0.5, -d * 0.4], [w * 0.5, d * 0.4], [-w * 0.1, hw * 0.5]], '#7ec3d9');     // 底
    pf([[-w * 0.5, -hw], [-w * 0.1, -hw * 0.5], [-w * 0.1, hw * 0.5], [-w * 0.5, hw * 0.2]], '#5aa7c4');     // うしろの かべ
    pf([[-w * 0.5, -hw], [-w * 0.1, -hw * 0.5], [w * 0.5, -d * 0.4], [w * 0.36, -d * 0.62]], '#9bd3e6');
    pf([[-w * 0.5, -hw * 0.3], [-w * 0.95, -hw * 0.75], [-w * 0.95, -hw * 0.55], [-w * 0.5, -hw * 0.1]], '#3f86a6');     // 柄
    g.restore();
  }
  function flowerArt(x, y, sz, c, a) {                 // 小さな 紙の 花
    if (a <= 0.01 || sz <= 0.5) return;
    const col = ['#ff9cbc', '#ffd65c', '#ffffff', '#c9a8ff'][c % 4];
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.lineWidth = 0.6;
    pf([[0, 0], [-3, sz * 1.6], [3, sz * 1.6]], '#5fae5a');
    for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + i * TAU / 5; g.save(); g.rotate(an); pf([[0, 0], [sz * 0.5, -sz * 0.35], [sz, 0], [sz * 0.5, sz * 0.35]], i % 2 ? col : tone(col, 0.92)); g.restore(); }
    g.fillStyle = '#ffcf4a'; g.beginPath(); g.arc(0, 0, sz * 0.28, 0, TAU); g.fill();
    g.restore();
  }
  function poopArt(q, x, y, w, gold, a) {             // うんちの 絵（金は 金色に）
    const im = POOP[q % Math.max(1, POOP.length)]; if (!im || !im.naturalWidth || a <= 0.01) return;
    const h = w * im.naturalHeight / im.naturalWidth;
    g.save(); g.globalAlpha *= a; g.fillStyle = 'rgba(40,20,5,0.2)'; g.beginPath(); g.ellipse(x, y, w * 0.4, w * 0.12, 0, 0, TAU); g.fill();
    if (gold) {
      const c = APPLE_C; c.width = Math.ceil(w) + 2; c.height = Math.ceil(h) + 2; const q2 = c.getContext('2d'); q2.clearRect(0, 0, c.width, c.height); q2.drawImage(im, 1, 1, w, h);
      q2.globalCompositeOperation = 'source-atop'; q2.fillStyle = 'rgba(255,200,60,0.62)'; q2.fillRect(0, 0, c.width, c.height); q2.globalCompositeOperation = 'source-over';
      g.drawImage(c, x - w / 2 - 1, y - h * 0.9 - 1);
    } else g.drawImage(im, x - w / 2, y - h * 0.9, w, h);
    g.restore();
  }
  function drawCare(t) {
    const z = S.zoom.z;
    // 金のうんち（地面に ある 間も きらきら）
    for (const q of (BR.poops || [])) if (q.gold) { const p = toS([q.x, q.y]); for (let i = 0; i < 3; i++) { const v = ((t * 0.6 + i / 3) % 1); star(p[0] + (hash(i * 3) - 0.5) * 60 * z, p[1] - 30 * z - 40 * z * v, 9 * z * Math.sin(Math.PI * v), v * 2, 0.9); } }
    // ごはん
    const F = S.feed;
    if (F && F.bucket) { const b = F.bucket, p = toS([b.x, b.y]), k = TCHorse.scaleAt(HO, b.y) * z, op = b.hideT != null ? 1 - sm((t - b.hideT) / 0.45) : backOut((t - b.t0) / 0.45);
      paperSquare(p[0], p[1] - 0.3 * k, 30 * z * (b.hideT != null ? sm((t - b.hideT - 0.3) / 0.2) * (1 - sm((t - b.hideT - 0.5) / 0.2)) : (1 - sm((t - b.t0 - 0.25) / 0.2))), t, 1);
      if (!F.b3) bucketArt(p[0], p[1], k, b.level, Math.max(0, op), b.lh, F.gold); }
    if (F && F.handT != null && F.itemW) {
      const q = toS(F.itemW), k = TCHorse.scaleAt(HO, BR.y) * z, uo = (t - F.handT) / 0.5, uc = F.handHide != null ? (t - F.handHide) / 0.5 : -1;
      const open = uc >= 0 ? 1 - sm(uc / 0.6) : backOut((uo - 0.3) / 0.6), a = uc >= 0 ? 1 - sm((uc - 0.4) / 0.4) : 1;
      const n = P('nose'), w2 = P('withers'), side = n && w2 && n[0] > w2[0] ? 1 : -1;
      if (F.kind === 'apple') {         // リンゴ：口もとの 少し 前（かじった あとは 口の 方）
        const ax = q[0] + side * 0.14 * k; hand(ax + side * 0.04 * k, q[1] + 0.16 * k, 62, side * 0.3, 1, a, Math.max(0, open)); appleArt(ax, q[1], 0.2 * k, F.bites, a * sm(uo / 0.6), side > 0, F.gold);
      } else {                         // ニンジン：先は いつも 口もと（かじると 手で 押しこむ・11:01 まさちゃん「もっと先端を口もとに出るようにして！」）・葉の 方を 手で 持つ
        const L = 0.7 * k, len = L * (1 - 0.27 * Math.min(3, F.bites)), dx = side * 0.96, dy = -0.27, T = [q[0] + dx * len, q[1] + dy * len];
        const Hp = mixP(T, q, 0.3); hand(Hp[0], Hp[1] + 0.13 * k, 62, side * 0.25, 1, a, Math.max(0, open));
        carrotHeld(q[0], q[1], side, L, F.bites, F.gold, a * sm(uo / 0.6));
      }
    }
    // おそうじ（3D の 道具は 馬と いっしょに 描く：tools3。ここは 道具が 出る ときの 紙の 四角・ちりとりへ 入る うんち・3D が ない ときの 紙の 道具）
    const C = S.clean;
    if (C && C.toolT != null && C.pan) {
      const pn = panNow(t), pp = toS([pn.x, pn.y]), k = psAt(pn.y) * z, ft = C.foldT != null ? sm((t - C.foldT) / 0.5) : 0, op = backOut((t - C.toolT) / 0.45);
      paperSquare(pp[0], pp[1] - 20 * z, 26 * z * (1 - sm((t - C.toolT - 0.2) / 0.2)), t, 1);
      const d3 = PROPS && PROPS.broom && PROPS.pan, dirX = Math.cos(pn.yaw) >= 0 ? 1 : -1;
      if (!d3) panArt(pp[0], pp[1], k, dirX, Math.max(0, Math.min(1, op)), ft);
      for (const q of C.pg) {             // ちりとりへ すっと 入る うんち
        const u = clamp((t - q.t0) / 0.3, 0, 1), e = easeOut(u), w = toS([lerp(q.from[0], q.to[0], e), lerp(q.from[1], q.to[1], e)]);
        poopArt(q.img, w[0], w[1], q.w * psAt(q.y) * z * (1 - 0.35 * e), q.gold, 1 - sm((u - 0.5) / 0.5));
      }
      if (!d3) { const b = broomPose(t), f = toS([b.x, b.y]); broomArt(f[0], f[1], k, -C.sideS * 0.45 + 0.05 * Math.sin(t * 3), Math.max(0, Math.min(1, op)) * (1 - ft)); }
    }
  }
  // ピロン（お世話の あとの 当たり：pointpop.html と 同じ 紙の 札・コイン）
  function coinArt(x, y, r) {
    const fc = ['#f6d47e', '#eec86a', '#e2b654', '#d8aa49', '#d3a344', '#dbad4e', '#e8bf5f', '#f2cc72'];
    for (let i = 0; i < 8; i++) { const a0 = -Math.PI / 2 - Math.PI / 8 + i * Math.PI / 4, a1 = a0 + Math.PI / 4; pf([[x, y], [x + Math.cos(a0) * r, y + Math.sin(a0) * r], [x + Math.cos(a1) * r, y + Math.sin(a1) * r]], fc[i]); }
    g.strokeStyle = 'rgba(140,90,30,0.5)'; g.lineWidth = 3; g.beginPath();
    for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 - Math.PI / 8 + i * Math.PI / 4, px = x + Math.cos(a) * r * 0.74, py = y + Math.sin(a) * r * 0.74; i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke(); label('P', x, y + 2, r * 1.05, '#fff6dc', '#8a5a1c', 7);
  }
  function pointPop(val, u) {
    const D = 2.0; if (u < 0 || u > D) return;
    const PX = W / 2, PY = 720, a = 1 - sm((u - D + 0.35) / 0.35), rise = 43 * (1 - Math.pow(1 - clamp(u / 1.6, 0, 1), 2)), F = 2.7;
    const n = val >= 300 ? 10 : val >= 200 ? 8 : 6, cols = ['#f2c24f', '#f4a39b', '#a6d58f', '#9cc6ec', '#f6dc8c'];
    for (let i = 0; i < n; i++) { const v = u - 0.04; if (v < 0 || v > 0.85) continue; const th = i * TAU / n + 0.35 + 0.3 * hash(i + val), sp = (120 + 60 * hash(i * 3 + val)) * F;
      const x = PX + Math.cos(th) * (40 * F + sp * v) * 1.25, y = PY - rise + Math.sin(th) * (24 * F + sp * v * 0.7) + 160 * F * v * v;
      g.save(); g.globalAlpha *= a * (1 - sm((v - 0.5) / 0.35)); g.translate(x, y); g.rotate(v * 7 + i); g.scale(F, F); pf([[-6, -4], [6, -4], [0, 6]], cols[i % cols.length]); pf([[0, -4], [6, -4], [0, 6]], 'rgba(0,0,0,0.14)'); g.restore(); }
    const s = backOut(u / 0.3), rot = -0.07 * Math.exp(-u * 6) * Math.cos(u * 18);
    g.save(); g.globalAlpha *= a * sm(u / 0.12); g.translate(PX, PY + 8 * F * (1 - sm(u / 0.3)) - rise); g.rotate(rot); g.scale(s * F, s * F); g.lineWidth = 0.4;
    const w = 182, h = 66, c = 15;
    pf([[-w / 2 + 5, -h / 2 + 7], [w / 2 + 5, -h / 2 + 7], [w / 2 + 5, h / 2 + 7], [-w / 2 + 5, h / 2 + 7]], 'rgba(0,0,0,0.22)');
    pf([[-w / 2, -h / 2], [w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2, h / 2], [-w / 2, h / 2]], '#fff4d6');
    pf([[-w / 2, 0], [w / 2, 0], [w / 2, h / 2], [-w / 2, h / 2]], '#f7e6bf'); pf([[w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2 - c, -h / 2 + c]], '#e2c78e');
    g.scale(1 / F, 1 / F); coinArt((-w / 2 + 34) * F, 0, 20 * F);
    label(val + 'P', 22 * F, -10 * F, 30 * F, '#f3b631', '#5b3412', 7 * F); label('GET！', 22 * F, 18 * F, 18 * F, '#fffaf0', '#5b3412', 5 * F);
    g.restore();
  }
  // ごはんの えらぶ 札（エサ・リンゴ・ニンジン：今日の 好物に ハート）
  function drawChooser(t) {
    const C = S.chooser; if (!C) return;
    const items = [['esa', 'エサ'], ['apple', 'リンゴ'], ['carrot', 'ニンジン']];
    items.forEach(([kd, txt], i) => {
      const v = (t - C.t0 - i * 0.07) / 0.35; if (v <= 0) return;
      const picked = C.pick === kd, gone = C.pick && !picked, pv = C.pickT != null ? (t - C.pickT) / 0.45 : 0;
      const x = 270 + i * 256, y = 1262, s = backOut(v) * (picked ? 1 + 0.12 * Math.sin(Math.PI * clamp(pv, 0, 1)) : 1) * (gone ? 1 - sm(pv) : 1), a = gone ? 1 - sm(pv) : picked ? 1 - sm((pv - 0.7) / 0.3) : 1;
      if (s <= 0.01 || a <= 0.01) return;
      g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s);
      panel(-108, -120, 216, 230, 22);
      if (picked) { g.strokeStyle = '#f2b63c'; g.lineWidth = 7; g.strokeRect(-104, -116, 208, 222); }
      if (kd === 'esa') { if (bucket && bucket.naturalWidth) g.drawImage(bucket, -64, -72, 128, 128 * bucket.naturalHeight / bucket.naturalWidth); else bucketArt(0, 52, 230, 3, 1); } else if (kd === 'apple') appleArt(0, -10, 56, 0, 1); else if (carrot && carrot.naturalWidth) g.drawImage(carrot, -58, -76, 116, 116 * carrot.naturalHeight / carrot.naturalWidth);
      label(txt, 0, 84, 34, '#7a4520');
      { const c = O.run && O.run.chip(); if (c) O.run.drawChip(DRAWH, kd, -62, -108, c > 1); }      // 第4.323版：脚質の メーター
      if (kd === S.fav) { heart(80, -96, 22, 0.1, 1); label('好物', 60, -60, 24, '#c2456f', '#fff8ec', 6); }
      g.restore();
    });
    const v = (t - C.t0) / 0.3; if (v > 0 && !C.pick) { g.save(); g.globalAlpha *= sm(v); g.font = `700 34px ${FONT}`; const w = g.measureText('どれをあげる？').width + 50; g.fillStyle = 'rgba(40,24,10,0.6)'; g.beginPath(); g.roundRect(W / 2 - w / 2, 1080, w, 58, 29); g.fill(); label('どれをあげる？', W / 2, 1110, 34, '#fff8ea');
      // 第4.168版：「← もどる」（上の 帯の もどる と 同じ 色：クリーム色の 札・こげ茶の 字）。札の 左はしは 1まいめの 札（エサ）の 左はしと そろえる
      const B = CHBACK, dn = S.uiDown === 'chback' ? 0.95 : 1;
      g.translate(B.x, B.y); g.scale(dn, dn);
      g.fillStyle = 'rgba(40,20,5,0.25)'; g.beginPath(); g.roundRect(-B.w / 2 + 3, -B.h / 2 + 5, B.w, B.h, B.h / 2); g.fill();
      g.fillStyle = '#fff8ec'; g.beginPath(); g.roundRect(-B.w / 2, -B.h / 2, B.w, B.h, B.h / 2); g.fill();
      g.strokeStyle = '#d9b77c'; g.lineWidth = 4; g.beginPath(); g.roundRect(-B.w / 2 + 2, -B.h / 2 + 2, B.w - 4, B.h - 4, B.h / 2 - 2); g.stroke();
      label('← 戻る', 0, 1, 32, '#7a4520');
      g.restore(); }
  }

  // 第4.175版：「抽選を する／しない」の 札（えらぶ 札と 同じ 所：下の ボタンの 上）。左＝する（金色：トークンが ない ときは うすく）・右＝しない
  function drawAsk(t) {
    const A = S.ask || S.askOut; if (!A) return;
    const pv = A.pickT != null ? (t - A.pickT) / 0.25 : 0;
    if (pv >= 1) { if (S.askOut === A) S.askOut = null; return; }
    const G = ASKG, none = S.stock < 1;
    [['y', '抽選をする', none ? 'お世話トークンがないよ' : `トークン残り ${S.stock}個`, -1], ['n', '抽選をしない', 'お世話だけ（トークンそのまま）', 1]].forEach(([kd, main, sub, sx], i) => {
      const v = (t - A.t0 - i * 0.06) / 0.3; if (v <= 0) return;
      const picked = A.pick === kd, s = backOut(v) * (picked ? 1 + 0.07 * Math.sin(Math.PI * clamp(pv, 0, 1)) : 1) * (S.uiDown === 'ask:' + kd ? 0.96 : 1), a = (A.pick ? 1 - sm(picked ? (pv - 0.35) / 0.65 : pv / 0.6) : 1) * (kd === 'y' && none ? 0.55 : 1);
      if (s <= 0.01 || a <= 0.01) return;
      const gold = kd === 'y', w = G.w, h = G.h, k = 26;
      g.save(); g.globalAlpha *= a; g.translate(W / 2 + sx * G.dx, G.y); g.scale(s, s); g.lineWidth = 0.8;
      pf([[-w / 2 + 6, -h / 2 + 9], [w / 2 + 6, -h / 2 + 9], [w / 2 + 6, h / 2 + 9], [-w / 2 + 6, h / 2 + 9]], 'rgba(40,20,5,0.24)');
      pf([[-w / 2, -h / 2], [w / 2 - k, -h / 2], [w / 2, -h / 2 + k], [w / 2, h / 2], [-w / 2, h / 2]], gold ? '#f6c24a' : '#fff8ec');
      pf([[-w / 2, h * 0.1], [w / 2, h * 0.1], [w / 2, h / 2], [-w / 2, h / 2]], gold ? '#eaae32' : '#f8ecd4');
      pf([[w / 2 - k, -h / 2], [w / 2, -h / 2 + k], [w / 2 - k, -h / 2 + k]], gold ? '#c98a1c' : '#e6cf9f');
      g.strokeStyle = gold ? '#8a5a12' : '#d9b77c'; g.lineWidth = gold ? 5 : 4; g.strokeRect(-w / 2 + 3.5, -h / 2 + 3.5, w - 7, h - 7);
      if (picked) { g.strokeStyle = '#fffbe6'; g.lineWidth = 7; g.strokeRect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18); }
      label(main, 0, -22, 52, gold ? '#5b3412' : '#7a4520', gold ? '#fff3cf' : null, gold ? 7 : 0);
      label(sub, 0, 48, 26, gold ? '#7a4a12' : '#9a7a55');
      g.restore();
    });
    const v = (t - A.t0) / 0.3; if (v > 0 && !A.pick) { g.save(); g.globalAlpha *= sm(v); g.font = `700 34px ${FONT}`; const ttl = 'お世話の後の抽選は？', w = g.measureText(ttl).width + 50; g.fillStyle = 'rgba(40,24,10,0.6)'; g.beginPath(); g.roundRect(W / 2 + 60 - w / 2, 1080, w, 58, 29); g.fill(); label(ttl, W / 2 + 60, 1110, 34, '#fff8ea');
      { const c = A.kind === 'clean' && O.run ? O.run.chip() : 0; if (c) O.run.drawChip(DRAWH, 'clean', W / 2 + 60 + w / 2 + 54, 1110, c > 1); }
      const B = CHBACK, dn = S.uiDown === 'askback' ? 0.95 : 1;      // 「← もどる」（えらぶ 札と 同じ 所・同じ 形）
      g.translate(B.x, B.y); g.scale(dn, dn);
      g.fillStyle = 'rgba(40,20,5,0.25)'; g.beginPath(); g.roundRect(-B.w / 2 + 3, -B.h / 2 + 5, B.w, B.h, B.h / 2); g.fill();
      g.fillStyle = '#fff8ec'; g.beginPath(); g.roundRect(-B.w / 2, -B.h / 2, B.w, B.h, B.h / 2); g.fill();
      g.strokeStyle = '#d9b77c'; g.lineWidth = 4; g.beginPath(); g.roundRect(-B.w / 2 + 2, -B.h / 2 + 2, B.w - 4, B.h - 4, B.h / 2 - 2); g.stroke();
      label('← 戻る', 0, 1, 32, '#7a4520');
      g.restore(); }
  }

  // ---------- 1コマ ----------
  function pre(t, dt) {
    if (S.t0 == null) S.t0 = t;
    const u = t - S.t0;
    if (S.demo && S.demo.rt) { const R = S.demo.rt; if (u >= R[0] && !R.a) { R.a = 1; S.rtReq = true; S.fxHold = true; } if (u >= R[1] && !R.b) { R.b = 1; S.rtReq = false; S.fxHold = false; } }
    bannerStep(t);
    // ズーム
    if (S.zB) {
      const k = easeIO((t - S.zT0) / S.zDur); S.zoom = { z: lerp(S.zA.z, S.zB.z, k), cx: lerp(S.zA.cx, S.zB.cx, k), cy: lerp(S.zA.cy, S.zB.cy, k) };
      if (k >= 1) { S.zB = null;
        if (S.phase === 'zoomin') { if (S.mode === 'feed') feedStart(t); else if (S.mode === 'clean') cleanStart(t); else { S.phase = 'pet'; S.petIdle = t; mark('R', t); ev(t, 'ready2'); } }
        else if (S.phase === 'zoomout') release(t); }
    }
    // 見本：ボタン・指
    if (S.demo) {
      for (const pr of (S.demo.press || [])) if (!pr.done && u >= tu(pr[0])) { pr.done = true; if (pr[1] === 'help') { S.press.help = t; S.guide = { t0: t }; ev(t, 'button'); ev(t + 0.1, 'paper'); } else if (pr[1] === 'pet') pressPet(t); else if (pr[1] === 'feed') pressFeed(t); else if (pr[1] === 'pick') pick(t, pr[2]); else if (pr[1] === 'clean') pressClean(t); else if (pr[1] === 'push') pushPress(t); else pressCall(t, pr[2]); }
      const f = demoFinger(u), was = S.fdown || false;
      if (f) {
        if (f.down && !was) input('down', f.p[0], f.p[1], t); else if (f.down) input('move', f.p[0], f.p[1], t); else if (was) input('up', f.p[0], f.p[1], t);
        else S.finger = f.p;
        S.fdown = f.down;
      }
      if (S.demo.end && u >= tu(S.demo.end)) S.demoDone = true;
      if (S.guide && typeof TCGuide !== 'undefined') {          // 説明書：下から すっと 出て → ゆっくり 下へ → とじる
        const D = S.demo, gu = t - S.guide.t0, end = (D.guideEnd || 16) - 0.6;
        if (!TCGuide.el) TCGuide.open(g.canvas.parentNode);
        TCGuide.set(gu < end ? sm(gu / 0.45) : 1 - sm((gu - end) / 0.4)); TCGuide.scroll(sm((gu - 1.6) / (end - 3.2)));
        if (gu >= end + 0.4 && !S.guide.closed) { S.guide.closed = true; ev(t, 'paper'); }
      }
    }
    S.sched.sort((a, b) => a.t - b.t);
    while (S.sched.length && S.sched[0].t <= t) S.sched.shift().fn(t);
    if (BR.careHold && !S.grazeOK) BR.want.graze = 0;          // お世話の 間は 草を 食べない（ごはんの 時だけ）
    // 手前へ 歩いて いる：着いたら 次の 道・ぜんぶ 着いたら ズーム（撫でる）か 呼ぶの 動き
    if (S.phase === 'approach' && BR.mode === 'walk' && S.route && S.route.length && BR.tgt && Math.hypot(BR.x - BR.tgt[0], (BR.y - BR.tgt[1]) / 0.5) < 80) nextLeg(t);      // 止まらずに 次の 道へ
    if (S.phase !== 'approach') S.apprT = null;
    else if (S.apprT == null) S.apprT = t;
    else if (t - S.apprT > 5 && !S.apprCut) { S.apprCut = true; S.route = []; if (BR.mode === 'walk') { BR.mode = 'idle'; BR.until = t + 30; } }      // 安全の ため：5秒 たっても 着かない → 歩くのを やめて その場で 横向きに
    else if (t - S.apprT > 8) { S.route = []; S.turnAfter = false; BR.mode = 'idle'; BR.until = t + 30; }          // 8秒：向きも そのまま で 始める（とまった まま に しない）
    if (S.phase !== 'approach') S.apprCut = false;
    if (S.phase === 'approach' && BR.mode === 'idle') {
      if (S.route && S.route.length) nextLeg(t);
      else if (S.turnAfter) {           // 横向きに なる（右に 進んで 来たら 右向き・少しだけ こちらへ）
        S.turnAfter = false; const want = S.turnTarget != null ? S.turnTarget : (S.mode === 'pet' || S.mode === 'feed') && !front().big ? sideDir() : Math.cos(BR.dir) >= 0 ? 0.12 : Math.PI - 0.12; S.turnTarget = null;
        Object.assign(BR, { mode: 'turn', turnTo: want, until: t + 30 });
      } else arrived(t);
    }
    // 撫でて いる 間は 手の 方（人の 方）を 見る
    if (S.ses && !S.ses.done && S.finger) {
      const side = sideToward(S.finger[0], S.finger[1]), zone = S.ses.zone, mag = zone === 'head' || zone === 'nose' ? 0.35 : 0.85;
      BR.want.look = [side * mag, zone === 'back' ? 0.05 : 0.12];
    }
    if (S.ses && S.ses.done && S.hand && S.hand.hideT != null && t > S.hand.hideT + 0.7) { S.ses = null; S.hand = null; }
    if (S.ses && !S.ses.done && !S.ses.down && S.ses.upT != null && t - S.ses.upT > 2.2) { S.hand.hideT = t; ev(t, 'fold'); S.ses.done = true; S.holdUntil = t + 0.8; }      // とちゅうで やめた
    // おしまい：撫でる（反応が 終わった・6秒 さわらない）・呼ぶ（動きが 終わった）
    if (!S.busy && t > S.holdUntil && (S.phase === 'pet' && !S.ses || S.phase === 'callact' || S.phase === 'feeddone' || S.phase === 'cleandone')) { S.holdUntil = Infinity; endCare(t); }
    if (S.afterSniff && BR.mode === 'idle') { S.afterSniff = false; BR.hurry = 1; react('sniff', 2.2, t, { side: 0 }); react('swish', 2.2, t + 1.2); ev(t, 'sniff'); tagW(P('nose'), 'くんくん', t + 0.3, { off: [0, -100], size: 32, dur: 1.4 }); S.holdUntil = t + 2.6; }
    if (S.mode === 'after' && !S.afterSniff && t > S.holdUntil) { S.mode = null; S.phase = 'idle'; BR.careHold = false; BR.until = t + 2; mark('Z2', t); }
    if (S.phase === 'pet' && !S.ses && !S.busy && S.holdUntil === Infinity && t - S.petIdle > 6) endCare(t);
    if (S.readyT != null && t >= S.readyT) { ev(S.readyT, 'ready'); S.readyT = null; S.readyPop = t; }
    // 第4.159版：待って いた ハートの 抽選。トークンが 20こ未満・何も して いない（PUSH も 当たりの 札・演出も 出て いない・説明書なども 開いて いない）のが LOT_WAIT 秒 つづいたら 始める。
    //   開いて すぐ（はじめて 2.5秒・開き直した／アプリに もどって きた S.wakeT から 2.5秒）は 始めない（画面が 出た 瞬間に 馬が 動き出さない ように）
    const lw = lotWaiting() ? 'heart' : trWaiting() ? 'tr' : null;
    if (u > 2.5 && t - (S.wakeT == null ? -9 : S.wakeT) > 2.5 && lw && lotOK() && S.phase === 'idle' && !S.mode && !S.chooser && !S.push && !S.fxHold && !S.demo && !S.guide && !(BR.sl > 0.001) && (!O.lotFree || O.lotFree())
      && !S.fx.some(f => (f.k === 'pointpop' || f.k === 'rtcue' || f.k === 'luck' || f.k === 'fly' && f.g === 'tr') && t - f.t0 < (f.dur || 2))) {
      if (S.lotIdleT == null) S.lotIdleT = t; else if (t - S.lotIdleT >= LOT_WAIT) { S.lotIdleT = null; lotAuto(t, lw); }
    } else S.lotIdleT = null;
    if (S.lotGo && S.phase === 'pet' && !S.busy && !S.lot) { S.lotGo = false; if ((S.lotKind ? trWaiting() : lotWaiting()) && lotOK()) { S.busy = true; at(t + 0.35, lottery); } else S.lotKind = null; }      // 撫でる 見え方に なった → 抽選
    if (S.lotGo && S.phase === 'idle' && !S.mode) { S.lotGo = false; S.lotKind = null; }
    if (S.drainT != null && t > S.drainT + RULE.max * 0.07 + 0.2) { S.heart = 0; S.heartShow = 0; S.drainT = null; }
    if (S.trDrainT != null && t > S.trDrainT + RULE.max * 0.07 + 0.2) { S.tr = 0; S.trShow = 0; S.trDrainT = null; }
    if (O.run) {                         // 脚質ボード（いつもの 馬の 間）・2つの ボタン（何も して いない ときだけ）
      const show = O.run.show() && !(S.ban && S.ban.hideT == null), idle = S.phase === 'idle' && !S.mode && !S.push && !S.ask && !S.chooser && !S.fxHold && !S.lot;
      S.fitK = clamp(S.fitK + (show ? dt : -dt) / 0.22, 0, 1); S.runK = clamp(S.runK + (show && idle ? dt : -dt) / 0.2, 0, 1);
    }
    S.stockShow += clamp(S.stock - S.stockShow, -dt * 6, dt * 6);
    if (S.push && S.push.hideT != null && t > S.push.hideT + 0.3) S.push = null;                              // PUSH が 消えた
    if (pushLive() && S.stock < 1 && !S.fxHold && t > S.push.hitT + 0.35) pushClose(t);                        // トークンが 0（押せない PUSH は 出さない）
    cleanStep(t);
    const pp = props3(t) || tools3(t); if (pp) BR.props = pp; else if (BR.props) BR.props = null;      // 3D の バケツ・エサ／ほうき・ちりとり（馬と いっしょに 描く）
    const ip = pp && S.mode === 'clean' ? inPan3(t) : null; if (ip) BR.inpan = ip; else if (BR.inpan) BR.inpan = null;      // 第4.281版：ちりとりの 中の ゴミ・うんち（tc_horse.js の drawInPan）
  }
  // ---------- 描く 命令を 書きとめて、前と 同じ コマは 描かない（第4.177版・まさちゃん 2026/11/16 10:40「トレーニングセンターがカクカク重くなっている、原因を見つけて改善して！」）----------
  //   お世話の 札（.tco）は 1コマに 約1,000この 命令（面 65・線 73・字 23 …）で、毎コマ はじめから 描き直して いた。iPhone の 2D の 絵は 絵の 細かさ 3倍の 紙（1170×1843 画素）に CPU で 描く。
  //   でも、馬が 歩いて いる だけの 間は 札は 前の コマと まったく 同じ 絵（馬と フィールドは 別の 紙＝WebGL）。
  //   → 描く 命令を いったん 書きとめて（下の rec：本物の 紙と 同じ 名前の 命令と 値を もつ）、前に 紙へ 描いた 命令と 1つも ちがわなければ 紙に さわらない。ちがう ときだけ 書きとめた 命令を 紙へ 流す（run）。
  //     描く 順も 値も 書きとめた まま ＝ 紙に 出る 絵は 前の 作りと 同じ（テスト test_tc_rec.py が 1画素ずつ くらべる）。
  //   ・絵の もと（drawImage の もと）が「あとから 中身の かわる 紙」（かじった リンゴ・金の うんち：1まいの 紙を 使い回す）の ときは、その 場で そこまでを 紙へ 流す（flush）。
  //     書きとめた まま コマの おわりに 流すと、その ときには 紙の 中身が かわって いる。中身の かわらない 紙（_fix：手の かげ・かじった ニンジン）と 絵（img）は そのまま 書きとめる
  //   ・値を 読む 所（g.globalAlpha *= a）は 書きとめ役が おぼえて いる 値を 返す（save／restore の 山も まねる）。字の 幅（measureText）は 別の 小さな 紙で 測る
  //   ・同じ でも 1秒に 1回は 描き直す（KEEP：字の 形が あとから 読めた・アプリが 裏から もどって 紙の 中身が 消えた、などに そなえる）。紙の 大きさが かわったら はじめから
  //   ・hide（お世話チャレンジの 台が 上を おおって いる）：書きとめる だけで 紙へ 流さない（計算は いつも どおり）
  //   ・書きとめ役が 使えない・途中で 失敗した ときは、前の 作り（本物の 紙へ じかに 描く）に もどる（REC.ok＝false）
  function mkRec() {
    const C2 = typeof CanvasRenderingContext2D !== 'undefined' ? CanvasRenderingContext2D.prototype : null;
    const out = { ok: false, off: false, stat: { frames: 0, drawn: 0, same: 0, hidden: 0, forced: 0, bad: 0, notes: [] }, begin: null, end: null, dirty: () => { }, resync: () => { }, check: () => { }, last: () => null };
    if (!C2 || typeof document === 'undefined') return out;
    const KEEP = 60;
    const FN = [], FNAME = [], PN = [], rec = {}, V = [], V0 = [], A0 = [], used = [], isUsed = [], stack = [], pool = [], stat = out.stat;
    let real = null, base = null, sizeKey = '', mq = null, mqFont = null, iFont = -1, cDash = -1;
    let A = [], nA = -1, B = [], n = 0, flushed = 0, forced = false, hide = false, sync = false, since = 0, chk = null;
    const NUM = { globalAlpha: v => v >= 0 && v <= 1, lineWidth: v => v > 0 && isFinite(v), miterLimit: v => v > 0 && isFinite(v), shadowBlur: v => v >= 0 && isFinite(v), lineDashOffset: v => isFinite(v), shadowOffsetX: v => isFinite(v), shadowOffsetY: v => isFinite(v) };
    const QUERY = /^(getTransform|getLineDash|isPointInPath|isPointInStroke|getImageData|createImageData|getContextAttributes|isContextLost|drawFocusIfNeeded|scrollPathIntoView|putImageData|reset)$/;
    const MAKE = /^(createLinearGradient|createRadialGradient|createConicGradient|createPattern)$/;
    const mutable = src => !!src && !src._fix && (typeof src.getContext === 'function' || src.videoWidth !== undefined);      // あとから 中身の かわる 絵の もと（紙・動画）
    function run(from, to) {                           // 書きとめた 命令を 本物の 紙へ 流す
      const q = real; let i = from;
      if (i === 0 && sync) { for (const j of used) q[PN[j]] = V0[j]; sync = false; }      // 流さなかった コマが あった：コマの はじめの 値を そろえて から
      while (i < to) {
        const c = B[i++];
        if (c < 0) { q[PN[-1 - c]] = B[i++]; continue; }
        const k = B[i++], f = FN[c];
        if (c === cDash) q.setLineDash(B.slice(i, i + k));
        else switch (k) {
          case 0: f.call(q); break;
          case 1: f.call(q, B[i]); break;
          case 2: f.call(q, B[i], B[i + 1]); break;
          case 3: f.call(q, B[i], B[i + 1], B[i + 2]); break;
          case 4: f.call(q, B[i], B[i + 1], B[i + 2], B[i + 3]); break;
          case 5: f.call(q, B[i], B[i + 1], B[i + 2], B[i + 3], B[i + 4]); break;
          case 6: f.call(q, B[i], B[i + 1], B[i + 2], B[i + 3], B[i + 4], B[i + 5]); break;
          default: f.apply(q, B.slice(i, i + k));
        }
        i += k;
      }
      flushed = to;
    }
    function flush() { forced = true; if (flushed < n) run(flushed, n); }
    for (const name of Object.getOwnPropertyNames(C2)) {
      const d = Object.getOwnPropertyDescriptor(C2, name);
      if (!d) continue;
      if (d.set) {                                     // 書ける 値（fillStyle・lineWidth …）：おぼえて おく。数の 値は 本物の 紙と 同じ きまりで、だめな 値は 捨てる
        const i = PN.length, ok = NUM[name]; PN.push(name); if (name === 'font') iFont = i;
        Object.defineProperty(rec, name, { enumerable: true,
          get() { if (chk) chk.get(name, V[i]); return V[i]; },
          set(v) { if (chk) chk.set(name, v); if (ok) { v = +v; if (!ok(v)) return; } V[i] = v; if (!isUsed[i]) { isUsed[i] = true; used.push(i); } B[n++] = -1 - i; B[n++] = v; } });
      } else if (d.get) {                              // 読む だけの 値（canvas）
        Object.defineProperty(rec, name, { enumerable: true, get() { return real[name]; } });
      } else if (typeof d.value === 'function' && name !== 'constructor') {
        const c = FN.length, f = d.value; FN.push(f); FNAME.push(name);
        if (name === 'measureText') rec[name] = function (txt) {
          if (mqFont !== V[iFont]) { mq.font = V[iFont]; mqFont = V[iFont]; }
          const m = mq.measureText(txt); if (chk) chk.meas(txt, m); return m;
        };
        else if (MAKE.test(name)) rec[name] = function () { return f.apply(real, arguments); };      // 色の ぼかし・もよう：紙の ようすに よらない → その場で 作る
        else if (QUERY.test(name)) rec[name] = function () { flush(); if (chk) f.apply(chk.q, arguments); return f.apply(real, arguments); };      // 紙の ようすを 聞く 命令：そこまでを 流して から 聞く
        else if (name === 'save') rec[name] = function () { const st = pool.pop() || []; for (let j = 0; j < PN.length; j++) st[j] = V[j]; stack.push(st); B[n++] = c; B[n++] = 0; if (chk) chk.q.save(); };
        else if (name === 'restore') rec[name] = function () { const st = stack.pop(); if (st) { for (let j = 0; j < PN.length; j++) V[j] = st[j]; pool.push(st); } B[n++] = c; B[n++] = 0; if (chk) chk.q.restore(); };
        else if (name === 'setLineDash') { cDash = c; rec[name] = function (a) { const k = a ? a.length : 0; B[n++] = c; B[n++] = k; for (let j = 0; j < k; j++) B[n++] = a[j]; if (chk) chk.q.setLineDash(a); }; }
        else if (name === 'drawImage') rec[name] = function (src) {
          const k = arguments.length; B[n++] = c; B[n++] = k; for (let j = 0; j < k; j++) B[n++] = arguments[j];
          if (chk) f.apply(chk.q, arguments);
          if (!hide && mutable(src)) flush();
        };
        else rec[name] = function () { const k = arguments.length; B[n++] = c; B[n++] = k; for (let j = 0; j < k; j++) B[n++] = arguments[j]; if (chk) f.apply(chk.q, arguments); };
      }
    }
    function reset(ctx) {                              // 紙が かわった・大きさが かわった（本物の 紙の 中身も ようすも はじめに もどって いる）
      base = ctx; sizeKey = ctx.canvas.width + 'x' + ctx.canvas.height; nA = -1; stack.length = 0; sync = false; since = 0;
      for (let j = 0; j < PN.length; j++) V[j] = ctx[PN[j]];
      if (!mq) mq = document.createElement('canvas').getContext('2d'); mqFont = null;
      if (chk) chk.size(ctx);
    }
    out.begin = (ctx, h) => {
      if (ctx !== base || sizeKey !== ctx.canvas.width + 'x' + ctx.canvas.height) reset(ctx);
      real = ctx; hide = !!h; n = 0; flushed = 0; forced = false;
      for (let j = 0; j < PN.length; j++) V0[j] = V[j];
      return rec;
    };
    out.end = () => {
      stat.frames++;
      let drew = false, skip = false;
      if (forced) { run(flushed, n); drew = true; stat.forced++; }
      else if (hide) { stat.hidden++; sync = true; }
      else {
        let same = n === nA && since < KEEP;
        if (same) for (let j = 0; j < PN.length; j++) if (V0[j] !== A0[j]) { same = false; break; }
        if (same) for (let j = 0; j < n; j++) if (B[j] !== A[j]) { same = false; break; }
        if (same) { stat.same++; since++; skip = true; } else { run(0, n); drew = true; }
      }
      if (chk) chk.frame(real, drew, skip, hide);
      if (drew) { const t = A; A = B; B = t; nA = n; since = 0; stat.drawn++; for (let j = 0; j < PN.length; j++) A0[j] = V0[j]; }
      real = null;
    };
    out.dirty = () => { nA = -1; };                    // つぎの コマは かならず 描く
    out.resync = () => { base = null; };               // じかに 描いた あと（紙の ようすが おぼえて いる 値と ちがう かも しれない）：つぎに 使う ときに 読み直す
    // 前に 紙へ 描いた 命令と いまの 命令の はじめの ちがい（しらべる 用）
    out.last = () => { const name = j => { const c = A[j]; return c < 0 ? PN[-1 - c] + '=' + A[j + 1] : FNAME[c] + '(' + A.slice(j + 2, j + 2 + A[j + 1]).map(x => typeof x === 'number' ? +x.toFixed(4) : typeof x === 'object' ? '{}' : x).join(',') + ')'; }; const o = []; let j = 0; while (j < nA) { o.push(name(j)); j += A[j] < 0 ? 2 : 2 + A[j + 1]; } return o; };
    // たしかめ（テスト用）：書きとめるのと 同時に、同じ 命令を「じかに 描く 紙」（前の 作りと 同じ）にも 描いて、(1) 読んだ 値・字の 幅が 本物と 同じか (2) コマの おわりに 2まいの 紙が 1画素も ちがわないか を 数える
    out.check = on => {
      if (!on) { chk = null; return; }
      const cv = document.createElement('canvas'), bad = (why) => { stat.bad++; if (stat.notes.length < 12) stat.notes.push(why); };
      chk = { cv, q: cv.getContext('2d'), n: 0, cmp: 0,
        size(ctx) { cv.width = ctx.canvas.width; cv.height = ctx.canvas.height; chk.q = cv.getContext('2d'); for (const p of PN) { try { chk.q[p] = ctx[p]; } catch (e) { /* なし */ } } },      // 紙の ようす（色・線の 太さ …）を 本物と そろえて から
        set(name, v) { chk.q[name] = v; },
        get(name, v) { if (typeof v === 'number' && chk.q[name] !== v) bad('読んだ値 ' + name + ' ' + v + ' ≠ ' + chk.q[name]); },
        meas(txt, m) { const w = chk.q.measureText(txt).width; if (Math.abs(w - m.width) > 1e-6) bad('字の幅 ' + txt + ' ' + m.width + ' ≠ ' + w + '（' + V[iFont] + ' / ' + chk.q.font + '）'); },
        frame(ctx, drew, skip, hid) {
          chk.n++; if (hid) return;
          const w = cv.width, h = cv.height; if (!w || !h) return;
          const a = ctx.getImageData(0, 0, w, h).data, b = chk.q.getImageData(0, 0, w, h).data; let df = 0, mx = 0;
          for (let j = 0; j < a.length; j++) if (a[j] !== b[j]) { df++; const e = Math.abs(a[j] - b[j]); if (e > mx) mx = e; }
          chk.cmp++; if (df) bad('絵が違う（' + (skip ? '描かなかったコマ' : '描いたコマ') + '）：' + df + ' こ・一番大きい差 ' + mx + '・コマ ' + chk.n);
        } };
      if (base) { chk.size(base); nA = -1; base = null; }      // つぎの コマで はじめから（2まいの 紙を そろえる）
    };
    Object.defineProperty(out, 'checks', { get() { return chk ? chk.cmp : 0; } });
    out.ok = FN.length > 20 && iFont >= 0;
    return out;
  }
  // 第4.259版（まさちゃん 2026/12/03 13:07「トレーニングセンターの撫でるを連続でタップした時に、画面が重くなることがあった」）：紙を 2まいに 分けた。
  //   前は 撫でて いる 間（手が 指に ついて 動く）・7秒の 輪っかが 減って いく 間は、札・ボタン・ゲージ（1コマ 約1,000この 命令）も 毎コマ はじめから 描き直して いた（iPhone は 1170×1843 画素の 紙に CPU で 描く）。
  //   → 毎コマ かわる もの（手・きらきら〈fx〉・字幕・7秒の 輪っか）は 上の 紙（.tcup）に 描く。下の 紙（.tco：札・ボタン・ゲージ）は かわらない 間 さわらない（REC）。
  //   描く 順は 前と 同じ（下の 紙の 上に 上の 紙）＝ 見た目は 同じ（テスト test_v259_tc.py が 1枚の 紙に 描いた 絵と くらべる）。REC＝下の 紙・REC2＝上の 紙
  const REC = mkRec(), REC2 = mkRec();
  // 第4.259版：下の 紙（REC・G0）と 上の 紙（REC2・G1）を 1まいずつ 描く。上の 紙が ない（テストの 1まい 描き・前の 作り）ときは 1まいに ぜんぶ
  function post(t, hide) {
    if (!G1 || ONE.on) { if (ONE.on && G1 && !ONE.clr) { ONE.clr = true; try { G1.setTransform(1, 0, 0, 1, 0, 0); G1.clearRect(0, 0, G1.canvas.width, G1.canvas.height); } catch (e) { /* なし */ } REC2.dirty(); } layer(REC, G0, 0, t, hide); return; }
    ONE.clr = false; TOPC = coolTop();
    layer(REC, G0, 1, t, hide);
    layer(REC2, G1, 2, t, hide);
  }
  const ONE = { on: false, clr: false };             // テスト用：1まいの 紙に ぜんぶ 描く（前の 作り：上の 紙と 見た目が 同じ か くらべる）
  // 7秒の 輪っか（撫でる・呼ぶ：毎コマ 減って いく）を 上の 紙に 描いて よい か：輪っかの 上に 重なる 札（PUSH・ごはんの 札・抽選の 札）が ない とき
  //   （輪っかより あとに 下の 紙へ 描く ものは、ほかの ボタン・トークン購入・降臨の 案内〈上の 方〉だけ ＝ 重ならない → 見た目は 1まいに 描いた ときと 同じ）
  let TOPC = false;
  const coolTop = () => !!G1 && !ONE.on && !(S.push || S.chooser || S.ask || S.askOut);
  function layer(R, G, part, t, hide) {
    let rec = null;
    if (R.ok && !R.off && !REC.off && G) { try { rec = R.begin(G, hide); } catch (e) { R.ok = false; rec = null; } }      // REC.off（テスト用）：2まいとも じかに 描く
    if (!rec) { g = G; R.resync(); try { paint(t, part); } finally { g = G0; } return; }      // じかに 描く（前の 作り）
    let bad = false;
    g = rec;
    try { paint(t, part); R.end(); } catch (e) { bad = true; }
    g = G0;
    if (bad) {                                         // 書きとめ役で つまずいた（この 端末の ブラウザと 合わない など）：もう 使わない。この コマから じかに 描く（前の 作り）
      R.ok = false;
      try { for (let i = 0; i < 64; i++) G.restore(); } catch (e) { /* なし */ }      // 途中まで 流した 分の save を もどす（紙の ようすを コマの はじめの 形に）
      g = G; try { paint(t, part); } finally { g = G0; }
    }
  }
  // part：0＝1まいの 紙に ぜんぶ・1＝下の 紙（降臨の バナー・お世話の 絵・ゲージ・ボタン・PUSH・ごはんの 札・抽選の 札）・2＝上の 紙（7秒の 輪っか・手・きらきら・字幕）
  function paint(t, part) {
    const cs = S.cs || O.cs || 1; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.setTransform(cs, 0, 0, cs, 0, 0);      // S.cs：アプリ（画面の 大きさが かわった とき）
    g.lineJoin = 'round'; g.lineCap = 'round';
    if (part !== 2) {
      drawBanner(t);
      drawCare(t);
      drawUI(t, part === 1 && TOPC);
      drawPush(t);
      drawVInfo(t);
      drawChooser(t);
      drawAsk(t);
    }
    if (part === 1) return;
    if (part === 2 && TOPC) drawCools(t);
    // 手（画面の 上で いつも 同じ 大きさ）
    if (S.hand) {
      const hs = S.hand, f = toS(S.finger || [W / 2, H / 2]);
      const uo = (t - hs.t0) / 0.5, uc = hs.hideT != null ? (t - hs.hideT) / 0.5 : -1;
      let open = uc >= 0 ? 1 - sm(uc / 0.6) : backOut((uo - 0.38) / 0.62), sq = uc >= 0 ? sm((uc - 0.35) / 0.25) * (1 - sm((uc - 0.7) / 0.3)) : (1 - sm((uo - 0.45) / 0.3)) * backOut(uo / 0.4);
      if (uo < 0.38) open = 0;
      const press = S.ses && S.ses.down && !S.ses.done ? 1 : 0;
      hs.press = (hs.press == null ? 0 : hs.press) + (press - (hs.press || 0)) * 0.3;
      const n = P('nose'), b = P('withers'), rot = (n && b && n[0] > b[0] ? 0.5 : -0.5) + 0.06 * Math.sin(t * 1.3);      // 顔と 反対の 下から 手が 来る（顔に かからない）
      paperSquare(f[0] + 20 * Math.sign(-rot), f[1] + 32, 34 * sq, 0.8 * (1 - sq) + t * 0.5, Math.min(1, sq * 2));
      hand(f[0], f[1], 62 * (O.handK || 1), rot, hs.press, 1, Math.max(0, open));
    }
    drawFx(t);
    drawCaption(t);
  }
  // ---------- 降臨の バナー（11/09 12:34 まさちゃん「神様馬フィールドの時に上にバナーとして出して！当選して、ルーレットになったら消して！」）----------
  //   フィールドの 間 ずっと 上に（ゲージ・お世話の 札の すぐ 下）。来た とき：上から ふわっと 落ちて ぽよん ＋ ゆっくり きらきら
  //   ルーレットに なったら 上へ すっと 消える（ルーレットの 絵にも 降臨の 帯が ある ので 2つ 出さない）→ ルーレットが おわったら また 出る
  async function special(kind) {        // kind：'kamisama'・'maboroshi'・null（ふつうの フィールドに もどる）
    if (!kind) { if (S.ban) { if (S.ban.hideT == null) S.ban.hideT = S.lastT || 0; S.ban.gone = true; } return; }      // gone＝帰った（第4.154版：もう 出さない）
    BANNER = new Image(); BANNER.src = AP(`tc_items/tc_banner_${kind}.webp`); try { await BANNER.decode(); } catch (e) { }
    S.ban = { kind, showT: null, hideT: null, shown: false };
  }
  // アプリ：ルーレット・チケットの 演出が 始まる・おわる。rtReq＝バナーへの 合図（bannerStep が 1回 読んだら 消す）・fxHold＝演出の 間 ずっと（第4.159版：PUSH を かくす・押せなく する）
  function roulette(on) { S.rtReq = !!on; S.fxHold = !!on; }
  function setHorse(horse, brain) {
    if (S.clean && brain) {              // おそうじの 途中で 馬が かわった（育った）：その 回で 片付ける はずの ゴミ・うんちは 片付いた あつかい（トークンは もう 使って ある）
      const gone = new Set(S.clean.tg.map(T => T.o)); brain.trash = (brain.trash || []).filter(o => !gone.has(o) && o.out == null); brain.poops = (brain.poops || []).filter(q => !gone.has(q) && !q.sw);
      if (S.clean.tg.some(T => !T.poop)) brain.trashDone = true;          // 「片付けた」しるしを 新しい 馬へ（tc_app.js が 次の 15分を 始める）
    }
    HO = horse; BR = brain; S.phase = 'idle'; S.mode = null; S.ses = null; S.hand = null; S.feed = null; S.clean = null; S.chooser = null; S.ask = null; S.askOut = null; S.zoom = { z: 1, cx: W / 2, cy: H / 2 }; S.zB = null; }
  // アプリ：画面を 押した（フィールドの px・ズーム前の 画面の 座標）。ボタン・えらぶ 札・説明書の「？」は ここ、馬（なでる・ほうき）は input へ
  function uiHit(x, y) {
    if (pushLive() && !S.fxHold) {       // PUSH が 出て いる：PUSH・スイッチ・おわる（・説明書の「？」）だけ
      const G = PUSHG, inR = (c, w, h) => Math.abs(x - c[0]) < w / 2 && Math.abs(y - c[1]) < h / 2;
      if (((x - G.x) / (G.w * 0.5)) ** 2 + ((y - G.y) / (G.w * G.ar * 0.5)) ** 2 < 1) return 'push';
      if (inR(G.m1, G.mw, G.mh + 12)) return 'pm:1';
      if (inR(G.mn, G.mw, G.mh + 12)) return 'pm:n';
      if (S.bulk && S.push.n >= 1 && inR(G.end, G.ew, G.eh + 12)) return 'pend';
      const fk = frontKind(), hf = fk === 'shoot' ? O.onShootHelp : O.onDropHelp;
      if (entryOk() && hf && Math.hypot(x - G.dpq[0], y - G.dpq[1]) < G.dpqr + 8) return 'pdq';      // 第4.243版：入口の 横の「！」（入口より 先に 見る）。第4.280版：前の カードの 遊び方
      if (stackOn() && Math.hypot(x - SWAP.sw[0], y - SWAP.sw[1]) < G.dpqr + 12) return 'pswap';      // 第4.280版：入れ替えボタン（⇄）
      if (entryOk() && inR(G.dp, G.dpw, G.dph)) return fk === 'shoot' ? 'pshoot' : 'pdrop';
      if (stackOn() && hitEntry(x, y, SWAP.back)) return 'pswap';                                    // 後ろの カードの 見えて いる 所
      if (Math.hypot(x - HELP[0], y - HELP[1]) < 48) return 'help';
      return null;                       // お世話の ボタンは かくれて いる（さわっても 何も おきない）
    }
    if (S.push && !S.fxHold) return 'pgone';      // PUSH が 消えて いく 間（押して から 約0.6秒）：さわっても 何も おきない（「1個 使う」で つづけて 押した 指が、まだ 見えない ごはん・おそうじの ボタンを 押さない ように）
    if (S.ask) {                         // 第4.175版：「抽選を する／しない」の 札（と「← もどる」）
      for (const [kd, sx] of [['y', -1], ['n', 1]]) if (Math.abs(x - (W / 2 + sx * ASKG.dx)) < ASKG.w / 2 && Math.abs(y - ASKG.y) < ASKG.h / 2) return 'ask:' + kd;
      if (Math.abs(x - CHBACK.x) < CHBACK.w / 2 + 10 && y > CHBACK.y - CHBACK.h / 2 - 14 && y < CHBACK.y + CHBACK.h / 2 + 1) return 'askback';
    }
    if (S.chooser && !S.chooser.pick) { const items = ['esa', 'apple', 'carrot']; for (let i = 0; i < 3; i++) { const cx = 270 + i * 256; if (Math.abs(x - cx) < 110 && y > 1262 - 122 && y < 1262 + 112) return 'pick:' + items[i]; }
      if (Math.abs(x - CHBACK.x) < CHBACK.w / 2 + 10 && y > CHBACK.y - CHBACK.h / 2 - 14 && y < CHBACK.y + CHBACK.h / 2 + 1) return 'chback'; }      // 第4.168版：「← もどる」（下は 札の 上はし 1140 まで）
    if (Math.hypot(x - HELP[0], y - HELP[1]) < 48) return 'help';
    if (O.run && S.phase === 'idle' && !S.mode) {      // 第4.323版：左上の 欄（仲良し ⇄ トレーニング）・脚質ボード・トレーニング・レースへ 出走する
      if (x > GAUGE.x && x < GAUGE.x + GAUGE.w && y > GAUGE.y - 6 && y < GAUGE.y + GAUGE.h + 4) return 'gauge';
      if (S.fitK > 0.6 && O.run.hitFit(x, y)) return 'run:fit';
      if (S.runK > 0.6) { const r = O.run.hit(x, y); if (r) return 'run:' + r; }
    }
    for (const k of ['pet', 'feed', 'clean', 'call']) if (Math.hypot(x - BTN[k][0], y - BTN[k][1]) < BTN_R + 10) return k;
    if (O.onBuy && Math.hypot(x - BUYG.x, y - BUYG.y) < BTN_R + 10) return 'buy';      // 第4.165版：お世話トークン購入（下の 列の 1番 右）
    return null;
  }
  // 第4.165版：「お世話トークン購入」を 押した → アプリが 購入の 窓を 開く（O.onBuy）。開けない とき（お世話の 途中 など：false が 返る）は 札で 知らせる
  function pressBuy(t) {
    S.press.buy = t; ev(t, 'button');
    if (O.onBuy && O.onBuy() === false) { fx({ k: 'tagUI', t0: t, x: 800, y: BUYG.y - 150, txt: 'お世話が終わってから買えるよ', size: 30, dur: 1.8 }); ev(t, 'wait'); }
  }
  function press(t, what) {
    if (what === 'pet') pressPet(t); else if (what === 'feed') pressFeed(t); else if (what === 'clean') pressClean(t); else if (what === 'call') pressCall(t);
    else if (what === 'gauge') { if (gaugeTo(t, S.gs === 'tr' ? 'heart' : 'tr')) { ev(t, 'fold'); O.run.tap('gauge'); } }
    else if (what === 'run:train') pressTrain(t);
    else if (what === 'run:fit' || what === 'run:race') { const k = what.slice(4); O.run.press(k, t); ev(t, 'button'); O.run.tap(k); }
    else if (what === 'help') { S.press.help = t; ev(t, 'button'); ev(t + 0.05, 'paper'); if (O.onHelp) O.onHelp(); }
    else if (what && what.startsWith('pick:')) pick(t, what.slice(5));
    else if (what === 'chback') chooserBack(t);
    else if (what === 'ask:y') askPick(t, true); else if (what === 'ask:n') askPick(t, false); else if (what === 'askback') askBack(t);
    else if (what === 'push') pushPress(t);
    else if (what === 'pm:1') pushMode(t, false); else if (what === 'pm:n') pushMode(t, true);
    else if (what === 'pend') pushEnd(t);
    else if (what === 'pdrop') { if (pushLive() && !S.fxHold && dropOk() && t >= S.push.lock && t - S.push.t0 > DROP_WAIT) { S.press.dp = t; ev(t, 'button'); if (O.onDrop) O.onDrop(); } }      // お世話チャレンジを 開く（アプリ）。PUSH を 押した すぐ あと（ルーレット・特化ゾーンの キュインキュイーンの 間＝lock）は 開かない：開くと その 当たりの 演出が 出せなく なる
    else if (what === 'buy') pressBuy(t);
    else if (what === 'pdq') { const hf = frontKind() === 'shoot' ? O.onShootHelp : O.onDropHelp; if (pushLive() && !S.fxHold && entryOk() && hf) { S.press.dpq = t; ev(t, 'button'); hf(); } }      // 第4.243版：遊び方（第4.280版：前の カード）
    else if (what === 'pswap') { if (pushLive() && !S.fxHold) { if (shootLk()) lockTap(t); else swapPick(t); } }      // 第4.280版：入口カードの 入れ替え（第4.283版：射的抽選が まだ → ウルトラパックの 案内）
    else if (what === 'pshoot') { if (pushLive() && !S.fxHold && shootOk() && t >= S.push.lock && t - S.push.t0 > DROP_WAIT) { S.press.dp = t; ev(t, 'button'); if (O.onShoot) O.onShoot(); } }      // 第4.280版：射的抽選を 開く（アプリ）
  }
  function pointer(kind, x, y, t) {        // アプリの 指（画面の 座標）
    if (kind === 'down') { const h = uiHit(x, y); if (h === 'push') { pushPress(t); S.uiDown = '-'; return; } S.uiDown = h; if (h) return; }      // PUSH は 指を 置いた 瞬間に（「すぐに押せる」）
    if (kind === 'up' && S.uiDown) { const h = uiHit(x, y); if (S.uiDown !== '-' && h === S.uiDown) press(t, h); S.uiDown = null; return; }
    if (S.uiDown) return;
    const w = toW([x, y]); input(kind, w[0], w[1], t);
  }
  function bannerStep(t) {
    const B = S.ban; if (!B) return;
    if (B.showT == null && B.hideT == null) B.showT = t + 0.6;
    if (S.rtReq != null) {
      if (S.rtReq && !S.rtOn) { S.rtOn = true; if (B.hideT == null) { B.hideT = t; ev(t, 'banout'); } }
      else if (!S.rtReq && S.rtOn) { S.rtOn = false; if (!B.gone) { B.showT = t + 0.3; B.hideT = null; B.shown = false; } }
      // 第4.154版（バグ直し）：幻の馬・神様馬が 帰った あと、いつもの 馬で ルーレット・チケットが 当たると、演出の おわりに 帰った 馬の「降臨！」の バナーが また 出て、そのまま 残って いた
      //   （ルーレットの あとは いつも バナーを 出し直して いた）→ 帰った バナー（gone）は 出し直さない
      S.rtReq = null;
    }
    if (!B.shown && B.hideT == null && B.showT != null && t >= B.showT) { B.shown = true; ev(t, 'banin', { kind: B.kind }); }
  }
  const PTG = { x: 771, y: 250, w: 246, h: 56 };      // 第4.168版：合計ポイントの 札（作戦会議の ボタンの 見える 板 771〜1017 の すぐ 下）
  const BAN_W = 860; let BAN_TOP = 172;      // アプリ：作戦会議の ボタン（右上の お世話の 下：11/09 14:41 まさちゃん）の 下に（O.banTop）
  function bannerVisible() { const B = S.ban; return !!(B && B.hideT == null && B.showT != null); }
  function drawBanner(t) {
    const B = S.ban, im = BANNER; if (!B || !im || !im.naturalWidth || B.showT == null) return;
    const w = BAN_W, h = w * im.naturalHeight / im.naturalWidth, cx = W / 2, cy = BAN_TOP + h / 2, ui = t - B.showT;
    let k, a, dy;
    if (B.hideT != null) { const v = (t - B.hideT) / 0.38; if (v >= 1) return; k = 1 - 0.12 * sm(v); a = 1 - sm(v); dy = -70 * v * v; }
    else { if (ui < 0) return; const v = ui / 0.62; k = 0.72 + 0.28 * backOut(v); a = sm(v / 0.35); dy = -90 * (1 - easeOut(v)); }
    const uq = tq(t, 15) - B.showT, bob = 4 * Math.sin(TAU * uq / 3.4), sway = 0.007 * Math.sin(TAU * uq / 4.6);      // 第4.177版：ゆっくり した ゆれは 1秒に 15回（1きざみ 0.5px まで）
    g.save(); g.globalAlpha *= a; g.translate(cx, cy + dy + bob); g.rotate(sway); g.scale(k, k); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
    if (B.hideT == null && ui > 0.25 && ui < 2.4) {                 // 来た ときの きらきら（ゆっくり 1回ずつ・ちかちか しない）
      const col = B.kind === 'kamisama' ? '#fff2bf' : '#f6dcff';
      for (let i = 0; i < 7; i++) { const v = (ui - 0.25 - i * 0.16) / 1.0; if (v > 0 && v < 1) star(cx + (hash(i * 7.3 + 1) - 0.5) * w * 0.92, BAN_TOP + h * (0.1 + 0.8 * hash(i * 3.1 + 2)) + bob, 22 * Math.sin(Math.PI * v), v * 1.4, 0.95, col); }
    }
  }
  // ---------- 切り替わる 条件の 札（第4.144版・11/10 18:04 まさちゃん「幻の馬と神様馬は、上のバナーの下に切り替わる条件を表示して！
  //   ・タイムリミット ・お世話の回数 お世話5回完了後の切り替わりタイマー」）----------
  //   S.vinfo＝{ left：タイムリミットの のこり（秒）, n：お世話の 回数, need：5, timer：切り替わりタイマーの のこり（秒）・まだ 動いて いなければ null }（アプリが 毎コマ 入れる）
  //   場所：はじめは バナーの 下（640×180）→ 18:31「馬と被らないようにもっと上にして！あと、テロップもう少し大きさ小さくして…大きいと背景も分かりにくい！」で 小さく（字 26・29px）
  //   → 18:44「リセット条件バナーの下から左上のハートのトークンの下に表示するようにして！」で、左上の なかよしの 板（26〜626・34〜160）の すぐ 下・左そろえ（420×125）。
  //   バナーと いっしょに 出て いっしょに 消える（ルーレットの 間は 消える）。数字は 1秒ごとに かわる だけ（点めつ しない・ゆれない）。のこり 1分は 赤
  const mmss = v => { const n = Math.max(0, Math.ceil(v)); return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'); };
  const VI = { x: 26, y: 172, w: 420, row: 37, pad: 7, lab: 26, val: 29, small: 22 };
  // 第4.168版：抽選の 上限（V.max：幻の馬 10回・神様馬 5回）が ある ときは 2行めを「抽選 ○/○回」に（前は「お世話 ○/5回」）。
  //   上限が リセットの 回数（5回）以下の 馬（神様馬）は タイマーが 動く 前に 帰る ので、切り替わりタイマーの 行は 出さない（2行）
  function vinfoRows(V) {
    const rows = [['タイムリミット', mmss(V.left), V.left <= 60, VI.val]];
    if (V.max) rows.push(['抽選', `${V.draws}/${V.max}回`, V.draws >= V.max, VI.val]); else rows.push(['お世話', `${V.n}/${V.need}回`, false, VI.val]);
    if (!V.max || V.max > V.need) rows.push(['切り替わりタイマー', V.timer == null ? `${V.need}回でスタート` : mmss(V.timer), V.timer != null && V.timer <= 60, V.timer == null ? VI.small : VI.val]);
    return rows;
  }
  function vinfoRect() { const n = S.vinfo ? vinfoRows(S.vinfo).length : 3; return { x: VI.x, y: VI.y, w: VI.w, h: n * VI.row + 2 * VI.pad }; }
  function drawVInfo(t) {
    const B = S.ban, V = S.vinfo; if (!B || !V || B.showT == null) return;
    const ui = t - B.showT; let a;
    if (B.hideT != null) { const v = (t - B.hideT) / 0.3; if (v >= 1) return; a = 1 - sm(v); } else { if (ui < 0.5) return; a = sm((ui - 0.5) / 0.35); }
    const { x, y, w, h } = vinfoRect();
    g.save(); g.globalAlpha *= a; panel(x, y, w, h, 16);
    const rows = vinfoRows(V);
    rows.forEach(([lb, val, hot, size], i) => {
      const cy = y + VI.pad + VI.row * (i + 0.5) + 2;
      label(lb, x + 22, cy, VI.lab, '#7a4520', null, 0, 'left'); label(val, x + w - 22, cy, size, hot ? '#d0342c' : '#c2456f', null, 0, 'right');
      if (i < rows.length - 1) { g.save(); g.strokeStyle = 'rgba(122,69,32,0.28)'; g.lineWidth = 2; g.setLineDash([7, 7]); g.beginPath(); g.moveTo(x + 18, y + VI.pad + VI.row * (i + 1)); g.lineTo(x + w - 18, y + VI.pad + VI.row * (i + 1)); g.stroke(); g.restore(); }
    });
    g.restore();
  }
  function drawCaption(t) {
    if (!S.demo || !S.demo.cap) return; const u = t - S.t0;
    for (const [a0, b0, txt] of S.demo.cap) {
      const a = tu(a0), b = tu(b0); if (a === Infinity) continue;
      const k = sm((u - a) / 0.25) * (b === Infinity ? 1 : 1 - sm((u - b + 0.25) / 0.25)); if (k <= 0) continue;
      g.save(); g.globalAlpha *= k; g.font = `700 40px ${FONT}`; const w = g.measureText(txt).width + 64;
      const cy0 = bannerVisible() ? BAN_TOP + 262 : 186;      // 降臨の バナーが ある ときは その 下
      g.fillStyle = 'rgba(40,24,10,0.6)'; g.beginPath(); g.roundRect(W / 2 - w / 2, cy0, w, 74, 37); g.fill();
      label(txt, W / 2, cy0 + 38, 40, '#fff8ea'); g.restore();
    }
  }
  const GAUGE = { x: 26, y: 34, w: 600, h: 126, sw: [378, 70] };      // 左上の 欄・⇄ の 場所
  // トレーニングの 蹄鉄（折り紙ふう）。形は まさちゃんの レースの アプリの 蹄鉄（race/training-ui.js の shoe：48×48）
  const SHOE = [['#36b57b', [3, 21, 11, 4, 20, 9, 13, 21, 15, 30, 24, 35, 33, 30, 35, 21, 28, 9, 37, 4, 45, 21, 43, 33, 33, 43, 15, 43, 5, 33]], ['#a6e8c2', [3, 21, 11, 4, 14, 10, 9, 21, 11, 32, 5, 33]], ['#a6e8c2', [15, 43, 24, 35, 33, 43]], ['#8fdcb2', [28, 9, 37, 4, 35, 11]],
    ['#157a4e', [11, 4, 20, 9, 14, 10]], ['#1c8a59', [15, 43, 5, 33, 15, 30, 24, 35]], ['#157a4e', [45, 21, 33, 30, 35, 21, 37, 4]]].map(([c, a]) => [c, a.reduce((o, v, i) => { if (i % 2) o[o.length - 1].push((v - 24) / 21); else o.push([(v - 24) / 21]); return o; }, [])]);
  function shoe(x, y, r, rot, a) {
    if (a <= 0.003 || r <= 0.3) return;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot || 0); g.scale(r, r); g.lineWidth = 0.6 / r; g.lineJoin = 'round'; for (const [c, p] of SHOE) pf(p, c); g.restore();
  }
  function shoeSlot(x, y, r) {           // トレーニングトークンの 入る 所
    g.save(); g.translate(x, y); g.scale(r, r); g.lineWidth = 2 / r; g.beginPath(); SHOE[0][1].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = '#e3f1e6'; g.fill(); g.strokeStyle = '#b7d8c1'; g.stroke(); g.restore();
  }
  function swapMark(t) {                 // 欄の「⇄」（押すと 入れ替わる しるし）
    const [x, y] = GAUGE.sw; g.save(); g.translate(x, y); g.fillStyle = '#e2a23b'; g.beginPath(); g.arc(0, 0, 18, 0, TAU); g.fill(); g.fillStyle = '#ffdc86'; g.beginPath(); g.arc(0, 0, 15.5, 0, TAU); g.fill();
    g.strokeStyle = '#4a2c08'; g.fillStyle = '#4a2c08'; g.lineWidth = 2.9; g.lineCap = 'round';
    for (const [yy, d] of [[-5, 1], [5, -1]]) { g.beginPath(); g.moveTo(-8 * d, yy); g.lineTo(5 * d, yy); g.stroke(); g.beginPath(); g.moveTo(10 * d, yy); g.lineTo(3.6 * d, yy - 4.8); g.lineTo(3.6 * d, yy + 4.8); g.closePath(); g.fill(); }
    g.restore();
  }
  const plusOn = (t, g) => S.fx.some(f => f.k === 'plusH' && f.g === g && t > f.t0 - 0.05 && t < f.t0 + f.dur);      // 「＋N」が 出て いる 間は「抽選まち」を 出さない（字が 重なる）
  function gaugeTrain(t) {               // トレーニングの 面
    const { x: gx, y: gy, w: gw, h: gh } = GAUGE, op = O.run.open(), im = O.run.icon(), L = S.lot && S.lot.k === 'tr' ? S.lot : null;
    panel(gx, gy, gw, gh, 24);
    const pulse = L ? 1 + 0.06 * Math.sin(TAU * 0.9 * (t - L.t0)) * (1 - sm((t - L.t0 - 2.2) / 0.6)) : 1;
    if (im) { const d = 92 * pulse; g.imageSmoothingQuality = 'high'; g.drawImage(im, gx + 62 - d / 2, gy + gh / 2 + 2 - d / 2, d, d); } else shoe(gx + 62, gy + gh / 2 + 4, 34 * pulse, 0, 1);
    label('トレーニング', gx + 128, gy + 36, 30, '#7a4520', null, 0, 'left');
    if (!op) { label('🔒', gx + gw - 42, gy + 36, 30, '#7a4520'); label(O.run.lockLine(), gx + 128, gy + 88, 24, '#8a6a48', null, 0, 'left'); return; }
    { const w = trWaiting() && S.trShow >= RULE.max && !plusOn(t, 'tr'); label(w ? `抽選まち ${S.trShow}/10` : `${S.trShow}/10`, gx + gw - 30, gy + 36, w ? 26 : 32, '#15804f', null, 0, 'right'); }
    const dr = S.trDrainT != null ? t - S.trDrainT : -1;
    for (let i = 0; i < RULE.max; i++) {
      const [x, y] = SLOT(i); shoeSlot(x, y, 17);
      if (i < S.trShow) {
        let a = 1, r = 17;
        if (dr >= 0) { const q = (dr - (RULE.max - 1 - i) * 0.07) / 0.25; a = 1 - sm(q); r = 17 * (1 + 0.3 * Math.sin(Math.PI * clamp(q, 0, 1))); }
        if (L && dr < 0) r = 17 * (1 + 0.1 * Math.sin(TAU * 0.9 * (t - L.t0) - i * 0.5));
        shoe(x, y, r, 0, a);
      }
    }
  }
  function drawGauge(t) {
    if (!O.run) { gaugeHeart(t); return; }
    const p = (t - S.gsT) / 0.34, side = p < 0.5 && S.gsFrom ? S.gsFrom : S.gs, k = p >= 1 ? 1 : Math.max(0.02, Math.abs(Math.cos(Math.PI * clamp(p, 0, 1)))), cx = GAUGE.x + GAUGE.w / 2;
    if (k < 1) { g.save(); g.translate(cx, 0); g.scale(k, 1); g.translate(-cx, 0); }
    if (side === 'tr') gaugeTrain(t); else gaugeHeart(t);
    swapMark(t);
    if (k < 1) g.restore();
  }
  // なかよしゲージ（左上）
  function gaugeHeart(t) {
    const gx = 26, gy = 34, gw = 600, gh = 126;
    panel(gx, gy, gw, gh, 24);
    const L = S.lot && S.lot.k !== 'tr' ? S.lot : null, pulse = L ? 1 + 0.06 * Math.sin(TAU * 0.9 * (t - L.t0)) * (1 - sm((t - L.t0 - 2.2) / 0.6)) : 1;
    heart(gx + 62, gy + gh / 2 + 4, 36 * pulse, -0.06, 1);
    label('仲良し', gx + 128, gy + 36, 32, '#7a4520', null, 0, 'left');
    { const w = lotWaiting() && S.heartShow >= RULE.max && !plusOn(t); label(w ? `抽選まち ${S.heartShow}/10` : `${S.heartShow}/10`, gx + gw - 30, gy + 36, w && O.run ? 26 : 32, '#c2456f', null, 0, 'right'); }      // 第4.159版：ハート 10こ・抽選は まだ（トークンが 20こ以上／20こを 切ったが PUSH などが まだ 出て いる）
    const dr = S.drainT != null ? t - S.drainT : -1;
    for (let i = 0; i < RULE.max; i++) {
      const [x, y] = SLOT(i); heartSlot(x, y, 17);
      if (i < S.heartShow) {
        let a = 1, r = 17;
        if (dr >= 0) { const q = (dr - (RULE.max - 1 - i) * 0.07) / 0.25; a = 1 - sm(q); r = 17 * (1 + 0.3 * Math.sin(Math.PI * clamp(q, 0, 1))); }
        if (L && dr < 0) r = 17 * (1 + 0.1 * Math.sin(TAU * 0.9 * (t - L.t0) - i * 0.5));
        heart(x, y, r, 0, a);
      }
    }
  }
  // 第4.323版：TCRun（脚質ボード・2つの ボタン）が 描く ときの 道具。g は いま 描いて いる 紙
  const DRAWH = { get g() { return g; }, label, panel, star, sm, clamp };
  function drawUI(t, noCool) {      // noCool（第4.259版）：7秒の 輪っかは 上の 紙に 描く（下の drawCools）
    drawGauge(t);
    if (O.run && S.fitK > 0.01) { g.save(); g.globalAlpha *= sm(S.fitK); O.run.drawFit(t, DRAWH); g.restore(); }
    // お世話の ストック（右上）
    const sx = W - 26 - 296, sy = 44, sw = 296, shh = 106; panel(sx, sy, sw, shh, 20);
    const bu = S.stockBump != null ? (t - S.stockBump) / 0.5 : 2, bs = bu < 1 ? 1 + 0.12 * Math.sin(Math.PI * bu) : 1;
    label('お世話', sx + 24, sy + 36, 28, '#7a4520', null, 0, 'left');
    g.save(); g.translate(sx + sw - 118, sy + 70); g.scale(bs, bs); label(String(Math.round(S.stockShow)), 0, 0, 50, '#3f7f3a', '#fff8ec', 6); g.restore();
    label('/' + (O.stockMax || RULE.stockMax), sx + sw - 54, sy + 76, 28, '#9a7a55');
    // 「−1」と 高確ゾーンの 札は お世話の 板の すぐ 下。アプリでは そこに 作戦会議の ボタン（板の すぐ 下：11/10 10:48 まさちゃん）が 上に のる ので
    //   「−1」は ボタンの 左（O.dropX）・高確ゾーンの 札は ボタンの 下（O.hiY）へ
    if (S.stockDrop != null) { const v = (t - S.stockDrop) / 1.2; if (v < 1) label('−1', O.dropX || sx + sw - 60, sy + shh + 26 + 30 * easeOut(v), 40, '#b0445f', '#fff8ec', 7); }
    if (S.high > 0) {                  // 高確ゾーン（のこり お世話 ○回）
      const hb = S.highBump != null ? (t - S.highBump) / 0.5 : 2, hs = hb < 1 ? 1 + 0.15 * Math.sin(Math.PI * hb) : 1;
      g.save(); g.translate(O.hiX || sx + sw / 2, O.hiY || sy + shh + 44); g.scale(hs, hs); panel(-130, -30, 260, 60, 14); label(`高確ゾーンあと${S.high}回`, 0, 2, 28, '#c2456f'); g.restore();
    }
    // 第4.168版（まさちゃん 2026/11/14 01:26「トレーニングセンターでも、合計ポイントが見えるようにする。一枚目の青四角のところに、合計ポイント設置して！」）：
    //   作戦会議の ボタン（見える 板 771〜1017 × 167〜240）の すぐ 下に 合計ポイントの 札（アプリが O.points で 数を わたす：上の 帯の「ポイント」と 同じ 合計）。
    //   数が かわると ぽんと 1回 ふくらむ（点めつ しない）。O.points が ない とき（見本）は 出さない。高確ゾーンの 札は この 所から ボタンの 左へ（O.hiX・O.hiY）
    if (O.points) {
      const v = O.points();
      if (v != null && isFinite(v)) {
        const P = PTG; if (S.ptShow !== v) { if (S.ptShow != null) S.ptBump = t; S.ptShow = v; }
        const pb = S.ptBump != null ? (t - S.ptBump) / 0.5 : 2, ps = pb < 1 ? 1 + 0.1 * Math.sin(Math.PI * pb) : 1;
        g.save(); g.translate(P.x + P.w / 2, P.y + P.h / 2); g.scale(ps, ps);
        panel(-P.w / 2, -P.h / 2, P.w, P.h, 14);
        label('ポイント', -P.w / 2 + 14, 2, 21, '#7a4520', null, 0, 'left');
        const txt = Math.round(v).toLocaleString('ja-JP'); let fs = 33; g.font = `900 ${fs}px ${FONT}`; const room = P.w - 14 - 88 - 30 - 12, tw = g.measureText(txt).width; if (tw > room) fs *= room / tw;
        label(txt, P.w / 2 - 36, 2, fs, '#b06a12', '#fff8ec', 5, 'right'); label('P', P.w / 2 - 12, 5, 22, '#b06a12', null, 0, 'right');
        g.restore();
      }
    }
    // 説明書の「？」（ゲージと お世話の あいだ）
    { const [hx, hy] = HELP, pq = S.press.help != null ? (t - S.press.help) / 0.35 : 9, ps = pq < 1 ? 1 - 0.1 * Math.sin(Math.PI * pq) : 1;
      g.save(); g.translate(hx, hy); g.scale(ps, ps); g.fillStyle = 'rgba(40,20,5,0.22)'; g.beginPath(); g.arc(3, 5, 40, 0, TAU); g.fill();
      g.fillStyle = '#fff8ec'; g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.fill(); g.strokeStyle = '#e5cfa8'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 38.5, 0, TAU); g.stroke();
      label('？', 0, 2, 44, '#8a5a2a'); g.restore(); }
    // 下の ボタン（絵は かり）。第4.159版：お世話の あとの PUSH が 出て いる 間は かくす（その 所に PUSH が 出る・押せない ボタンを 見せない）
    const pk = pushK(t); if (pk > 0.99) return;
    g.save(); g.globalAlpha *= 1 - pk;
    if (O.run && S.runK > 0.01) { g.save(); g.globalAlpha *= sm(S.runK); O.run.drawRun(t, DRAWH); g.restore(); }
    const items = [['pet', '撫でる'], ['feed', 'ご飯'], ['clean', 'お掃除'], ['call', '呼ぶ']];
    items.forEach(([k, txt]) => {
      const [x, y] = BTN[k], r = BTN_R, pq = S.press[k] != null ? (t - S.press[k]) / 0.35 : 9, ps = pq < 1 ? 1 - 0.1 * Math.sin(Math.PI * pq) : 1;
      g.save(); g.translate(x, y); g.scale(ps, ps); g.translate(-x, -y);
      g.fillStyle = 'rgba(40,20,5,0.22)'; g.beginPath(); g.arc(x + 4, y + 7, r, 0, TAU); g.fill();
      g.fillStyle = '#fff8ec'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#f6e8cf'; g.beginPath(); g.arc(x, y, r, 0.15 * Math.PI, 0.85 * Math.PI); g.fill();
      g.strokeStyle = '#e5cfa8'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r - 1.5, 0, TAU); g.stroke();
      if (k === 'pet') { handPath(); const [hx0, hy0, hx1, hy1] = HAND_BB, s_ = 34, r_ = -0.5, cx_ = (hx0 + hx1) / 2 * s_, cy_ = (hy0 + hy1) / 2 * s_;      // 手の 形の まん中を ボタンの まん中に（11/09 13:21 まさちゃん「撫でるの手を真ん中にして！」）
        hand(x - (Math.cos(r_) * cx_ - Math.sin(r_) * cy_), y - 4 - (Math.sin(r_) * cx_ + Math.cos(r_) * cy_), s_, r_, 1, 1, 1); }
      else if (k === 'feed') { const im_ = bucket && bucket.naturalWidth ? bucket : apple; if (im_ && im_.naturalWidth) { const w_ = 96, h_ = w_ * im_.naturalHeight / im_.naturalWidth; g.drawImage(im_, x - w_ / 2, y - 4 - h_ / 2, w_, h_); } }      // まさちゃんの バケツの 絵（11/09 13:21）
      else if (k === 'clean') { g.save(); g.translate(x, y); g.rotate(0.5); g.lineWidth = 0.8; pf([[-5, -50], [5, -50], [5, 8], [-5, 8]], '#c98d55'); pf([[-24, 8], [24, 8], [32, 42], [-32, 42]], '#f0c75e'); pf([[0, 8], [24, 8], [32, 42], [0, 42]], '#d9ad43'); g.lineWidth = 2; for (let q = -2; q <= 2; q++) line([q * 9, 14], [q * 12, 40], 'rgba(120,80,20,0.35)'); g.restore(); }
      else { g.save(); g.translate(x, y - 4); g.lineWidth = 0.8; pf([[-34, -26], [34, -26], [34, 18], [-6, 18], [-20, 34], [-18, 18], [-34, 18]], '#9fd0f0'); pf([[0, -26], [34, -26], [34, 18], [0, 18]], '#86c0e6'); label('♪', 0, -4, 40, '#ffffff'); g.restore(); }
      if (pq < 1.6) { const q = clamp(pq / 1.6, 0, 1); g.strokeStyle = `rgba(255,248,236,${0.75 * (1 - q)})`; g.lineWidth = 6; g.beginPath(); g.arc(x, y, r + 6 + 30 * easeOut(q), 0, TAU); g.stroke(); }
      g.restore();
      label(txt, x, y + r + 34, 30, '#fff8ea', 'rgba(60,35,15,0.85)', 7);
      // 撫でた あとの 7秒（輪っかが 減って いく）
      if (k === 'pet' && t < S.coolUntil && !noCool) coolRing(t, x, y, r, S.coolUntil, '#ff9cbc');
      if (k === 'clean' && S.phase === 'idle' && !S.demo) {          // おそうじ：片付ける ものが ない → 暗く して「あと N分」／ある → 赤い「！」（ゆっくり ふくらむ）
        if (!canClean()) {
          g.save(); g.fillStyle = 'rgba(60,40,25,0.45)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore();
          if (S.trashIn > 0) label(`あと${Math.ceil(S.trashIn / 60)}分`, x, y + 2, 34, '#ffffff', 'rgba(60,35,15,0.9)', 7);
        } else { const bs = 1 + 0.07 * Math.sin(tq(t, 7.5) * 2.2); g.save(); g.translate(x + 48, y - 48); g.scale(bs, bs); g.fillStyle = '#e5484d'; g.beginPath(); g.arc(0, 0, 19, 0, TAU); g.fill(); g.strokeStyle = '#fff8ec'; g.lineWidth = 4; g.stroke(); g.restore(); label('！', x + 48, y - 47, 28, '#ffffff'); }
      }
      if (k === 'call' && t < S.callCoolUntil && !noCool) coolRing(t, x, y, r, S.callCoolUntil, '#8fd0ff');      // 呼んだ あとの 7秒
      if (k === 'pet' && S.readyPop != null) { const q = (t - S.readyPop) / 0.6; if (q < 1) { g.save(); g.strokeStyle = `rgba(255,156,188,${0.7 * (1 - q)})`; g.lineWidth = 6; g.beginPath(); g.arc(x, y, r + 8 + 26 * easeOut(q), 0, TAU); g.stroke(); g.restore(); } }
    });
    // 第4.165版：5つめ「お世話トークン購入」（まさちゃんの 丸い 絵：下の 列の 1番 右）。ほかの ボタンと 同じ 大きさ・同じ 高さ・下に 名前。押すと 少し へこむ・PUSH の 間は いっしょに かくれる
    if (O.onBuy) {
      const B = BUYG, r = BTN_R, pq = S.press.buy != null ? (t - S.press.buy) / 0.35 : 9, ps = pq < 1 ? 1 - 0.1 * Math.sin(Math.PI * pq) : 1;
      g.save(); g.translate(B.x, B.y); g.scale(ps, ps);
      g.fillStyle = 'rgba(40,20,5,0.22)'; g.beginPath(); g.arc(4, 7, r, 0, TAU); g.fill();      // 影（ほかの ボタンと 同じ）
      if (buyIm && buyIm.naturalWidth) { const h_ = B.d * buyIm.naturalHeight / buyIm.naturalWidth; g.imageSmoothingQuality = 'high'; g.drawImage(buyIm, -B.d / 2, -h_ / 2, B.d, h_); }
      else {                             // 絵が 読めない：緑の 紙の 丸に ＋
        g.fillStyle = '#e9f6e4'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.strokeStyle = '#e2b33c'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, r - 3, 0, TAU); g.stroke();
        label('＋', 0, 2, 76, '#3f9f5a');
      }
      if (pq < 1.6) { const q = clamp(pq / 1.6, 0, 1); g.strokeStyle = `rgba(255,248,236,${0.75 * (1 - q)})`; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, r + 6 + 30 * easeOut(q), 0, TAU); g.stroke(); }
      g.restore();
      label(B.name, B.x, B.y + r + 34, 30, '#fff8ea', 'rgba(60,35,15,0.85)', 7);
    }
    g.restore();
  }
  // 7秒の 輪っか（撫でる：ピンク・呼ぶ：水色）と のこりの 秒（第4.259版：前は drawUI の 中に 2か所 同じ 形で 書いて いた。描く 命令は 前と 同じ）
  function coolRing(t, x, y, r, until, col) {
    const rem = (until - t) / RULE.cool;
    g.save(); g.fillStyle = 'rgba(60,40,25,0.45)'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * rem); g.closePath(); g.fill();
    g.strokeStyle = col; g.lineWidth = 8; g.beginPath(); g.arc(x, y, r + 8, -Math.PI / 2, -Math.PI / 2 + TAU * rem); g.stroke(); g.restore();
    label(String(Math.ceil(until - t)), x, y + 2, 54, '#ffffff', 'rgba(60,35,15,0.9)', 8);
  }
  // 上の 紙に 描く ときの 7秒の 輪っか（drawUI の ボタンと 同じ 場所・同じ こさ〈PUSH が 出る ときは うすく〉）
  function drawCools(t) {
    const pk = pushK(t); if (pk > 0.99) return;
    g.save(); g.globalAlpha *= 1 - pk;
    if (t < S.coolUntil) coolRing(t, BTN.pet[0], BTN.pet[1], BTN_R, S.coolUntil, '#ff9cbc');
    if (t < S.callCoolUntil) coolRing(t, BTN.call[0], BTN.call[1], BTN_R, S.callCoolUntil, '#8fd0ff');
    g.restore();
  }
  function drawFx(t) {
    S.fx = S.fx.filter(f => t - f.t0 < (f.dur || 3) + 1.5);
    const z = S.zoom.z;
    for (const f of S.fx) {
      const u = t - f.t0; if (u < 0) continue;
      if (f.k === 'mini') {            // なでた 所の 小さな ハート（体の 所から 画面の 上へ うかぶ）
        const d = 1.0; if (u > d) continue; const k = u / d, q = toS(f.w), s = Math.sqrt(z);
        heart(q[0] + f.dx * s * easeOut(k), q[1] - 70 * s * easeOut(k), f.r * s * backOut(k / 0.3), 0.12 * Math.sin(u * 6), 1 - sm((k - 0.6) / 0.4));
      } else if (f.k === 'fly') {       // なかよしハート：ぽんっと 出て ゲージへ とんで いく
        const d = f.dur, [tx, ty] = SLOT(f.i), k = u / d; if (k > 1) continue;
        const c = [lerp(f.x, tx, 0.5) + 120, Math.min(f.y, ty) - 160], e = easeIO(clamp((k - 0.25) / 0.75, 0, 1));
        const p = [(1 - e) * (1 - e) * f.x + 2 * (1 - e) * e * c[0] + e * e * tx, (1 - e) * (1 - e) * (f.y - 30) + 2 * (1 - e) * e * c[1] + e * e * ty];
        const r = k < 0.25 ? 34 * backOut(k / 0.25) : lerp(34, 17, e);
        (f.g === 'tr' ? shoe : heart)(p[0], p[1], f.g === 'tr' ? r * 1.25 : r, 0.2 * Math.sin(u * 9) * (1 - e), 1);
      } else if (f.k === 'pop') {      // ゲージに 入った：紙の つぶ
        const d = 0.6; if (u > d) continue;
        for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3, rr = 18 + 30 * easeOut(u / d); star(f.x + Math.cos(a) * rr, f.y + Math.sin(a) * rr, 7 * (1 - u / d), u * 3, 1 - sm((u / d - 0.5) / 0.5), i % 2 ? (S.gs === 'tr' && f.y < 200 ? '#8fdcb2' : '#ffb3cb') : '#f5d06a'); }
      } else if (f.k === 'tag') {      // 体の 所の 札（ズームに ついて 動く・大きさは 少しだけ ズームに 合わせる）
        const d = f.dur; if (u > d) continue; const q = toS(f.w), s = Math.sqrt(z), o = f.off || [0, -100], sz = f.size * Math.min(1.25, s);
        g.font = `700 ${sz}px ${FONT}`; const hw = (g.measureText(f.txt).width + sz * 1.0) / 2 + 14;      // 画面の はしで 切れない ように
        tag(clamp(q[0] + o[0] * s, hw, W - hw), Math.max(290, q[1] + o[1] * s - 26 * easeOut(u / d)), f.txt, sz, 1 - sm((u - d + 0.35) / 0.35), backOut(u / 0.28), f.rot, f.col);
      } else if (f.k === 'tagUI') {
        const d = f.dur; if (u > d) continue;
        tag(f.x, f.y - 26 * easeOut(u / d), f.txt, f.size, 1 - sm((u - d + 0.35) / 0.35), backOut(u / 0.28), 0);
      } else if (f.k === 'note') {     // ゲージの 下の お知らせ
        const d = f.dur; if (u > d) continue;
        tag(26 + 300, S.fitK > 0.3 ? O.run.noteY : 34 + 126 + 56, f.txt, 32, 1 - sm((u - d + 0.4) / 0.4), backOut(u / 0.28), 0, '#b0445f');
      } else if (f.k === 'bits') {     // ぷしゅっ：鼻から 紙の 小さな つぶ
        const d = 0.9; if (u > d) continue;
        const L = HO.last, zx = L ? L.V[0] * L.view.W : 1, zy = L ? -L.V[1] * L.view.H : 0, n = Math.hypot(zx, zy) || 1, fxv = zx / n, fyv = zy / n, q = toS(f.w), s = Math.sqrt(z);
        for (let i = 0; i < 7; i++) {
          const a = (hash(i * 5.1) - 0.5) * 1.3, vx = fxv * Math.cos(a) - fyv * Math.sin(a), vy = fxv * Math.sin(a) + fyv * Math.cos(a), sp = (70 + 70 * hash(i * 2.3)) * s;
          const x = q[0] + vx * sp * easeOut(u / d), y = q[1] + vy * sp * easeOut(u / d) + 30 * s * (u / d) * (u / d);
          g.save(); g.globalAlpha *= 1 - sm((u / d - 0.4) / 0.6); g.translate(x, y); g.rotate(u * 6 + i); g.scale(s, s); g.lineWidth = 0.6; pf([[-7, -5], [7, -5], [0, 7]], i % 2 ? '#ffffff' : '#f3e9d8'); g.restore();
        }
      } else if (f.k === 'burst') {    // ぴょん：ハートと 星が ふわっと 広がる
        const d = 1.9; if (u > d) continue; const p = toS(f.w), s = Math.sqrt(z);
        for (let i = 0; i < 12; i++) {
          const a = -Math.PI / 2 + (i - 5.5) * 0.24 + (hash(i) - 0.5) * 0.2, sp = (260 + 120 * hash(i * 3.3)) * s, k = easeOut(u / d);
          const x = p[0] + Math.cos(a) * sp * k, y = p[1] - 40 + Math.sin(a) * sp * k + 120 * (u / d) * (u / d), al = 1 - sm((u / d - 0.55) / 0.45);
          if (i % 3 === 2) star(x, y, 14 * s * backOut(u / 0.3), u * 2 + i, al); else heart(x, y, (i % 2 ? 18 : 24) * s * backOut(u / 0.3), 0.3 * Math.sin(u * 5 + i), al);
        }
      } else if (f.k === 'notes') {    // 呼ぶ：ボタンから 音符が ふわっと 馬の 方へ
        const d = 1.6; if (u > d) continue; const [bx, by] = BTN.call, tg = toS([BR.x, BR.y - 200]);
        for (let i = 0; i < 3; i++) {
          const v = clamp((u - i * 0.18) / (d - 0.4), 0, 1); if (v <= 0) continue; const e = easeOut(v);
          const x = lerp(bx, tg[0], e * 0.55) + 26 * Math.sin(v * 7 + i * 2), y = lerp(by - 70, tg[1], e * 0.55) - 30 * i;
          g.save(); g.globalAlpha *= 1 - sm((v - 0.6) / 0.4); label(i === 1 ? '♫' : '♪', x, y, 54 - i * 6, '#ffffff', 'rgba(60,110,160,0.85)', 7); g.restore();
        }
      } else if (f.k === 'unlock') {   // お世話 5回 解放！（ピロンと 同じ 紙の 札）
        const d = f.dur; if (u > d) continue; unlockTag(u, d, f.n);
      } else if (f.k === 'crumbs') {   // かけら（エサ・リンゴ・ニンジン）
        const d = 0.8; if (u > d) continue; const q = toS(f.w), s2 = Math.sqrt(z);
        for (let i = 0; i < 8; i++) { const an = -Math.PI / 2 + (hash(i * 2.3 + f.t0) - 0.5) * 2.6, sp = (60 + 70 * hash(i * 4.1)) * s2, x = q[0] + Math.cos(an) * sp * easeOut(u / d), y = q[1] + Math.sin(an) * sp * easeOut(u / d) + 90 * s2 * (u / d) * (u / d);
          g.save(); g.globalAlpha *= 1 - sm((u / d - 0.5) / 0.5); g.translate(x, y); g.rotate(u * 8 + i); g.scale(s2, s2); g.lineWidth = 0.6; pf([[-5, -4], [5, -4], [0, 5]], f.col[i % f.col.length]); g.restore(); }
      } else if (f.k === 'dust') {     // さっ（はいた ときの ほこり）
        const d = 0.7; if (u > d) continue; const q = toS(f.w), s2 = z;
        for (let i = 0; i < 6; i++) { const x = q[0] - (20 + 60 * hash(i * 1.9)) * s2 * easeOut(u / d), y = q[1] - (6 + 30 * hash(i * 3.7)) * s2 * easeOut(u / d), r = (10 + 10 * hash(i)) * s2 * (0.6 + 0.6 * u / d);
          g.save(); g.globalAlpha *= 0.35 * (1 - u / d); g.fillStyle = '#e8d2a8'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore(); }
      } else if (f.k === 'kira') {     // キラッ（きれいに なった：ゆっくり 1回）
        const d = 1.0; if (u > d) continue; const q = toS(f.w);
        for (let i = 0; i < 4; i++) { const v = (u - i * 0.12) / 0.7; if (v <= 0 || v >= 1) continue; star(q[0] + (hash(i * 5.1) - 0.5) * 140 * z, q[1] - (10 + 50 * hash(i * 2.2)) * z, 18 * z * Math.sin(Math.PI * v), v, 0.95, '#fff2bf'); }
      } else if (f.k === 'glint') {    // 金の ごはんの きらきら（第4.230版：金の エサは バケツの 口：glintW）
        const d = f.dur, w0 = S.feed && (S.feed.itemW || S.feed.glintW); if (u > d || !w0) continue; const q = toS(w0);
        for (let i = 0; i < 4; i++) { const v = ((u * 0.8 + i / 4) % 1); star(q[0] + (hash(i * 3.3) - 0.5) * 120 * z, q[1] + (hash(i * 7.1) - 0.5) * 120 * z, 12 * z * Math.sin(Math.PI * v), v * 2, 0.9 * (1 - sm((u - d + 0.4) / 0.4))); }
      } else if (f.k === 'luck') {     // 運がついた！ 高確ゾーン（お世話 5回）
        const d = f.dur; if (u > d) continue; const a = 1 - sm((u - d + 0.4) / 0.4), s2 = backOut(u / 0.3);
        g.save(); g.globalAlpha *= a; g.translate(W / 2, 640); g.scale(s2, s2);
        panel(-300, -110, 600, 220, 40); label('運がついた！', 0, -36, 70, '#f3b631', '#5b3412', 14); label('高確ゾーン（お世話 5回）', 0, 52, 40, '#c2456f', '#fff8ec', 8);
        g.restore();
        for (let i = 0; i < 6; i++) { const v = (u - i * 0.15) / 0.8; if (v > 0 && v < 1) star(W / 2 + (hash(i * 9.1) - 0.5) * 640, 640 + (hash(i * 4.4) - 0.5) * 260, 22 * Math.sin(Math.PI * v), v, a); }
      } else if (f.k === 'pointpop') {
        pointPop(f.v, u);
      } else if (f.k === 'rtcue') {    // ルーレット当選（キュインキュイーン）：画面の まん中に「ルーレット！」の 札と 星が 1回 ひろがる（このあと アプリが ルーレットを 出す）
        const d = f.dur; if (u > d) continue; const a = 1 - sm((u - d + 0.25) / 0.25);
        for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.2, rr = 150 + 190 * easeOut(u / 0.7); star(W / 2 + Math.cos(an) * rr * 1.15, 720 + Math.sin(an) * rr * 0.7, 20 * Math.sin(Math.PI * clamp(u / 0.8, 0, 1)), u * 2 + i, a, i % 2 ? '#fff2bf' : '#f5d06a'); }
        tag(W / 2, 720 - 20 * easeOut(u / d), f.txt || 'ルーレット！', f.txt ? 60 : 64, a, backOut(u / 0.28), -0.04, '#c2456f');
      } else if (f.k === 'plus') {
        const d = 1.6; if (u > d) continue;
        label(f.txt, W - 26 - 296 + 150, 44 + 140 + 30 - 40 * easeOut(u / d), 44, '#3f7f3a', '#fff8ec', 7);
      } else if (f.k === 'plusH') {    // 第4.319版：時間で たまった ハートの「＋3」（ゲージの 中：「仲良し」と 数の 間）
        const d = f.dur; if (u > d || O.run && S.gs !== (f.g || 'heart')) continue; const s = backOut(u / 0.3);      // 第4.323版：出て いる 面の ぶん だけ
        g.save(); g.globalAlpha *= 1 - sm((u - d + 0.4) / 0.4); g.translate(26 + 430, 34 + 36 - 4 * easeOut(u / d)); g.scale(s, s); label(f.txt, 0, 0, 38, f.g === 'tr' ? '#15804f' : '#c2456f', '#fff8ec', 6); g.restore();
      }
    }
  }
  function unlockTag(u, d, n) {        // n：足す トークンの 数（決めて いなければ 5）。0＝もう 上限 →「お世話トークンが 最大だよ！」（第4.159版）
    const PX = W / 2, PY = 640, a = 1 - sm((u - d + 0.35) / 0.35), rise = 40 * (1 - Math.pow(1 - clamp(u / 1.6, 0, 1), 2));
    const s = backOut(u / 0.3), rot = -0.07 * Math.exp(-u * 6) * Math.cos(u * 18);
    for (const [sx, sy, d0] of [[-250, -80, 0.12], [262, 70, 0.24], [-180, 96, 0.36]]) { const v = (u - d0) / 0.6; if (v > 0 && v < 1) star(PX + sx, PY - rise + sy, 24 * Math.sin(Math.PI * v), v * 1.2, a); }
    g.save(); g.globalAlpha *= a * sm(u / 0.12); g.translate(PX, PY + 20 * (1 - sm(u / 0.3)) - rise); g.rotate(rot); g.scale(s, s);
    const w = 560, h = 190, c = 40; g.lineWidth = 0.8;
    pf([[-w / 2 + 12, -h / 2 + 18], [w / 2 + 12, -h / 2 + 18], [w / 2 + 12, h / 2 + 18], [-w / 2 + 12, h / 2 + 18]], 'rgba(0,0,0,0.22)');
    pf([[-w / 2, -h / 2], [w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2, h / 2], [-w / 2, h / 2]], '#fff4d6');
    pf([[-w / 2, 0], [w / 2, 0], [w / 2, h / 2], [-w / 2, h / 2]], '#f7e6bf');
    pf([[w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2 - c, -h / 2 + c]], '#e2c78e');
    g.lineWidth = 2.5; line([-w / 2, 0], [w / 2, 0], 'rgba(160,110,50,0.3)');
    heart(-w / 2 + 96, 4, 58, -0.08, 1);
    if (n === 0) { label('お世話トークンが', 54, -30, 42, '#c2456f', '#5b3412', 10); label('最大だよ！', 54, 48, 56, '#fffaf0', '#5b3412', 12); }
    else { label('お世話 ' + (n == null ? RULE.unlock : n) + '回', 54, -30, 72, '#3f8f3a', '#5b3412', 14); label('解放！', 54, 48, 56, '#fffaf0', '#5b3412', 12); }
    g.restore();
  }

  async function init(o) {
    O = Object.assign({ cs: 1, tod: 'morning', stageNo: 5 }, o); HO = o.horse; BR = o.brain; rnd = o.rnd || Math.random;
    if (O.banTop) BAN_TOP = O.banTop;
    g = G0 = o.canvas.getContext('2d'); G1 = o.top ? o.top.getContext('2d') : null; S.on = true;      // G0＝本物の 紙（g は 描く 間 だけ 書きとめ役 REC に かわる：下の post）
    apple = new Image(); apple.src = AP('tc_items/tc_item_apple.webp'); try { await apple.decode(); } catch (e) { }
    bucket = new Image(); bucket.src = AP('tc_items/tc_item_bucket.webp'); try { await bucket.decode(); } catch (e) { }      // まさちゃんの エサの バケツの 絵（11/09 13:21：ごはんの ボタン）
    PROPG = null; appleG = null;      // 金の バケツ・エサ／リンゴ（第4.230版）：GL の 入れものが かわる ので 作り直す
    if (o.props !== false) PROPS = await loadProps();      // まさちゃんの 3D の バケツ・エサ（11/09 14:13）：なければ 紙の 絵の バケツ
    carrot = new Image(); carrot.src = AP('tc_items/tc_item_carrot.webp'); carrotG = new Image(); carrotG.src = AP('tc_items/tc_item_carrot_gold.webp');      // まさちゃんの ニンジンの 絵・それを 金に した 絵（11/09 11:27・11:28）
    try { await Promise.all([carrot.decode(), carrotG.decode()]); } catch (e) { }
    pushCap = new Image(); pushCap.src = AP('tc_push_cap.webp'); pushBase = new Image(); pushBase.src = AP('tc_push_base.webp');      // お世話の あとの PUSH（第4.159版：まさちゃんの 赤い ボタン）
    if (o.dropOk) { dpIcon = new Image(); dpIcon.src = AP('tc_dp_icon.webp'); }      // 第4.173版：お世話チャレンジの 入口の 絵（アプリ だけ）
    if (o.shootOk) { shIcon = new Image(); shIcon.src = AP('tc_sh_icon.webp'); }      // 第4.280版：射的抽選の 入口の 絵（アプリ だけ）
    try { await Promise.all([pushCap.decode(), pushBase.decode()]); } catch (e) { }
    if (O.onBuy) {                       // 第4.165版：下の 列に「お世話トークン購入」が 入る（お世話の 4つは 左へ）
      for (const k in BTN_X5) BTN[k][0] = BTN_X5[k];
      buyIm = new Image(); buyIm.src = AP('tc_icon_buy2.webp'); try { await buyIm.decode(); } catch (e) { }      // まさちゃんの 丸い 絵（kisekae/tc/buy_asset.py）。読めない とき（CI など）は 紙の 丸と 字
    }
    S.bulk = !!o.bulk;
    const bk = O.bg === 'divine' ? 'kamisama' : O.bg === 'abyss' ? 'maboroshi' : null;      // 神様馬・幻の馬の フィールド → 上に 降臨の バナー
    if (bk) await special(bk);
    for (const f of ['tc_poop1.webp', 'tc_poop2.webp', 'tc_poop3.webp']) { const im = new Image(); im.src = AP(f); try { await im.decode(); POOP.push(im); } catch (e) { } }
    try { await document.fonts.load(`700 40px ${FONT}`); } catch (e) { }
    if (o.demo && DEMOS[o.demo]) {
      const D = DEMOS[o.demo]; S.demo = D;
      S.heart = S.heartShow = D.heart || 0; S.greeted = !!D.greeted; S.stock = S.stockShow = D.stock != null ? D.stock : 3;      // 第4.320版：D.hearts＝この 見本で 出る ハートの 数（なければ 3）
      if (D.month) O.month = D.month;
      if (D.poop) { const [px, py, im, gold] = D.poop; BR.poops = [{ x: px, y: py, img: im, t0: -10, h0: 1.05, w: [0.3, 0.5, 0.42][im] * (HO.opt.stage || 1), gold: !!gold }]; }
      if (D.trash) BR.trash = D.trash.map(([x, y], i) => ({ x, y, sd: i, items: [0, 1, 2].map(j => ({ k: (i + j) % 4, dx: 0.2 * Math.cos(i + j * 2.1), dy: 0.2 * Math.sin(i + j * 2.1), r: i + j, w: 0.36, d: 0 })) }));
      if (D.front) {                   // はじめから 手前で ズーム して 撫でられる
        const cw = o.canvas.width, ch = o.canvas.height, k = cw / W; TCHorse.draw(HO, BR, 0, { W: cw, H: ch, k, ox: 0, oy: 0 });
        S.zoom = zoomFor(); S.mode = 'pet'; S.phase = 'pet'; BR.careHold = true; S.holdUntil = Infinity; S.marks.R = 0.35; S.marks.A = 0;
      }
    } else if (o.demo === 'free') {         // さわって ためす（ボタンも 押せる）
      const el = o.canvas; el.style.touchAction = 'none';
      const pos = e => { const r = el.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
      const hitBtn = q => Object.keys(BTN).find(k => Math.hypot(q[0] - BTN[k][0], q[1] - BTN[k][1]) < BTN_R + 10);
      el.addEventListener('pointerdown', e => { const q = pos(e), b = hitBtn(q); if (b === 'pet') return pressPet(S.lastT || 0); if (b === 'call') return pressCall(S.lastT || 0); const p = toW(q); el.setPointerCapture(e.pointerId); input('down', p[0], p[1], S.lastT || 0); });
      el.addEventListener('pointermove', e => { const p = toW(pos(e)); input('move', p[0], p[1], S.lastT || 0); });
      el.addEventListener('pointerup', e => { const p = toW(pos(e)); input('up', p[0], p[1], S.lastT || 0); });
    }
    window.__events = () => S.ev;
    window.__careDone = () => !!S.demoDone;
  }
  return { init, pre: (t, dt) => { if (S.lastT != null && t - S.lastT > 3) S.wakeT = t; S.lastT = t; pre(t, dt); }, post, input, pointer, press, pressPet, pressCall, get _hb() { return [HO, BR]; }, special, roulette, setHorse,
    trAuto: (n, t) => trAuto(t == null ? S.lastT || 0 : t, n), pressTrain, trWaiting, GAUGE, gaugeTo: side => gaugeTo(S.lastT || 0, side),      // 第4.323版：トレーニングトークン
    heartAuto: (n, t) => heartAuto(t == null ? S.lastT || 0 : t, n),      // 第4.319版：時間で たまった ハート（tc_app.js の frame から）
    dropUse, pushDone, BTN, BTN_R, BUYG, PTG, CHBACK, ASKG, CLEAN, GRAB, grabAt: (x, y) => (S.clean && S.clean.pan ? grabAt(S.lastT || 0, x, y) : null), PUSHG, pushPress, pushShow: t => { if (!pushLive() && S.stock >= 1) { S.push = { t0: t, n: 0, hitT: -9, hideT: null, lock: t + 0.1, res: null, modeT: -9, waitT: -9 }; ev(t, 'pushin'); } },      // pushShow：アプリを 開き直した とき（前の PUSH が まだ）
    // 第4.252版（まさちゃん 2026/11/30 08:50「抽選中は75回を超えても成長のテロップや演出は入れず、その抽選が終わったら出るようにして！(音付きで)」・08:51「馬の切り替わるタイミングも抽選のあとね！」）：
    //   lotFx＝抽選の 演出の 途中（ルーレット・チケット〈fxHold〉・PUSH の 結果の 札〈pointpop〉・キュインの 合図〈rtcue〉・抽選して すぐ 1.4秒〈lotT：PUSH・お世話チャレンジの 玉〉）。アプリは この 間 育てない・馬を 入れかえない
    //   cheer＝育った ときの きらきら（ハートと 星が ふわっと 広がる〈burst〉＋ キラッ〈kira〉：頭の 上）
    lotFx: () => { const t = S.lastT || 0; return !!S.fxHold || (S.lotT != null && t - S.lotT < 1.4) || S.fx.some(f => (f.k === 'pointpop' || f.k === 'rtcue') && t - f.t0 < (f.dur || 0) + 0.2); },
    cheer: () => { const t = S.lastT || 0, w = (HO && P('withers')) || (BR ? [BR.x, BR.y - 160] : [W / 2, H / 2]), q = (HO && P('poll')) || w; fx({ k: 'burst', t0: t, w: [w[0], w[1]] }); fx({ k: 'kira', t0: t + 0.15, w: [q[0], q[1] - 30] }); },
    view: () => S.zoom, get on() { return S.on; }, S, DEMOS, RULE, REC, REC2, ONE, get layers() { return !!G1; }, _topc: () => TOPC, vinfoRows, vinfoBox: () => { const im = BANNER; if (!S.ban || !S.vinfo || !im || !im.naturalWidth || !bannerVisible()) return null; return Object.assign(vinfoRect(), { banTop: BAN_TOP, banH: BAN_W * im.naturalHeight / im.naturalWidth, banW: BAN_W, gauge: [26, 34, 600, 126] }); } };
})();
