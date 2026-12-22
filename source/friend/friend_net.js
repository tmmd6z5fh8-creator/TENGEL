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
  const WHY = { name: '名前や中身がふさわしくない', harass: 'いやがらせ・しつこい申請', other: 'その他' };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const when = t => { if (!t) return ''; const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };

  window.FriendNetMake = function (H) {
    const N = { avail: null, pid: '', busy: '', msg: '', codeIn: '', rep: '', sure: '', more: false, syncing: false, again: false, lightAt: 0, fullAt: 0, upT: 0, linkT: 0, autoAt: 0 };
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
      if (w === 'net') return 'サーバーにつながらなかったよ（通信を確かめてね）';
      if (w === 'auth_off') return 'サーバーの準備がまだできていないよ（少したってからためしてね）';
      if (w === 'off' || w === 'none') return 'このアプリではネットのフレンドを使えないよ';
      if (w === 'gone') return 'サーバーのログインが切れたよ。もう一度ためしてね';
      if (r && r.status === 403) return 'サーバーにことわられたよ';
      return 'うまくいかなかったよ（もう一度ためしてね）';
    }
    function errOf(r) { if (r && r.why === 'gone') resetNet(); return errText(r); }

    // ---------- ログイン・コード・自分の 近況 ----------
    async function probe() {
      const r = await call('info');
      N.avail = !!(r && r.ok && r.on);
      if (N.avail) N.pid = String(r.p || '');
      H.paint();
      if (N.avail && net().on) setTimeout(() => light('boot'), 2500);
      else if (N.avail && H.vis && H.vis()) auto();      // 第4.272版：フレンドの 画面を 開いて いる 間に つながった：自分から 始める
    }
    async function ensure() {
      const r = await call('signin');
      if (!r || !r.ok || !C.isUid(r.uid)) return { err: r || { ok: false, why: 'none' } };
      if (r.p) N.pid = String(r.p);
      let s = net();
      if (s.on && s.u && s.u !== r.uid) { resetNet(); s = net(); N.msg = 'サーバーのアカウントが新しくなったよ（ネットのフレンドはもう一度申請してね）'; }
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
    // 第4.318版：フレンドの決まりに 同意して いる か（friend.js。同意する までは 始めない・近況を 送らない・申請しない）
    const rulesOk = () => !H.rulesOk || H.rulesOk();
    async function upload(force) {
      const s = net(); if (!s.on || !s.u) return false;
      if (!rulesOk()) return false;      // 第4.318版：同意する 前は 近況を 送らない（前から 始めて いた 人も）
      if (H.ready && !H.ready()) return false;      // 第4.271版：アプリの 記録を 読み終わる 前は 送らない（読み終わったら friend.js が changed で 送る）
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
      if (!known && !H.canAdd(1)) { if (!auto) { N.msg = `フレンドは${C.MAX}人までだよ`; H.paint(); } return false; }
      const r = await commit([upd(`users/${s.u}/friends/${q.f}`, {}), upd(`users/${q.f}/friends/${s.u}`, {}), del(`reqs/${s.u}_${q.f}`)]);
      if (!r || !r.ok) { if (!auto) { N.msg = errOf(r); H.paint(); } return false; }
      s.inbox = s.inbox.filter(x => x.f !== q.f);
      const f = await addFriend(q.f, q, Date.now());
      if (!auto) { const nm = (f && f.name) || q.n; N.msg = `${nm}さんとフレンドになったよ！`; H.note(`👥 ${nm}さんとフレンドになったよ！`); }
      H.save(); H.paint(); return true;
    }

    // ---------- 更新（軽い：申請と 自分の 近況／ぜんぶ）----------
    async function light(why) {
      const s = net(); if (!N.avail || !s.on || N.syncing || !rulesOk()) return;      // 第4.318版：決まりに 同意する までは つながない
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
      const s = net(); if (!N.avail || !s.on || !rulesOk()) return null;      // 第4.318版：決まりに 同意する までは つながない
      if (N.syncing) {
        if (why === 'btn') { N.again = 'btn'; N.msg = 'ネットで近況を更新しているよ…'; H.paint(); }
        else if (why !== 'open' && !N.again) N.again = 'again';      // 画面を 開いた ときは 今の 更新で 足りる
        return null;
      }
      if (why === 'open' && Date.now() - N.fullAt < OPEN_GAP) return null;
      N.syncing = true; N.fullAt = Date.now(); N.lightAt = Date.now();
      const btn = why === 'btn';
      if (btn) { N.msg = 'ネットで近況を更新しているよ…'; H.paint(); }
      let res = null, err = '';
      try {
        const e = await ensure();
        if (e.err) { err = errOf(e.err); return null; }
        await ensureCode(); await upload(false);
        res = await friendsSync(true);
        if (!res) { err = 'サーバーにつながらなかったよ（通信を確かめてね）'; return null; }
        await inboxSync(); await outboxSync(); await linkSync();
        net().syncAt = Date.now();
        return res;
      } finally {
        N.syncing = false;
        if (btn) N.msg = res ? (res.all ? `ネットのフレンド${res.n}人の近況を更新したよ` : 'ネットのフレンドはまだいないよ') : (err || 'うまくいかなかったよ');
        H.save(); H.paint(); again();
      }
    }

    // ---------- ボタン ----------
    // 第4.272版（まさちゃん 2026/12/07 01:42「最初からフレンドコード表示して、検索のところも表示しててほしい！」）：
    //   名前が あれば、フレンドの 画面を 開いた とき・名前を 保存した ときに 自分から 始める（auto：前は「ネットのフレンドを始める」を 押した とき だけ）。
    //   「ネットのフレンドをやめる」を 押した 人（stop）は 自分からは 始めない（「ネットのフレンドをまた始める」で 始める）。うまく いかなかった ときは 1分 あけて もう一度
    function auto() {
      const s = net(), S = H.S();
      if (!N.avail || s.on || s.stop || !S.me.name || !rulesOk() || N.busy || Date.now() - N.autoAt < 60000) return false;      // 第4.318版：決まりに 同意して から
      N.autoAt = Date.now(); start('auto'); return true;
    }
    async function start(why) {
      const S = H.S(), auto_ = why === 'auto';
      if (!S.me.name) { N.msg = '先に上の「あなた」でフレンドに見せる名前を入れてね'; return H.paint(); }
      if (!rulesOk()) { if (H.askRules) H.askRules('net'); return; }      // 第4.318版：決まりに 同意したら 続ける
      if (N.busy) return;
      if (!auto_) { net().stop = false; N.autoAt = Date.now(); }      // 「また始める」「もう一度ためす」を 押した
      N.busy = 'start'; N.msg = ''; H.paint();
      try {
        const e = await ensure();
        if (e.err) { N.msg = errOf(e.err); net().on = false; H.save(); return; }
        const c = await ensureCode();
        await upload(true);
        N.msg = c ? (auto_ ? '' : 'ネットのフレンドを始めたよ！フレンドコードを友達に教えてね') : 'フレンドコードを作れなかったよ（少したってからフレンドの画面を開き直すともう一度作るよ）';
      } finally { N.busy = ''; H.save(); H.paint(); }
      full('start');
    }
    async function sendReq() {
      const s = net(), S = H.S();
      const code = C.normCode(N.codeIn);
      if (!code) { N.msg = 'フレンドコードは8文字だよ（例 ABCD-EFGH）'; return H.paint(); }
      if (code === s.code) { N.msg = 'それはあなたのフレンドコードだよ'; return H.paint(); }
      if (!H.canAdd(1)) { N.msg = `フレンドは${C.MAX}人までだよ`; return H.paint(); }
      if (N.busy) return;
      N.busy = 'send'; N.msg = '申請しているよ…'; H.paint();
      try {
        const e = await ensure(); if (e.err) { N.msg = errOf(e.err); return; }
        const r = await fs('GET', '/codes/' + code);
        if (!r || !r.ok) { N.msg = r && r.status === 404 ? 'そのフレンドコードの人が見つからなかったよ（コードを確かめてね）' : errOf(r); return; }
        const d = C.fsDoc(r.body), u = d && d.u;
        if (u === s.u) { N.msg = 'それはあなたのフレンドコードだよ'; return; }
        if (!C.isUid(u)) { N.msg = 'そのフレンドコードの人が見つからなかったよ（コードを確かめてね）'; return; }
        if (S.friends.some(f => f.u === u)) { N.msg = 'もうフレンドだよ'; N.codeIn = ''; return; }
        if (s.blocks.some(b => b.u === u)) { N.msg = 'ブロックしている人だよ（下の「その他」から解除できるよ）'; return; }
        const q = s.inbox.find(x => x.f === u);
        if (q) { N.codeIn = ''; await accept(q, false); return; }      // 相手からも 申請が 来て いた：フレンドに なる
        if (s.outbox.some(o => o.t === u)) { N.msg = 'もう申請しているよ（相手が「フレンドになる」を押すのを待ってね）'; return; }
        const w = await commit([upd(`reqs/${u}_${s.u}`, { t: C.fsStr(u), f: C.fsStr(s.u), n: C.fsStr(S.me.name), i: C.fsStr(S.me.fid) }, { create: true })]);
        if (w && w.ok) { s.outbox.unshift({ t: u, c: code, n: '', at: Date.now() }); N.codeIn = ''; N.msg = '申請したよ！相手が「フレンドになる」を押すとフレンドになるよ'; H.save(); }
        else N.msg = w && [400, 403, 409].includes(w.status) ? '申請できなかったよ（相手の設定など）' : errOf(w);
      } finally { N.busy = ''; H.paint(); }
    }
    async function reject(u) {
      const s = net(), q = s.inbox.find(x => x.f === u); if (!q || N.busy) return;
      N.busy = 'no';
      try {
        const r = await fs('DELETE', `/reqs/${s.u}_${u}`);
        if (r && (r.ok || r.status === 404)) { s.inbox = s.inbox.filter(x => x.f !== u); N.msg = `${q.n}さんの申請をことわったよ`; H.save(); } else N.msg = errOf(r);
      } finally { N.busy = ''; H.paint(); }
    }
    async function cancel(t) {
      const s = net(); if (N.busy) return;
      N.busy = 'cancel';
      try {
        const r = await fs('DELETE', `/reqs/${t}_${s.u}`);
        if (r && (r.ok || r.status === 404)) { s.outbox = s.outbox.filter(o => o.t !== t); N.msg = '申請を取り消したよ'; H.save(); } else N.msg = errOf(r);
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
        N.msg = `${nm}さんをブロックしたよ（申請も届かなくなるよ）`; N.rep = ''; H.save(); return true;
      } finally { N.busy = ''; H.paint(); }
    }
    async function unblock(u) {
      const s = net(); if (N.busy) return;
      N.busy = 'unblock';
      try {
        const r = await fs('DELETE', `/users/${s.u}/blocks/${u}`);
        if (r && (r.ok || r.status === 404)) { const b = s.blocks.find(x => x.u === u); s.blocks = s.blocks.filter(x => x.u !== u); N.msg = `${b ? b.n : ''}さんのブロックを解除したよ`; H.save(); } else N.msg = errOf(r);
      } finally { N.busy = ''; H.paint(); }
    }
    async function report(u, w) {
      const s = net(); if (!C.isUid(u) || !WHY[w] || N.busy) return;
      N.busy = 'report';
      try {
        const r = await commit([upd('reports/' + C.rand(10), { f: C.fsStr(s.u), t: C.fsStr(u), w: C.fsStr(w) }, { create: true })]);
        N.msg = r && r.ok ? '通報したよ。開発者が確かめるね（つらいときはブロックもできるよ）' : errOf(r);
        N.rep = '';
      } finally { N.busy = ''; H.paint(); }
    }
    async function changeCode() {
      const s = net(); if (N.busy) return;
      N.busy = 'code';
      try {
        const old = s.code; s.code = '';
        const c = await ensureCode();
        if (!c) { s.code = old; N.msg = 'フレンドコードをかえられなかったよ'; return; }
        if (old) await commit([del('codes/' + old)]);
        N.msg = `新しいフレンドコード ${C.fmtCode(c)}にしたよ（前のコードでは申請できなくなるよ）`; H.save();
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
      N.busy = 'quit'; N.msg = 'サーバーのデータを消しているよ…'; H.paint();
      try {
        const e = await ensure(); if (e.err) { N.msg = errOf(e.err); return; }
        const u = s.u;
        const inb = await query('t', u), outb = await query('f', u), fr = await listCol(`users/${u}/friends`), bl = await listCol(`users/${u}/blocks`);
        if (!inb || !outb || !fr || !bl) { N.msg = 'サーバーにつながらなかったよ（もう一度押してね）'; return; }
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
        S.net = C.normNet({ stop: true }); N.codeIn = ''; N.more = false;      // 第4.272版：やめた しるし（自分からは 始めない）
        N.msg = 'ネットのフレンドをやめたよ（サーバーのデータは消したよ）'; H.save();
      } finally { N.busy = ''; N.sure = ''; H.paint(); }
    }

    // ---------- 見た目（第4.272版：「あなた」の 中＝あなたの フレンドコード と 友達の コードで 探す／フレンド申請の カード／その他の 中）----------
    //   まさちゃん 2026/12/07 01:42「やることは名前を決めること、友達の申請を受けるか、コードで検索して申請する、申請きたら受けるか拒否するか、くらい簡単にして！」
    //   N.avail が null（サーバーを たしかめ中）の 間も 場所は 出す（はじめから コードと 探す 欄が 見える）
    function codeHtml() {
      if (N.avail === false) return '';
      const s = net(), S = H.S(), dis = N.busy ? ' disabled' : '';
      let h = '<div id="frNet"><p class="frlab">あなたのフレンドコード</p>';
      if (S.me.name && !rulesOk()) {      // 第4.318版：名前は あるが フレンドの決まりに まだ 同意して いない（この 版より 前に 名前を 保存した 人 など）
        h += '<p class="small muted" style="margin:2px 0 6px">「フレンドの決まり」に同意すると、あなたのフレンドコードが出るよ</p>'
          + '<div class="frbtns"><button class="btn primary" type="button" data-fr="rules">フレンドの決まりを読む</button></div>';
      } else if (s.on) {
        h += `<div class="frcode"><b id="frMyCode">${s.code ? esc(C.fmtCode(s.code)) : '作っているよ…'}</b>${s.code ? '<button class="btn" type="button" data-fn="copy">コピー</button>' : ''}</div>`
          + '<p class="small muted" style="margin:4px 0 0">このコードを友達に教えてね（知っている人だけが、あなたに申請できるよ）</p>';
      } else if (s.stop) {
        h += '<p class="small muted" style="margin:2px 0 6px">ネットのフレンドはやめているよ（サーバーのデータは消したよ）</p>'
          + `<div class="frbtns"><button class="btn primary" type="button" data-fn="start"${dis}>ネットのフレンドをまた始める</button></div>`;
      } else if (!S.me.name) {
        h += '<div class="frcode"><b id="frMyCode" class="wait">－</b></div><p class="small muted" style="margin:4px 0 0">上で名前を保存すると、あなたのフレンドコードが出るよ</p>';
      } else if (N.busy || N.avail === null || !N.msg) {
        h += '<div class="frcode"><b id="frMyCode" class="wait">作っているよ…</b></div>';
      } else {
        h += '<div class="frcode"><b id="frMyCode" class="wait">－</b></div>'
          + `<div class="frbtns"><button class="btn" type="button" data-fn="start"${dis}>もう一度ためす</button></div>`;
      }
      const ok = rulesOk(), can = !!(N.avail && s.on && ok && !N.busy);      // 第4.318版：決まりに 同意する までは 申請しない
      h += '<p class="frlab" style="margin-top:14px">友達のフレンドコードで探す</p>'
        + `<div class="frme"><input id="frCode" type="text" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="フレンドコード（8文字）" value="${esc(N.codeIn)}"${s.on && ok ? '' : ' disabled'}><button class="btn primary" type="button" data-fn="send"${can ? '' : ' disabled'}>申請する</button></div>`
        + `<p class="frmsg" id="frNetMsg">${esc(N.msg)}</p>`;
      return h + '</div>';
    }
    // フレンド申請（届いた・送った）：ある ときだけ。届いた 申請は「受ける」「ことわる」（ブロックは 小さく）
    function reqHtml() {
      if (!N.avail || !rulesOk()) return '';      // 第4.318版：届いた 申請は 決まりに 同意して から
      const s = net(); if (!s.on || (!s.inbox.length && !s.outbox.length)) return '';
      const dis = N.busy ? ' disabled' : '';
      let h = '<div class="card setsec" id="frReq"><h2>フレンド申請</h2>';
      if (s.inbox.length) {
        h += `<h3 class="frh3">届いた申請 <small>${s.inbox.length}件</small></h3>` + s.inbox.map(q => `<div class="frreq"><div><b>${esc(q.n)}さん</b><small>${esc(when(q.at))}</small></div>`
          + `<div class="frbtns"><button class="btn primary" type="button" data-fn="ok" data-u="${esc(q.f)}"${dis}>受ける</button><button class="btn" type="button" data-fn="no" data-u="${esc(q.f)}"${dis}>ことわる</button></div>`
          + `<button type="button" class="frlink" data-fn="blk" data-u="${esc(q.f)}" data-n="${esc(q.n)}"${dis}>この人をブロックする</button></div>`).join('');
      }
      if (s.outbox.length) {
        h += `<h3 class="frh3">送った申請 <small>${s.outbox.length}件</small></h3>` + s.outbox.map(o => `<div class="frreq"><div><b>${o.n ? esc(o.n) + 'さん' : o.c ? 'コード ' + esc(C.fmtCode(o.c)) : '申請中'}</b><small>${o.at ? esc(when(o.at)) + 'に申請' : ''}</small></div>`
          + `<div class="frbtns"><button class="btn" type="button" data-fn="cancel" data-u="${esc(o.t)}"${dis}>取り消す</button></div></div>`).join('');
      }
      return h + '</div>';
    }
    // 近況の 更新の 一言（フレンドの カードの 下）
    function autoHtml() {
      if (!N.avail || !net().on) return '';
      const s = net();
      return `<p class="small muted" id="frNetAuto" style="margin:8px 0 0">${N.syncing ? '更新しているよ…・' : s.syncAt ? `${esc(when(s.syncAt))}に更新・` : ''}近況は自動で更新するよ（アプリを開いたとき・この画面を開いている間は1分ごと）。</p>`;
    }
    // その他の 中（フレンドコードを かえる・ブロックした 人・やめる）
    function moreHtml() {
      if (!N.avail || !net().on) return '';
      const s = net(), dis = N.busy ? ' disabled' : '';
      let h = '<div class="frbtns">' + (N.sure === 'code' ? '<button class="btn" type="button" data-fn="code2">本当にかえる？（もう一度押すとかえるよ）</button>' : `<button class="btn" type="button" data-fn="code"${dis}>フレンドコードをかえる</button>`) + '</div>';
      if (s.blocks.length) h += `<h3 class="frh3">ブロックした人 <small>${s.blocks.length}人</small></h3>` + s.blocks.map(b => `<div class="frreq"><div><b>${esc(b.n)}さん</b><small>${esc(when(b.at))}</small></div><div class="frbtns"><button class="btn" type="button" data-fn="unblk" data-u="${esc(b.u)}"${dis}>解除</button></div></div>`).join('');
      h += '<div class="frbtns">' + (N.sure === 'quit' ? '<button class="btn" type="button" data-fn="quit2">本当にやめる？（サーバーのデータを消すよ。ネットだけのフレンドは外れるよ）</button>' : `<button class="btn" type="button" data-fn="quit"${dis}>ネットのフレンドをやめる（サーバーのデータを消す）</button>`) + '</div>';
      return h;
    }
    // フレンドの 中身の 下：ネットの つながり・通報・ブロック
    function detHtml(f) {
      if (!f || !f.u || !N.avail || !net().on) return '';
      let h = '<p class="small muted" style="margin:8px 0 0">ネットでつながっているよ（離れていても更新できる）</p><div class="frbtns">'
        + `<button class="btn" type="button" data-fn="rep" data-u="${esc(f.u)}">通報する</button><button class="btn" type="button" data-fn="blk" data-u="${esc(f.u)}" data-n="${esc(f.name)}">ブロック</button></div>`;
      if (N.rep === f.u) h += '<div class="frlook">' + Object.keys(WHY).map(k => `<button class="btn" type="button" data-fn="rep2" data-u="${esc(f.u)}" data-w="${k}">${WHY[k]}</button>`).join('') + '</div>';
      return h;
    }
    function click(t) {
      const a = t.dataset.fn, u = t.dataset.u || '';
      if ((a === 'send' || a === 'ok') && !rulesOk()) { if (H.askRules) H.askRules(''); return; }      // 第4.318版：申請する・受ける は 決まりに 同意して から
      if (a === 'start') return start('btn');
      if (a === 'send') return sendReq();
      if (a === 'copy') { const c = C.fmtCode(net().code); const X = window.TengelNative; if (c && X && X.copy) X.copy(c).then(() => H.note('フレンドコードをコピーしたよ')).catch(() => H.note('コピーできなかったよ')); return; }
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
      N, boot: probe, light, full, opened: () => { if (!auto()) full('open'); }, auto, startBtn: () => start('btn'), codeHtml, reqHtml, autoHtml, moreHtml, detHtml, click, changed, linkSoon, unfriend,      // 第4.318版：startBtn＝決まりに 同意した あとの「また始める」
      input: v => { N.codeIn = String(v || '').slice(0, 16); },
      on: () => !!(N.avail && net().on), reqN: () => (N.avail && net().on ? net().inbox.length : 0), uid: () => (N.avail && net().on ? net().u : '')
    };
  };
})();
