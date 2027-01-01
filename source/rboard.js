// ===== 結果ボード（App Store版・第4.329版・まさちゃん 2026/12/31 23:18「結果ボードを変える！…元々あるやつと入れ替えて！」・TENGER_Results_01-36_Checked.zip）=====
//   画面 いっぱいの まさちゃんの 絵（35枚 × 銅・銀・金・虹・ハズレ）に、見出しと 券種ごとの 結果を 重ねる。前の 版の 飾り（bcx.js：絵の ボード 11こ・ボードを持つ馬）と 入れかえた。
//   どの ボードが あるか・解放の しかた・値段は points.js の BOARD_ITEMS、選んだ もの・解放は points_ui.js の board（この ファイルは 出す 所と 設定 ›「結果ボード」の 画面）。
//   ・色：的中は 続けて 当たった 数（まさちゃん 2027/1/1 01:25「結果ボードは、連続的中で色が変わるようにして！銅は1回目、銀は2回目、金は3回目、虹色は4回目 ハズレはハズレ」）：
//     1回目 銅・2回目 銀・3回目 金・4回目から 先は ずっと 虹。ハズレたら 次は また 銅。数え方は points_ui.js の boardResult（結果を 決めた 1レースに 1回・どれか 1つの 券種が 当たれば 的中）。
//     単勝5連勝の 的中は 5つ 続けて 当てた ので 虹（src.html の w5Fx。上の 数には 入れない）
//   ・出す 時：その 演出の ボード（.hb）が 出る 時（時刻は 今までの まま）に、絵ごと ふわっと 出す。出おわったら うしろの 演出（舞台 .fxs）は 止めて かくす（.rbcover）
//   ・音：もらった 当たり／ハズレの 音を、ボードが 出た 時に 1回。演出の 音は そこで すっと 消す（fx.js の soft）。効果音 オフ・消音スイッチでは 鳴らさない
//   ・歯車時計だけ チェーンが 動く（無音の 4秒の くり返しの 動画を、動く 所だけ 重ねる）。視差効果を減らす・控えめ・的中エフェクト オフ では 動かさない
//   ・的中エフェクト オフ ＝ 動きも 音も なしで 絵だけ。視差効果を減らす・控えめ ＝ ふわっと だけ（大きさは 変えない）
//   ・絵が 読めない（素材なしの CI）・8秒 たっても 読めない ときは、今までどおり 壁紙の ボードで 出す
//   絵の 中の 場所は もらった BoardLayout.json（1080×2340）を 390×845 に した もの。「閉じる」は 絵の きまりの 場所（低い 画面では 上へ）・的中なら 右に「シェア」。
//   素材（rb_*）は kisekae/rb_art.py が 作り、build_ios.py が Resources/ に 入れる（リポジトリには 入れない）。window.__RB＝{ art（素材が ある）, mv（チェーンの 四角）, sb（時計・電池の 帯の 色） }
(function () {
  'use strict';
  if (!window.__NATIVE) return;
  const PT = window.TengelPoints, R = window.__RB || {};
  if (!PT || !PT.BOARD_ITEMS || !PT.boardItem) return;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const WL = () => (window.TengelWallet && window.TengelWallet.on ? window.TengelWallet : null);
  const FX = () => window.TengelFx || null;
  const ITEMS = PT.BOARD_ITEMS, BY = id => PT.boardItem(id);
  const pts = n => Math.round(+n || 0).toLocaleString('ja-JP') + 'P';
  function toast(m, ms) { const t = $('#toast'); if (!t) return; t.textContent = m; t.hidden = false; clearTimeout(t._tm); t._tm = setTimeout(() => { t.hidden = true; }, ms || 3000); }

  // ---------- 素材 ----------
  const BW = 390, BH = 845, Q = 1080 / BW;                 // 絵（1080×2340）を 画面の 点に した 大きさ
  const MV = R.mv || [64, 232, 968, 480];                   // 歯車時計の チェーンが 動く 所（1080×2340 の 中：kisekae/rb_art.py の MV）
  const S = {                                               // 素材の 名前（テストでは 差しかえる）
    on: !!R.art,
    img: (id, v) => `rb_${id}_${v}.webp`, thumb: (id, m) => `rb_${id}_t${m ? 'm' : ''}.webp`, snd: (id, k) => `rb_${id}_${k}.mp3`,
    mov: (id, v) => (id === 'gear' ? `rb_gear_${v}.mp4` : ''), mask: () => 'rb_gear_mk.webp',
    sb: (id, v) => { const x = R.sb && R.sb[id]; return (x && x['csgrm'.indexOf(v)]) || '#101828'; }
  };
  // 色（c 銅・s 銀・g 金・r 虹・m ハズレ）：n＝続けて 当たった 数（この レースも 入れる）。演出の 種類（デカ的中 など）では かわらない
  const vOf = (kind, n) => (kind === 'miss' ? 'm' : 'csgr'[Math.max(1, Math.min(4, Math.floor(+n) || 1)) - 1]);
  const run = () => { const w = WL(); try { return Math.max(0, +w.board.info().streak || 0); } catch (e) { return 0; } };      // いま 続けて 当たって いる 数
  const VAR = [['c', '銅', '1回目'], ['s', '銀', '2回目'], ['g', '金', '3回目'], ['r', '虹', '4回目〜'], ['m', 'ハズレ', '']];   // 見本の ボタン（色・名前・続けて 当たった 数）

  // ---------- 音（もらった 当たり／ハズレの 音：fx.js と 同じ 出口） ----------
  const A = { buf: {}, live: [], n: 0 };
  function ctx() { try { const F = FX(); return F && F.audio ? F.audio() : null; } catch (e) { return null; } }
  function sndLoad(id, k) {
    const c = ctx(), u = S.on ? S.snd(id, k) : ''; if (!c || !u) return Promise.resolve(null);
    if (!A.buf[u]) {
      const ks = Object.keys(A.buf); if (ks.length > 5) delete A.buf[ks[0]];
      A.buf[u] = fetch(u).then(r => (r.ok ? r.arrayBuffer() : null)).then(b => (b ? new Promise(ok => { try { const q = c.decodeAudioData(b, ok, () => ok(null)); if (q && q.catch) q.catch(() => ok(null)); } catch (e) { ok(null); } }) : null)).catch(() => null)
        .then(b => { if (!b) delete A.buf[u]; return b; });
    }
    return A.buf[u];
  }
  function hush() {
    A.n++; const l = A.live; A.live = [];
    l.forEach(x => { try { const n = x.c.currentTime; x.g.gain.cancelScheduledValues(n); x.g.gain.setValueAtTime(x.g.gain.value, n); x.g.gain.linearRampToValueAtTime(0, n + .04); x.s.stop(n + .06); } catch (e) { try { x.s.stop(); } catch (y) { /* もう 止まって いる */ } } });
  }
  // 1回 鳴らす。1.5秒より おくれて 読めた ときは 鳴らさない（絵と ずれる）
  function ring(id, k) {
    hush(); const c = ctx(); if (!c) return false;
    const me = A.n, t0 = Date.now();
    sndLoad(id, k).then(b => {
      if (!b || me !== A.n || document.hidden || Date.now() - t0 > 1500) return;
      try {
        const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = 1.25; s.connect(g);
        let out = g;                                        // 大きい 所が われない ように（ほかの 効果音と 大きさを そろえる）
        if (c.createDynamicsCompressor) { const m = c.createDynamicsCompressor(); m.threshold.value = -3; m.knee.value = 0; m.ratio.value = 20; m.attack.value = .001; m.release.value = .08; g.connect(m); out = m; }
        out.connect(c.destination); s.start(0);
        const x = { s: s, g: g, c: c, id: id, k: k }; A.live.push(x); s.onended = () => { A.live = A.live.filter(y => y !== x); };
      } catch (e) { /* 音なし */ }
    });
    return true;
  }

  // ---------- 絵を 先に 読む ----------
  let W = [];                                               // [{ u, im }]：つぎに 出しそうな 絵（3まい まで）
  function warmImg(u) {
    let x = W.find(q => q.u === u); if (x) return x.im;
    const im = new Image(); im.decoding = 'async'; im.src = u; x = { u: u, im: im }; W.push(x); while (W.length > 3) W.shift();
    return im;
  }
  function take(u) { const x = W.find(q => q.u === u); if (x) { W = W.filter(q => q !== x); if (!x.im.parentNode) return x.im; } const im = new Image(); im.decoding = 'async'; im.src = u; return im; }
  // 読めたか（true／false）。ほどき おわって から 返す（出した 時に 白く ならない）
  function loaded(im) {
    const dec = () => (im.decode ? im.decode().then(() => true, () => im.naturalWidth > 0) : Promise.resolve(im.naturalWidth > 0));
    if (im.complete) return im.naturalWidth ? dec() : Promise.resolve(false);
    return new Promise(ok => { im.addEventListener('load', () => dec().then(ok), { once: true }); im.addEventListener('error', () => ok(false), { once: true }); });
  }
  const active = k => { const w = WL(); try { return (w && w.board && w.board.active(k === 'miss' ? 'miss' : 'hit')) || ''; } catch (e) { return ''; } };
  // 「結果を保存」を 押した とき：まだ 的中か ハズレか わからない → ハズレの 絵と 的中（当たったら 出る 色）の 絵・両方の 音
  function prime() { if (!S.on) return; ['miss', 'hit'].forEach(k => { const id = active(k); if (!id) return; warmImg(S.img(id, vOf(k, run() + 1))); sndLoad(id, k === 'miss' ? 'x' : 'h'); }); }
  // 演出が 決まった とき（fx.js の open）：その 色の 絵。n＝続けて 当たった 数（わからない ときは いまの 数）
  function warm(kind, n) { if (!S.on) return; const id = active(kind); if (!id) return; warmImg(S.img(id, vOf(kind, n == null ? run() : n))); sndLoad(id, kind === 'miss' ? 'x' : 'h'); }

  // ---------- 見た目 ----------
  const F1 = '"BIZ UDPGothic",sans-serif', F2 = '"Dela Gothic One","BIZ UDPGothic",sans-serif';
  const RAIN = '#FF5A7A,#FFB347,#FFE45C,#6EE07A,#4CC3FF,#8C7CFF,#FF7AD9,#FF5A7A';
  const PILL = 'display:inline-flex;align-items:center;justify-content:center;flex:none;box-sizing:border-box;height:1.87em;border-radius:99em;font-size:1em;font-weight:700;line-height:1;letter-spacing:.02em;white-space:nowrap;margin:0;min-width:0';
  const CSS = [
    '#fxOv .rbl{position:absolute;inset:0;z-index:70;overflow:hidden;box-sizing:border-box;padding:var(--sat,0px) 0 var(--sab,0px);background:#05070F;color:#FFFFFF;opacity:0;visibility:hidden;text-align:left;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}',
    `#fxOv .rbl,#fxOv .rbl *{font-family:${F1};letter-spacing:normal;text-indent:0;text-transform:none;font-style:normal}`,
    '#fxOv .rbl.on{opacity:1;visibility:visible;animation:rbIn .55s cubic-bezier(.2,.8,.3,1) both}#fxOv .rbl.on.big{animation-name:rbInB}#fxOv .rbl.on.st{animation:rbFd .4s linear both}#fxOv .rbl.on.q,#fxOv .rbl.on.end{animation:none}',
    '@keyframes rbIn{0%{opacity:0;transform:scale(1.045)}100%{opacity:1;transform:none}}@keyframes rbFd{0%{opacity:0}100%{opacity:1}}',
    '@keyframes rbInB{0%{opacity:0;transform:scale(1.07);filter:brightness(1.7)}55%{opacity:1;filter:brightness(1.2)}100%{opacity:1;transform:none;filter:none}}',
    '@media (prefers-reduced-motion:reduce){#fxOv .rbl.on{animation:rbFd .4s linear both}#fxOv .rbl.on.q,#fxOv .rbl.on.end{animation:none}}',
    // 出て いる 間：壁紙の ボードは 見せない・出おわったら 舞台ごと 止めて かくす
    '#fxOv .fxs.rbon .hb>*,#fxOv .fxs.rbon .close,#fxOv .fxs.rbon .fxshare{visibility:hidden!important}#fxOv .fxs.rbcover{display:none!important}',
    `#fxOv .rbl .rbw{position:absolute;left:0;top:0;width:${BW}px;height:${BH}px;transform-origin:0 0}`,
    '#fxOv .rbl .rbbg{position:absolute;left:0;top:0;width:100%;height:100%;max-width:none;display:block;margin:0;border:0;pointer-events:none;-webkit-user-drag:none}#fxOv .rbl .rbbg.nx{animation:rbFd .24s linear both}',
    `#fxOv .rbl .rbmv{position:absolute;left:${(MV[0] / Q).toFixed(3)}px;top:${(MV[1] / Q).toFixed(3)}px;width:${(MV[2] / Q).toFixed(3)}px;height:${(MV[3] / Q).toFixed(3)}px;max-width:none;object-fit:fill;display:block;margin:0;border:0;opacity:0;transition:opacity .3s linear;pointer-events:none}`,
    '#fxOv .rbl .rbmv.on{opacity:1}#fxOv.fxshot .rbl .rbmv{display:none}',
    // 紺の 板（165,768〜929,1345）の 中：見出し・小見出し・帯・行
    '#fxOv .rbl .rbp{position:absolute;left:59.6px;top:277.3px;width:276px;height:208.4px;pointer-events:none}',
    `#fxOv .rbl .rbh{position:absolute;margin:0;padding:0;white-space:nowrap;line-height:1.08;letter-spacing:1px;font-weight:400;font-size:31px;color:transparent;-webkit-text-fill-color:transparent;-webkit-background-clip:text;background-clip:text}#fxOv .rbl .rbh,#fxOv .rbl .rbh *{font-family:${F2}}`,
    '#fxOv .rbl .v-c .rbh{background-image:linear-gradient(180deg,#FFF3E8 0%,#FFCFA8 26%,#F2914F 52%,#C55E2A 76%,#8C3C17 100%);-webkit-text-stroke:.8px #5A2008;filter:drop-shadow(0 1.6px 0 #3E1606) drop-shadow(0 0 8px rgba(242,145,79,.5))}',
    '#fxOv .rbl .v-s .rbh{background-image:linear-gradient(180deg,#FFFFFF 0%,#EEF3FB 45%,#C9D6EC 75%,#9FB2D6 100%);-webkit-text-stroke:.7px #3E4C70;filter:drop-shadow(0 1.4px 0 #1E2A48) drop-shadow(0 0 8px rgba(170,192,240,.6))}',
    '#fxOv .rbl .v-g .rbh{background-image:linear-gradient(180deg,#FFFCEB 0%,#FFE98A 26%,#FFCB3D 50%,#EE9F1E 74%,#C9780F 100%);-webkit-text-stroke:.8px #7A3E00;filter:drop-shadow(0 1.6px 0 #5A2E00) drop-shadow(0 0 9px rgba(255,196,70,.6))}',
    `#fxOv .rbl .v-r .rbh{background-image:linear-gradient(180deg,rgba(255,255,255,.6) 0%,rgba(255,255,255,0) 46%),linear-gradient(90deg,${RAIN});-webkit-text-stroke:.7px #3A2A6A;filter:drop-shadow(0 1.4px 0 #221848) drop-shadow(0 0 8px rgba(255,255,255,.45))}`,
    '#fxOv .rbl .v-m .rbh{background-image:linear-gradient(180deg,#FFFFFF 0%,#E8EEFA 50%,#B9C8E6 100%);-webkit-text-stroke:.6px #33456E;filter:drop-shadow(0 1.4px 0 #16213E) drop-shadow(0 0 7px rgba(150,178,235,.55))}',
    '#fxOv .rbl .rbh .bx3{margin-left:-.18em;letter-spacing:-.42em}#fxOv .rbl .rbh .bz{letter-spacing:0}#fxOv .rbl .rbh .bzx{margin-right:-.35em}#fxOv .rbl .rbh.x1{letter-spacing:0}#fxOv .rbl .rbh.x1 .bzx{margin-left:-.2em}',
    '#fxOv .rbl .rbs{position:absolute;left:0;width:100%;margin:0;padding:0;text-align:center;white-space:nowrap;font-weight:700;font-size:12.3px;line-height:1.3;color:#FFFFFF;text-shadow:0 1px 2px rgba(0,0,0,.55)}',
    // 帯（極ど的中・超神様・神様極的中：超大穴の 馬番）
    '#fxOv .rbl .rbz{position:absolute;box-sizing:border-box;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:.3em .5em;width:max-content;margin:0;padding:.24em .85em .24em .34em;border-radius:1.5em;background:rgba(10,18,48,.82);border:1px solid rgba(255,216,130,.75);font-size:11px;font-weight:700;line-height:1.2;color:#FFFFFF;white-space:nowrap}',
    `#fxOv .rbl .rbz .zg{display:inline-flex;align-items:center;gap:.45em;flex:none}#fxOv .rbl .rbz .zt{${PILL};height:1.8em;padding:0 .65em;background:linear-gradient(180deg,#FFF1B8,#F8C244);color:#3A2400}#fxOv .rbl .rbz .n{min-width:1.95em;height:1.95em;font-size:1.02em}`,
    // 券種ごとの 行
    '#fxOv .rbl .rbr{position:absolute;box-sizing:border-box;list-style:none;margin:0;padding:0;display:flex;flex-direction:column;font-size:12px;line-height:1}',
    '#fxOv .rbl .rbr>li{position:relative;box-sizing:border-box;list-style:none;margin:0;padding:0 .8em;display:flex;align-items:center;gap:.42em;overflow:hidden;white-space:nowrap;border-radius:.92em;background:rgba(40,54,100,.58);border:1px solid rgba(150,172,230,.32);box-shadow:inset 0 1px 0 rgba(255,255,255,.06);color:#FFFFFF}#fxOv .rbl .rbr>li::before,#fxOv .rbl .rbr>li::after{content:none}',
    '#fxOv .rbl .rbr>li.top{background:rgba(74,70,104,.62);border-color:rgba(255,216,130,.8)}',
    '#fxOv .rbl .rbr.fl{flex-direction:row;flex-wrap:wrap;align-content:flex-start}#fxOv .rbl .rbr.fl>li{flex:1 0 auto}#fxOv .rbl .rbr.fl.ms>li{flex:0 0 auto}',
    `#fxOv .rbl .rbr .bt{${PILL};padding:0 .95em;background:rgba(10,17,44,.88);border:1px solid rgba(172,192,240,.48);color:#FFFFFF}`,
    `#fxOv .rbl .rbr .rs{${PILL};padding:0 .9em;background:rgba(7,13,34,.92);border:1px solid rgba(160,182,232,.36);color:#FFFFFF}#fxOv .rbl .rbr .rs.hit{padding:0 .62em;background:linear-gradient(180deg,#FFEDB0,#F7C24C);border:0;color:#4A2A00}`,
    '#fxOv .rbl .rbr .bc{display:inline-flex;align-items:center;gap:.2em;flex:none;margin:0;padding:0}#fxOv .rbl .rbr .bc+.bc{margin-left:.5em}#fxOv .rbl .rbr .ar{flex:none;padding:0 .12em;font-size:1em;font-weight:700;color:#B8C8F0}#fxOv .rbl .rbr .more{flex:none;margin:0 0 0 .15em;padding:0;font-size:.92em;font-weight:700;color:#DDE6FF}',
    // 馬番（枠の 色は いつもの ボードと 同じ）・超大穴と 大穴は 虹色の ふち
    '#fxOv .rbl .n{--b:#FFFFFF;--f:#1F1F1F;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;flex:none;min-width:2.05em;height:2.05em;margin:0;padding:0 .2em;border:0;border-radius:.42em;background:var(--b);color:var(--f);font-size:1em;font-weight:700;line-height:1;box-shadow:none;animation:none}',
    '#fxOv .rbl .w1{--b:#FFFFFF;--f:#1F1F1F}#fxOv .rbl .w2{--b:#222222;--f:#FFFFFF}#fxOv .rbl .w3{--b:#E0322B;--f:#FFFFFF}#fxOv .rbl .w4{--b:#1F5FC9;--f:#FFFFFF}#fxOv .rbl .w5{--b:#F3C316;--f:#1F1F1F}#fxOv .rbl .w6{--b:#1E8E3E;--f:#FFFFFF}#fxOv .rbl .w7{--b:#F08A1C;--f:#1F1F1F}#fxOv .rbl .w8{--b:#F27BB0;--f:#1F1F1F}',
    '#fxOv .rbl .n.w2{box-shadow:inset 0 0 0 1px rgba(255,255,255,.55)}',
    `#fxOv .rbl .n.zx{min-width:2.15em;height:2.15em;border:.17em solid transparent;background:linear-gradient(var(--b),var(--b)) padding-box,conic-gradient(from 210deg,${RAIN}) border-box;box-shadow:0 0 .5em rgba(255,150,220,.55)}`,
    // 閉じる・シェア（絵の きまりの 場所：389,2052〜691,2172）
    '#fxOv .rbl .rbb{position:absolute;left:0;width:390px;height:43.4px}#fxOv .rbl.pv .rbb{display:flex;justify-content:center;gap:10px}',
    '#fxOv .rbl .rbb button{-webkit-appearance:none;appearance:none;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:6px;height:43.4px;margin:0;padding:0 16px;border-radius:99px;border:2px solid rgba(255,255,255,.92);background:rgba(6,10,24,.42);color:#FFFFFF;font-weight:700;font-size:14.5px;line-height:1;white-space:nowrap;cursor:pointer;text-shadow:0 1px 2px rgba(0,0,0,.6);-webkit-tap-highlight-color:transparent;touch-action:manipulation}',
    '#fxOv .rbl .rbb .rbc{position:absolute;left:140.5px;top:0;width:109px;padding:0}#fxOv .rbl .rbb .rbsh{position:absolute;left:259.5px;top:0;padding:0 14px 0 12px}#fxOv .rbl .rbsh svg{width:17px;height:17px;flex:none}#fxOv .rbl .rbsh.busy{opacity:.55}',
    '#fxOv.fxshot .rbl .rbb,#fxOv.fxshot .rbl .rbv,#fxOv.fxshot .rbl .rbnm{visibility:hidden!important}',
    // 見本（設定の「見る」）：上に 色の ボタンと 名前・下に 閉じると 解放／付ける
    '#fxOv .rbl.pv .rbb .rbc{position:static}#fxOv .rbl .rbb .rba{min-width:128px;border-color:#FFE7A6;background:linear-gradient(180deg,#FFE9A6,#F3B63C);color:#3A2300;text-shadow:none}#fxOv .rbl .rbb .rba[disabled]{opacity:1;border-color:rgba(255,255,255,.6);background:rgba(6,10,24,.6);color:#FFFFFF;cursor:default}#fxOv .rbl .rbb .rba.used{border-color:#BDF3CF;background:#1E8A4B;color:#FFFFFF}',
    '#fxOv .rbl .rbq{position:absolute;left:20px;width:350px;margin:0;box-sizing:border-box;padding:9px 12px;border-radius:14px;background:rgba(5,9,24,.86);border:1px solid rgba(255,231,166,.7);text-align:center;font-size:13.5px;font-weight:700;line-height:1.5;color:#FFFFFF}#fxOv .rbl .rbq small{display:block;font-size:12px;font-weight:400}',
    '#fxOv .rbl .rbv{position:absolute;left:50%;top:calc(var(--sat,0px) + 10px);transform:translateX(-50%);display:flex;gap:2px;padding:4px;border-radius:99px;background:rgba(5,9,24,.72);border:1px solid rgba(255,255,255,.3)}',
    '#fxOv .rbl .rbv button{-webkit-appearance:none;appearance:none;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:56px;height:42px;margin:0;padding:0 8px;justify-content:center;border:0;border-radius:99px;background:transparent;color:#FFFFFF;font-size:13.5px;font-weight:700;line-height:1;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}#fxOv .rbl .rbv button[aria-pressed=true]{background:#FFFFFF;color:#101828}#fxOv .rbl .rbv span{display:flex;align-items:center;gap:5px}#fxOv .rbl .rbv small{font-size:10.5px;font-weight:700;line-height:1;opacity:.86}',
    `#fxOv .rbl .rbv i{width:10px;height:10px;border-radius:50%;flex:none;background:#8C9AB8}#fxOv .rbl .rbv i.c{background:#D9824A}#fxOv .rbl .rbv i.s{background:#C9D3E4}#fxOv .rbl .rbv i.g{background:#F5BE3A}#fxOv .rbl .rbv i.r{background:conic-gradient(${RAIN})}`,
    '#fxOv .rbl .rbnm{position:absolute;left:50%;top:calc(var(--sat,0px) + 67px);transform:translateX(-50%);box-sizing:border-box;max-width:92%;padding:4px 14px 5px;border-radius:99px;background:rgba(5,9,24,.72);font-size:13.5px;font-weight:700;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#FFFFFF;pointer-events:none}',
    // 見本の 間は 下の お知らせ（#toast：解放した・買えなかった など）を 絵の 上に 出す
    'html.rbpv #toast{z-index:90}',
    // 解放の お知らせ（画面の 上）
    '#bcNote{position:fixed;left:50%;top:calc(var(--sat,0px) + 10px);z-index:80;transform:translateX(-50%);max-width:92vw;padding:9px 16px 10px;border-radius:14px;background:linear-gradient(180deg,#FFF8DC,#FFE7A3);color:#4A3206;'
      + 'font:700 13.5px/1.45 "BIZ UDPGothic",sans-serif;box-shadow:0 0 0 2px #FFFFFF,0 8px 22px rgba(0,0,0,.28);pointer-events:none;animation:bcNote 4.2s ease-out both;text-align:center}',
    '#bcNote b{display:block;font-family:"Dela Gothic One","BIZ UDPGothic",sans-serif;font-weight:400;font-size:15px;color:#B0141B}',
    '@keyframes bcNote{0%{opacity:0;transform:translate(-50%,-14px)}8%{opacity:1;transform:translate(-50%,0)}86%{opacity:1}100%{opacity:0;transform:translate(-50%,-8px)}}',
    '@media (prefers-reduced-motion:reduce){#bcNote{animation:bcNoteC 4.2s linear both}}@keyframes bcNoteC{0%{opacity:0}6%{opacity:1}90%{opacity:1}100%{opacity:0}}'
  ].join('\n');

  // ---------- 字を 置く ----------
  // fx.js の ボード（.rb）から 見出し・小見出し・帯・行を 読む（字は fx.js が 作った もの その まま）
  function read(root) {
    const g = s => $(s, root), h = g('.bh'), s = g('.bsub'), z = g('.zrib'), u = g('.brows');
    return { title: h ? h.innerHTML : '', text: h ? h.textContent : '', sub: s ? s.textContent : '', rib: z ? z.innerHTML : '',
      rows: u ? Array.from(u.children).map(li => ({ c: ['top', 'no'].filter(c => li.classList.contains(c)).join(' '), h: li.innerHTML })) : [] };
  }
  function plateHTML(p, v) {
    return `<div class="rbp v-${v}"><div class="rbh${/[^！]！$/.test(p.text) ? ' x1' : ''}">${p.title}</div><div class="rbs">${esc(p.sub)}</div>${p.rib ? `<div class="rbz">${p.rib}</div>` : ''}<ul class="rbr">${p.rows.map(r => `<li${r.c ? ` class="${r.c}"` : ''}>${r.h}</li>`).join('')}</ul></div>`;
  }
  // 板の 中（276×208.4）の 置き方：［見出しの 字・上・小見出しの 字・上・行の 上］。n＝ふつう（もらった 見本と 同じ）・m＝4行から・z＝帯が ある とき
  const HEAD = { n: [31, 15, 12.3, 57.4, 88.9], m: [27, 11.5, 11.6, 44, 62.5], z: [26, 11.5, 11, 41.5, 78] };
  const PW = 276, RX = 10.1, RW = 258.2, RB = 202.3, ZY = 57;
  const px = v => v.toFixed(2) + 'px';
  function lay(me) {
    const p = $('.rbp', me.el); if (!p || !p.isConnected) return;
    const h = $('.rbh', p), s = $('.rbs', p), z = $('.rbz', p), u = $('.rbr', p), li = Array.from(u.children), H = HEAD[z ? 'z' : li.length > 3 ? 'm' : 'n'];
    let fs = H[0]; h.style.fontSize = px(fs); let w = h.offsetWidth;
    if (w > 252) { fs = fs * 252 / w; h.style.fontSize = px(fs); w = h.offsetWidth; }
    h.style.left = px((PW - w) / 2); h.style.top = px(H[1] + (H[0] - fs) * .54);
    s.style.fontSize = px(H[2]); s.style.top = px(H[3]);
    let top = H[4];
    if (z) {      // 帯：1行に 入る まで 小さく（8.6 まで）・それでも 入らない ときは 2行
      z.style.maxWidth = ''; z.style.fontSize = '11px'; let zw = z.offsetWidth;
      if (zw > 262) { z.style.fontSize = px(Math.max(8.6, 11 * 262 / zw)); zw = z.offsetWidth; if (zw > 264) { z.style.maxWidth = '262px'; zw = z.offsetWidth; } }
      z.style.left = px((PW - zw) / 2); z.style.top = px(ZY); top = ZY + z.offsetHeight + 5.5;
    }
    rows(u, li, top);
  }
  function rows(u, li, top) {
    const n = li.length, H = RB - top; if (!n) return;
    const reset = () => { u.classList.remove('fl', 'ms'); u.style.cssText = `left:${RX}px;top:${top.toFixed(2)}px;width:${RW}px`; li.forEach(x => { x.style.cssText = ''; }); };
    reset();
    // 1行に 1つ：3行までは 見本と 同じ 形。4行からは 行の 高さを つめて、字が いちばん 大きく なる 形
    const cap = n === 1 ? 13.4 : n === 2 ? 12.8 : 12;
    let b = null;
    (n <= 3 ? [[2.8, .483]] : [[2.8, .483], [2.5, .4], [2.28, .32], [2.1, .26]]).forEach(o => { const f = Math.min(cap, H / (n * o[0] + (n - 1) * o[1])); if (!b || f > b.f + .12) b = { f: f, h: o[0], g: o[1] }; });
    // 券種が 多くて 字が 小さすぎる とき（9 より 下）は 1行に いくつか ならべる
    if (n > 3 && b.f < 9) {
      u.classList.add('fl', 'ms'); u.style.fontSize = '10px'; u.style.width = '4000px';
      const w = li.map(x => x.offsetWidth / 10 + .06), GX = .42, GY = .36, RH = 2.24; let q = 0;
      for (let f = 12; f > b.f; f -= .1) {
        const inner = RW / f; if (w.some(v => v > inner)) continue;
        let line = 1, x = 0; w.forEach(v => { if (x && x + GX + v > inner) { line++; x = v; } else x += (x ? GX : 0) + v; });
        if ((line * RH + (line - 1) * GY) * f <= H) { q = f; b.line = line; break; }
      }
      reset();
      if (q >= b.f * 1.08) {
        const put = f => { u.style.fontSize = px(f); u.style.gap = px(GY * f) + ' ' + px(GX * f); li.forEach(x => { x.style.height = px(RH * f); }); };
        u.classList.add('fl'); put(q); for (let i = 0; i < 12 && u.offsetHeight > H + .5; i++) { q *= .975; put(q); }      // 小さい 字は はばが 計算と すこし ちがう → 1段 ふえて 板から 出る ときは 入る まで 小さく
        u.style.top = px(top + Math.max(0, H - u.offsetHeight) / 2); return;
      }
    }
    u.style.fontSize = px(b.f); u.style.gap = px(b.g * b.f); u.style.top = px(top + Math.max(0, H - (n * b.h + (n - 1) * b.g) * b.f) / 2);
    li.forEach(x => {
      x.style.height = px(b.h * b.f);
      const a = x.firstElementChild, z = x.lastElementChild; if (!a || !z) return;      // 組番が 多くて 右に はみ出す 行は、その 行の 字だけ 小さく
      const need = z.offsetLeft + z.offsetWidth - a.offsetLeft, room = x.clientWidth - 2 * a.offsetLeft;
      if (need > room + .5) x.style.fontSize = px(b.f * Math.max(.5, room / need));
    });
  }
  // 絵の 大きさ：画面を うめる（はみ出す 上下は 上 35%・下 65% で 切る）。横長の 画面では 上下を 22% より 多く 切らない
  function place(me) {
    const W0 = me.ov.clientWidth || innerWidth, H0 = me.ov.clientHeight || innerHeight, cs = getComputedStyle(me.el), sb = parseFloat(cs.paddingBottom) || 0;
    const c = Math.min(Math.max(W0 / BW, H0 / BH), H0 / (BH * .78)), ox = (W0 - BW * c) / 2, ex = BH * c - H0, oy = ex > 0 ? -ex * .35 : -ex / 2;
    me.w.style.transform = `translate(${ox.toFixed(2)}px,${oy.toFixed(2)}px) scale(${c.toFixed(5)})`;
    const y = Math.min(741, (H0 - Math.max(sb, 8) - 6 - oy) / c - 43.4);      // 閉じる：絵の きまりの 場所。画面の 下に 入る ときは 上へ
    me.b.style.top = px(y); me.geo = { c: c, ox: ox, oy: oy, w: W0, h: H0, y: y };
    const q = $('.rbq', me.el); if (q) q.style.top = px(y - 12 - q.offsetHeight);
  }

  // ---------- 出す ----------
  const BIG = { big: 1, fz: 1, nd: 1, sd: 1, pc: 1, sgd: 1, spg: 1, gk: 1 };
  const HELP = /^fx[a-z]*H$/;   // 待って いる 間 かくす だけの アニメーション（fxfxH など）：ボードの 登場では ない
  const SHARE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5v11M7.5 8 12 3.5 16.5 8M5.5 12.5v7h13v-7" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  let L = null;                                             // いま 出して いる もの
  function css() { if ($('#rbCss')) return; const st = document.createElement('style'); st.id = 'rbCss'; st.textContent = CSS + '\n' + UI_CSS; document.head.appendChild(st); }
  function drop() {
    hush(); const me = L; L = null; if (!me) return;
    clearTimeout(me.t1); clearTimeout(me.t2);
    if (me.mv) { try { me.mv.pause(); me.mv.removeAttribute('src'); me.mv.load(); } catch (e) { /* なし */ } }
    if (me.el.parentNode) me.el.parentNode.removeChild(me.el);
    try { me.ov.removeAttribute('data-sb'); } catch (e) { /* なし */ }
    me.stage.classList.remove('rbon', 'rbcover'); document.documentElement.classList.remove('rbpv');
  }
  // その 演出の ボード（.hb）が 出はじめた 時に go。知らせが こない とき（もう おわって いる・動きが ない）は、見えて いて 動いて いなければ
  function whenBoard(hb, now, go) {
    let done = false; const fire = () => { if (done) return; done = true; go(); };
    if (now) { fire(); return; }
    hb.addEventListener('animationstart', e => { if (e.target === hb && !HELP.test(e.animationName)) fire(); });
    const poll = () => {
      if (done || !hb.isConnected) return;
      const an = hb.getAnimations ? hb.getAnimations().filter(a => !HELP.test(a.animationName || '')) : [], cs = getComputedStyle(hb);
      if (cs.visibility !== 'hidden' && +cs.opacity > .9 && an.every(a => a.playState === 'finished' || a.playState === 'idle')) { fire(); return; }
      setTimeout(poll, 300);
    };
    setTimeout(poll, 120);
  }
  // stage：fx.js の 舞台（.fxs）・info：{ kind, n（続けて 当たった 数）, quiet（動きと 音 なし）, calm, item（見本の ボード）, v（見本の 色）, pv（見本）, share（シェアの ボタンを 出す）, back（絵が 読めなくて 壁紙の ボードに もどした） }。出す ときは id を 返す
  function decorate(stage, info) {
    drop();
    try {
      info = info || {};
      const hb = stage && $('.hb', stage), rb = hb && $('.rb', hb), ov = stage && stage.parentNode, kind = info.kind || 'hit';
      const id = info.item || active(kind), it = BY(id);
      if (!S.on || !it || !rb || !ov || $('.ov.mem', stage)) return null;
      css();
      const v = info.v || vOf(kind, info.n == null ? run() : info.n), el = document.createElement('div');
      el.className = 'rbl' + (BIG[kind] ? ' big' : '') + (info.pv ? ' pv' : '') + (info.quiet ? ' q' : info.calm ? ' st' : '');
      el.dataset.rb = id; el.dataset.v = v;
      el.innerHTML = `<div class="rbw">${plateHTML(read(rb), v)}<div class="rbb"></div></div>` + (info.pv
        ? `<div class="rbv" role="group" aria-label="ボードの色">${VAR.map(x => `<button type="button" data-rbv="${x[0]}" aria-pressed="${x[0] === v}"><span><i class="${x[0]}" aria-hidden="true"></i>${x[1]}</span>${x[2] ? `<small>${x[2]}</small>` : ''}</button>`).join('')}</div><div class="rbnm">${esc(it.name)}</div>` : '');
      const me = L = { id: id, it: it, kind: kind, v: v, info: info, stage: stage, ov: ov, el: el, w: $('.rbw', el), b: $('.rbb', el), mv: null, on: false, ask: false };
      me.bg = take(S.img(id, v)); me.bg.className = 'rbbg'; me.bg.alt = ''; me.bg.setAttribute('aria-hidden', 'true'); me.bg.draggable = false;
      me.w.insertBefore(me.bg, me.w.firstChild);
      btns(me); stage.classList.add('rbon'); ov.appendChild(el); if (info.pv) { el.addEventListener('click', e => pvClick(me, e)); document.documentElement.classList.add('rbpv'); }
      place(me); lay(me); motion(me);
      const again = () => { if (L === me) lay(me); };
      try { if (document.fonts) { if (document.fonts.load) document.fonts.load('400 31px "Dela Gothic One"', '的中').then(again, () => {}); if (document.fonts.ready) document.fonts.ready.then(again); } } catch (e) { /* なし */ }
      let ok = false, time = false;
      const back = () => { if (L !== me || me.on) return; drop(); if (info.back) info.back(); };
      const go = () => { if (ok && time && L === me && !me.on) show(me); };
      loaded(me.bg).then(r => { if (!r) { back(); return; } ok = true; go(); });
      whenBoard(hb, info.quiet || info.pv, () => { time = true; go(); if (!me.on) me.t1 = setTimeout(back, 8000); });
      return id;
    } catch (e) { drop(); return null; }
  }
  function show(me) {
    me.on = true; clearTimeout(me.t1);
    const q = me.info.quiet, F = FX(), k = me.kind === 'miss' ? 'x' : 'h';
    me.el.classList.add('on'); me.ov.setAttribute('data-sb', S.sb(me.id, me.v));
    if (!q) {
      if (!me.info.pv && F && F.soft && ctx()) F.soft(me.kind === 'hit' || me.kind === 'big' ? .35 : .6);      // 演出の 音は すっと 消して、ボードの 音へ
      ring(me.id, k);
      if (me.mv) me.play();
    }
    const cover = () => { if (L !== me || me.end) return; me.end = true; me.el.classList.add('end'); me.stage.classList.add('rbcover'); };
    if (q) cover(); else { me.el.addEventListener('animationend', e => { if (e.target === me.el) cover(); }); me.t2 = setTimeout(cover, 1200); }
  }
  // 歯車時計の チェーン
  function motion(me) {
    if (me.mv) { try { me.mv.pause(); me.mv.remove(); } catch (e) { /* なし */ } me.mv = null; }
    const u = S.mov(me.id, me.v); if (!u || me.info.quiet || me.info.calm) return;
    const m = document.createElement('video'), mk = `url("${S.mask()}") center/100% 100% no-repeat`;
    m.className = 'rbmv'; m.muted = true; m.defaultMuted = true; m.playsInline = true; m.loop = true; m.preload = 'auto'; m.setAttribute('muted', ''); m.setAttribute('playsinline', ''); m.setAttribute('webkit-playsinline', ''); m.setAttribute('aria-hidden', 'true');
    m.style.webkitMask = mk; m.style.mask = mk;
    m.addEventListener('playing', () => { if (me.mv === m) m.classList.add('on'); });
    m.addEventListener('error', () => { if (me.mv === m) { me.mv = null; m.remove(); } });
    m.src = u; me.mv = m; me.w.insertBefore(m, $('.rbp', me.w));
    me.play = () => { try { const p = m.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* 止まった 絵の まま */ } };
  }
  // 撮る ところ（画面の 点）：絵の 見えて いる ところ ぜんぶ
  function rect() { const g = L && L.on && L.geo; if (!g) return null; const x = Math.max(0, g.ox), y = Math.max(0, g.oy); return { x: x, y: y, w: Math.min(g.w, g.ox + BW * g.c) - x, h: Math.min(g.h, g.oy + BH * g.c) - y }; }

  // ---------- 見本（設定の「見る」：fx.js の preview → 上の decorate（pv）） ----------
  // 見本の レース：9R・14頭。的中（馬単 6→2 と ワイド 2-6）か ハズレ。色は 上の ボタン（続けて 当たった 数）
  function sample(k) {
    const row = (t, c, n) => ({ t: t, state: c && k !== 'miss' ? '的中' : '不的中', hits: c && k !== 'miss' ? [c] : [], n: n });
    return { r: 9, n: 14, ranks: { 2: 2, 6: 1, 10: 3 }, rows: [row('3連単', null, 18), row('馬単', [6, 2], 9), row('ワイド', [2, 6], 6)] };
  }
  function see(id, v) {
    const F = FX(), it = BY(id); if (!F || !F.preview || !it) return null;
    if (!S.on) { toast('この作り方には結果ボードの絵が入っていないよ', 3000); return null; }
    const c = (VAR.find(x => x[0] === v) || VAR[2])[0], k = c === 'm' ? 'miss' : 'hit';
    try { F.prime(true); } catch (e) { /* 音なし */ }
    F.preview(sample(k), k, { item: id, v: c });
    return k;
  }
  function swap(me, v) {
    const F = FX(), k = v === 'm' ? 'miss' : 'hit'; if (!VAR.some(y => y[0] === v) || !F || !F.board) return;
    me.v = v; me.kind = k; me.ask = false; me.el.dataset.v = v;
    $$('.rbv button', me.el).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.rbv === v)));
    const im = take(S.img(me.id, v));
    loaded(im).then(ok => {
      if (!ok || L !== me || me.v !== v) return;
      const old = me.bg, box = document.createElement('div'); im.className = 'rbbg nx'; im.alt = ''; im.setAttribute('aria-hidden', 'true'); im.draggable = false;
      old.insertAdjacentElement('afterend', im); me.bg = im; setTimeout(() => old.remove(), 300);
      box.innerHTML = F.board(sample(k), k); const p = $('.rbp', me.w); p.insertAdjacentHTML('afterend', plateHTML(read(box), v)); p.remove();
      me.ov.setAttribute('data-sb', S.sb(me.id, v)); lay(me); motion(me); if (me.mv) me.play(); btns(me); place(me);
      ring(me.id, v === 'm' ? 'x' : 'h');
    });
  }
  // 下の ボタン：ふつうは 閉じる（＋シェア）・見本は 閉じると 解放／付ける
  function btns(me) {
    const c = '<button class="rbc" type="button" data-fx="close">閉じる</button>', q0 = $('.rbq', me.w); if (q0) q0.remove();
    if (!me.info.pv) { me.b.innerHTML = c + (me.info.share ? `<button class="rbsh" type="button" data-fx="share" aria-label="結果をシェア">${SHARE}シェア</button>` : ''); return; }
    const a = act(me.id);
    if (me.ask && a.k === 'pt') {
      me.b.insertAdjacentHTML('beforebegin', `<p class="rbq">${esc(pts(a.price))}を使って解放する？<small>今 ${esc(pts(have()))}${a.ok ? '' : `・あと${esc(pts(a.price - have()))}足りないよ`}</small></p>`);
      me.b.innerHTML = `<button class="rbc" type="button" data-rbp="no">やめる</button><button class="rba" type="button" data-rbp="${a.ok ? 'yes' : 'shop'}">${a.ok ? '解放する' : 'ポイントを買う'}</button>`; return;
    }
    me.b.innerHTML = c + `<button class="rba${a.used ? ' used' : ''}" type="button" data-rbp="act"${a.off ? ' disabled' : ''}>${esc(a.t)}</button>`;
  }
  async function pvClick(me, e) {
    const b = e.target.closest && e.target.closest('[data-rbv],[data-rbp]'); if (!b || L !== me) return;
    e.stopPropagation();
    if (b.dataset.rbv) { if (b.dataset.rbv !== me.v) swap(me, b.dataset.rbv); else ring(me.id, me.v === 'm' ? 'x' : 'h'); return; }
    const w = WL(), a = act(me.id), what = b.dataset.rbp, again = () => { if (L === me) { btns(me); place(me); } };
    if (!w || me.busy) return;
    if (what === 'no') { me.ask = false; again(); return; }
    if (what === 'shop') { try { FX().close(); } catch (x) { /* なし */ } if (w.openPoints) w.openPoints(); return; }
    if (what === 'act' && a.k === 'pt') { me.ask = true; again(); return; }
    me.busy = true; b.disabled = true;
    try { if (what === 'yes') { me.ask = false; await openBoard(me.id); } else if (a.k === 'buy') await w.board.buy(b); else if (a.k === 'ultra') await w.ultra.buy(b); else await use(me.id); } finally { me.busy = false; again(); }
  }

  // ---------- 解放・付ける ----------
  const have = () => { const w = WL(); return w ? (typeof w.avail === 'function' ? w.avail() : w.total()) : 0; };
  // 付ける 所（両方・的中だけ・ハズレだけ）。覚えて おく（この 端末 だけ）
  const WH = [['both', '両方'], ['hit', '的中だけ'], ['miss', 'ハズレだけ']], WKEY = 'tengel.rbwhere';
  let where = 'both'; try { const x = localStorage.getItem(WKEY); if (WH.some(y => y[0] === x)) where = x; } catch (e) { /* なし */ }
  // その ボードの いまの 状態：k＝use（付けられる・used＝付けて いる）・pt（ポイントで 解放）・left（結果ボードカスタムの つづき）・buy（結果ボードカスタムを 買う）・ultra（ウルトラパックを 買う）・band（帯の 壁紙と 一緒）
  //   t＝見本の 下の ボタンの 字・off＝押せない・lock＝カードの 札
  function act(id, inf) {
    const w = WL(), i = inf || (w && w.board ? w.board.info() : null), it = i ? i.list.find(x => x.id === id) : null;
    if (!it) return { k: 'none', t: '—', off: true, lock: '' };
    if (it.has) {
      const h = i.selHit === id, m = i.selMiss === id, used = where === 'both' ? h && m : where === 'hit' ? h : m;
      return { k: 'use', used: used, any: h || m, t: used ? '✓ 付けている' : '付ける', tag: h && m ? '的中とハズレで使用中' : h ? '的中で使用中' : m ? 'ハズレで使用中' : '', lock: '' };
    }
    if (it.how === 'pack') return i.owned ? { k: 'left', t: `あと${Math.max(0, it.need - i.reads)}レースで解放`, off: true, lock: `あと${Math.max(0, it.need - i.reads)}レース` } : { k: 'buy', t: `${w.board.price()}で買う`, lock: '買うと解放' };
    if (it.how === 'band') return { k: 'band', t: '帯の壁紙と一緒に解放', off: true, lock: '帯と一緒' };
    if (it.how === 'ultra' && !i.ultra) return { k: 'ultra', t: `${w.ultra ? w.ultra.price() : ''}で買う`, lock: pts(it.price), price: it.price };
    return { k: 'pt', t: `${pts(it.price)}で解放`, lock: pts(it.price), price: it.price, ok: have() >= it.price };
  }
  const NAMEOF = { both: '的中とハズレ', hit: '的中', miss: 'ハズレ' };
  async function use(id) {      // 付ける（もう 付けて いる ときは 外す）
    const w = WL(), it = BY(id), a = act(id); if (!w || !w.board || !it || a.k !== 'use') return false;
    const ok = await w.board.select(a.used ? 'none' : id, where);
    if (ok) toast(a.used ? `${NAMEOF[where]}のボードをいつもの形に戻したよ` : `${NAMEOF[where]}のときに「${it.name}」を使うよ`, 3000);
    return ok;
  }
  async function openBoard(id) {      // ポイントで 解放して、的中と ハズレの 両方に 付ける（points_ui.js の boardBuy）
    const w = WL(), it = BY(id); if (!w || !w.board || !it) return false;
    let ok = false; try { ok = await w.board.unlock(id); } catch (e) { ok = false; }
    toast(ok ? `✅ 結果ボード「${it.name}」を解放して、付けたよ（残り ${pts(w.total())}）` : `Pが足りないよ（${pts(it.price)}いる・今 ${pts(have())}）`, 4200);
    if (ok) { const c = $(`#setBoard .rbt[data-rb="${id}"]`), v = $('#v-set'); if (c && v && !v.hidden && !$('#fxOv') && FX() && FX().unlock) FX().unlock(c, { text: '解放！' }); }
    return ok;
  }

  // ---------- 設定 › 結果ボード ----------
  const UI_CSS = [
    '#setBoard .rbslots{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}',
    '#setBoard .rbslot{display:grid;grid-template-columns:46px minmax(0,1fr);gap:8px;align-items:center;min-height:112px;padding:7px 8px 7px 7px;border:1.5px solid var(--line);border-radius:12px;background:var(--surface-2);box-sizing:border-box}',
    '#setBoard .rbslot .rbim{width:46px;height:98px;border-radius:7px}#setBoard .rbslot .rbno{font-size:10px;padding:3px}',
    '#setBoard .rbslx{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0}#setBoard .rbk{padding:0 8px;border-radius:99px;font-size:11.5px;font-weight:700;line-height:20px;white-space:nowrap;color:#FFFFFF;background:#C8202B}#setBoard .rbk.miss{background:#3F57A8}',
    '#setBoard .rbslx b{font-size:12.5px;font-weight:700;line-height:1.35;overflow-wrap:anywhere}#setBoard .rbslx b.no{font-weight:400;color:var(--muted)}#setBoard .rbslx .btn{min-height:28px;padding:3px 11px;font-size:12px}',
    '#setBoard .rbwh{display:flex;align-items:center;gap:8px;margin:10px 0 0;font-size:12.5px;font-weight:700}#setBoard .rbwh .seg{flex:1;min-width:0}#setBoard .rbwh .seg button{padding:8px 2px;font-size:12.5px}',
    '#setBoard .rbg{margin-top:16px}#setBoard .rbgh{display:flex;align-items:center;gap:8px;margin:0 0 8px;font-size:13.5px;font-weight:700}#setBoard .rbgh::after{content:"";flex:1;height:1px;background:var(--line)}#setBoard .rbgh small{font-size:11.5px;font-weight:400;color:var(--muted)}',
    '#setBoard .rbbx{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 10px;align-items:center;margin:0 0 8px;padding:10px 12px;border:1.5px solid var(--primary);border-radius:12px;background:var(--surface)}#setBoard .rbbx.on{grid-template-columns:minmax(0,1fr)}',
    '#setBoard .rbbx b{display:block;font-size:14px;line-height:1.35}#setBoard .rbbx small{display:block;margin-top:2px;font-size:11.5px;line-height:1.45;color:var(--muted)}#setBoard .rbbx .btn{min-height:38px;padding:6px 12px;font-size:13px}#setBoard .rbbx p{grid-column:1 / -1;margin:0;font-size:11.5px;line-height:1.5;color:var(--muted)}',
    '#setBoard .rbbx .bd{grid-column:1 / -1;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;padding:8px 10px;border:1.5px dashed var(--primary);border-radius:10px;background:var(--surface-2)}',
    '#setBoard .rbbar{height:7px;border-radius:99px;background:var(--surface-2);border:1px solid var(--line);overflow:hidden}#setBoard .rbbar i{display:block;height:100%;background:var(--primary)}',
    '#setBoard .rbcar{display:flex;gap:9px;margin:0 -16px;padding:2px 16px 8px;overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none;scroll-padding:0 16px}#setBoard .rbcar::-webkit-scrollbar{display:none}',
    '#setBoard .rbt{flex:none;display:flex;flex-direction:column;gap:4px;width:116px;padding:5px 5px 7px;border:1.5px solid var(--line);border-radius:13px;background:var(--surface-2);box-sizing:border-box}#setBoard .rbt.on{border-color:var(--ok);box-shadow:0 0 0 1.5px var(--ok)}',
    '#setBoard .rbim{position:relative;display:block;box-sizing:border-box;width:100%;height:225px;margin:0;padding:0;border:0;border-radius:9px;overflow:hidden;background:linear-gradient(180deg,#1E2650,#2E2A5A);color:#FFE9A8;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '#setBoard .rbim img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;display:block;-webkit-user-drag:none}#setBoard .rbim .rbno{position:absolute;inset:0;display:none;align-items:center;justify-content:center;padding:8px;font-size:13px;font-weight:700;line-height:1.4;text-align:center}#setBoard .rbim.bad img{display:none}#setBoard .rbim.bad .rbno,#setBoard .rbim.none .rbno{display:flex}#setBoard .rbim.none{background:var(--surface);color:var(--muted);border:1.5px dashed var(--line);cursor:default}',
    '#setBoard .rbsee{position:absolute;left:50%;bottom:7px;transform:translateX(-50%);padding:4px 11px;border-radius:99px;background:rgba(5,9,24,.74);color:#FFFFFF;font-size:11.5px;font-weight:700;line-height:1.3;white-space:nowrap}#setBoard .rblk{position:absolute;left:0;right:0;top:0;padding:4px 4px;background:rgba(5,9,24,.74);color:#FFFFFF;font-size:11.5px;font-weight:700;font-style:normal;line-height:1.35;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#setBoard .rblk.use{background:var(--ok);color:#FFFFFF}',
    '#setBoard .rbtn{display:block;font-size:12.5px;font-weight:700;line-height:1.35;overflow-wrap:anywhere}#setBoard .rbtw{display:block;font-size:11px;line-height:1.35;color:var(--muted)}#setBoard .rbt .btn{width:100%;min-height:36px;margin-top:auto;padding:5px 3px;font-size:13px;box-sizing:border-box}#setBoard .rbt .btn[aria-pressed=true]{background:var(--ok);border-color:var(--ok);color:#FFFFFF}',
    '#setBoard .rbask{margin:2px 0 6px;padding:10px 12px;border:1.5px solid var(--primary);border-radius:12px;background:var(--surface);font-size:13px;font-weight:700;line-height:1.5}#setBoard .rbask small{display:block;font-size:12px;font-weight:400;color:var(--muted)}#setBoard .rbask .row{margin-top:8px;gap:8px}#setBoard .rbask .btn{flex:1 1 auto;min-height:38px;padding:6px 10px;font-size:13px}'
  ].join('\n');
  const GR = [['ultra', 'ウルトラパックの結果ボード'], ['pack', '結果ボードカスタム'], ['pt', 'ポイントで解放する結果ボード'], ['band', '帯の結果ボード']];
  let ask = '', dirty = false;                              // ask＝解放の 確認を 出して いる ボード
  const vis = () => { const v = $('#v-set'); return !!v && !v.hidden; };
  function wallName(id) { try { const t = (window.TengelKisekae.list() || []).find(x => x.id === id); return t ? t.name : ''; } catch (e) { return ''; } }
  // m＝ハズレの 絵（第4.331版・まさちゃん 2027/1/1 11:41「的中のとき、とハズレのとき、が表示が全部的中の時になってるよ！」：「ハズレのとき」の 絵も 金の 的中の 絵だった）
  const pic = (id, name, more, m) => `<img src="${esc(S.thumb(id, m))}" alt="" loading="lazy" decoding="async" draggable="false"><span class="rbno">${esc(name)}</span>${more || ''}`;
  function slotHTML(k, i) {
    const it = i ? i.list.find(x => x.id === (k === 'miss' ? i.selMiss : i.selHit) && x.has) : null, lab = k === 'miss' ? 'ハズレのとき' : '的中のとき';
    return `<div class="rbslot" data-slot="${k}">` + (it ? `<button class="rbim" type="button" data-rbact="see" data-id="${it.id}" data-v="${k === 'miss' ? 'm' : 'g'}" aria-label="${esc(it.name)}を見る">${pic(it.id, it.name, '', k === 'miss')}</button>` : '<span class="rbim none" aria-hidden="true"><span class="rbno">いつもの</span></span>')
      + `<div class="rbslx"><span class="rbk ${k}">${lab}</span>` + (it ? `<b>${esc(it.name)}</b><button class="btn ghost" type="button" data-rbact="off" data-slot="${k}">外す</button>` : '<b class="no">いつものボード（壁紙に合わせた形）</b>') + '</div></div>';
  }
  function boxHTML(g, i, w) {
    if (g === 'pack') {
      const n = PT.BOARD_PACK.length, ev = PT.BOARD.steps[0][1];
      if (!i.owned) return `<div class="rbbx"><div><b>結果ボード${n}枚のセット</b><small>買い切り（1回買えばずっと）・ポイントでは解放できないよ</small></div><button class="btn primary" type="button" data-rbact="buy">${esc(w.board.price())}で買う</button>`
        + (w.bundle && w.bundle.offer() ? `<div class="bd"><div><b>お得パック</b><small>壁紙パックと結果ボードカスタムの2つがセット。別々に買うよりお得だよ</small></div><button class="btn primary" type="button" data-rbact="bundle">${esc(w.bundle.price())}で買う</button></div>` : '')
        + `<p>買った後に読み込んだレース${ev}つごとに、左から順に1枚ずつ使えるよ（${ev * n}レースで全部）。読み直し（0P）と単勝5連勝の読み込みは数えないよ。</p></div>`;
      const x = i.next, nx = x && x.item;
      return `<div class="rbbx on"><div><b>解放 ${i.n}/${n}</b><small>${nx ? `次の「${esc(nx.name)}」まであと${x.left}レース（読み込み ${i.reads}レース）` : `${n}枚全部解放したよ！`}</small></div><div class="rbbar" aria-hidden="true"><i style="width:${Math.round(i.n / n * 100)}%"></i></div></div>`;
    }
    if (g === 'ultra') return i.ultra ? '' : `<div class="rbbx"><div><b>ウルトラパックの壁紙とおそろい</b><small>ウルトラパックを持っていると、ポイントで1つずつ解放できるよ</small></div><button class="btn primary" type="button" data-rbact="ultra">${esc(w.ultra ? w.ultra.price() : '')}で買う</button></div>`;
    return g === 'band' ? `<p class="hint" style="margin:0 0 8px">帯の壁紙をミッションで受け取ると、おそろいのボードも一緒に使えるようになるよ。</p>` : '';
  }
  function cardHTML(it, i) {
    const a = act(it.id, i), wn = wallName(it.id), ms = where === 'miss', dv = ms ? ' data-v="m"' : '',      // 付ける所が「ハズレだけ」の ときは ハズレの 絵で 選ぶ
      lab = a.tag || (a.lock ? '🔒 ' + a.lock : '');
    const b = a.k === 'use' ? `<button class="btn${a.used ? '' : ' primary'}" type="button" data-rbact="use" data-id="${it.id}" aria-pressed="${a.used}">${a.used ? '✓ 付けている' : '付ける'}</button>`
      : a.k === 'pt' ? `<button class="btn" type="button" data-rbact="ask" data-id="${it.id}" aria-expanded="${ask === it.id}">解放する</button>` : `<button class="btn ghost" type="button" data-rbact="see" data-id="${it.id}"${dv}>見る</button>`;
    return `<div class="rbt${a.any ? ' on' : ''}" data-rb="${it.id}" role="group" aria-label="${esc(it.name)}${a.tag ? `（${a.tag}）` : a.lock ? `（${a.lock}）` : ''}"><button class="rbim" type="button" data-rbact="see" data-id="${it.id}"${dv} aria-label="${esc(it.name)}を見る">${pic(it.id, it.name, (lab ? `<i class="rblk${a.tag ? ' use' : ''}">${esc(lab)}</i>` : '') + '<span class="rbsee" aria-hidden="true">▶ 見る</span>', ms)}</button>`
      + `<span class="rbtn">${esc(it.name)}</span>${wn ? `<span class="rbtw">おそろいの壁紙：${esc(wn)}</span>` : ''}${b}</div>`;
  }
  function askHTML(g, i) {
    const it = ask && i.list.find(x => x.id === ask); if (!it || it.how !== g) return '';
    const a = act(ask, i); if (a.k !== 'pt') return '';
    return `<div class="rbask" role="group" aria-label="解放の確認">「${esc(it.name)}」を${esc(pts(a.price))}で解放する？<small>今 ${esc(pts(have()))}${a.ok ? '' : `・あと${esc(pts(a.price - have()))}足りないよ`}</small><div class="row">`
      + (a.ok ? `<button class="btn primary" type="button" data-rbact="open" data-id="${it.id}">解放する</button>` : '<button class="btn primary" type="button" data-gopt="points">ポイントを買う</button>') + '<button class="btn ghost" type="button" data-rbact="no">やめる</button></div></div>';
  }
  function card() {
    const set = $('#v-set'); if (!set) return;
    const after = $('#setKisekae'); let c = $('#setBoard');
    if (!c) {
      css(); c = document.createElement('div'); c.className = 'card setsec'; c.id = 'setBoard'; c.style.marginBottom = 'var(--gap)';
      c.innerHTML = '<h2>結果ボード</h2><div class="rbbody"></div>'; c.addEventListener('click', onClick);
    }
    if (after && after.nextElementSibling !== c) after.insertAdjacentElement('afterend', c); else if (!after && !c.parentNode) set.appendChild(c);
    paint();
  }
  function paint() {
    const box = $('#setBoard .rbbody'), w = WL(); if (!box) return;
    dirty = false;
    const i = w && w.board ? w.board.info() : null, pos = {}; $$('.rbcar', box).forEach(x => { pos[x.dataset.car] = x.scrollLeft; });
    if (!i) { box.innerHTML = ''; return; }
    let h = `<div class="rbslots">${slotHTML('hit', i)}${slotHTML('miss', i)}</div>`
      + `<div class="rbwh"><span id="rbWh">付ける所</span><div class="seg" role="group" aria-labelledby="rbWh">${WH.map(x => `<button type="button" data-rbact="where" data-w="${x[0]}" aria-pressed="${x[0] === where}">${x[1]}</button>`).join('')}</div></div>`;
    GR.forEach(([g, name]) => {
      const L0 = i.list.filter(x => x.how === g), n = L0.filter(x => x.has).length;
      h += `<section class="rbg" data-g="${g}"><h3 class="rbgh">${name}<small>${n}/${L0.length}</small></h3>${boxHTML(g, i, w)}<div class="rbcar" data-car="${g}">${L0.map(x => cardHTML(x, i)).join('')}</div>${askHTML(g, i)}</section>`;
    });
    h += '<p class="ptnote" style="margin-top:12px">的中のときは、続けて当たった数でボードの色が変わるよ：1回目＝<b>銅</b>・2回目＝<b>銀</b>・3回目＝<b>金</b>・4回目から先＝<b>虹</b>。ハズレのときは専用の絵で、次の的中はまた銅から。<br>'
      + `${i.streak > 0 ? `今は${i.streak}回続けて的中しているよ。` : ''}次に当たると<b>${VAR['csgr'.indexOf(vOf('hit', i.streak + 1))][1]}</b>のボードだよ。<br>`
      + 'どの壁紙とも組み合わせて使えるよ。「見る」で、解放する前に絵と音を試せるよ。<br>アプリを消すと、結果ボードカスタムの解放の進み具合は0に戻るよ（買ったことは「購入を復元」で戻せるよ）。</p>';
    box.innerHTML = h;
    $$('.rbcar', box).forEach(x => { if (pos[x.dataset.car]) x.scrollLeft = pos[x.dataset.car]; });
  }
  const later = () => { if (!$('#setBoard')) return; if (vis()) paint(); else dirty = true; };      // 設定タブを 見て いない ときは 書き直さない（開いた ときに 書く）
  let busy = false;
  async function onClick(e) {
    const a = e.target.closest('[data-rbact]'), w = WL(); if (!a || !w || !w.board) return;
    e.stopPropagation();
    const id = a.dataset.id, what = a.dataset.rbact;
    if (what === 'see') { see(id, a.dataset.v); return; }
    if (what === 'where') { where = a.dataset.w; try { localStorage.setItem(WKEY, where); } catch (x) { /* なし */ } paint(); return; }
    if (what === 'ask') { ask = ask === id ? '' : id; paint(); const q = $('#setBoard .rbask'); if (q) q.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    if (what === 'no') { ask = ''; paint(); return; }
    if (busy) return; busy = true;
    try {
      if (what === 'buy') await w.board.buy(a);
      else if (what === 'bundle') { if (w.bundle) await w.bundle.buy(a); }
      else if (what === 'ultra') { if (w.ultra) await w.ultra.buy(a); }
      else if (what === 'off') { if (await w.board.select('none', a.dataset.slot)) toast(`${NAMEOF[a.dataset.slot]}のボードをいつもの形に戻したよ`, 3000); }
      else if (what === 'use') await use(id);
      else if (what === 'open') { a.disabled = true; ask = ''; await openBoard(id); }
    } finally { busy = false; paint(); }
  }

  // ---------- お知らせ ----------
  // 解放の お知らせ（読み込みの あと：画面の 上に 4秒）
  function note(html) {
    css(); const old = $('#bcNote'); if (old) old.remove();
    const n = document.createElement('div'); n.id = 'bcNote'; n.setAttribute('role', 'status'); n.innerHTML = html; document.body.appendChild(n);
    // 第4.168版：壁紙パックの お知らせ（#ksNote：同じ 所に 出る）が 出て いる ときは その 下に（字が 重ならない）
    try { const o = document.getElementById('ksNote'); if (o && o.offsetHeight) n.style.top = (o.offsetTop + o.offsetHeight + 8) + 'px'; } catch (e) { /* なし */ }
    setTimeout(() => { if (n.parentNode) n.remove(); }, 4300);
  }
  document.addEventListener('tengel:board', e => {
    const d = e.detail || {}, it = BY(d.item); later();
    if (d.phase !== 'unlock' || !it) return;
    note(`<b>🎉 結果ボード「${esc(it.name)}」が解放！</b>${d.many > 1 ? `${d.many}枚解放したよ。` : ''}設定の「結果ボード」で付けられるよ`);
    const c = $(`#setBoard .rbt[data-rb="${it.id}"]`); if (c && vis() && FX() && FX().unlock) FX().unlock(c, { text: '解放！' });
  });
  document.addEventListener('error', e => { const t = e.target; if (t && t.tagName === 'IMG' && t.parentNode && t.parentNode.classList && t.parentNode.classList.contains('rbim')) t.parentNode.classList.add('bad'); }, true);      // 小さな 絵が 読めない（素材なしの CI）→ 名前だけ
  document.addEventListener('tengel:wallet', later);
  document.addEventListener('tengel:fx', e => { const p = e.detail && e.detail.phase; if (p === 'close' || p === 'memory') drop(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(); if (L && L.mv) { try { L.mv.pause(); } catch (e) { /* なし */ } } } else if (L && L.on && L.mv) L.play(); });
  window.addEventListener('pagehide', hush);
  window.addEventListener('resize', () => { if (L) { place(L); lay(L); } });
  document.addEventListener('tengel:tab', e => { if (e.detail !== 'set') return; card(); const w = WL(); if (w && w.board) w.board.products().then(later).catch(() => {}); });
  setTimeout(card, 60);

  window.TengelBoard = {
    on: true, items: () => ITEMS.slice(), decorate: decorate, see: see, paint: paint, prime: prime, warm: warm, rect: rect, vOf: vOf,
    now: () => (L ? { id: L.id, v: L.v, kind: L.kind, on: L.on, end: !!L.end, pv: !!L.info.pv, geo: L.geo, mv: !!L.mv } : null),      // テスト 用：いま 出して いる もの
    _S: S, _A: A, _warm: () => W.map(x => x.u), _dirty: () => dirty, _lay: () => { if (L) lay(L); }
  };
  css();
})();
