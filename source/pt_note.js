// ポイントの お知らせ（第4.242版・App Store版だけ：build_pwa.py が index.html に 入れる）
//   まさちゃん 2026/11/29 00:09「ポイントが2500ポイント切ったら、ポイントの項目のところにびっくりマークつけてお知らせして！ 開くと、お世話をしてポイント大量ゲットを目指そう！
//   (ルーレットや特化ゾーン、チケット扉の画像をつけて)みたいなお知らせが出るようにして！ あと、TENGERカードバトルの連続勝利でもポイントは貰えるぞ！(カードバトルで勝利して
//   ポイントをもらっている画像)が出るようにして！ 説明書と枠のデザインは同じようなデザインでいいよ！カラーとか模様！」
//   ・上の 帯の ポイントの 札（points_ui.js の #ptsPill）は、使える ポイントが 2,500P（LOW）より 少ない とき「！」が つく → 押すと この お知らせ
//     （ほかの「ポイントを買う」ボタンは 今までどおり ポイントの 窓。お知らせの 下の ボタンからも ポイントの 窓へ）
//   ・見た目は 説明書（manual/manual.css）と 同じ：濃い 青緑の 台紙・金の 罫と 枠・上の 青緑の 光と 金の 細い たての 線の 模様・金の 字・◆の 見出し
//   ・絵（アプリの 中の 絵を 使う：ふえる ファイルは ない）
//     ルーレット＝神様馬の 台紙（rt_kamisama_plate2.webp）に 盤を 描く（tc/tc_fx.js の drawFace と 同じ 描き方・止まった 盤）。数は 神様馬が 来て いる 間の いちばん 上の 当たり
//       （tc/tc_app.js の PRIZES_VISIT：10000P か 20000P）。盤の 置き方は tc_rt_geom.json（読めない ときは 同じ 数の GEO0）
//     チケット扉＝開いた 扉（tk_door_open.webp）＋ 壁紙チケット（tk_ticket.webp：扉の まん中・tc_fx.js の ticketArt と 同じ 高さ）
//     ポイント特化ゾーン＝台・玉・矢印（tc_zn_back・ball・arrow.webp：tc_zn_geom.json の 置き方 ZN）
//     カードバトルの 勝ち＝ボード（cb_board.webp）・VS の 絵（cb_logo.webp）・「あなたの 勝ち！」・連勝の ポイントの 札（cb/cb_app.js の 終わりの 窓と 同じ 字・色）
//     絵が ない（GitHub の Mac の テスト：絵は リポジトリに 入れない）ときは 絵文字と 字だけ
//   ・字は 端末の 字（テーマの しぼった 字は 使わない：この ファイルの 字は kisekae/build_fonts.py の 字に 入れなくて よい）
//   ・いちばん 下に「ポイントを 購入」の 欄（まさちゃん 2026/11/29 00:43「下の方にポイントを購入の欄も作ってほしい！」）：ポイントの 窓と 同じ パック・サブスクの 一覧と
//     買う ボタン（points_ui.js の TengelWallet.shop：値段は App Store の 表示・買う 動きも 同じ）。お知らせを 開いて いる 間は 知らせ（toast）を お知らせの 上に 出す
//   window.TengelPtNote = { open, close, isOpen, LOW }
//
// 使い方（第4.243版：同じ 見た目の 窓で 使い方を 出す）
//   まさちゃん 2026/11/29 01:11「判定の画像読み込みの横にもビックリマークつけて、タップすると、どんな画像を読み込めばいいか(画像をつけて)、買い目予約の仕方(画像をつけて)、
//     結果入力、結果記録の説明が出てくるようにして！ あと、作戦会議の画像読み込みの横にもビックリマークをつけて、タップするとどんな画像を読み込めばいいか(画像つけて)
//     どんなことができるか画像つきで説明が出てくるようにして！」
//   01:14「あと、トレーニングセンターの玉落とし抽選の横にもビックリマークをつけて、画像をつけて説明が出てくるようにして！確率とかはいらないから、何色が何に当選してるかとか！
//     激馬熱馬の当選した瞬間もちょっと紹介してほしい！ 基本的には画像付きでお願い！」
//   ・「！」＝金の 丸（.hpq）：判定の「オッズ画像から読み取る」の 横（この ファイルが 入れる）・作戦会議の「📷 画像から読み取る」の 横（tc/tc_plan.js）・
//     トレーニングセンターの お世話チャレンジ（玉を 落とす 台）の 入口の 横（tc/tc_care.js）と 台の 上の「遊び方」（tc/tc_drop.js）
//   ・判定・作戦会議の 絵＝help/img/hp_*.webp（help/help_art.py が 架空の 画面と 今の アプリで 作る。build_pwa.py が manual/ に 入れる → アプリの Resources）
//   ・お世話チャレンジの 絵＝アプリの 中の 絵（台 tc_dp_base・馬バレ tc_dp_uma1〜7・保留 tc_dp_hold1〜7・激馬熱馬 tc_gk_end2）を 台の 置き方（tc_dp.json の 数）で 重ねる。
//     絵が ない（GitHub の Mac の テスト）ときは 色の 丸と 字だけ。当たりやすさ（確率）は 書かない
//   ・窓は いちばん 上（z-index 96：トレーニングセンター〈#tcOv 90〉・作戦会議〈#planHost 90〉の 上）。✕・「閉じる」・Esc で 閉じる
//   ・第4.249版：まとめてデータ（表）の 作り方（'bulk'：設定の「📝 まとめてデータを作成」の 横の「!」と 表の 上の「!」〈pwa_ui.js〉）。絵は なし・字 だけ
//   ・第4.251版：単勝5連勝の 使い方（'w5'：単勝5連勝の 見出しの 横の「!」〈src.html の #w5Help〉）。絵は help/img/hp_w5*.webp
//   window.TengelHelp = { open(kind, from), close, isOpen, kind }   kind＝'judge'｜'plan'｜'drop'｜'shoot'（第4.280版）｜'bulk'｜'w5'
(function () {
  'use strict';
  const D = document, $ = (s, r) => (r || D).querySelector(s);
  const LOW = 2500;
  const yen = n => Math.round(+n || 0).toLocaleString('ja-JP');
  const tkOff = () => (window.TengelPoints && window.TengelPoints.TICKET_OFF) || 50;      // 第4.321版（まさちゃん 2026/12/28 14:17）：壁紙チケット 1枚＝壁紙 1つが 50%オフ
  const SANS = '"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Noto Sans CJK JP",system-ui,sans-serif';
  const SERIF = '"Hiragino Mincho ProN","Noto Serif CJK JP",serif';      // 盤の 数（tc_fx.js の SERIF と 同じ）
  const RT = { a: 10000, b: 20000, crop: [0, 0, 1024, 1280] };            // 盤の 数（上・下）と 台紙（1024×1536）の 見せる 所
  const GEO0 = { c: [432.4, 922.9], r: 289, face: [['#f7e0c5', '#eaccab'], ['#e2283a', '#be1622']], edge: '#5a1e10',
    parts: { knob: { x: 822, y: 794, w: 129, h: 129 }, stick: { x: 838, y: 902, w: 75, h: 178 }, ptr: { x: 368, y: 558, w: 137, h: 141 } } };
  const ST = { line: 'rgba(255,248,230,0.55)', star: ['#f8d672', '#d4a03a'] };      // tc_fx.js の RT_STYLE.kamisama
  const ZN = { w: 1066, h: 726, back: [4, 154, 1058, 568], ball: [393, 145, 280, 247], arrow: [423, 4, 221, 116] };      // tc_zn_geom.json の parts
  const pc = (v, n) => (v / n * 100).toFixed(2) + '%';
  const at = (r, W, H) => `left:${pc(r[0], W)};top:${pc(r[1], H)};width:${pc(r[2], W)};height:${pc(r[3], H)}`;
  const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const CSS = '#ptNote{position:fixed;inset:0;z-index:72;display:flex;flex-direction:column;background:#0a1b22;color:#e8f0f1;font-family:' + SANS + ';font-size:15px;line-height:1.7;letter-spacing:.01em;-webkit-text-size-adjust:100%;animation:ptnIn .22s ease-out both}'
    + '@keyframes ptnIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}'
    + '#ptNote *{box-sizing:border-box}'
    + '#ptNote .pnbar{flex:none;display:flex;align-items:center;gap:10px;padding:calc(var(--sat,0px) + 8px) 14px 8px;background:rgba(10,27,34,.94);border-bottom:1px solid rgba(217,180,90,.2)}'
    + '#ptNote .pnbar .pntt{flex:1;min-width:0;font-size:14px;font-weight:700;color:#f4dc96;letter-spacing:.06em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '#ptNote .pnx{flex:none;display:grid;place-items:center;width:38px;height:38px;border-radius:50%;border:1px solid rgba(217,180,90,.42);background:rgba(217,180,90,.08);color:#f4dc96;padding:0;font:inherit;cursor:pointer}'
    + '#ptNote .pnx svg{width:18px;height:18px}'
    + '#ptNote .pnbd{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;position:relative;isolation:isolate}'
    + '#ptNote .pnbd::before{content:"";position:absolute;left:0;right:0;top:0;height:540px;z-index:-1;pointer-events:none;'
    + 'background:radial-gradient(60% 55% at 50% 24%,rgba(92,202,214,.14),transparent 70%),repeating-linear-gradient(90deg,rgba(217,180,90,.045) 0 1px,transparent 1px 36px);'
    + '-webkit-mask-image:linear-gradient(#000 40%,transparent);mask-image:linear-gradient(#000 40%,transparent)}'
    + '#ptNote .pnin{max-width:560px;margin:0 auto;padding:20px 16px calc(var(--sab,0px) + 30px)}'
    + '#ptNote .pney{margin:0;font-size:12.5px;letter-spacing:.16em;color:#d9b45a;font-weight:700}'
    + '#ptNote h2{margin:6px 0 10px;font-weight:900;font-size:clamp(24px,7.2vw,32px);line-height:1.32;letter-spacing:.02em}'
    + '#ptNote h2,#ptNote h3,#ptNote p,#ptNote .pntip,#ptNote figcaption{word-break:keep-all;overflow-wrap:anywhere}'
    + 'html.ptnoteon .toast{z-index:80}'
    + '#ptNote .pngold{background:linear-gradient(180deg,#fbe9b0 0%,#e2bf66 46%,#a47a2c 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}'
    + '#ptNote .pnlead{margin:0;color:#a6bec3;font-size:14.5px}'
    + '#ptNote .pnsec{margin:26px 0 10px;font-size:13px;letter-spacing:.14em;color:#d9b45a;font-weight:700;display:flex;align-items:center;gap:10px}'
    + '#ptNote .pnsec::after{content:"";flex:1;height:1px;background:rgba(217,180,90,.2)}'
    + '#ptNote .pnbox{border:1px solid rgba(217,180,90,.42);border-radius:16px;background:linear-gradient(160deg,#153b47,#10303a);padding:14px 14px 16px;box-shadow:0 14px 34px rgba(0,0,0,.28)}'
    + '#ptNote h3{display:flex;align-items:flex-start;gap:10px;margin:0 0 8px;font-size:17px;line-height:1.5;font-weight:800;color:#f6efd9}'
    + '#ptNote h3::before{content:"";flex:none;width:8px;height:8px;margin-top:.62em;background:#d9b45a;transform:rotate(45deg)}'
    + '#ptNote p{margin:0 0 10px;font-size:14.5px;line-height:1.7}'
    + '#ptNote p b{color:#f4dc96}'
    + '#ptNote .pnmu{color:#a6bec3;font-size:13px}'
    + '#ptNote .pnart{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin:12px 0 0}'
    + '#ptNote .pnt{position:relative;margin:0;display:flex;flex-direction:column;border-radius:12px;border:1px solid rgba(217,180,90,.42);overflow:hidden;background:#0b222a;box-shadow:0 10px 24px rgba(0,0,0,.35)}'
    + '#ptNote .pnt .pnpic{position:relative;display:block;aspect-ratio:4/5;background:radial-gradient(80% 70% at 50% 40%,#1b4a57,#0b222a)}#ptNote .pnt.pnwide{grid-column:1/-1}#ptNote .pnt.pnwide .pnpic{aspect-ratio:2/1}'
    + '#ptNote .pnt canvas{position:absolute;inset:0;width:100%;height:100%;display:block}'
    + '#ptNote .pnt img{position:absolute;display:block;-webkit-user-drag:none;user-select:none;pointer-events:none}'
    + '#ptNote .pnt figcaption{padding:7px 6px 8px;border-top:1px solid rgba(217,180,90,.3);background:linear-gradient(180deg,#12333d,#0c252d);text-align:center;line-height:1.3}'
    + '#ptNote .pnt figcaption b{display:block;font-size:13px;color:#fff;letter-spacing:.02em}'
    + '#ptNote .pnt figcaption span{display:block;margin-top:2px;font-size:12px;font-weight:800;color:#f4dc96;font-variant-numeric:tabular-nums}'
    + '#ptNote .pnt .pnem{position:absolute;inset:0;display:none;place-items:center;font-size:42px}'
    + '#ptNote .pnt.pnnone .pnem{display:grid}#ptNote .pnt.pnnone canvas,#ptNote .pnt.pnnone img{display:none}'
    + '#ptNote .pndoor .pnd{inset:0;width:100%;height:100%;object-fit:cover}'
    + '#ptNote .pndoor .pngl{position:absolute;left:50%;top:46%;width:86%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(255,244,205,.8),rgba(255,214,120,.28) 55%,rgba(255,214,120,0));pointer-events:none}'
    + '#ptNote .pndoor .pntk{left:50%;top:46%;width:60%;height:auto;transform:translate(-50%,-50%) rotate(-7deg);filter:drop-shadow(0 6px 8px rgba(40,20,0,.45))}'
    + '#ptNote .pnt.pnnone .pngl{display:none}'
    + '#ptNote .pnzone .pnzb{position:absolute;left:50%;top:50%;height:86%;aspect-ratio:' + ZN.w + '/' + ZN.h + ';transform:translate(-50%,-50%)}'
    + '#ptNote .pngo{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:48px;margin:14px 0 0;border:0;border-radius:999px;padding:10px 16px;font:800 15.5px/1.3 ' + SANS + ';color:#1d1405;cursor:pointer;'
    + 'background:linear-gradient(180deg,#f8e3a0,#e2bf66 55%,#c39a45);box-shadow:0 6px 16px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.55)}'
    + '#ptNote .pngo:active{transform:translateY(1px);box-shadow:0 3px 8px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.55)}'
    + '#ptNote .pngh{flex:1 1 0;min-width:0;min-height:44px;border:1px solid rgba(217,180,90,.42);border-radius:999px;background:rgba(217,180,90,.08);color:#f4dc96;font:700 14px/1.3 ' + SANS + ';padding:8px 12px;cursor:pointer}'
    + '#ptNote .pngh:active{background:rgba(217,180,90,.16)}'
    + '#ptNote .pngo:focus-visible,#ptNote .pngh:focus-visible,#ptNote .pnx:focus-visible{outline:2px solid #d9b45a;outline-offset:2px}'
    + '#ptNote .pntip{margin:12px 0 0;border-radius:14px;padding:11px 13px;font-size:14px;line-height:1.7;background:rgba(217,180,90,.08);border:1px solid rgba(217,180,90,.3)}'
    + '#ptNote .pntip .pnlab{display:inline-block;margin-right:6px;font-weight:800;font-size:12.5px;letter-spacing:.06em;color:#f4dc96}'
    + '#ptNote .pntip b{color:#f4dc96}'
    + '#ptNote .pncb{position:relative;margin:12px 0 0;aspect-ratio:16/9;border-radius:12px;border:1px solid rgba(217,180,90,.42);overflow:hidden;background:radial-gradient(90% 100% at 28% 50%,#2a5a35,#0b1d10);box-shadow:0 10px 24px rgba(0,0,0,.35)}'
    + '#ptNote .pncb .pnbg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}'
    + '#ptNote .pncb .pnsh{position:absolute;inset:0;background:radial-gradient(95% 95% at 72% 50%,rgba(8,5,2,.6),rgba(8,5,2,.8))}'
    + '#ptNote .pncb .pnci{position:absolute;inset:0;display:flex;align-items:center;gap:3%;padding:4% 4% 4% 3%}'
    + '#ptNote .pncb .pnlg{position:static;flex:none;height:88%;width:auto;aspect-ratio:1;object-fit:contain;filter:drop-shadow(0 6px 12px rgba(0,0,0,.6))}'
    + '#ptNote .pncb .pnrs{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;color:#fff1cf}'
    + '#ptNote .pncb .pnhd{font-weight:900;font-size:clamp(17px,5.4vw,25px);line-height:1.15;letter-spacing:.02em;background:linear-gradient(180deg,#fff3c4 0%,#ffd76a 38%,#e2a83e 62%,#9c6410 100%);'
    + '-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;filter:drop-shadow(0 2px 2px rgba(0,0,0,.6))}'
    + '#ptNote .pncb .pnsc{font-weight:900;font-size:clamp(14px,4.3vw,20px);line-height:1.15;color:#ffe9a8;letter-spacing:.1em;font-variant-numeric:tabular-nums}'
    + '#ptNote .pncb .pnst{font-size:12px;font-weight:800;line-height:1.3;color:#ffe07a}'
    + '#ptNote .pncb .pnptn{display:inline-flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:0 4px;max-width:100%;padding:2px 10px 3px;border-radius:14px;border:1.5px solid #8fd6ff;'
    + 'background:rgba(110,190,255,.18);font-size:11.5px;font-weight:700;line-height:1.45;color:#fff1cf;box-shadow:0 0 14px rgba(143,214,255,.35)}'
    + '#ptNote .pncb .pnptn i{font-style:normal}#ptNote .pncb .pnptn b{color:#ffe07a;font-size:13.5px;font-weight:900}'
    + '#ptNote .pncb.pnnolg .pnlg{display:none}'
    + '#ptNote .pnfoot{margin:28px 0 0;padding-top:16px;border-top:1px solid rgba(217,180,90,.2);display:grid;gap:12px}'
    + '#ptNote .pnfoot .pnrow{display:flex;gap:8px}'
    + '#ptNote .pnshop h4{margin:16px 0 0;font-size:14px;letter-spacing:.06em;color:#d9b45a}#ptNote .pnshop h4:first-of-type{margin-top:4px}'
    + '#ptNote .pnshop .ptlist{display:grid;gap:8px;margin-top:8px}'
    + '#ptNote .pnshop .ptitem{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;border:1px solid rgba(217,180,90,.3);border-radius:12px;padding:10px 12px;background:rgba(6,18,23,.45)}'
    + '#ptNote .pnshop .ptitem.on{border-color:rgba(127,216,170,.6);background:rgba(127,216,170,.08)}'
    + '#ptNote .pnshop .pn{font-weight:800;font-size:14.5px;line-height:1.45;color:#f6efd9}#ptNote .pnshop .pd{font-size:12px;line-height:1.5;color:#a6bec3}'
    + '#ptNote .pnshop .row{display:flex;align-items:center;gap:8px}#ptNote .pnshop .pp{font-weight:800;font-variant-numeric:tabular-nums;color:#f4dc96;white-space:nowrap}'
    + '#ptNote .pnshop .btn{display:inline-flex;align-items:center;justify-content:center;min-height:38px;border:0;border-radius:999px;padding:8px 16px;font:800 14px/1.2 ' + SANS + ';color:#1d1405;white-space:nowrap;cursor:pointer;'
    + 'background:linear-gradient(180deg,#f8e3a0,#e2bf66 55%,#c39a45);box-shadow:0 4px 10px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.55)}'
    + '#ptNote .pnshop .btn:disabled{opacity:.45;cursor:default}#ptNote .pnshop .btn:focus-visible{outline:2px solid #d9b45a;outline-offset:2px}'
    + '#ptNote .pnshop .chip{font-size:11.5px;font-weight:700;padding:1px 8px;border-radius:999px;border:1px solid rgba(127,216,170,.6);color:#7fd8aa;white-space:nowrap}'
    + '#ptNote .pnshop .ptnote{margin:8px 0 0;font-size:12px;line-height:1.6;color:#a6bec3}'
    + '#ptNote .pnshop .ptlegal a,#ptNote .pnshop .ptlegal .ptlink{color:#f4dc96}'      // 第4.257版：利用規約・プライバシーポリシー（暗い 地でも 読める 色）
    + '#ptNote .pnshop .pngh{display:block;width:100%;margin-top:14px;flex:none}'
    + '@media (min-width:600px){#ptNote .pnart{grid-template-columns:repeat(3,minmax(0,1fr))}#ptNote .pnt.pnwide{grid-column:auto}#ptNote .pnt.pnwide .pnpic{aspect-ratio:4/5}#ptNote .pnzone .pnzb{height:auto;width:96%}}'
    + '@media (prefers-reduced-motion:reduce){#ptNote{animation:none}}';

  const img = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  let geoP = null;
  const geo = () => geoP || (geoP = fetch('tc_rt_geom.json', { cache: 'force-cache' }).then(r => (r.ok ? r.json() : null)).then(g => (g && g.kamisama && g.kamisama.c && g.kamisama.face ? g.kamisama : GEO0)).catch(() => GEO0));
  // 盤（tc_fx.js の drawFace と 同じ：止まった 盤。上が a・下が b）
  function face(g, Gm, k) {
    const [cx, cy] = Gm.c, R = Gm.r, TAU = Math.PI * 2, N = 18, edge = Gm.edge || GEO0.edge;
    const line = (x0, y0, x1, y1, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
    const poly = (p, c) => { g.fillStyle = c; g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill(); };
    const lab = (t, x, y, s, fill, ew) => { g.font = `900 ${s}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = ew; g.strokeStyle = edge; g.strokeText(t, x, y); g.fillStyle = fill; g.fillText(t, x, y); };
    g.save(); g.translate(cx, cy);
    g.save(); g.beginPath(); g.arc(0, 0, R + 2, 0, TAU); g.clip();
    for (let i = 0; i < 2; i++) {
      const a0 = -Math.PI + i * Math.PI, cols = Gm.face[i];
      for (let j = 0; j < N; j++) { const s0 = a0 + j * Math.PI / N, s1 = s0 + Math.PI / N; g.fillStyle = cols[j % 2]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R + 4, s0 - 0.002, s1 + 0.002); g.closePath(); g.fill(); }
      for (let j = 1; j < N; j++) { const s = a0 + j * Math.PI / N; line(0, 0, Math.cos(s) * (R + 4), Math.sin(s) * (R + 4), j % 2 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.07)', 1.4); }
    }
    line(-R - 4, 0, R + 4, 0, ST.line, 5); line(-R - 4, 2.5, R + 4, 2.5, 'rgba(0,0,0,0.12)', 2);
    const sh = g.createRadialGradient(0, 0, R * 0.25, 0, 0, R + 2);
    sh.addColorStop(0, 'rgba(255,250,235,0.07)'); sh.addColorStop(0.72, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(40,15,0,0.26)');
    g.fillStyle = sh; g.fillRect(-R - 4, -R - 4, 2 * R + 8, 2 * R + 8);
    g.restore();
    for (let i = 0; i < 2; i++) {
      const phi = -Math.PI / 2 + i * Math.PI, d = R * 0.57, x = Math.cos(phi) * d, y = Math.sin(phi) * d, txt = (i ? RT.b : RT.a) + 'P';
      let fs = R * 0.37; g.font = `900 ${fs}px ${SERIF}`; const tw = g.measureText(txt).width, mw = R * 1.36; if (tw > mw) fs *= mw / tw;
      g.save(); g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowOffsetY = 5 * k; g.shadowBlur = 6 * k; lab(txt, x, y, fs, '#fff4dc', fs * 0.22); g.restore();
      lab(txt, x, y, fs, '#fff6e4', fs * 0.15);
    }
    const Ro = R * 0.27, Ri = R * 0.1;
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 4, al = a - Math.PI / 8, ar = a + Math.PI / 8;
      const T = [Math.cos(a) * Ro, Math.sin(a) * Ro], L = [Math.cos(al) * Ri, Math.sin(al) * Ri], Q = [Math.cos(ar) * Ri, Math.sin(ar) * Ri];
      poly([[0, 0], L, T], ST.star[0]); poly([[0, 0], T, Q], ST.star[1]);
    }
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + Math.PI / 8 + i * Math.PI / 4, al = a - Math.PI / 8, ar = a + Math.PI / 8, r2 = Ro * 0.55;
      poly([[0, 0], [Math.cos(al) * Ri, Math.sin(al) * Ri], [Math.cos(a) * r2, Math.sin(a) * r2]], ST.star[1]); poly([[0, 0], [Math.cos(a) * r2, Math.sin(a) * r2], [Math.cos(ar) * Ri, Math.sin(ar) * Ri]], ST.star[0]);
    }
    g.restore();
  }
  let rtIm = null;
  async function drawRt(cv) {
    if (!rtIm) rtIm = Promise.all(['plate', 'stick', 'knob', 'ptr'].map(p => img(`rt_kamisama_${p}2.webp`))).then(a => Promise.all([geo()]).then(([Gm]) => ({ plate: a[0], stick: a[1], knob: a[2], ptr: a[3], Gm })));
    const I = await rtIm, tile = cv.closest('.pnt');
    if (!I.plate) { if (tile) tile.classList.add('pnnone'); return false; }
    const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return false;
    const dpr = Math.min(3, window.devicePixelRatio || 1), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
    if (cv.width !== W) cv.width = W; if (cv.height !== H) cv.height = H;
    const g = cv.getContext('2d'), [sx, sy, sw, shh] = RT.crop, k = Math.min(W / sw, H / shh), Gm = I.Gm, P = Gm.parts || GEO0.parts;
    g.clearRect(0, 0, W, H);
    g.save(); g.translate((W - sw * k) / 2, (H - shh * k) / 2); g.scale(k, k); g.translate(-sx, -sy);
    g.drawImage(I.plate, 0, 0, 1024, 1536);
    face(g, Gm, k);
    for (const n of ['stick', 'knob', 'ptr']) if (I[n] && P[n]) g.drawImage(I[n], P[n].x, P[n].y, P[n].w, P[n].h);
    g.restore();
    cv.dataset.ok = '1';
    return true;
  }

  // 第4.243版：絵が ない とき（GitHub の Mac の テスト・前の 版の 素材）の 形。App Store版の ページは タグに 書いた スクリプト（onerror など）を 動かさない
  //   （index.html の Content-Security-Policy：script-src-attr 'none'・test_native.py の「抜け穴②の 守り」）→ 絵に data-miss を つけて ここで error を 見張る
  //   pnt＝絵の 札を 絵文字に（.pnnone）・nolg＝カードバトルの VS の 絵を かくす（.pnnolg）・hp＝使い方の 絵の 札を 字だけに（.hpnone）・rm＝その 絵を 消す
  const MISS = { pnt: im => { const t = im.closest('.pnt'); if (t) t.classList.add('pnnone'); }, nolg: im => { const t = im.closest('.pncb'); if (t) t.classList.add('pnnolg'); },
    hp: im => { const t = im.closest('.hpf,.hpbd,.hpend'); if (t) t.classList.add('hpnone'); }, rm: im => im.remove(), ss: im => { const t = im.closest('.hpss'); if (t) t.classList.add('hpnone'); } };
  function wire(root) {
    root.querySelectorAll('img[data-miss]').forEach(im => {
      const f = MISS[im.dataset.miss]; if (!f) return;
      if (im.complete && !im.naturalWidth) f(im); else im.addEventListener('error', () => f(im), { once: true });
    });
  }
  let ov = null, prev = null, rsT = 0;
  const isOpen = () => !!ov;
  function cbLocked() { try { return !!(window.TengelCB && window.TengelCB.locked && window.TengelCB.locked()); } catch (e) { return false; } }
  function html() {
    const w = window.TengelWallet;
    const tk = (window.TengelPoints && window.TengelPoints.TICKET_POINTS) || 7000, toy = (w && w.toy && w.toy.cost) || 3000;
    const miss = ' data-miss="pnt"';      // 絵が ない とき（wire）
    return `<div class="pnbar"><span class="pntt">お知らせ</span><button type="button" class="pnx" data-pn="close" aria-label="閉じる">${X}</button></div>`
      + '<div class="pnbd"><div class="pnin">'
      + '<p class="pney">ポイントのお知らせ</p>'
      + '<h2 class="pngold">お世話をしてポイント大量ゲットを目指そう！</h2>'
      + '<p class="pnlead">トレーニングセンターのお世話や、TENGERカードバトルの連続勝利でポイントを増やそう！</p>'
      + '<div class="pnsec">トレーニングセンター</div><div class="pnbox">'
      + '<h3>お世話のたびにポイントの抽選！</h3>'
      + '<p>ご飯・お掃除などのお世話をすると、毎回ポイントの抽選があるよ。大きな当たりはこの3つ！</p>'
      + '<div class="pnart">'
      + '<figure class="pnt pnrt"><span class="pnpic"><canvas aria-hidden="true"></canvas><span class="pnem" aria-hidden="true">🎡</span></span><figcaption><b>ルーレットチャンス</b><span>最大 20,000P</span></figcaption></figure>'
      + `<figure class="pnt pndoor"><span class="pnpic"><img class="pnd" src="tk_door_open.webp" alt=""${miss}><span class="pngl"></span><img class="pntk" src="tk_ticket.webp" alt=""${miss}><span class="pnem" aria-hidden="true">🚪</span></span><figcaption><b>チケット扉</b><span>壁紙${tkOff()}%オフか${yen(tk)}P</span></figcaption></figure>`
      + `<figure class="pnt pnwide pnzone"><span class="pnpic"><span class="pnzb"><img src="tc_zn_back.webp" alt="" style="${at(ZN.back, ZN.w, ZN.h)}"${miss}><img src="tc_zn_ball.webp" alt="" style="${at(ZN.ball, ZN.w, ZN.h)}"${miss}><img src="tc_zn_arrow.webp" alt="" style="${at(ZN.arrow, ZN.w, ZN.h)}"${miss}></span>`
      + '<span class="pnem" aria-hidden="true">⚡</span></span><figcaption><b>ポイント特化ゾーン</b><span>最大 25,000P</span></figcaption></figure>'
      + '</div>'
      + '<button type="button" class="pngo" data-pn="tc">🐴 トレーニングセンターを開く</button></div>'
      + '<div class="pnsec">TENGERカードバトル</div><div class="pnbox">'
      + '<h3>TENGERカードバトルの連続勝利でもポイントは貰えるぞ！</h3>'
      + '<div class="pncb" role="img" aria-label="カードバトルの結果：あなたの勝ち！ 3対1・コンピュータに4連勝！プラス 400P">'
      + '<img class="pnbg" src="cb_board.webp" alt="" data-miss="rm"><span class="pnsh"></span>'
      + '<span class="pnci"><img class="pnlg" src="cb_logo.webp" alt="" data-miss="nolg">'
      + '<span class="pnrs"><span class="pnhd">あなたの勝ち！</span><span class="pnsc">3 － 1</span><span class="pnst">4連勝中！</span>'
      + '<span class="pnptn"><i>🎁</i><span>コンピュータに4連勝！</span><b>＋400P</b></span></span></span></div>'
      + '<div class="pntip"><span class="pnlab">🎁 連勝のポイント</span>コンピュータに<b>4</b>連勝で<b>400P</b>・<b>6</b>連勝で<b>800P</b>・<b>7</b>連勝から1勝ごとに<b>300P</b></div>'
      + (cbLocked() ? `<p class="pnmu" style="margin:10px 0 0">※TENGERカードバトルはおもちゃ（${yen(toy)}Pで解放すると遊べるよ）</p>` : '')
      + '<button type="button" class="pngo" data-pn="cb">🃏 TENGERカードバトルを開く</button></div>'
      + '<div class="pnsec">ポイントを購入</div><div class="pnbox pnshop">'
      + '<h3>ポイントを購入してすぐ使う</h3>'
      + '<p class="pnmu" style="margin:0 0 4px">買うときはApp Storeの画面が出るよ（値段はApp Storeの表示）</p>'
      + `<h4>ポイントを買う（パック・期限なし）</h4><div data-pn-shop="packs">${shop('packs')}</div>`
      + `<h4>サブスク（毎月届く）</h4><div data-pn-shop="subs">${shop('subs')}</div>`
      + '<button type="button" class="pngh" data-pn="pts">ポイントの詳細・履歴</button></div>'
      + '<div class="pnfoot"><div class="pnrow"><button type="button" class="pngh" data-pn="close">閉じる</button></div></div>'
      + '</div></div>';
  }
  // 買う 欄（points_ui.js の TengelWallet.shop）：値段（App Store）を 読んだ あと・ポイントが かわった あと（tengel:wallet）に 書き直す
  function shop(k) { const w = window.TengelWallet; try { return w && w.shop ? w.shop[k]() : ''; } catch (e) { return ''; } }
  function paintShop() {
    if (!ov) return;
    for (const k of ['packs', 'subs']) { const el = $(`[data-pn-shop="${k}"]`, ov); if (el) el.innerHTML = shop(k); }
  }
  function paintArt() {
    if (!ov) return;
    const cv = $('.pnrt canvas', ov); if (cv) drawRt(cv).catch(() => { const t = cv.closest('.pnt'); if (t) t.classList.add('pnnone'); });
  }
  function onResize() { clearTimeout(rsT); rsT = setTimeout(paintArt, 120); }
  function onKey(e) { if (e.key === 'Escape') close(); }
  function open() {
    if (ov) return;
    css();      // 第4.243版：使い方（#tgHelp）と いっしょの 形（:is(#ptNote,#tgHelp)）
    ov = D.createElement('div'); ov.id = 'ptNote'; ov.className = 'tgov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'ポイントのお知らせ');
    ov.innerHTML = html(); wire(ov);
    ov.addEventListener('click', e => {
      const w0 = window.TengelWallet;
      if (e.target.closest('[data-pt]')) { if (w0 && w0.shop) w0.shop.click(e); return; }      // 買う・始める（ポイントの 窓と 同じ 動き：お知らせは 閉じない）
      const b = e.target.closest('[data-pn]'); if (!b) return;
      const k = b.dataset.pn, w = window.TengelWallet;
      close(k === 'close');
      if (k === 'tc') { if (typeof window.TCOpen === 'function') window.TCOpen(); else { const f = $('#tcFab'); if (f) f.click(); } }
      else if (k === 'cb') { if (window.TengelCB && window.TengelCB.open) window.TengelCB.open(); else { const f = $('#cbFab'); if (f) f.click(); } }
      else if (k === 'pts' && w && w.openPoints) w.openPoints();
    });
    prev = D.activeElement;
    D.documentElement.classList.add('mson', 'ptnoteon'); D.body.appendChild(ov);
    window.addEventListener('resize', onResize); D.addEventListener('keydown', onKey); D.addEventListener('tengel:wallet', paintShop);
    const w = window.TengelWallet;
    if (w && w.shop) { Promise.resolve(w.shop.load()).then(paintShop, () => { }); Promise.resolve(w.shop.status()).then(paintShop, () => { }); }
    try { $('.pnx', ov).focus({ preventScroll: true }); } catch (e) { /* なし */ }
    requestAnimationFrame(paintArt);
  }
  function close(back) {
    if (!ov) return;
    ov.remove(); ov = null; clearTimeout(rsT); D.documentElement.classList.remove('ptnoteon');
    window.removeEventListener('resize', onResize); D.removeEventListener('keydown', onKey); D.removeEventListener('tengel:wallet', paintShop);
    if (!$('.tgov')) D.documentElement.classList.remove('mson');
    if (back !== false) { const p = $('#ptsPill') || prev; try { if (p && p.focus) p.focus({ preventScroll: true }); } catch (e) { /* なし */ } }
    prev = null;
  }
  window.TengelPtNote = { open, close, isOpen, LOW };

  // ===================== 使い方（第4.243版）=====================
  // 絵の 大きさ（help/img/hp_*.webp：横・たて。help/help_art.py で 作り直したら 合わせる：test_v243.py が 見くらべる）
  const HPI = { hp_buy: [716, 1236], hp_card: [720, 1292], hp_ocr: [716, 1292], hp_odds: [720, 1108], hp_oshi: [700, 1026], hp_pay: [664, 558], hp_pform: [700, 888], hp_plan: [720, 1384], hp_rec: [720, 153], hp_res: [664, 598], hp_rsv: [720, 153], hp_stat: [720, 605], hp_tri: [720, 1108], hp_type: [716, 996], hp_w5amt: [648, 1394], hp_w5edit: [716, 904], hp_w5mem: [648, 1058], hp_w5race: [716, 640], hp_w5res: [648, 1422], hp_w5rsv: [716, 646], hp_w5top: [716, 966] };
  // お世話チャレンジの 台の 置き方（tc_dp.json と 同じ 数：絵 1120×1830 の 中の 場所。test_v243.py が 見くらべる）
  const DPG = { img: [1120, 1830], lcd: [559.5, 1166, 91, 118], hold: { x: [369, 506.6, 644.2, 781.9, 919.5], y: 1322.5, w: 98 }, go: [205, 1414, 914, 1559], see: [195, 1575, 925, 1712] };
  // 色ごとの 当たり（tc/tc_app.js の PRIZES・PRIZES_VISIT・RT・ZONE・GEKI と 同じ 数：test_v243.py が 見くらべる）。光の 色＝tc_drop.js の TONE
  //   k＝当たりの 種類・v＝もらえる もの・x＝下の 行（幻の馬・神様馬が 来て いる 間）
  const DC = [
    { c: 0, n: '白', k: 'ハズレ', v: '', x: '当たりはなし（馬バレが白く光って、薄く「ハズレ」）', rgb: '255,255,255' },
    { c: 1, n: '青', k: 'ポイント', v: '10P〜300P', rgb: '60,150,255' },
    { c: 2, n: '緑', k: 'ルーレット', v: '800Pか1,600P', rgb: '50,220,100' },
    { c: 3, n: '紫', k: 'ルーレット', v: '1,600Pか3,200P', rgb: '180,95,255' },
    { c: 4, n: '赤', k: 'ルーレット', v: '3,200Pか6,400P', rgb: '255,62,52' },
    { c: 5, n: '金', k: 'ポイント特化ゾーン', v: '1,000P〜最大 25,000P', x: '幻の馬が来ている間は幻の馬ルーレット（800P〜6,400P）', rgb: '255,196,48' },
    { c: 6, n: '虹', k: 'チケット扉', v: '壁紙50%オフか7,000P', x: '神様馬が来ている間は神様馬ルーレット（2,000P〜20,000P）', rgb: 'rb' },
    { c: 7, n: '激馬熱馬', k: '', v: '40,000P', x: '一番大きい当たり！', rgb: 'rb' }];
  const RBG = 'conic-gradient(from 200deg,#ff4646,#ffa032,#ffe846,#50eb6e,#46aaff,#966eff,#f06ee6,#ff4646)';
  const HCSS = '#tgHelp{z-index:96}'
    + '#tgHelp .hpol{margin:4px 0 10px;padding:0;list-style:none;counter-reset:hp}'
    + '#tgHelp .hpol>li{position:relative;margin:0 0 8px;padding-left:34px;font-size:14.5px;line-height:1.65;word-break:keep-all;overflow-wrap:anywhere}'
    + '#tgHelp .hpol>li::before{counter-increment:hp;content:counter(hp);position:absolute;left:0;top:.12em;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font:800 13px/1 ' + SANS + ';color:#1d1405;background:linear-gradient(180deg,#f8e3a0,#d9b45a)}'
    + '#tgHelp .hpol>li b,#tgHelp .hpct b i{color:#f4dc96;font-style:normal}'
    + '#tgHelp .hpf{position:relative;margin:12px 0 0;display:flex;flex-direction:column;border-radius:12px;border:1px solid rgba(217,180,90,.42);overflow:hidden;background:#0b222a;box-shadow:0 10px 24px rgba(0,0,0,.35)}'
    + '#tgHelp .hpf>img{display:block;width:100%;height:auto;background:#f4f5f8;-webkit-user-drag:none;user-select:none}'
    + '#tgHelp .hpf figcaption,#tgHelp .hpcap{padding:7px 8px 8px;border-top:1px solid rgba(217,180,90,.3);background:linear-gradient(180deg,#12333d,#0c252d);text-align:center;line-height:1.35;word-break:keep-all;overflow-wrap:anywhere}'
    + '#tgHelp .hpf figcaption b,#tgHelp .hpcap b{display:block;font-size:13px;color:#fff;letter-spacing:.02em}'
    + '#tgHelp .hpf figcaption span,#tgHelp .hpcap span{display:block;margin-top:2px;font-size:12px;font-weight:700;color:#f4dc96}'
    + '#tgHelp .hpf.hpnone>img{display:none}'
    + '#tgHelp .hpg2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin-top:12px;align-items:start}#tgHelp .hpg2>.hpf{margin:0}'
    + '#tgHelp .hpbox2{margin-top:14px}'
    // 台（お世話チャレンジ）の 絵：台の 絵の 一部を 切り取って 見せる（.hpbi＝台の 絵 ぜんぶ の 大きさ・中の 物は 台の 絵の 中の 場所）
    + '#tgHelp .hpbd{position:relative;margin:12px auto 0;width:100%;max-width:440px;border-radius:12px 12px 0 0;overflow:hidden;background:radial-gradient(80% 70% at 50% 40%,#1b4a57,#0b222a)}'
    + '#tgHelp .hpbw{margin:12px auto 0;max-width:440px;border-radius:12px;border:1px solid rgba(217,180,90,.42);overflow:hidden;box-shadow:0 10px 24px rgba(0,0,0,.35)}#tgHelp .hpbw .hpbd{margin:0;border-radius:0}'
    + '#tgHelp .hpbi{position:absolute}'
    + '#tgHelp .hpbi img,#tgHelp .hpbi span{position:absolute;display:block;-webkit-user-drag:none;user-select:none;pointer-events:none}'
    + '#tgHelp .hpbi .hpbase{left:0;top:0;width:100%;height:100%}'
    + '#tgHelp .hpbi .hplcd{border-radius:50%;overflow:hidden;background:#2a1830}#tgHelp .hpbi .hplcd img{position:absolute;left:-1%;top:-1%;width:102%;height:102%}'
    + '#tgHelp .hpbi .hpau{border-radius:50%;mix-blend-mode:screen}#tgHelp .hpbi .hpdim{left:0;top:0;width:100%;height:100%;background:rgba(12,6,22,.5)}'
    + '#tgHelp .hpbi .hpmk{transform:translate(-50%,-50%);width:8.5%;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;font:900 clamp(13px,3.9vw,19px)/1 ' + SANS + ';color:#1d1405;'
    + 'background:linear-gradient(180deg,#fbe9b0,#d9b45a);border:2px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,.5)}'
    + '#tgHelp .hpbd.hpnone{background:#10303a}#tgHelp .hpbd.hpnone .hpbi{display:none}#tgHelp .hpbd .hpno{display:none}'
    + '#tgHelp .hpbd.hpnone .hpno{display:grid;position:absolute;inset:0;place-items:center;font-size:44px}'
    // 色と 当たりの 一覧
    + '#tgHelp .hpcl{display:grid;gap:8px;margin:10px 0 0}'
    + '#tgHelp .hpc{display:grid;grid-template-columns:auto auto minmax(0,1fr);align-items:center;gap:10px;padding:8px 10px;border-radius:12px;background:rgba(6,18,23,.45);border:1px solid rgba(217,180,90,.22)}'
    + '#tgHelp .hpc.hpgk{border-color:rgba(255,120,90,.55);background:linear-gradient(100deg,rgba(120,20,20,.35),rgba(120,80,10,.3))}'
    + '#tgHelp .hpu{position:relative;width:58px;height:58px;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 36% 30%,rgba(255,255,255,.8),rgb(var(--c)) 56%,rgba(0,0,0,.45));box-shadow:0 0 16px rgba(var(--c),.55)}'
    + '#tgHelp .hpu.hprb{background:' + RBG + ';box-shadow:0 0 18px rgba(255,220,140,.6)}'
    + '#tgHelp .hpu.hpw{background:radial-gradient(circle,#fff 0,#f2f6ff 58%,#c7d3ee 100%);box-shadow:0 0 14px rgba(255,255,255,.55)}'
    + '#tgHelp .hpu.hpw i{position:absolute;inset:0;display:grid;place-items:center;font:800 13px/1 ' + SANS + ';color:rgba(96,112,160,.32);font-style:normal}'
    + '#tgHelp .hpu img,#tgHelp .hph img{position:absolute;left:0;top:0;width:100%;height:100%;display:block}'
    + '#tgHelp .hph{position:relative;width:36px;height:36px;clip-path:polygon(29% 0,71% 0,100% 29%,100% 71%,71% 100%,29% 100%,0 71%,0 29%);background:radial-gradient(circle at 40% 32%,rgba(255,255,255,.7),rgb(var(--c)) 60%,rgba(0,0,0,.4))}'
    + '#tgHelp .hph.hprb{background:' + RBG + '}#tgHelp .hph.hpe{background:none;clip-path:none}'
    + '#tgHelp .hpct{min-width:0;line-height:1.45}#tgHelp .hpct b{display:block;font-size:15px;color:#fff;font-weight:800}#tgHelp .hpct b small{font-size:12px;color:#a6bec3;font-weight:700;margin-left:6px}'
    + '#tgHelp .hpct span{display:block;font-size:13.5px;font-weight:700;color:#f4dc96;font-variant-numeric:tabular-nums}'
    + '#tgHelp .hpct em{display:block;margin-top:2px;font-style:normal;font-size:12.5px;color:#a6bec3}'
    // 激馬熱馬の 瞬間（プチュン → 真っ暗 → 激馬熱馬）
    + '#tgHelp .hpst{display:grid;grid-template-columns:1fr auto 1fr auto 1fr;align-items:start;gap:4px;margin:12px 0 0;text-align:center}'
    + '#tgHelp .hpst .hpar{align-self:center;margin-top:-22px;color:#d9b45a;font-size:18px;font-weight:900}'
    + '#tgHelp .hpsf{position:relative;display:block;width:100%;max-width:92px;aspect-ratio:1;margin:0 auto;border-radius:50%;overflow:hidden;border:3px solid #f2d23a;box-shadow:0 0 0 2px #8a6a10,0 6px 14px rgba(0,0,0,.45)}'
    + '#tgHelp .hpsf.hpf1{background:radial-gradient(circle,#fff 0 7%,rgba(255,240,180,.95) 12%,rgba(255,214,80,0) 46%),repeating-conic-gradient(from 4deg,#ffd23a 0 7deg,#e2283a 7deg 20deg)}'
    + '#tgHelp .hpsf.hpf2{background:radial-gradient(circle at 50% 40%,#1a1014,#030203 70%)}'
    + '#tgHelp .hpsf.hpf3{background:' + RBG + '}#tgHelp .hpsf img{position:absolute;inset:0;width:100%;height:100%}'
    + '#tgHelp .hpst b{display:block;margin-top:6px;font-size:12.5px;line-height:1.35;color:#fff;word-break:keep-all;overflow-wrap:anywhere}'
    + '#tgHelp .hpend{display:block;margin:12px auto 0;width:62%;max-width:300px;border-radius:12px;border:1px solid rgba(217,180,90,.42);overflow:hidden;box-shadow:0 10px 24px rgba(0,0,0,.35)}'
    + '#tgHelp .hpend img{display:block;width:100%;height:auto;aspect-ratio:1170/1842;background:linear-gradient(180deg,#fff3cc,#e9c46a)}'
    + '#tgHelp .hpend.hpnone img{display:none}#tgHelp .hpend.hpnone .hpcap{border-top:0}'
    // 第4.284版：射的抽選の 画面の 写真（3まい ならべる）・金の ボタン
    + '#tgHelp .hpss{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0 2px}'
    + '#tgHelp .hpss figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:5px;min-width:0}'
    + '#tgHelp .hpss img{display:block;width:100%;height:auto;aspect-ratio:360/567;border-radius:10px;border:1px solid rgba(217,180,90,.5);box-shadow:0 6px 14px rgba(0,0,0,.35);background:linear-gradient(180deg,#9fd3ff,#cfe9ff 55%,#7fae5a)}'
    + '#tgHelp .hpss figcaption{font-size:12px;line-height:1.35;text-align:center;color:#f4dc96;font-weight:700}#tgHelp .hpss figcaption small{display:block;font-weight:400;color:rgba(244,220,150,.78);font-size:11px}'
    + '#tgHelp .hpss.hpnone{display:none}'
    + '#tgHelp .hpgo{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:46px;margin:12px 0 0;border:0;border-radius:999px;padding:10px 16px;font:800 15px/1.3 ' + SANS + ';color:#1d1405;cursor:pointer;'
    + 'background:linear-gradient(180deg,#f8e3a0,#e2bf66 55%,#c39a45);box-shadow:0 6px 16px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.55)}'
    + '#tgHelp .hpgo:active{transform:translateY(1px)}#tgHelp .hpgo:focus-visible{outline:2px solid #d9b45a;outline-offset:2px}'
    + '#tgHelp .hpgo.gh{background:rgba(217,180,90,.1);color:#f4dc96;border:1px solid rgba(217,180,90,.5);box-shadow:none}'
    + '#tgHelp .hpcap .hpbig{display:block;margin:2px 0 0;font-weight:900;font-size:clamp(22px,6.6vw,30px);line-height:1.25;letter-spacing:.02em;text-align:center;color:transparent}'
    + '#tgHelp .hpw5fx{display:grid;gap:8px;margin:10px 0 0}'
    + '#tgHelp .hpw5fx>div{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;background:rgba(6,18,23,.45);border:1px solid rgba(217,180,90,.22)}'
    + '#tgHelp .hpw5fx i{flex:none;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 36% 30%,rgba(255,255,255,.8),rgb(var(--c)) 58%,rgba(0,0,0,.4));box-shadow:0 0 12px rgba(var(--c),.55)}'
    + '#tgHelp .hpw5fx i.rb{background:' + RBG + ';box-shadow:0 0 14px rgba(255,220,140,.6)}'
    + '#tgHelp .hpw5fx span{min-width:0;line-height:1.45}#tgHelp .hpw5fx b{display:block;font-size:15px;color:#fff;font-weight:800}'
    + '#tgHelp .hpw5fx em{display:block;font-style:normal;font-size:13px;color:#a6bec3;word-break:keep-all;overflow-wrap:anywhere}#tgHelp .hpw5fx em b{display:inline;font-size:inherit;color:#f4dc96}'
    + '@media (min-width:600px){#tgHelp .hpu{width:66px;height:66px}#tgHelp .hph{width:40px;height:40px}}';
  // 「！」の 丸（判定の 画面：テーマの 色に よらない 金の 丸・白い ふち）
  const QCSS = '.hpq{flex:none;display:inline-grid;place-items:center;width:34px;height:34px;padding:0;margin:0;border-radius:50%;border:2px solid #fff;background:linear-gradient(180deg,#ffd76a,#e2a23b);color:#3a2405;'
    + 'font:900 19px/1 ' + SANS + ';cursor:pointer;box-shadow:0 2px 7px rgba(0,0,0,.28);-webkit-tap-highlight-color:transparent;-webkit-appearance:none;appearance:none}'
    + '.hpq:active{transform:translateY(1px)}.hpq:focus-visible{outline:2px solid var(--focus,#E2A23B);outline-offset:2px}';
  const imgOk = ' data-miss="hp"', drop = ' data-miss="rm"';      // 絵が ない とき（wire）
  // 第4.284版（まさちゃん 2026/12/13 07:27「びっくりマークの説明に射的抽選の説明も画像付きで作成して！」）：射的抽選の 画面の 写真（kisekae/tc/shoot_help_art.py：tc_sh_help1〜3）
  const shootShots = () => '<div class="hpss" role="img" aria-label="射的抽選の画面：①ねらう ②撃つ ③保留に当たりがたまる">'
    + [['tc_sh_help1.webp', '① ねらう', 'ドラッグで丸を動かす'], ['tc_sh_help2.webp', '② 撃つ！', 'お皿に当たると抽選'], ['tc_sh_help3.webp', '③ 当たりがたまる', '保留に馬バレの色']]
      .map(([f, b, sm]) => `<figure><img src="${f}" alt="" decoding="async" data-miss="ss"><figcaption>${b}<small>${sm}</small></figcaption></figure>`).join('') + '</div>';
  const ulState = () => { try { const w = window.TengelWallet; if (!w || !w.on || !w.ultra) return 'none'; return w.ultra.owned() ? 'own' : typeof w.ultra.guide === 'function' ? 'buy' : 'none'; } catch (e) { return 'none'; } };
  const ar = n => (HPI[n] ? `aspect-ratio:${HPI[n][0]}/${HPI[n][1]}` : '');
  // 判定・作戦会議の 絵（help/img の 絵：manual/ に 入って いる）。f＝ファイルの 名前（そのまま 書く：app_unused.py が 使って いる ファイルを 名前で さがす）
  const pic = (f, cap, sub) => { const n = f.replace(/\.webp$/, ''); return `<figure class="hpf" data-hp="${n}"><img src="manual/${f}" alt="" decoding="async" style="${ar(n)}"${imgOk}><figcaption><b>${cap}</b>${sub ? `<span>${sub}</span>` : ''}</figcaption></figure>`; };
  const ol = a => '<ol class="hpol">' + a.map(x => `<li>${x}</li>`).join('') + '</ol>';
  const tip = (lab, t) => `<div class="pntip"><span class="pnlab">${lab}</span>${t}</div>`;
  const sec = (t, inner) => `<div class="pnsec">${t}</div><div class="pnbox">${inner}</div>`;
  const yenS = n => yen(n) + 'P';
  // 台の 絵（cut＝見せる 所 [x, y, 横, たて]・台の 絵の 中の 場所）
  const bp = (r, W, H) => at(r, W || DPG.img[0], H || DPG.img[1]);
  function board(cut, inner, cap, sub, label) {
    const [x0, y0, cw, ch] = cut, [IW, IH] = DPG.img;
    return `<div class="hpbw"><div class="hpbd" role="img" aria-label="${label}" style="aspect-ratio:${cw}/${ch}"><span class="hpno" aria-hidden="true">🎯</span>`
      + `<div class="hpbi" style="left:${pc(-x0, cw)};top:${pc(-y0, ch)};width:${pc(IW, cw)};height:${pc(IH, ch)}"><img class="hpbase" src="tc_dp_base.webp" alt=""${imgOk}>${inner}</div></div>`
      + `<div class="hpcap"><b>${cap}</b>${sub ? `<span>${sub}</span>` : ''}</div></div>`;
  }
  const lcd = c => { const [cx, cy, r, R] = DPG.lcd, A = R * 2.15, col = c === 7 ? '255,150,70' : c === 6 ? '255,214,120' : DC[c].rgb;
    return '<span class="hpdim"></span>' + `<span class="hpau" style="${bp([cx - A, cy - A, 2 * A, 2 * A])};background:radial-gradient(closest-side,rgba(${col},.85),rgba(${col},.35) 55%,rgba(${col},0))"></span>`
      + `<span class="hplcd" style="${bp([cx - r, cy - r, 2 * r, 2 * r])}"><img src="tc_dp_uma${c}.webp" alt=""${drop}></span>`; };
  const hold = (slot, c) => { const H = DPG.hold, w = H.w; return `<img src="tc_dp_hold${c}.webp" alt="" style="${bp([H.x[slot] - w / 2, H.y - w / 2, w, w])}"${drop}>`; };
  const mk = (n, x, y) => `<span class="hpmk" style="left:${pc(x, DPG.img[0])};top:${pc(y, DPG.img[1])}">${n}</span>`;
  function hJudge() {
    const w = window.TengelWallet, cost = (w && w.COST && w.COST.read) || 1000;
    return '<p class="pney">判定の使い方</p>'
      + '<h2 class="pngold">画像を読み込んで判定 → 予約 → 記録！</h2>'
      + '<p class="pnlead">オッズのスクショを読み込むと、判定に使う数字が入るよ。そのまま買い目を予約して、レースの後に結果を入れると記録タブに残るよ。</p>'
      + sec('① 読み込む画像', '<h3>同じレースのスクショを1〜3枚</h3>'
        + '<p>「オッズ画像から読み取る」を押して、この2つの画面を一緒に選んでね。</p>'
        + '<div class="hpg2">' + pic('hp_odds.webp', '単勝オッズの画面', '馬番と単勝が写っていればOK') + pic('hp_tri.webp', '3連単の人気順', '1位〜10位まで写そう') + '</div>'
        + tip('📷 コツ', 'レースの見出し（<b>R・距離・馬場・頭数</b>）も写すとそのまま入るよ。オッズの表は大きく写してね。')
        + '<div class="hpbox2"><h3>読み込むと入力に入るよ</h3>' + pic('hp_ocr.webp', '読めた項目が入力に入る', '読めなかった項目は知らせが出るので手で入れてね') + '</div>'
        + `<p class="pnmu" style="margin:10px 0 0">※ 読み込みは1レース ${yenS(cost)}（同じレースの読み直しは0P）。締切済みのレースは判定は出るけど、買い目の予約と結果の記録はできないよ。</p>`)
      // 第4.272版（まさちゃん 2026/12/07 03:01）：ゾーンの「買い目を予約」・見出しは「買い目を追加」・行ごとの「編集を完了」
      // 第4.334版（まさちゃん 2027/1/1 20:51「番号を表示する前に、券種を選ぶようにして！」）：①は「どの券種で買う？」
      + sec('② 買い目予約', '<h3>券種を選んで、買い目を予約</h3>'
        + ol(['判定が出たら「<b>どの券種で買う？</b>」で券種を選んで（いくつでもOK）、下の「<b>買い目を見る</b>」を押す', '買いたい所の「<b>買い目を予約</b>」を押すと、下の「買い目を追加」に行ができる', '馬を選んだら、行ごとに「<b>編集を完了</b>」を押す（完了・未完了は行の札で分かるよ）', '金額を確かめて「<b>買い目を予約</b>」を押す。「<b>予約できたよ！</b>」の窓が出たら予約完了', '予約したレースは記録タブに「<b>結果待ち</b>」で入るよ'])
        + pic('hp_type.webp', 'まず、券種を選ぶ（いくつでもOK）', '後から足したり外したりできるよ') + pic('hp_buy.webp', '行ごとに「編集を完了」→「買い目を予約」', '推奨のゾーンの馬が入るよ') + pic('hp_rsv.webp', '記録タブに「結果待ち」で入る', 'レースが終わったらここから結果を入れる')
        + '<p class="pnmu" style="margin:10px 0 0">※ 買い目の予約は<b>発走時刻の1分後</b>まで（予約し直しも同じ）。過ぎると締切済みになって予約できないよ。</p>')      // 第4.259版
      + sec('③ 結果入力', '<h3>レースが終わったら1〜3着を入れる</h3>'
        + ol(['記録タブで予約したレースを押すと結果の欄が開くよ', '<b>1着・2着・3着の馬番</b>を入れる（「📷 画像から読む」でも入るよ）', '「<b>結果を決める</b>」を押すと的中を判定するよ'])
        + pic('hp_res.webp', '1〜3着の馬番を入れて「結果を決める」', '取消・中止もここで入れられるよ'))
      + sec('④ 結果記録', '<h3>金額を入れて記録に残す</h3>'
        + ol(['的中の演出の後に金額の欄が出るよ', '券種ごとに<b>購入額 → 払戻</b>を入れて「<b>記録する</b>」（外れは0・後からでも入れられるよ）', '記録タブに的中・回収が残って、「<b>実測・回収</b>」タブで回収率が見られるよ'])
        + pic('hp_pay.webp', '購入額 → 払戻を入れて「記録する」', '') + pic('hp_rec.webp', '記録タブに結果が残る', '的中・回収がひと目で分かるよ')
        + pic('hp_stat.webp', '「実測・回収」タブ', '的中率・回収率・収支が分かるよ'));
  }
  function hPlan() {
    return '<p class="pney">作戦会議の使い方</p>'
      + '<h2 class="pngold">出馬表の画像でやりたいレースを予約！</h2>'
      + '<p class="pnlead">作戦会議では、やりたいレースを予約して、発走の前に通知で知らせてもらえるよ。画像を読み込むと、レースの中身が入るよ（ポイントは使わないよ）。</p>'
      + sec('読み込む画像', '<h3>出馬表やオッズの画面のスクショを1〜3枚</h3>'
        + '<p>「レースを予約」の「📷 画像から読み取る」を押して選んでね。<b>開催場・R・レース名・出走頭数・距離・発走時間</b>を読み取るよ。</p>'
        + '<div class="hpg2">' + pic('hp_card.webp', '出馬表の画面', '日付・R・レース名・距離・発走が写っていればOK') + pic('hp_odds.webp', 'オッズの画面でもOK', '見出しの頭数・距離・発走も読むよ') + '</div>'
        + tip('📷 コツ', '選んでいる<b>開催場とR</b>が写るように撮ってね。')
        + '<div class="hpbox2"><h3>読み込むと予約の欄に入るよ</h3>' + pic('hp_pform.webp', '読めた項目が予約の欄に入る', '読めなかった項目は知らせが出るので手で入れてね') + '</div>')
      + sec('作戦会議でできること', '<h3>やりたいレースを予約して通知</h3>'
        + '<p>予約したレースごとに、発走の<b>20・15・10・8・5分前</b>の通知を選べるよ（「通知」をオン ＋ iPhoneの通知の許可）。お知らせの時刻が来ると「🔔 まもなく発走」。通知がオフのときは、アプリを開いたときに画面の上でお知らせするよ。</p>'
        + pic('hp_plan.webp', 'やりたいレースのボード', 'その日が過ぎると消えるよ')
        + '<div class="hpbox2"><h3>レースごとにメモ</h3><p>レースの札にメモを書けるよ（書いたそばから保存・300字まで）。</p></div>'
        + '<div class="hpbox2"><h3>推し馬を25頭まで登録</h3><p>名前・<b>親・おじいちゃん・ひいおじいちゃん</b>（血統）と備考を残せるよ。日が変わっても消えないよ。</p>'
        + '<p>🔒 初めは鍵がかかっているよ。やりたいレースを<b>1回予約</b>すると解放されて、その後はずっと使えるよ。</p>'      // 第4.252版
        + pic('hp_oshi.webp', '推し馬のボード', '「血統を見る」で血統の表') + '</div>'
        + tip('📋 すぐ予約', '上の「<b>やりたいレースを予約！</b>」からもすぐ予約の欄が開くよ。'));
  }
  function hDrop() {
    const w = window.TengelWallet, toy = (w && w.toy && w.toy.cost) || 3000, tk = (window.TengelPoints && window.TengelPoints.TICKET_POINTS) || 7000;
    const H = DPG.hold, L = DPG.lcd;
    const rows = DC.map(d => {
      const rb = d.rgb === 'rb', st = rb ? '' : ` style="--c:${d.rgb}"`, v = d.c === 6 ? `壁紙${tkOff()}%オフか${yen(tk)}P` : d.v;
      const u = d.c === 0 ? '<span class="hpu hpw" aria-hidden="true"><i>ハズレ</i></span>' : `<span class="hpu${rb ? ' hprb' : ''}"${st} aria-hidden="true"><img src="tc_dp_uma${d.c}.webp" alt=""${drop}></span>`;
      const hh = d.c === 0 ? '<span class="hph hpe" aria-hidden="true"></span>' : `<span class="hph${rb ? ' hprb' : ''}"${st} aria-hidden="true"><img src="tc_dp_hold${d.c}.webp" alt=""${drop}></span>`;
      return `<div class="hpc${d.c === 7 ? ' hpgk' : ''}" data-c="${d.c}">${u}${hh}<span class="hpct"><b>${d.n}</b><span>${[d.k, v].filter(Boolean).join('：')}</span>${d.x ? `<em>${d.x}</em>` : ''}</span></div>`;
    }).join('');
    const howTo = board([0, 560, 1120, 1270], mk('①', 262, 1486) + mk('②', 559.5, L[1] - L[3] - 30) + mk('③', 96, H.y) + mk('④', 262, 1643), 'お世話チャレンジの台', '番号は下の ①〜④', 'お世話チャレンジの台：①玉を落とす ②馬バレ ③当選 ④保留結果を見る');
    const moment = board([150, 975, 820, 420], lcd(7) + hold(0, 7),'馬バレに激馬熱馬！保留は八角の激馬熱馬', '', '激馬熱馬が当たった瞬間の台');
    return '<p class="pney">お世話チャレンジ（玉落とし）の遊び方</p>'
      + '<h2 class="pngold">玉の光る色で当たりが分かる！</h2>'
      + '<p class="pnlead">お世話の後のPUSHの画面の左下「お世話チャレンジ」から遊べるよ。玉を落としてコップに入った瞬間、真ん中の馬バレが当たりの色に光るよ。</p>'
      + sec('遊び方', '<h3>お世話トークン1個で玉 1個</h3>' + howTo
        + ol(['「<b>玉を落とす</b>」を押すと玉が1個落ちるよ（お世話トークン 1個＝お世話1回の抽選）。前の玉が落ちている間も、<b>続けて落とせる</b>よ',
          '玉がコップに入った瞬間、当たっていればまん中の<b>馬バレ</b>が色つきで光るよ（ハズレは白く光る）',
          '当たりは「<b>当選</b>」のますにたまる（5つまで・トークンがある間は続けて落とせる）。5つになった時、まだ落ちている玉が当たったら「<b>＋1</b>」で足されるよ',
          '「<b>保留結果を見る</b>」で、たまった当たりを順番に受け取ろう！（「投入終了」で途中でも見られるよ）。ポイントの札は、タップするともっと早く進むよ'])
        + `<p class="pnmu" style="margin:0">※ 初めはおもちゃの解放（${yen(toy)}P）がいるよ。</p>`)
      + sec('色と当たり', '<h3>馬バレの色で当たりが分かる</h3><p>光が激しいほど大きい当たり！当たりの色の保留（八角）が「当選」のますにたまるよ。</p>'
        + `<div class="hpcl">${rows}</div>`)
      + sec('激馬熱馬の瞬間', '<h3>玉が入った瞬間にプチュン！</h3>'
        + '<div class="hpst" role="img" aria-label="赤と金のプチュン → 真っ暗 → 激馬熱馬">'
        + '<div><span class="hpsf hpf1"></span><b>赤と金のプチュン！</b></div><span class="hpar" aria-hidden="true">▶</span>'
        + '<div><span class="hpsf hpf2"></span><b>真っ暗…</b></div><span class="hpar" aria-hidden="true">▶</span>'
        + `<div><span class="hpsf hpf3"><img src="tc_dp_uma7.webp" alt=""${drop}></span><b>激馬熱馬！</b></div></div>`
        + ol(['玉がコップに入った瞬間、馬バレが<b>赤と金</b>でプチュン！ → 真っ暗に…', '虹と同じ音と一緒に「<b>激馬熱馬</b>」が出るよ', '保留は八角の激馬熱馬。「<b>保留結果を見る</b>」で天国の動画が始まるよ'])
        + moment
        + `<figure class="hpend"><img src="tc_gk_end2.webp" alt=""${imgOk}><figcaption class="hpcap"><span class="hpbig pngold">40,000P獲得！</span><span>天国の動画の後にもらえるよ</span></figcaption></figure>`)
      + shootSec();
  }
  // 第4.284版：お世話チャレンジの 説明の 最後に「射的抽選」（写真・遊び方への ボタン・持って いない ときは 購入画面への ボタン）
  function shootSec() {
    const u = ulState(); if (u === 'none' && !window.TCShoot) return '';
    return sec('射的抽選', '<h3>お皿を撃って当たりをねらう、もう1つの遊び</h3>'
      + `<p>入口カードの後ろにある「<b>射的抽選</b>」${u === 'own' ? 'は、左下の「⇄ 入れ替え」で前に出すと遊べるよ' : 'は、<b>ウルトラパック</b>を買うと遊べるよ（🔒のボタン）'}。確率はお世話チャレンジと同じだよ。</p>`
      + shootShots()
      + '<button type="button" class="hpgo gh" data-hp="shoot">🎯 射的抽選の遊び方を見る</button>'
      + (u === 'buy' ? '<button type="button" class="hpgo" data-hp="ultra">🎁 ウルトラパックの購入画面へ</button>' : ''));
  }
  // 第4.280版：射的抽選の 遊び方（ウルトラパック：トレーニングセンターの 入口カードを ⇄ で 射的抽選に・射的の 画面の「！遊び方」）。当たりの 色は お世話チャレンジと 同じ
  function hShoot() {
    const tk = (window.TengelPoints && window.TengelPoints.TICKET_POINTS) || 7000;
    const rows = DC.filter(d => d.c > 0).map(d => {
      const rb = d.rgb === 'rb', st = rb ? '' : ` style="--c:${d.rgb}"`, v = d.c === 6 ? `壁紙${tkOff()}%オフか${yen(tk)}P` : d.v;
      return `<div class="hpc${d.c === 7 ? ' hpgk' : ''}" data-c="${d.c}"><span class="hpu${rb ? ' hprb' : ''}"${st} aria-hidden="true"><img src="tc_sh_uma${d.c}.webp" alt=""${drop}></span>`
        + `<span class="hpct"><b>${d.n}</b><span>${[d.k, v].filter(Boolean).join('：')}</span>${d.x ? `<em>${d.x}</em>` : ''}</span></div>`;
    }).join('');
    return '<p class="pney">射的抽選の遊び方</p>'
      + '<h2 class="pngold">お皿を撃って、当たりをねらえ！</h2>'
      + '<p class="pnlead">お世話の後のPUSHの画面の左下、入口カードを「⇄ 入れ替え」で射的抽選にすると遊べるよ（ウルトラパック）。確率はお世話チャレンジと同じだよ。</p>'
      + shootShots()      // 第4.284版：画面の 写真
      + sec('遊び方', '<h3>お皿1枚でお世話トークン1個</h3>'
        + ol(['画面を<b>ドラッグ</b>して、狙いの丸を動かそう',
          '「<b>タップで撃つ</b>」で発射！ 空をとぶお皿に当たると、お世話トークン1個で抽選するよ（外してもトークンは減らないよ）',
          '当たっていると、上の「<b>保留当選</b>」の丸に馬バレが色つきで付くよ（5つまで）',
          '保留が5つたまるか、トークンがなくなったら「<b>保留結果を見る</b>」で順番に受け取ろう！（「やめる」で途中でも見られるよ）。ポイントの札は、タップするともっと早く進むよ'])
        + '<p class="pnmu" style="margin:0">※ 2本の指で、狙いながら撃つこともできるよ。</p>')
      + sec('色と当たり', '<h3>馬バレの色で当たりが分かる</h3><p>お世話チャレンジと同じ色と当たりだよ。</p>' + `<div class="hpcl">${rows}</div>`)
      + (ulState() === 'buy' ? sec('ウルトラパック', '<h3>射的抽選はウルトラパックで遊べるよ</h3><p>新弾パック「五宝の覚醒」・新しい壁紙6種類と結果ボード6枚・特典もついてくるよ。</p><button type="button" class="hpgo" data-hp="ultra">🎁 ウルトラパックの購入画面へ</button>') : '');
  }
  // 第4.249版：まとめてデータ（表）の 作り方（設定の「📝 まとめてデータを作成」の 横の「!」・表の 上の「!」）。絵は なし（字 だけ）
  function hBulk() {
    const G = window.TengelBulkGrid || {}, R = G.ROWS || 10, P = G.MAXP || 100;
    return '<p class="pney">まとめてデータの作り方</p>'
      + '<h2 class="pngold">表に打ち込んで、まとめてマザーデータへ！</h2>'
      + '<p class="pnlead">判定していないレースも、表に<b>1行＝1レース</b>で打ち込むと、まとめて自分のマザーデータに入れられるよ。<b>Excelの雛形</b>に打ち込んで入れることもできるよ（⑤を見てね）。打ち込んだ表はこの端末の中に下書きで残るよ（途中で閉じても大丈夫）。</p>'
      + sec('① 表に打ち込む', '<h3>1行＝1レース</h3>'
        + ol(['<b>日付・R・馬場・距離・頭数・単勝1位・3連単1位</b>を入れる（ここまでは必ず）',
          '<b>1着・2着・3着</b>は、<b>馬の人気順</b>で入れる（馬番じゃないよ・3着はなくてもOK）',
          '<b>3連単5位・10位・払戻・備考</b>は、表を右にスクロールするとあるよ（なくてもOK）'])
        + tip('🐎 着順', '1着が3番人気・2着が1番人気・3着が5番人気なら、<b>1着「3」・2着「1」・3着「5」</b>だよ。')
        + tip('✏️ らくに', '<b>日付・馬場</b>は空けると上の行と同じ、<b>R</b>は空けると上の行の ＋1（新しい日付を打った行は1R）だよ（薄い字で出るよ）。日付は「1129」や「11.29」と打てばOK（打ち終わると「11/29」になるよ）。'))
      + sec('② ページを足す', `<h3>1ページ ${R}レース・➕で${P}ページまで</h3>`
        + `<p>「<b>➕ ページを足す</b>」で次のページが増えるよ（◀ ▶ で行き来）。一度に<b>${(R * P).toLocaleString('ja-JP')}レース</b>まで入れられるよ。</p>`)
      + sec('③ 間違いの印', '<h3>行の番号に ✓ と !</h3>'
        + ol(['ちゃんと入った行は、番号の下に<b>✓</b>',
          '足りない・おかしい所は<b>赤</b>になって、番号の下に<b>!</b>。表の下に何が違うか出るよ',
          '赤い行は直すまで入らないよ（他の行は先に入れられるよ）']))
      + sec('④ 作成する', '<h3>「まとめてデータをこれで作成する」</h3>'
        + ol(['押すと、<b>どのマザーデータに入れるか</b>選べるよ（テンゲルデータには入れられないよ）',
          '同じ日付・Rのレースがもう入っていたら、「<b>上書きする</b>」か「<b>飛ばす</b>」を選んでね',
          '入れた行は表から消えるよ。入れたレースは、マザーデータの「<b>レースを見る・直す</b>」で直せるよ'])
        + tip('📊 集計', '着順がない行も入るけど、集計（参考的中率・実測）には入らないよ。')
        + tip('↩️ 入れ間違えたとき', 'そのマザーデータの編集の「<b>1つ前のデータに戻す</b>」で、入れる前に戻せるよ。'))
      + sec('⑤ Excelで入れる', '<h3>雛形に打ち込んで、選ぶだけ</h3>'      // 第4.335版（まさちゃん 2027/1/2 03:06・03:21）
        + ol(['「<b>雛形をダウンロード</b>」を押して、「ファイル」に保存する（パソコンに送ってもOK）',
          'Excelで開いて、<b>黄色い所</b>に1行＝1レースで打ち込む（右端の「チェック」がOKなら大丈夫）',
          '保存したら、「<b>Excelから入れる</b>」でそのファイルを選ぶ。レースが下の表に入るよ',
          '赤い行は表で直して、④と同じように「まとめてデータをこれで作成する」を押す'])
        + tip('📁 使えるファイル', 'Excel（.xlsx）とCSVだよ。Numbers や Google スプレッドシートで打ち込んだときは、Excel（.xlsx）で書き出してから選んでね。')
        + tip('📋 自分の表でも', '見出しに「日付・R・馬場・距離・頭数・単勝1位・3連単1位・1着・2着」がある表なら、雛形じゃなくても読めるよ（列の順番は違ってもOK）。着順は「結果」の1列に「1-4-2」や「1位-4位-2位」と入っていても大丈夫。シートが何枚もあるときは、どれを入れるか選べるよ。')
        + tip('🔒 安心', 'ファイルは端末の中で読むだけ。どこにも送らないよ。'));
  }
  // 第4.251版（まさちゃん 2026/11/29 23:03「単勝5連勝の一番上の単勝5連勝の文字もっと濃くして！その横にビックリマークつけて、画像付きの単勝5連勝の説明が出てくるようにして！」・
  //   23:17「単勝5連勝の買い目も、通常レースと同じ様に買い目予約…結果入力の時も最初は買い目非表示から…（演出の 条件）…これも説明に入れてね！」・23:21 思い出レースと思い出フィギュア）：
  //   単勝5連勝の 見出しの 横の「!」（src.html の #w5Help）。絵＝help/img/hp_w5*.webp（help/help_art.py が 架空の 5レースと 今の アプリで 作る）
  //   第4.252版（まさちゃん 2026/11/30 07:57「ここは、大穴以上が1番強いね！」）：神様極的中は 1着に 大穴 以上（7番人気〜＝大穴・超大穴・13番人気〜）が 1つでも（中穴が 2つ 以上 あっても）
  const W5FX = [{ k: '神様極的中', c: 'rb', t: '1着に<b>大穴以上</b>（7番人気〜）が1つでも（中穴が何個あってもこっち）' }, { k: '超神様的中', c: '255,196,48', t: '1着に<b>中穴</b>（4〜6番人気）が<b>2つ以上</b>' },
    { k: '極ど的中', c: '180,95,255', t: '1着に<b>中穴</b>が<b>1つ</b>' }, { k: 'デカ的中（デカPUSH）', c: '60,150,255', t: '1着が<b>全部人気</b>（1〜3番人気）' }];
  function hW5() {
    const w = window.TengelWallet, cost = (w && w.COST && (w.COST.w5 || w.COST.read)) || 1000;
    const fx = '<div class="hpw5fx">' + W5FX.map((x, i) => `<div data-i="${i}"><i class="${x.c === 'rb' ? 'rb' : ''}"${x.c === 'rb' ? '' : ` style="--c:${x.c}"`} aria-hidden="true"></i><span><b>${x.k}</b><em>${x.t}</em></span></div>`).join('') + '</div>';
    return '<p class="pney">単勝5連勝の使い方</p>'
      + '<h2 class="pngold">5レースの1着を全部当てよう！</h2>'
      + '<p class="pnlead">主催者が指定する5レースの1着を全部当てる馬券（単勝5連勝）だよ。5レースをテンゲルで判定して、馬単ゾーンの1着側を「1着ゾーン」にして、予算の中で買う馬を出すよ。</p>'
      + sec('① 5レースを入れる', '<h3>①〜⑤の「レースを入れる」</h3>'
        + ol(['①〜⑤の「<b>レースを入れる</b>」を押すと、単勝5連勝のページの上に入力の欄が出るよ（判定タブの入力はそのまま）', 'オッズの画像を読み込むか、手で入れる（判定と同じ欄）', '「<b>入力を終える</b>」で戻る。5レース全部入れてね'])
        + pic('hp_w5edit.webp', '単勝5連勝のページで入力', '入れた内容はそのまま ①〜⑤に入るよ')
        + `<p class="pnmu" style="margin:10px 0 0">※ 画像の読み込みは1レース ${yenS(cost)}（同じレースの読み直しは0P）。</p>`)
      + sec('② 予算と買う馬', '<h3>予算の中で点数と買う馬が出る</h3>'
        + ol(['<b>予算（円）</b>を入れると、5レースの点数（各レースの頭数のかけ算）と金額が出るよ', '1着ゾーンは「<b>自分で選ぶ</b>」か「<b>ランダム</b>」（推奨はテンゲルの馬単ゾーンの1着側）', '買う馬の番号を押すと自分で選べるよ'])
        + '<div class="hpg2">' + pic('hp_w5top.webp', '予算と点数', '') + pic('hp_w5race.webp', '1着ゾーンと買う馬', '') + '</div>'
        + tip('🐎 1着ゾーン', '<b>人気</b>＝1〜3番人気・<b>中穴</b>＝4〜6・<b>大穴</b>＝7〜9・<b>超大穴</b>＝10〜12'))
      + sec('③ 買い目予約', '<h3>「買い目を予約」で結果待ちへ</h3>'
        + ol(['5レースと買う馬が決まったら「<b>買い目を予約</b>」。「<b>予約できたよ！</b>」の窓が出たら予約完了', '上の「<b>結果待ち</b>」と下の「単勝5連勝の記録」に入るよ。予約すると、単勝5連勝は<b>新しく</b>なるよ（次の5レースを入れられる）',
          '「<b>🔔 結果確認のお知らせ</b>」でお知らせの時刻を選べるよ（最後の発走の5分〜2時間後・<b>時刻を指定する</b>・<b>お知らせしない</b>。初めは最後の発走の15分後）。予約した後は、下の「<b>単勝5連勝の記録</b>」の「<b>結果を入れる</b>」で変えられるよ'])      // 第4.252版・第4.254版：予約すると 予約の 欄は 新しく なる ので 記録の 欄で
        + pic('hp_w5rsv.webp', '「買い目を予約」', '通常のレースと同じ流れだよ'))
      + sec('④ 結果入力', '<h3>5レースの1着を入れて「結果を決める」</h3>'
        + ol(['記録の「<b>結果を入れる</b>」を押すと結果の欄が開くよ（買い目は<b>非表示</b>からスタート・「買い目を表示」でオン／オフ）',
          '①〜⑤の<b>1着の馬番</b>を入れる（同着は「6.2」）。レースごとに ○× が出るよ', '「<b>結果を決める</b>」を押すと的中の演出！（1つでも外れがあればそのとき決まるよ）'])
        + pic('hp_w5res.webp', '1着を入れて「結果を決める」', '買い目は非表示からスタート'))
      + sec('⑤ 結果記録', '<h3>記録するか、後で入れるか選ぶ</h3>'
        + ol(['演出の後に金額の欄が出るよ', '<b>購入額 → 払戻</b>を入れて「<b>記録する</b>」（外れは0）', '「<b>後で入れる</b>」なら金額は後から（記録を開けばいつでも直せるよ）', '記録は<b>記録タブ</b>にも日付ごとに並ぶよ（予約中は「予約レース」・日の合計にも入るよ）'])
        + pic('hp_w5amt.webp', '「記録する」か「後で入れる」', ''))
      + sec('全部的中の演出', '<h3>1着の馬の人気で演出が変わる！</h3>' + fx
        + '<p class="pnmu" style="margin:8px 0 0">※ 5レース全部的中のときだけ（上から順に決まるよ）。外れがあればハズレのボード。演出は1つの記録に1回だよ。</p>')
      + sec('思い出', '<h3>思い出のレース・思い出フィギュア</h3>'
        + ol(['結果を決めた記録を開いて「<b>思い出のレースに記録する</b>」', '記録タブの「<b>思い出のレース</b>」から思い出ボードが見られるよ', '「<b>🏆 フィギュアにする</b>」で思い出フィギュアも作れるよ'])
        + pic('hp_w5mem.webp', '決めた記録から思い出へ', ''));
  }
  const HELP = { judge: ['判定の使い方', hJudge], plan: ['作戦会議の使い方', hPlan], drop: ['お世話チャレンジの遊び方', hDrop], shoot: ['射的抽選の遊び方', hShoot], bulk: ['まとめてデータの作り方', hBulk], w5: ['単勝5連勝の使い方', hW5] };
  let hov = null, hkind = '', hprev = null;
  function hKey(e) { if (e.key === 'Escape') { e.stopPropagation(); hClose(); } }
  function css() {
    if (!$('#ptNoteCss')) { const st = D.createElement('style'); st.id = 'ptNoteCss'; st.textContent = CSS.replace(/#ptNote/g, ':is(#ptNote,#tgHelp)') + HCSS; D.head.appendChild(st); }
  }
  function hOpen(kind, from) {
    const H = HELP[kind]; if (!H) return false;
    if (hov) hClose(false);
    css();
    hov = D.createElement('div'); hov.id = 'tgHelp'; hov.className = 'tgov'; hov.dataset.kind = kind; hov.setAttribute('role', 'dialog'); hov.setAttribute('aria-modal', 'true'); hov.setAttribute('aria-label', H[0]);
    hov.innerHTML = `<div class="pnbar"><span class="pntt">${H[0]}</span><button type="button" class="pnx" data-hp="close" aria-label="閉じる">${X}</button></div>`
      + `<div class="pnbd"><div class="pnin">${H[1]()}<div class="pnfoot"><div class="pnrow"><button type="button" class="pngh" data-hp="close">閉じる</button></div></div></div></div>`;
    wire(hov);
    hov.addEventListener('click', e => {
      if (e.target.closest('[data-hp=close]')) return hClose();
      if (e.target.closest('[data-hp=shoot]')) { const pv = hprev; hOpen('shoot', pv); return; }      // 第4.284版：お世話チャレンジの 説明 → 射的抽選の 説明
      if (e.target.closest('[data-hp=ultra]')) { const w = window.TengelWallet; if (w && w.ultra && typeof w.ultra.guide === 'function') w.ultra.guide({ from: 'help' }).then(ok => { if (ok && hov) hOpen(hkind, hprev); }).catch(() => { }); }      // 第4.284版：購入画面（買えたら 説明を 書き直す）
    });
    hkind = kind; hprev = from || D.activeElement;
    D.documentElement.classList.add('mson'); D.body.appendChild(hov); D.addEventListener('keydown', hKey, true);
    try { $('.pnx', hov).focus({ preventScroll: true }); } catch (e) { /* なし */ }
    return true;
  }
  function hClose(back) {
    if (!hov) return;
    hov.remove(); hov = null; hkind = ''; D.removeEventListener('keydown', hKey, true);
    if (!$('.tgov')) D.documentElement.classList.remove('mson');
    if (back !== false && hprev && hprev.isConnected) { try { hprev.focus({ preventScroll: true }); } catch (e) { /* なし */ } }
    hprev = null;
  }
  window.TengelHelp = { open: hOpen, close: hClose, isOpen: () => !!hov, kind: () => hkind, DC, DPG, HPI };
  // 判定の「オッズ画像から読み取る」の 横の「！」（#ocrRow は 画像の 読み取りが 使える とき だけ 出る）
  function judgeQ() {
    if (!$('#hpqCss')) { const st = D.createElement('style'); st.id = 'hpqCss'; st.textContent = QCSS; D.head.appendChild(st); }
    const b = $('#ocrBtn'); if (!b || $('#ocrHelp')) return;
    const q = D.createElement('button'); q.type = 'button'; q.id = 'ocrHelp'; q.className = 'hpq'; q.textContent = '!'; q.title = '使い方';
    q.setAttribute('aria-label', '画像の読み込み・買い目予約・結果入力・結果記録の使い方');
    q.addEventListener('click', () => hOpen('judge', q));
    b.insertAdjacentElement('afterend', q);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', judgeQ); else judgeQ();
  D.addEventListener('click', e => { const q = e.target && e.target.closest ? e.target.closest('#w5Help') : null; if (q) { e.preventDefault(); hOpen('w5', q); } });      // 第4.251版
  if (!$('#hpqCss')) { const st = D.createElement('style'); st.id = 'hpqCss'; st.textContent = QCSS; D.head.appendChild(st); }
})();
