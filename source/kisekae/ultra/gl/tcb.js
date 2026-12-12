// ウルトラパックの 動く 壁紙「tcb」（kisekae/ultra/gl_conv.py が 見本ページから 作る：手で 直さない）
(function () {
  'use strict';
  const KSGL = window.KSGL = window.KSGL || {};
  KSGL['tcb'] = function (stage, base, ctl) {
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
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
    const sm = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
    const sm5 = v => { v = clamp(v, 0, 1); return v * v * v * (v * (v * 6 - 15) + 10); };
    const lerp = (a, b, u) => a + (b - a) * u;
    const mul32 = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const hsh = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    // なめらかな ゆらぎ（1秒に f 回 次の 値へ）：-1〜1
    const noise = (t, f, sd) => { const x = t * f, k = Math.floor(x), u = x - k, a = hsh(sd + k * 1.618) * 2 - 1, b = hsh(sd + (k + 1) * 1.618) * 2 - 1; return a + (b - a) * u * u * (3 - 2 * u); };
    const SW = 1958, SH = 803;

    // ---- 明かりの ゆらぎ方（時間だけで 決まる：同じ 時間なら いつも 同じ 絵）----
    //   a1・a2 ＝ いつもの ゆらぎ（ゆっくり・こまかく）／d ＝ ふっと 暗く なる（炎が ゆれる）／g ＝ ぽっと 明るく なる
    const KIND = {
      lantern: { a1: 0.07, f1: 2.3, a2: 0.035, f2: 6.1, dS: 2.4, dP: 0.52, dLo: 0.14, dHi: 0.32, gS: 4.2, gP: 0.5, gLo: 0.10, gHi: 0.22, gD: 0.8 },
      temple: { a1: 0.045, f1: 1.7, a2: 0.02, f2: 5.3, dS: 3.2, dP: 0.5, dLo: 0.07, dHi: 0.15, gS: 5.0, gP: 0.4, gLo: 0.05, gHi: 0.10, gD: 1.0 },
      flare: { a1: 0.10, f1: 0.55, a2: 0.04, f2: 1.9, dS: 0, dP: 0, dLo: 0, dHi: 0, gS: 3.6, gP: 0.55, gLo: 0.22, gHi: 0.38, gD: 0.9 },
    };
    let LAMPS = [], EYES = [], NL = 0;
    const lampI = (i, t) => {
      const L = LAMPS[i], K = L.K, sd = (i + 1) * 13.37;
      if (REDUCE) return 1 + 0.05 * noise(t, 0.12, sd);              // 動きを 減らす 設定：ゆっくり 息を する だけ
      let v = 1 + K.a1 * noise(t, K.f1 * L.fv, sd) + K.a2 * noise(t, K.f2 * L.fv, sd + 5.5);
      if (K.dS) for (let j = 0; j < 2; j++) {
        const k = Math.floor(t / K.dS) - j, s0 = sd + k * 3.17;
        if (hsh(s0) >= K.dP) continue;
        const u = t - (k + 0.8 * hsh(s0 + 0.31)) * K.dS; if (u < 0) continue;
        const r1 = hsh(s0 + 0.57), r2 = hsh(s0 + 0.83), dep = K.dLo + (K.dHi - K.dLo) * r1, d1 = 0.08 + 0.06 * r2, d2 = 0.3 + 0.45 * r2;
        if (u < d1) v -= dep * sm(u / d1); else if (u < d1 + d2) v -= dep * (1 - sm((u - d1) / d2));
      }
      if (K.gS) for (let j = 0; j < 2; j++) {
        const k = Math.floor(t / K.gS) - j, s0 = sd + 50 + k * 2.71;
        if (hsh(s0) >= K.gP) continue;
        const u = t - (k + 0.75 * hsh(s0 + 0.29)) * K.gS, r1 = hsh(s0 + 0.61), dur = K.gD * (0.7 + 0.6 * hsh(s0 + 0.43));
        if (u < 0 || u >= dur) continue;
        const w = Math.sin(Math.PI * u / dur); v += (K.gLo + (K.gHi - K.gLo) * r1) * w * w;
      }
      return clamp(v, 0.42, 1.6);
    };

    // ---- オーラ：ゆっくり 強く ⇄ 弱く（ときどき ぐっと 強く）。左 ＝ 幻の馬（紫）・右 ＝ 神様馬（金）----
    const AP = [
      { rise: [1.5, 2.6], fall: [1.7, 3.0], hold: [0.25, 0.8], low: [0.52, 0.72], high: [1.28, 1.55], surge: [1.74, 1.88] },
      { rise: [1.9, 3.0], fall: [2.1, 3.4], hold: [0.35, 1.0], low: [0.58, 0.76], high: [1.24, 1.5], surge: [1.70, 1.84] },
    ];
    const AU = [0, 1].map(s => ({ K: [{ t: 0, v: 1 }], T: 0, up: true, nx: 2 + s, rs: mul32(71 + s * 18) }));
    const SL = REDUCE ? 1.8 : 1;
    const genAura = (s, to) => {
      const A = AU[s], P = AP[s], r = A.rs;
      while (A.T < to) {
        if (A.up) {
          const surge = --A.nx <= 0; if (surge) A.nx = 3 + ((r() * 3) | 0);
          const v = surge ? lerp(P.surge[0], P.surge[1], r()) : lerp(P.high[0], P.high[1], r());
          A.T += lerp(P.rise[0], P.rise[1], r()) * SL; A.K.push({ t: A.T, v });
          A.T += (lerp(P.hold[0], P.hold[1], r()) + (surge ? 0.6 : 0)) * SL; A.K.push({ t: A.T, v });
        } else {
          const v = lerp(P.low[0], P.low[1], r());
          A.T += lerp(P.fall[0], P.fall[1], r()) * SL; A.K.push({ t: A.T, v });
          A.T += lerp(0.3, 1.1, r()) * SL; A.K.push({ t: A.T, v });
        }
        A.up = !A.up;
      }
    };
    const lastBefore = (L, t) => { let lo = 0, hi = L.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (L[m].t <= t) { r = m; lo = m + 1; } else hi = m - 1; } return r; };
    let genUntil = -1;
    const ensure = t => {
      if (t <= genUntil) return;
      for (let s = 0; s < 2; s++) { genAura(s, t + 45); const K = AU[s].K; if (K.length > 240 && K[120].t < t - 90) K.splice(0, 120); }   // 古い 予定は すてる（長く 動かしても ふえない）
      genUntil = t + 30;
    };
    const auraBase = (s, t) => {
      const K = AU[s].K, i = lastBefore(K, t);
      if (i < 0) return K[0].v; if (i >= K.length - 1) return K[K.length - 1].v;
      const a = K[i], b = K[i + 1]; return lerp(a.v, b.v, sm5((t - a.t) / (b.t - a.t)));
    };
    const auraAt = (s, t) => {
      const v = auraBase(s, t);
      return REDUCE ? 1 + (v - 1) * 0.5 : v + 0.035 * noise(t, 3.1, 200 + s * 7);
    };
    // 目：オーラに 少し おくれて、オーラより 大きく 光る
    const eyeAt = (i, t) => clamp(1 + 1.2 * (auraAt(EYES[i].s, t - 0.18) - 1) + (REDUCE ? 0 : 0.05 * noise(t, 2.3, 300 + i * 11)), 0.5, 2.0);   // 弱い 時も うっすら 光る
    const surgeNow = t => {
      ensure(t);
      for (let s = 0; s < 2; s++) {
        const A = AU[s], P = AP[s], v0 = auraBase(s, t), pk = lerp(P.surge[0], P.surge[1], A.rs());
        while (A.K.length > 1 && A.K[A.K.length - 1].t > t) A.K.pop();
        A.K.push({ t, v: v0 }, { t: t + 0.9 + 0.15 * s, v: pk }, { t: t + 1.9 + 0.15 * s, v: pk });
        A.T = t + 1.9 + 0.15 * s; A.up = false; A.nx = 3 + ((A.rs() * 3) | 0);
        genAura(s, genUntil + 15);
      }
    };

    // ---- 絵を 描く（1枚の 絵に、明かり・オーラ・目の 光を 重ねる）----
    const VS = `attribute vec2 aQ; varying vec2 vUV;
  void main() { vUV = vec2(aQ.x, 1.0 - aQ.y); gl_Position = vec4(aQ * 2.0 - 1.0, 0.0, 1.0); }`;
    const FS = (nl, ne) => `#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  uniform sampler2D uBase, uMask;
  uniform vec4 uL[${nl}];   // 明かり：中心 x・y、1/横の 広がり、1/たての 広がり
  uniform vec4 uLk[${nl}];  // 芯の 鋭さ、芯の 明るさの 変化、まわりの 変化、芯の にじみ
  uniform vec4 uE[${ne}];   // 目：中心 x・y、1/芯²、1/にじみ²
  uniform vec4 uEk[${ne}];  // 目の 明るさの 変化、にじみの 色
  uniform vec4 uA;          // オーラ（左・右）− 1
  varying vec2 vUV;
  void main() {
    vec3 base = texture2D(uBase, vUV).rgb;
    vec3 m = texture2D(uMask, vUV).rgb;     // r ＝ 明かりが 当たる 所・g ＝ オーラ・b ＝ オーラの にじみ
    vec2 p = vUV * vec2(${SW}.0, ${SH}.0);
    float lf = 0.0, lb = 0.0;
    if (m.r > 0.004) for (int i = 0; i < ${nl}; i++) {      // 明かりの 近くだけ 計算する
      vec2 d = (p - uL[i].xy) * uL[i].zw;
      float r2 = dot(d, d);
      if (r2 < 9.0) {
        vec4 k = uLk[i];
        float wk = exp(-r2), wc = exp(-r2 * k.x);
        lf += k.y * wc + k.z * wk;
        lb += k.w * wc;
      }
    }
    // ランプの 光：暗く なると 赤く、明るく なると 白っぽく
    vec3 col = base * (1.0 + m.r * lf * vec3(0.8, 1.0, 1.3)) + lb * vec3(1.0, 0.66, 0.30);
    float side = step(0.5, vUV.x);
    float a = mix(uA.x, uA.y, side);
    vec3 ac = mix(vec3(0.72, 0.30, 1.0), vec3(1.0, 0.72, 0.26), side);
    col *= 1.0 + m.g * a * mix(0.85, 0.7, side);           // 右の 金は 広いので 少し ひかえめに
    col += m.b * max(a, 0.0) * ac * mix(0.55, 0.4, side);
    for (int i = 0; i < ${ne}; i++) {
      vec2 d = p - uE[i].xy;
      float r2 = dot(d, d);
      if (r2 * uE[i].w < 9.0) {                              // 目の 近くだけ
        col *= 1.0 + exp(-r2 * uE[i].z) * uEk[i].x;
        col += exp(-r2 * uE[i].w) * uEk[i].yzw;
      }
    }
    gl_FragColor = vec4(col, 1.0);
  }`;
    const prog = (vs, fs) => {
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'compile'); return s; };
      const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
      gl.bindAttribLocation(p, 0, 'aQ'); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link');
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), nm = a.name.replace(/\[0\]$/, ''); u[nm] = gl.getUniformLocation(p, nm); }
      return { p, u };
    };
    const loadImg = src => new Promise((res, rej) => { const im = new Image(); im.decoding = 'async'; im.onload = () => res(im); im.onerror = () => rej(new Error(src)); im.src = src; });
    const texOf = im => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      if (GL2 || 'UNPACK_COLORSPACE_CONVERSION_WEBGL' in gl) gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);     // 重みの 絵の 値を そのまま 使う
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const pow2 = v => (v & (v - 1)) === 0;
      if (GL2 || (pow2(im.width) && pow2(im.height))) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
      else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    };

    let P = null, quad = null, TB = null, TM = null, ready = false, FORCE = null;
    let ULk = null, UEk = null; const UA = new Float32Array(4), LI = new Float32Array(32), EI = new Float32Array(8), AI = new Float32Array(2);
    const buildFrame = t => {
      ensure(t);
      for (let i = 0; i < NL; i++) {
        const L = LAMPS[i], I = FORCE && FORCE.lamps != null ? (typeof FORCE.lamps === 'number' ? FORCE.lamps : FORCE.lamps[i]) : lampI(i, t), di = I - 1, o = i * 4;
        LI[i] = I; ULk[o] = L.kc; ULk[o + 1] = L.Ac * di; ULk[o + 2] = L.Ak * di; ULk[o + 3] = di > 0 ? L.B * di : 0;
      }
      for (let s = 0; s < 2; s++) AI[s] = FORCE && FORCE.aura ? FORCE.aura[s] : auraAt(s, t);
      UA[0] = AI[0] - 1; UA[1] = AI[1] - 1;
      for (let i = 0; i < EYES.length; i++) {
        const E = EYES[i], e = FORCE && FORCE.eyes ? FORCE.eyes[i] : FORCE && FORCE.aura ? clamp(1 + 1.2 * (AI[E.s] - 1), 0.5, 2) : eyeAt(i, t), o = i * 4, b = e > 1 ? (e - 1) * 0.6 : 0;
        EI[i] = e; UEk[o] = 0.9 * (e - 1); UEk[o + 1] = b * E.col[0]; UEk[o + 2] = b * E.col[1]; UEk[o + 3] = b * E.col[2];
      }
    };
    const draw = () => {
      gl.viewport(0, 0, cv.width, cv.height);
      gl.useProgram(P.p); const u = P.u;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TB); gl.uniform1i(u.uBase, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TM); gl.uniform1i(u.uMask, 1);
      gl.uniform4fv(u.uLk, ULk); gl.uniform4fv(u.uEk, UEk); gl.uniform4fv(u.uA, UA);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    // ---- 大きさ・画質・こまの 間かく（ほかの 壁紙と 同じ 決まり）----
    let cssW = 0, needSize = true, q = 1, fAcc = 0, fN = 0, fastN = 0, fFast = 0;
    const resize = () => {
      if (!needSize) return; needSize = false; if (!cssW) cssW = stage.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(2, Math.min(SW, Math.round(cssW * dpr * q))), h = Math.max(2, Math.round(w * SH / SW));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    };
    if ('ResizeObserver' in window) new ResizeObserver(es => { cssW = es[0].contentRect.width; needSize = true; if (ready && !raf) { resize(); draw(); } }).observe(stage);
    const govern = ms => {                               // 30こまの 平均が 遅ければ 画質を 下げる・速ければ ゆっくり もどす
      if (ms <= 0 || ms > 250) return;
      fAcc += ms; fN++; if (ms < 22) fFast++;
      if (fN < 30) return;
      const avg = fAcc / fN, fast = fFast; fAcc = 0; fN = 0; fFast = 0;
      // ずっと 30こまの 時（ブラウザの 節電）は 画質を 下げても なめらかに ならないので 下げない
      if (avg > 21 && (fast >= 3 || avg > 36) && q > 0.55) { q = Math.max(0.55, q * 0.85); needSize = true; fastN = 0; }
      else if (avg < 17.5 && q < 1) { if (++fastN >= 4) { q = Math.min(1, q * 1.1); needSize = true; fastN = 0; } }
      else fastN = 0;
    };

    let simT = 0, last = 0, speed = 1, paused = false, raf = 0, visible = true, frames = 0, covered = false;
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
      resize(); buildFrame(simT); draw();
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
      render(t, shot) { needSize = true; resize(); buildFrame(t); draw(); const e = gl.getError(); return { err: e, url: shot ? cv.toDataURL('image/jpeg', 0.92) : '' }; },
      info() { return { gl2: GL2, w: cv.width, h: cv.height, q, covered, reduce: REDUCE, simT, frames, running: !!raf, lamps: NL, eyes: EYES.length, knots: [AU[0].K.length, AU[1].K.length] }; },
      lamps(t) { ensure(t); const r = []; for (let i = 0; i < NL; i++) r.push(lampI(i, t)); return r; },
      aura(t) { ensure(t); return [auraAt(0, t), auraAt(1, t)]; },
      eyes(t) { ensure(t); return EYES.map((_, i) => eyeAt(i, t)); },
      surge: t => surgeNow(t),
      force(o) { FORCE = o; },
      ids() { return LAMPS.map(L => L.id + ':' + L.k); },
    };

    (async () => {
      try {
        const [bg, mk, sj] = await Promise.all([loadImg(B('bg.webp')), loadImg(B('mask.webp')), fetch(B('sando.json')).then(r => { if (!r.ok) throw new Error('sando.json'); return r.json(); })]);
        LAMPS = sj.lamps.map(L => Object.assign({}, L, { K: KIND[L.k], kc: (L.rx / L.rc) * (L.rx / L.rc), fv: 0.85 + 0.3 * hsh(L.x * 0.37 + L.y) }));
        EYES = sj.eyes.map(E => Object.assign({}, E, { s: E.side === 'L' ? 0 : 1 }));
        NL = LAMPS.length; ULk = new Float32Array(NL * 4); UEk = new Float32Array(EYES.length * 4);
        P = prog(VS, FS(NL, EYES.length));
        quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
        TB = texOf(bg); TM = texOf(mk);
        gl.useProgram(P.p);
        const uL = new Float32Array(NL * 4); LAMPS.forEach((L, i) => { uL.set([L.x, L.y, 1 / L.rx, 1 / L.ry], i * 4); }); gl.uniform4fv(P.u.uL, uL);
        const uE = new Float32Array(EYES.length * 4); EYES.forEach((E, i) => { uE.set([E.x, E.y, 1 / (E.r * E.r), 1 / (E.rb * E.rb)], i * 4); }); gl.uniform4fv(P.u.uE, uE);
        ready = true; msg.style.display = 'none'; Promise.resolve().then(() => { try { if (!ctl.dead && ctl.onReady) ctl.onReady(); } catch (e) { } });
        resize(); buildFrame(simT); draw(); schedule();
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
