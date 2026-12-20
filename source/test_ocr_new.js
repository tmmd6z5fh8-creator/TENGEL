// 第4.317版の テスト：今までに ない 形の オッズ画面（testdata/ocr/make_mock_new.py の 架空の 見本）と 数字の つじつまの たしかめ
//   まさちゃん 2026/12/20 08:32「じゃあ今までにないパターンで来ても読み取れるようにして！いいアイディアがあれば導入して！アプリの構造を壊さないようにね！」
//   ① 新しい 形 5つ（暗い 画面・英語の 見出し／16頭の 単勝が 2まい／3連単が 2まい／横向きの iPad で 左右に 2つの 表／カード と 着順の 列）× 字の 崩れ 10とおり
//   ② 数字の つじつま：「1 ÷ 単勝」の 合計（単勝の 列の 選び方・点の 抜け・合わない ときの たしかめてね）・3連単の 順位と オッズの 並び・3連単1位と 単勝1位
//   ③ つなげない とき（ちがう レース・重なる 馬の 単勝が 合わない・重なる 順位が ない）・左右に 分けない とき（1つの 表が 横に ならんだ 3連単）
//   node test_ocr_new.js
const fs = require('fs'), path = require('path');
const O = require('./ocr_local.js');
const DIR = path.join(__dirname, 'testdata', 'ocr');
const fails = [];
const check = (c, label) => { console.log((c ? '  ✅ ' : '  ❌ ') + label); if (!c) fails.push(label); };
const load = n => JSON.parse(fs.readFileSync(path.join(DIR, n + '.json'), 'utf8')).lines;
const T = o => o ? `${o.combo || '?'}/${o.odds}` : null;
const E = JSON.parse(fs.readFileSync(path.join(DIR, 'u_expect.json'), 'utf8'));
const NAME = { dark: '暗い 画面・英語の 見出し・取消（佐賀 3R）', split: '16頭の 単勝が 2まい・3連単（門別 9R）', tri2: '3連単の 人気順が 2まい（門別 9R）',
  ipad: '横向きの iPad：左に 単勝・右に 3連単（名古屋 7R）', card: '馬ごとの カード・3連単の 着順が べつの 列（園田 5R）' };
const RANKX = { u_tri_b: [0, 0.12], u_tri2a: [0, 0.12], u_tri2b: [0, 0.12], u_ipad: [0.53, 0.62], u_tri_cols: [0, 0.14] };      // 3連単の 順位の 列
const isArrow = t => /^[＞>›〉»→]+$/.test(String(t).trim());
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const joinL = L => {      // 近い 字が 1つに つながる（Vision の 1行）
  const it = L.map(l => Object.assign({}, l)).sort((a, b) => (a.y + a.h / 2) - (b.y + b.h / 2) || a.x - b.x), out = [];
  it.forEach(l => {
    const g = out.find(o => Math.abs((o.y + o.h / 2) - (l.y + l.h / 2)) < 0.3 * Math.min(o.h, l.h) && l.x >= o.x + o.w - 0.002 && l.x - (o.x + o.w) < 0.9 * Math.max(o.h, l.h) * 2.16);
    if (g) { const x1 = Math.max(g.x + g.w, l.x + l.w), y0 = Math.min(g.y, l.y), y1 = Math.max(g.y + g.h, l.y + l.h); g.text += ' ' + l.text; g.w = x1 - g.x; g.y = y0; g.h = y1 - y0; }
    else out.push(l);
  });
  return out;
};
const V = {
  clean: { label: 'そのまま', f: L => L },
  noArrow: { label: '矢印（→）が 読めない', f: L => L.filter(l => !isArrow(l.text)).map(l => Object.assign({}, l, { text: String(l.text).replace(/→/g, ' ') })) },
  join: { label: '近い 字が 1つに つながる（Vision の 1行）', f: joinL },
  thinRank: { label: '細い 1けたの 順位（1〜9）が 読めない（3連単の 画像）', tri: true, f: (L, n) => L.filter(l => !(/^[1-9]$/.test(String(l.text).trim()) && RANKX[n] && l.x >= RANKX[n][0] && l.x < RANKX[n][1])) },
  confuse: { label: '数字の 0 を O・1 を l と 読む（小数）', f: L => L.map((l, i) => Object.assign({}, l, { text: /^\d+\.\d$/.test(l.text) && i % 3 === 0 ? String(l.text).replace(/0/g, 'O').replace(/1/g, 'l') : l.text })) },
  comma: { label: '点を「,」と 読む（25,8）', f: L => L.map((l, i) => Object.assign({}, l, { text: /^\d{1,3}\.\d$/.test(l.text) && i % 4 === 1 ? String(l.text).replace('.', ',') : l.text })) },
  jitter: { label: '字の 箱が 少し ずれる（上下・左右）', f: L => L.map(l => Object.assign({}, l, { y: l.y + (rnd() - 0.5) * 0.3 * l.h, x: l.x + (rnd() - 0.5) * 0.004 })) },
  shuffle: { label: '字の 順番が ばらばら', f: L => L.map(l => [rnd(), l]).sort((a, b) => a[0] - b[0]).map(p => p[1]) },
  joinJitter: { label: 'つながる＋ずれる', f: L => joinL(L.map(l => Object.assign({}, l, { y: l.y + (rnd() - 0.5) * 0.2 * l.h }))) },
  noSpace: { label: '全角の すき間 なし', f: L => L.map(l => Object.assign({}, l, { text: String(l.text).replace(/　/g, ' ') })) },
};
const cmp = (d, w) => {
  const bad = [];
  for (const f of ['venue', 'r', 'dist', 'baba', 'n', 'start']) if (d[f] !== w[f]) bad.push(`${f}=${d[f]}`);
  if (w.tan) {
    const t = {}; (d.horses || []).forEach(h => { t[h.no] = h.tan; });
    const miss = Object.keys(w.tan).filter(no => t[no] !== w.tan[no]);
    if (miss.length || Object.keys(t).length !== Object.keys(w.tan).length) bad.push(`単勝 ${Object.keys(t).length}/${Object.keys(w.tan).length}頭 ${miss.slice(0, 3).map(no => no + ':' + t[no]).join(' ')}`);
  }
  for (const s of ['s1', 's5', 's10']) if (w[s] !== undefined && T(d[s]) !== w[s]) bad.push(`${s}=${T(d[s])}`);
  if (d.closed) bad.push(`締切済み=${d.closed}`);
  if (d._warn) bad.push(`たしかめてね ${JSON.stringify(d._warn)}`);
  return bad;
};

for (const [k, w] of Object.entries(E)) {
  if (!w.imgs.every(n => fs.existsSync(path.join(DIR, n + '.json')))) { check(false, `${NAME[k]}：見本が ない（python3 testdata/ocr/make_mock_new.py testdata/ocr）`); continue; }
  console.log(`■ ${NAME[k]}（${w.imgs.join('・')}）`);
  for (const v of Object.values(V)) {
    const imgs = w.imgs.map(n => (!v.tri || RANKX[n]) ? v.f(load(n), n) : load(n)), d = O.parse(imgs), bad = cmp(d, w);
    check(!bad.length, `${v.label}：${d.venue}・${d.r}R・${d.dist}m・${d.baba}・${d.n}頭・単勝 ${(d.horses || []).length}頭・3連単 ${T(d.s1)}／${T(d.s5)}／${T(d.s10)}${bad.length ? '　ちがう：' + bad.join(' ') : ''}`);
  }
}

console.log('■ 字の 読み方（数字の まちがえやすい 字）');
{
  const tk = s => O.tokens(s).join('|');
  const Y = [['1O.5', '10.5'], ['2l.5', '21.5'], ['lO.2', '10.2'], ['25,8', '25.8'], ['1,600m', '1,600|m'], ['1,234.5', '1,234.5'], ['No.1', 'No.1'], ['IO', 'IO'], ['1.1〜1.6', '1.1-1.6']];
  check(Y.every(([a, b]) => tk(a) === b), `O→0・l→1（小数の 形の とき だけ）・「25,8」→ 25.8・「〜」は 範囲（${Y.map(([a]) => a + '→' + tk(a)).join('　')}）`);
}

console.log('■ 数字の つじつま（「1 ÷ 単勝」の 合計＝約 1.25）');
{
  const dk = load('u_dark_tan'), noHead = dk.filter(l => !/^(No\.|Horse|Win|Place|Pop\.)$/.test(String(l.text).trim()));
  const d = O.parse([noHead]), bad = cmp(d, E.dark);
  check(!bad.length, `見出しの ない 表（No. Horse Win Place Pop. を 消した）→ 合計が あり うる 列を 単勝に（${bad.join(' ') || 'OK'}）`);
  // 複勝を 2つの 列（下・上）に 分けた 表で 見出し なし → 複勝の 下の 値の 列（合計が 大きい）を 単勝に しない
  const sp = noHead.flatMap(l => { const m = /^(\d+\.\d)-(\d+\.\d)$/.exec(String(l.text)); if (!m) return [l]; const w1 = l.w * 0.45; return [Object.assign({}, l, { text: m[1], w: w1 }), Object.assign({}, l, { text: m[2], x: l.x + l.w * 0.55, w: w1 })]; });
  const d2 = O.parse([sp]), b2 = cmp(d2, E.dark);
  check(!b2.length, `複勝の 下・上が べつの 列（見出し なし）→ 単勝の 列を まちがえない（${b2.join(' ') || 'OK'}）`);
  // 1番人気の 単勝「2.0」を「20.0」と 読んだ（頭数の ぶん ぜんぶ ある のに 合計が 0.83）→ たしかめてね
  const mis = dk.map(l => Object.assign({}, l, { text: String(l.text) === '2.0' ? '20.0' : l.text })), d3 = O.parse([mis]);
  check((d3._warn || []).some(x => x.k === 'tanSum'), `単勝の 読み まちがい（2.0 → 20.0）で 合計が 合わない → たしかめてね（${JSON.stringify(d3._warn)}）`);
  // 表の 一部 だけ（下が 写って いない）→ 合計が 小さくても たしかめてね に しない
  const part = dk.filter(l => l.y + l.h / 2 < 0.62), d4 = O.parse([part]);
  check(!(d4._warn || []).length && (d4.horses || []).length >= 6, `表の 下が 写って いない（${(d4.horses || []).length}頭）→ 合計が 小さくても たしかめてね に しない（${JSON.stringify(d4._warn)}）`);
}

console.log('■ 3連単の 順位と オッズの 並び・3連単1位と 単勝1位');
{
  const tb = load('u_tri_b'), odds = k => E.split.s1 && null;
  const rowOdds = k => { const r = tb.filter(l => String(l.text).trim() === String(k) && l.x < 0.12)[0]; return r ? tb.filter(l => /^\d+\.\d$/.test(l.text) && Math.abs((l.y + l.h / 2) - (r.y + r.h / 2)) < 0.006)[0] : null; };
  const o5 = rowOdds(5), o6 = rowOdds(6), o7 = rowOdds(7), o9 = rowOdds(9);
  const big = tb.map(l => l === o5 ? Object.assign({}, l, { text: (+o9.text + 5).toFixed(1) }) : l), db = O.parse([load('u_split_a'), load('u_split_b'), big]);
  check(db.s5 == null && T(db.s1) === E.split.s1 && T(db.s10) === E.split.s10, `5位の オッズが 6〜9位より 大きい（読み まちがい）→ 5位は 入れない（読み直す）・1位と 10位は そのまま（${T(db.s5)}）`);
  const one = tb.map(l => l === o5 ? Object.assign({}, l, { text: (+o6.text + 0.1).toFixed(1) }) : l), d1 = O.parse([load('u_split_a'), load('u_split_b'), one]);
  check(d1.s5 && (d1._warn || []).some(x => x.k === 'triOrder' && x.rank === 5), `5位の オッズが 6位 だけと 合わない → 5位は 入れて たしかめてね（${JSON.stringify(d1._warn)}）`);
  const r1 = rowOdds(1), low = tb.map(l => l === r1 ? Object.assign({}, l, { text: '1.0' }) : l), dl = O.parse([load('u_split_a'), load('u_split_b'), low]);
  check((dl._warn || []).some(x => x.k === 's1Low'), `3連単1位（1.0）が 単勝1位より 小さい → たしかめてね（${JSON.stringify(dl._warn)}）`);
}

console.log('■ つなげない とき');
{
  const a = load('u_split_a'), b = load('u_split_b');
  const bR = b.concat([{ text: '門別 10R　ダ1700m', x: 0.05, y: 0.12, w: 0.5, h: 0.02 }]), dr = O.parse([a, bR]);
  check((dr.horses || []).length === 10 && !dr._joined && dr._mix.length, `2まい目が べつの レース（10R）→ つなげない（${(dr.horses || []).length}頭・${JSON.stringify(dr._mix)}）`);
  const t9 = E.split.tan['9'], t10 = E.split.tan['10'];
  const bX = b.map(l => String(l.text) === t9.toFixed(1) ? Object.assign({}, l, { text: (t9 * 1.6).toFixed(1) }) : String(l.text) === t10.toFixed(1) ? Object.assign({}, l, { text: (t10 * 1.6).toFixed(1) }) : l), dx = O.parse([a, bX]);
  check((dx.horses || []).length === 10 && !dx._joined, `重なる 馬（9・10番）の 単勝が 合わない → つなげない（${(dx.horses || []).length}頭）`);
  const t2a = load('u_tri2a'), t2b = load('u_tri2b').filter(l => !(/^[67]$/.test(String(l.text).trim()) && l.x < 0.12)), dt = O.parse([t2a, t2b]);
  check(!dt._triJoined || T(dt.s10) === E.tri2.s10, `3連単の 2まい目で 重なる 順位（6・7位）が 読めない → つなげない か 同じ 値（${JSON.stringify(dt._triJoined)}・10位 ${T(dt.s10)}）`);
}

console.log('■ 左右に 分けない とき・読み取りの よさ');
{
  const VJ = JSON.parse(fs.readFileSync(path.join(DIR, 'v_vision_316.json'), 'utf8')).raw;
  const vis = n => VJ[n].map(a => ({ text: a[0], x: a[1], y: a[2], w: a[3], h: a[4] }));
  const d = O.parse([vis('v_nr_tri')]);
  check(!d._docs[0].pane && T(d.s5) === '3-6-1/18.1' && T(d.s10) === '3-6-7/29', `公式サイトの 3連単（1つの 表が 横に 4列）は 左右に 分けない（5位 ${T(d.s5)}・10位 ${T(d.s10)}）`);
  const dn = O.parse([load('v_nk_tan')]);
  check(!dn._docs[0].pane, `ふつうの 単勝の 表（馬名と 単勝の 間が 広い）は 左右に 分けない`);
  const di = O.parse([load('u_ipad')]);
  check(di._docs[0].pane && di._docs.length === 1, `横向きの iPad は 左右に 分けて 読む（画像ごとの まとめは 1つ：読み直しの 画像の 番号が ずれない）`);
  check(O.quality(di) > O.quality(O.parse([load('u_ipad').filter(l => l.x > 0.5)])) && O.textH(load('v_nr_tan')) < 0.0095 && O.textH(load('v_nk_tan')) > 0.0095,
    `読み取りの よさ（quality）・字の 高さ（textH：パソコン向けの 表は 小さい ${O.textH(load('v_nr_tan')).toFixed(4)}・アプリは ${O.textH(load('v_nk_tan')).toFixed(4)}）`);
}

console.log('\n' + (fails.length ? `FAILS ${fails.length}` : 'ぜんぶ OK'));
process.exit(fails.length ? 1 : 0);
