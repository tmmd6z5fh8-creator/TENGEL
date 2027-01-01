// ===== iPhoneアプリ版：データはこのiPhoneの中（IndexedDB）に保存する =====
// races = マザーデータ1つ目（大井）／bets = 買ったレースの記録／meta = マザーデータ2・3つ目、マザーデータの名前と使う番号、ひとつ前のデータ、設定（買い目・画像の読み取りなど）
// アプリを更新しても、この3つは消さない（データベースの作りを変えるときも、足すだけにする）
window.TENGEL_STANDALONE = 'pwa';
// ===== アプリ版（iPhone・iPadのアプリ。画面は tengel://localhost/ で開く）=====
// 共有シート（ファイルに保存）・コピー・アプリの中の自動バックアップは、アプリ（Swift）にお願いする
// ブラウザ（ホーム画面のWeb版）では window.__NATIVE = false で、ここは何もしない
window.__NATIVE = location.protocol === 'tengel:';
window.TengelNative = null;
if (window.__NATIVE) (function () {
  var seq = 0, pend = {};
  // アプリからの返事（アプリが window.__nativeReply(番号, 成功, 値) を呼ぶ）
  window.__nativeReply = function (id, ok, val) { var p = pend[id]; if (!p) return; delete pend[id]; if (ok) p.res(val); else p.rej(new Error(val || 'アプリでうまくいかなかったよ')); };
  function call(name, payload) {
    return new Promise(function (res, rej) {
      var h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.tengel;
      if (!h) { rej(new Error('アプリとつながっていないよ。アプリを開き直してね')); return; }
      var id = ++seq; pend[id] = { res: res, rej: rej };
      try { h.postMessage({ id: id, name: name, payload: payload }); } catch (e) { delete pend[id]; rej(e); }
    });
  }
  // iPad で アプリを 画面いっぱいに 動かす とき（Swift Playgrounds の ▶）、時計・電池の 帯の 高さが アプリにも Web にも 0 と 伝わる ことが ある → 上の帯が 時計と 重なる。
  // 幅が iPad の 広さ（700px 以上＝iPhone の 大きさの 窓では ない）で、上の帯が 画面の いちばん上（0）に ある ときは 24px あける（第4.59版・まさちゃんの iPad の 画面）
  function padTop() {
    try {
      if (window.innerWidth < 700) return;
      var top = document.querySelector('header.top'); if (!top) return;
      var r = top.getBoundingClientRect(); if (window.scrollY > 0 || r.top > 0.5) return;
      document.documentElement.style.setProperty('--top-inset2', '24px');
    } catch (e) { /* なし */ }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(padTop, 0); }); else setTimeout(padTop, 0);
  window.addEventListener('resize', function () { setTimeout(padTop, 50); });
  window.TengelNative = {
    call: call,
    info: window.__NATIVE_INFO || {},   // アプリの版（アプリが最初に入れる）
    // ファイルを共有シートで渡す（「ファイル」に保存・AirDrop・LINEなど）。渡したら true、閉じただけなら false
    share: function (name, text, mime) { return call('share', { name: name, text: String(text), mime: mime || 'application/octet-stream' }); },
    // 第4.123版：文字では ない ファイル（マザーデータの 入力用 Excel の ひな形）を base64 で 渡す
    shareData: function (name, base64, mime) { return call('share', { name: name, base64: String(base64), mime: mime || 'application/octet-stream' }); },
    copy: function (text) { return call('copy', String(text)); },
    // アプリの中の自動バックアップ（記録・買い目・マザーデータ。APIキーは入れない）
    saveBackup: function (text) { return call('backup', { text: String(text) }); },
    // App Storeに出ている版（アプリがAppleに聞く）：{ found, version, url, notes, date }
    storeInfo: function () { return call('store', {}); },
    // 画像の文字を、この端末の中で読む（AppleのVision）。{ ok, lines:[{text,x,y,w,h,conf}], w, h, ms }。画像はどこにも送らない
    //   第4.228版：opt＝読み直し（{ crop:[x,y,w,h]（左上が 原点・0〜1）, scale:大きく する 倍, fast:速い 読み方, langs:言葉 }。読めた 位置は 画像 全体の 位置で 返る）
    readText: function (b64, opt) { return call('ocr', opt ? { data: b64, opt: opt } : { data: b64 }); },
    // テスト用：時計・電波・ホームバーに重なる分の測り方
    layout: function () { return call('layout', {}); },
    loadBackup: function () { return fetch('__native/autobackup.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); },
    // 拡大（2本指）：{ reset: 1倍にもどす, lock: 拡大を止める／もどす }（演出・アプリを開いた時の画面で使う）
    zoom: function (o) { return call('zoom', o || {}); },
    // キーチェーンの「しるし」（初回プレゼント・サブスクの取引の番号）：{ ok, value, has }。ユーザーのデータは入れない
    marker: function (op, key, value) { return call('marker', { op: op, key: key, value: value }); },
    // App内課金（StoreKit 2）：op＝products・buy・restore・unfinished・current・finish・status
    iap: function (op, p) { return call('iap', Object.assign({ op: op }, p || {})); },
    // 結果確認のお知らせ（端末の中から出す）：op＝status・permission・sync（items:[{id, at, title, body, race}]）・pending・opened
    notify: function (op, p) { return call('notify', Object.assign({ op: op }, p || {})); }
  };
  // アプリからの知らせ（新しい取引など）：window.__nativeEvent(name, payload) → document の 'tengel:native'
  window.__nativeEvent = function (name, payload) { try { document.dispatchEvent(new CustomEvent('tengel:native', { detail: { name: name, payload: payload } })); } catch (e) {} };
  // コピーは、アプリがiPhoneのクリップボードに直接入れる
  try { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: function (t) { return call('copy', String(t)); } } }); } catch (e) {}
})();
(function () {
  var DBNAME = 'tengel3', mem = { races: new Map(), bets: new Map() }, lis = { races: [], bets: [] }, idb = null, ready = null;
  var notices = [], memOnly = '';
  var NOSAVE = window.__NATIVE ? 'いまはこの端末に保存できない状態だよ。アプリを閉じてから、開き直してね' : 'いまはiPhoneに保存できない状態だよ。アプリを上にスワイプして閉じてから、開き直してね';
  // マザーデータは3つ。1つ目＝大井（races ストア）、2・3つ目＝meta の 'slot:2' 'slot:3'
  // 第4.123版：App Store版は 4つ（1つ目＝テンゲルデータ：アプリに 入っている データ・名前は かえない・レースは 足せない／2〜4つ目＝マザーデータ①〜③：meta の 'slot:2'〜'slot:4'）
  var NSLOT = window.__NATIVE ? 4 : 3, FIX1 = !!window.__NATIVE;
  var DEFAULT_NAMES = { 1: '大井競馬', 2: 'JRA', 3: '船橋競馬', 4: 'マザーデータ4' };
  var NO_ADD1 = 'テンゲルデータにはデータを追加できないよ（マザーデータに入れてね）';
  var slotsMeta = { id: 'slots', active: 1, names: { 1: DEFAULT_NAMES[1], 2: DEFAULT_NAMES[2], 3: DEFAULT_NAMES[3], 4: DEFAULT_NAMES[4] } };
  var slot1 = new Map(), mother1 = null, slotDocs = { 2: null, 3: null, 4: null }, slotMaps = { 2: null, 3: null, 4: null };
  // ひとつ前のデータ（入れ替える前の中身）。meta の 'prev:1' 'prev:2' 'prev:3'（App Store版は 'prev:4' も）
  var prevDocs = { 1: null, 2: null, 3: null, 4: null };
  function okN(n) { return n >= 1 && n <= NSLOT; }
  function okSub(n) { return n >= 2 && n <= NSLOT; }
  var NO_N = 'マザーデータは1〜' + NSLOT + 'だよ';
  // 画像の読み取りの設定（meta 'set:ocr' = { key, model }）
  var ocrSet = null;
  // 重複転記などで消したレース（アプリに入っている大井データから外したもの）。1つ目（大井）には、Excelや貼り付けで入れても入れない
  var DROP = {}; (window.__MOTHER_DROP || []).forEach(function (id) { DROP[id] = 1; });
  function undup(rows) { return rows.filter(function (r) { return !(r && DROP[r.id]); }); }
  function dupCount(rows) { var k = 0; rows.forEach(function (r) { if (r && DROP[r.id]) k++; }); return k; }
  // 自分で入れたレース（アプリで入力＝src 'input'・ファイルから足した＝src 'file'）。アプリに入っているデータが新しくなっても消さない
  function rowKey(r) { return String(r.date) + '#' + (+r.r); }
  function userRows(rows) { return rows.filter(function (r) { return r && r.src; }); }
  // 新しいデータ＋自分で入れたレース（同じ日付・Rのレースが新しいデータにあれば、新しいデータのほうを使う）
  function keepUser(rows, cur) {
    var keys = {}, ids = {};
    rows.forEach(function (r) { keys[rowKey(r)] = 1; ids[r.id] = 1; });
    return rows.concat(userRows(cur).filter(function (r) { return !keys[rowKey(r)] && !ids[r.id]; }));
  }
  // 「データの更新」で入れた最後のデータの版（meta 'data'）
  var dataRec = null;
  function req(r) { return new Promise(function (res, rej) { r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
  function openOnce() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(DBNAME, 1);
      r.onupgradeneeded = function () { var d = r.result; ['races', 'bets', 'meta'].forEach(function (s) { if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' }); }); };
      r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); };
      r.onblocked = function () { rej(new Error('ほかの画面でアプリが開いたままみたい。いったん全部閉じてから開き直してね')); };
    });
  }
  // iPhoneで保存場所がたまに開けないことがあるので、少し待ってもう一度だけ試す
  function openDB() { return openOnce().catch(function () { return new Promise(function (r) { setTimeout(r, 700); }).then(openOnce); }); }
  function need() { if (!idb) throw new Error(NOSAVE); }
  function store(name, mode) { need(); return idb.transaction(name, mode).objectStore(name); }
  function done(t) { return new Promise(function (res, rej) { t.oncomplete = function () { res(); wrote(t); }; t.onerror = function () { rej(t.error); }; t.onabort = function () { rej(t.error); }; }); }
  // 保存したら知らせる（アプリ版の自動バックアップが使う。Web版では何もしない）
  function wrote(t) { try { if (t.mode === 'readwrite' && typeof window.__tengelWrote === 'function') window.__tengelWrote(); } catch (e) {} }
  function lastDate(rows) { var m = ''; rows.forEach(function (r) { if (r && r.date > m) m = r.date; }); return m; }
  // 判定に使える形のレース（単勝1位・3連単1位・1着人気・2着人気が入っている）
  function wellFormed(rows) { var k = 0; rows.forEach(function (r) { if (r && r.tan1 > 0 && r.s1 > 0 && r.p1 > 0 && r.p2 > 0) k++; }); return k; }
  function putMeta(obj) { need(); var t = idb.transaction('meta', 'readwrite'); t.objectStore('meta').put(obj); return done(t); }
  function hasRows(n) { return n === 1 ? slot1.size > 0 : !!(slotDocs[n] && slotDocs[n].rows && slotDocs[n].rows.length); }
  function slotMap(n) {
    if (n === 1) return slot1;
    if (!slotMaps[n]) slotMaps[n] = new Map(((slotDocs[n] && slotDocs[n].rows) || []).map(function (r) { return [r.id, r]; }));
    return slotMaps[n];
  }
  function emitSlots() { try { document.dispatchEvent(new CustomEvent('tengel:slots')); } catch (e) {} }
  function withoutRows(o) { if (!o) return null; var c = {}; Object.keys(o).forEach(function (k) { if (k !== 'rows') c[k] = o[k]; }); return c; }
  // いまの中身を「ひとつ前」として残す（判定に使える形のときだけ）
  function prevOf(n) {
    var rows = slotRows(n); if (!rows.length || !wellFormed(rows)) return null;
    return { id: 'prev:' + n, rows: rows, meta: withoutRows(n === 1 ? mother1 : slotDocs[n]), at: new Date().toISOString(), n: rows.length, lastDate: lastDate(rows) };
  }
  // 1つ目（大井）をまるごと入れ替える。info.source = 'app'（アプリに入っている版・データの更新）／'excel'（Excelファイル）／'paste'（貼り付け）
  // info.keepPrev = false のときは「ひとつ前」を残さない（アプリが自分で入れ直すとき）
  // info.keepUser = true のときは、自分で入れたレース（アプリで入力・ファイルから足した）を残す
  // info.dataVer＝入れるデータの版（「データの更新」で入れたとき。ふだんはアプリに入っている版）・info.home＝そのデータの開催場のしるし
  function replaceRaces(rows, info) {
    need();
    info = info || {}; rows = undup(rows);
    var src = info.source || 'app', prev = info.keepPrev === false ? null : prevOf(1);
    if (info.keepUser) rows = keepUser(rows, Array.from(slot1.values()));
    var t = idb.transaction(['races', 'meta'], 'readwrite'), s = t.objectStore('races');
    s.clear(); rows.forEach(function (r) { s.put(r); });
    var dv = src === 'app' ? (info.dataVer || window.__MOTHER_VER || '') : '';
    var meta = { id: 'mother', source: src, file: info.file || '', ver: src + ':' + (src === 'app' ? dv : new Date().toISOString()),
      embedded: window.__MOTHER_VER || '', dataVer: dv, at: new Date().toISOString(), n: rows.length, lastDate: lastDate(rows) };
    if (src === 'app' && Array.isArray(info.home) && info.home.length) meta.home = info.home.slice(0, 8);
    t.objectStore('meta').put(meta);
    if (prev) t.objectStore('meta').put(prev);
    return done(t).then(function () {
      slot1 = new Map(rows.map(function (r) { return [r.id, r]; })); mother1 = meta;
      if (prev) prevDocs[1] = prev;
      if (slotsMeta.active === 1) { mem.races = slot1; notify('races'); }
      emitSlots(); return meta;
    });
  }
  // 2つ目・3つ目を入れ替える（1つ目は replaceRaces）
  // 第4.140版（抜け穴を ふさぐ・App Store版）：Pカスタムで 解放して いない 枠（マザーデータ②・③）には、どこからも レースを 入れさせない。
  //   枠は「レースが 入って いれば 解放ずみ」と 見る（前の 版の データを 残す ため）ので、入れる 口を ここで 1つに しめる。Web版には ポイントの 台帳（TengelWallet）が ない ので 何も しない
  function slotGuard(n) {
    try { var w = window.TengelWallet; if (w && typeof w.slotUnlocked === 'function' && !w.slotUnlocked(+n)) return Promise.reject(new Error('この枠は、設定タブの「Pカスタム」で解放すると使えるよ')); } catch (e) { /* 台帳が なければ 前と 同じ */ }
    return null;
  }
  function replaceSlot(n, rows, info) {
    n = +n; if (n === 1) { if (FIX1) return Promise.reject(new Error(NO_ADD1)); return replaceRaces(rows, info); }
    if (!okSub(n)) return Promise.reject(new Error(NO_N));
    need();
    info = info || {};
    var doc = { id: 'slot:' + n, rows: rows, source: info.source || 'excel', file: info.file || '', at: new Date().toISOString(), n: rows.length, lastDate: lastDate(rows) };
    var prev = info.keepPrev === false ? null : prevOf(n);
    var t = idb.transaction('meta', 'readwrite'), ms = t.objectStore('meta'); ms.put(doc); if (prev) ms.put(prev);
    return done(t).then(function () {
      slotDocs[n] = doc; slotMaps[n] = null; if (prev) prevDocs[n] = prev;
      if (slotsMeta.active === n) { mem.races = slotMap(n); notify('races'); }
      emitSlots(); return doc;
    });
  }
  // ひとつ前のデータに戻す（いまの中身は、こんどは「ひとつ前」になる）
  function undoSlot(n) {
    n = +n; var p = prevDocs[n];
    if (!p || !p.rows || !p.rows.length) return Promise.reject(new Error('ひとつ前のデータがないよ'));
    need();
    var cur = prevOf(n), rows = p.rows;
    if (n === 1) {
      rows = undup(rows);
      var meta = Object.assign({ source: 'excel' }, p.meta || {}, { id: 'mother', embedded: window.__MOTHER_VER || '', n: rows.length, lastDate: lastDate(rows) });
      var t = idb.transaction(['races', 'meta'], 'readwrite'), s = t.objectStore('races'), ms = t.objectStore('meta');
      s.clear(); rows.forEach(function (r) { s.put(r); }); ms.put(meta); if (cur) ms.put(cur); else ms.delete('prev:1');
      return done(t).then(function () {
        slot1 = new Map(rows.map(function (r) { return [r.id, r]; })); mother1 = meta; prevDocs[1] = cur;
        if (slotsMeta.active === 1) { mem.races = slot1; notify('races'); }
        emitSlots();
      });
    }
    var doc = Object.assign({ source: 'excel' }, p.meta || {}, { id: 'slot:' + n, rows: rows, n: rows.length, lastDate: lastDate(rows) });
    var t2 = idb.transaction('meta', 'readwrite'), m2 = t2.objectStore('meta'); m2.put(doc); if (cur) m2.put(cur); else m2.delete('prev:' + n);
    return done(t2).then(function () {
      slotDocs[n] = doc; slotMaps[n] = null; prevDocs[n] = cur;
      if (slotsMeta.active === n) { mem.races = slotMap(n); notify('races'); }
      emitSlots();
    });
  }
  function setActive(n) {
    n = +n;
    if (!okN(n)) return Promise.reject(new Error(NO_N));
    if (!hasRows(n)) return Promise.reject(new Error('そのマザーデータはまだ空だよ'));
    slotsMeta.active = n;
    return putMeta(slotsMeta).then(function () { mem.races = slotMap(n); notify('races'); emitSlots(); });
  }
  function clearSlot(n) {
    n = +n; if (!okSub(n)) return Promise.reject(new Error('1つ目（大井）は空にできないよ'));
    need();
    var prev = prevOf(n), t = idb.transaction('meta', 'readwrite'), ms = t.objectStore('meta'); ms.delete('slot:' + n); if (prev) ms.put(prev);
    return done(t).then(function () {
      slotDocs[n] = null; slotMaps[n] = null; if (prev) prevDocs[n] = prev;
      if (slotsMeta.active === n) return setActive(1);
      emitSlots();
    });
  }
  function renameSlot(n, name) {
    n = +n; if (!okN(n)) return Promise.reject(new Error(NO_N));
    if (n === 1 && FIX1) return Promise.resolve(DEFAULT_NAMES[1]);   // テンゲルデータの 名前は かえない
    name = String(name == null ? '' : name).replace(/\s+/g, ' ').trim().slice(0, 16) || DEFAULT_NAMES[n];
    slotsMeta.names[n] = name;
    return putMeta(slotsMeta).then(function () { emitSlots(); return name; });
  }
  // レースを1つずつ足す・直す（同じ id は上書き）。アプリで入力したレースなど。「ひとつ前」は残さない（まるごと入れ替えたときだけ残す）
  //   第4.335版：opt.keepPrev（まとめてデータを作成・App Store版）の ときは、入れる 前の 中身を「ひとつ前」に 残す
  function upsertRows(n, rows, opt) {
    n = +n; if (!okN(n)) return Promise.reject(new Error(NO_N));
    if (n === 1 && FIX1) return Promise.reject(new Error(NO_ADD1));
    need();
    rows = (rows || []).filter(function (r) { return r && r.id && r.date && r.r; });
    if (n === 1) rows = undup(rows);
    if (!rows.length) return Promise.resolve(null);
    var now = new Date().toISOString();
    if (n === 1) {
      var all = new Map(slot1); rows.forEach(function (r) { all.set(r.id, r); });
      var list = Array.from(all.values());
      var meta = Object.assign({ id: 'mother', source: 'app', embedded: window.__MOTHER_VER || '', dataVer: window.__MOTHER_VER || '' }, mother1 || {}, { n: list.length, lastDate: lastDate(list), edited: now });
      var t = idb.transaction(['races', 'meta'], 'readwrite'), s = t.objectStore('races');
      rows.forEach(function (r) { s.put(r); }); t.objectStore('meta').put(meta);
      return done(t).then(function () {
        slot1 = all; mother1 = meta;
        if (slotsMeta.active === 1) { mem.races = slot1; notify('races'); }
        emitSlots(); return meta;
      });
    }
    var cur = slotDocs[n], map = new Map(((cur && cur.rows) || []).map(function (r) { return [r.id, r]; }));
    rows.forEach(function (r) { map.set(r.id, r); });
    var list2 = Array.from(map.values());
    var doc = Object.assign({ source: 'input', file: '', at: now }, withoutRows(cur) || {}, { id: 'slot:' + n, rows: list2, n: list2.length, lastDate: lastDate(list2), edited: now });
    var prev = opt && opt.keepPrev ? prevOf(n) : null;
    return (prev ? (function () { var t2 = idb.transaction('meta', 'readwrite'), ms = t2.objectStore('meta'); ms.put(doc); ms.put(prev); return done(t2); })() : putMeta(doc)).then(function () {
      slotDocs[n] = doc; slotMaps[n] = null; if (prev) prevDocs[n] = prev;
      if (slotsMeta.active === n) { mem.races = slotMap(n); notify('races'); }
      emitSlots(); return doc;
    });
  }
  // レースを消す（id で）
  function removeRows(n, ids) {
    n = +n; if (!okN(n)) return Promise.reject(new Error(NO_N));
    if (n === 1 && FIX1) return Promise.reject(new Error(NO_ADD1));
    need();
    var gone = {}; (ids || []).forEach(function (id) { gone[id] = 1; });
    var now = new Date().toISOString();
    if (n === 1) {
      var keep = Array.from(slot1.values()).filter(function (r) { return !gone[r.id]; });
      if (keep.length === slot1.size) return Promise.resolve(null);
      if (!keep.length) return Promise.reject(new Error('1つ目は空にできないよ'));
      var meta = Object.assign({ id: 'mother', source: 'app' }, mother1 || {}, { n: keep.length, lastDate: lastDate(keep), edited: now });
      var t = idb.transaction(['races', 'meta'], 'readwrite'), s = t.objectStore('races');
      Object.keys(gone).forEach(function (id) { s.delete(id); }); t.objectStore('meta').put(meta);
      return done(t).then(function () {
        slot1 = new Map(keep.map(function (r) { return [r.id, r]; })); mother1 = meta;
        if (slotsMeta.active === 1) { mem.races = slot1; notify('races'); }
        emitSlots(); return meta;
      });
    }
    var cur = slotDocs[n]; if (!cur || !cur.rows) return Promise.resolve(null);
    var rest = cur.rows.filter(function (r) { return !gone[r.id]; });
    if (rest.length === cur.rows.length) return Promise.resolve(null);
    if (!rest.length) return clearSlot(n);
    var doc = Object.assign({}, withoutRows(cur), { id: 'slot:' + n, rows: rest, n: rest.length, lastDate: lastDate(rest), edited: now });
    return putMeta(doc).then(function () {
      slotDocs[n] = doc; slotMaps[n] = null;
      if (slotsMeta.active === n) { mem.races = slotMap(n); notify('races'); }
      emitSlots(); return doc;
    });
  }
  function slotRows(n) { return Array.from(slotMap(+n).values()); }
  function slotNs() { var a = []; for (var i = 1; i <= NSLOT; i++) a.push(i); return a; }
  function slotInfo() {
    return slotNs().map(function (n) {
      var rows = slotRows(n), ds = rows.map(function (r) { return r.date; }).filter(Boolean).sort();
      var usable = rows.filter(function (r) { return Number(r.cnt == null ? 1 : r.cnt) === 1 && r.p1 && r.p2; }).length;
      var m = n === 1 ? mother1 : slotDocs[n];
      var src = n === 1 ? (m ? (m.source || (String(m.ver || '').indexOf('paste') === 0 ? 'paste' : 'app')) : 'app') : (m ? m.source : '');
      return { n: n, name: slotsMeta.names[n] || DEFAULT_NAMES[n], count: rows.length, usable: usable, formed: wellFormed(rows), first: ds[0] || '', last: ds[ds.length - 1] || '',
        source: src, file: m ? (m.file || '') : '', at: m ? (m.at || '') : '', active: slotsMeta.active === n,
        inputN: rows.filter(function (r) { return r && r.src; }).length, edited: m ? (m.edited || '') : '', fixed: FIX1 && n === 1 };
    });
  }
  function prevInfo(n) {
    var p = prevDocs[+n]; if (!p || !p.rows || !p.rows.length) return null;
    var rows = +n === 1 ? undup(p.rows) : p.rows;   // 戻すときに重複は入らないので、その数で見せる
    var ds = rows.map(function (r) { return r.date; }).filter(Boolean).sort(), m = p.meta || {};
    return { n: rows.length, first: ds[0] || '', last: ds[ds.length - 1] || '', at: p.at || '', source: m.source || '', file: m.file || '' };
  }
  function boot(a) {
    a[1].forEach(function (b) { mem.bets.set(b.id, b); });
    if (a[3]) { slotsMeta.active = +a[3].active || 1; slotNs().forEach(function (n) { if (a[3].names && a[3].names[n]) slotsMeta.names[n] = a[3].names[n]; }); }
    // App Store版：1つ目の 名前は いつも「テンゲルデータ」・前の 版の はじめの 名前（マザーデータ1〜3）は 新しい 名前（マザーデータ①〜③）に
    if (FIX1) slotNs().forEach(function (n) { if (n === 1 || slotsMeta.names[n] === 'マザーデータ' + n) slotsMeta.names[n] = DEFAULT_NAMES[n]; });
    if (!okN(slotsMeta.active)) slotsMeta.active = 1;
    slotDocs[2] = a[4] || null; slotDocs[3] = a[5] || null; slotDocs[4] = NSLOT >= 4 ? (a[11] || null) : null;
    prevDocs[1] = a[6] || null; prevDocs[2] = a[7] || null; prevDocs[3] = a[8] || null; prevDocs[4] = NSLOT >= 4 ? (a[12] || null) : null;
    ocrSet = a[9] && a[9].value && a[9].value.key ? a[9].value : null;
    dataRec = a[10] || null;
    var rows = a[0], meta = a[2], emb = window.__MOTHER || [], embVer = window.__MOTHER_VER || '';
    rows.forEach(function (r) { slot1.set(r.id, r); }); mother1 = meta || null;
    // 「データの更新」で入れたデータの開催場のしるし（アプリに入っているデータと別の開催場になったとき）
    if (meta && meta.source === 'app' && Array.isArray(meta.home) && meta.home.length && Array.isArray(window.__MOTHER_HOME)) window.__MOTHER_HOME = meta.home;
    if (slotsMeta.active !== 1 && !hasRows(slotsMeta.active)) slotsMeta.active = 1;
    mem.races = slotMap(slotsMeta.active);
    // 1つ目（大井）：初めて開いたとき・アプリに入っている大井データが新しくなったとき
    if (!rows.length || !meta) return replaceRaces(emb, { source: 'app', keepPrev: false });
    // 単勝・3連単・着順が1走も入っていない（形のちがうファイルを入れてしまった）ときは、アプリに入っている大井データに戻す
    if (!wellFormed(rows) && wellFormed(emb)) {
      return replaceRaces(emb, { source: 'app', keepPrev: false, keepUser: true }).then(function () {
        notices.push(FIX1 ? '「' + slotsMeta.names[1] + '」を、アプリに入っているデータに戻したよ' : '「' + slotsMeta.names[1] + '」のデータが判定に使えない形（単勝・3連単・着順が入っていない）になっていたから、アプリに入っている大井データ（' + emb.length + '走）に戻したよ');
      });
    }
    if (!embVer || meta.embedded === embVer) return;
    var source = meta.source || (String(meta.ver || '').indexOf('paste') === 0 ? 'paste' : 'app');
    var nl = lastDate(emb), md = function (d) { return d ? (+d.slice(5, 7)) + '/' + (+d.slice(8, 10)) : ''; };
    var newer = FIX1 ? '「' + slotsMeta.names[1] + '」が新しくなったよ' : '「' + slotsMeta.names[1] + '」のデータが新しくなったよ（' + emb.length + '走・' + md(nl) + 'まで）';   // App Store版は テンゲルデータの 数を 出さない
    // 自分で入れたレース（アプリで入力など）は残す
    var mine = userRows(rows).filter(function (r) { var k = rowKey(r); return !emb.some(function (e) { return rowKey(e) === k; }); }).length;
    var mineNote = mine && !FIX1 ? '。自分で入れたレース（' + mine + '走）はそのまま残したよ' : '';
    if (source === 'app') {
      // 「データの更新」で入れたデータのほうが新しい（同じ）ときは、そのまま（アプリの更新で古いデータに戻さない）
      if (meta.dataVer && meta.dataVer >= embVer) { meta.embedded = embVer; mother1 = meta; return putMeta(meta); }
      // 中身が変わったとき（レースが増えた・直した）だけお知らせする
      var off = rows.filter(function (r) { return !r.src; });
      var same = off.length === emb.length && lastDate(off) === nl, k = dupCount(rows);
      return replaceRaces(emb, { source: 'app', keepPrev: false, keepUser: true }).then(function () { if (!same) notices.push('アプリの更新で、' + newer + (k && !FIX1 ? '。重複していたレース（' + k + '走）は消したよ' : '') + mineNote); });
    }
    // まさちゃんがExcelや貼り付けで入れた大井データのほうが新しければ、そのまま残す
    var cur = { last: meta.lastDate || lastDate(rows), n: rows.length };
    if (nl > cur.last || (nl === cur.last && emb.length > cur.n)) {
      return replaceRaces(emb, { source: 'app', keepUser: true }).then(function () { notices.push('アプリの更新で、' + newer + mineNote + (FIX1 ? '' : '。前に入れたデータは「ひとつ前のデータに戻す」で戻せるよ')); });
    }
    meta.embedded = embVer; mother1 = meta; return putMeta(meta);
  }
  // 前の版で入った重複レース（9/2など）が1つ目に残っていたら消す（Excelや貼り付けで入れたデータでも。入れた日時やファイル名はそのまま）
  function dropDups() {
    var all = Array.from(slot1.values()), k = dupCount(all);
    if (!k || !idb) return;
    var rest = undup(all), t = idb.transaction(['races', 'meta'], 'readwrite'), s = t.objectStore('races');
    all.forEach(function (r) { if (DROP[r.id]) s.delete(r.id); });
    var meta = Object.assign({ id: 'mother', source: 'app' }, mother1 || {}, { n: rest.length, lastDate: lastDate(rest) });
    t.objectStore('meta').put(meta);
    return done(t).then(function () {
      slot1 = new Map(rest.map(function (r) { return [r.id, r]; })); mother1 = meta;
      if (slotsMeta.active === 1) { mem.races = slot1; notify('races'); }
      notices.push('「' + slotsMeta.names[1] + '」から、重複していたレース（' + k + '走）を消したよ（' + rest.length + '走に）');
    });
  }
  // 保存場所が開けないときも、アプリに入っている大井データで判定はできるようにする（記録の保存はできない）
  function memoryMode(e) {
    try { if (idb) idb.close(); } catch (x) {}
    idb = null; memOnly = String(e && e.message || e || '');
    var emb = window.__MOTHER || [];
    if (!wellFormed(Array.from(slot1.values()))) { slot1 = new Map(emb.map(function (r) { return [r.id, r]; })); mother1 = null; }
    else slot1 = new Map(undup(Array.from(slot1.values())).map(function (r) { return [r.id, r]; }));
    if (!mother1) mother1 = { id: 'mother', source: 'app', n: slot1.size };
    slotsMeta.active = 1; mem.races = slot1;
    var el = document.createElement('div'); el.id = 'memOnlyBar';
    el.style.cssText = 'position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 12px);z-index:99;background:#A8231B;color:#fff;padding:10px 14px;border-radius:10px;font:14px/1.5 sans-serif';
    el.textContent = window.__NATIVE ? 'アプリの保存場所が開けなかったよ（' + memOnly + '）。判定はできるけど、記録の保存はできないの。アプリを閉じてから、もう一度開いてね'
      : 'iPhoneの保存場所が開けなかったよ（' + memOnly + '）。判定はできるけど、記録の保存はできないの。アプリを上にスワイプして閉じてから、もう一度開いてね（プライベートブラウズのときは切ってね）';
    el.onclick = function () { el.remove(); };
    var show = function () { document.body.appendChild(el); };
    if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
  }
  ready = openDB().then(function (d) {
    idb = d;
    idb.onversionchange = function () { try { idb.close(); } catch (e) {} };
    var g = function (id) { return req(store('meta', 'readonly').get(id)); };
    return Promise.all([req(store('races', 'readonly').getAll()), req(store('bets', 'readonly').getAll()), g('mother'), g('slots'), g('slot:2'), g('slot:3'), g('prev:1'), g('prev:2'), g('prev:3'), g('set:ocr'), g('data')].concat(NSLOT >= 4 ? [g('slot:4'), g('prev:4')] : []));
  }).then(function (a) { return Promise.resolve(boot(a)).then(function () { return Promise.resolve().then(dropDups).catch(function () {}); }); }).catch(memoryMode).then(function () { emitSlots(); });
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}

  function match(d, f) { var k = f[0], op = f[1], v = f[2]; return op === '>=' ? d[k] >= v : op === '<' ? d[k] < v : op === '==' ? d[k] === v : true; }
  function snap(name, filters) {
    var docs = []; mem[name].forEach(function (d) { if (filters.every(function (f) { return match(d, f); })) docs.push({ id: d.id, exists: true, data: function () { return d; }, metadata: { fromCache: false, hasPendingWrites: false } }); });
    return { docs: docs, size: docs.length, empty: !docs.length, docChanges: function () { return []; }, metadata: { fromCache: false, hasPendingWrites: false } };
  }
  function notify(name) { lis[name].forEach(function (x) { try { x[1](snap(name, x[0])); } catch (e) {} }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function docRef(name, id) {
    function put(doc) { need(); var t = idb.transaction(name, 'readwrite'); t.objectStore(name).put(doc); return done(t).then(function () { mem[name].set(id, doc); notify(name); }); }
    function guard() { return name === 'bets' ? ready : Promise.reject({ code: 'invalid_argument', message: 'マザーデータは「設定」タブの「マザーデータ」から入れ替えてね' }); }
    return { id: id, path: name + '/' + id,
      get: function () { return ready.then(function () { var d = mem[name].get(id); return { id: id, exists: !!d, data: function () { return d; } }; }); },
      set: function (data) { return guard().then(function () { var d = clone(data); d.id = id; return put(d); }); },
      update: function (data) { return guard().then(function () { var old = mem[name].get(id); if (!old) throw { code: 'invalid_argument', message: 'まだない記録だよ' }; var d = Object.assign(clone(old), clone(data)); d.id = id; return put(d); }); },
      delete: function () { return guard().then(function () { need(); var t = idb.transaction(name, 'readwrite'); t.objectStore(name).delete(id); return done(t).then(function () { mem[name].delete(id); notify(name); }); }); },
      onSnapshot: function () { return function () {}; } };
  }
  function query(name, filters) {
    return { where: function (f, op, v) { return query(name, filters.concat([[f, op, v]])); }, limit: function () { return query(name, filters); }, orderBy: function () { return query(name, filters); },
      get: function () { return ready.then(function () { return snap(name, filters); }); },
      onSnapshot: function (cb) { var e = [filters, cb]; lis[name].push(e); ready.then(function () { cb(snap(name, filters)); }); return function () { lis[name] = lis[name].filter(function (x) { return x !== e; }); }; },
      doc: function (id) { return docRef(name, id); } };
  }
  var db = { collection: function (n) { return query(n, []); }, doc: function (p) { var a = p.split('/'); return docRef(a[0], a[1]); } };

  // ===== データの更新：1つ目のマザーデータ（アプリに入っているデータ）の新しい版を、ネットから読んで入れる =====
  // 読むのはデータ（レースの表）だけ。プログラムは読まない。入れても、自分で入れたレース・記録・設定はそのまま（前のデータは「ひとつ前」に残す）
  var ROW_NUM = ['r', 'dist', 'n', 'tan1', 's1', 'p1', 'p2', 'p3', 's5', 's10', 'umatanPay', 'sanrenPay', 'cnt'];
  function cleanRow(r) {
    var o = { id: String(r.id), date: String(r.date), venue: String(r.venue || ''), baba: String(r.baba || ''), surface: r.surface === '芝' ? '芝' : 'ダ', note: r.note == null ? '' : String(r.note).slice(0, 200) };
    ROW_NUM.forEach(function (k) { var v = r[k]; o[k] = v === null || v === undefined || v === '' || !isFinite(+v) ? null : +v; });
    if (o.cnt == null) o.cnt = 1;
    return o;
  }
  function remoteBad(doc) {
    if (!doc || doc.app !== 'tengel' || doc.kind !== 'mother' || typeof doc.ver !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(doc.ver)) return 'データの形がちがうよ';
    if (doc.minApp && String(window.__APP_VER || '') < String(doc.minApp)) return 'このデータは新しい版のアプリ用だよ。先にアプリを更新してね';
    var rows = doc.rows;
    if (!Array.isArray(rows) || rows.length < 20) return 'データのレースが少なすぎるよ';
    var ok = rows.filter(function (r) { return r && typeof r.id === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(String(r.date)) && +r.r >= 1 && +r.r <= 16; }).length;
    if (ok !== rows.length) return 'データの中に読めないレースがあるよ';
    if (wellFormed(rows) < rows.length / 2) return 'データが判定に使えない形だよ';
    return '';
  }
  // いま入っている、アプリのデータの版（アプリに入っている版か、データの更新で入れた版の新しいほう）
  function curDataVer() {
    var m = mother1 || {}, v = window.__MOTHER_VER || '';
    if ((m.source || 'app') === 'app' && m.dataVer && m.dataVer > v) v = m.dataVer;
    if (dataRec && dataRec.ver && dataRec.ver > v) v = dataRec.ver;
    return v;
  }
  // 第4.155版（まさちゃん 2026/11/11「入れていいよ！」）：データの更新の ファイルは 標準の 暗号（AES-GCM）で 封じて ある（dataseal.py）。
  //   開く のは アプリに お願いする（iOS に 入って いる 暗号＝Apple CryptoKit：DataSeal.swift の unseal）＝ この 画面は 暗号の 計算を 持たない。
  //   鍵は アプリの 中の window.__DATA_KEY。封じて いない ふつうの JSON も 読める。前の スクランブル（sc:1・第4.124〜4.154版の 独自の 計算）は もう 読まない
  function unseal(doc) {
    if (!doc || doc.sc === undefined) return Promise.resolve(doc);
    var key = String(window.__DATA_KEY || '');
    if (doc.sc !== 2 || !window.TengelNative || !/^[0-9a-f]{32}$/.test(key) || !/^[0-9a-f]{24}$/.test(String(doc.iv || '')) || !/^(?:[0-9a-f]{2}){17,}$/.test(String(doc.data || ''))) return Promise.reject(new Error('データの形がちがうよ'));
    return window.TengelNative.call('unseal', { key: key, iv: doc.iv, data: doc.data }).then(function (txt) {
      var out = null;
      try { out = JSON.parse(String(txt)); } catch (e) { out = null; }
      if (!out || out.app !== 'tengel') throw new Error('データの形がちがうよ');
      return out;
    }, function () { throw new Error('データの形がちがうよ'); });
  }
  if (window.__TENGEL_TEST_HOOKS) window.__unseal = unseal;   // テスト用（ふだんは 出さない）
  function checkRemote() {
    var url = window.__DATA_URL || '';
    if (!url) return Promise.reject(new Error('この版では、データの更新は使えないよ'));
    return fetch(url + (url.indexOf('?') < 0 ? '?' : '&') + 't=' + Date.now(), { cache: 'no-store' })
      .catch(function () { throw new Error('通信できなかったよ。電波がいいところでもう一度試してね'); })
      .then(function (r) {
        if (r.status === 404) return null;   // 公開しているデータがない＝新しいデータはない
        if (!r.ok) throw new Error('確かめられなかったよ（' + r.status + '）。時間をおいてもう一度試してね');
        return r.json().catch(function () { throw new Error('データの形がちがうよ'); });
      })
      .then(function (doc) {
        if (doc === null) return { none: true, newer: false, cur: curDataVer() };
        return unseal(doc).then(function (doc) {
          var bad = remoteBad(doc); if (bad) throw new Error(bad);
          var ds = doc.rows.map(function (r) { return r.date; }).sort(), cur = curDataVer();
          var m = mother1 || {};
          return { ver: doc.ver, n: doc.rows.length, first: ds[0], last: ds[ds.length - 1], cur: cur, newer: doc.ver > cur,
            own: (m.source || 'app') !== 'app', mine: userRows(Array.from(slot1.values())).length, doc: doc };
        });
      });
  }
  function applyRemote(doc) {
    var bad = remoteBad(doc); if (bad) return Promise.reject(new Error(bad));
    var rows = doc.rows.map(cleanRow), home = Array.isArray(doc.home) ? doc.home.map(String) : null;
    var before = userRows(Array.from(slot1.values())).length;
    return replaceRaces(rows, { source: 'app', keepUser: true, dataVer: doc.ver, home: home }).then(function (meta) {
      if (meta.home && Array.isArray(window.__MOTHER_HOME)) window.__MOTHER_HOME = meta.home;
      dataRec = { id: 'data', ver: doc.ver, at: new Date().toISOString(), n: rows.length };
      return putMeta(dataRec).catch(function () {}).then(function () {
        var kept = userRows(Array.from(slot1.values())).length;
        return { n: rows.length, kept: kept, dropped: Math.max(0, before - kept), last: lastDate(rows), ver: doc.ver };
      });
    });
  }

  function loadImage(file) {
    return new Promise(function (res, rej) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () { URL.revokeObjectURL(u); res(im); };
      im.onerror = function () { URL.revokeObjectURL(u); rej({ code: 'image_rejected' }); };
      im.src = u;
    });
  }
  // 長い辺を max px（ふつう2000）までに縮めてJPEGにする（文字は読めるまま、送る量と料金をおさえる）
  //   第4.255版（2回目）：max に 関数（はば, 高さ → 倍率）も わたせる（アプリ版の 読み取り：ocrScale）
  function toJpeg(file, max, q) {
    return loadImage(file).then(function (im) {
      var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
      if (!w || !h) throw { code: 'image_rejected' };
      var k = typeof max === 'function' ? max(w, h) : Math.min(1, (max || 2000) / Math.max(w, h)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
      var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', q || 0.9).split(',')[1];
    });
  }
  /*@web-only*/
  // ===== 画像の読み取り：オッズのスクショを Claude（Anthropic の API）で読む =====
  // APIキーはまさちゃんのもの。このiPhoneの中（meta 'set:ocr'）にだけ保存して、ほかには送らない（Anthropic に直接送るだけ）
  var OCR_MODELS = { std: 'claude-sonnet-5-5', eco: 'claude-haiku-5-5' };
  var OCR_SYSTEM = 'あなたは日本の競馬のオッズ画面のスクリーンショットを、正確に書き写す係です。画面に書かれている数字と文字だけを読み取り、指示された形のJSONだけを返します。説明文やコードブロックの印は付けません。';
  function apiCall(set, body, model) {
    body.model = model || OCR_MODELS[set.model] || OCR_MODELS.std;
    var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, tm = ctl ? setTimeout(function () { ctl.abort(); }, 120000) : null;
    return fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', signal: ctl ? ctl.signal : undefined,
      headers: { 'x-api-key': set.key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json', 'anthropic-dangerous-direct-browser-access': 'true' },
      body: JSON.stringify(body)
    }).catch(function () { throw { code: 'network' }; }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (tm) clearTimeout(tm);
        if (r.ok) {
          if (d.stop_reason === 'refusal') throw { code: 'refused' };
          return (d.content || []).filter(function (c) { return c && c.type === 'text'; }).map(function (c) { return c.text; }).join('');
        }
        var et = (d && d.error && d.error.type) || '', em = (d && d.error && d.error.message) || '';
        if (/credit balance|billing/i.test(em)) throw { code: 'no_credit', message: em };
        if (r.status === 401 || r.status === 403 || et === 'authentication_error' || et === 'permission_error') throw { code: 'bad_key', message: em };
        if (r.status === 404 || et === 'not_found_error') throw { code: 'bad_model', message: em };
        if (r.status === 429 || et === 'rate_limit_error') throw { code: 'rate_limited', message: em };
        if (r.status === 413 || /image/i.test(em)) throw { code: 'image_rejected', message: em };
        if (r.status >= 500 || et === 'overloaded_error' || et === 'api_error') throw { code: 'busy', message: em };
        throw { code: 'api_error', message: em || ('HTTP ' + r.status) };
      });
    }, function (e) { if (tm) clearTimeout(tm); throw e; });
  }
  // 決めたモデルが見つからないときは、標準のモデルでもう一度だけ試す
  function apiCallWithFallback(set, body) {
    return apiCall(set, JSON.parse(JSON.stringify(body))).catch(function (e) {
      if (e && e.code === 'bad_model' && set.model !== 'std') return apiCall(set, body, OCR_MODELS.std);
      throw e;
    });
  }
  function pickJSON(text) {
    var s = String(text || ''), a = s.indexOf('{'), b = s.lastIndexOf('}');
    if (a < 0 || b <= a) throw { code: 'invalid_json' };
    try { return JSON.parse(s.slice(a, b + 1)); } catch (e) { throw { code: 'invalid_json' }; }
  }
  var sampleWeb = {
    hasKey: function () { return !!(ocrSet && ocrSet.key); },
    limits: function () { return Promise.resolve({ images: { maxCount: 3, mediaTypes: ['image/*'] } }); },
    json: function (prompt, opt) {
      var files = ((opt && opt.images) || []).slice(0, 3);
      return ready.then(function () {
        if (!ocrSet || !ocrSet.key) throw { code: 'need_key' };
        return Promise.all(files.map(function (f) { return toJpeg(f); }));
      }).then(function (imgs) {
        var content = imgs.map(function (b64) { return { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: b64 } }; });
        content.push({ type: 'text', text: prompt });
        return apiCallWithFallback(ocrSet, { max_tokens: 3000, system: OCR_SYSTEM, messages: [{ role: 'user', content: content }] });
      }).then(pickJSON);
    }
  };
  // 設定タブ「保存して試す」用：このキーで読めるか
  function ocrTest(key, model) {
    var set = { key: String(key || '').trim(), model: model === 'eco' ? 'eco' : 'std' };
    return apiCallWithFallback(set, { max_tokens: 16, messages: [{ role: 'user', content: '「OK」とだけ返してください。' }] });
  }
  /*@/web-only*/
  // アプリ版：画像の文字はこの端末の中で読む（AppleのVision。APIキーも料金もいらない・どこにも送らない）。表の組み立ては ocr_local.js
  // 画像（1〜3枚）→ 読めた文字と位置（画像ごと）
  //   log（第4.228版・オッズの 画面 だけ）：あれば 読めなかった 馬番の 所を 読み直す（fixGaps）。log に 数を 入れる
  // 第4.255版（2回目）：読み取りの 画像の 大きさ。長い 辺 2600 まで（今まで どおり）。ただし はば 1600・高さ 4000 までの 縦に 長い 画像
  //   （三連複と 三連単が 1まいに 入った 画面・大きい iPhone の スクショ など）は 元の 大きさの まま
  //   （GitHub の Mac run 236：1170×3879 の 画面を 784×2600 に 小さく したら、三連単の 表の 色の 四角の 数字を 3つ 読まなかった）
  function ocrScale(w, h) { var L = Math.max(w, h), S = Math.min(w, h); return Math.min(1, Math.max(2600 / L, Math.min(1600 / S, 4000 / L))); }
  function readAllLocal(files, log) {
    if (!window.TengelOCR) return Promise.reject({ code: 'ocr_failed', message: 'no parser' });
    return Promise.all(files.map(function (f) { return toJpeg(f, ocrScale, 0.92); })).then(function (imgs) {
      var one = function (i) {
        if (i >= imgs.length) return Promise.resolve([]);
        return window.TengelNative.readText(imgs[i]).then(function (r) {
          if (!r || !r.ok) throw { code: r && r.error === 'image_rejected' ? 'image_rejected' : 'ocr_failed', message: r && r.error };
          return (log ? fixGaps(imgs[i], r.lines || [], log) : Promise.resolve(r.lines || [])).then(function (ls) {
            return one(i + 1).then(function (rest) { return [ls].concat(rest); });
          });
        });
      };
      return one(0).then(function (all) { all.imgs = imgs; return all; });      // 第4.251版：読み直し（fixMiss）で 使う 画像
    });
  }
  // 第4.251版（まさちゃん 11/29 22:58「読み込むごとにユーザーのポイントを消費するからレース判定はミスがない仕組みにして！」）：
  //   判定に いる 項目が 読めなかった ときは、その 所だけ 切り取って 大きく して もう一度 読む（fixGaps と 同じ しかけ・使うのは 画面から 読めた 字 だけ）
  //   ① 3連単1位：人気順の 表の 1位の 行（2位の 行の 1行 上：ocr_local.js の triSpots）→ その 行を 読み直しの 字に 置きかえて 読み直す（triMend）
  //   ② 馬場：表の 見出しより 上の「天候」「馬場」「ダート」「芝」の 行（babaSpots）→ 読めた 字から 馬場（babaOf）
  //   log.fix＝{ tri: { n, hit }, baba: { n, hit } }（テストで 見る）
  var MISS_TRIES = [{ scale: 2 }, { scale: 3, langs: ['ja-JP'] }];
  // 第4.317版：テスト だけ：字の 行を 小さく（[字, x, y, はば, 高さ]・小数 3けた）
  function lineRow(l) { var r = function (v) { return Math.round((+v || 0) * 1000) / 1000; }; return [String(l.text), r(l.x), r(l.y), r(l.w), r(l.h)]; }
  function readCrop(b64, crop, T) {
    var opt = { crop: crop, scale: T.scale }; if (T.fast) opt.fast = true; if (T.langs) opt.langs = T.langs;
    return window.TengelNative.readText(b64, opt).then(function (r) { return r && r.ok ? (r.lines || []) : null; }, function () { return null; });
  }
  // spots を 順に、読み方を かえて（MISS_TRIES）ためす。got(spot, lines) が true を 返したら その spot は おしまい。当たった 数を 返す
  function trySpots(b64, spots, got) {
    var k = 0, hits = 0;
    var next = function () {
      if (k >= spots.length) return Promise.resolve(hits);
      var sp = spots[k++], t = 0;
      var tryOne = function () {
        if (t >= MISS_TRIES.length) return next();
        return readCrop(b64, sp.crop, MISS_TRIES[t++]).then(function (ls) { if (ls && got(sp, ls)) { hits++; return next(); } return tryOne(); });
      };
      return tryOne();
    };
    return next();
  }
  // 第4.255版（2回目）：3連単の 表の 白い 四角（1枠＝1番）
  //   GitHub の Mac で 本物の Vision が、南関東の 公式アプリの 形の 三連単の 表（架空の 見本）で 白い 四角の「1」を 読まなかった・枠線ごと「11」と 読んだ。
  //   → 表の 1着〜3着の 四角（ocr_local.js の triCells）の 色を 画像で 見る。白い 四角（中が 白・上下 左右に 濃い 枠線〈四角の 形〉）は 1番（15頭 までは 1枠は 1番 だけ）。
  //     読めなかった 所に「1」を 入れる・読みまちがい（「11」など）を「1」に 直す。色の 四角なのに「1」と 読んだ 所は 消す（組番は 手で 入れて もらう）
  //   まちがえない ための しばり：
  //   ・頭数が 15頭 まで（16頭 からは 1枠に 2頭）。頭数が わからない ときは「2」と 読めた 色の 四角が 2つ 以上（2番が 1枠で ない＝15頭 まで）
  //   ・枠の 色の 表で ある こと：「2」〜 と 読めた 四角の 6割 以上が 色の 四角（白い 四角は 2割5分 まで）・「1」と 読めた 四角は 白い ほうが 多い
  //   log.fix.box＝{ n：見た 四角・color・white（「2」〜 と 読めた 四角の 色・白）・one（「1」と 読めた 四角）・set（1に した）・cut（消した）・why（使わなかった わけ）}
  function pixels(b64, y0, y1) {
    return new Promise(function (res) {
      var im = new Image();
      im.onload = function () {
        try {
          var W = im.naturalWidth || im.width, H = im.naturalHeight || im.height, a = Math.max(0, Math.floor(y0 * H)), b = Math.min(H, Math.ceil(y1 * H));
          if (!W || !H || b - a < 4) return res(null);
          var c = document.createElement('canvas'); c.width = W; c.height = b - a;
          var g = c.getContext('2d'); g.drawImage(im, 0, -a);
          res({ W: W, H: H, y0: a, w: W, h: b - a, d: g.getImageData(0, 0, W, b - a).data });
        } catch (e) { res(null); }
      };
      im.onerror = function () { res(null); };
      im.src = 'data:image/jpeg;base64,' + b64;
    });
  }
  function isWhite(c) { return !!c && c[0] > 200 && c[1] > 200 && c[2] > 200; }
  function isNear(a, b, t) { return Math.abs(a[0] - b[0]) <= t && Math.abs(a[1] - b[1]) <= t && Math.abs(a[2] - b[2]) <= t; }
  function lum(c) { return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]; }
  // 四角の 形（まん中の 見当 (x, y)・数の 字の 高さ g：画素）→ 'white'（白い 四角）｜'color'（色の 四角）｜null（どちらでも ない・わからない）
  //   まわりの 窓（まん中から 字の 高さの 1.3倍）の 中で、列ごと・行ごとに 色の 画素を 数えて 四角の はばと 高さを はかる（まん中の 見当が 少し ずれても よい）
  //   ・白い 四角：左右に 濃い 縦の 線（字の 高さ 以上の 長さ・字の まん中から 0.35g より 外）・その あいだの 上下に 濃い 横の 線。
  //     はば・高さが 字の 高さの 1.1〜2.6倍で ほぼ 同じ（正方形）・中の 4すみが 白い
  //   ・色の 四角：字に かからない 8か所の うち 5か所 以上が 同じ 白くない 色。その 色の 列・行の つながりが 窓の 中で おわる（四角の はば）・正方形
  //   第4.256版：boxGeo は 四角の 場所も 返す（{ kind, x0, x1, y0, y1：画素〈白い 四角は 枠線の 内がわ〉, fill：色の 四角の 色 }）→ 読み直しの きれいな 画像（holeFix）
  function boxKind(P, x, y, g) { var q = boxGeo(P, x, y, g); return q ? q.kind : null; }
  function boxGeo(P, x, y, g) {
    var R = Math.round(1.3 * g), cx = Math.round(x), cy = Math.round(y), N = 2 * R + 1, i, j, c;
    if (!(g >= 6) || cx - R < 0 || cx + R >= P.w || cy - R < P.y0 || cy + R >= P.y0 + P.h) return null;
    var px = function (a, b) { var k = ((cy - R + b - P.y0) * P.w + (cx - R + a)) * 4; return [P.d[k], P.d[k + 1], P.d[k + 2]]; };   // (a, b)＝窓の 中の 位置
    var sq = function (w, h) { return w >= 1.1 * g && w <= 2.6 * g && Math.abs(w - h) <= 0.25 * Math.max(w, h); };
    // ① 白い 四角
    var D = new Uint8Array(N * N), colD = new Array(N).fill(0), lo = Math.round(0.35 * g);
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) if (lum(px(i, j)) < 140) { D[j * N + i] = 1; colD[i]++; }
    var L = -1, Rt = -1, T = -1, B = -1;
    for (i = R - lo; i >= 0; i--) if (colD[i] >= g) { L = i; break; }
    for (i = R + lo; i < N; i++) if (colD[i] >= g) { Rt = i; break; }
    if (L >= 0 && Rt >= 0) {
      var w = Rt - L, rowD = [];
      for (j = 0; j < N; j++) { c = 0; for (i = L; i <= Rt; i++) c += D[j * N + i]; rowD.push(c); }
      for (j = R - lo; j >= 0; j--) if (rowD[j] >= 0.6 * w) { T = j; break; }
      for (j = R + lo; j < N; j++) if (rowD[j] >= 0.6 * w) { B = j; break; }
      if (T >= 0 && B >= 0 && sq(w, B - T)) {
        var mx = (L + Rt) / 2, my = (T + B) / 2, h = B - T;
        if ([[-1, -1], [1, -1], [-1, 1], [1, 1]].every(function (s) { return isWhite(px(Math.round(mx + s[0] * 0.3 * w), Math.round(my + s[1] * 0.3 * h))); })) return { kind: 'white', x0: cx - R + L, x1: cx - R + Rt, y0: cy - R + T, y1: cy - R + B };
      }
    }
    // ② 色の 四角：窓の 中で いちばん 多い 白くない 色（それに 近い 色が 窓の 12% 以上）→ その 色の 列・行の つながりで いちばん 大きい もの
    var hist = {}, top = null;
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
      var q = px(i, j); if (isWhite(q)) continue;
      var key = (q[0] >> 5) * 64 + (q[1] >> 5) * 8 + (q[2] >> 5), e = hist[key] || (hist[key] = { n: 0, r: 0, g: 0, b: 0 });
      e.n++; e.r += q[0]; e.g += q[1]; e.b += q[2]; if (!top || e.n > top.n) top = e;
    }
    if (!top) return null;
    var f = [top.r / top.n, top.g / top.n, top.b / top.n], F = new Uint8Array(N * N), colF = new Array(N).fill(0), nf = 0;
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) if (isNear(px(i, j), f, 70)) { F[j * N + i] = 1; colF[i]++; nf++; }
    if (nf < 0.12 * N * N) return null;
    var run = function (arr, need) {        // need 以上が つづく ところで 合計が いちばん 大きい [はじめ, おわり]（窓の はしに ついたら null）
      var bestR = null, st = -1, sum = 0;
      for (var t = 0; t <= arr.length; t++) {
        if (t < arr.length && arr[t] >= need) { if (st < 0) { st = t; sum = 0; } sum += arr[t]; continue; }
        if (st >= 0 && (!bestR || sum > bestR.s)) bestR = { a: st, b: t - 1, s: sum };
        st = -1;
      }
      return bestR && bestR.a > 0 && bestR.b < arr.length - 1 ? bestR : null;
    };
    var cr = run(colF, 0.5 * g); if (!cr) return null;
    var wc = cr.b - cr.a + 1, rowF = [];
    for (j = 0; j < N; j++) { c = 0; for (i = cr.a; i <= cr.b; i++) c += F[j * N + i]; rowF.push(c); }
    var rr = run(rowF, 0.5 * wc); if (!rr) return null;
    if (Math.abs((cr.a + cr.b) / 2 - R) > 0.5 * g || Math.abs((rr.a + rr.b) / 2 - R) > 0.5 * g) return null;
    return sq(wc, rr.b - rr.a + 1) ? { kind: 'color', x0: cx - R + cr.a, x1: cx - R + cr.b, y0: cy - R + rr.a, y1: cy - R + rr.b, fill: f } : null;
  }
  function boxFix(all, d, log) {
    var O = window.TengelOCR, imgs = all.imgs || [], k = -1, T = null;
    var n = +d.n || 0, nh = d.horses ? d.horses.length : 0;
    try {
      if (!O.triCells || !O.triFix || n > 15 || nh > 15) return Promise.resolve(d);      // 16頭 からは 1枠に 2頭
      var best = 2; (d._docs || []).forEach(function (x, i) { if (x.tri > best) { best = x.tri; k = i; } });
      if (k < 0 || !imgs[k]) return Promise.resolve(d);
      T = O.triCells(all[k]); if (!T || T.rows.length < 3) return Promise.resolve(d);
    } catch (e) { return Promise.resolve(d); }
    var ys = T.rows.map(function (r) { return r.y; });
    return pixels(imgs[k], Math.min.apply(null, ys) - 2 * T.g, Math.max.apply(null, ys) + 2 * T.g).then(function (P) {
      if (!P) return d;
      var g = T.g * P.H, cells = [];
      T.rows.forEach(function (r) { r.cells.forEach(function (c) { if (!c.multi) cells.push({ r: r, c: c, k: boxKind(P, c.x * P.W, r.y * P.H, g) }); }); });
      var is = function (k) { return function (q) { return q.k === k; }; };
      var two = cells.filter(function (q) { return q.c.v != null && q.c.v !== 1; }), o1 = cells.filter(function (q) { return q.c.v === 1; });
      var col = two.filter(is('color')).length, wh = two.filter(is('white')).length;
      var c2 = cells.filter(function (q) { return q.c.v === 2 && q.k === 'color'; }).length;
      var B = log.fix.box = { n: cells.length, color: col, white: wh, one: o1.length, set: 0, cut: 0 };
      if (!(n >= 2) && c2 < 2) { B.why = 'n'; return d; }
      if (col < 3 || col < 0.6 * two.length || wh > 0.25 * two.length || o1.filter(is('color')).length > o1.filter(is('white')).length) { B.why = 'kind'; return d; }
      var fx = [];
      cells.forEach(function (q) {
        var c = q.c;
        if (q.k === 'white' && c.v !== 1) {
          if (c.v == null) fx.push({ li: -1, x: c.x, y: q.r.y, h: q.r.h, v: 1 });
          else if (c.li >= 0) fx.push({ li: c.li, v: 1 });
          else return;
          B.set++;
        } else if (q.k === 'color' && c.v === 1 && c.li >= 0) { fx.push({ li: c.li, v: null }); B.cut++; }
      });
      if (!fx.length) return d;
      var nl = O.triFix(all[k], fx), d1 = O.parse(all.map(function (l, i) { return i === k ? nl : l; }));
      all[k] = nl; if (d.baba && !d1.baba) d1.baba = d.baba; return d1;
    }).catch(function () { return d; });
  }
  // 第4.256版（まさちゃん 12/01 08:41「やって！」「web版で読み取れなかったことが一度も無いのにアプリ版からいきなり何度も起きてる。無くして」）：
  //   3連単の 表で 組番が 欠けた 行（四角の 数字を 読まなかった）・枠の 色と 合わない 数を 読んだ 四角を 読み直して うめる
  //   ① きれいに した 画像で 読む（1回）：欠けた 行の 1着〜3着の 四角を 画像で 見て（boxGeo）、四角の 中の 数字 だけを「白地に 黒い 字」に 描き直して
  //      ふつうの 字の 行の ように つめて 並べた 画像を 読む（色の 四角の 白い 字・白い 四角の 枠線で 読み落とさない・読みまちがえない）
  //   ② まだ 欠けて いる 1位・5位・10位の 行は、その 行を 切り取って 大きく して 読む（HOLE_TRIES）
  //   入れるのは 欠けた 四角 だけ（読めた 数は かえない）。入れる 数の しばり：1〜頭数・行の ほかの 数と ちがう・四角の 色と 枠が 合う
  //   （白い 四角＝1枠・色の 四角＝1枠 では ない。画面の「○頭」が わかる ときは 枠番〈wakuOf〉の 色が 表の ほかの 四角と 同じ）
  //   枠の 色と 合わない 数（白い 四角なのに 1枠で ない 数 など）は、読み直して 合う 数が なければ 消す（まちがった 数は 入れない・組番は 手で 入れて もらう）
  //   枠の 色で しばるのは 枠の 色の 表（boxFix と 同じ）だけ。頭数で 枠の 色まで 見るのは、読めた 数の 枠と 四角が ほぼ 合う とき だけ（頭数が この 表と ちがう 画面の ことが ある）
  //   log.fix.hole＝{ rows：欠けた 行, cells：欠けた 四角, clean：①で 入れた 数, crop：②で 入れた 数, cut：消した 数, left：のこった 行, calls：読んだ 回数,
  //     waku：'n'（頭数と 枠の 色で 見た）・'kind'（白い 四角＝1枠 だけ 見た）・''（枠の 色の 表で ない）}
  var HOLE_TRIES = [{ scale: 2 }, { scale: 3, fast: true, langs: ['en-US'] }];
  function holeFix(all, d, log) {
    var O = window.TengelOCR, imgs = all.imgs || [], k = -1, T = null, n = +d._nHead || 0;
    try {
      if (!O.triCells || !O.triFix || !O.triPick || !O.wakuOf) return Promise.resolve(d);
      var best = 2; (d._docs || []).forEach(function (x, i) { if (x.tri > best) { best = x.tri; k = i; } });
      if (k < 0 || !imgs[k]) return Promise.resolve(d);
      T = O.triCells(all[k]); if (!T || T.rows.length < 3) return Promise.resolve(d);
    } catch (e) { return Promise.resolve(d); }
    var ys = T.rows.map(function (r) { return r.y; }).sort(function (a, b) { return a - b; }), gs = [];
    for (var q = 1; q < ys.length; q++) gs.push(ys[q] - ys[q - 1]);
    gs.sort(function (a, b) { return a - b; });
    var pitch = gs.length ? gs[gs.length >> 1] : 3 * T.g;
    return pixels(imgs[k], ys[0] - 2 * T.g, ys[ys.length - 1] + 2 * T.g).then(function (P) {
      if (!P) return d;
      var g = T.g * P.H;
      T.rows.forEach(function (r) {
        var xs = r.cells.map(function (c) { return c.x; });
        r.b = [xs[0] - (xs[1] - xs[0]) / 2, (xs[0] + xs[1]) / 2, (xs[1] + xs[2]) / 2, xs[2] + (xs[2] - xs[1]) / 2];
        r.cells.forEach(function (c) { c.geo = c.multi ? null : boxGeo(P, c.x * P.W, r.y * P.H, g); });
      });
      // 枠の 色の 表か（boxFix と 同じ：「2」〜 と 読めた 四角の 6割 以上が 色の 四角・白い 四角は 2割5分 まで）。ちがう 表（四角が ぜんぶ 白い など）は 四角の 色で 数を しばらない
      var all3 = [];
      T.rows.forEach(function (r) { r.cells.forEach(function (c) { if (c.geo && c.v != null) all3.push(c); }); });
      var two = all3.filter(function (c) { return c.v !== 1; }), nCol = two.filter(function (c) { return c.geo.kind === 'color'; }).length;
      var wakuT = nCol >= 3 && nCol >= 0.6 * two.length && two.length - nCol <= 0.25 * two.length;
      // 枠の 色：画面の「○頭」が わかる ときに、読めた 数の 色の 四角を 枠ごとに まとめる。
      //   使わない とき（頭数が この 表と 合わない）：読めた 数の 枠（白い 四角＝1枠）が 四角と 合わない 数が 多い・同じ 枠で 色が ちがう・ちがう 枠で 色が 同じ
      var pal = null;
      if (wakuT && n >= 2 && n <= 18) {
        var grp = {}, ok = true, agree = 0, dis = 0;
        all3.forEach(function (c) {
          if (c.v > n && c.v <= 18) { dis++; return; }        // 頭数より 大きい 数（読みまちがい・頭数が この 表と ちがう）
          if (!(c.v >= 1 && c.v <= n)) return;
          var w = O.wakuOf(c.v, n); if ((c.geo.kind === 'white') === (w === 1)) agree++; else dis++;
          if (c.geo.kind === 'color' && w !== 1) (grp[w] = grp[w] || []).push(c.geo.fill);
        });
        if (agree < 4 || dis > Math.max(1, 0.15 * agree)) ok = false;
        var mid = function (a) { return [0, 1, 2].map(function (t) { var v = a.map(function (f) { return f[t]; }).sort(function (x, y) { return x - y; }); return v[v.length >> 1]; }); };
        pal = {};
        Object.keys(grp).forEach(function (w) { var m = mid(grp[w]); if (grp[w].filter(function (f) { return !isNear(f, m, 60); }).length * 3 > grp[w].length) ok = false; pal[w] = m; });
        var ws = Object.keys(pal);
        ws.forEach(function (a) { ws.forEach(function (b) { if (+a < +b && isNear(pal[a], pal[b], 30)) ok = false; }); });
        if (!ok) pal = null;
      }
      var fits = function (c, v) {        // 四角 c に 数 v は 合うか
        if (!(v >= 1 && v <= (pal ? n : 18))) return false;
        var q = c.geo; if (!q || !wakuT) return true;
        if (pal) {
          var w = O.wakuOf(v, n); if (!w) return false;
          if (q.kind === 'white') return w === 1;
          if (w === 1) return false;
          if (pal[w]) return isNear(q.fill, pal[w], 60);
          return !Object.keys(pal).some(function (w2) { return isNear(q.fill, pal[w2], 40); });
        }
        return q.kind === 'white' ? v <= 2 : v !== 1;
      };
      var rowsH = [], cells = 0;
      T.rows.forEach(function (r) {
        var vs = r.cells.map(function (c) { return c.v; });
        r.cells.forEach(function (c) {
          if (c.multi) return;
          var bad = !(c.v >= 1 && c.v <= (pal ? n : 18)), dup = !bad && vs.filter(function (v) { return v === c.v; }).length > 1;
          c.cf = !bad && !dup && !!c.geo && !fits(c, c.v);
          c.bv = bad && c.v != null;        // 読めたが 1〜頭数（わからなければ 18）の 外の 数
          c.need = bad || dup || c.cf; if (c.need) cells++;
        });
        if (r.cells.some(function (c) { return c.need; })) rowsH.push(r);
      });
      var H = log.fix.hole = { rows: rowsH.length, cells: cells, clean: 0, crop: 0, cut: 0, left: 0, calls: 0, waku: pal ? 'n' : wakuT ? 'kind' : '' };
      if (!rowsH.length) return d;
      var fx = [];
      var setRow = function (r, got, how) {        // 読み直しで 読めた 数（got）を 欠けた 四角に 入れる
        var cur = r.cells.map(function (c) { return c.need ? null : c.v; });
        r.cells.forEach(function (c, j) {
          var v = got[j]; if (!c.need || v == null || !fits(c, v)) return;
          if (cur.some(function (u, t) { return t !== j && u === v; })) return;
          if (c.v != null && c.li < 0) return;        // ほかの 字と いっしょに 読めた 字は 置きかえられない
          cur[j] = v;
          fx.push(c.v == null ? { li: -1, x: c.x, y: r.y, h: r.h, v: v } : { li: c.li, v: v });
          c.need = false; c.cf = false; c.v = v; H[how]++;
        });
      };
      var clean = function () {
        // きれいな 画像：欠けた 行を 上から 順に、1着〜3着の 四角の 中の 数字 だけを 白地に 黒い 字で 並べる（ふつうの 字の 行の ように つめる：1つの 字 だけ 離れて いると 読み落としやすい）
        //   多くて 12行（1位・5位・10位の 行が 先）
        var key = function (r) { return r.rank === 1 || r.rank === 5 || r.rank === 10; };
        var rowsC = rowsH.filter(key).concat(rowsH.filter(function (r) { return !key(r); })).slice(0, 12).sort(function (a, b) { return a.y - b.y; });
        var cs = [], bw = 0, bh = 0;
        rowsC.forEach(function (r, i) { r.cells.forEach(function (c, j) { var q = c.geo; if (!q) return; cs.push({ i: i, j: j, q: q }); bw = Math.max(bw, q.x1 - q.x0 + 1); bh = Math.max(bh, q.y1 - q.y0 + 1); }); });
        if (!cs.length || !(bw >= 4 && bh >= 4)) return Promise.resolve();
        var gx = Math.round(0.5 * bw), m = Math.round(0.8 * bh), px = bw + gx, py = Math.round(1.8 * bh);
        var cw = 2 * m + 3 * bw + 2 * gx, ch = 2 * m + (rowsC.length - 1) * py + bh, b64;
        try {
          var cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
          var cx = cv.getContext('2d'), id = cx.createImageData(cw, ch), o = id.data;
          for (var t = 0; t < o.length; t++) o[t] = 255;
          cs.forEach(function (e) {
            var q = e.q, mx = Math.max(2, Math.round(0.11 * (q.x1 - q.x0))), my = Math.max(2, Math.round(0.11 * (q.y1 - q.y0)));
            var ox = m + e.j * px + Math.round((bw - (q.x1 - q.x0 + 1)) / 2) - q.x0, oy = m + e.i * py + Math.round((bh - (q.y1 - q.y0 + 1)) / 2) - q.y0;
            for (var y = q.y0 + my; y <= q.y1 - my; y++) for (var x = q.x0 + mx; x <= q.x1 - mx; x++) {
              var i4 = ((y - P.y0) * P.w + x) * 4, p = [P.d[i4], P.d[i4 + 1], P.d[i4 + 2]];
              if (q.kind === 'white' ? lum(p) < 160 : !isNear(p, q.fill, 80)) { var o4 = ((y + oy) * cw + (x + ox)) * 4; o[o4] = o[o4 + 1] = o[o4 + 2] = 0; }
            }
          });
          cx.putImageData(id, 0, 0);
          var sc = Math.min(3, Math.max(1, 80 / bh));
          var out = document.createElement('canvas'); out.width = Math.round(cw * sc); out.height = Math.round(ch * sc);
          var og = out.getContext('2d'); og.fillStyle = '#fff'; og.fillRect(0, 0, out.width, out.height); og.imageSmoothingEnabled = true; og.drawImage(cv, 0, 0, out.width, out.height);
          b64 = out.toDataURL('image/png').split(',')[1];
        } catch (e) { return Promise.resolve(); }
        H.calls++;
        if (log.keepClean) log.cleanImg = b64;      // テスト だけ：きれいに した 画像を 見る
        // 読めた 字の 位置は きれいな 画像の 中（0〜1）。行 i の 1着〜3着の 列の さかい
        var bx = [m - gx / 2, m + px - gx / 2, m + 2 * px - gx / 2, m + 3 * px - gx / 2].map(function (v) { return v / cw; });
        return window.TengelNative.readText(b64, { clean: true }).then(function (r) {
          if (!r || !r.ok) return;
          var ls = r.lines || [];
          if (log.keepClean) log.cleanLines = ls.map(function (l) { return [l.text, Math.round(l.x * 1000) / 1000, Math.round(l.y * 1000) / 1000]; });      // テスト だけ
          rowsC.forEach(function (row, i) { setRow(row, O.triPick(ls, { y: (m + i * py + bh / 2) / ch, h: bh / ch, b: bx }), 'clean'); });
        }, function () {});
      };
      var crop = function () {
        var want = rowsH.filter(function (r) { return r.rank === 1 || r.rank === 5 || r.rank === 10; }), i = 0;
        var next = function () {
          if (i >= want.length) return Promise.resolve();
          var r = want[i++], t = 0, x0 = Math.max(0, r.b[0] - 0.02), x1 = Math.min(1, r.b[3] + 0.02), y0 = Math.max(0, r.y - 0.55 * pitch);
          var cr = [x0, y0, x1 - x0, Math.min(1 - y0, 1.1 * pitch)];
          var one = function () {
            if (t >= HOLE_TRIES.length || !r.cells.some(function (c) { return c.need; })) return next();
            H.calls++;
            return readCrop(imgs[k], cr, HOLE_TRIES[t++]).then(function (ls) { if (ls) setRow(r, O.triPick(ls, { y: r.y, h: r.h, b: r.b }), 'crop'); return one(); });
          };
          return one();
        };
        return next();
      };
      return clean().then(crop).then(function () {
        H.left = T.rows.filter(function (r) { return r.cells.some(function (c) { return c.need; }); }).length;
        T.rows.forEach(function (r) { r.cells.forEach(function (c) { if (c.need && (c.cf || c.bv) && c.li >= 0) { fx.push({ li: c.li, v: null }); c.need = false; H.cut++; } }); });
        if (!fx.length) return d;
        var nl = O.triFix(all[k], fx), d1 = O.parse(all.map(function (l, i) { return i === k ? nl : l; }));
        all[k] = nl; if (d.baba && !d1.baba) d1.baba = d.baba; return d1;
      });
    }).catch(function () { return d; });
  }
  // 第4.256版：判定に いる 項目が まだ 欠けて いる ときは、画像を 上・中・下に 分けて 細かく 読み直す
  //   （GitHub の Mac run 237：Vision は 大きい 画像の 小さい 字を 読み落とす。分けて 1.5倍に して 読むと 1つの 字が 大きく 写る）
  //   読めた 字は、もとの 字と 場所が 重ならない もの だけ 足す（ocr_local.js の lineAdd）→ もう一度 まとめて、欠けて いた 項目 だけ 入れる（読めて いた 項目は かえない）
  //   欠けた 項目：R・距離・頭数・馬場（画面の 見出しの どれかが 読めて いる とき）／単勝の 表の 中で 抜けた 行（tan：単勝1位が ちがう かも しれない）／
  //     3連単の 1位の オッズ（3連単の 表が ある とき）・5位・10位（表に 6行・11行 以上 ある とき）
  //   読む 画像：見出しが 欠けた ときは 見出しの ある 画像・3連単が 欠けた ときは 3連単の 表の ある 画像（どれでも ない ときは ぜんぶ）。1まい 3回
  //   3連単の 行が 読み直しで 読めたが 組番が 欠けて いる ときは、その 字で 白い 四角（boxFix）・欠けた 組番（holeFix）も 読み直す
  //   log.fix.band＝{ want：欠けて いた 項目, imgs：読み直した 画像, calls：読んだ 回数, add：足した 字, got：うまった 項目（box・hole：その あとの 読み直し）}
  var BANDS = [[0, 0.4], [0.3, 0.7], [0.6, 1]];
  function bandWant(d, log) {
    var docs = d._docs || [], w = [];
    var head = docs.some(function (x) { return x.head; });      // 見出し（開催場・R・距離・○頭・日付）の どれかが 読めた 画像が ある
    if (head) ['r', 'dist', 'n', 'baba'].forEach(function (key) { if (d[key] == null) w.push(key); });
    // 単勝の 表の 中で 行が 抜けて いる（単勝1位が ちがう かも しれない）。馬番 だけ 読めなかった 行は fixGaps が 2〜3倍で 読み直した ので しない（行 まるごと 読めなかった とき）
    if (d._tanGap && d.horses && d.horses.length >= 4 && !(log && log.gaps > 0)) w.push('tan');
    var tc = Math.max.apply(null, [0].concat(docs.map(function (x) { return x.tri || 0; })));
    if (tc > 0) {
      if (!d.s1 || d.s1.odds == null) w.push('s1');
      if (tc >= 6 && (!d.s5 || d.s5.odds == null)) w.push('s5');
      if (tc >= 11 && (!d.s10 || d.s10.odds == null)) w.push('s10');
    }
    return w;
  }
  function bandFix(all, d, log) {
    var O = window.TengelOCR, imgs = all.imgs || [], want = bandWant(d, log);
    if (!want.length || !O.lineAdd) return Promise.resolve(d);
    var docs = d._docs || [], needH = want.some(function (x) { return /^(r|dist|n|baba)$/.test(x); }), needT = want.some(function (x) { return /^s/.test(x); }), needN = want.indexOf('tan') >= 0;
    var pick = imgs.map(function (b, i) { var x = docs[i] || {}; return !!b && ((needH && x.head) || (needT && x.tri > 0) || (needN && x.horses >= 4)); });
    if (!pick.some(Boolean)) pick = imgs.map(function (b) { return !!b; });
    var B = log.fix.band = { want: want.slice(), imgs: 0, calls: 0, add: 0, got: [] }, add = all.slice(), i = 0;
    // 第4.269版（まさちゃん 12/06 14:52「このレース10Rじゃなくて、1Rになってしまう」）：R は 読み直した 字 だけでも 見る（rb）。
    //   lineAdd は もとの 字と 重なる 字を 足さない ので、もとの 見出しを 読みまちがえて いた（「…5110R」「1OR」）とき、読み直しで 正しく 読めても 使えなかった。
    //   使う のは 切りかえの 並び（「1R 2R …」）で ない 行・読み直した 所の はしで 切れて いない 行・もとの 画像の 同じ 高さに 切りかえの 並びが ない 行 だけ
    var wantR = want.indexOf('r') >= 0 && !!O.rSpots, rb = [];
    var next = function () {
      if (i >= imgs.length) return Promise.resolve();
      var k = i++, j = 0; if (!pick[k]) return next();
      B.imgs++;
      var tabs0 = wantR ? O.rSpots(all[k]).tabs : [];
      var one = function () {
        if (j >= BANDS.length) return next();
        var b = BANDS[j++]; B.calls++;
        return readCrop(imgs[k], [0, b[0], 1, b[1] - b[0]], { scale: 1.5 }).then(function (ls) {
          if (ls && ls.length) {
            if (wantR) O.rSpots(ls).heads.forEach(function (h) {
              var cut = h.yc - h.h < b[0] + 0.004 || h.yc + h.h > b[1] - 0.004;
              var tab = tabs0.concat(O.rSpots(ls).tabs).some(function (t) { return Math.abs(t.yc - h.yc) <= Math.max(t.h, h.h); });
              if (!cut && !tab) rb.push(h.r);
            });
            var m = O.lineAdd(add[k], ls); B.add += m.added; add[k] = m;
          }
          return one();
        });
      };
      return one();
    };
    var hasS = function (x) { return !!x && x.odds != null; }, hasV = function (x) { return x != null; };
    return next().then(function () {
      if (wantR && d.r == null && rb.length) {
        var u = rb.filter(function (v, x) { return rb.indexOf(v) === x; });
        if (u.length === 1) { d.r = u[0]; B.got.push('r'); B.rb = u[0]; } else B.rb = u;
      }
      if (!B.add) return d;
      add.imgs = imgs;
      var d2 = O.parse(add);
      // 読み直しで 3連単の 行が 読めたが 組番が 欠けて いる → その 字で 白い 四角・欠けた 組番も 読み直す（boxFix・holeFix：記録は band.box・band.hole）
      var fixS = want.some(function (key) { return /^s/.test(key) && !hasS(d[key]) && hasS(d2[key]) && !d2[key].combo; });
      var sub = { fix: {}, keepClean: log.keepClean };
      var p = fixS ? boxFix(add, d2, sub).then(function (x) { return holeFix(add, x, sub); }).then(function (x) { B.box = sub.fix.box || null; B.hole = sub.fix.hole || null; return x; }) : Promise.resolve(d2);
      return p.then(function (d3) {
        want.forEach(function (key) {
          if (key === 'tan') {      // 読めて いた 馬は 同じ オッズの まま・馬が ふえた とき だけ
            var h0 = d.horses || [], h3 = d3.horses || [];
            if (h3.length > h0.length && h0.every(function (h) { return h3.some(function (g) { return g.no === h.no && g.tan === h.tan; }); })) {
              if (d._nHead == null && d3.n != null && d.n === h0.length) d.n = d3.n;      // 頭数を 単勝の 表の 馬の 数から 決めて いた とき
              //   第4.317版（GitHub の Mac・カードの 架空の 見本）：頭数が まだ なく（行が 抜けて いた ので 馬の 数から 決めなかった）、読み直しで 行の 抜けが なくなった → 馬の 数
              else if (d._nHead == null && d.n == null && d3.n != null && !d3._tanGap) d.n = d3.n;
              d.horses = h3; d._tanGap = !!d3._tanGap; B.got.push('tan');
            }
            return;
          }
          if (key === 'n' && d3._nHead == null) return;      // 第4.317版：頭数は 画面の「○頭」から 読めた とき だけ（単勝を 使わない のに 読み直しで 数えた 馬の 数を 頭数に しない）
          if (key === 'r') return;      // 第4.269版：R は 読み直した 字 だけで 見た rb（上）だけ（足した 字 まじりの 行の R は 使わない：切れた 切りかえの 札の「1R」に しない）
          var has = /^s/.test(key) ? hasS : hasV;
          if (!has(d[key]) && has(d3[key])) { d[key] = d3[key]; B.got.push(key); }
        });
        return d;
      });
    }).catch(function () { return d; });
  }
  // 第4.269版（まさちゃん 12/06 14:52「このレース10Rじゃなくて、1Rになってしまう原因明確にして改善して！」）：
  //   見出しの R が どうしても 読めない ときは、レースの 切りかえの 並び（「1R 2R … 12R」：中央の 出馬表・オッズの 画面の 上）で 選んで いる 札を 色で 見る。
  //   札の 字の まわり（字を 少し 広げた 四角）の 明るさ → 並びの 中で 1つ だけ 明るさが ちがう（暗い・色が ちがう）札が 選んで いる レース（ほかの 札は そろって いる こと）。
  //   字が 読めなかった 札は、並びの 1つ ぬけ（「9R」「11R」の あいだ）の 所を 見る。ちがう 札が 0こ・2こ 以上・画像で ちがう R → 決めない（手で 入れて もらう）
  //   log.fix.tab＝{ rows：見た 並び, tabs：見た 札, pick：決めた R, why：決めなかった わけ, v：札の 明るさ }
  function tabPick(P, row) {
    var at = function (x, y) {      // (x, y)（0〜1）の まわり 3×3 の 明るさ
      var cx = Math.round(x * P.W), cy = Math.round(y * P.H), s = 0, n = 0;
      for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) {
        var X = cx + a, Y = cy + b; if (X < 0 || X >= P.w || Y < P.y0 || Y >= P.y0 + P.h) continue;
        var i4 = ((Y - P.y0) * P.w + X) * 4; s += lum([P.d[i4], P.d[i4 + 1], P.d[i4 + 2]]); n++;
      }
      return n ? s / n : null;
    };
    var bg = function (x, xe) {      // 字の まわり（字の はばの 4分の1・高さの 0.7倍 まで 広げた 四角：札の 中）の 7×5 の 所の 明るさの まん中（字の 色は 少ない ので 札の 色に なる）
      var w = Math.max(xe - x, 0.01), x0 = x - 0.25 * w, x1 = xe + 0.25 * w, y0 = row.yc - 0.7 * row.h, y1 = row.yc + 0.7 * row.h, v = [];
      for (var i = 0; i < 7; i++) for (var j = 0; j < 5; j++) { var z = at(x0 + (x1 - x0) * i / 6, y0 + (y1 - y0) * j / 4); if (z != null) v.push(z); }
      v.sort(function (a, b) { return a - b; });
      return v.length >= 12 ? v[Math.floor(v.length / 2)] : null;
    };
    var ts = row.tabs.map(function (t) { return { r: t.r, x: t.x, xe: t.xe, v: bg(t.x, t.xe) }; }).filter(function (t) { return t.v != null; });
    var nums = ts.map(function (t) { return t.r; });
    for (var i = 0; i + 1 < row.tabs.length; i++) {
      var A = row.tabs[i], Z = row.tabs[i + 1];
      if (Z.r !== A.r + 2 || nums.indexOf(A.r + 1) >= 0) continue;
      var wv = ((A.xe - A.x) + (Z.xe - Z.x)) / 2, cx = ((A.x + A.xe) / 2 + (Z.x + Z.xe) / 2) / 2, v = bg(cx - wv / 2, cx + wv / 2);
      if (v != null) ts.push({ r: A.r + 1, x: cx - wv / 2, xe: cx + wv / 2, v: v, gap: true });
    }
    if (ts.length < 3) return { why: 'few', v: ts.map(function (t) { return Math.round(t.v); }) };
    var vs = ts.map(function (t) { return t.v; }).sort(function (a, b) { return a - b; }), med = vs[Math.floor(vs.length / 2)];
    var out = ts.filter(function (t) { return Math.abs(t.v - med) > 70; }), ins = ts.filter(function (t) { return Math.abs(t.v - med) <= 70; });
    var vv = ts.map(function (t) { return [t.r, Math.round(t.v)]; });
    if (out.length !== 1 || ins.length < 2) return { why: out.length ? 'many' : 'flat', v: vv };
    if (ins.some(function (t) { return Math.abs(t.v - med) > 40; })) return { why: 'uneven', v: vv };
    return { r: out[0].r, gap: !!out[0].gap, v: vv };
  }
  function tabFix(all, d, log) {
    var O = window.TengelOCR, imgs = all.imgs || [];
    if (d.r != null || !O || !O.rSpots || !imgs.length) return Promise.resolve(d);
    var T = log.fix.tab = { rows: 0, tabs: 0, pick: null, why: '', v: [] }, jobs = [];
    all.forEach(function (lines, i) { if (imgs[i]) O.rSpots(lines).tabs.forEach(function (row) { if (row.tabs.length >= 2) jobs.push({ i: i, row: row }); }); });
    if (!jobs.length) { T.why = 'none'; return Promise.resolve(d); }
    var picks = [], k = 0;
    var next = function () {
      if (k >= jobs.length) return Promise.resolve();
      var jb = jobs[k++], row = jb.row; T.rows++; T.tabs += row.tabs.length;
      return pixels(imgs[jb.i], Math.max(0, row.yc - 2.5 * row.h), Math.min(1, row.yc + 2.5 * row.h)).then(function (P) {
        var p = P ? tabPick(P, row) : { why: 'px' };
        T.v.push(p.v || p.why);
        if (p.r) picks.push(p.r); else if (p.why) T.why = T.why || p.why;
        return next();
      });
    };
    return next().then(function () {
      var u = picks.filter(function (v, x) { return picks.indexOf(v) === x; });
      if (u.length === 1) { d.r = u[0]; T.pick = u[0]; T.why = ''; } else if (u.length > 1) T.why = 'mix';
      return d;
    }).catch(function () { return d; });
  }
  function fixMiss(all, d, log) {
    var O = window.TengelOCR, imgs = all.imgs || [];
    if (!O || !O.triSpots || !imgs.length) return Promise.resolve(d);
    log.fix = log.fix || {};
    var p = boxFix(all, d, log);
    p = p.then(function (d0) { return holeFix(all, d0, log); });      // 第4.256版：3連単の 欠けた 組番
    p = p.then(function (d0) { return tanFix(all, d0, log); });       // 第4.316版（2回目）：単勝の 表（小さい 字の 馬番の 列・小数点）
    p = p.then(function (d0) { return numFix(all, d0, log); });       // 第4.317版：馬番 だけ 読めない 行（丸の 中の 字を きれいに して 上と 下の 馬番と ならべて 読む）
    p = p.then(function (d0) {
      //   第4.316版（2回目）：1位 だけで なく 5位（表に 6行 以上）・10位（11行 以上）も、その 行の 所を 切り取り 大きく して 読み直す（ocr_local.js の triSpots）
      var k = -1, best = 2; (d0._docs || []).forEach(function (x, i) { if (x.tri > best) { best = x.tri; k = i; } });
      if (k < 0 || !imgs[k]) return d0;
      //   第4.317版：オッズ だけ 読めて 組の 読めない 順位（ocr_local.js の bandTri の 組なし）も 読み直す（組を 読む）
      var noC = function (o) { return !o || !o.combo; };
      var want = []; if (noC(d0.s1)) want.push(1); if (best >= 6 && noC(d0.s5)) want.push(5); if (best >= 11 && noC(d0.s10)) want.push(10);
      if (!want.length) return d0;
      var spots = O.triSpots(all[k]).filter(function (sp) { return want.indexOf(sp.rank || 1) >= 0; }); if (!spots.length) return d0;
      log.fix.tri = { n: spots.length, hit: 0, ranks: spots.map(function (sp) { return sp.rank || 1; }) };
      return trySpots(imgs[k], spots, function (sp, ls) { var m = O.triMend(all[k], sp, ls); if (!m) return false; all[k] = m; return true; }).then(function (h) {
        if (!h) return d0;
        log.fix.tri.hit = h;
        var d1 = O.parse(all);
        if (want.indexOf(1) >= 0) {      // 前から（1位）：読み直した 字で 読んだ ものに する（馬場は 前の まま）
          if (d0.baba && !d1.baba) d1.baba = d0.baba;
          ['s5', 's10'].forEach(function (key) { if (d0[key] && (!d1[key] || (!d1[key].combo && d0[key].combo))) d1[key] = d0[key]; });
          return d1;
        }
        ['s5', 's10'].forEach(function (key) { if (noC(d0[key]) && d1[key] && d1[key].combo && (!d0[key] || d0[key].odds === d1[key].odds)) d0[key] = d1[key]; });      // 5位・10位 だけ：欠けた 所 だけ 足す（オッズ だけ 読めて いた 順位は 同じ オッズの とき）
        return d0;
      });
    });
    p = p.then(function (d0) {
      if (d0.baba) return d0;
      var jobs = [];
      all.forEach(function (lines, i) { if (imgs[i]) O.babaSpots(lines).forEach(function (sp) { if (jobs.length < 3) jobs.push({ i: i, sp: sp }); }); });
      if (!jobs.length) return d0;
      log.fix.baba = { n: jobs.length, hit: 0 };
      var k = 0;
      var next = function () {
        if (k >= jobs.length || d0.baba) return Promise.resolve(d0);
        var jb = jobs[k++];
        return trySpots(imgs[jb.i], [jb.sp], function (sp, ls) {
          var b = O.babaOf(O.rows(ls).map(function (r) { return r.text; }).join('\n'), d0.surface);
          if (!b) return false; d0.baba = b; log.fix.baba.hit = 1; return true;
        }).then(next);
      };
      return next();
    });
    p = p.then(function (d0) { return smallFix(all, d0, log); });     // 第4.317版：字の 小さい 画像は 画面ごと 2倍で 読み直す
    p = p.then(function (d0) { return bandFix(all, d0, log); });      // 第4.256版：まだ 欠けて いる 判定の 項目
    p = p.then(function (d0) { return tabFix(all, d0, log); });       // 第4.269版：まだ R が ない ときは 切りかえの 並びで 選んで いる 札
    return p;
  }
  // 第4.317版（まさちゃん 12/20「今までにないパターンで来ても読み取れるようにして！」）：字の 小さい 画像（数字の 行の 字の 高さの まん中が 画面の 0.95% より
  //   小さい：パソコン向けの ページ・iPad の 横向き など）で、まだ 欠けて いる 項目が ある ときは、画像を 上・中・下に 分けて 2倍で 読み直し（小さい 字も 読む）、
  //   その 画像の 字を 読み直しの 字に 置きかえて 読む。読み取りの よさ（ocr_local.js の quality）が よく なり、読めて いた 値と 食いちがわない とき だけ（欠けた 所 だけ 足す）
  //   log.fix.small＝{ n：読み直した 画像, hit：使った 画像, q0：前の よさ, q1：あとの よさ }
  var SMALL_H = 0.0095, SMALL_BANDS = [[0, 0.38], [0.31, 0.69], [0.62, 1]], SMALL_CORE = [[0, 0.345], [0.345, 0.655], [0.655, 1.01]];
  function smallFix(all, d, log) {
    var O = window.TengelOCR, imgs = all.imgs || [], cur = d, jobs = [];
    try {
      if (!O.quality || !O.textH) return Promise.resolve(d);
      var nc = function (o) { return !o || !o.combo; };      // 第4.317版：オッズ だけ（組の 読めない 順位）も 欠けた 所
      var lacks = !d.horses || !d.horses.length || d._tanGap || nc(d.s1) || nc(d.s5) || d.r == null || !d.dist || !d.baba || d.n == null;
      if (!lacks) return Promise.resolve(d);
      all.forEach(function (lines, i) { var h = O.textH(lines); if (imgs[i] && h > 0 && h < SMALL_H) jobs.push(i); });
    } catch (e) { return Promise.resolve(d); }
    if (!jobs.length) return Promise.resolve(d);
    var S = log.fix.small = { n: jobs.length, hit: 0, q0: Math.round(O.quality(d) * 10) / 10 }, k = 0;
    var same = function (a, b) { return a == null || b == null || String(a) === String(b); };
    var keep = function (d1) {
      if (!['venue', 'r', 'dist', 'baba', 'n', 'start'].every(function (f) { return same(cur[f], d1[f]); })) return false;
      var h1 = d1.horses || [];
      if (!(cur.horses || []).every(function (h) { return h1.some(function (g) { return g.no === h.no && g.tan === h.tan; }); })) return false;
      return ['s1', 's5', 's10'].every(function (f) { return !cur[f] || !d1[f] || cur[f].odds === d1[f].odds; });
    };
    var next = function () {
      if (k >= jobs.length) return Promise.resolve(cur);
      var i = jobs[k++], got = [], b = 0;
      var finish = function () {
        var T = { i: i, got: got.length }; (S.tries = S.tries || []).push(T);      // 第4.317版：画像ごとの 記録（Mac の 結果で 使わなかった わけを 見る）
        if (log.keepLines) T.lines = got.map(lineRow);      // 第4.317版：テスト（ios/ci/selftest.js の ocrfuzz）だけ：読み直した 字
        if (got.length < 10) return next();
        var trial = all.slice(); trial[i] = got;
        var d1 = O.parse(trial), q1 = O.quality(d1);
        T.q1 = Math.round(q1 * 10) / 10; T.keep = keep(d1);
        if (q1 <= O.quality(cur) + 0.5 || !T.keep) return next();
        if (O.tanAgree && !O.tanAgree(all[i], got)) { S.disagree = (S.disagree || 0) + 1; return next(); }      // 読み直す 前と 同じ 行の 単勝が ちがう → 使わない
        all[i] = got; S.hit++; S.q1 = Math.round(q1 * 10) / 10;
        ['venue', 'r', 'dist', 'surface', 'baba', 'start', 'rname', 'date'].forEach(function (f) { if (cur[f] == null && d1[f] != null) cur[f] = d1[f]; });
        var hc = (cur.horses || []).length, hn = (d1.horses || []).length;
        if (hn > hc || (hn === hc && cur._tanGap && !d1._tanGap)) { cur.horses = d1.horses; cur._tanGap = !!d1._tanGap; if (d1.n != null) cur.n = d1.n; if (d1.names) cur.names = d1.names; if (d1._warn) cur._warn = d1._warn; }
        else if (cur.n == null && d1._nHead != null && d1.n != null) cur.n = d1.n;      // 頭数は「○頭」から 読めた とき だけ（馬を 使わない とき）
        ['s1', 's5', 's10'].forEach(function (f) { if (d1[f] && (!cur[f] || (!cur[f].combo && d1[f].combo && cur[f].odds === d1[f].odds))) cur[f] = d1[f]; });
        return next();
      };
      var band = function () {
        if (b >= SMALL_BANDS.length) return finish();
        var r = SMALL_BANDS[b], gi = b++;
        return readCrop(imgs[i], [0, r[0], 1, r[1] - r[0]], { scale: 2 }).then(function (ls) {
          (ls || []).forEach(function (l) { var yc = (+l.y || 0) + (+l.h || 0) / 2; if (yc >= SMALL_CORE[gi][0] && yc < SMALL_CORE[gi][1]) got.push(l); });
          return band();
        });
      };
      return band();
    };
    return next().catch(function () { return cur; });
  }
  // 第4.317版（まさちゃん 12/21「直せる方法はない？」）：単勝は 読めた のに 馬番が 読めない 行の 馬番を、その 所の 字を きれいに して 読み直す。
  //   GitHub の Mac の 本物の Vision が、カードの 黒い 丸の 中の 白い「9」を 2倍・3倍で 読み直しても 読まなかった（8・10 は 読めた）。
  //   → 丸の 色を はかって 丸の 中の 字 だけを 白地に 黒い 字に して、上と 下の 読めた 馬番（8・10）と ならべた 画像（「8 ? 10」）を 読む。
  //   使う のは、ならべた 上と 下の 数が 正しく 読めた（読み方が たしか）とき だけ・読めた 数が 頭数の 中で まだ ない 数・馬番順の 表では 上と 下の 間の 数 の とき だけ。
  //   順番から 決めて 入れる ことは しない（画面の 字を 読んだ 数 だけ）。読めた 数は その 行の 馬番の 所に 足して 読み直す（ocr_local.js の numSpots・numRead）
  //   log.fix.num＝{ n：読み直した 所, hit：うまった 数, got：読めた [上, ?, 下] }
  function numInk(P, cx, cy, g) {
    var px = function (x, y) { x = Math.round(x); y = Math.round(y); if (x < 0 || x >= P.W || y < P.y0 || y >= P.y0 + P.h) return null; var k = ((y - P.y0) * P.w + x) * 4; return [P.d[k], P.d[k + 1], P.d[k + 2]]; };
    var hist = {}, top = null, tot = 0, a, r;
    for (a = 0; a < 32; a++) for (r = 0.3; r <= 0.56; r += 0.13) {
      var p = px(cx + Math.cos(a * Math.PI / 16) * r * g, cy + Math.sin(a * Math.PI / 16) * r * g); if (!p) continue; tot++;
      var key = (p[0] >> 5) * 64 + (p[1] >> 5) * 8 + (p[2] >> 5), e = hist[key] || (hist[key] = { n: 0, r: 0, g: 0, b: 0 });
      e.n++; e.r += p[0]; e.g += p[1]; e.b += p[2]; if (!top || e.n > top.n) top = e;
    }
    if (!top || !tot) return null;
    var fill = [top.r / top.n, top.g / top.n, top.b / top.n], x0, x1, y0, y1, test;
    if (lum(fill) < 200 && top.n >= 0.45 * tot) {
      //   丸（四角）の 色の 上の 字：中心から 8方向に 丸の 色が おわる 所（字の 線は とばす）の まん中を 丸の 大きさに して、その 内がわで 丸の 色で ない 所が 字
      var rads = [];
      for (a = 0; a < 8; a++) {
        var dx = Math.cos(a * Math.PI / 4), dy = Math.sin(a * Math.PI / 4), lastIn = null;
        for (r = 0.15 * g; r <= 1.6 * g; r += 1) { var q = px(cx + dx * r, cy + dy * r); if (!q) break; if (isNear(q, fill, 70)) lastIn = r; else if (lastIn != null && r - lastIn > 0.2 * g) break; }
        if (lastIn != null) rads.push(lastIn);
      }
      if (rads.length < 6) return null;
      rads.sort(function (u, v) { return u - v; });
      var R = rads[rads.length >> 1], R2 = Math.pow(0.86 * R, 2);
      x0 = cx - R; x1 = cx + R; y0 = cy - R; y1 = cy + R;
      test = function (x, y, c) { return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= R2 && !isNear(c, fill, 80); };
    } else {
      //   丸の ない 数（白い 丸の 細い 線も 字に 入る）
      var bg = lum(fill);
      x0 = cx - 0.8 * g; x1 = cx + 0.8 * g; y0 = cy - 0.7 * g; y1 = cy + 0.7 * g;
      test = function (x, y, c) { return lum(c) < bg - 70; };
    }
    x0 = Math.max(0, Math.floor(x0)); x1 = Math.min(P.W - 1, Math.ceil(x1)); y0 = Math.max(P.y0, Math.floor(y0)); y1 = Math.min(P.y0 + P.h - 1, Math.ceil(y1));
    var on = [], bx0 = Infinity, bx1 = -1, by0 = Infinity, by1 = -1, x, y;
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) { var c = px(x, y); if (c && test(x, y, c)) { on.push(x, y); if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; } }
    if (on.length < 16 || by1 - by0 < 4) return null;
    return { on: on, x0: bx0, x1: bx1, y0: by0, y1: by1 };
  }
  function numFix(all, d, log) {
    var O = window.TengelOCR, imgs = all.imgs || [], cur = d, jobs = [];
    try {
      if (!O.numSpots || !O.numRead) return Promise.resolve(d);
      var nn = +(d._nHead || d.n) || 0, hs = d.horses || [], have = {};
      hs.forEach(function (h) { have[h.no] = 1; });
      if (nn && hs.length + ((hs.scratched || 0)) >= nn) return Promise.resolve(d);
      all.forEach(function (lines, i) { if (!imgs[i]) return; var S = O.numSpots(lines); if (S && S.spots.length) jobs.push({ i: i, S: S }); });
    } catch (e) { return Promise.resolve(d); }
    if (!jobs.length) return Promise.resolve(d);
    var F = log.fix.num = { n: 0, hit: 0, got: [] }, k = 0;
    var keepOld = function (h1) { return (cur.horses || []).every(function (h) { return h1.some(function (g) { return g.no === h.no && g.tan === h.tan; }); }); };
    var next = function () {
      if (k >= jobs.length) return Promise.resolve(cur);
      var jb = jobs[k++], S = jb.S, ys = [];
      S.spots.forEach(function (sp) { ys.push(sp.y); });
      S.known.forEach(function (q) { ys.push(q.yc); });
      return pixels(imgs[jb.i], Math.max(0, Math.min.apply(null, ys) - 0.06), Math.min(1, Math.max.apply(null, ys) + 0.06)).then(function (P) {
        if (!P) return next();
        var synth = [], q = Promise.resolve(), hw = 0.5 * (function () { var w = S.known.map(function (k2) { return k2.xe - k2.x; }).sort(function (u, v) { return u - v; }); return w[w.length >> 1] || 0.03; })();
        S.spots.forEach(function (sp) {
          q = q.then(function () {
            var g = sp.h * P.H, byV = function (v) { return S.known.filter(function (k2) { return k2.v === v; })[0]; };
            var parts = [sp.prev != null ? byV(sp.prev) : null, null, sp.next != null ? byV(sp.next) : null];
            var gl = parts.map(function (kq, j) {
              if (j === 1) return numInk(P, sp.x * P.W, sp.y * P.H, g);
              return kq ? numInk(P, (kq.x + kq.xe) / 2 * P.W, kq.yc * P.H, kq.h * P.H) : null;
            });
            if (!gl[1]) return;
            var use = [0, 1, 2].filter(function (j) { return gl[j]; }), hs2 = use.map(function (j) { return gl[j].y1 - gl[j].y0 + 1; }).sort(function (u, v) { return u - v; });
            var H0 = 72, sc = H0 / Math.max(6, hs2[hs2.length >> 1]), gap = Math.round(0.7 * H0), m = H0, cw = m, slots = [];
            use.forEach(function (j) { var w = Math.round((gl[j].x1 - gl[j].x0 + 1) * sc); slots.push({ j: j, x: cw, w: w }); cw += w + gap; });
            cw += m - gap; var ch = Math.round(H0 * 2.6), b64;
            try {
              var cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
              var cx2 = cv.getContext('2d'); cx2.fillStyle = '#fff'; cx2.fillRect(0, 0, cw, ch); cx2.fillStyle = '#000';
              slots.forEach(function (s) {
                var G = gl[s.j], oy = Math.round((ch - (G.y1 - G.y0 + 1) * sc) / 2);
                for (var t = 0; t < G.on.length; t += 2) cx2.fillRect(s.x + (G.on[t] - G.x0) * sc, oy + (G.on[t + 1] - G.y0) * sc, Math.ceil(sc), Math.ceil(sc));
              });
              b64 = cv.toDataURL('image/png').split(',')[1];
            } catch (e) { return; }
            F.n++;
            if (log.keepClean) (log.numImgs = log.numImgs || []).push(b64);      // テスト だけ
            return window.TengelNative.readText(b64, { clean: 'num' }).then(function (r) {
              if (!r || !r.ok) return;
              var got = O.numRead(r.lines || [], slots.map(function (s) { return { x0: (s.x - gap / 2) / cw, x1: (s.x + s.w + gap / 2) / cw }; }));
              var by = {}; slots.forEach(function (s, t) { by[s.j] = got[t]; });
              var v = by[1]; F.got.push([by[0] == null ? null : by[0], v == null ? null : v, by[2] == null ? null : by[2]]);
              //   上と 下の 数が ならべた とおりに 読めた（読み方が たしか）・まだ ない 数・頭数の 中・馬番順の 表では 上と 下の 間
              if (v == null || !(v >= 1 && v <= 18) || have[v] || (nn && v > nn)) return;
              if ((parts[0] && by[0] !== sp.prev) || (parts[2] && by[2] !== sp.next) || (!parts[0] && !parts[2])) return;
              if (S.sorted && ((sp.prev != null && v <= sp.prev) || (sp.next != null && v >= sp.next))) return;
              have[v] = 1;
              synth.push({ text: String(v), x: sp.x - hw, y: sp.y - sp.h / 2, w: 2 * hw, h: sp.h });
            }, function () {});
          });
        });
        return q.then(function () {
          if (!synth.length) return next();
          var trial = all.slice(); trial[jb.i] = all[jb.i].concat(synth);
          var d1 = O.parse(trial), h1 = d1.horses || [];
          if (h1.length <= (cur.horses || []).length || !keepOld(h1)) return next();
          all[jb.i] = trial[jb.i]; F.hit += h1.length - (cur.horses || []).length;
          cur.horses = h1; cur._tanGap = !!d1._tanGap;
          if (d1.n != null) cur.n = d1.n;
          if (d1.names) cur.names = d1.names;
          if (d1._warn) cur._warn = d1._warn;
          return next();
        });
      });
    };
    return next().catch(function () { return cur; });
  }
  // 第4.316版（2回目）：単勝の 表の 読み直し。
  //   GitHub の Mac の 本物の Vision で、パソコン向けの 公式サイトの 画面（字が 小さい）の 馬番の 列が まるごと 読めなかった（最初の 読み取りは 小さい 字を 読まない：
  //   TextReader.swift の minimumTextHeight）・単勝「1.1」が「11」。→ 単勝の 列が ある のに 馬が そろわない 画像は、表の 所（ocr_local.js の tanSpots）を
  //   切り取り 2倍・3倍で 読み直し、その 所の 字を 置きかえる（tanMend）。読めて いた 馬は 同じ 単勝の まま・馬が ふえた とき だけ 使う。
  //   ほかの 画像で 単勝が そろって いる とき（馬の 数が その 表の 行の 数 以上・行の 抜けが ない）・馬番 だけ 読めなかった 行を 読み直した とき（fixGaps：log.gaps）は しない
  //   第4.316版（3回目・GitHub の Mac：読み直しで 単勝と 複勝の 列が つながり 複勝の 下の 値を 単勝に した）：読み直す 前の 字で 読めた 単勝と 同じ 行で ちがう 読み直しは 使わない（tanAgree）
  //   log.fix.tan＝{ n：読み直した 所, hit：うまった 数, from：前の 馬の 数, to：あとの 馬の 数, disagree：前と ちがって 使わなかった 回数 }
  var TAN_TRIES = [{ scale: 2 }, { scale: 3 }];
  function tanFix(all, d, log) {
    var O = window.TengelOCR, imgs = all.imgs || [], cur = d, jobs = [];
    try {
      if (!O.tanSpots || !O.tanMend || (log && log.gaps > 0)) return Promise.resolve(d);
      all.forEach(function (lines, i) {
        if (!imgs[i]) return;
        O.tanSpots(lines).forEach(function (sp) { var hn = (d.horses || []).length; if (!d.horses || d._tanGap || hn < sp.rows) jobs.push({ i: i, sp: sp }); });
      });
    } catch (e) { return Promise.resolve(d); }
    if (!jobs.length) return Promise.resolve(d);
    var T = log.fix.tan = { n: jobs.length, hit: 0, from: (d.horses || []).length, to: (d.horses || []).length }, k = 0;
    var keepOld = function (h1) { return (cur.horses || []).every(function (h) { return h1.some(function (g) { return g.no === h.no && g.tan === h.tan; }); }); };
    //   読み方（2倍・3倍）を ぜんぶ ためして いちばん よく 読めた もの（馬が 多い・同じ なら 行の 抜けが ない）。抜けが なく 行の 数 だけ 読めたら そこで おしまい
    var better = function (d1, base) { var h1 = d1.horses || [], hb = base.horses || []; return h1.length > hb.length || (h1.length === hb.length && base._tanGap && !d1._tanGap); };
    var next = function () {
      if (k >= jobs.length) return Promise.resolve(cur);
      var jb = jobs[k++], t = 0, best = null;
      var take = function () {
        if (best) {
          var d1 = best.d;
          all[jb.i] = best.m; T.hit++; T.to = (d1.horses || []).length;
          cur.horses = d1.horses; cur._tanGap = !!d1._tanGap;
          if (d1.n != null) cur.n = d1.n;
          if (d1.names) cur.names = d1.names;
          ['s1', 's5', 's10'].forEach(function (key) { if (!cur[key] && d1[key]) cur[key] = d1[key]; });
          if (cur.baba == null && d1.baba != null) cur.baba = d1.baba;
        }
        return next();
      };
      var tryOne = function () {
        if (t >= TAN_TRIES.length) return take();
        return readCrop(imgs[jb.i], jb.sp.crop, TAN_TRIES[t++]).then(function (ls) {
          var m = ls && ls.length ? O.tanMend(all[jb.i], jb.sp, ls) : null;
          if (!m) return tryOne();
          var trial = all.slice(); trial[jb.i] = m;
          var d1 = O.parse(trial), h1 = d1.horses || [];
          if (O.tanAgree && !O.tanAgree(all[jb.i], m)) { T.disagree = (T.disagree || 0) + 1; return tryOne(); }      // 第4.316版（3回目）：読み直す 前と 同じ 行の 単勝が ちがう → 使わない
          if (!better(d1, best ? best.d : cur) || !keepOld(h1)) return tryOne();
          best = { m: m, d: d1 };
          if (!d1._tanGap && h1.length >= jb.sp.rows) return take();
          return tryOne();
        }, function () { return tryOne(); });
      };
      return tryOne();
    };
    return next().catch(function () { return cur; });
  }
  // 第4.228版：単勝の 表で 馬番 だけ 読めなかった 行（細い「11」を Vision が 読まない ことが ある）は、その 所を 切り取り 大きく して 読み直す。
  //   読み方を かえて 3回まで（その 行の 所・速い 読み方〈英数字〉・上と 下の 行の 馬番も 入れた 所）。読めた 数字は 画面の 字 だけ（ocr_local.js の gapHit）
  var GAP_TRIES = [{ scale: 2 }, { scale: 3, fast: true, langs: ['en-US'] }, { wide: true, scale: 2, langs: ['en-US'] }];
  function fixGaps(b64, lines, log) {
    var O = window.TengelOCR, gs = O.gaps ? O.gaps(lines) : [], add = [], k = 0;
    log.gaps = (log.gaps || 0) + gs.length; log.hits = log.hits || []; log.miss = log.miss || 0;
    var next = function () {
      if (k >= gs.length) return Promise.resolve(add.length ? lines.concat(add) : lines);
      var g = gs[k++], t = 0;
      var tryOne = function () {
        if (t >= GAP_TRIES.length) { log.miss++; return next(); }
        var T = GAP_TRIES[t++], crop = T.wide ? g.wide : g.crop;
        if (!crop) return tryOne();
        var opt = { crop: crop, scale: T.scale }; if (T.fast) opt.fast = true; if (T.langs) opt.langs = T.langs;
        return window.TengelNative.readText(b64, opt).then(function (r) {
          var hit = r && r.ok ? O.gapHit(g, r.lines || []) : null;
          if (!hit) return tryOne();
          g.have.push(+hit.text);                       // 同じ 画像の ほかの 行で 同じ 馬番を 使わない（have は 行どうしで 共通）
          add.push(hit); log.hits.push({ no: +hit.text, t: t - 1 });
          return next();
        }, function () { return tryOne(); });
      };
      return tryOne();
    };
    return next();
  }
  var sample = window.__NATIVE ? {
    local: true,
    limits: function () { return Promise.resolve({ images: { maxCount: 3, mediaTypes: ['image/*'] } }); },
    json: function (prompt, opt) {
      var log = { gaps: 0, hits: [], miss: 0 };
      if (opt && opt.keepClean) log.keepClean = true;      // 第4.256版：テスト だけ：3連単の 読み直しで 作った きれいな 画像を 返す（log.cleanImg）
      if (opt && opt.keepLines) log.keepLines = true;      // 第4.317版：テスト だけ：読み直した あとの 字（d._all）と 字の 小さい 画面の 読み直しの 字（log.fix.small.tries[].lines）を 返す
      return readAllLocal(((opt && opt.images) || []).slice(0, 3), log).then(function (all) {
        if (opt && typeof opt.mutate === 'function') opt.mutate(all);      // 第4.251版：テスト（ios/ci/selftest.js の ocrfix）だけ：読めた 字を わざと 欠けさせて 読み直しを 見る
        return fixMiss(all, window.TengelOCR.parse(all), log).then(function (d) {
          d._lines = all.map(function (l) { return l.length; });
          if (log.keepLines) d._all = all.map(function (l) { return l.map(lineRow); });
          d._re = log;      // 第4.228版：読めなかった 馬番の 所の 数・読み直しで 読めた 馬番（t＝何回目の 読み方）・読めなかった 数。第4.251版：fix＝馬場・3連単1位の 読み直し
          return d;
        });
      });
    },
    // 結果の画面（着順・払戻）：予約したレースの結果入力（第2弾・12.1）。同じく端末の中で読む
    result: function (opt) {
      return readAllLocal(((opt && opt.images) || []).slice(0, 3)).then(function (all) { return window.TengelOCR.parseResult(all); });
    }
  } : (typeof sampleWeb !== 'undefined' ? sampleWeb : null);
  // ファイルの保存（記録タブの「CSVで保存」）：アプリ版だけ。共有シートで渡す（閉じたら declined）
  var downloads = window.__NATIVE ? { save: function (o) { return window.TengelNative.share(o.filename, o.data, /\.csv$/i.test(o.filename || '') ? 'text/csv' : 'application/octet-stream').then(function (ok) { if (!ok) throw { code: 'declined' }; }); } } : null;
  window.claude = { use: function (n) { return Promise.resolve(n === 'db' ? db : n === 'user' ? { canEdit: function () { return Promise.resolve(true); } } : n === 'sample' ? sample : n === 'downloads' ? downloads : null); } };

  // アプリ版だけの機能（マザーデータ・設定・バックアップ・更新・画像の読み取り）から使う
  window.TengelLocal = {
    ready: ready, mem: mem, notices: notices,
    memOnly: function () { return memOnly; },
    replaceRaces: function (rows, info) { return ready.then(function () { return replaceRaces(rows, info || { source: 'paste' }); }); },
    motherMeta: function () { return ready.then(function () { return idb ? req(store('meta', 'readonly').get('mother')) : mother1; }); },
    putBets: function (list) { return ready.then(function () { need(); var t = idb.transaction('bets', 'readwrite'), s = t.objectStore('bets'); list.forEach(function (b) { s.put(b); }); return done(t).then(function () { list.forEach(function (b) { mem.bets.set(b.id, b); }); notify('bets'); }); }); },
    // マザーデータ（3つ）
    slots: {
      DEFAULT_NAMES: DEFAULT_NAMES,
      N: NSLOT,
      fixed: function (n) { return FIX1 && +n === 1; },
      info: slotInfo,
      rows: slotRows,
      names: function () { return clone(slotsMeta.names); },
      active: function () { return slotsMeta.active; },
      setActive: function (n) { return ready.then(function () { return setActive(n); }); },
      rename: function (n, name) { return ready.then(function () { return renameSlot(n, name); }); },
      replace: function (n, rows, info) { return slotGuard(n) || ready.then(function () { return replaceSlot(n, rows, info); }); },
      clear: function (n) { return ready.then(function () { return clearSlot(n); }); },
      prev: prevInfo,
      undo: function (n) { return ready.then(function () { return undoSlot(n); }); },
      formed: wellFormed,
      doc: function (n) { return n === 1 ? mother1 : slotDocs[n]; },
      // レースを1つずつ足す・直す・消す（アプリで入力したレースなど）
      upsert: function (n, rows, opt) { return slotGuard(n) || ready.then(function () { return upsertRows(n, rows, opt); }); },
      remove: function (n, ids) { return ready.then(function () { return removeRows(n, ids); }); },
      key: rowKey
    },
    // データの更新（1つ目のマザーデータの新しい版をネットから読む。データだけ）
    data: {
      url: function () { return window.__DATA_URL || ''; },
      ver: curDataVer,
      check: function () { return ready.then(checkRemote); },
      apply: function (doc) { return ready.then(function () { return applyRemote(doc); }); }
    },
    // 画像の読み取り（APIキーはこのiPhoneの中だけ。バックアップにも入れない）
    ocr: {
      MODELS: typeof OCR_MODELS !== 'undefined' ? OCR_MODELS : {},
      get: function () { return ocrSet ? { key: ocrSet.key, model: ocrSet.model || 'std' } : null; },
      save: function (key, model) {
        var v = { key: String(key || '').trim(), model: model === 'eco' ? 'eco' : 'std' };
        return ready.then(function () { return putMeta({ id: 'set:ocr', value: v, at: new Date().toISOString() }); }).then(function () { ocrSet = v; return v; });
      },
      clear: function () { return ready.then(function () { need(); var t = idb.transaction('meta', 'readwrite'); t.objectStore('meta').delete('set:ocr'); return done(t); }).then(function () { ocrSet = null; }); },
      test: function (key, model) { return typeof ocrTest === 'function' ? ocrTest(key, model) : Promise.reject({ code: 'unsupported' }); }
    },
    // 設定（買い目など）。まだ無いときは undefined、初期に戻したときは null
    getSetting: function (key) { return ready.then(function () { return idb ? req(store('meta', 'readonly').get('set:' + key)) : undefined; }).then(function (o) { return o ? o.value : undefined; }); },
    putSetting: function (key, value) { return ready.then(function () { return putMeta({ id: 'set:' + key, value: value == null ? null : clone(value), at: new Date().toISOString() }); }); },
    getMeta: function (id) { return ready.then(function () { return idb ? req(store('meta', 'readonly').get(id)) : undefined; }); },
    putMeta: function (obj) { return ready.then(function () { return putMeta(obj); }); }
  };
  // アプリ版は画面がアプリの中にあるので、サービスワーカーは使わない
  if (!window.__NATIVE && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
