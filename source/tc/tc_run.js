// トレーニングセンター：脚質ボード・トレーニング・レース（第4.323版）
//   まさちゃん 2026/12/29 08:23「トレーニングセンターの馬のレース機能を追加して！ 一個目のファイルが、レースのアプリね！これをトレーニングセンターに入れてほしい！ …量が多いからミスが無いように丁寧によろしく！」
//   08:33「3.これはこの馬で完結させて！ 6.は馬が切り替わるたびに、合わせて入れ替わっていく あと、馬の名前もトレーニングセンターの馬の名前と合わせてね！」
//   08:38「走るアイコンと出走アイコンは馬が5段階目の大きさに入ってから解放されるようにしてね！それまでは鍵を付けてタップしたら、お世話をして馬を成長させよう！、みたいな説明が出るようにして！」
//   ■ 脚質（逃げ・先行・差し・追込）の メーター（0〜4）：お世話（トークン 1こ＝1回）50回ごとに 1つ・300回までに ぜんぶで 6つ（1つの 脚質は 4つまで）。
//     50回目の お世話で えらんで いた もので 決まる：エサ＝逃げ・リンゴ＝先行・ニンジン＝差し・お掃除＝追込
//     第4.331版（まさちゃん 2027/1/1 11:25「トレーニングセンターの馬の脚質ステータスのメーターが増えるのは、50回に1回だよ！50回目に選択していたお世話の種類によって、脚質ステータスが分かるってこと！」・
//     11:31「300回まで！全部で、6回！」）：前は 25回ごと・200回までに 8つ だった。もう 伸びて いる メーターは へらさない（8つ ある 馬は 8つの まま）
//     ・えらんだ 脚質が もう 4つ なら 消えない → 同じ 馬の 間、次に えらんだ 別の お世話で 伸びる（次の 子には 持ちこさない）。前の 版で もう すぎて いた 区切りも 同じ（お世話を えらぶ たびに 1つずつ）
//   ■ 仲良しトークン（ハート 10こ）と トレーニングトークン（10こ）の「達成」の 回数 → レースの 枠番を 引く ときの「本気スイッチ」「努力スイッチ」（確率は race/skills.js：10・20・30回＝1/6・1/4・1/2、5・10・15回＝1/5・1/4・1/3）
//   ■ レース：5段階目の 大きさに 入ると 出走権 6枚。1枚で 1レース（race/series.js の 6戦：5,000・5,000・5,000・10,000・15,000・20,000P・1着で もらえる）。次の 子に なると はじめ（第1戦・6枚は 5段階目に なってから）に もどる
//     ・画面は まさちゃんの レースの アプリ（race/ → tc_race.html・tc_race.js）を iframe で 開く。出走の 中身（馬・乱数 8つ）は 出走権を 使った ときに 決めて 保存（st.race）＝ 途中で 閉じても 引き直せない・出走権も へらない（続きから）
//     ・1着か どうかと ポイントは ここで 計算（outcome：レースの 画面と 同じ きまり）。同じ レースの ポイントは 1回 だけ（台帳の id＝raceId）
//     ・応援（第4.324版・まさちゃん 2026/12/30 05:15「テンゲルのトレーニングセンターのレースアプリ変更点があるからzipから読み取って最新のバージョンにして！」）：レース中の「応援する！」を 最初の直線（4〜8秒）・コーナー（8〜20秒）・
//       最終直線（20〜24秒）で 1回ずつ 押せる。1回ごとに 1/15 で「応援発動」、発動したら 1/3 で 逆転の 1着（race/cheer.js）。くじ（3つ×2）も 出走権を 使った ときに 決めて 保存・押した 所は その場で 保存（引き直せない・途中で 閉じても 逆転は のこる）
//   この ファイルは：きまり（計算 だけ）・脚質ボードと 2つの ボタンの 絵・窓（出走確認・トレーニングの 動画・レース・脚質適性）。
//   保存と お世話の 流れは tc_app.js（st.run・st.race）、ゲージと トレーニングの 動きは tc_care.js
const TCRun = (() => {
  const AP = p => (typeof window !== 'undefined' && typeof window.TC_ASSET === 'function' ? window.TC_ASSET(p) : p);
  // ---------- きまり ----------
  const STYLE = tengerSkills.styles, KIND = { esa: 0, apple: 1, carrot: 2, clean: 3 }, ROUNDS = tengerRounds;
  const RULE = { step: 50, marks: 6, full: 4, openLv: 4, openAt: 200, tickets: ROUNDS.length };      // openLv：見えて いる 段（st.lv：0〜5）が 4＝5段階目・openAt：その お世話の 回数（tc_app.js の GROW_AT）
  const COAT = { brown: '茶色', madara: 'ぶち柄', black: '黒', white: '白', hada: '月毛' };              // トレーニングセンターの 馬の 色 → レースの 馬の 毛の 色
  const int = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v || 0)));
  // 1頭ぶんの 記録：m＝メーター・given＝もう あげた 区切りの 数・use＝いまの お世話で たまって いた 分を もう 1つ あげた・bond／train＝10こ 達成の 回数・got＝出走権を わたした・tell＝まだ 知らせて いない・tk＝出走権・places＝この 子の 着順
  const fresh = () => ({ m: [0, 0, 0, 0], given: 0, use: 0, bond: 0, train: 0, got: 0, tell: 0, tk: 0, places: [] });
  function clean(r, cares) {                           // 保存から 読む（ない・こわれて いる 所は はじめの 形に）。cares＝いまの お世話の 回数
    const d = fresh(); if (!r || typeof r !== 'object') return d;
    if (Array.isArray(r.m)) d.m = d.m.map((_, i) => int(r.m[i], 0, RULE.full));
    d.given = int(r.given, 0, cares === undefined ? RULE.marks : due(cares)); d.use = r.use ? 1 : 0; d.bond = int(r.bond, 0, 99999); d.train = int(r.train, 0, 99999);
    d.got = r.got ? 1 : 0; d.tell = r.tell ? 1 : 0; d.places = (Array.isArray(r.places) ? r.places : []).slice(0, RULE.tickets).map(v => int(v, 1, 16)); d.tk = Math.min(int(r.tk, 0, RULE.tickets), RULE.tickets - d.places.length);
    return d;                                          // given は いまの 回数の 区切りまで（前の 版で 25回ごとに 数えて いた 馬も、次の 50回目から また 伸びる）
  }
  const sum = run => run.m.reduce((a, b) => a + b, 0), done = run => sum(run) >= RULE.marks;      // ぜんぶ 伸びた（前の 版の 馬は 8つまで ある）
  const due = c => Math.min(RULE.marks, Math.floor(Math.max(0, +c || 0) / RULE.step));      // お世話の 回数 → もう すぎた 区切りの 数
  // お世話 1回（トークン 1こ）が すんだ：cares＝いまの 回数・kind＝いちばん 新しく えらんだ お世話。伸びた 脚質（0〜3）か −1
  function care(run, cares, kind) {
    const s = KIND[kind], left = due(cares) - run.given; if (s == null || left <= 0 || done(run)) return -1;
    const mark = cares % RULE.step === 0 && cares <= RULE.step * RULE.marks;      // ちょうど 区切りの 1回
    if (!mark && run.use) return -1;                  // たまって いる 分は お世話を えらぶ たびに 1つずつ（まとめて 使っても 1つの 脚質に 全部 入らない）
    if (run.m[s] >= RULE.full) return -1;             // もう いっぱい：次に えらんだ 別の お世話で
    run.m[s] += 1; run.given += 1; run.use = 1; return s;
  }
  function next(run, cares) {                          // ボードの 下の 札：{ pend：たまって いる 数 }・{ left：次の メーターまで あと 何回 }・null（ぜんぶ すんだ）
    if (done(run)) return null;
    const d = due(cares), p = Math.min(d - run.given, RULE.marks - sum(run)); if (p > 0) return { pend: p };
    return d < RULE.marks ? { left: RULE.step - Math.max(0, cares) % RULE.step } : null;
  }
  const round = run => ROUNDS[Math.min(run.places.length, ROUNDS.length - 1)];      // 次の レース
  const over = run => run.places.length >= ROUNDS.length;                          // 6戦 おわった
  // 出走の 中身：o＝{ gen, name, color, run, pts }。乱数は ここで 1回 だけ 引く
  function entry(o) {
    const id = 'tcr-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e9).toString(36);
    const E = { v: 1, protocol: 1, raceId: id, gen: o.gen, at: o.run.places.length, rolls: Array.from({ length: 8 }, () => Math.random()),
      profile: { horseId: 'tc-' + o.gen, name: o.name, coat: COAT[o.color] || COAT.brown, bond: o.run.bond, training: o.run.train, meters: o.run.m.slice() },
      series: { completed: o.run.places.length, points: int(o.pts, 0, 1e12), places: o.run.places.slice() }, cheer: { rolls: Array.from({ length: 3 }, () => [Math.random(), Math.random()]), used: [] }, fin: null };
    return fit(E);
  }
  function fit(E) { try { tengerSkills.profile(E.profile); } catch (e) { E.profile.name = 'テンゲルのお馬さん'; tengerSkills.profile(E.profile); } return E; }      // レースで 使えない 名前（見えない 字 だけ など）は はじめの 名前で
  function good(E) { try { if (!E || E.v !== 1 || !tengerSkills.id(E.raceId) || !ROUNDS[E.at]) return false; tengerSkills.decide(E.profile, E.rolls); if (E.cheer !== undefined) TengerCheer.snapshot(E.cheer); return Array.isArray(E.series.places) && E.series.places.length === E.series.completed % ROUNDS.length; } catch (e) { return false; } }
  function outcome(E) {                                // 1着か どうか（乱数から 決まる）と ポイント
    const b = tengerSkills.decide(E.profile, E.rolls), R = ROUNDS[E.at], d = TengerCheer.finalDecision(b, cheerHit(E));
    return { won: d.playerWon, prize: d.playerWon ? R.prize : 0, name: R.name, no: R.number, frame: d.frame, n: d.n, flip: d.playerWon && !b.playerWon };      // flip：応援で 逆転した
  }
  // 応援：E.cheer＝{ rolls：区間ごとの [発動, 勝利]・used：押した [{ stage, raceTime }] }。前の 版（4.323）の 出走の 途中には ない → 応援の ボタンは 出ない
  const cheerHit = E => !!E.cheer && E.cheer.used.some(u => TengerCheer.roll(...E.cheer.rolls[u.stage]).hit);
  function cheer(E, stage, raceTime) {                  // 押した（レースの 画面から）：区間と 時刻が 合って いて、まだ 押して いない 区間 だけ。書きとめたら true
    if (!E.cheer || E.fin || !(stage >= 0) || TengerCheer.stageAt(raceTime) !== stage || E.cheer.used.some(u => u.stage === stage)) return false;      // stage：0・1・2（stageAt は 区間の 外で −1）
    E.cheer.used = E.cheer.used.concat({ stage, raceTime }).sort((a, b) => a.stage - b.stage); return true;
  }

  // ---------- 絵（脚質ボード・トレーニングの 丸・レースへ 出走する）----------
  //   まさちゃんの 絵（kisekae/tc/race_prep.py）。場所は まさちゃんの 配置図（2枚目・7枚目：853×1844 の 画面 → お世話の 紙の 1052×1657）に 合わせた
  const BD = { x: 26, y: 182, w: 368, h: 368 * 845 / 1425 };                                  // 脚質ボード（絵の 1425×845 の ぶん）
  const bx = X => BD.x + (X - 44) / 1425 * BD.w, by = Y => BD.y + (Y - 101) / 845 * BD.h;       // もとの 絵（1512×1040）の 画素 → お世話の 紙
  const ROW = [384.5, 526.5, 669, 812], EDGE = [358, 531, 724.5, 921, 1110], BH = 69 / 845 * BD.h;      // 4本の メーターの まん中の 高さ・区切りの 横の 場所・メーターの 太さ
  const COL = [['#9cc8ff', '#3b87ea', '#1b5cc0'], ['#ffa79d', '#e64a43', '#ab2027'], ['#ffeaa0', '#f0b820', '#b97f08'], ['#9be6ab', '#3cb35c', '#1d7d3b']], INK = ['#1f63c4', '#c02a2c', '#a06a00', '#1f7f3d'];
  const TAG = { y: BD.y + BD.h + 5, h: 35 };                                                    // ボードの 下の 札「次のメーターまで あと○回」
  // 回数カウンター（第4.331版・まさちゃん 2027/1/1 11:31「あと、仲良し回数カウンターとトレーニング回数カウンターも設置して！」）：札の 下に 2つ。
  //   数＝ハート／トレーニングトークンが 10こ たまった 回数（この 馬の 分：run.bond・run.train）。枠番抽選の 本気スイッチ（10・20・30回）・努力スイッチ（5・10・15回）が 見る 数と 同じ（回数は race/skills.js の rates から）
  const CN = { x: BD.x, y: TAG.y + TAG.h + 9, w: BD.w, h: 122, hd: 37 }, CT = [
    { k: 'bond', name: '仲良し回数', sw: '本気スイッチ', ink: '#c02f60', at: tengerSkills.rates.bond.map(q => q[0]).reverse() },
    { k: 'train', name: 'トレーニング回数', sw: '努力スイッチ', ink: '#15804f', at: tengerSkills.rates.training.map(q => q[0]).reverse() }];
  const swLv = (i, v) => CT[i].at.filter(n => v >= n).length;      // スイッチの 段（0〜3）
  let cs = null, cu = [-9, -9], cimg = null;                                                     // 見せて いる 数・ふえた 時刻・下地の 絵
  const TI = { x: 128, y: 1305, r: 83 }, RB = { x: 600, y: 1236, w: 426, h: 426 * 364 / 960 };
  const IM = {}; let A = null, dim = {}, grd = [], sh = null, up = null, prs = { train: -9, race: -9, fit: -9 };
  function img(k, f) { if (IM[k] !== undefined) return; IM[k] = null; const im = new Image(); im.decoding = 'async'; im.onload = () => { (im.decode ? im.decode().catch(() => { }) : Promise.resolve()).then(() => { IM[k] = im; }); }; im.onerror = () => { IM[k] = undefined; }; im.src = AP(f); }
  function load() { img('board', 'tc_fit_board.webp'); img('train', 'tc_icon_train.webp'); img('race', 'tc_race_btn.webp'); }
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };
  // 鍵（金の 南京錠）
  function lockArt(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = 'rgba(30,16,4,.55)'; c.lineWidth = 21; c.beginPath(); c.moveTo(-22, -4); c.lineTo(-22, -26); c.arc(0, -26, 22, Math.PI, 0); c.lineTo(22, -4); c.stroke();
    c.strokeStyle = '#f3e2b4'; c.lineWidth = 12; c.stroke(); c.strokeStyle = '#c89a3c'; c.lineWidth = 4; c.beginPath(); c.moveTo(-18, -4); c.lineTo(-18, -26); c.arc(0, -26, 18, Math.PI, 0); c.lineTo(18, -4); c.stroke();
    const g = c.createLinearGradient(0, -8, 0, 46); g.addColorStop(0, '#ffe9a6'); g.addColorStop(.5, '#e9b13a'); g.addColorStop(1, '#a86c12');
    c.fillStyle = 'rgba(30,16,4,.55)'; c.beginPath(); c.roundRect(-39, -11, 78, 62, 13); c.fill(); c.fillStyle = g; c.beginPath(); c.roundRect(-35, -7, 70, 54, 10); c.fill();
    c.strokeStyle = '#fff3c8'; c.lineWidth = 2.4; c.beginPath(); c.roundRect(-31.5, -3.5, 63, 47, 7.5); c.stroke();
    c.fillStyle = '#4a2a08'; c.beginPath(); c.arc(0, 15, 8, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(-4, 17); c.lineTo(4, 17); c.lineTo(6, 33); c.lineTo(-6, 33); c.closePath(); c.fill(); c.restore();
  }
  // 鍵つきの 絵（色を うすく・暗く して 鍵を 重ねる）。1回 作ったら 使い回す
  function locked(k, w, h, lx, ly, ls) {
    if (dim[k]) return dim[k]; const im = IM[k]; if (!im) return null;
    const q = 2, c = mk(w * q, h * q), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
    try { x.globalCompositeOperation = 'saturation'; x.fillStyle = 'hsl(0,0%,50%)'; x.globalAlpha = .82; x.fillRect(0, 0, c.width, c.height); x.globalAlpha = 1; } catch (e) { /* なし */ }
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(38,26,16,.46)'; x.fillRect(0, 0, c.width, c.height);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over';
    x.scale(q, q); lockArt(x, lx, ly, ls); c._fix = true; return (dim[k] = c);
  }
  const lvX = v => { const i = Math.max(0, Math.min(3, Math.floor(v))); return bx(EDGE[i] + (EDGE[i + 1] - EDGE[i]) * Math.max(0, Math.min(1, v - i))); };
  function bar(H, i, v) {                              // メーター 1本（v：0〜4・途中の 数も）
    const g = H.g, x0 = bx(EDGE[0]), w = lvX(v) - x0, r = BH / 2; if (w < 1) return;
    const a = Math.min(r, w / 2), b = v > 3.96 ? r : Math.min(4, w / 2);
    if (!grd[i]) { grd[i] = g.createLinearGradient(0, 0, 0, BH); COL[i].forEach((c, k) => grd[i].addColorStop([0.04, 0.5, 1][k], c)); }
    g.save(); g.translate(x0, by(ROW[i]) - r);
    g.beginPath(); g.moveTo(a, 0); g.lineTo(w - b, 0); g.arcTo(w, 0, w, b, b); g.lineTo(w, BH - b); g.arcTo(w, BH, w - b, BH, b); g.lineTo(a, BH); g.arcTo(0, BH, 0, BH - a, a); g.lineTo(0, a); g.arcTo(0, 0, a, 0, a); g.closePath();
    g.fillStyle = grd[i]; g.fill(); g.strokeStyle = COL[i][2]; g.lineWidth = 1; g.stroke();
    if (w > 12) { g.strokeStyle = 'rgba(255,255,255,.62)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(a * .9, BH * .27); g.lineTo(w - Math.max(4, b * .9), BH * .27); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.5;
    for (let k = 1; k < 4; k++) { const x = bx(EDGE[k]) - x0; if (x < w - 2) { g.beginPath(); g.moveTo(x, 2.5); g.lineTo(x, BH - 2.5); g.stroke(); } }
    g.restore();
  }
  // 脚質ボード。t＝時計・H＝お世話の 紙の 道具（tc_care.js の DRAWH）
  function drawFit(t, H) {
    const g = H.g, run = A.run(), nx = A.next(), q = t - prs.fit, k = q >= 0 && q < 0.2 ? 0.985 : 1; if (!sh) sh = run.m.slice();
    g.save(); g.translate(BD.x + BD.w / 2, BD.y + BD.h / 2); g.scale(k, k); g.translate(-BD.x - BD.w / 2, -BD.y - BD.h / 2);
    if (IM.board) { g.imageSmoothingQuality = 'high'; g.drawImage(IM.board, BD.x, BD.y, BD.w, BD.h); }
    else { H.panel(BD.x, BD.y, BD.w, BD.h, 16); H.label('脚質適性', BD.x + BD.w / 2, BD.y + 24, 26, '#0c5a34'); STYLE.forEach((s, i) => H.label(s, bx(222), by(ROW[i]), 24, '#5b2a10')); }
    for (let i = 0; i < 4; i++) {
      const y = by(ROW[i]); let v = sh[i], big = 1;
      if (up && up.i === i) { const p = Math.max(0, Math.min(1, (t - up.t0) / 0.7)); v = up.from + (up.to - up.from) * H.sm(p); big = 1 + 0.35 * Math.sin(Math.PI * p); }
      bar(H, i, v); H.label(String(Math.round(v * 25)), bx(1290), y + 1, 26 * big, v > 0 ? INK[i] : '#8a7358');
      if (v > 3.99) H.star(bx(EDGE[4]) - 13, y - 1, 15, 0, 1, '#fff6cf');
      if (up && up.i === i) { const u = t - up.t0; for (let n = 0; n < 5; n++) { const w = (u - .25 - n * .07) / .6; if (w > 0 && w < 1) H.star(lvX(v) + (n - 2) * 15 * w, y - 26 * w - 4 * n % 7, 12 * Math.sin(Math.PI * w), w * 2, 1 - w, n % 2 ? '#fff2bf' : COL[i][0]); } }
    }
    g.restore();
    if (nx) {
      const hot = nx.pend || nx.left === 1, txt = nx.pend ? `次のお世話でUP！（あと${nx.pend}つ）` : nx.left === 1 ? '次のお世話でメーターUP！' : `次のメーターまであと${nx.left}回`;
      g.fillStyle = hot ? 'rgba(176,46,72,.92)' : 'rgba(40,24,10,.66)'; g.beginPath(); g.roundRect(BD.x + 4, TAG.y, BD.w - 8, TAG.h, TAG.h / 2); g.fill(); H.label(txt, BD.x + BD.w / 2, TAG.y + TAG.h / 2 + 1, 23, '#fff8ea');
    }
    drawCnt(t, H);
  }
  // 回数カウンターの 下地（金の わく・緑の 見出し・クリームの 紙）：1回 だけ 作る
  function cntArt(H) {
    const q = 2.5, c = mk((CN.w + 12) * q, (CN.h + 14) * q), g = c.getContext('2d'); g.scale(q, q); g.translate(6, 4); const { w, h, hd } = CN, m = w / 2;
    const rr = (x, y, a, b, r) => { g.beginPath(); g.roundRect(x, y, a, b, r); }, lin = (y0, y1, L) => { const k = g.createLinearGradient(0, y0, 0, y1); L.forEach(([p, v]) => k.addColorStop(p, v)); return k; };
    g.fillStyle = 'rgba(30,18,4,.30)'; rr(2, 5, w, h, 15); g.fill();
    g.fillStyle = lin(0, h, [[0, '#fbe6a2'], [.3, '#d9a53c'], [.62, '#f6dc8c'], [1, '#b67c1f']]); rr(0, 0, w, h, 14); g.fill();
    g.save(); rr(4, 4, w - 8, h - 8, 10); g.clip();
    g.fillStyle = lin(hd, h, [[0, '#fffdf3'], [1, '#fbeccb']]); g.fillRect(0, hd, w, h); g.fillStyle = lin(0, hd, [[0, '#0d6b4a'], [1, '#04422f']]); g.fillRect(0, 0, w, hd);
    g.fillStyle = 'rgba(255,255,255,.09)'; for (const x of [0, m]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 62, 0); g.lineTo(x + 26, hd); g.lineTo(x, hd); g.closePath(); g.fill(); }      // 折り紙の 面
    g.fillStyle = '#e3b551'; g.fillRect(0, hd - 2.5, w, 3); g.fillRect(m - 1.5, 0, 3, h); g.restore();
    c._fix = true; return c;
  }
  // 回数カウンター 2つ：名前・数（ふえたら ふくらむ）・「あと○回でUP」（次の スイッチまで）か「スイッチMAX」
  function drawCnt(t, H) {
    const g = H.g, run = A.run(); if (!cs) cs = CT.map(c => run[c.k]); if (!cimg) cimg = cntArt(H);
    g.imageSmoothingQuality = 'high'; g.drawImage(cimg, CN.x - 6, CN.y - 4, CN.w + 12, CN.h + 14);
    CT.forEach((c, i) => {
      const hw = CN.w / 2, x = CN.x + hw * (i + .5) + (i ? 1 : -1), v = cs[i], u = t - cu[i], p = u >= 0 && u < .6 ? Math.sin(Math.PI * u / .6) : 0, n = c.at.find(q => v < q), y = CN.y + CN.hd + 29;
      H.label(c.name, x, CN.y + CN.hd / 2 + 1, i ? 20.5 : 23, '#fff3d0');
      const s = String(v), fs = (s.length > 3 ? 34 : 42) * (1 + .32 * p); g.font = `900 ${fs}px "BIZ UDPGothic",sans-serif`; const nw = g.measureText(s).width;
      H.label(s, x - 13, y, fs, c.ink, '#fffaf0', 5); H.label('回', x - 13 + nw / 2 + 15, y + 6, 23, '#7a4520');
      H.label(n ? `あと${n - v}回でUP` : 'スイッチMAX', x, CN.y + CN.h - 20, 21.5, n ? '#7a4520' : '#b06a12');
      if (u >= 0 && u < 1) for (let k = 0; k < 6; k++) { const w = (u - k * .04) / .7; if (w > 0 && w < 1) { const a = k * Math.PI / 3 + .4; H.star(x - 8 + Math.cos(a) * (24 + 44 * w), y + Math.sin(a) * (12 + 24 * w), 10 * Math.sin(Math.PI * w), w * 2, 1 - w, k % 2 ? '#ffd766' : i ? '#8fdcb2' : '#ffb3cb'); } }
    });
  }
  // 数が ふえた（free の とき だけ：抽選の 結果の 途中では 待つ）。スイッチの 段が 上がったら A.onSwitch
  function tickCnt(t, free) {
    const run = A.run(); if (!cs) { cs = CT.map(c => run[c.k]); return; }
    CT.forEach((c, i) => { const v = run[c.k]; if (v < cs[i]) cs[i] = v; else if (v > cs[i] && free) { const a = swLv(i, cs[i]), b = swLv(i, v); cs[i] = v; cu[i] = t; if (b > a && A.onSwitch) A.onSwitch(c.sw, b, CT[i].at.length); } });
  }
  // メーターが 伸びた ときの 動き（1本ずつ）。free＝いま 見せて よい（抽選の 結果の 途中で ない）
  function tick(t, free) {
    tickCnt(t, free);
    const m = A.run().m; if (!sh) { sh = m.slice(); return; }
    if (up) { if (t - up.t0 > 1.1) { sh[up.i] = up.to; up = null; } return; }
    for (let i = 0; i < 4; i++) { if (m[i] < sh[i]) sh[i] = m[i]; else if (m[i] > sh[i] && free) { up = { i, from: sh[i], to: m[i], t0: t }; if (A.onUp) A.onUp(i, m[i]); return; } }
  }
  const fitReset = () => { sh = null; up = null; cs = null; cu = [-9, -9]; };      // 馬が かわった・開き直した
  // トレーニングの 丸と「レースへ出走する」。鍵つき＝まだ 5段階目の 大きさで ない
  function drawRun(t, H) {
    const g = H.g, op = A.open(), run = A.run(), pend = A.pending(), pop = k => { const q = t - prs[k]; return q >= 0 && q < 0.22 ? 0.94 : 1; };
    { const s = pop('train'), r = TI.r, im = op ? IM.train : locked('train', r * 2, r * 2, r, r * 1.02, 0.92);
      g.save(); g.translate(TI.x, TI.y); g.scale(s, s); g.fillStyle = 'rgba(40,20,5,.22)'; g.beginPath(); g.arc(4, 7, r - 1, 0, Math.PI * 2); g.fill();
      if (im) { g.imageSmoothingQuality = 'high'; g.drawImage(im, -r, -r, r * 2, r * 2); } else { g.fillStyle = '#fff1d6'; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); if (!op) H.label('🔒', 0, 0, 60, '#7a4520'); }
      g.restore(); H.label('トレーニング', TI.x, TI.y + r + 13, 27, '#fff8ea', 'rgba(60,35,15,.85)', 7); }
    { const lk = !op && !pend, off = false, s = pop('race'), im = lk ? locked('race', RB.w, RB.h, RB.w / 2, RB.h / 2 - 8, 1.02) : IM.race;
      g.save(); g.translate(RB.x + RB.w / 2, RB.y + RB.h / 2); g.scale(s, s); if (off) g.globalAlpha *= .62;
      if (im) { g.imageSmoothingQuality = 'high'; g.drawImage(im, -RB.w / 2, -RB.h / 2, RB.w, RB.h); } else { H.panel(-RB.w / 2, -RB.h / 2, RB.w, RB.h, 20); H.label((lk ? '🔒 ' : '') + 'レースへ出走する', 0, 0, 40, '#a81c22'); }
      g.restore();
      const txt = lk ? '5段階目の大きさで解放' : pend ? 'レースの続きが見られるよ' : over(run) || run.tk < 1 ? '馬バトルは何回でも！' : `第${round(run).number}戦　出走権あと${run.tk}枚`, w = 320, h = 36, x = RB.x + RB.w / 2 + 26, y = RB.y - 13;
      g.fillStyle = lk ? 'rgba(40,24,10,.72)' : off ? 'rgba(40,24,10,.66)' : 'rgba(0,62,46,.93)'; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2); g.fill();
      if (!lk && !off) { g.strokeStyle = '#f0c763'; g.lineWidth = 2.4; g.beginPath(); g.roundRect(x - w / 2 + 1, y - h / 2 + 1, w - 2, h - 2, h / 2 - 1); g.stroke(); }
      H.label(txt, x, y + 1, 23, lk || off ? '#fff8ea' : '#ffeebc'); }
  }
  const hitFit = (x, y) => x > BD.x && x < BD.x + BD.w && y > BD.y && y < CN.y + CN.h;      // ボード・札・回数カウンター：どこを 押しても 脚質適性の 画面
  const hit = (x, y) => (Math.hypot(x - TI.x, y - TI.y) < TI.r + 6 ? 'train' : x > RB.x - 4 && x < RB.x + RB.w + 4 && y > RB.y - 24 && y < RB.y + RB.h + 2 ? 'race' : null);
  // えらぶ 札（エサ・リンゴ・ニンジン）の 左上の 札：どの 脚質が 伸びるか。hot＝今の お世話で 伸びる
  function chip(H, kind, x, y, hot) {
    const g = H.g, i = KIND[kind], w = 82, h = 34; if (i == null) return;
    g.save(); g.translate(x, y); g.fillStyle = COL[i][hot ? 1 : 2]; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 9); g.fill();
    if (hot) { g.strokeStyle = '#fff6cf'; g.lineWidth = 3; g.beginPath(); g.roundRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4, 7); g.stroke(); }
    H.label(STYLE[i], 0, 1, 23, '#fffdf4'); g.restore();
  }

  // ---------- 窓 ----------
  const CSS = `
#tcTrain{position:absolute;inset:0;z-index:46;background:#0d1a10;opacity:0;transition:opacity .18s;overflow:hidden;cursor:pointer;-webkit-tap-highlight-color:transparent}
#tcTrain.on{opacity:1}#tcTrain video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}
#tcTrain p{position:absolute;left:0;right:0;margin:0;text-align:center;color:#fff;font:700 15px/1.4 "BIZ UDPGothic","Hiragino Sans",sans-serif;text-shadow:0 1px 3px rgba(0,0,0,.75),0 0 10px rgba(0,0,0,.45);pointer-events:none}
#tcTrain .b{bottom:18px;opacity:0;transition:opacity .3s}#tcTrain.sk .b{opacity:1}
#tcGo{position:absolute;inset:0;z-index:56;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(12,14,34,.66);opacity:0;transition:opacity .16s;touch-action:none}
#tcGo.on{opacity:1}#tcGo .cap{margin:0 0 9px;width:min(88vw,58vh,470px);text-align:center;color:#ffe9b0;font:700 17px/1.45 "Hiragino Mincho ProN","YuMincho","Noto Serif JP","Noto Serif CJK JP",serif;letter-spacing:.04em;text-shadow:0 2px 5px rgba(0,0,0,.8)}
#tcGo .cap b{color:#fff6d6}#tcGo .pn{position:relative;width:min(88vw,58vh,470px);aspect-ratio:1142/1034;container-type:inline-size;transform:scale(.94);transition:transform .2s cubic-bezier(.2,1.5,.5,1)}#tcGo.on .pn{transform:none}
#tcGo .pn>img{position:absolute;display:block;pointer-events:none;-webkit-user-drag:none}#tcGo .dl{left:0;top:0;width:100%;height:100%}#tcGo .tk{left:9.3%;top:16.9%;width:81.2%;filter:drop-shadow(0 .7cqw .7cqw rgba(70,40,6,.42))}
#tcGo .nm{position:absolute;left:0;right:0;top:48.8%;margin:0;text-align:center;white-space:nowrap;color:#4a200c;font:700 4.75cqw/1.6 "Hiragino Mincho ProN","YuMincho","Noto Serif JP","Noto Serif CJK JP",serif}
#tcGo .nm b{font-size:5.7cqw}#tcGo .nm em{font-style:normal;color:#cf1420}#tcGo .nm i{font-style:normal;margin:0 .5em}
#tcGo button{position:absolute;border:0;padding:0;margin:0;background:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform .1s;filter:drop-shadow(0 .8cqw .6cqw rgba(70,40,6,.4))}
#tcGo button img{display:block;width:100%;height:auto;pointer-events:none}#tcGo button:active{transform:scale(.965)}#tcGo .y{left:10.4%;top:58%;width:79.4%}#tcGo .n{left:21.4%;top:80.7%;width:57.3%}
#tcGo .du,#tcGo .nn{position:static;filter:none;box-sizing:border-box;width:min(88vw,58vh,470px)}#tcGo .du{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:58px;margin:12px 0 0;padding:7px 12px;border-radius:16px;background:linear-gradient(#17976a,#005a41);box-shadow:inset 0 0 0 2.5px #f0c763,0 4px 9px rgba(0,0,0,.4);color:#fff3c9;font-family:"BIZ UDPGothic","Hiragino Sans",sans-serif}
#tcGo .du b{font-size:18px;line-height:1.25;letter-spacing:.05em}#tcGo .du span{font-size:12.5px;font-weight:700;line-height:1.35;color:#fff}#tcGo .nn{margin:12px 0 0;min-height:44px;border-radius:14px;background:#fff8ec;color:#7a4520;font:700 15px/1 "BIZ UDPGothic","Hiragino Sans",sans-serif}
#tcRace{position:absolute;inset:0;z-index:48;background:#00241f}#tcRace iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;background:#00241f}
`;
  let cssOn = false;
  function css() { if (cssOn) return; cssOn = true; const s = document.createElement('style'); s.id = 'tcRunCss'; s.textContent = CSS + (typeof TC_PANEL_CSS === 'string' ? TC_PANEL_CSS : ''); document.head.appendChild(s); }

  // トレーニングの 動画（まさちゃんの 森の トレーニング：色ごとに 5秒・「トレーニング開始！」「トレーニング完了！」の 字は 動画の 中。第4.324版）。絵は 音なしの 動画・音は べつの ファイル（音の スイッチに 合わせる）。タップで とばせる。おわったら done()
  const SKIP_AT = 0.9, SKIP_OFF = 3.7;      // 「タップでスキップ」を 出す・しまう 秒（おわりは 動画の 下の 緑の 帯と 重なる ので しまう：押せば とばせる）
  let trn = null;
  function train(color, done) {
    if (trn) return; css();
    const el = document.createElement('div'); el.id = 'tcTrain'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'トレーニング中');
    el.innerHTML = '<p class="b">タップでスキップ</p>';
    const v = document.createElement('video'); v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.preload = 'auto';
    const T = trn = { el, v, t0: 0, end: false, tm: [], se: null, done };
    v.addEventListener('playing', () => { if (T.t0 || T.end) return; T.t0 = performance.now(); el.classList.add('on'); T.se = A.se(`tc_se_train2_${color}.m4a`, 1); T.tm.push(setTimeout(() => el.classList.add('sk'), SKIP_AT * 1000), setTimeout(() => el.classList.remove('sk'), SKIP_OFF * 1000), setTimeout(() => trainEnd(T), 7500)); });
    v.addEventListener('ended', () => trainEnd(T)); v.addEventListener('error', () => trainEnd(T));
    el.addEventListener('click', () => { if (T.t0 && performance.now() - T.t0 > SKIP_AT * 1000) trainEnd(T); });
    T.tm.push(setTimeout(() => { if (!T.t0) trainEnd(T); }, 3500));      // はじまらない（読めない・止められた）→ 動画なしで 先へ
    v.src = AP(`tc_train2_${color}.mp4`); el.insertBefore(v, el.firstChild); A.box().appendChild(el);
    try { const q = v.play(); if (q && q.catch) q.catch(() => { if (!T.t0) trainEnd(T); }); } catch (e) { trainEnd(T); }      // 指で 押した その 場で 始める（省電力モードの iPhone でも 動く）
  }
  function trainEnd(T, now) {
    if (!T || T.end) return; T.end = true; T.tm.forEach(clearTimeout); T.el.classList.remove('on');
    if (T.se) Promise.resolve(T.se).then(s => { if (s) A.fade(s, 0.18); }).catch(() => { });
    const rm = () => { try { T.v.pause(); T.v.removeAttribute('src'); T.v.load(); } catch (e) { /* なし */ } T.el.remove(); if (trn === T) trn = null; T.done(); };
    if (now) rm(); else setTimeout(rm, 190);
  }

  // 出走確認（まさちゃんの 5枚目）：o＝{ round, tk }。返り値＝行く（true）・馬バトル（'duel'：第4.330版・tc_duel.js）・やめる（false）。o.over＝6戦 おわった あと（馬バトルの 入口 だけ）
  let go = null;
  function confirm(o) {
    css(); if (go) return Promise.resolve(false);
    return new Promise(ok => {
      const el = document.createElement('div'); el.id = 'tcGo'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '出走確認');
      const R = o.round, t0 = performance.now(), duel = '<button type="button" class="du"><b>馬バトル</b><span>友達とバトル・通信対戦</span></button>';
      el.innerHTML = o.over ? `<p class="cap">6戦おつかれさま！<br><b>馬バトルは何回でもできるよ</b></p>${duel}<button type="button" class="nn">やめておく</button>` : `<p class="cap">第${R.number}戦　${R.name}<br><b>優勝 ${R.prize.toLocaleString('ja-JP')}P</b></p><div class="pn"><img class="dl" alt="" src="${AP('tc_race_dlg.webp')}"><img class="tk" alt="出走チケット" src="${AP('tc_race_ticket.webp')}">`
        + `<p class="nm">所持枚数<i><b>${o.tk}</b>枚 → <em><b>${o.tk - 1}</b>枚</em></i></p><button type="button" class="y" aria-label="チケットを使用してレースへ向かう"><img alt="" src="${AP('tc_race_go.webp')}"></button><button type="button" class="n" aria-label="やめておく"><img alt="" src="${AP('tc_race_no.webp')}"></button></div>${duel}`;
      go = { el, end(v, now) { if (go !== this) return; go = null; el.classList.remove('on'); if (now) el.remove(); else setTimeout(() => el.remove(), 170); ok(v || false); } };
      const G = go;
      for (const n of ['pointerdown', 'pointermove', 'pointerup']) el.addEventListener(n, e => e.stopPropagation());
      el.addEventListener('click', e => { e.stopPropagation(); if (performance.now() - t0 < 350) return; const y = e.target.closest('.y'), n = e.target.closest('.n,.nn'), d = e.target.closest('.du'); if (!y && !n && !d && e.target !== el) return; A.se('tc_se_button.m4a'); G.end(d ? 'duel' : !!y); });      // 開いた 指の クリックでは 押さない・外がわを 押す＝やめて おく
      A.ov().appendChild(el); void el.offsetWidth; el.classList.add('on');
    });
  }

  // レースの 画面（tc_race.html）：E＝出走の 中身。onResult(着順) は 着順が 決まった とき 1回・onCheer() は 応援を 押した とき（E.cheer.used に 書いた あと）。閉じたら 返り値 'exit'（最後まで）・'back'（途中で 戻る）・'err'（読めない）
  let rc = null;
  function race(E, onResult, onCheer) {
    css(); if (rc) return Promise.resolve('back');
    return new Promise(ok => {
      const el = document.createElement('div'); el.id = 'tcRace'; const f = document.createElement('iframe'); f.title = 'レース'; f.setAttribute('allow', 'autoplay');
      const R = rc = { el, f, E, sent: false, rank: 0, tm: 0, end(why) { if (rc !== R) return; rc = null; clearTimeout(R.tm); window.removeEventListener('message', on); try { const q = f.contentWindow.tengerSound; if (q) q.dispose(); } catch (e) { /* なし */ } try { f.src = 'about:blank'; } catch (e) { /* なし */ } el.remove(); ok(why); } };
      function on(e) {
        const m = e.data; if (e.source !== f.contentWindow || !m || typeof m !== 'object' || !m.tengelRace) return;
        if (m.tengelRace === 'ready') { if (R.sent) return; R.sent = true; clearTimeout(R.tm); f.contentWindow.postMessage({ tengelRace: 'entry', entry: { protocol: 1, raceId: E.raceId, profile: E.profile, series: E.series, rolls: E.rolls, cheer: E.cheer } }, '*'); }      // cheer：前の 版の 途中の レースでは undefined（＝ 応援なし）
        else if (m.tengelRace === 'bad') R.end('err');
        else if (m.tengelRace === 'cheer') { if (m.raceId === E.raceId && !R.rank && cheer(E, m.stage, m.raceTime) && onCheer) onCheer(); }
        else if (m.tengelRace === 'result') { if (m.raceId !== E.raceId) return; if (!R.rank) { for (const q of m.cheerTaps || []) if (cheer(E, q.stage, q.raceTime) && onCheer) onCheer(); R.rank = int(m.rank, 1, 16); onResult(R.rank); } f.contentWindow.postMessage({ tengelRace: 'ack', raceId: E.raceId }, '*'); }
        else if (m.tengelRace === 'exit') { A.se('tc_se_button.m4a'); R.end('exit'); }
      }
      window.addEventListener('message', on); R.tm = setTimeout(() => R.end('err'), 20000);
      f.addEventListener('load', () => { if (rc === R && !R.sent) { clearTimeout(R.tm); R.tm = setTimeout(() => R.end('err'), 5000); } });      // ページは 開けたのに 中身が 動かない
      f.src = AP('tc_race.html'); el.appendChild(f); A.box().appendChild(el);
    });
  }

  // 脚質適性の 画面（ボードを 押した とき）：レースの 画面と 同じ もの（race/training-ui.js）
  let pnl = null;
  function panel() {
    css(); if (!pnl) pnl = trainingPanel(A.ov());
    const run = A.run(); pnl.update({ name: A.name(), meters: run.m.slice(), bond: run.bond, training: run.train }, null); pnl.open();
  }
  const panelEl = () => document.querySelector('#tcOv #trainingPanel');

  // ---------- レースの 音 ----------
  //   第4.324版：音は まさちゃんの レースの アプリの もの（race/sound.js・rc_snd_*）。鳴らすのは レースの 画面・出口は トレーニングセンターと 同じ（window.TCRaceAudio：tc_app.js）
  const rsnd = () => { try { return rc.f.contentWindow.tengerSound || null; } catch (e) { return null; } };
  function sndRefresh() { const q = rsnd(); if (q) { try { q.refresh(); } catch (e) { /* なし */ } } }      // 出口を 作り直した とき（アプリを 下げて もどった あと）：つなぎ直して いまの 所から

  function init(a) { A = a; fitReset(); load(); }
  return { STYLE, KIND, RULE, COAT, ROUNDS, fresh, clean, due, care, next, round, over, entry, good, fit, outcome, cheer, init, load, drawFit, drawRun, hitFit, hit, chip, tick, fitReset, press: (k, t) => { prs[k] = t; }, noteY: CN.y + CN.h + 34, done,
    train, trainStop: now => { if (trn) trainEnd(trn, now); }, confirm, race, panel, sndRefresh,
    isOpen: () => !!(trn || go || rc || (panelEl() && panelEl().open)), raceOn: () => !!rc, covers: () => !!(rc || (trn && trn.t0 && !trn.end && performance.now() - trn.t0 > 260)),
    // 上の「← 戻る」：レースの 途中なら トレーニングセンターへ もどる だけ（true＝ここで うけた）
    back() { if (rc) { rc.end(rc.rank ? 'exit' : 'back'); return true; } if (go) { go.end(false); return true; } if (trn) { trainEnd(trn); return true; } const p = panelEl(); if (p && p.open) { p.close(); return true; } return false; },
    closeAll() { if (rc) rc.end(rc.rank ? 'exit' : 'back'); if (go) go.end(false, true); if (trn) trainEnd(trn, true); const p = panelEl(); if (p && p.open) p.close(); },
    _t: { get rc() { return rc; }, get trn() { return trn; }, get go() { return go; }, IM, BD, TAG, CN, CT, swLv, get cnt() { return cs; }, TI, RB, ROW, EDGE, bx, by, lvX, get shown() { return sh; }, get up() { return up; }, get snd() { return rc ? rsnd() : null; }, SKIP_AT, SKIP_OFF } };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = TCRun;
