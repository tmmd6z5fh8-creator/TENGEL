// フレンド（第4.260版・App Store版 だけ）：上の 帯の「フレンド」の 札・フレンドの 画面・設定の カード・申請の テロップ・近くの iPhone との やりとり（フレンドを追加）
//   まさちゃん 2026/12/03 14:50「フレンド機能追加 フレンドに表示のオン、オフあり ①フレンド内ランキング・友達の高額的中・友達の連続的中数・戦績、何レース読み込んで、
//     何レース的中か (それぞれの順位、戦績は10レース以内は最下位扱い) ②決戦調査のレベル ③トレーニングセンター・農場の名前・馬の名前・推し馬
//     フレンド同士ならローカル通信を行うごとに更新されるようにできる？」「もし可能なら思い出フィギュアもフレンドが登録しているものは見れるようにしたい」
//   15:01「フレンドが近い時に、フレンドの近況を更新する、みたいなボタンが出てきて、タップすればその時だけローカル通信を行うような仕組みはできる？
//     ・近況のお知らせ・カードバトル この二つのローカル通信で、常に更新できたらベスト！」「ローカル通信の通知は、情報が更新されてもアプリを開いてる間は表示させないようにして！」
//     「ローカル通信のフレンドの近況のお知らせ、は設定からオンとオフが選べるようにして！」「フレンドの項目をタップすると、近くのフレンドの近況を更新する、の項目を作成して、
//     お互いに通信を行うと更新されるようにして！」・15:04「1.円 2.最高記録 3.的中率 4.オフから 5.みせる！」・15:06（上の 帯の 赤丸）「ここの赤丸のあたりにフレンドの項目配置して！」
//   15:08「フレンドの項目からも、フレンドの近況更新の通知をオンかオフか選べるようにして！」
//   ・つなぎ役は アプリの Friend.swift（MultipeerConnectivity：近くの iPhone と 直接・サーバーなし・暗号化）。ここは 何を 知らせ、だれと つなぎ、何を 送るかを 決める
//   ・形と 計算（申しこみ・近況の たしかめ・ランキング）は friend_core.js（FriendCore）
//   ・保存：localStorage 'tengel.friend'（{ v, me:{ fid, bk, name }, show:{…}, friends:[{ fid, bk, pk, name, at, up, snap }], net }）。この 端末の 中 だけ
//   ・やりとり：
//     追加（look）：2人とも フレンドの 画面の「フレンドを追加」→ まわりに 名前を 知らせる（k:'fl'）→ 名前を 押す → 申しこみ（req）→ 相手が「フレンドになる」→
//       つながったら 2人とも あいさつ（hi：番号・名前・合図の 鍵・2人の 鍵の 半分）と 近況（snap）→ 2人とも 受けとったら 切る
//       もう フレンドの 人と もう一度 追加すると 近況の 交換に なる（第4.267版：近くの 近況の 更新〈up・合図 fb〉は なくした）
//   第4.262版：ネットの フレンド（friend_net.js：サーバーを 通して 申請・許可・近況）。近くで 交換する 近況にも サーバーの 番号（u）を 入れる（2人とも 始めて いれば ネットでも つながる）
//   第4.267版（まさちゃん 2026/12/06 11:30「あともうサーバーあるなら、常に更新されるからフレンドの近況更新いらないよね？」→「近くの更新も全部なくす」）：
//     近くの 近況の 更新を ぜんぶ なくした（近くの フレンドに だけ わかる 合図・更新の 申しこみ・上の 帯の 近況の テロップ・フレンドの 画面の 近くの 更新の ボタン・
//     近くの お知らせの スイッチ〈フレンドの 画面・設定タブ〉・カードバトルの 部屋の あとの 交換）。近くの iPhone と やりとり するのは「フレンドを追加」の 間 だけ。
//     ネットの フレンドの 近況は サーバーで 自動で 更新（アプリを 開いた とき・フレンドの 画面を 開いて いる 間は 1分ごと）。テロップは ネットの 申請 だけ
(function () {
  'use strict';
  if (!window.__NATIVE || !window.FriendCore) return;
  const C = window.FriendCore;
  const SK = 'tengel.friend';
  const LABEL = { pay: '高額的中（払戻の金額）', streak: '連続的中（最高記録）', rec: '戦績（読み込み・的中・的中率）', quest: '決戦調査のレベル', farm: '牧場の名前', horse: '馬の名前', oshi: '推し馬', fig: '思い出フィギュア（ボードの購入・回収の金額も）' };
  const T_CONN = 20000, T_REG = 32000;
  const NET_TICK = 65000;          // 第4.267版：フレンドの 画面を 開いて いる 間、ネットの フレンドを 更新する 間かく（friend_net.js の 1分の 間かくより 少し 長く）
  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.2c2.6-.3 4.6 1.2 5.1 4.3"/></svg>';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = n => Math.round(+n || 0).toLocaleString('ja-JP');
  // 第4.266版：フレンドの 画面が 開いて いる ときは、画面の 中（.frtoast）に 出す（前は アプリの 下の 知らせ〈#toast〉に 出して、フレンドの 画面の 後ろに かくれて 見えなかった）
  const note = m => { try { const fo = document.getElementById('frOv'), ft = fo && fo.querySelector('.frtoast'); if (ft) { ft.textContent = m; ft.hidden = false; ft.style.animation = 'none'; void ft.offsetWidth; ft.style.animation = ''; clearTimeout(ft._tm); ft._tm = setTimeout(() => { ft.hidden = true; }, 2600); return; }
    if (typeof toast === 'function') { toast(m); return; } const t = document.getElementById('toast'); if (t) { t.textContent = m; t.hidden = false; clearTimeout(t._tc); t._tc = setTimeout(() => { t.hidden = true; }, 4200); } } catch (e) { /* なし */ } };
  const vis = () => document.visibilityState !== 'hidden';
  const short = (s, n) => { const a = Array.from(String(s || '')); return a.length > n ? a.slice(0, n).join('') + '…' : a.join(''); };
  const when = t => { if (!t) return ''; const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };

  // ---------- 保存 ----------
  let ngOld = false;      // 第4.271版：前に 保存した 自分の 名前に 禁止ワード（normStore が 消した）→ 名前の 下で 知らせる
  let S = load();
  function load() {
    let raw = null; try { raw = JSON.parse(localStorage.getItem(SK) || 'null'); } catch (e) { raw = null; }
    const s = C.normStore(raw);
    if (raw && raw.me && C.clean(raw.me.name, C.NAME_MAX) && !s.me.name) { ngOld = true; saveNow(s); }
    if (!raw) saveNow(s); return s;
  }
  function saveNow(s) { try { localStorage.setItem(SK, JSON.stringify(s || S)); } catch (e) { /* なし */ } }
  const save = () => saveNow(S);
  // 第4.318版：フレンドの決まり（App Store の 審査 1.2：ユーザーが 作る 中身〈名前・近況〉には「ひどい 中身・ひどい 人は 一切 許さない」決まりへの 同意が いる）。
  //   名前を はじめて 保存する とき・近くの人とフレンドになる とき・前から 名前が ある 人が フレンドの 画面を 開いた とき に 窓を 出す。
  //   同意（S.rules ＝ RULES_V）する までは 名前を 保存しない・近くの 人と やりとり しない・ネットの フレンドを 始めない・近況を 送らない（friend_net.js）。
  //   決まりを かえた ときは RULES_V を 上げる（前に 同意した 人にも もう一度 出る）
  const RULES_V = 1;
  function rulesOk() { return (S.rules | 0) >= RULES_V; }
  const RULES = ['人がいやな気持ちになる名前や近況（わる口・いやがらせ・性的なことば・差別・なりすまし など）は使えません。',
    'このような名前や使い方は、一切ゆるしません。',
    'いやな人はブロック・通報できます。通報は開発者が24時間以内に確かめて、名前などを消し、決まりを守らない人は使えなくします。',
    '本名・住所・電話番号などは入れないでね。'];
  const friendOf = fid => S.friends.find(f => f.fid === fid) || null;

  // ---------- 自分の 近況（アプリの 中の 記録から 集める）----------
  function raceLabel(b) { const m = String(b.date || '').split('-'); return C.clean(`${m.length === 3 ? `${+m[1]}/${+m[2]} ` : ''}${b.venue || ''}${b.r != null ? b.r + 'R' : ''}${b.rname ? ' ' + b.rname : ''}`, 40); }
  let colAt = 0, colV = null;
  function collect() {
    if (colV && Date.now() - colAt < 1500) return colV;      // 画面を 書き直す たびに 記録を ぜんぶ 数えない
    const out = {};
    try {
      // 第4.271版（まさちゃん 2026/12/06 23:15「公開にしているところが、見せていないになっていたり、読み込みも的中もあるのに、フレンドには0と表示されている！」）：
      //   前は ここで betList()・betStatus()・payoutOf() を 呼んで いたが、それは src.html の 中（(() => { … })() の 中）に ある ので この script からは 見えず、
      //   いつも 0件（読み込み 0・的中 0・連続 0・高額的中 なし＝相手の 画面で「見せていないよ」）だった → src.html が 出す window.TengelBets から 読む。記録を 読み終わる 前は 数えない
      const TB = window.TengelBets;
      if (TB && TB.ready()) {
        const rows = TB.rows().map(b => ({ date: b.date, r: b.r, s: b.s, pay: b.pay, race: raceLabel(b) }));
        const st = C.stats(rows); out.rec = { reads: st.reads, hits: st.hits, dec: st.dec }; out.streak = st.streak; out.pay = st.pay;
      }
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
    ready: () => { const TB = window.TengelBets; return !TB || TB.ready(); },      // 第4.271版：記録を 読み終わる 前の 近況（0件）を 送らない
    canAdd: n => S.friends.length + (n || 0) <= C.MAX, vis: () => !!ov,      // 第4.272版：vis＝フレンドの 画面を 開いて いる（ネットの フレンドを 自分から 始める）
    removeLocal: fid => { S.friends = S.friends.filter(x => x.fid !== fid); if (openFid === fid) openFid = ''; save(); },
    rulesOk: () => rulesOk(), askRules: next => { if (ov) showRule(next); else open(); }      // 第4.318版：フレンドの決まり（同意する までは 始めない・送らない）
  }) : null;

  // ---------- アプリ（Friend.swift）----------
  const nat = (op, p) => { const N = window.TengelNative; if (!N || typeof N.call !== 'function') return Promise.resolve({ ok: false, why: 'none' }); return Promise.resolve(N.call('friend', Object.assign({ op }, p || {}))).catch(() => ({ ok: false, why: 'call' })); };
  const P = { on: false, key: null, peers: new Map(), look: false, conn: null, ask: null, addMsg: '', late: 0, netT: 0, delSure: '', rule: null };      // 第4.318版：rule＝フレンドの決まりの 窓（{ next }・null＝閉じて いる）
  // 知らせる 中身を 決める（見える 間 だけ）：「フレンドを追加」の 間＝名前（fl）／ほか＝止める
  //   第4.267版：近くの フレンドに だけ わかる 合図（fb）は なくした（近況の 更新は ネットの フレンドで 自動）。カードバトルの 部屋の 間も 何も しない
  //   第4.323版（弱点を 直す）：「追加をおわる」「閉じる」を 押した とき、つながって 近況を 交換して いる 途中なら すぐには 止めない（自分に 届いた すぐ あとに 押すと、相手へ 向かって いる 自分の 近況が 切れて、
  //     相手だけ「フレンドになれなかったよ」に なる ことが あった）→ 交換が おわる（connEnd）まで 待って から 止める。長くても T_LATE。その 間は 新しい 人は 受けない（P.look が false）
  const T_LATE = 3000;
  function radio(now) {
    const info = vis() && P.look && S.me.name ? { k: 'fl', n: S.me.name, v: '1' } : null;
    if (!info && now !== true && P.on && vis() && P.conn && P.conn.connected) { if (!P.late) P.late = setTimeout(() => { P.late = 0; radio(true); }, T_LATE); return; }
    clearTimeout(P.late); P.late = 0;
    if (!info) {
      if (P.on) { P.on = false; P.key = null; P.peers.clear(); nat('stop'); paintLook(); }
      return;
    }
    const key = JSON.stringify(info);
    if (!P.on || P.key !== key) { P.on = true; P.key = key; nat('start', { info }); }
  }
  document.addEventListener('tengel:native', e => { const d = e.detail || {}; if (d.name === 'friend') onNative(d.payload || {}); });
  function onNative(p) {
    if (p.ev === 'peer') onPeer(String(p.id || ''), p.info);
    else if (p.ev === 'lost') onLost(String(p.id || ''));
    else if (p.ev === 'invite') onInvite(String(p.id || ''), String(p.ctx || ''));
    else if (p.ev === 'state') onState(String(p.state || ''), String(p.id || ''));
    else if (p.ev === 'data') onData(String(p.data || ''));
    else if (p.ev === 'error') { P.on = false; P.key = null; setTimeout(radio, 3000); }
  }
  function onPeer(id, info) {
    if (!id || !info || typeof info !== 'object' || info.k !== 'fl') return;      // 名前を 知らせて いる 人 だけ（前の 版の アプリの 合図〈fb〉は 見ない）
    P.peers.set(id, { info, at: Date.now() });
    paintLook();
  }
  function onLost(id) { if (P.peers.delete(id)) paintLook(); }
  // ---------- つながり ----------
  function connStart(c, ms) { P.conn = c; c.t0 = Date.now(); armConn(ms); paintAll(); }
  function armConn(ms) { const c = P.conn; if (!c) return; clearTimeout(c.timer); c.timer = setTimeout(() => { if (P.conn === c) { nat('bye'); connEnd(c, gotAll(c) ? 'ok' : 'timeout'); } }, ms); }
  const gotAll = c => !!(c.gotSnap && (c.kind !== 'reg' || c.hi));
  function connEnd(c, res) {
    if (P.conn !== c) return;
    clearTimeout(c.timer); clearTimeout(c.byeT); P.conn = null; c.res = res;
    // 第4.267版：もう フレンドの 人と もう一度「フレンドを追加」した（c.old）＝ 近況の 交換（近くで 近況を かえる ただ 1つの 道）
    if (c.kind === 'reg' && res === 'ok') { P.addMsg = c.old ? `${c.hi.name}さんと近況を交換したよ！` : `${c.hi.name}さんとフレンドになったよ！`; note(c.old ? `👥 ${c.hi.name}さんと近況を交換したよ！` : `👥 ${c.hi.name}さんとフレンドになったよ！`); }
    else if (c.kind === 'reg') P.addMsg = c.res === 'full' ? `フレンドは${C.MAX}人までだよ` : 'フレンドになれなかったよ（相手がやめた・つながらなかった）';
    paintAll(); if (P.late) radio();      // 第4.323版：交換が おわった → 待って いた「止める」
  }
  function sendMsg(o) { return nat('send', { data: JSON.stringify(o) }); }
  async function callReg(id) {
    const p = P.peers.get(id); if (!p || P.conn || !S.me.name) return;
    if (S.friends.length >= C.MAX) { P.addMsg = `フレンドは${C.MAX}人までだよ`; paintLook(); return; }
    const c = { kind: 'reg', role: 'out', id, name: C.safe(p.info.n, C.NAME_MAX), ph: C.rand(16) };
    P.addMsg = `${c.name}さんに申し込んでいるよ…（相手が「フレンドになる」を押すと登録）`;
    connStart(c, T_REG);
    const r = await nat('call', { id, ctx: JSON.stringify({ t: 'req', v: 1, n: S.me.name, f: S.me.fid }) });
    if (P.conn === c && !(r && r.ok)) connEnd(c, 'fail');
  }
  // 申しこみ：「フレンドを追加」の 間の req だけ 受ける（第4.267版：近況の 更新〈up〉は なくした → 前の 版の アプリから 来ても ことわる）
  function onInvite(id, ctx) {
    const q = C.parseCtx(ctx);
    if (!q || q.t !== 'req' || !P.look || P.conn || P.ask || !S.me.name || q.f === S.me.fid) { nat('answer', { id, ok: false }); return; }
    if (S.friends.length >= C.MAX && !friendOf(q.f)) { nat('answer', { id, ok: false }); P.addMsg = `${q.n}さんから申し込みが来たけど、フレンドは${C.MAX}人までだよ`; paintLook(); return; }
    P.ask = { id, name: q.n, fid: q.f, at: Date.now() };
    clearTimeout(P.askT); P.askT = setTimeout(() => { if (P.ask && P.ask.id === id) { P.ask = null; paintAsk(); } }, 23000);
    paintAsk();
  }
  function askReply(ok) {
    const a = P.ask; if (!a) return; P.ask = null; clearTimeout(P.askT); paintAsk();
    if (!ok || P.conn) { nat('answer', { id: a.id, ok: false }); if (!ok) { P.addMsg = `${a.name}さんの申し込みをやめたよ`; paintLook(); } return; }
    P.addMsg = `${a.name}さんとつないでいるよ…`;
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
      const pk = C.pairKey(c.ph, m.ph), old = friendOf(m.fid); c.old = !!old;
      if (old) Object.assign(old, { bk: m.bk, pk, name: m.name });
      else S.friends.push({ fid: m.fid, bk: m.bk, pk, name: m.name, at: Date.now(), up: 0, snap: null });
      save();
    } else if (m.t === 'snap') {
      const want = c.hi && c.hi.fid, f = want && friendOf(want);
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
      + '#frOv .frbtns{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}#frOv .frbtns .btn{flex:1 1 auto;white-space:normal}'      // 第4.267版：長い 字（「本当に ○○さんを 外す？…」）は 折り返す（前は 画面の 外へ はみ出した）
      + '#frOv .frmsg{margin:8px 0 0;font-size:13px;font-weight:700;color:var(--ink)}#frOv .frmsg:empty{display:none}'
      + '#frOv .frtabs{display:flex;gap:6px;margin:0 0 6px}#frOv .frtabs button{flex:1;font:inherit;font-size:13px;font-weight:700;padding:7px 4px;border-radius:999px;border:1px solid var(--line);background:var(--surface-2,transparent);color:inherit}'
      + '#frOv .frtabs button[aria-pressed=true]{background:var(--primary);border-color:var(--primary);color:var(--primary-ink,#fff)}'
      + '#frOv .frrk{list-style:none;margin:0;padding:0}#frOv .frrk li{display:flex;align-items:center;gap:8px;padding:8px 6px;border-top:1px solid var(--line)}#frOv .frrk li:first-child{border-top:0}'
      + '#frOv .frrk .n{flex:none;width:30px;font-weight:700;font-size:15px;text-align:center}#frOv .frrk .nm{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}'
      + '#frOv .frrk .v{flex:none;text-align:right;font-weight:700}#frOv .frrk .v small{display:block;font-size:11px;font-weight:400;color:var(--muted)}#frOv .frrk li.me{background:var(--ok-bg,rgba(95,211,154,.15));border-radius:8px}'
      + '#frOv .frrow{display:flex;align-items:center;gap:10px;width:100%;margin:0;padding:10px 4px;border:0;border-top:1px solid var(--line);background:none;color:inherit;font:inherit;text-align:left;-webkit-tap-highlight-color:transparent;cursor:pointer}'
      + '#frOv .frrow:first-of-type{border-top:0}#frOv .frrow b{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px}#frOv .frrow small{flex:none;font-size:11px;color:var(--muted)}#frOv .frrow i{flex:none;font-style:normal;color:var(--muted)}'
      + '#frOv .frdet{padding:4px 4px 12px}#frOv .frdl{display:grid;grid-template-columns:auto 1fr;gap:6px 10px;margin:0;font-size:13px}#frOv .frdl dt{color:var(--muted);white-space:nowrap}#frOv .frdl dd{margin:0;min-width:0;overflow-wrap:anywhere}'
      + '#frOv .frdl .no{color:var(--muted)}#frOv .frchip{display:inline-block;margin:0 4px 4px 0;padding:2px 8px;border-radius:999px;border:1px solid var(--line);font-size:12px}'
      + '#frOv .frfg{display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px dashed var(--line)}#frOv .frfg img{flex:none;width:40px;height:40px;object-fit:contain}#frOv .frfg span{flex:1 1 auto;min-width:0;font-size:12px}#frOv .frfg span b{display:block;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
      + '#frOv .frfg .btn{flex:none;padding:6px 10px;font-size:12px}'
      // 第4.272版：思い出フィギュアの ページ（押す 札・ページの ボタン）・あなたの 中の 見出し・その他・ブロックの 小さい 字の ボタン
      + '#frOv .frfgo{padding:0;border:0;background:none;color:var(--accent,#c81e1e);font:inherit;font-weight:700;text-decoration:underline;text-underline-offset:3px;cursor:pointer;-webkit-tap-highlight-color:transparent}'
      + '#frOv .frfgs{margin:4px 0 6px}#frOv .frfgh{display:flex;align-items:baseline;gap:8px;margin:6px 0 2px}#frOv .frfgh small{font-size:11px;color:var(--muted)}'
      + '#frOv .frpg{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:8px 0 0}#frOv .frpg button{min-width:36px;height:36px;padding:0 8px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink);font:inherit;font-weight:700}'
      + '#frOv .frpg button[aria-pressed=true]{background:var(--ink);color:var(--surface-solid,var(--surface));border-color:var(--ink)}#frOv .frpg button:disabled{opacity:.35}'
      + '#frOv .frlab{margin:0 0 4px;font-size:13px;font-weight:700;color:var(--muted)}#frOv #frMe .frnmh{margin-bottom:12px}#frOv .frcode b.wait{font-size:16px;letter-spacing:0;color:var(--muted)}'
      + '#frOv .frlink{display:inline-block;margin:6px 0 0;padding:2px 0;border:0;background:none;color:var(--muted);font:inherit;font-size:12px;text-decoration:underline;cursor:pointer}'
      + '#frOv #frMore .frmore small{display:block;margin-top:2px;font-size:11px;color:var(--muted)}#frOv #frMore .frmore{margin:0;width:100%;text-align:left}'
      + '#frOv .frsws{display:grid;gap:2px}#frOv .frsw{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;margin:0;padding:9px 2px;border:0;border-top:1px solid var(--line);background:none;color:inherit;font:inherit;font-size:14px;text-align:left;-webkit-tap-highlight-color:transparent;cursor:pointer}'
      + '#frOv .frsw:first-child{border-top:0}#frOv .frsw i{flex:none;position:relative;width:46px;height:26px;border-radius:13px;background:rgba(127,127,127,.35);transition:background .15s}'
      + '#frOv .frsw i::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.3);transition:transform .15s}'
      + '#frOv .frsw[aria-pressed=true] i{background:#34c759}#frOv .frsw[aria-pressed=true] i::after{transform:translateX(20px)}'
      + '#frOv .frlook{display:flex;flex-direction:column;gap:6px;margin-top:8px}#frOv .frlook .btn{justify-content:flex-start}'
      + '#frOv .frask{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.45)}#frOv .frask[hidden]{display:none}'
      + '#frOv .frbox{width:100%;max-width:340px;padding:18px 16px;border-radius:14px;background:var(--surface,#fff);color:var(--ink);box-shadow:0 8px 30px rgba(0,0,0,.35)}#frOv .frbox p{margin:0 0 6px;font-size:15px;line-height:1.5}'
      + '#frOv ul.frnote{margin:0;padding-left:18px;font-size:12px;line-height:1.6;color:var(--muted)}'
      // 第4.318版：フレンドの決まり（窓は 申しこみの 窓と 同じ 形・長い ときは 中で スクロール）
      + '#frOv .frrule{max-height:100%;overflow:auto;-webkit-overflow-scrolling:touch}#frOv .frrule ul{margin:6px 0 2px;padding-left:18px;font-size:13.5px;line-height:1.6}#frOv .frrule li{margin:0 0 6px}'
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
    pill.setAttribute('aria-label', 'フレンド（押すとフレンドの画面を開くよ）');
    pill.addEventListener('click', () => open());
    dp.insertAdjacentElement('afterend', pill);
    tel = document.createElement('button'); tel.type = 'button'; tel.id = 'frTel'; tel.hidden = true;
    tel.addEventListener('click', telTap);
    document.body.appendChild(tel);
    paintPill();
    return true;
  }
  // 札の 点・テロップ：ネットの フレンドの 申請が 届いて いる とき だけ（第4.262版。第4.267版：近くの フレンドの「近況を更新：」は なくした）
  function paintPill() {
    if (!pill) return;
    const dot = $('.frdot', pill), reqN = NET ? NET.reqN() : 0;
    if (dot) dot.hidden = !reqN;
    const txt = reqN && !ov ? `フレンド申請：${reqN}件` : '', show = !!txt && vis();      // 押すと フレンドの 画面
    if (tel) {
      if (tel.textContent !== txt) tel.textContent = txt;
      tel.setAttribute('aria-label', txt ? `フレンド申請が${reqN}件届いているよ（押すとフレンドの画面を開くよ）` : '');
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
  function telTap() { open(); }

  // ---------- フレンドの 画面 ----------
  let ov = null, rkTab = 'pay', openFid = '', prevFocus = null, figPg = null;      // 第4.272版：figPg＝{ fid, p }（フレンドの 思い出フィギュアの ページ）
  function open() {
    if (ov) return;
    css();
    ov = document.createElement('div'); ov.id = 'frOv'; ov.className = 'tgov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'フレンド');
    ov.innerHTML = `<div class="msh"><h2>${ICON}フレンド</h2><span class="msn"></span><button class="btn" type="button" data-fr="close">閉じる</button></div>`
      + '<div class="msb" id="frBody"></div><div class="frask" hidden id="frAsk"></div><div class="frask" hidden id="frRule"></div><div class="frtoast" role="status" aria-live="polite" hidden></div>';      // 第4.318版：frRule＝フレンドの決まり
    ov.addEventListener('click', onClick);
    ov.addEventListener('error', e => { if (e.target && e.target.tagName === 'IMG') e.target.style.visibility = 'hidden'; }, true);      // 絵が ない（CI など）：かくす
    ov.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target && e.target.id === 'frName') { e.preventDefault(); saveName(); }
      if (e.key === 'Enter' && e.target && e.target.id === 'frCode' && NET) { e.preventDefault(); NET.input(e.target.value); const b = $('[data-fn=send]', ov); if (b && !b.disabled) NET.click(b); }
    });
    ov.addEventListener('input', e => { if (e.target && e.target.id === 'frCode' && NET) NET.input(e.target.value); if (e.target && e.target.id === 'frName') { P.nameDraft = e.target.value; nameUi(false); } });
    prevFocus = document.activeElement;
    document.documentElement.classList.add('mson'); document.body.appendChild(ov);
    paintOv(); paintPill();
    if (NET) NET.opened();      // 第4.262版：ネットの フレンド（1分に 1回 まで）
    // 第4.267版（まさちゃん 2026/12/06 11:30「サーバーあるなら、常に更新されるから…」）：開いて いる 間も 自動で 更新（「ネットで近況を更新する」の ボタンは なくした）
    clearInterval(P.netT); P.netT = NET ? setInterval(() => { if (ov && vis()) NET.opened(); }, NET_TICK) : 0;
    try { $('[data-fr=close]', ov).focus({ preventScroll: true }); } catch (e) { /* なし */ }
    if (S.me.name && !rulesOk()) showRule('');      // 第4.318版：前から 名前が ある 人（この 版より 前に 保存した）は、開いた ときに 一度 フレンドの決まり
  }
  function close() {
    if (!ov) return;
    if (P.look) { P.look = false; P.addMsg = ''; if (P.ask) { nat('answer', { id: P.ask.id, ok: false }); P.ask = null; } radio(); }
    clearInterval(P.netT); P.netT = 0; P.delSure = ''; P.rule = null;
    ov.remove(); ov = null; P.nameDraft = null; figPg = null; P.more = false; clearTimeout(P.nameT); if (!$('.tgov')) document.documentElement.classList.remove('mson'); paintPill();
    const b = $('#frBtn'); if (b && b.focus) b.focus({ preventScroll: true }); else if (prevFocus && prevFocus.focus) prevFocus.focus({ preventScroll: true });
    prevFocus = null;
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov) { if (P.rule) ruleAnswer(false); else if (P.ask) askReply(false); else close(); } });      // 第4.318版：決まりの 窓は「やめる」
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
    const list = rk.length ? `<ol class="frrk">${rk.map(e => `<li class="${e.me ? 'me' : ''}"><span class="n">${e.rank}</span><span class="nm">${esc(e.name)}${e.me && S.me.name ? '（あなた）' : ''}</span><span class="v">${val(e)}</span></li>`).join('')}</ol>`
      : '<p class="hint" style="margin:4px 0 0">まだだれもいないよ</p>';
    const hint = rkTab === 'pay' ? '1レースの払戻の金額（円）で比べるよ' : rkTab === 'streak' ? '結果が出た購入レースを日付・Rの順に並べて、続けて当たった一番長い数' : '的中率（的中 ÷ 結果が出た購入レース）で比べるよ。読み込んだレースが10レース以下の人は最下位';
    return `<div class="frtabs" role="group" aria-label="ランキングの種類">${tabs}</div><p class="small muted" style="margin:0 0 6px">${hint}・フレンドが見せている人だけ</p>${list}`;
  }
  const FIG_PER = 10;      // 第4.272版：1ページの 思い出フィギュア
  function detHtml(f) {
    // 第4.271版：見せて いる 項目（近況の sh）で 中身が まだ ない もの は「まだないよ」（前は「見せていないよ」に なって いた：高額的中が まだ ない 人 など）。sh の ない 前の 近況は 前と 同じ
    const s = f.snap || {}, sh = k => !!(s.sh && s.sh.indexOf(k) >= 0), no = (k, yet) => `<span class="no">${sh(k) ? (yet || 'まだないよ') : '見せていないよ'}</span>`;
    const quest = s.quest ? `${+s.quest.m.slice(5)}月討伐 ${s.quest.clr}／12${s.quest.clr >= 12 ? '（全エリア討伐！）' : `（レベル${s.quest.clr + 1}に挑戦中）`}` : no('quest', 'まだ挑戦していないよ');
    const rec = s.rec ? `読み込み ${nf(s.rec.reads)}・的中 ${nf(s.rec.hits)}（的中率 ${s.rec.dec ? (s.rec.hits / s.rec.dec * 100).toFixed(1) : '0.0'}%）` : no('rec');
    let h = '<div class="frdet"><dl class="frdl">'
      + `<dt>高額的中</dt><dd>${s.pay ? `${nf(s.pay.yen)}円${s.pay.race ? `（${esc(s.pay.race)}）` : ''}` : no('pay', 'まだ的中がないよ')}</dd>`
      + `<dt>連続的中</dt><dd>${s.streak != null ? `${nf(s.streak)}連続（最高記録）` : no('streak')}</dd>`
      + `<dt>戦績</dt><dd>${rec}</dd>`
      + `<dt>決戦調査</dt><dd>${quest}</dd>`
      + `<dt>牧場の名前</dt><dd>${s.farm ? esc(s.farm) : no('farm')}</dd>`
      + `<dt>馬の名前</dt><dd>${s.horse ? esc(s.horse) : no('horse')}</dd>`
      + `<dt>推し馬</dt><dd>${s.oshi ? (s.oshi.length ? s.oshi.map(n => `<span class="frchip">${esc(n)}</span>`).join('') : 'まだいないよ') : no('oshi', 'まだいないよ')}</dd>`
      + `<dt>思い出フィギュア</dt><dd>${s.fig ? (s.fig.length ? `<button type="button" class="frfgo" data-fr="figs" data-fid="${esc(f.fid)}" aria-expanded="${!!(figPg && figPg.fid === f.fid)}">${s.fig.length}体${figPg && figPg.fid === f.fid ? '（閉じる ▲）' : '（見る ▶）'}</button>` : 'まだないよ') : no('fig')}</dd></dl>`;
    // 第4.272版（まさちゃん 2026/12/07 01:42「思い出フィギュアって項目をタップしたらページで分けて、1ページ最大10個まで表示するようにして！」）：
    //   前は ぜんぶ 並べて いた → 押すと ページ（1ページ 10体・30体なら 3ページ）。ページの ボタン（数字・前・次）
    if (s.fig && s.fig.length && figPg && figPg.fid === f.fid) {
      const n = s.fig.length, pages = Math.ceil(n / FIG_PER), p = Math.min(Math.max(0, figPg.p | 0), pages - 1), a = p * FIG_PER, b = Math.min(n, a + FIG_PER);
      h += `<div class="frfgs" id="frFigs" role="region" aria-label="${esc(f.name)}さんの思い出フィギュア"><p class="frfgh"><b>思い出フィギュア</b><small>${a + 1}〜${b}体目／${n}体</small></p>`
        + s.fig.slice(a, b).map((g, k) => `<div class="frfg"><img src="fg${g.n}_t.webp" alt=""><span><b>${esc(g.info.race || '')}</b>${esc(g.info.date || '')}${g.info.money ? `<br>${esc(g.info.money)}` : ''}</span><button class="btn" type="button" data-fr="fig" data-fid="${esc(f.fid)}" data-i="${a + k}">3Dで見る</button></div>`).join('')
        + (pages > 1 ? `<div class="frpg" role="group" aria-label="ページ"><button type="button" data-fr="figp" data-p="${p - 1}"${p > 0 ? '' : ' disabled'} aria-label="前のページ">‹</button>${Array.from({ length: pages }, (_, i) => `<button type="button" data-fr="figp" data-p="${i}" aria-pressed="${i === p}" aria-label="${i + 1}ページ目">${i + 1}</button>`).join('')}<button type="button" data-fr="figp" data-p="${p + 1}"${p < pages - 1 ? '' : ' disabled'} aria-label="次のページ">›</button></div>` : '')
        + '</div>';
    }
    h += `<p class="small muted" style="margin:10px 0 6px">${f.up ? `${when(f.up)}に更新` : 'まだ近況を受けとっていないよ'}・フレンドになった日 ${f.at ? when(f.at).split(' ')[0] : ''}</p>`
      + (f.u ? '' : `<p class="small muted" style="margin:0 0 6px">${NET && NET.N.avail ? 'ネットでつながっていないので、近況は近くで交換したときのままだよ。2人とも「ネットのフレンド」を始めてから、フレンドコードで申請するか近くでもう一度「フレンドを追加」すると、ネットでもつながって自動で更新されるよ。' : '近況は近くで交換したときのままだよ（近くでもう一度「フレンドを追加」すると交換するよ）。'}</p>`)      // 第4.267版
      + `<div class="frbtns"><button class="btn" type="button" data-fr="del" data-fid="${esc(f.fid)}">${P.delSure === f.fid ? `本当に${esc(f.name)}さんを外す？（もう一度押すと外すよ）` : 'フレンドを外す'}</button></div>${NET ? NET.detHtml(f) : ''}</div>`;      // 第4.267版：確かめ中は P.delSure（1分ごとの 自動の 更新で 画面を 書き直しても 消えない）
    return h;
  }
  function paintOv() {
    if (!ov) return;
    const b = $('#frBody', ov); if (!b) return;
    const keep = b.scrollTop, nm = $('#frName', ov), typing = nm && document.activeElement === nm ? nm.value : null, cdFocus = !!($('#frCode', ov) && document.activeElement === $('#frCode', ov));
    $('.msn', ov).textContent = `フレンド ${S.friends.length}人`;
    let h = '';
    if (P.look) {
      const names = [...P.peers.entries()].filter(([, p]) => p.info && p.info.k === 'fl').map(([id, p]) => ({ id, n: C.safe(p.info.n, C.NAME_MAX) })).filter(x => x.n);
      // 第4.272版：ネットの フレンドが 使える ときは「その他」の「近くの人とフレンドになる」から（見出しと 案内も その 名前）
      const nearNet = !!(NET && NET.N.avail !== false);
      h += `<div class="card setsec" id="frAdd"><h2>${nearNet ? '近くの人とフレンドになる' : 'フレンドを追加'}</h2><p class="hint" style="margin:0">${nearNet ? '相手も「フレンド」の画面の「その他」で「近くの人とフレンドになる」を押してね。' : '相手も「フレンド」の画面で「フレンドを追加」を押してね。'}近くにいる人の名前が出るよ（あなたの名前は「${esc(S.me.name)}」で出ているよ）。</p>`
        + `<div class="frlook">${names.length ? names.map(x => `<button class="btn" type="button" data-fr="req" data-id="${esc(x.id)}"${P.conn ? ' disabled' : ''}>${ICON} ${esc(x.n)}さんに申し込む</button>`).join('') : '<p class="small muted" style="margin:0">近くの人を探しているよ…</p>'}</div>`
        + `<p class="frmsg">${esc(P.addMsg)}</p><div class="frbtns"><button class="btn" type="button" data-fr="addoff">追加を終わる</button></div></div>`;
    }
    // 第4.272版（まさちゃん 2026/12/07 01:42「やることは名前を決めること、友達の申請を受けるか、コードで検索して申請する、申請きたら受けるか拒否するか、くらい簡単にして！」）：
    //   上から「あなた」（名前・あなたの フレンドコード・友達の コードで 探す）→ フレンド申請（ある ときだけ）→ フレンド → ランキング → 見せる 項目 → その他（近くの 人と・コードを かえる・ブロック・やめる）
    //   サーバーが 使えない（NET.N.avail が false）ときは 前と 同じ「フレンドを追加」（近く）を「あなた」に
    const netOk = !!(NET && NET.N.avail !== false);
    h += '<div class="card setsec" id="frMe"><h2>あなた</h2>'
      + `<p class="frlab">あなたの名前</p><div class="frme"><input id="frName" type="text" maxlength="24" autocomplete="off" placeholder="名前（12文字まで）" value="${esc(typing != null ? typing : P.nameDraft != null ? P.nameDraft : S.me.name)}"><button class="btn frsave" type="button" data-fr="name">保存</button></div>`
      + `<p class="frnmh" id="frNameHint" aria-live="polite">フレンドに見せる名前だよ（本名は入れないでね）。</p>`
      + (netOk ? NET.codeHtml() : `<div class="frbtns"><button class="btn primary" type="button" data-fr="add"${P.look ? ' disabled' : ''}>フレンドを追加</button></div>`) + '</div>';
    if (netOk) h += NET.reqHtml();
    h += `<div class="card setsec"><h2>フレンド <small>${S.friends.length}／${C.MAX}人</small></h2>`;
    if (!S.friends.length) h += `<p class="hint" style="margin:0">${netOk ? 'まだフレンドがいないよ。あなたのフレンドコードを友達に教えるか、友達のフレンドコードで探して申請してね。' : 'まだフレンドがいないよ。会ったときに2人で「フレンドを追加」を押してね。'}</p>`;
    else h += S.friends.map(f => {
      const on = openFid === f.fid;
      return `<button type="button" class="frrow" data-fr="open" data-fid="${esc(f.fid)}" aria-expanded="${on}"><b>${esc(f.name)}</b>${f.u ? '<span class="nt">ネット</span>' : ''}<small>${f.up ? `${when(f.up)} 更新` : 'まだ更新していない'}</small><i>${on ? '▲' : '▼'}</i></button>${on ? detHtml(f) : ''}`;
    }).join('');
    h += (netOk ? NET.autoHtml() : '') + '</div>';
    h += `<div class="card setsec"><h2>フレンド内ランキング</h2>${rankHtml()}</div>`;
    h += `<div class="card setsec"><h2>フレンドに見せる項目<small>初めは全部オフ</small></h2><div class="frsws">${C.SHOW.map(k => `<button type="button" class="frsw" data-fr="show" data-k="${k}" aria-pressed="${!!S.show[k]}"><span>${LABEL[k]}</span><i aria-hidden="true"></i></button>`).join('')}</div>`
      + '<p class="small muted" style="margin:8px 0 0">オンにした項目だけフレンドに送るよ。オフにした項目は、次に更新したときに相手の画面からも消えるよ（ネットでつながっていないフレンドは、次に近くで交換したとき）。</p></div>';
    if (netOk) {
      h += `<div class="card setsec" id="frMore"><button type="button" class="frmore" data-fr="more" aria-expanded="${!!P.more}">その他 ${P.more ? '▲' : '▼'}<small>近くの人とフレンドになる・フレンドコードを変える・ブロック・やめる</small></button>`
        + (P.more ? `<div class="frbtns"><button class="btn" type="button" data-fr="add"${P.look ? ' disabled' : ''}>近くの人とフレンドになる</button></div>`
          + '<p class="small muted" style="margin:4px 0 8px">2人ともフレンドの画面のここを押すと、近くのiPhoneどうしで直接（サーバーを通さずに）フレンドになるよ。</p>' + NET.moreHtml() : '') + '</div>';
    }
    // 第4.267版：近くの 近況の 更新（お知らせ・カードバトルの 部屋の あと）は なくした → 近くで やりとり するのは「フレンドを追加」の とき だけ
    h += '<div class="card setsec"><h2>知っておいてね</h2><ul class="frnote">'
      + (netOk ? '<li>フレンドコードを出すため、名前を保存するとサーバー（GoogleのFirebase・日本）につないで、名前・見せる項目をオンにした近況・フレンドのつながりを保存するよ。本名・メール・電話番号は送らないよ。やめるときは「その他」の「ネットのフレンドをやめる」（サーバーのデータを消すよ）。</li>'
        + '<li>近況は、アプリを開いたとき・フレンドの画面を開いている間に自動で更新されるよ。</li>'
        + '<li>近くでフレンドになるときは、iPhoneどうしで直接（サーバーを通さずに）名前と近況を交換するよ。ネットでつながっていないフレンドの近況は、近くで交換したときのままだよ。</li>'
        : '<li>近くでフレンドになるときは、iPhoneどうしで直接（サーバーを通さずに）名前と近況を交換するよ。開発者には届かないよ。2人ともアプリのフレンドの画面で「フレンドを追加」を押してね。</li>'
        + '<li>フレンドの近況は、近くで交換したときのままだよ（近くでもう一度「フレンドを追加」すると交換するよ）。</li>')
      + '<li>フレンドの機能は「フレンドの決まり」を守って使ってね（人がいやな気持ちになる名前や近況は使えないよ。通報は開発者が24時間以内に確かめるよ）。<br><button type="button" class="frlink" data-fr="rules">フレンドの決まりを見る</button></li>'      // 第4.318版
      + '<li>一度見せた情報は、相手のiPhoneに残るよ。</li>'
      + '<li>的中・払戻は自分で入れる数字だよ。ランキングでもらえるものはないよ（楽しむだけ）。</li></ul></div>';
    b.innerHTML = h; b.scrollTop = keep;
    nameUi(false);      // 第4.266版：名前の ボタン・一言（保存ずみ か まだ か）
    if (typing != null) { const n2 = $('#frName', ov); if (n2) { n2.focus({ preventScroll: true }); try { n2.setSelectionRange(n2.value.length, n2.value.length); } catch (e) { /* なし */ } } }
    if (cdFocus) { const c2 = $('#frCode', ov); if (c2) { c2.focus({ preventScroll: true }); try { c2.setSelectionRange(c2.value.length, c2.value.length); } catch (e) { /* なし */ } } }
    paintAsk();
  }
  // ---------- 第4.318版：フレンドの決まりの 窓 ----------
  //   next＝同意した あとに 続ける こと（'name'＝名前を 保存・'add'＝近くの人とフレンドになる・'net'＝ネットの フレンドを 始める・''＝なし）
  function showRule(next) { if (!ov) return; P.rule = { next: next || '' }; paintRule(); }
  function paintRule() {
    if (!ov) return;
    const a = $('#frRule', ov); if (!a) return;
    if (!P.rule) { if (!a.hidden) { a.hidden = true; a.innerHTML = ''; } return; }
    const ok = rulesOk();
    a.innerHTML = '<div class="frbox frrule" role="alertdialog" aria-modal="true" aria-labelledby="frRuleH">'
      + '<p id="frRuleH"><b>フレンドの決まり</b></p>'
      + `<p class="small muted">${ok ? '同意済みだよ。フレンドの機能を使うときは、いつもこの決まりを守ってね。' : 'フレンドの機能（ネットのフレンド・近くの人とフレンドになる）を使う前に、読んで同意してね。'}</p>`
      + `<ul>${RULES.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`
      + (ok ? '<div class="frbtns"><button class="btn" type="button" data-fr="rulesno">閉じる</button></div>'
        : '<div class="frbtns"><button class="btn primary" type="button" data-fr="rulesok">決まりに同意する</button><button class="btn" type="button" data-fr="rulesno">やめる</button></div>')
      + '</div>';
    a.hidden = false;
    try { $(ok ? '[data-fr=rulesno]' : '[data-fr=rulesok]', a).focus({ preventScroll: true }); } catch (e) { /* なし */ }
  }
  function ruleAnswer(yes) {
    const r = P.rule || { next: '' }; P.rule = null; paintRule();
    if (!yes) {
      if (!rulesOk()) note(r.next === 'name' ? '決まりに同意すると、名前を保存できるよ' : '決まりに同意すると、フレンドの機能を使えるよ');
      return;
    }
    if (!rulesOk()) { S.rules = RULES_V; save(); note('✓ フレンドの決まりに同意したよ'); }
    if (r.next === 'name') return saveName();
    if (r.next === 'add') return addStart();
    paintOv();
    if (NET) { if (r.next === 'net') NET.startBtn(); else { NET.changed(); NET.opened(); } }      // opened＝始めて いなければ 自分から 始める・始めて いれば ぜんぶ 更新（同意する 前は 読まなかった 申請・近況）
  }
  function paintAsk() {
    if (!ov) return;
    const a = $('#frAsk', ov); if (!a) return;
    if (!P.ask) { if (!a.hidden) { a.hidden = true; a.innerHTML = ''; } return; }
    a.innerHTML = `<div class="frbox" role="alertdialog" aria-label="フレンド申請"><p><b>${esc(P.ask.name)}さん</b>からフレンドの申し込みが来たよ</p><p class="small muted">フレンドになると、2人とも、見せる項目をオンにしたものが相手に届くよ。</p>`
      + '<div class="frbtns"><button class="btn primary" type="button" data-fr="askok">フレンドになる</button><button class="btn" type="button" data-fr="askno">やめる</button></div></div>';
    a.hidden = false;
    try { $('[data-fr=askok]', a).focus({ preventScroll: true }); } catch (e) { /* なし */ }
  }
  const paintLook = () => { if (ov && P.look) paintOv(); };
  function paintAll() { paintPill(); if (ov) paintOv(); }
  function saveName() {
    const i = $('#frName', ov); if (!i) return;
    const n = C.clean(i.value, C.NAME_MAX);
    if (!n) { note('名前を入れてね（12文字まで）'); return; }
    if (C.ngName(n)) { note('この名前は使えないよ。他の名前にしてね'); nameUi(false); return; }      // 第4.271版：禁止ワード（性的な 言葉 など）
    if (!rulesOk()) { i.blur(); showRule('name'); return; }      // 第4.318版：はじめて 保存する ときは フレンドの決まりに 同意してから（打った 名前は そのまま）
    ngOld = false; S.me.name = n; P.nameDraft = null; P.nameAt = Date.now(); save(); i.blur(); note('✓ 名前を保存したよ'); radio(); paintOv(); nameUi(true); if (NET) { NET.changed(); NET.auto(); }      // 第4.272版：名前を 決めたら フレンドコードを 作る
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
    b.textContent = k === 'ok' ? '保存したよ ✓' : k === 'done' ? '保存済み ✓' : '保存';
    b.className = 'btn frsave ' + (k === 'todo' ? 'primary' : k) + (fx ? ' pop' : '');
    b.setAttribute('aria-label', k === 'todo' ? '名前を保存する' : `名前「${S.me.name}」は保存済み`);
    i.classList.toggle('ok', same);
    if (fx) { i.classList.remove('glow'); void i.offsetWidth; i.classList.add('glow'); }
    const ng = draft && C.ngName(v);      // 第4.271版：禁止ワード（打って いる 間に 知らせる・保存は できない）
    h.className = 'frnmh' + (k === 'ok' ? ' ok' : draft ? ' todo' : '');
    h.textContent = k === 'ok' ? `「${S.me.name}」で保存したよ！フレンドにはこの名前で見えるよ` : ng ? 'この名前は使えないよ。他の名前にしてね' : draft ? 'まだ保存していないよ（「保存」を押してね）'
      : ngOld && !S.me.name ? '前の名前は使えないので消したよ。新しい名前を入れてね' : 'フレンドに見せる名前だよ（本名は入れないでね）。';
  }
  // 近くの人とフレンドになる（追加）：名前を 保存して いる・フレンドの決まりに 同意して いる とき（第4.318版：同意して いなければ 窓 → 同意したら 続ける）
  function addStart() {
    if (!ov) return;
    const nm = $('#frName', ov), typed = nm ? C.clean(nm.value, C.NAME_MAX) : '';
    if (typed && typed !== S.me.name) { saveName(); if (P.rule) { P.rule.next = 'add'; return; } }
    if (!S.me.name) { note('先にフレンドに見せる名前を入れてね'); if (nm) nm.focus(); return; }
    if (!rulesOk()) { showRule('add'); return; }
    if (S.friends.length >= C.MAX) { note(`フレンドは${C.MAX}人までだよ`); return; }
    P.look = true; P.addMsg = ''; radio(); paintOv(); const b = $('#frBody', ov); if (b) b.scrollTop = 0;
  }
  function onClick(e) {
    const n = e.target.closest('[data-fn]'); if (n) { if (!n.disabled && NET) NET.click(n); return; }      // 第4.262版：ネットの フレンド
    const t = e.target.closest('[data-fr]'); if (!t || t.disabled) return;
    const a = t.dataset.fr;
    if (a === 'close') return close();
    if (a === 'name') return saveName();
    if (a === 'add') return addStart();
    if (a === 'rules') return showRule('');      // 第4.318版：フレンドの決まりを 見る
    if (a === 'rulesok') return ruleAnswer(true);
    if (a === 'rulesno') return ruleAnswer(false);
    if (a === 'addoff') { P.look = false; P.addMsg = ''; if (P.ask) { nat('answer', { id: P.ask.id, ok: false }); P.ask = null; } radio(); return paintOv(); }
    if (a === 'req') return callReg(t.dataset.id);
    if (a === 'askok') return askReply(true);
    if (a === 'askno') return askReply(false);
    if (a === 'rk') { rkTab = t.dataset.k; return paintOv(); }
    if (a === 'more') { P.more = !P.more; if (NET) NET.N.sure = ''; return paintOv(); }      // 第4.272版：その他
    if (a === 'figs') { figPg = figPg && figPg.fid === t.dataset.fid ? null : { fid: t.dataset.fid, p: 0 }; return paintOv(); }      // 第4.272版：思い出フィギュアの ページ
    if (a === 'figp') { if (figPg) { figPg.p = +t.dataset.p || 0; paintOv(); const x = $('#frFigs', ov); if (x && x.scrollIntoView) x.scrollIntoView({ block: 'nearest' }); } return; }
    if (a === 'open') { openFid = openFid === t.dataset.fid ? '' : t.dataset.fid; P.delSure = ''; figPg = null; return paintOv(); }
    if (a === 'show') { const k = t.dataset.k; if (C.SHOW.indexOf(k) < 0) return; S.show[k] = !S.show[k]; save(); if (NET) NET.changed(); return paintOv(); }
    if (a === 'fig') {
      const f = friendOf(t.dataset.fid), g = f && f.snap && f.snap.fig && f.snap.fig[+t.dataset.i];
      if (g && window.TengelFig && window.TengelFig.view) window.TengelFig.view({ n: g.n, info: g.info, who: f.name });
      return;
    }
    if (a === 'del') {
      const f = friendOf(t.dataset.fid); if (!f) return;
      if (P.delSure !== f.fid) { P.delSure = f.fid; return paintOv(); }
      P.delSure = '';
      const drop = () => { S.friends = S.friends.filter(x => x.fid !== f.fid); openFid = ''; save(); paintAll(); note(`${f.name}さんをフレンドから外したよ`); };
      if (f.u && NET) { t.disabled = true; NET.unfriend(f).then(ok => { if (ok) drop(); else paintAll(); }); return; }      // 第4.262版：ネットの つながりも 2人分 消す
      drop();
    }
  }

  // ---------- 設定タブの カード（フレンドの 画面を 開く）----------
  //   第4.267版：近くの お知らせの スイッチは なくした（近くの 近況の 更新を なくした ため）
  function setCard() {
    const set = $('#v-set'); if (!set || $('#setFriend')) return !!$('#setFriend');
    css();
    const c = document.createElement('div'); c.className = 'card setsec'; c.id = 'setFriend'; c.style.marginBottom = 'var(--gap)';
    c.innerHTML = '<h2>フレンド</h2><p class="hint">名前を決めると、あなたのフレンドコードが出るよ。友達のフレンドコードで探して申請したり、届いた申請を受けたりできるよ。近況は自動で更新されるよ。ランキング・見せる項目も上の帯の「フレンド」から。</p>'
      + '<div class="row" style="margin-top:10px"><button class="btn" type="button" data-frs="open">フレンドを開く</button></div>';
    set.appendChild(c); placeSet();
    try { new MutationObserver(placeSet).observe(set, { childList: true }); } catch (e) { /* なし */ }      // 結果確認のお知らせ（#setNotify）などが あとから 入る
    c.addEventListener('click', e => { if (e.target.closest('[data-frs=open]')) open(); });
    return true;
  }
  // 設定タブ：「結果確認のお知らせ」の すぐ 下（ない ときは ミッションの 下）
  function placeSet() {
    const c = $('#setFriend'), set = $('#v-set'); if (!c || !set) return;
    const after = $('#setNotify') || $('#setMission');
    if (after && after.parentNode === set && after.nextElementSibling !== c) after.insertAdjacentElement('afterend', c);
  }

  // ---------- はじめ ----------
  // 第4.271版：アプリの 記録が かわった（読み終わった・結果を 入れた など：src.html の recomputeBets が 知らせる）→ 自分の 近況を 数え直す・ネットへ（少し 待って・同じ 中身なら 送らない）
  document.addEventListener('tengel:bets', () => { colV = null; if (ov) paintOv(); if (NET) NET.changed(); });
  document.addEventListener('visibilitychange', () => { if (!vis() && P.conn) { nat('bye'); connEnd(P.conn, 'cut'); } radio(); paintPill(); if (vis() && NET) { if (ov) NET.opened(); else NET.light('vis'); } });      // 第4.267版：画面を 開いて いる ときは ぜんぶ 更新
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
  window.TengelFriend = { open, close,
    _t: { get S() { return S; }, get P() { return P; }, reload: () => { S = load(); radio(); paintAll(); }, collect, mySnap, radio, T_CONN, NET_TICK, net: NET } };
})();
