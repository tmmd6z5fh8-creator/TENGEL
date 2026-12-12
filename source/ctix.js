// ===== バトルコイン増幅チケット（第4.280版・App Store版だけ：build_pwa.py が TARGET=app の とき だけ 入れる） =====
//   まさちゃん 2026/12/12 08:24「今回のアップデートからバトルコイン増幅チケットを追加して！」＋ チケットの 絵・
//   08:28「やっぱりバトルコイン増幅チケットの確率、1/669にして！」・答え「50%50%にして！」「対戦の前に選んで使う」
//   ・2しゅるい：獲得枚数 ×5 ・ ×2。持って いる 数は この 端末の 中（localStorage 'tengel.ctix'）
//   ・もらう：ウルトラパックの 特典（×5 1枚・×2 3枚：points_ui.js）・トレーニングセンターの お世話の 当たり（1/669・×2 か ×5 半分ずつ：tc/tc_app.js）
//   ・使う：TENGERカードバトルの コンピュータとの 対戦の 前に 選ぶ（cb/cb_app.js）→ 勝ったら その 対戦で もらう バトルコインが ×5／×2。
//     負け・引き分け・とちゅうで やめた ときは チケットは へらない（勝った ときに 1枚 使う）
//   ・同じ もらいもの（当たりの id・取引の 番号）は 2回 足さない（got：さいごの 200件）
(function () {
  'use strict';
  var KEY = 'tengel.ctix', XS = [5, 2], NAME = 'バトルコイン増幅チケット';
  function blank() { return { v: 1, x5: 0, x2: 0, got: [] }; }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v === 1) return { v: 1, x5: Math.max(0, s.x5 | 0), x2: Math.max(0, s.x2 | 0), got: Array.isArray(s.got) ? s.got.map(String) : [] }; } catch (e) { /* こわれて いたら 0 から */ }
    return blank();
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
  function slot(x) { return +x === 5 ? 'x5' : +x === 2 ? 'x2' : null; }
  function emit() { try { document.dispatchEvent(new CustomEvent('tengel:ctix', { detail: api.all() })); } catch (e) { /* なし */ } }
  var api = {
    KEY: KEY, XS: XS.slice(), NAME: NAME,
    count: function (x) { var k = slot(x); return k ? load()[k] : 0; },
    all: function () { var s = load(); return { x5: s.x5, x2: s.x2 }; },
    total: function () { var s = load(); return s.x5 + s.x2; },
    // n 枚 足す。id が あれば 同じ id は 1回 だけ（もう 足して あれば false）
    add: function (x, n, id) {
      var k = slot(x); n = Math.max(0, Math.round(+n || 0)); if (!k || !n) return false;
      var s = load();
      if (id != null && id !== '') { id = String(id); if (s.got.indexOf(id) >= 0) return false; s.got.push(id); if (s.got.length > 200) s.got = s.got.slice(-200); }
      s[k] += n; if (!save(s)) return false; emit(); return true;
    },
    has: function (id) { return load().got.indexOf(String(id)) >= 0; },
    // 1枚 使う（なければ false）
    use: function (x) { var k = slot(x); if (!k) return false; var s = load(); if (!(s[k] > 0)) return false; s[k] -= 1; if (!save(s)) return false; emit(); return true; }
  };
  window.TengelCTix = api;
})();
