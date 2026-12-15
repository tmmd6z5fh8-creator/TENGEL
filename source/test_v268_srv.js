// 第4.268版の テスト（test_v268.py）用の にせの サーバー：node test_v268_srv.js <ファイルの 置き場> <ポート>
//   ・GET＝アプリの ファイル（python の http.server の かわり）
//   ・POST /fakeapi ｛u, b｝＝ネット対戦の サーバー（server/battle/core.js を 手元の 入れ物 memStore で：Cloud Run の index.js と 同じ 決まり）
//     （画面の にせの アプリ側〈webkit.messageHandlers〉が「server」の「battle」を ここへ 送る：本物は Server.swift → Cloud Run）
//   ・POST /bot ｛do, …｝＝相手の 人（ボット：アプリと 同じ CBNet.guest〈net〉・serverLink・コンピュータの 考え CBCpu で 打つ）を 動かす
//   ・ページを 読み直しても（アプリを 開き直した）サーバーと 相手は そのまま
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(process.argv[2]), PORT = +process.argv[3], S = __dirname;
global.CBRules = require(S + '/cb/cb_rules.js'); global.CBCpu = require(S + '/cb/cb_cpu.js');
const R = global.CBRules, C = global.CBCpu, N = require(S + '/cb/cb_net.js'), B = require(S + '/server/battle/core.js');
let skew = 0, down = false;
const now = () => Date.now() + skew;
const store = B.memStore(), core = B.make({ store, R, N, now });
const BOT = 'uidBBBBBBBBBBBBBBBBBBBBBB';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let bot = null;
function mkBot() {
  const P = { mid: '', ups: 0, ends: [], fins: [], states: [], acts: 0, sets: 0, lazy: false, stopped: false, autoAgain: false, last: null };
  P.act = () => {
    if (P.stopped || P.lazy || !P.last || !P.m) return;
    const v = P.last, a = C.decide(v, Math.random); if (!a) return;
    P.acts += 1; if (a.t === 'set') P.sets += 1;
    P.m.act(a).then(r => { if (!r.ok && P.last === v) setTimeout(P.act, 300); });
  };
  P.go = mid => {
    P.mid = mid;
    P.link = N.serverLink(b => (down ? Promise.resolve({ ok: false, why: 'down' }) : core.handle(BOT, b)), mid, { every: 100, lost: 1e9 });
    P.m = N.guest(P.link, { b: '', f: {} }, { net: true });
    P.m.onState = s => { P.states.push(s); if (s === 'stake') P.m.join(); };
    P.m.onFin = f => P.fins.push(f);
    P.m.onUpdate = u => {
      P.ups += 1; P.last = u.view;
      (u.ev || []).forEach(x => { if (x.e === 'end') { P.ends.push(x.res); if (P.autoAgain) setTimeout(() => { if (!P.stopped) P.m.again(); }, 400); } });
      setTimeout(() => { if (P.last === u.view) P.act(); }, 200);
    };
    P.m.start();
  };
  P.stop = () => { P.stopped = true; if (P.link) P.link.close(); };
  return P;
}
const sum = () => (bot ? { mid: bot.mid, ups: bot.ups, ends: bot.ends, fins: bot.fins, states: bot.states, acts: bot.acts, sets: bot.sets, turn: bot.last ? bot.last.turn : 0, phase: bot.last ? bot.last.phase : '' } : null);
function doc(mid) { const d = store.m.get('bt/' + mid); return d ? JSON.parse(d.j) : null; }
function patch(mid, f) { const d = store.m.get('bt/' + mid); if (!d) return false; const M = JSON.parse(d.j); f(M); store.m.set('bt/' + mid, Object.assign({}, d, { j: JSON.stringify(M) })); return true; }
async function botDo(o) {
  if (o.do === 'new') { if (bot) bot.stop(); bot = mkBot(); bot.autoAgain = !!o.autoAgain; return { ok: true }; }
  if (o.do === 'q') {      // すぐ 対戦（画面の 人が 先に 待って いる：相手が 決まる まで 0.25秒ごと）
    for (let i = 0; i < (o.tries || 60); i++) { const r = await core.handle(BOT, { op: 'q', e: o.e, gm: o.gm }); if (r.mid) { bot.go(r.mid); return r; } await sleep(250); }      // gm：第4.288版（決戦宝石）
    if (o.tries) await core.handle(BOT, { op: 'qx', e: o.e, gm: o.gm });
    return { ok: false, why: 'nobody' };
  }
  if (o.do === 'rc') {      // 部屋を 作る（画面の 人が 番号で 入る）
    const r = await core.handle(BOT, { op: 'rc', e: o.e, gm: o.gm }); if (!r.ok) return r;
    (async () => { for (let i = 0; i < 400; i++) { const w = await core.handle(BOT, { op: 'rw', code: r.code }); if (w.mid) { bot.go(w.mid); return; } await sleep(150); } })();
    return r;
  }
  if (o.do === 'rj') { const r = await core.handle(BOT, Object.assign({ op: 'rj', code: o.code }, typeof o.gm === 'boolean' ? { gm: o.gm } : {})); if (r.mid) bot.go(r.mid); return r; }
  if (o.do === 'leave') { bot.m.leave(); return { ok: true }; }
  if (o.do === 'again') { bot.m.again(); return { ok: true }; }
  if (o.do === 'stop') { bot.stop(); return { ok: true }; }
  if (o.do === 'lazy') { bot.lazy = !!o.v; if (!bot.lazy) bot.act(); return { ok: true }; }
  if (o.do === 'state') return { ok: true, bot: sum() };
  if (o.do === 'skew') { skew += +o.ms || 0; return { ok: true, skew }; }
  if (o.do === 'down') { down = !!o.v; return { ok: true }; }
  if (o.do === 'doc') { const M = doc(o.mid || (bot && bot.mid)); return { ok: !!M, M: M && { g: M.g, gs: M.gs, done: M.done, rs: M.rs, ns: M.ns, e: M.e, w: M.w, u: M.u, gm: M.gm, gems: M.S ? M.S.p.map(P => P.gems.length) : null, turn: M.S ? R.view(M.S, 0).turn : 0 } }; }
  if (o.do === 'patch') return { ok: patch(o.mid || bot.mid, M => { if (o.ns) M.ns = o.ns; }) };
  return { ok: false, why: 'do' };
}
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8', '.ico': 'image/x-icon' };
http.createServer((req, res) => {
  const send = (code, o) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
  if (req.method === 'POST') {
    const ch = []; req.on('data', c => ch.push(c));
    req.on('end', async () => {
      let o = null; try { o = JSON.parse(Buffer.concat(ch).toString('utf8')); } catch (e) { return send(400, { ok: false }); }
      try {
        if (req.url === '/fakeapi') { if (down) return send(503, { ok: false, why: 'down' }); return send(200, await core.handle(o.u, o.b)); }
        if (req.url === '/bot') return send(200, await botDo(o));
        send(404, { ok: false });
      } catch (e) { send(500, { ok: false, why: String(e && e.message) }); }
    });
    return;
  }
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, data) => {
    if (err) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(data);
  });
}).listen(PORT, () => console.log('ready', PORT));
