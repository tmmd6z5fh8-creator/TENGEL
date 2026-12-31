// テンゲル ネット対戦の サーバー（第4.268版）：Cloud Run（日本：asia-northeast1）で 動く 入口。決まりは core.js（ルールは cb_rules.js・やりとりの 形は cb_net.js：組み立ての ときに アプリと 同じ ファイルを 写す）
//   ・第4.330版：馬バトル（トレーニングセンターの レースの 通信対戦）の 窓口（op＝h…）は horse.js（決まりは duel.js・進め役は duel_room.js・抽選は skills.js・応援は cheer.js：アプリの tc/race と 同じ ファイル）
//   ・POST /api ｛op, …｝：Authorization: Bearer ＜Firebase の ログインの しるし（名前なしの アカウント）＞ → uid（firebase-admin が 確かめる）
//   ・保存は Firestore（同じ プロジェクトの (default)：bt・bq・bu・br／馬バトルは ht・hq・hu・hr。アプリの ルールでは 読めない・書けない）
//   ・同じ 人の 呼びすぎを 止める（1秒に 8回 まで）・本文は 32KB まで
'use strict';
const http = require('http');
const crypto = require('crypto');
const admin = require('firebase-admin');
global.CBRules = require('./cb_rules.js');
const R = global.CBRules, N = require('./cb_net.js'), Core = require('./core.js');

admin.initializeApp();
const db = admin.firestore();
const store = {
  async get(p) { const s = await db.doc(p).get(); return s.exists ? s.data() : null; },
  tx(fn) {
    return db.runTransaction(t => fn({
      get: async p => { const s = await t.get(db.doc(p)); return s.exists ? s.data() : null; },
      set: (p, o) => { t.set(db.doc(p), o); },
      del: p => { t.delete(db.doc(p)); }
    }));
  }
};
const rng = () => crypto.randomBytes(4).readUInt32BE(0) / 4294967296;
const ABC = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const id = () => Array.from(crypto.randomBytes(20), b => ABC[b % 62]).join('');
const core = Core.make({ store, R, N, rng, id });
const D = require('./duel.js'), horse = require('./horse.js').make({ store, D, R: require('./duel_room.js'), rng, id });      // 第4.330版

const hits = new Map();      // uid → [この 秒, 回数]
function tooMany(uid) {
  const s = Math.floor(Date.now() / 1000), h = hits.get(uid);
  if (!h || h[0] !== s) { hits.set(uid, [s, 1]); if (hits.size > 5000) hits.clear(); return false; }
  h[1] += 1; return h[1] > 8;
}
function send(res, code, o) {
  const b = JSON.stringify(o);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(b);
}
const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/') return send(res, 200, { ok: true, name: 'tengel-battle', proto: N.PROTO, horse: D.V });      // 動いて いるかの 確かめ（だれでも）
  if (req.method !== 'POST' || req.url !== '/api') return send(res, 404, { ok: false, why: 'path' });
  let size = 0; const chunks = [];
  req.on('data', c => { size += c.length; if (size > 32768) { req.destroy(); } else chunks.push(c); });
  req.on('end', async () => {
    try {
      const auth = String(req.headers.authorization || '');
      const tok = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
      if (!tok) return send(res, 401, { ok: false, why: 'auth' });
      let uid = '';
      try { uid = (await admin.auth().verifyIdToken(tok)).uid; } catch (e) { return send(res, 401, { ok: false, why: 'auth' }); }
      if (tooMany(uid)) return send(res, 429, { ok: false, why: 'many' });
      let b = null; try { b = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch (e) { b = null; }
      const out = b && horse.has(b.op) ? await horse.handle(uid, b) : await core.handle(uid, b);
      if (b && b.op === 'v' && out && out.ok) out.hb = D.V;      // 馬バトルが ある サーバー（アプリが 番号を 作る・すぐ対戦の 前に 聞く）
      send(res, 200, out);
    } catch (e) {
      console.error('battle', e && e.message);
      send(res, 500, { ok: false, why: 'err' });
    }
  });
});
server.listen(+process.env.PORT || 8080, () => console.log('tengel-battle ready', N.PROTO));
