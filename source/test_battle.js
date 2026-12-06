// 第4.268版：ネット対戦の サーバー（server/battle/core.js）の テスト：node test_battle.js
//   サーバーの 決まりを 手元の 入れ物（memStore）で 動かして、アプリと 同じ CBNet.guest（net）・CBNet.serverLink で 2人を つなぐ（コンピュータの 考え CBCpu で 打つ）。
//   すぐ 対戦・部屋・最後まで・もう 1回・やめた・切れた（60秒）・2人とも 切れた・打たない（90秒）・配る 前に やめた・版が ちがう・ほかの 人は 入れない・読み書きの 数（料金）
global.CBRules = require('./cb/cb_rules.js'); global.CBCpu = require('./cb/cb_cpu.js');
const R = global.CBRules, C = global.CBCpu, N = require('./cb/cb_net.js'), B = require('./server/battle/core.js');
const fails = [];
function check(c, label) { console.log((c ? '  ✅ ' : '  ❌ ') + label); if (!c) fails.push(label); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
let T = Date.UTC(2026, 11, 6, 3, 0, 0);
const store = B.memStore();
let seed = 7; const rng = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const core = B.make({ store, R, N, rng, now: () => T });
const A = 'uidAAAAAAAAAAAAAAAAAAAAAA', Bu = 'uidBBBBBBBBBBBBBBBBBBBBBB', X = 'uidXXXXXXXXXXXXXXXXXXXXXX';
const call = uid => body => core.handle(uid, body);

// アプリの 形の 1人（guest net ＋ serverLink）：CBCpu で 打つ。stop＝来なく なる（切れた）
function player(uid, mid, name) {
  const P = { uid, name, ups: 0, ends: [], fins: [], states: [], last: null, acts: 0, stopped: false, ack: [] };
  P.link = N.serverLink(call(uid), mid, { every: 2, lost: 100000 });
  P.m = N.guest(P.link, { b: 'sky', f: {} }, { net: true });
  P.m.onState = s => { P.states.push(s); if (s === 'stake' && !P.noJoin) P.m.join(); };
  P.m.onFin = f => P.fins.push(f);
  P.m.onUpdate = u => {
    P.ups += 1; P.last = u.view;
    (u.ev || []).forEach(x => { if (x.e === 'end') P.ends.push(x.res); });
    if (P.lazy || P.stopped) return;
    setTimeout(() => {
      if (P.stopped || P.last !== u.view) return;
      const a = C.decide(u.view, rng); if (!a) return;
      P.acts += 1; P.m.act(a).then(r => P.ack.push(r.ok));
    }, 1);
  };
  P.m.start();
  P.stop = () => { P.stopped = true; P.link.close(); };
  return P;
}
async function until(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < (ms || 8000)) { if (fn()) return true; await sleep(3); } return false; }
const doc = mid => B.make({ store, R, N }).handle && JSON.parse(store.m.get('bt/' + mid).j);
// 試合の 中身を 書きかえる（テスト 用：セットした 回数など）
function patch(mid, f) { const d = store.m.get('bt/' + mid), M = JSON.parse(d.j); f(M); store.m.set('bt/' + mid, Object.assign({}, d, { j: JSON.stringify(M) })); }

(async () => {
  console.log('■ 入口');
  check((await core.handle('', { op: 'q', e: 5 })).why === 'auth' && (await core.handle(A, { op: 'zz' })).why === 'op' && (await core.handle(A, { op: 'q', e: 7 })).why === 'stake' && (await core.handle(A, { op: 'q', e: 100 })).why === 'stake',
    'ログインの しるしが ない・知らない op・決まって いない 枚数（7・100）は ことわる（5・10・15・30・50 だけ）');
  check(B.STAKES.join() === '5,10,15,30,50' && core.PROTO === N.PROTO, '枚数は 5・10・15・30・50（勝者 2倍）・やりとりの 版は アプリと 同じ（cb_net.js の PROTO）');

  console.log('■ すぐ 対戦 → 最後まで');
  const q1 = await core.handle(A, { op: 'q', e: 10 }), q2 = await core.handle(Bu, { op: 'q', e: 10 }), q3 = await core.handle(A, { op: 'q', e: 10 });
  check(q1.wait === true && q2.mid && q2.me === 1 && q3.mid === q2.mid && q3.me === 0, `同じ 枚数の 人が 来たら 試合（後から 来た 人は すぐ・待って いた 人は 次に 来た とき）${JSON.stringify([q1, q2.me, q3.me])}`);
  const qOther = await core.handle(X, { op: 'q', e: 5 });
  check(qOther.wait === true, 'ちがう 枚数の 人とは 組まない');
  const mid = q2.mid;
  check((await core.handle(X, { op: 'p', mid, k: 0 })).why === 'none' && (await core.handle(X, { op: 's', mid, m: '{"t":"bye"}', k: 0 })).why === 'none', 'ほかの 人は 試合を 見られない・送れない');
  const g0 = store.count;
  const pa = player(A, mid, 'A'), pb = player(Bu, mid, 'B');
  let ok = await until(() => pa.ends.length === 1 && pb.ends.length === 1, 20000);
  const g1 = store.count;
  check(ok && ['win:lose', 'lose:win', 'draw:draw'].includes(pa.ends[0] + ':' + pb.ends[0]) && pa.states.includes('stake') && pb.states.includes('stake'),
    `2人とも 部屋の 決まり（参加 10枚・勝者 20枚）を 見て 参加 → 配る → 最後まで（${pa.ends}／${pb.ends}・打った 手 ${pa.acts}＋${pb.acts}・届いた 知らせ ${pa.ups}＋${pb.ups}）`);
  const M1 = doc(mid);
  check(M1.ns[0] >= 3 && M1.ns[1] >= 3, `セットした 回数を 数える（${M1.ns}：どの 試合も 3ターンは ある）`);
  const ex = d => Date.parse(store.m.get(d).ex) - T;
  check(Math.abs(ex('bt/' + mid) - 30 * 86400000) < 5000 && Math.abs(ex('bu/' + A) - 86400000) < 60000, `消す 日（ex）：試合は 30日 あと・いまの 試合の しるしは 1日 あと（Firestore の TTL で 自動で 消える）`);
  check(M1.e === 10 && M1.w === 20 && M1.rs[0][0] === pa.ends[0] && M1.rs[0][1] === pb.ends[0] && M1.rs[0][2] === 'end' && M1.gs === 'end' && !M1.done && pa.m.stake.e === 10 && pa.m.stake.w === 20,
    `サーバーが 結果を とって おく（rs：${JSON.stringify(M1.rs)}）・試合は まだ 開いて いる（もう 1回 できる）`);
  check(pa.ack.every(Boolean) && pb.ack.every(Boolean) && pa.ack.length === pa.acts, '打った 手は ぜんぶ 通った（ack ok）');
  console.log(`  （1試合の 読み書き：読み ${g1.gets - g0.gets}・書き ${g1.sets - g0.sets}：ここは 2ミリ秒ごとに 見て いる ので 本物より 多い）`);
  // もう 1回
  pa.m.again(); await sleep(20); pb.m.again();
  ok = await until(() => pa.ends.length === 2 && pb.ends.length === 2, 20000);
  check(ok && doc(mid).g === 2 && doc(mid).rs.length === 2, `2人とも「もう 1回」→ 配り直して 2試合目も 最後まで（${pa.ends}／${pb.ends}）`);
  // 結果の あと 相手が いなく なった（60秒）→ 自分に「出た」
  pb.stop(); T += 61000; await sleep(30);
  ok = await until(() => pa.states.includes('bye'), 4000);
  check(ok && doc(mid).done === 'gone' && pa.fins.length === 0, '結果の あと 相手が 60秒 来ない → 相手が 出た（もう 1回は できない・勝ち負けは かわらない）');
  pa.stop();

  console.log('■ 対戦中に 切れた（60秒）・2人とも 切れた・やめた・打たない');
  async function game(e) {
    await core.handle(A, { op: 'q', e }); const r = await core.handle(Bu, { op: 'q', e });
    const a = player(A, r.mid, 'A'), b = player(Bu, r.mid, 'B');
    return { mid: r.mid, a, b };
  }
  // 切れた
  let G = await game(15); G.a.lazy = true; G.b.lazy = true;
  await until(() => G.a.ups >= 1 && G.b.ups >= 1, 6000);
  patch(G.mid, M => { M.ns = [3, 3]; });      // 2人とも 3回 セットした あと（序盤では ない）
  G.b.stop(); T += 30000; await sleep(20);
  check(!G.a.fins.length && doc(G.mid).gs === 'play', '相手が 30秒 来ない：まだ 待つ');
  T += 31000; ok = await until(() => G.a.fins.length === 1, 4000);
  let rB = await core.handle(Bu, { op: 'r', mid: G.mid });
  check(ok && G.a.fins[0].res === 'win' && G.a.fins[0].why === 'gone' && doc(G.mid).rs[0][0] === 'win' && rB.rs[0][0] === 'lose' && rB.rs[0][1] === 'gone' && rB.done === 'gone',
    `相手が 60秒 来ない → 残った 方の 勝ち（勝者 30枚）・切れた 方は あとで 聞くと「負け」（${JSON.stringify(G.a.fins)}・${JSON.stringify(rB.rs)}）`);
  G.a.stop();
  // 序盤（残った 方が まだ 3回 セットして いない）に 切れた → 残った 方は 数えない（void：参加コインが 戻る）・切れた 方は 負け
  G = await game(15); G.a.lazy = true; G.b.lazy = true;
  await until(() => G.a.ups >= 1 && G.b.ups >= 1, 6000);
  patch(G.mid, M => { M.ns = [2, 3]; });
  G.b.stop(); T += 30000; await sleep(20); T += 31000; ok = await until(() => G.a.fins.length === 1, 4000);      // 残った 方は 見に 来て いる（30秒 ずつ）
  rB = await core.handle(Bu, { op: 'r', mid: G.mid });
  check(ok && G.a.fins[0].res === 'void' && G.a.fins[0].why === 'gone' && doc(G.mid).rs[0].join() === 'void,lose,gone' && rB.rs[0][0] === 'lose',
    `序盤（残った 方の セット 2回）に 相手が 60秒 来ない → 残った 方は 数えない（参加コインが 戻る：にせの 相手で コインを ふやせない）・切れた 方は 負け（${JSON.stringify(G.a.fins)}）`);
  G.a.stop();
  // 2人とも 切れた
  G = await game(15); G.a.lazy = true; G.b.lazy = true;
  await until(() => G.a.ups >= 1 && G.b.ups >= 1, 6000);
  G.a.stop(); G.b.stop(); T += 65000;
  const rA2 = await core.handle(A, { op: 'r', mid: G.mid }), rB2 = await core.handle(Bu, { op: 'r', mid: G.mid });
  check(rA2.rs[0][0] === 'void' && rA2.rs[0][1] === 'both' && rB2.rs[0][0] === 'void', `2人とも 切れた（あとで 来た 方が 見る）→ 2人とも 返す（void）${JSON.stringify([rA2.rs, rB2.rs])}`);
  // やめた
  G = await game(30); G.a.lazy = true; G.b.lazy = true;
  await until(() => G.a.ups >= 1 && G.b.ups >= 1, 6000);
  patch(G.mid, M => { M.ns = [3, 3]; });
  G.a.m.leave(); ok = await until(() => G.b.fins.length === 1 && G.b.states.includes('bye'), 4000);
  check(ok && G.b.fins[0].res === 'win' && G.b.fins[0].why === 'bye' && doc(G.mid).rs[0].join() === 'lose,win,bye' && doc(G.mid).done === 'bye',
    '対戦中に やめた（諦めた）→ その 場で 相手の 勝ち（15:47）・やめた 方は 負け');
  G.a.stop(); G.b.stop();
  G = await game(30); G.a.lazy = true; G.b.lazy = true;
  await until(() => G.a.ups >= 1 && G.b.ups >= 1, 6000);
  G.a.m.leave(); ok = await until(() => G.b.fins.length === 1, 4000);
  check(ok && G.b.fins[0].res === 'void' && G.b.fins[0].why === 'bye' && doc(G.mid).rs[0].join() === 'lose,void,bye', '配られて すぐ やめた（相手は まだ 3回 セットして いない）→ やめた 方は 負け・相手は 数えない（参加コインが 戻る）');
  G.a.stop(); G.b.stop();
  // 打たない（90秒）
  G = await game(50); G.a.lazy = true; G.b.lazy = true;
  await until(() => G.a.ups >= 1 && G.b.ups >= 1, 6000);
  const setOne = P => { const h = P.last.my.hand; return P.m.act({ t: 'set', u: h[0].u }); };
  const sv = await setOne(G.a);
  patch(G.mid, M => { M.ns = [3, 3]; });
  for (let s = 0; s < 4; s++) { T += 25000; await sleep(15); }
  ok = await until(() => G.a.fins.length === 1, 4000);
  check(sv.ok && ok && G.a.fins[0].res === 'win' && G.a.fins[0].why === 'slow' && doc(G.mid).rs[0][1] === 'lose', `打つ 番の 人が 90秒 打たない（アプリが 止まった）→ 負け（${JSON.stringify(G.a.fins)}）`);
  G.a.stop(); G.b.stop();

  console.log('■ つなぎ直す（アプリを 開き直した）・あとで やめる（op x）');
  G = await game(10); G.a.lazy = true; G.b.lazy = true;
  await until(() => G.a.ups >= 1 && G.b.ups >= 1, 6000);
  const turn0 = G.b.last.turn;
  G.b.stop();                                          // B の アプリが 閉じた（知らせが たまる）
  const a1 = C.decide(G.a.last, rng), sa = a1 ? await G.a.m.act(a1) : { ok: false }; T += 5000; await sleep(20);      // A が 1手（B には 知らせが たまる）
  const nq = doc(G.mid).q[1].length;
  const nb = player(Bu, G.mid, 'B2'); nb.lazy = true;   // 開き直した：新しい guest（k は 0 から）
  ok = await until(() => nb.ups >= 1, 4000);
  check(sa.ok && nq >= 1 && ok && nb.states.includes('stake') && !nb.states.includes('bad') && nb.ups === 1 && nb.last.turn === turn0 && JSON.stringify(nb.last) === JSON.stringify(R.view(doc(G.mid).S, 1)),
    `つなぎ直した → たまって いた 前の 知らせ（${nq}こ）は すてて「参加」で いまの 場が 1つ 届く（おかしい 知らせ あつかいに しない）`);
  G.a.lazy = false; nb.lazy = false;
  setTimeout(() => { const a = C.decide(nb.last, rng); if (a) { nb.acts += 1; nb.m.act(a).then(r => nb.ack.push(r.ok)); } }, 1);
  ok = await until(() => G.a.ends.length === 1 && nb.ends.length === 1, 20000);
  check(ok && ['win:lose', 'lose:win', 'draw:draw'].includes(G.a.ends[0] + ':' + nb.ends[0]) && doc(G.mid).rs[0][2] === 'end', `つなぎ直した あと 最後まで（${G.a.ends}／${nb.ends}）`);
  G.a.stop(); nb.stop();
  G = await game(15); G.a.lazy = true; G.b.lazy = true;
  await until(() => G.a.ups >= 1 && G.b.ups >= 1, 6000);
  G.b.stop();
  const xo = await core.handle(X, { op: 'x', mid: G.mid }), xq = await core.handle(Bu, { op: 'x', mid: G.mid }), rq = await core.handle(Bu, { op: 'r', mid: G.mid });
  ok = await until(() => G.a.fins.length === 1, 4000);
  check(xo.why === 'none' && xq.ok && rq.rs[0][0] === 'lose' && rq.rs[0][1] === 'bye' && rq.done === 'bye' && ok && G.a.fins[0].res === 'void' && G.a.fins[0].why === 'bye',
    'アプリを 開き直して「やめる」（op x）→ その 場で 負け（序盤なので 相手は 数えない）・ほかの 人は やめさせられない');
  G.a.stop();

  console.log('■ 配る 前');
  const c1 = await core.handle(A, { op: 'q', e: 5 });
  const cx = await core.handle(A, { op: 'qx', e: 5 }), c2 = await core.handle(Bu, { op: 'q', e: 5 });
  check(c1.wait && cx.ok && c2.wait === true, '待って いた 人が やめた → 次の 人は 組まない（待つ）');
  await core.handle(Bu, { op: 'qx', e: 5 });
  await core.handle(A, { op: 'q', e: 5 }); const c3 = await core.handle(Bu, { op: 'q', e: 5 });
  await core.handle(A, { op: 'qx', e: 5 });      // 組んだ あとに やめた（まだ 配って いない）
  const pB = player(Bu, c3.mid, 'B');
  ok = await until(() => pB.states.includes('bye'), 4000);
  check(ok && doc(c3.mid).done === 'cancel' && doc(c3.mid).rs.length === 0, '組んだ あと 配る 前に やめた → 相手に「出た」・試合なし（コインは 動かない）');
  pB.stop();
  await core.handle(A, { op: 'q', e: 5 }); T += 13000; const c4 = await core.handle(Bu, { op: 'q', e: 5 });
  check(c4.wait === true, '待って いた 人が 12秒 来ない（アプリを 閉じた）→ いない あつかい');
  await core.handle(Bu, { op: 'qx', e: 5 });
  await core.handle(A, { op: 'q', e: 5 }); const c5 = await core.handle(Bu, { op: 'q', e: 5 });
  const pA5 = player(A, c5.mid, 'A'); pA5.noJoin = true;
  T += 31000; ok = await until(() => pA5.states.includes('bye'), 4000);
  check(ok && doc(c5.mid).done === 'nobody', '組んだ 相手が 30秒 来ない（配る 前）→ やめ（コインは 動かない）');
  pA5.stop();

  console.log('■ 部屋（友達と：6けた）');
  const rc = await core.handle(A, { op: 'rc', e: 30, gm: true });
  const rw1 = await core.handle(A, { op: 'rw', code: rc.code }), self = await core.handle(A, { op: 'rj', code: rc.code });
  const rj = await core.handle(Bu, { op: 'rj', code: rc.code }), rw2 = await core.handle(A, { op: 'rw', code: rc.code }), rj2 = await core.handle(X, { op: 'rj', code: rc.code });
  check(/^[0-9]{6}$/.test(rc.code) && rw1.wait && self.why === 'self' && rj.mid && rj.e === 30 && rj.gm === true && rw2.mid === rj.mid && rw2.me === 0 && rj2.why === 'none',
    `部屋を 作る（6けた）→ 友達が 入る（参加 30枚・決戦宝石 あり）→ 作った 人も 試合へ・3人目は 入れない・自分の 部屋には 入らない`);
  const pr = [player(A, rj.mid, 'A'), player(Bu, rj.mid, 'B')];
  ok = await until(() => pr[0].ends.length === 1 && pr[1].ends.length === 1, 20000);
  check(ok && pr[0].m.gm.on === true && pr[0].last.my.gem && pr[0].last.op.gem, `部屋の 試合も 最後まで（決戦宝石：2人とも 5つ・おたがいに 見える）${pr[0].ends}／${pr[1].ends}`);
  pr.forEach(P => P.stop());
  const rc2 = await core.handle(A, { op: 'rc', e: 5 }); T += 26000;
  check((await core.handle(Bu, { op: 'rj', code: rc2.code })).why === 'none' && (await core.handle(Bu, { op: 'rj', code: '12345' })).why === 'code', '作った 人が 25秒 来ない 部屋・5けたの 番号には 入れない');
  const rc3 = await core.handle(A, { op: 'rc', e: 5 }); await core.handle(A, { op: 'rx', code: rc3.code });
  check((await core.handle(Bu, { op: 'rj', code: rc3.code })).why === 'none', '部屋を やめた → 入れない');

  console.log('■ 版が ちがう・おかしな 字');
  await core.handle(A, { op: 'q', e: 5 }); const v1 = await core.handle(Bu, { op: 'q', e: 5 });
  const vb = player(Bu, v1.mid, 'B');
  const old = await core.handle(A, { op: 's', mid: v1.mid, m: JSON.stringify({ t: 'hello', v: N.PROTO - 1, dz: {} }), k: 0 });
  ok = await until(() => vb.states.includes('ver'), 4000);
  check(old.m.some(x => JSON.parse(x[1]).v === N.PROTO) && ok && doc(v1.mid).done === 'ver', '前の 版の アプリ（PROTO が ちがう）→ 2人とも「アプリの 版が 違う」');
  vb.stop();
  await core.handle(A, { op: 'q', e: 5 }); const w1 = await core.handle(Bu, { op: 'q', e: 5 });
  const wa = player(A, w1.mid, 'A'), wb = player(Bu, w1.mid, 'B'); wa.lazy = wb.lazy = true;
  await until(() => wa.ups >= 1 && wb.ups >= 1, 6000);
  const bad = await core.handle(A, { op: 's', mid: w1.mid, m: JSON.stringify({ t: 'act', id: 5, a: { t: 'set', u: '<b>' } }), k: 0 });
  const big = await core.handle(A, { op: 's', mid: w1.mid, m: 'x'.repeat(30000), k: 0 });
  check(bad.m.some(x => { const o = JSON.parse(x[1]); return o.t === 'ack' && o.id === 5 && o.ok === false; }) && big.ok && doc(w1.mid).gs === 'play', 'おかしな 手（形が ちがう）・大きすぎる 字は 通さない（試合は そのまま）');
  // 相手の 手札は 送られて こない（見て いない カードは k が ない）
  const opHand = wa.last.op.hand;
  check(Array.isArray(opHand) && opHand.every(c => c.k == null || c.seen) && JSON.stringify(doc(w1.mid).q[0]).indexOf('"pk"') < 0, '相手の 手札の 中身は 送らない（見た カード だけ：R.view）');
  wa.stop(); wb.stop();

  console.log('■ 書きこみを へらす（来た しるしは 10秒ごと）');
  await core.handle(A, { op: 'q', e: 5 }); const z1 = await core.handle(Bu, { op: 'q', e: 5 });
  await core.handle(A, { op: 'p', mid: z1.mid, k: 0 });
  const s0 = store.count.sets; for (let n = 0; n < 5; n++) { T += 1000; await core.handle(A, { op: 'p', mid: z1.mid, k: 0 }); }
  const s1 = store.count.sets; T += 10000; await core.handle(A, { op: 'p', mid: z1.mid, k: 0 });
  check(s1 === s0 && store.count.sets === s1 + 1, `1秒ごとに 見ても 書かない（${s1 - s0}回）・10秒 たったら 1回 書く（来た しるし）`);

  console.log(fails.length ? `\n❌ ${fails.length} NG` : '\n✅ ぜんぶ OK');
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
