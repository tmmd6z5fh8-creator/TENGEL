// テンゲル 通信対戦の サーバー：馬バトル（第4.330版）。トレーニングセンターの 馬の レースを、離れた 2人で
//   まさちゃん 2027/1/1 01:25「トレーニングセンターの馬バトルで友達とバトルと通信対戦入れられない？」（決まりは tc/race/duel.js・進め役は tc/race/duel_room.js：アプリと 同じ ファイル）
//   ・枠番・抽選・応援の くじは サーバーが 引いて、2人に 同じ ものを 送る。結果（どちらの 勝ちか）も サーバーが 決めて とって おく（アプリを 閉じて いた 人が あとで 聞く：op 'hr'）
//   ・受け取る もの：馬の 毛の 色・脚質メーター・仲良しと トレーニングの 回数 だけ（名前は 受け取らない・送らない：「相手の馬」）
//   ・保存：ht/{試合}＝{ j, u0, u1, at, done, ex }・hq/all＝すぐ 対戦の 待ち｛w, at｝・hu/{人}＝いまの 試合｛mid, at, ex｝・hr/{番号}＝部屋｛h, at, mid, ex｝。アプリ（Firestore の ルール）からは 読めない・書けない（サーバー だけ）
//   ・窓口（op）：hq すぐ 対戦・hqx やめる・hrc 番号を 作る・hrw 待つ・hrj 番号で 入る・hrx やめる・hp 知らせを 見る・hs 知らせを 送る・hx 試合を やめる・hr 結果
//   ・相手が いない：はじまる 前（馬を そろえる・枠番の 抽選〜出走）は 30秒 来なければ なし・出走の 支度が 90秒 すすまなければ なし。レースが 始まったら、いなく なっても 結果は くじの とおり（応援は そこまで）
(function (root) {
  'use strict';
  const QFRESH = 12000, RFRESH = 25000, GONE = 30000, SETUP = 90000, SEEN_W = 8000, KEEP = 3600000, KEEP_BT = 30 * 86400000, KEEP_DAY = 86400000, QMAX = 120, MAXMSG = 4000;
  function make(deps) {
    const { store, D, R } = deps, now = deps.now || (() => Date.now()), rng = deps.rng || Math.random;
    const newId = deps.id || (() => Array.from({ length: 20 }, () => 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[Math.floor(rng() * 62)]).join(''));
    const codeOk = c => (typeof c === 'string' && /^[0-9]{6}$/.test(c) ? c : ''), midOk = m => (typeof m === 'string' && /^[A-Za-z0-9]{12,40}$/.test(m) ? m : '');
    // 試合：S＝進め役の 状態（duel_room.js）・u＝2人・q＝人ごとの 知らせ（番号つき）・quick＝すぐ 対戦（ごほうびが ある）
    const newMatch = (mid, u, quick, t) => ({ v: 1, mid, u, quick, at: t, seen: [t, t], S: R.fresh(mid, false), q: [[], []], k: [0, 0] });
    const pack = M => ({ j: JSON.stringify(M), u0: M.u[0], u1: M.u[1], at: M.at, done: M.S.done || '', ex: new Date(now() + KEEP_BT) });
    const unpack = d => { if (!d || typeof d.j !== 'string') return null; try { const M = JSON.parse(d.j); return M && M.v === 1 ? M : null; } catch (e) { return null; } };
    const hu = (mid, t) => ({ mid, at: t, ex: new Date(t + KEEP_DAY) }), idx = (M, uid) => (M.u[0] === uid ? 0 : M.u[1] === uid ? 1 : -1);
    const sender = M => (j, o) => { M.k[j] += 1; M.q[j].push([M.k[j], JSON.stringify(o)]); if (M.q[j].length > QMAX) M.q[j] = M.q[j].slice(-QMAX); };
    const live = (M, t) => !!M && !M.S.done && t - M.at < KEEP;
    const stuck = (M, t) => M.S.st === 'in' ? t - M.at > SETUP : M.S.st === 'draw' && t - M.S.at > SETUP;
    const gone = (M, i, t) => t - M.seen[1 - i] > GONE;
    const due = (M, i, t) => !M.S.done && (R.due(M.S, t) || (M.S.st !== 'run' && gone(M, i, t)) || stuck(M, t));
    function tick(M, i, t) {
      M.seen[i] = t; const S = M.S, send = sender(M); if (S.done) return;
      R.tick(S, t, send);
      if (S.st === 'run') return;
      if (gone(M, i, t)) R.leave(S, 1 - i, t, send); else if (stuck(M, t)) { S.done = 'slow'; send(0, { t: 'bye' }); send(1, { t: 'bye' }); }
    }
    const reply = (M, i, k) => ({ ok: true, m: M.q[i].filter(x => x[0] > k), k: M.k[i], done: M.S.done || '' });
    async function change(mid, uid, fn) {
      return store.tx(async tx => { const M = unpack(await tx.get('ht/' + mid)); if (!M) return { ok: false, why: 'none' }; const i = idx(M, uid); if (i < 0) return { ok: false, why: 'none' }; const out = fn(M, i); tx.set('ht/' + mid, pack(M)); return out; });
    }
    const cancel = (M, i, t) => R.leave(M.S, i, t, sender(M));
    const kOf = b => Math.max(0, Math.floor(+b.k || 0));
    const OPS = {
      async hq(uid) {                                  // すぐ 対戦：相手が いれば { mid }・いなければ 待つ（2秒ごとに もう一度）
        return store.tx(async tx => {
          const t = now(), cur = await tx.get('hu/' + uid), qd = await tx.get('hq/all'), cm = cur && midOk(cur.mid) ? unpack(await tx.get('ht/' + cur.mid)) : null;
          if (cm && cm.quick && live(cm, t) && cm.S.st === 'in' && t - cm.at < GONE) return { ok: true, mid: cm.mid };      // 待って いた 人：もう 相手が 決まって いた
          if (qd && qd.w && qd.w !== uid && t - qd.at < QFRESH) {
            const mid = newId(), M = newMatch(mid, [qd.w, uid], true, t);
            tx.set('ht/' + mid, pack(M)); tx.set('hu/' + qd.w, hu(mid, t)); tx.set('hu/' + uid, hu(mid, t)); tx.set('hq/all', { w: '', at: 0 }); return { ok: true, mid };
          }
          tx.set('hq/all', { w: uid, at: t }); return { ok: true, wait: true };
        });
      },
      async hqx(uid) {
        return store.tx(async tx => {
          const t = now(), cur = await tx.get('hu/' + uid), qd = await tx.get('hq/all'), cm = cur && midOk(cur.mid) ? unpack(await tx.get('ht/' + cur.mid)) : null;
          if (qd && qd.w === uid) tx.set('hq/all', { w: '', at: 0 });
          if (cm && cm.quick && live(cm, t) && cm.S.st === 'in') { const i = idx(cm, uid); if (i >= 0) { cancel(cm, i, t); tx.set('ht/' + cm.mid, pack(cm)); } }
          return { ok: true };
        });
      },
      async hrc(uid) {
        for (let n = 0; n < 6; n++) {
          const code = String(100000 + Math.floor(rng() * 900000));
          const r = await store.tx(async tx => { const t = now(), d = await tx.get('hr/' + code); if (d && t - d.at < KEEP && !(d.mid === '' && t - d.at > RFRESH)) return null; tx.set('hr/' + code, { h: uid, at: t, mid: '', ex: new Date(t + KEEP_DAY) }); return { ok: true, code }; });
          if (r) return r;
        }
        return { ok: false, why: 'busy' };
      },
      async hrw(uid, b) {
        const code = codeOk(b.code); if (!code) return { ok: false, why: 'code' };
        return store.tx(async tx => { const t = now(), d = await tx.get('hr/' + code); if (!d || d.h !== uid) return { ok: false, why: 'gone' }; if (d.mid) return { ok: true, mid: d.mid }; tx.set('hr/' + code, Object.assign({}, d, { at: t })); return { ok: true, wait: true }; });
      },
      async hrj(uid, b) {
        const code = codeOk(b.code); if (!code) return { ok: false, why: 'code' };
        return store.tx(async tx => {
          const t = now(), d = await tx.get('hr/' + code); if (!d || d.mid || t - d.at > RFRESH) return { ok: false, why: 'none' }; if (d.h === uid) return { ok: false, why: 'self' };
          const mid = newId(), M = newMatch(mid, [d.h, uid], false, t);
          tx.set('ht/' + mid, pack(M)); tx.set('hr/' + code, Object.assign({}, d, { mid, at: t })); tx.set('hu/' + d.h, hu(mid, t)); tx.set('hu/' + uid, hu(mid, t)); return { ok: true, mid };
        });
      },
      async hrx(uid, b) {
        const code = codeOk(b.code); if (!code) return { ok: false, why: 'code' };
        return store.tx(async tx => {
          const t = now(), d = await tx.get('hr/' + code); if (!d || d.h !== uid) return { ok: true }; const cm = d.mid && midOk(d.mid) ? unpack(await tx.get('ht/' + d.mid)) : null;
          if (!d.mid) tx.del('hr/' + code); if (cm && live(cm, t) && cm.S.st === 'in') { const i = idx(cm, uid); if (i >= 0) { cancel(cm, i, t); tx.set('ht/' + cm.mid, pack(cm)); } } return { ok: true };
        });
      },
      async hp(uid, b) {                               // 知らせを 見る：{ mid, k } → { m:[[番号, 字]], k }。何も かわらない ときは 読む だけ（書かない）
        const mid = midOk(b.mid); if (!mid) return { ok: false, why: 'mid' }; const k = kOf(b), t = now(), M = unpack(await store.get('ht/' + mid)); if (!M) return { ok: false, why: 'none' };
        const i = idx(M, uid); if (i < 0) return { ok: false, why: 'none' };
        if (t - M.seen[i] < SEEN_W && !due(M, i, t)) return reply(M, i, k);
        return change(mid, uid, (M2, i2) => { M2.q[i2] = M2.q[i2].filter(x => x[0] > k); tick(M2, i2, t); return reply(M2, i2, k); });
      },
      async hs(uid, b) {                               // 知らせを 送る：{ mid, m：字, k } → hp と 同じ 形
        const mid = midOk(b.mid); if (!mid) return { ok: false, why: 'mid' }; const k = kOf(b), t = now(); let o = null;
        if (typeof b.m === 'string' && b.m.length <= MAXMSG) { try { o = JSON.parse(b.m); } catch (e) { o = null; } }
        return change(mid, uid, (M, i) => { M.q[i] = M.q[i].filter(x => x[0] > k); tick(M, i, t); if (o && typeof o === 'object') { if (M.quick && o.t === 'ag') o = null; else R.on(M.S, i, o, t, rng, sender(M)); } return reply(M, i, k); });      // すぐ 対戦は「もう 1回」なし
      },
      async hx(uid, b) { const mid = midOk(b.mid); if (!mid) return { ok: false, why: 'mid' }; const t = now(); return change(mid, uid, (M, i) => { tick(M, i, t); cancel(M, i, t); return { ok: true }; }); },
      async hr(uid, b) {                               // 結果：{ mid } → { rs:['win'／'lose' …], quick, st, done }
        const mid = midOk(b.mid); if (!mid) return { ok: false, why: 'mid' }; const t = now(); let M = unpack(await store.get('ht/' + mid)); if (!M) return { ok: false, why: 'none' };
        const i = idx(M, uid); if (i < 0) return { ok: false, why: 'none' }; if (R.due(M.S, t)) { await change(mid, uid, (M2, i2) => { tick(M2, i2, t); return null; }); M = unpack(await store.get('ht/' + mid)); }
        return { ok: true, rs: M.S.rs.map(w => (w === i ? 'win' : 'lose')), quick: !!M.quick, st: M.S.st, done: M.S.done || '' };
      }
    };
    async function handle(uid, b) {
      if (typeof uid !== 'string' || !/^[A-Za-z0-9]{6,128}$/.test(uid)) return { ok: false, why: 'auth' };
      if (!b || typeof b !== 'object' || typeof b.op !== 'string' || !Object.prototype.hasOwnProperty.call(OPS, b.op)) return { ok: false, why: 'op' };
      return OPS[b.op](uid, b);
    }
    return { handle, has: op => typeof op === 'string' && Object.prototype.hasOwnProperty.call(OPS, op), V: D.V, _t: { unpack, QFRESH, RFRESH, GONE, SETUP } };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { make }; else root.HorseCore = { make };
})(typeof window !== 'undefined' ? window : globalThis);
