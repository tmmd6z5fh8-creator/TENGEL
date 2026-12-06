// ネットの フレンド（第4.262版・App Store版 だけ）：サーバー（Google の Firebase）を 通して、離れて いる 友達とも フレンドに なる・近況を 更新する
//   まさちゃん 2026/12/03 15:32「サーバーに接続する項目・フレンド申請、許可または拒否・フレンドの近況更新」・16:12（ログインの 形 C：ボタンなしで すぐ 使える）・
//   12/04 00:27「順番にやる 1.サーバーを作る」
//   ・つなぎ役は アプリの Server.swift（名前なしの ログイン・Firestore の REST）。だれが 何を 読めるかは サーバーの ルール（server/firestore.rules）
//   ・サーバーの 形：codes/{コード}＝{u}・pub/{番号}＝{s:近況の 字, at}・users/{番号}/friends/{相手}＝{at}・users/{番号}/blocks/{相手}＝{at}・
//     reqs/{相手_自分}＝{t:相手, f:自分, n:名前, i:フレンド番号, at}・reports/{でたらめ}＝{f, t, w, at}（開発者が Firebase の 画面で 見る）
//   ・フレンドに なる：コードで 申請 → 相手が「フレンドになる」→ 相手が 2人分の つながりを 作って 申請を 消す（1回の 書きこみ）
//   ・近くで フレンドに なった 人：近況に サーバーの 番号（u）を 入れて 交換 → 2人とも 始めて いれば 自動で 申請・自動で 許可
//   ・使う：始めた とき・アプリを 開いた とき（10分に 1回 まで：申請と 自分の 近況）・フレンドの 画面を 開いた とき と 開いて いる 間（1分に 1回 まで：ぜんぶ）
//     第4.267版（まさちゃん 2026/12/06 11:30「サーバーあるなら、常に更新されるからフレンドの近況更新いらないよね？」）：「ネットで近況を更新する」の ボタンは なくした（自動で 更新）
//   ・friend.js が 作る（FriendNetMake(H)）：H＝{ S, save, mySnap, paint, note, canAdd, removeLocal }
(function () {
  'use strict';
  if (!window.__NATIVE || !window.FriendCore) return;
  const C = window.FriendCore;
  const LIGHT_GAP = 600000, OPEN_GAP = 60000, UP_KEEP = 6 * 3600000, LINK_GAP = 24 * 3600000;
  const WHY = { name: '名前や 中身が ふさわしくない', harass: 'いやがらせ・しつこい 申請', other: 'その他' };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const when = t => { if (!t) return ''; const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };

  window.FriendNetMake = function (H) {
    const N = { avail: null, pid: '', busy: '', msg: '', codeIn: '', rep: '', sure: '', more: false, syncing: false, again: false, lightAt: 0, fullAt: 0, upT: 0, linkT: 0 };
    const net = () => H.S().net;

    // ---------- アプリ（Server.swift）----------
    function call(op, p) {
      const X = window.TengelNative;
      if (!X || typeof X.call !== 'function') return Promise.resolve({ ok: false, why: 'none' });
      return Promise.resolve(X.call('server', Object.assign({ op }, p || {}))).then(r => r || { ok: false, why: 'none' }).catch(e => ({ ok: false, why: 'call', msg: String(e && e.message || e) }));
    }
    function fs(m, p, b, q) { const o = { m, p }; if (b) o.b = b; if (q) o.q = q; return call('fs', o); }
    const docName = path => `projects/${N.pid}/databases/(default)/documents/${path}`;
    // 書く（at は サーバーの 時刻）。create＝まだ ない ときだけ
    function upd(path, fields, opt) {
      const w = { update: { name: docName(path), fields: fields || {} } };
      if (!(opt && opt.at === false)) w.updateTransforms = [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }];
      if (opt && opt.create) w.currentDocument = { exists: false };
      return w;
    }
    const del = path => ({ delete: docName(path) });
    const commit = writes => fs('POST', ':commit', { writes });
    function errText(r) {
      const w = r && r.why;
      if (w === 'net') return 'サーバーに つながらなかったよ（通信を 確かめてね）';
      if (w === 'auth_off') return 'サーバーの 準備が まだ できて いないよ（少し たってから ためしてね）';
      if (w === 'off' || w === 'none') return 'この アプリでは ネットの フレンドを 使えないよ';
      if (w === 'gone') return 'サーバーの ログインが 切れたよ。もう一度 ためしてね';
      if (r && r.status === 403) return 'サーバーに ことわられたよ';
      return 'うまく いかなかったよ（もう一度 ためしてね）';
    }
    function errOf(r) { if (r && r.why === 'gone') resetNet(); return errText(r); }

    // ---------- ログイン・コード・自分の 近況 ----------
    async function probe() {
      const r = await call('info');
      N.avail = !!(r && r.ok && r.on);
      if (N.avail) N.pid = String(r.p || '');
      H.paint();
      if (N.avail && net().on) setTimeout(() => light('boot'), 2500);
    }
    async function ensure() {
      const r = await call('signin');
      if (!r || !r.ok || !C.isUid(r.uid)) return { err: r || { ok: false, why: 'none' } };
      if (r.p) N.pid = String(r.p);
      let s = net();
      if (s.on && s.u && s.u !== r.uid) { resetNet(); s = net(); N.msg = 'サーバーの アカウントが 新しく なったよ（ネットの フレンドは もう一度 申請してね）'; }
      s.u = r.uid; s.on = true; H.save();
      return { uid: r.uid };
    }
    // アカウントが かわった・消えた：コード・申請・つながりを 手元から 外す（ネット だけの フレンドは 外す）
    function resetNet() {
      const S = H.S();
      S.friends.filter(f => !f.bk).forEach(f => H.removeLocal(f.fid));
      S.friends.forEach(f => { delete f.u; });
      S.net = C.normNet(null); H.save();
    }
    async function ensureCode() {
      const s = net(); if (s.code) return s.code;
      for (let i = 0; i < 5; i++) {
        const code = C.newCode();
        const r = await commit([upd('codes/' + code, { u: C.fsStr(s.u) }, { create: true, at: false })]);
        if (r && r.ok) { s.code = code; H.save(); return code; }
        if (!r || r.why || ![400, 403, 409].includes(r.status)) return '';      // 通信など：やめる（同じ コードが あった ときだけ 作り直す）
      }
      return '';
    }
    async function upload(force) {
      const s = net(); if (!s.on || !s.u) return false;
      const snap = H.mySnap(), h = C.snapHash(snap);
      if (!force && h === s.upH && Date.now() - s.upAt < UP_KEEP) return true;
      const txt = JSON.stringify(snap); if (txt.length > C.MSG_MAX) return false;
      const r = await commit([upd('pub/' + s.u, { s: C.fsStr(txt) })]);
      if (r && r.ok) { s.upH = h; s.upAt = Date.now(); H.save(); return true; }
      return false;
    }

    // ---------- 読む ----------
    async function query(field, uid) {
      const r = await fs('POST', ':runQuery', { structuredQuery: { from: [{ collectionId: 'reqs' }], where: { fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: C.fsStr(uid) } }, limit: 100 } });
      if (!r || !r.ok || !Array.isArray(r.body)) return null;
      return r.body.map(x => x && x.document ? C.fsDoc(x.document) : null).filter(Boolean);
    }
    async function listCol(path) {
      const r = await fs('GET', '/' + path, null, { pageSize: 300 });
      if (!r || !r.ok) return null;
      const b = r.body && typeof r.body === 'object' ? r.body : {};
      return (Array.isArray(b.documents) ? b.documents : []).map(C.fsDoc).filter(Boolean);
    }
    async function getPub(u) {
      const r = await fs('GET', '/pub/' + u);
      if (!r || !r.ok) return { st: (r && r.status) || 0 };
      const d = C.fsDoc(r.body); if (!d) return { st: 0 };
      let snap = null; try { snap = C.cleanSnap(JSON.parse(String(d.s || ''))); } catch (e) { snap = null; }
      return { st: 200, snap, at: d.at || 0 };
    }
    // 少しずつ ならべて（6つ ずつ）
    async function pool(list, fn) { let i = 0; const run = async () => { while (i < list.length) { const x = list[i++]; await fn(x); } }; await Promise.all(Array.from({ length: Math.min(6, list.length) }, run)); }

    // ---------- フレンド ----------
    // サーバーで フレンドに なった 人を 手元に（近くで 受けとった 番号〈lu〉の フレンドは その 人に つなぐ。番号だけ 同じ 知らない 人は つながない）
    async function addFriend(u, hint, at) {
      const S = H.S();
      let f = S.friends.find(x => x.u === u) || S.friends.find(x => x.lu === u);
      const p = await getPub(u), snap = p.st === 200 ? p.snap : null;
      if (f) {
        f.u = u; delete f.lu; delete f.lx;
        if (snap && snap.fid === f.fid) { f.snap = snap; f.up = p.at || Date.now(); if (snap.name) f.name = snap.name; }
        H.save(); return f;
      }
      const fid = snap ? snap.fid : (hint && C.isFid(hint.i) ? hint.i : '');
      if (!fid || fid === S.me.fid) return null;
      const same = S.friends.find(x => x.fid === fid);
      if (same) {
        // 近くで フレンドに なって いる 人が コードでも つながった：2人の 鍵の しるし（lp）が 合えば 同じ 人（合わなければ 番号を 名乗る 知らない 人：つながない）
        if (same.u || !same.pk || !snap || !snap.lp || !C.same(snap.lp[C.linkKey(same.pk)] || '', C.linkProof(same.pk, u))) return null;
        same.u = u; delete same.lu; delete same.lx; same.snap = snap; same.up = p.at || Date.now(); if (snap.name) same.name = snap.name;
        H.save(); return same;
      }
      if (!H.canAdd(1)) return null;
      f = { fid, bk: '', pk: '', u, name: (snap && snap.name) || (hint && hint.n) || '？', at: at || Date.now(), up: snap ? (p.at || Date.now()) : 0, snap: snap && snap.fid === fid ? snap : null };
      S.friends.push(f); H.save(); return f;
    }
    // pubs＝フレンド みんなの 近況も 読む（軽い 更新では 読まない：新しく つながった 人 だけ）
    async function friendsSync(pubs) {
      const s = net(), S = H.S();
      const docs = await listCol(`users/${s.u}/friends`); if (!docs) return null;
      const ids = new Map(docs.filter(d => C.isUid(d._id)).map(d => [d._id, d.at || 0]));
      for (const f of S.friends.slice()) if (f.u && !ids.has(f.u)) { if (!f.bk) H.removeLocal(f.fid); else delete f.u; }      // 相手が 外した・ブロックした
      for (const [u, at] of ids) {
        if (u === s.u || s.blocks.some(b => b.u === u) || S.friends.some(f => f.u === u)) continue;
        const o = s.outbox.find(x => x.t === u), q = s.inbox.find(x => x.f === u);
        await addFriend(u, q || (o ? { n: o.n } : null), at);      // 相手が 許可した（近況の ない 人は 次の 更新で）
      }
      s.outbox = s.outbox.filter(o => !ids.has(o.t));
      let n = 0;
      if (pubs === false) { H.save(); return { n, all: S.friends.filter(f => f.u).length }; }
      await pool(S.friends.filter(f => f.u), async f => {
        const p = await getPub(f.u);
        if (p.st === 200 && p.snap && p.snap.fid === f.fid) { f.snap = p.snap; f.up = p.at || f.up; if (p.snap.name) f.name = p.snap.name; n++; }
      });
      H.save(); return { n, all: S.friends.filter(f => f.u).length };
    }
    async function inboxSync() {
      const s = net(), S = H.S();
      const list = await query('t', s.u); if (!list) return false;
      const keep = [];
      for (const d of list) {
        const q = d.t === s.u ? C.cleanReq(d) : null; if (!q || q.f === s.u) continue;
        if (s.blocks.some(b => b.u === q.f)) { await fs('DELETE', `/reqs/${s.u}_${q.f}`); continue; }      // ブロックした 人：消す
        if (S.friends.some(f => f.u === q.f || f.lu === q.f)) { await accept(q, true); continue; }      // もう フレンド・近くで フレンドに なった 人：そのまま 許可
        keep.push(q);
      }
      s.inbox = keep.slice(0, 100); H.save(); return true;
    }
    async function outboxSync() {
      const s = net();
      const list = await query('f', s.u); if (!list) return false;
      s.outbox = list.filter(d => d.f === s.u && C.isUid(d.t)).map(d => { const o = s.outbox.find(x => x.t === d.t); return { t: d.t, c: o ? o.c : '', n: o ? o.n : '', at: d.at || (o && o.at) || 0 }; }).slice(0, 100);
      H.save(); return true;
    }
    // 近くで フレンドに なった 人（番号 lu を 受けとった）：こちらから 申請（相手が 始めて いれば 自動で 許可される）
    async function linkSync() {
      const s = net(), S = H.S();
      for (const f of S.friends) {
        if (!f.lu || f.u || f.lu === s.u || s.outbox.some(o => o.t === f.lu) || Date.now() - (f.lx || 0) < LINK_GAP) continue;
        const q = s.inbox.find(x => x.f === f.lu);
        if (q) { await accept(q, true); continue; }
        const r = await commit([upd(`reqs/${f.lu}_${s.u}`, { t: C.fsStr(f.lu), f: C.fsStr(s.u), n: C.fsStr(S.me.name || '？'), i: C.fsStr(S.me.fid) }, { create: true })]);
        if (r && r.ok) s.outbox.push({ t: f.lu, c: '', n: f.name, at: Date.now() });
        else f.lx = Date.now();      // 申請できなかった（相手の 申請が 残って いる など）：1日 待つ
      }
      H.save();
    }
    async function accept(q, auto) {
      const s = net(), S = H.S();
      const known = S.friends.some(x => x.u === q.f || x.lu === q.f);
      if (!known && !H.canAdd(1)) { if (!auto) { N.msg = `フレンドは ${C.MAX}人まで だよ`; H.paint(); } return false; }
      const r = await commit([upd(`users/${s.u}/friends/${q.f}`, {}), upd(`users/${q.f}/friends/${s.u}`, {}), del(`reqs/${s.u}_${q.f}`)]);
      if (!r || !r.ok) { if (!auto) { N.msg = errOf(r); H.paint(); } return false; }
      s.inbox = s.inbox.filter(x => x.f !== q.f);
      const f = await addFriend(q.f, q, Date.now());
      if (!auto) { const nm = (f && f.name) || q.n; N.msg = `${nm}さんと フレンドに なったよ！`; H.note(`👥 ${nm}さんと フレンドに なったよ！`); }
      H.save(); H.paint(); return true;
    }

    // ---------- 更新（軽い：申請と 自分の 近況／ぜんぶ）----------
    async function light(why) {
      const s = net(); if (!N.avail || !s.on || N.syncing) return;
      if (why !== 'now' && Date.now() - N.lightAt < LIGHT_GAP) return;
      N.syncing = true; N.lightAt = Date.now();
      try {
        const e = await ensure(); if (e.err) return;
        await ensureCode(); await upload(false);
        if (s.outbox.length || H.S().friends.some(f => f.lu)) await friendsSync(false);      // 送った 申請・近くの フレンドの つなぎ待ちが ある：許可されたか だけ 見る
        await inboxSync(); await linkSync();
      } finally { N.syncing = false; H.save(); H.paint(); again(); }
    }
    // 更新中に もう一度 たのまれた：終わってから（ボタンの ときは 結果の 文も 出す）
    function again() { const w = N.again; if (!w) return; N.again = false; setTimeout(() => full(w === 'btn' ? 'btn' : 'again'), 300); }
    async function full(why) {
      const s = net(); if (!N.avail || !s.on) return null;
      if (N.syncing) {
        if (why === 'btn') { N.again = 'btn'; N.msg = 'ネットで 近況を 更新して いるよ…'; H.paint(); }
        else if (why !== 'open' && !N.again) N.again = 'again';      // 画面を 開いた ときは 今の 更新で 足りる
        return null;
      }
      if (why === 'open' && Date.now() - N.fullAt < OPEN_GAP) return null;
      N.syncing = true; N.fullAt = Date.now(); N.lightAt = Date.now();
      const btn = why === 'btn';
      if (btn) { N.msg = 'ネットで 近況を 更新して いるよ…'; H.paint(); }
      let res = null, err = '';
      try {
        const e = await ensure();
        if (e.err) { err = errOf(e.err); return null; }
        await ensureCode(); await upload(false);
        res = await friendsSync(true);
        if (!res) { err = 'サーバーに つながらなかったよ（通信を 確かめてね）'; return null; }
        await inboxSync(); await outboxSync(); await linkSync();
        net().syncAt = Date.now();
        return res;
      } finally {
        N.syncing = false;
        if (btn) N.msg = res ? (res.all ? `ネットの フレンド ${res.n}人の 近況を 更新したよ` : 'ネットの フレンドは まだ いないよ') : (err || 'うまく いかなかったよ');
        H.save(); H.paint(); again();
      }
    }

    // ---------- ボタン ----------
    async function start() {
      const S = H.S();
      if (!S.me.name) { N.msg = '先に 上の「あなた」で フレンドに 見せる 名前を 入れてね'; return H.paint(); }
      if (N.busy) return;
      N.busy = 'start'; N.msg = 'サーバーに つないで いるよ…'; H.paint();
      try {
        const e = await ensure();
        if (e.err) { N.msg = errOf(e.err); net().on = false; H.save(); return; }
        const c = await ensureCode();
        await upload(true);
        N.msg = c ? 'ネットの フレンドを 始めたよ！ フレンドコードを 友達に 教えてね' : 'フレンドコードを 作れなかったよ（少し たってから フレンドの 画面を 開き直すと もう一度 作るよ）';
      } finally { N.busy = ''; H.save(); H.paint(); }
      full('start');
    }
    async function sendReq() {
      const s = net(), S = H.S();
      const code = C.normCode(N.codeIn);
      if (!code) { N.msg = 'フレンドコードは 8文字だよ（例 ABCD-EFGH）'; return H.paint(); }
      if (code === s.code) { N.msg = 'それは あなたの フレンドコードだよ'; return H.paint(); }
      if (!H.canAdd(1)) { N.msg = `フレンドは ${C.MAX}人まで だよ`; return H.paint(); }
      if (N.busy) return;
      N.busy = 'send'; N.msg = '申請して いるよ…'; H.paint();
      try {
        const e = await ensure(); if (e.err) { N.msg = errOf(e.err); return; }
        const r = await fs('GET', '/codes/' + code);
        if (!r || !r.ok) { N.msg = r && r.status === 404 ? 'その フレンドコードの 人が 見つからなかったよ（コードを 確かめてね）' : errOf(r); return; }
        const d = C.fsDoc(r.body), u = d && d.u;
        if (u === s.u) { N.msg = 'それは あなたの フレンドコードだよ'; return; }
        if (!C.isUid(u)) { N.msg = 'その フレンドコードの 人が 見つからなかったよ（コードを 確かめてね）'; return; }
        if (S.friends.some(f => f.u === u)) { N.msg = 'もう フレンドだよ'; N.codeIn = ''; return; }
        if (s.blocks.some(b => b.u === u)) { N.msg = 'ブロックして いる 人だよ（下の「その他」から 解除できるよ）'; return; }
        const q = s.inbox.find(x => x.f === u);
        if (q) { N.codeIn = ''; await accept(q, false); return; }      // 相手からも 申請が 来て いた：フレンドに なる
        if (s.outbox.some(o => o.t === u)) { N.msg = 'もう 申請して いるよ（相手が「フレンドになる」を 押すのを 待ってね）'; return; }
        const w = await commit([upd(`reqs/${u}_${s.u}`, { t: C.fsStr(u), f: C.fsStr(s.u), n: C.fsStr(S.me.name), i: C.fsStr(S.me.fid) }, { create: true })]);
        if (w && w.ok) { s.outbox.unshift({ t: u, c: code, n: '', at: Date.now() }); N.codeIn = ''; N.msg = '申請したよ！ 相手が「フレンドになる」を 押すと フレンドに なるよ'; H.save(); }
        else N.msg = w && [400, 403, 409].includes(w.status) ? '申請できなかったよ（相手の 設定 など）' : errOf(w);
      } finally { N.busy = ''; H.paint(); }
    }
    async function reject(u) {
      const s = net(), q = s.inbox.find(x => x.f === u); if (!q || N.busy) return;
      N.busy = 'no';
      try {
        const r = await fs('DELETE', `/reqs/${s.u}_${u}`);
        if (r && (r.ok || r.status === 404)) { s.inbox = s.inbox.filter(x => x.f !== u); N.msg = `${q.n}さんの 申請を ことわったよ`; H.save(); } else N.msg = errOf(r);
      } finally { N.busy = ''; H.paint(); }
    }
    async function cancel(t) {
      const s = net(); if (N.busy) return;
      N.busy = 'cancel';
      try {
        const r = await fs('DELETE', `/reqs/${t}_${s.u}`);
        if (r && (r.ok || r.status === 404)) { s.outbox = s.outbox.filter(o => o.t !== t); N.msg = '申請を 取り消したよ'; H.save(); } else N.msg = errOf(r);
      } finally { N.busy = ''; H.paint(); }
    }
    async function block(u, n) {
      const s = net(), S = H.S(); if (!C.isUid(u) || u === s.u || N.busy) return false;
      const nm = C.clean(n, C.NAME_MAX) || '？';
      N.busy = 'block';
      try {
        const r = await commit([del(`reqs/${s.u}_${u}`), del(`reqs/${u}_${s.u}`), del(`users/${s.u}/friends/${u}`), del(`users/${u}/friends/${s.u}`)]);
        if (!r || !r.ok) { N.msg = errOf(r); return false; }
        await commit([upd(`users/${s.u}/blocks/${u}`, {}, { create: true })]);      // もう ブロックして いる ときは 書けない（気に しない）
        s.inbox = s.inbox.filter(x => x.f !== u); s.outbox = s.outbox.filter(o => o.t !== u);
        if (!s.blocks.some(b => b.u === u)) s.blocks.unshift({ u, n: nm, at: Date.now() });
        const f = S.friends.find(x => x.u === u || x.lu === u); if (f) H.removeLocal(f.fid);
        N.msg = `${nm}さんを ブロックしたよ（申請も 届かなく なるよ）`; N.rep = ''; H.save(); return true;
      } finally { N.busy = ''; H.paint(); }
    }
    async function unblock(u) {
      const s = net(); if (N.busy) return;
      N.busy = 'unblock';
      try {
        const r = await fs('DELETE', `/users/${s.u}/blocks/${u}`);
        if (r && (r.ok || r.status === 404)) { const b = s.blocks.find(x => x.u === u); s.blocks = s.blocks.filter(x => x.u !== u); N.msg = `${b ? b.n : ''}さんの ブロックを 解除したよ`; H.save(); } else N.msg = errOf(r);
      } finally { N.busy = ''; H.paint(); }
    }
    async function report(u, w) {
      const s = net(); if (!C.isUid(u) || !WHY[w] || N.busy) return;
      N.busy = 'report';
      try {
        const r = await commit([upd('reports/' + C.rand(10), { f: C.fsStr(s.u), t: C.fsStr(u), w: C.fsStr(w) }, { create: true })]);
        N.msg = r && r.ok ? '通報したよ。開発者が 確かめるね（つらい ときは ブロックも できるよ）' : errOf(r);
        N.rep = '';
      } finally { N.busy = ''; H.paint(); }
    }
    async function changeCode() {
      const s = net(); if (N.busy) return;
      N.busy = 'code';
      try {
        const old = s.code; s.code = '';
        const c = await ensureCode();
        if (!c) { s.code = old; N.msg = 'フレンドコードを かえられなかったよ'; return; }
        if (old) await commit([del('codes/' + old)]);
        N.msg = `新しい フレンドコード ${C.fmtCode(c)} に したよ（前の コードでは 申請できなく なるよ）`; H.save();
      } finally { N.busy = ''; N.sure = ''; H.paint(); }
    }
    // フレンドを 外す（friend.js から）：サーバーの つながりも 2人分 消す。消せなかった ときは false（手元も 外さない）
    async function unfriend(f) {
      const s = net(); if (!f || !f.u || !s.on || !s.u) return true;
      const r = await commit([del(`users/${s.u}/friends/${f.u}`), del(`users/${f.u}/friends/${s.u}`)]);
      if (!r || !r.ok) { H.note(errOf(r)); return false; }
      return true;
    }
    // ネットの フレンドを やめる：サーバーの 自分の データを ぜんぶ 消して アカウントも 消す
    async function quit() {
      const s = net(), S = H.S(); if (N.busy) return;
      N.busy = 'quit'; N.msg = 'サーバーの データを 消して いるよ…'; H.paint();
      try {
        const e = await ensure(); if (e.err) { N.msg = errOf(e.err); return; }
        const u = s.u;
        const inb = await query('t', u), outb = await query('f', u), fr = await listCol(`users/${u}/friends`), bl = await listCol(`users/${u}/blocks`);
        if (!inb || !outb || !fr || !bl) { N.msg = 'サーバーに つながらなかったよ（もう一度 押してね）'; return; }
        const w = [];
        inb.concat(outb).forEach(d => { if (/^[A-Za-z0-9]+_[A-Za-z0-9]+$/.test(d._id)) w.push(del('reqs/' + d._id)); });
        fr.forEach(d => { if (C.isUid(d._id)) { w.push(del(`users/${u}/friends/${d._id}`)); w.push(del(`users/${d._id}/friends/${u}`)); } });
        bl.forEach(d => { if (C.isUid(d._id)) w.push(del(`users/${u}/blocks/${d._id}`)); });
        w.push(del('pub/' + u));
        for (let i = 0; i < w.length; i += 400) { const r = await commit(w.slice(i, i + 400)); if (!r || !r.ok) { N.msg = errOf(r); return; } }
        if (s.code) await commit([del('codes/' + s.code)]);
        const d = await call('drop');
        if (!d || !d.ok) { N.msg = errText(d); return; }
        S.friends.filter(f => !f.bk).forEach(f => H.removeLocal(f.fid));
        S.friends.forEach(f => { delete f.u; delete f.lu; delete f.lx; });
        S.net = C.normNet(null); N.codeIn = ''; N.more = false;
        N.msg = 'ネットの フレンドを やめたよ（サーバーの データは 消したよ）'; H.save();
      } finally { N.busy = ''; N.sure = ''; H.paint(); }
    }

    // ---------- 見た目（フレンドの 画面の カード）----------
    function cardHtml() {
      if (!N.avail) return '';
      const s = net(), S = H.S(), dis = N.busy ? ' disabled' : '';
      let h = '<div class="card setsec" id="frNet"><h2>ネットのフレンド</h2>';
      if (!s.on) {
        h += '<p class="hint" style="margin:0">離れて いる 友達とも、サーバーを 通して フレンドに なったり 近況を 更新したり できるよ。</p>'
          + '<ul class="frnote" style="margin:8px 0 0"><li>始めると、フレンドに 見せる 名前・見せる 項目を オンに した 近況・フレンドの つながりが サーバー（Google の Firebase・日本）に 保存されるよ。</li>'
          + '<li>本名・メール・電話番号は 送らないよ。ログインの 登録も いらないよ。</li><li>やめると、サーバーの データは 消えるよ。</li></ul>'
          + `<div class="frbtns"><button class="btn primary" type="button" data-fn="start"${dis}>ネットのフレンドを始める</button></div>`
          + `<p class="frmsg">${esc(N.msg)}</p></div>`;
        return h;
      }
      h += `<p class="small muted" style="margin:0">あなたの フレンドコード</p><div class="frcode"><b id="frMyCode">${s.code ? esc(C.fmtCode(s.code)) : '作って いるよ…'}</b>${s.code ? '<button class="btn" type="button" data-fn="copy">コピー</button>' : ''}</div>`
        + '<p class="small muted" style="margin:4px 0 10px">この コードを 教えた 人 だけが あなたに 申請できるよ。</p>'
        + `<div class="frme"><input id="frCode" type="text" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="フレンドコード（8文字）" value="${esc(N.codeIn)}"><button class="btn primary" type="button" data-fn="send"${dis}>申請する</button></div>`
        + `<p class="frmsg" id="frNetMsg">${esc(N.msg)}</p>`;
      if (s.inbox.length) {
        h += `<h3 class="frh3">届いた 申請 <small>${s.inbox.length}件</small></h3>` + s.inbox.map(q => `<div class="frreq"><div><b>${esc(q.n)}さん</b><small>${esc(when(q.at))}</small></div>`
          + `<div class="frbtns"><button class="btn primary" type="button" data-fn="ok" data-u="${esc(q.f)}"${dis}>フレンドになる</button><button class="btn" type="button" data-fn="no" data-u="${esc(q.f)}"${dis}>ことわる</button><button class="btn" type="button" data-fn="blk" data-u="${esc(q.f)}" data-n="${esc(q.n)}"${dis}>ブロック</button></div></div>`).join('');
      }
      if (s.outbox.length) {
        h += `<h3 class="frh3">送った 申請 <small>${s.outbox.length}件</small></h3>` + s.outbox.map(o => `<div class="frreq"><div><b>${o.n ? esc(o.n) + 'さん' : o.c ? 'コード ' + esc(C.fmtCode(o.c)) : '申請中'}</b><small>${o.at ? esc(when(o.at)) + ' に 申請' : ''}</small></div>`
          + `<div class="frbtns"><button class="btn" type="button" data-fn="cancel" data-u="${esc(o.t)}"${dis}>取り消す</button></div></div>`).join('');
      }
      h += `<p class="small muted" id="frNetAuto" style="margin:8px 0 0">${N.syncing ? '更新して いるよ…・' : s.syncAt ? `${esc(when(s.syncAt))} に 更新・` : ''}近況は 自動で 更新するよ（アプリを 開いた とき・この 画面を 開いて いる 間は 1分ごと）。</p>`      // 第4.267版：ボタンは なくした
        + `<button type="button" class="frmore" data-fn="more" aria-expanded="${N.more}">その他 ${N.more ? '▲' : '▼'}</button>`;
      if (N.more) {
        h += '<div class="frbtns">' + (N.sure === 'code' ? '<button class="btn" type="button" data-fn="code2">本当に かえる？（もう一度 押すと かえるよ）</button>' : `<button class="btn" type="button" data-fn="code"${dis}>フレンドコードを かえる</button>`) + '</div>';
        if (s.blocks.length) h += `<h3 class="frh3">ブロックした 人 <small>${s.blocks.length}人</small></h3>` + s.blocks.map(b => `<div class="frreq"><div><b>${esc(b.n)}さん</b><small>${esc(when(b.at))}</small></div><div class="frbtns"><button class="btn" type="button" data-fn="unblk" data-u="${esc(b.u)}"${dis}>解除</button></div></div>`).join('');
        h += '<div class="frbtns">' + (N.sure === 'quit' ? '<button class="btn" type="button" data-fn="quit2">本当に やめる？（サーバーの データを 消すよ。ネット だけの フレンドは 外れるよ）</button>' : `<button class="btn" type="button" data-fn="quit"${dis}>ネットのフレンドを やめる（サーバーの データを 消す）</button>`) + '</div>';
      }
      return h + '</div>';
    }
    // フレンドの 中身の 下：ネットの つながり・通報・ブロック
    function detHtml(f) {
      if (!f || !f.u || !N.avail || !net().on) return '';
      let h = '<p class="small muted" style="margin:8px 0 0">ネットで つながって いるよ（離れて いても 更新できる）</p><div class="frbtns">'
        + `<button class="btn" type="button" data-fn="rep" data-u="${esc(f.u)}">通報する</button><button class="btn" type="button" data-fn="blk" data-u="${esc(f.u)}" data-n="${esc(f.name)}">ブロック</button></div>`;
      if (N.rep === f.u) h += '<div class="frlook">' + Object.keys(WHY).map(k => `<button class="btn" type="button" data-fn="rep2" data-u="${esc(f.u)}" data-w="${k}">${WHY[k]}</button>`).join('') + '</div>';
      return h;
    }
    function click(t) {
      const a = t.dataset.fn, u = t.dataset.u || '';
      if (a === 'start') return start();
      if (a === 'send') return sendReq();
      if (a === 'copy') { const c = C.fmtCode(net().code); const X = window.TengelNative; if (c && X && X.copy) X.copy(c).then(() => H.note('フレンドコードを コピーしたよ')).catch(() => H.note('コピーできなかったよ')); return; }
      if (a === 'ok') { const q = net().inbox.find(x => x.f === u); if (q && !N.busy) { N.busy = 'ok'; H.paint(); accept(q, false).finally(() => { N.busy = ''; H.paint(); }); } return; }
      if (a === 'no') return reject(u);
      if (a === 'cancel') return cancel(u);
      if (a === 'blk') return block(u, t.dataset.n);
      if (a === 'unblk') return unblock(u);
      if (a === 'rep') { N.rep = N.rep === u ? '' : u; return H.paint(); }
      if (a === 'rep2') return report(u, t.dataset.w);
      if (a === 'more') { N.more = !N.more; N.sure = ''; return H.paint(); }
      if (a === 'code') { N.sure = 'code'; return H.paint(); }
      if (a === 'code2') return changeCode();
      if (a === 'quit') { N.sure = 'quit'; return H.paint(); }
      if (a === 'quit2') return quit();
    }
    // 近況が かわった（見せる 項目・名前）：少し 待って サーバーへ
    function changed() { if (!N.avail || !net().on) return; clearTimeout(N.upT); N.upT = setTimeout(() => { if (!N.syncing) upload(false).then(() => H.paint()); }, 2500); }
    // 近くで 番号（lu）を 受けとった：少し 待って 申請
    function linkSoon() { if (!N.avail || !net().on) return; clearTimeout(N.linkT); N.linkT = setTimeout(() => { N.lightAt = 0; light('now'); }, 4000); }
    return {
      N, boot: probe, light, full, opened: () => full('open'), cardHtml, detHtml, click, changed, linkSoon, unfriend,
      input: v => { N.codeIn = String(v || '').slice(0, 16); },
      on: () => !!(N.avail && net().on), reqN: () => (N.avail && net().on ? net().inbox.length : 0), uid: () => (N.avail && net().on ? net().u : '')
    };
  };
})();
