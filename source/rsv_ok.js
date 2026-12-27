// 予約できた 窓（第4.320版・App Store版だけ：window.TengelRsv）
//   まさちゃん 2026/12/27 09:08「レースの買い目の予約や作戦会議のやりたいレースの予約など、完了した後が分かりにくいから、予約出来たなら予約ができたことが分かるようにして！」
//   前：買い目の 予約・単勝5連勝の 予約＝下の 黒い 知らせが 3〜4秒 出る だけ／作戦会議＝何も 出さずに 一覧に もどる
//   ・まん中に「予約できたよ！」（緑の ✓・予約した 中身・「予約済み」の はんこ・お知らせの 時刻）。「OK」か 窓の 外を 押すまで 消えない（見のがさない）
//     出て すぐ（GUARD ミリ秒）は 押しても 閉じない ＝「買い目を予約」を 2回 つづけて 押した ときに、見る 前に 消えない
//   ・閉じると 予約の 札が 行き先へ 飛んで、行き先が 光る（買い目・単勝5連勝＝上の 帯の「結果待ち」・作戦会議＝一覧の その レースの 札）
//   ・予約できなかった とき（発走の 1分後を すぎた・保存できない）は 赤い「！」の「予約できなかったよ」
//   使う 所：src.html（reserveRace・w5Reserve）・tc/tc_plan.js（やりたい レースの 予約）
//   show({ ng, key, title, date, head, name, rows: [[左, 右, 種類]], bell: [絵文字, 文], more: { t, fn }, foot, msg, to: () => 行き先, land: 行き先 => … })
//   update({ key, bell })：お知らせの 行だけ 書きかえる（はじめての 予約で「通知を許可しますか？」に 答えた あと）
(function () {
  'use strict';
  var GUARD = 420, cur = null, prev = null, t0 = 0;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var calm = function () { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  var CHK = '<path class="c2" d="M18.5 33.4 28 42.6 46 23.6"/>', BANG = '<path class="c2 b1" d="M32 17v18.5"/><circle class="c3" cx="32" cy="45.6" r="4"/>';
  // 丸の まわりの 光る 線（10本）
  var RAYS = (function () {
    var s = ''; for (var i = 0; i < 10; i++) { var a = (i * 36 - 90) * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), r1 = i % 2 ? 58 : 60, r2 = i % 2 ? 66 : 74; s += '<path d="M' + (80 + c * r1).toFixed(1) + ' ' + (80 + n * r1).toFixed(1) + 'L' + (80 + c * r2).toFixed(1) + ' ' + (80 + n * r2).toFixed(1) + '"/>'; }
    return '<svg class="rays" viewBox="0 0 160 160" aria-hidden="true">' + s + '</svg>';
  })();
  function css() {
    if (document.getElementById('rsvOkCss')) return;
    var st = document.createElement('style'); st.id = 'rsvOkCss';
    st.textContent = '#rsvOk{position:fixed;left:0;top:0;right:0;bottom:0;z-index:150;display:flex;align-items:center;justify-content:center;padding:calc(var(--sat,0px) + 50px) 18px calc(var(--sab,0px) + 18px);background:rgba(8,12,24,.62);-webkit-tap-highlight-color:transparent;animation:rokIn .16s ease-out both}'
      + '#rsvOk.bye{pointer-events:none;animation:rokOut .18s ease-in both}'
      + '#rsvOk .rok{position:relative;box-sizing:border-box;width:100%;max-width:344px;max-height:100%;display:flex;flex-direction:column;border-radius:20px;background:var(--surface,#fff);color:var(--ink,#1a2233);box-shadow:0 18px 50px rgba(0,0,0,.45);font-family:var(--font-body,sans-serif);font-size:14px;line-height:1.5;letter-spacing:0;text-align:center;animation:rokPop .36s cubic-bezier(.2,1.45,.4,1) both}'
      + '#rsvOk .roi{position:absolute;left:50%;top:-40px;width:80px;height:80px;margin-left:-40px;border-radius:50%;background:var(--surface,#fff);display:grid;place-items:center}'
      + '#rsvOk .roi .dsc{position:relative;width:68px;height:68px;display:block}'
      + '#rsvOk .c1{fill:#1FA463}#rsvOk .c2{fill:none;stroke:#fff;stroke-width:6.6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:46;stroke-dashoffset:46;animation:rokDraw .28s ease-out .22s forwards}#rsvOk .c3{fill:#fff}'
      + '#rsvOk.ng .c1{fill:#D2443A}'
      + '#rsvOk .rays{position:absolute;left:50%;top:50%;width:160px;height:160px;margin:-80px 0 0 -80px;pointer-events:none;opacity:0;animation:rokRay .62s ease-out .34s both}'
      + '#rsvOk .rays path{fill:none;stroke:#FFC94D;stroke-width:5;stroke-linecap:round}'
      + '#rsvOk .rosc{flex:1 1 auto;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:50px 16px 2px}'
      + '#rsvOk h2{margin:0;font-family:var(--font-display,sans-serif);font-weight:400;font-size:25px;line-height:1.25;letter-spacing:.03em;color:var(--ink,#1a2233)}'
      + '#rsvOk.ng h2{color:var(--bad,#A8231B)}'
      + '#rsvOk .rox{position:relative;margin:12px 0 0;padding:12px 14px;border:1px solid var(--line,#d5d9e2);border-radius:14px;background:var(--surface-2,#f4f6fa);text-align:left}'
      + '#rsvOk .roh{padding-right:92px;min-height:46px}'
      + '#rsvOk .rod{display:block;font-size:12.5px;line-height:1.45;color:var(--muted,#667);word-break:keep-all;overflow-wrap:anywhere}'
      + '#rsvOk .ror{display:block;font-size:21px;font-weight:700;line-height:1.3;word-break:keep-all;overflow-wrap:anywhere}'
      + '#rsvOk .ron{display:block;margin-top:2px;margin-right:-92px;font-size:14px;font-weight:700;line-height:1.45;overflow-wrap:anywhere}'
      + '#rsvOk .ros{position:absolute;right:9px;top:15px;padding:5px 8px 4px;border:2.5px solid currentColor;border-radius:9px;color:var(--bad,#A8231B);font-size:16.5px;font-weight:700;line-height:1.2;letter-spacing:.06em;white-space:nowrap;transform:rotate(-11deg);animation:rokStp .26s cubic-bezier(.3,1.6,.5,1) .52s both}'
      + '#rsvOk .ros::after{content:"";position:absolute;inset:1.5px;border:1px solid currentColor;border-radius:6px;opacity:.7}'
      + '#rsvOk .rol{list-style:none;margin:10px 0 0;padding:9px 0 0;border-top:1.5px dashed var(--line,#cfd4de);display:grid;gap:4px;font-size:13.5px;line-height:1.45}'
      + '#rsvOk .rol li{display:flex;align-items:baseline;justify-content:space-between;gap:10px}#rsvOk .rol li span{min-width:0;overflow-wrap:anywhere}#rsvOk .rol li b{flex:none;font-weight:700}'
      + '#rsvOk .rol li.sum{margin-top:2px;font-size:14px}#rsvOk .rol li.sum b,#rsvOk .rol li.sum span{font-weight:700}#rsvOk .rol li.one b{flex:0 1 auto;text-align:right}'
      + '#rsvOk .rol li.more{color:var(--muted,#667);font-size:12.5px}'
      + '#rsvOk .rob{display:flex;gap:7px;margin:10px 0 0;padding:9px 0 0;border-top:1.5px dashed var(--line,#cfd4de);font-size:13px;line-height:1.5}#rsvOk .rob i{flex:none;font-style:normal}'
      + '#rsvOk .rou{margin:10px 0 0;padding:8px 10px;border-radius:12px;background:#FFF3C4;color:#5B3412;font-size:13px;font-weight:700;line-height:1.5}'
      + '#rsvOk .rof{margin:11px 2px 0;font-size:13px;line-height:1.55;color:var(--muted,#667)}#rsvOk .rof b{color:var(--ink,#1a2233)}'
      + '#rsvOk .nb{display:inline-block}'
      + '#rsvOk .rom{margin:12px 4px 0;font-size:14.5px;line-height:1.7;text-align:left}'
      + '#rsvOk .roa{flex:none;display:grid;gap:4px;padding:12px 16px 14px}'
      + '#rsvOk .rogo{width:100%;min-height:50px;font-size:17px;letter-spacing:.06em}'
      + '#rsvOk .romo{min-height:42px;margin:0;padding:6px 8px;border:0;background:none;color:var(--ink,#1a2233);font:inherit;font-size:14px;font-weight:700;text-decoration:underline;text-underline-offset:4px;cursor:pointer;-webkit-tap-highlight-color:transparent}#rsvOk .romo:active{opacity:.6}'
      + '.rofly{position:fixed;left:0;top:0;z-index:151;display:flex;align-items:center;gap:7px;padding:8px 15px 8px 8px;border-radius:999px;background:var(--surface,#fff);color:var(--ink,#1a2233);border:2px solid #1FA463;box-shadow:0 8px 22px rgba(0,0,0,.35);font-family:var(--font-body,sans-serif);font-size:16px;font-weight:700;line-height:1.2;white-space:nowrap;pointer-events:none;will-change:transform,opacity}'
      + '.rofly svg{width:26px;height:26px;display:block}.rofly .c1{fill:#1FA463}.rofly .c2{fill:none;stroke:#fff;stroke-width:7;stroke-linecap:round;stroke-linejoin:round}'
      + '.rohit{animation:rokHit 1s cubic-bezier(.3,1.4,.5,1) both!important}'
      // 窓が 出て いる 間：下の 黒い 知らせ（ミッションの 数 など）は 窓の 上・画面の 下の 方に
      + 'html.rokon .toast{z-index:160;bottom:calc(14px + var(--sab,0px))}'
      + '@media (max-width:350px){#rsvOk .rod{font-size:12px;letter-spacing:-.02em}#rsvOk .rosc{padding-left:13px;padding-right:13px}#rsvOk .rox{padding-left:12px;padding-right:12px}}'
      + '@keyframes rokIn{from{opacity:0}to{opacity:1}}@keyframes rokOut{from{opacity:1}to{opacity:0}}@keyframes rokPop{from{opacity:0;transform:scale(.82) translateY(14px)}to{opacity:1;transform:none}}@keyframes rokDraw{to{stroke-dashoffset:0}}'
      + '@keyframes rokRay{0%{opacity:0;transform:scale(.55)}35%{opacity:1}100%{opacity:0;transform:scale(1.12)}}@keyframes rokStp{from{opacity:0;transform:rotate(-24deg) scale(2.3)}to{opacity:1;transform:rotate(-11deg) scale(1)}}'
      + '@keyframes rokHit{0%{transform:scale(1);box-shadow:0 0 0 0 rgba(255,201,77,.95)}20%{transform:scale(1.2)}45%{transform:scale(.97)}60%{transform:scale(1.05)}100%{transform:scale(1);box-shadow:0 0 0 16px rgba(255,201,77,0)}}'
      + '@media (prefers-reduced-motion:reduce){#rsvOk,#rsvOk .rok,#rsvOk .ros{animation:none}#rsvOk .c2{animation:none;stroke-dashoffset:0}#rsvOk .rays{display:none}.rohit{animation:none!important;outline:3px solid #FFC94D;outline-offset:2px}}';
    document.head.appendChild(st);
  }
  // ことばの まん中で 行が かわらない ように（「いつで／も見られるよ」→「いつでも見られるよ」ごと 次の 行へ）
  function nb(t) { return esc(t).replace(/いつでも見られるよ|画面の上で|「通知」を|お知らせする[よね]|閉じていても|届くよ）|入れ替えたよ。/g, '<span class="nb">$&</span>'); }
  function bellHtml(b) { return b && b[1] ? '<p class="rob"><i aria-hidden="true">' + esc(b[0]) + '</i><span>' + nb(b[1]) + '</span></p>' : ''; }
  function el() { return document.getElementById('rsvOk'); }
  function isOpen() { var o = el(); return !!o && !o.classList.contains('bye'); }
  function show(o) {
    if (!document.body) return false;
    css(); drop();
    var ov = document.createElement('div'); ov.id = 'rsvOk'; if (o.ng) ov.className = 'ng';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'rsvOkT');
    var rows = (o.rows || []).filter(Boolean).map(function (r) { return '<li' + (r[2] ? ' class="' + esc(r[2]) + '"' : '') + '><span>' + esc(r[0]) + '</span>' + (r[1] != null && r[1] !== '' ? '<b>' + esc(r[1]) + '</b>' : '') + '</li>'; }).join('');
    var box = o.head || rows || o.name ? '<div class="rox"><div class="roh">' + (o.date ? '<span class="rod">' + esc(o.date) + '</span>' : '') + (o.head ? '<b class="ror">' + esc(o.head) + '</b>' : '') + (o.name ? '<span class="ron">' + esc(o.name) + '</span>' : '') + '</div>'
      + (o.ng ? '' : '<span class="ros" aria-hidden="true">予約済み</span>') + (rows ? '<ul class="rol">' + rows + '</ul>' : '') + '<div class="robw">' + bellHtml(o.bell) + '</div></div>' : '';
    ov.innerHTML = '<div class="rok"><div class="roi">' + (o.ng ? '' : RAYS) + '<svg class="dsc" viewBox="0 0 64 64" aria-hidden="true"><circle class="c1" cx="32" cy="32" r="30"/>' + (o.ng ? BANG : CHK) + '</svg></div>'
      + '<div class="rosc"><h2 id="rsvOkT">' + esc(o.title || (o.ng ? '予約できなかったよ' : '予約できたよ！')) + '</h2>' + box
      + (o.msg ? '<p class="rom">' + esc(o.msg) + '</p>' : '') + (o.unlock ? '<p class="rou">' + esc(o.unlock) + '</p>' : '') + (o.foot ? '<p class="rof">' + nb(o.foot) + '</p>' : '') + '</div>'
      + '<div class="roa"><button type="button" class="btn primary rogo" data-ro="ok">OK</button>' + (o.more ? '<button type="button" class="romo" data-ro="more">' + esc(o.more.t) + '</button>' : '') + '</div></div>';
    ov.addEventListener('click', function (e) {
      if (Date.now() - t0 < GUARD && Date.now() >= t0) return;                      // 2回 つづけて 押した とき（まだ 見て いない）
      var b = e.target.closest ? e.target.closest('[data-ro]') : null;
      if (!b && e.target !== ov) return;
      close(b && b.getAttribute('data-ro') === 'more' ? 'more' : 'ok');
    });
    ov.addEventListener('touchmove', function (e) {                                   // 後ろの 画面は 動かさない（窓の 中身が 長い ときだけ 中で スクロール）
      var s = e.target.closest ? e.target.closest('.rosc') : null;
      if (!s || s.scrollHeight <= s.clientHeight + 1) e.preventDefault();
    }, { passive: false });
    cur = o; t0 = Date.now(); prev = document.activeElement;
    try { if (prev && prev.blur && /^(INPUT|TEXTAREA|SELECT)$/.test(prev.tagName)) prev.blur(); } catch (e) { /* なし */ }      // キーボードを しまう
    document.documentElement.classList.add('rokon'); document.body.appendChild(ov);
    try { ov.querySelector('[data-ro=ok]').focus({ preventScroll: true }); } catch (e) { /* なし */ }
    return true;
  }
  // 音も 動きも なしで 消す（つぎの 窓を 出す 前・テスト）
  function drop() { var o = el(); if (o) o.remove(); document.documentElement.classList.remove('rokon'); cur = null; }
  function close(how) {
    var o = el(), c = cur; if (!o || o.classList.contains('bye')) return;
    var f = o.querySelector('.ror') || o.querySelector('.rok'), r = f ? f.getBoundingClientRect() : null;
    cur = null; document.documentElement.classList.remove('rokon');
    if (calm()) o.remove(); else { o.classList.add('bye'); setTimeout(function () { o.remove(); }, 190); }
    try { if (prev && prev.isConnected && prev.focus && !/^(INPUT|TEXTAREA|SELECT)$/.test(prev.tagName)) prev.focus({ preventScroll: true }); } catch (e) { /* なし */ }
    prev = null; if (!c) return;
    if (how === 'more' && c.more && c.more.fn) { try { c.more.fn(); } catch (e) { /* なし */ } return; }
    if (!c.ng && c.to) fly(c, r);
  }
  function goal(c) { try { return c.to() || null; } catch (e) { return null; } }
  function land(c) {
    var t = goal(c); if (!t) return;
    if (c.land) { try { c.land(t); } catch (e) { /* なし */ } return; }
    hit(t);
  }
  function hit(t) { css(); t.classList.remove('rohit'); void t.offsetWidth; t.classList.add('rohit'); setTimeout(function () { t.classList.remove('rohit'); }, 1100); }
  // 予約の 札が 行き先へ 飛ぶ（動きを へらす 設定・行き先が 画面の 外の ときは 飛ばさずに 光る だけ）
  function fly(c, from) {
    var t = goal(c); if (!t) return;
    var r = t.getBoundingClientRect();
    if (calm() || !from || !document.body.animate || !(r.width > 0) || r.bottom < 4 || r.top > window.innerHeight - 4) { land(c); return; }
    var g = document.createElement('div'); g.className = 'rofly'; g.setAttribute('aria-hidden', 'true');
    g.innerHTML = '<svg viewBox="0 0 64 64"><circle class="c1" cx="32" cy="32" r="30"/>' + CHK + '</svg><span>' + esc(c.tag || '予約済み') + '</span>';
    document.body.appendChild(g);
    var x0 = Math.min(window.innerWidth - 90, Math.max(90, from.left + Math.min(from.width, 160) / 2)), y0 = from.top + from.height / 2, x1 = r.left + r.width / 2, y1 = r.top + Math.min(r.height / 2, 60);
    var T = function (x, y, s) { return 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-50%) scale(' + s + ')'; };
    var a = g.animate([{ transform: T(x0, y0, 1), opacity: 1 }, { transform: T(x0 + (x1 - x0) * .32, y0 + (y1 - y0) * .5, .92), opacity: 1, offset: .5 }, { transform: T(x1, y1, .42), opacity: .5 }], { duration: 560, easing: 'cubic-bezier(.45,.05,.5,.95)', fill: 'both' });
    var dn = false, fin = function () { if (dn) return; dn = true; g.remove(); land(c); };
    a.onfinish = fin; setTimeout(fin, 1000);
  }
  function update(o) {
    var w = el(); if (!w || !cur || (o.key && o.key !== cur.key)) return false;
    var b = w.querySelector('.robw'); if (b && o.bell) { cur.bell = o.bell; b.innerHTML = bellHtml(o.bell); }
    return true;
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) { e.stopPropagation(); close('ok'); } }, true);
  window.TengelRsv = { show: show, close: close, drop: drop, update: update, isOpen: isOpen, hit: hit, GUARD: GUARD };
})();
