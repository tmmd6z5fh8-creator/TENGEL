// 第4.317版の テスト：いろいろな サイト・アプリの 形を 組み合わせた 架空の 画面（testdata/ocr/fuzz_layouts.py）を 読む
//   まさちゃん 2026/12/20 09:26「色々なサイトやアプリの画面から実際に読み取れないレースが無いかチェックできない？あった場合は、原因を見つけて改善して！」
//   node test_ocr_fuzz.js <見本の フォルダ>  （python3 testdata/ocr/fuzz_layouts.py <見本の フォルダ> <数> で 作る）
//   それぞれ そのまま・近い 字が つながる（Vision の 1行）・字の 箱が ずれる の 3とおり。ちがった 形の 特ちょうを 数える
const fs = require('fs'), path = require('path');
const O = require('./ocr_local.js');
const DIR = process.argv[2] || '/tmp/t317/fz';
const E = JSON.parse(fs.readFileSync(path.join(DIR, 'fz_expect.json'), 'utf8'));
const load = n => JSON.parse(fs.readFileSync(path.join(DIR, n + '.json'), 'utf8')).lines;
const T = o => o ? `${o.combo || '?'}/${o.odds}` : null;
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const joinL = L => {
  const it = L.map(l => Object.assign({}, l)).sort((a, b) => (a.y + a.h / 2) - (b.y + b.h / 2) || a.x - b.x), out = [];
  it.forEach(l => {
    const g = out.find(o => Math.abs((o.y + o.h / 2) - (l.y + l.h / 2)) < 0.3 * Math.min(o.h, l.h) && l.x >= o.x + o.w - 0.002 && l.x - (o.x + o.w) < 0.9 * Math.max(o.h, l.h) * 2.16);
    if (g) { const x1 = Math.max(g.x + g.w, l.x + l.w), y0 = Math.min(g.y, l.y), y1 = Math.max(g.y + g.h, l.y + l.h); g.text += ' ' + l.text; g.w = x1 - g.x; g.y = y0; g.h = y1 - y0; }
    else out.push(l);
  });
  return out;
};
const V = { clean: L => L, join: joinL, jitter: L => L.map(l => Object.assign({}, l, { y: l.y + (rnd() - 0.5) * 0.3 * l.h, x: l.x + (rnd() - 0.5) * 0.004 })) };
//   文字認識の まちがいの まね（読めない 所が あって よい・まちがった 値を 出さない ことを 見る）：字の 行が 3% 読めない／小数の 3% で 点が 読めない（「12.3」→「123」）
let seed2 = 7; const rnd2 = () => (seed2 = (seed2 * 48271) % 2147483647) / 2147483647;
const W = { drop: L => L.filter(() => rnd2() >= 0.03), nodot: L => L.map(l => /^\d{1,3}\.\d$/.test(l.text) && rnd2() < 0.03 ? Object.assign({}, l, { text: l.text.replace('.', '') }) : l) };
const only = process.argv[3] ? new Set(process.argv[3].split(',')) : null;
let total = 0, bad = 0; const featBad = {}, fieldBad = {}, fails = [];
for (const [id, c] of Object.entries(E)) {
  if (only && !only.has(id)) continue;
  for (const [vk, vf] of Object.entries(V)) {
    total++;
    const d = O.parse(c.imgs.map(n => vf(load(n)))), w = c.want, diff = [];
    for (const f of ['venue', 'r', 'dist', 'baba', 'start']) if (w[f] !== undefined && d[f] !== w[f]) diff.push(`${f}=${d[f]}(${w[f]})`);
    if (w.n !== undefined && d.n !== w.n && !(w.n_any && w.n_any.includes(d.n))) diff.push(`n=${d.n}(${w.n})`);
    const t = {}; (d.horses || []).forEach(h => { t[h.no] = h.tan; });
    //   写って いない 馬（行が 下で 切れた）は 読めなくて よいが、読んだ ときは 本当の 値で ある こと（W＝その レースの 全部の 単勝）
    const miss = Object.keys(w.tan).filter(no => t[no] !== w.tan[no]), extra = Object.keys(t).filter(no => w.tan[no] === undefined && w.truth.tan[no] !== t[no]);
    if (miss.length || extra.length) diff.push(`tan ${Object.keys(t).length}/${Object.keys(w.tan).length} ${miss.slice(0, 3).map(no => no + ':' + t[no] + '(' + w.tan[no] + ')').join(' ')}${extra.length ? ' 余分' + extra.join(',') : ''}`);
    //   写って いない 順位は 読めなくて よいが、読んだ ときは 本当の 値で ある こと
    for (const s of ['s1', 's5', 's10']) { if (w[s] !== undefined) { if (T(d[s]) !== w[s]) diff.push(`${s}=${T(d[s])}(${w[s]})`); } else if (d[s] && T(d[s]) !== w.truth[s]) diff.push(`${s}=${T(d[s])}(写って いない：${w.truth[s]})`); }
    if (d._warn) diff.push('warn' + JSON.stringify(d._warn));
    if (!!d.closed !== (c.feats.upd === '最終オッズ')) diff.push('closed=' + d.closed);      // 「最終オッズ」＝締切の あと（締切済みに する）
    if (diff.length) {
      bad++; fails.push(`${id}/${vk}：${diff.join(' ／ ')}　[${Object.entries(c.feats).map(([k, v]) => k + '=' + v).join(' ')}]`);
      diff.forEach(x => { const f = x.split(/[= ]/)[0]; fieldBad[f] = (fieldBad[f] || 0) + 1; });
      Object.entries(c.feats).forEach(([k, v]) => { const key = k + '=' + v; featBad[key] = (featBad[key] || 0) + 1; });
    }
  }
}
//   まちがいの まね：まちがった 値（本当と ちがう 単勝・3連単・見出し）だけ 数える
let wtotal = 0, wrong = 0; const wfails = [];
for (const [id, c] of Object.entries(E)) {
  if (only && !only.has(id)) continue;
  for (const [vk, vf] of Object.entries(W)) {
    wtotal++;
    const d = O.parse(c.imgs.map(n => vf(load(n)))), w = c.want, tr = w.truth, bad2 = [];
    for (const f of ['venue', 'r', 'dist', 'baba', 'start']) if (w[f] !== undefined && d[f] != null && d[f] !== w[f]) bad2.push(`${f}=${d[f]}(${w[f]})`);
    (d.horses || []).forEach(h => { if (tr.tan[h.no] !== h.tan) bad2.push(`tan ${h.no}:${h.tan}(${tr.tan[h.no]})`); });
    for (const s of ['s1', 's5', 's10']) if (d[s] && d[s].combo && T(d[s]) !== tr[s]) bad2.push(`${s}=${T(d[s])}(${tr[s]})`);
    //   第4.317版：組の ない オッズ だけ（組の 読めない 行）も、オッズは 本当の 値で ある こと
    for (const s of ['s1', 's5', 's10']) if (d[s] && !d[s].combo && d[s].odds != null && (!tr[s] || String(d[s].odds) !== tr[s].split('/')[1])) bad2.push(`${s}=${T(d[s])}(${tr[s]})`);
    if (bad2.length) { wrong++; wfails.push(`${id}/${vk}：${bad2.join(' ／ ')}`); }
  }
}
console.log(`ぜんぶ ${total}・ちがう ${bad}　｜　読めない 所の ある まね ${wtotal}・まちがった 値 ${wrong}`);
wfails.slice(0, 20).forEach(x => console.log('  ✗ ' + x.slice(0, 300)));
console.log('項目ごと', JSON.stringify(fieldBad));
console.log('特ちょう（多い 順）', Object.entries(featBad).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => k + ':' + v).join('  '));
fails.slice(0, +(process.env.SHOW || 30)).forEach(x => console.log('  ' + x.slice(0, 400)));
process.exit(bad || wrong ? 1 : 0);
