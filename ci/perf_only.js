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
  async function one(FX, name, R, shots) {
    var st = document.createElement('div'); st.style.cssText = 'position:fixed;left:0;top:120px;width:390px;height:614px;z-index:2147483000;background:#4a7a3a;overflow:hidden'; st.className = 'tcst';
    var cv = document.createElement('canvas'); cv.className = 'tcfx'; cv.width = 1170; cv.height = 1842; cv.style.cssText = 'position:absolute;left:0;top:0;width:390px;height:614px'; st.appendChild(cv); document.body.appendChild(st);
    var css = document.createElement('style'); css.textContent = '.tcst .tcfx{display:none}.tcst .tcfx.on{display:block}'; st.appendChild(css);
    await sleep(900); FR = []; var ev = {}, t0 = performance.now(), mo = new MutationObserver(function () { if (cv.classList.contains('on') && !ev.play) ev.play = performance.now() - t0; if (!cv.classList.contains('on') && ev.play && !ev.end) ev.end = performance.now() - t0; });
    mo.observe(cv, { attributes: true, attributeFilter: ['class'] });
    var a = performance.now(), p = FX.ticket(cv, { n: 2, bg: 'morning', puchun: true, se: function () { } }); ev.call = performance.now() - a;
    while (!ev.play) await sleep(30);
    await sleep(2300); if (shots) { post('mark-door.txt', '1'); await sleep(5000); }
    ev.tap = performance.now() - t0; cv.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
    await sleep(4300); if (shots) { post('mark-ticket.txt', '1'); } await sleep(700); ev.stop = performance.now() - t0; await p; mo.disconnect();
    var F = FR; FR = null; st.remove(); if (shots) return;
    var PH = [['プチュン', 0, ev.play], ['扉が落ちる', ev.play, ev.play + 700], ['タップ待ち', ev.play + 700, ev.tap], ['開く', ev.tap, ev.tap + 1250], ['白・もどる', ev.tap + 1250, ev.tap + 2150], ['チケット', ev.tap + 2150, ev.stop]], out = { ev: ev };
    PH.forEach(function (q) { var f = F.filter(function (x) { return x[0] - t0 >= q[1] && x[0] - t0 < q[2]; }), g = f.map(function (x) { return x[1]; }).sort(function (x, y) { return x - y; });
      out[q[0]] = [f.length, +(g.reduce(function (x, y) { return x + y; }, 0) / Math.max(1, g.length)).toFixed(1), +(g[Math.floor(g.length * 0.95)] || 0).toFixed(0), +(g[g.length - 1] || 0).toFixed(0), g.filter(function (x) { return x > 34; }).length].join(' '); });
    out.spikes = F.filter(function (x) { return x[1] > 28 && x[0] - t0 < ev.stop; }).map(function (x) { return Math.round(x[0] - t0) + ':' + Math.round(x[1]) + (x[2] > 8 ? 'j' + Math.round(x[2]) : ''); }).join(' ');
    (R[name] = R[name] || []).push(out);
  }
  // プチュン だけ：前（部品 564こ の HTML・CSS の 動き）と 今（1まいの 紙）
  async function pc(name, old, R) {
    var st = document.createElement('div'); st.style.cssText = 'position:fixed;left:0;top:120px;width:390px;height:614px;z-index:2147483000;background:#4a7a3a;overflow:hidden'; st.className = 'tcst';
    var cv = document.createElement('canvas'); cv.width = 1170; cv.height = 1842; cv.style.cssText = 'position:absolute;left:0;top:0;width:390px;height:614px'; st.appendChild(cv); document.body.appendChild(st);
    var H = null; if (old) { var e = new DOMParser().parseFromString(window.__FX.reveal.sd, 'text/html').querySelector('.pc'); H = e.outerHTML; } await sleep(700);
    FR = []; var t0 = performance.now();
    if (old) { var el = document.createElement('div'); el.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;background:#000;pointer-events:none'; el.innerHTML = '<div class="fxs" style="--fxk:1"><div class="ov fz">' + H + '</div></div>'; st.insertBefore(el, cv); await sleep(1420); el.remove(); }
    else { await window.TCFX.puchun(cv, { under: true, keep: 0.6, se: function () { } }); await sleep(700); }
    var F = FR.filter(function (x) { return x[0] - t0 < 1250; }); FR = null; st.remove(); await sleep(400);
    var A = [[0, 230], [230, 450], [450, 620], [620, 820], [820, 1250]].map(function (q) { var g = F.filter(function (x) { return x[0] - t0 >= q[0] && x[0] - t0 < q[1]; }).map(function (x) { return x[1]; }); return g.length + 'コマ/' + Math.round(g.reduce(function (a, b) { return a + b; }, 0) / Math.max(1, g.length)) + '/' + Math.round(Math.max.apply(null, [0].concat(g))); });
    (R[name] = R[name] || []).push(F.length + 'コマ  ' + A.join('  ') + '  重い ' + F.filter(function (x) { return x[1] > 28; }).map(function (x) { return Math.round(x[0] - t0) + ':' + Math.round(x[1]); }).join(' '));
  }
  async function main() {
    await new Promise(function (r) { if (document.readyState === 'complete') r(); else window.addEventListener('load', function () { r(); }); }); await sleep(4000);
    var mode = 0; try { mode = +localStorage.getItem('perfmode') || 0; localStorage.setItem('perfmode', String(mode + 1)); } catch (e) { }
    var R = { mode: mode, ua: navigator.userAgent, dpr: devicePixelRatio };
    try {
      var U = { 'tk_door_closed.webp': await art(1086, 1448, 1), 'tk_door_open.webp': await art(1086, 1448, 2), 'tk_ticket.webp': await art(860, 420, 3), 'tk_coin.webp': await art(860, 420, 4) };
      window.TC_ASSET = function (p) { return U[p] || p; };
      await new Promise(function (ok, ng) { var s = document.createElement('script'); s.src = 'tc_bundle.js'; s.onload = ok; s.onerror = ng; document.head.appendChild(s); });
      last = performance.now(); raf0(mon); await sleep(1500);
      if (mode % 2 === 0) {
        var st = document.createElement('div'); st.style.cssText = 'position:fixed;left:0;top:120px;width:390px;height:614px;overflow:hidden'; st.className = 'tcst'; var cv = document.createElement('canvas'); st.appendChild(cv); document.body.appendChild(st);
        await sleep(400); FR = []; var a = performance.now(); window.TCFX._pc.parse(); var b = performance.now(); await window.TCFX.idle(cv); R.idle = [Math.round(b - a), Math.round(performance.now() - a), FR.map(function (x) { return Math.round(x[1]); }).join(' ')]; FR = null; st.remove(); await sleep(1200);
        for (var i = 0; i < 4; i++) await pc('今のプチュン', false, R);
        await one(window.TCFX, '今の扉', R); await one(window.TCFX, '今の扉', R); if (mode === 0) await one(window.TCFX, '今', R, true);
      } else for (var k = 0; k < 4; k++) await pc('前のプチュン', true, R);
    } catch (e) { R.exception = String(e && (e.stack || e.message || e)); }
    R.errors = errs; post('report-perf.json', JSON.stringify(R, null, 1));
  }
  main();
})();
