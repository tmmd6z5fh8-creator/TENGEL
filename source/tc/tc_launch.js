// トレーニングセンターの 入口（App Store版だけ・index.html の 中に 入る 小さい 部分）
//   ・どの タブでも 右下（下の タブの すぐ 上）に 丸い ボタン（絵＋下に 名前の 札「トレーニング／センター」）→ 押すと tc_bundle.js を 読んで TCApp.open()
//     （11/09 13:04 まさちゃん「右下にうかぶ丸ボタン」→ 11/10 09:45「右上の赤丸の場所にして！」→ 11/10 11:32「アイコンが壁紙と重なってるから、右下に移動して！」
//       ・11/10 09:57「トレーニングセンターのアイコンこれにして！」「アイコンの下に、トレーニングセンター、思い出フィギュア、って壁紙に合う文字で」）
//     その 下に 思い出フィギュアの ボタン（fig/fig_launch.js が ここの TengelFab.add で 入れる：同じ 列 #fabCol・上から トレーニングセンター → 思い出フィギュア）
//     第4.176版（11/16 00:47 まさちゃん「トレーニングセンターを一番上、カードバトルを思い出フィギュアの上にして ①トレーニングセンター ②推し馬 ③カードバトル ④思い出フィギュア」）：
//       列の 順＝上から トレーニングセンター（#tcFab）→ 推し馬（#oshiFab）→ カードバトル（#cbFab：cb/cb_launch.js）→ 思い出フィギュア（#figFab：fig/fig_launch.js）
//     第4.165版（11/13 12:47「推し馬はすぐに確認できるように、トレーニングセンターと思い出フィギュアのアイコンのところの1番上に配置して！推し馬のアイコンをタップしたら、
//       推し馬の欄に飛ぶように設定して！」）：列の 1番 上に 推し馬の ボタン（#oshiFab・まさちゃんの 絵 tc_icon_oshi.webp）→ 押すと 作戦会議を 開いて「推し馬」の 欄へ（planOpen({ oshi: true })）
//   ・作戦会議の 通知（tengel.plan）：src.html の syncNotify が TCPlanNotify() を いっしょに 入れる（アプリの 中から 出す お知らせ）
//   ・作戦会議の 入口（第4.160版）：判定タブの「レース情報」の カードの 右上に 作戦会議の 札 → 押すと 判定タブの 上に 作戦会議を 開く（トレーニングセンターは 開かない）
//     第4.165版（11/13 13:55「赤枠の作戦会議のアイコンを青四角のあたりに設置して！黄丸のところに、タップすると壁紙や結果ボードカスタムのところに飛べるアイコン設置して！アイコン二枚目！」）：
//       札は カードの 右上の かどへ（上と 右へ 少し はみ出す）。
//       → 14:16「何か変だから、2枚目のアイコンにして、作戦会議のすぐ下に設置してみて！あと下にテロップ入れて！壁紙&ボード着せ替え、って！」：
//         作戦会議の 札の すぐ 下に 横長の カプセルの ボタン（#kiseBtn・まさちゃんの 絵 tc_icon_kise2.webp）・その 下に 名前の 札「壁紙&ボード着せ替え」
//       → 押すと 設定タブの「着せ替え」（壁紙）へ。その カードの 右上に「結果ボードカスタムへ↓」の 札（#kiseJump）→ すぐ 下の「結果ボードカスタム」へ
//   ・お世話の 合計（ミッション）・チケット（着せ替え）：バンドルを 読む 前でも TCInfo で 読める
//   ・推し馬の 置き場（第4.165版：TCOshi）：作戦会議の「推し馬」（tc_plan.js）が 読み書き する・バックアップ（pwa_ui.js）にも 入れる ので バンドルを 読む 前から ある
(function () {
  'use strict';
  if (!window.__NATIVE) return;
  var TK = 'tengel.tc', PK = 'tengel.plan';
  function jget(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* なし */ } }
  var live = function () { return window.TCApp && window.TCApp.state ? window.TCApp.state : null; };
  window.TCInfo = {
    total: function () { var s = live() || jget(TK); return (s && s.total) || 0; },
    tickets: function () { var s = live() || jget(TK); return (s && s.tickets) || 0; },
    useTicket: function () {
      if (window.TCApp && window.TCApp.tickets) return window.TCApp.tickets.use();
      var s = jget(TK); if (!s || !(s.tickets > 0)) return false; s.tickets -= 1; jset(TK, s); return true;
    },
    // 第4.140版：使った チケットを 1枚 もどす（着せ替えで 解放できなかった とき）
    backTicket: function () {
      if (window.TCApp && window.TCApp.tickets && window.TCApp.tickets.back) return window.TCApp.tickets.back();
      var s = jget(TK); if (!s) return false; s.tickets = (s.tickets || 0) + 1; jset(TK, s); return true;
    },
    // 第4.280版：チケットを 足す（ウルトラパックの 特典 壁紙チケット×1：points_ui.js）。id が あれば 同じ id は 1回 だけ（tkGot：さいごの 50件）。
    //   トレーニングセンターを まだ 開いた ことが なくても 足せる（開いた ときに いつもの 形と まぜる：tc_app.js の load）
    addTickets: function (n, id) {
      n = Math.max(0, Math.round(+n || 0)); if (!n) return false;
      if (window.TCApp && window.TCApp.tickets && window.TCApp.tickets.add) return window.TCApp.tickets.add(n, id);
      var s = jget(TK) || { v: 1 }; if (s.v !== 1) return false;
      var g = Array.isArray(s.tkGot) ? s.tkGot : [];
      if (id) { if (g.indexOf(String(id)) >= 0) return false; g.push(String(id)); s.tkGot = g.slice(-50); }
      s.tickets = (s.tickets || 0) + n; jset(TK, s); return true;
    }
  };
  // ---------- 推し馬（第4.165版・まさちゃん 2026/11/13 11:46「作戦会議の中に、推し馬、の欄を作成して、推し馬を25頭まで登録できるようにして！
  //   できること ・名前 ・親(2頭)、おじいちゃん(4頭)、ひいおじいちゃん(8頭) ・備考欄」）----------
  //   保存：localStorage 'tengel.oshi'（{ v:1, list:[{ id, name, ped:[14こ], memo, at }] }）。この 端末の 中・日が かわっても 消えない（作戦会議の レースは その 日が すぎると 消える）。
  //     ped の ならび：父・母／父の父・父の母・母の父・母の母／父の父の父・父の父の母・父の母の父・父の母の母・母の父の父・母の父の母・母の母の父・母の母の母
  //   ・25頭まで（MAX）。名前と 血統の 名前は 1行・30字まで／備考は 300字まで（改行は のこす）。見えない 制御の 字は 消す・絵文字の 途中では 切らない
  //   ・書いたら バックアップ（アプリの 中の 自動バックアップ・書き出す バックアップ）にも 入る ように 合図（window.__tengelWrote）。戻す ときは merge（もう ある 馬は そのまま・ない 馬を 25頭まで 足す）
  var OK = 'tengel.oshi', OSHI = { MAX: 25, PED: 14, NAME: 30, MEMO: 300 };
  function oshiStr(v, max, multi) {
    var t = String(v == null ? '' : v).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '');
    if (!multi) t = t.replace(/\s+/g, ' ').replace(/^ +| +$/g, '');
    t = t.slice(0, max); if (/[\uD800-\uDBFF]$/.test(t)) t = t.slice(0, -1);
    return t;
  }
  function oshiNorm(x) {
    if (!x || typeof x !== 'object') return null;
    var name = oshiStr(x.name, OSHI.NAME), id = oshiStr(x.id, 40).replace(/[^0-9A-Za-z_-]/g, '');
    if (!name || !id) return null;
    var ped = [], src = Array.isArray(x.ped) ? x.ped : [];
    for (var i = 0; i < OSHI.PED; i++) ped.push(oshiStr(src[i], OSHI.NAME));
    return { id: id, name: name, ped: ped, memo: oshiStr(x.memo, OSHI.MEMO, true), at: oshiStr(x.at, 30) };
  }
  function oshiList(arr) {
    var out = [], seen = {};
    (Array.isArray(arr) ? arr : []).forEach(function (x) { var o = oshiNorm(x); if (o && !seen[o.id] && out.length < OSHI.MAX) { seen[o.id] = 1; out.push(o); } });
    return out;
  }
  function oshiLoad() { var d = jget(OK); return oshiList(d && d.list); }
  function oshiSave(list, quiet) {
    var out = oshiList(list); jset(OK, { v: 1, list: out });
    if (!quiet) { try { if (typeof window.__tengelWrote === 'function') window.__tengelWrote(); } catch (e) { /* なし */ } }      // 自動バックアップにも 書く（少し 待って から）
    return out;
  }
  function oshiMerge(arr) {             // バックアップから 戻す：もう ある 馬（同じ id）は そのまま・ない 馬を 足す（25頭まで）。返り値＝足した 頭数
    var cur = oshiLoad(), have = {}, add = 0;
    cur.forEach(function (o) { have[o.id] = 1; });
    oshiList(arr).forEach(function (o) { if (!have[o.id] && cur.length < OSHI.MAX) { cur.push(o); have[o.id] = 1; add++; } });
    if (add) oshiSave(cur, true);
    return add;
  }
  window.TCOshi = { MAX: OSHI.MAX, PED: OSHI.PED, NAME_MAX: OSHI.NAME, MEMO_MAX: OSHI.MEMO, load: oshiLoad, save: oshiSave, merge: oshiMerge, norm: oshiNorm, str: oshiStr };
  // ---------- 作戦会議の 通知（発走の 20・15・10・8・5分前：選んだ もの だけ）----------
  //   発走の 時刻（ミリ秒・この 端末の 時刻）。日付か 時刻が ない ときは 0（第4.221版：推し馬の 丸の 🔔 と いっしょに 使う）
  function planStart(r) {
    if (!r || !/^\d{4}-\d{2}-\d{2}$/.test(r.date || '') || !/^\d{1,2}:\d{2}$/.test(r.time || '')) return 0;
    var d = r.date.split('-'), hm = r.time.split(':');
    return new Date(+d[0], +d[1] - 1, +d[2], +hm[0], +hm[1], 0).getTime();
  }
  window.TCPlanNotify = function () {
    var P = jget(PK); if (!P || !P.on || !Array.isArray(P.races)) return [];
    var now = Date.now(), out = [];
    P.races.forEach(function (r) {
      var at0 = planStart(r); if (!at0) return;
      (r.notify || []).forEach(function (m) {
        var at = at0 - m * 60000; if (at <= now + 5000) return;
        out.push({ id: 'plan-' + r.id + '-' + m, at: at, title: 'まもなく発走！', body: (r.name || ((r.venue || '') + (r.r ? r.r + 'R' : '')) || 'レース') + '　' + r.time + ' 発走（あと' + m + '分）', race: '' });
      });
    });
    return out;
  };
  // ---------- 第4.320版：トレーニングセンターの お知らせ（お世話トークンが 25こ・金のうんち）----------
  //   まさちゃん 2026/12/27 09:17「トレーニングセンターのお世話トークンが25個溜まったら、通知をオンにしている人には、トレーニングセンターのお馬さんがお腹が減ってるよ！って通知送るようにしてほしい！
  //     金のうんちをした時も、トレーニングセンター、何やらうんが良さそうだ！みたいな通知がユーザーに届くようにしてほしい！」・09:19「通知オフの人もアプリ開いた時には通知されるようにできる？」
  //   ・25こに なる 時刻は いまの 数から わかる・金のうんちを する 時刻は トレーニングセンターを 閉じる ときに 決めて ある（tc_app.js の st.pq）＝ 閉じて いる 間でも 先に iPhone に 入れて おける
  //   ・1回 たまる（する）ごとに 1回。開いた ことが ない 人・もう 25こ ある まま 閉じた とき（見た 後）は 出さない
  //   ・夜 11時〜朝 7時の 分は 朝 7時に（寝て いる 間に 鳴らさない）。設定の「トレーニングセンターのお知らせ」（src.html の notifyCard）で オフに できる
  //   ・通知オフの 人・アプリを 開いて いる 間は、アプリの 中の お知らせ（app_note.js の TengelNote：画面の 上）
  var NIGHT0 = 23, NIGHT1 = 7;
  function dayTime(ms) { if (window.__tcNoteNow > ms) return ms; var d = new Date(ms), h = d.getHours(); if (h >= NIGHT1 && h < NIGHT0) return ms; if (h >= NIGHT0) d.setDate(d.getDate() + 1); d.setHours(NIGHT1, 0, 0, 0); return d.getTime(); }
  var tcIsOpen = function () { return !!document.querySelector('#tcOv.on'); };
  // これから 来る もの・もう 来て いて まだ トレーニングセンターを 開いて いない もの。at＝この 端末の 時計の 時刻（番人の 時計との ずれを 直す）
  function tcDue() {
    var s = live() || jget(TK), out = []; if (!s || s.v !== 1) return out;
    var off = Date.now() - clockNow(), n = Math.max(0, Math.min(TK_MAX, Math.round(+s.stock || 0))), at = +s.stockAt;
    if (n < TK_MAX && isFinite(at) && at > 0) { var ft = at + Math.ceil((TK_MAX - n) / TK_STEP) * TK_EVERY; out.push({ id: 'tc-full', key: 'tc-full@' + ft, at: ft + off, title: '🥕 お世話トークンが' + TK_MAX + '個たまったよ', body: 'トレーニングセンターのお馬さんがお腹が減ってるよ！', name: 'お馬さんがお腹が減ってるよ！' }); }
    var g = (Array.isArray(s.pq) ? s.pq : []).filter(function (q) { return q && q.g && isFinite(+q.at); }).map(function (q) { return +q.at; }).sort(function (a, b) { return a - b; })[0];
    if (g) out.push({ id: 'tc-gold', key: 'tc-gold@' + g, at: g + off, title: '✨ トレーニングセンター', body: '何やらうんが良さそうだ！お馬さんの様子を見に行ってみよう', name: '何やらうんも良さそうだ！' });
    return out;
  }
  //   アプリの 中で もう 見せた もの（夜の 分を 夜の うちに 開いて 見た）は 入れない。朝 7時に 2つ 重なる ときは 1つに まとめる
  window.TCCareNotify = function () {
    var now = Date.now(), N = window.TengelNote;
    var a = tcDue().filter(function (x) { return !(N && N.seen(x.key)); }).map(function (x) { return { id: x.id, at: Math.round(dayTime(x.at)), title: x.title, body: x.body, race: '', name: x.name }; }).filter(function (x) { return x.at > now + 5000; });
    if (a.length === 2 && a[0].at === a[1].at) a = [{ id: a[0].id, at: a[0].at, title: '🥕 トレーニングセンター', body: a[0].name + a[1].name, race: '' }];
    return a.map(function (x) { return { id: x.id, at: x.at, title: x.title, body: x.body, race: '' }; });
  };
  window.TCNoteOpen = tcIsOpen;
  // アプリの 中の お知らせ（app_note.js）の もと：トレーニングセンター・作戦会議（まもなく発走）
  (window.__noteSrc = window.__noteSrc || []).push(function () {
    var on = window.__tcNoteOn !== false; if (tcIsOpen()) return [];                       // 開いて いる 間は 見えて いる
    return tcDue().map(function (x) { return { id: x.id, key: x.key, at: x.at, sysAt: dayTime(x.at), title: x.title, body: x.body, name: x.name, kind: 'tc', on: on, img: 'tc_icon_tc.webp', go: function () { if (!tcIsOpen()) open(); } }; });
  }, function () {
    // 作戦会議の「通知」が オン：選んだ 時間（20・15・10・8・5分前）・オフ：発走の 20分前から 1回（アプリの 中 だけ）
    var P = jget(PK), now = Date.now(), out = []; if (!P || !Array.isArray(P.races)) return out;
    P.races.forEach(function (r) {
      var s = planStart(r); if (!s || s <= now) return;
      var ms = (P.on ? r.notify || [] : [20]).map(function (m) { return s - (+m) * 60000; }).filter(isFinite).sort(function (a, b) { return a - b; }), past = ms.filter(function (a) { return a <= now; }).pop(), next = ms.filter(function (a) { return a > now; })[0];
      [past, next].forEach(function (a) {
        if (!a) return; var left = Math.max(1, Math.ceil((s - Math.max(a, now)) / 60000));
        out.push({ id: 'plan-' + r.id + '-' + Math.round((s - a) / 60000), key: 'plan-' + r.id + '@' + a, at: a, go: function () { if (tcIsOpen()) open({ plan: true }); else planOpen(null); }, title: 'まもなく発走！', body: (r.name || ((r.venue || '') + (r.r ? r.r + 'R' : '')) || 'レース') + '　' + r.time + ' 発走（あと' + left + '分）', kind: 'plan', on: !!P.on, img: 'tc_icon_oshi.webp' });
      });
    });
    return out;
  });
  // iPhone に 入れて ある お知らせを 入れ直す：トレーニングセンターを 開いた・閉じた・裏に まわった（tc_app.js の 'tengel:tcnote'）、アプリに もどった、開いて いる 間に 25こに なる 時刻が かわった（20秒ごとに 見る）
  var noteKey = '';
  function noteSync(force) {
    var k = JSON.stringify(window.TCCareNotify().map(function (x) { return [x.id, Math.round(x.at / 20000)]; })); if (!force && k === noteKey) return; noteKey = k;
    try { if (typeof window.syncNotify === 'function') window.syncNotify(); } catch (e) { /* なし */ }
  }
  document.addEventListener('tengel:tcnote', function () { noteSync(true); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) noteSync(true); });
  setInterval(function () { if (!document.hidden && tcIsOpen()) noteSync(false); }, 20000);
  // ---------- 第4.230版（まさちゃん 2026/11/26 22:46「紫四角の中のアイコンを、青四角のところに配置して、赤四角のアイコンを黄四角の位置に大きさいい感じに調整して入れられない？」）----------
  //   ・丸い ボタン 4つ（トレーニングセンター・推し馬・カードバトル・思い出フィギュア）は、下の タブの すぐ 上に 横 1列（#fabCol.rw：画面の 幅を 4つで 分ける・丸の 大きさは 幅で 決める）。
  //     前は 右はしに たて 1列（中身の カードの 右に かかって いた）。判定の 帯（#minibar）・保存の 帯・お知らせは 列の 上（--fabt：src.html の CSS）。
  //     main の 下の 余白＝列の 高さ ＋ 判定の 帯（いちばん 下まで 動かすと 最後の 中身が 帯の 上まで 上がる）
  //     23:16「大きさもう少し隙間なく入るようにして！後、白の背景いらないよ！前と同じでくり抜いてる感じでいい！推し馬の文字だけ小さく見えるから周りと合わせて！」：
  //     丸は 1つ ぶんの 幅の 80%（44〜80px）・うしろの 地は なし（中身の 上に うかぶ）・名前の 札は 4つとも 同じ 大きさ（1行の 推し馬は 字を 大きく：.l1）
  //   ・作戦会議の 札と「壁紙&ボード着せ替え」の ボタンは 上の 帯の 中（帯と いっしょに 動く：.dk）。23:23「結果待ちの下に作戦会議、ミッションの下に着せ替えボードのアイコン入れて！
  //     テンゲルデータは、テンゲルⅢの文字の下に入れて！全体的に大きさなど違和感なく揃えて！」：3段目に 作戦会議（結果待ちの 下）・着せ替え（ミッションの 下）、
  //     テンゲルデータの 札は 2段目の ロゴの 下（下の dockArea・dockPut）。23:21「作戦会議と、着せ替えは、判定のところ以外、単勝5連勝、記録、実測・回収、設定のところでも表示されるようにして！」：
  //     上の 帯の 中に 置いた ときは どの タブでも 出す。置けない 画面（広い 画面の 1段の 帯 など）は 前の 場所（レース情報の カードの 右上：判定タブ だけ）
  // ---------- 右下の 丸い ボタンの 列（#fabCol）：上から トレーニングセンター（#tcFab）→ 推し馬（#oshiFab：第4.165版）→ カードバトル（#cbFab：第4.176版・cb/cb_launch.js）→ 思い出フィギュア（#figFab：fig/fig_launch.js）。
  //            あとの 2つは TengelFab.add で 入れる。順（order）は 第4.176版（まさちゃん 2026/11/16 00:47）から：前は 推し馬 → トレーニングセンター → 思い出フィギュア ----------
  //   ・場所：下の タブの すぐ 上・右はし（画面に 固定）。11/10 09:45「右上の赤丸の場所にして！」で 上の 帯の すぐ 下に した（第4.138版）が、
  //     判定タブで 壁紙の 上の絵に 重なる → 11:32「アイコンが壁紙と重なってるから、右下に移動して！」で 右下へ（第4.139版）
  //   ・ボタン＝丸い 絵（66px まで：第4.176版から 画面に 合わせて 小さく する。下の fabFit）＋ その 下の 名前の 札（.fabl・2行）。押せる のは 絵と 札だけ（まわりの すきまは 下の 画面に とどく）
  //   ・名前の 字（11/10 09:57 まさちゃん「壁紙に合う文字で」「文字の太さや字体は自然に馴染むように」）：
  //     字体＝いまの 壁紙（着せ替え）の 本文の 字（--font-body：どの 壁紙でも かな と「思い出」が 入って いる。見出しの 字 --font-display は しぼって あって 漢字が ない）・
  //     太さ＝下の タブの 名前と 同じ 700・札の 色＝上の 帯と 同じ（地 --night・字 --night-ink・ふちの 線 --lamp）：壁紙を かえると 帯と いっしょに かわる。
  //     字だけ（札なし）だと 下の カードの 字と 重なって 読みにくい（ためした）ので、上の 帯の 丸い 札（結果待ち・ミッション）と 同じ 見た目の 小さい 札に のせる
  //   ・名前は 2行（「トレーニング／センター」「思い出／フィギュア」）：1行だと 札が 絵より 左へ 30px ほど 出る（列の はばを 絵と 同じに して 画面の 中身に かぶる 所を へらす）
  //   ・列の 下に かくれた ままに ならない ように：
  //     ページの いちばん 下の 中身＝main の 下の 余白を 列の 高さの ぶん 広げる（clear：さいごまで スクロール すると 中身が 列の 上まで 上がる）・
  //     判定タブの 下の 帯（#minibar：判定の 要点・押すと 結果へ）の ぶん、列は いつも 上に あけて おく（place：帯の 字を かくさない）。
  //       第4.168版（まさちゃん 2026/11/14 02:12「青四角の項目は、表示されるページは画面を上下にスライドしても、位置がずれずそこにいるようにして！」）：
  //       前は 帯が 出て いる あいだ だけ 上へ 上げて いた ＝ 画面を 上下に 動かして 帯が 出たり 消えたり する たびに 列が 上下に 動いて いた → どの タブでも いつも 同じ 所・
  //       第4.176版（まさちゃん 2026/11/16 01:15「この青四角下の空間気になる。大きさ調整して空間があかないようにして！」）：たてに 1列の ときは 列を 下の タブの すぐ 上まで 下げる
  //       （帯の 上に あけて いた 40px ほどの 空間を なくす）。帯は 列の 手前で 終わる ように 右を ちぢめる（--fabm：帯が 出ても 消えても 列は 動かない・帯の 字は かくれない）・
  //     買い目編集の「保存する」の 帯（.zsave.sticky：変更が ある あいだ 下に はりつく）は 右を ちぢめて 列の 手前で 終わる（--fabz）
  var MINI_B = 58, MINI_H = 40;            // 下の 帯（#minibar）：画面の 下からの 場所（src.html：bottom:calc(58px + var(--sab,0px))）・高さ（どの 壁紙でも 39.2px → 40。test_tc.py が 測る）
  function fabCol() {
    var c = document.getElementById('fabCol'); if (c) return c;
    var st = document.createElement('style'); st.id = 'fabColCss';
    // 第4.176版：ボタンが 4つに なった（カードバトルが 入った）。前の 大きさ（丸 66px）の まま たてに 4つ ならべると 352px で、どの iPhone でも 列の 上が 判定タブの 右上の
    //   「作戦会議」「壁紙&ボード着せ替え」に 重なる（アプリの 画面の 高さ＝iPhone の 高さ − 上の 時計の 帯。下は ホームバーの ぶん あける：390×844 の iPhone で、着せ替えの ボタンの 下から 使える 高さは 約240px）。
    //   → まさちゃん 2026/11/16 00:34「丸のアイコン組を少し小さくして！ピッタリ収まるようにできない？」：**たてに 4つの まま、丸の 大きさ（--fd）を 画面に 合わせて 決める**（下の fabFit：66px から 1px ずつ 小さく して、
    //     着せ替えの ボタンの 下に おさまる いちばん 大きい 大きさ。名前の 字・札も 丸に 合わせて 小さく なる）。丸を 36px に しても たてに おさまらない 画面（iPhone SE など）だけ 2列 × 2段（.g2：
    //     順の とおりに 左の 列の 上 → 下、右の 列の 上 → 下 ＝ 左：トレーニングセンター・推し馬／右：カードバトル・思い出フィギュア）
    //   → 01:15「この青四角下の空間気になる。大きさ調整して空間があかないようにして！」：列の 下を 下の タブの すぐ 上に して（下の place）、「壁紙&ボード着せ替え」の すぐ 下 〜 下の タブの すぐ 上 を
    //     4つで ぴったり うめる（丸は その ぶん 大きく なる：390×844 の iPhone で 46px → 53〜58px）。判定の 帯（#minibar）は 列の 手前で 終わる（右の あき --fabm：下の clear が 入れる）
    st.textContent = '#fabCol{position:fixed;right:4px;bottom:calc(69px + var(--sab,0px));z-index:29;display:flex;flex-direction:column;align-items:center;gap:2px;pointer-events:none;--fd:66px}'
      + '#fabCol.g2{display:grid;grid-template-rows:auto auto;grid-auto-flow:column;justify-items:center;align-items:start}'
      // 第4.230版：横 1列（.rw）＝ 画面の 幅を ボタンの 数で 分けて、まん中に 丸と 名前の 札。広い 画面は 480px まで（まん中に よせる）。うしろの 地は なし（前と 同じ：中身の 上に うかぶ）
      //   名前の 札は 4つとも 同じ 大きさ（2行の 札の 大きさ：--lf＝名前の 字の 大きさ）。1行の 名前（推し馬）は 字を 大きく して 札の まん中に（.l1）
      //   （まさちゃん 11/26 23:16「大きさもう少し隙間なく入るようにして！後、白の背景いらないよ！前と同じでくり抜いてる感じでいい！推し馬の文字だけ小さく見えるから周りと合わせて！」）
      + '#fabCol.rw{left:0;right:0;max-width:480px;margin:0 auto;flex-direction:row;align-items:flex-start;justify-content:space-evenly;gap:0;padding:0 4px;box-sizing:border-box;--lf:clamp(8px,calc(var(--fd) * .145),11.5px)}'
      + '#fabCol.rw>button{flex:1 1 0;min-width:0}'
      + '#fabCol.rw .fabl{font-size:var(--lf);padding:calc(var(--lf) * .2) calc(var(--lf) * .5) calc(var(--lf) * .26);min-width:calc(var(--lf) * 7 + 2px);min-height:calc(var(--lf) * 2.78 + 2px);max-width:100%}'
      + '#fabCol.rw .fabl.l1{display:flex;align-items:center;justify-content:center;font-size:calc(var(--lf) * 1.25);line-height:1.1}'
      // 第4.222版：ボタンごとに 重なりの 順（z-index：下の fabZ が 入れる）。下の 段の ボタンほど 前 ＝ 丸の 右上の 札（数・🔔）は 上の ボタンの 名前の 札より 前に 出る
      + '#fabCol>button{position:relative;pointer-events:none;display:flex;flex-direction:column;align-items:center;border:0;padding:0;margin:0;background:none;color:inherit;-webkit-tap-highlight-color:transparent;transition:transform .15s}'
      + '#fabCol>button:active{transform:scale(.94)}#fabCol>button:disabled{opacity:.7}'
      + '#fabCol .fabi{pointer-events:auto;cursor:pointer;display:block;width:var(--fd);height:var(--fd);border-radius:50%;filter:drop-shadow(0 3px 5px rgba(0,0,0,.35))}'
      + '#fabCol .fabi img{width:100%;height:100%;display:block;pointer-events:none}'
      + '#fabCol .fabt{display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:50%;box-sizing:border-box;border:4px solid;font:400 12px/1.15 var(--font-display,sans-serif);font-size:calc(var(--fd) * .182);text-align:center}'
      + '#fabCol .fabl{pointer-events:auto;cursor:pointer;position:relative;display:block;box-sizing:border-box;min-width:calc(var(--fd) - 2px);margin-top:-8px;padding:.2em .6em .26em;border-radius:9px;border:1px solid var(--lamp);background:var(--night);color:var(--night-ink);'
      + 'font-family:var(--font-body);font-weight:700;font-size:clamp(7px,calc(var(--fd) * .144),9.5px);line-height:1.16;letter-spacing:-.01em;text-align:center;white-space:pre;box-shadow:0 1px 3px rgba(0,0,0,.25)}'
      // 第4.221版：丸の 右上の 小さい 札（fabMark）。.fabc＝数（.tk お世話トークン：金の コイン・.qt 調査隊切符：切符の 赤茶・.z 0）・.fabb＝🔔（推し馬：作戦会議の お知らせ）。
      //   丸の 中（.fabi）に 置く ＝ 押せる 所・列の 並びは かわらない（押すと 丸が 押される）。大きさは 丸に 合わせる（小さい 丸でも 字は 10.5px より 小さく しない）。
      //   右へ はみ出すのは 3px まで（列は 画面の 右はしから 4px：名前の 札が 丸より せまい とき 丸の 右はしが 列の 右はし ＝ それ より 出すと 画面の 外へ 切れる）
      + '#fabCol .fabi{position:relative}'
      + '#fabCol .fabc{position:absolute;top:calc(var(--fd) * -.05);right:max(-3px,calc(var(--fd) * -.06));z-index:1;box-sizing:border-box;display:flex;align-items:center;justify-content:center;min-width:max(18px,calc(var(--fd) * .36));height:max(18px,calc(var(--fd) * .36));'
      + 'padding:0 max(4px,calc(var(--fd) * .07));border-radius:999px;border:1.5px solid #fff;font-family:var(--font-body,sans-serif);font-weight:800;font-size:max(10.5px,calc(var(--fd) * .215));line-height:1;font-variant-numeric:tabular-nums;letter-spacing:-.02em;white-space:nowrap;'
      + 'box-shadow:0 1px 2px rgba(0,0,0,.4);pointer-events:none}'
      + '#fabCol .fabc[hidden],#fabCol .fabb[hidden]{display:none}'
      + '#fabCol .fabc.tk{background:linear-gradient(#fff0b0,#f0c04a 55%,#d99a1e);color:#5b3412;border-color:#fffbe8}'
      + '#fabCol .fabc.qt{background:linear-gradient(#c2483a,#7a2018);color:#ffe7a6;border-color:#f6d77e}'
      + '#fabCol .fabc.z{filter:grayscale(.8)}'
      + '#fabCol .fabb{position:absolute;top:calc(var(--fd) * -.07);right:max(-3px,calc(var(--fd) * -.06));z-index:1;box-sizing:border-box;display:flex;align-items:center;justify-content:center;width:max(19px,calc(var(--fd) * .4));height:max(19px,calc(var(--fd) * .4));'
      + 'border-radius:50%;border:1.5px solid #fff;background:#e0245e;font-size:max(10.5px,calc(var(--fd) * .23));line-height:1;box-shadow:0 1px 2px rgba(0,0,0,.4);pointer-events:none;transform-origin:50% 12%;animation:fabRing 2.6s ease-in-out infinite}'
      + '@keyframes fabRing{0%,64%,100%{transform:rotate(0)}68%{transform:rotate(15deg)}74%{transform:rotate(-13deg)}80%{transform:rotate(9deg)}86%{transform:rotate(-5deg)}92%{transform:rotate(2deg)}}'
      + '@media (prefers-reduced-motion:reduce){#fabCol .fabb{animation:none}}'
      + '.zsave.sticky{margin-right:var(--fabz,0px)}'
      + '#minibar{padding-right:var(--fabm,12px)}'       // 判定の 帯：右の あき（もとは 12px）を 列の 手前まで 広げる ＝ 帯（まん中に よせた 丸い 札）は 列に かからない。字が 入らない ぶんは「…」
      // ちぢめた とき（.fabn：下の clear が つける）は 少し つめる（左の あき 12 → 6px・中の すきま 10 → 6px・字 13 → 12px）：そのままだと A層・B層の 2本の ゾーン
      //   （「8R 第1 中穴→人気・第2 人気→大穴」）が 幅 390px の iPhone で 20〜29px 入らず「…」に なる（測った：30この 壁紙 ぜんぶ）→ つめると 幅 375・390・402・430px とも 入る
      + '#minibar.fabn{padding-left:6px}#minibar.fabn button{gap:6px;padding:7px 5px 7px 6px;font-size:12px}#minibar.fabn .go{padding-right:4px}'
      // 第4.240版：字を 打って いる あいだ・記録を 開いて いる あいだは 列を 消す（html.fabhide：下の fabHideNow が つける）。すっと うすく なって 押せなく なる。
      //   場所・大きさは そのまま（上の 帯・お知らせの 場所も かわらない ＝ 消えても 出ても まわりは 動かない）
      + '#fabCol{transition:opacity .18s ease,visibility .18s}html.fabhide #fabCol{opacity:0;visibility:hidden}'
      + '@media (prefers-reduced-motion:reduce){#fabCol{transition:none}}';
    document.head.appendChild(st);
    c = document.createElement('div'); c.id = 'fabCol'; c.className = 'rw'; document.body.appendChild(c);      // 第4.230版：横 1列
    fabHideInit();                                                          // 第4.240版
    // 場所：列の 下は 2とおり（どちらに するかは fabFit が 決める。どちらも 帯が 出ても 消えても・どの タブでも・画面を 上下に 動かしても 動かない）
    //   ・たてに 1列（_b1：第4.176版）：下の タブの すぐ 上（FAB_B）。下の タブの 高さは 壁紙で 61〜69px と かわる ので 測る
    //   ・2列 × 2段（_b2：たての 短い 画面。第4.168版の 場所の まま）：判定タブの 下の 帯（#minibar）が 出る 所の すぐ 上（6px）。帯は 画面の 下から MINI_B（＋下の 安全な 余白 --sab）の 所に
    //     高さ MINI_H で 出る。帯が それより 上まで 来た とき（字を 大きく して いる など）だけ、その ぶん 上へ（_min：もどさない ＝ 行ったり 来たり しない）。かたまりが 広い ので 帯は ちぢめない
    //   下の タブが ない 画面（横に 広い 画面）は 画面の 下から 10px
    var place = function () {
      var tb = document.querySelector('.tabbar'), r = tb ? tb.getBoundingClientRect() : null;
      var h = r && r.height && getComputedStyle(tb).display !== 'none' ? r.height : 0;
      var mb = document.getElementById('minibar'), q = mb && !mb.hidden ? mb.getBoundingClientRect() : null;
      if (q && q.height) c._min = Math.max(c._min || 0, window.innerHeight - q.top + 6);
      var wide = 'calc(10px + env(safe-area-inset-bottom))';
      // 下の タブの 高さの うち、下の 安全な 余白（--sab：タブの 下の あき）の ぶんは CSS に まかせる ＝ アプリが あとから 余白を 知らせて も そのまま ついて いく
      var pad = h ? parseFloat(getComputedStyle(tb).paddingBottom) || 0 : 0;
      c._b1 = h ? 'calc(' + (Math.round((window.innerHeight - r.top - pad + FAB_B) * 10) / 10) + 'px + var(--sab,0px))' : wide;
      c._b2 = h ? 'max(calc(' + (MINI_B + MINI_H + 6) + 'px + var(--sab,0px)),' + (c._min || 0).toFixed(2) + 'px)' : wide;
      var b = c.classList.contains('g2') ? c._b2 : c._b1; if (c.style.bottom !== b) c.style.bottom = b;
      fitAsk();
    };
    place(); window.addEventListener('resize', place); setTimeout(place, 400); setTimeout(place, 1500);
    fitHold(2000);                                                          // はじめの 2秒：壁紙の 字が 読める まで 上の 帯の 高さが 動く → 落ち着いて から 決め直す
    try { if (window.ResizeObserver) { var ro = new ResizeObserver(place), tb = document.querySelector('.tabbar'), mb = document.getElementById('minibar'); ro.observe(c); if (tb) { try { ro.observe(tb, { box: 'border-box' }); } catch (e2) { ro.observe(tb); } } if (mb) ro.observe(mb); } } catch (e) { /* なし */ }      // 下の タブ：下の あき（余白）が かわった ときも 知る（border-box）
    try { var mb2 = document.getElementById('minibar'); if (mb2 && window.MutationObserver) new MutationObserver(place).observe(mb2, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] }); } catch (e) { /* なし */ }
    return c;
  }
  // 丸の 大きさを 決める（第4.176版）：判定タブの 右上の「壁紙&ボード着せ替え」の ボタンの すぐ 下（FD_PAD）から 列の 下（下の タブの すぐ 上）まで を、4つで ぴったり うめる
  //   ＝ おさまる いちばん 大きい 丸（もとの 大きさ 66px まで・36px から。名前の 字・札も 丸に 合わせて かわる）。高さは じっさいに ならべて 測る（名前が 1行・2行の ボタンが ある ので 計算 しない）。
  //   ・着せ替えの ボタンの 下の 場所（_kb）：判定タブが 出て いる ときに 測って 覚える（ほかの タブでは ボタンは かくれて いる → 覚えた 場所を 使う ＝ どの タブでも 同じ 大きさ）。
  //     壁紙で かわる（上の 帯と 上の絵が 高い 壁紙ほど 下）ので、壁紙を かえると 丸の 大きさも 少し かわる。まだ 測って いない あいだは、いちばん 下に 来る 壁紙（星座）の 場所：
  //     画面の 幅 375px で 上から 409px・幅が 1px 広い ごとに 0.44px 下（測った 数：幅 320→384.5・375→407.5・390→414.5・402→420.5・414→425.5・430→431.5・440→435.5）
  //   ・36px でも たてに おさまらない 画面（iPhone SE で 壁紙の 上の絵が ある とき など）は 2列 × 2段（.g2：場所は 判定の 帯の 上＝_b2）で 同じ ように さがす
  //   ・壁紙を かえた すぐ あと・はじめ は 決め直さない（fitHold）：新しい 字が 読める まで 上の 帯が いっとき 高く なって、着せ替えの ボタンも 0.15秒 ほど 30px 下へ 行く
  //     （ためした：それを 拾うと 丸が いっとき 小さく なる）→ 落ち着いて から 1回 だけ 決め直す
  var FD_MAX = 66, FD_MIN = 36, FD_PAD = 4, FAB_B = 4, holdUntil = 0, holdT = 0;
  var FD_ROW = [44, 80], ROW_MAX = 480, FD_SLOT = 0.8;                   // 第4.230版：横 1列の 丸の 大きさ（いちばん 小さい・大きい・1つ ぶんの 幅に たいする 割合）・列の 幅の 上限
  function fabFit(c) {
    var n = c.children.length; if (!n) return;
    var root = document.documentElement, vw = root.clientWidth || window.innerWidth, cr = c.getBoundingClientRect();
    if (!(cr.width > 0 && cr.height > 0)) return;                          // 列が 出て いない（かくして いる）：出た ときに 決める
    if (c.classList.contains('rw')) {                                      // 第4.230版：横 1列 ＝ 1つ ぶんの 幅の 80%（44〜80px：すきまを 小さく）。下は 下の タブの すぐ 上
      var rk = ['rw', n, vw, window.innerHeight, c._b1].join(':'); if (c._fit === rk) return;
      var slot = (Math.min(vw, ROW_MAX) - 8) / n, dr = Math.max(FD_ROW[0], Math.min(FD_ROW[1], Math.floor(slot * FD_SLOT)));
      fabZ(c); if (c._b1 && c.style.bottom !== c._b1) c.style.bottom = c._b1;
      c.style.setProperty('--fd', dr + 'px'); c._fit = rk; return;
    }
    var kr = null;
    [kiseB, rvB].forEach(function (e) { var r = e && !e.hidden ? e.getBoundingClientRect() : null; if (r && r.height > 0 && r.bottom > 0 && (!kr || r.bottom > kr.bottom)) kr = r; });      // 第4.242版：テロップも
    if (kr) c._kb = Math.round(kr.bottom * 2) / 2;
    var top = (c._kb || 409 + 0.44 * (vw - 375)) + FD_PAD;                 // 列の 上は ここより 下
    var key = [n, vw, window.innerHeight, top, c._b1, c._b2, Math.round(cr.bottom * 2) / 2].join(':'); if (c._fit === key) return;
    var set = function (d, g2) {
      c.classList.toggle('g2', !!g2); fabZ(c); var b = g2 ? c._b2 : c._b1; if (b && c.style.bottom !== b) c.style.bottom = b;
      c.style.setProperty('--fd', d + 'px'); return c.getBoundingClientRect().top;
    };
    var d;
    var done = function () { c._fit = [n, vw, window.innerHeight, top, c._b1, c._b2, Math.round(c.getBoundingClientRect().bottom * 2) / 2].join(':'); };      // 決めた あとの 列の 下も 覚える（下の 余白が かわったら 決め直す）
    for (d = FD_MAX; d >= FD_MIN; d--) if (set(d, false) >= top) return done();
    for (d = FD_MAX; d >= FD_MIN; d--) if (set(d, true) >= top) return done();
    set(FD_MIN, true); done();
  }
  // 第4.222版（まさちゃん 2026/11/25 14:39「推し馬の通知のベルがトレーニングセンターの文字の下に隠れてるから前に出てくるようにして！」）：ボタンの 重なりの 順（z-index）。
  //   画面で 下の 段の ボタンほど 前 ＝ 丸の 右上の 札（数・🔔：丸より 上へ 少し 出る）は、すぐ 上の 段の ボタンの 名前の 札より 前に 出る。
  //   前は 入れた 順（推し馬 → トレーニングセンター → …）で 重なって いて、推し馬の 🔔 が 上の トレーニングセンターの 名前の 札（2行）の 下に 2〜3px かくれて いた。
  //   段：たて 1列は 並びの 順（order）の とおり・2列 × 2段（.g2：左の 列の 上 → 下、右の 列の 上 → 下）は 並びの 順の 2で 割った あまり
  //   （2列 × 2段 では 推し馬の 🔔 が 右上の カードバトルの 名前の 札にも 少し かかる ＝ 下の 段を 前に する）
  function fabZ(c) {
    var g2 = c.classList.contains('g2');
    [].slice.call(c.children).map(function (b, k) { return [+b.style.order || 0, k, b]; }).sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; })
      .forEach(function (x, i) { var z = String((g2 ? i % 2 : i) + 1); if (x[2].style.zIndex !== z) x[2].style.zIndex = z; });
  }
  // 大きさを 決め直して ほしい（場所が かわった・着せ替えの ボタンを 置いた）：ふだんは すぐ。fitHold の あいだは おわって から 1回
  function fitAsk() {
    var c = document.getElementById('fabCol'); if (!c) return;
    clearTimeout(holdT); holdT = 0;
    var left = holdUntil - Date.now();
    if (c._fit && left > 0) { holdT = setTimeout(fitAsk, left + 40); return; }
    fabFit(c); clear();
  }
  function fitHold(ms) { holdUntil = Math.max(holdUntil, Date.now() + ms); fitAsk(); }
  // 列の 下に かくれた ままに ならない ように：main の 下の 余白（列の 高さの ぶん）・保存の 帯の 右の あき
  //   余白は 列の いまの 場所（下の 帯の すぐ 上：いつも 同じ）で 数える
  var GAP = 6;
  function clear() {
    var c = document.getElementById('fabCol'); if (!c) return;
    var r = c.getBoundingClientRect(), root = document.documentElement, mn = document.querySelector('main'), vh = window.innerHeight, vw = root.clientWidth || window.innerWidth;
    var on = r.height > 0, rw = c.classList.contains('rw');
    var fz = on && !rw ? Math.max(0, Math.ceil(vw - 16 - 17 - r.left + GAP)) : 0;                // 保存の 帯（カードの 中：右はし＝画面の 右から 16＋17）を ちぢめる はば（第4.230版：横 1列は ちぢめない）
    if (root.style.getPropertyValue('--fabz') !== fz + 'px') root.style.setProperty('--fabz', fz + 'px');
    var fm = on && !rw && !c.classList.contains('g2') ? Math.max(12, Math.ceil(vw - r.left + GAP)) : 12;      // 判定の 帯（#minibar）の 右の あき：たてに 1列の とき、列の 手前（6px）で 終わる。2列 × 2段・横 1列は もとの まま
    if (root.style.getPropertyValue('--fabm') !== fm + 'px') root.style.setProperty('--fabm', fm + 'px');
    var mbar = document.getElementById('minibar'); if (mbar && mbar.classList.contains('fabn') !== (fm > 12)) mbar.classList.toggle('fabn', fm > 12);
    // 第4.230版：--fabt＝横 1列の 上の はし（画面の 下から）＋ 6px。判定の 帯・保存の 帯・お知らせは その 上（src.html の CSS：max(いつもの 場所, --fabt)）
    var ft = on && rw ? Math.ceil(vh - r.top + 6) + 'px' : '';
    if (root.style.getPropertyValue('--fabt') !== ft) { if (ft) root.style.setProperty('--fabt', ft); else root.style.removeProperty('--fabt'); try { window.dispatchEvent(new Event('tengel:fab')); } catch (e) { /* なし */ } }
    // main の 下の 余白：列の 高さ（横 1列は ＋ 判定の 帯の 高さ：帯が 出て いても 最後の 中身が 帯の 上まで 上がる）
    if (mn) { var pb = on ? Math.ceil(vh - r.top + GAP + 2 + (rw ? MINI_H + GAP : 0)) + 'px' : ''; if (mn.style.paddingBottom !== pb) mn.style.paddingBottom = pb; }      // 第4.168版：列は 動かない ので、いまの 場所を そのまま 測る
  }
  // ボタンを 1つ 足す：o＝{ id, order（上からの 順）, name（下に 出す 名前：行ごと）, aria, img（絵）, fb（絵が ない ときの 丸：[字, 地, ふち, 字の 色]）, tap }
  function fabAdd(o) {
    var old = document.getElementById(o.id); if (old) return old;
    var b = document.createElement('button'); b.type = 'button'; b.id = o.id; b.style.order = String(o.order || 0); b.setAttribute('aria-label', o.aria || o.name.join(''));
    var i = document.createElement('span'); i.className = 'fabi';
    var im = new Image(); im.alt = '';
    im.onerror = function () {   // 絵が ない（CI など）：字の 丸
      var t = document.createElement('span'); t.className = 'fabt'; t.style.cssText = 'background:' + o.fb[1] + ';border-color:' + o.fb[2] + ';color:' + o.fb[3]; t.textContent = o.fb[0]; im.replaceWith(t);
    };
    im.src = o.img; i.appendChild(im); b.appendChild(i);
    var l = document.createElement('span'); l.className = 'fabl' + (o.name.length === 1 ? ' l1' : ''); l.textContent = o.name.join('\n'); b.appendChild(l);      // 第4.230版：1行の 名前（.l1）
    b.addEventListener('click', function () { if (!b.disabled) o.tap(); });
    var c = fabCol(); c.appendChild(b); fabZ(c); c._fit = ''; fabFit(c); clear();      // ボタンが ふえた：重なりの 順・大きさを 決め直す
    return b;
  }
  // 第4.221版：丸の 右上の 小さい 札を 出す・かえる・かくす（b＝ボタン・cls＝'fabc tk' など：はじめの 名前で 1つ・text＝字。null なら かくす）。
  //   字は 読み上げない（aria-hidden：ボタンの aria-label に 入れる）
  function fabMark(b, cls, text) {
    var i = b && b.querySelector('.fabi'); if (!i) return null;
    var m = i.querySelector('.' + cls.split(' ')[0]);
    if (text == null) { if (m && !m.hidden) m.hidden = true; return m; }
    if (!m) { m = document.createElement('span'); m.setAttribute('aria-hidden', 'true'); i.appendChild(m); }
    if (m.className !== cls) m.className = cls;
    if (m.textContent !== text) m.textContent = text;
    if (m.hidden) m.hidden = false;
    return m;
  }
  // 第4.240版（まさちゃん 2026/11/28 20:51「紫四角のアイコン達、結果を打ち込むときや、レースの記録を行う時は表示されなくできる？」）：
  //   丸い ボタンの 列を 消す とき（html.fabhide）＝
  //   ① 字・数字を 打って いる あいだ：字・数字の 欄に 入って いる（どの タブでも：判定の 入力・単勝5連勝の 結果・記録の 金額・作戦会議 など。テンキー・かなキーボードの ときも）
  //   ② 記録タブで 記録を 開いて いる あいだ（結果・金額を 入れる 所：.ledit。予約した レースの 結果も ここ）
  //   欄から 出る・記録を 閉じる・ほかの タブへ 行く と もどる。
  //   ・欄から 欄へ 移る（テンキーの「次へ」・キーボードの ▲▼）ときは 0.08秒 待って から 決める（いっしゅん 出て また 消える を しない）
  //   ・消して いる あいだは 0.4秒ごとにも 見直す（欄が 窓ごと 消えた とき など、知らせが 来なくても もどる）
  //   ・見えて いない 欄（閉じた 窓の 中に のこった フォーカス）・読む だけの 欄（書き出しの 字）・選ぶ だけの 欄（select）は 数えない
  var TYPE_IN = /^(text|search|number|tel|email|url|password|date|time|datetime-local|month|week)$/, hideT = 0, hideP = 0, hideOn = false;
  function typing(a) {
    if (!a || a === document.body || a === document.documentElement || !a.tagName) return false;
    var ok = a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && TYPE_IN.test(String(a.type || 'text').toLowerCase())) || !!a.isContentEditable;
    return ok && !a.readOnly && !a.disabled && a.getClientRects().length > 0 && getComputedStyle(a).visibility !== 'hidden';
  }
  function editing() {
    var v = document.getElementById('v-rec'); if (!v || v.hidden) return false;
    var e = v.querySelector('.ledit'); return !!(e && e.getClientRects().length);
  }
  function fabHideNow() {
    clearTimeout(hideT); hideT = 0;
    var on = typing(document.activeElement) || editing(), root = document.documentElement;
    if (root.classList.contains('fabhide') !== on) root.classList.toggle('fabhide', on);
    if (on && !hideP) hideP = setInterval(function () { if (!hideT) fabHideNow(); }, 400);      // 待って いる（0.08秒）ときは 待つ ほうを 先に
    else if (!on && hideP) { clearInterval(hideP); hideP = 0; }
    return on;
  }
  function fabHideAsk(ms) { clearTimeout(hideT); hideT = setTimeout(fabHideNow, ms || 0); }
  function fabHideInit() {
    if (hideOn) return; hideOn = true;
    document.addEventListener('focusin', function () { fabHideAsk(0); }, true);
    document.addEventListener('focusout', function () { fabHideAsk(80); }, true);
    document.addEventListener('tengel:tab', function () { fabHideAsk(0); });
    try { var rl = document.getElementById('recList'); if (rl && window.MutationObserver) new MutationObserver(function () { fabHideAsk(0); }).observe(rl, { childList: true, subtree: true }); } catch (e) { /* なし */ }
    fabHideNow();
  }
  window.TengelFab = { add: fabAdd, mark: fabMark, busy: function () { return !!holdT; }, hidden: fabHideNow };      // busy：大きさを 決め直すのを 待って いる（テストが 落ち着くのを 待つ ため）・hidden：いま 消す か（第4.240版）
  var fab = null, loading = null;
  // 第4.140版：alert() は アプリの 中で 出ない → 画面の お知らせ（下の 黒い 札）
  function note(m) { try { var t = document.getElementById('toast'); if (t) { t.textContent = m; t.hidden = false; clearTimeout(t._tc); t._tc = setTimeout(function () { t.hidden = true; }, 4200); } } catch (e) { /* なし */ } }
  function load() {
    if (window.TCApp) return Promise.resolve();
    if (!loading) loading = new Promise(function (ok, ng) { var s = document.createElement('script'); s.src = 'tc_bundle.js'; s.onload = function () { ok(); }; s.onerror = function () { loading = null; ng(new Error('load')); }; document.head.appendChild(s); });
    return loading;
  }
  // 第4.211版（抜け穴を ふさぐ）：トレーニングセンターの 時刻は 時計の 番人（TengelClock：tc_app.js の wallNow）。アプリを 開いた すぐ あと は 番人が まだ iPhone の 時計を
  //   たしかめて いない（その 間 だけ iPhone の 時計の まま）→ たしかめ おわって から 開く・ごほうびを わたす（ふつうは 一瞬。返事が ない ときも 1.5秒で 先へ）
  function clockReady() {
    try {
      var c = window.TengelClock; if (!c || !c.ready || typeof c.ready.then !== 'function') return Promise.resolve();
      return new Promise(function (ok) { var done = false, go = function () { if (!done) { done = true; ok(); } }; c.ready.then(go, go); setTimeout(go, 1500); });
    } catch (e) { return Promise.resolve(); }
  }
  function open(opt) {
    if (fab) fab.disabled = true;
    return clockReady().then(load).then(function () { return window.TCApp.open(opt); }).catch(function () { note('トレーニングセンターを読みこめなかったよ。もう一度押してね'); }).then(function () { if (fab) fab.disabled = false; });
  }
  window.TCOpen = open;
  // 第4.212版：馬カードバトルの ごほうびの お世話トークン（第4.176版の window.TCGift）は なくした（まさちゃん 2026/11/23 10:19：勝った ときの お世話トークンは 廃止）
  // ---------- 作戦会議の 入口：判定タブの「レース情報」の カードの 右上（第4.160版・まさちゃん 11/12 14:58「作戦会議は、1番左の項目判定のページでも開けるようにして！アイコンは右上に設置して！」）----------
  //   ・絵は トレーニングセンターの 作戦会議の 札と 同じ（tc_icon_plan.webp：500×200 の 中に 札が 468×141）。絵の 大きさ 118×47 ＝ 見える 札 110×33・押せる 所は 絵 ぜんぶ（高さ 47）
  //   ・場所（第4.165版・11/13 13:55「赤枠の作戦会議のアイコンを青四角のあたりに設置して！」）＝ カードの 右上の かど：
  //       見える 札の 上は カードの 上の ふちより 5px 上・右は カードの 右はしより 11px 外（画面の 右はしから 5px は あける ＝ 右下の 丸い ボタンの 列と 同じ ぐらい）
  //       → 見出しの 右（もと 札が いた 所）が あく（そこへ「壁紙&ボード着せ替え」の ボタン）
  //     画面の 上の 帯の 右上は「説明書」「ミッション」で いっぱい。帯の すぐ 下に うかべると 壁紙の 上の絵に 重なる（11/10 11:32「アイコンが壁紙と重なってるから」）
  //       → カードの すぐ 上の もの（壁紙の 上の絵・単勝5連勝の お知らせ）から 6px は あける（あかない ぶんは 上へ はみ出さない）
  //     壁紙で カードの かどの 丸みや 字が かわる ので、場所は 測って 決める（planPlace：壁紙を かえた とき・字が 読めた とき・画面の 大きさが かわった とき・データの 行が かわった とき）
  //   ・押すと tc_bundle.js を 読んで TCPlan.open(#planHost)。#planHost＝画面 いっぱいの 入れ物（うしろは 判定タブの まま・「とじる」で そのまま 判定タブに もどる）
  //     入れ物は いつも 置いた まま（作戦会議が 閉じて いる 間は 何も 出ない・指も とどかない：pointer-events:none）。作戦会議の 幕は 自分で 指を 受ける
  //   ・開いて いる 間、うしろの 判定タブは 動かさない（幕や 見出しを なぞっても スクロール しない・中身が 短くて スクロール しない ときも）
  //   ・第4.168版（まさちゃん 2026/11/14 02:12「青四角の項目は、表示されるページは画面を上下にスライドしても、位置がずれずそこにいるようにして！」）：
  //     札と「壁紙&ボード着せ替え」の ボタンは 画面に 止める（position:fixed）。前は カードの 中（position:absolute）＝ 画面を 上へ 動かすと カードと いっしょに 流れて 行った。
  //       場所＝ページを いちばん 上に した ときの 場所（カードの 右上の かど：今までと 同じ 見え方）。画面を 動かしても そこに いる（下の 中身は ボタンの 下を 通る）
  //       ボタンは body の 下に 置く（カードや その 親に transform・filter・backdrop-filter が つくと fixed が そこを 基準に して しまう ので、どの 壁紙でも 画面が 基準に なる 所へ）
  //       判定タブ いがいでは 出さない（#v-judge の hidden を 見張る：dockSync）。重なり（z-index 28）＝上の 帯（20）・下の 帯（25）より 上／丸い ボタンの 列（29）・下の タブ（30）・幕（45〜）より 下
  // ---------- 「壁紙&ボード着せ替え」の ボタン（第4.165版・11/13 13:55「黄丸のところに、タップすると壁紙や結果ボードカスタムのところに飛べるアイコン設置して！」
  //            → 14:16「何か変だから、2枚目のアイコンにして、作戦会議のすぐ下に設置してみて！あと下にテロップ入れて！壁紙&ボード着せ替え、って！」）----------
  //   ・絵＝横長の カプセル（tc_icon_kise2.webp：よこ÷たて 2.78）幅 100px・高さ 36px。その 下に 名前の 札「壁紙&ボード着せ替え」（右下の 丸い ボタンの 名前の 札と 同じ 見た目：
  //     いまの 壁紙の 本文の 字・太さ 700・地と 字と 線は 上の 帯と 同じ 色）。札は カプセルの 下の ふちに 3px 重ねる
  //   ・場所＝作戦会議の 札の すぐ 下（3px）・まん中を そろえる（ボタンの 幅は 作戦会議の 見える 札と 同じ 110px ＝ 右はしも 同じ）
  //   ・データの 切りかえ（#slotJudge › .slotbar：折り返す 並び）の 1行めは ボタンと 同じ 高さに 来る ので、ボタンの 手前（4px）で 折り返させる：
  //     ボタンに かかる さいしょの チップの 前に、1行めの のこりを うめる すきまの 部品（.kisesp）を はさむ ＝ その チップから 次の 行へ（2行め からは カードの 幅 いっぱい）。
  //     2行めも ボタンの 高さに かかる とき（見出しが ない など）は、データの 行 ぜんぶの 右を あける（#slotJudge の padding-right）＝ どの 壁紙・どの データの 名前でも 重ならない
  //     データの 行は アプリが 作り直す（中身を 入れかえる）ので、かわる たびに はさみ直す（自分で はさむ 間は 見張りを 止める ＝ ぐるぐる 回らない）
  //   ・押すと 設定タブへ 移って「着せ替え」（#setKisekae：壁紙を えらぶ 所）を 上の 帯の すぐ 下に 出す（その すぐ 下の カードが「結果ボードカスタム」#setBoard）
  //     「着せ替え」の カードの 右上に「結果ボードカスタムへ↓」の 小さい 札（#kiseJump）→ 押すと「結果ボードカスタム」を 上の 帯の すぐ 下に 出す（壁紙が たくさん 並んで いて 遠い ので）
  var PLAN_W = 118, PLAN_H = 47, PLAN_INK = [16 / 500, 30 / 200, 483 / 500, 170 / 200];      // 絵の 中の 札の 場所（左・上・右・下：割合）
  var PLAN_UP = 5, PLAN_OVER = 11, PLAN_EDGE = 5, PLAN_CLEAR = 6;     // 上へ はみ出す 長さ・右へ はみ出す 長さ・画面の 右はしから あける 長さ・すぐ 上の ものから あける 長さ
  var KISE_BOX = 110, KISE_W = 100, KISE_AR = 2047 / 736, KISE_H = Math.round(KISE_W / KISE_AR);      // ボタンの 幅（作戦会議の 見える 札と 同じ）・カプセルの 幅・絵の よこ÷たて（kisekae/tc/kise_asset.py が 出す 数）・高さ 36
  var KISE_UNDER = 3, KISE_LAP = 3, KISE_GAP = 4, KISE_NAME = '壁紙&ボード着せ替え';      // 作戦会議の 札の 下から あける 長さ・名前の 札が カプセルに 重なる 長さ・チップから あける 長さ
  // 第4.242版（まさちゃん 2026/11/29 00:49「作戦会議のしたに、壁紙&ボード着せ替え、みたいなバナーでやりたいレースを予約！、みたいな感じで、バナーつけて！文章は任せる！」・
  //   00:52「作戦会議のバナーは、一枚目の画像の壁紙着せ替えのアイコンの下のテロップと同じ感じでいいからね！」）：
  //   「やりたいレースを予約！」の テロップ（#rvBtn）＝着せ替えの 名前の 札（.kisel）と 同じ 形・字・色。作戦会議の 見える 札の すぐ 下（まん中を そろえる）。
  //   押すと 作戦会議の「やりたいレースを予約」の 入力（TCPlan.open の add）。上の 帯の 中（iPhone）は 着せ替えの 名前の 札と 同じ 高さ（作戦会議の 札に かからない ときは）／
  //   カードの 右上の とき（iPad など）は 作戦会議の 札と 着せ替えの あいだ（着せ替えは その ぶん 下）。小さい ので 押せる 所は まわりに 少し 広げる（::after）
  var RV_NAME = 'やりたいレースを予約！', RV_UNDER = 3, RV_GAP = 4, rvB = null;
  // 第4.244版（まさちゃん 2026/11/29 10:20「作戦会議のアイコンとテロップと、着せ替えのアイコンとテロップ、高さ合わせて自然に見えるようにして！」）：上の 帯の 中（iPhone）の とき
  //   ・見える 札（作戦会議）と 見える カプセル（着せ替え）の 上と 下を そろえる。カプセルの 絵（tc_icon_kise2.webp）は まわりに 4px の すき通しが ある（kisekae/tc/kise_asset.py の PAD：
  //     見える カプセルは 絵の たての 4/163〜159/163）＝ 見える 高さ 34.2px（× k）。作戦会議の 見える 札（絵の たての 30/200〜170/200）は 32.9px（× k）で 少し 低かった →
  //     札の 絵を PLAN_PK 倍（1.04：--pk ＝ k × PLAN_PK）に して、見える 札の まん中を カプセルの まん中に（＝ 見える 上と 下が そろう）
  //   ・テロップ（やりたいレースを予約！）の 上と 下を 着せ替えの 名前の 札に そろえる。前は 作戦会議の 札に かからない ように 札の 2px 下（名前の 札より 3px 下）だった →
  //     名前の 札と 同じ 高さ（どちらも 自分の 絵の 下の ふちに 2px ほど 重なる ＝ 同じ 見え方）。テロップは 札より 上に 出す（z-index 3）。
  //     テロップの 押せる 所（::after）は 上へ 広げない（作戦会議の 札を 押す 所を とらない：札に 重なる 2px だけ テロップ）
  //   ・カードの 右上の とき（iPad など：たてに ならぶ）は 前の まま（--pk は つけない）
  var KISE_PAD = 4 / 163, PLAN_PK = (1 - 2 * KISE_PAD) * KISE_H / ((PLAN_INK[3] - PLAN_INK[1]) * PLAN_H);
  // 第4.285版（まさちゃん 2026/12/13 09:44「ボード着せ替えを左に寄せて、赤四角くらいの空いたスペースに、購入を復元、配置できない？できるならその1箇所でいいよ！」）：
  //   「購入を復元」の 小さい 札（#rsBtn：2行「購入を／復元」・名前の 札と 同じ 色）。アプリの 中の「購入を復元」は ここ 1か所（前は ポイント・着せ替え・結果ボードカスタム・購入画面の 6か所）。
  //   上の 帯の 中（iPhone）：3段目の ミッションの 下に「壁紙&ボード着せ替え」（左に よせる）と「購入を復元」（右はし＝ミッションの 右はし・カプセルと まん中の 高さを そろえる）。
  //     入らない ときは 3段目（作戦会議・テロップ・着せ替え・購入を復元）を そろって 少し 小さく（0.01 ずつ・作戦会議と カプセルの 高さは そろった まま）。0.6 でも 入らない ときは 着せ替えの 名前の 札の 下（右よせ）。
  //   カードの 右上（iPad など）：着せ替えの カプセルの 左（まん中の 高さを そろえる）。データの 行は この 札の 手前で 折り返す（slotFit）
  var RS_NAME = '購入を復元', RS_GAP = 3, RS_CAP = (1 - 2 * KISE_PAD) * KISE_H, rsB = null;      // 札の 高さ＝見える カプセルの 高さ（34.2px × k）
  function rsW(s) { return 3 * Math.max(7.5, 9.5 * s) + 8 * s + 2; }                              // 札の 幅（CSS と 同じ 式：字 3つ分 ＋ よこの 余白 ＋ ふち）
  var slotMo = null;                                                  // データの 行の 見張り（MutationObserver）
  var planHost = null, planB = null, oshiB = null, kiseB = null;      // oshiB：右下の 列の 推し馬の ボタン（第4.165版）・kiseB：「壁紙&ボード着せ替え」の ボタン（第4.165版）・rsB：購入を復元（第4.285版：上）
  var planCard = null;                                                // 判定タブの「レース情報」の カード（札と ボタンの 場所の 基準：第4.168版）
  function planCss() {
    if (document.getElementById('planCss')) return;
    var st = document.createElement('style'); st.id = 'planCss';
    st.textContent = '#v-judge .card.planc{position:relative}'
      + '#planBtn[hidden],#kiseBtn[hidden],#rsBtn[hidden]{display:none!important}'
      + '#planBtn{position:fixed;z-index:28;top:-200px;right:5px;width:' + PLAN_W + 'px;height:' + PLAN_H + 'px;margin:0;padding:0;border:0;background:none;color:inherit;-webkit-tap-highlight-color:transparent;cursor:pointer;transition:transform .15s}'
      + '#planBtn:active{transform:scale(.95)}#planBtn:disabled{opacity:.7}'
      + '@media (prefers-reduced-motion:reduce){#planBtn,#kiseBtn{transition:none}}'
      + '#planBtn img{display:block;width:100%;height:100%;pointer-events:none;filter:drop-shadow(0 1px 2px rgba(0,0,0,.28))}'
      + '#planBtn .plt{display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:110px;height:33px;margin:7px 4px;border-radius:5px;border:3px solid #c0241c;background:#f6ead0;color:#b8201a;font:700 15px/1 "BIZ UDPGothic","Hiragino Sans",sans-serif;letter-spacing:.06em;pointer-events:none}'
      + '#kiseBtn{position:fixed;z-index:28;top:-200px;right:5px;width:' + KISE_BOX + 'px;display:flex;flex-direction:column;align-items:center;margin:0;padding:0;border:0;background:none;color:inherit;-webkit-tap-highlight-color:transparent;cursor:pointer;transition:transform .15s}'
      + '#kiseBtn:active{transform:scale(.95)}'
      + '#kiseBtn img,#kiseBtn .kft{display:block;flex:none;width:' + KISE_W + 'px;height:' + KISE_H + 'px;pointer-events:none;filter:drop-shadow(0 1px 2px rgba(0,0,0,.28))}'
      + '#kiseBtn .kft{box-sizing:border-box;border-radius:' + (KISE_H / 2) + 'px;border:3px solid #E2B33C;background:#BFE6C4}'
      + '#kiseBtn .kisel{position:relative;display:block;flex:none;box-sizing:border-box;margin-top:-' + KISE_LAP + 'px;padding:2px 6px 2.5px;border-radius:9px;border:1px solid var(--lamp);background:var(--night);color:var(--night-ink);'
      + 'font-family:var(--font-body);font-weight:700;font-size:9.5px;line-height:11px;letter-spacing:-.01em;text-align:center;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.25);pointer-events:none}'
      + '#slotJudge .kisesp{display:block;height:1px;min-width:0;margin:0;padding:0;pointer-events:none}'
      // 第4.230版：上の 帯の 中（.dk：上の 帯が 基準・大きさ --dk 倍）
      + 'header.top .top-in.dk3 #dbpill,header.top .top-in.dk3 #testTag{position:absolute;margin:0;z-index:1}'
      + 'header.top .top-in.dk3 #dbpill{box-sizing:border-box;display:flex;align-items:center;justify-content:center;padding:3px 6px;white-space:normal;text-align:center;line-height:1.35;overflow-wrap:anywhere}'
      // 第4.276版（まさちゃん 2026/12/08 03:57 の 赤丸：招き馬の iPhone で「テンゲルデー／タ」と 2行に 折れた）：はばが せまい ときは 字を 少し 小さく（12px → 10.5px まで）して 1行に。長い 名前は 今までどおり 2行
      + 'header.top .top-in.dk3 #dbpill{font-size:clamp(10.5px,calc((var(--dpw,200px) - 24px) / 7.6),12px)}'
      + 'header.top .top-in.dk3 .tbrk:not(#tbrk2){display:none!important}'
      + '#planBtn.dk,#kiseBtn.dk{position:absolute;right:auto;z-index:2}'
      + '#planBtn.dk{width:calc(' + PLAN_W + 'px * var(--pk,var(--dk,1)));height:calc(' + PLAN_H + 'px * var(--pk,var(--dk,1)))}'      // 第4.244版：--pk（見える 札の 高さ＝見える カプセルの 高さ）
      + '#planBtn.dk .plt{width:calc(110px * var(--pk,var(--dk,1)));height:calc(33px * var(--pk,var(--dk,1)));margin:calc(7px * var(--pk,var(--dk,1))) calc(4px * var(--pk,var(--dk,1)));border-width:calc(3px * var(--pk,var(--dk,1)));font-size:calc(15px * var(--pk,var(--dk,1)))}'
      + '#kiseBtn.dk{width:calc(' + KISE_BOX + 'px * var(--dk,1))}'
      + '#kiseBtn.dk img,#kiseBtn.dk .kft{width:calc(' + KISE_W + 'px * var(--dk,1));height:calc(' + KISE_H + 'px * var(--dk,1))}'
      + '#kiseBtn.dk .kisel{margin-top:calc(-' + KISE_LAP + 'px * var(--dk,1));padding:calc(2px * var(--dk,1)) calc(6px * var(--dk,1)) calc(2.5px * var(--dk,1));border-radius:calc(9px * var(--dk,1));font-size:max(7.5px,calc(9.5px * var(--dk,1)));line-height:max(9px,calc(11px * var(--dk,1)))}'
      + '#setKisekae.kisej{position:relative}'
      + '#kiseJump{position:absolute;top:8px;right:12px;display:inline-flex;align-items:center;height:30px;margin:0;padding:0 12px;border-radius:999px;border:1px solid var(--line);background:var(--surface-2);color:inherit;font:inherit;font-size:12px;font-weight:700;line-height:1;white-space:nowrap;-webkit-tap-highlight-color:transparent;cursor:pointer}'
      + '#kiseJump:active{opacity:.7}'
      + '#planHost{position:fixed;left:0;top:0;right:0;bottom:0;z-index:90;pointer-events:none}'
      + '#planHost>#tcPlan{pointer-events:auto;touch-action:none}'
      + '#planHost .pb{overscroll-behavior:contain}'
      + '#rvBtn[hidden]{display:none!important}'
      + '#rvBtn{position:fixed;z-index:28;top:-200px;right:5px;display:block;box-sizing:border-box;margin:0;padding:calc(2px * var(--dk,1)) calc(7px * var(--dk,1)) calc(2.5px * var(--dk,1));border-radius:calc(9px * var(--dk,1));'
      + 'border:1px solid var(--lamp);background:var(--night);color:var(--night-ink);font-family:var(--font-body);font-weight:700;font-size:max(7.5px,calc(9.5px * var(--dk,1)));line-height:max(9px,calc(11px * var(--dk,1)));'
      + 'letter-spacing:-.01em;text-align:center;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.25);-webkit-tap-highlight-color:transparent;cursor:pointer;transition:transform .15s}'
      + '#rvBtn::after{content:"";position:absolute;inset:-5px -3px}#rvBtn:active{transform:scale(.95)}#rvBtn:disabled{opacity:.7}#rvBtn.dk{position:absolute;right:auto;z-index:3}#rvBtn.dk::after{top:0}'
      + '@media (prefers-reduced-motion:reduce){#rvBtn{transition:none}}'
      // 第4.285版：購入を復元（2行の 小さい 札・名前の 札と 同じ 色と 字）。大きさは 3段目と 同じ --dk 倍（カードの 右上の ときは 1倍）
      + '#rsBtn{position:fixed;z-index:28;top:-200px;right:5px;display:flex;flex-direction:column;align-items:center;justify-content:center;box-sizing:border-box;margin:0;padding:0;'
      + 'width:calc(3 * max(7.5px, 9.5px * var(--dk,1)) + 8px * var(--dk,1) + 2px);height:calc(' + RS_CAP.toFixed(3) + 'px * var(--dk,1));border-radius:calc(8px * var(--dk,1));'
      + 'border:1px solid var(--lamp);background:var(--night);color:var(--night-ink);font-family:var(--font-body);font-weight:700;font-size:max(7.5px,calc(9.5px * var(--dk,1)));line-height:1.18;'
      + 'letter-spacing:0;text-align:center;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.25);-webkit-tap-highlight-color:transparent;cursor:pointer;transition:transform .15s}'
      + '#rsBtn span{display:block;pointer-events:none}#rsBtn::after{content:"";position:absolute;inset:-4px -2px}#rsBtn:active{transform:scale(.95)}#rsBtn:disabled{opacity:.7}'
      + '#rsBtn.dk{position:absolute;right:auto;z-index:2}'
      + '@media (prefers-reduced-motion:reduce){#rsBtn{transition:none}}';
    document.head.appendChild(st);
  }
  // カードの すぐ 上の もの（壁紙の 上の絵・単勝5連勝の お知らせ）までの すきま。上に 何も ない ときは ページの 上の 余白
  function roomAbove(card, cr) {
    for (var e = card; e && e.id !== 'v-judge' && e !== document.body; e = e.parentNode) {
      for (var p = e.previousElementSibling; p; p = p.previousElementSibling) { var r = p.getBoundingClientRect(); if (r.height > 0 && r.width > 0) return cr.top - r.bottom; }
    }
    var mn = document.querySelector('main'); return (mn && parseFloat(getComputedStyle(mn).paddingTop)) || 0;
  }
  function px(el, k, v) { v = Math.round(v) + 'px'; if (el.style[k] !== v) el.style[k] = v; }
  function pxf(el, k, v) { v = Math.round(v * 100) / 100 + 'px'; if (el.style[k] !== v) el.style[k] = v; }      // 第4.244版：まるめない（1/100px：ほかの ものの 高さに ぴったり そろえる）
  // 札と「壁紙&ボード着せ替え」の ボタンの 場所（第4.168版：画面に 止める position:fixed。ページを いちばん 上に した ときの カードの 右上の かど）
  //   カードの いまの 場所（cr）＋ ページを 動かした 長さ（sy）＝ ページを いちばん 上に した ときの 場所 ＝ 画面を 動かしても かわらない
  // ---- 第4.230版：上の 帯の 3段目（まさちゃん 11/26 23:23「結果待ちの下に作戦会議、ミッションの下に着せ替えボードのアイコン入れて！
  //   テンゲルデータは、テンゲルⅢの文字の下に入れて！全体的に大きさなど違和感なく揃えて！」）----
  //   1段目＝ロゴ・ポイント・説明書（前の まま）／2段目＝テンゲルデータの 札（ロゴの 下：ロゴと 同じ 幅）・結果待ち・ミッション／
  //   3段目＝作戦会議（結果待ちの 下：まん中を そろえる）・壁紙&ボード着せ替え（ミッションの 下）。（テスト版の 印は テンゲルデータの 札の 下）
  //   大きさ k＝ min(1, 結果待ちの 幅 ÷ 110, ミッションの 幅 ÷ 110)（見える 札・着せ替えの ボタンの 幅 110 が 上の ボタンの 幅に おさまる）。
  //   作戦会議の 見える 札の まん中の 高さ＝着せ替えの カプセルの まん中。3段目の ぶん 上の 帯の 下の 余白（.top-in の padding-bottom）を 広げる
  //   使える とき：iPhone の 幅（〜599px）・結果待ちと ミッションが ロゴの 下の 同じ 段に ならんで いる。大きさが 0.6 より 小さく なる・使えない ときは 前の 場所（レース情報の カードの 右上）
  var DOCK_W = 110, DOCK_MIN = 0.6, DOCK_GAP = 8;
  function dockArea() {
    var hd = document.querySelector('header.top'), ti = hd && hd.querySelector('.top-in'), brand = ti && ti.querySelector('.brand');
    var rsv = document.getElementById('rsvBtn'), ms = document.getElementById('msBtn');
    if (!hd || !brand || !rsv || !ms || window.innerWidth > 599) return null;
    var br = brand.getBoundingClientRect(), rr = rsv.getBoundingClientRect(), mr = ms.getBoundingClientRect();
    if (!(br.height > 0 && rr.width > 0 && mr.width > 0) || rsv.parentNode !== ti || ms.parentNode !== ti) return null;
    if (Math.abs(rr.top - mr.top) > 4 || rr.top < br.bottom - 2) return null;                         // 結果待ちと ミッションが ロゴの 下の 同じ 段に ならんで いない
    if (rr.left - DOCK_GAP - br.left < 60) return null;                                                // テンゲルデータの 札の 幅が とれない（ロゴの 大きい 壁紙で 幅の せまい 画面：結果待ちが ロゴの 右はしより 左から はじまる ときも 60px あれば 置く）
    var k = Math.min(1, rr.width / DOCK_W, mr.width / DOCK_W);
    if (!(k >= DOCK_MIN)) return null;
    return { hd: hd, ti: ti, brand: br, rsv: rr, ms: mr, k: Math.floor(k * 100) / 100 };
  }
  // 第4.285版：3段目の 右（ミッションの 下）に 着せ替え（左よせ）と 購入を復元（右はし）が 入る 大きさ s と 着せ替えの 左 L・見える 幅 kw（カプセルか 名前の 札の 広い 方）。
  //   着せ替えの 左は ミッションの 左。入らない ときは 左へ ずらす（作戦会議の 見える 札か その 下の テロップの 右 4px まで）。それでも 入らない ときは s を 0.01 ずつ 小さく。
  //   名前の 札は 字が 7.5px より 小さく ならない ので、札の 字の 幅（いまの 大きさで 測る）から 出す
  function dockFit(a, k) {
    var kl = k.querySelector('.kisel'), s0 = k.classList.contains('dk') ? (parseFloat(k.style.getPropertyValue('--dk')) || 1) : 1;
    var lw0 = kl ? kl.getBoundingClientRect().width : 0, em = lw0 > 0 ? (lw0 - 12 * s0 - 2) / Math.max(7.5, 9.5 * s0) : 9.6;
    var rv0 = rvB && !rvB.hidden ? rvB.getBoundingClientRect().width : 0, rs0 = rvB && rvB.classList.contains('dk') ? (parseFloat(rvB.style.getPropertyValue('--dk')) || 1) : 1;      // テロップ（作戦会議の 下・字は 7.5px より 小さく ならない）
    var emv = rv0 > 0 ? (rv0 - 14 * rs0 - 2) / Math.max(7.5, 9.5 * rs0) : 0;
    var cx = (a.rsv.left + a.rsv.right) / 2;
    for (var s = a.k; s >= DOCK_MIN - 1e-9; s = Math.round(s * 100 - 1) / 100) {
      var inkR = cx + Math.max((PLAN_INK[2] - PLAN_INK[0]) * PLAN_W * s * PLAN_PK, emv ? emv * Math.max(7.5, 9.5 * s) + 14 * s + 2 : 0) / 2;      // 作戦会議の 見える 札か テロップの 広い 方の 右
      var kw = Math.max(KISE_W * s, em * Math.max(7.5, 9.5 * s) + 12 * s + 2), L = Math.min(a.ms.left, a.ms.right - kw - RS_GAP - rsW(s));
      if (L >= inkR + KISE_GAP - 0.01) return { s: s, L: L, kw: kw };
    }
    return null;
  }
  function dockPut(a) {
    var b = planB, k = kiseB, hd = a.hd, ti = a.ti, fit = k && rsB ? dockFit(a, k) : null, s = fit ? fit.s : a.k, pk = Math.round(s * PLAN_PK * 1000) / 1000;
    if (!ti.classList.contains('dk3')) ti.classList.add('dk3');
    [b, k, rvB, rsB].forEach(function (e) { if (!e) return; if (e.parentNode !== hd) hd.appendChild(e); if (!e.classList.contains('dk')) e.classList.add('dk'); if (e.style.getPropertyValue('--dk') !== String(s)) e.style.setProperty('--dk', String(s)); if (e.style.right) e.style.right = ''; });
    if (b.style.getPropertyValue('--pk') !== String(pk)) b.style.setProperty('--pk', String(pk));      // 第4.244版：作戦会議の 絵の 大きさ（見える 札の 高さ＝見える カプセルの 高さ）
    var hr = hd.getBoundingClientRect(), r2t = Math.min(a.rsv.top, a.ms.top), r2b = Math.max(a.rsv.bottom, a.ms.bottom), y0 = r2b + DOCK_GAP;      // 2段目の 上・下・3段目の 上
    var kh = k ? k.getBoundingClientRect().height : 0, capH = KISE_H * s, yk = k ? Math.round(y0 - hr.top) + hr.top : y0;      // カプセルの 上（まるめた あと）
    var inkW = (PLAN_INK[2] - PLAN_INK[0]) * PLAN_W * pk, inkH = (PLAN_INK[3] - PLAN_INK[1]) * PLAN_H * pk, inkT = k ? yk + capH / 2 - inkH / 2 : y0;      // 見える 札の 上（まん中＝カプセルの まん中）
    // 作戦会議：結果待ちの 下（見える 札の まん中を 結果待ちの まん中に）・壁紙&ボード着せ替え：ミッションの 下（まん中を そろえる）
    px(b, 'left', (a.rsv.left + a.rsv.right) / 2 - inkW / 2 - PLAN_INK[0] * PLAN_W * pk - hr.left); pxf(b, 'top', inkT - PLAN_INK[1] * PLAN_H * pk - hr.top);
    if (k) { px(k, 'left', fit ? fit.L + (fit.kw - KISE_BOX * s) / 2 - hr.left : (a.ms.left + a.ms.right) / 2 - KISE_BOX * s / 2 - hr.left); px(k, 'top', yk - hr.top); }      // 第4.285版：購入を復元が ある ときは 左よせ
    var bottom = Math.max(yk + kh, inkT + inkH), rvTop = null;
    if (rsB) {                                                                                               // 第4.285版：購入を復元（右はし＝ミッションの 右はし）
      var rw = rsW(s), rh = RS_CAP * s, rt;
      if (fit) rt = yk + capH / 2 - rh / 2;                                                                  // カプセルと まん中の 高さを そろえる
      else { var kl0 = k && k.querySelector('.kisel'), lr0 = kl0 ? kl0.getBoundingClientRect() : null; rt = (lr0 && lr0.height > 0 ? lr0.bottom : yk + kh) + 4 * s; }      // 入らない：名前の 札の 下
      px(rsB, 'left', a.ms.right - rw - hr.left); pxf(rsB, 'top', rt - hr.top); bottom = Math.max(bottom, rt + rh);
    }
    if (rvB) {                                                                                               // 第4.242版：やりたいレースを予約！（作戦会議の 見える 札の すぐ 下）
      // 第4.244版：着せ替えの 名前の 札と 同じ 高さ（上と 下が そろう：同じ 字・同じ 余白）。名前の 札が ない ときは 見える 札の 2px 下
      var rq = rvB.getBoundingClientRect(), kl = k && k.querySelector('.kisel'), lr = kl ? kl.getBoundingClientRect() : null, rt = lr && lr.height > 0 ? lr.top : inkT + inkH + 2 * s;
      px(rvB, 'left', (a.rsv.left + a.rsv.right) / 2 - rq.width / 2 - hr.left); pxf(rvB, 'top', rt - hr.top); bottom = Math.max(bottom, rt + rq.height); rvTop = rt;
    }
    // テンゲルデータの 札：ロゴの 下（左は ロゴと そろえる・幅は ロゴと 同じ＝結果待ちの 手前まで）・2段目の 高さの まん中（2行に なる ときは 2段目の 上から）
    var dp = document.getElementById('dbpill'), tt = document.getElementById('testTag'), w = Math.floor(a.rsv.left - DOCK_GAP - a.brand.left);
    if (dp && dp.parentNode === ti) {
      if (dp.style.width !== w + 'px') { dp.style.width = w + 'px'; dp.style.setProperty('--dpw', w + 'px'); }      // 第4.276版：--dpw（はばで 字の 大きさ：下の css）
      var mh = Math.round(r2b - r2t) + 'px'; if (dp.style.minHeight !== mh) dp.style.minHeight = mh;      // 結果待ち・ミッションと 同じ 高さ
      px(dp, 'left', a.brand.left - hr.left);
      var dh = dp.getBoundingClientRect().height, dt = dh <= r2b - r2t + 2 ? (r2t + r2b) / 2 - dh / 2 : r2t;
      px(dp, 'top', dt - hr.top); bottom = Math.max(bottom, dt + dh);
      var below = dt + dh;      // 第4.260版：テンゲルデータの 札の 下に 置いた ものの 下（テスト版の 印は その 下）
      // 第4.260版（フレンド：まさちゃん 2026/12/03 15:06「ここの赤丸のあたりにフレンドの項目配置して！周りとのバランス見て、変にならないようによろしく！」）：
      //   フレンドの 札（#frBtn：friend.js）＝ テンゲルデータの 札の 下（3段目の 左）。左と 幅は テンゲルデータの 札と 同じ・高さも 同じ（2段目の 高さ）・
      //   高さの まん中は 作戦会議の 見える 札の まん中（3段目の 左と 右で そろう）。近くに フレンドが いる ときの テロップ（#frTel）は 札の すぐ 下
      //   （作戦会議の「やりたいレースを予約！」と 同じ 高さ・札の まん中に そろえる：入らない ときは 左を ロゴに そろえる）
      var fb = document.getElementById('frBtn'), fq = document.getElementById('frTel');
      if (fb && fb.parentNode === ti) {
        if (fb.style.width !== w + 'px') fb.style.width = w + 'px';
        if (fb.style.minHeight !== mh) fb.style.minHeight = mh;
        px(fb, 'left', a.brand.left - hr.left);
        var fh = fb.getBoundingClientRect().height, ftop = Math.max(below + 4, inkT + inkH / 2 - fh / 2);
        pxf(fb, 'top', ftop - hr.top); below = ftop + fh; bottom = Math.max(bottom, below);
        if (fq) {
          if (fq.parentNode !== hd) hd.appendChild(fq);
          if (!fq.classList.contains('dk')) fq.classList.add('dk');
          if (fq.style.getPropertyValue('--dk') !== String(s)) fq.style.setProperty('--dk', String(s));
          var fmw = Math.floor(a.rsv.left - 4 - a.brand.left) + 'px'; if (fq.style.maxWidth !== fmw) fq.style.maxWidth = fmw;      // 作戦会議の テロップに かからない（入らない 字は …）
          if (!fq.hidden) {
            var tq = fq.getBoundingClientRect(), tl = Math.max(a.brand.left, Math.min(a.brand.left + w / 2 - tq.width / 2, a.rsv.left - 4 - tq.width)), tt0 = Math.max(rvTop != null ? rvTop : 0, ftop + fh - 2 * s);
            px(fq, 'left', tl - hr.left); pxf(fq, 'top', tt0 - hr.top); below = Math.max(below, tt0 + tq.height); bottom = Math.max(bottom, below);
          }
        }
      }
      if (tt && tt.parentNode === ti) {                                      // テスト版の 印：テンゲルデータの 札の 下（ロゴと 左を そろえる）・第4.260版：フレンドの 札が ある ときは その 下
        var th = tt.getBoundingClientRect().height, t0 = Math.max(below + 6, y0);
        px(tt, 'left', a.brand.left - hr.left); px(tt, 'top', t0 - hr.top); bottom = Math.max(bottom, t0 + th);
      }
    }
    // 第4.261版：上の 帯の お知らせ（App Store に 新しい版・新しい データ：pwa_ui.js の showNBar が .top-in の 中に 入れる .updbar）は 3段目の 下へ
    //   （前は 2段目の すぐ 下に 出て、3段目に 置いた フレンド・作戦会議・着せ替えが お知らせの 字と ボタンに 重なった。説明書の 写真を 撮り直して 見つけた）
    var bars = [].filter.call(ti.children, function (e) { return e.classList.contains('updbar') && !e.hidden; });
    [].forEach.call(ti.querySelectorAll(':scope > .updbar'), function (e) { if (bars.indexOf(e) !== 0 && e.style.marginTop) e.style.marginTop = ''; });
    if (bars.length) {
      var b0 = bars[0], m0 = parseFloat(b0.style.marginTop) || 0, top0 = b0.getBoundingClientRect().top - m0, mt = Math.max(0, Math.ceil(bottom + DOCK_GAP - top0)) + 'px';
      if (b0.style.marginTop !== mt) b0.style.marginTop = mt;
    }
    // 3段目の ぶん 下の 余白を 広げる（中身の 下＝2段目の 下：3段目の ものは 帯の 中に 重ねて 置く）
    var cs = getComputedStyle(ti), tr = ti.getBoundingClientRect(), cb = tr.bottom - (parseFloat(cs.paddingBottom) || 0), pad = (ti._pb0 == null ? (ti._pb0 = parseFloat(cs.paddingBottom) || 0) : ti._pb0);
    var pb = Math.max(pad, Math.ceil(bottom - cb + pad)) + 'px'; if (ti.style.paddingBottom !== pb) ti.style.paddingBottom = pb;
    slotReset(planCard);
    fitAsk();
  }
  function dockOff() {
    [planB, kiseB, rvB, rsB].forEach(function (e) { if (!e || !e.classList.contains('dk')) return; e.classList.remove('dk'); e.style.removeProperty('--dk'); e.style.removeProperty('--pk'); e.style.left = ''; document.body.appendChild(e); });
    var ti = document.querySelector('header.top .top-in'); if (!ti || !ti.classList.contains('dk3')) return;
    ti.classList.remove('dk3'); ti.style.paddingBottom = '';
    [].forEach.call(ti.querySelectorAll(':scope > .updbar'), function (e) { e.style.marginTop = ''; });      // 第4.261版：お知らせを 3段目の 下へ 下げた ぶんを もどす
    ['dbpill', 'testTag', 'frBtn'].forEach(function (id) { var e = document.getElementById(id); if (e) { e.style.left = ''; e.style.top = ''; e.style.width = ''; e.style.minHeight = ''; } });
    var fq = document.getElementById('frTel'); if (fq && fq.classList.contains('dk')) { fq.classList.remove('dk'); fq.style.removeProperty('--dk'); fq.style.left = ''; fq.style.top = ''; fq.style.maxWidth = ''; document.body.appendChild(fq); }      // 第4.260版：フレンドの テロップ（friend.js が 札の 下に 置く）
  }
  // データの 行の すきまの 部品・右の あきを 外す（上の 帯の 中に 置いた ときは ボタンが カードに かからない）
  function slotReset(card) {
    var sj = card && card.querySelector('#slotJudge'); if (!sj) return;
    var sp = sj.querySelector('.kisesp'); if (!sp && !sj.style.paddingRight) return;
    if (slotMo) slotMo.disconnect();
    if (sp) sp.remove(); sj.style.paddingRight = '';
    if (slotMo) slotMo.observe(sj, { childList: true, subtree: true, characterData: true });
  }
  var planRaf = 0;
  function planSoon() { if (!planRaf) planRaf = requestAnimationFrame(function () { planRaf = 0; planPlace(); }); }
  // 第4.231版：大きさの 見張り（ResizeObserver）から：上の 帯の 中に 置く／置いて いる ときは 次の 描画の 前・カードの 右上は その場で
  function planRO() { if ((planB && planB.classList.contains('dk')) || dockArea()) planSoon(); else planPlace(); }
  function planPlace() {
    var b = planB, card = planCard; if (!b || !card) return;
    var da = dockArea(); if (da) { planVis(true); dockPut(da); return; }                                    // 第4.230版：上の 帯の 中（どの タブでも 出す）
    dockOff();
    var cr = card.getBoundingClientRect(), on = cr.width > 0 && cr.height > 0;                               // 前の 場所（カードの 右上の かど）は 判定タブ だけ
    planVis(on); if (!on) return;
    var cs = getComputedStyle(card), br = parseFloat(cs.borderRightWidth) || 0;
    var vw = document.documentElement.clientWidth || window.innerWidth, sy = window.pageYOffset || document.documentElement.scrollTop || 0;
    var over = Math.max(0, Math.min(PLAN_OVER, vw - cr.right - PLAN_EDGE));                                  // 右へ はみ出す（画面の 右はしから 5px は あける）
    var up = Math.max(0, Math.min(PLAN_UP, roomAbove(card, cr) - PLAN_CLEAR));                               // 上へ はみ出す（すぐ 上の ものから 6px は あける）
    var inkT = PLAN_INK[1] * PLAN_H, inkB = PLAN_INK[3] * PLAN_H, inkR = (1 - PLAN_INK[2]) * PLAN_W;
    var top = cr.top + sy - up, rgt = vw - cr.right - over;                                                  // 見える 札の 上（ページの 上から）・右（画面の 右はしから）
    px(b, 'top', top - inkT); px(b, 'right', rgt - inkR);
    var k = kiseB; if (!k) return;
    // ---- 「壁紙&ボード着せ替え」の ボタン：作戦会議の 札の すぐ 下（右はしは 札と 同じ）----
    var rvH = 0;
    if (rvB) {      // 第4.242版：作戦会議の 見える 札の すぐ 下（まん中を そろえる）・着せ替えは その 下
      var rq = rvB.getBoundingClientRect(); rvH = rq.height + RV_GAP;
      px(rvB, 'top', top + (inkB - inkT) + RV_UNDER); px(rvB, 'right', rgt + (PLAN_INK[2] - PLAN_INK[0]) * PLAN_W / 2 - rq.width / 2);
    }
    px(k, 'top', top + (inkB - inkT) + KISE_UNDER + rvH); px(k, 'right', rgt);
    if (rsB) { pxf(rsB, 'top', top + (inkB - inkT) + KISE_UNDER + rvH + (KISE_H - RS_CAP) / 2); px(rsB, 'right', rgt + KISE_BOX + 2); }      // 第4.285版：購入を復元（カプセルの 左・まん中の 高さを そろえる）
    slotFit(card, k, cr.right - br - (parseFloat(cs.paddingRight) || 0), sy);
    fitAsk();                                                                                                // 第4.176版：右下の 丸い ボタンの 大きさ（この ボタンの すぐ 下から うめる）
  }
  // 出す・かくす（ボタンは body か 上の 帯の 下に ある ので、タブを かえたら 自分で 決める）。第4.230版：上の 帯の 中は どの タブでも・カードの 右上は 判定タブ だけ
  function planVis(on) { [planB, kiseB, rvB, rsB].forEach(function (e) { if (e && e.hidden !== !on) e.hidden = !on; }); }
  function dockSync() { planPlace(); }
  // データの 行を ボタンの 手前で 折り返させる（right＝カードの 中身の 右はし・sy＝ページを 動かした 長さ：ボタンは 画面に 止まって いる ので、行と 同じ 物さしに 直して くらべる）
  function slotFit(card, k, right, sy) {
    var sj = card.querySelector('#slotJudge'); if (!sj) return;
    var bar = sj.querySelector('.slotbar'), sp = bar ? bar.querySelector('.kisesp') : null;
    var items = bar ? [].slice.call(bar.children).filter(function (e) { return e !== sp && e.getBoundingClientRect().height > 0; }) : [];
    var kq = k.getBoundingClientRect(), lab = k.querySelector('.kisel'), lr = lab ? lab.getBoundingClientRect() : kq;
    var kr = { left: kq.left, top: kq.top - (sy || 0), bottom: kq.bottom - (sy || 0) };                       // ページと いっしょに 動いた と した ときの ボタンの 場所
    var limit = Math.min(kr.left, lr.left) - KISE_GAP, bottom = Math.max(kr.bottom, lr.bottom - (sy || 0));  // チップの 右はしの 限り・ボタン（名前の 札まで）の 下
    var vq = rvB && !rvB.hidden ? rvB.getBoundingClientRect() : null;                                       // 第4.242版：その 上の「やりたいレースを予約！」の テロップも よける
    if (vq && vq.height > 0) { limit = Math.min(limit, vq.left - KISE_GAP); bottom = Math.max(bottom, vq.bottom - (sy || 0)); kr.top = Math.min(kr.top, vq.top - (sy || 0)); }
    var sq = rsB && !rsB.hidden ? rsB.getBoundingClientRect() : null;                                       // 第4.285版：カプセルの 左の「購入を復元」も よける
    if (sq && sq.height > 0) { limit = Math.min(limit, sq.left - KISE_GAP); bottom = Math.max(bottom, sq.bottom - (sy || 0)); kr.top = Math.min(kr.top, sq.top - (sy || 0)); }
    var want = -1, fill = 0, pad = '';
    if (items.length) {
      var bs = getComputedStyle(bar), gap = parseFloat(bs.columnGap) || 0, rgap = parseFloat(bs.rowGap) || 0, r0 = items[0].getBoundingClientRect();
      var c0 = (r0.top + r0.bottom) / 2, rowT = r0.top, rowB = r0.bottom;                                    // 1行めの 上と 下（同じ 行の ものは まん中の 高さが 同じ：いちばん 高い チップで 決まる）
      items.forEach(function (it) { var r = it.getBoundingClientRect(); if (Math.abs((r.top + r.bottom) / 2 - c0) < 2) { rowT = Math.min(rowT, r.top); rowB = Math.max(rowB, r.bottom); } });
      if (rowT < bottom + 2 && rowB > kr.top - 2) {                                                          // 1行めが ボタンと 同じ 高さに ある
        var x = r0.left, e = r0.left;
        for (var i = 0; i < items.length; i++) {                                                             // 1行めに 左から 並べて いって、限りを こえる さいしょの もの
          var w = items[i].getBoundingClientRect().width;
          if (i && x + w > limit + 0.01) { want = i; break; }
          e = x + w + (parseFloat(getComputedStyle(items[i]).marginRight) || 0); x = e + gap;
        }
        if (want > 0) {
          fill = Math.floor(right - (e + gap) - 1);                                                          // 1行めの のこり（1px 少なく：部品 自身が 次の 行へ 落ちない）
          if (fill < 1) want = -1;                                                                           // のこりが ない ＝ そのままでも 次の 行へ 行く
          if (rowB + rgap < bottom + 2) { want = -1; pad = Math.ceil(right - limit) + 'px'; }                // 2行めも ボタンの 高さに かかる → 行 ぜんぶの 右を あける
        }
      }
    }
    var same = sj.style.paddingRight === pad && (want < 0 ? !sp : !!sp && sp.nextElementSibling === items[want] && sp.style.flexBasis === fill + 'px');
    if (same) return;
    if (slotMo) slotMo.disconnect();                                                                         // 自分で かえる 間は 見張りを 止める
    sj.style.paddingRight = pad;
    if (want < 0) { if (sp) sp.remove(); }
    else {
      if (!sp) { sp = document.createElement('span'); sp.className = 'kisesp'; sp.setAttribute('aria-hidden', 'true'); }
      sp.style.flex = '1 0 ' + fill + 'px';
      if (sp.parentNode !== bar || sp.nextElementSibling !== items[want]) bar.insertBefore(sp, items[want]);
    }
    if (slotMo) slotMo.observe(sj, { childList: true, subtree: true, characterData: true });
  }
  // 設定タブの 欄を 上の 帯の すぐ 下に 出す（上の 帯は 3段に なると 高い ので、帯の 下の はしを 測って 合わせる）
  function secGo(id, tab) {
    if (tab) {
      var tb = document.querySelector('.tabbar [data-tab="set"]'), t2 = document.querySelector('.tabs-top [data-tab="set"]');
      if (tb && getComputedStyle(tb.parentNode).display !== 'none') tb.click(); else if (t2) t2.click(); else if (tb) tb.click();
    }
    var want = null;
    var go = function () {
      var s = document.getElementById(id); if (!s) return;
      var r = s.getBoundingClientRect(); if (!r.height) return;
      var hd = document.querySelector('header.top'), hb = hd ? hd.getBoundingClientRect().bottom : 0;
      want = Math.max(0, Math.round(window.scrollY + r.top - hb - 8)); window.scrollTo(0, want);
    };
    if (!tab) { go(); return; }
    setTimeout(function () { kiseJump(); go(); }, 60);
    setTimeout(function () { if (want == null || Math.abs(window.scrollY - want) < 3) go(); }, 450);      // 上の 欄の 高さが あとから かわった とき だけ 合わせ直す（自分で 動かして いたら さわらない）
  }
  function kiseGo() { secGo('setKisekae', true); }
  // 第4.285版：購入を復元 → App Store に 前に 買った ものを 聞いて 戻す（points_ui.js の TengelWallet.iapRestore：結果は お知らせで 出る）。聞いて いる 間は「確認／中…」
  function rsGo() {
    var r = rsB; if (!r || r.disabled) return;
    var w = window.TengelWallet; if (!w || typeof w.iapRestore !== 'function') { note('いまは復元できないよ。少しあとでもう一度押してね'); return; }
    var sp = r.querySelectorAll('span'), put = function (a, b) { if (sp.length === 2) { sp[0].textContent = a; sp[1].textContent = b; } };
    r.disabled = true; put('確認', '中…');
    Promise.resolve().then(function () { return w.iapRestore(null); }).catch(function () { note('復元できなかったよ。もう一度押してね'); }).then(function () { r.disabled = false; put('購入を', '復元'); });
  }
  window.KiseGo = kiseGo;
  // 「着せ替え」の カードの 右上：「結果ボードカスタムへ↓」の 札（結果ボードカスタムの カードが ある とき だけ）
  function kiseJump() {
    var c = document.getElementById('setKisekae'); if (!c || document.getElementById('kiseJump') || !document.getElementById('setBoard')) return;
    planCss(); c.classList.add('kisej');
    var j = document.createElement('button'); j.type = 'button'; j.id = 'kiseJump'; j.textContent = '結果ボードカスタムへ↓';
    j.addEventListener('click', function () { secGo('setBoard', false); });
    c.appendChild(j);
  }
  // opt.oshi：開いたら「推し馬」の 欄まで 進める（右下の 推し馬の ボタンから：第4.165版）・opt.add：「やりたいレースを予約」の 入力を 開く（#rvBtn から：第4.242版）
  function planOpen(opt) {
    var bs = [planB, oshiB, rvB], lock = function (v) { bs.forEach(function (b) { if (b) b.disabled = v; }); };
    lock(true);
    return load().then(function () {
      planCss();
      if (!planHost) {
        planHost = document.createElement('div'); planHost.id = 'planHost'; document.body.appendChild(planHost);
        planHost.addEventListener('touchmove', function (e) {      // うしろの ページを 動かさない：スクロール できる 中身（.pb）の 中 だけ 指で 動かせる
          var t = e.target, pb = t && t.closest ? t.closest('.pb') : null;
          if (!pb || pb.scrollHeight <= pb.clientHeight + 1) { if (e.cancelable) e.preventDefault(); }
        }, { passive: false });
      }
      return window.TCPlan.open(planHost, opt && opt.oshi ? { oshi: true } : opt && opt.add ? { add: true } : null);      // 第4.242版：add＝やりたい レースを 予約の 入力から
    }).catch(function () { note('作戦会議を読みこめなかったよ。もう一度押してね'); }).then(function () { lock(false); });
  }
  window.TCPlanOpen = planOpen;
  // 第4.260版：上の 帯の 中の ものを 置き直す（friend.js：フレンドの テロップを 出した・消した）。上の 帯の 中に ない ときは false
  window.TengelDock = { soon: function () { planSoon(); }, on: function () { return !!(planB && planB.classList.contains('dk')); } };
  function planBoot() {
    if (document.getElementById('planBtn')) return;
    var card = document.querySelector('#v-judge .card'), h = card && card.querySelector('h2'); if (!card || !h) return;
    planCss(); card.classList.add('planc');
    var b = document.createElement('button'); b.type = 'button'; b.id = 'planBtn'; b.setAttribute('aria-label', '作戦会議（押すと開くよ）');
    var im = new Image(); im.alt = '';
    im.onerror = function () { var t = document.createElement('span'); t.className = 'plt'; t.textContent = '作戦会議'; im.replaceWith(t); };      // 絵が ない（CI など）：字の 札
    im.src = 'tc_icon_plan.webp'; b.appendChild(im);
    b.addEventListener('click', function () { if (!b.disabled) planOpen(null); });
    planCard = card; document.body.appendChild(b); planB = b;                                                // 第4.168版：body の 下（画面に 止める）
    // 第4.165版：「壁紙&ボード着せ替え」の ボタン（作戦会議の 札の すぐ 下：カプセルの 絵 ＋ 名前の 札）→ 設定タブの「着せ替え」へ
    var k = document.createElement('button'); k.type = 'button'; k.id = 'kiseBtn'; k.setAttribute('aria-label', KISE_NAME + '（押すと設定の着せ替え・結果ボードカスタムを開くよ）');
    var km = new Image(); km.alt = '';
    km.onerror = function () { var t = document.createElement('span'); t.className = 'kft'; km.replaceWith(t); };      // 絵が ない（CI など）：色の カプセル（名前は 下の 札に ある）
    km.src = 'tc_icon_kise2.webp'; k.appendChild(km);
    var kl = document.createElement('span'); kl.className = 'kisel'; kl.textContent = KISE_NAME; k.appendChild(kl);
    k.addEventListener('click', kiseGo);
    document.body.appendChild(k); kiseB = k;
    // 第4.242版：「やりたいレースを予約！」の テロップ（作戦会議の 札の すぐ 下）
    var rv = document.createElement('button'); rv.type = 'button'; rv.id = 'rvBtn'; rv.textContent = RV_NAME; rv.setAttribute('aria-label', RV_NAME + '（押すと作戦会議のレースの予約を開くよ）');
    rv.addEventListener('click', function () { if (!rv.disabled) planOpen({ add: true }); });
    document.body.appendChild(rv); rvB = rv;
    // 第4.285版：購入を復元（この ファイルは アプリの 中 だけで 動く ＝ App Store版 だけ。Web版には 出ない）
    var rs = document.createElement('button'); rs.type = 'button'; rs.id = 'rsBtn'; rs.setAttribute('aria-label', RS_NAME + '（App Storeで買った買い切りの商品とサブスクを、この端末に戻すよ）');
    rs.innerHTML = '<span>購入を</span><span>復元</span>'; rs.addEventListener('click', rsGo);
    document.body.appendChild(rs); rsB = rs;
    dockSync(); window.addEventListener('resize', planPlace); setTimeout(planPlace, 400); setTimeout(planPlace, 1500);
    var vj = document.getElementById('v-judge'), ro = null;
    try { if (vj && window.MutationObserver) new MutationObserver(dockSync).observe(vj, { attributes: true, attributeFilter: ['hidden'] }); } catch (e) { /* なし */ }      // タブを かえた
    try {
      if (window.ResizeObserver) {
        // 第4.231版：上の 帯の 中に 置く とき（dockPut）は 帯の 下の 余白を かえる ＝ 見張って いる 帯の 高さが その場で かわる → 次の 描画の 前（planSoon）に まわす
        //   （その場で かえると「ResizeObserver loop completed with undelivered notifications」：GitHub の Mac run 206 の 報告に 出た）。前の 場所（カードの 右上）は 前の とおり その場で
        ro = new ResizeObserver(planRO); ro.observe(card); ro.observe(h);
        // カードより 上の もの（上の 帯・壁紙の 上の絵・お知らせ）の 高さが かわると カードの 場所が かわる（第4.168版：ボタンは 画面に 止まって いる ので 測り直す）
        var hd = document.querySelector('header.top'); if (hd) ro.observe(hd);
        for (var el = card; el && el !== document.body; el = el.parentNode) for (var p = el.previousElementSibling; p; p = p.previousElementSibling) if (p !== hd && !/^(SCRIPT|STYLE|LINK)$/.test(p.tagName)) ro.observe(p);
      }
    } catch (e) { /* なし */ }
    try {                                                                                                    // 判定タブの 上に あとから 入る もの（壁紙の 上の絵 #ksBnr）も 見張る
      if (vj && window.MutationObserver) new MutationObserver(function (ms) {
        ms.forEach(function (m) { [].forEach.call(m.addedNodes || [], function (n) { if (ro && n.nodeType === 1) ro.observe(n); }); });
        planPlace();
      }).observe(vj, { childList: true });
    } catch (e) { /* なし */ }
    // 第4.230版：上の 帯の 中の もの（ポイント・説明書・結果待ち・ミッション・データの 札・お知らせ）が ふえた・かわった・大きさが かわった → あいて いる 所を 測り直す
    try {
      var ti = document.querySelector('header.top .top-in');
      if (ti) {
        var ro2 = window.ResizeObserver ? new ResizeObserver(planSoon) : null, seen2 = [];
        var watch2 = function () { if (ro2) [].forEach.call(ti.children, function (e) { if (seen2.indexOf(e) < 0) { seen2.push(e); ro2.observe(e); } }); };
        watch2();
        if (window.MutationObserver) new MutationObserver(function () { watch2(); planSoon(); }).observe(ti, { childList: true, attributes: true, attributeFilter: ['class', 'style'] });
      }
    } catch (e) { /* なし */ }
    try { var sj = card.querySelector('#slotJudge'); if (sj && window.MutationObserver) { slotMo = new MutationObserver(planPlace); slotMo.observe(sj, { childList: true, subtree: true, characterData: true }); } } catch (e) { /* なし */ }      // データの 行を 作り直した・名前や 数が かわった
    setTimeout(kiseJump, 0); setTimeout(kiseJump, 1500);
    try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(planPlace); } catch (e) { /* なし */ }
    try { if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', planPlace); } catch (e) { /* なし */ }      // 壁紙の 字が あとから 読めた（チップの 幅が かわる）
    try { if (window.MutationObserver) new MutationObserver(function () { fitHold(1500); planPlace(); setTimeout(planPlace, 300); setTimeout(planPlace, 1200); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-ks'] }); } catch (e) { /* なし */ }      // 壁紙を かえた
  }
  // ---------- 第4.221版（まさちゃん 2026/11/25 12:07「トレーニングセンターのアイコンにお世話トークンの数が分かるように表示することって可能？」）----------
  //   トレーニングセンターの 丸の 右上に 今の お世話トークンの 数。数え方は tc_app.js の accrue と 同じ（5分ごとに 5個・25個 まで・時刻は 時計の 番人・
  //   もどらない 時計 seen より 前に しない）。まだ 開いた ことが ない ときは はじめの 5個（開いた ときから 数えはじめる）。
  //   書き直す とき：数が かわる 時刻（次の 5分：10分より 先は 10分ごとに 見直す）・閉じた（'tengel:tc'）・時計を たしかめた（'tengel:clock'）・アプリに もどった
  //   第4.230版（まさちゃん 2026/11/27 00:29「お世話トークン5分に５つから8分に５つに変更して！」）：8分ごとに 5個（tc_app.js の TOKEN_MIN と 同じ）
  var TK_EVERY = 8 * 60000, TK_STEP = 5, TK_MAX = 25, TK_FIRST = 5, WAIT_MAX = 600000;
  function clockNow() { try { var c = window.TengelClock; if (c && typeof c.now === 'function') { var t = +c.now(); if (isFinite(t) && t > 0) return t; } } catch (e) { /* なし */ } return Date.now(); }
  function tokens() {
    var s = live() || jget(TK); if (!s || s.v !== 1) return { n: TK_FIRST, wait: 0 };      // 形の ちがう 保存は tc_app.js も 使わない（はじめから）
    var n = Math.max(0, Math.min(TK_MAX, Math.round(+s.stock || 0))), at = +s.stockAt;
    if (n >= TK_MAX || !isFinite(at)) return { n: n, wait: 0 };
    var t = Math.max(clockNow(), +s.seen || 0), k = Math.floor((t - at) / TK_EVERY);
    if (k > 0) n = Math.min(TK_MAX, n + k * TK_STEP);
    return { n: n, wait: n >= TK_MAX ? 0 : at + (Math.max(0, k) + 1) * TK_EVERY - t };
  }
  var tkT = 0;
  function tcPaint() {
    clearTimeout(tkT); tkT = 0; if (!fab) return;
    var r = tokens();
    fabMark(fab, 'fabc tk' + (r.n ? '' : ' z'), String(r.n));
    var a = 'トレーニングセンター（お世話トークン ' + r.n + '個・押すと開くよ）'; if (fab.getAttribute('aria-label') !== a) fab.setAttribute('aria-label', a);
    if (r.wait > 0) tkT = setTimeout(tcPaint, Math.min(r.wait + 400, WAIT_MAX));
  }
  // ---------- 第4.221版（12:07「時間がやりたいレースの通知時間が来たら、推し馬のアイコンのところにも、通知が来てることが分かるようにして！」）----------
  //   推し馬の 丸の 右上に 🔔：作戦会議の 通知が オン（tengel.plan の on）で、予約した レースの 選んだ お知らせの 時刻（発走の ○分前）が 来て から 発走 まで。
  //   作戦会議を 開いた・閉じた 時刻（tengel.planseen：tc_plan.js）より あとに 来た お知らせ だけ ＝ 開いて 見たら 消える（次の お知らせの 時刻で また 出る）。発走を すぎたら 消える。
  //   🔔 が 出て いる ときに 押すと 作戦会議を 上（予約した レース）から 開く（ふだんは 推し馬の 欄）
  function planAlert() {
    var P = jget(PK), now = Date.now(), seen = +jget('tengel.planseen') || 0, on = false, next = 0;
    if (P && P.on && Array.isArray(P.races)) P.races.forEach(function (r) {
      var s = planStart(r); if (!s || s <= now) return;
      next = next ? Math.min(next, s) : s;                                   // 発走で 消す
      (r.notify || []).forEach(function (m) {
        var at = s - (+m) * 60000; if (!isFinite(at)) return;
        if (at <= now) { if (at > seen) on = true; } else next = Math.min(next, at);
      });
    });
    return { on: on, wait: next ? next - now : 0 };
  }
  var olT = 0;
  function oshiPaint() {
    clearTimeout(olT); olT = 0; if (!oshiB) return;
    var lk = !fHas('oshi'), r = lk ? { on: false, wait: 0 } : planAlert();      // 第4.252版：鍵の 間は 🔔 なし
    fLock(oshiB, lk);
    fabMark(oshiB, 'fabb', r.on ? '🔔' : null);
    var a = lk ? '推し馬（まだ使えないよ：作戦会議でやりたいレースを1回予約すると解放。押すと説明）' : r.on ? '推し馬（🔔 まもなく発走のレースがあるよ。押すと作戦会議のレースを開くよ）' : '推し馬（押すと作戦会議の推し馬の欄を開くよ）';
    if (oshiB.getAttribute('aria-label') !== a) oshiB.setAttribute('aria-label', a);
    if (r.wait > 0) olT = setTimeout(oshiPaint, Math.min(r.wait + 400, WAIT_MAX));
  }
  // ---------- 第4.252版：推し馬・思い出フィギュアの 鍵（はじめの 1回で 解放・その あとは ずっと）----------
  //   まさちゃん 2026/11/30 08:40「推し馬と思い出フィギュアのアイコンにもアプリの最初は、鍵を付けて！ ①推し馬は、作戦会議でやりたいレースを最初の1回予約すると解放にして！
  //     タップするとその説明も出してあげて！ ②思い出フィギュアは、思い出レースを最初の1回記録すると解放にして！タップするとその説明も出してあげて！
  //     ・タップすると説明がでるのは、未解放時のみね。・最初の1回解放したらあとは、ずっと解放ね！アプリを消したりしたらリセットする。」
  //   ・しるし：localStorage 'tengel.first'（{ oshi: 解放した 時刻, fig: 解放した 時刻 }）＝ この アプリの 中 だけ（アプリを 消すと 消える。キーチェーンの しるし〈marker〉・バックアップには 入れない。
  //     テスト版の「全部 リセット」でも 消える）。いちど 解放したら もどさない（レースを 消しても・思い出から 外しても）
  //   ・解放する とき：推し馬＝作戦会議に やりたい レースが 入った（作戦会議の 保存の 'tengel:plan'）／思い出フィギュア＝思い出の レースを 記録した（src.html の 'tengel:mem'：fig/fig_launch.js）
  //     →「🔓 ○○が 解放されたよ！」（下の 黒い 札・作戦会議・記録の 知らせの 後に）
  //   ・前の 版から 使って いる 人（この 版を はじめて 開いた とき）：推し馬を 登録して いる・作戦会議に レースが ある → 推し馬は 解放／思い出の レースが ある・フィギュアを 作った →
  //     思い出フィギュアは 解放（知らせは 出さない：fig は fig_launch.js が 記録を 読んだ 後に 見る）
  //   ・鍵の 間：丸の 右上に 🔒（TENGERカードバトルの 鍵と 同じ 形）・押すと 説明の 窓（fAsk：「やりたいレースを予約する」／「記録タブを開く」・「閉じる」）。
  //     作戦会議の 中の 推し馬の 欄も 鍵（tc_plan.js の oBoardHtml・行き先の 札）。説明が 出るのは 鍵の 間 だけ（解放した 後は いつもどおり 開く）
  var FK = 'tengel.first', FIRST = { oshi: '推し馬', fig: '思い出フィギュア' }, fBtn = {};
  function fGet() { var d = jget(FK); return d && typeof d === 'object' && !Array.isArray(d) ? d : {}; }
  function fHas(k) { return !!fGet()[k]; }
  function fSet(k, quiet) {
    if (!FIRST[k] || fHas(k)) return false;
    var d = fGet(); d[k] = new Date().toISOString(); jset(FK, d);
    if (!fHas(k)) return false;                                             // 書けなかった（ふつうは ない）
    try { document.dispatchEvent(new CustomEvent('tengel:first', { detail: { k: k } })); } catch (e) { /* なし */ }
    if (!quiet) setTimeout(function () {      // 作戦会議を 開いて いる 間は 出さない（下の 黒い 札は 作戦会議の 下に かくれる：作戦会議の 中の 推し馬の 欄に「🔓 解放されたよ」を 出す）
      if (k === 'oshi' && window.TCPlan && window.TCPlan.isOpen && window.TCPlan.isOpen()) return;
      note(k === 'oshi' ? '🔓 推し馬が解放されたよ！下の「推し馬」から使えるよ' : '🔓 思い出フィギュアが解放されたよ！下の「思い出フィギュア」から作れるよ');
    }, 1800);
    return true;
  }
  function fCss() {
    if (!document.getElementById('fabLkCss')) {
      var st = document.createElement('style'); st.id = 'fabLkCss';
      st.textContent = '#fabCol>button.lk::before{content:"🔒";position:absolute;right:-1px;top:-5px;z-index:2;font-size:15px;line-height:1;filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.6));pointer-events:none}'
        + '#fabCol.rw>button.lk::before{right:calc(50% - var(--fd) / 2);top:0;font-size:max(15px,calc(var(--fd) * .25))}'
        + '#firstOv{position:fixed;left:0;top:0;right:0;bottom:0;z-index:140;display:flex;align-items:center;justify-content:center;padding:calc(var(--sat,0px) + 16px) 16px calc(var(--sab,0px) + 16px);background:rgba(10,14,24,.55)}'
        + '#firstOv .fbox{width:100%;max-width:340px;box-sizing:border-box;background:var(--surface,#fff);color:var(--ink,#1b2333);border:1px solid var(--line,#d8d2c0);border-radius:14px;padding:18px 16px 16px;font-family:var(--font-body);font-size:14px;line-height:1.6;box-shadow:0 10px 30px rgba(0,0,0,.35)}'
        + '#firstOv h2{margin:0 0 8px;font-size:17px;line-height:1.4}#firstOv p{margin:0 0 8px}#firstOv .fsub{font-size:12.5px;color:var(--muted,#667)}'
        + '#firstOv .row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}#firstOv .row .btn{flex:1 1 auto}';
      document.head.appendChild(st);
    }
  }
  function fLock(b, on) { if (!b) return; fCss(); if (b.classList.contains('lk') !== !!on) b.classList.toggle('lk', !!on); }
  // 鍵の 間に 押した とき：説明の 窓（外を 押す・「閉じる」で 閉じる）。go＝説明の 下の 大きい ボタン（推し馬：作戦会議の「やりたいレースを予約」・思い出フィギュア：記録タブ）
  function fAsk(k) {
    if (!FIRST[k]) return;
    var old = document.getElementById('firstOv'); if (old) old.remove();
    fCss();
    var ov = document.createElement('div'); ov.id = 'firstOv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', FIRST[k] + 'の解放');
    ov.dataset.k = k;
    var body = k === 'oshi'
      ? '<p>作戦会議で<b>やりたいレースを1回予約</b>すると、推し馬が解放されるよ。</p><p class="fsub">推し馬は、好きな馬を25頭まで登録できるよ（名前・血統・備考）。作戦会議のお知らせの時刻が来ると、推し馬のボタンに🔔が出るよ。</p>'
        + '<div class="row"><button class="btn primary" type="button" data-first="go">やりたいレースを予約する</button><button class="btn ghost" type="button" data-first="no">閉じる</button></div>'
      : '<p><b>思い出のレースを1回記録</b>すると、思い出フィギュアが解放されるよ。</p><p class="fsub">結果を決めたレースの記録を開いて「思い出のレースに記録する」を押してね（単勝5連勝の記録からもできるよ）。思い出のレースをフィギュアにして、フィギュアブースに飾れるよ（作るときはポイントを使うよ）。</p>'
        + '<div class="row"><button class="btn primary" type="button" data-first="go">記録タブを開く</button><button class="btn ghost" type="button" data-first="no">閉じる</button></div>';
    ov.innerHTML = '<div class="fbox"><h2>🔒 ' + FIRST[k] + '</h2>' + body + '</div>';
    var prev = document.activeElement;
    var close = function () { ov.remove(); try { if (prev && prev.focus) prev.focus({ preventScroll: true }); } catch (e) { /* なし */ } };
    ov.addEventListener('click', function (e) {
      var b = e.target.closest('[data-first]');
      if (!b) { if (e.target === ov) close(); return; }
      close();
      if (b.dataset.first !== 'go') return;
      if (k === 'oshi') planOpen({ add: true });
      else { var t = document.querySelector('.tabbar button[data-tab=rec]'); if (t) t.click(); try { window.scrollTo(0, 0); } catch (e2) { /* なし */ } }
    });
    ov.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
    document.body.appendChild(ov);
    try { var f = ov.querySelector('[data-first=go]'); if (f) f.focus({ preventScroll: true }); } catch (e) { /* なし */ }
  }
  function planHas() { var P = jget(PK); return !!(P && Array.isArray(P.races) && P.races.some(function (r) { return r && r.id; })); }
  // 作戦会議が かわった：やりたい レースが 入って いれば 推し馬を 解放（はじめての とき だけ 知らせる）
  function planFirst() { if (!fHas('oshi') && planHas()) fSet('oshi', false); oshiPaint(); }
  window.TengelFirst = { has: fHas, set: fSet, ask: fAsk, lock: fLock };
  function marks() { tcPaint(); oshiPaint(); }
  function boot() {
    if (document.getElementById('tcFab')) return;
    // 第4.165版：推し馬 → 作戦会議の「推し馬」の 欄を すぐ 開く。順（order）：第4.176版から トレーニングセンター 0 → 推し馬 1 → カードバトル 2 → 思い出フィギュア 3
    //   第4.221版：🔔 が 出て いる ときは 作戦会議の 上（予約した レース）から 開く
    oshiB = fabAdd({ id: 'oshiFab', order: 1, name: ['推し馬'], aria: '推し馬（押すと作戦会議の推し馬の欄を開くよ）', img: 'tc_icon_oshi.webp', fb: ['推し馬', '#BFE6C4', '#E2B33C', '#5B3412'], tap: function () { if (!fHas('oshi')) { fAsk('oshi'); return; } planOpen(planAlert().on ? null : { oshi: true }); } });      // 第4.252版：鍵の 間は 説明
    fab = fabAdd({ id: 'tcFab', order: 0, name: ['トレーニング', 'センター'], aria: 'トレーニングセンター（押すと開くよ）', img: 'tc_icon_tc.webp', fb: ['トレセン', '#1F5A2E', '#E2B33C', '#FFF3C4'], tap: function () { open(); } });
    planBoot();
    if (!fHas('oshi') && (planHas() || oshiLoad().length)) fSet('oshi', true);      // 第4.252版：前の 版から 使って いる 人（推し馬が いる・作戦会議に レースが ある）
    marks();
    document.addEventListener('tengel:tc', tcPaint);
    document.addEventListener('tengel:clock', tcPaint);
    document.addEventListener('tengel:plan', planFirst);      // 第4.252版：やりたい レースが 入ったら 推し馬を 解放（→ oshiPaint）
    document.addEventListener('visibilitychange', function () { if (!document.hidden) marks(); });
    window.addEventListener('pageshow', marks);
  }
  // 第4.320版：お知らせを 押した とき、行き先の 上に 出て いる 画面（カードバトル・思い出フィギュア・トレーニングセンター・作戦会議）を 閉じる
  //   （前は、カードバトルや トレーニングセンターを 開いた まま 押すと、行き先が その うしろで 開いて 見えなかった）。tc＝トレーニングセンターは 開いた まま（行き先が その 中）
  //   カードバトルの 対戦の 途中は 閉じない（とちゅうで やめると 負けに なる）→ false・「対戦が終わったら見てね」
  window.TengelFront = function (tc) {
    try {
      var cb = window.CBApp, T = cb && cb._t, fg = window.FigApp, pl = window.TCPlan;
      if (cb && document.querySelector('#cbOv.on')) {
        if (T && T.match && !T.ended) { T.toast('対戦が終わったら見てね', 3); return false; }
        cb.close();
      }
      if (fg && document.querySelector('#fgOv.on')) fg.close();
      if (!tc && pl && pl.isOpen && pl.isOpen()) pl.close();
      if (!tc && tcIsOpen() && window.TCApp) window.TCApp.close();
    } catch (e) { /* なし */ }
    return true;
  };
  // 通知を 押した（作戦会議）→ トレーニングセンターの 作戦会議を 開く
  document.addEventListener('tengel:native', function (e) {
    var d = e.detail || {}, id = d.name === 'notify' && d.payload ? String(d.payload.id || '') : '';
    if (/^plan-/.test(id)) { if (window.TengelFront(true)) open({ plan: true }); }
    else if (/^tc-/.test(id) && window.TengelFront(true) && !tcIsOpen()) open();      // 第4.320版：お世話トークン・金のうんちの お知らせ
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
