# 第4.334版（まさちゃん 2027/1/1 23:14「一様、4枚以上何らかのミスでバトル中に出ないか確認して！ 他にも問題があれば改善して！」）：カードバトルの 画面を 自動で 動かして、60ミリ秒ごとに 数える
#   ・同じ カードが 2か所に 見えない（手札・相手の 手札・場・とんで いる カード）・同じ 数字は 4枚まで（神様馬・幻の馬は 1枚。捨て札も 入れて）・手札＋場＋山札＋捨て札は 30枚まで（トークンは べつ）
#   ・落ちついた とき：手札・山札・捨て札の 数と、見えて いる カード・勝ちの しるしが 本当（ルール）と 同じ・めくる カードに ふきだしの 字が 重ならない
#   前の 版：相手の 手札だけ 動きの さいごに かき直して いた → 3・4・7・幻の馬の 効果の あと、0.5〜4秒 同じ カードが 2か所に 見えた（神様馬・幻の馬が 2枚に 見える ことも）
#   コンピュータ・決戦調査（宝石）・友達バトル（2人とも 宝石・両方の 席の 見え方）。   python3 test_v334_cb.py [1つの 形の 回数]
import json, os, re, shutil, subprocess, sys, time
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, W)
from toys_for_test import open_toys
N = int(sys.argv[1]) if len(sys.argv) > 1 else 6; PORT = 8839; SRV = os.path.join(W, 'srv_v334cb'); fails = []
def check(c, t):
    print(('  ✅ ' if c else '  ❌ ') + t, flush=True)
    if not c: fails.append(t)
JS = r"""window.__cb4 = async (mode, N, seed) => {
  const t = CBApp._t, R = CBRules, C = CBCpu, root = document.querySelector('#cbOv');
  const mul = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const mc = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });
  t.manual(true); t.speed(1); CBApp._guard = 0; CBApp._limit = 0;
  const out = { games: 0, samples: 0, stuck: 0, acts: 0, bad: {}, ev: {} }, lim = k => (k === 'k' || k === 'm' ? 1 : 4);
  for (let g = 0; g < N; g++) {
    const rng = mul(seed + g * 7919 + (mode === 'cpu' ? 1 : mode === 'quest' ? 2 : 3)), rc = a => a[Math.floor(rng() * a.length)];
    const rich = g % 3 === 2;      // 3回に 1回は、3・7・1 が そろいやすい 手札（効果が たくさん 出る 形）
    const opt = mode === 'cpu' ? {} : mode === 'quest' ? { gems: [R.GEMS.slice(), []], gpub: false } : { gems: [R.GEMS.slice(), R.GEMS.slice()], gpub: true };
    if (rich) { const p = [['3', '3', '3', '1', '1', '7', 'k'], ['7', '7', '7', '2', '2', '4', '5'], ['3', '3', '3', '5', '5', '6', '6'], ['1', '1', '1', '4', '4', '7', 'm']], a = Math.floor(rng() * 4); let b = Math.floor(rng() * 4); while (b === a || (a === 0 && b === 2) || (a === 2 && b === 0) || (a === 0 && b === 3) || (a === 3 && b === 0)) b = Math.floor(rng() * 4); opt.hands = [p[a], p[b]]; }
    const seat = mode === 'room' ? g % 2 : 0;
    const m = (() => { let S0 = null, n = 0; const o = { kind: 'cpu', me: seat, onUpdate: null, onState: null, _: {} }; const push = ev => { n++; o.onUpdate({ n, ev: R.evFor(ev, seat), view: R.view(S0, seat) }); };
      o.start = () => { S0 = R.newGame(rng, opt); const e0 = S0.ev0 || []; delete S0.ev0; push([{ e: 'deal' }].concat(e0)); }; o._.state = () => S0; o._.apply = (i, a) => { const r = R.act(S0, i, a, rng); if (r.ok) push(r.ev); return { ok: r.ok, why: r.why }; }; o.act = a => Promise.resolve(o._.apply(seat, a)); o.idle = () => {}; o.again = () => {}; o.leave = () => {}; o.setOpt = () => {}; return o; })();
    let cur = [], lastV = null; const run = {}, seen = new Set();
    t.start(m); const f = m.onUpdate; m.onUpdate = u => { cur.push(u); u.ev.forEach(x => { out.ev[x.e + (x.me === false ? '(相手)' : '')] = (out.ev[x.e + (x.me === false ? '(相手)' : '')] || 0) + 1; }); f(u); };
    const S = () => m._.state();
    const flag = (name, ex) => { const o = out.bad[name] = out.bad[name] || { n: 0, g: 0, ex, max: 0 }; o.n++; run[name] = (run[name] || 0) + 1; o.max = Math.max(o.max, run[name]); if (!seen.has(name)) { seen.add(name); o.g++; } return name; };
    const sample = () => {
      out.samples++; const cards = [], on = new Set(); let hid = 0;      // hid＝伏せて とんで いる トークン（もとの 場所は かくれて いる）
      const add = (sel, where) => root.querySelectorAll(sel).forEach(e => { if (e.style.visibility === 'hidden') { if (e.dataset.tok || e.classList.contains('tok')) hid++; return; } let k = e.dataset.ck || '', tok = !!e.dataset.tok; const mk = e.querySelector('.mk'); if (!k && mk) { const s = mk.textContent; k = s === '神' ? 'k' : s === '幻' ? 'm' : s; tok = e.classList.contains('tok'); } cards.push({ u: +e.dataset.u || 0, k, tok, w: where }); });
      add('.cbhand .cbc', '自分の手札'); add('.cbohand .cbc', '相手の手札'); add('.cbslot.my .cbc', '自分の場'); add('.cbslot.op .cbc', '相手の場');
      const fl = []; root.querySelectorAll('.cbfl').forEach(e => { const f = e.dataset.fk || '', tok = f.length === 2 && f[0] === 't'; fl.push({ u: 0, k: tok ? f[1] : f, tok, w: 'とんでいる' }); }); fl.forEach(c => cards.push(c));
      const evs = cur.length ? cur[cur.length - 1].ev.map(x => x.e + (x.me === false ? '(相手)' : '')).join(',') : '';
      const byU = {}; cards.forEach(c => { if (c.u) (byU[c.u] = byU[c.u] || []).push(c); });
      Object.values(byU).forEach(a => { if (a.length > 1) on.add(flag('同じカードが2か所：' + a.map(c => c.w).sort().join('と'), { k: a[0].k, evs })); });
      const n = {}, d = {}; cards.forEach(c => { if (c.k && !c.tok) n[c.k] = (n[c.k] || 0) + 1; }); const V = t.view; (V ? V.discard : []).forEach(x => { if (!x.tok) d[x.k] = (d[x.k] || 0) + 1; });
      R.KINDS.forEach(k => { const a = n[k] || 0, b = a + (d[k] || 0); if (a > lim(k)) on.add(flag('画面に ' + (lim(k) > 1 ? '同じ数字が5枚以上' : '神様馬／幻の馬が2枚'), { k, n: a, evs, w: cards.filter(c => c.k === k && !c.tok).map(c => c.w) })); else if (b > lim(k)) on.add(flag('捨て札も入れると ' + (lim(k) > 1 ? '5枚以上' : '神様馬／幻の馬が2枚'), { k, n: a, d: d[k], evs, w: cards.filter(c => c.k === k && !c.tok).map(c => c.w) })); });
      if (root.querySelector('.cbmod.on.cbopen .cbvs') && root.querySelector('.cbtoast.on')) on.add(flag('めくるカードに、ふきだしの字が重なる', { t: root.querySelector('.cbtoast').textContent, evs }));
      // いつでも：手札＋場＋山札の 数＋捨て札の 数 は 30枚（トークンを のぞく）を こえない
      { const dk = +root.querySelector('.cbdeck .cbn').textContent, ds = +root.querySelector('.cbdis .cbn').textContent, tk = cards.filter(c => c.tok).length, dt = S() ? S().discard.filter(x => x.tok).length : 0, sum = cards.length + dk + ds - tk - dt - Math.min(hid, cards.filter(c => c.w === 'とんでいる' && !c.k).length) - (S() && S().p[1 - seat].set && S().p[1 - seat].set.c.tok && cards.some(c => c.w === '相手の場' && !c.k) ? 1 : 0); /* さいご：相手が 伏せて 出した トークン */ if (V && evs.indexOf('deal') < 0 && sum > 30) on.add(flag('合計が30枚をこえる', { sum, n: cards.length, dk, ds, tk, dt, evs })); }
      // 落ちついた とき：画面の 枚数と 本当の 枚数
      if (t.idle && V && S()) { const s = S(), my = s.p[seat], op = s.p[1 - seat], cn = w => cards.filter(c => c.w === w).length; if (cn('自分の手札') !== my.hand.length || cn('相手の手札') !== op.hand.length || +root.querySelector('.cbdeck .cbn').textContent !== s.deck.length || +root.querySelector('.cbdis .cbn').textContent !== s.discard.length) on.add(flag('落ちついた時の枚数が本当と違う', { my: [cn('自分の手札'), my.hand.length], op: [cn('相手の手札'), op.hand.length], deck: [root.querySelector('.cbdeck .cbn').textContent, s.deck.length], dis: [root.querySelector('.cbdis .cbn').textContent, s.discard.length], evs }));
        const tr = {}; [my.hand, op.hand].forEach(h => h.forEach(c => { tr[c.u] = c; })); cards.forEach(c => { if (c.u && c.k && (c.w === '自分の手札' || c.w === '相手の手札') && (!tr[c.u] || tr[c.u].k !== c.k)) on.add(flag('見えているカードが本当と違う', { u: c.u, k: c.k, w: c.w, evs })); });
        const pw = p => root.querySelectorAll(`.cbpips[data-p=${p}] i.on`).length; if (pw('my') !== my.wins || pw('op') !== op.wins) on.add(flag('勝ちのしるしの数が違う', { my: [pw('my'), my.wins], op: [pw('op'), op.wins], evs }));
        const all = [].concat(s.deck, my.hand, op.hand, my.set ? [my.set.c] : [], op.set ? [op.set.c] : [], s.discard).filter(c => !c.tok), q = {}; all.forEach(c => { q[c.k] = (q[c.k] || 0) + 1; }); if (all.length !== 30 || R.KINDS.some(k => q[k] !== lim(k))) on.add(flag('本当の枚数がおかしい', q)); }
      Object.keys(run).forEach(k => { if (!on.has(k)) run[k] = 0; });
    };
    const mv = i => {
      const s = S(), v = R.view(s, i), L = R.legal(s, i); if (!L.length) return null; if (i === 1 && mode !== 'room') return C.decide(v, rng);
      const T = rc(L), P = s.p[i], Q = s.p[1 - i];
      if (T === 'set') return { t: 'set', u: rc(P.hand).u }; if (T === 'x7r') return { t: 'x7r' }; if (T === 'x7') return { t: 'x7' }; if (T === 'x3') return { t: 'x3', pick: rc(v.can.x3p) }; if (T === 'gem') return { t: 'gem', g: rc(v.can.gem) };
      if (T === 'eff') { const e = v.can.eff; if (rng() < .25) return { t: 'eff', use: null }; if (e.e5) { const ok = P.hand.filter(c => P.hand.filter(x => !x.tok).length - (c.tok ? 0 : 1) >= s.turns - s.turn); return { t: 'eff', use: ok.length ? { u5: rc(ok).u } : null }; } return { t: 'eff', use: { u4: true } }; }
      const un = Q.hand.filter(c => P.known.indexOf(c.u) < 0);
      if (T === 'p6') return { t: 'p6', pick: rng() < .1 ? null : rc(un).u }; if (T === 'k') return { t: 'k', pick: rng() < .1 ? null : rc(un).u };
      if (T === 'm') { const h = R.shuffle(P.hand.slice(), rng); return { t: 'm', drop: rng() < .1 ? null : [h[0].u, h[1].u] }; }
      if (T === 'swap') return { t: 'swap', u: rc(P.hand).u };
      if (T === 'u5') { const ok = P.hand.filter(c => P.hand.filter(x => !x.tok).length - (c.tok ? 0 : 1) >= s.turns - s.turn); return { t: 'u5', drop: rng() < .2 || !ok.length ? null : rc(ok).u }; }
      if (T === 'rev') return { t: 'rev', use: rng() < .85 };
      return null;
    };
    let guard = 0, fin = 0;
    while (guard++ < 9000) {
      t.tick(60); await mc(); sample();
      if (!t.idle) continue;
      if (S().phase === 'end') { if (++fin > 3) break; continue; }
      if (guard < 20) continue;
      cur = []; let a = null, who = rng() < .5 ? 0 : 1; a = mv(who); if (!a) { who = 1 - who; a = mv(who); } if (!a) { out.stuck++; break; }
      const r = m._.apply(who, a); out.acts++; if (!r.ok) { flag('打てるはずの手が通らない', { a, why: r.why, who }); break; }
    }
    if (guard >= 9000) out.stuck++;
    out.games++; m.leave();
  }
  t.manual(false);
  return out;
};"""
FAKE = open('test_cb.py', encoding='utf8').read().split('FAKE = """')[1].split('"""')[0]
print('■ 決まり（ルール）だけを たくさん 回す')
r = subprocess.run(['node', 'test_v334_cards.js', '3000'], capture_output=True, text=True); print(r.stdout.rstrip()); check(r.returncode == 0, 'カードは いつも 30枚・同じ 数字は 4枚・神様馬と 幻の馬は 1枚ずつ（1万5千回・1手ごと）')
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', SRV + '/APP'], check=True, stdout=subprocess.DEVNULL, env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, TARGET='app', TENGEL_DATA_KEY='0' * 32))
p = SRV + '/APP/index.html'; h = open(p, encoding='utf8').read(); a = "window.__NATIVE = location.protocol === 'tengel:';"; assert h.count(a) == 1; open(p, 'w', encoding='utf8').write(h.replace(a, 'window.__NATIVE = true;'))
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.8)
def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        if pg.locator('#gateGo').count():
            if not g.evaluate("e => e.classList.contains('fade')"):
                try: pg.locator('#gateGo').click(timeout=3000)
                except Exception: pass
        else:
            try: g.click(timeout=500)
            except Exception: pass
        pg.wait_for_timeout(150)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(); c = b.new_context(viewport={'width': 390, 'height': 844}, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True); c.add_init_script(FAKE); c.route(re.compile(r'^https?://(?!localhost)'), lambda r: r.abort())
        pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.goto(f'http://localhost:{PORT}/APP/'); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(600)
        open_toys(pg, ('cb',)); pg.locator('#cbFab .fabi').click(); pg.wait_for_function("() => !!window.CBApp && !!document.querySelector('#cbOv.on')", timeout=30000); pg.wait_for_timeout(500); pg.evaluate(JS); seen = {}
        for mode, nm in (('cpu', 'コンピュータと対戦'), ('quest', '決戦調査（宝石あり）'), ('room', '友達バトル（2人とも宝石・両方の席）')):
            print('■ 画面：' + nm); g = s = k = 0; bad = {}
            while g < N:
                n = min(3, N - g); r = pg.evaluate("([m, k, s]) => window.__cb4(m, k, s)", [mode, n, 90000 + g]); g += n; s += r['samples']; k += r['stuck']
                for q, v in r['bad'].items(): o = bad.setdefault(q, v); o['max'] = max(o['max'], v['max'])
                for q, v in r['ev'].items(): seen[q] = seen.get(q, 0) + v
            check(not bad and k == 0 and s > 1000, f'{g}回の 対戦・{s}コマ：同じ カードは 1か所だけ・同じ 数字は 4枚まで・合計 30枚まで・本当の 形と 同じ（おかしい {json.dumps(bad, ensure_ascii=False)[:600] if bad else 0}・止まった {k}）')
        need = ['swap(相手)', 'x3(相手)', 'x3', 'x7(相手)', 'm(相手)', 'u5(相手)', 'gem(相手)', 'tokgone(相手)', 'swap', 'u5', 'x7', 'm']; miss = [x for x in need if not seen.get(x)]
        check(len(miss) <= (0 if N >= 6 else 12), f'相手の 手札が 変わる できごとが ぜんぶ 出た（{ {x: seen.get(x, 0) for x in need} }）'); check(not errs, f'画面の エラー なし（{errs[:3]}）'); b.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
