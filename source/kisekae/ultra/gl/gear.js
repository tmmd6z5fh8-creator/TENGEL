// ウルトラパックの 動く 壁紙「gear」（kisekae/ultra/gl_conv.py が 見本ページから 作る：手で 直さない）
(function () {
  'use strict';
  const KSGL = window.KSGL = window.KSGL || {};
  KSGL['gear'] = function (stage, base, ctl) {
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
    clk: {
    const BG_W = 1959, BG_H = 803;
    const REDUCE = !!ctl.reduce || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const opts = { alpha: false, antialias: false, depth: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'low-power' };
    const gl = cv.getContext('webgl2', opts) || cv.getContext('webgl', opts);
    const GL2 = !!gl && typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
    const fail = text => { msg.textContent = text; msg.style.display = 'block'; };
    if (!gl) {
      const im = new Image(); im.src = B('bg.webp'); im.alt = ''; stage.appendChild(im);
      fail('この端末では 動きを 表示できなかったよ');
      break clk;
    }
    // ---------------- シェーダー ----------------
    const VS_Q = `attribute vec2 aQ; varying vec2 vUv;
  void main(){ vUv = vec2(aQ.x * 0.5 + 0.5, 0.5 - aQ.y * 0.5); gl_Position = vec4(aQ, 0.0, 1.0); }`;
    const FS_BG = `precision mediump float; varying vec2 vUv; uniform sampler2D uBg;
  void main(){ gl_FragColor = vec4(texture2D(uBg, vUv).rgb, 1.0); }`;
    // 1つの 頂点：位置(2) uv(2) 回転(cos,sin) ぼかし(直線 u,v・回転 角) 回転の 中心 uv(2) 影の 高さ(1)
    const VS_S = `attribute vec2 aP; attribute vec2 aT; attribute vec2 aR; attribute vec3 aB; attribute vec2 aC; attribute float aH; attribute vec4 aS;
  uniform vec2 uOff;
  varying vec2 vUv; varying vec2 vR; varying vec3 vB; varying vec2 vC; varying vec4 vS;
  void main(){
    vec2 p = aP + uOff * aH;
    vUv = aT; vR = aR; vB = aB; vC = aC; vS = aS;
    gl_Position = vec4(p.x * ${(2 / BG_W).toFixed(9)} - 1.0, 1.0 - p.y * ${(2 / BG_H).toFixed(9)}, 0.0, 1.0);
  }`;
    const FS_S = `precision highp float;
  uniform sampler2D uC, uN, uM; uniform vec2 uAt; uniform float uShadow;
  varying vec2 vUv; varying vec2 vR; varying vec3 vB; varying vec2 vC; varying vec4 vS;
  vec2 tap(float t){
    vec2 uv = vUv + vB.xy * t;
    if (vB.z != 0.0) { float a = vB.z * t; float c = cos(a), s = sin(a); vec2 p = (vUv - vC) * uAt; uv = vC + vec2(c * p.x - s * p.y, s * p.x + c * p.y) / uAt; }
    return clamp(uv, vS.xy, vS.zw);
  }
  void main(){
    if (uShadow > 0.0) { float a = texture2D(uM, vUv).b * uShadow; if (a < 0.003) discard; gl_FragColor = vec4(0.0, 0.0, 0.0, a); return; }
    vec4 a;
    if (abs(vB.x) + abs(vB.y) + abs(vB.z) > 0.00002) {
      a = vec4(0.0);
      for (int i = 0; i < 7; i++) a += texture2D(uC, tap(float(i) / 6.0 - 0.5));
      a /= 7.0;
    } else a = texture2D(uC, vUv);
    if (a.a < 0.004) discard;
    vec3 alb = a.rgb / a.a;
    vec3 n0 = texture2D(uN, vUv).rgb * 2.0 - 1.0;
    vec3 n = normalize(vec3(n0.x * vR.x + n0.y * vR.y, -n0.x * vR.y + n0.y * vR.x, n0.z));
    vec3 m = texture2D(uM, vUv).rgb;
    float met = m.r, rough = m.g;
    vec3 L = normalize(vec3(-0.45, 0.55, 0.70));
    float dif = max(dot(n, L), 0.0);
    vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
    float sp = pow(max(dot(n, H), 0.0), mix(70.0, 8.0, rough)) * mix(0.18, 1.25, met);
    vec3 env = mix(vec3(0.20, 0.17, 0.10), vec3(1.0, 0.86, 0.62), 0.5 + 0.5 * n.y);
    vec3 lit = alb * (mix(vec3(0.45), env * 0.75, met) * (0.7 + 0.3 * n.z) + dif * mix(0.62, 0.55, met));
    lit += sp * mix(vec3(0.85), alb * 1.5 + 0.1, met);
    gl_FragColor = vec4(lit * a.a, a.a);
  }`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const prog = (vs, fs, attrs) => {
      const p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
      attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
      return { p, u };
    };
    const loadImg = src => new Promise((res, rej) => { const im = new Image(); im.decoding = 'async'; im.onload = () => res(im); im.onerror = () => rej(new Error(src)); im.src = src; });
    const texOf = (im, premul, mip, raw) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!premul);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, raw ? gl.NONE : gl.BROWSER_DEFAULT_WEBGL);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const pow2 = v => (v & (v - 1)) === 0;
      if (mip && (GL2 || (pow2(im.width) && pow2(im.height)))) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
      else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    };
    // ---------------- 動き ----------------
    let CFG = null, SP = null, PATH = null, NPATH = 0, PSTEP = 4;
    const HORSES = [['h0', 0], ['h1', 360], ['h2', 1128], ['h3', 1606]];      // 見本（4枚目）と 同じ 並び：上に 2頭・下に 2頭
    const RUN = 10, CYCLE = 17;                                               // 10秒で 1周（＋次の 馬まで）回って、7秒 止まる
    let T0 = 0.8;                                                             // はじめの 回転
    let gaps = [], runD = [];
    const sm5 = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * u * (u * (u * 6 - 15) + 10);
    const chainAt = t => {          // チェーンの 進んだ 長さ（bg px）と 速さ
      if (REDUCE) return [0, 0];
      const k = Math.floor((t - T0) / CYCLE);
      if (t < T0) return [0, 0];
      const base = k * CFG.L + cumGap(k);
      const u = (t - T0 - k * CYCLE) / RUN;
      const D = runD[k % 4];
      let d = base + D * sm5(u), v = 0;
      if (u > 0 && u < 1) { const e = 1e-3; v = D * (sm5(u + e) - sm5(u - e)) / (2 * e) / RUN; }
      const tau = (u - 1) * RUN;
      if (tau > 0 && tau < 0.7) d += 3.5 * Math.exp(-tau / 0.1) * Math.sin(2 * Math.PI * tau / 0.2);   // 止まった 時の カチッ
      return [d, v];
    };
    const cumGap = k => { let s = Math.floor(k / 4) * CFG.L; for (let j = 0; j < k % 4; j++) s += gaps[j]; return s; };     // 4回で ちょうど 1周ぶん
    const atInto = (s, out, o) => {   // 道の 上の 位置（配列を 作らない：ごみが 出ると 時々 カクッと する）
      const qq = (s % CFG.L + CFG.L) % CFG.L / PSTEP; const i = Math.floor(qq), f = qq - i;
      const a = i % NPATH, b = (i + 1) % NPATH;
      out[o] = PATH[a * 2] + (PATH[b * 2] - PATH[a * 2]) * f; out[o + 1] = PATH[a * 2 + 1] + (PATH[b * 2 + 1] - PATH[a * 2 + 1]) * f;
    };
    const at = s => { const r = [0, 0]; atInto(s, r, 0); return r; };
    // ---------------- 四角を ならべる ----------------
    const MAXQ = 200, FPV = 16;
    const vbuf = new Float32Array(MAXQ * 4 * FPV);
    let nq = 0;
    const CX = [0, 1, 1, 0], CY = [0, 0, 1, 1];
    const quad = (key, x, y, rot, bx, ba, height) => {
      const s = SP[key]; if (!s || nq >= MAXQ) return;
      const AW = CFG.atlas[0], AH = CFG.atlas[1];
      const c = Math.cos(rot), si = Math.sin(rot), k = s.s;
      const bu = bx / AW, bv = 0;
      const cu = (s.x + s.px) / AW, cvv = (s.y + s.py) / AH;
      for (let i = 0; i < 4; i++) {
        const px = CX[i] * s.w, py = CY[i] * s.h;
        const lx = (px - s.px) * k, ly = (py - s.py) * k;
        const o = (nq * 4 + i) * FPV;
        vbuf[o] = x + lx * c - ly * si; vbuf[o + 1] = y + lx * si + ly * c;
        vbuf[o + 2] = (s.x + px) / AW; vbuf[o + 3] = (s.y + py) / AH;
        vbuf[o + 4] = c; vbuf[o + 5] = si; vbuf[o + 6] = bu; vbuf[o + 7] = bv; vbuf[o + 8] = ba; vbuf[o + 9] = cu; vbuf[o + 10] = cvv; vbuf[o + 11] = height;
        vbuf[o + 12] = (s.x + 0.5) / AW; vbuf[o + 13] = (s.y + 0.5) / AH; vbuf[o + 14] = (s.x + s.w - 0.5) / AW; vbuf[o + 15] = (s.y + s.h - 0.5) / AH;
      }
      nq++;
    };
    const tickEase = f => { if (f >= 0.14) return 1; const x = f / 0.14, c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
    let lastKey = '', PINS = null;
    const TMP = new Float64Array(6);
    const build = (t, now) => {
      nq = 0;
      const [d, v] = chainAt(t);
      const shutter = 0.5 / 60;                                         // ゆっくりに したので ぶれは 少なめ
      const G = CFG.gear, C = CFG.cog;
      const ringA = d / G[2], cogA = d / C[2];
      const ringBlur = REDUCE ? 0 : Math.min(0.22, v * shutter / G[2]), cogBlur = REDUCE ? 0 : Math.min(0.3, v * shutter / C[2]);
      quad('ring', G[0], G[1], ringA, 0, ringBlur, 0.8);
      quad('cog', C[0], C[1], cogA, 0, cogBlur, 0.8);
      quad('latch', 1005.9, 425.5, 0, 0, 0, 0.6);
      // チェーン：内の 板 → 外の 板
      const N = CFG.npin, pitch = CFG.pitch, lb = Math.min(60, v * shutter / 0.5);      // 絵の px（ぼかしは ほどほどに）
      if (!PINS || PINS.length < (N + 1) * 2) PINS = new Float64Array((N + 1) * 2);
      for (let i = 0; i <= N; i++) atInto(i * pitch + d, PINS, i * 2);
      const lbx = lb > 0.3 ? lb : 0;
      for (let pass = 1; pass >= 0; pass--) {
        for (let i = pass; i < N; i += 2) {
          const x0 = PINS[i * 2], y0 = PINS[i * 2 + 1], x1 = PINS[i * 2 + 2], y1 = PINS[i * 2 + 3];
          quad(pass ? 'li' : 'lo', x0, y0, Math.atan2(y1 - y0, x1 - x0), lbx, 0, 0.7);
        }
      }
      // 針（この 端末の 本当の 時刻）
      const dt = new Date(now), ms = dt.getMilliseconds(), sec = dt.getSeconds(), mi = dt.getMinutes(), hr = dt.getHours() % 12;
      const sPos = REDUCE ? sec : sec - 1 + tickEase(ms / 1000);
      const TAU = Math.PI * 2;
      quad('hand_h', G[0], G[1], TAU * (hr + mi / 60 + sec / 3600) / 12, 0, 0, 0.45);
      quad('hand_m', G[0], G[1], TAU * (mi + sec / 60) / 60, 0, 0, 0.55);
      quad('hand_s', G[0], G[1], TAU * sPos / 60, 0, 0, 0.65);
      quad('cap', G[0], G[1], 0, 0, 0, 0.35);
      // 馬：チェーンの 外がわに（台の 下が チェーンに のる）
      for (let h = 0; h < HORSES.length; h++) {
        const key = HORSES[h][0], s = HORSES[h][1] + d;
        atInto(s, TMP, 0); atInto(s - 6, TMP, 2); atInto(s + 6, TMP, 4);
        const tx = TMP[4] - TMP[2], ty = TMP[5] - TMP[3], ln = Math.hypot(tx, ty) || 1;
        const nx = ty / ln, ny = -tx / ln;
        const hb = Math.min(34, v * shutter / SP[key].s);
        quad(key, TMP[0] + nx * 4, TMP[1] + ny * 4, Math.atan2(ty, tx), hb > 0.3 ? hb : 0, 0, 1.0);
      }
      return (d.toFixed(2) + '|' + sPos.toFixed(3) + '|' + mi + '|' + hr);
    };
    // ---------------- 描く ----------------
    let P = {}, T = {}, quadBuf = null, vb = null, ib = null, ready = false;
    // 大きさは 変わった 時だけ はかる（毎こま はかると レイアウトが 走って カクつく）
    let cssW = 0, needSize = true, q = 1;                // q：自動の 画質（こまが 落ちる 端末では 下げる）
    const resize = () => {
      if (!needSize) return false;
      needSize = false;
      if (!cssW) cssW = stage.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(2, Math.min(BG_W, Math.round(cssW * dpr * q))), h = Math.max(2, Math.round(w * BG_H / BG_W));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; return true; }
      return false;
    };
    if ('ResizeObserver' in window) new ResizeObserver(es => { cssW = es[0].contentRect.width; needSize = true; schedule(); }).observe(stage);
    else on(window, 'resize', () => { cssW = stage.clientWidth; needSize = true; });
    let fAcc = 0, fN = 0, fastN = 0, fFast = 0;
    const govern = ms => {                               // 続けて 描いて いる 間の 30こまの 平均で 画質を 調整
      if (ms <= 0 || ms > 250) return;
      fAcc += ms; fN++; if (ms < 22) fFast++;
      if (fN < 30) return;
      const avg = fAcc / fN, fast = fFast; fAcc = 0; fN = 0; fFast = 0;
      // ずっと 30こまの 時（ブラウザの 節電）は 画質を 下げても なめらかに ならないので 下げない
      if (avg > 21 && (fast >= 3 || avg > 36) && q > 0.55) { q = Math.max(0.55, q * 0.85); needSize = true; fastN = 0; }
      else if (avg < 17.5 && q < 1) { if (++fastN >= 4) { q = Math.min(1, q * 1.1); needSize = true; fastN = 0; } }
      else fastN = 0;
    };
    const ATTR = [['aP', 2, 0], ['aT', 2, 2], ['aR', 2, 4], ['aB', 3, 6], ['aC', 2, 9], ['aH', 1, 11], ['aS', 4, 12]];
    const draw = () => {
      gl.viewport(0, 0, cv.width, cv.height);
      gl.disable(gl.BLEND);
      gl.useProgram(P.bg.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      for (let i = 1; i < 7; i++) gl.disableVertexAttribArray(i);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.bg); gl.uniform1i(P.bg.u.uBg, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // 部品
      gl.useProgram(P.s.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, vbuf.subarray(0, nq * 4 * FPV));
      ATTR.forEach(([, n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, FPV * 4, o * 4); });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      const u = P.s.u;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.c); gl.uniform1i(u.uC, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.n); gl.uniform1i(u.uN, 1);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, T.m); gl.uniform1i(u.uM, 2);
      gl.uniform2f(u.uAt, CFG.atlas[0], CFG.atlas[1]);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform2f(u.uOff, 5, 7); gl.uniform1f(u.uShadow, 0.42);           // 影（ランプは 左上）
      gl.drawElements(gl.TRIANGLES, nq * 6, gl.UNSIGNED_SHORT, 0);
      gl.uniform2f(u.uOff, 0, 0); gl.uniform1f(u.uShadow, 0);
      gl.drawElements(gl.TRIANGLES, nq * 6, gl.UNSIGNED_SHORT, 0);
      gl.activeTexture(gl.TEXTURE0);
    };
    let simT = 0, last = 0, speed = 1, paused = false, raf = 0, visible = true, frames = 0, drawn = 0, covered = false, drewLast = false;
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
      simT += dt * speed; frames++;
      const sized = resize();
      const key = build(simT, Date.now());
      const drew = key !== lastKey || sized;
      if (drew) { draw(); lastKey = key; drawn++; }      // 止まって いる 間は 針が 動く 時だけ 描く
      if (drew && drewLast) govern(ms);
      drewLast = drew;
      if (running()) raf = requestAnimationFrame(loop);
    };
    const schedule = () => { if (running() && !raf) { last = 0; raf = requestAnimationFrame(loop); } };
    const halt = () => { if (raf) cancelAnimationFrame(raf); raf = 0; fpsT = 0; fpsN = 0; fpsEl.textContent = '—'; };
    on(document, 'visibilitychange', () => { visible = document.visibilityState === 'visible'; if (visible) schedule(); else halt(); });
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }); if (seen.size) schedule(); else halt(); });
      io.observe(stage);
    }
    // 的中の 演出が 出ている 間は 壁紙を 止める（暗い 幕の うしろで 動かしても 見えない・重くなる）
    on(document, 'fx:cover', e => { covered = !!e.detail; if (covered) halt(); else schedule(); });
    API = { kick: () => schedule(), halt: () => halt(),
      get ready() { return ready; },
      stop() { paused = true; halt(); },
      render(t, dateMs, shot) { needSize = true; resize(); build(t, dateMs == null ? Date.now() : dateMs); draw(); const e = gl.getError(); return { err: e, url: shot ? cv.toDataURL('image/jpeg', 0.9) : '' }; },
      chain(t) { return chainAt(t); },
      horses(t) { const [d] = chainAt(t); return HORSES.map(([k, s0]) => { const p = at(s0 + d); return [k, Math.round(p[0]), Math.round(p[1])]; }); },
      info() { return { gl2: GL2, w: cv.width, h: cv.height, q, covered, quads: nq, reduce: REDUCE, simT, frames, drawn, running: !!raf, T0 }; },
    };
    (async () => {
      try {
        P = { bg: prog(VS_Q, FS_BG, ['aQ']), s: prog(VS_S, FS_S, ['aP', 'aT', 'aR', 'aB', 'aC', 'aH', 'aS']) };
        quadBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const [cfg, bg, ac, an, am] = await Promise.all([
          fetch(B('clock.json')).then(r => { if (!r.ok) throw new Error('clock.json'); return r.json(); }),
          loadImg(B('bg.webp')), loadImg(B('atlas_c.webp')), loadImg(B('atlas_n.webp')), loadImg(B('atlas_m.webp'))]);
        CFG = cfg; SP = cfg.sprites; PATH = cfg.path; NPATH = PATH.length / 2; PSTEP = cfg.pathStep;
        const s = HORSES.map(h => h[1]).sort((a, b) => a - b);
        gaps = [CFG.L - s[3], s[3] - s[2], s[2] - s[1], s[1] - s[0]];      // 次に スタートへ 来る 馬までの きょり
        runD = gaps.map(g => CFG.L + g);                                   // 1周 ＋ 次の 馬まで
        T.bg = texOf(bg, false, true, false);
        T.c = texOf(ac, true, true, false); T.n = texOf(an, false, true, true); T.m = texOf(am, false, true, true);
        vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, vbuf.byteLength, gl.DYNAMIC_DRAW);
        const idx = new Uint16Array(MAXQ * 6);
        for (let q = 0; q < MAXQ; q++) { idx.set([q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3], q * 6); }
        ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
        ready = true; msg.style.display = 'none'; Promise.resolve().then(() => { try { if (!ctl.dead && ctl.onReady) ctl.onReady(); } catch (e) { } });
        resize(); build(0, Date.now()); draw();
        schedule();
      } catch (e) {
        fail('読み込めなかったよ…（' + (e && e.message ? String(e.message).slice(0, 60) : 'error') + '）');
      }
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
