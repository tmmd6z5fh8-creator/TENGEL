// テンゲル ネット対戦の サーバー（第4.268版）：試合の 決まり（どこで 動いても 同じ：Cloud Run の index.js・手元の テスト test_battle.js・画面の テスト）
//   まさちゃん 2026/12/06 11:25「サーバー作ってテンゲルカードバトルの通信対戦作ったよね？その項目なくない？…コンピュータと対戦の下に、通信対戦の入れて！」→「今から作る（おすすめ）」
//   12/03 15:43〜15:51 の 決まり：参加枚数 5・10・15・30・50枚 → 勝者 2倍・同じ 枚数の 人 どうし・引き分けは 返す・足りない 部屋には 入れない・
//     諦めた → 相手の 勝ち・切れた → 60秒 待つ → 戻らなければ 残った 方の 勝ち・2人とも 切れた → 返す・配る 前に 抜けた → そのまま（コインは 動かない）
//   ・サーバーが 親（ルールは cb/cb_rules.js・やりとりの 形は cb/cb_net.js と 同じ：アプリの 方は CBNet.guest の サーバー用）。2人とも サーバーの ゲスト
//   ・コインは アプリの 中で 数える（17:50：2は①）。サーバーは 勝ち負け（rs）だけ 決めて 知らせる・とって おく（アプリを 閉じて いた 人が あとで 聞く：op 'r'）
//   ・知らせは 人ごとの ならび（番号 k つき）：アプリは 前に 受けとった 番号を 送って、その あとの ものを もらう（op 'p'・'s' の 返事 m：［番号, 字］）
//   ・保存（store）：bt/{試合}＝{ j：試合の 字〈JSON〉, u0, u1, at }・bq/{枚数}＝すぐ 対戦の 待ち｛w：待って いる 人, at｝・bu/{人}＝いまの 試合｛mid, at｝・br/{部屋番号}＝部屋
//     ｛h：作った 人, e, gm, at, mid｝。アプリ（Firestore の ルール）からは 読めない・書けない（サーバー だけ）
//   ・第4.288版（まさちゃん 2026/12/15 08:22「テンゲルカードバトルの通信対戦、決戦宝石ありかなしか選べるようにして！ ありの場合は、ありにしている人としかマッチングしない、
//     なしの場合のそうにしてね！」）：すぐ 対戦の 待ちを 決戦宝石 ごとに 分ける（なし＝bq/{枚数}：前と 同じ・あり＝bq/{枚数}g）。
//     部屋に 入る（rj）も 決戦宝石を 送って きた ときは 部屋と 同じ ときだけ（ちがう ときは why 'gm'・部屋の gm：部屋は そのまま）。
//     gm を 送らない 前の 版の アプリは 前と 同じ（すぐ 対戦は なし・部屋は 作った 人の 決まり）。op 'v'＝この 決まりが ある サーバーか（アプリが 先に 聞く）
//   ・deps：{ store：{ get(path), tx(fn) }（tx の 中は 先に ぜんぶ 読んでから 書く：Firestore の 決まり）, now(), rng(), id(), R：CBRules, N：CBNet }
(function (root) {
  'use strict';
  const STAKES = [5, 10, 15, 30, 50];                  // 15:43「五枚、十枚、十五枚、三十枚、五十枚の部屋」→ 勝者は 2倍
  const QFRESH = 12000;      // すぐ 対戦：待って いる 人が この 間 来なければ（アプリを 閉じた）いない あつかい（アプリは 2秒ごとに 来る）
  const RFRESH = 25000;      // 部屋：作った 人が この 間 来なければ 部屋は ない あつかい
  const PRE_GONE = 30000;    // 配る 前：相手が この 間 来なければ やめ（コインは 動かない）
  const GONE = 60000;        // 対戦中：相手が この 間 来なければ 切れた → 残った 方の 勝ち（15:51 の ②）。2人とも なら 返す
  const SLOW = 90000;        // 対戦中：打つ 番の 人が この 間 打たなければ 負け（アプリは 10秒で 自動で 1枚：止まった アプリ 用）
  const SEEN_W = 10000;      // 来た しるし（seen）を 書く 間かく（読む だけの ときに 毎回 書かない：書きこみの 料金）
  const KEEP = 6 * 3600000;  // 試合を 「いまの 試合」と して さがす 時間
  const QMAX = 300, MAXMSG = 20000;
  const KEEP_BT = 30 * 86400000, KEEP_DAY = 86400000;      // 消す 日（ex：Firestore の TTL で 自動で 消える）：試合は 最後に 動いて から 30日・いまの 試合の しるし・部屋は 1日

  function make(deps) {
    const { store, R, N } = deps;
    const now = deps.now || (() => Date.now());
    const rng = deps.rng || Math.random;
    const newId = deps.id || (() => Array.from({ length: 20 }, () => 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[Math.floor(rng() * 62)]).join(''));
    const PROTO = N.PROTO;
    const stakeOk = e => (STAKES.indexOf(Math.floor(+e)) >= 0 ? Math.floor(+e) : 0);
    const codeOk = c => (typeof c === 'string' && /^[0-9]{6}$/.test(c) ? c : '');
    const midOk = m => (typeof m === 'string' && /^[A-Za-z0-9]{12,40}$/.test(m) ? m : '');
    const gmOk = g => g === true;                                       // 第4.288版：決戦宝石 あり（true だけ。ない・ほかの 形は なし）
    const qKey = (e, gm) => 'bq/' + e + (gm ? 'g' : '');               // すぐ 対戦の 待ち（なしは 前と 同じ 名前）

    // ---------- 試合の 形 ----------
    function newMatch(mid, e, gm, u, t) {
      return { v: 1, mid, e, w: e * 2, gm: !!gm, u: u.slice(), at: t, dz: [null, null], hi: [0, 0], hs: 0, jn: [0, 0], seen: [t, t], S: null, n: 0, g: 0, gs: 'pre', ag: [0, 0], rs: [], nd: [0, 0], ns: [0, 0], q: [[], []], k: [0, 0], done: '' };
    }
    const pack = M => ({ j: JSON.stringify(M), u0: M.u[0], u1: M.u[1], at: M.at, done: M.done || '', ex: new Date(now() + KEEP_BT) });
    const bu = (mid, t) => ({ mid, at: t, ex: new Date(t + KEEP_DAY) });
    function unpack(d) { if (!d || typeof d.j !== 'string') return null; try { const M = JSON.parse(d.j); return M && M.v === 1 ? M : null; } catch (e) { return null; } }
    const idx = (M, uid) => (M.u[0] === uid ? 0 : M.u[1] === uid ? 1 : -1);
    function push(M, j, o) {
      M.k[j] += 1; M.q[j].push({ k: M.k[j], m: JSON.stringify(o) });
      if (M.q[j].length > QMAX) M.q[j] = M.q[j].slice(-QMAX);
    }
    const after = (M, i, k) => M.q[i].filter(x => x.k > k).map(x => [x.k, x.m]);      // ［番号, 字］（アプリは 番号で 2回 受けとらない）
    function ack(M, i, k) { const n = M.q[i].length; M.q[i] = M.q[i].filter(x => x.k > k); return M.q[i].length !== n; }
    function close(M, why) { if (!M.done) M.done = why || 'end'; }
    // いま この 人が 打たないと 進まない（セット・効果を 使うか・6 の 効果・相手が 待って いる 決め）
    function need(S, j) {
      if (!S || S.phase === 'end') return false;
      const v = R.view(S, j);
      return !!(v.can.set || v.can.eff || v.can.six || (v.pend && v.pend.mine));
    }
    function needAll(M, t, actor) {
      for (let j = 0; j < 2; j++) {
        const nd = need(M.S, j);
        if (!nd) M.nd[j] = 0; else if (!M.nd[j] || j === actor) M.nd[j] = t;
      }
    }
    function up(M, ev) {
      M.n += 1;
      for (let j = 0; j < 2; j++) push(M, j, { t: 'up', n: M.n, ev: R.evFor(ev, j), view: R.view(M.S, j) });
    }
    function deal(M, t) {
      const S = R.newGame(rng, M.gm ? { gems: [R.GEMS.slice(), R.GEMS.slice()], gpub: true } : undefined);
      const ev0 = S.ev0 || []; delete S.ev0;
      M.S = S; M.g += 1; M.gs = 'play'; M.ag = [0, 0]; M.ns = [0, 0];
      up(M, [{ e: 'deal' }].concat(ev0)); needAll(M, t, -1);
    }
    // 試合の 結果（g 回目）：[0 の 人, 1 の 人, わけ]
    function result(M, r0, r1, why) { M.rs[M.g - 1] = [r0, r1, why]; M.gs = 'end'; M.nd = [0, 0]; }
    //   残った 方が まだ MIN_SETS 回（3回）セットして いない（序盤）ときは 数えない（void：参加コインが 戻る）。やめた・切れた 方は 負け（参加コインは 戻らない）。
    //   にせの 相手（本物の アプリで ない）が 配られて すぐ やめて、相手の コインを ふやし続ける のを ふせぐ（近くの 友達バトルの 第4.211版と 同じ 決まり）
    function forfeit(M, loser, why) {
      const w = 1 - loser, wr = M.ns && M.ns[w] >= N.MIN_SETS ? 'win' : 'void';
      result(M, loser === 0 ? 'lose' : wr, loser === 0 ? wr : 'lose', why);
      push(M, w, { t: 'fin', res: wr, why }); push(M, loser, { t: 'fin', res: 'lose', why });
      close(M, why);
    }
    function voidGame(M, why) { result(M, 'void', 'void', why); push(M, 0, { t: 'fin', res: 'void', why }); push(M, 1, { t: 'fin', res: 'void', why }); close(M, why); }
    // 来た しるし・時間の 決まり（来た 人 i が 見る：だれも 来なければ 何も おきない＝あとで 来た 人が 決める）
    function tick(M, i, t) {
      const prev = M.seen[i]; M.seen[i] = t;
      if (M.done) return;
      const o = 1 - i;
      if (M.gs === 'pre') { if (t - M.seen[o] > PRE_GONE) { push(M, i, { t: 'bye' }); close(M, 'nobody'); } return; }
      if (M.gs === 'play') {
        if (t - M.seen[o] > GONE) { if (t - prev > GONE) voidGame(M, 'both'); else forfeit(M, o, 'gone'); return; }
        if (M.nd[o] && t - M.nd[o] > SLOW) { forfeit(M, o, 'slow'); return; }
        if (M.nd[i] && t - M.nd[i] > SLOW) { forfeit(M, i, 'slow'); return; }
        return;
      }
      if (M.gs === 'end' && t - M.seen[o] > GONE) { push(M, i, { t: 'bye' }); close(M, 'gone'); }      // 結果の あと 相手が いなく なった（もう 1回は できない）
    }
    const due = (M, i, t) => !M.done && ((M.gs === 'pre' && t - M.seen[1 - i] > PRE_GONE) || (M.gs === 'play' && (t - M.seen[1 - i] > GONE || (M.nd[0] && t - M.nd[0] > SLOW) || (M.nd[1] && t - M.nd[1] > SLOW)))
      || (M.gs === 'end' && t - M.seen[1 - i] > GONE));
    // 相手が いない 秒（画面の「相手の つながりを 待って いるよ」）
    const gone = (M, i, t) => (M.gs === 'play' && !M.done ? Math.max(0, Math.floor((t - M.seen[1 - i]) / 1000)) : 0);

    // ---------- 届いた 知らせ（アプリの CBNet.guest が 送る 形）----------
    function onMsg(M, i, txt, t) {
      if (typeof txt !== 'string' || txt.length > MAXMSG) return;
      let o; try { o = JSON.parse(txt); } catch (e) { return; }
      if (!o || typeof o !== 'object') return;
      if (M.done) { if (o.t === 'act') push(M, i, { t: 'ack', id: numId(o.id), ok: false, why: 'off' }); return; }
      const j = 1 - i;
      if (o.t === 'hello') {
        if (o.v !== PROTO) { push(M, i, { t: 'hello', v: PROTO }); push(M, j, { t: 'hello', v: 0 }); close(M, 'ver'); return; }      // 版が ちがう：2人とも「版が ちがう」
        M.hi[i] = 1; M.dz[i] = N.dzOf(o.dz);
        if (M.hi[0] && M.hi[1]) {
          if (!M.hs) { M.hs = 1; for (let x = 0; x < 2; x++) push(M, x, hello(M, x)); }
          else { M.q[i] = []; push(M, i, hello(M, i)); }      // つなぎ直した（アプリを 開き直した）：前の 知らせは すてて もう一度（参加すると いまの 場を 送る）
        }
        return;
      }
      if (o.t === 'join') {
        const k = N.stakeOf(o.stake);
        if (!M.hs || k.e !== M.e || k.w !== M.w) return;
        M.jn[i] = 1;
        if (M.gs === 'pre' && M.jn[0] && M.jn[1]) deal(M, t);
        else if (M.gs === 'play' && M.S) push(M, i, { t: 'up', n: M.n, ev: [], view: R.view(M.S, i) });      // つなぎ直した：いまの 場を そのまま
        return;
      }
      if (o.t === 'act') {
        const id = numId(o.id);
        if (M.gs !== 'play' || !M.S) { push(M, i, { t: 'ack', id, ok: false, why: 'off' }); return; }
        const a = N.clean(o.a); let r;
        try { r = a === undefined || !a || typeof a !== 'object' || Array.isArray(a) ? { ok: false, why: 'arg' } : R.act(M.S, i, a, rng); } catch (e) { r = { ok: false, why: 'err' }; }
        if (r.ok) {
          if (a.t === 'set') M.ns[i] = (M.ns[i] || 0) + 1;      // セットした 回数（上の forfeit）
          up(M, r.ev);
          if (M.S.phase === 'end') { const v0 = R.view(M.S, 0).res, v1 = R.view(M.S, 1).res; result(M, v0, v1, 'end'); M.ag = [0, 0]; }
          else needAll(M, t, i);
        }
        push(M, i, { t: 'ack', id, ok: !!r.ok, why: r.ok ? undefined : String(r.why || '') });
        return;
      }
      if (o.t === 'again') {
        if (M.gs !== 'end') return;
        M.ag[i] = 1; push(M, j, { t: 'again' });
        if (M.ag[0] && M.ag[1]) { M.jn = [1, 1]; deal(M, t); }
        return;
      }
      if (o.t === 'bye') {
        if (M.gs === 'play') forfeit(M, i, 'bye');      // 15:47「諦めた場合は、そうで無い側の勝利ね！」
        push(M, j, { t: 'bye' }); close(M, 'bye');
      }
    }
    const numId = x => (typeof x === 'number' && isFinite(x) ? x : 0);
    const hello = (M, x) => ({ t: 'hello', v: PROTO, stake: { e: M.e, w: M.w }, dz: M.dz[1 - x] || N.dzOf(null), gm: { on: M.gm } });

    // ---------- 試合を 読む・書く ----------
    async function load(mid) { const d = await store.get('bt/' + mid); return unpack(d); }
    async function change(mid, uid, fn) {
      return store.tx(async tx => {
        const M = unpack(await tx.get('bt/' + mid)); if (!M) return { ok: false, why: 'none' };
        const i = idx(M, uid); if (i < 0) return { ok: false, why: 'none' };
        const out = fn(M, i);
        tx.set('bt/' + mid, pack(M));
        return out;
      });
    }
    function reply(M, i, k, t) { return { ok: true, m: after(M, i, k), k: M.k[i], gone: gone(M, i, t), done: M.done || '' }; }
    // いまの 試合（bu）が まだ 続いて いるか
    const live = (M, t) => !!M && !M.done && t - M.at < KEEP;

    // ---------- 窓口 ----------
    const OPS = {
      // この サーバーの 決まり（第4.288版：アプリが すぐ 対戦の 前に 聞く。前の サーバーは op が ない ＝ why 'op'）：gq＝すぐ 対戦を 決戦宝石 ごとに 分ける
      async v() { return { ok: true, gq: 1 }; },
      // すぐ 対戦：{ e, gm } → { mid, me }（相手が いた）／{ wait:true }（待つ：2秒ごとに もう一度）。gm＝決戦宝石 あり（第4.288版：同じ 枚数 かつ 同じ 決戦宝石の 人 どうし）
      async q(uid, b) {
        const e = stakeOk(b.e); if (!e) return { ok: false, why: 'stake' };
        const gm = gmOk(b.gm), qk = qKey(e, gm);
        return store.tx(async tx => {
          const t = now(), cur = await tx.get('bu/' + uid), qd = await tx.get(qk);
          const cm = cur && midOk(cur.mid) ? unpack(await tx.get('bt/' + cur.mid)) : null;
          if (cm && live(cm, t) && cm.e === e && !!cm.gm === gm && cm.gs === 'pre') return { ok: true, mid: cm.mid, me: idx(cm, uid), gm };      // もう 相手が 決まって いた
          if (qd && qd.w && qd.w !== uid && t - qd.at < QFRESH) {
            const mid = newId(), M = newMatch(mid, e, gm, [qd.w, uid], t);
            tx.set('bt/' + mid, pack(M)); tx.set('bu/' + qd.w, bu(mid, t)); tx.set('bu/' + uid, bu(mid, t)); tx.set(qk, { w: '', at: 0 });
            return { ok: true, mid, me: 1, gm };
          }
          tx.set(qk, { w: uid, at: t });
          return { ok: true, wait: true, gm };
        });
      },
      // すぐ 対戦を やめる：{ e, gm }（その 間に 相手が 決まって いたら、その 試合も やめる：まだ 配って いない ので コインは 動かない）
      async qx(uid, b) {
        const e = stakeOk(b.e); if (!e) return { ok: false, why: 'stake' };
        const qk = qKey(e, gmOk(b.gm));
        return store.tx(async tx => {
          const t = now(), cur = await tx.get('bu/' + uid), qd = await tx.get(qk);
          const cm = cur && midOk(cur.mid) ? unpack(await tx.get('bt/' + cur.mid)) : null;
          if (qd && qd.w === uid) tx.set(qk, { w: '', at: 0 });
          if (cm && live(cm, t) && cm.gs === 'pre') { const i = idx(cm, uid); if (i >= 0) { push(cm, 1 - i, { t: 'bye' }); close(cm, 'cancel'); tx.set('bt/' + cm.mid, pack(cm)); } }
          return { ok: true };
        });
      },
      // 部屋を 作る：{ e, gm } → { code }（6けた）
      async rc(uid, b) {
        const e = stakeOk(b.e); if (!e) return { ok: false, why: 'stake' };
        for (let n = 0; n < 6; n++) {
          const code = String(100000 + Math.floor(rng() * 900000));
          const r = await store.tx(async tx => {
            const t = now(), d = await tx.get('br/' + code);
            if (d && t - d.at < KEEP && !(d.mid === '' && t - d.at > RFRESH)) return null;      // 使って いる 番号（作った 人が 来なく なった 部屋は 使える）
            tx.set('br/' + code, { h: uid, e, gm: !!b.gm, at: t, mid: '', ex: new Date(t + KEEP_DAY) });
            return { ok: true, code };
          });
          if (r) return r;
        }
        return { ok: false, why: 'busy' };
      },
      // 部屋で 待つ（作った 人：2秒ごと）：{ code } → { mid, me:0 }／{ wait:true }
      async rw(uid, b) {
        const code = codeOk(b.code); if (!code) return { ok: false, why: 'code' };
        return store.tx(async tx => {
          const t = now(), d = await tx.get('br/' + code);
          if (!d || d.h !== uid) return { ok: false, why: 'gone' };
          if (d.mid) return { ok: true, mid: d.mid, me: 0 };
          tx.set('br/' + code, Object.assign({}, d, { at: t }));
          return { ok: true, wait: true };
        });
      },
      // 部屋に 入る：{ code, gm } → { mid, me:1, e, gm }。gm（第4.288版：入る 人の 決戦宝石）を 送って きて 部屋と ちがう ときは 入らない（why 'gm'・gm＝部屋の 決まり）
      async rj(uid, b) {
        const code = codeOk(b.code); if (!code) return { ok: false, why: 'code' };
        return store.tx(async tx => {
          const t = now(), d = await tx.get('br/' + code);
          if (!d || d.mid || t - d.at > RFRESH) return { ok: false, why: 'none' };
          if (d.h === uid) return { ok: false, why: 'self' };
          if (typeof b.gm === 'boolean' && b.gm !== !!d.gm) return { ok: false, why: 'gm', gm: !!d.gm };
          const mid = newId(), M = newMatch(mid, d.e, d.gm, [d.h, uid], t);
          tx.set('bt/' + mid, pack(M)); tx.set('br/' + code, Object.assign({}, d, { mid, at: t })); tx.set('bu/' + d.h, bu(mid, t)); tx.set('bu/' + uid, bu(mid, t));
          return { ok: true, mid, me: 1, e: d.e, gm: !!d.gm };
        });
      },
      // 部屋を やめる（作った 人）：{ code }
      async rx(uid, b) {
        const code = codeOk(b.code); if (!code) return { ok: false, why: 'code' };
        return store.tx(async tx => {
          const t = now(), d = await tx.get('br/' + code);
          if (!d || d.h !== uid) return { ok: true };
          const cm = d.mid && midOk(d.mid) ? unpack(await tx.get('bt/' + d.mid)) : null;
          if (!d.mid) tx.del('br/' + code);
          if (cm && live(cm, t) && cm.gs === 'pre') { const i = idx(cm, uid); if (i >= 0) { push(cm, 1 - i, { t: 'bye' }); close(cm, 'cancel'); tx.set('bt/' + cm.mid, pack(cm)); } }
          return { ok: true };
        });
      },
      // 届いた 知らせを 見る（対戦中 1秒 くらいごと）：{ mid, k：前に 受けとった 番号 } → { m:[［番号, 字］], k, gone, done }
      async p(uid, b) {
        const mid = midOk(b.mid); if (!mid) return { ok: false, why: 'mid' };
        const k = Math.max(0, Math.floor(+b.k || 0)), t = now();
        const M = await load(mid); if (!M) return { ok: false, why: 'none' };
        const i = idx(M, uid); if (i < 0) return { ok: false, why: 'none' };
        if (t - M.seen[i] < SEEN_W && !due(M, i, t) && M.q[i].filter(x => x.k <= k).length < 40) return reply(M, i, k, t);      // 読む だけ（書かない）
        return change(mid, uid, (M2, i2) => { tick(M2, i2, t); ack(M2, i2, k); return reply(M2, i2, k, t); });
      },
      // 知らせを 送る：{ mid, m：字（CBNet.guest の 形）, k } → p と 同じ 形（すぐ 返す 知らせ つき）
      async s(uid, b) {
        const mid = midOk(b.mid); if (!mid) return { ok: false, why: 'mid' };
        const k = Math.max(0, Math.floor(+b.k || 0)), t = now();
        return change(mid, uid, (M, i) => { tick(M, i, t); ack(M, i, k); onMsg(M, i, b.m, t); return reply(M, i, k, t); });
      },
      // 試合を やめる（アプリを 開き直して「やめる」：対戦中なら 負け）：{ mid } → { ok }
      async x(uid, b) {
        const mid = midOk(b.mid); if (!mid) return { ok: false, why: 'mid' };
        const t = now();
        return change(mid, uid, (M, i) => { tick(M, i, t); if (!M.done) onMsg(M, i, JSON.stringify({ t: 'bye' }), t); return { ok: true }; });
      },
      // 結果（アプリを 閉じて いた 人の コインの 計算）：{ mid } → { rs：[ [自分の 結果, わけ] … ], g, gs, done, e, w }
      async r(uid, b) {
        const mid = midOk(b.mid); if (!mid) return { ok: false, why: 'mid' };
        const t = now();
        let M = await load(mid); if (!M) return { ok: false, why: 'none' };
        let i = idx(M, uid); if (i < 0) return { ok: false, why: 'none' };
        if (due(M, i, t)) { await change(mid, uid, (M2, i2) => { tick(M2, i2, t); return null; }); M = await load(mid); i = idx(M, uid); }
        return { ok: true, rs: M.rs.map(x => (x ? [x[i], x[2]] : null)), g: M.g, gs: M.gs, done: M.done || '', e: M.e, w: M.w, gone: gone(M, i, t) };
      }
    };
    async function handle(uid, b) {
      if (typeof uid !== 'string' || !/^[A-Za-z0-9]{6,128}$/.test(uid)) return { ok: false, why: 'auth' };
      if (!b || typeof b !== 'object' || typeof b.op !== 'string' || !Object.prototype.hasOwnProperty.call(OPS, b.op)) return { ok: false, why: 'op' };
      return OPS[b.op](uid, b);
    }
    return { handle, STAKES, PROTO, _t: { newMatch, unpack, pack, tick, onMsg, need, QFRESH, RFRESH, PRE_GONE, GONE, SLOW, SEEN_W } };
  }

  // 手元・画面の テスト 用：Firestore の かわりの 入れ物（tx は 1つずつ 順に：同時に 書かない）
  function memStore() {
    const m = new Map(); let chain = Promise.resolve(); let gets = 0, sets = 0;
    const clone = o => (o == null ? null : JSON.parse(JSON.stringify(o)));
    return {
      m, get count() { return { gets, sets }; },
      async get(p) { gets += 1; return clone(m.get(p)); },
      tx(fn) {
        const run = chain.then(async () => {
          const w = new Map(), d = new Set(); let wrote = false;
          const r = await fn({ get: async p => { if (wrote) throw new Error('read after write'); gets += 1; return clone(m.get(p)); }, set: (p, o) => { wrote = true; w.set(p, clone(o)); d.delete(p); }, del: p => { wrote = true; d.add(p); w.delete(p); } });
          w.forEach((o, p) => { sets += 1; m.set(p, o); }); d.forEach(p => { sets += 1; m.delete(p); });
          return r;
        });
        chain = run.catch(() => { });
        return run;
      }
    };
  }

  const api = { make, memStore, STAKES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BattleCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
