// カットイン（第4.296版・まさちゃん 2026/12/16 14:10「カットイン演出 デザインは作成済み イメージ動画も載せるから、確認して作成して！」・14:11 参考動画 TENGER_Diagonal_Preview.mov）
//   予約した レースの 結果を 入れて いる とき（記録タブの 結果の 欄・「結果を決める」を 押す 前）、買い目の 当たりが 決まった 瞬間（その 組の 最後の 1頭を 入れた とき）に
//   決まった 確率で カットインを 出す（くじ）。どの 絵が 出るかは 当たりの 大きさ（fx.js の decide と 同じ 決まり：src.html の ciKind）で かわる
//     ・赤・ピンク・赤薔薇：1/8（ふつうの 当たり・デカ的中）
//     ・幻の馬・歯車時計：1/4（極ど的中）／神様馬・5体の雷馬：1/3（超神様的中）／幻の馬と神様馬：1/2（神様極的中）
//     ・青・緑：1/15。当たりの 1つ 手前（3頭の 券種は 2頭目・2頭の 券種は 1頭目を 入れた とき＝あと1頭で 当たり）。単勝・複勝は 出さない
//   動き（参考動画と 同じ 流れ）：斜めの 光の 線 → 帯が 左から 開く（光の 頭が 先に 走る）→ 光って 止まる（まわりに 光の 粒）→ 上下の 線と いっしょに 細く なって 消える
//     （ぜんぶで 約1.9秒・タップで 早送り・「演出を控えめにする」は 光の 線・粒・ひかりを なくして ふわっと 出す）
//   絵（cin_<名前>.webp）は アプリの 中（build_ios.py：ios/cutin_assets/・リポジトリには 入れない）。ない とき（CI）は 出さない
//   判定の 部分（status・event・pick）は node でも 読める（test_v296.py）
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TengelCutin = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // 絵ごとの 形（もとの 絵 1706×922 から 測った）：a＝帯の 角度（度）・cx, cy＝帯の まん中（絵の はば・高さに 対する 割合）・t＝帯の 太さ（光も 入れて・絵の 高さに 対する 割合）
  //   c1, c2＝光の 線・光の 頭・粒の 色。rb＝光の 線を 何色かで（5体の雷馬・幻の馬と神様馬）
  var ART = {
    blue: { a: -15.9, cx: 0.510, cy: 0.541, t: 0.47, c1: '#3cb4ff', c2: '#d6f1ff' },        // 青：星空を駆ける天馬
    green: { a: -15.5, cx: 0.502, cy: 0.506, t: 0.46, c1: '#39e05a', c2: '#ffd75a' },       // 緑：王冠の扉
    red: { a: -16.8, cx: 0.505, cy: 0.510, t: 0.52, c1: '#ff3b2f', c2: '#ffc84a' },         // 赤：最後の追い込み
    pink: { a: -15.6, cx: 0.506, cy: 0.516, t: 0.47, c1: '#ff4fa6', c2: '#ffd970' },        // ピンク：折り紙の金翼
    rose: { a: -15.1, cx: 0.515, cy: 0.523, t: 0.50, c1: '#ff2a3c', c2: '#ffb3bc' },        // 赤薔薇：薔薇女王の降臨
    phantom: { a: -17.2, cx: 0.515, cy: 0.534, t: 0.45, c1: '#c24dff', c2: '#f3c2ff' },     // 幻の馬：幻の馬の眼光
    clock: { a: -14.6, cx: 0.507, cy: 0.517, t: 0.54, c1: '#2fe3c4', c2: '#ffc65a' },       // 歯車時計：運命の一秒
    god: { a: -14.7, cx: 0.488, cy: 0.505, t: 0.49, c1: '#ffbf2e', c2: '#fff2c2' },         // 神様馬：神様馬の光輪
    five: { a: -16.9, cx: 0.498, cy: 0.512, t: 0.50, c1: '#ffd33a', c2: '#ffffff', rb: ['#b44dff', '#ff3b3b', '#ffd33a', '#3be05a', '#3c9bff'] },   // 5体の雷馬：五色の疾走
    duo: { a: -16.8, cx: 0.509, cy: 0.520, t: 0.48, c1: '#c24dff', c2: '#ffc23a', rb: ['#c24dff', '#ff7ad9', '#ffc23a'] }                          // 幻の馬と神様馬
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
  var hasDoc = typeof document !== 'undefined';
  var cur = null, next = null, missing = false, warmed = {};
  var T = { beam: 110, open: 180, flash: 260, exit: 1450, close: 250, out: 1640, end: 1860 };   // ミリ秒（参考動画：線 0.1秒 → 開く 0.18秒 → 止まる 約1.1秒 → 細く なって 消える 0.25秒）
  var url = function (id) { return 'cin_' + id + '.webp'; };
  var CSS = '.cin{position:fixed;left:0;top:0;width:100%;height:100%;z-index:2147483000;overflow:hidden;pointer-events:auto;-webkit-user-select:none;user-select:none;touch-action:none;contain:strict}'
    + '.cin .cdim{position:absolute;left:0;top:0;width:100%;height:100%;background:radial-gradient(ellipse at 50% 50%,rgba(4,6,14,.58),rgba(4,6,14,.82));opacity:0}'
    + '.cin .crot{position:absolute;left:50%;top:50%}'
    + '.cin .cslit{position:absolute;left:0;top:0;width:100%;height:100%;-webkit-clip-path:inset(0 100% 0 0);clip-path:inset(0 100% 0 0)}'
    + '.cin .cslit img{position:absolute;left:0;top:0;max-width:none;transform-origin:0 0;pointer-events:none}'
    + '.cin .cbeam{position:absolute;left:0;top:50%;overflow:visible;-webkit-clip-path:inset(-40px 100% -40px 0);clip-path:inset(-40px 100% -40px 0)}'
    + '.cin .cflare{position:absolute;left:0;top:50%;opacity:0;border-radius:50%}'
    + '.cin .cedge{position:absolute;left:0;width:100%;height:3px;opacity:0;border-radius:2px}'
    + '.cin .csp{position:absolute;left:0;top:0;border-radius:50%;opacity:0}';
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
  }
  function ready() { return hasDoc && !missing; }
  function svgEl(tag, at) { var e = document.createElementNS('http://www.w3.org/2000/svg', tag); Object.keys(at).forEach(function (k) { e.setAttribute(k, at[k]); }); return e; }
  // 光の 線（ギザギザの 稲妻：毎回 少し ちがう）
  function beamSvg(L, art, gid) {
    var H = 44, y0 = H / 2, d = 'M0 ' + y0, step = 22;
    for (var x = step; x < L + step; x += step) d += ' L' + Math.min(x, L).toFixed(1) + ' ' + (y0 + (Math.random() * 2 - 1) * 2.6).toFixed(1);
    var s = svgEl('svg', { width: L, height: H, viewBox: '0 0 ' + L + ' ' + H });
    s.setAttribute('class', 'cbeam'); s.style.width = L + 'px'; s.style.height = H + 'px'; s.style.marginTop = -H / 2 + 'px';
    var col = art.c1;
    if (art.rb) {
      var g = svgEl('linearGradient', { id: gid, x1: '0', y1: '0', x2: '1', y2: '0' });
      art.rb.forEach(function (c, i) { g.appendChild(svgEl('stop', { offset: (i / (art.rb.length - 1)).toFixed(3), 'stop-color': c })); });
      var defs = svgEl('defs', {}); defs.appendChild(g); s.appendChild(defs); col = 'url(#' + gid + ')';
    }
    s.appendChild(svgEl('path', { d: d, fill: 'none', stroke: col, 'stroke-width': '6', 'stroke-opacity': '.35', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
    s.appendChild(svgEl('path', { d: d, fill: 'none', stroke: col, 'stroke-width': '2.6', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
    s.appendChild(svgEl('path', { d: d, fill: 'none', stroke: '#ffffff', 'stroke-width': '1.1', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
    return s;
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
    var calm = !!opt.calm;
    var vv = window.visualViewport, vw = vv ? vv.width : window.innerWidth, vh = vv ? vv.height : window.innerHeight;
    var IW = Math.min(vw * 1.02, vh * 1.25), IH = IW * AR, ar = art.a * Math.PI / 180;
    var L = Math.ceil(IW / Math.cos(ar) * 1.08), HS = Math.ceil(IH), TB = art.t * IH;   // 帯に そった 長さ・高さ（帯の まん中が まん中）・帯の 太さ
    var root = document.createElement('div'); root.className = 'cin'; root.setAttribute('aria-hidden', 'true');
    root.style.left = (vv ? vv.offsetLeft : 0) + 'px'; root.style.top = (vv ? vv.offsetTop : 0) + 'px'; root.style.width = vw + 'px'; root.style.height = vh + 'px';
    var dim = document.createElement('div'); dim.className = 'cdim'; root.appendChild(dim);
    var rot = document.createElement('div'); rot.className = 'crot';
    rot.style.width = L + 'px'; rot.style.height = HS + 'px'; rot.style.marginLeft = -L / 2 + 'px'; rot.style.marginTop = -HS / 2 + 'px'; rot.style.transform = 'rotate(' + art.a + 'deg)';
    var slit = document.createElement('div'); slit.className = 'cslit';
    im.style.width = IW + 'px'; im.style.height = IH + 'px';
    var place = function (k) { return 'translate(' + (L / 2) + 'px,' + (HS / 2) + 'px) rotate(' + (-art.a) + 'deg) scale(' + k + ') translate(' + (-art.cx * IW).toFixed(1) + 'px,' + (-art.cy * IH).toFixed(1) + 'px)'; };
    im.style.transform = place(1);
    slit.appendChild(im); rot.appendChild(slit);
    var A = me.anims, add = function (el, kf, o) { var a = el.animate(kf, Object.assign({ fill: 'both' }, o)); A.push(a); return a; };
    var beam = null, flare = null, edges = [], sps = [];
    if (!calm) {
      beam = beamSvg(L, art, 'cinG' + Date.now()); rot.appendChild(beam);
      flare = document.createElement('div'); flare.className = 'cflare';
      var FW = Math.max(26, IH * 0.11), FH = TB * 1.18;
      flare.style.width = FW + 'px'; flare.style.height = FH + 'px'; flare.style.marginTop = -FH / 2 + 'px';
      flare.style.background = 'radial-gradient(closest-side,#ffffff 0%,#ffffff 22%,' + art.c2 + ' 40%,' + art.c1 + ' 62%,rgba(0,0,0,0) 100%)';
      rot.appendChild(flare);
      [-1, 1].forEach(function (s) {
        var e = document.createElement('div'); e.className = 'cedge';
        e.style.top = (HS / 2 + s * TB / 2 - 1.5) + 'px';
        e.style.background = 'linear-gradient(90deg,rgba(0,0,0,0) 0%,' + art.c1 + ' 12%,' + art.c2 + ' 50%,' + art.c1 + ' 88%,rgba(0,0,0,0) 100%)';
        e.style.boxShadow = '0 0 8px ' + art.c1 + ',0 0 16px ' + art.c1;
        rot.appendChild(e); edges.push({ el: e, s: s });
      });
      for (var i = 0; i < 26; i++) {
        var p = document.createElement('div'), sz = 2.5 + Math.random() * 4.5, side = Math.random() < 0.5 ? -1 : 1;
        p.className = 'csp'; p.style.width = sz + 'px'; p.style.height = sz + 'px';
        p.style.background = 'radial-gradient(circle,#ffffff 0%,' + (Math.random() < 0.5 ? art.c2 : art.c1) + ' 45%,rgba(0,0,0,0) 72%)';
        var x0 = L * (0.12 + Math.random() * 0.76), y0 = HS / 2 + side * TB * (0.42 + Math.random() * 0.55);
        p.style.transform = 'translate(' + x0.toFixed(1) + 'px,' + y0.toFixed(1) + 'px)';
        rot.appendChild(p); sps.push({ el: p, x: x0, y: y0 });
      }
    }
    root.appendChild(rot);
    document.body.appendChild(root); me.root = root;
    // ---- 時間の 流れ（ぜんぶ 0秒から：早送りは 全部の currentTime を 消える ところへ）----
    add(dim, [{ opacity: 0 }, { opacity: calm ? 0.7 : 1 }], { duration: 140, easing: 'linear' });
    add(dim, [{ opacity: calm ? 0.7 : 1 }, { opacity: 0 }], { delay: T.out, duration: T.end - T.out - 20, easing: 'linear', fill: 'forwards' });
    var CL = function (v) { return { clipPath: v, webkitClipPath: v }; };
    if (calm) {
      add(slit, [Object.assign({ opacity: 0 }, CL('inset(0 0 0 0)')), Object.assign({ opacity: 1 }, CL('inset(0 0 0 0)'))], { delay: 60, duration: 260, easing: 'ease-out' });
      add(slit, [{ opacity: 1 }, { opacity: 0 }], { delay: T.exit, duration: T.close, easing: 'ease-in', fill: 'forwards' });
    } else {
      var t0 = T.beam, t1 = T.beam + T.open;
      add(beam, [CL('inset(-40px 100% -40px 0)'), CL('inset(-40px 0% -40px 0)')], { duration: T.beam, easing: 'cubic-bezier(.3,.6,.4,1)' });
      add(beam, [{ opacity: 1 }, { opacity: 0 }], { delay: t1 - 10, duration: 180, easing: 'ease-out', fill: 'forwards' });
      add(slit, [CL('inset(0 100% 0 0)'), CL('inset(0 0% 0 0)')], { delay: t0, duration: T.open, easing: 'cubic-bezier(.25,.7,.35,1)' });
      add(flare, [{ transform: 'translateX(' + (-FW / 2).toFixed(1) + 'px)', opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.88 },
        { transform: 'translateX(' + (L - FW / 2).toFixed(1) + 'px)', opacity: 0 }], { delay: t0, duration: T.open, easing: 'cubic-bezier(.25,.7,.35,1)' });
      // 開き きった ときに ぱっと 光る・少し 大きく → もどる
      add(im, [{ filter: 'brightness(1.9) saturate(1.15)', transform: place(1.035) }, { filter: 'brightness(1) saturate(1)', transform: place(1) }],
        { delay: t1 - 20, duration: T.flash, easing: 'ease-out' });
      sps.forEach(function (o) {
        var dl = t1 + 60 + Math.random() * 640, du = 650 + Math.random() * 520, dx = 18 + Math.random() * 46, dy = (Math.random() * 2 - 1) * 10;
        add(o.el, [{ opacity: 0, transform: 'translate(' + o.x.toFixed(1) + 'px,' + o.y.toFixed(1) + 'px) scale(.6)' },
          { opacity: 1, offset: 0.35 },
          { opacity: 0, transform: 'translate(' + (o.x + dx).toFixed(1) + 'px,' + (o.y + dy).toFixed(1) + 'px) scale(1)' }], { delay: dl, duration: du, easing: 'ease-out' });
      });
      // 消える：上下の 光の 線が 帯の 外がわに 出て、まん中へ よりながら 帯を 細く する
      var y0 = Math.max(0, (HS - TB) / 2 - 2);
      add(slit, [CL('inset(' + y0.toFixed(1) + 'px 0 ' + y0.toFixed(1) + 'px 0)'), CL('inset(50% 0 50% 0)')], { delay: T.exit + 30, duration: T.close - 30, easing: 'cubic-bezier(.55,0,.8,.4)', fill: 'forwards' });
      add(im, [{ opacity: 1 }, { opacity: 0.35 }], { delay: T.exit + 30, duration: T.close - 30, easing: 'ease-in', fill: 'forwards' });
      edges.forEach(function (e) {
        add(e.el, [{ opacity: 0, transform: 'translateY(0px)' }, { opacity: 1, offset: 0.25 }, { opacity: 1, offset: 0.7 }, { opacity: 0, transform: 'translateY(' + (-e.s * TB * 0.45).toFixed(1) + 'px)' }],
          { delay: T.exit, duration: T.close + 90, easing: 'ease-in', fill: 'forwards' });
      });
    }
    me.t0 = Date.now();
    me.done = new Promise(function (res) {
      var fin = function () { if (me.root && me.root.parentNode) me.root.parentNode.removeChild(me.root); if (cur === me) cur = null; res(true); var q = next; next = null; if (q) play(q.id, q.opt); };
      me.fin = fin;
      me.timer = setTimeout(fin, T.end + 80);
    });
    // タップで 早送り（消える ところへ）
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
    return true;
  }
  function stop() { var me = cur; next = null; if (!me) return; clearTimeout(me.timer); if (me.fin) me.fin(); else cur = null; }

  Object.assign(api, { ART: ART, IDS: IDS, LOT: LOT, T: T, status: status, event: event, pick: pick, play: play, warm: warm, ready: ready, skip: skip, freeze: freeze, stop: stop,
    busy: function () { return !!cur; }, playing: function () { return cur ? cur.id : null; }, _rand: null, last: null });
  return api;
});
