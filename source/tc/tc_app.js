// トレーニングセンター（App Store版）：馬の お世話・作戦会議（まさちゃん 2026/11/08〜11/09）
//   index.html の 中の tc_launch.js が 右上（第4.138版：上の 帯の すぐ 下）に 丸い ボタンを 出す → 押すと この ファイル（tc_bundle.js）を 読んで TCApp.open()
//   ・上の 帯：「← もどる」・作戦会議（横長の ボタン）・音
//   ・フィールド（tc_field.js：時間帯・幻の馬／神様馬）＋ 馬（tc_horse.js）＋ お世話の 紙の 絵（tc_care.js）＋ 説明書（tc_guide.js）
//   ・当たり：ポイント（台帳の もらったP）・ルーレット／チケット（tc_fx.js）
//   ・保存：localStorage 'tengel.tc'（この 端末の 中だけ）
const TCApp = (() => {
  const W = 1052, H = 1657;
  const SK = 'tengel.tc';
  const COLORS = ['brown', 'madara', 'black', 'white', 'hada'];
  const COLOR_JA = { brown: 'ブラウン', madara: 'まだら', black: 'ブラック', white: 'ホワイト', hada: '肌色' };
  // お世話トークン：5分ごとに 5つ・最大 25（第4.165版・まさちゃん 11/13 11:46「お世話トークンに5分で5個追加に変更」＝10分 → 5分。
  //   第4.159版：11/12 10:37「お世話の最大トークン25回にして！」・12:48「お世話トークンは25がMAXで、5分経つと5つずつ増えるようにね！」
  //   → 14:50「お世話トークンに関して、10分で５つトークンが追加にして！」＝5分 → 10分。その 前は 10分ごとに 1つ・最大 20）
  //   第4.230版（まさちゃん 2026/11/27 00:29「お世話トークン5分に５つから8分に５つに変更して！」）：5分 → 8分ごとに 5つ（最大 25 は そのまま。数えはじめ・時計の 番人は 前と 同じ）
  const TOKEN_MIN = 8, TOKEN_STEP = 5, TOKEN_MAX = 25;
  const TICK = 120;                                   // 2分ごとの チャンス（秒・開いて いる 間）：高確ゾーン・うんち（第4.144版から 幻の馬・神様馬の 抽選は しない）
  // 第4.144版（馬の リセットの きまり：11/10 18:04 まさちゃん「馬のリセットは5分に切り替えよう！…トレーニングセンターで最低5回お世話をした段階でリセットタイマーが作動して(お世話をしてる間はリセットなし)5分経ったらリセット。
  //   …トレーニングセンターを開きっぱなしでもお世話の操作をしない限りは馬は変わらないでいて！ただ、幻の馬と神様馬は…トレーニングセンターを開いてから30分経過すると切り替わる仕組みにして！」
  //   ・18:13「幻の馬と神様馬も最低5回お世話完了後はリセットタイマー作動で5分でリセットね！」）：
  //   ・馬が かわる 抽選（幻の馬 1/245・神様馬 1/399・それ 以外は いつもの 馬）は「リセット」の とき だけ。前は 2分ごとに（ひらいて いる だけで）ひいて いた
  //   ・リセット＝お世話（ごはん・おそうじ）を 5回 した あと（5回めが おわった とき）に タイマーが 動いて、5分 たったら。お世話の 途中・当たりの 演出の 途中・作戦会議や 説明書を ひらいて いる 間は 待つ
  //   ・幻の馬・神様馬は、それに 加えて 来てから 30分（タイムリミット）でも 帰る（→ いつもの 馬）。どちらか 早い 方
  //   ・時間は「もどらない 時計」（tnow）と、ひらいて いる 間に たった 秒（el）の どちらか 早い 方で 数える（時計を もどしても 止まらない）
  const RESET_CARES = 5, RESET_MIN = 5;               // 馬の リセット：お世話 5回 → タイマー 5分
  const VISIT_MIN = 30;                               // 幻の馬・神様馬の タイムリミット（来てから・分）
  // 第4.168版（まさちゃん 2026/11/14 01:26「神様馬と幻の馬の抽選について 幻の馬は、抽選最大10回まで 神様馬は、抽選最大5回まで」）：
  //   幻の馬・神様馬が いる 間の 抽選（お世話の あとの PUSH：1回 押す＝1回）は この 回数 まで。つかい切ると、その 当たりを わたし おわって から 帰る（＝馬の リセット：次の 馬の 抽選）。
  //   ・回数は 来てからの PUSH の 回数（st.rs.n：startVisit で 0 に もどる）。「まとめて 使う」でも 上限で PUSH は 消える（tc_care.js の O.drawLeft）
  //   ・お世話 5回の あと 5分（リセット）・来てから 30分（タイムリミット）は そのまま ＝ どれか 早い もので 帰る。神様馬は 上限が 5回 なので、5回めの 抽選で 帰る
  const VISIT_DRAWS = { maboroshi: 10, kamisama: 5 };
  const CAP_WAIT = 2.6;                               // 上限の 抽選の 結果（ポイントの 札は 2秒）を 見せて から 帰る（秒）
  // ゴミ（第4.152版：11/11 10:13 まさちゃん「お掃除は、15分に一回、ゴミがフィールドに散乱する仕組みにして！片付けられない限りは、新しいゴミが出ないようにして！」「ゴミは落ちる場所は5箇所、ランダムに出現するように！」）
  //   片付けて から TRASH_MIN 分 たつと、フィールドの TRASH_N か所に 散らばる（閉じて いる 間も 時間は 進む：もどらない 時計 tnow）。片付ける まで 次は 出ない
  const TRASH_MIN = 15, TRASH_N = 5, TRASH_W = [0.33, 0.38, 0.54, 0.52];      // TRASH_W：絵の 幅（リンゴの 芯・かじった ニンジン・枯れ葉・色の 葉っぱ。体の 高さ 1 の 馬＝1）
  const HIGH_N = 5, HIGH_X = 4;                       // 高確ゾーン：お世話 5回・当たりやすさ ×4 ※仮
  const P_POOP = 1 / 7, P_GOLD = 1 / 20, P_HIGH = 1 / 50, P_MAB = 1 / 245, P_KAMI = 1 / 399;
  // 第4.165版（まさちゃん 2026/11/13 12:51「トレーニングセンターの抽選に ・ポイントの特化ゾーンを作る (レバーを押し込め！で、60%で上乗せ) 1回の抽選の1/699で入る
  //   スタート1000P MAX25000P … ・ゾーン1回の平均獲得、約4000P ・MAXまでに必要な成功回数、12回連続上乗せ」）：ポイント特化ゾーン
  //   ・入るのは 抽選 1回ごとに 1/699（いつもの 馬・幻の馬・神様馬の どの 表でも。高確ゾーンの 間は ほかの 当たりと 同じ ×4）
  //   ・スタート 1,000P → レバーを 押しこむ たびに 60% で ＋2,000P 上乗せ・失敗（40%）で おわり → それまでの 合計を GET。12回 つづけて 上乗せ ＝ 1,000 ＋ 2,000×12 ＝ 25,000P（MAX）で おわり
  //   ・平均＝1,000 ＋ 2,000 ×（0.6 ＋ 0.6² ＋ … ＋ 0.6¹²）＝ 約3,993P（≒4,000P）。MAX まで 行くのは 0.6¹² ＝ 約0.22%
  //   ・何回 上乗せ できるかは 抽選の ときに 決めて 保存（lottery）：演出の 途中で アプリを 閉じても、次に 開いた ときに 合計を わたす（st.pend）
  //   ・この 分、抽選 1回の 平均は 約57.8P → 約63.5P（＋約5.7P）・何か 当たる のは 約17.0% → 約17.1%
  //   第4.230版（まさちゃん 2026/11/27 00:13「この赤四角の中、当選確率それぞれ100増やして！少し当たりにくくして！」）：入るのは 1/699 → 1/799（幻の馬・神様馬の 表も 同じ）
  //   第4.236版（まさちゃん 2026/11/28 10:28「その下のチケット扉と特化ゾーンは70ずつ増やして！」）：1/799 → 1/869（幻の馬・神様馬の 表も 同じ）
  //   第4.272版（まさちゃん 2026/12/07 01:47「赤四角の中の当選確率それぞれ100増やして」）：1/869 → 1/969
  //   第4.280版（まさちゃん 2026/12/12 08:24「ルーレット以降の確率あと100倍ずつ増やして当たりにくくして！ 高確ゾーンと神様馬ゾーンと幻の馬ゾーンの時の確率は変えないで！」・
  //     答え「分母を＋100ずつ」「ルーレット・チケット・特化ゾーン」）：いつもの 表だけ 1/969 → 1/1069（d）。高確ゾーン・幻の馬・神様馬の 間は 1/969 の まま（d0）
  const ZONE = { d: 1069, d0: 969, start: 1000, add: 2000, rate: 0.6, max: 12 };
  const zoneV = n => ZONE.start + ZONE.add * Math.max(0, Math.min(ZONE.max, Math.round(+n) || 0));      // n回 上乗せ した ときの 合計
  const zoneRoll = () => { let n = 0; while (n < ZONE.max && Math.random() < ZONE.rate) n++; return n; };
  // 第4.175版（まさちゃん 2026/11/15 13:56「トレーニングセンターに激馬熱馬当選を追加　1/299999 … パチンコ抽選 ボタン抽選 1/299999 40000P」）：激馬熱馬
  //   ・抽選 1回ごとに 1/299999（PUSH でも お世話チャレンジの 玉でも・いつもの 馬・幻の馬・神様馬の どの 表でも。高確ゾーンの 間は ほかの 当たりと 同じ ×4）→ 40,000P
  //   ・演出は tc_fx.js の geki（PUSH：赤と 金の プチュン → 真っ暗 → 天国の 動画〈3D の 40000P〉→ テデーンと「40000P獲得」／お世話チャレンジ：馬バレが プチュン → 激馬熱馬の 絵 →
  //     「保留結果を見る」で 天国の 動画から）。ポイントは 演出が おわった とき（途中で 閉じても：st.pend・st.dp.holds）に わたす（ルーレット・特化ゾーンと 同じ）
  //   ・この 分、抽選 1回の 平均は ＋約0.13P（40,000 ÷ 299,999）
  const GEKI = { d: 299999, v: 40000 };
  const PRIZES = [                                    // お世話（ごはん・おそうじ）の 抽選：まれな 方から
    [1 / GEKI.d, { k: 'gk' }],
    [1 / ZONE.d, { k: 'zn' }],
    // 第4.142版（11/10 17:20 まさちゃん「仕組みは今のままでいい！ただノーマルのルーレット抽選、幻の馬ルーレット当選と神様馬ルーレット抽選の確率だけ変えたい！」）：
    //   ルーレット 800P か 1600P 1/1000 → 1/125・1600P か 3200P 1/2000 → 1/245・3200P か 6400P 1/3600 → 1/399・チケット 1/2400 → 1/600（ポイントの 当たり 6つは そのまま）。
    //   何か 当たる のは 1回 約20.2% → 約21.6%・平均は 1回 約17.0P → 約58.6P。高確ゾーン（×4）でも 合わせて 約87%（1 を こえない：こえると まれな 当たりが 4倍に ならない）
    // 第4.230版（まさちゃん 2026/11/27 00:13「この赤四角の中、当選確率それぞれ100増やして！少し当たりにくくして！」：説明書の 表の ルーレット 3つ・チケット・ポイント特化ゾーン）：
    //   分母を ＋100 ＝ ルーレット 800P か 1600P 1/125 → 1/225・1600P か 3200P 1/245 → 1/345・3200P か 6400P 1/399 → 1/499・チケット 1/600 → 1/700（ポイント特化ゾーン 1/699 → 1/799：上の ZONE）。
    //   幻の馬・神様馬が やって くる 確率（P_MAB 1/245・P_KAMI 1/399：リセットの とき）は べつの もの ＝ そのまま。ポイントの 当たり 6つ・激馬熱馬も そのまま。
    //   何か 当たる のは 1回 約17.1% → 約16.6%・平均は 1回 約63.7P → 約50.8P。高確ゾーン（×4）でも 合わせて 約66%（1 を こえない）
    // 第4.236版（まさちゃん 2026/11/28 10:28「赤丸のルーレットの確率あと50ずつ増やして当たりにくくできる？ その下のチケット扉と特化ゾーンは70ずつ増やして！」：説明書の 表）：
    //   ルーレット 分母 ＋50 ＝ 800P か 1600P 1/225 → 1/275・1600P か 3200P 1/345 → 1/395・3200P か 6400P 1/499 → 1/549／チケット ＋70 ＝ 1/700 → 1/770（ポイント特化ゾーン 1/799 → 1/869：上の ZONE）。
    //   幻の馬・神様馬が やって くる 確率（P_MAB・P_KAMI）・幻の馬・神様馬が いる 間の ルーレット・ポイントの 当たり 6つ・激馬熱馬は そのまま。
    //   何か 当たる のは 1回 約16.6% → 約16.4%・平均は 1回 約50.8P → 約46.2P。高確ゾーン（×4）でも 合わせて 約65.7%（1 を こえない）
    // 第4.272版（まさちゃん 2026/12/07 01:47「あと、一枚目の赤四角の中の当選確率それぞれ100増やして、当たりにくくして！」：説明書の 表の 赤い 四角）：
    //   分母を ＋100 ＝ ルーレット 800Pか1600P 1/275 → 1/375・1600Pか3200P 1/395 → 1/495・3200Pか6400P 1/549 → 1/649／チケット 1/770 → 1/870（ポイント特化ゾーン 1/869 → 1/969：上の ZONE）。
    //   幻の馬・神様馬が やって くる 確率（P_MAB・P_KAMI）・幻の馬・神様馬が いる 間の ルーレット・ポイントの 当たり 6つ・激馬熱馬は そのまま。
    //   何か 当たる のは 1回 約16.4% → 約16.2%（お世話チャレンジの 玉も 同じ 表）
    // 第4.280版（まさちゃん 2026/12/12 08:24「ルーレット以降の確率あと100倍ずつ増やして当たりにくくして！」・答え「分母を＋100ずつ」「ルーレット・チケット・特化ゾーン」）：
    //   ルーレット 800Pか1600P 1/375 → 1/475・1600Pか3200P 1/495 → 1/595・3200Pか6400P 1/649 → 1/749／チケット 1/870 → 1/970（ポイント特化ゾーン 1/969 → 1/1069：上の ZONE）。
    //   「高確ゾーンと神様馬ゾーンと幻の馬ゾーンの時の確率は変えないで！」→ 高確ゾーンの 間は 前の 表（PRIZES_HIGH）×4・幻の馬・神様馬の 表（PRIZES_VISIT）は そのまま。
    //   ＋ バトルコイン増幅チケット（08:24「トレーニングセンターの抽選の壁紙チケットとバトルコイン増幅チケットの2種類にして！」・08:28「1/669にして！」・答え「50%50%」）：
    //   いつもの 表だけ 1/669 → ×2 か ×5（半分ずつ・prep で 決める）を 1枚（ctix.js の TengelCTix）。高確ゾーン・幻の馬・神様馬の 表には 入れない（確率を かえない）
    [1 / 970, { k: 'tk' }], [1 / 749, { k: 'rt', tier: 'kamisama' }], [1 / 669, { k: 'ct' }], [1 / 595, { k: 'rt', tier: 'maboroshi' }], [1 / 475, { k: 'rt', tier: 'normal' }],
    // 第4.165版（11/13 11:46 まさちゃん「お世話でポイントGET 確率少し変える(ここだけ) 1/15で10P 1/25で20P 1/55で50P 1/95で100P」）：
    //   10P 1/10 → 1/15・20P 1/20 → 1/25・50P 1/50 → 1/55・100P 1/85 → 1/95（200P・300P・ルーレット・チケットは そのまま）。
    //   何か 当たる のは 1回 約21.6% → 約17.0%・平均は 1回 約58.6P → 約57.8P。高確ゾーン（×4）でも 合わせて 約68%（1 を こえない）
    [1 / 121, { k: 'pt', v: 300 }], [1 / 99, { k: 'pt', v: 200 }], [1 / 95, { k: 'pt', v: 100 }],
    // 第4.140版（11/10 14:14 まさちゃん「足す：10P 1/10・20P 1/20・50P 1/50 これだけ足して！」）：小さい 当たり（ほかは そのまま）。第4.165版で 1/15・1/25・1/55 に
    [1 / 55, { k: 'pt', v: 50 }], [1 / 25, { k: 'pt', v: 20 }], [1 / 15, { k: 'pt', v: 10 }]];
  // 第4.280版：高確ゾーンの 間の 表＝前（第4.272版）の いつもの 表の まま（ルーレット 1/375・1/495・1/649・チケット 1/870・特化ゾーン 1/969・コイン増幅チケットは なし）×4
  const PRIZES_HIGH = [[1 / GEKI.d, { k: 'gk' }], [1 / ZONE.d0, { k: 'zn' }],
    [1 / 870, { k: 'tk' }], [1 / 649, { k: 'rt', tier: 'kamisama' }], [1 / 495, { k: 'rt', tier: 'maboroshi' }], [1 / 375, { k: 'rt', tier: 'normal' }]]
    .concat(PRIZES.filter(([, z]) => z.k === 'pt'));
  const RT = { normal: [800, 1600], maboroshi: [1600, 3200], kamisama: [3200, 6400] };
  // 幻の馬・神様馬が いる 間の お世話の 抽選（11/09 14:22・14:26 まさちゃん：この表だけ・ルーレットの 絵は その馬の もの）
  //   第4.142版（同じ 17:20 の 指定）：幻の馬 1/300・1/500・1/1000 → 1/15・1/30・1/60／神様馬 1/85・1/99・1/121 → 1/8・1/16・1/32。
  //   何か 当たる のは 幻の馬 約11.7%（平均 1回 240P）・神様馬 約21.9%（平均 1回 約1,313P）。高確ゾーン（×4）でも 約46.7%・87.5%（1 を こえない）
  const PRIZES_VISIT = {
    maboroshi: [[1 / GEKI.d, { k: 'gk' }], [1 / ZONE.d0, { k: 'zn' }], [1 / 60, { k: 'rt', tier: 'maboroshi', v: [3200, 6400] }], [1 / 30, { k: 'rt', tier: 'maboroshi', v: [1600, 3200] }], [1 / 15, { k: 'rt', tier: 'maboroshi', v: [800, 1600] }]],
    kamisama: [[1 / GEKI.d, { k: 'gk' }], [1 / ZONE.d0, { k: 'zn' }], [1 / 32, { k: 'rt', tier: 'kamisama', v: [10000, 20000] }], [1 / 16, { k: 'rt', tier: 'kamisama', v: [5000, 10000] }], [1 / 8, { k: 'rt', tier: 'kamisama', v: [2000, 4000] }]] };
  const AP = p => String(p).split('/').pop();         // アプリ：Resources に 名前だけ
  window.TC_ASSET = AP;

  // ---------- 保存 ----------
  // 第4.211版（抜け穴を ふさぐ）：時間で たまる もの（お世話トークン・ゴミ・馬の リセットの タイマー・幻の馬／神様馬の タイムリミット）の 時刻は、時計の 番人（clock_guard.js の TengelClock.now：
  //   iPhone の 日付と 時刻を 設定で かえても かわらない 本当の 時刻）で 見る。番人が いない とき（テストの にせもの・前の 版の アプリ）は iPhone の 時計の まま
  const wallNow = () => { try { const c = window.TengelClock; if (c && typeof c.now === 'function') { const t = +c.now(); if (isFinite(t) && t > 0) return t; } } catch (e) { /* なし */ } return Date.now(); };
  const DEF = () => ({ v: 1, color: 0, cares: 0, total: 0, stock: 5, stockAt: wallNow(), heart: 0, high: 0, hauto: wallNow(), tickets: 0, fav: null, poops: [], trash: [], trashAt: 0, visit: null, rs: { n: 0, at: 0, el: 0 }, snd: true, gen: 1, bulk: false, push: false, buy: null, dp: null, farm: '', lv: 0, hn: '', gv: GV,
    run: TCRun.fresh(), tr: 0, trAt: wallNow(), last: '', race: null, rw: { n: 0, win: 0, pts: 0 } });      // 第4.323版：run＝いまの 馬の 脚質・達成・出走権（tc_run.js の fresh）・tr／trAt＝トレーニングトークンと 数えはじめ・last＝いちばん 新しく えらんだ お世話・race＝出走の 途中（出走権を 使って まだ 終わって いない）・rw＝これまでの レースの 数・1着・ポイント（ぜんぶの 馬）　      // bulk＝トークンを まとめて 使う（PUSH の 横の スイッチ）・push＝お世話の あとの PUSH が まだ 出て いる（第4.159版）・rs＝馬の リセット（n：前の リセットからの お世話の 回数・at：タイマーが 動いた 時刻（0＝まだ）・el：それから ひらいて いた 秒）・buy＝お世話トークンの 買い物の しるし { id, n }（第4.165版：台帳に 入れる 前に 書いて、トークンを わたしたら 消す）
  // 第4.330版：馬バトル（tc_duel.js）。tk＝お世話トークン5個チケットの 枚数・win／lose＝これまでの 勝ち負け・pend＝すぐ 対戦の 途中｛mid, g, win｝（レース中に 閉じても 次に 開いた ときに 結果を 聞いて わたす）・got＝ごほうびを わたした 試合（同じ 試合は 1回 だけ）
  function hbClean(h) {
    h = h && typeof h === 'object' ? h : {}; const n = v => Math.max(0, Math.min(99999, Math.round(+v || 0))), p = h.pend;
    return { tk: Math.min(999, n(h.tk)), win: n(h.win), lose: n(h.lose), pend: p && /^[A-Za-z0-9]{12,40}$/.test(String(p.mid)) && p.g > 0 ? { mid: String(p.mid), g: Math.round(+p.g), win: typeof p.win === 'boolean' ? p.win : null } : null, got: (Array.isArray(h.got) ? h.got : []).filter(x => typeof x === 'string').slice(-60) };
  }
  let st = null, dirty = false, saveAt = 0;
  function load() {
    let raw = null;
    try { const s = JSON.parse(localStorage.getItem(SK) || 'null'); raw = s && s.v === 1 ? s : null; st = Object.assign(DEF(), raw || {}); } catch (e) { st = DEF(); }
    if (!raw) raw = { lv: 0 };      // はじめて（保存が ない・読めない）：1.5倍に しない
    const r = st.rs; st.rs = r && typeof r === 'object' ? { n: Math.max(0, Math.round(+r.n || 0)), at: Math.max(0, +r.at || 0), el: Math.max(0, +r.el || 0) } : { n: 0, at: 0, el: 0 };
    st.trash = (Array.isArray(st.trash) ? st.trash : []).filter(q => q && isFinite(q.x) && isFinite(q.y)).slice(0, 8).map(q => ({ x: Math.round(q.x), y: Math.round(q.y), sd: (+q.sd || 0) >>> 0 }));
    st.trashAt = Math.max(0, +st.trashAt || 0);
    delete st.heartAt;      // 第4.320版：撫でるの ハートの「3分に 1回」を なくした（第4.264〜4.319版の 保存に のこって いる 時刻）
    if (!(+st.hauto > 0)) st.hauto = wallNow(); else st.hauto = +st.hauto;      // 第4.319版：時間で たまる ハートの 数えはじめ（ミリ秒）。前の 版の 保存（ない）は いまから
    st.farm = farmClean(st.farm);
    // 第4.252・4.321・4.322版：育つ 回数の 決まりが かわった とき、前の 版の 回数は 今の 段と「次の 段まで 何割か」を そのまま 新しい 回数に うつす（growMove：小さく ならない・1回だけ＝st.gv）
    if (!('lv' in (raw || {}))) { st.cares = growMove(Math.min(299, +st.cares || 0), 0); st.lv = lvOf(st.cares); st.gv = GV; dirty = true; }      // 第4.251版まで（50回ごと・300回で 次の 子）
    else if (raw.gv !== GV && raw.v === 1) { st.cares = growMove(st.cares, raw.gv === 2 ? 2 : 1); st.gv = GV; dirty = true; }
    st.cares = Math.max(0, Math.round(+st.cares || 0)); st.lv = Math.max(0, Math.min(lvOf(st.cares), Math.round(+st.lv || 0)));
    st.hn = hnClean(st.hn);
    // 第4.323版：脚質・トレーニング・レース（前の 版の 保存には ない → はじめの 形）
    st.run = TCRun.clean(st.run, st.cares); st.tr = Math.max(0, Math.min(10, Math.round(+st.tr || 0))); if (!(+st.trAt > 0)) st.trAt = wallNow(); else st.trAt = +st.trAt;
    st.last = st.last in TCRun.KIND ? st.last : ''; if (!TCRun.good(st.race)) st.race = null;
    st.hb = hbClean(st.hb);
    { const w = st.rw && typeof st.rw === 'object' ? st.rw : {}; st.rw = { n: Math.max(0, Math.round(+w.n || 0)), win: Math.max(0, Math.round(+w.win || 0)), pts: Math.max(0, Math.round(+w.pts || 0)) }; }
  }
  function save() { dirty = false; try { localStorage.setItem(SK, JSON.stringify(st)); } catch (e) { } }
  const touch = () => { dirty = true; };
  // ---------- 牧場の 看板（第4.234版・まさちゃん 2026/11/28 02:59「トレーニングセンターの牧場の名前をユーザーが決められるようにできる？一枚目の黄四角のところに、
  //   二枚目みたいに、看板置いて！三枚目が看板のモデル！ユーザーが名前打ち込んで決められるようにして！」）----------
  //   フィールドの すぐ 上の 帯（.tcwr の 中・フィールドの 外）に 木の 看板（まさちゃんの 絵 tc_sign.webp：kisekae/tc/sign_asset.py）と 牧場の 名前（字で 書く）。
  //   名前は st.farm（空なら FARM_DEF＝はじめの 名前）。看板を 押すと 名前を 打ちこむ 窓（FARM_MAX 文字 まで・「テンゲル牧場」に もどせる）：
  //   窓は 画面の 中の 窓（#tcnmd：nameDialog）。第4.235版〜第4.236版は アプリの 中だけ iOS の 窓（UIAlertController）に して いたが、第4.237版で もどした：
  //   iPadOS 27 の Swift Playgrounds で 動かした アプリは、iOS の 窓でも キーボードが 出ない（Apple の 不具合）。第4.237版〜第4.241版は キーボードが 出ない ときに
  //   アプリの 中の かなキーボード（kanapad.js）を 出して いたが、第4.242版で なくした（まさちゃん 2026/11/29 00:03「牧場の名前普通に打てるからキーボード消して！」：
  //   TestFlight・App Store から 入れた アプリでは iPhone の キーボードで 打てる）。欄は ふつうの 文字の 欄（data-kana なし）・⌨️ ボタンと 注意の 字も なし。
  //   名前は この 端末の 中 だけ（トレーニングセンターの ほかの データと 同じ localStorage）。字は 端末の 明朝（打ちこんだ どの 漢字も 出る：しぼった 字では ない）。
  //   長い 名前は 字を 小さく して 板の 中に おさめる（fitName）。帯が たりない 画面（iPhone SE など）は フィールドを 少し 小さく する（layout）
  const FARM_DEF = 'テンゲル牧場', FARM_MAX = 12;
  const SIGN = { ar: 2036 / 334, max: 280, vw: 0.7, pad: 6, fs: 0.56 };      // 看板の 絵の よこ÷たて（sign_asset.py の CROP）・いちばん 大きい 幅（pt）・画面の 幅に 対する 割合・帯の すきま・字の 大きさ（看板の 高さに 対して）
  function farmClean(v, cut, max) {
    let t = String(v == null ? '' : v); max = max || FARM_MAX;
    try { t = t.normalize('NFC'); } catch (e) { /* なし */ }
    t = t.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069\ufeff]/g, '').replace(/\s+/g, ' ').trim();      // 見えない 字・向きを かえる 字・改行は 入れない
    if (cut !== false) { const a = Array.from(t); if (a.length > max) t = a.slice(0, max).join('').trim(); }
    return t;
  }
  const farmName = () => (st && st.farm) || FARM_DEF;
  // 第4.252版（まさちゃん 2026/11/30 08:50「トレーニングセンターの馬に名前を付けれるようにしたくて、できれば馬の頭の上に名前が常に表示されるようにしたい…名前は、タップしたら
  //   牧場の名前を決める時と同じようにキーボードが出てきて変更できる。初期の名前はテンゲルのお馬さん、馬が切り替わるごとに名前はリセットして！神様馬と幻の馬は、神様馬、幻の馬、に
  //   変わる様にしてね！・呼ぶ ・撫でる ・お世話 ・抽選時など操作中は変更できなくして！」）：
  //   ・名前＝st.hn（空なら HN_DEF）。HN_MAX 文字まで（牧場の 名前と 同じ 12文字）。窓は 牧場の 名前と 同じ（#tcnmd：nmKind＝'horse'）
  //   ・馬が 切り替わる（次の 色の 子・幻の馬／神様馬が 来る・帰る）と 空に もどす。幻の馬・神様馬が いる 間は VNAME（決まった 名前・変えられない）
  //   ・第4.254版（まさちゃん 2026/11/30 13:40「馬の名前一枚目のように、二枚目の看板をおいて、そこで名前が表示、変更できるようにして！
  //     二枚目の看板は、フィールドの時間、神様馬、幻の馬の色に合わせて！馬の頭の上の名前は消して！」）：名前は 厩舎の 右（さくの 前）の 看板に 書く（下の「馬の 名前の 看板」）。
  //     頭の 上の 名前（.tcun・.tcub：第4.252版）は なくした
  const HN_DEF = 'テンゲルのお馬さん', HN_MAX = 12, VNAME = { kamisama: '神様馬', maboroshi: '幻の馬' };
  const hnClean = v => farmClean(v, true, HN_MAX);
  const horseName = () => (st && st.visit ? VNAME[st.visit.kind] || HN_DEF : (st && st.hn) || HN_DEF);
  const TKO = () => (window.TengelPoints && window.TengelPoints.TICKET_OFF) || 50;      // 第4.321版：壁紙チケット 1枚＝壁紙 1つが 50%オフ
  const TKP = () => ((window.TengelPoints && window.TengelPoints.TICKET_POINTS) || 7000).toLocaleString('ja-JP');      // チケット 1枚を かえられる ポイント（points.js）
  const note = m => { try { const t = document.getElementById('toast'); if (t) { t.textContent = m; t.hidden = false; clearTimeout(t._tc); t._tc = setTimeout(() => { t.hidden = true; }, 4200); } } catch (e) { /* なし */ } };      // アプリの 画面の お知らせ（下の 黒い 札）
  // 第4.252版（まさちゃん 2026/11/30 08:50「馬の成長は75回1段階成長にして！ミッションもそれに合わせて変更が必要なら変更して！あと、抽選中は75回を超えても成長のテロップや
  //   演出は入れず、その抽選が終わったら出るようにして！(音付きで)」・08:51「馬の切り替わるタイミングも抽選のあとね！」）：
  //   ・育つのは お世話 GROW（75）回ごと：75・150・225・300・375回（前は 50回ごと：50〜250回）。SWITCH_AT（450）回で 次の 色の 子（前は 300回）
  //   ・見えて いる 育ち＝st.lv（0〜5：大きさ SCALES・形の 段 stageL）。お世話の 回数（st.cares）が 段を こえても、抽選の 間（PUSH が 出て いる・当たりの 演出・
  //     お世話チャレンジ）は st.lv を 上げない ＝ 抽選が 全部 おわってから テロップ・音・きらきら（growStep）
  //   ・前の 版の 回数は 1.5倍に して 引きつぐ（load：育ち具合〈次の 段まで 何割か〉は そのまま・今の 大きさから 小さく ならない）
  // 第4.321版（まさちゃん 2026/12/28 14:30「1番大きくなってから150回のお世話で次の子に切り替わるようにして！ 最初の子は、大きくなるのに50回、2回目は大きくなるのにプラス75回、
  //   3回目の子は大きくなるのにプラス150回、4回目の子は、大きくなるのにプラス225回、5回目の子は大きくなるのにプラス225回、で、そこから150回で次の子になるようにしてほしい！」）：
  //   GROW_STEP＝1回 育つ までに 足す 回数 → GROW_AT＝50・125・275・500・725回で 育つ（725回で いちばん 大きい）・SWITCH_AT＝875回で 次の 色の 子
  //   ・前の 版（75回ごと・450回）の 回数は、今の 段と「次の 段まで 何割か」を そのまま 新しい 回数に うつす（growMove：小さく ならない・1回だけ＝st.gv）
  // 第4.322版（まさちゃん 2026/12/29 01:05「1番大きくなるまでは、1段階の成長をお世話50回ずつで大きくなるようにして！ 1番大きくなってからは、400回で次の子に変わるようにして！」）：
  //   50・100・150・200・250回で 育つ（250回で いちばん 大きい）・そこから 400回＝合わせて 650回で 次の 色の 子
  //   GROW_OLD＝前の 決まり（0：第4.251版まで・1：第4.252〜4.320版・2：第4.321版）＝1段ごとの 回数
  const GROW_STEP = [50, 50, 50, 50, 50, 400], GV = 3, GROW_OLD = [[50, 50, 50, 50, 50, 50], [75, 75, 75, 75, 75, 75], [50, 75, 150, 225, 225, 150]], GROW_AT = GROW_STEP.map((_, i) => GROW_STEP.slice(0, i + 1).reduce((a, b) => a + b, 0)), LV_N = 6, SWITCH_AT = GROW_AT[LV_N - 1], SCALES = [0.6, 0.7, 0.8, 0.88, 0.94, 1.0];
  const lvOf = c => Math.min(LV_N - 1, GROW_AT.filter(n => (+c || 0) >= n).length);      // お世話の 回数 → 段（0〜5）
  const growMove = (c, v) => {                                                           // 前の 決まり（GROW_OLD[v]）の 回数 → 今の 回数（段と「次の 段まで 何割か」は そのまま）
    c = Math.max(0, +c || 0); let a = 0, b = 0;
    for (let i = 0; i < LV_N; i++) { const q = GROW_OLD[v][i]; if (c < a + q) return b + Math.floor((c - a) / q * GROW_STEP[i]); a += q; b += GROW_STEP[i]; }
    return SWITCH_AT + Math.round(c - a);
  };
  const stageL = l => Math.min(Math.max(0, l | 0), 4) + 1;                                // 段 → 形の 段（1〜5：tc_horse_bk_<色>_s<段>）
  const scaleL = l => SCALES[Math.max(0, Math.min(LV_N - 1, l | 0))];                      // 段 → 大きさ（0.6〜1.0）
  function tod(d) { const h = (d || new Date()).getHours(); return h >= 7 && h < 16 ? 'morning' : h >= 16 && h < 19 ? 'evening' : 'night'; }
  function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  // 第4.139版（抜け穴を ふさぐ）：端末の 時計を 先へ 進めて お世話トークンを ためる → 時計を もどす、を ふせぐ「もどらない 時計」。
  //   いままでに 見た いちばん 先の 時刻（st.seen）より 前には もどらない。時計を もどした あとは、本当の 時刻が そこへ 追いつくまで トークンは ふえない
  //   （前は トークンが 満タンの ときに 数えはじめの 時刻を いまの 時刻に 書きかえて いた ので、満タンに して から 時計を もどせば すぐ また ためられた）。
  //   ※ 時計を 先へ 進めた ままに する ズルは、端末の 中だけでは 見分けられない（電波で 正しい 時刻を もらう しくみが いる）
  // 第4.211版（抜け穴を ふさぐ）：↑の ズル（iPhone の 時刻を 25分 先へ 進める → お世話トークンが 満タン → また 進める … を くり返す と、トークンを いくらでも ためられた）を ふさぐ。
  //   いまの 時刻は iPhone の 時計（Date.now）では なく 時計の 番人（wallNow＝TengelClock.now）：ログインボーナス・カードバトルの ミッションの 月・調査隊切符と 同じ（第4.191版・第4.203版）。
  //   設定で 時刻を 進めても・もどしても、番人の 時刻は 本当に たった 時間 だけ 進む（電源を 入れ直した あとは 番人も iPhone の 時計を 信じる：そこは 端末の 中だけでは 見分けられない）
  function tnow() {
    const n = wallNow(), s0 = +st.seen || 0;
    if (n > s0) { st.seen = n; if (n > (tnow.saved || 0) + 60000) { tnow.saved = n; touch(); } }
    return Math.max(n, s0);
  }
  function accrue(now) {                              // お世話トークン（閉じて いる 間も 時間で たまる）。now＝tnow()（もどらない 時計）
    if (st.stock >= TOKEN_MAX) { st.stockAt = now; return 0; }
    const n = Math.floor((now - st.stockAt) / (TOKEN_MIN * 60000)); if (n <= 0) return 0;
    const add = Math.min(n * TOKEN_STEP, TOKEN_MAX - st.stock); st.stock += add; st.stockAt = st.stock >= TOKEN_MAX ? now : st.stockAt + n * TOKEN_MIN * 60000; touch(); return add;      // 8分（TOKEN_MIN・第4.230版：前は 5分）が n回 たった → 5つ × n（上限 まで）
  }

  // 第4.319版（まさちゃん 2026/12/24 12:20「トレーニングセンターの仲良しハート、3分に一回3個自動で貯まるようにできる？自動で貯めるのは最大7個までにして！」）：
  //   仲良しハートが 時間で たまる：3分ごとに ＋3・自動で たまるのは 7こまで（tc_care.js の RULE の autoEvery・autoGive・autoMax）。閉じて いる 間も 進む・時計の 番人（tnow）：お世話トークンの accrue と 同じ 数え方。
  //   7こ 以上の 間は 数えない（数えはじめは いつも いま）＝ 抽選で 0に もどって から 3分後に はじめの ＋3。撫でて 出る ハート（第4.320版：開いて 閉じるまでに 1回 くじ・時間の 制限なし）とは べつ
  function heartAccrue(now) {
    const R = TCCare.RULE, ms = R.autoEvery * 1000, h = Math.max(0, +st.heart || 0);
    if (h >= R.autoMax) { st.hauto = now; return 0; }
    const n = Math.floor((now - st.hauto) / ms); if (n <= 0) return 0;
    const add = Math.min(n * R.autoGive, R.autoMax - h); st.heart = h + add; st.hauto = st.heart >= R.autoMax ? now : st.hauto + n * ms; touch(); return add;      // 3分が n回 たった → 3こ × n（7こまで）
  }

  // 第4.323版（まさちゃん 2026/12/29 08:23「トレーニングトークンも仲良しトークンと同じで、3分に3個溜まって最大9個まで。」）：数え方は heartAccrue と 同じ（閉じて いる 間も 進む）。解放（5段階目の 大きさ）まで は 数えない
  function trAccrue(now) {
    const R = TCCare.RULE.tr, ms = R.autoEvery * 1000, h = Math.max(0, +st.tr || 0);
    if (!runOpen() || h >= R.autoMax) { st.trAt = now; return 0; }
    const n = Math.floor((now - st.trAt) / ms); if (n <= 0) return 0;
    const add = Math.min(n * R.autoGive, R.autoMax - h); st.tr = h + add; st.trAt = st.tr >= R.autoMax ? now : st.trAt + n * ms; touch(); return add;
  }

  // ---------- 音（WebAudio：環境音・BGM は くり返し、効果音は できごとで）----------
  const SND = (() => {
    let ac = null, master = null, bed = null, want = null, on = true;
    // 第4.242版（まさちゃん 2026/11/29 00:03「アプリをいきなりスクロールすると、ピーンて音なってる！」・00:20「牧場の名前を決めてる時にスクロールするとなる」）：
    //   iPhone で 出口（AudioContext）が 止まって いる 間（アプリを 下げて もどった 直後・ほかの アプリの 音で とぎれた まま など）に 鳴らした 効果音は、
    //   出口の 中に たまって、次に 画面に さわって 出口が 動き出した 時（fx.js の TengelAudioWake が 指の 操作の 中で resume）に まとめて 鳴って いた。
    //   → ①出口が 動いて いない ときの 効果音は 鳴らさない（指で 押して 起こした 直後 0.7秒 だけは 待つ：askAt）
    //     ②しばらく 止まって いた 出口が 動き出したら、大きさ 0 から 0.4秒で もどす（いきなり 大きな 音で 鳴り出さない：downAt）
    //     ③牧場の 名前の 窓が 開いて いる 間は 効果音を 鳴らさない（字を 打って いる 間に うしろの お世話の 音が 鳴らない。決めた ときの 音は 窓を 閉じて から）
    let downAt = 0, askAt = -1e9;
    const live = () => !!ac && (ac.state === 'running' || performance.now() - askAt < 700);
    function watchState(c) {
      downAt = c.state === 'running' ? 0 : performance.now();
      try {
        c.addEventListener('statechange', () => {
          if (c !== ac || !master) return;
          if (c.state !== 'running') { if (!downAt) downAt = performance.now(); return; }
          const was = downAt; downAt = 0;
          if (!was || performance.now() - was < 250) return;
          try { const n = c.currentTime; master.gain.cancelScheduledValues(n); master.gain.setValueAtTime(0, n); master.gain.linearRampToValueAtTime(on ? 1 : 0, n + 0.4); } catch (e) { }
        });
      } catch (e) { }
    }
    const cache = {};
    const AMB = { morning: 'tc_amb_morning.m4a', evening: 'tc_amb_evening.m4a', night: 'tc_amb_night.m4a', abyss: 'tc_bgm_abyss.m4a', divine: 'tc_bgm_divine3.m4a', roulette: 'tc_bgm_roulette.m4a' };
    // 第4.168版（まさちゃん 2026/11/14 01:26「ルーレットに入った時にBGMを変える。フィールドBGMは重ねない。」）：ルーレットの 間は ルーレットの BGM だけ（bgm）。
    //   ・hold＝いま フィールドの 音の かわりに 鳴らす もの：null＝なし（フィールドの 音）・''＝音なし（プチュンの あと）・名前＝その BGM。hold が ある 間は field() は おぼえる だけ（重ねない）
    //   ・ルーレットの BGM の ファイルは、くり返す 1回り（8小節）の 前と うしろに 0.5秒ずつ 同じ 音の つづきが 入って いる（kisekae/tc/snd/export_app.py）→ まん中の 1回り だけを くり返す（LOOPS）。
    //     m4a は 読む 道具に よって 頭に 短い 無音が つく ことが ある：前と うしろに つづきが ある ので、その ぶん ずれても つなぎ目は 同じ 音どうし（リズムが とばない）
    // 第4.171版（まさちゃん 2026/11/14 16:18「トレーニングセンターの神様馬出現中のBGM:もっとアップテンポで掻き立てられるようなBGM」・
    //   17:08「神様馬のBGMもう少しカッコよく！もう少し神様ぽさを混ぜて！」）：神様馬の フィールドの BGM は 新しい 曲（tc_bgm_divine2.m4a：kisekae/tc/snd/bgm_tengel.py の divine2・
    //   ホ短調・156 BPM・32小節）。ルーレットの BGM と 同じ 形の ファイル（前後に 0.5秒の つづき）→ まん中の 1回り だけを くり返す（LOOPS）。
    //   曲の 頭は「降臨」の 和音（オルガン・合唱・鐘）なので、フィールドが かわる ときは すぐ 入れる（0.15秒：ゆっくり 入れると 頭の 和音が 聞こえない）。前の 音は 2秒で 消える。
    // 第4.214版（まさちゃん 2026/11/24 01:16「トレーニングセンターの神様馬のBGM、これのリピートにして！」）：神様馬の フィールドの BGM は まさちゃんの 曲
    //   （tc_bgm_divine3.m4a：60秒の くり返しの 曲・姫が「ブォ」の 音を 消した もの：kisekae/tc/snd/bgm_divine3.py）。同じ 形の ファイル（前後に 0.5秒の つづき）→ まん中の 1回り（60秒）を くり返す。
    //   大きさは ファイルに 入れて ある（もとの 曲 −5dB＝今までの 神様馬の BGM と 同じ くらい）。入り方・消え方は 今までと 同じ（すぐ 入れる 0.15秒・前の 音は 2秒で 消える）。
    //   ルーレットの 間は 今までどおり BGM なし。
    //   新しい 曲の ファイルが ない（前の 素材の フォルダで 作った アプリ）とき だけ 前の 曲（AMB_OLD：第4.171版の 曲 tc_bgm_divine2.m4a を その 曲の 1回り〈LOOPS_OLD〉で くり返す）
    const AMB_OLD = { divine: 'tc_bgm_divine2.m4a' };
    const LOOPS = { roulette: { pre: 0.5, len: 8 * 4 * 60 / 132 }, divine: { pre: 0.5, len: 60 } };
    const LOOPS_OLD = { divine: { pre: 0.5, len: 32 * 4 * 60 / 156 } };
    let hold = null, aim = null;
    function buf(f) { if (!cache[f]) cache[f] = fetch(AP(f)).then(r => { if (!r.ok) throw new Error('no ' + f); return r.arrayBuffer(); }).then(b => new Promise((ok, ng) => { const q = ac.decodeAudioData(b, ok, ng); if (q && q.catch) q.catch(() => { }); })); return cache[f]; }
    // 第4.225版（まさちゃん 2026/11/26 13:57「①トレーニングセンターから戻る時に、変な音がなる。」）：閉じる ときは ぜんぶの 音を 少しずつ 小さく してから 止める（下の stopAll）。
    //   小さく して いる とちゅう・止めた あとに また 開いた ときは、ここで 元の 大きさに もどす（lvl）
    let quietT = 0;
    function lvl() { if (!master) return; try { const n = ac.currentTime; master.gain.cancelScheduledValues(n); master.gain.setValueAtTime(on ? 1 : 0, n); } catch (e) { master.gain.value = on ? 1 : 0; } }
    // 第4.233版：出口が「suspended」の とき だけ で なく「interrupted」（iPhone で ほかの アプリの 音で とぎれた まま）の ときも 起こす
    function unlock() { try { if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); master = ac.createGain(); master.gain.value = on ? 1 : 0; master.connect(ac.destination); watchState(ac); } clearTimeout(quietT); quietT = 0; lvl(); if (ac.state !== 'running' && ac.state !== 'closed') { askAt = performance.now(); const q = ac.resume(); if (q && q.catch) q.catch(() => { }); } } catch (e) { } }
    // 第4.233版：出口を 作り直す（fx.js の TengelAudioWake：アプリを 下げて ほかの アプリを 開いて もどったら 出口が 動かない とき）。
    //   ほどいた 音は 新しい 出口で ほどき直す（cache を 空に）・鳴らして いた フィールドの 音／ルーレットの BGM（aim）を 新しい 出口で つづける
    function rebuild() {
      const o = ac, name = aim;
      if (bed) { try { bed.s.stop(); } catch (e) { } }
      ac = null; master = null; bed = null;
      for (const k of Object.keys(cache)) delete cache[k];
      try { if (o && o.close) { const q = o.close(); if (q && q.catch) q.catch(() => { }); } } catch (e) { }
      unlock();
      if (name) { aim = null; swap(name, 0, 0.6).catch(() => { }); }
      TCRun.sndRefresh(); TCDuel.sndRefresh();         // 第4.324版：レースの 画面の 音も 新しい 出口へ（第4.330版：馬バトルも）
    }
    // いま 鳴って いる 音を fout 秒で 消して、name の 音を fin 秒で 入れる（name が 空・ない ときは 何も 鳴らさない）。同じ 音が もう 鳴って いれば 何も しない
    async function swap(name, fout, fin) {
      aim = name || ''; if (!ac) return; if (bed && bed.name === aim) return;
      const old = bed; bed = null;
      if (old) { try { const n = ac.currentTime; old.g.gain.cancelScheduledValues(n); old.g.gain.setValueAtTime(old.g.gain.value, n); old.g.gain.linearRampToValueAtTime(0, n + fout); old.s.stop(n + fout + 0.1); } catch (e) { } }
      const f = AMB[aim]; if (!f) return; let b, fb = false;
      try { b = await buf(f); } catch (e) { if (!AMB_OLD[aim]) return; try { b = await buf(AMB_OLD[aim]); fb = true; } catch (e2) { return; } }
      if (aim !== (name || '') || (bed && bed.name === aim)) return;
      const s = ac.createBufferSource(); s.buffer = b; s.loop = true;
      const L = fb ? LOOPS_OLD[aim] : LOOPS[aim]; let off = 0;
      if (L && b.duration >= L.len + L.pre) { s.loopStart = L.pre / 2; s.loopEnd = L.pre / 2 + L.len; off = L.pre; }      // まん中の 1回り だけを くり返す・はじめは 1拍めから
      const g = ac.createGain(); g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(1, ac.currentTime + fin);
      s.connect(g); g.connect(master); s.start(0, off); bed = { s, g, name: aim };
    }
    async function field(name) { want = name; if (hold != null) return; await swap(name, 2, LOOPS[name] ? 0.15 : 2); }      // フィールドの 音（2秒で 入れかえ）。ルーレットの 間（hold）は おぼえる だけ
    // ルーレットの 間の BGM：name＝BGM の 名前（すぐ 入れかえ：フィールドの 音は 0.3秒で 消す）・''＝音なし（プチュン：すぐ 消す）・null＝フィールドの 音に もどす（1.5秒で もどる）
    async function bgm(name) {
      hold = name == null ? null : String(name);
      if (hold == null) await swap(want, 0.5, 1.5); else if (hold === '') await swap('', 0.08, 0); else await swap(hold, 0.3, 0.12);
    }
    async function se(name, gain, at) {
      if (!ac || !on || !live() || nameIsOpen()) return; let b; try { b = await buf(name); } catch (e) { return; }      // 第4.242版：①③
      if (!live()) return;
      try { const s = ac.createBufferSource(); s.buffer = b; const g = ac.createGain(); g.gain.value = gain == null ? 1 : gain; s.connect(g); g.connect(master); s.start(ac.currentTime + Math.max(0, at || 0)); s.tcG = g; return s; } catch (e) { }
    }
    // 第4.323版：鳴って いる 効果音を すっと 消す（トレーニングの 動画を とばした とき）
    function fade(s, sec) { try { const n = ac.currentTime, g = s.tcG; g.gain.cancelScheduledValues(n); g.gain.setValueAtTime(g.gain.value, n); g.gain.linearRampToValueAtTime(0, n + sec); s.stop(n + sec + 0.03); } catch (e) { /* もう 止まって いる */ } }
    // 前は 鳴って いる 音を いきなり 止めて、すぐ 音の 出口（AudioContext）も 止めて いた → 「ブツッ・ジジッ」と 変な 音が 出る ことが あった。
    //   第4.225版：ぜんぶの 音（フィールドの 音・BGM・効果音）を STOP_F 秒で 小さく → 鳴らして いた 音を 止める → 0.3秒 あとに 出口を 休ませる（カードバトルと 同じ 形）
    const STOP_F = 0.15;
    function stopAll() {
      const old = bed; bed = null; want = null; hold = null; aim = null;
      if (!ac) return;
      try { const n = ac.currentTime; master.gain.cancelScheduledValues(n); master.gain.setValueAtTime(master.gain.value, n); master.gain.linearRampToValueAtTime(0, n + STOP_F); if (old) old.s.stop(n + STOP_F + 0.05); } catch (e) { try { if (old) old.s.stop(); } catch (x) { } }
      clearTimeout(quietT);
      quietT = setTimeout(() => { quietT = 0; if (ac && ac.state === 'running' && !bed) { try { const q = ac.suspend(); if (q && q.catch) q.catch(() => { }); } catch (e) { } } }, 300);
    }
    function setOn(v) { on = !!v; lvl(); }
    function preload(list) { if (!ac) return; list.forEach(f => buf(f).catch(() => { })); }
    return { unlock, rebuild, field, bgm, se, fade, stopAll, setOn, preload, get ac() { return ac; }, get out() { return master; }, get bed() { return bed ? bed.name : null; }, get hold() { return hold; }, get loop() { return bed ? [bed.s.loopStart, bed.s.loopEnd] : null; }, LOOPS };      // loop（第4.171版）＝いまの 音の くり返す 所（秒：はじめ・おわり。0・0 は ファイルの はじめから おわりまで）
  })();
  // 第4.324版：レースの 画面（tc_race.html の sound.js）の 音も ここの 出口から 鳴らす（上の 帯の 🔊・アプリを 下げた とき・出口の 作り直しが ぜんぶ 同じに なる）
  window.TCRaceAudio = { get ctx() { return SND.ac; }, get out() { return SND.out; }, wake() { SND.unlock(); } };
  // できごと → 効果音（sfx_care.py の parts で 作った tc_se_*.m4a。大きさ・ずれは 作る ときに 入れて ある）
  const SE_VAR = { slot: e => 'slot_' + Math.max(1, Math.min(10, e.n || 1)), bite: e => 'bite_' + (e.kind === 'apple' ? 'apple' : 'carrot'), banin: e => 'banin_' + (e.kind === 'maboroshi' ? 'maboroshi' : 'kamisama') };
  const SE_SKIP = { ready2: 'ready', zoomout: 'zoomin', feedstart: null, callcool: null, unlock: 'piron', pushin: 'stock', nolot: null };      // callcool（呼ぶの 7秒の 休み）は 音なし（第4.156版：ない 音の ファイルを 読みに 行かない）・nolot（第4.175版：抽選を しない お世話の おわり）も 音なし・unlock（ハートの 抽選の 当たり）は piron と 同じ 音（中身が 1バイトも ちがわない ファイルが 2つ あった → 1つに）
  function onCareEvent(e) {
    if (e.k === 'care') { st.last = e.kind; st.run.use = 0; touch(); return; }      // 第4.323版：えらんだ お世話（脚質の メーター：エサ＝逃げ・リンゴ＝先行・ニンジン＝差し・お掃除＝追込）。音は なし
    // 第4.159版：トークンを 使うのは お世話の あとの PUSH を 押した とき（まとめて 使う なら 押した 回数ぶん）＝トークン 1個が お世話 1回（まさちゃん「数える」）。
    //   使った トークンは その場で 保存（つづけて 押した あと すぐ 閉じても、使った 分が もどらない）
    if (e.k === 'token') { st.cares += 1; st.total = (st.total || 0) + 1; st.rs.n = (st.rs.n || 0) + 1; if (TCCare.on) st.stock = TCCare.S.stock; TCRun.care(st.run, st.cares, st.last); touch(); save(); }      // お世話の 回数（50回ごとに 脚質の メーター：300回まで）（total＝ミッションの 合計：馬が リセット されても 減らない）
    if (e.mute) return;                                // 第4.173版：数える だけ（お世話チャレンジの 玉：音は 台の 方で 鳴らす）
    let nm = SE_VAR[e.k] ? SE_VAR[e.k](e) : (e.k in SE_SKIP ? SE_SKIP[e.k] : e.k);
    if (!nm) return;
    const lag = Math.max(0, e.t - clock());
    SND.se('tc_se_' + nm + '.m4a', 1, lag);
  }

  // ---------- 画面 ----------
  let ov = null, stage = null, cvGL = null, cvOv = null, cvTop = null, cvFx = null, field = null, gl = null, built = false;
  let HO = null, BR = null, horseKey = '', raf = 0, running = false, tBase = 0, lastT = null, lastDraw = 0, nextTick = 0, later = [], busy = false;
  let buying = false;                                 // 第4.165版：お世話トークンを 買って いる 途中（ボタンは 下の 列の 1番 右：tc_care.js が 描く）
  // 第4.177版（まさちゃん 2026/11/16 10:40「トレーニングセンターがカクカク重くなっている、原因を見つけて改善して！」）：お世話チャレンジの 台が 画面を おおって いる 間（TCDrop.covers：幕の こさ 88〜96%）は、
  //   下に かくれて いる フィールド・馬（WebGL）と お世話の 札（2D）を 描かない。前は 見えない のに 1秒に 60回 ぜんぶ 描いて いた（台の 絵と 合わせて 画面 いっぱいの 絵が 4まい）。
  //   計算（馬の 歩き・トークンが たまる・時間切れ・保存）は いつも どおり つづける。台が 消える・すっと うすく なる（いつもの 演出の 間）と すぐ 描く。
  //   mustDraw＝のこり 何コマは かくれて いても 描くか（紙の 大きさが かわった・アプリが 裏から もどった すぐ あと：紙の 中身が 消えて いる ことが ある）。hidN＝描かなかった コマの 数（テスト用）
  let mustDraw = 0, hidN = 0;
  const clock = () => (performance.now() - tBase) / 1000 + 1.5;
  // 第4.233版：アプリを 下げて ほかの アプリを 開いて もどった とき、音の 出口が 動いて いなければ 起こす／作り直す（fx.js の TengelAudioWake）。見るのは トレーニングセンターが 動いて いる 間 だけ
  try { if (window.TengelAudioWake) window.TengelAudioWake.watch(() => SND.ac, () => running, () => SND.rebuild(), 'tc'); } catch (e) { /* なし */ }
  const css = `
#tcOv{position:fixed;inset:0;z-index:90;display:none;flex-direction:column;align-items:center;background:#2a1d12;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);-webkit-user-select:none;user-select:none;touch-action:none;font-family:"BIZ UDPGothic","Hiragino Sans",sans-serif}
#tcOv.on{display:flex}
#tcOv .tch{width:100%;max-width:560px;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:6px 10px;height:58px;flex:none}
#tcOv .tcbk{flex:none;height:40px;padding:0 12px;border-radius:20px;border:2px solid #d9b77c;background:#fff8ec;color:#7a4520;font:700 15px/1 "BIZ UDPGothic","Hiragino Sans",sans-serif;display:flex;align-items:center;gap:4px}
#tcOv .tcsp{flex:1 1 auto}
#tcOv .tcst .tcpl{position:absolute;right:2.47%;top:9.1%;width:25%;border:0;padding:0;margin:0;background:none;-webkit-tap-highlight-color:transparent;transition:transform .12s}
#tcOv .tcst .tcpl:active{transform:scale(.94)}
#tcOv .tcpl img{display:block;width:100%;height:auto;pointer-events:none;filter:drop-shadow(0 3px 4px rgba(0,0,0,.35))}
#tcOv .tcsd{flex:none;width:40px;height:40px;border-radius:50%;border:2px solid #d9b77c;background:#fff8ec;font-size:18px;line-height:1;padding:0}
#tcOv .tctk{flex:none;height:30px;padding:0 9px;border-radius:15px;background:#fff4d6;border:2px solid #e2c48e;color:#8a5a12;font:700 13px/26px "BIZ UDPGothic",sans-serif;white-space:nowrap}
#tcOv .tcwr{position:relative;flex:1 1 auto;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;overflow:hidden}
#tcOv .tcbg{position:absolute;inset:-24px;background:#2a1d12 center/cover no-repeat;filter:blur(16px) brightness(.62) saturate(1.1);transform:scale(1.06)}
#tcOv .tcnm{position:absolute;left:50%;top:0;z-index:2;width:270px;height:44px;transform:translateX(-50%);border:0;padding:0;margin:0;background:none;-webkit-tap-highlight-color:transparent;cursor:pointer;transition:transform .12s}
#tcOv .tcnm:active{transform:translateX(-50%) scale(.96)}
#tcOv .tcnm img{position:absolute;left:0;top:0;width:100%;height:100%;display:block;pointer-events:none}
#tcOv .tcnmt{position:absolute;left:8.94%;width:82.51%;top:14.37%;height:67.07%;display:flex;align-items:center;justify-content:center;overflow:hidden;white-space:nowrap;pointer-events:none}
#tcOv .tcnmi{display:block;font-family:"Hiragino Mincho ProN","Hiragino Mincho Pro","YuMincho","Yu Mincho","Noto Serif JP","Noto Serif CJK JP",serif;font-weight:700;font-size:24px;line-height:1.1;letter-spacing:.06em;text-indent:.06em;color:#4a250c;text-shadow:0 1px 0 rgba(255,241,214,.8),0 -1px 0 rgba(96,44,8,.25)}
#tcnmd{position:absolute;inset:0;z-index:60;display:none;align-items:flex-start;justify-content:center;box-sizing:border-box;padding-top:calc(env(safe-area-inset-top) + 72px);touch-action:manipulation;font-family:"BIZ UDPGothic","Hiragino Sans",sans-serif}
#tcnmd.on{display:flex}
#tcnmd .nbk{position:absolute;inset:0;background:rgba(30,18,6,.55)}
#tcnmd .nsh{position:relative;width:calc(100% - 28px);max-width:380px;background:#fff8ec;border-radius:18px;box-shadow:0 6px 18px rgba(0,0,0,.35);overflow:hidden}
#tcnmd .nhd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px 6px 14px;background:linear-gradient(#f6e3bf,#efd6a8);border-bottom:2px solid #e2c48e}
#tcnmd .nhd b{font-size:16px;color:#6b3f1d;letter-spacing:.03em}
#tcnmd .nx{flex:none;width:34px;height:34px;border-radius:50%;background:#fff8ec;border:2px solid #d9b77c;color:#8a5a2a;font:400 17px/1 "BIZ UDPGothic","Hiragino Sans",sans-serif;padding:0}
#tcnmd .nbd{padding:11px 14px 14px}
#tcnmd .nhint{margin:0 0 8px;font-size:13px;line-height:1.5;color:#7a5a3a}
#tcnmd .nin{display:block;width:100%;box-sizing:border-box;height:48px;border-radius:12px;border:2px solid #d9b77c;background:#fffdf7;padding:0 12px;margin:0;font:700 20px/1.2 "Hiragino Mincho ProN","Hiragino Mincho Pro","YuMincho","Yu Mincho","Noto Serif JP","Noto Serif CJK JP",serif;color:#4a250c;-webkit-user-select:text;user-select:text;touch-action:manipulation;-webkit-appearance:none;appearance:none}
#tcnmd .nin:focus{outline:none;border-color:#c2456f}
#tcnmd .ncnt{min-height:17px;margin:4px 2px 0;font-size:12px;line-height:17px;color:#9a7a55;text-align:right}
#tcnmd .ncnt.ng{color:#b0445f;font-weight:700}
#tcnmd .nrw{display:flex;align-items:center;justify-content:space-between;gap:8px}
#tcnmd .ndef{display:inline-block;margin:2px 0 0;padding:4px 2px;border:0;background:none;color:#8a5a2a;font:700 12.5px/1.4 "BIZ UDPGothic","Hiragino Sans",sans-serif;text-decoration:underline;-webkit-tap-highlight-color:transparent}
#tcnmd .nbtn{display:flex;gap:8px;margin-top:10px}
#tcnmd .nb{flex:1 1 0;min-width:0;height:42px;border-radius:21px;border:0;padding:0 10px;font:700 15px/1 "BIZ UDPGothic","Hiragino Sans",sans-serif;white-space:nowrap;-webkit-tap-highlight-color:transparent}
#tcnmd .nb.go{background:#3f9f5a;color:#fff;box-shadow:0 3px 0 #2c7240}
#tcnmd .nb.go:active{transform:translateY(2px);box-shadow:0 1px 0 #2c7240}
#tcnmd .nb.no{background:#fff8ec;color:#7a4520;border:2px solid #d9b77c}
#tcnmd .nb:disabled{opacity:.5}
#tcOv .tcst{position:relative;flex:none;overflow:hidden;touch-action:none;box-shadow:0 0 0 1px rgba(0,0,0,.25),0 6px 24px rgba(0,0,0,.35)}
#tcOv .tcst canvas{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
#tcOv .tchs{position:absolute;left:0;top:0;border:0;padding:0;margin:0;background:none;border-radius:10px;-webkit-tap-highlight-color:transparent;cursor:pointer;touch-action:manipulation;transform-origin:0 0}
#tcOv .tcst .tcfx{display:none}#tcOv .tcst .tcfx.on{display:block}#tcOv .tcst .tcup{pointer-events:none}
#tcOv .tcmsg{white-space:pre-line;position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);background:#fff8ec;border:2px solid #e2c48e;border-radius:16px;padding:14px 18px;color:#6b3f1d;font:700 16px/1.5 "BIZ UDPGothic",sans-serif;text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.35);box-sizing:border-box;width:max-content;max-width:86%;z-index:30;pointer-events:none;opacity:0;transition:opacity .3s}
#tcOv .tcmsg.on{opacity:1}
#tcOv .tcld{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff8ec;font:700 16px "BIZ UDPGothic",sans-serif;background:#2a1d12;z-index:40}
`;
  function build() {
    if (built) return; built = true;
    const s = document.createElement('style'); s.id = 'tcCss'; s.textContent = css; document.head.appendChild(s);
    ov = document.createElement('div'); ov.id = 'tcOv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'トレーニングセンター');
    ov.innerHTML = `<div class="tch"><button type="button" class="tcbk" data-tc="back" aria-label="戻る">← 戻る</button>`
      + `<span class="tcsp"></span>`
      + (testOn() ? TCTest.head() : '')          // テスト版だけ：道具箱の 入口（ボタンの 絵と 字は tc_test.js）
      + `<span class="tctk" hidden></span><button type="button" class="tcsd" data-tc="snd" aria-label="音"></button></div>`
      + `<div class="tcwr"><div class="tcbg"></div><button type="button" class="tcnm" data-tc="name" aria-label="牧場の看板"><img src="${AP('tc_sign.webp')}" alt=""><span class="tcnmt"><span class="tcnmi"></span></span></button><div class="tcst"><canvas class="tcgl"></canvas><canvas class="tco"></canvas><canvas class="tcup"></canvas><button type="button" class="tcpl" data-tc="plan" aria-label="作戦会議"><img src="${AP('tc_icon_plan.webp')}" alt="作戦会議"></button>`
      + `<button type="button" class="tchs" data-tc="hname" aria-label="馬の名前の看板" style="display:none"></button><canvas class="tcfx"></canvas><div class="tcmsg" aria-live="polite"></div><div class="tcld">トレーニングセンター…</div></div></div>`;
    document.body.appendChild(ov);
    stage = ov.querySelector('.tcst'); cvGL = ov.querySelector('.tcgl'); cvOv = ov.querySelector('.tco'); cvTop = ov.querySelector('.tcst .tcup'); cvFx = ov.querySelector('.tcfx');      // 第4.259版：.tcup＝お世話の 上の 紙（手・きらきら・字幕・7秒の 輪っか：tc_care.js の post。指は 下の 紙 .tco へ 通す）
    hsBtn = ov.querySelector('.tchs');      // 第4.254版：馬の 名前の 看板（押す 所）
    ov.addEventListener('click', e => {
      const b = e.target.closest('[data-tc]'); if (!b) return; SND.unlock();
      if (b.dataset.tc === 'back') { if (!TCDuel.back() && !TCRun.back()) close(); }      // 第4.323版：レースの 途中・トレーニングの 動画・出走確認が 出て いる ときは、それを とじる だけ
      else if (b.dataset.tc === 'plan') { if (window.TCPlan) { SND.se('tc_se_button.m4a'); window.TCPlan.open(ov); } }
      else if (b.dataset.tc === 'name') { SND.se('tc_se_button.m4a'); nameOpen(); }
      else if (b.dataset.tc === 'hname') { if (hnCan()) { SND.se('tc_se_button.m4a'); nameOpen('horse'); } }      // 第4.252版：馬の 名前（押した その 場で 窓を 開く ＝ キーボードが 出る）・第4.254版：看板を 押す
      else if (b.dataset.tc === 'snd') { st.snd = !st.snd; touch(); SND.setOn(st.snd); paintHead(); }
      else if (b.dataset.tc === 'test' && testOn() && !TCRun.raceOn() && !TCDuel.isOpen()) { SND.se('tc_se_button.m4a'); if (TCTest.isOpen()) TCTest.close(); else TCTest.open(stage, TEST); }
    });
    const pt = (e, kind) => {
      if (busy || !TCCare.on) return; const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
      TCCare.pointer(kind, x, y, clock());
    };
    stage.addEventListener('pointerdown', e => { SND.unlock(); if (e.target === cvOv || e.target === cvGL) { try { stage.setPointerCapture(e.pointerId); } catch (x) { } pt(e, 'down'); } });
    stage.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') pt(e, 'move'); });
    stage.addEventListener('pointerup', e => pt(e, 'up'));
    stage.addEventListener('pointercancel', e => pt(e, 'up'));
    window.addEventListener('resize', () => { if (running) layout(); });
    document.addEventListener('visibilitychange', () => { if (!ov.classList.contains('on')) return; if (document.hidden) pause(); else resume(); });
  }
  function paintHead() {
    const b = ov.querySelector('.tcsd'); b.textContent = st.snd ? '🔊' : '🔇'; b.setAttribute('aria-label', st.snd ? '音：オン（押すと消す）' : '音：オフ（押すと出す）');
    const tk = ov.querySelector('.tctk'); tk.hidden = !(st.tickets > 0); tk.textContent = `🎫 ${st.tickets}`;
    tk.setAttribute('aria-label', `チケット ${st.tickets}枚（設定の着せ替えで、壁紙1つが${TKO()}%オフか${TKP()}Pに変えるか選べるよ）`);
  }
  function layout() {
    const vw = window.innerWidth, r = ov.getBoundingClientRect(), head = 58;
    const cs = getComputedStyle(ov), padT = parseFloat(cs.paddingTop) || 0, padB = parseFloat(cs.paddingBottom) || 0;
    const avail = (r.height || window.innerHeight) - padT - padB - head;
    // 第4.234版：フィールドの 上に 牧場の 看板の 帯（SB＝看板の 高さ＋すきま）。帯が たりない 画面は フィールドを 小さく する・たりて いる 画面は 前と 同じ 大きさ。
    //   フィールドは 今までどおり まん中に 置いて、上の あきが SB より せまい ときだけ 下へ ずらす（margin-top：上の あき＝(avail − h + mt) ÷ 2 ≧ SB）。看板は 上の あきの まん中
    const sw = Math.round(Math.min(SIGN.max, vw * SIGN.vw)), sh = Math.round(sw / SIGN.ar * 10) / 10, SB = sh + SIGN.pad;
    const w = Math.max(200, Math.min(vw, (avail - SB) * W / H)), h = w * H / W;
    const mt = Math.max(0, 2 * SB - (avail - h)), gap = (avail - h + mt) / 2;
    stage.style.width = w + 'px'; stage.style.height = h + 'px'; stage.style.marginTop = mt ? mt + 'px' : ''; stW = w; hsPos = '';
    const nm = ov.querySelector('.tcnm');
    if (nm) { nm.style.width = sw + 'px'; nm.style.height = sh + 'px'; nm.style.top = Math.max(0, (gap - sh) / 2).toFixed(1) + 'px'; fitName(); }
    // 第4.150版（まさちゃん 2026/11/11 02:43「トレーニングセンターも馬の画質は高く！」）：画面の 細かさ いっぱい（3倍まで）で 描く。
    //   前は 台紙の 幅（1052px）まで ＝ iPhone（3倍・幅 1170px）では 1割、iPad（2倍・幅 1270px ほど）では 2割 ひきのばして いた（馬の ふちと 毛の もようが ぼやける）。
    //   背景の 絵は 同じ 絵を ひきのばす（前と 同じ 見え方）。GOV.q＝なめらかさを 守る ための 細かさの 倍（ふだんは 1：下の govern）
    const dpr = Math.min(window.devicePixelRatio || 1, 3) * GOV.q;
    const pw = Math.round(w * dpr), ph = Math.round(pw * H / W);
    for (const c of [cvGL, cvOv, cvTop, cvFx]) if (c && (c.width !== pw || c.height !== ph)) { c.width = pw; c.height = ph; mustDraw = 3; }      // 大きさを かえると 紙の 中身が 消える → 台の 下でも 描き直す（下の frame）
    if (window.TCCare && TCCare.S) TCCare.S.cs = pw / W;
    return pw / W;
  }
  // 看板の 名前（第4.234版）：板の 字を 書く 所に 入る 大きさに（ふつうは 看板の 高さの 0.56 倍・長い 名前は 小さく：9px まで）
  function fitName() {
    const b = ov && ov.querySelector('.tcnm'); if (!b) return;
    const o = b.querySelector('.tcnmt'), i = b.querySelector('.tcnmi'), hh = b.clientHeight || 44;
    let fs = Math.round(hh * SIGN.fs * 10) / 10; i.style.fontSize = fs + 'px';
    const room = o.clientWidth, need = i.scrollWidth;
    if (room > 0 && need > room) { fs = Math.max(9, Math.floor(fs * room / need * 0.97 * 10) / 10); i.style.fontSize = fs + 'px'; }
  }
  function paintName() {
    const b = ov && ov.querySelector('.tcnm'); if (!b) return;
    const nm = farmName(); b.querySelector('.tcnmi').textContent = nm;
    b.setAttribute('aria-label', `牧場の看板「${nm}」（押すと名前を変えられるよ）`);
    fitName();
  }
  let nmd = null, nmAt = -1e9, nmKind = 'farm';
  const nameIsOpen = () => !!nmd && nmd.classList.contains('on');
  // 第4.252版：同じ 窓で 牧場の 名前（farm）と 馬の 名前（horse）。開く ときに 見出し・説明・はじめの 名前を 入れかえる
  const NMK = {
    farm: { head: '🪧 牧場の名前', aria: '牧場の名前', hint: `看板に書く名前を入れてね（${FARM_MAX}文字まで）`, def: FARM_DEF, max: FARM_MAX, cur: () => farmName() },
    horse: { head: '🐴 馬の名前', aria: '馬の名前', hint: `厩舎の右の看板に書く名前を入れてね（${HN_MAX}文字まで）`, def: HN_DEF, max: HN_MAX, cur: () => horseName() },
  };
  function nameCount() {
    const K = NMK[nmKind], inp = nmd.querySelector('.nin'), v = farmClean(inp.value, false), n = Array.from(v).length, c = nmd.querySelector('.ncnt'), over = n > K.max;
    c.classList.toggle('ng', over);
    c.textContent = over ? `${n}/${K.max}文字（${K.max}文字までだよ）` : n ? `${n}/${K.max}文字` : `空なら「${K.def}」になるよ`;
    nmd.querySelector('[data-nm=ok]').disabled = over;
  }
  // 第4.237版（まさちゃん 2026/11/28 12:33「牧場の名前やっぱり打てないよ！」：iPad の テスト版の 写真で、第4.235版の iOS の 窓の 欄に カーソルは
  //   あるのに キーボードが 出て いない）：iPadOS 27 の Swift Playgrounds で 動かした アプリでは 文字の 欄を 押しても キーボードが 出ない（Apple の 不具合：
  //   Apple の 見本の アプリでも 同じ・まだ 直って いない）。iOS の 窓（TengelNative.call('prompt')）を やめて、画面の 中の 窓に もどし、
  //   第4.242版：アプリの 中の かなキーボードは なくした（TestFlight・App Store から 入れた アプリでは ふつうの キーボードで 打つ）
  function nameOpen(kind) {
    if (!ov) return;
    nameDialog(kind);
  }
  // 名前を 決める：見えない 字を 外して 12文字に（念のため 切る）・空なら はじめの 名前
  function nameSet(raw) {
    const v = farmClean(raw); if (!st) load();
    st.farm = v === FARM_DEF ? '' : v; touch(); save(); paintName();
    SND.se('tc_se_button.m4a'); msg(`看板の名前を「${farmName()}」にしたよ`, 2.4);
  }
  // 第4.252版：馬の 名前を 決める（空・はじめの 名前 → 空＝「テンゲルのお馬さん」）。窓を 開いて いる 間に 変えられなく なった（馬が 切り替わった など）ときは 入れない
  function hnSet(raw) {
    const v = hnClean(raw); if (!st) load();
    if (st.visit) return;
    st.hn = v === HN_DEF ? '' : v; touch(); save();
    SND.se('tc_se_button.m4a'); msg(`馬の名前を「${horseName()}」にしたよ`, 2.4);
  }
  function nameDialog(kind) {
    if (!ov) return;
    nmKind = kind === 'horse' ? 'horse' : 'farm';
    const K = NMK[nmKind];
    if (!nmd) {
      nmd = document.createElement('div'); nmd.id = 'tcnmd'; nmd.setAttribute('role', 'dialog'); nmd.setAttribute('aria-modal', 'true');
      nmd.innerHTML = `<div class="nbk" data-nm="no"></div><div class="nsh"><div class="nhd"><b class="nhb"></b><button type="button" class="nx" data-nm="no" aria-label="閉じる">✕</button></div>`
        + `<div class="nbd"><p class="nhint"></p>`
        + `<input class="nin" type="text" enterkeyhint="done" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="${Math.max(FARM_MAX, HN_MAX) * 4}">`
        + `<div class="ncnt" aria-live="polite"></div><div class="nrw"><button type="button" class="ndef" data-nm="def"></button></div>`
        + `<div class="nbtn"><button type="button" class="nb no" data-nm="no">やめる</button><button type="button" class="nb go" data-nm="ok">決める</button></div></div></div>`;
      ov.appendChild(nmd);
      const inp = nmd.querySelector('.nin');
      inp.addEventListener('input', nameCount);
      inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); nameOk(); } });      // 日本語の 変換を 決める Enter では 閉じない
      nmd.addEventListener('click', e => {
        const b = e.target.closest('[data-nm]'); if (!b || performance.now() - nmAt < 350) return;      // 開いた 指の クリックが うしろの 幕に とどいても 閉じない
        const k = b.dataset.nm;
        if (k === 'no') nameClose(); else if (k === 'ok') nameOk();
        else if (k === 'def') { inp.value = NMK[nmKind].def; nameCount(); try { inp.focus(); } catch (x) { /* なし */ } }
      });
    }
    nmd.dataset.kind = nmKind; nmd.setAttribute('aria-label', K.aria);
    nmd.querySelector('.nhb').textContent = K.head; nmd.querySelector('.nhint').textContent = K.hint; nmd.querySelector('.ndef').textContent = `「${K.def}」に戻す`;
    const inp = nmd.querySelector('.nin'); inp.placeholder = K.def; inp.setAttribute('aria-label', K.aria);
    inp.value = K.cur(); nameCount();
    nmd.classList.add('on'); nmAt = performance.now();
    try { inp.focus(); inp.select(); } catch (e) { /* なし */ }      // 押した その 場で（iPhone の キーボードは 押した 時の 中で ないと 出ない）
  }
  function nameClose() {
    if (!nmd) return;
    const a = document.activeElement; if (a && a.blur && nmd.contains(a)) a.blur();
    nmd.classList.remove('on');
  }
  function nameOk() {
    if (!nameIsOpen()) return;
    const v = farmClean(nmd.querySelector('.nin').value, false);
    if (Array.from(v).length > NMK[nmKind].max) { nameCount(); return; }
    nameClose(); if (nmKind === 'horse') hnSet(v); else nameSet(v);
  }
  // ---------- 馬の 名前の 看板（第4.254版）----------
  //   まさちゃん 2026/11/30 13:40「馬の名前一枚目のように、二枚目の看板をおいて、そこで名前が表示、変更できるようにして！二枚目の看板は、フィールドの時間、
  //   神様馬、幻の馬の色に合わせて！馬の頭の上の名前は消して！」：
  //   ・看板は 厩舎の 右（干し草の 前・さくの 前の 草の 上）。まさちゃんの 絵（kisekae/tc/hsign_asset.py：tc_hsign_<フィールド>.webp）を フィールドの 絵と 同じ 所に 置く
  //     （HS：フィールドの px。ズームでも いっしょに 動く）。色は フィールドごとの 絵（朝・夕方・夜・神様馬〈divine〉・幻の馬〈abyss〉）＝ いま 出て いる フィールド（field.field）に 合わせる
  //   ・名前の 字は キャンバスに 書く（HS.box：板の 中・蹄鉄の 下）。5字 までは 1行・6字 から 2行（まん中で 分ける：「テンゲルの／お馬さん」）。字の 色は フィールドごと（HS_TXT）
  //   ・絵は GL の 絵（tcgl）に 馬と いっしょに 描く（tc_horse.js の drawSign：看板の 足もとより 奥に 馬が いる ときは 看板が 手前）＝ 馬・うんちと 重なっても 自然
  //   ・押す 所（.tchs：看板の 大きさ）は 変えられる 時（hnCan）だけ 出す。押すと 名前の 窓（nameOpen('horse')）
  const HS = { x: 737, y: 428, w: 213, h: 170.3, base: 591, box: { l: .155867, w: .683012, t: .261774, h: .438116 } };      // h＝w ÷ 1.2508（絵の たてよこ）・base＝柱の 足もと（奥行き）
  const HS_TXT = { morning: ['#4a2810', 'rgba(255,240,210,.7)'], evening: ['#48200a', 'rgba(255,214,160,.6)'], night: ['#26202c', 'rgba(215,222,255,.35)'],
    divine: ['#6a4410', 'rgba(255,250,236,.8)'], abyss: ['#2e1438', 'rgba(236,222,255,.45)'] };
  const HS_FONT = '"Hiragino Maru Gothic ProN","Hiragino Sans","BIZ UDPGothic","Noto Sans CJK JP",sans-serif';
  let hsBtn = null, hsPos = '', hsEd = null, hsNm = '', stW = 0, hsKey = '', hsTex = null, hsCv = null;
  const hsImgs = {};                                   // フィールド → 読んだ 絵（null＝読んで いる 途中・false＝読めなかった）
  function hsImg(f) {
    if (hsImgs[f] === undefined) {
      hsImgs[f] = null; const im = new Image(); im.decoding = 'async';
      im.onload = () => { (im.decode ? im.decode().catch(() => { }) : Promise.resolve()).then(() => { hsImgs[f] = im; hsKey = ''; }); };
      im.onerror = () => { hsImgs[f] = false; };
      im.src = AP(`tc_hsign_${f}.webp`);
    }
    return hsImgs[f] || null;
  }
  // 名前の 行：5字 までは 1行・6字 から 2行（字の 数で まん中：テンゲルの／お馬さん）
  const hsLines = nm => { const a = Array.from(nm || ''); if (a.length <= 5) return [a.join('')]; const k = Math.ceil(a.length / 2); return [a.slice(0, k).join(''), a.slice(k).join('')]; };
  // 看板の 絵（字 入り）を キャンバスに 描く（tw：幅 px）
  function hsDraw(cv, img, f, nm, tw) {
    const th = Math.round(tw * img.height / img.width); cv.width = tw; cv.height = th;
    const c = cv.getContext('2d'); c.clearRect(0, 0, tw, th); c.drawImage(img, 0, 0, tw, th);
    const B = HS.box, bx = B.l * tw, by = B.t * th, bw = B.w * tw, bh = B.h * th, L = hsLines(nm), col = HS_TXT[f] || HS_TXT.morning;
    let fs = bh / (L.length * 1.18);
    c.font = `800 ${fs.toFixed(1)}px ${HS_FONT}`;
    const mw = Math.max(1, ...L.map(l => c.measureText(l).width)); if (mw > bw * .96) fs *= bw * .96 / mw;
    c.font = `800 ${fs.toFixed(1)}px ${HS_FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const lh = fs * 1.18, y0 = by + bh / 2 - lh * (L.length - 1) / 2, x = bx + bw / 2;
    L.forEach((l, i) => {
      const y = y0 + i * lh;
      c.fillStyle = col[1]; c.fillText(l, x, y + fs * .05);                                       // 下の 明るい ふち（板に 彫った ような）
      c.lineWidth = Math.max(1, fs * .07); c.strokeStyle = col[0]; c.strokeText(l, x, y); c.fillStyle = col[0]; c.fillText(l, x, y);      // 太く（丸ゴシックの 太さ）
    });
    return cv;
  }
  // 看板の 絵を GL へ（フィールド・名前・大きさが かわった ときだけ 描き直す）。view.sign に わたす もの
  // GPU に わたした 看板の 絵（key＝フィールド|名前|幅 → テクスチャ）：さいごに 使った 3まいを とって おく（神様馬・幻の馬が 帰る・時間で フィールドが かわる ときに
  //   絵を 描き直して わたさない ＝ 馬の 入れかえの コマに GPU の 仕事を 足さない：test_v251b）。神様馬・幻の馬が いる 間に いつもの 看板も 先に 作る（hsWarm：preloadNormal）
  const HS_KEEP = 3, hsTexs = new Map();
  const hsTw = () => Math.max(160, Math.min(640, Math.ceil(HS.w * (gl.canvas.width / W) * 1.6 / 32) * 32));
  function hsMake(f, nm, tw, key) {                    // その 看板の 絵（とって おいた もの か 新しく わたす）
    let tex = hsTexs.get(key);
    if (tex) { hsTexs.delete(key); hsTexs.set(key, tex); return tex; }
    const img = hsImg(f); if (!img) return null;
    if (hsTexs.size >= HS_KEEP) { const [k0, t0] = hsTexs.entries().next().value; hsTexs.delete(k0); tex = t0; } else tex = gl.createTexture();      // いちばん 前に 使った 絵の 入れ物を 使い回す
    hsCv = hsCv || document.createElement('canvas'); hsDraw(hsCv, img, f, nm, tw);
    gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, hsCv);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0);
    hsTexs.set(key, tex); return tex;
  }
  function hsPrep(f) {
    if (!gl) return null;
    const nm = horseName(), tw = hsTw(), key = f + '|' + nm + '|' + tw;
    if (key !== hsKey) { const tex = hsMake(f, nm, tw, key); if (tex) { hsKey = key; hsTex = tex; } }
    return hsTex ? { tex: hsTex, x: HS.x, y: HS.y, w: HS.w, h: HS.h, base: HS.base } : null;      // 絵を 読んで いる 間は 前の 看板（はじめは なし）
  }
  function hsWarm(f, n) {                              // いつもの 馬の 看板（名前は いつもの 名前）を 先に 作って おく（いまの 看板は かえない・絵を 読む 間は 0.3秒ごとに 見る）
    if (!gl || !st || !st.visit) return;
    const nm = st.hn || HN_DEF, tw = hsTw(), key = f + '|' + nm + '|' + tw;
    if (key === hsKey || hsTexs.has(key)) return;
    if (!hsImg(f)) { if (hsImgs[f] !== false && (n || 0) < 20) setTimeout(() => hsWarm(f, (n || 0) + 1), 300); return; }
    hsMake(f, nm, tw, key);
  }
  //   変えられる 時：いつもの 馬・お世話（撫でる・呼ぶ・ごはん・おそうじ）の 途中で ない・PUSH・抽選（PUSH の 結果・ルーレット・チケット・仲良しハート）・
  //   お世話チャレンジ・馬の 入れかえ・育つ 途中 で ない・窓や 説明書が 開いて いない・演出の 紙（.tcfx：ルーレット・チケット など）が 出て いない
  //   押す 所（.tchs）は 演出の 紙より 下（DOM の 順）＝ 演出の 間に 押した 指が 名前の 窓を 開かない
  const hnCan = () => !!st && !st.visit && running && !busy && !resetting && !buying && !dropping && !growing && careFree() && !(cvFx && cvFx.classList.contains('on'))
    && !(TCCare.on && (TCCare.S.push || TCCare.S.fxHold || TCCare.S.lot || TCCare.S.demo || TCCare.S.ask)) && !lotFx() && !st.pend && !panelOpen() && !nameIsOpen() && !growWant();
  function hsTest(f, nm, tw) {      // テスト 用：その フィールドの 看板を 描いた 絵（data URL）
    return new Promise((ok, ng) => {
      const t0 = Date.now(), go = () => { const im = hsImg(f); if (im) return ok(hsDraw(document.createElement('canvas'), im, f, nm || horseName(), tw || 480).toDataURL('image/png'));
        if (hsImgs[f] === false || Date.now() - t0 > 8000) return ng(new Error('no sign ' + f)); setTimeout(go, 50); };
      go();
    });
  }
  // 押す 所（.tchs）：看板の 場所（ズームに 合わせる）・変えられる 時 だけ
  function hsFrame(Z, ZX, ZY, hid) {
    if (!hsBtn || !stW) return;
    const ed = !hid && hnCan(), nm = horseName();
    if (ed !== hsEd) { hsEd = ed; hsBtn.style.display = ed ? '' : 'none'; hsPos = ''; }
    if (nm !== hsNm) { hsNm = nm; hsBtn.setAttribute('aria-label', `馬の名前の看板「${nm}」（押すと名前を変えられるよ）`); }
    if (!ed) return;
    const k = stW / W, x = ((HS.x - ZX) * Z + W / 2) * k, y = ((HS.y - ZY) * Z + H / 2) * k, w = HS.w * Z * k, h = HS.h * Z * k;
    const pos = [x, y, w, h].map(v => v.toFixed(1)).join(','); if (pos === hsPos) return; hsPos = pos;
    hsBtn.style.width = w.toFixed(1) + 'px'; hsBtn.style.height = h.toFixed(1) + 'px'; hsBtn.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  }
  function msg(txt, sec) {
    const m = ov.querySelector('.tcmsg'); m.textContent = txt; m.classList.add('on');
    clearTimeout(msg._t); msg._t = setTimeout(() => m.classList.remove('on'), (sec || 2.6) * 1000);
  }

  // ---------- 馬 ----------
  // 第4.168版（まさちゃん 2026/11/14 01:26「幻の馬と神様馬の大きさを、いつもの馬と同じ大きさに合わせる。※足の形、動き方も全て一緒にして！あくまで、外見が違うだけにして！
  //   動き方や行動についても！」）：幻の馬・神様馬が いつもの 馬と ちがうのは 見た目（形の 絵・目の 光・紙の 明るさ・フィールドの 光）だけ。
  //   ・大きさ＝いつもの 馬の いまの 大きさ（scaleOf：お世話の 回数で 育つ 6段。前は いつも 1.7倍 ＝ BIG）。育つ ときは いっしょに 大きく なる（growCheck）
  //   ・足の 形（立ち方）＝形の まま。前は 神様馬 だけ 肩幅と 足の 場所を 広げて いた（STANCE_KAMI：ひづめを 左右 0.3 へ ＝ がに股）→ やめた（ひづめは 形の まま ±0.11〜0.15：いつもの 馬と 同じ ぐらい）
  //   ・動き方・行動＝いつもの 馬と 同じ 所を 通る（tc_horse.js は 大きさが 1.3倍より 大きい 馬 だけ「どっしり 歩く」・1.4倍より 大きい 馬は「走らない」＝ もう 当たらない）。
  //     うんちも いつもの 馬と 同じ（テスト版の 道具も 幻の馬・神様馬で 使える）
  function horseSpec(v) {                              // v：来て いる 馬（省くと いまの st.visit・null＝いつもの 馬：第4.251版の 先読み）
    if (v === undefined) v = st.visit;
    if (v) {
      const k = scaleL(st.lv);
      return v.kind === 'kamisama'
        ? { key: 'kamisama:' + k, name: 'tc_horse_bk_kamisama2', stage: k, eyeGlow: 'gold', lift: 0.14, glowK: 0.45, glowR: 0.7, light: 'divine' }
        : { key: 'maboroshi:' + k, name: 'tc_horse_bk_maboroshi2', stage: k, eyeGlow: 'purple', light: 'abyss' };      // 名前の 2：第4.161版で 直した 形（kisekae/tc/horse_fix.py：神様馬＝マントの 先の 骨・幻の馬＝たてがみの 黒・にじみ）
    }
    const c = COLORS[st.color % COLORS.length], s = stageL(st.lv), k = scaleL(st.lv);      // 第4.252版：見えて いる 段（st.lv：抽選の 間は 上げない）
    return { key: c + s + ':' + k, name: `tc_horse_bk_${c}_s${s}${HFIX[s] || ''}`, old: HFIX[s] ? `tc_horse_bk_${c}_s${s}` : null, stage: k };
  }
  // 第4.168版（まさちゃん 2026/11/14 01:26「二枚目の赤丸の立髪の一部が色がおかしい！直して！」）：2段目の 大きさ（s2）は、たてがみの いちばん うしろの ふさの うしろ半分が
  //   体の 色で ぬられて いた（ぶちの 馬は そこ だけ 白く 見えた）。ふさを たてがみの 色に ぬり直した 絵（tc_c_<色>_s2v2.webp）を 指す 新しい 形の 名前（…_s2v2.json：kisekae/tc/mane_fix.py）を 読む。
  //   形（.bin）と 法線の 絵は 今までと 同じ。新しい 名前が ない とき（前の 素材 だけの 手元の ビルド）は 前の 名前（old）を 読む
  // 第4.322版（まさちゃん 2026/12/29 00:42「直して！」）：4段階目（s4）の しっぽの 内がわに 体の 色の 小さい 所（茶と まだらは オレンジの 点）・5段階目（s5）の しっぽの 折り目に 細い すじが 残って いた
  //   → まわりの しっぽの 毛の 色に ぬり直した 絵（tc_c_<色>_s4v2.webp・_s5v2.webp：kisekae/tc/tail_fix.py。5色とも）。形と 読み方は 2段目と 同じ
  const HFIX = { 2: 'v2', 4: 'v2', 5: 'v2' };
  const hcache = {}, hload = {};
  // 第4.251版（まさちゃん 2026/11/30 01:03「お世話の神様馬と幻の馬の登場と退場のタイミングで重くなるのかカクカクするから改善して直して！」）：
  //   馬の 読みこみで 画面を 止めない。前は 形を ほどく・シェーダー 5つを 作る・4096×4096 の 絵 2まいを ほどいて GPU に わたす を 1コマで して いた（神様馬・幻の馬は 1秒 ちかく 止まる）
  //   ①絵は 読んだ あと 先に ほどいて おく（decode：画面の 外の 係で）・形と 絵は いっしょに 読む ②形を ほどく → 1コマ ③形を 作る（シェーダーは 使い回し：tc_horse.js の prog・
  //   点の 調べ方も 速く した・作る 中身も 5回に 分けて 1コマずつ：createSteps）→ 1コマ ④色の 絵 → 1コマ ⑤その ミップマップ → 1コマ ⑥でこぼこの 絵 → 1コマ ⑦その ミップマップ。
  //   同じ 馬を 2回 読まない（先読みと 重なった とき：hload）
  const gap = () => new Promise(ok => { let d = false; const go = () => { if (!d) { d = true; ok(); } }; try { requestAnimationFrame(() => setTimeout(go, 0)); } catch (e) { } setTimeout(go, 1000); });      // 1コマ ゆずる（画面が うしろで コマが 来ない ときは 1秒）
  const himg = s => s ? new Promise(ok => { const im = new Image(); im.decoding = 'async'; im.onload = () => { (im.decode ? im.decode().catch(() => { }) : Promise.resolve()).then(() => ok(im)); }; im.onerror = () => ok(null); im.src = AP(s); }) : Promise.resolve(null);
  function loadHorse(sp) {
    if (hcache[sp.key]) return Promise.resolve(hcache[sp.key]);
    if (hload[sp.key]) return hload[sp.key];
    const p = (async () => {
      const getMeta = n => fetch(AP(n + '.json')).then(r => { if (!r.ok) throw new Error('horse ' + r.status); return r.json(); });
      const meta = await getMeta(sp.name).catch(e => { if (!sp.old) throw e; return getMeta(sp.old); });
      const [ab, texImg, nrmImg, p1, p2, p3, ...trashImgs] = await Promise.all([fetch(AP(meta.bin || (sp.name + '.bin'))).then(r => r.arrayBuffer()),
        himg(meta.tex), himg(meta.ntex), himg('tc_poop1.webp'), himg('tc_poop2.webp'), himg('tc_poop3.webp'), himg('tc_trash1.webp'), himg('tc_trash2.webp'), himg('tc_trash3.webp'), himg('tc_trash4.webp')]);
      const bin = TCHorse.unz(ab);      // 第4.151版：番号を 詰めた 形（神様馬・幻の馬）は もとの 形に もどす
      await gap();
      const poopImgs = [p1, p2, p3];
      const ho = { base: 175, stage: sp.stage, texImg: null, nrmImg: null, eyeGlow: sp.eyeGlow || null, lift: sp.lift || 0, poopImgs: poopImgs.filter(Boolean), trashImgs, stance: sp.stance || null, glowK: sp.glowK || null, glowR: sp.glowR || null };
      let h;
      if (TCHorse.createSteps) { const it = TCHorse.createSteps(gl, meta, bin, ho); let r = it.next(); while (!r.done) { await gap(); r = it.next(); } h = r.value; }      // 形を 作る 中身も 何回かに 分けて（1つ ごとに 1コマ）
      else h = TCHorse.create(gl, meta, bin, ho);
      await gap(); TCHorse.setTex(h, 'c', texImg, true);      // GPU に わたす（4096×4096 は 重い ので 1まいずつ・ミップマップは つぎの コマ）
      await gap(); TCHorse.setMip(h, 'c');
      await gap(); TCHorse.setTex(h, 'n', nrmImg, true);
      await gap(); TCHorse.setMip(h, 'n');
      hcache[sp.key] = h; return h;
    })();
    hload[sp.key] = p; const done = () => { delete hload[sp.key]; }; p.then(done, done);
    return p;
  }
  // 第4.251版：使わなく なった 馬は 消す（GPU の メモリ：神様馬・幻の馬の 絵は 4096×4096 が 2まい）。のこすのは いまの 馬 ＋ 幻の馬・神様馬が いる 間の いつもの 馬（帰る 瞬間に 止まらない）
  function tidyHorses() {
    const keep = new Set([horseKey]); if (st.visit) keep.add(horseSpec(null).key);
    for (const k of Object.keys(hcache)) if (!keep.has(k)) { const h = hcache[k]; delete hcache[k]; if (h !== HO) TCHorse.dispose(h); }
  }
  // 第4.251版：幻の馬・神様馬が いる 間に、いつもの 馬と いつもの 背景を 先に 読んで おく（トレーニングセンターを 開いた 時に もう 来て いた：帰る 瞬間に 読むと 止まる）。
  //   少し 待って から・お世話の 途中は 待つ。背景は 馬が おわって から（GPU に わたす のを 同じ コマに しない）
  let preT = 0;
  function preloadNormal(wait) {
    clearTimeout(preT); if (!st.visit) return;
    preT = setTimeout(() => {
      if (!st.visit || !built || !gl) return;
      if (!careFree() || busy || resetting) { preloadNormal(2); return; }
      hsImg(tod());      // 第4.254版：いつもの 看板の 絵も 読み始める（馬を 作る 間に 読める）→ 馬の あと・背景の 前に GPU へ（小さい 絵）
      loadHorse(horseSpec(null)).then(() => gap()).then(() => hsWarm(tod())).then(() => gap()).then(() => { if (st.visit && field && field.prefetch) return field.prefetch(tod()); }).catch(() => { });
    }, (wait == null ? 3 : wait) * 1000);
  }
  async function useHorse(first, grow) {               // grow＝育って 大きさ・色が かわった だけ（来て いる 馬は 同じ：降臨の バナーは 出し直さない）
    const sp = horseSpec(); if (sp.key === horseKey && HO) return;
    const h = await loadHorse(sp);
    const nb = TCHorse.brain({ tod: tod(), force: [], stand: false }); nb.rnd = Math.random;
    if (BR) { nb.x = BR.x; nb.y = BR.y; nb.dir = BR.dir; } else { nb.x = 470 + Math.random() * 120; nb.y = 1080 + Math.random() * 90; nb.dir = Math.random() * Math.PI * 2; }
    if (sp.light) nb.light = sp.light;
    nb.poops = (st.poops || []).map(q => Object.assign({ t0: -10, h0: 1.05 }, q));
    nb.trash = BR && BR.trash && BR.trash.length ? BR.trash : (st.trash || []).map(q => trashLive(q));      // ゴミは 馬が かわっても そのまま
    HO = h; BR = nb; horseKey = sp.key;
    if (TCCare.on) TCCare.setHorse(HO, BR);
    if (!first && !grow && TCCare.on) TCCare.special(st.visit ? st.visit.kind : null);
    tidyHorses(); preloadNormal();      // 第4.251版
  }
  // 第4.252版：育つ・色が かわる（growStep：毎コマ）。お世話の 回数が 段を こえて いて（growWant）、抽選が 全部 おわった（growFree）ときに 1回：
  //   段を 上げて（st.lv）・形を 読んで から テロップ・音（tc_se_grow：育ったよ）・きらきら（TCCare.cheer）。抽選の 間に いくつ こえても 1回に まとめる（今の 段まで）。
  //   抽選の 間＝PUSH が 出て いる（まとめて 使う の 間も）・PUSH の 結果の 札・キュインの 合図・ルーレット／チケットの 演出・当たりを わたして いる 途中（st.pend）・お世話チャレンジ。
  //   SWITCH_AT（第4.321版：875回）：次の 色の 子（875 を 引く ＝ 抽選の 間に こえた 分は のこす）・名前は もどす（st.hn）
  let growing = false, growT = 0;      // growT：開いて すぐ（読みこみの 幕の 間）は 待つ
  const growWant = () => !!st && (st.cares >= SWITCH_AT || lvOf(st.cares) > st.lv);
  const lotFx = () => !!(TCCare.on && TCCare.lotFx && TCCare.lotFx());      // 抽選の 演出の 途中（PUSH の 結果の 札・キュインの 合図・押して すぐ・ルーレット／チケット）
  const growFree = () => !growing && !busy && !resetting && !buying && !dropping && careFree() && !(TCCare.on && TCCare.S.push) && !lotFx() && !st.pend && !panelOpen() && !nameIsOpen();
  function growStep() {
    if (!HO || clock() < growT || !growWant() || !growFree()) return;
    growing = true;
    let txt;
    if (st.cares >= SWITCH_AT) {
      st.color = (st.color + 1) % COLORS.length; st.cares = Math.max(0, st.cares - SWITCH_AT); st.lv = lvOf(st.cares); st.gen = (st.gen || 1) + 1; st.hn = ''; runFresh();      // 第4.323版：脚質・達成・出走権は その 馬 だけ（次の 子は はじめから）
      txt = `🎉 お世話 ${SWITCH_AT}回！\n${COLOR_JA[COLORS[st.color]]}の子がやってきたよ`;      // 第4.168版：幻の馬・神様馬が 来て いる 間は、その 馬の 大きさが 新しい 子の 大きさに なる
    } else {
      st.lv = lvOf(st.cares); txt = `🎉 お世話 ${GROW_AT[st.lv - 1]}回！${st.lv === LV_N - 1 ? '一番大きく育ったよ' : '大きく育ったよ'}`;      // 第4.168版：幻の馬・神様馬が 来て いる 間も（大きさは いつもの 馬と 同じ）
    }
    touch(); save();
    useHorse(false, true).catch(() => { }).then(() => {
      growing = false; if (!running) return; growMsgT = clock();
      msg(txt, txt.includes('\n') ? 3.6 : 3.2); SND.se('tc_se_grow.m4a');
      setTimeout(() => { if (TCCare.on && TCCare.cheer) TCCare.cheer(); }, 60);      // 新しい 形を 1コマ 描いて から（頭の 場所が わかる）
    });
  }

  // ---------- 脚質・トレーニング・レース（第4.323版・まさちゃん 2026/12/29 08:23〜08:38）：きまり・絵・窓は tc_run.js ----------
  //   ・5段階目の 大きさ（st.lv 4＝お世話 200回）に 入ると、出走権 6枚と「トレーニング」「レースへ出走する」が 解放。それまでは 鍵（押すと「お世話をして馬を成長させよう！」）
  //   ・脚質の メーター・10こ 達成の 回数・出走権・着順（st.run）は その 馬 だけ：次の 子に なったら はじめから（「この馬で完結させて！」）。神様馬・幻の馬が いる 間は ボードも ボタンも 出さない（数は いつもの 馬の まま 進む）
  const runOpen = () => !!st && st.lv >= TCRun.RULE.openLv;
  const openLeft = () => Math.max(0, TCRun.RULE.openAt - st.cares);
  const racePend = () => !!(st && st.race && !st.race.fin);      // 出走の 途中（続きが 見られる）
  let growMsgT = -9, racing = false;
  function runFresh() { st.run = TCRun.fresh(); st.tr = 0; st.trAt = tnow(); if (TCCare.on) { const S = TCCare.S; S.tr = S.trShow = 0; S.trDrainT = null; S.gs = 'heart'; } TCRun.fitReset(); }
  function gaugeSync() {                                // お世話の 画面が かえた ハートと トレーニングトークンを 写す。10こに なった ＝ 達成 1回（時間で たまる ぶんは 7こ・9こまで ＝ ここでは ならない）
    const S = TCCare.S, M = TCCare.RULE.max;
    if (S.heart !== st.heart) { if (S.heart >= M && (+st.heart || 0) < M) st.run.bond += 1; st.heart = S.heart; touch(); }
    if (S.tr !== st.tr) { if (S.tr >= M && st.tr < M) st.run.train += 1; st.tr = S.tr; touch(); }
  }
  function runStep(t) {                                 // 1コマ：5段階目の 大きさに なった → 出走権・お知らせ（育った お知らせの あと）／メーターの 動き
    const R = st.run;
    if (!R.got && runOpen()) { R.got = 1; R.tell = 1; R.tk = TCRun.RULE.tickets - R.places.length; st.trAt = tnow(); touch(); save(); }
    if (R.tell && !st.visit && t > growT && t > growMsgT + 3.8 && growFree()) {
      R.tell = 0; touch(); save(); msg(`🎫 出走権を${R.tk}枚もらったよ！\n「トレーニング」と\n「レースへ出走する」が解放！`, 4.4); SND.se('tc_se_tk_get.m4a'); setTimeout(() => { if (TCCare.on && TCCare.cheer && running) TCCare.cheer(); }, 60);
    }
    TCRun.tick(t, !st.visit && !busy && !lotFx() && !resetting && !growing && !growWant() && TCCare.S.fitK > 0.9);      // 育つ とき（50・100・150・200・250回）は、育ってから 伸びる（育つと お知らせの 札が 消える ので）
  }
  function runUp(i, v) { SND.se('tc_se_kira.m4a'); TCCare.S.fx.push({ k: 'tagUI', t0: clock(), x: 210, y: TCRun.noteY + 42, txt: `${TCRun.STYLE[i]}${v >= TCRun.RULE.full ? 'がMAX！' : 'のメーターUP！'}`, size: 34, dur: 2.0 }); }
  // 第4.331版：回数カウンターの 数が スイッチの 段（仲良し 10・20・30回／トレーニング 5・10・15回）に とどいた
  function swUp(name, lv, max) { SND.se('tc_se_kira.m4a'); TCCare.S.fx.push({ k: 'tagUI', t0: clock(), x: 210, y: TCRun.noteY + 42, txt: `${name}${lv >= max ? 'がMAX！' : lv > 1 ? 'がUP！' : 'がON！'}`, size: 34, dur: 2.4 }); }
  function lockMsg(what) { const n = openLeft(); msg(`🔒 お世話をして\n馬を成長させよう！\n5段階目の大きさになったら\n${what}よ${n > 0 ? `\n（お世話あと${n}回）` : ''}`, 3.8); }
  function runTap(k) {                                  // 押した（tc_care.js の press）
    if (k === 'lockTrain') lockMsg('トレーニングができる');
    else if (k === 'fit') { if (!busy && !panelOpen()) TCRun.panel(); }
    else if (k === 'race') raceTap().catch(() => { });
  }
  function trainGo(back) { gaugeSync(); save(); TCRun.train(COLORS[st.color % COLORS.length], () => { mustDraw = 3; back(); }); }      // もらえる 数は もう 決まって 保存ずみ → 動画 → ゲージへ
  // 第4.330版：馬バトル（tc_duel.js）＝ 友達や ネットの 相手と 競走する。入口は「レースへ出走する」の 窓。出走権は 使わない・5段階目の 大きさの 馬だけ
  const DUEL = {
    ov: () => ov, box: () => ov.querySelector('.tcwr'), horse: () => ({ name: horseName(), coat: TCRun.COAT[COLORS[st.color % COLORS.length]] || TCRun.COAT.brown, bond: st.run.bond, training: st.run.train, meters: st.run.m.slice() }),
    record: () => ({ win: st.hb.win, lose: st.hb.lose }), count: win => { st.hb[win ? 'win' : 'lose'] += 1; touch(); save(); },
    tickets: () => st.hb.tk, room: () => Math.max(0, TOKEN_MAX - stockNow()), use: () => BUY.useTicket(),
    win(key) { const h = st.hb; if (h.got.includes(key)) return false; h.got = h.got.concat(key).slice(-60); h.tk = Math.min(999, h.tk + 1); touch(); save(); return true; },      // すぐ 対戦で 勝った：チケット 1枚（同じ 試合は 1回 だけ）
    pend: p => { st.hb.pend = p ? { mid: p.mid, g: p.g, win: typeof p.win === 'boolean' ? p.win : null } : null; touch(); save(); }, pending: () => st.hb.pend,
    se: k => SND.se({ button: 'tc_se_button.m4a', join: 'tc_se_piron.m4a', win: 'tc_se_dedeen.m4a' }[k] || 'tc_se_button.m4a'), bgm: on => { if (running) SND.bgm(on ? 'none' : null); },
    onClose: () => { racing = false; busy = false; mustDraw = 3; lastT = null; }
  };
  function duelOpen() { if (!running || busy || racing || st.visit || !runOpen()) return; racing = busy = true; gaugeSync(); save(); TCDuel.open(); if (!TCDuel.isOpen()) racing = busy = false; }
  async function duelRecover() { if (await TCDuel.recover()) later.push(() => msg(`🎫 前の「すぐ対戦」で勝っていたよ！\nお世話トークン${TCDuel.TK}個チケットを\n1枚もらったよ`, 3.8)); }
  async function raceTap() {
    if (racing || busy || !TCCare.on) return;
    if (racePend()) { await raceRun(); return; }          // 途中の レース：出走権は もう 使って ある
    if (!runOpen()) { lockMsg('レースに出られる'); SND.se('tc_se_wait.m4a'); return; }
    if (st.race) { racePay(st.race); return; }            // 前の レースの ポイントが まだ 台帳に 入って いない
    if (!buyShow()) return;                             // お世話・PUSH・当たりの 演出・馬の 入れかえの 途中で ない とき だけ
    const over = TCRun.over(st.run) || st.run.tk < 1, go = await TCRun.confirm(over ? { over: true } : { round: TCRun.round(st.run), tk: st.run.tk });      // 第4.330版：6戦 おわった あとも 馬バトルは できる
    if (go === 'duel') { duelOpen(); return; }
    if (!go || over) return;
    if (!running || busy || st.race || st.visit || st.run.tk < 1 || !runOpen()) return;
    // 出走権を 1枚 使う・レースの 中身（乱数）を 決めるのは 1回の 保存で（途中で 閉じても 出走権だけ へらない・引き直せない）
    st.run.tk -= 1; st.race = TCRun.entry({ gen: st.gen || 1, name: horseName(), color: COLORS[st.color % COLORS.length], run: st.run, pts: st.rw.pts });
    if (testRace && testOn()) {                          // テスト版の 道具：1着・負け・応援（cheer＝押すと 発動して 逆転・cheer0＝発動する けれど 逆転しない）
      for (let i = 0; i < 5000 && TCRun.outcome(st.race).won !== (testRace === 'win'); i++) st.race.rolls = st.race.rolls.map(() => Math.random());
      const q = { lose: [0.5, 0.5], cheer: [0.01, 0.01], cheer0: [0.01, 0.9] }[testRace]; if (q) st.race.cheer.rolls = [q, q, q].map(v => v.slice()); testRace = '';
    }
    touch(); save();
    await raceRun();
  }
  async function raceRun() {
    const E = st.race; if (!E || E.fin || racing) return; racing = true; busy = true;
    if (E.gen === (st.gen || 1) && !st.visit) { E.profile.name = horseName(); TCRun.fit(E); touch(); }      // 馬の 名前は いまの 看板の 名前
    SND.bgm('none'); let why = 'err';
    try { why = await TCRun.race(E, rank => raceDone(E, rank), () => { touch(); save(); }); } catch (e) { why = 'err'; }      // 応援を 押した 所は その場で 保存
    racing = false; busy = false; mustDraw = 3; SND.bgm(null); lastT = null; if (!running) return;
    if (E.fin) {
      const F = E.fin, n = TCRun.ROUNDS[E.at].name, left = E.gen === (st.gen || 1) ? st.run.tk : 0, tail = left > 0 ? `\n（出走権あと${left}枚）` : '\n6戦おつかれさま！';
      msg(F.rank === 1 ? `🏆 ${n} 1着！${F.flip ? '\n応援が届いて逆転したよ！' : ''}\n${F.prize.toLocaleString('ja-JP')}P GET！${tail}` : `${n} ${F.rank}着！\nよく頑張ったね${tail}`, 4.2); if (F.rank === 1) { SND.se('tc_se_dedeen.m4a'); setTimeout(() => { if (TCCare.on && TCCare.cheer && running) TCCare.cheer(); }, 60); }
    } else if (why === 'err') msg('レースを読み込めなかったよ\nもう一度「レースへ出走する」を\n押してね（出走権は減らないよ）', 4.2);
    else msg('レースの続きは\n「レースへ出走する」から\n見られるよ', 3.2);
  }
  function raceDone(E, rank) {                          // 着順が 決まった（レースの 画面から 1回）。1着か どうかと ポイントは ここで 計算する
    if (E.fin) return; const r = TCRun.outcome(E); rank = r.won ? 1 : Math.max(2, rank);
    E.fin = { rank, prize: r.prize, flip: !!r.flip }; st.rw.n += 1; st.rw.pts += r.prize; if (r.won) st.rw.win += 1;
    if (E.gen === (st.gen || 1) && st.run.places.length === E.at) st.run.places.push(rank);
    touch(); save(); racePay(E);
  }
  function racePay(E) {                                 // ポイントを わたす：台帳に 入った ことを 見てから st.race を 消す（途中で 閉じても 次に 開いた ときに もう一度・同じ id は 1回 だけ）
    const done = () => { if (st.race && st.race.raceId === E.raceId) { st.race = null; touch(); save(); } ptSoon(); };
    if (!(E.fin.prize > 0)) { done(); return; }
    const w = window.TengelWallet; if (!w || typeof w.grant !== 'function') return;
    Promise.resolve(w.grant(E.raceId, E.fin.prize, `トレーニングセンターのレース（${TCRun.ROUNDS[E.at].name}）`, tcOpen)).then(ok => { if (ok || (w.events && w.events().some(e => e.id === E.raceId))) done(); }).catch(() => { });
  }

  // ---------- ゴミ ----------
  function trashItems(sd) {                            // 山の 中身（種から いつも 同じ）：2〜4こ・4つの 絵を まぜる
    let a = sd >>> 0; const r = () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; };
    const n = 2 + Math.floor(r() * 3), items = [];
    for (let i = 0; i < n; i++) { const k = Math.floor(r() * 4) % 4, an = r() * Math.PI * 2, rad = i === 0 ? 0.06 : 0.16 + 0.2 * r(); items.push({ k, dx: Math.cos(an) * rad, dy: Math.sin(an) * rad, r: r() * Math.PI * 2, w: TRASH_W[k] * (0.86 + 0.28 * r()), d: i * 0.08 }); }
    return items;
  }
  const trashLive = (q, t0) => Object.assign({ x: q.x, y: q.y, sd: q.sd, items: trashItems(q.sd) }, t0 != null ? { t0 } : {});      // 描く 形（tc_horse.js の drawTrash）
  function trashSpots(rnd, hx, hy) {                   // 5か所：歩ける 所の 中・たがいに はなれて いる・馬の 足もと では ない
    const out = [];
    for (let k = 0; k < 400 && out.length < TRASH_N; k++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()), x = Math.round(526 + Math.cos(a) * r * 350), y = Math.round(1110 + Math.sin(a) * r * 265);
      const far = (px, py, d) => Math.hypot(x - px, (y - py) * 2) >= d;
      if (out.every(q => far(q.x, q.y, k < 300 ? 230 : 150)) && (hx == null || far(hx, hy, 170))) out.push({ x, y, sd: Math.floor(rnd() * 4294967296) >>> 0 });
    }
    return out;
  }
  function spawnTrash(t, quiet) {                       // 散らばる（開いて いる ときは ひらひら 落ちて くる）
    st.trash = trashSpots(Math.random, BR && BR.x, BR && BR.y); touch(); save();
    if (BR) BR.trash = st.trash.map((q, i) => trashLive(q, quiet ? null : t + i * 0.16));
    if (!quiet) { SND.se('tc_se_paper.m4a', 0.7); msg('🍂 ゴミが出たよ！\nお掃除しよう', 2.8); }
  }
  function trashStep(gms, t) {                          // 1コマ：片付いた → 次の 時刻／時刻が 来た → 散らばる／お世話の 画面へ「あと 何秒」
    if (BR && BR.trashDone) { BR.trashDone = false; st.trash = []; st.trashAt = gms + TRASH_MIN * 60000; touch(); save(); }
    if (BR && !st.trash.length && gms >= st.trashAt && !busy && !resetting && careFree() && !panelOpen() && !(BR.trash && BR.trash.length)) spawnTrash(t, t < 4);
    if (TCCare.on) TCCare.S.trashIn = st.trash.length ? 0 : Math.max(0, st.trashAt - gms) / 1000;
  }

  // ---------- 閉じて いる 間の うんち（第4.320版）----------
  //   まさちゃん 2026/12/27 09:17「トレーニングセンターのお世話トークンが25個溜まったら、通知をオンにしている人には、トレーニングセンターのお馬さんがお腹が減ってるよ！って通知送るようにしてほしい！金のうんちをした時も、トレーニングセンター、何やらうんが良さそうだ！みたいな通知がユーザーに届くようにしてほしい！」
  //   ・前は うんちを するのは トレーニングセンターを 開いて いる 間 だけ（2分ごとに P_POOP）＝ 閉じて いる 人に 金のうんちの お知らせを 出せない。
  //     → 閉じて いる 間も 同じ きまりで する（2分ごとに 1/7・金は 1/20・地面に POOP_MAX こ まで）
  //   ・いつ するか・金か どうかは 閉じる とき（pause）に くじを ひいて 決めて おく（st.pq＝[{ at：もどらない 時計の 時刻, g：1＝金 }]）＝ その 時刻の お知らせを 先に iPhone に 入れて おける（tc_launch.js の TCCareNotify）
  //   ・開いた とき（resume）：もう した ぶんは 地面に 出す（お世話の 途中は 待つ：awayStep）・まだの ぶんは すてる（開いて いる 間は 今までどおり chance。前の くじは つぎの 2分に かかわらない ので 当たりやすさは かわらない）
  const POOP_MAX = 3; let testNoti = '';
  function awayPlan(now) {
    const due = (Array.isArray(st.pq) ? st.pq : []).filter(q => q && +q.at <= now), out = due.slice(0, POOP_MAX);      // まだ 地面に 出して いない ぶん（お世話の 途中で 閉じた）は のこす
    for (let k = 1, left = POOP_MAX - (st.poops || []).length - out.length; k <= 1500 && left > 0; k++) if (Math.random() < P_POOP) { out.push({ at: now + k * TICK * 1000, g: Math.random() < P_GOLD ? 1 : 0 }); left--; }
    if (testNoti) {      // テスト版の 道具：10秒後に お知らせ（tc_test.js の「10秒後に…」）
      if (testNoti === 'gold') { if (BR && (BR.poops || []).length >= POOP_MAX) BR.poops.length = POOP_MAX - 1; st.poops = (st.poops || []).slice(0, POOP_MAX - 1); st.pq = [{ at: now + 10000, g: 1 }]; }
      else { st.stock = TOKEN_MAX - TOKEN_STEP; st.stockAt = now + 10000 - TOKEN_MIN * 60000; if (TCCare.on) TCCare.S.stock = TCCare.S.stockShow = st.stock; st.pq = []; }
      testNoti = ''; touch(); return;
    }
    st.pq = out; touch();
  }
  function awaySpot() {      // 落ちて いる 所：歩ける 所の 中・ゴミと ほかの うんちから はなれて いる・馬の 足もと では ない
    let x = 526, y = 1110;
    for (let k = 0; k < 200; k++) {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()), d = k < 150 ? 130 : 80; x = Math.round(526 + Math.cos(a) * r * 340); y = Math.round(1110 + Math.sin(a) * r * 255);
      const far = q => Math.hypot(x - q.x, (y - q.y) * 2) >= d;
      if ((st.trash || []).every(far) && (BR.poops || []).every(far) && Math.hypot(x - BR.x, (y - BR.y) * 2) >= 190) break;
    }
    return { x, y };
  }
  function awayStep(gms) {
    const q = st.pq; if (!Array.isArray(q) || !q.length || !BR || !HO || busy || resetting || !careFree()) return;
    const due = q.filter(z => z && +z.at <= gms); st.pq = []; touch(); let gold = false;
    due.forEach(z => {
      if ((BR.poops || []).filter(p => !p.sw).length >= POOP_MAX) return;
      const img = Math.floor(Math.random() * 3) % 3, s = awaySpot(); if (z.g) gold = true;
      BR.poops = (BR.poops || []).concat({ x: s.x, y: s.y, img, t0: -10, h0: 1.05, w: [0.3, 0.5, 0.42][img] * ((HO.opt && HO.opt.stage) || 1), gold: !!z.g });
    });
    if (gold) luckMsg();
  }
  const luckMsg = () => msg('✨ 何やらうんが\n良さそうだ！\nお掃除してみよう', 3.6);      // 金のうんちが ある（開いて いる 間に した とき・閉じて いる 間に した とき）

  // ---------- 2分ごとの チャンス・トークン・時間帯・幻の馬／神様馬 ----------
  function fieldName() { return st.visit ? (st.visit.kind === 'kamisama' ? 'divine' : 'abyss') : tod(); }
  async function syncField() {
    const f = fieldName();
    if (field.field !== f) { await field.setField(f); }
    paintBg(f); SND.field(f);
  }
  function paintBg(f) {                                 // 画面の 上下の すき間：いまの フィールドを ぼかして しく
    const bg = ov && ov.querySelector('.tcbg'); if (!bg || bg.dataset.f === f) return;
    bg.dataset.f = f; bg.style.backgroundImage = `url("${AP(`tc_field_${f}.webp`)}")`;
  }
  function chance(t) {                                  // 2分ごと：高確ゾーン・うんち（幻の馬・神様馬は 馬の リセットの とき だけ：第4.144版）
    const now = Date.now();
    if (Math.random() < P_HIGH) { const S = TCCare.S; S.high = HIGH_N; S.highBump = t; S.fx.push({ k: 'luck', t0: t, dur: 2.6 }); SND.se('tc_se_luck.m4a'); st.high = HIGH_N; touch(); }
    if (Math.random() < P_POOP && BR && (BR.poops || []).length < POOP_MAX) BR.poopReq = true;          // 第4.156版：馬は もう ねない（前は ねて いる 間は しなかった）
    void now;
  }
  async function startVisit(kind) {
    st.visit = { kind, until: tnow() + VISIT_MIN * 60000, el: 0 }; st.rs = { n: 0, at: 0, el: 0 }; st.hn = ''; touch(); save();      // 第4.252版：馬が 切り替わる → 名前は もどす（いる 間は「神様馬」「幻の馬」）
    await useHorse(); await syncField();
    msg(kind === 'kamisama' ? '✨ 神様馬がやってきた！' : '🌙 幻の馬がやってきた！', 3.0);
  }
  async function endVisit() {
    st.visit = null; st.rs = { n: 0, at: 0, el: 0 }; st.hn = ''; touch(); save();      // 第4.252版：いつもの 馬に もどる →「テンゲルのお馬さん」
    await useHorse(); await syncField();
    msg('また来てね… と帰っていったよ', 2.6);
  }
  // ---------- 馬の リセット（第4.144版）----------
  const careFree = () => !TCCare.on || (TCCare.S.phase === 'idle' && !TCCare.S.mode && !TCCare.S.busy && !TCCare.S.chooser);      // お世話（撫でる・呼ぶも）の 動きの 途中で ない
  // 第4.159版：お世話の あとの PUSH が 出て いる 間
  //   ・careIdle（PUSH も「途中」）：テスト版の 道具箱 だけ（PUSH を 押して から 次へ）
  //   ・時間で おきる こと（馬の リセット・幻の馬／神様馬の タイムリミット・ゴミ）は PUSH が 出た ままでも 進む（careFree）。
  //     PUSH を 押さずに 置いて おくと タイムリミットが 止まる、という 抜け穴を 作らない（神様馬を 帰さずに トークンを ためて から まとめて 押す、が できて しまう）。
  //     馬を 入れかえるのは 当たりを わたし おわって から（st.pend が ない：ルーレット当選の キュインキュイーンの 間・演出の 間は 入れかえない）
  const careIdle = () => careFree() && !(TCCare.on && TCCare.S.push);
  const panelOpen = () => !!((window.TCPlan && TCPlan.isOpen && TCPlan.isOpen()) || (window.TCGuide && TCGuide.isOpen && TCGuide.isOpen()) || (window.TCTest && TCTest.isOpen && TCTest.isOpen()) || (window.TCBuy && TCBuy.isOpen && TCBuy.isOpen()) || (window.TCDrop && TCDrop.isOpen && TCDrop.isOpen()) || TCRun.isOpen() || TCDuel.isOpen());
  const rsLeft = gms => (st.rs.at ? Math.max(0, Math.min((st.rs.at + RESET_MIN * 60000 - gms) / 1000, RESET_MIN * 60 - (+st.rs.el || 0))) : null);      // タイマーの のこり（秒）・まだ 動いて いなければ null
  const visitLeft = gms => (st.visit ? Math.max(0, Math.min((st.visit.until - gms) / 1000, VISIT_MIN * 60 - (+st.visit.el || 0))) : null);              // タイムリミットの のこり（秒）
  const drawMax = () => (st.visit ? VISIT_DRAWS[st.visit.kind] || 0 : 0);                                       // いまの 馬の 抽選の 上限（いつもの 馬は 0＝上限 なし）
  const drawLeft = () => { const m = drawMax(); return m ? Math.max(0, m - (st.rs.n || 0)) : Infinity; };      // あと 何回 抽選 できるか
  let resetting = false, capT = null;
  function resetStep(gms, dt, t) {
    const rs = st.rs;
    if (rs.at) rs.el = (+rs.el || 0) + dt;
    if (!rs.at && rs.n >= RESET_CARES && careFree() && !busy) { rs.at = gms; rs.el = 0; touch(); save(); }      // 5回めの お世話が おわった → タイマーが 動く
    // 第4.168版：抽選の 上限（幻の馬 10回・神様馬 5回）を つかい切った → 結果を 見せて（CAP_WAIT 秒）・当たりを わたし おわって・PUSH が 消えて から 帰る
    const capped = drawLeft() < 1;
    if (!capped) capT = null; else if (capT == null) capT = t;
    const capGo = capped && t - capT >= CAP_WAIT && !(TCCare.on && TCCare.S.push);
    if ((capGo || (rs.at && rsLeft(gms) <= 0)) && t > 3 && careFree() && !st.pend && !busy && !panelOpen() && !resetting && !lotFx() && !growing) { resetting = true; capT = null; doReset().catch(() => { }).finally(() => { resetting = false; }); }      // 第4.252版：抽選の 演出の 途中・育つ 途中は 待つ
  }
  let forceNext;                               // テスト 用：次の リセットの 抽選の 結果を 決めて おく（_t.force）
  function nextHorse() {                       // 次の 馬の 抽選（null＝いつもの 馬）
    if (forceNext !== undefined) { const f = forceNext; forceNext = undefined; return f; }
    const r = Math.random(); return r < P_KAMI ? 'kamisama' : r < P_KAMI + P_MAB ? 'maboroshi' : null;
  }
  async function doReset() {
    const next = nextHorse();
    st.rs = { n: 0, at: 0, el: 0 }; touch();
    if (next) await startVisit(next);            // 幻の馬・神様馬が やってくる（いま いる 馬と 同じ でも 新しく 来た ことに する：タイムリミットは はじめから）
    else if (st.visit) await endVisit();         // 幻の馬・神様馬は 帰る → いつもの 馬
    else save();                                 // いつもの 馬の まま
    return next;
  }
  function draw() {                                    // お世話の 抽選を 1回 ひく（当たり か null）
    const S = TCCare.S, hi = S.high > 0, k = hi ? HIGH_X : 1;
    if (hi) { S.high -= 1; S.highBump = clock(); st.high = S.high; touch(); }
    if (testPrize !== undefined) { const z = testPrize; testPrize = undefined; return z ? JSON.parse(JSON.stringify(z)) : null; }      // テスト版の 道具で 決めた 結果（1回 だけ）
    if (testList.length) { const z = testList.shift(); return z ? Object.assign(JSON.parse(JSON.stringify(z)), z.k === 'tk' && !z.n ? { n: 1 } : {}) : null; }      // 第4.173版：テスト版の 道具で ならべた 結果（お世話チャレンジ：玉ごとに 1つ）
    const r = Math.random(); let a = 0, tab = st.visit ? PRIZES_VISIT[st.visit.kind] || PRIZES : hi ? PRIZES_HIGH : PRIZES;      // 第4.280版：高確ゾーンは 前の 表（確率を かえない）
    for (const [p, z] of tab) { a += p * k; if (r < a) return Object.assign({}, z, z.k === 'tk' ? { n: tkCount() } : {}); }
    return null;
  }
  function tkCount() { const r = Math.random(); return r < 1 / 8 ? 3 : r < 1 / 8 + 1 / 3 ? 2 : 1; }
  // 第4.140版（バグ直し）：当たりは お世話の はじめに 決まって、お世話の 演出が おわってから 出る。その 間に アプリを 閉じると、当たりが 消えて いた（トークンは 使った のに）。
  //   ルーレット・チケットの 演出の 途中で 閉じても 同じ。→ 決まった 当たりを すぐ 保存（st.pend）して、わたし おわったら 消す。
  //   アプリを 開き直した ときに 残って いたら、その ときに わたす（init）。同じ 当たりを 2回 わたさない：ポイントは 台帳の id（同じ id は 1回だけ）・チケットは 足すのと 消すのを 1回の 保存で
  function prep(z) {                                   // 当たりの 中身（番号・ルーレットの 止まる 所・特化ゾーンの 上乗せ）を 決める：PUSH でも お世話チャレンジでも 同じ
    z.id = 'tc-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36);
    if (z.k === 'rt') { const ab = z.v || RT[z.tier] || RT.normal; if (z.win == null) z.win = Math.random() < 0.5 ? 0 : 1; z.a = ab[0]; z.b = ab[1]; }      // ルーレットの 止まる 所も ここで 決める（50%ずつ）
    if (z.k === 'zn') { z.n = z.n == null ? zoneRoll() : Math.max(0, Math.min(ZONE.max, Math.round(+z.n) || 0)); z.v = zoneV(z.n); }      // 特化ゾーン：何回 上乗せ できるか（1回ごとに 60%）と 合計も ここで 決める
    if (z.k === 'gk') z.v = GEKI.v;                                  // 第4.175版：激馬熱馬（40,000P）
    if (z.k === 'ct') z.x = +z.x === 2 || +z.x === 5 ? +z.x : (Math.random() < 0.5 ? 2 : 5);      // 第4.280版：バトルコイン増幅チケット ×2 か ×5（半分ずつ）
    return z;
  }
  function lottery() {                                 // tc_care.js が お世話の たびに よぶ
    const z = draw(); if (!z) return null;
    if (st.pend) give(st.pend);                                  // 前の 当たりが まだ なら 先に わたす
    if (TCCare.on && TCCare.S.stock !== st.stock) st.stock = TCCare.S.stock;      // 使った トークンも いっしょに 保存（当たり だけ 残って トークンが もどる ことが ない ように）
    prep(z);
    st.pend = JSON.parse(JSON.stringify(z)); touch(); save();
    return z;
  }
  // 当たりを わたす（ポイント → 台帳・チケット → 数を 足す）。返り値＝わたした ポイント（チケットは 0）
  function give(z) {
    if (!z) return 0;
    let v = 0;
    if (z.k === 'pt') { v = +z.v || 0; grant(v, 'トレーニングセンターのお世話', z.id); }
    else if (z.k === 'rt') { const ab = z.a != null ? [z.a, z.b] : (z.v || RT[z.tier] || RT.normal); v = ab[z.win ? 1 : 0]; grant(v, 'トレーニングセンターのルーレット', z.id); }
    else if (z.k === 'zn') { v = +z.v > 0 ? +z.v : zoneV(z.n); grant(v, 'トレーニングセンターのポイント特化ゾーン', z.id); }
    else if (z.k === 'gk') { v = GEKI.v; grant(v, 'トレーニングセンターの激馬熱馬', z.id); }
    else if (z.k === 'tk') st.tickets = (st.tickets || 0) + (z.n || 1);
    else if (z.k === 'ct') { const x = +z.x === 5 ? 5 : 2; if (window.TengelCTix) window.TengelCTix.add(x, 1, z.id || null); }      // 第4.280版：同じ 当たり（id）は 2回 足さない
    if (st.pend && (!z.id || st.pend.id === z.id)) st.pend = null;
    if (z.id && st.dp && Array.isArray(st.dp.holds)) st.dp.holds = st.dp.holds.filter(q => q.id !== z.id);      // 第4.173版：お世話チャレンジの 保留（わたすのと 消すのを 1回の 保存で ＝ 2回 わたさない）
    if (z.id && st.sh && Array.isArray(st.sh.holds)) st.sh.holds = st.sh.holds.filter(q => q.id !== z.id);      // 第4.280版：射的抽選の 保留も 同じ
    touch(); save();
    return v;
  }
  async function onPrize(z) {                           // 当たり（お世話の 演出が おわってから）
    if (z.k === 'pt') { give(z); return; }
    if (busy || !window.TCFX) { give(z); if (ov) paintHead(); return; }      // 演出を 出せない ときも 当たりは わたす（前は 消えて いた）
    busy = true; TCCare.roulette(true);
    try { await prizeFx(z); } finally { busy = false; TCCare.roulette(false); }
  }
  // ルーレット・ポイント特化ゾーン・チケットの 演出 → おわったら（途中で 閉じても）わたす。返り値＝わたした ポイント（チケットは 0）。
  //   PUSH の 当たり（onPrize）と お世話チャレンジの「保留結果を見る」（第4.173版：DROP.show）が 同じ ものを 使う
  async function prizeFx(z) {
    let got = 0;
    {
      if (z.k === 'rt') {
        if (z.win == null) z.win = Math.random() < 0.5 ? 0 : 1;
        const [a, b] = z.a != null ? [z.a, z.b] : (z.v || RT[z.tier] || RT.normal);
        SND.preload(z.tier === 'normal' || !z.tier ? ['sfx_big.m4a', 'tc_se_dedeen.m4a'] : ['sfx_big.m4a', 'sfx_sdp4.m4a', 'tc_se_doon.m4a', 'tc_se_boom.m4a']);      // 止まった あとの 音を 回って いる 間に 読んで おく（第4.168版：ノーマルは プチュン・ドーン！！を 使わない＝高い 方は デデーン）
        // 第4.168版：ルーレットの 間は ルーレットの BGM（フィールドの 音は 消す：重ねない）。幻の馬・神様馬の 高い 方は プチュンで 音を 止める（onCut）。おわったら フィールドの 音に もどす
        // 第4.171版（まさちゃん 2026/11/14 17:48「神様馬のルーレット中のBGMはなしで！」）：神様馬の ルーレットの 間は BGM なし（フィールドの 音も ルーレットの BGM も 鳴らさない：
        //   'none'＝音の ない 名前 → いまの 音を 0.3秒で 消す だけ）。音は レバー・カチッ・止まる 音・プチュン・爆発・ドーン！！ だけ
        // 第4.278版（まさちゃん 2026/12/09 00:23「幻の馬ルーレットのBGM消して！」）：幻の馬の ルーレットも 神様馬と 同じ BGM なし。ルーレットの BGM は ノーマルの ルーレット だけ
        SND.bgm(z.tier === 'kamisama' || z.tier === 'maboroshi' ? 'none' : 'roulette');
        try { await TCFX.roulette(cvFx, { th: z.tier, a, b, win: z.win, bg: fieldName(), se: SND.se, onCut: () => SND.bgm('') }); } finally { SND.bgm(null); got = give(z); }      // 第4.159版：止まった あと 安い 方＝デカ的中と 同じ 音・高い 方＝プチュン → ドーン！！と テロップ「大量ポイント」（tc_fx.js）
      } else if (z.k === 'zn') {
        // 第4.165版：ポイント特化ゾーン（tc_fx.js の zone）。何回 上乗せ できるか（z.n）は もう 決まって いる → レバーを 1回ずつ 押して 見せる。おわったら（途中で 閉じても）合計を わたす
        SND.preload(['tc_se_zn_up.m4a', 'tc_se_zn_down.m4a', 'tc_se_rt_lever.m4a', 'sfx_big.m4a', 'tc_se_doon.m4a']);
        try { await TCFX.zone(cvFx, { n: z.n, start: ZONE.start, add: ZONE.add, max: ZONE.max, rate: ZONE.rate, bg: fieldName(), se: SND.se }); } finally { got = give(z); }
      } else if (z.k === 'gk') {
        // 第4.175版：激馬熱馬（tc_fx.js の geki）。PUSH＝押した 瞬間に 赤と 金の プチュン（フィールドの 音は その場で 止める）→ 真っ暗 → 天国の 動画 → テデーンと「40000P獲得」。
        //   お世話チャレンジの「保留結果を見る」から（z.c が ある）＝プチュンは なし（馬バレの 所で もう 見せた）：すっと 暗く して 天国の 動画から。おわったら（途中で 閉じても）40,000P を わたす
        const pc = !z.c;
        SND.preload(GEKI_SE); SND.bgm(pc ? '' : 'none');
        try { await TCFX.geki(cvFx, { v: GEKI.v, se: SND.se, puchun: pc }); } finally { SND.bgm(null); got = give(z); if (ov) paintHead(); }
      } else if (z.k === 'tk') {
        const n = z.n || 1;
        // 第4.159版（まさちゃん 11/12「プチュンしてから今の演出」・11:56「プチュンは、極ど的中と超プレミアム神様的中で使用してたプチュンの演出入れてね！プチュンしたらすぐに扉が落ちてくる演出にして！」）：
        //   押した 瞬間に プチュン（的中の 演出と 同じ 部品）→ 真っ暗に なったら すぐ 扉が 落ちて くる（tc_fx.js の ticket の puchun）
        try { await TCFX.ticket(cvFx, { n, bg: fieldName(), se: SND.se, puchun: true }); } finally { give(z); paintHead(); }
        msg(`🎫 チケット ${n}枚 GET！\n設定の「着せ替え」で\n壁紙${TKO()}%オフか${TKP()}Pを\n選べるよ`, 4.4);      // 第4.141版（11/10 15:52 まさちゃん「壁紙チケット or 8000pにして！」→ 16:08「じゃあ7000pにして！」）
      } else if (z.k === 'ct') {
        // 第4.280版：バトルコイン増幅チケット（チケットと 同じ 扉の 演出・中の 絵は まさちゃんの チケットの 絵 tk_coin.webp・×5／×2 の しるし）
        const x = +z.x === 5 ? 5 : 2;
        try { await TCFX.ticket(cvFx, { n: 1, coin: x, bg: fieldName(), se: SND.se, puchun: true }); } finally { give(z); paintHead(); }
        msg(`🎫 バトルコイン増幅チケット ×${x} GET！\nTENGERカードバトルの\nコンピュータとの対戦・\n決戦調査の前に使えるよ`, 4.6);      // 第4.290版：決戦調査でも 使える
      }
    }
    return got;
  }
  // 第4.168版：合計ポイント（上の 帯の「ポイント」と 同じ 数：TengelWallet.total）。トレーニングセンターの 右上（作戦会議の ボタンの 下）に 出す（tc_care.js の O.points）。
  //   台帳が かわる たび（当たり・トークンの 購入・ほかの 画面での 買い物）に 読み直す（document の 'tengel:wallet'）。まだ 読めて いない ときは null（札は 出さない）
  let ptTotal = null;
  function ptSync() { try { const w = window.TengelWallet; ptTotal = w && typeof w.total === 'function' ? Math.max(0, Math.round(+w.total() || 0)) : null; } catch (e) { ptTotal = null; } return ptTotal; }
  const walletTotal = () => ptTotal;
  document.addEventListener('tengel:wallet', ptSync);
  // 第4.254版（まさちゃん 2026/11/30 14:34「トレーニングセンター抽選中にポイントをゲットしたタイミングで抽選のタップをすると、重くなることがあるから改善して！」）：
  //   トレーニングセンターが 開いて いる 間の 当たりは quiet（台帳に 入れて 保存する だけ：下に かくれて いる 画面は 閉じた ときに 1回 書き直す＝points_ui.js）。
  //   右上の 合計ポイント（ptTotal）は ここで 読み直す（ptSoon：つづけて 当たっても 1コマに 1回）。閉じて いる とき（開いた すぐの 前の 当たり など）は いままで どおり
  const tcOpen = () => !!(ov && ov.classList.contains('on'));
  let ptT = 0;
  function ptSoon() { if (!ptT) ptT = setTimeout(() => { ptT = 0; ptSync(); }, 0); }
  function grant(v, what, id) {
    const w = window.TengelWallet;
    if (w && typeof w.grant === 'function' && v > 0) w.grant(id || ('tc-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36)), v, what, tcOpen).then(ptSoon).catch(() => { });
  }

  // ---------- お世話チャレンジ（第4.173版・まさちゃん 2026/11/14 23:34「トレーニングセンターの抽選を、今のボタンと、もう一つボール落としができるようにしたい！…
  //   パチンコを選択すると5個玉を落とすことができる。お世話トークンが5個以上ある場合は、5回の抽選が終わったら、続けてやる、終わり、を選べるボタンがでてくる。…
  //   確率とかは、今の抽選のままだから4つのどれかに入った時に抽選で当たっていたら中央の先バレ液晶が綺麗に光る！」・23:40「1個1トークン・5マス・（特化ゾーンは）金色」）----------
  //   ・入口：お世話の あとの PUSH の 左下（tc_care.js の PUSHG.dp・O.onDrop）。絵と データ（tc_dp.json・tc_dp_*.webp：リポジトリに 入れない）が 読めて いる とき だけ 出る（dropOk）
  //   ・台の 画面と 流れは tc_drop.js（TCDrop）。ここは 中身：玉 1こ＝お世話トークン 1こ＝お世話 1回（PUSH を 1回 押したのと 同じ：TCCare.dropUse → ev 'token'）・
  //     抽選は PUSH と 同じ くじ（draw：いまの 馬の 表・高確ゾーン・幻の馬／神様馬の 抽選の 上限も 同じ）・当たりの 中身も 同じ 決め方（prep）
  //   ・色（先バレ）：ポイント 10〜300P＝青(1)／ルーレット 1/125＝緑(2)・1/245＝紫(3)・1/399＝赤(4)／幻の馬が いる 間の ルーレット・ポイント特化ゾーン＝金(5)／
  //     神様馬が いる 間の ルーレット・チケット＝虹(6)。くじを ひいた ときに 馬が いたか（z.vis）で 決める。第4.175版：激馬熱馬＝7（馬バレが プチュン → 激馬熱馬の 絵・音は 虹と 同じ）
  //   ・途中で 閉じても なくならない・2回 もらえない：玉を 落とした 瞬間に 当たりを 保存（st.dp.holds）→「保留結果を見る」で わたす たびに 同じ 保存で 消す（give）。
  //     残った まま 閉じた ときは、次に 開いた ときに 台を「保留結果を見る」から 出す（dropResume）。絵が 読めない ときは その場で ぜんぶ わたす（前の PUSH の 当たり st.pend と 同じ）
  //   ・台が 出て いる 間は busy（馬の 入れかえ・タイムリミットは 待つ：当たりの 演出の 間と 同じ）
  const dropTone = z => (!z ? 0 : z.k === 'gk' ? 7 : z.k === 'tk' || z.k === 'ct' ? 6 : z.k === 'zn' ? 5 : z.k === 'rt' ? (z.vis === 'kamisama' ? 6 : z.vis === 'maboroshi' ? 5 : z.tier === 'kamisama' ? 4 : z.tier === 'maboroshi' ? 3 : 2) : 1);
  let dropping = false;
  // 台の 音 14こ（kisekae/tc/snd/sfx_drop.py）：玉が 出る・釘 3つ・コップ・はずれ・保留・かぎ・馬バレ 6色。名前は ここに そのまま 書く（test_iphone_only.py が「鳴らす 音＝入って いる 音」を 見くらべる）
  const DROP_SE = ['tc_se_dp_out.m4a', 'tc_se_dp_peg1.m4a', 'tc_se_dp_peg2.m4a', 'tc_se_dp_peg3.m4a', 'tc_se_dp_cup.m4a', 'tc_se_dp_miss.m4a', 'tc_se_dp_hold.m4a', 'tc_se_dp_open.m4a',
    'tc_se_dp_umb1.m4a', 'tc_se_dp_umb2.m4a', 'tc_se_dp_umb3.m4a', 'tc_se_dp_umb4.m4a', 'tc_se_dp_umb5.m4a', 'tc_se_dp_umb6.m4a'];
  // 第4.175版：激馬熱馬の 音 3つ（kisekae/tc/snd/sfx_geki.py）：プチュン（PUSH と 馬バレの 両方）・天国の 場面・テデーン
  const GEKI_SE = ['tc_se_gk_pchun3.m4a', 'tc_se_gk_heaven.m4a', 'tc_se_gk_tedeen.m4a'];      // 第4.245版：プチュンは オリジナルの 電撃ブラックアウト（pchun2）→ 第4.251版：重低音インパクト（pchun3）
  const dropOk = () => !!(window.TCDrop && TCDrop.ready());
  const dropHolds = () => (st && st.dp && Array.isArray(st.dp.holds) ? st.dp.holds : []);
  // 第4.280版：射的抽選（ウルトラパック）。くじ・トークン・わたし方は お世話チャレンジと 同じ api（mkPlay）・保留は 別の 置き場（st.sh）
  const ultraOwned = () => { try { const w = window.TengelWallet; return !!(w && w.on && w.ultra && w.ultra.owned()); } catch (e) { return false; } };
  // 第4.283版：ウルトラパックを 持った とき（買った・戻した・テスト版の「買ったことにする」）、トレーニングセンターを 開いた まま でも 射的抽選の 絵を 読む → 入口が 2枚の 束に（前は 開き直すまで 出なかった）
  document.addEventListener('tengel:ultra', e => { const d = (e && e.detail) || {}; if (d.owned && window.TCShoot && !TCShoot.ready()) TCShoot.load().catch(() => { }); });
  // 第4.283版（まさちゃん 2026/12/13 00:31「最初から玉落とし抽選の後ろに見えるように設置しておいて！でタップしたらウルトラパックの案内に入るようにして！」）：
  //   ウルトラパックを 持って いない（アプリで 買える とき）も 射的抽選の カードを お世話チャレンジの 後ろに 見せる（tc_care.js の shootLk）→ 押すと ウルトラパックの 案内（points_ui.js の TengelWallet.ultra.guide）。
  //   案内で 買えたら ここで お知らせ（アプリの 知らせは トレーニングセンターの 下に かくれる ので）。持った ときに 射的抽選の 絵を 読む（上の tengel:ultra）→ 入口は いつもの 入れ替え
  const ultraGuideOk = () => { try { const w = window.TengelWallet; return !!(w && w.on && w.ultra && typeof w.ultra.guide === 'function'); } catch (e) { return false; } };
  const shootLocked = () => !!window.TCShoot && ultraGuideOk() && !ultraOwned();
  let guiding = false;
  async function shootGuide() {
    if (guiding || !ultraGuideOk()) return; guiding = true;
    let ok = false; try { ok = await window.TengelWallet.ultra.guide({ from: 'tc' }); } catch (e) { ok = false; }
    guiding = false;
    if (ok && ov) msg('🎉 ウルトラパックを買ったよ！\n射的抽選が遊べるよ\n（左下のカードの入れ替えボタン）', 4.2);
  }
  const shootOk = () => !!(window.TCShoot && TCShoot.ready()) && ultraOwned();
  const shootHolds = () => (st && st.sh && Array.isArray(st.sh.holds) ? st.sh.holds : []);
  // あと 何こ 落とせるか（抽選の 上限）：PUSH と 同じ（drawLeft）。ただし 幻の馬・神様馬の 帰る 時刻（タイムリミット・切り替わりタイマー）を すぎた あとは 0 ＝
  //   台が 出て いる 間は 馬の 入れかえを 待たせる（busy）ので、台を 開いた まま 待って その 馬の 表で ひきつづける 抜け穴を 作らない（閉じたら 馬は 帰る）
  const dropLeft = () => { if (st.visit) { const g = tnow(); if (visitLeft(g) <= 0 || (st.rs.at && rsLeft(g) <= 0)) return 0; } return drawLeft(); };
  // 第4.287版（まさちゃん 2026/12/14 21:46「なんか射的抽選のお皿全部大きくなってて、指示通りになってないよ」→ 答え「当たる前の予告にする」）：
  //   次の 1回の くじを 先に ひいて 保存して おく（st[key].next：{ z, c, vis, test }）。射的抽選は その 色で 飛んで くる お皿の 大きさを 決める（予告：TCShoot の peek）。
  //   ・保存する ＝ アプリを 閉じても 次に 当てた ときに その 結果（見てから 引き直す ことは できない・くじの 順番と 確率は かわらない）
  //   ・幻の馬・神様馬が 来た／帰った（くじの 表が かわった）ときは、まだ 大きく 見せて いない 結果（はずれ・青・緑）だけ 引き直す（大きく 見せた 結果は 消さない）
  //   ・テスト版の 道具で 結果を 決めた ときは その 結果を 先に（道具で 決めた 結果は 台を 閉じたら 消える：shootOpen・dropOpen）
  function pendOk(P) { const vis = st.visit ? st.visit.kind : null; return !!P && !((P.vis !== vis && (P.c || 0) < 3) || (!P.test && (testPrize !== undefined || testList.length))); }
  function pendDraw() { const vis = st.visit ? st.visit.kind : null, test = testPrize !== undefined || testList.length > 0, z = draw(); let c = 0; if (z) { z.vis = vis; c = dropTone(z); } return { z: z || null, c, vis, test }; }
  function pendPeek(key) {
    if (!st[key] || !Array.isArray(st[key].holds)) st[key] = { holds: [] };
    if (!pendOk(st[key].next)) { st[key].next = pendDraw(); touch(); save(); }      // すぐ 保存（閉じて 引き直せない）
    return st[key].next;
  }
  const mkPlay = (key, helpId) => ({
    stock: () => stockNow(),
    left: () => dropLeft(),
    high: () => (TCCare.on ? TCCare.S.high || 0 : 0),
    holds: () => (key === 'sh' ? shootHolds() : dropHolds()).map(z => JSON.parse(JSON.stringify(z))),
    se: (name, gain) => SND.se('tc_se_' + name + '.m4a', gain),
    // 第4.243版：台の 上の「！ 遊び方」→ 使い方（pt_note.js の TengelHelp：お世話チャレンジの 遊び方・色と 当たり・激馬熱馬の 瞬間）。ない ときは 札を 出さない
    help: typeof window !== 'undefined' && window.TengelHelp ? () => { window.TengelHelp.open(helpId); } : null,
    quiet: on => { SND.bgm(on ? '' : null); },      // 第4.175版：激馬熱馬の 馬バレの プチュンの 間は フィールドの 音を 止める（true）→ もどす（false）
    // 玉を 1こ 落とす：トークン −1（お世話 1回に 数えて 保存）→ くじ → 当たりは すぐ 保存。返り値 { ok, z（当たり か null）, c（色 1〜6・はずれは 0） }
    // 第4.287版：次の 1回の 色（0＝はずれ・1〜7）。先に くじを ひいて 保存する（上の pendPeek）。ひけない とき（トークン・上限）は 0
    peek() {
      if (!TCCare.on || TCCare.S.stock < 1 || dropLeft() < 1) return 0;
      try { return pendPeek(key).c || 0; } catch (e) { return 0; }
    },
    drop() {
      if (!TCCare.on || TCCare.S.stock < 1 || dropLeft() < 1) return { ok: false };
      if (!TCCare.dropUse(clock())) return { ok: false };
      if (!st[key] || !Array.isArray(st[key].holds)) st[key] = { holds: [] };
      const had = !!st[key].next, P = pendOk(st[key].next) ? st[key].next : pendDraw();      // 第4.287版：先に ひいた 結果（予告で 見せた 色）を 使う。なければ 今 ひく
      st[key].next = null;
      const z = P.z ? JSON.parse(JSON.stringify(P.z)) : null;
      if (!z) { if (had) { touch(); save(); } return { ok: true, z: null, c: 0 }; }      // 先に ひいた はずれを 使った → 消した ことを 保存（同じ 結果を 2回 使わない）
      prep(z); z.vis = P.vis; z.c = P.c;
      st[key].holds.push(JSON.parse(JSON.stringify(z))); touch(); save();
      try { if (window.TCFX && TCFX.warm) TCFX.warm(z); } catch (e) { /* なし */ }      // 第4.287版：演出の 絵を 先に 読んで おく（保留結果で すぐ・なめらかに）
      return { ok: true, z, c: z.c };
    },
    // 当たりを わたす（「保留結果を見る」）：ポイントは すぐ・ルーレット／特化ゾーン／チケットは いつもの 演出の あと。返り値＝わたした ポイント
    async show(z) {
      if (z.k === 'pt' || !window.TCFX) { const v = give(z); if (ov) paintHead(); return v; }
      return prizeFx(z);
    },
  });
  const DROP = mkPlay('dp', 'drop'), SHOOT = mkPlay('sh', 'shoot');      // 第4.280版：射的抽選（同じ くじ・保留は st.sh）
  // 第4.212版（まさちゃん 2026/11/23 10:12「⑤おもちゃを購入を追加 パチンコとテンゲルカードバトルとポイント解放型にして、3000Pで解放にする！」・答え「1つずつ 3,000P」）：
  //   お世話チャレンジ（玉を 落とす 台）は「おもちゃ」（Pカスタムで 解放・3,000P：points.js の TOYS・COST.toy）。まだ 解放して いない ときは、入口の 札に「解放 3,000P」・
  //   押すと 解放の 窓（points_ui.js の TengelWallet.toy.ask）→ 解放 できたら 台を 開く。抽選（PUSH）は 今まで どおり 解放なしで できる（台は 同じ くじの もう 1つの 遊び方）。
  //   前の 版で 落とした 玉の 当たりが 残って いる とき（dropResume）は、解放して いなくても わたす
  const toyW = () => { try { const w = window.TengelWallet; return w && w.on && w.toy ? w.toy : null; } catch (e) { return null; } };
  const dropLocked = () => { const t = toyW(); return !!t && !t.has('drop'); };
  const toyCost = () => { const t = toyW(); return (t && +t.cost) || 3000; };
  let toyAsking = false;
  function dropTap() {
    const t = toyW();
    if (!t || t.has('drop')) { dropOpen(false); return; }
    if (toyAsking) return; toyAsking = true;
    Promise.resolve(t.ask('drop')).then(ok => { toyAsking = false; if (ok) dropOpen(false); }, () => { toyAsking = false; });
  }
  async function dropOpen(resume) {
    if (dropping || busy || resetting || !built || !dropOk() || !TCCare.on) return false;
    dropping = true; busy = true; TCCare.roulette(true);      // PUSH を かくす・押せなく する（当たりの 演出の 間と 同じ）
    SND.preload(DROP_SE.concat(GEKI_SE));      // 台の 音を 先に 読んで おく（はじめの 玉で 音が おくれない）
    let r = null;
    try { r = await TCDrop.open(stage, DROP, { resume: !!resume || dropHolds().length > 0 }); }      // わたして いない 当たりが 残って いたら、いつでも 先に「保留結果を見る」から
    catch (e) { r = null; }
    finally {
      busy = false; dropping = false; TCCare.roulette(false); testList = [];      // テスト版で 決めた 玉の 結果は 台を 閉じたら 消える
      if (st.dp && st.dp.next && st.dp.next.test) { st.dp.next = null; touch(); save(); }      // 第4.287版：先に ひいて おいた ぶんも
      if (r && r.used > 0) TCCare.pushDone(clock());           // 1こ 以上 落とした → お世話の あとの 抽選は すんだ（PUSH は 消える）
      if (ov) paintHead(); ptSync();
      if (r && !r.aborted && dropHolds().length) later.push(() => { dropResume().catch(() => { }); });      // まだ 残って いる（ふつうは ない）：もう一度 出す
    }
    return true;
  }
  // 前に 閉じた ときに 残った 保留：台を「保留結果を見る」から 出す。絵が 読めない ときは その場で ぜんぶ わたす
  async function dropResume() {
    if (!dropHolds().length || dropping) return;
    let ok = dropOk();
    if (!ok && window.TCDrop) { try { ok = await TCDrop.load(); } catch (e) { ok = false; } }
    if (!dropHolds().length || dropping) return;
    if (ok && !busy && !resetting && TCCare.on) { dropOpen(true); return; }
    if (ok) { later.push(() => { setTimeout(() => dropResume().catch(() => { }), 1500); }); return; }      // 当たりの 演出・馬の 入れかえの 途中：あとで もう一度
    let v = 0, tk = 0, ct = 0;
    for (const z of dropHolds().slice()) { if (z.k === 'tk') tk += z.n || 1; if (z.k === 'ct') ct += 1; v += give(z); }
    if (ov) paintHead();
    later.push(() => msg(`🎁 前の当たり（${[v > 0 ? v.toLocaleString('ja-JP') + 'P' : '', tk > 0 ? 'チケット ' + tk + '枚' : '', ct > 0 ? 'バトルコイン増幅チケット ' + ct + '枚' : ''].filter(Boolean).join('・')}）を受け取ったよ`, 3.6));
  }

  // ---------- 射的抽選（第4.280版：ウルトラパック）----------
  //   入口は お世話チャレンジの 入口と 2枚の 束（tc_care.js：⇄ で 入れ替え・前に 出した 方を おぼえる）。画面と 流れは tc_shoot.js（TCShoot）。
  //   くじ・トークン・わたし方・保留の 保存は お世話チャレンジと 同じ（SHOOT＝mkPlay('sh')：保留は st.sh）。ウルトラパックを 買った 人 だけ（shootOk）
  let shooting = false;
  async function shootOpen(resume) {
    if (shooting || dropping || busy || resetting || !built || !shootOk() || !TCCare.on) return false;
    shooting = true; busy = true; TCCare.roulette(true);
    SND.preload(['tc_se_sh_shot.m4a', 'tc_se_sh_break.m4a'].concat(DROP_SE, GEKI_SE));
    let r = null;
    try { r = await TCShoot.open(stage, SHOOT, { resume: !!resume || shootHolds().length > 0 }); }
    catch (e) { r = null; }
    finally {
      busy = false; shooting = false; TCCare.roulette(false); testList = [];
      if (st.sh && st.sh.next && st.sh.next.test) { st.sh.next = null; touch(); save(); }      // 第4.287版：テスト版の 道具で 決めた 結果は 台を 閉じたら 消える（先に ひいて おいた ぶんも）
      if (r && r.used > 0) TCCare.pushDone(clock());
      if (ov) paintHead(); ptSync();
      if (r && !r.aborted && shootHolds().length) later.push(() => { shootResume().catch(() => { }); });
    }
    return true;
  }
  async function shootResume() {                       // 前に 閉じた ときに 残った 保留：射的の 画面を「保留結果を見る」から（絵が 読めない・ウルトラパックが ない ときは その場で わたす）
    if (!shootHolds().length || shooting) return;
    let ok = !!(window.TCShoot && TCShoot.ready());
    if (!ok && window.TCShoot) { try { ok = await TCShoot.load(); } catch (e) { ok = false; } }
    if (!shootHolds().length || shooting) return;
    if (ok && ultraOwned() && !busy && !resetting && TCCare.on) { shootOpen(true); return; }
    if (ok && ultraOwned()) { later.push(() => { setTimeout(() => shootResume().catch(() => { }), 1500); }); return; }
    let v = 0, tk = 0, ct = 0;
    for (const z of shootHolds().slice()) { if (z.k === 'tk') tk += z.n || 1; if (z.k === 'ct') ct += 1; v += give(z); }
    if (ov) paintHead();
    later.push(() => msg(`🎁 前の当たり（${[v > 0 ? v.toLocaleString('ja-JP') + 'P' : '', tk > 0 ? 'チケット ' + tk + '枚' : '', ct > 0 ? 'バトルコイン増幅チケット ' + ct + '枚' : ''].filter(Boolean).join('・')}）を受け取ったよ`, 3.6));
  }

  // ---------- お世話トークンの 購入（第4.165版・まさちゃん 2026/11/13 11:46「お世話トークンは、購入できるようにする。①1個を80Pで購入 ②5個を400Pで購入 ③10個を800Pで購入
  //   ④15個を1200Pで購入 ②25個を2000Pで購入　お世話トークン購入、のアイコンを左下のお世話などの項目の上に設置　アイコンは一枚目」
  //   → 12:33「お世話トークン呼ぶのすぐ上にして！」→ 12:36「お世話トークン購入のアイコンやっぱりこっちで！（丸い 絵）お世話とかのところに上手く入れられない？」→ 12:38「1番右側に入れて！」）----------
  //   ・下の 列（撫でる・ごはん・おそうじ・呼ぶ）の 1番 右に まさちゃんの 丸い 絵の ボタン（tc_icon_buy2.webp：kisekae/tc/buy_asset.py・リポジトリに 入れない）。
  //     描くのと 押した ことを 受けるのは tc_care.js（BUYG・O.onBuy）：ほかの ボタンと 同じ（お世話の あとの PUSH が 出て いる 間は 列ごと かくれる）→ 押すと 購入の 窓（tc_buy.js の TCBuy）。
  //     開くのは お世話の 動き・当たりの 演出・馬の 入れかえの 途中で ない とき（buyShow）。途中の ときは 札「お世話が おわってから 買えるよ」（tc_care.js の pressBuy）
  //   ・組と 値段は points.js の TOKEN_PACKS（1こ 100P：第4.168版。第4.167版までは 1こ 80P・5つの 組）。ポイントは 台帳（TengelWallet.tc.buy：買った ポイントから 先に 使う・あずかりポイントは 先に 補充）
  //   ・持てる 数は TOKEN_MAX（25こ）まで（聞いて 決めた 11:5x「25こまで」）：いまの 数 ＋ 買う 数が 25こを こえる 組は その ときは 買えない
  //   ・途中で 閉じても ずれない：台帳に 入れる 前に 買い物の しるし（st.buy＝{ id, n }）を 保存 → 台帳に 入ったら トークンを 足して しるしを 消す（1回の 保存で）。
  //     台帳に 入った あと・トークンを 足す 前に アプリが 閉じた ときは、次に 開いた ときに 台帳を 見て わたす（recoverBuy）。台帳に なければ しるし だけ 消す（ポイントは へって いない）
  //   ・買って いる 間（台帳の 保存を 待つ 間）は 時間で たまる ぶんを 待たせる（frame）：待って いる 間に ＋5 が 入って 25こを こえる ことが ない
  const PACKS = () => { const P = window.TengelPoints; return (P && P.TOKEN_PACKS ? P.TOKEN_PACKS : [[1, 100], [5, 500], [10, 1000], [15, 1500], [20, 2000], [25, 2500]]).map(x => x.slice()); };      // 第4.168版：1こ 100P・20この 組も（points.js）
  const stockNow = () => { if (TCCare.on && TCCare.S.stock !== st.stock) { st.stock = TCCare.S.stock; touch(); } return st.stock; };      // お世話で 使った ぶんを 先に 写す
  function stockSet(n, plus) {                         // トークンの 数を 決める（右上の 数も いっしょに・plus＝「＋N」を 出す）
    st.stock = n; touch();
    if (TCCare.on) { const S = TCCare.S, t = clock(); S.stock = n; S.stockShow = n; S.stockBump = t; if (plus) S.fx.push({ k: 'plus', t0: t, txt: '+' + plus }); }
  }
  const buyShow = () => !!(built && TCCare.on && HO && BR && !busy && !resetting && careIdle() && !TCCare.S.fxHold && !panelOpen());      // 購入の 窓を 開いて よい とき（お世話・PUSH・当たりの 演出・馬の 入れかえの 途中で ない）
  const BUY = {
    // いまの ようす：トークン・持てる 数・ポイント（使える 数＝財布＋あずかり）・組ごとに 買えるか（ok／full＝25こを こえる／short＝ポイントが 足りない）
    info() {
      const w = window.TengelWallet, stock = st ? stockNow() : 0, pts = w && w.avail ? w.avail() : 0;
      return { stock, max: TOKEN_MAX, room: Math.max(0, TOKEN_MAX - stock), points: pts, ready: !!(w && w.tc), busy: buying, every: TOKEN_MIN, step: TOKEN_STEP, tickets: st ? st.hb.tk : 0, ticketN: TCDuel.TK,
        packs: PACKS().map(([n, c]) => ({ n, cost: c, state: stock + n > TOKEN_MAX ? 'full' : pts < c ? 'short' : 'ok' })) };
    },
    // 買う：n＝こ数（TOKEN_PACKS に ある 数）。返り値 { ok, why（off・busy・full・short・err）, n, cost, stock }
    async buy(n) {
      const w = window.TengelWallet, pk = PACKS().find(x => x[0] === +n);
      if (!st || !w || !w.tc || !pk) return { ok: false, why: 'off' };
      if (buying) return { ok: false, why: 'busy' };
      buying = true;
      try {
        stockNow();                                    // お世話で 使った ぶんを 先に 写して から
        const got = accrue(tnow());                    // たまって いる ぶんを 入れる（この あと 買い終わる まで たまるのは 待たせる：frame）
        if (got > 0) stockSet(st.stock, got);
        const s0 = st.stock;
        if (s0 + pk[0] > TOKEN_MAX) return { ok: false, why: 'full', room: Math.max(0, TOKEN_MAX - s0) };
        const id = 'b' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e9).toString(36);
        st.buy = { id, n: pk[0] }; touch(); save();
        let r; try { r = await w.tc.buy(id, pk[0]); } catch (e) { r = { ok: false, why: 'err' }; }
        if (!r || !r.ok) { st.buy = null; touch(); save(); return r || { ok: false, why: 'err' }; }
        const s1 = stockNow() + pk[0];
        st.buy = null; stockSet(s1, pk[0]); save();    // トークンを 足すのと しるしを 消すのは 1回の 保存で
        SND.se('tc_se_stock.m4a');
        return { ok: true, n: pk[0], cost: pk[1], stock: s1 };
      } finally { buying = false; }
    },
    // 第4.330版：お世話トークン5個チケットを 1枚 使う（馬バトルの すぐ対戦の ごほうび）。持てる 数（25こ）を こえる ときは 使えない
    useTicket() {
      if (!st || st.hb.tk < 1) return { ok: false, why: 'off' }; if (buying) return { ok: false, why: 'busy' };
      const got = accrue(tnow()); if (got > 0) stockSet(st.stock, got);
      const s0 = stockNow(), n = TCDuel.TK; if (s0 + n > TOKEN_MAX) return { ok: false, why: 'full', room: Math.max(0, TOKEN_MAX - s0) };
      st.hb.tk -= 1; stockSet(s0 + n, n); save(); SND.se('tc_se_stock.m4a'); return { ok: true, n, stock: s0 + n };
    },
    guide() { if (window.TCGuide) TCGuide.open(stage, { anim: true }); },
    se: name => SND.se('tc_se_' + name + '.m4a'),
  };
  async function recoverBuy() {                        // 前に 買って すぐ 閉じた：台帳に 入って いれば トークンを わたす・入って いなければ しるし だけ 消す
    const b = st.buy; if (!b) return;
    const w = window.TengelWallet, n = Math.max(0, Math.round(+b.n || 0));
    if (!b.id || !n) { st.buy = null; touch(); save(); return; }
    if (!w || !w.tc) return;                           // 台帳が まだ 読めない → 次に 開いた とき
    try { await w.ready; } catch (e) { return; }
    if (buying || !st.buy || st.buy.id !== b.id) return;
    if (w.tc.paid(b.id)) { st.buy = null; stockSet(stockNow() + n, n); save(); later.push(() => msg(`🎟 前に買った\nお世話トークン${n}個を\n受け取ったよ`, 3.6)); }
    else { st.buy = null; touch(); save(); }
  }

  // ---------- テスト版の 道具（第4.154版・まさちゃん 2026/11/11 20:00「テスト版で、トレーニングセンターの幻の馬と神様馬の出現テストできるようにして！
  //   お世話の当選パターン全種類テストできるようにして！」）----------
  //   テスト版（TENGEL_TEST=1 で 作った アプリ：window.__TEST）だけ、上の 帯に「🧪 テスト」→ 紙の 道具箱（tc_test.js：テスト版の tc_bundle.js に だけ 入る）。
  //   ここは 道具箱が よぶ 入口（TEST）。App Store版では 道具箱が ない ので 何も しない（testOn が false）。
  //   ・馬：本番と 同じ 流れ（リセットの 抽選で 当たった ときの doReset → startVisit／帰る ときの endVisit）を そのまま よぶ ＝ 見え方・音・タイムリミットは 本番と 同じ
  //   ・当たり：次の お世話（ごはん・おそうじ）の 抽選の 結果を 1回 だけ 決める（testPrize → draw）。わたし方（ポイントは 台帳・ルーレット・チケットの 演出）は 本番と 同じ
  //   ・そのほか（ハートの 抽選・金の ごはん〈第4.230版：エサ・リンゴ・ニンジン〉・おかわりの目・首を かしげる・ほうきを かじる・呼ぶの 3つ）：tc_care.js の S.test（次の 1回 だけ）
  function testOn() { return !!(window.__TEST && window.TCTest); }
  let testPrize;                 // undefined＝いつもの くじ・null＝はずれ・{ k, … }＝この 当たり
  let testList = [];             // 第4.173版：つぎの 抽選の 結果を 順に（お世話チャレンジの 玉ごと：null＝はずれ・{ k, … }）。空なら いつもの くじ
  let testGold = false;          // 次に 出る うんちを 金のうんちに
  let testRace = '';             // 第4.323版：次の レースを 1着（'win'）か 負け（'lose'）に。第4.324版：負けて いる レースで 応援が 届いて 逆転（'cheer'）・応援は 発動する けれど 逆転しない（'cheer0'）
  const testFree = () => !!(HO && BR && !busy && !resetting && careIdle());      // お世話・当たりの 演出・馬の 入れかえの 途中で ない
  const TEST = {
    info() {
      const S = TCCare.S;
      return { visit: st.visit ? st.visit.kind : null, left: st.visit ? visitLeft(tnow()) : null, stock: S.stock, heart: S.heart, high: S.high || 0, tickets: st.tickets || 0, cares: st.cares, color: COLOR_JA[COLORS[st.color % COLORS.length]],
        prize: testPrize, gold: testGold, flags: Object.assign({}, S.test || {}), trash: (BR && BR.trash ? BR.trash.length : 0), run: JSON.parse(JSON.stringify(st.run)), tr: S.tr, lv: st.lv, pend: racePend(), race: testRace, poops: (BR && BR.poops ? BR.poops.length : 0), free: testFree(), push: !!S.push };      // push：お世話の あとの PUSH が 出て いる
    },
    // 馬を かえる：kind＝'maboroshi'・'kamisama'・null（いつもの 馬）。返り値：'ok'・'same'（もう その 馬）・'busy'（お世話の 途中）
    async visit(kind) {
      if (!testOn()) return 'off';
      kind = kind === 'maboroshi' || kind === 'kamisama' ? kind : null;
      if ((st.visit ? st.visit.kind : null) === kind) return 'same';
      if (!testFree()) return 'busy';
      resetting = true;
      try { if (kind) { forceNext = kind; await doReset(); } else await endVisit(); } finally { resetting = false; forceNext = undefined; }
      return 'ok';
    },
    // 次の お世話の 当たり：z＝undefined（くじに もどす）・null（はずれ）・{ k:'pt', v }・{ k:'rt', tier, v:[a,b]（なければ 表の 数）, win:0か1 }・{ k:'tk', n }・{ k:'gk' }（第4.175版：激馬熱馬）
    //   horse＝その 当たりが 出る 馬（'normal'・'maboroshi'・'kamisama'）：ちがう 馬が いる ときは 先に 入れかえる（本番で 起きる 組み合わせ だけ ためす）
    async prize(z, horse) {
      if (!testOn()) return 'off';
      if (z === undefined) { testPrize = undefined; testList = []; return 'ok'; }
      if (horse) { const r = await TEST.visit(horse === 'normal' ? null : horse); if (r === 'busy' || r === 'off') return r; }
      testPrize = z ? JSON.parse(JSON.stringify(z)) : null;
      if (TCCare.S.stock < 1) TEST.tokens();          // トークンが ない と ためせない
      return 'ok';
    },
    tokens(n) {                           // n なし＝25こ（上限）に。n あり＝ちょうど nこに（第4.159版：ハートの 抽選は 20こ未満の とき だけ → 19こに して ためす）
      if (!testOn()) return 'off';
      const S = TCCare.S; st.stock = n == null ? Math.max(st.stock, TOKEN_MAX) : Math.max(0, Math.min(TOKEN_MAX, Math.round(n))); st.stockAt = tnow(); S.stock = st.stock; S.stockBump = clock(); touch(); save(); return 'ok';
    },
    // 第4.252版：育つ（75回ごと）を ためす。k＝'next'：次の 段の 1回 前に（あと 1回 お世話 すると 育つ）・'switch'：次の 色の 子の 1回 前に（449回・いちばん 大きい 段）
    //   返り値：{ cares, at }（at＝次に 育つ・切り替わる 回数）・'busy'（お世話・抽選・馬の 入れかえ・育つ 途中）
    grow(k) {
      if (!testOn()) return 'off';
      if (!testFree() || growing || growWant()) return 'busy';
      if (k === 'switch' || st.lv >= LV_N - 1) { st.cares = SWITCH_AT - 1; st.lv = LV_N - 1; } else st.cares = GROW_AT[st.lv] - 1;
      touch(); save(); useHorse(false, true);
      return { cares: st.cares, at: st.cares + 1 };
    },
    // 第4.165版：お世話トークンの 時計を min 分 進める（たまる のを ためす：5分で ＋5）。返り値：'ok'・'max'（もう 25こ）
    ahead(min) {
      if (!testOn()) return 'off';
      stockNow(); if (st.stock >= TOKEN_MAX) return 'max';
      st.stockAt = Math.min(st.stockAt, tnow()) - Math.max(1, Math.round(+min || TOKEN_MIN)) * 60000; touch(); return 'ok';      // 次の コマで たまる（frame の accrue：右上に「＋5」）
    },
    // 第4.165版：お世話（ごはん・おそうじ）を とばして、お世話の あとの PUSH を すぐ 出す（当たりを つづけて ためす）。押すと 本番と 同じ ように トークン −1・抽選
    push() {
      if (!testOn()) return 'off';
      if (!testFree()) return 'busy';
      if (TCCare.S.stock < 1) TEST.tokens();
      TCCare.pushShow(clock() + 0.25); return 'ok';
    },
    // 第4.173版：お世話チャレンジ。list＝これから 落とす 玉の 結果を 順に（のこりの 玉は いつもの くじ）：数＝色（0 はずれ・1 青〈100P〉・2 緑〈ルーレット 800P か 1600P〉・
    //   3 紫〈1600P か 3200P〉・4 赤〈3200P か 6400P〉・5 金〈ポイント特化ゾーン〉・6 虹〈チケット 1枚〉・7 激馬熱馬〈40,000P：第4.175版〉）か、当たり そのもの（{ k, … }：prize と 同じ 形）。
    //   open＝true で お世話を とばして すぐ 台を 開く。horse＝その 当たりが 出る 馬（ちがう 馬が いる ときは 先に 入れかえる：prize と 同じ）。
    //   中身は 本番の くじの 当たり（色の 決め方・わたし方も 本番と 同じ）。台を 閉じたら 決めた 結果は 消える（あとの PUSH に のこらない）。
    //   返り値：'ok'・'none'（台の 絵が 入って いない）・'busy'・'off'
    async drop(list, open, horse) {
      if (!testOn()) return 'off';
      if (open && !dropOk()) return 'none';
      if (horse) { const r = await TEST.visit(horse === 'normal' ? null : horse); if (r === 'busy' || r === 'off') return r; }
      const Z = [null, { k: 'pt', v: 100 }, { k: 'rt', tier: 'normal' }, { k: 'rt', tier: 'maboroshi' }, { k: 'rt', tier: 'kamisama' }, { k: 'zn' }, { k: 'tk', n: 1 }, { k: 'gk' }, { k: 'ct', x: 2 }, { k: 'ct', x: 5 }];      // 第4.280版：8・9＝コイン増幅チケット ×2・×5
      testList = (Array.isArray(list) ? list : []).map(c => (c && typeof c === 'object' ? JSON.parse(JSON.stringify(c)) : Z[c] ? JSON.parse(JSON.stringify(Z[c])) : null));
      if (!open) return 'ok';
      if (!testFree() && !(TCCare.on && TCCare.S.push && careFree() && !busy && !resetting)) { testList = []; return 'busy'; }
      if (TCCare.S.stock < 5) TEST.tokens();
      if (!TCCare.S.push) TCCare.pushShow(clock());
      dropOpen(false); return 'ok';
    },
    // 第4.280版：射的抽選（ウルトラパック）。list・open・horse は drop と 同じ（当てた お皿の 結果を 順に）。'none'＝絵が ない か ウルトラパックが ない
    async shoot(list, open, horse) {
      if (!testOn()) return 'off';
      if (open && !shootOk()) { if (window.TCShoot && ultraOwned()) { try { await TCShoot.load(); } catch (e) { /* なし */ } } if (!shootOk()) return 'none'; }
      if (horse) { const r = await TEST.visit(horse === 'normal' ? null : horse); if (r === 'busy' || r === 'off') return r; }
      const Z = [null, { k: 'pt', v: 100 }, { k: 'rt', tier: 'normal' }, { k: 'rt', tier: 'maboroshi' }, { k: 'rt', tier: 'kamisama' }, { k: 'zn' }, { k: 'tk', n: 1 }, { k: 'gk' }, { k: 'ct', x: 2 }, { k: 'ct', x: 5 }];
      testList = (Array.isArray(list) ? list : []).map(c => (c && typeof c === 'object' ? JSON.parse(JSON.stringify(c)) : Z[c] ? JSON.parse(JSON.stringify(Z[c])) : null));
      if (!open) return 'ok';
      if (!testFree() && !(TCCare.on && TCCare.S.push && careFree() && !busy && !resetting)) { testList = []; return 'busy'; }
      if (TCCare.S.stock < 5) TEST.tokens();
      if (!TCCare.S.push) TCCare.pushShow(clock());
      shootOpen(false); return 'ok';
    },
    // 撫でる：ハートを 9こに して、次の 抽選（ハート 10こ）の 結果を 決める（win＝true：ぴょん！／false：ふぅ〜〈第4.155版までは ごろん〉）
    heart(win) {
      if (!testOn()) return 'off';
      const S = TCCare.S; if (S.busy || S.lot) return 'busy';
      const n = TCCare.RULE.max - 1; S.heart = S.heartShow = n; st.heart = n; S.coolUntil = -1e9; S.petN = 0; S.drainT = null;
      S.test = Object.assign(S.test || {}, { win: !!win, hearts: 1 }); touch(); return 'ok';      // 第4.320版：hearts＝次の 撫でるで 1こ（かならず 10こに なる）
    },
    // 第4.320版：次に 撫でるを 開いた ときの ハートの 数（0〜3）を 決める
    petHearts(n) { if (!testOn()) return 'off'; const S = TCCare.S; if (S.busy || S.lot) return 'busy'; S.coolUntil = -1e9; S.petN = 0; S.test = Object.assign(S.test || {}, { hearts: Math.max(0, Math.min(3, Math.round(+n || 0))) }); return 'ok'; },
    // 第4.319版：仲良しハートの 時計を min 分 進める（時間で たまる のを ためす：3分で ＋3・7こまで）。返り値：'ok'・'max'（もう 7こ 以上）
    heartAhead(min) {
      if (!testOn()) return 'off';
      const R = TCCare.RULE; if (TCCare.on) gaugeSync();
      if ((+st.heart || 0) >= R.autoMax) return 'max';
      st.hauto = Math.min(st.hauto, tnow()) - Math.max(1, Math.round(+min || R.autoEvery / 60)) * 60000; touch(); return 'ok';      // 次の コマで たまる（frame の heartAccrue）
    },
    // 次の 1回 だけ：gold（金の ごはん：次に 抽選を する ごはん〈第4.230版：エサ・リンゴ・ニンジン どれでも〉）・beg（おかわりの目）・rare（首を かしげる）・nibble（ほうきを かじる）・call（'come'・'turn'・'amae'）
    flag(k, v) {
      if (!testOn() || ['gold', 'beg', 'rare', 'nibble', 'call'].indexOf(k) < 0) return 'off';
      const S = TCCare.S; S.test = Object.assign(S.test || {}, { [k]: v }); return 'ok';
    },
    high() {
      if (!testOn()) return 'off';
      const S = TCCare.S, t = clock(); S.high = HIGH_N; S.highBump = t; S.fx.push({ k: 'luck', t0: t, dur: 2.6 }); SND.se('tc_se_luck.m4a'); st.high = HIGH_N; touch(); return 'ok';
    },
    trash() {
      if (!testOn()) return 'off';
      if (st.trash.length || (BR && BR.trash && BR.trash.length)) return 'have';
      if (!testFree()) return 'busy';
      spawnTrash(clock(), false); return 'ok';
    },
    // うんちを させる（gold＝金のうんち）。3こ まで（第4.168版：幻の馬・神様馬も いつもの 馬と 同じ）
    poop(gold) {
      if (!testOn()) return 'off';
      if (!BR || (BR.poops || []).filter(q => !q.sw).length >= 3) return 'full';
      if (!testFree()) return 'busy';
      BR.poopReq = true; if (gold) testGold = true; return 'ok';
    },
    // 第4.320版：10秒後に お知らせ（full＝お世話トークンが 25こ・gold＝金のうんち）。トレーニングセンターを 閉じる → 10秒後（夜でも すぐ：tc_launch.js の dayTime）
    noti(k) {
      if (!testOn()) return 'off';
      if (!testFree()) return 'busy';
      testNoti = k === 'gold' ? 'gold' : 'full'; window.__tcNoteNow = Date.now() + 600000; close();
      note('10秒後にお知らせが出るよ。すぐホーム画面に戻って待ってね（開いたまま待つと、画面の上に出るよ）'); return 'ok';
    },
    // 第4.323版：脚質・トレーニング・レース。k＝'open'（5段階目の 大きさに なる 1回 前・メーター 3つ）・'adult'（すぐ 5段階目：お世話 200回・メーター 4つ・出走権 6枚から）・'marks'（次の 50回めの 1回 前）・'m'（メーター 4つ v＝[0〜4]）・
    //   'bond'・'train'（達成の 回数 v）・'tr'（トレーニングトークン 9こ：次の トレーニングで 抽選。v＝true 当たり・false はずれ）・'tickets'（出走権 6枚・第1戦から）・'ahead'（トレーニングトークンの 時計を 3分 進める）・
    //   'win'／'lose'（次の レースを 1着／負けに：乱数を 選び直す）・'cheer'／'cheer0'（第4.324版：応援を 押すと 発動して 逆転／発動する けれど 逆転しない）
    // 第4.330版：馬バトルを 1人で 試す（k＝'near' 友達とバトル・'quick' すぐ対戦）・'tk' チケットを 1枚
    duel(k) {
      if (!testOn()) return 'off'; if (k === 'tk') { DUEL.win('test-' + Date.now()); return 'ok'; }
      if (!runOpen()) return 'lock'; if (!testFree()) return 'busy'; duelOpen(); if (!TCDuel.isOpen()) return 'busy'; TCDuel._t.solo(TCTest.bot(), k === 'quick'); return 'ok';
    },
    run(k, v) {
      if (!testOn()) return 'off'; const S = TCCare.S, R = st.run;
      if (k === 'ahead') { gaugeSync(); if (!runOpen()) return 'lock'; if (st.tr >= TCCare.RULE.tr.autoMax) return 'max'; st.trAt = Math.min(st.trAt, tnow()) - 180000; touch(); return 'ok'; }
      if (!testFree() || growing || racing) return 'busy';
      if (k === 'open' || k === 'adult') { runFresh(); st.race = null; const o = k === 'open'; st.cares = GROW_AT[3] - (o ? 1 : 0); st.lv = o ? 3 : 4; st.run.m = [2, 1, o ? 0 : 1, 0]; st.run.given = o ? 3 : 4; }      // あと 1回で 4つめの メーターと 5段階目／すぐ 5段階目
      else if (k === 'marks') { let n = TCRun.due(st.cares) + 1; if (n > TCRun.RULE.marks || TCRun.done(st.run)) { n = 1; runFresh(); } st.cares = n * TCRun.RULE.step - 1; st.lv = lvOf(st.cares); st.run.given = n - 1; TCRun.fitReset(); }      // 次の 50回めの 1回 前（6つ すんで いたら はじめから）
      else if (k === 'm') { R.m = v.slice(0, 4); R.given = Math.min(TCRun.due(st.cares), R.m.reduce((a, b) => a + b, 0)); TCRun.fitReset(); }
      else if (k === 'bond') R.bond = Math.max(0, v | 0); else if (k === 'train') R.train = Math.max(0, v | 0);
      else if (k === 'tr') { if (!runOpen()) return 'lock'; S.tr = S.trShow = st.tr = 9; S.trDrainT = null; S.test = Object.assign(S.test || {}, { trHearts: 1, trWin: !!v }); if (S.stock >= TCCare.RULE.lotStock) TEST.tokens(19); }
      else if (k === 'tickets') { if (!runOpen()) return 'lock'; R.places = []; R.tk = TCRun.RULE.tickets; R.got = 1; st.race = null; }
      else if (k === 'win' || k === 'lose' || k === 'cheer' || k === 'cheer0') { testRace = k; }
      else return 'off';
      touch(); save(); useHorse(false, true); return 'ok';
    },
    // 第4.156版：ねて いる 馬を 起こす（wake）は なくした（馬は もう ねない＝寝転ぶ 演出を ぜんぶ 消した）
    msg: (txt, sec) => msg(txt, sec),
  };

  // ---------- なめらかさを 守る（第4.150版・まさちゃん 2026/11/11 02:43「トレーニングセンターも今は、カクカクしてる！ヌルヌル動くことが絶対！」）----------
  //   画面の 書きかえ ごと（ふつう 60コマ／秒）に 描く（前は 30コマ／秒に おさえて いた＝歩く 馬・お世話の 動きが カクカクして 見えた）。
  //   描くのが 間に合わない 端末では、絵の 細かさを 1段ずつ 下げて（GOV_Q）なめらかさを 守る。細かさは 画面を 開き直しても そのまま（アプリを 閉じる まで）。
  //   下げても よく ならない とき（省電力モードで 画面の 書きかえが 30回／秒に おさえられて いる・ほかの 所が おそい）は 細かさの せいでは ない ので、もとに もどして もう 下げない。
  //   数え方：コマと コマの 間が 25ms より 長い＝1コマ 落ちた。120コマ ごとに 落ちた わりあいを 見る（4割 以上で 下げる）。細かさを かえた あと 45コマと、止まって いた あとの 1コマは 数えない
  const GOV_Q = [1, 0.82, 0.68], GOV_N = 120, GOV_BAD = 0.4, GOV_SAME = 0.75, GOV_WAIT = 45;
  const GOV = { q: 1, step: 0, off: false, n: 0, slow: 0, wait: GOV_WAIT, base: 0, last: 0 };
  function govSet(step, off) { GOV.step = step; GOV.q = GOV_Q[step]; GOV.off = !!off; GOV.n = GOV.slow = 0; GOV.wait = GOV_WAIT; if (ov && stage && cvGL) layout(); }
  // 第4.287版（まさちゃん 2026/12/14 17:43「射的抽選で虹色の馬バレして、バトルコイン増幅チケット出る時、画面カクカクしても重くなってる、他にも無いかも含めて確認して改善して！」）：
  //   当たりの 演出（ルーレット・チケット・特化ゾーン・激馬熱馬）・射的抽選・お世話チャレンジの 台 の 間は 数えない。
  //   前は その 間の 重い コマも フィールドの せいに して 細かさを 下げ、演出の 途中で キャンバス 4まい（＋射的・台の キャンバス）を 作り直して いた ＝ そこで 画面が 止まった（カクッ）
  const fxCover = () => { try { return !!(cvFx && window.TCFX && TCFX.covers && TCFX.covers(cvFx)); } catch (e) { return false; } };      // 第4.321版：演出が 舞台 ぜんぶを かくして いる か（プチュンの 幕・扉・真っ暗・動画）
  const govHold = () => TCRun.isOpen() || TCDuel.isOpen() || fxCover() || !!(cvFx && cvFx.classList.contains('on')) || !!(window.TCShoot && TCShoot.isOpen && TCShoot.isOpen()) || !!(window.TCDrop && TCDrop.isOpen && TCDrop.isOpen());
  function govern(now) {
    const d = now - GOV.last; GOV.last = now;
    if (govHold()) { GOV.n = GOV.slow = 0; GOV.wait = Math.max(GOV.wait, 30); return; }      // おわって 30コマ たってから 数え直す
    if (GOV.off || !(d > 0) || d > 250) return;                    // はじめの 1コマ・止まって いた あと
    if (GOV.wait > 0) { GOV.wait--; return; }
    GOV.n++; if (d > 25) GOV.slow++;
    if (GOV.n < GOV_N) return;
    const r = GOV.slow / GOV.n; GOV.n = GOV.slow = 0;
    if (GOV.step > 0 && GOV.base > 0 && r >= GOV.base * GOV_SAME) { govSet(GOV.step - 1, true); return; }      // 下げても かわらない → 1段 もどして おわり
    GOV.base = 0;
    if (r < GOV_BAD) return;                                        // なめらか
    if (GOV.step >= GOV_Q.length - 1) { GOV.off = true; return; }   // いちばん 下の 段でも おそい → これ以上は 下げない
    GOV.base = r; govSet(GOV.step + 1, false);
  }

  // ---------- 1コマ ----------
  function frame(now) {
    raf = requestAnimationFrame(frame);
    govern(now);
    lastDraw = now;
    const t = clock(), dt = lastT == null ? 1 / 60 : Math.max(0, Math.min(0.1, t - lastT)); lastT = t;
    const ms = Date.now(), gms = tnow();
    // 第4.140版（バグ直し）：お世話で 使った トークンを 先に 写す（前は トークンが ちょうど 1つ たまる 瞬間と 重なると、使った ぶんが 消えて 1回 タダに なった）
    if (TCCare.on && TCCare.S.stock !== st.stock) { st.stock = TCCare.S.stock; touch(); }
    const got = buying ? 0 : accrue(gms);              // 第4.165版：買って いる 間は 待たせる（買い終わった 次の コマで 入る）
    if (got > 0 && TCCare.on) { const S = TCCare.S; S.stock = st.stock; S.stockShow = st.stock; S.stockBump = t; S.fx.push({ k: 'plus', t0: t, txt: '+' + got }); }      // 開いて いる 間に たまった：右上の 数が ぽんと ふえて「＋5」
    if (TCCare.on) {      // 第4.319版：時間で たまる 仲良しハート（撫でた ぶん・抽選で 0に なった ぶんを 先に 写して から 数える）
      gaugeSync();
      const hg = heartAccrue(gms); if (hg > 0) TCCare.heartAuto(hg, t);
      const tg = trAccrue(gms); if (tg > 0) TCCare.trAuto(tg, t);      // 第4.323版：トレーニングトークン
      runStep(t);
    }
    if (t >= nextTick) { nextTick = t + TICK; if (t > 3) chance(t); }
    if (!resetting) trashStep(gms, t);
    if (st.pq && st.pq.length && t > 0.6) awayStep(gms);      // 第4.320版：閉じて いる 間に した うんち
    if (BR && !st.visit) BR.tod = tod();
    if (st.visit) st.visit.el = (+st.visit.el || 0) + dt;                                       // 開いて いる あいだに たった 秒（時計を もどしても 30分で 帰る）
    if (st.visit && visitLeft(gms) <= 0 && !busy && careFree() && !st.pend && !panelOpen() && !resetting && !lotFx() && !growing) { resetting = true; endVisit().catch(() => { }).finally(() => { resetting = false; }); }      // タイムリミット → いつもの 馬
    else if (!resetting) resetStep(gms, dt, t);
    if (TCCare.on) TCCare.S.vinfo = st.visit ? { kind: st.visit.kind, left: visitLeft(gms), n: Math.min(st.rs.n || 0, RESET_CARES), need: RESET_CARES, timer: rsLeft(gms), draws: Math.min(st.rs.n || 0, drawMax() || 0), max: drawMax() } : null;      // バナーの 下の「切り替わる 条件」（tc_care.js が かく）
    if (resetting) { /* 馬を かえて いる 途中 */ }
    else if (!busy && field.field && field.field !== fieldName() && !frame._sw) { frame._sw = true; syncField().finally(() => { frame._sw = false; }); }
    while (later.length) { try { later.shift()(); } catch (e) { } }
    if (!resetting) growStep();      // 第4.252版：育つのは 抽選が おわってから
    if (!HO || !BR) return;
    const ZV = TCCare.on ? TCCare.view() : null;
    let hid = !!(window.TCDrop && TCDrop.covers && TCDrop.covers()) || !!(window.TCShoot && TCShoot.covers && TCShoot.covers());      // お世話チャレンジの 台・射的抽選（第4.280版）の 下に かくれて いる
    if (!hid && (TCRun.covers() || TCDuel.raceOn())) hid = true;      // 第4.323版：レース・トレーニングの 動画が 出て いる 間は 描かない
    if (!hid && fxCover()) hid = true;      // 第4.287版：当たりの 演出が 舞台を すっかり おおって いる（扉・真っ暗・動画）。第4.321版：プチュンの 幕（黒）の 間も
    if (mustDraw > 0) { mustDraw--; hid = false; }
    if (hid) hidN++;
    if (!hid) field.render(t, ZV);
    const cvv = gl.canvas, kk = cvv.width / W, Z = ZV ? ZV.z : 1, ZX = ZV ? ZV.cx : W / 2, ZY = ZV ? ZV.cy : H / 2;
    if (TCCare.on) TCCare.pre(t, dt);
    TCHorse.step(HO, BR, t, dt, BR.rnd);
    const sign = hid ? null : hsPrep(field.field || fieldName());      // 第4.254版：馬の 名前の 看板（いま 出て いる フィールドの 色）
    TCHorse.draw(HO, BR, t, { W: cvv.width, H: cvv.height, k: kk * Z, ox: cvv.width / 2 - ZX * kk * Z, oy: cvv.height / 2 - ZY * kk * Z, dry: hid, sign });      // dry：場所の 計算 だけ（描かない）
    if (TCCare.on) TCCare.post(t, hid);
    hsFrame(Z, ZX, ZY, hid);      // 第4.254版：馬の 名前の 看板の 押す 所（第4.252版の 頭の 上の 名前は なくした）
    // 保存する もの（トレセンの 紙の 絵が かえた 数）
    const S = TCCare.S;
    if (S.stock !== st.stock) { st.stock = S.stock; touch(); }
    gaugeSync();
    if ((S.high || 0) !== (st.high || 0)) { st.high = S.high || 0; touch(); }
    const ps = (BR.poops || []).filter(q => !q.sw).map(q => { if (q.gold == null) { q.gold = testGold || Math.random() < P_GOLD; testGold = false; if (q.gold) luckMsg(); } return { x: Math.round(q.x), y: Math.round(q.y), img: q.img || 0, w: q.w, gold: !!q.gold }; });
    if (JSON.stringify(ps) !== JSON.stringify(st.poops)) { st.poops = ps; touch(); }
    if (dirty && ms - saveAt > 2000) { saveAt = ms; save(); }
  }
  // 第4.320版：閉じる・裏に まわる → これからの うんちを 決めて 保存 → お知らせを 入れ直す（tc_launch.js の 'tengel:tcnote'）
  const noteSync = () => { try { document.dispatchEvent(new CustomEvent('tengel:tcnote')); } catch (e) { /* なし */ } };
  function pause() { const was = running; running = false; cancelAnimationFrame(raf); clearTimeout(preT); SND.stopAll(); if (was && st && BR) awayPlan(tnow()); if (dirty) save(); if (was) noteSync(); }      // 第4.251版：いつもの 馬の 先読みも 止める
  function resume() {
    if (running) return; running = true; if (Array.isArray(st.pq) && st.pq.length) { const nw = tnow(); st.pq = st.pq.filter(q => q && +q.at <= nw); touch(); } noteSync(); lastT = null; lastDraw = 0; growT = clock() + 1.2; hsPos = ''; GOV.last = 0; GOV.n = GOV.slow = 0; GOV.wait = GOV_WAIT; SND.unlock(); syncField(); if (racing) SND.bgm('none'); raf = requestAnimationFrame(frame); preloadNormal();
    mustDraw = 3; if (window.TCCare && TCCare.REC) { TCCare.REC.dirty(); if (TCCare.REC2) TCCare.REC2.dirty(); }      // 第4.177版：もどって きた すぐ あとは かならず 描く（裏に いた 間に 紙の 中身が 消えて いる ことが ある）
  }

  // ---------- 開く・閉じる ----------
  let ready = null;
  async function init() {
    load(); build(); paintHead(); SND.setOn(st.snd);
    ov.classList.add('on'); const cs = layout();
    field = TCField.create(cvGL); if (!field) throw new Error('webgl');
    gl = field.gl; tBase = performance.now();
    if (!st.fav || st.fav.day !== today()) { st.fav = { day: today(), kind: ['esa', 'apple', 'carrot'][Math.floor(Math.random() * 3)] }; touch(); }
    if (st.visit && (tnow() > st.visit.until || (+st.visit.el || 0) >= VISIT_MIN * 60)) st.visit = null;
    if (st.pend) {      // 第4.140版：前に アプリを 閉じた ときに わたせなかった 当たりを わたす
      const z = st.pend, v = give(z);
      later.push(() => msg(z.k === 'tk' ? `🎫 前の当たり（チケット ${z.n || 1}枚）を受け取ったよ` : z.k === 'ct' ? `🎫 前の当たり（バトルコイン増幅チケット ×${+z.x === 5 ? 5 : 2}）を受け取ったよ` : `🎁 前の当たり（${v.toLocaleString('ja-JP')}P）を受け取ったよ`, 3.6));
    }
    accrue(tnow()); heartAccrue(tnow()); trAccrue(tnow());      // heartAccrue（第4.319版）：閉じて いる 間に たまった ハート
    TCRun.init({ run: () => st.run, next: () => TCRun.next(st.run, st.cares), open: runOpen, pending: racePend, name: horseName, ov: () => ov, box: () => ov.querySelector('.tcwr'), se: SND.se, fade: SND.fade, onUp: runUp, onSwitch: swUp });      // 第4.323版：脚質・トレーニング・レース
    TCDuel.init(DUEL);      // 第4.330版：馬バトル
    if (window.TCDrop) TCDrop.load().catch(() => { });      // 第4.173版：お世話チャレンジの 絵と データ（読めたら 入口が 出る・待たない）
    if (window.TCShoot && ultraOwned()) TCShoot.load().catch(() => { });      // 第4.280版：射的抽選の 絵（ウルトラパックを 買った 人 だけ 読む）
    await Promise.all([useHorse(true), field.setField(fieldName())]); paintBg(fieldName());
    await TCCare.init({ horse: HO, brain: BR, canvas: cvOv, top: cvTop, cs, tod: tod(), bg: st.visit ? fieldName() : '', stageNo: stageL(st.lv),
      lottery, onPrize, onEvent: onCareEvent, banTop: 290, dropX: 726, hiX: 580, hiY: 204, points: walletTotal, onHelp: () => { if (window.TCGuide) TCGuide.open(stage, { anim: true }); },
      onBuy: () => { if (!window.TCBuy || !buyShow()) return false; TCBuy.open(stage, BUY); return true; },      // 第4.165版：下の 列の「お世話トークン購入」（tc_care.js が 描く）→ 購入の 窓
      stockMax: TOKEN_MAX, bulk: !!st.bulk, onBulk: v => { st.bulk = !!v; touch(); save(); }, onPush: on => { st.push = !!on; touch(); save(); },
      dropOk, onDrop: () => { dropTap(); }, dropLock: () => (dropLocked() ? toyCost() : 0), onDropHelp: window.TengelHelp ? () => { window.TengelHelp.open('drop'); } : null,      // 第4.243版：入口の 横の「！」→ 遊び方
      shootOk, onShoot: () => { shootOpen(false); }, onShootHelp: window.TengelHelp ? () => { window.TengelHelp.open('shoot'); } : null,      // 第4.280版：射的抽選（入口の 束・⇄）
      shootLocked, onShootLocked: () => { shootGuide().catch(() => { }); },      // 第4.283版：まだ（ウルトラパック）→ 後ろに 見せて 押すと 案内
           // 第4.173版：お世話チャレンジ（PUSH の 左下の 入口 → 玉を 落とす 台）。第4.212版：解放して いない ときは 解放の 窓（dropTap）・入口に 値段（dropLock）
      run: { show: () => !st.visit, open: runOpen, icon: () => TCRun._t.IM.train || null, lockLine: () => `5段階目の大きさで解放${openLeft() > 0 ? `（あと${openLeft()}回）` : ''}`, press: TCRun.press, tap: runTap, train: trainGo, drawFit: TCRun.drawFit, drawRun: TCRun.drawRun,
        hitFit: TCRun.hitFit, hit: TCRun.hit, noteY: TCRun.noteY, drawChip: TCRun.chip, chip: () => { const n = st.visit ? null : TCRun.next(st.run, st.cares); return !n ? 0 : n.pend || n.left === 1 ? 2 : 1; } },      // 第4.323版：chip＝えらぶ 札の 脚質（0 なし・1 ある・2 今の お世話で 伸びる）
      lotFree: () => !busy && !resetting && !panelOpen() && !st.pend, drawLeft });      // drawLeft（第4.168版）：幻の馬・神様馬の 抽選の のこり（上限で PUSH を 消す）      // 第4.159版：PUSH の スイッチ（1個／まとめて）と「PUSH が まだ 出て いる」を おぼえる・待って いた ハートの 抽選を 始めて よいか（当たりの 演出・馬の 入れかえ・説明書などの 途中で ない）
    const S = TCCare.S; S.heart = S.heartShow = st.heart || 0; S.tr = S.trShow = st.tr; S.runK = S.fitK = st.visit ? 0 : 1; S.stock = S.stockShow = st.stock; S.high = st.high || 0; S.fav = st.fav.kind;
    if (st.push) { if (st.stock >= 1) TCCare.pushShow(clock() + 0.9); else { st.push = false; touch(); } }      // 前に お世話を した あと PUSH を 押す 前に 閉じた → また 出す（お世話 1回には トークンを 1つは 使う）
    nextTick = clock() + TICK;
    try { if (window.TCFX && TCFX.idle) await Promise.race([TCFX.idle(cvFx), new Promise(r => setTimeout(r, 1500))]); } catch (e) { /* なし */ }      // 第4.321版：プチュンの 部品を、読み込みの 幕の うしろで 組み立てて 1回 出して おく（PUSH で 当たった 瞬間に 作らない・はじめての 1コマが 1番 重い）
    recoverBuy().catch(() => { });                     // 第4.165版：前に 買って すぐ 閉じた ぶん（台帳に 入って いれば トークンを わたす）
    SND.preload(['tc_bgm_roulette.m4a', 'tc_se_button.m4a', 'tc_se_unfold.m4a', 'tc_se_rub.m4a', 'tc_se_heart.m4a', 'tc_se_pick.m4a', 'tc_se_chooser.m4a', 'tc_se_token.m4a', 'tc_se_pfo.m4a', 'tc_se_piron.m4a', 'tc_se_dedeen.m4a', 'tc_se_kyuin.m4a', 'sfx_sdp4.m4a', 'tc_se_grow.m4a']);      // PUSH の 音は 先に 読む（押した 瞬間に 鳴る：チケット当選の プチュン〈的中の 演出の 音〉も）
  }
  async function open(opt) {
    SND.unlock();
    try {
      if (!ready) ready = init(); else { load(); ov.classList.add('on'); layout(); TCRun.fitReset(); const S = TCCare.S; S.heart = S.heartShow = st.heart || 0; S.tr = S.trShow = st.tr; S.high = st.high || 0; S.wakeT = clock(); if (BR && careFree()) BR.trash = st.trash.map(q => trashLive(q)); if (HO) useHorse(false, true).catch(() => { }); }      // 第4.252版：読み直した 段（st.lv）と 見えて いる 馬が ちがう とき（前の 版から の 1.5倍 など）は 馬を 合わせる
      await ready;
    } catch (e) { ready = null; if (ov) ov.classList.remove('on'); note('トレーニングセンターを開けなかったよ（' + (e && e.message || e) + '）'); return; }      // 第4.140版：alert() は アプリの 中で 出ない → 画面の お知らせ
    const ld = ov.querySelector('.tcld'); if (ld) ld.remove();
    paintHead(); paintName(); layout(); accrue(tnow()); heartAccrue(tnow()); trAccrue(tnow()); ptSync();      // ptSync（第4.168版）：開く たびに 合計ポイントを 読み直す
    if (TCCare.on) { const S = TCCare.S; S.stock = S.stockShow = st.stock; S.heart = S.heartShow = st.heart || 0; S.tr = S.trShow = st.tr; S.ptShow = null; }
    resume();
    if (st.race) { if (st.race.fin) racePay(st.race); else later.push(() => { if (!st.pend) msg('🏇 レースの続きがあるよ！\n「レースへ出走する」から\n見られるよ', 3.6); }); }      // 第4.323版：前に 途中で 閉じた レース・まだ わたして いない ポイント
    duelRecover().catch(() => { });      // 第4.330版：前の すぐ 対戦（レースの 途中で 閉じた）の ごほうび
    if (dropHolds().length && !dropping) later.push(() => { dropResume().catch(() => { }); });      // 第4.173版：お世話チャレンジの わたして いない 当たり（前に 途中で 閉じた）
    else if (shootHolds().length && !shooting) later.push(() => { shootResume().catch(() => { }); });      // 第4.280版：射的抽選の わたして いない 当たり
    if (window.TCShoot && ultraOwned() && !TCShoot.ready()) TCShoot.load().catch(() => { });      // 第4.280版：あとから ウルトラパックを 買った とき
    if (opt && opt.plan && window.TCPlan) window.TCPlan.open(ov);
    if (opt && opt.test && testOn() && !TCTest.isOpen()) TCTest.open(stage, TEST);      // 第4.165版：設定の「テスト版の道具」から 道具箱を 開いた まま 入る（テスト版 だけ）
  }
  function close() {
    nameClose(); TCDuel.close(); TCRun.closeAll();      // 第4.323版：レースの 途中でも 出走の 中身は 保存して ある（続きから 見られる）
    if (window.TCPlan && window.TCPlan.isOpen && window.TCPlan.isOpen()) window.TCPlan.close();
    if (window.TCGuide && TCGuide.isOpen && TCGuide.isOpen()) TCGuide.close();
    if (window.TCBuy && TCBuy.isOpen && TCBuy.isOpen()) TCBuy.close();
    if (window.TCDrop && TCDrop.isOpen && TCDrop.isOpen()) TCDrop.close();      // 第4.173版：わたして いない 当たりは 保存に 残る（次に 開いた とき）
    if (window.TCShoot && TCShoot.isOpen && TCShoot.isOpen()) TCShoot.close();      // 第4.280版：射的抽選も 同じ
    pause(); save(); if (ov) ov.classList.remove('on');
    try { document.dispatchEvent(new CustomEvent('tengel:tc')); } catch (e) { }      // ミッション（お世話の 合計）を かき直す
  }
  // 着せ替え（kisekae.js）から：チケットの 数・使う
  const tickets = { count: () => { if (!st) load(); return st.tickets || 0; }, use: () => { if (!st) load(); if ((st.tickets || 0) < 1) return false; st.tickets -= 1; save(); if (ov) paintHead(); return true; },
    back: () => { if (!st) load(); st.tickets = (st.tickets || 0) + 1; save(); if (ov) paintHead(); return true; },
    // 第4.280版：足す（ウルトラパックの 特典：tc_launch.js の TCInfo.addTickets）。id が あれば 同じ id は 1回 だけ
    add: (n, id) => { if (!st) load(); n = Math.max(0, Math.round(+n || 0)); if (!n) return false; const g = Array.isArray(st.tkGot) ? st.tkGot : []; if (id) { if (g.indexOf(String(id)) >= 0) return false; g.push(String(id)); st.tkGot = g.slice(-50); } st.tickets = (st.tickets || 0) + n; save(); if (ov) paintHead(); return true; } };      // back＝使った 1枚を もどす（着せ替えで 解放できなかった とき：第4.140版）
  // 第4.212版（まさちゃん 2026/11/23 10:19：カードバトルで 勝った ときの お世話トークンは 廃止）：トークンを わたす 口（第4.176版の tokens.give・tc_launch.js の TCGift）は なくした。
  //   now＝時間で たまって いた ぶんを 数えて、いまの 数を 返す だけ（{ stock, max }：ふやす 口では ない・画面は 開かない。テストが 数を 読む）
  const tokens = {
    now: () => {
      if (!st) load();
      stockNow(); const got = accrue(tnow());
      if (got > 0) stockSet(st.stock, got);
      save();
      return { stock: st.stock, max: TOKEN_MAX };
    }
  };
  return { open, close, tickets, tokens, get state() { return st; }, test: TEST, buy: BUY, _snd: SND, farm: { name: farmName, open: nameOpen, close: nameClose, isOpen: nameIsOpen, clean: farmClean, DEF: FARM_DEF, MAX: FARM_MAX, set: nameSet, dialog: nameDialog }, horse: { name: horseName, can: hnCan, open: () => nameOpen('horse'), set: hnSet, DEF: HN_DEF, MAX: HN_MAX, sign: { HS, TXT: HS_TXT, key: () => hsKey, lines: hsLines, paint: hsTest }, GROW_STEP, GROW_AT, SWITCH_AT, lvOf, move: growMove, want: growWant, free: growFree, get growing() { return growing; } }, _t: { awayPlan, awayStep, awaySpot, POOP_MAX, dropOpen, dropResume, dropTone, dropOk, dropLeft, dropTap, dropLocked, DROP, prep, buyShow, recoverBuy, PACKS, ZONE, GEKI, GEKI_SE, DROP_SE, zoneV, zoneRoll, gov: GOV, get hidN() { return hidN; }, govern, govSet, GOV_Q, lottery, draw, give, onPrize, PRIZES, PRIZES_VISIT, fieldName, startVisit, endVisit, doReset, nextHorse, horses: () => ({ key: horseKey, ho: HO, keys: Object.keys(hcache), loading: Object.keys(hload), field: field ? field.cached : [] }), drawMax, drawLeft, force: k => { forceNext = k; }, chance, rsLeft, visitLeft, RT, trash: { spawn: quiet => spawnTrash(clock(), quiet), spots: trashSpots, items: trashItems, step: trashStep, min: TRASH_MIN, n: TRASH_N }, ODDS: { trashMin: TRASH_MIN, trashN: TRASH_N, poop: P_POOP, gold: P_GOLD, high: P_HIGH, mab: P_MAB, kami: P_KAMI, highX: HIGH_X, highN: HIGH_N, tick: TICK, visitMin: VISIT_MIN, visitDraws: Object.assign({}, VISIT_DRAWS), capWait: CAP_WAIT, resetCares: RESET_CARES, resetMin: RESET_MIN, tokenMin: TOKEN_MIN, tokenStep: TOKEN_STEP, tokenMax: TOKEN_MAX, zone: Object.assign({}, ZONE) } } };      // _t：テスト 用
})();
