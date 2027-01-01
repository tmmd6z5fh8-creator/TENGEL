// 第4.334版（まさちゃん 2027/1/1 23:14「テンゲルカードバトルは、決戦宝石以外で、通常カードは幻の馬と神様馬カードを除いて、他のカードは4枚に統一されてるよね？ 一様、4枚以上何らかのミスでバトル中に出ないか確認して！」）：
//   ルール（cb/cb_rules.js）だけを たくさん 回して、1手ごとに ①本当の カードが いつも 30枚（1〜7 が 4枚ずつ・神様馬 1枚・幻の馬 1枚）②2人の 画面に 見せる 形でも こえない を 見る。
//   コンピュータ・友達バトル（宝石 なし・あり）・決戦調査（敵の 確定カード 14通り・なし）。トークン（決戦宝石）は べつに 数える。   node test_v334_cards.js [1つの 形の 回数]
const path = __dirname + '/cb/'; global.CBRules = require(path + 'cb_rules.js'); const R = CBRules, C = require(path + 'cb_cpu.js');
const mul = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
const lim = k => (k === 'k' || k === 'm' ? 1 : 4);
const src = require('fs').readFileSync(path + 'cb_app.js', 'utf8'), i0 = src.indexOf('const QUEST = ['), q = []; const re = /\['[^']+', '[^']+', '[^']+', (\d+), \d+, (\{[^}]*\}),/g; re.lastIndex = i0; for (let n = 0; n < 12; n++) { const m = re.exec(src); q.push(eval('(' + m[2] + ')')); }
const rigs = []; q.forEach((o, i) => Object.entries(o).forEach(([w, cs]) => rigs.push([i + 1, +w, cs])));
function run(name, N, mk, cpu1) {
  let bad = 0, acts = 0, views = 0, tokMax = 0, stuck = 0; const ev = {}; let maxSeen = {}; const t0 = Date.now();
  for (let g = 0; g < N; g++) {
    const rng = mul(g * 7919 + name.length * 31), rc = a => a[Math.floor(rng() * a.length)], S = R.newGame(rng, mk(rng, g)); let guard = 0;
    const chk = () => {
      const all = [].concat(S.deck, S.p[0].hand, S.p[1].hand, S.p[0].set ? [S.p[0].set.c] : [], S.p[1].set ? [S.p[1].set.c] : [], S.discard), real = all.filter(c => !c.tok), n = {}, us = new Set(all.map(c => c.u));
      real.forEach(c => { n[c.k] = (n[c.k] || 0) + 1; }); if (real.length !== 30 || us.size !== all.length || R.KINDS.some(k => n[k] !== lim(k)) || S.deck.some(c => c.tok)) { bad++; return; }
      [0, 1].forEach(i => { const v = R.view(S, i), m = {}; views++; v.my.hand.concat(v.op.hand, v.my.set ? [v.my.set] : [], v.op.set ? [v.op.set] : [], v.discard).forEach(c => { if (c.k && !c.tok) m[c.k] = (m[c.k] || 0) + 1; }); R.KINDS.forEach(k => { maxSeen[k] = Math.max(maxSeen[k] || 0, m[k] || 0); if ((m[k] || 0) > lim(k)) bad++; }); });
    };
    chk();
    while (S.phase !== 'end' && guard++ < 300) {
      let i = rng() < .5 ? 0 : 1, a = null;
      for (let z = 0; z < 2 && !a; z++, i = 1 - i) {
        const v = R.view(S, i), L = R.legal(S, i); if (!L.length) continue; const P = S.p[i], Q = S.p[1 - i];
        if (i === 1 && cpu1) { a = C.decide(v, rng); if (a) { a._i = i; break; } continue; }
        const T = rc(L), okd = P.hand.filter(c => P.hand.filter(x => !x.tok).length - (c.tok ? 0 : 1) >= S.turns - S.turn), un = Q.hand.filter(c => P.known.indexOf(c.u) < 0);
        a = T === 'set' ? { t: 'set', u: rc(P.hand).u } : T === 'x7r' || T === 'x7' ? { t: T } : T === 'x3' ? { t: 'x3', pick: rc(v.can.x3p) } : T === 'gem' ? { t: 'gem', g: rc(v.can.gem) } : T === 'eff' ? { t: 'eff', use: rng() < .2 ? null : v.can.eff.e5 ? (okd.length ? { u5: rc(okd).u } : null) : { u4: true } }
          : T === 'p6' ? { t: 'p6', pick: rng() < .1 ? null : rc(un).u } : T === 'k' ? { t: 'k', pick: rng() < .1 ? null : rc(un).u } : T === 'm' ? (() => { const h = R.shuffle(P.hand.slice(), rng); return { t: 'm', drop: rng() < .1 ? null : [h[0].u, h[1].u] }; })() : T === 'swap' ? { t: 'swap', u: rc(P.hand).u } : T === 'u5' ? { t: 'u5', drop: rng() < .2 || !okd.length ? null : rc(okd).u } : { t: 'rev', use: rng() < .85 };
        a._i = i;
      }
      if (!a) { stuck++; break; }
      const who = a._i; delete a._i; const r = R.act(S, who, a, rng); acts++; if (!r.ok) { bad++; break; } r.ev.forEach(x => { ev[x.e] = (ev[x.e] || 0) + 1; }); chk();
    }
    if (S.phase !== 'end') stuck++;
  }
  if (bad || stuck) NG++; console.log(`  ${bad || stuck ? '❌' : '✅'} ${name}：${N.toLocaleString()}回・${acts.toLocaleString()}手・おかしい ${bad}・止まった ${stuck}（見えている 同じカードの いちばん 多い 数 ${R.KINDS.map(k => k + ':' + maxSeen[k]).join(' ')}）${((Date.now() - t0) / 1000).toFixed(0)}秒`); console.log('   効果の 回数', ['x7', 'x7r', 'x3', 'p6', 'u5', 'first', 'swap', 'k', 'm', 'rev', 'gem', 'tokgone'].map(k => k + ' ' + (ev[k] || 0)).join('・'));
}
let NG = 0; const N = +process.argv[2] || 4000, G = [R.GEMS, R.GEMS].map(a => a.slice());
run('コンピュータと対戦（宝石なし）', N, () => ({}), true);
run('友達バトル（でたらめ・宝石なし）', N, () => ({}), false);
run('友達バトル（でたらめ・宝石あり・2人とも5つ）', N, () => ({ gems: G, gpub: true }), false);
run('決戦調査（敵の確定カード ' + rigs.length + '通り・あなたに宝石5つ）', N, (r, g) => ({ rig: [[], rigs[g % rigs.length][2].slice()], gems: [R.GEMS.slice(), []] }), true);
run('決戦調査（確定カード なし）', N, () => ({ gems: [R.GEMS.slice(), []] }), true);
{ const n = {}; R.newGame(mul(1)).deck.concat().forEach(c => { n[c.k] = (n[c.k] || 0) + 1; }); const ok = rigs.length === 14 && rigs.every(r => r[2].every(k => R.KINDS.indexOf(k) >= 0) && R.KINDS.every(k => r[2].filter(x => x === k).length <= lim(k))) && R.COPIES === 4; if (!ok) NG++; console.log(`  ${ok ? '✅' : '❌'} 山札の もと：同じ 数字は ${R.COPIES}枚・決戦調査の 敵の 確定カード（${rigs.length}通り）も 同じ 30枚の 中から`); }
console.log(NG ? `NG ${NG}` : 'OK'); process.exit(NG ? 1 : 0);
