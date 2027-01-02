// テンゲル iOSアプリの自動テスト（GitHubのMacのシミュレーターで動かす。アプリには入れない）
// CI（run.sh）が先頭に window.__ST_PHASE（1〜3）と window.__ST_DEVICE（iphone／ipad）を足して、アプリの Documents/selftest.js に置く。
// アプリ（Debug）は -tengelSelfTest で起動したときだけ、これを各ページの最初に入れる。
// 結果は window.webkit.messageHandlers.tengel に { name:'selftest', payload:{ file, text } } で渡す → アプリが Documents/ に書く。
//   mark-<名前>.txt … CIがスクショを撮る合図（出したあと2.5秒そのままにする）
//   report-<名前>.json … 結果
// 1回目：買い目を予約（記録）→ 的中ボタン（第3弾：デカ・ど的中の演出とボード）→ 自動バックアップ・App Storeの版・データの更新（GitHub Pages）・画像の読み取り（端末の中の文字認識：ci/ocr/ の架空のオッズ画面）・
//        時計・電波に重なる分の測り方・CMの動画・フォント・コピーを確かめて、設定・CM・記録・説明書を見せる
// 2回目：開き直しても記録が残っているか → 保存場所（IndexedDB）を消す
// 3回目：「前の記録が見つかったよ」→「記録を戻す」で戻るか
// 4回目（第4.156版）：iPad の 広い 窓（run.sh が .pad を 足して 作った アプリ＝Swift Playgrounds の ▶ と 同じ 形）で、アプリが iPhone の 大きさ（390×844）で まん中に 出るか
// 6回目・7回目（第4.176版）：馬カードバトルの「部屋」を 本物の アプリ（Room.swift＝MultipeerConnectivity）で。run.sh が iPhone と iPad の シミュレーターを 同時に 起こして、
//        iPhone＝部屋を 作る（6回目）・iPad＝部屋に 入る（7回目）。部屋番号は run.sh が window.__ST_ROOM で 渡す。つながったら 2台とも 自動で さいごまで 対戦して 結果を 書く
//        （1回目にも コンピュータとの 対戦を 入れた：本物の WebKit で 入口・本体・対戦・アプリの 部屋の 窓口の 返事を 見る）
// 5回目（第4.169版）：テスト版の「ぜんぶ リセット」（reset_all.js）を 本物の WKWebView で。出す アプリには 消す しかけが 入って いない ので、
//        run.sh が この ファイルの 先頭に「window.__TEST = true;」と reset_all.js を 足す（＝テスト版と 同じ 形：ほかの どの コードより 先に 動く）
(function () {
  'use strict';
  if (window.top !== window) return;
  var PH = window.__ST_PHASE || 1, DEV = window.__ST_DEVICE || 'iphone';
  var errs = [];
  window.addEventListener('error', function (e) { errs.push(String(e.message || e) + ' @' + String(e.filename || '').split('/').pop() + ':' + e.lineno); });
  window.addEventListener('unhandledrejection', function (e) { var r = e.reason; errs.push('rejection: ' + String(r && (r.message || r.code) || r)); });
  // 第4.315版：CI では Apple の 評価の 窓を 出さない（fx.js の 評価の お願い：前に お願いした ことに して 120日 あける。窓を 出せるかは share の 段で dry で 見る）
  try { if (!localStorage.getItem('tengel_review')) localStorage.setItem('tengel_review', JSON.stringify({ hits: 0, at: Date.now() })); } catch (e) { /* なし */ }
  function post(file, text) { try { window.webkit.messageHandlers.tengel.postMessage({ id: 0, name: 'selftest', payload: { file: file, text: text } }); } catch (e) { /* アプリとつながっていない */ } }
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  async function waitFor(fn, ms) { var t0 = Date.now(); while (Date.now() - t0 < (ms || 15000)) { try { var v = fn(); if (v) return v; } catch (e) { /* まだ */ } await sleep(150); } return null; }
  // スクショの合図 → CIが撮り終わって ack-<名前>.txt を置くまで待つ（アプリが __selftest/ で読ませる。最長60秒）
  async function mark(name) {
    post('mark-' + name + '.txt', String(Date.now()));
    var t0 = Date.now();
    while (Date.now() - t0 < 60000) {
      try { var r = await fetch('__selftest/ack-' + name + '.txt', { cache: 'no-store' }); if (r.ok) return; } catch (e) { /* まだ */ }
      await sleep(300);
    }
  }
  function report(name, R) { R.errors = errs.slice(); R.at = new Date().toISOString(); post('report-' + name + '.json', JSON.stringify(R, null, 1)); }
  async function step(R, key, fn) { try { R[key] = await fn(); } catch (e) { R[key] = { exception: String(e && (e.message || e)) }; } }
  function tab(name) {
    var bar = document.querySelector('.tabbar'), vis = bar && getComputedStyle(bar).display !== 'none';
    var b = document.querySelector((vis ? '.tabbar' : '.tabs-top') + ' [data-tab=' + name + ']');
    if (b) b.click(); return !!b;
  }
  function setVal(el, v) {
    var d = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value'); d.set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function loaded() { return new Promise(function (r) { if (document.readyState === 'complete') r(); else window.addEventListener('load', function () { r(); }); }); }
  // 第4.251版：App Store版の 単勝5連勝の 1着の 欄は、予約した 記録の「結果を入れる」の 中（前の 版の #w5Win0〜 は ない）。
  //   ためしの 予約（架空の 5レース・12頭）を 1つ 入れて 開く → 1着の 欄の id（5つ）。w5Clean で 閉じて 消す
  var W5TRY = 'st1-w5-try', w5Before = null;
  async function w5Try() {
    tab('win5'); await sleep(800);
    var row = function () { return document.querySelector('#w5ListCard .w5rec[data-id="' + W5TRY + '"]'); };
    if (!row()) {
      if (w5Before === null) w5Before = TengelLocal.mem.bets.size;
      var F = [['ひがし', 9], ['にし', 10], ['ひがし', 10], ['にし', 11], ['ひがし', 11]].map(function (x) {
        return { venue: x[0], date: '2026-11-15', r: String(x[1]), dist: '1600', surface: '芝', baba: '良', n: '12', tan1: '', s1: '12.0', s1combo: '', s5: '', s5combo: '', s10: '', s10combo: '',
          rows: Array.from({ length: 12 }, function (_, i) { return { no: (i * 5) % 12 + 1, tan: String(Math.round((1.8 + 1.9 * i + 0.35 * i * i) * 10) / 10), fuku: '' }; }) };
      });
      await TengelLocal.putBets([{ id: W5TRY, kind: 'win5', date: '2026-11-15', budget: 3000, mode: 'pick', points: 1, stake: 100, payout: null, other: '', note: '',
        races: F.map(function (f) { return { form: f, sel: ['人気'], picks: [1], win: '', label: f.venue + f.r + 'R' }; }), rsv: { state: 'reserved', at: '2026-11-15T00:00:00.000Z', start: '' },
        createdAt: '2026-11-15T00:00:00.000Z', updatedAt: '2026-11-15T00:00:00.000Z' }]);
      await waitFor(row, 5000); await sleep(300);
    }
    var ids = function () { return Array.from(document.querySelectorAll('#w5ListCard .w5f[data-id="' + W5TRY + '"] [data-w5w]')).map(function (e) { return e.id; }); };
    if (!ids().length) { var b = row() && row().querySelector('[data-w5act=res]'); if (b) { b.click(); await waitFor(function () { return ids().length; }, 3000); await sleep(300); } }
    return ids();
  }
  async function w5Clean() {
    var had = TengelLocal.mem.bets.has(W5TRY);
    if (!had) return { had: false };
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    tab('win5'); await sleep(700);
    var open = !!document.querySelector('#w5ListCard .w5f[data-id="' + W5TRY + '"]');
    if (open) { var b = document.querySelector('#w5ListCard .w5rec[data-id="' + W5TRY + '"] [data-w5act=res]'); if (b) { b.click(); await sleep(400); } }
    var db = await window.claude.use('db'); await db.collection('bets').doc(W5TRY).delete();
    await waitFor(function () { return !document.querySelector('#w5ListCard .w5rec[data-id="' + W5TRY + '"]'); }, 5000); await sleep(200);
    tab('judge'); await sleep(500);
    return { had: true, open: open, gone: !TengelLocal.mem.bets.has(W5TRY), row: !!document.querySelector('#w5ListCard .w5rec[data-id="' + W5TRY + '"]'), before: w5Before, bets: TengelLocal.mem.bets.size };
  }
  var FORM = { venue: '', date: '2026-10-10', r: '8', dist: '1400', surface: 'ダ', baba: '稍重', n: '14', s1: '41.3', s1combo: '6-2-10', s5: '58.2', s10: '84.0',
    rows: [[1, 12.4, '3.0-4.6'], [2, 4.1, '1.6-2.2'], [3, 31.5, '6.1-9.8'], [4, 9.8, '2.6-3.9'], [5, 18.2, '4.0-6.2'], [6, 2.4, '1.1-1.3'], [7, 7.6, '2.1-3.1'], [8, 54.0, '9.4-15.0'], [9, 25.9, '5.2-8.1'], [10, 6.3, '1.9-2.7'], [11, 14.7, '3.3-5.1'], [12, 88.6, '13.2-21.1'], [13, 40.2, '7.7-12.2'], [14, 120.5, '18.4-29.6']].map(function (x) { return { no: x[0], tan: String(x[1]), fuku: x[2] }; }) };
  var isManual = /manual\.html$/.test(location.pathname);

  // アプリを開いた時の画面（19章）：はじめては「はじめる」を押す、2回目からはタップでとばす（その前にスクショ）
  async function gate(shot) {
    var g = await waitFor(function () { var x = document.querySelector('#gate'); return x && !x.hidden ? x : null; }, 4000);
    if (!g) return 'none';
    var kind = document.querySelector('#gateGo') ? 'first' : 'splash';
    if (shot) await mark('gate-' + kind);
    for (var i = 0; i < 20; i++) {
      var go = document.querySelector('#gateGo'); if (go) go.click(); else g.click();
      await sleep(250);
      if (g.hidden) break;
    }
    return kind;
  }
  async function ready() {
    await loaded();
    await waitFor(function () { return window.TengelLocal; }, 20000);
    await window.TengelLocal.ready.catch(function () {});
    await sleep(600);
    window.__gate = await gate(PH === 1 && !sessionStorage.getItem('st1done'));
    if (window.TengelWallet) await window.TengelWallet.ready;
    await sleep(600);
  }
  // 第4.191版：時計の 番人（アプリの 時計 Clock.swift：wall・mono〈電源を 入れてからの 時間〉・boot・proc・dev／Webの 画面の TengelClock）
  async function clock() {
    var t0 = Date.now(), a = await TengelNative.call('clock', {}).catch(function (e) { return { error: String(e) }; }), t1 = Date.now();
    await sleep(400);
    var b = await TengelNative.call('clock', {}).catch(function (e) { return { error: String(e) }; });
    // 第4.212版：インターネットの 時刻（Clock.swift の net：App Store の lookup の 返事の 日付）。net.t は 聞いた ときの 時刻・rt は 行って 帰る までの 時間
    // 第4.213版：GitHub の Mac の 通信が 一瞬 切れる ことが ある（run 183 の macOS 26：2回目の 起動で 1回 通らなかった）→ 通らなかった（why＝net）とき だけ、2秒 あけて 2回まで 聞き直す。
    //   何回目で 通ったかを 報告に のこす（netTries）。3回とも 通らなければ CHECK の まま（本当に つながらない）
    var n = null, tries = 0;
    for (;;) {
      n = await TengelNative.call('clock', { net: 1 }).catch(function (e) { return { error: String(e) }; }); tries++;
      if (tries >= 3 || !(n && n.net && n.net.ok === false && n.net.why === 'net')) break;
      await sleep(2000);
    }
    var tn = Date.now();
    var C = window.TengelClock; if (C) await C.sync();
    return { a: a, b: b, js: [t0, t1], has: !!C, how: C ? C.how() : null, st: C ? C.state() : null, diff: C ? Math.round(C.now() - Date.now()) : null,
      net: n && n.net ? n.net : (n && n.error ? { error: n.error } : null), netDiff: n && n.net && n.net.ok ? Math.round(n.net.t - tn) : null, netTries: tries, sure: C && typeof C.sure === 'function' ? C.sure() : null };
  }
  // 第4.212版：おもちゃ（TENGERカードバトル・お世話チャレンジ：1つ 3,000P で 解放）を 0P で 解放した ことに する（台帳に しるしを 足して 入れ直す：アプリの 自動バックアップから 戻す 口と 同じ。
  //   シミュレーターは キーチェーンが 使えなくて 初回プレゼントが 入らない ことが ある ので、ポイントは 使わない）
  async function openToys(ids) {
    var W = window.TengelWallet; if (!W || !W.toy) return null;
    await W.ready;
    var s = W.snapshot(); if (!s) return null;
    var n = 0, add = 0; s.events.forEach(function (ev) { if (ev && +ev.n > n) n = +ev.n; });
    ids.forEach(function (id) {
      if (s.events.some(function (ev) { return ev && ev.id === 'unlock-toy:' + id; })) return;
      s.events.push({ id: 'unlock-toy:' + id, kind: 'unlock', bucket: '', amount: 0, at: new Date().toISOString(), what: 'toy:' + id, device: 'selftest', use: { paid_sub: 0, paid_pack: 0, free: 0 }, n: ++n }); add++;
    });
    if (add) { await W.restore(s); document.dispatchEvent(new CustomEvent('tengel:wallet')); }
    return ids.map(function (id) { return W.toy.has(id); });
  }
  // 第4.264版：壁紙も 0P で 解放した ことに する（openToys と 同じ 入れ方）。ログインボーナスは 窓の「受け取る」を タップした ときに 入る ように なり、
  //   その とき ポイントの 知らせ（tengel:wallet）が 出る → 着せ替えは 使えない 壁紙を いつもの に もどす（本物の アプリでは 使えない 壁紙は 着られない）。
  //   run 251 は 買って いない 夕焼けを 着せた まま 受け取る を タップして、上の絵が いつもの に もどった（動き 0 ＝ CHECK）
  async function openTheme(id) {
    var W = window.TengelWallet, K = window.TengelKisekae; if (!W || !W.snapshot || !K) return null;
    await W.ready;
    var key = 'theme:' + id, s = W.snapshot(); if (!s) return null;
    if (!s.events.some(function (ev) { return ev && ev.id === 'unlock-' + key; })) {
      var n = 0; s.events.forEach(function (ev) { if (ev && +ev.n > n) n = +ev.n; });
      s.events.push({ id: 'unlock-' + key, kind: 'unlock', bucket: '', amount: 0, at: new Date().toISOString(), what: key, device: 'selftest', use: { paid_sub: 0, paid_pack: 0, free: 0 }, n: n + 1 });
      await W.restore(s); document.dispatchEvent(new CustomEvent('tengel:wallet'));
    }
    return K.usable(id);
  }
  // ポイント（App Store版）：残高・できごと・キーチェーンのしるし・拡大の状態
  async function wallet() {
    var W = window.TengelWallet; if (!W) return null;
    var m = await TengelNative.marker('get', 'gift-first').catch(function (e) { return { error: String(e) }; });
    var z = await TengelNative.zoom({}).catch(function (e) { return { error: String(e) }; });
    return { total: W.total(), balance: W.balance(), events: W.events().map(function (e) { return e.id + ':' + e.amount; }), counted: W.countedN(), gift: m, zoom: z, viewport: (document.querySelector('meta[name=viewport]') || {}).content, gate: window.__gate };
  }
  // 第4.225版（まさちゃん 11/26 13:57「②ダブルタップすると拡大される時がある。③タップが重なると…コピーみたいな字が出てくる」）：本物の iPhone の WebKit で、
  //   ぜんぶの 所が touch-action:manipulation（ダブルタップで 拡大しない）・字を 選べない・長押しの 吹き出し なし・入力欄と pre は 選べる
  function touchCss() {
    var cs = function (e) { return getComputedStyle(e); }, us = function (e) { return cs(e).webkitUserSelect || cs(e).userSelect; };
    var i = document.createElement('input'), pr = document.createElement('pre'), b = document.querySelector('.tabbar button') || document.body; document.body.appendChild(i); document.body.appendChild(pr);
    var r = { ta: cs(document.body).touchAction, btn: cs(b).touchAction, us: us(b), tc: cs(b).webkitTouchCallout || '', inp: us(i), pre: us(pr) };
    i.remove(); pr.remove(); return r;
  }
  function basic() {
    var TL = window.TengelLocal;
    var ls; try { localStorage.setItem('st-ls', '1'); ls = localStorage.getItem('st-ls') === '1'; } catch (e) { ls = String(e); }
    return { href: location.href, secure: window.isSecureContext, native: window.__NATIVE, info: window.__NATIVE_INFO || null, bridge: !!window.TengelNative,
      memOnly: TL ? TL.memOnly() : 'no TengelLocal', races: TL ? TL.mem.races.size : -1, bets: TL ? TL.mem.bets.size : -1, sw: 'serviceWorker' in navigator, ls: ls,
      clipboard: !!(navigator.clipboard && navigator.clipboard.writeText), ver: (document.querySelector('.brand .ver') || {}).textContent || '', ua: navigator.userAgent,
      w: innerWidth, h: innerHeight, dpr: devicePixelRatio, dark: matchMedia('(prefers-color-scheme: dark)').matches,
      safeTop: getComputedStyle(document.documentElement).paddingTop, safeBottom: getComputedStyle(document.documentElement).paddingBottom };
  }

  async function phase1() {
    if (sessionStorage.getItem('st1') === 'done') return backFromManual();
    if (!sessionStorage.getItem('st1')) {
      // 判定タブにレースを入れておく（Web版のテストと同じ入れ方）→ 開き直す
      await loaded();
      localStorage.setItem('tengel.form', JSON.stringify(FORM)); sessionStorage.setItem('st1', 'seeded');
      location.reload(); return;
    }
    await ready();
    var R = { phase: 1, device: DEV };
    R.basic = basic();
    await step(R, 'touch', async function () { return touchCss(); });      // 第4.225版
    await step(R, 'wallet', wallet);
    await step(R, 'clock', clock);      // 第4.191版
    await mark('main');
    // 第2弾：判定画面の下は「買い目」のカード → 「買い目を予約」で記録（bets）に rsv が入る。CIでは通知の許可のダイアログを出さない（お知らせはオフ）
    await step(R, 'notify', async function () { var s = await TengelNative.notify('status'); await TengelLocal.putSetting('notify', false); return s; });
    // 第4.334版（まさちゃん 2027/1/1 20:51「レースの層が確定したあとの買い目は、番号を表示する前に、券種を選ぶようにして！」）：判定の カードは まず「どの券種で買う？」（ゾーンも 番号も まだ 出ない）→
    //   いくつでも 選んで（21:43「複数も選ぶことができるようにしてね！」）「○○の買い目を見る」→ 券種ごとの 段に その 券種に 合う 推奨と 番号・🔒の 券種は その 場で 解放の 窓（ここでは「やめる」）。
    //   写真は shots/<端末>-1-ty-ask.jpg・-1-ty-3t.jpg
    await step(R, 'ty', async function () {
      var q = function (s) { return document.querySelector('#result ' + s); }, qa = function (s) { return Array.from(document.querySelectorAll('#result ' + s)); }, o = {};
      o.ask = !!q('.tyask'); o.btn = qa('.tyask .tyb').length; o.lock = qa('.tyask .tyb.lock').length; o.before = [qa('ol.zones').length, qa('.numbers').length, document.querySelectorAll('#jcore .num').length];
      if (!o.ask) { await mark('ty-ask'); await mark('ty-3t'); return o; }      // 印は いつも 出す（run.sh の P1 の 順）
      var lg = document.querySelector('#lgOv'), lgd = lg ? lg.style.display : ''; if (lg) lg.style.display = 'none';
      q('.tyask').scrollIntoView({ block: 'center' }); await sleep(400);
      o.fit = qa('.tyask .tyb').every(function (b) { var r = b.getBoundingClientRect(); return r.height >= 60 && r.left >= 0 && r.right <= innerWidth && b.scrollWidth <= b.clientWidth + 1; });
      var tap = async function (t) { q('[data-bty="' + t + '"]').click(); await sleep(300); }, sec = function (t) {
        return qa('.tysec[data-ty="' + t + '"] .zones.bz>li').map(function (li) { return Array.from(li.querySelectorAll('.zflow>span:not(.zn)')).map(function (e) { return e.textContent; }).join('') + ':' + Array.from(li.querySelectorAll('.zsd')).map(function (d) { return d.querySelectorAll('.num').length; }).join('/'); }); };
      o.go0 = q('[data-tygo]').disabled; await tap('3連単'); await tap('単勝'); o.sel = qa('.tyask [aria-pressed=true]').map(function (b) { return b.dataset.bty; }).join(); o.mid = document.querySelectorAll('#jcore .num').length; o.go = q('[data-tygo]').textContent;
      await mark('ty-ask');
      q('[data-tygo]').click(); await sleep(450); o.secs = qa('.tysec').map(function (x) { return x.dataset.ty; }).join(); o.tan = sec('単勝'); o.san = sec('3連単'); await mark('ty-3t');
      q('[data-bty="3連複"]').click(); await sleep(500); var tv = document.querySelector('#toyOv'); o.unlock = tv ? tv.innerText.replace(/\s+/g, ' ').slice(0, 90) : null; if (tv) { tv.querySelector('[data-toy=no]').click(); await sleep(250); }
      o.fuku = window.__bk.set('3連複').map(function (z) { return z.label; }); await tap('馬単'); await tap('単勝'); await tap('3連単'); o.uma = sec('馬単'); o.ty = window.__bk.ty(); o.over = qa('.zones.bz *').filter(function (e) { var r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + .5; }).length;
      if (lg) lg.style.display = lgd; window.scrollTo(0, 0);
      return o;
    });
    // 第4.336版（まさちゃん 2027/1/2 17:07「テンゲルアプリの判定システムを変更したい！」）：新しい判定（ten.js・ここでは 見本の データ）：決まった レースの 層・フィルター・スコアが 手もとの node と 同じ 数・
    //   判定の カードに「詳しい判定」が 出る・テンゲルデータなので ％は どこにも ない（17:56）
    await step(R, 'ten', async function () {
      var T = window.TengelTen, o = { on: !!(T && T.on), ver: T && T.ver }; if (!o.on) return o;
      var O = [1.6, 4.1, 6.3, 7.6, 9.8, 12.4, 14.7, 18.2, 25.9, 31.5, 54, 88.1], N = [6, 2, 10, 7, 4, 1, 11, 5, 9, 3, 8, 12];
      var J = T.judge({ r: 5, n: 12, tan1: 1.6, s1: 7.8, baba: '良', date: '2027-01-03', venue: '\u5927\u4e95', dist: 1400, surface: 'ダ', cls: 'C', horses: O.map(function (t, i) { return { no: N[i], tan: t, fuku: (1.1 + i * .6).toFixed(1) + '-' + (1.3 + i * .9).toFixed(1) }; }),
        tri5: [{ c: '6-2-10', o: 7.8 }, { c: '6-10-2', o: 9.1 }, { c: '2-6-10', o: 10.4 }, { c: '6-2-7', o: 12 }, { c: '6-7-2', o: 13 }] });
      o.j = [J.k, J.hits, J.trial, J.score.toFixed(12), J.pass.join('/')].join(); o.cls = T.clsOf('はなまる特別 C2', 1);
      var p = document.querySelector('#result .tnp'), t = (document.querySelector('#result') || { innerText: '' }).innerText;
      o.rows = p ? Array.from(p.querySelectorAll('.tnl')).map(function (e) { return e.innerText.replace(/\s+/g, ' ').trim().slice(0, 40); }) : null; o.pct = /[0-9.]+\s*%/.test(t); o.over = p ? p.scrollWidth > p.clientWidth + 1 : null;
      return o;
    });
    await step(R, 'save', async function () {
      var card = document.querySelector('#recCard');
      // 第4.233版：買い目は 券種ごとの 行（はじめは 行なし）→ 推奨ごとに 馬単（＋3着の ある 推奨は 3連単）の 行を「＋券種」で 足してから 予約
      var nz = document.querySelectorAll('#result ol.zones > li').length, t3 = !!(window.__bk && window.__bk.J().third);
      var add = function (t) { var x = card.querySelector('[data-k=radd] button[data-v="' + t + '"]'); if (x) x.click(); };
      for (var i = 0; i < nz; i++) add('馬単');
      if (t3) for (var k = 0; k < nz; k++) add('3連単');
      await sleep(400);
      // 第4.272版：行ごとに「編集を完了」してから 予約（未完了の 行が あると 予約 できない）
      for (var f = 0; f < 40; f++) { var tl = card.querySelector('.rline.todo:not(.zero)'); if (!tl) break; if (!tl.classList.contains('open')) { tl.querySelector('[data-k=rlopen]').click(); await sleep(60); }
        var dn = card.querySelector('.rline.open [data-k=rldone]'); if (!dn || dn.disabled) break; dn.click(); await sleep(60); }
      var btn = card.querySelector('[data-rsv=reserve]'); if (!btn) throw new Error('no reserve button: ' + card.innerText.slice(0, 120));
      btn.click();
      await waitFor(function () { return TengelLocal.mem.bets.size > 0; }, 8000);
      await sleep(400);
      var b = Array.from(TengelLocal.mem.bets.values())[0];
      return { bets: TengelLocal.mem.bets.size, ids: Array.from(TengelLocal.mem.bets.keys()), rsv: b && b.rsv ? { state: b.rsv.state, types: b.rsv.types, points: b.rsv.points, zones: b.rsv.zones, lines: (b.rsv.lines || []).map(function (l) { return l.ty + ':' + (l.k || '-') + ':' + l.pts; }) } : null, card: card.innerText.slice(0, 160), toast: (document.querySelector('#toast') || {}).textContent, reserve: !!window.TengelReserve, rate: !!window.TengelCustomRate, omakase: !!document.querySelector('#omakaseBtn'), pct: Array.from(document.querySelectorAll('#result .zref')).map(function (e) { return e.innerText; }).filter(function (t) { return t.indexOf('選んだ馬で') >= 0; }).slice(0, 2) };
    });
    // 第4.320版（まさちゃん 2026/12/27 09:08「予約出来たなら予約ができたことが分かるようにして！」）：予約できた 窓（rsv_ok.js）→ OK → 札が 上の「結果待ち」へ 飛んで 光る・「予約済み」の しるし。
    //   （09:17・09:19）：アプリの 中の お知らせ（app_note.js：CI は 通知の 許可を 聞かない ＝ 通知オフの 人）・トレーニングセンターの お知らせを iPhone に 入れる（id・時刻・本文だけ：届くまでは 待たない）
    //   ログインボーナスの 窓（#lgOv）が まだ 出て いる：お知らせは 窓が 閉じるのを 待つ ＝ この 間 だけ 見えなく して おく（あとの「kisekae seen」で 使う）
    var lgHide = document.querySelector('#lgOv'); if (lgHide) lgHide.style.display = 'none';
    await step(R, 'rsvOk', async function () {
      await waitFor(function () { return document.querySelector('#rsvOk [data-ro=ok]'); }, 6000);      // 保存が 終わって から 出る（run 335：おそい iPhone で 出る 前に 見て いた）
      var W = window.TengelRsv, o = document.querySelector('#rsvOk'); if (!W || !o) return { have: !!W, open: false };
      var r = o.querySelector('.rok').getBoundingClientRect(), k = o.querySelector('[data-ro=ok]').getBoundingClientRect(), hit = document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2);
      return { have: true, open: W.isOpen(), ng: o.classList.contains('ng'), text: o.innerText.replace(/\s+/g, ' ').slice(0, 220), inView: r.left >= 0 && r.right <= innerWidth && k.bottom <= innerHeight && k.top > 0, tap: !!(hit && hit.closest('[data-ro=ok]')) };
    });
    await mark('rsv-ok');
    await step(R, 'rsvOkGo', async function () {
      var b = document.querySelector('#rsvOk [data-ro=ok]'); if (!b) return { btn: false }; b.click();
      var hit = await waitFor(function () { return document.querySelector('#rsvBtn').classList.contains('rohit'); }, 4000); await sleep(1300);
      var z = document.querySelector('#result .zrsv.on'), d = document.querySelector('#recCard .rsvbd');
      return { btn: true, hit: !!hit, closed: !document.querySelector('#rsvOk'), left: document.querySelectorAll('.rofly').length, zone: z ? z.textContent.trim() : null, band: d ? d.innerText.replace(/\s+/g, ' ') : null };
    });
    await step(R, 'appNote', async function () {
      var N = window.TengelNote; if (!N) return { have: false };
      var keep = window.__noteSrc, n = Date.now(); window.__ciGo = 0; window.__ciSrc = keep;
      window.__noteSrc = [function () { return [{ id: 'tc-full', key: 'ci-note-' + n, at: n - 1000, title: '🥕 お世話トークンが25個たまったよ', body: 'トレーニングセンターのお馬さんがお腹が減ってるよ！', kind: 'tc', on: true, img: 'tc_icon_tc.webp', go: function () { window.__ciGo++; } }]; }];
      N.check(); var op = await waitFor(function () { return N.isOpen(); }, 9000); await sleep(700);
      var c = document.querySelector('#noteBar .nbc'); if (!c) return { have: true, open: !!op, auth: N._t.auth() };
      var r = c.getBoundingClientRect(), sat = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0;
      return { have: true, open: N.isOpen(), auth: N._t.auth(), text: c.innerText.replace(/\s+/g, ' ').trim(), box: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], sat: sat, inView: r.left >= 0 && r.right <= innerWidth && r.top >= sat };
    });
    await mark('app-note');
    await step(R, 'appNoteGo', async function () {
      var g = document.querySelector('#noteBar:not(.bye) [data-nb=go]');
      if (!g && window.TengelNote) {      // 画面を 写して いる 間（CI の iPhone は おそい）に 8秒 たって 消えた → 新しい 名前で もう 1回 出して から 押す
        var f = window.__noteSrc[0], m = 'ci-note2-' + Date.now(); window.__noteSrc = [function () { return f().map(function (x) { x.key = m; return x; }); }];
        TengelNote.check(); await waitFor(function () { return TengelNote.isOpen(); }, 9000); await sleep(600); g = document.querySelector('#noteBar:not(.bye) [data-nb=go]');
      }
      if (g) g.click(); await sleep(900);
      var o = { go: window.__ciGo, closed: !document.querySelector('#noteBar') }; if (window.TengelNote) TengelNote.drop(); window.__noteSrc = window.__ciSrc || [];
      // トレーニングセンターの お知らせ：お世話トークン 0個・金のうんち → 入れる 中身（TCCareNotify）→ iPhone の 返事
      var K = 'tengel.tc', old = localStorage.getItem(K), t = window.TengelClock && TengelClock.now ? TengelClock.now() : Date.now();
      localStorage.setItem(K, JSON.stringify({ v: 1, stock: 0, stockAt: t, cares: 1, seen: t, poops: [], pq: [{ at: t + 1500000, g: 1 }] }));
      var it = window.TCCareNotify ? window.TCCareNotify() : []; o.items = it.map(function (x) { return x.id; }).sort(); o.min = it.length ? Math.round((it[0].at - Date.now()) / 60000) : null;
      try { o.sync = await TengelNative.notify('sync', { items: it, clear: 'tc-' }); } catch (e) { o.sync = { error: String(e && (e.message || e)) }; }
      if (old == null) localStorage.removeItem(K); else localStorage.setItem(K, old);
      try { await window.syncNotify(); } catch (e) { /* なし */ }
      return o;
    });
    // 第4.321版（まさちゃん 2026/12/28 14:00・14:09・14:10・14:17）：初期の 買い目（画像 12まい）・データごとの 買い目（切り替え・下見・もどす）・ポイントの 上限 999,999P（札に 入る）・壁紙の 値段・チケット 50%オフ
    await step(R, 'v321', async function () {
      var q = function (c) { return T.KEYS.map(function (k) { return k + '=' + c[k].map(function (r) { return r.a + '>' + r.b.join('/') + ':' + r.t.join('/'); }).join(' '); }).join(' | '); }, o = {}, Z = window.TengelZones, P = window.TengelPoints;
      o.zones = q(T.getZones()); o.cus = T.isCustom(); o.act = Z.active; o.saved = localStorage.getItem('tengel.zones');
      var z = { v: 2, act: 1, slots: { 2: { B: [{ a: '人気', b: ['中穴', '大穴'], t: ['人気'] }] } } };
      document.dispatchEvent(new CustomEvent('tengel:zones', { detail: z })); await sleep(500);
      o.now = q(T.getZones()) === o.zones; o.two = Z.use(2, function () { return T.getZones().B[0].b.join('/'); }); o.back = q(T.getZones()) === o.zones; o.c2 = Z.custom(2); o.c1 = Z.custom(1);
      document.querySelector('.tabbar button[data-tab=set]').click(); await sleep(500);
      var c = document.querySelector('#zoneCard'); o.chips = Array.from(c.querySelectorAll('.zdchip')).map(function (x) { return x.innerText.replace(/\s+/g, ' ').trim(); });
      c.scrollIntoView({ block: 'start' }); window.scrollBy(0, -200); await sleep(400);
      var r = c.getBoundingClientRect(); o.fit = r.left >= 0 && r.right <= innerWidth && Array.from(c.querySelectorAll('.zdchip')).every(function (x) { return x.scrollWidth <= x.clientWidth + 1; });
      return o;
    });
    await mark('v321-zones');
    await step(R, 'v321b', async function () {
      var o = {}, P = window.TengelPoints; document.dispatchEvent(new CustomEvent('tengel:zones', { detail: null })); await sleep(400); o.raw = localStorage.getItem('tengel.zones'); o.cus = T.isCustom(); o.gone = (o.raw === null || o.raw === 'null') && !o.cus;      // 初期の ときは 'null' と 残る（読むと 初期）
      var K = TengelKisekae.list().filter(function (t) { return t.price && !t.ultra; }).map(function (t) { return t.price; }); o.n = K.length; o.lo = Math.min.apply(null, K); o.hi = Math.max.apply(null, K); o.half = P.ticketPrice(o.hi); o.cap = P.CAP;
      var v = document.querySelector('#ptsPill .pv'), p = document.querySelector('#ptsPill'), h = v.innerHTML; v.innerHTML = h.replace(/[0-9,]+/, '999,999'); await sleep(200);
      var a = v.getBoundingClientRect(), b = p.getBoundingClientRect(), m = document.querySelector('#manBtn').getBoundingClientRect(); o.pill = v.innerText; o.inPill = a.right <= b.right - 2 && a.left >= b.left && b.right <= m.left + 1; v.innerHTML = h;
      document.querySelector('.tabbar button[data-tab=judge]').click(); await sleep(400); return o;
    });
    if (lgHide) lgHide.style.display = '';
    // 第4.122版：上の帯の「結果待ち」（予約した レースの 数）→ 押すと 窓（ゾーンごとの 1着・2着・3着の 馬・点数）→ とじる
    await step(R, 'rsvList', async function () {
      var b = document.querySelector('#rsvBtn'); if (!b) return { btn: false };
      await waitFor(function () { return /結果待ち\s*1/.test(b.innerText); }, 5000);
      var t = b.innerText.replace(/\s+/g, ''); b.click(); await sleep(600);
      var ov = document.querySelector('#rsvOv');
      return { btn: t, ov: !!ov, cards: ov ? ov.querySelectorAll('.rvcard').length : 0, legs: ov ? ov.querySelectorAll('.rvleg').length : 0, text: ov ? ov.innerText.slice(0, 160) : '' };
    });
    await mark('rsv-ov');
    var rvc = document.querySelector('#rsvOv [data-rv=close]'); if (rvc) { rvc.click(); await sleep(300); }
    // 第3弾：的中ボタン。CIの保存は予約まで（結果は入れない）なので、演出を直接出して確かめる：デカ的中の PUSH → タップ → いつものボード／ど的中の PUSH → 結果の画面。
    // 絵と音のファイル（sfx_*.m4a など）はリポジトリに入れないので、CIでは 404（なしでも動くことを確かめる）。
    // 第4.109版：前の ど的中（fz：フリーズ・ネオンの カット）は アプリに 入れて いない → force:'fz' は ノーマルど的中（nd）に なる（PUSH と ボードは ど的中の 形）
    // 第4.165版：ノーマルど的中は なくした → force:'fz' は 極ど的中（sd）に なる（PUSH は 同じ 1.4倍・動画が ない CI では さいごの 1まい → ボード）
    await step(R, 'fx', async function () {
      var F = window.TengelFx; if (!F) return { on: false };
      var spec = { r: 8, n: 14, rows: [{ t: '3連単', state: '的中', hits: [[6, 2, 10]], n: 18 }, { t: '馬単', state: '的中', hits: [[6, 2]], n: 9 }, { t: 'ワイド', state: '不的中', hits: [], n: 9 }], ranks: { 6: 1, 2: 2, 10: 3 } };
      // 画面の 進み（1秒に 何コマ 描けたか）：シミュレーターでは 演出の 間 描くのが 止まる ことが ある（実機で 確かめる）
      function fps(ms) { return new Promise(function (r) { var n = 0, t0 = performance.now(); (function tick() { n++; if (performance.now() - t0 < ms) requestAnimationFrame(tick); else r(Math.round(n * 1000 / ms)); })(); }); }
      var kind = F.show(Object.assign({ force: 'big' }, spec));
      var fpsPush = await fps(1000);
      var res = { kind: kind, fpsPush: fpsPush, push: !!document.querySelector('#fxOv .ov.big .pbox.pz .push'), pz: (document.querySelector('#fxOv .pbox') || { style: { getPropertyValue: function () { return ''; } } }).style.getPropertyValue('--pz'), css: !!document.querySelector('#fxCss'), settings: F.get(), calm: F.calm(), reduced: F.reduced(), sfx: F.sfxState(), assets: {},
        stage: (function () { var st = document.querySelector('#fxOv .fxs'); return st ? { k: st.style.getPropertyValue('--fxk'), w: innerWidth, h: innerHeight } : null; })(),
        decide: [F.decide(Object.assign({}, spec, { ranks: { 6: 1, 2: 2, 10: 11 } })).kind, F.decide(spec).kind, F.decide({ rows: [{ t: '馬単', state: '的中', hits: [[6, 2]] }] }).kind, F.decide({ rows: [{ t: '馬単', state: '不的中', hits: [] }] }).kind] };
      for (var k of ['sfx_fz_push.m4a', 'sfx_big.m4a']) { try { var r = await fetch(k, { cache: 'no-store' }); res.assets[k] = r.status; } catch (e) { res.assets[k] = String(e); } }
      await mark('fx-push');
      F.tap(); res.fpsReveal = await fps(1000);
      await waitFor(function () { var c = document.querySelector('#fxOv .close'); return c && getComputedStyle(c).visibility === 'visible'; }, 6000);
      var rb = document.querySelector('#fxOv .rb');
      res.board = rb ? { cls: rb.className, title: rb.querySelector('.bh').innerText, sub: rb.querySelector('.bsub').innerText, rows: Array.from(rb.querySelectorAll('.brows li')).map(function (li) { return li.innerText.replace(/\s+/g, ' '); }), closeVis: getComputedStyle(document.querySelector('#fxOv .close')).visibility } : null;
      await mark('fx-board');
      F.close(); await sleep(300);
      F.show(Object.assign({ force: 'fz' }, spec, { ranks: { 6: 1, 2: 2, 10: 11 } })); await sleep(600);
      res.fzPush = !!document.querySelector('#fxOv .ov.fz .pbox.pz .push'); res.fzPz = (document.querySelector('#fxOv .pbox') || { style: { getPropertyValue: function () { return ''; } } }).style.getPropertyValue('--pz');
      await mark('fx-fz-push');
      F.tap(); res.fpsFz = await fps(1000); await sleep(6600);
      await waitFor(function () { var c = document.querySelector('#fxOv .close'); return c && getComputedStyle(c).visibility === 'visible'; }, 6000);
      // 第4.124版：force:'fz' は ノーマルど的中（.ov.nd・第4.165版から 極ど的中 .ov.sd）に なる → .ov.fz が なくても 止まらない ように（前は getComputedStyle(null) で ここで 止まり、印 fx-fz-result が 出なかった）
      var q1 = function (s) { return document.querySelector(s); }, cs1 = function (s, k) { var e = q1(s); return e ? getComputedStyle(e)[k] : null; };
      res.fz = { ov: (q1('#fxOv .ov') || {}).className || null, rib: (q1('#fxOv .rb .zrib') || {}).innerText || null, title: (q1('#fxOv .rb .bh') || {}).innerText || null, closeVis: cs1('#fxOv .close', 'visibility'), finOpacity: cs1('#fxOv .ov .fin', 'opacity') };
      await mark('fx-fz-result');
      F.close(); await sleep(200);
      res.closed = !document.querySelector('#fxOv');
      return res;
    });
    // 第4.315版：的中の「シェア」（閉じるの 右・同じ 行）→ 押すと アプリが ボードの ところを 画像に する（dry：共有シートは 出さない・大きさ・明るさ・小さい 見本 thumb を 返す）。
    //   ハズレの ボードには 出ない。評価の お願いは 窓を 出せるか だけ（dry）。写真は shots/<端末>-1-fx-share.jpg
    await step(R, 'share', async function () {
      var F = window.TengelFx; if (!F || !F.share) return { on: false };
      var spec = { r: 8, n: 14, rows: [{ t: '馬単', state: '的中', hits: [[6, 2]], n: 9 }, { t: 'ワイド', state: '不的中', hits: [], n: 9 }], ranks: { 6: 1, 2: 2, 10: 3 } };
      F.show(Object.assign({ force: 'hit' }, spec)); await sleep(400); F.tap();
      await waitFor(function () { var c = document.querySelector('#fxOv .close'); return c && getComputedStyle(c).visibility === 'visible' && getComputedStyle(c).opacity === '1'; }, 8000);
      await sleep(400);
      var b = document.querySelector('#fxOv .fxshare'), c = document.querySelector('#fxOv .close'), sg = document.querySelector('#fxOv .fxs');
      var rb = b && b.getBoundingClientRect(), rc = c && c.getBoundingClientRect(), rs = sg && sg.getBoundingClientRect();
      var res = { btn: !!b, txt: b ? b.innerText.trim() : null, vis: b ? getComputedStyle(b).visibility : null, op: b ? getComputedStyle(b).opacity : null,
        gap: rb && rc ? Math.round(rb.left - rc.right) : null, sameRow: rb && rc ? Math.abs(Math.round(rb.top - rc.top)) <= 1 : null, inside: rb && rs ? rb.right <= rs.right + 0.5 : null };
      await mark('fx-share');
      res.shot = await F.share({ dry: true });
      res.after = { busy: !!document.querySelector('#fxOv .fxshare.busy'), shot: !!(document.querySelector('#fxOv') && document.querySelector('#fxOv').classList.contains('fxshot')), vis: b ? getComputedStyle(b).visibility : null };
      F.close(); await sleep(300);
      F.show({ r: 8, n: 14, rows: [{ t: '馬単', state: '不的中', hits: [], n: 9 }], ranks: { 6: 1, 2: 2, 10: 3 } }); await sleep(2500);
      res.missKind = (F.current() || {}).kind || null; res.missBtn = !!document.querySelector('#fxOv .fxshare'); F.close(); await sleep(200);
      try { res.review = await TengelNative.call('review', { dry: true }); } catch (e) { res.review = { error: String(e && (e.message || e)) }; }
      res.rv = F.review();
      return res;
    });
    // 第4.325版：壁紙の ボードを 本物の WebKit で。③ 単勝5連勝：右上の 飾りが 1行目の 字に 重ならない ④ Shippori Mincho の「！」だけ まっすぐな 書体（unicode-range）・見出しの 書体に「極」が ある。写真は shots/<端末>-1-board-w5.jpg
    //   （①② ボードを持つ馬は 第4.329版で なくなった）
    await step(R, 'board325', async function () {
      var F = window.TengelFx, K = window.TengelKisekae, o = {}; if (!F || !K) { await mark('board-w5'); return { on: false }; }
      var k0 = K.current(), ov = function (s) { return document.querySelector('#fxOv ' + s); };
      var vis = function () { var c = ov('.close'); return c && getComputedStyle(c).visibility === 'visible' && getComputedStyle(c).opacity === '1'; }, r1 = function (v) { return Math.round(v * 10) / 10; };
      try {
        K.apply('sunset'); await waitFor(function () { return K.current() === 'sunset' && K.loaded(); }, 8000); await sleep(300);
        var Z = ['人気', '中穴', '大穴', '超大穴', '超超大穴'], Rk = [1, 5, 8, 11, 14];
        F.preview({ n: 16, w5: Z.map(function (z, i) { return { mk: '①②③④⑤'[i], label: (7 + i) + 'R', no: [3, 7, 9, 12, 16][i], n: 16, hit: true, zone: z, rank: Rk[i] }; }) }, 'hit', {}); await waitFor(vis, 9000); await sleep(500);
        var orn = ov('.hb .orn'), m = ov('.hb .brows li .more'), g = document.createRange(); if (m) g.selectNodeContents(m); var a = orn && orn.getBoundingClientRect(), b = m && g.getBoundingClientRect();
        o.w5 = { cls: /\brw5\b/.test(ov('.hb .rb').className), text: m ? m.textContent.trim() : null, move: orn ? getComputedStyle(orn).translate : null, clear: a && b ? r1(Math.max(b.top - a.bottom, a.left - b.right, b.left - a.right)) : null };
        await mark('board-w5'); F.close(); await sleep(200);
        var bang = async function (f, w) {
          await document.fonts.load(w + " 100px '" + f + "'", '！中'); var c = document.createElement('canvas'); c.width = c.height = 140; var x = c.getContext('2d'); x.font = w + " 100px '" + f + "'"; x.textBaseline = 'middle'; x.fillText('！', 10, 70);
          var d = x.getImageData(0, 0, 140, 140).data, row = function (y) { var p = 999, q = -1; for (var i = 0; i < 140; i++) if (d[(y * 140 + i) * 4 + 3] > 90) { p = Math.min(p, i); q = Math.max(q, i); } return q < 0 ? null : (p + q) / 2; }, Y = []; for (var y = 0; y < 140; y++) if (row(y) !== null) Y.push(y);
          return Y.length > 20 ? r1(Math.abs(row(Y[4]) - row(Y[Math.floor(Y.length * 0.55)]))) : null;
        };
        o.bang = [await bang('Shippori Mincho B1', 800), await bang('Shippori Mincho', 500), await bang('Shippori Mincho', 700)];
        // 見出しの 書体の「極」：端末の 字（書体に ない ときに 出る 字）と ちがう 画素の 数（ない ときは 0）
        o.goku = await (async function () { await document.fonts.load("400 60px 'Stick'", '極神'); var c = document.createElement('canvas').getContext('2d'), p = ["'Stick',monospace", 'monospace'].map(function (f) { c.canvas.width = c.canvas.height = 80; c.font = '400 60px ' + f; c.textBaseline = 'middle'; c.fillText('極', 8, 40); return c.getImageData(0, 0, 80, 80).data; }), n = 0; for (var j = 3; j < p[0].length; j += 4) if (Math.abs(p[0][j] - p[1][j]) > 90) n++; return n; })();
      } finally { if (ov('.close')) F.close(); if (K.current() !== k0) { K.apply(k0); await waitFor(function () { return K.current() === k0; }, 6000); } }
      return o;
    });
    // 第5弾：特別な 演出（16.3）。超神様的中（動画は リポジトリに 入れない → CIでは 読めない → さいごの 1まい → 1.3秒で ボード）。第4.86版：神様的中・超プレミアムど的中・隠れど的中は なし
    // 第4.162版（まさちゃん 2026/11/12 22:56「プレミアムど的中／超プレミアム神様的中／この二つ消して！」）：プレミアムど的中・超プレミアム神様的中も なし
    //   （押したあと・絵・音・昇格の 動画は 束に ない・くじも ない。決めて 出す とき（force）は プレミアムど的中 → ノーマルど的中・超プレミアム神様的中 → 超神様的中）
    await step(R, 'fx5', async function () {
      var F = window.TengelFx; if (!F) return { on: false };
      var spec = { r: 8, n: 14, rows: [{ t: '3連単', state: '的中', hits: [[11, 8, 2]], n: 18 }, { t: '馬単', state: '的中', hits: [[11, 8]], n: 9 }], ranks: { 11: 11, 8: 8, 2: 2 } };
      function fps(ms) { return new Promise(function (r) { var n = 0, t0 = performance.now(); (function tick() { n++; if (performance.now() - t0 < ms) requestAnimationFrame(tick); else r(Math.round(n * 1000 / ms)); })(); }); }
      function closeVis() { var c = document.querySelector('#fxOv .close'); return c ? getComputedStyle(c).visibility : null; }
      var A = window.__FX || {};
      var res = { decide: F.decide(spec), lottery: typeof F.lottery, films: Object.keys(A.films || {}), assets: {} };   // 第4.162版：くじは ない（F.lottery も ない）
      for (var k of [(A.films || {}).sgd_film, ((A.art || {}).sgd || [])[0], (A.sfx || {}).sgd]) { try { var r = await fetch(k, { cache: 'no-store' }); res.assets[k] = r.status; } catch (e) { res.assets[k] = String(e); } }
      // 第4.86版・第4.162版：消した 演出は 入って いない（押したあと・絵・音・昇格の 動画）。決めて 出すと ノーマルど的中・超神様的中に なる
      res.gone = { reveal: ['hidden', 'zp', 'gd', 'pc', 'spg'].filter(function (k) { return !!(A.reveal || {})[k]; }), art: ['gd', 'pm'].filter(function (k) { return !!(A.art || {})[k]; }),
        sfx: ['gd', 'pc', 'zp', 'spg', 'spg_up'].filter(function (k) { return !!(A.sfx || {})[k]; }), films: !!(A.films || {}).spg_up, force: [] };
      for (var fk of ['pc', 'spg']) { res.gone.force.push(F.show(Object.assign({ force: fk }, spec)) + '/' + ((F.current() || {}).kind || '')); await sleep(200); F.close(); await sleep(200); }
      // 超神様的中（動画が ない → still）。第4.250版（まさちゃん 2026/11/29 21:02「超神様的中と神様極的中の最初に激馬熱馬のプチュン入れて！」）：押すと 激馬熱馬の プチュン
      //   （黒い 幕と 赤金の 線：キャンバス canvas.fxpk・音 gkp）→ 1.67秒（音が プツンと 切れる）→ 動画（ここでは ない → さいごの 1まい → 1.3秒 ボード）
      res.sgd = { kind: F.show(Object.assign({ force: 'sgd' }, spec)), push: !!document.querySelector('#fxOv .ov.fz .pbox.rbw .push .rbf') };
      await sleep(400); F.prime(); F.tap(); await sleep(400);
      res.sgd.cur = F.current(); res.sgd.ov = (document.querySelector('#fxOv .ov.sgd') || {}).className || null; res.sgd.video = !!document.querySelector('#fxOv video');
      res.sgd.pchun = !!document.querySelector('#fxOv canvas.fxpk'); res.sgd.pk = (A.t || {}).PK ? [A.t.PK.DIM, A.t.PK.LINE, A.t.PK.DARK, (A.sfx || {}).gkp] : null;
      await waitFor(function () { return closeVis() === 'visible'; }, 8000);
      res.sgd.title = (document.querySelector('#fxOv .rb .bh') || {}).innerText || null; res.sgd.closeVis = closeVis(); res.sgd.holder = document.querySelectorAll('#fxVh video').length;
      await mark('fx-sgd-still');
      F.close(); await sleep(200);
      // 第4.66版〜：ど的中・紫電（第4.71版：押した 瞬間に プチュン → 動画 sd_film.mp4（暗闇に 光る 目と 馬の 顔 → 縦書きの 的中を 蹄が 切り裂く → 3D の ど！！！的中）→ ボード 10.05秒）。
      // 第4.250版（まさちゃん 2026/11/29 21:00「極ど的中の演出のプチュンの前消せる？」）：入り（ノーマルど的中の 押した 画面・幕・動画）は なし ＝ 押した 瞬間に プチュン（第4.71版の 形）。
      // 動画は リポジトリに 入れない → CIでは 読めない → 動画の さいごの 1まい（still：プチュンは 出さない）→ 1.3秒で ボード。PUSH は ど的中と 同じ（虹色なし・1.4倍）
      res.sd = { kind: F.show(Object.assign({ force: 'sd' }, spec, { ranks: { 11: 11, 8: 6, 2: 2 } })), push: !!document.querySelector('#fxOv .ov.fz .pbox.pz .push'), rbw: !!document.querySelector('#fxOv .ov.fz .pbox.rbw'), pz: (F.current() || {}).pz };
      await sleep(400); F.prime(); F.tap(); res.sd.fps = await fps(1000);
      // 第4.77版〜第4.249版：極ど的中（紫電）は ノーマルど的中の 動画から 入って いた → 第4.250版：入りは なし（すぐ 極ど的中 → CIでは 動画が ない → still）
      res.sd.pk0 = (F.current() || {}).pk; res.sd.nd0 = !!document.querySelector('#fxOv .ov.nd, #fxOv .ndt, #fxOv canvas.fxpk');
      await waitFor(function () { return (F.current() || {}).film === 2; }, 12000);
      res.sd.parts = ['.sds', '.sdk', '.pc', '.hb'].map(function (c) { return document.querySelectorAll('#fxOv .ov.sd ' + c).length; });
      res.sd.imgs = document.querySelectorAll('#fxOv .ov.sd img').length; res.sd.broken = Array.prototype.filter.call(document.querySelectorAll('#fxOv .ov.sd img'), function (i) { return i.complete && i.naturalWidth === 0; }).length;
      res.sd.cur = F.current(); res.sd.ov = (document.querySelector('#fxOv .ov.sd') || {}).className || null; res.sd.nd = !!document.querySelector('#fxOv .ov.nd');
      res.sd.holder = !!document.querySelector('#fxVh video[data-film=sd_film]') && !document.querySelector('#fxVh video[data-film=nd_film]');      // 第4.250版：ノーマルど的中の 動画は 作らない
      await mark('fx-sd');                                         // 動画の さいごの 1まい（still）
      await waitFor(function () { return closeVis() === 'visible'; }, 8000);
      res.sd.title = (document.querySelector('#fxOv .rb .bh') || {}).innerText || null; res.sd.rib = (document.querySelector('#fxOv .rb .zrib') || {}).innerText || null; res.sd.closeVis = closeVis();
      await mark('fx-sd-board');
      F.close(); await sleep(200);
      // 第4.165版（まさちゃん 2026/11/13 11:52「あと、ノーマル的中の演出消して！」）：ノーマルど的中は なし。決めて 出す とき（force:'nd'）も、D で M で ない 当たり（decide）も 極ど的中（sd）に なる。
      // 極ど的中の 入り（ノーマルど的中の 幕と 動画の はじめ）は そのまま（上の res.sd）。前は ここで ノーマルど的中の 流れ（押した 画面 → さいごの 1まい → ボード）を 見て いた
      res.nd = { kind: F.show(Object.assign({ force: 'nd' }, spec, { ranks: { 11: 11, 8: 6, 2: 2 } })), cur: (F.current() || {}).kind, push: !!document.querySelector('#fxOv .ov.fz .pbox.pz .push'), pz: (F.current() || {}).pz,
        decide: F.decide(Object.assign({}, spec, { ranks: { 11: 11, 8: 6, 2: 2 } })).kind };
      await sleep(300); F.close(); await sleep(200);
      // 第4.117版：神様極的中（gk：超神様と 同じ 虹色の PUSH（1.6倍）→ 押した 画面（ノーマルど的中と 同じ）→ 動画 gk_film.mp4（12.03秒）→ ボード 12.0秒。第4.215版から 寄りを ゆっくりに した gk_film3.mp4：13.77秒・ボード 13.73秒）。
      // 第4.250版：押した 画面は なし ＝ 押すと 激馬熱馬の プチュン → 1.17秒に 動画（はじめの 真っ暗を プチュンの 真っ暗に 重ねる）→ 1.67秒に 黒い 幕が 消える。動画が ない ときは 1.67秒に さいごの 1まい
      // 第4.251版（まさちゃん 2026/11/30 00:56「神様極的中の入りプチュンの後少し間があって演出の迫力が薄いから、いい感じに調整して！」）：線が 消えて 一拍（t.PK.END.gk＝0.55秒）で 黒い 幕が 消える
      //   （動画は 0.05秒から・プチュンの 音は 0.5秒から 0.2秒で 消える）。動画が ない ときは 0.55秒に さいごの 1まい ＝ 1秒後の res.gk.pchun は false・pk0 は 2（超神様的中は 前の まま 1.67秒）
      // 動画は リポジトリに 入れない → CIでは 読めない → 動画の さいごの 1まい（still）→ 1.3秒で ボード「神様極的中！！！」（帯は 超大穴と 大穴）
      res.gk = { kind: F.show(Object.assign({ force: 'gk' }, spec)), push: !!document.querySelector('#fxOv .ov.fz .pbox.rbw .push .rbf'), pz: (F.current() || {}).pz };
      await sleep(400); F.prime(); F.tap(); res.gk.fps = await fps(1000);
      res.gk.parts = ['.gks', '.gkk', '.hb'].map(function (c) { return document.querySelectorAll('#fxOv .ov.gk ' + c).length; });
      res.gk.ndt = document.querySelectorAll('#fxOv .ndt, #fxOv .pressed').length; res.gk.pchun = !!document.querySelector('#fxOv canvas.fxpk'); res.gk.pk0 = (F.current() || {}).pk;   // 第4.250版：押した 画面は なし・プチュンの 間（1秒）→ 第4.251版：0.55秒で おわって いる（pchun false・pk0 2）
      res.gk.imgs = document.querySelectorAll('#fxOv .ov.gk img').length; res.gk.broken = Array.prototype.filter.call(document.querySelectorAll('#fxOv .ov.gk img'), function (i) { return i.complete && i.naturalWidth === 0; }).length;
      await waitFor(function () { return (F.current() || {}).film === 2; }, 6000);
      res.gk.cur = F.current(); res.gk.ov = (document.querySelector('#fxOv .ov.gk') || {}).className || null; res.gk.holder = !!document.querySelector('#fxVh video[data-film=gk_film]');
      res.gk.pchunGone = !document.querySelector('#fxOv canvas.fxpk');   // 第4.250版：さいごの 1まいの ときは プチュンの 黒い 幕は もう ない
      await mark('fx-gk');                                         // 動画の さいごの 1まい（still）
      await waitFor(function () { return closeVis() === 'visible'; }, 8000);
      res.gk.title = (document.querySelector('#fxOv .rb .bh') || {}).innerText || null; res.gk.rib = (document.querySelector('#fxOv .rb .zrib') || {}).innerText || null; res.gk.closeVis = closeVis();
      await mark('fx-gk-board');
      F.close(); await sleep(200);
      res.closed = !document.querySelector('#fxOv');
      return res;
    });
    // 第4.329版（まさちゃん 2026/12/31 23:18「結果ボードを変える！…元々あるやつと入れ替えて！」）：結果ボード 35枚（rboard.js）。絵・音・動画は リポジトリに 入れない ので、この ビルドは 素材なし（art:0）。
    //   ① 素材なし：付けて いても 壁紙の ボードで 出る ② にせものの 絵（キャンバスで 描いた 1080×2340 の 紺の 板）を さしかえて、本物の WebKit で 出方・場所・字・シェア・時計の 帯 ③ 歯車時計の チェーン（形を ぬいた 無音の 動画：この ビルドに ある 小さい 見本の 動画 ym_01_A.mp4 で 見る）
    //   ④ 帯と 単勝5連勝 ⑤ ハズレ（シェアなし）⑥ 見本（色を かえる・解放の 確認）⑦ 設定の カード。写真は shots/<端末>-1-rb-*.jpg
    await step(R, 'board', async function () {
      var T = window.TengelBoard, F = window.TengelFx, Wl = window.TengelWallet, MK = ['rb-nine', 'rb-gear', 'rb-w5', 'rb-miss', 'rb-ask', 'rb-set'], did = {}, mk = async function (n) { if (!did[n]) { did[n] = 1; await mark(n); } };
      var o = { on: false }; if (!T || !F || !T._S || !Wl || !Wl.board) { for (var z = 0; z < MK.length; z++) await mk(MK[z]); return o; }
      var S = T._S, keep = {}, KS = ['on', 'img', 'thumb', 'snd', 'mov', 'mask', 'sb'], act0 = Wl.board.active, ov = function (q) { return document.querySelector('#fxOv ' + q); }, r1 = function (v) { return Math.round(v * 10) / 10; };
      KS.forEach(function (k) { keep[k] = S[k]; });
      var end = function (ms) { return waitFor(function () { var n = T.now(); return n && n.on && n.end; }, ms || 9000); };
      var made = {}, art = function (id, v) {
        if (made[v]) return made[v];
        var c = document.createElement('canvas'), C = { c: ['#6A2E12', '#E9A066'], s: ['#39455F', '#DCE4F2'], g: ['#7A4A00', '#FFD86B'], r: ['#5A2A86', '#FF9BD0'], m: ['#12203F', '#5E7BB8'] }[v]; c.width = 1080; c.height = 2340; var x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 1080, 2340); g.addColorStop(0, C[0]); g.addColorStop(1, C[1]); x.fillStyle = g; x.fillRect(0, 0, 1080, 2340);
        x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 6; for (var i = 0; i < 14; i++) { x.beginPath(); x.arc(540, 420, 40 + i * 60, 0, 7); x.stroke(); }
        x.fillStyle = '#F4E3B0'; x.fillRect(145, 748, 804, 617); x.fillStyle = '#01143B'; x.fillRect(165, 768, 764, 577);
        made[v] = c.toDataURL('image/jpeg', 0.82); c.width = c.height = 1; return made[v];
      };
      var spec = function (n) {
        var T9 = ['3連単', '馬単', 'ワイド', '馬連', '3連複', '単勝', '複勝', '枠複', '枠単'];
        return { r: 9, n: 14, rows: T9.slice(0, n).map(function (t, i) { return { t: t, state: i === 1 ? '的中' : '不的中', hits: i === 1 ? [[6, 2]] : [], n: 3 + i }; }), ranks: { 6: 1, 2: 2, 10: 3 } };
      };
      var geo = function () {
        var L = ov('.rbl'), p = L.querySelector('.rbp').getBoundingClientRect(), im = L.querySelector('.rbbg').getBoundingClientRect(), c = L.querySelector('.rbc'), q = L.querySelector('.rbsh'), rc = c.getBoundingClientRect(), rq = q && q.getBoundingClientRect(), t = L.querySelector('.rbh'), rt = t.getBoundingClientRect(), bad = 0;
        Array.from(L.querySelectorAll('.rbp .rbh,.rbp .rbz,.rbr>li')).forEach(function (e) { var r = e.getBoundingClientRect(); if (r.left < p.left - 0.5 || r.right > p.right + 0.5 || r.top < p.top - 0.5 || r.bottom > p.bottom + 0.5) bad++; });
        Array.from(L.querySelectorAll('.rbr>li')).forEach(function (li) { var b = li.getBoundingClientRect(); Array.from(li.children).forEach(function (e) { var r = e.getBoundingClientRect(); if (r.right > b.right - 1.5 || r.left < b.left + 1.5) bad++; }); });
        return { full: im.left <= 0.6 && im.top <= 0.6 && im.right >= innerWidth - 0.6 && im.bottom >= innerHeight - 0.6, k: r1(im.width / 390 * 100) / 100, bad: bad, rows: L.querySelectorAll('.rbr>li').length, title: t.textContent.trim(), tw: r1(rt.width / p.width * 100), col: r1((rt.left + rt.right) / 2 - (p.left + p.right) / 2),
          clip: getComputedStyle(t).webkitBackgroundClip || getComputedStyle(t).backgroundClip, close: [r1(rc.top), r1(rc.bottom), innerHeight], share: rq ? [r1(rq.left - rc.right), r1(innerWidth - rq.right), Math.abs(Math.round(rq.top - rc.top))] : null, sb: document.querySelector('#fxOv').getAttribute('data-sb'), stage: getComputedStyle(ov('.fxs')).display };
      };
      var go = async function (k, id, sp) { Wl.board.active = function () { return id; }; F.show(Object.assign({ force: k }, sp)); if (k !== 'miss') { await sleep(300); F.tap(); } return !!(await end(9000)); };
      var bye = async function () { F.close(); await sleep(250); };
      try {
        var i = Wl.board.info(), card = document.querySelector('#setBoard');
        o = { on: true, art: S.on, n: T.items().length, info: { owned: i.owned, n: i.n, total: i.total, count: i.count }, buy: card && card.querySelector('[data-rbact=buy]') ? card.querySelector('[data-rbact=buy]').innerText : null, tiles: card ? card.querySelectorAll('.rbt').length : 0, secs: card ? Array.from(card.querySelectorAll('.rbg')).map(function (x) { return x.dataset.g + x.querySelectorAll('.rbt').length; }).join() : '' };
        // ① 素材なし
        Wl.board.active = function () { return 'course'; }; F.show(Object.assign({ force: 'hit' }, spec(3))); await sleep(300); F.tap();
        await waitFor(function () { var c = ov('.fxs .close'); return c && getComputedStyle(c).visibility === 'visible' && getComputedStyle(c).opacity === '1'; }, 9000);
        o.noart = [T.now() ? 1 : 0, ov('.hb .rb') ? getComputedStyle(ov('.hb .rb')).visibility : null, (F.current() || {}).pic || '']; await bye();
        // ② にせものの 絵：9つの 券種
        S.on = true; S.img = art; S.thumb = function () { return art('', 'g'); }; S.snd = function () { return ''; }; S.mov = function () { return ''; }; S.sb = function (id, v) { return v === 'm' ? '#12203F' : '#6A2E12'; };
        o.run = [1, 2, 3, 4, 9].map(function (k) { return T.vOf('gk', k); }).join('') + T.vOf('miss', 3);      // 色：続けて 当たった 数（1回目 銅・2回目 銀・3回目 金・4回目から 虹）・ハズレ
        o.shown = await go('hit', 'course', Object.assign({ streak: 1 }, spec(9))); await sleep(300); o.nine = geo(); await mk('rb-nine');
        var s = await F.share({ dry: true }); o.shot = { ok: s.ok, w: s.w, sw: s.shotW, sh: s.shotH, lum: s.lum, ratio: s.shotW ? r1(s.shotH / s.shotW * 100) / 100 : null, want: r1(innerHeight / innerWidth * 100) / 100, text: s.text, after: [ov('.rbc') ? getComputedStyle(ov('.rbc')).visibility : null, document.querySelector('#fxOv').className] }; await bye();
        // ③ 歯車時計：形を ぬいた 動画
        var mc = document.createElement('canvas'); mc.width = 484; mc.height = 240; var mx = mc.getContext('2d'); mx.fillStyle = '#fff'; mx.beginPath(); mx.arc(90, 120, 80, 0, 7); mx.fill(); mx.beginPath(); mx.arc(394, 120, 80, 0, 7); mx.fill(); mx.fillRect(90, 108, 304, 24); var mu = mc.toDataURL('image/png');
        S.mask = function () { return mu; }; S.mov = function (id) { return id === 'gear' ? 'ym_01_A.mp4' : ''; };
        await go('big', 'gear', { streak: 2, r: 9, n: 14, rows: [{ t: '3連単', state: '的中', hits: [[8, 6, 2]], n: 18 }, { t: '馬単', state: '的中', hits: [[8, 6]], n: 9 }, { t: 'ワイド', state: '不的中', hits: [], n: 6 }], ranks: { 8: 8, 6: 1, 2: 2 } });
        var m = ov('.rbmv'); await waitFor(function () { return m && m.classList.contains('on') && m.currentTime > 0.05; }, 6000); var t0 = m ? m.currentTime : 0; await sleep(400);
        o.gear = m ? { on: m.classList.contains('on'), move: m.currentTime !== t0, muted: m.muted, loop: m.loop, inline: m.playsInline, err: m.error ? m.error.code : 0, mask: /^url\(/.test(getComputedStyle(m).webkitMaskImage || getComputedStyle(m).maskImage || ''), bad: geo().bad, v: T.now().v } : null; await mk('rb-gear'); await bye(); S.mov = function () { return ''; };
        // ④ 神様極的中 × 単勝5連勝（虹）：帯
        var Z = ['人気', '中穴', '大穴', '超大穴', '超超大穴'], Rk = [1, 5, 8, 11, 14];
        F.preview({ n: 16, w5: Z.map(function (zz, j) { return { mk: '①②③④⑤'[j], label: (7 + j) + 'R', no: [3, 7, 9, 12, 16][j], n: 16, hit: true, zone: zz, rank: Rk[j] }; }) }, 'gk', { item: 'moon', v: 'r' }); await end(9000); await sleep(300); var gw = geo(); o.w5 = { v: T.now().v, bad: gw.bad, rows: gw.rows, title: gw.title, tw: gw.tw, rib: ov('.rbz') ? ov('.rbz').textContent.trim() : null, chips: document.querySelectorAll('#fxOv .rbv button').length }; await mk('rb-w5'); await bye();
        // ⑤ ハズレ
        F.set({ calm: false }); Wl.board.active = function () { return 'ink'; }; F.show({ force: 'miss', r: 9, n: 14, rows: [{ t: '3連単', state: '不的中', hits: [], n: 18 }, { t: '馬単', state: '不的中', hits: [], n: 9 }], ranks: { 6: 1, 2: 2, 10: 3 } }); await end(9000); await sleep(300); var gm = geo(); o.miss = { v: T.now().v, share: gm.share, bad: gm.bad, title: gm.title, sb: gm.sb }; await mk('rb-miss'); await bye();
        // ⑥ 見本：金 → 銀に かえる → 解放の 確認
        Wl.board.active = act0; T.see('ranch', 'g'); await end(9000); var b2 = ov('.rbv [data-rbv=s]'); if (b2) b2.click(); await waitFor(function () { return ov('.rbp.v-s'); }, 5000); await sleep(400);
        var a = ov('[data-rbp=act]'); o.pv = { v: T.now().v, steps: Array.from(document.querySelectorAll('#fxOv .rbv button')).map(function (e) { return e.innerText.replace(/\s+/g, ' ').trim(); }).join('|'), over: Array.from(document.querySelectorAll('#fxOv .rbv,#fxOv .rbnm')).filter(function (e) { var r = e.getBoundingClientRect(); return r.left < 2 || r.right > innerWidth - 2; }).length, title: ov('.rbh').textContent.trim(), name: ov('.rbnm').textContent, act: a ? a.innerText.trim() : null }; if (a) a.click(); await sleep(300); var q = ov('.rbq'); o.pv.ask = q ? q.innerText.replace(/\s+/g, ' ').trim() : null; o.pv.fit = q ? [q.getBoundingClientRect().top > ov('.rbp').getBoundingClientRect().bottom, q.getBoundingClientRect().bottom <= ov('.rbb').getBoundingClientRect().top + 0.5] : null; await mk('rb-ask'); await bye();
        // ⑦ 設定の カード
        tab('set'); await sleep(500); T.paint(); await sleep(300); card = document.querySelector('#setBoard'); if (card) card.scrollIntoView({ block: 'start' }); await sleep(700);
        o.card = card ? { h2: card.querySelector('h2').innerText, over: document.documentElement.scrollWidth - innerWidth, wide: Array.from(card.querySelectorAll('.rbslot,.rbbx,.rbg>.rbgh')).filter(function (e) { var r = e.getBoundingClientRect(); return r.left < -0.5 || r.right > innerWidth + 0.5; }).length, lock: Array.from(card.querySelectorAll('.rbt[data-rb=ranch] .rblk,.rbt[data-rb=gear] .rblk')).map(function (e) { return e.innerText.trim(); }), note: (card.querySelector('.ptnote') || {}).innerText || '' } : null; await mk('rb-set');
      } finally {
        KS.forEach(function (k) { S[k] = keep[k]; }); Wl.board.active = act0; if (document.querySelector('#fxOv')) F.close(); try { T.paint(); } catch (e) { /* なし */ } tab('judge'); window.scrollTo(0, 0); for (var y = 0; y < MK.length; y++) await mk(MK[y]);
      }
      return o;
    });
    // 第4弾：着せ替え。テーマを 切り替えて（解放の 確認は test_native）判定タブの 上の絵・色・字・テーマの 的中PUSH と ボードを 確かめる。
    //   第4.147版：桜を 外した ので 夕焼け（sunset：のこった「季節・行事」の 壁紙）で 確かめる
    // 見本の絵（ks_<id>.webp）は リポジトリに 入れないので、CIでは 404（なしでも 動く ことを 確かめる）。字（ks の WOFF2）と ks_<id>.json は 入っている
    await step(R, 'kisekae', async function () {
      var K = window.TengelKisekae; if (!K) return { on: false };
      await K.ready;
      var res = { list: K.list().length, groups: Array.from(new Set(K.list().map(function (t) { return t.group; }))), current0: K.current(), count: K.count(), usableSunset: K.usable('sunset'), usableGone: K.usable('sakura'), band: K.band, files: {} };
      // 第4.224版：時計・電池の 帯（アプリが 塗った 色・字の 白／黒＝statusBarStyle 1 白・3 黒）と Webの 画面が はかった 上の 帯の 色
      var sbar = async function () {
        await sleep(250);
        var L = null; try { L = await TengelNative.layout(); } catch (e) { L = { exception: String(e && (e.message || e)) }; }
        return { ks: document.documentElement.dataset.ks || 'default', js: K.statusBar ? K.statusBar() : null, now: K.statusBarNow ? K.statusBarNow() : null, tint: L && L.tint, style: L && L.statusBarStyle };
      };
      res.sb = { first: await sbar() };
      for (var k of ['ks_sunset.json', 'ks_banner_ranch.svg', 'fonts/KaiseiOpti-700.woff2', 'ks_5f93d2cbb5295e4148858bf5daf03c5a.webp', 'ks_sakura.json']) { try { var r = await fetch(k, { cache: 'no-store' }); res.files[k] = r.status; } catch (e) { res.files[k] = String(e); } }
      res.openSunset = await openTheme('sunset').catch(function (e) { return String(e && (e.message || e)); });      // 第4.264版：夕焼けを 解放ずみに（受け取る で ポイントが 入っても いつもの に もどらない）
      await K.apply('sunset'); await sleep(900);
      document.querySelector('.tabbar [data-tab=judge]').click(); await sleep(400);
      // 第4.219版：ログインボーナスの 窓（うしろが 暗く なる）が 出て いる 間は 上の絵は 止まる → OK で 閉じると すぐ 動く（本物の アプリと 同じ 流れ）。
      //   この あとの 着せ替えの ためし（見本・見えて いる 間 だけ 動く）は 窓なしで 見る（run 192 は 窓が 出た まま だった）
      var lgb = document.querySelector('#lgOv [data-lg=ok]'), b0 = document.querySelector('#ksBnr');
      var b0Run = function () { return b0 ? b0.getAnimations({ subtree: true }).filter(function (a) { return a.playState === 'running'; }).length : -1; }, b0P = function () { return !!(b0 && b0.classList.contains('pause')); };
      if (lgb && b0 && !b0.hidden) {
        await waitFor(function () { return b0P(); }, 2500);
        var lg0 = { pause: b0P(), run: b0Run() }, lt0 = Date.now();
        lgb.click(); await waitFor(function () { return !b0P(); }, 3000);
        res.lg = { before: lg0, after: { pause: b0P(), run: b0Run(), ms: Date.now() - lt0, gone: !document.querySelector('#lgOv'), ks: document.documentElement.dataset.ks || 'default' } };
        await sleep(300);
      } else res.lg = lgb ? { skip: true } : null;
      var bn = document.querySelector('#ksBnr');
      res.sunset = { ks: document.documentElement.dataset.ks, loaded: K.loaded(), bnr: bn ? { hidden: bn.hidden, h: bn.getBoundingClientRect().height, w: bn.getBoundingClientRect().width, k: bn.style.getPropertyValue('--ksk'), anims: bn.getAnimations({ subtree: true }).length, inner: !!bn.querySelector('.ssw') } : null,
        bg: getComputedStyle(document.body).backgroundColor, font: getComputedStyle(document.body).fontFamily.slice(0, 40), hfont: getComputedStyle(document.querySelector('.brand h1')).fontFamily.slice(0, 30),
        fontLoaded: document.fonts.check('700 16px "Kaisei Opti"'), themeCss: !!document.querySelector('#ksTheme') && document.querySelector('#ksTheme').textContent.length, scrollW: document.documentElement.scrollWidth };
      res.sb.sunset = await sbar();
      await mark('ks-judge');
      var F = window.TengelFx;
      F.show({ r: 8, n: 14, rows: [{ t: '馬単', state: '的中', hits: [[6, 2]], n: 9 }, { t: '単勝', state: '的中', hits: [[6]], n: 3 }], ranks: { 6: 1, 2: 2 }, force: 'hit' }); await sleep(600);
      res.push = { cls: (document.querySelector('#fxOv .push') || {}).className, svg: !!document.querySelector('#fxOv .push svg'), theme: (F.current() || {}).theme };
      await mark('ks-push');
      F.tap(); await waitFor(function () { var c = document.querySelector('#fxOv .close'); return c && getComputedStyle(c).visibility === 'visible'; }, 6000);
      var rb = document.querySelector('#fxOv .rb');
      res.board = rb ? { cls: rb.className, title: rb.querySelector('.bh').innerText, orn: !!rb.querySelector('.orn'), pressed: (document.querySelector('#fxOv .pressed') || {}).className } : null;
      await mark('ks-board');
      F.close(); await sleep(200);
      document.querySelector('.tabbar [data-tab=set]').click(); await sleep(400);
      var card = document.querySelector('#setKisekae');
      if (card) { card.scrollIntoView({ block: 'start' }); await sleep(300); }
      res.card = card ? { tiles: card.querySelectorAll('.kst').length, on: (card.querySelector('.kst.on') || {}).dataset ? card.querySelector('.kst.on').dataset.ks : null, locks: card.querySelectorAll('.kst.lock').length, names: Array.from(card.querySelectorAll('.kst .ksn')).slice(0, 6).map(function (e) { return e.innerText; }) } : null;
      await mark('ks-set');
      // 第4.64版：カギの 壁紙を タップ → その タイルの 中（カギの 下）に 確認（「○Pを使って解放する？」「解放する」「やめる」）。一覧の 上の 帯は ない。もう一度 タップで 閉じる
      var lk = card && card.querySelector('.kst.lock[data-ks=lucky]');
      if (lk) {
        lk.click(); await sleep(400);
        var cf = card.querySelector('.kst.cf .ksconf'), un = cf && (cf.querySelector('[data-ksact=unlock]') || cf.querySelector('.btn')), lkb = card.querySelector('.kst[data-ks=lucky] .kslock');   // P が 足りない ときは「ポイントを買う」で 測る
        lk = card.querySelector('.kst[data-ks=lucky]') || lk;                                                                    // paint() で タイルは 作り直されるので、測る 前に さがし直す
        res.conf = { tile: (card.querySelector('.kst.cf') || {}).dataset ? card.querySelector('.kst.cf').dataset.ks : null, role: lk.getAttribute('role'), text: cf ? cf.innerText.replace(/\n/g, '／') : null,
          unlock: !!(cf && cf.querySelector('[data-ksact=unlock]')), buy: !!(cf && cf.querySelector('[data-gopt=points]')), cancel: !!(cf && cf.querySelector('[data-ksact=cancel]')), top: !!card.querySelector('.ksbody > .ksconf'),
          below: !!(un && lkb && un.getBoundingClientRect().top >= lkb.getBoundingClientRect().bottom - 1), inside: !!(un && un.getBoundingClientRect().right <= lk.getBoundingClientRect().right + 1 && un.getBoundingClientRect().bottom <= lk.getBoundingClientRect().bottom + 1) };
        // 第4.218版：タップした 壁紙の 見本（PUSH と 結果ボード）が その 行の 下に 出る（本物の WebKit で：形・大きさ・押せない・もう一度 押すと 閉じる）
        // 第4.218版・修正：見本の ボードの 行は 本物と 同じく 0.35秒＋0.15秒ずつ おくれて 出る。Mac が 遅い ときは 1.2秒では まだ 出て いない（run 189 の macOS 15：1行だけ）ので、3行 そろうまで 待つ（長くて 6秒）
        // 第4.219版：見本は 見えて いる 間 だけ 動く（画面の 外・暗い 窓の 下では 止まって 行も 出ない）ので、見える 所へ 動かしてから 待つ
        var pv0 = card.querySelector('.kspv'); if (pv0) pv0.scrollIntoView({ block: 'center' });
        var pvT0 = Date.now(), pvRows = function () { var bb = card.querySelector('.kspv [data-pvk=board] .fxs'); return bb ? Array.from(bb.querySelectorAll('.brows li')).map(function (li) { return li.innerText.replace(/\s+/g, ' ').trim(); }) : []; };
        await sleep(1200);
        while (Date.now() - pvT0 < 6000) { var pr0 = pvRows(); if (pr0.length === 3 && pr0.every(function (x) { return !!x; })) break; await sleep(200); }
        var pvb = card.querySelector('.kspv'), pws = pvb && pvb.querySelector('[data-pvk=push] .fxs'), bws = pvb && pvb.querySelector('[data-pvk=board] .fxs'), pbt = pws && pws.querySelector('.push');
        res.conf.pv = pvb ? { id: K.pv ? K.pv() : null, after: pvb.previousElementSibling && pvb.previousElementSibling.dataset ? pvb.previousElementSibling.dataset.ks : null,
          push: pbt ? pbt.className : null, tab: pbt ? pbt.getAttribute('tabindex') : null, inert: !!(pws && pws.hasAttribute('inert')), board: bws && bws.querySelector('.rb') ? bws.querySelector('.rb').className : null,
          rows: bws ? Array.from(bws.querySelectorAll('.brows li')).map(function (li) { return li.innerText.replace(/\s+/g, ' ').trim(); }) : [],
          w: Math.round(pvb.getBoundingClientRect().width), gw: Math.round(pvb.parentElement.getBoundingClientRect().width), sw: pws ? Math.round(pws.parentElement.getBoundingClientRect().width) : 0, sh: pws ? Math.round(pws.parentElement.getBoundingClientRect().height) : 0,
          k: pws ? parseFloat(pws.style.getPropertyValue('--fxk')) || 0 : 0, wait: Date.now() - pvT0, below: pvb.getBoundingClientRect().top >= lk.getBoundingClientRect().bottom - 1, scrollW: document.documentElement.scrollWidth } : null;
        var lk2 = card.querySelector('.kst.cf') || lk;                      // paint() で タイルは 作り直されるので、もう一度 さがす
        lk2.scrollIntoView({ block: 'center' }); await sleep(300);
        await mark('ks-conf');
        // 第4.287版（run 283 の CHECK：closed False）：上で さがした あと（mark の 間など）に ポイントの 台帳が 保存されると（tengel:wallet）一覧が 描き直されて、
        //   前に さがした タイルは 外れた もの（押しても 何も おきない）。アプリは 正しい（手もとで たしかめた）→ 押す 直前に さがし直す
        lk2 = card.querySelector('.kst.cf') || card.querySelector('.kst[data-ks=lucky]') || lk2;
        lk2.click(); await sleep(300);
        res.conf.closed = !card.querySelector('.ksconf');
        res.conf.pvClosed = !card.querySelector('.kspv');
      } else { res.conf = null; await mark('ks-conf'); }
      // 第4.224版：明るい 上の 帯（牧場：うすい 緑・字は 濃い 緑）→ 時計・電池の 帯も うすい 緑で 黒い 字
      await K.apply('ranch'); await sleep(900);
      document.querySelector('.tabbar [data-tab=judge]').click(); await sleep(400); window.scrollTo(0, 0);
      res.sb.ranch = await sbar();
      await mark('ks-sb-light');
      await K.apply('tengel'); await sleep(900);
      document.querySelector('.tabbar [data-tab=judge]').click(); await sleep(400);
      res.tengel = { ks: document.documentElement.dataset.ks, bg: getComputedStyle(document.body).backgroundColor, anims: (document.querySelector('#ksBnr') || { getAnimations: function () { return []; } }).getAnimations({ subtree: true }).length, scrollW: document.documentElement.scrollWidth };
      res.sb.tengel = await sbar();
      await mark('ks-tengel');
      // 第4.219版：上の絵は 見えて いる 間 だけ 動く（本物の WebKit で：一番 上＝動く → 下へ スクロール＝止まる → もどす＝動く → 画面 ぜんぶを おおう 窓＝止まる → タップで 閉じる＝すぐ 動く）
      var sb = document.querySelector('#ksBnr'), runN = function () { return sb ? sb.getAnimations({ subtree: true }).filter(function (a) { return a.playState === 'running'; }).length : -1; }, isP = function () { return !!(sb && sb.classList.contains('pause')); };
      if (sb && !sb.hidden) {
        window.scrollTo(0, 0); await sleep(700);
        var s0 = { pause: isP(), run: runN() };
        window.scrollTo(0, Math.ceil(sb.getBoundingClientRect().bottom + window.scrollY + 60)); await waitFor(function () { return isP(); }, 3000);
        var s1 = { pause: isP(), run: runN(), bottom: Math.round(sb.getBoundingClientRect().bottom) };
        window.scrollTo(0, 0); await waitFor(function () { return !isP(); }, 3000);
        var s2 = { pause: isP(), run: runN() };
        var cv = document.createElement('div'); cv.id = 'stCover'; cv.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:99999;background:#203040';
        cv.addEventListener('click', function () { cv.remove(); }); document.body.appendChild(cv);
        await waitFor(function () { return isP(); }, 3000);
        var s3 = { pause: isP(), run: runN() };
        var tc0 = Date.now(); cv.click(); await waitFor(function () { return !isP(); }, 3000);
        res.seen = { top: s0, down: s1, back: s2, cover: s3, open: { pause: isP(), run: runN(), ms: Date.now() - tc0 } };
      } else res.seen = null;
      // 第4.92版：壁紙パック（買い切り・10枚：第4.147版で 七夕を 外した）。いちばん 上の 組・買う 箱（買う 前）。絵の 部品（SVG）は アプリの 中に ある ので CI でも 動く（馬の コマと 止まった 絵は 404）
      if (K.pack) {
        var pk = K.pack();
        document.querySelector('.tabbar [data-tab=set]').click(); await sleep(400);
        var kc = document.querySelector('#setKisekae');
        res.pack = { ids: pk.ids, n: pk.ids.length, owned: pk.owned, first: kc && kc.querySelector('h3.ksg') ? kc.querySelector('h3.ksg').firstChild.textContent : null, buy: !!(kc && kc.querySelector('.kspk [data-ksact=pkbuy]')),
          usable: pk.ids.length ? K.usable(pk.ids[0]) : null };
        if (kc && kc.querySelector('.kspk')) { kc.querySelector('.kspk').scrollIntoView({ block: 'start' }); await sleep(300); }
        await mark('ks-pack');
        if (pk.ids.length) {
          await K.apply(pk.ids[0]); await sleep(900);
          document.querySelector('.tabbar [data-tab=judge]').click(); await sleep(500);
          var pb = document.querySelector('#ksBnr');
          res.pack.wall = { ks: document.documentElement.dataset.ks, anims: pb ? pb.getAnimations({ subtree: true }).length : -1, imgs: pb ? pb.querySelectorAll('img').length : -1, scrollW: document.documentElement.scrollWidth };
          await mark('ks-pack-wall');
        }
      }
      // 第4.234版：競馬新聞の 上の絵の 馬券の 数字（本物の WebKit で：字は Kaisei Tokumin・数字の 層の 動き kbnsTk の 1回りの さかい目〈animationiteration〉で かわる・
      //   馬単は 3連単の 1着→2着・頭に 0 なし・止めて いる 間〈.pause〉は かわらない）。CI は 壁紙の 絵が ない ので 数字 だけ（7秒〈第4.235版〉を 0.3秒に して 3秒 見る）
      await K.apply('news'); await sleep(900);
      document.querySelector('.tabbar [data-tab=judge]').click(); await sleep(400); window.scrollTo(0, 0); await sleep(300);
      var nq = document.querySelector('#ksBnr .nsq'), nb = document.querySelector('#ksBnr');
      if (nq && nb) {
        var rdn = function () { return [].map.call(nq.querySelectorAll('[data-tki]'), function (e) { return e.textContent; }).join(' '); };
        try { await document.fonts.load('800 12px "Kaisei Tokumin"', '0123456789'); } catch (e) { }
        var n0 = rdn(), an0 = nq.getAnimations().map(function (a) { return [a.animationName, a.playState, a.effect.getComputedTiming().duration]; });
        var fst = document.createElement('style'); fst.textContent = '#ksBnr .nsw .nsq{animation-duration:.3s!important}'; document.head.appendChild(fst);
        var tks = [nq.dataset.tkn], tkb = [], tt0 = Date.now();
        while (Date.now() - tt0 < 3000) {
          await sleep(40); var kk = nq.dataset.tkn;
          if (kk !== tks[tks.length - 1]) { tks.push(kk); var vv = rdn().split(' '); if (vv.length !== 5 || vv[0] !== vv[2] || vv[1] !== vv[3] || vv.some(function (x) { return !/^([1-9]|1[0-6])$/.test(x); })) tkb.push(vv.join(' ')); }
        }
        nb.classList.add('pause'); await sleep(450); var kp1 = nq.dataset.tkn; await sleep(1200); var kp2 = nq.dataset.tkn; nb.classList.remove('pause');      // 第4.266版：止めてから 450ms 待つ（0.3秒の 1回りの さかい目の 知らせが 止める 前に 出て いた 分を 待つ：run 255 の シミュレーターが 遅い とき）
        await mark('ks-news');
        fst.remove();
        res.newsTk = { first: n0, anim: an0, font: document.fonts.check('800 12px "Kaisei Tokumin"', '0123456789'), ff: getComputedStyle(nq.querySelector('.nsn')).fontFamily,
          changes: tks.length - 1, bad: tkb, pauseSame: kp1 === kp2, w: Math.round(nq.getBoundingClientRect().width) };
      } else { res.newsTk = null; await mark('ks-news'); }      // 第4.235版：合図は いつも 1回（run.sh の P1 に ks-news：前は P1 に なくて 60秒 待って いた）
      // 第4.253版（まさちゃん 2026/11/30 12:14「デカ的中以降の結果ボードの名前出てこないから直して！」・12:38 iPad の 写真：競馬新聞の デカ的中の ボードの 見出しが 黒い 四角）：
      //   競馬新聞の まま デカ的中の ボード（見出しは 黒い 題字の 箱の 中に 虹の 字：背景 2まい〈虹＝字の 形に 切る・箱の 色〉）。写真 ks-news-big で 本物の WebKit の 見た目も 見る
      var FN = window.TengelFx;
      if (FN && document.documentElement.dataset.ks === 'news') {
        FN.show({ r: 9, n: 14, rows: [{ t: '3連単', state: '的中', hits: [[11, 8, 2]], n: 18 }, { t: '馬単', state: '的中', hits: [[11, 8]], n: 9 }], ranks: { 11: 7, 8: 2, 2: 1 }, force: 'big' }); await sleep(600);
        FN.tap(); await waitFor(function () { var c = document.querySelector('#fxOv .close'); return c && getComputedStyle(c).visibility === 'visible'; }, 6000); await sleep(500);
        var nbh = document.querySelector('#fxOv .rb .bh'), ncs = nbh && getComputedStyle(nbh), nr = nbh && nbh.getBoundingClientRect();
        res.newsBig = nbh ? { t: nbh.innerText, rb: nbh.closest('.rb').className, clip: ncs.webkitBackgroundClip || ncs.backgroundClip, col: ncs.color, fill: ncs.webkitTextFillColor, img: ncs.backgroundImage.slice(0, 40), bgc: ncs.backgroundColor,
          op: ncs.opacity, r: [Math.round(nr.left), Math.round(nr.top), Math.round(nr.width), Math.round(nr.height)] } : null;
        await mark('ks-news-big');
        FN.close(); await sleep(200);
      } else { res.newsBig = null; await mark('ks-news-big'); }
      // 第4.253版：メリーゴーランドの 極ど的中の ボード（白い 札の 中に 虹の 字・字体 Cherry Bomb One は 全角の「！」が 細い ので「！！！」を つめない：前は 重なって 1本に 見えた）。
      //   控えめ（さいごの 1まい）で すぐ ボード。写真 ks-car-sd
      await K.apply('carousel'); await sleep(900);
      if (FN && document.documentElement.dataset.ks === 'carousel') {
        try { await document.fonts.load('400 30px "Cherry Bomb One"', 'ど！'); } catch (e) { }
        FN.set({ calm: true });
        FN.preview({ r: 9, n: 14, rows: [{ t: '3連単', state: '的中', hits: [[11, 8, 2]], n: 18 }, { t: '馬単', state: '的中', hits: [[11, 8]], n: 9 }], ranks: { 11: 7, 8: 2, 2: 1 } }, 'sd', {});
        await waitFor(function () { var h = document.querySelector('#fxOv .rb .bh'); return h && +getComputedStyle(h.closest('.hb') || h).opacity > .95; }, 5000); await sleep(400);
        var cbh = document.querySelector('#fxOv .rb .bh'), ccs = cbh && getComputedStyle(cbh), cbx = cbh && cbh.querySelector('.bx3'), cbz = cbh && cbh.querySelector('.bz');
        res.carSd = cbh ? { t: cbh.innerText, rb: cbh.closest('.rb').className, clip: ccs.webkitBackgroundClip || ccs.backgroundClip, col: ccs.color, fs: parseFloat(ccs.fontSize), ff: ccs.fontFamily.slice(0, 30),
          font: document.fonts.check('400 30px "Cherry Bomb One"', 'ど！'), bx: cbx ? Math.round(cbx.getBoundingClientRect().width) : -1, ls: cbx ? getComputedStyle(cbx).letterSpacing : '', mr: cbz ? getComputedStyle(cbz).marginRight : '' } : null;
        await mark('ks-car-sd');
        FN.close(); FN.set({ calm: null }); await sleep(200);
      } else { res.carSd = null; await mark('ks-car-sd'); }
      await K.apply('default'); await sleep(400);
      res.back = { ks: document.documentElement.dataset.ks || null, bnrHidden: (document.querySelector('#ksBnr') || {}).hidden };
      res.sb.back = await sbar();
      return res;
    });
    await sleep(2800);
    await step(R, 'autobackup', async function () {
      var s = await TengelNative.loadBackup();
      return s ? { n: (s.bets || []).length, at: s.at, auto: s.auto, ids: (s.bets || []).map(function (b) { return b.id; }), keys: Object.keys(s), hasKey: JSON.stringify(s).indexOf('sk-ant') >= 0 } : null;
    });
    await step(R, 'copy', function () { return TengelNative.copy('テンゲルのテスト'); });
    await step(R, 'downloads', async function () { return !!(await window.claude.use('downloads')); });
    // 画像の読み取り：端末の中の文字認識（Vision）で、架空のオッズ画面（単勝・複勝＋3連単の人気順）を読んで入力欄の形にする。外には何も送らない
    await step(R, 'ocr', async function () {
      var files = [];
      for (var i = 0; i < 2; i++) {
        var nm = ['a_tanfuku_waku.jpg', 'c_sanrentan.jpg'][i];
        var res = await fetch('__selftest/' + nm, { cache: 'no-store' });
        if (!res.ok) return { skipped: 'no sample ' + nm + ' (' + res.status + ')' };
        files.push(new File([await res.blob()], nm, { type: 'image/jpeg' }));
      }
      var sample = await window.claude.use('sample');
      var t0 = Date.now();
      var raw = await TengelNative.readText(await new Promise(function (ok, ng) { var fr = new FileReader(); fr.onload = function () { ok(String(fr.result).split(',')[1]); }; fr.onerror = ng; fr.readAsDataURL(files[0]); }));
      var d = await sample.json('', { images: files });
      var hs = d.horses || [];
      return { local: !!sample.local, ms: Date.now() - t0, raw: { ok: raw && raw.ok, n: raw && raw.lines ? raw.lines.length : -1, ms: raw && raw.ms, sample: (raw && raw.lines || []).slice(0, 6).map(function (l) { return l.text; }) },
        venue: d.venue, date: d.date, r: d.r, dist: d.dist, surface: d.surface, baba: d.baba, n: d.n, horses: hs.length, h6: hs.find(function (h) { return h.no === 6; }) || null, h12: hs.find(function (h) { return h.no === 12; }) || null,
        s1: d.s1, s5: d.s5, s10: d.s10, docs: d._docs, lines: d._lines, names: d.names || null, re: d._re || null };      // 第4.170版：names＝画像に 写って いた 馬の 名前（馬番ごと）・第4.228版：re＝読み直し
    });
    // 第4.227版（まさちゃん 11/26 17:07「まもなく締め切りレースが締め切りレースになってる！」）：まもなく 締切の 架空の 画面（上に 時計「17:58」と「5G 87」・
    //   見出しの 右に 2段の 札「まもなく／締切」・発走と 日付は なし：testdata/ocr/make_mock.py の e_soon）を 本物の Vision で 読む → 締切済みに しない（soon）・時計を 発走に しない
    await step(R, 'ocrsoon', async function () {
      var res = await fetch('__selftest/e_soon.jpg', { cache: 'no-store' });
      if (!res.ok) return { skipped: 'no sample e_soon.jpg (' + res.status + ')' };
      var f = new File([await res.blob()], 'e_soon.jpg', { type: 'image/jpeg' });
      var raw = await TengelNative.readText(await new Promise(function (ok, ng) { var fr = new FileReader(); fr.onload = function () { ok(String(fr.result).split(',')[1]); }; fr.onerror = ng; fr.readAsDataURL(f); }));
      var d = await (await window.claude.use('sample')).json('', { images: [f] });
      var at = function (l) { return [l.text, Math.round(l.x * 1000) / 1000, Math.round(l.y * 1000) / 1000, Math.round(l.w * 1000) / 1000, Math.round(l.h * 1000) / 1000]; };
      var top = (raw && raw.lines || []).filter(function (l) { return l.y < 0.12; }).map(at);
      // run 202：表の 馬が 12頭の うち 11頭 → 読めた 馬番と、表の 所の 読めた 字（位置つき）も 出す（どの 行が なぜ 落ちたか 見る）。
      //   run 203 で 11番の「11」が 読まれて いなかった → 第4.228版：その 所を 切り取って 読み直す（pwa_shim.js の fixGaps）。re＝読み直しの 数・読めた 馬番
      var body = (raw && raw.lines || []).filter(function (l) { return l.y >= 0.12; }).map(at);
      // 読み直しの 読み方ごとに、本物の Vision で 何が 読めるか（つぎの 直しの ために：その 行の 所・上と 下の 行も 入れた 所 × 大きさ・読み方）
      var tries = [];
      var gs = (window.TengelOCR && TengelOCR.gaps) ? TengelOCR.gaps(raw && raw.lines || []) : [];
      if (gs.length) {
        var b64 = await new Promise(function (ok, ng) { var fr = new FileReader(); fr.onload = function () { ok(String(fr.result).split(',')[1]); }; fr.onerror = ng; fr.readAsDataURL(f); });
        var E = [['crop', 1], ['crop', 2], ['crop', 3, true, ['en-US']], ['crop', 3, false, ['en-US']], ['wide', 2, false, ['en-US']], ['wide', 2], ['wide', 3, true, ['en-US']]];
        for (var i = 0; i < E.length; i++) {
          var g = gs[0], e = E[i], crop = g[e[0]]; if (!crop) { tries.push({ e: e, skipped: true }); continue; }
          var opt = { crop: crop, scale: e[1] }; if (e[2]) opt.fast = true; if (e[3]) opt.langs = e[3];
          var t1 = Date.now(), rr = await TengelNative.readText(b64, opt), hit = rr && rr.ok ? TengelOCR.gapHit(g, rr.lines || []) : null;
          tries.push({ e: e, ok: rr && rr.ok, err: rr && rr.error || '', ms: Date.now() - t1, read: (rr && rr.lines || []).map(at), hit: hit ? hit.text : null });
        }
      }
      return { closed: d.closed, soon: !!d.soon, start: d.start, r: d.r, dist: d.dist, n: d.n, horses: (d.horses || []).length, nos: (d.horses || []).map(function (h) { return h.no; }),
        re: d._re || null, gaps: gs.map(function (g) { return { crop: g.crop, wide: g.wide, prev: g.prev, next: g.next }; }), tries: tries, top: top, body: body };
    });
    // 第4.233版（まさちゃん 11/27 20:20：11R の 画面が 9R に なった）：上に 開催場の 札「大井 ⌄」と レースの 切りかえ「8R 9R 10R 11R 12R」・その 下の 見出しに 大きく「11R」の
    //   架空の 画面（testdata/ocr/make_mock.py の f_tabs）を 本物の Vision で 読む → 11R（切りかえの 並びの 8R に しない）・開催場 大井
    await step(R, 'ocrtabs', async function () {
      var res = await fetch('__selftest/f_tabs.jpg', { cache: 'no-store' });
      if (!res.ok) return { skipped: 'no sample f_tabs.jpg (' + res.status + ')' };
      var f = new File([await res.blob()], 'f_tabs.jpg', { type: 'image/jpeg' });
      var raw = await TengelNative.readText(await new Promise(function (ok, ng) { var fr = new FileReader(); fr.onload = function () { ok(String(fr.result).split(',')[1]); }; fr.onerror = ng; fr.readAsDataURL(f); }));
      var d = await (await window.claude.use('sample')).json('', { images: [f] });
      var at = function (l) { return [l.text, Math.round(l.x * 1000) / 1000, Math.round(l.y * 1000) / 1000, Math.round(l.w * 1000) / 1000, Math.round(l.h * 1000) / 1000]; };
      return { r: d.r, venue: d.venue, date: d.date, dist: d.dist, n: d.n, baba: d.baba, start: d.start, rname: d.rname || null, horses: (d.horses || []).length, top: (raw && raw.lines || []).filter(function (l) { return l.y < 0.25; }).map(at) };
    });
    // 第4.239版（まさちゃん 11/28 15:40「作戦会議で、このパターンは名前だけが読み取れないみたいだから、名前は読み取れなくても、場所とRだけは読み取れるようにできる？」）：
    //   架空の 出馬表（testdata/ocr/make_mock.py の g_card：特別で ない レース・h_card：特別の レース）を 本物の Vision で 読む →
    //   開催場 京都（「5回京都7日」：前は「開催選択へ レース選択へ」の「ス選択へ」）・12R／11R・レース名「3歳以上2勝クラス」（クラス）／「テンゲルステークス」
    await step(R, 'ocrcard', async function () {
      var out = {}, list = ['g_card', 'h_card'];
      for (var i = 0; i < list.length; i++) {
        var nm = list[i], res = await fetch('__selftest/' + nm + '.jpg', { cache: 'no-store' });
        if (!res.ok) { out[nm] = { skipped: res.status }; continue; }
        var f = new File([await res.blob()], nm + '.jpg', { type: 'image/jpeg' });
        var d = await (await window.claude.use('sample')).json('', { images: [f] });
        out[nm] = { venue: d.venue, r: d.r, rname: d.rname || null, date: d.date, dist: d.dist, start: d.start };
      }
      return out;
    });
    // 第4.241版（まさちゃん 11/28 21:58「一枚目の日付が翌日になってても、締め切り済みレースに登録されちゃう」）：架空の あすの 出馬表（i_card：見出し「2026年11月29日(日曜) 5回東京8日」・
    //   日付の ボタン 11/28・11/29・11/30・発走 9:55・上の 時計 21:55）を 本物の Vision で 読む → 日付は 見出しの 11/29・発走 09:55・締切の 言葉 なし
    await step(R, 'ocrnext', async function () {
      var res = await fetch('__selftest/i_card.jpg', { cache: 'no-store' });
      if (!res.ok) return { skipped: res.status };
      var f = new File([await res.blob()], 'i_card.jpg', { type: 'image/jpeg' });
      var d = await (await window.claude.use('sample')).json('', { images: [f] });
      return { venue: d.venue, r: d.r, rname: d.rname || null, date: d.date, dist: d.dist, start: d.start, closed: d.closed || null, soon: !!d.soon };
    });
    // 第4.247版（まさちゃん 11/29 16:01「締め切り前なのに締め切りレースにされた！…iPhone以外の端末の場合でも改善できるようにできないかな？」）：架空の オッズの 画面
    //   （testdata/ocr/make_mock.py の j_odds：iPhone・j_odds_a：Android・j_odds_pc：パソコン・j_odds_fin：締切の あと）を 本物の Vision で 読む →
    //   下の 注意書き「発売締切直後に表示される最終オッズは…」では 締切済みに しない・端末の 時計（15:34）を 発走に しない・締切の あとの 見出し「最終オッズ」は 締切済み
    await step(R, 'ocrodds', async function () {
      var out = {}, list = ['j_odds', 'j_odds_a', 'j_odds_pc', 'j_odds_fin'];
      for (var i = 0; i < list.length; i++) {
        var nm = list[i], res = await fetch('__selftest/' + nm + '.jpg', { cache: 'no-store' });
        if (!res.ok) { out[nm] = { skipped: res.status }; continue; }
        var f = new File([await res.blob()], nm + '.jpg', { type: 'image/jpeg' });
        var d = await (await window.claude.use('sample')).json('', { images: [f] });
        // 第4.248版：上と 下の はしで 本物の Vision が 読んだ 字（run 224：Android の 時計の アイコンが 何に 読めたか 見る）
        var b64 = await new Promise(function (ok, ng) { var fr = new FileReader(); fr.onload = function () { ok(String(fr.result).split(',')[1]); }; fr.onerror = ng; fr.readAsDataURL(f); });
        var raw = await TengelNative.readText(b64), at = function (l) { return [l.text, Math.round(l.x * 1000) / 1000, Math.round(l.y * 1000) / 1000, Math.round(l.w * 1000) / 1000, Math.round(l.h * 1000) / 1000]; };
        out[nm] = { closed: d.closed || null, soon: !!d.soon, start: d.start || null, venue: d.venue, r: d.r, date: d.date, horses: (d.horses || []).length,
          edge: (raw && raw.lines || []).filter(function (l) { return l.y < 0.06 || l.y > 0.93; }).map(at) };
      }
      return out;
    });
    // 第4.251版（まさちゃん 11/29 22:58「単勝5連勝で①東京の7Rは、馬場を読み取れず ②東京の8Rは、3連単オッズの1位が読み取れなかった。…レース判定はミスがない仕組みにして！」）：
    //   架空の 出馬表（testdata/ocr/make_mock.py の k_card：「天候:晴 ダート:良」の 行）と 3連単の 人気順（m_tri：人気・組番・オッズ）を 本物の Vision で 読む →
    //   馬場 良・東京 7R ／ 3連単 1位 6-2-10（18.5）・5位 2-10-6（41.3）・10位 6-10-7（84）。
    //   読み直し（pwa_shim.js の fixMiss）：読めた 字から わざと 馬場の 字・1位の 行を 消して（opt.mutate：テストの ときだけ）、その 所を 切り取って 本物の Vision で 読み直すと もどるか
    await step(R, 'ocrjra', async function () {
      var get = async function (nm) { var res = await fetch('__selftest/' + nm + '.jpg', { cache: 'no-store' }); return res.ok ? new File([await res.blob()], nm + '.jpg', { type: 'image/jpeg' }) : null; };
      var k = await get('k_card'), m = await get('m_tri'); if (!k || !m) return { skipped: !k ? 'k_card' : 'm_tri' };
      var S = await window.claude.use('sample'), O = window.TengelOCR;
      var at = function (l) { return [l.text, Math.round(l.x * 1000) / 1000, Math.round(l.y * 1000) / 1000, Math.round(l.w * 1000) / 1000, Math.round(l.h * 1000) / 1000]; };
      var b64 = function (f) { return new Promise(function (ok, ng) { var fr = new FileReader(); fr.onload = function () { ok(String(fr.result).split(',')[1]); }; fr.onerror = ng; fr.readAsDataURL(f); }); };
      var rk = await TengelNative.readText(await b64(k)), rm = await TengelNative.readText(await b64(m));
      var dk = await S.json('', { images: [k] }), dm = await S.json('', { images: [m] });
      var pick = function (x) { return x ? { combo: x.combo, odds: x.odds } : null; };
      var out = { k: { baba: dk.baba, r: dk.r, venue: dk.venue, dist: dk.dist, surface: dk.surface, date: dk.date, re: dk._re && dk._re.fix || null },
        m: { s1: pick(dm.s1), s5: pick(dm.s5), s10: pick(dm.s10), r: dm.r, venue: dm.venue, re: dm._re && dm._re.fix || null, tri: dm._tri || null },
        kTop: (rk && rk.lines || []).filter(function (l) { return /天|馬場|ダ|芝/.test(l.text); }).map(at), mTop: (rm && rm.lines || []).filter(function (l) { return l.y > 0.2 && l.y < 0.36; }).map(at) };
      // 馬場の 字を 消す（「天候:晴 ダート:良」→「天候:晴 ダート:」）
      var noBaba = function (all) { all[0] = all[0].map(function (l) { return /天\s*[候侯]|ダ\s*[ーｰ一\-~]?\s*[トド卜]/.test(l.text) ? Object.assign({}, l, { text: l.text.replace(/(不\s*[良艮]|[稍梢捎]\s*重|重|[良艮])(?=[^一-龥]*$)/, '') }) : l; }); };
      // 1位の 行（読めた 1位の 組番の 行）を 消す
      var noTop = function (all) {
        var L = all[0], rs = O.rows(L), c1 = dm.s1 && dm.s1.combo; if (!c1) return;
        var row = rs.filter(function (r) { return r.text.replace(/\s/g, '').indexOf(c1) >= 0; })[0]; if (!row) return;
        all[0] = L.filter(function (l) { var yc = (+l.y || 0) + (+l.h || 0) / 2; return Math.abs(yc - row.yc) > row.h * 0.6; });
      };
      var fk = await S.json('', { images: [k], mutate: noBaba }), fm = await S.json('', { images: [m], mutate: noTop });
      out.fixB = { baba: fk.baba, re: fk._re && fk._re.fix || null };
      out.fixT = { s1: pick(fm.s1), s5: pick(fm.s5), re: fm._re && fm._re.fix || null, tri: fm._tri || null };
      return out;
    });
    // 第4.255版（まさちゃん 11/30 20:49「これの3連単のオッズが読めない理由ってなに？必ず改善して」）：南関東の 公式アプリの 人気順の 画面に 似せた 架空の 画面
    //   （testdata/ocr/make_mock.py の n_spat_top：見出し・n_spat_tan：単勝の 表・n_spat_tri：三連単の 表〈馬番は 枠の 色の 四角・あいだは 細い 矢印〉・n_spat_trx：三連複の 表の 下に 三連単）
    //   を 本物の Vision で 読む → 3連単 1位 10-2-1（48.4）・5位 1-2-10（66.1）・10位 10-2-7（82.5）・三連複の 表は 使わない／3枚 いっしょに 大井 12R・重・12頭・単勝 12頭。
    //   三連単の 表の 所の 読めた 字（lines）も 返す（矢印・四角の 枠線を どう 読むか）
    await step(R, 'ocrspat', async function () {
      var get = async function (nm) { var res = await fetch('__selftest/' + nm + '.jpg', { cache: 'no-store' }); return res.ok ? new File([await res.blob()], nm + '.jpg', { type: 'image/jpeg' }) : null; };
      var nms = ['n_spat_top', 'n_spat_tan', 'n_spat_tri', 'n_spat_trx'], f = {};
      for (var i = 0; i < nms.length; i++) { f[nms[i]] = await get(nms[i]); if (!f[nms[i]]) return { skipped: nms[i] }; }
      var S = await window.claude.use('sample');
      var pick = function (x) { return x ? { combo: x.combo, odds: x.odds } : null; };
      var at = function (l) { return [l.text, Math.round(l.x * 1000) / 1000, Math.round(l.y * 1000) / 1000, Math.round(l.w * 1000) / 1000, Math.round(l.h * 1000) / 1000]; };
      var b64 = function (x) { return new Promise(function (ok, ng) { var fr = new FileReader(); fr.onload = function () { ok(String(fr.result).split(',')[1]); }; fr.onerror = ng; fr.readAsDataURL(x); }); };
      var t0 = Date.now(), ms = {};      // 第4.256版：かかった 時間（GitHub の Mac は 遅い）
      var rt = await TengelNative.readText(await b64(f.n_spat_tri)), rx = await TengelNative.readText(await b64(f.n_spat_trx));      // 第4.255版・2回目：三連複の 下の 三連単の 表の 字も
      ms.read2 = Date.now() - t0; t0 = Date.now();
      var dt = await S.json('', { images: [f.n_spat_tri] }); ms.tri = Date.now() - t0; t0 = Date.now();
      var dx = await S.json('', { images: [f.n_spat_trx] }); ms.trx = Date.now() - t0; t0 = Date.now();
      var da = await S.json('', { images: [f.n_spat_top, f.n_spat_tan, f.n_spat_tri] }); ms.all = Date.now() - t0;
      var hs = da.horses || [], tan = function (n) { var h = hs.find(function (x) { return x.no === n; }); return h ? h.tan : null; };
      return { tri: { s1: pick(dt.s1), s5: pick(dt.s5), s10: pick(dt.s10), tri: dt._tri || null, re: dt._re && dt._re.fix || null },
        trx: { s1: pick(dx.s1), s5: pick(dx.s5), s10: pick(dx.s10), re: dx._re && dx._re.fix || null },
        all: { venue: da.venue, r: da.r, date: da.date, start: da.start, dist: da.dist, surface: da.surface, n: da.n, baba: da.baba, closed: da.closed || null, horses: hs.length, t2: tan(2), t11: tan(11),
               s1: pick(da.s1), s5: pick(da.s5), s10: pick(da.s10), re: da._re && da._re.fix || null },      // 第4.255版・2回目：白い 四角（re.box）
        lines: (rt && rt.lines || []).filter(function (l) { return l.y > 0.24 && l.y < 0.76; }).map(at).slice(0, 90),
        xlines: (rx && rx.lines || []).filter(function (l) { return l.y > 0.53 && l.y < 0.86; }).map(at).slice(0, 90), xsize: rx ? [rx.w, rx.h] : null, ms: ms };
    });
    // 第4.256版（まさちゃん 12/01 08:41「web版で読み取れなかったことが一度も無いのにアプリ版からいきなり何度も起きてる。無くして」）：3連単の 組番が 欠けた 行の 読み直し（pwa_shim.js の holeFix）
    //   ① 見出し（12頭）＋ 三連単の 画像：読めた 字から わざと 1位の 1着（橙の「10」）・5位の 2着（黒い「2」）を 消し、10位の 3着（緑の「7」）を「9」に する（枠の 色が ちがう）→
    //      四角の 中の 数字 だけを 白地に 黒い 字で 並べた きれいな 画像を 本物の Vision で 読んで もどるか（clean：その 画像で 読めた 字）
    //   ② 縦に 長い 画像（三連複の 下に 三連単）を そのまま（run 237：5位の 組番が 欠けた）
    await step(R, 'ocrhole', async function () {
      var get = async function (nm) { var res = await fetch('__selftest/' + nm + '.jpg', { cache: 'no-store' }); return res.ok ? new File([await res.blob()], nm + '.jpg', { type: 'image/jpeg' }) : null; };
      var top = await get('n_spat_top'), tri = await get('n_spat_tri'), trx = await get('n_spat_trx'); if (!top || !tri || !trx) return { skipped: !top ? 'n_spat_top' : !tri ? 'n_spat_tri' : 'n_spat_trx' };
      var S = await window.claude.use('sample'), O = window.TengelOCR, info = {};
      var pick = function (x) { return x ? { combo: x.combo, odds: x.odds } : null; };
      var hole = function (all) {
        var k = all.length - 1, L = all[k], T = O.triCells(L); if (!T) { info.err = 'no cells'; return; }
        var by = {}; T.rows.forEach(function (r) { if (r.rank) by[r.rank] = r; });
        var c1 = by[1] && by[1].cells[0], c5 = by[5] && by[5].cells[1], c10 = by[10] && by[10].cells[2], drop = {}, swap = {};
        info.before = [c1 ? [c1.v, c1.li] : null, c5 ? [c5.v, c5.li] : null, c10 ? [c10.v, c10.li] : null];
        if (c1 && c1.li >= 0) drop[c1.li] = 1; if (c5 && c5.li >= 0) drop[c5.li] = 1; if (c10 && c10.li >= 0) swap[c10.li] = '9';
        all[k] = L.map(function (l, i) { return drop[i] ? null : swap[i] ? Object.assign({}, l, { text: swap[i] }) : l; }).filter(Boolean);
      };
      var lim = function (p) { return Promise.race([p, sleep(150000).then(function () { return { _timeout: true }; })]); };      // 止まらない（2分半）
      var t0 = Date.now(), ms = {};
      var dh = await lim(S.json('', { images: [top, tri], mutate: hole, keepClean: true })), rh = dh._re || {}; ms.hole = Date.now() - t0; t0 = Date.now();
      var dx = await lim(S.json('', { images: [trx], keepClean: true })), rx = dx._re || {}; ms.trx = Date.now() - t0;
      return { hole: { s1: pick(dh.s1), s5: pick(dh.s5), s10: pick(dh.s10), n: dh.n, re: rh.fix || null, info: info, clean: rh.cleanLines || null, img: rh.cleanImg ? rh.cleanImg.length : 0, timeout: !!dh._timeout },
        trx: { s1: pick(dx.s1), s5: pick(dx.s5), s10: pick(dx.s10), re: rx.fix || null, clean: rx.cleanLines || null, timeout: !!dx._timeout }, ms: ms };
    });
    // 第4.256版（08:43「レース判定が問題なく動くために必要なことを(単勝5連勝も含めて)入れて！」）：判定に いる 項目の 読み直し（bandFix）
    //   見出しの 画像から R・距離・頭数・馬場の 字を わざと 消して、画像を 上・中・下に 分けて 1.5倍で 本物の Vision で 読み直すと もどるか
    await step(R, 'ocrband', async function () {
      var res = await fetch('__selftest/n_spat_top.jpg', { cache: 'no-store' }); if (!res.ok) return { skipped: 'n_spat_top' };
      var top = new File([await res.blob()], 'n_spat_top.jpg', { type: 'image/jpeg' }), S = await window.claude.use('sample'), cut = [];
      var noHead = function (all) {
        all[0] = all[0].filter(function (l) {
          var t = String(l.text), x = /ダ\s*[ーｰ一\-~]?\s*[トド卜]|\d+\s*頭|発\s*走|天\s*[候侯]|馬\s*場/.test(t) || (/^\s*1\s*2\s*R\s*$/i.test(t) && l.y > 0.18);
          if (x) cut.push(t); return !x;
        });
      };
      var t0 = Date.now(), d = await Promise.race([S.json('', { images: [top], mutate: noHead }), sleep(150000).then(function () { return { _timeout: true }; })]), re = d._re || {};
      return { r: d.r, dist: d.dist, n: d.n, baba: d.baba, surface: d.surface, venue: d.venue, cut: cut, re: re.fix || null, timeout: !!d._timeout, ms: Date.now() - t0 };
    });
    // 第4.269版（まさちゃん 12/06 14:52「このレース10Rじゃなくて、1Rになってしまう原因明確にして改善して！」：中央の 出馬表・オッズの 画面）：
    //   架空の 画面（testdata/ocr/make_mock.py の o_win：1R〜12R の 切りかえ〈10R が 暗い 札〉と 見出し「（斜めの ロゴ）① 10R テンゲルステークス」／
    //   o_odds：上に 7R〜12R の 切りかえ・見出し「5回東京8日 10R 14:38現在オッズ」／o_odds_x：見出しに R が ない）を 本物の Vision で 読む → どれも 10R。
    //   o_win_noR：読めた 見出しから R の 字を わざと 消す（opt.mutate）→ 上・中・下の 読み直しの 字（rb）か 切りかえの 暗い 札（tab）で 10R。
    //   raw＝見出しと 切りかえの 所で 本物の Vision が 読んだ 字（丸数字・「10R」の「0」を どう 読むか 見る）
    await step(R, 'ocrwin', async function () {
      var S = await window.claude.use('sample'), out = {}, at = function (l) { return [l.text, Math.round(l.x * 1000) / 1000, Math.round(l.y * 1000) / 1000, Math.round(l.w * 1000) / 1000, Math.round(l.h * 1000) / 1000]; };
      var file = async function (nm) { var res = await fetch('__selftest/' + nm + '.jpg', { cache: 'no-store' }); return res.ok ? new File([await res.blob()], nm + '.jpg', { type: 'image/jpeg' }) : null; };
      var b64 = function (f) { return new Promise(function (ok, ng) { var fr = new FileReader(); fr.onload = function () { ok(String(fr.result).split(',')[1]); }; fr.onerror = ng; fr.readAsDataURL(f); }); };
      var cutR = [];
      var noR = function (all) {
        all[0] = all[0].map(function (l) {
          var t = String(l.text);
          if (l.y > 0.47 && l.y < 0.6 && /[0-9IlO|]{1,2}\s*R(?![A-Za-z])/.test(t)) { cutR.push(t); var u = Object.assign({}, l); u.text = t.replace(/[0-9IlO|]{1,2}\s*R(?![A-Za-z])/g, ' '); return u; }
          return l;
        });
      };
      var jobs = [['o_win', null], ['o_odds', null], ['o_odds_x', null], ['o_win_noR', noR]];
      for (var i = 0; i < jobs.length; i++) {
        var nm = jobs[i][0], f = await file(nm.replace(/_noR$/, ''));
        if (!f) { out[nm] = { skipped: true }; continue; }
        var t0 = Date.now(), opt = { images: [f] }; if (jobs[i][1]) opt.mutate = jobs[i][1];
        var d = await Promise.race([S.json('', opt), sleep(120000).then(function () { return { _timeout: true }; })]), re = d._re || {};
        out[nm] = { r: d.r, rname: d.rname || null, venue: d.venue, date: d.date, dist: d.dist, start: d.start, horses: (d.horses || []).length, fix: re.fix || null, timeout: !!d._timeout, ms: Date.now() - t0 };
        if (!jobs[i][1]) {
          var raw = await TengelNative.readText(await b64(f));
          out[nm].raw = (raw && raw.lines || []).filter(function (l) { return /[0-9IlO|]\s*R|R\s*[0-9]|[①-⑤]|[A-Za-z]{3}|ステークス|オッズ/.test(String(l.text)) && l.y < 0.62; }).map(at).slice(0, 24);
        }
      }
      out.cut = cutR;
      return out;
    });
    // 第4.275版（まさちゃん 12/07 21:06「このレースで何故か名古屋の12Rになった。原因を見つけて改善して！」：南関東の 公式アプリの 人気順の 画面）：
    //   架空の 画面（testdata/ocr/make_mock.py の p_spat_cv：開催場の 札「船橋」の 右の 下向きの 印が 字で なく 線の 絵）を 本物の Vision で 読む → 開催場 船橋・12R・1800m・14頭・稍重。
    //   raw＝上の 所（開催場の 札と 切りかえの 並び）で 本物の Vision が 読んだ 字（下向きの 印を どう 読むか 見る）
    await step(R, 'ocrcv', async function () {
      var S = await window.claude.use('sample'), at = function (l) { return [l.text, Math.round(l.x * 1000) / 1000, Math.round(l.y * 1000) / 1000, Math.round(l.w * 1000) / 1000, Math.round(l.h * 1000) / 1000]; };
      var res = await fetch('__selftest/p_spat_cv.jpg', { cache: 'no-store' }); if (!res.ok) return { skipped: 'p_spat_cv (' + res.status + ')' };
      var f = new File([await res.blob()], 'p_spat_cv.jpg', { type: 'image/jpeg' });
      var b64 = await new Promise(function (ok, ng) { var fr = new FileReader(); fr.onload = function () { ok(String(fr.result).split(',')[1]); }; fr.onerror = ng; fr.readAsDataURL(f); });
      var t0 = Date.now(), d = await Promise.race([S.json('', { images: [f] }), sleep(120000).then(function () { return { _timeout: true }; })]), ms = Date.now() - t0;
      var raw = await TengelNative.readText(b64);
      return { venue: d.venue, r: d.r, date: d.date, dist: d.dist, n: d.n, baba: d.baba, start: d.start, rname: d.rname || null, timeout: !!d._timeout, ms: ms,
               raw: (raw && raw.lines || []).filter(function (l) { return l.y < 0.2; }).map(at).slice(0, 20) };
    });
    // 第4.277版（まさちゃん 12/08 18:20「レース読み込みで900m代の場合、mを読み込めないことがある 原因を明確にして改善して！」）：
    //   距離の 数が 4けた だけ だった（3けたの 800〜999m は 読めなかった）→ 架空の 画面（testdata/ocr/make_mock.py の q_spat_900：ダート900m）を 本物の Vision で 読む →
    //   開催場 川崎・2R・900m・ダ・12頭・良。raw＝見出しの あたり（上から 0.1〜0.3）で 本物の Vision が 読んだ 字（「900m」を どう 読むか 見る）
    await step(R, 'ocr900', async function () {
      var S = await window.claude.use('sample'), at = function (l) { return [l.text, Math.round(l.x * 1000) / 1000, Math.round(l.y * 1000) / 1000]; };
      var res = await fetch('__selftest/q_spat_900.jpg', { cache: 'no-store' }); if (!res.ok) return { skipped: 'q_spat_900 (' + res.status + ')' };
      var f = new File([await res.blob()], 'q_spat_900.jpg', { type: 'image/jpeg' });
      var b64 = await new Promise(function (ok, ng) { var fr = new FileReader(); fr.onload = function () { ok(String(fr.result).split(',')[1]); }; fr.onerror = ng; fr.readAsDataURL(f); });
      var t0 = Date.now(), d = await Promise.race([S.json('', { images: [f] }), sleep(120000).then(function () { return { _timeout: true }; })]), ms = Date.now() - t0;
      var raw = await TengelNative.readText(b64);
      return { venue: d.venue, r: d.r, date: d.date, dist: d.dist, surface: d.surface, n: d.n, baba: d.baba, start: d.start, timeout: !!d._timeout, ms: ms,
               raw: (raw && raw.lines || []).filter(function (l) { return l.y > 0.08 && l.y < 0.3 && /\d/.test(l.text); }).map(at).slice(0, 16) };
    });
    // 第4.316版（まさちゃん 12/19 20:14「一枚目〜三枚目、テンゲルで読み取れない … どんなパターンでも解決できるようにして！」・20:15「このパターンとか！」）：
    //   いろいろな アプリ・サイトの 形の 架空の 画面（testdata/ocr/make_mock_apps.py：3段の 行の アプリ・人気順の アプリ・ネットの 出馬表と 3連単・パソコン向けの 公式サイト）を
    //   アプリと 同じ 読み方（3枚 まとめて：読み直しも）で 本物の Vision に 読ませる → 開催場・R・距離・馬場・頭数・発走・単勝・3連単 1位／5位／10位（run.sh の APPSPY で 見る）
    //   raw＝画像ごとに 本物の Vision が 読んだ 字と 位置（手元の テスト〈test_ocr_apps.js〉の 見本に する）
    await step(R, 'ocrapps', async function () {
      var S = await window.claude.use('sample'), r3 = function (v) { return Math.round(v * 1000) / 1000; };
      var SETS = { op: ['v_op_top', 'v_op_tan', 'v_op_tri'], rk: ['v_rk_top', 'v_rk_tan', 'v_rk_tri'], nk: ['v_nk_card', 'v_nk_tan', 'v_nk_tri'], ng: ['v_nr_tan', 'v_nr_tri'] };
      var out = {}, raw = {};
      for (var k in SETS) {
        var files = [];
        for (var i = 0; i < SETS[k].length && files; i++) {
          var n = SETS[k][i], res = await fetch('__selftest/' + n + '.jpg', { cache: 'no-store' });
          if (!res.ok) { out[k] = { skipped: n + ' (' + res.status + ')' }; files = null; break; }
          var f = new File([await res.blob()], n + '.jpg', { type: 'image/jpeg' }); files.push(f);
          var b64 = await new Promise(function (ok, ng) { var fr = new FileReader(); fr.onload = function () { ok(String(fr.result).split(',')[1]); }; fr.onerror = ng; fr.readAsDataURL(f); });
          var rr = await TengelNative.readText(b64);
          raw[n] = (rr && rr.lines || []).map(function (l) { return [l.text, r3(l.x), r3(l.y), r3(l.w), r3(l.h)]; });
        }
        if (!files) continue;
        var t0 = Date.now(), d = await Promise.race([S.json('', { images: files, keepLines: true }), sleep(150000).then(function () { return { _timeout: true }; })]);
        var tri = function (o) { return o ? (o.combo || '?') + '/' + o.odds : null; };
        out[k] = { venue: d.venue || null, r: d.r == null ? null : d.r, dist: d.dist || null, baba: d.baba || null, n: d.n == null ? null : d.n, start: d.start || null, closed: d.closed || null,
                   tan: (d.horses || []).map(function (h) { return h.no + ':' + h.tan; }).join(' '), s1: tri(d.s1), s5: tri(d.s5), s10: tri(d.s10), ms: Date.now() - t0, timeout: !!d._timeout,
                   fix: d._re ? { gaps: d._re.gaps, hits: d._re.hits, miss: d._re.miss, fix: d._re.fix || null } : null, gap: !!d._tanGap, byName: d._byName || null , all: d._all || null };      // 第4.316版（2回目）：読み直しの 記録
      }
      return { sets: out, raw: raw };
    });
    // 第4.317版（まさちゃん 12/20「今までにないパターンで来ても読み取れるようにして！」）：今までに ない 形の 架空の 見本（testdata/ocr/make_mock_new.py）を 本物の Vision で 読む
    //   暗い 画面・英語の 見出し／16頭の 単勝が 2まい／3連単が 2まい／横向きの iPad（左右に 2つの 表）／カード と 着順の 列。読めて ほしい 値は ci/ocr/u_expect.json（run.sh で くらべる）
    await step(R, 'ocrnew', async function () {
      var S = await window.claude.use('sample'), r3 = function (v) { return Math.round(v * 1000) / 1000; };
      var SETS = { dark: ['u_dark_tan'], split: ['u_split_a', 'u_split_b', 'u_tri_b'], tri2: ['u_tri2a', 'u_tri2b'], ipad: ['u_ipad'], card: ['u_card', 'u_tri_cols'] };
      var out = {}, raw = {};
      for (var k in SETS) {
        var files = [];
        for (var i = 0; i < SETS[k].length && files; i++) {
          var n = SETS[k][i], res = await fetch('__selftest/' + n + '.jpg', { cache: 'no-store' });
          if (!res.ok) { out[k] = { skipped: n + ' (' + res.status + ')' }; files = null; break; }
          var f = new File([await res.blob()], n + '.jpg', { type: 'image/jpeg' }); files.push(f);
          var b64 = await new Promise(function (ok, ng) { var fr = new FileReader(); fr.onload = function () { ok(String(fr.result).split(',')[1]); }; fr.onerror = ng; fr.readAsDataURL(f); });
          var rr = await TengelNative.readText(b64);
          raw[n] = (rr && rr.lines || []).map(function (l) { return [l.text, r3(l.x), r3(l.y), r3(l.w), r3(l.h)]; });
        }
        if (!files) continue;
        var t0 = Date.now(), d = await Promise.race([S.json('', { images: files, keepLines: true }), sleep(150000).then(function () { return { _timeout: true }; })]);
        var tri = function (o) { return o ? (o.combo || '?') + '/' + o.odds : null; };
        out[k] = { venue: d.venue || null, r: d.r == null ? null : d.r, dist: d.dist || null, baba: d.baba || null, n: d.n == null ? null : d.n, start: d.start || null, closed: d.closed || null,
                   tan: (d.horses || []).map(function (h) { return h.no + ':' + h.tan; }).join(' '), s1: tri(d.s1), s5: tri(d.s5), s10: tri(d.s10), ms: Date.now() - t0, timeout: !!d._timeout,
                   fix: d._re ? { gaps: d._re.gaps, hits: d._re.hits, miss: d._re.miss, fix: d._re.fix || null } : null, gap: !!d._tanGap, warn: d._warn || null,
                   joined: d._joined || null, triJoined: d._triJoined || null, pane: (d._docs || []).some(function (x) { return x.pane; }) , all: d._all || null };
      }
      return { sets: out, raw: raw };
    });
    // 第4.317版（まさちゃん 12/20 09:26「色々なサイトやアプリの画面から実際に読み取れないレースが無いかチェックできない？」）：いろいろな サイト・アプリの
    //   形を 組み合わせた 架空の 画面（testdata/ocr/fuzz_layouts.py で 作った 16通り）を 本物の Vision で 読む。読めて ほしい 値は ci/ocr/fz_expect.json（run.sh で 比べる）
    await step(R, 'ocrfuzz', async function () {
      var S = await window.claude.use('sample'), r3 = function (v) { return Math.round(v * 1000) / 1000; }, T0 = Date.now();
      var FZ = {"5000":["fz_5000_a","fz_5000_b","fz_5000_t"],"5198":["fz_5198_a"],"5213":["fz_5213_a","fz_5213_t"],"5464":["fz_5464_a","fz_5464_t"],"5001":["fz_5001_a","fz_5001_t"],"5029":["fz_5029_a","fz_5029_t"],"5383":["fz_5383_a","fz_5383_t"],"5020":["fz_5020_a","fz_5020_t"],"5024":["fz_5024_a","fz_5024_t"],"5027":["fz_5027_a","fz_5027_t"],"5048":["fz_5048_a","fz_5048_t"],"5002":["fz_5002_a","fz_5002_t"],"5003":["fz_5003_a","fz_5003_t"],"5007":["fz_5007_a","fz_5007_t"],"5009":["fz_5009_a","fz_5009_t"],"5010":["fz_5010_a","fz_5010_t"]};
      var out = {}, raw = {};
      for (var k in FZ) {
        if (Date.now() - T0 > 600000) { out[k] = { skipped: 'time' }; continue; }      // 10分 まで
        var files = [];
        for (var i = 0; i < FZ[k].length && files; i++) {
          var n = FZ[k][i], res = await fetch('__selftest/' + n + '.jpg', { cache: 'no-store' });
          if (!res.ok) { out[k] = { skipped: n + ' (' + res.status + ')' }; files = null; break; }
          var f = new File([await res.blob()], n + '.jpg', { type: 'image/jpeg' }); files.push(f);
          var b64 = await new Promise(function (ok, ng) { var fr = new FileReader(); fr.onload = function () { ok(String(fr.result).split(',')[1]); }; fr.onerror = ng; fr.readAsDataURL(f); });
          var rr = await TengelNative.readText(b64);
          raw[n] = (rr && rr.lines || []).map(function (l) { return [l.text, r3(l.x), r3(l.y), r3(l.w), r3(l.h)]; });
        }
        if (!files) continue;
        var t0 = Date.now(), d = await Promise.race([S.json('', { images: files, keepLines: true }), sleep(150000).then(function () { return { _timeout: true }; })]);
        var tri = function (o) { return o ? (o.combo || '?') + '/' + o.odds : null; };
        out[k] = { venue: d.venue || null, r: d.r == null ? null : d.r, dist: d.dist || null, baba: d.baba || null, n: d.n == null ? null : d.n, start: d.start || null, closed: d.closed || null,
                   tan: (d.horses || []).map(function (h) { return h.no + ':' + h.tan; }).join(' '), s1: tri(d.s1), s5: tri(d.s5), s10: tri(d.s10), ms: Date.now() - t0, timeout: !!d._timeout,
                   fix: d._re ? { gaps: d._re.gaps, hits: d._re.hits, miss: d._re.miss, fix: d._re.fix || null } : null, gap: !!d._tanGap, warn: d._warn || null,
                   joined: d._joined || null, triJoined: d._triJoined || null, pane: (d._docs || []).some(function (x) { return x.pane; }), all: d._all || null };      // 第4.317版：all＝読み直した あとの 字（ローカルで 同じ 読みを ためす）
      }
      return { sets: out, raw: raw };
    });
    // 第4.172版（まさちゃん 11/14 22:05「やっぱりテンゲルBGMも消して！無しでいいや！」）：テンゲルBGM は なくした → しかけ（window.TengelBgm）と 設定の 札が 入って いない ことを 見る。
    //   ルーレットの 爆発の 動画（H.264 High：第4.171版）を この WebKit が 読める 形かも 見る
    // 第4.299版：カットインの 炎（WebGL：画面の ふち・第4.300版から 帯も）が 本物の WebKit で 描ける（CI は 絵なし ＝ カットインは 出ない → しかけ だけ・雷は 第4.301版で なし）
    await step(R, 'cutinFx', async function () { var C = window.TengelCutin; return C && C._fx ? C._fx() : { has: false }; });
    // 第4.327版（まさちゃん 2026/12/30 21:43・23:13）：判定の演出（yomi.js）が 本物の WebKit で 動くか。まさちゃんの 動画は 公開の ブランチに 入れない ので、
    //   にせものの 素材（kisekae/yomi_dummy.py：白い 四角が 上から 下へ 動く だけ）で 流れを 見る：先に 読む（画面には 出ない）→ 判定が 分かった 瞬間に 出る → 動画（操作なしで 動きだす・コマが 進む）→ land 1回 → 消える
    await step(R, 'yomi', async function () {
      var Y = window.TengelYomi; if (!Y) { await mark('yomi-film'); return { has: false, row: !!document.querySelector('#setFx [data-fx=yomi]'), busy: !!document.querySelector('#ymOv') }; }      // 素材なしの 作り方：出ない（写真の 合図だけ 出す）
      var o = { has: true, theme: Y.theme(), on: Y.on(), ph: [], land: 0, rvfc: 'requestVideoFrameCallback' in HTMLVideoElement.prototype }, t0 = 0, last = '', tf = 0;
      var q = function () { return Y.state() || {}; }, STALL = Y.T.STALL;
      Y.press(); await sleep(400); Y.prep(); await sleep(500); o.quiet = !document.querySelector('#ymOv') && !Y.busy(); o.cov = Y.covered();
      var iv = setInterval(function () { var s = Y.state(), k = s ? s.phase + (s.k || '') : ''; if (k !== last) { last = k; o.ph.push([k, Math.round(performance.now() - t0)]); if (s && s.phase === 'film') tf = performance.now(); } }, 8);
      try {
        Y.T.STALL = 1e9; t0 = performance.now();
        var p = Y.play('C1', { t: '02', land: function () { o.land++; } }), t1 = Date.now(), v, ov;
        while (Date.now() - t1 < 9000 && q().phase !== 'film' && q().phase !== 'still') await sleep(10);
        ov = document.querySelector('#ymOv'); if (!ov) { o.done = await Promise.race([p, sleep(500).then(function () { return 'timeout'; })]); await mark('yomi-film'); return o; }
        o.phase = q().phase; o.src = q().src; v = ov.querySelector('video');
        t1 = Date.now(); while (v && Date.now() - t1 < 8000 && v.currentTime < 1.6) await sleep(10);
        var r = ov.querySelector('.yst').getBoundingClientRect(), g = getComputedStyle(ov.querySelector('.yb.t'));
        o.at = v ? +v.currentTime.toFixed(2) : null; o.took = Math.round(performance.now() - tf); o.run = ov.classList.contains('run'); o.snd = q().snd; o.popa = +getComputedStyle(ov.querySelector('.yp')).opacity; o.vw = v && v.videoWidth;
        o.box = [r.left, r.top, r.width, r.height, innerWidth, innerHeight].map(Math.round); o.sb = ov.dataset.sb; o.mask = String(g.webkitMaskImage || g.maskImage).slice(0, 15); o.op = +getComputedStyle(ov).opacity; o.hit = document.elementFromPoint(innerWidth / 2, innerHeight / 2) === ov;
        if (v && o.phase === 'film') { v.pause(); await mark('yomi-film'); try { await v.play(); } catch (e) { o.perr = String(e); } } else await mark('yomi-film');
        o.done = await Promise.race([p, sleep(9000).then(function () { return 'timeout'; })]);
      } finally { clearInterval(iv); Y.T.STALL = STALL; }
      await sleep(100); o.left = !!document.querySelector('#ymOv'); o.srcAfter = (document.querySelector('#ymVh video') || { getAttribute: function () { return 'なし'; } }).getAttribute('src');
      return o;
    });
    // 第4.327版（まさちゃん 2026/12/31 01:00「演出が終わったら、買い目を予約する画面を出して欲しい！ 買い目を予約する画像だけだすような画面にして欲しい！」）：
    //   「買い目を予約」だけの 画面（#bkOv）が 画面 いっぱいに 出る（上の 帯・下の タブ・丸い ボタンは 見えない）・ゾーンごとの 大きい ボタン・買い目の カード（#recCard）が 中に 入る → 閉じると もとの 所へ もどる
    await step(R, 'bk', async function () {
      var K = window.__bk; if (!K) { await mark('bk'); return { has: false }; }
      tab('judge'); await sleep(500);
      var card = document.querySelector('#recCard'), par = card.parentNode, pre = card.previousElementSibling, o = { has: true }; o.open = K.open(); await sleep(600);
      var ov = document.querySelector('#bkOv'); if (!ov) { o.judge = (document.querySelector('#result') || { innerText: '' }).innerText.slice(0, 120); await mark('bk'); return o; }
      // 第4.334版：まだ 券種を 選んで いない レースなら まず「どの券種で買う？」（買い目の カードは まだ 出ない）→ 馬単
      var ab = ov.querySelector('.tyask [data-bty="馬単"]'); o.pick = !!ab; if (ab) { o.cardHid = getComputedStyle(card).display === 'none' && ov.classList.contains('pick'); ab.click(); await sleep(300); ov.querySelector('[data-tygo]').click(); await sleep(500); }
      var hit = function (y) { var e = document.elementFromPoint(innerWidth / 2, y); return !!(e && ov.contains(e)); }, b = ov.querySelector('.bkgo'), r = b ? b.getBoundingClientRect() : { width: 0, height: 0 };
      o.cover = [hit(4), hit(innerHeight / 2), hit(innerHeight - 4)]; o.head = ov.querySelector('.msh h2').textContent.trim(); o.race = (ov.querySelector('.vkubun') || { textContent: '' }).textContent.replace(/\s+/g, ' ').trim();
      o.zones = ov.querySelectorAll('.zone').length; o.btn = ov.querySelectorAll('.bkgo').length; o.on = ov.querySelectorAll('.bkgo.on').length; o.card = ov.contains(card); o.size = [Math.round(r.width), Math.round(r.height)]; o.fit = ov.querySelector('.msb').scrollWidth <= innerWidth;
      await mark('bk');
      ov.querySelector('[data-bk=close]').click(); await sleep(500); card = document.querySelector('#recCard');
      o.closed = !document.querySelector('#bkOv') && card.parentNode === par && card.previousElementSibling === pre && !document.documentElement.classList.contains('bkon') && !document.documentElement.classList.contains('mson');
      o.gap = Math.round(document.querySelector('#result').getBoundingClientRect().top - document.querySelector('header.top').getBoundingClientRect().bottom); window.scrollTo(0, 0);
      return o;
    });
    await step(R, 'bgm', async function () {
      var v = document.createElement('video');
      return { has: !!window.TengelBgm, card: !!document.getElementById('setBgm'), h264: v.canPlayType('video/mp4; codecs="avc1.640032"') };
    });
    await step(R, 'wallet2', wallet);
    // App内課金：商品（シミュレーターでは App Store Connect の設定がないので、読めないことが多い。読めなくてもアプリは動く）
    await step(R, 'iap', async function () { return await TengelNative.iap('products'); });
    await step(R, 'layout', async function () { var L = await TengelNative.layout(); L.cssTop = getComputedStyle(document.documentElement).getPropertyValue('--top-inset'); L.cssBottom = getComputedStyle(document.documentElement).getPropertyValue('--bottom-inset'); L.padTop = getComputedStyle(document.documentElement).paddingTop; L.padBottom = getComputedStyle(document.documentElement).paddingBottom; return L; });
    // 第4.59版：上の帯の 所有ポイント（第4.139版：合計だけ「ポイント ○P」）・説明書は 札の 右（画面の 右はし）・iPad で 画面いっぱいなら 上に 24px（互換モードでは つかない）
    await step(R, 'topbar', function () {
      var p = document.querySelector('#ptsPill'), m = document.querySelector('#manBtn'), d = document.querySelector('#dbpill'), h = document.querySelector('header.top');
      var r = function (x) { return x ? x.getBoundingClientRect() : null; };
      return { pill: p ? p.innerText.replace(/\s+/g, ' ') : null, manual: m ? { right: r(m).right, top: r(m).top } : null, badge: d ? { left: r(d).left, right: r(d).right, top: r(d).top } : null,
               headerTop: h ? r(h).top : null, topInset: document.documentElement.style.getPropertyValue('--top-inset'), topInset2: document.documentElement.style.getPropertyValue('--top-inset2'), w: innerWidth, test: !!window.__TEST, testTag: !!document.querySelector('#testTag') };
    });
    // App Storeの版（アプリがAppleに聞く）・データの更新（GitHub Pages を tengel:// から読めるか＝CORS）・マザーデータに入ったか
    await step(R, 'store', async function () { return await TengelNative.storeInfo(); });
    await step(R, 'data', async function () {
      try { var d = await TengelLocal.data.check(); return { ok: true, ver: d.ver, n: d.n, newer: d.newer, cur: d.cur }; }
      catch (e) { return { ok: false, msg: String(e && e.message || e), url: TengelLocal.data.url() }; }
    });
    // 第4.155版：データの更新の ファイルを 開く 所（iOS に 入って いる 暗号＝CryptoKit の AES-GCM：DataSeal.swift）。ダミーの 鍵（0 が 32こ）で 封じた 見本（source/dataseal.py vector）を
    //   開けるか・1字 かえた 中身と ちがう 鍵は 開かないか（しるしが 合わない）。CI の ビルドは ダミーの 鍵なので、上の data（本物の 鍵で 封じた ファイル）は「形がちがう」に なるのが ふつう
    await step(R, 'unseal', async function () {
      var K = '00000000000000000000000000000000', IV = '77067561629ce0897e35a781', DATA = '0b4cdec4cf31574ac073ab3a1e6ae497d47d74702c772695bc216c04ac787a423066253967745906179406d8cf529616970718b144a33b162427f5c49ecbc6207351d8b8ff850201aa9e';
      var want = "{\"app\":\"tengel\",\"kind\":\"selftest\",\"msg\":\"テンゲル ok\"}";
      var open = function (k, iv, d) { return TengelNative.call('unseal', { key: k, iv: iv, data: d }).then(function (t) { return { ok: true, text: String(t) }; }, function (e) { return { ok: false, msg: String(e && e.message || e) }; }); };
      var good = await open(K, IV, DATA), bad = await open(K, IV, DATA.slice(0, -1) + (DATA.slice(-1) === '0' ? '1' : '0')), key2 = await open('00000000000000000000000000000001', IV, DATA), junk = await open(K, IV, 'zz');
      return { ok: good.ok && good.text === want && !bad.ok && !key2.ok && !junk.ok, good: good, bad: bad, key2: key2, junk: junk };
    });
    // 第4.123版：テンゲルデータ（1つ目）には 足せない・マザーデータ①〜③（2〜4つ目）と 名前
    await step(R, 'mother', function () { var L = TengelLocal.slots, r = L.rows(1).filter(function (x) { return x.src; }); return { n: L.rows(1).length, N: L.N, names: L.names(), fixed1: L.fixed(1), input: r.map(function (x) { return x.id + ' ' + x.p1 + '-' + x.p2 + '-' + x.p3; }), slots: L.info().map(function (s) { return s.n + ':' + s.count + (s.fixed ? ':fixed' : ''); }) }; });
    // 第4.335版：まとめてデータを作成（表：1ページ 10レース・100ページまで）に Excel から 入れる。雛形（bulk_template.xlsx）が アプリに 入って いて 読めるか・小さい Excel（日付は 2行目が 空）が 2レースに なるか・
    //   古い iOS 用の 自分で ほどく 所でも 同じか（雛形の 中身を 両方で ほどいて くらべる）
    await step(R, 'template', excelStep);
    await step(R, 'fonts', async function () {
      await Promise.race([document.fonts.ready, sleep(8000)]);
      var fams = {}; document.fonts.forEach(function (f) { if (f.status === 'loaded') fams[f.family] = 1; });
      return { status: document.fonts.status, loaded: Object.keys(fams) };
    });
    await step(R, 'video', function () {
      return new Promise(function (res) {
        var v = document.createElement('video'); v.muted = true; v.preload = 'metadata';
        v.src = new URL(window.__CM.src, 'https://tmmd6z5fh8-creator.github.io/TENGEL/').href;
        var t = setTimeout(function () { res({ timeout: true, rs: v.readyState, err: v.error && v.error.code, src: v.src }); }, 20000);
        v.onloadedmetadata = function () { clearTimeout(t); res({ ok: true, dur: v.duration, w: v.videoWidth, h: v.videoHeight }); };
        v.onerror = function () { clearTimeout(t); res({ error: v.error && v.error.code, src: v.src }); };
        v.load();
      });
    });
    // 設定タブ
    tab('set'); await sleep(900);
    var up = document.querySelector('#setUpdate'); if (up) up.scrollIntoView({ block: 'start' }); await sleep(600);
    var nc = document.querySelector('#nuCheck'); if (nc) nc.click();
    var sc = document.querySelector('#sdCheck'); if (sc) sc.click();
    await sleep(4000);
    var ptc = document.querySelector('#setPoints'); if (ptc) { ptc.scrollIntoView({ block: 'start' }); await sleep(500); await mark('points'); }
    // 第4.212版：値段（財布の 表）・おもちゃ・古い 台帳の リセットの カード
    try {
      var Wv = window.TengelWallet, oc = document.querySelector('#setOld'), bkc = document.querySelector('#setBackup');
      R.v212 = { cost: Wv ? Wv.COST : null, toys: Wv && Wv.toy ? Wv.toy.list() : null, toyItems: document.querySelectorAll('#setCustom .ptitem[data-key^="toy:"]').length, old: oc ? oc.innerText.slice(0, 400) : null, oldAfterBackup: !!(oc && bkc && bkc.nextElementSibling === oc),
        oldApi: typeof window.TengelOld, oldState: window.TengelOld ? window.TengelOld.state() : null, hist: Wv && Wv.old ? Wv.old.rows() : null, delBets: typeof (window.TengelLocal || {}).delBets };
    } catch (e) { R.v212 = { error: String(e) }; }
    // 第4.220版（まさちゃん 11/25「解放しようとすると、文字がおかしく表示される！改善して！」・iPad の 写真）：Pカスタムで「解放する」を 押した ときの 確認は
    //   名前・説明の 下に 1列（前は 右の ボタンが 広がって 名前・説明の はばが 0 に なり、1文字ずつ 縦に ならんで いた）。いちばん 長い マザーデータ②（23,000P）で 見て、
    //   「やめる」で 閉じる（解放は しない・ポイントも へらない）。写真 unlock-conf
    var mk20 = false;      // 第4.221版：写真の 合図は かならず 出す（CI は P1 の 順に 待つ：出ないと そこで 止まる）
    try {
      var ulk = 'slot:3', ub = document.querySelector('#setCustom [data-pt=unlock1][data-key="' + ulk + '"]'), ut0 = window.TengelWallet ? window.TengelWallet.total() : null;
      if (ub) {
        ub.click(); await sleep(300);
        var ui = document.querySelector('#setCustom .ptitem[data-key="' + ulk + '"]');
        if (ui) { ui.scrollIntoView({ block: 'center' }); await sleep(400); }
        var urr = function (e) { if (!e) return null; var q = e.getBoundingClientRect(); return [Math.round(q.left), Math.round(q.top), Math.round(q.width), Math.round(q.height)]; };
        var upn = ui && ui.querySelector('.pn'), upd = ui && ui.querySelector('.pd'), ugo = ui && ui.querySelector('[data-pt=unlock2]'), uno = ui && ui.querySelector('[data-pt=unlock0]'), unw = ugo && ugo.querySelector('.ptnow'), ucs = ui ? getComputedStyle(ui) : null;
        R.v220 = { cls: ui ? ui.className : null, item: urr(ui), inner: ui ? Math.round(ui.clientWidth - parseFloat(ucs.paddingLeft) - parseFloat(ucs.paddingRight)) : null, list: ui ? urr(ui.parentNode) : null,
          pn: urr(upn), pd: urr(upd), go: urr(ugo), no: urr(uno), now: urr(unw), lh: upn ? parseFloat(getComputedStyle(upn).lineHeight) : null, nlh: unw ? parseFloat(getComputedStyle(unw).lineHeight) : null, text: ugo ? ugo.innerText : null };
        await mark('unlock-conf'); mk20 = true;
        if (uno) { uno.click(); await sleep(300); }
        R.v220.closed = !document.querySelector('#setCustom [data-pt=unlock2]') && !document.querySelector('#setCustom .ptitem.cf');
        R.v220.same = (window.TengelWallet ? window.TengelWallet.total() : null) === ut0;
        if (ptc) { ptc.scrollIntoView({ block: 'start' }); await sleep(300); }
      } else R.v220 = { none: true };
    } catch (e) { R.v220 = { error: String(e) }; }
    if (!mk20) await mark('unlock-conf');
    // 第4.221版（まさちゃん 2026/11/25 12:07・12:11・12:13）：右下の 丸い ボタンの 数と 🔔・作戦会議の 行き先の 札・データの 札・壁紙の 組 を 本物の WebKit で。
    //   トレーニングセンターの 丸に お世話トークンの 数・推し馬の 丸に 🔔（作戦会議に レースを 1つ：4分 あとに 発走・5分前の お知らせ ＝ もう 来た）→ 写真 fab-marks →
    //   🔔 の 推し馬を 押す → 作戦会議が 上（予約した レース）から 開く・「🔔 まもなく発走」・行き先の 札 → 写真 plan-soon →「🐴 推し馬」→「📋 作戦会議」→ 閉じる → 🔔 は 消えた まま。
    //   データの 札は「テンゲルデータ」だけ・着せ替えの 組は 壁紙パック・ポイント壁紙カスタム・帯。作戦会議の 中身は もとに もどす（調査隊切符の 枚数は カードバトルの あと：cb.qtBadge）
    var fm221 = function (id) {
      var b = document.getElementById(id), i = b && b.querySelector('.fabi'), m = i && [].filter.call(i.querySelectorAll('.fabc, .fabb'), function (e) { return !e.hidden; })[0];
      if (!m) return { t: null, al: b ? b.getAttribute('aria-label') : null };
      var r = m.getBoundingClientRect(), f = i.getBoundingClientRect(), cs = getComputedStyle(m);
      return { t: m.textContent, cls: m.className, al: b.getAttribute('aria-label'), fs: Math.round(parseFloat(cs.fontSize) * 10) / 10, wh: [Math.round(r.width), Math.round(r.height)],
        corner: r.top < f.top + f.height * 0.3 && r.bottom > f.top && r.right > f.right - f.width * 0.3, inView: r.left >= 0 && r.right <= innerWidth + 0.5 && r.top >= 0 };
    };
    // 第4.222版（まさちゃん 2026/11/25 14:39「推し馬の通知のベルがトレーニングセンターの文字の下に隠れてるから前に出てくるようにして！」）：丸の 右上の 札（数・🔔）が
    //   ほかの ボタンの 名前の 札に 重なる ところで、札が 前か を 本物の WebKit で（test_fab_badge.py の FRONT と 同じ 測り方：札を いっとき 押せる ように して、重なる 四角の 中の
    //   7 × 4 点で elementsFromPoint・両方 ある 点で 札が 先なら 前・🔔 の ゆれは 止める）。text＝名前の 字の 四角の 上に 札の 形が ある か（見る だけ）
    var front222 = function () {
      var out = [], labs = [].slice.call(document.querySelectorAll('#fabCol .fabl'));
      var cut = function (a, c) { var r = [Math.max(a.left, c.left), Math.min(a.right, c.right), Math.max(a.top, c.top), Math.min(a.bottom, c.bottom)]; return r[1] - r[0] >= 0.3 && r[3] - r[2] >= 0.3 ? r : null; };
      var pts = function (r, f) {
        var n = 0, k = 0, i, j, v;
        for (i = 0; i < 7; i++) for (j = 0; j < 4; j++) { v = f(document.elementsFromPoint(r[0] + (r[1] - r[0]) * (i + 0.5) / 7, r[2] + (r[3] - r[2]) * (j + 0.5) / 4)); if (v != null) { n++; if (v) k++; } }
        return [n, k];
      };
      [].filter.call(document.querySelectorAll('#fabCol .fabc, #fabCol .fabb'), function (e) { return !e.hidden && e.getClientRects().length; }).forEach(function (m) {
        var own = m.closest('button'), pe = m.style.pointerEvents, an = m.style.animation; m.style.pointerEvents = 'auto'; m.style.animation = 'none';
        var a = m.getBoundingClientRect(), row = { b: own.id, t: m.textContent, over: [] };
        labs.forEach(function (l) {
          if (l.closest('button') === own) return;
          var r = cut(a, l.getBoundingClientRect()); if (!r) return;
          var nk = pts(r, function (st) { var im = st.findIndex(function (e) { return m.contains(e); }), il = st.findIndex(function (e) { return l.contains(e); }); return im >= 0 && il >= 0 ? im < il : null; });
          if (!nk[0]) return;
          var rg = document.createRange(); rg.selectNodeContents(l);
          var tx = [].some.call(rg.getClientRects(), function (q) { var t = q.width > 0 && cut(a, q); return !!t && pts(t, function (st) { return st.some(function (e) { return m.contains(e); }) || null; })[0] > 0; });
          row.over.push({ l: l.closest('button').id, h: Math.round((r[3] - r[2]) * 10) / 10, n: nk[0], front: nk[1] === nk[0], text: tx });
        });
        m.style.pointerEvents = pe; m.style.animation = an; out.push(row);
      });
      return out;
    };
    var mk21 = {};
    try {
      var V21 = R.v221 = { pill: (document.querySelector('#dbpill') || {}).textContent || null,
        ks: [].map.call(document.querySelectorAll('#setKisekae .ksg'), function (h) { return h.firstChild.textContent + '/' + ((h.querySelector('small') || {}).textContent || ''); }) };
      V21.tc = fm221('tcFab'); V21.cb = fm221('cbFab'); V21.oshi0 = fm221('oshiFab');
      var pd21 = function (n) { return String(n).padStart(2, '0'); }, s21 = new Date(Date.now() + 4 * 60000); s21.setSeconds(0, 0);
      var P21 = localStorage.getItem('tengel.plan'), S21 = localStorage.getItem('tengel.planseen');
      localStorage.setItem('tengel.plan', JSON.stringify({ v: 1, on: true, races: [{ id: 'pci', date: s21.getFullYear() + '-' + pd21(s21.getMonth() + 1) + '-' + pd21(s21.getDate()), time: pd21(s21.getHours()) + ':' + pd21(s21.getMinutes()), name: 'テスト特別', n: 12, dist: 1600, venue: '', r: '', memo: '', notify: [5] }] }));
      localStorage.setItem('tengel.planseen', String(Date.now() - 600000));
      document.dispatchEvent(new CustomEvent('tengel:plan')); await sleep(400);
      V21.oshi = fm221('oshiFab');
      try { V21.front = front222(); V21.z = [].map.call(document.querySelectorAll('#fabCol > button'), function (b) { return b.id + ':' + b.style.zIndex; }).sort().join(' '); } catch (e) { V21.front = { error: String(e) }; }
      await mark('fab-marks'); mk21.f = 1;
      var ob21 = document.querySelector('#oshiFab .fabi');
      if (ob21) {
        var pl21 = function () {
          var r = document.querySelector('#tcPlan'), pb = r && r.querySelector('.pb'), pj = r && r.querySelector('.pj'), sn = r && r.querySelector('.rc .sn'), q = pb ? pb.getBoundingClientRect() : null;
          if (!r || r.style.display === 'none') return { open: false };
          return { open: true, st: Math.round(pb.scrollTop), sn: sn ? !sn.hidden : null, pj: pj && !pj.hidden ? { see: pj.getBoundingClientRect().bottom <= q.top + 1 && pj.getBoundingClientRect().height > 20,
            on: [].map.call(pj.querySelectorAll('button'), function (x) { return x.getAttribute('aria-pressed'); }), t: [].map.call(pj.querySelectorAll('button'), function (x) { return x.innerText; }) } : null };
        };
        ob21.click(); await waitFor(function () { return window.TCPlan && window.TCPlan.isOpen(); }, 30000); await sleep(900);
        V21.plan = pl21(); V21.oshiAfter = fm221('oshiFab');
        await mark('plan-soon'); mk21.p = 1;
        var jo21 = document.querySelector('#tcPlan [data-p=jo]'); if (jo21) { jo21.click(); await sleep(600); } V21.planO = pl21();
        var jr21 = document.querySelector('#tcPlan [data-p=jr]'); if (jr21) { jr21.click(); await sleep(600); } V21.planR = pl21();
        var cl21 = document.querySelector('#tcPlan [data-p=close]'); if (cl21) { cl21.click(); await sleep(400); }
      }
      V21.oshiEnd = fm221('oshiFab');
      if (P21 == null) localStorage.removeItem('tengel.plan'); else localStorage.setItem('tengel.plan', P21);
      if (S21 == null) localStorage.removeItem('tengel.planseen'); else localStorage.setItem('tengel.planseen', S21);
      document.dispatchEvent(new CustomEvent('tengel:plan'));
    } catch (e) { R.v221 = Object.assign(R.v221 || {}, { error: String(e) }); }
    if (!mk21.f) await mark('fab-marks');
    if (!mk21.p) await mark('plan-soon');
    R.settings = { points: ptc ? ptc.innerText.slice(0, 600) : null, custom: (document.querySelector('#setCustom') || {}).innerText || null, mission: (document.querySelector('#setMission') || {}).innerText || null, update: up ? up.innerText : null, data: (document.querySelector('#setData') || {}).innerText || null };
    await mark('settings');
    var bk = document.querySelector('#setBackup'); if (bk) bk.scrollIntoView({ block: 'start' }); await sleep(600);
    R.settings.backup = bk ? bk.innerText : null;
    await mark('backup');
    // このアプリについて（ご利用にあたって・非公式と商標を開く）
    var ab = document.querySelector('#setAbout');
    if (ab) { var sm = ab.querySelector('#abNotice summary'); if (sm) sm.click(); ab.scrollIntoView({ block: 'start' }); }
    await sleep(600);
    R.about = ab ? { text: ab.innerText.slice(0, 1500), fonts: !!ab.querySelector('#abFonts'), tokusho: !!ab.querySelector('#abTokusho') } : null;
    await mark('about');
    // 第4.257版：サブスクの 所の 利用規約・プライバシーポリシー（本物の WebKit で：プライバシーポリシーの 窓が いちばん 上に 開いて 閉じる）。
    //   利用規約は 押さない（押すと Safari が 開いて アプリが うしろへ 行く）＝リンクの 先と target だけ 見る。印（mark）は ふやさない
    await step(R, 'legal', async function () {
      var W0 = window.TengelWallet; if (!W0 || !W0.openPoints) return { none: true };
      W0.openPoints(); await sleep(900);
      var ov = document.querySelector('#ptOv'), lg = ov && ov.querySelector('#ptSub .ptlegal'), a = lg && lg.querySelector('a[href]'), b = lg && lg.querySelector('[data-pt=privacy]');
      var out = { win: !!ov, legal: !!lg, href: a ? a.getAttribute('href') : null, target: a ? a.target : null, auto: lg ? /1か月ごとに自動で更新/.test(lg.textContent) : false, about: !!document.querySelector('#setAbout #abEula') };
      if (b) {
        b.click(); await sleep(700);
        var o = document.querySelector('#ptLegal');
        if (o) {
          var r = o.getBoundingClientRect(), at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          out.open = true; out.top = !!(at && o.contains(at)); out.txt = /基本の考え方/.test(o.textContent) && /外部に送る情報/.test(o.textContent);
          var c = o.querySelector('[data-lg=close]'); if (c) c.click(); await sleep(400);
          out.closed = !document.querySelector('#ptLegal') && !!document.querySelector('#ptOv');
        }
      }
      if (W0.closePoints) W0.closePoints(); await sleep(300);
      return out;
    });
    // CM の カードは App Store版の 設定には ない（2026/10/25）
    R.cm = { card: !!document.querySelector('#setCM'), modal: !!document.querySelector('#cmModal') };
    // 記録タブ
    tab('rec'); await sleep(900); window.scrollTo(0, 0); await sleep(300);
    await mark('rec');
    // 第4.331版：全体の 点検で 直した 所を 本物の WebKit で：結果を 入れる 画面（中止・画像・発走時刻の 欄）・回数カウンターの 絵・的中の 演出の 幕が 画面の はしまで・「2026年○月の記録を見る」
    await step(R, 'v331', async function () {
      var o = {}, MK = ['rsv-form', 'tc-count'], did = {}, mk = async function (n) { if (!did[n]) { did[n] = 1; await mark(n); } }, ID = '20261116-ci-331', wrap = null;
      try {
        // ① 結果を 入れる 画面（ためしの 予約を 1つ 入れて 開く・見終わったら 消す）
        await TengelLocal.putBets([{ id: ID, date: '2026-11-16', venue: 'ひがし', r: 9, types: ['馬単'], amt: {}, stake: null, payout: null, snap: { L: 'A' }, note: '', rsv: { state: 'reserved', at: '2026-11-16T00:00:00.000Z', start: '18:05', types: ['馬単'], bets: { '馬単': [[6, 2]] }, points: 1 }, createdAt: '2026-11-16T00:00:00.000Z', updatedAt: '2026-11-16T00:00:00.000Z' }]);
        tab('rec'); await sleep(500); var row = await waitFor(function () { return document.querySelector('#recList .lrow[data-id="' + ID + '"] .lmain'); }, 5000); o.row = !!row;
        if (row) {
          row.click(); await sleep(500); var f = document.querySelector('#recList .rsvf'), R1 = function (e) { return e.getBoundingClientRect(); }, bad = [];
          if (f) {
            [].forEach.call(f.querySelectorAll('[data-k=abandon] button,[data-act=rimg],[data-k=start],[data-k=cancel]'), function (e) { var r = R1(e), c = R1(e.closest('.f')); if (r.right > c.right + 1 || r.left < c.left - 1 || e.scrollWidth > e.clientWidth + 1) bad.push([e.dataset.k || e.dataset.act || e.innerText, Math.round(r.right - c.right), e.scrollWidth - e.clientWidth]); });
            var t = f.querySelector('[data-k=start]'), n = f.querySelector('[data-k=cancel]'), ct = getComputedStyle(t), cn = getComputedStyle(n); o.time = [ct.borderTopLeftRadius === cn.borderTopLeftRadius, ct.backgroundColor === cn.backgroundColor, Math.round(R1(t).height), Math.round(R1(n).height)];
            o.bad = bad; f.querySelector('[data-k=abandon]').scrollIntoView({ block: 'center' }); await sleep(300);
          }
        }
        await mk('rsv-form');
        // ② 的中の 演出：幕が 画面の はしまで（iPhone＝すきまなしの 大きさ・iPad＝幕を 広げる）
        window.TengelFx.show({ r: 9, n: 14, force: 'hit', rows: [{ t: '馬単', state: '的中', hits: [[6, 2]], n: 6 }], ranks: { 6: 1, 2: 2 } }); await sleep(700);
        var ov = document.querySelector('#fxOv'), d = ov && ov.querySelector('.dim'), r = d ? d.getBoundingClientRect() : null; o.fx = r ? [ov.classList.contains('wide'), [r.left, r.top, innerWidth - r.right, innerHeight - r.bottom].map(function (x) { return +x.toFixed(1); })] : null; window.TengelFx.close(); await sleep(300);
        // ③ 回数カウンター（canvas）：緑の 見出しと 金の わくが 描けて いるか・字が はみ出さないか
        var T = window.TCRun, run = T.clean({ m: [2, 1, 1, 0], given: 4, got: 1, tk: 6, bond: 12, train: 3 }, 230), cv = document.createElement('canvas'); cv.width = 1052; cv.height = 760; var g = cv.getContext('2d'); g.fillStyle = '#7fb3d9'; g.fillRect(0, 0, 1052, 760);
        var W2 = [], H = { g: g, sm: function (x) { return Math.max(0, Math.min(1, x)); }, clamp: function (x, a, b) { return Math.max(a, Math.min(b, x)); }, star: function () { }, panel: function (x, y, w, h) { g.fillStyle = '#fff8ec'; g.fillRect(x, y, w, h); },
          label: function (t, x, y, s, c, sc, sw, al) { g.save(); g.font = '700 ' + s + 'px "BIZ UDPGothic",sans-serif'; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, x, y); var w = g.measureText(t).width; W2.push([String(t), Math.round(x - w / 2), Math.round(x + w / 2)]); g.restore(); } };
        T.init({ run: function () { return run; }, next: function () { return T.next(run, 230); }, open: function () { return true; }, pending: function () { return false; }, name: function () { return 'ハルカゼ'; }, ov: function () { return document.body; }, box: function () { return document.body; }, se: function () { }, fade: function () { }, onUp: function () { } });
        await sleep(200); T.drawFit(1, H); var C = T._t.CN, px = function (x, y) { return Array.from(g.getImageData(Math.round(x), Math.round(y), 1, 1).data).slice(0, 3); };
        o.cnt = { rule: [T.RULE.step, T.RULE.marks], next: T.next(run, 230), head: px(C.x + 12, C.y + 12), body: px(C.x + 12, C.y + C.h - 14), words: W2.filter(function (w) { return /回/.test(w[0]); }).map(function (w) { return w[0]; }), over: W2.filter(function (w) { return w[1] < C.x - 1 || w[2] > C.x + C.w + 1; }) };
        wrap = document.createElement('div'); wrap.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:99999;background:#2a1d12'; cv.style.cssText = 'width:100%;margin-top:90px;display:block'; wrap.appendChild(cv); document.body.appendChild(wrap); await sleep(200); await mk('tc-count');
      } catch (e) { o.err = String(e && e.message || e).slice(0, 200); }
      for (var i = 0; i < MK.length; i++) await mk(MK[i]);      // 印は かならず 出す（出ないと 写真の 番が ずれる）
      if (wrap) wrap.remove(); try { var db = await window.claude.use('db'); await db.collection('bets').doc(ID).delete(); } catch (e) { o.del = String(e && e.message || e).slice(0, 100); } await sleep(300); window.scrollTo(0, 0);
      return o;
    });
    // 第4.62版：テンキー（数字の 欄に 入って 0.65秒 キーボードが 出なければ 出る。スクリプトの focus() では キーボードは 出ないので、ここでは 出る はず）
    //   第4.251版：App Store版の 単勝5連勝は 予約した 記録の「結果を入れる」の 中に 1着の 欄（前の 版の #w5Win0〜 は ない）→ ためしの 予約を 1つ 入れて その 欄で 見る（w5Try・見終わったら w5Clean で 消す）。
    //   欄が 見つからなくても 印（numpad）は 出す（run 229：印が 出ず 1回目が とちゅうで 止まった）→ 見つからない ことは run.sh の numpad の 行で わかる
    await step(R, 'numpad', async function () {
      var wi = await w5Try(), f = wi.length ? document.getElementById(wi[0]) : null;
      if (!f || !window.TengelNumpad) { await mark('numpad'); return { field: !!f, n: wi.length, numpad: !!window.TengelNumpad }; }
      f.scrollIntoView({ block: 'center' }); await sleep(300); f.focus(); await sleep(1100);
      var s1 = TengelNumpad.state(), out = { field: true, n: wi.length, id: f.id, shown: s1.open, target: s1.target, vh: s1.vh, base: s1.base, hw: s1.hw, kb: s1.kb, active: document.activeElement.id };
      var b = document.querySelector('#numPad button[data-k="7"]'); if (b) b.click(); await sleep(150);
      out.value = f.value; out.activeAfter = document.activeElement.id;
      var np = document.querySelector('#numPad'); if (np) { var r = np.getBoundingClientRect(); out.box = { top: Math.round(r.top), h: Math.round(r.height), bottom: Math.round(innerHeight - r.bottom) }; }
      await mark('numpad');
      var d = document.querySelector('#numPad button[data-k="done"]'); if (d) d.click(); await sleep(250);
      out.closed = !TengelNumpad.state().open; out.activeDone = document.activeElement.tagName;
      setVal(f, '');
      return out;
    });
    // 第4.240版（まさちゃん 2026/11/28 20:51「紫四角のアイコン達、結果を打ち込むときや、レースの記録を行う時は表示されなくできる？」）：
    //   字・数字の 欄に 入って いる あいだ・記録タブで 記録を 開いて いる あいだは 丸い ボタンの 列を 消す（html.fabhide：tc/tc_launch.js）を 本物の WebKit で。
    //   s0〜s7＝{ v：列の 見え方（visibility/opacity）・h：html.fabhide・hit：トレーニングセンターの 丸の まん中を 押すと 列に とどく か }
    //   s0 はじめ → s1 単勝5連勝の 1着の 欄に 入る（消える）→ s2 となりの 欄へ（消えた まま）→ s3 欄から 出る（もどる）→
    //   s4 記録タブで 記録を 開いた 形（.ledit：消える）→ s5 閉じた（もどる）→ s6 また 開く（消える）→ s7 ほかの タブへ（もどる）
    await step(R, 'fabHide', async function () {
      var fc = document.getElementById('fabCol'), root = document.documentElement;
      if (!fc || !window.TengelFab || !TengelFab.hidden) return { api: false, col: !!fc };
      var now = function () {
        var c = getComputedStyle(fc), b = document.querySelector('#tcFab .fabi'), r = b ? b.getBoundingClientRect() : null, t = r ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null;
        return { v: c.visibility + '/' + Math.round(parseFloat(c.opacity) * 100) / 100, h: root.classList.contains('fabhide'), hit: !!t && fc.contains(t) };
      };
      var out = { api: true };
      // 第4.272版：ためしの とちゅうで シミュレーターの 時計が 0時を すぎると ログインボーナスの 窓が 出る（run 262 の iPad）→ 先に とじる（窓に 当たって 列に とどかない）
      var lgw = document.querySelector('#lgOv [data-lg=ok]'); if (lgw) { lgw.click(); await sleep(600); out.lg = true; }
      var wi = await w5Try();      // 第4.251版：予約した 単勝5連勝の「結果を入れる」の 1着の 欄（①・②）
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); window.scrollTo(0, 0); await sleep(400);
      out.s0 = now();
      var f = wi.length > 1 ? document.getElementById(wi[0]) : null, g = wi.length > 1 ? document.getElementById(wi[1]) : null;
      if (!f || !g) { out.field = false; return out; }
      f.focus(); await sleep(500); out.s1 = now();
      g.focus(); await sleep(300); out.s2 = now();
      g.blur(); await sleep(500); out.s3 = now();
      tab('rec'); await sleep(900); window.scrollTo(0, 0); await sleep(300);
      var rl = document.getElementById('recList'), d = document.createElement('div'); d.className = 'ledit'; d.style.height = '40px';
      if (!rl) { out.rec = false; return out; }
      rl.appendChild(d); await sleep(500); out.s4 = now();
      d.remove(); await sleep(500); out.s5 = now();
      rl.appendChild(d); await sleep(500); out.s6 = now();
      tab('judge'); await sleep(700); out.s7 = now();
      d.remove(); out.q = TengelFab.hidden();
      return out;
    });
    // 第4.251版：ためしの 単勝5連勝の 予約（w5Try）を 閉じて 消す（この あとの 手順・2回目からの 起動の 記録の 数は 前の 版と 同じ）
    await step(R, 'w5Clean', w5Clean);
    // 第4.252版（まさちゃん 2026/11/30 07:57「単勝5連勝の予約のお知らせは…通知が来る時間を自分で選べる様にして！」）：単勝5連勝の 予約の 欄の「🔔 結果確認のお知らせ」
    //   （選ぶ 欄・時計の 欄〈iOS の 時計〉）を 本物の WebKit で：11の 選び方・初めは 15分後・「時刻を指定する」で 時計の 欄・17:05 を 入れると 覚える → 15分後に もどす。印は 出さない（P1 は 前の まま）
    await step(R, 'w5Ntf', async function () {
      tab('win5'); await sleep(800);
      var card = document.getElementById('w5ResCard'), box = card && card.querySelector('.w5ntf'), sl = document.getElementById('w5Ntf'), t = document.getElementById('w5NtfT'), note = document.getElementById('w5NtfNote');
      var out = { has: !!(box && sl && t && note) }; if (!out.has) { tab('judge'); await sleep(500); return out; }
      var R2 = function (e) { var r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
      var ntf = function () { try { return (JSON.parse(localStorage.getItem('tengel.win5') || '{}') || {}).ntf || null; } catch (e) { return 'err'; } };
      box.scrollIntoView({ block: 'center' }); await sleep(300);
      out.opts = sl.options.length; out.v0 = sl.value; out.hidden0 = t.hidden; out.card = R2(card); out.box = R2(box); out.sel = R2(sl);
      sl.value = 't'; sl.dispatchEvent(new Event('change', { bubbles: true })); await sleep(300);
      out.tShown = !t.hidden; out.time = R2(t);
      t.value = '17:05'; t.dispatchEvent(new Event('input', { bubbles: true })); t.dispatchEvent(new Event('change', { bubbles: true })); await sleep(300);
      out.tv = t.value; out.note = note.textContent; out.ls = ntf();
      sl.value = '15'; sl.dispatchEvent(new Event('change', { bubbles: true })); await sleep(300);
      out.back = ntf(); out.hidden1 = t.hidden;
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      window.scrollTo(0, 0); tab('judge'); await sleep(500);
      return out;
    });
    // 第4.242版（まさちゃん 2026/11/29 00:09・00:43・00:49・00:52）：ポイントの お知らせ（pt_note.js：2,500P 未満で 上の 帯の ポイントの 札に「！」→ 押すと 開く・説明書と 同じ 見た目・
    //   いちばん 下に「ポイントを 購入」）と 作戦会議の 下の「やりたいレースを予約！」の テロップ（#rvBtn：着せ替えの 名前の 札と 同じ 形）を 本物の WebKit で。絵は CI に ない（字と 絵文字）
    // 第4.254版（まさちゃん 2026/11/30 13:40「三枚目単勝5連勝は、単勝5連勝のページでのみ表示されるようにして！通常判定のページには表示しないで！読み込みも、単勝5連勝と通常の判定は別にして！」）：
    //   ①の「レースを入れる」→ 単勝5連勝の ページの まま 上に 入力の 欄（判定と 同じ 欄を 借りる：オッズ画像の 読み込み つき）・判定画面は 出ない → 写真 w5-edit →
    //   下の「入力を終える」→ 欄は 判定画面に もどる・判定の 入力（tengel.form）は かわらない
    await step(R, 'w5Edit', async function () {
      tab('win5'); await sleep(800); window.scrollTo(0, 0); await sleep(200);
      var b = document.querySelector('#w5Races [data-w5act=edit][data-i="0"]');
      if (!b) { await mark('w5-edit'); tab('judge'); await sleep(500); return { btn: false }; }
      var f0 = localStorage.getItem('tengel.form'), label = b.textContent;
      b.click(); await sleep(900); window.scrollTo(0, 0); await sleep(300);
      var tb = document.querySelector('.tabbar [data-tab=win5]') || document.querySelector('.tabs-top [data-tab=win5]');
      var out = { btn: true, label: label, ed: !document.querySelector('#w5Edit').hidden, col: !!document.querySelector('#w5Edit > .input-col #ocrBtn'), body: document.querySelector('#w5Body').hidden,
        judge: document.querySelector('#v-judge').hidden, ban: (document.querySelector('#w5Edit .w5banner b') || {}).textContent || '', tab: tb ? tb.getAttribute('aria-selected') : '',
        n: (JSON.parse(localStorage.getItem('tengel.w5edit') || 'null') || {}).n || 0 };
      await mark('w5-edit');
      var e = document.querySelector('#w5Edit .w5ef [data-w5back]'); if (e) e.click(); await sleep(700);
      // 前の 入力の 中身が ぜんぶ そのまま か（並びは 見ない・アプリが 読んだ ときに 足した 初めの 値の 欄は 見ない：テストは 少ない 欄の 入力を 入れて 開いて いる）
      var srt = function (v) { if (Array.isArray(v)) return v.map(srt); if (v && typeof v === 'object') { var r = {}; Object.keys(v).sort().forEach(function (x) { r[x] = srt(v[x]); }); return r; } return v; };
      var keep = function (a, b) { try { var x = JSON.parse(a), y = JSON.parse(b); if (!x || !y || typeof x !== 'object' || typeof y !== 'object') return a === b;
        return Object.keys(x).every(function (k) { return JSON.stringify(srt(x[k])) === JSON.stringify(srt(y[k])); }); } catch (e) { return a === b; } };
      var f1 = localStorage.getItem('tengel.form');
      out.back = { ed: document.querySelector('#w5Edit').hidden, col: !!document.querySelector('#v-judge .judge-grid > .input-col'), body: !document.querySelector('#w5Body').hidden,
        form: keep(f0, f1), f0: (f0 || '').length, f1: (f1 || '').length, edit: localStorage.getItem('tengel.w5edit'),
        diff: (function () { try { var x = JSON.parse(f0), y = JSON.parse(f1); return Object.keys(x).filter(function (k) { return JSON.stringify(srt(x[k])) !== JSON.stringify(srt(y[k])); }).slice(0, 6).map(function (k) { return k + ':' + JSON.stringify(x[k]).slice(0, 40) + '>' + JSON.stringify(y[k]).slice(0, 40); }); } catch (e) { return String(e); } })() };
      tab('judge'); await sleep(500);
      return out;
    });
    await step(R, 'ptNote', async function () {
      var N = window.TengelPtNote, R2 = function (e) { if (!e || e.hidden) return null; var r = e.getBoundingClientRect(); return r.width ? [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] : null; };
      var out = { api: !!N };
      tab('judge'); await sleep(600); window.scrollTo(0, 0); await sleep(300);
      var rv = document.getElementById('rvBtn'), kl = document.querySelector('#kiseBtn .kisel');
      out.rv = R2(rv); out.plan = R2(document.getElementById('planBtn')); out.kise = R2(document.getElementById('kiseBtn')); out.hd = R2(document.querySelector('header.top'));
      out.rvTxt = rv ? rv.textContent : null; out.rvDk = rv ? rv.classList.contains('dk') : null;
      out.kl = R2(kl); out.pk = (document.getElementById('planBtn') || { style: { getPropertyValue: function () { return ''; } } }).style.getPropertyValue('--pk');      // 第4.244版：テロップと 着せ替えの 名前の 札の 高さ（上の 帯の 中は そろう）
      if (rv && kl) { var a = getComputedStyle(rv), b = getComputedStyle(kl); out.rvSame = a.fontFamily === b.fontFamily && a.borderTopColor === b.borderTopColor && a.backgroundColor === b.backgroundColor && a.color === b.color; }
      await mark('rv-btn');
      if (!N) { await mark('pt-note'); await mark('pt-note-shop'); return out; }
      N.open(); await sleep(1500);
      var n = document.getElementById('ptNote'), cs = n ? getComputedStyle(n) : null, cv = n ? n.querySelector('.pnrt canvas') : null, bd = n ? n.querySelector('.pnbd') : null;
      out.open = !!n; out.z = cs ? +cs.zIndex : null; out.ff = cs ? cs.fontFamily.slice(0, 40) : null; out.h2 = n ? (n.querySelector('h2') || {}).textContent : null;
      out.secs = n ? [].map.call(n.querySelectorAll('.pnsec'), function (e) { return e.textContent; }) : [];
      out.buys = n ? n.querySelectorAll('.pnshop [data-pt=buy]').length : 0;
      // 第4.294版：パックは ストアから 届いた もの だけ 出す（points_ui.js の shopPacks：1つも 届かない ときは ぜんぶ）→ 出る はずの 数を 同じ 決め方で 数える（パック 4〜6 ＋ サブスク 3）
      try {
        var pr = await TengelNative.iap('products'), P0 = window.TengelPoints;
        var got = (pr && pr.ok && pr.products ? pr.products : []).filter(function (x) { return x && x.kind === 'pack'; }).map(function (x) { return x.id; });
        var has = P0.PACKS.filter(function (id) { return got.indexOf(id) >= 0; });
        out.buysWant = (has.length ? has.length : P0.PACKS.length) + P0.SUBS.length;
      } catch (e) { out.buysWant = -1; }
      // 第4.254版：ルーレットの 絵（CI は 絵なし ＝ 読めない → 絵文字の 札）は 読み終わる まで 5秒 待つ（run 234 の iPad は 1.5秒で まだ 読んで いた：rt ''）
      for (var ri = 0; ri < 20 && cv && !cv.dataset.ok && !cv.closest('.pnt').classList.contains('pnnone'); ri++) await sleep(250);
      out.rt = cv ? (cv.dataset.ok || (cv.closest('.pnt').classList.contains('pnnone') ? 'none' : '')) : null;
      await mark('pt-note');
      var sh = n ? n.querySelector('.pnshop') : null; if (bd && sh) { bd.scrollTop = sh.offsetTop - 60; await sleep(500); }
      await mark('pt-note-shop');
      N.close(); await sleep(300);
      out.closed = !document.getElementById('ptNote') && !document.documentElement.classList.contains('ptnoteon');
      return out;
    });
    // 第4.243版（まさちゃん 2026/11/29 01:11・01:14）：使い方（pt_note.js の TengelHelp：判定の「オッズ画像から読み取る」の 横の「！」・作戦会議の「📷 画像から読み取る」の 横の「！」・
    //   お世話チャレンジの 遊び方）を 本物の WebKit で。使い方の 絵（help/img の hp_*.webp）は CI にも ある・トレーニングセンターの 絵は ない（色の 丸と 字だけ）
    await step(R, 'help', async function () {
      var Hp = window.TengelHelp, out = { api: !!Hp };
      var R2 = function (e) { if (!e) return null; var r = e.getBoundingClientRect(); return r.width ? [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] : null; };
      tab('judge'); await sleep(600); window.scrollTo(0, 0); await sleep(300);
      var q = document.getElementById('ocrHelp'); out.q = R2(q); out.ob = R2(document.getElementById('ocrBtn')); out.qTxt = q ? q.textContent : null;
      if (!Hp) { await mark('help-judge'); await mark('help-plan'); await mark('help-drop'); await mark('help-w5'); return out; }
      var info = async function (kind) {
        Hp.open(kind); await sleep(1800);
        var o = document.getElementById('tgHelp'); if (!o) return { open: false };
        var im = [].slice.call(o.querySelectorAll('.hpf > img')), bd = o.querySelector('.pnbd');
        return { open: true, z: +getComputedStyle(o).zIndex, secs: [].map.call(o.querySelectorAll('.pnsec'), function (e) { return e.textContent; }), imgs: im.length,
          ok: im.filter(function (i) { return i.complete && i.naturalWidth > 0; }).length, rows: o.querySelectorAll('.hpc').length, wide: bd.scrollWidth <= bd.clientWidth + 1 };
      };
      out.judge = await info('judge'); await mark('help-judge'); Hp.close(); await sleep(300);
      out.plan = await info('plan'); await mark('help-plan'); Hp.close(); await sleep(300);
      out.drop = await info('drop'); await mark('help-drop'); Hp.close(); await sleep(300);
      out.w5 = await info('w5'); await mark('help-w5'); Hp.close(); await sleep(300);      // 第4.251版：単勝5連勝の 使い方（絵 7まい）
      out.closed = !document.getElementById('tgHelp') && !document.documentElement.classList.contains('mson');
      return out;
    });
    // 第4.62版：説明書は アプリの 中の 重ねた 窓（iframe）で 開く：ページは そのまま・「アプリに戻る」で 窓が 閉じる
    await step(R, 'manualOv', async function () {
      tab('rec'); await sleep(600);
      var b = document.querySelector('#manBtn'); if (!b || !window.TengelManual) return { btn: !!b, api: !!window.TengelManual };
      var href0 = location.href; b.click();
      var fr = await waitFor(function () { var f = document.querySelector('#manOv iframe'); return f && f.contentDocument && f.contentDocument.readyState === 'complete' && f.contentDocument.querySelector('#home') ? f : null; }, 10000);
      var out = { overlay: !!document.querySelector('#manOv'), loaded: !!fr, href: location.href, same: location.href === href0 };
      if (!fr) { await mark('manual-ov'); await mark('manual-ov-item'); TengelManual.close(); return out; }
      await sleep(1200);
      var doc = fr.contentDocument, imgs = Array.prototype.slice.call(doc.images);
      out.src = fr.src; out.title = doc.title; out.imgs = imgs.length; out.loaded = imgs.filter(function (i) { return i.complete && i.naturalWidth > 0; }).length;
      var sel = document.querySelector('.tabbar [aria-selected=true]'); out.tab = sel ? sel.dataset.tab : null;
      await mark('manual-ov');
      var row = doc.querySelector('.mrow'); if (row) { row.click(); await sleep(900); out.item = { hash: doc.location.hash, page: !(doc.querySelector('#page') || { hidden: true }).hidden, close: !!doc.querySelector('#closeApp:not([hidden])') }; }
      await mark('manual-ov-item');
      var c = doc.querySelector('#closeApp:not([hidden])') || doc.querySelector('#toApp'); if (c) c.click(); await sleep(800);
      out.closed = !document.querySelector('#manOv'); out.hrefAfter = location.href; out.gate = !!document.querySelector('#gateGo'); out.scroll = document.documentElement.classList.contains('manon');
      var sel2 = document.querySelector('.tabbar [aria-selected=true]'); out.tabAfter = sel2 ? sel2.dataset.tab : null;
      if (!out.closed) TengelManual.close();
      return out;
    });
    // 第4.176版：馬カードバトル（cb/）を 本物の WebKit で：入口の ボタン（たてに 4つの 上から 3番目）・本体を 読む・コンピュータと さいごまで 対戦・ごほうび・アプリの 部屋の 窓口（Room.swift）の 返事
    //   第4.230版：入口の ボタンは 下の タブの すぐ 上の 横 1列の 左から 3番目（out.row）・作戦会議・着せ替えは 上の 帯の 中（out.dock）
    await step(R, 'cb', async function () {
      // 右下の 丸い ボタン：順（order：上から トレーニングセンター → 推し馬 → カードバトル → 思い出フィギュア）・場所（たてに 1列＝col。たての 短い 画面 だけ 2列 × 2段＝g2）・丸の 大きさ（fd：画面に 合わせる）
      var ks = Array.prototype.slice.call(document.querySelectorAll('#fabCol > button')).sort(function (a, b) { return (+getComputedStyle(a).order) - (+getComputedStyle(b).order); });
      var rr = ks.map(function (k) { var r = k.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; });
      var kb = document.getElementById('kiseBtn'), kr = kb ? kb.getBoundingClientRect() : null;
      var out = { fab: ks.map(function (k) { return k.id; }), fabRect: rr, kise: kr && kr.width ? [Math.round(kr.left), Math.round(kr.top), Math.round(kr.right), Math.round(kr.bottom)] : null, view: [window.innerWidth, window.innerHeight], api: typeof window.TengelCB };
      var under = function (a, b) { return a[3] <= b[1] + 1 && Math.abs((a[0] + a[2]) - (b[0] + b[2])) <= 4; }, fc = document.getElementById('fabCol');
      out.fd = ks.map(function (k) { var i = k.querySelector('.fabi'); return i ? Math.round(i.getBoundingClientRect().width) : 0; });
      out.col = rr.length === 4 && under(rr[0], rr[1]) && under(rr[1], rr[2]) && under(rr[2], rr[3]);
      out.g2 = !!fc && fc.classList.contains('g2') && rr.length === 4 && under(rr[0], rr[1]) && under(rr[2], rr[3]) && Math.abs(rr[2][1] - rr[0][1]) <= 1 && rr[2][0] >= rr[0][2] - 1;
      // 第4.230版（まさちゃん 2026/11/26 22:46）：下の タブの すぐ 上に 横 1列（左から 同じ 順・上が そろう・となり あう）。作戦会議・着せ替えは 上の 帯の 中（dock）
      out.row = !!fc && fc.classList.contains('rw') && rr.length === 4 && rr.every(function (r, i) { return i === 0 || (Math.abs(r[1] - rr[0][1]) <= 1 && r[0] >= rr[i - 1][2] - 1); });
      out.dock = !!kb && kb.parentNode === document.querySelector('header.top') && kb.classList.contains('dk');
      out.clear = !out.kise || rr.every(function (r) { return r[1] >= out.kise[3] + 2 || r[0] >= out.kise[2] || r[2] <= out.kise[0]; });      // 「壁紙&ボード着せ替え」に 重ならない（本物の 画面の 大きさで）
      if (!window.TengelCB) return out;
      out.room = await TengelNative.call('room', { op: 'state' }).catch(function (e) { return { error: String(e && (e.message || e)) }; });
      out.roomBad = await TengelNative.call('room', { op: 'join', room: '12a4' }).catch(function (e) { return { error: String(e && (e.message || e)) }; });
      // 第4.212版：TENGERカードバトルは おもちゃ（3,000P で 解放）。まだ 解放して いない → 丸い ボタンに 🔒・押すと 解放の 窓（カードバトルは 開かない）→「やめる」。
      //   その あと 解放ずみに して（openToys：ポイントは 使わない）開く
      try {
        var fabE = document.querySelector('#cbFab');
        out.toy = { locked: window.TengelCB.locked(), lock: !!(fabE && fabE.classList.contains('lock')), total: window.TengelWallet ? window.TengelWallet.total() : null };
        var opening = window.TengelCB.open();
        var tv = await waitFor(function () { return document.querySelector('#toyOv'); }, 8000);
        out.toy.ask = tv ? tv.innerText.replace(/\s+/g, ' ').slice(0, 140) : null;
        out.toy.btn = tv ? Array.prototype.map.call(tv.querySelectorAll('[data-toy]'), function (b) { return b.getAttribute('data-toy'); }).join() : null;
        out.toy.cbOpen = !!document.querySelector('#cbOv.on'); out.toy.bundle = !!window.CBApp;
        await mark('cb-toy');
        var nb = tv && tv.querySelector('[data-toy=no]'); if (nb) nb.click();
        await Promise.race([opening, sleep(3000)]); await sleep(200);
        out.toy.after = { ov: !!document.querySelector('#toyOv'), cb: !!document.querySelector('#cbOv.on') };
        out.toy.opened = await openToys(['cb']);
        out.toy.lock2 = !!(fabE && fabE.classList.contains('lock'));
      } catch (e) { out.toyErr = String(e && (e.message || e)); await openToys(['cb']).catch(function () {}); }
      await window.TengelCB.open();
      out.open = !!(await waitFor(function () { return window.CBApp && document.querySelector('#cbOv.on'); }, 20000));
      if (!out.open) return out;
      out.menu = Array.prototype.map.call(document.querySelectorAll('#cbOv .cbmenu .cbb'), function (b) { return b.textContent.replace(/\s+/g, ' ').trim(); });
      out.coinl = ((document.querySelector('#cbOv .cbmenu .cbcoinl') || {}).textContent || '');      // 第4.179版：バトルコインの 行
      out.gift0 = ((window.CBApp._t.state || {}).gifts || []).length; out.coin0 = (window.CBApp._t.state || {}).coin;      // 第4.188版：開いた とき もう 受け取って いた ログインボーナスの バトルコイン（毎日 2枚）
      out.roomBtn = Array.prototype.map.call(document.querySelectorAll('#cbOv .cbmenu [data-cb=host],#cbOv .cbmenu [data-cb=join]'), function (b) { return !b.disabled; });
      await mark('cb-menu');
      // 第4.268版：🌐 通信対戦（CI の ビルドには サーバーの 行き先〈srv.json〉が ない → Server.swift が 'off' → 画面は「準備中」・押せない）
      try {
        document.querySelector('#cbOv .cbmenu [data-cb=net]').click();
        await waitFor(function () { var q = document.querySelector('#cbOv .cbnet'); return q && q.classList.contains('on') && /準備中/.test(q.textContent); }, 8000);
        var ns = document.querySelector('#cbOv .cbnet'), nq = ns && ns.querySelector('[data-cb=netq]');
        out.net = { on: !!(ns && ns.classList.contains('on')), off: /準備中/.test(ns ? ns.textContent : ''), q: !!(nq && nq.disabled), tk: ns ? ns.querySelectorAll('.ntb [data-cb=ntodds]').length : 0 };      // 第4.327版：参加コインは なくした → もらえる 増幅チケットの 所
      } catch (e) { out.netErr = String(e && (e.message || e)); }
      await mark('cb-net');
      try { document.querySelector('#cbOv .cbnet [data-cb=netx]').click(); await waitFor(function () { return window.CBApp._t.screen === 'menu'; }, 4000); } catch (e) { window.CBApp._t.menu(); }
      // 第4.327版：バトルコインを 買う 窓（組と 値段・買わずに とじる）
      try {
        var c9 = window.CBApp._t.state.coin; document.querySelector('#cbOv .cbmenu [data-cb=by]').click(); await sleep(500);
        out.buy = Array.prototype.map.call(document.querySelectorAll('#cbOv .cbbuy .byr'), function (r) { return r.querySelector('.n').textContent.trim() + ' ' + r.querySelector('.c b').textContent; });
        out.buyFit = Array.prototype.every.call(document.querySelectorAll('#cbOv .cbbuy *'), function (e) { var q = e.getBoundingClientRect(); return !q.width || (q.left >= -0.5 && q.right <= window.innerWidth + 0.5); });
      } catch (e) { out.buyErr = String(e && (e.message || e)); }
      await mark('cb-buy');
      try { document.querySelector('#cbOv .cbbuy [data-cb=byx]').click(); await sleep(300); out.buyEnd = window.CBApp._t.screen === 'menu' && !window.CBApp._t.modOn() && window.CBApp._t.state.coin === c9; } catch (e) { window.CBApp._t.menu(); }
      window.CBApp._t.speed(0.2); window.CBApp._think = function () { return 200; };
      document.querySelector('#cbOv .cbmenu [data-cb=cpu]').click();
      await waitFor(function () { return window.CBApp._t.view && window.CBApp._t.idle; }, 20000);
      await sleep(700);
      var v0 = window.CBApp._t.view; out.start = v0 ? { hand: v0.my.hand.length, op: v0.op.hand.length, deck: v0.deckN, turn: v0.turn, turns: v0.turns } : null;
      // 第4.178版：設定（BGM・効果音・エフェクト）の はじめの 形・夜の フィールドの 火の あかり（.cbfire の ゆれ）・BGM（CI の ビルドには 音の ファイルが ない → 鳴らさずに そのまま 進む）
      // 第4.185版：設定は BGM・効果音 だけ（エフェクトは なくした：sets に fx が ない・窓に エフェクトの ボタンが ない）・プレイボードは いつもの 絵（cb_board.webp：cust なし）
      try {
        var se0 = window.CBApp._t.sets, bg0 = window.CBApp._t.bgm;
        out.sets = { bgm: se0.bgm, se: se0.se, fx: 'fx' in se0, as: se0.as };
        out.bgm = { on: bg0.on, want: bg0.want, gone: bg0.gone, len: Math.round(bg0.len * 100) / 100, ctx: bg0.ctx };
        out.fire = Array.prototype.map.call(document.querySelectorAll('#cbOv .cbfire'), function (e) { var c = getComputedStyle(e); return c.animationName + ' ' + c.animationDuration; });
        document.querySelector('#cbOv .cbgear').click(); await sleep(200);
        out.gear = Array.prototype.map.call(document.querySelectorAll('#cbOv .cbmod.cbset .cbsw'), function (r) { return r.getAttribute('data-set'); }).join();
        out.fxBtn = !!document.querySelector('#cbOv .cbset [data-k=fx]');
        var bdi = document.querySelector('#cbOv .cbboard > img'); out.board = bdi ? [bdi.getAttribute('src'), document.querySelector('#cbOv .cbboard').classList.contains('cust')] : null;
        var mx = document.querySelector('#cbOv .cbset [data-cb=modx]'); if (mx) mx.click(); await sleep(200);
      } catch (e) { out.setsErr = String(e); }
      await mark('cb-game');
      out.auto = await cbAuto(150000);
      var v = window.CBApp._t.view; out.res = v ? v.res : null; out.wins = v ? [v.my.wins, v.op.wins] : null; out.discard = v ? v.discard.length : null; out.early = v ? v.early || 0 : null;      // 第4.202版：決着で おわった ターン（0＝さいごまで）
      out.gift = await waitFor(function () { var e = document.querySelector('#cbOv .cbend .gift'); return e && e.textContent.length > 3 ? e.textContent : null; }, 20000);
      out.state = JSON.parse(JSON.stringify(window.CBApp._t.state)); out.tokens = window.TCApp && window.TCApp.state ? window.TCApp.state.stock : null;
      await mark('cb-end');
      var mb = document.querySelector('#cbOv .cbend [data-cb=menu]'); if (mb) mb.click(); await sleep(300);
      var cl = document.querySelector('#cbOv .cbmenu [data-cb=close]'); if (cl) cl.click(); await sleep(300);
      out.closed = !document.querySelector('#cbOv.on');
      // 第4.221版：解放して 遊んだ あと：丸の 右上に 今の 調査隊切符の 枚数（カードバトルの 中の 数と 同じ）→ 第4.318版：札は 出さない（t が null・n は カードバトルの 中の 枚数）
      try { out.qtBadge = Object.assign(fm221('cbFab'), { n: window.CBApp._t.qt ? window.CBApp._t.qt.n : null }); } catch (e) { out.qtBadge = { error: String(e) }; }
      return out;
    });
    // 第4.177版：お世話の 札の「描く 命令を 書きとめる 役」（tc/tc_care.js の REC：同じ 絵の コマは 紙に さわらない）を 本物の WebKit で たしかめる。
    //   トレーニングセンターの 絵と 3D は この ビルドに 入って いない ので 開かない。部品 だけ 読んで（tc_bundle.js）、ためしの 紙に いろいろな 命令（ぬり・線・字・色の ぼかし・影・切りぬき・足す 光・点線・絵）を
    //   書きとめ役を 通して 描き、同じ 命令を じかに 描いた 紙と 1画素ずつ くらべる（REC.check）。同じ 絵が つづく コマ・かくれて いる コマは 描かない ことも 数える
    await step(R, 'hudrec', async function () {
      var out = { have: false };
      if (!window.TCCare) { await new Promise(function (r) { var sc = document.createElement('script'); sc.src = 'tc_bundle.js'; sc.onload = r; sc.onerror = r; document.head.appendChild(sc); }); await sleep(200); }
      var REC = window.TCCare && window.TCCare.REC; if (!REC) return out;
      out.have = true; out.ok0 = REC.ok; if (!REC.ok) return out;
      var cv = document.createElement('canvas'); cv.width = 240; cv.height = 160; var g0 = cv.getContext('2d');
      var img = document.createElement('canvas'); img.width = 40; img.height = 40; img._fix = true;      // _fix＝中身の かわらない 紙
      var ig = img.getContext('2d'); ig.fillStyle = '#c33'; ig.fillRect(0, 0, 40, 40); ig.fillStyle = '#fc6'; ig.beginPath(); ig.arc(20, 20, 14, 0, 6.2832); ig.fill();
      var mut = document.createElement('canvas'); mut.width = 30; mut.height = 30; var mg = mut.getContext('2d'); mg.fillStyle = '#2a6'; mg.fillRect(0, 0, 30, 30);      // あとから 中身の かわる 紙
      var lg = g0.createLinearGradient(0, 0, 0, 100); lg.addColorStop(0, 'rgba(255,240,200,0.9)'); lg.addColorStop(1, 'rgba(200,120,60,0.6)');
      var rg = g0.createRadialGradient(120, 40, 2, 120, 40, 30); rg.addColorStop(0, 'rgba(120,255,160,0.8)'); rg.addColorStop(1, 'rgba(120,255,160,0)');
      var reads = [];
      function scene(g, k) {
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 240, 160); g.setTransform(1.5, 0, 0, 1.5, 0, 0);
        g.lineJoin = 'round'; g.lineCap = 'round';
        g.fillStyle = lg; g.beginPath(); g.moveTo(10, 10); g.lineTo(90, 14); g.quadraticCurveTo(100, 40, 80, 60); g.bezierCurveTo(60, 70, 30, 66, 12, 50); g.closePath(); g.fill();
        g.strokeStyle = '#5a3a1a'; g.lineWidth = 2 + k; g.lineWidth = -3; reads.push(g.lineWidth); g.stroke();      // だめな 値（−3）は 本物と 同じく 捨てる
        g.save(); g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 4; g.shadowOffsetY = 2; g.font = '700 14px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        var w = g.measureText('お世話 ' + k).width; g.fillStyle = '#fff8ea'; g.fillRect(50 - w / 2 - 4, 26, w + 8, 20); g.restore();
        g.font = '700 14px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#c2362b'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeText('お世話 ' + k, 50, 36); g.fillText('お世話 ' + k, 50, 36);
        g.save(); g.beginPath(); g.arc(120, 40, 26, 0, 6.2832); g.clip(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rg; g.fillRect(90, 10, 60, 60);
        g.globalAlpha = 0.75; g.globalAlpha = g.globalAlpha * 0.5; reads.push(g.globalAlpha); g.fillStyle = '#48f'; g.fillRect(100 + k * 3, 20, 20, 40); g.restore();
        g.save(); g.translate(40, 85); g.rotate(0.2 * k); g.setLineDash([4, 3]); g.lineDashOffset = k; g.strokeStyle = '#264'; g.lineWidth = 1.5; g.strokeRect(-20, -10, 40, 20); g.setLineDash([]); g.restore();
        g.drawImage(img, 100, 70); g.drawImage(img, 5, 5, 30, 30, 70, 76, 20, 20); g.globalAlpha = 0.7; g.drawImage(img, 126, 72, 24, 24); g.globalAlpha = 1;
        if (k === 3) g.drawImage(mut, 4, 70);
      }
      var st0 = JSON.parse(JSON.stringify(REC.stat));
      REC.check(true);
      var seq = [0, 0, 0, 1, 1, 2, 2, 2, 0, 0, 3, 3], i, g;
      for (i = 0; i < seq.length; i++) {
        if (i === 11) { mg.fillStyle = '#a2c'; mg.fillRect(6, 6, 18, 18); }      // 中身を かえた：次の コマに 出る
        g = REC.begin(g0, false); scene(g, seq[i]); REC.end();
      }
      for (i = 0; i < 2; i++) { g = REC.begin(g0, true); scene(g, 1); REC.end(); }      // かくれて いる コマ（描かない）
      for (i = 0; i < 2; i++) { g = REC.begin(g0, false); scene(g, 1); REC.end(); }     // 出て きた：1コマ目は 描く・2コマ目は 同じ
      var st = REC.stat; out.stat = { frames: st.frames - st0.frames, drawn: st.drawn - st0.drawn, same: st.same - st0.same, hidden: st.hidden - st0.hidden, forced: st.forced - st0.forced, bad: st.bad - st0.bad };
      out.checks = REC.checks; out.notes = st.notes.slice(0, 4); out.ok1 = REC.ok;
      REC.check(false); REC.resync();
      out.reads = [reads[0], reads[1], reads.length];      // 読んだ 値：線の 太さ（−3 を 捨てて 2）・こさ（0.75 × 0.5＝0.375）・読んだ 回数（16コマ × 2）
      // べつの たしかめ：同じ 場面を 新しい 紙に じかに 描いて、書きとめ役を 通した 紙と くらべる
      var ref = document.createElement('canvas'); ref.width = 240; ref.height = 160; scene(ref.getContext('2d'), 1);
      var a = g0.getImageData(0, 0, 240, 160).data, b = ref.getContext('2d').getImageData(0, 0, 240, 160).data, df = 0, px = 0;
      for (i = 0; i < a.length; i += 4) { if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) df++; if (a[i + 3] > 0) px++; }
      out.diff = df; out.px = +(px / (a.length / 4)).toFixed(3);
      out.names = Object.getOwnPropertyNames(CanvasRenderingContext2D.prototype).length;
      // 第4.259版：書きとめ役を 2つ（下の 紙 REC・上の 紙 REC2：手・きらきら・7秒の 輪っか）。2つ目も 本物の WebKit で 同じ ように 動く か・1つ目と まざらない か
      var R2 = window.TCCare.REC2; out.rec2 = { have: !!R2 && R2 !== REC };
      if (out.rec2.have) {
        var sl0 = JSON.parse(JSON.stringify(REC.stat)), s20 = JSON.parse(JSON.stringify(R2.stat));
        var cv2 = document.createElement('canvas'); cv2.width = 240; cv2.height = 160; var g2 = cv2.getContext('2d');
        R2.check(true);
        var seq2 = [0, 0, 1, 1];
        for (i = 0; i < seq2.length; i++) { g = R2.begin(g2, false); scene(g, seq2[i]); R2.end(); }
        for (i = 0; i < 3; i++) { g = REC.begin(g0, false); scene(g, 2); REC.end(); g = R2.begin(g2, false); scene(g, 2); R2.end(); }      // 同じ コマで 2まい（下の 紙 → 上の 紙）
        var s21 = R2.stat;
        out.rec2.stat = { frames: s21.frames - s20.frames, drawn: s21.drawn - s20.drawn, same: s21.same - s20.same, bad: s21.bad - s20.bad };
        out.rec2.lo = { frames: REC.stat.frames - sl0.frames, drawn: REC.stat.drawn - sl0.drawn };
        out.rec2.checks = R2.checks; out.rec2.ok = R2.ok; out.rec2.notes = s21.notes.slice(0, 3);
        R2.check(false); R2.resync(); REC.resync();
      }
      return out;
    });
    // 第4.323版：トレーニングセンターの 脚質・トレーニング・レース（tc/tc_run.js・tc_race.html）を 本物の WebKit で。絵・動画・3D は この ビルドに 入って いない ので、窓の 形・レースの 画面（iframe）との やりとり・
    //   枠番の 抽選・出走表・「動画が ない ときは すぐ 先へ」・「絵が ない ときは 読み込めなかったよ → 戻れる」を 見る（1着と ポイントの 計算も ここの 式と 同じか）
    //   第4.324版：レースの 音（race/sound.js）が トレーニングセンターの 出口に つながるか・応援の ボタンと カットイン（race/cheer-ui.js）の 形・押した 所の 記録と 逆転の 計算も
    await step(R, 'tcrun', async function () {
      var T = window.TCRun, o = { have: !!T }; if (!T) return o;
      var ov = document.createElement('div'); ov.id = 'tcOv'; ov.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:99999;background:#2a1d12';
      var box = document.createElement('div'); box.style.cssText = 'position:absolute;left:0;right:0;top:90px;bottom:0;overflow:hidden'; ov.appendChild(box); document.body.appendChild(ov);
      try {
        var se = [], run = T.clean({ m: [4, 1, 2, 1], given: 8, got: 1, tk: 6, bond: 30, train: 15 });
        T.init({ run: function () { return run; }, next: function () { return null; }, open: function () { return true; }, pending: function () { return false; }, name: function () { return 'ハルカゼ'; }, ov: function () { return ov; }, box: function () { return box; },
          se: function (n) { se.push(n); }, fade: function () { }, onUp: function () { } });
        T.panel(); await sleep(700); var pn = ov.querySelector('#trainingPanel'), pr = pn.getBoundingClientRect(); o.panel = [pn.open, /本気スイッチ/.test(pn.textContent), pr.left >= 0 && pr.right <= innerWidth + 1 && pr.top >= 0 && pr.bottom <= innerHeight + 1]; T.back(); o.panelOff = !pn.open;
        var p = T.confirm({ round: T.round(run), tk: 6 }); await sleep(600); var g = ov.querySelector('#tcGo .pn').getBoundingClientRect(), nm = ov.querySelector('#tcGo .nm'), fs = parseFloat(getComputedStyle(nm).fontSize);
        o.go = [Math.round(g.width), Math.round(g.height), +(fs / g.width).toFixed(4), ov.querySelector('#tcGo').textContent.replace(/\s+/g, '')]; ov.querySelector('#tcGo .y').click(); o.yes = await p;
        var t0 = Date.now(); o.train = await Promise.race([new Promise(function (r) { T.train('brown', function () { r('done'); }); }), sleep(8000).then(function () { return 'stuck'; })]); o.trainMs = Date.now() - t0;
        var E = T.entry({ gen: 1, name: 'ハルカゼ', color: 'black', run: run, pts: 5000 }), Q = T.outcome(E), rank = 0, taps = 0; try { window.TCRaceAudio.wake(); } catch (e) { /* 下で 見る */ }
        var rp = T.race(E, function (r) { rank = r; }, function () { taps++; });
        var fr = await waitFor(function () { var f = ov.querySelector('#tcRace iframe'), d = f && f.contentDocument, b = d && d.getElementById('boot'); return b && b.hidden ? f : null; }, 20000); o.race = !!fr;
        if (fr) {
          var d = fr.contentDocument, txt = function () { return d.body.textContent; }, el = function (i) { return d.getElementById(i); }, errs0 = []; fr.contentWindow.addEventListener('error', function (e) { errs0.push(String(e.message).slice(0, 120)); });
          // 音：レースの 画面の 音の 出口は トレーニングセンターの もの（音の ファイルは この ビルドに ない ので、鳴る ものは ない）
          var RA = window.TCRaceAudio, ts = fr.contentWindow.tengerSound; o.snd = [!!ts, !!(RA && RA.ctx && RA.out && RA.ctx === RA.out.context), RA && RA.ctx ? RA.ctx.state : null, ts ? ts.playing.length : -1];
          // 応援：ボタンの 形と 場所・押すと 1回・カットイン（馬の 名前・帯の 場所）
          (function () {
            var w = fr.contentWindow, V = el('race'), was = V.hidden, hit = [], ui; V.hidden = false; ui = w.createCheerUI(V, function (s) { hit.push(s); }); var B = V.querySelectorAll('#cheerRace'), b = B[B.length - 1], C = V.querySelectorAll('#cheerCutIn'), c = C[C.length - 1], vr = V.getBoundingClientRect();
            ui.show(1, 0.25); var r = b.getBoundingClientRect(); o.cheerBtn = [b.textContent.replace(/\s+/g, ''), +(r.width / vr.width).toFixed(3), +(r.width / r.height).toFixed(2), r.left >= vr.left && r.right <= vr.right && r.bottom <= vr.bottom + 1]; b.click(); ui.feedback(1, true, 0.4, 'ハルカゼ'); var q = c.getBoundingClientRect();
            o.cheerCut = [hit.join(), !c.hidden, /ハルカゼ/.test(c.textContent) && /応援発動/.test(c.textContent), +(q.width / vr.width).toFixed(2), +((q.top + q.height / 2 - vr.top) / vr.height).toFixed(2), b.disabled]; ui.hide(); o.cheerOff = c.hidden && b.hidden; b.remove(); c.remove(); V.hidden = was;
          })();
          // 押した 知らせ（レースの 画面 → トレーニングセンター）：区間と 時刻が 合う もの だけ・1区間 1回。発動して 1/3 に 当たる くじなら 逆転の 1着
          E.cheer.rolls = [[0.5, 0.5], [0.01, 0.01], [0.5, 0.5]]; var before = T.outcome(E).won; [[0, 9], [1, 12.5], [1, 13], [3, 5]].forEach(function (a) { fr.contentWindow.parent.postMessage({ tengelRace: 'cheer', raceId: E.raceId, stage: a[0], raceTime: a[1] }, '*'); }); await sleep(300);
          fr.contentWindow.eval("window.parent.postMessage({tengelRace:'cheer',raceId:'" + E.raceId + "',stage:0,raceTime:9},'*');window.parent.postMessage({tengelRace:'cheer',raceId:'" + E.raceId + "',stage:1,raceTime:12.5},'*');window.parent.postMessage({tengelRace:'cheer',raceId:'" + E.raceId + "',stage:1,raceTime:13},'*')"); await sleep(300); o.cheerRec = [taps, JSON.stringify(E.cheer.used), before, T.outcome(E).won];
          o.name = /ハルカゼ/.test(txt()) && /暁の蹄賞/.test(txt()); el('draw').click(); o.drawn = !!(await waitFor(function () { return el('lineup') && !el('lineup').hidden; }, 10000)); o.frame = Q.frame; o.frameOk = new RegExp('枠番決定。ハルカゼは' + Q.frame + '枠、馬番' + Q.n + '番').test(txt());
          await sleep(500); el('lineup').click(); await sleep(400); o.list = !el('enterRace').hidden && /出走表/.test(txt()); el('enterRace').click();
          o.noart = !!(await waitFor(function () { return /読み込めなかったよ/.test(el('raceNotice').textContent) && !el('returnList').hidden; }, 60000)); if (o.noart) { el('returnList').click(); await sleep(300); o.again = !el('enterRace').hidden; }
          o.errs = errs0.slice(0, 3);
        }
        o.back = T.back(); o.why = await Promise.race([rp, sleep(3000).then(function () { return 'stuck'; })]); o.gone = !ov.querySelector('#tcRace') && !T.isOpen(); o.rank = rank; o.se = se.length;
      } finally { ov.remove(); try { await window.TCRaceAudio.ctx.suspend(); } catch (e) { /* なし */ } }      // 第4.324版：ここで 起こした 音の 出口は 休ませる（つぎの audioQuiet は 的中の 演出の 出口 だけが 動いて いる ところから 見る）
      return o;
    });
    // 第4.330版：馬バトル（tc/tc_duel.js・race/duel.js）を 本物の WebKit で：窓の 形（はじめ・部屋を作る・番号で入る・VS）・同じ くじなら node（サーバー）と 同じ 結果（vec）・テスト用の 相手と VS → レースの 画面（枠番の 抽選 → 出走表 → 2人 そろって 出走）→ やめる
    //   絵・動画は この ビルドに 入って いない ので、レースは「読み込めなかったよ」まで。近くの 部屋（Room.swift）は room の 段・サーバーは srv.json が ない ので「準備中」
    await step(R, 'hbattle', async function () {
      var T = window.TCDuel, o = { have: !!T }, MK = ['hbattle-pick', 'hbattle-vs', 'hbattle-draw', 'hbattle-list'], did = {}, mk = async function (n) { if (!did[n]) { did[n] = 1; await mark(n); } }, rest = async function () { for (var i = 0; i < MK.length; i++) await mk(MK[i]); };      // 合図は run.sh の P1 と 同じ 順に かならず 4つ（とちゅうで 止まっても 出す）
      if (!T) { await rest(); return o; }
      var ov = document.createElement('div'); ov.id = 'tcOv'; ov.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:99999;background:#2a1d12';
      var box = document.createElement('div'); box.style.cssText = 'position:absolute;left:0;right:0;top:90px;bottom:0;overflow:hidden'; ov.appendChild(box); document.body.appendChild(ov);
      var log = [], rec = { win: 0, lose: 0 }, pend = null, H = { name: 'アイウエオカキクケコサシ', coat: '黒', bond: 30, training: 15, meters: [4, 1, 2, 1] };
      var fits = function () { var s = ov.querySelector('.dsh').getBoundingClientRect(), b = ov.querySelector('.dbd'), bad = 0; [].forEach.call(b.querySelectorAll('*'), function (e) { if (!e.children.length && e.textContent.trim()) { var q = e.getBoundingClientRect(); if (q.right > s.right + 1 || q.left < s.left - 1) bad++; } }); return [s.left >= 0 && s.right <= innerWidth + 1 && s.top >= 0 && s.bottom <= innerHeight + 1, b.scrollWidth - b.clientWidth, bad]; };
      var tap = async function (d) { ov.querySelector('#tcd [data-d=' + d + ']').click(); await sleep(250); }, tx = function () { return ov.querySelector('.dbd').textContent; };
      try {
        T.init({ ov: function () { return ov; }, box: function () { return box; }, horse: function () { return JSON.parse(JSON.stringify(H)); }, record: function () { return rec; }, count: function (w) { rec[w ? 'win' : 'lose']++; }, tickets: function () { return 0; }, room: function () { return 5; }, use: function () { return { ok: true, n: 5 }; }, win: function () { log.push('win'); return true; }, pend: function (p) { pend = p; }, pending: function () { return pend; }, se: function () { }, bgm: function (x) { log.push('bgm' + (x ? 1 : 0)); }, onClose: function () { log.push('close'); } });
        // 決まり：同じ くじ 300戦ぶん
        o.vec = (function (D) { var s = 20270101, rng = function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, h = 7;
          for (var i = 0; i < 300; i++) { var ps = [0, 1].map(function (j) { return D.horse({ name: 'ア', coat: '黒', bond: (i * 7 + j * 13) % 41, training: (i * 3 + j * 5) % 21, meters: [[4, 2, 1, 1], [1, 1, 2, 4], [2, 2, 2, 2], [0, 0, 0, 0]][(i + j) % 4] }); }); var E = D.make(ps, rng, 'v' + i), d = D.decide(E), f = D.final(E, [[0, 1], [i % 2]]); h = (Math.imul(h, 31) + d.n[0] * 4096 + d.n[1] * 64 + d.base * 16 + (d.sure ? 8 : 0) + f.win * 4 + (f.flip ? 2 : 0)) >>> 0; } return h; })(T.D);
        T.open(); await sleep(900); o.pick = fits(); var t = tx(); o.words = ['先にゴールした方の勝ち', '部屋を作る', '部屋に入る', 'すぐ対戦', 'お世話トークン5個チケット×1枚', '番号を作る', '番号で入る'].filter(function (w) { return t.indexOf(w) < 0; }); o.net = [ov.querySelector('#tcd [data-d=q]').disabled, /準備中/.test(t)]; await mk('hbattle-pick');
        await tap('join'); o.join = [fits(), ov.querySelectorAll('#tcd [data-k]').length]; await tap('x');
        // テスト用の 相手（つなぐ 部品の かわり）
        var L = { onText: null, onLost: null, close: function () { log.push('closed'); } }, say = function (x, ms) { setTimeout(function () { if (L.onText) L.onText(JSON.stringify(x)); }, ms); }, G = 0; L.send = function (q) { var x = JSON.parse(q); log.push(x.t); if (x.t === 'up') { G = x.g; say({ t: 'rd', g: G }, 200); } };
        T._t.vs = 60000; T._t.solo(L, false); say({ t: 'in', v: T.D.V, g: 'hb', p: { name: 'サシスセソタチツテトナニ', coat: '白', bond: 10, training: 5, meters: [1, 1, 2, 4] } }, 100);
        o.vs = !!(await waitFor(function () { return ov.querySelector('#tcd .vs'); }, 8000)); await sleep(400); o.vsFit = fits(); o.vsText = [/アイウエオカキクケコサシ/.test(tx()), /サシスセソタチツテトナニ/.test(tx()), ov.querySelectorAll('#tcd .hm u.on').length]; await mk('hbattle-vs');
        await tap('race'); var fr = await waitFor(function () { var f = ov.querySelector('#tcdRace iframe'), d = f && f.contentDocument, b = d && d.getElementById('boot'); return b && b.hidden ? f : null; }, 20000); o.race = !!fr;
        if (fr) {
          var d = fr.contentDocument, el = function (i) { return d.getElementById(i); }, errs = []; fr.contentWindow.addEventListener('error', function (e) { errs.push(String(e.message).slice(0, 120)); }); var c = T._m.cur, q = T.D.decide(c.E);
          var bar = el('seriesInfo'), bs = [].map.call(bar.children, function (e) { return e.getBoundingClientRect(); }), br = bar.getBoundingClientRect(); o.bar = [/馬バトル/.test(bar.textContent) && /サシスセソ/.test(bar.textContent), bs.every(function (r) { return r.left >= br.left - 1 && r.right <= br.right + 1; })];
          el('draw').click(); o.drawn = !!(await waitFor(function () { return !el('lineup').hidden; }, 10000)); o.frame = new RegExp('馬番' + q.n[0] + '番').test(d.body.textContent); await sleep(600); await mk('hbattle-draw'); el('lineup').click(); await sleep(400); o.list = [!el('enterRace').hidden, /馬バトル/.test(d.body.textContent)];
          el('enterRace').click(); await sleep(150); var w = el('duelWait'), wr = w.getBoundingClientRect(), top = d.elementFromPoint(wr.left + wr.width / 2, wr.top + wr.height / 2); o.wait = [!w.hidden, w.textContent, top === w]; await mk('hbattle-list');
          o.go = !!(await waitFor(function () { return T._m && T._m.cur && T._m.cur.go; }, 60000)); o.noart = !!(await waitFor(function () { return /読み込めなかったよ/.test(el('raceNotice').textContent); }, 60000)); o.errs = errs.slice(0, 3);
        }
        o.lk = !!(T._m && T._m.cur && T._m.cur.lk); o.back = T.back(); await sleep(200); var a = document.querySelector('#tcdAsk [data-a=y]'); o.ask = !!a; if (a) a.click(); await sleep(700); o.after = [T._p && T._p.s, !ov.querySelector('#tcdRace'), T._m === null]; T.close(); o.closed = !T.isOpen(); o.log = log.filter(function (x) { return ['up', 'go', 'opr', 'bye', 'closed', 'close', 'win', 'bgm1', 'bgm0'].indexOf(x) >= 0; }).join(); o.rec = rec.win + rec.lose; T._t.vs = 0;
      } finally { await rest(); ov.remove(); try { await window.TCRaceAudio.ctx.suspend(); } catch (e) { /* なし */ } }
      return o;
    });
    // 第4.242版：かなキーボードの たしかめ（第4.237版）は やめた：かなキーボードは アプリから 外した（まさちゃん 11/29 00:03「牧場の名前普通に打てるからキーボード消して！」）
    // 第4.238版：アプリが うしろに 行く ときの 音（電源を 切ると「ビヨーン」）：アプリの 知らせ audio（why: resign）で 鳴って いる 音の 出口を すぐ 止める（suspend）・
    //   とぎれが おわった 知らせ（interruption）では 起こさない・active で 起こす（fx.js の TengelAudioWake：本物の iOS の WebKit の AudioContext で たしかめる）
    await step(R, 'audioQuiet', async function () {
      var W = window.TengelAudioWake; if (!W || !window.TengelFx) return { api: false };
      try { TengelFx.prime(); } catch (e) { /* なし */ }
      await sleep(600);
      W.list.forEach(function (q, i) { var c = W._ctx(i); if (q.on && c && c.state !== 'running' && c.resume) { try { c.resume(); } catch (e) { /* なし */ } } });
      await sleep(400);
      var st = function () { return W.list.map(function (q, i) { var c = W._ctx(i); return { name: q.name, state: c ? c.state : null, on: q.on }; }); };
      var out = { api: true, s0: st() };
      // 第4.259版：元栓（fx.js の TAP）：アプリが うしろに 行く とき、出口を 止める 前に 元栓を しめて 音を 0 に して いるか（本物の iOS の WebKit で）。
      //   効果音の 出口に 小さな ためしの 音（330Hz）を 鳴らして、元栓（g）・止めた ときの 元栓（gs）・出口の さいごの 音（analyser に のこる 音：r）を 見る
      var fi = W.list.findIndex(function (q) { return q.name === 'fx'; }), fc = fi >= 0 ? W._ctx(fi) : null, tp = fc && W._tap ? W._tap(fc) : null, an = null, osc = null, og = null;
      var rms = function () { if (!an) return null; var a = new Float32Array(an.fftSize); an.getFloatTimeDomainData(a); var s = 0; for (var i = 0; i < a.length; i++) s += a[i] * a[i]; return +Math.sqrt(s / a.length).toFixed(5); };
      var tg = function (k) { var q = W.taps ? W.taps[fi] : null; return q ? q[k] : null; };
      if (fc && tp) { try { an = fc.createAnalyser(); an.fftSize = 2048; tp.connect(an); osc = fc.createOscillator(); og = fc.createGain(); og.gain.value = 0.2; osc.frequency.value = 330; osc.connect(og); og.connect(fc.destination); osc.start(); } catch (e) { an = null; } }
      await sleep(400);
      // 第4.264版：ためしの 音が 出口に とどく まで 待つ（2.5秒 まで・かかった 時間 r0ms）。run 252 の iPhone は 0.4秒では まだ 音が 0（r0 0：iPad・run 251 は 0.14）
      var r0t = Date.now(); while (an && Date.now() - r0t < 2500 && !(rms() >= 0.02)) await sleep(100);
      out.tap = { has: !!tp, st0: fc ? fc.state : null, r0: rms(), g0: tg('g'), r0ms: Date.now() - r0t + 400 };
      // 第4.243版：止まる・動き出す のは あとから（suspend・resume は 待つ もの）→ 決まった 時間で 1回 見る のでは なく、なる まで 見る（2.5秒・3.5秒 まで）。かかった 時間（t1〜t3）も のこす
      //   （run 218 の iPhone で、止まる のに 0.4秒 より かかって「resign fx:running」→ CHECK に なった：iPad・前の run は OK）
      var waitSt = async function (ok, ms) { var t0 = Date.now(); while (Date.now() - t0 < ms) { if (ok(st())) break; await sleep(100); } return Date.now() - t0; };
      var off = function (s) { return s.every(function (q) { return q.state !== 'running'; }); };
      window.__nativeEvent('audio', { why: 'resign' }); await sleep(60); out.tap.g1 = tg('g'); out.tap.st1 = fc ? fc.state : null;
      out.t1 = await waitSt(off, 2500); out.s1 = st(); out.h1 = W.hushed; await sleep(200); out.tap.r1 = rms(); out.tap.gs = tg('gs');
      window.__nativeEvent('audio', { why: 'interruption' }); await sleep(400); out.t2 = await waitSt(off, 2500); out.s2 = st(); out.h2 = W.hushed;
      window.__nativeEvent('audio', { why: 'active' }); out.t3 = await waitSt(function (s) { return s.every(function (q) { return !q.on || q.state === 'running'; }); }, 3500); await sleep(300); out.s3 = st(); out.h3 = W.hushed;
      out.tap.g3 = tg('g'); out.tap.r3 = rms();
      try { if (osc) osc.stop(); if (og) og.disconnect(); if (tp && an) tp.disconnect(an); } catch (e) { /* なし */ }
      return out;
    });
    // 外への通信（Google のフォントなどがないか）
    R.outside = performance.getEntriesByType('resource').map(function (e) { return e.name; }).filter(function (n) { return !/^tengel:/.test(n); });
    report('1', R);
    await sleep(500);
    sessionStorage.setItem('st1', 'done'); sessionStorage.setItem('st1done', '1');
    location.href = 'manual.html';
  }
  async function manualPage() {
    await loaded(); await sleep(1500);
    var R = { phase: PH, device: DEV, page: 'manual' };
    var imgs = Array.prototype.slice.call(document.images);
    R.top = { title: document.title, imgs: imgs.length, loaded: imgs.filter(function (i) { return i.complete && i.naturalWidth > 0; }).length };
    await mark('manual');
    location.hash = '#ocr'; await sleep(1500);
    var vis = imgs.filter(function (i) { var r = i.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
    R.item = { hash: location.hash, visible: vis.length, visibleLoaded: vis.filter(function (i) { return i.complete && i.naturalWidth > 0; }).length };
    await mark('manual-item');
    R.toApp = (document.querySelector('#toApp') || {}).href || null;
    report('manual', R);
    await sleep(400);
    location.href = './';   // アプリのページを開き直す（tengel://localhost/ → index.html）
  }
  async function backFromManual() {
    await ready();
    var R = { phase: 1, device: DEV, page: 'back' };
    R.basic = basic();
    await mark('back');
    report('back', R);
  }
  async function phase2() {
    await ready();
    var R = { phase: 2, device: DEV };
    R.basic = basic();
    R.persist = { bets: TengelLocal.mem.bets.size, ids: Array.from(TengelLocal.mem.bets.keys()), form: !!localStorage.getItem('tengel.form') };
    await step(R, 'wallet', wallet);
    await step(R, 'clock', clock);      // 第4.191版
    await sleep(2500);
    await step(R, 'autobackup', async function () { var s = await TengelNative.loadBackup(); return s ? { n: (s.bets || []).length, at: s.at } : null; });
    await step(R, 'deleteDB', function () {
      return new Promise(function (res) {
        var q = indexedDB.deleteDatabase('tengel3');
        q.onsuccess = function () { res('ok'); }; q.onerror = function () { res('error ' + q.error); }; q.onblocked = function () { res('blocked'); };
        setTimeout(function () { res('timeout'); }, 8000);
      });
    });
    report('2', R);
  }
  async function phase3() {
    await ready();
    var R = { phase: 3, device: DEV };
    var box = await waitFor(function () { return document.querySelector('#nativeRestore'); }, 20000);
    R.offer = box ? box.innerText : null;
    R.before = { bets: TengelLocal.mem.bets.size, races: TengelLocal.mem.races.size };
    await step(R, 'walletBefore', wallet);   // 保存場所を消したあと：初回の1,500Pはもう出ない（キーチェーンのしるし）
    await mark('offer');
    var yes = document.querySelector('#nativeRestore [data-nr=yes]'); if (yes) yes.click();
    await waitFor(function () { return TengelLocal.mem.bets.size > 0; }, 10000);
    await sleep(800);
    R.after = { bets: TengelLocal.mem.bets.size, ids: Array.from(TengelLocal.mem.bets.keys()), toast: (document.querySelector('#toast') || {}).textContent, offer: !!document.querySelector('#nativeRestore') };
    await step(R, 'walletAfter', wallet);   // 戻すと台帳も戻る
    await mark('restored');
    await sleep(1500);
    await step(R, 'autobackup', async function () { var s = await TengelNative.loadBackup(); return s ? { n: (s.bets || []).length, at: s.at } : null; });
    report('3', R);
    // 外のページへのリンク → アプリの中では開かず、Safariで開く（アプリは裏に回る。CIがスクショで確かめる）
    await sleep(500);
    var before = location.href, a = document.createElement('a');
    a.href = 'https://example.com/'; a.textContent = 'example'; document.body.appendChild(a); a.click();
    await sleep(700);
    report('link', { phase: 3, device: DEV, before: before, after: location.href });
  }
  // 第4.156版：iPad の 広い 窓（Swift Playgrounds の ▶ と 同じ）→ Webの 画面は 390×844（まわりは 黒）・時計の 帯の あきは 0・壁紙は 引きのばさない（--ksk 1）
  async function phase4() {
    await ready();
    var R = { phase: 4, device: DEV };
    R.basic = basic();
    await step(R, 'layout', async function () { var L = await TengelNative.layout(); L.cssTop = getComputedStyle(document.documentElement).getPropertyValue('--top-inset'); L.cssBottom = getComputedStyle(document.documentElement).getPropertyValue('--bottom-inset'); return L; });
    await step(R, 'screen', function () { return { w: screen.width, h: screen.height, iw: innerWidth, ih: innerHeight, dpr: devicePixelRatio, topInset2: document.documentElement.style.getPropertyValue('--top-inset2') }; });
    tab('judge'); await sleep(900);
    await step(R, 'banner', function () { var b = document.querySelector('#ksBnr'); if (!b) return null; var r = b.getBoundingClientRect(); return { hidden: b.hidden, w: r.width, h: r.height, k: b.style.getPropertyValue('--ksk'), ks: document.documentElement.dataset.ks || '' }; });
    await step(R, 'header', function () { var h = document.querySelector('header.top'); if (!h) return null; var r = h.getBoundingClientRect(); return { top: r.top, w: r.width }; });
    await mark('wide-main');
    report('4', R);
  }
  // 第4.169版（まさちゃん 2026/11/14「テスト版のみに全てをリセットできる機能つけて！」）：テスト版の「ぜんぶ リセット」を 本物の WKWebView で 確かめる。
  //   1ページ目（まだ 消して いない＝TengelReset.did() が null）：記録・設定・端末の おぼえを 作る → 設定の「テスト版の道具」→「ぜんぶ リセット」→「リセット する」→ ページが 開き直る
  //   2ページ目（消した あと）：保存場所（IndexedDB）を 消し おわったか・記録 0件・設定なし・端末の おぼえなし・「はじめる」の 画面・「前の記録が見つかったよ」が 出ない・作り直した 保存場所に 書ける
  //   （キーチェーンの しるしは シミュレーターでは 読めない〈error:-34018〉ので ここでは 見ない）
  async function phase5() {
    var RS = window.TengelReset, did = RS && RS.did();
    if (!did) {
      await ready();
      var R = { phase: 5, device: DEV, page: 'before', hasReset: !!RS, test: window.__TEST === true };
      R.basic = basic();
      await step(R, 'seed', async function () {
        await TengelLocal.putBets([{ id: 'st5-bet', date: '2026-11-08', venue: '', r: 9, rname: 'リセットの ためし', n: 14, types: ['馬単'], n1: 8, n2: 4, n3: 6, p1: 3, p2: 1, p3: 2, stake: '600', payout: '0', horses: [],
          rsv: { state: 'done', types: ['馬単'], bets: { '馬単': [[3, 7], [7, 3]] }, result: { p: [[8], [4], [6]] }, fx: 'miss', at: new Date().toISOString() } }]);
        await TengelLocal.putSetting('st5', 'x');
        localStorage.setItem('tengel.st5', '1'); sessionStorage.setItem('st5', '1');
        return true;
      });
      await sleep(2600);   // 自動バックアップ（保存の 1.5秒 あと）
      await step(R, 'before', async function () {
        var s = await TengelNative.loadBackup(), W = window.TengelWallet;
        return { bets: TengelLocal.mem.bets.size, setting: await TengelLocal.getSetting('st5'), ls: Object.keys(localStorage).sort(), ss: Object.keys(sessionStorage).sort(), total: W ? W.total() : null,
          events: W ? W.events().map(function (e) { return e.id + ':' + e.amount; }) : null, backup: s ? { n: (s.bets || []).length, at: s.at || null } : null, gate: window.__gate };
      });
      var lg = document.querySelector('#lgOv [data-lg=ok]'); if (lg) { lg.click(); await sleep(400); }   // ログインボーナスの 窓が 出て いたら とじる
      tab('set'); await sleep(800);
      var b1 = document.querySelector('#setTest [data-test=wipe]');
      R.card = { card: !!document.querySelector('#setTest'), btn: !!b1 };
      if (b1) { b1.click(); await sleep(900); }   // 1回目：まん中に たしかめる 窓（出て から 0.7秒は「リセット する」を 受けない）
      var w = document.querySelector('#testWipe'), bx = w && w.querySelector('.twbox');
      R.confirm = w ? { hidden: w.hidden, text: w.innerText.slice(0, 60), rect: (function (r) { return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; })((bx || w).getBoundingClientRect()), iw: innerWidth, ih: innerHeight,
        z: getComputedStyle(w).zIndex, mark: localStorage.getItem('tengel.wipe') } : null;
      await mark('reset-confirm');
      report('5a', R);
      await sleep(400);
      var go = document.querySelector('#testWipe [data-test=wipego]');
      if (go) go.click();   // 2回目：画面を かくして 開き直す → 2ページ目へ
      else report('5', { phase: 5, device: DEV, page: 'after', failed: 'リセットの ボタンが ない' });
      return;
    }
    var R2 = { phase: 5, device: DEV, page: 'after', did0: JSON.parse(JSON.stringify(did)) };
    await loaded();
    R2.db = await waitFor(function () { var d = window.TengelReset.did(); return d.db !== 'pending' && d.db !== 'blocked' ? d.db : null; }, 20000) || window.TengelReset.did().db;
    await waitFor(function () { return window.TengelLocal; }, 20000);
    await window.TengelLocal.ready.catch(function () {});
    if (window.TengelWallet) await window.TengelWallet.ready;
    await sleep(1500);   // 「前の記録が見つかったよ」が 出る なら この ころ（保存場所が 読めて すぐ）
    var g = document.querySelector('#gate');
    R2.gate = { shown: !!(g && !g.hidden), first: !!document.querySelector('#gateGo'), note: (document.querySelector('#wipeNote') || {}).textContent || null };
    await mark('reset-gate');
    await step(R2, 'after', async function () {
      var s = await TengelNative.loadBackup(), W = window.TengelWallet, st = await TengelLocal.getSetting('st5');
      return { did: window.TengelReset.did(), bets: TengelLocal.mem.bets.size, races: TengelLocal.mem.races.size, memOnly: TengelLocal.memOnly(), setting: st === undefined ? null : st,
        ls: Object.keys(localStorage).sort(), ss: Object.keys(sessionStorage).sort(), total: W ? W.total() : null, events: W ? W.events().map(function (e) { return e.id + ':' + e.amount; }) : null,
        offer: !!document.querySelector('#nativeRestore'), backup: s ? { n: (s.bets || []).length, at: s.at || null, reset: !!s.reset, auto: !!s.auto } : null };
    });
    await step(R2, 'write', async function () { await TengelLocal.putSetting('st5b', 7); return await TengelLocal.getSetting('st5b'); });   // 作り直した 保存場所に 書ける
    window.__gate = await gate(false);
    await sleep(1800);
    R2.main = { gate: window.__gate, tabbar: !!document.querySelector('.tabbar'), login: !!document.querySelector('#lgOv'), offer: !!document.querySelector('#nativeRestore'), total: window.TengelWallet ? window.TengelWallet.total() : null };
    await mark('reset-main');
    await sleep(1800);
    await step(R2, 'backupAfter', async function () { var s = await TengelNative.loadBackup(); return s ? { n: (s.bets || []).length, auto: !!s.auto, reset: !!s.reset, wallet: s.wallet && s.wallet.events ? s.wallet.events.length : 0 } : null; });
    report('5', R2);
  }
  // 馬カードバトルを 自動で 進める（番が 来たら 押す：効果は 使わない・手札の 左から 出す）。対戦が 終わる か ms たつ まで。返り値＝押した 回数 など
  async function cbAuto(ms) {
    var T = window.CBApp._t, t0 = Date.now(), n = 0, kinds = {};
    var click = function (sel) { var e = document.querySelector(sel); if (e && !e.disabled) { e.click(); return true; } return false; };
    while (Date.now() - t0 < ms && !T.ended && T.match) {
      if (T.idle && T.view) {
        var v = T.view, s = v.pend && v.pend.mine ? v.pend.type : v.can.six ? 'six' : v.can.eff ? 'eff' : v.can.set ? ((v.can.x7r || v.can.x7 || v.can.x3) && T.ask ? 'x7' : 'set') : 'wait';
        if (s === 'x7') { if (click('#cbOv .cbask [data-cb=x7no]') || click('#cbOv .cbask [data-cb=p7no]') || click('#cbOv .cbask [data-cb=p3no]')) { n++; kinds.x7 = (kinds.x7 || 0) + 1; } }      // 第4.187版：7 が 4まい・第4.202版：7 が 3まい・3 が 3まい（セットの 前）→ 使わない
        else if (s === 'k' || s === 'm') { if (click('#cbOv [data-cb=' + s + 'skip]')) { n++; kinds[s] = (kinds[s] || 0) + 1; } }
        else if (s === 'rev') { if (click('#cbOv [data-cb=revyes]')) { n++; kinds.rev = (kinds.rev || 0) + 1; } }      // 第4.178版：逆転勝利（1・2 の 効果）を 聞かれたら 使う
        else if (s === 'u5') { if (click('#cbOv [data-cb=u5no]')) { n++; kinds.u5 = (kinds.u5 || 0) + 1; } }      // 第4.183版：4 の 効果で 交換して 5 を 出した → 5 の 効果は 使わない
        else if (s === 'six') { if (click('#cbOv [data-cb=sixno]')) { n++; kinds.six = (kinds.six || 0) + 1; } }      // 第4.190版：ターンの はじめの 6 の 効果 → 使わない
        else if (s === 'eff') { if (click('#cbOv [data-cb=effno]') || click('#cbOv .cbact [data-cb=effback]')) { n++; kinds.eff = (kinds.eff || 0) + 1; } }      // 効果タイム（2人とも セットした あと）：使わない
        else if (s === 'swap' || s === 'set') {
          if (!T.modOn()) click('#cbOv .cbhand .cbc');
          await sleep(120);
          if (click('#cbOv .cbmod [data-cb=' + s + ']')) { n++; kinds[s] = (kinds[s] || 0) + 1; }
        }
      }
      await sleep(150);
    }
    return { clicks: n, kinds: kinds, ended: !!T.ended, ms: Date.now() - t0 };
  }
  // 6回目（部屋を 作る）・7回目（部屋に 入る）：2台の シミュレーターで 対戦
  async function phaseRoom(host) {
    var R = { phase: PH, device: DEV, host: host, room: String(window.__ST_ROOM || ''), evs: [] };
    document.addEventListener('tengel:native', function (e) { var d = e.detail || {}; if (d.name !== 'room') return; var p = d.payload || {}; R.evs.push(p.ev === 'data' ? 'data' : p.ev + ':' + (p.state || p.why || '')); });
    await loaded();
    window.__gate = await gate(false);
    await waitFor(function () { return window.TengelCB && document.querySelector('#cbFab'); }, 20000);
    R.api = typeof window.TengelCB;
    if (!window.TengelCB) { report(String(PH), R); return; }
    R.toy = await openToys(['cb']).catch(function (e) { return String(e); });      // 第4.212版：TENGERカードバトルは おもちゃ（3,000P で 解放）→ 解放ずみに して 開く
    await window.TengelCB.open();
    R.open = !!(await waitFor(function () { return window.CBApp && document.querySelector('#cbOv.on'); }, 20000));
    if (!R.open) { report(String(PH), R); return; }
    window.CBApp._t.speed(0.2);
    if (host) {
      window.CBApp._room = R.room; document.querySelector('#cbOv .cbmenu [data-cb=host]').click(); await sleep(300);
      var sg = document.querySelector('#cbOv .cbroom [data-cb=stkgo]'); R.ruleStep = !!sg; if (sg) sg.click();      // 部屋の 決まり（決戦宝石 あり／なし。第4.327版：参加コインは なくした）→ 部屋を 作る
    }
    else {
      document.querySelector('#cbOv .cbmenu [data-cb=join]').click(); await sleep(300);
      for (var i = 0; i < R.room.length; i++) { var k = document.querySelector('#cbOv .cbkeys [data-key="' + R.room.charAt(i) + '"]'); if (k) k.click(); await sleep(80); }
      var go = document.querySelector('#cbOv .cbkeys [data-key=go]'); R.go = !!(go && !go.disabled); if (go) go.click();
    }
    await sleep(500);
    R.shown = (document.querySelector('#cbOv .cbroom .num') || {}).textContent || '';
    R.connected = !!(await waitFor(function () { return window.CBApp._t.screen === 'game' && window.CBApp._t.view ? true : null; }, 360000));      // 第4.190版：2分 → 4分（run 157 の macOS 26 は iPad が つながるのに 2分 より かかった）・第4.254版：4分 → 6分（run 233 の macOS 26 は 部屋を 作った iPhone が 4分で あきらめた あとに iPad が つながった：対戦は 最後まで 行った）
    R.screen = window.CBApp._t.screen;
    if (!R.connected) { R.text = ((document.querySelector('#cbOv .cbroom') || {}).textContent || '').slice(0, 240); R.evs = R.evs.slice(0, 60); report(String(PH), R); return; }
    R.kind = window.CBApp._t.match ? window.CBApp._t.match.kind : null;
    R.auto = await cbAuto(150000);
    var v = window.CBApp._t.view; R.res = v ? v.res : null; R.wins = v ? [v.my.wins, v.op.wins] : null; R.discard = v ? v.discard.length : null; R.early = v ? v.early || 0 : null;
    R.gift = await waitFor(function () { var e = document.querySelector('#cbOv .cbend .gift'); return e && e.textContent.length > 3 ? e.textContent : null; }, 15000);
    R.gone = (document.querySelector('#cbOv .cbend .gift2') || {}).textContent || '';      // 第4.266版：相手が 先に 部屋を 出た ときの 一言（結果の 画面は 出る）
    try { var rs = await TengelNative.call('room', { op: 'state' }); R.alive = rs && typeof rs.alive === 'number' ? rs.alive : null; } catch (e) { R.alive = 'err'; }      // 第4.266版：つながって いる 間の 合図（1秒ごと）が 届いた 数（Room.swift）
    R.evs = R.evs.filter(function (x) { return x !== 'data'; }).concat(['data×' + R.evs.filter(function (x) { return x === 'data'; }).length]);
    report(String(PH), R);
  }
  // 第4.260版：フレンド（Friend.swift：近くの iPhone と 直接）。カードバトルの 部屋の あと、同じ 2台で「フレンドを追加」→ 申しこみ → 「フレンドになる」→
  //   近況（見せる 項目を ぜんぶ オン）が 2人とも 届く → 2人とも「近くのフレンドの近況を更新する」→ もう一度 届く。報告は report-6f／7f（4分 まで）
  async function phaseFriend(host) {
    var F = { phase: PH, device: DEV, host: host, evs: [], t0: Date.now() };
    document.addEventListener('tengel:native', function (e) { var d = e.detail || {}; if (d.name !== 'friend') return; var p = d.payload || {}; if (F.evs.length < 80) F.evs.push(p.ev === 'data' ? 'data' : p.ev + ':' + (p.state || p.why || (p.info && p.info.k) || '')); });
    try { if (window.CBApp && window.CBApp.close) window.CBApp.close(); } catch (e) { /* なし */ }
    await sleep(800);
    var TF = window.TengelFriend; F.api = typeof TF;
    if (!TF) { report(PH + 'f', F); return; }
    var S = TF._t.S; S.me.name = host ? 'あいふぉん' : 'あいぱっど'; Object.keys(S.show).forEach(function (k) { S.show[k] = true; });
    // 第4.272版（run 263）：名前が あると フレンドの 画面を 開いた ときに ネットの フレンドが 自分から 始まる（コードが ランダムに なる・近くの 交換で ネットでも つながる）→
    //   ここ（近くの フレンド）は 前と 同じく ネットなしで ためす（「やめた」しるし stop。phaseServer で はずして 自分から 始まる のを ためす）
    if (S.net) S.net.stop = true;
    S.rules = 0;      // 第4.318版：名前が あって フレンドの決まりに まだ 同意して いない（前の 版から 来た 人と 同じ）→ 開いた ときに 決まりの 窓
    try { localStorage.setItem('tengel.friend', JSON.stringify(S)); } catch (e) { /* なし */ }
    F.pill = !!document.getElementById('frBtn');
    TF.open(); await sleep(400);
    F.ov = !!document.getElementById('frOv');
    var rw = document.querySelector('#frOv #frRule'), rok = rw && rw.querySelector('[data-fr=rulesok]');
    F.rulesBox = !!(rw && !rw.hidden && rok && rw.querySelectorAll('li').length === 4);
    if (rok) rok.click();
    await sleep(300);
    F.rulesOk = TF._t.S.rules >= 1 && !!(rw && rw.hidden);
    // 第4.272版：サーバーが ある ときの「近くの人とフレンドになる」は「その他」の 中（押して 開いてから）
    var add = document.querySelector('#frOv [data-fr=add]');
    if (!add) { var mo = document.querySelector('#frOv [data-fr=more]'); F.more = !!mo; if (mo) mo.click(); await sleep(300); add = document.querySelector('#frOv [data-fr=add]'); }
    F.addBtn = !!add; if (add) add.click(); await sleep(300);
    F.look = !!TF._t.P.look;
    var dl = Date.now() + 150000;
    if (host) { var rq = await waitFor(function () { return document.querySelector('#frOv [data-fr=req]:not([disabled])'); }, 120000); F.found = !!rq; if (rq) rq.click(); }
    else { var ok = await waitFor(function () { return document.querySelector('#frOv [data-fr=askok]'); }, 120000); F.asked = !!ok; if (ok) ok.click(); }
    F.reg = !!(await waitFor(function () { var s = TF._t.S; return s.friends.length === 1 && s.friends[0].snap ? true : null; }, Math.max(5000, dl - Date.now())));
    var f0 = TF._t.S.friends[0] || null;
    F.friend = f0 ? { name: f0.name, keys: f0.snap ? Object.keys(f0.snap).sort() : [], up1: f0.up } : null;
    F.msReg = Date.now() - F.t0;
    // 第4.322版（run 338）：自分に 近況が 届いた すぐ あと（0.1秒）に「追加をおわる」を 押すと、まだ 相手へ 向かって いる 自分の 近況が 切れて、相手だけ 登録できない ことが あった。
    //   第4.323版：アプリの 方を 直した（friend.js の radio：交換が おわる まで 待って から 止める）→ ここは 前と 同じ「すぐ 押す」に もどして、2台とも 登録できる ことを 見る
    F.early = TF._t.P.conn !== null;      // 押した とき まだ 交換の 途中だった か
    var off = document.querySelector('#frOv [data-fr=addoff]'); if (off) off.click();
    F.fin = !!(await waitFor(function () { return TF._t.P.conn === null; }, 10000)); await sleep(500);
    // 第4.267版：近くの 近況の 更新（「近くのフレンドの近況を更新する」・合図）は なくした → 追加を おわったら 無線を 止める（知らせない・さがさない）・ボタンも ない
    F.off = TF._t.P.on === false; F.sweepBtn = !!document.querySelector('#frOv [data-fr=sweep]');
    await sleep(3000); F.off2 = TF._t.P.on === false && !F.evs.slice(-6).some(function (x) { return x === 'peer:fb'; });
    F.text = ((document.querySelector('#frOv .frmsg') || {}).textContent || '').slice(0, 120);
    F.evs = F.evs.slice(0, 60);
    report(PH + 'f', F);
    try { TF.close(); } catch (e) { /* なし */ }
  }
  // 第4.262版：ネットの フレンド（Server.swift：本物の Firebase）。フレンドの あと、同じ 2台で：2台とも「ネットのフレンドを始める」→ iPad が iPhone の フレンドコード
  //   （run.sh が 決めた window.__ST_CODE：iPhone は この コードで 作る）で 申請 → iPhone が「フレンドになる」→ 2台とも 近くの フレンドに ネットでも つながる（2人の 鍵の しるし）→
  //   近況が サーバーから 届く → 2台とも「ネットのフレンドを やめる」（サーバーの データと アカウントを 消す：本物の サーバーに テストの データを 残さない）。報告は report-6s／7s
  //   つなぐ 先（srv.json）が ない ビルド（GitHub の 秘密 TENGEL_SRV が ない）は skip。報告に 番号・コードは 書かない（結果は 公開の ブランチ）
  async function phaseServer(host) {
    var R = { phase: PH, device: DEV, host: host, t0: Date.now() };
    var TF = window.TengelFriend, NET = TF && TF._t.net;
    R.api = !!NET;
    if (!NET) { report(PH + 's', R); return; }
    await waitFor(function () { return NET.N.avail !== null ? true : null; }, 15000);
    R.avail = NET.N.avail === true;
    if (!R.avail) { R.skip = 'no srv.json'; report(PH + 's', R); return; }
    var code = String(window.__ST_CODE || '');
    if (host && code) window.FriendCore.newCode = function () { return code; };
    // 第4.272版：名前が あれば フレンドの 画面を 開くと 自分から 始まる（ボタンなし）。phaseFriend の「やめた」しるしを はずして 開く
    if (TF._t.S.net) TF._t.S.net.stop = false;
    TF.open(); await sleep(500);
    R.on = !!(await waitFor(function () { var n = TF._t.S.net; return n.on && n.code ? true : null; }, 30000));
    R.self = R.on;      // 自分から 始まった（ボタンを 押さずに）
    if (!R.on) { var st = document.querySelector('#frOv [data-fn=start]'); R.startBtn = !!st; if (st) st.click(); R.on = !!(await waitFor(function () { var n = TF._t.S.net; return n.on && n.code ? true : null; }, 60000)); }
    R.code = host ? TF._t.S.net.code === code : !!TF._t.S.net.code; R.msStart = Date.now() - R.t0;
    if (!R.on) { R.why = NET.N.msg; report(PH + 's', R); return; }
    var dl = Date.now() + 240000;
    if (!host) {
      R.tries = 0;
      while (Date.now() < dl && !TF._t.S.net.outbox.length) {
        R.tries++; NET.input(code); var sb = document.querySelector('#frOv [data-fn=send]'); if (sb && !sb.disabled) sb.click();
        await sleep(300); await waitFor(function () { return !NET.N.busy ? true : null; }, 30000);
        if (TF._t.S.net.outbox.length) break;
        R.lastMsg = NET.N.msg; await sleep(3000);
      }
      R.sent = TF._t.S.net.outbox.length === 1; R.msSent = Date.now() - R.t0;
    } else {
      // 第4.262版（run 248）：2台は phaseFriend で 近くの フレンドに なって いる → 近くで 番号（u）を 受けとって いれば 申請は 自動で 許可される（auto：届いた 申請には 出ない）
      var q = null, lk = function () { var f = TF._t.S.friends[0]; return !!(f && f.u); };
      while (Date.now() < dl && !q && !lk()) { await NET.full('btn'); q = TF._t.S.net.inbox[0] || null; if (!q && !lk()) await sleep(4000); }
      R.got = !!q; R.auto = !q && lk(); R.msGot = Date.now() - R.t0;
      if (q) { await sleep(300); var ok = document.querySelector('#frOv [data-fn=ok][data-u="' + q.f + '"]'); R.okBtn = !!ok; if (ok) ok.click(); }
    }
    R.linked = !!(await waitFor(function () { var f = TF._t.S.friends[0]; return f && f.u ? true : null; }, 6000));
    while (Date.now() < dl && !R.linked) { await NET.full('btn'); await sleep(4000); R.linked = !!(TF._t.S.friends[0] && TF._t.S.friends[0].u); }
    var f0 = TF._t.S.friends[0] || null;
    R.friends = TF._t.S.friends.length; R.keys = !!(f0 && f0.bk); R.snapKeys = f0 && f0.snap ? Object.keys(f0.snap).filter(function (k) { return k !== 'u' && k !== 'lp'; }).sort() : [];
    R.msLink = Date.now() - R.t0;
    if (R.linked) {
      // 相手の 近況（pub）を 本物の サーバーから 読めたか（pubN：読めた 人数。更新中で 読めない ときは もう一度）
      R.pubN = -1;
      for (var k = 0; k < 4 && R.pubN < 1; k++) { await sleep(2500); var rs = await NET.full('btn'); if (rs) R.pubN = rs.n; }
      R.syncMsg = NET.N.msg; R.netFriends = TF._t.S.friends.filter(function (f) { return f.u; }).length;
    }
    await sleep(host ? 25000 : 35000);      // 相手も つながる まで 待ってから 片づける
    NET.click({ dataset: { fn: 'quit2' } });
    R.quit = !!(await waitFor(function () { return !TF._t.S.net.on ? true : null; }, 60000));
    R.quitMsg = NET.N.msg; R.after = TF._t.S.friends.length; R.ms = Date.now() - R.t0;
    report(PH + 's', R);
    try { TF.close(); } catch (e) { /* なし */ }
  }
  // 第4.335版：まとめてデータを作成の Excel：雛形（bulk_template.xlsx）・小さい Excel（2レース・2行目の 日付と R と 馬場は 空）・自分で ほどく 所（1回目と 8回目で 使う）
  function xlBytes() { var b = atob('UEsDBBQAAAAIAAAAIV6zD1kjnQAAAPQAAAAPAAAAeGwvd29ya2Jvb2sueG1sjY8xDoMwEAS/Yt0DMKRIgTAoUhqe4cARLHw+dOckPD8ShD7Vaoqd1TbdRtG8UTRwclAVJXRt82FZHsyL2SgmdTDnvNbW6jAjeS14xbRRnFjIZy1YnlZXQT/qjJgp2ktZXi35kOAw1PKPg6cpDHjn4UWY8iERjD4HTjqHVaFt9gX9pUme0MENzI796KACI3UYHUg/VmDbxp4Ne55qv1BLAwQUAAAACAAAACFe9o1lO4cAAAC6AAAAGgAAAHhsL19yZWxzL3dvcmtib29rLnhtbC5yZWxzVc49DoMwDEDhq0Q+QBw6dKgIzKwVF4jAJYj8yY5oevtKncr0tk+vH1sM6iSWPScLnTYwDv2Tgqt7TuL3IqrFkMSCr7U8EGXxFJ3oXCi1GF6Zo6uiM29Y3HK4jfBmzB3534CrqabVAk9rB2r+FLLQQM2ON6oW3pkP8URV8JdOtxgAhx4vV8MXUEsDBBQAAAAIAAAAIV4ovDaJdQEAAE0EAAAYAAAAeGwvd29ya3NoZWV0cy9zaGVldDEueG1sdZTdSsMwGIZvpeQCmv5sZUiaofvfoV5BmdUV22YkYdvhTkV2KA5kMBQ9UvRA8EC8m3Xau5Ctsaxdchbe732+vMmXFtWnUaiNfcoCErvA1A1Qx2hC6BUb+j7XplEYMxcMOR8dQcgGQz/ymE5GfjyNwgtCI48zndBLyEbU9853UBRCyzAcGHlBDDDaaU2PexhRMtGoC0yA0WC7ODaBxl0QxGEQ+2ecAowChhHHm7un9dcCQY4R3CpwIIgTFXEqMTdU5vT5JVl9SIimivj9XKb3DxKipdxj9bq5fZcQbRWRzBfJzdJcf88lVEdF2ensMZkvFFhXhZk/y5nE31P5Lbm/r4x14IeUTPInYOVPYLsa44pj12oIjvdHnVXMotqwVBO6fpMNVDSpGEaxT0sUrKLczmRLL23bEfaaXi0WutKUPXGqotoXzXO1cCX2/5U07aylc5BZFEpt25lsH2TOdKckd4W9lNiWnaOfqdVSYrj3TcP8Z4H/AFBLAQIUAxQAAAAIAAAAIV6zD1kjnQAAAPQAAAAPAAAAAAAAAAAAAACAAQAAAAB4bC93b3JrYm9vay54bWxQSwECFAMUAAAACAAAACFe9o1lO4cAAAC6AAAAGgAAAAAAAAAAAAAAgAHKAAAAeGwvX3JlbHMvd29ya2Jvb2sueG1sLnJlbHNQSwECFAMUAAAACAAAACFeKLw2iXUBAABNBAAAGAAAAAAAAAAAAAAAgAGJAQAAeGwvd29ya3NoZWV0cy9zaGVldDEueG1sUEsFBgAAAAADAAMAywAAADQDAAAAAA=='), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  async function excelStep() { var G = window.TengelBulkGrid;
    var r = await fetch('bulk_template.xlsx'), u = new Uint8Array(await r.arrayBuffer()), dv = new DataView(u.buffer), old = true, why = '', same = 0, parts = 0;
    try { await G.read(new File([u], 'template.xlsx')); } catch (e) { why = String(e.message || e).slice(0, 16); }
    try { old = (await fetch('mother_template.xlsx')).ok; } catch (e) { old = false; }
    for (var e = u.length - 22; e >= 0 && dv.getUint32(e, true) !== 0x06054b50; e--) { /* 終わりの しるし */ }
    for (var k = 0, at = dv.getUint32(e + 16, true), n = dv.getUint16(e + 10, true); k < n; k++) {
      var cs = dv.getUint32(at + 20, true), us = dv.getUint32(at + 24, true), lo = dv.getUint32(at + 42, true), st = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true), raw = u.subarray(st, st + cs); parts++;
      var a = G.inflate(raw, us), b = typeof DecompressionStream === 'function' ? new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()) : a;
      if (a.length === us && b.length === us && a.every(function (x, i) { return x === b[i]; })) same++;
      at += 46 + dv.getUint16(at + 28, true) + dv.getUint16(at + 30, true) + dv.getUint16(at + 32, true); }
    var g = await G.read(new File([xlBytes()], 'a.xlsx')), P = G.parse(g.rows).filter(function (x) { return !x.empty; }).map(function (x) { return x.rec.date + ' ' + x.rec.r + 'R ' + x.rec.baba + ' ' + x.rec.p1 + '-' + x.rec.p2 + '-' + x.rec.p3 + (x.errs.length ? ' NG' : ''); });
    return { ok: r.ok && u.length > 20000 && u[0] === 80 && why.indexOf('レースの行が見つからなかった') === 0 && !old && same === parts && parts > 5 && P.join() === '2027-01-01 1R 良 1-4-2,2027-01-01 2R 良 3-1-5' && G.ROWS === 10 && G.MAXP === 100 && !!document.getElementById('bgOpenBtn'),
      bytes: u.length, blank: why, same: same + '/' + parts, ds: typeof DecompressionStream, rows: P, maxp: G.MAXP, share: typeof TengelNative.shareData === 'function' }; }
  // 本物の 画面で：表を 開く → ファイルを 渡す → 2レースが 欄に 入る（写真 bulk-xl）
  async function excelScreen() {
    var G = window.TengelBulkGrid, q = function (s) { return document.querySelector(s); }; try { localStorage.removeItem('tengel.bulkgrid'); } catch (e) { /* なし */ }
    for (var t = 0; t < 8; t++) { var lg = q('#lgOv [data-lg=ok]'); if (lg) { lg.click(); await sleep(500); break; } await sleep(250); }      // はじめて 開いた ときは ログインボーナスの 窓が 出る → 先に とじる
    G.open(); await sleep(500); await G.file(new File([xlBytes()], 'レース.xlsx')); await waitFor(function () { return q('#bgXlMsg .bgxlm') && !q('#bgXlMsg .spin') ? 1 : 0; }, 8000);
    var v = function (i, k) { var e = q('#bgBody [data-i="' + i + '"][data-k="' + k + '"]'); return e ? e.value : null; }, b = q('#bgBody');
    var o = { msg: ((q('#bgXlMsg') || {}).innerText || '').slice(0, 40), sum: (q('#bgSum') || {}).textContent, okRows: document.querySelectorAll('#bgBody tr.bgrow.ok').length, row: ['d', 'r', 'b', 'dist', 'n', 't1', 's1', 'p1', 'p2', 'p3'].map(function (k) { return v(0, k); }).join(),
      btns: Array.from(document.querySelectorAll('.bgxl .btn')).map(function (e) { var r = e.getBoundingClientRect(); return e.innerText.trim() + ':' + Math.round(r.width) + 'x' + Math.round(r.height) + (e.scrollWidth > e.clientWidth + 1 ? ':over' : ''); }), wide: b.scrollWidth - b.clientWidth };
    await sleep(600); await mark('bulk-xl'); G.close(); try { localStorage.removeItem('tengel.bulkgrid'); } catch (e) { /* なし */ }
    return o;
  }
  // 8回目（第4.332版）：素材の 箱（pk_*.bin・目次 pack.json：ios/appbox.py が 作り、AppFiles.swift の AppPack が 中の その 所を わたす）が、本物の WKWebView で 1つずつの ファイルと 同じに 読めるか
  //   ぜんぶの 素材＝箱の その 所と 1バイトも 同じ・長さ・種類／一部分（Range：動画の 読み方）＝206 と 中身／絵・動画・音・字が ほどける
  async function phasePack() {
    await ready(); await sleep(600);
    var R = { phase: 8, device: DEV }, t0 = Date.now(), L = await (await fetch('pack.json', { cache: 'no-store' })).json(), F = L.f, N = Object.keys(F), B = [], bad = [], i;
    var get = async function (n, h) { var r = await fetch(n, { cache: 'no-store', headers: h || {} }); return { s: r.status, t: r.headers.get('content-type') || '', c: r.headers.get('content-range') || '', b: new Uint8Array(await r.arrayBuffer()) }; };
    var same = function (a, b) { if (a.length !== b.length) return false; for (var k = 0; k < a.length; k++) if (a[k] !== b[k]) return false; return true; };
    for (i = 0; i < L.p.length; i++) { var x = await get(L.p[i]); if (x.s !== 200) bad.push(L.p[i] + ':' + x.s); B.push(x.b); }
    R.boxes = L.p.length; R.files = N.length; R.bytes = B.reduce(function (q, b) { return q + b.length; }, 0);
    for (i = 0; i < N.length; i++) { var e = F[N[i]], g = await get(N[i]); if (g.s !== 200 || !same(g.b, B[e[0]].subarray(e[1], e[1] + e[2]))) bad.push(N[i] + ':' + g.s + ':' + g.b.length); }
    R.bad = bad.slice(0, 12); R.nbad = bad.length; R.ms = Date.now() - t0;
    var ext = function (x) { return N.filter(function (n) { return n.split('.').pop() === x; }); };
    await step(R, 'range', async function () {
      var n = ext('mp4').concat(ext('m4a'), ext('webp'))[0], e = F[n], w = B[e[0]].subarray(e[1], e[1] + e[2]), o = { n: n };
      var a = await get(n, { Range: 'bytes=10-29' }), b = await get(n, { Range: 'bytes=-16' }), c = await get(n, { Range: 'bytes=' + (e[2] - 40) + '-' }), d = await get(n, { Range: 'bytes=0-1' });
      o.s = [a.s, b.s, c.s, d.s]; o.same = [same(a.b, w.subarray(10, 30)), same(b.b, w.subarray(e[2] - 16)), same(c.b, w.subarray(e[2] - 40)), same(d.b, w.subarray(0, 2))]; o.c = a.c === 'bytes 10-29/' + e[2]; return o;
    });
    await step(R, 'img', async function () {
      var W = ext('webp').concat(ext('svg'), ext('jpg')), ok = 0, ng = [], el = []; for (var k = 0; k < W.length; k++) { var im = new Image(); im.src = W[k]; try { await im.decode(); } catch (x) { /* 下で 数える */ } if (im.naturalWidth > 0) { ok++; el.push(im); } else ng.push(W[k]); }
      window.__pkImgs = el; return { n: W.length, ok: ok, ng: ng.slice(0, 6) };
    });
    await step(R, 'video', async function () {
      var V = ext('mp4').slice(0, 2), o = []; for (var k = 0; k < V.length; k++) { var v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = V[k]; v.load(); var q = await waitFor(function () { return v.readyState >= 2 || v.error ? 1 : 0; }, 12000); o.push([v.videoWidth, v.videoHeight, v.error ? v.error.code : 0, !!q]); }
      return o;
    });
    await step(R, 'audio', async function () {
      var A = ext('m4a').concat(ext('mp3')).slice(0, 3), C = new (window.AudioContext || window.webkitAudioContext)(), o = []; for (var k = 0; k < A.length; k++) { var d = await get(A[k]); var z = await new Promise(function (r) { C.decodeAudioData(d.b.buffer.slice(0), r, function () { r(null); }); }); o.push(z ? Math.round(z.duration * 100) / 100 : 0); }
      try { C.close(); } catch (x) { /* なし */ } return o;
    });
    await step(R, 'font', async function () { var l = await document.fonts.load('700 20px "BIZ UDPGothic"', 'テンゲル'); return [l.length, document.fonts.check('700 20px "BIZ UDPGothic"', 'テンゲル')]; });
    var bx = document.createElement('div'); bx.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#16203d;color:#fff;font:700 20px "BIZ UDPGothic",sans-serif;padding:70px 14px 14px;overflow:hidden';
    bx.textContent = '箱 ' + R.boxes + '・素材 ' + R.files + '・ちがう ' + R.nbad; var gr = document.createElement('div'); gr.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-top:12px';
    (window.__pkImgs || []).slice(0, 24).forEach(function (m) { m.style.cssText = 'width:84px;height:84px;object-fit:cover;background:#fff'; gr.appendChild(m); }); bx.appendChild(gr); document.body.appendChild(bx); await sleep(700);
    await mark('pack-img'); bx.remove();
    await step(R, 'excel', excelStep); await step(R, 'excelUi', excelScreen);      // 第4.335版
    report('8', R);
  }
  var run = isManual ? manualPage : PH === 2 ? phase2 : PH === 3 ? phase3 : PH === 4 ? phase4 : PH === 8 ? phasePack : PH === 5 ? phase5 : PH === 6 ? function () { return phaseRoom(true).then(function () { return phaseFriend(true); }).then(function () { return phaseServer(true); }); } : PH === 7 ? function () { return phaseRoom(false).then(function () { return phaseFriend(false); }).then(function () { return phaseServer(false); }); } : phase1;
  run().catch(function (e) { report('crash-' + (isManual ? 'manual' : PH), { phase: PH, device: DEV, exception: String(e && (e.stack || e.message || e)) }); });
})();
