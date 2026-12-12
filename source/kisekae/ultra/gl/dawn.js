// ウルトラパックの 動く 壁紙「dawn」（kisekae/ultra/gl_conv.py が 見本ページから 作る：手で 直さない）
(function () {
  'use strict';
  const KSGL = window.KSGL = window.KSGL || {};
  KSGL['dawn'] = function (stage, base, ctl) {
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
    const win = (t, a, b, ri, fo) => sm((t - a) / ri) * (1 - sm((t - (b - fo)) / fo));                          // a〜b の 間 1（入り ri・出 fo）
    const SW = 1959, SH = 803;
    let C = null, NX = 0, NY = 0;            // 設定・ちょうちょの 足の 位置（鼻の 上）

    // ======== 時間だけで 決まる 予定（同じ 時間なら いつも 同じ 動き）========
    const lastBefore = (L, t) => { let lo = 0, hi = L.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (L[m].t <= t) { r = m; lo = m + 1; } else hi = m - 1; } return r; };
    // ちょうちょの 行き先の 候補（顔の 前・頭の 上・右の 空）
    const POOL = [[1580, 172], [1668, 112], [1748, 205], [1655, 288], [1528, 100], [1424, 62], [1318, 46], [1612, 58], [1722, 300], [1462, 170]];
    const cr = (p0, p1, p2, p3, u, o) => {       // Catmull-Rom
      const u2 = u * u, u3 = u2 * u;
      for (let k = 0; k < 2; k++) o[k] = 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u3);
    };
    // 点を つないだ なめらかな 道（長さで 進められる ように 表を 作る）
    const arcTable = pts => {
      const S = [], o = [0, 0];
      for (let i = 1; i < pts.length - 2; i++) for (let j = 0; j < 24; j++) { cr(pts[i - 1], pts[i], pts[i + 1], pts[i + 2], j / 24, o); S.push(o[0], o[1]); }
      S.push(pts[pts.length - 2][0], pts[pts.length - 2][1]);
      const cum = [0]; for (let i = 2; i < S.length; i += 2) cum.push(cum[cum.length - 1] + Math.hypot(S[i] - S[i - 2], S[i + 1] - S[i - 1]));
      return { S: new Float32Array(S), cum: new Float32Array(cum), L: cum[cum.length - 1] };
    };
    const pathAt = (P, s, o) => {
      const c = P.cum; let lo = 0, hi = c.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= s) lo = m; else hi = m; }
      const f = c[hi] > c[lo] ? clamp((s - c[lo]) / (c[hi] - c[lo]), 0, 1) : 0;
      o.x = lerp(P.S[lo * 2], P.S[hi * 2], f); o.y = lerp(P.S[lo * 2 + 1], P.S[hi * 2 + 1], f);
    };
    // 動き出しと 止まりを なめらかに（はじめ a だけ 加速・おわり a だけ 減速・まん中は 同じ 速さ）
    const trap = (u, a) => { u = clamp(u, 0, 1); const v = 1 / (1 - a); return u < a ? v * u * u / (2 * a) : u > 1 - a ? 1 - v * (1 - u) * (1 - u) / (2 * a) : v * (u - a / 2); };
    const backOut = u => { u = clamp(u, 0, 1) - 1; return 1 + 2.70158 * u * u * u + 1.70158 * u * u; };
    // ---- 出来事：ちょうちょが 飛ぶ（FL）・幻の馬の カードが 見に 来る（CV）----
    const FL = [], CV = []; let cvNext = -1, genT = 0; const flR = mul32(311), cvR = mul32(733);
    const tmpQ = { x: 0, y: 0 };
    const makeFlight = (t0, r) => {
      const pts = [[NX, NY], [NX, NY], [NX - 6, NY - 34]], used = [];
      const n = 3 + (r() < 0.45 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        let k = 0, tries = 0;
        do { k = (r() * POOL.length) | 0; tries++; } while (tries < 30 && (used.indexOf(k) >= 0 || (used.length && Math.hypot(POOL[k][0] - POOL[used[used.length - 1]][0], POOL[k][1] - POOL[used[used.length - 1]][1]) < 130)));
        used.push(k); pts.push(POOL[k]);
      }
      pts.push([NX + 70, NY - 54], [NX + 3, NY - 18], [NX + 3, NY - 18]);
      const P = arcTable(pts), D = clamp(P.L / 165, 4.5, 9.0);
      const tH = t0 + D, tT1 = tH + 0.34, tT2 = tT1 + 0.44, tE = tT2 + 0.45;
      const F = { t: t0, D, tH, tT1, tT2, tE, S: P.S, cum: P.cum, L: P.L, sd: r() * 1000, turns: [] };
      // 向きを 変える 時（右へ 進むと 左右 反転）：道の 横の 速さで 決める（ひらひらで ぱたぱた 変えない）
      let face = 1, run = 0, last = t0 - 0.5;
      for (let tt = t0 + 0.35; tt < tH - 0.45; tt += 0.05) {
        pathAt(F, trap((tt - t0) / D, 0.15) * F.L, tmpQ); const x0 = tmpQ.x; pathAt(F, trap((tt + 0.05 - t0) / D, 0.15) * F.L, tmpQ);
        const vx = (tmpQ.x - x0) / 0.05, want = vx > 35 ? -1 : vx < -35 ? 1 : face;
        // 0.3秒 その 向きに 進み 続けたら 向きを 変える（前に 変えてから 0.8秒は 変えない）
        if (want !== face) { if (++run >= 6 && tt - 0.25 > last + 0.8) { last = tt - 0.25; F.turns.push(last); face = want; run = 0; } } else run = 0;
      }
      if (face !== 1) F.turns.push(Math.max(last + 0.6, tH - 0.32));   // 止まる 前は 元の 向き（左）へ
      return F;
    };
    const MOON = [142, 104];
    const makeCard = (t0, r) => {
      const A = [lerp(1640, 1670, r()), lerp(130, 158, r())], B = [lerp(1628, 1645, r()), lerp(192, 208, r())], Cp = [lerp(1620, 1650, r()), lerp(88, 110, r())];   // A 着く・B 幻の馬の 面で じーっ（ちょうちょに かからない）・C 上
      // 行きも 帰りも 神様馬の 頭の うしろを 通る（耳や 毛に かくれて、反対がわから 出て くる）
      const go = arcTable([MOON, MOON, [330, lerp(52, 72, r())], [lerp(600, 680, r()), lerp(78, 112, r())], [lerp(900, 980, r()), lerp(60, 85, r())], [1240, lerp(88, 104, r())], [1500, lerp(100, 112, r())], A, A]);
      const back = arcTable([Cp, Cp, [1500, 82], [1260, lerp(84, 100, r())], [1000, lerp(60, 78, r())], [700, lerp(40, 58, r())], [430, lerp(42, 60, r())], [MOON[0] + 70, MOON[1] - 14], MOON, MOON]);   // 月の 手前は 長めに（行き過ぎて もどらない）
      const tA = t0 + 0.6, tGo = tA + clamp(go.L / 330, 3.8, 5.2), tI = tGo + 4.6, tBack = tI + clamp(back.L / 380, 3.6, 4.8), tE = tBack + 0.6;
      return { t: t0, tA, tGo, tI, tBack, tE, A, B, C: Cp, go, back, sd: r() * 1000 };
    };
    // カード：帰って から 8〜19秒で また 来る。ちょうちょ：はじめは 3秒・あとは カードの 来ない 間に 入る 時だけ 飛ぶ（重ならない）
    const genEvents = to => {
      if (REDUCE) return;
      if (cvNext < 0) { const F = makeFlight(3.0, flR); FL.push(F); genT = F.tE; cvNext = Math.max(F.tE + 2.0, lerp(8, 19, cvR())); }
      while (cvNext < to) {
        const V = makeCard(cvNext, cvR); CV.push(V);
        const next = V.tE + lerp(8, 19, cvR());
        const F = makeFlight(V.tE + lerp(1.5, 3.0, flR()), flR);
        if (F.tE + 1.5 <= next) FL.push(F);
        genT = V.tE; cvNext = next;
      }
    };
    const flightAt = t => { const i = lastBefore(FL, t); return i >= 0 && t < FL[i].tE + 2.0 ? FL[i] : null; };
    const cardAt = t => { const i = lastBefore(CV, t); return i >= 0 && t < CV[i].tE + 1.5 ? CV[i] : null; };
    const busy = t => { const F = flightAt(t), V = cardAt(t); return !!((F && t < F.tE) || (V && t < V.tE)); };
    // まばたき・耳ぴくっ・止まって いる 時の 羽の ひらき
    const BL = [], ET = [], WG = []; let blT = 1.6, etT = 4.0, wgT = 2.0; const blR = mul32(57), etR = mul32(91), wgR = mul32(133);
    const genMisc = to => {
      while (blT < to) { BL.push({ t: blT }); if (blR() < 0.2) BL.push({ t: blT + 0.3 }); blT += lerp(2.8, 6.0, blR()); }
      while (etT < to) { ET.push({ t: etT, s: etR() < 0.5 ? 0 : 1, a: (etR() < 0.5 ? -1 : 1) * lerp(0.08, 0.14, etR()) }); etT += lerp(4.0, 9.0, etR()); }
      while (wgT < to) { WG.push({ t: wgT, a: lerp(0.35, 0.6, wgR()) }); wgT += lerp(3.0, 6.5, wgR()); }
    };
    let genUntil = -1;
    const prune = (L, t) => { if (L.length > 160 && L[80].t < t - 120) L.splice(0, 80); };
    const ensure = t => {
      if (t <= genUntil) return;
      genEvents(t + 60); genMisc(t + 60);
      const pt = Math.min(t, simT + 1);                         // 古い 予定は 今の 時間から 見て すてる（先の 時間を 聞かれても 消さない）
      prune(FL, pt); prune(CV, pt); prune(BL, pt); prune(ET, pt); prune(WG, pt);
      genUntil = t + 40;
    };
    // 今すぐ（ちょうちょ／カード）：何か して いる 間は 何も しない
    const startNow = (t, kind) => {
      ensure(t); if (REDUCE || busy(t)) return false;
      let planned = 1e9; for (let i = 0; i < CV.length; i++) if (CV[i].t > t) { planned = CV[i].t; break; }   // 次の カードの 予定
      while (FL.length && FL[FL.length - 1].t > t) FL.pop();
      while (CV.length && CV[CV.length - 1].t > t) CV.pop();
      if (kind === 'card') { const V = makeCard(t + 0.05, cvR); CV.push(V); cvNext = V.tE + lerp(8, 19, cvR()); }
      else { const F = makeFlight(t + 0.05, flR); FL.push(F); cvNext = Math.max(F.tE + 2.0, planned < 1e9 ? planned : F.tE + lerp(8, 19, cvR())); }
      genUntil = -1; ensure(t); return true;
    };

    // ======== 動きの 計算 ========
    const breath = t => { const ph = t / (REDUCE ? 5.0 : 3.6) + 0.06 * Math.sin(t * 0.37); return 0.5 - 0.5 * Math.cos(TAU * ph); };
    // ちょうちょの 位置（頭が 動かない と した 時）：飛ぶ 道・ひらひら・鼻への つん・つん
    const RP = { x: 0, y: 0, fly: 0 }, tmpP = { x: 0, y: 0, fly: 0 };
    const rawPos = (t, o) => {
      o.x = NX; o.y = NY; o.fly = 0;
      const F = flightAt(t); if (!F || t < F.t) return o;
      o.fly = win(t, F.t, F.tT2 + 0.3, 0.3, 0.7);
      if (t < F.tH) {
        const tau = (t - F.t) / F.D;
        pathAt(F, trap(tau, 0.15) * F.L, o);
        const fl = sm(tau / 0.15) * (1 - sm((tau - 0.82) / 0.18));
        o.x += fl * 2.2 * Math.sin(TAU * 1.1 * t + F.sd); o.y += fl * 4.2 * Math.sin(TAU * 1.8 * t + F.sd * 0.7);
      } else if (t < F.tT1) { const u = (t - F.tH) / (F.tT1 - F.tH); o.x = NX + 3 * (1 - sm(u)); o.y = NY - 18 * (1 - u * u); }
      else if (t < F.tT2) { o.y = NY - 9 * Math.sin(Math.PI * (t - F.tT1) / (F.tT2 - F.tT1)); }
      return o;
    };
    // 向き：+1 ＝ 元の 向き（左）・-1 ＝ 反転。向きを 変える 時は 0.26秒で くるっと（うすく なって 反対へ）
    const faceAt = (F, t) => {
      let f = 1; const T = F.turns;
      for (let i = 0; i < T.length; i++) {
        if (t < T[i]) break;
        const u = (t - T[i]) / 0.26;
        if (u < 1) return f * Math.cos(Math.PI * u);
        f = -f;
      }
      return f;
    };
    // 羽：1 ＝ 元の 形（立てて 閉じた 羽）・小さい ほど ひらく。速さが 変わっても つながった まま
    const wingFly = (F, t) => {
      if (!F || t < F.t) return 1;
      const tH = F.tH, t2 = F.tT2;
      const A = 0.84 * sm((t - F.t) / 0.2) * (t < tH ? 1 : lerp(1, 0.8, sm((t - tH) / 0.3))) * (t < t2 ? 1 : Math.exp(-(t - t2) * 2.6));
      const u2 = clamp(t - tH, 0, 0.25), u4 = clamp(t - t2, 0, 0.3);
      const cyc = 6 * (Math.min(t, tH) - F.t) + (6 * u2 - 3.6 * u2 * u2) + 4.2 * clamp(t - tH - 0.25, 0, t2 - tH - 0.25)
        + (4.2 * u4 - (2.6 / 0.6) * u4 * u4) + 1.6 * Math.max(0, t - t2 - 0.3);       // 1秒に 6回 → 4.2回 → 1.6回
      return 1 - A * (0.5 - 0.5 * Math.cos(TAU * cyc));
    };
    // 止まって いる 時の ゆっくり ひらく 羽（飛ぶ 前後に かかる 時は お休み：とちゅうで 切れない ように）
    const wingRest = t => {
      const i = lastBefore(WG, t); if (i < 0) return 0;
      const e = WG[i], u = t - e.t; if (u >= 1.3) return 0;
      const j = lastBefore(FL, e.t + 1.5); if (j >= 0 && FL[j].t <= e.t + 1.5 && FL[j].tE + 1.1 >= e.t) return 0;
      return e.a * Math.pow(Math.sin(Math.PI * u / 1.3), 2);
    };
    const wingK = t => Math.min(wingFly(flightAt(t), t), 1 - wingRest(t));
    const crossAt = t => { const F = flightAt(t); return F ? win(t, F.tT1 - 0.25, F.tE + 1.5, 0.25, 0.45) : 0; };
    // ---- 幻の馬の カード：月から 出て → 空を 横切り → 神様馬の 前で じーっ → 月へ もどる ----
    const cardPos = (V, t, o) => {
      if (t < V.tA) { o.x = MOON[0]; o.y = MOON[1]; }
      else if (t < V.tGo) { const tau = (t - V.tA) / (V.tGo - V.tA); pathAt(V.go, trap(tau, 0.25) * V.go.L, o); o.y += 6 * Math.sin(TAU * 0.8 * t + V.sd) * sm(tau / 0.2) * (1 - sm((tau - 0.8) / 0.2)); }
      else if (t < V.tI) {
        const u = t - V.tGo; let x = V.A[0], y = V.A[1];
        if (u >= 0.6 && u < 1.4) { const k = sm5((u - 0.6) / 0.8); x = lerp(V.A[0], V.B[0], k); y = lerp(V.A[1], V.B[1], k); }
        else if (u >= 1.4 && u < 3.4) { x = V.B[0]; y = V.B[1]; }
        else if (u >= 3.4 && u < 4.2) { const k = sm5((u - 3.4) / 0.8); x = lerp(V.B[0], V.C[0], k); y = lerp(V.B[1], V.C[1], k); }
        else if (u >= 4.2) { x = V.C[0]; y = V.C[1]; }
        o.x = x; o.y = y + 4 * Math.sin(TAU * 0.9 * t + V.sd) * sm(u / 0.4) * (1 - sm((u - 4.2) / 0.4));
      }
      else if (t < V.tBack) { const tau = (t - V.tI) / (V.tBack - V.tI); pathAt(V.back, trap(tau, 0.25) * V.back.L, o); o.y += 5 * Math.sin(TAU * 0.8 * t + V.sd) * sm(tau / 0.2) * (1 - sm((tau - 0.8) / 0.2)); }
      else { o.x = MOON[0]; o.y = MOON[1]; }
      return o;
    };
    const cardScale = (V, t) => {
      if (t < V.tA) return 0.22 * backOut((t - V.t) / 0.6);
      if (t < V.tGo) { const u = (t - V.tA) / (V.tGo - V.tA); return 0.22 + 0.5 * u * u; }     // 近づくほど 大きく
      if (t < V.tI) { const u = t - V.tGo; return 0.72 + 0.48 * sm5((u - 0.6) / 0.8) - 0.45 * sm5((u - 3.4) / 0.8); }   // 幻の馬の 面を 見せる 間は 大きく
      if (t < V.tBack) { const u = (t - V.tI) / (V.tBack - V.tI); return 0.2 + 0.55 * (1 - u) * (1 - u); }
      return 0.2 * (1 - sm((t - V.tBack) / 0.6));
    };
    // カードの 向き（3D）：rot ＝ 面の 中の 回転（+π/2 ＝ 横向きで 上が 右）・yaw ＝ たての 軸の 回転（0 ＝ 星の 面が こちら・3π−δ ＝ 幻の馬の 面が 神様馬の 方を 向く）・pitch ＝ 上下の かたむき
    // flip ＝ 見えて いる 面の はば（0〜1）・face ＝ 幻の馬の 面が 見えて いるか・nx ＝ 見えて いる 面の 向き（－ ＝ 左の 神様馬の 方）・behind ＝ 神様馬の うしろ（遠く）を 通る
    const CP = { x: 0, y: 0, s: 0, rot: 0, yaw: 0, pitch: 0, flip: 1, face: false, behind: true, nx: 0 }, cA = { x: 0, y: 0 }, cB = { x: 0, y: 0 };
    const headingOn = (P, d) => { pathAt(P, Math.max(0, d - 16), cA); pathAt(P, Math.min(P.L, d + 16), cB); return Math.atan2(cB.y - cA.y, cB.x - cA.x); };   // 道の 進む 向き
    // 飛ぶ 間は 横向き（カードの 上が 進む 方・道の かたむきにも 合わせる）
    const landGo = (V, t) => { const tau = clamp((t - V.tA) / (V.tGo - V.tA), 0, 1); return Math.PI / 2 + 0.8 * headingOn(V.go, trap(tau, 0.25) * V.go.L); };
    const landBack = (V, t) => { const tau = clamp((t - V.tI) / (V.tBack - V.tI), 0, 1); let h = headingOn(V.back, trap(tau, 0.25) * V.back.L); if (h < 0) h += TAU; return -Math.PI / 2 + 0.8 * (h - Math.PI); };
    // じーっと 見る 間：神様馬の 顔 → 目を のぞきこむ（左へ 寄る）→ 鼻の ちょうちょを 見る（下を 向く）→ また 顔
    const LK = { d: 0, p: 0, lx: 0, ly: 0 };
    const lookPose = u => {
      const a = sm5((u - 1.85) / 0.45), b = sm5((u - 2.5) / 0.45), c = sm5((u - 3.0) / 0.3);
      LK.d = 0.62 + 0.18 * a - 0.30 * b + 0.12 * c;          // 神様馬の 方へ 向ける 角度（約36度 → 46度 → 29度 → 36度）
      LK.p = -0.12 + 0.04 * a - 0.22 * b + 0.18 * c;         // 下を 見る 角度
      LK.lx = -12 * (a - b) - 4 * (b - c); LK.ly = 5 * (b - c);
      return LK;
    };
    const cardPose = (V, t) => {
      cardPos(V, t, CP); CP.s = cardScale(V, t);
      const u = t - V.tGo, S1 = sm5((u - 0.5) / 1.0), S2 = sm5((u - 3.3) / 1.0), W = S1 * (1 - S2);
      lookPose(u); CP.x += LK.lx * W; CP.y += LK.ly * W;
      // 面の 中の 回転：飛ぶ 間は 横向き → 着く 前に 立つ → 帰る 時に また 横向き
      const up = sm5((t - (V.tGo - 0.7)) / 1.0), down = sm5((t - (V.tI - 0.4)) / 0.9);
      let rot = t < V.tI - 0.4 ? lerp(landGo(V, t), 0, up) : lerp(0, landBack(V, t), down);
      rot += 0.06 * Math.sin(TAU * 0.5 * t + V.sd) * (1 - W) + 0.035 * Math.sin(TAU * 0.7 * t + V.sd) * W;
      rot += -2.2 * (1 - sm((t - V.t) / 0.6)) + 2.2 * sm((t - V.tBack) / 0.6);           // 月から くるっと 出る・くるっと 入る
      // たての 軸：1回半 回って 幻の馬の 面で 神様馬の 方を 向く → また 1回半で うらへ。飛ぶ 間は ふわふわ
      const fly = 1 - win(u, 0.0, 4.6, 0.5, 0.3);
      const yaw = 3 * Math.PI * (S1 + S2) - LK.d * W + 0.42 * Math.sin(TAU * 0.32 * t + V.sd) * fly;
      const pitch = LK.p * W + 0.16 * Math.sin(TAU * 0.27 * t + V.sd * 1.3) * fly;
      const cy = Math.cos(yaw);
      CP.rot = rot; CP.yaw = yaw; CP.pitch = pitch;
      CP.face = cy < 0; CP.flip = Math.abs(cy * Math.cos(pitch)); CP.nx = CP.face ? -Math.sin(yaw) : Math.sin(yaw);
      CP.behind = t < V.tGo || t >= V.tI;
      return CP;
    };
    // 神様馬が 見る 所：ふだんは ちょうちょ・カードが 来たら カード
    const lookCard = t => { const V = cardAt(t); return V ? win(t, V.t + 1.4, V.tE + 0.6, 1.0, 1.4) : 0; };
    const tgtPos = (t, o) => {
      rawPos(t, o);
      const w = lookCard(t);
      if (w > 0) { cardPos(cardAt(t), t, tmpQ); o.x = lerp(o.x, tmpQ.x, w); o.y = lerp(o.y, tmpQ.y, w); }
      return o;
    };
    // 頭：いつもの ゆれ＋見る 物を 追う（少し おくれて）＋息で 少し 上下
    const HS = { a: 0, tx: 0, ty: 0 };
    const headAt = t => {
      tgtPos(t - 0.35, tmpP);
      const follow = clamp((tmpP.y - NY) * 0.00026, -0.045, 0.02) + clamp(-(tmpP.x - NX) * 0.00004, -0.012, 0.012);
      const F = flightAt(t), V = cardAt(t);
      const nod = F ? 0.012 * (bump(t, F.tT1 - 0.05, 0.3) + bump(t, F.tT2 - 0.05, 0.3)) : 0;
      const tilt = V ? 0.022 * win(t, V.tGo + 1.5, V.tGo + 3.3, 0.4, 0.4) : 0;              // じーっと 見られて 首を かしげる
      HS.a = (REDUCE ? 0.4 : 1) * (0.006 * Math.sin(TAU * t / 7.3) + 0.004 * Math.sin(TAU * t / 4.3 + 1.3)) + follow + nod + tilt;
      HS.tx = 0; HS.ty = -1.4 * breath(t) - (F ? 1.6 * win(t, F.tT1 - 0.1, F.tE + 1.2, 0.2, 0.5) : 0);
      return HS;
    };
    const NP = { x: 0, y: 0 };
    const noseAt = t => {         // 鼻の 上の 足の 位置（頭と いっしょに 動く）
      headAt(t); const px = C.head.pivot[0], py = C.head.pivot[1], c = Math.cos(HS.a), s = Math.sin(HS.a), ax = NX - px, ay = NY - py;
      NP.x = px + c * ax - s * ay + HS.tx; NP.y = py + s * ax + c * ay + HS.ty; return NP;
    };
    // ちょうちょの 全部（位置・羽・向き）
    const BS = { x: 0, y: 0, k: 1, kf: 1, face: 1, bank: 0, fly: 0, sc: 1 };
    const pA = { x: 0, y: 0, fly: 0 }, pB = { x: 0, y: 0, fly: 0 };
    const bflyAt = t => {
      rawPos(t, RP); noseAt(t);
      const F = flightAt(t);
      let att = 1, face = 1, bank = 0, sc = 1;
      if (F && t >= F.t && t < F.tH) {
        const tau = (t - F.t) / F.D, w = sm(tau / 0.12) * (1 - sm((tau - 0.86) / 0.14));
        att = 1 - w; face = faceAt(F, t);
        rawPos(t - 0.2, pA); rawPos(t + 0.2, pB);
        bank = w * clamp((pB.y - pA.y) / 0.4 * 0.0012, -0.25, 0.25) * face;
        sc = 1 + 0.16 * w;                       // 飛んで いる 間は 少し 手前（大きく）
      }
      BS.x = RP.x + (NP.x - NX) * att; BS.y = RP.y + (NP.y - NY) * att; BS.fly = RP.fly;
      BS.k = wingK(t); BS.kf = Math.min(1, BS.k + 0.06);
      BS.face = face; BS.bank = bank; BS.sc = sc;
      return BS;
    };
    const GZ = { nx: 0, ny: 0, fx: 0, fy: 0, cross: 0 };
    const gazeAt = t => {
      tgtPos(t - 0.12, tmpP);
      const g = C.eyes.near.gaze, h = C.eyes.far.gaze, dx = tmpP.x - NX, dy = tmpP.y - NY, x = crossAt(t);
      GZ.nx = clamp(dx * 0.055, g[0], g[1]) * (1 - x) + 3.0 * x; GZ.ny = clamp(dy * 0.05, g[2], g[3]) * (1 - x) + 3.5 * x;
      GZ.fx = clamp(dx * 0.02, h[0], h[1]) * (1 - x) - 3.0 * x; GZ.fy = clamp(dy * 0.018, h[2], h[3]) * (1 - x) + 2.2 * x;
      GZ.cross = x; return GZ;
    };
    const blinkShape = u => u < 0 ? 0 : u < 0.07 ? sm(u / 0.07) : u < 0.09 ? 1 : u < 0.18 ? 1 - sm((u - 0.09) / 0.09) : 0;
    const blinkAt = t => {
      if (REDUCE || crossAt(t) > 0) return 0;
      const i = lastBefore(BL, t); let b = i >= 0 ? blinkShape(t - BL[i].t) : 0;
      const F = flightAt(t); if (F) { const u = t - (F.tE + 1.75); if (u > 0 && u < 0.2) b = Math.max(b, u < 0.08 ? sm(u / 0.08) : 1 - sm((u - 0.08) / 0.12)); }   // 寄り目の あとの まばたき
      const V = cardAt(t); if (V) b = Math.max(b, blinkShape(t - (V.tGo + 1.9)), blinkShape(t - (V.tGo + 2.25)));            // 幻の馬の カードに じーっと 見られて ぱちぱち
      return b;
    };
    const PT = [3.7, 4.5, 5.3, 6.2], PP = [0.3, 2.1, 4.0, 5.2];      // 雲の 4組：ふくらむ 間かく（秒）・ずれ
    const puffs = (t, o) => {
      const sl = REDUCE ? 1.6 : 1, g = REDUCE ? 0.35 : 1;
      for (let j = 0; j < 4; j++) o[j] = g * Math.sin(TAU * t / (PT[j] * sl) + PP[j]) * (0.8 + 0.2 * Math.sin(TAU * t / (PT[j] * 3.1 * sl) + PP[j] * 1.7));
      return o;
    };

    // ======== 描く ========
    const VS_BG = `attribute vec2 aQ; varying vec2 vUV;
  void main() { vUV = vec2(aQ.x, 1.0 - aQ.y); gl_Position = vec4(aQ * 2.0 - 1.0, 0.0, 1.0); }`;
    const FS_BG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  uniform sampler2D uBase, uF, uIris;
  uniform vec4 uHd, uHt, uBd, uEa, uEp, uJw, uTl, uTa, uPf, uBo, uEn, uEf, uNT, uNB, uNX, uFT, uFB, uFX, uIr, uSkN, uSkF, uLsh, uBl;
  varying vec2 vUV;
  const vec2 S = vec2(${SW}.0, ${SH}.0);
  const float TY = 0.5 / 402.0;
  float lidA = 0.0;
  vec3 lidC = vec3(0.0);
  vec3 fld(float k, vec2 s) { vec2 uv = s / S; return texture2D(uF, vec2(uv.x, (k + clamp(uv.y, TY, 1.0 - TY)) / 6.0)).rgb; }
  vec2 rot(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
  float pl(vec4 c, float c4, float u) { return c.x + u * (c.y + u * (c.z + u * (c.w + u * c4))); }
  // まぶた：上の まぶたが 下りて くる（肌の 色で おおい、下の ふちに まつげの 線。上の まつげも だんだん かくす）
  //   uBl ＝ この こまの はじめ・おわり・まん中の まぶたの 下がり方。こまの 間に おおわれて いた 時間の 割合で 描く
  //   （速さは そのまま・こまが 少なくても まぶたの ふちが なめらかに ぶれる）
  void lid(vec2 s, vec4 T, vec4 B, vec4 X, vec4 sk) {
    float bhi = max(max(uBl.x, uBl.y), uBl.z), blo = min(min(uBl.x, uBl.y), uBl.z);
    if (bhi < 0.001) return;
    float W = X.y - X.x, ext = sk.w, u = (s.x - X.x) / W;
    if (u * W <= -ext || u >= 1.0) return;
    float uc = clamp(u, 0.0, 1.0);
    float yT = pl(T, X.z, uc), yB = pl(B, X.w, uc);
    if (u < 0.0) { float k = 1.0 + u * W / ext, m = 0.5 * (yT + yB); yT = mix(m, yT, k); yB = mix(m, yB, k); }   // 目頭へ 細く
    float H = max(yB - yT, 0.5), LH = uLsh.w;
    if (s.y < yT - LH - 1.0 || s.y > yT + bhi * H + 1.5) return;
    float bs = (s.y - yT) / H, aa = 0.8 / H, span = bhi - blo, den = span + 2.0 * aa;
    float cov = clamp((bhi - bs + aa) / den, 0.0, 1.0);                                   // おおわれて いた 割合
    float lash = clamp((min(bs + 2.2 / H, bhi + aa) - max(bs, blo - aa)) / den, 0.0, cov);  // まつげの 線が 通った 割合
    vec3 skc = sk.rgb * (0.975 + 0.03 * sin(3.14159 * smoothstep(yT - LH, yT + uBl.z * H, s.y)));
    vec3 c = (lash * uLsh.rgb + (cov - lash) * skc) / max(cov, 0.0001);
    float a = cov;
    if (s.y < yT) a = smoothstep(0.0, 0.6, uBl.z) * smoothstep(yT - LH, yT - LH + 6.0, s.y);   // 上の まつげの 帯
    if (a > lidA) { lidA = a; lidC = c; }
  }
  void main() {
    vec2 p = vUV * S;
    vec2 s = p;
    // ---- 雲：もこもこ（4組の ふくらみ）＋ ゆらぎ ----
    vec3 f2 = fld(2.0, p);
    if (f2.g > 0.003) {
      vec3 a = fld(3.0, p), b = fld(4.0, p), c = fld(5.0, p);
      vec2 d = (a.rg * 2.0 - 1.0) * uPf.x + (vec2(a.b, b.r) * 2.0 - 1.0) * uPf.y + (b.gb * 2.0 - 1.0) * uPf.z + (c.rg * 2.0 - 1.0) * uPf.w;
      // ゆらぎ：ゆっくり 流れる なめらかな 波（絵を 読まずに 計算だけで）
      vec2 n = vec2(sin(p.y * 0.021 + uBo.x + sin(p.x * 0.013 + uBo.z)), cos(p.x * 0.017 + uBo.y + sin(p.y * 0.011 - uBo.z)));
      s -= d + n * (0.5 * uTa.w * f2.g);
    }
    // ---- 神様馬 ----
    vec3 f0 = fld(0.0, s);
    float irA = 0.0; vec3 irC = vec3(0.0);
    if (f0.r + f0.g + f0.b + f2.r > 0.002) {
      s -= uBd.z * f0.g * (s - uBd.xy);                                   // 息：体が ふくらむ
      if (f0.b > 0.002) { vec2 q = s - uTl.xy; float r = length(q); s = uTl.xy + rot(q, -f0.b * (uTa.x * sin(uTl.z - r * 0.0085) + uTl.w)); }   // しっぽ
      if (f2.r > 0.002) s.x -= f2.r * uTa.y * sin(uTa.z - s.y * 0.011);   // たてがみ
      if (f0.r > 0.002) s = uHd.xy + rot(s - uHt.xy * f0.r - uHd.xy, -uHd.z * f0.r);   // 頭
      vec3 f1 = fld(1.0, s);
      if (f1.r > 0.002) s = uEp.xy + rot(s - uEp.xy, -uEa.x * f1.r);     // 左の 耳
      if (f1.g > 0.002) s = uEp.zw + rot(s - uEp.zw, -uEa.y * f1.g);     // 右の 耳
      if (f1.b > 0.002) s = uJw.xy + rot(s - uJw.xy, -uEa.z * f1.b);     // あご（にっこり）
      vec2 dn = s - vec2(1503.0, 284.0); s -= uJw.zw * exp(-dot(dn, dn) / 150.0);   // 鼻：つん
      // 目：まばたき
      lid(s, uNT, uNB, uNX, uSkN);
      lid(s, uFT, uFB, uFX, uSkF);
      // 奥の 目：少し ずらして 向きを 変える
      float uf = (s.x - uFX.x) / (uFX.y - uFX.x);
      if (uf > 0.0 && uf < 1.0) {
        float yT = pl(uFT, uFX.z, uf), yB = pl(uFB, uFX.w, uf);
        float w = smoothstep(yT + 2.0, yT + 6.0, s.y) * smoothstep(yB, yB - 3.0, s.y) * smoothstep(0.0, 0.2, uf) * smoothstep(1.0, 0.8, uf);
        s -= uEf.xy * w;
      }
      // 手前の 目：黒目（瞳）を 動かす（後ろは 白目）
      float un = (s.x - uNX.x) / (uNX.y - uNX.x);
      if (un > 0.0 && un < 1.0) {
        float yT = pl(uNT, uNX.z, un), yB = pl(uNB, uNX.w, un), lw = uIr.w * clamp(min(un, 1.0 - un) / 0.12, 0.5, 1.0);
        float inside = smoothstep(yT + lw - 0.8, yT + lw + 0.8, s.y) * smoothstep(yB + 0.6, yB - 0.6, s.y);
        if (inside > 0.0) {
          vec2 tc = (s - uIr.xy - uEn.xy) / uIr.z;
          if (tc.x > 0.0 && tc.y > 0.0 && tc.x < 1.0 && tc.y < 1.0) { vec4 ir = texture2D(uIris, tc); irA = ir.a * inside; irC = ir.rgb; }
        }
      }
    }
    vec3 col = texture2D(uBase, s / S).rgb;
    col = mix(col, irC, irA);
    col = mix(col, lidC, lidA);
    gl_FragColor = vec4(col, 1.0);
  }`;
    // aW ＝ 遠近（カードを 3Dで 描く 時：近い ほど 小さい 値）。絵の 取り方も 遠近に 合う（ゆがまない）
    const VS_SP = `attribute vec2 aP; attribute vec2 aT; attribute vec2 aA; attribute float aW; varying vec2 vT; varying vec2 vA;
  void main() { vT = aT; vA = aA; vec2 c = aP / vec2(${SW}.0, ${SH}.0); gl_Position = vec4((c.x * 2.0 - 1.0) * aW, (1.0 - c.y * 2.0) * aW, 0.0, aW); }`;
    // vA.y：0 ふつう・1 光（足す）・+2 ＝ 神様馬の うしろ（馬の かげ絵で かくす。頭の 動きも 合わせる）
    const FS_SP = `#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  uniform sampler2D uTex, uF; uniform vec4 uHd, uHt; uniform vec2 uRs;
  varying vec2 vT; varying vec2 vA;
  const vec2 S = vec2(${SW}.0, ${SH}.0);
  const float TY = 0.5 / 402.0;
  vec3 fld(float k, vec2 s) { vec2 uv = s / S; return texture2D(uF, vec2(uv.x, (k + clamp(uv.y, TY, 1.0 - TY)) / 6.0)).rgb; }
  vec2 rot(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
  void main() {
    float behind = step(1.5, vA.y), add = step(0.5, vA.y - 2.0 * behind);
    vec4 c = texture2D(uTex, vT) * vA.x;
    if (behind > 0.5) {
      vec2 vP = vec2(gl_FragCoord.x / uRs.x, 1.0 - gl_FragCoord.y / uRs.y) * S;   // この 点の 絵の 上の 位置
      float w = fld(0.0, vP).r;
      vec2 s = uHd.xy + rot(vP - uHt.xy * w - uHd.xy, -uHd.z * w);
      c *= 1.0 - fld(2.0, s).b;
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
      if (o.data) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, o.w, o.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, o.data);
      else gl.texImage2D(gl.TEXTURE_2D, 0, o.rgb ? gl.RGB : gl.RGBA, o.rgb ? gl.RGB : gl.RGBA, gl.UNSIGNED_BYTE, src);
      const wrap = o.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      const w = o.data ? o.w : src.width, h = o.data ? o.h : src.height, pow2 = v => (v & (v - 1)) === 0;
      if (o.mip && (GL2 || (pow2(w) && pow2(h)))) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
      else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    };
    // ちょうちょ・カード・光・きらきらの 絵（512×512）
    const spriteAtlas = (bf, cd, cf) => {
      const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
      g.drawImage(bf, 0, 0);
      g.drawImage(cd, 0, 100);                               // カードの うら（星の 面・96×144）
      g.drawImage(cf, 240, 100);                             // カードの おもて（幻の馬の 面・160×240）
      let gr = g.createRadialGradient(348, 48, 0, 348, 48, 48);
      gr.addColorStop(0, 'rgba(255,226,150,0.95)'); gr.addColorStop(0.35, 'rgba(255,200,110,0.45)'); gr.addColorStop(1, 'rgba(255,190,100,0)');
      g.fillStyle = gr; g.fillRect(300, 0, 96, 96);
      gr = g.createRadialGradient(164, 164, 0, 164, 164, 64);  // カードの 紫の 光
      gr.addColorStop(0, 'rgba(236,190,255,0.9)'); gr.addColorStop(0.4, 'rgba(190,120,255,0.42)'); gr.addColorStop(1, 'rgba(160,90,255,0)');
      g.fillStyle = gr; g.fillRect(100, 100, 128, 128);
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

    let PB = null, PS = null, quad = null, TB = null, TF = null, TI = null, TS = null, vbuf = null, ready = false;
    const MAXQ = 192, VB = new Float32Array(MAXQ * 6 * 7); let nq = 0;
    const PF = [0, 0, 0, 0];
    const BFR = { x0: 0, y0: 0, x1: 0, y1: 0 };
    const AW = 512, AH = 512;
    // ---- 1枚 足す（a 左上・b 右上・c 右下・d 左下）----
    const vtx = (o, x, y, u, v, al, add, w) => { VB[o] = x; VB[o + 1] = y; VB[o + 2] = u; VB[o + 3] = v; VB[o + 4] = al; VB[o + 5] = add; VB[o + 6] = w; };
    const pushQ = (ax, ay, bx, by, cx, cy, dx, dy, u0, v0, u1, v1, al, add) => {     // 配列を 作らずに 直接 書く
      if (nq >= MAXQ) return; const o = nq * 42; nq++;
      vtx(o, ax, ay, u0, v0, al, add, 1); vtx(o + 7, bx, by, u1, v0, al, add, 1); vtx(o + 14, cx, cy, u1, v1, al, add, 1);
      vtx(o + 21, ax, ay, u0, v0, al, add, 1); vtx(o + 28, cx, cy, u1, v1, al, add, 1); vtx(o + 35, dx, dy, u0, v1, al, add, 1);
    };
    const pushQw = (u0, v0, u1, v1, al, add) => {     // QQ（4つの 角）・WW（遠近）から
      if (nq >= MAXQ) return; const o = nq * 42; nq++;
      vtx(o, QQ[0], QQ[1], u0, v0, al, add, WW[0]); vtx(o + 7, QQ[2], QQ[3], u1, v0, al, add, WW[1]); vtx(o + 14, QQ[4], QQ[5], u1, v1, al, add, WW[2]);
      vtx(o + 21, QQ[0], QQ[1], u0, v0, al, add, WW[0]); vtx(o + 28, QQ[4], QQ[5], u1, v1, al, add, WW[2]); vtx(o + 35, QQ[6], QQ[7], u0, v1, al, add, WW[3]);
    };
    const QQ = new Float32Array(8), WW = new Float32Array(4), CX = new Float32Array(4), CY = new Float32Array(4), KK = new Float32Array(4);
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
      pushQ(QQ[0], QQ[1], QQ[2], QQ[3], QQ[4], QQ[5], QQ[6], QQ[7], (k * 88) / AW, 0, (k * 88 + 88) / AW, 90 / AH, al, 0);
    };
    // 羽を 1こまの 間の 4つの 時間で 重ねる（小さい 順に 1・1/2・1/3・1/4 → ちょうど 平均に なる）
    const wingBlur = (k, add) => {
      KK[0] = Math.min(1, BS.k + add); KK[1] = Math.min(1, KB1 + add); KK[2] = Math.min(1, KB2 + add); KK[3] = Math.min(1, KB3 + add);
      if (Math.abs(KK[0] - KK[1]) < 0.004 && Math.abs(KK[0] - KK[2]) < 0.004 && Math.abs(KK[0] - KK[3]) < 0.004) { partQ(k, KK[0], 1); return; }
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) if (KK[j] > KK[j + 1]) { const tmp = KK[j]; KK[j] = KK[j + 1]; KK[j + 1] = tmp; }
      partQ(k, KK[0], 1); partQ(k, KK[1], 1 / 2); partQ(k, KK[2], 1 / 3); partQ(k, KK[3], 1 / 4);
    };
    let KB1 = 1, KB2 = 1, KB3 = 1;
    const glowQ = (x, y, r, a) => pushQ(x - r, y - r, x + r, y - r, x + r, y + r, x - r, y + r, 300 / AW, 0, 396 / AW, 96 / AH, a, 1);
    const vglowQ = (x, y, r, a, bh) => pushQ(x - r, y - r, x + r, y - r, x + r, y + r, x - r, y + r, 100 / AW, 100 / AH, 228 / AW, 228 / AH, a, 1 + (bh || 0));
    // 星：kind 0 金白・1 うす紫・2 ピンク
    const starQ = (x, y, r, a, rot, kind, bh) => {
      const c = Math.cos(rot) * r, s = Math.sin(rot) * r, u0 = (kind === 1 ? 448 : 400) / AW, v0 = (kind === 2 ? 48 : 0) / AH;
      pushQ(x - c + s, y - s - c, x + c + s, y + s - c, x + c - s, y + s + c, x - c - s, y - s + c, u0, v0, u0 + 48 / AW, v0 + 48 / AH, a, 1 + (bh || 0));
    };
    // カード（3D）：面の 中で 回す → たての 軸で 回す → 上下に かたむける → 遠近（近い はしは 大きく）。おもては 左右を 逆に 取るので 裏返しに 見えない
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
    const cardQ = (x, y, s, rot, yaw, pitch, face, bh) => {
      cardCorners(x, y, s, rot, yaw, pitch);
      pushQw(face ? 400 / AW : 0, 100 / AH, face ? 240 / AW : 96 / AW, face ? 340 / AH : 244 / AH, 1, bh);
    };
    const sprites = (t, dt) => {
      nq = 0; bflyAt(t);
      KB1 = wingK(t - dt * 0.25); KB2 = wingK(t - dt * 0.5); KB3 = wingK(t - dt * 0.75);
      const B = C.bfly, c = Math.cos(BS.bank), s = Math.sin(BS.bank);
      const gx0 = (B.glow[0] - B.anchor[0]) * BS.face * BS.sc, gy0 = (B.glow[1] - B.anchor[1]) * BS.sc;
      const gx = BS.x + c * gx0 - s * gy0, gy = BS.y + s * gx0 + c * gy0;
      glowQ(gx, gy, 52 * BS.sc, 0.34 + 0.2 * BS.fly + 0.05 * Math.sin(t * 2.3));
      wingBlur(1, 0.06);        // 奥の 羽
      partQ(0, 1, 1);           // 体
      wingBlur(2, 0);           // 手前の 羽
      // きらきら：飛んだ 道に 残る 光の つぶ・つん・つんで ぱっと
      const F = flightAt(t);
      if (F && !REDUCE) {
        const R = 16, i1 = Math.floor((t - F.t) * R), i0 = Math.max(0, Math.floor((t - 1.0 - F.t) * R));
        for (let i = i0; i <= i1; i++) {
          const te = F.t + i / R; if (te > F.tH + 0.2 || te > t) continue;
          const age = t - te; if (age >= 1.0) continue;
          const h1 = hsh(F.sd + i * 1.37), h2 = hsh(F.sd + i * 2.91), h3 = hsh(F.sd + i * 4.13);
          rawPos(te, tmpP);
          const x = tmpP.x + (B.glow[0] - B.anchor[0]) * 0.6 + (h1 - 0.5) * 20 + (h2 - 0.5) * 16 * age, y = tmpP.y + (B.glow[1] - B.anchor[1]) * 0.6 + (h3 - 0.5) * 20 + (14 + 12 * h1) * age;
          const a = (1 - age) * (1 - age) * (0.65 + 0.35 * Math.sin(age * 17 + h2 * 6)) * sm(age / 0.08);
          starQ(x, y, (5 + 5 * h3) * (1 - 0.35 * age), a, h1 * 3, 0);
        }
        for (let m = 0; m < 2; m++) {
          const tt = m ? F.tT2 : F.tT1, age = t - tt; if (age < 0 || age > 0.6) continue;
          noseAt(tt);
          for (let j = 0; j < 5; j++) { const an = j * TAU / 5 + hsh(tt + j) * 0.8, rr = 6 + 22 * sm(age / 0.5); starQ(NP.x + Math.cos(an) * rr, NP.y - 4 + Math.sin(an) * rr * 0.7, 6 * (1 - age / 0.6), (1 - age / 0.6) * 0.9 * sm(age / 0.06), an, 0); }
        }
      }
      // 幻の馬の カード
      const V = cardAt(t);
      if (V && t < V.tE + 1.0 && !REDUCE) {
        // 月が ぽっと 光る（出る 時・もどる 時）
        const mg = bump(t, V.t - 0.15, 1.1) + bump(t, V.tBack + 0.1, 1.2);
        if (mg > 0) vglowQ(MOON[0], MOON[1], 46, 0.75 * mg);
        // 光の つぶの 道（行き・帰り）
        const R = 26, i1 = Math.floor((t - V.t) * R), i0 = Math.max(0, Math.floor((t - 1.3 - V.t) * R));
        for (let i = i0; i <= i1; i++) {
          const te = V.t + i / R; if (te > t || !((te >= V.tA && te <= V.tGo) || (te >= V.tI && te <= V.tBack))) continue;
          const age = t - te; if (age >= 1.3) continue;
          const h1 = hsh(V.sd + i * 1.73), h2 = hsh(V.sd + i * 3.17), h3 = hsh(V.sd + i * 5.29), se = cardScale(V, te);
          cardPos(V, te, tmpQ);
          const x = tmpQ.x + (h1 - 0.5) * 34 * se + (h2 - 0.5) * 14 * age, y = tmpQ.y + (h3 - 0.5) * 34 * se + (8 + 10 * h2) * age;
          const a = Math.pow(1 - age / 1.3, 2) * (0.6 + 0.4 * Math.sin(age * 15 + h1 * 6)) * sm(age / 0.08);
          starQ(x, y, (4 + 6 * h3) * (0.6 + se), a, h2 * 3, (i % 3) === 0 ? 0 : (i % 3) === 1 ? 1 : 2, 2);   // 遠くの 道：神様馬の うしろ
        }
        // 月で ぱっと（出る 時・もどる 時）
        for (let m = 0; m < 2; m++) {
          const tt = m ? V.tBack + 0.3 : V.t, age = t - tt; if (age < 0 || age > 0.8) continue;
          for (let j = 0; j < 8; j++) { const an = j * TAU / 8 + hsh(tt + j * 1.3) * 0.5, rr = 6 + 30 * sm(age / 0.7); starQ(MOON[0] + Math.cos(an) * rr, MOON[1] + Math.sin(an) * rr, 7 * (1 - age / 0.8), (1 - age / 0.8) * sm(age / 0.06), an, j % 2 ? 1 : 0); }
        }
        // カード本体と 光（遠くを 飛ぶ 間は 神様馬の うしろ・前に 来たら 手前）
        if (t < V.tE) {
          cardPose(V, t);
          if (CP.s > 0.005) {
            const bh = CP.behind ? 2 : 0, u = t - V.tGo;
            vglowQ(CP.x, CP.y, 92 * CP.s * (CP.face ? 1.15 : 1), (CP.face ? 0.7 : 0.55) + 0.1 * Math.sin(t * 3.1), bh);
            cardQ(CP.x, CP.y, CP.s, CP.rot, CP.yaw, CP.pitch, CP.face, bh);
            if (!CP.face) starQ(CP.x + 4 * CP.s * Math.sin(CP.rot), CP.y - 4 * CP.s * Math.cos(CP.rot), 26 * CP.s * (0.8 + 0.2 * Math.sin(t * 4.3)), 0.55 * CP.flip, t * 0.6, 0, bh);   // 星の 面の まん中が きらり
            // 幻の馬の 面で 止まった 時に ぱっと きらきら
            const age = u - 1.45;
            if (age > 0 && age < 0.8) for (let j = 0; j < 8; j++) { const an = j * TAU / 8 + hsh(V.sd + j) * 0.6, rr = (40 + 60 * sm(age / 0.7)) * CP.s; starQ(CP.x + Math.cos(an) * rr, CP.y + Math.sin(an) * rr * 1.2, 9 * CP.s * (1 - age / 0.8), (1 - age / 0.8) * sm(age / 0.05), an, j % 3); }
          }
        }
      }
    };
    const UB = [0, 0, 0];
    const setFrame = (t, dt) => {
      ensure(t);
      const u = PB.u, br = breath(t), F = flightAt(t), V = cardAt(t);
      headAt(t);
      gl.uniform4f(u.uHd, C.head.pivot[0], C.head.pivot[1], HS.a, 0);
      gl.uniform4f(u.uHt, HS.tx, HS.ty, 0, 0);
      gl.uniform4f(u.uBd, C.body.center[0], C.body.center[1], (REDUCE ? 0.01 : 0.016) * br, 0);
      // 耳：飛ぶ 時・カードが 来た 時は 前へ・止まって いる 時は ときどき ぴくっ・つん・つんで ぴょこ
      let eL = 0, eR = 0;
      if (!REDUCE) {
        const i = lastBefore(ET, t); if (i >= 0) { const b = bump(t, ET[i].t, 0.35); if (ET[i].s === 0) eL += ET[i].a * b; else eR += ET[i].a * b; }
        if (F) { const pk = win(t, F.t - 0.2, F.tH + 0.6, 0.4, 0.6); eL += 0.07 * pk; eR += 0.05 * pk; const fl = bump(t, F.tT1, 0.25) + bump(t, F.tT2, 0.25); eL += 0.05 * fl; eR += 0.05 * fl; }
        if (V) { const pk = win(t, V.tA + 1.5, V.tI + 1.0, 0.5, 0.6); eL += 0.08 * pk; eR += 0.06 * pk; }
      }
      const smile = F ? win(t, F.tT1 - 0.1, F.tE + 1.6, 0.25, 0.6) : 0;
      gl.uniform4f(u.uEa, eL, eR, 0.012 * br + 0.05 * smile, 0);
      gl.uniform4f(u.uEp, C.ears.L[0], C.ears.L[1], C.ears.R[0], C.ears.R[1]);
      const tw = F ? bump(t, F.tT1 - 0.02, 0.2) + bump(t, F.tT2 - 0.02, 0.2) : 0;
      gl.uniform4f(u.uJw, C.jaw.pivot[0], C.jaw.pivot[1], -0.9 * tw, -1.7 * tw);
      const swish = F ? 0.06 * bump(t, F.tT2, 1.3) : 0;
      gl.uniform4f(u.uTl, C.tail.base[0], C.tail.base[1], TAU * t / (REDUCE ? 6.0 : 3.9), swish);
      gl.uniform4f(u.uTa, REDUCE ? 0.012 : 0.028, REDUCE ? 0.8 : 1.8, TAU * t / 4.7, REDUCE ? 1.0 : 3.0);
      puffs(t, PF); const vm = C.fields.vmax;
      gl.uniform4f(u.uPf, PF[0] * vm, PF[1] * vm, PF[2] * vm, PF[3] * vm);
      const ts = REDUCE ? 0.5 : 1;
      gl.uniform4f(u.uBo, t * 0.55 * ts, -t * 0.43 * ts, t * 0.21 * ts, 0);
      gazeAt(t);
      gl.uniform4f(u.uEn, GZ.nx, GZ.ny, 0, 0); gl.uniform4f(u.uEf, GZ.fx, GZ.fy, 0, 0);
      UB[0] = blinkAt(t - 0.75 * dt); UB[1] = blinkAt(t); UB[2] = blinkAt(t - 0.375 * dt);   // まばたき：この こまの はじめ・おわり・まん中
      gl.uniform4f(u.uBl, UB[0], UB[1], UB[2], 0);
    };
    const draw = (t, dt) => {
      dt = clamp(dt || 1 / 60, 1 / 240, 1 / 24);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.disable(gl.BLEND);
      gl.useProgram(PB.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TB); gl.uniform1i(PB.u.uBase, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TF); gl.uniform1i(PB.u.uF, 1);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, TI); gl.uniform1i(PB.u.uIris, 2);
      setFrame(t, dt);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.disableVertexAttribArray(3);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      // ちょうちょ・カード（重ねる）
      const ha = HS.a, hx = HS.tx, hy = HS.ty;
      sprites(t, dt);
      HS.a = ha; HS.tx = hx; HS.ty = hy;
      if (nq) {
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(PS.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TS); gl.uniform1i(PS.u.uTex, 0);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TF); gl.uniform1i(PS.u.uF, 1);
        gl.uniform4f(PS.u.uHd, C.head.pivot[0], C.head.pivot[1], HS.a, 0); gl.uniform4f(PS.u.uHt, HS.tx, HS.ty, 0, 0); gl.uniform2f(PS.u.uRs, cv.width, cv.height);
        gl.bindBuffer(gl.ARRAY_BUFFER, vbuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, VB.subarray(0, nq * 42));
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
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(2, Math.min(SW, Math.round(cssW * dpr * q))), h = Math.max(2, Math.round(w * SH / SW));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    };
    let simT = 0, last = 0, speed = 1, paused = false, raf = 0, visible = true, frames = 0, covered = false;
    if ('ResizeObserver' in window) new ResizeObserver(es => { cssW = es[0].contentRect.width; needSize = true; if (ready && !raf) { resize(); draw(simT, 1 / 60); } }).observe(stage);
    const govern = ms => {
      if (ms <= 0 || ms > 250) return;
      fAcc += ms; fN++; if (ms < 22) fFast++;
      if (fN < 30) return;
      const avg = fAcc / fN, fast = fFast; fAcc = 0; fN = 0; fFast = 0;
      // ずっと 30こまの 時（ブラウザの 節電）は 画質を 下げても なめらかに ならないので 下げない
      if (avg > 21 && (fast >= 3 || avg > 36) && q > 0.55) { q = Math.max(0.55, q * 0.85); needSize = true; fastN = 0; }
      else if (avg < 17.5 && q < 1) { if (++fastN >= 4) { q = Math.min(1, q * 1.1); needSize = true; fastN = 0; } }
      else fastN = 0;
    };
    const seen = new Set([stage]);
    const running = () => ready && !paused && visible && !covered && seen.size > 0 && !ctl.hold && !ctl.dead;
    const fpsEl = { textContent: '' };
    let fpsT = 0, fpsN = 0;
    const showFps = f => { fpsEl.textContent = Math.round(f) + ' こま/秒' + (f < 40 ? '（30前後の 時は、ブラウザの 節電で こまが 半分に なってるよ。ページを 1回 タップするか、低電力モードを 切ってね）' : ''); };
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
      info() { return { gl2: GL2, w: cv.width, h: cv.height, q, covered, reduce: REDUCE, simT, frames, running: !!raf, sprites: nq, flights: FL.length, cards: CV.length, blinks: BL.length }; },
      bfly(t) { ensure(t); bflyAt(t); return { x: BS.x, y: BS.y, k: BS.k, kf: BS.kf, face: BS.face, bank: BS.bank, fly: BS.fly, sc: BS.sc }; },
      nose(t) { ensure(t); noseAt(t); return { x: NP.x, y: NP.y }; },
      gaze(t) { ensure(t); gazeAt(t); return Object.assign({}, GZ); },
      head(t) { ensure(t); headAt(t); return Object.assign({}, HS); },
      blink(t) { ensure(t); return blinkAt(t); },
      puffs(t) { return puffs(t, [0, 0, 0, 0]); },
      flights(until) { ensure(until); return FL.filter(F => F.t <= until).map(F => ({ t0: F.t, tH: F.tH, tT1: F.tT1, tT2: F.tT2, tE: F.tE, D: F.D, L: F.L, turns: F.turns.slice() })); },
      cards(until) { ensure(until); return CV.filter(V => V.t <= until).map(V => ({ t0: V.t, tA: V.tA, tGo: V.tGo, tI: V.tI, tBack: V.tBack, tE: V.tE })); },
      card(t) { ensure(t); const V = cardAt(t); if (!V || t >= V.tE) return null; cardPose(V, t); cardCorners(CP.x, CP.y, CP.s, CP.rot, CP.yaw, CP.pitch); return { x: CP.x, y: CP.y, s: CP.s, rot: CP.rot, yaw: CP.yaw, pitch: CP.pitch, flip: CP.flip, face: CP.face, behind: CP.behind, nx: CP.nx, x0: Math.min(QQ[0], QQ[2], QQ[4], QQ[6]), x1: Math.max(QQ[0], QQ[2], QQ[4], QQ[6]), y0: Math.min(QQ[1], QQ[3], QQ[5], QQ[7]), y1: Math.max(QQ[1], QQ[3], QQ[5], QQ[7]) }; },
      look(t) { ensure(t); return lookCard(t); },
      wing(t) { ensure(t); return wingK(t); },
      callCard: t => startNow(t, 'card'),
      blinks(until) { ensure(until); return BL.filter(b => b.t <= until).map(b => b.t); },
      flyNow: t => startNow(t, 'fly'),
      setSim(t) { simT = t; },
    };

    (async () => {
      try {
        const [bg, fd, bf, ir, cd, cf, cfg] = await Promise.all([loadImg(B('bg.webp')), loadImg(B('fields.webp')), loadImg(B('bfly.webp')), loadImg(B('iris.webp')), loadImg(B('card.webp')), loadImg(B('card_face.webp')),
          fetch(B('kumo.json')).then(r => { if (!r.ok) throw new Error('kumo.json'); return r.json(); })]);
        C = cfg; NX = C.bfly.anchor[0]; NY = C.bfly.anchor[1];
        BFR.x0 = C.bfly.rect[0]; BFR.y0 = C.bfly.rect[1]; BFR.x1 = C.bfly.rect[2]; BFR.y1 = C.bfly.rect[3];
        PB = prog(VS_BG, FS_BG, ['aQ']); PS = prog(VS_SP, FS_SP, ['aP', 'aT', 'aA', 'aW']);
        quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
        vbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbuf); gl.bufferData(gl.ARRAY_BUFFER, VB.byteLength, gl.DYNAMIC_DRAW);
        TB = texOf(bg, { rgb: true, mip: true }); TF = texOf(fd, { rgb: true }); TI = texOf(ir, {}); TS = spriteAtlas(bf, cd, cf);
        // 目の 形（変わらない 値）
        gl.useProgram(PB.p);
        const E = C.eyes, n = E.near, f = E.far, I = C.iris;
        gl.uniform4f(PB.u.uNT, n.top[0], n.top[1], n.top[2], n.top[3]); gl.uniform4f(PB.u.uNB, n.bot[0], n.bot[1], n.bot[2], n.bot[3]); gl.uniform4f(PB.u.uNX, n.x0, n.x1, n.top[4], n.bot[4]);
        gl.uniform4f(PB.u.uFT, f.top[0], f.top[1], f.top[2], f.top[3]); gl.uniform4f(PB.u.uFB, f.bot[0], f.bot[1], f.bot[2], f.bot[3]); gl.uniform4f(PB.u.uFX, f.x0, f.x1, f.top[4], f.bot[4]);
        gl.uniform4f(PB.u.uIr, Math.floor(I.c[0] - I.size / 2), Math.floor(I.c[1] - I.size / 2), I.size, I.lash);
        gl.uniform4f(PB.u.uSkN, 251 / 255, 213 / 255, 196 / 255, 6); gl.uniform4f(PB.u.uSkF, 252 / 255, 220 / 255, 204 / 255, 3);   // まぶたの 肌の 色・目頭へ のばす 長さ
        gl.uniform4f(PB.u.uLsh, 118 / 255, 60 / 255, 34 / 255, 9);                                                            // まつげの 色・上の まつげの 帯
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
