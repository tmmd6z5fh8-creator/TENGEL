// ===== ポイント・Pカスタム（解放）・ミッション・アプリを開いた時の画面・拡大（App Store版だけ）=====
// 台帳の計算は points.js（TengelPoints）。ここは保存（アプリの中＝IndexedDB の meta 'wallet'・自動バックアップにも入る）と画面。
//  ・アプリを消すと台帳も消える（5章）。キーチェーンには「しるし」だけ：初回プレゼント（gift-first）・サブスクのPを足した取引（granted-sub）
//  ・App内課金（StoreKit 2）はアプリ（Store.swift）。台帳に書けたら finish をお願いする
//  ・読み込み（画像の読み取り）1レース 1,000P（第4.212版：200P → 400P・第4.230版：400P → 800P・第4.261版：800P → 1,000P）。同じレースの読み直しは 0P（11.4）。5連の予想も 1レースごとに 1,000P（第4.212版：前は 5レースまとめて 200P・第4.230版：400P → 800P）
//  ・第4.212版（まさちゃん 2026/11/23）：値段は ぜんぶ points.js の COST から 出す（画面の 文も）・おもちゃ（お世話チャレンジ・TENGERカードバトル）の 解放（toy）・
//    古い 履歴を まとめる（points.js の compact：3年より 前は 自動・「古い台帳をリセットする」は old_reset.js から）
//  ・第4.91版：結果ボードカスタム（買い切り・非消耗型）。買ったら 台帳に tx-<取引> の unlock（what＝board）。買った あとに 読み込んだ レースの 数（board.reads）で 1枚ずつ 解放。
//    的中の とき（board.selHit）・ハズレの とき（board.selMiss）で べつべつに 1枚ずつ 使える（第4.113版）
//    第4.329版（まさちゃん 2026/12/31 23:18）：結果ボードを 35枚に 入れかえた（points.js の BOARD_ITEMS）。結果ボードカスタムは 10枚・5レースごと。ほかは ポイントで 解放（unlock-rb:<壁紙の id>：
//    壁紙の ポイント − 5,000P・ウルトラパックの 6枚は ウルトラパックを 持って いる 人）・帯の 3枚は 帯の 壁紙と 一緒。出す 所と 選ぶ 画面は rboard.js
//  ・第4.92版：壁紙パック（買い切り 1,500円・非消耗型）。買ったら 台帳に tx-<取引> の unlock（what＝wallpack）。買った あとに 読み込んだ レースの 数（pack.reads）で
//    新しい 壁紙 10枚（第4.147版で 七夕を 外した：11 → 10枚）を 5レースごとに 1枚ずつ 解放（points.js の WALLPACK・並びは kisekae.js）。帯の 壁紙の ミッションの 枚数に 数える
//  ・第4.114版（まさちゃん 2026/11/01）：結果ボードカスタム 1,500円・お得パック（jp.tengel.app.bundle1・2,200円＝壁紙パックと 結果ボードカスタムの セット。持って いれば 両方を 持って いる 扱い）。
//    ミッションを 2つ 足した：結果ボードカスタムの 解放の 数（3・6・9・12・16こ → 第4.120版で 15こ）と 壁紙の 解放の 枚数（3〜45枚・帯も 数える）で ポイント（もらったP）
//  ・ほかの画面から使う窓口：window.TengelWallet
//  ・第4.191版（まさちゃん 2026/11/17 21:23「お願い！」＝ 21:11 の 抜け道 3）：残高（サブスクの ポイントの 期限）・使う・解放・あずかり・できごとの 時刻は
//    時計の 番人（clock_guard.js の TengelClock.now：本当の 時刻）で 決める（NOW）。iPhone の 日付を もどしても、期限が 切れた サブスクの ポイントは もう 使えない
//    （テスト版の 道具は iPhone の 時計の まま）
(function () {
  'use strict';
  if (!window.__NATIVE || !window.TengelLocal || !window.TengelPoints) return;
  const P = window.TengelPoints, TL = window.TengelLocal, N = window.TengelNative;
  const NOW = () => (window.TengelClock ? window.TengelClock.now() : Date.now());      // 第4.191版：本当の 時刻（時計の 番人）
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const yen = v => Math.round(+v || 0).toLocaleString('ja-JP');
  const pts = v => yen(v) + 'P';
  const pad = n => ('0' + n).slice(-2);
  const when = iso => { if (!iso) return ''; const d = new Date(iso); return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const dayOf = iso => { if (!iso) return '—'; const d = new Date(iso); return `${d.getMonth() + 1}/${d.getDate()}`; };
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function toast(m, ms) { const t = $('#toast'); if (!t) return; t.textContent = m; t.hidden = false; clearTimeout(t._tm); t._tm = setTimeout(() => { t.hidden = true; }, ms || 3000); }
  const emit = () => { try { document.dispatchEvent(new CustomEvent('tengel:wallet')); } catch (e) { /* なし */ } };

  // ---------- 台帳（アプリの中） ----------
  // meta 'wallet' = { id, v, device, events[], paid[]（200Pを使ったレース）, counted{ 日付|開催場|R: 日時 }（ミッションに数えたレース）, gift（初回プレゼントのしるしの状態）,
  //                   board{ reads（買った あとに 読み込んだ レース）, selHit（的中の ときに 使う もの）・selMiss（ハズレの ときに 使う もの）（'none'＝なし・''＝まだ 選んで いない）,
  //                          streak（連続的中）, mstreak（続けて ハズレた 数：第4.121版）, res[]（連続に 数えた レース） },
  //                   pack{ reads（壁紙パックを 買った あとに 読み込んだ レース） },
  //                   figs{ items[]（思い出フィギュア：第4.134版）, slots[40]（ブースの 置き場所：id か null。第4.201版で 56 → 40） },
  //                   hold[]（あずかりポイント：上限を こえて 届いた ぶん。points.js の holdSplit・holdRelease：第4.139版）,
  //                   ord（1＝できごとに 書いた 順の 番号 n を ふって ある：points.js の「台帳の ならび」：第4.139版） }
  //   paid の 1件＝{ pid, at, date, venue, r, rname, start, dist, last, ck（ミッションに 数えた レース：1回の 読み込みで 数える のは 1レースだけ：第4.139版）,
  //                  fp（読んだ 単勝の 表 '馬番:単勝,…'：読み直しが 同じ レースかを 中身で 見る）, nk（1＝別の レースと して 読んだ：レースが まだ わからない）：第4.140版 }
  let W = null, saving = Promise.resolve();
  // 第4.254版（まさちゃん 2026/11/30 14:34「トレーニングセンター抽選中にポイントをゲットしたタイミングで抽選のタップをすると、重くなることがあるから改善して！」）：
  //   トレーニングセンターの 当たりの ポイント（grant の quiet）は、台帳に 入れて 保存する だけ（saveQuiet）。画面の 書き直し（paintAll・'tengel:wallet' の 知らせ）は
  //   あとで 1回に まとめる（uiLater）＝トレーニングセンターを 閉じた とき（'tengel:tc'）か、ほかの 保存（save）の とき。
  //   前は 当たる たびに、トレーニングセンターの 下に かくれて いる 画面（設定の ポイント・ミッション・上の 帯・判定の 結果 …）を 2回ずつ ぜんぶ 書き直して いた
  //   （台帳の 行が 多いほど 重い：当たりは 1回ごとに 1行）。その 間は 画面が 止まる ので、すぐ 次の PUSH を 押すと 重く 感じた。
  //   qPut＝まだ 書いて いない 保存（つづけて 当たった ときは 1回に まとめて、その ときの 台帳を 書く）
  let uiLater = false, qPut = null;
  const newId = () => Math.random().toString(36).slice(2, 10);
  const blank = () => ({ id: 'wallet', v: 1, device: newId(), events: [], paid: [], counted: {}, gift: null, at: '', board: { reads: 0, selHit: '', selMiss: '', streak: 0, mstreak: 0, res: [] }, pack: { reads: 0 }, hold: [] });
  // 思い出フィギュア（第4.134版・fig/fig_app.js）：作った フィギュア（ボードの 文は 作った ときの まま）と ブースの 置き場所（5ブース × 8 ＝ 40）
  //   第4.201版（まさちゃん 2026/11/18 23:23「思い出フィギュアのブース7から5に変更して！」）：7ブース（56）→ 5ブース（40）。
  //   前の 6・7 ブース（41〜56 番目）に 飾って いた フィギュアは、1〜5 ブースの あいて いる 所に 前から 順に 移す。
  //   あいて いなければ 置き場所なし（＝「しまってある」）。フィギュア（items）は どれも 消さない
  const FIG_SLOTS = 40;
  function figNorm(f) {
    const o = f && typeof f === 'object' ? f : {};
    const items = (Array.isArray(o.items) ? o.items : []).filter(x => x && typeof x.id === 'string' && x.id && +x.n >= 1 && +x.n <= 8);
    const ids = new Set(items.map(x => x.id)), seen = new Set(), src = Array.isArray(o.slots) ? o.slots : [];
    const ok = v => typeof v === 'string' && ids.has(v) && !seen.has(v);
    const slots = Array.from({ length: FIG_SLOTS }, (_, i) => { const v = src[i]; if (ok(v)) { seen.add(v); return v; } return null; });
    for (let i = FIG_SLOTS; i < src.length; i++) {      // 第4.201版：はみ出た 置き場所（前の 6・7 ブース）の フィギュアを あいて いる 所へ
      const v = src[i]; if (!ok(v)) continue;
      const e = slots.indexOf(null); if (e < 0) break;
      seen.add(v); slots[e] = v;
    }
    return { items, slots };
  }
  function normalize(w) {
    const o = Object.assign(blank(), w && typeof w === 'object' ? w : {});
    o.id = 'wallet'; o.events = Array.isArray(o.events) ? o.events.filter(Boolean) : []; o.paid = Array.isArray(o.paid) ? o.paid : []; o.counted = o.counted && typeof o.counted === 'object' ? o.counted : {};
    o.board = Object.assign({ reads: 0, streak: 0, mstreak: 0, res: [] }, o.board && typeof o.board === 'object' ? o.board : {});
    // 第4.113版：的中・ハズレで べつべつに 選ぶ（selHit・selMiss）。前の 版の 1つの 選択（sel）は 的中にも ハズレにも ついて いた ので 両方へ・消した 飾りは ''（points.js の boardSel）
    const bs = P.boardSel(o.board); o.board.selHit = bs.hit; o.board.selMiss = bs.miss; delete o.board.sel;
    if (!Array.isArray(o.board.res)) o.board.res = [];
    o.board.reads = Math.max(0, Math.floor(+o.board.reads || 0)); o.board.streak = Math.max(0, Math.floor(+o.board.streak || 0));
    o.board.mstreak = Math.max(0, Math.floor(+o.board.mstreak || 0));
    o.pack = Object.assign({ reads: 0 }, o.pack && typeof o.pack === 'object' ? o.pack : {});
    o.pack.reads = Math.max(0, Math.floor(+o.pack.reads || 0));
    o.figs = figNorm(o.figs);
    o.hold = P.holdNorm(o.hold);
    // 第4.139版（抜け穴を ふさぐ）：できごとに 書いた 順の 番号（n）。前の 版の 台帳（ord が ない）は 前と 同じ 時刻の 順に ふる（残高は かわらない）。そのあとは 足した 順
    if (o.ord === 1) P.stamp(o.events); else P.stampAll(o.events);
    o.ord = 1;
    // 第4.139版：前の 版で 数えた レース（counted）に、その 読み込み（paid）の しるし ck を つける（1回の 読み込みで 数える のは 1レースだけ）
    Object.keys(o.counted).forEach(k => { if (o.paid.some(e => e && e.ck === k)) return; const pe = o.paid.find(e => e && !e.w5 && !e.ck && P.raceKey(e) === k); if (pe) pe.ck = k; });
    if (!o.device) o.device = newId();
    return o;
  }
  function save() {
    P.stamp(W.events);      // 第4.139版：足した できごとに 書いた 順の 番号（await より 前に ふる）
    W.at = new Date().toISOString();
    const snap = JSON.parse(JSON.stringify(W));
    saving = saving.then(() => TL.putMeta(snap)).catch(() => { /* 次の保存で書く */ });
    uiLater = false; emit(); paintAll();
    return saving;
  }
  // 第4.254版：保存 だけ（画面は あとで：flushUI）。書く 中身は 書く ときの 台帳（前に 待って いる 書きこみが あれば それに 入る）
  function saveQuiet() {
    P.stamp(W.events);
    W.at = new Date().toISOString(); uiLater = true;
    if (!qPut) qPut = saving = saving.then(() => { qPut = null; return TL.putMeta(JSON.parse(JSON.stringify(W))); }).catch(() => { qPut = null; /* 次の保存で書く */ });
    return qPut;
  }
  function flushUI() { if (!uiLater || !W) return false; uiLater = false; emit(); paintAll(); return true; }
  const B = () => P.balance(W ? W.events : [], NOW());
  const total = () => B().total;
  const device = () => (W && W.device) || 'x';
  // ---------- あずかりポイント（第4.139版・まさちゃん 11/10 12:27「99999pに到達しながらサブスクに入っている人は、ミッションのところで超えてしまっているポイントが溜まっていくようにして！
  //   で、使って減った分は、溜まってるポイントから補充できるようによろしく！」）----------
  //   上限（99,999P）を こえて 届いた ぶん（サブスクの 更新・あとから 届いた 取引・トレーニングセンターの 当たり）は 台帳に 入れずに W.hold に あずかる。
  //   ・ミッションの 窓（と 設定の ミッション）の いちばん 上に「あずかりポイント」。使って あきが できたら「補充する」（上の「ミッション」の 数にも 1つ 足す）
  //   ・あずかって いる あいだは 期限は 進まない（サブスクの ぶんは 補充した 日から 30日）
  //   ・足りなくて 使えない とき（読み込み・解放・フィギュア）は、あずかりから 先に 補充してから 使う（ensure）。「使えるか」は avail＝財布＋あずかり（上限まで）で 見る
  const holdSum = () => P.holdSum(W ? W.hold : []);
  const holdN = () => holdSum().total;
  const avail = () => Math.min(P.CAP, total() + holdN());
  const holdCan = () => (W ? Math.min(holdN(), P.room(total())) : 0);          // いま 補充できる P
  function release() {                                                         // 台帳へ（保存は よぶ 側）。返り値＝入れた P
    if (!W || !W.hold.length) return 0;
    const r = P.holdRelease(W.events, W.hold, NOW());
    if (!r.moved) return 0;
    W.events = r.events; W.hold = r.hold; return r.moved;
  }
  async function refill() {
    await walletReady;
    if (!holdN()) { toast('預かりポイントはないよ', 2600); return 0; }
    const n = release();
    if (!n) { toast(`今はいっぱい（上限 ${pts(P.CAP)}）だよ。ポイントを使うと補充できるよ`, 3600); return 0; }
    await save();
    toast(`✅ 預かりポイントから${pts(n)}を補充したよ（合計 ${pts(total())}${holdN() ? `・預かり残り ${pts(holdN())}` : ''}）`, 4200);
    unlockFx($('#msOv') ? '#msOv .msrow[data-mid="hold"]' : '#setMission .msrow[data-mid="hold"]', `+${pts(n)}`);
    return n;
  }
  // 使う 前：財布だけでは 足りないが あずかりを 足せば 足りる → 先に 補充（保存は 使う 側が する）
  function ensure(amount) { if (W && total() < amount && holdN() > 0 && avail() >= amount) { const n = release(); if (n) toast(`預かりポイントから${pts(n)}を補充したよ`, 2600); } }
  // 届いた できごと（サブスク・パック・当たり）を 台帳へ。上限を こえる ぶんは あずかる。返り値＝{ added（台帳に 入れた P）, held（あずけた P）}
  function credit(e) {
    const sp = P.holdSplit(e, P.room(total()));
    W.events.push(sp.event); if (sp.hold) W.hold.push(sp.hold);
    return { added: +sp.event.amount || 0, held: sp.hold ? sp.hold.points : 0 };
  }
  const heldNote = n => (n ? `（上限${pts(P.CAP)}なので、うち${pts(n)}は預かったよ。ミッションの窓で補充できるよ）` : '');

  // ---------- 初回プレゼント（キーチェーンのしるしで1回だけ） ----------
  async function marker(op, key, value) {
    try { const r = await N.marker(op, key, value); return r && r.ok ? r : { ok: false, error: r && r.error }; } catch (e) { return { ok: false, error: String(e && e.message || e), noBridge: true }; }
  }
  async function giftCheck() {
    if (P.has(W.events, 'gift-first')) {
      if (!W.gift || !W.gift.marked) { const r = await marker('set', 'gift-first', W.events.find(e => e.id === 'gift-first').at); if (r.ok) { W.gift = { marked: true }; save(); } }
      return;
    }
    const r = await marker('get', 'gift-first');
    if (r.ok && r.has) { if (!W.gift || W.gift.state !== 'already') { W.gift = { state: 'already', at: r.value || '' }; save(); } return; }   // 前に受け取っている（入れ直し・同じApple IDのほかの端末）
    const g = P.giftEvent(NOW());
    W.events.push(g);
    const s = await marker('set', 'gift-first', g.at);
    W.gift = { marked: !!s.ok, state: 'given', note: s.ok ? '' : (s.error || '') };
    await save();
    toast(`🎁 はじめまして！${pts(P.COST.gift)}をプレゼントしたよ。1レースの読み込みに${pts(P.COST.read)}使うよ`, 4600);
  }

  // ---------- App内課金 ----------
  let products = null, prodErr = '', subStatus = null;
  async function iap(op, p) { try { return await N.iap(op, p); } catch (e) { return { ok: false, error: String(e && e.message || e) }; } }
  async function loadProducts(force) {
    if (products && !force) return products;
    const r = await iap('products');
    if (r && r.ok && Array.isArray(r.products) && r.products.length) { products = r.products; prodErr = ''; }
    else { products = null; prodErr = (r && r.error) || 'App Storeから商品を読めなかったよ'; }
    return products;
  }
  const grantedKey = 'granted-sub';
  async function grantedSubs() { const r = await marker('get', grantedKey); if (!r.ok || !r.value) return []; try { const a = JSON.parse(r.value); return Array.isArray(a) ? a.map(String) : []; } catch (e) { return []; } }
  async function rememberSub(id) { const a = (await grantedSubs()).filter(x => x !== String(id)); a.push(String(id)); await marker('set', grantedKey, JSON.stringify(a.slice(-24))); }
  // 第4.280版：ウルトラパックの 特典（10,000P・壁紙チケット 1枚・バトルコイン増幅チケット ×5 1枚・×2 3枚）。1つの 買い物（originalId）で 1回 だけ：
  //   キーチェーンの しるし granted-ultra（入れ直し・同じ Apple ID の ほかの 端末では もう わたさない＝初回プレゼントと 同じ 考え方）。
  //   どれも 2回 足さない しくみ つき（ポイント＝台帳の id tx-<番号>-bonus・壁紙チケット＝TCInfo.add の id・増幅チケット＝TengelCTix.add の id）。しるしが 読めない ときは わたす（初回プレゼントと 同じ）
  const ultraKey = 'granted-ultra';
  async function ultraDone() { const r = await marker('get', ultraKey); if (!r.ok || !r.value) return []; try { const a = JSON.parse(r.value); return Array.isArray(a) ? a.map(String) : []; } catch (e) { return []; } }
  async function ultraGrant(tx) {
    const key = String(tx.originalId || tx.id), done = await ultraDone();
    if (done.indexOf(key) >= 0 && !P.has(W.events, 'tx-' + tx.id + '-bonus')) return { already: true, held: 0 };
    let held = 0;
    const e = P.ultraBonusEvent(W.events, tx, NOW());
    if (e) { const c = credit(e); held = c.held || 0; }
    try { if (window.TCInfo && window.TCInfo.addTickets) window.TCInfo.addTickets(P.ULTRA.wallTickets, 'ultra-' + key); } catch (x) { /* なし */ }
    try { const T = window.TengelCTix; if (T) P.ULTRA.ct.forEach(([x, n]) => T.add(x, n, 'ultra-' + key + '-x' + x)); } catch (x) { /* なし */ }
    await save();
    if (done.indexOf(key) < 0) await marker('set', ultraKey, JSON.stringify(done.concat([key]).slice(-12)));
    return { already: false, held };
  }
  const ultraGift = () => `壁紙チケット${P.ULTRA.wallTickets}枚・${pts(P.ULTRA.points)}・バトルコイン増幅チケット（${P.ULTRA.ct.map(([x, n]) => `×${x} ${n}枚`).join('・')}）`;
  // 取引 → 台帳。返り値：足したP（0＝足していない）
  async function takeTx(tx, src) {
    if (!tx || !tx.id) return 0;
    let added = 0;
    const Pd = P.PRODUCTS[tx.product] || {}, isUnlock = Pd.kind === 'unlock', what = Pd.what || '';
    if (tx.revoked) {
      const rf = P.refundEvent(W.events, tx, NOW());
      const hn = W.hold.length; W.hold = P.holdDrop(W.hold, tx.id);      // 第4.139版：その 取引の あずかりポイントも 消す
      if (rf) {
        W.events.push(rf); added = rf.amount; await save();
        if (what === 'ultra') {      // 第4.280版：ウルトラパックの 返金＝特典の ポイントも 引く（rf）・特典の チケットも 残って いれば 引く
          try { for (let i = 0; i < P.ULTRA.wallTickets; i++) if (window.TCInfo && window.TCInfo.useTicket) window.TCInfo.useTicket(); } catch (x) { /* なし */ }
          try { const T = window.TengelCTix; if (T) P.ULTRA.ct.forEach(([x, n]) => { for (let i = 0; i < n; i++) T.use(x); }); } catch (x) { /* なし */ }
        }
        toast(isUnlock ? `返金があったので、${Pd.name}を使えなくしたよ` + (what === 'ultra' && rf.amount ? `（特典の${pts(-rf.amount)}も引いたよ）` : '') : `返金があったので${pts(-rf.amount)}を引いたよ`, 4000); if (isUnlock) unlockEmit(what, 'refund');
      }
      else if (W.hold.length !== hn) await save();
    } else if (!P.has(W.events, 'tx-' + tx.id)) {
      const done = tx.kind === 'sub' ? await grantedSubs() : [];
      if (tx.kind === 'sub' && done.includes(String(tx.id))) { /* 入れ直し・ほかの端末で、もうこの取引のPは足してある */ }
      else {
        const had = isUnlock && P.owned(W.events, what);
        const e = P.txEvent(W.events, tx, NOW());
        if (e) {
          const c = credit(e); added = c.added; takeTx.held = c.held; await save();      // 第4.139版：上限を こえる ぶんは あずかる（credit）
          if (tx.kind === 'sub') await rememberSub(tx.id);
          if (e.kind === 'unlock' && what === 'ultra') {      // 第4.280版：ウルトラパック（特典は 1回）
            const u = await ultraGrant(tx); takeTx.held = (takeTx.held || 0) + (u.held || 0); takeTx.ultra = u;
            if (!had) { unlockEmit(what, 'owned', { src }); if (src !== 'buy') toast((src === 'update' ? `✨ ${Pd.name}が届いたよ` : `✅ ${Pd.name}を戻したよ`) + (u.already ? '（特典は前に受け取り済みだよ）' : `（特典：${ultraGift()}）${heldNote(u.held)}`), 6000); }
          } else if (e.kind === 'unlock') { if (!had) { unlockEmit(what, 'owned', { src }); if (src !== 'buy') toast((src === 'update' ? `✨ ${Pd.name}が届いたよ` : `✅ ${Pd.name}を戻したよ`) + (unlockReads(what) ? '' : '（解放はこれから読み込むレースの数で）'), 4600); } }
          else if (src !== 'buy') toast(`✨ ${P.PRODUCTS[tx.product] ? P.PRODUCTS[tx.product].name : ''}の${pts(e.amount)}が届いたよ${heldNote(c.held)}`, c.held ? 6000 : 4000);
        }
      }
    }
    await iap('finish', { id: String(tx.id) });
    return added;
  }
  async function pullTransactions() {
    const r = await iap('unfinished');
    if (r && r.ok && Array.isArray(r.list)) for (const tx of r.list) await takeTx(tx, 'boot');
  }
  // 買い切り（結果ボードカスタム）は いま 有効な もの（Apple の currentEntitlements）にも ある：入れ直し・ほかの 端末でも アプリを 開くと もどる
  async function pullEntitlements() {
    const r = await iap('current');
    if (r && r.ok && Array.isArray(r.list)) for (const tx of r.list) if (tx && tx.kind === 'unlock') await takeTx(tx, 'boot');
  }
  document.addEventListener('tengel:native', e => { const d = e.detail || {}; if (d.name === 'iap' && d.payload && W) takeTx(d.payload, 'update'); });
  // 上限（P.CAP＝99,999P）：この 商品の ポイントを 足すと こえるか（買い切りの 拡張パックは ポイントが ない ので いつでも 買える）
  const overCap = n => n > 0 && total() + n > P.CAP;
  const capMsg = (what, n) => `ポイントは${pts(P.CAP)}まで。${what}（${pts(n)}）を足すと超えるよ。ポイントを使ってからにしてね（今 ${pts(total())}）`;
  async function buy(id, btn) {
    const Pd = P.PRODUCTS[id]; if (!Pd) return;
    if (overCap(Pd.points)) { toast(capMsg(Pd.name, Pd.points), 5200); return; }      // 第4.139版：買う 前に 止める（払った ポイントが 入らない ことが ない ように）
    const label = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'App Store…'; }
    const r = await iap('buy', { id });
    if (btn) { btn.disabled = false; btn.textContent = label || (Pd.kind === 'sub' ? '始める' : '買う'); }
    if (r && r.ok && r.tx) {
      takeTx.held = 0; takeTx.ultra = null;
      const added = await takeTx(r.tx, 'buy'), held = takeTx.held || 0;
      if (Pd.kind === 'unlock' && Pd.what === 'ultra') { const u = takeTx.ultra || {}; toast(P.ultraOwned(W.events) ? `🎉 ${Pd.name}を買ったよ！射的抽選・新弾パック「五宝の覚醒」・新しい壁紙6種類と結果ボード6枚が使えるよ` + (u.already ? '（特典は前に受け取り済みだよ）' : `。特典：${ultraGift()}${heldNote(held)}`) : '✅ 買えたよ', 7000); }      // 第4.280版
      else if (Pd.kind === 'unlock') toast(P.owned(W.events, Pd.what) ? (Pd.what === 'wallpack' ? `🎉 ${Pd.name}を買ったよ！これから読み込むレース5つごとに新しい壁紙が1枚ずつ解放されるよ`
        : Pd.what === 'bundle' ? `🎉 ${Pd.name}を買ったよ！壁紙パックと結果ボードカスタムが使えるよ。これから読み込むレースの数で1枚ずつ解放されるよ`
        : `🎉 ${Pd.name}を買ったよ！これから読み込むレース${P.BOARD.steps[0][1]}つごとに新しい結果ボードが1枚ずつ解放されるよ`) : '✅ 買えたよ', 4800);
      else toast(added || held ? `✅ ${pts(added + held)}が届いたよ（合計 ${pts(total())}）${heldNote(held)}` : '✅ 買えたよ（このPはもう入っているよ）', held ? 6000 : 4000);
      if (Pd.kind === 'sub') refreshSubStatus();
    } else if (r && r.state === 'cancelled') { /* やめた */ }
    else if (r && r.state === 'pending') toast('承認待ちだよ。承認されたらPが届くよ（アプリを開いたときに入るよ）', 4600);
    else if (r && r.state === 'no_product') { toast('この商品は今はApp Storeで買えないよ。少し時間をおいてもう一度試してね', 4600); loadProducts(true).then(() => { paintPoints(); paintPointsOv(); }).catch(() => {}); }      // 第4.294版：ストアに ない 商品（前は「買えなかったよ：no_product」）
    else toast('買えなかったよ：' + ((r && (r.error || r.state)) || '不明'), 4200);
  }
  async function restore(btn) {
    if (btn) { btn.disabled = true; btn.textContent = '確かめているよ…'; }
    const r = await iap('restore');
    if (btn) { btn.disabled = false; btn.textContent = '購入を復元'; }
    if (!r || !r.ok) { toast('復元できなかったよ：' + ((r && r.error) || '不明'), 4200); return; }
    let added = 0, held = 0;      // held＝上限を こえて あずけた ぶん（第4.139版）
    const had = { board: P.boardOwned(W.events), wallpack: P.packOwned(W.events), ultra: P.ultraOwned(W.events) };
    const take = async tx => { takeTx.held = 0; added += await takeTx(tx, 'restore'); held += takeTx.held || 0; };
    for (const tx of (r.unfinished || [])) await take(tx);
    for (const tx of (r.current || [])) if (tx.kind === 'sub' || tx.kind === 'unlock') await take(tx);
    await refreshSubStatus();
    const got = [['board', '結果ボードカスタム'], ['wallpack', '壁紙パック'], ['ultra', 'ウルトラパック']].filter(x => !had[x[0]] && P.owned(W.events, x[0]));
    const gotTxt = got.map(x => x[1]).join('・');
    toast(added || held ? `✅ ${pts(added + held)}を足したよ${heldNote(held)}${got.length ? '・' + gotTxt + 'を戻したよ' : ''}` : got.length ? `✅ ${gotTxt}を戻したよ` + (got.some(x => unlockReads(x[0])) ? '' : '（解放はこれから読み込むレースの数で）') : '✅ Appleと合わせたよ（足すものはなかったよ）', 4600);
  }
  async function refreshSubStatus() { const r = await iap('status'); subStatus = r && r.ok ? r : null; paintPoints(); }

  // ---------- 使う：読み込み（200P）・読み直し 0P ----------
  const READ_WHAT = r => `読み込み ${r.date ? dayOf(r.date) : ''}${r.venue ? ' ' + r.venue : ''}${r.r ? ' ' + r.r + 'R' : ''}`.trim();
  function charge(amount, what) {
    ensure(amount);
    const next = P.spend(W.events, amount, what, device(), NOW());
    if (!next) return false;
    W.events = next; return true;
  }
  function keepPaid() { if (W.paid.length > 400) W.paid = W.paid.slice(-300); }
  // 返り値：{ ok, charged, free: 'session'|'same'|null, pid } か { ok:false, need, have }
  // 第4.251版（まさちゃん 11/29 22:58「読み込むごとにユーザーのポイントを消費するからレース判定はミスがない仕組みにして！」）：
  //   この 読み込みで ポイントを 使うか（readCharge と 同じ 見分け方・何も かえない）。src.html が 判定に いる 項目が 読めなかった ときに、使う 前に 聞く ために 使う
  //   → { charge：使うか, cost：使う ポイント }
  async function readWill(o) {
    await walletReady;
    try { const r = await readCharge(o, true); return { charge: !!r.charge, cost: r.cost || 0 }; } catch (e) { return { charge: true, cost: P.COST.read }; }
  }
  async function readCharge(o, dry) {
    await walletReady;
    const form = o.form || {}, d = o.ocr || {};
    // 読んだ画像に レース名・発走時刻が なければ、いまの入力のものを使う。ただし 別のレース（日付・開催場・R のどれかがちがう）を読んだときは引きつがない（同じレースの見分けをまちがえないため）
    const sameAsForm = (!d.r || !form.r || +d.r === +form.r) && (!d.date || !form.date || d.date === form.date) && (!d.venue || !form.venue || P.vnorm(d.venue) === P.vnorm(form.venue));
    const race = { date: d.date || form.date || '', venue: String(d.venue || form.venue || ''), r: +(d.r || form.r) || 0, rname: d.rname || (sameAsForm ? form.rname : '') || '', start: d.start || (sameAsForm ? form.start : '') || '', dist: +(d.dist || form.dist) || 0 };
    const stamp = e => { Object.assign(e, { date: e.date || race.date, venue: e.venue || race.venue, r: e.r || race.r, rname: e.rname || race.rname, start: e.start || race.start, dist: e.dist || race.dist, last: new Date().toISOString() }); };
    // 第4.212版（まさちゃん 2026/11/23 10:12「⑦単勝5連勝も、1レースごとに400P消費するようにして！」）：5連の 予想も 1レースごとに（ふつうの 読み込みと 同じ 400P・同じ 見分け方）。
    //   前は 1つの 予想（同じ 日）で 200P ＝ その 日は 5連の 入力の 中なら 何レース 読んでも 0P だった（paid の w5＝'w5:<日付>'：もう 使わない。前の 版の ぶんは 見ない）。
    //   ・5連の ○レース目（o.w5.n：1〜5。アプリを 作る ときに src.html の 呼び出しに 足す：app_target.py）は、ふつうの 入力の「読み込みの しるし（pid）」の かわりに、
    //     その ○レース目に 入れた 読み込み（paid の ws＝'w5:<日付>:<何レース目>'）を おぼえる。同じ レースの 読み直しは 0P・別の レースを 入れたら 400P（しるしは 新しい 読み込みへ）
    //   ・読み込み（paid）は ふつうの 読み込みと 同じ もの ＝ 同じ レースは どちらで 読んでも 1回 だけ 400P（先に ふつうに 読んだ レースを 5連に 入れても、その 逆でも 0P）
    //   ・5連の 入力の 中の 読み込みは 今まで どおり 壁紙パック・結果ボードカスタムの 数には 数えない
    const slot = o.w5 ? 'w5:' + (o.w5.date || 'x') + ':' + Math.max(0, Math.min(9, Math.round(+o.w5.n || 0))) : '';
    const pid0 = slot ? ((W.paid.find(e => e && e.ws === slot) || {}).pid || '') : (form.pid || '');
    const tag = e => { if (!slot) return; W.paid.forEach(x => { if (x && x !== e && x.ws === slot) delete x.ws; }); e.ws = slot; };
    // 第4.140版（まさちゃん 11/10 14:22「きびしくする（人気の並びが前とぜんぜん違ったら200P。同じレースの読み直しは0Pのまま）これで！」）：
    //   読み直し（0P）は、読んだ 単勝の 表（o.rows）が 前に 読んだ 表（paid の fp）と「ぜんぜん ちがう」（P.fpDiff）と 別の レース＝400P（第4.212版：200P → 400P）。
    //   前は 画像に 日付・R が 写って いないと 入力の 日付・R で 同じ レースと 見て いた ので、切り取った 画像なら 別の レースも 0P で 読めた。
    //   ・くらべられない とき（どちらかに 単勝の 表が ない・頭数が 少ない）は 前と 同じ（入力の 日付・R で 見る）
    //   ・別の レースと して 読んだ 読み込みには nk（レースが まだ わからない）。日付・R で さがす ときは 出さない（その 入力の 読み込みの しるし pid で だけ 見つかる）。
    //     入力の 日付・R を 直して 同じ 画像を 読み直す か、記録を 保存する（countRace）と、その レースの 読み込みに なる
    const fp = P.raceFp(o.rows);
    const judged = e => !!(e.fp && fp), bodyDiff = e => judged(e) && P.fpDiff(e.fp, fp);
    const free = async (e, how) => { if (dry) return { charge: false, cost: 0 }; stamp(e); if (fp) e.fp = fp; tag(e); await save(); return { ok: true, charged: false, free: how, pid: e.pid }; };
    let diff = false;
    if (pid0) {
      const cur = W.paid.find(e => e.pid === pid0);
      if (cur && !cur.w5) {
        const keyOK = !race.r || P.sameRace(cur, race) || !cur.r;
        if (keyOK && !bodyDiff(cur)) return free(cur, 'session');
        // 入力の 日付・R を 直して、同じ 表を 読み直した（画像に R は 写って いない・オッズの 数が ほぼ 同じ＝同じ 画像）→ 同じ 読み込み。その 読み込みの レースを 入力に 合わせる。
        //   「ほぼ 同じ」は きびしく 見る（8割 以上 同じ 数）：人気の 順が にて いる だけ では 合わせない（次の レースを たまたま 0P に しない）
        if (!keyOK && !(+d.r) && judged(cur) && P.fpShare(cur.fp, fp) >= 0.8 && race.date && race.r) {
          if (dry) return free(cur, 'session');
          Object.assign(cur, { date: race.date, venue: race.venue || cur.venue || '', r: race.r, rname: race.rname || '', start: race.start || '', dist: race.dist || cur.dist || 0 }); delete cur.nk;
          return free(cur, 'session');
        }
        if (keyOK) diff = true;
      }
    }
    const sameKey = W.paid.filter(e => e && !e.w5 && !e.nk && e.pid !== pid0 && P.sameRace(e, race)).reverse();      // 新しい 順
    const hit = sameKey.find(e => !bodyDiff(e));
    if (hit) return free(hit, 'same');
    if (sameKey.length) diff = true;
    const cost = slot ? P.COST.w5 : P.COST.read;
    if (dry) return { charge: true, cost };
    if (!charge(cost, slot ? ('単勝5連勝の' + READ_WHAT(race)).trim() : READ_WHAT(race))) return { ok: false, need: cost, have: total() };      // 第4.272版：履歴の 名前は アプリの 言い方（前は「5連の予想の」）
    const e = { pid: newId(), at: new Date().toISOString() }; stamp(e); if (fp) e.fp = fp; if (diff) e.nk = 1; W.paid.push(e); keepPaid(); tag(e);
    const bu = slot ? null : boardRead(), pk = slot ? 0 : packRead();
    await save();
    if (bu) boardEmit('unlock', { item: bu.id, no: bu.no });
    if (pk) packEmit('unlock', { no: pk });
    return { ok: true, charged: true, free: null, pid: e.pid, diff };      // diff＝同じ 日付・R の 読み込みは あったが、中身が ぜんぜん ちがった（別の レースと して 400P）
  }

  // ---------- 結果ボードカスタム（第4.91版）----------
  function boardEmit(phase, d) { try { document.dispatchEvent(new CustomEvent('tengel:board', { detail: Object.assign({ phase }, d || {}) })); } catch (e) { /* なし */ } }
  // 買い切り（結果ボードカスタム・壁紙パック）の お知らせ・買った あとに 読み込んだ 数
  function unlockEmit(what, phase, d) { if (what === 'ultra') { ultraEmit(phase, d); return; } if (what === 'bundle') { packEmit(phase, d); boardEmit(phase, d); return; } if (what === 'wallpack') packEmit(phase, d); else boardEmit(phase, d); }
  // 第4.280版：ウルトラパックを 持った・返金で 使えなく なった（着せ替え・トレーニングセンター・カードバトルが 聞く）
  function ultraEmit(phase, d) { try { document.dispatchEvent(new CustomEvent('tengel:ultra', { detail: Object.assign({ phase: phase, owned: !!W && P.ultraOwned(W.events) }, d || {}) })); } catch (e) { /* なし */ } paintAll(); }
  function unlockReads(what) { return what === 'wallpack' ? (W.pack.reads || 0) : what === 'bundle' ? Math.max(W.pack.reads || 0, W.board.reads || 0) : (W.board.reads || 0); }

  // ---------- 壁紙パック（第4.92版）----------
  // tengel:wallpack：phase＝owned（買った・もどした）・unlock（no 枚目を 解放）・refund（返金）。kisekae.js が 選ぶ画面と お知らせを 出す
  function packEmit(phase, d) { try { document.dispatchEvent(new CustomEvent('tengel:wallpack', { detail: Object.assign({ phase }, d || {}) })); } catch (e) { /* なし */ } }
  // 買った あとの 読み込み（200P を 使った 1レース）を 数える。新しく 解放した 枚目（1〜11）を 返す（なければ 0）
  function packRead() {
    if (!W || !P.packOwned(W.events)) return 0;
    const before = P.packUnlocked(W.pack.reads);
    W.pack.reads = (+W.pack.reads || 0) + 1;
    const after = P.packUnlocked(W.pack.reads);
    return after > before ? after : 0;
  }
  function packInfo() {
    const owned = !!W && P.packOwned(W.events), reads = owned ? (W.pack.reads || 0) : 0;
    return { owned, reads, n: owned ? P.packUnlocked(reads) : 0, next: owned ? P.packNext(reads) : null, every: P.WALLPACK.every, total: P.WALLPACK.n };
  }
  const packN = () => packInfo().n;
  // 第4.113版：的中の とき（selHit）・ハズレの とき（selMiss）の 2つ。'none'＝なし・''＝まだ 選んで いない（つぎに 解放した 飾りを そのまま 使う）
  const BSLOT = { hit: 'selHit', miss: 'selMiss' };
  // 結果ボードカスタムの n0 → n1 枚を 解放した：まだ 選んで いない 所に つける（points.js の boardOpen）。解放した ボードを 返す
  function boardOpened(n0, n1) {
    const bd = W.board, sel = { hit: bd.selHit, miss: bd.selMiss }, got = P.boardOpen(sel, n0, n1);
    bd.selHit = sel.hit; bd.selMiss = sel.miss;
    return got;
  }
  // 買った あとの 読み込み（ポイントを 使った 1レース）を 数える。新しく 解放した ボードを 返す（なければ null）
  function boardRead() {
    if (!W || !P.boardOwned(W.events)) return null;
    const bd = W.board, before = P.boardUnlocked(bd.reads);
    bd.reads = (+bd.reads || 0) + 1;
    const got = boardOpened(before, P.boardUnlocked(bd.reads));
    return got.length ? got[got.length - 1] : null;
  }
  // 第4.329版：owned・reads・n・next＝結果ボードカスタム（買い切りの 10枚）の 進み具合。list＝35枚 ぜんぶ（has＝使える・buyable＝ポイントで 解放できる）・count＝解放した 枚数
  function boardInfo() {
    const owned = !!W && P.boardOwned(W.events), bd = (W && W.board) || { reads: 0, selHit: '', selMiss: '', streak: 0, mstreak: 0 }, ev = W ? W.events : [];
    const pick = id => (P.boardKnown(id) ? id : ''), list = P.BOARD_ITEMS.map(x => Object.assign({}, x, { has: P.boardHas(ev, bd.reads, x.id), buyable: P.boardBuyable(ev, x.id) }));
    return { owned, reads: owned ? bd.reads : 0, n: owned ? P.boardUnlocked(bd.reads) : 0, total: P.BOARD_PACK.length, every: P.BOARD.steps[0][1], next: owned ? P.boardNext(bd.reads) : null, ultra: !!W && P.ultraOwned(ev),
      selHit: pick(bd.selHit), selMiss: pick(bd.selMiss), streak: bd.streak || 0, mstreak: bd.mstreak || 0, list, count: list.filter(x => x.has).length };
  }
  // いま 結果に 出す ボード（kind＝結果の 種類：'miss'＝ハズレの 所・ほか＝的中の 所。解放ずみで 選んで いる もの）。なし なら ''
  function boardActive(kind) { return W ? P.boardActive({ hit: W.board.selHit, miss: W.board.selMiss }, W.events, W.board.reads, kind) : ''; }
  // 選ぶ（kind：'hit'＝的中の とき・'miss'＝ハズレの とき・'both'＝両方／id：'none'＝いつもの〈壁紙の ボード〉）
  async function boardSelect(id, kind) {
    await walletReady;
    if (id !== 'none' && !P.boardHas(W.events, W.board.reads, id)) return false;
    (kind === 'both' ? ['hit', 'miss'] : [P.boardSlot(kind)]).forEach(k => { W.board[BSLOT[k]] = id; });
    await save(); boardEmit('select', { item: id, kind: kind === 'both' ? 'both' : P.boardSlot(kind) });
    return true;
  }
  // ポイントで 解放する（値段は 表：下の unlock）。解放したら 的中と ハズレの 両方に 付ける
  async function boardBuy(id) {
    const it = P.boardItem(id); if (!it || !(it.price > 0)) return false;
    if (!(await unlock(P.boardKey(id), it.price))) return false;
    await boardSelect(id, 'both'); boardEmit('buy', { item: id });
    return true;
  }
  // 連続的中：結果を 決めた レース（同じ レースは 1回）。どれか 1つの 券種が 的中なら +1・全部 ハズレなら 0。
  //   第4.121版：続けて ハズレた 数（mstreak）も 数える（ハズレで +1・的中で 0）。返り値：的中なら 連続的中の 数・ハズレなら 続けて ハズレた 数
  //   （src.html が 演出の spec.streak に 渡す → 結果ボードの 色：第4.329版・rboard.js の vOf）
  async function boardResult(id, hit) {
    await walletReady;
    const bd = W.board, key = String(id || '');
    if (key && bd.res.includes(key)) return hit ? bd.streak : bd.mstreak;
    bd.streak = hit ? (+bd.streak || 0) + 1 : 0;
    bd.mstreak = hit ? 0 : (+bd.mstreak || 0) + 1;
    if (key) { bd.res.push(key); if (bd.res.length > 400) bd.res = bd.res.slice(-300); }
    await save();
    return hit ? bd.streak : bd.mstreak;
  }

  // ---------- ミッション：記録したレースを数える ----------
  async function countRace(b) {
    await walletReady;
    if (!b || b.kind === 'win5') return false;
    const key = P.raceKey(b); if (!key || W.counted[key]) return false;
    // 第4.139版（抜け穴を ふさぐ）：200P の 読み込み 1回で 数える のは 1レースだけ。
    //   前は「読み込みの しるし（pid）が ついた 記録」なら 日付・R を 手で かえても 別の レースと して 数えた（1回の 読み込みで 何レースでも 数えて ミッションの ポイントを もらえた）。
    //   → その 読み込み（paid）に 数えた レース（ck）を 書く。もう 別の レースを 数えた 読み込みは 使えない
    const cand = W.paid.filter(e => e && !e.w5 && ((b.pid && e.pid === b.pid) || (!e.nk && P.sameRace(e, b))));      // nk（別の レースと して 読んだ 読み込み）は しるし（pid）で だけ
    const pe = cand.find(e => e.ck === key) || cand.find(e => !e.ck);
    if (!pe) return false;
    pe.ck = key;
    if (pe.nk) { Object.assign(pe, { date: b.date, venue: String(b.venue || ''), r: +b.r || pe.r }); delete pe.nk; }      // 第4.140版：その 読み込みの レースは 記録に 合わせる（あとの 読み直しで 見つかる ように）
    W.counted[key] = new Date().toISOString();
    await save();
    const n = countedN(), claim = P.missions(n, W.events).filter(m => m.claimable);
    toast(claim.length ? `🏆 ${n}レース目の記録。受け取れるミッションがあるよ（上の「ミッション」で受け取れるよ）` : `ミッション：記録 ${n}レース目`, 3600);
    return true;
  }
  const countedN = () => W ? Object.keys(W.counted).length : 0;
  // 第4.114版：解放した 結果ボードの 枚数（第4.329版：35枚 ぜんぶの うち）・壁紙の 枚数（帯も 数える）
  const boardMissionN = () => (W ? P.boardCount(W.events, W.board.reads) : 0);
  const wallAllN = () => (W ? P.wallCountAll(W.events, packN()) : 0);
  // 第4.130版：トレーニングセンターの お世話の 合計（tc_launch.js の TCInfo：この 端末の 中・馬が リセット されても 減らない）
  const tcTotal = () => { try { return window.TCInfo ? (window.TCInfo.total() || 0) : 0; } catch (e) { return 0; } };
  // 第4.138版：作った 思い出フィギュアの 数（台帳の figs.items：しまって あっても 数える）
  const figN = () => (W && W.figs && Array.isArray(W.figs.items) ? W.figs.items.length : 0);
  const extraMissions = () => (W ? P.boardMissions(boardMissionN(), W.events).concat(P.wallpMissions(wallAllN(), W.events)).concat(P.tcMissions ? P.tcMissions(tcTotal(), W.events) : []).concat(P.figMissions ? P.figMissions(figN(), W.events) : []) : []);
  async function claim(id) {
    if (/^mission-(board|wallp|tc|fig)-/.test(String(id))) {   // 第4.114版：結果ボードカスタムの 解放の 数・壁紙の 枚数 → ポイント（第4.130版：トレーニングセンターの お世話の 合計も・第4.138版：思い出フィギュアの 数も）
      const m = extraMissions().find(x => x.id === id);
      if (!m || !m.claimable) return;
      if (overCap(m.reward)) { toast(capMsg(m.label, m.reward).replace('使ってからにしてね', '使ってから受け取ってね（ミッションは消えないよ）'), 5200); return; }
      W.events.push(P.rowEvent(m, NOW()));
      await save();
      toast(`🎉 ${m.label}の${pts(m.reward)}を受け取ったよ（合計 ${pts(total())}）`, 4000);
      unlockFx(msRowSel(id), `+${pts(m.reward)}`);
      return;
    }
    if (/^mission-wall-/.test(String(id))) {     // 壁紙のミッション（帯の壁紙・第4弾）
      const wm = P.wallMissions(P.wallCount(W.events, packN()), W.events).find(x => x.id === id);
      if (!wm || !wm.claimable) return;
      P.wallMissionEvents(wm, device(), NOW()).forEach(e => { if (!P.has(W.events, e.id)) W.events.push(e); });
      await save(); paintAll();
      const nb = P.boardItem(wm.theme);      // 第4.329版：おそろいの 結果ボードも 一緒に 使える
      toast(`✅ ${wm.label}を受け取ったよ！設定の「着せ替え」で使えるよ${nb ? `。おそろいの結果ボード「${nb.name}」も使えるよ` : ''}`, 5200);
      unlockFx(msRowSel(id), '受け取り！');
      return;
    }
    const m = P.missions(countedN(), W.events).find(x => x.id === id);
    if (!m || !m.claimable) return;
    if (overCap(m.reward)) { toast(capMsg(m.label, m.reward).replace('使ってからにしてね', '使ってから受け取ってね（ミッションは消えないよ）'), 5200); return; }
    W.events.push(P.missionEvent(m, NOW()));
    await save();
    toast(`🎉 ${m.label}の${pts(m.reward)}を受け取ったよ（合計 ${pts(total())}）`, 4000);
    unlockFx(msRowSel(id), `+${pts(m.reward)}`);
  }
  // 受け取りの 効果を 出す 行：ミッションの 窓（第4.82版）が 開いて いれば その 行・そうでなければ 設定タブの カードの 行
  const msRowSel = id => ($('#msOv') ? `#msOv .msrow[data-mid="${id}"]` : `#setMission .msrow[data-mid="${id}"]`);

  // 解放エフェクト（第4.60版：fx.js の TengelFx.unlock。項目の 上で 金の 輪・つや・粒・「解放！」・チャイム）
  function unlockFx(sel, text) { try { const el = typeof sel === 'string' ? $(sel) : sel; if (el && window.TengelFx && window.TengelFx.unlock) window.TengelFx.unlock(el, { text }); } catch (e) { /* なし */ } }
  // ---------- 解放（Pカスタム） ----------
  const unlocked = key => !!(W && P.unlocked(W.events, key));
  const typeLocked = t => P.ALL_TYPES.includes(t) && !P.FREE_TYPES.includes(t) && !unlocked('type:' + t);
  const slotHasRows = n => { try { return TL.slots.rows(n).length > 0; } catch (e) { return false; } };
  // 第4.123版：テンゲルデータ（1つ目）と マザーデータ①（2つ目）は はじめから。マザーデータ②・③（3・4つ目）は Pカスタムで 解放（15,000P）
  const slotUnlocked = n => +n <= 2 || unlocked('slot:' + n) || slotHasRows(+n);
  const SLOT_LABEL = n => ['', 'テンゲルデータ', 'マザーデータ①', 'マザーデータ②', 'マザーデータ③'][+n] || `マザーデータ${n}`;
  async function unlock(key, cost, opt) {               // opt（第4.321版）：{ off: 50 }＝壁紙チケットで 50%オフ
    await walletReady;
    // 第4.139版（念のため）：券種・マザーデータの 枠の 値段は 表（points.js の COST）から。画面に 書いて ある 数字（data-cost）は 使わない
    if (/^type:/.test(key)) cost = P.COST.type; else if (/^slot:/.test(key)) cost = P.COST.slot;
    else if (/^toy:/.test(key)) { if (!P.toyName(key.slice(4))) return false; cost = P.COST.toy; }      // 第4.212版：おもちゃ（決まった 2つ だけ・値段は 表から）
    else if (/^rb:/.test(key)) { const it = P.boardItem(key.slice(3)); if (!it || !P.boardBuyable(W.events, it.id)) return false; cost = it.price; opt = null; }      // 第4.329版：結果ボード（ポイントの ものだけ・ウルトラパックの ものは 持って いる 人だけ・値段は 表から・チケットは 使えない）
    cost = Math.max(0, Math.round(+cost || 0));
    ensure(cost);
    const next = P.unlock(W.events, key, cost, device(), NOW(), opt || null);
    if (!next) return false;
    W.events = next; await save(); return true;
  }

  // ---------- 画面：設定タブのカード ----------
  function css() {
    if ($('#ptCss')) return;
    const st = document.createElement('style'); st.id = 'ptCss';
    st.textContent = '#setPoints .ptbal,#ptOv .ptbal{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}#setPoints .ptbig,#ptOv .ptbig{font-family:var(--font-display);font-size:34px;line-height:1.1}'
      + '#setPoints .ptbig small,#ptOv .ptbig small{font-size:16px;margin-left:2px}#setPoints .ptsub,#ptOv .ptsub{font-size:12.5px;color:var(--muted)}'
      + '.ptbk{display:grid;gap:6px;margin-top:8px}.ptbk>div{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 12px;border-radius:10px;background:var(--surface-2);border:1px solid var(--line)}'
      + '.ptbk span{display:flex;flex-direction:column;font-weight:700;font-size:13.5px}.ptbk small{font-size:11px;font-weight:400;color:var(--muted)}.ptbk b{font-family:var(--font-mono);font-size:16px;white-space:nowrap}'
      + '.ptlist{display:grid;gap:8px;margin-top:10px}.ptitem{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:10px 12px;background:var(--surface-2)}'
      + '.ptitem.on{border-color:var(--ok);background:var(--ok-bg)}.ptitem .pn{font-weight:700}.ptitem .pd{font-size:12px;color:var(--muted)}.ptitem .pp{font-family:var(--font-mono);font-weight:700;white-space:nowrap}'
      + '.ptitem.cf{grid-template-columns:minmax(0,1fr)}.ptitem.cf>.row .btn{flex:1 1 auto}.ptitem.cf>.row [data-pt=unlock2]{display:block;white-space:normal;line-height:1.4;text-align:center}.ptitem .ptnow{display:inline-block}'
      + '.pthist{margin:8px 0 0;padding:0;list-style:none;font-size:12.5px}.pthist li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;padding:5px 0;border-top:1px solid var(--line)}.pthist .plus{color:var(--ok);font-weight:700}.pthist .minus{color:var(--bad)}'
      + '.ptnote{font-size:12px;color:var(--muted);margin:6px 0 0}'
      // 第4.280版：ウルトラパックの 札
      + '.ptultra{margin-top:10px;border:2px solid #d9a443;border-radius:14px;padding:10px 12px;background:linear-gradient(135deg,rgba(255,214,120,.16),rgba(150,90,230,.12))}.ptultra.on{border-color:var(--line)}'
      + '.ptultra .uth{display:flex;align-items:center;justify-content:space-between;gap:8px}.ptultra .uth b{font-size:16px}.ptultra .uth .pp{font-weight:800;font-size:15px}'
      + '.ptultra .utl{margin:8px 0 6px;padding-left:1.2em;font-size:13px;line-height:1.6}.ptultra .utl small{display:block;font-size:11.5px;color:var(--muted)}'
      + '.ptultra .utb{display:flex;flex-wrap:wrap;gap:4px 6px;align-items:center;font-size:12px;margin:4px 0 8px}.ptultra .utb b{font-size:12.5px;margin-right:2px}.ptultra .utb span{border:1px solid #d9a443;border-radius:999px;padding:1px 8px;background:rgba(255,214,120,.14)}'
      + '.ptlegal a,.ptlegal .ptlink{display:inline-block;padding:5px 0;color:var(--A);font:inherit;font-weight:700;text-decoration:underline;text-underline-offset:2px}'      // 第4.257版：利用規約・プライバシーポリシー
      + '.ptlegal .ptlink{-webkit-appearance:none;appearance:none;background:none;border:0;margin:0;cursor:pointer;line-height:inherit}'
      + '#ptLegal{z-index:90}'      // ポイントの お知らせ（#ptNote：72）・その 上の 知らせ（80）より 上
      + '.ptlegalbox{font-size:13px;line-height:1.75}.ptlegalbox h3{font-size:13.5px;margin:12px 0 4px}.ptlegalbox p{margin:0 0 8px}.ptlegalbox ul{margin:6px 0 8px;padding-left:1.2em}.ptlegalbox li{margin:3px 0}.ptlegalbox a{color:var(--A)}'
      + '.msrow{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}.msrow:first-child{border-top:0}.msrow .mn{font-weight:700}.msrow .md{font-size:12px;color:var(--muted)}.msrow .bar{height:6px;border-radius:3px;background:var(--surface-2);overflow:hidden;margin-top:4px}.msrow .bar i{display:block;height:100%;background:var(--lamp)}'
      + '.tabbar button{position:relative}.tabbar button .tbdg{position:absolute;top:6px;right:calc(50% - 20px);width:9px;height:9px;border-radius:50%;background:var(--bad);box-shadow:0 0 0 2px var(--surface)}'
      + '.bettypes button.lock{opacity:.55;background:var(--surface-2)}.bettypes button.lock::after{content:"🔒";font-size:11px;margin-left:3px}'
      + '.slotchip.lock,.slotrow.lock .sr-name b::after{opacity:.9}.slotrow.lock .sr-name b::after{content:"　🔒"}'
      + '#gate{position:fixed;inset:0;z-index:70;display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch;background:var(--night);color:var(--night-ink);font-family:var(--font-body);font-size:14px;line-height:1.6;letter-spacing:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:calc(env(safe-area-inset-top,0px) + 28px) 20px calc(env(safe-area-inset-bottom,0px) + 24px)}'
      + '#gate .glogo{font-family:var(--font-display);font-size:40px;letter-spacing:.06em;text-align:center;margin:8px 0 2px}#gate .glogo em{font-style:normal;color:var(--lamp);font-family:var(--font-mark)}#gate .gsub{text-align:center;font-size:13px;opacity:.8;margin:0 0 18px}'
      + '#gate .gsec{background:rgba(243,240,230,.08);border:1px solid rgba(243,240,230,.18);border-radius:12px;padding:12px 14px;margin:0 0 12px;max-width:560px;width:100%;align-self:center}#gate .gsec h3{margin:0 0 6px;font-size:14.5px;color:var(--lamp)}#gate .gsec ul{margin:0;padding-left:1.2em;font-size:13.5px;line-height:1.7}#gate .gsec li{margin:2px 0}'
      + '#gate .gbtn{display:block;width:100%;max-width:560px;margin:8px auto 0;padding:14px;border-radius:12px;border:0;background:var(--lamp);color:#1C1300;font-size:17px;font-weight:700;cursor:pointer}'
      + '#gate.splash{justify-content:center;align-items:center;text-align:center}#gate.splash .gline{font-size:14px;opacity:.9;margin-top:10px}#gate.splash .gtap{font-size:12px;opacity:.6;margin-top:30px}'
      + '#gate.fade{opacity:0;transition:opacity .35s}@media (prefers-reduced-motion: reduce){#gate.fade{transition:none}}'
      + 'html.gateon{overflow:hidden}';
    document.head.appendChild(st);
  }
  function cards() {
    const set = $('#v-set'); if (!set || $('#setPoints')) return;
    css();
    const mk = (id, h2) => { const c = document.createElement('div'); c.className = 'card setsec'; c.id = id; c.innerHTML = `<h2>${h2}</h2><div class="ptbody"></div>`; return c; };
    const a = mk('setPoints', 'ポイント'), b = mk('setCustom', 'Pカスタム'), c = mk('setMission', 'ミッション');
    const first = set.firstChild;
    set.insertBefore(a, first); set.insertBefore(b, first); set.insertBefore(c, first);
    a.style.marginBottom = b.style.marginBottom = c.style.marginBottom = 'var(--gap)';
    set.addEventListener('click', onClick);
    paintAll();
  }
  const bal = () => B();
  // 所持ポイント（合計 → 内わけ：買ったP（パック）・サブスクのP・もらったP。まさちゃん「自分のポイントが、購入したポイントが何ポイントで、サブスクでもらった何ポイントかわかるようにして！」）
  function balanceHtml(b) {
    const lots = b.lots.filter(L => !L.expired && L.remain > 0).sort((x, y) => Date.parse(x.expires) - Date.parse(y.expires));
    // 第4.139版（まさちゃん 11/10 11:46「ポイントの詳細は ・購入ポイント ・サブスクポイント ・獲得ポイント の3つ」「ポイントの上限は、99999までにして！」）：
    //   内わけの 名前を かえた（前は 買ったP・サブスクのP・もらったP）・上限の 行を 足した
    let h = `<div class="ptbal"><span class="ptbig">${yen(b.total)}<small>P</small></span><span class="ptsub">今使えるポイント（3つの合計）</span></div>`;
    h += `<div class="ptbk"><div><span>購入ポイント<small>パック・期限なし</small></span><b>${pts(b.paid_pack)}</b></div>`
      + `<div><span>サブスクポイント<small>届いた日から30日</small></span><b>${pts(b.paid_sub)}</b></div>`
      + `<div><span>獲得ポイント<small>初めてのプレゼント・ミッション</small></span><b>${pts(b.free)}</b></div></div>`;
    h += `<p class="ptnote ptcap">ポイントは合計<b>${pts(P.CAP)}</b>まで持てるよ（${b.total >= P.CAP ? '今いっぱい。使うとまた入るよ' : `あと${pts(P.room(b.total))}入るよ`}）</p>`;
    const hd = holdN();      // 第4.139版：あずかりポイント（上限を こえて 届いた ぶん）
    if (hd) h += `<p class="ptnote pthold">預かりポイント：<b>${pts(hd)}</b>（上限を超えて届いた分。使って減ったら、画面の上の「ミッション」で補充できるよ）</p>`;
    if (lots.length) h += `<p class="ptnote">サブスクポイント：${lots.map(L => `${yen(L.remain)}Pは${dayOf(L.expires)}まで`).join('・')}（届いた日から30日。次の月のPが届いても、期限までは使えるよ）</p>`;
    if (b.lost) h += `<p class="ptnote">期限が切れて消えたサブスクポイント：${yen(b.lost)}P</p>`;
    if (W.gift && W.gift.state === 'already') h += `<p class="ptnote">初めてのプレゼントは、前にこのアプリを入れたときに受け取り済みだよ。</p>`;      // 第4.261版：金額は 書かない（前の 版で もらった 人は 5,000P）
    return h;
  }
  const price = id => { const p = (products || []).find(x => x.id === id); return p ? p.price : `${yen(P.PRODUCTS[id].yen)}円`; };
  // 第4.280版（まさちゃん 2026/12/12 08:24）：ウルトラパックの 札（中身・解放の ポイント・特典・値段）。持って いる ときは「購入済み」
  function ultraHtml() {
    const U = P.ULTRA, own = !!W && P.ultraOwned(W.events);
    // 第4.291版（まさちゃん 2026/12/15 17:45「ここの説明についてる絵文字無くして！」）：札と 購入画面の 説明の 絵文字（🎁🎯🃏🖼）を なくした
    return `<div class="ptultra${own ? ' on' : ''}"><div class="uth"><b>ウルトラパック</b>${own ? '<span class="chip">購入済み</span>' : `<span class="pp">${esc(price(U.product))}</span>`}</div>`
      + `<ul class="utl"><li>トレーニングセンターに<b>射的抽選</b>を追加</li><li>TENGERカードバトルに<b>新弾パック「五宝の覚醒」</b>を追加</li>`
      + `<li><b>新しい壁紙6種類</b>を追加（初めは鍵付き。ポイントで1つずつ解放・壁紙チケットで${P.TICKET_OFF}%オフ）<small>${U.walls.map(w => `${esc(w[1])} ${pts(w[2])}`).join('・')}</small></li>`
      + `<li><b>壁紙とおそろいの結果ボード6枚</b>を追加（ポイントで1つずつ解放）<small>${P.BOARD_ITEMS.filter(x => x.how === 'ultra').map(x => `${esc(x.name)} ${pts(x.price)}`).join('・')}</small></li></ul>`
      + `<div class="utb"><b>購入特典</b><span>壁紙チケット×${U.wallTickets}</span><span>${pts(U.points)}</span>${U.ct.map(([x, n]) => `<span>バトルコイン増幅チケット ×${x}（${n}枚）</span>`).join('')}</div>`
      + (own ? '' : '<div class="row"><button class="btn primary" type="button" data-pt="ulbuy">買う</button></div>')      // ポイントの パックの「buy」と 分ける // 第4.285版（まさちゃん 12/13 09:44「ボード着せ替えを左に寄せて…購入を復元、配置できない？できるならその1箇所でいいよ！」）：購入を復元は 判定タブの 上の 1か所（tc/tc_launch.js の #rsBtn）
      + `<p class="ptnote">買い切り（1回の購入でずっと使えるよ）。特典は1回の購入につき1回だけ（入れ直したときの「購入を復元」ではもう一度はもらえないよ）</p></div>`;
  }
  // 第4.294版（7,800P・33,000P を 足した）：ストアから パックが 届いて いる ときは、届いた パック だけ 出す（App Store Connect に まだ ない パックで「買えなかった」に ならない ように）。
  //   パックが 1つも 届いて いない（読めない・オフライン・Web の ため し）ときは 前と 同じ ぜんぶ（値段は めやす）
  const shopPacks = () => { const got = (products || []).filter(x => x && x.kind === 'pack').map(x => x.id), has = P.PACKS.filter(id => got.includes(id)); return has.length ? has : P.PACKS.slice(); };
  // パック（買う）の 一覧
  function packsHtml() {
    const list = shopPacks();
    let h = ultraHtml() + `<div class="ptlist">${list.map(id => { const Pd = P.PRODUCTS[id]; return `<div class="ptitem"><div><div class="pn">${esc(Pd.name)}</div><div class="pd">${yen(Pd.points)}P（期限なし）</div></div><div class="row"><span class="pp">${esc(price(id))}</span><button class="btn primary" type="button" data-pt="buy" data-id="${id}"${overCap(Pd.points) ? ' disabled title="上限を超えるので買えないよ"' : ''}>買う</button></div></div>`; }).join('')}</div>`;
    if (list.some(id => overCap(P.PRODUCTS[id].points))) h += `<p class="ptnote">⚠️ ポイントは合計${pts(P.CAP)}まで。足すと超えるパックは買えないよ（今 ${pts(total())}・あと${pts(P.room(total()))}）</p>`;
    h += prodErr ? `<p class="ptnote">⚠️ ${esc(prodErr)}。値段は税込のめやす。買うときはApp Storeの表示が正しいよ</p>` : '';
    return h;
  }
  // サブスクの 一覧（加入中・次の 更新）
  function subsHtml() {
    const active = (subStatus && subStatus.active) || [];
    let h = `<div class="ptlist">${P.SUBS.map(id => { const Pd = P.PRODUCTS[id], on = active.find(x => x.product === id); return `<div class="ptitem${on ? ' on' : ''}"><div><div class="pn">${esc(Pd.name)}${on ? '　<span class="chip">加入中</span>' : ''}</div><div class="pd">毎月 ${yen(Pd.points)}P${Pd.bonus ? `（うち ${yen(Pd.bonus)}Pおまけ）` : ''}・届いた日から30日使えるよ${on && on.expires ? `・次の更新 ${dayOf(on.expires)}${on.willRenew === false ? '（更新しない）' : ''}` : ''}</div></div><div class="row"><span class="pp">月 ${esc(price(id))}</span>${on ? '' : `<button class="btn primary" type="button" data-pt="buy" data-id="${id}"${overCap(Pd.points) ? ' disabled title="上限を超えるので始められないよ"' : ''}>始める</button>`}</div></div>`; }).join('')}</div>`;
    if (P.SUBS.some(id => !active.find(x => x.product === id) && overCap(P.PRODUCTS[id].points))) h += `<p class="ptnote">⚠️ ポイントは合計${pts(P.CAP)}まで。足すと超えるプランは始められないよ（今 ${pts(total())}・あと${pts(P.room(total()))}）。加入中のプランのポイントは、上限でも届くよ</p>`;
    h += `<p class="ptnote">無料トライアルはないよ。プランの変更・解約は、端末の「設定」→ Apple ID → サブスクリプション。解約しても、届いたPは期限（30日）まで使えるよ。</p>`;
    const L = legalLinks();
    h += `<p class="ptnote ptlegal">サブスクは1か月ごとに自動で更新されるよ（今の期間が終わる24時間前までに解約すれば、次の月は払わないよ）。<br>${L.eula ? `<a href="${esc(L.eula)}" target="_blank" rel="noopener">利用規約（EULA）</a>・` : ''}<button type="button" class="ptlink" data-pt="privacy">プライバシーポリシー</button></p>`;
    h += prodErr ? `<p class="ptnote">⚠️ ${esc(prodErr)}</p>` : '';
    return h;
  }
  // 第4.257版（まさちゃん 2026/12/01 23:43「やって！」＝サブスクの 所に「利用規約」と「プライバシーポリシー」の リンクを 足す）：
  //   自動更新の サブスクが ある アプリは、アプリの 中に 利用規約（EULA）と プライバシーポリシーへの 使える リンクが いる（App Store の 審査 3.1.2）。
  //   ・サブスクの 一覧（subsHtml：ポイントの 窓・設定タブの ポイント・ポイントの お知らせ）の 下に 自動更新の 説明と 2つの リンク
  //   ・利用規約：Apple の 標準の 利用規約（EULA）の ページ（legal/build_legal.py の links.eula：Safari で 開く＝TengelWebView.swift が 外の ページを 外で 開く）
  //   ・プライバシーポリシー：設定タブの「このアプリについて」と 同じ 文（window.__ABOUT.privacy）を その場で 重ねて 開く（電波が なくても 読める・公開ページが あれば「Webで見る」も）
  function legalLinks() { return (window.__ABOUT && window.__ABOUT.links) || {}; }
  let lgPrev = null;
  function privacyOpen() {
    if ($('#ptLegal')) return;
    const A = window.__ABOUT || {}, L = legalLinks();
    const ov = document.createElement('div'); ov.id = 'ptLegal'; ov.className = 'tgov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'プライバシーポリシー');
    ov.innerHTML = '<div class="msh"><h2>プライバシーポリシー</h2><span class="msn"></span><button class="btn" type="button" data-lg="close">閉じる</button></div>'
      + `<div class="msb"><div class="card setsec ptlegalbox">${A.privacy || '<p>設定タブの「このアプリについて」で見られるよ。</p>'}`
      + `${L.privacy ? `<p><a href="${esc(L.privacy)}" target="_blank" rel="noopener">Webで見る</a></p>` : ''}${L.eula ? `<p><a href="${esc(L.eula)}" target="_blank" rel="noopener">利用規約（EULA）</a></p>` : ''}</div></div>`;
    ov.addEventListener('click', e => { const c = e.target.closest('[data-lg]'); if (c && c.dataset.lg === 'close') privacyClose(); });
    lgPrev = document.activeElement;
    document.documentElement.classList.add('mson'); document.body.appendChild(ov);
    document.addEventListener('keydown', lgKey, true);
    try { $('[data-lg=close]', ov).focus({ preventScroll: true }); } catch (e) { /* なし */ }
  }
  function lgKey(e) { if (e.key === 'Escape' && $('#ptLegal')) { e.preventDefault(); e.stopPropagation(); privacyClose(); } }      // 下の 窓（ポイントの 窓・お知らせ）は 閉じない
  function privacyClose() {
    const ov = $('#ptLegal'); if (!ov) return;
    ov.remove(); document.removeEventListener('keydown', lgKey, true); if (!$('.tgov')) document.documentElement.classList.remove('mson');
    const f = lgPrev; lgPrev = null; if (f && f.isConnected && f.focus) { try { f.focus({ preventScroll: true }); } catch (e) { /* なし */ } }
  }
  function paintPoints() {
    const box = $('#setPoints .ptbody'); if (!box || !W) return;
    const b = bal(), ui = paintPoints.ui || (paintPoints.ui = { show: '' });
    let h = balanceHtml(b);
    h += `<div class="row" style="margin-top:10px"><button class="btn primary" type="button" data-pt="show" data-v="buy" aria-pressed="${ui.show === 'buy'}">ポイントを買う</button><button class="btn" type="button" data-pt="show" data-v="sub" aria-pressed="${ui.show === 'sub'}">サブスク</button><button class="btn ghost" type="button" data-pt="show" data-v="hist" aria-pressed="${ui.show === 'hist'}">詳しく</button></div>`;
    h += `<p class="hint">1レースの読み込み（画像の読み取りから判定まで）に<b>${pts(P.COST.read)}</b>使うよ。同じレースを読み直すときは0P。買ったポイントから先に使うよ（サブスクポイント → 購入ポイント → 獲得ポイント）。</p>`;
    // 第4.291版（まさちゃん 2026/12/15 17:45「ポイントを買う、サブスク、詳しく、のところタップしたらその項目までスクロールするようにして！」）：開いた 項目を #ptShow に 入れて、押したら そこへ 動かす（ptShowGo）
    if (ui.show) h += `<div class="ptshow" id="ptShow" data-v="${ui.show}">`;
    if (ui.show === 'buy') {
      h += packsHtml();
    } else if (ui.show === 'sub') {
      h += subsHtml();
    } else if (ui.show === 'hist') {
      const ev = W.events.filter(e => e && !e.cd).sort((x, y) => (x.kind === 'carry') - (y.kind === 'carry') || Date.parse(y.last || y.at) - Date.parse(x.last || x.at)).slice(0, 60);      // 第4.212版：まとめた 行（carry）は いちばん 下・まとめた 行に 入った しるし（cd）は 出さない
      const ymd = iso => { const d = new Date(iso); return isFinite(d.getTime()) ? `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}` : ''; };
      const carryRow = e => `<li><span>${esc(ymd(e.at))}までの履歴（${yen(e.cnt)}行）は、1行にまとめたよ</span><span class="muted">—</span></li>`;
      // 第4.139版：あずかりポイントから 補充した ぶん（from:'hold'）・届いた ときに あずけた ぶん（held）も わかる ように
      const msLab = e => (/^(rel-)?back-(theme|fig):|^login-|^cbwin-/.test(String(e.id)) ? '' : 'ミッション：') + (e.what || '');      // 第4.230版：カードバトルの 連勝の ポイント cbwin-… も      // 第4.147版：外した 壁紙の ポイントを 返した ぶんは「ミッション：」を つけない（第4.168版：ログインボーナス login-<日付> も）
      const lab0 = e => e.kind === 'purchase' ? `${(P.PRODUCTS[e.product] || {}).name || 'パック'}を買った` : e.kind === 'sub' ? `${(P.PRODUCTS[e.product] || {}).name || 'サブスク'}（${dayOf(e.expires)}まで）` : msLab(e);
      const nm0 = e => e.kind === 'mission' ? msLab(e) : (P.PRODUCTS[e.product] || {}).name || (e.kind === 'sub' ? 'サブスク' : 'パック');
      const lab = e => e.from === 'hold' ? `預かりポイントから補充（${lab0(e)}）` : e.held ? (+e.amount > 0 ? `${lab0(e)}（他に${pts(e.held)}は預かり）` : `${nm0(e)}（${pts(e.held)}は預かり）`) : e.kind === 'purchase' ? `${(P.PRODUCTS[e.product] || {}).name || 'パック'}を買った` : e.kind === 'sub' ? `${(P.PRODUCTS[e.product] || {}).name || 'サブスク'}（${dayOf(e.expires)}まで）` : e.kind === 'gift' ? '初回プレゼント' : e.kind === 'mission' ? msLab(e) : e.kind === 'unlock' ? (/^(fig|tctok):/.test(String(e.what || '')) ? unlockName(e.what) : `解放：${unlockName(e.what)}${e.off ? `（チケットで${e.off}%オフ）` : ''}`) : e.kind === 'refund' ? '返金' : (Array.isArray(e.what) ? e.what.slice(0, 3).join('・') + (e.what.length > 3 ? ` 他${e.what.length - 3 + (e.more || 0)}件` : '') : e.what || '使った');
      h += `<ul class="pthist">${ev.map(e => e.kind === 'carry' ? carryRow(e) : `<li><span>${esc(dayOf(e.last || e.at))} ${esc(lab(e))}</span><span class="${+e.amount > 0 ? 'plus' : 'minus'}">${+e.amount > 0 ? '+' : ''}${yen(e.amount)}P</span></li>`).join('') || '<li><span class="muted">まだ何もないよ</span></li>'}</ul>`;
      h += `<p class="ptnote">買ったポイント（購入＋サブスク）の残り ${yen(b.paid_pack + b.paid_sub)}P・使ったP ${yen(b.used.paid_sub + b.used.paid_pack + b.used.free)}P（うち買ったポイントから${yen(b.used.paid_sub + b.used.paid_pack)}P）</p>`;
      h += `<p class="ptnote">ポイントの履歴は、3年より前の分を自動で1行にまとめるよ（残高・解放したものは変わらないよ）。</p>`;
      h += `<p class="ptnote">「購入を復元」は、判定タブの「壁紙&ボード着せ替え」のとなりにあるよ。買い切りの商品とサブスクの状態をAppleと合わせるよ（もう足したPはもう一度足さないよ）。</p>`;      // 第4.285版（まさちゃん 12/13 09:44「ボード着せ替えを左に寄せて…購入を復元、配置できない？できるならその1箇所でいいよ！」）：購入を復元は 判定タブの 上の 1か所（tc/tc_launch.js の #rsBtn）
    }
    if (ui.show) h += '</div>';
    h += `<div class="banner warn">⚠️ <b>アプリを消すと、ポイント・解放したもの・記録はすべて消えて、戻せません。</b>ポイントはこの端末の中だけに入っているよ（他の端末には同期しないよ）。</div>`;
    box.innerHTML = h;
    paintPointsOv();
  }
  // ---------- ポイントの 窓（第4.84版・まさちゃん「このポイントの欄タップしたら、所持ポイントの確認と、ポイント&サブスクの購入選択画面が出てくるようにして！」）：
  //   上の帯の 所有ポイント（と「ポイントを買う」の ボタン）を 押すと 開く。所持ポイント・ポイントを 買う（パック）・サブスク を 1つの 窓に。履歴・復元は 設定タブの ポイントの「詳しく」へ ----------
  const COIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M14.5 9.5a2.5 2.5 0 0 0-2.5-1.5c-1.7 0-2.5 1-2.5 2s.8 1.7 2.5 2 2.5 1 2.5 2-.8 2-2.5 2a2.5 2.5 0 0 1-2.5-1.5M12 6.5V8M12 16v1.5"/></svg>';
  function paintPointsOv() {
    const ov = $('#ptOv'); if (!ov || !W) return;
    const b = bal();
    $('.msn', ov).textContent = `合計 ${pts(b.total)}`;
    $('#ptBal', ov).innerHTML = balanceHtml(b) + `<p class="hint" style="margin:8px 0 0">1レースの読み込み（画像の読み取りから判定まで）に<b>${pts(P.COST.read)}</b>使うよ。同じレースを読み直すときは0P。買ったポイントから先に使うよ（サブスクポイント → 購入ポイント → 獲得ポイント）。</p>`;
    $('#ptBuy', ov).innerHTML = packsHtml();
    $('#ptSub', ov).innerHTML = subsHtml();
  }
  let ptPrev = null;
  function openPoints() {
    if (!W || $('#ptOv')) return;
    const ov = document.createElement('div'); ov.id = 'ptOv'; ov.className = 'tgov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'ポイント');
    ov.innerHTML = `<div class="msh"><h2>${COIN}ポイント</h2><span class="msn"></span><button class="btn" type="button" data-ms="close">閉じる</button></div>`
      + '<div class="msb"><div class="card setsec" id="ptDetail"><h2>ポイントの詳細</h2><div class="ptbody" id="ptBal"></div></div>'
      + '<div class="card setsec"><h2>ポイントを買う（パック・期限なし）</h2><div class="ptbody" id="ptBuy"></div></div>'
      + '<div class="card setsec"><h2>サブスク（毎月届く）</h2><div class="ptbody" id="ptSub"></div></div>'
      + '<div class="row" style="margin:0 0 8px"><button class="btn ghost" type="button" data-ms="hist">ポイントの履歴（設定タブ）</button></div>'
      + '<div class="banner warn">⚠️ <b>アプリを消すと、ポイント・解放したもの・記録はすべて消えて、戻せません。</b>ポイントはこの端末の中だけに入っているよ（他の端末には同期しないよ）。</div></div>';
    ov.addEventListener('click', e => { const c = e.target.closest('[data-ms]'); if (c && c.dataset.ms === 'close') { closePoints(); return; } if (c && c.dataset.ms === 'hist') { closePoints(); goSettings('points', 'hist'); return; } onClick(e); });
    ptPrev = document.activeElement;
    document.documentElement.classList.add('mson'); document.body.appendChild(ov);
    paintPointsOv();
    try { $('[data-ms=close]', ov).focus({ preventScroll: true }); } catch (e) { /* なし */ }
    loadProducts(false).then(() => paintPointsOv()).catch(() => {});
    refreshSubStatus().catch(() => {});
  }
  function closePoints() {
    const ov = $('#ptOv'); if (!ov) return;
    ov.remove(); if (!$('.tgov')) document.documentElement.classList.remove('mson');
    const b = $('#ptsPill'); if (b && b.focus) b.focus({ preventScroll: true }); else if (ptPrev && ptPrev.focus) ptPrev.focus({ preventScroll: true });
    ptPrev = null;
  }
  const TYPE_NAMES = { '複勝': '複勝', '枠複': '枠複', '枠単': '枠単', '馬連': '馬連', 'ワイド': 'ワイド', '3連複': '3連複' };
  function unlockName(key) {
    const k = String(key || ''); if (k.startsWith('type:')) return k.slice(5);
    if (k.startsWith('slot:')) { const n = +k.slice(5), lab = SLOT_LABEL(n); try { const nm = (TL.slots.names() || {})[n] || lab; return nm === lab ? lab : `${lab}「${nm}」`; } catch (e) { return lab; } }
    if (k.startsWith('theme:')) { try { const t = (window.TengelKisekae.list() || []).find(x => x.id === k.slice(6)); if (t) return `壁紙「${t.name}」`; } catch (e) { /* なし */ } const gn = (P.GONE_NAMES || {})[k.slice(6)]; return gn ? `壁紙「${gn}」（なくなった壁紙）` : `壁紙 ${k.slice(6)}`; }
    if (k.startsWith('rb:')) { const it = P.boardItem(k.slice(3)); return `結果ボード「${it ? it.name : k.slice(3)}」`; }      // 第4.329版
    if (k === 'board') return '結果ボードカスタム（買い切り）';
    if (k === 'wallpack') return '壁紙パック（買い切り）';
    if (k === 'bundle') return 'お得パック（壁紙パックと結果ボードカスタム・買い切り）';
    if (k.startsWith('fig:')) { const it = W && W.figs ? W.figs.items.find(x => x.id === k.slice(4)) : null; return `思い出フィギュアを作った${it && it.info && it.info.race ? `（${it.info.race}）` : ''}`; }
    if (k.startsWith('toy:')) return `おもちゃ「${P.toyName(k.slice(4)) || k.slice(4)}」`;      // 第4.212版
    if (k.startsWith('tctok:')) return `トレーニングセンターのお世話トークン${Math.max(1, Math.round(+k.split(':')[1] || 1))}個を購入`;      // 第4.165版：お世話トークンを ポイントで 買った
    if (k.startsWith('cbcoin:')) return `カードバトルのバトルコイン${Math.max(1, Math.round(+k.split(':')[1] || 1)).toLocaleString('ja-JP')}枚を購入`;      // 第4.327版：バトルコインを ポイントで 買った
    return k;
  }
  function paintCustom() {
    const box = $('#setCustom .ptbody'); if (!box || !W) return;
    const t = avail(), conf = paintCustom.conf || '';      // 第4.139版：あずかりポイントも 数える（足りなければ 使う ときに 補充する）
    const cls = (key, on) => `ptitem${on ? ' on' : ''}${!on && conf === key ? ' cf' : ''}`;      // 第4.220版：確認を 出して いる 項目は cf（1列：名前・説明の 下に ボタン）
    const btn = (key, cost) => { const ok = t >= cost; return conf === key ? `<button class="btn primary" type="button" data-pt="unlock2" data-key="${esc(key)}" data-cost="${cost}">${pts(cost)}を使って解放する<span class="ptnow">（今 ${pts(t)}）</span></button><button class="btn ghost" type="button" data-pt="unlock0">やめる</button>` : `<button class="btn ${ok ? 'primary' : ''}" type="button" data-pt="unlock1" data-key="${esc(key)}" data-cost="${cost}">${ok ? '解放する' : 'Pが足りない'}</button>`; };
    let h = `<p class="hint" style="margin:0 0 6px"><b>Pカスタムで、自分だけのテンゲルを育てよう！</b></p><p class="hint" style="margin:0">ポイントで、使える券種・マザーデータの枠・おもちゃを増やせるよ。解放したものはずっと使えるよ（アプリを消すと消えるよ）。</p>`;
    h += `<h3 style="margin:12px 0 6px">券種（記録・買い目の予約で選べるもの）</h3><p class="ptnote" style="margin:0">初めから：単勝・馬単・3連単</p><div class="ptlist">`;
    P.UNLOCK_TYPES.forEach(tp => { const key = 'type:' + tp, on = unlocked(key); h += `<div class="${cls(key, on)}" data-key="${esc(key)}"><div><div class="pn">${esc(TYPE_NAMES[tp] || tp)}</div><div class="pd">${on ? '解放済み' : `1つ ${pts(P.COST.type)}`}</div></div><div class="row">${on ? '<span class="chip">使えるよ</span>' : btn(key, P.COST.type)}</div></div>`; });
    h += `</div><h3 style="margin:14px 0 6px">マザーデータの枠（自分のデータで参考的中率を出す）</h3><p class="ptnote" style="margin:0">テンゲルデータ（アプリに入っているデータ）とマザーデータ①は、初めから使えるよ。マザーデータ②・③を解放すると、判定したレースや「まとめてデータを作成」の表で自分だけのマザーデータをもっと作れるよ。</p><div class="ptlist">`;
    [3, 4].forEach(n => { const key = 'slot:' + n, on = slotUnlocked(n); h += `<div class="${cls(key, on)}" data-key="${esc(key)}"><div><div class="pn">${esc(unlockName(key))}</div><div class="pd">${on ? '解放済み' : `1つ ${pts(P.COST.slot)}`}</div></div><div class="row">${on ? '<span class="chip">使えるよ</span>' : btn(key, P.COST.slot)}</div></div>`; });
    // 第4.212版（まさちゃん 2026/11/23 10:12「⑤おもちゃを購入を追加 パチンコとテンゲルカードバトルとポイント解放型にして、3000Pで解放にする！」・答え「1つずつ 3,000P」）
    h += `</div><h3 style="margin:14px 0 6px">おもちゃを購入（ポイントで解放する遊び）</h3><p class="ptnote" style="margin:0">解放すると、ずっと遊べるよ。カードバトルのボタンや、トレーニングセンターの中の入口を押したときにも解放できるよ。</p><div class="ptlist">`;
    P.TOYS.forEach(ty => { const key = 'toy:' + ty[0], on = unlocked(key); h += `<div class="${cls(key, on)}" data-key="${esc(key)}"><div><div class="pn">${esc(ty[1])}</div><div class="pd">${esc(TOY_DESC[ty[0]] || '')}${on ? '・解放済み' : `・1つ ${pts(P.COST.toy)}`}</div></div><div class="row">${on ? '<span class="chip">遊べるよ</span>' : btn(key, P.COST.toy)}</div></div>`; });
    { const on = P.ultraOwned(W.events);      // 第4.283版（まさちゃん 12/13 00:31「おもちゃのところに射的抽選も追加して！同じようにウルトラパックの案内に入るようにして！」）：射的抽選は ウルトラパックの 中身（ポイントでは 解放しない）
      h += `<div class="ptitem${on ? ' on' : ''}" data-key="ultra:shoot"><div><div class="pn">射的抽選</div><div class="pd">トレーニングセンターで、的に当てて遊ぶ・${on ? 'ウルトラパックで遊べるよ' : 'ウルトラパックを買うと遊べるよ（ポイントでは解放できないよ）'}</div></div><div class="row">${on ? '<span class="chip">遊べるよ</span>' : '<button class="btn primary" type="button" data-pt="ulguide">射的抽選で遊ぶ</button>'}</div></div>`; }
    h += '</div>';
    box.innerHTML = h;
  }
  const TOY_DESC = { drop: 'トレーニングセンターの台で、ボールを使って遊ぶ', cb: '馬のカードで5ターン勝負する' };
  // おもちゃの 解放を 聞く 窓（第4.212版）：入口を 押した とき（カードバトルの 丸い ボタン：cb/cb_launch.js・お世話チャレンジの 入口：tc/tc_app.js）。
  //   もう 解放して いれば すぐ true。「解放する」で ポイントを 使って 解放 → true。「やめる」・外を 押す・足りない → false（足りない ときは「ポイントを買う」）
  // 第4.334版（まさちゃん 2027/1/1 20:51「番号を表示する前に、券種を選ぶようにして！」）：判定の「どの券種で買う？」で 🔒の 券種を 押した ときも 同じ 窓（typeAsk：500P）
  let toyBusy = null;
  const toyAsk = id => { const name = P.toyName(id); return name ? askUnlock('toy:' + id, 'おもちゃ', name, P.COST.toy, 'ずっと遊べるよ') : Promise.resolve(false); };
  const typeAsk = t => P.UNLOCK_TYPES.includes(t) ? askUnlock('type:' + t, '券種', t, P.COST.type, 'ずっと使えるよ') : Promise.resolve(false);
  function askUnlock(key, kind, name, cost, ever) {
    if (toyBusy) return toyBusy;
    toyBusy = walletReady.then(() => new Promise(done => {
      if (unlocked(key)) return done(true);
      if (!$('#toyCss')) { const st = document.createElement('style'); st.id = 'toyCss'; st.textContent = '#toyOv{position:fixed;left:0;top:0;right:0;bottom:0;z-index:140;display:flex;align-items:center;justify-content:center;padding:calc(var(--sat,0px) + 16px) 16px calc(var(--sab,0px) + 16px);background:rgba(8,12,24,.56);-webkit-tap-highlight-color:transparent}'
        + '#toyOv .toybox{width:100%;max-width:340px;box-sizing:border-box;background:var(--surface,#fff);color:var(--ink,#1b2333);border:1px solid var(--line,#d8d2c0);border-radius:14px;padding:18px 16px 16px;font-family:var(--font-body);font-size:14px;line-height:1.7;box-shadow:0 10px 36px rgba(0,0,0,.35)}'
        + '#toyOv h2{margin:0 0 8px;font-size:17px;line-height:1.4}#toyOv p{margin:0 0 8px}#toyOv .toyhv{font-size:12.5px;color:var(--muted,#667)}#toyOv .toyng{color:var(--bad,#b3261e);font-weight:700}#toyOv .row{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}#toyOv .row .btn{flex:1 1 auto}'; document.head.appendChild(st); }
      const old = $('#toyOv'); if (old) old.remove();
      const ov = document.createElement('div'); ov.id = 'toyOv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', `${kind}「${name}」の解放`);
      const paint = () => {
        const t = avail(), ok = t >= cost;
        ov.innerHTML = `<div class="toybox"><h2>🔒 ${esc(name)}</h2><p>${kind}「${esc(name)}」は、<b>${pts(cost)}</b>で解放すると、${ever}。</p><p class="toyhv">今 ${pts(t)}</p>`
          + (ok ? `<div class="row"><button class="btn primary" type="button" data-toy="go">${pts(cost)}を使って解放する</button><button class="btn ghost" type="button" data-toy="no">やめる</button></div>`
            : `<p class="toyng">ポイントが足りないよ（あと${pts(cost - t)}）</p><div class="row"><button class="btn primary" type="button" data-toy="buy">ポイントを買う</button><button class="btn ghost" type="button" data-toy="no">やめる</button></div>`) + '</div>';
      };
      let busy = false;
      const close = v => { ov.remove(); done(v); };
      ov.addEventListener('click', async e => {
        const b = e.target.closest('[data-toy]');
        if (!b) { if (e.target === ov && !busy) close(false); return; }
        if (busy) return;
        const a = b.dataset.toy;
        if (a === 'no') return close(false);
        if (a === 'buy') { close(false); openPoints(); const po = $('#ptOv'); if (po) po.style.zIndex = '150'; return; }      // トレーニングセンターの 上でも 見える ように 手前へ
        busy = true; b.disabled = true; let ok = false;
        try { ok = await unlock(key); } catch (x) { ok = false; }
        busy = false;
        if (ok) { paintCustom(); toast(`✅ ${kind}「${name}」を解放したよ（残り ${pts(total())}）`, 3600); close(true); } else paint();
      });
      paint(); document.body.appendChild(ov);
      try { const f = $('[data-toy=go],[data-toy=no]', ov); if (f) f.focus({ preventScroll: true }); } catch (x) { /* なし */ }
    })).catch(() => false).then(v => { toyBusy = null; return !!v; });
    return toyBusy;
  }
  // 第4.283版（まさちゃん 2026/12/13 00:31「最初から玉落とし抽選の後ろに見えるように設置しておいて！でタップしたらウルトラパックの案内に入るようにして！
  //   おもちゃのところに射的抽選も追加して！同じようにウルトラパックの案内に入るようにして！」）：ウルトラパックの 案内（窓）。
  //   トレーニングセンターの お世話チャレンジの 後ろの 射的抽選の カード（tc/tc_care.js → tc_app.js）・Pカスタムの おもちゃ「射的抽選」から 開く。
  //   中身は「ポイントを買う」の 札と 同じ（ultraHtml：中身・特典・値段・買う・購入を復元）＋ やめる。買えたら（復元でも）閉じて true（tengel:ultra で 射的抽選が 出る）
  // 第4.284版（まさちゃん 2026/12/13 07:27「ウルトラパックの案内、全然購買意欲がそそられない。画像とか付けて、もっとユーザーに分かりやすくほしいと思ってもらえるように作成して！」）：
  //   購入画面に 作り直し：上に 大きな 見出しと 値段・射的抽選（画面の 写真）・新弾パック（パックの 絵）・壁紙6種類（小さな 絵）・購入特典（チケットの 絵）・下に いつも 見える「○○円で買う」。
  //   開く 所：トレーニングセンターの 🔒（from:'tc'）・Pカスタムの「射的抽選で遊ぶ」（custom）・カードバトルの 五宝の覚醒の パック（cb）・説明の ボタン（help）。絵が 読めない ときは その 絵だけ 消す
  const UL_CSS = '#ulOv{position:fixed;left:0;top:0;right:0;bottom:0;z-index:140;display:flex;align-items:center;justify-content:center;padding:calc(var(--sat,0px) + 12px) 12px calc(var(--sab,0px) + 12px);background:rgba(6,4,16,.66);-webkit-tap-highlight-color:transparent}'
    + '#ulOv .ulsheet{position:relative;width:100%;max-width:420px;max-height:100%;overflow-y:auto;-webkit-overflow-scrolling:touch;box-sizing:border-box;border-radius:20px;color:#f6ecd4;font-family:var(--font-body,"Hiragino Sans",sans-serif);font-size:13.5px;line-height:1.65;'
    + 'background:radial-gradient(120% 60% at 50% 0%,#3a2470 0%,#1a1236 46%,#0d0a1d 100%);border:1.5px solid rgba(240,199,92,.75);box-shadow:0 0 0 4px rgba(240,199,92,.14),0 18px 48px rgba(0,0,0,.6)}'
    + '#ulOv .ulhero{position:relative;padding:22px 18px 18px;text-align:center;overflow:hidden;background:radial-gradient(70% 90% at 50% 0%,rgba(255,214,120,.32),rgba(255,214,120,0) 70%)}'
    + '#ulOv .ulhero::before{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-conic-gradient(from 0deg at 50% -10%,rgba(255,226,150,.10) 0deg 6deg,transparent 6deg 18deg)}'
    + '#ulOv .ulk{position:relative;display:inline-block;padding:2px 12px;border-radius:999px;border:1px solid rgba(240,199,92,.8);font-size:11px;font-weight:800;letter-spacing:.24em;color:#ffe6a0;background:rgba(0,0,0,.25)}'
    + '#ulOv .ulhero h2{position:relative;margin:8px 0 4px;font-size:30px;line-height:1.2;font-weight:900;letter-spacing:.06em;background:linear-gradient(180deg,#fffbe8 0%,#ffe9a0 38%,#f0c75c 62%,#b9822a 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 0 #2a1406)}'
    + '#ulOv .ulhero p{position:relative;margin:0;font-size:14px;font-weight:700;color:#fff3cf}'
    + '#ulOv .ulpr,#ulOv .ulown{position:relative;display:inline-flex;align-items:baseline;gap:6px;margin-top:12px;padding:6px 16px;border-radius:999px;background:linear-gradient(180deg,#fff2bf,#f0c75c 60%,#c8902e);color:#2a1406;box-shadow:0 4px 12px rgba(0,0,0,.4)}'
    + '#ulOv .ulpr b{font-size:22px;font-weight:900}#ulOv .ulpr small{font-size:12px;font-weight:800}#ulOv .ulown{font-size:15px;font-weight:900}'
    + '#ulOv .ullead{margin:0 14px 4px;padding:9px 12px;border-radius:12px;background:rgba(240,199,92,.14);border:1px solid rgba(240,199,92,.5);font-weight:700;font-size:13px;color:#ffe9a8;display:flex;gap:8px;align-items:center;text-wrap:balance;word-break:keep-all;overflow-wrap:anywhere}#ulOv .ullead span{font-size:20px}'
    + '#ulOv .ulf{margin:12px 14px 0;padding:12px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(240,199,92,.28);display:flex;gap:12px;align-items:center}'
    + '#ulOv .ulf h3{margin:0 0 4px;font-size:15.5px;line-height:1.35;color:#ffe08a}#ulOv .ulf p{margin:0;font-size:12.5px;line-height:1.6;color:#e9dcc0}'
    + '#ulOv .ulft{min-width:0;flex:1 1 auto}#ulOv .ultag{display:inline-block;margin-bottom:4px;padding:0 8px;border-radius:999px;background:linear-gradient(90deg,#ff5fa2,#ffb03a);color:#fff;font-size:10.5px;font-weight:900;letter-spacing:.08em}'
    + '#ulOv .ulimg{flex:none;display:block;object-fit:cover;border-radius:10px;box-shadow:0 6px 14px rgba(0,0,0,.45)}#ulOv .ulimg.sh{width:118px;height:130px;border:1px solid rgba(240,199,92,.6)}#ulOv .ulimg.pk{width:84px;height:auto;object-fit:contain;box-shadow:none;filter:drop-shadow(0 8px 12px rgba(0,0,0,.55))}'
    + '#ulOv .ulw,#ulOv .ulg{display:block}#ulOv .ulwg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:8px 0}'
    + '#ulOv .ulwg figure{margin:0;min-width:0}#ulOv .ulwg img{display:block;width:100%;height:auto;aspect-ratio:390/160;object-fit:cover;border-radius:8px;border:1px solid rgba(240,199,92,.45)}#ulOv .ulwg figcaption{margin-top:3px;font-size:11px;line-height:1.3;text-align:center;color:#f4dfaa;word-break:keep-all;overflow-wrap:anywhere}#ulOv .ulb .ulwg img{aspect-ratio:3/4;object-position:50% 27%}'
    + '#ulOv .ulgg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:8px}'
    + '#ulOv .ulgi{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:84px;padding:8px 6px;border-radius:12px;background:rgba(0,0,0,.28);border:1px solid rgba(240,199,92,.35);text-align:center}'
    + '#ulOv .ulgi b{font-size:12.5px;line-height:1.35;color:#fff0c2}#ulOv .ulgi small{font-size:11px;color:#e3d2a6}#ulOv .ulgi img{display:block;width:100%;max-width:140px;height:auto}#ulOv .ulgi img.ultki{width:auto;max-width:118px;max-height:59px;filter:drop-shadow(0 3px 6px rgba(0,0,0,.45))}'
    + '#ulOv .ulpt{display:flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff7d0,#f0c75c 55%,#a8701e);color:#5a3200;font-weight:900;font-size:18px;box-shadow:0 0 0 2px #6a4108,0 3px 8px rgba(0,0,0,.45)}'
    + '#ulOv .ultk{display:flex;align-items:center;justify-content:center;width:64px;height:34px;border-radius:6px;background:linear-gradient(180deg,#ffd27a,#f5a524);color:#5a3200;font-size:18px;box-shadow:0 3px 8px rgba(0,0,0,.4);-webkit-mask:radial-gradient(circle at 0 50%,transparent 6px,#000 6.5px) left/51% 100% no-repeat,radial-gradient(circle at 100% 50%,transparent 6px,#000 6.5px) right/51% 100% no-repeat}'
    + '#ulOv .ulcta{position:sticky;bottom:0;z-index:2;display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;padding:12px 14px calc(12px + var(--sab,0px) * 0);background:linear-gradient(180deg,rgba(13,10,29,0),rgba(13,10,29,.92) 26%,#0d0a1d)}'
    + '#ulOv .ulcta button{font-family:inherit;cursor:pointer;border-radius:999px;min-height:44px}'
    + '#ulOv .ulbuy{flex:1 1 100%;min-height:54px!important;border:0;font-size:18px;font-weight:900;letter-spacing:.04em;color:#2a1406;background:linear-gradient(180deg,#fff4c4,#f3cf6a 50%,#d29a36);box-shadow:0 0 0 2px #6a4108,0 8px 20px rgba(240,199,92,.35);animation:ulGlow 2.4s ease-in-out infinite}'
    + '#ulOv .ulbuy:active{transform:translateY(1px)}#ulOv .ulbuy[disabled]{opacity:.6;animation:none}'
    + '#ulOv .ulrs,#ulOv .ulno{flex:1 1 0;border:1px solid rgba(240,199,92,.55);background:rgba(255,255,255,.04);color:#ffe6a0;font-size:14px;font-weight:700}'
    + '#ulOv .ulnote{margin:0;padding:0 16px 16px;font-size:11.5px;line-height:1.55;color:#c9b993}'
    + '@keyframes ulGlow{0%,100%{box-shadow:0 0 0 2px #6a4108,0 8px 20px rgba(240,199,92,.3)}50%{box-shadow:0 0 0 2px #6a4108,0 8px 28px rgba(255,214,120,.65)}}'
    + '@media (prefers-reduced-motion:reduce){#ulOv .ulbuy{animation:none}}';
  const UL_LEAD = { tc: ['🎯', '射的抽選は、ウルトラパックを買うと遊べるよ'], custom: ['🎯', '射的抽選は、ウルトラパックを買うと遊べるよ'], help: ['🎯', '射的抽選は、ウルトラパックを買うと遊べるよ'], cb: ['🃏', '新弾パック「五宝の覚醒」は、ウルトラパックを買うと開けられるよ'] };
  // 第4.285版（まさちゃん 12/13 09:34「買い切り無くして、4400円にして！」）：購入画面の 値段は「4,400円」（App Store の 値段の 字〈¥4,400〉が 円の ときだけ 書きかえる。
  //   ほかの 国の お金〈$ など〉は その まま）。いちばん 上の 札は 値段 だけ（「買い切り」は 下の 注意書きに ある）・下の ボタンも「4,400円で買う」
  const yenTxt = s => { const m = /^[\u00A5\uFFE5]\s*([0-9][0-9,]*)$/.exec(String(s == null ? '' : s).trim()); return m ? m[1] + '円' : s; };
  function ultraSheet(from) {
    const U = P.ULTRA, own = P.ultraOwned(W.events), pr = esc(yenTxt(price(U.product))), ld = UL_LEAD[from];
    return '<div class="ulsheet">'
      + `<div class="ulhero"><span class="ulk">ULTRA PACK</span><h2>ウルトラパック</h2><p>射的抽選・新弾パック・新しい壁紙と結果ボードが<br>全部楽しめるようになる！</p>${own ? '<span class="ulown">✓ 購入済み</span>' : `<span class="ulpr"><b>${pr}</b></span>`}</div>`
      + (ld && !own ? `<p class="ullead">${ld[1]}</p>` : '')
      + '<div class="ulf"><img class="ulimg sh" src="tc_sh_promo.webp" alt="" decoding="async"><div class="ulft"><span class="ultag">NEW</span><h3>射的抽選</h3><p>トレーニングセンターで、空を飛ぶ的に当ててお世話の抽選！当てた分だけ当たりのチャンス。</p></div></div>'
      + '<div class="ulf"><img class="ulimg pk" src="cb_pack2.webp" alt="" decoding="async"><div class="ulft"><span class="ultag">新弾</span><h3>新弾パック「五宝の覚醒」</h3><p>TENGERカードバトルに55種の新しいカード。超ウルトラシークレットレアや、999パックに1回のゴッドパックも！</p></div></div>'
      + `<div class="ulf ulw"><h3>新しい壁紙6種類</h3><div class="ulwg">${U.walls.map(w => `<figure><img src="kg_${esc(w[0])}_thumb.webp" alt="" decoding="async"><figcaption>${esc(w[1])}</figcaption></figure>`).join('')}</div><p>PUSHボタンも専用のデザイン。初めは鍵付き（ポイントで1つずつ解放・壁紙チケットで${P.TICKET_OFF}%オフ）。</p></div>`
      // 第4.329版：おそろいの 結果ボード 6枚
      + `<div class="ulf ulw ulb"><h3>おそろいの結果ボード6枚</h3><div class="ulwg">${P.BOARD_ITEMS.filter(x => x.how === 'ultra').map(x => `<figure><img src="rb_${esc(x.id)}_t.webp" alt="" decoding="async"><figcaption>${esc(x.name)}</figcaption></figure>`).join('')}</div><p>結果の画面いっぱいの絵。当たりの大きさで銅・銀・金・虹に色が変わるよ（ポイントで1つずつ解放・壁紙より${pts(P.BOARD_OFF)}安い）。</p></div>`
      // 第4.286版（まさちゃん 2026/12/14 11:42「一枚目、壁紙チケットの画像はデータあるでしょ？その画像にして！」）：購入特典の 壁紙チケットは アプリの 壁紙チケットの 絵
      //   （tk_ticket.webp：チケット扉で もらう 絵と 同じ）。前は CSS で 描いた 金色の 札に 🎫。絵が 読めない ときは 前の 札（下の error）
      + `<div class="ulf ulg"><h3>購入特典</h3><div class="ulgg"><div class="ulgi"><span class="ulpt" aria-hidden="true">P</span><b>${pts(U.points)}</b></div><div class="ulgi"><img class="ultki" src="tk_ticket.webp" alt="" decoding="async" data-alt="ultk"><span class="ultk" aria-hidden="true" hidden>🎫</span><b>壁紙チケット ×${U.wallTickets}</b></div>`
      + `${U.ct.map(([x, n]) => `<div class="ulgi"><img src="tk_coin_s.webp" alt="" decoding="async"><b>バトルコイン増幅チケット ×${x}</b><small>${n}枚</small></div>`).join('')}</div></div>`
      + `<div class="ulcta">${own ? '' : `<button class="ulbuy" type="button" data-pt="ulbuy">${pr}で買う</button>`}<button class="ulno" type="button" data-ul="no">${own ? '閉じる' : 'やめる'}</button></div>`
      + `<p class="ulnote">買い切り（1回の購入でずっと使えるよ）。特典は1回の購入につき1回だけ（入れ直したときの「購入を復元」ではもう一度はもらえないよ）。壁紙はポイントで1つずつ解放するよ（壁紙チケット1枚で、1つが${P.TICKET_OFF}%オフ）。</p>`
      + '</div>';
  }
  let ulBusy = null;
  function ultraGuide(o) {
    o = o || {};
    if (ulBusy) return ulBusy;
    ulBusy = walletReady.then(() => new Promise(done => {
      if (!W) return done(false);
      if (!$('#ulCss')) { const st = document.createElement('style'); st.id = 'ulCss'; st.textContent = UL_CSS; document.head.appendChild(st); }
      const old = $('#ulOv'); if (old) old.remove();
      const ov = document.createElement('div'); ov.id = 'ulOv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'ウルトラパック');
      const paint = () => {
        ov.innerHTML = ultraSheet(o.from);
        // 絵が ない（Web版 など）→ その 絵だけ 消す。第4.286版：壁紙チケットの 絵（data-alt）は 前の 形（CSS の チケット）に もどす
        ov.querySelectorAll('img').forEach(im => im.addEventListener('error', () => { const alt = im.dataset.alt && im.parentNode && im.parentNode.querySelector('.' + im.dataset.alt); if (alt) { alt.hidden = false; im.remove(); return; } const f = im.closest('figure'); (f || im).remove(); }, { once: true }));
      };
      let busy = false;
      const close = v => { ov.remove(); done(v); };
      ov.addEventListener('click', async e => {
        const b = e.target.closest('[data-pt],[data-ul]');
        if (!b) { if (e.target === ov && !busy) close(P.ultraOwned(W.events)); return; }
        if (busy) return;
        if (b.dataset.ul === 'no') return close(P.ultraOwned(W.events));
        const a = b.dataset.pt; if (a !== 'ulbuy' && a !== 'ulrestore') return;
        busy = true;
        try { if (a === 'ulbuy') await buy(P.ULTRA.product, b); else await restore(b); } catch (x) { /* なし */ }
        busy = false;
        if (P.ultraOwned(W.events)) close(true); else if (ov.isConnected) paint();
      });
      paint(); document.body.appendChild(ov);
      try { const f = $('[data-pt=ulbuy],[data-ul=no]', ov); if (f) f.focus({ preventScroll: true }); } catch (x) { /* なし */ }
    })).catch(() => false).then(v => { ulBusy = null; return !!v; });
    return ulBusy;
  }
  // ポイントミッション（記録の数）の 行：いちばん 上は つぎの ミッション・その 下に 受け取れる／受け取りずみ
  function missionRowsHtml() {
    const n = countedN(), ms = P.missions(n, W.events);
    const next = ms.find(m => !m.done);
    let h = `<p class="hint" style="margin:0 0 8px">${pts(P.COST.read)}を使って判定して、予約した（か諦めた）レースの数でポイントがもらえるよ（同じレースは1回。「まとめてデータを作成」などでまとめて入れたレースは数えないよ）。今 <b>${n}レース</b>${next ? `・次は${next.n}レースで${pts(next.reward)}` : ''}</p>`;
    h += '<div>';
    ms.slice().reverse().forEach(m => { const w = Math.min(100, Math.round(n / m.n * 100)); h += `<div class="msrow${m.claimable ? ' can' : ''}" data-mid="${esc(m.id)}"><div><div class="mn">${esc(m.label)}　<span class="muted" style="font-weight:400">${pts(m.reward)}</span></div><div class="md">${m.claimed ? '受け取り済み' : m.done ? '受け取れるよ！' : `あと${m.n - n}レース（${n}/${m.n}）`}</div><div class="bar"><i style="width:${w}%"></i></div></div><div>${m.claimable ? `<button class="btn primary" type="button" data-pt="claim" data-id="${m.id}">受け取る</button>` : m.claimed ? '<span class="chip">✓</span>' : ''}</div></div>`; });
    return h + '</div>';
  }
  // 壁紙のミッション（8.3・第4弾）：ポイントで解放した壁紙の枚数 → 帯の壁紙
  function wallRowsHtml() {
    const wn = P.wallCount(W.events, packN()), wms = P.wallMissions(wn, W.events);
    let h = `<p class="hint" style="margin:0 0 4px">設定の「着せ替え」でポイントで解放した壁紙（ウルトラパックの壁紙も）と、壁紙パックで解放した壁紙の枚数で、帯の壁紙がもらえるよ（いつもの・帯の壁紙は数えないよ）。今 <b>${wn}枚</b></p><div>`;
    wms.forEach(m => { const w = Math.min(100, Math.round(wn / m.n * 100)); h += `<div class="msrow${m.claimable ? ' can' : ''}" data-mid="${esc(m.id)}"><div><div class="mn">壁紙を${m.n}枚集める　<span class="muted" style="font-weight:400">${esc(m.label)}</span></div><div class="md">${m.claimed ? '受け取り済み' : m.done ? '受け取れるよ！' : `あと${m.n - wn}枚（${wn}/${m.n}）`}</div><div class="bar"><i style="width:${w}%"></i></div></div><div>${m.claimable ? `<button class="btn primary" type="button" data-pt="claim" data-id="${m.id}">受け取る</button>` : m.claimed ? '<span class="chip">✓</span>' : ''}</div></div>`; });
    return h + '</div>';
  }
  // 第4.114版：ふつうの 行（受け取れる／受け取りずみ／あと いくつ）。unit＝「こ」「枚」
  function rowHtml(m, n, unit) {
    const w = Math.min(100, Math.round(n / m.n * 100));
    const md = m.claimed ? '受け取り済み' : m.done ? '受け取れるよ！' : m.reach === false ? `今は${P.WALL_TOTAL}枚まで（壁紙が増えたら届くよ）` : `あと${m.n - n}${unit}（${n}/${m.n}）`;
    return `<div class="msrow${m.claimable ? ' can' : ''}" data-mid="${esc(m.id)}"><div><div class="mn">${esc(m.label)}　<span class="muted" style="font-weight:400">${pts(m.reward)}</span></div><div class="md">${md}</div><div class="bar"><i style="width:${w}%"></i></div></div>`
      + `<div>${m.claimable ? `<button class="btn primary" type="button" data-pt="claim" data-id="${m.id}">受け取る</button>` : m.claimed ? '<span class="chip">✓</span>' : ''}</div></div>`;
  }
  // 結果ボードの ミッション（第4.114版・第4.214版で 12こ まで・第4.329版：35枚の うち 解放した 枚数）：3・6・9・12枚 → ポイント
  function boardRowsHtml() {
    const n = boardMissionN(), ms = P.boardMissions(n, W ? W.events : []);
    let h = `<p class="hint" style="margin:0 0 4px">設定の「結果ボード」で解放した枚数（ポイント・結果ボードカスタム・ウルトラパック・帯の全部）でポイントがもらえるよ。今 <b>${n}枚</b>（全部で${P.BOARD_ITEMS.length}枚）</p><div>`;
    ms.forEach(m => { h += rowHtml(m, n, '枚'); });
    return h + '</div>';
  }
  // 第4.306版：今 解放できる 壁紙の 数（ウルトラパックを 持って いれば その 6枚も 足す：ウルトラパックの 壁紙も ポイントか チケットで 解放すると 数える）
  const wallMax = () => P.WALL_TOTAL + (W && P.ultraOwned(W.events) ? P.ULTRA.walls.length : 0);
  // 壁紙の 枚数の ミッション（第4.114版）：ポイント・壁紙パック・帯で 解放した 枚数（3〜45枚）→ ポイント
  function wallpRowsHtml() {
    const n = wallAllN(), ms = P.wallpMissions(n, W ? W.events : []);
    let h = `<p class="hint" style="margin:10px 0 4px">解放した壁紙の枚数（ポイント・壁紙パック・ウルトラパック・帯の3枚。いつものは数えないよ）でポイントももらえるよ。今 <b>${n}枚</b>（今解放できるのは${wallMax()}枚まで）</p><div>`;
    ms.forEach(m => { h += rowHtml(m, n, '枚'); });
    return h + '</div>';
  }
  // トレーニングセンターの ミッション（第4.130版）：お世話（ごはん・おそうじ）の 合計 75・150・225・300回（第4.252版：前は 50・100・150・200回）→ ポイント
  function tcRowsHtml() {
    const n = tcTotal(), ms = W && P.tcMissions ? P.tcMissions(n, W.events) : [];
    let h = `<p class="hint" style="margin:0 0 4px">トレーニングセンターでお世話（ご飯・お掃除）した合計の回数でポイントがもらえるよ。馬の色が変わってリセットされても合計は減らないよ。今 <b>${n}回</b></p><div>`;
    ms.forEach(m => { h += rowHtml(m, n, '回'); });
    return h + '</div>';
  }
  // 思い出フィギュアの ミッション（第4.138版）：作った 数 1・5・8こ → 5,000・5,000・10,000P
  function figRowsHtml() {
    const n = figN(), ms = W && P.figMissions ? P.figMissions(n, W.events) : [];
    let h = `<p class="hint" style="margin:0 0 4px">思い出のレースから作った思い出フィギュアの数でポイントがもらえるよ（しまってあるフィギュアも数えるよ）。今 <b>${n}個</b></p><div>`;
    ms.forEach(m => { h += rowHtml(m, n, 'こ'); });
    return h + '</div>';
  }
  function paintMission() {
    const box = $('#setMission .ptbody'); if (!box || !W) return;
    const hh = holdHtml();
    box.innerHTML = `<p class="hint" style="margin:0 0 8px">ミッションは、画面の上の<b>「ミッション」</b>からも見られるよ（受け取りもできるよ）。</p>` + (hh ? '<h3 style="margin:6px 0 4px">預かりポイント</h3>' + hh + '<h3 style="margin:14px 0 4px">ポイントミッション</h3>' : '') + missionRowsHtml()
      + '<h3 style="margin:14px 0 4px">壁紙のミッション</h3>' + wallRowsHtml() + wallpRowsHtml()
      + '<h3 style="margin:14px 0 4px">結果ボードのミッション</h3>' + boardRowsHtml()
      + '<h3 style="margin:14px 0 4px">トレーニングセンターのミッション</h3>' + tcRowsHtml()
      + '<h3 style="margin:14px 0 4px">思い出フィギュアのミッション</h3>' + figRowsHtml();
  }
  // ---------- ミッションの 窓（第4.82版・まさちゃん「ミッションの達成状況分かりにくいから、説明書とかポイント表示とかが入ってあたりに別項目として、ミッションて欄追加して！
  //   壁紙ミッション ポイントミッション 見直し基準進捗状況」「受け取りもそこでできるようにして！」）：上の帯の「ミッション」を 押すと 開く。
  //   ポイントミッション（記録の 数）・壁紙ミッション・見直し基準の 進み具合（実測・回収タブと 同じ：chk1.js の TengelReview）。受け取るも ここで ----------
  const TROPHY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a1 1 0 0 0-1 1 4 4 0 0 0 4 4M17 6h3a1 1 0 0 1 1 1 4 4 0 0 1-4 4"/></svg>';
  // 受け取れる 数の 印：メッセージ（ふきだし）の 絵＋数（まさちゃん「メッセージのマークを背景つけて、メッセージが溜まってるよ！って分かりやすくして！」）
  const BUBBLE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/></svg>';
  function claimableN() { if (!W) return 0; return P.missions(countedN(), W.events).filter(m => m.claimable).length + P.wallMissions(P.wallCount(W.events, packN()), W.events).filter(m => m.claimable).length + extraMissions().filter(m => m.claimable).length + (holdCan() > 0 ? 1 : 0); }
  // あずかりポイントの 行（ミッションの 窓・設定の ミッションの いちばん 上。あずかりが ない ときは 出さない）
  function holdHtml() {
    const h = holdSum(); if (!h.total) return '';
    const can = holdCan(), parts = [['サブスクポイント', h.paid_sub], ['購入ポイント', h.paid_pack], ['獲得ポイント', h.free]].filter(x => x[1] > 0).map(x => `${x[0]} ${pts(x[1])}`).join('・');
    return `<p class="hint" style="margin:0 0 4px">上限（${pts(P.CAP)}）を超えて届いたポイントを預かっているよ。使って減った分は、ここから補充できるよ。預かっている間は期限は進まないよ（サブスクポイントは補充した日から30日使えるよ）。</p>`
      + `<div><div class="msrow${can ? ' can' : ''}" data-mid="hold"><div><div class="mn">預かり中　<span class="muted" style="font-weight:400">${pts(h.total)}</span></div>`
      + `<div class="md">${esc(parts)}・${can ? `今補充できるのは${pts(can)}` : `今はいっぱい（ポイントを使うと補充できるよ）`}</div></div>`
      + `<div><button class="btn${can ? ' primary' : ''}" type="button" data-pt="refill"${can ? '' : ' disabled'}>補充する</button></div></div></div>`;
  }
  function reviewHtml() {
    try { if (window.TengelReview) return window.TengelReview() || ''; } catch (e) { /* なし */ }
    return '';
  }
  function paintMissionOv() {
    const ov = $('#msOv'); if (!ov || !W) return;
    const n = claimableN();
    const pg = missionProgress();
    $('.msn', ov).innerHTML = `達成 ${pg.done}/${pg.all}` + (n ? `<br>受け取れるのが${n}つ！` : '');      // 第4.139版：上の「ミッション」の ◯/◯ と 同じ 数（達成した 数／合計）
    const hh = holdHtml(), hc = $('#msHoldCard', ov); if (hc) { hc.hidden = !hh; $('#msHold', ov).innerHTML = hh; }      // 第4.139版：あずかりポイント（ある ときだけ）
    $('#msPts', ov).innerHTML = missionRowsHtml();
    $('#msWall', ov).innerHTML = wallRowsHtml();
    $('#msWallp', ov).innerHTML = wallpRowsHtml();   // 第4.114版：壁紙の 枚数（帯の 行 #msWall とは 別の 入れ物）
    $('#msBoard', ov).innerHTML = boardRowsHtml();
    const tcb = $('#msTc', ov); if (tcb) tcb.innerHTML = tcRowsHtml();
    const fgb = $('#msFig', ov); if (fgb) fgb.innerHTML = figRowsHtml();
    const rv = reviewHtml();
    $('#msRev', ov).innerHTML = rv || (window.__NATIVE ? '' : '<div class="card"><h2>見直し基準の進み具合</h2><p class="hint" style="margin:0">マザーデータに接続してから見られるよ（実測・回収タブと同じものだよ）。</p></div>');      // 第4.291版：App Store版は 見直し基準を 出さない（仕組みが わかる ので）
  }
  let msPrev = null;
  function openMissions() {
    if (!W || $('#msOv')) return;
    const ov = document.createElement('div'); ov.id = 'msOv'; ov.className = 'tgov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'ミッション');
    ov.innerHTML = `<div class="msh"><h2>${TROPHY}ミッション</h2><span class="msn"></span><button class="btn" type="button" data-ms="close">閉じる</button></div>`
      + '<div class="msb"><div class="card setsec" id="msHoldCard" hidden><h2>預かりポイント</h2><div class="ptbody" id="msHold"></div></div>'
      + '<div class="card setsec"><h2>ポイントミッション</h2><div class="ptbody" id="msPts"></div></div>'
      + '<div class="card setsec"><h2>壁紙ミッション</h2><div class="ptbody" id="msWall"></div><div class="ptbody" id="msWallp"></div></div>'
      + '<div class="card setsec"><h2>結果ボードミッション</h2><div class="ptbody" id="msBoard"></div></div>'
      + '<div class="card setsec"><h2>トレーニングセンターミッション</h2><div class="ptbody" id="msTc"></div></div>'
      + '<div class="card setsec"><h2>思い出フィギュアミッション</h2><div class="ptbody" id="msFig"></div></div><div id="msRev"></div>'
      + `<p class="hint" style="margin:0 0 6px">ポイントミッションは、${pts(P.COST.read)}を使って判定して、予約した（か諦めた）レースの数（「まとめてデータを作成」などでまとめて入れたレースは数えないよ）。</p></div>`;      // 第4.291版：見直し基準の 一言は なくした（App Store版は 見直し基準を 出さない）
    ov.addEventListener('click', e => { const c = e.target.closest('[data-ms]'); if (c && c.dataset.ms === 'close') { closeMissions(); return; } onClick(e); });
    msPrev = document.activeElement;
    document.documentElement.classList.add('mson'); document.body.appendChild(ov);
    paintMissionOv();
    try { $('[data-ms=close]', ov).focus({ preventScroll: true }); } catch (e) { /* なし */ }
  }
  function closeMissions() {
    const ov = $('#msOv'); if (!ov) return;
    ov.remove(); if (!$('.tgov')) document.documentElement.classList.remove('mson');
    const b = $('#msBtn'); if (b && b.focus) b.focus({ preventScroll: true }); else if (msPrev && msPrev.focus) msPrev.focus({ preventScroll: true });
    msPrev = null;
  }
  document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if ($('#ptOv')) closePoints(); else if ($('#msOv')) closeMissions(); });
  // 上の帯の ならび：ロゴ → 所有ポイント → 説明書 →（テスト版の 印）→ ミッション →（段の きりかえ）→ マザーデータの 札（説明書は pwa_ui.js が あとから 入れる ことが あるので、描く たびに そろえる）
  function orderTop(top) {
    // 第4.139版：1段目＝ロゴ・所有ポイント・説明書 ／（#tbrk2 で 段を かえる）2段目＝結果待ち・ミッション ／（.tbrk）3段目＝（テスト版の 印）・マザーデータの 札
    let k2 = $('#tbrk2', top); if (!k2) { k2 = document.createElement('i'); k2.id = 'tbrk2'; k2.className = 'tbrk'; k2.setAttribute('aria-hidden', 'true'); top.appendChild(k2); }
    const seq = [$('.brand', top), $('#ptsPill'), $('#manBtn'), k2, $('#rsvBtn'), $('#msBtn'), $('.tbrk:not(#tbrk2)', top), $('#testTag'), $('#dbpill')].filter(Boolean);   // 第4.122版：結果待ち（src.html）は ミッションの 左
    let prev = null;
    for (const el of seq) { if (prev && prev.nextElementSibling !== el) prev.insertAdjacentElement('afterend', el); prev = el; }
  }
  // 上の帯の「ミッション」（説明書の 下の 段・右よせ）：つぎの ミッションの 進み具合（いま／つぎ）と、受け取れる 数（水色の 数字だけ。まさちゃん「ミッションの①みたいな通知してくれてる◯は水色にして！」
  //   →「ミッション通知①の通知◯いらないかも！ 数字だけでいいや！」→「通知の数字、具ぎりが無くて分かりにくいから、メッセージのマークを背景つけて、メッセージが溜まってるよ！って分かりやすくして！」
  //   ＝四角に ふきだしの 絵と 数。色は まさちゃん「メッセージのマークの色、薄い黄緑にして！」＝うすい 黄緑 #D4F5A6）
  // 第4.139版（まさちゃん 11/10 11:59「上のミッションの◯/◯のところは合計ミッション分にして、追加がある場合は、追加していけるようにして！」）：
  //   ◯/◯＝達成した 数／ミッションの 合計（前は 記録の 数／つぎの 記録ミッションの 数）。合計は 表から 数える ので、表（points.js）に 足せば ふえる：
  //   記録（300レースまでの 12こ。そのあとは 100レースごとに つぎの 1つが ふえる）・帯の 壁紙 3・壁紙の 枚数 10・結果ボードカスタム 5・トレーニングセンター 4・思い出フィギュア 3 ＝ 37
  //   新しい 種類は extraMissions（ポイントの ミッション）に 足す
  function missionRows() {
    if (!W) return [];
    const rec = P.missions(countedN(), W.events);                                   // 達成した ところまで＋つぎの 1つ
    const rest = P.MISSIONS.slice(rec.length).map(() => ({ done: false }));         // その 先の 行（300レースまで）
    return rec.concat(rest, P.wallMissions(P.wallCount(W.events, packN()), W.events), extraMissions());
  }
  const missionProgress = () => { const r = missionRows(); return { done: r.filter(m => m.done || m.claimed).length, all: r.length }; };   // 達成＝条件を みたした（受け取る 前も 数える）
  function missionBtn() {
    const top = $('header.top .top-in'); if (!top) return;
    let b = $('#msBtn');
    if (!b) {
      b = document.createElement('button'); b.type = 'button'; b.id = 'msBtn'; b.className = 'manbtn msbtn'; b.setAttribute('aria-label', 'ミッション（押すと開くよ）');
      b.addEventListener('click', openMissions);
      top.insertBefore(b, $('#manBtn') || $('#dbpill') || null);
    }
    if (!$('.tbrk:not(#tbrk2)', top)) { const k = document.createElement('i'); k.className = 'tbrk'; k.setAttribute('aria-hidden', 'true'); b.insertAdjacentElement('afterend', k); }
    orderTop(top);
    const n = W ? countedN() : 0, next = W ? P.missions(n, W.events).find(m => !m.done) : null, c = claimableN(), pg = missionProgress();
    b.innerHTML = `${TROPHY}ミッション${pg.all ? `<span class="mp" aria-label="達成 ${pg.done}／合計 ${pg.all}">${pg.done}/${pg.all}</span>` : ''}${c ? `<span class="mbd" aria-label="受け取れるミッション ${c}つ">${BUBBLE}${c}</span>` : ''}`;
    b.classList.toggle('hot', c > 0);
    b.title = (c ? `受け取れるミッションが${c}つあるよ・` : '') + `達成 ${pg.done}／全部で${pg.all}` + (next ? `（次の記録ミッション：${next.n}レース記録で${pts(next.reward)}・今 ${n}レース）` : '');
  }
  function paintBadge() {
    const tb = $('.tabbar [data-tab=set]'); if (!tb || !W) return;
    const on = claimableN() > 0;
    let d = tb.querySelector('.tbdg'); if (on && !d) { d = document.createElement('span'); d.className = 'tbdg'; d.setAttribute('aria-label', '受け取れるミッションがあるよ'); tb.appendChild(d); } else if (!on && d) d.remove();
  }
  function paintHint() {
    const el = $('#ocrHint'); if (!el || !W) return;
    if (!paintHint.base) paintHint.base = el.textContent;
    el.textContent = `${paintHint.base}・1レース ${pts(P.COST.read)}（今 ${pts(total())}）`;
  }
  function paintAll() { paintPoints(); paintCustom(); paintMission(); paintBadge(); paintHint(); topBar(); missionBtn(); dbPillLink(); paintMissionOv(); try { paintTestBoard(); } catch (e) { /* なし */ } alignLater(); }
  async function onClick(e) {
    const b = e.target.closest('[data-pt]'); if (!b) return;
    const act = b.dataset.pt;
    if (act === 'privacy') { e.preventDefault(); privacyOpen(); return; }      // 第4.257版：サブスクの 所の プライバシーポリシー
    if (act === 'show') { const ui = paintPoints.ui || (paintPoints.ui = {}); ui.show = ui.show === b.dataset.v ? '' : b.dataset.v; paintPoints(); if (ui.show) ptShowGo(); if (ui.show === 'buy' || ui.show === 'sub') { await loadProducts(false); if (ui.show === 'sub') await refreshSubStatus(); paintPoints(); } return; }
    if (act === 'buy') return buy(b.dataset.id, b);
    if (act === 'ulbuy') return buy(P.ULTRA.product, b);      // 第4.280版：ウルトラパックの 札
    if (act === 'ulguide') return ultraGuide({ from: 'custom' });      // 第4.283版：Pカスタムの おもちゃ「射的抽選」→ ウルトラパックの 案内（第4.284版：ボタンは「射的抽選で遊ぶ」→ 購入画面）
    if (act === 'ulrestore') return restore(b);
    if (act === 'restore') return restore(b);
    if (act === 'claim') return claim(b.dataset.id);
    if (act === 'refill') { b.disabled = true; return refill(); }
    if (act === 'unlock1') { paintCustom.conf = b.dataset.key; paintCustom(); return; }
    if (act === 'unlock0') { paintCustom.conf = ''; paintCustom(); return; }
    if (act === 'unlock2') {
      const key = b.dataset.key, cost = +b.dataset.cost; paintCustom.conf = '';
      b.disabled = true;
      const ok = await unlock(key, cost);
      if (ok) { toast(`✅ ${unlockName(key)}を解放したよ（残り ${pts(total())}）`, 3600); try { document.dispatchEvent(new CustomEvent('tengel:slots')); } catch (x) { /* なし */ } }
      else toast(`Pが足りないよ（${pts(cost)}いる・今 ${pts(avail())}）`, 3600);
      paintCustom();
      if (ok) unlockFx(`#setCustom .ptitem[data-key="${key}"]`, '解放！');
    }
  }
  // 第4.291版：ポイントの 札で 開いた 項目（ポイントを買う・サブスク・詳しく）へ 動かす（上の 帯の ぶんは scroll-margin-top）
  //   上の 帯（header.top）は 画面の 上に 止まって いる ので、帯の 下（＋8px）に 項目の 上が 来るように 動かす（scrollIntoView だと 帯の 下に かくれた）
  function ptShowGo() {
    requestAnimationFrame(() => {
      const t = $('#ptShow'); if (!t) return;
      let sm = false; try { sm = !matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* なし */ }
      const hd = $('header.top'), off = hd ? Math.max(0, Math.round(hd.getBoundingClientRect().bottom)) : 0;
      window.scrollTo({ top: Math.max(0, window.scrollY + t.getBoundingClientRect().top - off - 8), behavior: sm ? 'smooth' : 'auto' });
    });
  }
  // 設定タブの中の場所へ（ほかの画面の「ポイントを買う」ボタンなど）
  function goSettings(sec, show) {
    const tb = $('.tabbar [data-tab=set]');
    if (tb && getComputedStyle(tb.parentNode).display !== 'none') tb.click(); else { const t2 = $('.tabs-top [data-tab=set]'); if (t2) t2.click(); }
    const id = { points: 'setPoints', custom: 'setCustom', mission: 'setMission', kisekae: 'setKisekae', mother: 'setMother' }[sec] || 'setPoints';
    if (sec === 'points') { paintPoints.ui = { show: show || 'buy' }; paintPoints(); loadProducts(false).then(paintPoints); }
    setTimeout(() => { if (sec === 'points' && show && document.getElementById('ptShow')) { ptShowGo(); return; } const s = document.getElementById(id); if (s) s.scrollIntoView({ block: 'start' }); }, 60);      // 第4.291版：開く 項目が ある ときは その 項目へ（帯の 下）
  }
  // data-gopt="points"（上の帯の 所有ポイント・「ポイントを買う」の ボタン）は ポイントの 窓（第4.84版）。ほかは 設定タブの その 場所へ
  //   第4.242版：上の 帯の 札に「！」が ついて いる（.low：2,500P より 少ない）ときは ポイントの お知らせ（pt_note.js）。お知らせの 下の ボタンから ポイントの 窓へ
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-gopt]'); if (!b) return;
    e.preventDefault();
    if (b.dataset.gopt !== 'points') { goSettings(b.dataset.gopt); return; }
    if (b.id === 'ptsPill' && b.classList.contains('low') && window.TengelPtNote) window.TengelPtNote.open(); else openPoints();
  });
  // 上の帯の マザーデータの 札 → 設定タブの マザーデータ（第4.84版・まさちゃん「マザーデータをタップしたら設定のマザーデータのところに飛ぶようにして！」）
  function dbPillLink() {
    const d = $('#dbpill'); if (!d || d.dataset.gopt) return;
    d.dataset.gopt = 'mother'; d.setAttribute('role', 'button'); d.tabIndex = 0; d.setAttribute('aria-label', 'マザーデータ（押すと設定のマザーデータへ）'); d.style.cursor = 'pointer';
    d.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goSettings('mother'); } });
  }

  // ---------- 拡大：いつも 止める（2本指も ダブルタップも）----------
  //   第4.267版（まさちゃん 2026/12/06 11:44「iPhoneの機能なのか、ダブルタップして一部ズームされる機能がテンゲルに入ってしまってるから、その機能は無くして！」）：
  //   前は ふだん 2本指で 3倍まで 拡大できて（演出・アプリを開いた時の画面だけ 止める）、ダブルタップの 拡大は touch-action:manipulation（第4.225版）で 止めて いた。
  //   けれど iPhone の WebKit は 位置を 決めた 要素（窓・演出・カードバトル など）の 上では touch-action を 見ない ことが あり（WebKit の バグ 218015）、ダブルタップで 一部が 拡大された。
  //   アプリの WebView は viewport の user-scalable=no を 守る（WKWebView の ignoresViewportScaleLimits は ふつう false）→ 拡大の 動きが ぜんぶ なくなる。
  //   アプリ側も 1倍に もどして 2本指を 切る（zoom:{reset,lock}）。lockZoom(true／false) は 前の 呼び方の まま（どちらでも 止める）
  const VP = 'width=device-width,initial-scale=1,viewport-fit=cover,maximum-scale=1,user-scalable=no';
  function viewport(c) { let m = $('meta[name=viewport]'); if (!m) { m = document.createElement('meta'); m.name = 'viewport'; document.head.appendChild(m); } if (m.getAttribute('content') !== c) m.setAttribute('content', c); }
  let zoomLocked = false;
  function lockZoom() {
    viewport(VP);
    if (zoomLocked) return;      // アプリ側へは 1回 だけ（アプリを 開いた ときに 止めたら そのまま）
    zoomLocked = true;
    N.zoom({ reset: true, lock: true }).catch(() => { zoomLocked = false; /* 前の版のアプリ */ });
  }
  lockZoom();

  // ---------- アプリを開いた時の画面（19章）：はじめては全部＋「はじめる」、2回目からは短く約2秒 ----------
  const GATE = {
    keiba: ['20歳未満の方は馬券を買えません（法律で決まっています）。', '競馬は無理のない範囲で楽しみましょう。のめり込みが心配なときは、一人で抱えず、お住まいの地域の相談窓口（精神保健福祉センターなど）に相談しましょう。', '馬券は公式の発売所や公式のサービスで買いましょう。'],
    app: ['テンゲルは、オッズと過去のデータからレースの目安を出すアプリです。結果やもうけを約束するものではありません。', 'テンゲルで馬券は買えません（予約はご自身のためのメモです）。買うかどうかは、ご自身で決めてください。', 'データはこの端末の中だけに入ります。アプリを消すと、記録・ポイントはすべて消えて、戻せません。'],
    fun: ['テンゲルには、判定・予約・記録・Pカスタム・ミッション・着せ替え・的中の演出など、たくさんの遊び方があります。', 'でも、一番の目的は、幅広いみなさんに競馬をもっと楽しんでもらうこと。どの機能を使うか、使わないかは、お客様が自由に選べます。', '予想の仕方も楽しみ方も人それぞれ。データで楽しむ人も、直感や好きな馬で楽しむ人も、みんなの競馬です。テンゲルは、その楽しみ方のひとつです。'],
    short: '馬券は20歳から・無理のない範囲で楽しもう'
  };
  const GATE_KEY = 'tengel.gateSeen';
  const gateHTML = () => `<div class="glogo">テンゲル<em>Ⅲ</em></div><p class="gsub">初めに、3つだけ読んでね</p>`
    + `<div class="gsec"><h3>競馬の注意</h3><ul>${GATE.keiba.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`
    + `<div class="gsec"><h3>アプリの注意</h3><ul>${GATE.app.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`
    + `<div class="gsec"><h3>テンゲルの楽しみ方</h3><ul>${GATE.fun.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`;
  function gateOpen() {
    css();
    let g = $('#gate');
    if (!g) { g = document.createElement('div'); g.id = 'gate'; document.body.insertBefore(g, document.body.firstChild); }
    g.hidden = false; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-label', '初めに');
    document.documentElement.classList.add('gateon');
    lockZoom(true);
    let seen = false; try { seen = localStorage.getItem(GATE_KEY) === '1'; } catch (e) { seen = false; }
    if (!seen) {
      g.className = ''; g.innerHTML = gateHTML() + '<button class="gbtn" type="button" id="gateGo">始める</button>';
      $('#gateGo').addEventListener('click', () => { try { localStorage.setItem(GATE_KEY, '1'); } catch (e) { /* 覚えられなくてもOK */ } TL.putSetting('gate', { seen: true, at: new Date().toISOString() }).catch(() => {}); gateClose(); });
    } else {
      g.className = 'splash'; g.innerHTML = `<div class="glogo">テンゲル<em>Ⅲ</em></div><p class="gline">${esc(GATE.short)}</p><p class="gtap">タップで飛ばせるよ</p>`;
      const t = setTimeout(gateClose, 2000);
      g.addEventListener('click', () => { clearTimeout(t); gateClose(); }, { once: true });
    }
  }
  function gateClose() {
    const g = $('#gate'); if (!g || g.hidden) return;
    const done = () => { g.hidden = true; g.innerHTML = ''; g.className = ''; document.documentElement.classList.remove('gateon'); lockZoom(false); try { document.dispatchEvent(new CustomEvent('tengel:gate')); } catch (e) { /* なし */ } };
    if (reduced()) return done();
    g.classList.add('fade'); setTimeout(done, 380);
  }
  // 設定 →「このアプリについて」にも同じ文を出す（いつでも読めるように）
  function aboutGate() {
    const ab = $('#setAbout'); if (!ab || $('#abGate')) return;
    const d = document.createElement('details'); d.id = 'abGate';
    d.innerHTML = `<summary>初めに（競馬の注意・アプリの注意・楽しみ方）</summary><div><h3>競馬の注意</h3><ul>${GATE.keiba.map(t => `<li>${esc(t)}</li>`).join('')}</ul><h3>アプリの注意</h3><ul>${GATE.app.map(t => `<li>${esc(t)}</li>`).join('')}</ul><h3>テンゲルの楽しみ方</h3><ul>${GATE.fun.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`;
    const first = ab.querySelector('details'); if (first) ab.insertBefore(d, first); else ab.appendChild(d);
  }

  // ---------- 上の帯：所有ポイント（購入P・サブスクP・獲得P）・説明書の 置き場（第4.59版・まさちゃんの指定 2026-10-25／第4.139版で 3つに） ----------
  // 購入P＝パックで 買ったP・サブスクP＝サブスクの P（届いた 日から 30日）・獲得P＝もらったP（はじめての プレゼント・ミッション など）。押すと 設定の ポイントへ
  const LOW_PT = 2500;      // 第4.242版：これより 少ない ときは 上の 帯の ポイントに「！」（pt_note.js の LOW と 同じ）
  function topBar() {
    if (!document.getElementById('ptsCss')) {
      const st = document.createElement('style'); st.id = 'ptsCss';
      /* 上の帯の ならび（第4.83版・まさちゃん「説明書をポイントの横に配置できない？ その下にミッション、その下にマザーデータ」）：
         ロゴ・所有ポイント・説明書 ／ ミッション ／ マザーデータの 札（iPhone：3段。ミッションと 札は 右よせ・ミッションの あとで 段を かえる .tbrk）。
         iPad の たて（〜899px）は 2段：ロゴ・ポイント・説明書 … ミッション ／ 札（右よせ）。広い 画面（900px〜）は 1段：ロゴ・ポイント・説明書 … ミッション・札。
         iPhone（〜599px）の 所有ポイントは「購入／サブスク」の 字を 上・P を 下の 2行に（横に 説明書が 入る はば） */
      st.textContent = '.manbtn{order:0!important}#manBtn{margin-left:0!important}#msBtn{margin-left:auto!important}#dbpill{margin-left:0}.brand .ver:empty{display:none}.tbrk{display:none;flex-basis:100%;height:0;margin:-8px 0 0}'

        + '#ptsPill{display:inline-flex;align-items:stretch;flex:none;margin:0;border-radius:999px;border:1px solid rgba(243,240,230,.3);background:rgba(243,240,230,.08);color:var(--night-ink);font:inherit;font-size:11.5px;line-height:1.3;white-space:nowrap;cursor:pointer;padding:0;overflow:hidden}'
        + '#ptsPill .pp{display:inline-flex;align-items:baseline;gap:4px;padding:4px 9px}#ptsPill .pp+.pp{border-left:1px solid rgba(243,240,230,.25)}'
        + '#ptsPill .pl{font-size:10px;opacity:.8;letter-spacing:.04em}#ptsPill .pv{font-family:var(--font-mono);font-weight:700;font-size:12.5px}#ptsPill .pv small{font-size:10px;margin-left:1px}'
        + '#ptsPill:focus-visible{outline:2px solid var(--lamp);outline-offset:2px}'
        /* 第4.242版：使える ポイントが 2,500P より 少ない とき（.low）は 札に 赤い 丸の「！」（ゆっくり 大きく なる）・札の ふちも 赤く */
        + '#ptsPill .pwn{flex:none;align-self:center;display:inline-grid;place-items:center;width:16px;height:16px;border-radius:50%;background:#E5484D;color:#fff;font:900 11px/1 -apple-system,system-ui,sans-serif;box-shadow:0 0 0 1.5px rgba(255,255,255,.9);animation:ptwn 1.6s ease-in-out infinite}'
        + '@keyframes ptwn{0%,100%{transform:scale(1)}50%{transform:scale(1.14)}}#ptsPill.low{border-color:rgba(255,128,118,.85);background:rgba(229,72,77,.16)}'
        + '@media (prefers-reduced-motion:reduce){#ptsPill .pwn{animation:none}}'
        + '#testTag{flex:none;font-size:10.5px;font-weight:700;letter-spacing:.06em;padding:2px 7px;border-radius:6px;background:#E2A23B;color:#1B1F2A}'
        /* 上の帯の「ミッション」（第4.82版）：説明書の 左。iPhone では 3段に なる（ミッション・説明書 → マザーデータの 印）ので 段の あいだは せまく */
        + 'header.top .top-in{row-gap:8px}#msBtn{cursor:pointer;font:inherit;font-size:12.5px;font-weight:700;line-height:1.5;position:relative}'
        + '#msBtn .mp{font-family:var(--font-mono);font-size:11px;font-weight:700;opacity:.85;margin-left:1px}'
        + '#msBtn .mbd{display:inline-flex;align-items:center;gap:3px;height:18px;padding:0 6px 0 5px;border-radius:7px;background:#D4F5A6;color:#1F3A0E;font-family:var(--font-mono);font-size:12px;font-weight:700;line-height:1;margin-left:4px}'
        + '#msBtn .mbd svg{width:12px;height:12px;color:#1F3A0E}'
        + '#msBtn.hot{background:rgba(226,162,59,.34);border-color:var(--lamp)}'
        + '.tgov{position:fixed;inset:0;z-index:60;background:var(--bg);color:var(--ink);display:flex;flex-direction:column}'
        + '.tgov .msh{flex:none;display:flex;align-items:center;gap:10px;padding:calc(var(--sat,0px) + 10px) 16px 10px;background:var(--ks-hd,var(--night));color:var(--night-ink);border-bottom:var(--ks-hdB,3px solid var(--lamp))}'
        + '.tgov .msh h2{margin:0;flex:none;display:inline-flex;align-items:center;gap:7px;font-size:17px;font-weight:700;letter-spacing:.02em}.tgov .msh h2 svg{width:19px;height:19px;color:var(--lamp)}'
        + '.tgov .msh .msn{flex:1;min-width:0;font-size:12px;font-weight:700;color:var(--lamp);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
        + '#msOv .msh .msn{white-space:normal;line-height:1.3}'
        + '.tgov .msh .btn{flex:none;padding:6px 12px;background:rgba(243,240,230,.1);color:var(--night-ink);border-color:rgba(243,240,230,.35)}'
        + '.tgov .msb{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:var(--gap) 16px calc(var(--sab,0px) + 28px)}.tgov .msb .card{margin:0 0 var(--gap)}#msOv #msRev .card{margin-top:0!important}'
        + '.tgov .msrow.can{background:var(--ok-bg);margin:0 -8px;padding:8px;border-radius:8px;border-top:0}'
        + 'html.mson{overflow:hidden}'
        + '#setTest{margin-bottom:var(--gap)}#setTest .row{flex-wrap:wrap}#setTest .btn{font-size:12.5px;padding:7px 10px}'
        + '@media (max-width:899px){.tbrk{display:block}#dbpill{margin-left:auto}}'
        + '#tbrk2{display:none!important}'
        + '@media (max-width:599px){header.top .top-in{column-gap:8px}'
        /* 第4.139版（まさちゃん 11/10 11:32「ポイントと説明書→の方で、画面端に合わせて！」11:37「あと結果待ちと、ポイントの項目の端できるだけ合わせて！」
           11:38「この一枚目の赤線くらいに合わせて！」＝ロゴの すぐ 右の たての 線・11:46「上のところに表示されてる時は、合計のポイントだけ」「事前に、99999まで入るように」）：
           1段目＝ロゴ・ポイントの 札（合計だけの 1行「ポイント 99,999P」）・説明書。札は ロゴの 右から 説明書（画面の 右はし）まで のびる＝数が ふえても はばは 同じ
             （flex-basis 0：中身の はばで 説明書を 次の 段へ 落とさない。上限より 多い テスト用の 数 など 入らない ときは alignTop が つめる .pc1 → .pc2＝「ポイント」の 字を かくす）。
           2段目（#tbrk2 で 段を かえる）＝結果待ちが 同じ 線から はじまって のびる・ミッションは 右はし（alignTop が --tl＝ロゴの はば＋すきま を 入れて .tl を つける）。
             はばが 足りない ときは つめる（.tc1 → .tc2 → .tc3）。それでも 入らない ときは 前と 同じ 右よせ（線より 少し 左から はじまる） */
        /* 第4.292版（まさちゃん 2026/12/15 21:02「なんかポイントのところがバグってる！ 原因見つけて改善して！」）：買い目編集で 買い目を 変えると ロゴの 右に「カスタム買い目」（.ver）が 出て、
           ロゴの かたまりが 広く なり、ポイントの 札が せまく なって 数（1,430）と「！」が 切れて いた（2段目・3段目も 右へ ずれて「購入を復元」が 下に 落ちた）。
           iPhone では「カスタム買い目」を ロゴの 下に 小さく（ロゴの かたまりの はばは ロゴ だけ） */
        + 'header.top .brand{flex-direction:column;align-items:flex-start;gap:0}header.top .brand h1{line-height:1.1}header.top .brand .ver{font-size:9.5px;line-height:1.1;letter-spacing:.02em;white-space:nowrap;margin-top:1px}'      // この 札の CSS は 本の CSS より 前に 入る → header.top で 強く
        + '#tbrk2{display:block!important}#ptsPill{flex:1 1 0;min-width:0}'
        + '#ptsPill .pp{flex:1 1 auto;min-width:0;justify-content:center;gap:7px;padding:5px 10px 4px}#ptsPill .pl{font-size:10.5px;line-height:1.5}#ptsPill .pv{font-size:14px;line-height:1.35}#ptsPill .pv small{font-size:10.5px}'
        + '#ptsPill.pc1 .pp{gap:4px;padding:5px 5px 4px}#ptsPill.pc1 .pl{font-size:9.5px;letter-spacing:0}#ptsPill.pc1 .pv{font-size:12.5px}#ptsPill.pc1 .pv small{font-size:9.5px}#ptsPill.pc2 .pl{display:none}'
        + 'header.top .top-in #rsvBtn~#msBtn{margin-left:0!important}'
        + 'header.top .top-in.tl #rsvBtn{margin-left:var(--tl,auto)!important;flex:1 1 auto;justify-content:center}'
        + 'header.top .top-in.tc1 #rsvBtn,header.top .top-in.tc1 #msBtn{padding:4px 8px 4px 7px;gap:4px}'
        + 'header.top .top-in.tc2 #rsvBtn,header.top .top-in.tc2 #msBtn{font-size:11.5px;padding:4px 6px 4px 5px;gap:3px}header.top .top-in.tc2 #msBtn .mbd{margin-left:2px;padding:0 4px 0 3px}'
        + 'header.top .top-in.tc3 #rsvBtn,header.top .top-in.tc3 #msBtn{font-size:11px;padding:4px 5px 4px 4px;gap:2px}header.top .top-in.tc3 #rsvBtn svg,header.top .top-in.tc3 #msBtn>svg{width:13px;height:13px}'
        + 'header.top .top-in.tc3 #msBtn .mp{font-size:10px;margin-left:0}header.top .top-in.tc3 #msBtn .mbd{margin-left:1px;padding:0 3px 0 2px;gap:2px;font-size:11px}header.top .top-in.tc3 #msBtn .mbd svg{width:11px;height:11px}'
        + 'header.top .top-in.tc3 #rsvBtn .rvn{min-width:16px;height:17px;margin-left:1px;padding:0 4px;font-size:11px}header.top .top-in.tc3 #rsvBtn~#msBtn{margin-left:-2px!important}}';
      document.head.appendChild(st);
    }
    const top = $('header.top .top-in'), brand = $('header.top .brand');
    if (!top || !brand) return;
    let pill = $('#ptsPill');
    if (!pill) {
      pill = document.createElement('button'); pill.type = 'button'; pill.id = 'ptsPill'; pill.setAttribute('data-gopt', 'points');
      brand.insertAdjacentElement('afterend', pill);
      if (window.__TEST && !$('#testTag')) { const t = document.createElement('span'); t.id = 'testTag'; t.textContent = 'テスト版'; pill.insertAdjacentElement('afterend', t); }
    }
    const b = W ? B() : { paid_pack: 0, paid_sub: 0, free: 0, total: 0 };
    // 第4.139版（まさちゃん 11/10 11:46「上のところに表示されてる時は、合計のポイントだけ表示するようにして！」「事前に、99999まで入るようにして作ってみて！」）：
    //   札は 合計だけ（前は 購入P＝買ったP＋もらったP と サブスクP の 2つ）。内わけ（購入ポイント・サブスクポイント・獲得ポイント）は 押すと 出る ポイントの 窓の「ポイントの詳細」
    const tot = b.total != null ? b.total : b.paid_pack + b.paid_sub + b.free;
    // 第4.242版（まさちゃん 2026/11/29 00:09「ポイントが2500ポイント切ったら、ポイントの項目のところにびっくりマークつけてお知らせして！ 開くと、お世話をしてポイント大量ゲットを目指そう！…」）：
    //   使える ポイント（合計＋預かり：avail）が LOW_PT（2,500P）より 少ない ときは 札に「！」（.pwn）→ 押すと ポイントの お知らせ（pt_note.js：下の data-gopt の ところ）
    const low = !!W && avail() < LOW_PT;
    if (pill.classList.contains('low') !== low) pill.classList.toggle('low', low);
    pill.innerHTML = `<span class="pp">${low ? '<span class="pwn" aria-hidden="true">!</span>' : ''}<span class="pl">ポイント</span><span class="pv">${yen(tot)}<small>P</small></span></span>`;
    pill.setAttribute('aria-label', low ? `所有ポイント（合計）。ポイントが${yen(LOW_PT)}Pより少ないよ。押すとポイントのお知らせ` : '所有ポイント（合計）。押すとポイントの詳細（購入ポイント・サブスクポイント・獲得ポイント）と買う・サブスク');
    pill.title = (low ? `！ポイントが${yen(LOW_PT)}Pより少ないよ（押すとお知らせ）・` : '') + `合計 ${yen(tot)}P（購入ポイント ${yen(b.paid_pack)}・サブスクポイント ${yen(b.paid_sub)}・獲得ポイント ${yen(b.free)}）・上限 ${yen(P.CAP)}P` + (W && holdN() ? `・預かり ${yen(holdN())}P` : '');
    alignLater();
  }
  // ---------- 上の帯の 左の そろえ（第4.139版）：ポイントの 札と 結果待ちの 左はしを ロゴの すぐ 右の 線に ----------
  //   1段目は CSS だけ（札が のびる）。2段目は ロゴの はば（壁紙の 字で かわる）が いる ので ここで 数える：--tl＝ロゴの はば＋すきま。
  //   2段目の はばが 足りない ときは つめる 段を 上げる。字・数・壁紙・画面の はばが かわる たびに（ResizeObserver）数え直す
  let alignRaf = 0, alignRO = null; const alignSeen = new WeakSet();
  function alignLater() { if (!alignRaf) alignRaf = requestAnimationFrame(alignTop); }
  function alignTop() {
    if (alignRaf) { cancelAnimationFrame(alignRaf); alignRaf = 0; }
    const top = $('header.top .top-in'); if (!top) return;
    const brand = $('.brand', top), pill = $('#ptsPill'), man = $('#manBtn'), rsv = $('#rsvBtn'), ms = $('#msBtn');
    try {
      if (!alignRO && window.ResizeObserver) alignRO = new ResizeObserver(alignLater);
      if (alignRO) [top, brand, pill, man, rsv, ms].forEach(e => { if (e && !alignSeen.has(e)) { alignSeen.add(e); alignRO.observe(e); } });
    } catch (e) { /* なし */ }
    top.classList.remove('tl', 'tc1', 'tc2', 'tc3'); if (pill) pill.classList.remove('pc1', 'pc2');
    if (!brand || !pill || window.innerWidth > 599) return;
    const R = e => e.getBoundingClientRect(), F = (e, k) => parseFloat(getComputedStyle(e)[k]) || 0;
    // 1段目：札の 中身（「ポイント」＋数）が 札より 広い → つめる
    const pp = $('.pp', pill);
    if (pp) {
      const over = () => { const k = [...pp.children].filter(c => R(c).width > 0); return k.reduce((a, c) => a + R(c).width, 0) + F(pp, 'columnGap') * Math.max(0, k.length - 1) + F(pp, 'paddingLeft') + F(pp, 'paddingRight') > pill.clientWidth + 0.5; };
      if (over()) { pill.classList.add('pc1'); if (over()) pill.classList.add('pc2'); }
    }
    // 2段目：結果待ち〜ミッションの しぜんな はば（右よせの まま）が、線（ロゴの 右＋すきま）から 右はしまでに 入るか
    if (!rsv || !ms) return;
    const tr = R(top), left = tr.left + F(top, 'paddingLeft'), right = tr.right - F(top, 'paddingRight');
    const x0 = R(brand).right + F(top, 'columnGap'), span = right - x0;
    const nat = () => (Math.abs(R(ms).top - R(rsv).top) < 10 ? R(ms).right - R(rsv).left : 1e9);
    const fit = () => nat() <= span - 0.5;                                                              // 0.5px の よゆう（ぎりぎりだと ミッションが 次の 段へ 落ちる）
    let ok = fit();
    for (const c of ['tc1', 'tc2', 'tc3']) { if (ok) break; top.classList.add(c); ok = fit(); }
    if (ok) { top.style.setProperty('--tl', (x0 - left).toFixed(1) + 'px'); top.classList.add('tl'); }
  }

  // ---------- テスト版（TENGEL_TEST=1 で 作った アプリだけ・App Store には 出さない）：はじめから 10,000P・設定の いちばん上に「テスト版の道具」 ----------
  const TEST_GIFT = 10000;
  async function testGift() {
    if (!window.__TEST || !W || P.has(W.events, 'gift-test')) return;
    const need = TEST_GIFT - total(); if (need <= 0) return;   // 初回の 8,000P（第4.261版：前は 5,000P）と 合わせて ちょうど 10,000P に（しるしが あって 8,000P が 出ない 端末では 10,000P）。はじめから 10,000P は テスト版 だけ（販売版は 0P から 初回の 8,000P だけ：まさちゃん 2026-11-25・2026-12-03）
    W.events.push(P.giftEvent(Date.now(), need, 'gift-test', 'テスト版のポイント'));
    await save(); paintAll();
    toast(`🧪 テスト版：初めから${pts(TEST_GIFT)}入っているよ`, 3200);
  }
  // 第4.81版（まさちゃん「ノーマルど的中のノーマルど的中ボタン入れて！ ど的中紫雷的中は、極ど的中ボタンにして！」）：ど的中は ノーマルど的中（nd：動画）と
  // 極ど的中（sd：紫電）の 2つ（くじで どちらか）。前の「ど的中」（fz：本番では もう 出ない 前の 形）は ノーマルど的中に いれかえた
  // 第4.86版（まさちゃん「あと一枚目の的中ボタン各種の、赤い×が書いてある演出消して！」）：隠れど的中・超プレミアムど的中・神様的中は アプリから 消した（ボタンも なし）
  // 第4.162版（まさちゃん 2026/11/12 22:56「プレミアムど的中／超プレミアム神様的中／この二つ消して！」）：プレミアムど的中・超プレミアム神様的中は アプリから 消した（ボタンも なし）
  // 第4.165版（まさちゃん 2026/11/13 11:52「あと、ノーマル的中の演出消して！」）：ノーマルど的中は アプリから 消した（ボタンも なし）。ど的中は 極ど的中 だけ
  const TEST_FX = [['hit', '的中'], ['big', 'デカ的中'], ['sd', '極ど的中'], ['miss', 'ハズレ'], ['sgd', '超神様的中'], ['gk', '神様極的中']];   // 第4.117版：神様極的中
  // 第4.307版（まさちゃん 2026/12/17 01:08「カットインのテストできるようにテスト版に入れて！」）：カットイン 8種類（cutin.js：App Store版 だけ）を ボタンで 出す・順番に ぜんぶ・
  //   「結果を入れたとき必ず出す」（くじを 引かない：TengelCutin._always）。名前は 本文の 字に ある 字で（「薔」「薇」「雷」は ない → 赤ばら・5体の馬）
  const TEST_CI = [['red', '赤'], ['pink', 'ピンク'], ['rose', '赤ばら'], ['phantom', '幻の馬'], ['clock', '歯車時計'], ['god', '神様馬'], ['five', '5体の馬'], ['duo', '幻の馬と神様馬']];
  let ciBusy = false;
  async function testCutin(ids) {
    const C = window.TengelCutin;
    if (!C) { toast('この作り方にはカットインが入っていないよ', 2600); return; }
    if (ciBusy) return;
    ciBusy = true;
    try {
      C.warm(); const F = window.TengelFx, calm = !!(F && F.calm && F.calm());
      for (const id of ids) {
        if (C.busy()) C.stop();
        const ok = await C.play(id, { calm });
        if (!ok && !C.ready()) { toast('カットインの絵が読めなかったよ', 2600); break; }
      }
    } finally { ciBusy = false; }
  }
  // 第4.327版（まさちゃん 2026/12/30 21:43）：判定の演出（yomi.js：TengelYomi）を ボタンで 出す（その 層の 動画。画像は 読まない・ポイントは 使わない）
  const TEST_YM = [['A', 'A層'], ['B', 'B層'], ['C0', 'C層①'], ['C1', 'C層②'], ['C2', 'C層③']], TEST_YT = [['01', 'テンゲル'], ['02', 'かわいい']];
  let ymBusy = false;
  async function testYomi(list) {
    const Y = window.TengelYomi;
    if (!Y) { toast('この作り方には判定の演出が入っていないよ', 2600); return; }
    if (!Y.on()) { toast('設定の「判定の演出」がオフだよ。オンにすると出るよ', 3000); return; }
    if (ymBusy) return;
    ymBusy = true;
    try { for (const [t, k] of list) if (!(await Y.preview(k, t))) { toast('判定の演出の動画が読めなかったよ', 2600); break; } } finally { ymBusy = false; }
  }
  const ciAlwLabel = () => `結果を入れたとき必ず出す：${window.TengelCutin && window.TengelCutin._always ? 'オン' : 'オフ'}`;
  // ためす 結果：14頭・3連単 11→8→2（11＝11番人気の 超大穴・8＝8番人気の 大穴・2＝2番人気）・馬単 11→8 的中・ワイド 不的中（的中は 馬単だけ・ハズレは 当たりなし）
  function testSpec(kind) {
    const tri = { t: '3連単', state: '的中', hits: [[11, 8, 2]], n: 18 }, um = { t: '馬単', state: '的中', hits: [[11, 8]], n: 9 }, wd = { t: 'ワイド', state: '不的中', hits: [], n: 6 };
    const rows = kind === 'miss' ? [Object.assign({}, tri, { state: '不的中', hits: [] }), Object.assign({}, um, { state: '不的中', hits: [] }), wd] : kind === 'hit' ? [Object.assign({}, tri, { state: '不的中', hits: [] }), um, wd] : [tri, um, wd];
    return { r: 9, n: 14, rows: rows, ranks: { 11: 11, 8: 8, 2: 2, 6: 1, 10: 3 }, force: kind, streak: kind === 'miss' ? 0 : ((W && W.board.streak) || 0) + 1 };
  }
  // 第4.169版（まさちゃん 2026/11/14 10:32「テスト版のみに全てをリセットできる機能つけて！」）：ぜんぶ リセット の たしかめる 窓。
  //   画面の まん中の 窓（うしろは 押せない・右下の 丸い ボタンにも かくれない）。confirm() は アプリの 中では 出ない ので 使わない。
  //   窓が 出て から WIPE_WAIT ミリ秒は「リセット する」と うしろの タップを 受けない（つづけて 2回 押した ゆびで 消さない・すぐ とじない）。「やめる」は いつでも
  //   消す しかけ そのものは reset_all.js（テスト版に だけ 入る）
  let wipeAt = 0;
  const WIPE_WAIT = 700;
  function wipeClose() { const w = $('#testWipe'); if (w) w.remove(); wipeAt = 0; }
  function wipeAsk() {
    if (!window.__TEST || $('#testWipe')) return;
    if (!$('#twCss')) {
      const st = document.createElement('style'); st.id = 'twCss';
      st.textContent = '#testWipe{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:calc(var(--sat,0px) + 16px) 16px calc(var(--sab,0px) + 16px);background:rgba(8,12,26,.55)}'
        + '#testWipe .twbox{width:100%;max-width:520px;max-height:100%;overflow:auto;box-sizing:border-box;background:var(--surface);color:var(--ink);border:2px solid var(--bad);border-radius:16px;padding:18px 18px 16px;box-shadow:0 14px 40px rgba(0,0,0,.35)}'
        + '#testWipe h3{margin:0 0 8px;font-size:17px;color:var(--bad)}#testWipe p{margin:0 0 12px;font-size:14.5px;line-height:1.65}';
      document.head.appendChild(st);
    }
    const box = document.createElement('div');
    box.id = 'testWipe'; box.setAttribute('role', 'alertdialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'twTitle');
    box.innerHTML = '<div class="twbox"><h3 id="twTitle">本当に全部消す？</h3>'
      + '<p>買ったレースの記録・マザーデータ・ポイント・着せ替え・トレーニングセンター・ログインボーナス・設定が全部消えて、アプリを初めて開いたときの形に戻るよ。<b>元には戻せない</b>よ。</p>'
      + '<p>残したい記録は、先に設定の「バックアップを保存」でファイルに保存してね（記録は後で戻せる・ポイントは戻らない）。</p>'
      + '<div class="row"><button type="button" class="btn danger" data-test="wipego">リセットする</button><button type="button" class="btn ghost" data-test="wipeno">やめる</button></div></div>';
    document.body.appendChild(box); wipeAt = Date.now();
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-test]');
      if (b && b.dataset.test === 'wipeno') { wipeClose(); return; }
      if (Date.now() - wipeAt < WIPE_WAIT) return;
      if (e.target === box) { wipeClose(); return; }      // うしろを 押す＝やめる
      if (!b || b.dataset.test !== 'wipego') return;
      if (!window.TengelReset) { toast('この版ではリセットできないよ', 2600); return; }
      $$('#testWipe button').forEach(x => { x.disabled = true; });
      window.TengelReset.run();      // しるしを 置いて 開き直す → 開き直した ページの はじめに ぜんぶ 消す
    });
    const no = box.querySelector('[data-test=wipeno]'); if (no) { try { no.focus({ preventScroll: true }); } catch (x) { /* なし */ } }
  }
  // 第4.283版（まさちゃん 2026/12/12 23:54「射的抽選のやつ入ってなくない？」）：射的抽選は ウルトラパック（課金）を 買った 人 だけ。テスト版には「買ったことにする」が なかった →
  //   テスト版（window.__TEST）だけ、ウルトラパックを 買ったことに する（App Storeの 買い物は しない）。本当の 買い物と 同じ 道（takeTx：持った しるし・特典・tengel:ultra）
  //   → 射的抽選（トレーニングセンターの 入口が 2枚の 束）・新弾パック「五宝の覚醒」・新しい壁紙6種類。トレーニングセンターの 道具箱（tc/tc_test.js）からも 使う（window.TengelTestUltra）
  async function testUltraOwn() {
    if (!window.__TEST || !W) return 'no';
    if (P.ultraOwned(W.events)) return 'had';
    const now = Date.now(), id = 'test-ultra-' + now;
    takeTx.held = 0; takeTx.ultra = null;
    await takeTx({ id, originalId: id, product: P.ULTRA.product, kind: 'unlock', date: new Date(now).toISOString() }, 'buy');      // 'buy'：本当の 買い物と 同じ（中の お知らせは 出さない・下で 出す）
    if (!P.ultraOwned(W.events)) return 'no';
    const u = takeTx.ultra || {}, held = takeTx.held || 0;
    toast('🧪 ウルトラパックを買ったことにしたよ。射的抽選・新弾パック「五宝の覚醒」・新しい壁紙6種類と結果ボード6枚が使えるよ' + (u.already ? '' : `。特典：${ultraGift()}`) + heldNote(held), 6000);
    paintAll(); return 'ok';
  }
  if (window.__TEST) window.TengelTestUltra = testUltraOwn;
  function testCard() {
    if (!window.__TEST) return;
    const set = $('#v-set'); if (!set || $('#setTest')) return;
    const c = document.createElement('div'); c.className = 'card setsec'; c.id = 'setTest';
    c.innerHTML = '<h2>テスト版の道具</h2><p class="hint" style="margin:0 0 8px">このカードはテスト版だけ（App Storeに出すアプリにはない）。初めから10,000P入っているよ。</p>'
      + '<div class="row" style="margin-bottom:10px"><button type="button" class="btn" data-test="pts">10,000P足す</button><button type="button" class="btn" data-test="pts100">上限（' + pts(P.CAP) + '）まで足す</button><button type="button" class="btn" data-test="ptcap">上限にそろえる</button><button type="button" class="btn" data-test="ptsub">サブスク ' + yen(P.PRODUCTS['jp.tengel.app.sub9200'].points) + 'Pが届いたことにする</button></div>'      // 第4.230版：数は 商品の 表から（12,500P）
      + '<p class="hint" style="margin:0 0 6px">的中ボタンを試す（14頭・3連単 11→8→2の結果で出す。くじは引かない）</p>'
      + '<div class="row">' + TEST_FX.map(x => `<button type="button" class="btn" data-test="fx" data-kind="${x[0]}">${x[1]}</button>`).join('') + '</div>'
      + '<p class="hint" style="margin:10px 0 6px">結果ボードの色を試す（次の的中を、続けて何回目の的中にするか。上の「的中ボタンを試す」も、記録タブで結果を入れたときも、その色になるよ）</p>'
      + '<div class="row">' + ['1回目（銅）', '2回目（銀）', '3回目（金）', '4回目（虹）'].map((x, j) => `<button type="button" class="btn" data-test="bstk" data-n="${j}">${x}</button>`).join('') + '</div>'
      // 第4.307版：カットイン（くじは 引かない・押すと すぐ 出る）
      + '<p class="hint" style="margin:10px 0 6px">カットインを試す（くじは引かない・押すとすぐ出る。「演出を控えめにする」がオンなら控えめで出るよ）</p>'
      + '<div class="row">' + TEST_CI.map(x => `<button type="button" class="btn" data-test="ci" data-id="${x[0]}">${x[1]}</button>`).join('') + '<button type="button" class="btn" data-test="ciall">8種類を順番に</button></div>'
      + '<p class="hint" style="margin:10px 0 6px">オンにすると、記録タブで結果を入れて当たりが決まったとき、くじを引かずに必ずカットインが出るよ（どの絵かは当たりの大きさで決まる・設定の「的中エフェクト」がオフなら出ないよ）</p>'
      + '<div class="row"><button type="button" class="btn" data-test="cialw" aria-pressed="false">' + ciAlwLabel() + '</button></div>'
      + (window.TengelYomi ? '<p class="hint" style="margin:10px 0 6px">判定の演出を試す（オッズ画像を読み取ったときの演出。画像は読まない・ポイントは使わない。本番は壁紙で絵が決まる・ここでは2つとも試せるよ）</p>'
        + TEST_YT.map(t => '<div class="row" style="margin-bottom:6px"><span class="small" style="min-width:4.6em">' + t[1] + '</span>' + TEST_YM.map(x => `<button type="button" class="btn" data-test="ym" data-t="${t[0]}" data-k="${x[0]}">${x[1]}</button>`).join('') + '</div>').join('')
        + '<div class="row"><button type="button" class="btn" data-test="ymall">10種類を順番に</button></div>' : '')
      + '<p class="hint" style="margin:10px 0 6px">結果ボードカスタム（App Storeの買い物はしない）：<span id="testBoard"></span></p>'
      + '<div class="row"><button type="button" class="btn" data-test="bown">買ったことにする</button><button type="button" class="btn" data-test="bread">読み込み +' + P.BOARD.steps[0][1] + '</button><button type="button" class="btn" data-test="ball">10枚全部解放</button></div>'
      + '<p class="hint" style="margin:10px 0 6px">ポイントと帯の結果ボード（ポイントは使わない・帯は壁紙も一緒に使えるようになるよ。ウルトラパックの6枚は、下でウルトラパックを買ったことにしてから押してね）</p>'
      + '<div class="row"><button type="button" class="btn" data-test="brest">結果ボードを全部解放</button></div>'
      + '<p class="hint" style="margin:10px 0 6px">壁紙パック（App Storeの買い物はしない）：<span id="testPack"></span></p>'
      + '<div class="row"><button type="button" class="btn" data-test="pown">買ったことにする</button><button type="button" class="btn" data-test="pread">読み込み +5</button><button type="button" class="btn" data-test="pall">全部解放</button></div>'
      + '<p class="hint" style="margin:10px 0 6px">お得パック（壁紙パックと結果ボードカスタムのセット・App Storeの買い物はしない）：<span id="testBundle"></span></p>'
      + '<div class="row"><button type="button" class="btn" data-test="uown">買ったことにする</button></div>'
      + '<p class="hint" style="margin:10px 0 6px">ウルトラパック（射的抽選・新弾パック「五宝の覚醒」・新しい壁紙6種類・結果ボード6枚・特典つき・App Storeの買い物はしない）：<span id="testUltra"></span></p>'
      + '<div class="row"><button type="button" class="btn" data-test="lown">買ったことにする</button></div>'
      + '<p class="hint" style="margin:10px 0 6px">トレーニングセンターのチケット（壁紙1つが' + P.TICKET_OFF + '%オフか' + pts(P.TICKET_POINTS) + 'に変えるか選べる）：<span id="testTk"></span></p>'
      + '<div class="row"><button type="button" class="btn" data-test="tkadd">チケットを1枚もらう</button></div>'
      // 第4.242版：ポイントの お知らせ（使える ポイントが 2,500P より 少ない とき 上の ポイントに「！」→ 押すと お知らせ：pt_note.js）を 試す
      + '<p class="hint" style="margin:10px 0 6px">ポイントのお知らせ（' + pts(LOW_PT) + 'より少ないとき上のポイントに「！」）</p>'
      + '<div class="row"><button type="button" class="btn" data-test="ptnote">お知らせを見る</button><button type="button" class="btn" data-test="ptlow">' + pts(1000) + 'にする（「！」を試す）</button></div>'
      // 第4.154版：トレーニングセンターの テスト（幻の馬・神様馬を 出す／お世話の 当たりを えらぶ）は トレーニングセンターの 中の 道具箱（tc/tc_test.js）
      //   「幻」の 字は テーマの しぼった 字に ない ので、ここは ひらがな（この 画面は テーマの 字で 出る。トレーニングセンターの 中は 別の 字）
      + '<p class="hint" id="testTcHint" style="margin:10px 0 6px">トレーニングセンターのテスト（幻の馬・神様馬を出す／ルーレットなどお世話の当たりを全部選べる）：下のボタンか、トレーニングセンターを開いて上の「🧪 テスト」を押してね</p>'
      // 第4.165版（まさちゃん 2026/11/13 11:46「トレーニングセンターのルーレット抽選や幻の馬、神様馬のテストができるようにする」）：ここからも 道具箱を 開ける（トレーニングセンターを 開いて 道具箱を 出す）
      + '<div class="row"><button type="button" class="btn" data-test="tcopen">トレーニングセンターのテスト道具を開く</button></div>'
      // 第4.169版（まさちゃん 2026/11/14 10:32「テスト版のみに全てをリセットできる機能つけて！」）：ぜんぶ リセット（押すと まん中に たしかめる 窓：wipeAsk。消す しかけは reset_all.js＝テスト版に だけ 入る）
      + '<p class="hint" style="margin:16px 0 6px">全部リセット：記録・マザーデータ・ポイント・着せ替え・トレーニングセンター・設定を全部消して、アプリを初めて開いたときの形に戻す（元には戻せない）</p>'
      + '<div class="row"><button type="button" class="btn danger" data-test="wipe">全部リセット</button></div>';
    set.insertBefore(c, set.firstChild);
    c.addEventListener('click', async e => {
      const b = e.target.closest('[data-test]'); if (!b) return;
      if (b.dataset.test === 'pts' || b.dataset.test === 'pts100') {      // 第4.139版：上限（99,999P）まで。「上限まで 足す」は いま 入る ぶん ぜんぶ
        const n = Math.min(b.dataset.test === 'pts100' ? P.CAP : TEST_GIFT, P.room(total()));
        if (n <= 0) { toast(`ポイントがいっぱい（上限 ${pts(P.CAP)}）だよ（今 ${pts(total())}）`, 2600); return; }
        W.events.push(P.giftEvent(Date.now(), n, 'gift-test-' + Date.now(), 'テスト版のポイント')); await save(); paintAll(); toast(`テスト用に${pts(n)}を足したよ（今 ${pts(total())}）`, 2600);
      }
      else if (b.dataset.test === 'ptcap') {      // 上限より 多く 持って いる テスト用の 端末を 上限に そろえる（こえた ぶんを 使った ことに する）
        const over = total() - P.CAP;
        if (over <= 0) { toast(`もう上限（${pts(P.CAP)}）より少ないよ（今 ${pts(total())}）`, 2600); return; }
        const next = P.spend(W.events, over, 'テスト版：上限にそろえる', device(), Date.now()); if (!next) return;
        W.events = next; await save(); paintAll(); toast(`テスト用に${pts(over)}を減らして上限（${pts(P.CAP)}）にそろえたよ`, 3000);
      }
      else if (b.dataset.test === 'ptsub') {      // 第4.139版：サブスクの 更新が 届いた ことに する（App Store の 買い物は しない）。上限を こえる ぶんは あずかりポイントへ → ミッションの 窓で 補充を ためせる
        const now = Date.now(), e = P.txEvent(W.events, { id: 'test-' + now, product: 'jp.tengel.app.sub9200', date: new Date(now).toISOString() }, now);
        if (!e) return;
        const c = credit(e); await save(); paintAll();
        toast(`🧪 サブスクの${pts(c.added + c.held)}が届いたことにしたよ（今 ${pts(total())}）${heldNote(c.held)}`, c.held ? 6000 : 3000);
      }
      else if (b.dataset.test === 'ptnote') { if (window.TengelPtNote) window.TengelPtNote.open(); }      // 第4.242版
      else if (b.dataset.test === 'ptlow') {      // 第4.242版：1,000P に する（減らした ぶんは 使った ことに する）→ 上の ポイントに「！」
        const over = total() - 1000;
        if (over <= 0) { toast(`もう${pts(1000)}以下だよ（今 ${pts(total())}）`, 2600); return; }
        const next = P.spend(W.events, over, 'テスト版：ポイントのお知らせを試す', device(), Date.now()); if (!next) return;
        W.events = next; await save(); paintAll(); toast(`🧪 テスト用に${pts(over)}を減らして${pts(1000)}にしたよ（上のポイントに「！」）`, 3200);
      }
      else if (b.dataset.test === 'fx' && window.TengelFx) { try { window.TengelFx.prime(); } catch (x) { /* なし */ } window.TengelFx.show(testSpec(b.dataset.kind)); }
      else if (b.dataset.test === 'bstk') { W.board.streak = Math.max(0, Math.min(3, Math.floor(+b.dataset.n) || 0)); W.board.mstreak = 0; await save(); boardEmit('select', {}); toast(`🧪 次の的中を${b.textContent}にしたよ`, 2600); }      // 第4.329版：続けて 当たった 数
      else if (b.dataset.test === 'ci') { testCutin([b.dataset.id]); return; }      // 第4.307版：カットイン 1つ
      else if (b.dataset.test === 'ciall') { testCutin(TEST_CI.map(x => x[0])); return; }      // 8種類を 順番に（タップで 早送り）
      else if (b.dataset.test === 'ym') { testYomi([[b.dataset.t, b.dataset.k]]); return; }      // 第4.327版：判定の演出 1つ
      else if (b.dataset.test === 'ymall') { testYomi(TEST_YT.flatMap(y => TEST_YM.map(x => [y[0], x[0]]))); return; }      // 10種類を 順番に（タップで 次へ）
      else if (b.dataset.test === 'cialw') {      // 結果を 入れた とき 必ず 出す（くじを 引かない）
        const C = window.TengelCutin; if (!C) { toast('この作り方にはカットインが入っていないよ', 2600); return; }
        C._always = !C._always; b.textContent = ciAlwLabel(); b.setAttribute('aria-pressed', String(!!C._always));
        toast(C._always ? '🧪 結果を入れて当たりが決まったら、必ずカットインが出るよ' : '🧪 カットインはいつものくじに戻したよ', 3000); return;
      }
      else if (b.dataset.test === 'bown') { if (!P.boardOwned(W.events)) { const now = Date.now(); W.events.push(P.txEvent(W.events, { id: 'test-' + now, product: P.BOARD.product, date: new Date(now).toISOString() }, now)); await save(); boardEmit('owned', { src: 'test' }); toast('🧪 結果ボードカスタムを買ったことにしたよ', 2600); } }
      else if (b.dataset.test === 'bread' || b.dataset.test === 'ball') {
        if (!P.boardOwned(W.events)) { toast('先に「買ったことにする」を押してね', 2600); return; }
        const n0 = P.boardUnlocked(W.board.reads);
        W.board.reads = b.dataset.test === 'ball' ? P.BOARD_NEED[P.BOARD_NEED.length - 1] : W.board.reads + P.BOARD.steps[0][1];
        const got = boardOpened(n0, P.boardUnlocked(W.board.reads));
        await save(); if (got.length) boardEmit('unlock', { item: got[got.length - 1].id, no: got[got.length - 1].no, many: got.length });
      }
      else if (b.dataset.test === 'brest') {      // 第4.329版：ポイントと 帯の 結果ボード（ウルトラパックの 6枚は 持って いる とき）を 0P で 解放
        const n0 = P.boardCount(W.events, W.board.reads);
        P.BOARD_ITEMS.forEach(x => {
          const key = x.how === 'band' ? 'theme:' + x.id : x.price > 0 && (x.how !== 'ultra' || P.ultraOwned(W.events)) ? P.boardKey(x.id) : '';
          if (!key || P.unlocked(W.events, key)) return;
          const nx = P.unlock(W.events, key, 0, device(), NOW()); if (nx) W.events = nx;
        });
        await save(); boardEmit('select', {}); toast(`🧪 結果ボードを${P.boardCount(W.events, W.board.reads) - n0}枚解放したよ（今 ${P.boardCount(W.events, W.board.reads)}/${P.BOARD_ITEMS.length}枚）`, 3200);
      }
      else if (b.dataset.test === 'tcopen') { if (typeof window.TCOpen === 'function') window.TCOpen({ test: true }); return; }
      else if (b.dataset.test === 'wipe') { wipeAsk(); return; }      // 第4.169版：ぜんぶ リセット（たしかめる 窓を 出す だけ）
      else if (b.dataset.test === 'tkadd') {      // 第4.141版：チケットを ためす（当たりは まれ（第4.142版から 1/600）なので テスト版では ここから）
        try { window.TCInfo.backTicket(); } catch (x) { /* なし */ }
        try { document.dispatchEvent(new CustomEvent('tengel:tc')); } catch (x) { /* なし */ }
        paintTestBoard(); toast(`🧪 チケットを1枚足したよ（今 ${window.TCInfo ? window.TCInfo.tickets() : 0}枚）。設定の「着せ替え」で使えるよ`, 4200);
      }
      else if (b.dataset.test === 'uown') { if (!P.bundleOwned(W.events)) { const now = Date.now(); W.events.push(P.txEvent(W.events, { id: 'test-bundle-' + now, product: P.BUNDLE.product, date: new Date(now).toISOString() }, now)); await save(); unlockEmit('bundle', 'owned', { src: 'test' }); toast('🧪 お得パックを買ったことにしたよ（壁紙パックと結果ボードカスタム）', 2600); } }
      else if (b.dataset.test === 'lown') { const r = await testUltraOwn(); if (r === 'had') toast('🧪 ウルトラパックはもう買ったことになっているよ', 2600); else if (r !== 'ok') toast('買ったことにできなかったよ', 2600); }      // 第4.283版
      else if (b.dataset.test === 'pown') { if (!P.packOwned(W.events)) { const now = Date.now(); W.events.push(P.txEvent(W.events, { id: 'test-pack-' + now, product: P.WALLPACK.product, date: new Date(now).toISOString() }, now)); await save(); packEmit('owned', { src: 'test' }); toast('🧪 壁紙パックを買ったことにしたよ', 2600); } }
      else if (b.dataset.test === 'pread' || b.dataset.test === 'pall') {
        if (!P.packOwned(W.events)) { toast('先に「買ったことにする」（壁紙パック）を押してね', 2600); return; }
        const n0 = P.packUnlocked(W.pack.reads);
        W.pack.reads = b.dataset.test === 'pall' ? P.WALLPACK.every * P.WALLPACK.n : W.pack.reads + P.WALLPACK.every;
        const n1 = P.packUnlocked(W.pack.reads);
        await save(); if (n1 > n0) packEmit('unlock', { no: n1, many: n1 - n0 });
      }
      paintTestBoard();
    });
    paintTestBoard();
  }
  function paintTestBoard() {
    const el = $('#testBoard'); if (!el || !W) return; const i = boardInfo(); const nm = id => (id === 'none' ? 'いつもの' : ((P.BOARD_ITEMS.find(x => x.id === id) || {}).name || 'まだ'));
    el.textContent = `${i.owned ? '買った' : 'まだ'}・読み込み ${i.reads}・解放 ${i.n}/${i.total}（全部で ${i.count}/${i.list.length}枚）・的中 ${nm(i.selHit)}・ハズレ ${nm(i.selMiss)}`;
    const tkEl = $('#testTk'); if (tkEl) tkEl.textContent = `今 ${window.TCInfo ? window.TCInfo.tickets() : 0}枚`;
    const ep = $('#testPack'); if (ep) { const k = packInfo(); ep.textContent = `${k.owned ? '買った' : 'まだ'}・読み込み ${k.reads}・解放 ${k.n}/${k.total}`; }
    const eb = $('#testBundle'); if (eb) eb.textContent = P.bundleOwned(W.events) ? '買った' : 'まだ';
    const eu = $('#testUltra'); if (eu) eu.textContent = P.ultraOwned(W.events) ? '買った' : 'まだ';      // 第4.283版
  }

  // ---------- 外した 壁紙を 解放して いた 人へ 返す（第4.147版・まさちゃん 2026/11/10 22:12「壁紙 …これら全部消して！」：points.js の GONE_THEMES）----------
  //   使った ポイント → 獲得ポイントで 返す（上限を こえる ぶんは あずかる）。チケットで 解放して いた もの（0P）→ チケットを 1枚 返す（tc/tc_launch.js の TCInfo.backTicket）。
  //   1つの 壁紙に 1回 だけ（台帳の back-theme:<名前>）。チケットを 返せなかった とき（TCInfo が まだ ない・トレーニングセンターの 記録が ない）は しるしを 書かない ＝ つぎに 開いた ときに もう一度。
  //   チケットは 端末（localStorage）・台帳は DB と 置き場が ちがう ので、チケットを 返したら すぐ 端末にも 覚える（GONE_TK）：台帳を 保存する 前に アプリが 閉じても、つぎに 開いた ときに 2枚目は 返さない
  //   使って いた 壁紙は kisekae.js が「いつもの」に もどす（一覧に ない 名前は 使えない）
  const GONE_TK = 'tengel.gonetk';
  const goneTkDone = () => { try { const a = JSON.parse(localStorage.getItem(GONE_TK) || '[]'); return Array.isArray(a) ? a.map(String) : []; } catch (e) { return []; } };
  async function goneBack() {
    if (!W || typeof P.goneUnlocks !== 'function') return null;
    const list = P.goneUnlocks(W.events, W.hold.map(h => String(h.id)));
    if (!list.length) return null;
    let back = 0, held = 0, tk = 0, changed = false; const names = [];
    list.forEach(g => {
      if (g.cost > 0) {
        const c = credit(P.rowEvent({ id: g.id, reward: g.cost, label: `なくなった壁紙「${g.name}」のポイントを返した` }, NOW()));
        back += c.added + c.held; held += c.held; names.push(g.name); changed = true;
        if (g.tk) { const done = goneTkDone(); if (done.indexOf(g.theme) < 0) { try { if (window.TCInfo && window.TCInfo.backTicket && window.TCInfo.backTicket()) { tk += 1; localStorage.setItem(GONE_TK, JSON.stringify(done.concat([g.theme]))); } } catch (e) { /* なし */ } } }      // 第4.321版：50%オフで 解放して いた ＝ チケットも 返す
      } else {
        const done = goneTkDone();
        let ok = done.indexOf(g.theme) >= 0, fresh = false;      // ok（はじめから）＝もう チケットは 返して ある（前に 開いた とき、台帳を 保存する 前に 閉じた）→ しるし だけ 書く
        if (!ok) {
          try { ok = !!(window.TCInfo && typeof window.TCInfo.backTicket === 'function' && window.TCInfo.backTicket()); } catch (e) { ok = false; }
          if (ok) { fresh = true; try { localStorage.setItem(GONE_TK, JSON.stringify(done.concat([g.theme]))); } catch (e) { /* 覚えられなくても 台帳の しるしが ある */ } }
        }
        if (!ok) return;
        W.events.push(P.rowEvent({ id: g.id, reward: 0, label: `なくなった壁紙「${g.name}」のチケットを返した` }, NOW()));
        changed = true;
        if (fresh) { tk += 1; names.push(g.name); }
      }
    });
    if (!changed) return null;
    await save(); paintAll();
    if (names.length) {
      const what = [back ? pts(back) : '', tk ? `チケット ${tk}枚` : ''].filter(Boolean).join('と');
      toast(`なくなった壁紙（${names.join('・')}）の${what}を返したよ` + heldNote(held), 7000);
    }
    return { names: names, back: back, held: held, tickets: tk };
  }
  // ---------- なくした フィギュアの デザインを 作って いた 人へ 返す（第4.176版・まさちゃん 2026/11/15 21:53「思い出フィギュアのスタンプボードと神様馬&幻の馬ボード消して！」→ 11/16 00:07「間違えた！ 思い出フィギュアは、スタンプボードと神様馬ボードと幻の馬ボードを消して！ 神様馬&幻の馬ボードは残して！」：points.js の FIG_GONE）----------
  //   その フィギュアを 台帳から 外して（飾って いた 場所は 空き）、作った ときに 使った ポイントを 獲得ポイントで 返す（上限を こえる ぶんは あずかる）。
  //   1体に 1回 だけ（台帳の back-fig:<フィギュアの id>）。フィギュアを 外すのと ポイントを 返すのは 同じ 保存（どちらか だけに ならない）
  async function goneFigBack() {
    if (!W || typeof P.goneFigs !== 'function') return null;
    const list = P.goneFigs(W.figs.items, W.events, W.hold.map(h => String(h.id)));
    if (!list.length) return null;
    let back = 0, held = 0; const names = [];
    list.forEach(g => {
      if (!g.paid && g.cost > 0) {
        const c = credit(P.rowEvent({ id: g.back, reward: g.cost, label: `なくなったフィギュア「${g.name}」のポイントを返した` }, NOW()));
        back += c.added + c.held; held += c.held;
      }
      if (names.indexOf(g.name) < 0) names.push(g.name);
    });
    const ids = new Set(list.map(g => g.id));
    W.figs = figNorm({ items: W.figs.items.filter(x => !ids.has(x.id)), slots: W.figs.slots });
    await save(); paintAll();
    try { document.dispatchEvent(new CustomEvent('tengel:fig')); } catch (e) { /* なし */ }
    toast(`なくなったフィギュア（${names.join('・')}）の${pts(back)}を返したよ` + heldNote(held), 7000);
    return { names: names, back: back, held: held, n: list.length };
  }
  // tc_launch.js（TCInfo）は この ファイルの あとに 読まれる ので、ページを 読みおわって から。
  //   アプリを 開いた ときの 画面（#gate：html.gateon）が 出て いる あいだは 待つ（お知らせが その うしろで 消えない ように。2分 たっても 出て いたら 待たずに 返す）
  function goneBackSoon() {
    let tries = 0;
    const go = () => {
      if (document.documentElement.classList.contains('gateon') && tries++ < 400) { setTimeout(go, 300); return; }
      goneBack().catch(() => { /* つぎに 開いた とき */ }).then(() => goneFigBack()).catch(() => { /* つぎに 開いた とき */ });      // 第4.176版：なくした フィギュアの デザインも
    };
    const run = () => setTimeout(go, 600);
    if (document.readyState === 'complete') run(); else window.addEventListener('load', run, { once: true });
  }

  // ---------- 起動 ----------
  let resolveReady; const walletReady = new Promise(r => { resolveReady = r; });
  async function boot() {
    gateOpen();
    cards(); testCard();
    try {
      await TL.ready;
      const doc = await TL.getMeta('wallet').catch(() => null);
      W = normalize(doc);
      if (!doc) await save();
    } catch (e) { W = normalize(null); }
    resolveReady();
    paintAll();
    emit();      // 第4.292版：台帳を 読んだ ことを 知らせる（前は 新しく 作った とき だけ：判定の ゾーンの 枠複・枠単が 起動の 直後に 出ない ことが あった・フィギュア／トレーニングセンターの 札も 読み直す）
    try { await giftCheck(); } catch (e) { /* つぎに開いたとき */ }
    try { await testGift(); } catch (e) { /* テスト版だけ */ }
    goneBackSoon();                                  // 第4.147版：外した 壁紙の ポイント・チケットを 返す（1回 だけ）
    autoCompact().catch(() => {});                   // 第4.212版：3年より 前の 履歴を 1行に まとめる
    pullTransactions().then(pullEntitlements).catch(() => {});
    refreshSubStatus().catch(() => {});
  }
  // 第4.212版：古い 履歴を まとめる（points.js の compact）。自動＝3年より 前（時計の 番人で たしかめて から：iPhone の 日付を 進めても まとめない）・
  //   「古い台帳をリセットする」（old_reset.js）＝えらんだ 所 まで。残高・解放した もの・受け取った ミッションは かわらない
  const histRows = () => (W ? W.events.filter(e => e && !e.cd && e.kind !== 'carry') : []);
  async function compactTo(cut) { await walletReady; const r = P.compact(W.events, cut); if (!r) return null; W.events = r.events; await save(); paintAll(); return { merged: r.merged, dropped: r.dropped, from: r.from, to: r.to }; }
  async function autoCompact() {
    await walletReady;
    const c = window.TengelClock; if (c && c.ready && typeof c.ready.then === 'function') { try { await c.ready; } catch (e) { /* なし */ } }
    const d = new Date(NOW()); d.setFullYear(d.getFullYear() - 3);
    return compactTo(d.getTime());
  }
  const OLD = {
    rows: () => histRows().length,                                                    // 履歴の 行の 数（まとめた 行・しるしは 数えない）
    first: () => { let t = 0; histRows().forEach(e => { const x = Date.parse(e.at); if (x > 0 && (!t || x < t)) t = x; }); return t; },      // いちばん 古い 行の 時刻（ない ときは 0）
    count: cut => histRows().filter(e => Date.parse(e.at) < +cut).length,              // その 時刻より 前の 行の 数
    carry: () => { const c = W ? P.carryOf(W.events) : null; return c ? { at: c.at, from: c.from, cnt: c.cnt } : null; },
    compact: compactTo, auto: autoCompact
  };
  window.TengelWallet = {
    on: true, ready: walletReady, COST: P.COST, LOW: LOW_PT,
    iapRestore: btn => restore(btn),      // 第4.285版：購入を復元（判定タブの 上の ボタン：tc/tc_launch.js の #rsBtn。btn なしで よぶ ＝ ボタンの 字は かえない）。restore（下）は バックアップから 戻す 口なので 別の 名前
    // 第4.242版：ポイントの お知らせ（pt_note.js）の「ポイントを 購入」の 欄＝ポイントの 窓と 同じ パック・サブスクの 一覧と 買う 動き（data-pt の ボタン → onClick → buy）
    shop: { packs: () => packsHtml(), subs: () => subsHtml(), click: e => onClick(e), load: () => loadProducts(false), status: () => refreshSubStatus() },
    legal: { open: privacyOpen, close: privacyClose, links: legalLinks },      // 第4.257版：サブスクの 所の 利用規約・プライバシーポリシー
    toy: { has: id => unlocked('toy:' + id), ask: toyAsk, list: () => P.TOYS.map(t => ({ id: t[0], name: t[1], on: unlocked('toy:' + t[0]) })), cost: P.COST.toy },      // 第4.212版：おもちゃ
    old: OLD,                                                                                                                                                            // 第4.212版：古い 履歴を まとめる
    balance: () => B(), total, events: () => (W ? W.events.slice() : []), countedN,
    readCharge, readWill, countRace, unlocked, typeLocked, typeAsk, slotUnlocked, unlock, claim, goSettings, lockZoom, gateOpen, gateClose, openMissions, closeMissions, openPoints, closePoints,
    // 第4.130版：トレーニングセンターの 当たり（お世話の ポイント・ルーレット）→ 獲得ポイント（無償）。id は 1回だけ
    //   第4.139版：上限（99,999P）を こえる ぶんは 消さずに あずかる（ミッションの 窓の「あずかりポイント」→ 使って あきが できたら 補充）
    //   第4.254版：quiet（true か、true を 返す 関数＝トレーニングセンターが 開いて いる）＝保存 だけ・画面の 書き直しは あとで 1回（flush・トレーニングセンターを 閉じた とき）
    grant: async (id, n, what, quiet) => {
      await walletReady; if (!W || !id || !(n > 0) || P.has(W.events, id) || P.merged(W.events, id) || W.hold.some(h => h.id === String(id))) return false;      // 第4.212版：merged＝まとめた 行に 入った ログインボーナスの 日付
      const c = credit(P.rowEvent({ id: String(id), reward: Math.round(n), label: String(what || 'トレーニングセンター') }, NOW()));
      if (typeof quiet === 'function' ? quiet() : quiet) await saveQuiet(); else { await save(); paintAll(); }
      if (c.held) toast(`上限${pts(P.CAP)}なので、${pts(c.added + c.held)}のうち${pts(c.held)}は預かったよ（ミッションの窓で補充できるよ）`, 5200);
      return true;
    },
    // 第4.139版：あずかりポイント（上限を こえて 届いた ぶん）。hold＝{ total, paid_sub, paid_pack, free }・avail＝財布＋あずかり（上限まで：使えるかを 見る ときは これ）・refill＝補充
    hold: () => holdSum(), avail, refill,
    flush: flushUI,      // 第4.254版：あとに まわした 画面の 書き直しを いま する（返り値：書き直したか）
    goneBack,      // 第4.147版：外した 壁紙の ポイント・チケットを 返す（起動の ときに 自分で よぶ・もう 返した ものは 何も しない）
    goneFigBack,   // 第4.176版：なくした フィギュアの デザイン（番号 2・6・7）の フィギュアを 外して ポイントを 返す（同じく 起動の ときに 自分で よぶ）
    // 結果ボード（第4.91版・第4.329版から rboard.js が 使う）：unlock＝ポイントで 解放（して 付ける）・buy＝結果ボードカスタムを 買う
    board: { info: boardInfo, active: boardActive, select: boardSelect, unlock: boardBuy, result: boardResult, buy: btn => buy(P.BOARD.product, btn), restore: btn => restore(btn),
      price: () => price(P.BOARD.product), products: () => loadProducts(false) },
    // 壁紙パック（第4.92版・kisekae.js が 使う）
    pack: { info: packInfo, buy: btn => buy(P.WALLPACK.product, btn), restore: btn => restore(btn), price: () => price(P.WALLPACK.product), products: () => loadProducts(false) },
    // 第4.280版：ウルトラパック（kisekae.js・tc_app.js・cb_app.js が 使う）：owned＝持って いるか・html／click＝店の 札（着せ替えでも 同じ 札）
    ultra: { owned: () => !!W && P.ultraOwned(W.events), info: () => P.ULTRA, buy: btn => buy(P.ULTRA.product, btn), restore: btn => restore(btn), price: () => price(P.ULTRA.product), products: () => loadProducts(false), html: () => ultraHtml(), click: e => onClick(e), guide: o => ultraGuide(o) },
    // お得パック（第4.114版・rboard.js と kisekae.js が 使う）：offer＝出すか（単品を どちらも 持って いない とき）
    bundle: { owned: () => !!W && P.bundleOwned(W.events), offer: () => !!W && P.bundleOffer(W.events), buy: btn => buy(P.BUNDLE.product, btn), price: () => price(P.BUNDLE.product), products: () => loadProducts(false) },
    // 思い出フィギュア（第4.134版・fig/fig_app.js）：buy＝ポイントを 使って 作る（unlock-fig:<id>・slot を 渡せば そこに 飾る）・place＝飾る 場所（40こ：第4.201版）を 書く
    fig: {
      // 第4.176版：なくした デザイン（points.js の FIG_GONE）の フィギュアは 渡さない（ポイントを 返して 台帳から 外す 前でも）
      items: () => (W ? JSON.parse(JSON.stringify(W.figs.items.filter(x => !P.figGone(x.n)))) : []),
      slots: () => { if (!W) return Array(FIG_SLOTS).fill(null); const gone = new Set(W.figs.items.filter(x => P.figGone(x.n)).map(x => x.id)); return W.figs.slots.map(v => (v && gone.has(v) ? null : v)); },
      buy: async (item, cost, slot) => {
        await walletReady;
        if (!item || typeof item.id !== 'string' || !item.id || !(+item.n >= 1 && +item.n <= 8) || P.figGone(item.n) || !(cost > 0)) return { ok: false, why: 'bad' };
        if (W.figs.items.some(x => x.id === item.id)) return { ok: false, why: 'dup' };
        ensure(Math.round(cost));
        const next = P.unlock(W.events, 'fig:' + item.id, Math.round(cost), device(), NOW());
        if (!next) return { ok: false, why: 'short', need: Math.round(cost) - total() };
        W.events = next;
        const it = JSON.parse(JSON.stringify(item)); it.at = new Date().toISOString(); it.cost = Math.round(cost); W.figs.items.push(it);
        if (slot != null && slot >= 0 && slot < FIG_SLOTS && !W.figs.slots[slot]) W.figs.slots[slot] = it.id;
        await save(); return { ok: true, item: JSON.parse(JSON.stringify(it)) };
      },
      place: async slots => { await walletReady; W.figs = figNorm({ items: W.figs.items, slots }); await save(); return W.figs.slots.slice(); }
    },
    // 第4.165版（まさちゃん 2026/11/13 11:46「お世話トークンは、購入できるようにする」）：トレーニングセンターの お世話トークンを ポイントで 買う（tc/tc_app.js の buyTokens が よぶ）
    //   buy(id, n)：id＝買い物の 番号（トレーニングセンターが 決める）・n＝こ数（points.js の TOKEN_PACKS に ある 数 だけ・値段も そこから）。
    //     台帳に unlock-tctok:<n>:<id> を 1件（使った P も その 1件に 入る・買った ポイントから 先に 使う）。同じ id は 1回 だけ（もう あれば 何も へらさずに ok）。
    //     足りない ときは あずかりポイントから 先に 補充（ensure）。それでも 足りなければ { ok:false, why:'short', need }
    //   paid(id)：その 買い物が 台帳に 入って いるか（買って すぐ アプリが 閉じた とき、次に 開いた ときに トークンを わたす ため）
    tc: {
      packs: () => P.TOKEN_PACKS.map(x => x.slice()),
      paid: id => !!W && !!id && W.events.some(e => e && e.kind === 'unlock' && /^tctok:\d+:/.test(String(e.what || '')) && String(e.what).split(':').slice(2).join(':') === String(id)),
      buy: async (id, n) => {
        await walletReady;
        const pk = P.tokenPack(n);
        if (!W || !pk || typeof id !== 'string' || !/^[0-9a-z-]{4,40}$/.test(id)) return { ok: false, why: 'bad' };
        const key = 'tctok:' + pk[0] + ':' + id;
        if (P.unlocked(W.events, key)) return { ok: true, dup: true, n: pk[0], cost: pk[1] };
        ensure(pk[1]);
        const next = P.unlock(W.events, key, pk[1], device(), NOW());
        if (!next) return { ok: false, why: 'short', need: pk[1] - total() };
        W.events = next; await save();
        return { ok: true, n: pk[0], cost: pk[1] };
      }
    },
    // 第4.327版（まさちゃん 2026/12/31 01:43「バトルコインをポイントで購入できるようにして！」）：カードバトルの バトルコインを ポイントで 買う（cb/cb_app.js の buyGo が よぶ）。
    //   形は 上の tc と 同じ（買い物の 番号 id・組は points.js の COIN_PACKS・台帳に unlock-cbcoin:<枚数>:<id> を 1件・同じ id は 1回 だけ・足りない ときは あずかりポイントから 先に 補充）
    cb: {
      packs: () => P.COIN_PACKS.map(x => x.slice()),
      paid: id => !!W && !!id && W.events.some(e => e && e.kind === 'unlock' && /^cbcoin:\d+:/.test(String(e.what || '')) && String(e.what).split(':').slice(2).join(':') === String(id)),
      buy: async (id, n) => {
        await walletReady;
        const pk = P.coinPack(n);
        if (!W || !pk || typeof id !== 'string' || !/^[0-9a-z-]{4,40}$/.test(id)) return { ok: false, why: 'bad' };
        const key = 'cbcoin:' + pk[0] + ':' + id;
        if (P.unlocked(W.events, key)) return { ok: true, dup: true, n: pk[0], cost: pk[1] };
        ensure(pk[1]);
        const next = P.unlock(W.events, key, pk[1], device(), NOW());
        if (!next) return { ok: false, why: 'short', need: pk[1] - total() };
        W.events = next; await save();
        return { ok: true, n: pk[0], cost: pk[1] };
      }
    },
    // 自動バックアップ（アプリの中）に入れる・戻す。書き出すバックアップ（共有シート）には入れない
    snapshot: () => (W ? JSON.parse(JSON.stringify(W)) : null),
    restore: async snap => { await walletReady; if (!snap || !Array.isArray(snap.events)) return false; const cur = W.events.length; W = normalize(snap); await save(); await giftCheck().catch(() => {}); await goneBack().catch(() => {}); await goneFigBack().catch(() => {}); return W.events.length !== cur; },
    // まだ何も使っていない（初回プレゼントだけ・読み込みも記録もなし）なら「空」＝自動バックアップの台帳を戻してよい
    isEmpty: () => !W || (!W.events.some(e => !/^gift-(first|test)/.test(e.id)) && !W.paid.length && !Object.keys(W.counted).length && !W.hold.length)
  };
  document.addEventListener('tengel:slots', () => { if (W) { paintCustom(); } });
  document.addEventListener('tengel:tc', () => { if (W) { if (uiLater) { uiLater = false; emit(); } paintAll(); } });      // 第4.130版：トレーニングセンターを 閉じた（お世話の 合計 → ミッション）・第4.254版：あとに まわした 知らせも
  document.addEventListener('tengel:fig', () => { if (W) paintAll(); });     // 第4.138版：思い出フィギュアを 作った・ブースを 閉じた（作った 数 → ミッション・上の 帯の ポイント）
  document.addEventListener('tengel:tab', e => { if (e.detail === 'set' && W) { paintAll(); aboutGate(); testCard(); } });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  setTimeout(aboutGate, 50);
})();
