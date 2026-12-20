// 第4.316版：いろいろな アプリ・サイトの オッズ画面の 読み取り（ocr_local.js）の テスト
//   まさちゃん 2026/12/19 20:14「一枚目〜三枚目、テンゲルで読み取れない … ユーザーは色々なソフトを使用する可能性があるから、どんなパターンでも解決できるようにして！」・20:15「このパターンとか！」
//   見本：testdata/ocr/v_*.json（make_mock_apps.py：架空の 名前・DOM の 字と 位置）。4つの 形（3段の 行の アプリ・人気順の アプリ・ネットの 出馬表と 3連単・パソコン向けの 公式サイト）
//   端末の 文字認識（Vision）の 読み方の ちがいも まねる：矢印が 読めない・字が 1つに つながる・細い 1けたの 順位が 読めない・「1,600m」→「1.600m」・「高　知」→「高知」・
//   札の 下向きの 印が「v」「マ」・枠の 色の 馬番が 1つ 読めない（まちがった 値を 出さない）
//   node test_ocr_apps.js
'use strict';
const O = require('./ocr_local.js'), fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, 'testdata', 'ocr');
const fails = [];
function check(c, label) { console.log((c ? '  ✅ ' : '  ❌ ') + label); if (!c) fails.push(label); }
const load = n => { const j = JSON.parse(fs.readFileSync(path.join(DIR, n + '.json'), 'utf8')); return j.lines || j; };
const T = (o) => o ? `${o.combo || '?'}/${o.odds}` : null;

const SETS = {
  op: { name: '3段の 行の アプリ', imgs: ['v_op_top', 'v_op_tan', 'v_op_tri'], tri: 'v_op_tri', drop: { v_op_top: [0, 0.05], v_op_tan: [0, 0.05] },
    want: { venue: '高知', r: 10, dist: 1600, baba: '重', n: 8, start: '19:45', tan: { 1: 4, 2: 3.2, 3: 42.7, 4: 23.6, 5: 31, 6: 2.9, 7: 7.5, 8: 8.4 }, s1: '2-1-7/24', s5: '2-7-1/30.4', s10: '2-7-8/44.8' } },
  rk: { name: '人気順の アプリ', imgs: ['v_rk_top', 'v_rk_tan', 'v_rk_tri'], tri: 'v_rk_tri', drop: { v_rk_tan: [0.10, 0.18] },
    want: { venue: '高知', r: 10, dist: 1600, baba: '重', n: 8, start: '19:45', tan: { 1: 4.1, 2: 3.2, 3: 38.8, 4: 20.5, 5: 29.5, 6: 2.9, 7: 7.6, 8: 8.2 }, s1: '2-1-7/23', s5: '1-2-7/30', s10: '2-6-7/42.7' } },
  nk: { name: 'ネットの 出馬表と 3連単', imgs: ['v_nk_card', 'v_nk_tan', 'v_nk_tri'], tri: 'v_nk_tri', drop: { v_nk_card: [0, 0.05], v_nk_tan: [0.06, 0.12] },
    want: { venue: '高知', r: 10, dist: 1600, baba: '重', n: 8, start: '19:45', tan: { 1: 4.6, 2: 2.5, 3: 41, 4: 23.7, 5: 33.1, 6: 3, 7: 9, 8: 9.3 }, s1: '2-1-7/23', s5: '1-2-7/30.1', s10: null } },
  ng: { name: 'パソコン向けの 公式サイト', imgs: ['v_nr_tan', 'v_nr_tri'], tri: 'v_nr_tri', drop: { v_nr_tan: [0.06, 0.10] },
    want: { venue: '高知', r: 11, dist: 1600, baba: '重', n: 8, start: '20:20', tan: { 1: 25.8, 2: 27.6, 3: 1.1, 4: 6.4, 5: 85.8, 6: 9.5, 7: 25.5, 8: 40.5 }, s1: '3-4-6/6.1', s5: '3-6-1/18.1', s10: '3-6-7/29' } },
};
// ---- 読み方の ちがい（画像ごとの 行の 並び → 行の 並び）----
const isArrow = t => /^[＞>›〉»→]+$/.test(String(t).trim());
const V = {
  clean: { label: 'そのまま', f: L => L },
  noArrow: { label: '矢印・くの字（＞ › →）が 読めない', f: L => L.filter(l => !isArrow(l.text)) },
  join: { label: '近い 字が 1つに つながる（Vision の 1行）', f: L => {
    const it = L.map(l => Object.assign({}, l)).sort((a, b) => (a.y + a.h / 2) - (b.y + b.h / 2) || a.x - b.x), out = [];
    it.forEach(l => {
      const g = out.find(o => Math.abs((o.y + o.h / 2) - (l.y + l.h / 2)) < 0.3 * Math.min(o.h, l.h) && l.x >= o.x + o.w - 0.002 && l.x - (o.x + o.w) < 0.9 * Math.max(o.h, l.h) * 2.16);
      if (g) { const x1 = Math.max(g.x + g.w, l.x + l.w), y0 = Math.min(g.y, l.y), y1 = Math.max(g.y + g.h, l.y + l.h); g.text += ' ' + l.text; g.w = x1 - g.x; g.y = y0; g.h = y1 - y0; }
      else out.push(l);
    });
    return out;
  } },
  thinRank: { label: '細い 1けたの 順位（1〜9）が 読めない（3連単の 画像）', tri: true, f: L => L.filter(l => !(/^[1-9]$/.test(String(l.text).trim()) && l.x < 0.09)) },
  commaDot: { label: '「1,600m」→「1.600m」', f: L => L.map(l => Object.assign({}, l, { text: String(l.text).replace(/(\d),(\d{3})m/g, '$1.$2m') })) },
  noSpace: { label: '「高　知」→「高知」・「Ｂ－３」の すき間 なし', f: L => L.map(l => Object.assign({}, l, { text: String(l.text).replace(/高[　 ]+知/g, '高知').replace(/[　]/g, ' ') })) },
  chevron: { label: '札の 下向きの 印が「v」「マ」に 読める', f: L => L.map(l => Object.assign({}, l, { text: String(l.text).replace(/∨/g, 'v').replace(/▼/g, 'マ') })) },
};
for (const [k, S] of Object.entries(SETS)) {
  if (!S.imgs.every(n => fs.existsSync(path.join(DIR, n + '.json')))) { check(false, `${S.name}：見本が ない（python3 testdata/ocr/make_mock_apps.py testdata/ocr）`); continue; }
  console.log(`■ ${S.name}（${S.imgs.join('・')}）`);
  for (const [vk, v] of Object.entries(V)) {
    const imgs = S.imgs.map(n => (!v.tri || n === S.tri) ? v.f(load(n)) : load(n));
    const d = O.parse(imgs), w = S.want, bad = [];
    for (const f of ['venue', 'r', 'dist', 'baba', 'n', 'start']) if (d[f] !== w[f]) bad.push(`${f}=${d[f]}`);
    const tan = {}; (d.horses || []).forEach(h => { tan[h.no] = h.tan; });
    const tw = Object.keys(w.tan).length, tg = Object.keys(tan).length;
    if (tg !== tw || Object.keys(w.tan).some(no => tan[no] !== w.tan[no])) bad.push(`単勝 ${JSON.stringify(tan)}`);
    for (const s of ['s1', 's5', 's10']) if (T(d[s]) !== w[s]) bad.push(`${s}=${T(d[s])}`);
    if (d.closed) bad.push(`締切済み=${d.closed}`);
    check(!bad.length, `${v.label}：開催場 ${d.venue}・${d.r}R・${d.dist}m・${d.baba}・${d.n}頭・発走 ${d.start}・単勝 ${tg}頭・3連単 ${T(d.s1)}／${T(d.s5)}／${T(d.s10)}${bad.length ? '　ちがう：' + bad.join(' ') : ''}`);
  }
  // 枠の 色の 馬番が 1つ 読めない（3番）→ その 馬は 出さない・ほかの 馬の 単勝は そのまま（まちがった 値を 出さない）
  const drop = S.imgs.map(n => load(n).filter(l => !(String(l.text).trim() === '3' && S.drop[n] && l.x >= S.drop[n][0] && l.x < S.drop[n][1])));      // 馬番の 列の「3」
  const dd = O.parse(drop), tan = {}; (dd.horses || []).forEach(h => { tan[h.no] = h.tan; });
  const wrong = Object.keys(tan).filter(no => S.want.tan[no] !== tan[no]);
  check(!wrong.length && tan[3] == null && Object.keys(tan).length === Object.keys(S.want.tan).length - 1,
    `枠の 色の 馬番「3」が 読めない → 3番は 出さない・ほかは そのまま（${JSON.stringify(tan)}）`);
}
// ---- 単勝の 表と 3連単の 表を まちがえない（ネットの 3連単の 画面 だけ：単勝の 表は 作らない）----
{
  const d = O.parse([load('v_nk_tri')]);
  check(!d.horses && T(d.s1) === '2-1-7/23', `3連単の 画面 だけ（「人気 選択 組み合わせ オッズ」）→ 単勝の 表に しない（${JSON.stringify(d.horses)}）・1位 ${T(d.s1)}`);
  const d2 = O.parse([load('v_op_tri')]);
  check(!d2.horses && T(d2.s1) === '2-1-7/24', `見出しの ない 3連単の 画面（色の 四角と「＞」・2列目が 切れる）→ 単勝の 表に しない（${JSON.stringify(d2.horses)}）・1位 ${T(d2.s1)}`);
}
// ---- 開催場の ボタンの 行の つぎの「1R 2R …」で 開催場を まちがえない・メニューの「当日払戻金」で 締切済みに しない ----
{
  const d = O.parse([load('v_nr_tan')]);
  check(d.venue === '高知' && d.r === 11 && !d.closed, `公式サイト：開催場 ${d.venue}（ボタンの「佐賀」で ない）・${d.r}R（ボタンの「1R」で ない）・締切済み ${d.closed}（メニューの「当日払戻金」で ない）`);
  const L = load('v_nr_tan').map(l => Object.assign({}, l, { text: String(l.text).replace(/当日払戻金/, '払戻金') }));
  check(O.parse([L]).closed === null, `メニューの 行（「本日のレース情報 月別開催日程 当日メニュー 払戻金」）の「払戻金」も 締切済みに しない`);
  const R = [{ text: '払戻金', x: 0.05, y: 0.30, w: 0.15, h: 0.02 }, { text: '単勝 6 240円', x: 0.05, y: 0.34, w: 0.4, h: 0.02 }];
  check(O.parse([R]).closed === '払戻金', `結果の 画面の「払戻金」（払戻の 表の 見出し）は 前と 同じ 締切済み`);
}
// ---- 馬場・発走・距離の 書き方 ----
{
  const one = t => O.parse([[{ text: t, x: 0.05, y: 0.2, w: 0.9, h: 0.02 }]]);
  const B = [['曇 重 ダ 1600m 右回り 9頭', '重'], ['曇重ダ1600m右回り9頭', '重'], ['19:45 ダ1600m 右 9頭 曇 ☁重', '重'], ['晴 良 芝 2000m', '良'], ['雨 不良 ダ 1400m', '不良'], ['小雨 稍重', '稍重'], ['ダ 1,600m 天候：曇 ダ：重 発走時刻19:45', '重']];
  const bb = B.filter(([t, b]) => one(t).baba !== b);
  check(!bb.length, `天候の すぐ あとの 馬場（${B.map(x => x[0]).join('・')}）→ 馬場（ちがった もの：${JSON.stringify(bb.map(x => [x[0], one(x[0]).baba]))}）`);
  const NB = ['重賞', '曇り空', '天気予報 曇'];
  check(NB.every(t => one(t).baba == null), `馬場に しない（${NB.join('・')}）`);
  check(one('19:45 ダ1600m 右 9頭 曇 ☁重').start === '19:45', `「発走」の 字が ない「19:45 ダ1600m 右 9頭」→ 発走 19:45`);
}
// ---- 第4.316版（2回目）：GitHub の Mac の 本物の Vision が 読んだ 字（testdata/ocr/v_vision_316.json：架空の 見本 11枚）----
//   ネットの 形：天気の 絵を「の」と 読み すき間が なく なった「右9頭曇の重」・3連単の 5位の 行で 白い 四角の「1」を「し」・黒い 四角の「2」を 読まなかった
//   公式サイトの 形：小さい 字の 馬番の 列が まるごと 読めなかった・単勝「1.1」が「11」→ 頭数を 7頭に して いた
{
  console.log('■ GitHub の Mac の 本物の Vision の 字');
  const VJ = JSON.parse(fs.readFileSync(path.join(DIR, 'v_vision_316.json'), 'utf8')).raw;
  const vis = n => VJ[n].map(a => ({ text: a[0], x: a[1], y: a[2], w: a[3], h: a[4] }));
  const cmp = (d, w, skip) => {
    const bad = [];
    for (const f of ['venue', 'r', 'dist', 'baba', 'n', 'start']) if (!(skip || []).includes(f) && d[f] !== w[f]) bad.push(`${f}=${d[f]}`);
    if (!(skip || []).includes('tan')) {
      const tan = {}; (d.horses || []).forEach(h => { tan[h.no] = h.tan; });
      if (Object.keys(tan).length !== Object.keys(w.tan).length || Object.keys(w.tan).some(no => tan[no] !== w.tan[no])) bad.push(`単勝 ${JSON.stringify(tan)}`);
    }
    for (const s of ['s1', 's5', 's10']) if (!(skip || []).includes(s) && T(d[s]) !== w[s]) bad.push(`${s}=${T(d[s])}`);
    if (d.closed) bad.push(`締切済み=${d.closed}`);
    return bad;
  };
  for (const k of ['op', 'rk', 'nk']) {
    const S = SETS[k], d = O.parse(S.imgs.map(vis)), bad = cmp(d, S.want);
    check(!bad.length, `${S.name}：${d.venue}・${d.r}R・${d.dist}m・${d.baba}・${d.n}頭・単勝 ${(d.horses || []).length}頭・3連単 ${T(d.s1)}／${T(d.s5)}／${T(d.s10)}${bad.length ? '　ちがう：' + bad.join(' ') : ''}`);
  }
  {
    const d = O.parse(SETS.nk.imgs.map(vis));
    check(d.baba === '重' && T(d.s5) === '1-2-7/30.1' && (d._byName || []).join() === 's5',
      `ネットの 形：「19:45 ダ1600m右9頭曇の重」→ 馬場 ${d.baba}・5位（「し」と 読んだ 四角・読めなかった 四角）は 四角の 下の 名前から ${T(d.s5)}（${JSON.stringify(d._byName)}）`);
    check(d.names && d.names[1] === 'ハルノヒカリ' && d.names[2] === 'テンゲルカズサ', `名前の 表：出馬表の 2段の 行（馬番が 行の まん中）からも 読む（1:${d.names && d.names[1]}・2:${d.names && d.names[2]}）`);
    const d1 = O.parse([vis('v_nk_tri')]);
    //   第4.317版：組の 読めない 行は オッズ だけ 入れる（組は 入れない：入力で「読めなかった：3連単5位の組番」・アプリでは その 行を 読み直す）
    check(T(d1.s5) === '?/30.1', `3連単の 画面 だけ（名前の 表が ない）→ 5位の 組は 入れない（オッズ だけ：${T(d1.s5)}）`);
    const twin = Object.assign({}, d.names, { 9: 'テンゲルソラ' });      // 「テンゲ」で はじまる 名前が 2頭 → 名前では きめない
    const P = O._nameCells([{ k: 'text', t: 'テンゲ', x: 0.45, xe: 0.54, c: 0.495 }], [0.36, 0.49, 0.61], twin, [1, null, 7]);
    check(P[1] == null, `「テンゲ」で はじまる 名前が 2頭 ある ときは 名前で 決めない（${JSON.stringify(P)}）`);
    const Q = O._nameCells([{ k: 'text', t: 'ブライ', x: 0.57, xe: 0.66, c: 0.615 }, { k: 'text', t: 'テンゲ', x: 0.45, xe: 0.54, c: 0.495 }], [0.36, 0.49, 0.61], d.names, [1, null, 6]);
    check(Q[1] == null && Q[2] === 6, `読めた 数（6）と 名前（ブライ＝7番）が 合わない 行は 名前を 使わない（${JSON.stringify(Q)}）`);
    const J = O._nameCells([{ k: 'text', t: 'テンゲフライ', x: 0.45, xe: 0.667, c: 0.558 }], [0.36, 0.49, 0.61], d.names, [1, null, null]);
    check(J[1] === 2 && J[2] === 6, `2つの 名前が つながって 読めた「テンゲフライ」→ 2つに 分けて 2番・6番（${JSON.stringify(J)}）`);
  }
  {
    const d = O.parse(SETS.ng.imgs.map(vis));
    check(!(d.horses && d.horses.length) && d.n == null, `公式サイトの 形：馬番の 列が 読めない → 単勝は 入れない・頭数も 決めない（${d.n}）`);
    const sp = O.tanSpots(vis('v_nr_tan'));
    check(sp.length === 1 && sp[0].rows === 8 && sp[0].y0 < 0.41 && sp[0].y1 > 0.53 && sp[0].crop[2] === 1, `単勝の 表の 読み直しの 所：見出し〜表の 下（${JSON.stringify(sp.map(s => [s.y0.toFixed(3), s.y1.toFixed(3), s.rows]))}）`);
    const m = sp.length ? O.tanMend(vis('v_nr_tan'), sp[0], load('v_nr_tan')) : null;      // 読み直しの まね：その 所が 完璧に 読めた とき（見本の DOM の 字）
    const dm = m ? O.parse([m, vis('v_nr_tri')]) : {}, bad = cmp(dm, SETS.ng.want, ['s1']);
    check(m && !bad.length, `読み直しで その 所が 読めた → 単勝 8頭・頭数 8（${dm.n}）${bad.length ? '　ちがう：' + bad.join(' ') : ''}`);
    for (const n of ['v_op_tan', 'v_rk_tan', 'v_nk_tan', 'v_op_top', 'v_rk_top', 'v_rk_tri', 'v_op_tri', 'v_nk_tri', 'v_nr_tri'])
      if (O.tanSpots(vis(n)).length) check(false, `単勝が そろって いる 画面・3連単の 画面では 単勝の 読み直しを しない（${n}）`);
    check(true, `単勝が そろって いる 画面・3連単の 画面では 単勝の 読み直しを しない（9まい）`);
    // 第4.316版（3回目・GitHub の Mac）：読み直しで 単勝の 字の 高さが 少し ずれた（4〜7番）→ 前は 単勝と 複勝の 列が つながり 複勝の 下の 値を 単勝に した（4:1.2 5:5.6 6:1.9 7:1.9）
    const R0 = sp.length ? load('v_nr_tan').filter(l => { const c = l.y + l.h / 2; return c >= sp[0].y0 && c <= sp[0].y1; }) : [];
    const is47 = l => /^\d+\.\d$/.test(l.text) && l.x > 0.28 && l.x < 0.33 && l.y > 0.465 && l.y < 0.52;
    for (const [lab, dy] of [['下', 0.0065], ['上', -0.0065], ['少し 下', 0.003]]) {
      const m2 = sp.length ? O.tanMend(vis('v_nr_tan'), sp[0], R0.map(l => is47(l) ? Object.assign({}, l, { y: l.y + dy }) : l)) : null;
      const d2 = m2 ? O.parse([m2, vis('v_nr_tri')]) : {}, b2 = cmp(d2, SETS.ng.want, ['s1']);
      check(m2 && !b2.length && O.tanAgree(vis('v_nr_tan'), m2), `読み直しで 4〜7番の 単勝の 字が ${lab}に ずれた → 単勝と 複勝の 列を 分けて 正しく 読む・前後で 同じ（${b2.join(' ') || 'OK'}）`);
    }
    const m3 = sp.length ? O.tanMend(vis('v_nr_tan'), sp[0], R0.map(l => is47(l) ? Object.assign({}, l, { text: { '6.4': '1.2', '85.8': '5.6', '9.5': '1.9', '25.5': '1.9' }[l.text] || l.text }) : l)) : null;
    check(m3 && O.tanAgree(vis('v_nr_tan'), m3) === false, `読み直しの 単勝が 読み直す 前の 単勝（6.4・85.8・9.5・25.5）と ちがう → その 読み直しは 使わない（tanAgree）`);
    const m4 = sp.length ? O.tanMend(vis('v_nr_tan'), sp[0], R0.filter(l => !is47(l))) : null, d4 = m4 ? O.parse([m4]) : {}, t4 = {}; (d4.horses || []).forEach(h => { t4[h.no] = h.tan; });
    check(m4 && Object.keys(t4).sort().join() === '1,2,3,8' && d4.n == null, `読み直しで 4〜7番の 単勝が 読めない → 4〜7番は 出さない（複勝を 単勝に しない）・頭数は 決めない（${JSON.stringify(t4)}）`);
    // 「1.1」の 点が 読めない「11」→ 第4.317版：ほかの 馬が ぜんぶ そろって いる ので「1 ÷ 単勝」の 合計で 1.1 に 決める（11 では 合計が 0.50 で ありえない）・たしかめてね（3番）。
    //   読み直しの 所も 出す（読み直しで「1.1」が 読めれば そちら）
    const L = load('v_nr_tan').map(l => Object.assign({}, l, { text: String(l.text) === '1.1' ? '11' : l.text }));
    const dl = O.parse([L]), tl = {}; (dl.horses || []).forEach(h => { tl[h.no] = h.tan; });
    check(tl[3] === 1.1 && Object.keys(tl).length === 8 && dl.n === 8 && JSON.stringify(dl._warn) === '[{"k":"dot","no":3}]' && O.tanSpots(L).length === 1,
      `単勝の 列の「11」（1.1 の 点が 読めない）→「1 ÷ 単勝」の 合計で 1.1 に 決める・たしかめてね（${JSON.stringify(dl._warn)}）・頭数 ${dl.n}・読み直しの 所も 出す`);
    // 「9.5」の 点が 読めない「95」→ 9.5 でも 95 でも 合計が あり うる → 決めない（6番は 出さない・頭数も 決めない）
    const L95 = load('v_nr_tan').map(l => Object.assign({}, l, { text: String(l.text) === '9.5' ? '95' : l.text }));
    const d95 = O.parse([L95]), t95 = {}; (d95.horses || []).forEach(h => { t95[h.no] = h.tan; });
    check(t95[6] == null && Object.keys(t95).length === 7 && d95.n == null && d95._tanGap === true, `単勝の 列の「95」（9.5 か 95 か 合計では 決まらない）→ 6番は 出さない・頭数は 決めない（${d95.n}）`);
  }
  {
    const ts = O.triSpots(vis('v_nk_tri')).filter(s => s.rank === 5);
    check(ts.length === 1 && Math.abs(ts[0].yc - 0.48) < 0.02, `3連単の 5位の 読み直しの 所（4位と 6位の 間：${ts.map(s => s.yc.toFixed(3))}）`);
    const mt = ts.length ? O.triMend(vis('v_nk_tri'), ts[0], load('v_nk_tri')) : null;
    check(!!mt && T(O.parse([mt]).s5) === '1-2-7/30.1', `読み直しで その 行が 読めた → 5位 ${mt ? T(O.parse([mt]).s5) : null}`);
    const bad = ts.length ? O.triMend(vis('v_nk_tri'), ts[0], [{ text: 'ハルノ テンゲ ブライ', x: 0.3, y: 0.49, w: 0.4, h: 0.015 }]) : null;
    check(bad === null, `読み直しで 組と オッズが 読めない → 使わない`);
    const t1 = O.triSpots(vis('v_rk_tri'));
    check(!t1.length, `1位・5位・10位が 読めて いる 表では 読み直さない（${JSON.stringify(t1)}）`);
  }
  {
    const one = t => O.parse([[{ text: t, x: 0.05, y: 0.2, w: 0.9, h: 0.02 }]]).baba;
    const Y = [['19:45 ダ1600m右9頭曇の重', '重'], ['曇の重', '重'], ['晴c良', '良'], ['ダ1400m左12頭雨の不良', '不良']];
    check(Y.every(([t, b]) => one(t) === b), `天気の 絵が かな・英字に 読めた（${Y.map(x => x[0] + '→' + one(x[0])).join('・')}）`);
    const N = ['雨の重賞', '雪の良寛特別', '曇 ダ 1600m'];
    check(N.every(t => one(t) == null), `馬場に しない（${N.map(t => t + '→' + one(t)).join('・')}）`);
  }
}
console.log('\n' + (fails.length ? `FAILS ${fails.length}` : 'ぜんぶ OK'));
fails.forEach(f => console.log('  ❌ ' + f));
process.exit(fails.length ? 1 : 0);
