// カットイン（第4.296版・まさちゃん 2026/12/16 14:10「カットイン演出 デザインは作成済み イメージ動画も載せるから、確認して作成して！」・14:11 参考動画 TENGER_Diagonal_Preview.mov）
//   予約した レースの 結果を 入れて いる とき（記録タブの 結果の 欄・「結果を決める」を 押す 前）、買い目の 当たりが 決まった 瞬間（その 組の 最後の 1頭を 入れた とき）に
//   決まった 確率で カットインを 出す（くじ）。どの 絵が 出るかは 当たりの 大きさ（fx.js の decide と 同じ 決まり：src.html の ciKind）で かわる
//     ・赤・ピンク・赤薔薇：1/8（ふつうの 当たり・デカ的中）
//     ・幻の馬・歯車時計：1/4（極ど的中）／神様馬・5体の雷馬：1/3（超神様的中）／幻の馬と神様馬：1/2（神様極的中）
//     ・青・緑：1/15。当たりの 1つ 手前（3頭の 券種は 2頭目・2頭の 券種は 1頭目を 入れた とき＝あと1頭で 当たり）。単勝・複勝は 出さない
//   動き（参考動画と 同じ 流れ）：斜めの 光の 線 → 帯が 左から 開く（光の 頭が 先に 走る）→ 光って 止まる → 上下の 線と いっしょに 細く なって 消える
//     （ぜんぶで 約1.5秒・タップで 早送り・「演出を控えめにする」は 光の 線・光の 頭・目の 光・すべる 光・光の 筋と 粒・雷・炎を なくして ふわっと 出す）
//   第4.297版（まさちゃん 15:28）：出る・戻るを 早く・雷 → 第4.298版（17:18）：雷は なし・絵に なじむ 背景・目や 光が 光る・出る・戻るを もっと 早く（下の「見せる」）
//   第4.299版（18:05）：帯の 上と 下に 太い 雷（絵の 色）・出た 瞬間から 画面の ふち 4辺に 絵の 色の 炎（下の「雷」「炎」）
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
  var ART = {
    blue: { a: -15.9, cx: 0.510, cy: 0.541, t: 0.47, c1: '#3cb4ff', c2: '#d6f1ff', d: '#04163a', e: [[0.817, 0.259, 1.1]] },                                  // 青：星空を駆ける天馬
    green: { a: -15.5, cx: 0.502, cy: 0.506, t: 0.46, c1: '#39e05a', c2: '#ffe07a', d: '#032612', e: [[0.424, 0.492, 1], [0.585, 0.416, 1]] },                 // 緑：王冠の扉
    red: { a: -16.8, cx: 0.505, cy: 0.510, t: 0.52, c1: '#ff3b2f', c2: '#ffd27a', d: '#2e0605', e: [[0.551, 0.413, 1.1]] },                                    // 赤：最後の追い込み
    pink: { a: -15.6, cx: 0.506, cy: 0.516, t: 0.47, c1: '#ff4fa6', c2: '#ffe08a', d: '#360823', e: [[0.616, 0.322, 0.9, '#ffffff']] },                        // ピンク：折り紙の金翼
    rose: { a: -15.1, cx: 0.515, cy: 0.523, t: 0.50, c1: '#ff2a3c', c2: '#ff9aa6', d: '#26030b', e: [[0.469, 0.497, 1.05, '#ff4a4a'], [0.546, 0.471, 1.05, '#ff4a4a']] },   // 赤薔薇：薔薇女王の降臨
    phantom: { a: -17.2, cx: 0.515, cy: 0.534, t: 0.45, c1: '#c24dff', c2: '#f3c2ff', d: '#1a052e', e: [[0.615, 0.488, 2.3, '#d77bff', 1], [0.598, 0.478, 1.1, '#ffffff']] },   // 幻の馬：幻の馬の眼光
    clock: { a: -14.6, cx: 0.507, cy: 0.517, t: 0.54, c1: '#2fe3c4', c2: '#ffd27a', d: '#032420', e: [[0.505, 0.512, 2.6, '#7ff5e0', 1], [0.54, 0.56, 1.2, '#ffd27a']] },     // 歯車時計：運命の一秒
    god: { a: -14.7, cx: 0.488, cy: 0.505, t: 0.49, c1: '#ffbf2e', c2: '#fff2c2', d: '#2e1c03', e: [[0.355, 0.500, 1.15, '#ffd23a'], [0.30, 0.43, 1.7, '#fff1a8', 1]] },   // 神様馬：神様馬の光輪
    five: { a: -16.9, cx: 0.498, cy: 0.512, t: 0.50, c1: '#ffd33a', c2: '#ffffff', d: '#170b28', rb: ['#b44dff', '#ff3b3b', '#ffd33a', '#3be05a', '#3c9bff'],
      e: [[0.453, 0.43, 0.85, '#ffe27a'], [0.535, 0.415, 0.85, '#ffe27a'], [0.663, 0.388, 0.75, '#8dff9a'], [0.735, 0.378, 0.75, '#8dff9a'], [0.245, 0.597, 0.75, '#ff8a7a'], [0.316, 0.584, 0.75, '#ff8a7a'], [0.838, 0.333, 0.75, '#9ccaff']] },   // 5体の雷馬：五色の疾走
    duo: { a: -16.8, cx: 0.509, cy: 0.520, t: 0.48, c1: '#c24dff', c2: '#ffc23a', d: '#1c0828', rb: ['#c24dff', '#ff7ad9', '#ffc23a'],
      e: [[0.417, 0.528, 1.2, '#d77bff'], [0.603, 0.437, 1.2, '#ffc23a'], [0.562, 0.38, 1.5, '#fff1a8', 1]] }                                                   // 幻の馬と神様馬
  };
  var IDS = ['blue', 'green', 'red', 'pink', 'rose', 'phantom', 'clock', 'god', 'five', 'duo'];
  var AR = 922 / 1706;      // 絵の 高さ ÷ はば
  // くじ（まさちゃんの 指定）：種類 → 確率と 出る 絵（どれが 出るかは 同じ 割合）
  var LOT = {
    reach: { p: 1 / 15, ids: ['blue', 'green'] },          // あと1頭（青・緑）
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
  function status(R, bets, result, n, wn) {
    var out = { hit: {}, keys: {}, reach: {} };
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
      if (ONE[t] || !empty.length) return;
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
  function pick(kind) {
    var g = lotOf(kind);
    if (!(rand() < g.p)) return null;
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
  var T = { beam: 45, open0: 30, open: 85, flash: 190, exit: 1300, close: 100, out: 1380, end: 1490 };   // ミリ秒（光の 線 → 開く → 止まる 約1.2秒 → 細く なって 消える）
  var url = function (id) { return 'cin_' + id + '.webp'; };
  var CSS = '.cin{position:fixed;left:0;top:0;width:100%;height:100%;z-index:2147483000;overflow:hidden;pointer-events:auto;-webkit-user-select:none;user-select:none;touch-action:none;contain:strict}'
    + '.cin .cdim{position:absolute;left:0;top:0;width:100%;height:100%;opacity:0}'
    + '.cin .cflash{position:absolute;left:0;top:0;width:100%;height:100%;opacity:0}'
    + '.cin .crot{position:absolute;left:50%;top:50%}'
    + '.cin .cslit{position:absolute;left:0;top:0;width:100%;height:100%;-webkit-clip-path:inset(0 100% 0 0);clip-path:inset(0 100% 0 0)}'
    + '.cin .cbg{position:absolute;left:0;width:100%}'
    + '.cin .cblob{position:absolute;left:0;top:0;border-radius:50%;opacity:0}'
    + '.cin .cstreak{position:absolute;left:0;top:0;border-radius:2px;opacity:0}'
    + '.cin .cart{position:absolute;left:0;top:0;transform-origin:0 0}'
    + '.cin .cart img{position:absolute;left:0;top:0;width:100%;height:100%;max-width:none;pointer-events:none}'
    + '.cin .csheen{position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}'
    + '.cin .csheen i{position:absolute;left:0;top:0;height:100%;display:block}'
    + '.cin .ceye{position:absolute;left:0;top:0;border-radius:50%;opacity:0;mix-blend-mode:screen}'
    + '.cin .cstar{position:absolute;left:0;top:0;opacity:0;mix-blend-mode:screen}'
    + '.cin .cstar i{position:absolute;left:50%;top:50%;display:block;border-radius:2px}'
    + '.cin .cline{position:absolute;left:0;top:50%;height:3px;margin-top:-1.5px;width:100%;border-radius:2px;-webkit-clip-path:inset(-30px 100% -30px 0);clip-path:inset(-30px 100% -30px 0)}'
    + '.cin .cflare{position:absolute;left:0;top:50%;opacity:0;border-radius:50%}'
    + '.cin .cedge{position:absolute;left:0;width:100%;height:3px;opacity:0;border-radius:2px}'
    + '.cin .csp{position:absolute;left:0;top:0;border-radius:50%;opacity:0}'
    + '.cin .cbolt{position:absolute;left:0;top:0;opacity:0;pointer-events:none}'
    + '.cin .cfire{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}'
    + '.cin .cfire2{position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;pointer-events:none}';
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
    });
    // 炎の 準備（はじめて 出す ときに 待たない ように・あとで）
    setTimeout(function () { if (!missing) fireGet(); }, 400);
  }
  function ready() { return hasDoc && !missing; }
  // #rrggbb → rgba(…, a)
  function rgba(hex, a) { var h = String(hex).replace('#', ''); return 'rgba(' + parseInt(h.slice(0, 2), 16) + ',' + parseInt(h.slice(2, 4), 16) + ',' + parseInt(h.slice(4, 6), 16) + ',' + a + ')'; }
  function el(cls, parent) { var e = document.createElement(cls === 'i' ? 'i' : 'div'); if (cls !== 'i') e.className = cls; if (parent) parent.appendChild(e); return e; }
  // #rrggbb どうしを まぜる（k＝b の 割合）・#rrggbb → [r, g, b]（0〜1）
  function hx(hex) { var h = String(hex).replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  function mixHex(a, b, k) { var p = hx(a), q = hx(b); return '#' + p.map(function (v, i) { var x = Math.round(v + (q[i] - v) * k); return (x < 16 ? '0' : '') + x.toString(16); }).join(''); }
  function rgb01(hex) { return hx(hex).map(function (v) { return v / 255; }); }

  // ---------- 雷（第4.299版・まさちゃん 2026/12/16 18:05「カットインの上下に一枚目のような分厚い雷追加して！ 色は、対象の色に合わせて！」・18:06 参考の 画像）----------
  //   帯の 上と 下の ふちに そって 走る 太い 雷（白い しん → 明るい 色 → 絵の 色 → まわりの 光・角ばった 折れ線・2本目と 枝）
  //   雷を 横に 3つに 区切って、区切りごとに 形の ちがう 3まいを 順に 入れかえる（区切りの 境めは どの 形でも 同じ 点 → つながる）
  //   区切りごとに 時間を ずらす ので どこかが いつも パチパチ かわる。1まいは 0.3秒 出て 0.6秒 休む ＝ 画面の どの 点でも 1秒に 約1回（説明書の「1秒に3回まで」）
  // (x0, y0) から (x1, y1) へ：角ばった 大きい ジグザグ（長い 区切り）＋ 区切りの 中に 小さい ギザギザ
  function zig(x0, y0, x1, y1, amp, step, R) {
    var pts = [[x0, y0]], x = x0, y = y0;
    var jag = function (nx, ny) { for (var j = 1, nj = 1 + Math.floor(R() * 2); j <= nj; j++) { var f = j / (nj + 1); pts.push([x + (nx - x) * f, y + (ny - y) * f + (R() - 0.5) * amp * 0.45]); } };
    for (;;) {
      var nx = x + step * (0.5 + R());
      if (nx >= x1 - step * 0.3) break;
      var ny = y0 + (y1 - y0) * (nx - x0) / (x1 - x0) + (R() - 0.5) * 2 * amp * (R() < 0.22 ? 1.9 : 1);
      jag(nx, ny); pts.push([nx, ny]); x = nx; y = ny;
    }
    jag(x1, y1); pts.push([x1, y1]);
    return pts;
  }
  function fork(p, ang, len, amp, R) {
    var pts = [[p[0], p[1]]], n = 3 + Math.floor(R() * 3);
    for (var i = 1; i <= n; i++) {
      var f = i / n, j = i < n ? 1 : 0.3;
      pts.push([p[0] + Math.cos(ang) * len * f + (R() - 0.5) * amp * j, p[1] + Math.sin(ang) * len * f + (R() - 0.5) * amp * j]);
    }
    return pts;
  }
  // lines＝[{ p: 点, k: 太さの 割合, tp: 先が 細く なる（枝）}]・cols／hots＝色（2つ いじょう なら 横に かわる）
  //   まわりの 光（うすい 3回）は 1本の 線で・色と しん は 区切りごとに 太さを かえる（太い 所・細い 所）
  //   ox＝この 絵の 左はし（雷の 横の 位置）・gw＝雷 ぜんたいの 長さ（色が かわる はば）
  function boltCanvas(w, h, dpr, lines, W, cols, hots, R, ox, gw) {
    var cv = document.createElement('canvas'); cv.className = 'cbolt';
    cv.width = Math.ceil(w * dpr); cv.height = Math.ceil(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px';
    var c = cv.getContext('2d'); if (!c) return cv;
    var paint = function (list) {
      if (list.length < 2) return list[0];
      var g = c.createLinearGradient(0, 0, gw, 0);
      list.forEach(function (x, i) { g.addColorStop(i / (list.length - 1), x); });
      return g;
    };
    var col = paint(cols), hot = paint(hots);
    c.scale(dpr, dpr); c.translate(-ox, h / 2); c.lineCap = 'round'; c.miterLimit = 3;
    lines.forEach(function (l) {      // 点ごとの 太さ（なめらかに かわる・枝は 先へ 細く）
      var n = l.p.length, ph = R() * 6.3, fq = 0.5 + R() * 0.6;
      l.wm = l.p.map(function (q, i) { return l.tp ? 1 - 0.75 * i / Math.max(1, n - 1) : 0.78 + 0.32 * Math.sin(ph + i * fq) + 0.12 * (R() - 0.5); });
    });
    [[8.5, col, 0.07], [6, col, 0.12], [4.2, col, 0.26]].forEach(function (ps) {
      c.globalAlpha = ps[2]; c.strokeStyle = ps[1]; c.lineJoin = 'round';
      lines.forEach(function (l) {
        c.lineWidth = W * ps[0] * l.k * (l.tp ? 0.7 : 1);
        c.beginPath(); c.moveTo(l.p[0][0], l.p[0][1]);
        for (var i = 1; i < l.p.length; i++) c.lineTo(l.p[i][0], l.p[i][1]);
        c.stroke();
      });
    });
    c.globalAlpha = 1;
    [[3, col], [1.9, hot], [1, '#ffffff']].forEach(function (ps) {
      c.strokeStyle = ps[1];
      lines.forEach(function (l) {
        for (var i = 1; i < l.p.length; i++) {
          c.lineWidth = Math.max(0.6, W * ps[0] * l.k * (l.wm[i - 1] + l.wm[i]) / 2);
          c.beginPath(); c.moveTo(l.p[i - 1][0], l.p[i - 1][1]); c.lineTo(l.p[i][0], l.p[i][1]); c.stroke();
        }
      });
    });
    return cv;
  }

  // ---------- 炎（第4.299版・まさちゃん 18:05「あと、カットインの瞬間から枠全体に対象のカラーの炎をだして！」）----------
  //   画面の ふち 4辺から 内がわへ ゆらめく 炎（絵の 色・しんは 明るい 色・火の粉）。WebGL で 描く（1つを 何回も 使う）
  //   WebGL が 使えない ときは ふちの 光（ゆらめかない）。炎は ゆっくり ゆらめく だけで 広い 所が ぱっと 光る ことは ない
  //   ゆらぎの 速さは 画面の 1つの 点で 1秒に 2〜3回 ていど（説明書の「1秒に3回まで」）
  var FV = 'attribute vec2 a;uniform vec2 uZ;varying vec2 vP;void main(){vP=vec2((a.x*.5+.5)*uZ.x,(.5-a.y*.5)*uZ.y);gl_Position=vec4(a,0.,1.);}';
  var FF = [
    'precision highp float;',
    'uniform vec2 uZ;uniform float uT,uH,uA,uN,uSd;uniform vec3 uC0,uC1,uC2,uC3,uC4,uW;varying vec2 vP;',
    'float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}',
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}',
    'float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}',
    // 1つの ふち：s＝ふちに そった 位置・d＝ふちからの 距離（CSS px）→ [濃さ, 熱さ, 火の粉]
    //   形：ふちに そって 細かく・内がわへ 長い ゆらぎ（内がわへ 流れる）＞ ふちからの 距離 → 炎の 舌
    //   熱さ：ふちに 近い ほど 熱い ＋ 細かい すじ（中が のっぺり しない）。先は さめて うすく なる
    'vec3 fl(float s,float d,float k){',
    '  if(d>uH*2.2)return vec3(0.);',
    '  float m=fb(vec2(s/150.+k*2.,uT*.4+k));',
    '  float h=max(uH*(.55+.9*m),.001);',
    '  float w=fb(vec2(s/90.+k,d/90.-uT*1.));',
    '  float n=fb(vec2(s/26.+k+w*1.6,d/78.-uT*2.4));',
    '  float q=fb(vec2(s/13.+k*5.+w*2.,d/24.-uT*2.6));',
    '  float S=smoothstep(0.,.14,n*1.5-.16-d/h);',
    '  float t=clamp((1.-d/(h*.6))*.9+(q-.5)*1.3+(n-.5)*.7,0.,1.);',
    '  float e=0.;',
    '  for(int j=0;j<2;j++){',
    '    float fj=float(j);float c=floor(s/26.+fj*.5);float r=h1(vec2(c,k*7.+fj*13.));float tt=fract(uT/(.8+r*.6)+r);',
    '    float sx=(c-fj*.5+.25+.5*h1(vec2(c*3.1,fj+k)))*26.+sin(tt*7.+r*20.)*5.;float sd=tt*uH*2.1;',
    '    e+=(1.-tt)*smoothstep(0.,.12,tt)*smoothstep(2.2,.5,length(vec2(s-sx,d-sd)));',
    '  }',
    '  return vec3(S*(.5+.5*smoothstep(.05,.55,t)),t,e);',
    '}',
    'vec3 pc(float i){if(i<.5)return uC0;if(i<1.5)return uC1;if(i<2.5)return uC2;if(i<3.5)return uC3;return uC4;}',
    'vec3 pal(float u){if(uN<1.5)return uC0;float x=fract(u)*uN;float i=floor(x);return mix(pc(i),pc(mod(i+1.,uN)),smoothstep(.2,.8,fract(x)));}',
    'void main(){',
    '  vec2 p=vP;',
    '  vec3 a=fl(p.y,p.x,uSd),b=fl(p.y,uZ.x-p.x,uSd+17.3),c=fl(p.x,p.y,uSd+41.9),d=fl(p.x,uZ.y-p.y,uSd+73.1);',
    '  vec3 g=a;if(b.x>g.x)g=b;if(c.x>g.x)g=c;if(d.x>g.x)g=d;',
    '  float e=min(1.,a.z+b.z+c.z+d.z);',
    '  if(g.x<.003&&e<.003){gl_FragColor=vec4(0.);return;}',
    '  vec3 base=pal(atan(p.y-uZ.y*.5,p.x-uZ.x*.5)/6.2832+.5+uT*.05);',
    '  vec3 hot=mix(base,uW,.85);',
    '  vec3 col=mix(base*.35,base,smoothstep(0.,.35,g.y));',
    '  col=mix(col,mix(base,vec3(1.),.35),smoothstep(.4,.7,g.y));',
    '  col=mix(col,hot,smoothstep(.75,1.,g.y));',
    '  float al=g.x*.95;',
    '  vec3 pm=col*al+hot*e*(1.-al);',
    '  al=al+e*(1.-al);',
    '  gl_FragColor=vec4(pm*uA,al*uA);',
    '}'
  ].join('\n');
  var FIRE = null;      // { cv, gl, U, bad }（1つを 何回も 使う）
  function fireGet() {
    if (FIRE) return FIRE.bad ? null : FIRE;
    FIRE = { bad: true };
    try {
      var cv = document.createElement('canvas'); cv.className = 'cfire';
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
      var U = {}; ['uZ', 'uT', 'uH', 'uA', 'uN', 'uSd', 'uC0', 'uC1', 'uC2', 'uC3', 'uC4', 'uW'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
      var F = { cv: cv, gl: gl, U: U, bad: false };
      cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); F.bad = true; }, false);
      cv.addEventListener('webglcontextrestored', function () { if (FIRE === F) FIRE = null; }, false);      // 次は 作り直す
      FIRE = F; return F;
    } catch (e) { FIRE = { bad: true }; return null; }
  }
  // 炎の 高さ（h）と 濃さ（a）：出た 瞬間に 燃え上がって（少し 高く）→ おちつく → ゆっくり ゆれる → 戻る とき しずむ
  function fireEnv(t) {
    if (!(t > 12)) return { h: 0, a: 0 };
    var g = Math.min(1, (t - 12) / 170), h = 1.22 * (1 - Math.pow(1 - g, 3)), a = Math.min(1, (t - 12) / 70);
    if (t > 182) { var s2 = Math.min(1, (t - 182) / 260); h = 1.22 - 0.22 * s2 * s2 * (3 - 2 * s2); }
    if (t > 442) h = 1 + 0.05 * Math.sin((t - 442) / 700 * Math.PI * 2);
    if (t > T.exit) { var x = Math.min(1, (t - T.exit) / (T.end - T.exit - 20)); h *= 1 - 0.55 * x; a *= 1 - x * x; }
    return { h: h, a: Math.max(0, a) };
  }
  // o＝{ w, h（CSS px）, H0（炎の 高さ）, cols（[r,g,b]…）, w3（しんの 色）, sd } ・t＝ミリ秒（0より 前 ＝ 消す）
  function fireDraw(F, o, t) {
    var gl = F.gl, U = F.U;
    if (F.bad || gl.isContextLost()) return;
    var e = fireEnv(t);
    gl.viewport(0, 0, F.cv.width, F.cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (e.a <= 0.001) return;
    gl.uniform2f(U.uZ, o.w, o.h); gl.uniform1f(U.uT, t / 1000); gl.uniform1f(U.uH, o.H0 * e.h); gl.uniform1f(U.uA, e.a);
    gl.uniform1f(U.uN, o.cols.length); gl.uniform1f(U.uSd, o.sd);
    for (var i = 0; i < 5; i++) { var c = o.cols[i % o.cols.length]; gl.uniform3f(U['uC' + i], c[0], c[1], c[2]); }
    gl.uniform3f(U.uW, o.w3[0], o.w3[1], o.w3[2]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  // id の カットインを 出す（opt.calm＝控えめ）。出して いる 間に 来た ものは 1つだけ あとで 出す。→ Promise（出せた か）
  function play(id, opt) {
    opt = opt || {};
    var art = ART[id];
    if (!hasDoc || !art || missing) return Promise.resolve(false);
    if (cur) { next = { id: id, opt: opt }; return Promise.resolve(false); }
    css();
    var im = new Image(); im.decoding = 'async'; im.alt = ''; im.src = url(id);
    var me = cur = { id: id, anims: [], root: null, done: null };
    // 絵が 読めたら 出す（読めない ＝ 絵の ない 作り方 → もう 出さない。0.6秒 たっても まだ なら 今回は 出さない）
    return new Promise(function (res) {
      var got = false, fin = function (v) { if (!got) { got = true; res(v); } };
      if (typeof im.decode === 'function') im.decode().then(function () { fin(true); }, function () { fin(false); });
      else { im.onload = function () { fin(true); }; im.onerror = function () { fin(false); }; }
      setTimeout(function () { fin(!!(im.complete && im.naturalWidth)); }, 600);
    }).then(function (ok) {
      if (cur !== me) return false;      // 読んで いる 間に 止めた（stop）
      if (!ok) { if (im.complete && !im.naturalWidth) missing = true; cur = null; return false; }
      return run(me, art, im, opt);
    });
  }
  function run(me, art, im, opt) {
    var calm = !!opt.calm, R = Math.random, id = me.id;
    var vv = window.visualViewport, vw = vv ? vv.width : window.innerWidth, vh = vv ? vv.height : window.innerHeight;
    var IW = Math.min(vw * 1.02, vh * 1.25), IH = IW * AR, ar = art.a * Math.PI / 180;
    var TB = art.t * IH, BH = TB * 2.3, L = Math.ceil((Math.max(IW, vw) + BH * Math.abs(Math.sin(ar)) * 2) / Math.cos(ar) * 1.12), HS = Math.ceil(Math.max(IH, BH, TB * 2.8)), MID = HS / 2;   // 背景の 帯の はしが 画面の 外に 出る 長さ   // 絵の 帯の 太さ・背景の 帯の 太さ・帯に そった 長さ・高さ（帯の まん中が まん中）
    var root = el('cin'); root.setAttribute('aria-hidden', 'true');
    root.style.left = (vv ? vv.offsetLeft : 0) + 'px'; root.style.top = (vv ? vv.offsetTop : 0) + 'px'; root.style.width = vw + 'px'; root.style.height = vh + 'px';
    // まわりの 暗さ（絵の 色を すこし まぜる）
    var dim = el('cdim', root);
    dim.style.background = 'radial-gradient(ellipse 85% 60% at 50% 50%,' + rgba(art.d, 0.62) + ',rgba(4,6,14,.84))';
    // 炎（画面の ふち 4辺・絵の 色・帯の うしろ）：WebGL。使えない ときは ふちの 光
    var F = null, fr2 = null, fo = null;
    if (!calm) {
      fo = { w: vw, h: vh, H0: Math.min(vw, vh) * 0.16, cols: (art.rb || [art.c1]).map(rgb01), w3: rgb01(mixHex(art.c2, '#ffffff', 0.45)), sd: Math.floor(R() * 40) + 0.5 };
      F = fireGet();
      if (F) {
        var fsc = Math.min(1.5, window.devicePixelRatio || 1) * 0.75, fw = Math.max(1, Math.round(vw * fsc)), fh = Math.max(1, Math.round(vh * fsc));
        if (F.cv.width !== fw) F.cv.width = fw;
        if (F.cv.height !== fh) F.cv.height = fh;
        fireDraw(F, fo, -1); root.appendChild(F.cv);
      } else {
        fr2 = el('cfire2', root);
        fr2.style.boxShadow = 'inset 0 0 ' + (fo.H0 * 0.45).toFixed(1) + 'px ' + (fo.H0 * 0.1).toFixed(1) + 'px ' + rgba(art.c1, 0.9) + ',inset 0 0 ' + (fo.H0 * 1.2).toFixed(1) + 'px ' + (fo.H0 * 0.25).toFixed(1) + 'px ' + rgba(art.c1, 0.45);
      }
    }
    var rot = el('crot', root);
    rot.style.width = L + 'px'; rot.style.height = HS + 'px'; rot.style.marginLeft = -L / 2 + 'px'; rot.style.marginTop = -HS / 2 + 'px'; rot.style.transform = 'rotate(' + art.a + 'deg)';
    var slit = el('cslit', rot);
    // 背景の 帯（ふちが ぼける・絵の 色）。何色かの 絵は 横に 色が かわる
    var bg = el('cbg', slit);
    bg.style.top = (MID - BH / 2) + 'px'; bg.style.height = BH + 'px';
    //   上下：外は 透明 → 絵の ふちの あたりは 絵の 色の 光（絵の 光る ふちが 背景に とける）→ 絵の うしろは 暗い 絵の 色（うしろの 画面を かくす）
    //   横：まん中が すこし 明るい（何色かの 絵は 色が かわる）
    var gl = function (i) { return art.rb ? art.rb[i % art.rb.length] : art.c1; };
    var vt = 'linear-gradient(180deg,rgba(0,0,0,0) 0%,' + rgba(art.c1, 0.1) + ' 11%,' + rgba(art.c1, 0.34) + ' 25%,' + rgba(art.d, 0.9) + ' 37%,' + rgba(art.d, 0.95) + ' 50%,'
      + rgba(art.d, 0.9) + ' 63%,' + rgba(art.c1, 0.34) + ' 75%,' + rgba(art.c1, 0.1) + ' 89%,rgba(0,0,0,0) 100%)';
    var hz = art.rb ? 'linear-gradient(90deg,' + art.rb.map(function (c, i) { return rgba(c, 0.3) + ' ' + Math.round(6 + 88 * i / (art.rb.length - 1)) + '%'; }).join(',') + ')'
      : 'linear-gradient(90deg,' + rgba(art.c1, 0.06) + ' 0%,' + rgba(art.c2, 0.2) + ' 50%,' + rgba(art.c1, 0.06) + ' 100%)';
    bg.style.background = hz + ',' + vt;
    // 背景の 光の かたまり（絵の うしろ・ゆっくり 流れる：絵の ふちから のぞく）
    var blobs = [];
    [0.16, 0.5, 0.84].forEach(function (fx, k) {
      var bs = TB * (1.2 + R() * 0.5), b = el('cblob', slit); b.style.width = b.style.height = bs + 'px';
      b.style.background = 'radial-gradient(circle,' + rgba(k === 1 ? art.c2 : gl(k), 0.42) + ' 0%,' + rgba(gl(k + 1), 0.16) + ' 45%,rgba(0,0,0,0) 70%)';
      var bx = L * fx - bs / 2, by = MID + (k % 2 ? 1 : -1) * TB * 0.32 - bs / 2;
      b.style.transform = 'translate(' + bx.toFixed(1) + 'px,' + by.toFixed(1) + 'px)';
      blobs.push({ el: b, x: bx, y: by });
    });
    // 背景を 流れる 光の 筋（帯に そって 左から 右へ）
    var streaks = [];
    if (!calm) {
      for (var k = 0; k < 12; k++) {
        var sl = L * (0.18 + R() * 0.3), sh = 1 + R() * 2, sy = MID + (R() < 0.5 ? -1 : 1) * TB * (0.08 + R() * 0.75);
        var st = el('cstreak', slit); st.style.width = sl + 'px'; st.style.height = sh + 'px';
        st.style.background = 'linear-gradient(90deg,rgba(0,0,0,0),' + rgba(k % 3 ? art.c2 : '#ffffff', 0.55 + R() * 0.3) + ' 70%,rgba(0,0,0,0))';
        streaks.push({ el: st, l: sl, y: sy - sh / 2 });
      }
    }
    // 絵（と 絵の 上の 光・目の 光）：帯の まん中が 帯の まん中に くる ように まわして 置く
    var place = function (k) { return 'translate(' + (L / 2) + 'px,' + MID + 'px) rotate(' + (-art.a) + 'deg) scale(' + k + ') translate(' + (-art.cx * IW).toFixed(1) + 'px,' + (-art.cy * IH).toFixed(1) + 'px)'; };
    var box = el('cart', slit); box.style.width = IW + 'px'; box.style.height = IH + 'px'; box.style.transform = place(1);
    box.appendChild(im);
    var sheen = null, bar = null, eyes = [], stars = [];
    if (!calm) {
      // 絵の 上を すべる 光（絵の 形で 切りぬく）
      sheen = el('csheen', box); sheen.style.webkitMaskImage = sheen.style.maskImage = 'url(' + url(id) + ')';
      bar = el('i', sheen); bar.style.width = (IW * 0.34) + 'px';
      bar.style.background = 'linear-gradient(100deg,rgba(255,255,255,0) 0%,rgba(255,255,255,0) 28%,' + rgba(art.c2, 0.32) + ' 42%,rgba(255,255,255,.62) 50%,' + rgba(art.c2, 0.32) + ' 58%,rgba(255,255,255,0) 72%,rgba(255,255,255,0) 100%)';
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
    }
    // 太い 雷（帯の 上と 下の ふち・絵の 上）：横に 3つの 区切り × 形 3まい
    var bolts = [];
    if (!calm) {
      var BW = Math.max(5, Math.min(11, TB * 0.075)), BHt = Math.ceil(TB * 1.45), amp = TB * 0.1, dpr = Math.min(2, window.devicePixelRatio || 1), mg = Math.ceil(BW * 4.3 + TB * 0.36);
      var bcols = art.rb || [art.c1], bhots = bcols.map(function (c) { return mixHex(c, '#ffffff', 0.55); });
      [-1, 1].forEach(function (s) {
        var xs = [-L * 0.04, L / 3, L * 2 / 3, L * 1.04], ys = xs.map(function () { return (R() - 0.5) * amp * 1.2; });      // 区切りの 境め（どの 形も ここを 通る）
        for (var j = 0; j < 3; j++) {
          var set = [], ox = xs[j] - mg, bw = Math.ceil(xs[j + 1] - xs[j] + mg * 2);
          for (var v = 0; v < 3; v++) {
            var main = zig(xs[j], ys[j], xs[j + 1], ys[j + 1], amp, TB * 0.42, R), lines = [{ p: main, k: 1 }];
            if (main.length > 4 && R() < 0.75) {           // 2本目（細め・本体から 分かれて 外へ ふくらみ また もどる）
              var i0 = 1 + Math.floor(R() * (main.length - 3) / 2), i1 = Math.min(main.length - 2, i0 + 2 + Math.floor(R() * (main.length - i0 - 2)));
              var pa = main[i0], pb = main[i1];
              lines.push({ p: zig(pa[0], pa[1], pb[0], pb[1], amp * 0.6, TB * 0.28, R).map(function (q) { var f = (q[0] - pa[0]) / Math.max(1, pb[0] - pa[0]); return [q[0], q[1] + s * amp * 1.2 * Math.sin(Math.PI * Math.max(0, Math.min(1, f)))]; }), k: 0.5 });
            }
            for (var b = 0, nb = 1 + Math.floor(R() * 2.2); b < nb; b++) {          // 枝（外 向きが 多い）
              var q = main[1 + Math.floor(R() * (main.length - 2))], out = R() < 0.78 ? s : -s, tilt = 0.35 + R() * 0.8;
              lines.push({ p: fork(q, R() < 0.6 ? out * tilt : Math.PI - out * tilt, TB * (0.16 + R() * 0.18) * (out === s ? 1 : 0.6), amp * 0.8, R), k: 0.6, tp: 1 });
            }
            var cv = boltCanvas(bw, BHt, dpr, lines, BW, bcols, bhots, R, ox, L);
            cv.style.transform = 'translate(' + ox.toFixed(1) + 'px,' + (MID + s * TB * 0.57 - BHt / 2).toFixed(1) + 'px)';
            slit.appendChild(cv); set.push(cv);
          }
          bolts.push({ set: set, ph: j * 100 + (s > 0 ? 50 : 0) });
        }
      });
    }
    // 光の 線・光の 頭・上下の 光の 線・光の 粒
    var line = null, flare = null, edges = [], sps = [], FW = 0, flash = null;
    if (!calm) {
      line = el('cline', rot);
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
    var CL = function (v) { return { clipPath: v, webkitClipPath: v }; };
    var EZ = 'cubic-bezier(.2,.75,.3,1)', t1 = T.open0 + T.open;
    var clk = add(root, [{ opacity: 1 }, { opacity: 1 }], { duration: T.end + 120, easing: 'linear' });      // 時計（炎は これの 時間で 描く・早送り・止める も いっしょ）
    add(dim, [{ opacity: 0 }, { opacity: 1 }], { duration: 80, easing: 'linear' });
    if (fr2) {
      add(fr2, [{ opacity: 0 }, { opacity: 1 }], { delay: 12, duration: 160, easing: 'ease-out' });
      add(fr2, [{ opacity: 1 }, { opacity: 0 }], { delay: T.exit, duration: T.end - T.exit - 20, easing: 'ease-in', fill: 'forwards' });
    }
    add(dim, [{ opacity: 1 }, { opacity: 0 }], { delay: T.out, duration: T.end - T.out - 10, easing: 'linear', fill: 'forwards' });
    if (calm) {
      add(slit, [Object.assign({ opacity: 0 }, CL('inset(0 0 0 0)')), Object.assign({ opacity: 1 }, CL('inset(0 0 0 0)'))], { delay: 30, duration: 160, easing: 'ease-out' });
      add(slit, [{ opacity: 1 }, { opacity: 0 }], { delay: T.exit, duration: T.close, easing: 'ease-in', fill: 'forwards' });
    } else {
      // まっすぐな 光の 線 → 開く（光の 頭）→ ぱっと 明るく（1回）
      add(line, [CL('inset(-30px 100% -30px 0)'), CL('inset(-30px 0% -30px 0)')], { duration: T.beam, easing: 'cubic-bezier(.3,.6,.4,1)' });
      add(line, [{ opacity: 1 }, { opacity: 0 }], { delay: t1 - 10, duration: 150, easing: 'ease-out', fill: 'forwards' });
      add(slit, [CL('inset(0 100% 0 0)'), CL('inset(0 0% 0 0)')], { delay: T.open0, duration: T.open, easing: EZ });
      add(flare, [{ transform: 'translateX(' + (-FW / 2).toFixed(1) + 'px)', opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.88 },
        { transform: 'translateX(' + (L - FW / 2).toFixed(1) + 'px)', opacity: 0 }], { delay: T.open0, duration: T.open, easing: EZ });
      add(im, [{ filter: 'brightness(1.7) saturate(1.12)' }, { filter: 'brightness(1) saturate(1)' }], { delay: t1 - 15, duration: T.flash, easing: 'ease-out' });
      add(box, [{ transform: place(1.03) }, { transform: place(1) }], { delay: t1 - 15, duration: T.flash + 60, easing: 'ease-out' });
      add(flash, [{ opacity: 0 }, { opacity: 0.34, offset: 0.25 }, { opacity: 0 }], { delay: t1 - 20, duration: 160, easing: 'ease-out' });
      blobs.forEach(function (o, k) {
        add(o.el, [{ opacity: 0, transform: 'translate(' + o.x.toFixed(1) + 'px,' + o.y.toFixed(1) + 'px) scale(.8)' }, { opacity: 1, offset: 0.2 },
          { opacity: 0.75, transform: 'translate(' + (o.x + L * 0.06).toFixed(1) + 'px,' + o.y.toFixed(1) + 'px) scale(1.08)' }], { delay: t1 - 30 + k * 40, duration: T.exit - t1 + 60, easing: 'ease-out' });
      });
      // 背景の 光の 筋：止まって いる 間 ずっと（時間を ずらして 1本 1回）
      streaks.forEach(function (o, k) {
        var at = t1 - 20 + k * ((T.exit - t1) / streaks.length) + R() * 40, du = 380 + R() * 260;
        add(o.el, [{ opacity: 0, transform: 'translate(' + (-o.l).toFixed(1) + 'px,' + o.y.toFixed(1) + 'px)' }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.75 },
          { opacity: 0, transform: 'translate(' + L.toFixed(1) + 'px,' + o.y.toFixed(1) + 'px)' }], { delay: at, duration: du, easing: 'linear' });
      });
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
      // 絵の 上を 光が 1回 すべる（左上 → 右下）
      add(bar, [{ transform: 'translateX(' + (-IW * 0.36).toFixed(1) + 'px)' }, { transform: 'translateX(' + (IW * 1.02).toFixed(1) + 'px)' }], { delay: 420, duration: 520, easing: 'cubic-bezier(.45,.05,.55,.95)' });
      sps.forEach(function (o) {
        var dl = t1 + 40 + R() * 650, du = 700 + R() * 500, dx = 14 + R() * 40, dy = -4 - R() * 12;
        add(o.el, [{ opacity: 0, transform: 'translate(' + o.x.toFixed(1) + 'px,' + o.y.toFixed(1) + 'px) scale(.6)' }, { opacity: 0.95, offset: 0.35 },
          { opacity: 0, transform: 'translate(' + (o.x + dx).toFixed(1) + 'px,' + (o.y + dy).toFixed(1) + 'px) scale(1)' }], { delay: dl, duration: du, easing: 'ease-out' });
      });
      // 雷の パラパラ：区切りごとに 3まいを 0.3秒ずつ 順に（区切りと 上下で 0.1秒・0.05秒 ずらす）。帯と いっしょに 開いて いっしょに 細く なる
      var SL = 300, D = T.end, tb1 = T.exit + T.close;
      bolts.forEach(function (o) {
        var on = o.set.map(function () { return []; }), k = Math.floor(R() * o.set.length), t = T.open0, t2 = T.open0 + o.ph + SL;
        while (t < tb1) { on[k].push([t / D, Math.min(tb1, t2) / D]); t = t2; t2 += SL; k = (k + 1) % o.set.length; }
        o.set.forEach(function (cv, n) {
          var kf = [{ opacity: 0, offset: 0 }];
          on[n].forEach(function (iv) { kf.push({ opacity: 0, offset: iv[0] }, { opacity: 1, offset: iv[0] }, { opacity: 1, offset: iv[1] }, { opacity: 0, offset: iv[1] }); });
          kf.push({ opacity: 0, offset: 1 });
          add(cv, kf, { duration: D, easing: 'linear' });
        });
      });
      // 戻る：上下の 光の 線が 背景の 帯の ふちに 出て、まん中へ よりながら 帯を 細く する（雷が 切れない 所から）
      var y0 = Math.max(0, MID - TB * 1.35);
      add(slit, [CL('inset(' + y0.toFixed(1) + 'px 0 ' + y0.toFixed(1) + 'px 0)'), CL('inset(50% 0 50% 0)')], { delay: T.exit + 10, duration: T.close - 10, easing: 'cubic-bezier(.55,0,.8,.4)', fill: 'forwards' });
      add(box, [{ opacity: 1 }, { opacity: 0.4 }], { delay: T.exit + 10, duration: T.close - 10, easing: 'ease-in', fill: 'forwards' });
      edges.forEach(function (e) {
        add(e.el, [{ opacity: 0, transform: 'translateY(0px)' }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.7 }, { opacity: 0, transform: 'translateY(' + (-e.s * TB * 0.58).toFixed(1) + 'px)' }],
          { delay: T.exit, duration: T.close + 50, easing: 'ease-in', fill: 'forwards' });
      });
    }
    if (calm) blobs.forEach(function (o) { o.el.style.opacity = '0.8'; });
    me.t0 = Date.now();
    // 炎は 時計の 時間で 毎こま 描く（止める・早送り も 時計に ついて いく）
    if (F) {
      me.draw = function (t) { fireDraw(F, fo, t); };
      var loop = function () { if (cur !== me || !me.draw) return; me.draw(clk.currentTime || 0); me.raf = requestAnimationFrame(loop); };
      me.draw(0); me.raf = requestAnimationFrame(loop);
    }
    me.done = new Promise(function (res) {
      var fin = function () {
        if (me.raf) cancelAnimationFrame(me.raf);
        if (me.draw) { me.draw(-1); me.draw = null; }      // 炎を 消して から はずす（次に 出す とき 前の 絵が 残らない）
        if (me.root && me.root.parentNode) me.root.parentNode.removeChild(me.root); if (cur === me) cur = null; res(true); var q = next; next = null; if (q) play(q.id, q.opt);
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

  // テスト用（CI は 絵が ない ので カットインは 出ない → 本物の WebKit で 炎の 作り方が 通るか・1こま 描けるか・雷の 絵が 描けるか だけ 見る）
  function selfFx() {
    if (!hasDoc || cur) return { busy: !!cur };
    var F = fireGet(), out = { gl: !!F };
    if (F) {
      var o = { w: 100, h: 200, H0: 30, cols: [[1, 0.2, 0.2]], w3: [1, 1, 0.8], sd: 1.5 }, px = new Uint8Array(4);
      F.cv.width = 100; F.cv.height = 200; fireDraw(F, o, 500);
      F.gl.readPixels(2, 100, 1, 1, F.gl.RGBA, F.gl.UNSIGNED_BYTE, px); out.px = Array.prototype.slice.call(px); out.err = F.gl.getError(); fireDraw(F, o, -1);
    }
    var cv = boltCanvas(60, 40, 1, [{ p: [[0, 0], [30, 4], [60, 0]], k: 1 }], 4, ['#ff0000'], ['#ffffff'], Math.random, 0, 60), c2 = cv.getContext('2d');
    out.bolt = c2 ? c2.getImageData(30, 22, 1, 1).data[3] : -1;
    return out;
  }

  Object.assign(api, { ART: ART, IDS: IDS, LOT: LOT, T: T, status: status, event: event, pick: pick, play: play, warm: warm, ready: ready, skip: skip, freeze: freeze, stop: stop,
    busy: function () { return !!cur; }, playing: function () { return cur ? cur.id : null; }, _fx: selfFx, _rand: null, last: null });
  return api;
});
