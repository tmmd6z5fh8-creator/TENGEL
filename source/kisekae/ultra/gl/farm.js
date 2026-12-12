// ウルトラパックの 動く 壁紙「farm」（kisekae/ultra/gl_conv.py が 見本ページから 作る：手で 直さない）
(function () {
  'use strict';
  const KSGL = window.KSGL = window.KSGL || {};
  KSGL['farm'] = function (stage, base, ctl) {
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
    const easeOut = v => { v = clamp(v, 0, 1); return 1 - (1 - v) * (1 - v); };
    const backOut = v => { v = clamp(v, 0, 1); const c = 1.70158, w = v - 1; return 1 + (c + 1) * w * w * w + c * w * w; };
    const lerp = (a, b, u) => a + (b - a) * u;
    const mul32 = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const hsh = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const TAU = Math.PI * 2, DEG = Math.PI / 180;

    // ---- 場面（背景の 絵の 大きさ）と 馬の 置き場所 ----
    const SW = 1958, SH = 803;
    const PLACE = { cx: 471.8, base: 684.7, h: 467 };  // 馬の まん中・地面・高さ（12/11 13:21 の 配置の 絵に 合わせた）
    let MJ = null, HK = 1, HX0 = 0, HY0 = 0;
    const place = () => { const c = MJ.mesh.crop; HK = PLACE.h / (c[3] - c[1]); HX0 = PLACE.cx - (725 - c[0]) * HK; HY0 = PLACE.base - (1062 - c[1]) * HK; };
    const hx = x => HX0 + (x - MJ.mesh.crop[0]) * HK, hy = y => HY0 + (y - MJ.mesh.crop[1]) * HK;
    const depthK = y => 0.62 + 0.38 * clamp((y - 560) / 240, 0, 1);       // 奥ほど 小さく

    // ---- できごとの 予定（時間だけで 決まる：同じ 時間なら いつも 同じ 絵）----
    const EV = { br: [], ear: [], muz: [], rem: [], pet: [], tr: [] };
    const RS = { br: mul32(11), ear: mul32(23), muz: mul32(37), rem: mul32(41), pet: mul32(53), tr: mul32(67) };
    const lastBefore = (L, t) => { let lo = 0, hi = L.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (L[m].t <= t) { r = m; lo = m + 1; } else hi = m - 1; } return r; };
    let genUntil = -1, brT = 0, brN = 0, brDeepIn = 6, earT = 1.6, muzT = 5.2, remT = 9.5, petT = 2.2, trT = 6.0;
    const PET_DUR = 6.0;
    const genBr = to => { while (brT < to) { const deep = brN > 0 && --brDeepIn <= 0; if (deep) brDeepIn = 7 + ((RS.br() * 4) | 0); const p = deep ? 5.8 + RS.br() * 0.8 : 3.7 + RS.br() * 0.9; EV.br.push({ t: brT, p, a: deep ? 1.75 : 0.9 + RS.br() * 0.2 }); brT += p; brN++; } };
    const genEar = to => { while (earT < to) { EV.ear.push({ t: earT, s: RS.ear() < 0.5 ? 0 : 1, a: (9 + RS.ear() * 6) * DEG, d: RS.ear() < 0.3 }); earT += 4 + RS.ear() * 6; } };
    const genMuz = to => { while (muzT < to) { EV.muz.push({ t: muzT }); muzT += 7 + RS.muz() * 8; } };
    const genRem = to => { while (remT < to) { EV.rem.push({ t: remT }); remT += 12 + RS.rem() * 13; } };
    const genPet = to => { while (petT < to) { EV.pet.push({ t: petT }); petT += 7 + RS.pet() * 7; } };
    const genTr = to => { while (trT < to) { const pl = makePlan(trT, (RS.tr() * 1e9) | 0); EV.tr.push(pl); trT += Math.max(15 + RS.tr() * 15, pl.end + 2); } };
    const ensure = t => { if (t <= genUntil) return; const to = t + 45; genBr(to); genEar(to); genMuz(to); genRem(to); genPet(to); genTr(to); genUntil = t + 30; };

    // ---- ゴミの 予定（落ちる 所・種類・お掃除の 段取り）----
    const SPOTS = [[960, 650], [1080, 712], [1200, 615], [1320, 692], [1462, 712], [1480, 628], [1640, 600], [1222, 728], [1340, 590], [1600, 690]];   // 馬の 右の 草の 上（手前の ほうきが 画面に 入る 所）
    const SWP = 0.42, SW0 = 0.32;     // 1回 掃く 時間・ほうきが 山の 前で 待つ 時間
    const PANS = 0.72;                 // ちりとりの 大きさ（奥ほど 小さく）
    const MOVE = 1.25;                 // 次の 山へ うつる 時間（持ち上げ 0.22・運ぶ 0.75・降ろす 0.28：速すぎると 1こまの 動きが 大きく なる）
    let PANG = null;                   // ちりとりの 絵の 中の 場所（口が 地面に つく 所・底の ゴミ置き場・口の 向き）
    function makePlan(t0, seed) {
      const r = mul32(seed), n = r() < 0.3 ? 5 : 4, idx = SPOTS.map((_, i) => i);
      for (let i = idx.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; const s = idx[i]; idx[i] = idx[j]; idx[j] = s; }
      const piles = [];
      for (const i of idx) {
        if (piles.length >= n) break;
        const x = SPOTS[i][0] + (r() - 0.5) * 30, y = SPOTS[i][1] + (r() - 0.5) * 16;
        if (piles.some(p => Math.hypot(p.x - x, (p.y - y) * 1.6) < 150)) continue;
        piles.push({ x, y });
      }
      piles.sort((a, b) => a.x - b.x);
      let delay = 0, land = 0;
      for (const p of piles) {
        p.k = depthK(p.y); p.items = []; p.hw = 30 * p.k;
        const m = r() < 0.45 ? 2 : 1;
        for (let j = 0; j < m; j++) {
          const kind = (r() * 4) | 0, leaf = kind === 0 || kind === 3;
          const it = { kind, leaf, dx: (j ? (r() - 0.5) * 44 : (r() - 0.5) * 10) * p.k, dy: (j ? (r() - 0.5) * 12 : 0) * p.k, rot: (r() - 0.5) * 0.9, flip: r() < 0.5,
            size: (leaf ? 94 : 84) * p.k * (0.88 + r() * 0.24), d: delay + j * 0.14, dur: leaf ? 2.0 + r() * 0.5 : 0.9 + r() * 0.1, sw: (30 + r() * 18) * p.k, sf: 0.9 + r() * 0.35, sp: r() * TAU, h0: p.y + 70 };
          p.items.push(it); land = Math.max(land, it.d + it.dur + (leaf ? 0.05 : 0.3));
        }
        delay += 0.22 + r() * 0.2;
      }
      const o0 = PANG.out[0], o1 = PANG.out[1];            // 口の 向き（手前・少し 左）
      const tApp = land + 0.5, tLand = tApp + 0.95; let tc = tLand + 0.05;
      piles.forEach((p, i) => {
        let rr = 0; for (const it of p.items) rr = Math.max(rr, Math.hypot(it.dx, it.dy) + it.size * 0.4); p.r = Math.max(rr, 30 * p.k);
        const back = p.r + 6 * p.k;
        p.gx = p.x - o0 * back; p.gy = p.y - o1 * back;   // ちりとりの 口が 地面に つく 所（山の 奥：口は 山の 方へ）
        p.sP = PANS * depthK(p.gy); p.slot = i % PANG.slots.length;
        p.Q = [[p.x, p.y], [p.x - o0 * back * 0.5, p.y - o1 * back * 0.5], [p.gx + o0 * p.r * 0.55, p.gy + o1 * p.r * 0.55]];
        const off = p.r + 18 * p.k;
        p.Bs = [0, 1, 2].map(j => [p.Q[j][0] + o0 * off, p.Q[j][1] + o1 * off]);               // ほうきの 毛先：掃き始め
        p.Be = [[p.Q[1][0] + o0 * p.r, p.Q[1][1] + o1 * p.r], [p.Q[2][0] + o0 * p.r, p.Q[2][1] + o1 * p.r], [p.gx + o0 * 6 * p.k, p.gy + o1 * 6 * p.k]];   // 掃き終わり
        p.Bret = [p.Be[2][0] + o0 * 14 * p.k, p.Be[2][1] + o1 * 14 * p.k];
        p.t0 = tc; p.tIn = tc + SW0 + 2 * SWP; p.tEnd = tc + SW0 + 3 * SWP + 0.16;
        tc = p.tEnd + (i < piles.length - 1 ? MOVE : 0);
      });
      const tVan = tc + 0.3;
      return { t: t0, piles, tApp, tLand, tVan, end: tVan + 2.2, rot: (r() - 0.5) * 0.16 };
    }

    // ---- 馬の 動き（息・頭・耳・鼻先・目）----
    let FORCE = null;          // ためし用：動きを 大きく して 形を 見る
    const HS = { bA: 0, bH: 0, head: 0, earL: 0, earR: 0, mx: 0, my: 0, eS: 0, eY: 0 };
    const wave = ph => ph < 0.42 ? sm5(ph / 0.42) : ph < 0.88 ? 1 - sm5((ph - 0.42) / 0.46) : 0;   // 吸う → はく → ひと休み
    const breathAt = t => { const i = lastBefore(EV.br, t); if (i < 0) return 0; const c = EV.br[i]; return wave((t - c.t) / c.p) * c.a; };
    const flick = u => u < 0 ? 0 : u < 0.08 ? easeOut(u / 0.08) : u < 0.13 ? 1 : u < 0.62 ? (1 - sm5((u - 0.13) / 0.49)) - 0.16 * Math.sin(Math.PI * clamp((u - 0.13) / 0.49, 0, 1)) : 0;
    const twitch = u => (u >= 0 && u < 0.18 ? Math.sin(Math.PI * u / 0.18) : 0) + (u >= 0.3 && u < 0.48 ? 0.8 * Math.sin(Math.PI * (u - 0.3) / 0.18) : 0);
    // 撫でる 時の 段取り（トレーニングセンターと 同じ 手：紙が ひらいて 手に なる）
    const S0 = 0.55, SPK = 0.95, NST = 3, TCMP = S0 + (NST - 1) * SPK + 0.74, THIDE = TCMP + 0.25;
    const PATH = { x0: 1012, y0: 408, x1: 928, y1: 276 };          // 馬の 絵の 座標（おでこ → 耳の 間）
    const PS = { on: false, u: 0, open: 0, sq: 0, press: 0, x: 0, y: 0, i: -1 };
    const evalPet = t => {
      PS.on = false; const i = lastBefore(EV.pet, t); if (i < 0) return; const u = t - EV.pet[i].t; if (u >= PET_DUR) return;
      PS.on = true; PS.u = u; PS.i = i;
      let s = 0, press = 0;
      if (u >= S0) {
        const k = Math.min(NST - 1, Math.floor((u - S0) / SPK)), v = u - S0 - k * SPK;
        if (v < 0.12) { s = 0; press = sm(v / 0.12); }
        else if (v < 0.62) { s = sm5((v - 0.12) / 0.5); press = 1; }
        else if (v < 0.74) { s = 1; press = 1 - sm((v - 0.62) / 0.12); }
        else { s = k === NST - 1 ? 1 : 1 - sm5((v - 0.74) / 0.21); press = 0; }
      }
      const uo = u / 0.5;
      if (u < THIDE) { PS.open = uo < 0.38 ? 0 : backOut((uo - 0.38) / 0.62); PS.sq = (1 - sm((uo - 0.45) / 0.3)) * backOut(uo / 0.4); }
      else { const uc = (u - THIDE) / 0.5; PS.open = Math.max(0, 1 - sm(uc / 0.6)); PS.sq = sm((uc - 0.35) / 0.25) * (1 - sm((uc - 0.7) / 0.3)); }
      PS.press = press;
      PS.x = lerp(PATH.x0, PATH.x1, s) + 6 * Math.sin(u * 2.1); PS.y = lerp(PATH.y0, PATH.y1, s) + 4 * Math.sin(u * 1.7 + 1);
    };
    const evalHorse = t => {
      const b = REDUCE ? 0.55 * (0.5 - 0.5 * Math.cos(TAU * t / 6.5)) : breathAt(t);
      HS.bA = 20 * b; HS.bH = 7 * b;
      let head = 0.0105 * b + 0.0045 * Math.sin(TAU * t / 13.0), eL = -0.03 * b, eR = -0.02 * b, mx = 0.014 * b, my = -0.008 * b, eS = 0, eY = 0;
      if (!REDUCE) {
        let i = lastBefore(EV.ear, t);
        if (i >= 0) { const e = EV.ear[i], u = t - e.t; if (u < 1.0) { const f = flick(u) + (e.d ? 0.7 * flick(u - 0.24) : 0); if (e.s === 0) eL -= e.a * f; else eR -= e.a * f; } }
        i = lastBefore(EV.muz, t); if (i >= 0) { const w = twitch(t - EV.muz[i].t); mx += 0.045 * w; my -= 0.028 * w; }
        i = lastBefore(EV.rem, t); if (i >= 0) { const u = t - EV.rem[i].t; if (u < 0.5) eY += 3.5 * Math.sin(TAU * u / 0.125) * (1 - u / 0.5); }
        if (PS.on) {
          const u = PS.u, rl = sm((u - S0) / 0.4) * (1 - sm((u - THIDE - 0.6) / 0.8));
          eL -= 6 * DEG * rl; eR -= 8 * DEG * rl; eY -= 5 * rl; eS -= 0.12 * rl;          // うっとり（耳が うしろへ・目が にっこり）
          for (let k = 0; k < NST; k++) eR -= 0.11 * flick(u - (S0 + k * SPK + 0.62));
          const v = u - TCMP;
          if (v >= 0 && v < 1.8) head += 0.024 * Math.sin(TAU * v / 0.9) * (1 - sm5(v / 1.8));   // すりすり
          eL -= 0.17 * flick(v - 0.05); eR -= 0.17 * flick(v - 0.12);
        }
      }
      HS.head = head; HS.earL = eL; HS.earR = eR; HS.mx = mx; HS.my = my; HS.eS = eS; HS.eY = eY;
    };

    // ---- 1こまの 絵の ならび（毎こま 配列を 作らない）----
    const MAXS = 200, SF = 22, SB = new Float32Array(MAXS * SF), ORD = new Int16Array(MAXS); let NS = 0;
    const TEX = [null, null, null, null, null];        // 0 背景・1 ゴミ・2 道具・3 手や ハート（その場で 描く）・4 馬
    const TSZ = [[1, 1], [1, 1], [1, 1], [1, 1], [1, 1]];
    // rx,ry,rw,rh：絵の 中の 四角（px）・ax,ay：その 中の 基準点・x,y：場面の 位置・rot・sx,sy・a：こさ・depth：奥行き・mode 1 は 色だけ
    const put = (tex, rx, ry, rw, rh, ax, ay, x, y, rot, sx, sy, a, depth, mode, cr, cg, cb) => {
      if (NS >= MAXS || a <= 0.003 || sx === 0 || sy === 0) return;
      const o = NS * SF, tw = TSZ[tex][0], th = TSZ[tex][1], c = Math.cos(rot), s = Math.sin(rot);
      SB[o] = tex; SB[o + 1] = rx / tw; SB[o + 2] = ry / th; SB[o + 3] = (rx + rw) / tw; SB[o + 4] = (ry + rh) / th;
      SB[o + 5] = -ax; SB[o + 6] = -ay; SB[o + 7] = rw; SB[o + 8] = rh;
      SB[o + 9] = c * sx; SB[o + 10] = s * sx; SB[o + 11] = -s * sy; SB[o + 12] = c * sy; SB[o + 13] = x; SB[o + 14] = y;
      SB[o + 15] = a; SB[o + 16] = mode || 0; SB[o + 17] = cr || 0; SB[o + 18] = cg || 0; SB[o + 19] = cb || 0; SB[o + 20] = depth;
      NS++;
    };
    const HORSE_MARK = -1;
    const putHorse = depth => { if (NS >= MAXS) return; const o = NS * SF; SB[o] = HORSE_MARK; SB[o + 20] = depth; NS++; };
    // その場で 描く 絵（手・手の かげ・紙・ハート・星・ぼかしの 丸）の 置き場所
    const FX = { hand: [0, 0, 150, 196, 88, 8], hsh: [152, 0, 182, 222, 113, 25], paper: [336, 0, 104, 104, 52, 52], heart: [0, 226, 124, 116, 62, 52], star: [128, 226, 100, 100, 50, 50], blob: [232, 226, 132, 132, 66, 66], tag: [0, 370, 380, 130, 190, 62], star2: [384, 370, 100, 100, 50, 50] };
    const TAG_FONT = '"BIZ UDPGothic", BIZ, "Hiragino Sans", "Noto Sans CJK JP", sans-serif', TAG_SZ = 66, TZ = TAG_SZ / 38, TAG_W = 330;    // トレーニングセンターの 札（字 38px）を この 場面の 大きさに（TAG_W は アプリの 字で 書いた 札の はば）
    const HU = 100;            // 手の 絵：1 ＝ 100px
    const fxp = (k, x, y, rot, sx, sy, a, depth, mode, cr, cg, cb) => { const f = FX[k]; put(3, f[0], f[1], f[2], f[3], f[4], f[5], x, y, rot, sx, sy, a, depth, mode, cr, cg, cb); };
    const shadow = (x, y, w, h, a, depth) => fxp('blob', x, y, 0, w / 132, h / 132, a, depth == null ? 0 : depth, 1, 0.16, 0.24, 0.07);

    // ---- 1こまを 組み立てる ----
    const L_SH = 0, L_OBJ = 10000, L_TOP = 20000;
    const buildFrame = t => {
      ensure(t); NS = 0;
      evalPet(t); evalHorse(t); if (FORCE) Object.assign(HS, FORCE);
      // 馬の かげと 馬
      const hb = hy(1015);
      shadow(hx(780), hb + 4 * HK, 1420 * HK, 190 * HK * (1 + 0.02 * HS.bA / 20), 0.42, L_SH + hb);      // 左上からの 光：かげは 少し 右へ
      shadow(hx(700), hy(1005), 1100 * HK, 90 * HK, 0.34, L_SH + hb);
      shadow(hx(1120), hy(995), 560 * HK, 80 * HK, 0.3, L_SH + hb);
      putHorse(L_OBJ + PLACE.base);
      if (!REDUCE) { trashFrame(t); if (PS.on) petFrame(t); }
    };
    const MT = () => MJ.trash.r, MTo = () => MJ.tools.r;
    const pap = (P, tau, x, y, s0) => { const s1 = s0 * (1 - sm((tau - P.tApp - 0.2) / 0.2)), s2 = s0 * sm((tau - P.tVan - 0.1) / 0.2) * (1 - sm((tau - P.tVan - 0.4) / 0.25)); const s = Math.max(s1 * (tau < P.tApp + 0.45 ? 1 : 0), s2); if (s > 0.01) fxp('paper', x, y, 0, s / 46, s / 46, 1, L_TOP, 0); };
    const PN = { x: 0, y: 0, lift: 0, s: 0, rot: 0, k: 1, i: 0, op: 0 }, BRS = { x: 0, y: 0, lift: 0, rot: 0 };
    const panAt = (P, tau) => {             // ちりとり：上から 降りて くる → 掃く 間は 地面 → 持ち上げて 次の 山へ
      const ps = P.piles, n = ps.length; let i = 0; while (i < n - 1 && tau >= ps[i].tEnd) i++;
      const p = ps[i]; let x = p.gx, y = p.gy, lift = 0, sP = p.sP, rot = 0;
      if (i === 0 && tau < P.tLand) { const u = clamp((tau - P.tApp - 0.4) / 0.55, 0, 1); lift = 90 * p.k * (1 - u * u); }
      else if (i > 0 && tau < p.t0) {
        const q = ps[i - 1], v = tau - q.tEnd;
        if (v < 0.22) { x = q.gx; y = q.gy; sP = q.sP; lift = 45 * q.k * easeOut(v / 0.22); }
        else if (v < 0.97) { const u = sm((v - 0.22) / 0.75); x = lerp(q.gx, p.gx, u); y = lerp(q.gy, p.gy, u); sP = lerp(q.sP, p.sP, u); lift = lerp(45 * q.k, 45 * p.k, u) + 8 * p.k * Math.sin(Math.PI * u); }
        else { const u = clamp((v - 0.97) / 0.28, 0, 1); lift = 45 * p.k * (1 - u * u); }
      }
      const vb = tau - (i === 0 ? P.tLand : p.t0); if (vb > 0 && vb < 0.24) lift += 7 * p.k * Math.sin(Math.PI * vb / 0.24) * (1 - vb / 0.24);   // 着いた 時の 小さな はね
      const vj = tau - p.tIn - 0.38; if (vj > 0 && vj < 0.36) rot = 0.05 * Math.sin(TAU * vj / 0.18) * (1 - vj / 0.36);                         // ゴミが 入った 時の ゆれ
      if (tau > P.tVan) lift += 26 * p.k * easeOut((tau - P.tVan) / 0.4);
      PN.x = x; PN.y = y; PN.lift = lift; PN.s = sP; PN.rot = rot; PN.i = i; PN.k = p.k;
      PN.op = Math.max(0, Math.min(backOut((tau - P.tApp) / 0.4), 1.15) * (1 - sm((tau - P.tVan - 0.15) / 0.35)));
    };
    const broomAt = (P, tau) => {           // ほうき：山の 手前から 口へ 3回 掃く（毛先の 位置は いつも つながる）
      const ps = P.piles, n = ps.length; let i = 0; while (i < n - 1 && tau >= ps[i].tEnd) i++;
      const p = ps[i]; let x = p.Bs[0][0], y = p.Bs[0][1], lift = 0, rot = -0.16;
      if (tau < p.t0) {
        if (i > 0) { const q = ps[i - 1], u = sm((tau - q.tEnd) / 1.05); x = lerp(q.Bret[0], p.Bs[0][0], u); y = lerp(q.Bret[1], p.Bs[0][1], u); lift = 30 * p.k * Math.sin(Math.PI * u) + lerp(8 * q.k, 0, u); }
      } else {
        const v = tau - p.t0;
        if (v >= SW0) {
          const j = Math.min(2, Math.floor((v - SW0) / SWP)), vs = v - SW0 - j * SWP;
          if (vs < 0.26) { const u = sm(vs / 0.26); x = lerp(p.Bs[j][0], p.Be[j][0], u); y = lerp(p.Bs[j][1], p.Be[j][1], u); rot = lerp(-0.16, 0.16, u); }
          else if (j < 2) { const u = sm5((vs - 0.26) / 0.16); x = lerp(p.Be[j][0], p.Bs[j + 1][0], u); y = lerp(p.Be[j][1], p.Bs[j + 1][1], u); rot = lerp(0.16, -0.16, u); lift = 10 * p.k * Math.sin(Math.PI * u); }
          else { const u = sm5((vs - 0.26) / 0.3); x = lerp(p.Be[2][0], p.Bret[0], u); y = lerp(p.Be[2][1], p.Bret[1], u); rot = lerp(0.16, -0.16, u); lift = 8 * p.k * u; }
        }
      }
      BRS.x = x; BRS.y = y; BRS.lift = lift; BRS.rot = rot;
    };
    // 山の 位置：0 地面・1 掃かれて 動く・2 ちりとりに 入る・3 中に ある
    const PL = { x: 0, y: 0, s: 1, st: 0, a: 1 };
    const slotX = (sl, sc) => { const dx = (PANG.slots[sl][0] - PANG.ax) * sc, dy = (PANG.slots[sl][1] - PANG.ay) * sc, c = Math.cos(PN.rot), s_ = Math.sin(PN.rot); PL.sx = PN.x + c * dx - s_ * dy; PL.sy = PN.y - PN.lift + s_ * dx + c * dy; };
    const pileAt = (P, p, tau) => {
      PL.x = p.x; PL.y = p.y; PL.s = 1; PL.st = 0;
      if (tau < p.t0) return;
      const v = tau - p.t0, o0 = PANG.out[0], o1 = PANG.out[1];
      for (let j = 0; j < 2; j++) {           // 1回目・2回目：ほうきの 毛先に 押されて 口の 方へ
        const vs = v - SW0 - j * SWP; if (vs <= 0) break;
        const u = sm(Math.min(vs, 0.26) / 0.26), bx = lerp(p.Bs[j][0], p.Be[j][0], u), by = lerp(p.Bs[j][1], p.Be[j][1], u);
        const L = Math.hypot(p.Q[j + 1][0] - p.Q[j][0], p.Q[j + 1][1] - p.Q[j][1]), d = clamp(Math.hypot(bx - p.Bs[j][0], by - p.Bs[j][1]) - 18 * p.k, 0, L);
        if (d > 0) { PL.x = p.Q[j][0] - o0 * d; PL.y = p.Q[j][1] - o1 * d; PL.st = 1; }
      }
      const vs = v - SW0 - 2 * SWP - 0.08;      // 3回目：口を こえて ちりとりの 底へ すべりこむ
      if (vs > 0) {
        const u = sm5(vs / 0.3), sc = PN.s * PN.op; slotX(p.slot, sc);
        PL.x = lerp(p.Q[2][0], PL.sx, u); PL.y = lerp(p.Q[2][1], PL.sy, u); PL.s = lerp(1, 0.5, u) * (u >= 1 ? PN.op / Math.max(PN.op, 1e-3) : 1); PL.st = u >= 1 ? 3 : 2;
      }
    };
    const drawItem = (tr, p, it, x, y, sc, a, depth, rot) => { const rc = tr[it.kind], s0 = it.size / Math.max(rc[2], rc[3]) * sc; put(1, rc[0], rc[1], rc[2], rc[3], rc[2] / 2, rc[3] / 2, x, y - rc[3] * s0 * 0.3, it.rot + rot, it.flip ? -s0 : s0, s0, a, depth); };
    const trashFrame = t => {
      const i = lastBefore(EV.tr, t); if (i < 0) return; const P = EV.tr[i], tau = t - P.t; if (tau >= P.end) return;
      const tr = MT(), to = MTo(), pl = to.panL, br = to.broom, np = P.piles.length;
      const tools = tau >= P.tApp;
      if (tools) { panAt(P, tau); broomAt(P, tau); }
      const panDepth = L_OBJ + PN.y - 1;
      // ゴミ（落ちる → 地面 → 掃かれて ちりとりの 中へ → ちりとりと いっしょに 動く）
      for (let pi = 0; pi < np; pi++) {
        const p = P.piles[pi];
        if (tools) pileAt(P, p, tau); else { PL.x = p.x; PL.y = p.y; PL.s = 1; PL.st = 0; }
        if (PL.st === 3) {                 // ちりとりの 中：ちりとりと いっしょ
          const sc = PN.s * PN.op; slotX(p.slot, sc); if (sc <= 0.01) continue;
          for (let ii = 0; ii < p.items.length; ii++) { const it = p.items[ii]; drawItem(tr, p, it, PL.sx + it.dx * 0.32 * sc / PN.s, PL.sy + it.dy * 0.32, 0.5 * sc / PN.s, 1, panDepth + 0.5 + pi * 0.01, PN.rot); }
          continue;
        }
        const inPan = PL.st === 2, depth = inPan ? panDepth + 0.5 + pi * 0.01 : L_OBJ + PL.y;
        for (let ii = 0; ii < p.items.length; ii++) {
          const it = p.items[ii], u = (tau - it.d) / it.dur; if (u < 0) continue;
          const rc = tr[it.kind], sc = it.size / Math.max(rc[2], rc[3]) * PL.s;
          let fy = 0, fx = 0, rr = it.rot, sqY = 1, near = 1;
          if (u < 1) {
            if (it.leaf) { const w = TAU * it.sf * u * it.dur + it.sp, e = 1 - (1 - u) * (1 - 0.35 * u); fy = -it.h0 * (1 - e); fx = it.sw * Math.sin(w) * (1 - u * u); rr = it.rot + 0.6 * Math.sin(w + 0.8) * (1 - u); }
            else { fy = -it.h0 * (1 - u * u); rr = it.rot + 2.4 * (1 - u); }
            near = 1 - clamp(-fy / 260, 0, 1);
          } else if (!it.leaf) {
            const vb = (u - 1) * it.dur;
            if (vb < 0.3) { fy = -14 * p.k * 4 * (vb / 0.3) * (1 - vb / 0.3); sqY = 1 - 0.14 * Math.max(0, 1 - vb / 0.1); }
          }
          const k2 = PL.s, gx = PL.x + it.dx * k2, gy = PL.y + it.dy * k2, hh = rc[3] * sc;
          if (!inPan) shadow(gx + 5 * p.k, gy + 3 * p.k, it.size * 0.9 * k2, it.size * 0.26 * k2, 0.24 * near, L_SH + gy);
          put(1, rc[0], rc[1], rc[2], rc[3], rc[2] / 2, rc[3] / 2, gx + fx, gy + fy - hh * 0.3, rr, it.flip ? -sc : sc, sc * sqY, 1, depth);
        }
      }
      if (!tools) return;
      // ちりとり（口の 地面の 所を 基準に）
      const sP = PN.s * PN.op, kP = PN.k;
      shadow(PN.x + 70 * sP, PN.y - 12 * sP, 250 * sP * (1 - 0.3 * clamp(PN.lift / (90 * kP), 0, 1)), 70 * sP, 0.3 * (1 - 0.6 * clamp(PN.lift / (90 * kP), 0, 1)), L_SH + PN.y);
      put(2, pl[0], pl[1], pl[2], pl[3], PANG.ax, PANG.ay, PN.x, PN.y - PN.lift, PN.rot, sP, sP, 1, panDepth);
      // ほうき（毛先が 地面に つく 所を 基準に・柄は 左上）
      const kB = depthK(BRS.y), sB = 0.6 * kB * PN.op;
      shadow(BRS.x + 6 * kB, BRS.y + 2 * kB, 70 * kB * PN.op, 16 * kB * PN.op, 0.26, L_SH + BRS.y);
      put(2, br[0], br[1], br[2], br[3], 100, 300, BRS.x, BRS.y - BRS.lift, BRS.rot, -sB, sB, 1, L_OBJ + BRS.y + 1);
      // 出てくる 時と しまう 時の 紙（トレーニングセンターと 同じ）
      pap(P, tau, PN.x + 60 * sP, PN.y - PN.lift - 80 * sP, 30 * kP); pap(P, tau, BRS.x, BRS.y - 60 * kB, 26 * kB);
      // お掃除が 終わったら トレーニングセンターと 同じ：道具が たたまれて、「きれい！」の 札が ぽんっ・星が キラッ
      const tk = tau - P.tVan - 0.45, TD = 1.6;
      if (tk > 0 && tk < TD) {
        const q = P.piles[np - 1], hw = FX.tagW / 2 + 14;
        const x = clamp(q.gx + 50 * q.k, hw, SW - hw), y = Math.max(110, q.gy - 170 * q.k) - 26 * easeOut(tk / TD), sc = backOut(tk / 0.28);
        fxp('tag', x, y, P.rot, sc, sc, 1 - sm((tk - TD + 0.35) / 0.35), L_TOP + 2, 0);
        for (let j = 0; j < 4; j++) { const v = (tk - j * 0.12) / 0.7; if (v <= 0 || v >= 1) continue; const r = 18 * TZ * Math.sin(Math.PI * v); fxp('star2', x + (hsh(j * 5.1) - 0.5) * 140 * TZ, y - (10 + 50 * hsh(j * 2.2)) * TZ, v, r / 44, r / 44, 0.95, L_TOP + 3, 0); }
      }
    };
    const petFrame = t => {
      const u = PS.u, hsz = 78 * PLACE.h / 400, x = hx(PS.x), y = hy(PS.y), lift = 1 - PS.press;
      const rot = Math.PI + 0.42 + 0.06 * Math.sin(t * 1.3);     // 右上から 手が のびて、指先が 頭に ふれる
      // 紙が ひらいて 手に なる
      if (PS.sq > 0.01) { const s = 34 * PS.sq * hsz / 62; fxp('paper', x - 20 * hsz / 62, y - 32 * hsz / 62, 0.8 * (1 - PS.sq) + t * 0.5, s / 46, s / 46, Math.min(1, PS.sq * 2), L_TOP, 0); }
      const open = Math.max(0, PS.open);
      if (open > 0.003) {
        const k = hsz / HU, sc = k * (1 + 0.05 * lift);
        fxp('hsh', x + (4 + 12 * lift) * hsz / 46, y + (6 + 16 * lift) * hsz / 46, rot, k * open, k, 0.2 + 0.08 * PS.press, L_TOP, 1, 0.17, 0.1, 0.05);
        fxp('hand', x, y - 5 * lift * hsz / 46, rot, sc * open, sc, 1, L_TOP, 0);
      }
      // ハート（撫でる たびに 1つ・3回 撫でたら 4つ）
      const ev = PS.i;
      for (let h = 0; h < 7; h++) {
        const t0 = h < 3 ? S0 + h * SPK + 0.62 : TCMP + 0.3 + (h - 3) * 0.4, v = u - t0; if (v < 0 || v > 1) continue;
        const kk = v / 1.0, r = (h < 3 ? 19 : 22) * hsz / 62, dx = (hsh(ev * 13 + h) - 0.5) * (h < 3 ? 40 : 80) * hsz / 62;
        const bx2 = h < 3 ? hx(PATH.x1 + (hsh(ev * 7 + h) - 0.5) * 50) : hx(1000 + (hsh(ev * 5 + h) - 0.5) * 160), by2 = h < 3 ? hy(PATH.y1) - 14 : hy(240);
        const rr = r * backOut(kk / 0.3);
        fxp('heart', bx2 + dx * easeOut(kk), by2 - 70 * hsz / 62 * easeOut(kk), 0.12 * Math.sin(v * 6), rr / 56, rr / 56, 1 - sm((kk - 0.6) / 0.4), L_TOP + 1, 0);
      }
    };

    // ---- WebGL ----
    const VS_S = `attribute vec2 aQ; uniform vec4 uM; uniform vec2 uT; uniform vec4 uR; uniform vec4 uUV; uniform vec2 uView; varying vec2 vUV;
  void main() { vec2 l = uR.xy + aQ * uR.zw; vec2 s = vec2(uM.x * l.x + uM.z * l.y, uM.y * l.x + uM.w * l.y) + uT;
    gl_Position = vec4(s.x * uView.x - 1.0, 1.0 - s.y * uView.y, 0.0, 1.0); vUV = mix(uUV.xy, uUV.zw, aQ); }`;
    const FS_S = `precision mediump float; uniform sampler2D uTex; uniform float uA; uniform vec4 uSh; varying vec2 vUV;
  void main() { vec4 c = texture2D(uTex, vUV); if (uSh.a > 0.5) { float a = c.a * uA; gl_FragColor = vec4(uSh.rgb * a, a); } else gl_FragColor = c * uA; }`;
    const VS_H = `attribute vec2 aUV; attribute vec4 aW0; attribute vec2 aW1;
  uniform vec4 uCrop; uniform vec3 uPlace; uniform vec2 uView; uniform vec4 uBr; uniform float uCx;
  uniform vec3 uHead; uniform vec3 uEL; uniform vec3 uER; uniform vec4 uMz; uniform vec4 uEye; varying vec2 vUV;
  vec2 rotA(vec2 p, vec2 c, float a) { vec2 d = p - c; float s = sin(a), co = cos(a); return c + vec2(d.x * co - d.y * s, d.x * s + d.y * co); }
  void main() {
    vec2 p = uCrop.xy + aUV * uCrop.zw, d = vec2(0.0);
    float hg = clamp((uBr.z - p.y) / (uBr.z - uBr.w), 0.0, 1.15);
    d += aW0.x * vec2(uBr.y * (p.x - uCx) / 600.0, -uBr.x * hg);
    d += aW0.y * (rotA(p, uHead.xy, uHead.z) - p);
    d += aW0.z * (rotA(p, uEL.xy, uEL.z) - p);
    d += aW0.w * (rotA(p, uER.xy, uER.z) - p);
    d += aW1.x * (p - uMz.xy) * uMz.zw;
    d += aW1.y * vec2(0.0, (p.y - uEye.y) * uEye.z + uEye.w);
    vec2 q = p + d, s = uPlace.xy + (q - uCrop.xy) * uPlace.z;
    gl_Position = vec4(s.x * uView.x - 1.0, 1.0 - s.y * uView.y, 0.0, 1.0); vUV = aUV; }`;
    const FS_H = `precision mediump float; uniform sampler2D uTex; varying vec2 vUV; void main() { gl_FragColor = texture2D(uTex, vUV); }`;
    const shd = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader'); return s; };
    const prog = (vs, fs, attrs) => {
      const p = gl.createProgram(); gl.attachShader(p, shd(gl.VERTEX_SHADER, vs)); gl.attachShader(p, shd(gl.FRAGMENT_SHADER, fs));
      attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link');
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
      return { p, u };
    };
    const loadImg = src => new Promise((res, rej) => { const im = new Image(); im.decoding = 'async'; im.onload = () => res(im); im.onerror = () => rej(new Error(src)); im.src = src; });
    const texOf = (im, premul) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!premul);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const pow2 = v => (v & (v - 1)) === 0;
      if (GL2 || (pow2(im.width) && pow2(im.height))) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
      else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    };

    // トレーニングセンターの 手・紙・ハート・星（同じ 形と 色を その場で 描く）
    const HAND = (() => {
      const F = [[-0.335, 0.15, 0.215], [-0.105, 0.0, 0.225], [0.125, 0.08, 0.215], [0.34, 0.3, 0.19]], base = 0.76;
      const fingers = F.map(([cx, tip, w]) => ({
        L: [[cx - w / 2, base], [cx - w / 2, tip + w * 0.45], [cx - w * 0.2, tip], [cx, tip], [cx, base]],
        R: [[cx, base], [cx, tip], [cx + w * 0.2, tip], [cx + w / 2, tip + w * 0.45], [cx + w / 2, base]],
        k: [[cx - w / 2, tip + (base - tip) * 0.5], [cx + w / 2, tip + (base - tip) * 0.5]] }));
      const T = [[-0.47, 1.12], [-0.73, 0.82], [-0.8, 0.55], [-0.69, 0.46], [-0.56, 0.62], [-0.46, 0.8]];
      return { fingers, thumb: [[T[0], T[1], T[2], T[3]], [T[0], T[3], T[4], T[5]]],
        palm: [[[-0.47, 0.72], [0.47, 0.72], [0.0, 1.08]], [[0.47, 0.72], [0.5, 1.2], [0.28, 1.5], [0.0, 1.08]], [[-0.47, 0.72], [0.0, 1.08], [-0.27, 1.5], [-0.49, 1.18]], [[0.0, 1.08], [0.28, 1.5], [-0.27, 1.5]]],
        cuff: [[[-0.31, 1.45], [0.31, 1.45], [0.34, 1.62], [-0.34, 1.62]], [[-0.34, 1.62], [0.34, 1.62], [0.36, 1.82], [-0.36, 1.82]]] };
    })();
    const HP = [[0, 0.95], [-0.98, -0.02], [-1.0, -0.42], [-0.72, -0.82], [-0.3, -0.86], [0, -0.5], [0.3, -0.86], [0.72, -0.82], [1.0, -0.42], [0.98, -0.02]];
    const tone = (hex, k) => {
      const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
      if (k >= 1) { const u = k - 1; r += (255 - r) * u; gg += (255 - gg) * u; b += (255 - b) * u; } else { r *= k; gg *= k; b *= k; }
      return `rgb(${r | 0},${gg | 0},${b | 0})`;
    };
    const fxAtlas = tagIm => {
      const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
      const pf = (pts, fill) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = fill; g.stroke(); };
      const line = (a, b, col) => { g.strokeStyle = col; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
      const allHand = () => [...HAND.thumb, ...HAND.palm, ...HAND.cuff, ...HAND.fingers.flatMap(f => [f.L, f.R])];
      // 手（1 ＝ 100px・原点は 指先の 近く）
      g.save(); g.translate(FX.hand[0] + FX.hand[4], FX.hand[1] + FX.hand[5]); g.scale(HU, HU); g.lineJoin = 'round'; g.lineWidth = 0.9 / 62;
      const P = '#fdf1dd', [c0, c1] = HAND.cuff; pf(c0, '#9fd0f0'); pf(c1, '#7db9e2'); g.lineWidth = 1.2 / 62; line([-0.34, 1.62], [0.34, 1.62], 'rgba(40,80,120,0.25)'); g.lineWidth = 0.9 / 62;
      const [p0, p1, p2, p3] = HAND.palm; pf(p0, tone(P, 1.04)); pf(p2, tone(P, 0.97)); pf(p1, tone(P, 0.88)); pf(p3, tone(P, 0.92));
      pf(HAND.thumb[0], tone(P, 1.02)); pf(HAND.thumb[1], tone(P, 0.9));
      for (const f of HAND.fingers) { pf(f.L, tone(P, 1.03)); pf(f.R, tone(P, 0.9)); }
      g.lineWidth = 1.3 / 62;
      for (const f of HAND.fingers) line(f.k[0], f.k[1], 'rgba(150,100,60,0.22)');
      line([-0.47, 0.72], [0.47, 0.72], 'rgba(150,100,60,0.18)'); line([0, 1.08], [-0.47, 0.72], 'rgba(150,100,60,0.12)'); line([0, 1.08], [0.47, 0.72], 'rgba(150,100,60,0.16)');
      g.restore();
      // 手の かげ（形を ずらして かげだけ 写す）
      { const off = 900; g.save(); g.shadowColor = '#2b1a0e'; g.shadowBlur = 7; g.shadowOffsetX = off;
        g.translate(FX.hsh[0] + FX.hsh[4] - off, FX.hsh[1] + FX.hsh[5]); g.scale(HU, HU); g.fillStyle = '#2b1a0e';
        g.beginPath(); for (const p of allHand()) { g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.closePath(); } g.fill('nonzero'); g.restore(); }
      // 紙（ひらく 前の 四角）
      { g.save(); g.translate(FX.paper[0] + 52, FX.paper[1] + 52); g.lineWidth = 0.8; const r = 46;
        pf([[0, -r], [r, 0], [0, r], [-r, 0]], '#fbeeda'); pf([[0, -r], [r, 0], [0, r]], '#ecd9bb'); pf([[-r, 0], [0, -r], [0, 0]], '#fff6e8'); g.restore(); }
      // ハート
      { g.save(); g.translate(FX.heart[0] + 62, FX.heart[1] + 52); g.scale(56, 56); g.lineJoin = 'round'; g.lineWidth = 0.9 / 56; const col = '#ff7aa6';
        const [B, L1, L2, L3, L4, C, R4, R3, R2, R1] = HP;
        pf([B, L1, C], tone(col, 1.05)); pf([L1, L2, L3, C], tone(col, 1.15)); pf([L3, L4, C], tone(col, 1.3));
        pf([B, C, R1], tone(col, 0.84)); pf([C, R3, R2, R1], tone(col, 0.93)); pf([C, R4, R3], tone(col, 1.05));
        g.lineWidth = 1.2 / 56; line(B, C, 'rgba(120,40,70,0.22)'); line(L1, C, 'rgba(120,40,70,0.1)'); line(R1, C, 'rgba(120,40,70,0.12)'); line(L3, C, 'rgba(255,255,255,0.25)'); line(R3, C, 'rgba(120,40,70,0.1)');
        g.restore(); }
      // 星
      { g.save(); g.translate(FX.star[0] + 50, FX.star[1] + 50); g.lineWidth = 0.8; const r = 44, k = 0.3, col = '#f5d06a';
        pf([[0, -r], [r * k, -r * k], [r, 0], [r * k, r * k], [0, r], [-r * k, r * k], [-r, 0], [-r * k, -r * k]], tone(col, 1.18));
        pf([[0, -r], [r * k, -r * k], [r, 0], [0, 0]], col); pf([[0, r], [-r * k, r * k], [-r, 0], [0, 0]], col); g.restore(); }
      // お掃除の あとの 札（トレーニングセンターの tag と 同じ 形と 色：右上が 折れた 紙）
      //   theme/tag.webp ＝ アプリと 同じ 字（BIZ UDPゴシック 太字）で 書いた 札。読めない ときだけ ここで 書く
      if (tagIm) { g.drawImage(tagIm, FX.tag[0], FX.tag[1]); FX.tagW = TAG_W; }
      else { const sz = TAG_SZ; g.save(); g.translate(FX.tag[0] + FX.tag[4], FX.tag[1] + FX.tag[5]); g.font = `700 ${sz}px ${TAG_FONT}`;
        const w = Math.min(FX.tag[2] - 16, g.measureText('きれい！').width + sz * 1.0), h = sz * 1.55, c = sz * 0.38; g.lineWidth = 0.8;
        pf([[-w / 2 + 4, -h / 2 + 6], [w / 2 + 4, -h / 2 + 6], [w / 2 + 4, h / 2 + 6], [-w / 2 + 4, h / 2 + 6]], 'rgba(40,20,5,0.18)');
        pf([[-w / 2, -h / 2], [w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2, h / 2], [-w / 2, h / 2]], '#fff8ea');
        pf([[-w / 2, 0.06 * h], [w / 2, 0.06 * h], [w / 2, h / 2], [-w / 2, h / 2]], '#f6e8cc');
        pf([[w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2 - c, -h / 2 + c]], '#e3c993');
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#7a4520'; g.fillText('きれい！', 0, 1); g.restore(); FX.tagW = w; }
      // キラッの 星（トレーニングセンターの kira と 同じ 色）
      { g.save(); g.translate(FX.star2[0] + 50, FX.star2[1] + 50); g.lineWidth = 0.8; const r = 44, k = 0.3, col = '#fff2bf';
        pf([[0, -r], [r * k, -r * k], [r, 0], [r * k, r * k], [0, r], [-r * k, r * k], [-r, 0], [-r * k, -r * k]], tone(col, 1.18));
        pf([[0, -r], [r * k, -r * k], [r, 0], [0, 0]], col); pf([[0, r], [-r * k, r * k], [-r, 0], [0, 0]], col); g.restore(); }
      // ぼかしの 丸（かげ・ほこり）
      { const cx = FX.blob[0] + 66, cy = FX.blob[1] + 66, rg = g.createRadialGradient(cx, cy, 0, cx, cy, 64);
        rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.45, 'rgba(255,255,255,0.72)'); rg.addColorStop(0.75, 'rgba(255,255,255,0.25)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = rg; g.fillRect(FX.blob[0], FX.blob[1], 132, 132); }
      return c;
    };

    let P = null, quad = null, horse = null, ready = false;
    const draw = () => {
      gl.viewport(0, 0, cv.width, cv.height);
      // 背景（不透明）
      gl.useProgram(P.s.p); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(P.s.u.uView, 2 / SW, 2 / SH); gl.uniform1i(P.s.u.uTex, 0); gl.activeTexture(gl.TEXTURE0);
      gl.disable(gl.BLEND);
      gl.bindTexture(gl.TEXTURE_2D, TEX[0]); gl.uniform4f(P.s.u.uM, 1, 0, 0, 1); gl.uniform2f(P.s.u.uT, 0, 0); gl.uniform4f(P.s.u.uR, 0, 0, SW, SH); gl.uniform4f(P.s.u.uUV, 0, 0, 1, 1);
      gl.uniform1f(P.s.u.uA, 1); gl.uniform4f(P.s.u.uSh, 0, 0, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      // 奥から 順に（挿入ソート：数が 少ないので 速い・配列を 作らない）
      for (let i = 0; i < NS; i++) ORD[i] = i;
      for (let i = 1; i < NS; i++) { const v = ORD[i], d = SB[v * SF + 20]; let j = i - 1; while (j >= 0 && SB[ORD[j] * SF + 20] > d) { ORD[j + 1] = ORD[j]; j--; } ORD[j + 1] = v; }
      let curTex = -2, inSprite = true;
      for (let n = 0; n < NS; n++) {
        const o = ORD[n] * SF, tex = SB[o];
        if (tex === HORSE_MARK) { drawHorse(); inSprite = false; curTex = -2; continue; }
        if (!inSprite) { gl.useProgram(P.s.p); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); inSprite = true; }
        if (tex !== curTex) { gl.bindTexture(gl.TEXTURE_2D, TEX[tex]); curTex = tex; }
        gl.uniform4f(P.s.u.uUV, SB[o + 1], SB[o + 2], SB[o + 3], SB[o + 4]);
        gl.uniform4f(P.s.u.uR, SB[o + 5], SB[o + 6], SB[o + 7], SB[o + 8]);
        gl.uniform4f(P.s.u.uM, SB[o + 9], SB[o + 10], SB[o + 11], SB[o + 12]);
        gl.uniform2f(P.s.u.uT, SB[o + 13], SB[o + 14]); gl.uniform1f(P.s.u.uA, SB[o + 15]);
        if (SB[o + 16] > 0.5) gl.uniform4f(P.s.u.uSh, SB[o + 17], SB[o + 18], SB[o + 19], 1); else gl.uniform4f(P.s.u.uSh, 0, 0, 0, 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    };
    const drawHorse = () => {
      const m = MJ.mesh, c = m.crop, u = P.h.u;
      gl.useProgram(P.h.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, horse.uv); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, horse.w); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, 6, 0); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.UNSIGNED_BYTE, true, 6, 4);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, horse.ib);
      gl.uniform4f(u.uCrop, c[0], c[1], c[2] - c[0], c[3] - c[1]); gl.uniform3f(u.uPlace, HX0, HY0, HK); gl.uniform2f(u.uView, 2 / SW, 2 / SH);
      gl.uniform4f(u.uBr, HS.bA, HS.bH, m.ground_y, m.top_y); gl.uniform1f(u.uCx, m.body_cx);
      gl.uniform3f(u.uHead, m.head_pivot[0], m.head_pivot[1], HS.head);
      gl.uniform3f(u.uEL, m.ear_l[0], m.ear_l[1], HS.earL); gl.uniform3f(u.uER, m.ear_r[0], m.ear_r[1], HS.earR);
      gl.uniform4f(u.uMz, m.muzzle[0], m.muzzle[1], HS.mx, HS.my); gl.uniform4f(u.uEye, m.eye[0], m.eye[1], HS.eS, HS.eY);
      gl.bindTexture(gl.TEXTURE_2D, TEX[4]); gl.uniform1i(u.uTex, 0);
      gl.drawElements(gl.TRIANGLES, horse.n, gl.UNSIGNED_SHORT, 0);
      gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2);
    };

    // ---- 大きさ・画質・こまの 間かく（黒い太陽と紅の翼 v5 と 同じ 決まり）----
    let cssW = 0, needSize = true, q = 1, fAcc = 0, fN = 0, fastN = 0, fFast = 0;
    const resize = () => {
      if (!needSize) return; needSize = false; if (!cssW) cssW = stage.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(2, Math.min(SW, Math.round(cssW * dpr * q))), h = Math.max(2, Math.round(w * SH / SW));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    };
    if ('ResizeObserver' in window) new ResizeObserver(es => { cssW = es[0].contentRect.width; needSize = true; }).observe(stage);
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
      render(t, shot) { needSize = true; resize(); buildFrame(t); draw(); const e = gl.getError(); return { err: e, url: shot ? cv.toDataURL('image/jpeg', 0.9) : '' }; },
      info() { let fx = 0, tools = 0, hand = 0, heart = 0; for (let i = 0; i < NS; i++) { const o = i * SF; if (SB[o] === 3) { fx++; if (SB[o + 7] === FX.hand[2] && SB[o + 8] === FX.hand[3]) hand++; if (SB[o + 7] === FX.heart[2] && SB[o + 8] === FX.heart[3]) heart++; } if (SB[o] === 2) tools++; } return { gl2: GL2, w: cv.width, h: cv.height, q, covered, reduce: REDUCE, simT, frames, running: !!raf, sprites: NS, fx, tools, hand, heart, pets: EV.pet.length, drops: EV.tr.length }; },
      petOn(t) { ensure(t); evalPet(t); return PS.on; },
      pet: t => petNow(t), drop: t => dropNow(t),
      plan(t) { ensure(t); const i = lastBefore(EV.tr, t); if (i < 0) return null; const p = EV.tr[i]; return { t: p.t, end: p.end, tApp: p.tApp, tVan: p.tVan, piles: p.piles.map(q => ({ x: q.x, y: q.y, n: q.items.length, t0: q.t0, tEnd: q.tEnd })) }; },
      times(kind, until) { ensure(until); return EV[kind].filter(e => e.t <= until).map(e => e.t); },
      horse(t) { ensure(t); evalPet(t); evalHorse(t); return Object.assign({}, HS); },
      place(o) { Object.assign(PLACE, o); place(); },
      force(o) { FORCE = o; },
      clean(t) {                 // ためし用：お掃除の 道具と 山の 位置（なめらかさの 確かめ）
        ensure(t); const i = lastBefore(EV.tr, t); if (i < 0) return null; const P = EV.tr[i], tau = t - P.t; if (tau >= P.end || tau < P.tApp) return null;
        panAt(P, tau); broomAt(P, tau); const piles = P.piles.map(p => { pileAt(P, p, tau); if (PL.st === 3) { slotX(p.slot, PN.s * PN.op); return [PL.sx, PL.sy, 3]; } return [PL.x, PL.y, PL.st]; });
        return { pan: [PN.x, PN.y - PN.lift, PN.rot], broom: [BRS.x, BRS.y - BRS.lift, BRS.rot], piles };
      },
    };

    (async () => {
      try {
        P = { s: prog(VS_S, FS_S, ['aQ']), h: prog(VS_H, FS_H, ['aUV', 'aW0', 'aW1']) };
        quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
        const [bg, hs, trI, toI, mj, tgI] = await Promise.all([loadImg(B('bg.webp')), loadImg(B('horse.webp')), loadImg(B('trash.webp')), loadImg(B('tools.webp')),
          fetch(B('nemuri.json')).then(r => { if (!r.ok) throw new Error('nemuri.json'); return r.json(); }), loadImg(B('theme/tag.webp')).catch(() => null)]);
        MJ = mj; place();
        { const f = MJ.tools.floor.tpl; PANG = { ax: 63, ay: 212, out: f.out, slots: f.slots }; }
        TEX[0] = texOf(bg, false); TSZ[0] = [bg.width, bg.height];
        TEX[1] = texOf(trI, true); TSZ[1] = [trI.width, trI.height];
        TEX[2] = texOf(toI, true); TSZ[2] = [toI.width, toI.height];
        const fc = fxAtlas(tgI); TEX[3] = texOf(fc, true); TSZ[3] = [fc.width, fc.height];
        TEX[4] = texOf(hs, true); TSZ[4] = [hs.width, hs.height];
        // 馬の 網（格子）：点ごとに 動く 部分の 重み
        const m = MJ.mesh, gx = m.gx, gy = m.gy, uv = new Float32Array(gx * gy * 2);
        for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) { uv[(j * gx + i) * 2] = i / (gx - 1); uv[(j * gx + i) * 2 + 1] = j / (gy - 1); }
        const raw = atob(m.w), wb = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) wb[i] = raw.charCodeAt(i);
        const idx = new Uint16Array((gx - 1) * (gy - 1) * 6); let n = 0;
        for (let j = 0; j < gy - 1; j++) for (let i = 0; i < gx - 1; i++) { const a = j * gx + i, b = a + 1, c = a + gx, d = c + 1; idx[n++] = a; idx[n++] = c; idx[n++] = b; idx[n++] = b; idx[n++] = c; idx[n++] = d; }
        horse = { uv: gl.createBuffer(), w: gl.createBuffer(), ib: gl.createBuffer(), n };
        gl.bindBuffer(gl.ARRAY_BUFFER, horse.uv); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, horse.w); gl.bufferData(gl.ARRAY_BUFFER, wb, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, horse.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
        ready = true; msg.style.display = 'none'; Promise.resolve().then(() => { try { if (!ctl.dead && ctl.onReady) ctl.onReady(); } catch (e) { } });
        resize(); buildFrame(0); draw();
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
