// ウルトラパックの 動く 壁紙「eclipse」（kisekae/ultra/gl_conv.py が 見本ページから 作る：手で 直さない）
(function () {
  'use strict';
  const KSGL = window.KSGL = window.KSGL || {};
  KSGL['eclipse'] = function (stage, base, ctl) {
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
    wall: {
    const IMG_W = 1956, IMG_H = 804;
    const SUN = [974.9, 235.3];
    const VIEW = [976, 282, 545];          // 翼の 原点（画像px）と 1単位あたりの px
    const DIST = 3.0;                       // 遠近の 強さ（単位）
    const E0 = -1;                          // 休みの ときの 角度（度）
    const PERIOD = 5;                       // 5秒ごとに 羽ばたく
    const FLAP_TS = 1.4;                    // 羽ばたきの ゆっくりさ（1.4倍の 時間で 動く）
    const LAG = [0, 0.035, 0.075], GAIN = [1, 1.08, 1.2];
    const J = {
      L: { S: [-0.09, -0.11], tip: [-0.94921875, 0.22021484375] },
      R: { S: [0.09, -0.11], tip: [0.94734375, 0.22021484375] },
    };
    for (const k of ['L', 'R']) {
      const j = J[k], dx = j.tip[0] - j.S[0], dy = j.tip[1] - j.S[1], L = Math.hypot(dx, dy);
      j.L = L; j.d = [dx / L, dy / L];
    }
    // 鷹の 羽ばたき（度）：上げて → 一気に 打ち下ろす → 手首を たたんで 戻す、を 2回
    const K = {
      E: [[0, 0], [0.35, 13], [0.52, -4], [0.62, -22], [0.70, -19.5], [0.84, -4], [1.0, 13], [1.17, -4], [1.27, -22], [1.35, -19.5], [1.49, -4], [1.65, 12], [1.9, 2], [2.15, -3.5], [2.45, 1.2], [2.8, 0]],
      F: [[0, 0], [0.35, -10], [0.5, 12], [0.6, 22], [0.68, 15], [0.85, -8], [1.0, -10], [1.15, 12], [1.25, 22], [1.33, 15], [1.5, -8], [1.65, -10], [2.0, -2], [2.5, 0]],
      T: [[0, 0], [0.35, -4], [0.5, 12], [0.62, 9], [0.75, -14], [0.92, -7], [1.0, -4], [1.15, 12], [1.27, 9], [1.4, -14], [1.57, -7], [1.65, -4], [2.1, 0]],
      F1: [[0, 0], [0.35, 6], [0.52, 0], [0.64, 0], [0.76, 18], [0.9, 11], [1.0, 4], [1.17, 0], [1.29, 0], [1.41, 18], [1.55, 11], [1.65, 4], [2.0, 0]],
      F2: [[0, 0], [0.35, 10], [0.52, 0], [0.64, 2], [0.78, 32], [0.92, 19], [1.0, 6], [1.17, 0], [1.29, 2], [1.43, 32], [1.57, 19], [1.65, 6], [2.1, 0]],
      B: [[0, 0], [0.35, -0.004], [0.62, 0.011], [0.84, 0.002], [1.0, -0.005], [1.27, 0.011], [1.49, 0.002], [1.65, -0.005], [2.2, 0]],
      U: [[0, 0.2], [0.62, 1], [0.9, 0.7], [1.27, 1], [1.6, 0.8], [2.6, 0.3], [3.5, 0.2]],
    };
    const curve = (k, t) => {
      const n = k.length;
      if (t <= k[0][0]) return k[0][1];
      if (t >= k[n - 1][0]) return k[n - 1][1];
      let i = 0; while (k[i + 1][0] < t) i++;
      const t0 = k[i][0], t1 = k[i + 1][0], v0 = k[i][1], v1 = k[i + 1][1], h = t1 - t0;
      const m0 = i > 0 ? (v1 - k[i - 1][1]) / (t1 - k[i - 1][0]) : 0;
      const m1 = i + 2 < n ? (k[i + 2][1] - v0) / (k[i + 2][0] - t0) : 0;
      const u = (t - t0) / h, u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * v0 + (u3 - 2 * u2 + u) * h * m0 + (-2 * u3 + 3 * u2) * v1 + (u3 - u2) * h * m1;
    };
    // 黒い太陽：ランダムな 明るさの 山と 谷（同じ 時間なら 同じ 値）
    const KN = [];
    {
      let s = 20261210;
      const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
      let t = 0;
      while (t < 600) {
        const u = rnd(); let lv;
        if (u < 0.10) lv = 1.5 + rnd() * 0.35;        // 大きく 燃え上がる
        else if (u < 0.26) lv = 0.12 + rnd() * 0.12;  // 赤黒く 沈む
        else lv = 0.4 + rnd() * 0.75;
        KN.push([t, lv, rnd()]);
        t += 0.4 + rnd() * 1.1;
      }
      KN.push([600, KN[0][1], KN[0][2]]);
    }
    const sunAt = t => {
      t = ((t % 600) + 600) % 600;
      let lo = 0, hi = KN.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (KN[m][0] <= t) lo = m; else hi = m; }
      const a = KN[lo], b = KN[hi], u = (t - a[0]) / (b[0] - a[0]), s = u * u * (3 - 2 * u);
      const I = a[1] + (b[1] - a[1]) * s + 0.05 * Math.sin(t * 2 * Math.PI * 1.3) + 0.035 * Math.sin(t * 2 * Math.PI * 2.1 + 1.0);
      return [Math.max(0.06, I), a[2] + (b[2] - a[2]) * s];
    };

    const REDUCE = !!ctl.reduce || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const opts = { alpha: false, antialias: false, depth: true, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'low-power' };
    const gl = cv.getContext('webgl2', opts) || cv.getContext('webgl', opts);
    const GL2 = !!gl && typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;

    const ROSE_GLSL = `
  uniform sampler2D uRose; uniform vec2 uRG;
  vec3 softClip(vec3 c){ float ex = max(c.r - 0.95, 0.0); c.g += ex * 0.16; c.b += ex * 0.12; vec3 e = max(c - 0.80, 0.0); return min(c, vec3(0.80)) + e / (1.0 + e / 0.20); }
  vec3 roseLight(vec3 col, vec2 uv){
    float g = uv.x < 0.5 ? uRG.x : uRG.y;
    if (g < 0.002) return col;
    vec3 m = texture2D(uRose, uv).rgb;
    if (m.r + m.g + m.b < 0.004) return col;
    float lum = dot(col, vec3(0.30, 0.59, 0.11));
    vec3 lit = col;
    lit += col * vec3(2.3, 0.34, 0.30) * (m.g * 0.85 + m.b * 1.15) * g;
    lit += vec3(0.60, 0.03, 0.025) * m.g * m.g * g * 0.55;
    lit += vec3(0.50, 0.025, 0.02) * m.b * g * (0.25 + lum) * 0.45;
    float pe = m.r * g;
    lit = lit * (1.0 + pe * 0.7) + vec3(1.0, 0.07, 0.045) * pe * (0.30 + 1.15 * lum) + vec3(1.0, 0.55, 0.45) * pe * pe * smoothstep(0.3, 0.7, lum) * 0.14;
    return col + (softClip(lit) - softClip(col));
  }`;
    const VS_Q = `attribute vec2 aQ; varying vec2 vUv;
  void main(){ vUv = vec2(aQ.x * 0.5 + 0.5, 0.5 - aQ.y * 0.5); gl_Position = vec4(aQ, 0.0, 1.0); }`;
    const FS_BG = `precision highp float;
  varying vec2 vUv;
  uniform sampler2D uBg; uniform float uT, uI, uH;
  const vec2 IMG = vec2(1956.0, 804.0);
  const vec2 C = vec2(974.9, 235.3);
  const float R0 = 73.5;
  ` + ROSE_GLSL + `
  float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y); }
  float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ v += a * noise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; } return v; }
  vec3 pal(float x, float h){ x = max(x, 0.0); return vec3(1.18 * x, (0.18 + 0.14 * h) * x * x, (0.05 + 0.08 * (1.0 - h)) * x * x * x); }
  void main(){
    vec3 col = texture2D(uBg, vUv).rgb;
    vec2 px = vUv * IMG; vec2 d = px - C; float r = length(d);
    if (r < 470.0) {
      float out1 = max(r - R0, 0.0);
      float inside = 1.0 - smoothstep(R0 - 1.5, R0 + 0.5, r);
      float ringZ = smoothstep(R0 - 3.0, R0 + 1.0, r) * (1.0 - smoothstep(R0 + 12.0, R0 + 70.0, r));
      float cor = exp(-out1 / 36.0);
      float halo = exp(-out1 / 150.0);
      float flame = 0.5;
      if (r < R0 + 170.0) {
        vec2 q = d / max(r, 1.0);
        float s1 = fbm(q * 3.2 + vec2(out1 * 0.012 - uT * 0.30));
        float s2 = fbm(q * 7.5 + vec2(out1 * 0.030 - uT * 0.55) + 5.3);
        flame = smoothstep(0.30, 0.85, s1 * 0.62 + s2 * 0.48);
      }
      // もとの 輪を 赤黒い 色に そめて、明るさを ゆらす
      float lum = dot(col, vec3(0.30, 0.59, 0.11));
      vec3 tint = pal(lum * (0.50 + 0.62 * uI) * (0.75 + 0.5 * flame), uH);
      col = mix(col, tint, ringZ * 0.88);
      // 太陽の まわりの 雲も いっしょに 明るく／暗く
      col *= 1.0 + (uI - 0.7) * 0.32 * halo * vec3(1.0, 0.45, 0.42);
      // 外へ 流れる 炎
      col += vec3(0.85, 0.06, 0.03) * cor * flame * uI * 0.55 * (1.0 - inside);
      col += vec3(0.50, 0.03, 0.02) * halo * uI * 0.09;
      // 黒い 円の ふちが 赤黒く 光る
      col += vec3(0.40, 0.0, 0.015) * inside * pow(smoothstep(R0 - 11.0, R0, r), 2.0) * uI * 0.5;
      col += vec3(0.05, 0.0, 0.0) * inside * fbm(px * 0.022 + vec2(uT * 0.08, -uT * 0.05)) * uI * 0.35;
    }
    col = roseLight(col, vUv);
    gl_FragColor = vec4(col, 1.0);
  }`;
    const FS_FG = `precision mediump float;
  varying vec2 vUv;
  uniform sampler2D uBg, uFg; uniform float uI;
  ` + ROSE_GLSL + `
  void main(){
    float m = texture2D(uFg, vUv).r;
    if (m < 0.004) discard;
    vec3 c = texture2D(uBg, vUv).rgb;
    c *= 1.0 + (uI - 0.7) * 0.05 * vec3(1.0, 0.4, 0.4);
    c = roseLight(c, vUv);
    gl_FragColor = vec4(c * m, m);
  }`;
    const VS_W = `attribute vec3 aP;
  uniform mat4 uA0, uA1, uA2, uB0, uB1, uB2;
  uniform vec4 uJL, uJR; uniform vec2 uLen;
  uniform vec3 uView; uniform float uDist, uT, uTurb;
  varying vec2 vUv; varying vec3 vM0, vM1, vM2; varying vec2 vPx; varying float vFl;
  void main(){
    bool left = aP.x < 0.0;
    vec4 J = left ? uJL : uJR;
    float L = left ? uLen.x : uLen.y;
    vec2 rel = aP.xy - J.xy;
    float s = dot(rel, J.zw) / L;
    vec2 c = left ? vec2(J.w, -J.z) : vec2(-J.w, J.z);
    float e = dot(rel, c);
    float wh = smoothstep(0.50, 0.66, s);
    float wf = smoothstep(0.22, 0.38, s) - wh;
    float wa = 1.0 - wf - wh;
    mat4 M;
    if (left) M = uA0 * wa + uA1 * wf + uA2 * wh; else M = uB0 * wa + uB1 * wf + uB2 * wh;
    vec4 w = M * vec4(aP, 1.0);
    float tipw = smoothstep(0.30, 1.0, s);
    float trail = smoothstep(0.0, -0.20, e) * smoothstep(0.10, 0.50, s);
    float k = (0.35 + 0.65 * uTurb) * (0.6 * tipw + 0.5 * trail);
    float ph = s * 19.0 + e * 31.0 - uT * (5.0 + 4.5 * uTurb);
    w.xy += c * (0.0028 * k * sin(ph));
    vFl = 0.22 * k * cos(ph);
    float kk = uDist / (uDist - w.z);
    vec2 px = uView.xy + vec2(w.x, -w.y) * uView.z * kk;
    vPx = px;
    gl_Position = vec4(px.x / 978.0 - 1.0, 1.0 - px.y / 402.0, clamp(-w.z * 0.3, -0.99, 0.99), 1.0);
    vUv = vec2((aP.x + 0.96) / 1.92, (0.25 - aP.y) / 0.5);
    vM0 = M[0].xyz; vM1 = M[1].xyz; vM2 = M[2].xyz;
  }`;
    const FS_W = `precision highp float;
  uniform sampler2D uAlb, uNrm; uniform float uI; uniform vec2 uSun;
  varying vec2 vUv; varying vec3 vM0, vM1, vM2; varying vec2 vPx; varying float vFl;
  void main(){
    vec4 a = texture2D(uAlb, vUv);
    if (a.a < 0.02) discard;
    vec3 alb = a.rgb / a.a;
    vec3 n0 = texture2D(uNrm, vUv).rgb * 2.0 - 1.0;
    n0.y += vFl;
    vec3 n = normalize(mat3(vM0, vM1, vM2) * n0);
    vec3 Lk = normalize(vec3(-0.2, 0.5, 0.85));
    float dif = max(dot(n, Lk), 0.0);
    vec3 col = alb * (vec3(0.13, 0.085, 0.11) + vec3(0.68, 0.50, 0.53) * dif);
    vec2 ts = uSun - vPx; float dist = length(ts); ts /= max(dist, 1.0);
    vec2 nn = vec2(n.x, -n.y);
    float nl = length(nn);
    float rim = pow(clamp(1.0 - n.z, 0.0, 1.0), 1.5) * (nl > 1e-4 ? max(dot(nn / nl, ts), 0.0) : 0.0);
    col += vec3(1.0, 0.12, 0.05) * rim * (0.25 + 0.55 * uI) * (0.4 + exp(-dist / 520.0));
    float red = clamp((alb.r - max(alb.g, alb.b)) * 2.2, 0.0, 1.0);
    col += vec3(0.9, 0.06, 0.04) * red * alb.r * (0.06 + 0.30 * uI);
    vec3 h = normalize(Lk + vec3(0.0, 0.0, 1.0));
    col += vec3(0.80, 0.42, 0.45) * pow(max(dot(n, h), 0.0), 48.0) * 0.08;
    gl_FragColor = vec4(col * a.a, a.a);
  }`;

    const fail = text => { msg.textContent = text; msg.style.display = 'block'; };
    if (!gl) {
      const im = new Image(); im.src = B('bg.webp'); im.alt = ''; stage.appendChild(im);
      fail('この端末では 動きを 表示できなかったよ');
      break wall;
    }
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const prog = (vs, fs, attr) => {
      const p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
      gl.bindAttribLocation(p, 0, attr); gl.linkProgram(p);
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
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const pow2 = v => (v & (v - 1)) === 0;
      if (mip && (GL2 || (pow2(im.width) && pow2(im.height)))) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
      else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    };

    let P, T = {}, mesh = null, quad, ready = false;
    const M6 = Array.from({ length: 6 }, () => new Float32Array(16));

    let flapStart = 0.6;
    const st = { t: 0, I: 1, H: 0.5, turb: 0.2, rl: 0, rr: 0 };
    const BEEP = 0.12, KOON = 0.48, STEPS = [0.16, 0.30, 0.44, 0.58];
    const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
    const roseEnv = d => {
      if (d < 0 || d >= 5.5) return 0;
      let g;
      if (d < KOON) { const i = Math.min(3, Math.floor(d / BEEP)), prev = i ? STEPS[i - 1] : 0; g = prev + (STEPS[i] - prev) * sm((d - i * BEEP) / 0.035); }
      else if (d < KOON + 0.09) g = STEPS[3] + (1.08 - STEPS[3]) * sm((d - KOON) / 0.09);
      else if (d < 0.9) g = 1.08 - 0.08 * sm((d - KOON - 0.09) / (0.9 - KOON - 0.09));
      else g = Math.exp(-(d - 0.9) / 1.5) * (1 + 0.035 * Math.sin(2 * Math.PI * 0.9 * (d - 0.9)));
      return g * (1 - sm((d - 4.0) / 1.5));
    };
    const roseEv = [];
    let nextRose = 7 + Math.random() * 7;
    const roseGlow = t => {
      let l = 0, r = 0;
      for (const [te, side] of roseEv) { const v = roseEnv(t - te); if (side < 0) l = Math.max(l, v); else r = Math.max(r, v); }
      const k = REDUCE ? 0.7 : 1;
      st.rl = l * k; st.rr = r * k;
    };
    const addRose = (t, side) => {
      roseEv.push([t, side]);
      while (roseEv.length > 8) roseEv.shift();
    };
    // 毎こま 配列を 作らない（ごみが たまると ときどき カクッと する）
    const R1 = new Float64Array(9), R2 = new Float64Array(9), R3 = new Float64Array(9), RT = new Float64Array(9), RR = new Float64Array(9);
    const rotInto = (o, ax, ay, az, deg) => {
      const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), t = 1 - c;
      o[0] = t * ax * ax + c; o[1] = t * ax * ay - s * az; o[2] = t * ax * az + s * ay;
      o[3] = t * ax * ay + s * az; o[4] = t * ay * ay + c; o[5] = t * ay * az - s * ax;
      o[6] = t * ax * az - s * ay; o[7] = t * ay * az + s * ax; o[8] = t * az * az + c;
    };
    const mulInto = (o, a, b) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; };
    const putM = (out, R, px, py, pz, rx, ry, rz) => {   // M = T(p)·R·T(-r)（列ごとに 入れる）
      const qx = R[0] * rx + R[1] * ry + R[2] * rz, qy = R[3] * rx + R[4] * ry + R[5] * rz, qz = R[6] * rx + R[7] * ry + R[8] * rz;
      out[0] = R[0]; out[1] = R[3]; out[2] = R[6]; out[3] = 0;
      out[4] = R[1]; out[5] = R[4]; out[6] = R[7]; out[7] = 0;
      out[8] = R[2]; out[9] = R[5]; out[10] = R[8]; out[11] = 0;
      out[12] = px - qx; out[13] = py - qy; out[14] = pz - qz; out[15] = 1;
    };
    const WG = ['L', 'R'].map(k => {                    // 左右の 翼の 決まった 値は 1回だけ
      const j = J[k], side = k === 'L' ? -1 : 1, S = [j.S[0], j.S[1], 0];
      return { side, ph: side > 0 ? 0.37 : 0, c: [j.d[1], -j.d[0]], tw: [-side * j.d[0], -side * j.d[1]],
        rest: [S, [S[0] + j.d[0] * 0.30 * j.L, S[1] + j.d[1] * 0.30 * j.L, 0], [S[0] + j.d[0] * 0.58 * j.L, S[1] + j.d[1] * 0.58 * j.L, 0]] };
    });
    const pose = t => {
      const tc = ((((t - flapStart) % PERIOD) + PERIOD) % PERIOD) / FLAP_TS;
      const flap = REDUCE ? 0 : 1;
      const bob = flap * curve(K.B, tc) + 0.0018 * Math.sin(2 * Math.PI * t / 3.3 + Math.PI);
      st.turb = REDUCE ? 0.2 : curve(K.U, tc);
      const w = 2 * Math.PI, idl = REDUCE ? 0.6 : 1;
      for (let wi = 0; wi < 2; wi++) {
        const WGi = WG[wi], side = WGi.side, ph = WGi.ph;
        let px = WGi.rest[0][0], py = WGi.rest[0][1] + bob, pz = 0;
        for (let i = 0; i < 3; i++) {
          const tt = tc - LAG[i] - (side > 0 ? 0.008 : 0), g = GAIN[i];
          const ti = t - LAG[i] + ph;
          const E = E0 + flap * curve(K.E, tt) * g + idl * g * (1.4 * Math.sin(w * ti / 3.3) + 0.5 * Math.sin(w * ti / 1.9 + 0.7));
          const F = flap * curve(K.F, tt) * g + idl * 1.5 * Math.sin(w * ti / 4.1 + 1.3);
          const Tw = flap * curve(K.T, tt) * g + idl * 1.2 * Math.sin(w * ti / 2.7);
          const fold = i === 0 ? 0 : flap * curve(i === 1 ? K.F1 : K.F2, tc) + idl * (i === 1 ? 0.8 : 1.5) * Math.sin(w * (t + ph) / 3.3 + 0.4);
          rotInto(R1, 0, 0, 1, side * E); rotInto(R2, WGi.c[0], WGi.c[1], 0, F - fold); rotInto(R3, WGi.tw[0], WGi.tw[1], 0, Tw);
          mulInto(RT, R2, R3); mulInto(RR, R1, RT);
          const r = WGi.rest[i];
          if (i > 0) {
            const m = M6[wi * 3 + i - 1];
            px = m[0] * r[0] + m[4] * r[1] + m[8] * r[2] + m[12]; py = m[1] * r[0] + m[5] * r[1] + m[9] * r[2] + m[13]; pz = m[2] * r[0] + m[6] * r[1] + m[10] * r[2] + m[14];
          }
          putM(M6[wi * 3 + i], RR, px, py, pz, r[0], r[1], r[2]);
        }
      }
      const s = sunAt(t);
      st.I = REDUCE ? 0.55 + 0.35 * (s[0] - 0.6) : s[0]; st.H = s[1]; st.t = t;
      roseGlow(t);
    };

    // 大きさは 変わった 時だけ はかる（毎こま はかると レイアウトが 走って カクつく）
    let cssW = 0, needSize = true, q = 1;                // q：自動の 画質（こまが 落ちる 端末では 下げる）
    const resize = () => {
      if (!needSize) return;
      needSize = false;
      if (!cssW) cssW = stage.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(2, Math.min(IMG_W, Math.round(cssW * dpr * q)));
      const h = Math.max(2, Math.round(w * IMG_H / IMG_W));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    };
    if ('ResizeObserver' in window) new ResizeObserver(es => { cssW = es[0].contentRect.width; needSize = true; }).observe(stage);
    else on(window, 'resize', () => { cssW = stage.clientWidth; needSize = true; });
    let fAcc = 0, fN = 0, fastN = 0, fFast = 0;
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

    const draw = () => {
      gl.viewport(0, 0, cv.width, cv.height);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.useProgram(P.bg.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.bg); gl.uniform1i(P.bg.u.uBg, 0);
      gl.uniform1f(P.bg.u.uT, st.t); gl.uniform1f(P.bg.u.uI, st.I); gl.uniform1f(P.bg.u.uH, st.H);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, T.rose); gl.uniform1i(P.bg.u.uRose, 2); gl.uniform2f(P.bg.u.uRG, st.rl, st.rr);
      gl.activeTexture(gl.TEXTURE0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // 翼
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.depthMask(true);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(P.w.p);
      const u = P.w.u;
      ['uA0', 'uA1', 'uA2', 'uB0', 'uB1', 'uB2'].forEach((nm, i) => gl.uniformMatrix4fv(u[nm], false, M6[i]));
      gl.uniform4f(u.uJL, J.L.S[0], J.L.S[1], J.L.d[0], J.L.d[1]);
      gl.uniform4f(u.uJR, J.R.S[0], J.R.S[1], J.R.d[0], J.R.d[1]);
      gl.uniform2f(u.uLen, J.L.L, J.R.L);
      gl.uniform3f(u.uView, VIEW[0], VIEW[1], VIEW[2]);
      gl.uniform1f(u.uDist, DIST); gl.uniform1f(u.uT, st.t); gl.uniform1f(u.uTurb, st.turb);
      gl.uniform1f(u.uI, st.I); gl.uniform2f(u.uSun, SUN[0], SUN[1]);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.alb); gl.uniform1i(u.uAlb, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.nrm); gl.uniform1i(u.uNrm, 1);
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vb); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ib);
      gl.drawElements(gl.TRIANGLES, mesh.n, gl.UNSIGNED_SHORT, 0);
      // 手前の アーチ（翼の 先が うしろへ 回る）
      gl.disable(gl.DEPTH_TEST);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.useProgram(P.fg.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.bg); gl.uniform1i(P.fg.u.uBg, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.fg); gl.uniform1i(P.fg.u.uFg, 1);
      gl.uniform1f(P.fg.u.uI, st.I);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, T.rose); gl.uniform1i(P.fg.u.uRose, 2); gl.uniform2f(P.fg.u.uRG, st.rl, st.rr);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.activeTexture(gl.TEXTURE0);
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
      while (simT >= nextRose) { addRose(nextRose, Math.random() < 0.5 ? -1 : 1); nextRose += 7 + Math.random() * 7; }
      resize(); pose(simT); draw();
      if (running()) raf = requestAnimationFrame(loop);
    };
    const schedule = () => { if (running() && !raf) { last = 0; raf = requestAnimationFrame(loop); } };
    const halt = () => { if (raf) cancelAnimationFrame(raf); raf = 0; fpsT = 0; fpsN = 0; fpsEl.textContent = '—'; };
    on(document, 'visibilitychange', () => { visible = document.visibilityState === 'visible'; if (visible) schedule(); else halt(); });
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => {
        es.forEach(e => { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
        if (seen.size) schedule(); else halt();
      });
      io.observe(stage);
    }
    // 的中の 演出が 出ている 間は 壁紙を 止める（暗い 幕の うしろで 動かしても 見えない・重くなる）
    on(document, 'fx:cover', e => { covered = !!e.detail; if (covered) halt(); else schedule(); });
    // ためし用（時間を 止めて 1こまだけ 描く）
    API = { kick: () => schedule(), halt: () => halt(),
      get ready() { return ready; },
      stop() { paused = true; halt(); },
      render(t, shot) { needSize = true; resize(); pose(t); draw(); const e = gl.getError(); return { err: e, url: shot ? cv.toDataURL('image/jpeg', 0.9) : '' }; },
      info() { return { gl2: GL2, w: cv.width, h: cv.height, q, covered, tris: mesh ? mesh.n / 3 : 0, reduce: REDUCE, simT, frames, running: !!raf, roses: roseEv.length, nextRose, rl: st.rl, rr: st.rr }; },
      sun: t => sunAt(t),
      rose(side, t) { roseEv.push([t, side]); },
      clearRose() { roseEv.length = 0; },
      glow(t) { roseGlow(t); return [st.rl, st.rr]; },
    };

    (async () => {
      try {
        P = { bg: prog(VS_Q, FS_BG, 'aQ'), fg: prog(VS_Q, FS_FG, 'aQ'), w: prog(VS_W, FS_W, 'aP') };
        quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const [bg, fg, alb, nrm, rose, bin] = await Promise.all([loadImg(B('bg.webp')), loadImg(B('fg.webp')), loadImg(B('wing_alb.webp')), loadImg(B('wing_nrm.webp')), loadImg(B('rose.webp')),
          fetch(B('wing.bin')).then(r => { if (!r.ok) throw new Error('wing.bin'); return r.arrayBuffer(); })]);
        T.bg = texOf(bg, false, true, false); T.fg = texOf(fg, false, false, true);
        T.alb = texOf(alb, true, true, false); T.nrm = texOf(nrm, false, true, true); T.rose = texOf(rose, false, false, true);
        const dv = new DataView(bin);
        if (dv.getUint32(0, true) !== 0x31474E57) throw new Error('wing.bin header');
        const nv = dv.getUint32(4, true), ni = dv.getUint32(8, true);
        const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(bin, 12, nv * 3), gl.STATIC_DRAW);
        const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(bin, 12 + nv * 12, ni), gl.STATIC_DRAW);
        mesh = { vb, ib, n: ni };
        ready = true; msg.style.display = 'none'; Promise.resolve().then(() => { try { if (!ctl.dead && ctl.onReady) ctl.onReady(); } catch (e) { } });
        resize(); pose(0); draw();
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
