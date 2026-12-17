// カットイン（第4.296版・まさちゃん 2026/12/16 14:10「カットイン演出 デザインは作成済み イメージ動画も載せるから、確認して作成して！」・14:11 参考動画 TENGER_Diagonal_Preview.mov）
//   予約した レースの 結果を 入れて いる とき（記録タブの 結果の 欄・「結果を決める」を 押す 前）、買い目の 当たりが 決まった 瞬間（その 組の 最後の 1頭を 入れた とき）に
//   決まった 確率で カットインを 出す（くじ）。どの 絵が 出るかは 当たりの 大きさ（fx.js の decide と 同じ 決まり：src.html の ciKind）で かわる
//     ・赤・ピンク・赤薔薇：1/8（ふつうの 当たり・デカ的中）
//     ・幻の馬・歯車時計：1/4（極ど的中）／神様馬・5体の雷馬：1/3（超神様的中）／幻の馬と神様馬：1/2（神様極的中）
//     ・（青・緑：1/15・あと1頭で 当たり → 第4.304版で なくした。第4.306版から「あと1頭」は 打つ ときに 調べない）
//   動き（参考動画と 同じ 流れ）：斜めの 光の 線 → 帯が 左から 開く（光の 頭が 先に 走る）→ 光って 止まる → 上下の 線と いっしょに 細く なって 消える
//     （ぜんぶで 約1.5秒・タップで 早送り・「演出を控えめにする」は 光の 線・光の 頭・目の 光・すべる 光・粒・炎を なくして ふわっと 出す）
//   第4.297版（まさちゃん 15:28）：出る・戻るを 早く・雷 → 第4.298版（17:18）：雷は なし・絵に なじむ 背景・目や 光が 光る・出る・戻るを もっと 早く（下の「見せる」）
//   第4.299版（18:05）：帯の 上と 下に 太い 雷（絵の 色）・出た 瞬間から 画面の ふち 4辺に 絵の 色の 炎（下の「雷」「炎」）
//   第4.300版（18:46・参考動画 TENGER_FlameSync_Preview.mov）：ふちの 炎を 大きく・帯の 上と 下から 外へ 燃える 炎・雷は 3本の 束・背景は 絵の うしろ だけ
//   第4.301版（19:12「雷消して！ あと目は幻の馬以外、光らせなくていい！ あとカットインの出る速度もっと上げて！」）：雷 なし・目の 光は 幻の馬 だけ・出る 速さ（開き きる まで 0.115秒 → 0.064秒）
//   第4.302版（19:33「カットインの絵の切れ目が、絵だけくり抜いた感が強くて変だから、なんとか自然にできない？」）：絵の 上と 下の ふちを ぼかす・帯の 炎を 絵の 上に して ふちに かかる
//   第4.305版（23:24「雷以外にも耳とか一緒に動いてるから直して！ 赤の演出が1番いい！ 他も合わせて！」→「炎の燃え方を赤と同じに」）：
//     雷の 絵から 耳・頭・かんむり・時計・水晶を のぞく（kisekae/cutin_art.py の EXCL）・炎は ぜんぶ 赤と 同じ 燃え方（ART の f）
//   第4.304版（21:39「カットインの絵の雷を大きくしてビリビリさせて！ で雷めちゃくちゃ光らせて！ 神様馬のカットイン一枚目に入れ替えて！ あと、それぞれおかしくならない程度にそれぞれ一回りくらい(任せる)大きくして！」・
//     21:40「青と緑消していいや！」）：絵の 中の 雷を 太く 光らせて ビリビリ（cin_<名前>_bolt.webp）・神様馬は 新しい 絵・絵を 1.16倍・青と 緑は なし（あと1頭の カットインは 出ない）
//   第4.303版（20:07「いやそうゆうことじゃない！ 元々のカットインの絵は形は変えずに、絵のくり抜いた感を無くしてほしいの！」）：
//     ぼかしと 炎の かぶせを やめて 絵の 形は 元の まま・絵の 形の 光を ぼかして うしろに（ふちから 光が にじむ）・絵と 炎の 間の 暗い 線を なくす
//   絵（cin_<名前>.webp）は アプリの 中（build_ios.py：ios/cutin_assets/・リポジトリには 入れない）。ない とき（CI）は 出さない
//   判定の 部分（status・event・pick）は node でも 読める（test_v296.py）
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TengelCutin = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // 絵ごとの 形（もとの 絵 1706×922 から 測った）：a＝帯の 角度（度）・cx, cy＝帯の まん中（絵の はば・高さに 対する 割合）・t＝帯の 太さ（光も 入れて・絵の 高さに 対する 割合）
  //   c1, c2＝光の 線・光の 頭・粒の 色。rb＝何色かの 絵（5体の雷馬・幻の馬と神様馬）
  //   第4.298版（まさちゃん 17:18「カットインの絵だけくっきり出過ぎてて変だから、いい感じに馴染む背景も付け足して！」「目とか光とか！」）：
  //     d＝帯の うしろの 背景の 色（絵に 合わせた 暗い 色）・e＝光らせる 目と 光る 所 [x, y（絵の 割合）, 大きさ, 色（なければ c2）, j（宝石・時計の 光：星を 出さない）]
  //   第4.301版（まさちゃん 19:12「目は幻の馬以外、光らせなくていい！」）：e（光る 目）は 幻の馬 だけ
  //   f＝炎の 明るい 色と しんの 色（第4.300版：赤だけ 火の 色：だいだい → うすい 黄）
  //     第4.305版（まさちゃん 23:24「赤の演出が1番いい！ 他も合わせて！」→「炎の燃え方を赤と同じに」）：ぜんぶ 赤と 同じ 燃え方（絵の 色の 明るく あざやかな 色 → うすい しん）
  //     色相を 少し ずらした あざやかな 色（赤 +30°・赤薔薇 +30°・幻の馬 +20°・神様馬 +12°・歯車時計 +10°・ピンク 0°）・しんは その 色の うすい 色。何色かの 絵は シェーダで 同じ 考え方
  var ART = {
    red: { a: -16.8, cx: 0.505, cy: 0.510, t: 0.52, c1: '#ff3b2f', c2: '#ffd27a', d: '#2e0605', f: ['#ff9a2a', '#fff1b8'] },                                    // 赤：最後の追い込み
    pink: { a: -15.6, cx: 0.506, cy: 0.516, t: 0.47, c1: '#ff4fa6', c2: '#ffe08a', d: '#360823', f: ['#ff2e95', '#ffbfdf'] },   // ピンク：折り紙の金翼
    rose: { a: -15.1, cx: 0.515, cy: 0.523, t: 0.50, c1: '#ff2a3c', c2: '#ff9aa6', d: '#26030b', f: ['#ff852e', '#ffedbf'] },   // 赤薔薇：薔薇女王の降臨
    phantom: { a: -17.2, cx: 0.515, cy: 0.534, t: 0.45, c1: '#c24dff', c2: '#f3c2ff', d: '#1a052e', e: [[0.615, 0.488, 2.3, '#d77bff', 1], [0.598, 0.478, 1.1, '#ffffff']], f: ['#fd2eff', '#ffbff3'] },   // 幻の馬：幻の馬の眼光
    clock: { a: -14.6, cx: 0.507, cy: 0.517, t: 0.54, c1: '#2fe3c4', c2: '#ffd27a', d: '#032420', f: ['#2efffe', '#bff9ff'] },   // 歯車時計：運命の一秒
    god: { a: -14.8, cx: 0.500, cy: 0.498, t: 0.49, c1: '#ffbf2e', c2: '#fff2c2', d: '#2e1c03', f: ['#ffd21e', '#fff3b0'], fc: '#ff2f1a', gl: [0.2508, 0.6387, 0.0852] },   // 神様馬：神様馬の光輪（第4.304版：新しい 絵）
    // 　第4.308版（まさちゃん 2026/12/17 09:11「神様馬のカットインの炎の色、赤黄にできる？」）：炎 だけ 赤と 黄（fc＝炎の もとの 色：赤 → f：黄 → うすい 黄）。帯・光・雷・線の 色（c1・c2：金）は そのまま
    // 　第4.309版（まさちゃん 09:18「顔の前の光だけめちゃくちゃ輝かせられる？」）：gl＝顔の 前の 光の 輪（中心 x・y：絵の 幅・高さに 対して／輪の 半径：絵の 幅に 対して。cin_god.webp 1280×692 で 中心 (321, 442)・半径 109）
    five: { a: -16.9, cx: 0.498, cy: 0.512, t: 0.50, c1: '#ffd33a', c2: '#ffffff', d: '#170b28', rb: ['#b44dff', '#ff3b3b', '#ffd33a', '#3be05a', '#3c9bff'] },   // 5体の雷馬：五色の疾走
    duo: { a: -16.8, cx: 0.509, cy: 0.520, t: 0.48, c1: '#c24dff', c2: '#ffc23a', d: '#1c0828', rb: ['#c24dff', '#ff7ad9', '#ffc23a'] }                                                   // 幻の馬と神様馬
  };
  var IDS = ['red', 'pink', 'rose', 'phantom', 'clock', 'god', 'five', 'duo'];      // 第4.304版：青・緑は なし
  var AR = 922 / 1706;      // 絵の 高さ ÷ はば
  // くじ（まさちゃんの 指定）：種類 → 確率と 出る 絵（どれが 出るかは 同じ 割合）
  var LOT = {
    reach: { p: 0, ids: [] },                              // あと1頭（第4.304版：青・緑を なくした ので 出ない）
    hit: { p: 1 / 8, ids: ['red', 'pink', 'rose'] },       // ふつうの 当たり・デカ的中
    sd: { p: 1 / 4, ids: ['phantom', 'clock'] },           // 極ど的中
    sgd: { p: 1 / 3, ids: ['god', 'five'] },               // 超神様的中
    gk: { p: 1 / 2, ids: ['duo'] }                         // 神様極的中
  };
  var api = {};

  // ---------- 当たりが 決まった・あと1頭 ----------
  // result.p＝[1着の 馬番…], [2着…], [3着…]（いま 欄に 入って いる もの）。まだ 入って いない 着は どの 組にも 入らない ダミーの 馬で うめて、
  //   それでも 当たり（reserve.js の judge）なら「当たりが 決まった」。まだ 入って いない 着の 1つに 組の 馬（枠の 券種は その 枠の 馬）を 1頭 入れると
  //   当たりが 決まる 組は「あと1頭」（単勝・複勝は 見ない）。中止・取消（返還）は 当たりに ならない
  //   → { hit: { 券種: [組…] }, keys: { '券種|組': 1 }（当たりが 決まった 組）, reach: { '券種|組': 1 }（あと1頭の 組） }
  var DUMMY = 901;
  var ONE = { '単勝': 1, '複勝': 1 };
  function fill(P) { return [0, 1, 2].map(function (i) { return P[i] && P[i].length ? P[i].slice() : [DUMMY + i]; }); }
  // 枠の 券種：大きい 番号は 8枠に なる ので、ダミーは その 組の 枠に 入らない 馬番（まだ 入って いない もの）
  function fillAvoid(R, Q, c, WN) {
    var used = {}, h = 1, N = Math.max(WN || 0, 8);
    Q.forEach(function (g) { g.forEach(function (x) { used[x] = 1; }); });
    return [0, 1, 2].map(function (i) {
      if (Q[i].length) return Q[i].slice();
      while (h <= N && (used[h] || c.indexOf(R.waku(h, WN)) >= 0)) h++;
      if (h > N) return [DUMMY + i];
      used[h] = 1; return [h++];
    });
  }
  function key(t, c) { return t + '|' + c.join('-'); }
  //   第4.306版：opt.reach＝false なら「あと1頭」を 調べない（あと1頭の カットインが ない ＝ 第4.304版から：src.html の ciState。打つ たびの 重さを へらす）
  function status(R, bets, result, n, wn, opt) {
    var out = { hit: {}, keys: {}, reach: {} }, noReach = !!(opt && opt.reach === false);
    if (!R || (result && result.abandoned)) return out;
    var P = [0, 1, 2].map(function (i) { return R.parseNos((((result && result.p) || [])[i] || []).join('-')); });
    var cancel = (result && result.cancel) || [], placed = {}, WN = +wn || +n || 0;
    P.forEach(function (g) { g.forEach(function (x) { placed[x] = 1; }); });
    var empty = [0, 1, 2].filter(function (i) { return !P[i].length; });
    Object.keys(bets || {}).forEach(function (t) {
      var list = bets[t] || []; if (!list.length) return;
      var isW = /^枠/.test(t);
      var judgeOne = function (cs, Q) { var one = {}; one[t] = cs; var j = R.judge(one, { p: Q, cancel: cancel, abandoned: false }, n, wn); return (j.per[t] && j.per[t].hit) || []; };
      var hitsOf = function (Q) {
        if (!isW) return judgeOne(list, fill(Q));
        var got = []; list.forEach(function (c) { if (judgeOne([c], fillAvoid(R, Q, c, WN)).length) got.push(c); }); return got;
      };
      var hits = hitsOf(P);
      if (hits.length) { out.hit[t] = hits; hits.forEach(function (c) { out.keys[key(t, c)] = 1; }); }
      if (ONE[t] || !empty.length || noReach) return;
      var cand = {};
      list.forEach(function (c) {
        if (out.keys[key(t, c)]) return;
        if (isW) { for (var h = 1; h <= (WN || 18); h++) if (!placed[h] && c.indexOf(R.waku(h, WN)) >= 0) cand[h] = 1; }
        else c.forEach(function (h) { if (!placed[h]) cand[h] = 1; });
      });
      var hs = Object.keys(cand).map(Number);
      empty.forEach(function (i) {
        hs.forEach(function (h) {
          var Q = P.slice(); Q[i] = [h];
          hitsOf(Q).forEach(function (c) { var k = key(t, c); if (!out.keys[k]) out.reach[k] = 1; });
        });
      });
    });
    return out;
  }
  // 前の 状態 → いまの 状態 で 出す もの。done＝この 結果の 欄で もう くじを ひいた 組（消して 打ち直しても もう ひかない）
  //   → { type: 'hit', hits: { 券種: [新しく 当たりが 決まった 組] } }／{ type: 'reach', keys: [...] }／null（当たりが 先：同じ 時に あと1頭も あっても 当たりの くじだけ）
  function event(prev, next, done) {
    prev = prev || { keys: {}, reach: {} }; done = done || {};
    var pk = prev.keys || {}, pr = prev.reach || {}, nh = {}, any = false;
    Object.keys((next && next.hit) || {}).forEach(function (t) {
      next.hit[t].forEach(function (c) { var k = key(t, c); if (pk[k] || done['h' + k]) return; (nh[t] = nh[t] || []).push(c); any = true; });
    });
    if (any) { Object.keys(nh).forEach(function (t) { nh[t].forEach(function (c) { done['h' + key(t, c)] = 1; }); }); return { type: 'hit', hits: nh }; }
    var nr = Object.keys((next && next.reach) || {}).filter(function (k) { return !pr[k] && !pk[k] && !done['r' + k]; });
    if (nr.length) { nr.forEach(function (k) { done['r' + k] = 1; }); return { type: 'reach', keys: nr }; }
    return null;
  }
  // くじ：kind＝reach（あと1頭）・gk（神様極的中）・sgd（超神様的中）・sd（極ど的中）・ほか（big・hit＝ふつうの 当たり）→ 絵の 名前 か null
  function rand() { return typeof api._rand === 'function' ? api._rand() : Math.random(); }
  function lotOf(kind) { return LOT[kind === 'reach' || kind === 'gk' || kind === 'sgd' || kind === 'sd' ? kind : 'hit']; }
  // 第4.307版（まさちゃん 2026/12/17 01:08「カットインのテストできるようにテスト版に入れて！」）：_always＝true（テスト版の 道具の「結果を入れたとき必ず出す」）なら くじを 引かずに 出す
  //   （どの 絵かは 今まで どおり その 当たりの 大きさの 中から 同じ 割合）。App Store版では だれも 立てない
  function pick(kind) {
    var g = lotOf(kind);
    if (!g.ids.length || !(api._always === true || rand() < g.p)) return null;
    return g.ids[Math.min(g.ids.length - 1, Math.floor(rand() * g.ids.length))];
  }

  // ---------- 見せる ----------
  // 第4.298版（まさちゃん 2026/12/16 17:18「やっぱり雷無くして！ なんか自然に全体的に演出をデザインしてみて！ あとカットインの絵だけくっきり出過ぎてて変だから、
  //   いい感じに馴染む背景も付け足して！ あとカットインの出る速度、戻る速度もっと早くして！ 雷の代わりにいい感じに光らせて！ 目とか光とか！」）：
  //   ・稲妻は ぜんぶ なくした（第4.297版の 稲妻・ギザギザの 線）。さいしょの 線は まっすぐな 光の 線
  //   ・帯の うしろに 絵の 色の 背景（ふちが ぼける 帯・中を 光の 筋が 流れる）→ 絵が 背景に なじむ。まわりの 暗さも 絵の 色を すこし まぜる
  //   ・光：開き きった とき 目（宝石・時計）が ふわっと 光って 星の きらめき・絵の 上を 光が 1回 すべる（絵の 形だけ）・光の 粒が ゆっくり ただよう・目は ゆっくり 息を する
  //   ・出る（開き きる まで 0.18秒 → 0.115秒）・戻る（細く なる 0.16秒 → 0.1秒）を もっと 早く。ぜんぶで 約1.5秒
  //   光の 点めつ：画面 全体が 光るのは 開き きった ときの 1回・絵の 上の 光は 1回 すべる だけ・目と 星は 小さい 所（説明書の「1秒に3回まで」）
  var hasDoc = typeof document !== 'undefined';
  var cur = null, next = null, missing = false, warmed = {};
  var T = { beam: 28, open0: 12, open: 52, flash: 190, exit: 1300, close: 100, out: 1380, end: 1490 };   // 第4.301版：出る（開き きる まで）0.115秒 → 0.064秒   // ミリ秒（光の 線 → 開く → 止まる 約1.2秒 → 細く なって 消える）
  var url = function (id) { return 'cin_' + id + '.webp'; };
  var burl = function (id) { return 'cin_' + id + '_bolt.webp'; };      // 第4.304版：絵の 中の 雷だけの 絵
  var eurl = function (id) { return 'cin_' + id + '_edge.webp'; };      // 第4.310版：絵の ふちの 光の 形（白・透明度：kisekae/cutin_art.py）
  var EPAD = 0.1;      // 第4.313版：ふちの 光の 絵は 上下左右に 絵の はばの 0.1 ずつ 大きい（cutin_art.py の PAD＝128px／はば 1280）
  var CSS = '.cin{position:fixed;left:0;top:0;width:100%;height:100%;z-index:2147483000;overflow:hidden;pointer-events:auto;-webkit-user-select:none;user-select:none;touch-action:none;contain:strict}'
    + '.cin .cdim{position:absolute;left:0;top:0;width:100%;height:100%;opacity:0}'
    + '.cin .cflash{position:absolute;left:0;top:0;width:100%;height:100%;opacity:0}'
    + '.cin .crot{position:absolute;left:50%;top:50%}'
    + '.cin .csa,.cin .csb{position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden}'
    + '.cin .cslit{position:absolute;left:0;top:0;width:100%;height:100%}'
    + '.cin .cbg{position:absolute;left:0;width:100%}'
    + '.cin .cart{position:absolute;left:0;top:0;transform-origin:0 0}'
    + '.cin .cart img{position:absolute;left:0;top:0;width:100%;height:100%;max-width:none;pointer-events:none}'
    + '.cin .chalo{position:absolute;left:0;top:0;width:100%;height:100%;opacity:.9;pointer-events:none}'
    + '.cin .chalo i{position:absolute;left:0;top:0;width:100%;height:100%;display:block;-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}'
    + '.cin .cbz{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}'
    + '.cin .cbz>div{position:absolute;left:0;top:0;width:100%;height:100%}'
    + '.cin .cbz i{position:absolute;left:0;top:0;width:100%;height:100%;display:block;-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}'
    + '.cin .cbz .cbzt{mix-blend-mode:screen}'
    + '.cin .csheen{position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;mix-blend-mode:screen;-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}'
    + '.cin .csheen i{position:absolute;left:0;top:0;height:100%;display:block}'
    + '.cin .ceye{position:absolute;left:0;top:0;border-radius:50%;opacity:0;mix-blend-mode:screen}'
    + '.cin .cstar{position:absolute;left:0;top:0;opacity:0;mix-blend-mode:screen}'
    + '.cin .cstar i{position:absolute;left:50%;top:50%;display:block;border-radius:2px}'
    + '.cin .clw{position:absolute;left:0;top:50%;height:64px;margin-top:-32px;width:100%;overflow:hidden}'
    + '.cin .cline{position:absolute;left:0;top:50%;height:3px;margin-top:-1.5px;width:100%;border-radius:2px}'
    + '.cin .cflh{opacity:0}'
    + '.cin .cart img.cglw{opacity:0;mix-blend-mode:screen;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}'
    + '.cin .cart img.cegl{opacity:0;mix-blend-mode:screen}'
    + '.cin .cart img.cegt{opacity:0;-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}'
    + '.cin .cegs{position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;mix-blend-mode:screen;-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}'
    + '.cin .cegs{overflow:hidden}'
    + '.cin .cegs i{position:absolute;left:0;top:0;height:100%;display:block}'
    + '.cin .cgblm{position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;mix-blend-mode:screen}'
    + '.cin .cgray{position:absolute;left:0;top:0;opacity:0;mix-blend-mode:screen;transform-origin:100% 50%}'
    + '.cin .cgtw{position:absolute;left:0;top:0;opacity:0;mix-blend-mode:screen}'
    + '.cin .cgtw i{position:absolute;left:50%;top:50%;display:block;border-radius:2px}'
    + '.cin .cflare{position:absolute;left:0;top:50%;opacity:0;border-radius:50%}'
    + '.cin .cedge{position:absolute;left:0;width:100%;height:3px;opacity:0;border-radius:2px}'
    + '.cin .csp{position:absolute;left:0;top:0;border-radius:50%;opacity:0}'
    + '.cin .cfire{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}'
    + '.cin .cfire2{position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;pointer-events:none}'
    + '.cin .cbfire{position:absolute;left:0;top:0;pointer-events:none}'
    + '.cin .cbfire2{position:absolute;left:0;width:100%;pointer-events:none}';
  function css() {
    if (!hasDoc || document.getElementById('cinCss')) return;
    var s = document.createElement('style'); s.id = 'cinCss'; s.textContent = CSS; document.head.appendChild(s);
  }
  // 絵を 読みはじめる（結果の 欄に 入った とき）。1まいめが 読めない ＝ 絵の ない 作り方（CI）→ 出さない
  function warm() {
    if (!hasDoc) return;
    IDS.forEach(function (id) {
      if (warmed[id]) return;
      var im = new Image(); im.decoding = 'async';
      im.onerror = function () { if (id === IDS[0]) missing = true; };
      im.src = url(id); warmed[id] = im;
      var bi = new Image(); bi.decoding = 'async'; bi.src = burl(id); warmed[id + '_b'] = bi;
      var ei = new Image(); ei.decoding = 'async'; ei.src = eurl(id); warmed[id + '_e'] = ei;      // 第4.310版
    });
    // 炎の 準備（はじめて 出す ときに 待たない ように・あとで）
    //   第4.306版：2つの 炎を 別々の 時に 作る（1回に まとめて 作ると 打って いる 途中で 少し 止まる）・小さく 1回 描いて おく（はじめて 描く ときの 準備も ここで すませる＝カットインの 出はじめが なめらか）
    setTimeout(function () { if (!missing) firePrep('f'); }, 400);
    setTimeout(function () { if (!missing) firePrep('b'); }, 750);
    fireIdle();
  }
  // 第4.306版：しばらく（90秒）カットインを 使わない ときは 炎の WebGL を 返す（GPU の メモリを あける・ほかの 画面の WebGL〈動く 壁紙・射的 など〉の じゃまを しない）。
  //   結果の 欄に 入れば また 作る（warm）
  var idleT = 0;
  function fireIdle() { if (!hasDoc) return; clearTimeout(idleT); idleT = setTimeout(fireFree, 90000); }
  function fireFree() {
    if (cur) { fireIdle(); return; }
    Object.keys(FIRES).forEach(function (k) {
      var F = FIRES[k]; delete FIRES[k];
      try { if (F && F.gl) { var x = F.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } } catch (e) { /* なし */ }
    });
  }
  function firePrep(k) {
    if (FIRES[k]) return;
    var F = fireGet(k); if (!F || cur) return;
    try { F.cv.width = 4; F.cv.height = 4; var o = { mode: k === 'b' ? 1 : 0, w: 4, h: 4, H0: 2, E: [1, 3], cols: [[1, 0.3, 0.2]], sd: 1.5 }; fireDraw(F, o, 500); fireDraw(F, o, -1); } catch (e) { /* なし */ }
  }
  function ready() { return hasDoc && !missing; }
  // #rrggbb → rgba(…, a)
  function rgba(hex, a) { var h = String(hex).replace('#', ''); return 'rgba(' + parseInt(h.slice(0, 2), 16) + ',' + parseInt(h.slice(2, 4), 16) + ',' + parseInt(h.slice(4, 6), 16) + ',' + a + ')'; }
  function el(cls, parent) { var e = document.createElement(cls === 'i' ? 'i' : 'div'); if (cls !== 'i') e.className = cls; if (parent) parent.appendChild(e); return e; }
  // #rrggbb どうしを まぜる（k＝b の 割合）・#rrggbb → [r, g, b]（0〜1）
  function hx(hex) { var h = String(hex).replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  function mixHex(a, b, k) { var p = hx(a), q = hx(b); return '#' + p.map(function (v, i) { var x = Math.round(v + (q[i] - v) * k); return (x < 16 ? '0' : '') + x.toString(16); }).join(''); }
  function rgb01(hex) { return hx(hex).map(function (v) { return v / 255; }); }
  // 第4.313版：炎の 色（シェーダ・cutin_art.py の flame_cols と 同じ）：中＝f[0]（ない ときは もとの 色を あざやかに）・しん＝f[1]（ない ときは その うすい 色）
  function toHex(c) { return '#' + c.map(function (v) { var x = Math.max(0, Math.min(255, Math.round(v * 255))); return (x < 16 ? '0' : '') + x.toString(16); }).join(''); }
  function fcols(art) {
    if (art.f) return { mid: [art.f[0]], hot: [art.f[1]] };
    var mid = [], hot = [];
    (art.rb || [art.fc || art.c1]).forEach(function (c) {
      var v = rgb01(c), mx = Math.max(v[0], v[1], v[2], 1e-3); v = v.map(function (x) { return x / mx; });
      var gy = (v[0] + v[1] + v[2]) / 3; v = v.map(function (x) { return Math.max(0, Math.min(1, gy + (x - gy) * 1.2)); });
      mid.push(toHex(v)); hot.push(toHex(v.map(function (x) { return x * 0.3 + 0.7; })));
    });
    return { mid: mid, hot: hot };
  }
  //   何色かの 絵は 左から 右へ（ふちの 光の 絵と 同じ：色の まわりは その 色の まま・あいだで かわる）
  function grad(cols) {
    if (cols.length < 2) return cols[0];
    var n = cols.length - 1, st = [];
    cols.forEach(function (c, k) { st.push(c + ' ' + (Math.max(0, (k - 0.2) / n) * 100).toFixed(1) + '%', c + ' ' + (Math.min(1, (k + 0.2) / n) * 100).toFixed(1) + '%'); });
    return 'linear-gradient(90deg,' + st.join(',') + ')';
  }

  // 雷（第4.299版〜第4.300版：帯の 上と 下の ふちの 雷）は 第4.301版で なくした（まさちゃん 19:12「雷消して！」）

  // ---------- 炎（第4.299版・まさちゃん 18:05「あと、カットインの瞬間から枠全体に対象のカラーの炎をだして！」）----------
  //   画面の ふち 4辺から 内がわへ ゆらめく 炎（絵の 色・しんは 明るい 色・火の粉）。WebGL で 描く（1つを 何回も 使う）
  //   第4.300版（18:46「いいね！ 炎大きくして！ あと、カットインの周りの演出はこの動画と同じにして！」・参考動画 TENGER_FlameSync_Preview.mov）：
  //     ふちの 炎を 大きく・帯の 上と 下からも 外へ 燃え上がる 炎（帯と いっしょに 開いて いっしょに 細く なる・帯の 絵の 下）
  //   WebGL が 使えない ときは ふちの 光（ゆらめかない）。炎は ゆっくり ゆらめく だけで 広い 所が ぱっと 光る ことは ない
  //   ゆらぎの 速さは 画面の 1つの 点で 1秒に 2〜3回 ていど（説明書の「1秒に3回まで」）
  var FV = 'attribute vec2 a;uniform vec2 uZ;varying vec2 vP;void main(){vP=vec2((a.x*.5+.5)*uZ.x,(.5-a.y*.5)*uZ.y);gl_Position=vec4(a,0.,1.);}';
  var FF = [
    'precision highp float;',
    'uniform vec2 uZ,uE;uniform float uT,uH,uA,uN,uSd,uM,uB,uKo,uI;uniform vec3 uC0,uC1,uC2,uC3,uC4,uK,uW;varying vec2 vP;',
    'float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}',
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}',
    'float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}',
    // 1つの ふち：s＝ふちに そった 位置・d＝ふちからの 距離（CSS px・ふちの 内がわ 少しは 0 あつかい）→ [濃さ, 熱さ, 火の粉]
    //   形：ふちに そって 細かく・外へ 長い ゆらぎ（外へ 流れる）＞ ふちからの 距離 → 炎の 舌
    //   熱さ：ふちに 近い ほど 熱い ＋ 細かい すじ（中が のっぺり しない）。先は さめて うすく なる
    'vec3 fl(float s,float d,float k){',
    //   帯は 炎の 根もとが 絵の ふちの 内がわへ ふぞろいに 入る（uI＝入る 深さ・ゆっくり ゆれる：第4.302版。第4.303版から 炎は 絵の 下 ＝ 絵の うすい ふちから すける）
    '  if(d>uH*1.85)return vec3(0.);',
    '  float fi=1.;',
    '  if(d<0.){if(uI<.5)return vec3(0.);float lim=uI*(.5+.9*fb(vec2(s/45.+k*3.,uT*.7+k)));if(d<-lim)return vec3(0.);fi=smoothstep(-lim,-lim*.3,d);d=0.;}',
    '  float m=fb(vec2(s/150.+k*2.,uT*.4+k));',
    '  float h=max(uH*(.55+.9*m),.001);',
    '  float w=fb(vec2(s/90.+k,d/90.-uT*1.));',
    '  float n=fb(vec2(s/26.+k+w*1.6,d/78.-uT*2.4));',
    '  float q=fb(vec2(s/13.+k*5.+w*2.,d/24.-uT*2.6));',
    '  float S=smoothstep(0.,.14,n*1.5-uB-d/h);',
    '  float t=clamp((1.-d/(h*.6))*.9+(q-.5)*1.3+(n-.5)*.7,0.,1.);',
    '  float e=0.;',
    '  for(int j=0;j<2;j++){',
    '    float fj=float(j);float c=floor(s/26.+fj*.5);float r=h1(vec2(c,k*7.+fj*13.));float tt=fract(uT/(.8+r*.6)+r);',
    '    float sx=(c-fj*.5+.25+.5*h1(vec2(c*3.1,fj+k)))*26.+sin(tt*7.+r*20.)*5.;float sd=tt*uH*1.8;',
    '    e+=(1.-tt)*smoothstep(0.,.12,tt)*smoothstep(2.2,.5,length(vec2(s-sx,d-sd)));',
    '  }',
    '  return vec3(S*(.5+.5*smoothstep(.05,.55,t))*fi,t,e*fi);',
    '}',
    'vec3 pc(float i){if(i<.5)return uC0;if(i<1.5)return uC1;if(i<2.5)return uC2;if(i<3.5)return uC3;return uC4;}',
    // 色：画面の ふちは まわりを ゆっくり まわる・帯は 左から 右へ（何色かの 絵の 色の ならび）
    'vec3 pal(float u){if(uN<1.5)return uC0;float x=fract(u)*uN;float i=floor(x);return mix(pc(i),pc(mod(i+1.,uN)),smoothstep(.2,.8,fract(x)));}',
    'vec3 palL(float u){if(uN<1.5)return uC0;float x=clamp(u,0.,1.)*(uN-1.);float i=floor(x);return mix(pc(i),pc(min(i+1.,uN-1.)),smoothstep(.2,.8,fract(x)));}',
    'void main(){',
    '  vec2 p=vP;vec3 g;float e;vec3 base;',
    '  if(uM<.5){',
    '    vec3 a=fl(p.y,p.x,uSd),b=fl(p.y,uZ.x-p.x,uSd+17.3),c=fl(p.x,p.y,uSd+41.9),d=fl(p.x,uZ.y-p.y,uSd+73.1);',
    '    g=a;if(b.x>g.x)g=b;if(c.x>g.x)g=c;if(d.x>g.x)g=d;e=min(1.,a.z+b.z+c.z+d.z);',
    '    base=pal(atan(p.y-uZ.y*.5,p.x-uZ.x*.5)/6.2832+.5+uT*.05);',
    '  }else{',
    '    vec3 a=fl(p.x,uE.x-p.y,uSd),b=fl(p.x+311.,p.y-uE.y,uSd+29.);',
    '    g=a;if(b.x>g.x)g=b;e=min(1.,a.z+b.z);',
    '    base=palL(p.x/uZ.x);',
    '  }',
    '  if(g.x<.003&&e<.003){gl_FragColor=vec4(0.);return;}',
    // 色：さめた 所は 暗い 絵の 色 → 絵の 色 → 明るく あざやかな 色 → しん（うすい 色）。赤は 火の 色（だいだい → うすい 黄）。第4.305版：ぜんぶ 赤と 同じ 燃え方
    '  vec3 vb=base/max(max(base.r,base.g),max(base.b,.001));vb=clamp(mix(vec3(dot(vb,vec3(.333))),vb,1.2),0.,1.);',      // 第4.305版：あざやか（赤と 同じ 燃え方）
    '  vec3 mid=uKo>.5?uK:vb;',
    '  vec3 hot=uKo>.5?uW:mix(vb,vec3(1.),.7);',
    '  vec3 col=mix(base*.4,base,smoothstep(0.,.35,g.y));',
    '  col=mix(col,mid,smoothstep(.42,.72,g.y));',
    '  col=mix(col,hot,smoothstep(.78,1.,g.y));',
    '  float al=g.x*.95;',
    '  vec3 pm=col*al+hot*e*(1.-al);',
    '  al=al+e*(1.-al);',
    '  gl_FragColor=vec4(pm*uA,al*uA);',
    '}'
  ].join('\n');
  var FIRES = {};      // f＝画面の ふち・b＝帯：{ cv, gl, U, bad }（1つずつ を 何回も 使う）
  function fireGet(k) {
    var F0 = FIRES[k];
    if (F0) return F0.bad ? null : F0;
    FIRES[k] = { bad: true };
    try {
      var cv = document.createElement('canvas'); cv.className = k === 'b' ? 'cbfire' : 'cfire';
      var op = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false };
      var gl = cv.getContext('webgl', op) || cv.getContext('experimental-webgl', op);
      if (!gl) return null;
      var hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
      if (!hp || !hp.precision) return null;
      var sh = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('shader'); return s; };
      var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, FV)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FF)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link');
      gl.useProgram(pr);
      var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var la = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
      var U = {}; ['uZ', 'uE', 'uT', 'uH', 'uA', 'uN', 'uSd', 'uM', 'uB', 'uKo', 'uI', 'uC0', 'uC1', 'uC2', 'uC3', 'uC4', 'uK', 'uW'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
      var F = { cv: cv, gl: gl, U: U, bad: false };
      cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); F.bad = true; }, false);
      cv.addEventListener('webglcontextrestored', function () { if (FIRES[k] === F) delete FIRES[k]; }, false);      // 次は 作り直す
      FIRES[k] = F; return F;
    } catch (e) { FIRES[k] = { bad: true }; return null; }
  }
  // 炎の 高さ（h）と 濃さ（a）
  //   画面の ふち：出た 瞬間に 燃え上がって（少し 高く）→ おちつく → ゆっくり ゆれる → 戻る とき しずむ
  //   帯：帯が 開く ときに 燃え上がる（開く 前から 少し 出て いる 所は 光の 頭の あとを 追う）→ ゆれる → 帯と いっしょに しずむ
  function fireEnv(t, band) {
    var t0 = band ? T.open0 : 12;
    if (!(t > t0)) return { h: 0, a: 0 };
    var g = Math.min(1, (t - t0) / 170), h = 1.22 * (1 - Math.pow(1 - g, 3)), a = Math.min(1, (t - t0) / (band ? 40 : 70));
    if (t > t0 + 170) { var s2 = Math.min(1, (t - t0 - 170) / 260); h = 1.22 - 0.22 * s2 * s2 * (3 - 2 * s2); }
    if (t > t0 + 430) h = 1 + 0.05 * Math.sin((t - t0 - 430) / 700 * Math.PI * 2);
    if (t > T.exit) { var x = Math.min(1, (t - T.exit) / ((band ? T.close + 40 : T.end - T.exit - 20))); h *= 1 - (band ? 0.8 : 0.55) * x; a *= 1 - x * x; }
    return { h: h, a: Math.max(0, a) };
  }
  // o＝{ mode（0＝画面の ふち・1＝帯）, w, h（CSS px）, H0（炎の 高さ）, E（帯：上と 下の ふちの y）, cols（[r,g,b]…）, fk／fw（明るい 色・しんの 色：ART の f・ない ときは 白を まぜる）, sd } ・t＝ミリ秒（0より 前 ＝ 消す）
  function fireDraw(F, o, t) {
    var gl = F.gl, U = F.U;
    if (F.bad || gl.isContextLost()) return;
    var e = fireEnv(t, o.mode === 1);
    gl.viewport(0, 0, F.cv.width, F.cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (e.a <= 0.001) return;
    gl.uniform2f(U.uZ, o.w, o.h); gl.uniform2f(U.uE, o.E ? o.E[0] : 0, o.E ? o.E[1] : 0); gl.uniform1f(U.uM, o.mode || 0);
    gl.uniform1f(U.uT, t / 1000); gl.uniform1f(U.uH, o.H0 * e.h); gl.uniform1f(U.uA, e.a);
    gl.uniform1f(U.uN, o.cols.length); gl.uniform1f(U.uSd, o.sd);
    for (var i = 0; i < 5; i++) { var c = o.cols[i % o.cols.length]; gl.uniform3f(U['uC' + i], c[0], c[1], c[2]); }
    gl.uniform1f(U.uB, o.mode === 1 ? -0.02 : 0.16);      // 帯の 炎は 根もとが 厚い
    gl.uniform1f(U.uI, o.I || 0);
    gl.uniform1f(U.uKo, o.fk ? 1 : 0); var K = o.fk || [0, 0, 0], H = o.fw || [0, 0, 0];
    gl.uniform3f(U.uK, K[0], K[1], K[2]); gl.uniform3f(U.uW, H[0], H[1], H[2]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  // 炎の 絵の 大きさ（CSS の 大きさ × 少し 小さめ：炎は やわらかい ので）
  function fireSize(F, w, h) {
    var sc = Math.min(1.5, window.devicePixelRatio || 1) * 0.66, cw = Math.max(1, Math.round(w * sc)), ch = Math.max(1, Math.round(h * sc));
    if (F.cv.width !== cw) F.cv.width = cw;
    if (F.cv.height !== ch) F.cv.height = ch;
  }
  // id の カットインを 出す（opt.calm＝控えめ）。出して いる 間に 来た ものは 1つだけ あとで 出す。→ Promise（出せた か）
  function play(id, opt) {
    opt = opt || {};
    var art = ART[id];
    if (!hasDoc || !art || missing) return Promise.resolve(false);
    if (cur) { next = { id: id, opt: opt }; return Promise.resolve(false); }
    css();
    var im = new Image(); im.decoding = 'async'; im.alt = ''; im.src = url(id);
    var bi = new Image(); bi.decoding = 'async'; bi.alt = ''; bi.src = burl(id);
    var ei = new Image(); ei.decoding = 'async'; ei.alt = ''; ei.src = eurl(id);      // 第4.310版：ふちの 光（マスクに 使う：先に 読んで おく）
    var me = cur = { id: id, anims: [], root: null, done: null };
    var dec = function (x) { return new Promise(function (r) { if (typeof x.decode === 'function') x.decode().then(function () { r(true); }, function () { r(false); }); else { x.onload = function () { r(true); }; x.onerror = function () { r(false); }; } }); };
    // 絵が 読めたら 出す（読めない ＝ 絵の ない 作り方 → もう 出さない。0.6秒 たっても まだ なら 今回は 出さない）・雷の 絵は 読めた ときだけ 使う
    return new Promise(function (res) {
      var got = false, fin = function (v) { if (!got) { got = true; res(v); } };
      Promise.all([dec(im), dec(bi), dec(ei)]).then(function (v) { me.bolt = v[1] ? bi : null; me.edge = v[2] ? ei : null; fin(v[0]); });
      setTimeout(function () { if (bi.complete && bi.naturalWidth) me.bolt = bi; if (ei.complete && ei.naturalWidth) me.edge = ei; fin(!!(im.complete && im.naturalWidth)); }, 600);
    }).then(function (ok) {
      if (cur !== me) return false;      // 読んで いる 間に 止めた（stop）
      if (!ok) { if (im.complete && !im.naturalWidth) missing = true; cur = null; return false; }
      return run(me, art, im, opt);
    });
  }
  function run(me, art, im, opt) {
    var calm = !!opt.calm, R = Math.random, id = me.id;
    var vv = window.visualViewport, vw = vv ? vv.width : window.innerWidth, vh = vv ? vv.height : window.innerHeight;
    var IW = Math.min(vw * 1.16, vh * 1.43), IH = IW * AR, ar = art.a * Math.PI / 180;      // 第4.304版：一回り 大きく（1.02 → 1.16）
    // 絵の 帯の 太さ・背景の 帯の 太さ（絵の うしろ だけ：まわりは 帯の 炎）・高さ（帯の 炎まで 入る・帯の まん中が まん中）・帯に そった 長さ（はしが 画面の 外に 出る）
    //   第4.313版：ふちの 光（上下左右に EP ずつ 大きい）が 窓（csa・csb）で 切れない 高さ（YM：大きく した 四角の 角の 帯から の 遠さ）
    var EP = IW * EPAD, YM = 0;
    [-art.cx * IW - EP, (1 - art.cx) * IW + EP].forEach(function (x) { [-art.cy * IH - EP, (1 - art.cy) * IH + EP].forEach(function (y) { YM = Math.max(YM, Math.abs(-x * Math.sin(ar) + y * Math.cos(ar))); }); });
    var TB = art.t * IH, BH = TB * 0.86, HS = Math.ceil(Math.max(IH, TB * 4.1, YM * 2 + 6)), MID = HS / 2, L = Math.ceil((Math.max(IW, vw) + HS * Math.abs(Math.sin(ar))) / Math.cos(ar) * 1.1);
    var root = el('cin'); root.setAttribute('aria-hidden', 'true');
    root.style.left = (vv ? vv.offsetLeft : 0) + 'px'; root.style.top = (vv ? vv.offsetTop : 0) + 'px'; root.style.width = vw + 'px'; root.style.height = vh + 'px';
    // まわりの 暗さ（絵の 色を すこし まぜる）
    var dim = el('cdim', root);
    dim.style.background = 'radial-gradient(ellipse 85% 60% at 50% 50%,' + rgba(art.d, 0.62) + ',rgba(4,6,14,.84))';
    // 炎（画面の ふち 4辺・絵の 色・帯の うしろ）：WebGL。使えない ときは ふちの 光
    var F = null, fr2 = null, fo = null;
    if (!calm) {
      var FC = art.fc || art.c1;      // 第4.308版：炎の もとの 色（神様馬は 赤：fc）。ない ときは 絵の 色（c1）
      fo = { mode: 0, w: vw, h: vh, H0: Math.min(vw, vh) * 0.24, cols: (art.rb || [FC]).map(rgb01), fk: art.f ? rgb01(art.f[0]) : null, fw: art.f ? rgb01(art.f[1]) : null, sd: Math.floor(R() * 40) + 0.5 };      // 第4.300版：高さ 0.16 → 0.24
      F = fireGet('f');
      if (F) {
        fireSize(F, vw, vh); fireDraw(F, fo, -1); root.appendChild(F.cv);
      } else {
        fr2 = el('cfire2', root);
        fr2.style.boxShadow = 'inset 0 0 ' + (fo.H0 * 0.45).toFixed(1) + 'px ' + (fo.H0 * 0.1).toFixed(1) + 'px ' + rgba(FC, 0.9) + ',inset 0 0 ' + (fo.H0 * 1.2).toFixed(1) + 'px ' + (fo.H0 * 0.25).toFixed(1) + 'px ' + rgba(FC, 0.45);      // 第4.308版：炎の 色（FC）
      }
    }
    var rot = el('crot', root);
    rot.style.width = L + 'px'; rot.style.height = HS + 'px'; rot.style.marginLeft = -L / 2 + 'px'; rot.style.marginTop = -HS / 2 + 'px'; rot.style.transform = 'rotate(' + art.a + 'deg)';
    // 第4.306版（まさちゃん 23:55「カットインは滑らかに動くようにフレーム数を上げて綺麗に仕上げて！ただ、アプリを重くしないように！」）：
    //   帯が 開く・細く なる のは 前は clip-path（ページの 中で 毎こま 計算＝いそがしい ときに こまが とぶ）→ 入れ子の 窓を ずらす（transform：画面の 合成 だけで 動く）。
    //   csa（窓：左右・上）＞ csb（窓：下）＞ cslit（中身を もとの 位置に もどす）。窓の 見える 所 ＝ 左から dx ぶん かくす・上下から y ぶん かくす（下の sl）
    var sa = el('csa', rot), sb = el('csb', sa), slit = el('cslit', sb);
    // 背景の 帯（絵の うしろ だけ・暗い 絵の 色：うしろの 画面を かくす）
    //   第4.300版：まわりは 帯の 炎に したので 細く した・光の かたまりと 流れる 光の 筋は なし（参考動画と 同じ）
    //   第4.303版：絵の ふちより 内がわ だけ（絵に かくれる 太さ）→ 絵と 炎の 間の 暗い 線を なくす
    var bg = el('cbg', slit);
    bg.style.top = (MID - BH / 2) + 'px'; bg.style.height = BH + 'px';
    bg.style.background = 'linear-gradient(180deg,rgba(0,0,0,0) 0%,' + rgba(art.d, 0.92) + ' 18%,' + rgba(art.d, 0.95) + ' 50%,' + rgba(art.d, 0.92) + ' 82%,rgba(0,0,0,0) 100%)';
    // 帯の 炎（第4.300版・参考動画 TENGER_FlameSync_Preview.mov）：帯の 上の ふちから 上へ・下の ふちから 下へ 燃え上がる（絵の 色・絵の 下・帯と いっしょに 開いて 細く なる）
    //   根もとは 絵の ふちの 少し 内がわ から（絵の うすい ふちから すける）。WebGL が 使えない ときは 帯の まわりの 光（ゆらめかない）
    var FB = null, fbo = null;
    if (!calm) {
      var Eb = TB * 0.46;
      fbo = { mode: 1, w: L, h: HS, H0: TB * 0.95, E: [MID - Eb, MID + Eb], I: TB * 0.1, cols: fo.cols, fk: fo.fk, fw: fo.fw, sd: fo.sd + 7 };
      FB = fireGet('b');
      if (FB) {
        fireSize(FB, L, HS); FB.cv.style.width = L + 'px'; FB.cv.style.height = HS + 'px'; fireDraw(FB, fbo, -1); slit.appendChild(FB.cv);
      } else {
        var bf2 = el('cbfire2', slit), bh2 = (Eb + fbo.H0) * 2;
        bf2.style.top = (MID - bh2 / 2) + 'px'; bf2.style.height = bh2 + 'px';
        bf2.style.background = 'linear-gradient(180deg,rgba(0,0,0,0) 0%,' + rgba(FC, 0.6) + ' 30%,' + rgba(FC, 0.6) + ' 70%,rgba(0,0,0,0) 100%)';      // 第4.308版：炎の 色（FC）
      }
    }
    // 絵（と 絵の 上の 光・目の 光）：帯の まん中が 帯の まん中に くる ように まわして 置く（第4.303版：絵の 形は そのまま）
    var place = function (k) { return 'translate(' + (L / 2) + 'px,' + MID + 'px) rotate(' + (-art.a) + 'deg) scale(' + k + ') translate(' + (-art.cx * IW).toFixed(1) + 'px,' + (-art.cy * IH).toFixed(1) + 'px)'; };
    var box = el('cart', slit); box.style.width = IW + 'px'; box.style.height = IH + 'px'; box.style.transform = place(1);
    // 絵の まわりの 光（第4.303版・まさちゃん 20:07「元々のカットインの絵は形は変えずに、絵のくり抜いた感を無くしてほしいの！」）：
    //   絵の 形の 絵の 色の 光を ぼかして 絵の うしろに 置く → 絵の ふちから 光が にじみ出て まわりに なじむ（絵 そのものは かえない）
    var halo = el('chalo', box), hi = el('i', halo);
    halo.style.filter = halo.style.webkitFilter = 'blur(' + Math.max(5, TB * 0.1).toFixed(1) + 'px)';
    hi.style.background = art.rb ? 'linear-gradient(90deg,' + art.rb.join(',') + ')' : 'linear-gradient(90deg,' + art.c1 + ',' + mixHex(art.c1, '#ffffff', 0.35) + ',' + art.c1 + ')';
    hi.style.webkitMaskImage = hi.style.maskImage = 'url(' + url(id) + ')';
    box.appendChild(im);
    // 第4.306版：開き きった ときの 絵の 光（前は 絵の filter を 毎こま かえて いた）→ 明るく した 同じ 絵を 重ねて、その 濃さ（opacity）だけ 下げる（画面の 合成 だけで 動く）
    var flh = null;
    if (!calm) { flh = im.cloneNode(); flh.className = 'cflh'; flh.style.filter = flh.style.webkitFilter = 'brightness(1.7) saturate(1.12)'; box.appendChild(flh); }
    // 絵の 中の 雷（第4.304版・まさちゃん 21:39「カットインの絵の雷を大きくしてビリビリさせて！ で雷めちゃくちゃ光らせて！」）：
    //   cin_<名前>_bolt.webp（絵の 雷の しんを 少し 太らせた 白っぽい 線：kisekae/cutin_art.py）を 絵の 上に 同じ 位置で 重ねる
    //   ・（第4.304版〜第4.312版：するどい 線〈drop-shadow 3重〉＋ ぼかして 明るく した 光 → 第4.313版で 下の 3まいに）
    //   ・ビリビリ：線ごと 小さく ふるえる（0.06秒ごと・1.6px まで）・光は 0.52秒に 1回 強く なる（説明書の「1秒に3回まで」）
    //   第4.313版（まさちゃん 10:41「この白の線見たいのを炎の色に合わせてほしいってこと！」）：雷の 光（白く ぼかした 線）→ 炎の 色。
    //   雷の 絵（白っぽい 線）は 形（マスク）として だけ 使う：広い 光（炎の 中の 色・ぼかす）＋ せまい 光（中の 色 ＋ 少し しん）＋ しん（炎の うすい 色：白 では ない）。
    //   何色かの 絵は 左から 右へ 色が かわる（5体の 馬・幻の馬と 神様馬）
    var bz = null, bzg = null;
    if (!calm && me.bolt) {
      bz = el('cbz', box);
      var FCL = fcols(art), gpx = Math.max(3, TB * 0.045), bm = 'url(' + burl(id) + ')';
      var blay = function (cls, cols, blur) {
        var o = el(cls, bz), i = el('i', o); i.style.background = grad(cols); i.style.webkitMaskImage = i.style.maskImage = bm;
        if (blur) o.style.filter = o.style.webkitFilter = 'blur(' + blur.toFixed(1) + 'px)';
        return o;
      };
      bzg = blay('cbzg', FCL.mid, gpx * 1.6);
      blay('cbzt', FCL.mid.map(function (c, n) { return mixHex(c, FCL.hot[n], 0.3); }), gpx * 0.5);
      blay('cbzs', FCL.mid.map(function (c, n) { return mixHex(FCL.hot[n], c, 0.35); }), 0);
    }
    // 第4.310版（まさちゃん 09:36「縁を光らせて、絵の切れ目を事前に炎と調和できないかな？ 少しだけ縁をぼかしてもいいよ！ 任せる！」）：
    //   絵の ふち（cin_<名前>_edge.webp：ふちで 1・内へ すぐ 消える・外へ やわらかく 広がる 形）を 炎の 色で 光らせる（マスク ＋ 色 ＝ ぼかしの filter なし）・
    //   白い 光が ふちを 走る（2回）。絵の ふちは 内がわを 少し ぼかした（cutin_art.py の soften）→ 下の 帯の 炎が ふちから すけて つながる。控えめ でも ふちは 光る（動かない）
    var edge = null, edgs = null, ebar = null, etn = null;
    if (me.edge) {
      //   第4.311版（まさちゃん 10:04「光は、もう少し外側に広がる感じ！ あと、光の色は炎の色に合わせて！」）：ふちの 光の 絵が 炎の 色を 持つ（ふちの そば ＝ しん → 中 → 外 ＝ もとの 色：
      //   kisekae/cutin_art.py の edge_layer）→ その まま 重ねる（img）。外へ もっと 広く（外へ 32px で 1/e）
      edge = me.edge; edge.className = 'cegl'; box.appendChild(edge);
      //   第4.313版（まさちゃん 10:41「光のエフェクトの上下切れ目が見えてるからなくして！」）：ふちの 光の 絵は 上下左右に EP ずつ 大きい → 絵の 四角の 外まで 置く（四角で 切れない）
      var epos = function (e) { e.style.left = e.style.top = (-EP).toFixed(1) + 'px'; e.style.width = (IW + EP * 2).toFixed(1) + 'px'; e.style.height = (IH + EP * 2).toFixed(1) + 'px'; };
      epos(edge);
      //   第4.312版（まさちゃん 10:20「ぼやかしてる線も炎の色と同じにして！」）：絵の ぼかした ふちの 線を 炎の 色で ぬる（同じ 絵・ふつうに 重ねる・マスク＝絵 ＝ 絵の 中 だけ）。
      //   雷（.cbz）の 下に 入れる（雷の 光は その 上に のる）
      etn = me.edge.cloneNode(); etn.className = 'cegt'; etn.style.webkitMaskImage = etn.style.maskImage = 'url(' + url(me.id) + ')';
      etn.style.webkitMaskSize = etn.style.maskSize = IW.toFixed(1) + 'px ' + IH.toFixed(1) + 'px'; etn.style.webkitMaskPosition = etn.style.maskPosition = EP.toFixed(1) + 'px ' + EP.toFixed(1) + 'px';      // 第4.313版：マスク（絵）は もとの 四角に
      box.insertBefore(etn, bz || edge);
      if (!calm) {
        edgs = el('cegs', box); edgs.style.webkitMaskImage = edgs.style.maskImage = 'url(' + eurl(me.id) + ')'; epos(edgs);
        //   第4.312版（まさちゃん 10:20「光が縦に分かりやすすぎるから、光も縦でいいけど光感を強くして！」）：走る 光を 広く やわらかく（炎の 色の 光の かさ → しんの 色 → 白い しん）
        //   第4.314版：何色かの 絵（5体の 馬・幻の馬と 神様馬）も 光の かさは 炎の 色（前は 白）。白いのは まん中 だけ
        var ECo = fcols(art), ek2 = Math.floor(ECo.mid.length / 2), SH = ECo.hot[ek2], SM = ECo.mid[ek2];
        ebar = el('i', edgs); ebar.style.width = (IW * 0.44).toFixed(1) + 'px';
        ebar.style.background = 'linear-gradient(90deg,rgba(255,255,255,0) 0%,' + rgba(SM, 0.3) + ' 15%,' + rgba(SH, 0.8) + ' 35%,rgba(255,255,255,1) 46%,rgba(255,255,255,1) 54%,' + rgba(SH, 0.8) + ' 65%,' + rgba(SM, 0.3) + ' 85%,rgba(255,255,255,0) 100%)';
      }
    }
    var sheen = null, bar = null, eyes = [], stars = [], glow = null;
    if (!calm) {
      // 絵の 上を すべる 光（絵の 形で 切りぬく）
      sheen = el('csheen', box); sheen.style.webkitMaskImage = sheen.style.maskImage = 'url(' + url(id) + ')';
      //   第4.313版（まさちゃん 10:20「光が縦に分かりやすすぎるから、光も縦でいいけど光感を強くして！」）：白い 板 → 光（はばを 広く・ふちを やわらかく・
      //   炎の 色の 光の かさ ＋ まん中 だけ 白い しん・screen で 絵を 明るく する）
      var SC = fcols(art), sk = Math.floor(SC.mid.length / 2);
      bar = el('i', sheen); bar.style.width = (IW * 0.46) + 'px';
      bar.style.background = 'linear-gradient(100deg,rgba(255,255,255,0) 0%,' + rgba(SC.mid[sk], 0.1) + ' 22%,' + rgba(SC.hot[sk], 0.26) + ' 38%,rgba(255,255,255,.55) 46%,rgba(255,255,255,.62) 50%,rgba(255,255,255,.55) 54%,' + rgba(SC.hot[sk], 0.26) + ' 62%,' + rgba(SC.mid[sk], 0.1) + ' 78%,rgba(255,255,255,0) 100%)';
      // 目（宝石・時計）の 光と 星の きらめき
      (art.e || []).forEach(function (o, n) {
        var c = o[3] || art.c2, r = IH * 0.05 * o[2], x = o[0] * IW, y = o[1] * IH;
        var g = el('ceye', box); g.style.width = g.style.height = (r * 2) + 'px';
        g.style.background = 'radial-gradient(circle,#ffffff 0%,' + rgba(c, 0.95) + ' 18%,' + rgba(c, 0.45) + ' 42%,rgba(0,0,0,0) 70%)';
        g.style.transform = 'translate(' + (x - r).toFixed(1) + 'px,' + (y - r).toFixed(1) + 'px)';
        eyes.push({ el: g, n: n });
        if (o[4]) return;      // 宝石・時計は 星なし
        var s = el('cstar', box), sl2 = IH * 0.17 * Math.min(1.4, o[2]);
        s.style.width = s.style.height = sl2 + 'px'; s.style.transform = 'translate(' + (x - sl2 / 2).toFixed(1) + 'px,' + (y - sl2 / 2).toFixed(1) + 'px)';
        [0, 90].forEach(function (deg, q) {
          var b = el('i', s); b.style.width = sl2 + 'px'; b.style.height = (q ? 2 : 2.4) + 'px'; b.style.marginLeft = -sl2 / 2 + 'px'; b.style.marginTop = -1.2 + 'px';
          b.style.background = 'linear-gradient(90deg,rgba(255,255,255,0),' + rgba(c, 0.9) + ' 35%,#ffffff 50%,' + rgba(c, 0.9) + ' 65%,rgba(255,255,255,0))';
          b.style.transform = 'rotate(' + deg + 'deg)';
        });
        stars.push({ el: s, n: n, x: x, y: y, l: sl2 });
      });
      // 第4.309版（まさちゃん 09:18「顔の前の光だけめちゃくちゃ輝かせられる？」）：顔の 前の 光（gl）だけ 強く 光らせる。
      //   ① 同じ 絵を とても 明るく した もの（filter は 動かさない）を 光の ところ だけ（顔の 手前で 消える だ円の マスク）重ねる・② まわりに あふれる 光（だ円の グラデーション）・
      //   ③ 光の すじ（左がわ だけ・ゆっくり まわる）・④ 輪の 左はしで キラッ。動くのは 濃さと transform だけ（1秒に 約1回 息を する ＝「1秒に3回まで」）
      if (art.gl) {
        var gcx = art.gl[0] * IW, gcy = art.gl[1] * IH, gR = art.gl[2] * IW;
        var gm = function (ex, rx, ry, k) { return 'radial-gradient(ellipse ' + (rx * gR).toFixed(1) + 'px ' + (ry * gR).toFixed(1) + 'px at ' + (gcx - ex * gR).toFixed(1) + 'px ' + gcy.toFixed(1) + 'px,#000 0%,#000 ' + k + '%,rgba(0,0,0,.55) 72%,rgba(0,0,0,0) 100%)'; };
        var gA = im.cloneNode(); gA.className = 'cglw'; gA.style.filter = gA.style.webkitFilter = 'brightness(2.3) saturate(1.35)';
        gA.style.webkitMaskImage = gA.style.maskImage = gm(1.3, 1.3, 1.75, 45); box.appendChild(gA);
        //   ② まわりに あふれる 光：ぼかし（filter の blur）は 毎こま 重い ので、だ円の グラデーション（1回 描く だけ）
        var gB = el('cgblm', box);
        gB.style.background = 'radial-gradient(ellipse ' + (gR * 1.95).toFixed(1) + 'px ' + (gR * 2.5).toFixed(1) + 'px at ' + (gcx - gR * 1.3).toFixed(1) + 'px ' + gcy.toFixed(1) + 'px,' + rgba('#ffffff', 0.92) + ' 0%,' + rgba(art.c2, 0.8) + ' 24%,' + rgba(art.c1, 0.42) + ' 52%,' + rgba(art.c1, 0.12) + ' 76%,' + rgba(art.c1, 0) + ' 100%)';
        var rw = gR * 4.6, rh = gR * 9.2, gray = el('cgray', box);
        gray.style.width = rw.toFixed(1) + 'px'; gray.style.height = rh.toFixed(1) + 'px';
        gray.style.background = 'repeating-conic-gradient(from 0deg at 100% 50%,rgba(255,255,255,0) 0deg,' + rgba(mixHex(art.c2, '#ffffff', 0.6), 1) + ' 1.5deg,rgba(255,255,255,0) 4.2deg,rgba(255,255,255,0) 12deg)';
        gray.style.webkitMaskImage = gray.style.maskImage = 'radial-gradient(circle farthest-side at 100% 50%,rgba(0,0,0,0) 0%,rgba(0,0,0,0) 22%,#000 31%,rgba(0,0,0,.7) 56%,rgba(0,0,0,0) 100%)';
        var gtl = gR * 1.9, gtw = el('cgtw', box); gtw.style.width = gtw.style.height = gtl.toFixed(1) + 'px';
        [0, 90].forEach(function (deg, q) {
          var b = el('i', gtw); b.style.width = gtl.toFixed(1) + 'px'; b.style.height = (q ? 2.2 : 2.8) + 'px'; b.style.marginLeft = (-gtl / 2).toFixed(1) + 'px'; b.style.marginTop = '-1.4px';
          b.style.background = 'linear-gradient(90deg,rgba(255,255,255,0),' + rgba(art.c2, 0.95) + ' 35%,#ffffff 50%,' + rgba(art.c2, 0.95) + ' 65%,rgba(255,255,255,0))';
          b.style.transform = 'rotate(' + deg + 'deg)';
        });
        glow = { a: gA, b: gB, ray: gray, rb: 'translate(' + (gcx - rw).toFixed(1) + 'px,' + (gcy - rh / 2).toFixed(1) + 'px)', tw: gtw, tb: 'translate(' + (gcx - gR - gtl / 2).toFixed(1) + 'px,' + (gcy - gtl / 2).toFixed(1) + 'px)' };
      }
    }
    // 光の 線・光の 頭・上下の 光の 線・光の 粒
    var line = null, lw = null, flare = null, edges = [], sps = [], FW = 0, flash = null;
    if (!calm) {
      lw = el('clw', rot); line = el('cline', lw);      // 第4.306版：光の 線も 窓（clw）を ずらして 走らせる（transform）
      line.style.background = 'linear-gradient(90deg,rgba(255,255,255,0) 0%,' + rgba(art.c2, 0.9) + ' 12%,#ffffff 50%,' + rgba(art.c2, 0.9) + ' 88%,rgba(255,255,255,0) 100%)';
      line.style.boxShadow = '0 0 6px ' + art.c1 + ',0 0 14px ' + art.c1 + ',0 0 26px ' + rgba(art.c1, 0.6);
      flare = el('cflare', rot);
      FW = Math.max(26, IH * 0.11); var FH = TB * 1.5;
      flare.style.width = FW + 'px'; flare.style.height = FH + 'px'; flare.style.marginTop = -FH / 2 + 'px';
      flare.style.background = 'radial-gradient(closest-side,#ffffff 0%,#ffffff 22%,' + art.c2 + ' 40%,' + art.c1 + ' 62%,rgba(0,0,0,0) 100%)';
      [-1, 1].forEach(function (s) {
        var e = el('cedge', rot);
        e.style.top = (MID + s * TB * 0.62 - 1.5) + 'px';
        e.style.background = 'linear-gradient(90deg,rgba(0,0,0,0) 0%,' + art.c1 + ' 12%,' + art.c2 + ' 50%,' + art.c1 + ' 88%,rgba(0,0,0,0) 100%)';
        e.style.boxShadow = '0 0 8px ' + art.c1 + ',0 0 16px ' + art.c1;
        edges.push({ el: e, s: s });
      });
      for (var i = 0; i < 22; i++) {
        var p = el('csp', rot), sz = 2.5 + R() * 4, side = R() < 0.5 ? -1 : 1;
        p.style.width = p.style.height = sz + 'px';
        p.style.background = 'radial-gradient(circle,#ffffff 0%,' + (R() < 0.5 ? art.c2 : (art.rb ? art.rb[i % art.rb.length] : art.c1)) + ' 45%,rgba(0,0,0,0) 72%)';
        var x0 = L * (0.1 + R() * 0.8), y0 = MID + side * TB * (0.3 + R() * 0.65);
        p.style.transform = 'translate(' + x0.toFixed(1) + 'px,' + y0.toFixed(1) + 'px)';
        sps.push({ el: p, x: x0, y: y0 });
      }
      flash = el('cflash', root);
      flash.style.background = 'radial-gradient(ellipse 90% 55% at 50% 50%,rgba(255,255,255,.9),' + rgba(art.c2, 0.6) + ' 45%,rgba(0,0,0,0) 80%)';
    }
    document.body.appendChild(root); me.root = root;
    // ---- 時間の 流れ（ぜんぶ 0秒から：早送りは 全部の currentTime を 消える ところへ）----
    var A = me.anims, add = function (e, kf, o) { var a = e.animate(kf, Object.assign({ fill: 'both' }, o)); A.push(a); return a; };
    var EZ = 'cubic-bezier(.2,.75,.3,1)', t1 = T.open0 + T.open;
    var clk = add(root, [{ opacity: 1 }, { opacity: 1 }], { duration: T.end + 120, easing: 'linear' });      // 時計（炎は これの 時間で 描く・早送り・止める も いっしょ）
    add(dim, [{ opacity: 0 }, { opacity: 1 }], { duration: 80, easing: 'linear' });
    if (fr2) {
      add(fr2, [{ opacity: 0 }, { opacity: 1 }], { delay: 12, duration: 160, easing: 'ease-out' });
      add(fr2, [{ opacity: 1 }, { opacity: 0 }], { delay: T.exit, duration: T.end - T.exit - 20, easing: 'ease-in', fill: 'forwards' });
    }
    add(dim, [{ opacity: 1 }, { opacity: 0 }], { delay: T.out, duration: T.end - T.out - 10, easing: 'linear', fill: 'forwards' });
    if (calm) {
      add(slit, [{ opacity: 0 }, { opacity: 1 }], { delay: 30, duration: 160, easing: 'ease-out' });      // 第4.306版：clip-path は もう ない（帯の 窓は ずらさない）
      add(slit, [{ opacity: 1 }, { opacity: 0 }], { delay: T.exit, duration: T.close, easing: 'ease-in', fill: 'forwards' });
      if (edge) { add(edge, [{ opacity: 0 }, { opacity: 0.8 }], { delay: 30, duration: 160, easing: 'ease-out' }); add(etn, [{ opacity: 0 }, { opacity: 0.8 }], { delay: 30, duration: 160, easing: 'ease-out' }); }      // 第4.310版：控えめ でも ふちは 光る（動かない）・第4.312版：ふちの 線も 炎の 色
    } else {
      // まっすぐな 光の 線 → 開く（光の 頭）→ ぱっと 明るく（1回）
      add(lw, [{ transform: 'translateX(' + (-L) + 'px)' }, { transform: 'translateX(0px)' }], { duration: T.beam, easing: 'cubic-bezier(.3,.6,.4,1)' });      // 第4.306版：窓を 右へ
      add(line, [{ transform: 'translateX(' + L + 'px)' }, { transform: 'translateX(0px)' }], { duration: T.beam, easing: 'cubic-bezier(.3,.6,.4,1)' });      //   線は もとの 位置（窓と 反対へ 同じ だけ）
      add(line, [{ opacity: 1 }, { opacity: 0 }], { delay: t1 - 10, duration: 150, easing: 'ease-out', fill: 'forwards' });
      // 帯：開く（左から：dx＝L → 0）→ 止まる → 細く なる（上下から：y＝y0 → MID）。3つの 窓に 同じ 時間・同じ 進み方で（csa（-dx, +y）・csb（0, -2y）・cslit（+dx, +y））
      var y0 = Math.max(0, MID - Math.max(TB * 2.05, YM + 3)), EZC = 'cubic-bezier(.55,0,.8,.4)', DS = T.end, of = function (ms) { return Math.max(0, Math.min(1, ms / DS)); };
      var sl = function (fx, fy) {
        var tr = function (x, y) { return { transform: 'translate(' + (fx * x).toFixed(2) + 'px,' + (fy * y).toFixed(2) + 'px)' }; }, k = function (x, y, at, ez) { var o = tr(x, y); o.offset = of(at); if (ez) o.easing = ez; return o; };
        return [k(L, 0, 0), k(L, 0, T.open0, EZ), k(0, 0, T.open0 + T.open), k(0, 0, T.exit + 10), k(0, y0, T.exit + 10, EZC), k(0, MID, T.exit + T.close), k(0, MID, DS)];
      };
      add(sa, sl(-1, 1), { duration: DS, easing: 'linear' }); add(sb, sl(0, -2), { duration: DS, easing: 'linear' }); add(slit, sl(1, 1), { duration: DS, easing: 'linear' });
      add(flare, [{ transform: 'translateX(' + (-FW / 2).toFixed(1) + 'px)', opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.88 },
        { transform: 'translateX(' + (L - FW / 2).toFixed(1) + 'px)', opacity: 0 }], { delay: T.open0, duration: T.open, easing: EZ });
      add(flh, [{ opacity: 1 }, { opacity: 0 }], { delay: t1 - 15, duration: T.flash, easing: 'ease-out' });      // 第4.306版：明るい 絵の 濃さ（前は 絵の filter）
      add(box, [{ transform: place(1.03) }, { transform: place(1) }], { delay: t1 - 15, duration: T.flash + 60, easing: 'ease-out' });
      add(flash, [{ opacity: 0 }, { opacity: 0.34, offset: 0.25 }, { opacity: 0 }], { delay: t1 - 20, duration: 160, easing: 'ease-out' });
      // 目が ふわっと 光る（開き きった とき・少しずつ ずらす）→ ゆっくり 息を する。星の きらめき（1回目は 大きく・2回目は 小さく）
      eyes.forEach(function (o) {
        var at = t1 + 10 + o.n * 35;
        add(o.el, [{ opacity: 0, transform: o.el.style.transform + ' scale(.3)' }, { opacity: 1, transform: o.el.style.transform + ' scale(1.15)', offset: 0.18 },
          { opacity: 0.78, transform: o.el.style.transform + ' scale(.95)', offset: 0.45 }, { opacity: 1, transform: o.el.style.transform + ' scale(1.05)', offset: 0.75 },
          { opacity: 0.85, transform: o.el.style.transform + ' scale(1)' }], { delay: at, duration: T.exit - at, easing: 'ease-in-out' });
      });
      stars.forEach(function (o) {
        var at = t1 + 20 + o.n * 35, b = 'translate(' + (o.x - o.l / 2).toFixed(1) + 'px,' + (o.y - o.l / 2).toFixed(1) + 'px)';
        add(o.el, [{ opacity: 0, transform: b + ' rotate(0deg) scale(0)' }, { opacity: 1, transform: b + ' rotate(18deg) scale(1.25)', offset: 0.3 }, { opacity: 0, transform: b + ' rotate(40deg) scale(.4)' }],
          { delay: at, duration: 520, easing: 'ease-out' });
        add(o.el, [{ opacity: 0, transform: b + ' rotate(0deg) scale(0)' }, { opacity: 0.8, transform: b + ' rotate(-12deg) scale(.8)', offset: 0.35 }, { opacity: 0, transform: b + ' rotate(-30deg) scale(.3)' }],
          { delay: 860 + o.n * 60, duration: 420, easing: 'ease-out', fill: 'none' });
      });
      // 第4.309版：顔の 前の 光：開き きった とき ぱっと 強く → 1秒に 約1回 息を する（0.45秒で 強く・0.45秒で 少し 弱く）→ 帯と いっしょに 消える
      if (glow) {
        var g0 = t1 - 15, gD = T.exit + T.close - g0, gk = function (lo, hi, peak) {
          var k = [{ opacity: 0, offset: 0 }, { opacity: peak, offset: 150 / gD }], q = 150 + 450, up = false;
          while (q < gD - 60) { k.push({ opacity: up ? hi : lo, offset: q / gD }); up = !up; q += 450; }
          k.push({ opacity: up ? hi : lo, offset: 1 }); return k;
        };
        add(glow.a, gk(0.62, 1, 1), { delay: g0, duration: gD, easing: 'ease-in-out' });
        add(glow.b, gk(0.55, 0.95, 1), { delay: g0 + 20, duration: gD, easing: 'ease-in-out' });
        add(glow.ray, [{ opacity: 0, transform: glow.rb + ' rotate(-5deg) scale(.7)' }, { opacity: 1, transform: glow.rb + ' rotate(-2deg) scale(1.06)', offset: 160 / gD },
          { opacity: 0.8, transform: glow.rb + ' rotate(2deg) scale(1)', offset: 0.55 }, { opacity: 0.95, transform: glow.rb + ' rotate(5deg) scale(1.03)' }], { delay: g0, duration: gD, easing: 'ease-in-out' });
        add(glow.tw, [{ opacity: 0, transform: glow.tb + ' rotate(0deg) scale(0)' }, { opacity: 1, transform: glow.tb + ' rotate(20deg) scale(1.3)', offset: 0.3 }, { opacity: 0, transform: glow.tb + ' rotate(45deg) scale(.4)' }],
          { delay: t1 + 40, duration: 560, easing: 'ease-out' });
        add(glow.tw, [{ opacity: 0, transform: glow.tb + ' rotate(0deg) scale(0)' }, { opacity: 0.85, transform: glow.tb + ' rotate(-15deg) scale(.95)', offset: 0.35 }, { opacity: 0, transform: glow.tb + ' rotate(-35deg) scale(.3)' }],
          { delay: 900, duration: 460, easing: 'ease-out', fill: 'none' });
      }
      // 第4.310版：絵の ふちの 光：開き きった とき 強く → 1秒に 約1回 息を する・白い 光が ふちを 2回 走る
      if (edge) {
        var e0 = t1 - 15, eD = T.exit + T.close - e0, ek = [{ opacity: 0, offset: 0 }, { opacity: 1, offset: 140 / eD }], eq = 140 + 450, eu = false;
        while (eq < eD - 60) { ek.push({ opacity: eu ? 1 : 0.72, offset: eq / eD }); eu = !eu; eq += 450; }
        ek.push({ opacity: eu ? 1 : 0.72, offset: 1 });
        add(edge, ek, { delay: e0, duration: eD, easing: 'ease-in-out' });
        add(edgs, [{ opacity: 0 }, { opacity: 1 }], { delay: e0, duration: 100 });
        var etx = function (x) { return { transform: 'translateX(' + (x * (IW + EP * 2)).toFixed(1) + 'px)' }; };      // 第4.313版：大きく した 光の はばを 走る
        add(ebar, [etx(-0.46), etx(1.02)], { delay: t1 + 120, duration: 620, easing: 'cubic-bezier(.45,.05,.55,.95)' });
        add(ebar, [etx(-0.46), etx(1.02)], { delay: 860, duration: 480, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'none' });
        add(etn, [{ opacity: 0 }, { opacity: 0.9 }], { delay: e0, duration: 140, easing: 'ease-out' });      // 第4.312版：ふちの 線の 炎の 色（息は しない）
      }
      // 絵の 上を 光が 1回 すべる（左上 → 右下）
      add(bar, [{ transform: 'translateX(' + (-IW * 0.48).toFixed(1) + 'px)' }, { transform: 'translateX(' + (IW * 1.02).toFixed(1) + 'px)' }], { delay: 420, duration: 560, easing: 'cubic-bezier(.45,.05,.55,.95)' });      // 第4.313版：はばが 広く なった ぶん 少し 長く
      sps.forEach(function (o) {
        var dl = t1 + 40 + R() * 650, du = 700 + R() * 500, dx = 14 + R() * 40, dy = -4 - R() * 12;
        add(o.el, [{ opacity: 0, transform: 'translate(' + o.x.toFixed(1) + 'px,' + o.y.toFixed(1) + 'px) scale(.6)' }, { opacity: 0.95, offset: 0.35 },
          { opacity: 0, transform: 'translate(' + (o.x + dx).toFixed(1) + 'px,' + (o.y + dy).toFixed(1) + 'px) scale(1)' }], { delay: dl, duration: du, easing: 'ease-out' });
      });
      // 絵の 中の 雷：ビリビリ（0.06秒ごとに 少し ずれる）・光は 開き きった とき 強く → 1秒に 約2回 強く なる
      if (bz) {
        //   第4.306版（「滑らかに動くようにフレーム数を上げて」）：前は 0.06秒ごとに とぶ（1秒に 約17こま）→ 0.036秒ごとの 点の 間も なめらかに 動く（画面の こまごと）。
        //   左右は 毎回 反対がわへ（大きさ 0.5〜1.6px）・上下は 1.6px まで → こまかく ふるえる
        var JS = 36, D2 = T.end, kf2 = [{ transform: 'translate(0px,0px)', offset: 0 }, { transform: 'translate(0px,0px)', offset: T.open0 / D2 }], tq = T.open0 + JS, sx = R() < 0.5 ? -1 : 1, lastT = 'translate(0px,0px)';
        while (tq < T.exit + T.close) {
          sx = -sx;
          var jx = (sx * (0.5 + R() * 1.1)).toFixed(2), jy = ((R() * 2 - 1) * 1.6).toFixed(2);
          lastT = 'translate(' + jx + 'px,' + jy + 'px)'; kf2.push({ transform: lastT, offset: tq / D2 }); tq += JS;
        }
        kf2.push({ transform: lastT, offset: 1 });
        add(bz, kf2, { duration: D2, easing: 'linear' });
        var pk = [{ opacity: 0.5, offset: 0 }, { opacity: 0.5, offset: Math.max(0, t1 - 10) / D2 }, { opacity: 1, offset: (t1 + 40) / D2 }];
        for (var pt = t1 + 260, up = 0; pt < T.exit; pt += 260, up ^= 1) pk.push({ opacity: up ? 1 : 0.62, offset: pt / D2 });      // 0.52秒で 1回（1秒に 約2回）
        pk.push({ opacity: 0.7, offset: 1 });
        add(bzg, pk, { duration: D2, easing: 'ease-in-out' });
      }
      // 戻る：上下の 光の 線が 背景の 帯の ふちに 出て、まん中へ よりながら 帯を 細く する（帯の 炎が 切れない 所から）
      //   （帯が 細く なる のは 上の sl：3つの 窓）
      add(box, [{ opacity: 1 }, { opacity: 0.4 }], { delay: T.exit + 10, duration: T.close - 10, easing: 'ease-in', fill: 'forwards' });
      edges.forEach(function (e) {
        add(e.el, [{ opacity: 0, transform: 'translateY(0px)' }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.7 }, { opacity: 0, transform: 'translateY(' + (-e.s * TB * 0.58).toFixed(1) + 'px)' }],
          { delay: T.exit, duration: T.close + 50, easing: 'ease-in', fill: 'forwards' });
      });
    }
    me.t0 = Date.now();
    // 炎は 時計の 時間で 毎こま 描く（止める・早送り も 時計に ついて いく）
    if (F || FB) {
      me.draw = function (t) { if (F) fireDraw(F, fo, t); if (FB) fireDraw(FB, fbo, t); };
      var loop = function () { if (cur !== me || !me.draw) return; me.draw(clk.currentTime || 0); me.raf = requestAnimationFrame(loop); };
      me.draw(0); me.raf = requestAnimationFrame(loop);
    }
    me.done = new Promise(function (res) {
      var fin = function () {
        if (me.raf) cancelAnimationFrame(me.raf);
        if (me.draw) { me.draw(-1); me.draw = null; }      // 炎を 消して から はずす（次に 出す とき 前の 絵が 残らない）
        if (me.root && me.root.parentNode) me.root.parentNode.removeChild(me.root); if (cur === me) cur = null; res(true); var q = next; next = null; if (q) play(q.id, q.opt); else fireIdle();
      };
      me.fin = fin;
      me.timer = setTimeout(fin, T.end + 80);
    });
    // タップで 早送り（消える ところへ）・打って いた 欄から 出ない
    var tap = function (e) { if (e.cancelable) e.preventDefault(); skip(); };
    root.addEventListener('mousedown', tap); root.addEventListener('touchstart', tap, { passive: false });
    return me.done;
  }
  function skip() {
    var me = cur; if (!me || !me.anims.length) return;
    var now = me.anims[0].currentTime || 0; if (now >= T.exit) return;
    me.anims.forEach(function (a) { try { a.currentTime = T.exit; } catch (e) { /* なし */ } });
    clearTimeout(me.timer); me.timer = setTimeout(me.fin, T.end - T.exit + 80);
  }
  // テスト・見本用：いまの カットインを t ミリ秒の ところで 止める（写真を 撮る）
  function freeze(t) {
    var me = cur; if (!me) return false;
    clearTimeout(me.timer);
    me.anims.forEach(function (a) { try { a.pause(); a.currentTime = t; } catch (e) { /* なし */ } });
    if (me.draw) me.draw(t);
    return true;
  }
  function stop() { var me = cur; next = null; if (!me) return; clearTimeout(me.timer); if (me.fin) me.fin(); else cur = null; }

  // テスト用（CI は 絵が ない ので カットインは 出ない → 本物の WebKit で 炎の 作り方が 通るか・1こま 描けるか だけ 見る）
  function selfFx() {
    if (!hasDoc || cur) return { busy: !!cur };
    var F = fireGet('f'), FB = fireGet('b'), out = { gl: !!F, glb: !!FB };
    if (F) {
      var o = { mode: 0, w: 100, h: 200, H0: 30, cols: [[1, 0.2, 0.2]], fk: [1, 0.6, 0.15], fw: [1, 0.95, 0.7], sd: 1.5 }, px = new Uint8Array(4);
      F.cv.width = 100; F.cv.height = 200; fireDraw(F, o, 500);
      F.gl.readPixels(2, 100, 1, 1, F.gl.RGBA, F.gl.UNSIGNED_BYTE, px); out.px = Array.prototype.slice.call(px); out.err = F.gl.getError(); fireDraw(F, o, -1);
    }
    if (FB) {      // 帯：上の ふち（y＝80）の 4px 上（GL は 下から 数える）
      var ob = { mode: 1, w: 200, h: 200, H0: 30, E: [80, 120], cols: [[0.2, 0.4, 1]], sd: 2.5 }, pb = new Uint8Array(4);
      FB.cv.width = 200; FB.cv.height = 200; fireDraw(FB, ob, 500);
      FB.gl.readPixels(100, 200 - 76, 1, 1, FB.gl.RGBA, FB.gl.UNSIGNED_BYTE, pb); out.pxb = Array.prototype.slice.call(pb); out.errb = FB.gl.getError(); fireDraw(FB, ob, -1);
    }
    return out;
  }

  Object.assign(api, { ART: ART, IDS: IDS, LOT: LOT, T: T, status: status, event: event, pick: pick, play: play, warm: warm, ready: ready, skip: skip, freeze: freeze, stop: stop,
    busy: function () { return !!cur; }, playing: function () { return cur ? cur.id : null; }, _fx: selfFx, _free: fireFree, _fires: function () { return Object.keys(FIRES).filter(function (k) { return FIRES[k] && !FIRES[k].bad; }); }, _rand: null, _always: false, last: null });
  return api;
});
