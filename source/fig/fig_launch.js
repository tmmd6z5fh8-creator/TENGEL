// 思い出フィギュアの 入口（App Store版だけ・index.html の 中に 入る 小さい 部分）：第4.134版（まさちゃん 2026/11/09）
//   ・記録タブの「思い出のレース」の 欄の ボタン（src.html の memTopHTML・memBtnsHTML）が TengelFig.booth()／make({ race }) を よぶ
//   ・第4.138版（11/10 09:45 まさちゃん「思い出フィギュアの、アイコンその下の青丸のところに入れて！ 両方タップしたら、それぞれのページに飛ぶように！」
//     09:55「思い出フィギュアのアイコンタップすると、フィギュアブースに飛んで！フィギュアブースからもフィギュアを作る、ができるようにして！」）：
//     どの タブでも 右上の トレーニングセンターの ボタンの 下に 丸い ボタン（#figFab・絵 fg_icon.webp＝まさちゃんの アイコン・下に 名前「思い出フィギュア」）→ 押すと フィギュアブース
//     （ブースの 下に「＋ フィギュアを作る」：fig_app.js の footBooth）。列と ボタンの 形は tc/tc_launch.js の TengelFab.add（index.html では tc_launch.js が 先）
//     第4.176版（11/16 00:47「①トレーニングセンター ②推し馬 ③カードバトル ④思い出フィギュア」）：列の いちばん 下（order 3：カードバトルの すぐ 下）
//   ・押した ときに fig_bundle.js（3D の 描画・ブース・部屋・作る 画面）を 読む。形と 絵は build_ios.py が Resources/ に 入れる（リポジトリには 入れない）
(function () {
  'use strict';
  if (!window.__NATIVE) return;
  var loading = null, fab = null;
  // 第4.140版：alert() は アプリの 中で 出ない → 画面の お知らせ（下の 黒い 札）
  function note(m) { try { var t = document.getElementById('toast'); if (t) { t.textContent = m; t.hidden = false; clearTimeout(t._tc); t._tc = setTimeout(function () { t.hidden = true; }, 4200); } } catch (e) { /* なし */ } }
  function load() {
    if (window.FigApp) return Promise.resolve();
    if (!loading) loading = new Promise(function (ok, ng) { var s = document.createElement('script'); s.src = 'fig_bundle.js'; s.onload = function () { ok(); }; s.onerror = function () { loading = null; ng(new Error('load')); }; document.head.appendChild(s); });
    return loading;
  }
  function go(fn, opt) {
    if (fab) fab.disabled = true;
    return load().then(function () { return window.FigApp[fn](opt || {}); }).catch(function () { note('思い出フィギュアを 読みこめなかったよ。もう一度 押してね'); }).then(function (r) { if (fab) fab.disabled = false; return r; });
  }
  window.TengelFig = {
    booth: function (opt) { return go('booth', opt); },
    make: function (opt) { return go('make', opt); },
    // 第4.260版：フレンドの フィギュアを 3D で 見る だけ（friend.js から：{ n, info, who }）
    view: function (opt) { return go('view', opt); }
  };
  // ---------- 右上の 丸い ボタン（トレーニングセンターの 下・絵＋下に 名前「思い出フィギュア」）：列と ボタンの 形は tc/tc_launch.js の TengelFab（先に 読まれる）----------
  // 第4.252版（まさちゃん 2026/11/30 08:40「②思い出フィギュアは、思い出レースを最初の1回記録すると解放にして！タップするとその説明も出してあげて！」）：
  //   鍵の しくみは tc/tc_launch.js の TengelFirst（しるし localStorage 'tengel.first'）。鍵の 間は 丸の 右上に 🔒・押すと 説明（記録タブを開く／閉じる）。
  //   解放：思い出の レースを 記録した（src.html の 'tengel:mem' の set）→ 知らせ つき／記録を 読んだ（'tengel:mem' の boot）・ポイントの 台帳を 読んだ（'tengel:wallet'）ときに
  //   思い出の レースが ある・フィギュアを 作った ことが ある → 知らせ なし（前の 版から 使って いる 人）
  var FT = function () { return window.TengelFirst || null; };
  function locked() { var F = FT(); return !!F && !F.has('fig'); }
  function paint() {
    if (!fab) return; var F = FT(), lk = locked(); if (F) F.lock(fab, lk);
    var a = lk ? '思い出フィギュア（まだ 使えないよ：思い出の レースを 1回 記録すると 解放。押すと 説明）' : '思い出フィギュア（押すと フィギュアブースを 開くよ）';
    if (fab.getAttribute('aria-label') !== a) fab.setAttribute('aria-label', a);
  }
  function had() {      // 前から 使って いる：思い出の レースが ある・フィギュアを 作った ことが ある
    try { if (window.TengelMem && window.TengelMem.list().length) return true; } catch (e) { /* なし */ }
    try { var W = window.TengelWallet; if (W && W.fig && W.fig.items().length) return true; } catch (e) { /* なし */ }
    return false;
  }
  function first(e) {
    var F = FT(); if (!F || F.has('fig')) { paint(); return; }
    var d = (e && e.detail) || {};
    if (d.set) F.set('fig', false); else if (had()) F.set('fig', true);
    paint();
  }
  function boot() {
    if (document.getElementById('figFab') || !window.TengelFab) return;
    fab = window.TengelFab.add({ id: 'figFab', order: 3, name: ['思い出', 'フィギュア'], aria: '思い出フィギュア（押すと フィギュアブースを 開くよ）', img: 'fg_icon.webp', fb: ['思い出', '#1B1F4A', '#E2B33C', '#FFE6A0'],
      tap: function () { if (locked()) { FT().ask('fig'); return; } window.TengelFig.booth(); } });      // 第4.252版：鍵の 間は 説明
    first();
    document.addEventListener('tengel:mem', first);          // 思い出の レースを 記録した（set）・記録を 読んだ（boot）
    document.addEventListener('tengel:wallet', first);       // ポイントの 台帳を 読んだ（作った フィギュア）
    document.addEventListener('tengel:first', paint);
    try { Promise.resolve(window.TengelWallet && window.TengelWallet.ready).then(function () { first(); }, function () { /* なし */ }); } catch (e) { /* なし */ }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
