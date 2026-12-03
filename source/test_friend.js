// フレンド（friend/friend_core.js）の テスト：node test_friend.js
const C = require('./friend/friend_core.js');
const nodeCrypto = require('crypto');
let fails = [];
function check(c, label) { console.log((c ? '  ✅ ' : '  ❌ ') + label); if (!c) fails.push(label); }
const J = x => JSON.stringify(x);

// ---- SHA-256・HMAC（node の crypto と くらべる）----
let ok = true, okH = true;
for (let n = 0; n < 300; n++) {
  const b = nodeCrypto.randomBytes(n), want = nodeCrypto.createHash('sha256').update(b).digest('hex');
  if (C.hex(C.sha256(new Uint8Array(b))) !== want) ok = false;
  const k = nodeCrypto.randomBytes((n * 7) % 140), wh = nodeCrypto.createHmac('sha256', k).update(b).digest('hex');
  if (C.hex(C.hmac(new Uint8Array(k), new Uint8Array(b))) !== wh) okH = false;
}
check(ok, 'SHA-256：0〜299 バイトの でたらめ 300こ が node の crypto と 同じ（64 バイトの 区切りの まわり も）');
check(okH, 'HMAC-SHA256：鍵 0〜139 バイト（64 より 長い 鍵も）・中身 0〜299 バイトで node の crypto と 同じ');
check(C.hex(C.sha256('テンゲル')) === nodeCrypto.createHash('sha256').update('テンゲル', 'utf8').digest('hex'), '日本語の 字は UTF-8 で 計算');
const big = nodeCrypto.randomBytes(70000);
check(C.hex(C.sha256(new Uint8Array(big))) === nodeCrypto.createHash('sha256').update(big).digest('hex'), '70,000 バイトでも 同じ');
check(/^[0-9a-f]{32}$/.test(C.rand(16)) && C.rand(16) !== C.rand(16), 'でたらめ（16 バイト ＝ 32字）は 毎回 ちがう');

// ---- 合図（10分ごとに かわる 16字）----
const A = C.newMe(), B = C.newMe(); A.name = 'あきら'; B.name = 'ゆうき';
check(/^f[0-9a-f]{16}$/.test(A.fid) && /^[0-9a-f]{32}$/.test(A.bk) && A.fid !== B.fid, '自分の 番号（f＋16字）と 合図の 鍵（32字）');
const slot = C.slotOf(Date.UTC(2026, 11, 3, 9, 0, 0));
check(C.slotOf(Date.UTC(2026, 11, 3, 9, 9, 59)) === slot && C.slotOf(Date.UTC(2026, 11, 3, 9, 10, 0)) === slot + 1, '区切りは 10分');
const tA = C.token(A.bk, slot);
check(/^[0-9a-f]{16}$/.test(tA) && tA !== C.token(A.bk, slot + 1) && tA !== C.token(B.bk, slot), '合図は 16字・区切りが かわると ちがう 字・人ごとに ちがう 字');
const pk = C.pairKey(C.rand(16), C.rand(16));
const fA = { fid: A.fid, bk: A.bk, pk, name: 'あきら' }, fB = { fid: B.fid, bk: B.bk, pk, name: 'ゆうき' };
check(C.matchToken([fB, fA], tA, slot) === fA && C.matchToken([fA], C.token(A.bk, slot - 1), slot) === fA && C.matchToken([fA], C.token(A.bk, slot + 1), slot) === fA, '合図から フレンドが わかる（前後 1つの 区切りも：時計の ずれ）');
check(C.matchToken([fA], C.token(A.bk, slot - 2), slot) === null && C.matchToken([fB], tA, slot) === null && C.matchToken([fA], 'xyz', slot) === null, '2つ 前の 区切り・ほかの 人・形の ちがう 字は わからない');
const ph1 = C.rand(16), ph2 = C.rand(16);
check(C.pairKey(ph1, ph2) === C.pairKey(ph2, ph1) && /^[0-9a-f]{32}$/.test(C.pairKey(ph1, ph2)), '2人の 鍵は どちらの 順でも 同じ（32字）');

// ---- 更新の 申しこみ（up）----
const ctx = JSON.stringify(C.upCtx(A, fB, slot));      // A が B に 申しこむ（B の 側の A の 記録 fA で たしかめる）
const pc = C.parseCtx(ctx);
check(pc && pc.t === 'up' && pc.f === A.fid && C.checkUp(pc, [fA], slot) === fA, 'フレンドの 申しこみは 通る');
check(C.checkUp(pc, [fA], slot + 1) === fA && C.checkUp(pc, [fA], slot + 2) === null, '区切りが 2つ ずれると 通らない（あとから 同じ 申しこみを 使いまわせない）');
check(C.checkUp(pc, [Object.assign({}, fA, { pk: C.rand(16) })], slot) === null, '鍵が ちがう（フレンドを 外した あと 作り直した 人・にせもの）は 通らない');
check(C.checkUp(pc, [], slot) === null && C.checkUp(C.parseCtx(JSON.stringify(Object.assign(C.upCtx(A, fB, slot), { h: '0'.repeat(24) }))), [fA], slot) === null, 'フレンドで ない・しるしが ちがう は 通らない');
check(C.parseCtx('{"t":"up","v":1,"f":"fx","s":1,"h":"aa"}') === null && C.parseCtx('nope') === null && C.parseCtx('{"t":"req","v":1,"f":"' + A.fid + '","n":"  "}') === null, '形の ちがう 申しこみは 読まない');
const rq = C.parseCtx(JSON.stringify({ t: 'req', v: 1, n: 'あき\u202eら<b>12345678901', f: A.fid }));
check(rq && rq.t === 'req' && rq.n === 'あきら<b>123456' && rq.f === A.fid, '追加の 申しこみ：名前は 向きを かえる 字を 消して 12字まで（タグの 字は 字の まま：画面は 字で 出す）');

// ---- 保存 ----
const st = C.normStore({ me: C.newMe(), show: { pay: true, fig: 'yes' }, near: false, friends: [fA, fA, fB, { fid: 'bad' }, Object.assign({}, fB, { fid: A.fid })] });
check(/^f[0-9a-f]{16}$/.test(st.me.fid) && st.show.pay === true && st.show.fig === false && st.show.rec === false && st.near === false, '保存：見せる 項目は true だけ オン（はじめは ぜんぶ オフ）・お知らせの オン／オフ');
check(st.friends.length === 2 && st.friends[0].fid === A.fid && st.friends[1].fid === B.fid, '保存：同じ フレンドは 1人・形の ちがう もの は 入れない');
const st2 = C.normStore(null);
check(/^f[0-9a-f]{16}$/.test(st2.me.fid) && st2.friends.length === 0 && st2.near === true && C.SHOW.every(k => st2.show[k] === false), 'はじめて：自分の 番号を 作る・フレンド 0人・お知らせは オン・見せる 項目は ぜんぶ オフ');
const many = []; for (let i = 0; i < 70; i++) many.push({ fid: 'f' + (1e15 + i).toString(16).padStart(16, '0'), bk: C.rand(16), pk: C.rand(16), name: 'n' + i });
check(C.normStore({ friends: many }).friends.length === C.MAX && C.MAX === 50, 'フレンドは 50人まで');

// ---- 近況 ----
const src = { pay: { yen: 15230, race: '12/3 X 11R' }, streak: 4, rec: { reads: 25, hits: 9, dec: 20 }, quest: { m: '2026-12', clr: 5 }, farm: 'あきら牧場', horse: 'ハヤテ', oshi: ['A', '', 'B'],
  fig: [{ n: 3, info: { v: 2, race: 'R', date: '2026/12/3', sub: '12頭', lines: ['1着 6番', '2着 2番'], money: '購入 1,000円 → 回収 15,230円' } }, { n: 2, info: {} }] };
const none = C.buildSnap(A, st2.show, src, 1000);
check(J(Object.keys(none).sort()) === J(['at', 'fid', 'name', 'v']), '見せる 項目が ぜんぶ オフ：名前 だけ（ほかは 入れない）');
const allOn = {}; C.SHOW.forEach(k => { allOn[k] = true; });
const full = C.buildSnap(A, allOn, src, 1000);
check(full.pay.yen === 15230 && full.streak === 4 && full.rec.reads === 25 && full.quest.clr === 5 && full.farm === 'あきら牧場' && full.horse === 'ハヤテ' && J(full.oshi) === J(['A', 'B']), 'ぜんぶ オン：高額的中・連続的中・戦績・決戦調査・牧場・馬・推し馬');
check(full.fig.length === 1 && full.fig[0].n === 3 && full.fig[0].info.money === '購入 1,000円 → 回収 15,230円' && full.fig[0].info.lines.length === 2, '思い出フィギュア：デザインと ボードの 字（購入・回収の 金額も：15:04「5.みせる！」）・ない デザインは 入れない');
const half = C.buildSnap(A, Object.assign({}, st2.show, { streak: true, farm: true }), src, 1000);
check(half.streak === 4 && half.farm === 'あきら牧場' && !('pay' in half) && !('fig' in half), 'オンの 項目 だけ');
// 届いた 近況を たしかめる
const evil = { v: 1, fid: A.fid, name: '<img src=x onerror=1>あき', at: 5, pay: { yen: -3, race: 'x' }, streak: 1e9, rec: { reads: 5, hits: 9, dec: 3 }, quest: { m: '2026-1', clr: 3 }, farm: 'a'.repeat(50), oshi: Array(40).fill('z'), fig: [{ n: 4, info: { race: 'r', lines: Array(10).fill('l') } }, { n: 99 }], extra: 'x' };
const cs = C.cleanSnap(evil, A.fid);
check(cs && cs.name === '<img src=x o' && !cs.pay && !('streak' in cs) && !cs.rec && !cs.quest && cs.farm.length === 12 && cs.oshi.length === 25 && cs.fig.length === 1 && cs.fig[0].info.lines.length === 6 && !('extra' in cs),
  'おかしな 近況：範囲の 外の 数は すてる・字は 長さを 切る・数を 切る・知らない 項目は 入れない（名前の タグは 字の まま：画面は textContent）');
check(C.cleanSnap(evil, B.fid) === null && C.cleanSnap({ v: 2, fid: A.fid }) === null && C.cleanSnap('x') === null, 'ちがう 人の 近況・版の ちがう 近況は 使わない');

// ---- 戦績の 数 ----
const recs = [
  { date: '2026-12-01', r: 1, s: '的中', pay: 500, race: 'a' }, { date: '2026-12-01', r: 2, s: '的中', pay: 2000, race: 'b' }, { date: '2026-12-01', r: 3, s: '不的中' },
  { date: '2026-12-02', r: 5, s: '的中', pay: 300 }, { date: '2026-12-02', r: 1, s: '的中', pay: 100 }, { date: '2026-11-30', r: 9, s: '的中', pay: 50 },
  { date: '2026-12-03', r: 1, s: '結果待ち' }, { date: '2026-12-03', r: 2, s: '未購入' }, { date: '2026-12-02', r: 7, s: '的中', pay: 9000, race: 'big' }];
const S1 = C.stats(recs);
check(S1.reads === 9 && S1.hits === 6 && S1.dec === 7 && S1.pay.yen === 9000 && S1.pay.race === 'big', '読み込んだ レース 9・的中 6・結果が 出た 7・高額的中は いちばん 大きい 払戻（9,000円）');
check(S1.streak === 3, '連続的中の 最高記録：日付・R の 順（11/30 9R・12/1 1R・2R ＝ 3 → 3R で 切れる → 12/2 1R・5R・7R ＝ 3）＝ 3');
check(C.stats([]).reads === 0 && C.stats([]).streak === 0 && C.stats([]).pay === null, '記録なし');

// ---- ランキング ----
const rows = [
  { fid: 'f1', name: 'じぶん', me: true, snap: { pay: { yen: 9000 }, streak: 3, rec: { reads: 30, hits: 6, dec: 20 } } },
  { fid: 'f2', name: 'B', snap: { pay: { yen: 15000 }, streak: 3, rec: { reads: 8, hits: 8, dec: 8 } } },
  { fid: 'f3', name: 'C', snap: { pay: { yen: 9000 }, rec: { reads: 50, hits: 20, dec: 40 } } },
  { fid: 'f4', name: 'D', snap: {} },
  { fid: 'f5', name: 'E', snap: { streak: 7, rec: { reads: 11, hits: 1, dec: 10 } } },
  { fid: 'f6', name: 'F', snap: { rec: { reads: 10, hits: 9, dec: 9 } } }];
const rp = C.ranking(rows, 'pay');
check(J(rp.map(x => [x.name, x.rank])) === J([['B', 1], ['じぶん', 2], ['C', 2]]), '高額的中：払戻の 円で（同じ 金額は 同じ 順位・見せて いない 人は 入らない）');
const rs = C.ranking(rows, 'streak');
check(J(rs.map(x => [x.name, x.rank])) === J([['E', 1], ['じぶん', 2], ['B', 2]]), '連続的中：最高記録で');
const rr = C.ranking(rows, 'rec');
check(J(rr.map(x => [x.name, x.rank, x.low])) === J([['C', 1, false], ['じぶん', 2, false], ['E', 3, false], ['F', 4, true], ['B', 4, true]]), '戦績：的中率で・読み込みが 10レース 以下は 最下位（的中率が 高くても・その 中は 的中の 数の 順）');

// ---- やりとりの 字 ----
const hi = C.parseMsg(JSON.stringify({ t: 'hi', fid: A.fid, name: 'あきら', bk: A.bk, ph: ph1 }));
check(hi && hi.t === 'hi' && hi.name === 'あきら' && C.parseMsg(JSON.stringify({ t: 'hi', fid: A.fid, name: '', bk: A.bk, ph: ph1 })) === null, 'あいさつ（hi）：名前・番号・鍵');
const sm = C.parseMsg(JSON.stringify({ t: 'snap', snap: full }));
check(sm && sm.snap.fid === A.fid && sm.snap.pay.yen === 15230, '近況（snap）');
check(C.parseMsg('x'.repeat(70000)) === null && C.parseMsg('{"t":"zzz"}') === null && C.parseMsg('{"t":"end"}').t === 'end', '長すぎる・知らない 字は 読まない');
check(JSON.stringify({ t: 'snap', snap: C.buildSnap(A, allOn, Object.assign({}, src, { fig: Array(40).fill(src.fig[0]), oshi: Array(25).fill('ああああああああああああああああああああああああああああああ') }), 1) }).length < C.MSG_MAX, 'いちばん 大きい 近況（フィギュア 40・推し馬 25）でも 1回で 送れる 大きさ');

// ---- 第4.262版：ネットの フレンド（サーバー）の 部品 ----
const U1 = 'AbCdEfGhIjKlMnOpQrStUvWxYz12', U2 = 'ZyXwVuTsRqPoNmLkJiHgFeDcBa98';
const codes = new Set(); for (let i = 0; i < 300; i++) codes.add(C.newCode());
check([...codes].every(c => /^[A-HJ-NP-Z2-9]{8}$/.test(c)) && codes.size > 295, 'フレンドコード：8字（0・O・1・I なし）・毎回 ちがう');
check(C.normCode(' abcd-efgh ') === 'ABCDEFGH' && C.normCode('ＡＢＣＤ－ＥＦＧＨ') === 'ABCDEFGH' && C.normCode('ABCDーEFGH') === 'ABCDEFGH' && C.normCode('ABCDEFG0') === '' && C.normCode('ABCDEFG') === '' && C.fmtCode('ABCDEFGH') === 'ABCD-EFGH',
  'コードの 入力：小文字・全角・区切りは なおす／0 や 足りない ときは だめ・表示は ABCD-EFGH');
check(C.isUid(U1) && !C.isUid('short') && !C.isUid(U1 + '<') && !C.isUid(null), 'サーバーの 番号の 形');
const sU = C.buildSnap(A, allOn, src, 5, U1), cU = C.cleanSnap(JSON.parse(JSON.stringify(Object.assign({}, sU, { lp: { 'deadbeef': '0123456789abcdef', 'zz': 'x', '12345678': 'short' } }))));
check(sU.u === U1 && cU.u === U1 && J(cU.lp) === J({ deadbeef: '0123456789abcdef' }) && C.buildSnap(A, allOn, src, 5, 'bad').u === undefined, '近況に 自分の サーバーの 番号（u）・つなぐ しるし（lp：形が ちがう ものは 捨てる）');
check(C.snapHash(sU) === C.snapHash(Object.assign({}, sU, { at: 99 })) && C.snapHash(sU) !== C.snapHash(Object.assign({}, sU, { name: 'x' })), '近況の しるし：時刻は 見ない・中身が かわれば かわる');
const pk1 = C.rand(16);
check(C.linkProof(pk1, U1) !== C.linkProof(pk1, U2) && C.linkProof(pk1, U1) !== C.linkProof(C.rand(16), U1) && /^[0-9a-f]{8}$/.test(C.linkKey(pk1)), 'つなぐ しるし：2人の 鍵と 番号で きまる（鍵を 知らない 人は 作れない）');
const stN = C.normStore({ me: A, friends: [{ fid: B.fid, u: U2, name: 'ネット' }, { fid: 'f' + 'c'.repeat(16), name: '鍵も 番号も ない' }, { fid: 'f' + 'd'.repeat(16), bk: A.bk, pk: pk1, name: '近く', lu: U2 }],
  net: { on: true, u: U1, code: 'abcd-efgh', inbox: [{ f: U2, n: '<b>x</b>', i: 'f' + 'e'.repeat(16), at: 5 }, { f: U1, n: '自分' }, { f: 'bad' }], outbox: [{ t: U2, c: 'zz' }], blocks: [{ u: U2, n: 'b' }, { u: U2 }] } });
check(stN.friends.length === 2 && stN.friends[0].bk === '' && stN.friends[0].u === U2 && stN.friends[1].lu === U2 && stN.net.code === 'ABCDEFGH' && stN.net.inbox.length === 1 && stN.net.inbox[0].n === '<b>x</b>' && stN.net.outbox[0].c === '' && stN.net.blocks.length === 1,
  '保存の 形：ネット だけの フレンド（鍵なし）・近くの フレンドの 番号（lu）・申請・ブロック（形が ちがう ものは 捨てる）');
check(C.checkUp(C.parseCtx(JSON.stringify(C.upCtx(B, { pk: '' }, 7))), stN.friends, 7) === null && C.matchToken(stN.friends.slice(0, 1), C.token('', 7), 7) === null,
  'ネット だけの フレンド（近くの 鍵なし）の 名前で 近くの 申しこみ・合図を 作っても 受けない');
check(J(C.normNet({ on: true, u: 'bad' })) === J(C.normNet(null)) && C.normNet(null).on === false, 'ネットの 状態：番号が ない ときは 始めて いない あつかい');
const doc = C.fsDoc({ name: 'projects/p/databases/(default)/documents/reqs/' + U1 + '_' + U2, fields: { t: { stringValue: U1 }, n: { stringValue: 'x' }, at: { timestampValue: '2026-12-04T00:00:00Z' }, z: { mapValue: {} } } });
check(doc._id === U1 + '_' + U2 && doc.t === U1 && doc.at === Date.parse('2026-12-04T00:00:00Z') && doc.z === null && C.fsDoc(null) === null, 'Firestore の 値（REST）を 読む');

console.log(fails.length ? `\n❌ ${fails.length} NG` : '\n✅ ぜんぶ OK');
process.exit(fails.length ? 1 : 0);
