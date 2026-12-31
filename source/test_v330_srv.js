// 第4.330版の テスト（test_v330.py）用の にせの サーバー：node test_v330_srv.js <ポート>
//   POST /hb ｛u, b｝＝馬バトルの サーバー（server/battle/horse.js を 手元の 入れ物 memStore で：Cloud Run の index.js と 同じ 決まり・op 'v' に hb）
//   POST /ctl ｛do, …｝＝mode：'on'・'old'（馬バトルの ない 前の サーバー）・'down'（つながらない）／skew：時計を 進める／ice：時計を 止める（重い パソコンでも 応援を しめる 時刻が 来ない ように）／state：試合の ようす／win：つぎの 試合から 勝つ 人（0・1：くじを 選び直す）
'use strict';
const http = require('http'), S = __dirname, D = require(S + '/tc/race/duel.js'), R = require(S + '/tc/race/duel_room.js'), H = require(S + '/server/battle/horse.js'), B = require(S + '/server/battle/core.js');
let skew = 0, mode = 'on', want = -1, n = 0, ice = 0; const log = [];
const now = () => (ice || Date.now()) + skew, store = B.memStore();
// 勝つ 人を 決めたい とき：D.make を 引き直す（応援の くじは「発動しない」に）
const D2 = Object.assign({}, D, { make: (...a) => { let E; do { E = D.make(...a); E.cheer = E.cheer.map(c => c.map(() => [.99, .99])); } while (want >= 0 && D.decide(E).base !== want); return want >= 0 ? E : D.make(...a); } });
const src = require('fs').readFileSync(S + '/tc/race/duel_room.js', 'utf8'), R2 = new Function('TengerDuel', src.replace(/^if\(typeof module.*$/m, '') + ';return TengerDuelRoom;')(D2);
const h = H.make({ store, D: D2, R: R2, now, id: () => 'match' + String(++n).padStart(12, '0') });
http.createServer((q, s) => {
  const send = o => { s.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); s.end(JSON.stringify(o)); };
  let t = ''; q.on('data', x => { t += x; }); q.on('end', async () => {
    let o = {}; try { o = JSON.parse(t); } catch (e) { /* なし */ }
    if (q.url === '/ctl') {
      if (o.do === 'mode') mode = o.v; if (o.do === 'skew') skew += o.v; if (o.do === 'ice') { if (ice) skew -= Date.now() - ice; ice = o.v ? Date.now() : 0; }      // 動かす ときは 止めた 所から（時間が とぶと「相手が 30秒 来ない」に なる）
      if (o.do === 'win') want = o.v; if (o.do === 'log') return send(log.splice(0));
      if (o.do === 'state') { const d = store.m.get('ht/' + o.mid); return send(d ? JSON.parse(d.j) : null); }
      return send({ ok: true });
    }
    if (mode === 'down') return send({ ok: false, why: 'net' });
    log.push([o.u, o.b && o.b.op, o.b && o.b.m]); if (log.length > 5000) log.splice(0, 2000);
    if (o.b && o.b.op === 'v') return send(mode === 'old' ? { ok: true, gq: 1 } : { ok: true, gq: 1, hb: D.V });
    if (mode === 'old') return send({ ok: false, why: 'op' });
    send(await h.handle(o.u, o.b));
  });
}).listen(+process.argv[2], () => console.log('ready'));
