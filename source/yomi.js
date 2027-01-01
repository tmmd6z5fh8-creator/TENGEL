// 判定の演出（第4.327版・まさちゃん 2026/12/30 21:43「これ、画像を読み込んだ瞬間に出る演出にして！ イメージは、テンゲルが判定を読み込んでいる間に流れる演出！」・TENGER_Duo.zip）
//   23:13「画像読み込んで、判定結果分かった段階で演出を出してほしい！ 読み込み中、の画面はいらない！」
//   オッズ画像を 読み終わって 判定が 分かった 瞬間に、画面 いっぱいに まさちゃんの 3秒の 動画（A層・B層・C層①②③）→ おわったら 判定の カードへ（land：src.html の ocrLand）。App Store版 だけ
//     ・読み取って いる 間は 何も 出さない（今までの「読み取り中…」の 1行 だけ）。絵と 音は その 間に 先に 読んで おく（press・prep）→ 分かったら すぐ 出る
//     ・動画は 1コマめから 層の 色が ついて いる ので、判定が 分かる 前には 流せない（もらった 説明書の きまりも 同じ）
//   もらった 説明書の きまり：テーマは 判定に 影響しない・9:16 の 全体を まん中に・動画が 動かない ときも 判定へ 進む・音は 動画と 同じ 時に はじめから
//   絵：かわいい 壁紙（CUTE：暁の天宮・かわいいお馬さん・招き馬・メリーゴーランド・毛糸のお馬とロボット・牧場〈定番と ウルトラパックの 2つ〉）＝ 02 仔馬の花園／それ以外 ＝ 01 テンゲル
//   ・タップで とばせる。読み取りの 間に ほかの 画面（トレーニングセンターなど）を 開いて いたら 出さない（covered）
//   ・設定の「判定の演出」（fx の yomi）が オフ なら 出さない。「演出を控えめにする」・視差効果を減らす ＝ 動画の かわりに さいごの 1まい（ふわっと 出す だけ）。「効果音」が オフ なら 音なし
//   ・動画が 2秒 たっても 動かない・とちゅうで 止まった ときは さいごの 1まい
//   ・この 間に 出た 下の お知らせ（#toast）は、かくれて 見えない ので おわって から 出し直す
//   素材（ym_*）は build_ios.py が Resources/ に 入れる（ios/yomi_assets/・リポジトリには 入れない）。ない 作り方（CI）では window.__YM が なく、ここは 何も しない ＝ 今までどおり
(function () {
  'use strict';
  if (!window.__NATIVE || !window.__YM) return;
  // 壁紙の id：dawn 暁の天宮・cute かわいいお馬さん・lucky 招き馬・carousel メリーゴーランド・kids 毛糸のお馬とロボット・ranch 牧場（定番）・farm 牧場（ウルトラパック）
  var CUTE = { dawn: 1, cute: 1, lucky: 1, carousel: 1, kids: 1, ranch: 1, farm: 1 };
  // 判定の 区分（J.c.kubun）→ 動画の 層。区分は C0＝C層①・C1＝C層②・C2＝C層③（第4.326版の 名前）、動画の 名前は C1＝①・C2＝②・C3＝③
  var KEY = { A: 'A', B: 'B', C0: 'C1', C1: 'C2', C2: 'C3' };
  var NAME = { A: 'A層 堅 確定', B: 'B層 警戒 確定', C1: 'C層① 穴 確定', C2: 'C層② 穴 確定', C3: 'C層③ 穴 確定' };
  var HIT = { '01': 1.42, '02': 1.32 };       // 層の 名前が 出る 時（秒：もらった 対応表の hitMs）
  var DUR = 3;                                // 動画の 長さ（秒）
  var MIR = 300;                              // 上下の あきに 出す 鏡の 帯の 高さ（1080 の はばで：yomi_art.py の MIR と 同じ）
  // 時計・電池の 帯の 色（画面の 上の あきに しく 絵の 上の はし：kisekae.js の SB_OV が 読む）
  var SB = { '01': { A: '#06193D', B: '#311F10', C: '#330828' }, '02': { A: '#D4DCCA', B: '#DCDEC1', C: '#DCDCC6' } };
  // ミリ秒：出て から 動画を 動かす まで・さいごの コマで 止める・消える・さいごの 1まいを 見せる・動画が 動くまで 待つ・止まったと みる
  var T = { IN: 170, HOLD: 220, OUT: 320, STILL: 1900, WAKE: 2000, STALL: 1200 };

  var cur = null, V = null, VH = null, WARM = {}, RAW = {}, BUF = {}, idle = 0, LAY = null;
  var noop = function () { };
  var f = function (t, n) { return 'ym_' + t + n; };
  var Fx = function () { return window.TengelFx || null; };
  function on() { var F = Fx(), s = F && F.get ? F.get() : null; return !(s && s.yomi === false); }
  function calm() { var F = Fx(); try { return !!(F && F.calm && F.calm()); } catch (e) { return false; } }
  function theme() { try { var k = window.TengelKisekae; return k && k.current && CUTE[k.current()] ? '02' : '01'; } catch (e) { return '01'; } }

  // ---------- CSS ----------
  function css() {
    if (document.getElementById('ymCss')) return;
    var s = document.createElement('style'); s.id = 'ymCss';
    s.textContent = '#ymVh{position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none}'
      + '#ymOv{position:fixed;inset:0;z-index:2147483000;overflow:hidden;background:#17161b;opacity:0;transition:opacity .16s ease-out;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;font-family:"BIZ UDPGothic","Hiragino Sans",sans-serif}'
      + '#ymOv.y02{background:#e6e3cd}#ymOv.calm{transition-duration:.35s}'
      + '#ymOv.in{opacity:1}'
      + '#ymOv.out{opacity:0;transition:opacity .3s ease-in;pointer-events:none}'
      + '#ymOv .ybg,#ymOv .ybg img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:fill;display:block;pointer-events:none}'
      + '#ymOv .yst{position:absolute;overflow:hidden;pointer-events:none}'
      + '#ymOv .yst>*{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;display:block}'
      + '#ymOv.run .yp{opacity:0;transition:opacity .07s linear}'
      + '#ymOv .ylast{opacity:0}#ymOv.last .ylast{opacity:1;transition:opacity .35s ease-out}'
      // 9:16 の 外の あき：動画の はしを 鏡に うつして ぼかした 帯。さかい目の 内がわ 6% は うすく かぶせて なじませる
      + '#ymOv .yb{position:absolute;overflow:hidden;pointer-events:none}#ymOv .yb img{position:absolute;left:0;width:100%;height:200%;object-fit:fill;display:block}'
      + '#ymOv .yb.t{-webkit-mask-image:linear-gradient(180deg,#000 50%,rgba(0,0,0,.5) 55%,transparent 65%);mask-image:linear-gradient(180deg,#000 50%,rgba(0,0,0,.5) 55%,transparent 65%)}#ymOv .yb.t img{top:0}'
      + '#ymOv .yb.b{-webkit-mask-image:linear-gradient(0deg,#000 50%,rgba(0,0,0,.5) 55%,transparent 65%);mask-image:linear-gradient(0deg,#000 50%,rgba(0,0,0,.5) 55%,transparent 65%)}#ymOv .yb.b img{bottom:0}'
      + '#ymOv .yh{position:absolute;left:0;right:0;top:0;height:46px;pointer-events:none}'      // いちばん 上は 時計の 帯と 同じ 色から（帯との さかい目を 見せない）
      + '#ymOv .ytp{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px)*.3 + 9px);text-align:center;font-size:12px;line-height:1;letter-spacing:.04em;opacity:0;pointer-events:none}'
      + '#ymOv .ytp span{display:inline-block;padding:6px 12px;border-radius:99px;background:rgba(8,8,14,.5);color:#f6e6c2}#ymOv.y02 .ytp span{background:rgba(255,253,247,.86);color:#6d4326}'
      + '#ymOv.tip .ytp{opacity:1;transition:opacity .3s ease-out}'
      + '#ymOv .ysr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}';
    document.head.appendChild(s);
  }

  // ---------- 先に 読む ----------
  function img(src) { var im = new Image(); im.decoding = 'async'; im.draggable = false; im.alt = ''; im.src = src; return im; }
  function decoded(im) {
    return new Promise(function (ok) {
      var y = function () { ok(im.naturalWidth > 0); }, n = function () { ok(false); };
      if (im.decode) im.decode().then(y, function () { if (im.complete && im.naturalWidth) y(); else n(); });
      else if (im.complete) y(); else { im.onload = y; im.onerror = n; }
    });
  }
  // 絵 t の はじめの 1まい（層の 色：C層①②③は 同じ）・上下の あきの 絵を 読んで、音も ほどいて おく
  function warm(t) {
    var w = WARM[t];
    if (!w) { w = WARM[t] = { first: {}, st: {}, bg: {} }; ['A', 'B', 'C'].forEach(function (b) { w.first[b] = img(f(t, '_f' + b + '.webp')); w.st[b] = img(f(t, '_s' + b + '.webp')); w.bg[b] = img(f(t, '_b' + b + '.webp')); }); }
    sound(t);
    return w;
  }
  function ctx() {      // 効果音 オフ なら null。音の きまりは 的中の 演出と 同じ（消音スイッチなら 鳴らない・ほかの アプリの 音楽を 止めない）
    var F = Fx();
    try { if (navigator.audioSession && 'type' in navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) { /* 使えない iOS */ }
    try { return F && F.audio ? F.audio() : null; } catch (e) { return null; }
  }
  function sound(t) {
    var c = ctx(); if (!c || typeof fetch !== 'function') return Promise.resolve(null);
    if (!RAW[t]) RAW[t] = fetch(f(t, '.m4a'), { cache: 'force-cache' }).then(function (r) { return r.ok ? r.arrayBuffer() : null; }).catch(function () { return null; });
    if (!BUF[t] || BUF[t].c !== c) {
      BUF[t] = { c: c, p: RAW[t].then(function (b) { return b ? new Promise(function (ok) { try { var q = c.decodeAudioData(b.slice(0), ok, function () { ok(null); }); if (q && q.catch) q.catch(function () { ok(null); }); } catch (e) { ok(null); } }) : null; }) };
    }
    return BUF[t].p;
  }
  function video() {
    if (V) return V;
    VH = document.createElement('div'); VH.id = 'ymVh'; document.body.appendChild(VH);
    V = document.createElement('video');
    V.muted = true; V.defaultMuted = true; V.playsInline = true; V.preload = 'auto'; V.loop = false;
    ['muted', 'playsinline', 'webkit-playsinline'].forEach(function (a) { V.setAttribute(a, ''); });
    V.setAttribute('aria-hidden', 'true'); V.disablePictureInPicture = true;
    VH.appendChild(V);
    return V;
  }
  function park() {
    if (!V) return;
    try { V.pause(); } catch (e) { /* なし */ }
    if (V.parentNode !== VH) VH.appendChild(V);
    try { V.removeAttribute('src'); V.load(); } catch (e) { /* なし */ }      // 読んだ 動画を はなす（メモリ）
  }
  // 「オッズ画像から読み取る」を 押した とき（押す 操作の 中）：先に 読む・音の 出口を 起こす・動画を 一度 動かして おく（低電力モードの iPhone で あとから 流せる ように）
  function press() {
    if (!on()) return;
    css(); var t = theme(); warm(t);
    if (cur || calm()) return;
    var v = video();
    try { v.src = f(t, '_A.mp4'); var p = v.play(); if (p && p.catch) p.catch(noop); v.pause(); } catch (e) { /* なし */ }
    clearTimeout(idle); idle = setTimeout(function () { if (!cur) park(); }, 60000);      // 画像を えらばなかった ときも、読んだ 動画は 1分で はなす
  }
  // 画像を えらんだ とき：読み取って いる 間に、はじめの 1まい 3つを ほどいて おく（画面には 何も 出さない）
  function prep() { if (!on()) return; css(); var w = warm(theme()); ['A', 'B', 'C'].forEach(function (b) { decoded(w.first[b]); }); }
  // 読み取りの 間に ほかの 画面（トレーニングセンター・カードバトル・説明書 など：画面 いっぱいの 窓）を 開いて いるか
  function covered() {
    try {
      var W = innerWidth, H = innerHeight, h = document.elementFromPoint(W / 2, H * 0.45);
      while (h && h.parentElement && h.parentElement !== document.body) h = h.parentElement;
      if (!h || h === document.body || h === document.documentElement) return false;
      var r = h.getBoundingClientRect(); return getComputedStyle(h).position === 'fixed' && r.width >= W * 0.9 && r.height >= H * 0.8;
    } catch (e) { return false; }
  }

  // ---------- 画面 ----------
  function el(cls, tag) { var e = document.createElement(tag || 'div'); if (cls) e.className = cls; return e; }
  function build(me) {      // me.pic＝はじめに 見せる 1まい（はじめの コマ・控えめは さいごの コマ）
    var t = me.t, w = WARM[t], b = me.k[0], ov = el('y' + t + (me.calm ? ' calm' : '')); ov.id = 'ymOv';
    ov.setAttribute('role', 'status'); ov.setAttribute('data-sb', SB[t][b]);
    var bg = el('ybg'), bt = el('yb t'), bb = el('yb b'), st = el('yst'), hd = el('yh'), tp = el('ytp'), sr = el('ysr');
    bg.appendChild(w.bg[b].cloneNode(false)); bt.appendChild(w.st[b].cloneNode(false)); bb.appendChild(w.st[b].cloneNode(false));
    me.pic.className = 'yp'; st.appendChild(me.pic);      // ほどいて ある 絵を そのまま（写しだと もう一度 ほどく まで 何も 見えない）
    hd.style.background = 'linear-gradient(180deg,' + SB[t][b] + ',' + SB[t][b] + '00)';
    tp.innerHTML = '<span>タップで飛ばす</span>'; sr.textContent = NAME[me.k];
    [bg, st, bt, bb, hd, tp, sr].forEach(function (e) { ov.appendChild(e); });
    me.ov = ov; me.el = { bt: bt, bb: bb, st: st };
    ov.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); end(); });
    ov.addEventListener('touchmove', function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false });
    document.body.appendChild(ov); layout(); window.addEventListener('resize', layout);
    void ov.offsetWidth; ov.classList.add('in');
    later(me, function () { ov.classList.add('tip'); }, 600);
  }
  // 9:16 の 全体を まん中に（あきが ごく 少し〈2%まで：iPhone SE など〉なら 画面 いっぱいに）。上下の あき＝鏡の 帯・左右の あき（よこ長の 画面）＝はしの 色の 絵
  function layout() {
    var me = cur; if (!me || !me.ov) return;
    var W = me.ov.clientWidth, H = me.ov.clientHeight; if (!(W > 0 && H > 0)) return;
    var a = Math.min(W, H * 9 / 16), b = Math.max(W, H * 9 / 16), w = b - a < b * 0.04 ? b : a, h = w * 16 / 9, x = (W - w) / 2, y = (H - h) / 2, m = w * MIR / 1080;
    var box = function (e, l, t, ww, hh) { var s = e.style; s.left = l + 'px'; s.top = t + 'px'; s.width = ww + 'px'; s.height = hh + 'px'; };
    box(me.el.st, x, y, w, h); box(me.el.bt, x, y - m, w, 2 * m); box(me.el.bb, x, y + h - m, w, 2 * m);
    me.el.bt.style.display = me.el.bb.style.display = y > 0.5 ? '' : 'none';
    LAY = { W: W, H: H, w: w, h: h, x: x, y: y };
  }
  function later(me, fn, ms) { var i = setTimeout(function () { if (cur === me) fn(); }, ms); me.tm.push(i); return i; }
  function toastWatch(me) {
    var t = document.getElementById('toast'); if (!t || !window.MutationObserver) return;
    if (!t.hidden) me.toast = t.textContent;      // いま 出て いる もの（読み取りの すぐ あと）も
    me.mo = new MutationObserver(function () { if (!t.hidden && t.textContent) me.toast = t.textContent; });
    me.mo.observe(t, { attributes: true, attributeFilter: ['hidden'], childList: true, characterData: true, subtree: true });
  }

  // ---------- 流れ ----------
  // 判定が 分かった：kubun（J.c.kubun）の 動画を 流す。opt.land＝消える 直前（まだ 画面が かくれて いる 間）に よぶ・opt.t＝絵（テスト版の ためし）
  //   返すのは おわったら おわる 約束（出したら true・出さなかったら false：オフ・ほかの 画面を 開いて いる・絵が 読めない）
  function play(kubun, opt) {
    opt = opt || {}; var k = KEY[kubun], t = opt.t || theme();
    if (!on() || !k || document.hidden || covered()) return Promise.resolve(false);
    if (cur) drop(cur);
    css();
    var w = warm(t), me = cur = { phase: 'load', t: t, k: k, calm: calm(), tm: [], ov: null, el: null, land: typeof opt.land === 'function' ? opt.land : null, toast: '', mo: null, src: null };
    var done = new Promise(function (ok) { me.ok = ok; });
    toastWatch(me);
    me.pic = me.calm ? img(f(t, '_' + k + '.webp')) : w.first[k[0]];
    if (!me.calm) { var v = video(); v.src = f(t, '_' + k + '.mp4'); try { v.load(); } catch (e) { /* なし */ } }      // 絵を ほどく 間に 動画も 読みはじめる
    decoded(me.pic).then(function (good) {
      if (cur !== me) return;
      if (!good) { drop(me); return; }
      build(me);
      if (me.calm) { me.phase = 'still'; ring(me, HIT[t] - 0.15); later(me, end, T.STILL + 200); return; }
      open(me);
    });
    return done;
  }
  function open(me) {      // はじめの 1まいが 出た → すぐ 動画を 動かす
    me.phase = 'open'; var v = video(); v.className = 'yv'; me.el.st.insertBefore(v, me.pic);      // 動画は 1まいの 下（動きだしたら 1まいを どける）
    var bad = function () { if (cur === me && (me.phase === 'open' || me.phase === 'film') && !me.over) last(me); };
    if (v.error) { bad(); return; }
    v.onerror = bad;
    v.onplaying = function () { if (cur === me && me.phase === 'open') film(me, v); };
    v.onended = function () { if (cur !== me || me.phase !== 'film') return; me.over = 1; later(me, end, T.HOLD); };
    later(me, function () {
      if (me.phase !== 'open') return;
      try { var p = v.play(); if (p && p.catch) p.catch(bad); } catch (e) { bad(); }
      later(me, function () { if (me.phase === 'open') bad(); }, T.WAKE);
    }, T.IN);
  }
  function film(me, v) {      // 動きだした：はじめの 1まいを どける（同じ 絵なので つなぎ目は 見えない）・音
    me.phase = 'film'; ring(me, Math.max(0, v.currentTime || 0));
    // どけるのは 動画の コマが 本当に 画面に 出て から（iPhone は playing の 知らせの ほうが 少し 早い ことが ある）。遅くても 0.16秒
    var show = function () { if (cur === me && me.ov) me.ov.classList.add('run'); };
    if (v.requestVideoFrameCallback) { try { v.requestVideoFrameCallback(show); } catch (e) { show(); } later(me, show, 160); } else show();
    // 止まったら（1.2秒 進まない）さいごの 1まいに
    var lastT = v.currentTime, since = Date.now();
    var chk = function () {
      if (me.phase !== 'film' || me.over) return;
      if (v.currentTime !== lastT) { lastT = v.currentTime; since = Date.now(); }
      else if (Date.now() - since > T.STALL) { if (v.currentTime > DUR - 0.25) { me.over = 1; end(); } else last(me); return; }
      later(me, chk, 200);
    };
    later(me, chk, 200);
  }
  // さいごの 1まい（動画が 動かない・止まった）
  function last(me) {
    if (!me.ov || me.phase === 'still' || me.phase === 'out') return;
    var was = me.phase; me.phase = 'still';
    if (V) { try { V.pause(); } catch (e) { /* なし */ } }
    var im = img(f(me.t, '_' + me.k + '.webp')); im.className = 'ylast'; me.el.st.appendChild(im);
    decoded(im).then(function (ok) {
      if (cur !== me || me.phase !== 'still') return;
      if (!ok) { end(); return; }
      void im.offsetWidth; me.ov.classList.add('last'); if (was !== 'film') ring(me, HIT[me.t] - 0.15);
      later(me, end, T.STILL);
    });
  }
  // 音（動画の from 秒の 所から）
  function ring(me, from) {
    var c = ctx(); if (!c) return; var t0 = Date.now();
    sound(me.t).then(function (b) {
      if (!b || cur !== me || me.phase === 'out' || document.hidden) return;
      var off = from + (Date.now() - t0) / 1000; if (off >= b.duration) return;
      try { var s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.connect(g); g.connect(c.destination); s.start(0, off); me.src = { s: s, g: g, c: c }; } catch (e) { /* なし */ }
    });
  }
  function mute(me, sec) {
    var x = me.src; if (!x) return; me.src = null;
    try { var n = x.c.currentTime; x.g.gain.cancelScheduledValues(n); x.g.gain.setValueAtTime(x.g.gain.value, n); x.g.gain.linearRampToValueAtTime(0, n + sec); x.s.stop(n + sec + 0.02); } catch (e) { try { x.s.stop(); } catch (e2) { /* なし */ } }
  }
  // おわり（さいごまで・タップ・アプリが うしろへ）：判定の カードを 出して から ふわっと 消える
  function end() {
    var me = cur; if (!me || me.phase === 'out') return;
    if (me.land) { try { me.land(); } catch (e) { /* なし */ } }
    me.shown = true;
    if (!me.ov) { drop(me); return; }
    me.phase = 'out'; me.tm.forEach(clearTimeout); me.tm = [];
    me.ov.setAttribute('data-sb', ''); me.ov.classList.add('out'); me.ov.classList.remove('tip');
    mute(me, 0.25);
    setTimeout(function () { if (cur === me) drop(me); }, T.OUT);
  }
  function drop(me) {
    me.tm.forEach(clearTimeout); me.tm = []; mute(me, 0.05);
    if (me.mo) { me.mo.disconnect(); me.mo = null; }
    window.removeEventListener('resize', layout);
    if (V) { V.onerror = V.onplaying = V.onended = null; park(); }
    if (me.ov) me.ov.remove();
    if (cur === me) cur = null;
    if (me.ok) { var ok = me.ok; me.ok = null; ok(!!me.shown); }
    // かくれて いた 間に 出た 下の お知らせを 出し直す
    var t = me.toast && document.getElementById('toast');
    if (t) { t.textContent = me.toast; t.hidden = false; clearTimeout(t._tm); t._tm = setTimeout(function () { t.hidden = true; }, 3200); }
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden && cur) end(); });      // アプリが うしろへ：そこで おわる（音も 止める）

  window.TengelYomi = {
    press: press, prep: prep, play: play, skip: end, theme: theme, on: on, covered: covered, busy: function () { return !!cur; },
    preview: function (kubun, t) { return play(kubun, { t: t }); },      // テスト版の「判定の演出を試す」（t＝'01'／'02'）
    state: function () { return cur ? { phase: cur.phase, t: cur.t, k: cur.k, lay: LAY, film: V && V.currentTime, src: V && V.getAttribute('src'), snd: !!cur.src } : null; }, T: T, KEY: KEY, CUTE: Object.keys(CUTE), SB: SB
  };
})();
