// 第4.279版（App Store版だけ）：丸い レンズ（ルーペ）を 出さない
//   まさちゃん 2026/12/09 08:51「あとこのダブルタップしてズームの機能は、もう無くなってるかな？」（お世話チャレンジの 画面で 丸い レンズが 出た 写真）
//   iPhone の WebKit の 不具合：字を 選べない 所（user-select:none）でも「タップ → すぐ もう1回 さわって そのまま」で 丸い レンズが 出る
//   （WebKit のバグ 296492。直した 版の iOS は まだ 出て いない）。CSS では 止められない ので、さわった 時に 止める：
//   ・前の タップ（動かさずに はなした）から 0.4秒 以内に、近い 所（40px 以内）を また さわった とき だけ、その タッチの ふだんの 動き（レンズ・スクロール・クリック）を 止める
//   ・止めた タッチが 動かずに はなれたら、クリックは ここで 出す（すばやい 連打：テンキー・ボタンも 今までどおり 入る）
//   ・ポインターの 動き（pointerdown など：お世話チャレンジの 台・ゲームの 画面）は 止めない（ブラウザは タッチを 止めても ポインターは 出す）
//   ・入力欄・字を 選べる 所（判定の 全文 pre・編集できる 所）・動画は さわらない（レンズで 字を 選べる まま）
(function () {
  'use strict';
  if (window.__loupeGuard || !('ontouchstart' in window)) return;
  window.__loupeGuard = true;
  var GAP = 400, NEAR = 40, MOVE = 10;
  var FREE = 'input,textarea,select,video,audio,pre,pre *,[contenteditable],[contenteditable] *';
  var cur = null, last = null, held = null;      // cur：今の タッチ・last：前の タップ（時刻・場所）・held：今 止めて いる タッチ
  var free = function (t) { return !!(t && t.closest && t.closest(FREE)); };
  var far = function (a, b, d) { return Math.abs(a.clientX - b.x) > d || Math.abs(a.clientY - b.y) > d; };
  document.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) { cur = held = last = null; return; }
    var t = e.touches[0], now = Date.now();
    cur = { id: t.identifier, x: t.clientX, y: t.clientY, moved: false };
    held = null;
    if (last && now - last.t < GAP && !far(t, last, NEAR) && !free(e.target) && e.cancelable) {
      e.preventDefault(); held = cur;
    }
  }, { capture: true, passive: false });
  document.addEventListener('touchmove', function (e) {
    if (!cur) return;
    for (var i = 0; i < e.changedTouches.length; i++) { var t = e.changedTouches[i]; if (t.identifier === cur.id && far(t, cur, MOVE)) cur.moved = true; }
  }, { capture: true, passive: true });
  document.addEventListener('touchcancel', function () { cur = held = last = null; }, { capture: true, passive: true });
  document.addEventListener('touchend', function (e) {
    var t = null;
    for (var i = 0; i < e.changedTouches.length; i++) if (cur && e.changedTouches[i].identifier === cur.id) t = e.changedTouches[i];
    if (!t) return;
    var c = cur, h = held; cur = held = null;
    if (c.moved || far(t, c, MOVE)) { last = null; return; }
    last = { t: Date.now(), x: t.clientX, y: t.clientY };
    if (h !== c || e.defaultPrevented) return;      // 止めて いない タッチは ブラウザが クリックを 出す・ページが 自分で あつかった（touchend を 止めた）ときは 出さない
    var el = document.elementFromPoint(t.clientX, t.clientY);
    if (el && el.click) el.click();
  }, { capture: false, passive: true });
})();
