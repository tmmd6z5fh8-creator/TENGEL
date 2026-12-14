// ウルトラパックの 動く 壁紙「moon」（kisekae/ultra/gl_conv.py が 見本ページから 作る：手で 直さない）
(function () {
  'use strict';
  const KSGL = window.KSGL = window.KSGL || {};
  KSGL['moon'] = function (stage, base, ctl) {
    ctl = ctl || {};
    const B = n => base + String(n).replace(/^theme\//, 't_');
    const OFF = [], OBS = [];
    const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); OFF.push(() => t.removeEventListener(ev, fn, o)); };
    const IntersectionObserver = window.IntersectionObserver ? function (cb, o) { const x = new window.IntersectionObserver(cb, o); OBS.push(x); return x; } : undefined;
    const ResizeObserver = window.ResizeObserver ? function (cb) { const x = new window.ResizeObserver(cb); OBS.push(x); return x; } : undefined;
    const cv = document.createElement('canvas'); cv.width = 4; cv.height = 2; cv.setAttribute('aria-hidden', 'true'); stage.appendChild(cv);
    const msg = { style: {}, get textContent() { return ctl.err || ''; }, set textContent(v) { ctl.err = String(v || ''); try { if (ctl.err && ctl.fail) ctl.fail(ctl.err); } catch (e) { } } };
    on(cv, 'webglcontextlost', e => { e.preventDefault(); ctl.lost = true; try { if (ctl.onLost) ctl.onLost(); } catch (x) { } });
    let API = null;
    main: {
    const REDUCE = !!ctl.reduce || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const fail = t => { msg.textContent = t; msg.style.display = ''; };
    const opts = { alpha: false, antialias: false, depth: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'low-power' };
    const gl = cv.getContext('webgl2', opts) || cv.getContext('webgl', opts);
    if (!gl) { fail('この ブラウザでは 動かせないよ（WebGL が 使えない）'); break main; }
    const GL2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;

    // ---- 計算の 道具 ----
    const TAU = Math.PI * 2;
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
    const sm = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
    const sm5 = v => { v = clamp(v, 0, 1); return v * v * v * (v * (v * 6 - 15) + 10); };
    const lerp = (a, b, u) => a + (b - a) * u;
    const mul32 = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const hsh = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const bump = (t, a, d) => { const u = (t - a) / d; return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; };       // 0→1→0
    const bump2 = (t, a, d) => { const v = bump(t, a, d); return v * v; };                                          // 0→1→0（動き出しと 止まりも なめらか）
    const win = (t, a, b, ri, fo) => sm((t - a) / ri) * (1 - sm((t - (b - fo)) / fo));                          // a〜b の 間 1（入り ri・出 fo）
    const backOut = u => { u = clamp(u, 0, 1) - 1; return 1 + 2.70158 * u * u * u + 1.70158 * u * u; };
    const trap = (u, a) => { u = clamp(u, 0, 1); const v = 1 / (1 - a); return u < a ? v * u * u / (2 * a) : u > 1 - a ? 1 - v * (1 - u) * (1 - u) / (2 * a) : v * (u - a / 2); };
    const SW = 1958, SH = 803, NT = 5;                // 絵の 大きさ・重みの 絵の 枚数
    let C = null;
    // 動かす 所の 位置（絵の 上の 点）
    const HEADP = [590, 492], BODYC = [775, 450], LEGP = [446, 466], EARP = [420, 335, 585, 305], SCARFP = [646, 410];
    const SUN = [1612, 386];                           // 神様馬の 国（夕日）：カードと ちょうちょが 消える／出て くる 所
    const EYEL = [520, 425], EYER = [620, 382];

    // ======== 時間だけで 決まる 予定（同じ 時間なら いつも 同じ 動き）========
    const lastBefore = (L, t) => { let lo = 0, hi = L.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (L[m].t <= t) { r = m; lo = m + 1; } else hi = m - 1; } return r; };
    const cr = (p0, p1, p2, p3, u, o) => {       // Catmull-Rom
      const u2 = u * u, u3 = u2 * u;
      for (let k = 0; k < 2; k++) o[k] = 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u3);
    };
    // 点を つないだ なめらかな 道（長さで 進められる ように 表を 作る）
    const arcTable = pts => {
      const S = [], o = [0, 0];
      for (let i = 1; i < pts.length - 2; i++) for (let j = 0; j < 16; j++) { cr(pts[i - 1], pts[i], pts[i + 1], pts[i + 2], j / 16, o); S.push(o[0], o[1]); }
      S.push(pts[pts.length - 2][0], pts[pts.length - 2][1]);
      const cum = [0]; for (let i = 2; i < S.length; i += 2) cum.push(cum[cum.length - 1] + Math.hypot(S[i] - S[i - 2], S[i + 1] - S[i - 1]));
      return { S: new Float32Array(S), cum: new Float32Array(cum), L: cum[cum.length - 1] };
    };
    const pathAt = (P, s, o) => {
      const c = P.cum; let lo = 0, hi = c.length - 1;
      s = clamp(s, 0, P.L);
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= s) lo = m; else hi = m; }
      const f = c[hi] > c[lo] ? clamp((s - c[lo]) / (c[hi] - c[lo]), 0, 1) : 0;
      o.x = lerp(P.S[lo * 2], P.S[hi * 2], f); o.y = lerp(P.S[lo * 2 + 1], P.S[hi * 2 + 1], f);
    };
    const tq = { x: 0, y: 0 }, tq2 = { x: 0, y: 0 };
    let GO = null, BACK = null, XS = 0, XE = 0, ROT0 = 0;   // カードの 行きの 道・帰りの 道（光の 道に そう）
    const LP = { dx: 18, dy: 2, s: 0.95, pitch: 0.3 };       // 手もとから うかんだ 所（手もとの カードから 右へ 少し）
    // 飛ぶ 間は 横向き：カードの 上は 幻の馬の 方（左）・道の かたむきに 合わせて 少し 傾く
    const flyRot = phi => -Math.PI / 2 + 0.8 * clamp(phi, -0.75, 0.75);
    let HOVER = null, BOFF = [13, -41];                      // ちょうちょの 顔の まわりの 足もとの 位置・足もとから 体の まん中まで
    const BSC = 1.1, BLOW = [0.9, 0.42];                     // ちょうちょの 大きさ（顔の 前：前より 一回り 大きく）・ふきとばされる 向き（右の 鼻煙の 向き）
    const buildPaths = () => {
      const L = C.trail.line, H = C.handCard, p0 = [H[0] + LP.dx, H[1] + LP.dy], pts = [p0, p0];
      for (const [x, y] of L) if (x >= 690) pts.push([x, y - 16]);
      pts.push([1604, 444], [1610, 426], [1612, 405], [SUN[0], SUN[1]], [SUN[0], SUN[1]]);
      GO = arcTable(pts);
      BACK = arcTable(pts.slice().reverse());
      XS = p0[0]; XE = L[L.length - 1][0] + 10;
      pathAt(GO, 0, tq); pathAt(GO, 60, tq2); ROT0 = flyRot(Math.atan2(tq2.y - tq.y, tq2.x - tq.x));
      // ちょうちょの 体の まん中：右の ほっぺの 横 → 右目の 上で のぞく → おでこの 上から 見下ろす → 右の ほっぺ → 右の 鼻の 前（ここで「ふんっ」と ふかれる）
      BOFF = [C.bfly.glow[0] - C.bfly.anchor[0], C.bfly.glow[1] - C.bfly.anchor[1]];
      HOVER = [[738, 352], [686, 318], [618, 300], [690, 400], [668, 448]].map(p => [p[0] - BOFF[0] * BSC, p[1] - BOFF[1] * BSC]);
    };
    // ---- 出来事：カードの 旅（CT：9.6〜16.6秒に 1回）・ちょうちょの お見まい（BV：15〜20秒に 1回）。それぞれ べつべつに 来る ----
    const CT = [], BV = []; let ctT = 3.0, bvT = 11.0; const trR = mul32(733), bvR = mul32(311);
    // カードの 旅（約8.9秒）：うかぶ 0.4秒 → 行き 2.45秒 → 神様馬の 国 3.0〜3.2秒 → 帰り 2.45秒 → 手もとへ 0.45秒
    //   （第4.286版・まさちゃん 2026/12/14 15:50「幻の馬のカード神様馬のエリアに行ったら3秒は帰ってこないようにして！」：神様馬の 国に いる 間 0.45〜0.65秒 → 3.0〜3.2秒）
    const makeTrip = (t0, r) => {
      const tL = t0 + 0.4, Dgo = 2.45, tGone = tL + Dgo, tRet = tGone + lerp(3.0, 3.2, r()), Dback = 2.45, tLand = tRet + Dback, tE = tLand + 0.45;
      return { t: t0, tL, tGone, tRet, tLand, tE, Dgo, Dback, sd: r() * 1000, spin: r() < 0.5 ? 1 : -1 };
    };
    // ちょうちょ（約11秒）：夕日から 来て 幻の馬の 顔の まわりを 見て、鼻の 前で「ふんっ」と ふかれて 帰る
    const makeVisit = (t0, r) => {
      const inPts = [SUN, SUN, [1430, lerp(300, 330, r())], [1180, lerp(250, 285, r())], [950, lerp(260, 300, r())], [820, 340], HOVER[0], HOVER[0]];
      const IN = arcTable(inPts), HV = arcTable([HOVER[0], HOVER[0], HOVER[1], HOVER[2], HOVER[3], HOVER[4], HOVER[4]]);
      const bx = HOVER[4][0] + BLOW[0] * 86, by = HOVER[4][1] + BLOW[1] * 86;
      const outPts = [[bx, by], [bx, by], [880, 470], [1120, lerp(320, 350, r())], [1400, lerp(320, 350, r())], SUN, SUN];
      const OUT = arcTable(outPts);
      const tIn = t0 + clamp(IN.L / 280, 3.2, 4.2), tHv = tIn + 2.9, tHuff = tHv + 0.55, tBlown = tHuff + 0.7, tE = tBlown + clamp(OUT.L / 300, 2.8, 3.6);
      const B = { t: t0, tIn, tHv, tHuff, tBlown, tE, IN, HV, OUT, sd: r() * 1000 };
      planTurns(B); return B;
    };
    // ちょうちょの 向き（1 ＝ 左向き〈元の 絵〉・-1 ＝ 右向き）：右へ 進む 時は 右向き・顔の 前では 幻の馬の 方（左）。
    //   新しい 向きに 0.2秒 進んだら 0.3秒で くるっと 回る（ぱっと 反対向きに ならない）
    const TURN = 0.3;
    const wantFace = (B, t, prev) => {
      if (t >= B.tIn - 0.3 && t < B.tHuff) return 1;
      visitPos(B, t, tq); visitPos(B, Math.min(B.tE, t + 0.12), tq2);
      const vx = tq2.x - tq.x; return vx > 1.5 ? -1 : vx < -1.5 ? 1 : prev;
    };
    const planTurns = B => {
      const turns = []; let cur = wantFace(B, B.t, 1), cand = cur, since = B.t; B.face0 = cur;
      for (let t = B.t; t < B.tE - 0.2; t += 0.05) {
        const w = wantFace(B, t, cur);
        if (w === cur) { cand = cur; continue; }
        if (w !== cand) { cand = w; since = t; }
        else if (t - since >= 0.2 && (!turns.length || since >= turns[turns.length - 1].t + TURN)) { turns.push({ t: since, from: cur, to: w }); cur = w; }
      }
      B.turns = turns;
    };
    const faceAt = (B, t) => {
      let f = B.face0;
      for (const tr of B.turns) { if (t < tr.t) break; const k = (t - tr.t) / TURN; f = k >= 1 ? tr.to : tr.from * Math.cos(Math.PI * sm5(k)); }
      return f;
    };
    const genProgram = to => {
      if (REDUCE || !GO) return;
      while (ctT < to) { const T = makeTrip(ctT, trR); CT.push(T); ctT += lerp(9.6, 16.6, trR()); }      // 出発から 次の 出発まで 9.6〜16.6秒（第4.286版：神様馬の 国に いる 間を のばした ぶん ＋2.6秒・手もとに ある 間は 前と 同じ）
      while (bvT < to) { const B = makeVisit(bvT, bvR); BV.push(B); bvT += lerp(15, 20, bvR()); }     // 来てから 次に 来るまで 15〜20秒
    };
    const tripAt = t => { const i = lastBefore(CT, t); return i >= 0 && t < CT[i].tE + 0.8 ? CT[i] : null; };
    const visitAt = t => { const i = lastBefore(BV, t); return i >= 0 && t < BV[i].tE + 1.5 ? BV[i] : null; };
    const flying = t => { const T = tripAt(t); return !!(T && t < T.tE); };
    const visiting = t => { const B = visitAt(t); return !!(B && t < B.tE); };
    // ふんっ（HF）・まばたき（BL）・耳ぴくっ（ET）・右の 前あしで とんとん（TP）
    const HF = [], BL = [], ET = [], TP = []; let hfT = 2.2, blT = 1.4, etT = 3.0, tpT = 9.0; const hfR = mul32(57), blR = mul32(91), etR = mul32(133), tpR = mul32(171);
    const inHover = t => { for (let i = BV.length - 1; i >= 0; i--) { const B = BV[i]; if (B.t > t + 1) continue; if (t > B.tIn - 1.0 && t < B.tBlown + 1.2) return true; if (B.tE < t - 30) break; } return false; };
    const genMisc = to => {
      while (hfT < to) { const th = hfT; if (!inHover(th) && !HF.some(h => Math.abs(h.t - th) < 1.6)) HF.push({ t: th, k: lerp(0.8, 1.0, hfR()) }); hfT += lerp(3.2, 6.0, hfR()); }
      while (blT < to) { BL.push({ t: blT }); if (blR() < 0.2) BL.push({ t: blT + 0.32 }); blT += lerp(2.6, 5.8, blR()); }
      while (etT < to) { ET.push({ t: etT, s: etR() < 0.5 ? 0 : 1, a: (etR() < 0.5 ? -1 : 1) * lerp(0.08, 0.15, etR()) }); etT += lerp(4.0, 9.0, etR()); }
      while (tpT < to) { TP.push({ t: tpT }); tpT += lerp(8, 14, tpR()); }
    };
    // ちょうちょを ふく「ふんっ」（その 前後の ふつうの ふんっは 消す）・カードが もどった 時の 小さな「ふん」
    const addScripted = () => {
      for (const B of BV) if (!B.done) {
        B.done = true;
        for (let i = HF.length - 1; i >= 0; i--) if (!HF[i].at && HF[i].t > B.tIn - 1.0 && HF[i].t < B.tBlown + 1.2) HF.splice(i, 1);
        HF.push({ t: B.tHuff, k: 1.15, at: 1 });
      }
      for (const T of CT) if (!T.done) { T.done = true; const th = T.tLand + 0.3; if (!inHover(th) && !HF.some(h => Math.abs(h.t - th) < 1.6)) HF.push({ t: th, k: 0.55, land: 1 }); }
      HF.sort((a, b) => a.t - b.t);
    };
    let genUntil = -1, simT = 0;
    const prune = (L, t) => { if (L.length > 200 && L[100].t < t - 120) L.splice(0, 100); };
    const ensure = t => {
      if (t <= genUntil) return;
      genProgram(t + 60); genMisc(t + 60); addScripted();
      const pt = Math.min(t, simT + 1);
      prune(CT, pt); prune(BV, pt); prune(HF, pt); prune(BL, pt); prune(ET, pt); prune(TP, pt);
      genUntil = t + 40;
    };
    // 今すぐ（カード／ちょうちょ／ふんっ）：カードは 手もとに ある 時・ちょうちょは 来て いない 時だけ
    const startNow = (t, kind) => {
      ensure(t);
      if (kind === 'huff') { if (REDUCE || HF.some(h => Math.abs(h.t - (t + 0.45)) < 1.6)) return false; HF.push({ t: t + 0.45, k: 1.0 }); HF.sort((a, b) => a.t - b.t); return true; }
      if (REDUCE) return false;
      if (kind === 'card') {
        if (flying(t)) return false;
        while (CT.length && CT[CT.length - 1].t > t) CT.pop();
        for (let i = HF.length - 1; i >= 0; i--) if (HF[i].t > t && HF[i].land) HF.splice(i, 1);
        const T = makeTrip(t + 0.05, trR); CT.push(T); ctT = T.t + lerp(9.6, 16.6, trR());
      } else {
        if (visiting(t)) return false;
        while (BV.length && BV[BV.length - 1].t > t) BV.pop();
        for (let i = HF.length - 1; i >= 0; i--) if (HF[i].t > t && HF[i].at) HF.splice(i, 1);
        const B = makeVisit(t + 0.05, bvR); BV.push(B); bvT = B.t + lerp(15, 20, bvR());
      }
      genUntil = -1; ensure(t); return true;
    };

    // ======== 動きの 計算 ========
    const breath = t => { const ph = t / (REDUCE ? 5.0 : 3.4) + 0.06 * Math.sin(t * 0.37); return 0.5 - 0.5 * Math.cos(TAU * ph); };
    // ふんっ：0.45秒 前から 息を 吸って ほっぺ ぷくっ → ふんっ（鼻の 穴が ふくらむ・頭が ちょっと はねる・目を 細める・まゆが 下がる）
    const huffAt = t => { const i = lastBefore(HF, t + 0.45); return i >= 0 && t < HF[i].t + 1.6 ? HF[i] : null; };
    const HUF = { cheek: 0, flare: 0, jerk: 0, squint: 0, brow: 0 };
    const huffFace = t => {
      HUF.cheek = HUF.flare = HUF.jerk = HUF.squint = HUF.brow = 0;
      if (REDUCE) return HUF;
      const i = lastBefore(HF, t + 0.45);                          // 近い 2つの ふんっが 重なっても 顔が とばない
      for (let j = Math.max(0, i - 1); j <= i; j++) {
        const h = HF[j], u = t - h.t, k = h.k; if (u < -0.45 || u > 1.6) continue;
        HUF.cheek = Math.max(HUF.cheek, k * (u < 0 ? sm((u + 0.45) / 0.4) : 1 - sm(u / 0.12)));
        HUF.flare = Math.max(HUF.flare, k * (u < 0 ? 0 : u < 0.06 ? sm(u / 0.06) : Math.exp(-(u - 0.06) * 4.5)));
        HUF.jerk += k * (u < -0.1 ? 0 : u < 0 ? -0.4 * sm((u + 0.1) / 0.1) : u < 0.1 ? lerp(-0.4, 1, sm(u / 0.1)) : Math.exp(-(u - 0.1) * 5));
        HUF.squint = Math.max(HUF.squint, k * win(u, -0.2, 0.7, 0.12, 0.35));
        HUF.brow = Math.max(HUF.brow, k * win(u, -0.35, 0.9, 0.2, 0.4));
      }
      return HUF;
    };
    // ---- カードの 旅 ----
    // 前あし：いつも ゆらゆら（カードを 送り出す 時に ぴょいっ・受け取る 時に ぐっ）
    const legAngle = t => {
      if (REDUCE) return 0.008 * Math.sin(TAU * t / 5.2);
      let a = 0.022 * Math.sin(TAU * t / 3.1 + 0.4) + 0.008 * Math.sin(TAU * t / 1.7);
      const i = lastBefore(CT, t + 0.15);                          // 前の カードの 受け取りと 次の カードの 送り出しが 重なっても とばない
      for (let j = Math.max(0, i - 1); j <= i; j++) { const T = CT[j]; a += 0.05 * bump2(t, T.t - 0.1, 0.55) - 0.035 * bump2(t, T.tE - 0.3, 0.6); }
      return a;
    };
    // 手もとの カード：ひづめの 下（前あしが ゆれると いっしょに ゆれる）
    const HC = { x: 0, y: 0, s: 1, rot: 0, yaw: 0, pitch: 0 };
    const handPose = t => {
      const H = C.handCard, a = legAngle(t), c = Math.cos(a), s = Math.sin(a), dx = H[0] - LEGP[0], dy = H[1] - LEGP[1];
      HC.x = LEGP[0] + c * dx - s * dy; HC.y = LEGP[1] + s * dx + c * dy; HC.s = H[2]; HC.rot = H[3] + a; HC.yaw = H[4]; HC.pitch = H[5];
      return HC;
    };
    // 飛ぶ カード ＝ 手もとの カード：ひづめの 下から うかんで → 横向きで 光の 道を 夕日へ（うらの まま：第4.287版）→ 神様馬の 国で 消える
    //   → また 出て（おもて）→ 道を もどる（とちゅうで 1回半 回って うら）→ 手もとへ。飛んで いる 間、手もとには カードが ない
    const FC = { x: 0, y: 0, s: 0, rot: 0, yaw: 0, pitch: 0, face: false, flip: 1, on: false, occ: false, alpha: 1, phase: '', u: 0 };
    const liftTo = (k, o) => {                       // 手もと（k=0）〜 うかんだ 所（k=1）：HC を 先に 計算して おく
      o.x = HC.x + LP.dx * k; o.y = HC.y + LP.dy * k; o.s = lerp(HC.s, LP.s, k);
      o.rot = lerp(HC.rot, ROT0, k); o.yaw = lerp(HC.yaw, 0, k); o.pitch = lerp(HC.pitch, LP.pitch, k);
    };
    const SPIN = 3 * Math.PI;                        // 1回半：おもて → うら（帰り）。行きは 回らない（第4.287版）
    const flyPose = (T, t) => {
      FC.on = false; FC.occ = false; FC.alpha = 1; FC.phase = '';
      if (!T || t < T.t || t >= T.tE) return FC;
      handPose(t);
      let leg = 0;
      if (t < T.tL) { liftTo(sm5((t - T.t) / (T.tL - T.t)), FC); FC.phase = 'lift'; FC.occ = t < T.t + 0.18; }
      else if (t < T.tGone) {
        const u = (t - T.tL) / T.Dgo; pathAt(GO, trap(u, 0.15) * GO.L, FC);
        const k0 = sm5(u / 0.1);                          // 道に 乗る までは うかんだ 所から なめらかに
        if (k0 < 1) { liftTo(1, tq2); FC.x = lerp(tq2.x, FC.x, k0); FC.y = lerp(tq2.y, FC.y, k0); }
        const dist = clamp((FC.x - XS) / (SUN[0] - XS), 0, 1);
        FC.s = LP.s * lerp(1, 0.42, Math.pow(dist, 1.2)) * (1 - 0.6 * sm((u - 0.86) / 0.14));
        FC.alpha = 1 - sm((u - 0.9) / 0.1); FC.phase = 'go'; FC.u = u; leg = 1;
      }
      else if (t < T.tRet) { FC.phase = 'away'; return FC; }
      else if (t < T.tLand) {
        const u = (t - T.tRet) / T.Dback; pathAt(BACK, trap(u, 0.15) * BACK.L, FC);
        const k1 = sm5((u - 0.9) / 0.1);
        if (k1 > 0) { liftTo(1, tq2); FC.x = lerp(FC.x, tq2.x, k1); FC.y = lerp(FC.y, tq2.y, k1); }
        const dist = clamp((FC.x - XS) / (SUN[0] - XS), 0, 1);
        FC.s = LP.s * lerp(1, 0.42, Math.pow(dist, 1.2)) * (1 - 0.6 * (1 - sm(u / 0.14)));
        FC.alpha = sm(u / 0.1); FC.phase = 'back'; FC.u = u; leg = 2;
      }
      else { liftTo(1 - sm5((t - T.tLand) / (T.tE - T.tLand)), FC); FC.yaw += 2 * SPIN * T.spin; FC.phase = 'land'; FC.occ = t > T.tE - 0.18; }
      if (leg) {
        const P = leg === 1 ? GO : BACK, u = FC.u, d = trap(u, 0.15) * P.L;
        // 夕日へ 向かう 向き（行きは 少し 先を 見る・帰りは 少し 後ろを 見る：道の まがり角でも くるっと 回らない）
        if (leg === 1) { pathAt(P, Math.max(0, d - 40), tq); pathAt(P, Math.min(P.L, d + 60), tq2); }
        else { pathAt(P, Math.max(0, d - 60), tq); pathAt(P, Math.min(P.L, d + 40), tq2); }
        let phi = Math.atan2(tq2.y - tq.y, tq2.x - tq.x); if (leg === 2) phi = phi > 0 ? phi - Math.PI : phi + Math.PI;
        const on = sm(u / 0.1) * (1 - sm((u - 0.9) / 0.1));
        const tw = leg === 1 ? 1 - sm((u - 0.68) / 0.2) : sm((u - 0.12) / 0.2);   // 夕日の 近くでは まっすぐ 横向き（道が 上へ まがっても くるっと 回らない）
        FC.rot = -Math.PI / 2 + (flyRot(phi) + Math.PI / 2) * tw + 0.1 * Math.sin(TAU * 0.7 * t + T.sd) * on;
        FC.pitch = LP.pitch + 0.15 * Math.sin(TAU * 0.5 * t + T.sd * 1.7) * on;
        // 第4.287版（まさちゃん 2026/12/14 19:42「幻の馬の壁紙のカードが神様馬のエリアに飛んでいく時は、カードを表じゃなくて裏にして！」）：
      //   行きは 回らない（うらの まま・ゆらゆら だけ：0.22 ラジアン まで ＝ おもては 見えない）。帰りは 前の まま（おもてで 出て → とちゅうで 1回半 回って うら → 手もとへ）
      FC.yaw = T.spin * (leg === 1 ? 0 : SPIN + SPIN * sm5((u - 0.4) / 0.5)) + 0.22 * Math.sin(TAU * 0.45 * t + T.sd) * on;
        FC.y += 4 * Math.sin(TAU * 0.9 * t + T.sd) * on;
      }
      const cy = Math.cos(FC.yaw); FC.face = cy < 0; FC.flip = Math.abs(cy * Math.cos(FC.pitch)); FC.on = FC.s > 0.01 && FC.alpha > 0.002;
      return FC;
    };
    // 光の 道：カードの うしろに のびて、うすれて いく（行きは 左から・帰りは 右から）
    const TR = { x: 0, dir: 1, len: 700, a: 0 };
    const trailAt = t => {
      TR.a = 0; const T = tripAt(t); if (!T || REDUCE) return TR;
      if (t < T.tL) return TR;
      if (t < T.tRet) {
        const u = clamp((t - T.tL) / T.Dgo, 0, 1); pathAt(GO, trap(u, 0.15) * GO.L, tq);
        TR.x = t < T.tGone ? tq.x : SUN[0] + 40; TR.dir = 1; TR.len = 420 + 900 * u;
        TR.a = sm((t - T.tL) / 0.3) * (1 - sm((t - T.tGone - 0.05) / 0.6));
      } else {
        const u = clamp((t - T.tRet) / T.Dback, 0, 1); pathAt(BACK, trap(u, 0.15) * BACK.L, tq);
        TR.x = t < T.tLand ? tq.x : XS - 40; TR.dir = -1; TR.len = 420 + 900 * u;
        TR.a = sm((t - T.tRet) / 0.3) * (1 - sm((t - T.tLand - 0.05) / 0.8));
      }
      return TR;
    };
    // ---- ちょうちょ ----
    const BS = { x: 0, y: 0, k: 1, face: 1, bank: 0, sc: 0, on: false, a: 1 };
    const visitPos = (B, t, o) => {
      o.blow = 0;
      if (t < B.tIn) {
        const u = (t - B.t) / (B.tIn - B.t); pathAt(B.IN, trap(u, 0.1) * B.IN.L, o);
        const fl = sm(u / 0.1) * (1 - sm((u - 0.9) / 0.1)); o.x += fl * 3 * Math.sin(TAU * 1.0 * t + B.sd); o.y += fl * 6 * Math.sin(TAU * 1.7 * t + B.sd * 0.7);
        o.sc = lerp(0.3, BSC, sm(u));
      } else if (t < B.tHuff) {
        const u = clamp((t - B.tIn) / (B.tHv - B.tIn), 0, 1); pathAt(B.HV, trap(u, 0.25) * B.HV.L, o);
        const fl = 1 - sm((t - B.tHv) / 0.3); o.x += fl * 2.5 * Math.sin(TAU * 1.3 * t + B.sd); o.y += 4 * Math.sin(TAU * 1.6 * t + B.sd * 0.3);
        o.sc = BSC;
      } else if (t < B.tBlown) {
        // 鼻煙が とどいた 時に ふきとばされる（くるくる）→ 持ちなおす
        const u = (t - B.tHuff) / (B.tBlown - B.tHuff), k = 1 - Math.pow(1 - clamp((u - 0.08) / 0.55, 0, 1), 3);
        o.x = HOVER[4][0] + BLOW[0] * 86 * k + 3 * Math.sin(TAU * 1.3 * t); o.y = HOVER[4][1] + BLOW[1] * 86 * k + 3 * Math.sin(TAU * 1.6 * t); o.sc = BSC; o.blow = 1 - sm((u - 0.55) / 0.45);
      } else {
        const u = (t - B.tBlown) / (B.tE - B.tBlown); pathAt(B.OUT, trap(u, 0.12) * B.OUT.L, o);
        const fl = sm(u / 0.1) * (1 - sm((u - 0.9) / 0.1)); o.x += fl * 3 * Math.sin(TAU * 1.1 * t + B.sd); o.y += fl * 6 * Math.sin(TAU * 1.8 * t + B.sd * 0.4);
        o.sc = lerp(BSC, 0.3, sm(u));
      }
      return o;
    };
    const vp = { x: 0, y: 0, sc: 0, blow: 0 }, vp2 = { x: 0, y: 0, sc: 0, blow: 0 };
    // 羽：1 ＝ 元の 形・小さい ほど たたむ。飛ぶ 間は 1秒に 6回・顔の まえでは ゆっくり・ふかれた 時は ばたばた
    const wingK = (B, t) => {
      if (!B || t < B.t || t > B.tE) return 1;
      const cyc = 6 * (t - B.t) - 1.6 * clamp(t - B.tIn, 0, B.tHv - B.tIn + 0.55) + 3 * clamp(t - B.tHuff, 0, 0.7);
      const A = 0.82 * sm((t - B.t) / 0.2) * (1 - 0.35 * win(t, B.tIn, B.tHuff, 0.4, 0.2));
      return 1 - A * (0.5 - 0.5 * Math.cos(TAU * cyc));
    };
    const bflyAt = t => {
      const B = visitAt(t); BS.on = false;
      if (!B || t < B.t || t >= B.tE) return BS;
      visitPos(B, t, vp); visitPos(B, Math.min(B.tE, t + 0.12), vp2);
      BS.x = vp.x; BS.y = vp.y; BS.sc = vp.sc;
      BS.face = faceAt(B, t);                         // くるっと 向きを 変える 間は うすく（横から 見た 形）
      BS.bank = clamp((vp2.y - vp.y) * 0.02, -0.3, 0.3) * BS.face + vp.blow * 0.9 * Math.sin(TAU * 2.2 * (t - B.tHuff));
      BS.k = wingK(B, t);
      BS.a = sm((t - B.t) / 0.5) * (1 - sm((t - (B.tE - 0.5)) / 0.5));
      BS.on = true;
      return BS;
    };
    // ---- 幻の馬が 見る 所：ちょうちょ（飛び立ったら ずっと）＞ 飛んで いる カード ----
    const LOOK = { x: 0, y: 0, w: 0 };
    const lookAt = t => {
      LOOK.w = 0;
      let wT = 0, xT = 0, yT = 0, wB = 0, xB = 0, yB = 0;
      const T = tripAt(t);
      if (T && t > T.t + 0.1 && t < T.tE) {                         // 0.1秒 おくれて 見る（その 分 あとから 見はじめる：目が とばない）
        flyPose(T, t - 0.1);
        const w = win(t, T.t + 0.1, T.tE, 0.3, 0.4);
        if (FC.on) { xT = FC.x; yT = FC.y; wT = w; }
        else if (t > T.tL) { xT = SUN[0]; yT = SUN[1]; wT = w; }       // 神様馬の 国に いる 間は 夕日の 方
      }
      const B = visitAt(t);
      if (B && t > B.t + 0.2 && t < B.tE - 0.3) {
        visitPos(B, t - 0.1, vp); xB = vp.x + BOFF[0] * vp.sc; yB = vp.y + BOFF[1] * vp.sc; wB = win(t, B.t + 0.2, B.tE - 0.3, 0.45, 0.6);
      }
      // ちょうちょが いる 時は ちょうちょを 先に 見る（重みで まぜるので、見る 物が 変わっても 目が とばない）
      const eT = wT * (1 - wB), eB = wB, W = eT + eB;
      if (W <= 1e-6) return LOOK;
      LOOK.x = (xT * eT + xB * eB) / W; LOOK.y = (yT * eT + yB * eB) / W; LOOK.w = W;
      return LOOK;
    };
    // 黒目：見る 物の 方へ（遠い ほど 大きく・近づくと もどる：目で 追って いる のが 分かる）
    const GZ = { lx: 0, ly: 0, rx: 0, ry: 0 }, G2 = [0, 0]; let NOGAZE = false;    // NOGAZE：ためし用（黒目を 動かさない）
    let FILT = 0;                                       // 絵の 読み方（0 ふつう：4か所 まぜる・ためし用 1 ＝ 細かい 方へ 1か所・2 ＝ 1か所）
    const gazeAt = t => {
      GZ.lx = GZ.ly = GZ.rx = GZ.ry = 0; if (REDUCE || NOGAZE) return GZ;
      lookAt(t); if (LOOK.w <= 0) return GZ;
      const dir = (E, g, o) => {
        const dx = LOOK.x - E[0], dy = LOOK.y - E[1], gx = dx / (Math.abs(dx) + 240), gy = dy / (Math.abs(dy) + 90), m = LOOK.w;
        o[0] = (gx > 0 ? gx * g[1] : -gx * g[0]) * m; o[1] = (gy > 0 ? gy * g[3] : -gy * g[2]) * m;
      };
      dir(EYEL, C.eyes.L.gaze, G2); GZ.lx = G2[0]; GZ.ly = G2[1];
      dir(EYER, C.eyes.R.gaze, G2); GZ.rx = G2[0]; GZ.ry = G2[1];
      return GZ;
    };
    // 頭：いつもの ゆれ＋息＋ふんっで ちょっと はねる＋見る 物の 方へ 少し
    const HS = { a: 0, tx: 0, ty: 0 };
    const headAt = t => {
      huffFace(t); lookAt(t);
      const look = LOOK.w > 0 ? clamp((LOOK.y - 380) * -0.00004 + (LOOK.x - 600) * 0.000012, -0.012, 0.014) * LOOK.w : 0;
      HS.a = (REDUCE ? 0.4 : 1) * (0.006 * Math.sin(TAU * t / 6.1) + 0.004 * Math.sin(TAU * t / 3.7 + 1.1)) + 0.016 * HUF.jerk + look;
      HS.tx = 0.8 * HUF.jerk; HS.ty = -1.3 * breath(t) - 1.2 * HUF.jerk;
      return HS;
    };
    const blinkShape = u => u < 0 ? 0 : u < 0.07 ? sm(u / 0.07) : u < 0.09 ? 1 : u < 0.18 ? 1 - sm((u - 0.09) / 0.09) : 0;
    const blinkAt = t => {
      if (REDUCE) return 0;
      const i = lastBefore(BL, t); let b = i >= 0 ? blinkShape(t - BL[i].t) : 0;
      huffFace(t); b = Math.max(b, 0.32 * HUF.squint);
      return b;
    };
    // ---- 鼻煙：ふきだす すじ と もこっと 雲（1.3秒で 消える）----
    const SMK = [{ a: 0, js: 0, jx: 0, jy: 0, ps: 0, pa: 0, px: 0, py: 0, pg: 0, u: 0 }, { a: 0, js: 0, jx: 0, jy: 0, ps: 0, pa: 0, px: 0, py: 0, pg: 0, u: 0 }];
    const smokeAt = t => {
      for (const s of SMK) { s.a = 0; s.pa = 0; }
      if (REDUCE) return SMK;
      const i = lastBefore(HF, t); if (i < 0) return SMK;
      const h = HF[i], u = t - h.t; if (u < 0 || u > 1.4) return SMK;
      const k = h.k;
      for (let j = 0; j < 2; j++) {
        const D = C.smoke[j], s = SMK[j], ax = D.puff[0] - D.tip[0], ay = D.puff[1] - D.tip[1], L = Math.hypot(ax, ay), nx = ax / L, ny = ay / L;
        s.js = (0.25 + 0.75 * sm(u / 0.11)) * (0.7 + 0.3 * k);                 // すじ：鼻から ふきだす
        s.jx = nx * 10 * sm((u - 0.15) / 0.4); s.jy = ny * 10 * sm((u - 0.15) / 0.4);
        s.a = (1 - sm((u - 0.12) / 0.35)) * sm(u / 0.03);
        // 雲：ぽんっと 出て → 少し ふくらんで ただよう → 小さく ちぎれながら しぼんで 消える（うすく ならないので 灰色に にごらない）
        s.ps = (0.45 + 0.55 * backOut((u - 0.04) / 0.26)) * (1 + 0.12 * sm((u - 0.3) / 0.35)) * (1 - sm5((u - 0.6) / 0.45)) * (0.75 + 0.25 * k);
        s.px = nx * (14 * sm((u - 0.05) / 1.0)) * k; s.py = ny * (14 * sm((u - 0.05) / 1.0)) * k - 7 * sm((u - 0.3) / 0.8);
        s.pa = sm((u - 0.04) / 0.06) * (1 - sm((u - 0.9) / 0.15));
        s.pg = 0.3 * sm((u - 0.6) / 0.4);
        s.u = u;
      }
      return SMK;
    };
    const tapAt = t => { if (REDUCE) return 0; const i = lastBefore(TP, t); if (i < 0) return 0; const u = t - TP[i].t; return bump(u, 0, 0.18) + 0.8 * bump(u, 0.26, 0.18); };

    // ======== 描く ========
    const VS_BG = `attribute vec2 aQ; varying vec2 vUV;
  void main() { vUV = vec2(aQ.x, 1.0 - aQ.y); gl_Position = vec4(aQ * 2.0 - 1.0, 0.0, 1.0); }`;
    const fv = v => (Math.round(v * 1000) / 1000).toFixed(3);
    const FS_BG = () => { const L = C.eyeTex.L, R = C.eyeTex.R, ES = C.eyeTex.size; return `#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  uniform sampler2D uBase, uF, uTr, uEye;
  uniform vec4 uHd, uHt, uBd, uMn, uLg, uEa, uEp, uSc, uCk, uGz, uTrl, uTrb, uAm, uBl;
  uniform vec4 uQ;                 // x：絵の 点 何こ分が 1つの 点に なるか（小さく 描く ほど 大きい）・y：読み方（0 ふつう・ためし用 1／2）
  uniform vec4 uL0, uLT, uLB, uLX, uLS, uR0, uRT, uRB, uRX, uRS;
  varying vec2 vUV;
  const vec2 S = vec2(${SW}.0, ${SH}.0);
  const float TY = 0.5 / 402.0;
  float lidW = 0.0;
  vec2 lidS = vec2(0.0);
  vec3 fld(float k, vec2 s) { vec2 uv = s / S; return texture2D(uF, vec2(uv.x, (k + clamp(uv.y, TY, 1.0 - TY)) / ${NT}.0)).rgb; }
  vec2 rot(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
  float pl(vec4 c, float c4, float u) { return c.x + u * (c.y + u * (c.z + u * (c.w + u * c4))); }
  float hs(vec2 q) { return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }
  // 幻の馬の 所（少しずつ 動く 所）を 等倍で 描く 時：ふつうの 読み方だと 点と 点の 間を 読む たびに ぼやけるので、なめらかな 3次の 読み方（5か所）で くっきり
  vec3 cubic(vec2 s) {
    vec2 sp = s, t1 = floor(sp - 0.5) + 0.5, f = sp - t1;
    vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f), w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f);
    vec2 w12 = w1 + w2, t12 = (t1 + w2 / w12) / S, t0 = (t1 - 1.0) / S, t3 = (t1 + 2.0) / S;
    vec3 c = texture2D(uBase, vec2(t12.x, t0.y), -8.0).rgb * (w12.x * w0.y) + texture2D(uBase, vec2(t0.x, t12.y), -8.0).rgb * (w0.x * w12.y)
           + texture2D(uBase, t12, -8.0).rgb * (w12.x * w12.y) + texture2D(uBase, vec2(t3.x, t12.y), -8.0).rgb * (w3.x * w12.y)
           + texture2D(uBase, vec2(t12.x, t3.y), -8.0).rgb * (w12.x * w3.y);
    return clamp(c / (w12.x * w0.y + w0.x * w12.y + w12.x * w12.y + w3.x * w12.y + w12.x * w3.y), 0.0, 1.0);
  }
  // 絵を 読む：小さく 描く 時は 1つの 点の 中の 4か所を 細かい 絵から 読んで まぜる（くっきり・動いても ちらちら しない）
  vec3 base4(vec2 s) {
    if (uQ.y > 1.5) return texture2D(uBase, s / S).rgb;
    if (uQ.y > 0.5) return texture2D(uBase, s / S, -0.6).rgb;
    if (uQ.x < 1.05) return texture2D(uBase, s / S).rgb;
    float o = 0.25 * uQ.x;
    return 0.25 * (texture2D(uBase, (s + vec2(-o, -o)) / S, -1.0).rgb + texture2D(uBase, (s + vec2(o, -o)) / S, -1.0).rgb
                 + texture2D(uBase, (s + vec2(-o, o)) / S, -1.0).rgb + texture2D(uBase, (s + vec2(o, o)) / S, -1.0).rgb);
  }
  // 目：白目の 絵（黒目を 消した 絵）の 上に、見る 方へ 動かした 黒目を、まぶたの 内がわだけ 重ねる（黒目は まぶたの 下に すべりこむ）
  const vec2 EA = vec2(${fv(ES[0])}, ${fv(ES[1])});
  vec4 eye4(vec2 px) {
    if (uQ.y > 0.5 || uQ.x < 1.05) return texture2D(uEye, px / EA, uQ.y > 0.5 && uQ.y < 1.5 ? -0.6 : 0.0);
    float o = 0.25 * uQ.x;
    return 0.25 * (texture2D(uEye, (px + vec2(-o, -o)) / EA, -1.0) + texture2D(uEye, (px + vec2(o, -o)) / EA, -1.0)
                 + texture2D(uEye, (px + vec2(-o, o)) / EA, -1.0) + texture2D(uEye, (px + vec2(o, o)) / EA, -1.0));
  }
  vec3 eyeC(vec2 s, vec3 base, vec2 g, vec4 E0, vec4 T, vec4 B, vec4 X, vec4 BX, vec2 PA, vec3 IC, vec2 IA) {
    vec2 rel = s - BX.xy;
    if (rel.x < 0.5 || rel.y < 0.5 || rel.x > BX.z - 0.5 || rel.y > BX.w - 0.5) return base;
    vec2 d = s - E0.xy;
    float lu = d.x * E0.z + d.y * E0.w, lv = -d.x * E0.w + d.y * E0.z;
    float u = (lu - X.x) / (X.y - X.x);
    if (u < -0.04 || u > 1.04) return base;
    float uc = clamp(u, 0.0, 1.0), yT = pl(T, X.z, uc), yB = pl(B, X.w, uc);
    float aa = 0.6 * max(uQ.x, 1.0);                                   // ふちの ぼかし：画面の 1つの 点の 大きさに 合わせる（小さく 描いても ぎざぎざ しない）
    float open = smoothstep(yT - aa, yT + aa, lv) * (1.0 - smoothstep(yB - aa, yB + aa, lv)) * smoothstep(-0.03, 0.0, u) * (1.0 - smoothstep(1.0, 1.03, u));
    if (open <= 0.0) return base;
    vec3 plate = eye4(PA + rel).rgb;
    vec2 q = s - g - IC.xy + IC.z;
    vec4 ic = eye4(IA + clamp(q, vec2(0.0), vec2(2.0 * IC.z + 1.0)));
    ic *= step(0.0, q.x) * step(0.0, q.y) * step(q.x, 2.0 * IC.z + 1.0) * step(q.y, 2.0 * IC.z + 1.0);
    return mix(base, plate * (1.0 - ic.a) + ic.rgb, open);
  }
  // まぶた：目ごとに 目の 向きで 回した 座標（u 横・v たて）で、上の まぶたの 毛（まつげの 線まで）を 下へ のばして 目を おおう
  //   帯 [yT − R, yT + 1.5] の 毛を、[yT − R, yL] に のばす（yL ＝ まぶたの ふち。b ＝ 1 で 目の 下の ふちまで）
  void lid(vec2 s, vec4 E0, vec4 T, vec4 B, vec4 X, vec4 P, float b) {
    if (b < 0.002) return;
    vec2 d = s - E0.xy;
    float lu = d.x * E0.z + d.y * E0.w, lv = -d.x * E0.w + d.y * E0.z;
    float W = X.y - X.x, ext = P.y, u = (lu - X.x) / W;
    if (u * W <= -ext || u >= 1.0 + ext / W) return;
    float uc = clamp(u, 0.0, 1.0);
    float yT = pl(T, X.z, uc), yB = pl(B, X.w, uc);
    float m = 0.5 * (yT + yB);
    if (u < 0.0) { float k = 1.0 + u * W / ext; yT = mix(m, yT, k); yB = mix(m, yB, k); }
    if (u > 1.0) { float k = 1.0 - (u - 1.0) * W / ext; yT = mix(m, yT, k); yB = mix(m, yB, k); }
    b *= smoothstep(-ext, 0.0, u * W) * smoothstep(-ext, 0.0, (1.0 - u) * W);
    float R = P.x, top = yT - R, s1 = yT + 1.5, yL = s1 + b * (max(yB - yT, 0.0) + 2.0 * smoothstep(0.0, 6.0, yB - yT));
    if (lv < top || lv > yL + 0.6 * max(uQ.x, 1.0) + 0.4) return;
    float lvs = top + (lv - top) * (s1 - top) / max(yL - top, 0.001);
    lidS = E0.xy + lu * E0.zw + lvs * vec2(-E0.w, E0.z);
    float aa = 0.6 * max(uQ.x, 1.0);
    lidW = clamp((yL + aa - lv) / (2.0 * aa), 0.0, 1.0);
  }
  void main() {
    vec2 p = vUV * S;
    vec2 s = p;
    bool horse = false;
    // ---- 上の 金の 飾り：ふりこの ように ゆれる ----
    vec3 f4 = fld(4.0, p);
    if (f4.r > 0.002) s.x -= f4.r * uAm.y * sin(uAm.x * 1.7 + p.x * 0.021);
    // ---- 幻の馬 ----
    vec3 f0 = fld(0.0, s);
    if (f0.r + f0.g + f0.b > 0.002 || (s.x < 760.0 && s.y > 330.0 && s.y < 650.0)) {
      if (f0.g > 0.002) s -= f0.g * (s - uBd.xy) * uBd.zw;                                    // 息：体が ふくらむ
      if (f0.b > 0.002) {                                                                     // たてがみ・しっぽ：外ほど ゆらゆら
        vec2 root = mix(vec2(520.0, 330.0), vec2(870.0, 430.0), smoothstep(690.0, 760.0, s.x));
        vec2 q = s - root; float r = max(length(q), 1.0); vec2 R = q / r, T = vec2(-R.y, R.x);
        s -= f0.b * uMn.x * (T * sin(uMn.y - r * 0.016) + 0.45 * R * cos(uMn.z - r * 0.013));
      }
      if (f0.r > 0.002) s = uHd.xy + rot(s - uHt.xy * f0.r - uHd.xy, -uHd.z * f0.r);            // 頭
      vec3 f1 = fld(1.0, s);
      if (f1.r > 0.002) s = uLg.xy + rot(s - uLg.xy, -uLg.z * f1.r);                           // 月から ぶら下げた 左前あし
      if (f1.g > 0.002) s.y += uLg.w * f1.g;                                                   // 右前あし：とんとん
      if (f1.b > 0.002) s = uEp.xy + rot(s - uEp.xy, -uEa.x * f1.b);                           // 左の 耳
      vec3 f2 = fld(2.0, s);
      if (f2.r > 0.002) s = uEp.zw + rot(s - uEp.zw, -uEa.y * f2.r);                           // 右の 耳
      vec3 f3 = fld(3.0, s);
      s.y -= uEa.w * f3.r;                                                                      // まゆ：ふんっで 下がる
      if (f3.g > 0.002) s = uSc.xy + rot(s - uSc.xy, -uEa.z * f3.g);                           // スカーフの はし
      // ほっぺ（ぷくっ）・鼻の 穴（ふくらむ）
      vec2 q;
      q = s - vec2(490.0, 452.0); s -= q * uCk.x * exp(-dot(q, q) / 420.0);
      q = s - vec2(655.0, 414.0); s -= q * uCk.x * exp(-dot(q, q) / 330.0);
      q = s - vec2(566.0, 447.0); s -= q * uCk.y * exp(-dot(q, q) / 70.0);
      q = s - vec2(622.0, 432.0); s -= q * uCk.y * exp(-dot(q, q) / 60.0);
      horse = true;
    }
    vec3 col = horse && uQ.x < 1.05 && uQ.y < 0.5 ? cubic(s) : base4(s);
    if (horse) {
      col = eyeC(s, col, uGz.xy, uL0, uLT, uLB, uLX, vec4(${L.box.map(fv).join(', ')}), vec2(${L.plate.map(fv).join(', ')}), vec3(${fv(L.iris.c[0])}, ${fv(L.iris.c[1])}, ${fv(L.iris.half)}), vec2(${L.iris.at.map(fv).join(', ')}));
      col = eyeC(s, col, uGz.zw, uR0, uRT, uRB, uRX, vec4(${R.box.map(fv).join(', ')}), vec2(${R.plate.map(fv).join(', ')}), vec3(${fv(R.iris.c[0])}, ${fv(R.iris.c[1])}, ${fv(R.iris.half)}), vec2(${R.iris.at.map(fv).join(', ')}));
      // まばたき：この こまの 間の 3つの 時間の まぶたを 重ねる（こまが 少ない 時も まぶたが なめらかに 動く）
      if (max(max(uBl.x, uBl.y), uBl.z) > 0.002) {
        vec3 acc = vec3(0.0);
        for (int k = 0; k < 3; k++) {
          float b = k == 0 ? uBl.x : (k == 1 ? uBl.y : uBl.z);
          lidW = 0.0; lidS = s;
          lid(s, uL0, uLT, uLB, uLX, uLS, b);
          lid(s, uR0, uRT, uRB, uRX, uRS, b);
          vec3 lc = texture2D(uBase, lidS / S, -8.0).rgb;
          acc += mix(col, lc, lidW);
        }
        col = acc / 3.0;
      }
    }
    // ---- 星の またたき・オーロラの ゆらめき ----
    if (f4.b > 0.01) { float h = hs(floor(p / 6.0)); col += col * f4.b * uAm.w * (0.55 * sin(uAm.x * (1.3 + h * 2.4) + h * 6.283) - 0.1); }
    if (f4.g > 0.01) col *= 1.0 + f4.g * uAm.z * sin(uAm.x * 0.9 + p.x * 0.011 - p.y * 0.006);
    // ---- カードの 光の 道（カードの うしろに のびて うすれる）----
    if (uTrl.w > 0.001) {
      vec2 tc = (p - uTrb.xy) / uTrb.zw;
      if (tc.x > 0.0 && tc.y > 0.0 && tc.x < 1.0 && tc.y < 1.0) {
        vec4 tr = texture2D(uTr, tc);
        float behind = (uTrl.x - p.x) * uTrl.y;                                                  // カードから うしろへの きょり
        float rv = smoothstep(-14.0, 10.0, behind) * exp(-max(behind, 0.0) / uTrl.z) * uTrl.w;
        col = col * (1.0 - tr.a * rv) + tr.rgb * rv;
      }
    }
    gl_FragColor = vec4(col, 1.0);
  }`; };
    // aW ＝ 遠近（カードを 3Dで 描く 時）
    const VS_SP = `attribute vec2 aP; attribute vec2 aT; attribute vec2 aA; attribute float aW; varying vec2 vT; varying vec2 vA;
  void main() { vT = aT; vA = aA; vec2 c = aP / vec2(${SW}.0, ${SH}.0); gl_Position = vec4((c.x * 2.0 - 1.0) * aW, (1.0 - c.y * 2.0) * aW, 0.0, aW); }`;
    // vA.y：0 ふつう・1 光（足す）・+2 ＝ ひづめの うしろ（ひづめの 形で かくす。前あしの ゆれも 合わせる）
    const FS_SP = `#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  uniform sampler2D uTex, uF; uniform vec4 uLg; uniform vec2 uRs;
  varying vec2 vT; varying vec2 vA;
  const vec2 S = vec2(${SW}.0, ${SH}.0);
  const float TY = 0.5 / 402.0;
  vec3 fld(float k, vec2 s) { vec2 uv = s / S; return texture2D(uF, vec2(uv.x, (k + clamp(uv.y, TY, 1.0 - TY)) / ${NT}.0)).rgb; }
  vec2 rot(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
  void main() {
    float behind = step(1.5, vA.y), add = clamp(vA.y - 2.0 * behind, 0.0, 1.0);
    vec4 c = texture2D(uTex, vT, -0.4) * vA.x;
    if (behind > 0.5) {
      vec2 vP = vec2(gl_FragCoord.x / uRs.x, 1.0 - gl_FragCoord.y / uRs.y) * S;
      float w = fld(1.0, vP).r;
      vec2 s = uLg.xy + rot(vP - uLg.xy, -uLg.z * w);
      c *= 1.0 - fld(3.0, s).b;
    }
    gl_FragColor = vec4(c.rgb, c.a * (1.0 - add));
  }`;
    const prog = (vs, fs, attrs) => {
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'compile'); return s; };
      const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
      attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link');
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), nm = a.name.replace(/\[0\]$/, ''); u[nm] = gl.getUniformLocation(p, nm); }
      return { p, u };
    };
    const loadImg = src => new Promise((res, rej) => { const im = new Image(); im.decoding = 'async'; im.onload = () => res(im); im.onerror = () => rej(new Error(src)); im.src = src; });
    const texOf = (src, o) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!o.pre); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, o.rgb ? gl.RGB : gl.RGBA, o.rgb ? gl.RGB : gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const w = src.width, h = src.height, pow2 = v => (v & (v - 1)) === 0;
      if (o.mip && (GL2 || (pow2(w) && pow2(h)))) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
      else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    };
    // ちょうちょ・カード・鼻煙・光・きらきらの 絵（512×512）
    const spriteAtlas = (bf, cd, cf, sk) => {
      const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
      g.drawImage(bf, 0, 0);
      g.drawImage(cd, 0, 100);                               // カードの うら（星の 面・96×144）
      g.drawImage(cf, 240, 100);                             // カードの おもて（幻の馬の 面・160×240）
      g.drawImage(sk, 0, 360);                               // 鼻煙（すじ・雲 × 左右）
      let gr = g.createRadialGradient(348, 48, 0, 348, 48, 48);
      gr.addColorStop(0, 'rgba(255,226,150,0.95)'); gr.addColorStop(0.35, 'rgba(255,200,110,0.45)'); gr.addColorStop(1, 'rgba(255,190,100,0)');
      g.fillStyle = gr; g.fillRect(300, 0, 96, 96);
      gr = g.createRadialGradient(164, 164, 0, 164, 164, 64);  // カードの 紫の 光
      gr.addColorStop(0, 'rgba(236,190,255,0.9)'); gr.addColorStop(0.4, 'rgba(190,120,255,0.42)'); gr.addColorStop(1, 'rgba(160,90,255,0)');
      g.fillStyle = gr; g.fillRect(100, 100, 128, 128);
      gr = g.createRadialGradient(448, 408, 0, 448, 408, 48);  // ピンクの 光
      gr.addColorStop(0, 'rgba(255,214,246,0.95)'); gr.addColorStop(0.4, 'rgba(255,130,226,0.45)'); gr.addColorStop(1, 'rgba(255,110,220,0)');
      g.fillStyle = gr; g.fillRect(400, 360, 96, 96);
      const star = (cx, cy, core, ray) => {                  // 4つの とげの 星
        g.save(); g.translate(cx, cy);
        const r = g.createRadialGradient(0, 0, 0, 0, 0, 8); r.addColorStop(0, core); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(-12, -12, 24, 24);
        g.fillStyle = ray; g.beginPath(); g.moveTo(0, -22); g.quadraticCurveTo(2, -2, 22, 0); g.quadraticCurveTo(2, 2, 0, 22); g.quadraticCurveTo(-2, 2, -22, 0); g.quadraticCurveTo(-2, -2, 0, -22); g.fill();
        g.restore();
      };
      star(424, 24, 'rgba(255,255,240,1)', 'rgba(255,246,210,0.95)');   // 金白
      star(472, 24, 'rgba(250,235,255,1)', 'rgba(226,190,255,0.95)');   // うす紫
      star(424, 72, 'rgba(255,240,250,1)', 'rgba(255,170,232,0.95)');   // ピンク
      return texOf(c, { pre: true, mip: true });
    };

    let PB = null, PS = null, quad = null, TB = null, TF = null, TT = null, TE = null, TS = null, vbuf = null, ready = false;
    const MAXQ = 220, VB = new Float32Array(MAXQ * 6 * 7); let nq = 0;
    const BFR = { x0: 0, y0: 0, x1: 0, y1: 0 };
    const AW = 512, AH = 512;
    const vtx = (o, x, y, u, v, al, add, w) => { VB[o] = x; VB[o + 1] = y; VB[o + 2] = u; VB[o + 3] = v; VB[o + 4] = al; VB[o + 5] = add; VB[o + 6] = w; };
    const pushQ = (ax, ay, bx, by, cx, cy, dx, dy, u0, v0, u1, v1, al, add) => {
      if (nq >= MAXQ) return; const o = nq * 42; nq++;
      vtx(o, ax, ay, u0, v0, al, add, 1); vtx(o + 7, bx, by, u1, v0, al, add, 1); vtx(o + 14, cx, cy, u1, v1, al, add, 1);
      vtx(o + 21, ax, ay, u0, v0, al, add, 1); vtx(o + 28, cx, cy, u1, v1, al, add, 1); vtx(o + 35, dx, dy, u0, v1, al, add, 1);
    };
    const QQ = new Float32Array(8), WW = new Float32Array(4), CX = new Float32Array(4), CY = new Float32Array(4), KK = new Float32Array(4);
    const pushQw = (u0, v0, u1, v1, al, add) => {
      if (nq >= MAXQ) return; const o = nq * 42; nq++;
      vtx(o, QQ[0], QQ[1], u0, v0, al, add, WW[0]); vtx(o + 7, QQ[2], QQ[3], u1, v0, al, add, WW[1]); vtx(o + 14, QQ[4], QQ[5], u1, v1, al, add, WW[2]);
      vtx(o + 21, QQ[0], QQ[1], u0, v0, al, add, WW[0]); vtx(o + 28, QQ[4], QQ[5], u1, v1, al, add, WW[2]); vtx(o + 35, QQ[6], QQ[7], u0, v1, al, add, WW[3]);
    };
    // 四角を まわして・大きく して 置く（ox, oy ＝ 元の 絵の 上の まわす 中心・x, y ＝ 置く 所）
    const rectQ = (bx, by, bw, bh, ox, oy, x, y, sc, rot, u0, v0, u1, v1, al, add) => {
      const c = Math.cos(rot) * sc, s = Math.sin(rot) * sc;
      const P = (px, py) => { const qx = px - ox, qy = py - oy; return [x + c * qx - s * qy, y + s * qx + c * qy]; };
      const a = P(bx, by), b = P(bx + bw, by), cc = P(bx + bw, by + bh), d = P(bx, by + bh);
      pushQ(a[0], a[1], b[0], b[1], cc[0], cc[1], d[0], d[1], u0, v0, u1, v1, al, add);
    };
    // ちょうちょの 1部品：元の 位置 → 羽を たたむ → 今の 位置へ
    const partQ = (k, flap, al) => {
      const B = C.bfly, h = B.hinge, n = B.n, ax = B.anchor[0], ay = B.anchor[1], c = Math.cos(BS.bank), s = Math.sin(BS.bank);
      CX[0] = BFR.x0; CX[1] = BFR.x1; CX[2] = BFR.x1; CX[3] = BFR.x0; CY[0] = BFR.y0; CY[1] = BFR.y0; CY[2] = BFR.y1; CY[3] = BFR.y1;
      for (let i = 0; i < 4; i++) {
        let x = CX[i], y = CY[i];
        if (flap < 1) { const d = (x - h[0]) * n[0] + (y - h[1]) * n[1]; x -= (1 - flap) * d * n[0]; y -= (1 - flap) * d * n[1]; }
        const qx = (x - ax) * BS.face * BS.sc, qy = (y - ay) * BS.sc;
        QQ[i * 2] = BS.x + c * qx - s * qy; QQ[i * 2 + 1] = BS.y + s * qx + c * qy;
      }
      pushQ(QQ[0], QQ[1], QQ[2], QQ[3], QQ[4], QQ[5], QQ[6], QQ[7], (k * 88) / AW, 0, (k * 88 + 88) / AW, 90 / AH, al * BS.a, 0);
    };
    let KB1 = 1, KB2 = 1, KB3 = 1;
    const wingBlur = (k, add) => {
      KK[0] = Math.min(1, BS.k + add); KK[1] = Math.min(1, KB1 + add); KK[2] = Math.min(1, KB2 + add); KK[3] = Math.min(1, KB3 + add);
      if (Math.abs(KK[0] - KK[1]) < 0.004 && Math.abs(KK[0] - KK[2]) < 0.004 && Math.abs(KK[0] - KK[3]) < 0.004) { partQ(k, KK[0], 1); return; }
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) if (KK[j] > KK[j + 1]) { const tmp = KK[j]; KK[j] = KK[j + 1]; KK[j + 1] = tmp; }
      partQ(k, KK[0], 1); partQ(k, KK[1], 1 / 2); partQ(k, KK[2], 1 / 3); partQ(k, KK[3], 1 / 4);
    };
    const glowQ = (x, y, r, a) => pushQ(x - r, y - r, x + r, y - r, x + r, y + r, x - r, y + r, 300 / AW, 0, 396 / AW, 96 / AH, a, 1);
    const vglowQ = (x, y, r, a, bh) => pushQ(x - r, y - r, x + r, y - r, x + r, y + r, x - r, y + r, 100 / AW, 100 / AH, 228 / AW, 228 / AH, a, 1 + (bh || 0));
    const pglowQ = (x, y, r, a) => pushQ(x - r, y - r, x + r, y - r, x + r, y + r, x - r, y + r, 400 / AW, 360 / AH, 496 / AW, 456 / AH, a, 1);
    const starQ = (x, y, r, a, rot, kind) => {
      const c = Math.cos(rot) * r, s = Math.sin(rot) * r, u0 = (kind === 1 ? 448 : 400) / AW, v0 = (kind === 2 ? 48 : 0) / AH;
      pushQ(x - c + s, y - s - c, x + c + s, y + s - c, x + c - s, y + s + c, x - c - s, y - s + c, u0, v0, u0 + 48 / AW, v0 + 48 / AH, a, 1);
    };
    // カード（3D）：面の 中で 回す → たての 軸で 回す → 上下に かたむける → 遠近。おもては 左右を 逆に 取るので 裏返しに 見えない
    const cardCorners = (x, y, s, rot, yaw, pitch) => {
      const cr = Math.cos(rot), sr = Math.sin(rot), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const f = 420 * s, hw = 48 * s, hh = 72 * s;
      for (let i = 0; i < 4; i++) {
        const lx = (i === 1 || i === 2) ? hw : -hw, ly = i < 2 ? -hh : hh;
        const x1 = lx * cr - ly * sr, y1 = lx * sr + ly * cr, x2 = x1 * cy, z2 = -x1 * sy;
        const y3 = y1 * cp - z2 * sp, z3 = y1 * sp + z2 * cp, w = (f - z3) / f;
        QQ[i * 2] = x + x2 / w; QQ[i * 2 + 1] = y + y3 / w; WW[i] = w;
      }
    };
    const cardQ = (x, y, s, rot, yaw, pitch, face, al, bh) => {
      cardCorners(x, y, s, rot, yaw, pitch);
      pushQw(face ? 400 / AW : 0, 100 / AH, face ? 240 / AW : 96 / AW, face ? 340 / AH : 244 / AH, al, bh);
    };
    const burst = (x, y, age, dur, n, rad, sz, seed) => {
      if (age < 0 || age > dur) return;
      for (let j = 0; j < n; j++) { const an = j * TAU / n + hsh(seed + j * 1.3) * 0.6, rr = 6 + rad * sm(age / (dur * 0.85)); starQ(x + Math.cos(an) * rr, y + Math.sin(an) * rr, sz * (1 - age / dur), (1 - age / dur) * sm(age / 0.05), an, j % 3); }
    };
    const sprites = (t, dt) => {
      nq = 0;
      const T = tripAt(t), fly = !REDUCE && !!T && t >= T.t && t < T.tE;
      handPose(t);
      if (!fly) {
        // ---- 手もとの カード（ひづめの 下：ひづめに かかる 所だけ かくれる）----
        vglowQ(HC.x, HC.y, 70, 0.22 + 0.06 * Math.sin(t * 1.9));
        cardQ(HC.x, HC.y, HC.s, HC.rot, HC.yaw, HC.pitch, false, 1, 2);
      } else {
        // ---- 飛ぶ カード（手もとの カードが そのまま 飛ぶ）と 光の つぶ ----
        flyPose(T, t);
        if (FC.phase === 'go' || FC.phase === 'back') {
          const R = 22, t0 = FC.phase === 'go' ? T.tL : T.tRet, i1 = Math.floor((t - t0) * R), i0 = Math.max(0, Math.floor((t - 1.2 - t0) * R));
          for (let i = i0; i <= i1; i++) {
            const te = t0 + i / R; if (te > t) continue;
            const age = t - te; if (age >= 1.2) continue;
            flyPose(T, te); const se = FC.s, x0 = FC.x, y0 = FC.y;
            const h1 = hsh(T.sd + i * 1.73), h2 = hsh(T.sd + i * 3.17), h3 = hsh(T.sd + i * 5.29);
            const a = Math.pow(1 - age / 1.2, 2) * (0.6 + 0.4 * Math.sin(age * 15 + h1 * 6)) * sm(age / 0.08);
            starQ(x0 + (h1 - 0.5) * 60 * se, y0 + (h3 - 0.5) * 34 * se + (6 + 10 * h2) * age, (4 + 6 * h3) * (0.5 + se), a, h2 * 3, (i % 3) === 0 ? 0 : (i % 3) === 1 ? 1 : 2);
          }
          flyPose(T, t);
        }
        const sg = bump(t, T.tGone - 0.3, 0.9) + bump(t, T.tRet - 0.35, 0.8);
        if (sg > 0) glowQ(SUN[0], SUN[1], 60, 0.55 * sg);
        if (FC.on) {
          const near = FC.phase === 'lift' || FC.phase === 'land';
          if (near) vglowQ(FC.x, FC.y, 70, 0.24 + 0.06 * Math.sin(t * 1.9));
          else pglowQ(FC.x, FC.y, 110 * FC.s, (0.38 + 0.08 * Math.sin(t * 3.3)) * FC.alpha);
          // この こまの 間の 少し 前の カードを うすく 重ねる（速く 飛ぶ 時・くるっと 回る 時も こまが とんで 見えない）
          const X0 = FC.x, Y0 = FC.y, W0 = FC.yaw, sh = Math.min(dt, 1 / 30) * 0.9;
          for (let j = 2; j >= 1; j--) {
            flyPose(T, t - sh * j / 2); if (!FC.on) continue;
            const mv = Math.hypot(FC.x - X0, FC.y - Y0) + 40 * FC.s * Math.abs(FC.yaw - W0); if (mv < 1.2) continue;
            cardQ(FC.x, FC.y, FC.s, FC.rot, FC.yaw, FC.pitch, FC.face, (j === 2 ? 0.26 : 0.46) * Math.min(1, mv / 4) * FC.alpha, FC.occ ? 2 : 0);
          }
          flyPose(T, t);
          cardQ(FC.x, FC.y, FC.s, FC.rot, FC.yaw, FC.pitch, FC.face, FC.alpha, FC.occ ? 2 : 0);
          if (!FC.face && !near) starQ(FC.x, FC.y - 2 * FC.s, 24 * FC.s * (0.8 + 0.2 * Math.sin(t * 4.3)), 0.45 * FC.flip * FC.alpha, t * 0.6, 0);
        }
      }
      // うかぶ 時・消える 時・出る 時・もどる 時に ぱっと
      if (T && !REDUCE) {
        handPose(t);
        burst(HC.x + 10, HC.y - 6, t - T.t, 0.7, 7, 34, 8, T.sd);
        burst(SUN[0], SUN[1], t - T.tGone + 0.1, 0.8, 8, 26, 7, T.sd + 3);
        burst(SUN[0], SUN[1], t - T.tRet + 0.05, 0.7, 8, 24, 7, T.sd + 7);
        burst(HC.x, HC.y, t - T.tE + 0.15, 0.8, 9, 40, 9, T.sd + 11);
      }
      // ---- 鼻煙 ----
      smokeAt(t); headAt(t);
      const ha = HS.a, hc = Math.cos(ha), hsn = Math.sin(ha);
      for (let j = 0; j < 2; j++) {
        const s = SMK[j]; if (s.a <= 0.002 && s.pa <= 0.002) continue;
        const D = C.smoke[j], b = D.box, ju = D.jetUV, pu = D.puffUV;
        // 鼻の 穴は 頭と いっしょに 動く
        const nx0 = D.tip[0] - HEADP[0], ny0 = D.tip[1] - HEADP[1];
        const tx = HEADP[0] + hc * nx0 - hsn * ny0 + HS.tx, ty = HEADP[1] + hsn * nx0 + hc * ny0 + HS.ty;
        if (s.a > 0.002) rectQ(b[0], b[1], b[2], b[3], D.tip[0], D.tip[1], tx + s.jx, ty + s.jy, s.js, ha, ju[0] / AW, (360 + ju[1]) / AH, (ju[0] + ju[2]) / AW, (360 + ju[1] + ju[3]) / AH, s.a, 0.6 * sm((s.u - 0.1) / 0.3));
        if (s.pa > 0.002) {
          const px = tx + (D.puff[0] - D.tip[0]) + s.px, py = ty + (D.puff[1] - D.tip[1]) + s.py;
          rectQ(b[0], b[1], b[2], b[3], D.puff[0], D.puff[1], px, py, s.ps, ha * 0.5, pu[0] / AW, (360 + pu[1]) / AH, (pu[0] + pu[2]) / AW, (360 + pu[1] + pu[3]) / AH, s.pa, s.pg);
          // ちぎれた 小さな もこもこ：雲の ふちから 外へ ただよいながら しぼんで 消える
          const u = s.u;
          if (u > 0.55 && u < 1.3) {
            const ax = D.puff[0] - D.tip[0], ay = D.puff[1] - D.tip[1], L = Math.hypot(ax, ay), nx = ax / L, ny = ay / L;
            for (let m = 0; m < 3; m++) {
              const ub = 0.55 + 0.06 * m, life = 0.62 - 0.05 * m, v = (u - ub) / life; if (v <= 0 || v >= 1) continue;
              const an = (m - 1) * 0.95 + (j ? 0.25 : -0.25), ca = Math.cos(an), sa = Math.sin(an), dx = nx * ca - ny * sa, dy = nx * sa + ny * ca;
              const r0 = D.r * 0.8, dd = r0 + (16 + 6 * m) * (1 - (1 - v) * (1 - v));
              const sc = (0.36 - 0.06 * m) * Math.sin(Math.PI * Math.min(1, 0.5 + v * 0.5)) * sm(v / 0.12) ;
              if (sc < 0.01) continue;
              rectQ(b[0], b[1], b[2], b[3], D.puff[0], D.puff[1], px + dx * dd, py + dy * dd - 8 * v, sc, 0.4 * m, pu[0] / AW, (360 + pu[1]) / AH, (pu[0] + pu[2]) / AW, (360 + pu[1] + pu[3]) / AH, 1 - sm((v - 0.85) / 0.15), 0.25 * v);
            }
          }
        }
      }
      // ---- ちょうちょ ----
      bflyAt(t);
      if (BS.on) {
        const B = visitAt(t);
        KB1 = wingK(B, t - dt * 0.25); KB2 = wingK(B, t - dt * 0.5); KB3 = wingK(B, t - dt * 0.75);
        const G = C.bfly, c = Math.cos(BS.bank), s = Math.sin(BS.bank);
        const gx0 = (G.glow[0] - G.anchor[0]) * BS.face * BS.sc, gy0 = (G.glow[1] - G.anchor[1]) * BS.sc;
        glowQ(BS.x + c * gx0 - s * gy0, BS.y + s * gx0 + c * gy0, 56 * BS.sc, (0.42 + 0.06 * Math.sin(t * 2.3)) * BS.a);
        // この こまの 間の 少し 前の すがたを うすく 重ねる（速く 動く 時も こまが とんで 見えない）
        const X0 = BS.x, Y0 = BS.y, sh = Math.min(dt, 1 / 30) * 0.9;
        for (let j = 2; j >= 1; j--) {
          bflyAt(t - sh * j / 2); if (!BS.on) continue;
          const mv = Math.hypot(BS.x - X0, BS.y - Y0); if (mv < 1.2) continue;
          const ga = (j === 2 ? 0.26 : 0.46) * Math.min(1, mv / 4);
          partQ(1, BS.k, ga); partQ(0, 1, ga); partQ(2, BS.k, ga);
        }
        bflyAt(t);
        wingBlur(1, 0.06); partQ(0, 1, 1); wingBlur(2, 0);
        // 飛んだ 道に 残る 金の つぶ
        const R = 16, i1 = Math.floor((t - B.t) * R), i0 = Math.max(0, Math.floor((t - 1.0 - B.t) * R));
        for (let i = i0; i <= i1; i++) {
          const te = B.t + i / R; if (te > t) continue;
          const age = t - te; if (age >= 1.0) continue;
          visitPos(B, te, vp2);
          const h1 = hsh(B.sd + i * 1.37), h2 = hsh(B.sd + i * 2.91), h3 = hsh(B.sd + i * 4.13);
          const a = (1 - age) * (1 - age) * (0.65 + 0.35 * Math.sin(age * 17 + h2 * 6)) * sm(age / 0.08) * BS.a;
          starQ(vp2.x + (h1 - 0.5) * 18 * vp2.sc, vp2.y - 20 * vp2.sc + (h3 - 0.5) * 18 * vp2.sc + (12 + 10 * h1) * age, (4 + 5 * h3) * (0.4 + vp2.sc) * (1 - 0.35 * age), a, h1 * 3, 0);
        }
        bflyAt(t);
      }
    };
    const UB = [0, 0, 0];
    const setFrame = (t, dt) => {
      ensure(t);
      const u = PB.u, br = breath(t), T = tripAt(t), B = visitAt(t);
      headAt(t);
      gl.uniform4f(u.uHd, HEADP[0], HEADP[1], HS.a, 0);
      gl.uniform4f(u.uHt, HS.tx, HS.ty, 0, 0);
      gl.uniform4f(u.uBd, BODYC[0], BODYC[1], (REDUCE ? 0.003 : 0.006) * br, (REDUCE ? 0.007 : 0.015) * br);
      gl.uniform4f(u.uMn, REDUCE ? 0.8 : 2.6, TAU * t / (REDUCE ? 7.0 : 4.2), TAU * t / (REDUCE ? 9.0 : 5.6), 0);
      gl.uniform4f(u.uLg, LEGP[0], LEGP[1], legAngle(t), -3.2 * tapAt(t));
      // 耳：ときどき ぴくっ・ちょうちょが 来たら ぴくぴく
      let eL = 0, eR = 0;
      if (!REDUCE) {
        const i = lastBefore(ET, t); if (i >= 0) { const b = bump2(t, ET[i].t, 0.4); if (ET[i].s === 0) eL += ET[i].a * b; else eR += ET[i].a * b; }
        if (B) { const nr = win(t, B.tIn - 0.5, B.tBlown + 0.5, 0.4, 0.5); eL += 0.05 * nr * Math.sin(TAU * t * 1.6); eR -= 0.06 * nr * Math.sin(TAU * t * 1.3 + 1); }
      }
      huffFace(t);
      const scarf = REDUCE ? 0.01 * Math.sin(TAU * t / 4) : 0.045 * Math.sin(TAU * t / 2.3) + 0.025 * Math.sin(TAU * t / 1.1 + 0.7);
      gl.uniform4f(u.uEa, eL, eR, scarf, 1.6 * HUF.brow);
      gl.uniform4f(u.uEp, EARP[0], EARP[1], EARP[2], EARP[3]);
      gl.uniform4f(u.uSc, SCARFP[0], SCARFP[1], 0, 0);
      gl.uniform4f(u.uCk, 0.07 * HUF.cheek, 0.16 * HUF.flare, 0, 0);
      gazeAt(t);
      gl.uniform4f(u.uGz, GZ.lx, GZ.ly, GZ.rx, GZ.ry);
      trailAt(t);
      gl.uniform4f(u.uTrl, TR.x, TR.dir, TR.len, TR.a);
      gl.uniform4f(u.uAm, t, REDUCE ? 0.6 : 2.4, REDUCE ? 0.05 : 0.16, REDUCE ? 0.3 : 1.0);
      gl.uniform4f(u.uQ, SW / cv.width, FILT, 0, 0);
      UB[0] = blinkAt(t - 0.75 * dt); UB[1] = blinkAt(t); UB[2] = blinkAt(t - 0.375 * dt);
      gl.uniform4f(u.uBl, UB[0], UB[1], UB[2], 0);
    };
    const draw = (t, dt) => {
      dt = clamp(dt || 1 / 60, 1 / 240, 1 / 24);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.disable(gl.BLEND);
      gl.useProgram(PB.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TB); gl.uniform1i(PB.u.uBase, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TF); gl.uniform1i(PB.u.uF, 1);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, TT); gl.uniform1i(PB.u.uTr, 2);
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, TE); gl.uniform1i(PB.u.uEye, 3);
      setFrame(t, dt);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.disableVertexAttribArray(3);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      sprites(t, dt);
      if (nq) {
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(PS.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TS); gl.uniform1i(PS.u.uTex, 0);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TF); gl.uniform1i(PS.u.uF, 1);
        gl.uniform4f(PS.u.uLg, LEGP[0], LEGP[1], legAngle(t), 0); gl.uniform2f(PS.u.uRs, cv.width, cv.height);
        gl.bindBuffer(gl.ARRAY_BUFFER, vbuf); if (GL2) gl.bufferSubData(gl.ARRAY_BUFFER, 0, VB, 0, nq * 42); else gl.bufferSubData(gl.ARRAY_BUFFER, 0, VB.subarray(0, nq * 42));   // 毎こま 新しい 配列を 作らない
        gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2); gl.enableVertexAttribArray(3);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 28, 8); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 28, 16); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 28, 24);
        gl.drawArrays(gl.TRIANGLES, 0, nq * 6);
        gl.disable(gl.BLEND);
      }
    };

    // ---- 大きさ・画質・こまの 間かく（ほかの 壁紙と 同じ 決まり）----
    let cssW = 0, needSize = true, q = 1, fAcc = 0, fN = 0, fastN = 0, fFast = 0;
    const resize = () => {
      if (!needSize) return; needSize = false; if (!cssW) cssW = stage.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);          // iPhone（3倍の 画面）も 画面の 細かさの まま 描く（前は 2倍まで：1.5倍に のばされて ぼやけて いた）
      const w = Math.max(2, Math.min(SW, Math.round(cssW * dpr * q))), h = Math.max(2, Math.round(w * SH / SW));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    };
    let last = 0, speed = 1, paused = false, raf = 0, visible = true, frames = 0, covered = false;
    if ('ResizeObserver' in window) new ResizeObserver(es => { cssW = es[0].contentRect.width; needSize = true; if (ready && !raf) { resize(); draw(simT, 1 / 60); } }).observe(stage);
    const govern = ms => {
      if (ms <= 0 || ms > 250) return;
      fAcc += ms; fN++; if (ms < 22) fFast++;
      if (fN < 30) return;
      const avg = fAcc / fN, fast = fFast; fAcc = 0; fN = 0; fFast = 0;
      if (avg > 21 && (fast >= 3 || avg > 36) && q > 0.7) { q = Math.max(0.7, q * 0.85); needSize = true; fastN = 0; }   // 下げても 0.7 まで（あらく なりすぎない）
      else if (avg < 17.5 && q < 1) { if (++fastN >= 4) { q = Math.min(1, q * 1.1); needSize = true; fastN = 0; } }
      else fastN = 0;
    };
    const seen = new Set([stage]);
    const running = () => ready && !paused && visible && !covered && seen.size > 0 && !ctl.hold && !ctl.dead;
    const fpsEl = { textContent: '' };
    let fpsT = 0, fpsN = 0;
    const showFps = f => { const full = Math.min(SW, Math.round(cssW * (window.devicePixelRatio || 1))), qq = Math.min(100, Math.round(100 * cv.width / Math.max(1, full))); fpsEl.textContent = Math.round(f) + ' こま/秒・画質 ' + qq + '%' + (f < 40 ? '（30前後の 時は、ブラウザの 節電で こまが 半分に なってるよ。ページを 1回 タップするか、低電力モードを 切ってね）' : ''); };
    const loop = now => {
      raf = 0;
      const ms = last ? now - last : 0; last = now;
      if (!fpsT) fpsT = now; else { fpsN++; if (now - fpsT >= 1000) { showFps(fpsN * 1000 / (now - fpsT)); fpsT = now; fpsN = 0; } }
      const dt = Math.min(0.1, ms / 1000);
      govern(ms);
      simT += dt * speed; frames++;
      resize(); draw(simT, dt * speed);
      if (running()) raf = requestAnimationFrame(loop);
    };
    const schedule = () => { if (running() && !raf) { last = 0; raf = requestAnimationFrame(loop); } };
    const halt = () => { if (raf) cancelAnimationFrame(raf); raf = 0; fpsT = 0; fpsN = 0; fpsEl.textContent = '—'; };
    on(document, 'visibilitychange', () => { visible = document.visibilityState === 'visible'; if (visible) schedule(); else halt(); });
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }); if (seen.size) schedule(); else halt(); });
      io.observe(stage);
    }
    on(document, 'fx:cover', e => { covered = !!e.detail; if (covered) halt(); else schedule(); });

    // ---- ボタン ----
    // ためし用（時間を 止めて 1こまだけ 描く）
    API = { kick: () => schedule(), halt: () => halt(),
      get ready() { return ready; },
      stop() { paused = true; halt(); },
      render(t, shot, dt) { needSize = true; resize(); draw(t, dt || 1 / 60); const e = gl.getError(); return { err: e, url: shot ? cv.toDataURL('image/jpeg', 0.92) : '' }; },
      info() { return { gl2: GL2, w: cv.width, h: cv.height, q, covered, reduce: REDUCE, simT, frames, running: !!raf, sprites: nq, trips: CT.length, visits: BV.length, huffs: HF.length, blinks: BL.length }; },
      trips(until) { ensure(until); return CT.filter(T => T.t <= until).map(T => ({ t0: T.t, tL: T.tL, tGone: T.tGone, tRet: T.tRet, tLand: T.tLand, tE: T.tE })); },
      visits(until) { ensure(until); return BV.filter(B => B.t <= until).map(B => ({ t0: B.t, tIn: B.tIn, tHv: B.tHv, tHuff: B.tHuff, tBlown: B.tBlown, tE: B.tE })); },
      huffs(until) { ensure(until); return HF.filter(h => h.t <= until).map(h => ({ t: h.t, k: h.k, at: !!h.at })); },
      blinks(until) { ensure(until); return BL.filter(b => b.t <= until).map(b => b.t); },
      taps(until) { ensure(until); return TP.filter(b => b.t <= until).map(b => b.t); },
      hand(t) { ensure(t); handPose(t); cardCorners(HC.x, HC.y, HC.s, HC.rot, HC.yaw, HC.pitch); return { x: HC.x, y: HC.y, s: HC.s, rot: HC.rot, q: Array.from(QQ) }; },
      held(t) { ensure(t); return !flying(t); },
      card(t) { ensure(t); const T = tripAt(t); flyPose(T, t); if (!FC.on) return { on: false, phase: FC.phase }; cardCorners(FC.x, FC.y, FC.s, FC.rot, FC.yaw, FC.pitch); return { on: true, phase: FC.phase, x: FC.x, y: FC.y, s: FC.s, rot: FC.rot, yaw: FC.yaw, pitch: FC.pitch, face: FC.face, flip: FC.flip, occ: FC.occ, alpha: FC.alpha, q: Array.from(QQ) }; },
      trail(t) { ensure(t); trailAt(t); return Object.assign({}, TR); },
      bfly(t) { ensure(t); bflyAt(t); return { on: BS.on, x: BS.x, y: BS.y, k: BS.k, face: BS.face, bank: BS.bank, sc: BS.sc, a: BS.a }; },
      gaze(t) { ensure(t); gazeAt(t); return Object.assign({}, GZ); },
      head(t) { ensure(t); headAt(t); return Object.assign({}, HS); },
      face(t) { ensure(t); huffFace(t); return Object.assign({}, HUF); },
      smoke(t) { ensure(t); smokeAt(t); return SMK.map(s => ({ a: s.a, pa: s.pa, js: s.js, ps: s.ps })); },
      blink(t) { ensure(t); return blinkAt(t); },
      leg(t) { return legAngle(t); },
      tap(t) { ensure(t); return tapAt(t); },
      callCard: t => startNow(t, 'card'),
      callBfly: t => startNow(t, 'fly'),
      huffNow: t => startNow(t, 'huff'),
      setSim(t) { simT = t; },
      noGaze(v) { NOGAZE = !!v; },
      setFilter(v) { FILT = v; },
    };

    (async () => {
      try {
        const [bg, fd, tr, bf, cd, cf, sk, ey, cfg] = await Promise.all([loadImg(B('bg2.webp')), loadImg(B('fields.webp')), loadImg(B('trail.webp')), loadImg(B('bfly.webp')), loadImg(B('card.webp')), loadImg(B('card_face.webp')), loadImg(B('smoke.webp')), loadImg(B('eyes.webp')),
          fetch(B('tsuki.json')).then(r => { if (!r.ok) throw new Error('tsuki.json'); return r.json(); })]);
        C = cfg;
        BFR.x0 = C.bfly.rect[0]; BFR.y0 = C.bfly.rect[1]; BFR.x1 = C.bfly.rect[2]; BFR.y1 = C.bfly.rect[3];
        buildPaths();
        PB = prog(VS_BG, FS_BG(), ['aQ']); PS = prog(VS_SP, FS_SP, ['aP', 'aT', 'aA', 'aW']);
        quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
        vbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbuf); gl.bufferData(gl.ARRAY_BUFFER, VB.byteLength, gl.DYNAMIC_DRAW);
        TB = texOf(bg, { rgb: true, mip: true }); TF = texOf(fd, { rgb: true }); TT = texOf(tr, { pre: true, mip: true }); TE = texOf(ey, { pre: true, mip: true }); TS = spriteAtlas(bf, cd, cf, sk);
        // 目の 形（変わらない 値）
        gl.useProgram(PB.p);
        const eye = (k, n0, nT, nB, nX, nS) => {
          const E = C.eyes[k];
          gl.uniform4f(PB.u[n0], E.c[0], E.c[1], E.cs, E.sn);
          gl.uniform4f(PB.u[nT], E.top[0], E.top[1], E.top[2], E.top[3]); gl.uniform4f(PB.u[nB], E.bot[0], E.bot[1], E.bot[2], E.bot[3]);
          gl.uniform4f(PB.u[nX], E.u0, E.u1, E.top[4], E.bot[4]);
          gl.uniform4f(PB.u[nS], E.lidR, 4, 0, 0);
        };
        eye('L', 'uL0', 'uLT', 'uLB', 'uLX', 'uLS'); eye('R', 'uR0', 'uRT', 'uRB', 'uRX', 'uRS');
        const Tr = C.trail; gl.uniform4f(PB.u.uTrb, Tr.x, Tr.y, Tr.w, Tr.h);
        ready = true; msg.style.display = 'none'; Promise.resolve().then(() => { try { if (!ctl.dead && ctl.onReady) ctl.onReady(); } catch (e) { } });
        resize(); draw(simT, 1 / 60); schedule();
      } catch (e) { fail('読み込めなかったよ（' + (e && e.message ? e.message : e) + '）'); }
    })();
    }
    const api = API || {};
    return {
      api: api, canvas: cv,
      kick() { try { if (api.kick) api.kick(); } catch (e) { } },
      destroy() {
        ctl.dead = true;
        try { if (api.halt) api.halt(); } catch (e) { }
        OBS.forEach(o => { try { o.disconnect(); } catch (e) { } }); OBS.length = 0;
        OFF.forEach(f => { try { f(); } catch (e) { } }); OFF.length = 0;
        try { const g = cv.getContext('webgl2') || cv.getContext('webgl'); const x = g && g.getExtension('WEBGL_lose_context'); if (x && !ctl.lost) x.loseContext(); } catch (e) { }
        if (cv.parentNode) cv.parentNode.removeChild(cv);
      }
    };
  };
})();
