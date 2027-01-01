// トレーニングセンターの 説明書（11/09 09:34 まさちゃん「トレーニングセンターのそれぞれの項目に対しての説明書みたいなのもトレーニングセンター内で確認ができるところを作りたい！
//   …ユーザーが一目で分かる説明書が欲しい！」）
//   右上の「？」→ 紙の 説明書（下へ スクロール）。✕ で とじる
//   TCGuide.open(el)・TCGuide.close()・TCGuide.scroll(0〜1)（見本：時間で 動かす）
const TCGuide = (() => {
  const CSS = `
#tcg{position:absolute;inset:0;z-index:20;display:flex;align-items:flex-end;justify-content:center;pointer-events:auto;font-family:"BIZ UDPGothic",BIZ,"Hiragino Sans","Noto Sans CJK JP",sans-serif}
#tcg .bk{position:absolute;inset:0;background:rgba(30,18,6,.45);opacity:0;transition:none}
#tcg .sh{position:relative;width:calc(100% - 20px);height:86%;margin-bottom:10px;background:#fff8ec;border-radius:18px 18px 14px 14px;box-shadow:0 6px 18px rgba(0,0,0,.35);overflow:hidden;transform:translateY(105%)}
#tcg .hd{display:flex;align-items:center;justify-content:space-between;padding:12px 14px 10px;background:linear-gradient(#f6e3bf,#efd6a8);border-bottom:2px solid #e2c48e}
#tcg .hd b{font-size:17px;color:#6b3f1d;letter-spacing:.04em}
#tcg .x{width:30px;height:30px;border-radius:50%;background:#fff8ec;border:2px solid #d9b77c;color:#8a5a2a;font-size:17px;line-height:26px;text-align:center}
#tcg .bd{position:absolute;top:56px;left:0;right:0;bottom:0;overflow:hidden}
#tcg .in{padding:10px 14px 40px}
#tcg .sec{background:#fffdf7;border:1.5px solid #ead7b2;border-radius:12px;padding:10px 12px 9px;margin:0 0 10px;box-shadow:0 2px 0 #f0e2c4}
#tcg h3{display:flex;align-items:center;gap:8px;margin:0 0 6px;font-size:15px;color:#6b3f1d}
#tcg h3 i{flex:none;width:24px;height:24px;border-radius:50%;font-style:normal;font-size:13px;line-height:24px;text-align:center;color:#fff;background:#d9a443}
#tcg p{margin:3px 0;font-size:12.5px;line-height:1.55;color:#5a3a1c}
#tcg p b{color:#c2456f}
#tcg table{width:100%;border-collapse:collapse;margin:4px 0 2px;font-size:12.5px;color:#5a3a1c}
#tcg td{padding:4px 6px;border-bottom:1px dashed #ead7b2}
#tcg td:first-child{width:86px;font-weight:700;color:#b06a12;text-align:center;background:#fff4dc;border-radius:6px;line-height:1.25;white-space:nowrap}
#tcg td:first-child small{display:block;font-size:10px;font-weight:400;color:#a8865a;letter-spacing:.02em}
#tcg tr:last-child td{border-bottom:0}
#tcg .pt{font-weight:700;color:#3f7f3a}
#tcg .rt{font-weight:700;color:#c2456f}
#tcg .tk{font-weight:700;color:#b07a10}
#tcg .zn{font-weight:700;color:#6a4fd0}
#tcg .gk{font-weight:700;color:#d8352c}
#tcg .note{font-size:11px;color:#8a6a48}
#tcg .hh{margin:8px 0 2px;font-weight:700;color:#6b3f1d}
`;
  // 第4.140版（11/10 14:14 まさちゃん「あと項目ごとに%を説明書に載せるようにして！」）：当たりやすさは 項目ごとに ％（となりに 小さく 分数）。
  //   第4.142版（11/10 17:20 の 指定）：ルーレットと チケットの 分数を かえた（いつも 1/125・1/245・1/399・チケット 1/600／幻の馬 1/15・1/30・1/60／神様馬 1/8・1/16・1/32）
  //   ％は 分数から 数える（pc）。分数は tc_app.js（PRIZES・PRIZES_VISIT・P_…）・tc_care.js（RULE.win・金のニンジン）と 同じ 数（test_tc.py が 見くらべる）
  const pc = (d, n) => {               // n/d → '約1.18%'（ちょうどの 数は「約」なし：10%・0.1%）
    const x = (n || 1) / d * 100, s = String(+x.toFixed(x >= 10 ? 1 : x >= 0.1 ? 2 : x >= 0.001 ? 3 : 5));      // とても 小さい 数（激馬熱馬 1/299999＝約0.00033%）は 5けた まで
    return (Math.abs(+s - x) > 1e-9 ? '約' : '') + s + '%';
  };
  const R = (d, html) => `<tr data-d="${d}"><td>${pc(d)}<small>1/${d}</small></td><td>${html}</td></tr>`;
  const PT = v => `<span class="pt">${v}P</span> GET`, RT = (a, b) => `<span class="rt">ルーレット</span>（${a}Pか${b}P）`;
  // 第4.141版（11/10 15:52 まさちゃん「壁紙チケット or 8000pにして！」→ 16:08「じゃあ7000pにして！」）：チケット 1枚は 壁紙の 解放か この ポイントに かえるかを 選べる（数は points.js の TICKET_POINTS）
  const TKO = (typeof window !== 'undefined' && window.TengelPoints && window.TengelPoints.TICKET_OFF) || 50;      // 第4.321版：チケット 1枚＝壁紙 1つが 50%オフ
  const TKP = ((typeof window !== 'undefined' && window.TengelPoints && window.TengelPoints.TICKET_POINTS) || 7000).toLocaleString('ja-JP');
  const RS = { cares: 5, min: 5, limit: 30, draws: { maboroshi: 10, kamisama: 5 } };      // draws（第4.168版）：幻の馬・神様馬の 抽選の 上限（tc_app.js の VISIT_DRAWS と 同じ 数）      // 馬の リセット：お世話 5回 → 5分・幻の馬／神様馬の タイムリミット 30分（tc_app.js の RESET_CARES・RESET_MIN・VISIT_MIN と 同じ 数：test_tc.py が 見くらべる）
  // 第4.165版（まさちゃん 11/13 11:46「お世話でポイントGET 確率少し変える(ここだけ) 1/15で10P 1/25で20P 1/55で50P 1/95で100P」）：10P 1/10 → 1/15・20P 1/20 → 1/25・50P 1/50 → 1/55・100P 1/85 → 1/95（ほかは そのまま）
  // 第4.165版（11/13 12:51「ポイントの特化ゾーンを作る … 特化ゾーンも、トレーニングセンターの説明書に追加」）：ポイント特化ゾーン（tc_app.js の ZONE と 同じ 数：test_tc.py が 見くらべる）
  //   1/699 で 入る（どの 表にも 1行）・スタート 1,000P・レバー 1回ごとに 60% で ＋2,000P・12回 つづけて 上乗せで MAX 25,000P・平均 約3,993P（≒4,000P）
  //   第4.230版（まさちゃん 2026/11/27 00:13「この赤四角の中、当選確率それぞれ100増やして！」）：1/699 → 1/799
  //   第4.236版（まさちゃん 2026/11/28 10:28「その下のチケット扉と特化ゾーンは70ずつ増やして！」）：1/799 → 1/869
  //   第4.272版（まさちゃん 2026/12/07 01:47「赤四角の中の当選確率それぞれ100増やして」）：1/869 → 1/969
  //   第4.280版（まさちゃん 2026/12/12 08:24「ルーレット以降の確率あと100倍ずつ増やして当たりにくくして！ 高確ゾーンと神様馬ゾーンと幻の馬ゾーンの時の確率は変えないで！」・答え「分母を＋100ずつ」）：
  //     いつもの 表 1/969 → 1/1069（d）。高確ゾーン・幻の馬・神様馬の 間は 1/969 の まま（d0）
  const ZONE = { d: 1069, d0: 969, start: 1000, add: 2000, rate: 0.6, max: 12 };
  const ZV = n => ZONE.start + ZONE.add * n, ZP = n => (n < ZONE.max ? Math.pow(ZONE.rate, n) * (1 - ZONE.rate) : Math.pow(ZONE.rate, ZONE.max));      // 上乗せ n回の 合計・そう なる 確率
  const ZAVG = Array.from({ length: ZONE.max + 1 }, (_, n) => ZV(n) * ZP(n)).reduce((a, b) => a + b, 0);
  const cm = v => Math.round(v).toLocaleString('ja-JP');
  const ZROW = R(ZONE.d, `<span class="zn">ポイント特化ゾーン</span>（最大${cm(ZV(ZONE.max))}P）`), ZROW0 = R(ZONE.d0, `<span class="zn">ポイント特化ゾーン</span>（最大${cm(ZV(ZONE.max))}P）`);      // 1行に おさまる 長さ（「1,000P〜25,000P」は 2行に なる）。くわしくは 下の 項目「ポイント特化ゾーン」
  // 第4.175版（まさちゃん 2026/11/15 13:56「トレーニングセンターに激馬熱馬当選を追加　1/299999 … 40000P」）：激馬熱馬（tc_app.js の GEKI と 同じ 数：test_tc.py が 見くらべる）。どの 表にも 1行
  const GEKI = { d: 299999, v: 40000 };
  const GROW = R(GEKI.d, `<span class="gk">激馬熱馬</span>（${cm(GEKI.v)}P）`);
  // 第4.230版：ルーレット 1/125・1/245・1/399 → 1/225・1/345・1/499・チケット 1/600 → 1/700（tc_app.js の PRIZES と 同じ 数：test_tc.py が 見くらべる）
  // 第4.236版（まさちゃん 11/28 10:28「赤丸のルーレットの確率あと50ずつ増やして」「チケット扉と特化ゾーンは70ずつ増やして！」）：ルーレット 1/275・1/395・1/549・チケット 1/770
  // 第4.272版（まさちゃん 12/07 01:47「赤四角の中の当選確率それぞれ100増やして」）：ルーレット 1/375・1/495・1/649・チケット 1/870
  // 第4.280版（まさちゃん 2026/12/12 08:24・答え「分母を＋100ずつ」「ルーレット・チケット・特化ゾーン」）：ルーレット 1/475・1/595・1/749・チケット 1/970（ポイント特化ゾーン 1/1069）。
  //   ＋ バトルコイン増幅チケット 1/669（08:28・答え「50%50%」：×2 か ×5）。高確ゾーンの 間は 前の 数（RTD0・TKD0・ZONE.d0）の ×4（tc_app.js の PRIZES_HIGH）
  const RTD = [475, 595, 749], TKD = 970, CTD = 669, RTD0 = [375, 495, 649], TKD0 = 870, HX = 4;
  const CARE = [15, 25, 55, 95, 99, 121, RTD[0], RTD[1], RTD[2], TKD, CTD, ZONE.d, GEKI.d];      // お世話の 当たり ぜんぶ（合わせた ％を 出す）
  // 第4.165版：お世話トークンの 購入（組は points.js の TOKEN_PACKS：なければ 同じ 数）・たまる 間（tc_app.js の TOKEN_MIN と 同じ 数：test_tc.py が 見くらべる）
  // 第4.230版（まさちゃん 2026/11/27 00:29「お世話トークン5分に５つから8分に５つに変更して！」）：5分 → 8分
  const TOK = { every: 8, step: 5, max: 25 };
  const PACKS = ((typeof window !== 'undefined' && window.TengelPoints && window.TengelPoints.TOKEN_PACKS) || [[1, 100], [5, 500], [10, 1000], [15, 1500], [20, 2000], [25, 2500]]).map(x => x.slice());
  // 第4.173版：お世話チャレンジ（tc_drop.js の BALLS・tc_app.js の dropTone と 同じ：test_tc_drop.py が 見くらべる）。色の 名前・字の 色・その 色で 出る 当たり
  const DP = { name: 'お世話チャレンジ', balls: 5, tone: [['青', '#2f7fe0', '10P〜300P'], ['緑', '#2f9f4a', 'ルーレット（800Pか1600P）'], ['紫', '#8a4ad8', 'ルーレット（1600Pか3200P）'], ['赤', '#d8352c', 'ルーレット（3200Pか6400P）'],
    ['金', '#b8860b', '幻の馬のルーレット・ポイント特化ゾーン'], ['虹', '#c2456f', '神様馬のルーレット・チケット・コイン増幅チケット'], ['激馬熱馬', '#d8352c', '激馬熱馬（40,000P）']] };      // 第4.175版：7つめ＝激馬熱馬
  const SEC = [
    // 第4.159版（まさちゃん 11/12 10:37）：トークンの 上限 25・お世話の あとの PUSH（押した ときに 抽選）・1個／まとめての スイッチ／12:48・14:50：10分ごとに 5つ（12:48 は 5分ごと → 14:50 に 10分ごとへ）・最大の ときに 撫でると「お世話トークンが最大だよ！」／
    //   13:27：ハートの 抽選は トークンが 20こ未満の とき だけ（20こ以上は 抽選待ち → 20こを 切ったら 抽選）
    //   第4.165版（11/13 11:46「お世話トークンに5分で5個追加に変更」）：5分ごとに 5つ・購入の 項目を 足した
    ['ト', '#d9a443', 'お世話トークン', `<p>・<b>${TOK.every}分ごとに${TOK.step}つ</b>たまる（最大<b>${TOK.max}個</b>）</p><p>・「ご飯」「お掃除」の後に出る<b>PUSH</b>を1回押すと1つ使う</p><p>・「撫でる」「呼ぶ」はトークンなしでできる（ご飯・お掃除も<b>「抽選をしない」</b>ならトークンなし）</p><p>・ポイントで買うこともできる（下の「お世話トークンの購入」）</p>`],
    ['買', '#3f9f5a', 'お世話トークンの購入', `<p>・下の列の1番右の<b>「お世話トークン購入」</b>を押すと、ポイントで買えるよ</p>
      <table data-tab="packs">${PACKS.map(([n, c]) => `<tr data-n="${n}"><td>${n}個</td><td><span class="pt">${c.toLocaleString('ja-JP')}P</span></td></tr>`).join('')}</table>
      <p>・持てるのは<b>最大${TOK.max}個</b>まで（今の数と合わせて${TOK.max}個を超える数は、そのときは買えないよ）</p>
      <p>・「買う」→「○○Pで買う」と2回押すと決まり</p>
      <p class="note">買ったトークンはポイントに戻せないよ。当たりの確率は下の「お世話でポイントGETチャンス」「ポイント特化ゾーン」「幻の馬・神様馬がいる間」の表のとおり</p>`],
    // 第4.175版（まさちゃん 2026/11/15 13:56「お世話ボタンを押した時に、・抽選をする・抽選をしない を選べるようにする！」）
    ['選', '#c98a1c', '抽選をする／しない', `<p>・「ご飯」「お掃除」を押すと、先に<b>「抽選をする」「抽選をしない」</b>を選ぶよ</p>
      <p>　<b>抽選をする</b> → お世話が終わるとPUSHが出る（トークンを使って抽選）</p>
      <p>　<b>抽選をしない</b> → お世話だけ（PUSHは出ない・<b>トークンは使わない</b>・0個でもできる）</p>
      <p data-n="nolot" class="note">「抽選をしない」お世話は、お世話の回数（馬の育ち・馬のリセット・ミッション）には数えないよ。金のエサ・金のリンゴ・金のニンジンも出ないよ</p>`],
    ['押', '#d8352c', 'お世話の後のPUSH', `<p>・ご飯・お掃除（<b>「抽選をする」</b>を選んだとき）が終わると<b>PUSH</b>が出るよ。押すと<b>トークンを1つ</b>使って抽選！</p>
      <p>・当たりは押したときに出るよ（ハズレは「プフォ」の音だけ）</p>
      <p>・PUSHの横のスイッチで<b>「1個使う」「まとめて使う」</b>を選べる（前に選んだ方を覚えているよ）</p>
      <p>　<b>1個使う</b> → 1回押したらおしまい</p>
      <p>　<b>まとめて使う</b> → トークンがある間、続けて何回でも押せる（押した回数分トークンが減る）。やめるときは「終わる」</p>
      <p class="note">トークン1つがお世話1回（馬の育ちやミッションの回数も、押した回数分数えるよ）</p>`],
    // 第4.173版（まさちゃん 2026/11/14 23:34「トレーニングセンターの抽選を、今のボタンと、もう一つボール落としができるようにしたい！」）：お世話チャレンジ（玉を 落とす 台：tc_drop.js）。
    //   当たりやすさは PUSH と 同じ（下の 表）。馬バレの 色の 表は tc_app.js の dropTone と 同じ（test_tc_drop.py が 見くらべる）
    //   第4.212版：お世話チャレンジは「おもちゃ」（3,000P で 解放：points.js の COST.toy・TOYS）
    //   第4.233版（11/27 21:59「玉落としは保留が5個溜まるまでは、お世話トークンがあれば連続でできるようにしてほしい」）：1回で 5個 まで → 当選の マスが 5つ たまる まで 続けて・「続けてやる」は トークン 1こ から
    ['玉', '#e2574c', DP.name, `<p>・PUSHが出たとき、左下の<b>「お世話チャレンジ」</b>を押すと、<b>玉を落とす台</b>で抽選できるよ</p>
      <p data-dp="toy">・初めに<b>3,000Pで解放</b>すると遊べるよ（入口の<b>「🔒 解放 3,000P」</b>を押すか、設定タブの「Pカスタム」の「おもちゃを購入」から。1回解放すれば、ずっと遊べるよ。PUSHの抽選は、解放しなくてもできるよ）</p>
      <p>・<b>「玉を落とす」</b>を押すたびに<b>トークンを1つ</b>使って、玉が1個落ちる（<b>「当選」のマスが${DP.balls}つたまるまで、トークンがあれば続けて落とせるよ</b>。前の玉が落ちている間も、次の玉を落とせるよ）</p>
      <p>・当たりやすさは<b>PUSHとまったく同じ</b>（下の表のとおり。どのコップに入っても同じ）</p>
      <p>・玉がコップに入ったとき、当たっていれば真ん中の<b>「馬バレ」</b>が光るよ。色で中身が分かる（青から虹へ、光が大きくなる）</p>
      <table data-tab="tone">${DP.tone.map(([nm, col, what]) => `<tr data-c="${nm}"><td><b style="color:${col}">${nm}</b></td><td>${what}</td></tr>`).join('')}</table>
      <p data-dp="miss">・外れのときは、馬バレが<b>白く</b>光るよ（薄く「ハズレ」の字）</p>
      <p data-dp="geki">・<b>激馬熱馬</b>のときは、馬バレが<b>プチュン！</b>と消えてから「激馬熱馬」が出るよ</p>
      <p>・当たりは<b>「当選」</b>のマスにたまる → ${DP.balls}つたまったら（トークンがなくなったときや、<b>「投入終了」</b>を押したときも）<b>「保留結果を見る」</b>で順に受け取ろう</p>
      <p data-dp="plus">・${DP.balls}つになったとき、まだ落ちている玉が当たったら、${DP.balls}つ目のマスの右上に<b>「＋1」</b>で足されるよ（結果でちゃんと受け取れる）</p>
      <p>・終わった後、トークンが<b>1個以上</b>残っていれば<b>「続けてやる」</b>か<b>「終わり」</b>を選べるよ</p>
      <p class="note">玉1個＝トークン1つ＝お世話1回（馬の育ちやミッションの回数も、玉の数ぶん数えるよ）</p>
      <p class="note">途中でアプリを閉じても、たまった当たりはなくならないよ（次に開いたときに「保留結果を見る」から）</p>`],
    ['P', '#e0a020', 'お世話でポイントGETチャンス', `<p>ご飯・お掃除の後の<b>PUSH</b>を押すたびに抽選！</p>
      <table data-tab="care">${R(15, PT(10))}${R(25, PT(20))}${R(55, PT(50))}${R(95, PT(100))}${R(99, PT(200))}${R(121, PT(300))}
      ${R(RTD[0], RT(800, 1600))}${R(RTD[1], RT(1600, 3200))}${R(RTD[2], RT(3200, 6400))}
      ${R(TKD, '<span class="tk">チケット</span>（壁紙' + TKO + '%オフ or ' + TKP + 'P・1〜3枚）')}${R(CTD, '<span class="tk">バトルコイン増幅チケット</span>（×2か×5・1枚）')}${ZROW}${GROW}</table>
      <p class="note" data-n="sum">全部合わせて${pc(1 / CARE.reduce((a, d) => a + 1 / d, 0))}（何か当たる）</p>
      <p class="note">ルーレットはどちらも50%</p>
      <p class="note">チケットは3枚 ${pc(8)}・2枚 ${pc(3)}・1枚 ${pc(24, 13)}</p>
      <p class="note">チケット1枚で、<b>鍵の壁紙1つを${TKO}%オフ</b>で解放するか、<b>${TKP}P</b>に変えるか、選べるよ（設定の「着せ替え」）</p>
      <p class="note" data-n="ct">バトルコイン増幅チケットは<b>×2か×5</b>（50%ずつ）。TENGERカードバトルの<b>コンピュータとの対戦・決戦調査の前</b>に使うと、勝ったとき（決戦調査は討伐したとき）のバトルコインが×2・×5になるよ（使うとチケットは1枚減って、負けたときは増幅なし。友達バトル・通信対戦では使えないよ）</p>
      <p class="note">ポイント特化ゾーン・激馬熱馬は下の項目を見てね</p>`],
    ['虹', '#7a5ad8', 'ポイント特化ゾーン', `<p>・PUSHを押したとき<b>${pc(ZONE.d)}</b>（1/${ZONE.d}）で突入！（高確ゾーン・幻の馬・神様馬の間は<b>${pc(ZONE.d0)}</b>・1/${ZONE.d0}）</p>
      <p>・スタートは<b>${cm(ZV(0))}P</b></p>
      <p>・<b>「レバーを押し込め！」</b>→ レバーをタップするたびに<b>${Math.round(ZONE.rate * 100)}%</b>で<b>＋${cm(ZONE.add)}P上乗せ</b>（虹色の光）</p>
      <p>・上乗せに失敗（${Math.round((1 - ZONE.rate) * 100)}%）したらそこでおしまい → それまでの合計をGET</p>
      <p>・<b>${ZONE.max}回続けて</b>上乗せすると<b>MAX ${cm(ZV(ZONE.max))}P</b></p>
      <p data-n="zavg" data-v="${Math.round(ZAVG)}">・ゾーン1回の平均は<b>約${cm(Math.round(ZAVG / 100) * 100)}P</b></p>
      <table data-tab="zone">${Array.from({ length: ZONE.max + 1 }, (_, n) => `<tr data-n="${n}"><td>${pc(1 / ZP(n))}</td><td>上乗せ <b>${n}回</b> → <span class="pt">${cm(ZV(n))}P</span>${n === ZONE.max ? '（MAX）' : ''}</td></tr>`).join('')}</table>
      <p class="note">上乗せできる回数は、ゾーンに入ったときに決まっているよ（途中でアプリを閉じても、次に開いたときに合計を受け取れるよ）</p>`],
    ['激', '#d8352c', '激馬熱馬', `<p>・抽選（PUSH・お世話チャレンジの玉）1回ごとに<b>${pc(GEKI.d)}</b>（1/${GEKI.d}）で当選！（いつもの馬・幻の馬・神様馬のどのときも）</p>
      <p data-n="gekiv">・<b>${cm(GEKI.v)}P</b> GET</p>
      <p>・<b>PUSH</b>で当たると、押したとたんに画面が<b>プチュン！</b>→ 真っ暗 → 天国 →「40000P獲得」</p>
      <p>・<b>お世話チャレンジ</b>で当たると、馬バレがプチュン！→「激馬熱馬」→<b>「保留結果を見る」</b>で天国へ</p>
      <p class="note">途中でアプリを閉じても、次に開いたときに受け取れるよ</p>`],
    // 第4.264版（まさちゃん 2026/12/05 09:34）：ハートは 1回で ＋3・3分に 1回（3分に 3個まで）・抽選 1/22 → 1/6
    // 第4.320版（まさちゃん 2026/12/27 11:01「ハートを貰える時間に制限を無くして！…撫でるを開いて閉じるまでで1回計算 1/2でハート1個 1/5でハート2個 1/8でハート3個」）：tc_care.js の RULE.petHearts と 同じ
    // 第4.292版（まさちゃん 2026/12/15 20:27「撫でるのお世話トークン抽選、確率1/4にして！」）：抽選 1/6 → 1/4（tc_care.js の RULE.win と 同じ）
    // 第4.319版（まさちゃん 2026/12/24 12:20「トレーニングセンターの仲良しハート、3分に一回3個自動で貯まるようにできる？自動で貯めるのは最大7個までにして！」）：3分ごとに ＋3・7こまで（tc_care.js の RULE.auto… と 同じ）
    ['撫', '#e86a92', '撫でる → 仲良しハート', `<p>・3回撫でると<b>ハートの抽選</b>（撫でるを開いて閉じるまでで<b>1回</b>）</p>
      <table data-tab="pet">${R(2, 'ハート <b>1個</b>')}${R(5, 'ハート <b>2個</b>')}${R(8, 'ハート <b>3個</b>')}</table>
      <p class="note">残りの17.5%は、ハートが出ないよ</p>
      <p>・<b>時間の制限はない</b>よ。閉じてからまた撫でれば、何回でも抽選できるよ</p><p>・何もしなくても、<b>3分ごとに3個</b>ずつ<b>自動でたまる</b>（自動は<b>7個</b>まで・アプリを閉じている間もたまるよ）</p><p>・続けて<b>5回</b>まで → 5回撫でたら<b>7秒</b>お休み</p>
      <p>・ハート<b>10個</b>で抽選（<b>${pc(4)}</b>・1/4）</p><p>　当たり → <b>ぴょん！</b>お世話トークン<b>×5</b></p><p>　ハズレ → ふぅ〜</p>
      <p>・抽選は<b>お世話トークンが20個未満</b>のときだけ。<b>20個以上</b>（最大の25個も）のときは、ハートが10個たまっても<b>抽選待ち</b> → PUSHを押してトークンが<b>20個を切ったら</b>抽選が始まるよ</p>
      <p class="note">トークンは最大25個まで。25個のときに撫でると「お世話トークンが最大だよ！」と出るよ</p>`],
    ['呼', '#5aa7c4', '呼ぶ', `<p>・「近づいてくる」「振り向く」「甘える」のどれか（${pc(3)}ずつ・1/3）</p><p>・続けて<b>5回</b>まで → 5回呼んだら<b>7秒</b>お休み</p>`],
    ['食', '#e07a3a', 'ご飯', `<p>・エサ・リンゴ・ニンジンから選ぶ</p><p>・<b>今日の好物</b>だと大喜び</p><p>・<b>金のエサ・金のリンゴ・金のニンジン</b>（それぞれ${pc(30)}・1/30）→ 仲良しハート<b>＋3</b></p>`],      // 第4.230版（まさちゃん 11/27 00:37「りんごとバケツのエサも金色作れる？効果は金のニンジンと同じでいいから！」）
    // 第4.165版（11/13 12:59「ほうきと、ちりとりも自由に動かして、ゴミのところまで持っていってほうきで片付けられるようにして！」）：道具は 指で つかんで 運ぶ
    ['掃', '#6aa86a', 'お掃除', `<p>・<b>15分ごと</b>にゴミが<b>5か所</b>に散らばる（片付けるまで次のゴミは出ない）</p><p>・うんちは2分ごとに<b>${pc(7)}</b>（1/7）で出る（アプリを閉じている間も。3個まで）</p><p>・お掃除できるのは<b>ゴミかうんちがあるとき</b>だけ</p><p>・<b>ほうき</b>と<b>ちりとり</b>は、指でつかんで好きな所へ運べるよ</p><p>・ほうきでゴミを押して、ちりとりへ掃き入れよう（1回で全部片付く）</p><p>・<b>金のうんち</b>（うんちの${pc(20)}・1/20）→ 運がついた！<b>高確ゾーン</b>（お世話5回）</p>`],
    // 第4.320版（まさちゃん 2026/12/27 09:17・09:19）：お知らせ（tc_launch.js の TCCareNotify・app_note.js）
    ['知', '#d9883a', 'お知らせ', `<p>・<b>お世話トークンが25個</b>たまったとき →「お馬さんがお腹が減ってるよ！」</p><p>・アプリを閉じている間に<b>金のうんち</b>をしたとき →「何やらうんが良さそうだ！」</p>
      <p>・設定の<b>「トレーニングセンターのお知らせ」</b>でオン・オフを選べるよ</p><p>・通知がオフのときは、<b>アプリを開いたとき</b>に画面の上でお知らせするよ</p>
      <p class="note">夜11時から朝7時までの分は、朝7時に届くよ</p>`],
    ['★', '#8a62c8', '2分ごとのチャンス', `<p>・<b>高確ゾーン</b> ${pc(50)}（1/50・お世話5回の間当たりやすい）</p>
      <p class="hh">高確ゾーンの間（お世話5回）の当たり</p>
      <table data-tab="high">${[[15, PT(10)], [25, PT(20)], [55, PT(50)], [95, PT(100)], [99, PT(200)], [121, PT(300)], [RTD0[0], RT(800, 1600)], [RTD0[1], RT(1600, 3200)], [RTD0[2], RT(3200, 6400)],
        [TKD0, '<span class="tk">チケット</span>（壁紙' + TKO + '%オフ or ' + TKP + 'P・1〜3枚）'], [ZONE.d0, `<span class="zn">ポイント特化ゾーン</span>（最大${cm(ZV(ZONE.max))}P）`], [GEKI.d, `<span class="gk">激馬熱馬</span>（${cm(GEKI.v)}P）`]]
        .map(([d, html]) => `<tr data-d="${d}" data-x="${HX}"><td>${pc(d, HX)}<small>${HX}/${d}</small></td><td>${html}</td></tr>`).join('')}</table>
      <p class="note">高確ゾーンの間は、バトルコイン増幅チケットは出ないよ</p>`],      // 第4.280版：高確ゾーンの 確率は かえない（前の 表の ×4）
    // 第4.144版（11/10 18:04 まさちゃん「馬のリセットは5分に切り替えよう！…」・18:19「この仕組みもトレーニングセンターの説明書に記載して！」）：馬の リセット（次の 馬の 抽選）
    ['替', '#2f8f83', '馬のリセット（次の馬の抽選）', `<p>・お世話（ご飯・お掃除）を<b>${RS.cares}回</b>すると、リセットのタイマーがスタート</p>
      <p>・タイマーが<b>${RS.min}分</b>たつとリセット → 次の馬を抽選</p>
      <p>・<b>幻の馬</b> ${pc(245)}（1/245）・<b>神様馬</b> ${pc(399)}（1/399）がやってくる（それ以外はいつもの馬のまま）</p>
      <p class="note">お世話をしないと馬は変わらないよ（開いているだけでは抽選しないよ）</p>
      <p class="note">お世話の途中はリセットしないよ（終わってから）</p>
      <p class="note">抽選の演出の間も切り替わらないよ（終わってから）</p>`],
    ['降', '#7a4ab0', '幻の馬・神様馬がいる間', `<p>やってくるとフィールドが変わって、お世話の当たりが変わるよ</p>
      <p data-n="draws">・抽選（お世話の後のPUSH）は、<b>幻の馬は最大${RS.draws.maboroshi}回</b>・<b>神様馬は最大${RS.draws.kamisama}回</b>まで。使い切ると帰るよ</p>
      <p>・帰るのは、<b>抽選を使い切ったとき</b>・<b>お世話${RS.cares}回の後${RS.min}分</b>（リセット）・<b>来てから${RS.limit}分</b>（タイムリミット）の一番早いとき</p>
      <p>・左上の「仲良し」の下に「タイムリミット・抽選の回数・切り替わりタイマー」が出るよ</p>
      <p class="hh">🌙 幻の馬</p>
      <table data-tab="maboroshi">${R(15, RT(800, 1600))}${R(30, RT(1600, 3200))}${R(60, RT(3200, 6400))}${ZROW0}${GROW}</table>
      <p class="hh">✨ 神様馬</p>
      <table data-tab="kamisama">${R(8, RT(2000, 4000))}${R(16, RT(5000, 10000))}${R(32, RT(10000, 20000))}${ZROW0}${GROW}</table>
      <p class="note">いる間はこの表だけ（いつものポイント・チケットは出ないよ）</p>`],
    // 第4.252版（まさちゃん 11/30 08:50「馬の成長は75回1段階成長にして！…抽選中は75回を超えても成長のテロップや演出は入れず、その抽選が終わったら出るようにして！(音付きで)」・08:51「馬の切り替わるタイミングも抽選のあとね！」）
    ['育', '#b07a46', '育つ・色が変わる', `<p>・お世話<b>50回ごと</b>に大きく育つ（50・100・150・200・250回。250回で一番大きいサイズ）</p><p>・一番大きくなってから<b>400回</b>（全部で650回）で次の色の子に（ブラウン → まだら → ブラック → ホワイト → 肌色）</p>
      <p>・PUSH・お世話チャレンジの<b>抽選の間は育たない</b>よ。抽選が全部終わってから「大きく育ったよ」（音つき）</p>
      <p class="note">次の色の子に変わるのも、抽選が終わってから</p>
      <p>・<b>200回</b>（5段階目の大きさ）になると、<b>「トレーニング」</b>と<b>「レースへ出走する」</b>が解放されるよ</p>`],
    // 第4.323版（まさちゃん 2026/12/29 08:23「トレーニングセンターの馬のレース機能を追加して！…トレーニングセンターの馬に脚質ステータス機能をつける。」）：脚質・トレーニング・レース・枠番抽選（tc_run.js・race/skills.js・race/series.js・tc_care.js の RULE.tr と 同じ 数：test_v323.py が 見くらべる）
    ['脚', '#0c6b45', '脚質適性（逃げ・先行・差し・追込）', `<p>・お世話<b>50回ごと</b>に、脚質のメーターが<b>1つ</b>伸びるよ（<b>300回</b>まで・全部で<b>6回</b>。1つの脚質は<b>4つ</b>まで）</p>
      <p>・伸びる脚質は、<b>50回目のお世話</b>で選んだもので決まるよ</p>
      <table data-tab="style">${[['エサ', '逃げ', '1・2枠'], ['リンゴ', '先行', '3・4枠'], ['ニンジン', '差し', '5・6枠'], ['お掃除', '追込', '7・8枠']].map(([a, b, c]) => `<tr data-k="${a}"><td>${a}</td><td><b>${b}</b>（${c}）</td></tr>`).join('')}</table>
      <p>・左上の<b>「脚質適性」</b>を押すと、今のメーターと発動の確率が見られるよ</p>
      <p class="note">その脚質がもう4つのときは、次に選んだ別のお世話で伸びるよ</p>
      <p class="note">脚質はその馬だけのもの。次の色の子に変わると、初めからになるよ。幻の馬・神様馬がいる間は、脚質適性は出ないよ</p>`],
    ['練', '#2f9f6a', 'トレーニング → トレーニングトークン', `<p>・馬が<b>5段階目の大きさ</b>（お世話200回）になると、左下の<b>「トレーニング」</b>が解放されるよ（それまでは🔒）</p>
      <p>・1回押すと<b>トークンの抽選</b></p>
      <table data-tab="train">${R(2, 'トークン <b>1個</b>')}${R(5, 'トークン <b>2個</b>')}${R(8, 'トークン <b>3個</b>')}</table>
      <p class="note">残りの17.5%は、トークンが出ないよ。時間の制限はないから、何回でもできるよ（演出はタップでスキップ）</p>
      <p>・何もしなくても、<b>3分ごとに3個</b>ずつ<b>自動でたまる</b>（自動は<b>9個</b>まで・アプリを閉じている間もたまるよ）</p>
      <p>・トークン<b>10個</b>で抽選（<b>${pc(5)}</b>・1/5）→ 当たると<b>お世話トークン×5</b></p>
      <p>・左上の<b>「仲良し」</b>の欄を押すと、<b>「トレーニング」</b>と入れ替わるよ（⇄ の印）</p>
      <p class="note">抽選は、仲良しハートと同じで、お世話トークンが20個未満のときだけだよ</p>`],
    ['走', '#b3202a', 'レースへ出走する', `<p>・馬が<b>5段階目の大きさ</b>（お世話200回）になると、<b>出走権を6枚</b>もらえるよ。右下の<b>「レースへ出走する」</b>から、1枚で1レース走れるよ</p>
      <table data-tab="race">${[['暁の蹄賞', 5000], ['疾風カップ', 5000], ['雲海ステークス', 5000], ['銀翼記念', 10000], ['天空王冠', 15000], ['TENGERグランプリ', 20000]].map(([n, v], i) => `<tr data-v="${v}"><td>第${i + 1}戦</td><td>${n}　<span class="pt">${cm(v)}P</span></td></tr>`).join('')}</table>
      <p>・<b>1着</b>になるとポイントGET！（同着も1着だよ）</p>
      <p>・「抽選する」で枠番が決まる → 出走表 → 「出走する」でスタート</p>
      <p>・次の色の子に変わると、出走権もレースも<b>初めから</b>になるよ（残った出走権は持ち越せないよ）</p>
      <p class="note">途中で戻っても、出走権は減らないよ。もう一度「レースへ出走する」を押すと、続きが見られるよ</p>
      <p class="note">レースの馬の名前と毛の色は、トレーニングセンターの馬と同じだよ</p>
      <p class="note">アプリの中だけの遊びのレースだよ（本物の競馬とは関係ないよ）</p>`],
    // 第4.324版（まさちゃん 2026/12/30 05:15「テンゲルのトレーニングセンターのレースアプリ変更点があるからzipから読み取って最新のバージョンにして！」）：レース中の 応援（race/cheer.js：1/15・1/3・区間の 秒 と 同じ 数：test_v324.py が 見くらべる）
    ['応', '#c8551a', 'レース中の「応援する！」', `<p>・レース中に<b>「応援する！」</b>を押すと、馬に応援が届くよ</p>
      <p>・押せるのは、<b>3つの区間で1回ずつ</b></p>
      <table data-tab="cheer">${[['最初の直線', 4, 8], ['コーナー', 8, 20], ['最後の直線', 20, 24]].map(([n, a, b], i) => `<tr data-a="${a}" data-b="${b}"><td>${i + 1}回目</td><td><b>${n}</b>　${a}〜${b}秒</td></tr>`).join('')}</table>
      <table data-tab="cheerp"><tr data-d="15"><td>${pc(15)}<small>1/15</small></td><td><b>「応援発動！」</b></td></tr><tr data-d="3"><td>${pc(3)}<small>1/3</small></td><td>発動したら、さらに抽選 → <b>逆転の1着</b></td></tr></table>
      <p class="note">もう1着に決まっているレースは、応援してもそのまま1着だよ（ポイントは同じ）</p>
      <p class="note">「結果へ」で飛ばすと、残りの区間の応援はできないよ</p>`],
    ['枠', '#2f5fc0', '枠番抽選の「発動」', `<p>・枠番を引くときに、下の3つを一緒に抽選するよ。<b>発動した脚質</b>と<b>引いた枠</b>が合ったら大チャンス！</p>
      <p class="hh">本気スイッチ（仲良しハート10個を達成した回数）</p>
      <table data-tab="bond">${[[10, 6], [20, 4], [30, 2]].map(([n, d]) => `<tr data-n="${n}" data-d="${d}"><td>${n}回</td><td>発動 <b>${pc(d)}</b>（1/${d}）</td></tr>`).join('')}</table>
      <p>　発動 → 4つの脚質のどれかが強くなる → 枠が合えば<b>1着確定</b></p>
      <p class="hh">努力スイッチ（トレーニングトークン10個を達成した回数）</p>
      <table data-tab="effort">${[[5, 5], [10, 4], [15, 3]].map(([n, d]) => `<tr data-n="${n}" data-d="${d}"><td>${n}回</td><td>発動 <b>${pc(d)}</b>（1/${d}）</td></tr>`).join('')}</table>
      <p>　発動 → <b>一番メーターが高い脚質</b>が強くなる → 枠が合えば<b>1着確定</b></p>
      <p class="hh">脚質メーター（引いた枠の脚質）</p>
      <table data-tab="meter">${[[1, 10, 3], [2, 8, 3], [3, 6, 2], [4, 4, 2]].map(([n, d, w]) => `<tr data-n="${n}" data-d="${d}" data-w="${w}"><td>${n}つ</td><td>発動 <b>1/${d}</b> → 1着確定 <b>1/${w}</b></td></tr>`).join('')}</table>
      <p>・脚質と枠が合って1着が決まると、<b>特別な走り方</b>が見られるよ（脚質ごとに<b>5種類</b>・全部で<b>20種類</b>）</p>
      <p class="note">発動しなくても、枠が合わなくても、普通に1着になるチャンスはあるよ（16頭のレース）</p>
      <p>・達成した回数と、次のスイッチまであと何回かは、左上の<b>「仲良し回数」「トレーニング回数」</b>のカウンターで見られるよ</p>
      <p class="note">回数は、その馬の分だけ数えるよ（次の色の子に変わると0から）</p>`],
    // 第4.330版（まさちゃん 2027/1/1 01:25「トレーニングセンターの馬バトルで友達とバトルと通信対戦入れられない？」）：馬バトル（tc_duel.js・race/duel.js と 同じ 数：test_v330.py が 見くらべる）
    ['戦', '#0e7a55', '馬バトル（友達・通信対戦）', `<p>・「レースへ出走する」→ <b>「馬バトル」</b>で、友達やネットの相手の馬と競走できるよ（馬が<b>5段階目の大きさ</b>の時）</p>
      <p>・2頭が<b>同じ16頭のレース</b>に出て、<b>先にゴールした方の勝ち</b></p>
      <p>・育てた<b>脚質メーター</b>と<b>本気スイッチ・努力スイッチ</b>は、そのまま引き継ぐよ</p>
      <p>・<b>出走権は使わない</b>よ。何回でも遊べる</p>
      <table data-tab="duel"><tr><td>友達と</td><td>近くのiPhoneと<b>部屋番号（4桁）</b>で</td></tr><tr data-tk="5"><td>すぐ対戦</td><td>ネットの誰かと。勝つと<b>お世話トークン5個チケット×1枚</b></td></tr><tr><td>番号</td><td>離れた友達と<b>番号（6桁）</b>で</td></tr></table>
      <p>・応援は<b>最初の直線</b>と<b>コーナー</b>で1回ずつ（<b>2回</b>）</p>
      <p>・チケットは、お世話トークン購入の窓の<b>「使う」</b>で、お世話トークン<b>5個</b>になるよ（好きな時に使える）</p>
      <p class="note">1着確定が1頭だけなら、その馬の勝ち。2頭とも・どちらもなしなら、抽選で決まるよ（応援の逆転もあるよ）</p>
      <p class="note">通信対戦では、馬の名前は相手に出ないよ。友達とのバトルは、ご褒美なしだよ</p>
      <p class="note">レースが始まった後にやめても、勝ち負けはそのまま決まるよ。すぐ対戦のチケットは、次にトレーニングセンターを開いた時に受け取れるよ</p>`],
    ['時', '#4a6aa8', '時間で変わるフィールド', `<p>・朝 7:00〜15:59・夕方 16:00〜18:59・夜 19:00〜6:59</p>`],
    // 第4.234版（まさちゃん 11/28 02:59）：牧場の 看板（tc_app.js の nameOpen）
    ['看', '#a0612a', '牧場の看板', `<p>・上の<b>看板</b>を押すと、<b>牧場の名前</b>を決められるよ（<b>12文字</b>まで・何回でも変えられる）</p><p>・初めは<b>「テンゲル牧場」</b></p>
      <p class="note">名前はこの端末の中だけに残るよ</p>`],
    // 第4.252版（まさちゃん 11/30 08:50「トレーニングセンターの馬に名前を付けれるようにしたくて…」）：馬の 名前（tc_app.js の hnSet）
    // 第4.254版（まさちゃん 11/30 13:40）：名前は 厩舎の 右の 看板（頭の 上の 名前は なくした）。看板の 色は フィールドの 時間・幻の馬・神様馬に 合わせる
    ['名', '#c2456f', '馬の名前', `<p>・厩舎の右（柵の前）の<b>看板</b>に、<b>馬の名前</b>が出るよ。看板を押すと、名前を決められるよ（<b>12文字</b>まで）</p><p>・初めは<b>「テンゲルのお馬さん」</b></p>
      <p>・看板の色は、フィールドの朝・夕方・夜と、幻の馬・神様馬が来た時の色に合わせて変わるよ</p>
      <p>・呼ぶ・撫でる・お世話・PUSH・抽選・お世話チャレンジの間は変えられないよ（押しても窓は出ない）</p>
      <p>・馬が切り替わると（次の色の子・幻の馬／神様馬が来る・帰る）<b>「テンゲルのお馬さん」</b>に戻るよ</p>
      <p>・幻の馬・神様馬がいる間は<b>「幻の馬」「神様馬」</b>（変えられない）</p>
      <p class="note">名前はこの端末の中だけに残るよ</p>`],
  ];
  let root = null, inner = null, body = null, t0 = null, withDrop = false;
  // 第4.173版：「お世話チャレンジ」の 項目は 台の 絵と データが 入って いる とき だけ 出す（入口が 出ない ときに 説明だけ 出さない）
  const dropReady = () => { try { return !!(typeof window !== 'undefined' && window.TCDrop && window.TCDrop.ready()); } catch (e) { return false; } };
  function build(el) {
    if (!document.getElementById('tcg-css')) { const st = document.createElement('style'); st.id = 'tcg-css'; st.textContent = CSS; document.head.appendChild(st); }
    root = document.createElement('div'); root.id = 'tcg'; withDrop = dropReady();
    root.innerHTML = `<div class="bk"></div><div class="sh"><div class="hd"><b>トレーニングセンターの説明書</b><div class="x">✕</div></div><div class="bd"><div class="in">` +
      SEC.filter(s => withDrop || s[2] !== DP.name).map(([ic, col, tt, html]) => `<div class="sec"><h3><i style="background:${col}">${ic}</i>${tt}</h3>${html}</div>`).join('') + `</div></div></div>`;
    el.appendChild(root); inner = root.querySelector('.in'); body = root.querySelector('.bd');
    // 第4.159版（バグ直し・まさちゃん 2026/11/12 14:54「トレーニングセンターの説明書開いたらすぐ閉じるようになってて表示されないよ！」）：
    //   「？」は フィールドの キャンバスの 上の 絵 ＝ 指を はなした とき（pointerup）に 説明書を 開く。指（タッチ）では その すぐ あとに 同じ 場所へ「クリック」が とどく →
    //   もう 開いて いる 説明書の うしろの 幕（.bk：押すと 閉じる）に 当たって、開いた 瞬間に 閉じて いた（マウスでは クリックは 押した 所＝キャンバスへ とどく ので 起きない ＝ テストで 見つからなかった）。
    //   → 開いて から GUARD 秒（下から 出て くる 間）は、幕と ✕ の クリックで 閉じない
    const shut = () => { if (performance.now() - openedAt >= GUARD * 1000) close(true); };
    root.querySelector('.x').addEventListener('click', shut);
    root.querySelector('.bk').addEventListener('click', shut);
    body.style.overflowY = 'auto';
  }
  let anim = null, onClose = null, openedAt = -1e9;
  const GUARD = 0.45;                  // 開いて から この 秒 だけ、うしろの 幕と ✕ の クリックで 閉じない（開いた 指の クリックが とどく ため）
  function tween(a, b, dur, done) {           // アプリ：下から すっと 出る・下へ すっと しまう
    if (anim) cancelAnimationFrame(anim); const t0 = performance.now();
    const f = () => { const u = Math.min(1, (performance.now() - t0) / (dur * 1000)); set(a + (b - a) * u); if (u < 1) anim = requestAnimationFrame(f); else { anim = null; if (done) done(); } };
    anim = requestAnimationFrame(f);
  }
  function open(el, opt) {
    if (root && withDrop !== dropReady()) { root.remove(); root = null; }      // 台の 絵が あとから 読めた：項目を 入れて 作り直す
    if (!root) build(el); root.style.display = 'flex'; openedAt = performance.now();
    if (opt && opt.anim) { onClose = opt.onClose || null; body.scrollTop = 0; set(0.001); tween(0, 1, 0.35); } else set(1);
  }
  function set(k) {                    // 0〜1：ひらき ぐあい（下から すっと）
    if (!root) return; const e = 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
    root.querySelector('.sh').style.transform = `translateY(${(1 - e) * 105}%)`; root.querySelector('.bk').style.opacity = String(e);
    root.style.display = k <= 0.001 ? 'none' : 'flex';
  }
  function scroll(f) { if (body) body.scrollTop = Math.max(0, Math.min(1, f)) * (body.scrollHeight - body.clientHeight); }
  function close(a) { if (a && root && root.style.display !== 'none') tween(1, 0, 0.3, () => { if (onClose) { const f = onClose; onClose = null; f(); } }); else set(0); }
  function isOpen() { return !!root && root.style.display !== 'none'; }
  return { open, set, scroll, close, isOpen, GUARD, get el() { return root; } };
})();
