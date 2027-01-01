

























































































































































const CBRules = (() => {
  'use strict';
  const NUMS = ['1', '2', '3', '4', '5', '6', '7'], KINDS = NUMS.concat(['k', 'm']);
  const TURNS = 5, HAND = 7, COPIES = 4;      
  const power = (k, rv) => (k === 'k' || k === 'm' ? 0 : rv ? 8 - +k : +k);      
  
  function compare(a, b, rv) {
    if (a === b) return 'clash';
    const pa = power(a, rv), pb = power(b, rv);
    return pa === pb ? 'tie' : pa < pb ? 0 : 1;
  }
  function shuffle(a, rng) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  
  const GEMS = ['m', 'k', '1', '3', '7'], GEM_W = { m: 1, k: 1, '1': 2, '3': 2, '7': 3 }, GEM_HAND = 6;
  const fullSet = () => { const a = []; NUMS.forEach(k => { for (let i = 0; i < COPIES; i++) a.push(k); }); a.push('k', 'm'); return a; };
  const mkP = () => ({ hand: [], set: null, wins: 0, known: [], eff: null, six: null, r7: 0, x7: 0, x3: 0, gems: [], gused: [], gturn: 0 });      
  const count = (hand, k) => hand.reduce((n, c) => n + (c.k === k ? c.tok || 1 : 0), 0);      
  const realN = hand => hand.reduce((n, c) => n + (c.tok ? 0 : 1), 0);                         
  const hasTok = (hand, k) => hand.some(c => c.tok && c.k === k);
  
  function pickW(hand, k, need) {
    const cs = hand.filter(c => c.k === k).sort((a, b) => (b.tok || 0) - (a.tok || 0)), out = []; let n = 0;
    for (const c of cs) { if (n >= need) break; out.push(c); n += c.tok || 1; }
    return n >= need ? out : null;
  }
  const cardEv = c => (c.tok ? { u: c.u, k: c.k, tok: c.tok } : { u: c.u, k: c.k });      
  const idx = (hand, u) => hand.findIndex(c => c.u === u);

  function newGame(rng, opt) {
    rng = rng || Math.random; opt = opt || {};
    const tn = Math.floor(+opt.turns);
    const S = { v: 6, full: !!opt.full, turn: 1, turns: tn >= 1 && tn <= 9 ? tn : TURNS, phase: 'set', uid: 0, deck: [], discard: [], p: [mkP(), mkP()], pend: null, win: null, last: null, res: null, rv: false, step: null, effN: 0 };      
    let rest = fullSet();
    const take = k => { const j = rest.indexOf(k); if (j < 0) throw new Error('card ' + k); rest.splice(j, 1); return k; };
    if (opt.hands) {
      const hs = opt.hands.map(h => h.map(take));
      let dk;
      if (opt.deck) { dk = opt.deck.map(take); shuffle(rest, rng); dk = dk.concat(rest); } else dk = shuffle(rest, rng);
      
      for (let i = 0; i < 2; i++) S.p[i].hand = hs[i].map(k => ({ u: ++S.uid, k }));
      S.deck = dk.slice().reverse().map(k => ({ u: ++S.uid, k }));
    } else if (opt.rig) {
      
      
      const must = [0, 1].map(i => (Array.isArray(opt.rig[i]) ? opt.rig[i] : []).slice(0, HAND).map(take));
      const dk = shuffle(rest, rng), hk = [must[0].slice(), must[1].slice()];
      for (let n = 0; n < HAND; n++) for (let i = 0; i < 2; i++) if (hk[i].length < HAND) hk[i].push(dk.pop());
      hk.forEach(h => shuffle(h, rng));
      const all = hk[0].length + hk[1].length + dk.length, ids = shuffle(Array.from({ length: all }, (_, j) => j + 1), rng); let q = 0;
      for (let i = 0; i < 2; i++) S.p[i].hand = hk[i].map(k => ({ u: ids[q++], k }));
      S.deck = dk.map(k => ({ u: ids[q++], k })); S.uid = all;
    } else {
      S.deck = shuffle(rest, rng).map(k => ({ u: ++S.uid, k }));
      for (let n = 0; n < HAND; n++) for (let i = 0; i < 2; i++) S.p[i].hand.push(S.deck.pop());      
    }
    const gl = Array.isArray(opt.gems) ? opt.gems : [], gu = Array.isArray(opt.gused) ? opt.gused : [];      
    [0, 1].forEach(i => { const g = Array.isArray(gl[i]) ? gl[i] : [], u = Array.isArray(gu[i]) ? gu[i] : []; S.p[i].gems = GEMS.filter(k => g.indexOf(k) >= 0); S.p[i].gused = S.p[i].gems.filter(k => u.indexOf(k) >= 0); });      
    S.gpub = !!opt.gpub;
    S.ev0 = []; startTurn(S, S.ev0);      
    return S;
  }

  const forget = (S, u) => { S.p.forEach(P => { const j = P.known.indexOf(u); if (j >= 0) P.known.splice(j, 1); }); };
  const learn = (P, u) => { if (P.known.indexOf(u) < 0) P.known.push(u); };
  
  const toss = (S, c, by, why) => { forget(S, c.u); S.discard.push(Object.assign({ u: c.u, k: c.k, by: by, why: why, turn: S.turn }, c.tok ? { tok: c.tok } : {})); };      

  
  const unseen = (P, Q) => Q.hand.filter(c => P.known.indexOf(c.u) < 0);
  
  
  
  
  
  function handOf(P, Q) {
    const kn = c => P.known.indexOf(c.u) >= 0;
    return Q.hand.map(c => (kn(c) ? cardEv(c) : { u: c.u, k: null }));
  }
  
  
  const STEPS = ['u5', 'u4'];
  
  function canStep(S, i, st) {
    const P = S.p[i], Q = S.p[1 - i], sc = P.set && !P.set.blind ? P.set.c.k : null;      
    if (st === 'u5') return sc === '5' && P.hand.length >= 1 && S.deck.length >= 1 && P.hand.some(c => dropOk(S, P, c));      
    if (st === 'u4') return sc === '4' && Q.hand.length >= 1;
    return false;
  }
  
  function dropOk(S, P, c) { return !!c && realN(P.hand) - (c.tok ? 0 : 1) >= S.turns - S.turn; }
  
  const can6 = (S, i) => { const P = S.p[i], Q = S.p[1 - i]; return count(P.hand, '6') >= 2 && unseen(P, Q).length >= 1; };
  
  
  const can7r = (S, i) => { const P = S.p[i]; return S.phase === 'set' && !P.set && !S.rv && P.x7 !== S.turn && count(P.hand, '7') >= 4 && realN(P.hand) - (hasTok(P.hand, '7') ? 0 : 1) >= S.turns - S.turn + 1; };      
  
  
  
  const canX7 = (S, i) => { const P = S.p[i]; return S.phase === 'set' && !P.set && P.x7 !== S.turn && P.r7 !== S.turn && count(P.hand, '7') >= 3 && S.deck.length >= 3; };
  
  
  
  
  
  const x3Pool = (S, i) => { const Q = S.p[1 - i]; return Q.hand.filter(c => !c.tok).map(c => c.u); };
  const canX3 = (S, i) => { const P = S.p[i]; return S.phase === 'set' && !P.set && P.x3 !== S.turn && count(P.hand, '3') >= 3 && P.hand.some(c => c.k === '3' && !c.tok) && x3Pool(S, i).length >= 1; };
  
  const can5 = (S, i) => { const P = S.p[i]; return !!P.set && !P.set.blind && P.set.c.k === '5' && P.hand.length >= 1 && S.deck.length >= 1 && P.hand.some(c => dropOk(S, P, c)); };
  
  const canGem = (S, i, g) => { const P = S.p[i]; return S.phase === 'set' && !P.set && GEMS.indexOf(g) >= 0 && P.gems.indexOf(g) >= 0 && P.gused.indexOf(g) < 0 && P.gturn !== S.turn && P.hand.length <= GEM_HAND; };
  
  
  function revWho(S, r) {
    if (r !== 0 && r !== 1) return null;
    const i = 1 - r, P = S.p[i], mk = P.set.c.k, wk = S.p[r].set.c.k;
    const hit = (mk === '1' && (wk === 'k' || wk === 'm')) || (mk === '2' && wk === '1');
    return hit && count(P.hand, mk) >= 2 && realN(P.hand) - (hasTok(P.hand, mk) ? 0 : 1) >= S.turns - S.turn ? i : null;      
  }

  function act(S, i, a, rng) {
    rng = rng || Math.random;
    const ev = [], bad = why => ({ ok: false, why: why, ev: [] });
    if (!S || (i !== 0 && i !== 1) || !a || typeof a !== 'object') return bad('arg');
    if (S.phase === 'end') return bad('end');
    const P = S.p[i], Q = S.p[1 - i];
    if (a.t === 'set') {                                 
      if (S.phase !== 'set' || P.set) return bad('set');
      const j = idx(P.hand, a.u); if (j < 0) return bad('card');
      const c = P.hand.splice(j, 1)[0];
      P.set = { c: c, up: false, blind: false, open: false, at: j };      
      ev.push({ e: 'set', who: i, u: c.u });
      if (S.p[0].set && S.p[1].set) afterSet(S, ev);
      return { ok: true, ev: ev };
    }
    if (a.t === 'gem') {                                 
      if (!canGem(S, i, a.g)) return bad('gem');
      const c = { u: ++S.uid, k: a.g, tok: GEM_W[a.g] };
      P.hand.push(c); P.gused.push(a.g); P.gturn = S.turn;
      if (S.gpub) learn(Q, c.u);                         
      ev.push({ e: 'gem', who: i, g: a.g, c: cardEv(c), pub: !!S.gpub });
      return { ok: true, ev: ev };
    }
    if (a.t === 'x7r') {                                 
      if (!can7r(S, i)) return bad('x7r');
      const sev = pickW(P.hand, '7', 4), drop = sev[0];      
      P.hand.splice(P.hand.indexOf(drop), 1); toss(S, drop, i, '7');
      sev.slice(1).forEach(c => learn(Q, c.u));          
      S.rv = true; P.r7 = S.turn;
      ev.push({ e: 'x7r', who: i, show: sev.map(c => c.u), drop: cardEv(drop) });
      return { ok: true, ev: ev };
    }
    if (a.t === 'x7') {                                  
      if (!canX7(S, i)) return bad('x7');
      P.x7 = S.turn; doX7(S, i, ev, rng);
      return { ok: true, ev: ev };
    }
    if (a.t === 'x3') {                                  
      if (!canX3(S, i)) return bad('x3');
      if (x3Pool(S, i).indexOf(a.pick) < 0) return bad('pick');
      P.x3 = S.turn; doX3(S, i, ev, a.pick);
      return { ok: true, ev: ev };
    }
    if (a.t === 'p6') {                                  
      if (S.phase !== 'six' || !P.six || P.six.done) return bad('p6');
      if (a.pick != null) {
        if (!P.six.can) return bad('e6');
        if (idx(Q.hand, a.pick) < 0 || P.known.indexOf(a.pick) >= 0) return bad('pick');      
        P.six.pick = a.pick;
      }
      P.six.done = true;
      ev.push({ e: 'sixd', who: i });
      if (S.p[0].six.done && S.p[1].six.done) resolveSix(S, ev);
      return { ok: true, ev: ev };
    }
    if (a.t === 'eff') {                                 
      if (S.phase !== 'eff' || !P.eff || P.eff.done) return bad('eff');
      const stp = P.eff.st, w = a.use && typeof a.use === 'object' ? a.use : {};
      if (w.x7r) return bad('e7r');                     
      if (w.p6 != null) return bad('e6');               
      if (w.x7 || w.x3) return bad(w.x7 ? 'e7' : 'e3');      
      const ask = { u5: w.u5 != null, u4: !!w.u4 }, NUM = { u5: 'e5', u4: 'e4' };
      for (const k of STEPS) if (ask[k] && k !== stp) return bad(NUM[k]);      
      if (stp === 'u5' && ask.u5 && !dropOk(S, P, P.hand[idx(P.hand, w.u5)])) return bad('drop');      
      P.eff.use = ask[stp]; P.eff.drop = stp === 'u5' && ask.u5 ? w.u5 : null; P.eff.done = true;
      ev.push({ e: 'effd', who: i });
      if (S.p[0].eff.done && S.p[1].eff.done) resolveStep(S, ev, rng);
      return { ok: true, ev: ev };
    }
    if (a.t === 'swap') {                                
      if (S.phase !== 'swap' || !S.pend || S.pend.who !== i) return bad('swap');
      const j = idx(P.hand, a.u); if (j < 0) return bad('card');
      const old = P.set.c, c = P.hand.splice(j, 1)[0];
      P.hand.push(old);
      P.set = { c: c, up: false, blind: false, open: false, at: j };
      S.pend = null;
      ev.push({ e: 'swap', who: i, u: c.u, back: old.u });
      
      if (can5(S, i)) { S.phase = 'u5'; S.pend = { type: 'u5', who: i }; ev.push({ e: 'ask5', who: i }); return { ok: true, ev: ev }; }
      open(S, ev);
      return { ok: true, ev: ev };
    }
    if (a.t === 'u5') {                                  
      if (S.phase !== 'u5' || !S.pend || S.pend.type !== 'u5' || S.pend.who !== i) return bad('u5');
      if (a.drop == null) ev.push({ e: 'u5skip', who: i });
      else {
        const d = idx(P.hand, a.drop); if (d < 0 || !can5(S, i) || !dropOk(S, P, P.hand[d])) return bad('drop');
        const five = P.set.c, drop = P.hand.splice(d, 1)[0];
        toss(S, five, i, '5'); toss(S, drop, i, '5');
        P.set = { c: S.deck.pop(), up: false, blind: true, open: false };
        ev.push({ e: 'u5', who: i, five: { u: five.u, k: five.k }, drop: cardEv(drop), sw: true });
      }
      S.pend = null;
      open(S, ev);
      return { ok: true, ev: ev };
    }
    if (a.t === 'k') {                                   
      if (S.phase !== 'pre' || !S.pend || S.pend.type !== 'k' || S.pend.who !== i) return bad('k');
      if (a.pick == null) ev.push({ e: 'kskip', who: i });
      else {
        const j = idx(Q.hand, a.pick); if (j < 0 || P.known.indexOf(a.pick) >= 0) return bad('pick');      
        learn(P, Q.hand[j].u);
        ev.push(Object.assign({ e: 'k', who: i, pick: Q.hand[j].u, k: Q.hand[j].k }, S.pend.tok ? { tok: 1 } : {}));
      }
      S.pend = null; S.phase = 'set';
      return { ok: true, ev: ev };
    }
    if (a.t === 'm') {                                   
      if (S.phase !== 'pre' || !S.pend || S.pend.type !== 'm' || S.pend.who !== i) return bad('m');
      if (a.drop == null) ev.push({ e: 'mskip', who: i });
      else {
        if (!Array.isArray(a.drop) || a.drop.length !== 2 || a.drop[0] === a.drop[1]) return bad('drop');
        const j0 = idx(P.hand, a.drop[0]), j1 = idx(P.hand, a.drop[1]); if (j0 < 0 || j1 < 0) return bad('drop');
        const out = [P.hand[j0], P.hand[j1]];
        P.hand = P.hand.filter(c => out.indexOf(c) < 0);
        out.forEach(c => { toss(S, c, i, 'm'); if (S.pend.tok) S.discard[S.discard.length - 1].wt = 1; });      
        const drew = []; while (drew.length < 2 && S.deck.length) drew.push(S.deck.pop());
        drew.forEach(c => P.hand.push(c));
        ev.push(Object.assign({ e: 'm', who: i, drop: out.map(c => ({ u: c.u, k: c.k })), drew: drew.map(c => ({ u: c.u, k: c.k })) }, S.pend.tok ? { tok: 1 } : {}));
      }
      S.pend = null; S.phase = 'set';
      return { ok: true, ev: ev };
    }
    if (a.t === 'rev') {                                 
      if (S.phase !== 'rev' || !S.pend || S.pend.type !== 'rev' || S.pend.who !== i) return bad('rev');
      let r = S.pend.res;
      if (a.use) {
        const k = P.set.c.k, kn = c => (Q.known.indexOf(c.u) >= 0 ? 1 : 0), tk = P.hand.find(c => c.tok && c.k === k);
        let drop, keep = null;
        if (tk) drop = tk;                               
        else {
          const same = P.hand.filter(c => c.k === k).sort((x, y) => kn(y) - kn(x) || x.u - y.u);      
          if (same.length < 2) return bad('rev');
          drop = same[0]; keep = same[1];
        }
        P.hand.splice(P.hand.indexOf(drop), 1); toss(S, drop, i, k);
        if (keep) learn(Q, keep.u);                      
        r = i;
        ev.push({ e: 'rev', who: i, k: k, show: keep ? [drop.u, keep.u] : [drop.u], drop: cardEv(drop), beat: Q.set.c.k });
      } else ev.push({ e: 'revskip', who: i });
      S.pend = null;
      score(S, r, !!a.use);
      ev.push({ e: 'fin', turn: S.turn, res: r, wins: [S.p[0].wins, S.p[1].wins], rev: !!a.use });
      endTurn(S, ev);
      return { ok: true, ev: ev };
    }
    return bad('type');
  }

  
  function afterSet(S, ev) { nextStep(S, ev, -1); }
  
  
  function nextStep(S, ev, from) {
    for (let k = from + 1; k < STEPS.length; k++) {
      const st = STEPS[k], c0 = canStep(S, 0, st), c1 = canStep(S, 1, st);
      if (!c0 && !c1) continue;
      S.phase = 'eff'; S.step = st; S.effN += 1;
      S.p[0].eff = { st: st, can: c0, done: !c0, use: false, drop: null };
      S.p[1].eff = { st: st, can: c1, done: !c1, use: false, drop: null };
      ev.push({ e: 'efft', st: st, has: [c0, c1], first: from < 0 });
      return;
    }
    S.step = null; S.p.forEach(P => { P.eff = null; });
    open(S, ev);
  }
  
  function resolveSix(S, ev) {
    [0, 1].forEach(i => {
      const P = S.p[i], Q = S.p[1 - i], pk = P.six ? P.six.pick : null;
      if (pk == null) { if (P.six && P.six.can) ev.push({ e: 'p6skip', who: i }); return; }      
      const j = idx(Q.hand, pk), six = P.hand.filter(c => c.k === '6').slice(0, 2);
      if (j < 0 || six.length < 2) { ev.push({ e: 'fizz', who: i, k: '6' }); return; }
      six.forEach(c => learn(Q, c.u));                    
      learn(P, Q.hand[j].u);
      ev.push({ e: 'p6', who: i, six: six.map(c => c.u), pick: Q.hand[j].u, k: Q.hand[j].k });
    });
    S.p.forEach(P => { P.six = null; });
    preKM(S, ev);
  }
  
  function doX7(S, i, ev, rng) {
    const P = S.p[i];
    const back = pickW(P.hand, '7', 3);              
    if (!back || S.deck.length < 3) { ev.push({ e: 'fizz', who: i, k: '7' }); return; }
    P.hand = P.hand.filter(c => back.indexOf(c) < 0);
    const drew = [S.deck.pop(), S.deck.pop(), S.deck.pop()];
    drew.forEach(c => P.hand.push(c));
    const tk = back.find(c => c.tok);                 
    back.forEach(c => { if (c.tok) toss(S, c, i, '7'); else { forget(S, c.u); S.deck.push({ u: ++S.uid, k: c.k }); } });      
    shuffle(S.deck, rng);
    ev.push(Object.assign({ e: 'x7', who: i, n: 3, drew: drew.map(c => ({ u: c.u, k: c.k })) }, tk ? { tok: tk.u, drop: cardEv(tk) } : {}));      
  }
  
  
  function doX3(S, i, ev, pickU) {
    const P = S.p[i], Q = S.p[1 - i];
    const three = pickW(P.hand, '3', 3), give = three && three.find(c => !c.tok), take = Q.hand.find(c => c.u === pickU && !c.tok);      
    if (!three || !give || !take) { ev.push({ e: 'fizz', who: i, k: '3' }); return; }
    P.hand.splice(P.hand.indexOf(give), 1); Q.hand.splice(Q.hand.indexOf(take), 1);
    P.hand.push(take); Q.hand.push(give);
    forget(S, give.u); forget(S, take.u);              
    three.filter(c => c !== give).forEach(c => learn(Q, c.u));        
    learn(P, give.u);                                  
    learn(Q, take.u);                                  
    ev.push({ e: 'x3', who: i, three: three.map(c => c.u), give: cardEv(give), take: cardEv(take) });
  }
  
  function resolveStep(S, ev, rng) {
    const st = S.step, U = S.p.map(P => (P.eff && P.eff.use ? P.eff : null));
    if (st === 'u5') [0, 1].forEach(i => {         
      const P = S.p[i]; if (!U[i]) return;
      const d = idx(P.hand, U[i].drop);
      if (d < 0 || !P.set || P.set.blind || P.set.c.k !== '5' || S.deck.length < 1) { ev.push({ e: 'fizz', who: i, k: '5' }); return; }
      const five = P.set.c, drop = P.hand.splice(d, 1)[0];
      toss(S, five, i, '5'); toss(S, drop, i, '5');
      P.set = { c: S.deck.pop(), up: false, blind: true, open: false };
      ev.push({ e: 'u5', who: i, five: { u: five.u, k: five.k }, drop: cardEv(drop) });
    });
    else if (st === 'u4') {                              
      const A = S.p[0], B = S.p[1], f0 = !!U[0] && !A.set.blind && A.set.c.k === '4', f1 = !!U[1] && !B.set.blind && B.set.c.k === '4';
      S.step = null; S.p.forEach(P => { P.eff = null; });
      if (f0 && f1) { A.set.up = B.set.up = true; ev.push({ e: 'first2' }); open(S, ev, true); return; }      
      if (f0 || f1) {
        const w = f0 ? 0 : 1, F = S.p[w], O = S.p[1 - w];
        F.set.up = true;
        ev.push({ e: 'first', who: w });
        if (O.hand.length >= 1) { S.phase = 'swap'; S.pend = { type: 'swap', who: 1 - w }; return; }
      }
      open(S, ev);
      return;
    }
    S.p.forEach(P => { P.eff = null; });
    nextStep(S, ev, STEPS.indexOf(st));
  }
  
  function open(S, ev, d4) {
    const c0 = S.p[0].set.c, c1 = S.p[1].set.c, r = d4 ? 'tie' : compare(c0.k, c1.k, S.rv), cs = [cardEv(c0), cardEv(c1)];      
    S.step = null; S.p.forEach(P => { P.set.up = true; P.set.blind = false; P.set.open = true; P.eff = null; });
    const rv = revWho(S, r);
    if (rv != null) {                                    
      S.phase = 'rev'; S.pend = { type: 'rev', who: rv, res: r };
      ev.push({ e: 'open', turn: S.turn, c: cs, res: r, wins: [S.p[0].wins, S.p[1].wins], rev: rv });
      return;
    }
    score(S, r, false, d4);
    ev.push(Object.assign({ e: 'open', turn: S.turn, c: cs, res: r, wins: [S.p[0].wins, S.p[1].wins] }, d4 ? { d4: true } : {}));
    endTurn(S, ev);
  }
  
  function score(S, r, rev, d4) {
    const c0 = S.p[0].set.c, c1 = S.p[1].set.c;
    if (r === 0 || r === 1) S.p[r].wins += 1;
    S.last = { turn: S.turn, c: [c0.k, c1.k], res: r, rev: !!rev, d4: !!d4 };
    
    S.win = null;
    if ((r === 0 || r === 1) && S.turn < S.turns) { const wc = r === 0 ? c0 : c1, wk = wc.k; if (wk === 'k' || wk === 'm') S.win = Object.assign({ type: wk, who: r }, wc.tok ? { tok: 1 } : {}); }      
  }
  function endTurn(S, ev) {
    S.p.forEach((P, i) => { if (P.set) { toss(S, P.set.c, i, 't'); P.set = null; } P.eff = null; });
    S.pend = null;
    ev.push({ e: 'clear' });
    S.p.forEach((P, i) => {                              
      const gone = P.hand.filter(c => c.tok); if (!gone.length) return;
      P.hand = P.hand.filter(c => !c.tok); gone.forEach(c => forget(S, c.u));
      ev.push({ e: 'tokgone', who: i, u: gone.map(c => c.u), k: gone.map(c => c.k), pub: !!S.gpub });
    });
    const a = S.p[0].wins, b = S.p[1].wins, left = S.turns - S.turn;      
    const early = !S.full && left > 0 && Math.abs(a - b) > left;      
    if (S.turn >= S.turns || early) {
      S.phase = 'end'; S.res = a > b ? 0 : b > a ? 1 : 'draw'; S.win = null; S.early = early ? S.turn : 0;
      ev.push(Object.assign({ e: 'end', wins: [a, b], res: S.res }, early ? { early: S.turn } : {}));      
      return;
    }
    S.turn += 1; S.phase = 'set';
    ev.push({ e: 'turn', n: S.turn });
    startTurn(S, ev);
  }
  
  
  function startTurn(S, ev) {
    S.phase = 'set';
    const c0 = can6(S, 0), c1 = can6(S, 1);
    if (c0 || c1) {
      S.phase = 'six';
      S.p[0].six = { can: c0, done: !c0, pick: null };
      S.p[1].six = { can: c1, done: !c1, pick: null };
      ev.push({ e: 'sixt', has: [c0, c1] });
      return;
    }
    preKM(S, ev);
  }
  
  function preKM(S, ev) {
    S.phase = 'set';
    const w = S.win; S.win = null;
    if (w) {
      const Wn = S.p[w.who], Ls = S.p[1 - w.who];
      if ((w.type === 'k' && unseen(Wn, Ls).length >= 1) || (w.type === 'm' && Wn.hand.length >= 2 && S.deck.length >= 1)) {      
        S.phase = 'pre'; S.pend = Object.assign({ type: w.type, who: w.who }, w.tok ? { tok: 1 } : {});      
        ev.push(Object.assign({ e: 'pre', who: w.who, type: w.type }, w.tok ? { tok: 1 } : {}));
      }
    }
  }

  
  function view(S, i) {
    const P = S.p[i], Q = S.p[1 - i];
    const setOf = (X, mine) => {                         
      if (!X.set) return null;
      const c = X.set.c, o = { u: c.u, k: null, up: X.set.up, blind: X.set.blind, open: !!X.set.open };
      if (mine) o.k = X.set.blind ? null : c.k;
      else if (X.set.up || X.set.open) o.k = c.k;
      if (o.k != null && c.tok) o.tok = c.tok;      
      return o;
    };
    const st = S.phase === 'eff' && P.eff && !P.eff.done && P.eff.can ? P.eff.st : null;      
    const hide5 = S.phase === 'u5' && !!S.pend && S.pend.who !== i;      
    return {
      v: 4, me: i, turn: S.turn, turns: S.turns, phase: hide5 ? 'swap' : S.phase, deckN: S.deck.length, rv: !!S.rv,      
      discard: S.discard.map(d => Object.assign({ k: d.k, mine: d.by === i, why: d.why, turn: d.turn }, d.tok ? { tok: d.tok } : {}, d.wt ? { wt: 1 } : {})),
      my: { hand: P.hand.map(c => Object.assign({ u: c.u, k: c.k, seen: Q.known.indexOf(c.u) >= 0 }, c.tok ? { tok: c.tok } : {})), set: setOf(P, true), wins: P.wins,
        gem: P.gems.length ? { list: P.gems.slice(), used: P.gused.slice(), can: GEMS.filter(g => canGem(S, i, g)), now: P.gturn === S.turn } : null },      
      op: { hand: handOf(P, Q), set: setOf(Q, false), wins: Q.wins, gem: S.gpub && Q.gems.length ? { list: Q.gems.slice(), used: Q.gused.slice() } : null },      
      can: { set: S.phase === 'set' && !P.set, x7r: can7r(S, i), x7: canX7(S, i), x3: canX3(S, i), x3p: canX3(S, i) ? x3Pool(S, i) : [], gem: GEMS.filter(g => canGem(S, i, g)), eff: st ? { e6: false, e7: false, e3: false, e5: st === 'u5', e4: st === 'u4', st: st, n: S.effN } : null,      
        six: S.phase === 'six' && !!P.six && !P.six.done && P.six.can ? { n: S.turn } : null },      
      pend: S.pend ? Object.assign({ type: hide5 ? 'swap' : S.pend.type, mine: S.pend.who === i }, S.pend.tok ? { tok: 1 } : {}) : null,      
      wait: (S.phase === 'set' && !!P.set && !Q.set) || (S.phase === 'eff' && !!P.eff && P.eff.done && !!Q.eff && !Q.eff.done) || (S.phase === 'six' && !!P.six && P.six.done && !!Q.six && !Q.six.done) || (!!S.pend && S.pend.who !== i),
      last: S.last ? { turn: S.last.turn, c: i === 0 ? S.last.c.slice() : [S.last.c[1], S.last.c[0]], res: S.last.res === 0 || S.last.res === 1 ? (S.last.res === i ? 'win' : 'lose') : S.last.res, rev: !!S.last.rev, d4: !!S.last.d4 } : null,
      res: S.phase === 'end' ? (S.res === 'draw' ? 'draw' : S.res === i ? 'win' : 'lose') : null,
      early: S.phase === 'end' && S.early ? S.early : 0      
    };
  }

  
  function evFor(ev, i) {
    return ev.filter(x => !((x.e === 'ask5' || x.e === 'u5skip' || (x.e === 'gem' && !x.pub)) && x.who !== i)).map(x => {      
      const o = { e: x.e };
      if (x.who != null) o.me = x.who === i;
      if (x.e === 'x7') { o.n = x.n; if (x.who === i) o.drew = x.drew; if (x.tok) { o.tok = x.tok; o.drop = x.drop; } }      
      else if (x.e === 'gem') { o.g = x.g; o.c = x.c; }      
      else if (x.e === 'tokgone') { o.u = x.u; if (x.who === i || x.pub) o.k = x.k; }      
      else if (x.e === 'x7r') { o.show = x.show; o.drop = x.drop; }      
      else if (x.e === 'set' || x.e === 'swap') { if (x.who === i) { o.u = x.u; if (x.back != null) o.back = x.back; } }
      else if (x.e === 'efft') { o.mine = x.has[i]; if (x.has[i]) o.st = x.st; o.first = !!x.first; if (x.first) o.other = x.has[1 - i]; }      
      else if (x.e === 'sixt') { o.mine = x.has[i]; o.other = x.has[1 - i]; }      
      else if (x.e === 'p6') { o.six = x.six; o.pick = x.pick; if (x.who === i) o.k = x.k; }
      else if (x.e === 'u5') { o.five = x.five; o.drop = x.drop; }
      else if (x.e === 'x3') { o.three = x.three; o.give = x.give; o.take = x.take; }      
      else if (x.e === 'fizz') o.k = x.k;
      else if (x.e === 'open') { o.turn = x.turn; o.my = x.c[i]; o.op = x.c[1 - i]; o.res = x.res === 0 || x.res === 1 ? (x.res === i ? 'win' : 'lose') : x.res; o.wins = [x.wins[i], x.wins[1 - i]]; if (x.rev != null) o.rev = x.rev === i ? 'me' : 'op'; if (x.d4) o.d4 = true; }      
      else if (x.e === 'rev') { o.k = x.k; o.show = x.show; o.drop = x.drop; o.beat = x.beat; }      
      else if (x.e === 'fin') { o.turn = x.turn; o.res = x.res === i ? 'win' : 'lose'; o.wins = [x.wins[i], x.wins[1 - i]]; o.rev = !!x.rev; }
      else if (x.e === 'pre') { o.type = x.type; if (x.tok) o.tok = 1; }
      else if (x.e === 'k') { o.pick = x.pick; if (x.who === i) o.k = x.k; if (x.tok) o.tok = 1; }      
      else if (x.e === 'm') { o.drop = x.drop; o.n = x.drew.length; if (x.who === i) o.drew = x.drew; if (x.tok) o.tok = 1; }
      else if (x.e === 'turn') o.n = x.n;
      else if (x.e === 'end') { o.wins = [x.wins[i], x.wins[1 - i]]; o.res = x.res === 'draw' ? 'draw' : x.res === i ? 'win' : 'lose'; if (x.early) o.early = x.early; }      
      return o;
    });
  }

  
  function legal(S, i) {
    const v = view(S, i), out = [];
    if (v.can.set) out.push('set');
    if (v.can.x7r) out.push('x7r');                     
    if (v.can.x7) out.push('x7');                       
    if (v.can.x3) out.push('x3');
    if (v.can.gem && v.can.gem.length) out.push('gem');      
    if (v.can.eff) out.push('eff');
    if (v.can.six) out.push('p6');                      
    if (v.pend && v.pend.mine) out.push(v.pend.type);
    return out;
  }

  return { NUMS, KINDS, TURNS, HAND, COPIES, STEPS, GEMS, GEM_W, GEM_HAND, power, compare, shuffle, newGame, act, view, evFor, legal };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = CBRules;

;






























const CBCpu = (() => {
  'use strict';
  const power = (k, rv) => (k === 'k' || k === 'm' ? 0 : rv ? 8 - +k : +k);      
  const byStrong = (hand, rv) => hand.slice().sort((a, b) => power(a.k, rv) - power(b.k, rv) || a.u - b.u);      
  const pick = (a, rng) => a[Math.floor(rng() * a.length)];
  
  function x3Pick(v, rng) {
    const rv = !!v.rv, ok = c => v.can.x3p.indexOf(c.u) >= 0;
    const vis = v.op.hand.filter(c => c.k != null && !c.tok && ok(c)).sort((a, b) => power(a.k, rv) - power(b.k, rv) || a.u - b.u);
    const back = v.op.hand.filter(c => c.k == null && ok(c));
    if (vis.length && power(vis[0].k, rv) <= 2) return vis[0].u;      
    if (back.length) return pick(back, rng).u;                         
    return vis.length ? vis[0].u : pick(v.can.x3p, rng);               
  }

  function decide(v, rng) {
    rng = rng || Math.random;
    if (!v || v.phase === 'end') return null;
    const hand = v.my.hand, opHand = v.op.hand, rv = !!v.rv, P = k => power(k, rv), byS = h => byStrong(h, rv);
    if (v.pend && v.pend.mine) {
      if (v.pend.type === 'swap') {
        const s = byS(hand), win = s.filter(c => P(c.k) < P('4'));
        if (win.length) return { t: 'swap', u: win[win.length - 1].u };
        const four = s.find(c => c.k === '4'); if (four) return { t: 'swap', u: four.u };
        const five = s.find(c => c.k === '5'); if (five && hand.length - 1 >= v.turns - v.turn && v.deckN >= 1) return { t: 'swap', u: five.u };      
        return { t: 'swap', u: s[s.length - 1].u };
      }
      if (v.pend.type === 'u5') { const s = byS(hand), tk = hand.find(c => c.tok); return { t: 'u5', drop: tk ? tk.u : s.length ? s[s.length - 1].u : null }; }      
      if (v.pend.type === 'k') {
        const un = opHand.filter(c => c.k == null);
        return { t: 'k', pick: un.length ? pick(un, rng).u : null };
      }
      if (v.pend.type === 'm') {
        const s = byS(hand);
        return { t: 'm', drop: [s[s.length - 1].u, s[s.length - 2].u] };
      }
      if (v.pend.type === 'rev') return { t: 'rev', use: true };      
      return null;
    }
    if (v.can.six) {                                     
      const un = opHand.filter(x => x.k == null);
      return { t: 'p6', pick: un.length ? pick(un, rng).u : null };
    }
    if (v.can.eff) {                                     
      const c = v.can.eff, s = byS(hand);
      if (c.e5) { const weak = hand.find(x => x.tok) || s[s.length - 1]; return { t: 'eff', use: weak ? { u5: weak.u } : {} }; }      
      if (c.e4) return { t: 'eff', use: (v.turn >= v.turns ? true : v.turn >= 2 ? rng() < 0.5 : false) ? { u4: true } : {} };
      return { t: 'eff', use: {} };
    }
    if (v.phase !== 'set' || !v.can.set) return null;
    if (v.can.x7r) return { t: 'x7r' };                 
    if (v.can.x7 && !rv) return { t: 'x7' };            
    if (v.can.x3 && v.can.x3p.length && rng() < (v.turn >= 2 ? 0.55 : 0.35)) return { t: 'x3', pick: x3Pick(v, rng) };      
    const s = byS(hand), left = v.turns - v.turn + 1;          
    const top = s.slice(0, Math.min(left, s.length));
    if (hand.length - 2 >= v.turns - v.turn && hand.length - 1 >= 1 && v.deckN >= 1) {          
      const third = top[top.length - 1], five = s.find(x => x.k === '5');
      if (five && P(third.k) >= P('5')) return { t: 'set', u: five.u };
    }
    const knownOp = opHand.filter(x => x.k != null).map(x => x.k);
    let cand = top.filter(x => x.k === 'k' || x.k === 'm' || knownOp.indexOf(x.k) < 0);
    if (!cand.length) cand = top;
    return { t: 'set', u: pick(cand, rng).u };
  }
  return { decide };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = CBCpu;

;

















































const CBNet = (() => {
  'use strict';
  const R = CBRules, PROTO = 15, MAXLEN = 20000;      
  
  const STAKE_MAX = 100;                               
  function stakeOf(k) {
    const e = Math.max(0, Math.min(STAKE_MAX, Math.floor(+(k && k.e) || 0)));
    const w = Math.max(e, Math.min(e * 2, Math.floor(+(k && k.w) || 0)));
    return { e: e, w: e > 0 ? w : 0 };
  }
  
  const gmOf = o => ({ on: !!o && o.on === true });
  const say = (m, k, v) => { try { if (typeof m[k] === 'function') m[k](v); } catch (e) {   } };
  
  const DZID = /^[a-z0-9]{1,12}$/;
  const DZTOK = ['t1', 't3', 't7', 'tm', 'tk'];      
  function dzOf(d) {
    const o = { b: '', f: {} };
    if (!d || typeof d !== 'object') return o;
    if (typeof d.b === 'string' && DZID.test(d.b)) o.b = d.b;
    const f = d.f && typeof d.f === 'object' ? d.f : {};
    R.KINDS.concat(DZTOK).forEach(k => { if (Object.prototype.hasOwnProperty.call(f, k) && typeof f[k] === 'string' && DZID.test(f[k])) o.f[k] = f[k]; });      
    return o;
  }

  
  
  const SAFE = /^[A-Za-z0-9_-]{0,24}$/, BAD = {}, MIN_SETS = 3;
  let minSets = MIN_SETS;                              
  function clean(v, d) {
    if (v === null || typeof v === 'boolean') return v;
    if (typeof v === 'number') return isFinite(v) && Math.abs(v) <= 1e6 ? v : BAD;
    if (typeof v === 'string') return SAFE.test(v) ? v : BAD;
    if (typeof v !== 'object' || d >= 8) return BAD;
    if (Array.isArray(v)) {
      if (v.length > 64) return BAD;
      const a = [];
      for (let i = 0; i < v.length; i++) { const x = clean(v[i], d + 1); if (x === BAD) return BAD; a.push(x); }
      return a;
    }
    const ks = Object.keys(v), o = {};
    if (ks.length > 48) return BAD;
    for (let i = 0; i < ks.length; i++) {
      const k = ks[i]; if (!SAFE.test(k) || k === '__proto__' || k === 'constructor' || k === 'prototype') return BAD;
      const x = clean(v[k], d + 1); if (x === BAD) return BAD;
      o[k] = x;
    }
    return o;
  }
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  
  const viewOk = v => isObj(v) && isObj(v.my) && isObj(v.op) && isObj(v.can) && Array.isArray(v.my.hand) && Array.isArray(v.op.hand) && Array.isArray(v.discard);
  const evOk = ev => Array.isArray(ev) && ev.every(x => isObj(x) && typeof x.e === 'string' && x.e.length > 0);

  
  
  function parent(kind, rng, mkSeat, opt) {
    let S = null, seat = null, n = 0, alive = true;
    const m = { kind: kind, me: 0, onUpdate: null, onState: null, wantAgain: [false, false] };
    function push(ev) {
      n += 1;
      say(m, 'onUpdate', { n: n, ev: R.evFor(ev, 0), view: R.view(S, 0) });
      if (seat) seat.up({ n: n, ev: R.evFor(ev, 1), view: R.view(S, 1) });
    }
    function apply(i, a) {
      if (!alive || !S) return { ok: false, why: 'off' };
      const r = R.act(S, i, a, rng);
      if (r.ok) push(r.ev);
      return { ok: r.ok, why: r.why };
    }
    m.start = () => {                                   
      if (!alive) return;
      S = R.newGame(rng, opt); m.wantAgain = [false, false]; n = 0;
      const ev0 = S.ev0 || []; delete S.ev0;            
      push([{ e: 'deal' }].concat(ev0));
    };
    m.act = a => Promise.resolve(apply(0, a));
    m.setOpt = o => { opt = o; };                     
    m.idle = () => { if (seat && seat.idle) seat.idle(); };
    m.again = () => {                                   
      if (!alive || !S || S.phase !== 'end') return;
      m.wantAgain[0] = true; if (seat && seat.again) seat.again();
      if (m.wantAgain[1]) m.start();
    };
    m.leave = () => { if (!alive) return; alive = false; if (seat) seat.stop(true); };
    m._ = { state: () => S, apply: apply, seatAgain: () => { m.wantAgain[1] = true; if (m.wantAgain[0]) m.start(); else say(m, 'onState', 'again'); }, end: why => { if (!alive) return; alive = false; if (seat) seat.stop(false); say(m, 'onState', why); } };
    seat = mkSeat(m);
    return m;
  }

  
  function cpu(rng, think, opt) {
    rng = rng || Math.random;
    return parent('cpu', rng, m => {
      let last = null, timer = 0, stopped = false;
      const go = () => {
        timer = 0; if (stopped || !last) return;
        const a = CBCpu.decide(last, rng); if (!a) return;
        m._.apply(1, a);
      };
      return {
        up: u => { last = u.view; },
        
        idle: () => { if (stopped || timer || !last || !CBCpu.decide(last, () => 0.5)) return; timer = setTimeout(go, think ? think(last) : 700 + Math.floor(rng() * 900)); },
        again: () => { m.wantAgain[1] = true; },
        stop: () => { stopped = true; clearTimeout(timer); }
      };
    }, opt);
  }

  
  
  function host(link, rng, opt, stake, dz, gm) {
    rng = rng || Math.random;
    const stk = stakeOf(stake), myDz = dzOf(dz), gmv = gmOf(gm);
    const mm = parent('host', rng, m => {
      let hello = false, joined = false, closed = false, want = false;
      const send = o => { if (!closed) link.send(JSON.stringify(o)); };
      
      const deal = m.start; m.start = () => { want = true; if (joined) deal(); };
      link.onText = txt => {
        if (closed || typeof txt !== 'string' || txt.length > MAXLEN) return;
        let o; try { o = JSON.parse(txt); } catch (e) { return; }
        if (!o || typeof o !== 'object') return;
        if (o.t === 'hello') { if (o.v !== PROTO) { send({ t: 'hello', v: PROTO }); m._.end('ver'); return; } if (!hello) { hello = true; m.opDz = dzOf(o.dz); send({ t: 'hello', v: PROTO, stake: stk, dz: myDz, gm: gmv }); say(m, 'onState', 'ready'); } return; }
        if (!hello) return;
        if (o.t === 'join') {                           
          const k = stakeOf(o.stake);
          if (!joined && k.e === stk.e && k.w === stk.w) {
            joined = true;
            if (gmv.on) m.setOpt(Object.assign({}, opt || {}, { gems: [R.GEMS.slice(), R.GEMS.slice()], gpub: true }));      
            say(m, 'onState', 'joined'); if (want) deal();
          }
          return;
        }
        if (o.t === 'bye') { m._.end('bye'); return; }
        if (!joined) return;
        if (o.t === 'act') {                            
          const a = clean(o.a, 0); let r;
          try { r = a === BAD || !isObj(a) ? { ok: false, why: 'arg' } : m._.apply(1, a); } catch (e) { r = { ok: false, why: 'err' }; }
          send({ t: 'ack', id: typeof o.id === 'number' && isFinite(o.id) ? o.id : 0, ok: r.ok, why: r.why });
        } else if (o.t === 'again') m._.seatAgain();
      };
      link.onLost = () => { if (!closed) m._.end('lost'); };
      return {
        up: u => send({ t: 'up', n: u.n, ev: u.ev, view: u.view }),
        again: () => send({ t: 'again' }),
        stop: mine => { if (closed) return; if (mine) send({ t: 'bye' }); closed = true; setTimeout(() => { try { link.close(); } catch (e) {   } }, mine ? 250 : 0); }
      };
    }, opt);
    mm.stake = stk; mm.opDz = null; mm.gm = gmv;
    return mm;
  }

  
  
  
  function guest(link, dz, opt) {
    const net = !!(opt && opt.net);
    let alive = true, id = 0, hello = false, sets = 0;      
    let joined = false, over = false, again = false;      
    const wait = new Map(), myDz = dzOf(dz);
    const m = { kind: net ? 'net' : 'guest', me: 1, onUpdate: null, onState: null, onFin: null, stake: null, opDz: null, gm: null };      
    const send = o => { if (alive) link.send(JSON.stringify(o)); };
    const end = why => { if (!alive) return; alive = false; const fs = Array.from(wait.values()); wait.clear(); fs.forEach(f => f({ ok: false, why: 'off' })); try { link.close(); } catch (e) {   } say(m, 'onState', why); };
    link.onText = txt => {
      if (!alive || typeof txt !== 'string' || txt.length > MAXLEN) return;
      let o; try { o = JSON.parse(txt); } catch (e) { return; }
      if (!o || typeof o !== 'object') return;
      if (o.t === 'hello') { if (o.v !== PROTO) end('ver'); else if (!hello) { hello = true; m.stake = stakeOf(o.stake); m.opDz = dzOf(o.dz); m.gm = gmOf(o.gm); say(m, 'onState', 'ready'); say(m, 'onState', 'stake'); } }      
      else if (o.t === 'fin' && net) { const r = o.res === 'win' || o.res === 'lose' || o.res === 'void' ? o.res : null; if (r) { over = true; say(m, 'onFin', { res: r, why: typeof o.why === 'string' && SAFE.test(o.why) ? o.why : '' }); } }      
      else if (o.t === 'up') {
        
        const ev = clean(o.ev, 0), view = clean(o.view, 0);
        if (net && (!hello || !joined)) return;      
        if (!hello || !joined || ev === BAD || view === BAD || !evOk(ev) || !viewOk(view)) return end('bad');      
        
        
        for (let i = 0; i < ev.length; i++) {
          if (ev[i].e === 'deal') { if (over && !again && !net) return end('bad'); over = false; again = false; sets = 0; }
          else if (ev[i].e === 'end') { if (!net && (over || sets < minSets)) return end('bad'); over = true; sets = 0; }
        }
        say(m, 'onUpdate', { n: typeof o.n === 'number' && isFinite(o.n) ? o.n : 0, ev: ev, view: view });
      } else if (o.t === 'ack') { const f = wait.get(o.id); if (f) { wait.delete(o.id); f({ ok: o.ok === true, why: typeof o.why === 'string' && SAFE.test(o.why) ? o.why : '' }); } }
      else if (o.t === 'again') say(m, 'onState', 'again');
      else if (o.t === 'bye') end('bye');
    };
    link.onLost = () => end('lost');
    m.start = () => send({ t: 'hello', v: PROTO, dz: myDz });
    m.join = () => { if (hello && m.stake) { joined = true; send({ t: 'join', stake: m.stake }); } };      
    m.act = a => new Promise(ok => {
      if (!alive) return ok({ ok: false, why: 'off' });
      id += 1; wait.set(id, ok);
      if (a && a.t === 'set') sets += 1;               
      send({ t: 'act', id: id, a: a });
    });
    m.idle = () => { };
    m.again = () => { if (over) again = true; send({ t: 'again' }); };
    m.leave = () => { if (!alive) return; send({ t: 'bye' }); alive = false; setTimeout(() => { try { link.close(); } catch (e) {   } }, 250); };
    return m;
  }

  
  
  
  
  
  function serverLink(call, mid, opt) {
    opt = opt || {};
    const every = opt.every || 900, lostMs = opt.lost || 30000, now = opt.now || (() => Date.now());
    let k = 0, closed = false, tm = 0, failAt = 0, chain = Promise.resolve();
    const link = { onText: null, onLost: null, onGone: null, onDone: null, slow: false, mid, send: txt => { if (closed) return; chain = chain.then(() => go({ op: 's', mid, m: String(txt) })); },
      close: () => { closed = true; clearTimeout(tm); }, get k() { return k; } };
    async function go(body) {
      let r = null;
      try { r = await call(Object.assign({}, body, { k })); } catch (e) { r = null; }
      if (closed) return;
      if (!r || r.ok !== true) {
        if (r && (r.why === 'none' || r.why === 'mid')) { closed = true; clearTimeout(tm); if (link.onLost) link.onLost(); return; }      
        if (!failAt) failAt = now();
        else if (now() - failAt > lostMs) { closed = true; clearTimeout(tm); if (link.onLost) link.onLost(); }
        return;
      }
      failAt = 0;
      (Array.isArray(r.m) ? r.m : []).forEach(x => {
        if (closed || !Array.isArray(x) || typeof x[0] !== 'number' || typeof x[1] !== 'string' || x[0] <= k) return;
        k = x[0]; if (link.onText) link.onText(x[1]);
      });
      if (!closed && link.onGone) link.onGone(Math.max(0, Math.floor(+r.gone || 0)));
      if (!closed && r.done && link.onDone) link.onDone(String(r.done));      
    }
    async function loop() { if (closed) return; chain = chain.then(() => go({ op: 'p', mid })); await chain; if (!closed) tm = setTimeout(loop, link.slow ? every * 3 : every); }      
    tm = setTimeout(loop, 0);
    return link;
  }

  
  
  
  function nativeRoom() {
    const N = window.TengelNative;
    let link = null, done = null, fail = null, onStep = null, live = false;
    function onNative(e) {
      const d = e.detail; if (!d || d.name !== 'room' || !live) return;
      const p = d.payload || {};
      if (p.ev === 'state') {
        if (p.state === 'connected' && done) {
          link = { send: txt => { N.call('room', { op: 'send', data: txt }).catch(() => { }); }, onText: null, onLost: null, close: () => { stop(); } };
          const ok = done; done = fail = null; ok(link);
        } else if (p.state === 'idle' && link) { const l = link; link = null; if (l.onLost) l.onLost(); }
        else if (onStep && (p.state === 'hosting' || p.state === 'searching')) onStep('wait');
        else if (onStep && p.state === 'connecting') onStep('found');
      } else if (p.ev === 'data' && link && link.onText) link.onText(String(p.data || ''));
      else if (p.ev === 'error' && fail) { const ng = fail; done = fail = null; stop(); ng(new Error(p.why || 'room')); }
    }
    function stop() { if (!live) return; live = false; if (window.__roomStop === stop) window.__roomStop = null; document.removeEventListener('tengel:native', onNative); if (N) N.call('room', { op: 'stop' }).catch(() => { }); }
    return {
      open: (mode, room, step) => new Promise((ok, ng) => {
        if (!N || !window.__NATIVE) return ng(new Error('none'));
        if (window.__roomStop) window.__roomStop();      
        window.__roomStop = stop; onStep = step || null; done = ok; fail = ng; live = true;
        document.addEventListener('tengel:native', onNative);
        N.call('room', { op: mode === 'host' ? 'host' : 'join', room: String(room) }).then(r => { if (!r || !r.ok) { const f = fail; done = fail = null; stop(); if (f) f(new Error((r && r.why) || 'room')); } })
          .catch(e => { const f = fail; done = fail = null; stop(); if (f) f(e); });
      }),
      cancel: () => { const f = fail; done = fail = null; stop(); if (f) f(new Error('cancel')); }
    };
  }

  return { PROTO, STAKE_MAX, MIN_SETS, stakeOf, dzOf, gmOf, clean: v => { const x = clean(v, 0); return x === BAD ? undefined : x; }, cpu, host, guest, nativeRoom, serverLink,
    _t: { get minSets() { return minSets; }, set minSets(n) { minSets = Math.max(0, Math.floor(+n || 0)); } } };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = CBNet;

;











































































































































































const CBApp = (() => {
  'use strict';
  const R = CBRules, SK = 'tengel.cb';
  
  
  
  
  
  const TK_BONUS = [[3, 1], [5, 2]];
  const tkBonus = streak => TK_BONUS.reduce((a, t) => a + (streak > 0 && streak % t[0] === 0 ? t[1] : 0), 0);
  
  const COIN = { win: 2, bonus: [[3, 6], [5, 10]], day: 2, day7: 10, max: 9999 };
  const coinBonus = streak => COIN.bonus.reduce((a, t) => a + (streak > 0 && streak % t[0] === 0 ? t[1] : 0), 0);      
  const coinFor = streak => COIN.win + coinBonus(streak);
  
  
  
  
  const PT_STREAK = [[4, 400], [6, 800]], PT_EACH = [7, 300];
  const ptBonus = n => (n >= PT_EACH[0] ? PT_EACH[1] : (PT_STREAK.find(t => t[0] === n) || [0, 0])[1]);
  const ptNext = n => { const t = PT_STREAK.find(x => x[0] > n); return t ? [t[0] - n, t[1]] : [1, PT_EACH[1]]; };      
  const ptRule = () => `コンピュータに${PT_STREAK.map(t => `<b>${t[0]}</b>連勝で<b>${t[1]}P</b>`).join('・')}・<b>${PT_EACH[0]}</b>連勝から1勝ごとに<b>${PT_EACH[1]}P</b>`;
  
  const nwJoin = a => a.map(x => `<span class="nw">${x}</span>`).join('・');
  const tkRule = () => nwJoin(TK_BONUS.map((t, i) => `${i ? '' : 'コンピュータに'}<b>${t[0]}</b>連勝ごとに調査隊切符 <b>${t[1]}</b>枚`));
  const ptRuleMs = () => nwJoin(PT_STREAK.map((t, i) => `${i ? '' : 'コンピュータに'}<b>${t[0]}</b>連勝で<b>${t[1]}P</b>`).concat(`<b>${PT_EACH[0]}</b>連勝から1勝ごとに<b>${PT_EACH[1]}P</b>`));
  const coinMs = () => `<span class="nw">コンピュータに勝つと${COIN.win}枚</span><span class="nw">（${COIN.bonus.map(t => `${t[0]}連勝 ＋${t[1]}枚`).join('・')}）</span><br>`
    + `<span class="nw">毎日のログインボーナスで${COIN.day}枚</span><span class="nw">（7日目 ＋${COIN.day7}枚）</span>`;
  const GK = 'tengel.cbgift';                         
  
  
  const MS = { cpu: [[3, 30], [5, 60], [6, 90], [7, 120], [8, 150], [9, 200], [10, 300]] };
  
  const QMS = [[3, [[3, 30], [5, 60], [6, 90]]], [4, [[3, 50], [5, 100], [6, 150]]], [5, [[3, 90], [5, 180], [6, 270]]]];
  const QMS_K = QMS.reduce((a, t) => a.concat(t[1].map(w => `g${t[0]}w${w[0]}`)), []);
  const MS_WHO = { cpu: 'コンピュータ', q: '決戦調査' }, MS_ALL = MS.cpu.length + QMS_K.length;
  const nowD = () => (typeof CBApp._now === 'function' ? CBApp._now() : new Date(window.TengelClock ? window.TengelClock.now() : Date.now()));      
  const monthKey = d => { const x = d || nowD(); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0'); };
  const COINI = '<img class="cbci" src="cb_coin.webp" alt="">';      
  
  
  const NT = [[99, 5, 3], [66, 5, 2], [33, 5, 1], [9, 2, 3], [6, 2, 2], [0, 2, 1]], NT_N = 198;
  function ntDraw() { let k = randInt(NT_N); for (const [d, x, n] of NT) { const w = d ? NT_N / d : NT_N; if (k < w) return { x: x, n: n, d: d }; k -= w; } return { x: 2, n: 1, d: 0 }; }
  const CT_NAME = 'バトルコイン増幅チケット';
  const NAMES = { k: '神様馬', m: '幻の馬' };
  
  
  const GEMS = { m: { n: '幻影のアメジスト', t: '幻の馬トークン' }, k: { n: '日輪の黄金石', t: '神様馬トークン' }, 1: { n: '双炎のルビー', t: '1トークン' }, 3: { n: '双葉のエメラルド', t: '3トークン' }, 7: { n: '三峰の翡翠', t: '7トークン' } };
  const GEM_SLOT = [[7.99, 11.24, 16.55, 69.38], [25.44, 11.24, 15.93, 69.38], [42.13, 11.24, 15.65, 69.38], [59.1, 11.24, 15.37, 69.38], [75.93, 11.24, 16.55, 69.38]];      
  const gemPic = g => `cb_gm_${g}.webp`;
  const nameOf = k => (typeof k === 'string' && k.length === 2 && k[0] === 't' && GEMS[k[1]] ? GEMS[k[1]].t : NAMES[k] || String(k));      
  const TOKP = { m: 'tm', k: 'tk', 1: 't1', 3: 't3', 7: 't7' }, tokP = k => TOKP[k] || 't' + k;      
  const kmN = (k, tok) => (k === 'k' ? '神様馬' : '幻の馬') + (tok ? 'トークン' : '');      
  const picK = c => (!c || c.k == null ? null : c.tok ? tokP(c.k) : c.k);      
  const headOf = w => (w > 1 ? `（1枚で${w}頭分）` : '');
  
  
  const BACK_COST = 300;      
  const FACES = [['k', 'ka', '朱の鳥居'], ['k', 'kb', '天空の神殿'], ['m', 'ma', '三日月の幻'], ['m', 'mb', '紅い雷'], ['1', '1a', '炎の輪'], ['1', '1b', '赤銅の鎧'], ['2', '2a', '月夜の黒馬'], ['2', '2b', '銀の鎧'],
    ['3', '3a', '水晶の間'], ['3', '3b', '星の遺跡'], ['4', '4a', '雷の城'], ['4', '4b', '青の広間'], ['5', '5a', '炎の城'], ['5', '5b', '琥珀の洞窟'], ['6', '6a', '赤の書庫'], ['6', '6b', '紅玉の天文台'], ['7', '7a', '疾風の草原'], ['7', '7b', '翡翠の馬'],      
    
    ['k', 'kr', '聖光の神馬', 'r'], ['m', 'mr', '紫の水鏡', 'r'], ['1', '1r', '暁の凱旋門', 'r'], ['2', '2r', '黒き日食', 'r'], ['3', '3r', '碧水の森', 'r'], ['4', '4r', '蒼晶の跳躍', 'r'], ['5', '5r', '金色の大橋', 'r'], ['6', '6r', '紅き満月', 'r'], ['7', '7r', '翠玉の輝き', 'r'],
    ['k', 'ksr', '白金の聖殿', 'sr'], ['m', 'msr', '紫電の魔城', 'sr'], ['1', '1sr', '真紅の宮廷', 'sr'], ['2', '2sr', '黒曜の大階段', 'sr'], ['3', '3sr', '碧玉の温室', 'sr'], ['4', '4sr', '月光のテラス', 'sr'], ['5', '5sr', '黄金の宝殿', 'sr'], ['6', '6sr', '雲上の図書館', 'sr'], ['7', '7sr', '天空の楽園', 'sr']]
    .map(([k, id, name, r]) => ({ k: k, id: id, name: name, r: r || 'n', set: 1, c: `cb_fc_${id}_c.webp`, s: `cb_fc_${id}_s.webp` }));
  
  
  
  const NAMES2 = {
    c1: '夕やけの牧場', c2: '三つ編みのポニー', c3: 'クローバーの丘', c4: '小川のジャンプ', c5: '麦畑のおさんぽ', c6: 'ラベンダーのウインク', c7: '風のかけっこ', cm: 'むらさきの鼻息', ck: 'ひだまりの女神',
    f1: '紅の加速路', f2: '黒鉄のグリッド', f3: '翠のバイオドーム', f4: '蒼の宇宙港', f5: '琥珀の工房', f6: '紅の透視', f7: '翠のコロニー', fm: '紫電のゲート', fk: '光輪の天空道',
    c1r: 'ルビーの宝石箱', c2r: '黒曜のチェス盤', c3r: 'クローバーのオルゴール', c4r: 'サファイアの噴水', c5r: '琥珀のりんご', c6r: '紅玉のガゼボ', c7r: '翡翠のつむじ風', cmr: 'アメジストの宮殿', ckr: '黄金の子守歌',
    f1r: '深紅のトンネル', f2r: '銀の大金庫', f3r: 'クローバーの温室', f4r: '海底の鏡', f5r: '軌道のジェット', f6r: '紅月の侍', f7r: '翠の環状都市', fmr: '紫晶の門番', fkr: '白金の機神',
    x4: '蒼雷の魔法陣', x6: '紅眼の魔法陣', xm: '紫晶の翼', xk: '白雷の天翼', se2: '黒リボンの蝶', se5: '桜の郵便屋さん',
    u2: '星夜の黒翼', u5: '夜桜の手紙', um: '紫月の幻夢', uk: '桃雲の神子', zm1: '金剛の奇術師', zm2: '金剛の幻翼', zk1: '金剛の神翼', zk2: '金剛の天使',
    gt1: '双炎のルビー', gt3: '双葉のエメラルド', gt7: '三峰の翡翠', gtm: '幻影のアメジスト', gtk: '日輪の黄金石' };
  {
    const add2 = (id, k, r) => FACES.push({ k: k, id: id, name: NAMES2[id], r: r, set: 2, c: `cb_fc_${id}_c.webp`, s: `cb_fc_${id}_s.webp` });
    const KS2 = ['1', '2', '3', '4', '5', '6', '7', 'm', 'k'];
    ['c', 'f'].forEach(p => KS2.forEach(k => add2(p + k, k, 'n')));
    ['c', 'f'].forEach(p => KS2.forEach(k => add2(p + k + 'r', k, 'r')));
    [['x4', '4'], ['x6', '6'], ['xm', 'm'], ['xk', 'k']].forEach(([id, k]) => add2(id, k, 'sr'));
    [['se2', '2'], ['se5', '5']].forEach(([id, k]) => add2(id, k, 'se'));
    [['u2', '2'], ['u5', '5'], ['um', 'm'], ['uk', 'k']].forEach(([id, k]) => add2(id, k, 'use'));
    [['zm1', 'm'], ['zm2', 'm'], ['zk1', 'k'], ['zk2', 'k']].forEach(([id, k]) => add2(id, k, 'xus'));
    [['gt1', 't1'], ['gt3', 't3'], ['gt7', 't7'], ['gtm', 'tm'], ['gtk', 'tk']].forEach(([id, k]) => add2(id, k, 'god'));
  }
  
  
  
  
  
  
  
  
  const PACK = { cost: 112, size: 5, lot: 100, ranges: [['n', 0, 67], ['r', 68, 87], ['gr', 88, 92], ['sr', 93, 98], ['gsr', 99, 99]] };
  const GROUP = { n: 'ノーマル', r: 'レア（1〜7）', gr: '神様馬・幻の馬のレア', sr: '超レア（1〜7）', gsr: '神様馬・幻の馬の超レア' };
  const RAR = { n: 'ノーマル', r: 'レア', sr: '超レア', se: 'シークレットレア', use: 'ウルトラシークレットレア', xus: '超ウルトラシークレットレア', god: 'ゴッドパック' };
  const RARS = { n: 'N', r: 'R', sr: 'SR', se: 'SEC', use: 'USEC', xus: '超USEC', god: 'GOD' };      
  
  
  
  const GROUP2 = { n: 'ノーマル', r: 'レア（1〜7）', gr: '神様馬・幻の馬のレア', sr: '超レア（4・6）', gsr: '神様馬・幻の馬の超レア', se: 'シークレットレア', use: 'ウルトラシークレットレア', xus: '超ウルトラシークレットレア', god: 'ゴッドパック（トークンの着せ替え）' };
  const DEN2 = { r: 7, gr: 11, sr: 17, gsr: 100, se: 200, use: 1999, xus: 19999 };
  const LOT2 = 7 * 11 * 17 * 200 * 1999 * 2857;
  const PACK2 = { cost: 112, size: 5, lot: LOT2, god: 999, ranges: [] };
  { const cnt = Object.keys(DEN2).map(g => [g, LOT2 / DEN2[g]]); cnt.unshift(['n', LOT2 - cnt.reduce((a, t) => a + t[1], 0)]); cnt.reduce((a, [g, n]) => { PACK2.ranges.push([g, a, a + n - 1]); return a + n; }, 0); }
  
  const PACKS = { 1: { id: 1, name: 'カードパック', art: 'cb_pack.webp', P: PACK, G: GROUP, gord: ['n', 'r', 'gr', 'sr', 'gsr'], cut: 0.045, cls: '' },
    2: { id: 2, name: '五宝の覚醒', art: 'cb_pack2.webp', P: PACK2, G: GROUP2, gord: ['n', 'r', 'gr', 'sr', 'gsr', 'se', 'use', 'xus', 'god'], cut: 0.088, cls: ' p2', ultra: true } };
  const ultraOwned = () => { try { const w = window.TengelWallet; return !!(w && w.on && w.ultra && w.ultra.owned()); } catch (e) { return false; } };      
  const PKH_MAX = 100;      
  const BACKS = [['sky', '天馬の光'], ['star', '星座の馬'], ['ice', '氷の結晶'], ['wa', '和の墨絵'], ['ori', '折り紙の馬'], ['crown', '王冠の紋章'], ['heart', 'ハートの2頭']]
    .map(([id, name]) => ({ k: null, id: id, name: name, c: `cb_bk_${id}_c.webp`, s: `cb_bk_${id}_s.webp`, d: `cb_bk_${id}_d.webp`, cost: BACK_COST }));
  
  const BOARD_COST = 300;
  
  const BOARDS = [['marble', '白亜の宮殿', 1], ['frost', '蒼氷の宮', 1], ['sakura', '桜の舞踏会', 1], ['violet', '紫月の夜', 1], ['crimson', '紅蓮の闘技場', 1], ['starry', '黄金の星空', 1], ['steam', '歯車の工房', 1]]
    .map(([id, name, dl]) => ({ id: id, name: name, b: `cb_bd_${id}.webp`, s: `cb_bd_${id}_s.webp`, cost: BOARD_COST, dl: !!dl }));
  const boardNow = () => (st && st.board ? BOARDS.find(d => d.id === st.board) || null : null);      
  const DZ_KINDS = ['k', 'm', '1', '2', '3', '4', '5', '6', '7'];
  const DZ_TOK = ['t1', 't3', 't7', 'tm', 'tk'];      
  
  
  
  
  
  const selOf = side => { const o = side === 'op' && match && match.kind !== 'cpu' ? match.opDz || { b: '', f: {} } : null; return o ? { face: o.f || {} } : { face: st ? st.face : {} }; };
  const backNow = () => { const id = st ? st.back : ''; return id ? BACKS.find(b => b.id === id) || null : null; };
  const faceNow = (k, side) => { const id = selOf(side).face[k]; return id ? FACES.find(f => f.id === id && f.k === k) || null : null; };
  
  
  const pic = (k, big, side) => { const d = k == null ? backNow() : faceNow(k, side); return d ? d[big ? 'c' : 's'] : 'cb_' + (big ? 'c' : 's') + (k == null ? 'b' : k) + '.webp'; };
  const deckPic = () => { const b = backNow(); return b ? b.d : 'cb_deck.webp'; };      
  const power = R.power;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let SPEED = 1, GEN = 0;                              
  
  const clk = { manual: false, now: 0, q: [] };
  function later(fn, ms) { if (!clk.manual) return setTimeout(fn, ms); const o = { at: clk.now + Math.max(0, ms), fn: fn }; clk.q.push(o); return o; }
  function unlater(h) { if (h && typeof h === 'object') { const i = clk.q.indexOf(h); if (i >= 0) clk.q.splice(i, 1); } else clearTimeout(h); }
  function tick(ms) {
    clk.now += ms; let n = 0;
    for (;;) { const due = clk.q.filter(o => o.at <= clk.now).sort((a, b) => a.at - b.at)[0]; if (!due) break; clk.q.splice(clk.q.indexOf(due), 1); due.fn(); n++; }
    return n;
  }
  
  
  const T = ms => { const g = GEN; return new Promise(ok => later(() => { if (g === GEN) ok(); }, Math.max(0, ms * SPEED))); };
  const reduce = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);      

  
  let st = null;
  const DEF = () => ({ v: 1, streak: 0, win: 0, lose: 0, draw: 0, bgm: null, se: null, coin: 0, backs: [], faces: [], back: '', face: {}, boards: [], board: '', ms: null, gifts: [], pkh: [], packs: 0, q: null, rg: null, cps: 0, pq: [], ctq: [], cbuy: null });      
  let lostMs = '';                                     
  let lostLive = -1;                                   
  let giftGot = 0, giftFull = false;                   
  function load() {
    try { const s = JSON.parse(localStorage.getItem(SK) || 'null'); st = Object.assign(DEF(), s && s.v === 1 ? s : {}); } catch (e) { st = DEF(); }
    ['streak', 'win', 'lose', 'draw'].forEach(k => { st[k] = Math.max(0, Math.floor(+st[k] || 0)); });
    st.cps = Math.max(0, Math.min(9999, Math.floor(+st.cps || 0)));      
    st.pq = (Array.isArray(st.pq) ? st.pq : []).filter(q => q && typeof q.id === 'string' && /^cbwin-[0-9a-z]+-[0-9a-z]*$/.test(q.id) && q.id.length <= 48 && PT_STREAK.concat([PT_EACH]).some(t => t[1] === q.n) && q.s >= 1).slice(-30);      
    delete st.owe;      
    ['bgm', 'se'].forEach(k => { st[k] = st[k] === true || st[k] === false ? st[k] : null; });      
    delete st.fx;                                      
    st.coin = Math.max(0, Math.min(COIN.max, Math.floor(+st.coin || 0)));      
    
    const m0 = st.ms && typeof st.ms === 'object' ? st.ms : {}, g0 = m0.got && typeof m0.got === 'object' ? m0.got : {};
    const gotOf = kd => (Array.isArray(g0[kd]) ? g0[kd] : []).map(x => Math.floor(+x)).filter((x, i, a) => MS[kd].some(t => t[0] === x) && a.indexOf(x) === i).sort((a, b) => a - b);
    const cnt = x => Math.max(0, Math.min(9999, Math.floor(+x || 0)));
    st.ms = { m: typeof m0.m === 'string' && /^\d{4}-\d{2}$/.test(m0.m) ? m0.m : monthKey(), cpu: cnt(m0.cpu), got: { cpu: gotOf('cpu'), q: (Array.isArray(g0.q) ? g0.q : []).filter((x, i, a) => QMS_K.indexOf(x) >= 0 && a.indexOf(x) === i) }, live: m0.live === 'cpu' || m0.live === 'fr' || m0.live === 'qc' ? m0.live : '' };
    
    const q0 = st.q && typeof st.q === 'object' ? st.q : {};
    st.q = { m: typeof q0.m === 'string' && /^\d{4}-\d{2}$/.test(q0.m) ? q0.m : monthKey(), clr: Math.max(0, Math.min(QN, Math.floor(+q0.clr || 0))) };
    { const t0 = st.qt && typeof st.qt === 'object' ? st.qt : null; st.qt = t0 && isFinite(+t0.n) && isFinite(+t0.at) ? { n: Math.max(0, Math.min(QT.max, Math.floor(+t0.n))), at: +t0.at } : null; }      
    if (st.ms.live === 'qc') { st.ms.live = ''; lostQ = true; save(); }      
    
    delete st.gq;
    { const r0 = st.rg && typeof st.rg === 'object' ? st.rg : {}; st.rg = { on: r0.on === true }; }
    st.ngm = st.ngm === true;      
    
    
    { const p0 = st.netp && typeof st.netp === 'object' ? st.netp : null, ok = p0 && typeof p0.mid === 'string' && /^[A-Za-z0-9]{12,40}$/.test(p0.mid), e = p0 && p0.paid && p0.q == null ? Math.floor(+p0.e) || 0 : 0;
      const k0 = st.stake && typeof st.stake === 'object' ? Math.floor(+st.stake.e) || 0 : 0, back = Math.max(e, k0);
      st.netp = ok ? { mid: p0.mid, q: p0.q ? 1 : 0, g: Math.max(0, Math.min(999, Math.floor(+p0.g || 0))), paid: p0.paid ? 1 : 0, at: +p0.at || 0 } : null;
      const had = 'stake' in st; delete st.stake; if (back > 0 && back <= 999) addCoin(back); if (had || back > 0) save(); }
    const netPaid = !!(st.netp && st.netp.paid);
    
    st.ctq = (Array.isArray(st.ctq) ? st.ctq : []).filter(q => q && typeof q.id === 'string' && /^cbnet-[A-Za-z0-9]{12,40}-\d{1,3}$/.test(q.id) && NT.some(t => t[1] === q.x && t[2] === q.n)).slice(-20);
    { const b0 = st.cbuy && typeof st.cbuy === 'object' ? st.cbuy : null; st.cbuy = b0 && typeof b0.id === 'string' && /^[0-9a-z-]{4,40}$/.test(b0.id) && +b0.n > 0 ? { id: b0.id, n: Math.floor(+b0.n) } : null; }
    if (netPaid && st.ms.live === 'fr') { st.ms.live = ''; save(); }
    
    if (st.ms.live) { if (st.ms.live === 'cpu') { st.cps = 0; if (st.ms.cpu > 0) lostMs = 'cpu'; st.ms.cpu = 0; } st.ms.live = ''; lostLive = st.streak; st.lose += 1; st.streak = 0; save(); }
    msRoll();
    
    const bids = BACKS.map(b => b.id), fids = FACES.map(f => f.id);
    st.backs = Array.isArray(st.backs) ? st.backs.filter((x, i, a) => bids.indexOf(x) >= 0 && a.indexOf(x) === i) : [];
    st.faces = Array.isArray(st.faces) ? st.faces.filter((x, i, a) => fids.indexOf(x) >= 0 && a.indexOf(x) === i) : [];
    st.back = st.backs.indexOf(st.back) >= 0 ? st.back : '';
    const fc = {}, f0 = st.face && typeof st.face === 'object' ? st.face : {};
    DZ_KINDS.concat(DZ_TOK).forEach(k => { const id = f0[k]; if (st.faces.indexOf(id) >= 0 && FACES.some(f => f.id === id && f.k === k)) fc[k] = id; });      
    st.face = fc;
    
    
    const pkOkH = h => { const S = PACKS[h.s === 2 ? 2 : 1]; return h.cards.length === S.P.size && (S.P.ranges.some(t => t[0] === h.g) || (S.id === 2 && h.g === 'god')); };
    st.pkh = Array.isArray(st.pkh) ? st.pkh.filter(h => h && typeof h.id === 'string' && Array.isArray(h.cards) && h.cards.every(id => fids.indexOf(id) >= 0) && pkOkH(h))
      .map(h => ({ id: h.id, s: h.s === 2 ? 2 : 1, t: Math.floor(+h.t || 0), g: h.g, k: Math.floor(+h.k || 0), cards: h.cards.slice(), nw: Array.isArray(h.nw) ? h.cards.map((x, i) => !!h.nw[i]) : h.cards.map(() => false), v: !!h.v })).slice(-PKH_MAX) : [];
    st.pks = st.pks === 2 ? 2 : 1;      
    st.pk2 = Math.max(st.pkh.filter(h => h.s === 2).length, Math.min(1e9, Math.floor(+st.pk2 || 0)));      
    st.packs = Math.max(st.pkh.length, st.pk2, Math.min(1e9, Math.floor(+st.packs || 0)));
    const dids = BOARDS.map(d => d.id);                
    st.boards = Array.isArray(st.boards) ? st.boards.filter((x, i, a) => dids.indexOf(x) >= 0 && a.indexOf(x) === i) : [];
    st.board = st.boards.indexOf(st.board) >= 0 ? st.board : '';
    st.gifts = Array.isArray(st.gifts) ? st.gifts.filter((x, i, a) => typeof x === 'string' && a.indexOf(x) === i).slice(-60) : [];      
    takeGift();
  }
  
  
  function takeGift() {
    if (!st) return 0;
    let g = null; try { g = JSON.parse(localStorage.getItem(GK) || 'null'); } catch (e) { g = null; }
    const list = g && typeof g === 'object' && Array.isArray(g.list) ? g.list : [];
    let want = 0;
    list.forEach(x => {
      const id = x && typeof x.id === 'string' ? x.id : '', c = Math.max(0, Math.min(COIN.max, Math.floor(+(x && x.c) || 0)));
      if (!id || !(c > 0) || st.gifts.indexOf(id) >= 0) return;
      st.gifts.push(id); want += c;
    });
    if (!want) return 0;
    st.gifts = st.gifts.slice(-60);
    const c0 = st.coin; addCoin(want); save();
    giftGot += st.coin - c0; if (st.coin - c0 < want) giftFull = true;
    return st.coin - c0;
  }
  const addCoin = n => { st.coin = Math.max(0, Math.min(COIN.max, st.coin + Math.floor(+n || 0))); };
  function save() { try { localStorage.setItem(SK, JSON.stringify(st)); } catch (e) {   } }
  
  function saveOk() { try { const s = JSON.stringify(st); localStorage.setItem(SK, s); return localStorage.getItem(SK) === s; } catch (e) { return false; } }      
  
  
  function msRoll() {
    const k = monthKey(); if (k <= st.ms.m) return false;
    st.ms = { m: k, cpu: 0, got: { cpu: [], q: [] }, live: st.ms.live }; save(); return true;
  }
  
  function msWin() {
    msRoll(); const s = st.ms, out = []; s.cpu = Math.min(9999, s.cpu + 1);
    MS.cpu.forEach(t => { if (s.cpu >= t[0] && s.got.cpu.indexOf(t[0]) < 0) { s.got.cpu.push(t[0]); out.push({ k: 'cpu', n: t[0], c: t[1] }); } });
    return out;
  }
  const msKind = m => (m && m.kind === 'cpu' ? 'cpu' : 'fr');      
  const msQ = () => (Array.isArray(st.ms.got.q) ? st.ms.got.q : (st.ms.got.q = []));      
  const msDone = () => st.ms.got.cpu.length + msQ().length;
  
  function qmsWin(r) {
    const left = R.GEMS.length - (r.gu ? r.gu.length : 0), got = msQ(), out = [];
    QMS.forEach(t => t[1].forEach(w => { const k = `g${t[0]}w${w[0]}`; if (r.won >= w[0] && left >= t[0] && got.indexOf(k) < 0) { got.push(k); out.push({ k: 'q', g: t[0], n: w[0], c: w[1] }); } }));
    return out;
  }
  
  
  
  
  
  const msHtml = ms => ms.map(m => `<div class="cbmsn" role="status" aria-label="ミッション達成：${m.n}連勝・バトルコイン ${m.c}枚"><i aria-hidden="true">🎯</i><span>ミッション達成！</span><b>${m.n}連勝</b>${COINI}<b>＋${m.c}枚</b></div>`).join('');
  async function settle(res) {
    if (qRun) return qSettle(res);                     
    let coin = 0, cb = 0, tk = 0, nt = null, ms = []; const cpu = !!match && match.kind === 'cpu';
    st.ms.live = '';
    if (res === 'win') { st.win += 1; st.streak += 1; if (cpu) { coin = COIN.win; cb = coinBonus(st.streak); tk = tkBonus(st.streak); ms = msWin(); } }      
    else if (res === 'lose') { st.lose += 1; st.streak = 0; msRoll(); if (cpu) st.ms.cpu = 0; }
    else { st.draw += 1; msRoll(); }
    const pt = cpu ? ptCount(res) : 0;      
    if (match && match.kind === 'net' && st.netp) {      
      st.netp.paid = 0;
      
      if (res === 'win' && st.netp.q) { nt = ntDraw(); st.ctq.push({ id: `cbnet-${st.netp.mid}-${st.netp.g}`, x: nt.x, n: nt.n }); }
    }
    
    
    
    let mult = 0, boost = 0;
    const ctUsed = cpu && match && (match.mult === 5 || match.mult === 2) ? match.mult : 0;
    if (res === 'win' && ctUsed && coin + cb > 0) { mult = ctUsed; boost = (coin + cb) * (mult - 1); }
    if (match) match.mult = 0;
    const msc = ms.reduce((a, x) => a + x.c, 0), want = coin + cb + boost + msc, c0 = st.coin; addCoin(want);
    save();
    if (nt) ctFlush();
    const tkGot = tk ? qtAdd(tk) : 0;      
    if (pt) ptFlush();
    return { pt: pt, cps: st.cps, res: res, cpu: cpu, streak: st.streak, coin: coin, cb: cb, mult: mult, boost: boost, ctUsed: ctUsed, tk: tk, tkGot: tkGot, tks: tk ? qtNow().n : 0, nt: nt, ntNo: res === 'win' && !!match && match.kind === 'net' && !nt, coins: st.coin, full: st.coin - c0 < want, ms: ms, msc: msc };
  }
  
  function ptCount(res) {
    if (res === 'lose') { st.cps = 0; return 0; }
    if (res !== 'win') return 0;
    st.cps = Math.min(9999, (Math.floor(+st.cps) || 0) + 1);
    const n = ptBonus(st.cps);
    if (n) (Array.isArray(st.pq) ? st.pq : (st.pq = [])).push({ id: 'cbwin-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8), n: n, s: st.cps });
    return n;
  }
  
  
  let ptBusy = false;
  async function ptFlush() {
    const w = window.TengelWallet;
    if (ptBusy || !st || !Array.isArray(st.pq) || !st.pq.length || !w || typeof w.grant !== 'function') return 0;
    ptBusy = true; let got = 0;
    try {
      for (const q of st.pq.slice()) {
        let ok = false;
        try { ok = await w.grant(q.id, q.n, `TENGERカードバトル（コンピュータに${q.s}連勝）`); } catch (e) { ok = false; }
        const has = ok || (typeof w.events === 'function' && w.events().some(e => e && e.id === q.id));
        if (!has) break;
        st.pq = st.pq.filter(x => x.id !== q.id); save(); if (ok) got += q.n;
      }
    } finally { ptBusy = false; }
    return got;
  }
  
  function msLive() { if (!match) return; msRoll(); st.ms.live = qRun ? 'qc' : msKind(match); save(); }      
  
  function ctFlush() {
    const T = window.TengelCTix; if (!st || !st.ctq.length || !T) return 0;
    let got = 0; const left = st.ctq.filter(q => { if (T.add(q.x, q.n, q.id)) { got += q.n; return false; } return !T.has(q.id); });
    if (left.length !== st.ctq.length) { st.ctq = left; save(); }
    return got;
  }
  
  function dealMark() { if (match && match.kind === 'net' && st.netp) { st.netp.g += 1; st.netp.paid = 1; save(); } }

  
  
  
  
  
  
  const SE = ['deal', 'set', 'flip', 'win', 'lose', 'even', 'magic', 'tap', 'fanfare', 'over', 'join', 'appear', 'hit', 'qwin1', 'qwin2', 'qwin3', 'coin', 'unlock'];      
  SE.push('pchun');      
  const SE_FILE = { pchun: 'tc_se_gk_pchun3.m4a' };
  const snd = { ac: null, buf: {} };
  const AS = (() => { try { return !!(navigator.audioSession && 'type' in navigator.audioSession); } catch (e) { return false; } })();
  const appSound = () => { try { const g = window.TengelFx && window.TengelFx.get ? window.TengelFx.get() : null; return g ? g.sound !== false : true; } catch (e) { return true; } };
  const seOn = () => (st && st.se != null ? st.se : appSound());
  const bgmOn = () => (st && st.bgm != null ? st.bgm : appSound() && (AS || !!CBApp._as));
  function actx() {
    if (!snd.ac) { const C = window.AudioContext || window.webkitAudioContext; if (C) { try { snd.ac = new C(); } catch (e) { snd.ac = null; } } }
    const c = snd.ac;
    if (c && c.state !== 'running' && c.resume) { try { const q = c.resume(); if (q && q.catch) q.catch(() => { }); } catch (e) {   } }
    return c;
  }
  function se(name, gain) {
    if (!seOn()) return;
    const c = actx(); if (!c || SE.indexOf(name) < 0) return;
    const f = SE_FILE[name] || 'cb_se_' + name + '.m4a';
    if (!snd.buf[name]) snd.buf[name] = fetch(f).then(r => (r.ok ? r.arrayBuffer() : null)).then(b => (b ? new Promise(ok => { try { const q = c.decodeAudioData(b, ok, () => ok(null)); if (q && q.catch) q.catch(() => ok(null)); } catch (e) { ok(null); } }) : null)).catch(() => null);
    snd.buf[name].then(b => { if (!b || !seOn()) return; try { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = gain == null ? 1 : gain; s.connect(g); g.connect(c.destination); s.start(0); } catch (e) {   } });
  }
  
  
  
  
  
  
  
  const BGMS = { main: { file: 'cb_bgm.m4a', pre: 0.5, len: 34 * 3 * 60 / 76, vol: 0.42, fin: 1.4, fout: 0.45 },      
    quest: { file: 'cb_qbgm.m4a', pre: 0.5, len: 16 * 4 * 60 / 132, vol: 0.40, fin: 0.9, fout: 0.6 } };      
  
  
  
  let BGM = BGMS.main;
  const bg = { raw: null, buf: null, dec: null, cur: null, tau: 0, gone: false, want: false, trk: 'main', taus: {} };      
  
  const bgLp = (B, dur) => (B.ls == null ? { ls: B.pre / 2, le: B.pre / 2 + B.len, at: B.pre } : { ls: B.ls, le: Math.min(B.le, dur || Infinity), at: B.at || 0 });
  
  const bgOk = (B, b) => (B.ls == null ? b.duration > B.len + B.pre : b.duration > B.ls + 0.5 && (B.le === Infinity || b.duration >= B.le - 0.02));
  function bgmLoad() {
    if (bg.buf || bg.gone) return Promise.resolve(bg.buf);
    if (bg.dec) return bg.dec;
    const c = actx(); if (!c || typeof fetch !== 'function') return Promise.resolve(null);
    const B = BGM;                                     
    if (!bg.raw) bg.raw = fetch(B.file).then(r => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
    const dec = bg.raw.then(b => (b ? new Promise(ok => { try { const q = c.decodeAudioData(b.slice(0), ok, () => ok(null)); if (q && q.catch) q.catch(() => ok(null)); } catch (e) { ok(null); } }) : null)).then(b => {
      if (BGM !== B) return null;
      bg.dec = null;
      if (b && bgOk(B, b)) bg.buf = b; else if (!b) { bg.gone = true; bg.raw = null; } else bg.gone = true;
      return bg.buf;
    });
    bg.dec = dec;
    return dec;
  }
  
  const bgmPos = () => bgWrap(bg.cur && snd.ac ? bg.tau + Math.max(0, snd.ac.currentTime - bg.cur.t0) : bg.tau);
  function bgWrap(t) {
    if (BGM.ls == null) return t % BGM.len;
    const L = bgLp(BGM, bg.buf ? bg.buf.duration : 0), x = L.at + t;
    return (x < L.le || L.le === Infinity ? x : L.ls + (x - L.ls) % (L.le - L.ls)) - L.at;
  }
  function bgmStart() {
    const c = snd.ac; if (!c || bg.cur || !bg.buf) return;
    try {
      const s = c.createBufferSource(), g = c.createGain(), n = c.currentTime, L = bgLp(BGM, bg.buf.duration);
      s.buffer = bg.buf; s.loop = true; s.loopStart = L.ls; s.loopEnd = L.le;
      let off = L.at + bg.tau; if (off >= L.le) off = L.ls + (off - L.ls) % (L.le - L.ls);
      g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(BGM.vol, n + BGM.fin);
      s.connect(g); g.connect(c.destination); s.start(0, off); bg.cur = { s: s, g: g, t0: n, off: off };
    } catch (e) { bg.cur = null; }
  }
  function bgmStop(fade) {
    if (!bg.cur || !snd.ac) return;
    const o = bg.cur, n = snd.ac.currentTime; bg.tau = bgmPos(); bg.cur = null;
    try { o.g.gain.cancelScheduledValues(n); o.g.gain.setValueAtTime(o.g.gain.value, n); o.g.gain.linearRampToValueAtTime(0, n + fade); o.s.stop(n + fade + 0.05); }
    catch (e) { try { o.s.stop(); } catch (e2) {   } }
    setTimeout(() => { try { o.s.disconnect(); o.g.disconnect(); } catch (e) {   } }, (fade + 0.3) * 1000);
  }
  
  function bgmSync() {
    const want = !!ov && ov.classList.contains('on') && !document.hidden && bgmOn() && !!bg.trk;
    bg.want = want;
    if (!want) { bgmStop(BGM.fout); return; }
    if (bg.cur) return;
    if (!actx()) return;
    bgmLoad().then(b => { if (b && bg.want && !bg.cur) bgmStart(); });
  }
  
  
  function bgmTrack(t, lv) {
    const B = t === 'field' ? QBG[lv - 1] || null : t === 'quest' || t === 'main' ? BGMS[t] : null;
    t = B ? t : '';
    if (t === bg.trk && t !== 'field') return bgmSync();
    if (bg.cur) bgmStop(BGM.fout);
    if (bg.trk && bg.trk !== 'field') bg.taus[bg.trk] = bg.tau;
    bg.trk = t;
    if (B && B !== BGM) { BGM = B; bg.buf = null; bg.raw = null; bg.dec = null; bg.gone = false; }
    bg.tau = t === 'field' ? 0 : t ? bg.taus[t] || 0 : bg.tau;
    bgmSync();
  }
  
  function soundRest() {
    bgmSync();
    setTimeout(() => {
      if (ov && ov.classList.contains('on')) return;
      bg.buf = null; bg.gone = false;
      try { if (snd.ac && snd.ac.state === 'running') { const q = snd.ac.suspend(); if (q && q.catch) q.catch(() => { }); } } catch (e) {   }
    }, (BGM.fout + 0.4) * 1000);
  }
  
  
  function sndRebuild() {
    const o = snd.ac;
    if (bg.cur) { bg.tau = bgmPos(); try { bg.cur.s.stop(); } catch (e) {   } bg.cur = null; }
    snd.ac = null; snd.buf = {}; bg.buf = null; bg.dec = null;
    try { if (o && o.close) { const q = o.close(); if (q && q.catch) q.catch(() => { }); } } catch (e) {   }
    bgmSync();
  }
  try { if (window.TengelAudioWake) window.TengelAudioWake.watch(() => snd.ac, () => !!ov && ov.classList.contains('on'), sndRebuild, 'cb'); } catch (e) {   }

  
  
  
  
  
  
  
  
  
  
  
  
  
  const shW = (c, w) => '#' + [1, 3, 5].map(i => Math.round(255 - (255 - parseInt(c.slice(i, i + 2), 16)) * (1 - w)).toString(16).padStart(2, '0')).join('');
  const SH_RB = ['#ff6b8b', '#ffb36b', '#fff07a', '#7dffa8', '#6fe3ff', '#7d9bff', '#d28bff'].map(c => shW(c, 0.42));      
  const shA = (c, a) => `rgba(${parseInt(c.slice(1, 3), 16)},${parseInt(c.slice(3, 5), 16)},${parseInt(c.slice(5, 7), 16)},${a})`;
  const shUrl = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const shStops = (a, e) => (e ? `<stop offset='0' stop-color='${SH_RB[0]}' stop-opacity='0'/>` : '')
    + SH_RB.map((c, i) => `<stop offset='${(e + (1 - 2 * e) * i / 6).toFixed(3)}' stop-color='${c}' stop-opacity='${a}'/>`).join('') + (e ? `<stop offset='1' stop-color='${SH_RB[6]}' stop-opacity='0'/>` : '');
  
  const SH_SPOT = { r: [[30, 36, 12], [170, 74, 11], [148, 258, 12], [158.3, 277.5, 5.6], [133.1, 231.4, 6.7]],
    sr: [[28, 30, 13], [172, 56, 12], [20, 196, 12], [178, 238, 13], [138.9, 175.3, 7.9], [170.1, 206.3, 7.1], [43, 159.2, 7.8]] };
  const shSpots = t => shUrl(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 300' preserveAspectRatio='none'><defs><linearGradient id='a'>${shStops(1, 0)}</linearGradient><linearGradient id='l'>${shStops(0.95, 0.12)}</linearGradient>`
    + "<radialGradient id='r'><stop offset='0' stop-color='#fff'/><stop offset='.45' stop-color='#fff' stop-opacity='.5'/><stop offset='1' stop-color='#fff' stop-opacity='0'/></radialGradient>"
    + "<mask id='m' maskContentUnits='objectBoundingBox'><rect width='1' height='1' fill='url(#r)'/></mask></defs>"
    + SH_SPOT[t].map(([x, y, s]) => `<g transform='translate(${x} ${y}) rotate(-32)'><ellipse rx='${(s * 2.5).toFixed(1)}' ry='${s}' fill='url(#a)' mask='url(#m)'/>`
      + `<rect x='${(-s * 2.375).toFixed(1)}' y='${(-s * 0.1).toFixed(2)}' width='${(s * 4.75).toFixed(1)}' height='${(s * 0.2).toFixed(2)}' rx='${(s * 0.1).toFixed(2)}' fill='url(#l)'/></g>`).join('') + '</svg>');
  
  const SH_RING = shUrl("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 300' preserveAspectRatio='none'><rect x='4' y='4' width='192' height='292' rx='10.5' fill='none' stroke='#000' stroke-width='6'/></svg>");
  const SH_GOLD = 'repeating-linear-gradient(146.31deg,' + [[0, '#fff4c6', 0], [0.03, '#fff4c6', 0.55], [0.105, '#ffd76a', 1], [0.18, '#b98a2c', 0.55], [0.22, '#b98a2c', 0], [0.5, '#b98a2c', 0],
    [0.53, '#b98a2c', 0.55], [0.605, '#fff4c6', 1], [0.68, '#ffe9a0', 0.55], [0.72, '#ffe9a0', 0], [1, '#fff4c6', 0]].map(([o, c, a]) => `${shA(shW(c, 0.35), a)} ${(o * 41.174).toFixed(2)}%`).join(',') + ')';
  const shBand = a => `linear-gradient(90deg,${shA(SH_RB[0], 0)} 0%,${SH_RB.map((c, i) => `${shA(c, a)} ${(8 + 84 * i / 6).toFixed(1)}%`).join(',')},${shA(SH_RB[6], 0)} 100%)`;
  
  
  const shKey = (n, p, k1, kt) => `@keyframes cbshb-${n}{0%,55%{transform:rotate(24deg) translateX(0)}${k1}%,100%{transform:rotate(24deg) translateX(750%)}}`
    + `@keyframes cbshp-${n}{0%,${kt[0]}%{opacity:0;transform:translate(-4.24%,1.77%)}${kt[1]}%{opacity:.47;transform:translate(0,0)}${kt[2]}%{opacity:.35;transform:translate(2.12%,-.88%)}${kt[3]}%,100%{opacity:0;transform:translate(4.24%,-1.77%)}}`;
  const SH_STILL = ['.dzt', '.cbdl'];      
  const shStill = s => SH_STILL.map(x => `#cbOv ${x} .cbsh${s},#cbOv ${x} .cbsh.s-sr${s}`).join(',');      
  const SH_CSS = '#cbOv .cbsh{position:absolute;inset:0;border-radius:6.5% / 4.3%;overflow:hidden;pointer-events:none}'
    + '\n#cbOv .cbsh::before,#cbOv .cbsh::after,#cbOv .cbsh b,#cbOv .cbsh b::before{content:"";position:absolute;pointer-events:none}'
    + `\n#cbOv .cbsh::before{left:-65%;top:-26.667%;width:28%;height:153.333%;transform-origin:410.714% 50%;transform:rotate(24deg) translateX(0);background:${shBand(0.23)};animation:cbshb-r 4.6s linear infinite}`
    + `\n#cbOv .cbsh.s-sr::before{background:${shBand(0.24)};animation-name:cbshb-sr;animation-duration:4.2s}`
    + `\n#cbOv .cbsh::after{inset:0;opacity:0;background:${shSpots('r')} 0 0/100% 100% no-repeat;animation:cbshp-r 4.6s linear infinite}`
    + `\n#cbOv .cbsh.s-sr::after{background-image:${shSpots('sr')};animation-name:cbshp-sr;animation-duration:4.2s}`
    + `\n#cbOv .cbsh b{inset:0;-webkit-mask:${SH_RING} 0 0/100% 100% no-repeat;mask:${SH_RING} 0 0/100% 100% no-repeat}`
    + `\n#cbOv .cbsh b::before{left:-70%;top:-70%;width:170%;height:170%;opacity:.85;background:${SH_GOLD};animation:cbshg 3.36s linear infinite}`
    + '\n' + shKey('r', 4.6, 74.57, [58.52, 64, 69.09, 81.57]) + shKey('sr', 4.2, 76.43, [58.86, 64.86, 70.43, 83.43])
    + '@keyframes cbshg{from{transform:translate(0,0)}to{transform:translate(41.176%,41.176%)}}'
    + `\n${shStill('::before')}{display:none;animation:none}${shStill('::after')}{animation:none;opacity:.28;transform:none}${shStill(' b::before')}{animation:none}`
    + '\n@media (prefers-reduced-motion: reduce){#cbOv .cbsh.s-r::before,#cbOv .cbsh.s-sr::before{display:none;animation:none}#cbOv .cbsh.s-r::after,#cbOv .cbsh.s-sr::after{animation:none;opacity:.28;transform:none}#cbOv .cbsh b::before{animation:none}}'
    + '\n#cbOv .cbmod .big{position:relative}'
    + '\n#cbOv .cbflip .in>.cbsh,#cbOv .pkc .in>.cbsh{transform:rotateY(180deg);backface-visibility:hidden;-webkit-backface-visibility:hidden}'
    + '\n#cbOv .dzt>.cbsh{inset:auto;top:6px;left:50%;width:min(calc(100% - 8px),100px);aspect-ratio:2/3;transform:translateX(-50%)}'
    + '\n#cbOv .dzt.lk>.cbsh,#cbOv .cbhand .cbc.off>.cbsh,#cbOv .cbmod .pick .cbc.knw>.cbsh{display:none}';
  
  
  
  
  const SH2 = {
    se: { d: 4.0, a: [0.25], b: [[55, 77.5]], kt: [59.1, 65.4, 71.2, 84.5], p: [0.47, 0.36], rd: 3.2, ro: 0.85, w: 0.42,
      ring: [[0, '#ff6fa8', 0], [0.03, '#ff6fa8', 0.55], [0.08, '#ffd36a', 1], [0.13, '#7dffcf', 1], [0.18, '#6fb8ff', 0.55], [0.22, '#6fb8ff', 0], [0.5, '#6fb8ff', 0], [0.53, '#6fb8ff', 0.55], [0.605, '#c89bff', 1], [0.68, '#ff6fa8', 0.55], [0.72, '#ff6fa8', 0], [1, '#ff6fa8', 0]] },
    use: { d: 3.8, a: [0.27, 0.19], b: [[55, 78.7], [59.2, 82.9]], kt: [59.3, 65.9, 72.1, 85.7], p: [0.47, 0.36], rd: 3.04, ro: 0.9, w: 0.42,
      ring: [[0, '#ffffff', 0], [0.03, '#ffffff', 0.55], [0.08, '#cfe6ff', 1], [0.13, '#ffe1f5', 1], [0.18, '#fff7cf', 0.55], [0.22, '#fff7cf', 0], [0.5, '#fff7cf', 0], [0.53, '#fff7cf', 0.55], [0.605, '#d8fff0', 1], [0.68, '#ffffff', 0.55], [0.72, '#ffffff', 0], [1, '#ffffff', 0]] },
    xus: { d: 3.6, a: [0.29, 0.21, 0.15], b: [[55, 78.7], [59.2, 82.9], [63.4, 87.1]], kt: [60, 66.6, 72.8, 86.4], p: [0.52, 0.4], rd: 2.8, ro: 0.9, w: 0.42, inner: true,
      ring: [[0, '#ffffff', 0], [0.03, '#ffffff', 0.6], [0.07, '#ffd6ec', 1], [0.11, '#d9ecff', 1], [0.15, '#fff1b0', 1], [0.185, '#d6fff0', 0.6], [0.22, '#d6fff0', 0], [0.5, '#e6dcff', 0], [0.53, '#e6dcff', 0.6], [0.58, '#ffffff', 1], [0.63, '#ffe1a6', 1], [0.68, '#cfe6ff', 0.6], [0.72, '#cfe6ff', 0], [1, '#ffffff', 0]] },
    god: { d: 3.8, a: [0.25], b: [[55, 78.7]], kt: [59.3, 65.9, 72.1, 85.7], p: [0.47, 0.36], rd: 3.04, ro: 0.9, w: 0.35, wide: true,
      ring: [[0, '#fff6cf', 0], [0.03, '#fff6cf', 0.55], [0.08, '#ffcf5a', 1], [0.13, '#ff9e3d', 1], [0.18, '#fff2b0', 0.55], [0.22, '#fff2b0', 0], [0.5, '#fff2b0', 0], [0.53, '#fff2b0', 0.55], [0.605, '#ffd96e', 1], [0.68, '#fff6cf', 0.55], [0.72, '#fff6cf', 0], [1, '#fff6cf', 0]] } };
  Object.assign(SH_SPOT, { se: [[26, 28, 14], [174, 40, 13], [100, 14, 11], [16, 168, 13], [184, 204, 14], [52, 284, 12], [56.7, 213.2, 5.8], [56.9, 196, 7.8], [162.6, 213.5, 6.5], [46.1, 113.4, 6.4], [116.6, 250.4, 6.7]],
    use: [[24, 26, 14], [176, 30, 14], [100, 12, 11], [14, 150, 13], [186, 176, 14], [40, 284, 13], [160, 286, 13], [27.5, 230, 6.4], [152.2, 15.5, 6.1], [19.1, 265.1, 7.1], [73, 182.7, 5.7], [137.1, 231.2, 6.8], [82.5, 224.2, 5.6]],
    xus: [[24, 26, 14], [176, 30, 14], [100, 12, 11], [14, 150, 13], [186, 176, 14], [40, 284, 13], [160, 286, 13], [27.5, 230, 6.4], [152.2, 15.5, 6.1], [19.1, 265.1, 7.1], [73, 182.7, 5.7], [137.1, 231.2, 6.8], [82.5, 224.2, 5.6]],
    god: [[24, 26, 15], [176, 30, 14], [100, 12, 12], [14, 150, 13], [186, 176, 15], [40, 284, 13], [160, 286, 14], [43.5, 161.1, 7.9], [41.7, 112.1, 7.4], [122.1, 256.3, 7.1], [180.7, 214.6, 5.6], [80.3, 76.6, 7.4], [109, 60.7, 7.6]] });
  const shFlow = (stops, w) => 'repeating-linear-gradient(146.31deg,' + stops.map(([o, c, a]) => `${shA(shW(c, w), a)} ${(o * 41.174).toFixed(2)}%`).join(',') + ')';
  const SH_RING_W = shUrl("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 300' preserveAspectRatio='none'><rect x='5' y='5' width='190' height='290' rx='10' fill='none' stroke='#000' stroke-width='8'/></svg>");      
  const SH_RING_I = shUrl("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 300' preserveAspectRatio='none'><rect x='9.5' y='9.5' width='181' height='281' rx='7' fill='none' stroke='#000' stroke-width='1.6'/></svg>");      
  const SH_BAND = '{position:absolute;pointer-events:none;left:-65%;top:-26.667%;width:28%;height:153.333%;transform-origin:410.714% 50%;transform:rotate(24deg) translateX(0)}';
  const SH2_CSS = '\n#cbOv .cbsh u' + SH_BAND + Object.keys(SH2).map(t => {
    const o = SH2[t], c = `#cbOv .cbsh.s-${t}`, kp = o.kt;
    return `\n${c}::before{background:${shBand(o.a[0])};animation-name:cbshb-${t}0;animation-duration:${o.d}s}`
      + `\n${c}::after{background-image:${shSpots(t)};animation-name:cbshp-${t};animation-duration:${o.d}s}`
      + `\n${c} b::before{background:${shFlow(o.ring, o.w)};opacity:${o.ro};animation-duration:${o.rd}s}`
      + (o.wide ? `\n${c} b{-webkit-mask-image:${SH_RING_W};mask-image:${SH_RING_W}}` : '')
      + (o.inner ? `\n${c} b.i{-webkit-mask-image:${SH_RING_I};mask-image:${SH_RING_I}}\n${c} b.i::before{background:${SH_GOLD};opacity:.81;animation-duration:3.36s}` : '')
      + o.a.slice(1).map((a, i) => `\n${c} u${i ? '+u' : ''}{background:${shBand(a)};animation:cbshb-${t}${i + 1} ${o.d}s linear infinite}`).join('')
      + '\n' + o.b.map((b, i) => `@keyframes cbshb-${t}${i}{0%,${b[0]}%{transform:rotate(24deg) translateX(0)}${b[1]}%,100%{transform:rotate(24deg) translateX(750%)}}`).join('')
      + `@keyframes cbshp-${t}{0%,${kp[0]}%{opacity:0;transform:translate(-4.24%,1.77%)}${kp[1]}%{opacity:${o.p[0]};transform:translate(0,0)}${kp[2]}%{opacity:${o.p[1]};transform:translate(2.12%,-.88%)}${kp[3]}%,100%{opacity:0;transform:translate(4.24%,-1.77%)}}`;
  }).join('')
    
    + '\n' + Object.keys(SH2).map(t => SH_STILL.map(x => `#cbOv ${x} .cbsh.s-${t}::before`).join(',') + '{display:none;animation:none}' + SH_STILL.map(x => `#cbOv ${x} .cbsh.s-${t}::after`).join(',') + '{animation:none;opacity:.28;transform:none}').join('')
    + SH_STILL.map(x => `#cbOv ${x} .cbsh u`).join(',') + '{display:none}' + SH_STILL.map(x => `#cbOv ${x} .cbsh b::before`).join(',') + '{animation:none}'
    + '\n@media (prefers-reduced-motion: reduce){' + Object.keys(SH2).map(t => `#cbOv .cbsh.s-${t}::before{display:none;animation:none}#cbOv .cbsh.s-${t}::after{animation:none;opacity:.28;transform:none}`).join('') + '#cbOv .cbsh u{display:none}#cbOv .cbsh b::before{animation:none}}';
  
  const SH_OF = {};
  FACES.forEach(f => { if (f.r !== 'n') { SH_OF[f.s] = f.r; SH_OF[f.c] = f.r; } });
  const SH_AT = '.cbc,.cbdis .pl,.cbmod .big,.cbuse .cd:not(.two),.cbflip .in,.pkc .in,.dzt';
  function shOne(im) {
    const p = im.parentElement;
    const t = p && p.matches(SH_AT) && !(p.matches('.cbflip .in') && !im.classList.contains('fc')) && !(p.matches('.pkc .in') && !im.classList.contains('fr')) ? SH_OF[im.getAttribute('src')] || '' : '';
    let x = im.nextElementSibling; if (x && !x.classList.contains('cbsh')) x = null;
    if (x && x.dataset.t === t) return;
    if (x) x.remove();
    if (!t) return;
    x = document.createElement('i'); x.className = 'cbsh s-' + t; x.dataset.t = t; x.setAttribute('aria-hidden', 'true');
    if (t !== 'r') x.appendChild(document.createElement('b'));      
    if (t === 'xus') { const bi = document.createElement('b'); bi.className = 'i'; x.appendChild(bi); }      
    for (let n = t === 'use' ? 1 : t === 'xus' ? 2 : 0; n > 0; n--) x.appendChild(document.createElement('u'));      
    im.after(x);
  }
  function shWatch(root) {
    const scan = n => { if (n.nodeType !== 1) return; if (n.tagName === 'IMG') shOne(n); else if (n.firstElementChild) n.querySelectorAll('img').forEach(shOne); };
    new MutationObserver(rs => rs.forEach(r => {
      if (r.type === 'attributes') { if (r.target.tagName === 'IMG') shOne(r.target); return; }
      r.addedNodes.forEach(scan);
      const nx = r.nextSibling;      
      if (nx && nx.nodeType === 1 && nx.classList.contains('cbsh') && [...r.removedNodes].some(n => n.tagName === 'IMG')) nx.remove();
    })).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
    scan(root);
  }

  
  const css = `
#cbOv{position:fixed;inset:0;z-index:90;display:none;color:#f6ead2;font-family:"BIZ UDPGothic","Hiragino Sans",sans-serif;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;overflow:hidden;touch-action:manipulation}
#cbOv.on{display:block}
#cbOv button{font-family:inherit;-webkit-tap-highlight-color:transparent;color:inherit}
#cbOv img{-webkit-user-drag:none;user-select:none;pointer-events:none}
#cbOv .cbbg{position:absolute;inset:0;overflow:hidden;background:radial-gradient(95% 52% at 4% 4%,rgba(96,128,196,.30) 0%,rgba(52,74,132,.13) 42%,rgba(20,28,56,0) 72%),radial-gradient(120% 62% at 50% 40%,#1c1a22 0%,#100f17 52%,#06060b 100%)}
#cbOv .cbbg::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(0,0,0,0) 0 46px,rgba(0,0,0,.18) 46px 47px,rgba(190,210,255,.025) 47px 48px);opacity:.9}
#cbOv .cbfire{position:absolute;inset:0;pointer-events:none;background:radial-gradient(88% 46% at 100% 76%,rgba(255,138,44,.34) 0%,rgba(214,84,18,.15) 40%,rgba(120,40,8,0) 72%);will-change:opacity;animation:cbfire 5.6s ease-in-out infinite}
#cbOv .cbboard .cbfire{background:radial-gradient(62% 88% at 100% 82%,rgba(255,150,56,.26) 0%,rgba(226,96,24,.10) 45%,rgba(140,50,10,0) 74%);animation-duration:4.3s;animation-delay:-1.7s}
@keyframes cbfire{0%{opacity:.78}17%{opacity:.92}29%{opacity:.82}46%{opacity:1}61%{opacity:.84}78%{opacity:.95}100%{opacity:.78}}
#cbOv .cbboard.cust .cbfire{display:none}
#cbOv .cbboard.dl .cbdeck{left:61.34%}
#cbOv .cbs{position:absolute;inset:0;display:none;flex-direction:column;box-sizing:border-box;padding:var(--sat,env(safe-area-inset-top)) 0 var(--sab,env(safe-area-inset-bottom));max-width:480px;margin:0 auto}
#cbOv .cbs.on{display:flex}
#cbOv .gold{font-family:"Dela Gothic One","Hiragino Sans",sans-serif;font-weight:400;background:linear-gradient(180deg,#fff3c4 0%,#ffd76a 38%,#e2a83e 62%,#9c6410 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;filter:drop-shadow(0 2px 2px rgba(0,0,0,.6))}
#cbOv .cbb{display:block;box-sizing:border-box;min-height:48px;border-radius:24px;border:1.5px solid #f7d27c;background:linear-gradient(180deg,#ffe9a8,#e2a83e);color:#3a2206;font-weight:700;font-size:16px;line-height:1.25;padding:8px 18px;box-shadow:0 3px 0 #7a4c0c,0 6px 12px rgba(0,0,0,.4)}
#cbOv .cbb:active{transform:translateY(2px);box-shadow:0 1px 0 #7a4c0c,0 3px 6px rgba(0,0,0,.4)}
#cbOv .cbb.dk{background:linear-gradient(180deg,#3a2616,#22150b);color:#ffe7b0;border-color:#c9a35a;box-shadow:0 3px 0 #0d0703,0 6px 12px rgba(0,0,0,.4)}
#cbOv .cbb.sm{min-height:38px;border-radius:19px;font-size:13.5px;padding:5px 14px;box-shadow:0 2px 0 #7a4c0c,0 4px 8px rgba(0,0,0,.35)}
#cbOv .cbb.dk.sm{box-shadow:0 2px 0 #0d0703,0 4px 8px rgba(0,0,0,.35)}
#cbOv .cbb:disabled{opacity:.45}
#cbOv .cbb small{display:block;font-weight:400;font-size:11.5px;opacity:.85}

#cbOv .cbmenu{align-items:center;justify-content:flex-start;gap:10px;padding-left:22px;padding-right:22px;text-align:center;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding-top:calc(var(--sat,env(safe-area-inset-top)) + 50px);padding-bottom:calc(var(--sab,env(safe-area-inset-bottom)) + 14px)}
#cbOv .cbmenu>.lg{flex:none;margin-top:auto}#cbOv .cbmenu>.btns{flex:none;margin-bottom:auto}#cbOv .cbmenu>h1,#cbOv .cbmenu>.rec,#cbOv .cbmenu>.cbcoinr{flex:none}      /* 第4.267版：前はまん中にそろえていて、入りきらない分が上と下にはみ出してロゴの上が切れていた → 入りきるときはまん中（上と下のmargin:auto）・入りきらないときは上から並べてスクロール。上の50pxは「← 戻る」の段（ロゴと重ならない）*/
#cbOv .cbmenu .lg{width:min(58vw,230px);height:auto;aspect-ratio:1;filter:drop-shadow(0 8px 14px rgba(0,0,0,.55))}
#cbOv .cbmenu h1{margin:0;font-size:30px;line-height:1.15;letter-spacing:.04em}
#cbOv .cbmenu h1 small{display:block;font-size:13px;letter-spacing:.3em;margin-bottom:2px}
#cbOv .cbmenu .rec{font-size:12.5px;color:#d9c08c;line-height:1.6;margin:0 0 4px}#cbOv .cbmenu .rec:empty{display:none}
#cbOv .cbmenu .rec b{color:#ffe2a0}
#cbOv .cbmenu .btns{display:flex;flex-direction:column;gap:10px;width:100%;max-width:300px}
#cbOv .cbmenu .row{display:flex;gap:10px}#cbOv .cbmenu .row .cbb{flex:1 1 0;padding-left:6px;padding-right:6px}
#cbOv .cbx{position:absolute;left:12px;top:calc(var(--sat,env(safe-area-inset-top)) + 8px);z-index:2}

#cbOv .cbroom{align-items:center;justify-content:flex-start;gap:12px;padding-left:22px;padding-right:22px;text-align:center;overflow-y:auto}#cbOv .cbroom>h2{margin-top:auto}#cbOv .cbroom>:last-child{margin-bottom:auto}      /* 第4.197版：決戦宝石のぶん長いときはスクロール（短いときはまん中） */
#cbOv .cbroom h2{margin:0;font-size:22px}
#cbOv .cbroom p{margin:0;font-size:13.5px;line-height:1.7;color:#e6d3a6}
#cbOv .cbroom .num{font-family:"Dela Gothic One","Hiragino Sans",sans-serif;font-size:56px;letter-spacing:.14em;line-height:1.1;color:#ffe9a8;text-shadow:0 3px 0 #7a4c0c,0 6px 14px rgba(0,0,0,.6);padding-left:.14em}
#cbOv .cbroom .num.in{display:flex;justify-content:center;gap:10px;letter-spacing:0;padding-left:0}
#cbOv .cbroom .num.in span{display:block;width:52px;height:68px;line-height:68px;border-radius:12px;background:rgba(0,0,0,.35);border:1.5px solid rgba(255,226,160,.4);box-sizing:border-box}
#cbOv .cbroom .num.in span.cur{border-color:#ffd27a;box-shadow:0 0 10px rgba(255,210,90,.5)}
#cbOv .cbroom .stt{min-height:24px;font-weight:700;color:#ffe2a0;font-size:14.5px}
#cbOv .cbroom .hint{font-size:12px;color:#bfa873;line-height:1.65;max-width:320px}
#cbOv .cbkeys{display:grid;grid-template-columns:repeat(3,64px);gap:8px;justify-content:center}
#cbOv .cbkeys button{height:50px;border-radius:14px;border:1.5px solid #c9a35a;background:linear-gradient(180deg,#3a2616,#22150b);color:#ffe9a8;font-size:22px;font-weight:700}
#cbOv .cbkeys button:active{background:#5a3b1c}
#cbOv .cbkeys button[data-key=go]{font-size:17px}
#cbOv .cbkeys button[data-key=go]:not(:disabled){background:linear-gradient(180deg,#ffe9a8,#e2a83e);color:#3a2206;border-color:#f7d27c}
#cbOv .cbkeys button:disabled{opacity:.4}
#cbOv .cbspin{display:inline-block;width:18px;height:18px;border-radius:50%;border:3px solid rgba(255,226,160,.25);border-top-color:#ffd27a;animation:cbsp .9s linear infinite;vertical-align:-3px;margin-right:6px}
@keyframes cbsp{to{transform:rotate(360deg)}}

#cbOv .cbmidw{flex:1 1 auto;min-height:0;display:flex;flex-direction:column}
#cbOv .cbtop{flex:none;height:44px;display:flex;align-items:center;gap:8px;padding:0 10px}
#cbOv .cbtop .cbturn{flex:1 1 auto;text-align:center;font-family:"Dela Gothic One","Hiragino Sans",sans-serif;font-size:17px;letter-spacing:.08em;color:#ffe9a8;text-shadow:0 2px 0 rgba(0,0,0,.6)}
#cbOv .cbtop .cbturn small{font-family:"BIZ UDPGothic","Hiragino Sans",sans-serif;font-size:11px;letter-spacing:0;color:#d9c08c;margin-left:6px}
#cbOv .cbwho{display:flex;align-items:center;justify-content:center;gap:8px;height:22px;font-size:12.5px;color:#e6d3a6}
#cbOv .cbwho b{color:#ffe9a8;font-size:13px}
#cbOv .cbpips{display:inline-flex;gap:4px}
#cbOv .cbpips i{width:13px;height:13px;border-radius:50%;box-sizing:border-box;border:1.5px solid #c9a35a;background:rgba(0,0,0,.35)}
#cbOv .cbpips i.on{background:radial-gradient(circle at 35% 30%,#fff6cf,#ffd24d 45%,#b97a10);border-color:#ffe9a8;box-shadow:0 0 6px rgba(255,210,90,.75)}
#cbOv .cbopp{flex:0 1 118px;min-height:62px;display:flex;flex-direction:column;justify-content:flex-end;padding-bottom:2px}
#cbOv .cbohand{flex:1 1 auto;min-height:0;display:flex;align-items:flex-end;justify-content:center;padding:0 8px}
#cbOv .cbohand .cbc{width:var(--ow,40px);margin-left:calc(var(--ow,40px) * -.28)}
#cbOv .cbohand .cbc:first-child{margin-left:0}
#cbOv .cbc{position:relative;flex:none;display:block;aspect-ratio:2/3;border:0;padding:0;margin:0;background:none;border-radius:6.5% / 4.3%}
#cbOv .cbc img{display:block;width:100%;height:100%}
#cbOv .cbc>img{filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}
#cbOv .cbc .eye{position:absolute;right:-3px;top:-5px;width:20px;height:20px;border-radius:50%;background:#1b1209;border:1.5px solid #ffd27a;box-shadow:0 1px 3px rgba(0,0,0,.6)}
#cbOv .cbc .eye::before{content:"";position:absolute;left:3px;right:3px;top:6px;height:5px;border-radius:50%;border:1.5px solid #ffd27a}
#cbOv .cbc .eye::after{content:"";position:absolute;left:7px;top:7.5px;width:3px;height:3px;border-radius:50%;background:#ffd27a}
#cbOv .cbhand .cbc .eye{right:auto;left:calc(60% - 23px)}
#cbOv .cbboard{position:relative;flex:none;width:100%;margin-top:auto;aspect-ratio:1672/941;-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 7%,#000 93%,transparent 100%);mask-image:linear-gradient(180deg,transparent 0,#000 7%,#000 93%,transparent 100%)}
#cbOv .cbboard>img{position:absolute;inset:0;width:100%;height:100%;display:block}
#cbOv .cbdeck{position:absolute;left:67.2%;top:25.5%;width:9.8%;aspect-ratio:360/426}
#cbOv .cbdeck img{width:100%;height:100%;display:block;filter:drop-shadow(0 3px 4px rgba(0,0,0,.5))}
#cbOv .cbn{position:absolute;min-width:18px;height:18px;box-sizing:border-box;padding:0 4px;border-radius:9px;background:#1b1209;border:1.5px solid #ffd27a;color:#ffe9a8;font-size:10.5px;font-weight:700;line-height:15px;text-align:center}
#cbOv .cbdeck .cbn{right:-7px;top:-6px}
#cbOv .cbdis{position:absolute;left:23.5%;top:29.5%;width:15.5%;height:43%;border:0;padding:0;background:none}
#cbOv .cbdis .pl{position:absolute;left:19%;top:27%;width:62%;aspect-ratio:2/3;transform:rotate(-7deg);border-radius:6.5% / 4.3%}
#cbOv .cbdis .pl img{display:block;width:100%;height:100%;border-radius:inherit;filter:drop-shadow(0 2px 3px rgba(0,0,0,.55))}
#cbOv .cbdis .cbn{right:0;top:21%}
#cbOv .cbgear{position:absolute;left:80.6%;top:60.2%;width:13.4%;height:19.5%;border:0;padding:0;background:none;border-radius:50%}
#cbOv .cbslot{position:absolute;left:43.5%;width:12.8%;aspect-ratio:2/3}
#cbOv .cbslot.op{top:1.6%}
#cbOv .cbslot.my{top:41.4%}
#cbOv .cbslot .cbc{width:100%}
#cbOv .cbslot .tag{position:absolute;left:50%;bottom:-7px;transform:translateX(-50%);white-space:nowrap;font-size:9px;font-weight:700;line-height:13px;padding:0 5px;border-radius:7px;background:#1b1209;border:1px solid #c9a35a;color:#ffe2a0}
#cbOv .cbslot .mk{position:absolute;left:-6px;top:-7px;min-width:19px;height:19px;padding:0 3px;box-sizing:border-box;border-radius:10px;background:#1b1209;border:1.5px solid #ffd27a;color:#ffe2a0;font-style:normal;font-size:11px;font-weight:800;line-height:16px;text-align:center;box-shadow:0 1px 3px rgba(0,0,0,.6)}
#cbOv .cbglow{position:absolute;left:39.6%;top:41.4%;width:20.8%;height:23%;border-radius:12% / 18%;pointer-events:none;box-shadow:0 0 0 2px rgba(255,226,130,.85),0 0 16px 4px rgba(255,210,90,.55);opacity:0;transition:opacity .3s}
#cbOv .cbglow.on{opacity:1;animation:cbgl 1.8s ease-in-out infinite alternate}
@keyframes cbgl{from{box-shadow:0 0 0 2px rgba(255,226,130,.7),0 0 10px 2px rgba(255,210,90,.35)}to{box-shadow:0 0 0 2px rgba(255,240,180,.95),0 0 18px 5px rgba(255,210,90,.6)}}
#cbOv .cbmsg{flex:none;height:44px;box-sizing:border-box;overflow:hidden;display:flex;align-items:center;justify-content:center;text-align:center;white-space:pre-line;font-size:13.5px;font-weight:700;line-height:1.35;color:#fff1cf;padding:2px 12px;text-shadow:0 1px 2px rgba(0,0,0,.7)}
#cbOv .cbmsg{transition:opacity .12s}#cbOv .cbmsg.und{opacity:0}
#cbOv .cbme{flex:none;margin-top:auto}
#cbOv .cbhand{flex:0 1 190px;min-height:104px;display:flex;align-items:center;justify-content:center;padding:14px 6px 4px;box-sizing:border-box}
#cbOv .cbhand .cbc{width:var(--cw,70px);margin-left:var(--ov,4px);transition:transform .16s ease-out}
#cbOv .cbhand .cbc:first-child{margin-left:0}
#cbOv .cbhand .cbc.sel{transform:translateY(-12px)}#cbOv .cbhand .cbc.sel>img{filter:drop-shadow(0 0 8px rgba(255,214,110,.95)) drop-shadow(0 4px 5px rgba(0,0,0,.5))}
#cbOv .cbhand .cbc.off>img{filter:brightness(.55) drop-shadow(0 2px 3px rgba(0,0,0,.5))}
#cbOv .cbhand .cbc.new{animation:cbin .4s ease-out both}
@keyframes cbin{from{transform:translateY(-30px) scale(.8);opacity:0}to{transform:none;opacity:1}}
#cbOv .cbc.tg::after,#cbOv .cbc.src::after,#cbOv .cbc.fl::after{content:"";position:absolute;inset:-2px;border-radius:inherit;pointer-events:none}
#cbOv .cbc.tg::after{box-shadow:0 0 0 2px rgba(255,238,170,.95),0 0 14px 4px rgba(255,198,64,.85);animation:cbtg .85s ease-in-out infinite alternate}
#cbOv .cbc.src::after{box-shadow:0 0 0 2px rgba(255,224,140,.9),0 0 10px 2px rgba(255,186,60,.5)}
#cbOv .cbc.fl::after{box-shadow:0 0 0 3px rgba(255,248,210,1),0 0 22px 8px rgba(255,208,90,.95);animation:cbfl 1.6s ease-out var(--fld,0s) both}
#cbOv .cbhand .cbc.tg{transform:translateY(-5px)}
#cbOv .cbtl{flex:none;display:inline-flex;align-items:center;gap:4px;margin-left:6px;padding:0 7px 0 6px;height:20px;border-radius:10px;background:rgba(20,12,4,.72);border:1px solid rgba(255,226,160,.55);color:#ffe9a8;font-size:12px;font-weight:700;line-height:1;font-variant-numeric:tabular-nums;white-space:nowrap}
#cbOv .cbtl[hidden]{display:none}
#cbOv .cbtl i{position:relative;flex:none;width:28px;height:5px;border-radius:3px;background:rgba(255,226,160,.2);overflow:hidden}
#cbOv .cbtl i::after{content:"";position:absolute;left:0;top:0;bottom:0;width:calc(var(--p,1) * 100%);border-radius:inherit;background:linear-gradient(90deg,#e2a83e,#ffe07a)}
#cbOv .cbtl .n::after{content:"秒";font-size:9.5px;margin-left:1px;opacity:.85}
#cbOv .cbtl.lo{border-color:rgba(255,128,96,.95);color:#ffb59c}
#cbOv .cbtl.lo i::after{background:linear-gradient(90deg,#d8452e,#ff8a5c)}
#cbOv .cbmod .cbtl.mt{margin:0;height:26px;padding:0 11px 0 9px;font-size:14.5px;border-radius:13px}
#cbOv .cbmod .cbtl.mt i{width:46px;height:6px}
@keyframes cbtg{from{opacity:.45}to{opacity:1}}
@keyframes cbfl{0%{opacity:0}14%{opacity:1}100%{opacity:0}}
#cbOv .cbuse.on .cd{animation:cbusg .9s ease-in-out infinite alternate}
@keyframes cbusg{from{filter:drop-shadow(0 4px 8px rgba(0,0,0,.6)) drop-shadow(0 0 2px rgba(255,222,120,.55))}to{filter:drop-shadow(0 4px 8px rgba(0,0,0,.6)) drop-shadow(0 0 11px rgba(255,212,84,1))}}
@media (prefers-reduced-motion:reduce){#cbOv .cbc.tg::after,#cbOv .cbuse.on .cd{animation:none}}
#cbOv .cbact{flex:none;height:48px;overflow:hidden;display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:nowrap;padding:4px 10px 6px;box-sizing:border-box}
#cbOv .cbact .cbb{flex:0 1 auto;white-space:nowrap}

#cbOv .cbfly{position:absolute;inset:0;pointer-events:none;z-index:5}
#cbOv .cbfl{position:absolute;border-radius:6.5% / 4.3%;will-change:transform;filter:drop-shadow(0 4px 6px rgba(0,0,0,.5))}
#cbOv .cbban{position:absolute;left:0;right:0;top:38%;z-index:6;text-align:center;pointer-events:none;opacity:0;transform:scale(.8);transition:opacity .22s,transform .22s}
#cbOv .cbban.on{opacity:1;transform:none}
#cbOv .cbban .bd{padding:6px 0 8px;background:linear-gradient(90deg,rgba(0,0,0,0),rgba(10,6,3,.86) 16%,rgba(10,6,3,.86) 84%,rgba(0,0,0,0))}
#cbOv .cbban b{display:inline-block;font-size:34px;line-height:1.2;letter-spacing:.06em}
#cbOv .cbban small{display:block;font-size:13px;font-weight:700;color:#fff1cf;margin-top:2px;text-shadow:0 1px 3px #000;white-space:pre-line;line-height:1.45}

#cbOv .cbmod{position:absolute;inset:0;z-index:8;display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;box-sizing:border-box;padding:calc(var(--sat,env(safe-area-inset-top)) + 10px) 16px calc(var(--sab,env(safe-area-inset-bottom)) + 12px);background:rgba(8,5,2,.8);text-align:center}
#cbOv .cbmod.on{display:flex}
#cbOv .cbmod h3{margin:0;font-size:18px;line-height:1.35}
#cbOv .cbmod p{margin:0;font-size:13.5px;line-height:1.65;color:#f0dfb6;max-width:330px}
#cbOv .cbmod .big{width:min(62vw,calc((100vh - 330px) * .6667),250px);aspect-ratio:2/3;border-radius:6.5% / 4.3%}
#cbOv .cbmod .big img{width:100%;height:100%;display:block}
#cbOv .cbmod .big>img,#cbOv .cbmod .big.bd{filter:drop-shadow(0 10px 18px rgba(0,0,0,.6))}#cbOv .cbmod .big.bd>img{filter:none}
#cbOv .cbmod .col{display:flex;flex-direction:column;gap:9px;width:100%;max-width:310px}
#cbOv .cbmod .rowb{display:flex;gap:9px;width:100%;max-width:330px}#cbOv .cbmod .rowb .cbb{flex:1 1 0}
#cbOv .cbmod .rowb.x7b .cbb{display:flex;flex-direction:column;align-items:center;line-height:1.25}#cbOv .cbmod .rowb.x7b .cbb small{font-size:11.5px;font-weight:600;opacity:.85}#cbOv .cbmod .rowb.x7b+.col{margin-top:8px}
#cbOv .cbmod .pick{display:flex;justify-content:center;gap:8px;flex-wrap:wrap}
#cbOv .cbmod .pick .cbc{width:min(17vw,74px)}
#cbOv .cbmod .pick .cbc.knw>img{filter:brightness(.5)}
#cbOv .cbmod.cbdm{background:rgba(8,5,2,.95)}
#cbOv .cbmod.cbask{gap:11px;background:rgba(8,5,2,.9)}
#cbOv .cbmod.cbask h3{font-size:22px}
#cbOv .cbmod.cbask .big{width:min(52vw,calc((100vh - 410px) * .6667),220px)}
#cbOv .cbmod .askq{font-size:14px;line-height:1.6;color:#f0dfb6}
#cbOv .cbmod p,#cbOv .cbmsg,#cbOv .cbtoast,#cbOv .cbend .gift,#cbOv .cbhelp .bd{word-break:keep-all;overflow-wrap:anywhere}
#cbOv .cbmod .askq b{display:block;font-size:20px;line-height:1.4;color:#ffe9a8}
#cbOv .cbmod .askq .nw{white-space:nowrap}
#cbOv .cbb.lg{min-height:58px;border-radius:29px;font-size:19px;padding:8px 10px}
#cbOv .cbmod .three{display:flex;justify-content:center;gap:8px}
#cbOv .cbmod .three .cbc{width:min(24vw,104px)}
#cbOv .cbmod .three.four{gap:6px}#cbOv .cbmod .three.four .cbc{width:min(19vw,84px)}
#cbOv .cbmod .rvord{font-family:"Dela Gothic One","Hiragino Sans",sans-serif;font-size:21px;letter-spacing:.06em;color:#9ff0c0;text-shadow:0 2px 0 rgba(0,0,0,.6)}
#cbOv .cbmod .rvord small{display:block;font-family:"BIZ UDPGothic","Hiragino Sans",sans-serif;font-size:12px;letter-spacing:0;color:#d9c08c;margin-top:2px}
#cbOv .cbturn small.rv{display:inline-block;margin-left:8px;padding:1px 8px;border-radius:10px;background:linear-gradient(180deg,#1f7a46,#0f4a2a);border:1px solid #7be0a5;color:#e8fff1;font-size:11px;letter-spacing:0;line-height:1.5;vertical-align:2px}
#cbOv .cbuse{position:absolute;left:50%;top:40%;z-index:7;width:min(calc(100% - 24px),390px);box-sizing:border-box;transform:translate(-50%,-50%) scale(.9);opacity:0;pointer-events:none;transition:opacity .22s,transform .22s}
#cbOv .cbuse.on{opacity:1;transform:translate(-50%,-50%);pointer-events:auto}
#cbOv .cbuse .in{display:flex;align-items:center;gap:12px;padding:11px 14px 11px 11px;border-radius:16px;background:linear-gradient(180deg,rgba(52,33,15,.97),rgba(22,13,6,.97));border:2px solid #c9a35a;box-shadow:0 10px 28px rgba(0,0,0,.6),inset 0 0 0 1px rgba(255,226,160,.18),inset 0 1px 0 rgba(255,240,200,.18)}
#cbOv .cbuse .cd{position:relative;flex:none;width:62px;aspect-ratio:2/3;filter:drop-shadow(0 4px 8px rgba(0,0,0,.6))}
#cbOv .cbuse .cd img{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
#cbOv .cbuse .cd.two{width:80px;aspect-ratio:auto;height:98px}
#cbOv .cbuse .cd.two img{width:62px;height:93px}
#cbOv .cbuse .cd.two img+img{left:18px;top:5px;transform:rotate(7deg)}
#cbOv .cbuse .tx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left}
#cbOv .cbuse .who{font-size:11.5px;font-weight:700;line-height:19px;padding:0 9px;border-radius:10px;white-space:nowrap}
#cbOv .cbuse.me .who{background:linear-gradient(180deg,#ffe9a8,#e2a83e);color:#3a2206}
#cbOv .cbuse.op .who{background:#3a1c10;border:1px solid #ffb38a;color:#ffd9c4;line-height:17px}
#cbOv .cbuse.both .who{background:#1b1209;border:1px solid #c9a35a;color:#ffe2a0;line-height:17px}
#cbOv .cbuse .tx b{font-size:22px;line-height:1.2;margin-top:1px}
#cbOv .cbuse .tx em{font-style:normal;font-size:15px;font-weight:700;line-height:1.3;color:#ffe9a8}
#cbOv .cbuse .tx small{font-size:12.5px;line-height:1.5;color:#f0dfb6;word-break:keep-all;overflow-wrap:anywhere}
#cbOv .cbdl{width:100%;max-width:340px;max-height:56vh;overflow:auto;-webkit-overflow-scrolling:touch;box-sizing:border-box;padding:2px 4px 6px}
#cbOv .cbdl h4{margin:12px 0 6px;font-size:14px;line-height:1.3;color:#ffe2a0;text-align:left;border-left:4px solid #e2a83e;padding-left:8px}
#cbOv .cbdl h4:first-child{margin-top:2px}
#cbOv .cbdl .none{font-size:12.5px;color:#bfa873;text-align:left;padding-left:12px}
#cbOv .cbdl .row{display:flex;align-items:center;gap:10px;padding:6px 8px;margin:5px 0;border-radius:12px;background:rgba(255,236,190,.06);border:1px solid rgba(255,226,160,.22)}
#cbOv .cbdl .row>b{flex:none;width:62px;font-size:12.5px;line-height:1.3;color:#ffe9a8;text-align:left}
#cbOv .cbdl .row>b small{display:block;font-size:10.5px;font-weight:400;color:#d9c08c}
#cbOv .cbdl .pr{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11px;line-height:1.2;color:#e6d3a6}
#cbOv .cbdl .cs{display:flex;justify-content:center;gap:6px}
#cbOv .cbdl .cbc{width:46px}
#cbOv .cbdl .cbc img{pointer-events:none}
#cbOv .cbvs{display:flex;align-items:flex-start;justify-content:center;gap:14px;width:100%}
#cbOv .cbvs .sd{display:flex;flex-direction:column;align-items:center;gap:6px;width:min(40vw,160px);transition:transform .35s ease-out,filter .35s,opacity .35s}
#cbOv .cbvs .sd span{font-size:13px;font-weight:700;color:#ffe2a0}
#cbOv .cbvs .sd.wn{transform:scale(1.06)}
#cbOv .cbvs .sd.ls{transform:scale(.92);filter:brightness(.5)}
#cbOv .cbvs .mid{align-self:center;font-size:22px}
#cbOv .cbflip{width:100%;aspect-ratio:2/3;perspective:700px}
#cbOv .cbflip .in{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .5s cubic-bezier(.3,.6,.3,1)}
#cbOv .cbflip.up .in{transform:rotateY(180deg)}
#cbOv .cbflip img{position:absolute;inset:0;width:100%;height:100%;display:block;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:6.5% / 4.3%;filter:drop-shadow(0 8px 12px rgba(0,0,0,.55))}
#cbOv .cbflip img.fc{transform:rotateY(180deg)}
#cbOv .cbres{min-height:52px;font-size:38px;line-height:1.15;opacity:0;transform:scale(.6);transition:opacity .25s,transform .3s cubic-bezier(.3,1.5,.5,1)}
#cbOv .cbres.on{opacity:1;transform:none}
#cbOv .cbres small{display:block;font-family:"BIZ UDPGothic","Hiragino Sans",sans-serif;font-size:13.5px;font-weight:700;color:#fff1cf;-webkit-text-fill-color:#fff1cf;letter-spacing:0;margin-top:2px}
#cbOv .cbmod.cbend{background:rgba(8,5,2,.9)}
#cbOv .cbend h3{font-size:40px;line-height:1.15}
#cbOv .cbend .sc{font-family:"Dela Gothic One","Hiragino Sans",sans-serif;font-size:26px;color:#ffe9a8;letter-spacing:.08em}
#cbOv .cbend .sc small{font-family:"BIZ UDPGothic","Hiragino Sans",sans-serif;font-size:12px;color:#d9c08c;letter-spacing:0;display:block}
#cbOv .cbmod .gift{display:flex;flex-direction:column;align-items:center;gap:6px;margin:2px 0 12px}
#cbOv .cbend .gift{min-height:240px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-size:14px;line-height:1.6;color:#fff1cf}
#cbOv .cbend .gift b{color:#ffe07a;font-size:17px}
@keyframes cbget{from{transform:scale(.5);opacity:0}to{transform:none;opacity:1}}
#cbOv .cbtoast{position:absolute;left:50%;top:calc(var(--sat,env(safe-area-inset-top)) + 54px);z-index:9;transform:translate(-50%,-8px);width:max-content;max-width:86%;box-sizing:border-box;padding:9px 16px;border-radius:16px;background:rgba(20,12,6,.94);border:1.5px solid #c9a35a;color:#fff1cf;font-size:13.5px;font-weight:700;line-height:1.5;text-align:center;white-space:pre-line;box-shadow:0 6px 16px rgba(0,0,0,.5);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s}
#cbOv .cbtoast.on{opacity:1;transform:translate(-50%,0)}

#cbOv .cbhelp{padding-left:0;padding-right:0}
#cbOv .cbhelp .hd{flex:none;height:48px;display:flex;align-items:center;gap:8px;padding:0 12px}
#cbOv .cbhelp .hd b{flex:1;text-align:center;font-size:17px;color:#ffe9a8;margin-right:64px}
#cbOv .cbhelp .bd{flex:1 1 auto;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:4px 18px 26px;font-size:13.5px;line-height:1.75;color:#f0dfb6}
#cbOv .cbhelp h4{display:flex;align-items:center;gap:8px;margin:24px 0 8px;font-size:16px;color:#ffe2a0;scroll-margin-top:6px}
#cbOv .cbhelp h4::before{content:attr(data-n);flex:none;width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,#ffe9a8,#e2a83e);color:#3a2206;font-size:14px;font-weight:700;box-shadow:0 1px 3px rgba(0,0,0,.5)}
#cbOv .cbhelp .hhero{margin:6px 0 4px;padding:12px 8px 10px;border-radius:16px;background:radial-gradient(120% 90% at 50% 0%,rgba(255,214,120,.16),rgba(255,214,120,.03));border:1px solid rgba(255,226,160,.3)}
#cbOv .cbhelp .hlead{margin:0 0 8px;text-align:center;font-weight:700;color:#ffe9a8;font-size:13.5px;line-height:1.5}
#cbOv .cbhelp .hpts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
#cbOv .cbhelp .hpt{display:flex;flex-direction:column;align-items:center;text-align:center;gap:1px;min-width:0}
#cbOv .cbhelp .hpt b{font-size:14.5px;color:#ffe07a;line-height:1.3}
#cbOv .cbhelp .hpt span{font-size:10.5px;line-height:1.35;color:#e8d3a4}
#cbOv .cbhelp .hpic{height:56px;width:100%;display:flex;align-items:center;justify-content:center}
#cbOv .cbhelp .hturns{gap:3px;flex-wrap:wrap;align-content:center}
#cbOv .cbhelp .hturns i{flex:none;font-style:normal;width:19px;height:19px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:10.5px;font-weight:700;color:#3a2206;background:linear-gradient(180deg,#ffe9a8,#e2a83e);box-shadow:0 1px 3px rgba(0,0,0,.5)}
#cbOv .cbhelp .hfan img{flex:none;width:24px;height:36px;margin-left:-13px;border-radius:2px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.7))}
#cbOv .cbhelp .hfan img:first-child{margin-left:0}
#cbOv .cbhelp .hvs img{flex:none;width:32px;height:48px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}
#cbOv .cbhelp .hvs em{font-style:normal;font-weight:700;color:#ff9b6a;margin:0 3px;font-size:11.5px}
#cbOv .cbhelp .htoc{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:12px 0 2px}
#cbOv .cbhelp .htoc button{min-height:38px;border-radius:12px;border:1px solid rgba(255,226,160,.4);background:rgba(255,236,190,.08);color:#ffe9a8;font:inherit;font-size:13px;font-weight:700;text-align:left;padding:4px 10px}
#cbOv .cbhelp .hcd{position:relative;flex:none;display:flex;flex-direction:column;align-items:center;gap:2px;padding:0;margin:0;border:0;background:none;color:inherit;font:inherit}
#cbOv .cbhelp .hcd img{display:block;width:100%;height:auto;aspect-ratio:2/3;filter:drop-shadow(0 2px 4px rgba(0,0,0,.6))}
#cbOv .cbhelp .hcd small{width:100%;text-align:center;font-size:10.5px;line-height:1.25;color:#ffe9a8}
#cbOv .cbhelp .hrank{margin:6px 0 4px;padding:10px 4px;border-radius:14px;background:rgba(255,236,190,.05);border:1px solid rgba(255,226,160,.2)}
#cbOv .cbhelp .hrk{display:flex;align-items:flex-start;justify-content:center;gap:2px;margin:4px 0}
#cbOv .cbhelp .hrk .hcd{width:min(17vw,64px)}
#cbOv .cbhelp .hrk0{position:relative;padding-top:20px}
#cbOv .cbhelp .hrk0 .hcd{width:min(22vw,84px)}
#cbOv .cbhelp .hrk>i{flex:none;font-style:normal;color:#e2a83e;font-weight:700;font-size:14px;align-self:center;margin-top:-14px}
#cbOv .cbhelp .hrk>i.eq{color:#ffe07a;font-size:18px}
#cbOv .cbhelp .hcrown{position:absolute;left:50%;top:0;transform:translateX(-50%);padding:0 10px;border-radius:10px;background:linear-gradient(180deg,#ffe9a8,#e2a83e);color:#3a2206;font-size:11.5px;font-weight:700;line-height:18px;white-space:nowrap}
#cbOv .cbhelp .hdir{display:flex;align-items:center;gap:6px;margin:8px 10px 4px;font-size:11px;color:#d9c08c}
#cbOv .cbhelp .hdir i{flex:1;height:2px;position:relative;background:linear-gradient(90deg,#ffe07a,rgba(255,224,122,.15))}
#cbOv .cbhelp .hdir i::after{content:"";position:absolute;right:-2px;top:-4px;border:5px solid transparent;border-left:7px solid rgba(255,224,122,.45)}
#cbOv .cbhelp .hnote{margin:6px 0}
#cbOv .cbhelp .hsteps{display:flex;flex-direction:column;gap:8px;margin:6px 0}
#cbOv .cbhelp .hst{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;background:rgba(255,236,190,.05);border:1px solid rgba(255,226,160,.18)}
#cbOv .cbhelp .hst .hpic{flex:none;width:100px;height:54px}
#cbOv .cbhelp .hst .hturns{gap:2px;flex-wrap:nowrap}
#cbOv .cbhelp .hst .hturns i{width:17px;height:17px;font-size:10px}
#cbOv .cbhelp .hst p{margin:0;flex:1;min-width:0;font-size:12.5px;line-height:1.6}
#cbOv .cbhelp .hscore b{font-family:"Dela Gothic One","Hiragino Sans",sans-serif;font-weight:400;font-size:26px;color:#ffe07a}
#cbOv .cbhelp .hscore i{font-style:normal;color:#d9c08c;margin:0 4px}
#cbOv .cbhelp .hflow{list-style:none;margin:6px 0;padding:0;display:flex;flex-direction:column;gap:8px}
#cbOv .cbhelp .hflow li{display:flex;gap:10px;align-items:flex-start;margin:0}
#cbOv .cbhelp .hflow li>i{flex:none;font-style:normal;width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#3a2410;border:1.5px solid #e2a83e;color:#ffe9a8;font-weight:700;font-size:13px;margin-top:2px}
#cbOv .cbhelp .hflow li>div>b{display:block;color:#ffe9a8;font-size:14px}
#cbOv .cbhelp .hflow span{display:block;font-size:12.5px;line-height:1.6}
#cbOv .cbhelp .hflow span b{color:#ffe9a8}
#cbOv .cbhelp .hsub{margin:4px 0 8px;font-size:12.5px;line-height:1.65}
#cbOv .cbhelp .hglow{color:#ffe07a;text-shadow:0 0 8px rgba(255,200,70,.9)}
#cbOv .cbhelp .hring{color:#ffe2a0;border:1px solid rgba(255,224,140,.9);border-radius:4px;padding:0 3px}
#cbOv .cbhelp .hef{display:flex;gap:10px;align-items:flex-start;margin:8px 0;padding:10px;border-radius:14px;background:rgba(255,236,190,.06);border:1px solid rgba(255,226,160,.24)}
#cbOv .cbhelp .hef>.hcd{width:72px}
#cbOv .cbhelp .hefr{flex:1;min-width:0}
#cbOv .cbhelp .hefr>b{display:block;color:#ffe9a8;font-size:14.5px;line-height:1.4}
#cbOv .cbhelp .hwhen{display:inline-block;margin:4px 0 2px;padding:0 8px;border-radius:9px;background:#3a2410;border:1px solid #c9a35a;color:#ffd98a;font-size:11px;font-weight:700;line-height:18px}
#cbOv .cbhelp .hneed{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:4px 0}
#cbOv .cbhelp .hmany{display:flex}
#cbOv .cbhelp .hmany img{flex:none;width:22px;height:33px;margin-left:-8px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}
#cbOv .cbhelp .hmany img:first-child{margin-left:0}
#cbOv .cbhelp .hneed em{font-style:normal;font-size:11.5px;color:#e8d3a4}
#cbOv .cbhelp .hefr p{margin:2px 0 0;font-size:12.5px;line-height:1.65}
#cbOv .cbhelp .hefr small{color:#d9c08c;font-size:11px}
#cbOv .cbhelp .hord{margin:10px 0;padding:10px 12px;border-radius:12px;border:1px dashed rgba(255,226,160,.45)}
#cbOv .cbhelp .hord>b{color:#ffe9a8}
#cbOv .cbhelp .hord ol{list-style:none;margin:4px 0 0;padding:0}
#cbOv .cbhelp .hord li{display:flex;align-items:center;gap:8px;margin:3px 0;font-size:12.5px}
#cbOv .cbhelp .hord li i{flex:none;font-style:normal;width:20px;height:20px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#e2a83e;color:#3a2206;font-size:11px;font-weight:700}
#cbOv .cbhelp .hwhere{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:6px 0}
#cbOv .cbhelp .hwhere>div{padding:8px 10px;border-radius:12px;font-size:11.5px;line-height:1.55}
#cbOv .cbhelp .hwhere>div>b{display:block;font-size:13.5px}
#cbOv .cbhelp .hwhere span b{color:#fff3c4}
#cbOv .cbhelp .hwhere .ok{background:rgba(120,200,140,.12);border:1px solid rgba(140,220,160,.55)}
#cbOv .cbhelp .hwhere .ok>b{color:#b8f0c4}
#cbOv .cbhelp .hwhere .no{grid-column:1/-1;display:flex;align-items:center;justify-content:center;gap:8px;background:rgba(255,120,100,.08);border:1px solid rgba(255,150,120,.4)}
#cbOv .cbhelp .hwhere .no>b{display:inline;color:#ffc2a8}
#cbOv .cbhelp .hcase{position:relative;width:100%;max-width:430px;margin:6px auto 10px;aspect-ratio:1100/185}
#cbOv .cbhelp .hcase>img{position:absolute;inset:0;width:100%;height:100%;display:block;filter:drop-shadow(0 4px 8px rgba(0,0,0,.55))}
#cbOv .cbhelp .hcase>span{position:absolute;display:flex;align-items:center;justify-content:center}
#cbOv .cbhelp .hcase>span img{height:92%;width:auto;max-width:96%;object-fit:contain;filter:drop-shadow(0 2px 3px rgba(0,0,0,.65))}
#cbOv .cbhelp .hgms{display:flex;flex-direction:column;gap:6px}
#cbOv .cbhelp .hgm{display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:12px;background:rgba(255,236,190,.05);border:1px solid rgba(255,226,160,.18)}
#cbOv .cbhelp .hgm .gm{flex:none;width:40px;height:40px;object-fit:contain;filter:drop-shadow(0 2px 3px rgba(0,0,0,.6))}
#cbOv .cbhelp .hgm>i{flex:none;font-style:normal;color:#c9a35a;font-size:11px}
#cbOv .cbhelp .hgm .hcd{width:38px}
#cbOv .cbhelp .hgm>div{min-width:0}
#cbOv .cbhelp .hgm b{display:block;color:#ffe9a8;font-size:13.5px;line-height:1.35}
#cbOv .cbhelp .hgm span{font-size:12px;color:#e8d3a4}
#cbOv .cbhelp .hgm em{font-style:normal;margin-left:6px;padding:0 6px;border-radius:8px;background:#3a2410;border:1px solid #c9a35a;color:#ffd98a;font-size:10.5px;white-space:nowrap}
#cbOv .cbhelp .hdt{margin:6px 0;border-radius:12px;border:1px solid rgba(255,226,160,.25);background:rgba(255,236,190,.04)}
#cbOv .cbhelp .hdt summary{list-style:none;cursor:pointer;padding:10px 12px;font-weight:700;color:#ffe9a8;display:flex;align-items:center;justify-content:space-between;gap:8px}
#cbOv .cbhelp .hdt summary::-webkit-details-marker{display:none}
#cbOv .cbhelp .hdt summary::after{content:"＋";flex:none;color:#e2a83e}
#cbOv .cbhelp .hdt[open] summary::after{content:"－"}
#cbOv .cbhelp .hdt ul{padding:0 12px 10px 1.9em}
#cbOv .cbhelp .hend{margin:16px 0 0;text-align:center;font-size:11.5px;color:#bfa873}
#cbOv .cbhelp ul{margin:0;padding-left:1.2em}#cbOv .cbhelp li{margin:2px 0}
#cbOv .cbmod.cbset{background:rgba(8,5,2,.93)}#cbOv .cbmod.cbset h3{font-size:22px}
#cbOv .cbsws{display:flex;flex-direction:column;gap:8px;width:100%;max-width:320px}
#cbOv .cbsw{display:flex;align-items:center;gap:10px;min-height:54px;box-sizing:border-box;padding:6px 8px 6px 14px;border-radius:16px;background:rgba(255,236,190,.07);border:1px solid rgba(255,226,160,.26);text-align:left}
#cbOv .cbsw>span{flex:1 1 auto;min-width:0;font-size:16px;font-weight:700;color:#ffe9a8;line-height:1.25}
#cbOv .cbsw>span small{display:block;font-size:11.5px;font-weight:400;color:#d9c08c}
#cbOv .cbseg{flex:none;display:flex;border-radius:21px;border:1.5px solid #c9a35a;overflow:hidden;background:#1b1209}
#cbOv .cbseg button{min-width:58px;height:40px;border:0;padding:0 10px;background:none;color:#bfa873;font-size:15px;font-weight:700}
#cbOv .cbseg button.on{background:linear-gradient(180deg,#ffe9a8,#e2a83e);color:#3a2206}
#cbOv .cbmenu .row.two .cbb{min-height:44px}
#cbOv .cbci{display:inline-block;width:1.35em;height:1.35em;vertical-align:-.32em;margin-right:.25em}
#cbOv .cbcoinl{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:0 2px;margin:0;font-size:13.5px;line-height:1.5;color:#f0dfb6}
#cbOv .cbcoinl b{color:#ffe07a;font-size:17px}
#cbOv .cbcoinl small{flex:0 0 100%;font-size:11.5px;color:#d9c08c}
#cbOv .cbturn small.stk{margin-left:10px;color:#ffe07a;font-size:11.5px}
#cbOv .cbstk{display:flex;flex-direction:column;gap:9px;width:100%;max-width:330px}
#cbOv .cbstk .blk{box-sizing:border-box;padding:9px 12px 11px;border-radius:16px;background:rgba(255,236,190,.07);border:1px solid rgba(255,226,160,.26);text-align:left}
#cbOv .cbstk .blk>b{display:block;font-size:15px;color:#ffe9a8}
#cbOv .cbstk .blk>small{display:block;font-size:11.5px;line-height:1.45;color:#d9c08c;margin-bottom:7px;word-break:keep-all;overflow-wrap:anywhere}
#cbOv .cbstk .chips{display:flex;flex-wrap:wrap;gap:6px}
#cbOv .cbstk .chips button{min-width:44px;height:40px;box-sizing:border-box;border-radius:20px;border:1.5px solid #c9a35a;background:#1b1209;color:#ffe9a8;font-size:15px;font-weight:700;padding:0 8px}
#cbOv .cbstk .chips button.on{background:linear-gradient(180deg,#ffe9a8,#e2a83e);color:#3a2206;border-color:#f7d27c}
#cbOv .cbstp{display:flex;align-items:center;justify-content:center;gap:14px}
#cbOv .cbstp button{width:48px;height:42px;border-radius:14px;border:1.5px solid #c9a35a;background:linear-gradient(180deg,#3a2616,#22150b);color:#ffe9a8;font-size:20px;font-weight:700;padding:0}
#cbOv .cbstp button:disabled{opacity:.35}
#cbOv .cbstp>b{min-width:74px;text-align:center;font-size:26px;line-height:1;color:#ffe07a}
#cbOv .cbstp>b small{font-size:13px;font-weight:400;color:#d9c08c;margin-left:2px}
#cbOv .cbstkl{margin:0;font-size:14px;color:#f0dfb6}#cbOv .cbstkl b{color:#ffe07a;font-size:16px}
#cbOv .cbtlh{margin:0;font-size:13px;color:#e8d3a4}
#cbOv .cbmod .cbstkv{font-size:16px;line-height:1.5;color:#f0dfb6}
#cbOv .cbmod .cbstkv b{color:#ffe07a;font-size:21px}#cbOv .cbmod .cbstkv i{font-style:normal;color:#c9a35a;margin:0 8px}
#cbOv .cbmod .cbhave b{color:#ffe07a;font-size:16px}#cbOv .cbmod .cbhave strong{color:#ffb38a}
#cbOv .cbmod.cbjoin{background:rgba(8,5,2,.93)}
#cbOv .cbend .gift .cbcl b{color:#ffe07a;font-size:15.5px}
#cbOv .cbend .gift .cbtkl{font-size:13.5px;color:#ffe9a8}
#cbOv .cbdz{padding-left:0;padding-right:0}
#cbOv .cbdz .hd{flex:none;height:48px;display:flex;align-items:center;gap:8px;padding:0 12px}
#cbOv .cbdz .hd b{flex:1;text-align:center;font-size:17px;color:#ffe9a8;margin-right:64px}
#cbOv .cbdz>.cbcoinr{margin:0 0 6px}
#cbOv .cbdz .tabs{flex:none;display:flex;gap:4px;margin:0 14px 4px;padding:3px;border-radius:24px;border:1.5px solid #c9a35a;background:#1b1209}
#cbOv .cbdz .tabs button{flex:1 1 0;min-width:0;height:40px;border:0;border-radius:20px;background:none;color:#bfa873;font-size:min(14px,3.75vw);font-weight:700;padding:0 2px;white-space:nowrap}
#cbOv .cbdz .tabs button.on{background:linear-gradient(180deg,#ffe9a8,#e2a83e);color:#3a2206}
#cbOv .cbdz .bd{flex:1 1 auto;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:0 12px 26px}
#cbOv .cbdz h4{display:flex;align-items:baseline;gap:8px;margin:14px 2px 7px;font-size:15px;color:#ffe2a0;border-left:4px solid #e2a83e;padding-left:8px}
#cbOv .cbdz h4 small{font-size:12px;font-weight:400;color:#d9c08c}
#cbOv .cbdz h4 .cbci,#cbOv .dzt .cbci{width:1.25em;height:1.25em;vertical-align:-.3em;margin-right:.12em}
#cbOv .cbdz .tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
#cbOv .cbdz .tiles.b{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
#cbOv .dzt{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;padding:6px 4px 7px;border-radius:12px;border:1.5px solid rgba(255,226,160,.22);background:rgba(255,236,190,.06);color:#f0dfb6}
#cbOv .dzt>img{width:100%;max-width:100px;height:auto;aspect-ratio:2/3;display:block;filter:drop-shadow(0 3px 5px rgba(0,0,0,.5))}
#cbOv .dzt span{font-size:12px;line-height:1.3;color:#ffe9a8;text-align:center;word-break:keep-all;overflow-wrap:anywhere}
#cbOv .dzt em{font-style:normal;font-size:11.5px;line-height:1.25;color:#d9c08c}
#cbOv .dzt.on{border-color:#f7d27c;background:rgba(255,214,120,.16);box-shadow:0 0 0 1px #f7d27c inset}
#cbOv .dzt.on em{color:#ffe07a;font-weight:700}
#cbOv .dzt.lk>img{filter:brightness(.6) saturate(.75) drop-shadow(0 3px 5px rgba(0,0,0,.5))}
#cbOv .dzq{display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:100%;max-width:100px;aspect-ratio:2/3;border-radius:7px;border:1.5px solid rgba(255,214,120,.55);background:radial-gradient(ellipse 80% 60% at 50% 38%,#4a2f78 0%,#1d1230 62%,#0d0816 100%);color:#ffe6a0;font:700 42px/1 "Hiragino Mincho ProN",serif;font-style:normal;text-shadow:0 0 14px rgba(255,214,120,.7),0 2px 0 #3a2406;box-shadow:inset 0 0 18px rgba(0,0,0,.6),0 3px 6px rgba(0,0,0,.5)}
#cbOv .cbmod .big .dzq{max-width:none;width:100%;height:100%;font-size:110px;border-radius:6.5% / 4.3%}
#cbOv .pkart.ul{cursor:pointer;-webkit-tap-highlight-color:transparent}
#cbOv .pkart.ul:active{transform:scale(.97)}
#cbOv .cbdz .dzn{margin:12px 4px 0;font-size:12px;line-height:1.6;color:#d9c08c}
#cbOv .cbmod.cbdzm{background:rgba(8,5,2,.93)}
#cbOv .cbmod.cbdzm h3 small{display:block;font-size:12.5px;font-weight:400;color:#d9c08c;letter-spacing:.04em}
#cbOv .cbmod .big.sm{width:min(36vw,calc((100vh - 420px) * .6667),150px)}
#cbOv .cbdz .tiles.d{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#cbOv .cbdz .tiles.d .dzt>img{max-width:none;aspect-ratio:1672/941;border-radius:6px}
#cbOv .cbmod .big.bd{width:min(calc(100vw - 32px),calc((100vh - 300px) * 1.777),420px);aspect-ratio:1672/941;border-radius:10px;overflow:hidden}
#cbOv .cbmod .big.bd.sm{width:min(64vw,calc((100vh - 400px) * 1.777),260px)}
#cbOv .cbmod .cbneed{font-size:12.5px;color:#ffb38a;text-align:center}
/* 第4.189版：カードパック（デザインカスタムのタブ・パックの絵・開ける画面・レア度の印）*/
#cbOv .cbdz .tabs button{font-size:min(14px,3.6vw)}
#cbOv .rr{display:inline-block;padding:1px 7px;border-radius:999px;font-style:normal;font-size:11px;font-weight:700;letter-spacing:.04em;line-height:1.45;white-space:nowrap}
#cbOv .rr.k-n{background:#3b4356;color:#dfe6f3;box-shadow:0 0 0 1px rgba(223,230,243,.35) inset}
#cbOv .rr.k-r{background:linear-gradient(120deg,#bfe6ff,#d6c8ff 50%,#ffd6f2);color:#1d2340}
#cbOv .rr.k-sr{background:linear-gradient(180deg,#fff3c4,#ffd76a 45%,#e2a83e);color:#3a2206;box-shadow:0 0 6px rgba(255,210,90,.55)}
#cbOv .dzt{position:relative}
#cbOv .dzt>.rr{position:absolute;left:3px;top:3px;font-size:10px;padding:0 6px;z-index:1;box-shadow:0 0 0 1.5px rgba(20,12,6,.9),0 2px 4px rgba(0,0,0,.5)}
#cbOv .dzt.r-r:not(.lk)>img{filter:drop-shadow(0 0 5px rgba(190,220,255,.7)) drop-shadow(0 3px 5px rgba(0,0,0,.5))}
#cbOv .dzt.r-sr:not(.lk)>img{filter:drop-shadow(0 0 6px rgba(255,214,110,.85)) drop-shadow(0 3px 5px rgba(0,0,0,.5))}
#cbOv .cbmod .cbneed.pk{color:#f3e2b8}
#cbOv .pkbox{display:flex;flex-direction:column;align-items:center;gap:9px;margin:12px 0 2px;padding:16px 12px 14px;border-radius:16px;border:1.5px solid rgba(255,214,120,.35);background:radial-gradient(110% 80% at 50% 18%,rgba(126,74,196,.3),rgba(20,12,30,0) 70%),rgba(255,236,190,.05)}
#cbOv .pkbox .cbb{width:min(100%,300px)}
#cbOv .pkbox .cbneed{margin:-2px 0 0;font-size:12.5px;line-height:1.55;color:#ffb38a;text-align:center}
#cbOv .pkc0{margin:2px 0 0;font-size:14px;color:#f3e2b8}
#cbOv .pkc0 b{color:#ffe07a;font-size:17px}
#cbOv .pkc0 .cbci{width:1.25em;height:1.25em;vertical-align:-.3em}
#cbOv .pkc1{margin:-4px 0 2px;font-size:12.5px;color:#d9c08c}
#cbOv .pkun{display:flex;align-items:center;gap:10px;margin:12px 0 0;padding:10px 12px;border-radius:14px;border:1.5px solid #ff9f4a;background:rgba(255,140,60,.14);font-size:13.5px;font-weight:700;color:#ffe2b8;line-height:1.45}
#cbOv .pkun span{flex:1 1 auto}#cbOv .pkun .cbb{flex:none;min-height:40px;padding:6px 16px}
#cbOv .cbdz .pkh3{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;margin:22px 2px 2px;font-size:16.5px;color:#ffe9a8}
#cbOv .cbdz .pkh3 small{font-size:12px;font-weight:400;color:#d9c08c}
#cbOv .pkhl{display:flex;flex-direction:column;gap:6px}
#cbOv .pkhi{display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;padding:6px 10px;border-radius:12px;border:1.5px solid rgba(255,226,160,.22);background:rgba(255,236,190,.06);color:#f0dfb6;text-align:left}
#cbOv .pkhi.un{border-color:#ff9f4a;background:rgba(255,140,60,.12)}
#cbOv .pkhi .w{flex:none;width:6.6em;font-size:12px;color:#d9c08c}
#cbOv .pkhi .cs{flex:1 1 auto;display:flex;gap:3px;min-width:0}
#cbOv .pkhi .cs img{width:min(9vw,34px);height:auto;aspect-ratio:2/3}
#cbOv .pkhi .cs img.r-r{filter:drop-shadow(0 0 3px rgba(190,220,255,.9))}#cbOv .pkhi .cs img.r-sr{filter:drop-shadow(0 0 4px rgba(255,214,110,.95))}
#cbOv .pkart{--pw:132px;position:relative;flex:none;width:var(--pw);aspect-ratio:600/1110;filter:drop-shadow(0 10px 16px rgba(0,0,0,.6))}
#cbOv .pkart img{position:absolute;inset:0;width:100%;height:100%;display:block;-webkit-user-drag:none;-webkit-user-select:none;user-select:none}
#cbOv .pkart::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(100deg,rgba(255,255,255,0) 40%,rgba(255,246,214,.34) 50%,rgba(255,255,255,0) 60%) no-repeat;background-size:250% 100%;background-position:150% 0;-webkit-mask:url(cb_pack.webp) 0 0/100% 100% no-repeat;mask:url(cb_pack.webp) 0 0/100% 100% no-repeat;animation:pkshn 5s ease-in-out infinite}
@keyframes pkshn{0%,58%{background-position:150% 0}100%{background-position:-50% 0}}
#cbOv .pkart .tp{clip-path:polygon(0 0, 100% 0, 100% 4.5%, 95% 3.9%, 90% 4.5%, 85% 3.9%, 80% 4.5%, 75% 3.9%, 70% 4.5%, 65% 3.9%, 60% 4.5%, 55% 3.9%, 50% 4.5%, 45% 3.9%, 40% 4.5%, 35% 3.9%, 30% 4.5%, 25% 3.9%, 20% 4.5%, 15% 3.9%, 10% 4.5%, 5% 3.9%, 0% 4.5%);-webkit-clip-path:polygon(0 0, 100% 0, 100% 4.5%, 95% 3.9%, 90% 4.5%, 85% 3.9%, 80% 4.5%, 75% 3.9%, 70% 4.5%, 65% 3.9%, 60% 4.5%, 55% 3.9%, 50% 4.5%, 45% 3.9%, 40% 4.5%, 35% 3.9%, 30% 4.5%, 25% 3.9%, 20% 4.5%, 15% 3.9%, 10% 4.5%, 5% 3.9%, 0% 4.5%);transform-origin:96% 4.2%}
#cbOv .pkart .bd{clip-path:polygon(0% 4.5%, 5% 3.9%, 10% 4.5%, 15% 3.9%, 20% 4.5%, 25% 3.9%, 30% 4.5%, 35% 3.9%, 40% 4.5%, 45% 3.9%, 50% 4.5%, 55% 3.9%, 60% 4.5%, 65% 3.9%, 70% 4.5%, 75% 3.9%, 80% 4.5%, 85% 3.9%, 90% 4.5%, 95% 3.9%, 100% 4.5%, 100% 100%, 0 100%);-webkit-clip-path:polygon(0% 4.5%, 5% 3.9%, 10% 4.5%, 15% 3.9%, 20% 4.5%, 25% 3.9%, 30% 4.5%, 35% 3.9%, 40% 4.5%, 45% 3.9%, 50% 4.5%, 55% 3.9%, 60% 4.5%, 65% 3.9%, 70% 4.5%, 75% 3.9%, 80% 4.5%, 85% 3.9%, 90% 4.5%, 95% 3.9%, 100% 4.5%, 100% 100%, 0 100%)}
#cbOv .cbmod .pkart.sm{--pw:96px}
#cbOv .cbmod .pkod{width:min(100%,340px);border-collapse:collapse;font-size:13px;color:#f0dfb6}
#cbOv .cbmod .pkod caption{font-size:12.5px;color:#d9c08c;padding-bottom:4px}
#cbOv .cbmod .pkod th,#cbOv .cbmod .pkod td{padding:6px 6px;border-bottom:1px solid rgba(255,226,160,.2);text-align:left;font-weight:700;vertical-align:top}
#cbOv .cbmod .pkod td{text-align:right;color:#ffe07a;white-space:nowrap}
#cbOv .cbmod .pkod small{display:block;font-size:11px;color:#d9c08c;font-weight:400}
#cbOv .cbmod p.sm{font-size:12px;color:#d9c08c}
#cbOv .cbmod.cbodm{background:rgba(8,5,2,.95);justify-content:flex-start;overflow-y:auto;-webkit-overflow-scrolling:touch}#cbOv .cbmod.cbodm>:first-child{margin-top:auto}#cbOv .cbmod.cbodm>:last-child{margin-bottom:auto}
#cbOv .cbpk{--k:1;align-items:center;background:radial-gradient(90% 55% at 50% 44%,rgba(98,56,160,.42),rgba(0,0,0,0) 72%),#0c0812}
#cbOv .cbpk .pkhd{flex:none;min-height:50px;display:flex;flex-direction:column;align-items:center;justify-content:center}
#cbOv .cbpk .pkhd b{font-size:22px;letter-spacing:.06em}
#cbOv .cbpk .pkhd small{font-size:12px;color:#d9c08c}
#cbOv .cbpk .pkmsg{flex:none;min-height:2.9em;margin:0 16px;display:flex;align-items:center;justify-content:center;text-align:center;white-space:pre-line;font-size:15px;font-weight:700;line-height:1.45;color:#ffe9a8}
#cbOv .cbpk .pkst{position:relative;flex:1 1 auto;min-height:0;width:100%;display:flex;align-items:center;justify-content:center}
#cbOv .cbpk .pkft{flex:none;width:100%;max-width:340px;box-sizing:border-box;padding:6px 16px 14px;display:flex;flex-direction:column;align-items:center;gap:6px}
#cbOv .cbpk .pkft>.cbb{width:100%}
#cbOv .cbpk .pkft .rowb{display:flex;gap:9px;width:100%}#cbOv .cbpk .pkft .rowb .cbb{flex:1 1 0;padding-left:8px;padding-right:8px;font-size:15px}
#cbOv .cbpk .pkft .rowb .cbb small{display:block;font-size:12px;font-weight:700;opacity:.85}#cbOv .cbpk .pkft .rowb .cbb small .cbci{width:1.2em;height:1.2em;vertical-align:-.28em}
#cbOv .cbpk .pkft .cbneed{margin:0;font-size:12px;color:#ffb38a;text-align:center;line-height:1.5}
#cbOv .cbpk .pkart.big{--pw:min(46vw,200px,calc((100vh - 300px) * .44));position:absolute;z-index:5;left:50%;top:50%;margin:calc(var(--pw) * -.925) 0 0 calc(var(--pw) * -.5);cursor:pointer;animation:pkin calc(.5s * var(--k)) cubic-bezier(.2,.9,.3,1.2) both,pkwob calc(2.8s * var(--k)) ease-in-out calc(.7s * var(--k)) infinite;transition:opacity calc(.42s * var(--k)),transform calc(.42s * var(--k))}
@keyframes pkin{from{opacity:0;transform:translateY(-36px) scale(.9)}to{opacity:1;transform:none}}
@keyframes pkwob{0%,80%,100%{transform:none}86%{transform:rotate(-2.2deg)}92%{transform:rotate(2deg)}}
#cbOv .cbpk .pkart.big .tp{transition:transform calc(.38s * var(--k)) cubic-bezier(.45,0,.8,.55),opacity calc(.38s * var(--k)) ease-in}
#cbOv .cbpk .pkart.big.rip{animation:none}
#cbOv .cbpk .pkart.big.rip .tp{transform:translate(9%,-8%) rotate(-16deg);opacity:0}
#cbOv .cbpk .pkart.big.gone{opacity:0;transform:translateY(34%) scale(.9);pointer-events:none;transition-duration:calc(.5s * var(--k));transition-timing-function:ease-in}
#cbOv .cbpk .pkgrid{--cw:min(29vw,128px,calc((100vh - 300px) / 3.1));display:flex;flex-direction:column;align-items:center;gap:16px}
#cbOv .cbpk .pkgrid .row{display:flex;flex-wrap:nowrap;justify-content:center;align-items:flex-start;gap:12px}
#cbOv .pkc{position:relative;width:var(--cw);aspect-ratio:2/3;padding:0;border:0;background:none;perspective:800px;opacity:0;-webkit-tap-highlight-color:transparent}
#cbOv .pkc.got{opacity:1}
#cbOv .pkc .in{position:absolute;inset:0;transform-style:preserve-3d;transition:transform calc(.46s * var(--k)) cubic-bezier(.3,.6,.3,1)}
#cbOv .pkc.up .in{transform:rotateY(180deg)}
#cbOv .pkc .in img{position:absolute;inset:0;width:100%;height:100%;display:block;backface-visibility:hidden;-webkit-backface-visibility:hidden;filter:drop-shadow(0 6px 10px rgba(0,0,0,.55))}
#cbOv .pkc .in .fr{transform:rotateY(180deg)}
#cbOv .pkc .sh{position:absolute;inset:2%;border-radius:6.5% / 4.3%;transform:rotateY(180deg);backface-visibility:hidden;-webkit-backface-visibility:hidden;pointer-events:none;opacity:0;
  background:linear-gradient(115deg,rgba(255,255,255,0) 38%,rgba(255,255,255,.55) 48%,rgba(196,232,255,.4) 53%,rgba(255,255,255,0) 63%);background-size:320% 100%;background-position:100% 0}
#cbOv .pkc.rv .sh{animation:pksw calc(1.2s * var(--k)) ease-in-out 1 both}
@keyframes pksw{0%{opacity:0;background-position:100% 0}14%{opacity:1}100%{opacity:0;background-position:0 0}}
#cbOv .pkc .gl{position:absolute;inset:-3px;border-radius:9% / 6%;opacity:0;pointer-events:none}
#cbOv .pkc.g-r .gl{box-shadow:0 0 14px 4px rgba(170,214,255,.85)}
#cbOv .pkc.g-gr .gl{box-shadow:0 0 14px 4px rgba(214,176,255,.85),0 0 26px 6px rgba(150,220,255,.4)}
#cbOv .pkc.g-sr .gl{box-shadow:0 0 16px 5px rgba(255,210,90,.9)}
#cbOv .pkc.g-gsr .gl{box-shadow:0 0 16px 5px rgba(255,214,110,.92),0 0 30px 8px rgba(255,150,230,.45)}
#cbOv .cbpk.out .pkc.got:not(.g-n):not(.up) .gl{animation:pkgl calc(2.4s * var(--k)) ease-in-out infinite alternate}
@keyframes pkgl{from{opacity:.35}to{opacity:1}}
#cbOv .pkc.up.r-r .gl,#cbOv .pkc.up.r-sr .gl{opacity:.75}
#cbOv .pkc.up:not(.rv).g-r .gl,#cbOv .pkc.up:not(.rv).g-gr .gl,#cbOv .pkc.up:not(.rv).g-sr .gl,#cbOv .pkc.up:not(.rv).g-gsr .gl{opacity:.75}
#cbOv .pkc.up.r-r:not(.g-r):not(.g-gr) .gl{box-shadow:0 0 12px 3px rgba(170,214,255,.8)}
#cbOv .pkc.up.r-sr:not(.g-sr):not(.g-gsr) .gl{box-shadow:0 0 14px 4px rgba(255,210,90,.85)}
#cbOv .pkc .bst{position:absolute;left:50%;top:50%;width:230%;aspect-ratio:1;border-radius:50%;opacity:0;pointer-events:none;transform:translate(-50%,-50%) scale(.2);
  background:radial-gradient(circle,rgba(255,240,180,.8) 0%,rgba(255,206,96,.34) 34%,rgba(255,206,96,0) 68%)}
#cbOv .pkc.rv.g-sr .bst,#cbOv .pkc.rv.g-gsr .bst{animation:pkbst calc(1.1s * var(--k)) ease-out 1 both}
@keyframes pkbst{0%{opacity:0;transform:translate(-50%,-50%) scale(.2)}28%{opacity:.85}100%{opacity:0;transform:translate(-50%,-50%) scale(1.1)}}
#cbOv .pkc>.rr,#cbOv .pkc>.nw,#cbOv .pkc>.hv{position:absolute;z-index:2;opacity:0;transform:scale(.6);transition:opacity calc(.25s * var(--k)) calc(.32s * var(--k)),transform calc(.25s * var(--k)) calc(.32s * var(--k));pointer-events:none}
#cbOv .pkc.up>.rr,#cbOv .pkc.up>.nw,#cbOv .pkc.up>.hv{opacity:1;transform:none}
#cbOv .pkc>.rr{left:-5px;top:-7px;box-shadow:0 0 0 1.5px rgba(20,12,6,.9),0 2px 5px rgba(0,0,0,.5)}
#cbOv .pkc>.nw{right:-5px;top:-7px;padding:1px 7px;border-radius:999px;background:#ff5b6e;color:#fff;font-size:11px;font-weight:700;letter-spacing:.06em;line-height:1.45;box-shadow:0 2px 6px rgba(0,0,0,.45)}
#cbOv .pkc>.hv{left:50%;bottom:-9px;margin-left:-2.9em;width:5.8em;text-align:center;padding:1px 0;border-radius:999px;background:rgba(20,12,6,.92);border:1px solid rgba(255,226,160,.5);color:#d9c08c;font-size:10.5px;font-weight:700;line-height:1.4}
@media (prefers-reduced-motion: reduce){#cbOv .pkart::after{animation:none;opacity:0}#cbOv .cbpk .pkart.big{animation:none;transition:opacity .2s}#cbOv .cbpk .pkart.big.gone{transform:none}#cbOv .cbpk .pkart.big .tp{transition:opacity .15s}#cbOv .cbpk .pkart.big.rip .tp{transform:none}#cbOv .pkc .in{transition:none}#cbOv .cbpk.out .pkc.got:not(.g-n):not(.up) .gl{animation:none;opacity:.8}#cbOv .pkc.rv .sh,#cbOv .pkc.rv .bst{animation:none}}
/* 第4.280版：新弾パック（五宝の覚醒）：パックを えらぶ・新しい レア度（シークレットレア・ウルトラシークレットレア・超ウルトラシークレットレア・ゴッドパック）・ゴッドパックの 入り */
#cbOv .pksw{display:flex;gap:6px;margin:10px 0 0}
#cbOv .pksw button{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:1px;padding:7px 4px 6px;border-radius:14px;border:1.5px solid rgba(255,214,120,.3);background:rgba(255,236,190,.05);color:#bfa873;font-size:min(15px,4vw);font-weight:700;line-height:1.3}
#cbOv .pksw button small{font-size:10.5px;font-weight:700;opacity:.9;white-space:nowrap}
#cbOv .pksw button.on{border-color:#e2a83e;background:linear-gradient(180deg,rgba(255,233,168,.2),rgba(226,168,62,.1));color:#ffe9a8;box-shadow:0 0 0 1px rgba(255,214,120,.22) inset}
#cbOv .pksw button.u.on{border-color:#c79bff;background:linear-gradient(180deg,rgba(214,166,255,.2),rgba(255,214,110,.1));color:#fff0c8}
#cbOv .pkbox.p2{background:radial-gradient(110% 80% at 50% 18%,rgba(200,150,40,.26),rgba(20,12,30,0) 70%),rgba(255,236,190,.05)}
#cbOv .pkbox.lk .pkart{opacity:.72}
#cbOv .pkc1 .gd{color:#ffd76a}
#cbOv .pkart.p2{aspect-ratio:600/1207}
#cbOv .pkart.p2::after{-webkit-mask-image:url(cb_pack2.webp);mask-image:url(cb_pack2.webp)}
#cbOv .pkart.p2 .tp{clip-path:polygon(0 0, 100% 0, 100% 9.1%, 95% 8.5%, 90% 9.1%, 85% 8.5%, 80% 9.1%, 75% 8.5%, 70% 9.1%, 65% 8.5%, 60% 9.1%, 55% 8.5%, 50% 9.1%, 45% 8.5%, 40% 9.1%, 35% 8.5%, 30% 9.1%, 25% 8.5%, 20% 9.1%, 15% 8.5%, 10% 9.1%, 5% 8.5%, 0% 9.1%);-webkit-clip-path:polygon(0 0, 100% 0, 100% 9.1%, 95% 8.5%, 90% 9.1%, 85% 8.5%, 80% 9.1%, 75% 8.5%, 70% 9.1%, 65% 8.5%, 60% 9.1%, 55% 8.5%, 50% 9.1%, 45% 8.5%, 40% 9.1%, 35% 8.5%, 30% 9.1%, 25% 8.5%, 20% 9.1%, 15% 8.5%, 10% 9.1%, 5% 8.5%, 0% 9.1%);transform-origin:96% 8.8%}
#cbOv .pkart.p2 .bd{clip-path:polygon(0% 9.1%, 5% 8.5%, 10% 9.1%, 15% 8.5%, 20% 9.1%, 25% 8.5%, 30% 9.1%, 35% 8.5%, 40% 9.1%, 45% 8.5%, 50% 9.1%, 55% 8.5%, 60% 9.1%, 65% 8.5%, 70% 9.1%, 75% 8.5%, 80% 9.1%, 85% 8.5%, 90% 9.1%, 95% 8.5%, 100% 9.1%, 100% 100%, 0 100%);-webkit-clip-path:polygon(0% 9.1%, 5% 8.5%, 10% 9.1%, 15% 8.5%, 20% 9.1%, 25% 8.5%, 30% 9.1%, 35% 8.5%, 40% 9.1%, 45% 8.5%, 50% 9.1%, 55% 8.5%, 60% 9.1%, 65% 8.5%, 70% 9.1%, 75% 8.5%, 80% 9.1%, 85% 8.5%, 90% 9.1%, 95% 8.5%, 100% 9.1%, 100% 100%, 0 100%)}
#cbOv .cbpk .pkart.big.p2{margin-top:calc(var(--pw) * -1.006)}
#cbOv .rr.k-se{background:linear-gradient(180deg,#ff6a78,#a3102a);color:#fff;box-shadow:0 0 6px rgba(255,60,80,.6)}
#cbOv .rr.k-use{background:linear-gradient(120deg,#ffffff,#c4ccd6 35%,#ffffff 52%,#a9b3bf 72%,#eef1f5);color:#1c222b;box-shadow:0 0 7px rgba(200,220,255,.85)}
#cbOv .rr.k-xus{border:1.5px solid transparent;background:linear-gradient(120deg,#16131c,#2e2a37 50%,#16131c) padding-box,linear-gradient(120deg,#ff8fb1,#ffd36a,#8dffc8,#8fd0ff,#d6a6ff,#ff8fb1) border-box;color:#fff;text-shadow:0 0 4px rgba(255,255,255,.75)}
#cbOv .rr.k-god{background:#140d04;color:#ffd76a;box-shadow:0 0 0 1.5px #e2a83e inset,0 0 7px rgba(255,200,90,.7)}
#cbOv .dzt.r-se:not(.lk)>img{filter:drop-shadow(0 0 6px rgba(255,60,80,.9)) drop-shadow(0 3px 5px rgba(0,0,0,.5))}
#cbOv .dzt.r-use:not(.lk)>img{filter:drop-shadow(0 0 7px rgba(240,244,255,.95)) drop-shadow(0 3px 5px rgba(0,0,0,.5))}
#cbOv .dzt.r-xus:not(.lk)>img{filter:drop-shadow(0 0 6px rgba(255,255,255,.95)) drop-shadow(0 0 4px rgba(255,160,220,.85)) drop-shadow(0 3px 5px rgba(0,0,0,.5))}
#cbOv .dzt.r-god:not(.lk)>img{filter:drop-shadow(0 0 7px rgba(255,214,110,.95)) drop-shadow(0 3px 5px rgba(0,0,0,.5))}
#cbOv .pkhi .cs img.r-se{filter:drop-shadow(0 0 3px rgba(255,60,80,.95))}#cbOv .pkhi .cs img.r-use{filter:drop-shadow(0 0 3px rgba(240,244,255,.95))}#cbOv .pkhi .cs img.r-god{filter:drop-shadow(0 0 3px rgba(255,214,110,.95))}#cbOv .pkhi .cs img.r-xus{filter:drop-shadow(0 0 3px rgba(255,255,255,.95)) drop-shadow(0 0 2px rgba(255,160,220,.9))}
#cbOv .pkc.g-se .gl{box-shadow:0 0 18px 6px rgba(255,46,70,.95),0 0 34px 10px rgba(120,0,24,.75)}
#cbOv .pkc.g-use .gl{box-shadow:0 0 18px 6px rgba(255,255,255,.95),0 0 40px 14px rgba(170,200,255,.6)}
#cbOv .pkc.g-xus .gl{box-shadow:0 0 20px 7px rgba(255,255,255,.98),0 0 46px 16px rgba(255,150,210,.6)}
#cbOv .pkc.g-god .gl{box-shadow:0 0 18px 6px rgba(255,214,110,.95),0 0 38px 12px rgba(255,130,210,.5)}
#cbOv .cbpk.out .pkc.got.g-use:not(.up) .gl{animation:pkgl calc(2.4s * var(--k)) ease-in-out infinite alternate,pkrb calc(4.5s * var(--k)) linear infinite}
#cbOv .cbpk.out .pkc.got.g-xus:not(.up) .gl{animation:pkgl calc(2s * var(--k)) ease-in-out infinite alternate,pkxr calc(3s * var(--k)) linear infinite}
@keyframes pkxr{0%,100%{box-shadow:0 0 20px 7px rgba(255,255,255,.98),0 0 48px 16px rgba(255,120,170,.65)}20%{box-shadow:0 0 20px 7px rgba(255,255,255,.98),0 0 48px 16px rgba(255,210,110,.65)}40%{box-shadow:0 0 20px 7px rgba(255,255,255,.98),0 0 48px 16px rgba(140,240,170,.65)}60%{box-shadow:0 0 20px 7px rgba(255,255,255,.98),0 0 48px 16px rgba(120,200,255,.7)}80%{box-shadow:0 0 20px 7px rgba(255,255,255,.98),0 0 48px 16px rgba(200,150,255,.7)}}
@keyframes pkrb{0%,100%{box-shadow:0 0 18px 6px rgba(255,255,255,.95),0 0 40px 14px rgba(255,140,170,.6)}33%{box-shadow:0 0 18px 6px rgba(255,255,255,.95),0 0 40px 14px rgba(150,240,170,.6)}66%{box-shadow:0 0 18px 6px rgba(255,255,255,.95),0 0 40px 14px rgba(150,190,255,.65)}}
#cbOv .pkc.up.r-se .gl,#cbOv .pkc.up.r-use .gl,#cbOv .pkc.up.r-xus .gl,#cbOv .pkc.up.r-god .gl{opacity:.75}
#cbOv .pkc.rv.g-se .bst,#cbOv .pkc.rv.g-use .bst,#cbOv .pkc.rv.g-xus .bst,#cbOv .pkc.rv.g-god .bst{animation:pkbst calc(1.1s * var(--k)) ease-out 1 both}
#cbOv .pkc.g-se .bst{background:radial-gradient(circle,rgba(255,110,120,.85) 0%,rgba(210,20,50,.38) 34%,rgba(120,0,20,0) 68%)}
#cbOv .pkc.g-use .bst{background:radial-gradient(circle,rgba(255,255,255,.95) 0%,rgba(200,220,255,.45) 34%,rgba(255,255,255,0) 68%)}
#cbOv .pkc.g-xus .bst{background:radial-gradient(circle,rgba(255,255,255,1) 0%,rgba(255,190,230,.55) 26%,rgba(160,210,255,.35) 46%,rgba(255,255,255,0) 70%)}
#cbOv .pkc.g-god .bst{background:radial-gradient(circle,rgba(255,246,200,.9) 0%,rgba(255,206,96,.4) 34%,rgba(255,206,96,0) 68%)}
#cbOv .pkfl{position:absolute;inset:-10%;pointer-events:none;opacity:0;z-index:4}
#cbOv .pkfl.se{background:radial-gradient(circle at 50% 50%,rgba(255,40,70,.5),rgba(80,0,16,.25) 45%,rgba(0,0,0,0) 70%);animation:pkfls calc(1.1s * var(--k)) ease-out 1 both}
#cbOv .pkfl.use{background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.7),rgba(190,215,255,.3) 45%,rgba(0,0,0,0) 72%);animation:pkfls calc(1.3s * var(--k)) ease-out 1 both}
#cbOv .pkfl.xus{background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.85),rgba(255,180,225,.42) 34%,rgba(150,205,255,.3) 52%,rgba(190,255,210,.18) 64%,rgba(0,0,0,0) 78%);animation:pkfls calc(1.8s * var(--k)) ease-out 1 both}
@keyframes pkfls{0%{opacity:0}16%{opacity:1}100%{opacity:0}}
#cbOv .cbpk.god{background:radial-gradient(90% 55% at 50% 44%,rgba(200,150,40,.38),rgba(0,0,0,0) 72%),#0c0812}
#cbOv .cbpk .pkart.big.gq{animation:gdq calc(.16s * var(--k)) linear infinite;filter:drop-shadow(0 0 16px rgba(255,214,110,.95)) drop-shadow(0 10px 16px rgba(0,0,0,.6))}
@keyframes gdq{0%,100%{transform:none}25%{transform:translate(-3px,1px) rotate(-1.4deg)}50%{transform:translate(2px,-1px) rotate(1.2deg)}75%{transform:translate(-1px,-2px) rotate(-.6deg)}}
#cbOv .cbpk .pkart.big.godk{filter:drop-shadow(0 0 14px rgba(255,214,110,.95)) drop-shadow(0 0 30px rgba(255,120,210,.5))}
#cbOv .cbgd{--k:1;position:absolute;inset:0;z-index:7;display:none;background:#000;overflow:hidden}
#cbOv .cbgd.on{display:block}
#cbOv .cbgd canvas{position:absolute;inset:0;width:100%;height:100%}
#cbOv .cbgd .ray{position:absolute;left:50%;top:46%;width:200vmax;height:200vmax;margin:-100vmax 0 0 -100vmax;border-radius:50%;opacity:0;background:repeating-conic-gradient(rgba(255,214,110,.22) 0deg 7deg,rgba(255,214,110,0) 7deg 20deg);-webkit-mask:radial-gradient(circle,#000 0,#000 16%,transparent 50%);mask:radial-gradient(circle,#000 0,#000 16%,transparent 50%)}
#cbOv .cbgd.logo .ray{animation:gdray calc(.9s * var(--k)) ease-out both,gdspin 30s linear infinite}
#cbOv .cbgd .lg{--w:min(66vw,280px);position:absolute;left:50%;top:46%;width:var(--w);display:flex;flex-direction:column;align-items:center;gap:12px;transform:translate(-50%,calc(var(--w) * -0.3234));transform-origin:50% calc(var(--w) * 0.3234);opacity:0}
#cbOv .cbgd.logo .lg{animation:gdin calc(.75s * var(--k)) cubic-bezier(.2,.9,.3,1.25) both}
#cbOv .cbgd .lg img{width:100%;height:auto;display:block;filter:drop-shadow(0 0 18px rgba(255,200,90,.55))}
#cbOv .cbgd .lg small{font-size:15px;font-weight:700;letter-spacing:.3em;padding-left:.3em;color:#ffe9a8}
#cbOv .cbgd.fade{transition:opacity calc(.45s * var(--k));opacity:0}
@keyframes gdin{from{opacity:0;transform:translate(-50%,calc(var(--w) * -0.3234)) scale(1.7)}to{opacity:1;transform:translate(-50%,calc(var(--w) * -0.3234)) scale(1)}}
@keyframes gdray{from{opacity:0}to{opacity:1}}
@keyframes gdspin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion: reduce){#cbOv .cbpk .pkart.big.gq{animation:none}#cbOv .cbgd.logo .ray{animation:gdray .3s both}#cbOv .cbgd.logo .lg{animation:gdray .3s both;opacity:1}#cbOv .pkfl{display:none}}
#cbOv .cbtst{margin:18px 2px 0;padding:10px 10px 12px;border-radius:14px;border:2px dashed #b98a4a;background:rgba(255,244,214,.08)}
#cbOv .cbtst b{display:block;color:#ffe9a8;font-size:14px}#cbOv .cbtst small{display:block;font-size:11.5px;color:#d9c08c;margin:2px 0 8px}
#cbOv .cbtst .r{display:flex;flex-wrap:wrap;gap:6px}
#cbOv .cbmenu .row.two .cbb .msn{white-space:nowrap}
#cbOv .cbms{padding-left:0;padding-right:0}
#cbOv .cbms .hd{flex:none;height:48px;display:flex;align-items:center;gap:8px;padding:0 12px}
#cbOv .cbms .hd b{flex:1;text-align:center;font-size:17px;color:#ffe9a8;margin-right:64px}
#cbOv .cbms>.cbcoinl{flex:none;margin:0 14px 4px;text-align:center}#cbOv .cbms>.cbcoinl small{line-height:1.5}
#cbOv .cbms .msrule{flex:none;margin:0 14px 8px;text-align:center;font-size:12px;line-height:1.5;color:#d9c08c}#cbOv .cbms .msrule b{color:#ffe2a0}#cbOv .cbms .nw{white-space:nowrap}      /* 第4.267版 */
#cbOv .cbms .msm{flex:none;margin:0 0 6px;text-align:center;font-size:14px;font-weight:700;line-height:1.35;color:#ffe2a0}
#cbOv .cbms .msm small{display:block;font-size:11.5px;font-weight:400;color:#d9c08c}
#cbOv .cbms .tabs{flex:none;display:flex;gap:4px;margin:0 14px 4px;padding:3px;border-radius:24px;border:1.5px solid #c9a35a;background:#1b1209}
#cbOv .cbms .tabs button{flex:1 1 0;height:44px;border:0;border-radius:22px;background:none;color:#bfa873;font-size:15px;font-weight:700;line-height:1.2;padding:0 6px}
#cbOv .cbms .tabs button small{display:block;font-size:11px;font-weight:400}
#cbOv .cbms .tabs button.on{background:linear-gradient(180deg,#ffe9a8,#e2a83e);color:#3a2206}
#cbOv .cbms .bd{flex:1 1 auto;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:0 14px 26px}
#cbOv .cbms h4{margin:12px 2px 6px;font-size:15px;color:#ffe2a0;border-left:4px solid #e2a83e;padding-left:8px}
#cbOv .cbms .cur{display:flex;align-items:baseline;justify-content:center;flex-wrap:wrap;gap:0 6px;margin:0 0 8px;font-size:13.5px;color:#f0dfb6}
#cbOv .cbms .cur b{font-family:"Dela Gothic One","Hiragino Sans",sans-serif;font-weight:400;font-size:30px;line-height:1.1;color:#ffe07a}
#cbOv .cbms .cur small{flex:0 0 100%;text-align:center;font-size:12px;color:#d9c08c}
#cbOv .cbms .cur .cbci{width:1.2em;height:1.2em;vertical-align:-.25em;margin-right:.1em}
#cbOv .cbms .msl{display:flex;flex-direction:column;gap:6px}
#cbOv .cbms .qmsi{margin:0 2px 4px;font-size:12.5px;line-height:1.6;color:#f0dfb6}
#cbOv .cbms .qmsi b{color:#ffe07a}
#cbOv .cbms .qmsg{display:flex;align-items:center;gap:6px;margin:12px 2px 6px;font-size:14px;color:#ffe2a0}
#cbOv .cbms .qmsg b{color:#ffe07a;font-size:16px}
#cbOv .cbms .qmsg span{display:inline-flex;gap:2px;margin-left:auto}
#cbOv .cbms .qmsg img{width:20px;height:20px;object-fit:contain;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}
#cbOv .cbms .qmsg img.u{opacity:.25;filter:grayscale(1) brightness(.7)}
@media (max-width:359px){#cbOv .cbms .qmsg{gap:3px;font-size:12.5px;white-space:nowrap}#cbOv .cbms .qmsg b{font-size:14px}#cbOv .cbms .qmsg img{width:16px;height:16px}}      /* 第4.328版：画面を拡大して いる iPhone（幅 320）で 見出しが 2段に 割れない */
#cbOv .msr{display:grid;grid-template-columns:5.4em 1fr auto;align-items:center;gap:6px;min-height:42px;box-sizing:border-box;padding:4px 12px;border-radius:12px;border:1.5px solid rgba(255,226,160,.2);background:rgba(255,236,190,.05);color:#d9c08c;font-size:14px}
#cbOv .msr .n{font-size:16px;color:#f0dfb6}
#cbOv .msr .c{font-weight:700;color:#f0dfb6}
#cbOv .msr .c .cbci{width:1.3em;height:1.3em;vertical-align:-.3em;margin-right:.15em}
#cbOv .msr em{font-style:normal;font-size:12.5px;font-weight:700}
#cbOv .msr.done{border-color:#f7d27c;background:rgba(255,214,120,.16)}
#cbOv .msr.done .n,#cbOv .msr.done .c{color:#ffe07a}
#cbOv .msr.done em{color:#ffe07a}
#cbOv .msr.next{border-color:#c9a35a;background:rgba(255,236,190,.1)}
#cbOv .msr.next em{color:#ffd9a0}
#cbOv .cbms .note{margin:12px 2px 0;padding:0 0 0 1.2em;font-size:12px;line-height:1.65;color:#d9c08c}
#cbOv .cbend .gift .cbmsn,#cbOv .cbend .gift .cbsbn,#cbOv .qvic .gift .cbmsn,#cbOv .cbmod .gift .cbmsn{display:inline-flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:0 5px;box-sizing:border-box;max-width:100%;padding:3px 14px 4px;border-radius:16px;border:1.5px solid #ffd76a;background:rgba(255,214,120,.15);font-size:13.5px;line-height:1.5;color:#fff1cf;animation:cbget .45s cubic-bezier(.2,1.4,.4,1) 1 both}
#cbOv .cbend .gift .cbmsn i,#cbOv .cbend .gift .cbsbn i,#cbOv .qvic .gift .cbmsn i,#cbOv .cbmod .gift .cbmsn i{font-style:normal}
#cbOv .cbend .gift .cbmsn b,#cbOv .cbend .gift .cbsbn b,#cbOv .qvic .gift .cbmsn b,#cbOv .cbmod .gift .cbmsn b{color:#ffe07a;font-size:15px}
#cbOv .cbend .gift .cbmsn .cbci,#cbOv .cbend .gift .cbsbn .cbci,#cbOv .qvic .gift .cbmsn .cbci,#cbOv .cbmod .gift .cbmsn .cbci{width:1.25em;height:1.25em;vertical-align:-.28em;margin-right:0}
#cbOv .cbend .gift .cbsbn{border-color:#ff9f4a;background:rgba(255,140,60,.16)}
#cbOv .cbend .gift .cbptn{display:inline-flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:0 5px;box-sizing:border-box;max-width:100%;padding:3px 14px 4px;border-radius:16px;border:1.5px solid #8fd6ff;background:rgba(110,190,255,.15);font-size:13.5px;line-height:1.5;color:#fff1cf;animation:cbget .45s cubic-bezier(.2,1.4,.4,1) 1 both}
#cbOv .cbend .gift .cbptn i{font-style:normal}#cbOv .cbend .gift .cbptn b{color:#ffe07a;font-size:15px}
@media (prefers-reduced-motion: reduce){#cbOv .cbend .gift .cbptn{animation:none}}
#cbOv .cbend .gift .cbctn,#cbOv .qvic .gift .cbctn{display:inline-flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:0 6px;box-sizing:border-box;max-width:100%;padding:3px 14px 4px;border-radius:16px;border:1.5px solid #6fe09a;background:rgba(80,200,120,.16);font-size:13.5px;line-height:1.5;color:#fff1cf;animation:cbget .45s cubic-bezier(.2,1.4,.4,1) 1 both}
#cbOv .cbend .gift .cbctn img,#cbOv .qvic .gift .cbctn img{height:1.6em;width:auto;border-radius:3px}#cbOv .cbend .gift .cbctn b,#cbOv .qvic .gift .cbctn b{color:#ffe07a;font-size:15px}#cbOv .cbend .gift .cbctn .cbci,#cbOv .qvic .gift .cbctn .cbci{width:1.25em;height:1.25em;vertical-align:-.28em;margin-right:0}
@media (prefers-reduced-motion: reduce){#cbOv .cbend .gift .cbctn,#cbOv .qvic .gift .cbctn{animation:none}}
#cbOv .qctl{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:2px 6px;font-size:13px;line-height:1.45;color:#ffe9b0}#cbOv .qctl img{height:1.5em;width:auto;border-radius:3px}
#cbOv .cbct .ctpic{margin:4px auto 8px;max-width:300px}#cbOv .cbct .ctpic img{display:block;width:100%;height:auto;filter:drop-shadow(0 4px 10px rgba(0,0,0,.45))}
#cbOv .cbct .ctb{display:flex;flex-direction:column;align-items:center;line-height:1.25}#cbOv .cbct .ctb b{font-size:22px;color:#8a1d05;text-shadow:0 1px 0 rgba(255,244,214,.7)}#cbOv .cbct .ctb small{font-size:11.5px;opacity:.85}#cbOv .cbct .ctb[disabled]{opacity:.45}
/* 第4.327版：通信対戦でもらえる増幅チケット（通信対戦の画面・終わりの画面）*/
#cbOv .cbstk .blk.ntb{display:flex;align-items:center;gap:11px}#cbOv .cbstk .blk.ntb>img{flex:none;width:96px;height:auto;filter:drop-shadow(0 3px 6px rgba(0,0,0,.45))}
#cbOv .cbstk .blk.ntb b{display:block;font-size:14.5px;line-height:1.4;color:#ffe9a8}#cbOv .cbstk .blk.ntb small{display:block;margin:2px 0 6px;font-size:11.5px;line-height:1.45;color:#d9c08c}
#cbOv .cbntk{display:flex;align-items:center;gap:17px;box-sizing:border-box;width:100%;max-width:330px;margin:2px auto;padding:9px 12px 9px 10px;border-radius:16px;border:1.5px solid #6fe09a;background:rgba(80,200,120,.16);text-align:left;animation:cbget .5s cubic-bezier(.2,1.4,.4,1) 1 both}
#cbOv .cbntk .pic{position:relative;flex:none;width:112px}#cbOv .cbntk .pic img{display:block;width:100%;height:auto;filter:drop-shadow(0 3px 6px rgba(0,0,0,.45))}
#cbOv .cbntk .pic i{position:absolute;right:-7px;bottom:-7px;min-width:34px;box-sizing:border-box;padding:0 6px;border-radius:13px;border:1.5px solid #fff4d2;background:#1f7a43;color:#fff;font:700 15px/22px "BIZ UDPGothic","Hiragino Sans",sans-serif;font-style:normal;text-align:center}
#cbOv .cbntk .tx{flex:1 1 auto;min-width:0}#cbOv .cbntk .tx b{display:block;font-size:12px;line-height:1.45;color:#dff5e6;word-break:normal}#cbOv .cbntk .tx em{display:block;font-style:normal;font-weight:700;font-size:19px;line-height:1.35;color:#ffe07a;white-space:nowrap}
#cbOv .cbntk.x5{border-color:#ffd76a;background:linear-gradient(180deg,rgba(255,206,92,.3),rgba(170,96,10,.22));box-shadow:0 0 18px rgba(255,206,92,.35)}#cbOv .cbntk.x5 .pic i{background:#b3261e}#cbOv .cbntk.x5 .tx b{color:#ffefc4}
@media (prefers-reduced-motion: reduce){#cbOv .cbntk{animation:none}}
/* 第4.327版：バトルコインを買う（コインの行のボタン・窓）*/
#cbOv .cbcoinr{display:flex;align-items:center;justify-content:center;gap:10px;flex:none}
#cbOv .cbb.sm.bybt{position:relative;min-height:32px;height:32px;margin:-4px 0;padding:0 13px;font-size:13.5px}#cbOv .cbb.sm.bybt::after{content:"";position:absolute;inset:-7px -6px}
#cbOv .cbmod.cbbuy{background:rgba(8,5,2,.95);justify-content:flex-start;overflow-y:auto;-webkit-overflow-scrolling:touch}#cbOv .cbmod.cbbuy>:first-child{margin-top:auto}#cbOv .cbmod.cbbuy>:last-child{margin-bottom:auto}
#cbOv .cbbuy .bynow{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;width:100%;max-width:350px}
#cbOv .cbbuy .bynow div{padding:6px 6px 7px;border-radius:12px;background:rgba(255,236,190,.09);border:1px solid rgba(255,226,160,.28)}
#cbOv .cbbuy .bynow small{display:block;font-size:11px;line-height:1.4;color:#d9c08c}#cbOv .cbbuy .bynow b{font-size:19px;line-height:1.3;color:#ffe07a;white-space:nowrap}#cbOv .cbbuy .bynow i{font-style:normal;font-size:12.5px;font-weight:400;color:#d9c08c;margin-left:2px}
#cbOv .cbbuy .bymsg{min-height:20px;font-size:13px;line-height:20px;font-weight:700;color:#a5f0bb}#cbOv .cbbuy .bymsg.ng{color:#ffb38a}
#cbOv .cbbuy .byl{display:flex;flex-direction:column;gap:7px;width:100%;max-width:350px}
#cbOv .cbbuy .byr{display:flex;align-items:center;gap:8px;box-sizing:border-box;min-height:54px;padding:6px 9px 6px 11px;border-radius:14px;background:rgba(255,236,190,.09);border:1.5px solid rgba(255,226,160,.3);text-align:left}
#cbOv .cbbuy .byr.cf{border-color:#ffd76a;background:rgba(255,214,120,.18)}#cbOv .cbbuy .byr.off .n,#cbOv .cbbuy .byr.off .c{opacity:.5}
#cbOv .cbbuy .byr .n{flex:none;min-width:91px;font-size:13px;color:#f0dfb6;white-space:nowrap}#cbOv .cbbuy .byr .n b{font-size:19px;color:#ffe07a;margin-right:1px}
#cbOv .cbbuy .byr .c{flex:1 1 auto;min-width:0;line-height:1.3;white-space:nowrap}#cbOv .cbbuy .byr .c b{display:block;font-size:15px;color:#fff1cf}#cbOv .cbbuy .byr .c small{display:block;font-size:11px;color:#d9c08c}
#cbOv .cbbuy .byr.cf .c{display:none}#cbOv .cbbuy .byr.cf [data-cb=byno]{margin-left:auto}
#cbOv .cbbuy .byr>i{flex:none;font-style:normal;font-size:12px;line-height:1.4;font-weight:700;color:#ffb38a;text-align:center;white-space:nowrap}
#cbOv .cbbuy .byr .cbb{flex:none;min-width:70px;min-height:40px}
@media (max-width:359px){#cbOv .cbbuy .byr.cf{flex-wrap:wrap}#cbOv .cbbuy .byr.cf .n{flex:1 0 100%}#cbOv .cbbuy .byr.cf .cbb{flex:1 1 auto;margin-left:0;padding:0 10px;white-space:nowrap}}
#cbOv .cbbuy .bynt{font-size:12px;line-height:1.6;color:#d9c08c}
/* 第4.196版：決戦調査（メニューのボタン・マップ・エリアの窓・フィールド・敵HPゲージ・戦のあいだ・勝利の演出）*/
#cbOv .cbmenu .cbb.qb{background:linear-gradient(180deg,#8a3aa0,#4a1660);color:#fff0fb;border-color:#e6b4ff;box-shadow:0 3px 0 #22072c,0 6px 12px rgba(0,0,0,.45),0 0 12px rgba(206,130,255,.35)}
#cbOv .cbmenu .cbb.qb small{color:#f3dcff}
#cbOv .cbmenu .cbb.qb:active{box-shadow:0 1px 0 #22072c,0 3px 6px rgba(0,0,0,.4)}
#cbOv .cbmenu .cbb.nb{background:linear-gradient(180deg,#2f86b3,#14425f);color:#eef8ff;border-color:#a9dcff;box-shadow:0 3px 0 #071c2b,0 6px 12px rgba(0,0,0,.45),0 0 12px rgba(120,200,255,.3)}
#cbOv .cbmenu .cbb.nb small{color:#d6efff}
#cbOv .cbmenu .cbb.nb:active{box-shadow:0 1px 0 #071c2b,0 3px 6px rgba(0,0,0,.4)}
#cbOv .cbnet>.cbb:not(.cbx),#cbOv .cbnet>.row{width:100%;max-width:330px;flex:none}
#cbOv .cbnet p,#cbOv .cbnet .stt{word-break:keep-all;overflow-wrap:anywhere}
#cbOv .cbnet>h2{margin-top:auto}      /* 短いときはまん中（上の .cbroom h2のmargin:0よりあと）*/
#cbOv .cbnet .row{display:flex;gap:10px}#cbOv .cbnet .row .cbb{flex:1 1 0;padding-left:6px;padding-right:6px}
#cbOv .cbnet .nmsg{font-size:13px;line-height:1.6;color:#ffc0a8;font-weight:700;max-width:330px}
#cbOv .cbnet .num:not(.in){font-size:44px}
#cbOv .cbnet .num.in.n6{gap:6px}#cbOv .cbnet .num.in.n6 span{width:42px;height:58px;line-height:58px;font-size:34px}
#cbOv .cbstk .chips button:disabled{opacity:.35}
#cbOv .cbkeys button[data-nkey=go]{font-size:17px}
#cbOv .cbkeys button[data-nkey=go]:not(:disabled){background:linear-gradient(180deg,#ffe9a8,#e2a83e);color:#3a2206;border-color:#f7d27c}
#cbOv .cbqmap{padding-left:0;padding-right:0}
#cbOv .cbqmap .hd{position:relative;flex:none;height:48px;display:flex;align-items:center;gap:8px;padding:0 12px}
#cbOv .cbqmap .hd b{flex:1;text-align:center;font-size:19px;margin-right:64px}
#cbOv .cbqmap .hd .qtt{position:absolute;right:12px;min-width:44px;padding:5px 8px}
#cbOv .cbqmap .hd .qtt[hidden]{display:none}
#cbOv .qmst{flex:none;margin:0 0 4px;text-align:center;font-size:14px;color:#f0dfb6}
#cbOv .qmst b{color:#ffe07a;font-size:17px}
#cbOv .qmw{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden}
/* 第4.203版：調査隊切符のゲージ（マップのすぐ上・マップと同じ幅：qMapLayout。2ついっしょにまん中に置く）。絵（数字を消したゲージ）＋ うめたこま（左から nこ分：clip-path）＋ 枚数の字 ＋ 次の1枚までの時間 */
#cbOv .qtg{position:relative;flex:none;display:block;width:96%;aspect-ratio:7.4549;margin:0 0 6px;padding:0;border:0;background:none;container-type:inline-size;-webkit-tap-highlight-color:transparent}
#cbOv .qtg img{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;-webkit-user-select:none;user-select:none}
#cbOv .qtg .n{position:absolute;right:20.12%;top:30.9%;transform:translateY(-52%);font:700 5.1cqw/1 "Avenir Next","Helvetica Neue","Hiragino Sans",sans-serif;color:#f6e3bf;letter-spacing:.01em;text-shadow:0 .12cqw .3cqw rgba(0,0,0,.75);pointer-events:none}
#cbOv .qtg .rc{position:absolute;right:31.5%;top:30.9%;transform:translateY(-50%);font:700 2.35cqw/1 "BIZ UDPGothic","Hiragino Sans",sans-serif;color:#e8cf98;white-space:nowrap;text-shadow:0 1px 2px rgba(0,0,0,.8);pointer-events:none}
#cbOv .qtg:active{filter:brightness(1.08)}
#cbOv .qpo .qpotk{margin-top:6px;font-size:13px;line-height:1.4;color:#f3dfae}
#cbOv .qpo .qpotk small{display:block;font-size:11.5px;color:#d9c08c}
#cbOv .tki{display:inline-block;height:1.45em;width:auto;vertical-align:-0.42em;margin:0 5px 0 0;filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.6))}
#cbOv .qpo .qpotk b{color:#ffe07a;font-size:16px}
#cbOv .qpo .qpob .cbb small:empty{display:none}
#cbOv .qpo .qpob .cbb small{display:block;font-size:11px;font-weight:700;color:#5a3a10}
#cbOv .qpo .qpob .cbb:disabled{opacity:.62;filter:grayscale(.35)}
#cbOv .cbmod .qtl{margin:4px 0;font-size:14px;color:#ffe9a8}
#cbOv .cbmod .qtl b{font-size:17px}
#cbOv .cbmod .qtl small{display:block;font-size:11.5px;color:#d9c08c}
#cbOv .cbmod .cbb[data-qt] .qtw:empty{display:none}
#cbOv .cbmod .cbb[data-qt]:disabled{opacity:.62;filter:grayscale(.35)}
#cbOv .cbmod.cbqtk .qtkm{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}
#cbOv .cbmod.cbqtk .tk{width:100%;max-width:340px;height:auto;filter:drop-shadow(0 6px 14px rgba(0,0,0,.6))}
#cbOv .cbmod.cbqtk h3{margin:2px 0 0}
#cbOv .cbmod.cbqtk p{margin:0;font-size:14px;line-height:1.55;color:#f3dfae}
#cbOv .cbmod.cbqtk .qtkn{font-size:16px;color:#ffe9a8}
#cbOv .cbmod.cbqtk .qtkn b{font-size:24px;color:#ffe07a}
#cbOv .cbmod.cbqtk .qtkr{font-size:14px;font-weight:700;color:#ffd27a}
#cbOv .cbmod.cbqtk .col{width:100%}
#cbOv .qmap{--u:.38px;position:relative;flex:none;border-radius:12px;overflow:hidden;box-shadow:0 8px 22px rgba(0,0,0,.6),0 0 0 1.5px rgba(255,214,120,.35)}
#cbOv .qmap>img{position:absolute;inset:0;width:100%;height:100%;display:block}
#cbOv .qmft{flex:none;margin:6px 0 2px;text-align:center}
#cbOv .qnd{position:absolute;left:calc((var(--x) - 40) * var(--u));top:calc((var(--y) - 40) * var(--u));width:calc(250 * var(--u));height:calc(80 * var(--u));border:0;padding:0;background:none;border-radius:calc(40 * var(--u))}
#cbOv .qnd i{position:absolute;font-style:normal;pointer-events:none}
#cbOv .qnd .ring{left:calc(8 * var(--u));top:calc(8 * var(--u));width:calc(64 * var(--u));height:calc(64 * var(--u));border-radius:50%}
#cbOv .qnd.op .ring{box-shadow:0 0 0 calc(3 * var(--u)) rgba(255,236,150,.95),0 0 calc(22 * var(--u)) calc(8 * var(--u)) rgba(255,200,80,.75);animation:qrg 1.8s ease-in-out infinite alternate}
@keyframes qrg{from{box-shadow:0 0 0 calc(3 * var(--u)) rgba(255,236,150,.8),0 0 calc(12 * var(--u)) calc(4 * var(--u)) rgba(255,200,80,.45)}to{box-shadow:0 0 0 calc(4 * var(--u)) rgba(255,246,190,1),0 0 calc(26 * var(--u)) calc(10 * var(--u)) rgba(255,200,80,.85)}}
#cbOv .qnd.lk::before{content:"";position:absolute;inset:calc(6 * var(--u)) calc(4 * var(--u)) calc(6 * var(--u)) calc(6 * var(--u));border-radius:calc(36 * var(--u));background:rgba(6,4,10,.55)}
#cbOv .qnd .lock{left:calc(16 * var(--u));top:calc(16 * var(--u));width:calc(48 * var(--u));height:calc(48 * var(--u));border-radius:50%;background:rgba(10,8,14,.78) center/56% no-repeat;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23e9d9b0' d='M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1zm2 0h6V7a3 3 0 0 0-6 0v3z'/%3E%3C/svg%3E");box-shadow:0 0 0 calc(2 * var(--u)) rgba(233,217,176,.55)}
#cbOv .qnd.nw .lock{animation:qul .9s ease-in .35s both}
@keyframes qul{0%{opacity:1;transform:none}40%{transform:scale(1.18) rotate(-8deg)}100%{opacity:0;transform:scale(1.6) rotate(10deg)}}
#cbOv .qnd.nw::before{animation:qulb .9s ease-in .35s both}
@keyframes qulb{to{opacity:0}}
#cbOv .qnd .stamp{left:calc(2 * var(--u));top:calc(24 * var(--u));padding:calc(3 * var(--u)) calc(7 * var(--u));border-radius:calc(8 * var(--u));border:calc(3 * var(--u)) solid #ff6a5c;color:#ffe6dc;background:rgba(150,16,20,.82);font-family:"Dela Gothic One","Hiragino Sans",sans-serif;font-size:calc(24 * var(--u));line-height:1.1;letter-spacing:.06em;transform:rotate(-14deg);box-shadow:0 calc(3 * var(--u)) calc(8 * var(--u)) rgba(0,0,0,.5)}
#cbOv .qnd .go{left:calc(-6 * var(--u));top:calc(-34 * var(--u));padding:calc(3 * var(--u)) calc(12 * var(--u));border-radius:calc(14 * var(--u));background:linear-gradient(180deg,#ffe9a8,#e2a83e);color:#3a2206;font-size:calc(24 * var(--u));font-weight:800;line-height:1.25;white-space:nowrap;box-shadow:0 calc(3 * var(--u)) calc(8 * var(--u)) rgba(0,0,0,.55);animation:qgo 1.8s ease-in-out infinite alternate}
@keyframes qgo{from{transform:translateY(0)}to{transform:translateY(calc(-5 * var(--u)))}}
#cbOv .cbmod.cbqa{background:rgba(8,5,2,.93)}
#cbOv .cbmod.cbqa h3 small{display:block;font-size:13px;letter-spacing:.2em}
#cbOv .cbmod.cbqa h3{font-size:24px}
#cbOv .qnd.sel .ring{animation:none;box-shadow:0 0 0 calc(4 * var(--u)) #fff6c8,0 0 calc(24 * var(--u)) calc(9 * var(--u)) rgba(255,214,110,.9)}
#cbOv .qnd.sel .go{visibility:hidden}
#cbOv .qpo{position:absolute;z-index:3;left:8px;top:8px;box-sizing:border-box;padding:9px 12px 12px;border-radius:16px;border:1.5px solid rgba(255,214,120,.85);background:linear-gradient(180deg,#4a3218 0%,#2c1b0b 55%,#1e1207 100%);box-shadow:0 12px 26px rgba(0,0,0,.7),0 0 0 1px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,236,180,.22);color:#f0dfb6;text-align:center;transform-origin:var(--tx,50%) 100%;animation:qpoin .18s ease-out both}
#cbOv .qpo.dn{transform-origin:var(--tx,50%) 0;animation-name:qpoind}
@keyframes qpoin{from{opacity:0;transform:translateY(8px) scale(.92)}to{opacity:1;transform:none}}
@keyframes qpoind{from{opacity:0;transform:translateY(-8px) scale(.92)}to{opacity:1;transform:none}}
#cbOv .qpo p{margin:0}
#cbOv .qpo .qpoh{line-height:1.2}
#cbOv .qpo .qpoh small{display:block;margin-bottom:2px;font-size:12px;font-weight:700;letter-spacing:.22em;color:#e9cf96}
#cbOv .qpo .qpoh b{font-size:21px;letter-spacing:.04em}
#cbOv .qpo .qpoi{margin-top:6px;font-size:14px;line-height:1.45}
#cbOv .qpo .qpoi b{color:#ffe07a;font-size:17px}
#cbOv .qpo .qpoi small{display:block;font-size:12.5px;color:#d9c08c}
#cbOv .qpo .qpoi .cbci{width:1.25em;height:1.25em;vertical-align:-.3em}
#cbOv .qpo .qpor{margin-top:6px;padding:4px 8px;border-radius:10px;border:1px solid rgba(255,140,120,.5);background:rgba(120,20,20,.32);font-size:12px;line-height:1.45;color:#ffd9cc}
#cbOv .qpo .qpob{display:flex;gap:8px;margin-top:10px}
#cbOv .qpo .qpob .cbb{flex:1 1 auto;min-width:0;min-height:46px;padding:8px 10px;font-size:15px}
#cbOv .qpo .qpob .cbb.dk{flex:0 0 34%}
#cbOv .qpo .qpob .cbb.dk:only-child{flex:1 1 auto}
#cbOv .qpo .qpot{position:absolute;left:var(--tx,50%);bottom:-8px;width:14px;height:14px;margin-left:-7.75px;background:#1e1207;border-right:1.5px solid rgba(255,214,120,.85);border-bottom:1.5px solid rgba(255,214,120,.85);transform:rotate(45deg);font-style:normal;pointer-events:none}
#cbOv .qpo.dn .qpot{bottom:auto;top:-8px;background:#4a3218;transform:rotate(225deg)}
#cbOv .cbqf{padding:0;max-width:none}
#cbOv .qfw{position:absolute;inset:0;overflow:hidden;background:#000}
#cbOv .qfld{position:absolute;opacity:0;transition:opacity .6s}
#cbOv .cbqf.in .qfld{opacity:1}
#cbOv .qfld>.bg{position:absolute;inset:0;width:100%;height:100%;display:block}
#cbOv .qfld>.qe{position:absolute;display:block;opacity:.001;transform:translate(-50%,-70.42%);transform-origin:50% 70.42%;pointer-events:none;will-change:transform,opacity}
#cbOv .qfld>.qe>img{display:block;width:100%;height:auto}
#cbOv .qfld>.qe>.q2{position:absolute;left:0;top:0;filter:brightness(2.4) blur(3px);opacity:.001;will-change:opacity}
#cbOv .qfld.en>.qe{animation:qein 1s cubic-bezier(.2,.8,.3,1) both}
#cbOv .qfld.en>.qe>.q2{animation:qeg .9s ease-out both}
@keyframes qein{0%{opacity:0;transform:translate(-50%,-70.42%) scale(1.09)}30%{opacity:1}100%{opacity:1;transform:translate(-50%,-70.42%) scale(1)}}
@keyframes qeg{0%{opacity:.9}100%{opacity:0}}
#cbOv .qfld>.qdu{position:absolute;aspect-ratio:3/1;transform:translate(-50%,-62%);border-radius:50%;opacity:0;pointer-events:none;will-change:transform,opacity;background:radial-gradient(closest-side,rgba(232,214,180,.55),rgba(200,180,150,.25) 55%,rgba(200,180,150,0))}
#cbOv .qfld.en>.qdu{animation:qdu 1.3s ease-out .15s both}
@keyframes qdu{0%{opacity:0;transform:translate(-50%,-62%) scale(.5)}25%{opacity:.9}100%{opacity:0;transform:translate(-50%,-62%) scale(1.35)}}
#cbOv .qfld>.qsh{position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 70% at 50% 60%,rgba(0,0,0,0) 40%,rgba(0,0,0,.35) 100%)}
#cbOv .cbqf .cbx{z-index:4}
#cbOv .qtel{position:absolute;left:0;right:0;top:calc(var(--sat,env(safe-area-inset-top)) + 58px);z-index:3;text-align:center;opacity:0;transform:translateX(-36px);transition:opacity .35s,transform .5s cubic-bezier(.2,.8,.3,1);pointer-events:none}
#cbOv .qtel.on{opacity:1;transform:none}
#cbOv .qtel .bd{padding:10px 8px 12px;background:linear-gradient(90deg,rgba(40,4,8,0),rgba(40,4,8,.86) 12%,rgba(40,4,8,.86) 88%,rgba(40,4,8,0));border-top:1.5px solid rgba(255,190,120,.55);border-bottom:1.5px solid rgba(255,190,120,.55)}
#cbOv .qtel b{display:block;font-size:30px;line-height:1.2;letter-spacing:.06em}
#cbOv .qtel small{display:block;font-size:15px;font-weight:700;line-height:1.45;color:#fff1cf;margin-top:4px;text-shadow:0 1px 3px #000;word-break:keep-all;overflow-wrap:anywhere}
#cbOv .qnm{position:absolute;left:50%;bottom:calc(var(--sab,env(safe-area-inset-bottom)) + 72px);z-index:3;transform:translate(-50%,8px);opacity:0;transition:opacity .35s,transform .35s;padding:5px 20px 6px;border-radius:999px;background:rgba(14,8,4,.82);border:1.5px solid #c9a35a;color:#ffe9a8;font-family:"Dela Gothic One","Hiragino Sans",sans-serif;font-size:20px;letter-spacing:.08em;white-space:nowrap;pointer-events:none;box-shadow:0 4px 12px rgba(0,0,0,.5)}
#cbOv .qnm.on{opacity:1;transform:translate(-50%,0)}
#cbOv .qsay{position:absolute;left:12px;right:12px;bottom:calc(var(--sab,env(safe-area-inset-bottom)) + 16px);z-index:3;min-height:112px;box-sizing:border-box;padding:18px 18px 24px;border-radius:16px;background:linear-gradient(180deg,rgba(30,19,9,.9),rgba(12,8,4,.94));border:2px solid #c9a35a;box-shadow:0 0 0 1px rgba(0,0,0,.6) inset,0 8px 20px rgba(0,0,0,.55);opacity:0;transform:translateY(14px);transition:opacity .3s,transform .3s;pointer-events:none}
#cbOv .qsay.on{opacity:1;transform:none}
#cbOv .qsay p{margin:0;font-size:18px;line-height:1.7;font-weight:700;color:#fff6e0;word-break:keep-all;overflow-wrap:anywhere}
#cbOv .qsay .nx{position:absolute;right:16px;bottom:7px;font-style:normal;color:#ffd27a;font-size:13px;animation:qnx 1s ease-in-out infinite}
@keyframes qnx{0%,100%{transform:translateY(0)}50%{transform:translateY(4px)}}
#cbOv .qtap{position:absolute;left:50%;bottom:calc(var(--sab,env(safe-area-inset-bottom)) + 18px);z-index:3;transform:translateX(-50%);opacity:0;transition:opacity .4s;padding:8px 22px;border-radius:999px;background:linear-gradient(180deg,#ffe9a8,#e2a83e);color:#3a2206;font-size:16px;font-weight:800;white-space:nowrap;pointer-events:none;box-shadow:0 4px 12px rgba(0,0,0,.5)}
#cbOv .qtap.on{opacity:1;animation:qtp 1.4s ease-in-out .4s infinite alternate}
@keyframes qtp{from{transform:translateX(-50%) scale(1)}to{transform:translateX(-50%) scale(1.06)}}
#cbOv .cbgame.qm .cbtop{height:68px;gap:6px;padding:0 8px}
#cbOv .cbgame.qm .cbturn{display:none}
#cbOv .cbgame:not(.qm) .qhp,#cbOv .cbgame:not(.qm) .cbwho .qt{display:none}
#cbOv .cbwho .qt{font-size:11.5px;color:#d9c08c;white-space:nowrap}
#cbOv .qhp{--gh:62px;position:relative;flex:1 1 auto;min-width:0;height:var(--gh);display:flex}
#cbOv .qhp>img{flex:none;height:100%;width:auto;display:block}
#cbOv .qhp>.l{aspect-ratio:526/294}
#cbOv .qhp>.r{aspect-ratio:156/294}
#cbOv .qhp>.m{flex:1 1 auto;min-width:0;background:url(cb_q_hm.webp) 0 0/100% 100% no-repeat}
#cbOv .qhp .qbar{--cl:calc(var(--gh) * .0493);--cr:calc(var(--gh) * .0833);position:absolute;left:calc(var(--gh) * 1.6769);right:calc(var(--gh) * .3963);top:calc(var(--gh) * .3537);height:calc(var(--gh) * .3350);overflow:hidden;-webkit-clip-path:polygon(var(--cl) 0,calc(100% - var(--cr)) 0,100% var(--cr),100% calc(100% - var(--cr)),calc(100% - var(--cr)) 100%,var(--cl) 100%,0 calc(100% - var(--cl)),0 var(--cl));clip-path:polygon(var(--cl) 0,calc(100% - var(--cr)) 0,100% var(--cr),100% calc(100% - var(--cr)),calc(100% - var(--cr)) 100%,var(--cl) 100%,0 calc(100% - var(--cl)),0 var(--cl))}
#cbOv .qhp .qbar>i{position:absolute;left:0;top:0;bottom:0;font-style:normal}
#cbOv .qhp .dmg{width:100%;background:linear-gradient(180deg,#fff8de 0%,#ffe28e 45%,#f2b447 100%);transition:width .7s ease-in .55s}
#cbOv .qhp .fill{width:100%;background:linear-gradient(180deg,rgba(255,236,226,.7) 0,rgba(255,236,226,0) 2px),linear-gradient(180deg,#ff8b74 0%,#ff5248 24%,#e8262f 52%,#b8121f 80%,#860914 100%);transition:width .35s ease-out}
#cbOv .qhp .sg{position:absolute;inset:0}
#cbOv .qhp .sg i{position:absolute;top:0;bottom:0;width:2px;margin-left:-1px;background:rgba(18,8,4,.9)}
#cbOv .qhp .nm{position:absolute;left:calc(var(--gh) * 1.6769 + 8px);right:calc(var(--gh) * .3963 + 6px);top:calc(var(--gh) * .3537);height:calc(var(--gh) * .3350);display:flex;align-items:center;font-size:12px;font-weight:800;color:#fff;text-shadow:0 0 2px #000,0 0 3px #000,0 1px 2px #000;white-space:nowrap;overflow:hidden;letter-spacing:.02em;pointer-events:none}
#cbOv .qhp .fl{position:absolute;left:calc(var(--gh) * .085);top:calc(var(--gh) * .116);width:calc(var(--gh) * .653);height:calc(var(--gh) * .769);border-radius:30% 30% 50% 50%;opacity:0;pointer-events:none;background:radial-gradient(closest-side,rgba(255,255,255,.95),rgba(255,120,90,.6) 60%,rgba(255,80,60,0))}
#cbOv .qhp.hit{animation:qhit .45s ease-out}
#cbOv .qhp.hit .fl{animation:qfl .55s ease-out}
@keyframes qhit{0%{transform:none}15%{transform:translateX(-4px)}30%{transform:translateX(4px)}45%{transform:translateX(-3px)}60%{transform:translateX(2px)}100%{transform:none}}
@keyframes qfl{0%{opacity:.9}100%{opacity:0}}
#cbOv .qhp.ko>.l{filter:grayscale(.55) brightness(.8)}
#cbOv .cbmod.qend .cbb small{display:block;font-weight:400;font-size:11.5px;opacity:.85}
#cbOv .cbmod.qend{background:linear-gradient(180deg,rgba(8,5,2,0) 0,rgba(8,5,2,0) calc(var(--sat,env(safe-area-inset-top)) + 68px),rgba(8,5,2,.9) calc(var(--sat,env(safe-area-inset-top)) + 78px))}      /* 上の敵HPゲージは見えたまま（窓の中はいつものこさ）*/
#cbOv .cbmod.qvic{background:rgba(6,4,2,.94);overflow:hidden}
#cbOv .qv{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:8px;width:100%}
#cbOv .qv>i{position:absolute;pointer-events:none;font-style:normal}
#cbOv .qv .rays{left:50%;top:24%;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;z-index:-1;opacity:0;background:repeating-conic-gradient(from 0deg,rgba(255,214,110,.16) 0deg 7deg,rgba(255,214,110,0) 7deg 20deg);-webkit-mask-image:radial-gradient(closest-side,#000 18%,transparent 72%);mask-image:radial-gradient(closest-side,#000 18%,transparent 72%);animation:qry 1s ease-out .1s forwards,qrr 24s linear infinite}
#cbOv .qv.t2 .rays{background:repeating-conic-gradient(from 0deg,rgba(255,214,110,.2) 0deg 6deg,rgba(255,150,90,0) 6deg 15deg)}
#cbOv .qv.t3 .rays{background:repeating-conic-gradient(from 0deg,rgba(255,230,140,.24) 0deg 6deg,rgba(210,150,255,.08) 6deg 9deg,rgba(255,150,90,0) 9deg 15deg);animation:qry 1s ease-out .1s forwards,qrr 16s linear infinite}
@keyframes qry{to{opacity:1}}
@keyframes qrr{to{transform:rotate(360deg)}}
#cbOv .qv .glow{left:50%;top:24%;width:120vw;height:120vw;margin:-60vw 0 0 -60vw;z-index:-1;border-radius:50%;opacity:0;background:radial-gradient(closest-side,rgba(255,236,170,.75),rgba(255,190,90,.25) 45%,rgba(255,190,90,0));animation:qgl 1.4s ease-out both}
@keyframes qgl{0%{opacity:0;transform:scale(.3)}25%{opacity:.85}100%{opacity:.35;transform:scale(1)}}
#cbOv .qv .wave{left:50%;top:24%;width:60vw;height:60vw;margin:-30vw 0 0 -30vw;z-index:-1;border-radius:50%;border:3px solid rgba(255,230,150,.85);opacity:0;animation:qwv 1.6s ease-out .2s both}
#cbOv .qv .wave.w2{border-color:rgba(214,170,255,.7);animation-delay:.55s}
@keyframes qwv{0%{opacity:.9;transform:scale(.2)}100%{opacity:0;transform:scale(1.9)}}
#cbOv .qv .en{--ew:min(76vw,calc((100vh - 470px) * 1.3),300px);position:relative;width:var(--ew);height:calc(var(--ew) / 1.3);display:flex;align-items:flex-start;justify-content:center;animation:qen .7s cubic-bezier(.3,1.5,.5,1) both}
#cbOv .qv .en img{height:calc(var(--ew) / 1.3 * 1.42);width:auto;max-width:none;display:block;flex:none;-webkit-mask-image:linear-gradient(180deg,#000 66%,transparent 70.4%);mask-image:linear-gradient(180deg,#000 66%,transparent 70.4%);filter:saturate(.85) brightness(.9)}      /* 絵の下の影・うつりこみ（蹄の線より下：1/1.42）は見せない */
#cbOv .qv .stamp{position:absolute;right:-4%;bottom:12%;padding:4px 14px;border-radius:12px;border:3px solid #ff6a5c;background:rgba(150,16,20,.85);color:#ffe6dc;font-family:"Dela Gothic One","Hiragino Sans",sans-serif;font-size:26px;line-height:1.15;letter-spacing:.08em;transform:rotate(-14deg);box-shadow:0 4px 12px rgba(0,0,0,.55);animation:qst .45s cubic-bezier(.3,1.6,.5,1) .55s both}
@keyframes qen{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:none}}
@keyframes qst{from{opacity:0;transform:rotate(-14deg) scale(2.2)}to{opacity:1;transform:rotate(-14deg) scale(1)}}
#cbOv .qv h3{margin:2px 0 0;font-size:40px;line-height:1.15;letter-spacing:.06em;animation:qh3 .6s cubic-bezier(.3,1.5,.5,1) .3s both}
#cbOv .qv.t3 h3{font-size:44px}
@keyframes qh3{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}
#cbOv .qv .sub{margin:0;font-size:15px;font-weight:700;color:#fff1cf;text-align:center;line-height:1.5}
#cbOv .qv .sub small{font-size:13px;color:#f3dcff}
#cbOv .qget{display:inline-flex;align-items:center;gap:12px;box-sizing:border-box;min-width:260px;padding:10px 22px 11px 14px;border-radius:22px;border:2.5px solid #ffd76a;background:linear-gradient(180deg,rgba(80,52,14,.95),rgba(40,24,6,.95));box-shadow:0 0 18px rgba(255,200,80,.45),0 6px 14px rgba(0,0,0,.5);opacity:0;transform:scale(.6)}
#cbOv .qget.on{opacity:1;transform:none;transition:opacity .25s,transform .4s cubic-bezier(.3,1.6,.5,1)}
#cbOv .qget .ci{flex:none;width:52px;height:52px;display:block}
#cbOv .qget.on .ci{animation:qci 1s ease-out}
@keyframes qci{0%{transform:rotateY(0)}100%{transform:rotateY(720deg)}}
#cbOv .qget small{display:block;font-size:14px;font-weight:700;color:#ffe9b0;line-height:1.3}
#cbOv .qget b{display:block;font-size:32px;line-height:1.15}
#cbOv .qget.re b{font-size:21px;line-height:1.3}
#cbOv .qv .qg2{min-height:0;opacity:0;transition:opacity .3s;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:14px;color:#fff1cf}
#cbOv .qv .qg2 .cbcl .cbci{width:1.3em;height:1.3em;vertical-align:-.3em}
#cbOv .qv .qg2.on{opacity:1}
#cbOv .qpt{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden}
#cbOv .qpt .cf{position:absolute;top:-6%;width:9px;height:14px;border-radius:2px;background:hsl(calc(var(--h) * 1),85%,62%);opacity:0;animation:qcf 2.8s linear var(--d) forwards}
@keyframes qcf{0%{opacity:0;transform:translate(0,0) rotate(0)}8%{opacity:1}100%{opacity:.9;transform:translate(var(--x),112vh) rotate(var(--r))}}
#cbOv .qpt .cn{position:absolute;top:-8%;width:30px;height:30px;opacity:0;animation:qcn 2.4s cubic-bezier(.4,0,.8,.6) var(--d) forwards}
@keyframes qcn{0%{opacity:0;transform:translateY(0) scale(var(--s)) rotateY(0)}10%{opacity:1}100%{opacity:1;transform:translateY(115vh) scale(var(--s)) rotateY(900deg)}}
@media (prefers-reduced-motion: reduce){#cbOv .qpo,#cbOv .qnd.op .ring,#cbOv .qnd .go,#cbOv .qsay .nx,#cbOv .qtap.on,#cbOv .qv .rays{animation:none}#cbOv .qv .rays{opacity:1}#cbOv .qpt{display:none}#cbOv .qfld.en>.qe{animation:none;opacity:1}#cbOv .qfld.en>.qe>.q2{animation:none;opacity:0}}
/* 第4.197版：決戦宝石（ケースは手札の下）・トークンのカード・宝石の窓・相手の宝石・部屋のあり／なし */
#cbOv .cbgem{position:relative;flex:none;width:calc(100% - 20px);max-width:430px;margin:0 auto;aspect-ratio:1100/185}
#cbOv .cbgem[hidden],#cbOv .ogem[hidden]{display:none}
#cbOv .cbgem .case{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;filter:drop-shadow(0 4px 8px rgba(0,0,0,.55))}
#cbOv .cbgem .gs{position:absolute;inset:0}
#cbOv .cbgem .g{position:absolute;padding:0;margin:0;border:0;background:none;border-radius:14%;display:flex;align-items:center;justify-content:center}
#cbOv .cbgem .g img{height:92%;width:auto;max-width:96%;object-fit:contain;filter:drop-shadow(0 2px 3px rgba(0,0,0,.65));transition:opacity .3s,filter .3s,transform .18s}
#cbOv .cbgem .g.can::before{content:"";position:absolute;inset:6% 4%;border-radius:14%;box-shadow:0 0 0 1.5px rgba(255,232,160,.85),0 0 12px 2px rgba(255,214,110,.55);animation:cbgcan 2.4s ease-in-out infinite alternate;pointer-events:none}
@keyframes cbgcan{from{opacity:.55}to{opacity:1}}
#cbOv .cbgem .g.can img{filter:drop-shadow(0 0 6px rgba(255,236,170,.7)) drop-shadow(0 2px 3px rgba(0,0,0,.6))}
#cbOv .cbgem .g.off img{opacity:.8;filter:saturate(.75) drop-shadow(0 2px 3px rgba(0,0,0,.6))}
#cbOv .cbgem .g.used img{opacity:.3;filter:grayscale(.85) brightness(.7)}
#cbOv .cbgem .g:active img{transform:scale(.93)}
#cbOv .cbgem .g.pop img{animation:cbgpop .75s ease-out}
@keyframes cbgpop{0%{transform:scale(1)}35%{transform:scale(1.22);filter:brightness(1.35) drop-shadow(0 0 10px rgba(255,236,170,.9))}100%{transform:scale(1)}}
#cbOv .ogem{display:inline-flex;align-items:center;gap:1px;margin-left:6px;white-space:nowrap}
#cbOv .ogem img{width:17px;height:17px;object-fit:contain;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}
#cbOv .ogem img.u{opacity:.3;filter:grayscale(.9) brightness(.8)}
#cbOv .cbhand .cbc.tok img,#cbOv .cbohand .cbc.tok img,#cbOv .cbslot .cbc.tok img{box-shadow:0 0 0 2px rgba(255,232,160,.85),0 0 10px 3px rgba(255,206,100,.55)}
#cbOv .cbhand .cbc.gone{animation:cbtgone .55s ease-in forwards;pointer-events:none}
@keyframes cbtgone{to{opacity:0;transform:translateY(-18px) scale(.86)}}
#cbOv .cbgemq{display:flex;align-items:center;justify-content:center;gap:10px}
#cbOv .cbgemq .gm{width:min(26vw,104px);height:auto;filter:drop-shadow(0 4px 10px rgba(0,0,0,.6))}
#cbOv .cbgemq i{font-style:normal;font-size:22px;color:#ffe07a}
#cbOv .cbgemq .cbc{display:block;width:min(36vw,150px)}#cbOv .cbgemq .cbc img{width:100%;height:auto;display:block;border-radius:6px;box-shadow:0 6px 16px rgba(0,0,0,.55)}
#cbOv .cbmod.cbgemm p small{display:block;margin-top:4px;font-size:12px;color:#d9c08c}
#cbOv .qgl{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 8px;font-size:14px;color:#ffe9a8}#cbOv .qgl b{font-size:17px}#cbOv .qgl span{display:inline-flex;gap:2px}#cbOv .qgl img{width:24px;height:24px;object-fit:contain;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}#cbOv .qgl img.u{opacity:.3;filter:grayscale(.9) brightness(.8)}
#cbOv .gl5{display:flex;gap:6px;justify-content:center;margin-top:9px}#cbOv .gl5 img{width:38px;height:38px;object-fit:contain;filter:drop-shadow(0 2px 3px rgba(0,0,0,.6))}
#cbOv .cbstk .blk .cbseg{margin-top:2px;width:max-content}
#cbOv .cbjg{width:100%;max-width:330px;box-sizing:border-box;padding:9px 12px 11px;border-radius:16px;background:rgba(255,236,190,.07);border:1px solid rgba(255,226,160,.26);text-align:left}
#cbOv .cbjg>b{display:block;font-size:15px;color:#ffe9a8}#cbOv .cbjg>small{display:block;font-size:12px;line-height:1.5;color:#d9c08c;word-break:keep-all;overflow-wrap:anywhere}
@media (prefers-reduced-motion: reduce){#cbOv .cbgem .g.can::before{animation:none;opacity:.85}#cbOv .cbgem .g.pop img{animation:none}#cbOv .cbhand .cbc.gone{animation:none;opacity:0}}
@media (max-height:720px){#cbOv .cbmenu .lg{width:min(44vw,168px)}#cbOv .cbmenu{gap:8px}}
@media (max-height:760px){#cbOv .cbmenu .lg{width:min(36vw,132px)}#cbOv .cbmenu{gap:6px}#cbOv .cbmenu .btns{gap:8px}#cbOv .cbmenu .rec{margin:0}}      /* 第4.196版：決戦調査のボタンがふえたぶん */
@media (prefers-reduced-motion: reduce){#cbOv .cbglow.on{animation:none}#cbOv .cbhand .cbc.new{animation:none}#cbOv .cbflip .in{transition:none}#cbOv .cbend .gift .cbmsn,#cbOv .cbend .gift .cbsbn,#cbOv .qvic .gift .cbmsn,#cbOv .cbmod .gift .cbmsn{animation:none}#cbOv .cbfire{animation:none;opacity:.88}#cbOv .cbuse,#cbOv .cbuse.on{transform:translate(-50%,-50%);transition:opacity .22s}}
${SH_CSS}${SH2_CSS}
`;
  let ov = null, built = false, scr = {}, flyEl = null, modEl = null, toastEl = null, banEl = null, useEl = null;
  const $ = (s, r) => (r || ov).querySelector(s);
  function build() {
    if (built) return; built = true;
    const s = document.createElement('style'); s.id = 'cbCss'; s.textContent = css; document.head.appendChild(s);
    ov = document.createElement('div'); ov.id = 'cbOv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'TENGERカードバトル');
    ov.innerHTML = '<div class="cbbg"><div class="cbfire"></div></div>'
      + '<section class="cbs cbmenu" data-s="menu"><button type="button" class="cbb dk sm cbx" data-cb="close">← 戻る</button>'
      + '<img class="lg" src="cb_logo.webp" alt=""><h1 class="gold"><small>TENGER</small>カードバトル</h1><p class="rec"></p><div class="cbcoinr"><p class="cbcoinl"></p><span class="byb"></span></div>'
      + '<div class="btns"><button type="button" class="cbb" data-cb="cpu">コンピュータと対戦</button>'
      + '<button type="button" class="cbb nb" data-cb="net">🌐 通信対戦<small>ネットで対戦（離れていてもOK）</small></button>'      
      + '<button type="button" class="cbb qb" data-cb="quest">⚔️ 決戦調査<small class="qsn"></small></button>'
      + '<div class="row"><button type="button" class="cbb" data-cb="host">部屋を作る<small>友達と対戦</small></button><button type="button" class="cbb" data-cb="join">部屋に入る<small>友達と対戦</small></button></div>'
      + '<div class="row two"><button type="button" class="cbb dk" data-cb="help">遊び方</button><button type="button" class="cbb dk" data-cb="gear">設定<small>BGM・効果音</small></button></div>'
      + '<div class="row two"><button type="button" class="cbb dk" data-cb="ms">🎯ミッション<small class="msn"></small></button><button type="button" class="cbb dk" data-cb="dz">デザインカスタム<small>カードパック・裏・ボード</small></button></div></div></section>'
      + '<section class="cbs cbroom" data-s="room"></section>'
      + '<section class="cbs cbroom cbnet" data-s="net"></section>'
      + '<section class="cbs cbgame" data-s="game">'
      + '<div class="cbtop"><button type="button" class="cbb dk sm" data-cb="quit">やめる</button><div class="cbturn"></div>'
      + '<div class="qhp" role="img"><img class="l" src="" alt=""><i class="m"></i><img class="r" src="cb_q_hr.webp" alt=""><div class="qbar"><i class="dmg"></i><i class="fill"></i><span class="sg"></span></div><b class="nm"></b><i class="fl"></i></div>'
      + '<button type="button" class="cbb dk sm" data-cb="help" aria-label="遊び方">？</button></div>'
      + '<div class="cbmidw"><div class="cbopp"><div class="cbohand"></div><div class="cbwho"><b></b><span class="cbpips" data-p="op"></span><span class="cbtl" data-p="op" hidden><i></i><span class="n"></span></span><span class="ogem" hidden></span><small class="qt"></small></div></div>'
      + '<div class="cbboard"><img src="cb_board.webp" alt=""><div class="cbfire"></div><div class="cbglow"></div>'
      + '<div class="cbdeck"><img src="cb_deck.webp" alt=""><b class="cbn"></b></div>'
      + '<button type="button" class="cbdis" data-cb="discard" aria-label="捨て札を見る"><span class="pl"></span><b class="cbn"></b></button>'
      + '<div class="cbslot op"></div><div class="cbslot my"></div>'
      + '<button type="button" class="cbgear" data-cb="gear" aria-label="メニュー"></button></div>'
      + '<div class="cbmsg" aria-live="polite"></div>'
      + '<div class="cbme"><div class="cbwho"><b>あなた</b><span class="cbpips" data-p="my"></span><span class="cbtl" data-p="my" hidden><i></i><span class="n"></span></span></div></div>'
      + '<div class="cbhand"></div><div class="cbgem" hidden><img class="case" src="cb_gmcase.webp" alt=""><div class="gs"></div></div><div class="cbact"></div></div></section>'
      + '<section class="cbs cbhelp" data-s="help"></section>'
      + '<section class="cbs cbdz" data-s="dz"></section>'
      + '<section class="cbs cbms" data-s="ms"></section>'
      + '<section class="cbs cbpk" data-s="pk"></section>'
      + '<section class="cbs cbqmap" data-s="qmap"><div class="hd"><button type="button" class="cbb dk sm" data-cb="qx">← 戻る</button><b class="gold">⚔️ 決戦調査</b><button type="button" class="cbb dk sm qtt" data-cb="qtst" aria-label="テスト版の道具">🧪</button></div><p class="qmst"></p><div class="qmw"><button type="button" class="qtg" data-cb="qtk"><img class="b" src="cb_q_tg.webp" alt="" draggable="false"><img class="f" src="cb_q_tgf.webp" alt="" draggable="false"><b class="n"></b><small class="rc"></small></button><div class="qmap"></div></div><p class="cbcoinl qmft"></p></section>'
      + '<section class="cbs cbqf" data-s="qf"><div class="qfw" data-cb="qtap"><div class="qfld"></div></div><button type="button" class="cbb dk sm cbx" data-cb="qback">← マップ</button>'
      + '<div class="qtel" aria-live="polite"></div><div class="qnm"></div><div class="qsay" aria-live="polite"><p></p><i class="nx" aria-hidden="true">▼</i></div><div class="qtap">▶ タップでバトル開始！</div></section>'
      + '<div class="cbgd" aria-hidden="true"><canvas></canvas><div class="ray"></div><div class="lg"><img alt=""><small>ゴッドパック</small></div></div>'      
      + '<div class="cbfly"></div><div class="cbban"></div><div class="cbuse" data-cb="useok" aria-live="polite"></div><div class="cbmod" role="dialog" aria-modal="true"></div><div class="cbtoast" aria-live="polite"></div>';
    document.body.appendChild(ov);
    shWatch(ov);      
    document.addEventListener('tengel:ultra', () => { try { if (screen === 'dz' && !(modEl && modEl.classList.contains('on'))) showDz(); } catch (e) {   } });      
    ov.querySelectorAll('.cbs').forEach(e => { scr[e.dataset.s] = e; });
    flyEl = $('.cbfly'); modEl = $('.cbmod'); toastEl = $('.cbtoast'); banEl = $('.cbban'); useEl = $('.cbuse');
    ov.addEventListener('click', onClick);
    document.addEventListener('visibilitychange', () => { if (ov.classList.contains('on')) { bgmSync(); if (document.hidden) qaStop(0.05, true); } });      
    window.addEventListener('resize', () => { if (ov.classList.contains('on')) { layout(); qMapLayout(); qFieldLayout(); } });
    try { if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { if (ov.classList.contains('on')) qsRefit(); }); } catch (e) {   }      
    if (window.ResizeObserver) new ResizeObserver(() => { if (ov.classList.contains('on')) layout(); }).observe(scr.game);
  }
  let screen = '';
  function show(name) {
    const was = screen; screen = name; Object.keys(scr).forEach(k => scr[k].classList.toggle('on', k === name)); if (name !== 'game') useOff();
    if (was !== name && toastEl && toastEl.classList.contains('on')) toastPos();      
    if (was !== name) msgUnder(!!(toastEl && toastEl.classList.contains('on')));      
  }
  let toastT = 0;
  
  
  
  const msgUnder = on => { const m = $('.cbmsg'); if (m) m.classList.toggle('und', !!on && screen === 'game'); };
  function toast(t, sec, ic) {
    toastEl.textContent = t;
    if (ic) { const i = document.createElement('img'); i.className = 'tki'; i.src = ic; i.alt = ''; toastEl.prepend(i); }      
    toastPos();
    toastEl.classList.add('on'); msgUnder(true);
    unlater(toastT); toastT = later(() => { toastEl.classList.remove('on'); msgUnder(false); }, (sec || 2.4) * 1000 * Math.max(SPEED, 0.2));
  }
  function toastOff() { unlater(toastT); toastT = 0; if (toastEl) toastEl.classList.remove('on'); msgUnder(false); }      
  
  function toastPos() {
    
    const m = screen === 'game' ? $('.cbmsg') : null;
    if (m && m.getBoundingClientRect().height) { const r = m.getBoundingClientRect(), o = ov.getBoundingClientRect(); toastEl.style.top = Math.max(60, r.top - o.top - 6) + 'px'; }
    else if (screen === 'pk') toastEl.style.top = Math.round(ov.getBoundingClientRect().height * 0.13) + 'px';      
    else if (screen === 'dz' || screen === 'ms') toastEl.style.top = Math.round(ov.getBoundingClientRect().height * 0.6) + 'px';      
    else toastEl.style.top = '';
  }
  async function banner(big, small, ms) {
    banEl.innerHTML = `<div class="bd"><b class="gold">${esc(big)}</b>${small ? `<small>${esc(small)}</small>` : ''}</div>`; banEl.classList.add('on');
    await T(ms || 900); banEl.classList.remove('on'); await T(180);
  }
  
  
  
  
  const USE_MS = 1900;
  let useSkip = null;
  function useOf(x) {
    const W = WHO(), yours = x.me ? `${W}の` : 'あなたの';
    if (x.e === 'p6') return { k: '6', t: '6の効果', n: '手札を1枚見る', d: `6を2枚見せて、${yours}手札を1枚見るよ` };
    if (x.e === 'u5') return { k: '5', t: '5の効果', n: '捨てて山札からセット', d: 'セットした5と手札1枚を捨てて、山札から1枚伏せてセットするよ' };
    if (x.e === 'x7') return x.tok ? { k: 't7', t: '7の効果', n: '3枚引く', d: '7トークン（3頭分）を見せて捨てて、山札から3枚引くよ' } : { k: '7', t: '7の効果', n: '3枚交換', d: '7を3枚山札に戻して、新しく3枚引くよ' };      
    if (x.e === 'x7r') return x.drop && x.drop.tok ? { k: 't7', t: '7の効果', n: '強さ逆転', d: '7を4枚ぶん見せて（7トークンは3頭分）、トークンを捨てるよ。この対戦が終わるまで、数字の強さが逆になる！' } : { k: '7', t: '7の効果', n: '強さ逆転', d: '7を4枚見せて1枚捨てるよ。この対戦が終わるまで、数字の強さが逆になる！' };
    if (x.e === 'x3') return { k: '3', t: '3の効果', n: '手札を交換', d: x.three && x.three.length < 3 ? `3トークン（2頭分）と3で3枚ぶん見せて、本物の3と${yours}手札から選んだ1枚を交換するよ` : `3を3枚見せて、その1枚と${yours}手札から選んだ1枚を交換するよ` };      
    if (x.e === 'first') return { k: '4', t: '4の効果', n: '強制交換', d: x.me ? `4を先に見せたよ。${W}はセットしたカードを、手札の別のカードと交換するよ` : '4を先に見せたよ。あなたはセットしたカードを、手札の別のカードと交換してね' };      
    if (x.e === 'first2') return { k: '4', t: '4の効果', n: '打ち消してドロー', d: '2人とも4の効果を使ったので、打ち消しあってこのターンはドロー（引き分け）だよ', both: true };
    if (x.e === 'k') return { k: x.tok ? tokP('k') : 'k', t: `${kmN('k', x.tok)}の効果`, n: '手札を1枚見る', d: `前のターンに${kmN('k', x.tok)}で勝ったので、${yours}手札を1枚見るよ` };      
    if (x.e === 'm') return { k: x.tok ? tokP('m') : 'm', t: `${kmN('m', x.tok)}の効果`, n: '捨てて引き直す', d: `前のターンに${kmN('m', x.tok)}で勝ったので、手札を2枚捨てて、山札から${x.n}枚引くよ` };
    if (x.e === 'rev') return x.drop && x.drop.tok ? { k: tokP(x.k), t: `${x.k}の効果`, n: '逆転勝利', d: `場の${x.k}と${x.k}トークン（2頭分）で3枚ぶん。トークンを捨てて、${toName(x.beat)}勝ち！` } : { k: x.k, t: `${x.k}の効果`, n: '逆転勝利', d: `${x.k}を3枚（場の1枚 ＋ 手札の2枚）見せて、手札の${x.k}を1枚捨てると、${toName(x.beat)}勝ち！` };      
    return null;
  }
  async function useShow(x) {
    const u = useOf(x); if (!u || !useEl || screen !== 'game') return;
    hush();                                            
    toastOff();                                        
    const im = sd => `<img src="${pic(u.k, false, sd)}" alt="" draggable="false">`;
    useEl.className = 'cbuse ' + (u.both ? 'both' : x.me ? 'me' : 'op');
    useEl.innerHTML = `<div class="in"><span class="cd${u.both ? ' two' : ''}">${u.both ? im('my') + im('op') : im(x.me ? 'my' : 'op')}</span><div class="tx">`
      + `<span class="who">${esc(u.both ? 'どちらも使った！' : x.me ? 'あなたが使った！' : WHO() + 'が使った！')}</span><b class="gold">${esc(u.t)}</b><em>${esc(u.n)}</em><small>${esc(u.d)}</small></div></div>`;
    const bd = $('.cbboard').getBoundingClientRect(), o = ov.getBoundingClientRect();
    useEl.style.top = bd.height ? Math.round(bd.top - o.top + bd.height / 2) + 'px' : '';      
    void useEl.offsetWidth; useEl.classList.add('on');
    se('magic');
    await new Promise(ok => { const h = later(() => { useSkip = null; ok(); }, USE_MS * SPEED); useSkip = () => { unlater(h); useSkip = null; ok(); }; });
    useEl.classList.remove('on'); await T(220);
  }
  function useOff() { if (useSkip) useSkip(); if (useEl) useEl.classList.remove('on'); }      

  
  function showMenu() {
    pk = null;      
    qaStop(0.15, true);      
    closeMod(); show('menu'); msRoll();
    const tot = st.win + st.lose + st.draw;
    
    
    $('.rec', scr.menu).innerHTML = tot ? `<b>${st.win}</b>勝 <b>${st.lose}</b>敗 <b>${st.draw}</b>分` + (st.streak > 0 ? `　今 <b>${st.streak}</b>連勝！` : '') : '';
    $('.cbcoinl', scr.menu).innerHTML = `${COINI}<span>バトルコイン <b>${st.coin}</b>枚</span>`;
    $('.byb', scr.menu).innerHTML = buyBtn('sm');      
    $('[data-cb=ms] .msn', scr.menu).textContent = `今月 ${msDone()}／${MS_ALL}達成`;      
    qRoll(); $('[data-cb=quest] .qsn', scr.menu).textContent = st.q.clr >= QN ? `今月は全部討伐！（${QN}／${QN}）` : `今月 ${st.q.clr}／${QN}討伐・次はレベル${qOpen()}`;      
    bgmTrack('main');
    const lw = [];
    if (lostLive >= 0) { lw.push(lostLive > 0 ? `負けに数えたよ（${lostLive}連勝は0に戻ったよ）` : '負けに数えたよ'); lostLive = -1; }      
    if (lostQ) { lw.push('決戦調査は失敗になったよ'); lostQ = false; }      
    if (lostMs) { lw.push(`ミッションの連勝（${MS_WHO[lostMs]}）は0に戻ったよ`); lostMs = ''; }
    const tw = lw.length ? ['前の対戦が途中で終わったので、\n' + lw.join('\n')] : [];
    if (pkUnseen().length && !pkTold) { pkTold = true; tw.push('🎴 開けたパックの結果は\n「デザインカスタム」→「カードパック」で見られるよ'); }      
    if (giftGot > 0) { tw.push(`🎁 ログインボーナスのバトルコイン\n${giftGot}枚を受け取ったよ${giftFull ? `（${COIN.max}枚まで）` : ''}`); giftGot = 0; giftFull = false; }      
    if (tw.length) toast(tw.join('\n'), (lw.length ? 3.6 + (lw.length - 1) * 1.2 : 2.4) + (tw.length - (lw.length ? 1 : 0)) * 1.2);
    const can = !!(window.__NATIVE && window.TengelNative);
    scr.menu.querySelectorAll('[data-cb=host],[data-cb=join]').forEach(b => { b.disabled = !can; });
    $('[data-cb=net]', scr.menu).disabled = !can && typeof CBApp._netCall !== 'function';      
    netStop(); net = null;
    if (st.netp) netRecover();      
  }

  
  
  
  
  
  
  
  
  
  let helpBack = 'menu';
  function showHelp(from) {
    helpBack = from || 'menu'; closeMod();
    const im = (k, cls) => `<img class="${cls || ''}" src="${pic(k)}" alt="${k == null ? '伏せたカード' : esc(nameOf(k))}" draggable="false">`;
    const card = (k, cap, cls) => `<button type="button" class="hcd${cls ? ' ' + cls : ''}" data-cb="hbig" data-k="${esc(k)}" aria-label="${esc(nameOf(k))}のカードを大きく見る">${im(k)}${cap ? `<small>${cap}</small>` : ''}</button>`;
    const many = (k, n) => `<span class="hmany">${Array.from({ length: n }, () => im(k)).join('')}</span>`;
    const when = t => `<span class="hwhen">${t}</span>`;
    const ef = (k, title, wh, need, d) => `<div class="hef">${card(k)}<div class="hefr"><b>${title}</b>${when(wh)}${need ? `<div class="hneed">${need}</div>` : ''}<p>${d}</p></div></div>`;
    const sec = (id, n, t) => `<h4 data-h="${id}" data-n="${n}">${t}</h4>`;      
    const turnPips = Array.from({ length: R.TURNS }, (_, i) => `<i>${i + 1}</i>`).join('');
    const gemsCase = '<div class="hcase"><img src="cb_gmcase.webp" alt="決戦宝石のケース" draggable="false">'
      + R.GEMS.map((g, i) => { const s = GEM_SLOT[i]; return `<span style="left:${s[0]}%;top:${s[1]}%;width:${s[2]}%;height:${s[3]}%"><img src="${gemPic(g)}" alt="${esc(GEMS[g].n)}" draggable="false"></span>`; }).join('') + '</div>';
    const gemRow = g => `<div class="hgm"><img class="gm" src="${gemPic(g)}" alt="" draggable="false"><i aria-hidden="true">▶</i>${card(tokP(g), '', 'tk')}<div><b>${esc(GEMS[g].n)}</b><span>${esc(GEMS[g].t)}${R.GEM_W[g] > 1 ? `<em>${R.GEM_W[g]}頭分</em>` : ''}</span></div></div>`;
    scr.help.innerHTML = '<div class="hd"><button type="button" class="cbb dk sm" data-cb="helpx">← 戻る</button><b>遊び方</b></div><div class="bd">'
      
      + '<div class="hhero"><p class="hlead">TENGERカードバトルは、馬のカードで戦うゲームだよ</p><div class="hpts">'
      + `<div class="hpt"><div class="hpic hturns">${turnPips}</div><b>${R.TURNS}ターン</b><span>で勝負</span></div>`
      + `<div class="hpt"><div class="hpic hfan">${Array.from({ length: R.HAND }, () => `<img src="${pic(null)}" alt="" draggable="false">`).join('')}</div><b>手札 ${R.HAND}枚</b><span>から1枚ずつ出す</span></div>`
      + `<div class="hpt"><div class="hpic hvs">${im('1')}<em>VS</em>${im('5')}</div><b>強い方の勝ち</b><span>勝った数が多い人の優勝</span></div>`
      + '</div></div>'
      + '<nav class="htoc" aria-label="目次">' + [['st', '① カードの強さ'], ['rule', '② 勝負の仕方'], ['flow', '③ 1ターンの流れ'], ['ef', '④ カードの効果'], ['gem', '⑤ 決戦宝石'], ['etc', '⑥ その他']]
        .map(([h, t]) => `<button type="button" data-cb="hgo" data-h="${h}">${t}</button>`).join('') + '</nav>'
      
      + sec('st', '1', 'カードの強さ')
      + '<div class="hrank"><div class="hrk hrk0">' + card('k', '神様馬') + '<i class="eq">＝</i>' + card('m', '幻の馬') + '<span class="hcrown">一番強い！</span></div>'
      + '<p class="hdir"><span>強い</span><i></i><span>弱い</span></p>'
      + '<div class="hrk">' + ['1', '2', '3', '4'].map(k => card(k, k === '1' ? '数字の最強' : '')).join('<i>＞</i>') + '</div>'
      + '<div class="hrk"><i>＞</i>' + ['5', '6', '7'].map(k => card(k, k === '7' ? '一番弱い' : '')).join('<i>＞</i>') + '</div></div>'
      + '<ul class="hnote"><li>数字は<b>1が一番強くて、7が一番弱い</b>よ</li>'
      + '<li><b>同じ数字</b>がぶつかったら「<b>かぶり</b>」＝ <b>どちらも負け</b>（4同士で2人とも4の効果を使ったときはドロー）</li>'
      + '<li><b>神様馬と幻の馬</b>がぶつかったら<b>引き分け</b></li>'
      + '<li>7の効果（<b>4枚公開</b>）で<b>強さ逆転</b>したら、その対戦が終わるまで<b>7＞6＞5＞4＞3＞2＞1</b>（神様馬・幻の馬は一番強いまま。上に「強さ逆転中」と出るよ）</li>'
      + '<li>カードは全部で<b>30枚</b>：1〜7が4枚ずつ・神様馬 1枚・幻の馬 1枚</li></ul>'
      
      + sec('rule', '2', '勝負の仕方')
      + '<div class="hsteps">'
      + `<div class="hst"><div class="hpic hfan">${Array.from({ length: R.HAND }, () => `<img src="${pic(null)}" alt="" draggable="false">`).join('')}</div><p><b>手札は${R.HAND}枚</b>（2人とも山札から配られるよ）</p></div>`
      + `<div class="hst"><div class="hpic hturns">${turnPips}</div><p><b>${R.TURNS}ターン</b>戦うよ。1ターンに<b>1枚ずつ</b>出すから、<b>${R.HAND - R.TURNS}枚は使わずに残る</b>よ（ターンの間に山札から引かない）</p></div>`
      + `<div class="hst"><div class="hpic hvs">${im(null)}<em>VS</em>${im(null)}</div><p>2人ともカードを<b>伏せてセット</b> → 一緒に<b>めくって、強い方の勝ち</b></p></div>`
      + `<div class="hst"><div class="hpic hscore"><b>3</b><i>－</i><b>1</b></div><p>${R.TURNS}ターン終わって<b>勝った数が多い人の勝ち</b>（同じなら同点）。<b>先に勝ちが決まったら</b>（3勝した・残りを全部勝っても追いつけない）そのターンで試合終了</p></div>`
      + '</div>'
      + '<ul class="hnote"><li>相手は<b>コンピュータ</b>か、近くにいる<b>友達</b>（部屋を作って対戦）。<b>決戦調査</b>では強い敵と連続で戦うよ</li></ul>'
      
      + sec('flow', '3', '1ターンの流れ')
      + '<ol class="hflow">'
      + `<li><i>1</i><div><b>ターンの始め</b><span>手札に<b>6が2枚</b>ある人は「6の効果」・前のターンに<b>神様馬・幻の馬</b>で勝った人はその効果を使えるよ</span></div></li>`
      + `<li><i>2</i><div><b>セット</b><span>手札から1枚選んで<b>伏せて出す</b>（自分のカードには数字の印・タップで見られる）。<b>セットしたらもう変えられない</b>よ。<b>7・3の効果</b>と<b>決戦宝石</b>はセットの前に使えるよ（使った後でセットするカードを選べる）。<b>友達バトルは${Math.round(SET_LIMIT / 1000)}秒まで</b>（過ぎたら自動で1枚）</span></div></li>`
      + `<li><i>3</i><div><b>効果タイム</b><span>2人ともセットしたら、セットした<b>5 → 4</b>の順に効果を使うか聞かれるよ（1つ終わってから次。同じ効果を2人とも使えるときは、2人とも決めてから一緒に出る）</span></div></li>`
      + `<li><i>4</i><div><b>オープン</b><span>2枚一緒にめくって勝ち負け。負けた人は<b>1・2の逆転勝利</b>を使えるかも</span></div></li>`
      + '</ol>'
      
      + sec('ef', '4', 'カードの効果')
      + '<p class="hsub">効果は<b>使うか使わないか自分で選べる</b>よ。使うときは、<b class="hglow">選べるカードが金色に光る</b>よ（<b class="hring">金のふち</b>＝その効果に関わるカード）。効果で来たカード・見たカード・見られたカードは少しの間強く光るよ</p>'
      + ef('k', '神様馬：相手の手札を見る', '勝った次のターンの始め', `${many('k', 1)}<em>神様馬で勝つ</em>`, '相手の手札を<b>1枚選んで見られる</b>よ（まだ見ていないカードがあるとき）')
      + ef('m', '幻の馬：手札を入れかえ', '勝った次のターンの始め', `${many('m', 1)}<em>幻の馬で勝つ</em>`, '手札を<b>2枚捨てて</b>、山札から<b>2枚引ける</b>よ')
      + ef('1', '1：逆転勝利', 'オープンの後', `${many('1', 3)}<em>場の1 ＋ 手札の1が2枚</em>`, '1を出して<b>神様馬・幻の馬に負けた</b>とき、手札の1を2枚見せて1枚捨てると<b>勝ちにできる</b>よ')
      + ef('2', '2：逆転勝利', 'オープンの後', `${many('2', 3)}<em>場の2 ＋ 手札の2が2枚</em>`, '2を出して<b>1に負けた</b>とき、手札の2を2枚見せて1枚捨てると<b>勝ちにできる</b>よ<br><small>1・2とも、捨てた後の手札が残りのターンの数より少なくならないときだけ</small>')
      + ef('3', '3：3枚見せて交換', 'セットの前', `${many('3', 3)}<em>手札に3が3枚</em>`, '3枚を見せて、その1枚と、相手の手札から<b>自分で選んだ1枚</b>を交換。<b>見えているカード</b>（もう見たカード）も選べるよ（裏のカードは何が来るか分からない）<br><small>手札にあれば使える（3をセットしなくていい）・トークンは選べない</small>')
      + ef('4', '4：見せて強制交換', '効果タイム（一番最後）', `${many('4', 1)}<em>4をセット</em>`, '4を先に見せるかわりに、<b>相手はセットしたカードを手札の別のカードと交換</b>しないといけないよ。<b>2人とも4の効果を使ったら</b>そのターンは<b>ドロー</b>。交換で5をセットしたら、5の効果も使えるよ<br><small>4は一番後：相手が5の効果で山札から伏せたカードも交換になるよ</small>')
      + ef('5', '5：山札から伏せてセット', '効果タイム', `${many('5', 1)}<em>5をセット</em>`, '<b>5と手札1枚を捨てて</b>、山札から1枚を<b>伏せてセット</b>。何が出るかはオープンまで分からない！<br><small>使った後の手札が残りのターンの数より少なくならないときだけ（最後のターンは、手札が1枚あれば使える）</small>')
      + ef('6', '6：相手の手札を見る', 'ターンの始め', `${many('6', 2)}<em>手札に6が2枚</em>`, '2枚を相手に見せて、<b>相手の手札を1枚選んで見る</b>よ。見てからセットするカードを選べる。相手の手札がもう見たカードだけのときは使えないよ')
      + ef('7', '7：3枚交換・4枚で強さ逆転', 'セットの前', `${many('7', 3)}<em>手札に7が3枚（4枚）</em>`, '<b>【3枚】</b>3枚を山札に戻して、新しく<b>3枚引く</b>よ<br><b>【4枚】</b>4枚見せて1枚捨てると、<b>その対戦が終わるまで強さが逆</b>（7＞6＞…＞1）<br><small>【3枚】と【4枚】は1ターンにどちらか1つ。手札にあれば使える（7をセットしなくていい）</small>')
      + '<div class="hord"><b>効果の順番</b><ol><li><i>1</i>ターンの始め：<b>6</b> → 神様馬・幻の馬</li><li><i>2</i>セットの前：<b>7・3</b>・決戦宝石</li><li><i>3</i>効果タイム：<b>5 → 4</b></li><li><i>4</i>オープンの後：<b>1・2</b></li></ol></div>'
      + '<ul class="hnote"><li>手札の数は、6・7・3は<b>セットする前</b>、5は<b>セットした後</b>の手札で数えるよ</li><li>最後のターンに神様馬・幻の馬で勝ったときは、次のターンがないので効果はないよ</li><li>効果は1つ終わってから次の効果を聞くよ（前の効果で変わった手札で決められる。例：7で引いた後の手札でセットするカードを選ぶ・5で捨てるカードを選ぶ）</li><li>効果を使うと、ボードの真ん中に<b>誰が・どの効果を・何をするか</b>の札が出るよ（タップするとすぐ次へ）</li></ul>'
      
      + sec('gem', '5', '決戦宝石')
      + '<div class="hwhere"><div class="ok"><b>⚔️ 決戦調査</b><span>いつも使える！<br>1つの調査（連勝が続く間）で5つを1回ずつ</span></div>'
      + '<div class="ok"><b>🤝 友達バトル</b><span>部屋を作る人が「<b>決戦宝石あり</b>」にしたとき。2人とも1試合で5つを1回ずつ（お互いの宝石が見える）</span></div>'
      + '<div class="no"><b>コンピュータとの対戦</b><span>使えないよ</span></div></div>'
      + `<p class="hsub">手札の下の<b>ケース</b>に宝石が並ぶよ。タップ →「使う」で、<b>トークンのカード</b>が手札に1枚来るよ</p>${gemsCase}`
      + `<div class="hgms">${R.GEMS.map(gemRow).join('')}</div>`
      + `<ul class="hnote"><li>使えるのは<b>手札が${R.GEM_HAND}枚以下</b>・<b>セットの前</b>・<b>1ターンに1つ</b></li>`
      + '<li>トークンは<b>そのターンだけ</b>（使わないとターンの終わりに消えるよ）。セットするとそのカードと同じ強さ（神様馬トークンと神様馬はかぶり）</li>'
      + '<li>「○頭分」は手札の効果の数え方：1トークンで1の逆転勝利・3トークン ＋ 3で3の交換・7トークンで7の効果（見せて捨てて、山札から3枚引く）・7トークン ＋ 7で4枚公開。セット・捨てるときは1枚</li>'
      + '<li>決戦調査の敵は宝石を使わないよ（あなたが使ったことも敵には分からない）</li></ul>'
      
      + sec('etc', '6', 'その他')
      + '<details class="hdt"><summary>見たカード・見られたカード</summary><ul><li>効果で見た相手のカードは、相手の手札にある間表で見えるよ</li><li>相手に見られた自分のカードには目の印が付くよ</li><li>セットしたカードは<b>裏</b>（4の効果で見せるか、オープンするまで）。相手の手札はいつも<b>本当の手札</b>のまま見えるよ（見たカードを相手がセットしたら、そのカードは相手の手札から消える）</li></ul></details>'
      + '<details class="hdt"><summary>捨て札</summary><ul><li>ボードの「<b>捨て札</b>」をタップすると、捨て札を見られるよ</li><li><b>終わったターンの捨て札</b>（2人が出したカード）と、<b>効果で捨てたカード</b>に分けて出るよ</li></ul></details>'
      + `<details class="hdt"><summary>ご褒美・調査隊切符</summary><ul><li>コンピュータに勝つと<b>バトルコイン</b>（下の「バトルコイン」）</li><li>コンピュータに${TK_BONUS.map(t => `<b>${t[0]}連勝ごとに調査隊切符 ${t[1]}枚</b>`).join('・')}（${TK_BONUS.reduce((a, t) => a * t[0], 1)}連勝など、両方のときは両方。調査隊切符は${QT.max}枚まで）</li><li>${ptRule()}（アプリのポイントに入るよ。数えるのはコンピュータとの連勝だけ：友達バトル・決戦調査はポイントなし・この連勝にも数えないよ）</li><li>負けると連勝は0に戻るよ。同点はそのまま。対戦の途中でやめた・アプリを閉じたときも負けになるよ</li></ul></details>`
      + `<details class="hdt"><summary>バトルコイン</summary><ul><li><b>コンピュータに勝つと${COIN.win}枚</b>もらえるよ。連勝するとボーナス：${COIN.bonus.map(t => `<b>${t[0]}連勝ごとに ＋${t[1]}枚</b>`).join('・')}（${COIN.bonus.reduce((a, t) => a * t[0], 1)}連勝など、両方のときは両方）</li>`
      + `<li><b>毎日のログインボーナス</b>でも<b>${COIN.day}枚</b>（<b>7日目は ＋${COIN.day7}枚</b>）もらえるよ</li>`
      + (buyOk() ? `<li><b>ポイント</b>を使って買うこともできるよ：${window.TengelWallet.cb.packs().map(([n, c]) => `${nf(n)}枚 <b>${nf(c)}P</b>`).join('・')}（持てるのは${nf(COIN.max)}枚まで・買ったコインはポイントに戻せないよ）</li>` : '')      
      + '<li><b>バトルコイン増幅チケット</b>（×5・×2）：<b>コンピュータとの対戦</b>・<b>決戦調査</b>の前に使うか選べるよ。使うとチケットは1枚減って、勝つとその対戦でもらえるバトルコイン（連勝ボーナスも）が×5か×2（決戦調査は、討伐したときのバトルコインが×5か×2）。負け・同点のときは増幅なし（チケットは戻らないよ）。ミッションのコインはそのまま。<b>友達バトル・通信対戦では使えない</b>よ</li>'
      + `<li>チケットは、<b>通信対戦の「すぐ対戦」で勝つ</b>ともらえるよ：${NT.slice().reverse().map(([d, x, n]) => `×${x}を${n}枚 <b>${d ? '1/' + d : '通常'}</b>`).join('・')}（どれか1つ）</li>`      
      + '<li><b>友達バトル・通信対戦では、バトルコインは使わない</b>よ（勝っても負けても、増えたり減ったりしない）</li></ul></details>'
      + `<details class="hdt"><summary>デザインカスタム</summary><ul><li>メニューの「<b>デザインカスタム</b>」で、カードの<b>表</b>・<b>裏</b>と<b>プレイボード</b>のデザインを変えられるよ</li>`
      + `<li><b>カードの表</b>は<b>カードパック</b>で集めるよ：1パック<b>バトルコイン ${PACK.cost}枚</b>・<b>${PACK.size}枚</b>入り（ノーマル ${PACK.size - 1}枚 ＋ くじの1枚）</li>`
      + `<li>くじの1枚：<b>レア4パックに1枚</b>・<b>超レア約14パックに1枚</b>（どちらも神様馬・幻の馬を含む）・<b>神様馬／幻の馬のレア20パックに1枚</b>・<b>神様馬／幻の馬の超レア100パックに1枚</b>（どれも平均。詳しい確率はカードパックの「出る確率」）</li>`
      + '<li>新しいカードは持っているカードに入るよ（同じカードが出ても、数は増えないよ）。開けたパックは「パックの記録」でもう 1回見られるよ</li>'
      + `<li>カードの裏 <b>${BACK_COST}枚</b>・プレイボード <b>${BOARD_COST}枚</b>はバトルコインで1つずつ解放できるよ。いつものデザインは初めから使えるよ</li>`
      + '<li>コンピュータと対戦するときは、コンピュータのカード（裏・表）もあなたが選んだデザインになるよ</li><li>友達バトル・通信対戦では、<b>カードの表</b>は、それぞれが選んだデザインで出るよ（あなたのカードはあなたのデザイン・相手のカードは相手のデザイン）。<b>カードの裏</b>は、相手のカードもあなたが選んだ裏になるよ</li><li>プレイボードは、あなたの画面に出るよ（友達バトル・通信対戦でも、あなたの画面はあなたが選んだボード）</li></ul></details>'
      + `<details class="hdt"><summary>⚔️ 決戦調査</summary><ul><li>メニューの「<b>決戦調査</b>」：<b>エリア 1〜${QN}</b>の敵と戦うクエストだよ。マップのエリアをタップ →「決戦調査に行く」</li>`
      + '<li>フィールドで敵が出たら、タップでカードバトル。<b>いつものルール</b>で戦うよ（上の敵HPゲージが、勝つたびに減る）</li>'
      + `<li>敵ごとに決まった<b>連勝</b>で討伐！バトルコインがもらえるよ：${QUEST.map(q => `Lv${q.lv} ${q.w}連勝 <b>${q.c}枚</b>`).join('・')}</li>`
      + '<li>討伐すると<b>次のエリアが開く</b>よ。負けたらそのエリアを<b>1戦目からやり直し</b>。同点は<b>同じ戦をやり直し</b>（HPはそのまま）</li>'
      + '<li>強い敵は、決まった戦で<b>手札に必ず強いカード</b>を持っているよ（その戦の始めに知らせるよ）</li>'
      + '<li>討伐したエリアにも<b>もう一度調査に行ける</b>よ。<b>討伐のバトルコインは毎月 1回目だけ</b>（2回目からはなし）</li>'
      + '<li>もらえるのは討伐のバトルコインと、<b>決戦調査ミッション</b>（決戦宝石を残して連続勝利）のバトルコイン。いつもの勝ち負け・連勝（調査隊切符のボーナス）・いつものミッションには数えないよ</li>'
      + '<li><b>バトルコイン増幅チケット</b>：今月まだ討伐していないエリアは、「決戦調査に行く」の後に使うか選べるよ。使うとバトルを始めるときにチケットが1枚減って、討伐すると<b>討伐のバトルコインが×5か×2</b>（決戦調査ミッションのコインはそのまま）。負けたときは増幅なし（チケットは戻らないよ）。負けて「もう一度挑戦」するときは、また使うか選べるよ</li>'      
      + '<li>戦の途中でやめる・アプリを閉じると調査失敗。<b>毎月1日にリセット</b>（討伐したエリアも最初から）</li>'
      + `<li>${TKI}<b>調査隊切符</b>：エリアに<b>挑戦するとき 1枚</b>（1戦目の初め）。<b>連勝中は使わない</b>（「第○戦へ」・同点のやり直し）。負けて「もう一度挑戦」するとき・次のエリアに行くとき（例：レベル3 → レベル4）はまた 1枚。<b>${QTM()}分で1枚</b>たまって、<b>${QT.max}枚まで</b>。0枚のときは挑戦できないよ（マップの上のゲージで枚数と次の1枚までの時間が分かるよ）</li></ul></details>`
      + `<details class="hdt"><summary>ミッション</summary><ul><li>メニューの「<b>ミッション</b>」：<b>コンピュータに連続勝利</b>・<b>決戦調査</b>（決戦宝石を残して連続勝利）でバトルコインがもらえるよ</li>`
      + `<li>コンピュータ：${MS.cpu.map(t => `${t[0]}連勝 <b>${t[1]}枚</b>`).join('・')}</li>`
      + `<li>決戦調査（1つの調査で数える・宝石を ○個以上残せば達成）：${QMS.map(t => `宝石 ${t[0]}個残し ${t[1].map(w => `${w[0]}連勝 <b>${w[1]}枚</b>`).join('・')}`).join('／')}</li>`
      + '<li>達成したときに、その場でもらえるよ（受け取りはいらない）。<b>毎月1日にリセット</b>（達成も連勝も0に戻る）</li>'
      + '<li>負けるとその連勝は0に戻るよ（途中でやめた・対戦の途中でアプリを閉じたときも同じ）。同点はそのまま</li><li>コンピュータと決戦調査は別に数えるよ（決戦調査の勝ち負けは「コンピュータ」に数えない）。<b>友達バトル・通信対戦は、ミッションに数えない</b>よ</li></ul></details>'
      + '<details class="hdt"><summary>音（設定）</summary><ul><li>ボードの右下の<b>歯車</b>（メニューでは「設定」）を押すと、<b>BGM</b>・<b>効果音</b>をオン／オフできるよ</li></ul></details>'
      + '<details class="hdt"><summary>友達と対戦（部屋）</summary><ul><li>1人が「部屋を作る」→ 出てきた<b>部屋番号（4桁）</b>を友達に教える</li><li>友達は「部屋に入る」でその番号を入れる</li><li><b>近くにいる友達</b>と、iPhone同士で直接つながるよ（インターネットは使わない）。2人ともWi‑FiかBluetoothをオンにしてね</li><li>初めて使うとき「ローカルネットワーク」の確認が出たら「許可」を押してね</li>'
      + `<li>⏱ 友達バトルは、カードをセットするまでの時間が<b>${Math.round(SET_LIMIT / 1000)}秒</b>（名前の横に自分と友達の残りが出るよ）。過ぎたら手札から<b>自動で1枚セット</b>（タップして開いていたカード・なければランダム）。相手の4の効果で<b>交換するカードを選ぶときも${Math.round(SET_LIMIT / 1000)}秒</b>。カードの動きや効果の札が出ている間は時計が止まるよ。<b>自動で出したカードの効果は使わない</b>よ。他の「効果を使う？」には時間の決まりはないよ</li>`
      + '<li>2人とも同じ版のアプリで遊んでね（版が違うと「アプリの版が違う」と出るよ）</li></ul></details>'
      + '<details class="hdt"><summary>🌐 通信対戦（ネット）</summary><ul><li>メニューの「🌐 通信対戦」で、<b>ネットでつながって</b>対戦するよ（離れていてもOK）。テンゲルのサーバーを通るよ</li>'      
      + `<li><b>コインは使わない</b>よ。「すぐ対戦」で勝つと、<b>${CT_NAME}</b>がもらえるよ（もらえる確率は、上の「バトルコイン」か、通信対戦の画面で見られるよ）。番号で友達と対戦のときは、チケットはなし</li>`      
      + '<li>「すぐ対戦」＝今探している人と対戦（相手の名前は出ないよ）。友達と遊ぶときは「番号を作る」→ 出てきた<b>番号（6桁）</b>を友達に教えて、友達は「番号で入る」で入れるよ</li>'
      + '<li><b>決戦宝石</b>は「あり／なし」を選べるよ（ありにすると、2人とも5つの宝石を使えるよ）。「すぐ対戦」は<b>決戦宝石を同じ</b>にした人とだけ対戦するよ。番号の部屋は作った人の決まりで、入る人も同じ決まりにしてから入ってね</li>'      
      + '<li>途中でやめると負け。つながりが切れて<b>60秒</b>戻らないと負け・2人とも切れたときや、配る前に相手がいなくなったときは数えないよ</li>'
      + '<li>対戦の途中でアプリが閉じたときは、次に開いたとき「対戦に戻る」か、サーバーが決めた結果で数えるよ</li>'
      + `<li>⏱ カードをセットするまでの時間は友達バトルと同じ<b>${Math.round(SET_LIMIT / 1000)}秒</b>。勝ち負けの数には数えるけれど、ミッションには数えないよ</li></ul></details>`
      + '<p class="hend">カードの絵をタップすると大きく見られるよ</p>'
      + '</div>';
    show('help');
  }

  
  
  
  
  
  let by = null;                                       
  const buyOk = () => { const w = window.TengelWallet; return !!(w && w.on && w.cb && typeof w.cb.buy === 'function' && typeof w.avail === 'function'); };
  const buyBtn = (cls, r, ck, id) => (buyOk() ? `<button type="button" class="cbb${cls === 'sm' ? ' sm bybt' : ' byb2'}" data-cb="by"${r ? ` data-r="${r}" data-ck="${ck || ''}" data-id="${id || ''}"` : ''}>${cls === 'sm' ? '＋買う' : 'バトルコインを買う'}</button>` : '');
  function coinShop(back) { if (!buyOk() || (by && by.busy)) return; by = { conf: 0, busy: false, note: null, back: back || null }; paintShop(); }
  function paintShop() {
    if (!by || !buyOk()) return;
    const w = window.TengelWallet, pts = Math.max(0, Math.round(+w.avail() || 0)), dis = by.busy ? ' disabled' : '';
    const row = ([n, c]) => {
      const why = st.coin + n > COIN.max ? `${nf(COIN.max)}枚を<br>超える` : pts < c ? 'ポイントが<br>足りない' : '', cf = !why && by.conf === n;
      return `<div class="byr${cf ? ' cf' : ''}${why ? ' off' : ''}" data-n="${n}"><span class="n">${COINI}<b>${nf(n)}</b>枚</span><span class="c"><b>${nf(c)}P</b><small>約${Math.round(c / n)}P／枚</small></span>`
        + (why ? `<i>${why}</i>` : cf ? `<button type="button" class="cbb dk sm" data-cb="byno"${dis}>やめる</button><button type="button" class="cbb sm" data-cb="bygo" data-n="${n}"${dis}>${by.busy ? '…' : nf(c) + 'Pで買う'}</button>` : `<button type="button" class="cbb sm" data-cb="byask" data-n="${n}"${dis}>買う</button>`) + '</div>';
    };
    modal(`<h3 class="gold">バトルコインを買う</h3><div class="bynow"><div><small>持っているコイン</small><b>${COINI}${nf(st.coin)}<i>枚</i></b></div><div><small>使えるポイント</small><b>${nf(pts)}<i>P</i></b></div></div>`
      + `<p class="bymsg${by.note && by.note.ng ? ' ng' : ''}" role="status">${by.note ? esc(by.note.t) : ''}</p><div class="byl">${w.cb.packs().map(row).join('')}</div>`
      + '<p class="bynt">コインは、カードパック・カードの裏・プレイボードに使うよ。<br>買ったコインはポイントに戻せないよ</p>'
      + `<div class="rowb"><button type="button" class="cbb dk" data-cb="byod"${dis}>出る確率</button><button type="button" class="cbb dk" data-cb="byx"${dis}>閉じる</button></div>`, 'cbbuy');
  }
  async function buyGo(n) {
    const w = window.TengelWallet, pk = buyOk() ? w.cb.packs().find(x => x[0] === n) : null, B = by;
    if (!B || B.busy || B.conf !== n || !pk || st.coin + n > COIN.max) return;
    B.busy = true; paintShop();
    const id = 'c' + Date.now().toString(36) + '-' + randInt(1679616).toString(36);
    let r = { ok: false, why: 'err' };
    st.cbuy = { id: id, n: n };
    if (saveOk()) { try { r = await w.cb.buy(id, n) || r; } catch (e) { if (w.cb.paid(id)) r = { ok: true }; } }
    st.cbuy = null; if (r.ok) addCoin(n); save();      
    B.busy = false; B.conf = 0;
    B.note = r.ok ? { t: `バトルコイン${nf(n)}枚を買ったよ！（${nf(pk[1])}P）` } : { ng: true, t: r.why === 'short' ? `ポイントが足りないよ${r.need > 0 ? `（あと${nf(r.need)}P）` : ''}` : 'うまく買えなかったよ。もう一度試してね' };
    se(r.ok ? 'magic' : 'tap', 0.8);
    if (by === B && modEl.classList.contains('cbbuy')) paintShop();
  }
  
  function buyX() {
    const b = by; if (b && b.busy) return;
    by = null; closeMod();
    if (screen === 'menu') return showMenu();
    if (screen === 'pk') return pkPaint();             
    if (screen !== 'dz') return;
    showDz(); const k = b && b.back; if (k) { if (k.r === 'bd') bdItem(k.id); else if (k.r === 'dz') dzItem(k.ck || null, k.id); }
  }
  
  async function buyBack() {
    const b = st && st.cbuy, w = window.TengelWallet; if (!b || !buyOk()) return;
    try { await w.ready; } catch (e) { return; }
    if (!st.cbuy || st.cbuy.id !== b.id || (by && by.busy)) return;
    const ok = w.cb.paid(b.id); st.cbuy = null; if (ok) addCoin(b.n); save();
    if (ok && ov.classList.contains('on')) { if (screen === 'menu' && !modOn()) showMenu(); toast(`前に買ったバトルコイン${nf(b.n)}枚を\n受け取ったよ（今 ${nf(st.coin)}枚）`, 3.2); }
  }

  
  
  
  
  let dzTab = 'p', dzAt = 0;
  const DZ_GUARD = 450;
  const testOn = () => !!(window.__TEST && window.CBTest);      
  const dzLabel = k => (DZ_TOK.indexOf(k) >= 0 ? nameOf(k) : NAMES[k] || k + 'のカード');      
  const dzFind = id => FACES.find(f => f.id === id) || BACKS.find(b => b.id === id) || null;
  const dzOwn = d => !d || (d.k ? st.faces : st.backs).indexOf(d.id) >= 0;      
  const rrChip = d => (d && d.k ? `<i class="rr k-${d.r}" aria-hidden="true">${RARS[d.r]}</i>` : '');      
  const dzUsed = (kind, id) => (kind ? st.face[kind] || '' : st.back) === (id || '');
  const dzWhat = kind => (kind ? dzLabel(kind) + (DZ_TOK.indexOf(kind) >= 0 ? 'の絵' : 'の表') : 'カードの裏');      
  const dzShow = f => f.set !== 2 || ultraOwned() || dzOwn(f);      
  
  function dzGet(kind, id) {
    if (kind && DZ_KINDS.indexOf(kind) < 0 && DZ_TOK.indexOf(kind) < 0) return undefined;
    if (!id) return null;
    const d = dzFind(id); return d && (d.k || null) === (kind || null) ? d : undefined;
  }
  function dzTile(kind, d) {
    const id = d ? d.id : '', used = dzUsed(kind, id), own = dzOwn(d);
    if (dzSecret(d)) return `<button type="button" class="dzt lk sec r-${d.r}" data-cb="dzi" data-id="${id}" data-ck="${kind || ''}" aria-label="${esc('？？？・' + RAR[d.r] + '・パックで出る')}"><i class="dzq" aria-hidden="true">？</i>${rrChip(d)}<span>？？？</span><em>パックで出る</em></button>`;      
    const img = d ? d.s : kind ? 'cb_s' + kind + '.webp' : 'cb_sb.webp';
    const em = used ? '使っている' : own ? '持っている' : d.k ? 'パックで出る' : `${COINI}${d.cost}枚`;
    const lab = (d ? d.name + (d.k ? '・' + RAR[d.r] : '') : 'いつもの') + '・' + em.replace(/<[^>]+>/g, '');
    return `<button type="button" class="dzt${used ? ' on' : ''}${own ? '' : ' lk'}${d && d.k ? ' r-' + d.r : ''}" data-cb="dzi" data-id="${id}" data-ck="${kind || ''}" aria-label="${esc(lab)}"><img src="${img}" alt="" draggable="false">${rrChip(d)}<span>${esc(d ? d.name : 'いつもの')}</span><em>${em}</em></button>`;
  }
  function showDz(tab) {
    const same = !tab || tab === dzTab, b0 = $('.bd', scr.dz), y = same && b0 && screen === 'dz' ? b0.scrollTop : 0;
    if (tab) dzTab = tab;
    closeMod();
    const body = dzTab === 'p'
      ? pkTab()
      : dzTab === 'd'
      ? `<h4>プレイボード<small>1つ ${COINI}${BOARD_COST}枚</small></h4><div class="tiles d">${bdTile(null)}${BOARDS.map(bdTile).join('')}</div>`
        + '<p class="dzn">選んだプレイボードは、あなたの画面の対戦で出るよ。友達バトル・通信対戦でも、あなたの画面はあなたのボード（相手の画面は相手が選んだボード）</p>'
      : dzTab === 'b'
      ? `<h4>カードの裏<small>1つ ${COINI}${BACK_COST}枚</small></h4><div class="tiles b">${dzTile(null, null)}${BACKS.map(d => dzTile(null, d)).join('')}</div>`
        + '<p class="dzn">選んだ裏は、あなたの画面の山札・伏せたカード・相手の手札に出るよ。コンピュータとの対戦も、友達バトル・通信対戦も、相手のカードの裏はこの裏になるよ</p>'
      : DZ_KINDS.concat(DZ_TOK).map(k => { const fs = FACES.filter(f => f.k === k && dzShow(f)); if (!fs.length && DZ_TOK.indexOf(k) >= 0) return ''; return `<h4>${esc(dzLabel(k))}<small>持っている ${fs.filter(f => dzOwn(f)).length}／${fs.length}</small></h4><div class="tiles">${dzTile(k, null)}${fs.map(f => dzTile(k, f)).join('')}</div>`; }).join('')
        + (DZ_TOK.some(k => FACES.some(f => f.k === k && dzShow(f))) ? '<p class="dzn">トークン：決戦調査・友達バトルの決戦宝石で出るトークンの絵を、五宝の覚醒のゴッドパックで出た着せ替えに変えられるよ（強さ・効果は変わらないよ）</p>' : '')
        + `<p class="dzn">表のデザインは「カードパック」で集めるよ（N＝ノーマル・R＝レア・SR＝超レア${ultraOwned() ? '・SEC＝シークレットレア・USEC＝ウルトラシークレットレア・超USEC＝超ウルトラシークレットレア' : ''}）。` + '選んだデザインは、あなたのカードに出るよ（手札・めくったとき・捨て札）。コンピュータのカードもこのデザイン。友達バトル・通信対戦では、相手のカードは相手が選んだデザインになるよ</p>';
    scr.dz.innerHTML = '<div class="hd"><button type="button" class="cbb dk sm" data-cb="dzx">← 戻る</button><b>デザインカスタム</b></div>'
      + `<div class="cbcoinr"><p class="cbcoinl">${COINI}<span>バトルコイン <b>${st.coin}</b>枚</span></p>${buyBtn('sm')}</div>`
      + '<div class="tabs" role="tablist">' + [['p', 'カードパック'], ['f', '表'], ['b', '裏'], ['d', 'ボード']].map(([t, l]) => `<button type="button" role="tab" data-cb="dztab" data-t="${t}" class="${dzTab === t ? 'on' : ''}" aria-selected="${dzTab === t}">${l}</button>`).join('') + '</div>'
      + `<div class="bd">${body}${testOn() ? window.CBTest.html() : ''}</div>`;
    show('dz');
    const b1 = $('.bd', scr.dz); if (b1) b1.scrollTop = y;
  }
  
  function dzItem(kind, id) {
    const d = dzGet(kind, id); if (d === undefined) return;
    const used = dzUsed(kind, id), own = dzOwn(d), big = d ? d.c : kind ? 'cb_c' + kind + '.webp' : 'cb_cb.webp';
    if (dzSecret(d)) {      
      modal(`<h3 class="gold">？？？<small>${RAR[d.r]}</small></h3><div class="big"><i class="dzq" aria-hidden="true">？</i></div>`
        + `<div class="col"><p class="cbneed pk">新弾パック「五宝の覚醒」で出るよ（${esc(GROUP2[pkGroupOf(d)])}）<br>当てるまで、どんなカードかはひみつ</p><button type="button" class="cbb dk" data-cb="dzback">戻る</button></div>`, 'cbdzm');
      return;
    }
    let btns;
    if (used) btns = '<button type="button" class="cbb" disabled>使っているよ</button>';
    else if (own) btns = `<button type="button" class="cbb" data-cb="dzuse" data-id="${id || ''}" data-ck="${kind || ''}">このデザインを使う</button>`;
    else if (d.k) btns = `<p class="cbneed pk">${d.set === 2 ? `新弾パック「五宝の覚醒」で出るよ（${esc(GROUP2[pkGroupOf(d)])}）${ultraOwned() ? '' : '<br>五宝の覚醒は、ウルトラパックを持っていると開けられるよ'}` : `カードパックで出るよ（${esc(GROUP[pkGroupOf(d)])}）`}</p>${dzTab === 'p' ? '' : d.set === 2 ? '<button type="button" class="cbb" data-cb="pkgo2" data-s="2">カードパックへ</button>' : '<button type="button" class="cbb" data-cb="dztab" data-t="p" data-s="1">カードパックへ</button>'}`;      
    else if (st.coin >= d.cost) btns = `<button type="button" class="cbb" data-cb="dzopen" data-id="${d.id}" data-ck="${kind || ''}">${COINI}バトルコイン${d.cost}枚で解放</button>`;
    else btns = `<button type="button" class="cbb" disabled>${COINI}バトルコイン${d.cost}枚で解放</button><p class="cbneed">あと${d.cost - st.coin}枚足りないよ<br>（コンピュータに勝つ・毎日のログインボーナスでもらえるよ）</p>${buyBtn('', 'dz', kind, id)}`;
    modal(`<h3 class="gold">${esc(d ? d.name : 'いつもの')}<small>${esc(dzWhat(kind))}${d && d.k ? '・' + RAR[d.r] : ''}</small></h3><div class="big"><img src="${big}" alt="${esc(dzWhat(kind))}"></div>`
      + `<div class="col">${btns}<button type="button" class="cbb dk" data-cb="dzback">戻る</button></div>`, 'cbdzm');
  }
  
  function dzAsk(kind, id) {
    const d = dzGet(kind, id); if (!d || d.k || dzOwn(d) || st.coin < d.cost) return;
    dzAt = performance.now();
    modal(`<h3 class="gold">解放する？</h3><div class="big sm"><img src="${d.s}" alt=""></div><p>『${esc(d.name)}』（${esc(dzWhat(kind))}）を解放するよ</p>`
      + `<p class="cbstkv">${COINI}<b>${st.coin}</b>枚<i>→</i>残り <b>${st.coin - d.cost}</b>枚</p>`
      + `<div class="rowb"><button type="button" class="cbb dk" data-cb="dzback">やめる</button><button type="button" class="cbb" data-cb="dzgo" data-id="${d.id}" data-ck="${kind || ''}">解放する</button></div>`, 'cbdzm');
  }
  function dzGo(kind, id) {
    const d = dzGet(kind, id); if (!d || d.k || dzOwn(d) || st.coin < d.cost) return;
    st.coin -= d.cost; (d.k ? st.faces : st.backs).push(d.id);
    if (d.k) st.face[d.k] = d.id; else st.back = d.id;      
    save(); se('magic', 0.8);
    showDz(); toast(`『${d.name}』を解放したよ！\n${dzWhat(kind)}がこのデザインになったよ`, 3);
  }
  function dzUse(kind, id) {
    const d = dzGet(kind, id); if (d === undefined || !dzOwn(d)) return;
    if (kind) { if (d) st.face[kind] = d.id; else delete st.face[kind]; } else st.back = d ? d.id : '';
    save(); se('tap', 0.7);
    if (screen === 'pk') { closeMod(); return toast(`${dzWhat(kind)}を『${d ? d.name : 'いつもの'}』にしたよ`, 2.4); }      
    showDz(); toast(`${dzWhat(kind)}を『${d ? d.name : 'いつもの'}』にしたよ`, 2.4);
  }
  
  const bdGet = id => (id ? BOARDS.find(d => d.id === id) : null);      
  const bdOwn = d => !d || st.boards.indexOf(d.id) >= 0;
  const bdUsed = id => (st.board || '') === (id || '');
  function bdTile(d) {
    const id = d ? d.id : '', used = bdUsed(id), own = bdOwn(d);
    const em = used ? '使っている' : own ? '持っている' : `${COINI}${d.cost}枚`;
    return `<button type="button" class="dzt${used ? ' on' : ''}${own ? '' : ' lk'}" data-cb="bdi" data-id="${id}" aria-label="${esc((d ? d.name : 'いつもの') + '・' + em.replace(/<[^>]+>/g, ''))}"><img src="${d ? d.s : 'cb_board.webp'}" alt="" draggable="false"><span>${esc(d ? d.name : 'いつもの')}</span><em>${em}</em></button>`;
  }
  function bdItem(id) {
    const d = bdGet(id); if (d === undefined) return;
    const used = bdUsed(id), own = bdOwn(d);
    let btns;
    if (used) btns = '<button type="button" class="cbb" disabled>使っているよ</button>';
    else if (own) btns = `<button type="button" class="cbb" data-cb="bduse" data-id="${id || ''}">このボードを使う</button>`;
    else if (st.coin >= d.cost) btns = `<button type="button" class="cbb" data-cb="bdopen" data-id="${d.id}">${COINI}バトルコイン${d.cost}枚で解放</button>`;
    else btns = `<button type="button" class="cbb" disabled>${COINI}バトルコイン${d.cost}枚で解放</button><p class="cbneed">あと${d.cost - st.coin}枚足りないよ<br>（コンピュータに勝つ・毎日のログインボーナスでもらえるよ）</p>${buyBtn('', 'bd', '', id)}`;
    modal(`<h3 class="gold">${esc(d ? d.name : 'いつもの')}<small>プレイボード</small></h3><div class="big bd"><img src="${d ? d.b : 'cb_board.webp'}" alt="プレイボード"></div>`
      + `<div class="col">${btns}<button type="button" class="cbb dk" data-cb="dzback">戻る</button></div>`, 'cbdzm');
  }
  function bdAsk(id) {
    const d = bdGet(id); if (!d || bdOwn(d) || st.coin < d.cost) return;
    dzAt = performance.now();
    modal(`<h3 class="gold">解放する？</h3><div class="big bd sm"><img src="${d.s}" alt=""></div><p>『${esc(d.name)}』（プレイボード）を解放するよ</p>`
      + `<p class="cbstkv">${COINI}<b>${st.coin}</b>枚<i>→</i>残り <b>${st.coin - d.cost}</b>枚</p>`
      + `<div class="rowb"><button type="button" class="cbb dk" data-cb="dzback">やめる</button><button type="button" class="cbb" data-cb="bdgo" data-id="${d.id}">解放する</button></div>`, 'cbdzm');
  }
  function bdGo(id) {
    const d = bdGet(id); if (!d || bdOwn(d) || st.coin < d.cost) return;
    st.coin -= d.cost; st.boards.push(d.id); st.board = d.id;      
    save(); se('magic', 0.8); boardImg();
    showDz(); toast(`『${d.name}』を解放したよ！\nプレイボードがこのデザインになったよ`, 3);
  }
  function bdUse(id) {
    const d = bdGet(id); if (d === undefined || !bdOwn(d)) return;
    st.board = d ? d.id : ''; save(); se('tap', 0.7); boardImg();
    showDz(); toast(`プレイボードを『${d ? d.name : 'いつもの'}』にしたよ`, 2.4);
  }
  
  function boardImg() {
    if (!ov) return; const im = $('.cbboard>img'), d = boardNow(), f = d ? d.b : 'cb_board.webp';
    if (im && im.getAttribute('src') !== f) im.setAttribute('src', f);
    const bd = $('.cbboard'); if (bd) { bd.classList.toggle('cust', !!d); bd.classList.toggle('dl', !!(d && d.dl)); }      
  }
  
  
  
  
  
  
  
  
  
  
  let pk = null, pkForce = '', pkReq = null, pkTold = false;
  function randInt(n) {
    if (typeof CBApp._randInt === 'function') return Math.max(0, Math.min(n - 1, Math.floor(CBApp._randInt(n))));
    
    try { const big = n > 4294967296, M = big ? 9007199254740992 : 4294967296, lim = Math.floor(M / n) * n, a = new Uint32Array(2); for (let i = 0; i < 64; i++) { crypto.getRandomValues(a); const x = big ? (a[0] & 0x1fffff) * 4294967296 + a[1] : a[0]; if (x < lim) return x % n; } } catch (e) {   }
    return Math.min(n - 1, Math.floor(Math.random() * n));
  }
  const isTop = f => f.k === 'k' || f.k === 'm';
  
  
  const pkPool = (g, s) => FACES.filter(f => f.set === (s === 2 ? 2 : 1) && (g === 'n' ? f.r === 'n' : g === 'r' || g === 'gr' || g === 'sr' || g === 'gsr' ? f.r === (g === 'gsr' || g === 'sr' ? 'sr' : 'r') && isTop(f) === (g[0] === 'g') : f.r === g));
  const pkGroupOf = f => (f.r === 'n' ? 'n' : f.r === 'r' || f.r === 'sr' ? (isTop(f) ? 'g' : '') + f.r : f.r);
  const pkGroup = (k, s) => { const t = PACKS[s || 1].P.ranges.find(x => k >= x[1] && k <= x[2]); return t ? t[0] : 'n'; };      
  const pkP = (g, s) => { const S = PACKS[s || 1], t = S.P.ranges.find(x => x[0] === g); return g === 'god' ? (S.P.god ? 1 / S.P.god : 0) : t ? (t[2] - t[1] + 1) / S.P.lot : 0; };
  function pkDraw(s) {
    const S = PACKS[s === 2 ? 2 : 1], P = S.P;
    if (S.id === 2 && (pkForce ? pkForce === 'god' : randInt(P.god) === 0)) { pkForce = ''; return { cards: ['gt1', 'gt3', 'gt7', 'gtm', 'gtk'], g: 'god', k: -1 }; }      
    const N = pkPool('n', S.id), cards = [];
    for (let i = 0; i < P.size - 1; i++) cards.push(N[randInt(N.length)].id);
    let k = randInt(P.lot);
    if (pkForce) { const t = P.ranges.find(x => x[0] === pkForce); if (t) k = t[1] + randInt(t[2] - t[1] + 1); pkForce = ''; }      
    const g = pkGroup(k, S.id), pool = pkPool(g, S.id);
    cards.push(pool[randInt(pool.length)].id);
    return { cards: cards, g: g, k: k };
  }
  const faceOf = id => FACES.find(f => f.id === id) || null;
  const pkUnseen = () => (st && st.pkh ? st.pkh.filter(h => !h.v) : []);
  
  const packArt = (cls, S) => { S = S || PACKS[1]; return `<div class="pkart${S.cls}${cls ? ' ' + cls : ''}"${cls === 'big' ? ' data-cb="pkrip" role="button" aria-label="パックを開ける"' : cls === 'ul' ? ' data-cb="ulpk" role="button" tabindex="0" aria-label="ウルトラパックの画面を開く"' : ' aria-hidden="true"'}>${cls === 'big' ? `<img class="bd" src="${S.art}" alt="" draggable="false"><img class="tp" src="${S.art}" alt="" draggable="false">` : `<img src="${S.art}" alt="" draggable="false">`}</div>`; };      
  const pkNeed = (S) => `<p class="cbneed">あと${(S || PACKS[1]).P.cost - st.coin}枚足りないよ<br>（コンピュータに勝つ・毎日のログインボーナスでもらえるよ）</p>${buyBtn('')}`;
  const pct = (p, s) => { const v = p * 100; if (s === 2) return String(v >= 1 ? +v.toFixed(2) : +v.toPrecision(3)) + '%'; return (Math.round(p * 10000) / 100).toFixed(2).replace(/\.?0+$/, '') + '%'; };      
  const nf = n => Number(n).toLocaleString('ja-JP');
  const when = t => { const d = new Date(t || 0); return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
  
  
  
  const pkS = () => PACKS[st && st.pks === 2 ? 2 : 1];
  
  
  const ulGuideOk = () => { try { const w = window.TengelWallet; return !!(w && w.on && w.ultra && typeof w.ultra.guide === 'function'); } catch (e) { return false; } };
  
  const dzSecret = d => !!(d && d.k && d.set === 2 && (d.r === 'xus' || d.r === 'god') && !dzOwn(d));
  const pkCan = S => !S.ultra || ultraOwned();
  const pkSet = S => FACES.filter(f => f.set === S.id);
  const pkLastR = h => faceOf(h.cards[h.cards.length - 1]).r;
  const pkCount = S => (S.id === 2 ? st.pk2 : Math.max(0, st.packs - st.pk2));
  function pkTab() {
    const S = pkS(), P = S.P, G = S.G, can = pkCan(S), ok = can && st.coin >= P.cost, un = pkUnseen(), all = pkSet(S), own = all.filter(f => dzOwn(f)).length;
    const sw = `<div class="pksw" role="tablist">${[1, 2].map(i => `<button type="button" role="tab" data-cb="pkset" data-s="${i}" class="${S.id === i ? 'on' : ''}${PACKS[i].ultra ? ' u' : ''}" aria-selected="${S.id === i}">${esc(PACKS[i].name)}<small>${i === 1 ? 'いつものパック' : '新弾・ウルトラパック'}</small></button>`).join('')}</div>`;
    const odd = g => (g === 'n' ? `${P.size - 1}枚はここから・くじ ${pct(pkP(g, S.id), S.id)}` : g === 'god' ? `${nf(P.god)}パックに1回・5枚全部` : S.id === 2 ? `${nf(DEN2[g])}パックに1枚（${pct(pkP(g, 2), 2)}）` : `くじ ${pct(pkP(g, 1))}`);
    const grp = g => { const fs = pkPool(g, S.id); return `<h4>${esc(G[g])}<small>${odd(g)}・持っている ${fs.filter(f => dzOwn(f)).length}／${fs.length}</small></h4><div class="tiles">${fs.map(f => dzTile(f.k, f)).join('')}</div>`; };
    const hs = st.pkh.filter(h => h.s === S.id);
    const hist = hs.slice(-10).reverse().map(h => { const L = h.cards.length - 1, lr = pkLastR(h); return `<button type="button" class="pkhi${h.v ? '' : ' un'}" data-cb="pkhis" data-id="${esc(h.id)}" aria-label="${when(h.t)}・${esc(G[h.g])}"><span class="w">${when(h.t)}</span><span class="cs">${h.cards.map((id, i) => { const f = faceOf(id); return `<img src="${f.s}" alt="" class="${(i === L || h.g === 'god') && f.r !== 'n' ? 'r-' + f.r : ''}">`; }).join('')}</span><i class="rr k-${lr}">${RARS[lr]}</i></button>`; }).join('');
    const go = can
      ? `<button type="button" class="cbb" data-cb="pkask"${ok ? '' : ' disabled'}>${COINI}${P.cost}枚でパックを開ける</button>${ok ? '' : pkNeed(S)}`
      : `<p class="cbneed pk">ウルトラパックを持っていると開けられるよ${ulGuideOk() ? '<br>（パックをタップすると、ウルトラパックの画面が出るよ）' : ''}</p>`;      
    return sw + (un.length ? `<div class="pkun"><span>🎴 まだ見終わっていないパックが${un.length}つあるよ</span><button type="button" class="cbb sm" data-cb="pkhis" data-id="${esc(un[0].id)}">見る</button></div>` : '')
      + `<div class="pkbox${S.ultra ? ' p2' : ''}${can ? '' : ' lk'}">${packArt(!can && ulGuideOk() ? 'ul' : '', S)}<p class="pkc0">1パック ${COINI}<b>${P.cost}</b>枚・<b>${P.size}枚</b>入り</p><p class="pkc1">ノーマル ${P.size - 1}枚 ＋ くじの1枚${P.god ? `<br>${nf(P.god)}パックに1回 <b class="gd">ゴッドパック</b>` : ''}</p>`
      + go + '<button type="button" class="cbb dk sm" data-cb="pkodds">出る確率</button></div>'
      + `<h3 class="pkh3">このパックで出るカード<small>${all.length}種・持っている ${own}／${all.length}</small></h3>`
      + S.gord.map(grp).join('')
      + (hist ? `<h3 class="pkh3">パックの記録<small>開けたパック ${pkCount(S)}つ・最後の${Math.min(10, hs.length)}つ</small></h3><div class="pkhl">${hist}</div>` : '')
      + `<p class="dzn">新しいカードは持っているカードに入るよ（同じカードが出ても数は増えないよ）。出たカードは「表」のタブで使えるよ${P.god ? '（ゴッドパックのトークンの着せ替えは「表」のタブの一番下）' : ''}。記録をタップすると、そのパックをもう 1回見られるよ</p>`;
  }
  
  function pkOdds() {
    const S = pkS(), P = S.P, nN = pkPool('n', S.id).length, s = S.id;
    const row = g => { const n = pkPool(g, s).length, t = P.ranges.find(x => x[0] === g);
      if (s === 2 && g === 'xus') return `<tr class="sec"><th>${esc(S.G[g])}<small>？</small></th><td>${pct(pkP(g, s), s)}<small>1種 ？</small></td></tr>`;      
      return `<tr><th>${esc(S.G[g])}<small>${n}種・番号 ${t[1] === t[2] ? nf(t[1]) : nf(t[1]) + '〜' + nf(t[2])}（${nf(t[2] - t[1] + 1)}個）</small></th><td>${pct(pkP(g, s), s)}<small>1種 ${pct(pkP(g, s) / n, s)}</small></td></tr>`; };
    const end = '<div class="col"><button type="button" class="cbb dk" data-cb="dzback">閉じる</button></div>';
    if (s === 1) {
      return modal(`<h3 class="gold">出る確率</h3><p>1パック ${P.size}枚：<b>ノーマル ${P.size - 1}枚</b>（${nN}種から同じ確率・1種 ${pct(1 / nN)}。同じカードが重なることもあるよ）＋ <b>くじの1枚</b></p>`
        + `<table class="pkod"><caption>くじの1枚（0〜${P.lot - 1}の番号を等しく 1つ）</caption>${P.ranges.map(t => row(t[0])).join('')}</table>`
        + end, 'cbdzm cbodm');
    }
    modal(`<h3 class="gold">出る確率<small>${esc(S.name)}</small></h3><p><b>ゴッドパック</b>：${nf(P.god)}パックに1回（${pct(1 / P.god, 2)}）＝ 5枚全部トークンの着せ替え（5種）</p>`
      + `<p>ゴッドパックでないとき：<b>ノーマル ${P.size - 1}枚</b>（${nN}種から同じ確率・1種 ${pct(1 / nN, 2)}。同じカードが重なることもあるよ）＋ <b>くじの1枚</b></p>`
      + `<table class="pkod"><caption>くじの1枚（0〜${nf(P.lot - 1)}の番号を等しく1つ）</caption>${P.ranges.map(t => row(t[0])).join('')}</table>`
      + end, 'cbdzm cbodm');
  }
  
  let pkReqS = 1;
  function pkAsk() {
    const S = pkS(), P = S.P;
    if (!pkCan(S) || st.coin < P.cost) return;
    dzAt = performance.now(); pkReq = 'p' + Date.now().toString(36) + '-' + randInt(1679616).toString(36); pkReqS = S.id;
    modal(`<h3 class="gold">パックを開ける？</h3>${packArt('sm', S)}<p>${S.id === 1 ? 'カードパック' : `新弾パック「${esc(S.name)}」`}（${P.size}枚）を1つ開けるよ</p>`
      + `<p class="cbstkv">${COINI}<b>${st.coin}</b>枚<i>→</i>残り <b>${st.coin - P.cost}</b>枚</p>`
      + `<div class="rowb"><button type="button" class="cbb dk" data-cb="dzback">やめる</button><button type="button" class="cbb" data-cb="pkgo" data-rq="${pkReq}">開ける</button></div>`, 'cbdzm');
  }
  
  function pkGo(rq) {
    const old = st.pkh.find(h => h.id === rq); if (old) return pkShow(old, !old.v);      
    const S = PACKS[pkReqS === 2 ? 2 : 1], P = S.P;
    if (!rq || rq !== pkReq || !pkCan(S) || st.coin < P.cost) return;
    pkReq = null;
    const before = JSON.stringify(st), d = pkDraw(S.id), own = st.faces.slice(), nw = [];
    d.cards.forEach(id => { const f = own.indexOf(id) < 0; nw.push(f); if (f) own.push(id); });
    const h = { id: rq, s: S.id, t: Date.now(), g: d.g, k: d.k, cards: d.cards, nw: nw, v: false };
    st.coin -= P.cost; st.faces = own; st.packs += 1; if (S.id === 2) st.pk2 += 1; st.pkh.push(h); if (st.pkh.length > PKH_MAX) st.pkh = st.pkh.slice(-PKH_MAX);
    if (!saveOk()) { st = JSON.parse(before); closeMod(); return toast('保存ができなかったので、パックは開けなかったよ\n（コインは減っていないよ）', 3.4); }
    se('tap'); pkShow(h, true);
  }
  
  function pkShow(h, anim) {
    closeMod();
    const S = PACKS[h.s === 2 ? 2 : 1], god = h.g === 'god', back = pic(null, false), last = h.cards.length - 1, cs = h.cards.map((id, i) => ({ f: faceOf(id), isNew: !!h.nw[i] }));
    pk = { h: h, S: S, cards: cs, g: h.g, god: god, st: anim ? 'pack' : 'done', up: cs.map(() => !anim), anim: !!anim, ready: false, at: performance.now() };      
    const card = (c, i) => `<button type="button" class="pkc g-${god ? 'god' : i === last ? h.g : 'n'} r-${c.f.r}${anim ? '' : ' got up'}" data-cb="pkflip" data-i="${i}" aria-label="${i + 1}枚目のカード"><span class="gl"></span><span class="bst"></span>`
      + `<span class="in"><img class="bk" src="${back}" alt="" draggable="false"><img class="fr" src="${c.f.s}" alt="" draggable="false"><span class="sh"></span></span>`
      + `<i class="rr k-${c.f.r}">${RARS[c.f.r]}</i>${c.isNew ? '<b class="nw">NEW</b>' : '<b class="hv">持っている</b>'}</button>`;
    scr.pk.classList.toggle('out', !anim); scr.pk.classList.toggle('god', god && !anim); scr.pk.classList.toggle('p2', S.id === 2); scr.pk.style.setProperty('--k', String(Math.max(0.01, SPEED)));
    scr.pk.innerHTML = `<div class="pkhd"><b class="gold">${esc(S.name)}</b>${anim ? '' : `<small>${when(h.t)}に開けたパック</small>`}</div><p class="pkmsg" aria-live="polite"></p>`
      + `<div class="pkst">${S.id === 2 ? '<div class="pkfl"></div>' : ''}<div class="pkgrid"><div class="row">${cs.slice(0, 3).map(card).join('')}</div><div class="row">${cs.slice(3).map((c, j) => card(c, j + 3)).join('')}</div></div>${anim ? packArt('big', S) : ''}</div>`
      + '<div class="pkft"></div>';
    show('pk'); pkPaint();
  }
  const PK_EMO = { r: '✨', sr: '🌟', se: '💎', use: '👑', xus: '🌈' };
  const pkHit = c => (c.f.r === 'n' || c.f.r === 'god' ? '' : `${PK_EMO[c.f.r] || '✨'} ${isTop(c.f) ? nameOf(c.f.k) + 'の' : ''}${RAR[c.f.r]}！『${c.f.name}』`);
  
  
  function pkPaint(say) {
    if (!pk || !scr.pk) return;
    const S = pk.S, P = S.P, all = pkSet(S), m = $('.pkmsg', scr.pk), f = $('.pkft', scr.pk), ok = pkCan(S) && st.coin >= P.cost, nNew = pk.cards.filter(c => c.isNew).length, lc = pk.cards[pk.cards.length - 1], nUp = pk.up.filter(Boolean).length;
    const doneMsg = (pk.god ? '👑 ゴッドパック！ トークンの着せ替え 5種！\n' : pkHit(lc) ? pkHit(lc) + '\n' : '') + (nNew ? `NEW ${nNew}枚！（持っているカード ${all.filter(x => dzOwn(x)).length}／${all.length}）` : '全部持っているカードだったよ');
    if (m) m.textContent = say || (pk.st === 'pack' ? 'タップでパックを開けよう' : pk.st === 'rip' ? '' : pk.st === 'deal' ? (pk.god ? '✨ ゴッドパック ✨' : 'パックからカードが出てくるよ…')
      : pk.st === 'out' ? (pk.god ? `ゴッドパック！！ 5枚全部トークンの着せ替え！\nタップでめくろう！（${nUp}／${pk.cards.length}）` : pk.ready ? '最後の1枚（くじ）… タップでめくろう！' : 'ノーマル 4枚…') : doneMsg);
    if (!f) return;
    f.innerHTML = pk.st === 'pack' ? '<button type="button" class="cbb" data-cb="pkrip">パックを開ける</button>'
      : pk.st === 'rip' || pk.st === 'deal' ? '<button type="button" class="cbb dk" disabled>パックを開けているよ…</button>'
      : pk.st === 'out' ? (pk.god ? `<button type="button" class="cbb" data-cb="pkall"${pk.ready ? '' : ' disabled'}>全部めくる</button>` : pk.ready ? '<button type="button" class="cbb" data-cb="pklast">最後の1枚をめくる</button>' : '<button type="button" class="cbb dk" disabled>めくっているよ…</button>')
      : `<div class="rowb"><button type="button" class="cbb dk" data-cb="pkx">閉じる</button><button type="button" class="cbb" data-cb="pkmore"${ok ? '' : ' disabled'}>もう 1パック<small>${COINI}${P.cost}枚</small></button></div>${ok || !pkCan(S) ? '' : pkNeed(S)}`;
  }
  
  
  async function pkRip() {
    if (!pk || pk.st !== 'pack' || performance.now() - pk.at < (typeof CBApp._guard === 'number' ? CBApp._guard : DZ_GUARD)) return;      
    const me = pk; pk.st = 'rip'; pkPaint();
    const art = $('.pkart.big', scr.pk), cs = [...scr.pk.querySelectorAll('.pkc')];
    if (pk.god) { if (!(await godIntro(me, art))) return; scr.pk.classList.add('god'); }
    se('deal', 0.9);
    if (art) art.classList.add('rip');
    await T(reduce() ? 60 : 380); if (pk !== me) return;
    scr.pk.classList.add('out'); pk.st = 'deal'; pkPaint();
    for (let i = 0; i < cs.length; i++) {
      pkOut(cs[i], art, i); se('deal', 0.5);
      await T(reduce() ? 120 : 300); if (pk !== me) return;
    }
    await T(reduce() ? 80 : 640); if (pk !== me) return;
    if (art) art.classList.add('gone');      
    await T(reduce() ? 120 : 520); if (pk !== me) return;
    pk.st = 'out'; pkPaint();
    if (pk.god) { pk.ready = true; pkPaint(); return; }      
    for (let i = 0; i < pk.cards.length - 1; i++) { await T(i ? 330 : 200); if (pk !== me) return; pkTurn(i); }
    await T(560); if (pk !== me) return;
    pk.ready = true; pkPaint();
  }
  
  
  function pkOut(c, art, i) {
    c.classList.add('got');
    if (reduce() || !art || !c.animate) return;      
    const a = art.getBoundingClientRect(), r = c.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, ax = a.left + a.width / 2, cut = a.top + a.height * (pk && pk.S ? pk.S.cut : 0.045);      
    const dx = ax - cx, dy0 = cut + r.height * 0.56 - cy, dy1 = cut - r.height * 0.22 - cy, tilt = [-4, 3, -3, 4, 0][i % 5];
    try {
      c.animate([
        { transform: `translate(${dx}px,${dy0}px) scale(.94)`, easing: 'cubic-bezier(.25,.8,.35,1)' },
        { transform: `translate(${dx}px,${dy1}px) scale(.98) rotate(${tilt}deg)`, offset: 0.42, easing: 'cubic-bezier(.45,0,.25,1)' },
        { transform: 'none' }
      ], { duration: Math.max(1, 640 * SPEED) });
      art.animate([{ transform: 'none' }, { transform: 'translateY(3px) scale(.99,1.01)', offset: 0.35 }, { transform: 'none' }], { duration: Math.max(1, 240 * SPEED) });      
    } catch (e) {   }
  }
  
  function pkTurn(i) {
    const c = pk.cards[i], el = scr.pk.querySelector(`.pkc[data-i="${i}"]`); if (!c || !el || pk.up[i]) return;
    pk.up[i] = true; el.classList.add('up'); se('flip', 0.8);
  }
  
  function pkFlash(kind) { const fl = $('.pkfl', scr.pk); if (!fl || reduce()) return; fl.className = 'pkfl'; void fl.offsetWidth; fl.className = 'pkfl ' + kind; }
  async function pkLast() {
    if (!pk || pk.st !== 'out' || !pk.ready || pk.god) return;
    const me = pk, i = pk.cards.length - 1, c = pk.cards[i], el = scr.pk.querySelector(`.pkc[data-i="${i}"]`), r = c.f.r, big = r === 'se' || r === 'use' || r === 'xus';
    pk.ready = false; pkTurn(i); pkPaint(' ');
    if (r !== 'n') {
      await T(reduce() ? 80 : 420); if (pk !== me) return;
      if (el) el.classList.add('rv');
      if (big) { pkFlash(r); se('fanfare', 0.9); se('magic', 0.6); if (r === 'xus') se('unlock', 0.8); } else se(r === 'sr' ? 'fanfare' : 'magic', 0.85);
      pkPaint(pkHit(c));
    }
    await T(r !== 'n' ? (r === 'xus' ? 1800 : big ? 1300 : 900) : 420); if (pk !== me) return;
    pk.st = 'done'; pkSeen(pk.h); pkPaint();
  }
  
  async function godFlip(i) {
    if (!pk || !pk.god || pk.st !== 'out' || !pk.ready || pk.up[i]) return;
    const me = pk, el = scr.pk.querySelector(`.pkc[data-i="${i}"]`);
    pkTurn(i); pkPaint();
    await T(reduce() ? 60 : 380); if (pk !== me) return;
    if (el) el.classList.add('rv');
    const left = pk.up.filter(x => !x).length;
    se(left ? 'magic' : 'fanfare', 0.85);
    if (!left) { await T(900); if (pk !== me || pk.st !== 'out') return; pk.st = 'done'; pkSeen(pk.h); pkPaint(); }
  }
  async function godAll() {
    if (!pk || !pk.god || pk.st !== 'out' || !pk.ready) return;
    const me = pk;
    for (let i = 0; i < pk.cards.length; i++) { if (pk !== me) return; if (!pk.up[i]) { godFlip(i); await T(520); } }
  }
  
  async function godIntro(me, art) {
    const gd = $('.cbgd'), cv = gd && $('canvas', gd), g = cv && cv.getContext ? cv.getContext('2d') : null, lg = gd && $('.lg img', gd);
    if (lg && !lg.getAttribute('src')) lg.setAttribute('src', 'cb_god_logo.webp');      
    if (art) art.classList.add('gq');
    se('unlock', 0.9);
    await T(reduce() ? 200 : 950); if (pk !== me) return false;
    if (!gd || !g) { if (art) { art.classList.remove('gq'); art.classList.add('godk'); } return pk === me; }
    gd.style.setProperty('--k', String(Math.max(0.01, SPEED))); gd.className = 'cbgd on'; se('pchun', 1);      
    const r = gd.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(r.width * dpr)); cv.height = Math.max(1, Math.round(r.height * dpr));
    const dark = reduce() ? 0.4 : 1.67, t0 = clk.manual ? clk.now : performance.now();
    await new Promise(done => {
      const fr = () => {
        const u = ((clk.manual ? clk.now : performance.now()) - t0) / 1000 / Math.max(0.01, SPEED);
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height); g.fillStyle = `rgba(0,0,0,${u < GK_DIM ? 0.45 : 1})`; g.fillRect(0, 0, cv.width, cv.height);
        if (!reduce()) gkLine(g, cv.width / 2, cv.height * 0.46, cv.width / 2, u);
        if (u < dark && pk === me) { if (clk.manual) later(fr, 16); else requestAnimationFrame(fr); } else done();
      };
      fr();
    });
    if (pk !== me) { gd.className = 'cbgd'; return false; }
    gd.className = 'cbgd on logo'; se('fanfare', 1); se('magic', 0.6);
    await T(2300); if (pk !== me) { gd.className = 'cbgd'; return false; }
    gd.className = 'cbgd on logo fade'; if (art) { art.classList.remove('gq'); art.classList.add('godk'); }
    await T(480); gd.className = 'cbgd';
    return pk === me;
  }
  
  const GK_DIM = 0.043, GK_LINE = 0.243;
  const GKL = [[0, 48, 81, 1, 50], [0.043, 28, 55, 0.98, 33], [0.077, 11, 31, 0.83, 22], [0.110, 9, 26, 0.66, 18], [0.143, 9, 24, 0.56, 15], [0.177, 9, 18, 0.38, 11], [0.210, 9, 14, 0.16, 6], [0.243, 9, 12, 0, 3]];
  const gkClamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function gkAt(u) { if (!(u >= 0) || u >= GK_LINE) return null; let i = 0; while (i + 2 < GKL.length && u >= GKL[i + 1][0]) i++; const a = GKL[i], b = GKL[i + 1], q = gkClamp((u - a[0]) / (b[0] - a[0]), 0, 1); return [1, 2, 3, 4].map(j => a[j] + (b[j] - a[j]) * q); }
  function gkLine(q, cx, cy, hw, u) {
    const L = gkAt(u); if (!L) return 0;
    const k = hw * 2 / 582, I = L[2], ht = Math.max(1.5, L[1] * k * 0.58), a = gkClamp(L[0] / (L[1] * 1.16), 0.05, 0.9) / 2, rr = Math.max(1, L[3] * k);
    q.save(); q.globalCompositeOperation = 'lighter';
    let gr = q.createLinearGradient(0, cy - ht, 0, cy + ht);
    gr.addColorStop(0, 'rgba(255,24,16,0)'); gr.addColorStop(0.5 - a, `rgba(255,44,24,${0.55 * I})`); gr.addColorStop(0.5 - a * 0.5, `rgba(255,176,48,${0.9 * I})`); gr.addColorStop(0.5, `rgba(255,246,206,${I})`);
    gr.addColorStop(0.5 + a * 0.5, `rgba(255,176,48,${0.9 * I})`); gr.addColorStop(0.5 + a, `rgba(255,44,24,${0.55 * I})`); gr.addColorStop(1, 'rgba(255,24,16,0)');
    q.fillStyle = gr; q.fillRect(cx - hw, cy - ht, hw * 2, ht * 2);
    const F = Math.min(1, I * 1.6);
    gr = q.createRadialGradient(cx, cy, 0, cx, cy, rr * 2.3);
    gr.addColorStop(0, `rgba(255,252,236,${F})`); gr.addColorStop(0.3, `rgba(255,214,110,${0.85 * F})`); gr.addColorStop(0.62, `rgba(255,70,30,${0.4 * F})`); gr.addColorStop(1, 'rgba(255,30,16,0)');
    q.fillStyle = gr; q.beginPath(); q.arc(cx, cy, rr * 2.3, 0, Math.PI * 2); q.fill();
    for (const [rot, len, wd, al] of [[0, 6.4, 0.36, 0.9], [Math.PI / 2, 2.4, 0.3, 0.8], [-0.62, 3.4, 0.24, 0.6]]) {
      q.save(); q.translate(cx, cy); q.rotate(rot); q.scale(len, wd);
      const sg = q.createRadialGradient(0, 0, 0, 0, 0, rr); sg.addColorStop(0, `rgba(255,250,224,${al * F})`); sg.addColorStop(0.5, `rgba(255,190,70,${0.5 * al * F})`); sg.addColorStop(1, 'rgba(255,60,24,0)');
      q.fillStyle = sg; q.beginPath(); q.arc(0, 0, rr, 0, Math.PI * 2); q.fill(); q.restore();
    }
    q.restore(); return I;
  }
  
  function pkSeen(h) { const x = st.pkh.find(y => y.id === h.id); if (x && !x.v) { x.v = true; save(); } }
  
  function pkTap(i) {
    if (!pk) return;
    if (pk.god && pk.st === 'out') return godFlip(i);
    if (pk.st === 'out' && i === pk.cards.length - 1 && pk.ready) return pkLast();
    if (pk.up[i] && pk.st === 'done') return pkBig(i);
  }
  function pkBig(i) {
    const c = pk && pk.cards[i]; if (!c) return;
    const d = c.f, used = dzUsed(d.k, d.id);
    modal(`<h3 class="gold">${esc(d.name)}<small>${esc(dzWhat(d.k))}・${RAR[d.r]}</small></h3><div class="big"><img src="${d.c}" alt="${esc(dzWhat(d.k))}"></div>`
      + `<div class="col">${used ? '<button type="button" class="cbb" disabled>使っているよ</button>' : `<button type="button" class="cbb" data-cb="dzuse" data-id="${d.id}" data-ck="${d.k}">このデザインを使う</button>`}<button type="button" class="cbb dk" data-cb="dzback">戻る</button></div>`, 'cbdzm');
  }
  
  const dzApi = {
    add: k => { addCoin(k); save(); showDz(); toast(`🧪 バトルコイン ＋${k}枚（今 ${st.coin}枚）`, 2); },
    set: k => { st.coin = Math.max(0, Math.min(COIN.max, Math.floor(+k || 0))); save(); showDz(); toast(`🧪 バトルコイン${st.coin}枚にしたよ`, 2); },
    reset: () => { st.backs = []; st.faces = []; st.back = ''; st.face = {}; st.boards = []; st.board = ''; st.pkh = []; st.packs = 0; st.pk2 = 0; save(); boardImg(); showDz(); toast('🧪 解放と集めたカード・パックの記録を全部元に戻したよ', 2.4); },
    
    
    pk: g => { const S = ['se', 'use', 'xus', 'god'].indexOf(g) >= 0 ? PACKS[2] : PACKS[1]; if (g === 'n' || !(g === 'god' || S.P.ranges.some(t => t[0] === g))) return; pkForce = g; toast(`🧪 次のパックのくじは「${S.G[g]}」${S.id === 2 ? '（五宝の覚醒）' : ''}`, 2.4); }
  };

  
  
  let msTab = 'cpu';
  const MS_TABS = ['cpu', 'q'];      
  function showMs(tab) {
    if (tab) msTab = MS_TABS.indexOf(tab) >= 0 ? tab : 'cpu';
    closeMod(); msRoll();
    const d = nowD(), mm = /^(\d{4})-(\d{2})$/.exec(st.ms.m), mY = mm ? +mm[1] : d.getFullYear(), mM = mm ? +mm[2] : d.getMonth() + 1;      
    const nx = new Date(mY, mM, 1), left = Math.max(1, Math.ceil((nx - d) / 86400000)), s = st.ms, kd = msTab, cur = kd === 'q' ? 0 : s[kd];
    const nt = kd === 'q' ? null : MS[kd].find(t => s.got[kd].indexOf(t[0]) < 0);      
    const rows = kd === 'q' ? '' : MS[kd].map(t => {
      const done = s.got[kd].indexOf(t[0]) >= 0, nxt = !!nt && nt[0] === t[0];
      return `<div class="msr${done ? ' done' : nxt ? ' next' : ''}" data-n="${t[0]}"><b class="n">${t[0]}連勝</b><span class="c">${COINI}${t[1]}枚</span><em>${done ? '✓ 達成' : nxt ? `あと${Math.max(1, t[0] - cur)}勝` : ''}</em></div>`;
    }).join('');
    scr.ms.innerHTML = '<div class="hd"><button type="button" class="cbb dk sm" data-cb="msx">← 戻る</button><b>ミッション</b></div>'
      + `<p class="cbcoinl">${COINI}<span>バトルコイン <b>${st.coin}</b>枚</span><small>${coinMs()}</small></p>`
      + `<p class="msrule">${tkRule()}<br>${ptRuleMs()}</p>`      
      + `<p class="msm">${mM}月のミッション<small>${nx.getMonth() + 1}月1日にリセット（あと${left}日）</small></p>`
      + `<div class="tabs" role="tablist">${MS_TABS.map(k => `<button type="button" role="tab" data-cb="mstab" data-t="${k}" class="${kd === k ? 'on' : ''}" aria-selected="${kd === k}">${MS_WHO[k]}<small>${k === 'q' ? msQ().length : s.got[k].length}／${k === 'q' ? QMS_K.length : MS[k].length}達成</small></button>`).join('')}</div>`
      + (kd === 'q' ? qmsBody() : '<div class="bd"><h4>コンピュータに連続勝利</h4>'
      + `<p class="cur"><span>今</span><b>${cur}</b><span>連勝</span><small>${nt ? `次は${nt[0]}連勝で${COINI}${nt[1]}枚（あと${Math.max(1, nt[0] - cur)}勝）` : '今月のミッションは全部達成！ 🎉'}</small></p>`
      + `<div class="msl">${rows}</div>`
      + '<ul class="note"><li>達成すると、その場でバトルコインがもらえるよ（受け取りはいらない）</li>'
      + '<li>負けると連勝は0に戻るよ（途中でやめた・対戦の途中でアプリを閉じたときも）。同点はそのまま</li>'
      + '<li>数えるのは、コンピュータとの対戦だけだよ。友達バトル・通信対戦と、決戦調査の勝ち負けは数えないよ（決戦調査は「決戦調査」のタブのミッション）</li><li><b>毎月1日にリセット</b>（達成も連勝も0に戻るよ）</li></ul>'
      + `${testOn() && window.CBTest.msHtml ? window.CBTest.msHtml() : ''}</div>`);
    show('ms');
  }
  
  function qmsBody() {
    const got = msQ();
    const grp = QMS.map(t => `<h5 class="qmsg">決戦宝石を<b>${t[0]}個</b>残して連続勝利<span aria-hidden="true">${R.GEMS.map((x, i) => `<img class="${i < t[0] ? '' : 'u'}" src="${gemPic(x)}" alt="">`).join('')}</span></h5><div class="msl">`
      + t[1].map(w => { const k = `g${t[0]}w${w[0]}`, done = got.indexOf(k) >= 0; return `<div class="msr${done ? ' done' : ''}" data-k="${k}"><b class="n">${w[0]}連勝</b><span class="c">${COINI}${w[1]}枚</span><em>${done ? '✓ 達成' : ''}</em></div>`; }).join('') + '</div>').join('');
    return '<div class="bd"><h4>決戦調査で連続勝利</h4><p class="qmsi">1つの調査（エリアに挑戦して連勝が続く間）で、<b>決戦宝石を残して</b>連続勝利するともらえるよ</p>' + grp
      + '<ul class="note"><li>決戦宝石を多く残すほどたくさんもらえるよ。5個残して3連勝 → 3個・4個・5個残しの3連勝が全部達成（30＋50＋90枚）</li>'
      + '<li>達成すると、その場でバトルコインがもらえるよ（受け取りはいらない）</li>'
      + '<li>負けると1戦目から（決戦宝石も5つに戻るよ）。同点はそのまま。途中でやめる・アプリを閉じるとその調査はここまで</li>'
      + '<li>討伐したエリアにもう一度調査に行っても数えるよ（討伐のバトルコインは毎月 1回目だけ）</li>'
      + '<li>決戦調査の勝ち負けは、「コンピュータ」のミッションには数えないよ</li><li><b>毎月1日にリセット</b>（どのミッションも1か月に1回）</li></ul>'
      + `${testOn() && window.CBTest.msHtml ? window.CBTest.msHtml() : ''}</div>`;
  }
  
  const msApi = {
    win: () => { const g = msWin(), c = g.reduce((a, x) => a + x.c, 0); addCoin(c); save(); showMs('cpu'); toast(g.length ? `🧪 コンピュータで1勝 → ミッション達成！\n${g.map(x => `${x.n}連勝 ＋${x.c}枚`).join('・')}（今 ${st.coin}枚）` : `🧪 コンピュータで1勝（今 ${st.ms.cpu}連勝）`, 2.6); },
    lose: () => { msRoll(); st.ms.cpu = 0; save(); showMs('cpu'); toast('🧪 コンピュータで負け（連勝 0）', 2); },
    next: () => { st.ms.m = '2000-01'; msRoll(); showMs(); toast('🧪 月が変わったことにしたよ（ミッションをリセット）', 2.4); },
    cps: n => { st.cps = Math.max(0, Math.floor(+n || 0)); save(); const nx = ptNext(st.cps); toast(`🧪 コンピュータに${st.cps}連勝にしたよ（あと${nx[0]}勝で${nx[1]}P）`, 2.6); }      
  };

  
  let room = null;                                     
  function roomNumber() { let n = 0; try { const a = new Uint16Array(1); crypto.getRandomValues(a); n = a[0]; } catch (e) { n = Math.floor(Math.random() * 65536); } return String(1000 + n % 9000); }
  
  
  function showRoom(mode, keep) {
    const oldG = keep && room && room.gm ? room.gm : null;      
    closeMod(); roomStop();
    room = { mode: mode, code: mode === 'host' ? (CBApp._room || roomNumber()) : '', nr: null, tm: 0, step: '', gm: oldG };
    if (mode === 'host' && !oldG) { room.step = 'rule'; paintRoom(); show('room'); return; }      
    paintRoom(); show('room');
    if (mode === 'host') roomGo();
  }
  function paintRoom() {
    const r = room, e = scr.room; if (!r) return;
    const digits = c => [0, 1, 2, 3].map(i => `<span class="${i === c.length ? 'cur' : ''}">${c.charAt(i)}</span>`).join('');
    let h = '<button type="button" class="cbb dk sm cbx" data-cb="roomx">← やめる</button>';
    if (r.mode === 'host' && r.step === 'rule') {      
      const gm = st.rg;
      
      const gemBlk = '<div class="blk"><b>決戦宝石</b><small>ありにすると、2人とも5つの宝石を使えるよ（1試合で1つ 1回ずつ・お互いに見える）</small>'
        + `<div class="cbseg" role="group" aria-label="決戦宝石"><button type="button" class="${gm.on ? '' : 'on'}" data-cb="rgon" data-v="0" aria-pressed="${!gm.on}">なし</button><button type="button" class="${gm.on ? 'on' : ''}" data-cb="rgon" data-v="1" aria-pressed="${gm.on}">あり</button></div>`
        + (gm.on ? `<div class="gl5" aria-hidden="true">${R.GEMS.map(g => `<img src="${gemPic(g)}" alt="">`).join('')}</div>` : '') + '</div>';
      h += '<h2 class="gold">部屋を作る</h2><p>部屋の決まりを決めてね</p><div class="cbstk">' + gemBlk + '</div>'
        + '<p class="hint">コインは使わないよ。勝ち負けの数には数えるよ</p>'
        + '<button type="button" class="cbb" data-cb="stkgo">部屋を作る</button>';
      e.innerHTML = h; return;
    }
    if (r.mode === 'host') {
      h += '<h2 class="gold">部屋を作ったよ</h2><p>この番号を友達に教えてね</p>' + `<div class="num" aria-label="部屋番号 ${r.code}">${r.code}</div>`
        + (r.gm && r.gm.on ? '<p class="cbstkl">決戦宝石あり（2人とも5つ）</p>' : '')      
        + `<p class="cbtlh">⏱ カードをセットするまでは${Math.round(SET_LIMIT / 1000)}秒（過ぎたら自動で1枚）</p>`      
        + `<div class="stt">${r.step === 'found' ? '<i class="cbspin"></i>友達が来たよ！つないでいるよ…' : r.step === 'fail' ? '部屋を作れなかったよ' : '<i class="cbspin"></i>友達を待っているよ…'}</div>`
        + '<p class="hint">友達は「部屋に入る」でこの番号を入れるよ。<br>近くにいる友達と直接つながるよ（2人ともWi‑FiかBluetoothをオンに）</p>';
      if (r.step === 'fail') h += '<button type="button" class="cbb" data-cb="roomre">もう一度作る</button>';
    } else {
      const busy = r.step === 'wait' || r.step === 'found';
      h += '<h2 class="gold">部屋に入る</h2><p>友達の部屋番号（4桁）を入れてね</p>' + `<div class="num in" aria-label="部屋番号 ${r.code}">${digits(r.code)}</div>`
        + `<p class="cbtlh">⏱ カードをセットするまでは${Math.round(SET_LIMIT / 1000)}秒（過ぎたら自動で1枚）</p>`      
        + `<div class="stt">${r.step === 'found' ? '<i class="cbspin"></i>部屋を見つけたよ！つないでいるよ…' : r.step === 'wait' ? '<i class="cbspin"></i>部屋を探しているよ…' : r.step === 'fail' ? '部屋に入れなかったよ' : ''}</div>`;
      if (busy) h += '<p class="hint">見つからないときは、番号と、2人ともWi‑FiかBluetoothがオンか確かめてね</p>';
      else h += '<div class="cbkeys">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'go'].map(k => (k === 'del' ? '<button type="button" data-key="del" aria-label="1字消す">⌫</button>' : k === 'go' ? `<button type="button" data-key="go" aria-label="入る"${r.code.length === 4 ? '' : ' disabled'}>入る</button>` : `<button type="button" data-key="${k}">${k}</button>`)).join('') + '</div>';
    }
    if (r.slow) h += '<p class="hint">つながらないとき：iPhoneの「設定」→「テンゲル」→「ローカルネットワーク」をオンにしてね</p>';
    e.innerHTML = h;
  }
  function roomStop() { if (room) { clearTimeout(room.tm); if (room.nr) { try { room.nr.cancel(); } catch (e) {   } } } room = null; }
  function roomGo() {
    const r = room; if (!r) return;
    r.step = 'wait'; r.slow = false; paintRoom();
    clearTimeout(r.tm); r.tm = setTimeout(() => { if (room === r) { r.slow = true; paintRoom(); } }, 20000);
    const nr = (CBApp._link || CBNet.nativeRoom)(); r.nr = nr;
    nr.open(r.mode, r.code, step => { if (room !== r) return; r.step = step; paintRoom(); }).then(link => {
      if (room !== r) { try { link.close(); } catch (e) {   } return; }
      clearTimeout(r.tm); room = null; se('join');
      const dz = { b: st.back, f: Object.assign({}, st.face) };      
      startMatch(r.mode === 'host' ? CBNet.host(link, CBApp._rng || undefined, CBApp._opt || undefined, null, dz, r.gm || null) : CBNet.guest(link, dz));      
    }).catch(e => {
      if (room !== r) return;
      clearTimeout(r.tm); r.step = 'fail'; r.nr = null; paintRoom();
      if (e && e.message === 'none') toast('この端末では部屋を使えないよ', 3);
    });
  }
  function roomKey(k) {
    const r = room; if (!r || r.mode !== 'join' || r.step === 'wait' || r.step === 'found') return;
    if (k === 'del') r.code = r.code.slice(0, -1);
    else if (k === 'go') { if (r.code.length === 4) roomGo(); return; }
    else if (r.code.length < 4) r.code += k;
    r.step = ''; se('tap', 0.6); paintRoom();
  }

  
  
  
  
  
  
  
  
  const NET_E0 = 5;      
  let net = null, netOk = null, netGq = null;
  
  
  
  
  const netGm = () => !!(st && st.ngm);
  const GEM_NOTE = '2人とも5つの宝石を使えるよ（1試合で1つ 1回ずつ・お互いに見える）';
  async function netGqCheck() {
    if (netGq === true) return true;
    const r = await netCall({ op: 'v' });
    if (r && r.ok && r.gq) netGq = true;
    return netGq === true;
  }
  function netCall(b) {
    if (typeof CBApp._netCall === 'function') return Promise.resolve(CBApp._netCall(b)).catch(() => ({ ok: false, why: 'net' }));      
    const N = window.TengelNative; if (!N || typeof N.call !== 'function' || !window.__NATIVE) return Promise.resolve({ ok: false, why: 'none' });
    return Promise.resolve(N.call('server', { op: 'battle', b })).then(r => (r && r.ok && r.r && typeof r.r === 'object' ? r.r : { ok: false, why: (r && (r.why || (r.status ? 's' + r.status : ''))) || 'net' }))
      .catch(() => ({ ok: false, why: 'net' }));
  }
  
  async function netCheck() {
    if (netOk != null) return netOk;
    if (typeof CBApp._netCall === 'function') return (netOk = true);
    const N = window.TengelNative;
    try { const r = N && typeof N.call === 'function' && window.__NATIVE ? await N.call('server', { op: 'info' }) : null; netOk = !!(r && r.ok && r.bt); } catch (e) { netOk = false; }
    return netOk;
  }
  function showNet() {
    closeMod(); netStop();
    if (st.netp && st.netp.paid) { netRecover(true); return; }      
    net = { step: 'pick', code: '', t0: 0, tm: 0, gen: 0, msg: '', fails: 0 };
    paintNet(); show('net');
    netCheck().then(() => { if (net && net.step === 'pick') paintNet(); });
  }
  function netStop(quiet) {
    const n = net; if (!n) return;
    clearTimeout(n.tm); n.tm = 0; n.gen += 1;
    if (!quiet && n.step === 'q') netCall({ op: 'qx', e: NET_E0, gm: !!n.gm });      
    if (!quiet && n.step === 'rc' && n.code) netCall({ op: 'rx', code: n.code });
  }
  function paintNet() {
    const n = net, el = scr.net; if (!n || !el) return;
    let h = `<button type="button" class="cbb dk sm cbx" data-cb="netx">${n.step === 'q' || n.step === 'rc' ? '← やめる' : '← 戻る'}</button>`;
    const sec = n.t0 ? Math.floor((Date.now() - n.t0) / 1000) : 0;
    const gmL = on => `<p class="cbstkl cbgml">決戦宝石${on ? 'あり（2人とも5つ）' : 'なし'}</p>`;      
    if (n.step === 'q') {
      h += '<h2 class="gold">🌐 通信対戦</h2>' + gmL(n.gm)
        + `<div class="stt"><i class="cbspin"></i>相手を探しているよ…（${sec}秒）</div>`
        + `<p class="hint">決戦宝石${n.gm ? 'あり' : 'なし'}を選んだ人が来たら始まるよ（2分まで探すよ）。<br>友達と遊ぶときは「番号を作る」が確実だよ</p>`;
    } else if (n.step === 'rc') {
      h += '<h2 class="gold">番号を作ったよ</h2><p>この番号を友達に教えてね</p>' + `<div class="num" aria-label="番号 ${n.code}">${n.code}</div>`
        + gmL(n.gm)
        + '<div class="stt"><i class="cbspin"></i>友達を待っているよ…</div>'
        + `<p class="hint">友達は「🌐 通信対戦」で決戦宝石を「${n.gm ? 'あり' : 'なし'}」にして、「番号で入る」でこの番号を入れるよ（離れていても遊べるよ）</p>`;
    } else if (n.step === 'rj') {
      const dg = [0, 1, 2, 3, 4, 5].map(i => `<span class="${i === n.code.length ? 'cur' : ''}">${n.code.charAt(i)}</span>`).join('');
      h += '<h2 class="gold">番号で入る</h2><p>友達の番号（6桁）を入れてね</p>' + `<div class="num in n6" aria-label="番号 ${n.code}">${dg}</div>` + gmL(netGm())
        + (n.msg ? `<p class="nmsg">${esc(n.msg)}</p>` : '')
        + '<div class="cbkeys">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'go'].map(k => (k === 'del' ? '<button type="button" data-nkey="del" aria-label="1字消す">⌫</button>'
          : k === 'go' ? `<button type="button" data-nkey="go" aria-label="入る"${n.code.length === 6 ? '' : ' disabled'}>入る</button>` : `<button type="button" data-nkey="${k}">${k}</button>`)).join('') + '</div>';
    } else if (n.step === 'go') {
      h += '<h2 class="gold">🌐 通信対戦</h2><div class="stt"><i class="cbspin"></i>サーバーにつないでいるよ…</div>';
    } else {
      const off = netOk === false, dis = off ? ' disabled' : '', gmOn = netGm();
      h += '<h2 class="gold">🌐 通信対戦</h2><p>ネットでつながって対戦するよ（離れていてもOK）</p>'
        
        + `<div class="cbstk"><div class="blk ntb"><img src="tk_coin.webp" alt="${CT_NAME}"><div><b>すぐ対戦で勝つともらえる！</b><small>${CT_NAME}の×2か×5を1〜3枚。コンピュータとの対戦・決戦調査で使えるよ</small><button type="button" class="cbb dk sm" data-cb="ntodds">もらえる確率</button></div></div>`
        
        + `<div class="blk"><b>決戦宝石</b><small>ありにすると、${GEM_NOTE}。同じ決まりを選んだ人と対戦するよ</small>`
        + `<div class="cbseg" role="group" aria-label="決戦宝石"><button type="button" class="${gmOn ? '' : 'on'}" data-cb="ngon" data-v="0" aria-pressed="${!gmOn}">なし</button><button type="button" class="${gmOn ? 'on' : ''}" data-cb="ngon" data-v="1" aria-pressed="${gmOn}">あり</button></div>`
        + (gmOn ? `<div class="gl5" aria-hidden="true">${R.GEMS.map(g => `<img src="${gemPic(g)}" alt="">`).join('')}</div>` : '') + '</div></div>'
        + (off ? '<p class="nmsg">今は通信対戦を使えないよ（準備中）</p>' : '')
        + (n.msg ? `<p class="nmsg">${esc(n.msg)}</p>` : '')
        + `<button type="button" class="cbb" data-cb="netq"${dis}>すぐ対戦<small>決戦宝石${gmOn ? 'あり' : 'なし'}の人と・勝つとチケット</small></button>`
        + `<div class="row"><button type="button" class="cbb dk" data-cb="netrc"${dis}>番号を作る<small>友達と対戦</small></button><button type="button" class="cbb dk" data-cb="netrj"${off ? ' disabled' : ''}>番号で入る<small>友達と対戦</small></button></div>`
        + `<p class="cbtlh">⏱ カードをセットするまでは${Math.round(SET_LIMIT / 1000)}秒（過ぎたら自動で1枚）</p>`
        + '<p class="hint">コインは使わないよ。途中でやめると負け。<br>つながりが切れて60秒戻らないと負け・2人とも切れたら数えないよ。相手の名前は出ないよ</p>';
    }
    el.innerHTML = h;
  }
  
  async function netQuick() {
    const n = net; if (!n || n.step !== 'pick') return;
    n.gm = netGm(); n.msg = ''; n.gen += 1; let g = n.gen;
    if (n.gm) {      
      n.step = 'go'; paintNet();
      const okv = await netGqCheck();
      if (net !== n || n.gen !== g) return;
      if (!okv) { n.step = 'pick'; n.msg = '今は決戦宝石ありのすぐ対戦を使えないよ（準備中）。決戦宝石なしか、「番号を作る」で遊んでね'; return paintNet(); }
      n.gen += 1; g = n.gen;
    }
    n.step = 'q'; n.t0 = Date.now(); n.fails = 0; paintNet();
    const tick = async () => {
      if (net !== n || n.gen !== g) return;
      const r = await netCall({ op: 'q', e: NET_E0, gm: !!n.gm });
      if (net !== n || n.gen !== g) return;
      if (r && r.ok && r.mid) return netStart(r.mid, true, false, true);
      if (!r || !r.ok) { n.fails += 1; if (n.fails >= 4) { n.step = 'pick'; n.msg = netWhy(r); return paintNet(); } }
      if (Date.now() - n.t0 > NET_Q_MS) { netCall({ op: 'qx', e: NET_E0, gm: !!n.gm }); n.step = 'pick'; n.msg = `今は決戦宝石${n.gm ? 'あり' : 'なし'}で探している人がいないみたい。少し経ってから試してね`; return paintNet(); }
      paintNet(); n.tm = setTimeout(tick, NET_EVERY);
    };
    tick();
  }
  const NET_EVERY = 2000, NET_Q_MS = 120000, NET_R_MS = 600000;
  const netWhy = r => (r && (r.why === 'none' || r.why === 'nobattle') ? '今は通信対戦を使えないよ（準備中）' : 'サーバーにつながらなかったよ（通信を確かめてね）');
  
  async function netRoom() {
    const n = net; if (!n) return;
    n.gm = netGm(); n.step = 'go'; n.msg = ''; n.gen += 1; const g = n.gen; paintNet();
    const r = await netCall({ op: 'rc', e: NET_E0, gm: !!n.gm });      
    if (net !== n || n.gen !== g) { if (r && r.ok && r.code) netCall({ op: 'rx', code: r.code }); return; }
    if (!r || !r.ok || !r.code) { n.step = 'pick'; n.msg = netWhy(r); return paintNet(); }
    n.code = r.code; n.step = 'rc'; n.t0 = Date.now(); n.fails = 0; paintNet();
    const tick = async () => {
      if (net !== n || n.gen !== g) return;
      const w = await netCall({ op: 'rw', code: n.code });
      if (net !== n || n.gen !== g) return;
      if (w && w.ok && w.mid) return netStart(w.mid, true);
      if (w && w.why === 'gone') { n.step = 'pick'; n.msg = '番号が使えなくなったよ。もう一度作ってね'; return paintNet(); }
      if (!w || !w.ok) { n.fails += 1; if (n.fails >= 4) { n.step = 'pick'; n.msg = netWhy(w); return paintNet(); } }
      if (Date.now() - n.t0 > NET_R_MS) { netCall({ op: 'rx', code: n.code }); n.step = 'pick'; n.msg = '10分たったので番号をしまったよ'; return paintNet(); }
      n.tm = setTimeout(tick, NET_EVERY);
    };
    n.tm = setTimeout(tick, NET_EVERY);
  }
  function netKey(k) {
    const n = net; if (!n || n.step !== 'rj') return;
    if (k === 'del') n.code = n.code.slice(0, -1);
    else if (k === 'go') { if (n.code.length === 6) netJoin(); return; }
    else if (n.code.length < 6 && /^[0-9]$/.test(k)) n.code += k;
    n.msg = ''; se('tap', 0.6); paintNet();
  }
  async function netJoin() {
    const n = net; if (!n) return;
    const code = n.code, gm = netGm(); n.step = 'go'; n.gen += 1; const g = n.gen; paintNet();
    const r = await netCall({ op: 'rj', code, gm });      
    if (net !== n || n.gen !== g) return;
    
    const other = r && r.ok && r.mid && typeof r.gm === 'boolean' && r.gm !== gm;
    if (other) netCall({ op: 'x', mid: r.mid });
    if (r && r.ok && r.mid && !other) return netStart(r.mid, false);      
    const rg = r && (r.why === 'gm' ? !!r.gm : other ? r.gm : null);
    n.step = 'rj'; n.msg = rg != null ? `この番号の部屋は決戦宝石${rg ? 'あり' : 'なし'}だよ。「← 戻る」で決戦宝石を「${rg ? 'あり' : 'なし'}」にしてから入ってね`
      : r && (r.why === 'none' || r.why === 'code') ? 'その番号の部屋が見つからないよ（番号を確かめてね）' : r && r.why === 'self' ? '自分の番号には入れないよ' : netWhy(r);
    paintNet();
  }
  
  function netStart(mid, auto, back, quick) {
    netStop(true); net = null;
    if (!back) { st.netp = { mid, q: quick ? 1 : 0, g: 0, paid: 0, at: Date.now() }; save(); }
    const link = CBNet.serverLink(netCall, mid, { every: CBApp._netEvery || 1000, lost: CBApp._netLost || 30000 });      
    const m = CBNet.guest(link, { b: st.back, f: Object.assign({}, st.face) }, { net: true });
    m.auto = !!auto; m.back = !!back; m.link = link;
    se('join'); startMatch(m);
    m.onFin = f => netFin(f);
    link.onGone = sec => netGone(sec);
    link.onDone = () => { if (match === m && !fin) netEnd('done'); };      
  }
  
  function netGone(sec) {
    const w = $('.cbopp .cbwho b'); if (!w || !match || match.kind !== 'net') return;
    const t = sec >= 6 && !fin && !ended ? `相手（待っているよ… あと${Math.max(0, 60 - sec)}秒）` : '相手';
    if (w.textContent !== t) w.textContent = t;
  }
  
  async function netFin(f) {
    if (!match || match.kind !== 'net' || fin) return;
    const m = match; fin = true; ended = true; TL.my = TL.op = null; tlPaint();
    try { if (m.link) m.link.close(); } catch (e) {   }      
    const x = f.res === 'void' ? null : await settle(f.res);
    st.netp = null; if (st.ms.live) st.ms.live = '';      
    save();
    queue = [];      
    for (let i = 0; i < 80 && pumping && match === m; i++) await new Promise(ok => setTimeout(ok, 50));      
    if (match !== m) return;
    se(f.res === 'win' ? 'fanfare' : f.res === 'lose' ? 'over' : 'even');
    const W = f.why;
    const head = f.res === 'win' ? 'あなたの勝ち！' : f.res === 'lose' ? 'あなたの負け…' : '対戦はなしになったよ';
    const why = f.res === 'void' ? (W === 'bye' ? '相手が序盤でやめたので、この対戦は数えないよ' : W === 'gone' ? '相手のつながりが序盤で切れたので、この対戦は数えないよ' : W === 'slow' ? '相手が序盤でカードを出さなかったので、この対戦は数えないよ' : '2人ともつながりが切れたよ')      
      : f.res === 'win' ? (W === 'bye' ? '相手が途中でやめたよ' : W === 'gone' ? '相手のつながりが60秒戻らなかったよ' : '相手が長い間カードを出さなかったよ')
      : (W === 'gone' ? 'つながりが60秒切れていたよ' : W === 'slow' ? '長い間カードを出さなかったよ' : '途中で対戦をやめたよ');
    const gift = x && x.nt ? ntHtml(x.nt) : x && x.ntNo ? NT_NO : '';      
    modal(`<h3 class="gold">${head}</h3><p>${esc(why)}</p>${gift ? `<div class="gift">${gift}</div>` : ''}<div class="col"><button type="button" class="cbb" data-cb="netagain">🌐 通信対戦へ</button><button type="button" class="cbb dk" data-cb="menu">メニューへ</button></div>`);
    if (gift) se('magic', 0.7);
  }
  
  
  async function netApply(p, res) {
    let nt = null;
    if (res !== 'void') { const keep = match; match = { kind: 'net' }; try { nt = (await settle(res)).nt; } finally { match = keep; } }
    st.netp = null; if (st.ms.live) st.ms.live = ''; save();
    return { nt: nt };
  }
  
  const ntHtml = nt => `<div class="cbntk${nt.x === 5 ? ' x5' : ''}" role="status" aria-label="${CT_NAME} ×${nt.x}を${nt.n}枚もらったよ"><span class="pic"><img src="tk_coin.webp" alt=""><i>×${nt.x}</i></span><span class="tx"><b>${CT_NAME}</b><em>×${nt.x} を ${nt.n}枚 GET！</em></span></div>`;
  const NT_NO = '<div class="cbcl">番号で友達と対戦のときは、チケットはもらえないよ</div>';      
  
  function ntOdds() {
    const rows = NT.slice().reverse().map(([d, x, n]) => { const w = d ? NT_N / d : NT.reduce((a, q) => a - (q[0] ? NT_N / q[0] : 0), NT_N); return `<tr><th>×${x}のチケット ${n}枚</th><td>${d ? `1/${d}` : '通常'}<small>${(Math.round(w / NT_N * 10000) / 100).toFixed(2).replace(/\.?0+$/, '')}%</small></td></tr>`; }).join('');
    modal(`<h3 class="gold">もらえる確率</h3><p>通信対戦の「すぐ対戦」で勝つたびに、<br>${CT_NAME}がどれか1つもらえるよ</p><table class="pkod"><tbody>${rows}</tbody></table><p class="cbneed pk">番号で友達と対戦・友達バトル・負け・同点のときはもらえないよ</p>${testOn() && window.CBTest.netHtml ? window.CBTest.netHtml() : ''}<div class="col"><button type="button" class="cbb dk" data-cb="modx">閉じる</button></div>`, 'cbdzm cbodm');
  }
  
  const netApi = {
    win: i => {
      const nt = NT[i] ? { x: NT[i][1], n: NT[i][2], d: NT[i][0] } : ntDraw(); let k = ''; while (k.length < 16) k += randInt(36).toString(36);
      st.ctq.push({ id: 'cbnet-TEST' + k + '-1', x: nt.x, n: nt.n }); save(); ctFlush(); se('fanfare', 0.8);
      const T = window.TengelCTix; modal(`<h3 class="gold">あなたの勝ち！</h3><p>🧪 すぐ対戦で勝ったことにしたよ<br>（持っている枚数：×5 ${T.count(5)}枚・×2 ${T.count(2)}枚）</p><div class="gift">${ntHtml(nt)}</div><div class="col"><button type="button" class="cbb" data-cb="ntodds">もらえる確率へ</button><button type="button" class="cbb dk" data-cb="modx">閉じる</button></div>`);
    }
  };
  const NET_RES = ['win', 'lose', 'draw', 'void'];
  const netTold = (res, a, pre) => {      
    if (screen === 'menu' || screen === 'net' || (screen === 'game' && !match)) showMenu();
    const nt = a.nt;
    toast((pre || '前の通信対戦は ') + (res === 'win' ? 'あなたの勝ち！' : res === 'lose' ? 'あなたの負け…' : `${res === 'draw' ? '同点' : 'なし'}になったよ`)
      + (nt ? `\n🎫 ${CT_NAME}\n×${nt.x}を${nt.n}枚もらったよ！` : ''), 3.4 + (nt ? 1 : 0));
  };
  
  
  let netRec = false;
  async function netRecover(auto) {
    const p = st && st.netp; if (!p || !p.mid || match || netRec) return false;
    if (!p.paid) { st.netp = null; save(); return false; }      
    netRec = true; let r = null;
    try { r = await netCall({ op: 'r', mid: p.mid }); } finally { netRec = false; }
    if (!st.netp || st.netp.mid !== p.mid || match) return false;
    if (!r || !r.ok) {
      if (r && r.why === 'none') { const a = await netApply(p, 'void'); netTold('void', a, '前の通信対戦は見つからなかったので、'); return true; }
      if (auto) netLost('サーバーにつながらなかったよ（通信を確かめてね）。');
      return false;
    }
    const x = Array.isArray(r.rs) ? r.rs[p.g - 1] : null, res = Array.isArray(x) && NET_RES.indexOf(x[0]) >= 0 ? x[0] : '';
    if (res || r.done || r.gs !== 'play') { const rr = res || 'void', a = await netApply(p, rr); netTold(rr, a); return true; }      
    if (auto) { netStart(p.mid, true, true); return true; }
    if (screen !== 'menu' || modOn()) return false;      
    modal('<h3 class="gold">通信対戦の途中だよ</h3><p>前の対戦がまだ続いているよ。<br>60秒以内に戻れば続けられるよ（戻らないと負け）</p>'
      + '<div class="rowb"><button type="button" class="cbb dk" data-cb="netquit">やめる（負け）</button><button type="button" class="cbb" data-cb="netback">対戦に戻る</button></div>');
    return true;
  }
  
  async function netQuit() {
    const p = st && st.netp; closeMod(); if (!p || match || netRec) return;
    netRec = true; let r = null;
    try { await netCall({ op: 'x', mid: p.mid }); r = await netCall({ op: 'r', mid: p.mid }); } finally { netRec = false; }
    if (!st.netp || st.netp.mid !== p.mid || match) return;
    const x = r && r.ok && Array.isArray(r.rs) ? r.rs[p.g - 1] : null, res = Array.isArray(x) && NET_RES.indexOf(x[0]) >= 0 ? x[0] : 'lose';
    const a = await netApply(p, res);
    netTold(res, a, '通信対戦は ');
  }
  
  function netLost(note) {
    modal(`<h3 class="gold">つながりが切れたよ</h3><p>${esc(note || 'サーバーにつながらなくなったよ（通信を確かめてね）。')}<br>60秒以内に戻れば続けられるよ（戻らないと負け）</p>`
      + '<div class="rowb"><button type="button" class="cbb dk" data-cb="menu">メニューへ</button><button type="button" class="cbb" data-cb="netback">もう一度つなぐ</button></div>');
  }
  
  function netEnd(s) {
    const p = st.netp, paid = !!(p && p.paid), m0 = match;
    if (st.ms.live) st.ms.live = '';
    if (p && !paid) st.netp = null;
    save(); match = null; queue = [];
    try { if (m0 && m0.link) m0.link.close(); } catch (e) {   }
    if (paid && s === 'done') { closeMod(); netRecover(false); return; }      
    if (paid && s !== 'ver') return netLost('');
    const why = s === 'ver' ? 'アプリの版が違うので対戦できないよ。<br>新しい版にしてね' : s === 'bye' || s === 'done' ? '相手がいなくなったよ。<br>（配る前なので勝ち負けに数えないよ）' : s === 'bad' ? '正しくない知らせが届いたので、<br>対戦を終わったよ' : 'サーバーにつながらなくなったよ。<br>（通信を確かめてね）';
    modal(`<h3 class="gold">${s === 'ver' ? '対戦できないよ' : '対戦はここまで'}</h3><p>${why}</p><div class="col"><button type="button" class="cbb" data-cb="netagain">🌐 通信対戦へ</button><button type="button" class="cbb dk" data-cb="menu">メニューへ</button></div>`);
  }
  
  let match = null, V = null, queue = [], pumping = false, mode = { k: 'idle' }, busy = false, lock = false, ended = false, gameNo = 0, dealHold = false;      
  
  let fin = false, ends = [];
  
  
  let gone = '';
  function onEv(u) {
    if (qRun && u && u.view && u.view.my && u.view.my.gem) qRun.gu = u.view.my.gem.used.slice();      
    (u && u.ev || []).forEach(x => {
      if (!x) return;
      if (x.e === 'deal') { fin = false; if (match && match.link) match.link.slow = false; }
      else if (x.e === 'end' && !fin) { fin = true; ends.push(settle(x.res)); if (match && match.link) match.link.slow = true; }      
    });
  }
  const WHO = () => (match && match.kind === 'cpu' ? (qRun ? QUEST[qRun.lv - 1].s : 'コンピュータ') : match && match.kind === 'net' ? '相手' : '友達');      
  
  
  function ctAsk() {
    const T = window.TengelCTix; if (!T || !(T.total() > 0)) return false;
    const n5 = T.count(5), n2 = T.count(2), bt = (x, n) => `<button type="button" class="cbb ctb" data-cb="ctgo" data-x="${x}"${n > 0 ? '' : ' disabled'}><b>×${x}</b>を使う<small>残り${n}枚</small></button>`;
    modal(`<h3 class="gold">バトルコイン増幅チケット</h3><div class="ctpic"><img src="tk_coin.webp" alt="バトルコイン増幅チケット"></div>`
      + `<p>この対戦で勝つと、もらえるバトルコイン（連勝ボーナスも）が<b>×5</b>か<b>×2</b>になるよ。<br>使うとチケットは1枚減るよ（負け・同点のときは増幅なし）</p>`
      + `<div class="rowb">${bt(5, n5)}${bt(2, n2)}</div><div class="col"><button type="button" class="cbb dk" data-cb="ctgo" data-x="0">使わないで対戦</button></div>`, 'cbct');
    return true;
  }
  
  
  
  
  
  function ctAskQ(lv, retry) {
    const T = window.TengelCTix, q = QUEST[lv - 1];
    if (!T || !(T.total() > 0) || !q || lv > qOpen() || lv <= st.q.clr || qtNow().n < 1) return false;
    const cb = retry ? 'ctr' : 'ctq';
    const n5 = T.count(5), n2 = T.count(2), bt = (x, n) => `<button type="button" class="cbb ctb" data-cb="${cb}" data-x="${x}" data-lv="${lv}"${n > 0 ? '' : ' disabled'}><b>×${x}</b>を使う<small>残り${n}枚</small></button>`;
    modal(`<h3 class="gold">バトルコイン増幅チケット</h3><div class="ctpic"><img src="tk_coin.webp" alt="バトルコイン増幅チケット"></div>`
      + `<p>${retry ? 'この挑戦' : 'この調査'}で${esc(q.n)}を討伐すると、討伐のバトルコイン（${q.c}枚）が<b>×5</b>か<b>×2</b>になるよ。<br>使うとチケットは1枚減るよ（負けたときは増幅なし）</p>`
      + `<div class="rowb">${bt(5, n5)}${bt(2, n2)}</div><div class="col"><button type="button" class="cbb dk" data-cb="${cb}" data-x="0" data-lv="${lv}">使わないで${retry ? '挑戦' : '調査'}</button>`
      + (retry ? '<button type="button" class="cbb dk" data-cb="qmapgo">マップへ</button>' : '') + '</div>', 'cbct');
    return true;
  }
  
  const ctUse = x => ((x === 5 || x === 2) && window.TengelCTix && window.TengelCTix.count(x) > 0 && window.TengelCTix.use(x) ? x : 0);
  function startMatch(m) {
    GEN += 1; match = m; V = null; queue = []; pumping = false; mode = { k: 'idle' }; busy = false; lock = false; ended = false; dealHold = false; fin = false; ends = []; gone = '';
    FL.clear();      
    tlStart();       
    m.onUpdate = u => { if (match === m) onEv(u); queue.push(u); pump(); };
    m.onState = s => onNet(s);
    show('game'); closeMod();
    scr.game.classList.toggle('qm', !!qRun);           
    if (qRun) qHP(QUEST[qRun.lv - 1].w - qRun.won, false);
    $('.cbopp .cbwho b').textContent = WHO();
    paintEmpty(); layout();
    m.start();
    if (m.kind === 'guest') say('相手を待っているよ…');
    else if (m.kind === 'net') say('サーバーにつないでいるよ…');
    else if (m.kind === 'host') say(m.gm && m.gm.on ? `${WHO()}が参加するか選んでいるよ…` : '相手を待っているよ…');      
  }
  
  function joinAsk() {
    const m = match; if (!m || (m.kind !== 'guest' && m.kind !== 'net') || !m.stake) return;
    const gm = m.gm && m.gm.on ? m.gm : null;
    if (!gm) { m.join(); if (m.kind === 'net') say(m.back ? '対戦に戻っているよ…' : '相手を待っているよ…'); return; }
    if (m.kind === 'net' && (m.back || m.auto)) { m.join(); say(m.back ? '対戦に戻っているよ…' : '相手を待っているよ…'); return; }      
    modal(`<h3 class="gold">この部屋の決まり</h3><div class="cbjg"><b>決戦宝石あり</b><small>2人とも5つの宝石を使えるよ（1試合で1つ 1回ずつ・お互いに見える）</small><div class="gl5" aria-hidden="true">${R.GEMS.map(g => `<img src="${gemPic(g)}" alt="">`).join('')}</div></div>`
      + '<div class="rowb"><button type="button" class="cbb dk" data-cb="joinno">やめる</button><button type="button" class="cbb" data-cb="joinyes">参加する</button></div>', 'cbjoin');
  }
  function onNet(s) {
    if (!match) return;
    if (s === 'again') { if (ended) { const e = $('.cbend .gift2'); if (e) e.textContent = WHO() + 'が「もう 1回」を押したよ'; } return; }
    if (s === 'ready') { opPre(); return; }            
    if (s === 'joined') return;
    if (s === 'stake') return joinAsk();
    if ((s === 'bye' || s === 'lost') && fin && match.kind !== 'cpu' && !qRun) {      
      gone = s === 'bye' ? WHO() + 'が部屋を出たよ' : 'つながりが切れたよ';
      if (ended) goneNote();
      return;
    }
    if (match.kind === 'net') return netEnd(s);      
    const playing = !ended && !fin && !!V;      
    const why = s === 'bye' ? WHO() + 'が部屋を出たよ' : s === 'ver' ? 'アプリの版が違うので対戦できないよ。\n2人とも新しい版にしてね' : s === 'bad' ? '相手から正しくない知らせが届いたので、\n対戦を終わったよ' : 'つながりが切れたよ。\n2人が同じ Wi‑Fiにつないでいると切れにくいよ';      
    if (st.ms.live) { st.ms.live = ''; save(); }      
    match = null; queue = [];
    modal(`<h3 class="gold">${s === 'ver' ? '対戦できないよ' : '対戦はここまで'}</h3><p>${esc(why).replace(/\n/g, '<br>')}${playing ? '<br>（この対戦は勝ち負けに数えないよ）' : ''}</p><div class="col"><button type="button" class="cbb" data-cb="menu">メニューへ</button></div>`);
  }
  function opPre() { [null, 'k', 'm', '1', '2', '3', '4', '5', '6', '7'].forEach(k => [false, true].forEach(big => { const im = new Image(); im.src = pic(k, big, 'op'); })); }
  async function pump() {
    if (pumping) return; pumping = true;
    const g = GEN;                                     
    try {
      while (queue.length && match && g === GEN) {
        const u = queue.shift();
        await play(u.ev, u.view);
        if (g !== GEN) return;                         
        dealHold = false;
        if (!match) break;
        V = u.view; lock = false; keepMode(); render();
      }
    } finally { if (g === GEN) pumping = false; }
    if (g === GEN && match && !queue.length) match.idle();
  }
  
  
  
  
  
  const EFFQ = { x7: '7', x3: '3', u5: '5', u4: '4' };      
  const EFFTXT = { 6: '6を2枚見せて、相手の手札を1枚見られるよ', 5: '5と手札1枚を捨てて、山札から1枚セットできるよ', 7: '7を3枚山札に戻して、新しく3枚引けるよ',
    3: '3を3枚見せて、その1枚と相手の手札の1枚（見えているカードも選べる）を交換できるよ', 4: '4を見せて、相手にカードを交換させるよ' };
  const EFFBAR = { 3: '3を3枚見せて、手札を1枚交換できるよ' };
  const effQ = q => `${q}の効果を使う？`;      
  const effBtn = q => `${q}の効果を使う`;
  const effK = q => q;      
  
  const SIX = { head: 'ターンの始め！', q: '6の効果を使う？', text: '6を2枚見せて、相手の手札を1枚見られるよ（セットの前：見てからセットするカードを選べる）', bar: '6を2枚見せて、相手の手札を1枚見られるよ', btn: '6の効果を使う' };
  
  const X7 = { head: '7が4枚！', q: '7を4枚見せて逆転する？', text: 'セットの前に使えるよ（セットはいらない）。4枚見せて1枚捨てると、この対戦が終わるまで数字の強さが逆になるよ', ord: '7＞6＞5＞4＞3＞2＞1', btn: '4枚見せて逆転', bar: '7を4枚見せて逆転' };      
  
  const PRE = [{ c: 'x7r', yes: 'x7yes', no: 'x7no' }, { c: 'x7', yes: 'p7yes', no: 'p7no' }, { c: 'x3', yes: 'p3yes', no: 'p3no' }];
  
  const toName = o => (NAMES[o] ? NAMES[o] + 'に' : o + 'に');
  const REVTXT = (k, o) => `手札の${k}を2枚見せて、1枚捨てると、${toName(o)}勝てるよ`;
  const REVBAR = (k, o) => `手札の${k}を1枚捨てて、${toName(o)}勝てるよ`;
  
  const effSend = use => send({ t: 'eff', use: use });
  const effNow = v => !!(v && v.can.eff && mode.k === 'eff' && mode.n === v.can.eff.n);      
  
  function keepMode() {
    const v = V, has = u => v.my.hand.some(c => c.u === u);
    if (mode.k === 'eff') { if (!effNow(v)) mode = { k: 'idle' }; }      
    else if (mode.k === 'dropm') { if (v.pend && v.pend.mine && v.pend.type === 'm') mode.sel = mode.sel.filter(has); else mode = { k: 'idle' }; }
    else if (mode.k === 'u5') { if (!(v.pend && v.pend.mine && v.pend.type === 'u5')) mode = { k: 'idle' }; }
    else mode = { k: 'idle' };
  }
  const sortHand = h => { const rv = !!(V && V.rv); return h.slice().sort((a, b) => power(a.k, rv) - power(b.k, rv) || a.u - b.u); };      
  const cardBtn = (c, cls, extra, side) => `<button type="button" class="cbc ${cls || ''}${c.tok && c.k ? ' tok' : ''}" data-u="${c.u}" data-ck="${c.k ? esc(c.k) : ''}"${c.tok && c.k ? ` data-tok="${c.tok}"` : ''}${extra || ''} aria-label="${c.k ? esc(nameOf(picK(c))) + (c.tok > 1 ? `（${c.tok}頭分）` : '') + 'のカード' : '伏せたカード'}"><img src="${pic(picK(c), false, side)}" alt="" draggable="false">${c.seen ? '<i class="eye" aria-hidden="true"></i>' : ''}</button>`;      
  function pips(n, turns) { let h = ''; for (let i = 0; i < turns; i++) h += `<i class="${i < n ? 'on' : ''}"></i>`; return h; }
  const turnsOf = () => (V && V.turns) || R.TURNS;      
  function deckImg() { const im = $('.cbdeck img'), f = deckPic(); if (im && im.getAttribute('src') !== f) im.setAttribute('src', f); }      
  function paintEmpty() {
    $('.cbturn').innerHTML = ''; $('.cbohand').innerHTML = ''; $('.cbhand').innerHTML = ''; $('.cbact').innerHTML = ''; say('');
    deckImg(); boardImg(); $('.cbslot.op').innerHTML = ''; $('.cbslot.my').innerHTML = ''; $('.cbdeck .cbn').textContent = ''; $('.cbdis .cbn').textContent = '';
    ov.querySelectorAll('.cbpips').forEach(e => { e.innerHTML = pips(0, turnsOf()); });
    $('.cbglow').classList.remove('on');
    const g = $('.cbgem'), o = $('.cbopp .ogem'); if (g) g.hidden = true; if (o) o.hidden = true;      
  }
  function layout() {
    if (screen !== 'game') return;
    const hd = $('.cbhand'), n = Math.max(1, hd.children.length), r = hd.getBoundingClientRect();
    if (r.width > 0) {
      const W = r.width - 12, H = r.height - 30, LAP = 0.4;       
      let w = Math.max(50, Math.min(100, Math.floor(H * 2 / 3)));
      let lap = n > 1 ? Math.max(0, (n * w - W) / (n - 1)) : 0;
      if (lap > w * LAP) { w = Math.floor(W / (n - (n - 1) * LAP)); lap = w * LAP; }
      hd.style.setProperty('--cw', w + 'px'); hd.style.setProperty('--ov', (lap > 0 ? -lap : Math.min(6, (W - n * w) / Math.max(1, n - 1))).toFixed(1) + 'px');
    }
    const oh = $('.cbohand'), q = oh.getBoundingClientRect();
    if (q.height > 0) oh.style.setProperty('--ow', Math.max(30, Math.min(58, Math.floor((q.height - 4) * 2 / 3))) + 'px');
  }
  
  
  function say(t) {
    const m = $('.cbmsg'); if (!m) return;
    m.style.fontSize = ''; m.textContent = t || '';
    if (!t) return;
    let fs = 13.5;
    while (m.scrollHeight > m.clientHeight + 0.5 && fs > 10.5) { fs -= 0.5; m.style.fontSize = fs + 'px'; }
  }
  function statusText(v) {
    if (v.phase === 'end') return '';
    const w = WHO();
    if (v.pend) {
      const me = v.pend.mine;
      if (v.pend.type === 'swap') return me ? `${w}が4の効果を使ったよ！\nセットしたカードと交換する手札を選んでね` : `${w}がカードを交換しているよ…`;
      if (v.pend.type === 'u5' && me) return '交換で5をセットしたよ！5の効果を使う？\n5と手札1枚を捨てて、山札から1枚セットできるよ';      
      if (v.pend.type === 'k') return me ? `${kmN('k', v.pend.tok)}で勝った！効果を使う？\n相手の手札を1枚見られるよ` : `${w}が${kmN('k', v.pend.tok)}の効果を使うか選んでいるよ…`;
      if (v.pend.type === 'm') return me ? `${kmN('m', v.pend.tok)}で勝った！効果を使う？\n手札を2枚捨てて、山札から2枚引けるよ` : `${w}が${kmN('m', v.pend.tok)}の効果を使うか選んでいるよ…`;
      if (v.pend.type === 'rev') return me && v.my.set && v.op.set ? `逆転のチャンス！${v.my.set.k}の効果を使う？\n${REVBAR(v.my.set.k, v.op.set.k)}` : `${w}が逆転勝利を使うか選んでいるよ…`;
    }
    if (v.phase === 'six') return v.can.six ? `${SIX.head}${SIX.q}\n${SIX.bar}` : `${w}が6の効果を使うか選んでいるよ…`;      
    if (v.phase === 'eff') return `${w}が効果を使うか選んでいるよ…`;      
    if (v.can.set && preList(v).length) { const p = preAsk(v) || preList(v)[0]; return (v.op.set ? `${w}はもうセットしたよ。カードを選んでね` : 'セットするカードを選んでね（カードをタップ）') + '\n' + preLine(p.c, preAsk(v) ? v : null); }      
    if (v.can.set && v.can.gem && v.can.gem.length) return (v.op.set ? `${w}はもうセットしたよ。カードを選んでね` : 'セットするカードを選んでね（カードをタップ）') + '\nセットの前なら決戦宝石を使えるよ（下のケース）';      
    if (v.can.set) return v.op.set ? `${w}はもうセットしたよ。セットするカードを選んでね` : 'セットするカードを選んでね（カードをタップ）';
    return `${w}が選んでいるよ…`;
  }
  
  function paintDis(list) {
    const top = list.length ? list[list.length - 1] : null;
    $('.cbdis .pl').innerHTML = top ? `<img src="${pic(top.tok ? tokP(top.k) : top.k, false, top.mine === false ? 'op' : 'my')}" alt="" draggable="false">` : '';      
    $('.cbdis .cbn').textContent = String(list.length);
    $('.cbdis').setAttribute('aria-label', `捨て札を見る（${list.length}枚）`);
  }
  
  
  
  const swapU = { my: null, op: null };
  const swapTurn = mine => !!(V && V.pend && V.pend.type === 'swap' && !!V.pend.mine === !!mine);
  const setTag = (s, mine) => {
    const sw = !s.open && !s.up && (s.sw || (s.u != null && s.u === swapU[mine ? 'my' : 'op']));
    const t = s.open ? '' : s.up ? '4の効果' : sw ? '交換でセット' : swapTurn(mine) ? (mine ? '交換する' : '交換中') : !mine ? '' : s.blind ? '山札から' : '伏せてセット';
    return t ? `<span class="tag">${t}</span>` : '';
  };
  
  const tagTo = (sd, t) => { const e = $('.cbslot.' + sd); if (!e || !e.querySelector('.cbc')) return; let g = e.querySelector('.tag'); if (!g) { g = document.createElement('span'); g.className = 'tag'; e.appendChild(g); } g.textContent = t; };
  
  const MARK = k => (k === 'k' ? '神' : k === 'm' ? '幻' : String(k));
  const mySet = (s, tap) => {
    if (!s) return '';
    if (s.open || s.up || s.blind || !s.k) return cardBtn({ u: s.u, k: s.open || s.up ? s.k : null, tok: s.open || s.up ? s.tok : 0 }, '', tap ? ' data-cb="mset"' : '') + setTag(s, true);
    return `<button type="button" class="cbc dn${s.tok ? ' tok' : ''}" data-u="${s.u}" data-ck=""${tap ? ' data-cb="mset"' : ''} aria-label="あなたが伏せてセットしたカード（${esc(nameOf(picK(s)))}）"><img src="${pic(null)}" alt="" draggable="false"><i class="mk" aria-hidden="true">${esc(MARK(s.k))}</i></button>` + setTag(s, true);
  };
  
  const paintOp = list => { $('.cbohand').innerHTML = list.map(c => cardBtn({ u: c.u, k: c.k, tok: c.tok }, c.k ? 'knw' : '', ' data-cb="ocard"', 'op')).join(''); };
  function render() {
    const v = V; if (!v || screen !== 'game') return;
    if (v.can.eff && !effNow(v)) mode = { k: 'eff', q: EFFQ[v.can.eff.st], n: v.can.eff.n, step: 'ask' };      
    $('.cbturn').innerHTML = v.phase === 'end' ? '結果' : `ターン ${v.turn}<small>／${v.turns}</small>` + (v.rv ? '<small class="rv">強さ逆転中</small>' : '');      
    $('.cbpips[data-p=op]').innerHTML = pips(v.op.wins, v.turns); $('.cbpips[data-p=my]').innerHTML = pips(v.my.wins, v.turns);
    if (qRun) $('.cbopp .qt').textContent = `第${qRun.won + 1}戦・` + (v.phase === 'end' ? '結果' : `ターン ${v.turn}／${v.turns}`);      
    paintOp(v.op.hand);
    deckImg(); $('.cbdeck .cbn').textContent = String(v.deckN); paintDis(v.discard);
    const os = v.op.set, ms = v.my.set;
    $('.cbslot.op').innerHTML = os ? cardBtn({ u: os.u, k: os.k, tok: os.tok }, '', ' data-cb="oset"', 'op') + setTag(os, false) : '';
    $('.cbslot.my').innerHTML = mySet(ms, true);      
    $('.cbglow').classList.toggle('on', v.can.set || !!(v.pend && v.pend.mine && v.pend.type === 'swap'));
    if (modOn() && modEl.classList.contains('cbx3')) { if (v.can.x3 && v.can.x3p.length && mode.k === 'idle') pickModal('x3'); else closeMod(); }      
    const asking = dealHold ? false : askSync();       
    paintHand(); paintAct(asking); paintGem(v);
    say(dealHold ? '' : asking ? '効果を使うか選んでね' : (modeText() || statusText(v)));
    layout(); applyGlow();      
  }
  
  function paintGem(v) {
    const g = $('.cbgem'), o = $('.cbopp .ogem'), my = v && v.my.gem, op = v && v.op.gem;
    if (!g || !o) return;
    g.hidden = !my; o.hidden = !op;
    if (my) $('.gs', g).innerHTML = R.GEMS.map((k, i) => {
      if (my.list.indexOf(k) < 0) return '';
      const used = my.used.indexOf(k) >= 0, can = my.can.indexOf(k) >= 0, s = GEM_SLOT[i];
      return `<button type="button" class="g ${used ? 'used' : can ? 'can' : 'off'}" data-cb="gem" data-g="${k}" style="left:${s[0]}%;top:${s[1]}%;width:${s[2]}%;height:${s[3]}%" aria-label="${GEMS[k].n}（${used ? 'この戦ではもう使った' : can ? '使える' : '今は使えない'}）"><img src="${gemPic(k)}" alt="" draggable="false"></button>`;
    }).join('');
    if (op) { const left = op.list.filter(k => op.used.indexOf(k) < 0); o.setAttribute('aria-label', `${WHO()}の決戦宝石：残り ${left.length}つ（${left.map(k => GEMS[k].n).join('・') || 'なし'}）`); o.setAttribute('role', 'img');
      o.innerHTML = op.list.map(k => `<img class="${op.used.indexOf(k) >= 0 ? 'u' : ''}" src="${gemPic(k)}" alt="" data-g="${k}">`).join(''); }      
  }
  
  function gemAsk(g) {
    const v = V, my = v && v.my.gem; if (!my || !GEMS[g] || my.list.indexOf(g) < 0 || ended) return;
    se('tap', 0.6);
    const why = my.used.indexOf(g) >= 0 ? (qRun ? 'この調査ではもう使ったよ（5つの宝石は1つの調査で1回ずつ）' : 'この試合ではもう使ったよ') : my.now ? '決戦宝石は1ターンに1つまでだよ' : v.phase !== 'set' || !v.can.set ? 'セットする前に使えるよ'
      : v.my.hand.length > R.GEM_HAND ? `手札が${R.GEM_HAND}枚以下のときに使えるよ` : my.can.indexOf(g) < 0 ? '今は使えないよ' : '';
    if (why || mode.k !== 'idle' || busy || lock) { toast(`${GEMS[g].n}\n${why || '今は使えないよ'}`, 2.4); return; }
    modal(`<h3 class="gold">${esc(GEMS[g].n)}</h3><div class="cbgemq"><img class="gm" src="${gemPic(g)}" alt=""><i aria-hidden="true">▶</i><span class="cbc"><img src="${pic(tokP(g), true)}" alt="${esc(GEMS[g].t)}"></span></div>`
      + `<p><b>${esc(GEMS[g].t)}</b>${headOf(R.GEM_W[g])}が手札に1枚来るよ<small>このターンだけ（使わないとターンの終わりに消えるよ）・この宝石は${qRun ? 'この調査で1回（連勝が続く間）' : 'この試合で1回'}</small></p>`
      + `<div class="rowb"><button type="button" class="cbb dk" data-cb="modx">使わない</button><button type="button" class="cbb" data-cb="gemgo" data-g="${g}">使う</button></div>`, 'cbgemm');
  }
  function modeText() {
    if (mode.k === 'eff') return mode.step === 'drop5' ? '5と一緒に捨てるカードを選んでね（カードをタップ）' : `効果タイム！${effQ(mode.q)}\n${effBar(mode.q)}`;
    if (mode.k === 'dropm') return `捨てるカードを2枚選んでね（${mode.sel.length}／2）`;
    if (mode.k === 'u5') return '5と一緒に捨てるカードを選んでね（カードをタップ）';      
    return '';
  }
  
  function paintHand(fresh, list) {
    const hd = $('.cbhand');
    hd.innerHTML = sortHand(list || V.my.hand).map(c => cardBtn(c, (mode.k === 'dropm' && mode.sel.indexOf(c.u) >= 0 ? 'sel ' : '') + (fresh && fresh.indexOf(c.u) >= 0 ? 'new' : ''), ' data-cb="card"')).join('');
    applyGlow();
  }
  
  
  
  
  
  
  
  
  
  
  const FL = new Map(), FL_MS = 1600;
  function glowPlan(v) {
    const P = { myT: new Set(), myS: new Set(), opT: new Set(), opS: new Set(), slot: { my: false, op: false } };
    if (!v || ended || v.phase === 'end' || screen !== 'game') return P;
    const hand = v.my.hand, pt = v.pend ? v.pend.type : '', mine = !!(v.pend && v.pend.mine);
    const all = s => hand.forEach(c => s.add(c.u)), kind = k => hand.forEach(c => { if (c.k === k) P.myS.add(c.u); });      
    const opNew = () => v.op.hand.forEach(c => { if (!c.k) P.opS.add(c.u); });      
    if (mode.k === 'eff') { P.slot.my = true; if (mode.step === 'drop5') all(P.myT); return P; }      
    if (mode.k === 'u5') { P.slot.my = true; all(P.myT); return P; }
    if (mode.k === 'dropm') { hand.forEach(c => { if (mode.sel.indexOf(c.u) < 0) P.myT.add(c.u); }); return P; }
    if (pt === 'swap') { P.slot.my = P.slot.op = true; if (mine) all(P.myT); return P; }      
    if (mine && pt === 'u5') { P.slot.my = true; return P; }
    if (mine && pt === 'rev' && v.my.set) { P.slot.my = true; kind(v.my.set.k); return P; }
    if (mine && pt === 'k') { opNew(); return P; }
    if (mine && pt === 'm') { all(P.myS); return P; }
    if (mode.k !== 'idle') return P;
    if (v.can.six) { kind('6'); opNew(); return P; }
    if (v.can.set) {
      const L = preList(v).map(p => p.c);
      if (L.indexOf('x7') >= 0 || L.indexOf('x7r') >= 0) kind('7');
      if (L.indexOf('x3') >= 0) { kind('3'); (v.can.x3p || []).forEach(u => P.opS.add(u)); }
    }
    return P;
  }
  function applyGlow() {
    if (!ov) return;
    const P = glowPlan(V), now = performance.now();
    const mark = (el, key, tg, src) => {
      el.classList.toggle('tg', !!tg); el.classList.toggle('src', !tg && !!src);
      const t = FL.get(key);
      if (t != null && now - t < FL_MS) {      
        if (el.dataset.flt !== String(t)) { el.classList.remove('fl'); void el.offsetWidth; el.style.setProperty('--fld', Math.round(t - now) + 'ms'); el.classList.add('fl'); el.dataset.flt = String(t); }
      } else { if (t != null) FL.delete(key); if (el.classList.contains('fl')) { el.classList.remove('fl'); el.style.removeProperty('--fld'); delete el.dataset.flt; } }
    };
    const hd = $('.cbhand'), oh = $('.cbohand');
    if (hd) hd.querySelectorAll('.cbc').forEach(el => { const u = +el.dataset.u; mark(el, 'my:' + u, P.myT.has(u), P.myS.has(u)); });
    if (oh) oh.querySelectorAll('.cbc').forEach(el => { const u = +el.dataset.u; mark(el, 'op:' + u, P.opT.has(u), P.opS.has(u)); });
    ['my', 'op'].forEach(sd => { const el = $('.cbslot.' + sd + ' .cbc'); if (el) mark(el, 'slot:' + sd, false, P.slot[sd]); });
  }
  
  function flash(...keys) {
    const t = performance.now();
    keys.forEach(k => { if (k) FL.set(k, t); });
    applyGlow(); later(applyGlow, FL_MS + 60);
  }
  
  
  
  
  
  
  
  
  
  
  
  const SET_LIMIT = 10000, TL_LOW = 3000;
  const TL = { my: null, op: null, t: 0, iv: 0, auto: [] };      
  const tlMax = () => (typeof CBApp._limit === 'number' ? CBApp._limit : SET_LIMIT);
  const tlRoom = () => !!(match && match.kind !== 'cpu' && !qRun && tlMax() > 0);
  function tlStart() { clearInterval(TL.iv); TL.my = TL.op = null; TL.auto = []; TL.t = performance.now(); TL.iv = tlRoom() ? setInterval(tlTick, 100) : 0; tlPaint(); }
  const tlSwap = v => !!(v.pend && v.pend.mine && v.pend.type === 'swap');      
  const tlOpSwap = v => !!(v.pend && !v.pend.mine && v.pend.type === 'swap');
  const tlSetAuto = v => !!(v.my.set && TL.auto.some(a => a.g === gameNo && a.t === v.turn && a.u === v.my.set.u));      
  const tlWasAuto = (t, k) => TL.auto.some(a => a.g === gameNo && a.t === t && k.indexOf(a.k) >= 0);      
  function tlTick() {
    if (!tlRoom()) { clearInterval(TL.iv); TL.iv = 0; TL.my = TL.op = null; tlPaint(); return; }
    const now = performance.now(), dt = Math.max(0, now - TL.t), v = V; TL.t = now;
    if (!v || ended || v.phase === 'end') { TL.my = TL.op = null; tlPaint(); return; }
    const run = !busy && !lock && !pumping && !queue.length && !dealHold, key = gameNo + ':' + v.turn, max = tlMax();
    const mk = v.can.set ? key : tlSwap(v) ? key + ':swap' : '', ok = (v.phase === 'set' && !v.op.set) ? key : tlOpSwap(v) ? key + ':swap' : '';
    if (mk) { if (!TL.my || TL.my.key !== mk) TL.my = { key: mk, left: max }; if (run) TL.my.left -= dt; }
    else TL.my = null;
    if (ok) { if (!TL.op || TL.op.key !== ok) TL.op = { key: ok, left: max }; if (run) TL.op.left -= dt; }
    else TL.op = null;
    tlPaint();
    if (TL.my && TL.my.left <= 0 && run && (TL.my.tries || 0) < 2) tlAuto();      
    else if (run && TL.auto.length) tlAutoNo(v);
  }
  function tlPaint() {
    if (!ov) return;
    const max = Math.max(1, tlMax());
    
    let mm = modEl ? modEl.querySelector('.cbtl[data-p=mym]') : null;
    if (TL.my && modEl && modOn()) { if (!mm) { mm = document.createElement('span'); mm.className = 'cbtl mt'; mm.dataset.p = 'mym'; mm.innerHTML = '<i></i><span class="n"></span>'; modEl.prepend(mm); } }
    else if (mm) { mm.remove(); mm = null; }
    ['my', 'op', 'mym'].forEach(sd => {
      const e = sd === 'mym' ? mm : ov.querySelector('.cbtl[data-p=' + sd + ']'), q = TL[sd === 'mym' ? 'my' : sd]; if (!e) return;
      if (!q) { if (!e.hidden) e.hidden = true; return; }
      const left = Math.max(0, q.left), n = Math.ceil(left / 1000), b = e.querySelector('.n');
      e.hidden = false; e.classList.toggle('lo', left <= TL_LOW);
      e.querySelector('i').style.setProperty('--p', (left / max).toFixed(3));
      if (b.textContent !== String(n)) { b.textContent = String(n); e.setAttribute('aria-label', (sd === 'op' ? WHO() : 'あなた') + 'の残り ' + n + '秒'); }
    });
  }
  
  function tlAuto() {
    const v = V, sw = !!(v && tlSwap(v)); if (!v || !(v.can.set || sw) || busy || lock || !v.my.hand.length) return;
    let u = null;
    if (modOn()) { const b = modEl.querySelector(sw ? '[data-cb=swap][data-u]' : '[data-cb=set][data-u]'); if (b) u = +b.dataset.u; }      
    if (u == null || !v.my.hand.some(c => c.u === u)) u = v.my.hand[Math.min(v.my.hand.length - 1, Math.floor(Math.random() * v.my.hand.length))].u;
    const c = v.my.hand.find(x => x.u === u);
    if (TL.my) { TL.my.left = 0; TL.my.tries = (TL.my.tries || 0) + 1; } tlPaint();      
    mode = { k: 'idle' }; closeMod();
    se('tap', 0.6);
    TL.auto.push({ g: gameNo, t: v.turn, k: c.k, u: u });
    send(sw ? { t: 'swap', u: u } : { t: 'set', u: u }).then(ok => { if (ok) toast(sw ? `⏱ 時間切れ！\n${nameOf(picK(c))}と自動で交換したよ` : `⏱ 時間切れ！\n${nameOf(picK(c))}を自動でセットしたよ`, 2.6); });
  }
  
  function tlAutoNo(v) {
    if (!v || busy || lock) return;
    if (effNow(v) && mode.step === 'ask' && tlSetAuto(v)) { closeMod(); return effSend({}); }      
    const pd = v.pend && v.pend.mine ? v.pend.type : '';
    if (pd === 'u5' && tlSetAuto(v)) { closeMod(); return send({ t: 'u5', drop: null }); }      
    if (pd === 'rev' && tlSetAuto(v)) { closeMod(); return send({ t: 'rev', use: false }); }      
    if (pd === 'k' && tlWasAuto(v.turn - 1, ['k'])) { closeMod(); return send({ t: 'k', pick: null }); }      
    if (pd === 'm' && tlWasAuto(v.turn - 1, ['m'])) { closeMod(); mode = { k: 'idle' }; return send({ t: 'm', drop: null }); }      
  }
  function paintAct(asking) {
    const v = V, a = $('.cbact'); let h = '';
    const two = (no, yes, yesText) => `<button type="button" class="cbb dk sm" data-cb="${no}">使わない</button><button type="button" class="cbb sm" data-cb="${yes}">${yesText}</button>`;
    if (asking || dealHold) h = '';
    else if (mode.k === 'idle' && v.can.six) h = two('sixno', 'sixyes', SIX.btn);      
    else if (mode.k === 'eff') h = mode.step === 'drop5' ? '<button type="button" class="cbb dk sm" data-cb="effback">戻る</button>' : two('effno', 'effyes', effBtn(mode.q));
    else if (mode.k === 'dropm') h = `<button type="button" class="cbb dk sm" data-cb="modex">戻る</button><button type="button" class="cbb sm" data-cb="mgo"${mode.sel.length === 2 ? '' : ' disabled'}>この2枚を捨てて引く</button>`;
    else if (mode.k === 'idle' && preList(v).length) {      
      const pa = preAsk(v), L = preList(v);
      h = pa ? (both7(v, pa) ? `<button type="button" class="cbb dk sm" data-cb="x7bno">使わない</button><button type="button" class="cbb sm" data-cb="x7yes">①逆転</button><button type="button" class="cbb sm" data-cb="p7yes">${tokIn('7') ? '②3枚引く' : '②3枚交換'}</button>` : two(pa.no, pa.yes, preBtn(pa.c))) : L.length === 1 ? `<button type="button" class="cbb sm" data-cb="${L[0].yes}">${preBar(L[0].c)}</button>` : '<button type="button" class="cbb sm" data-cb="prere">セットの前の効果</button>';
    }
    else if (v.pend && v.pend.mine && v.pend.type === 'k') h = two('kskip', 'kgo', `${kmN('k', v.pend.tok)}の効果を使う`);      
    else if (v.pend && v.pend.mine && v.pend.type === 'm') h = two('mskip', 'mpick', `${kmN('m', v.pend.tok)}の効果を使う`);
    else if (v.pend && v.pend.mine && v.pend.type === 'rev' && v.my.set) h = two('revno', 'revyes', `${v.my.set.k}の効果を使う`);
    else if (mode.k === 'u5') h = '<button type="button" class="cbb dk sm" data-cb="u5back">戻る</button>';
    else if (v.pend && v.pend.mine && v.pend.type === 'u5') h = two('u5no', 'u5yes', '5の効果を使う');
    a.innerHTML = h;
  }

  
  function modal(html, cls) { modEl.className = 'cbmod on ' + (cls || ''); modEl.innerHTML = html; }
  function closeMod() { if (modEl) { modEl.className = 'cbmod'; modEl.innerHTML = ''; } }
  const modOn = () => modEl.classList.contains('on');
  
  
  
  
  
  let peekId = '';
  
  
  
  
  
  const ASK_GUARD = 350;
  let askAt = 0;
  const tokIn = k => (V && V.my.hand.find(c => c.tok && c.k === k)) || null;      
  const effKey = q => ((q === '7' || q === '3') && tokIn(q) ? tokP(q) : effK(q));
  const effBar = q => (q === '7' && tokIn('7') ? '7トークン（3頭分）を見せて捨てると、山札から3枚引けるよ' : q === '3' && tokIn('3') ? '3トークン（2頭分）と3を見せて、本物の3を交換できるよ' : EFFBAR[q] || EFFTXT[q]);      
  const effText = q => (q === '7' && tokIn('7') ? '7トークン（3頭分）を見せて捨てて、山札から3枚引けるよ（トークンは山札に戻せないので捨てる）' : q === '3' && tokIn('3') ? '3トークン（2頭分）と3で3枚ぶん見せて、本物の3と相手の手札の1枚（見えているカードも選べる）を交換できるよ' : EFFTXT[q]);
  function askInfo() {
    const v = V; if (!v || ended || !match || v.phase === 'end') return null;      
    if (mode.k === 'idle' && v.can.six) return { id: `s${gameNo}.${v.turn}`, k: '6', head: SIX.head, q: SIX.q, text: SIX.text, yes: 'sixyes', no: 'sixno' };      
    if (mode.k === 'eff' && mode.step === 'ask') return { id: `e${gameNo}.${v.turn}.${mode.n}`, k: effKey(mode.q), head: '効果タイム！', q: effQ(mode.q), text: effText(mode.q), yes: 'effyes', no: 'effno' };
    if (mode.k === 'idle' && v.pend && v.pend.mine && v.pend.type === 'k') return { id: `k${gameNo}.${v.turn}`, k: v.pend.tok ? tokP('k') : 'k', head: `${kmN('k', v.pend.tok)}で勝った！`, q: `${kmN('k', v.pend.tok)}の効果を使う？`, text: '相手の手札を1枚見られるよ', yes: 'kgo', no: 'kskip' };      
    if (mode.k === 'idle' && v.pend && v.pend.mine && v.pend.type === 'm') return { id: `m${gameNo}.${v.turn}`, k: v.pend.tok ? tokP('m') : 'm', head: `${kmN('m', v.pend.tok)}で勝った！`, q: `${kmN('m', v.pend.tok)}の効果を使う？`, text: '手札を2枚捨てて、山札から2枚引けるよ', yes: 'mpick', no: 'mskip' };
    if (mode.k === 'idle' && v.pend && v.pend.mine && v.pend.type === 'u5') return { id: `u${gameNo}.${v.turn}`, k: '5', head: '交換で5をセット！', q: '5の効果を使う？', text: EFFTXT[5], yes: 'u5yes', no: 'u5no' };      
    if (mode.k === 'idle' && v.pend && v.pend.mine && v.pend.type === 'rev' && v.my.set && v.op.set) { const k = v.my.set.k, tr = tokIn(k); return { id: `r${gameNo}.${v.turn}`, k: tr ? tokP(k) : k, head: '逆転のチャンス！', q: `${k}の効果を使う？`, text: tr ? `場の${k}と${nameOf(tokP(k))}（2頭分）で3枚ぶん。トークンを捨てると、${toName(v.op.set.k)}勝てるよ` : REVTXT(k, v.op.set.k), yes: 'revyes', no: 'revno' }; }      
    const pa = mode.k === 'idle' ? preAsk(v) : null;      
    
    
    if (both7(v, pa)) return { id: 'xb' + preId(v), k: tokIn('7') ? 't7' : '7', head: X7.head, q: 'どちらの効果を使う？',
      text: `①逆転：${X7.text.replace(/^セットの前に使えるよ（セットはいらない）。/, '')}${tokIn('7') ? '（7トークンは3頭分：捨てるのはトークン）' : ''}　②${tokIn('7') ? '7トークンで3枚引く' : '3枚交換'}：${effText('7')}`, ord: X7.ord,
      alts: [{ cb: 'x7yes', t: '①逆転', d: '4枚見せて1枚捨てる' }, { cb: 'p7yes', t: tokIn('7') ? '②3枚引く' : '②3枚交換', d: tokIn('7') ? '7トークンを捨てる' : '3枚山札に戻す' }], no: 'x7bno' };
    if (pa && pa.c === 'x7r') return { id: 'x' + preId(v), k: tokIn('7') ? 't7' : '7', head: X7.head, q: X7.q, text: X7.text + (tokIn('7') ? '（7トークンは3頭分：捨てるのはトークン）' : ''), ord: X7.ord, yes: 'x7yes', no: 'x7no' };
    if (pa) { const q = pa.c === 'x7' ? '7' : '3'; return { id: pa.c + preId(v), k: effKey(q), head: `${q}が3枚${tokIn(q) ? 'ぶん' : ''}！`, q: effQ(q), text: 'セットの前に使えるよ。' + effText(q), yes: pa.yes, no: pa.no }; }      
    return null;
  }
  
  let preOff = {};
  const preId = v => `${gameNo}.${v.turn}`;
  const preList = v => PRE.filter(p => v.can[p.c]);                                   
  const preAsk = v => PRE.find(p => v.can[p.c] && preOff[p.c] !== preId(v)) || null;     
  const preBtn = c => (c === 'x7r' ? X7.btn : c === 'x7' ? effBtn('7') : effBtn('3'));      
  const preBar = c => (c === 'x7r' ? X7.bar : c === 'x7' ? (tokIn('7') ? '7トークンで3枚引く' : '7を3枚交換') : '3を3枚見せて交換');      
  const both7 = (v, p) => !!p && p.c === 'x7r' && !!v.can.x7 && preOff.x7 !== preId(v);      
  const preLine = (c, v) => (c === 'x7r' && v && both7(v, PRE[0]) ? `7が4枚！セットの前なら逆転か${tokIn('7') ? '3枚引く' : '3枚交換'}を使えるよ` : c === 'x7r' ? '7が4枚！セットの前なら逆転を使えるよ' : c === 'x7' ? (tokIn('7') ? '7トークン！セットの前なら山札から3枚引けるよ' : '7が3枚！セットの前なら交換を使えるよ') : `3が3枚${tokIn('3') ? 'ぶん' : ''}！セットの前なら交換を使えるよ`);
  const askOn = () => !!modEl && modEl.classList.contains('cbask');
  function askSync() {                                 
    const A = askInfo();
    if (!A || peekId === A.id || screen !== 'game') { if (askOn()) closeMod(); return false; }
    if (askOn() && modEl.dataset.ask === A.id) return true;
    if (modOn() && !askOn()) return false;
    modal(`<h3 class="gold">${esc(A.head)}</h3><div class="big"><img src="${pic(A.k, true)}" alt="${esc(nameOf(A.k))}"></div><p class="askq"><b>${esc(A.q)}</b>${esc(A.text)}${A.ord ? `<span class="nw">（${esc(A.ord)}）</span>` : ''}</p>`
      + (A.alts ? `<div class="rowb x7b">${A.alts.map(x => `<button type="button" class="cbb lg" data-cb="${x.cb}">${esc(x.t)}<small>${esc(x.d)}</small></button>`).join('')}</div><div class="col"><button type="button" class="cbb dk" data-cb="${A.no}">使わない</button></div>`
        : `<div class="rowb"><button type="button" class="cbb dk lg" data-cb="${A.no}">使わない</button><button type="button" class="cbb lg" data-cb="${A.yes}">使う</button></div>`)
      + '<button type="button" class="cbb dk sm" data-cb="askpeek">手札とボードを見る</button>', 'cbask');
    modEl.dataset.ask = A.id; askAt = performance.now();
    return true;
  }
  
  function cardModal(u) {
    const v = V, c = v.my.hand.find(x => x.u === u); if (!c) return;
    let btn = '', note = '';
    if (v.pend && v.pend.mine && v.pend.type === 'swap') btn = `<button type="button" class="cbb" data-cb="swap" data-u="${u}">このカードと交換する</button>`;
    else if (mode.k === 'eff') { if (mode.step === 'drop5') btn = `<button type="button" class="cbb" data-cb="drop5" data-u="${u}">このカードを捨てる<small>5と一緒に捨てて、山札から1枚セット</small></button>`; }      
    else if (mode.k === 'u5') btn = `<button type="button" class="cbb" data-cb="u5drop" data-u="${u}">このカードを捨てる<small>5と一緒に捨てて、山札から1枚セット</small></button>`;      
    else if (v.can.set) btn = `<button type="button" class="cbb" data-cb="set" data-u="${u}">このカードをセットする<small>セットしたらもう変えられないよ</small></button>`;
    if (c.tok) note += `<p>${esc(nameOf(picK(c)))}${headOf(c.tok)}：このターンだけ（使わないとターンの終わりに消えるよ）</p>`;      
    modal(`<div class="big"><img src="${pic(picK(c), true)}" alt="${esc(nameOf(picK(c)))}"></div>${c.seen ? '<p>このカードは相手に見られているよ</p>' : ''}${note}<div class="col">${btn}<button type="button" class="cbb dk" data-cb="modx">戻る</button></div>`);
  }
  
  function showCard(k, text, back, side) { modal(`<div class="big"><img src="${pic(k, true, side)}" alt="${esc(k ? nameOf(k) : '伏せたカード')}"></div>${text ? `<p>${esc(text)}</p>` : ''}<div class="col"><button type="button" class="cbb dk" data-cb="${back === 'discard' ? 'discard' : 'modx'}">戻る</button></div>`); }
  
  function pickModal(kind) {
    const v = V;
    
    
    
    
    const seen = v.op.hand.some(c => c.k), x3 = kind === 'x3', ok = c => (x3 ? v.can.x3p.indexOf(c.u) >= 0 : !c.k);
    const head = kind === 'p6' ? '6の効果' : x3 ? '3の効果' : kmN('k', v.pend && v.pend.tok) + 'の効果';
    const txt = x3 ? `交換するカードを1枚選んでね<br>（見えているカードも選べるよ。裏のカードは何が来るか分からないよ）<br>${tokIn('3') ? '3トークン（2頭分）と3を見せて、本物の3を1枚わたすよ' : '手札の3を3枚相手に見せて、1枚わたすよ'}`
      : `見たいカードを1枚選んでね${kind === 'p6' ? '<br>（手札の6を2枚相手に見せるよ）' : ''}`;
    const note = x3 ? (v.op.hand.some(c => c.k && !ok(c)) ? '<br>トークンは選べないよ' : '') : seen ? '<br>もう見たカードは選べないよ' : '';
    modal(`<h3 class="gold">${head}</h3><p>${txt}${note}</p>`
      + `<div class="pick">${v.op.hand.map(c => cardBtn({ u: c.u, k: c.k, tok: c.tok }, (c.k && !ok(c) ? 'knw' : '') + (ok(c) ? ' tg' : ''), ok(c) ? ` data-cb="pick" data-kind="${kind}"` : ' disabled', 'op')).join('')}</div>`      
      + '<div class="col"><button type="button" class="cbb dk" data-cb="modx">戻る</button></div>', x3 ? 'cbx3' : '');
  }
  
  function discardModal() {
    const v = V; if (!v) return;
    const d = v.discard, turns = [], effs = [], w = esc(WHO());
    d.forEach(x => {
      if (x.why === 't') { (turns[x.turn] = turns[x.turn] || []).push(x); return; }
      let g = effs.find(e => e.turn === x.turn && e.why === x.why && e.mine === x.mine);
      if (!g) { g = { turn: x.turn, why: x.why, mine: x.mine, wt: !!x.wt, cards: [] }; effs.push(g); }      
      g.cards.push(x);
    });
    const card = x => `<button type="button" class="cbc" data-cb="dcard" data-k="${esc(picK(x))}" data-sd="${x.mine ? 'my' : 'op'}" aria-label="${esc(nameOf(picK(x)))}のカード"><img src="${pic(picK(x), false, x.mine ? 'my' : 'op')}" alt="" draggable="false"></button>`;      
    const pair = (name, cs) => `<div class="pr"><span>${name}</span><div class="cs">${cs.map(card).join('')}</div></div>`;
    let h = `<h3 class="gold">捨て札（${d.length}枚）</h3><div class="cbdl"><h4>終わったターンの捨て札</h4>`;
    if (!turns.some(Boolean)) h += '<p class="none">まだないよ（ターンが終わると、出したカードがここに来るよ）</p>';
    turns.forEach((cs, n) => { if (cs) h += `<div class="row" data-dt="${n}"><b>ターン ${n}</b>${pair('あなた', cs.filter(x => x.mine))}${pair(w, cs.filter(x => !x.mine))}</div>`; });
    h += '<h4>効果で捨てたカード</h4>';
    if (!effs.length) h += '<p class="none">まだないよ（1・2・5・7の効果・幻の馬の効果で捨てたカードがここに来るよ）</p>';
    effs.forEach(g => { h += `<div class="row" data-de="${esc(g.why)}"><b>ターン ${g.turn}${g.why === 'm' ? '<small>始め</small>' : ''}</b>${pair(`${g.mine ? 'あなた' : w}の${g.why === 'm' ? kmN('m', g.wt) + 'の効果' : esc(g.why) + 'の効果'}`, g.cards)}</div>`; });      
    h += `</div><p>山札の残り ${v.deckN}枚</p><div class="col"><button type="button" class="cbb dk" data-cb="modx">戻る</button></div>`;
    modal(h, 'cbdm');
  }
  
  
  
  
  
  const SETS = [['bgm', 'BGM', '音楽'], ['se', '効果音', 'カードやボタンの音']];
  const setOn = k => (k === 'bgm' ? bgmOn() : seOn());
  function gearModal() {
    const rows = SETS.map(([k, name, note]) => { const on = setOn(k); return `<div class="cbsw" data-set="${k}"><span>${name}<small>${note}</small></span><div class="cbseg" role="group" aria-label="${name}">`
      + `<button type="button" class="${on ? 'on' : ''}" data-cb="tg" data-k="${k}" data-v="1" aria-pressed="${on}">オン</button><button type="button" class="${on ? '' : 'on'}" data-cb="tg" data-k="${k}" data-v="0" aria-pressed="${!on}">オフ</button></div></div>`; }).join('');
    const game = screen === 'game' && !!match;
    modal(`<h3 class="gold">設定</h3><div class="cbsws">${rows}</div><div class="col">`
      + (game ? '<button type="button" class="cbb" data-cb="modx">対戦に戻る</button><button type="button" class="cbb dk" data-cb="help">遊び方</button><button type="button" class="cbb dk" data-cb="quit">対戦をやめる</button>' : '<button type="button" class="cbb" data-cb="modx">戻る</button>')
      + '</div>', 'cbset');
  }
  
  function setSet(k, on) {
    if (['bgm', 'se'].indexOf(k) < 0) return;
    st[k] = !!on; save(); applySets();
    if (k === 'se' && on) se('tap', 0.8);
    if (modEl.classList.contains('cbset')) gearModal();
  }
  function applySets() { bgmSync(); if (!seOn()) qaStop(0.05, true); }      
  function quitModal() {
    const mid = !ended && !!V;
    if (qRun) { modal(`<h3 class="gold">調査をやめる？</h3><p>${mid ? '途中でやめると調査失敗になるよ' : 'マップに戻るよ（この調査はここまで）'}</p><div class="rowb"><button type="button" class="cbb dk" data-cb="modx">続ける</button><button type="button" class="cbb" data-cb="quitgo">やめる</button></div>`); return; }      
    modal(`<h3 class="gold">対戦をやめる？</h3><p>${mid ? '途中でやめると負けになるよ（連勝は0に戻るよ）' : 'メニューに戻るよ'}</p><div class="rowb"><button type="button" class="cbb dk" data-cb="modx">続ける</button><button type="button" class="cbb" data-cb="quitgo">やめる</button></div>`);
  }

  
  
  
  
  function hush() { if (screen !== 'game') return; const a = $('.cbact'); if (a) a.innerHTML = ''; say(''); }
  async function send(a) {
    if (busy || !match) return false;
    busy = true; lock = true; closeMod(); hush();      
    let r = null; const g = GEN;
    try { r = await match.act(a); } catch (e) { r = { ok: false, why: 'err' }; }
    if (g !== GEN) return false;                       
    busy = false;
    if (!r || !r.ok) { lock = false; if (match && V) { mode = { k: 'idle' }; render(); toast('その手は打てなかったよ', 2); } return false; }
    return true;
  }
  function onClick(e) {
    const key = e.target.closest('[data-key]'); if (key && !key.disabled) return roomKey(key.dataset.key);
    const nk = e.target.closest('[data-nkey]'); if (nk && !nk.disabled) return netKey(nk.dataset.nkey);      
    if (qPop && screen === 'qmap' && !e.target.closest('.qpo')) { const nd = e.target.closest('.qnd'); if (!nd || +nd.dataset.lv !== qPop) qPopClose(); }      
    const b = e.target.closest('[data-cb]'); if (!b || b.disabled) return;
    const a = b.dataset.cb, u = +b.dataset.u;
    if (a === 'useok') { if (useSkip) useSkip(); return; }      
    if (/^(effyes|effno|sixyes|sixno|kgo|kskip|mpick|mskip|revyes|revno|u5yes|u5no|x7yes|x7no|p7yes|p7no|p3yes|p3no)$/.test(a) && b.closest('.cbask') && performance.now() - askAt < (typeof CBApp._guard === 'number' ? CBApp._guard : ASK_GUARD)) return;      
    if (a === 'close') return close();
    if (a === 'cpu') { se('tap'); if (ctAsk()) return; return startMatch(CBNet.cpu(CBApp._rng || undefined, CBApp._think || undefined, CBApp._opt || undefined)); }
    if (a === 'ctgo') { se('tap', 0.6); closeMod(); const x = +b.dataset.x; const m = CBNet.cpu(CBApp._rng || undefined, CBApp._think || undefined, CBApp._opt || undefined); m.mult = ctUse(x); startMatch(m); if (m.mult) say(`増幅チケット ×${m.mult}を使ったよ！勝つとバトルコインが${m.mult}倍だよ`); return; }      
    if (a === 'host' || a === 'join') { se('tap'); return showRoom(a); }
    if (a === 'dz') { se('tap'); return showDz('p'); }      
    if (a === 'dzx') return showMenu();
    if (a === 'dztab') { se('tap', 0.6); if (b.dataset.s === '1' && st.pks !== 1) { st.pks = 1; save(); } return showDz(['p', 'b', 'd'].indexOf(b.dataset.t) >= 0 ? b.dataset.t : 'f'); }      
    if (a === 'pkask') return pkAsk();      
    if (a === 'pkgo') { if (performance.now() - dzAt < (typeof CBApp._guard === 'number' ? CBApp._guard : DZ_GUARD)) return; b.disabled = true; return pkGo(b.dataset.rq || ''); }
    if (a === 'pkodds') { se('tap', 0.6); return pkOdds(); }
    if (a === 'ulpk') { se('tap', 0.6); if (ulGuideOk()) window.TengelWallet.ultra.guide({ from: 'cb' }).then(ok => { if (ok && screen === 'dz') showDz(); }).catch(() => { }); return; }      
    if (a === 'pkrip') return pkRip();
    if (a === 'pkflip') return pkTap(+b.dataset.i);
    if (a === 'pklast') return pkLast();
    if (a === 'pkmore') { if (pk && pk.S) st.pks = pk.S.id; return pkAsk(); }      
    if (a === 'pkall') return godAll();
    if (a === 'pkgo2') { st.pks = b.dataset.s === '2' ? 2 : 1; save(); se('tap', 0.6); return showDz('p'); }      
    if (a === 'pkset') { const v = b.dataset.s === '2' ? 2 : 1; if (st.pks !== v) { st.pks = v; save(); } se('tap', 0.6); return showDz('p'); }      
    if (a === 'pkhis') { const h = st.pkh.find(x => x.id === b.dataset.id); if (h) { se('tap', 0.6); pkShow(h, !h.v); } return; }
    if (a === 'pkx') { if (pk && pk.h) pkSeen(pk.h); pk = null; se('tap', 0.6); return showDz('p'); }
    if (a === 'bdi') { se('tap', 0.6); return bdItem(b.dataset.id || ''); }      
    if (a === 'bdopen') return bdAsk(b.dataset.id || '');
    if (a === 'bdgo') { if (performance.now() - dzAt < (typeof CBApp._guard === 'number' ? CBApp._guard : DZ_GUARD)) return; return bdGo(b.dataset.id || ''); }
    if (a === 'bduse') return bdUse(b.dataset.id || '');
    if (a === 'dzi') { se('tap', 0.6); return dzItem(b.dataset.ck || null, b.dataset.id || ''); }
    if (a === 'dzback') return by ? paintShop() : closeMod();      
    
    if (a === 'by') { se('tap', 0.6); return coinShop(b.dataset.r ? { r: b.dataset.r, ck: b.dataset.ck || '', id: b.dataset.id || '' } : null); }
    if (a === 'byask') { if (!by || by.busy) return; by.conf = +b.dataset.n; by.note = null; dzAt = performance.now(); se('tap', 0.6); return paintShop(); }
    if (a === 'byno') { if (!by || by.busy) return; by.conf = 0; se('tap', 0.6); return paintShop(); }
    if (a === 'bygo') { if (performance.now() - dzAt < (typeof CBApp._guard === 'number' ? CBApp._guard : DZ_GUARD)) return; return buyGo(+b.dataset.n); }
    if (a === 'byod') { if (!by || by.busy) return; se('tap', 0.6); return pkOdds(); }
    if (a === 'byx') { se('tap', 0.6); return buyX(); }
    if (a === 'dzopen') return dzAsk(b.dataset.ck || null, b.dataset.id || '');
    if (a === 'dzgo') { if (performance.now() - dzAt < (typeof CBApp._guard === 'number' ? CBApp._guard : DZ_GUARD)) return; return dzGo(b.dataset.ck || null, b.dataset.id || ''); }
    if (a === 'dzuse') return dzUse(b.dataset.ck || null, b.dataset.id || '');
    if (a === 'tst') { if (testOn()) window.CBTest.act(b.dataset.t, dzApi); return; }
    if (a === 'ms') { se('tap'); return showMs(); }      
    
    if (a === 'quest') { se('tap'); return showQMap(); }
    if (a === 'qx') { se('tap', 0.6); return showMenu(); }
    if (a === 'qarea') return qArea(+b.dataset.lv);
    if (a === 'qgo') { const lv = +b.dataset.lv; if (ctAskQ(lv)) return; return qGo(lv); }      
    if (a === 'ctq') { se('tap', 0.6); closeMod(); const x = +b.dataset.x; return qGo(+b.dataset.lv, (x === 5 || x === 2) && window.TengelCTix && window.TengelCTix.count(x) > 0 ? x : 0); }      
    if (a === 'ctr') { se('tap', 0.6); return qRetry(+b.dataset.x || 0); }      
    if (a === 'qtk') { se('tap', 0.5); return qtModal(false); }      
    if (a === 'qpx') { se('tap', 0.5); return qPopClose(); }
    if (a === 'qtap') return qTap();
    if (a === 'qback') { se('tap', 0.6); return showQMap(); }
    if (a === 'qnext') return qNext();
    if (a === 'qretry') return qRetry();
    if (a === 'qmapgo') { se('tap', 0.6); return qToMap(); }
    if (a === 'qtst') { if (testOn() && window.CBTest.qHtml) modal(`<h3 class="gold">決戦調査のテスト</h3>${window.CBTest.qHtml(qEasy)}<div class="col"><button type="button" class="cbb dk" data-cb="modx">閉じる</button></div>`, 'cbqa'); return; }
    if (a === 'tstq') { if (testOn() && window.CBTest.qAct) window.CBTest.qAct(b.dataset.t, qApi); return; }
    if (a === 'tstn') { if (testOn() && window.CBTest.netAct) window.CBTest.netAct(b.dataset.t, netApi); return; }      
    if (a === 'msx') return showMenu();
    if (a === 'mstab') { se('tap', 0.6); return showMs(b.dataset.t); }
    if (a === 'tstm') { if (testOn() && window.CBTest.msAct) window.CBTest.msAct(b.dataset.t, msApi); return; }
    if (a === 'help') return showHelp(screen === 'game' ? 'game' : 'menu');
    if (a === 'helpx') { show(helpBack); if (helpBack === 'game') render(); return; }
    if (a === 'hgo') { const t = scr.help.querySelector(`h4[data-h="${b.dataset.h}"]`); if (t) t.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }      
    if (a === 'hbig') { const k = b.dataset.k || ''; if (R.KINDS.indexOf(k) >= 0 || (k.length === 2 && k[0] === 't' && GEMS[k[1]])) { se('tap', 0.6); showCard(k); } return; }      
    if (a === 'roomx') { roomStop(); return showMenu(); }
    if (a === 'roomre') return showRoom('host', true);
    
    if (a === 'net') { se('tap'); return showNet(); }
    if (a === 'netx') { if (net && net.step === 'rj') { net.step = 'pick'; net.code = ''; net.msg = ''; se('tap', 0.6); return paintNet(); } netStop(); net = null; se('tap', 0.6); return showMenu(); }
    if (a === 'ntodds') { se('tap', 0.6); return ntOdds(); }      
    if (a === 'netq') { se('tap'); return netQuick(); }
    if (a === 'ngon') { const n = net; if (!n || n.step !== 'pick') return; st.ngm = b.dataset.v === '1'; save(); n.msg = ''; se('tap', 0.6); return paintNet(); }      
    if (a === 'netrc') { se('tap'); return netRoom(); }
    if (a === 'netrj') { const n = net; if (!n || n.step !== 'pick') return; se('tap'); n.step = 'rj'; n.code = ''; n.msg = ''; return paintNet(); }
    if (a === 'netagain') { leave(false); se('tap'); return showNet(); }
    if (a === 'netback') { closeMod(); return netRecover(true); }
    if (a === 'netquit') return netQuit();
    if (a === 'stkgo') { const r = room; if (!r || r.step !== 'rule') return; se('tap'); r.step = ''; r.gm = { on: st.rg.on }; paintRoom(); return roomGo(); }
    if (a === 'rgon') { const r = room; if (!r || r.mode !== 'host' || r.step !== 'rule') return; st.rg.on = b.dataset.v === '1'; save(); se('tap', 0.6); return paintRoom(); }      
    if (a === 'joinyes') { const m = match; if (!m || (m.kind !== 'guest' && m.kind !== 'net') || !m.stake || V) return; se('tap'); closeMod(); m.join(); say('相手を待っているよ…'); return; }
    if (a === 'joinno') { leave(false); return showMenu(); }
    if (a === 'menu') { leave(false); return showMenu(); }
    if (a === 'modx') { closeMod(); if (match && V && screen === 'game' && !busy && !lock && askInfo()) render(); return; }      
    if (a === 'askpeek') { const A = askInfo(); if (A) peekId = A.id; closeMod(); if (V && screen === 'game') render(); return; }      
    if (a === 'gear') { se('tap', 0.6); return gearModal(); }
    if (a === 'tg') return setSet(b.dataset.k, b.dataset.v === '1');
    if (a === 'quit') return quitModal();
    if (a === 'quitgo') { const qq = !!qRun; leave(true); return qq ? showQMap() : showMenu(); }      
    if (a === 'again') return again();
    if (a === 'discard') { if (modEl.classList.contains('cbopen')) return; return discardModal(); }
    if (a === 'dcard') { const k = b.dataset.k; if (R.KINDS.indexOf(k) >= 0 || (k.length === 2 && k[0] === 't' && GEMS[k[1]])) showCard(k, '捨て札のカード', 'discard', b.dataset.sd === 'op' ? 'op' : 'my'); return; }
    if (!match || !V || busy || lock || ended || modEl.classList.contains('cbopen')) return;
    const v = V;
    if (a === 'ocard' || a === 'oset') { const c = a === 'oset' ? v.op.set : v.op.hand.find(x => x.u === u); if (c && c.k) showCard(picK(c), a === 'oset' ? '相手がセットしたカード' : c.tok ? '相手のトークン（このターンだけ）' : '効果で見た相手のカード', '', 'op'); return; }
    if (a === 'mset') {      
      const c = v.my.set; if (!c) return;
      const sw = swapTurn(true), sd = c.u != null && c.u === swapU.my;
      showCard(c.k ? picK(c) : null, c.open ? 'あなたがセットしたカード' : c.up ? '4の効果で見せたカード' : sd ? '4の効果で手札と交換してセットしたカード（相手には裏・もう変えられない）'
        : c.blind ? '山札から来たカード（オープンまで分からない）' + (sw ? '。4の効果で、手札のカードと交換するよ' : '')
          : sw ? 'あなたが伏せてセットしたカード。4の効果で、手札のカードと交換するよ' : 'あなたが伏せてセットしたカード（相手には裏・もう変えられない）');
      return;
    }
    if (a === 'card') {
      if (mode.k === 'dropm') { const j = mode.sel.indexOf(u); if (j >= 0) mode.sel.splice(j, 1); else if (mode.sel.length < 2) mode.sel.push(u); se('tap', 0.6); paintHand(); paintAct(); say(modeText()); layout(); return; }
      se('tap', 0.6); return cardModal(u);
    }
    if (a === 'set') { if (!v.can.set || mode.k !== 'idle') return; return send({ t: 'set', u: u }); }
    if (a === 'gem') return gemAsk(b.dataset.g);      
    if (a === 'gemgo') { const g = b.dataset.g; if (!v.my.gem || v.my.gem.can.indexOf(g) < 0 || mode.k !== 'idle') { closeMod(); return; } se('tap'); return send({ t: 'gem', g: g }); }
    
    if (a === 'x7yes') { if (!v.can.x7r || mode.k !== 'idle') return; se('tap', 0.6); return send({ t: 'x7r' }); }
    if (a === 'x7no') { if (!v.can.x7r) return; se('tap', 0.6); preOff.x7r = preId(v); closeMod(); render(); return; }
    if (a === 'x7bno') { if (!v.can.x7r && !v.can.x7) return; se('tap', 0.6); preOff.x7r = preId(v); preOff.x7 = preId(v); closeMod(); render(); return; }      
    
    if (a === 'p7yes') { if (!v.can.x7 || mode.k !== 'idle') return; se('tap', 0.6); return send({ t: 'x7' }); }
    if (a === 'p3yes') { if (!v.can.x3 || mode.k !== 'idle') return; se('tap', 0.6); return pickModal('x3'); }      
    if (a === 'p7no' || a === 'p3no') { const c = a === 'p7no' ? 'x7' : 'x3'; if (!v.can[c]) return; se('tap', 0.6); preOff[c] = preId(v); closeMod(); render(); return; }
    if (a === 'prere') { if (!preList(v).length || mode.k !== 'idle') return; se('tap', 0.6); preOff = {}; peekId = ''; render(); return; }      
    
    if (a === 'sixyes') { if (!v.can.six || mode.k !== 'idle') return; se('tap', 0.6); return pickModal('p6'); }
    if (a === 'sixno') { if (!v.can.six) return; se('tap', 0.6); return send({ t: 'p6', pick: null }); }
    
    if (a === 'effyes' || a === 'effno' || a === 'effback' || a === 'drop5') {
      if (!effNow(v)) return;
      se('tap', 0.6);
      if (a === 'effback') { mode.step = 'ask'; closeMod(); render(); return; }
      if (a === 'effno') { if (mode.step !== 'ask') return; return effSend({}); }
      if (a === 'drop5') { if (mode.step !== 'drop5' || !v.my.hand.some(c => c.u === u)) return; return effSend({ u5: u }); }
      if (mode.step !== 'ask') return;
      if (mode.q === '5') { mode.step = 'drop5'; render(); return; }
      return effSend(mode.q === '7' ? { x7: true } : mode.q === '3' ? { x3: true } : { u4: true });
    }
    if (a === 'modex') { mode = { k: 'idle' }; render(); return; }
    if (a === 'kgo') return pickModal('k');
    if (a === 'pick') {
      if (b.dataset.kind === 'x3') { if (!v.can.x3 || v.can.x3p.indexOf(u) < 0 || mode.k !== 'idle') return; se('tap', 0.6); return send({ t: 'x3', pick: u }); }      
      if (!v.op.hand.some(c => c.u === u && !c.k)) return;      
      if (b.dataset.kind === 'p6') { if (!v.can.six) return; return send({ t: 'p6', pick: u }); }      
      return send({ t: 'k', pick: u });
    }
    if (a === 'kskip') return send({ t: 'k', pick: null });
    if (a === 'mskip') return send({ t: 'm', drop: null });
    if (a === 'mpick') { mode = { k: 'dropm', sel: [] }; render(); return; }
    if (a === 'mgo') { if (mode.k === 'dropm' && mode.sel.length === 2) return send({ t: 'm', drop: mode.sel.slice() }); return; }
    if (a === 'swap') return send({ t: 'swap', u: u });
    
    if (a === 'u5yes') { if (!(v.pend && v.pend.mine && v.pend.type === 'u5') || mode.k !== 'idle') return; se('tap', 0.6); closeMod(); mode = { k: 'u5' }; render(); return; }
    if (a === 'u5no') { if (!(v.pend && v.pend.mine && v.pend.type === 'u5')) return; se('tap', 0.6); return send({ t: 'u5', drop: null }); }
    if (a === 'u5back') { if (mode.k === 'u5') { mode = { k: 'idle' }; render(); } return; }
    if (a === 'u5drop') { if (mode.k !== 'u5' || !v.my.hand.some(c => c.u === u)) return; closeMod(); return send({ t: 'u5', drop: u }); }
    if (a === 'revyes' || a === 'revno') { if (!(v.pend && v.pend.mine && v.pend.type === 'rev') || mode.k !== 'idle') return; se('tap', 0.6); return send({ t: 'rev', use: a === 'revyes' }); }      
  }

  
  const box = el => { const r = el.getBoundingClientRect(), o = ov.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; };
  const mid = (b, w) => ({ x: b.x + b.w / 2 - w / 2, y: b.y + b.h / 2 - w * 0.75, w: w, h: w * 1.5 });      
  function fly(k, from, to, ms, fade, side) {      
    if (reduce() || !from || !to || !from.w || !to.w) return T(40);
    const im = document.createElement('img'); im.src = pic(k, false, side); im.alt = ''; im.className = 'cbfl'; if (k) im.dataset.fk = k;
    im.style.cssText = `left:${from.x}px;top:${from.y}px;width:${from.w}px;height:${from.h}px`;
    flyEl.appendChild(im);
    const dx = to.x + to.w / 2 - (from.x + from.w / 2), dy = to.y + to.h / 2 - (from.y + from.h / 2), sc = to.w / from.w, d = Math.max(1, ms * SPEED);
    const g = GEN;
    return new Promise(ok => {
      let done = false; const fin = () => { if (done) return; done = true; im.remove(); if (g === GEN) ok(); };      
      const go = () => { im.style.transition = `transform ${d}ms cubic-bezier(.25,.7,.25,1),opacity ${d}ms`; im.style.transform = `translate(${dx}px,${dy}px) scale(${sc})`; if (fade) im.style.opacity = '0'; };
      if (clk.manual) { void im.offsetWidth; go(); } else requestAnimationFrame(go);
      later(fin, d + 60);
    });
  }
  const slotBox = side => box($('.cbslot.' + side));
  const handBox = side => box(side === 'my' ? $('.cbhand') : $('.cbohand'));
  const deckBox = () => box($('.cbdeck'));
  const disBox = () => box($('.cbdis'));
  const cardEl = (side, u) => (u == null ? null : (side === 'my' ? $('.cbhand') : $('.cbohand')).querySelector(`[data-u="${u}"]`));
  const cardBox = (side, u) => { const e = cardEl(side, u); return e ? box(e) : null; };
  
  const lift = e => { if (!e) return null; const b = box(e); e.style.visibility = 'hidden'; return b; };
  
  
  async function openShow(x, rv) {                     
    const hold = x.rev === 'me' || x.rev === 'op', rn = rv && R.NUMS.indexOf(x.my.k) >= 0 && R.NUMS.indexOf(x.op.k) >= 0 ? '（強さ逆転中）' : '';
    const nm = c => nameOf(picK(c));      
    const txt = x.rev === 'me' ? ['チャンス！', `${nm(x.op)}のほうが強い…でも${x.my.k}の「逆転勝利」を使えるよ`] : x.rev === 'op' ? ['勝負はまだ！', `${WHO()}は${x.op.k}の「逆転勝利」を使えるよ`]
      : x.res === 'win' ? ['勝ち！', `${nm(x.my)}が${nm(x.op)}に勝ったよ${rn}`] : x.res === 'lose' ? ['負け…', `${nm(x.op)}のほうが強いよ${rn}`] : x.res === 'clash' ? ['かぶり！', `同じカード（${nameOf(x.my.k)}）＝どちらも負け`] : x.d4 ? ['ドロー！', 'どちらも4の効果を使ったので引き分け'] : ['引き分け', '神様馬と幻の馬は同じ強さ'];
    const side = (who, k) => `<div class="sd" data-sd="${who}"><span>${who === 'my' ? 'あなた' : esc(WHO())}</span><div class="cbflip"><div class="in"><img src="${pic(null, true, who)}" alt=""><img class="fc" src="${pic(k, true, who)}" alt="${esc(nameOf(k))}"></div></div></div>`;
    modal(`<h3 class="gold">ターン ${x.turn}　オープン！</h3><div class="cbvs">${side('my', picK(x.my))}<b class="mid gold">VS</b>${side('op', picK(x.op))}</div><div class="cbres gold" aria-live="assertive"><span></span><small></small></div>`, 'cbopen');
    await T(450); se('flip');
    modEl.querySelectorAll('.cbflip').forEach(f => f.classList.add('up'));
    await T(700);
    const res = $('.cbres', modEl); res.firstChild.textContent = txt[0]; res.lastChild.textContent = txt[1]; res.classList.add('on');
    const my = $('[data-sd=my]', modEl), op = $('[data-sd=op]', modEl);
    if (hold) se('magic');
    else if (x.res === 'win') { my.classList.add('wn'); op.classList.add('ls'); se('win'); }
    else if (x.res === 'lose') { op.classList.add('wn'); my.classList.add('ls'); se('lose'); }
    else if (x.res === 'tie') se('even');             
    else { my.classList.add('ls'); op.classList.add('ls'); se('even'); }
    $('.cbpips[data-p=op]').innerHTML = pips(x.wins[1], turnsOf()); $('.cbpips[data-p=my]').innerHTML = pips(x.wins[0], turnsOf());
    $('.cbslot.my').innerHTML = cardBtn({ u: x.my.u, k: x.my.k, tok: x.my.tok }, ''); $('.cbslot.op').innerHTML = cardBtn({ u: x.op.u, k: x.op.k, tok: x.op.tok }, '', '', 'op');
    await T(1900);
    closeMod();
  }
  
  async function peekShow(title, k, note, side) {      
    modal(`<h3 class="gold">${esc(title)}</h3><div class="sd" style="width:min(46vw,190px)"><div class="cbflip"><div class="in"><img src="${pic(null, true, side)}" alt=""><img class="fc" src="${pic(k, true, side)}" alt="${esc(nameOf(k))}"></div></div></div><p>${esc(note)}</p>`, 'cbopen');
    await T(350); se('flip'); const f = $('.cbflip', modEl); if (f) f.classList.add('up');
    await T(1900); closeMod();
  }
  async function play(ev, v) {
    const P = V, g0 = GEN;                             
    
    let hand = P ? P.my.hand.slice() : [], dis = P ? P.discard.slice() : [];
    const rehand = fresh => { paintHand(fresh, hand); layout(); };
    
    
    
    let oh = P ? P.op.hand.slice() : [], dn = P ? P.deckN : 0;
    const opEnd = (v && v.op && v.op.hand) || [];      
    const reop = () => { paintOp(oh); layout(); applyGlow(); };
    const opSee = (us, k) => { oh = oh.map(c => (us.indexOf(c.u) >= 0 && !c.k ? { u: c.u, k: k } : c)); };      
    const opOut = u => { oh = u != null && oh.some(c => c.u === u) ? oh.filter(c => c.u !== u) : oh.slice(0, -1); };      
    const opSetU = () => { const s = v && v.op && v.op.set, o = ev.find(q => q.e === 'open'); return s && s.u ? s.u : o && o.op && o.op.u ? o.op.u : null; };      
    const redeck = n => { dn = Math.max(0, dn + n); $('.cbdeck .cbn').textContent = String(dn); };
    const toDis = cs => { cs.forEach(c => dis.push({ k: c.k, mine: c.mine })); paintDis(dis); };      
    const tokOf = u => (hand.find(q => q.u === u && q.tok) || (P ? P.op.hand.find(q => q.u === u && q.tok) : null)) || null;      
    const kIn = (sd) => { const el = $('.cbslot.' + sd + ' .cbc'); return el && el.dataset.ck ? (el.dataset.tok ? tokP(el.dataset.ck) : el.dataset.ck) : null; };      
    for (const x of ev) {
      if (!match || g0 !== GEN) return;
      if (x.e === 'deal') {
        ended = false; gameNo += 1; closeMod(); V = null; FL.clear(); paintEmpty(); swapU.my = swapU.op = null;      
        dealMark();                                    
        msLive();                                      
        $('.cbdeck .cbn').textContent = '30'; se('deal');
        if (qRun) { const q = QUEST[qRun.lv - 1], n = qRun.won + 1, rg = qRigText(q.rig[n]); await banner(`第${n}戦スタート`, (n === 1 ? `${q.n}と勝負！` : `あと${q.w - qRun.won}連勝で討伐！`) + (rg ? `\n⚠ 敵の手札に必ず${rg}！` : ''), rg ? 1500 : 900); }      
        else await banner('対戦スタート', `${WHO()}と勝負！`, 900);
        
        const d = deckBox(), hm = handBox('my'), ho = handBox('op'), w = Math.min(60, d.w * 1.2);
        const jobs = [];
        const nDeal = Math.max(v.my.hand.length, v.op.hand.length) || R.HAND;      
        for (let i = 0; i < nDeal; i++) { jobs.push(T(i * 90).then(() => fly(null, mid(d, w), mid(hm, w), 320))); jobs.push(T(i * 90 + 45).then(() => fly(null, mid(d, w), mid(ho, w * 0.7), 320, false, 'op'))); }
        await Promise.all(jobs);
        dealHold = ev.indexOf(x) < ev.length - 1;     
        if (v.my.gem || v.op.gem) R.GEMS.forEach(g => [false, true].forEach(big => { const im = new Image(); im.src = pic(tokP(g), big); }));      
        V = v; mode = { k: 'idle' }; render();
        hand = v.my.hand.slice(); dis = v.discard.slice(); oh = opEnd.slice(); dn = v.deckN;
        $('.cbhand').querySelectorAll('.cbc').forEach((c, i) => { c.classList.add('new'); c.style.animationDelay = (i * 50 * SPEED) + 'ms'; });
        await T(380);
      } else if (x.e === 'turn') {
        await banner('ターン ' + x.n, x.n >= ((v && v.turns) || R.TURNS) ? '最後の勝負！' : '', 800);
      } else if (x.e === 'pre') {                      
        se('magic'); await banner(kmN(x.type, x.tok) + 'の効果', x.me ? '使うか選んでね' : `${WHO()}が使うか選ぶよ`, 950);      
      } else if (x.e === 'set') {
        se('set');
        if (x.me) {                                    
          const c = hand.find(q => q.u === x.u);
          await fly(null, lift(cardEl('my', x.u)) || mid(handBox('my'), 60), slotBox('my'), 300);
          $('.cbslot.my').innerHTML = mySet({ u: x.u, k: c ? c.k : null, tok: c ? c.tok : 0, up: false, blind: false, open: false });
          hand = hand.filter(q => q.u !== x.u); const h = $('.cbhand').querySelector(`[data-u="${x.u}"]`); if (h) h.remove();
        } else {                                       
          const keep = new Set(opEnd.map(c => String(c.u))), hs = Array.from($('.cbohand').children);
          const h = cardEl('op', opSetU()) || hs.find(e => !keep.has(e.dataset.u)) || hs.filter(e => !e.dataset.ck).pop() || hs[hs.length - 1];      
          await fly(null, lift(h) || mid(handBox('op'), 40), slotBox('op'), 300, false, 'op'); if (h) { opOut(+h.dataset.u); reop(); } $('.cbslot.op').innerHTML = cardBtn({ u: 0, k: null }, '', '', 'op');
        }
      } else if (x.e === 'sixt') {                     
        se('magic'); await banner('6の効果', x.mine ? 'セットの前に使うか選んでね' : `${WHO()}が使うか選ぶよ`, 950);
      } else if (x.e === 'sixd' || x.e === 'p6skip') {
        if (x.e === 'p6skip' && !x.me) { toast(`${WHO()}は6の効果を使わなかったよ`, 1.8); await T(500); }      
      } else if (x.e === 'efft') {                     
        $('.cbglow').classList.remove('on');
        if (x.first) await banner('効果タイム', x.mine ? 'カードの効果を使うか選んでね' : `${WHO()}が効果を使うか選ぶよ`, 950);
        else if (x.mine) se('magic', 0.5);
      } else if (x.e === 'effd') {
         
      } else if (x.e === 'fizz') {
        toast(`${x.me ? '' : WHO() + 'の'}${x.k}の効果は使えなかったよ`, 2.2); await T(700);
      } else if (x.e === 'p6') {
        await useShow(x);                              
        if (x.me) { await peekShow('6の効果', x.k, `${WHO()}の手札に${nameOf(x.k)}があるよ`, 'op'); opSee([x.pick], x.k); reop(); flash('op:' + x.pick); }      
        else { opSee(x.six || [], '6'); reop(); const c = hand.find(q => q.u === x.pick); flash('my:' + x.pick); toast(c ? `${WHO()}が6の効果で、\nあなたの${nameOf(c.k)}を見たよ` : `${WHO()}が6を2枚見せて、\nあなたの手札を1枚見たよ`, 3.2); await T(1100); }
      } else if (x.e === 'ask5') {                     
        se('magic', 0.7);
      } else if (x.e === 'u5') {                       
        await useShow(x);
        const sd = x.me ? 'my' : 'op'; swapU[sd] = null;      
        toast(x.me ? `5の効果！\n5と${nameOf(picK(x.drop))}を捨てて、山札から1枚セットしたよ` : `${WHO()}が5の効果を使ったよ\n5と${nameOf(picK(x.drop))}を捨てて、山札から1枚`, 3);
        se('flip'); $('.cbslot.' + sd).innerHTML = cardBtn({ u: 0, k: '5' }, '', '', sd); await T(600);      
        $('.cbslot.' + sd).innerHTML = '';
        const oc = x.me ? null : $('.cbohand').querySelector(`[data-u="${x.drop.u}"]`) || $('.cbohand').lastElementChild;
        await Promise.all([fly('5', slotBox(sd), mid(disBox(), 20), 380, true, sd), fly(picK(x.drop), lift(x.me ? cardEl('my', x.drop.u) : oc) || mid(handBox(sd), x.me ? 60 : 40), mid(disBox(), 20), 380, true, sd)]);
        if (x.me) { hand = hand.filter(q => q.u !== x.drop.u); rehand(); } else { opOut(x.drop.u); reop(); }
        toDis([{ k: '5', mine: x.me }, { k: picK(x.drop), mine: x.me }]);
        redeck(-1); se('set'); await fly(null, mid(deckBox(), 40), slotBox(sd), 340, false, sd);
        $('.cbslot.' + sd).innerHTML = cardBtn({ u: 0, k: null }, '', '', sd) + (x.me ? '<span class="tag">山札から</span>' : '');
        flash('slot:' + sd);                           
        await T(250);
      } else if (x.e === 'x7') {
        await useShow(x);
        const s7 = x.me ? 'my' : 'op', hb = handBox(s7), d = deckBox(), w = x.me ? 56 : 36;
        if (x.tok) {      
          const t7 = x.drop || tokOf(x.tok) || { u: x.tok, k: '7', tok: 3 };
          modal(`<h3 class="gold">7の効果！</h3><div class="three"><span class="cbc"><img src="${pic('t7', false, s7)}" alt="${esc(nameOf('t7'))}のカード" draggable="false"></span></div>`
            + `<p>${x.me ? '7トークン（3頭分）を見せて捨てたよ' : `${esc(WHO())}が7トークン（3頭分）を見せて捨てたよ`}<br>山札から3枚引くよ</p>`, 'cbopen');
          await T(1500); closeMod();
          const oc = x.me ? null : $('.cbohand').querySelector(`[data-u="${t7.u}"]`) || $('.cbohand').lastElementChild;
          await fly('t7', lift(x.me ? cardEl('my', t7.u) : oc) || mid(hb, w), mid(disBox(), 20), 380, true, s7);
          if (x.me) { hand = hand.filter(q => q.u !== t7.u); rehand(); } else { opOut(t7.u); reop(); }
          toDis([{ k: 't7', mine: x.me }]);
          toast(x.me ? '7の効果！\n7トークン（3頭分）を捨てて、山札から3枚引いたよ' : `${WHO()}が7の効果を使ったよ\n7トークン（3頭分）を捨てて3枚引いた`, 3);
        } else {
          toast(x.me ? '7の効果！\n7を3枚戻して、新しく3枚引いたよ' : `${WHO()}が7の効果を使ったよ\n7を3枚戻して3枚引いた`, 3);
          const bk = x.me ? hand.filter(q => q.k === '7').slice(0, 3).map(q => q.u) : oh.filter(c => !opEnd.some(q => q.u === c.u)).map(c => c.u);      
          await Promise.all([0, 1, 2].map(i => T(i * 70).then(() => fly('7', lift(cardEl(s7, bk[i])) || mid(hb, w), mid(d, 36), 320, true, s7))));
          if (x.me) { hand = hand.filter(q => bk.indexOf(q.u) < 0); rehand(); } else { oh = oh.filter(c => bk.indexOf(c.u) < 0); reop(); }
          redeck(3);
        }
        redeck(-3); await Promise.all([0, 1, 2].map(i => T(i * 70).then(() => fly(null, mid(d, 36), mid(hb, w), 320, false, s7))));
        if (!x.me) { oh = opEnd.slice(); reop(); }
        if (x.me && x.drew) { hand = hand.concat(x.drew.map(c => ({ u: c.u, k: c.k }))); rehand(x.drew.map(c => c.u)); flash(...x.drew.map(c => 'my:' + c.u)); await T(420); }      
      } else if (x.e === 'x7r') {                      
        await useShow(x);
        const sd = x.me ? 'my' : 'op';
        const tw7 = x.drop.tok || 0, ks7 = tw7 ? ['t7'].concat(Array.from({ length: x.show.length - 1 }, () => '7')) : ['7', '7', '7', '7'];      
        modal(`<h3 class="gold">7の効果！強さ逆転</h3><div class="three four">${ks7.map(k => `<span class="cbc"><img src="${pic(k, false, sd)}" alt="${esc(nameOf(k))}のカード" draggable="false"></span>`).join('')}</div>`
          + `<p>${tw7 ? `${x.me ? '' : esc(WHO()) + 'が'}7トークン（3頭分）と7で4枚ぶん見せて、7トークンを捨てたよ` : x.me ? '手札の7を4枚見せて、1枚捨てたよ' : `${esc(WHO())}が手札の7を4枚見せて、1枚捨てたよ`}<br><b>この対戦が終わるまで、数字の強さが逆になるよ</b></p><p class="rvord">7＞6＞5＞4＞3＞2＞1<small>神様馬・幻の馬は一番強いまま</small></p>`, 'cbopen');
        await T(2000); closeMod();
        const oc = x.me ? null : $('.cbohand').querySelector(`[data-u="${x.drop.u}"]`) || $('.cbohand').lastElementChild;
        await fly(picK(x.drop), lift(x.me ? cardEl('my', x.drop.u) : oc) || mid(handBox(sd), x.me ? 60 : 40), mid(disBox(), 20), 380, true, sd);
        if (x.me) { hand = hand.filter(q => q.u !== x.drop.u).map(q => (x.show.indexOf(q.u) >= 0 ? Object.assign({}, q, { seen: true }) : q)); rehand(); } else { opOut(x.drop.u); opSee(x.show, '7'); reop(); }
        toDis([{ k: picK(x.drop), mine: x.me }]);
        await banner('強さ逆転！', '7＞6＞5＞4＞3＞2＞1（この対戦が終わるまで）', 1500);
      } else if (x.e === 'x3') {                       
        const hm = handBox('my'), ho = handBox('op'), tk = x.take.k;
        await useShow(x);
        
        const ks3 = x.three.length < 3 ? x.three.map(u => (u === x.give.u ? '3' : 't3')) : ['3', '3', '3'];      
        modal(`<h3 class="gold">3の効果！</h3><div class="three">${ks3.map(k => `<span class="cbc"><img src="${pic(k, false, x.me ? 'my' : 'op')}" alt="${esc(nameOf(k))}のカード" draggable="false"></span>`).join('')}</div><p>${x.three.length < 3 ? (x.me ? '3トークン（2頭分）と3で3枚ぶん見せたよ' : `${esc(WHO())}が3トークン（2頭分）と3で3枚ぶん見せたよ`) : x.me ? '手札の3を3枚見せたよ' : `${esc(WHO())}が手札の3を3枚見せたよ`}<br>${x.me ? `その1枚と、${esc(WHO())}の手札の1枚を交換！` : 'その1枚と、あなたの手札の1枚を交換！'}</p>`, 'cbopen');
        await T(1700); closeMod();
        if (x.me) {
          await peekShow('3の効果：交換！', tk, `${WHO()}の手札から${nameOf(tk)}をもらったよ（3を1枚渡した）`, 'op');
          await Promise.all([fly('3', lift(cardEl('my', x.give.u)) || mid(hm, 56), mid(ho, 36), 400, false, 'op'), fly(tk, lift(cardEl('op', x.take.u)) || mid(ho, 36), mid(hm, 56), 400)]);
          opOut(x.take.u); oh = oh.concat([{ u: x.give.u, k: '3' }]); reop();
          hand = hand.filter(q => q.u !== x.give.u).map(q => (x.three.indexOf(q.u) >= 0 ? Object.assign({}, q, { seen: true }) : q)).concat([{ u: x.take.u, k: tk, seen: true }]);
          rehand([x.take.u]); flash('my:' + x.take.u);      
        } else {
          toast(`${WHO()}が3の効果を使ったよ\nあなたの${nameOf(tk)}と3を交換した`, 3.4);
          await Promise.all([fly(tk, lift(cardEl('my', x.take.u)) || mid(hm, 56), mid(ho, 36), 400, false, 'op'), fly('3', lift(cardEl('op', x.give.u)) || mid(ho, 36), mid(hm, 56), 400)]);
          opOut(x.give.u); opSee(x.three, '3'); oh = oh.concat([{ u: x.take.u, k: tk }]); reop();
          hand = hand.filter(q => q.u !== x.take.u).concat([{ u: x.give.u, k: '3' }]);
          rehand([x.give.u]); flash('my:' + x.give.u);
        }
        await T(500);
      } else if (x.e === 'first') {
        se('flip');
        $('.cbslot.' + (x.me ? 'my' : 'op')).innerHTML = cardBtn({ u: 0, k: '4' }, '', '', x.me ? 'my' : 'op') + '<span class="tag">4の効果</span>';
        flash('slot:' + (x.me ? 'my' : 'op'));        
        if (v && v.pend && v.pend.type === 'swap') tagTo(x.me ? 'op' : 'my', x.me ? '交換中' : '交換する');      
        await useShow(x);                              
      } else if (x.e === 'first2') {
        se('flip');
        $('.cbslot.my').innerHTML = cardBtn({ u: 0, k: '4' }, ''); $('.cbslot.op').innerHTML = cardBtn({ u: 0, k: '4' }, '', '', 'op');
        flash('slot:my', 'slot:op');
        await useShow(x);                              
      } else if (x.e === 'swap') {
        se('set');
        const sd = x.me ? 'my' : 'op', hb = handBox(sd), su = x.me ? x.u : opSetU();      
        const os = $('.cbslot.' + sd + ' .cbc'), sb = slotBox(sd); if (os) os.style.visibility = 'hidden';
        await fly(null, sb, mid(hb, x.me ? 56 : 36), 300, false, sd);
        const c = x.me ? hand.find(q => q.u === x.u) : null;
        await fly(null, lift(cardEl(sd, su)) || mid(hb, x.me ? 56 : 36), slotBox(sd), 300, false, sd);      
        if (!x.me) { const bu = P && P.op.set ? P.op.set.u : null, bc = bu == null ? null : opEnd.find(q => q.u === bu) || { u: bu, k: null }; opOut(su); if (bc) oh = oh.concat([bc]); reop(); }      
        swapU[sd] = x.me ? x.u : (v && v.op.set ? v.op.set.u : null);      
        $('.cbslot.' + sd).innerHTML = x.me ? mySet({ u: x.u, k: c ? c.k : null, tok: c ? c.tok : 0, up: false, blind: false, open: false, sw: 1 }) : cardBtn({ u: 0, k: null }, '', '', sd) + '<span class="tag">交換でセット</span>';
        if (x.me) { const bk = v.my.hand.find(q => q.u === x.back) || (P && P.my.set && P.my.set.u === x.back ? { u: x.back, k: P.my.set.k, tok: P.my.set.tok } : null); hand = hand.filter(q => q.u !== x.u); if (bk) hand.push(Object.assign({ u: bk.u, k: bk.k, seen: !!bk.seen }, bk.tok ? { tok: bk.tok } : {})); rehand(bk ? [bk.u] : null); flash('slot:my', bk ? 'my:' + bk.u : null); }      
        else { flash('slot:op'); toast(`${WHO()}が4の効果で、\nセットしたカードを手札と交換したよ`, 2); }      
        if (!x.me || tlRoom()) await T(1200);          
      } else if (x.e === 'open') {
        hush(); toastOff();                            
        await openShow(x, !!(v && v.rv));
      } else if (x.e === 'k') {
        await useShow(x);
        if (x.me) { await peekShow(`${kmN('k', x.tok)}の効果`, x.k, `${WHO()}の手札に${nameOf(x.k)}があるよ`, 'op'); opSee([x.pick], x.k); reop(); flash('op:' + x.pick); }      
        else { const c = hand.find(q => q.u === x.pick); flash('my:' + x.pick); toast(c ? `${WHO()}が${kmN('k', x.tok)}の効果で、\nあなたの${nameOf(c.k)}を見たよ` : `${WHO()}が${kmN('k', x.tok)}の効果で、\nあなたの手札を1枚見たよ`, 3.2); await T(1100); }
      } else if (x.e === 'm') {
        await useShow(x);
        toast(x.me ? `${kmN('m', x.tok)}の効果！\n${x.drop.map(c => nameOf(c.k)).join(' と ')}を捨てて、${x.n}枚引いたよ` : `${WHO()}が${kmN('m', x.tok)}の効果を使ったよ\n${x.drop.map(c => nameOf(c.k)).join(' と ')}を捨てて、${x.n}枚引いた`, 3.2);
        const sd = x.me ? 'my' : 'op', hb = handBox(sd), d = deckBox(), w = x.me ? 56 : 36;
        await Promise.all(x.drop.map((c, i) => T(i * 80).then(() => fly(c.k, lift(cardEl(sd, c.u)) || mid(hb, w), mid(disBox(), 20), 360, true, sd))));
        if (x.me) { hand = hand.filter(q => !x.drop.some(c => c.u === q.u)); rehand(); } else { x.drop.forEach(c => opOut(c.u)); reop(); }
        toDis(x.drop.map(c => ({ k: c.k, mine: x.me })));
        redeck(-x.n); await Promise.all(Array.from({ length: x.n }, (_, i) => T(i * 80).then(() => fly(null, mid(d, 36), mid(hb, w), 320, false, sd))));
        if (!x.me) { oh = opEnd.slice(); reop(); }
        if (x.me && x.drew) { hand = hand.concat(x.drew.map(c => ({ u: c.u, k: c.k }))); rehand(x.drew.map(c => c.u)); flash(...x.drew.map(c => 'my:' + c.u)); }      
        await T(250);
      } else if (x.e === 'kskip' || x.e === 'mskip') {
        if (!x.me) { toast(`${WHO()}は効果を使わなかったよ`, 1.8); await T(500); }
      } else if (x.e === 'rev') {                      
        hush(); await useShow(x);
        const tr = x.drop.tok ? tokP(x.k) : null;      
        modal(`<h3 class="gold">${esc(x.k)}の効果！</h3><div class="three">${(tr ? [x.k, tr] : [x.k, x.k, x.k]).map(k => `<span class="cbc"><img src="${pic(k, false, x.me ? 'my' : 'op')}" alt="${esc(nameOf(k))}のカード" draggable="false"></span>`).join('')}</div>`
          + (tr ? `<p>${x.me ? '' : esc(WHO()) + 'が'}場の${esc(x.k)}と${esc(nameOf(tr))}（2頭分）で3枚ぶん見せたよ<br>${esc(nameOf(tr))}を捨てて、${esc(toName(x.beat))}逆転！</p>`
            : `<p>${x.me ? '' : esc(WHO()) + 'が'}${esc(x.k)}を3枚（場の1枚 ＋ 手札の2枚）見せたよ<br>手札の${esc(x.k)}を1枚捨てて、${esc(toName(x.beat))}逆転！</p>`), 'cbopen');
        await T(1700); closeMod();
        const oc = x.me ? null : $('.cbohand').querySelector(`[data-u="${x.drop.u}"]`) || $('.cbohand').lastElementChild;
        await fly(picK(x.drop), lift(x.me ? cardEl('my', x.drop.u) : oc) || mid(handBox(x.me ? 'my' : 'op'), x.me ? 60 : 40), mid(disBox(), 20), 380, true, x.me ? 'my' : 'op');
        if (x.me) { hand = hand.filter(q => q.u !== x.drop.u).map(q => (x.show.indexOf(q.u) >= 0 ? Object.assign({}, q, { seen: true }) : q)); rehand(); } else { opOut(x.drop.u); opSee(x.show, x.k); reop(); }
        toDis([{ k: picK(x.drop), mine: x.me }]);
        await T(200);
      } else if (x.e === 'revskip') {
        hush();
        if (!x.me) { toast(`${WHO()}は逆転勝利を使わなかったよ`, 1.8); await T(500); }
      } else if (x.e === 'fin') {                      
        const mk = kIn('my'), ok = kIn('op'), won = x.res === 'win';
        $('.cbpips[data-p=op]').innerHTML = pips(x.wins[1], turnsOf()); $('.cbpips[data-p=my]').innerHTML = pips(x.wins[0], turnsOf());
        se(won ? 'win' : 'lose');
        await banner(x.rev ? (won ? '逆転勝利！' : '逆転負け…') : (won ? '勝ち！' : '負け…'), mk && ok ? (won ? `${nameOf(mk)}が${nameOf(ok)}に勝ったよ` : `${nameOf(ok)}が${nameOf(mk)}に勝ったよ`) : '', 1300);
      } else if (x.e === 'clear') {                    
        const ka = kIn('my'), kb = kIn('op'), d = mid(disBox(), 20), jobs = [];
        if ($('.cbslot.my .cbc')) jobs.push(fly(ka, slotBox('my'), d, 380, true));
        if ($('.cbslot.op .cbc')) jobs.push(fly(kb, slotBox('op'), d, 380, true, 'op'));
        $('.cbslot.my').innerHTML = ''; $('.cbslot.op').innerHTML = '';
        await Promise.all(jobs);
        toDis((v.me === 0 ? [{ k: ka, mine: true }, { k: kb, mine: false }] : [{ k: kb, mine: false }, { k: ka, mine: true }]).filter(c => c.k));      
      } else if (x.e === 'gem') {                     
        const gm = GEMS[x.g], c = x.c, w = c.tok || 1, sd = x.me ? 'my' : 'op';
        se('magic');
        if (x.me) {
          const sl = $(`.cbgem .g[data-g="${x.g}"]`); if (sl) { sl.classList.remove('can'); sl.classList.add('pop'); }
          const from = sl ? box(sl) : mid(handBox('my'), 60);
          await fly(picK(c), from, mid(handBox('my'), 60), 460);
          hand = hand.concat([{ u: c.u, k: c.k, tok: c.tok }]); rehand([c.u]); flash('my:' + c.u);      
          await banner(`${gm.n}！`, `${gm.t}${headOf(w)}が手札に来たよ\nこのターンだけ`, 1300);
        } else {
          const og = $('.cbopp .ogem');
          await fly(picK(c), og ? box(og) : mid(handBox('op'), 40), mid(handBox('op'), 40), 420, false, sd);
          oh = oh.concat([{ u: c.u, k: c.k, tok: c.tok }]); reop();
          await banner(`${WHO()}が${gm.n}を使った！`, `${gm.t}${headOf(w)}が${WHO()}の手札に`, 1300);
        }
      } else if (x.e === 'tokgone') {                 
        if (x.me) {
          x.u.forEach(u => { const el = $('.cbhand').querySelector(`[data-u="${u}"]`); if (el) el.classList.add('gone'); });
          toast('トークンはこのターンだけ…\n消えたよ', 1.8);
          await T(600);
          hand = hand.filter(q => x.u.indexOf(q.u) < 0); rehand();
        } else { oh = oh.filter(c => x.u.indexOf(c.u) < 0); reop(); }
      } else if (x.e === 'end') {
        
        
        V = v; keepMode(); render();
        if (x.early) await banner('決着！', `${x.wins[0] > x.wins[1] ? 'あなた' : WHO()}の勝ちが決まったよ（残りのターンでは追いつけない）`, 1500);      
        await endShow(x);
      }
    }
  }
  
  async function endShow(x) {
    if (qRun) return qEndShow(x);                      
    ended = true;
    const head = x.res === 'win' ? 'あなたの勝ち！' : x.res === 'lose' ? 'あなたの負け…' : '同点！';
    se(x.res === 'win' ? 'fanfare' : x.res === 'lose' ? 'over' : 'even');
    modal(`<h3 class="gold">${head}</h3><div class="sc">${x.wins[0]} － ${x.wins[1]}<small>あなた － ${esc(WHO())}（勝った数）${x.early ? `<br>${x.early}ターン目で決着！` : ''}</small></div><div class="gift"></div><div class="gift2" style="min-height:20px;font-size:12.5px;color:#d9c08c"></div>`
      + '<div class="col"><button type="button" class="cbb" data-cb="again">もう 1回</button><button type="button" class="cbb dk" data-cb="menu">メニューへ</button></div>', 'cbend');
    goneNote();      
    const no = gameNo, r = await (ends.shift() || settle(x.res)), g = $('.cbend .gift');      
    if (!g || no !== gameNo) return;
    
    let h = '';
    if (x.res === 'win') {
      const nx = r.cpu ? Math.min.apply(null, TK_BONUS.map(t => t[0] - r.streak % t[0])) : 0;
      h = `<div><b>${r.streak}連勝中！</b>` + (r.cpu ? `　あと${nx}勝で調査隊切符` : '') + '</div>';
    } else if (x.res === 'lose') h = '<div>連勝は0に戻ったよ。もう1回やってみよう！</div>';
    else h = `<div>${st.streak > 0 ? `同点なので連勝（${st.streak}連勝）はそのまま` : '同点！もう1回やってみよう！'}</div>`;
    if (r.nt) h += ntHtml(r.nt);      
    else if (r.ntNo) h += NT_NO;
    
    
    const now = `（今 ${r.coins}枚${r.full ? `：${COIN.max}枚まで` : ''}）`;
    
    
    
    if (r.mult) h += `<div class="cbctn" role="status" aria-label="バトルコイン増幅チケット ×${r.mult} バトルコイン ${r.boost}枚"><img src="tk_coin_s.webp" alt=""><span>増幅チケット ×${r.mult}！</span>${COINI}<b>＋${r.boost}枚</b></div>`;      
    else if (r.ctUsed && x.res !== 'win') h += `<div class="qctl"><img src="tk_coin_s.webp" alt="">増幅チケット ×${r.ctUsed}<span>（使ったよ・${x.res === 'lose' ? '負け' : '同点'}なので増幅はなし）</span></div>`;      
    if (r.cb || r.tkGot) h += `<div class="cbsbn" role="status" aria-label="${r.streak}連勝ボーナス${r.cb ? ` バトルコイン ${r.cb}枚` : ''}${r.tkGot ? ` 調査隊切符 ${r.tkGot}枚` : ''}"><i aria-hidden="true">🔥</i><span>${r.streak}連勝ボーナス！</span>${r.cb ? `${COINI}<b>＋${r.cb}枚</b>` : ''}${r.tkGot ? `${TKI}<b>＋${r.tkGot}枚</b>` : ''}</div>`;
    
    if (r.pt) h += `<div class="cbptn" role="status" aria-label="コンピュータに${r.cps}連勝ポイント ${r.pt}P"><i aria-hidden="true">🎁</i><span>コンピュータに${r.cps}連勝！</span><b>＋${r.pt.toLocaleString('ja-JP')}P</b></div>`;
    if (r.tk) h += `<div class="cbtkl">${TKI}` + (r.tkGot ? `調査隊切符は今 ${r.tks}枚` + (r.tkGot < r.tk ? `（${QT.max}枚までなので${r.tkGot}枚だけ）` : '') : `調査隊切符はいっぱい（${QT.max}枚）なので、今回は増えなかったよ`) + '</div>';
    h += msHtml(r.ms);
    if (r.coin) h += `<div class="cbcl">${COINI}<b>バトルコイン ＋${r.coin}枚</b>${now}</div>`;      
    g.innerHTML = h;
    if (g.querySelector('.cbntk') || g.querySelector('.cbmsn') || g.querySelector('.cbsbn') || g.querySelector('.cbptn') || g.querySelector('.cbctn')) se('magic', 0.7);
    if (r.cpu && x.res !== 'lose' && r.cps > 0) { const g2 = $('.cbend .gift2'), nx = ptNext(r.cps); if (g2) g2.textContent = `🎁 コンピュータに${r.cps}連勝中・あと${nx[0]}勝で${nx[1].toLocaleString('ja-JP')}P`; }      
    goneNote();      
  }
  
  function goneNote() {
    if (!gone) return;
    const g2 = $('.cbend .gift2'), b = $('.cbend [data-cb=again]');
    if (b) b.disabled = true;
    if (g2) g2.textContent = gone + '（もう1回はできないよ）';
  }
  function again() {
    if (!match || !ended || gone) return;
    const g2 = $('.cbend .gift2'), b = $('.cbend [data-cb=again]');
    if (match.kind !== 'cpu') { if (b) b.disabled = true; if (g2) g2.textContent = `${WHO()}を待っているよ…`; }
    match.again();
  }
  
  function leave(count) {
    const m = match; match = null; queue = []; GEN += 1;      
    if (m) { if (count && !ended && !fin && V && !qRun) { st.lose += 1; st.streak = 0; msRoll(); if (m.kind === 'cpu') { st.cps = 0; st.ms.cpu = 0; } save(); } try { m.leave(); } catch (e) {   } }      
    fin = false; ends = []; gone = '';
    if (m && m.kind === 'net' && st && st.netp && (count || !st.netp.paid)) { st.netp = null; save(); }      
    if (st && st.ms && st.ms.live) { st.ms.live = ''; save(); }      
    V = null; ended = false; closeMod();
    qRun = null; if (scr.game) scr.game.classList.remove('qm');      
  }

  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  const QG = [[0.50, 0.80, 0.74], [0.52, 0.80, 0.76], [0.50, 0.80, 0.74], [0.50, 0.81, 0.70], [0.52, 0.80, 0.74], [0.50, 0.80, 0.74], [0.50, 0.76, 0.80], [0.50, 0.80, 0.74], [0.50, 0.81, 0.76], [0.50, 0.80, 0.80], [0.50, 0.81, 0.72], [0.50, 0.81, 0.78]];
  const QFOOT = 1 / 1.42;
  
  const QMAP = [[135, 1376], [773, 1342], [779, 1087], [145, 1096], [157, 877], [776, 868], [791, 641], [171, 631], [140, 418], [773, 419], [796, 213], [146, 199]];
  const QUEST = [
    
    
    
    ['若草の原', '若草の鈴駒', '鈴駒', 1, 10, {}, ['「ふぅ、ここでひと休み……」　チリン♪', 'チリンチリンッ！　ダダダッ！　「わっ、子馬がこっちに！」'], 2],
    ['風見峠', '風見峠の疾風', '疾風', 2, 20, {}, ['バタバタバタッ！　「すごい風だ。……坂の上に馬？」', 'ビュンッ！　「早い！こいつも敵か！」'], 2],
    ['茨の森', '茨鎧の森番', '森番', 3, 30, {}, ['ザク、ザク……。　「茨で行き止まりか。」', 'ガサ……ガサッ。　「ん？　茨が動いたぞ。」', 'ブルルッ！　「森番だ！　その茨、鎧だったのか！」'], 3],
    ['鉄門の関所', '鉄門の関守', '関守', 4, 40, {}, ['ジャラララ……。　「よし、門が開くぞ！」', 'ギギギ……ガシャン！　門の奥から、カツン……カツン……ダンッ！', '関守のひと踏みで、門の鎖が揺れる。　「明らかに今までより強そうだ！」'], 3],
    ['霧鏡の湖', '霧鏡の湖霊', '湖霊', 4, 50, { 4: ['1'] }, ['ヒュゥゥ……。霧の奥で、ぴちゃん。……ぴちゃん。　「水面に、馬が映ってる。」', 'そっと振り向く。　「……誰もいない。」', '背後で、ちゃぷ……。すぐ後ろで、ポチャン、、、すぐ後ろに何かいる…ブルルッ！　「……湖霊だ！」'], 3],
    ['刻砂の王墓', '刻砂の時守', '時守', 4, 80, { 4: ['1', '1'] }, ['ヒュオォ……。振り返ると、足跡が砂に消えていく。　「砂の王国……？　さっきもこの門を通ったぞ。」', '王墓の奥で、コン……コン……。大砂時計のガラスが内側から鳴る。　「なんだ、あれ……。砂が上に落ちてる？」', '――ドゴォンッ！　真横で砂が噴き上がり、黄金の馬が飛び出す！　「うわっ！　刻砂の時守だ！」'], 3],
    ['雷鳴峡', '雷鳴峡の迅雷', '迅雷', 5, 100, { 4: ['2', '2'], 5: ['2', '2'] }, ['ハァ……ハァ……。震える足で、吊り橋を踏む。ギシッ。　「やっと六戦……。少し、息を――」', 'ズドォン！ズドォンン！！ズドォン！そこらじゅうに落雷が落ちている…ズドドドォンッ！！　「うわっ！」', 'キィィン……。爆煙が晴れる。パチッ。青い火花が、たてがみを走る。　「……雷鳴峡の迅雷だ！」'], 3],
    ['氷晶砦', '氷晶砦の守将', '守将', 5, 130, { 5: ['2', '2', '2'] }, ['ヒュウゥ……。　「寒っ。息が真っ白だ。」', '門の裏で何かが。ズン、ズン…。ズシィンッ！「自分の足元まで揺れてるぞ……。」', '守将が頭をかがめて門をくぐる。蹄から足元へ、ピキピキピキッ！　「靴の先が凍っている！とてつもない大きさだ！」'], 3],
    ['紅蓮の鍛冶場', '紅蓮の鉄槌', '鉄槌', 6, 160, { 5: ['1', '1'], 6: ['1', '1'] }, ['カーン……カーン……。　「炉の奥で、誰かが鉄を打ってる。」', 'カン、カン、カカカンッ！　音が止まった…？火の向こうで、蹄が鉄をこする。ギリッ……。　「……来る。」', 'ガァンッ！　鉄床を蹴り、火花の幕を突き破って突進してくる！　「紅蓮の鉄槌だ！　来るぞ！」'], 3],
    ['星月の回廊', '星月の天馬', '天馬', 6, 190, { 5: ['1', '1', '1'], 6: ['1', '1', '1'] }, ['ふわり。　「白い羽……どこから？」', '夜空の星が、すうっと動く。　「あの星座、翼だ……！」', 'ファサ……バサッ、バサァッ！　風が頬を打つ。青い石床に、蹄がカツン。　「天馬が目の前に、こんなにデカいのか！」'], 3],
    ['黒曜の天文台', '黒曜の覇王', '覇王', 6, 220, { 5: ['1', 'k'], 6: ['1', 'k'] }, ['ギィ……クルクルクルッ。　「天球儀が、勝手に……！」', 'キリ……キリキリキリッ！　カチッ、カチッ、カチン！　金の輪が一直線に重なる。　「あれは…王冠？」', 'コツ……コツ……。紫水晶が低くうなる。ヴゥゥン……。ダンッ！　王冠の馬が光の中へ踏み出す。　「こいつが、黒曜の覇王か！」'], 3],
    ['日蝕の玉座', '日蝕の薔薇女王', '薔薇女王', 6, 250, { 4: ['1', 'k'], 5: ['1', 'k'], 6: ['1', 'k'] }, ['ギィィ……。　「ここが、最後の玉座か。」', 'ザワ……ザワザワッ。薔薇が一斉に揺れる。玉座の陰から、羽のこすれる音。ファサ……。　「……そこにいるのか。」', '一瞬、静まり返る。――バサァァッ！！　黒い翼が花びらを払い、女王の蹄が最後の一段を降りる。　薔薇女王「十一勝、お見事。あと一勝、取れるかしら？」', 'シャッ！　カードを構える。　「お前が最後だ！行くぞ！」'], 3]
  ].map(([a, n, s, w, c, rig, say, en], i) => ({ lv: i + 1, a: a, n: n, s: s, w: w, c: c, rig: rig, say: say, en: en, g: QG[i], m: QMAP[i] }));
  const QN = QUEST.length;
  const qp2 = n => String(n).padStart(2, '0');
  const qF = lv => `cb_q_f${qp2(lv)}.webp`, qE = lv => `cb_q_e${qp2(lv)}.webp`, qHL = lv => `cb_q_hl${qp2(lv)}.webp`;      
  const qTier = lv => (lv >= 10 ? 3 : lv >= 6 ? 2 : 1);      
  
  
  
  
  
  
  
  
  
  
  
  const QS_SR = 44100;
  const QSND = [
    { b: { ls: 132300, le: 438795 }, s: [{}], t: [null, 0] },                                  
    { b: { ls: 26901, le: 531405 }, s: [{}, {}], t: [0, 1] },                                  
    { b: { len: 352297 }, s: [{}, {}, { d: 0.8 }], t: [0, 1, 2] },                             
    { b: { ls: 372646, le: 712216 }, s: [{}, {}, {}], t: [2, 0, 1] },                          
    { b: { len: 353682 }, s: [{}, {}], t: [null, 0, 1] },                                      
    { b: { len: 352800 }, s: [{}, {}], t: [0, 0, 1] },                                         
    { b: { len: 353259 }, s: [{}], t: [null, 0, 0] },                                          
    { b: { len: 351477 }, s: [{}, {}], t: [null, 0, 1] },                                      
    { b: { ls: 0, le: Infinity }, s: [{}, {}], t: [null, 0, 1] },                              
    { b: { ls: 371971, le: 587387 }, s: [{}, {}], t: [null, 0, 1] },                           
    { b: { len: 1904321 }, s: [{}, {}], t: [0, 0, 1] },                                        
    { b: { len: 1839784, vol: 0.8 }, s: [{}, {}, { k: true }], t: [0, 1, 2, null] }            
  ];
  const QBG = QSND.map((x, i) => Object.assign({ file: `cb_q_bgm${qp2(i + 1)}.mp3`, vol: x.b.vol || 0.45, fin: 0.6, fout: 0.6 },
    x.b.len != null ? { pre: 0.5, len: x.b.len / QS_SR } : { ls: x.b.ls / QS_SR, le: x.b.le / QS_SR, at: 0 }));
  const qaFile = (lv, k) => `cb_q_se${qp2(lv)}${['a', 'b', 'c'][k]}.mp3`;      
  const qa = { lv: 0, buf: {}, cur: null, kept: [] };      
  const qaLog = (...a) => { const L = CBApp._sl; if (Array.isArray(L)) L.push(a); };      
  
  function qaLoad(lv) {
    const A = QSND[lv - 1], c = A && seOn() && typeof fetch === 'function' ? actx() : null;
    if (!c) return Promise.resolve();
    if (qa.lv !== lv) { qa.lv = lv; qa.buf = {}; }
    return Promise.all(A.s.map((x, k) => {
      const f = qaFile(lv, k);
      if (!qa.buf[f]) qa.buf[f] = fetch(f).then(r => (r.ok ? r.arrayBuffer() : null)).then(b => (b ? new Promise(ok => { try { const q = c.decodeAudioData(b, ok, () => ok(null)); if (q && q.catch) q.catch(() => ok(null)); } catch (e) { ok(null); } }) : null)).catch(() => null);
      return qa.buf[f];
    }));
  }
  
  function qaWait(p, ms, fn) { let done = false; const go = () => { if (!done) { done = true; fn(); } }; p.then(go, go); later(go, ms); }
  
  function qaPlay(i) {
    if (!qs) return;
    const lv = qs.lv, A = QSND[lv - 1], k = A ? A.t[i] : null;
    if (k != null && i > 0 && A.t[i - 1] === k) { qaLog('cont', qaFile(lv, k), i); return; }      
    qaStop(0.05);
    if (k == null || !seOn()) return;
    const c = actx(); if (!c) return;
    const x = A.s[k], f = qaFile(lv, k), me = { f: f, keep: !!x.k, s: null, g: null, at: c.currentTime + (x.d || 0), t0: 0, dead: false };
    qa.cur = me;
    (qa.lv === lv && qa.buf[f] ? qa.buf[f] : qaLoad(lv).then(() => qa.buf[f])).then(b => {
      if (me.dead || !b || !seOn() || !qs || qs.lv !== lv || qs.step === 'go' || screen !== 'qf') return;      
      try {
        const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = 0.9; s.connect(g); g.connect(c.destination);
        s.onended = () => { if (qa.cur === me) qa.cur = null; qa.kept = qa.kept.filter(z => z !== me); try { s.disconnect(); g.disconnect(); } catch (e) {   } };
        me.t0 = Math.max(c.currentTime, me.at); s.start(me.t0); me.s = s; me.g = g; qaLog('play', f, i, x.d || 0, me.keep);
      } catch (e) {   }
    });
  }
  
  
  
  
  
  function qaStop(fade, all) {
    const c = snd.ac, f = fade == null ? 0.05 : fade;
    const cut = o => {
      o.dead = true; if (!o.s || !c) return;
      const n = c.currentTime;
      if (n < o.t0) {      
        qaLog('drop', o.f);
        try { o.g.gain.cancelScheduledValues(n); o.g.gain.setValueAtTime(0, n); o.g.gain.value = 0; } catch (e) {   }
        try { o.s.onended = null; o.s.stop(); } catch (e) {   }
        try { o.s.disconnect(); o.g.disconnect(); } catch (e) {   }
        return;
      }
      qaLog('cut', o.f, f);
      try { o.g.gain.cancelScheduledValues(n); o.g.gain.setValueAtTime(o.g.gain.value, n); o.g.gain.linearRampToValueAtTime(0, n + f); o.s.stop(n + f + 0.02); }
      catch (e) { try { o.s.stop(); } catch (e2) {   } }
    };
    if (qa.cur) { if (qa.cur.keep && !all) qa.kept.push(qa.cur); else cut(qa.cur); qa.cur = null; }
    if (all) { qa.kept.forEach(cut); qa.kept = []; }
  }
  let qRun = null;              
  let lostQ = false;            
  let qs = null;                
  let qNew = 0;                 
  let qPop = 0;                 
  const qRoll = () => { const k = monthKey(); if (k <= st.q.m) return false; st.q = { m: k, clr: 0 }; save(); return true; };      
  const qOpen = () => Math.min(QN, st.q.clr + 1);              
  
  
  
  
  
  
  
  
  const QT = { max: 15, ms: 1800000 };      
  const QTM = () => Math.round(QT.ms / 60000);      
  const TKP = 'cb_q_tk.webp', TKI = `<img class="tki" src="${TKP}" alt="">`;      
  let qtTick = 0;                                      
  
  const QTG = { cut: [0, 24.616, 29.18, 33.768, 38.379, 44.364, 50.419, 55.17, 59.851, 64.718, 70.89, 77.038, 81.858, 86.656, 91.476, 100], right: 20.121, mid: 30.903, ar: 7.4549 };
  const qtT = () => nowD().getTime();
  function qtNow() {                                    
    const t = qtT(); let s = st.qt;
    if (!s) { s = st.qt = { n: QT.max, at: t }; save(); }
    if (s.n >= QT.max) { s.n = QT.max; return s; }
    if (t < s.at) { s.at = t; save(); return s; }      
    const k = Math.floor((t - s.at) / QT.ms);
    if (k > 0) { s.n = Math.min(QT.max, s.n + k); s.at = s.n >= QT.max ? t : s.at + k * QT.ms; save(); }
    return s;
  }
  function qtAdd(k) { const s = qtNow(), n0 = s.n; s.n = Math.min(QT.max, s.n + Math.max(0, Math.floor(+k || 0))); if (s.n !== n0) save(); return s.n - n0; }      
  const qtLeft = () => { const s = qtNow(); return s.n >= QT.max ? 0 : Math.max(0, QT.ms - (qtT() - s.at)); };      
  function qtUse() { const s = qtNow(); if (s.n < 1) return false; if (s.n >= QT.max) s.at = qtT(); s.n -= 1; save(); return true; }      
  const mmss = ms => { const x = Math.ceil(ms / 1000); return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`; };
  const qtWait = () => `切符がたまるまであと${mmss(qtLeft())}`;
  function qtPaint() {                                  
    if (!st || !ov || !ov.classList.contains('on')) return;
    const s = qtNow(), n = s.n, g = scr.qmap && $('.qtg', scr.qmap);
    if (g && screen === 'qmap') {
      const nb = $('.n', g); if (nb.textContent !== String(n)) nb.textContent = String(n);
      $('.f', g).style.clipPath = `inset(0 ${(100 - QTG.cut[n]).toFixed(3)}% 0 0)`;
      const rc = n < QT.max ? `次の1枚まで${mmss(qtLeft())}` : ''; if ($('.rc', g).textContent !== rc) $('.rc', g).textContent = rc;
      g.setAttribute('aria-label', `調査隊切符 ${n}／${QT.max}枚${rc ? '・' + rc : ''}（タップで詳しく）`);
      const po = $('.qpo.op', scr.qmap);
      if (po) {
        const tk = $('.qpotk b', po); if (tk) tk.textContent = String(n);
        const go = $('[data-cb=qgo]', po); if (go) { go.disabled = n < 1; const w = $('small', go); if (w) w.textContent = n < 1 ? qtWait() : ''; }
      }
    }
    if (modOn()) {
      modEl.querySelectorAll('[data-qt]').forEach(b => { b.disabled = n < 1; const w = $('.qtw', b); if (w) w.textContent = n < 1 ? qtWait() : ''; });
      const ql = $('.qtl b', modEl); if (ql) ql.textContent = String(n);
      if (modEl.classList.contains('cbqtk')) { $('.qtkn b', modEl).textContent = String(n); $('.qtkr', modEl).textContent = n < QT.max ? `次の1枚まであと${mmss(qtLeft())}` : '満タン！（15枚）'; }
    }
  }
  const qtLine = lose => `<p class="qtl">${TKI}調査隊切符の残り <b>${qtNow().n}</b>枚<small>${lose ? `（もう一度挑戦は1枚・${QTM()}分で1枚たまる）` : `（連勝中は使わないよ・${QTM()}分で1枚たまる）`}</small></p>`;      
  const qtBtn = (cb, label, cls) => `<button type="button" class="cbb${cls || ''}" data-cb="${cb}" data-qt="1"${qtNow().n < 1 ? ' disabled' : ''}>${label}<small class="qtw">${qtNow().n < 1 ? qtWait() : ''}</small></button>`;      
  function qtModal(lack) {                              
    const s = qtNow();
    modal(`<div class="qtkm"><img class="tk" src="cb_q_tk.webp" alt="調査隊切符">${lack ? '<h3 class="gold">切符が足りないよ…</h3>' : ''}<p class="qtkn">調査隊切符 <b>${s.n}</b>／${QT.max}枚</p>`
      + `<p>エリアに<b>挑戦するとき 1枚</b>使うよ<br><b>連勝中は使わない</b>（負けてもう一度挑戦するときはまた 1枚）<br><b>${QTM()}分で1枚</b>たまるよ（${QT.max}枚まで）</p><p class="qtkr">${s.n < QT.max ? `次の1枚まであと${mmss(qtLeft())}` : `満タン！（${QT.max}枚）`}</p>`
      + '<div class="col"><button type="button" class="cbb dk" data-cb="modx">閉じる</button></div></div>', 'cbqtk');
  }
  
  function qRigText(cs) {
    if (!cs || !cs.length) return '';
    const n = {}; cs.forEach(k => { n[k] = (n[k] || 0) + 1; });
    const ks = Object.keys(n);
    return ks.length === 1 ? `${nameOf(ks[0])}が${n[ks[0]]}枚` : ks.map(k => nameOf(k) + (n[k] > 1 ? ` ${n[k]}枚` : '')).join(' と ');
  }
  
  function qOpt(lv, n) {
    const t = typeof CBApp._qopt === 'function' ? CBApp._qopt(lv, n) : qEasy && testOn() ? { turns: 1, hands: [['k', '1', '1', '2', '2', '3', '3'], ['7', '7', '6', '6', '4', '4', '4']] } : null;
    const o = Object.assign({}, t || { rig: [[], (QUEST[lv - 1].rig[n] || []).slice()] });
    o.gems = [R.GEMS.slice(), []]; o.gpub = false;      
    o.gused = [qRun && qRun.gu ? qRun.gu.slice() : [], []];      
    return o;
  }

  
  function showQMap() {
    pk = null; closeMod(); qs = null; qPop = 0; qaStop(0.15, true); show('qmap'); msRoll(); qRoll(); bgmTrack('main');
    $('.qtt', scr.qmap).hidden = !(testOn() && window.CBTest.qHtml);      
    const op = qOpen(), all = st.q.clr >= QN;
    const ym = st.q.m.split('-');
    $('.qmst', scr.qmap).innerHTML = `${+ym[1]}月の討伐 <b>${st.q.clr}</b>／${QN}` + (all ? '　<b>全部討伐！</b>' : '');
    $('.qmft', scr.qmap).innerHTML = `${COINI}バトルコイン <b>${st.coin}</b>枚<small>毎月1日にリセット（討伐したエリアも最初から）</small>`;
    $('.qmap', scr.qmap).innerHTML = '<img src="cb_q_map.webp" alt="決戦調査のマップ">' + QUEST.map(q => {
      const done = q.lv <= st.q.clr, open = q.lv === op && !done, lock = q.lv > op || (q.lv === op && done);
      const cls = done ? 'dn' : open ? 'op' : 'lk';
      return `<button type="button" class="qnd ${cls}${q.lv === qNew ? ' nw' : ''}" data-cb="qarea" data-lv="${q.lv}" style="--x:${q.m[0]};--y:${q.m[1]}" aria-label="レベル${q.lv} ${esc(q.a)}（${done ? '討伐済み' : open ? '挑戦できる' : 'まだ行けない'}）">`
        + `<i class="ring"></i>${lock && !done ? '<i class="lock" aria-hidden="true"></i>' : ''}${done ? '<i class="stamp" aria-hidden="true">討伐</i>' : ''}${open ? '<i class="go" aria-hidden="true">挑戦！</i>' : ''}</button>`;
    }).join('');
    qMapLayout(); qtPaint();      
    if (qNew) {
      const q = QUEST[qNew - 1]; qNew = 0;
      if (q && q.lv <= QN) { se('unlock'); toast(`🔓 レベル${q.lv}「${q.a}」が開いたよ！`, 2.6); }
    }
    if (lostQ) { lostQ = false; toast('前の決戦調査は戦の途中で終わったので、\n調査は失敗になったよ', 3.2); }
  }
  
  function qMapLayout() {
    if (screen !== 'qmap') return;
    const w0 = $('.qmw', scr.qmap), m = $('.qmap', scr.qmap), g = $('.qtg', scr.qmap), r = w0.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const w = Math.floor(Math.min(r.width - 8, (r.height - 6) / (1536 / 1024 + 1 / QTG.ar)));      
    m.style.width = w + 'px'; m.style.height = Math.round(w * 1536 / 1024) + 'px'; m.style.setProperty('--u', (w / 1024).toFixed(5) + 'px');
    if (g) { g.style.width = w + 'px'; g.style.height = (w / QTG.ar).toFixed(2) + 'px'; }
    qPopPlace();
  }
  
  
  function qArea(lv) {
    const q = QUEST[lv - 1]; if (!q || screen !== 'qmap') return;
    if (qRoll()) showQMap();      
    const m = $('.qmap', scr.qmap);
    if (qPop === lv && $('.qpo', m)) { se('tap', 0.5); return qPopClose(); }      
    const done = lv <= st.q.clr, open = lv === qOpen() && !done, go = done || open;      
    se('tap', go ? 1 : 0.6);
    const ns = Object.keys(q.rig), rig = ns.length ? q.rig[ns[0]] : null;      
    const body = (done ? `<p class="qpoi"><b>討伐済み！</b>　<b>${q.w}連勝</b>でもう一度討伐<small>討伐のバトルコインは毎月 1回目だけ（決戦調査ミッションは数えるよ）</small></p>`
      : !open ? `<p class="qpoi">🔒 レベル${lv - 1}「${esc(QUEST[lv - 2].a)}」を<br>討伐すると行けるよ</p>`
        : `<p class="qpoi"><b>${q.w}連勝</b>で討伐！　${COINI}<b>${q.c}</b>枚</p>`)
      + (go ? (rig ? `<p class="qpor">⚠ ${ns.join('・')}戦目は敵の手札に必ず${esc(qRigText(rig))}</p>` : '')
          + `<p class="qpotk">${TKI}挑戦に調査隊切符 1枚（今 <b>${qtNow().n}</b>枚）<small>連勝中は使わないよ</small></p>` : '');      
    const bt = '<button type="button" class="cbb dk" data-cb="qpx">戻る</button>' + (go ? `<button type="button" class="cbb" data-cb="qgo" data-lv="${lv}"${qtNow().n < 1 ? ' disabled' : ''}>決戦調査に行く<small>${qtNow().n < 1 ? qtWait() : ''}</small></button>` : '');
    qPopClose();
    const el = document.createElement('div');
    el.className = 'qpo' + (go ? ' op' : '');
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', `レベル${lv} ${q.a}`);
    el.innerHTML = `<p class="qpoh"><small>レベル${lv}</small><b class="gold">${esc(q.a)}</b></p>${body}<div class="qpob">${bt}</div><i class="qpot" aria-hidden="true"></i>`;
    m.appendChild(el); qPop = lv;
    m.querySelectorAll('.qnd').forEach(n => n.classList.toggle('sel', +n.dataset.lv === lv));
    qPopPlace();
    if (go) qaLoad(lv);      
  }
  function qPopClose() {
    const m = scr.qmap && $('.qmap', scr.qmap); qPop = 0; if (!m) return;
    m.querySelectorAll('.qpo').forEach(e => e.remove());
    m.querySelectorAll('.qnd.sel').forEach(n => n.classList.remove('sel'));
  }
  
  function qPopPlace() {
    const m = scr.qmap && $('.qmap', scr.qmap), el = m && $('.qpo', m), q = QUEST[qPop - 1]; if (!el || !q) return;
    const W = m.clientWidth, H = m.clientHeight, u = W / 1024; if (!W || !H) return;
    const bw = Math.min(W - 16, 296); el.style.width = bw + 'px';
    const bh = el.offsetHeight, cx = q.m[0] * u, cy = q.m[1] * u, r = 36 * u, gap = 13;
    const up = cy - r - gap - bh >= 8 || cy + r + gap + bh > H - 8;
    const top = up ? Math.max(8, cy - r - gap - bh) : cy + r + gap, left = Math.max(8, Math.min(W - 8 - bw, cx - bw / 2));
    el.style.left = left + 'px'; el.style.top = top + 'px';
    el.classList.toggle('dn', !up);
    el.style.setProperty('--tx', Math.max(20, Math.min(bw - 20, cx - left)).toFixed(1) + 'px');
  }

  
  function qGo(lv, ct) {      
    if (qRoll()) { showQMap(); toast('月が変わったので、決戦調査をリセットしたよ', 2.6); return; }      
    const q = QUEST[lv - 1]; if (!q || lv > qOpen()) return;      
    if (qtNow().n < 1) { se('tap', 0.5); return qtModal(true); }      
    closeMod(); qPopClose(); se('tap'); qaStop(0.15, true);
    qs = { lv: lv, step: 'say', i: -1, tw: null, g: GEN, rv: 0, ct: ct === 5 || ct === 2 ? ct : 0 };
    const f = scr.qf, pos = `left:${q.g[0] * 100}%;top:${q.g[1] * 100}%;width:${q.g[2] * 100}%`;
    
    
    
    $('.qfld', f).innerHTML = `<img class="bg" src="${qF(lv)}" alt=""><i class="qsh"></i><div class="qe" style="${pos}"><img class="q1" src="${qE(lv)}" alt=""><img class="q2" src="${qE(lv)}" alt=""></div><i class="qdu" style="${pos}"></i>`;
    $('.qfld', f).querySelectorAll('img').forEach(im => { try { if (im.decode) im.decode().catch(() => { }); } catch (e) {   } });
    $('.qfld', f).classList.remove('en');
    $('.qtel', f).classList.remove('on'); $('.qtel', f).innerHTML = `<div class="bd"><b class="gold">レベル${lv}の敵出現！</b><small>${lv <= st.q.clr ? `${q.w}連勝してもう一度討伐しよう！` : `${q.w}連勝してバトルコインを${q.c}枚手に入れよう！`}</small></div>`;
    $('.qnm', f).classList.remove('on'); $('.qnm', f).textContent = q.n;
    $('.qtap', f).classList.remove('on'); $('.qsay', f).classList.remove('on'); $('.qsay p', f).textContent = ''; $('.qsay p', f).style.webkitClipPath = ''; $('.qsay p', f).style.clipPath = '';
    f.classList.remove('in'); show('qf'); qFieldLayout(); bgmTrack('field', lv);      
    void f.offsetWidth; f.classList.add('in');
    { const im = new Image(); im.src = qHL(lv); }      
    try { if (typeof fetch === 'function') fetch(BGMS.quest.file).catch(() => { }); } catch (e) {   }
    const ld = qaLoad(lv);      
    later(() => { if (qs && qs.lv === lv && qs.i < 0 && screen === 'qf') qaWait(ld, 1500 * SPEED, () => { if (qs && qs.lv === lv && qs.i < 0 && screen === 'qf') qLine(0); }); }, 700 * SPEED);
  }
  
  function qFieldLayout() {
    if (screen !== 'qf') return;
    const w0 = $('.qfw', scr.qf), fl = $('.qfld', scr.qf), r = w0.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const w = Math.max(r.width, r.height * 941 / 1672), h = w * 1672 / 941;
    fl.style.width = w + 'px'; fl.style.height = h + 'px'; fl.style.left = ((r.width - w) / 2) + 'px'; fl.style.top = ((r.height - h) / 2) + 'px';
    qsRefit();      
  }
  
  
  
  
  
  
  function qLine(i) {
    const q = QUEST[qs.lv - 1], p = $('.qsay p', scr.qf), t = q.say[i];
    qs.i = i; $('.qsay', scr.qf).classList.add('on');
    if (qs.tw) unlater(qs.tw);
    p.style.fontSize = t.length > 54 ? '15px' : t.length > 36 ? '16px' : '';      
    p.textContent = t;                      
    qs.sy = { t: t, n: 0, m: null };        
    qsMeasure();
    if (!qs.sy.m) qs.sy.n = t.length;       
    qsClip(); qs.tw = null;
    const step = () => { if (!qs || qs.i !== i || !qs.sy || qs.sy.t !== t) return; qs.sy.n += 1; qsClip(); if (qs.sy.n < t.length) qs.tw = later(step, 34 * SPEED); else qs.tw = null; };
    if (qs.sy.n < t.length) step();
    qaPlay(i);                          
    if (i === q.en - 1) qReveal();      
  }
  
  function qsMeasure() {
    const sy = qs && qs.sy; if (!sy) return;
    sy.m = null;
    try {
      const p = $('.qsay p', scr.qf), tn = p.firstChild, pr = p.getBoundingClientRect();
      if (!tn || tn.nodeType !== 3 || tn.length !== sy.t.length || !pr.width || !pr.height || !p.offsetWidth) return;
      const k0 = pr.width / p.offsetWidth, rg = document.createRange(), n = sy.t.length, L = [], X = [], top = [], bot = [];      
      for (let k = 0; k < n; k++) {
        rg.setStart(tn, k); rg.setEnd(tn, k + 1);
        const rs = rg.getClientRects(), r = rs.length ? rs[rs.length - 1] : null;
        if (r && r.height > 0) {
          if (!top.length || r.top > top[top.length - 1] + r.height / 2) { top.push(r.top); bot.push(r.bottom); }      
          L.push(top.length - 1); X.push((r.right - pr.left) / k0);
        } else { L.push(Math.max(0, top.length - 1)); X.push(k > 0 && L[k - 1] === Math.max(0, top.length - 1) ? X[k - 1] : 0); }      
      }
      if (!top.length) return;
      const Y = top.map((v, l) => (l + 1 < top.length ? ((bot[l] + top[l + 1]) / 2 - pr.top) / k0 : p.offsetHeight + 8));
      sy.m = { L: L, X: X, Y: Y, W: p.offsetWidth, H: p.offsetHeight };
    } catch (e) { sy.m = null; }
  }
  
  function qsRefit() {
    if (screen !== 'qf' || !qs || !qs.sy || qs.step !== 'say') return;
    qsMeasure(); if (!qs.sy.m) qs.sy.n = qs.sy.t.length; qsClip();
  }
  
  function qsClip() {
    const sy = qs && qs.sy; if (!sy) return;
    const p = $('.qsay p', scr.qf), n = sy.n, B = 8, f = v => v.toFixed(2) + 'px';
    if (sy.m && n < sy.t.length && (p.offsetWidth !== sy.m.W || p.offsetHeight !== sy.m.H)) { qsMeasure(); if (!sy.m) sy.n = sy.t.length; }      
    const m = sy.m;
    let c = 'none';
    if (m && n < sy.t.length) {
      if (n <= 0) c = 'inset(0 100% 100% 0)';
      else {
        const l = m.L[n - 1], x = f(m.X[n - 1] + 0.5), y1 = f(m.Y[l]);
        c = l === 0 ? `polygon(${f(-B)} ${f(-B)}, ${x} ${f(-B)}, ${x} ${y1}, ${f(-B)} ${y1})`
          : `polygon(${f(-B)} ${f(-B)}, ${f(m.W + B)} ${f(-B)}, ${f(m.W + B)} ${f(m.Y[l - 1])}, ${x} ${f(m.Y[l - 1])}, ${x} ${y1}, ${f(-B)} ${y1})`;
      }
    }
    p.style.webkitClipPath = c; p.style.clipPath = c;
  }
  function qTap() {
    if (!qs || screen !== 'qf') return;
    const q = QUEST[qs.lv - 1];
    if (qs.step === 'say') {
      if (qs.i < 0) return qLine(0);
      if (qs.tw) { unlater(qs.tw); qs.tw = null; if (qs.sy) { qs.sy.n = qs.sy.t.length; qsClip(); } return; }      
      if (qs.i + 1 < q.say.length) return qLine(qs.i + 1);      
      return qEnd();
    }
    if (qs.step === 'en') return qBattle();
  }
  
  
  async function qReveal() {
    const f = scr.qf, lv = qs.lv; if (qs.rv) return;
    qs.rv = 1; $('.qtel', f).classList.add('on');
    await T(900); if (!qs || qs.lv !== lv || qs.rv !== 1) return;
    qShowEnemy();
  }
  function qShowEnemy() {
    const f = scr.qf; if (!qs || qs.rv === 2) return;
    qs.rv = 2; $('.qtel', f).classList.add('on'); $('.qfld', f).classList.add('en');
  }
  
  async function qEnd() {
    const f = scr.qf, lv = qs.lv, fresh = qs.rv !== 2;
    qShowEnemy();
    qs.step = 'en'; $('.qsay', f).classList.remove('on');
    await T(fresh ? 900 : 500); if (!qs || qs.lv !== lv || qs.step !== 'en') return;
    $('.qnm', f).classList.add('on');
    await T(500); if (!qs || qs.lv !== lv || qs.step !== 'en') return;
    $('.qtap', f).classList.add('on');
  }
  
  function qBattle() {
    if (!qs || qs.step !== 'en') return;
    if (qGone()) { qs = null; return; }      
    if (!qtUse()) { qs = null; showQMap(); qtModal(true); return; }      
    const lv = qs.lv; qs.step = 'go'; se('tap'); qaStop(0.05, true);     
    qRun = { lv: lv, won: 0, m: st.q.m, gu: [], ct: ctUse(qs.ct || 0) };      
    startMatch(CBNet.cpu(CBApp._rng || undefined, CBApp._think || undefined, qOpt(lv, 1)));
    bgmTrack('quest');
    toast(`調査隊切符を1枚使ったよ\n（残り ${qtNow().n}枚）` + (qRun.ct ? `\n増幅チケット ×${qRun.ct}を使ったよ：討伐でバトルコイン${qRun.ct}倍` : ''), qRun.ct ? 2.6 : 1.8, TKP);      
  }
  
  function qHP(left, hit) {
    const q = qRun && QUEST[qRun.lv - 1], g = $('.qhp'); if (!q || !g) return;
    const pc = v => (Math.max(0, v) / q.w * 100).toFixed(3) + '%';
    if (g.dataset.lv !== String(q.lv)) {
      g.dataset.lv = String(q.lv);
      $('.l', g).setAttribute('src', qHL(q.lv)); $('.nm', g).textContent = q.n;
      $('.sg', g).innerHTML = Array.from({ length: q.w - 1 }, (_, i) => `<i style="left:${((i + 1) / q.w * 100).toFixed(3)}%"></i>`).join('');
    }
    const fill = $('.fill', g), dmg = $('.dmg', g);
    g.classList.toggle('ko', left <= 0);
    g.setAttribute('aria-label', `${q.n}のHP：残り ${Math.max(0, left)}／${q.w}`);
    if (!hit) { g.classList.remove('hit'); fill.style.transition = dmg.style.transition = 'none'; fill.style.width = dmg.style.width = pc(left); void g.offsetWidth; fill.style.transition = dmg.style.transition = ''; return; }
    g.classList.remove('hit'); void g.offsetWidth; g.classList.add('hit');
    fill.style.width = pc(left); dmg.style.width = pc(left);
  }
  
  function qSettle(res) {
    const r = qRun, q = QUEST[r.lv - 1];
    st.ms.live = '';
    let ms = [], coin = 0, cleared = false, first = false, reset = false;
    msRoll();                                                 
    if (qRoll() || r.m !== st.q.m) { reset = true; r.dead = true; }      
    else if (res === 'win') {
      r.won += 1;
      ms = qmsWin(r);                                         
      if (r.won >= q.w) { cleared = true; first = q.lv > st.q.clr; coin = first ? q.c : 0; st.q.clr = Math.max(st.q.clr, q.lv); }      
    }
    
    
    let mult = 0, boost = 0;
    if (cleared && coin > 0 && (r.ct === 5 || r.ct === 2)) { mult = r.ct; boost = coin * (mult - 1); }
    if (cleared) r.ct = 0;
    const msc = ms.reduce((a, x) => a + x.c, 0), want = coin + boost + msc, c0 = st.coin; addCoin(want);
    save();
    return Promise.resolve({ res: res, q: q, won: r.won, ms: ms, msc: msc, coin: coin, mult: mult, boost: boost, cleared: cleared, first: first, reset: reset, coins: st.coin, full: st.coin - c0 < want });
  }
  
  async function qEndShow(x) {
    ended = true;
    const no = gameNo, r = await (ends.shift() || qSettle(x.res)), q = r.q;
    if (no !== gameNo || !match) return;
    const msh = r.ms.map(m => `<div class="cbmsn" role="status" aria-label="決戦調査ミッション達成：決戦宝石を${m.g}個残して${m.n}連勝・バトルコイン ${m.c}枚"><i aria-hidden="true">🎯</i><span>ミッション達成！</span><b>宝石 ${m.g}個残して${m.n}連勝</b>${COINI}<b>＋${m.c}枚</b></div>`).join('');      
    if (r.reset) {
      se('even');
      modal(`<h3 class="gold">月が変わったよ</h3><p>決戦調査は毎月1日にリセット。<br>この調査はここまで（最初から挑戦してね）</p><div class="gift">${msh}</div><div class="col"><button type="button" class="cbb" data-cb="qmapgo">マップへ</button></div>`, 'cbend qend');
      return;
    }
    if (x.res === 'win') {
      se('hit'); qHP(q.w - r.won, true);
      await banner(r.cleared ? '討伐！' : 'ダメージ！', r.cleared ? `${q.n}を倒した！` : `${q.s}のHPが減った！`, r.cleared ? 1300 : 1100);
      if (no !== gameNo || !match) return;
      if (r.cleared) return qVictory(r, msh);
      se('magic', 0.6);
      modal(`<h3 class="gold">勝利！</h3><div class="sc">${r.won}連勝<small>あと${q.w - r.won}連勝で討伐！</small></div><div class="gift">${qGemLeft()}${qCtLine()}${qtLine()}${msh}`
        + (r.ms.length ? `<div class="cbcl">${COINI}バトルコイン（今 ${r.coins}枚）</div>` : '') + '</div>'
        + `<div class="col"><button type="button" class="cbb" data-cb="qnext">第${r.won + 1}戦へ</button><button type="button" class="cbb dk" data-cb="qmapgo">マップへ戻る<small>この調査はここまで</small></button></div>`, 'cbend qend');
      return;
    }
    if (x.res === 'lose') {
      se('over');
      modal(`<h3 class="gold">調査失敗…</h3><div class="sc">${x.wins[0]} － ${x.wins[1]}<small>あなた － ${esc(q.s)}（勝った数）${x.early ? `<br>${x.early}ターン目で決着！` : ''}</small></div>`
        + `<div class="gift"><div>${esc(q.s)}に負けた…。${r.won ? `${r.won}連勝で止まったよ` : ''}</div><div>もう一度1戦目から挑戦できるよ（決戦宝石も5つに戻るよ）</div>${qCtLine(true)}${qtLine(true)}${msh}</div>`
        + `<div class="col">${qtBtn('qretry', 'もう一度挑戦')}<button type="button" class="cbb dk" data-cb="qmapgo">マップへ</button></div>`, 'cbend qend');
      return;
    }
    se('even');
    modal(`<h3 class="gold">同点！</h3><div class="sc">${x.wins[0]} － ${x.wins[1]}<small>あなた － ${esc(q.s)}（勝った数）</small></div>`
      + `<div class="gift"><div>同点は負けじゃないよ。<br>第${r.won + 1}戦をやり直そう！（HPはそのまま）</div>${qGemLeft()}${qCtLine()}${qtLine()}${msh}</div>`
      + `<div class="col"><button type="button" class="cbb" data-cb="qnext">第${r.won + 1}戦をやり直す</button><button type="button" class="cbb dk" data-cb="qmapgo">マップへ戻る<small>この調査はここまで</small></button></div>`, 'cbend qend');
  }
  
  function qGone() {
    if (!qRoll()) return false;
    if (qRun) qRun.dead = true;
    se('even');
    modal('<h3 class="gold">月が変わったよ</h3><p>決戦調査は毎月1日にリセット。<br>この調査はここまで（最初から挑戦してね）<br>調査隊切符は使っていないよ</p><div class="col"><button type="button" class="cbb" data-cb="qmapgo">マップへ</button></div>', 'cbend qend');
    return true;
  }
  
  function qGemLeft() {
    const gu = qRun && qRun.gu ? qRun.gu : [], left = R.GEMS.filter(g => gu.indexOf(g) < 0);
    return `<div class="qgl">決戦宝石の残り <b>${left.length}</b>／${R.GEMS.length}<span aria-hidden="true">${R.GEMS.map(g => `<img class="${gu.indexOf(g) >= 0 ? 'u' : ''}" src="${gemPic(g)}" alt="">`).join('')}</span></div>`;
  }
  
  const qCtLine = lose => (qRun && qRun.ct ? `<div class="qctl"><img src="tk_coin_s.webp" alt="">増幅チケット ×${qRun.ct}<span>${lose ? '（使ったよ・負けたので増幅はなし）' : `（討伐するとバトルコインが${qRun.ct}倍）`}</span></div>` : '');
  
  function qNext(paid) {
    if (!qRun || qRun.dead || !match || !ended) return;
    if (!paid && qGone()) return;      
    se('tap'); closeMod();
    if (paid) toast(`調査隊切符を1枚使ったよ\n（残り ${qtNow().n}枚）` + (qRun.ct ? `\n増幅チケット ×${qRun.ct}を使ったよ：討伐でバトルコイン${qRun.ct}倍` : ''), qRun.ct ? 2.6 : 1.8, TKP);      
    match.setOpt(qOpt(qRun.lv, qRun.won + 1));
    match.again();
  }
  
  function qRetry(ct) {
    if (!qRun || qRun.dead || !match || !ended) return;
    if (qGone()) return;      
    if (ct === undefined && qtNow().n >= 1 && ctAskQ(qRun.lv, true)) return;      
    if (!qtUse()) { se('tap', 0.5); toast(qtWait(), 1.8, TKP); return qtPaint(); }      
    qRun.won = 0; qRun.m = st.q.m; qRun.gu = []; qHP(QUEST[qRun.lv - 1].w, false);      
    qRun.ct = ctUse(ct || 0);      
    qNext(true);
  }
  
  
  async function qVictory(r, msh) {
    const q = r.q, t = qTier(q.lv), g = GEN;
    qNew = r.first && q.lv < QN ? q.lv + 1 : 0;      
    const rnd = (a, b) => a + Math.random() * (b - a);
    let parts = '';
    if (t >= 2) for (let i = 0; i < 26; i++) parts += `<i class="cf" style="left:${rnd(2, 98).toFixed(1)}%;--d:${rnd(0, 1.4).toFixed(2)}s;--r:${rnd(-540, 540).toFixed(0)}deg;--x:${rnd(-40, 40).toFixed(0)}px;--h:${rnd(0, 360).toFixed(0)}"></i>`;
    if (t >= 3) for (let i = 0; i < 16; i++) parts += `<img class="cn" src="cb_coin.webp" alt="" style="left:${rnd(4, 92).toFixed(1)}%;--d:${rnd(0.3, 2.2).toFixed(2)}s;--s:${rnd(0.7, 1.15).toFixed(2)}">`;
    modal(`<div class="qv t${t}"><i class="rays"></i>${t >= 3 ? '<i class="wave"></i><i class="wave w2"></i>' : ''}<i class="glow"></i>`
      + `<div class="en"><img src="${qE(q.lv)}" alt=""><b class="stamp">討伐</b></div>`
      + `<h3 class="gold">討伐成功！</h3><p class="sub">${esc(q.n)}を倒した！${t >= 3 ? '<br><small>伝説の敵に勝ったよ！</small>' : ''}</p>`
      + (r.first ? `<div class="qget" role="status" aria-label="バトルコイン ${r.coin + (r.boost || 0)}枚 GET"><img class="ci" src="cb_coin.webp" alt=""><span><small>バトルコインをGETした！</small><b class="gold">＋<span class="n">0</span>枚</b></span></div>`
        : '<div class="qget re" role="status"><img class="ci" src="cb_coin.webp" alt=""><span><small>討伐のバトルコインは毎月 1回目だけ</small><b class="gold">今月はもうもらったよ</b></span></div>')
      + `<div class="gift qg2">${r.mult ? `<div class="cbctn" role="status" aria-label="バトルコイン増幅チケット ×${r.mult} バトルコイン ${r.boost}枚"><img src="tk_coin_s.webp" alt=""><span>増幅チケット ×${r.mult}！</span>${COINI}<b>＋${r.boost}枚</b></div>` : ''}<div class="cbcl">${COINI}今 ${r.coins}枚${r.full ? `（${COIN.max}枚まで）` : ''}</div>${msh}</div>`      
      + '<div class="col"><button type="button" class="cbb" data-cb="qmapgo">マップへ</button></div></div>'
      + (parts ? `<div class="qpt">${parts}</div>` : ''), 'qvic');
    se('qwin' + t);
    await T(1100); if (g !== GEN) return;
    const box = $('.qget', modEl); if (!box) return;
    box.classList.add('on'); if (r.first) se('coin');
    const n = $('.qget .n', modEl), steps = 12;
    const tot = r.coin + (r.boost || 0);      
    if (n) for (let i = 1; i <= steps; i++) { await T(55); if (g !== GEN || !n.isConnected) return; n.textContent = String(Math.round(tot * i / steps)); }
    await T(250); if (g !== GEN) return;
    const g2 = $('.qg2', modEl); if (g2) g2.classList.add('on');
    if (r.ms.length || r.mult) se('magic', 0.7);
  }
  function qToMap() { leave(false); showQMap(); }
  
  let qEasy = false;
  const qApi = {
    clr: () => { qRoll(); st.q.clr = Math.min(QN, st.q.clr + 1); save(); closeMod(); showQMap(); toast(`🧪 レベル${st.q.clr}を討伐済みにしたよ`, 2); },
    all: () => { qRoll(); st.q.clr = QN; save(); closeMod(); showQMap(); toast('🧪 全部討伐済みにしたよ', 2); },
    zero: () => { qRoll(); st.q.clr = 0; save(); closeMod(); showQMap(); toast('🧪 討伐を0に戻したよ', 2); },
    next: () => { st.q.m = '2000-01'; qRoll(); closeMod(); showQMap(); toast('🧪 月が変わったことにしたよ（決戦調査をリセット）', 2.4); },
    easy: () => { qEasy = !qEasy; closeMod(); showQMap(); toast(qEasy ? '🧪 戦を「1ターンで勝てる手札」にしたよ' : '🧪 戦をいつもの手札に戻したよ', 2.4); },
    tk0: () => { st.qt = { n: 0, at: qtT() }; save(); closeMod(); showQMap(); toast(`🧪 調査隊切符を0枚にしたよ（${QTM()}分で1枚たまる）`, 2.4); },      
    tkf: () => { st.qt = { n: QT.max, at: qtT() }; save(); closeMod(); showQMap(); toast(`🧪 調査隊切符を${QT.max}枚にしたよ`, 2); }
  };

  
  function open() {
    build(); load();
    ov.classList.add('on');
    try { if (window.TengelWallet && window.TengelWallet.lockZoom) window.TengelWallet.lockZoom(true); } catch (e) {   }
    try { if (window.TengelFx && window.TengelFx.prime) window.TengelFx.prime(); } catch (e) {   }
    ['1', '2', '3', '4', '5', '6', '7', 'k', 'm', null].forEach(k => { const im = new Image(); im.src = pic(k); });
    if (st.back) { const im = new Image(); im.src = deckPic(); }
    boardImg();                                        
    actx(); applySets();                               
    showMenu();
    ptFlush();      
    { const g = ctFlush(); if (g > 0) toast(`🎫 ${CT_NAME}${g}枚を\n受け取ったよ`, 3); }      
    buyBack();      
    clearInterval(qtTick); qtTick = setInterval(qtPaint, 1000);      
  }
  function close() {
    clearInterval(qtTick); qtTick = 0;
    roomStop(); netStop(); net = null; leave(true); by = null;
    if (ov) ov.classList.remove('on');
    qaStop(0.05, true); qa.lv = 0; qa.buf = {};      
    soundRest();
    try { if (window.TengelWallet && window.TengelWallet.lockZoom) window.TengelWallet.lockZoom(false); } catch (e) {   }
    try { document.dispatchEvent(new CustomEvent('tengel:cb')); } catch (e) {   }
  }
  
  
  document.addEventListener('tengel:cbgift', () => { if (!st || !takeGift()) return; if (ov && ov.classList.contains('on') && screen === 'menu' && !modOn()) showMenu(); });
  return {
    open, close, TK_BONUS, tkBonus, COIN, coinFor, coinBonus, PT_STREAK, PT_EACH, ptBonus, ptNext, MS, PACK, FACES, _rng: null, _randInt: null, _think: null, _link: null, _opt: null, _room: null, _guard: null, _as: null, _now: null, _sl: null, _netCall: null, _netEvery: null, _netLost: null,      
    _t: {      
      get view() { return V; }, get screen() { return screen; }, get match() { return match; }, get mode() { return mode; }, get state() { return st; }, get ended() { return ended; },
      get idle() { return !pumping && !queue.length && !busy && !lock; }, get tl() { return { my: TL.my && Object.assign({}, TL.my), op: TL.op && Object.assign({}, TL.op), on: !!TL.iv, max: tlMax(), SET_LIMIT: SET_LIMIT }; }, get ask() { return askOn(); }, say, toast, toastOff, get sets() { return { bgm: bgmOn(), se: seOn(), raw: { bgm: st.bgm, se: st.se }, as: AS }; },
      qopt: (lv, n) => qOpt(lv, n), qApi, qtPaint: () => qtPaint(), qGu: a => { if (qRun) qRun.gu = a.slice(); }, qmsWin: r => qmsWin(r), get qt() { return st ? Object.assign({ left: qtLeft() }, qtNow()) : null; }, get quest() { return { run: qRun ? Object.assign({}, qRun) : null, st: st ? Object.assign({}, st.q) : null, scene: qs ? { lv: qs.lv, step: qs.step, i: qs.i, ct: qs.ct || 0, typing: !!qs.tw, rv: qs.rv || 0, shown: qs.sy ? qs.sy.n : 0, len: qs.sy ? qs.sy.t.length : 0, cut: !!(qs.sy && qs.sy.m) } : null, data: QUEST, open: st ? qOpen() : 0, track: bg.trk }; },      
      get bgm() { return { on: !!bg.cur, want: bg.want, have: !!bg.buf, gone: bg.gone, pos: bgmPos(), len: BGM.len, pre: BGM.pre, vol: BGM.vol, file: BGM.file, loop: bg.cur ? [bg.cur.s.loopStart, bg.cur.s.loopEnd] : null, ctx: snd.ac ? snd.ac.state : null, off: bg.cur ? bg.cur.off : null, dur: bg.buf ? bg.buf.duration : null, trk: bg.trk }; },
      get qsnd() { return { lv: qa.lv, cur: qa.cur ? { f: qa.cur.f, keep: qa.cur.keep, on: !!qa.cur.s } : null, kept: qa.kept.map(o => o.f), have: Object.keys(qa.buf), data: QSND, bgs: QBG }; },      
      ntDraw: () => ntDraw(), NT, NT_N, ctFlush: () => ctFlush(), buyWin: b => coinShop(b), get by() { return by ? Object.assign({}, by) : null; }, buyBack: () => buyBack(),      
      ptFlush, ptCount,      
      get net() { return net ? Object.assign({}, net) : null; }, netRecover: a => netRecover(a), netReset: () => { netOk = null; netGq = null; },      
      netFin: f => netFin(f), netApply: (p, r) => netApply(p, r), netTold: (r, a, pre) => netTold(r, a, pre),      
      setSet, speed: k => { SPEED = k; }, manual: on => { clk.manual = !!on; }, tick, get now() { return clk.now; }, start: m => startMatch(m), menu: () => { leave(false); showMenu(); }, settle, load, save, takeGift, modOn, pkDraw, pkPool, pkGroup, pkP, randInt, get pk() { return pk; }, dz: t => showDz(t), dzApi, PACKS, godAll, pct, msKey: () => monthKey(), msRoll, ms: tab => showMs(tab), pic
    }
  };
})();

;window.CBRules = CBRules; window.CBCpu = CBCpu; window.CBNet = CBNet; window.CBApp = CBApp;
