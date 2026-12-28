// 扉の 演出の 重さを 本物の WebKit で 測る（前の 描き方・今の 描き方）。測り おわったら 消す
(function () {
  'use strict';
  if (window.top !== window) return;
  var errs = []; window.addEventListener('error', function (e) { errs.push(String(e.message || e)); });
  function post(file, text) { try { window.webkit.messageHandlers.tengel.postMessage({ id: 0, name: 'selftest', payload: { file: file, text: text } }); } catch (e) { } }
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  function OLDFX() {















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
  
  const img = s => IMC[s] || (IMC[s] = new Promise(ok => { const i = new Image(); i.decoding = 'async'; i.onload = () => { if (i.decode) i.decode().then(() => ok(i), () => ok(i)); else ok(i); }; i.onerror = () => ok(null); i.src = AP(s); }));
  
  
  
  const SPR = new Map(), SPRMAX = 12e6; let SPRPX = 0;      
  function spr(key, w, h, paint) {
    let c = SPR.get(key);
    if (c) { SPR.delete(key); SPR.set(key, c); return c; }      
    c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
    const q = c.getContext('2d'), g0 = g; g = q;      
    try { paint(q, c.width, c.height); } finally { g = g0; }
    SPR.set(key, c); SPRPX += c.width * c.height;
    for (const [k2, c2] of SPR) {      
      if ((SPR.size <= 48 && SPRPX <= SPRMAX) || k2 === key) break;
      SPR.delete(k2); SPRPX -= c2.width * c2.height; c2.width = c2.height = 0;
    }
    return c;
  }
  
  function glowDot(rgb, stops, rgb1) {
    return spr('dot|' + rgb + '|' + (rgb1 || '') + '|' + stops.join(','), 64, 64, (q, w) => {
      const r = w / 2, gr = q.createRadialGradient(r, r, 0, r, r, r);
      stops.forEach(([t, a], i) => gr.addColorStop(t, `rgba(${i === stops.length - 1 && rgb1 ? rgb1 : rgb},${a})`));
      q.fillStyle = gr; q.fillRect(0, 0, w, w);
    });
  }
  let COVER = false;
  let g = null, PX = 1;
  function poly(pts, fill) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fillStyle = fill; g.fill(); }
  function line(x0, y0, x1, y1, col, lw) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  function label(txt, x, y, size, fill, edge, ew, font) {
    g.font = `900 ${size}px ${font || SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (edge) { g.lineJoin = 'round'; g.lineWidth = ew; g.strokeStyle = edge; g.strokeText(txt, x, y); }
    g.fillStyle = fill; g.fillText(txt, x, y);
  }
  
  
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
        if (st.tap == null && u > 30) st.tap = u;                       
        if (st.end != null && st.closeAt == null && u > st.end + 3.0) st.closeAt = u;
        PX = cv.width / W; g = q; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(PX, 0, 0, PX, 0, 0);
        const fade = st.closeAt != null ? 1 - sm((u - st.closeAt) / 0.5) : 1;
        g.globalAlpha = fade; const r = draw(u, st); g.globalAlpha = 1;
        COVER = !!(r && r.cover) && fade >= 1;      
        if (sound) sound(u, st, st.last);
        st.last = u;
        if (r && r.end != null && st.end == null) st.end = r.end;
        if (st.closeAt != null && u > st.closeAt + 0.52) { COVER = false; cv.removeEventListener('pointerdown', onTap); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); cv.classList.remove('on'); done(); return; }
        raf = requestAnimationFrame(fr);
      };
      raf = requestAnimationFrame(fr);
    });
  }
  const se = (o, name, gain, lag) => { try { if (o.se) o.se(name, gain, lag); } catch (e) {   } };
  const DIMR = { morning: 0.42, evening: 0.38, night: 0.26, abyss: 0.26, divine: 0.36 };      

  
  
  
  
  
  
  
  const PCH = { dark: 0.82, len: 1.02, calm: 0.4 };      
  let PCN;                             
  function pcHtml() {
    if (PCN !== undefined) return PCN;
    PCN = null;
    try { const A = window.__FX, h = A && A.reveal && A.reveal.sd, e = h && new DOMParser().parseFromString(h, 'text/html').querySelector('.pc'); if (e) PCN = e.outerHTML; } catch (er) {   }
    return PCN;
  }
  const pcCalm = () => { try { return !!(window.TengelFx && window.TengelFx.calm && window.TengelFx.calm()); } catch (er) { return false; } };
  function pcOpen(cv, under) {         
    const st = cv.parentNode, calm = pcCalm(), h = calm ? null : pcHtml(), el = document.createElement('div');
    el.className = 'tcpc'; el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;background:#000;pointer-events:none';
    if (h) el.innerHTML = `<div class="fxs" style="--fxk:${((st.clientWidth || W) / W).toFixed(4)}"><div class="ov fz">${h}</div></div>`;
    st.insertBefore(el, under ? cv : cv.nextSibling);
    return { el, t0: performance.now(), calm: !h, dark: h ? PCH.dark : PCH.calm };
  }
  function pcClose(pc, fade) {         
    if (!pc || !pc.el || pc.gone) return; pc.gone = true; const el = pc.el;
    if (!(fade > 0)) { el.remove(); return; }
    el.style.transition = `opacity ${fade}s linear`; el.style.opacity = '0'; setTimeout(() => el.remove(), fade * 1000 + 80);
  }
  const until = ms => new Promise(ok => { const f = () => (performance.now() >= ms ? ok() : requestAnimationFrame(f)); f(); });
  
  async function puchun(cv, o) {
    o = o || {}; const pc = pcOpen(cv, !!o.under); if (!pc.calm) se(o, 'sfx_sdp4.m4a', PCH_GAIN, 0);
    await until(pc.t0 + pc.dark * 1000); setTimeout(() => pcClose(pc, 0.2), Math.max(0, (o.keep || 0) * 1000));
    return pc;
  }
  
  
  
  
  
  
  const PCH_GAIN = 0.85, BIG_GAIN = 0.5;      

  
  
  
  
  
  
  
  
  
  
  
  
  const BOOM = { src: 'tc_rt_boom.mp4', se: 'tc_se_boom.m4a', gain: 0.75, len: 2.6, telop: 0.6, late: 0.9, rise: 1.1, wait: 0.5 };
  function bmOpen(cv) {                 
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
  function bmWake(bm) {                 
    if (!bm || bm.woke || bm.dead) return; bm.woke = true;
    try { const q = bm.v.play(); if (q && q.catch) q.catch(() => {}); bm.v.pause(); } catch (e) {   }
  }
  function bmGo(bm) {                   
    if (!bm || bm.dead || bm.gone) return false;
    try { bm.v.currentTime = 0; } catch (e) {   }
    let q = null; try { q = bm.v.play(); } catch (e) { bm.dead = true; return false; }
    if (q && q.catch) q.catch(() => { bm.dead = true; });
    bm.el.style.opacity = '1'; return true;
  }
  const bmMoving = bm => !!bm && !bm.dead && bm.v.currentTime > 0.02;      
  function bmClose(bm) {
    if (!bm || bm.gone) return; bm.gone = true;
    try { bm.v.pause(); bm.v.removeAttribute('src'); bm.v.load(); } catch (e) {   }
    bm.el.remove();
  }

  
  const RT_STYLE = {
    normal: { glow: [255, 196, 92], hglow: null, chev: ['#e0434a', '#bf2f36', '#fff1d6'], n: 1, star: ['#f6d36e', '#d9a43c'], gem: '#d8333a', tap: ['#d23b30', '#b52f27', '#f0c25a'], card: ['#22603a', '#1a4f2f', '#f0c25a', '#c8922f'], conf: ['#f3c55a', '#d8333a', '#2f7a46', '#fff1c9'], line: 'rgba(255,248,230,0.55)' },
    maboroshi: { glow: [176, 98, 245], hglow: [440, 380], eye: [651.4, 286, 190, 120, 255], chev: ['#f3ecfa', '#cdb8e2', '#9a4fc8'], n: 2, star: ['#f2f0f6', '#a9a3b8'], gem: null, tap: ['#9a33bf', '#7f2a9f', '#e6e1ee'], card: ['#8e2db2', '#74229a', '#ebe7f2', '#a9a3b8'], conf: ['#d9b3f0', '#a63cc9', '#f0edf6', '#7f2a9f'], line: 'rgba(255,250,255,0.6)' },
    kamisama: { glow: [255, 212, 118], hglow: [440, 380], eye: [641, 271.9, 255, 206, 96], chev: ['#ffd85e', '#e3a83a', '#fff4cf'], n: 2, star: ['#f8d672', '#d4a03a'], gem: null, tap: ['#cd3030', '#ad2626', '#f3c95e'], card: ['#c93030', '#a82626', '#f3c95e', '#c8922f'], conf: ['#f6d06a', '#cd3030', '#fff3cf', '#e6a93a'], line: 'rgba(255,248,230,0.55)' },
  };
  const K = H / 1536, OX = (W - 1024 * K) / 2;            
  
  
  
  const PTR_K = { normal: 1.2 };
  let GEO = null;
  async function rtLoad(th) {
    if (!GEO) { try { GEO = await fetch(AP('tc_rt_geom.json')).then(r => r.json()); } catch (e) { GEO = null; } }
    
    
    const I = {}; await Promise.all(['plate', 'knob', 'stick', 'ptr'].map(async p => { I[p] = await img(`rt_${th}_${p}2.webp`) || await img(`rt_${th}_${p}.webp`); }));
    return I;
  }
  
  
  function drawEye(r, u) {
    const e = RT_STYLE[r.th].eye; if (!e) return;
    const [ex, ey, cr, cg, cb] = e, k = 0.5 + 0.5 * Math.sin(TAU * u / 2.4 - 1.2), R = 38 + 10 * k;
    
    g.save(); g.globalCompositeOperation = 'lighter'; const a0 = g.globalAlpha;
    g.globalAlpha = a0 * (0.3 + 0.3 * k); g.drawImage(glowDot(`${cr},${cg},${cb}`, [[0, 1], [0.4, 0.42], [1, 0]]), ex - R, ey - R, R * 2, R * 2);
    g.globalAlpha = a0 * (0.35 + 0.45 * k);
    const ln = spr('eyeln', 256, 8, (q, w, h) => { const lg = q.createLinearGradient(0, 0, w, 0); lg.addColorStop(0, 'rgba(255,252,240,0)'); lg.addColorStop(0.5, 'rgba(255,252,240,0.9)'); lg.addColorStop(1, 'rgba(255,252,240,0)'); q.fillStyle = lg; q.fillRect(0, 0, w, h); });
    for (const [dx, dy] of [[36 + 18 * k, 0], [0, 22 + 12 * k]]) {      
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
    g.drawImage(faceShade(R), -R - 4, -R - 4, 2 * R + 8, 2 * R + 8);      
    g.restore();
    for (let i = 0; i < 2; i++) {                 
      const phi = -Math.PI / 2 + i * Math.PI + ang, v = Math.abs(Math.sin(phi));
      const d = R * (0.57 + 0.07 * (1 - v)); let fs = R * 0.37 * (0.68 + 0.32 * v);
      const x = Math.cos(phi) * d, y = Math.sin(phi) * d, txt = (i ? r.b : r.a) + 'P';
      g.font = `900 ${fs}px ${SERIF}`; const tw = g.measureText(txt).width, mw = R * 1.36; if (tw > mw) fs *= mw / tw;
      faceNum(txt, x, y, fs, Gm.edge, R);
    }
    g.save(); g.rotate(ang);                       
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
  function faceShade(R) {                                  
    return spr('rtsh|' + Math.round(R), 512, 512, (q, w) => {
      const k = w / (2 * R + 8), m = w / 2, sh = q.createRadialGradient(m, m, R * 0.25 * k, m, m, (R + 2) * k);
      sh.addColorStop(0, 'rgba(255,250,235,0.07)'); sh.addColorStop(0.72, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(40,15,0,0.26)');
      q.fillStyle = sh; q.fillRect(0, 0, w, w);
    });
  }
  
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
      const [ci, ox, oy, cw, ch] = chevArt(st, q); g.drawImage(ci, cx - ox, y - oy, cw, ch);      
    }
    g.restore();
  }
  function chevArt(st, q) {                               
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
    const [im, ox, oy, iw, ih] = rtTapArt(st); g.drawImage(im, -ox, -oy, iw, ih);      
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
    const [im, ox, oy, iw, ih] = getArt(st, val, w, h); g.drawImage(im, -ox, -oy, iw, ih);      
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
  
  
  
  
  
  
  
  
  
  
  
  
  
  const TELOP = { src: 'tc_telop_big.webp', w: 372, ar: 742 / 1110, cx: W / 2, cy: 278, panel: [0.1532, 0.4555, 0.8405, 0.7925], slam: 0.24, z0: 1.9, fade: 0.24, rise: 0.4, num: 0.3, get: 0.55, hold: 1.2, spin: 0.14, sweep: [1.6, 3.2, 0.9] };
  const BIGCONF = ['#ffd65c', '#f6b73c', '#fff4cf', '#e8452e', '#ffe9a8'];
  const comma = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  let TSH = null;                       
  function bigCard(w, h) {
    const [x0, y0, x1, y1] = TELOP.panel, l = -w / 2 + x0 * w - 8, r = -w / 2 + x1 * w + 8, t = -h / 2 + y0 * h - 7, b = -h / 2 + y1 * h + 7;
    poly([[l - 8, t - 8], [r + 8, t - 8], [r + 8, b + 8], [l - 8, b + 8]], '#c8262b'); poly([[l - 3, t - 3], [r + 3, t - 3], [r + 3, b + 3], [l - 3, b + 3]], '#f3c33d'); poly([[l, t], [r, t], [r, b], [l, b]], '#fbe5c1');
    label('大量ポイント', 0, -h / 2 + h * 0.25, 52, '#ffd65c', '#a81818', 12);
  }
  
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
    
    
    g.save(); if (!(ex && ex.clear)) { g.fillStyle = '#060302'; g.fillRect(0, 0, W, H); }
    if (L > 0.001) {
      const a0 = g.globalAlpha;
      g.globalAlpha = a0 * L; g.drawImage(bigBg(), cx - 470, cy - 470, 940, 940);
      g.fillStyle = 'rgba(36,4,4,0.5)'; g.beginPath(); g.rect(0, 0, W, H); g.arc(cx, cy, 470, 0, TAU, true); g.fill('evenodd');
      
      g.globalCompositeOperation = 'lighter';
      BIGRAYS.forEach(([n, half, dir, al, len], j) => { g.save(); g.translate(cx, cy); g.rotate(rot * dir); g.drawImage(bigRays(j), -len, -len, len * 2, len * 2); g.restore(); });
      
      const br = calm ? 1 : 0.92 + 0.08 * Math.sin(TAU * v / 2.6);
      g.globalAlpha = a0 * L * br; g.save(); g.translate(cx, cy); g.scale(1.3, 0.82); g.drawImage(bigGlow(), -250, -250, 500, 500); g.restore();      
      g.globalAlpha = a0;
    }
    g.restore();
    if (!calm) confetti(BIGCONF, Math.max(0, v - 0.2), sm((v - 0.2) / 0.5), W, H);      
    
    const sl = T.slam; let s;
    if (calm) s = 1.04 - 0.04 * sm(v / 0.5);
    else if (v < sl) { const q = v / sl; s = T.z0 - (T.z0 - 1) * q * q; }
    else { const q = clamp((v - sl) / 0.32, 0, 1); s = 1 - 0.06 * Math.sin(Math.PI * q) * (1 - q); }
    if (!calm) { const q = (v - sl) / 0.55; if (q > 0 && q < 1) {      
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,236,170,${0.45 * (1 - q)})`; g.lineWidth = 7 - 5 * q;
      g.beginPath(); g.ellipse(cx, cy, 150 + 230 * easeOut(q), 100 + 150 * easeOut(q), 0, 0, TAU); g.stroke(); g.restore(); } }
    g.save(); g.globalAlpha *= calm ? sm(v / 0.5) : sm(v / T.fade); g.translate(cx, cy); g.scale(s, s);
    if (im) {
      const sw = calm || v < T.sweep[0] ? -1 : mod(v - T.sweep[0], T.sweep[1]) / T.sweep[2];      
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
    
    const nv = v - T.num;
    if (nv > 0) {
      const [px0, py0, px1, py1] = T.panel, bx = -w / 2 + (px0 + px1) / 2 * w, by = -h / 2 + (py0 + py1) / 2 * h, bw = (px1 - px0) * w, bh = (py1 - py0) * h;
      
      const N = bigNum(comma(val), bw, bh), sc = N.base * (calm ? 1 : 0.6 + 0.4 * backOut(nv / 0.28));
      g.save(); g.globalAlpha *= sm(nv / 0.12); g.translate(bx, by); g.scale(sc, sc); g.drawImage(N.im, N.x0, N.y0, N.w, N.h);      
      g.restore();
    }
    g.restore();
    
    for (let i = 0; i < 12; i++) {
      const ang = i / 12 * TAU + 0.4 * hash(i + 2), x = cx + Math.cos(ang) * w * (0.5 + 0.1 * hash(i + 5)), y = cy + Math.sin(ang) * h * (0.6 + 0.16 * hash(i + 8));
      const q = calm ? 0.5 : 0.5 + 0.5 * Math.sin(TAU * (v / (1.6 + 0.9 * hash(i + 11)) + hash(i + 3)));
      sparkle(x, y, (7 + 9 * hash(i + 13)) * (0.35 + 0.65 * q), 0.9 * L * (0.3 + 0.7 * q));
    }
    
    const gv = v - T.get;
    if (gv > 0) {
      g.save(); g.globalAlpha *= sm(gv / 0.12); g.translate(cx, cy + h / 2 + 44); const k = calm ? 1 : backOut(gv / 0.3); g.scale(k, k);
      const qs = Math.max(0.2, PX * 1.15), M = 60, bw = 220, gi = spr('bigget|' + Math.round(qs * 100), bw * qs, 2 * M * qs, q => {      
        q.scale(qs, qs); q.translate(bw / 2, M);
        const gf = q.createLinearGradient(0, -24, 0, 24); gf.addColorStop(0, '#fffbe6'); gf.addColorStop(0.55, '#ffe27a'); gf.addColorStop(1, '#f5a623');
        label('GET!!', 0, 0, 58, gf, '#3a1206', 13);
      });
      g.drawImage(gi, -bw / 2, -M, bw, 2 * M); g.restore();
    }
  }

  
  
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
    if (!SPR.has('bign|' + key)) { BIGN.delete(key); return bigNum(txt, bw, bh); }      
    SPR.delete('bign|' + key); SPR.set('bign|' + key, N.im);      
    return N;
  }
  
  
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
    
    
    
    const val = r.win ? r.b : r.a, high = val >= Math.max(r.a, r.b), calm = pcCalm(), P0 = 0.25, PD = calm || !pcHtml() ? PCH.calm : PCH.dark;
    
    
    
    const big = high && th !== 'normal';
    let telop = null; if (big) img(TELOP.src).then(i => { telop = i; });      
    
    const bm = big && !calm ? bmOpen(cv) : null, wk = () => bmWake(bm), EXL = { clear: false, late: BOOM.late - BOOM.telop, rise: BOOM.rise };
    if (bm) cv.addEventListener('pointerdown', wk);
    let pc = null, RV = null, EX = false;
    let tickIdx = null;
    se(o, 'tc_se_unfold.m4a', 1, 0);
    await play(cv, o, (u, st) => {
      if (st.tap != null && r.HIT == null) { r.HIT = st.tap; r.S0 = r.HIT + 0.05; r.S1 = r.S0 + 3.5; if (!big) RV = r.S1 + 0.4; }
      if (big && RV != null && u >= RV) {                    
        const v = u - RV;
        if (bm && !bm.tried) { bm.tried = true; EX = bmGo(bm); }      
        if (pc) { pcClose(pc, EX ? 0 : 0.2); pc = null; }
        if (!EX) { drawBig(telop, v, val, calm); return { end: RV + TELOP.hold, cover: true }; }      
        
        if (bmMoving(bm)) bm.seen = true;
        if (!bm.off && ((!bm.seen && (bm.dead || v > BOOM.wait)) || v >= BOOM.len + 0.1)) { bm.off = true; bmClose(bm); }      
        EXL.clear = !bm.off;
        if (EXL.clear) bm.el.style.opacity = st.closeAt != null ? String(1 - sm((u - st.closeAt) / 0.5)) : '1';
        if (v >= BOOM.telop) drawBig(telop, v - BOOM.telop, val, false, EXL);
        else if (!EXL.clear) { g.fillStyle = '#060302'; g.fillRect(0, 0, W, H); }
        return { end: RV + BOOM.telop + TELOP.hold, cover: true };      
      }
      const app = sm(u / 0.45);
      g.save(); g.globalAlpha *= app; g.fillStyle = `rgba(16,10,6,${dim})`; g.fillRect(0, 0, W, H); g.restore();
      g.save(); g.globalAlpha *= app;
      const z = 1 + 0.03 * (1 - sm(u / 0.6)); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2);
      g.translate(OX, 0); g.scale(K, K);
      drawGlow(r, Gm, u);
      if (I.plate) { g.drawImage(I.plate, 0, 0, 1024, 1536); drawEye(r, u); }
      const ang = rtAngle(r, u);
      drawFace(r, Gm, ang, r.S1 != null ? sm((u - r.S1 - 0.1) / 0.4) : 0);
      const P = Gm.parts.ptr, pk = PTR_K[th] || 1; if (I.ptr) g.drawImage(I.ptr, P.x + P.w / 2 - P.w * pk / 2, P.y, P.w * pk, P.h * pk);      
      drawLever(r, I, Gm, u); drawChev(r, Gm, u); drawTap(r, Gm, u);
      if (RV != null && u > RV) {                             
        const v = u - RV; g.save(); g.setTransform(PX, 0, 0, PX, 0, 0); g.globalAlpha = app * (st.closeAt != null ? 1 - sm((u - st.closeAt) / 0.5) : 1); confetti(RT_STYLE[th].conf, v, sm(v / 0.4), W, H); g.restore();
        drawGet(r, Gm, val, v / 0.45);
      }
      g.restore();
      if (big && r.S1 != null && RV == null && u >= r.S1 + P0) { pc = pcOpen(cv, false); RV = u + PD; try { if (o.onCut) o.onCut(); } catch (e) {   } }      
      return { end: RV != null ? RV + (big ? TELOP.hold : 0.8) : null };
    }, (u, st, last) => {
      if (r.HIT != null && last < r.HIT && u >= r.HIT) se(o, 'tc_se_rt_lever.m4a', 1, 0);
      if (r.S0 != null && u >= r.S0 && u <= r.S1 + 0.05) {          
        const steps = 6, a0 = Math.max(r.S0, last);
        for (let k = 1; k <= steps; k++) {
          const uu = a0 + (u - a0) * k / steps, idx = Math.floor((rtAngle(r, uu) + Math.PI / 2) / (Math.PI / 8));
          if (tickIdx != null && idx !== tickIdx) se(o, 'tc_se_rt_tick.m4a', 0.9, Math.max(0, uu - u + 1 / 30));
          tickIdx = idx;
        }
      }
      if (r.S1 != null && last < r.S1 + 0.02 && u >= r.S1 + 0.02) se(o, 'tc_se_rt_stop.m4a', 1, 0);
      if (big && r.S1 != null && last < r.S1 + P0 && u >= r.S1 + P0 && !calm) se(o, 'sfx_sdp4.m4a', PCH_GAIN, 0);    
      if (RV != null && last < RV && u >= RV) {
        if (EX) { se(o, BOOM.se, BOOM.gain, 0); se(o, 'tc_se_doon.m4a', 1, BOOM.telop); }      
        else se(o, big ? 'tc_se_doon.m4a' : high ? 'tc_se_dedeen.m4a' : 'sfx_big.m4a', big || high ? 1 : BIG_GAIN, 0);
      }      
    });
    pcClose(pc, 0); if (bm) { cv.removeEventListener('pointerdown', wk); bmClose(bm); }
  }

  
  const IW = 1086, IH = 1448, TKK = Math.max(W / IW, H / IH), TOX = (W - IW * TKK) / 2, TOY = (H - IH * TKK) / 2;
  const FALL0 = 0.35, FALL = 0.26, OPEN = 1.25, HOLD = 0.35, REVEAL = 0.95;      
  const TKPOS = { 1: [[0, 0, 0, 1.0]], 2: [[-168, -0.1, 14, 0.78], [168, 0.1, 14, 0.78]], 3: [[-248, -0.2, 50, 0.66], [0, 0, 0, 0.7], [248, 0.2, 50, 0.66]] };
  
  
  const GL_L = 1300;
  function glRays() {                                       
    return spr('glrays', 1024, 1024, (q, w) => {
      const k = w / (2 * GL_L); q.translate(w / 2, w / 2); q.scale(k, k);
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * TAU, ww = 0.06 + 0.04 * hash(i), gr = q.createRadialGradient(0, 0, 40, 0, 0, GL_L);
        gr.addColorStop(0, 'rgba(255,220,120,0.16)'); gr.addColorStop(1, 'rgba(255,200,90,0)');
        q.fillStyle = gr; q.beginPath(); q.moveTo(0, 0); q.arc(0, 0, GL_L, a - ww, a + ww); q.closePath(); q.fill();
      }
    });
  }
  function glBeam() {                                       
    return spr('glbeam', 256, 4, (q, w, h) => {
      const gb = q.createLinearGradient(0, 0, w, 0);
      gb.addColorStop(0, 'rgba(255,190,80,0)'); gb.addColorStop(0.32, 'rgba(255,210,110,0.28)'); gb.addColorStop(0.5, 'rgba(255,250,225,0.75)'); gb.addColorStop(0.68, 'rgba(255,210,110,0.28)'); gb.addColorStop(1, 'rgba(255,190,80,0)');
      q.fillStyle = gb; q.fillRect(0, 0, w, h);
    });
  }
  function glCore() {                                       
    return spr('glcore', 256, 256, (q, w) => {
      const r = w / 2, gc = q.createRadialGradient(r, r, 0, r, r, r);
      gc.addColorStop(0, 'rgba(255,248,215,0.55)'); gc.addColorStop(0.4, 'rgba(255,214,120,0.22)'); gc.addColorStop(1, 'rgba(255,190,80,0)');
      q.fillStyle = gc; q.fillRect(0, 0, w, w);
    });
  }
  function goldLight(u, k, beamW, open) {
    if (k <= 0) return;
    const cx = IW / 2, cy = 700, br = (0.86 + 0.14 * Math.sin(TAU * u / 2.4)) * k, a0 = g.globalAlpha;
    g.save(); g.globalCompositeOperation = 'lighter';
    g.globalAlpha = a0 * br; g.save(); g.translate(cx, cy); g.rotate(u * 0.05); g.drawImage(glRays(), -GL_L, -GL_L, GL_L * 2, GL_L * 2); g.restore();
    const bw = beamW; g.drawImage(glBeam(), cx - bw * 2.2, 180 - open * 300, bw * 4.4, 1100 + open * 600);
    const R = 420 + 600 * open; g.drawImage(glCore(), cx - R, cy - R, R * 2, R * 2);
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
    for (let i = 0; i < 44; i++) {
      const s = i % 2 ? 1 : -1, base = i < 26 ? 1185 : IH - 10;
      const x0 = IW / 2 + s * (20 + hash(i) * (i < 26 ? 470 : 560)), vx = s * (90 + 280 * hash(i + 4)), up = 80 + 220 * hash(i + 8);
      const e = 1 - Math.pow(1 - Math.min(1, v / 1.8), 3.0), x = x0 + vx * e, y = base - up * e - 18 * hash(i + 6);
      const rr = (55 + 90 * hash(i + 2)) * (0.4 + 1.1 * e), a = 0.78 * Math.min(1, v / 0.06) * (1 - sm((v - 0.5) / 1.6));
      const c = i % 3 === 0 ? '168,132,88' : i % 3 === 1 ? '140,104,64' : '196,166,122';
      if (a <= 0.002) continue;
      const da = g.globalAlpha; g.globalAlpha = da * a; g.drawImage(glowDot(c, [[0, 1], [0.55, 0.55], [1, 0]]), x - rr, y - rr, rr * 2, rr * 2); g.globalAlpha = da;      
    }
    for (let i = 0; i < 18; i++) {
      const s = i % 2 ? 1 : -1, x = IW / 2 + s * (80 + hash(i + 30) * 420) + s * (120 + 200 * hash(i + 31)) * Math.min(1, v / 0.9), y = 1190 - (260 * hash(i + 32)) * Math.min(1, v / 0.9) + 520 * Math.pow(Math.min(1, v / 0.9), 2);
      const a = 1 - sm((v - 0.6) / 0.4); if (a <= 0) continue;
      g.save(); g.globalAlpha *= a * 0.85; g.translate(x, y); g.rotate(v * 6 + i); poly([[-7, -5], [6, -6], [8, 4], [-5, 6]], i % 2 ? '#8a6a44' : '#b08a5c'); g.restore();
    }
    g.restore();
  }
  
  const tkQ = sc => Math.max(0.2, TKK * PX * (sc || 1.15));      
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
  const TBACKS = new Map();      
  
  function coinStamp(x, w, h) {
    const r = h * 0.36, cx = w / 2 - r * 0.62, cy = h / 2 - r * 0.42;
    g.save(); g.translate(cx, cy); g.rotate(-0.18);
    g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = x === 5 ? '#c8102e' : '#1f6fd1'; g.fill();
    g.lineWidth = r * 0.12; g.strokeStyle = '#ffe08a'; g.stroke();
    g.beginPath(); g.arc(0, 0, r * 0.8, 0, TAU); g.lineWidth = r * 0.05; g.strokeStyle = 'rgba(255,236,170,0.85)'; g.stroke();
    g.restore();
    label('×' + x, cx, cy + r * 0.05, r * 1.05, '#fff6d8', '#5a0f0f', r * 0.16);
  }
  function tkBack(im) {                                  
    let TBACK = TBACKS.get(im);
    if (!TBACK) { TBACK = document.createElement('canvas'); TBACKS.set(im, TBACK); TBACK.width = im.naturalWidth; TBACK.height = im.naturalHeight; const q = TBACK.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(214,150,40,0.92)'; q.fillRect(0, 0, TBACK.width, TBACK.height); }
    return TBACK;
  }
  function ticketFront(im, coin) {                        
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
  function tagArt(n, coin) {                              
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
    if (coin) { label('バトルコイン増幅チケット', 0, -40, 58, '#f3b631', '#5b3412', 13); label(`×${coin} GET！`, 0, 56, 74, '#fffaf0', '#5b3412', 14); }      
    else { label(`チケット ×${n}`, 0, -40, 84, '#f3b631', '#5b3412', 16); label('GET！', 0, 56, 70, '#fffaf0', '#5b3412', 14); }
  }
  function sparkle(x, y, r, a) {
    if (a <= 0 || r <= 0) return;
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= a; g.translate(x, y);
    const k = 0.22; poly([[0, -r], [r * k, -r * k], [r, 0], [r * k, r * k], [0, r], [-r * k, r * k], [-r, 0], [-r * k, -r * k]], 'rgba(255,240,190,0.9)');
    g.restore();
  }
  async function ticket(cv, o) {
    
    
    
    let pc = null;
    if (o.puchun) { pc = pcOpen(cv, true); if (!pc.calm) se(o, 'sfx_sdp4.m4a', PCH_GAIN, 0); }
    
    const coin = +o.coin === 5 || +o.coin === 2 ? +o.coin : 0;
    const [closed, open_, tk] = await Promise.all([img('tk_door_closed.webp'), img('tk_door_open.webp'), img(coin ? 'tk_coin.webp' : 'tk_ticket.webp')]);
    const n = coin ? 1 : Math.max(1, Math.min(3, o.n | 0)), pos = TKPOS[n], dim = (DIMR[o.bg] != null ? DIMR[o.bg] : 0.4) + 0.08;
    const T = { tap: null, get0: null };
    
    try { PX = cv.width / W; glRays(); glBeam(); glCore(); glowDot('255,240,190', [[0, 1], [1, 0]], '255,200,90'); ['168,132,88', '140,104,64', '196,166,122'].forEach(c => glowDot(c, [[0, 1], [0.55, 0.55], [1, 0]])); tkTapArt(); if (tk) { ticketFront(tk, coin); tkBack(tk); } tagArt(n, coin); } catch (e) {   }
    if (pc) await until(pc.t0 + pc.dark * 1000);
    const F0 = pc ? 0.03 : FALL0, LD = F0 + FALL, TS = LD + 0.7;      
    try {
    await play(cv, Object.assign({ tapMin: TS }, o), (u, st) => {
      if (pc && u > LD + 0.34) { pcClose(pc, 0); pc = null; }
      if (st.tap != null && T.tap == null) T.tap = Math.max(st.tap, TS);
      const uo = T.tap != null ? u - T.tap : -1, get0 = T.tap != null ? T.tap + OPEN + HOLD + 0.55 : null;
      g.fillStyle = `rgba(18,10,4,${dim * sm(u / 0.45)})`; g.fillRect(0, 0, W, H);
      const p = clamp((u - F0) / FALL, 0, 1), q = (u - LD) / 0.3;
      const yOff = u < LD ? -H * (1 - p * p) : -10 * Math.sin(Math.PI * clamp(q, 0, 1)) * (1 - clamp(q, 0, 1));
      const zoom = uo > 0 ? (uo < OPEN + HOLD ? 1 + 0.08 * smoother(uo / (OPEN + HOLD)) : 1 + 0.08 * (1 - smoother((uo - OPEN - HOLD) / REVEAL))) : 1;
      const opened = uo >= OPEN + HOLD * 0.5;
      if (u >= F0) {
        g.save(); g.translate(W / 2, H / 2 + yOff); g.scale(zoom, zoom); g.translate(-W / 2, -H / 2);
        const im = opened ? open_ : closed; if (im) g.drawImage(im, TOX, TOY, IW * TKK, IH * TKK);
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
      const wh = uo < 0 ? 0 : uo < OPEN ? Math.pow(smoother(uo / OPEN), 1.6) : uo < OPEN + HOLD ? 1 : 1 - smoother((uo - OPEN - HOLD) / REVEAL);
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
      return { end: get0 != null ? get0 + 0.75 + 0.28 * (pos.length - 1) + 0.6 : null, cover: !!pc || u >= LD + 0.3 };      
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
    } finally { pcClose(pc, 0); }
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
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  const ZN = { ready: 1.3, cyc: 1.5, buf: 0.3, r0: 0.16, cnt: [0.5, 0.55], fail: 1.9, maxEnd: 1.75, auto: 20, hold: 1.0, close: 3.2, artW: 338, artY: 300, totalY: 136, lampY: 205, msgY: 262, spin: 0.22 };
  const ZFB = { w: 1066, h: 726, push: 51, parts: { back: { x: 4, y: 154, w: 1058, h: 568 }, ball: { x: 393, y: 145, w: 280, h: 247 }, arrow: { x: 423, y: 4, w: 221, h: 116 } }, ball: [532.6, 269.2, 137.5] };      
  const ZHUE = i => (i * 30 + 350) % 360;      
  const ZCONF = ['#ff5a5a', '#ffb23c', '#ffe34d', '#58d86a', '#4db8ff', '#b06cff', '#fff4cf'];
  let ZIM = null, ZOFF = null;         
  async function znLoad(noImg) {
    if (noImg) return { G: ZFB, I: {} };
    if (!ZIM) {
      let G = null; try { G = await fetch(AP('tc_zn_geom.json')).then(r => (r.ok ? r.json() : null)); } catch (e) { G = null; }
      const I = {}; await Promise.all(['back', 'ball', 'arrow'].map(async k => { I[k] = await img(`tc_zn_${k}.webp`); }));
      ZIM = G && G.parts && I.back && I.ball && I.arrow ? { G, I } : { G: ZFB, I: {} };
    }
    return ZIM;
  }
  const znNeed = Z => (Z.n < Z.max ? Z.n + 1 : Z.n);      
  const znEnd = (Z, taps) => { const m = znNeed(Z); return m > 0 && taps.length >= m ? taps[m - 1] + (Z.n < Z.max ? ZN.fail : ZN.maxEnd) : null; };      
  
  function znArt(G, I, pk, bob, drop) {
    const P = G.parts, dy = pk * G.push, [bx, by, br] = G.ball;
    if (I.back) g.drawImage(I.back, P.back.x, P.back.y, P.back.w, P.back.h);
    else {                               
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
  
  function znCore() {
    return spr('zncore', 256, 256, (q, w) => {
      const m = w / 2, rg = q.createRadialGradient(m, m, 0, m, m, m);
      rg.addColorStop(0, 'rgba(255,250,235,0.5)'); rg.addColorStop(0.45, 'rgba(255,222,165,0.2)'); rg.addColorStop(1, 'rgba(255,200,120,0)'); q.fillStyle = rg; q.fillRect(0, 0, w, w);
    });
  }
  function znRays() {                                     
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
    
    const R0 = 150 + 60 * k, a0 = g.globalAlpha;
    g.globalAlpha = a0 * k; g.drawImage(znCore(), cx - R0, cy - R0, R0 * 2, R0 * 2);
    if (!calm) {
      const rot = 0.3 + ZN.spin * v, R = 130 + 520 * easeOut(v / 0.5);
      g.save(); g.translate(cx, cy); g.rotate(rot); g.drawImage(znRays(), -R, -R, R * 2, R * 2); g.restore();
      g.globalAlpha = a0;
      const q = v / 0.9;
      if (q < 1) {                       
        const rr = 46 + 250 * easeOut(q), ka = 0.65 * (1 - q) * Math.min(1, k * 3); g.lineWidth = 9 * (1 - 0.5 * q);
        for (let i = 0; i < 12; i++) { g.strokeStyle = `hsla(${ZHUE(i)},100%,66%,${ka})`; g.beginPath(); g.arc(cx, cy, rr, i * TAU / 12, (i + 1) * TAU / 12 + 0.012); g.stroke(); }
      }
      g.restore(); g.save();
      for (let i = 0; i < 14; i++) {     
        const a = hash(i + 3) * TAU, d = 62 + 200 * hash(i + 11) * easeOut(v / 0.8), tw = Math.sin(Math.PI * clamp((v - 0.1 - 0.5 * hash(i + 5)) / 0.6, 0, 1));
        sparkle(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8 - 18 * v, 8 + 8 * hash(i + 7), tw * Math.min(1, k * 2));
      }
    }
    g.restore();
  }
  
  function znCard(Z, w, calm, total) {
    const k = sm(w / 0.3), mx = Z.n >= Z.max, cx = W / 2, cy = 226, pw = 336, ph = mx ? 206 : 190, sc = calm ? 1 : backOut(clamp(w / 0.34, 0, 1));
    if (mx) {      
      const L = sm(w / 0.5), mi = spr('znmax', 512, 512, (q, w2) => { const m = w2 / 2, k = w2 / 600, rg = q.createRadialGradient(m, m, 10 * k, m, m, 300 * k); rg.addColorStop(0, 'rgba(255,236,170,0.34)'); rg.addColorStop(1, 'rgba(255,200,90,0)'); q.fillStyle = rg; q.fillRect(0, 0, w2, w2); });
      if (L > 0.001) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= L; g.drawImage(mi, cx - 300, cy - 300, 600, 600); g.restore(); }
    }
    if (!calm) { g.save(); g.globalAlpha *= k; confetti(ZCONF, w, sm(w / 0.4), W, H); g.restore(); }
    g.save(); g.globalAlpha *= k; g.translate(cx, cy); g.scale(sc, sc);
    poly([[-pw / 2 + 7, -ph / 2 + 10], [pw / 2 + 7, -ph / 2 + 10], [pw / 2 + 7, ph / 2 + 10], [-pw / 2 + 7, ph / 2 + 10]], 'rgba(0,0,0,0.35)');
    poly([[-pw / 2, -ph / 2], [pw / 2, -ph / 2], [pw / 2, ph / 2], [-pw / 2, ph / 2]], '#f3c95e');
    poly([[-pw / 2 + 6, -ph / 2 + 6], [pw / 2 - 6, -ph / 2 + 6], [pw / 2 - 6, 0], [-pw / 2 + 6, 0]], '#3b2a6e'); poly([[-pw / 2 + 6, 0], [pw / 2 - 6, 0], [pw / 2 - 6, ph / 2 - 6], [-pw / 2 + 6, ph / 2 - 6]], '#2c1f57');
    for (let i = 0; i < 12; i++) { const x = -pw / 2 + 6 + (pw - 12) * i / 12; g.fillStyle = `hsl(${ZHUE(i)},95%,62%)`; g.fillRect(x, -ph / 2 + 6, (pw - 12) / 12 + 0.5, 6); }      
    labelS(mx ? 'MAX達成！！' : 'ポイント特化ゾーン', 0, -ph / 2 + 38, mx ? 30 : 22, mx ? '#ffe34d' : '#f6e7ff', '#1a0f3a', 7);
    g.font = `900 64px ${SERIF}`; const tx = comma(total) + 'P', tw = g.measureText(tx).width, fs = Math.min(64, 64 * (pw - 44) / tw);
    labelS(tx, 0, mx ? 6 : 0, fs, '#ffd65c', '#3a1a08', 12, SERIF);
    labelS('GET！！！', 0, ph / 2 - 32, 28, '#fff6e2', '#3a1a08', 9);
    g.restore();
    if (w > ZN.hold) { g.save(); g.globalAlpha *= sm((w - ZN.hold) / 0.3) * (0.7 + 0.3 * Math.sin(TAU * 0.5 * (w - ZN.hold))); labelS('タップで閉じる', W / 2, H - 34, 15, '#fff6e2', 'rgba(20,10,40,0.8)', 5); g.restore(); }
  }
  
  function znDraw(A, Z, taps, u, calm, dim) {
    taps = taps.filter(p => p <= u);                                     
    const G = A.G, I = A.I, need = znNeed(Z), E = znEnd(Z, taps), np = Math.min(taps.length, need);
    const li = np - 1, lv = li >= 0 ? u - taps[li] : -1, lok = li >= 0 && li < Z.n, failed = li >= 0 && !lok;      
    const app = sm(u / 0.45), rd = np === 0 ? ZN.ready : taps[np - 1] + ZN.cyc, waiting = np < need && u >= rd;
    const rv = lv >= 0 ? lv - ZN.r0 : -1;                                
    const drop = failed && rv >= 0 ? sm(rv / 0.8) : 0;                   
    const cw = E != null ? u - E : -1, card = cw >= 0 ? sm(cw / 0.3) : 0, top = app * (1 - card);
    g.save(); g.globalAlpha *= app; g.fillStyle = `rgba(12,7,24,${Math.min(0.93, Math.max(dim, 0.8) + 0.07 * drop + 0.06 * card)})`; g.fillRect(0, 0, W, H); g.restore();      
    const s = ZN.artW / G.w, ax = (W - ZN.artW) / 2, ay = ZN.artY, bx = ax + G.ball[0] * s, by = ay + G.ball[1] * s;
    const rk = lok && rv >= 0 ? sm(rv / 0.3) * (1 - sm((rv - 0.8) / 0.6)) : 0;
    g.save(); g.globalAlpha *= app; znRainbow(bx, by, rk, rv, calm); g.restore();
    
    const ia = sm((u - 0.2) / 0.3), iz = calm ? 1 : backOut(clamp((u - 0.2) / 0.5, 0, 1));
    const pk = lv < 0 ? 0 : lv < 0.09 ? sm(lv / 0.09) : lok ? 1 - sm((lv - 0.55) / 0.3) : 1;
    if (ia > 0.003) {
      if (waiting || (np === 0 && u > 0.8)) {                            
        const hb = 0.5 + 0.5 * Math.sin(TAU * (u - rd) / 1.4 - 1.2), R = G.ball[2] * s * (1.5 + 0.2 * hb), A = (0.26 + 0.16 * hb) * app * (waiting ? sm((u - rd) / 0.3) : sm((u - 0.8) / 0.4));
        if (A > 0.002) {      
          const hi = spr('znhalo', 256, 256, (q, w) => { const m = w / 2, gr = q.createRadialGradient(m, m, m * 0.375, m, m, m); gr.addColorStop(0, 'rgba(255,214,120,1)'); gr.addColorStop(1, 'rgba(255,200,90,0)'); q.fillStyle = gr; q.fillRect(0, 0, w, w); });
          g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= A; g.drawImage(hi, bx - R, by - R, R * 2, R * 2); g.restore();
        }
      }
      
      const pt = 26, ow = Math.ceil(ZN.artW * PX), oh = Math.ceil((G.h + pt) * s * PX), g0 = g;
      if (!ZOFF) ZOFF = document.createElement('canvas'); if (ZOFF.width !== ow || ZOFF.height !== oh) { ZOFF.width = ow; ZOFF.height = oh; }
      const og = ZOFF.getContext('2d'); og.setTransform(1, 0, 0, 1, 0, 0); og.globalAlpha = 1; og.globalCompositeOperation = 'source-over'; og.clearRect(0, 0, ow, oh); og.setTransform(s * PX, 0, 0, s * PX, 0, pt * s * PX);
      g = og; try { znArt(G, I, pk, waiting ? Math.sin(TAU * 1.1 * (u - rd)) : 0, drop); } finally { g = g0; }
      if (drop > 0) { og.setTransform(1, 0, 0, 1, 0, 0); og.globalCompositeOperation = 'source-atop'; og.fillStyle = `rgba(14,10,38,${0.55 * drop})`; og.fillRect(0, 0, ow, oh); }
      g.save(); g.globalAlpha *= app * ia * (1 - 0.3 * card);
      const fy = ay + G.h * s; g.translate(W / 2, fy); g.scale(iz, iz); g.translate(-W / 2, -fy);
      g.drawImage(ZOFF, ax, ay - pt * s, ZN.artW, (G.h + pt) * s);
      g.restore();
      if (lv >= 0 && lv < 0.32) { const q = lv / 0.32; g.save(); g.globalAlpha *= app * (1 - q); g.strokeStyle = 'rgba(255,246,220,0.9)'; g.lineWidth = 3; g.beginPath(); g.arc(bx, by + pk * G.push * s, G.ball[2] * s * (0.9 + 0.5 * easeOut(q)), 0, TAU); g.stroke(); g.restore(); }      
      if (failed && rv >= 0 && !calm) for (let i = 0; i < 9; i++) {      
        const q = clamp((rv - 0.06 * i) / 0.9, 0, 1); if (q <= 0 || q >= 1) continue;
        g.save(); g.globalAlpha *= app * 0.7 * (1 - q); g.fillStyle = '#9fb4e8'; g.beginPath(); g.arc(bx + (hash(i + 21) - 0.5) * 120, by - 20 + 150 * q * q + 30 * hash(i + 31), 3.2 * (1 - 0.5 * q), 0, TAU); g.fill(); g.restore();
      }
    }
    
    if (top > 0.003) {
      g.save(); g.globalAlpha *= top;
      const tk = sm((u - 0.1) / 0.35), ts = calm ? 1 : backOut(clamp((u - 0.1) / 0.4, 0, 1));
      g.save(); g.globalAlpha *= tk; g.translate(W / 2, 46); g.scale(ts, ts);
      labelS('ポイント特化ゾーン', 0, 0, 29, '#ffe9a8', '#3a1408', 9);
      g.restore();
      g.save(); g.globalAlpha *= sm((u - 0.35) / 0.3);
      labelS(`上乗せ ＋${comma(Z.add)}P（${Math.round(Z.rate * 100)}%）・MAX ${comma(Z.start + Z.add * Z.max)}P`, W / 2, 78, 12.5, '#f6e7ff', 'rgba(20,10,40,0.85)', 4);
      let tot = Z.start, bump = 1;
      
      for (let i = 0; i < np && i < Z.n; i++) { const v = u - taps[i] - ZN.r0 - ZN.cnt[0], c = i < np - 1 ? 1 : calm ? (v >= 0 ? 1 : 0) : sm(v / ZN.cnt[1]); tot += Z.add * c; if (!calm && i === np - 1 && v > 0 && v < 0.7) bump = 1 + 0.14 * Math.sin(Math.PI * v / 0.7); }
      g.save(); g.translate(W / 2, ZN.totalY); g.scale(bump, bump);
      g.font = `900 62px ${SERIF}`; const tx = comma(tot) + 'P', fs = Math.min(62, 62 * 330 / g.measureText(tx).width);
      labelS(tx, 0, 0, fs, drop > 0 ? `rgb(${Math.round(255 - 60 * drop)},${Math.round(214 - 40 * drop)},${Math.round(92 + 60 * drop)})` : '#ffd65c', '#3a1a08', 12, SERIF);
      g.restore();
      for (let i = 0; i < Z.max; i++) {                                  
        const x = W / 2 + (i - (Z.max - 1) / 2) * 27, v = i < np && i < Z.n ? u - taps[i] - ZN.r0 - ZN.cnt[0] : -1, on = v >= 0, pp = on && v < 0.4 ? 1 + 0.5 * Math.sin(Math.PI * v / 0.4) : 1;
        g.fillStyle = 'rgba(20,10,40,0.7)'; g.beginPath(); g.arc(x, ZN.lampY, 10.5, 0, TAU); g.fill();
        g.fillStyle = on ? `hsl(${ZHUE(i)},95%,${62 - 14 * drop}%)` : '#4a3f66'; g.beginPath(); g.arc(x, ZN.lampY, 8 * pp, 0, TAU); g.fill();
        if (on) { g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.arc(x - 2.4, ZN.lampY - 2.6, 2.4, 0, TAU); g.fill(); }
      }
      const cnt = Math.min(np, Z.n) - (lok && rv < ZN.cnt[0] ? 1 : 0);
      labelS(`上乗せ ${Math.max(0, cnt)}／${Z.max}回`, W / 2, ZN.lampY + 24, 12.5, '#f6e7ff', 'rgba(20,10,40,0.85)', 4);
      g.restore();
      
      if (lok && rv >= 0.36 && rv < 1.3) { const q = rv - 0.36, a = sm(q / 0.12) * (1 - sm((q - 0.7) / 0.24)), z = calm ? 1 : backOut(clamp(q / 0.26, 0, 1)); g.save(); g.globalAlpha *= a; g.translate(W / 2, ZN.msgY - 6 * easeOut(q / 0.9)); g.scale(z, z); labelS(`＋${comma(Z.add)}P上乗せ！`, 0, 0, 31, '#fff2b8', '#b0281e', 9); g.restore(); }
      else if (failed && rv >= 0.3) { g.save(); g.globalAlpha *= sm((rv - 0.3) / 0.3); labelS('上乗せならず…', W / 2, ZN.msgY, 25, '#c9d2ee', 'rgba(20,10,40,0.9)', 7); g.restore(); }
      else if (waiting) { g.save(); g.globalAlpha *= sm((u - rd) / 0.25); labelS(np === 0 ? 'レバーを押して上乗せ！' : np >= Z.max - 1 ? 'あと1回でMAX！' : '続けて押しこめ！', W / 2, ZN.msgY, 21, '#fff6e2', 'rgba(20,10,40,0.9)', 7); g.restore(); }
      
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
        if (nx < need) { if (u >= rd && ((tapAt != null && tapAt >= rd - ZN.buf) || u >= rd + ZN.auto)) { taps.push(u); tapAt = null; } }      
        else if (E != null && closeAt == null && ((tapAt != null && tapAt > E + ZN.hold) || u > E + ZN.hold + ZN.close)) closeAt = u;
        if (tapAt != null && u - tapAt > ZN.buf) tapAt = null;
        PX = cv.width / W; g = q; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(PX, 0, 0, PX, 0, 0);
        g.globalAlpha = closeAt != null ? 1 - sm((u - closeAt) / 0.5) : 1; znDraw(A, Z, taps, u, calm, dim); g.globalAlpha = 1;
        taps.forEach((p, i) => {                                         
          if (last < p && u >= p) se(o, 'tc_se_rt_lever.m4a', 0.9, 0);
          if (last < p + ZN.r0 && u >= p + ZN.r0) se(o, i < Z.n ? 'tc_se_zn_up.m4a' : 'tc_se_zn_down.m4a', 1, 0);
        });
        if (E != null && last < E && u >= E) se(o, Z.n >= Z.max ? 'tc_se_doon.m4a' : 'sfx_big.m4a', Z.n >= Z.max ? 1 : BIG_GAIN, 0);      
        last = u;
        if (closeAt != null && u > closeAt + 0.52) { cv.removeEventListener('pointerdown', onTap); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); cv.classList.remove('on'); done(); return; }
        requestAnimationFrame(fr);
      };
      requestAnimationFrame(fr);
    });
    return { taps: taps.slice(), total: Z.start + Z.add * Z.n };
  }
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  const GK = { film: 'tc_gk_film2.mp4', end: 'tc_gk_end2.webp', sePc: 'tc_se_gk_pchun3.m4a', seHv: 'tc_se_gk_heaven.m4a', seTd: 'tc_se_gk_tedeen.m4a', v: 40000,
    line: 0.243, dim: 0.043, dark: 1.67, darkNo: 0.3, calm: 0.4, fade: 0.12, len: 2.4, text: 59 / 30, land: 0.17, wait: 1.0, stall: 0.8, still: 0.6, hold: 0.5 };
  
  const GKL = [[0, 48, 81, 1, 50], [0.043, 28, 55, 0.98, 33], [0.077, 11, 31, 0.83, 22], [0.110, 9, 26, 0.66, 18], [0.143, 9, 24, 0.56, 15], [0.177, 9, 18, 0.38, 11], [0.210, 9, 14, 0.16, 6], [0.243, 9, 12, 0, 3]];
  function gkAt(u) {                    
    if (!(u >= 0) || u >= GK.line) return null;
    let i = 0; while (i + 2 < GKL.length && u >= GKL[i + 1][0]) i++;
    const a = GKL[i], b = GKL[i + 1], q = clamp((u - a[0]) / (b[0] - a[0]), 0, 1);
    return [1, 2, 3, 4].map(j => a[j] + (b[j] - a[j]) * q);
  }
  
  
  function gkLine(q, cx, cy, hw, u) {
    const L = gkAt(u); if (!L) return 0;
    const k = hw * 2 / 582, I = L[2], ht = Math.max(1.5, L[1] * k * 0.58), a = clamp(L[0] / (L[1] * 1.16), 0.05, 0.9) / 2, r = Math.max(1, L[3] * k);
    q.save(); q.globalCompositeOperation = 'lighter';
    let gr = q.createLinearGradient(0, cy - ht, 0, cy + ht);      
    gr.addColorStop(0, 'rgba(255,24,16,0)'); gr.addColorStop(0.5 - a, `rgba(255,44,24,${0.55 * I})`); gr.addColorStop(0.5 - a * 0.5, `rgba(255,176,48,${0.9 * I})`); gr.addColorStop(0.5, `rgba(255,246,206,${I})`);
    gr.addColorStop(0.5 + a * 0.5, `rgba(255,176,48,${0.9 * I})`); gr.addColorStop(0.5 + a, `rgba(255,44,24,${0.55 * I})`); gr.addColorStop(1, 'rgba(255,24,16,0)');
    q.fillStyle = gr; q.fillRect(cx - hw, cy - ht, hw * 2, ht * 2);
    const F = Math.min(1, I * 1.6);      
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
  function gkOpen(cv) {                 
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
  function gkWake(gk) {                 
    if (!gk || gk.woke || gk.dead) return; gk.woke = true;
    try { const q = gk.v.play(); if (q && q.catch) q.catch(() => {}); gk.v.pause(); } catch (e) {   }
  }
  function gkGo(gk) {                   
    if (!gk || gk.dead || gk.gone) return false;
    try { gk.v.currentTime = 0; } catch (e) {   }
    let q = null; try { q = gk.v.play(); } catch (e) { gk.dead = true; return false; }
    if (q && q.catch) q.catch(() => { gk.dead = true; });
    return true;
  }
  function gkClose(gk) {
    if (!gk || gk.gone) return; gk.gone = true;
    try { gk.v.pause(); gk.v.removeAttribute('src'); gk.v.load(); } catch (e) {   }
    gk.el.remove();
  }
  function gkWord(txt, x, y, size) {     
    g.font = `900 ${size}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(96,16,0,0.5)'; g.lineWidth = size * 0.34; g.strokeText(txt, x, y + size * 0.06);
    g.strokeStyle = '#fffdf2'; g.lineWidth = size * 0.27; g.strokeText(txt, x, y);
    g.strokeStyle = '#9a0f0c'; g.lineWidth = size * 0.155; g.strokeText(txt, x, y);
    const gf = g.createLinearGradient(0, y - size * 0.46, 0, y + size * 0.46); gf.addColorStop(0, '#fffbe2'); gf.addColorStop(0.5, '#ffe060'); gf.addColorStop(1, '#ffa51a');
    g.fillStyle = gf; g.fillText(txt, x, y);
  }
  function gkWordsArt(txt) {             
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
  function gkTelop(v, val, calm) {       
    if (v < 0) return;
    const cx = W / 2, cy = 512, T = GK.land;
    let s, a;
    if (calm) { s = 1; a = sm(v / 0.4); }
    else if (v < T) { const q = v / T, r = 1 - q; s = 1 + 0.6 * r * r * r; a = sm((q - 0.15) / 0.75); }      
    else { const q = clamp((v - T) / 0.26, 0, 1); s = 1 + 0.03 * Math.sin(Math.PI * q) * (1 - q); a = 1; }      
    const L = calm ? sm(v / 0.6) : sm((v - T * 0.6) / 0.35);      
    if (L > 0.001) {      
      const gi = spr('gkglow', 512, 512, (q, w) => { const m = w / 2, k = w / 600, gl = q.createRadialGradient(m, m, 10 * k, m, m, 300 * k);
        gl.addColorStop(0, 'rgba(255,246,210,0.5)'); gl.addColorStop(0.5, 'rgba(255,214,120,0.22)'); gl.addColorStop(1, 'rgba(255,190,80,0)'); q.fillStyle = gl; q.fillRect(0, 0, w, w); });
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= L; g.drawImage(gi, cx - 300, cy - 300, 600, 600); g.restore();
    }
    if (!calm) {
      confetti(GKCONF, Math.max(0, v - T), sm((v - T) / 0.5), W, H);      
      const q = (v - T) / 0.6; if (q > 0 && q < 1) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,240,180,${0.5 * (1 - q)})`; g.lineWidth = 8 - 6 * q;
        g.beginPath(); g.ellipse(cx, cy, 150 + 240 * easeOut(q), 90 + 150 * easeOut(q), 0, 0, TAU); g.stroke(); g.restore(); }      
    }
    const [wi, ox, oy, iw, ih] = gkWordsArt(String(Math.round(val)) + 'P');      
    g.save(); g.globalAlpha *= a; g.translate(cx, cy); g.scale(s, s); g.drawImage(wi, -ox, -oy, iw, ih);
    g.restore();
    for (let i = 0; i < 10; i++) {       
      const ang = i / 10 * TAU + 0.5 * hash(i + 21), x = cx + Math.cos(ang) * (170 + 22 * hash(i + 25)), y = cy + Math.sin(ang) * (84 + 16 * hash(i + 28));
      const q = calm ? 0.5 : 0.5 + 0.5 * Math.sin(TAU * (v / (1.6 + 0.9 * hash(i + 31)) + hash(i + 23)));
      sparkle(x, y, (8 + 10 * hash(i + 33)) * (0.35 + 0.65 * q), 0.9 * L * (0.3 + 0.7 * q));
    }
  }
  
  function gkFrame(cv, part, v, calm) {
    PX = cv.width / W; g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height); g.setTransform(PX, 0, 0, PX, 0, 0);
    if (part === 'pc') { g.fillStyle = `rgba(0,0,0,${v < GK.dim ? 0.45 : 1})`; g.fillRect(0, 0, W, H); gkLine(g, W / 2, H / 2, W / 2, v); }
    else gkTelop(v, GK.v, !!calm);
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  async function geki(cv, o) {
    o = o || {};
    const calm = pcCalm(), pcOn = !!o.puchun && !calm, val = +o.v > 0 ? +o.v : GK.v, gk = gkOpen(cv);
    const T0 = pcOn ? GK.dark : calm ? GK.calm : GK.darkNo, FD = calm ? 0.4 : GK.fade;      
    if (pcOn) se(o, GK.sePc, 1, 0);
    if (!calm) gkWake(gk);      
    let hv = null, mode = null, textAt = null, hvSe = false, mv = null;      
    const R = { calm, puchun: pcOn, mode: null, hv: null, mv: null, textAt: null };      
    GKS = R;
    try {
      await play(cv, Object.assign({}, o, { tapMin: 1e9 }), (u, st) => {
        
        let black = pcOn ? (u < GK.dim ? 0.45 : 1) : sm(u / (T0 * 0.8));
        if (hv != null) black *= 1 - sm((u - hv) / FD);
        if (black > 0.003) { g.fillStyle = `rgba(0,0,0,${black})`; g.fillRect(0, 0, W, H); }
        if (pcOn) gkLine(g, W / 2, H / 2, W / 2, u);
        
        if (hv == null && u >= T0) {
          hv = u; R.hv = u;
          if (!calm && gkGo(gk)) mode = 'film'; else { mode = 'still'; gk.im.style.opacity = '1'; }
          gk.el.style.opacity = '1';
        }
        if (mode === 'film' && !hvSe && gk.v.currentTime > 0) { hvSe = true; se(o, GK.seHv, 1, 0); }      
        if (mode === 'film' && mv == null && gk.v.currentTime > 0.02) { mv = u; R.mv = u; }
        if (mode === 'film' && mv == null && (gk.dead || u > hv + GK.wait)) { mode = 'still'; gk.im.style.opacity = '1'; }      
        if (mode === 'film' && mv != null && textAt == null && u > mv + GK.text + GK.stall) { mode = 'still'; gk.im.style.opacity = '1'; }      
        if (mode === 'film' && gk.v.ended && gk.imOk) gk.im.style.opacity = '1';      
        R.mode = mode;
        
        if (textAt == null && hv != null && (mode === 'film' ? (gk.v.currentTime >= GK.text - 0.02 || gk.v.ended) : u >= hv + (calm ? 0.5 : GK.still))) { textAt = u; R.textAt = u; se(o, GK.seTd, 1, 0); }
        if (textAt != null) gkTelop(u - textAt, val, calm);
        if (st.closeAt != null) gk.el.style.opacity = String(Math.max(0, 1 - sm((u - st.closeAt) / 0.5)));      
        return { end: textAt != null ? textAt + GK.land + GK.hold : null, cover: black >= 0.999 || hv != null };      
      });
    } finally { gkClose(gk); }
    return val;
  }
  let GKS = null;
  function preload(th) { rtLoad(th || 'normal'); ['tk_door_closed.webp', 'tk_door_open.webp', 'tk_ticket.webp', 'tk_coin.webp', TELOP.src].forEach(img); }
  
  function warm(z) {
    if (!z) return;
    try {
      if (z.k === 'rt') { rtLoad(z.tier || 'normal'); if (z.tier && z.tier !== 'normal') img(TELOP.src); }
      else if (z.k === 'tk' || z.k === 'ct') ['tk_door_closed.webp', 'tk_door_open.webp', z.k === 'ct' ? 'tk_coin.webp' : 'tk_ticket.webp'].forEach(img);
      else if (z.k === 'zn') znLoad();
    } catch (e) {   }
  }
  return { roulette, ticket, zone, zoneFrame, puchun, preload, warm, covers: () => COVER, _spr: SPR, PCH, TELOP, BOOM, bigFrame, ZN, geki, GK, GKL, gkLine, gkFrame, get gkState() { return GKS; }, zoneInfo: (o, taps) => { const Z = znZ(o); return { need: znNeed(Z), end: znEnd(Z, taps || []), total: Z.start + Z.add * Z.n }; } };
})();


    return TCFX;
  }
  var raf0 = window.requestAnimationFrame.bind(window), js = 0, FR = null, last = 0;
  window.requestAnimationFrame = function (f) { return raf0(function (t) { var a = performance.now(); try { f(t); } finally { js += performance.now() - a; } }); };
  function mon() { var n = performance.now(); if (FR) FR.push([n, n - last, js]); js = 0; last = n; raf0(mon); }
  function art(w, h, seed, tk) { return new Promise(function (ok) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d');
    var gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#5a3410'); gr.addColorStop(0.5, '#e0a030'); gr.addColorStop(1, '#3a2008'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (var i = 0; i < 2600; i++) { var r = Math.abs(Math.sin(i * 12.9 + seed) * 43758.5) % 1, q = Math.abs(Math.sin(i * 78.2 + seed) * 12543.1) % 1; g.fillStyle = 'hsla(' + (30 + 25 * r) + ',80%,' + (25 + 50 * q) + '%,.5)'; g.fillRect(r * w, q * h, 6 + 40 * q, 4 + 30 * r); }
    c.toBlob(function (b) { ok(URL.createObjectURL(b)); }, 'image/png'); }); }
  async function one(FX, name, R, shots) {
    var st = document.createElement('div'); st.style.cssText = 'position:fixed;left:0;top:120px;width:390px;height:614px;z-index:2147483000;background:#4a7a3a;overflow:hidden'; st.className = 'tcst';
    var cv = document.createElement('canvas'); cv.className = 'tcfx'; cv.width = 1170; cv.height = 1842; cv.style.cssText = 'position:absolute;left:0;top:0;width:390px;height:614px'; st.appendChild(cv); document.body.appendChild(st);
    var css = document.createElement('style'); css.textContent = '.tcst .tcfx{display:none}.tcst .tcfx.on{display:block}'; st.appendChild(css);
    await sleep(900); FR = []; var ev = {}, t0 = performance.now(), mo = new MutationObserver(function () { if (cv.classList.contains('on') && !ev.play) ev.play = performance.now() - t0; if (!cv.classList.contains('on') && ev.play && !ev.end) ev.end = performance.now() - t0; });
    mo.observe(cv, { attributes: true, attributeFilter: ['class'] });
    var a = performance.now(), p = FX.ticket(cv, { n: 2, bg: 'morning', puchun: true, se: function () { } }); ev.call = performance.now() - a;
    while (!ev.play) await sleep(30);
    await sleep(2300); if (shots) { post('mark-door.txt', '1'); await sleep(5000); }
    ev.tap = performance.now() - t0; cv.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
    await sleep(4300); if (shots) { post('mark-ticket.txt', '1'); } await sleep(700); ev.stop = performance.now() - t0; await p; mo.disconnect();
    var F = FR; FR = null; st.remove(); if (shots) return;
    var PH = [['プチュン', 0, ev.play], ['扉が落ちる', ev.play, ev.play + 700], ['タップ待ち', ev.play + 700, ev.tap], ['開く', ev.tap, ev.tap + 1250], ['白・もどる', ev.tap + 1250, ev.tap + 2150], ['チケット', ev.tap + 2150, ev.stop]], out = { ev: ev };
    PH.forEach(function (q) { var f = F.filter(function (x) { return x[0] - t0 >= q[1] && x[0] - t0 < q[2]; }), g = f.map(function (x) { return x[1]; }).sort(function (x, y) { return x - y; });
      out[q[0]] = [f.length, +(g.reduce(function (x, y) { return x + y; }, 0) / Math.max(1, g.length)).toFixed(1), +(g[Math.floor(g.length * 0.95)] || 0).toFixed(0), +(g[g.length - 1] || 0).toFixed(0), g.filter(function (x) { return x > 34; }).length].join(' '); });
    out.spikes = F.filter(function (x) { return x[1] > 28 && x[0] - t0 < ev.stop; }).map(function (x) { return Math.round(x[0] - t0) + ':' + Math.round(x[1]) + (x[2] > 8 ? 'j' + Math.round(x[2]) : ''); }).join(' ');
    (R[name] = R[name] || []).push(out);
  }
  async function main() {
    await new Promise(function (r) { if (document.readyState === 'complete') r(); else window.addEventListener('load', function () { r(); }); }); await sleep(3500);
    var mode = 0; try { mode = +localStorage.getItem('perfmode') || 0; localStorage.setItem('perfmode', String(mode + 1)); } catch (e) { }
    var R = { mode: mode, ua: navigator.userAgent, dpr: devicePixelRatio, w: innerWidth, h: innerHeight };
    try {
      var U = { 'tk_door_closed.webp': await art(1086, 1448, 1), 'tk_door_open.webp': await art(1086, 1448, 2), 'tk_ticket.webp': await art(860, 420, 3), 'tk_coin.webp': await art(860, 420, 4) };
      window.TC_ASSET = function (p) { return U[p] || p; };
      await new Promise(function (ok, ng) { var s = document.createElement('script'); s.src = 'tc_bundle.js'; s.onload = ok; s.onerror = ng; document.head.appendChild(s); });
      var NEW = window.TCFX, OLD = OLDFX(), k = mode % 3; last = performance.now(); raf0(mon); await sleep(1500);
      if (k === 0) { await one(OLD, '前・はじめて', R); await one(OLD, '前・2回目', R); }
      else if (k === 1) { await one(NEW, '今・はじめて（下ごしらえ なし）', R); await one(NEW, '今・2回目（下ごしらえ なし）', R); }
      else {
        var st = document.createElement('div'); st.style.cssText = 'position:fixed;left:0;top:120px;width:390px;height:614px;overflow:hidden'; st.className = 'tcst'; var cv = document.createElement('canvas'); cv.className = 'tcfx'; cv.width = 1170; cv.height = 1842; st.appendChild(cv); document.body.appendChild(st);
        await sleep(500); FR = []; var a = performance.now(); await NEW.idle(cv); R.idle = [Math.round(performance.now() - a), FR.map(function (x) { return Math.round(x[1]); }).join(' ')]; FR = null; st.remove(); await sleep(1500);
        await one(NEW, '今・はじめて', R); await one(NEW, '今・2回目', R); if (mode < 3) await one(NEW, '今', R, true);
      }
    } catch (e) { R.exception = String(e && (e.stack || e.message || e)); }
    R.errors = errs; post('report-perf.json', JSON.stringify(R, null, 1));
  }
  main();
})();
