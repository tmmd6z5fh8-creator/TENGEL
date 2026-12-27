// アプリの 中の お知らせ（第4.320版・App Store版だけ：window.TengelNote）
//   まさちゃん 2026/12/27 09:19「通知オフの人もアプリ開いた時には通知されるようにできる？」
//   ・画面の 上から すべって 出る 札（絵・見出し・本文・✕）。押すと その 画面へ・上へ はらう か ✕ で 消える・さわらなければ STAY ミリ秒で 消える
//   ・出す もの（もとは window.__noteSrc に 入れた 関数：src.html＝結果を 確認しよう！・tc/tc_launch.js＝作戦会議の「まもなく発走！」とトレーニングセンターの お知らせ）
//       { id, key, at, sysAt, title, body, kind: 'plan' | 'race' | 'tc', on, img, svg, go: 押したとき, list: まとめて 出した とき, name: まとめて 出す ときの 短い 名前 }
//       at＝その ことが おきる 時刻（この 端末の 時計）・sysAt＝iPhone の お知らせが 出る 時刻（夜の 分は 朝：なければ at）・on＝設定の オン／オフ・key＝1つに きまる 名前（1回 だけ 出す）
//   ・出す 人：iPhone の お知らせが 届かない 人（通知を 許可して いない・設定で オフ）。届く 人には 出さない（2重に しない）
//       ただし トレーニングセンター（tc）は、アプリを 開いて いる 間は iPhone の お知らせを 出さない（Notify.swift の willPresent）ので、開いて いる 間に 来た 分は だれにでも ここで 出す
//   ・いつ：アプリを 開いた とき（はじめの 画面・ログインボーナスの 窓などが 閉じてから）・アプリに もどった とき・開いて いる 間に その 時刻が 来た とき
//       「まもなく発走！」は 急ぐ ので どの 画面でも 出す。ほかは いつもの 画面（下に タブが ある 所）に いる とき だけ（トレーニングセンターや カードバトルを 閉じてから 出る）
//   ・1つの ことは 1回 だけ（localStorage 'tengel.note' に おぼえる）。結果の 確認が いくつも あれば 1枚に まとめる・7日 より 前の 分は 出さない
(function () {
  'use strict';
  if (!window.__NATIVE) return;
  var KEY = 'tengel.note', STAY = 8000, OLD = 7 * 86400000, KEEP = 160, ORDER = { plan: 0, race: 1, tc: 2 };
  var ready = false, auth = '', frontAt = Date.now(), tm = 0, hideTm = 0, cur = null;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var calm = function () { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  // ---------- 1回 出した もの ----------
  function load() { try { var d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && d.v === 1 && d.seen && typeof d.seen === 'object') return d; } catch (e) { /* なし */ } return { v: 1, seen: {} }; }
  function seen(key) { return !!load().seen[key]; }
  function mark(keys) {
    var d = load(), now = Date.now(); keys.forEach(function (k) { d.seen[k] = now; });
    var ks = Object.keys(d.seen); if (ks.length > KEEP) ks.sort(function (a, b) { return d.seen[a] - d.seen[b]; }).slice(0, ks.length - KEEP).forEach(function (k) { delete d.seen[k]; });
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* 覚えられなくてもOK */ }
  }
  // iPhone の お知らせが 届く 人・もの か
  function sysOn(x) { return /^(authorized|provisional|ephemeral)$/.test(auth) && x.on !== false; }
  // いま 出す もの（まだ 出して いない）と、つぎに おきる 時刻
  function due() {
    var now = Date.now(), items = [], next = 0, skip = [], S = load().seen;
    (window.__noteSrc || []).forEach(function (f) {
      var a = []; try { a = f() || []; } catch (e) { a = []; }
      a.forEach(function (x) {
        if (!x || !x.id || !isFinite(x.at)) return;
        var key = x.key || (x.id + '@' + Math.round(x.at));
        if (x.at > now) { if (!next || x.at < next) next = x.at; return; }
        if (S[key]) return;
        if (x.kind === 'race' && now - x.at > OLD) return;
        if (sysOn(x)) {
          var sys = isFinite(x.sysAt) ? x.sysAt : x.at;
          if (x.kind !== 'tc' || (sys <= now && sys < frontAt)) { skip.push(key); return; }      // もう iPhone の お知らせで 届いて いる
        }
        items.push(Object.assign({}, x, { key: key }));
      });
    });
    if (skip.length) mark(skip);
    return { items: items, next: next };
  }
  // まとめる：作戦会議＝発走が 近い 順に 1つずつ・結果の 確認＝1枚・トレーニングセンター＝1枚
  function groups(items) {
    var by = { plan: [], race: [], tc: [] }, out = [];
    items.forEach(function (x) { (by[x.kind] || (by[x.kind] = [])).push(x); });
    by.plan.sort(function (a, b) { return a.at - b.at; }).forEach(function (x) { out.push(one(x)); });
    if (by.race.length === 1) out.push(one(by.race[0]));
    else if (by.race.length) {
      var r = by.race.sort(function (a, b) { return b.at - a.at; }), n = r.slice(0, 2).map(function (x) { return x.name || x.body; });
      out.push({ kind: 'race', keys: r.map(function (x) { return x.key; }), title: r[0].title, body: n.join('・') + (r.length > 2 ? ' ほか' + (r.length - 2) + 'レース' : ''), img: r[0].img, svg: r[0].svg, go: r[0].list || r[0].go });
    }
    if (by.tc.length === 1) out.push(one(by.tc[0]));
    else if (by.tc.length) {
      var t = by.tc; out.push({ kind: 'tc', keys: t.map(function (x) { return x.key; }), late: t.some(late), title: 'トレーニングセンター', body: t.map(function (x) { return x.name || x.body; }).join('　'), img: t[0].img, svg: t[0].svg, go: t[0].go });
    }
    return out.sort(function (a, b) { return (ORDER[a.kind] || 0) - (ORDER[b.kind] || 0); });
  }
  function late(x) { return isFinite(x.sysAt) && x.sysAt > Date.now(); }                       // 夜の 分：朝に iPhone から 出る はず だった もの
  function one(x) { return { kind: x.kind, keys: [x.key], late: late(x), title: x.title, body: x.body, img: x.img, svg: x.svg, go: x.go }; }
  // いま 出して よい か
  var HOLD = '#lgOv,#firstOv,#fxOv,#rsvOk,#toyOv';      // #fxVh（動画の 置き場：画面の 外に ずっと 残る）は 入れない
  function held(kind) {
    if (document.hidden || document.documentElement.classList.contains('gateon')) return true;
    var hs = document.querySelectorAll(HOLD); for (var i = 0; i < hs.length; i++) if (hs[i].getClientRects().length && !hs[i].classList.contains('bye')) return true;
    if (kind === 'plan') return false;
    // 下に タブが ある いつもの 画面か：まん中に ある もの で 見分ける（窓や、トレーニングセンター・カードバトルなどの 画面が 出て いれば ちがう ものが ある）
    var e = document.elementFromPoint(Math.round(window.innerWidth / 2), Math.round(window.innerHeight * .52));
    return !!(e && e !== document.body && e !== document.documentElement && !(e.closest && e.closest('main,header.top,nav.tabbar,#minibar,#fabCol,#toast,#noteBar')));
  }
  // 字は どの 着せ替えでも BIZ UDPGothic（丸ごと 入って いる：レース名や「腹」など、着せ替えの しぼった 字に ない 字が まざらない）
  function css() {
    if (document.getElementById('noteCss')) return;
    var st = document.createElement('style'); st.id = 'noteCss';
    st.textContent = '#noteBar{position:fixed;left:0;right:0;top:0;z-index:170;box-sizing:border-box;padding:calc(var(--sat,0px) + 8px) 10px 0;pointer-events:none;-webkit-tap-highlight-color:transparent}'
      + '#noteBar .nbc{pointer-events:auto;position:relative;display:flex;align-items:stretch;box-sizing:border-box;width:100%;max-width:440px;margin:0 auto;border-radius:18px;border:1px solid var(--line,#d5d9e2);background:var(--surface,#fff);color:var(--ink,#1a2233);box-shadow:0 10px 30px rgba(0,0,0,.38);font-family:"BIZ UDPGothic","Hiragino Sans",sans-serif;letter-spacing:0;text-align:left;touch-action:none;animation:nbIn .42s cubic-bezier(.2,1.15,.35,1) both}'
      + '#noteBar.bye .nbc{animation:nbOut .22s ease-in both;pointer-events:none}'
      + '#noteBar .nbg{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:11px;margin:0;padding:11px 2px 11px 12px;border:0;border-radius:18px 0 0 18px;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;touch-action:none;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}'
      + '#noteBar .nbg:active{opacity:.7}'
      + '#noteBar .nbi{flex:none;width:46px;height:46px;display:grid;place-items:center;border-radius:50%;overflow:hidden}'
      + '#noteBar .nbi img{display:block;width:46px;height:46px;object-fit:contain}#noteBar .nbi.s{background:var(--primary,#1E40AF);color:var(--primary-ink,#fff)}#noteBar .nbi svg{width:27px;height:27px;display:block}'
      + '#noteBar .nbt{flex:1 1 auto;min-width:0;display:block}'
      + '#noteBar .nbt b{display:block;font-size:14.5px;font-weight:700;line-height:1.4;overflow-wrap:anywhere}'
      + '#noteBar .nbt span{display:block;margin-top:1px;font-size:13.5px;line-height:1.45;overflow-wrap:anywhere}'
      + '#noteBar .nbt i{display:inline-block;max-width:100%;font-style:normal}'
      + '#noteBar .nbx{flex:none;width:44px;min-height:44px;margin:0;padding:0;border:0;background:none;color:var(--muted,#667);display:grid;place-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent}#noteBar .nbx svg{width:16px;height:16px;display:block}#noteBar .nbx:active{opacity:.5}'
      + '#noteBar .nbc::after{content:"";position:absolute;left:50%;bottom:4px;width:34px;height:3.5px;margin-left:-17px;border-radius:9px;background:var(--line,#d5d9e2)}'
      + '@keyframes nbIn{from{transform:translateY(-135%);opacity:.4}to{transform:none;opacity:1}}@keyframes nbOut{from{opacity:1}to{transform:translateY(-135%);opacity:.2}}'
      + '@media (prefers-reduced-motion:reduce){#noteBar .nbc,#noteBar.bye .nbc{animation:none}}';
    document.head.appendChild(st);
  }
  // 本文：文の 切れめ（全角の 空き・「！」の あと）で 行を かえる（「何やらう／んが」「お腹が／減ってるよ」の ように 途中で 切れない）
  function lines(t) { return String(t == null ? '' : t).split(/　+/).reduce(function (a, x) { return a.concat(x.match(/[^！]*！+|[^！]+$/g) || []); }, []).filter(function (x) { return x.trim(); }).map(function (x) { return '<i>' + esc(x.trim()).replace(/お腹が減ってるよ！/g, '<i>$&</i>') + '</i>'; }).join(' '); }
  function el() { return document.getElementById('noteBar'); }
  function show(n) {
    css(); drop();
    var o = document.createElement('div'); o.id = 'noteBar'; o.setAttribute('role', 'status'); o.setAttribute('aria-live', 'polite');
    var ic = n.svg ? '<span class="nbi s" aria-hidden="true">' + n.svg + '</span>' : n.img ? '<span class="nbi" aria-hidden="true"><img src="' + esc(n.img) + '" alt=""></span>' : '';
    o.innerHTML = '<div class="nbc" data-kind="' + esc(n.kind) + '"><button type="button" class="nbg" data-nb="go">' + ic + '<span class="nbt"><b>' + esc(n.title) + '</b><span>' + lines(n.body) + '</span></span></button>'
      + '<button type="button" class="nbx" data-nb="x" aria-label="お知らせを閉じる"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13"/></svg></button></div>';
    var im = o.querySelector('.nbi img'); if (im) im.onerror = function () { im.parentNode.remove(); };      // 絵が ない（CI など）
    var c = o.querySelector('.nbc'), y0 = null, dy = 0, moved = false;
    o.addEventListener('click', function (e) {
      if (moved) { moved = false; return; }
      var b = e.target.closest ? e.target.closest('[data-nb]') : null; if (!b) return;
      hide(b.getAttribute('data-nb') === 'go');
    });
    // 上へ はらう と 消える
    o.addEventListener('touchstart', function (e) { y0 = e.touches && e.touches[0] ? e.touches[0].clientY : null; dy = 0; moved = false; clearTimeout(hideTm); }, { passive: true });
    o.addEventListener('touchmove', function (e) {
      if (y0 == null || !e.touches || !e.touches[0]) return; dy = e.touches[0].clientY - y0; if (Math.abs(dy) > 6) moved = true;
      c.style.animation = 'none'; c.style.transform = 'translateY(' + (dy < 0 ? dy : dy * .18).toFixed(1) + 'px)'; if (e.cancelable) e.preventDefault();
    }, { passive: false });
    var end = function () {
      if (y0 == null) return; y0 = null;
      if (dy < -22) { hide(false, true); return; }
      c.style.transition = 'transform .16s ease-out'; c.style.transform = ''; setTimeout(function () { c.style.transition = ''; moved = false; }, 180); hideTm = setTimeout(function () { hide(false); }, STAY);
    };
    o.addEventListener('touchend', end); o.addEventListener('touchcancel', end);
    cur = n; mark(n.keys); document.body.appendChild(o);
    clearTimeout(hideTm); hideTm = setTimeout(function () { hide(false); }, STAY);
    // 夜の 分を ここで 見せた → 朝の iPhone の お知らせは いらない（入れ直す：tc_launch.js の TCCareNotify は 1回 出した ものを 入れない）
    if (n.late) { try { if (typeof window.syncNotify === 'function') window.syncNotify(); } catch (e) { /* なし */ } }
    return true;
  }
  function drop() { var o = el(); if (o) o.remove(); clearTimeout(hideTm); cur = null; }
  function hide(go, swiped) {
    var o = el(), n = cur; if (!o || o.classList.contains('bye')) return; clearTimeout(hideTm); cur = null;
    if (calm()) o.remove();
    else if (swiped) { var c = o.querySelector('.nbc'); o.style.pointerEvents = 'none'; o.classList.add('bye'); c.style.animation = 'none'; c.style.transition = 'transform .16s ease-in,opacity .16s'; c.style.transform = 'translateY(-160%)'; c.style.opacity = '.2'; setTimeout(function () { o.remove(); }, 180); }
    else { o.classList.add('bye'); setTimeout(function () { o.remove(); }, 230); }
    if (go && n && n.go) { try { n.go(); } catch (e) { /* なし */ } }
    later(go ? 900 : 420);
  }
  var wait = null, waitAt = 0, nextAt = 0;                                                    // 窓などが 閉じるのを 待って いる もの（種類）・数えた 時刻・つぎに おきる 時刻
  function later(ms) { wait = null; clearTimeout(tm); tm = setTimeout(check, ms); }
  function check() {
    clearTimeout(tm); var now = Date.now();
    if (!ready || document.hidden || !document.body) return;
    if (el()) { later(1200); return; }                                                        // いま 1枚 出て いる → つぎは 消えてから
    // 待って いる 間は、窓が 閉じたか だけ 見る（もと＝記録の 一覧などは 30秒に 1回 だけ 読み直す：記録が 多い 人でも 軽い）
    if (wait && now >= waitAt && now - waitAt < 30000 && (!nextAt || now < nextAt) && wait.every(held)) { tm = setTimeout(check, 1300); return; }
    wait = null;
    var r = due(), ms = r.next ? Math.max(300, r.next - now + 300) : 0; nextAt = r.next;
    if (r.items.length) {
      var gs = groups(r.items), g = gs.filter(function (x) { return !held(x.kind); })[0];
      if (g) { show(g); return; }
      wait = gs.map(function (x) { return x.kind; }); waitAt = now; ms = ms ? Math.min(ms, 1300) : 1300;
    }
    if (ms) tm = setTimeout(check, Math.min(ms, 3600000));
  }
  // お知らせを 入れ直した（src.html の syncNotify：起動・予約・アプリに もどった とき など）→ いまの 許可と いっしょに 見直す
  document.addEventListener('tengel:notesync', function (e) {
    var d = e.detail || {}; if (d.auth != null) auth = String(d.auth || '');
    var first = !ready; ready = true; later(first ? 1500 : 350);                                // 起動：ログインボーナスの 窓が 出るのを 待ってから
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { clearTimeout(tm); return; } frontAt = Date.now(); later(1200); });
  document.addEventListener('tengel:gate', function () { later(1800); });                       // はじめの 画面が 消えた
  document.addEventListener('tengel:tc', function () { later(700); });                          // トレーニングセンターを 閉じた
  window.TengelNote = { check: function () { wait = null; check(); }, seen: seen, mark: mark, drop: drop, isOpen: function () { return !!el() && !el().classList.contains('bye'); }, STAY: STAY,
    _t: { due: due, groups: groups, held: held, front: function (ms) { frontAt = ms; }, auth: function (a) { if (a != null) auth = a; return auth; }, reset: function () { try { localStorage.removeItem(KEY); } catch (e) { /* なし */ } } } };
})();
