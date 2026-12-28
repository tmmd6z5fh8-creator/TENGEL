// トレーニングセンターの 当たりの 演出（App Store版）：ルーレット（ノーマル・幻の馬・神様馬の 3つの 絵）・壁紙チケット・ポイント特化ゾーン（第4.165版：下の zone）
//   h3d/roulette2.html・ticket.html と 同じ 絵と 動き（390×614 の 座標で 描いて キャンバスの 大きさに 合わせる）
//   ・うしろは いまの フィールド（下の キャンバスが そのまま 見える：少し 暗く）
//   ・「タップ」で レバーを たたく（ルーレット）・扉が 開く（チケット）：押すまで 待つ（30秒 たったら 自動）
//   ・GET の あとは タップか 3秒で とじる → Promise が とける
//   ・ちかちか しない（光は ゆっくり 1回・回る 速さは 2回／秒 未満）。プチュン（下）は 的中の 演出と 同じ 部品：明るく なって 暗く なるのは 1回 だけ
//   ・第4.159版（まさちゃん 2026/11/12 10:37・11:56「プチュンは、極ど的中と超プレミアム神様的中で使用してたプチュンの演出入れてね！プチュンしたらすぐに扉が落ちてくる演出にして！」）：
//     プチュン＝極ど的中の 押した 瞬間と 同じ 部品（白く 光る → 青い 画面 → 青白い 横一本の 線 → 点に ちぢんで 真っ暗。的中の 演出の 束 window.__FX の 中の <div class="pc">）を 舞台に 重ねる（pcOpen）。
//     チケット：PUSH を 押した 瞬間に プチュン → 真っ暗に なったら すぐ 扉が 落ちて くる（ticket の o.puchun）／
//     ルーレット：止まった あと「安い 方＝デカ的中と 同じ 音」「高い 方＝プチュン → 真っ暗に なったら すぐ ポイント」。音は 的中の 演出の もの（sfx_big.m4a・sfx_sdp4.m4a〈第4.251版：X 青い稲妻〉：アプリの 同じ フォルダ）を 小さめに
//   ・第4.159版（まさちゃん 11/12 13:27「ルーレット高い方が当たった時に、プチュンしてまたルーレットの画面に戻ると変だから、光輝きながら獲得ポイントを表示するようにして！一枚目がテロップの画像！」
//     ・13:30「ドーン！！みたいな音と一緒にテロップ出して！」）：高い 方は プチュンの あと ルーレットに もどらない ＝ 暗い 舞台に 金の 光と テロップ「大量ポイント」（下の drawBig）・音は ドーン！！（tc_se_doon.m4a）
//   ・第4.171版（まさちゃん 2026/11/14 16:18「④トレーニングセンターの神様馬、幻の馬ルーレットで高い方が当選し、プチュンした後は、リアルな爆発と一緒に獲得ポイントの表示するようにして！」）：
//     高い 方は プチュンで 真っ暗に なった 瞬間に 爆発（下の BOOM：動画 tc_rt_boom.mp4・音 tc_se_boom.m4a）→ 0.6秒 あとに ドーン！！と テロップ「大量ポイント」が 火の 手前に 飛びこむ
//   ・第4.175版（まさちゃん 2026/11/15 13:56）：激馬熱馬（1/299999・40000P）の 演出（下の geki：赤と 金の 新しい プチュン → 真っ暗 → 天国の 動画〈3D の 40000P〉→ テデーンと「40000P獲得」）
const TCFX = (() => {
  const W = 390, H = 614, TAU = Math.PI * 2;
  const AP = p => (typeof window.TC_ASSET === 'function' ? window.TC_ASSET(p) : p);
  const SANS = '"Hiragino Sans", "BIZ UDPGothic", "Noto Sans CJK JP", sans-serif', SERIF = '"Hiragino Mincho ProN", "Noto Serif CJK JP", serif';
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const smoother = x => { x = clamp(x, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };
  const backOut = x => { x = clamp(x, 0, 1); const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const easeOut = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  const mod = (x, m) => ((x % m) + m) % m;
  function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  const IMC = {};
  // 第4.287版：読んだ 絵は 先に ほどいて おく（decode：大きな 扉の 絵 1086×1448 を はじめて 描く 瞬間に 画面が 止まらない）
  const img = s => IMC[s] || (IMC[s] = new Promise(ok => { const i = new Image(); i.decoding = 'async'; i.onload = () => { if (i.decode) i.decode().then(() => ok(i), () => ok(i)); else ok(i); }; i.onerror = () => ok(null); i.src = AP(s); }));
  // 第4.287版（まさちゃん 2026/12/14 17:43「射的抽選で虹色の馬バレして、バトルコイン増幅チケット出る時、画面カクカクしても重くなってる、他にも無いかも含めて確認して改善して！」）：
  //   ・SPR：毎コマ 同じ 形の 光・ぼかし・影・字は 1回 だけ 小さな キャンバスに 描いて おいて、毎コマ それを 貼る（前は 毎コマ グラデーションを 100こ 近く 作り、影を ぼかし、字を 書いて いた）
  //   ・COVER：演出の 絵が 舞台を すっかり おおって いる（扉・真っ暗・動画）＝ 下の フィールドを 描かなくて よい（tc_app.js の frame が 見る：TCFX.covers()）
  const SPR = new Map(), SPRMAX = 12e6; let SPRPX = 0;      // 画面の 点 1200万（約 48MB）まで
  function spr(key, w, h, paint) {
    let c = SPR.get(key);
    if (c) { SPR.delete(key); SPR.set(key, c); return c; }      // 最近 使った 順に ならべる
    c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
    const q = c.getContext('2d'), g0 = g; g = q;      // poly・label は いまの g に 描く
    try { paint(q, c.width, c.height); } finally { g = g0; }
    SPR.set(key, c); SPRPX += c.width * c.height;
    for (const [k2, c2] of SPR) {      // 多すぎたら 長く 使って いない ものから すてる（大きさが かわった とき など）
      if ((SPR.size <= 48 && SPRPX <= SPRMAX) || k2 === key) break;
      SPR.delete(k2); SPRPX -= c2.width * c2.height; c2.width = c2.height = 0;
    }
    return c;
  }
  // やわらかい 光の 丸（まん中 1 → stops → ふち 0）。色は rgb の 字。描く ときの 濃さは globalAlpha
  function glowDot(rgb, stops, rgb1) {
    return spr('dot|' + rgb + '|' + (rgb1 || '') + '|' + stops.join(','), 64, 64, (q, w) => {
      const r = w / 2, gr = q.createRadialGradient(r, r, 0, r, r, r);
      stops.forEach(([t, a], i) => gr.addColorStop(t, `rgba(${i === stops.length - 1 && rgb1 ? rgb1 : rgb},${a})`));
      q.fillStyle = gr; q.fillRect(0, 0, w, w);
    });
  }
  let COVER = false;
  // 第4.321版（まさちゃん 2026/12/28 13:56「トレーニングセンターの扉のフリーズ重くなるかも！演出がそうなだけ？」）：扉の 演出が 重く なる わけと 直し
  //   ・CURT：プチュンの 幕（黒・舞台 ぜんぶ）が 出て いる 数。幕の 間も 下の 牧場（3D）を 毎コマ 描いて いた ＝ 見えない 絵の ために プチュンが いちばん 重かった → covers() で 描かない
  //   ・光・札・扉の 絵は、プチュンの 間に 1コマ おきに 1つずつ 作る（tkSteps：前は 白く 光って いる 時に まとめて 作って いた）。プチュンは 1まいの 紙に 描く（pcPaint：前は 部品 564こ を 動かして いた）・下ごしらえは トレーニングセンターの 読み込みの 幕の うしろで（idle＝pcWarm）
  //   ・扉の 絵は 舞台の 大きさの 紙に 1回 のばして、毎コマ そのまま 貼る（doorArt）。光・ほこりは 半分の 細かさの 紙に まとめて 描いて 1回 貼る（soft：どれも ぼんやりした 絵なので 見た目は 同じ・ぬる 点が 4分の1）
  //   ・見えない 所は ぬらない：扉が 舞台 ぜんぶを かくして いる 間の 消す・暗く する／真っ白の 間の 扉
  let CURT = 0;
  let g = null, PX = 1;
  function poly(pts, fill) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fillStyle = fill; g.fill(); }
  function line(x0, y0, x1, y1, col, lw) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  function label(txt, x, y, size, fill, edge, ew, font) {
    g.font = `900 ${size}px ${font || SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (edge) { g.lineJoin = 'round'; g.lineWidth = ew; g.strokeStyle = edge; g.strokeText(txt, x, y); }
    g.fillStyle = fill; g.fillText(txt, x, y);
  }
  // 第4.287版：毎コマ 同じ 字（名前・説明・数・「タップ」）は ふちどりごと 1回 描いた 絵を 貼る（今の 拡大に 合わせた 細かさ：2 の 1/4乗 きざみ）。
  //   はじめて 見た 字は そのまま 書く（数が 回って かわって いく 間は 絵を 作らない ＝ 作りつづけて 重く ならない）。fill は 色の 字 だけ（グラデーションは 不可）
  const LSEEN = new Set();
  function labelS(txt, x, y, size, fill, edge, ew, font) {
    const m = g.getTransform(), sc = Math.hypot(m.a, m.b);
    if (!(sc > 0.01)) return;
    const rs = Math.max(PX * 0.5, Math.pow(2, Math.ceil(Math.log2(sc) * 4 - 1e-6) / 4)), key = ['lbl', txt, size, fill, edge || '', edge ? ew : 0, font || '', Math.round(rs * 1000)].join('|');
    let w = 0, h = 0;
    if (!SPR.has(key)) {
      if (!LSEEN.has(key)) { if (LSEEN.size > 400) LSEEN.clear(); LSEEN.add(key); label(txt, x, y, size, fill, edge, ew, font); return; }
      g.font = `900 ${size}px ${font || SANS}`; w = g.measureText(txt).width + (edge ? ew : 0) + 8; h = size * 1.7 + (edge ? ew : 0) + 8;
    }
    const c = spr(key, w * rs, h * rs, q => { q.scale(rs, rs); q.translate(w / 2, h / 2); label(txt, 0, 0, size, fill, edge, ew, font); });
    if (!c.lw) { c.lw = w; c.lh = h; }
    g.drawImage(c, x - c.lw / 2, y - c.lh / 2, c.lw, c.lh);
  }
  // 1コマずつ 描いて、おわったら とける（タップを 待つ）
  function play(cv, o, draw, sound) {
    return new Promise(done => {
      const q = cv.getContext('2d'); const st = { t0: performance.now(), tap: null, end: null, closeAt: null, last: 0 };
      const now = () => (performance.now() - st.t0) / 1000;
      const onTap = e => { if (e) { e.preventDefault(); e.stopPropagation(); } st.tapReq = true; };
      cv.classList.add('on'); cv.addEventListener('pointerdown', onTap);
      let raf = 0;
      const fr = () => {
        const u = now();
        if (st.tapReq) { st.tapReq = false; if (st.tap == null && u > (o.tapMin || 0.8)) st.tap = u; else if (st.end != null && u > st.end + 0.6 && st.closeAt == null) st.closeAt = u; }
        if (st.tap == null && u > 30) st.tap = u;                       // 30秒 たったら 自動
        if (st.end != null && st.closeAt == null && u > st.end + 3.0) st.closeAt = u;
        const fade = st.closeAt != null ? 1 - sm((u - st.closeAt) / 0.5) : 1;
        PX = cv.width / W; g = q; g.setTransform(1, 0, 0, 1, 0, 0); if (!(st.opq && fade >= 1 && st.cw === cv.width)) g.clearRect(0, 0, cv.width, cv.height); g.setTransform(PX, 0, 0, PX, 0, 0);      // 第4.321版：前の コマも この コマも 舞台 ぜんぶを ぬる（opq）ときは 消さない
        g.globalAlpha = fade; const r = draw(u, st); g.globalAlpha = 1; st.opq = !!(r && r.opq); st.cw = cv.width;
        COVER = !!(r && r.cover) && fade >= 1;      // 第4.287版：舞台を すっかり おおって いる（とじる 間は 下を 見せる）
        if (sound) sound(u, st, st.last);
        st.last = u;
        if (r && r.end != null && st.end == null) st.end = r.end;
        if (st.closeAt != null && u > st.closeAt + 0.52) { COVER = false; cv.removeEventListener('pointerdown', onTap); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); cv.classList.remove('on'); done(); return; }
        raf = requestAnimationFrame(fr);
      };
      raf = requestAnimationFrame(fr);
    });
  }
  const se = (o, name, gain, lag) => { try { if (o.se) o.se(name, gain, lag); } catch (e) { /* なし */ } };
  const DIMR = { morning: 0.42, evening: 0.38, night: 0.26, abyss: 0.26, divine: 0.36 };      // うしろの フィールドを 少し 暗く

  // ================= プチュン（第4.159版）=================
  //   極ど的中（紫電）の 押した 瞬間の プチュンと 同じ 部品を そのまま 使う（まさちゃん 11/12 11:56）：kisekae/gen_fx.py の FZ_HTML ＝ <div class="pc">…（白く 光る 0〜0.2秒 → 水色の 帯 → 0.3秒 青い 画面と 白い 光・細い 電気
  //   → 0.45秒 青白い 横一本の 線 → 0.62秒 線が 点に ちぢむ → 0.8秒 真っ暗・光の 粒は 1.02秒 まで）。HTML は 的中の 演出の 束（window.__FX.reveal.sd）から とり出す・CSS は fx.js が 入れた もの（.fxs の 中 だけに 効く）。
  //     第4.321版から 部品の 場所・色・時刻だけを 読んで 1まいの 紙に 描く（すぐ 下の pcParse・pcPaint）。CSS は 使わない
  //   ・舞台（.tcst）の 上に 黒い 幕（.tcpc）を 重ねて、その 中に 紙 1まい（390×844 の まん中 390×614 を 舞台 いっぱいに ＝ 横一本の 線は 舞台の まん中）
  //   ・under＝true：演出の キャンバス（.tcfx）の 下に 置く（チケット：真っ暗の 上に 扉が 落ちて くる）／false：上に 置く（ルーレット：盤を かくす）
  //   ・「演出を控えめにする」・iPhone の「視差効果を減らす」（TengelFx.calm）：光る 部品は 出さない（黒い 幕 だけ・音も なし：的中の 演出と 同じ）。束が ない（見本の ページ）ときも 黒い 幕 だけ
  //   ・的中の 演出の 作りの まま：明るい 色の 帯どうしは 明るさを そろえて ある ＝ 明るく なって 暗く なるのは 1回 だけ（1秒に 3回の 点めつに ならない）
  const PCH = { dark: 0.82, len: 1.02, calm: 0.4 };      // 真っ暗に なる 時（線が 点に ちぢみ おわる 0.80秒の すぐ あと）・部品が 動く 長さ・控えめの ときの 黒い 幕の 長さ（秒）
  // ---- 第4.321版：プチュンを 1まいの 紙（キャンバス）に 描く ----
  //   前：部品 564こ（HTML）を CSS の 動きで 出したり かくしたり ＝ iPhone では 紙の 層と ぬり直しが 多くて、後ろ半分（細い 電気＝ぼかし 2重を 舞台 ぜんぶに・光の 粒 54こ＝1つずつ べつの 層）が 1コマ 0.05〜0.15秒に なって いた
  //     （GitHub の iPhone の 画面で 部品を 1つずつ 消して はかった：電気と 粒を 消すと 1コマ 0.02秒）
  //   今：同じ 部品（kisekae/gen_fx.py の FZ_HTML）の 場所・大きさ・色・時刻を 読んで（pcParse：1回だけ）、毎コマ 1まいに 描く（pcPaint）。色の かわり方・動きの 形は gen_fx.py の CSS と 同じ 数。
  //     電気は 同じ 時刻の 分を 1まいの 絵に して おく。見た目が HTML と 同じ ことは test_v321.py が 絵で くらべる（gen_fx.py の プチュンを 変えたら ここも 変える）
  const PV = { R: 2, H: H, OY: (844 - H) / 2, B: 0.3, W: 0.45, Z: 0.62, LY: 422 };      // R：1px を 何点で・OY：390×844 の まん中 614 だけ 描く・B／W／Z／LY＝gen_fx.py の FZ_T と LINE_Y
  function bezier(x1, y1, x2, y2) {      // CSS の cubic-bezier（横 → 縦）
    const f = (a, b, s) => ((1 - 3 * b + 3 * a) * s + (3 * b - 6 * a)) * s * s + 3 * a * s, d = (a, b, s) => 3 * (1 - 3 * b + 3 * a) * s * s + 2 * (3 * b - 6 * a) * s + 3 * a;
    return x => { if (x <= 0) return 0; if (x >= 1) return 1; let s = x; for (let i = 0; i < 8; i++) { const k = d(x1, x2, s); if (Math.abs(k) < 1e-5) break; s = clamp(s - (f(x1, x2, s) - x) / k, 0, 1); }
      if (Math.abs(f(x1, x2, s) - x) > 1e-4) { let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { s = (lo + hi) / 2; if (f(x1, x2, s) < x) lo = s; else hi = s; } } return f(y1, y2, s); };
  }
  const BZ_LINE = bezier(0.55, 0, 0.9, 0.45), BZ_IN = bezier(0.42, 0, 1, 1), BZ_DUST = bezier(0.2, 0.6, 0.4, 1);
  const col4 = c => { c = String(c).trim(); if (c[0] === '#') return [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)).concat(1); const n = (c.match(/[\d.]+/g) || []).map(Number); return [n[0] || 0, n[1] || 0, n[2] || 0, n.length > 3 ? n[3] : 1]; };
  const cssC = c => `rgba(${c[0]},${c[1]},${c[2]},${c[3]})`;
  function stops(gr, L) {                // CSS の グラデーションと 同じ まぜ方（すきとおりを かけて から まぜる。キャンバスは 色と すきとおりを べつべつに まぜる ので、すきとおる 端は となりの 色に・間は 8つに 分ける）
    const Q = L.map(([p, c]) => [p, col4(c)]);
    for (let i = 0; i + 1 < Q.length; i++) {
      const p0 = Q[i][0], p1 = Q[i + 1][0]; let a = Q[i][1].slice(), b = Q[i + 1][1].slice(); if (!a[3]) a = [b[0], b[1], b[2], 0]; if (!b[3]) b = [a[0], a[1], a[2], 0];
      gr.addColorStop(p0, cssC(a));
      if (a[3] && b[3] && a[3] !== b[3]) for (let k = 1; k < 8; k++) { const f = k / 8, al = a[3] * (1 - f) + b[3] * f; gr.addColorStop(p0 + (p1 - p0) * f, cssC([0, 1, 2].map(j => (a[j] * a[3] * (1 - f) + b[j] * b[3] * f) / al).concat(al))); }
      gr.addColorStop(p1, cssC(b));
    }
    return gr;
  }
  let PCP;                               // 読んだ 部品（undefined＝まだ・null＝ない）
  function pcParse() {
    if (PCP !== undefined) return PCP; if (!window.__FX) return null;      // 束が まだ 読めて いない ときは「ない」と 決めない（あとで もう一度 見る）
    PCP = null;
    try {
      const A = window.__FX, h = A && A.reveal && A.reveal.sd, e = h && new DOMParser().parseFromString(h, 'text/html').querySelector('.pc'); if (!e) return null;
      const V = (x, k) => x.style.getPropertyValue('--' + k).trim(), N = (x, k) => parseFloat(V(x, k)) || 0, R = PV.R, P = { arcs: [] }, mk = (w, hh) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(hh)); return c; };
      const box = s => [...e.querySelectorAll(s)].map(x => ({ x: N(x, 'x'), y: N(x, 'y'), w: N(x, 'w'), h: N(x, 'h'), c: V(x, 'c'), d: N(x, 'd'), e: N(x, 'd') + N(x, 't') }));
      P.sm = box('.sm i'); P.nz = box('.nz i');
      P.dust = [...e.querySelectorAll('.pcd i')].map(x => ({ x: N(x, 'x'), y: N(x, 'y'), s: N(x, 's'), dx: N(x, 'dx'), dy: N(x, 'dy'), d: N(x, 'd'), t: N(x, 't') }));
      if (!P.nz.length || !P.dust.length) return null;
      // ぬる 色（1回 作って 使い回す）
      const c0 = mk(1, 1), q = c0.getContext('2d'), v = L => stops(q.createLinearGradient(0, 0, 0, 844), L), a = 172 * Math.PI / 180, len = (Math.abs(390 * Math.sin(a)) + Math.abs(844 * Math.cos(a))) / 2, ux = Math.sin(a), uy = -Math.cos(a);
      P.p0 = stops(q.createLinearGradient(195 - ux * len, 422 - uy * len, 195 + ux * len, 422 + uy * len), [[0, '#FFFFFF'], [0.45, '#F6FEFF'], [1, '#E6FBFF']]);
      P.pa = v([[0, '#BFF2FF'], [0.32, '#ECFDFF'], [0.5, '#FFFFFF'], [0.68, '#E2FFF4'], [1, '#9CEBFF']]); P.pb = v([[0, '#7FDDFF'], [0.38, '#D5F8FF'], [0.52, '#FFFFFF'], [0.74, '#C9FFC2'], [1, '#6FE08E']]);
      P.p1 = v([[0, '#2F8BFF'], [0.3, '#5CC6FF'], [0.44, '#C6F4FF'], [0.5, '#FFFFFF'], [0.56, '#C6F4FF'], [0.7, '#5CC6FF'], [1, '#2F8BFF']]);
      P.p2 = stops(q.createRadialGradient(0, 0, 0, 0, 0, 1), [[0, '#3E7CFF'], [0.3, '#1A4BE0'], [0.62, '#0B2496'], [1, '#040B3E']]);
      P.p2b = v([[0.38, 'rgba(120,200,255,0)'], [0.47, 'rgba(190,235,255,.85)'], [0.496, '#FFFFFF'], [0.504, '#FFFFFF'], [0.53, 'rgba(190,235,255,.85)'], [0.62, 'rgba(120,200,255,0)']]);
      P.pfx = stops(q.createRadialGradient(0, 0, 0, 0, 0, 1), [[0, '#FFFFFF'], [0.16, '#FFFFFF'], [0.3, 'rgba(214,242,255,.95)'], [0.5, 'rgba(120,190,255,.5)'], [0.7, 'rgba(60,130,255,0)']]);
      P.f1 = stops(q.createRadialGradient(0, 0, 0, 0, 0, 1), [[0, '#FFFFFF'], [0.06, '#FFFFFF'], [0.14, 'rgba(190,225,255,.9)'], [0.38, 'rgba(70,130,255,.45)'], [0.7, 'rgba(40,90,255,0)']]);
      P.f2 = stops(q.createRadialGradient(0, 0, 0, 0, 0, 40 * Math.SQRT2), [[0, '#FFFFFF'], [0.12, '#FFFFFF'], [0.26, 'rgba(170,215,255,.85)'], [0.52, 'rgba(60,120,255,.3)'], [0.72, 'rgba(40,90,255,0)']]);
      P.f3 = stops(q.createLinearGradient(0, -30, 0, 30), [[0, 'rgba(255,255,255,0)'], [0.5, '#FFFFFF'], [1, 'rgba(255,255,255,0)']]);
      P.sm.forEach(b => { b.g = stops(q.createLinearGradient(b.x, 0, b.x + b.w, 0), [[0, 'rgba(255,255,255,0)'], [0.12, b.c], [0.78, b.c], [1, 'rgba(255,255,255,0)']]); });
      // 走査線（3px おきに 1px）
      const pl = mk(R, 3 * R), ql = pl.getContext('2d'); ql.fillStyle = 'rgba(0,30,110,.26)'; ql.fillRect(0, 0, R, R); P.psl = q.createPattern(pl, 'repeat');
      // 横一本の 線（かげ 4重 → 線の 所は ぬいて → 線）
      const M = 48, ln = mk((390 + 2 * M) * R, (2 + 2 * M) * R), g2 = ln.getContext('2d'), far = 4000;
      [['#2A5CFF', 30], ['#4F96FF', 14], ['#BFE3FF', 6], ['#FFFFFF', 2]].forEach(([c, b]) => { g2.save(); g2.shadowColor = c; g2.shadowBlur = b * R; g2.shadowOffsetX = far; g2.fillStyle = '#000'; g2.fillRect(M * R - far, M * R, 390 * R, 2 * R); g2.restore(); });
      g2.clearRect(M * R, M * R, 390 * R, 2 * R); g2.fillStyle = stops(g2.createLinearGradient(M * R, 0, (M + 390) * R, 0), [[0, 'rgba(150,200,255,.25)'], [0.06, '#D8EEFF'], [0.5, '#FFFFFF'], [0.94, '#D8EEFF'], [1, 'rgba(150,200,255,.25)']]); g2.fillRect(M * R, M * R, 390 * R, 2 * R);
      P.line = { c: ln, M };
      // 光の 粒（大きさごとに 1つ・まわりの 青い 光つき）
      P.dot = {}; P.dust.forEach(b => { const k = b.s.toFixed(1); if (P.dot[k]) return; const n = 8, c = mk(2 * n * R, 2 * n * R), g3 = c.getContext('2d'); g3.shadowColor = '#5EA8FF'; g3.shadowBlur = 3 * R; g3.fillStyle = '#D8F0FF'; g3.beginPath(); g3.arc(n * R, n * R, b.s / 2 * R, 0, TAU); g3.fill(); P.dot[k] = c; });
      // 細い 電気（稲妻）：同じ 時刻の 分を 1まいに（線 → 1.2px の 水色の 光 → 4px の 青い 光：CSS の drop-shadow 2重と 同じ 順）
      const G = new Map(), T = [mk(1, 1), mk(1, 1)], m = 16;
      e.querySelectorAll('.pca path').forEach(p => {      // d＝「M x y l dx dy dx dy …」（座標は 2倍）
        const d = p.getAttribute('d') || '', n = (d.match(/-?\d+(?:\.\d+)?/g) || []).map(Number), k = V(p, 'd'); if (n.length < 4) return;
        let r = G.get(k); if (!r) G.set(k, r = { d: N(p, 'd'), e: N(p, 'd') + N(p, 't'), L: [], b: [1e9, 1e9, -1e9, -1e9] });
        let x = n[0], y = n[1]; const b = r.b, inb = () => { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }; inb();
        for (let i = 2; i + 1 < n.length; i += 2) { x += n[i]; y += n[i + 1]; inb(); }
        r.L.push([d, parseFloat(p.style.strokeWidth) || 1.6]);
      });
      G.forEach(r => {
        const x0 = Math.max(-m, Math.floor(r.b[0] / 2 - m)), y0 = Math.max(PV.OY - m, Math.floor(r.b[1] / 2 - m)), w = Math.min(390 + m, Math.ceil(r.b[2] / 2 + m)) - x0, hh = Math.min(PV.OY + PV.H + m, Math.ceil(r.b[3] / 2 + m)) - y0, c = mk(w * R, hh * R);
        T.forEach(z => { z.width = w * R; z.height = hh * R; });
        const g3 = T[0].getContext('2d'); g3.setTransform(R / 2, 0, 0, R / 2, -x0 * R, -y0 * R); g3.strokeStyle = '#F3FBFF'; g3.lineCap = g3.lineJoin = 'round'; r.L.forEach(([d, sw]) => { g3.lineWidth = sw; g3.stroke(new Path2D(d)); });
        [[T[0], T[1], '#CDEFFF', 1.2], [T[1], c, '#3D8DFF', 4]].forEach(([im, to, cl, sg]) => { const g4 = to.getContext('2d'); g4.shadowColor = cl; g4.shadowBlur = sg * 2 * R; g4.drawImage(im, 0, 0); });
        P.arcs.push({ d: r.d, e: r.e, c, x: x0, y: y0, w, h: hh });
      });
      T.forEach(z => { z.width = z.height = 0; });
      PCP = P;
    } catch (er) { PCP = null; }
    return PCP;
  }
  function pcPaint(cv, t) {              // t 秒めの 絵
    const P = PCP, q = cv.getContext('2d', { alpha: false }), R = PV.R, on = b => t >= b.d && t < b.e, full = f => { q.fillStyle = f; q.fillRect(0, PV.OY, 390, PV.H); }; if (!P || !q) return;
    q.setTransform(R, 0, 0, R, 0, -PV.OY * R); q.globalAlpha = 1; q.fillStyle = '#000'; q.fillRect(0, PV.OY, 390, PV.H); if (!(t < PCH.len)) return;
    if (t < 0.2) full(P.p0); if (t >= 0.0666 && t < 0.1333) full(P.pa); if (t >= 0.1333 && t < 0.2) full(P.pb);
    P.sm.forEach(b => { if (on(b)) { q.fillStyle = b.g; q.fillRect(b.x, b.y, b.w, b.h); } });
    if (t >= 0.2 && t < PV.B) full(P.p1);
    const f2 = t < PV.W ? 1 : 1 - (t - PV.W) / 0.07;
    if (t >= PV.B - 0.034 && f2 > 0) {
      q.globalAlpha = f2; q.save(); q.translate(195, 422); q.scale(507, 506.4); q.fillStyle = P.p2; q.fillRect(-0.4, -0.7, 0.8, 1.4); q.restore(); full(P.p2b); q.globalAlpha = 1;
    }
    const k = (t - PV.B) / (PV.W + 0.1 - PV.B);
    if (k >= 0 && k < 1) { const s = k < 0.3 ? [1, 1] : k < 0.56 ? [0.74, 0.66] : k < 0.8 ? [1.14, 0.94] : [0.8, 0.14]; q.save(); q.translate(195, PV.LY); q.scale(270 * s[0], 150 * s[1]); q.fillStyle = P.pfx; q.beginPath(); q.arc(0, 0, 1, 0, TAU); q.fill(); q.restore(); }
    P.nz.forEach(b => { if (on(b)) { q.fillStyle = b.c; q.fillRect(b.x, b.y, b.w, b.h); } });
    if (t < PV.W + 0.07) { q.save(); q.setTransform(1, 0, 0, 1, 0, -PV.OY * R); q.fillStyle = P.psl; q.fillRect(0, PV.OY * R, 390 * R, PV.H * R); q.restore(); }
    const u = t - PV.W;
    if (t >= 0.266 && t < PV.Z + 0.18) { const sx = 1 - BZ_LINE((t - PV.Z) / 0.18), L = P.line; if (sx > 0.001) { q.save(); q.globalAlpha = u >= 0 && u < 0.201 && (u % 0.067) >= 0.0335 ? 0.62 : 1; q.translate(195, PV.LY); q.scale(sx, 1); q.drawImage(L.c, -195 - L.M, -1 - L.M, 390 + 2 * L.M, 2 + 2 * L.M); q.restore(); } }
    if (u >= 0 && t < PV.Z + 0.25) {
      const p = clamp((t - PV.Z - 0.08) / 0.26, 0, 1), s = p < 0.55 ? 1 - 0.6 * BZ_IN(p / 0.55) : 0.4 * (1 - BZ_IN((p - 0.55) / 0.45)), o = 1 - BZ_IN(p);
      if (s > 0.002 && o > 0.002) {
        q.save(); q.translate(195, PV.LY); q.scale(s, s);
        q.save(); q.globalAlpha = o * (u < 0.268 && (u % 0.067) >= 0.0335 ? 0.72 : 1); q.scale(210, 10); q.fillStyle = P.f1; q.beginPath(); q.arc(0, 0, 1, 0, TAU); q.fill(); q.restore();
        q.globalAlpha = o; q.fillStyle = P.f2; q.beginPath(); q.arc(0, 0, 40, 0, TAU); q.fill(); q.fillStyle = P.f3; q.fillRect(-1, -30, 2, 60); q.restore();
      }
    }
    P.arcs.forEach(b => { if (on(b)) q.drawImage(b.c, b.x, b.y, b.w, b.h); });
    P.dust.forEach(b => { const v = (t - b.d) / b.t; if (v < 0 || v >= 1) return; const e = BZ_DUST(v); q.globalAlpha = 1 - e; q.drawImage(P.dot[b.s.toFixed(1)], b.x + b.dx * e - 8, b.y + b.dy * e - 8, 16, 16); }); q.globalAlpha = 1;
  }
  let PCV = null, PCW = false;           // PCV：紙（使い回す）・PCW：下ごしらえを したか
  function pcSheet() { if (!PCV || PCV.isConnected) { PCV = document.createElement('canvas'); PCV.width = 390 * PV.R; PCV.height = PV.H * PV.R; PCV.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block'; } return PCV; }
  // 下ごしらえ（トレーニングセンターの 読み込みの 幕の うしろ）：部品を 読んで、いろいろな 時刻の 絵を 1回ずつ 描いて おく（ほとんど 見えない こさ・はじめて 描く コマが 1番 重い）
  async function pcWarm(cv) {
    const st = cv && cv.parentNode; if (PCW || !st || pcCalm() || !pcParse()) return; PCW = true;
    const c = pcSheet(), el = document.createElement('div'); el.className = 'tcpw'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;opacity:0.01;pointer-events:none';
    el.appendChild(c); st.insertBefore(el, st.firstChild); for (const t of [0.02, 0.15, 0.25, 0.4, 0.5, 0.7]) { pcPaint(c, t); await tick(); } el.remove();
    for (const f of tkArts()) { const g0 = g; PX = cv.width / W; try { f(); } catch (e) { /* 描く ときに 作る */ } finally { g = g0; } await tick(); }      // 扉の 光・ほこり・「タップ」の 札（くじの 結果に よらない 絵）
  }
  const pcCalm = () => { try { return !!(window.TengelFx && window.TengelFx.calm && window.TengelFx.calm()); } catch (er) { return false; } };
  function pcOpen(cv, under) {         // 幕を 出す → { el, t0, calm, dark（真っ暗に なる までの 秒） }
    const st = cv.parentNode, calm = pcCalm(), h = calm ? null : pcParse(), el = document.createElement('div'), pc = { el, t0: 0, calm: !h, dark: h ? PCH.dark : PCH.calm };
    el.className = 'tcpc'; el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;background:#000;pointer-events:none';
    let c = null; if (h) { c = pcSheet(); pcPaint(c, 0); el.appendChild(c); }
    st.insertBefore(el, under ? cv : cv.nextSibling); CURT++; pc.t0 = performance.now();
    if (c) { const f = () => { if (pc.gone) return; const t = (performance.now() - pc.t0) / 1000; pcPaint(c, t); if (t < PCH.len) requestAnimationFrame(f); }; requestAnimationFrame(f); }
    return pc;
  }
  function pcClose(pc, fade) {         // 幕を 消す（fade 秒で うすく して から 外す・0 なら すぐ）
    if (!pc || !pc.el || pc.gone) return; pc.gone = true; CURT = Math.max(0, CURT - 1); const el = pc.el;
    if (!(fade > 0)) { el.remove(); return; }
    el.style.transition = `opacity ${fade}s linear`; el.style.opacity = '0'; setTimeout(() => el.remove(), fade * 1000 + 80);
  }
  const tick = () => new Promise(ok => requestAnimationFrame(ok));
  const until = ms => new Promise(ok => { const f = () => (performance.now() >= ms ? ok() : requestAnimationFrame(f)); f(); });
  // プチュン だけ（ためす 用・ほかから 使う 用）：真っ暗に なったら とける。幕は keep 秒 のこして から 消える
  async function puchun(cv, o) {
    o = o || {}; const pc = pcOpen(cv, !!o.under); if (!pc.calm) se(o, 'sfx_sdp4.m4a', PCH_GAIN, 0);
    await until(pc.t0 + pc.dark * 1000); setTimeout(() => pcClose(pc, 0.2), Math.max(0, (o.keep || 0) * 1000));
    return pc;
  }
  // 第4.245版（まさちゃん 2026/11/29 12:24「低音が入ってる方がいいな！あと振動音！」→ 12:36「qで！」）：プチュンの 音は テンゲルの オリジナル「ガガガ振動」（sfx_sdp2.m4a：
  //   kisekae/tc/snd/sfx_sdp_alt.py の Q：ズンッ ＋ ガガガガッ → 深い ブーン ＋ チリチリ → ギュウン↓ ＋ ガガガ → 0.8秒で きれいに 切れる）。大きさは 前の 音と 同じ（電話の スピーカーで）
  // 第4.251版（まさちゃん 2026/11/30 01:06「青白プチュン音をpからxに変更して！」）：同じ 道具の X「青い稲妻」（sfx_sdp4.m4a：パシャッ（白い 光）＋ サァァッ → ヴォォン
  //   （青い 画面の 電気の うなり）→ チリチリ（線の 細い 電気）→ シュルルッ↑（線が 点に 吸いこまれる）→ 0.8秒で ピッ）に かえた。P（sfx_sdp3.m4a）は アプリに 入れない（もとの フォルダには 残す）
  // 第4.246版（14:24「やっぱり青白プチュンの音、qからpに変更できる？」）：同じ 道具の P「重低音フリーズ」（sfx_sdp3.m4a：ドゥンッ ＋ ヴヴヴヴ（画面が ふるえる）→ ブォン →
  //   線の 電気の うなり → ドゥゥゥン↓ → 0.8秒で 切れて 真っ暗で 小さく ドッ）に かえた。大きさは 前の 音と 同じ（電話の スピーカーで）・Q（sfx_sdp2.m4a）は アプリに 入れない
  const PCH_GAIN = 0.85, BIG_GAIN = 0.5;      // 的中の 演出の 音は トレーニングセンターの 音より ずっと 大きい（プチュン −7dB・デカ的中 −2dB）→ ルーレットの 確定の 音（−7dB）に 合わせて 小さく

  // ================= 爆発（第4.171版）=================
  //   プチュンで 真っ暗に なった 瞬間に、爆発の 動画（tc_rt_boom.mp4：kisekae/tc/boom.py が 流れの 計算で 作る 火の 玉・火花・煙。1170×1842・2.6秒・30コマ／秒・音なし・
  //   はじめの コマと さいごの コマは 真っ暗）を 舞台 いっぱいに 流す。0.6秒（BOOM.telop）は 爆発 だけ → ドーン！！と テロップ「大量ポイント」が 火の 手前に 飛びこんで ポイント（drawBig）。
  //   火の 玉は テロップより 大きい ので、テロップの 上と 下に 火が 見える。金の 光は 火が おさまる ころ（0.9秒から 1.1秒 かけて）明るく なる。
  //   ・動画は 演出の キャンバスの 下に 置く 暗い 幕（.tcbm）の 中の <video>（的中の 演出の 動画と 同じ やり方：音なし・その場で 再生・タップの 中で 一度 起こして おく）。
  //     キャンバスは 動画の 間 うしろを ぬらない（すき通る）＝ 火の 手前に テロップ・ポイント・金の 光が のる。動画が おわったら（2.6秒）いままでの 場面と 同じ 描き方に もどる
  //   ・音：爆発（tc_se_boom.m4a：kisekae/tc/snd/sfx_boom.py）→ 0.6秒 あとに ドーン！！（テロップが 飛びこむ 時）。爆発の 音の ファイルは 山が −1.6dB（ざらざらした 音は 圧縮で 山が 高く なる）
  //     → 0.75倍で 鳴らす（山 −4.1dB：ドーン！！の −3.8dB と 同じ ぐらい・重ねても 割れない：test_tc.py）
  //   ・明るく なって 暗く なるのは 爆発の 1回 だけ（そのあとの 金の 光は 上がる だけ：test_tc.py が 動画の コマと 重ねて 1/30秒ごとに 測る）
  //   ・動画が ない（手元に 素材の ない ビルド）・読めない とき、「演出を控えめにする」・iPhone の「視差効果を減らす」の とき：いままでの 場面（暗い 舞台に 金の 光と テロップ・音は ドーン！！ だけ）。
  //     流そうと した 動画が 0.5秒（BOOM.wait）たっても 動かない とき：暗い 舞台の まま 0.6秒で テロップ（音は 爆発 → ドーン！！の まま）。
  //     0.5秒まで 待つ：iPhone は 動画の はじめの コマを 出す までに 少し かかる ことが ある（おくれて 流れはじめても、テロップが 飛びこむ 前なら 爆発は 見える）
  const BOOM = { src: 'tc_rt_boom.mp4', se: 'tc_se_boom.m4a', gain: 0.75, len: 2.6, telop: 0.6, late: 0.9, rise: 1.1, wait: 0.5 };
  function bmOpen(cv) {                 // 幕と 動画を 用意する（まだ 見せない）
    const st = cv.parentNode, el = document.createElement('div'), v = document.createElement('video'), bm = { el, v, dead: false, woke: false, tried: false, seen: false, off: false, gone: false };
    el.className = 'tcbm'; el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;background:#060302;pointer-events:none;opacity:0';
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'auto'; v.loop = false;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;display:block;background:#060302';
    v.addEventListener('error', () => { bm.dead = true; });
    try { v.src = AP(BOOM.src); v.load(); } catch (e) { bm.dead = true; }
    el.appendChild(v); st.insertBefore(el, cv);
    return bm;
  }
  function bmWake(bm) {                 // タップの 中で 一度 動かして 止めて おく（iPhone で あとから すぐ 再生できる ように：的中の 演出の 動画と 同じ）
    if (!bm || bm.woke || bm.dead) return; bm.woke = true;
    try { const q = bm.v.play(); if (q && q.catch) q.catch(() => {}); bm.v.pause(); } catch (e) { /* なし */ }
  }
  function bmGo(bm) {                   // 流しはじめる（真っ暗に なった 瞬間）→ 流しはじめたら true
    if (!bm || bm.dead || bm.gone) return false;
    try { bm.v.currentTime = 0; } catch (e) { /* なし */ }
    let q = null; try { q = bm.v.play(); } catch (e) { bm.dead = true; return false; }
    if (q && q.catch) q.catch(() => { bm.dead = true; });
    bm.el.style.opacity = '1'; return true;
  }
  const bmMoving = bm => !!bm && !bm.dead && bm.v.currentTime > 0.02;      // コマが 進んで いる（流れて いる・流れおわった）
  function bmClose(bm) {
    if (!bm || bm.gone) return; bm.gone = true;
    try { bm.v.pause(); bm.v.removeAttribute('src'); bm.v.load(); } catch (e) { /* なし */ }
    bm.el.remove();
  }

  // ================= ルーレット =================
  const RT_STYLE = {
    normal: { glow: [255, 196, 92], hglow: null, chev: ['#e0434a', '#bf2f36', '#fff1d6'], n: 1, star: ['#f6d36e', '#d9a43c'], gem: '#d8333a', tap: ['#d23b30', '#b52f27', '#f0c25a'], card: ['#22603a', '#1a4f2f', '#f0c25a', '#c8922f'], conf: ['#f3c55a', '#d8333a', '#2f7a46', '#fff1c9'], line: 'rgba(255,248,230,0.55)' },
    maboroshi: { glow: [176, 98, 245], hglow: [440, 380], eye: [651.4, 286, 190, 120, 255], chev: ['#f3ecfa', '#cdb8e2', '#9a4fc8'], n: 2, star: ['#f2f0f6', '#a9a3b8'], gem: null, tap: ['#9a33bf', '#7f2a9f', '#e6e1ee'], card: ['#8e2db2', '#74229a', '#ebe7f2', '#a9a3b8'], conf: ['#d9b3f0', '#a63cc9', '#f0edf6', '#7f2a9f'], line: 'rgba(255,250,255,0.6)' },
    kamisama: { glow: [255, 212, 118], hglow: [440, 380], eye: [641, 271.9, 255, 206, 96], chev: ['#ffd85e', '#e3a83a', '#fff4cf'], n: 2, star: ['#f8d672', '#d4a03a'], gem: null, tap: ['#cd3030', '#ad2626', '#f3c95e'], card: ['#c93030', '#a82626', '#f3c95e', '#c8922f'], conf: ['#f6d06a', '#cd3030', '#fff3cf', '#e6a93a'], line: 'rgba(255,248,230,0.55)' },
  };
  const K = H / 1536, OX = (W - 1024 * K) / 2;            // 台紙（1024×1536）を 画面に：高さに 合わせる
  // 第4.168版（まさちゃん 2026/11/14 01:26「ノーマルルーレットの赤丸の所のピンの先端が隠れてる、直して！」）：ノーマルの 絵は ピンの 先が 盤の ふちに 16px しか 入って いない
  //   （幻の馬・神様馬は 61px）ので、先が 盤の うしろに かくれて いる ように 見えた → ピンの 絵を 1.2倍（上の ふちの まん中を 止めて 下と 左右へ：先が 43px 入る）。
  //   台紙に 描いて ある もとの ピンは 大きく した ピンの 下に ぜんぶ かくれる（同じ 形を 上の ふちから 広げる ため）
  const PTR_K = { normal: 1.2 };
  let GEO = null;
  async function rtLoad(th) {
    if (!GEO) { try { GEO = await fetch(AP('tc_rt_geom.json')).then(r => r.json()); } catch (e) { GEO = null; } }
    // 第4.158版（まさちゃん 2026/11/12 08:59「画像がなんかまだらに色がついてるから綺麗にできる？」）：紙の もようの まだらを けした 絵（rt_<絵>_<部品>2.webp：kisekae/tc/rt_clean.py）
    //   新しい 絵が ない とき だけ 前の 絵（rt_<絵>_<部品>.webp）＝絵が 出ない ままに ならない
    const I = {}; await Promise.all(['plate', 'knob', 'stick', 'ptr'].map(async p => { I[p] = await img(`rt_${th}_${p}2.webp`) || await img(`rt_${th}_${p}.webp`); }));
    return I;
  }
  // 第4.158版（まさちゃん 08:59「このルーレットの神様馬、目が怖いから金色に光らせて！」・09:00「幻の馬のルーレットは、目を紫に光らせて！」）：
  //   目は 絵の 中で 光の 玉に して ある（rt_clean.py）。ここでは その 光が ゆっくり 息を する（2.4秒で 1回・小さな 光：ちかちか しない）
  function drawEye(r, u) {
    const e = RT_STYLE[r.th].eye; if (!e) return;
    const [ex, ey, cr, cg, cb] = e, k = 0.5 + 0.5 * Math.sin(TAU * u / 2.4 - 1.2), R = 38 + 10 * k;
    // 第4.287版：光の 丸と 十字の すじは 1回 描いた 絵を 貼る（前は 毎コマ グラデーション 3こ）
    g.save(); g.globalCompositeOperation = 'lighter'; const a0 = g.globalAlpha;
    g.globalAlpha = a0 * (0.3 + 0.3 * k); g.drawImage(glowDot(`${cr},${cg},${cb}`, [[0, 1], [0.4, 0.42], [1, 0]]), ex - R, ey - R, R * 2, R * 2);
    g.globalAlpha = a0 * (0.35 + 0.45 * k);
    const ln = spr('eyeln', 256, 8, (q, w, h) => { const lg = q.createLinearGradient(0, 0, w, 0); lg.addColorStop(0, 'rgba(255,252,240,0)'); lg.addColorStop(0.5, 'rgba(255,252,240,0.9)'); lg.addColorStop(1, 'rgba(255,252,240,0)'); q.fillStyle = lg; q.fillRect(0, 0, w, h); });
    for (const [dx, dy] of [[36 + 18 * k, 0], [0, 22 + 12 * k]]) {      // 十字の きらめき（のびちぢみ）
      const L = Math.hypot(dx, dy); g.save(); g.translate(ex, ey); g.rotate(Math.atan2(dy, dx)); g.drawImage(ln, -L, -0.85, 2 * L, 1.7); g.restore();
    }
    g.restore();
  }
  function rtAngle(r, u) {
    const off = (hash(r.a + r.b + r.win) - 0.5) * 0.9, fin = r.win * Math.PI + off;
    if (r.S0 == null || u < r.S0) return 0;
    const p = clamp((u - r.S0) / (r.S1 - r.S0), 0, 1), e = 1 - Math.pow(1 - p, 2.5);
    const turns = 2 + mod(fin, TAU) / TAU; return fin - turns * TAU * (1 - e);
  }
  function leverK(r, u) {
    let down = 0; const HIT = r.HIT;
    if (HIT != null && u >= HIT && u < HIT + 0.09) down = sm((u - HIT) / 0.09);
    else if (HIT != null && u >= HIT + 0.09) { const v = u - HIT - 0.09; down = Math.max(-0.3, Math.exp(-v * 7) * Math.cos(v * 14)); }
    const th = 1.1 * down; return { c: Math.cos(th), s: Math.sin(th) };
  }
  function drawSprite(im, P, sx, sy, ax, ay) { if (!im) return; g.save(); g.translate(ax, ay); g.scale(sx, sy); g.drawImage(im, P.x - ax, P.y - ay, P.w, P.h); g.restore(); }
  function drawLever(r, I, Gm, u) {
    const L = leverK(r, u), [px, py] = Gm.pivot, [kx, ky] = Gm.knob;
    drawSprite(I.stick, Gm.parts.stick, 1 + 0.1 * L.s, Math.max(0.35, L.c), px, py);
    const nx = px + (kx - px) * L.c, ny = py + (ky - py) * L.c, ks = 1 + 0.16 * L.s;
    if (!I.knob) return;
    const P = Gm.parts.knob; g.save(); g.translate(nx, ny); g.scale(ks, ks); g.drawImage(I.knob, P.x - kx, P.y - ky, P.w, P.h); g.restore();
    if (r.HIT != null && u > r.HIT && u < r.HIT + 0.3) {
      const q = (u - r.HIT) / 0.3, R = Gm.knob[2] * ks; g.save(); g.globalAlpha *= 1 - q; g.lineCap = 'round';
      for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4, r0 = R + 18 + 22 * q; line(nx + Math.cos(a) * r0, ny + Math.sin(a) * r0, nx + Math.cos(a) * (r0 + 26), ny + Math.sin(a) * (r0 + 26), '#fff3c4', 7); }
      g.restore();
    }
  }
  function drawFace(r, Gm, ang, glowK) {
    const st = RT_STYLE[r.th], [cx, cy] = Gm.c, R = Gm.r;
    g.save(); g.translate(cx, cy);
    g.save(); g.beginPath(); g.arc(0, 0, R + 2, 0, TAU); g.clip();
    g.save(); g.rotate(ang);
    const N = 18;
    for (let i = 0; i < 2; i++) {
      const a0 = -Math.PI + i * Math.PI, cols = Gm.face[i];
      for (let j = 0; j < N; j++) { const s0 = a0 + j * Math.PI / N, s1 = s0 + Math.PI / N; g.fillStyle = cols[j % 2]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R + 4, s0 - 0.002, s1 + 0.002); g.closePath(); g.fill(); }
      for (let j = 1; j < N; j++) { const s = a0 + j * Math.PI / N; line(0, 0, Math.cos(s) * (R + 4), Math.sin(s) * (R + 4), j % 2 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.07)', 1.4); }
      if (i === r.win && glowK > 0) { g.save(); g.globalAlpha *= 0.32 * glowK; g.fillStyle = '#fffbe8'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R + 4, a0, a0 + Math.PI); g.closePath(); g.fill(); g.restore(); }
    }
    line(-R - 4, 0, R + 4, 0, st.line, 5); line(-R - 4, 2.5, R + 4, 2.5, 'rgba(0,0,0,0.12)', 2);
    g.restore();
    g.drawImage(faceShade(R), -R - 4, -R - 4, 2 * R + 8, 2 * R + 8);      // 第4.287版：明るさの ムラは 1回 描いた 絵（前は 毎コマ グラデーション）
    g.restore();
    for (let i = 0; i < 2; i++) {                 // 数字：盤と いっしょに まわる 場所・字は いつも 上向き（大きい 数は 小さく：盤から はみ出さない）
      const phi = -Math.PI / 2 + i * Math.PI + ang, v = Math.abs(Math.sin(phi));
      const d = R * (0.57 + 0.07 * (1 - v)); let fs = R * 0.37 * (0.68 + 0.32 * v);
      const x = Math.cos(phi) * d, y = Math.sin(phi) * d, txt = (i ? r.b : r.a) + 'P';
      g.font = `900 ${fs}px ${SERIF}`; const tw = g.measureText(txt).width, mw = R * 1.36; if (tw > mw) fs *= mw / tw;
      faceNum(txt, x, y, fs, Gm.edge, R);
    }
    g.save(); g.rotate(ang);                       // まん中の 星
    const Ro = R * 0.27, Ri = R * 0.1;
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 4, al = a - Math.PI / 8, ar = a + Math.PI / 8;
      const T = [Math.cos(a) * Ro, Math.sin(a) * Ro], Lp = [Math.cos(al) * Ri, Math.sin(al) * Ri], Rp = [Math.cos(ar) * Ri, Math.sin(ar) * Ri];
      poly([[0, 0], Lp, T], st.star[0]); poly([[0, 0], T, Rp], st.star[1]);
    }
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + Math.PI / 8 + i * Math.PI / 4, al = a - Math.PI / 8, ar = a + Math.PI / 8, r2 = Ro * 0.55;
      poly([[0, 0], [Math.cos(al) * Ri, Math.sin(al) * Ri], [Math.cos(a) * r2, Math.sin(a) * r2]], st.star[1]); poly([[0, 0], [Math.cos(a) * r2, Math.sin(a) * r2], [Math.cos(ar) * Ri, Math.sin(ar) * Ri]], st.star[0]);
    }
    if (st.gem) { const q = Ri * 0.85; poly([[0, -q], [q * 0.8, 0], [0, q], [-q * 0.8, 0]], st.gem); poly([[0, -q], [q * 0.8, 0], [0, 0]], 'rgba(255,255,255,0.28)'); }
    g.restore();
    g.restore();
  }
  function faceShade(R) {                                  // 盤の 明るさの ムラ（まん中 少し 明るく・ふち 暗く）：大きさごとに 1回（第4.287版）
    return spr('rtsh|' + Math.round(R), 512, 512, (q, w) => {
      const k = w / (2 * R + 8), m = w / 2, sh = q.createRadialGradient(m, m, R * 0.25 * k, m, m, (R + 2) * k);
      sh.addColorStop(0, 'rgba(255,250,235,0.07)'); sh.addColorStop(0.72, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(40,15,0,0.26)');
      q.fillStyle = sh; q.fillRect(0, 0, w, w);
    });
  }
  // 盤の 数字（影・ふちどり 2回）は 数字ごとに いちばん 大きい 字で 1回 描いて、大きさを 合わせて 貼る（第4.287版：前は 毎コマ 影を ぼかして 字を 4回 書いて いた）
  const NUMW = new Map();
  function faceNum(txt, x, y, fs, edge, R) {
    const qs = Math.max(0.2, K * PX), F = Math.round(R * 0.37), key = ['rtnum', txt, edge, F, Math.round(qs * 100)].join('|');
    let wh = NUMW.get(key);
    if (!wh) { g.font = `900 ${F}px ${SERIF}`; wh = [g.measureText(txt).width + F * 0.22 + 44, F * 1.8 + 44]; NUMW.set(key, wh); if (NUMW.size > 64) NUMW.delete(NUMW.keys().next().value); }
    const [pw, ph] = wh, im = spr(key, pw * qs, ph * qs, q => {
      q.scale(qs, qs); q.translate(pw / 2, ph / 2);
      q.save(); q.shadowColor = 'rgba(0,0,0,0.35)'; q.shadowOffsetY = 5 * qs; q.shadowBlur = 6 * qs;
      label(txt, 0, 0, F, '#fff4dc', edge, F * 0.22, SERIF); q.restore();
      label(txt, 0, 0, F, '#fff6e4', edge, F * 0.15, SERIF);
    });
    const k = fs / F; g.drawImage(im, x - pw / 2 * k, y - ph / 2 * k, pw * k, ph * k);
  }
  // 第4.287版：まわりの 光（まん中の 光・光の すじ 16本・上の 光）は 色ごとに 1回 描いて 貼る（前は 毎コマ グラデーション 18こ）
  function drawGlow(r, Gm, u) {
    const st = RT_STYLE[r.th], [cx, cy] = Gm.c, R = Gm.r * 1.22, [cr, cg, cb] = st.glow, key = st.glow.join(',') + '|' + Math.round(R), c = `${cr},${cg},${cb}`;
    const core = spr('rtcore|' + key, 256, 256, (q, w) => {
      const m = w / 2, k = w / (R * 3.2), rg = q.createRadialGradient(m, m, R * 0.3 * k, m, m, R * 1.55 * k);
      rg.addColorStop(0, `rgba(${c},0.42)`); rg.addColorStop(0.5, `rgba(${c},0.2)`); rg.addColorStop(1, `rgba(${c},0)`); q.fillStyle = rg; q.fillRect(0, 0, w, w);
    });
    g.drawImage(core, cx - R * 1.6, cy - R * 1.6, R * 3.2, R * 3.2);
    const rays = spr('rtrays|' + key, 512, 512, (q, w) => {
      const k = w / (R * 3.4); q.translate(w / 2, w / 2); q.scale(k, k);
      for (let i = 0; i < 16; i++) {
        const a = i * TAU / 16, ww = 0.07, lg = q.createRadialGradient(0, 0, R * 0.8, 0, 0, R * 1.7);
        lg.addColorStop(0, `rgba(${c},0.10)`); lg.addColorStop(1, `rgba(${c},0)`);
        q.fillStyle = lg; q.beginPath(); q.moveTo(0, 0); q.arc(0, 0, R * 1.7, a - ww, a + ww); q.closePath(); q.fill();
      }
    });
    g.save(); g.translate(cx, cy); g.rotate(0.04 * u); g.drawImage(rays, -R * 1.7, -R * 1.7, R * 3.4, R * 3.4); g.restore();
    if (st.hglow) {
      const [hx, hy] = st.hglow, hr = 400;
      const hi = spr('rthg|' + c, 256, 256, (q, w) => { const m = w / 2, k = w / (hr * 2), hg = q.createRadialGradient(m, m, 40 * k, m, m, hr * k); hg.addColorStop(0, `rgba(${c},0.38)`); hg.addColorStop(1, `rgba(${c},0)`); q.fillStyle = hg; q.fillRect(0, 0, w, w); });
      g.drawImage(hi, hx - hr, hy - hr, hr * 2, hr * 2);
    }
  }
  function drawChev(r, Gm, u) {
    const k = sm(u / 0.5) * (r.HIT != null ? 1 - sm((u - r.HIT) / 0.2) : 1); if (k <= 0) return;
    const st = RT_STYLE[r.th], [cx, cy] = Gm.chev, bob = 7 * Math.sin((u - 0.5) * TAU * 1.0);
    g.save(); g.globalAlpha *= k;
    for (let i = 0; i < st.n; i++) {
      const y = cy + bob + (st.n === 2 ? (i - 0.5) * 36 : 0), q = st.n === 2 ? 0.95 : 1.25;
      const [ci, ox, oy, cw, ch] = chevArt(st, q); g.drawImage(ci, cx - ox, y - oy, cw, ch);      // 第4.287版：影ごと 1回 描いた 絵（前は 毎コマ 影を ぼかして いた）
    }
    g.restore();
  }
  function chevArt(st, q) {                               // 矢印 1つ（影 つき）：形・色・大きさごとに 1回
    const qs = Math.max(0.2, K * PX * 1.05), x0 = -32 * q - 14, y0 = -28 * q - 14, x1 = 32 * q + 14, y1 = 12 * q + 22;
    const im = spr('chev|' + st.chev.join(',') + '|' + q + '|' + Math.round(qs * 100), (x1 - x0) * qs, (y1 - y0) * qs, c2 => {
      c2.scale(qs, qs); c2.translate(-x0, -y0);
      const V = [[-32, -16], [0, 12], [32, -16], [20, -28], [0, -10], [-20, -28]].map(([x, yy]) => [x * q, yy * q]);
      c2.save(); c2.shadowColor = 'rgba(0,0,0,0.3)'; c2.shadowBlur = 6 * qs; c2.shadowOffsetY = 3 * qs;
      c2.beginPath(); V.forEach((p, j) => j ? c2.lineTo(p[0], p[1]) : c2.moveTo(p[0], p[1])); c2.closePath(); c2.fillStyle = st.chev[2]; c2.fill(); c2.restore();
      const S = [[-32, -16], [0, 12], [32, -16], [20, -28], [0, -10], [-20, -28]].map(([x, yy]) => [x * q * 0.78, 2 + yy * q * 0.78]);
      poly([S[0], S[1], S[4], S[5]], st.chev[0]); poly([S[1], S[2], S[3], S[4]], st.chev[1]);
    });
    return [im, -x0, -y0, x1 - x0, y1 - y0];
  }
  function drawTap(r, Gm, u) {
    const k = sm((u - 1.0) / 0.3) * (r.HIT != null ? 1 - sm((u - r.HIT) / 0.15) : 1); if (k <= 0) return;
    const st = RT_STYLE[r.th], cx = Math.min(Gm.chev[0], 856), cy = Gm.chev[1], y = cy - (r.th === 'normal' ? 84 : 108) + 4 * Math.sin((u - 1.0) * 2 * Math.PI * 0.9);
    g.save(); g.globalAlpha *= k; g.translate(cx, y); const s = 1 + 0.03 * Math.sin((u - 1.0) * 5); g.scale(s, s);
    const [im, ox, oy, iw, ih] = rtTapArt(st); g.drawImage(im, -ox, -oy, iw, ih);      // 第4.287版：1回 描いた 絵
    g.restore();
  }
  function rtTapArt(st) {
    const w = 250, h = 100, c = 22, M = 18, qs = Math.max(0.2, K * PX * 1.05), x0 = -w / 2 - M, y0 = -h / 2 - M, x1 = w / 2 + 8 + M, y1 = h / 2 + 12 + M;
    const im = spr('rttap|' + st.tap.join(',') + '|' + Math.round(qs * 100), (x1 - x0) * qs, (y1 - y0) * qs, q => {
      q.scale(qs, qs); q.translate(-x0, -y0);
      poly([[-w / 2 + 8, -h / 2 + 12], [w / 2 + 8, -h / 2 + 12], [w / 2 + 8, h / 2 + 12], [-w / 2 + 8, h / 2 + 12]], 'rgba(0,0,0,0.25)');
      poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], st.tap[2]);
      poly([[-w / 2 + 7, -h / 2 + 7], [w / 2 - 7, -h / 2 + 7], [w / 2 - 7, 0], [-w / 2 + 7, 0]], st.tap[0]);
      poly([[-w / 2 + 7, 0], [w / 2 - 7, 0], [w / 2 - 7, h / 2 - 7], [-w / 2 + 7, h / 2 - 7]], st.tap[1]);
      poly([[w / 2 - c - 7, -h / 2 + 7], [w / 2 - 7, -h / 2 + 7], [w / 2 - 7, -h / 2 + 7 + c]], 'rgba(255,255,255,0.3)');
      label('タップ', 0, 3, 66, '#fff6e2', '#3a160c', 15);
    });
    return [im, -x0, -y0, x1 - x0, y1 - y0];
  }
  function drawGet(r, Gm, val, k) {
    if (k <= 0) return;
    const st = RT_STYLE[r.th], [x0, y0, x1, y1] = Gm.bottom, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = x1 - x0, h = y1 - y0, s = backOut(k);
    g.save(); g.globalAlpha *= sm(k * 2); g.translate(cx, cy); g.scale(s, s);
    const [im, ox, oy, iw, ih] = getArt(st, val, w, h); g.drawImage(im, -ox, -oy, iw, ih);      // 第4.287版：札ごと 1回 描いた 絵（前は 毎コマ 形と 字）
    g.restore();
  }
  function getArt(st, val, w, h) {
    const M = 26, hh = h * 0.42, qs = Math.max(0.2, K * PX * 1.1), X0 = -w / 2 - M, Y0 = Math.min(-hh, -62) - M, X1 = w / 2 + M, Y1 = Math.max(hh + 18, 62) + M;
    const im = spr(['rtget', st.card.join(','), val, Math.round(w), Math.round(h), Math.round(qs * 100)].join('|'), (X1 - X0) * qs, (Y1 - Y0) * qs, q => {
      q.scale(qs, qs); q.translate(-X0, -Y0); getPaint(st, val, w, h);
    });
    return [im, -X0, -Y0, X1 - X0, Y1 - Y0];
  }
  function getPaint(st, val, w, h) {
    const e = 70, hh = h * 0.42;
    for (const sg of [-1, 1]) {
      const xa = sg * (w / 2 - e), xb = sg * (w / 2);
      poly([[xa, -hh + 18], [xb, -hh + 18], [xb - sg * 26, 18], [xb, hh + 18], [xa, hh + 18]], st.card[3]);
      poly([[sg * (w / 2 - e), hh], [sg * (w / 2 - e - 24), hh + 18], [sg * (w / 2 - e), hh + 18]], 'rgba(0,0,0,0.35)');
    }
    const pw = w - 2 * e + 10;
    poly([[-pw / 2 + 10, -hh + 12], [pw / 2 + 10, -hh + 12], [pw / 2 + 10, hh + 12], [-pw / 2 + 10, hh + 12]], 'rgba(0,0,0,0.25)');
    poly([[-pw / 2, -hh], [pw / 2, -hh], [pw / 2, hh], [-pw / 2, hh]], st.card[2]);
    poly([[-pw / 2 + 8, -hh + 8], [pw / 2 - 8, -hh + 8], [pw / 2 - 8, 0], [-pw / 2 + 8, 0]], st.card[0]);
    poly([[-pw / 2 + 8, 0], [pw / 2 - 8, 0], [pw / 2 - 8, hh - 8], [-pw / 2 + 8, hh - 8]], st.card[1]);
    g.font = `900 86px ${SERIF}`; const w1 = g.measureText(val + 'P').width; g.font = `900 58px ${SANS}`; const w2 = g.measureText('GET！！！').width;
    const gap = 16, tot = w1 + gap + w2, sc = Math.min(1, (pw - 50) / tot), xa = -tot / 2;
    g.save(); g.scale(sc, sc);
    label(val + 'P', xa + w1 / 2, 4, 86, '#ffd65c', '#3a1a08', 15, SERIF);
    label('GET！！！', xa + w1 + gap + w2 / 2, 8, 58, '#fff6e2', '#3a1a08', 12);
    g.restore();
  }
  function confetti(cols, t, k, w, h) {
    if (k <= 0) return;
    for (let i = 0; i < 46; i++) {
      const x0 = hash(i) * (w + 76) - 40, sp = 110 + 130 * hash(i + 7), y = -60 + (t * sp + hash(i + 3) * 420) % (h + 104), sw = 36 * Math.sin(t * (1 + hash(i + 5)) + i);
      g.save(); g.globalAlpha *= 0.9 * k; g.translate(x0 + sw, y); g.rotate(t * (1 + 2 * hash(i + 9)) + i);
      poly([[0, -15], [9, 0], [0, 15], [-9, 0]], cols[i % cols.length]); poly([[0, -15], [9, 0], [0, 0]], 'rgba(255,255,255,0.25)');
      g.restore();
    }
  }
  // ================= 大量ポイント（ルーレットの 高い 方・第4.159版）=================
  //   プチュンで 真っ暗に なったら、ルーレットには もどらないで、暗い 舞台に 金の 光（ゆっくり 回る 光の すじ・うしろの 光・紙ふぶき・きらめき）と いっしょに
  //   まさちゃんの テロップ「大量ポイント」（tc_telop_big.webp：kisekae/tc/telop_asset.py）が ドーン！！と 手前から 飛びこんで くる → 板の 中に ポイント → 下に「GET!!」
  //   ・光は ゆっくり：光の すじ 18本が 1秒に 0.14ラジアン（1周 45秒・同じ 所を すじが 通るのは 2.5秒に 1回）・うしろの 光は 2.6秒で 1回 息を する・
  //     テロップを なでる 光は 3.2秒に 1回（0.9秒 かけて 通る）・きらめきは 1.6〜2.5秒で 1回 ＝ちかちか しない。
  //     プチュン（明るく なって 暗く なる 1回）の あと 明るく なるのは この 1回 だけ（0.4秒 かけて）
  //   ・「演出を控えめにする」・iPhone の「視差効果を減らす」（calm）：飛びこまない（ふわっと 出る）・光は 回らない／息を しない・紙ふぶきと なでる 光と 光の 輪は なし
  //   ・絵が ない（手元に 素材が ない ビルド・見本）とき：コードで 描いた かんたんな 札（bigCard）
  //   TELOP：w＝画面での 幅（390 の 座標）・ar＝絵の たて÷よこ・panel＝板の 中で 字を 書いて よい 所（左・上・右・下：絵の 幅・高さに 対する 割合。telop_asset.py が 測る）・
  //     slam＝着く 時・z0＝はじめの 大きさ（倍）・fade＝テロップが はっきり する までの 長さ・rise＝うしろの 光が 明るく なる 長さ・num＝ポイントが 出る 時・get＝「GET!!」が 出る 時・hold＝とじられる ように なる まで（秒：ドーン！！から）・
  //     spin＝光の すじが 回る 速さ（ラジアン／秒）・sweep＝なでる 光［はじめ・くり返し・通る 長さ（秒）］
  //     fade と rise：テロップは 大きい うちは うすく（画面 いっぱいの 明るい 板が 一度 出て から 小さく なると、画面 ぜんぶの 明るさが 上がって 下がる ＝ 点めつに 近い）。
  //       着く ころに はっきり して、うしろの 光も いっしょに 上がる ＝ 画面 ぜんぶの 明るさは 上がる だけ（test_tc.py が 1/30秒ごとに 測る：下がるのは 0.02 まで）
  const TELOP = { src: 'tc_telop_big.webp', w: 372, ar: 742 / 1110, cx: W / 2, cy: 278, panel: [0.1532, 0.4555, 0.8405, 0.7925], slam: 0.24, z0: 1.9, fade: 0.24, rise: 0.4, num: 0.3, get: 0.55, hold: 1.2, spin: 0.14, sweep: [1.6, 3.2, 0.9] };
  const BIGCONF = ['#ffd65c', '#f6b73c', '#fff4cf', '#e8452e', '#ffe9a8'];
  const comma = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  let TSH = null;                       // テロップを なでる 光の 下書き（絵の 形の 中 だけ 光らせる）
  function bigCard(w, h) {
    const [x0, y0, x1, y1] = TELOP.panel, l = -w / 2 + x0 * w - 8, r = -w / 2 + x1 * w + 8, t = -h / 2 + y0 * h - 7, b = -h / 2 + y1 * h + 7;
    poly([[l - 8, t - 8], [r + 8, t - 8], [r + 8, b + 8], [l - 8, b + 8]], '#c8262b'); poly([[l - 3, t - 3], [r + 3, t - 3], [r + 3, b + 3], [l - 3, b + 3]], '#f3c33d'); poly([[l, t], [r, t], [r, b], [l, b]], '#fbe5c1');
    label('大量ポイント', 0, -h / 2 + h * 0.25, 52, '#ffd65c', '#a81818', 12);
  }
  //   ex（第4.171版：爆発と いっしょの とき）＝{ clear：うしろを ぬらない（下の 動画が 見える）・late／rise：金の 光が 明るく なりはじめる 時と かかる 長さ（秒） }
  const BIGRAYS = [[18, 0.085, 1, 0.42, 560], [9, 0.035, -0.7, 0.34, 620]];
  function bigBg() {
    return spr('bigbg', 512, 512, (q, w) => {
      const m = w / 2, k = w / 940, bg = q.createRadialGradient(m, m, 20 * k, m, m, 470 * k);
      bg.addColorStop(0, 'rgba(255,190,60,0.95)'); bg.addColorStop(0.3, 'rgba(224,82,20,0.85)'); bg.addColorStop(0.62, 'rgba(126,16,10,0.7)'); bg.addColorStop(1, 'rgba(36,4,4,0.5)');
      q.fillStyle = bg; q.beginPath(); q.arc(m, m, 470 * k, 0, TAU); q.fill();
    });
  }
  function bigRays(j) {
    const [n, half, , al, len] = BIGRAYS[j];
    return spr('bigrays|' + j, 768, 768, (q, w) => {
      const k = w / (2 * len); q.translate(w / 2, w / 2); q.scale(k, k);
      const gr = q.createRadialGradient(0, 0, 30, 0, 0, len);
      gr.addColorStop(0, `rgba(255,232,140,${al})`); gr.addColorStop(0.5, `rgba(255,200,90,${al * 0.55})`); gr.addColorStop(1, 'rgba(255,170,60,0)');
      q.fillStyle = gr; q.beginPath();
      for (let i = 0; i < n; i++) { const a = i / n * TAU; q.moveTo(0, 0); q.arc(0, 0, len, a - half, a + half); q.closePath(); }
      q.fill();
    });
  }
  function bigGlow() {
    return spr('bigglow', 256, 256, (q, w) => {
      const m = w / 2, k = w / 500, gl = q.createRadialGradient(m, m, 10 * k, m, m, 250 * k);
      gl.addColorStop(0, 'rgba(255,248,214,0.7)'); gl.addColorStop(0.5, 'rgba(255,214,120,0.34)'); gl.addColorStop(1, 'rgba(255,180,70,0)');
      q.fillStyle = gl; q.fillRect(0, 0, w, w);
    });
  }
  function drawBig(im, v, val, calm, ex) {
    const T = TELOP, cx = T.cx, cy = T.cy, w = T.w, h = w * T.ar, L = ex ? sm((v - ex.late) / ex.rise) : sm(v / (calm ? 0.8 : T.rise)), rot = 0.3 + (calm ? 0 : v * T.spin);
    // 暗い 舞台（ルーレットは 見せない）と うしろの 赤い 光
    // 第4.287版：光は 1回 描いて 貼る（前は 毎コマ 舞台 ぜんぶの 大きな グラデーションを 4まい ぬって いた）。円の 外は いちばん 外の 色（グラデーションの ふちの 色が そのまま 外へ のびる のと 同じ）
    g.save(); if (!(ex && ex.clear)) { g.fillStyle = '#060302'; g.fillRect(0, 0, W, H); }
    if (L > 0.001) {
      const a0 = g.globalAlpha;
      g.globalAlpha = a0 * L; g.drawImage(bigBg(), cx - 470, cy - 470, 940, 940);
      g.fillStyle = 'rgba(36,4,4,0.5)'; g.beginPath(); g.rect(0, 0, W, H); g.arc(cx, cy, 470, 0, TAU, true); g.fill('evenodd');
      // 金の 光の すじ（ゆっくり 回る：太い 18本と、反対へ 回る 細い 9本）
      g.globalCompositeOperation = 'lighter';
      BIGRAYS.forEach(([n, half, dir, al, len], j) => { g.save(); g.translate(cx, cy); g.rotate(rot * dir); g.drawImage(bigRays(j), -len, -len, len * 2, len * 2); g.restore(); });
      // うしろの 光（ゆっくり 息を する）
      const br = calm ? 1 : 0.92 + 0.08 * Math.sin(TAU * v / 2.6);
      g.globalAlpha = a0 * L * br; g.save(); g.translate(cx, cy); g.scale(1.3, 0.82); g.drawImage(bigGlow(), -250, -250, 500, 500); g.restore();      // 横に 長い 光（テロップの 形に 合わせる）
      g.globalAlpha = a0;
    }
    g.restore();
    if (!calm) confetti(BIGCONF, Math.max(0, v - 0.2), sm((v - 0.2) / 0.5), W, H);      // 紙ふぶき（金・赤・白）
    // テロップ：手前から 飛びこんで（1.9倍 → 1倍）着いたら 少し はずむ
    const sl = T.slam; let s;
    if (calm) s = 1.04 - 0.04 * sm(v / 0.5);
    else if (v < sl) { const q = v / sl; s = T.z0 - (T.z0 - 1) * q * q; }
    else { const q = clamp((v - sl) / 0.32, 0, 1); s = 1 - 0.06 * Math.sin(Math.PI * q) * (1 - q); }
    if (!calm) { const q = (v - sl) / 0.55; if (q > 0 && q < 1) {      // 着いた ときの 光の 輪（1回）
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,236,170,${0.45 * (1 - q)})`; g.lineWidth = 7 - 5 * q;
      g.beginPath(); g.ellipse(cx, cy, 150 + 230 * easeOut(q), 100 + 150 * easeOut(q), 0, 0, TAU); g.stroke(); g.restore(); } }
    g.save(); g.globalAlpha *= calm ? sm(v / 0.5) : sm(v / T.fade); g.translate(cx, cy); g.scale(s, s);
    if (im) {
      const sw = calm || v < T.sweep[0] ? -1 : mod(v - T.sweep[0], T.sweep[1]) / T.sweep[2];      // なでる 光（0〜1 の 間 だけ：ななめの 白い 帯が 左から 右へ。はじめは 1.6秒 から ＝ 出て くる 動きと 重ねない）
      if (sw >= 0 && sw < 1) {
        const pw = Math.max(1, Math.round(w * PX)), ph = Math.max(1, Math.round(h * PX));
        if (!TSH) TSH = document.createElement('canvas');
        if (TSH.width !== pw || TSH.height !== ph) { TSH.width = pw; TSH.height = ph; }
        const q = TSH.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, pw, ph); q.drawImage(im, 0, 0, pw, ph);
        q.globalCompositeOperation = 'source-atop';
        const x = (-0.3 + 1.6 * sw) * pw, bw = 0.15 * pw, gs = q.createLinearGradient(x - bw, 0, x + bw, 0);
        gs.addColorStop(0, 'rgba(255,255,255,0)'); gs.addColorStop(0.5, 'rgba(255,255,236,0.5)'); gs.addColorStop(1, 'rgba(255,255,255,0)');
        q.save(); q.transform(1, 0, -0.35, 1, 0.35 * ph / 2, 0); q.fillStyle = gs; q.fillRect(x - bw, -ph, 2 * bw, 3 * ph); q.restore();
        g.drawImage(TSH, -w / 2, -h / 2, w, h);
      } else g.drawImage(im, -w / 2, -h / 2, w, h);
    } else bigCard(w, h);
    // ポイント（板の 中）
    const nv = v - T.num;
    if (nv > 0) {
      const [px0, py0, px1, py1] = T.panel, bx = -w / 2 + (px0 + px1) / 2 * w, by = -h / 2 + (py0 + py1) / 2 * h, bw = (px1 - px0) * w, bh = (py1 - py0) * h;
      // 字の ある 所（数字の 上から「,」の しっぽの 下 まで）の まん中を 板の まん中に（字の 形から 測る ＝ フォントが かわっても ずれない）。しっぽと ふちが 板から 出ない 大きさに する
      const N = bigNum(comma(val), bw, bh), sc = N.base * (calm ? 1 : 0.6 + 0.4 * backOut(nv / 0.28));
      g.save(); g.globalAlpha *= sm(nv / 0.12); g.translate(bx, by); g.scale(sc, sc); g.drawImage(N.im, N.x0, N.y0, N.w, N.h);      // 第4.287版：1回 描いた 絵（前は 毎コマ 字と グラデーション）
      g.restore();
    }
    g.restore();
    // きらめき（テロップの まわり：ゆっくり 光る）
    for (let i = 0; i < 12; i++) {
      const ang = i / 12 * TAU + 0.4 * hash(i + 2), x = cx + Math.cos(ang) * w * (0.5 + 0.1 * hash(i + 5)), y = cy + Math.sin(ang) * h * (0.6 + 0.16 * hash(i + 8));
      const q = calm ? 0.5 : 0.5 + 0.5 * Math.sin(TAU * (v / (1.6 + 0.9 * hash(i + 11)) + hash(i + 3)));
      sparkle(x, y, (7 + 9 * hash(i + 13)) * (0.35 + 0.65 * q), 0.9 * L * (0.3 + 0.7 * q));
    }
    // 「GET!!」（テロップの 下）
    const gv = v - T.get;
    if (gv > 0) {
      g.save(); g.globalAlpha *= sm(gv / 0.12); g.translate(cx, cy + h / 2 + 44); const k = calm ? 1 : backOut(gv / 0.3); g.scale(k, k);
      const qs = Math.max(0.2, PX * 1.15), M = 60, bw = 220, gi = spr('bigget|' + Math.round(qs * 100), bw * qs, 2 * M * qs, q => {      // 第4.287版：1回 描いた 絵
        q.scale(qs, qs); q.translate(bw / 2, M);
        const gf = q.createLinearGradient(0, -24, 0, 24); gf.addColorStop(0, '#fffbe6'); gf.addColorStop(0.55, '#ffe27a'); gf.addColorStop(1, '#f5a623');
        label('GET!!', 0, 0, 58, gf, '#3a1206', 13);
      });
      g.drawImage(gi, -bw / 2, -M, bw, 2 * M); g.restore();
    }
  }

  // 板の 中の ポイント（数字と P・金の グラデーション・ふち）：数ごとに 1回 描いた 絵と 大きさ（第4.287版）
  //   字の ある 所（数字の 上から「,」の しっぽの 下 まで）の まん中を 板の まん中に（字の 形から 測る ＝ フォントが かわっても ずれない）。しっぽと ふちが 板から 出ない 大きさ（base）
  const BIGN = new Map();
  function bigNum(txt, bw, bh) {
    const key = txt + '|' + Math.round(bw) + '|' + Math.round(bh) + '|' + Math.round(PX * 100); let N = BIGN.get(key);
    if (!N) {
      const S1 = 64, S2 = 46, gap = 4, EW = 13;
      g.save(); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      g.font = `900 ${S1}px ${SERIF}`; const m1 = g.measureText(txt), w1 = m1.width, asc = m1.actualBoundingBoxAscent > 0 ? m1.actualBoundingBoxAscent : S1 * 0.74, dsc = Math.max(0, m1.actualBoundingBoxDescent || 0);
      g.font = `900 ${S2}px ${SERIF}`; const w2 = g.measureText('P').width; g.restore();
      const tot = w1 + gap + w2, base = Math.min(bw * 0.92 / (tot + EW), bh * 0.94 / (asc + dsc + EW)), yb = (asc - dsc) / 2;
      const x0 = -tot / 2 - EW - 6, x1 = tot / 2 + EW + 6, y0 = yb - asc - S1 * 0.25 - EW - 6, y1 = yb + dsc + S1 * 0.25 + EW + 6, qs = Math.max(0.2, PX * base * 1.1);
      N = { x0, y0, w: x1 - x0, h: y1 - y0, base, txt, qs };
      N.im = spr('bign|' + key, N.w * qs, N.h * qs, q => {
        q.scale(qs, qs); q.translate(-x0, -y0); q.textAlign = 'left'; q.textBaseline = 'alphabetic'; q.lineJoin = 'round'; q.strokeStyle = '#4a1a06';
        const gf = q.createLinearGradient(0, yb - asc, 0, yb); gf.addColorStop(0, '#fff3a6'); gf.addColorStop(0.5, '#ffd034'); gf.addColorStop(1, '#f08c12');
        for (const [t, x, size, ew] of [[txt, -tot / 2, S1, EW], ['P', -tot / 2 + w1 + gap, S2, 11]]) { q.font = `900 ${size}px ${SERIF}`; q.lineWidth = ew; q.strokeText(t, x, yb); q.fillStyle = gf; q.fillText(t, x, yb); }
      });
      BIGN.set(key, N); if (BIGN.size > 16) BIGN.delete(BIGN.keys().next().value);
    }
    if (!SPR.has('bign|' + key)) { BIGN.delete(key); return bigNum(txt, bw, bh); }      // 絵が すてられて いた：作り直す
    SPR.delete('bign|' + key); SPR.set('bign|' + key, N.im);      // 最近 使った
    return N;
  }
  // ためす 用：大量ポイントの 場面の 1コマ（ドーン！！から v 秒め）を 描く。時計を 使わない ＝ 決めた 秒の 絵が いつも 同じ（光の 点めつを 1/30秒ごとに 測る：test_tc.py）。noImg＝絵が ない ときの 札で 描く
  //   ex＝爆発と いっしょの ときの 描き方（drawBig の ex。ない ときは いままでの 場面）
  async function bigFrame(cv, v, val, calm, noImg, ex) {
    const im = noImg ? null : await img(TELOP.src);
    PX = cv.width / W; g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height); g.setTransform(PX, 0, 0, PX, 0, 0);
    drawBig(im, v, val, !!calm, ex || null); g.setTransform(1, 0, 0, 1, 0, 0);
    return !!im;
  }

  async function roulette(cv, o) {
    const th = RT_STYLE[o.th] ? o.th : 'normal', I = await rtLoad(th);
    if (!GEO || !GEO[th]) return;
    const Gm = GEO[th], r = { th, a: o.a, b: o.b, win: o.win ? 1 : 0, HIT: null, S0: null, S1: null }, dim = DIMR[o.bg] != null ? DIMR[o.bg] : 0.4;
    // 第4.159版：止まった あと ポイントを 出す 時（RV）。安い 方＝すぐ（止まって 0.4秒）・デカ的中と 同じ 音／高い 方＝止まって 0.25秒 あとに プチュン（盤の 上に 幕）→ 真っ暗に なったら すぐ ポイント
    //   高い 方（まさちゃん 11/12 13:27・13:30）：真っ暗に なったら ルーレットには もどらない → 大量ポイントの 場面（drawBig）・音は ドーン！！
    //   RV は プチュンの 幕を 出した コマから PD 秒（コマが おくれても、幕の 中の 動きと ずれない：線が 点に ちぢんだ あとに 出る）
    const val = r.win ? r.b : r.a, high = val >= Math.max(r.a, r.b), calm = pcCalm(), P0 = 0.25, PD = calm || !pcParse() ? PCH.calm : PCH.dark;
    // 第4.168版（まさちゃん 2026/11/14 01:26「ノーマルルーレットは、高い方を当選してもプチュン演出いらないから消して！高い方が当選した場合、300Pの的中した時の音使って！」）：
    //   big＝プチュン → 大量ポイントの 場面（幻の馬・神様馬の ルーレットの 高い 方 だけ）。ノーマルの 高い 方は 安い 方と 同じ 見え方（盤の 上に 紙ふぶきと「○P GET！！！」）で、
    //   音は お世話で 300P が 当たった ときの 音（デデーン：tc_se_dedeen.m4a）
    const big = high && th !== 'normal';
    let telop = null; if (big) img(TELOP.src).then(i => { telop = i; });      // 第4.287版：テロップの 絵は 回って いる 間に 読む（はじめの コマを 待たせない：使うのは 止まって プチュンの あと）
    // 第4.171版：高い 方の 爆発（上の BOOM）。「演出を控えめにする」で ない とき だけ 用意する。EX＝真っ暗に なった ときに 爆発を 流しはじめた（音・テロップの 時刻が 爆発の 形に なる）
    const bm = big && !calm ? bmOpen(cv) : null, wk = () => bmWake(bm), EXL = { clear: false, late: BOOM.late - BOOM.telop, rise: BOOM.rise };
    if (bm) cv.addEventListener('pointerdown', wk);
    let pc = null, RV = null, EX = false;
    let tickIdx = null;
    se(o, 'tc_se_unfold.m4a', 1, 0);
    await play(cv, o, (u, st) => {
      if (st.tap != null && r.HIT == null) { r.HIT = st.tap; r.S0 = r.HIT + 0.05; r.S1 = r.S0 + 3.5; if (!big) RV = r.S1 + 0.4; }
      if (big && RV != null && u >= RV) {                    // 高い 方：プチュンの あとは 大量ポイントの 場面 だけ（ルーレットは 描かない）。幕は 0.2秒で 明ける（下も 真っ暗から 始まる）
        const v = u - RV;
        if (bm && !bm.tried) { bm.tried = true; EX = bmGo(bm); }      // 真っ暗に なった 瞬間：爆発の 動画を 流しはじめる（第4.171版）
        if (pc) { pcClose(pc, EX ? 0 : 0.2); pc = null; }
        if (!EX) { drawBig(telop, v, val, calm); return { end: RV + TELOP.hold, cover: true }; }      // 第4.287版：暗い 舞台 ぜんぶ（下の フィールドは 描かなくて よい）
        // 爆発と いっしょ：動画が 流れて いる 間（2.6秒）は キャンバスの うしろを ぬらない。0.6秒 たって から テロップ
        if (bmMoving(bm)) bm.seen = true;
        if (!bm.off && ((!bm.seen && (bm.dead || v > BOOM.wait)) || v >= BOOM.len + 0.1)) { bm.off = true; bmClose(bm); }      // 動かなかった・流れおわった → 幕を 外して いままでの 描き方
        EXL.clear = !bm.off;
        if (EXL.clear) bm.el.style.opacity = st.closeAt != null ? String(1 - sm((u - st.closeAt) / 0.5)) : '1';
        if (v >= BOOM.telop) drawBig(telop, v - BOOM.telop, val, false, EXL);
        else if (!EXL.clear) { g.fillStyle = '#060302'; g.fillRect(0, 0, W, H); }
        return { end: RV + BOOM.telop + TELOP.hold, cover: true };      // 爆発の 動画の 幕（黒）か 暗い 舞台
      }
      if (pc) return { end: RV + TELOP.hold };      // 第4.321版：プチュンの 幕が 盤の 上を かくして いる 間は 盤を 描かない（見えない 絵で プチュンを 重く しない）
      const app = sm(u / 0.45);
      g.save(); g.globalAlpha *= app; g.fillStyle = `rgba(16,10,6,${dim})`; g.fillRect(0, 0, W, H); g.restore();
      g.save(); g.globalAlpha *= app;
      const z = 1 + 0.03 * (1 - sm(u / 0.6)); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2);
      g.translate(OX, 0); g.scale(K, K);
      drawGlow(r, Gm, u);
      if (I.plate) { g.drawImage(I.plate, 0, 0, 1024, 1536); drawEye(r, u); }
      const ang = rtAngle(r, u);
      drawFace(r, Gm, ang, r.S1 != null ? sm((u - r.S1 - 0.1) / 0.4) : 0);
      const P = Gm.parts.ptr, pk = PTR_K[th] || 1; if (I.ptr) g.drawImage(I.ptr, P.x + P.w / 2 - P.w * pk / 2, P.y, P.w * pk, P.h * pk);      // PTR_K（第4.168版）：ノーマルは ピンを 大きく（上の ふちの まん中を 止めて 下へ）
      drawLever(r, I, Gm, u); drawChev(r, Gm, u); drawTap(r, Gm, u);
      if (RV != null && u > RV) {                             // 安い 方：盤の 上に 紙ふぶきと「○P GET！！！」
        const v = u - RV; g.save(); g.setTransform(PX, 0, 0, PX, 0, 0); g.globalAlpha = app * (st.closeAt != null ? 1 - sm((u - st.closeAt) / 0.5) : 1); confetti(RT_STYLE[th].conf, v, sm(v / 0.4), W, H); g.restore();
        drawGet(r, Gm, val, v / 0.45);
      }
      g.restore();
      if (big && r.S1 != null && RV == null && u >= r.S1 + P0) { pc = pcOpen(cv, false); RV = u + PD; try { if (o.onCut) o.onCut(); } catch (e) { /* なし */ } }      // onCut（第4.168版）：プチュンで ルーレットの BGM を 止める      // 高い 方（幻の馬・神様馬）：プチュン（盤の 上に 幕）→ PD 秒で 真っ暗 → 上の 大量ポイントの 場面へ
      return { end: RV != null ? RV + (big ? TELOP.hold : 0.8) : null };
    }, (u, st, last) => {
      if (r.HIT != null && last < r.HIT && u >= r.HIT) se(o, 'tc_se_rt_lever.m4a', 1, 0);
      if (r.S0 != null && u >= r.S0 && u <= r.S1 + 0.05) {          // カチッ：盤の ひだの さかいが 針を 通る たびに（コマの 間の 分も 時間を ずらして）
        const steps = 6, a0 = Math.max(r.S0, last);
        for (let k = 1; k <= steps; k++) {
          const uu = a0 + (u - a0) * k / steps, idx = Math.floor((rtAngle(r, uu) + Math.PI / 2) / (Math.PI / 8));
          if (tickIdx != null && idx !== tickIdx) se(o, 'tc_se_rt_tick.m4a', 0.9, Math.max(0, uu - u + 1 / 30));
          tickIdx = idx;
        }
      }
      if (r.S1 != null && last < r.S1 + 0.02 && u >= r.S1 + 0.02) se(o, 'tc_se_rt_stop.m4a', 1, 0);
      if (big && r.S1 != null && last < r.S1 + P0 && u >= r.S1 + P0 && !calm) se(o, 'sfx_sdp4.m4a', PCH_GAIN, 0);    // 高い 方（幻の馬・神様馬）：プチュン（控えめの ときは 音も なし：的中の 演出と 同じ）
      if (RV != null && last < RV && u >= RV) {
        if (EX) { se(o, BOOM.se, BOOM.gain, 0); se(o, 'tc_se_doon.m4a', 1, BOOM.telop); }      // 第4.171版：爆発 → 0.6秒 あとに ドーン！！（テロップが 飛びこむ 時）
        else se(o, big ? 'tc_se_doon.m4a' : high ? 'tc_se_dedeen.m4a' : 'sfx_big.m4a', big || high ? 1 : BIG_GAIN, 0);
      }      // ポイントが 出る：高い 方＝ドーン！！（テロップと いっしょ）・ノーマルの 高い 方＝デデーン（300P の 当たりと 同じ 音：第4.168版）・安い 方＝デカ的中と 同じ 音
    });
    pcClose(pc, 0); if (bm) { cv.removeEventListener('pointerdown', wk); bmClose(bm); }
  }

  // ================= 壁紙チケット =================
  const IW = 1086, IH = 1448, TKK = Math.max(W / IW, H / IH), TOX = (W - IW * TKK) / 2, TOY = (H - IH * TKK) / 2;
  const FALL0 = 0.35, FALL = 0.26, OPEN = 1.25, HOLD = 0.35, REVEAL = 0.95;      // 扉が 落ちはじめる（プチュンの あとは 0.03）・落ちる 長さ・開く・白い 光・チケットが 出る（秒）。着く＝落ちはじめ＋FALL・「タップ」＝着いて 0.7秒
  const TKPOS = { 1: [[0, 0, 0, 1.0]], 2: [[-168, -0.1, 14, 0.78], [168, 0.1, 14, 0.78]], 3: [[-248, -0.2, 50, 0.66], [0, 0, 0, 0.7], [248, 0.2, 50, 0.66]] };
  // 金の 光（第4.287版：絵を 貼る）。光の すじ 14本（ゆっくり 回る）・たての 光・まん中の 光・のぼる 光の 粒 34こ
  //   前は 毎コマ：大きな 放射の グラデーション 16こ（半径 1300 の すじ 14本・舞台 ぜんぶの 光）・たての グラデーション・光の 粒の グラデーション 34こ を 作って ぬって いた
  const GL_L = 1300;
  function glRays() {                                       // 光の すじ 14本（中心から ふちへ うすく なる・すじどうしは 重ならない）：1024 角に 1回 だけ 描く
    return spr('glrays', 1024, 1024, (q, w) => {
      const k = w / (2 * GL_L); q.translate(w / 2, w / 2); q.scale(k, k);
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * TAU, ww = 0.06 + 0.04 * hash(i), gr = q.createRadialGradient(0, 0, 40, 0, 0, GL_L);
        gr.addColorStop(0, 'rgba(255,220,120,0.16)'); gr.addColorStop(1, 'rgba(255,200,90,0)');
        q.fillStyle = gr; q.beginPath(); q.moveTo(0, 0); q.arc(0, 0, GL_L, a - ww, a + ww); q.closePath(); q.fill();
      }
    });
  }
  function glBeam() {                                       // たての 光（横の 色の かわり方 だけ：のばして 貼る）
    return spr('glbeam', 256, 4, (q, w, h) => {
      const gb = q.createLinearGradient(0, 0, w, 0);
      gb.addColorStop(0, 'rgba(255,190,80,0)'); gb.addColorStop(0.32, 'rgba(255,210,110,0.28)'); gb.addColorStop(0.5, 'rgba(255,250,225,0.75)'); gb.addColorStop(0.68, 'rgba(255,210,110,0.28)'); gb.addColorStop(1, 'rgba(255,190,80,0)');
      q.fillStyle = gb; q.fillRect(0, 0, w, h);
    });
  }
  function glCore() {                                       // まん中の 光（半径で のばして 貼る）
    return spr('glcore', 256, 256, (q, w) => {
      const r = w / 2, gc = q.createRadialGradient(r, r, 0, r, r, r);
      gc.addColorStop(0, 'rgba(255,248,215,0.55)'); gc.addColorStop(0.4, 'rgba(255,214,120,0.22)'); gc.addColorStop(1, 'rgba(255,190,80,0)');
      q.fillStyle = gc; q.fillRect(0, 0, w, w);
    });
  }
  // 第4.321版：ぼんやりした 絵（すじ・たての 光・まん中の 光／ほこり）は、舞台の 1/LQ の 細かさの 紙（SOFT）に まとめて 描いて、舞台に 1回だけ 貼る。
  //   貼り方（足す・重ねる）は 同じ ＝ 見た目は 同じ・ぬる 点は 光 3回分 → 1回分ちょっと、ほこり 6回分 → 半分。紙は 演出が おわったら すてる（softFree）
  const SOFT = {}, LQ_LIGHT = 1 / 3, LQ_DUST = 1 / 4;
  function soft(name, q, y0, op, paint) {            // y0：貼り始める 高さ（扉の 絵の 座標・ほこりは 下の 方だけ）
    const main = g, m = main.getTransform(), cw = main.canvas.width, ch = main.canvas.height, w = Math.max(2, Math.ceil(cw * q)), h = Math.max(2, Math.ceil(ch * q));
    let c = SOFT[name]; if (!c) c = SOFT[name] = document.createElement('canvas');
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const o = c.getContext('2d'), kx = w / cw, ky = h / ch, a0 = main.globalAlpha;
    o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.clearRect(0, 0, w, h);
    o.setTransform(m.a * kx, m.b * ky, m.c * kx, m.d * ky, m.e * kx, m.f * ky); o.globalCompositeOperation = op; o.imageSmoothingEnabled = true;
    g = o; try { paint(); } finally { g = main; }
    const ys = clamp(Math.floor((m.d * y0 + m.f) * ky), 0, h - 1);      // 紙の この 行から 下だけ 貼る
    main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = a0; main.globalCompositeOperation = op; main.imageSmoothingEnabled = true;
    main.drawImage(c, 0, ys, w, h - ys, 0, ys / ky, cw, (h - ys) / ky); main.restore();
  }
  function softFree() { for (const k in SOFT) { SOFT[k].width = SOFT[k].height = 0; delete SOFT[k]; } }
  function goldLight(u, k, beamW, open) {
    if (k <= 0) return;
    const cx = IW / 2, cy = 700, br = (0.86 + 0.14 * Math.sin(TAU * u / 2.4)) * k, a0 = g.globalAlpha;
    soft('light', LQ_LIGHT, -1e4, 'lighter', () => {
      g.globalAlpha = br; g.save(); g.translate(cx, cy); g.rotate(u * 0.05); g.drawImage(glRays(), -GL_L, -GL_L, GL_L * 2, GL_L * 2); g.restore();
      const bw = beamW; g.drawImage(glBeam(), cx - bw * 2.2, 180 - open * 300, bw * 4.4, 1100 + open * 600);
      const R = 420 + 600 * open; g.drawImage(glCore(), cx - R, cy - R, R * 2, R * 2);
    });
    g.save(); g.globalCompositeOperation = 'lighter';
    const dot = glowDot('255,240,190', [[0, 1], [1, 0]], '255,200,90');
    for (let i = 0; i < 34; i++) {
      const sp = 40 + 60 * hash(i + 3), x = 120 + hash(i) * 846 + 30 * Math.sin(u * 0.7 + i), y = IH + 40 - ((u * sp + hash(i + 9) * IH) % (IH + 80));
      const tw = 0.55 + 0.45 * Math.sin(u * (0.8 + hash(i + 5)) + i), rr = (3 + 4 * hash(i + 7)) * 4;
      g.globalAlpha = a0 * 0.85 * tw * k; g.drawImage(dot, x - rr, y - rr, rr * 2, rr * 2);
    }
    g.restore();
  }
  function dust(v) {
    if (v < 0 || v > 2.2) return;
    g.save();
    soft('dust', LQ_DUST, 620, 'source-over', () => { for (let i = 0; i < 44; i++) {
      const s = i % 2 ? 1 : -1, base = i < 26 ? 1185 : IH - 10;
      const x0 = IW / 2 + s * (20 + hash(i) * (i < 26 ? 470 : 560)), vx = s * (90 + 280 * hash(i + 4)), up = 80 + 220 * hash(i + 8);
      const e = 1 - Math.pow(1 - Math.min(1, v / 1.8), 3.0), x = x0 + vx * e, y = base - up * e - 18 * hash(i + 6);
      const rr = (55 + 90 * hash(i + 2)) * (0.4 + 1.1 * e), a = 0.78 * Math.min(1, v / 0.06) * (1 - sm((v - 0.5) / 1.6));
      const c = i % 3 === 0 ? '168,132,88' : i % 3 === 1 ? '140,104,64' : '196,166,122';
      if (a <= 0.002) continue;
      g.globalAlpha = a; g.drawImage(glowDot(c, [[0, 1], [0.55, 0.55], [1, 0]]), x - rr, y - rr, rr * 2, rr * 2);      // 第4.287版：絵を 貼る（前は 毎コマ グラデーション 44こ）
    } });
    for (let i = 0; i < 18; i++) {
      const s = i % 2 ? 1 : -1, x = IW / 2 + s * (80 + hash(i + 30) * 420) + s * (120 + 200 * hash(i + 31)) * Math.min(1, v / 0.9), y = 1190 - (260 * hash(i + 32)) * Math.min(1, v / 0.9) + 520 * Math.pow(Math.min(1, v / 0.9), 2);
      const a = 1 - sm((v - 0.6) / 0.4); if (a <= 0) continue;
      g.save(); g.globalAlpha *= a * 0.85; g.translate(x, y); g.rotate(v * 6 + i); poly([[-7, -5], [6, -6], [8, 4], [-5, 6]], i % 2 ? '#8a6a44' : '#b08a5c'); g.restore();
    }
    g.restore();
  }
  // 第4.287版：札・はんこ・GET の 札・チケットの 影は 絵の 細かさ（TKK × PX）で 1回 描いて 貼る（前は 毎コマ 字を 書き、影を ぼかして いた）
  const tkQ = sc => Math.max(0.2, TKK * PX * (sc || 1.15));      // 少し 大きめ（はずんで 大きく なっても ぼやけない）
  function tkTapArt() {
    const w = 340, h = 132, c = 28, M = 24, qs = tkQ(1.12);
    return [spr('tktap|' + Math.round(qs * 100), (w + 2 * M) * qs, (h + 2 * M) * qs, q => {
      q.scale(qs, qs); q.translate(M + w / 2, M + h / 2);
      poly([[-w / 2 + 9, -h / 2 + 14], [w / 2 + 9, -h / 2 + 14], [w / 2 + 9, h / 2 + 14], [-w / 2 + 9, h / 2 + 14]], 'rgba(0,0,0,0.3)');
      poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], '#7a4a12');
      poly([[-w / 2 + 8, -h / 2 + 8], [w / 2 - 8, -h / 2 + 8], [w / 2 - 8, 0], [-w / 2 + 8, 0]], '#e9b13a');
      poly([[-w / 2 + 8, 0], [w / 2 - 8, 0], [w / 2 - 8, h / 2 - 8], [-w / 2 + 8, h / 2 - 8]], '#d1952a');
      poly([[w / 2 - c - 8, -h / 2 + 8], [w / 2 - 8, -h / 2 + 8], [w / 2 - 8, -h / 2 + 8 + c]], 'rgba(255,255,255,0.3)');
      label('タップ', 0, 4, 88, '#fff6e2', '#3a1a08', 17);
    }), w / 2 + M, h / 2 + M];
  }
  function tkTap(u, k) {
    if (k <= 0) return;
    g.save(); g.globalAlpha *= k; g.translate(IW / 2, 1268 + 8 * Math.sin(u * TAU * 0.9)); const s = (1 + 0.03 * Math.sin(u * 5)) * (0.7 + 0.3 * backOut(k)); g.scale(s, s);
    const [im, hx, hy] = tkTapArt(); g.drawImage(im, -hx, -hy, hx * 2, hy * 2);
    g.restore();
  }
  const TBACKS = new Map();      // 第4.280版：うらの 絵は 絵ごとに（チケット・バトルコイン増幅チケット）
  // 第4.280版：バトルコイン増幅チケットの しるし（右下に 赤い まるの はんこ「×5」「×2」）
  function coinStamp(x, w, h) {
    const r = h * 0.36, cx = w / 2 - r * 0.62, cy = h / 2 - r * 0.42;
    g.save(); g.translate(cx, cy); g.rotate(-0.18);
    g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = x === 5 ? '#c8102e' : '#1f6fd1'; g.fill();
    g.lineWidth = r * 0.12; g.strokeStyle = '#ffe08a'; g.stroke();
    g.beginPath(); g.arc(0, 0, r * 0.8, 0, TAU); g.lineWidth = r * 0.05; g.strokeStyle = 'rgba(255,236,170,0.85)'; g.stroke();
    g.restore();
    label('×' + x, cx, cy + r * 0.05, r * 1.05, '#fff6d8', '#5a0f0f', r * 0.16);
  }
  function tkBack(im) {                                  // うら：絵の 形の 金色（絵ごとに 1回）
    let TBACK = TBACKS.get(im);
    if (!TBACK) { TBACK = document.createElement('canvas'); TBACKS.set(im, TBACK); TBACK.width = im.naturalWidth; TBACK.height = im.naturalHeight; const q = TBACK.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(214,150,40,0.92)'; q.fillRect(0, 0, TBACK.width, TBACK.height); }
    return TBACK;
  }
  function ticketFront(im, coin) {                        // おもて：絵 ＋ 影（ぼかし）＋ はんこ（×5／×2）を 1まいに（第4.287版）
    const w = 430, h = w * im.naturalHeight / im.naturalWidth, M = 44, qs = tkQ(1.15);
    return [spr('tkf|' + im.src + '|' + (coin || 0) + '|' + Math.round(qs * 100), (w + 2 * M) * qs, (h + 2 * M) * qs, q => {
      q.scale(qs, qs); q.translate(M + w / 2, M + h / 2);
      q.save(); q.shadowColor = 'rgba(40,20,0,0.35)'; q.shadowBlur = 12 * qs; q.shadowOffsetX = 10 * qs; q.shadowOffsetY = 16 * qs; q.drawImage(im, -w / 2, -h / 2, w, h); q.restore();
      if (coin) coinStamp(coin, w, h);
    }), w / 2 + M, h / 2 + M];
  }
  function ticketArt(im, x, y, s, rot, sx, a, coin) {
    if (a <= 0 || s <= 0.01 || !im) return;
    const w = 430, h = w * im.naturalHeight / im.naturalWidth;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.scale(s * Math.abs(sx), s);
    if (sx >= 0) { const [fi, hx, hy] = ticketFront(im, coin); g.drawImage(fi, -hx, -hy, hx * 2, hy * 2); }
    else {
      g.drawImage(tkBack(im), -w / 2, -h / 2, w, h);
    }
    g.restore();
  }
  function getTag(n, v, coin) {
    if (v <= 0) return;
    const s = backOut(v / 0.3), rot = -0.05 * Math.exp(-v * 6) * Math.cos(v * 18);
    g.save(); g.globalAlpha *= sm(v / 0.12); g.translate(IW / 2, 1110); g.rotate(rot); g.scale(s, s);
    const [ti, hx, hy] = tagArt(n, coin); g.drawImage(ti, -hx, -hy, hx * 2, hy * 2);
    g.restore();
  }
  function tagArt(n, coin) {                              // GET の 札（第4.287版：1まいの 絵）
    const w = 760, h = 230, M = 30, qs = tkQ(1.15);
    return [spr('tktag|' + n + '|' + (coin || 0) + '|' + Math.round(qs * 100), (w + 2 * M) * qs, (h + 2 * M) * qs, q => { q.scale(qs, qs); q.translate(M + w / 2, M + h / 2); tagPaint(n, coin); }), w / 2 + M, h / 2 + M];
  }
  function tagPaint(n, coin) {
    const w = 760, h = 230, c = 46;
    poly([[-w / 2 + 14, -h / 2 + 20], [w / 2 + 14, -h / 2 + 20], [w / 2 + 14, h / 2 + 20], [-w / 2 + 14, h / 2 + 20]], 'rgba(0,0,0,0.25)');
    poly([[-w / 2, -h / 2], [w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2, h / 2], [-w / 2, h / 2]], '#fff4d6');
    poly([[-w / 2, 0], [w / 2, 0], [w / 2, h / 2], [-w / 2, h / 2]], '#f7e6bf');
    poly([[w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2 - c, -h / 2 + c]], '#e2c78e');
    g.strokeStyle = 'rgba(160,110,50,0.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); g.stroke();
    if (coin) { label('バトルコイン増幅チケット', 0, -40, 58, '#f3b631', '#5b3412', 13); label(`×${coin} GET！`, 0, 56, 74, '#fffaf0', '#5b3412', 14); }      // 第4.280版
    else { label(`チケット ×${n}`, 0, -40, 84, '#f3b631', '#5b3412', 16); label('GET！', 0, 56, 70, '#fffaf0', '#5b3412', 14); }
  }
  function sparkle(x, y, r, a) {
    if (a <= 0 || r <= 0) return;
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= a; g.translate(x, y);
    const k = 0.22; poly([[0, -r], [r * k, -r * k], [r, 0], [r * k, r * k], [0, r], [-r * k, r * k], [-r, 0], [-r * k, -r * k]], 'rgba(255,240,190,0.9)');
    g.restore();
  }
  // 第4.321版：扉の 絵（1086×1448）を 舞台の 大きさ（キャンバスと 同じ 点の 数）に 1回だけ のばして おく ＝ 毎コマ のばして 描かない・はじめて 描く 瞬間に 絵を ほどいて 止まる ことも ない。
  //   演出が おわったら すてる（1まい 約8.6MB × 2）
  let DOORS = null;
  function doorArt(k, im, cw, ch) {
    if (!im || !cw || !ch) return null;
    if (!DOORS || DOORS.w !== cw || DOORS.h !== ch) { doorFree(); DOORS = { w: cw, h: ch }; }
    if (!DOORS[k]) {
      const c = document.createElement('canvas'); c.width = cw; c.height = ch; const q = c.getContext('2d'), px = cw / W, py = ch / H;
      q.imageSmoothingEnabled = true; q.drawImage(im, TOX * px, TOY * py, IW * TKK * px, IH * TKK * py); DOORS[k] = c;
    }
    return DOORS[k];
  }
  function doorFree() { if (DOORS) for (const k of ['closed', 'open']) if (DOORS[k]) DOORS[k].width = DOORS[k].height = 0; DOORS = null; }
  // 第4.321版：扉の 演出で 貼る 物を 作る 手順（1つずつ）。くじの 結果は PUSH を 押した 瞬間に 決まるので、プチュンの 間に 少しずつ 作る（前は 絵が 読めた とき ＝ 白く 光って いる 時に まとめて 作って いた ＝ カクッ）
  const tkArts = () => [
    () => { glRays(); },
    () => { glBeam(); glCore(); glowDot('255,240,190', [[0, 1], [1, 0]], '255,200,90'); ['168,132,88', '140,104,64', '196,166,122'].forEach(c => glowDot(c, [[0, 1], [0.55, 0.55], [1, 0]])); },
    () => { tkTapArt(); },
  ];
  function tkSteps(cv, n, coin, im) {
    const cw = cv.width, ch = cv.height;
    return [
      () => { doorArt('closed', im.closed, cw, ch); },
      ...tkArts(),
      () => { doorArt('open', im.open, cw, ch); },
      () => { tagArt(n, coin); },
      () => { if (im.tk) ticketFront(im.tk, coin); },
      () => { if (im.tk) tkBack(im.tk); },
      () => {      // ためし描き：扉・光・ほこりを 1回 描いて すぐ 消す（同じ コマの 中 ＝ 画面には 出ない）。扉が 落ちはじめる コマで はじめて 描く と 止まるため
        const q = cv.getContext('2d'); if (cv.classList.contains('on')) return;
        g = q; q.save(); q.setTransform(PX, 0, 0, PX, 0, 0); q.globalAlpha = 1;
        try { const d = doorArt('closed', im.closed, cw, ch); if (d) q.drawImage(d, 0, 0, W, H); q.save(); q.translate(TOX, TOY); q.scale(TKK, TKK); goldLight(0.5, 0.6, 34, 0); dust(0.2); q.restore(); } finally { q.restore(); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, cw, ch); }
      },
    ];
  }
  async function ticket(cv, o) {
    // 第4.159版（まさちゃん 11/12 11:56「プチュンしたらすぐに扉が落ちてくる演出にして！」）：o.puchun＝よんだ 瞬間（PUSH を 押した 瞬間）に プチュン（幕は この キャンバスの 下・絵を 読むのを 待たない）
    //   → 真っ暗に なったら すぐ 扉が 落ちて くる（いつもの はじめの 間 0.35秒は なし・うしろは 真っ暗の まま）。
    //   幕は、扉が 着いて はずみ おわったら 外す（扉の 絵が 舞台 ぜんぶを かくして いる ので 見た目は かわらない）
    let pc = null;
    if (o.puchun) { pc = pcOpen(cv, true); if (!pc.calm) se(o, 'sfx_sdp4.m4a', PCH_GAIN, 0); }
    try {
    if (pc) { cv.style.pointerEvents = 'none'; cv.style.display = 'block'; }      // 第4.321版：すきとおった 演出の 紙を プチュンの 間に 出して おく（扉が 落ちはじめる コマで 出すと、その コマが 重い）。指は 下に 通す
    // 第4.280版：o.coin（5 か 2）＝バトルコイン増幅チケット（中の 絵は まさちゃんの チケットの 絵 tk_coin.webp・1枚・右下に ×5／×2 の はんこ）
    const coin = +o.coin === 5 || +o.coin === 2 ? +o.coin : 0;
    const n = coin ? 1 : Math.max(1, Math.min(3, o.n | 0));
    const [closed, open_, tk] = await Promise.all([img('tk_door_closed.webp'), img('tk_door_open.webp'), img(coin ? 'tk_coin.webp' : 'tk_ticket.webp')]);
    const pos = TKPOS[n], dim = (DIMR[o.bg] != null ? DIMR[o.bg] : 0.4) + 0.08;
    const T = { tap: null, get0: null };
    // 第4.287版：貼る 絵を 先に 作って おく（扉が 落ちて きてから 作ると その コマが おそく なる）
    // 第4.321版：1コマ おきに 1つずつ（プチュンの 動きを 止めない）。真っ暗に なった ときに のこって いたら、のこりは 1コマに 1つずつ 作ってから 扉を 落とす
    const dark = pc ? pc.t0 + pc.dark * 1000 : 0;
    for (const f of tkSteps(cv, n, coin, { closed, open: open_, tk })) {
      await tick(); if (performance.now() < dark - 40) await tick();
      const g0 = g; PX = cv.width / W; try { f(); } catch (e) { /* 描く ときに 作る */ } finally { g = g0; }
    }
    if (pc) await until(dark);
    cv.style.pointerEvents = cv.style.display = '';      // ここからは .on（play）
    const F0 = pc ? 0.03 : FALL0, LD = F0 + FALL, TS = LD + 0.7;      // 扉が 落ちはじめる・着く・「タップ」が 出る（秒）
    await play(cv, Object.assign({ tapMin: TS }, o), (u, st) => {
      if (pc && u > LD + 0.34) { pcClose(pc, 0); pc = null; }
      if (st.tap != null && T.tap == null) T.tap = Math.max(st.tap, TS);
      const uo = T.tap != null ? u - T.tap : -1, get0 = T.tap != null ? T.tap + OPEN + HOLD + 0.55 : null;
      const p = clamp((u - F0) / FALL, 0, 1), q = (u - LD) / 0.3, full = u >= LD + 0.3 && st.closeAt == null && !!closed && !!open_;      // full（第4.321版）：扉の 絵が 舞台 ぜんぶを かくして いる（とじる 間は 前と 同じ 描き方）＝ 下を 暗く ぬらない・前の コマを 消さない
      if (!full) { g.fillStyle = `rgba(18,10,4,${dim * sm(u / 0.45)})`; g.fillRect(0, 0, W, H); }
      const yOff = u < LD ? -H * (1 - p * p) : -10 * Math.sin(Math.PI * clamp(q, 0, 1)) * (1 - clamp(q, 0, 1));
      const zoom = uo > 0 ? (uo < OPEN + HOLD ? 1 + 0.08 * smoother(uo / (OPEN + HOLD)) : 1 + 0.08 * (1 - smoother((uo - OPEN - HOLD) / REVEAL))) : 1;
      const opened = uo >= OPEN + HOLD * 0.5;
      const wh = uo < 0 ? 0 : uo < OPEN ? Math.pow(smoother(uo / OPEN), 1.6) : uo < OPEN + HOLD ? 1 : 1 - smoother((uo - OPEN - HOLD) / REVEAL), endAt = get0 != null ? get0 + 0.75 + 0.28 * (pos.length - 1) + 0.6 : null;
      if (wh >= 1 && full) { g.fillStyle = 'rgb(255,251,236)'; g.fillRect(0, 0, W, H); if (opened) doorArt('open', open_, cv.width, cv.height); return { end: endAt, cover: true, opq: true }; }      // 第4.321版：真っ白の 間は 下の 扉・光を 描かない
      if (u >= F0) {
        g.save(); g.translate(W / 2, H / 2 + yOff); g.scale(zoom, zoom); g.translate(-W / 2, -H / 2);
        const im = opened ? doorArt('open', open_, cv.width, cv.height) : doorArt('closed', closed, cv.width, cv.height); if (im) g.drawImage(im, 0, 0, W, H);      // 第4.321版：舞台の 大きさに のばして ある 絵
        g.save(); g.translate(TOX, TOY); g.scale(TKK, TKK);
        const lk = opened ? 0.75 + 0.25 * sm((uo - OPEN - HOLD - REVEAL * 0.3) / 0.8) : sm((u - LD - 0.1) / 0.6);
        const ow = uo > 0 && !opened ? smoother(uo / OPEN) : 0;
        goldLight(u, lk, 34 + 520 * Math.pow(ow, 2.2), ow);
        if (u >= LD) dust(u - LD);
        g.restore(); g.restore();
      }
      g.save(); g.translate(TOX, TOY); g.scale(TKK, TKK);
      tkTap(u - TS, sm((u - TS) / 0.3) * (uo >= 0 ? 1 - sm(uo / 0.18) : 1));
      if (uo >= 0 && uo < 0.6) { g.save(); g.strokeStyle = `rgba(255,246,210,${0.8 * (1 - uo / 0.6)})`; g.lineWidth = 10; g.beginPath(); g.arc(IW / 2, 1268, 60 + 260 * easeOut(uo / 0.6), 0, TAU); g.stroke(); g.restore(); }
      g.restore();
      if (wh > 0) { g.fillStyle = `rgba(255,251,236,${wh})`; g.fillRect(0, 0, W, H); }
      if (get0 != null) {
        const gu = u - get0;
        if (gu > -0.2) {
          g.save(); g.translate(TOX, TOY); g.scale(TKK, TKK);
          confettiTk(gu, sm(gu / 0.5));
          pos.forEach(([dx, rot, dy, sc], i) => {
            const v = gu - i * 0.28; if (v < 0) return;
            const e = easeOut(v / 0.75), x = IW / 2 + dx * e, y = 760 - 60 * e + dy * e, s = (0.15 + 0.85 * backOut(v / 0.75)) * sc, sx = Math.cos(Math.max(0, 1 - v / 0.75) * Math.PI * 2);
            ticketArt(tk, x, y + 6 * Math.sin((v - 0.75) * 2.2), s, rot * e, sx, sm(v / 0.15), coin);
            for (let j = 0; j < 4; j++) { const w2 = v - 0.75 - j * 0.45; if (w2 > 0 && w2 < 0.9) sparkle(x + (hash(i * 7 + j) - 0.5) * 300 * sc, y + (hash(i * 3 + j + 1) - 0.5) * 170 * sc, 22 * Math.sin(Math.PI * w2 / 0.9), 0.9); }
          });
          getTag(n, gu - 0.75 - 0.28 * (pos.length - 1), coin);
          g.restore();
        }
      }
      return { end: endAt, cover: !!pc || u >= LD + 0.3, opq: full };      // 第4.287版：扉が 着いて はずみ おわったら 扉が 舞台 ぜんぶ（その 前は 黒い 幕）
    }, (u, st, last) => {
      const cross = x => last < x && u >= x;
      if (cross(F0)) se(o, 'tc_se_tk_fall.m4a', 1, 0);
      if (cross(LD)) se(o, 'tc_se_tk_land.m4a', 1, 0);
      if (cross(TS)) se(o, 'tc_se_tk_tapshow.m4a', 1, 0);
      if (T.tap != null) {
        const tt = T.tap, get0 = tt + OPEN + HOLD + 0.55;
        if (cross(tt)) { se(o, 'tc_se_tk_tap.m4a', 1, 0); se(o, 'tc_se_tk_open.m4a', 1, 0); }
        if (cross(tt + OPEN)) se(o, 'tc_se_tk_white.m4a', 1, 0);
        if (cross(tt + OPEN + HOLD)) se(o, 'tc_se_tk_reveal.m4a', 1, 0);
        pos.forEach((_, i) => { if (cross(get0 + i * 0.28)) se(o, 'tc_se_tk_ticket.m4a', 1, 0); });
        if (cross(get0 + 0.75 + 0.28 * (pos.length - 1))) se(o, 'tc_se_tk_get.m4a', 1, 0);
      }
    });
    } finally { cv.style.pointerEvents = cv.style.display = ''; pcClose(pc, 0); doorFree(); softFree(); }
  }
  function confettiTk(t, k) {
    if (k <= 0) return; const cols = ['#ffd65c', '#fff2bf', '#f4a39b', '#f2c24f', '#ffe9a8'];
    for (let i = 0; i < 40; i++) {
      const x0 = hash(i) * (IW + 80) - 40, sp = 90 + 110 * hash(i + 7), y = -60 + (t * sp + hash(i + 3) * 420) % (IH + 120), sw = 30 * Math.sin(t * (1 + hash(i + 5)) + i);
      g.save(); g.globalAlpha *= 0.9 * k; g.translate(x0 + sw, y); g.rotate(t * (1 + 2 * hash(i + 9)) + i);
      poly([[0, -15], [9, 0], [0, 15], [-9, 0]], cols[i % cols.length]); poly([[0, -15], [9, 0], [0, 0]], 'rgba(255,255,255,0.25)');
      g.restore();
    }
  }
  // ================= ポイント特化ゾーン（第4.165版）=================
  //   まさちゃん 2026/11/13 12:51「トレーニングセンターの抽選に ・ポイントの特化ゾーンを作る (レバーを押し込め！で、60%で上乗せ) 1回の抽選の1/699で入る スタート1000P MAX25000P
  //     レバーの画像は、一個目のファイル　上乗せの場合は、虹色の光とドゥルルルン！ギュウィーンンン！の効果音 は上乗せ失敗の場合は、ピューン…とエネルギーが落ちた時のような効果音つけて！
  //     ・ゾーン1回の平均獲得、約4000P ・MAXまでに必要な成功回数、12回連続上乗せ」
  //   ・何回 上乗せ できるか（Z.n：0〜12）は 抽選の ときに 決まって いる（tc_app.js の lottery：1回ごとに 60%）。ここは それを 1回ずつ 見せる：
  //     タップ（レバーを 押しこむ）→ 成功＝虹色の 光 ＋「＋2,000P 上乗せ！」＋ 合計が 上がる（音 tc_se_zn_up）／失敗＝光が 落ちる ＋「上乗せ ならず…」（音 tc_se_zn_down）→ 合計の 札「○P GET！！！」。
  //     12回 つづけて 成功 → MAX 25,000P（13回めは 押さない）
  //   ・絵：まさちゃんの 3D から 作った 3まい（tc_zn_back・ball・arrow.webp ＋ tc_zn_geom.json：kisekae/tc/zone_asset.py）。玉 だけ 下へ 動かす ＝ 押しこんだ 見え方。絵が ない とき（CI）は かんたんな 絵（znArt）
  //   ・押すのを 待つ（ZN.auto 秒 たったら 自動）。次の 1回は 前の 1回から ZN.cyc 秒 あと（その ZN.buf 秒 前からの タップは おぼえて おく）
  //   ・ちかちか しない：虹色の 光は 1回 押す ごとに 明るく なって 暗く なるのが 1回（0.3秒で 上がって、0.8秒から 0.6秒 かけて 下がる）・押せるのは 1.5秒に 1回 ＝ 1秒に 1回 未満。
  //     光の すじは ゆっくり 回る（1秒に 0.22ラジアン＝同じ 所を すじが 通るのは 2.4秒に 1回）・失敗の ときは 0.8秒 かけて 暗く なる だけ
  //   ・「演出を控えめにする」・iPhone の「視差効果を減らす」（calm）：光の すじ・輪・きらめき・紙ふぶきは なし（やわらかい 光と 字 だけ）・合計の 数字は 回さない（1回で かわる）
  //   ・絵は 押した 時刻の ならび（taps）と いまの 時刻 だけで 決まる ＝ zoneFrame（時計を 使わない：テストが 1/30秒ごとに 描いて 明るさを 測る）と 同じ 関数（znDraw）で 描く
  //   ZN：ready＝はじめに 押せる 時・cyc＝次に 押せる までの 間・buf＝早めの タップを おぼえて おく 長さ・r0＝押して から 結果が 出る まで・cnt＝合計が 上がる［はじめ・長さ］（結果から）・
  //     fail／maxEnd＝さいごの 1回から 合計の 札が 出る まで（失敗／MAX）・auto＝押さない ときに 自動で 押す まで・hold＝札が 出て から とじられる まで・close＝そのまま とじる まで（秒）
  const ZN = { ready: 1.3, cyc: 1.5, buf: 0.3, r0: 0.16, cnt: [0.5, 0.55], fail: 1.9, maxEnd: 1.75, auto: 20, hold: 1.0, close: 3.2, artW: 338, artY: 300, totalY: 136, lampY: 205, msgY: 262, spin: 0.22 };
  const ZFB = { w: 1066, h: 726, push: 51, parts: { back: { x: 4, y: 154, w: 1058, h: 568 }, ball: { x: 393, y: 145, w: 280, h: 247 }, arrow: { x: 423, y: 4, w: 221, h: 116 } }, ball: [532.6, 269.2, 137.5] };      // 絵が ない ときの 置き場所（絵が ある ときは tc_zn_geom.json）
  const ZHUE = i => (i * 30 + 350) % 360;      // 虹の 色（12こ：赤 → 橙 → 黄 → 緑 → 青 → 紫）
  const ZCONF = ['#ff5a5a', '#ffb23c', '#ffe34d', '#58d86a', '#4db8ff', '#b06cff', '#fff4cf'];
  let ZIM = null, ZOFF = null;         // ZOFF：レバーの 絵を 重ねる 下書きの キャンバス
  async function znLoad(noImg) {
    if (noImg) return { G: ZFB, I: {} };
    if (!ZIM) {
      let G = null; try { G = await fetch(AP('tc_zn_geom.json')).then(r => (r.ok ? r.json() : null)); } catch (e) { G = null; }
      const I = {}; await Promise.all(['back', 'ball', 'arrow'].map(async k => { I[k] = await img(`tc_zn_${k}.webp`); }));
      ZIM = G && G.parts && I.back && I.ball && I.arrow ? { G, I } : { G: ZFB, I: {} };
    }
    return ZIM;
  }
  const znNeed = Z => (Z.n < Z.max ? Z.n + 1 : Z.n);      // 押す 回数（さいごの 1回は 失敗。MAX＝12回とも 成功）
  const znEnd = (Z, taps) => { const m = znNeed(Z); return m > 0 && taps.length >= m ? taps[m - 1] + (Z.n < Z.max ? ZN.fail : ZN.maxEnd) : null; };      // 合計の 札が 出る 時
  // レバーの 絵（絵の 座標：G.w × G.h）。pk＝押しこみ 0〜1・bob＝矢印の ゆれ −1〜1・drop＝失敗で 光が 落ちた 度合い 0〜1
  function znArt(G, I, pk, bob, drop) {
    const P = G.parts, dy = pk * G.push, [bx, by, br] = G.ball;
    if (I.back) g.drawImage(I.back, P.back.x, P.back.y, P.back.w, P.back.h);
    else {                               // かんたんな 絵：金の 台・輪・軸・リボン
      poly([[150, 330], [916, 330], [960, 560], [106, 560]], '#b8862a'); poly([[176, 350], [890, 350], [926, 540], [140, 540]], '#5a3a1c');
      g.fillStyle = '#e9bd45'; g.beginPath(); g.ellipse(bx, 468, 150, 58, 0, 0, TAU); g.fill(); g.fillStyle = '#3a2410'; g.beginPath(); g.ellipse(bx, 462, 104, 36, 0, 0, TAU); g.fill();
      poly([[bx - 34, 300], [bx + 34, 300], [bx + 34, 470], [bx - 34, 470]], '#d9a93a');
      poly([[20, 560], [1046, 560], [1010, 640], [1046, 716], [20, 716], [56, 640]], '#c8262b'); poly([[70, 548], [996, 548], [996, 700], [70, 700]], '#fbe9c4');
      label('レバーを押し込め！', G.w / 2, 628, 96, '#d8262b', '#f3c33d', 16);
    }
    if (I.ball) g.drawImage(I.ball, P.ball.x, P.ball.y + dy, P.ball.w, P.ball.h);
    else { const rg = g.createRadialGradient(bx - 40, by + dy - 50, 10, bx, by + dy, br); rg.addColorStop(0, '#ff8a7a'); rg.addColorStop(0.6, '#e8302a'); rg.addColorStop(1, '#a8181a'); g.fillStyle = rg; g.beginPath(); g.arc(bx, by + dy, br * 0.92, 0, TAU); g.fill(); }
    const aa = 1 - drop; if (aa <= 0.01) return;
    g.save(); g.globalAlpha *= aa; const ay = -14 * bob + dy * 0.75 + 30 * drop;
    if (I.arrow) g.drawImage(I.arrow, P.arrow.x, P.arrow.y + ay, P.arrow.w, P.arrow.h);
    else { const cx = P.arrow.x + P.arrow.w / 2, y0 = P.arrow.y + ay; poly([[cx - 100, y0 + 10], [cx, y0 + 110], [cx + 100, y0 + 10], [cx + 56, y0 + 6], [cx, y0 + 56], [cx - 56, y0 + 6]], '#f0c040'); }
    g.restore();
  }
  // 虹色の 光（上乗せ）：まん中の やわらかい 光 ＋ 12色の 光の すじ（ゆっくり 回る）＋ ひろがる 輪 1回 ＋ きらめき。k＝明るさ 0〜1・v＝結果が 出て からの 秒
  function znCore() {
    return spr('zncore', 256, 256, (q, w) => {
      const m = w / 2, rg = q.createRadialGradient(m, m, 0, m, m, m);
      rg.addColorStop(0, 'rgba(255,250,235,0.5)'); rg.addColorStop(0.45, 'rgba(255,222,165,0.2)'); rg.addColorStop(1, 'rgba(255,200,120,0)'); q.fillStyle = rg; q.fillRect(0, 0, w, w);
    });
  }
  function znRays() {                                     // 虹色の すじ 12本（長さ 1・まん中から 外へ：見る ときに 長さと 向きを 合わせる）
    return spr('znrays', 768, 768, (q, w) => {
      const m = w / 2, hw = 0.088;
      for (let i = 0; i < 12; i++) {
        const a = i * TAU / 12, h = ZHUE(i), x1 = m + Math.cos(a) * m, y1 = m + Math.sin(a) * m, lg = q.createLinearGradient(m, m, x1, y1);
        lg.addColorStop(0, `hsla(${h},100%,70%,0)`); lg.addColorStop(0.14, `hsla(${h},100%,66%,0.46)`); lg.addColorStop(1, `hsla(${h},100%,60%,0)`);
        q.fillStyle = lg; q.beginPath(); q.moveTo(m, m); q.lineTo(m + Math.cos(a - hw) * m, m + Math.sin(a - hw) * m); q.lineTo(m + Math.cos(a + hw) * m, m + Math.sin(a + hw) * m); q.closePath(); q.fill();
      }
    });
  }
  function znRainbow(cx, cy, k, v, calm) {
    if (k <= 0.003) return;
    g.save(); g.globalCompositeOperation = 'lighter';
    // 第4.287版：まん中の 光と 虹色の すじ 12本は 1回 描いて 貼る（前は 毎コマ グラデーション 13こ）
    const R0 = 150 + 60 * k, a0 = g.globalAlpha;
    g.globalAlpha = a0 * k; g.drawImage(znCore(), cx - R0, cy - R0, R0 * 2, R0 * 2);
    if (!calm) {
      const rot = 0.3 + ZN.spin * v, R = 130 + 520 * easeOut(v / 0.5);
      g.save(); g.translate(cx, cy); g.rotate(rot); g.drawImage(znRays(), -R, -R, R * 2, R * 2); g.restore();
      g.globalAlpha = a0;
      const q = v / 0.9;
      if (q < 1) {                       // ひろがる 輪（1回）
        const rr = 46 + 250 * easeOut(q), ka = 0.65 * (1 - q) * Math.min(1, k * 3); g.lineWidth = 9 * (1 - 0.5 * q);
        for (let i = 0; i < 12; i++) { g.strokeStyle = `hsla(${ZHUE(i)},100%,66%,${ka})`; g.beginPath(); g.arc(cx, cy, rr, i * TAU / 12, (i + 1) * TAU / 12 + 0.012); g.stroke(); }
      }
      g.restore(); g.save();
      for (let i = 0; i < 14; i++) {     // きらめき（1つずつ 1回 光る）
        const a = hash(i + 3) * TAU, d = 62 + 200 * hash(i + 11) * easeOut(v / 0.8), tw = Math.sin(Math.PI * clamp((v - 0.1 - 0.5 * hash(i + 5)) / 0.6, 0, 1));
        sparkle(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8 - 18 * v, 8 + 8 * hash(i + 7), tw * Math.min(1, k * 2));
      }
    }
    g.restore();
  }
  // 合計の 札（さいご）：w＝札が 出て からの 秒
  function znCard(Z, w, calm, total) {
    const k = sm(w / 0.3), mx = Z.n >= Z.max, cx = W / 2, cy = 226, pw = 336, ph = mx ? 206 : 190, sc = calm ? 1 : backOut(clamp(w / 0.34, 0, 1));
    if (mx) {      // MAX の 光（第4.287版：1回 描いた 絵。前は 毎コマ 舞台 ぜんぶに グラデーション）
      const L = sm(w / 0.5), mi = spr('znmax', 512, 512, (q, w2) => { const m = w2 / 2, k = w2 / 600, rg = q.createRadialGradient(m, m, 10 * k, m, m, 300 * k); rg.addColorStop(0, 'rgba(255,236,170,0.34)'); rg.addColorStop(1, 'rgba(255,200,90,0)'); q.fillStyle = rg; q.fillRect(0, 0, w2, w2); });
      if (L > 0.001) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= L; g.drawImage(mi, cx - 300, cy - 300, 600, 600); g.restore(); }
    }
    if (!calm) { g.save(); g.globalAlpha *= k; confetti(ZCONF, w, sm(w / 0.4), W, H); g.restore(); }
    g.save(); g.globalAlpha *= k; g.translate(cx, cy); g.scale(sc, sc);
    poly([[-pw / 2 + 7, -ph / 2 + 10], [pw / 2 + 7, -ph / 2 + 10], [pw / 2 + 7, ph / 2 + 10], [-pw / 2 + 7, ph / 2 + 10]], 'rgba(0,0,0,0.35)');
    poly([[-pw / 2, -ph / 2], [pw / 2, -ph / 2], [pw / 2, ph / 2], [-pw / 2, ph / 2]], '#f3c95e');
    poly([[-pw / 2 + 6, -ph / 2 + 6], [pw / 2 - 6, -ph / 2 + 6], [pw / 2 - 6, 0], [-pw / 2 + 6, 0]], '#3b2a6e'); poly([[-pw / 2 + 6, 0], [pw / 2 - 6, 0], [pw / 2 - 6, ph / 2 - 6], [-pw / 2 + 6, ph / 2 - 6]], '#2c1f57');
    for (let i = 0; i < 12; i++) { const x = -pw / 2 + 6 + (pw - 12) * i / 12; g.fillStyle = `hsl(${ZHUE(i)},95%,62%)`; g.fillRect(x, -ph / 2 + 6, (pw - 12) / 12 + 0.5, 6); }      // 上の 虹色の 帯
    labelS(mx ? 'MAX達成！！' : 'ポイント特化ゾーン', 0, -ph / 2 + 38, mx ? 30 : 22, mx ? '#ffe34d' : '#f6e7ff', '#1a0f3a', 7);
    g.font = `900 64px ${SERIF}`; const tx = comma(total) + 'P', tw = g.measureText(tx).width, fs = Math.min(64, 64 * (pw - 44) / tw);
    labelS(tx, 0, mx ? 6 : 0, fs, '#ffd65c', '#3a1a08', 12, SERIF);
    labelS('GET！！！', 0, ph / 2 - 32, 28, '#fff6e2', '#3a1a08', 9);
    g.restore();
    if (w > ZN.hold) { g.save(); g.globalAlpha *= sm((w - ZN.hold) / 0.3) * (0.7 + 0.3 * Math.sin(TAU * 0.5 * (w - ZN.hold))); labelS('タップで閉じる', W / 2, H - 34, 15, '#fff6e2', 'rgba(20,10,40,0.8)', 5); g.restore(); }
  }
  // 1コマ（taps＝レバーを 押した 時刻の ならび・u＝いまの 時刻）
  function znDraw(A, Z, taps, u, calm, dim) {
    taps = taps.filter(p => p <= u);                                     // まだ 来て いない 時刻は 数えない（zoneFrame は 先の 分まで わたす）
    const G = A.G, I = A.I, need = znNeed(Z), E = znEnd(Z, taps), np = Math.min(taps.length, need);
    const li = np - 1, lv = li >= 0 ? u - taps[li] : -1, lok = li >= 0 && li < Z.n, failed = li >= 0 && !lok;      // いちばん 新しい 1回：たった 秒・成功か・失敗か
    const app = sm(u / 0.45), rd = np === 0 ? ZN.ready : taps[np - 1] + ZN.cyc, waiting = np < need && u >= rd;
    const rv = lv >= 0 ? lv - ZN.r0 : -1;                                // 結果が 出て からの 秒
    const drop = failed && rv >= 0 ? sm(rv / 0.8) : 0;                   // 失敗：光が 落ちる 0〜1
    const cw = E != null ? u - E : -1, card = cw >= 0 ? sm(cw / 0.3) : 0, top = app * (1 - card);
    g.save(); g.globalAlpha *= app; g.fillStyle = `rgba(12,7,24,${Math.min(0.93, Math.max(dim, 0.8) + 0.07 * drop + 0.06 * card)})`; g.fillRect(0, 0, W, H); g.restore();      // うしろの フィールドは ほとんど 見えない（上の ゲージや ボタンが 字の うしろで じゃまに ならない）
    const s = ZN.artW / G.w, ax = (W - ZN.artW) / 2, ay = ZN.artY, bx = ax + G.ball[0] * s, by = ay + G.ball[1] * s;
    const rk = lok && rv >= 0 ? sm(rv / 0.3) * (1 - sm((rv - 0.8) / 0.6)) : 0;
    g.save(); g.globalAlpha *= app; znRainbow(bx, by, rk, rv, calm); g.restore();
    // レバーの 絵（はじめは 下を 軸に ぽんと 出る）
    const ia = sm((u - 0.2) / 0.3), iz = calm ? 1 : backOut(clamp((u - 0.2) / 0.5, 0, 1));
    const pk = lv < 0 ? 0 : lv < 0.09 ? sm(lv / 0.09) : lok ? 1 - sm((lv - 0.55) / 0.3) : 1;
    if (ia > 0.003) {
      if (waiting || (np === 0 && u > 0.8)) {                            // 押せる 間：玉の まわりが ゆっくり 息を する（1.4秒で 1回）
        const hb = 0.5 + 0.5 * Math.sin(TAU * (u - rd) / 1.4 - 1.2), R = G.ball[2] * s * (1.5 + 0.2 * hb), A = (0.26 + 0.16 * hb) * app * (waiting ? sm((u - rd) / 0.3) : sm((u - 0.8) / 0.4));
        if (A > 0.002) {      // 第4.287版：1回 描いた 光の 絵（前は 毎コマ グラデーション）
          const hi = spr('znhalo', 256, 256, (q, w) => { const m = w / 2, gr = q.createRadialGradient(m, m, m * 0.375, m, m, m); gr.addColorStop(0, 'rgba(255,214,120,1)'); gr.addColorStop(1, 'rgba(255,200,90,0)'); q.fillStyle = gr; q.fillRect(0, 0, w, w); });
          g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= A; g.drawImage(hi, bx - R, by - R, R * 2, R * 2); g.restore();
        }
      }
      // 絵は いちど 別の キャンバス（ZOFF）に 重ねて から 置く：うすく する とき（出はじめ・失敗）に 玉の うしろの 軸が すけて 見えない。失敗は 絵の 形の 中 だけ 暗く（光が 落ちる）
      const pt = 26, ow = Math.ceil(ZN.artW * PX), oh = Math.ceil((G.h + pt) * s * PX), g0 = g;
      if (!ZOFF) ZOFF = document.createElement('canvas'); if (ZOFF.width !== ow || ZOFF.height !== oh) { ZOFF.width = ow; ZOFF.height = oh; }
      const og = ZOFF.getContext('2d'); og.setTransform(1, 0, 0, 1, 0, 0); og.globalAlpha = 1; og.globalCompositeOperation = 'source-over'; og.clearRect(0, 0, ow, oh); og.setTransform(s * PX, 0, 0, s * PX, 0, pt * s * PX);
      g = og; try { znArt(G, I, pk, waiting ? Math.sin(TAU * 1.1 * (u - rd)) : 0, drop); } finally { g = g0; }
      if (drop > 0) { og.setTransform(1, 0, 0, 1, 0, 0); og.globalCompositeOperation = 'source-atop'; og.fillStyle = `rgba(14,10,38,${0.55 * drop})`; og.fillRect(0, 0, ow, oh); }
      g.save(); g.globalAlpha *= app * ia * (1 - 0.3 * card);
      const fy = ay + G.h * s; g.translate(W / 2, fy); g.scale(iz, iz); g.translate(-W / 2, -fy);
      g.drawImage(ZOFF, ax, ay - pt * s, ZN.artW, (G.h + pt) * s);
      g.restore();
      if (lv >= 0 && lv < 0.32) { const q = lv / 0.32; g.save(); g.globalAlpha *= app * (1 - q); g.strokeStyle = 'rgba(255,246,220,0.9)'; g.lineWidth = 3; g.beginPath(); g.arc(bx, by + pk * G.push * s, G.ball[2] * s * (0.9 + 0.5 * easeOut(q)), 0, TAU); g.stroke(); g.restore(); }      // 押した 手ごたえの 輪（小さい）
      if (failed && rv >= 0 && !calm) for (let i = 0; i < 9; i++) {      // 失敗：光の 粒が 下へ 落ちて 消える
        const q = clamp((rv - 0.06 * i) / 0.9, 0, 1); if (q <= 0 || q >= 1) continue;
        g.save(); g.globalAlpha *= app * 0.7 * (1 - q); g.fillStyle = '#9fb4e8'; g.beginPath(); g.arc(bx + (hash(i + 21) - 0.5) * 120, by - 20 + 150 * q * q + 30 * hash(i + 31), 3.2 * (1 - 0.5 * q), 0, TAU); g.fill(); g.restore();
      }
    }
    // 上：名前・合計・ランプ・ひとこと（合計の 札が 出たら 消える）
    if (top > 0.003) {
      g.save(); g.globalAlpha *= top;
      const tk = sm((u - 0.1) / 0.35), ts = calm ? 1 : backOut(clamp((u - 0.1) / 0.4, 0, 1));
      g.save(); g.globalAlpha *= tk; g.translate(W / 2, 46); g.scale(ts, ts);
      labelS('ポイント特化ゾーン', 0, 0, 29, '#ffe9a8', '#3a1408', 9);
      g.restore();
      g.save(); g.globalAlpha *= sm((u - 0.35) / 0.3);
      labelS(`上乗せ ＋${comma(Z.add)}P（${Math.round(Z.rate * 100)}%）・MAX ${comma(Z.start + Z.add * Z.max)}P`, W / 2, 78, 12.5, '#f6e7ff', 'rgba(20,10,40,0.85)', 4);
      let tot = Z.start, bump = 1;
      //   合計は 上乗せの たびに 数字が 回って 上がる（0.55秒）。控えめ（calm）の ときは 回さないで 1回で かわる（数字が 回る 間、その 所の 明るさが こまかく ゆれる ので）
      for (let i = 0; i < np && i < Z.n; i++) { const v = u - taps[i] - ZN.r0 - ZN.cnt[0], c = i < np - 1 ? 1 : calm ? (v >= 0 ? 1 : 0) : sm(v / ZN.cnt[1]); tot += Z.add * c; if (!calm && i === np - 1 && v > 0 && v < 0.7) bump = 1 + 0.14 * Math.sin(Math.PI * v / 0.7); }
      g.save(); g.translate(W / 2, ZN.totalY); g.scale(bump, bump);
      g.font = `900 62px ${SERIF}`; const tx = comma(tot) + 'P', fs = Math.min(62, 62 * 330 / g.measureText(tx).width);
      labelS(tx, 0, 0, fs, drop > 0 ? `rgb(${Math.round(255 - 60 * drop)},${Math.round(214 - 40 * drop)},${Math.round(92 + 60 * drop)})` : '#ffd65c', '#3a1a08', 12, SERIF);
      g.restore();
      for (let i = 0; i < Z.max; i++) {                                  // ランプ 12こ（上乗せ した 数）
        const x = W / 2 + (i - (Z.max - 1) / 2) * 27, v = i < np && i < Z.n ? u - taps[i] - ZN.r0 - ZN.cnt[0] : -1, on = v >= 0, pp = on && v < 0.4 ? 1 + 0.5 * Math.sin(Math.PI * v / 0.4) : 1;
        g.fillStyle = 'rgba(20,10,40,0.7)'; g.beginPath(); g.arc(x, ZN.lampY, 10.5, 0, TAU); g.fill();
        g.fillStyle = on ? `hsl(${ZHUE(i)},95%,${62 - 14 * drop}%)` : '#4a3f66'; g.beginPath(); g.arc(x, ZN.lampY, 8 * pp, 0, TAU); g.fill();
        if (on) { g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.arc(x - 2.4, ZN.lampY - 2.6, 2.4, 0, TAU); g.fill(); }
      }
      const cnt = Math.min(np, Z.n) - (lok && rv < ZN.cnt[0] ? 1 : 0);
      labelS(`上乗せ ${Math.max(0, cnt)}／${Z.max}回`, W / 2, ZN.lampY + 24, 12.5, '#f6e7ff', 'rgba(20,10,40,0.85)', 4);
      g.restore();
      // ひとこと
      if (lok && rv >= 0.36 && rv < 1.3) { const q = rv - 0.36, a = sm(q / 0.12) * (1 - sm((q - 0.7) / 0.24)), z = calm ? 1 : backOut(clamp(q / 0.26, 0, 1)); g.save(); g.globalAlpha *= a; g.translate(W / 2, ZN.msgY - 6 * easeOut(q / 0.9)); g.scale(z, z); labelS(`＋${comma(Z.add)}P上乗せ！`, 0, 0, 31, '#fff2b8', '#b0281e', 9); g.restore(); }
      else if (failed && rv >= 0.3) { g.save(); g.globalAlpha *= sm((rv - 0.3) / 0.3); labelS('上乗せならず…', W / 2, ZN.msgY, 25, '#c9d2ee', 'rgba(20,10,40,0.9)', 7); g.restore(); }
      else if (waiting) { g.save(); g.globalAlpha *= sm((u - rd) / 0.25); labelS(np === 0 ? 'レバーを押して上乗せ！' : np >= Z.max - 1 ? 'あと1回でMAX！' : '続けて押しこめ！', W / 2, ZN.msgY, 21, '#fff6e2', 'rgba(20,10,40,0.9)', 7); g.restore(); }
      // 「タップ」の 札
      if (waiting) {
        const k = sm((u - rd) / 0.25), y = H - 44 + 3 * Math.sin(TAU * 0.9 * (u - rd)), tw = 118, th = 44;
        g.save(); g.globalAlpha *= k; g.translate(W / 2, y);
        poly([[-tw / 2 + 4, -th / 2 + 6], [tw / 2 + 4, -th / 2 + 6], [tw / 2 + 4, th / 2 + 6], [-tw / 2 + 4, th / 2 + 6]], 'rgba(0,0,0,0.3)');
        poly([[-tw / 2, -th / 2], [tw / 2, -th / 2], [tw / 2, th / 2], [-tw / 2, th / 2]], '#f0c25a');
        poly([[-tw / 2 + 4, -th / 2 + 4], [tw / 2 - 4, -th / 2 + 4], [tw / 2 - 4, 0], [-tw / 2 + 4, 0]], '#d23b30'); poly([[-tw / 2 + 4, 0], [tw / 2 - 4, 0], [tw / 2 - 4, th / 2 - 4], [-tw / 2 + 4, th / 2 - 4]], '#b52f27');
        labelS('タップ', 0, 1.5, 27, '#fff6e2', '#3a160c', 7);
        g.restore();
      }
      g.restore();
    }
    if (card > 0) znCard(Z, cw, calm, Z.start + Z.add * Z.n);
  }
  const znZ = o => { const max = Math.max(1, Math.round(+o.max || 12)); return { n: clamp(Math.round(+o.n || 0), 0, max), start: +o.start || 1000, add: +o.add || 2000, max, rate: +o.rate || 0.6 }; };
  // テスト用：時計を 使わないで 1コマ 描く（taps＝押した 時刻の ならび）→ 絵を 使ったか
  async function zoneFrame(cv, o, taps, u, calm, noImg) {
    const A = await znLoad(noImg), Z = znZ(o);
    PX = cv.width / W; g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height); g.setTransform(PX, 0, 0, PX, 0, 0);
    znDraw(A, Z, taps, u, !!calm, o.dim != null ? o.dim : 0.4); g.setTransform(1, 0, 0, 1, 0, 0);
    return !!A.I.back;
  }
  async function zone(cv, o) {
    const A = await znLoad(false), Z = znZ(o), calm = pcCalm(), dim = DIMR[o.bg] != null ? DIMR[o.bg] : 0.4, need = znNeed(Z), taps = [];
    se(o, 'tc_se_luck.m4a', 1, 0);
    await new Promise(done => {
      const q = cv.getContext('2d'), t0 = performance.now(); let tapAt = null, closeAt = null, last = 0;
      const onTap = e => { if (e) { e.preventDefault(); e.stopPropagation(); } tapAt = (performance.now() - t0) / 1000; };
      cv.classList.add('on'); cv.addEventListener('pointerdown', onTap);
      const fr = () => {
        const u = (performance.now() - t0) / 1000, nx = taps.length, rd = nx === 0 ? ZN.ready : taps[nx - 1] + ZN.cyc, E = znEnd(Z, taps);
        if (nx < need) { if (u >= rd && ((tapAt != null && tapAt >= rd - ZN.buf) || u >= rd + ZN.auto)) { taps.push(u); tapAt = null; } }      // レバーを 押しこむ（早めの タップは おぼえて おく・押さない ときは 自動）
        else if (E != null && closeAt == null && ((tapAt != null && tapAt > E + ZN.hold) || u > E + ZN.hold + ZN.close)) closeAt = u;
        if (tapAt != null && u - tapAt > ZN.buf) tapAt = null;
        PX = cv.width / W; g = q; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(PX, 0, 0, PX, 0, 0);
        g.globalAlpha = closeAt != null ? 1 - sm((u - closeAt) / 0.5) : 1; znDraw(A, Z, taps, u, calm, dim); g.globalAlpha = 1;
        taps.forEach((p, i) => {                                         // 音：押した（カコン）→ r0 秒 あとに 結果（上乗せ／失敗）
          if (last < p && u >= p) se(o, 'tc_se_rt_lever.m4a', 0.9, 0);
          if (last < p + ZN.r0 && u >= p + ZN.r0) se(o, i < Z.n ? 'tc_se_zn_up.m4a' : 'tc_se_zn_down.m4a', 1, 0);
        });
        if (E != null && last < E && u >= E) se(o, Z.n >= Z.max ? 'tc_se_doon.m4a' : 'sfx_big.m4a', Z.n >= Z.max ? 1 : BIG_GAIN, 0);      // 合計の 札：デカ的中と 同じ 音・MAX は ドーン！！
        last = u;
        if (closeAt != null && u > closeAt + 0.52) { cv.removeEventListener('pointerdown', onTap); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); cv.classList.remove('on'); done(); return; }
        requestAnimationFrame(fr);
      };
      requestAnimationFrame(fr);
    });
    return { taps: taps.slice(), total: Z.start + Z.add * Z.n };
  }
  // ================= 激馬熱馬（第4.175版）=================
  //   まさちゃん 2026/11/15 13:56「トレーニングセンターに激馬熱馬当選を追加　1/299999 … 新しいプチュン一個目の動画と同じ速度、線の細さで線を赤と金で作成 …
  //     ボタン抽選演出：当選した瞬間にいきなり画面プチュンして、ブラックアウト、天国のような画面に切り替わり、上から40000Pと書かれた立体の文字が降りてきて、
  //     40、00、0Pでそれぞれを色々な角度から映すカットが入って、テデーンとデカ文字で40000P獲得と出てきて終わり！
  //     パチンコ抽選演出：1/299999に抽選した瞬間に馬バレのところがプチュンして、激馬熱馬が表示される　保留結果を見る、で天国のような画面に切り替わり…（同じ）」
  //   14:04「プチュンの音は、動画の音にかなり近く作成して！」
  //   ・新しい プチュン（gkLine）：見本の 動画を 1コマずつ 測った 形（30コマ／秒で 7コマ＝0.233秒）。太く 明るい 横一本（はじめの 0.043秒は うしろが まだ 見える）→ 真っ暗の 上で
  //     線が 細く・暗く なって 消える。まん中に 星の 形の 光（小さく なって いく）。色は 赤と 金（芯＝白っぽい 金・まわり＝赤）。線の 太さは 見本と 同じ 割合（横幅 582 に 対して 48→28→11→9）
  //   ・音は 1.67秒で ぷつっと 切れる ＝ そこまで 真っ暗（GK.dark）→ 天国の 場面へ。第4.245版（まさちゃん 2026/11/29 11:50〜12:09「オリジナルで作成してみて」→「やっぱりAにして！」）：
  //     テンゲルの オリジナルの 音「電撃ブラックアウト」（tc_se_gk_pchun2.m4a：kisekae/tc/snd/sfx_pchun_alt.py の A：バチィッ → 電気が 落ちる → 暗闇で キィィン↗ → 1.67秒で プツン・切れる 所は なめらか）。
  //     前の 音（tc_se_gk_pchun.m4a：sfx_geki.py・見本の 動画の 音に 近づけた もの）は アプリに 入れない（もとの フォルダには 残す：assets_dir.py）
  //     第4.251版（まさちゃん 2026/11/30 00:56「やっぱり激馬熱馬のプチュン音のやつAじゃなくてCにして！」）：同じ 道具の C「重低音インパクト」（tc_se_gk_pchun3.m4a：ズドンッ ＋ パキッ ＋ ヒュッ
  //     ＋ ゴゴゴ → 暗闇で 重い うなりが 開いて いく ＋ 心臓の ドクン…ドクン → 1.67秒で 無音・切れる 所は なめらか）。A（tc_se_gk_pchun2.m4a）は アプリに 入れない（もとの フォルダには 残す）
  //   ・天国の 場面＝動画（tc_gk_film2.mp4：kisekae/tc/geki_film.py が 天国の 絵の 上に 3D の「40000P」を 1コマずつ 描いて 作る。1170×1842・2.4秒・30コマ／秒・音なし）。
  //     置き方は 爆発の 動画（上の BOOM）と 同じ：演出の キャンバスの 下の 幕（.tcgk）の 中の <video>。キャンバスは 動画の 間 うしろを ぬらない
  //     14:58「40000Pの全体が見える前に、40、00、0Pのカットイン入れて！全体が見える時は背景切れてもいいからもっとアップにして迫力ある演出にして！」
  //     → 0〜0.6秒「40」（上から 降りて きて 止まる）／0.6〜1.07「00」／1.07〜1.5「0P」／1.5秒〜 ぜんぶ（近くから 一気に 引いて ドーンと 止まる：字は ななめに 画面の 上 2/3 いっぱい。さいごの コマで 止まる）。
  //       音は tc_se_gk_heaven.m4a（カットで シャキーン・ぜんぶが 見える ときに ドーン）
  //   ・1.97秒（GK.text）：テ・デーン！（tc_se_gk_tedeen.m4a）と いっしょに デカ文字「40000P」「獲得」が 手前から 寄って くる（テ＝出はじめ・デーン＝着く：0.17秒 あと）。字は 画面の 下 1/3（3D の 下）。
  //     少し 大きい 所（1.6倍）から すっと ちぢみながら はっきり する（うすい うちに ほぼ ちぢみ おわる）→ 着いた あと 小さく 1回 はずむ（3%）。
  //     はじめは 2.3倍から 大きく ちぢむ 形だった：字の 赤い ふち・白い ふち・金の 字が 下 1/3 の 同じ 所を 何回も 通って、ぜんぶが 見える 場面の 引く 動きと 合わせて
  //     光の 点めつの 決まりの ぎりぎり（1秒に 4回 以上 点めつ する 点が 画面の 9.9%）だった → この 形で 2% ほど（test_tc_geki_flash.py）
  //   ・とじる：着いて から 1.1秒 たてば タップで・タップが なければ 3.5秒で（play の 決まり）
  //   ・動画が ない・流れない（1.0秒 待つ：GK.wait）とき、「演出を控えめにする」・iPhone の「視差効果を減らす」（calm）の とき：動画の さいごの コマの 絵（tc_gk_end2.webp）を 出して 字（控えめは 飛びこまない・
  //     動画が 途中で 止まった とき（アプリが うしろに 回った など：動きはじめて から デカ文字の 時刻 ＋ 0.8秒 たっても そこまで 進まない）も さいごの コマの 絵に かえて 字を 出す（演出が 止まった ままに ならない）。
  //     動画は はじめに 一度 起こして おく（gkWake：PUSH は 押した 指の 中＝天国の 1.67秒 前・「保留結果を見る」からは 0.3秒 前）。iPhone は 起こして いない 動画を 流しはじめる までに
  //     時間が かかる ことが ある ので、流れはじめるのを 1.0秒まで 待つ（その 間は 暗い まま。前は 0.5秒：zip の 中身を 重い 画面〈3倍〉で 動かした とき「保留結果を見る」からの 動画が 間に 合わず、絵に かわった）。
  //     おくれて 流れはじめても さいごまで 流す（止まったか どうかは 動きはじめた 時から 数える。前は 天国が 出た 時から 数えて いて、おくれた 分 だけ 早く 絵に かわった）
  //     天国の 音は 動画が 動きはじめた 時に 鳴らす（絵の カットと 音が ずれない・動画が 流れない ときは 鳴らない）
  //     プチュンの 線と 音・天国の 音は なし＝テデーン だけ）。絵も ない ときは 暗い 舞台に 字 だけ
  //   ・o.puchun＝false（お世話チャレンジの「保留結果を見る」から）：プチュンは なし（馬バレの 所で もう 見せた）。すっと 暗く して 0.3秒で 天国の 場面
  const GK = { film: 'tc_gk_film2.mp4', end: 'tc_gk_end2.webp', sePc: 'tc_se_gk_pchun3.m4a', seHv: 'tc_se_gk_heaven.m4a', seTd: 'tc_se_gk_tedeen.m4a', v: 40000,
    line: 0.243, dim: 0.043, dark: 1.67, darkNo: 0.3, calm: 0.4, fade: 0.12, len: 2.4, text: 59 / 30, land: 0.17, wait: 1.0, stall: 0.8, still: 0.6, hold: 0.5 };
  // プチュンの 線：[時（秒）, 明るさが 半分に なる 太さ, 1割に なる 太さ, 明るさ, まん中の 光の 大きさ]（太さ・大きさは 見本の 画素：横幅 582 の とき）
  const GKL = [[0, 48, 81, 1, 50], [0.043, 28, 55, 0.98, 33], [0.077, 11, 31, 0.83, 22], [0.110, 9, 26, 0.66, 18], [0.143, 9, 24, 0.56, 15], [0.177, 9, 18, 0.38, 11], [0.210, 9, 14, 0.16, 6], [0.243, 9, 12, 0, 3]];
  function gkAt(u) {                    // u 秒の 線の 形（コマの 間は なめらかに つなぐ）。おわって いれば null
    if (!(u >= 0) || u >= GK.line) return null;
    let i = 0; while (i + 2 < GKL.length && u >= GKL[i + 1][0]) i++;
    const a = GKL[i], b = GKL[i + 1], q = clamp((u - a[0]) / (b[0] - a[0]), 0, 1);
    return [1, 2, 3, 4].map(j => a[j] + (b[j] - a[j]) * q);
  }
  // q（2D の 描く 先）の (cx,cy) を まん中に、左右 hw まで のびる 赤と 金の 線と まん中の 光を 足す（'lighter'）。返り値＝明るさ 0〜1。
  //   お世話チャレンジの 馬バレ（tc_drop.js）も これを 使う（丸の 中に 切りぬいて）
  function gkLine(q, cx, cy, hw, u) {
    const L = gkAt(u); if (!L) return 0;
    const k = hw * 2 / 582, I = L[2], ht = Math.max(1.5, L[1] * k * 0.58), a = clamp(L[0] / (L[1] * 1.16), 0.05, 0.9) / 2, r = Math.max(1, L[3] * k);
    q.save(); q.globalCompositeOperation = 'lighter';
    let gr = q.createLinearGradient(0, cy - ht, 0, cy + ht);      // 線：外＝赤 → 金 → 芯は 白っぽい 金
    gr.addColorStop(0, 'rgba(255,24,16,0)'); gr.addColorStop(0.5 - a, `rgba(255,44,24,${0.55 * I})`); gr.addColorStop(0.5 - a * 0.5, `rgba(255,176,48,${0.9 * I})`); gr.addColorStop(0.5, `rgba(255,246,206,${I})`);
    gr.addColorStop(0.5 + a * 0.5, `rgba(255,176,48,${0.9 * I})`); gr.addColorStop(0.5 + a, `rgba(255,44,24,${0.55 * I})`); gr.addColorStop(1, 'rgba(255,24,16,0)');
    q.fillStyle = gr; q.fillRect(cx - hw, cy - ht, hw * 2, ht * 2);
    const F = Math.min(1, I * 1.6);      // まん中の 光：丸い 光 ＋ 横・たて・ななめの すじ（星の 形）
    gr = q.createRadialGradient(cx, cy, 0, cx, cy, r * 2.3);
    gr.addColorStop(0, `rgba(255,252,236,${F})`); gr.addColorStop(0.3, `rgba(255,214,110,${0.85 * F})`); gr.addColorStop(0.62, `rgba(255,70,30,${0.4 * F})`); gr.addColorStop(1, 'rgba(255,30,16,0)');
    q.fillStyle = gr; q.beginPath(); q.arc(cx, cy, r * 2.3, 0, TAU); q.fill();
    for (const [rot, len, wd, al] of [[0, 6.4, 0.36, 0.9], [Math.PI / 2, 2.4, 0.3, 0.8], [-0.62, 3.4, 0.24, 0.6]]) {
      q.save(); q.translate(cx, cy); q.rotate(rot); q.scale(len, wd);
      const sg = q.createRadialGradient(0, 0, 0, 0, 0, r); sg.addColorStop(0, `rgba(255,250,224,${al * F})`); sg.addColorStop(0.5, `rgba(255,190,70,${0.5 * al * F})`); sg.addColorStop(1, 'rgba(255,60,24,0)');
      q.fillStyle = sg; q.beginPath(); q.arc(0, 0, r, 0, TAU); q.fill(); q.restore();
    }
    q.restore(); return I;
  }
  function gkOpen(cv) {                 // 幕（黒）と 動画・さいごの コマの 絵を 用意する（まだ 見せない）
    const st = cv.parentNode, el = document.createElement('div'), v = document.createElement('video'), im = new Image(), gk = { el, v, im, dead: false, woke: false, gone: false, imOk: false };
    el.className = 'tcgk'; el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;background:#000;pointer-events:none;opacity:0';
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'auto'; v.loop = false;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.setAttribute('aria-hidden', 'true');
    const fill = 'position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;display:block';
    v.style.cssText = fill + ';background:#000'; im.style.cssText = fill + ';opacity:0'; im.alt = '';
    v.addEventListener('error', () => { gk.dead = true; });
    im.onload = () => { gk.imOk = true; }; im.onerror = () => { gk.imOk = false; };
    try { v.src = AP(GK.film); v.load(); } catch (e) { gk.dead = true; }
    im.src = AP(GK.end);
    el.appendChild(v); el.appendChild(im); st.insertBefore(el, cv);
    return gk;
  }
  function gkWake(gk) {                 // タップの 中で 一度 動かして 止めて おく（iPhone で あとから すぐ 再生できる ように：爆発の 動画 bmWake と 同じ）
    if (!gk || gk.woke || gk.dead) return; gk.woke = true;
    try { const q = gk.v.play(); if (q && q.catch) q.catch(() => {}); gk.v.pause(); } catch (e) { /* なし */ }
  }
  function gkGo(gk) {                   // 動画を 流しはじめる → 流しはじめたら true
    if (!gk || gk.dead || gk.gone) return false;
    try { gk.v.currentTime = 0; } catch (e) { /* なし */ }
    let q = null; try { q = gk.v.play(); } catch (e) { gk.dead = true; return false; }
    if (q && q.catch) q.catch(() => { gk.dead = true; });
    return true;
  }
  function gkClose(gk) {
    if (!gk || gk.gone) return; gk.gone = true;
    try { gk.v.pause(); gk.v.removeAttribute('src'); gk.v.load(); } catch (e) { /* なし */ }
    gk.el.remove();
  }
  function gkWord(txt, x, y, size) {     // デカ文字：金の 字・赤い ふち・白い 外ふち・下に 影（明るい 天国の 上でも はっきり 読める）
    g.font = `900 ${size}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(96,16,0,0.5)'; g.lineWidth = size * 0.34; g.strokeText(txt, x, y + size * 0.06);
    g.strokeStyle = '#fffdf2'; g.lineWidth = size * 0.27; g.strokeText(txt, x, y);
    g.strokeStyle = '#9a0f0c'; g.lineWidth = size * 0.155; g.strokeText(txt, x, y);
    const gf = g.createLinearGradient(0, y - size * 0.46, 0, y + size * 0.46); gf.addColorStop(0, '#fffbe2'); gf.addColorStop(0.5, '#ffe060'); gf.addColorStop(1, '#ffa51a');
    g.fillStyle = gf; g.fillText(txt, x, y);
  }
  function gkWordsArt(txt) {             // 「40000P」「獲得」（第4.287版：1回 描いた 絵。はじめに 1.6倍から ちぢむ ので 少し 細かく）
    const X0 = -215, X1 = 215, Y0 = -125, Y1 = 135, qs = Math.max(0.2, PX * 1.25);
    const im = spr('gkw|' + txt + '|' + Math.round(qs * 100), (X1 - X0) * qs, (Y1 - Y0) * qs, q => {
      q.scale(qs, qs); q.translate(-X0, -Y0);
      q.font = `900 80px ${SANS}`; const w1 = q.measureText(txt).width, k1 = Math.min(1, 330 / Math.max(1, w1));
      q.save(); q.translate(0, -44); q.scale(k1, k1); gkWord(txt, 0, 0, 80); q.restore();
      gkWord('獲得', 0, 44, 88);
    });
    return [im, -X0, -Y0, X1 - X0, Y1 - Y0];
  }
  const GKCONF = ['#ffd65c', '#ff6a5c', '#fff4cf', '#6ad8ff', '#b98cff', '#7be08a'];
  function gkTelop(v, val, calm) {       // テ（v＝0）から v 秒め：「40000P」「獲得」（画面の 下 1/3：上 2/3 は 3D の「40000P」）
    if (v < 0) return;
    const cx = W / 2, cy = 512, T = GK.land;
    let s, a;
    if (calm) { s = 1; a = sm(v / 0.4); }
    else if (v < T) { const q = v / T, r = 1 - q; s = 1 + 0.6 * r * r * r; a = sm((q - 0.15) / 0.75); }      // 1.6倍 → 1倍（はじめに 速く ちぢむ）・はっきり するのは おくれて（うすい うちに ちぢみ おわる）
    else { const q = clamp((v - T) / 0.26, 0, 1); s = 1 + 0.03 * Math.sin(Math.PI * q) * (1 - q); a = 1; }      // 着いた あと：小さく 1回 はずむ
    const L = calm ? sm(v / 0.6) : sm((v - T * 0.6) / 0.35);      // うしろの 光（着く ころから 上がる だけ）
    if (L > 0.001) {      // 第4.287版：1回 描いた 光の 絵（前は 毎コマ 舞台 ぜんぶに グラデーション）
      const gi = spr('gkglow', 512, 512, (q, w) => { const m = w / 2, k = w / 600, gl = q.createRadialGradient(m, m, 10 * k, m, m, 300 * k);
        gl.addColorStop(0, 'rgba(255,246,210,0.5)'); gl.addColorStop(0.5, 'rgba(255,214,120,0.22)'); gl.addColorStop(1, 'rgba(255,190,80,0)'); q.fillStyle = gl; q.fillRect(0, 0, w, w); });
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= L; g.drawImage(gi, cx - 300, cy - 300, 600, 600); g.restore();
    }
    if (!calm) {
      confetti(GKCONF, Math.max(0, v - T), sm((v - T) / 0.5), W, H);      // 紙ふぶき（着いて から）
      const q = (v - T) / 0.6; if (q > 0 && q < 1) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,240,180,${0.5 * (1 - q)})`; g.lineWidth = 8 - 6 * q;
        g.beginPath(); g.ellipse(cx, cy, 150 + 240 * easeOut(q), 90 + 150 * easeOut(q), 0, 0, TAU); g.stroke(); g.restore(); }      // 着いた ときの 光の 輪（1回）
    }
    const [wi, ox, oy, iw, ih] = gkWordsArt(String(Math.round(val)) + 'P');      // 第4.287版：1回 描いた 絵（前は 毎コマ 字を 8回 と グラデーション 2こ）
    g.save(); g.globalAlpha *= a; g.translate(cx, cy); g.scale(s, s); g.drawImage(wi, -ox, -oy, iw, ih);
    g.restore();
    for (let i = 0; i < 10; i++) {       // きらめき（字の まわり：ゆっくり 光る）
      const ang = i / 10 * TAU + 0.5 * hash(i + 21), x = cx + Math.cos(ang) * (170 + 22 * hash(i + 25)), y = cy + Math.sin(ang) * (84 + 16 * hash(i + 28));
      const q = calm ? 0.5 : 0.5 + 0.5 * Math.sin(TAU * (v / (1.6 + 0.9 * hash(i + 31)) + hash(i + 23)));
      sparkle(x, y, (8 + 10 * hash(i + 33)) * (0.35 + 0.65 * q), 0.9 * L * (0.3 + 0.7 * q));
    }
  }
  // ためす 用：激馬熱馬の キャンバスの 1コマを 描く（時計を 使わない）。part＝'pc'（プチュン：はじめから v 秒め。うしろの 絵は 下の キャンバスに 置いて おく）・'telop'（テ から v 秒め）
  function gkFrame(cv, part, v, calm) {
    PX = cv.width / W; g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height); g.setTransform(PX, 0, 0, PX, 0, 0);
    if (part === 'pc') { g.fillStyle = `rgba(0,0,0,${v < GK.dim ? 0.45 : 1})`; g.fillRect(0, 0, W, H); gkLine(g, W / 2, H / 2, W / 2, v); }
    else gkTelop(v, GK.v, !!calm);
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  async function geki(cv, o) {
    o = o || {};
    const calm = pcCalm(), pcOn = !!o.puchun && !calm, val = +o.v > 0 ? +o.v : GK.v, gk = gkOpen(cv);
    const T0 = pcOn ? GK.dark : calm ? GK.calm : GK.darkNo, FD = calm ? 0.4 : GK.fade;      // 天国が 出はじめる 時・出る 速さ
    if (pcOn) se(o, GK.sePc, 1, 0);
    if (!calm) gkWake(gk);      // 動画を 起こして おく（PUSH は 押した 指の 中で ここまで 来る・「保留結果を見る」からも：起こして いない 動画は 流れはじめるのが おそい）
    let hv = null, mode = null, textAt = null, hvSe = false, mv = null;      // mv＝動画が 動きはじめた 時
    const R = { calm, puchun: pcOn, mode: null, hv: null, mv: null, textAt: null };      // ためす 用（TCFX.gkState）
    GKS = R;
    try {
      await play(cv, Object.assign({}, o, { tapMin: 1e9 }), (u, st) => {
        // 黒い 幕：プチュンの 間と 真っ暗の 間（プチュン なしの ときは すっと 暗く）→ 天国が 出たら うすく なる
        let black = pcOn ? (u < GK.dim ? 0.45 : 1) : sm(u / (T0 * 0.8));
        if (hv != null) black *= 1 - sm((u - hv) / FD);
        if (black > 0.003) { g.fillStyle = `rgba(0,0,0,${black})`; g.fillRect(0, 0, W, H); }
        if (pcOn) gkLine(g, W / 2, H / 2, W / 2, u);
        // 天国の 場面：動画を 流す（控えめ・動画が ない ときは さいごの コマの 絵）
        if (hv == null && u >= T0) {
          hv = u; R.hv = u;
          if (!calm && gkGo(gk)) mode = 'film'; else { mode = 'still'; gk.im.style.opacity = '1'; }
          gk.el.style.opacity = '1';
        }
        if (mode === 'film' && !hvSe && gk.v.currentTime > 0) { hvSe = true; se(o, GK.seHv, 1, 0); }      // 天国の 音：動画が 動きはじめた 時に 鳴らす（絵の カットと 音の シャキーンが ずれない）
        if (mode === 'film' && mv == null && gk.v.currentTime > 0.02) { mv = u; R.mv = u; }
        if (mode === 'film' && mv == null && (gk.dead || u > hv + GK.wait)) { mode = 'still'; gk.im.style.opacity = '1'; }      // 動かない（GK.wait 秒 待った）：絵に かえる
        if (mode === 'film' && mv != null && textAt == null && u > mv + GK.text + GK.stall) { mode = 'still'; gk.im.style.opacity = '1'; }      // 途中で 止まった（アプリが うしろに 回った など）：さいごの コマの 絵に かえて 先へ（止まった ままに しない）
        if (mode === 'film' && gk.v.ended && gk.imOk) gk.im.style.opacity = '1';      // 流れ おわった：同じ 絵（さいごの コマ）を 上に
        R.mode = mode;
        // テ・デーン！と デカ文字
        if (textAt == null && hv != null && (mode === 'film' ? (gk.v.currentTime >= GK.text - 0.02 || gk.v.ended) : u >= hv + (calm ? 0.5 : GK.still))) { textAt = u; R.textAt = u; se(o, GK.seTd, 1, 0); }
        if (textAt != null) gkTelop(u - textAt, val, calm);
        if (st.closeAt != null) gk.el.style.opacity = String(Math.max(0, 1 - sm((u - st.closeAt) / 0.5)));      // とじる：幕も いっしょに 消える
        return { end: textAt != null ? textAt + GK.land + GK.hold : null, cover: black >= 0.999 || hv != null };      // 第4.287版：真っ暗・天国の 幕（黒と 動画）
      });
    } finally { gkClose(gk); }
    return val;
  }
  let GKS = null;
  function preload(th) { rtLoad(th || 'normal'); ['tk_door_closed.webp', 'tk_door_open.webp', 'tk_ticket.webp', 'tk_coin.webp', TELOP.src].forEach(img); }
  // 第4.287版：当たりが 決まった とき（お世話チャレンジ・射的抽選の 保留）に、その 演出の 絵を 先に 読んで ほどいて おく（「保留結果を見る」で すぐ・なめらかに 出る）
  function warm(z) {
    if (!z) return;
    try {
      if (z.k === 'rt') { rtLoad(z.tier || 'normal'); if (z.tier && z.tier !== 'normal') img(TELOP.src); }
      else if (z.k === 'tk' || z.k === 'ct') { ['tk_door_closed.webp', 'tk_door_open.webp', z.k === 'ct' ? 'tk_coin.webp' : 'tk_ticket.webp'].forEach(img); pcParse(); }
      else if (z.k === 'zn') znLoad();
    } catch (e) { /* なし */ }
  }
  return { roulette, ticket, zone, zoneFrame, puchun, preload, warm, idle: pcWarm, covers: cv => CURT > 0 || (COVER && (!cv || cv.classList.contains('on'))), _spr: SPR, _pc: { parse: pcParse, paint: pcPaint, PV }, PCH, TELOP, BOOM, bigFrame, ZN, geki, GK, GKL, gkLine, gkFrame, get gkState() { return GKS; }, zoneInfo: (o, taps) => { const Z = znZ(o); return { need: znNeed(Z), end: znEnd(Z, taps || []), total: Z.start + Z.add * Z.n }; } };
})();
window.TCFX = TCFX;
