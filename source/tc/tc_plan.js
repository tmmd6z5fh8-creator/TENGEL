// 作戦会議（トレーニングセンターの 上の 帯の 横長の ボタン：11/09 13:04 まさちゃん）
//   ・やりたい レースを 予約：レース名・出走頭数・距離（m）・発走時間。画像から 読み取り（いまの 読み取りと 同じ しくみ・ポイントは 使わない）／手入力
//   ・予約した レースごとに 20・15・10・8・5分前の 通知を えらべる（作戦会議の「通知」を オン ＋ iPhone の 通知の 許可）
//   ・ボード：「2026年11月9日」＋ お気に入りレース一覧。その 日が すぎると 消える
//   ・メモ（第4.143版・11/10 17:49 まさちゃん「作戦会議のやりたいレースの項目に、メモが書き込めるようにして！」）：
//     レースの 札ごとに メモの 欄（そのまま 書ける・書いた そばから 保存・300字まで・行は ふえる ぶん だけ 広がる）。予約／直す の 画面にも メモの 欄。
//     その 日が すぎると レースと いっしょに 消える。通知には 出さない（ロック画面に 出る ため）
//   保存：localStorage 'tengel.plan'（{ v, on, races:[{ id, date, time, name, n, dist, venue, r, memo, notify:[分] }] }）→ 通知は tc_launch.js の TCPlanNotify と src.html の syncNotify
//   ・推し馬（第4.165版・まさちゃん 2026/11/13 11:46「作戦会議の中に、推し馬、の欄を作成して、推し馬を25頭まで登録できるようにして！できること ・名前
//     ・親(2頭)、おじいちゃん(4頭)、ひいおじいちゃん(8頭) ・備考欄」・11:59「推し馬は、一頭ごとの欄に、この推し馬を消す、をつけて！」）：
//     レースの ボードの 下に「推し馬」の ボード（25頭まで）。1頭ごとの 札＝名前・父と 母（「血統を見る」で 親・おじいちゃん・ひいおじいちゃんの 表）・備考（そのまま 書ける）・「直す」「この推し馬を消す」。
//     「＋ 推し馬を登録」／「直す」→ 名前・親 2・おじいちゃん 4・ひいおじいちゃん 8・備考の 入力。消す ときは 2回 押す（アプリの 中では confirm() の 窓が 出ない）。
//     日が かわっても 消えない。置き場は tc_launch.js の TCOshi（localStorage 'tengel.oshi'・バックアップにも 入る）
//   ・第4.221版（まさちゃん 2026/11/25 12:07「推し馬からも作戦会議に飛べるようにして！時間がやりたいレースの通知時間が来たら、推し馬のアイコンのところにも、通知が来てることが分かるようにして！」）：
//     行き先の 札（「📋 作戦会議」「🐴 推し馬 ○/25」）を 見出しの すぐ 下に 止めた（.pj：前は 中身の いちばん 上 ＝ 推し馬の 欄へ 進むと 見えなく なって、レースへ もどれなかった）。
//     いま 見て いる 方の 札は 色が かわる（aria-pressed）。通知が オンで 選んだ お知らせの 時刻が 来た レース（発走 まで）は 札に「🔔 まもなく発走」・「📋 作戦会議」にも 🔔。
//     開いた・閉じた 時刻を tengel.planseen に おぼえる（右下の 推し馬の 丸の 🔔 は その あとに 来た お知らせ だけ：tc_launch.js）。かわったら 'tengel:plan' で 知らせる
const TCPlan = (() => {
  const PK = 'tengel.plan', SEEN = 'tengel.planseen', MINS = [20, 15, 10, 8, 5], MEMO_MAX = 300;
  // メモ：改行は のこす・見えない 制御の 字は 消す・300字まで（絵文字の 途中では 切らない）
  const memoClean = v => { let t = String(v == null ? '' : v).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').slice(0, MEMO_MAX); if (/[\uD800-\uDBFF]$/.test(t)) t = t.slice(0, -1); return t; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const jaDate = s => { const [y, m, d] = String(s).split('-').map(Number); return `${y}年${m}月${d}日`; };
  const WD = ['日', '月', '火', '水', '木', '金', '土'];
  const raceHead = r => (r && r.venue ? String(r.venue) : '') + (r && r.r ? r.r + 'R' : '');      // 第4.239版：「京都12R」（開催場と R）
  const wday = s => { const [y, m, d] = String(s).split('-').map(Number); return WD[new Date(y, m - 1, d).getDay()]; };
  let P = null, root = null, edit = null, auth = '', host = null, delAsk = null;      // delAsk＝「消す」を 1回 押した レースの id（もう一度 押すと 消す）
  // 推し馬（第4.165版）：OL＝一覧（TCOshi.load()）・editO＝登録／直す の 入力の 中身・delAskO＝「この推し馬を消す」を 1回 押した 馬の id・openO＝血統の 表を 開いて いる 馬
  const OS = () => (typeof window !== 'undefined' && window.TCOshi) || null;
  const PED_LB = ['父', '母', '父の父', '父の母', '母の父', '母の母', '父の父の父', '父の父の母', '父の母の父', '父の母の母', '母の父の父', '母の父の母', '母の母の父', '母の母の母'];      // TCOshi の ped の ならび（偶数＝父・奇数＝母）
  let OL = [], editO = null, delAskO = null, openO = {};
  const oLoad = () => { const o = OS(); OL = o ? o.load() : []; };
  const oSave = () => { const o = OS(); if (o) OL = o.save(OL); };
  function load() {
    try { P = JSON.parse(localStorage.getItem(PK) || 'null'); } catch (e) { P = null; }
    if (!P || !Array.isArray(P.races)) P = { v: 1, on: false, races: [] };
    const td = today(), n0 = P.races.length;
    P.races = P.races.filter(r => r && r.date && r.date >= td);          // その 日が すぎたら 消える
    if (P.races.length !== n0) save(true);
  }
  function save(quiet) {
    try { localStorage.setItem(PK, JSON.stringify(P)); } catch (e) { /* なし */ }
    if (!quiet) resync();
    ping();
  }
  // 第4.221版：右下の 推し馬の 丸（tc_launch.js）に 知らせる・見た 時刻を おぼえる
  function ping() { try { document.dispatchEvent(new CustomEvent('tengel:plan')); } catch (e) { /* なし */ } }
  function seen() { try { localStorage.setItem(SEEN, String(Date.now())); } catch (e) { /* なし */ } ping(); }
  // 発走の 時刻（ミリ秒・この 端末の 時刻：通知と 同じ）。日付か 時刻が ない ときは 0
  const startAt = r => { if (!r || !/^\d{4}-\d{2}-\d{2}$/.test(r.date || '') || !/^\d{1,2}:\d{2}$/.test(r.time || '')) return 0; const d = r.date.split('-'), hm = r.time.split(':'); return new Date(+d[0], +d[1] - 1, +d[2], +hm[0], +hm[1], 0).getTime(); };
  // まもなく 発走：通知が オン・選んだ お知らせの 時刻（発走の ○分前）が 来た・まだ 発走 前
  const soonR = (r, now) => { const s = startAt(r); return !!(P && P.on && s && now < s && (r.notify || []).some(m => s - (+m) * 60000 <= now)); };
  function resync() { try { if (typeof window.syncNotify === 'function') window.syncNotify(); } catch (e) { /* なし */ } }
  const N = () => window.TengelNative && window.TengelNative.notify ? window.TengelNative : null;
  async function authState() { try { const n = N(); if (!n) return ''; const r = await n.notify('status'); return (r && r.auth) || ''; } catch (e) { return ''; } }
  // 第4.143版（11/10 18:05 まさちゃん「作成会議の一枚目の赤丸画面から飛び出ちゃってる！調整して！」）：予約／直す の 画面の 日付・発走時間の 欄が 右へ はみ出して いた。
  //   2つ ならびの ます（.row2）は 中身の 幅に 引っぱられて 広がる（1fr＝minmax(auto,1fr)）→ minmax(0,1fr)・ますと 欄の min-width:0・欄は max-width:100%。
  //   日付・時間の 欄は iPhone でも 中身の 幅で 広がる ことが ある ので 見た目を そろえる（appearance:none・字は 左よせ）
  const css = `
#tcPlan{--tcpf:"BIZ UDPGothic","Hiragino Sans",sans-serif;position:absolute;inset:0;z-index:60;display:flex;flex-direction:column;background:rgba(30,18,6,.55);padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);font-family:"BIZ UDPGothic","Hiragino Sans",sans-serif;color:#5a3a1c;touch-action:pan-y}
#tcPlan .pp{position:relative;margin:8px auto;width:calc(100% - 16px);max-width:540px;flex:1 1 auto;min-height:0;display:flex;flex-direction:column;background:#fff8ec;border-radius:18px;box-shadow:0 8px 24px rgba(0,0,0,.4);overflow:hidden}
#tcPlan .ph{flex:none;display:flex;align-items:center;gap:8px;padding:8px 10px 8px 12px;background:linear-gradient(#f6e3bf,#efd6a8);border-bottom:2px solid #e2c48e}
#tcPlan .ph img{height:40px;max-width:60%;object-fit:contain}
#tcPlan .ph .sp{flex:1}
#tcPlan .bx{flex:none;height:36px;padding:0 14px;border-radius:18px;border:2px solid #d9b77c;background:#fff8ec;color:#7a4520;font:700 14px/1 var(--tcpf)}
#tcPlan .pb{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 12px 24px}
#tcPlan .board{background:#7a5232;border-radius:14px;padding:10px;box-shadow:inset 0 0 0 3px #5e3d22,inset 0 0 0 6px #9a6a40}
#tcPlan .cork{background:#e9d3a4 repeating-linear-gradient(45deg,rgba(150,110,60,.07) 0 6px,transparent 6px 12px);border-radius:8px;padding:12px 10px 14px;min-height:120px}
#tcPlan .bdt{text-align:center;font-size:22px;font-weight:700;color:#5b3412;letter-spacing:.04em;margin:2px 0 2px}
#tcPlan .bsub{text-align:center;font-size:14px;font-weight:700;color:#8a5a2a;margin:0 0 10px}
#tcPlan .dh{margin:14px 2px 6px;font-size:14px;font-weight:700;color:#5b3412;border-bottom:2px dashed rgba(91,52,18,.35);padding-bottom:3px}
#tcPlan .rc{position:relative;background:#fffdf7;border-radius:6px;padding:10px 10px 9px 12px;margin:0 0 10px;box-shadow:0 3px 0 rgba(90,55,20,.25);border-left:6px solid #e0a020}
#tcPlan .rc::before{content:"";position:absolute;top:-6px;left:50%;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ff9cbc,#c2456f);box-shadow:0 1px 2px rgba(0,0,0,.35)}
#tcPlan .rt{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
#tcPlan .tm{font-size:22px;font-weight:700;color:#c2456f;font-variant-numeric:tabular-nums}
#tcPlan .nm{font-size:16px;font-weight:700;color:#5a3a1c;word-break:break-all}
#tcPlan .mt{font-size:12.5px;color:#8a6a48;margin-top:2px}
#tcPlan .ch{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;align-items:center}
#tcPlan .ch .lb{flex:none;white-space:nowrap;font:700 12px/1.2 var(--tcpf);color:#8a6a48;margin-right:2px}
#tcPlan .nb{min-width:52px;height:30px;border-radius:15px;border:2px solid #d9b77c;background:#fff;color:#8a5a2a;font:700 12.5px/1 var(--tcpf);padding:0 8px}
#tcPlan .nb[aria-pressed="true"]{background:#e0a020;border-color:#c98a10;color:#fff}
#tcPlan .nb:disabled{opacity:.45}
#tcPlan .ra{display:flex;gap:8px;justify-content:flex-end;margin-top:8px}
#tcPlan .sb{height:30px;padding:0 12px;border-radius:15px;border:2px solid #d9b77c;background:#fff8ec;color:#7a4520;font:700 12.5px/1 var(--tcpf)}
#tcPlan .sb.del{border-color:#e7a3b4;color:#b0445f}
#tcPlan .add{display:block;width:100%;height:46px;margin:12px 0 0;border-radius:23px;border:0;background:#c2456f;color:#fff;font:700 16px/1 var(--tcpf);box-shadow:0 3px 0 #8f2f4f}
#tcPlan .empty{text-align:center;color:#8a6a48;font-size:13.5px;padding:18px 6px 8px;line-height:1.6}
#tcPlan .olk .bdt{color:#8a6a48}
#tcPlan .onew{margin:8px 0 4px;padding:8px 10px;border-radius:10px;background:#fff3c4;border:1.5px solid #e2b33c;color:#5b3412;font:700 13.5px/1.5 var(--tcpf);text-align:center}
#tcPlan .nt{display:flex;align-items:center;gap:10px;background:#fffdf7;border:1.5px solid #ead7b2;border-radius:12px;padding:10px 12px;margin:0 0 12px}
#tcPlan .nt .tx{flex:1;font-size:13px;line-height:1.5}
#tcPlan .nt .tx b{display:block;font-size:15px;color:#5b3412}
#tcPlan .sw{flex:none;width:58px;height:32px;border-radius:16px;border:0;background:#cdbb9a;position:relative;padding:0}
#tcPlan .sw::after{content:"";position:absolute;top:3px;left:3px;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.3);transition:left .15s}
#tcPlan .sw[aria-checked="true"]{background:#3f9f5a}#tcPlan .sw[aria-checked="true"]::after{left:29px}
#tcPlan .warn{font-size:12px;color:#b0445f;margin-top:4px}
#tcPlan .sb.del.ask{background:#c2456f;color:#fff;border-color:#c2456f}
#tcPlan .fm{background:#fffdf7;border:1.5px solid #ead7b2;border-radius:12px;padding:12px}
#tcPlan .fm h3{margin:0 0 8px;font-size:16px;color:#5b3412}
#tcPlan .fm label{display:block;font-size:12.5px;color:#8a6a48;margin:10px 0 4px}
#tcPlan .fm input{display:block;width:100%;min-width:0;max-width:100%;box-sizing:border-box;height:42px;margin:0;border-radius:10px;border:1.5px solid #d9b77c;background:#fff;color:#5a3a1c;font:700 16px/1 var(--tcpf);padding:0 10px;-webkit-appearance:none;appearance:none}
#tcPlan .fm .row2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
#tcPlan .fm .row2>div{min-width:0}
#tcPlan .fm input[type=date],#tcPlan .fm input[type=time]{text-align:left;padding:0 8px}
#tcPlan .fm input::-webkit-date-and-time-value{text-align:left;margin:0}
#tcPlan .fm input::-webkit-calendar-picker-indicator{margin:0 0 0 2px;padding:0}
#tcPlan .ocr{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;height:44px;border-radius:12px;border:2px dashed #c98a10;background:#fff4d6;color:#8a5a12;font:700 15px/1 var(--tcpf)}
#tcPlan .ocrh{margin:7px 2px 0;font-size:12.5px;line-height:1.6;color:#8a6a48}
#tcPlan .ocw{display:flex;align-items:center;gap:8px}
#tcPlan .ocw .ocr{flex:1 1 auto;min-width:0;width:auto}
#tcPlan .ocq{flex:none;display:grid;place-items:center;width:40px;height:40px;padding:0;margin:0;border-radius:50%;border:2px solid #fff;background:linear-gradient(180deg,#ffd76a,#e2a23b);color:#3a2405;font:900 21px/1 "Hiragino Sans","Hiragino Kaku Gothic ProN",system-ui,sans-serif;box-shadow:0 2px 7px rgba(90,58,28,.35);-webkit-appearance:none;appearance:none}
#tcPlan .ocq:active{transform:translateY(1px)}
#tcPlan .ocrh b{color:#b8650f}
#tcPlan .om{font-size:12.5px;color:#3f7f3a;margin-top:6px;min-height:1em}
#tcPlan .mm{display:block;width:100%;box-sizing:border-box;margin:8px 0 0;min-height:42px;border-radius:8px;border:1.5px dashed #d9b77c;background:#fff9dc;color:#5a3a1c;font:400 16px/1.45 var(--tcpf);padding:8px 10px;resize:none;overflow:hidden;-webkit-appearance:none;appearance:none}
#tcPlan .mm::placeholder,#tcPlan .fm textarea::placeholder{color:#b39a72}
#tcPlan input,#tcPlan textarea{-webkit-user-select:text;user-select:text}
#tcPlan .mm:focus{outline:0;border-style:solid;border-color:#e0a020;background:#fffdf2}
#tcPlan .fm textarea{display:block;width:100%;box-sizing:border-box;min-height:66px;border-radius:10px;border:1.5px solid #d9b77c;background:#fff;color:#5a3a1c;font:400 16px/1.45 var(--tcpf);padding:8px 10px;resize:none;overflow:hidden;-webkit-appearance:none;appearance:none}
#tcPlan .fa{display:flex;gap:10px;margin-top:14px}
#tcPlan .pj{flex:none;display:flex;gap:8px;padding:8px 12px;background:#fff8ec;border-bottom:1.5px solid #ead7b2}
#tcPlan .pj[hidden]{display:none}
#tcPlan .pj button{flex:1 1 0;min-width:0;height:34px;border-radius:17px;border:2px solid #d9b77c;background:#fff8ec;color:#7a4520;font:700 13px/1 var(--tcpf);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;-webkit-tap-highlight-color:transparent}
#tcPlan .pj button[aria-pressed="true"]{background:#7a4520;border-color:#7a4520;color:#fff8ec}
#tcPlan .sn{flex:none;align-self:center;font-size:12px;font-weight:700;line-height:1.2;color:#fff;background:#c2456f;border-radius:10px;padding:3px 8px;white-space:nowrap}
#tcPlan .sn[hidden]{display:none}
#tcPlan .oboard{margin-top:14px}
#tcPlan .oc{position:relative;background:#fffdf7;border-radius:6px;padding:9px 10px 9px 12px;margin:0 0 10px;box-shadow:0 3px 0 rgba(90,55,20,.25);border-left:6px solid #5aa7c4}
#tcPlan .oc::before{content:"";position:absolute;top:-6px;left:50%;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#9fd8f0,#3f8fb0);box-shadow:0 1px 2px rgba(0,0,0,.35)}
#tcPlan .oh{display:flex;align-items:center;gap:8px;width:100%;border:0;background:none;padding:0;margin:0;text-align:left;color:inherit;font:inherit;-webkit-tap-highlight-color:transparent}
#tcPlan .onm{flex:1 1 auto;min-width:0;font-size:17px;font-weight:700;color:#5a3a1c;word-break:break-all}
#tcPlan .otg{flex:none;font-size:12px;font-weight:700;color:#8a5a2a;border:2px solid #d9b77c;border-radius:14px;padding:5px 9px;background:#fff8ec;white-space:nowrap}
#tcPlan .osum{font-size:12.5px;color:#8a6a48;margin-top:3px;word-break:break-all}
#tcPlan .pedh{display:grid;grid-template-columns:30fr 33fr 37fr;gap:3px;margin:8px 0 3px;font-size:10.5px;font-weight:700;color:#8a6a48;text-align:center}
#tcPlan .ped{display:grid;grid-template-columns:30fr 33fr 37fr;grid-auto-rows:minmax(31px,auto);gap:3px}
#tcPlan .pc{display:flex;flex-direction:column;justify-content:center;min-width:0;border-radius:6px;padding:3px 4px;border:1px solid #cfe0ee;background:#eef5fb}
#tcPlan .pc.f{border-color:#f0cfd8;background:#fdeff3}
#tcPlan .pc small{font-size:9.5px;line-height:1.2;color:#8a7a68}
#tcPlan .pc b{font-size:11.5px;line-height:1.25;letter-spacing:-.02em;color:#5a3a1c;word-break:break-all}
#tcPlan .pc.e b{color:#c9b89c;font-weight:400}
#tcPlan .add.oadd{background:#3f8fb0;box-shadow:0 3px 0 #2c6a85}
#tcPlan .add:disabled{background:#cdbb9a;box-shadow:none}
#tcPlan .fm h4{margin:16px 0 0;font-size:13.5px;color:#5b3412;border-bottom:2px dashed rgba(91,52,18,.3);padding-bottom:2px}
#tcPlan .fa button{flex:1;height:44px;border-radius:22px;font:700 15px/1 var(--tcpf)}
#tcPlan .fa .ok{border:0;background:#c2456f;color:#fff;box-shadow:0 3px 0 #8f2f4f}
#tcPlan .fa .ng{border:2px solid #d9b77c;background:#fff8ec;color:#7a4520}
#tcPlan .okt{display:inline-flex;align-items:center;gap:4px;margin-right:auto;align-self:center;padding:4px 10px 4px 7px;border-radius:13px;background:#e3f4e8;color:#17703f;font:700 12.5px/1.2 var(--tcpf);white-space:nowrap}
#tcPlan .okt svg{flex:none;width:15px;height:15px}
#tcPlan .nw .okt{background:#1fa463;color:#fff}
#tcPlan .nw{animation:tcpNew 1.6s ease-out 2 both}
@keyframes tcpNew{0%{box-shadow:0 3px 0 rgba(90,55,20,.25),0 0 0 0 rgba(31,164,99,0)}25%{box-shadow:0 3px 0 rgba(90,55,20,.25),0 0 0 5px rgba(31,164,99,.75),0 0 22px 4px rgba(31,164,99,.45)}100%{box-shadow:0 3px 0 rgba(90,55,20,.25),0 0 0 0 rgba(31,164,99,0)}}
@media (prefers-reduced-motion:reduce){#tcPlan .nw{animation:none;box-shadow:0 0 0 4px #1fa463}}
`;
  function build(el) {
    if (!document.getElementById('tcPlanCss')) { const s = document.createElement('style'); s.id = 'tcPlanCss'; s.textContent = css; document.head.appendChild(s); }
    root = document.createElement('div'); root.id = 'tcPlan'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', '作戦会議');
    root.innerHTML = `<div class="pp"><div class="ph"><img src="tc_icon_plan.webp" alt="作戦会議"><span class="sp"></span><button type="button" class="bx" data-p="close">閉じる</button></div><div class="pj" role="group" aria-label="行き先" hidden></div><div class="pb"></div></div><input type="file" accept="image/*" multiple hidden data-p="file">`;
    el.appendChild(root);
    root.querySelector('.pb').addEventListener('scroll', pjSync, { passive: true });      // 第4.221版：見て いる 方の 札の 色
    root.addEventListener('click', onClick);
    root.addEventListener('input', onInput);
    root.querySelector('[data-p=file]').addEventListener('change', onFile);
  }
  // ---------- 第4.320版：予約できた ことが 分かる しるし ----------
  //   まさちゃん 2026/12/27 09:08「レースの買い目の予約や作戦会議のやりたいレースの予約など、完了した後が分かりにくいから、予約出来たなら予約ができたことが分かるようにして！」（前は 保存すると 何も 出さずに 一覧に もどった）
  //   ・やりたい レースを 予約 →「予約できたよ！」の 窓（rsv_ok.js の TengelRsv・買い目の 予約と 同じ）→ 閉じると 予約の 札が 一覧の その レースへ 飛んで、札が 緑に 光る
  //   ・レースの 札の 左下に いつも「✓ 予約済み」。予約した／直した すぐ 後（6秒）は「✓ 予約できたよ」「✓ 直したよ」（緑の 札）
  //   ・推し馬の 登録・直す も 札が 光って「✓ 登録したよ」「✓ 直したよ」（窓は 出さない）
  const OKI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  const NEW_MS = 6000;
  let fresh = null, freshT = 0;      // fresh＝{ id, t：札の 言葉, wait：窓が 出て いる 間は まだ 光らせない }
  const isNw = id => !!(fresh && fresh.id === id && !fresh.wait);
  const okTag = (id, base) => { const t = isNw(id) ? fresh.t : base; return t ? `<span class="okt">${OKI}${esc(t)}</span>` : ''; };
  const cardOf = id => (root && [...root.querySelectorAll('.rc[data-rid],.oc[data-oid]')].find(e => (e.dataset.rid || e.dataset.oid) === id)) || null;
  function freshOff() { clearTimeout(freshT); freshT = 0; fresh = null; }
  // 光らせる（描き直さない：書いて いる メモは そのまま）→ 6秒で ふつうの しるしに もどす
  function freshGo() {
    if (!fresh) return; fresh.wait = false; const f = fresh, el = cardOf(f.id); clearTimeout(freshT);
    if (el) { el.classList.remove('nw'); void el.offsetWidth; el.classList.add('nw'); freshTag(el, f.t); }
    freshT = setTimeout(() => { if (fresh !== f) return; const e2 = cardOf(f.id); freshOff(); if (e2) { e2.classList.remove('nw'); freshTag(e2, e2.classList.contains('rc') ? '予約済み' : ''); } }, NEW_MS);
  }
  function freshTag(el, t) { const ra = el.querySelector('.ra'); if (!ra) return; const o = ra.querySelector('.okt'); if (o) o.remove(); if (t) ra.insertAdjacentHTML('afterbegin', `<span class="okt">${OKI}${esc(t)}</span>`); }
  function intoView(id) { const pb = root && root.querySelector('.pb'), el = cardOf(id); if (!pb || !el) return; const y = yIn(pb, el), h = el.offsetHeight; if (y < pb.scrollTop + 8 || y + h > pb.scrollTop + pb.clientHeight - 8) pb.scrollTop = Math.max(0, y - Math.max(8, (pb.clientHeight - h) / 2)); }
  // お知らせの 行（窓の 中）
  function bellOf(r) {
    if (!r.time) return ['🔕', '発走時間を入れると、発走の前にお知らせできるよ（「直す」から入れられるよ）'];
    if (startAt(r) <= Date.now()) return ['🔕', '発走時間を過ぎているから、お知らせは出ないよ'];
    if (!P.on) return ['🔕', '通知はオフだよ。アプリを開いたときに画面の上でお知らせするね（一覧の上の「通知」をオンにすると、閉じていても届くよ）'];
    if (auth === 'denied') return ['🔕', 'iPhoneの設定で通知がオフになっているよ。アプリを開いたときに画面の上でお知らせするね'];
    if (!(r.notify || []).length) return ['🔔', 'お知らせの時間は、一覧の「20分前」などを押して選んでね'];
    return ['🔔', `発走の${r.notify.join('・')}分前にお知らせするよ`];
  }
  function doneShow(r, unlocked) {
    const W = window.TengelRsv; if (!W) { freshGo(); return; }
    const hd = raceHead(r), dup = !!hd && String(r.name || '').replace(/\s/g, '').startsWith(hd), d = r.date.split('-');
    if (fresh) fresh.wait = true;
    W.show({ key: r.id, date: `${+d[1]}/${+d[2]}（${wday(r.date)}）${r.time ? ` ${r.time}発走` : ''}`, head: dup ? r.name : hd || r.name || 'レース', name: dup || !hd ? '' : r.name,
      rows: [r.n || r.dist ? [[r.n ? r.n + '頭' : '', r.dist ? r.dist + 'm' : ''].filter(Boolean).join('・'), ''] : null], bell: bellOf(r), unlock: unlocked ? '🔓 推し馬も使えるようになったよ！' : '',
      foot: 'この一覧と、上の「やりたいレースを予約！」からいつでも見られるよ', to: () => cardOf(r.id), land: freshGo });
  }
  function chipRow(r) {
    return `<div class="ch"><span class="lb">通知</span>` + MINS.map(m => `<button type="button" class="nb" data-p="nt" data-id="${esc(r.id)}" data-m="${m}" aria-pressed="${(r.notify || []).includes(m)}"${P.on ? '' : ' disabled'}>${m}分前</button>`).join('') + '</div>';
  }
  // メモの 欄（札の 中）：そのまま 書ける。<textarea> は 先頭の 改行を 1つ 捨てる ので、先に 1つ 入れて おく
  const memoBox = r => `<textarea class="mm" data-p="memo" data-id="${esc(r.id)}" rows="1" maxlength="${MEMO_MAX}" placeholder="📝 メモを書く（作戦など）" aria-label="メモ" autocomplete="off" autocapitalize="off" spellcheck="false">\n${esc(r.memo || '')}</textarea>`;
  // 欄の 高さを 中身に 合わせる（行が ふえた ぶん だけ 広がる・中で スクロール しない）
  function fit(t) { if (!t) return; t.style.height = 'auto'; t.style.height = (t.scrollHeight + 3) + 'px'; }
  function fitAll() { if (root) root.querySelectorAll('textarea').forEach(fit); }
  // メモを 書いた そばから 保存（通知には かかわらない ので 通知は 入れ直さない）。予約／直す の 画面の メモは「保存」で 入る
  function onInput(e) {
    const t = e.target; if (!t || t.tagName !== 'TEXTAREA') return;
    fit(t);
    if (t.dataset.p === 'omemo') {      // 推し馬の 備考（札の 中で そのまま 書く）
      const o = OL.find(x => x.id === t.dataset.id), os = OS(); if (!o || !os) return;
      const v = os.str(t.value, os.MEMO_MAX, true); if ((o.memo || '') === v) return;
      o.memo = v; oSave(); return;
    }
    if (t.dataset.p !== 'memo' || !P) return;
    const r = P.races.find(x => x.id === t.dataset.id); if (!r) return;
    const v = memoClean(t.value); if ((r.memo || '') === v) return;
    r.memo = v; save(true);
  }
  function paint() {
    if (!root) return; const b = root.querySelector('.pb');
    if (edit) { pjPaint(false); b.innerHTML = formHtml(); fitAll(); return; }
    if (editO) { pjPaint(false); b.innerHTML = oFormHtml(); fitAll(); return; }
    const td = today(), list = P.races.slice().sort((a, c) => (a.date + a.time).localeCompare(c.date + c.time));
    const off = auth === 'denied';
    let h = '';      // 第4.221版：行き先の 札は 見出しの すぐ 下（.pj：pjPaint）
    h += `<div class="nt"><div class="tx"><b>通知 ${P.on ? 'オン' : 'オフ'}</b>オンにすると、レースごとに選んだ時間（20・15・10・8・5分前）にお知らせするよ。オフのときは、アプリを開いたときに画面の上でお知らせするよ${off && P.on ? '<div class="warn">iPhoneの通知がオフになってるよ。iPhoneの「設定」→「通知」→「テンゲル」で通知を許可してね</div>' : ''}</div>`
      + `<button type="button" class="sw" role="switch" aria-checked="${!!P.on}" aria-label="通知" data-p="on"></button></div>`;
    h += `<div class="board"><div class="cork"><div class="bdt">${jaDate(td)}（${wday(td)}）</div><div class="bsub">お気に入りレース一覧</div>`;
    if (!list.length) h += '<div class="empty">まだ予約したレースはないよ<br>下の「＋ レースを予約」から入れてね</div>';
    let cur = '';
    list.forEach(r => {
      if (r.date !== cur) { cur = r.date; if (r.date !== td) h += `<div class="dh">${jaDate(r.date)}（${wday(r.date)}）</div>`; }
      // 第4.239版：名前が ない ときは「京都12R」。名前に 開催場と R が 入って いる ときは 下の 行に もう 書かない
      const hd = raceHead(r), ttl = r.name || hd || 'レース', dup = !!hd && String(ttl).replace(/\s/g, '').startsWith(hd);
      const meta = [!dup && r.venue ? esc(r.venue) : '', !dup && r.r ? esc(r.r) + 'R' : '', r.n ? esc(r.n) + '頭' : '', r.dist ? esc(r.dist) + 'm' : ''].filter(Boolean).join('・');
      h += `<div class="rc${isNw(r.id) ? ' nw' : ''}" data-rid="${esc(r.id)}"><div class="rt"><span class="tm">${esc(r.time || '--:--')}</span><span class="nm">${esc(ttl)}</span><span class="sn" data-sn="${esc(r.id)}" hidden>🔔 まもなく発走</span></div>${meta ? `<div class="mt">${meta}</div>` : ''}${memoBox(r)}${chipRow(r)}`
        + `<div class="ra">${okTag(r.id, '予約済み')}<button type="button" class="sb" data-p="edit" data-id="${esc(r.id)}">直す</button><button type="button" class="sb del${delAsk === r.id ? ' ask' : ''}" data-p="del" data-id="${esc(r.id)}">${delAsk === r.id ? '本当に消す？' : '消す'}</button></div></div>`;
    });
    h += `<button type="button" class="add" data-p="add">＋ レースを予約</button></div></div>`;
    h += oBoardHtml();
    const y0 = b.scrollTop;
    b.innerHTML = h; fitAll(); oPad();
    if (oshiMode && b.scrollTop !== y0) b.scrollTop = y0;      // 描き直しで 中身が いちど 短く なって 上へ もどされた とき → もとの 所へ
    pjPaint(true); soonPaint();
  }
  // ---------- 第4.221版：行き先の 札（見出しの すぐ 下に 止める）・まもなく 発走 ----------
  //   on＝出す（入力の 画面では かくす）。推し馬の 置き場（TCOshi）が ない ときは 出さない
  function pjPaint(on) {
    const pj = root && root.querySelector('.pj'); if (!pj) return;
    const os = OS(), show = !!(on && os);
    if (pj.hidden !== !show) pj.hidden = !show;
    if (!show) return;
    pj.innerHTML = `<button type="button" data-p="jr" aria-pressed="false">📋 作戦会議<span class="jb" hidden> 🔔</span></button><button type="button" data-p="jo" aria-pressed="false">${oLocked() ? '🔒 推し馬' : `🐴 推し馬 ${OL.length}/${os.MAX}`}</button>`;      // 第4.252版：鍵の 間
    pjMark();
  }
  // いま 見て いる 方の 札：推し馬の 欄が 中身の 上の 方（見える 高さの 35％・120px まで）に 来て いれば「🐴 推し馬」、ほかは「📋 作戦会議」
  function pjMark() {
    const pj = root && root.querySelector('.pj'); if (!pj || pj.hidden) return;
    const pb = root.querySelector('.pb'), ob = root.querySelector('.oboard');
    const o = !!ob && ob.getBoundingClientRect().top - pb.getBoundingClientRect().top <= Math.min(120, pb.clientHeight * 0.35);
    pj.querySelectorAll('button').forEach(x => { const v = String((x.dataset.p === 'jo') === o); if (x.getAttribute('aria-pressed') !== v) x.setAttribute('aria-pressed', v); });
  }
  let pjRaf = 0;
  function pjSync() { if (!pjRaf) pjRaf = requestAnimationFrame(() => { pjRaf = 0; pjMark(); }); }
  // レースの 札の「🔔 まもなく発走」と「📋 作戦会議」の 🔔（開いて いる 間は 15秒 ごとに 見直す：書いて いる メモは そのまま）
  let snT = 0;
  function soonPaint() {
    if (!root || !P) return; const now = Date.now();
    root.querySelectorAll('.sn[data-sn]').forEach(e => { const on = soonR(P.races.find(x => x.id === e.dataset.sn), now); if (e.hidden !== !on) e.hidden = !on; });
    const jb = root.querySelector('.pj .jb'), any = P.races.some(r => soonR(r, now)); if (jb && jb.hidden !== !any) jb.hidden = !any;
  }
  // ---------- 推し馬の ボード（第4.165版）----------
  const oMemoBox = o => `<textarea class="mm" data-p="omemo" data-id="${esc(o.id)}" rows="1" maxlength="${OS().MEMO_MAX}" placeholder="📝 備考を書く（特徴・狙い目など）" aria-label="備考" autocomplete="off" autocapitalize="off" spellcheck="false">\n${esc(o.memo || '')}</textarea>`;
  // 血統の 表：左から 親（2頭）・おじいちゃん（4頭）・ひいおじいちゃん（8頭）。父は 青・母は 桃の 地。入れて いない ますは「—」
  function pedTable(o) {
    const cell = (i, r0, span, col) => `<div class="pc ${i % 2 ? 'f' : 'm'}${o.ped[i] ? '' : ' e'}" data-i="${i}" style="grid-column:${col};grid-row:${r0} / span ${span}"><small>${PED_LB[i]}</small><b>${o.ped[i] ? esc(o.ped[i]) : '—'}</b></div>`;
    let h = '<div class="pedh"><span>親</span><span>おじいちゃん</span><span>ひいおじいちゃん</span></div><div class="ped">' + cell(0, 1, 4, 1) + cell(1, 5, 4, 1);
    for (let k = 0; k < 4; k++) h += cell(2 + k, 1 + k * 2, 2, 2);
    for (let k = 0; k < 8; k++) h += cell(6 + k, 1 + k, 1, 3);
    return h + '</div>';
  }
  // 第4.252版（まさちゃん 2026/11/30 08:40「①推し馬は、作戦会議でやりたいレースを最初の1回予約すると解放にして！」）：鍵の 間（tc_launch.js の TengelFirst）は 推し馬の 欄も 鍵
  //   （登録・直す は 出さない・解放の しかたを 書く）。やりたい レースを 予約すると その 場で 解放（保存 → 'tengel:plan' → tc_launch.js → 描き直し）
  const oLocked = () => { const F = window.TengelFirst; return !!F && !F.has('oshi'); };
  let oNew = false;      // この 作戦会議で 解放した（推し馬の 欄の 上に「🔓 解放されたよ」：下の 黒い 札は 作戦会議の 下に かくれる ので ここに 出す）
  function oBoardHtml() {
    const os = OS(); if (!os) return '';
    if (oLocked()) return `<div class="board oboard olk"><div class="cork"><div class="bdt">🔒 推し馬</div><div class="bsub">まだ使えないよ</div>`
      + `<div class="empty">上の「＋ レースを予約」でやりたいレースを1回予約すると、推し馬が解放されるよ<br>推し馬は${os.MAX}頭まで登録できるよ（名前・血統・備考）</div></div></div>`;
    let h = `<div class="board oboard"><div class="cork"><div class="bdt">推し馬</div><div class="bsub">${OL.length}頭（${os.MAX}頭まで登録できるよ）</div>`;
    if (oNew) h += '<div class="onew">🔓 推し馬が解放されたよ！好きな馬を登録してね</div>';
    if (!OL.length) h += '<div class="empty">まだ推し馬はいないよ<br>下の「＋ 推し馬を登録」から入れてね</div>';
    OL.forEach(o => {
      const open = !!openO[o.id], sum = [o.ped[0] ? '父：' + esc(o.ped[0]) : '', o.ped[1] ? '母：' + esc(o.ped[1]) : ''].filter(Boolean).join('　');
      h += `<div class="oc${isNw(o.id) ? ' nw' : ''}" data-oid="${esc(o.id)}"><button type="button" class="oh" data-p="otog" data-id="${esc(o.id)}" aria-expanded="${open}"><span class="onm">🐴 ${esc(o.name)}</span><span class="otg">${open ? '閉じる ▲' : '血統を見る ▼'}</span></button>`
        + (open ? pedTable(o) : (sum ? `<div class="osum">${sum}</div>` : '')) + oMemoBox(o)
        + `<div class="ra">${okTag(o.id, '')}<button type="button" class="sb" data-p="oedit" data-id="${esc(o.id)}">直す</button><button type="button" class="sb del${delAskO === o.id ? ' ask' : ''}" data-p="odel" data-id="${esc(o.id)}">${delAskO === o.id ? '本当に消す？' : 'この推し馬を消す'}</button></div></div>`;
    });
    const full = OL.length >= os.MAX;
    return h + `<button type="button" class="add oadd" data-p="oadd"${full ? ' disabled' : ''}>${full ? `推し馬は${os.MAX}頭まで（いっぱいだよ）` : '＋ 推し馬を登録'}</button></div></div>`;
  }
  function oFormHtml() {
    const o = editO, os = OS();
    const inp = i => `<div><label>${PED_LB[i]}</label><input data-o="p${i}" type="text" maxlength="${os.NAME_MAX}" value="${esc(o.ped[i] || '')}" autocomplete="off" autocapitalize="off" spellcheck="false"></div>`;
    return `<div class="fm ofm"><h3>${o._new ? '推し馬を登録' : '推し馬を直す'}</h3><div class="om" aria-live="polite">${esc(o._msg || '')}</div>`
      + `<label>名前</label><input data-o="name" type="text" maxlength="${os.NAME_MAX}" value="${esc(o.name || '')}" placeholder="推し馬の名前" autocomplete="off" autocapitalize="off" spellcheck="false">`
      + `<h4>親（2頭）</h4><div class="row2">${inp(0)}${inp(1)}</div>`
      + `<h4>おじいちゃん（4頭）</h4><div class="row2">${inp(2)}${inp(3)}</div><div class="row2">${inp(4)}${inp(5)}</div>`
      + `<h4>ひいおじいちゃん（8頭）</h4>` + [6, 8, 10, 12].map(i => `<div class="row2">${inp(i)}${inp(i + 1)}</div>`).join('')
      + `<label>備考</label><textarea data-o="memo" rows="2" maxlength="${os.MEMO_MAX}" placeholder="例）得意な距離・気になるところ" aria-label="備考" autocomplete="off" autocapitalize="off" spellcheck="false">\n${esc(o.memo || '')}</textarea>`
      + `<div class="fa"><button type="button" class="ng" data-p="ocancel">やめる</button><button type="button" class="ok" data-p="osave">保存</button></div></div>`;
  }
  function oReadForm() {
    if (!root || !editO) return; const os = OS(), q = k => root.querySelector(`[data-o="${k}"]`);
    editO.name = os.str(q('name') ? q('name').value : '', os.NAME_MAX);
    for (let i = 0; i < os.PED; i++) { const el = q('p' + i); editO.ped[i] = os.str(el ? el.value : '', os.NAME_MAX); }
    const m = q('memo'); if (m) editO.memo = os.str(m.value, os.MEMO_MAX, true);
  }
  // 推し馬の 欄へ 進んだ あと（右下の 推し馬の ボタン・上の「🐴 推し馬」）は、欄が 画面の 上まで 上がる ように 下に 余白を 足す（oshiMode）。
  //   レースと 推し馬が 少ない ときは 中身が 1画面に おさまって スクロール できない ＝「推し馬の 欄に 飛ぶ」が 見えない から。
  //   余白は 描く たびに はかり直す（欄から 下の 中身が 1画面ぶん ある ときは 0）。「📋 お気に入りレース」・とじる・ふつうに 開いた ときは 余白なし
  let oshiMode = false;
  function oPad() {
    if (!root) return; const pb = root.querySelector('.pb'), ob = root.querySelector('.oboard'); let sp = pb.querySelector('.osp');
    if (!oshiMode || !ob) { if (sp) sp.remove(); return; }
    if (!sp) { sp = document.createElement('div'); sp.className = 'osp'; sp.setAttribute('aria-hidden', 'true'); pb.appendChild(sp); }
    sp.style.height = '0px';
    const end = yIn(pb, sp) + (parseFloat(getComputedStyle(pb).paddingBottom) || 0);      // 中身の おわり（余白の 札は いちばん 下・高さ 0）。scrollHeight は 中身が 短い とき 箱の 高さに なる ので 使わない
    const need = pb.clientHeight - 8 - (end - yIn(pb, ob));
    sp.style.height = Math.max(0, Math.ceil(need)) + 'px';
  }
  // 中身の 中での 高さ（スクロールの 箱 .pb の 上の はしから・スクロール 0 の とき）。offsetTop は 何を 基準に するかが 親の 作りで かわる ので、画面の 上の 場所から 出す
  const yIn = (pb, el) => el.getBoundingClientRect().top - pb.getBoundingClientRect().top + pb.scrollTop;
  const oJump = id => { const pb = root.querySelector('.pb'), el = id ? root.querySelector(`.oc[data-oid="${id}"]`) : root.querySelector('.oboard'); if (pb && el) pb.scrollTop = Math.max(0, yIn(pb, el) - 8); };
  function formHtml() {
    const r = edit;
    return `<div class="fm"><h3>${r._new ? 'レースを予約' : 'レースを直す'}</h3>`
      // 第4.243版（まさちゃん 2026/11/29 01:11「作戦会議の画像読み込みの横にもビックリマークをつけて、タップするとどんな画像を読み込めばいいか(画像つけて)どんなことができるか画像つきで説明が出てくるようにして！」）：
      //   ボタンの 横の「！」→ 使い方（pt_note.js の TengelHelp.open('plan')：読み込む 画像・作戦会議で できること）。使い方が ない（テストの 古い 形）ときは 出さない
      + `<div class="ocw"><button type="button" class="ocr" data-p="ocr">📷 画像から読み取る（3枚まで）</button>${window.TengelHelp ? '<button type="button" class="ocq" data-p="help" aria-label="画像の読み込みと作戦会議の使い方" title="使い方">!</button>' : ''}</div>`
      // 第4.233版（11/27 22:11「作成会議のレース予約の画像読み取りのところ、いつもみたいにレースの画像を送ってね！みたいな感じでいい感じに説明を下に入れてほしい！」）：ボタンの すぐ 下に 説明
      + `<div class="ocrh"><b>📸 レースの画像を送ってね！</b>出走表やオッズの画面のスクショを1〜3枚選ぶと、開催場・R・レース名・出走頭数・距離・発走時間を読み取るよ（ポイントは使わないよ）</div>`
      + `<div class="om" aria-live="polite">${esc(r._msg || '')}</div>`
      + `<label>レース名</label><input data-f="name" type="text" maxlength="40" value="${esc(r.name || '')}" placeholder="例）〇〇11R 〇〇特別" autocomplete="off">`
      + `<div class="row2"><div><label>日付</label><input data-f="date" type="date" value="${esc(r.date || today())}"></div><div><label>発走時間</label><input data-f="time" type="time" value="${esc(r.time || '')}"></div></div>`
      + `<div class="row2"><div><label>出走頭数</label><input data-f="n" type="number" inputmode="numeric" min="2" max="18" value="${esc(r.n || '')}" placeholder="例）12"></div><div><label>距離（m）</label><input data-f="dist" type="number" inputmode="numeric" min="800" max="4000" step="100" value="${esc(r.dist || '')}" placeholder="例）1600"></div></div>`
      + `<label>メモ</label><textarea data-f="memo" rows="2" maxlength="${MEMO_MAX}" placeholder="例）パドックを見てから決める" aria-label="メモ" autocomplete="off" autocapitalize="off" spellcheck="false">\n${esc(r.memo || '')}</textarea>`
      + `<div class="fa"><button type="button" class="ng" data-p="cancel">やめる</button><button type="button" class="ok" data-p="save">${r._new ? '予約する' : '保存'}</button></div></div>`;
  }
  function readForm() {
    if (!root || !edit) return; const v = k => { const i = root.querySelector(`[data-f="${k}"]`); return i ? i.value.trim() : ''; };
    edit.name = v('name'); edit.date = v('date') || today(); edit.time = v('time'); edit.n = v('n') ? Math.round(+v('n')) : ''; edit.dist = v('dist') ? Math.round(+v('dist')) : '';
    const m = root.querySelector('[data-f="memo"]'); if (m) edit.memo = memoClean(m.value);
  }
  // 第4.233版（まさちゃん 11/27 21:48「作戦会議のレース予約、画像から読み取る3枚まで読み取れるようにして！ 出馬数、レース名が抜けやすいから抜けないように改善して！」）：
  //   画像は 3枚まで いっしょに 読む（項目ごとに どれかの 画像で 読めた もの：ocr_local.js の parse）。レース名は 見出しの 下の 行も 読む（nameRow）。
  //   頭数は「12頭」「出走頭数：12」・単勝の 表の 馬の 数。どれも なければ、写って いた 馬の 名前の 数（1番から とぎれず 4頭 以上の とき だけ・そう 書いて 出す）。
  //   読めなかった 項目は 案内に 出す（手で 入れて もらう）
  async function onFile(e) {
    const fs = Array.from((e.target.files) || []).slice(0, 3); e.target.value = ''; if (!fs.length || !edit) return;
    readForm(); edit._msg = `${fs.length}枚の画像を読み取り中…`; paint();
    try {
      const s = window.claude && window.claude.use ? await window.claude.use('sample') : null;
      if (!s || !s.json) throw new Error('none');
      const d = await s.json('', { images: fs });
      const got = [];
      // 第4.239版（まさちゃん 11/28 15:40「名前は読み取れなくても、場所とRだけは読み取れるようにできる？ 名前が読み取れる場合はそのまま読み取ってほしい！」
      //   「名前が読み取れる場合も、場所とRは入れてね！」）：レース名の 欄は「開催場＋R」と 読めた レース名（そのまま）＝「京都12R」「京都11R テンゲルステークス」。
      //   特別で ない レースは クラスが 名前（「京都12R 3歳以上2勝クラス」：ocr_local.js の className）
      const vn = d.venue ? String(d.venue).trim().slice(0, 8) : '', rn = +d.r >= 1 && +d.r <= 12 ? Math.round(+d.r) : 0, nm = d.rname ? String(d.rname).trim() : '';
      if (vn) got.push('開催場'); if (rn) got.push('R'); if (nm) got.push('レース名');
      if (vn || rn || nm) edit.name = [vn + (rn ? rn + 'R' : ''), nm].filter(Boolean).join(' ').slice(0, 40);
      if (vn) edit.venue = vn; if (rn) edit.r = rn;
      let n = +d.n || 0, nBy = '';
      if (!n && d.names && typeof d.names === 'object') {
        const ks = Object.keys(d.names).map(Number).filter(x => x >= 1 && x <= 18).sort((x, y) => x - y);
        if (ks.length >= 4 && ks[ks.length - 1] === ks.length) { n = ks.length; nBy = '（写っていた馬の数）'; }
      }
      if (n >= 2 && n <= 18) { edit.n = n; got.push('頭数' + nBy); }
      if (d.dist) { edit.dist = +d.dist; got.push('距離'); }
      if (d.start) { edit.time = String(d.start).padStart(5, '0'); got.push('発走時間'); }
      if (d.date && /^\d{4}-\d{2}-\d{2}$/.test(d.date) && d.date >= today()) edit.date = d.date;
      const miss = ['開催場', 'R', 'レース名', '頭数', '距離', '発走時間'].filter(x => !got.some(g => g.startsWith(x)));
      edit._msg = got.length ? `読み取ったよ（${got.join('・')}）。${miss.length ? `読めなかった：${miss.join('・')} → 手で入れてね。` : ''}違う所は直してね` : '読み取れなかったよ。手で入れてね';
    } catch (er) { edit._msg = '読み取れなかったよ。手で入れてね'; }
    paint();
  }
  async function onClick(e) {
    const a = e.target.closest('[data-p]'); if (!a) { if (delAsk || delAskO) { delAsk = null; delAskO = null; paint(); } if (e.target === root) close(); return; }
    const k = a.dataset.p;
    // メモ・備考の 欄を 押した ときは 画面を かき直さない（書いて いる 欄が 消える ため）。「ほんとに 消す？」だけ もとに もどす
    if (k === 'memo' || k === 'omemo') { if (delAsk || delAskO) { delAsk = null; delAskO = null; const d = root.querySelector('.sb.del.ask'); if (d) { d.classList.remove('ask'); d.textContent = d.dataset.p === 'odel' ? 'この推し馬を消す' : '消す'; } } return; }
    if (k !== 'del') delAsk = null;
    if (k !== 'odel') delAskO = null;
    // ---- 推し馬（第4.165版）----
    if (k === 'jr') { oshiMode = false; oPad(); root.querySelector('.pb').scrollTop = 0; pjMark(); return; }
    if (k === 'jo') { oshiMode = true; oPad(); oJump(null); pjMark(); return; }
    if (k === 'otog') { const id = a.dataset.id; if (openO[id]) delete openO[id]; else openO[id] = 1; paint(); return; }
    if (k === 'oadd') { const os = OS(); if (!os || OL.length >= os.MAX) return; editO = { _new: true, id: 'o' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), name: '', ped: Array(os.PED).fill(''), memo: '' }; paint(); root.querySelector('.pb').scrollTop = 0; return; }
    if (k === 'oedit') { const o = OL.find(x => x.id === a.dataset.id); if (!o) return; editO = { id: o.id, name: o.name, ped: o.ped.slice(), memo: o.memo || '', at: o.at || '' }; paint(); root.querySelector('.pb').scrollTop = 0; return; }
    if (k === 'odel') {      // 2回 押して 消す（1回めで「ほんとに 消す？」に かわる・ほかを 押すと もどる）
      const o = OL.find(x => x.id === a.dataset.id); if (!o) return;
      if (delAskO !== o.id) { delAskO = o.id; paint(); return; }
      delAskO = null; OL = OL.filter(x => x.id !== o.id); delete openO[o.id]; oSave(); paint(); return;
    }
    if (k === 'ocancel') { editO = null; paint(); oJump(null); return; }
    if (k === 'osave') {
      oReadForm(); const o = editO, os = OS(); if (!os) return;
      if (!o.name) { o._msg = '名前を入れてね'; paint(); root.querySelector('.pb').scrollTop = 0; return; }
      const i = OL.findIndex(x => x.id === o.id);
      if (i < 0 && OL.length >= os.MAX) { o._msg = `推し馬は${os.MAX}頭までだよ`; paint(); root.querySelector('.pb').scrollTop = 0; return; }
      const out = { id: o.id, name: o.name, ped: o.ped.slice(0, os.PED), memo: o.memo || '', at: o.at || new Date().toISOString() };
      if (i >= 0) OL[i] = out; else OL.push(out);
      freshOff(); fresh = { id: out.id, t: i >= 0 ? '直したよ' : '登録したよ' };      // 第4.320版
      oSave(); editO = null; paint(); oJump(out.id); freshGo(); return;
    }
    if (k === 'close') { close(); return; }
    if (k === 'on') {
      if (!P.on) {
        const n = N(); let ok = true;
        if (n) { try { const r = await n.notify('permission'); auth = (r && r.auth) || auth; ok = !!(r && (r.granted || r.auth === 'authorized' || r.auth === 'provisional')); } catch (er) { ok = false; } }
        P.on = true; save(); if (!ok) auth = 'denied';
      } else { P.on = false; save(); }
      paint(); return;
    }
    if (k === 'nt') {
      const r = P.races.find(x => x.id === a.dataset.id); if (!r) return; const m = +a.dataset.m;
      r.notify = (r.notify || []).includes(m) ? r.notify.filter(x => x !== m) : (r.notify || []).concat(m).sort((x, y) => y - x);
      save(); paint(); return;
    }
    if (k === 'add') { addNew(); return; }
    if (k === 'edit') { const r = P.races.find(x => x.id === a.dataset.id); if (!r) return; edit = Object.assign({}, r); paint(); root.querySelector('.pb').scrollTop = 0; return; }
    if (k === 'del') {
      const r = P.races.find(x => x.id === a.dataset.id); if (!r) return;
      // 第4.140版（バグ直し）：アプリの 中では confirm() の 窓が 出ない（いつも「いいえ」に なる）ので、「消す」を 押しても 消せなかった
      //   → 窓は 使わない。同じ ボタンを もう一度 押すと 消す（1回めで「ほんとに 消す？」に かわる・ほかを 押すと もどる）
      if (delAsk !== r.id) { delAsk = r.id; paint(); return; }
      delAsk = null; P.races = P.races.filter(x => x.id !== r.id); save(); paint(); return;
    }
    if (k === 'cancel') { edit = null; paint(); return; }
    if (k === 'ocr') { readForm(); root.querySelector('[data-p=file]').click(); return; }
    if (k === 'help') { readForm(); if (window.TengelHelp) window.TengelHelp.open('plan', a); return; }      // 第4.243版：「！」→ 使い方（入力中の 中身は 残す）
    if (k === 'save') {
      readForm(); const r = edit;
      if (!r.name && !r.time) { r._msg = 'レース名か発走時間を入れてね'; paint(); return; }
      if (r.date < today()) { r._msg = '今日より前の日は入れられないよ'; paint(); return; }
      const out = { id: r.id, date: r.date, time: r.time, name: r.name, n: r.n || '', dist: r.dist || '', venue: r.venue || '', r: r.r || '', memo: memoClean(r.memo || '').trim(), notify: r.notify || [] };
      const i = P.races.findIndex(x => x.id === r.id); if (i >= 0) P.races[i] = out; else P.races.push(out);
      const lk0 = oLocked();
      freshOff(); fresh = { id: out.id, t: i >= 0 ? '直したよ' : '予約できたよ', wait: i < 0 };      // 第4.320版
      edit = null; save(); const un = lk0 && !oLocked(); if (un) oNew = true; paint();      // 第4.252版：はじめての 予約で 推し馬が 解放（save → 'tengel:plan' → tc_launch.js）
      intoView(out.id); if (i >= 0) freshGo(); else doneShow(out, un); return;
    }
  }
  function addNew() { edit = { _new: true, id: 'p' + Date.now().toString(36), date: today(), time: '', name: '', n: '', dist: '', memo: '', notify: [] }; paint(); root.querySelector('.pb').scrollTop = 0; }      // やりたい レースを 予約の 入力
  // opt.add（第4.242版：上の「やりたいレースを予約！」の テロップから）：開いたら すぐ「やりたいレースを予約」の 入力
  // opt.oshi：開いたら「推し馬」の 欄まで 進める（右下の 推し馬の ボタンから：第4.165版・まさちゃん 2026/11/13 12:47「推し馬のアイコンをタップしたら、推し馬の欄に飛ぶように設定して！」）
  async function open(el, opt) {
    host = el; load(); oLoad();
    if (!root) build(el); else if (root.parentNode !== el) el.appendChild(root);
    edit = null; editO = null; delAskO = null; root.style.display = 'flex'; paint();
    const pb = root.querySelector('.pb'), oshi = !!(opt && opt.oshi && OS());
    oshiMode = oshi; oPad();
    if (oshi) oJump(null); else pb.scrollTop = 0;      // ふつうに 開いた ときは いつも 上から（前に 推し馬の 欄まで 進めた 所が のこらない）
    if (!oshi && opt && opt.add) addNew();      // 第4.242版
    const y0 = pb.scrollTop;
    seen(); clearInterval(snT); snT = setInterval(soonPaint, 15000);      // 第4.221版：見た（推し馬の 丸の 🔔 を 消す）・まもなく 発走の 見直し
    auth = await authState(); paint();
    if (oshi && Math.abs(pb.scrollTop - y0) < 2) oJump(null);      // 通知の ゆるしを しらべる 間に 自分で 動かして いなければ、もう一度 そろえる（描き直しで 高さが かわる ことが ある）
    pjMark();
  }
  function close() {
    try { const f = document.activeElement; if (root && f && root.contains(f) && f.blur) f.blur(); } catch (e) { /* なし */ }      // 書いて いる 欄から ぬける（キーボードを しまう）
    const was = isOpen();
    if (root) root.style.display = 'none'; edit = null; delAsk = null; editO = null; delAskO = null; oshiMode = false; oNew = false;
    clearInterval(snT); snT = 0; freshOff();
    if (was) seen();      // 第4.221版：開いて いた 間に 来た お知らせも 見た ことに する
  }
  function isOpen() { return !!root && root.style.display !== 'none'; }
  return { open, close, isOpen };
})();
window.TCPlan = TCPlan;
