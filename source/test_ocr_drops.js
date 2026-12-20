// 第4.317版の テスト：いろいろな 形の 架空の 画面（testdata/ocr/fuzz_layouts.py）で、字の 抜け・点の 抜けの まね（Vision の 読みもらしの まね）や
//   見たことの ない 形で まちがった 値・読めない 所が 出た 画面（直した もの）を、その ときの 字の まま 残して 読む（testdata/ocr/fzd）
//   ・3連単の 表の 見出し「1着 2着 3着」が 表の 途中に くり返され、上の 見出しが 写って いない（その 上の 行も 3連単）
//   ・2列の 3連単で 右の 列の 順位の 数が 分け目の 左に 入った（順位の ない ほうの 1位・5位・10位は 使わない）
//   ・横向きの iPad で 右の 3連単の 順位の 列が 分け目の 左に 入った・となりの「○番人気」を 順位に した（順位の 読める 分け方を 先に）
//   ・順位の ない 行が オッズの 同じ 行の となりに ある（行の 高さで 順位を 決める）・ならべかえの 札（人気順）と 表の 間の すき間
//   ・単勝の 読めない 行が 多い 表（行の 間かくを 1行 ぶんで はかる）・単勝と 複勝の 列の 間が せまい 表・見出しの ない 表の 複勝の 列
//   ・単勝の 所の「****」より 右に となりの 3連単の オッズ だけ ある 行（取消）
//   node test_ocr_drops.js
const fs = require('fs'), path = require('path');
const O = require('./ocr_local.js');
const DIR = path.join(__dirname, 'testdata', 'ocr', 'fzd');
const E = JSON.parse(fs.readFileSync(path.join(DIR, 'fzd_expect.json'), 'utf8'));
const T = o => o ? `${o.combo || '?'}/${o.odds}` : null;
let ok = 0, ng = 0;
for (const [id, c] of Object.entries(E)) {
  const J = JSON.parse(fs.readFileSync(path.join(DIR, id + '.json'), 'utf8'));
  const d = O.parse(J.imgs.map(L => L.map(a => ({ text: a[0], x: a[1], y: a[2], w: a[3], h: a[4] }))));
  const t = {}; (d.horses || []).forEach(h => { t[h.no] = h.tan; });
  const diff = [];
  //   ① まちがった 値が ない（読めた 値は どれも 本当の 値）
  Object.entries(t).forEach(([no, v]) => { if (c.truth.tan[no] !== v) diff.push(`まちがい 単勝${no}=${v}(${c.truth.tan[no]})`); });
  for (const s of ['s1', 's5', 's10']) {
    const v = d[s]; if (!v) continue;
    if (v.combo ? T(v) !== c.truth[s] : String(v.odds) !== String(c.truth[s] || '').split('/')[1]) diff.push(`まちがい ${s}=${T(v)}(${c.truth[s]})`);
  }
  //   ② 直した あとの 読み（読めて いた 値が 読めなく なって いない）
  const wt = c.want.tan, miss = Object.keys(wt).filter(no => t[no] !== wt[no]);
  if (miss.length) diff.push(`単勝 ${Object.keys(t).length}/${Object.keys(wt).length}（${miss.slice(0, 3).join(',')}）`);
  for (const s of ['s1', 's5', 's10']) if (c.want[s] != null && T(d[s]) !== c.want[s]) diff.push(`${s}=${T(d[s])}(${c.want[s]})`);
  if (diff.length) { ng++; console.log(`  ❌ ${id}：${diff.join(' ／ ')}`); }
  else { ok++; console.log(`  ✅ ${id}：単勝 ${Object.keys(t).length}頭・3連単 ${T(d.s1)}／${T(d.s5)}／${T(d.s10)}`); }
}
console.log(ng ? `${ng} NG（${ok} OK）` : `ぜんぶ OK（${ok}）`);
process.exit(ng ? 1 : 0);
