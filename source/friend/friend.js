// フレンド（第4.260版・App Store版 だけ）：上の 帯の「フレンド」の 札・フレンドの 画面・設定の カード・近くの フレンドの テロップ・近くの iPhone との やりとり
//   まさちゃん 2026/12/03 14:50「フレンド機能追加 フレンドに表示のオン、オフあり ①フレンド内ランキング・友達の高額的中・友達の連続的中数・戦績、何レース読み込んで、
//     何レース的中か (それぞれの順位、戦績は10レース以内は最下位扱い) ②決戦調査のレベル ③トレーニングセンター・農場の名前・馬の名前・推し馬
//     フレンド同士ならローカル通信を行うごとに更新されるようにできる？」「もし可能なら思い出フィギュアもフレンドが登録しているものは見れるようにしたい」
//   15:01「フレンドが近い時に、フレンドの近況を更新する、みたいなボタンが出てきて、タップすればその時だけローカル通信を行うような仕組みはできる？
//     ・近況のお知らせ・カードバトル この二つのローカル通信で、常に更新できたらベスト！」「ローカル通信の通知は、情報が更新されてもアプリを開いてる間は表示させないようにして！」
//     「ローカル通信のフレンドの近況のお知らせ、は設定からオンとオフが選べるようにして！」「フレンドの項目をタップすると、近くのフレンドの近況を更新する、の項目を作成して、
//     お互いに通信を行うと更新されるようにして！」・15:04「1.円 2.最高記録 3.的中率 4.オフから 5.みせる！」・15:06（上の 帯の 赤丸）「ここの赤丸のあたりにフレンドの項目配置して！」
//   15:08「フレンドの項目からも、フレンドの近況更新の通知をオンかオフか選べるようにして！」
//   ・つなぎ役は アプリの Friend.swift（MultipeerConnectivity：近くの iPhone と 直接・サーバーなし・暗号化）。ここは 何を 知らせ、だれと つなぎ、何を 送るかを 決める
//   ・形と 計算（合図・申しこみの しるし・近況の たしかめ・ランキング）は friend_core.js（FriendCore）
//   ・保存：localStorage 'tengel.friend'（{ v, me:{ fid, bk, name }, show:{…}, near, friends:[{ fid, bk, pk, name, at, up, snap }] }）。この 端末の 中 だけ
//   ・やりとり：
//     追加（look）：2人とも フレンドの 画面の「フレンドを追加」→ まわりに 名前を 知らせる（k:'fl'）→ 名前を 押す → 申しこみ（req）→ 相手が「フレンドになる」→
//       つながったら 2人とも あいさつ（hi：番号・名前・合図の 鍵・2人の 鍵の 半分）と 近況（snap）→ 2人とも 受けとったら 切る
//     近況の 更新（up）：近くの フレンドに だけ わかる 合図（k:'fb'・10分ごとに かわる 字）→ 見つけたら テロップ → 押す（または 設定の 更新・カードバトルの 部屋）→
//       申しこみ（up：2人の 鍵の しるし）→ 相手の アプリが たしかめて 受ける（相手は 押さなくて いい・お知らせも 出さない）→ 2人とも 近況（snap）→ 切る
//   第4.262版：ネットの フレンド（friend_net.js：サーバーを 通して 申請・許可・近況）。近くで 交換する 近況にも サーバーの 番号（u）を 入れる（2人とも 始めて いれば ネットでも つながる）
(function () {
  'use strict';
  if (!window.__NATIVE || !window.FriendCore) return;
  const C = window.FriendCore;
  const SK = 'tengel.friend';
  const LABEL = { pay: '高額的中（払戻の金額）', streak: '連続的中（最高記録）', rec: '戦績（読み込み・的中・的中率）', quest: '決戦調査のレベル', farm: '牧場の名前', horse: '馬の名前', oshi: '推し馬', fig: '思い出フィギュア（ボードの購入・回収の金額も）' };
  const UP_GAP = 600000;          // 更新した フレンドは 10分 テロップを 出さない
  const T_CONN = 20000, T_REG = 32000, SWEEP_BTN = 60000, SWEEP_CB = 45000;
  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.2c2.6-.3 4.6 1.2 5.1 4.3"/></svg>';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = n => Math.round(+n || 0).toLocaleString('ja-JP');
  // 第4.266版：フレンドの 画面が 開いて いる ときは、画面の 中（.frtoast）に 出す（前は アプリの 下の 知らせ〈#toast〉に 出して、フレンドの 画面の 後ろに かくれて 見えなかった）
  const note = m => { try { const fo = document.getElementById('frOv'), ft = fo && fo.querySelector('.frtoast'); if (ft) { ft.textContent = m; ft.hidden = false; ft.style.animation = 'none'; void ft.offsetWidth; ft.style.animation = ''; clearTimeout(ft._tm); ft._tm = setTimeout(() => { ft.hidden = true; }, 2600); return; }
    if (typeof toast === 'function') { toast(m); return; } const t = document.getElementById('toast'); if (t) { t.textContent = m; t.hidden = false; clearTimeout(t._tc); t._tc = setTimeout(() => { t.hidden = true; }, 4200); } } catch (e) { /* なし */ } };
  const clockNow = () => { try { const c = window.TengelClock; if (c && typeof c.now === 'function') { const t = +c.now(); if (isFinite(t) && t > 0) return t; } } catch (e) { /* なし */ } return Date.now(); };
  const slotNow = () => C.slotOf(clockNow());
  const vis = () => document.visibilityState !== 'hidden';
  const short = (s, n) => { const a = Array.from(String(s || '')); return a.length > n ? a.slice(0, n).join('') + '…' : a.join(''); };
  const when = t => { if (!t) return ''; const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };

  // ---------- 保存 ----------
  let S = load();
  function load() { let raw = null; try { raw = JSON.parse(localStorage.getItem(SK) || 'null'); } catch (e) { raw = null; } const s = C.normStore(raw); if (!raw) saveNow(s); return s; }
  function saveNow(s) { try { localStorage.setItem(SK, JSON.stringify(s || S)); } catch (e) { /* なし */ } }
  const save = () => saveNow(S);
  const friendOf = fid => S.friends.find(f => f.fid === fid) || null;

  // ---------- 自分の 近況（アプリの 中の 記録から 集める）----------
  function raceLabel(b) { const m = String(b.date || '').split('-'); return C.clean(`${m.length === 3 ? `${+m[1]}/${+m[2]} ` : ''}${b.venue || ''}${b.r != null ? b.r + 'R' : ''}${b.rname ? ' ' + b.rname : ''}`, 40); }
  let colAt = 0, colV = null;
  function collect() {
    if (colV && Date.now() - colAt < 1500) return colV;      // 画面を 書き直す たびに 記録を ぜんぶ 数えない
    const out = {};
    try {
      const list = typeof betList === 'function' ? betList() : [];
      const rows = list.map(b => { let s = '', pay = 0; try { s = betStatus(b).s; } catch (e) { /* なし */ } try { pay = payoutOf(b) || 0; } catch (e) { /* なし */ } return { date: b.date, r: b.r, s, pay, race: raceLabel(b) }; });
      const st = C.stats(rows); out.rec = { reads: st.reads, hits: st.hits, dec: st.dec }; out.streak = st.streak; out.pay = st.pay;
    } catch (e) { /* なし */ }
    try { const cb = JSON.parse(localStorage.getItem('tengel.cb') || 'null'); if (cb && cb.q && /^\d{4}-\d{2}$/.test(String(cb.q.m))) out.quest = { m: String(cb.q.m), clr: Math.max(0, Math.min(12, +cb.q.clr || 0)) }; } catch (e) { /* なし */ }
    try {
      const tc = JSON.parse(localStorage.getItem('tengel.tc') || 'null');
      if (tc && tc.v === 1) {
        out.farm = tc.farm || 'テンゲル牧場';
        out.horse = tc.visit && tc.visit.kind === 'kamisama' ? '神様馬' : tc.visit && tc.visit.kind === 'maboroshi' ? '幻の馬' : (tc.hn || 'テンゲルのお馬さん');
      }
    } catch (e) { /* なし */ }
    try { if (window.TCOshi) out.oshi = window.TCOshi.load().map(o => o && o.name).filter(Boolean); } catch (e) { /* なし */ }
    try { const w = window.TengelWallet; if (w && w.fig) out.fig = w.fig.items().map(x => ({ n: x.n, info: x.info, at: Date.parse(x.at) || 0 })); } catch (e) { /* なし */ }
    colAt = Date.now(); colV = out;
    return out;
  }
  function mySnap() {
    const u = S.net && S.net.on ? S.net.u : '', s = C.buildSnap(S.me, S.show, collect(), Date.now(), u);
    if (u) { const lp = {}; S.friends.forEach(f => { if (f.pk) lp[C.linkKey(f.pk)] = C.linkProof(f.pk, u); }); if (Object.keys(lp).length) s.lp = lp; }      // 第4.262版：近くの フレンドに「同じ 人」の しるし
    return s;
  }
  // 第4.262版：ネットの フレンド（サーバー）
  const NET = window.FriendNetMake ? window.FriendNetMake({
    S: () => S, save: () => save(), mySnap: () => mySnap(), paint: () => paintAll(), note: m => note(m),
    canAdd: n => S.friends.length + (n || 0) <= C.MAX,
    removeLocal: fid => { S.friends = S.friends.filter(x => x.fid !== fid); P.near.delete(fid); if (openFid === fid) openFid = ''; save(); }
  }) : null;

  // ---------- アプリ（Friend.swift）----------
  const nat = (op, p) => { const N = window.TengelNative; if (!N || typeof N.call !== 'function') return Promise.resolve({ ok: false, why: 'none' }); return Promise.resolve(N.call('friend', Object.assign({ op }, p || {}))).catch(() => ({ ok: false, why: 'call' })); };
  const P = { on: false, key: null, peers: new Map(), near: new Map(), look: false, sweepTo: 0, sweepWhy: '', sweepDone: new Set(), sweepMsg: '', conn: null, queue: [], done: new Map(), ask: null, slotT: 0, sweepT: 0, tel: '', telT: 0, addMsg: '', room: false };      // room（第4.266版）：カードバトルの 部屋で つながって いる 間
  // 知らせる 中身を 決める（見える 間 だけ）：追加の 画面＝名前（fl）／フレンドが いて お知らせが オン（または 更新中）＝合図（fb）／ほか＝止める
  function radio() {
    if (P.room) return;      // 第4.266版：カードバトルの 部屋で つながって いる 間は 知らせる・さがすを かえない（部屋が 終わったら roomState が また 呼ぶ）
    clearTimeout(P.slotT); P.slotT = 0;
    let info = null;
    if (vis() && P.look && S.me.name) info = { k: 'fl', n: S.me.name, v: '1' };
    else if (vis() && S.friends.some(f => f.bk) && (S.near || P.sweepTo > Date.now())) info = { k: 'fb', t: C.token(S.me.bk, slotNow()), v: '1' };      // ネット だけの フレンドしか いない ときは 知らせない
    if (!info) {
      if (P.on) { P.on = false; P.key = null; P.peers.clear(); P.near.clear(); nat('stop'); paintNear(); paintLook(); }
      return;
    }
    const key = JSON.stringify(info);
    if (!P.on || P.key !== key) { P.on = true; P.key = key; nat('start', { info }); }
    if (info.k === 'fb') P.slotT = setTimeout(radio, C.SLOT_MS - (clockNow() % C.SLOT_MS) + 800);      // 合図の 字は 10分ごとに かわる
  }
  document.addEventListener('tengel:native', e => {
    const d = e.detail || {};
    if (d.name === 'friend') onNative(d.payload || {});
    // 15:01「・近況のお知らせ・カードバトル この二つのローカル通信で、常に更新できたらベスト！」：カードバトルの 部屋が 終わったら、しばらく 近くの フレンドと 近況を 交換
    else if (d.name === 'room' && d.payload && d.payload.ev === 'state') roomState(String(d.payload.state || ''));
  });
  // 第4.266版（まさちゃん 2026/12/06 01:57「カードバトル部屋作ってやると、部屋は入れるのにすぐに接続切れちゃう」）：前は 部屋で つながった とたんに、同じ 2台の 間で
  //   フレンドの つながり（2つめ）を 作って 近況を 交換 → 切る、を して いた（知らせる・さがすも 入れかえ）。これで 部屋の つながりが 切れる ことが ある ので、
  //   部屋で つながって いる 間（P.room）は フレンドの 知らせ・さがす・つなぐを しない。部屋が 終わったら（自分で 閉じた 'closed'・切れた 'idle'）近況を 交換
  function roomState(s) {
    if (s === 'connected') { P.room = true; return; }
    if ((s === 'closed' || s === 'idle') && P.room) {
      P.room = false;
      if (S.friends.length) startSweep('cb', SWEEP_CB); else radio();
    }
  }
  function onNative(p) {
    if (p.ev === 'peer') onPeer(String(p.id || ''), p.info);
    else if (p.ev === 'lost') onLost(String(p.id || ''));
    else if (p.ev === 'invite') onInvite(String(p.id || ''), String(p.ctx || ''));
    else if (p.ev === 'state') onState(String(p.state || ''), String(p.id || ''));
    else if (p.ev === 'data') onData(String(p.data || ''));
    else if (p.ev === 'error') { P.on = false; P.key = null; setTimeout(radio, 3000); }
  }
  function onPeer(id, info) {
    if (!id || !info || typeof info !== 'object') return;
    P.peers.set(id, { info, at: Date.now() });
    if (info.k === 'fb') {
      const f = C.matchToken(S.friends, String(info.t || ''), slotNow());
      if (f) { P.near.set(f.fid, { id, at: Date.now() }); paintNear(); if (P.sweepTo > Date.now()) sweepFound(f); }
    } else if (info.k === 'fl') paintLook();
  }
  function onLost(id) {
    P.peers.delete(id);
    for (const [fid, v] of P.near) if (v.id === id) P.near.delete(fid);
    paintNear(); paintLook();
  }
  // ---------- つながり ----------
  function connStart(c, ms) { P.conn = c; c.t0 = Date.now(); armConn(ms); paintAll(); }
  function armConn(ms) { const c = P.conn; if (!c) return; clearTimeout(c.timer); c.timer = setTimeout(() => { if (P.conn === c) { nat('bye'); connEnd(c, gotAll(c) ? 'ok' : 'timeout'); } }, ms); }
  const gotAll = c => !!(c.gotSnap && (c.kind !== 'reg' || c.hi));
  function connEnd(c, res) {
    if (P.conn !== c) return;
    clearTimeout(c.timer); clearTimeout(c.byeT); P.conn = null; c.res = res;
    if (res === 'ok' && c.fid) { P.done.set(c.fid, Date.now()); P.sweepDone.add(c.fid); }
    if (c.kind === 'reg' && res === 'ok') { P.addMsg = `${c.hi.name}さんと フレンドに なったよ！`; note(`👥 ${c.hi.name}さんと フレンドに なったよ！`); }
    else if (c.kind === 'reg') P.addMsg = c.res === 'full' ? `フレンドは ${C.MAX}人まで だよ` : 'フレンドに なれなかったよ（相手が やめた・つながらなかった）';
    if (c.cb) { try { c.cb(res, c); } catch (e) { /* なし */ } }
    paintAll();
    setTimeout(nextInQueue, 500);
  }
  function sendMsg(o) { return nat('send', { data: JSON.stringify(o) }); }
  async function callUp(fid, cb) {
    const f = friendOf(fid), nz = P.near.get(fid);
    if (!f || !nz || P.conn || P.room) return false;
    const c = { kind: 'up', role: 'out', id: nz.id, fid, cb };
    connStart(c, T_CONN);
    const r = await nat('call', { id: nz.id, ctx: JSON.stringify(C.upCtx(S.me, f, slotNow())) });
    if (P.conn === c && !(r && r.ok)) connEnd(c, 'fail');
    return true;
  }
  async function callReg(id) {
    const p = P.peers.get(id); if (!p || P.conn || P.room || !S.me.name) return;
    if (S.friends.length >= C.MAX) { P.addMsg = `フレンドは ${C.MAX}人まで だよ`; paintLook(); return; }
    const c = { kind: 'reg', role: 'out', id, name: C.clean(p.info.n, C.NAME_MAX), ph: C.rand(16) };
    P.addMsg = `${c.name}さんに 申しこんで いるよ…（相手が「フレンドになる」を 押すと 登録）`;
    connStart(c, T_REG);
    const r = await nat('call', { id, ctx: JSON.stringify({ t: 'req', v: 1, n: S.me.name, f: S.me.fid }) });
    if (P.conn === c && !(r && r.ok)) connEnd(c, 'fail');
  }
  function onInvite(id, ctx) {
    const q = C.parseCtx(ctx);
    if (!q) { nat('answer', { id, ok: false }); return; }
    if (q.t === 'up') {
      const f = C.checkUp(q, S.friends, slotNow());
      if (!f || !vis() || P.room || !(S.near || P.sweepTo > Date.now())) { nat('answer', { id, ok: false }); return; }      // 第4.266版：部屋で 対戦中は 受けない
      let keep = null;
      if (P.conn) {
        const c = P.conn;
        // 2人が 同時に 押した：番号の 大きい 方が 相手の 申しこみを 受ける（小さい 方は 自分の 申しこみを 待つ）
        if (c.kind === 'up' && c.role === 'out' && c.fid === f.fid && !c.connected && S.me.fid > f.fid) { clearTimeout(c.timer); P.conn = null; keep = c.cb; }
        else { nat('answer', { id, ok: false }); return; }
      }
      connStart({ kind: 'up', role: 'in', id, fid: f.fid, cb: keep || upDone }, T_CONN);
      nat('answer', { id, ok: true });
    } else if (q.t === 'req') {
      if (!P.look || P.conn || P.ask || !S.me.name || q.f === S.me.fid) { nat('answer', { id, ok: false }); return; }
      if (S.friends.length >= C.MAX && !friendOf(q.f)) { nat('answer', { id, ok: false }); P.addMsg = `${q.n}さんから 申しこみが 来たけど、フレンドは ${C.MAX}人まで だよ`; paintLook(); return; }
      P.ask = { id, name: q.n, fid: q.f, at: Date.now() };
      clearTimeout(P.askT); P.askT = setTimeout(() => { if (P.ask && P.ask.id === id) { P.ask = null; paintAsk(); } }, 23000);
      paintAsk();
    }
  }
  function askReply(ok) {
    const a = P.ask; if (!a) return; P.ask = null; clearTimeout(P.askT); paintAsk();
    if (!ok || P.conn) { nat('answer', { id: a.id, ok: false }); if (!ok) { P.addMsg = `${a.name}さんの 申しこみを やめたよ`; paintLook(); } return; }
    P.addMsg = `${a.name}さんと つないで いるよ…`;
    connStart({ kind: 'reg', role: 'in', id: a.id, name: a.name, fidHint: a.fid, ph: C.rand(16) }, T_CONN);
    nat('answer', { id: a.id, ok: true });
  }
  function onState(state, id) {
    const c = P.conn;
    if (!c || (id && c.id !== id)) { if (state === 'connected') nat('bye'); return; }      // 知らない つながり：切る
    if (state === 'connecting') return;
    if (state === 'connected') {
      c.connected = true; armConn(T_CONN);
      if (c.kind === 'reg') sendMsg({ t: 'hi', fid: S.me.fid, name: S.me.name, bk: S.me.bk, ph: c.ph });
      sendMsg({ t: 'snap', snap: mySnap() });
      const early = c.early || []; c.early = null; early.forEach(onData);      // つながった 知らせより 先に 届いた 字
      return;
    }
    connEnd(c, gotAll(c) ? 'ok' : c.connected ? 'cut' : 'fail');      // failed・idle
  }
  function onData(txt) {
    const c = P.conn; if (!c) return;
    if (!c.connected) { if ((c.early = c.early || []).length < 8) c.early.push(txt); return; }      // 相手の 字が つながった 知らせより 先に 来た（同時に つながった とき）：あとで 読む
    const m = C.parseMsg(txt); if (!m) return;
    if (m.t === 'hi') {
      if (c.kind !== 'reg' || c.hi || m.fid === S.me.fid || (c.fidHint && c.fidHint !== m.fid)) return;
      if (S.friends.length >= C.MAX && !friendOf(m.fid)) { sendMsg({ t: 'no', why: 'full' }); c.res = 'full'; nat('bye'); return; }
      c.hi = m; c.fid = m.fid;
      const pk = C.pairKey(c.ph, m.ph), old = friendOf(m.fid);
      if (old) Object.assign(old, { bk: m.bk, pk, name: m.name });
      else S.friends.push({ fid: m.fid, bk: m.bk, pk, name: m.name, at: Date.now(), up: 0, snap: null });
      save();
    } else if (m.t === 'snap') {
      const want = c.kind === 'reg' ? c.hi && c.hi.fid : c.fid, f = want && friendOf(want);
      if (!f || m.snap.fid !== want || c.gotSnap) return;
      c.gotSnap = true; f.snap = m.snap; f.up = Date.now(); if (m.snap.name) f.name = m.snap.name;
      if (m.snap.u && m.snap.u !== f.u) { f.lu = m.snap.u; f.lx = 0; if (NET) NET.linkSoon(); }      // 第4.262版：相手が ネットの フレンドを 始めて いる → ネットでも つなぐ
      save();
      sendMsg({ t: 'end' });
      if (c.gotEnd) finish(c);
    } else if (m.t === 'end') { c.gotEnd = true; if (c.gotSnap) finish(c); }
    else if (m.t === 'no') { c.res = m.why === 'full' ? 'full' : 'no'; nat('bye'); }
  }
  // 2人とも 近況を 受けとった：少し 待ってから 切る（自分の「end」が 相手に 届く まで）
  function finish(c) { if (c.byeT) return; c.byeT = setTimeout(() => { if (P.conn === c) { nat('bye'); setTimeout(() => { if (P.conn === c) connEnd(c, 'ok'); }, 1500); } }, 600); }

  // ---------- 近くの フレンドと 更新（フレンドの 画面の ボタン・カードバトルの 部屋）----------
  function startSweep(why, ms) {
    if (!S.friends.length) return false;
    P.sweepTo = Date.now() + ms; P.sweepWhy = why; P.sweepDone = new Set(); P.sweepMsg = why === 'btn' ? '近くの フレンドを さがして いるよ…（相手も「近くのフレンドの近況を更新する」を 押してね）' : '';
    clearTimeout(P.sweepT); P.sweepT = setTimeout(endSweep, ms + 50);
    radio();
    for (const fid of P.near.keys()) { const f = friendOf(fid); if (f) sweepFound(f); }
    paintAll(); return true;
  }
  function endSweep() {
    const n = P.sweepDone.size, why = P.sweepWhy;
    P.sweepTo = 0; P.sweepWhy = ''; P.queue = P.queue.filter(fid => P.telWant && P.telWant.has(fid));
    if (why === 'btn') P.sweepMsg = n ? `${n}人の フレンドと 近況を 更新したよ` : '近くに フレンドが 見つからなかったよ（2人とも フレンドの 画面を 開いて、もう一度 押してね）';
    radio(); paintAll();
  }
  function sweepFound(f) {
    if (P.sweepTo <= Date.now() || P.sweepDone.has(f.fid)) return;
    if (S.me.fid < f.fid) enqueue(f.fid);
    else setTimeout(() => { if (P.sweepTo > Date.now() && !P.sweepDone.has(f.fid) && !(P.conn && P.conn.fid === f.fid)) enqueue(f.fid); }, 6000);      // 相手から 来るのを 少し 待つ（来なければ こちらから）
  }
  function enqueue(fid) { if (!P.queue.includes(fid)) P.queue.push(fid); nextInQueue(); }
  function nextInQueue() {
    if (P.conn || P.room) return;      // 第4.266版：部屋で 対戦中は つながない（部屋が 終わったら startSweep から）
    while (P.queue.length) {
      const fid = P.queue.shift();
      if (!P.near.has(fid) || P.sweepDone.has(fid) && P.sweepTo > Date.now()) continue;
      callUp(fid, upDone); return;
    }
  }
  function upDone(res, c) {
    const f = friendOf(c.fid);
    if (P.sweepWhy === 'btn' && f) P.sweepMsg = res === 'ok' ? `${f.name}さんと 近況を 更新したよ（${when(Date.now())}）` : `${f.name}さんと つながらなかったよ`;
    if (P.telWant && P.telWant.has(c.fid)) { P.telWant.delete(c.fid); if (res === 'ok') P.telOk = (P.telOk || 0) + 1; if (!P.telWant.size) { P.tel = P.telOk ? '更新したよ！' : 'つながらなかったよ'; P.telOk = 0; clearTimeout(P.telT); P.telT = setTimeout(() => { P.tel = ''; paintNear(); }, 2600); } }
    paintAll();
  }

  // ---------- 見た目 ----------
  function css() {
    if ($('#frCss')) return;
    const st = document.createElement('style'); st.id = 'frCss';
    st.textContent = '.frpill{display:inline-flex;align-items:center;justify-content:center;gap:4px;margin:0;font:inherit;font-size:12px;line-height:1.35;padding:3px 10px;border-radius:999px;border:1px solid rgba(243,240,230,.3);background:transparent;color:inherit;white-space:nowrap;-webkit-tap-highlight-color:transparent;cursor:pointer;transition:transform .15s}'
      + '.frpill:active{transform:scale(.96)}.frpill svg{flex:none;width:14px;height:14px}.frpill .frdot{flex:none;width:7px;height:7px;border-radius:50%;background:#5FD39A}.frpill .frdot[hidden]{display:none}'
      + 'header.top .top-in.dk3 #frBtn{position:absolute;margin:0;z-index:1;box-sizing:border-box;padding:3px 6px;white-space:normal;text-align:center}'
      + '#frTel[hidden]{display:none!important}'
      + '#frTel{position:fixed;z-index:28;top:-200px;left:0;display:block;box-sizing:border-box;margin:0;padding:calc(2px * var(--dk,1)) calc(7px * var(--dk,1)) calc(2.5px * var(--dk,1));border-radius:calc(9px * var(--dk,1));'
      + 'border:1px solid var(--lamp);background:var(--night);color:var(--night-ink);font-family:var(--font-body);font-weight:700;font-size:max(7.5px,calc(9.5px * var(--dk,1)));line-height:max(9px,calc(11px * var(--dk,1)));'
      + 'letter-spacing:-.01em;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 1px 3px rgba(0,0,0,.25);-webkit-tap-highlight-color:transparent;cursor:pointer;transition:transform .15s}'
      + '#frTel::after{content:"";position:absolute;inset:-5px -3px}#frTel:active{transform:scale(.95)}#frTel:disabled{opacity:.8}#frTel.dk{position:absolute;z-index:3}#frTel.dk::after{top:0}'
      + '@media (prefers-reduced-motion:reduce){.frpill,#frTel{transition:none}}'
      + '#frOv .msb .card{margin:0 0 var(--gap)}#frOv h2 small{font-size:12px;font-weight:400;color:var(--muted)}'
      + '#frOv .frme{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#frOv .frme input{flex:1 1 150px;min-width:0;font:inherit;font-size:16px;padding:8px 10px;border-radius:8px;border:1px solid var(--line);background:var(--surface,#fff);color:var(--ink)}'
      + '#frOv .frbtns{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}#frOv .frbtns .btn{flex:1 1 auto}'
      + '#frOv .frmsg{margin:8px 0 0;font-size:13px;font-weight:700;color:var(--ink)}#frOv .frmsg:empty{display:none}'
      + '#frOv .frtabs{display:flex;gap:6px;margin:0 0 6px}#frOv .frtabs button{flex:1;font:inherit;font-size:13px;font-weight:700;padding:7px 4px;border-radius:999px;border:1px solid var(--line);background:var(--surface-2,transparent);color:inherit}'
      + '#frOv .frtabs button[aria-pressed=true]{background:var(--primary);border-color:var(--primary);color:var(--primary-ink,#fff)}'
      + '#frOv .frrk{list-style:none;margin:0;padding:0}#frOv .frrk li{display:flex;align-items:center;gap:8px;padding:8px 6px;border-top:1px solid var(--line)}#frOv .frrk li:first-child{border-top:0}'
      + '#frOv .frrk .n{flex:none;width:30px;font-weight:700;font-size:15px;text-align:center}#frOv .frrk .nm{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}'
      + '#frOv .frrk .v{flex:none;text-align:right;font-weight:700}#frOv .frrk .v small{display:block;font-size:11px;font-weight:400;color:var(--muted)}#frOv .frrk li.me{background:var(--ok-bg,rgba(95,211,154,.15));border-radius:8px}'
      + '#frOv .frrow{display:flex;align-items:center;gap:10px;width:100%;margin:0;padding:10px 4px;border:0;border-top:1px solid var(--line);background:none;color:inherit;font:inherit;text-align:left;-webkit-tap-highlight-color:transparent;cursor:pointer}'
      + '#frOv .frrow:first-of-type{border-top:0}#frOv .frrow b{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px}#frOv .frrow small{flex:none;font-size:11px;color:var(--muted)}#frOv .frrow i{flex:none;font-style:normal;color:var(--muted)}'
      + '#frOv .frrow .nz{flex:none;font-size:10px;font-weight:700;padding:1px 6px;border-radius:999px;background:#5FD39A;color:#08321f}'
      + '#frOv .frdet{padding:4px 4px 12px}#frOv .frdl{display:grid;grid-template-columns:auto 1fr;gap:6px 10px;margin:0;font-size:13px}#frOv .frdl dt{color:var(--muted);white-space:nowrap}#frOv .frdl dd{margin:0;min-width:0;overflow-wrap:anywhere}'
      + '#frOv .frdl .no{color:var(--muted)}#frOv .frchip{display:inline-block;margin:0 4px 4px 0;padding:2px 8px;border-radius:999px;border:1px solid var(--line);font-size:12px}'
      + '#frOv .frfg{display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px dashed var(--line)}#frOv .frfg img{flex:none;width:40px;height:40px;object-fit:contain}#frOv .frfg span{flex:1 1 auto;min-width:0;font-size:12px}#frOv .frfg span b{display:block;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
      + '#frOv .frfg .btn{flex:none;padding:6px 10px;font-size:12px}'
      + '#frOv .frsws{display:grid;gap:2px}#frOv .frsw{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;margin:0;padding:9px 2px;border:0;border-top:1px solid var(--line);background:none;color:inherit;font:inherit;font-size:14px;text-align:left;-webkit-tap-highlight-color:transparent;cursor:pointer}'
      + '#frOv .frsw:first-child{border-top:0}#frOv .frsw i{flex:none;position:relative;width:46px;height:26px;border-radius:13px;background:rgba(127,127,127,.35);transition:background .15s}'
      + '#frOv .frsw i::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.3);transition:transform .15s}'
      + '#frOv .frsw[aria-pressed=true] i{background:#34c759}#frOv .frsw[aria-pressed=true] i::after{transform:translateX(20px)}'
      + '#frOv .frlook{display:flex;flex-direction:column;gap:6px;margin-top:8px}#frOv .frlook .btn{justify-content:flex-start}'
      + '#frOv .frask{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.45)}#frOv .frask[hidden]{display:none}'
      + '#frOv .frbox{width:100%;max-width:340px;padding:18px 16px;border-radius:14px;background:var(--surface,#fff);color:var(--ink);box-shadow:0 8px 30px rgba(0,0,0,.35)}#frOv .frbox p{margin:0 0 6px;font-size:15px;line-height:1.5}'
      + '#frOv ul.frnote{margin:0;padding-left:18px;font-size:12px;line-height:1.6;color:var(--muted)}'
      + '#setFriend .frseg{max-width:240px}'
      + '#frOv .frcode{display:flex;align-items:center;gap:10px;margin:2px 0 0}#frOv .frcode b{font-size:22px;letter-spacing:.06em;font-variant-numeric:tabular-nums}#frOv #frNet .btn{white-space:normal;text-align:center}'
      + '#frOv .frcode .btn{padding:6px 12px;font-size:13px}#frOv .frh3{margin:12px 0 4px;font-size:14px}#frOv .frh3 small{font-weight:400;color:var(--muted)}'
      + '#frOv .frreq{padding:8px 2px;border-top:1px solid var(--line)}#frOv .frreq>div:first-child{display:flex;align-items:baseline;gap:8px}#frOv .frreq b{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
      + '#frOv .frreq small{flex:none;font-size:11px;color:var(--muted)}#frOv .frreq .frbtns{margin-top:6px}#frOv .frreq .frbtns .btn{flex:0 1 auto;padding:6px 10px;font-size:13px}'
      + '#frOv .frmore{display:block;margin:10px 0 0;padding:6px 0;border:0;background:none;color:var(--muted);font:inherit;font-size:13px;-webkit-tap-highlight-color:transparent;cursor:pointer}'
      + '#frOv .frrow .nt{flex:none;font-size:10px;font-weight:700;padding:1px 6px;border-radius:999px;border:1px solid currentColor;color:var(--muted)}'
      // 第4.266版：名前の 保存（ボタン：保存 → 保存したよ ✓〈はねる〉→ 保存ずみ ✓・名前の 枠が 緑に 光る・下の 一言）と 画面の 中の 知らせ
      + '#frOv .frme input#frName{flex:1 1 104px}#frOv .frme .btn.frsave{flex:none;box-sizing:border-box;min-width:7.6em;padding-left:10px;padding-right:10px;font-size:14px;white-space:nowrap;transition:background .2s,color .2s,border-color .2s}#frOv .frme .btn.frsave.ok{background:var(--ok,#17784A);border-color:var(--ok,#17784A);color:var(--ok-bg,#fff)}'
      + '#frOv .frme .btn.frsave.done{color:var(--ok,#17784A);border-color:var(--ok,#17784A)}#frOv .frme .btn.frsave.pop{animation:frPop .55s cubic-bezier(.2,1.5,.4,1)}@keyframes frPop{0%{transform:scale(.88)}55%{transform:scale(1.1)}100%{transform:scale(1)}}'
      + '#frOv .frme input.ok{border-color:var(--ok,#17784A)}#frOv .frme input.glow{animation:frGlow 1.5s ease-out}@keyframes frGlow{0%{box-shadow:0 0 0 0 rgba(46,170,98,.6)}100%{box-shadow:0 0 0 12px rgba(46,170,98,0)}}'
      + '#frOv .frnmh{margin:6px 0 0;font-size:12px;line-height:1.5;color:var(--muted)}#frOv .frnmh.ok{color:var(--ok,#17784A);font-weight:700}#frOv .frnmh.todo{color:var(--warn,#A14E06);font-weight:700}'
      + '#frOv .frtoast{position:fixed;left:50%;bottom:calc(28px + var(--sab,0px));z-index:7;transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:calc(100vw - 32px);padding:9px 16px;border-radius:18px;'
      + 'background:var(--night);color:var(--night-ink);font-size:13.5px;box-shadow:0 6px 24px rgba(0,0,0,.25);pointer-events:none;animation:frToast .25s ease-out}#frOv .frtoast[hidden]{display:none}'
      + '@keyframes frToast{from{opacity:0;transform:translate(-50%,8px)}to{opacity:1;transform:translate(-50%,0)}}'
      + '@media (prefers-reduced-motion:reduce){#frOv .frme .btn.frsave.pop,#frOv .frme input.glow,#frOv .frtoast{animation:none}}';
    document.head.appendChild(st);
  }

  // 上の 帯の「フレンド」の 札（テンゲルデータの 札の 下：置き場所は tc/tc_launch.js の dockPut）
  let pill = null, tel = null;
  function mountPill() {
    const ti = $('header.top .top-in'), dp = $('#dbpill');
    if (!ti || !dp || $('#frBtn')) return !!$('#frBtn');
    css();
    pill = document.createElement('button'); pill.type = 'button'; pill.id = 'frBtn'; pill.className = 'dbpill frpill';
    pill.innerHTML = ICON + '<span>フレンド</span><span class="frdot" hidden></span>';
    pill.setAttribute('aria-label', 'フレンド（押すと フレンドの 画面を 開くよ）');
    pill.addEventListener('click', () => open());
    dp.insertAdjacentElement('afterend', pill);
    tel = document.createElement('button'); tel.type = 'button'; tel.id = 'frTel'; tel.hidden = true;
    tel.addEventListener('click', telTap);
    document.body.appendChild(tel);
    paintNear();
    return true;
  }
  // 近くに いる（まだ 更新して いない）フレンド
  const nearList = () => [...P.near.keys()].map(friendOf).filter(f => f && !(Date.now() - (P.done.get(f.fid) || 0) < UP_GAP));
  function paintNear() {
    if (!pill) return;
    const list = S.near ? nearList() : [], dot = $('.frdot', pill), reqN = NET ? NET.reqN() : 0;
    if (dot) dot.hidden = !list.length && !reqN;
    let txt = ''; P.telReq = false;
    if (P.tel) txt = P.tel;
    else if (P.telWant && P.telWant.size) txt = '近況を 更新中…';
    else if (list.length === 1) txt = `近況を更新：${list[0].name}さん`;      // 列に 入らない ときは 名前の 方を …（tc_launch.js が 幅を きめる）
    else if (list.length > 1) txt = `近況を更新：${list.length}人`;
    else if (reqN && !ov) { txt = `フレンド申請：${reqN}件`; P.telReq = true; }      // 第4.262版：ネットの フレンドの 申請が 届いて いる（押すと フレンドの 画面）
    const show = !!txt && vis();
    if (tel) {
      if (tel.textContent !== txt) tel.textContent = txt;
      tel.disabled = !!(P.tel || (P.telWant && P.telWant.size));
      tel.setAttribute('aria-label', !txt ? '' : P.telReq ? `フレンド申請が ${reqN}件 届いて いるよ（押すと フレンドの 画面を 開くよ）` : list.length && !P.tel && !(P.telWant && P.telWant.size) ? `${list.map(f => f.name + 'さん').join('・')}が 近くに いるよ（押すと 近況を 交換するよ）` : txt);
      if (tel.hidden !== !show) tel.hidden = !show;
      placeTel();
    }
    if (window.TengelDock) window.TengelDock.soon();
  }
  // 上の 帯の 中に ない とき（iPad の 広い 画面 など）：札の すぐ 下に 画面に 止めて 置く
  function placeTel() {
    if (!tel || tel.hidden || tel.classList.contains('dk') || !pill) return;
    const r = pill.getBoundingClientRect(); if (!r.width) { tel.style.top = '-200px'; return; }
    const vw = document.documentElement.clientWidth || window.innerWidth; if (tel.style.maxWidth !== (vw - 8) + 'px') tel.style.maxWidth = (vw - 8) + 'px';
    const w = tel.getBoundingClientRect().width;
    tel.style.left = Math.round(Math.max(4, Math.min(vw - w - 4, r.left + r.width / 2 - w / 2))) + 'px'; tel.style.top = Math.round(r.bottom + 2) + 'px';
  }
  window.addEventListener('resize', placeTel); window.addEventListener('scroll', placeTel, { passive: true });
  function telTap() {
    if (P.telReq) { open(); return; }
    const list = nearList(); if (!list.length || P.telWant && P.telWant.size) return;
    P.telWant = new Set(list.map(f => f.fid)); P.telOk = 0; P.tel = '';
    list.forEach(f => enqueue(f.fid));
    paintNear();
    clearTimeout(P.telT); P.telT = setTimeout(() => { if (P.telWant && P.telWant.size) { P.telWant.clear(); P.tel = 'つながらなかったよ'; paintNear(); P.telT = setTimeout(() => { P.tel = ''; paintNear(); }, 2600); } }, 45000);
  }

  // ---------- フレンドの 画面 ----------
  let ov = null, rkTab = 'pay', openFid = '', prevFocus = null;
  function open() {
    if (ov) return;
    css();
    ov = document.createElement('div'); ov.id = 'frOv'; ov.className = 'tgov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'フレンド');
    ov.innerHTML = `<div class="msh"><h2>${ICON}フレンド</h2><span class="msn"></span><button class="btn" type="button" data-fr="close">閉じる</button></div>`
      + '<div class="msb" id="frBody"></div><div class="frask" hidden id="frAsk"></div><div class="frtoast" role="status" aria-live="polite" hidden></div>';
    ov.addEventListener('click', onClick);
    ov.addEventListener('error', e => { if (e.target && e.target.tagName === 'IMG') e.target.style.visibility = 'hidden'; }, true);      // 絵が ない（CI など）：かくす
    ov.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target && e.target.id === 'frName') { e.preventDefault(); saveName(); }
      if (e.key === 'Enter' && e.target && e.target.id === 'frCode' && NET) { e.preventDefault(); NET.input(e.target.value); const b = $('[data-fn=send]', ov); if (b && !b.disabled) NET.click(b); }
    });
    ov.addEventListener('input', e => { if (e.target && e.target.id === 'frCode' && NET) NET.input(e.target.value); if (e.target && e.target.id === 'frName') { P.nameDraft = e.target.value; nameUi(false); } });
    prevFocus = document.activeElement;
    document.documentElement.classList.add('mson'); document.body.appendChild(ov);
    paintOv(); paintNear();
    if (NET) NET.opened();      // 第4.262版：ネットの フレンド（1分に 1回 まで）
    try { $('[data-fr=close]', ov).focus({ preventScroll: true }); } catch (e) { /* なし */ }
  }
  function close() {
    if (!ov) return;
    if (P.look) { P.look = false; P.addMsg = ''; if (P.ask) { nat('answer', { id: P.ask.id, ok: false }); P.ask = null; } radio(); }
    ov.remove(); ov = null; P.nameDraft = null; clearTimeout(P.nameT); if (!$('.tgov')) document.documentElement.classList.remove('mson'); paintNear();
    const b = $('#frBtn'); if (b && b.focus) b.focus({ preventScroll: true }); else if (prevFocus && prevFocus.focus) prevFocus.focus({ preventScroll: true });
    prevFocus = null;
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov) { if (P.ask) askReply(false); else close(); } });
  function rows() {
    const me = { fid: S.me.fid, name: S.me.name || 'あなた', me: true, snap: (() => { const s = C.buildSnap(S.me, { pay: true, streak: true, rec: true }, collect(), Date.now()); return s; })() };
    return [me].concat(S.friends.map(f => ({ fid: f.fid, name: f.name, me: false, snap: f.snap || {} })));
  }
  function rankHtml() {
    const rk = C.ranking(rows(), rkTab);
    const tabs = [['pay', '高額的中'], ['streak', '連続的中'], ['rec', '戦績']].map(([k, n]) => `<button type="button" data-fr="rk" data-k="${k}" aria-pressed="${rkTab === k}">${n}</button>`).join('');
    const val = e => {
      const s = e.snap;
      if (rkTab === 'pay') return `${nf(s.pay.yen)}円${s.pay.race ? `<small>${esc(s.pay.race)}</small>` : ''}`;
      if (rkTab === 'streak') return `${nf(s.streak)}連続`;
      const r = s.rec; return `${r.dec ? (r.hits / r.dec * 100).toFixed(1) : '0.0'}%<small>的中 ${nf(r.hits)}／結果 ${nf(r.dec)}・読み込み ${nf(r.reads)}${e.low ? '（10レース以下）' : ''}</small>`;
    };
    const list = rk.length ? `<ol class="frrk">${rk.map(e => `<li class="${e.me ? 'me' : ''}"><span class="n">${e.rank}</span><span class="nm">${esc(e.name)}${e.me ? '（あなた）' : ''}</span><span class="v">${val(e)}</span></li>`).join('')}</ol>`
      : '<p class="hint" style="margin:4px 0 0">まだ だれも いないよ</p>';
    const hint = rkTab === 'pay' ? '1レースの 払戻の 金額（円）で くらべるよ' : rkTab === 'streak' ? '結果が 出た 購入レースを 日付・R の 順に 並べて、続けて 当たった いちばん 長い 数' : '的中率（的中 ÷ 結果が 出た 購入レース）で くらべるよ。読み込んだ レースが 10レース 以下の 人は 最下位';
    return `<div class="frtabs" role="group" aria-label="ランキングの 種類">${tabs}</div><p class="small muted" style="margin:0 0 6px">${hint}・フレンドが 見せて いる 人 だけ</p>${list}`;
  }
  function detHtml(f) {
    const s = f.snap || {}, no = '<span class="no">見せて いないよ</span>';
    const quest = s.quest ? `${+s.quest.m.slice(5)}月 討伐 ${s.quest.clr}／12${s.quest.clr >= 12 ? '（全エリア 討伐！）' : `（レベル${s.quest.clr + 1}に 挑戦中）`}` : no;
    const rec = s.rec ? `読み込み ${nf(s.rec.reads)}・的中 ${nf(s.rec.hits)}（的中率 ${s.rec.dec ? (s.rec.hits / s.rec.dec * 100).toFixed(1) : '0.0'}%）` : no;
    let h = '<div class="frdet"><dl class="frdl">'
      + `<dt>高額的中</dt><dd>${s.pay ? `${nf(s.pay.yen)}円${s.pay.race ? `（${esc(s.pay.race)}）` : ''}` : no}</dd>`
      + `<dt>連続的中</dt><dd>${s.streak != null ? `${nf(s.streak)}連続（最高記録）` : no}</dd>`
      + `<dt>戦績</dt><dd>${rec}</dd>`
      + `<dt>決戦調査</dt><dd>${quest}</dd>`
      + `<dt>牧場の名前</dt><dd>${s.farm ? esc(s.farm) : no}</dd>`
      + `<dt>馬の名前</dt><dd>${s.horse ? esc(s.horse) : no}</dd>`
      + `<dt>推し馬</dt><dd>${s.oshi ? (s.oshi.length ? s.oshi.map(n => `<span class="frchip">${esc(n)}</span>`).join('') : 'まだ いないよ') : no}</dd>`
      + `<dt>思い出フィギュア</dt><dd>${s.fig ? (s.fig.length ? `${s.fig.length}体` : 'まだ ないよ') : no}</dd></dl>`;
    if (s.fig && s.fig.length) h += s.fig.map((g, i) => `<div class="frfg"><img src="fg${g.n}_t.webp" alt=""><span><b>${esc(g.info.race || '')}</b>${esc(g.info.date || '')}${g.info.money ? `<br>${esc(g.info.money)}` : ''}</span><button class="btn" type="button" data-fr="fig" data-fid="${esc(f.fid)}" data-i="${i}">3Dで見る</button></div>`).join('');
    h += `<p class="small muted" style="margin:10px 0 6px">${f.up ? `${when(f.up)} に 更新` : 'まだ 近況を 受けとって いないよ'}・フレンドに なった 日 ${f.at ? when(f.at).split(' ')[0] : ''}</p>`
      + `<div class="frbtns"><button class="btn" type="button" data-fr="del" data-fid="${esc(f.fid)}">フレンドを外す</button></div>${NET ? NET.detHtml(f) : ''}</div>`;
    return h;
  }
  function paintOv() {
    if (!ov) return;
    const b = $('#frBody', ov); if (!b) return;
    const keep = b.scrollTop, nm = $('#frName', ov), typing = nm && document.activeElement === nm ? nm.value : null, cdFocus = !!($('#frCode', ov) && document.activeElement === $('#frCode', ov));
    $('.msn', ov).textContent = `フレンド ${S.friends.length}人`;
    const nearN = nearList().length, sweeping = P.sweepTo > Date.now() && P.sweepWhy === 'btn';
    let h = '';
    if (P.look) {
      const names = [...P.peers.entries()].filter(([, p]) => p.info && p.info.k === 'fl').map(([id, p]) => ({ id, n: C.clean(p.info.n, C.NAME_MAX) })).filter(x => x.n);
      h += `<div class="card setsec" id="frAdd"><h2>フレンドを追加</h2><p class="hint" style="margin:0">相手も「フレンド」の 画面で「フレンドを追加」を 押してね。近くに いる 人の 名前が 出るよ（あなたの 名前は「${esc(S.me.name)}」で 出て いるよ）。</p>`
        + `<div class="frlook">${names.length ? names.map(x => `<button class="btn" type="button" data-fr="req" data-id="${esc(x.id)}"${P.conn ? ' disabled' : ''}>${ICON} ${esc(x.n)}さんに 申しこむ</button>`).join('') : '<p class="small muted" style="margin:0">近くの 人を さがして いるよ…</p>'}</div>`
        + `<p class="frmsg">${esc(P.addMsg)}</p><div class="frbtns"><button class="btn" type="button" data-fr="addoff">追加を おわる</button></div></div>`;
    }
    h += '<div class="card setsec"><h2>あなた</h2>'
      + `<div class="frme"><input id="frName" type="text" maxlength="24" autocomplete="off" placeholder="名前（12文字まで）" value="${esc(typing != null ? typing : P.nameDraft != null ? P.nameDraft : S.me.name)}"><button class="btn frsave" type="button" data-fr="name">保存</button></div>`
      + `<p class="frnmh" id="frNameHint" aria-live="polite">フレンドに 見せる 名前だよ（本名は 入れないでね）。</p>`
      + `<div class="frbtns"><button class="btn primary" type="button" data-fr="add"${P.look ? ' disabled' : ''}>フレンドを追加</button><button class="btn primary" type="button" data-fr="sweep"${!S.friends.length || sweeping ? ' disabled' : ''}>近くのフレンドの近況を更新する</button></div>`
      + `<p class="frmsg" id="frSweepMsg">${esc(sweeping || P.sweepMsg ? P.sweepMsg : nearN ? `近くに フレンドが ${nearN}人 いるよ` : '')}</p></div>`;
    if (NET) h += NET.cardHtml();      // 第4.262版：ネットの フレンド
    h += `<div class="card setsec"><h2>近くのフレンドの近況更新のお知らせ</h2><div class="seg frseg" style="max-width:240px"><button type="button" data-fr="near" data-v="1" aria-pressed="${S.near}">オン</button><button type="button" data-fr="near" data-v="0" aria-pressed="${!S.near}">オフ</button></div>`
      + '<p class="small muted" style="margin:8px 0 0">オンの とき、アプリを 開いて いる 間 だけ 近くの フレンドを さがすよ。見つけたら 上の「フレンド」の 下に お知らせが 出るよ（押すと 近況を 交換）。フレンドから 更新が 来ても、アプリを 開いて いる 間は お知らせを 出さないよ。設定タブの「フレンド」と 同じ スイッチだよ。</p></div>';
    h += `<div class="card setsec"><h2>フレンド内ランキング</h2>${rankHtml()}</div>`;
    h += `<div class="card setsec"><h2>フレンド <small>${S.friends.length}／${C.MAX}人</small></h2>`;
    if (!S.friends.length) h += '<p class="hint" style="margin:0">まだ フレンドが いないよ。会った ときに 2人で「フレンドを追加」を 押してね。</p>';
    else h += S.friends.map(f => {
      const on = openFid === f.fid, nz = P.near.has(f.fid);
      return `<button type="button" class="frrow" data-fr="open" data-fid="${esc(f.fid)}" aria-expanded="${on}"><b>${esc(f.name)}</b>${nz ? '<span class="nz">近く</span>' : ''}${f.u ? '<span class="nt">ネット</span>' : ''}<small>${f.up ? `${when(f.up)} 更新` : 'まだ 更新して いない'}</small><i>${on ? '▲' : '▼'}</i></button>${on ? detHtml(f) : ''}`;
    }).join('');
    h += '</div>';
    h += `<div class="card setsec"><h2>フレンドに見せる項目 <small>はじめは ぜんぶ オフ</small></h2><div class="frsws">${C.SHOW.map(k => `<button type="button" class="frsw" data-fr="show" data-k="${k}" aria-pressed="${!!S.show[k]}"><span>${LABEL[k]}</span><i aria-hidden="true"></i></button>`).join('')}</div>`
      + '<p class="small muted" style="margin:8px 0 0">オンに した 項目 だけ フレンドに 送るよ。オフに した 項目は、次に 更新した ときに 相手の 画面からも 消えるよ。</p></div>';
    h += '<div class="card setsec"><h2>知っておいてね</h2><ul class="frnote">'
      + '<li>近くの フレンドとの 交換は、iPhone どうしで 直接（サーバーを 通さずに）だよ。開発者には 届かないよ。</li>'
      + '<li>近くに いるのが わかるのは、2人とも アプリを 開いて いる とき だけだよ（iPhone の 決まり）。</li>'
      + (NET && NET.N.avail ? '<li>離れて いる フレンドとは「ネットのフレンド」で つながると 更新できるよ。ネットの フレンドは、名前・見せる 項目の 近況・フレンドの つながりを サーバー（Google の Firebase・日本）に 保存するよ。開発者は 通報の 確かめ など 運営に 必要な とき だけ 見るよ。</li>'
        : '<li>離れて いる フレンドとは 更新できないよ（最後に 更新した ときの まま）。</li>')
      + '<li>一度 見せた 情報は、相手の iPhone に 残るよ。</li>'
      + '<li>的中・払戻は 自分で 入れる 数字だよ。ランキングに ごほうびは ないよ（楽しむ だけ）。</li>'
      + '<li>カードバトルの 部屋で フレンドと 対戦した 後も、近況を 交換するよ（対戦中は 交換しないよ）。</li></ul></div>';
    b.innerHTML = h; b.scrollTop = keep;
    nameUi(false);      // 第4.266版：名前の ボタン・一言（保存ずみ か まだ か）
    if (typing != null) { const n2 = $('#frName', ov); if (n2) { n2.focus({ preventScroll: true }); try { n2.setSelectionRange(n2.value.length, n2.value.length); } catch (e) { /* なし */ } } }
    if (cdFocus) { const c2 = $('#frCode', ov); if (c2) { c2.focus({ preventScroll: true }); try { c2.setSelectionRange(c2.value.length, c2.value.length); } catch (e) { /* なし */ } } }
    paintAsk();
  }
  function paintAsk() {
    if (!ov) return;
    const a = $('#frAsk', ov); if (!a) return;
    if (!P.ask) { if (!a.hidden) { a.hidden = true; a.innerHTML = ''; } return; }
    a.innerHTML = `<div class="frbox" role="alertdialog" aria-label="フレンド申請"><p><b>${esc(P.ask.name)}さん</b>から フレンドの 申しこみが 来たよ</p><p class="small muted">フレンドに なると、見せる 項目を オンに した ものが おたがいに 届くよ。</p>`
      + '<div class="frbtns"><button class="btn primary" type="button" data-fr="askok">フレンドになる</button><button class="btn" type="button" data-fr="askno">やめる</button></div></div>';
    a.hidden = false;
    try { $('[data-fr=askok]', a).focus({ preventScroll: true }); } catch (e) { /* なし */ }
  }
  const paintLook = () => { if (ov && P.look) paintOv(); };
  function paintAll() { paintNear(); if (ov) paintOv(); paintSet(); }
  function saveName() {
    const i = $('#frName', ov); if (!i) return;
    const n = C.clean(i.value, C.NAME_MAX);
    if (!n) { note('名前を 入れてね（12文字まで）'); return; }
    S.me.name = n; P.nameDraft = null; P.nameAt = Date.now(); save(); i.blur(); note('✓ 名前を 保存したよ'); radio(); paintOv(); nameUi(true); if (NET) NET.changed();
    clearTimeout(P.nameT); P.nameT = setTimeout(() => nameUi(false), NAME_FX_MS + 50);
  }
  // 第4.266版（まさちゃん 2026/12/06 01:59「自分の名前の保存ができているのか分かりにくいから、分かりやすく演出出して！」）：
  //   保存した → ボタンが 緑の「保存したよ ✓」（ぽんと はねる）・名前の 枠が 緑に 光る・下に「「名前」で 保存したよ！…」・画面の 中に「✓ 名前を 保存したよ」（2.6秒）→「保存ずみ ✓」。
  //   保存した 名前と ちがう 字を 入れて いる 間は「保存」（目立つ 色）と「まだ 保存して いないよ」。書きかけは 画面を 書き直しても 消さない（P.nameDraft）
  const NAME_FX_MS = 2600;
  function nameUi(fx) {
    if (!ov) return;
    const i = $('#frName', ov), b = $('[data-fr=name]', ov), h = $('#frNameHint', ov); if (!i || !b || !h) return;
    const v = C.clean(i.value, C.NAME_MAX), same = !!v && v === S.me.name, just = same && P.nameAt && Date.now() - P.nameAt < NAME_FX_MS;
    const k = just ? 'ok' : same ? 'done' : 'todo', draft = !same && !!v;
    b.textContent = k === 'ok' ? '保存したよ ✓' : k === 'done' ? '保存ずみ ✓' : '保存';
    b.className = 'btn frsave ' + (k === 'todo' ? 'primary' : k) + (fx ? ' pop' : '');
    b.setAttribute('aria-label', k === 'todo' ? '名前を 保存する' : `名前「${S.me.name}」は 保存ずみ`);
    i.classList.toggle('ok', same);
    if (fx) { i.classList.remove('glow'); void i.offsetWidth; i.classList.add('glow'); }
    h.className = 'frnmh' + (k === 'ok' ? ' ok' : draft ? ' todo' : '');
    h.textContent = k === 'ok' ? `「${S.me.name}」で 保存したよ！ フレンドには この 名前で 見えるよ` : draft ? 'まだ 保存して いないよ（「保存」を 押してね）' : 'フレンドに 見せる 名前だよ（本名は 入れないでね）。';
  }
  function setNear(on) { S.near = !!on; save(); radio(); paintAll(); note(on ? '近くの フレンドの お知らせを オンに したよ' : '近くの フレンドの お知らせを オフに したよ（近くの フレンドを さがさないよ）'); }
  function onClick(e) {
    const n = e.target.closest('[data-fn]'); if (n) { if (!n.disabled && NET) NET.click(n); return; }      // 第4.262版：ネットの フレンド
    const t = e.target.closest('[data-fr]'); if (!t || t.disabled) return;
    const a = t.dataset.fr;
    if (a === 'close') return close();
    if (a === 'name') return saveName();
    if (a === 'add') {
      const nm = $('#frName', ov); if (nm && C.clean(nm.value, C.NAME_MAX) && C.clean(nm.value, C.NAME_MAX) !== S.me.name) saveName();
      if (!S.me.name) { note('先に フレンドに 見せる 名前を 入れてね'); if (nm) nm.focus(); return; }
      if (S.friends.length >= C.MAX) { note(`フレンドは ${C.MAX}人まで だよ`); return; }
      P.look = true; P.addMsg = ''; radio(); paintOv(); const b = $('#frBody', ov); if (b) b.scrollTop = 0; return;
    }
    if (a === 'addoff') { P.look = false; P.addMsg = ''; if (P.ask) { nat('answer', { id: P.ask.id, ok: false }); P.ask = null; } radio(); return paintOv(); }
    if (a === 'req') return callReg(t.dataset.id);
    if (a === 'askok') return askReply(true);
    if (a === 'askno') return askReply(false);
    if (a === 'sweep') return startSweep('btn', SWEEP_BTN);
    if (a === 'near') return setNear(t.dataset.v === '1');
    if (a === 'rk') { rkTab = t.dataset.k; return paintOv(); }
    if (a === 'open') { openFid = openFid === t.dataset.fid ? '' : t.dataset.fid; return paintOv(); }
    if (a === 'show') { const k = t.dataset.k; if (C.SHOW.indexOf(k) < 0) return; S.show[k] = !S.show[k]; save(); if (NET) NET.changed(); return paintOv(); }
    if (a === 'fig') {
      const f = friendOf(t.dataset.fid), g = f && f.snap && f.snap.fig && f.snap.fig[+t.dataset.i];
      if (g && window.TengelFig && window.TengelFig.view) window.TengelFig.view({ n: g.n, info: g.info, who: f.name });
      return;
    }
    if (a === 'del') {
      const f = friendOf(t.dataset.fid); if (!f) return;
      if (t.dataset.sure !== '1') { t.dataset.sure = '1'; t.textContent = `本当に ${f.name}さんを 外す？（もう一度 押すと 外すよ）`; return; }
      const drop = () => { S.friends = S.friends.filter(x => x.fid !== f.fid); P.near.delete(f.fid); openFid = ''; save(); radio(); paintAll(); note(`${f.name}さんを フレンドから 外したよ`); };
      if (f.u && NET) { t.disabled = true; NET.unfriend(f).then(ok => { if (ok) drop(); else paintAll(); }); return; }      // 第4.262版：ネットの つながりも 2人分 消す
      drop();
    }
  }

  // ---------- 設定タブの カード（お知らせの オン／オフ：フレンドの 画面と 同じ スイッチ）----------
  function setCard() {
    const set = $('#v-set'); if (!set || $('#setFriend')) return !!$('#setFriend');
    css();
    const c = document.createElement('div'); c.className = 'card setsec'; c.id = 'setFriend'; c.style.marginBottom = 'var(--gap)';
    c.innerHTML = '<h2>フレンド</h2><p class="hint">近くに いる フレンドとは 直接（サーバーを 通さずに）、離れて いる フレンドとは「ネットのフレンド」で 近況を 交換するよ。フレンドの 追加・ランキング・見せる 項目は 上の 帯の「フレンド」から。</p>'
      + '<div class="f"><span class="lab">近くのフレンドの近況更新のお知らせ</span><div class="seg frseg" id="frNearSeg"><button type="button" data-v="1">オン</button><button type="button" data-v="0">オフ</button></div></div>'
      + '<p class="small muted" style="margin:8px 0 0">オンの とき、アプリを 開いて いる 間 だけ 近くの フレンドを さがすよ（フレンドが いる とき だけ）。</p>'
      + '<div class="row" style="margin-top:10px"><button class="btn" type="button" data-frs="open">フレンドを開く</button></div>';
    set.appendChild(c); placeSet();
    try { new MutationObserver(placeSet).observe(set, { childList: true }); } catch (e) { /* なし */ }      // 結果確認のお知らせ（#setNotify）などが あとから 入る
    c.addEventListener('click', e => {
      const b = e.target.closest('#frNearSeg button'); if (b) { setNear(b.dataset.v === '1'); return; }
      if (e.target.closest('[data-frs=open]')) open();
    });
    paintSet(); return true;
  }
  // 設定タブ：「結果確認のお知らせ」の すぐ 下（ない ときは ミッションの 下）
  function placeSet() {
    const c = $('#setFriend'), set = $('#v-set'); if (!c || !set) return;
    const after = $('#setNotify') || $('#setMission');
    if (after && after.parentNode === set && after.nextElementSibling !== c) after.insertAdjacentElement('afterend', c);
  }
  function paintSet() { $$('#frNearSeg button').forEach(x => x.setAttribute('aria-pressed', String((x.dataset.v === '1') === S.near))); }

  // ---------- はじめ ----------
  document.addEventListener('visibilitychange', () => { if (!vis() && P.conn) { nat('bye'); connEnd(P.conn, 'cut'); } radio(); paintNear(); if (vis() && NET) NET.light('vis'); });
  window.addEventListener('pagehide', () => { if (P.on) { P.on = false; P.key = null; nat('stop'); } });
  let tries = 0;
  function boot() {
    const a = mountPill(), b = setCard();
    if ((!a || !b) && ++tries < 40) { setTimeout(boot, 250); return; }
    radio();
    if (NET) NET.boot();      // 第4.262版：サーバーが 使えるか（アプリに つなぐ 先が 入って いるか）→ 始めて いれば 申請と 自分の 近況
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 0)); else setTimeout(boot, 0);
  // 第4.260版：テスト・ほかの 画面から
  window.TengelFriend = { open, close, sweep: () => startSweep('btn', SWEEP_BTN),
    _t: { get S() { return S; }, get P() { return P; }, reload: () => { S = load(); radio(); paintAll(); }, collect, mySnap, radio, slotNow, SWEEP_CB, T_CONN, net: NET } };
})();
