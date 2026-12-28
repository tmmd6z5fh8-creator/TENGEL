// 扉の 演出の 重さを 本物の WebKit で 測る（前の 描き方・今の 描き方）。測り おわったら 消す
(function () {
  'use strict';
  if (window.top !== window) return;
  var errs = []; window.addEventListener('error', function (e) { errs.push(String(e.message || e)); });
  function post(file, text) { try { window.webkit.messageHandlers.tengel.postMessage({ id: 0, name: 'selftest', payload: { file: file, text: text } }); } catch (e) { } }
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var raf0 = window.requestAnimationFrame.bind(window), js = 0, FR = null, last = 0;
  window.requestAnimationFrame = function (f) { return raf0(function (t) { var a = performance.now(); try { f(t); } finally { js += performance.now() - a; } }); };
  function mon() { var n = performance.now(); if (FR) FR.push([n, n - last, js]); js = 0; last = n; raf0(mon); }
  function art(w, h, seed, tk) { return new Promise(function (ok) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d');
    var gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#5a3410'); gr.addColorStop(0.5, '#e0a030'); gr.addColorStop(1, '#3a2008'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (var i = 0; i < 2600; i++) { var r = Math.abs(Math.sin(i * 12.9 + seed) * 43758.5) % 1, q = Math.abs(Math.sin(i * 78.2 + seed) * 12543.1) % 1; g.fillStyle = 'hsla(' + (30 + 25 * r) + ',80%,' + (25 + 50 * q) + '%,.5)'; g.fillRect(r * w, q * h, 6 + 40 * q, 4 + 30 * r); }
    c.toBlob(function (b) { ok(URL.createObjectURL(b)); }, 'image/png'); }); }
  // プチュンの どの 部品が 重いか：部品を 消した 形・ぼかしを なくした 形で くらべる（warm の あと 2回ずつ）
  async function pc(name, css, R) {
    var st = document.createElement('div'); st.style.cssText = 'position:fixed;left:0;top:120px;width:390px;height:614px;z-index:2147483000;background:#4a7a3a;overflow:hidden'; st.className = 'tcst';
    var cv = document.createElement('canvas'); cv.width = 1170; cv.height = 1842; cv.style.cssText = 'position:absolute;left:0;top:0;width:390px;height:614px'; st.appendChild(cv); document.body.appendChild(st);
    var c = document.createElement('style'); c.textContent = css; document.head.appendChild(c); await sleep(700);
    FR = []; var t0 = performance.now(); await window.TCFX.puchun(cv, { under: true, keep: 0.6, se: function () { } }); await sleep(900);
    var F = FR.filter(function (x) { return x[0] - t0 < 1250; }); FR = null; st.remove(); c.remove(); await sleep(250);
    var A = [[0, 230], [230, 450], [450, 620], [620, 820], [820, 1250]].map(function (q) { var g = F.filter(function (x) { return x[0] - t0 >= q[0] && x[0] - t0 < q[1]; }).map(function (x) { return x[1]; }); return g.length + 'コマ/' + Math.round(g.reduce(function (a, b) { return a + b; }, 0) / Math.max(1, g.length)) + '/' + Math.round(Math.max.apply(null, [0].concat(g))); });
    (R[name] = R[name] || []).push(A.join('  ') + '  重い ' + F.filter(function (x) { return x[1] > 28; }).map(function (x) { return Math.round(x[0] - t0) + ':' + Math.round(x[1]); }).join(' '));
  }
  async function main() {
    await new Promise(function (r) { if (document.readyState === 'complete') r(); else window.addEventListener('load', function () { r(); }); }); await sleep(4000);
    var R = { ua: navigator.userAgent, dpr: devicePixelRatio };
    try {
      window.TC_ASSET = function (p) { return p; };
      await new Promise(function (ok, ng) { var s = document.createElement('script'); s.src = 'tc_bundle.js'; s.onload = ok; s.onerror = ng; document.head.appendChild(s); });
      last = performance.now(); raf0(mon); await sleep(1500);
      var V = { 'そのまま': '', '全部 消す（黒だけ）': '.tcpc .fxs{display:none!important}', 'ぼかし（pca の filter）なし': '.tcpc .pca{filter:none!important}', '電気（pca）なし': '.tcpc .pca{display:none!important}', '粒（pcd）なし': '.tcpc .pcd{display:none!important}',
        '砂（nz）なし': '.tcpc .nz{display:none!important}', 'すじ（sm）なし': '.tcpc .sm{display:none!important}', '光（pfx・pcf・pcl）なし': '.tcpc .pfx,.tcpc .pcf,.tcpc .pcl{display:none!important}', '電気と 粒 なし': '.tcpc .pca,.tcpc .pcd{display:none!important}', '粒の かげ なし': '.tcpc .pcd i{box-shadow:none!important}',
        '走査線（psl）なし': '.tcpc .psl{display:none!important}' };
      await pc('はじめて（数えない）', '', R);
      for (var k = 0; k < 2; k++) for (var n in V) await pc(n, V[n], R);
    } catch (e) { R.exception = String(e && (e.stack || e.message || e)); }
    R.errors = errs; post('report-perf.json', JSON.stringify(R, null, 1));
  }
  main();
})();
