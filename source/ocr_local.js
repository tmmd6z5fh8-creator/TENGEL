// ===== 画像の読み取り（アプリ版）：端末の中で読んだ文字（Apple の Vision）から、オッズ画面の表を組み立てる =====
// 入力：画像ごとの行の配列 [{ text, x, y, w, h }]（位置は画像の左上が原点・0〜1）
// 出力：Web版の読み取り（Claude）と同じ形 { venue, date, r, dist, surface, baba, n, horses:[{no,tan,fuku}], s1:{combo,odds}, s5, s10 }
//       ＋ names：{ 馬番: 馬の名前 }（第4.170版：表の 行に 名前が 写って いる とき だけ。読めなければ null）
// 画面に書かれている数字と文字だけを使う。読めない項目は null（推測や計算で埋めない）。
(function (root) {
  'use strict';
  var BABA = ['不良', '稍重', '重', '良'];
  // 全角→半角、記号のそろえ（ダッシュ・波線・丸数字）
  var CIRCLED = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱';
  function norm(s) {
    // 第4.269版（まさちゃん 12/06 14:52「このレース10Rじゃなくて、1Rになってしまう原因明確にして改善して！」）：
    //   丸数字の すぐ あとに 数字（見出しの「…①10R」）→ 先に あいだを あける。NFKC で「①」が「1」に なる ので、あけないと「110R」に つながって R が 読めなかった
    //   （下の 丸数字の 置きかえは NFKC の あとでは もう 丸数字が ない ため 働いて いなかった）
    s = String(s == null ? '' : s).replace(/([①-⑳⓪⓵-⓾❶-➓])(?=\s*[0-9０-９])/g, '$1 ').normalize('NFKC');
    s = s.replace(/[①-⑱]/g, function (c) { return ' ' + (CIRCLED.indexOf(c) + 1) + ' '; });
    s = s.replace(/[‐‑‒–—―−－→⇒➡▶►＞>⟶⟹⇨➔➙➛➜➝➞➟➠➢➣➤⭢⇾⇢↠↣↦⟼▸▹▻⊳─━⎯⁃﹣›〉》❯»⟩▷⯈〜]/g, '-').replace(/(\d)\s*[ー一]\s*(?=\d)/g, '$1-').replace(/(\d)\s*-(?:\s*-)+\s*(?=\d)/g, '$1-').replace(/[〜～~]/g, '~').replace(/[：]/g, ':').replace(/倍/g, ' ');
    return s.replace(/\s+/g, ' ').trim();
  }
  var RE = {
    int: /^\d{1,3}$/,
    //   第4.317版：カンマの ない 4けた 以上の オッズ（「1088.7」「21798.4」：Yahoo!競馬 などの 大きい オッズ）も 小数
    dec: /^(?:\d{1,3}(?:,\d{3})+|\d{1,6})\.\d{1,2}$/,
    range: /^((?:\d{1,3}(?:,\d{3})+|\d{1,6})\.\d{1,2})\s*[-~]\s*((?:\d{1,3}(?:,\d{3})+|\d{1,6})\.\d{1,2})$/,
    combo: /^(\d{1,2})\s*-\s*(\d{1,2})\s*-\s*(\d{1,2})$/,
    dash: /^[-~]$/
  };
  function num(t) { return parseFloat(String(t).replace(/,/g, '')); }
  // 1つの文字列をトークンに分ける（「5ホース」→「5」「ホース」、「第9競走」→「第」「9」「競走」、「1.1-」「1.3」→「1.1」「-」「1.3」）
  // 範囲（1.1-1.3）と組番（6-2-10）はそのまま1つ
  // 第4.317版（まさちゃん 12/20「今までにないパターンで来ても読み取れるようにして！」）：数字の 所で まちがえやすい 字を 直す（小数の 形に なる とき だけ）。
  //   O・o→0、l・I・|→1（「1O.5」→ 10.5、「2l.5」→ 21.5）。点を「,」と 読んだ「25,8」（「,」の あとが 1けた：千の 区切りでは ない）→ 25.8
  function fixDigits(w) {
    if (/^\d{1,3},\d$/.test(w)) return w.replace(',', '.');
    if (!/[OoIl|]/.test(w) || !/\d/.test(w) || !/^[\dOoIl|]{1,4}\.[\dOoIl|]{1,2}$/.test(w)) return w;
    var m = w.replace(/[Oo]/g, '0').replace(/[Il|]/g, '1');
    return /^\d{1,4}\.\d{1,2}$/.test(m) && !/^0\d/.test(m) ? m : w;
  }
  function tokens(text) {
    var s = norm(text).split(' ').map(fixDigits).join(' ').replace(/(\d)([^\d.,\-~\s])/g, '$1 $2').replace(/([^\d.,\-~\s])(\d)/g, '$1 $2')
      .replace(/(\d)-(?=\s|$)/g, '$1 -').replace(/(^|\s)-(?=\d)/g, '$1- ');
    return s.split(' ').map(function (t) { return t.replace(/^[.,]+|[.,]+$/g, ''); }).filter(Boolean);
  }
  function kind(t) {
    if (RE.range.test(t)) return 'range';
    if (RE.combo.test(t)) return 'combo';
    if (RE.dec.test(t)) return 'dec';
    if (RE.int.test(t)) return 'int';
    if (RE.dash.test(t)) return 'dash';
    return 'text';
  }
  // 行（同じ高さに並んでいる文字）にまとめる
  // 第4.317版（GitHub の Mac の 本物の Vision・スマホの 出馬表の 形）：性齢と 斤量が つながった 字（「牡654.0」＝牡6 と 54.0・「牝」を「牛」と 読んだ 字も）→ 年齢と 斤量に 分ける
  //   （つながった まま だと 654.0 が 斤量の 列に まざり、斤量の 列を 単勝に した）
  function ageKin(ts) {
    var out = [];
    ts.forEach(function (t, k) { var m = k > 0 && /[牡牝騸セ牛]$/.test(ts[k - 1]) ? /^(\d{1,2})(\d{2}(?:\.\d)?)$/.exec(t) : null; if (m && +m[2] >= 48 && +m[2] <= 65 && (+m[2] * 2) % 1 === 0 && +m[1] >= 2) out.push(m[1], m[2]); else out.push(t); });
    return out;
  }
  function rows(lines) {
    // li＝lines の 何番目か（第4.255版：3連単の 表の 白い 四角の 読み直し〈triCells・triFix〉で 使う）
    var items = (lines || []).map(function (l, li) {
      if (!(l && l.text != null && norm(l.text))) return null;
      var h = +l.h || 0.01;
      return { text: norm(l.text), x: +l.x || 0, y: +l.y || 0, w: +l.w || 0, h: h, yc: (+l.y || 0) + h / 2, li: li };
    }).filter(Boolean).sort(function (a, b) { return a.yc - b.yc; });
    var out = [];
    items.forEach(function (it) {
      var r = out.length ? out[out.length - 1] : null;
      if (r && Math.abs(it.yc - r.yc) <= 0.55 * Math.max(it.h, r.h)) { r.items.push(it); r.yc = (r.yc * (r.items.length - 1) + it.yc) / r.items.length; r.h = Math.max(r.h, it.h); }
      else out.push({ yc: it.yc, h: it.h, items: [it] });
    });
    out.forEach(function (r) {
      r.items.sort(function (a, b) { return a.x - b.x; });
      r.text = r.items.map(function (i) { return i.text; }).join(' ');
      r.toks = [];
      r.items.forEach(function (i) {
        var ts = ageKin(tokens(i.text)), joined = ts.join(' '), len = Math.max(1, joined.length), off = 0;
        ts.forEach(function (t) {
          var x = i.x + i.w * off / len, xe = i.x + i.w * (off + t.length) / len;
          r.toks.push({ t: t, k: kind(t), x: x, xe: xe, li: i.li, one: ts.length === 1, h: i.h, yc: i.yc }); off += t.length + 1;
        });
      });
    });
    return out;
  }

  // ---- レース情報（開催場・日付・R・距離・ダ芝・馬場・頭数） ----
  var STOP = ['ダート', 'ダ', '芝', '良', '稍重', '重', '不良', '馬場', '発走', '天候', '晴', '曇', '雨', '小雨', '雪', 'オッズ', '単勝', '複勝', '馬連', '馬単', 'ワイド', '出馬表', '結果', '人気', '締切', '確定', '本日', '今日', '明日', '昨日', '前日', '当日'];
  // ---- 馬場（第4.251版：まさちゃん 11/29 22:58「東京の7Rは、馬場を読み取れず」）----
  //   出馬表の「天候:晴 ダート:良」。端末の 文字認識（Vision：言葉の 直しは 切って いる）は、のばす 音の「ー」を 漢字の「一」や「-」に、「ト」を「卜」に、
  //   区切りの「:」を「;」「.」「|」などに 読む ことが ある → その 形でも 読む。馬場の 字も「良」→「艮」・「稍」→「梢」「捎」に 読める ことが ある（その 所 だけ 直す）。
  //   ①「馬場：良」「馬場状態 稍重」（前と 同じ：あとに 字が つづいても よい「馬場：良発走 18:05」）
  //   ②「ダート:良」「芝:稍重」「ダ一ト;良」（芝と ダートが ある 画面〈障害〉は 読めた コースの ほう）
  //   ③「(稍重)」　④「天候:晴 良」（コースの 字が 読めなかった）
  //   ②④の あとは 字の おわりか、つぎの 項目の 字（発走・天候・本賞金・距離・頭数 など）だけ（「重賞」の「重」は 馬場に しない）
  var BV = '(不\\s*[良艮]|[稍梢捎]\\s*重|重|[良艮])', BSEP = '\\s*[:;・.,|!lI]?\\s*', BEND = '(?=$|[^一-龥]|[発天本距頭出晴曇雨雪馬芝締時])';
  var B_BABA = new RegExp('馬\\s*場(?:\\s*状\\s*態)?' + BSEP + BV), B_PAREN = new RegExp('[（(]\\s*' + BV + '\\s*[)）]');
  var B_SURF = new RegExp('(ダ\\s*[ーｰ一\\-~]?\\s*[トド卜]|ダ|芝|障\\s*害|障)' + BSEP + BV + BEND, 'g');
  var B_WX = new RegExp('天\\s*[候侯]' + BSEP + '(?:晴|曇|雨|小\\s*雨|雪|小\\s*雪)\\s*' + BV + BEND);
  //   第4.316版（まさちゃん 12/19 20:14 の 画面：「曇 重 ダ 1600m 右回り 9頭」「19:45 ダ1600m 右 9頭 曇 ☁重」）：「天候」の 字が ない・天気の 絵（☁）が 間に ある
  //   第4.316版（2回目・GitHub の Mac の 本物の Vision）：天気の 絵（☁）を かなの「の」と 読んだ・すき間が なく なった（「右9頭曇の重」）
  //   → 間の 1字の かな・英字も（「ダ」は のぞく：「曇 ダ：重」は 上の B_SURF）・天気の 前が「頭」「右」「左」「内」「外」でも
  var B_WX2 = new RegExp('(?:^|[^一-龥]|[頭右左内外])(?:晴|曇|雨|小\\s*雨|雪|小\\s*雪)[ \\t]*(?:(?:[^\\s\\d一-龥ぁ-んァ-ヶA-Za-z]{1,2}|[ぁ-んァ-タチ-ヶA-Za-z])[ \\t]*)?' + BV + BEND);
  //   第4.317版（GitHub の Mac の 本物の Vision・横向きの iPad の 見本）：距離の すぐ あとの 馬場（「ダ1500m良12頭」：すき間なしで つながった）
  var B_DIST = new RegExp('\\d{3,4}\\s*(?:m|ｍ|メートル)\\s*' + BV + '(?=\\s*\\d{1,2}\\s*頭|' + BEND.slice(3));
  function babaFix(s) { return String(s).replace(/\s+/g, '').replace(/艮/g, '良').replace(/[梢捎]/g, '稍'); }
  function babaOf(text, surface) {
    var t = String(text == null ? '' : text).split('\n').map(norm).join('\n'), m;
    if ((m = B_BABA.exec(t))) return babaFix(m[1]);
    var re = new RegExp(B_SURF.source, 'g'), hits = [];
    while ((m = re.exec(t))) hits.push({ s: /芝/.test(m[1]) ? '芝' : /障/.test(m[1]) ? '障' : 'ダ', b: babaFix(m[2]) });
    if (hits.length) { var h = surface ? hits.filter(function (x) { return x.s === surface; })[0] : null; return (h || hits[0]).b; }
    if ((m = B_PAREN.exec(t))) return babaFix(m[1]);
    if ((m = B_WX.exec(t))) return babaFix(m[1]);
    if ((m = B_WX2.exec(t))) return babaFix(m[1]);
    if ((m = B_DIST.exec(t))) return babaFix(m[1]);
    return null;
  }
  function header(rs, all) {
    var H = { venue: null, date: null, r: null, dist: null, surface: null, baba: null, n: null };
    var text = all.join('\n');
    var m;
    // R（レース番号）
    //   第4.233版（まさちゃん 11/27 20:20「一枚目を送ってるのに二枚目になる理由を見つけて改善して！」＝11R の 画面が 9R に なった）：
    //   画面の 上の レースの 切りかえの 並び（「9R 10R 11R 12R」：1つの 行に ちがう R が 2つ 以上）は、どれが 選ばれて いるか 字では わからない
    //   （下線や 色 だけ）ので、R と レース名には 使わない。ほかの 行（見出し「11R 2026年11月27日(金)」など）の R を 使う。ほかに なければ null（手で 入れて もらう）
    //   第4.269版：R の 読みまちがい（「1OR」・「…5110R」）を 直して から 見る（rFix）
    var rPat = R_PAT;
    var rtext = all.map(function (s) { s = rFix(s); return tabRow(s, rPat) ? '' : s; }).join('\n');
    for (var i = 0; i < rPat.length && H.r == null; i++) {
      var re = new RegExp(rPat[i].source, 'g');
      while ((m = re.exec(rtext))) { var r = +m[1]; if (r >= 1 && r <= 12) { H.r = r; break; } }
    }
    // 開催場：R の前の短い言葉（「○○競馬場 9R」「○○ 第9競走」）。名前の一覧は持たない（画面に書いてあるものだけ）
    //   第4.233版：開催場を えらぶ 札の 下向きの 印（「○○ ⌄ 9R 10R …」：v・∨・〜 などに 読める）が 間に あっても 読む（日本語と 数字 でない 1〜2字）
    //   第4.239版（まさちゃん 11/28 15:40：出馬表の 画面〈「開催選択へ レース選択へ」の すぐ 下に「1R 2R …」〉で 開催場が「ス選択へ」に なって いた）：
    //   ① 開催の 書き方「5回京都7日」「第8回大井競馬第3日」が あれば その 開催場（いちばん たしか）
    //   ② ない ときは 前の 形（R の 前の 短い 言葉）。リンクや ボタンの 言葉（選択・一覧・開催・「〜へ」）は 開催場に しない
    //   第4.275版（まさちゃん 12/07 21:06「このレースで何故か名古屋の12Rになった。原因を見つけて改善して！」：南関東の 公式アプリの 人気順の 画面〈開催場の 札「○○ ∨」の 右に「9R 10R 11R 12R」〉）：
    //   札の 下向きの 印（絵）を 端末の 文字認識が かなの「く」「レ」「ン」などに 読むと、R の 前の 言葉の 形に ならず 開催場が 読めなかった（入力に 前の レースの 開催場が のこった）
    //   → ③ 印が かな 1〜2字（く・レ・ン・ソ・ノ・へ・ヘ・シ）に 読めても よい ④ 合う 所を ぜんぶ 見る（はじめに 合った 所が 開催場の 言葉で なくても つぎを 見る）
    //     ⑤ それでも ない ときは 切りかえの 並び（ちがう R が 2つ 以上の 行）の 左はしの 漢字 2〜4字（札は 並びの 左）
    if ((m = /(?:^|[^\d])\d{1,2}\s*回\s*([一-龥]{2,3}?)(?:競馬場|競馬)?\s*(?:第\s*)?\d{1,2}\s*日/.exec(text)) && STOP.indexOf(m[1]) < 0) H.venue = m[1];
    else H.venue = venueOf(rs, all);      // 第4.316版：同じ 行の「○○ 第N競走」→ 見出し「○○ NR」→ 切りかえの 並び → R の 見出しの すぐ 上 → 前の 形
    // 日付
    if ((m = /(20\d{2})\s*[年/.\-]\s*(\d{1,2})\s*[月/.\-]\s*(\d{1,2})/.exec(text))) { H.date = m[1] + '-' + pad(m[2]) + '-' + pad(m[3]); H.dateY = true; }
    else if ((m = /(\d{1,2})\s*月\s*(\d{1,2})\s*日/.exec(text)) || (m = /(?:^|[^\d/.])(\d{1,2})\/(\d{1,2})\s*[(（]?\s*[月火水木金土日]/.exec(text))) {
      var mo = +m[1], dy = +m[2];
      if (mo >= 1 && mo <= 12 && dy >= 1 && dy <= 31) {
        var now = new Date(), y = now.getFullYear(), d = new Date(y, mo - 1, dy);
        if (d - now > 60 * 86400000) y -= 1;
        else if (now - d > 350 * 86400000) y += 1;      // 第4.331版：年末に 年の はじめの レース（「1月2日」など）を 読んだ とき → 次の 年（前は 今年の 1月2日 ＝ 締切済みに なって 予約できなかった）
        H.date = y + '-' + pad(mo) + '-' + pad(dy);
      }
    }
    // 距離・ダ芝（「ダ1400m」「芝 1,600m」「1200m」「ダート900m」）
    //   第4.277版（まさちゃん 12/08 18:20「レース読み込みで900m代の場合、mを読み込めないことがある 原因を明確にして改善して！」）：
    //   数の 形が「1〜2けた ＋（,）＋ 3けた」＝ 4けた だけ だった → 900m・820m など 3けたの 距離（800〜999m）は 一度も 読めて いなかった
    //   （下の「ダ」の あとの 数も 4けた・1000 以上 だけ）。3けたも 読む（800〜4000m の 間 だけ：前と 同じ）。
    //   前に 数字・「,」・「.」が つづく 時は 読まない（「12900m」の「2900m」・「1,400m」の「400m」を 距離に しない）。
    //   「ダート」の のばす 音や「ト」が「一」「-」「卜」に 読めても コースは ダ（馬場と 同じ 読み方）・「m」が「rn」に 読めても 距離
    var SURF = '(ダ\\s*[ーｰ一\\-~]?\\s*[トド卜]|ダ|芝|障\\s*害|障)';
    var dre = new RegExp('(^|[^\\d,.])' + SURF + '?\\s*(\\d{1,2}[,.]\\d{3}|\\d{3,4})\\s*(?:m|M|ｍ|rn|メートル)(?![a-zA-Z])', 'gm');      // 第4.316版：「1.600m」も
    while ((m = dre.exec(text))) {
      var dist = +m[3].replace(/[,.]/, '');
      if (dist >= 800 && dist <= 4000) { H.dist = dist; if (m[2]) H.surface = /芝/.test(m[2]) ? '芝' : /ダ/.test(m[2]) ? 'ダ' : null; break; }
    }
    if (H.dist == null && (m = new RegExp('(^|[^\\d,.])(ダ\\s*[ーｰ一\\-~]?\\s*[トド卜]|ダ|芝)\\s*(\\d{3,4})(?![\\d,.])', 'm').exec(text))) { var d2 = +m[3]; if (d2 >= 800 && d2 <= 4000) { H.dist = d2; H.surface = /芝/.test(m[2]) ? '芝' : 'ダ'; } }
    if (H.surface == null && H.dist != null) { if (/ダ\s*[ーｰ一\-~]\s*[トド卜]/.test(text)) H.surface = 'ダ'; else if (/(^|[^぀-ヿ一-龥])芝([^぀-ヿ一-龥]|$)/m.test(text)) H.surface = '芝'; }
    // 馬場（「馬場：良」「ダート 良」「(稍重)」か、単独の語）
    //   第4.251版（まさちゃん 11/29 22:58：出馬表の「天候:晴 ダート:良」で 馬場が 読めなかった）：読みまちがいの 形も 読む（babaOf）
    H.baba = babaOf(text, H.surface);
    if (!H.baba) {
      rs.forEach(function (r) { if (H.baba) return; r.toks.forEach(function (t) { var tt = t.t.replace(/^[^一-龥ぁ-んァ-ヶ\w]+/, ''); if (!H.baba && BABA.indexOf(tt) >= 0) H.baba = tt; }); });      // 第4.316版：記号つき（「☁重」）も
    }
    // 頭数（「12頭」「12頭立て」「全12頭」。第4.233版：「出走頭数：12」「頭数 12」「登録頭数 12」も・まさちゃん 11/27 21:48「出馬数、レース名が抜けやすいから抜けないように改善して！」）
    if ((m = /(\d{1,2})\s*頭(?!\s*数)/.exec(text)) || (m = /頭\s*数\s*[:：]?\s*(\d{1,2})(?![\d.:])/.exec(text))) { var n = +m[1]; if (n >= 2 && n <= 18) H.n = n; }
    // 発走時刻（「発走 18:05」「18:05 発走」。なければ 9:00〜21:59 の時刻が1つだけのとき）：同じレースの読み直しの見分けに使う
    //   第4.227版（まさちゃん 11/26 17:07「レース判定で、画像を読み込んでから、まもなく締め切りレースが締め切りレースになってる！」）：
    //   ・スクショの いちばん 上の iPhone の 時計（英数字と 日付 だけの 字の 時刻：clockless）と、オッズの 時刻（「18:00現在」「更新 18:00」）は 発走に しない
    //     （画面に ほかの 時刻が ないと、スクショを とった 時刻が 発走に なって「発走 ○○ を過ぎている」で 締切済みに なる）
    //   ・「発走時刻 18:05」「発走予定 18:05」も 読む（前は「発走」の すぐ あとの 時刻 だけ）
    H.start = null;
    var tt = clockless(rs);
    //   第4.317版：行を またがない（「…20:55発走」の 下の 行の「14:46現在」を 発走に した）・あとに「現在」「時点」「更新」の ある 時刻は オッズの 時刻
    if ((m = /発走[^\S\n]*(?:予定[^\S\n]*)?(?:時刻|時間)?[^\S\n]*[:：]?[^\S\n]*(\d{1,2}):(\d{2})(?![^\S\n]*(?:現在|時点|更新))/.exec(tt)) || (m = /(\d{1,2}):(\d{2})[^\S\n]*発走/.exec(tt))) H.start = pad(m[1]) + ':' + m[2];
    else {
      var times = [], tre = /(?:^|[^\d:])(\d{1,2}):(\d{2})(?![\d:])/g;
      while ((m = tre.exec(tt))) {
        var hh = +m[1], mm = +m[2], te = m.index + m[0].length, ts = te - m[1].length - 3;
        if (/(?:現在|更新)\s*(?:時刻|時間)?\s*[:：]?\s*$/.test(tt.slice(Math.max(0, ts - 12), ts)) || /^\s*(?:現在|時点|更新)/.test(tt.slice(te, te + 6))) continue;   // オッズの 時刻
        if (hh >= 9 && hh <= 21 && mm <= 59) times.push(pad(hh) + ':' + m[2]);
      }
      if (times.length === 1) H.start = times[0];
    }
    if (!H.start) {      // 第4.316版：「19:45 ダ1600m 右 9頭」（発走の 字が ない・ほかに オッズの 時刻「⟳19:34」が ある）
      tt.split('\n').some(function (ln) {
        var sm = /(?:^|[^\d:])(\d{1,2}):(\d{2})(?![\d:])/.exec(ln);
        if (!sm || !/\d\s*(?:m|ｍ|メートル)(?![a-zA-Z])|\d{1,2}\s*頭/.test(ln) || /現在|時点|更新|締/.test(ln) || +sm[1] < 9 || +sm[1] > 21 || +sm[2] > 59) return false;
        H.start = pad(sm[1]) + ':' + sm[2]; return true;
      });
    }
    // レース名（「第9競走 ○○特別」のように、R のあとに続く言葉。ない・読めないときは null。推測はしない）
    H.rname = null;
    if ((m = /(?:第\s*\d{1,2}\s*(?:競走|レース)|\d{1,2}\s*R(?![A-Za-z]))[^\S\n]+([^\s　]{2,20}(?:[^\S\n]+(?!ダ|芝|障|\d|発走|馬場)[^\s　]{1,12})?)/.exec(rtext))) {
      var nm = m[1].replace(/\s+/g, '');
      var bad = /^(ダート|ダ|芝|障害)?\d|^(発走|馬場|天候|単勝|複勝|馬連|馬単|ワイド|3連|オッズ|人気|出馬表|結果|締切|確定|頭|m)/.test(nm) || /(頭|m|倍|分|時|円)$/.test(nm) || BABA.indexOf(nm) >= 0 || STOP.indexOf(nm) >= 0;
      if (!bad && /[一-龥ぁ-んァ-ヶA-Za-z]/.test(nm)) H.rname = nm;
    }
    // 第4.233版：R の あとに 名前が ない（見出しの 下の 行に レース名：「11R 2026年11月27日(金)」の 下に「あいち県民の日特別 A(1 a)」）ときは、その 行から 読む（nameRow）
    if (!H.rname) H.rname = nameRow(rs, rPat);
    // 締切済みの印（第4.116版・まさちゃん「画像読み取りで締切済みレースは締切済みレースに記録される」）：画面に 発売が 終わった 言葉が あるか。
    //   読めた 言葉を そのまま 返す（判定は src.html：発走時刻を すぎて いる か・この 言葉が あるか）。
    //   「締切前」「オッズは締切前のものです」「締切 18:05」「締切時刻」「締切予定」「締切まで」「締切間近」は 締切の 前・予定の 表示なので 入れない（締切の あとに 続く 字で 見分ける）
    //   第4.227版：締切の 前の 表示（「まもなく締切」など：SOON）が あれば 言葉では 決めない（soon）・「18:03 締切」「締切順」なども 入れない（closedWord）
    var cw = closedWord(rs, all);
    H.closed = cw.word; H.soon = cw.soon;
    return H;
  }
  function pad(x) { return String(+x).padStart(2, '0'); }
  // レース名の 行（第4.233版）：R の 行の すぐ 下（3行まで）で、レース名らしい 言葉（特別・賞・杯・記念・カップ・ステークス・選抜・一般・新馬・未勝利・クラス・C1 など）の ある 行。
  //   R の すぐ 下 2行の うちは 言葉が なくても、日本語 3字 以上で ほかの 項目（発走・距離・頭数・馬場・日付・時刻・券種・ボタンの 字）で ない 行も。
  //   表の 見出し（馬番・馬名・人気とオッズ）より 下は 見ない。R が ない 画面は 上から 表の 見出しまでで、レース名らしい 言葉の ある 行 だけ
  var RN_KW = /(特別|賞|杯|盃|記念|カップ|ステークス|オープン|選抜|特選|一般|新馬|未勝利|勝クラス|クラス|ダービー|オークス|グランプリ|チャンピオン|トロフィー|スプリント|マイル|ジュベナイル|クラシック|チャレンジ|トライアル|ハンデ|重賞|[ABC][1-4]|[(（]G[1-3I]+[)）]|[(（]Jpn?[1-3I]+[)）])/;
  var RN_NG = /(混合|特指|[(（]指定|[[［]指定|定量|別定|馬齢|本賞金|コース|発走|ダート|芝\s*\d|障害|距離|\d\s*m(?![a-z])|\d\s*頭|頭数|天候|馬場|オッズ|人気|単勝|複勝|馬単|馬連|馬複|枠連|枠複|枠単|ワイド|3\s*連|三連|締\s*め?\s*切|発売|LIVE|更新|出走表|出馬表|投票|結果|払戻|TOP|入金|ポイント|メニュー|ログイン|現在|\d{1,2}:\d{2}|\d{4}\s*年|\d{1,2}\s*月\s*\d{1,2}\s*日|\d{1,2}\/\d{1,2}|お気に入り|レース一覧|予想|新聞|競馬場|競馬$|開催|ナイター$)/;
  // 第4.239版：特別で ない レースの 名前（クラス：「3歳以上 2勝クラス」「2歳 新馬」「3歳 未勝利」「3歳以上 オープン」）→ すきまを とって「3歳以上2勝クラス」。
  //   出馬表の 見出し（「12R 3歳以上 2勝クラス」）は 数字で 始まる ので 前は 名前に して いなかった（下の 行の「(混合)(特指) 定量」が 名前に なって いた）
  function className(t) {
    var m = /^([2-4])\s*歳\s*(以上)?\s*(新\s*馬|未\s*勝\s*利|[1-3]\s*勝\s*クラス|オープン)(?![一-龥ぁ-んァ-ヶ])/.exec(String(t || '').trim());
    return m ? (m[1] + '歳' + (m[2] || '') + m[3]).replace(/\s+/g, '') : null;
  }
  function nameRow(rs, pats) {
    var hdr = -1;
    for (var h = 0; h < rs.length && hdr < 0; h++) { var ht = rs[h].text; if (/馬\s*番|馬\s*名/.test(ht) || (/人気/.test(ht) && /オッズ|単勝/.test(ht))) hdr = h; }
    var lim = hdr >= 0 ? hdr : rs.length, ri = -1;
    var fx = rs.map(function (r) { return rFix(r.text); });      // 第4.269版：R の 読みまちがいを 直した 字
    for (var k = 0; k < lim && ri < 0; k++) { if (!tabRow(fx[k], pats) && pats.some(function (p) { return new RegExp(p.source).test(fx[k]); })) ri = k; }
    var from = ri >= 0 ? ri : 0, to = ri >= 0 ? Math.min(lim, ri + 4) : lim;
    for (var j = from; j < to; j++) {
      var t = rs[j].text;
      // R の 行は R を とった 残り。第4.269版：R の あとに 字が あれば あとの 字 だけ（「…5① 10R市川ステークス」→「市川ステークス」：前の ロゴの 字を 名前に 入れない）
      if (j === ri) { t = fx[j]; var rm = /第\s*\d{1,2}\s*(?:競走|レース|R)|\d{1,2}\s*R(?![A-Za-z])/.exec(t); if (rm) { var aft = t.slice(rm.index + rm[0].length).trim(); t = aft ? aft.replace(/第\s*\d{1,2}\s*(?:競走|レース|R)|\d{1,2}\s*R(?![A-Za-z])/g, ' ') : t.slice(0, rm.index); } }
      t = t.replace(/\s+/g, ' ').trim();
      t = t.replace(/\s*(?:詳細出馬表|出馬表|オッズ)$/, '').trim();      // 第4.269版：行の 右の ボタンの 字（オッズの 画面「テンゲルステークス［出馬表］」）は とる
      if (ri >= 0 && j <= ri + 2 && className(t)) return className(t);      // 第4.239版：R の 行か その 下 2行の クラス
      if (!t || /^\d/.test(t) || RN_NG.test(t) || BABA.indexOf(t) >= 0 || STOP.indexOf(t) >= 0) continue;
      var jp = (t.match(/[一-龥ぁ-んァ-ヶ]/g) || []).length;
      if (jp >= 2 && RN_KW.test(t)) return t.slice(0, 30);
      if (ri >= 0 && j > ri && j <= ri + 2 && jp >= 3 && t.length <= 30) return t;
    }
    return null;
  }
  // レースの 切りかえの 並び（第4.233版）：1つの 行に ちがう レース番号（1〜12）が 2つ 以上（「9R 10R 11R 12R」「1R 締切 2R 締切済 …」）
  function tabRow(s, pats) {
    var seen = {}, k = 0, m;
    pats.forEach(function (p) { var re = new RegExp(p.source, 'g'); while ((m = re.exec(s))) { var v = +m[1]; if (v >= 1 && v <= 12 && !seen[v]) { seen[v] = 1; k++; } } });
    return k >= 2;
  }
  // ---- 開催場（第4.316版：venueOf）----
  //   名前の 一覧は 持たない（画面に 書いて ある もの だけ）。①〜⑥の 順に さがし、はじめに 見つかった 言葉（リンクや ボタンの 言葉は のぞく：vOK）。
  //   前の 版までの 決まり（第4.233版：切りかえの 並び〈「9R 10R 11R 12R」〉の R は 使わない・札の 下向きの 印〈⌄ v ∨ 〜〉が 間に あっても 読む／
  //   第4.239版：「選択」「一覧」「開催」「〜へ」は 開催場に しない／第4.275版：印が かなの「く」「レ」「ン」などに 読めても よい・切りかえの 並びの 左はしの 漢字）は そのまま。
  //   第4.316版（まさちゃん 12/19 20:14・20:15 の 画面）：
  //   ・パソコン向けの 公式サイト：「高　知　第11競走」（2字の 開催場の 字の 間に すき間）が 読めず、上の 開催場の ボタン「◉帯広ば ◉高知 ◉佐賀」の さいごの「佐賀」と
  //     つぎの 行の「1R 2R …」が つながって「佐賀」に なって いた → すき間の ある 2字を つなぐ・同じ 行の「○○ 第N競走」を いちばん 先に・行を またいで
  //     切りかえの 並びに つながる ものは 使わない
  //   ・ネットの 出馬表：「12/19(土) ▼ 高知 ▼ 📅 ◀ 9R 11R ▶」（札と R の 間に 印が いくつも）→ 切りかえの 並びの 行は 印 4つ まで
  //   ・「高知 ∨　レース映像選択 ∨」の 下に「10R」（開催場が R の 見出しの 1つ 上の 行）
  var V_NG = /(オッズ|人気|単勝|複勝|馬場|入金|曜$|回$|日$|選択|一覧|開催|へ$|レース|情報|映像|ライブ)/;
  function vOK(v) { v = String(v || '').replace(/^(第|ダート|ダ|芝)/, ''); return v.length >= 2 && STOP.indexOf(v) < 0 && !/^[くレンソノへヘシマム]+$/.test(v) && !V_NG.test(v) ? v : null; }
  function venueOf(rs, all) {
    var L = all.map(function (s) { return rFix(s).replace(/(^|[^一-龥])([一-龥])[ 　]+([一-龥])(?=[ 　]*(?:第\s*\d{1,2}\s*(?:競走|レース|R)|\d{1,2}\s*R(?![A-Za-z])))/g, '$1$2$3'); });
    var tab = L.map(function (s) { return tabRow(s, R_PAT); }), m, i, v;
    // ① 同じ 行の「○○ 第N競走」「○○ 第Nレース」
    for (i = 0; i < L.length; i++) { var re1 = /([一-龥ぁ-んァ-ヶ]{2,5}?)(?:競馬場|競馬)?[ \t]*第[ \t]*\d{1,2}[ \t]*(?:競走|レース|R)/g; while ((m = re1.exec(L[i]))) { if ((v = vOK(m[1]))) return v; } }
    // ② 同じ 行の「○○ [印] NR」（切りかえの 並びで ない 行：見出し「高知 10R」）
    var re2s = '([一-龥ぁ-んァ-ヶ]{2,5}?)(?:競馬場|競馬)?(?:[ \\t]*[くレンソノへヘシマム]{1,2}[ \\t]*|[ \\t]*(?:[^\\s\\d一-龥ぁ-んァ-ヶA-Za-z]{1,2}[ \\t]*)?)(?:第)?[ \\t]*\\d{1,2}[ \\t]*(?:R(?![A-Za-z])|競走|レース)';
    for (i = 0; i < L.length; i++) { if (tab[i]) continue; var re2 = new RegExp(re2s, 'g'); while ((m = re2.exec(L[i]))) { if ((v = vOK(m[1]))) return v; } }
    // ③ 切りかえの 並びの 行の「○○ ⌄ 9R 10R …」（札と R の 間に 印・アイコンが 4つ まで）
    var re3s = '([一-龥ぁ-んァ-ヶ]{2,5}?)(?:競馬場|競馬)?(?:[ \\t]*[くレンソノへヘシマム]{1,2})?(?:[ \\t]*[^\\s\\d一-龥ぁ-んァ-ヶA-Za-z]{1,2}){0,4}[ \\t]*\\d{1,2}[ \\t]*R(?![A-Za-z])';
    for (i = 0; i < L.length; i++) { if (!tab[i]) continue; var re3 = new RegExp(re3s, 'g'); while ((m = re3.exec(L[i]))) { if ((v = vOK(m[1]))) return v; } }
    // ④ R の 見出し（切りかえの 並びで ない）の すぐ 上の 行の はじめの 漢字 2〜4字
    for (i = 1; i < L.length; i++) {
      if (tab[i] || !R_PAT.some(function (p) { return new RegExp(p.source).test(L[i]); })) continue;
      var up = /^\s*(?:[^\s\d一-龥ぁ-んァ-ヶA-Za-z]{1,2}\s*)?([一-龥]{2,4})(?:競馬場|競馬)?(?=$|\s|[^一-龥ぁ-んァ-ヶ\d])/.exec(L[i - 1]);
      if (up && (v = vOK(up[1]))) return v;
    }
    // ⑤ 前の 形（R の 前の 短い 言葉・行を またいで も よい）。行を またいで 切りかえの 並びに つながる もの（開催場の ボタンの 行の つぎの「1R 2R …」）は のぞく
    var pos = [], off = 0; L.forEach(function (s) { pos.push(off); off += s.length + 1; });
    var text = L.join('\n'), lineOf = function (q) { var k = 0; while (k + 1 < pos.length && pos[k + 1] <= q) k++; return k; };
    var vre = /([一-龥ぁ-んァ-ヶ]{2,5}?)(?:競馬場|競馬)?(?:[ \t]*[くレンソノへヘシマム]{1,2}\s*|\s*(?:[^\s\d一-龥ぁ-んァ-ヶ]{1,2}\s*)?)(?:第)?\s*\d{1,2}\s*(?:R(?![A-Za-z])|競走|レース)/g;
    while ((m = vre.exec(text))) {
      var a = lineOf(m.index), b = lineOf(m.index + m[0].length - 1);
      if (a !== b && tab[b]) continue;
      if ((v = vOK(m[1]))) return v;
    }
    // ⑥ 切りかえの 並びの 左はしの 漢字 2〜4字（札は 並びの 左）
    for (i = 0; i < L.length; i++) { if (!tab[i]) continue; var tv = /^\s*([一-龥]{2,4})(?:[くレンソノへヘシマム]{1,2})?(?=\s|[^一-龥ぁ-んァ-ヶ\d]|\d{1,2}\s*R|$)/.exec(L[i]); if (tv && STOP.indexOf(tv[1]) < 0) return tv[1]; }
    return null;
  }
  // ---- R の 読みまちがいの 直し（第4.269版：まさちゃん 12/06 14:52「このレース10Rじゃなくて、1Rになってしまう原因明確にして改善して！」）----
  //   中央の 出馬表の 見出し「（ロゴ）① 10R ○○ステークス」・オッズの 見出し「5回○○2日 10R 14:38現在オッズ」で R が 読めなかった：
  //   ① 丸数字（①）が NFKC で「1」に なり、すきま なしで 読めた とき「…5110R」に つながった（norm で あける・ここでは 丸数字が「1」と 読めた とき）
  //   ② 端末の 文字認識（Vision）は「10R」の「0」を 英字の「O」に 読む ことが ある（GitHub の Mac：架空の 切りかえの 並びの「10R」→「1OR」）
  //   → R が 読めない まま だと、入力に 前から 入って いた R（同じ 日・同じ 開催場：1R）が のこって いた（src.html の ocrNewRace でも 直した）
  var R_PAT = [/第\s*(\d{1,2})\s*(?:競走|レース|R)/, /(?:^|[^\d.])(\d{1,2})\s*R(?![A-Za-z])/, /(?:^|[^\d.])(\d{1,2})\s*レース/];
  function rFix(s) {
    return String(s == null ? '' : s)
      // ② 1〜12 に なる 2字（1・I・l・| ＋ 0・O・o／1・I・l・|／2）の あとに R：「1OR」「IOR」→「10R」・「1lR」→「11R」（前が 英数字の ときは しない）
      .replace(/(^|[^A-Za-z0-9])([1Il|])([0Oo]|[1Il|]|2)\s*R(?![A-Za-z])/g, function (m0, a, b, c) { return a + '1' + (/[0Oo]/.test(c) ? '0' : c === '2' ? '2' : '1') + 'R'; })
      // ① 英字の ロゴの あと・丸数字の 番号（1〜5）が すきま なしで R の 数に つながった（「…N5110R」→「…N51 10R」・「…NS110R」→「…NS1 10R」）
      .replace(/([A-Za-z]{2,}\s*\d)([1-5])(1[0-2]|[1-9])\s*R(?![A-Za-z])/g, '$1$2 $3R')
      .replace(/([A-Za-z]{3,})([1-5])(1[0-2])\s*R(?![A-Za-z])/g, '$1$2 $3R');
  }
  // R の 読める 所（第4.269版：pwa_shim.js の 読み直しで 使う）：画像の 行ごとに
  //   tabs＝切りかえの 並び（ちがう R が 2つ 以上の 行）：[{ yc, h, tabs: [{ r, x, xe }] }]（R の 字の 左右：Vision の 行の 中の 字の 位置から 見当）
  //   heads＝ほかの 行の R：[{ r, yc, h }]（行ごとに 最初の R）
  function rSpots(lines) {
    var tabs = [], heads = [];
    rows(lines).forEach(function (row) {
      var fx = rFix(row.text), m;
      if (tabRow(fx, R_PAT)) {
        var tb = [];
        row.items.forEach(function (it) {
          var t = rFix(it.text), len = Math.max(1, t.length), re = new RegExp(R_PAT[1].source, 'g');
          while ((m = re.exec(t))) {
            var v = +m[1]; if (!(v >= 1 && v <= 12)) continue;
            var s0 = m.index + m[0].indexOf(m[1]), s1 = m.index + m[0].length;
            tb.push({ r: v, x: it.x + it.w * s0 / len, xe: it.x + it.w * s1 / len });
          }
        });
        tb.sort(function (a, b) { return a.x - b.x; });
        if (tb.length) tabs.push({ yc: row.yc, h: row.h, tabs: tb });
        return;
      }
      for (var i = 0; i < R_PAT.length; i++) {
        var re2 = new RegExp(R_PAT[i].source, 'g'), hit = null;
        while ((m = re2.exec(fx))) { var r = +m[1]; if (r >= 1 && r <= 12) { hit = r; break; } }
        if (hit != null) { heads.push({ r: hit, yc: row.yc, h: row.h }); return; }
      }
    });
    return { tabs: tabs, heads: heads };
  }

  // ---- iPhone の 上の 時計（第4.227版）：スクショの いちばん 上（画像の 上から 4.5% まで）の、英数字と 日付 だけの 字（「17:58」「17:58 5G 87」・iPad の「17:58 11月26日(水)」）の 時刻。
  //   時刻を 読む ときは のぞく（ほかの 日本語の ある 字＝見出し「大井 9R 18:05」「発走 18:05」などは のぞかない）
  //   第4.247版（まさちゃん 11/29「iPhone以外の端末の場合でも改善できるようにできないかな？」）：ほかの 端末の 時計も のぞく
  //   ・上の はし：アイコン（✉ ◉ ▼ など：日本語で ない 字）・「午前／午後」（Android の「午後3:34」）が いっしょに 読めても 時計（clocky）
  //   ・下の はし（画像の 下から 4.5%）：パソコンの タスクバーの 時計（右の はしの 小さな「15:34」か、日付「2026/11/29」つき）
  //   第4.248版（GitHub の Mac の 本物の Vision：Android の 上の「15:34 ✉ ⊙」の アイコンが 日本語の 字に 読めて、時計が 発走に なった）：時刻の ほかの 字が
  //   アイコンの 読みまちがい くらい（日本語 1字まで・記号や 英数字と いっしょなら 3字まで）で、R や レースの 言葉（CLOCK_NG）が ない ときも 時計。
  //   「東京 15:40」（日本語 2字・記号 なし）・「大井 9R 18:05」（R）・「発走 18:05」は 時計に しない（前と 同じ）
  var CLOCK_NG = /発\s*走|締|現\s*在|更\s*新|競\s*走|レース|オッズ|競\s*馬|出\s*馬|単\s*勝|複\s*勝|\d\s*回|\d\s*R(?![a-zA-Z])/;
  function clocky(t) {
    if (!/\d{1,2}:\d{2}/.test(t)) return false;
    var rest = t.replace(/\d{1,2}:\d{2}/g, ' '), jp = (rest.replace(/[年月日曜火水木金土午前後]/g, '').match(/[぀-ヿ一-龥]/g) || []).length;
    if (!jp) return true;
    if (CLOCK_NG.test(t)) return false;
    return jp <= 1 || (jp <= 3 && /[^\s぀-ヿ一-龥\d]/.test(rest.replace(/[年月日曜火水木金土午前後()（）\/.:\-]/g, '')));
  }
  function isBar(it) { return clocky(it.text) && (it.yc < 0.045 || (it.yc > 0.955 && ((it.x >= 0.75 && it.w <= 0.25) || /\d{4}\s*[\/.\-]\s*\d{1,2}\s*[\/.\-]\s*\d{1,2}/.test(it.text)))); }
  function clockless(rs) {
    return rs.map(function (r) { return r.items.map(function (it) { return isBar(it) ? it.text.replace(/\d{1,2}:\d{2}/g, ' ') : it.text; }).join(' '); }).join('\n');
  }

  // ---- 締切済みの 言葉（第4.116版）と 締切の 前の 表示（第4.227版） ----
  //   SOON：締切が まだ 来て いない ことが はっきり 分かる 表示。画面に 1つでも あれば、言葉では 締切済みに しない（ほかの レースの「締切」の 札や メニューの「払戻金」が いっしょに 写って いても）
  //     まもなく締切・間もなく締め切ります・まもなく発売締切・もうすぐ締切／締切まもなく・締切間近・締切直前・締切目前・締切迫る・締切が近い／締切まで あと2分／あと3分で締切・5分後に締切／締め切ります・締切となります
  //     （「締切 まもなく発走」は 締切の あと なので 入れない）。上下 2段や となりの 字に わかれて 読めた とき（「まもなく」の 下に「締切」）も つなげて 見る
  var SOON = new RegExp([
    /(?:ま|間)\s*も\s*(?:な|無)\s*く\s*(?:発売\s*|投票\s*)?締\s*め?\s*切/.source,
    /(?:もう\s*すぐ|そろそろ|いよいよ)\s*(?:発売\s*|投票\s*)?締\s*め?\s*切/.source,
    /締\s*め?\s*切\s*り?\s*(?:が\s*)?(?:(?:ま|間)\s*も\s*(?:な|無)\s*く(?!\s*(?:発走|出走|スタート))|もう\s*すぐ|迫|間\s*近|直\s*前|目\s*前|近\s*[いしづく])/.source,
    /締\s*め?\s*切\s*り?\s*(?:まで|迄)\s*(?:の\s*)?(?:あと|残り|のこり|\d)/.source,
    /(?:あと|残り|のこり)\s*\d{1,3}\s*(?:分|秒)\s*(?:ほど\s*)?(?:で|後\s*に?)\s*(?:発売\s*|投票\s*)?締\s*め?\s*切/.source,
    /\d{1,3}\s*分\s*後\s*に?\s*(?:発売\s*|投票\s*)?締\s*め?\s*切/.source,
    /締\s*め?\s*切\s*り?\s*(?:ま\s*す|[とに]\s*な\s*り\s*ま\s*す)/.source
  ].join('|'));
  //   CLOSED：発売が 終わった 言葉（第4.116版の 表）。さいごの「締切」「発売締切」だけの 言葉は、前後の 字も 見る（bare）：
  //     あとに 前・時刻・予定・まで・時刻（18:05）・順・一覧・案内 など → 入れない／前に 時刻（「18:03 締切」：発走の 時刻の あとは 入れる）・「次の」→ 入れない／
  //     すぐ 下・となりの 字が 時刻や「前」「まで」など（上下 2段の「締切／18:03」）→ 入れない
  var CLOSED = /締\s*切\s*済\s*み?|締\s*め?\s*切\s*り?\s*ました|発売\s*(?:は\s*)?終了|確定\s*オッズ|オッズ\s*確定|最終\s*オッズ|結果\s*確定|払戻金|(?:発売\s*)?締\s*め?\s*切(?!\s*り?\s*(?:前|直前|直後|後|以\s*[降後]|間際|間近|が\s*近|時刻|時間|予定|まで|迄|[:：]?\s*\d|順|一覧|案内|情報|お知らせ|通知|アラーム|設定|予告))(?:\s*り)?/g;
  var NOTICE = /場\s*合|こ\s*と\s*が\s*(?:あ\s*り|ご\s*ざ\s*い)|変\s*動|表\s*示\s*さ\s*れ|示\s*し\s*ま\s*す|ご\s*注\s*意|ご\s*了\s*承|直\s*後|以\s*[降後]/;      // 第4.247版：説明の 文の しるし
  var BARE = /^(?:発売\s*)?締\s*め?\s*切(?:\s*り)?$/, AFTER_NG = /^\s*(?:[:：]?\s*\d{1,2}:\d{2}|前|直前|直後|後|以\s*[降後]|間際|間近|時刻|時間|予定|まで|迄|順|一覧)/;
  // b が a の すぐ 下（横に 重なる）か すぐ 右（行が わかれて 読めた とき）
  function near(a, b) {
    var h = Math.max(a.h, b.h), dy = b.yc - a.yc, ov = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
    if (dy > 0.3 * h && dy <= 1.9 * h && ov > 0) return true;
    return Math.abs(dy) <= 0.9 * h && b.x >= a.x + a.w - 0.01 && b.x - (a.x + a.w) <= 0.06;
  }
  function closedWord(rs, all) {
    var text = all.join('\n'), items = [], off = 0;
    rs.forEach(function (r, k) {
      var o = off;
      r.items.forEach(function (it) { items.push({ it: it, s: o, e: o + it.text.length, k: k }); o += it.text.length + 1; });
      off += all[k].length + 1;
    });
    var soon = SOON.test(text);
    for (var i = 0; i < items.length && !soon; i++) {
      for (var j = 0; j < items.length && !soon; j++) {
        var A = items[i].it, B = items[j].it;
        if (i !== j && (A.text + B.text).indexOf('切') >= 0 && near(A, B) && SOON.test(A.text + B.text)) soon = true;
      }
    }
    if (soon) return { word: null, soon: true };
    var re = new RegExp(CLOSED.source, 'g'), m;
    while ((m = re.exec(text))) {
      if (BARE.test(m[0]) && !bareOK(m.index)) continue;
      if (/前\s*日/.test(text.slice(Math.max(0, m.index - 8), m.index))) continue;      // 第4.241版：「前日最終オッズ」「前日発売は締め切りました」は 前の 日の 発売（レースは まだ）
      if (notice(m.index, m.index + m[0].length)) continue;      // 第4.247版：説明の 文（注意書き）の 中の 言葉
      // 第4.316版（まさちゃん 12/19 20:15 の 公式サイトの 画面：上の メニュー「本日のレース情報 月別開催日程 当日メニュー 当日払戻金」で 締切済みに なって いた）：
      //   メニュー・リンクの「当日払戻金」「本日の払戻金」「払戻金一覧」は 結果の 表示では ない（ほかに「出馬表」「オッズ」「〜情報」「〜日程」などが 3つ 以上 並ぶ 行も）
      if (/払\s*戻\s*金/.test(m[0]) && (/(?:当\s*日|本\s*日|前\s*日|昨\s*日|過\s*去|全)\s*(?:の\s*)?$/.test(text.slice(Math.max(0, m.index - 6), m.index)) || /^\s*(?:一\s*覧|検\s*索|照\s*会|情\s*報|ページ|へ)/.test(text.slice(m.index + m[0].length, m.index + m[0].length + 6)) || menuRow(m.index))) continue;
      return { word: m[0].replace(/\s+/g, ''), soon: false };
    }
    return { word: null, soon: false };

    // 第4.247版（まさちゃん 11/29 15:34 の スクショ：オッズの 画面の 下の 注意書き「発売締切直後に表示される最終オッズは、その後に競走除外が発生した場合、変動します。」の
    //   「発売締切」「最終オッズ」で、締切前の レースが 締切済みに なった）：説明の 文（注意書き・お知らせ）の 中の 言葉は 締切済みの 印に しない。
    //   文＝前は 同じ 行の「。」「！」「？」まで・後ろは「。」「！」「？」まで（行が かわっても 2行まで）・どちらも 60字まで。画面の 幅で 折り返しが ちがって も 同じ
    //   （iPhone・Android・iPad・パソコン）。説明の 文の しるし：「※」で 始まる・場合・ことがあります・変動・表示され・示します・ご注意・ご了承・直後・以降（NOTICE）
    function notice(s, e) {
      var ls = text.lastIndexOf('\n', s - 1) + 1, a = s, b = e, nl = 0;
      while (a > ls && s - a < 60 && !/[。！？!?]/.test(text[a - 1])) a--;
      while (b < text.length && b - e < 60 && !/[。！？!?]/.test(text[b])) { if (text[b] === '\n' && ++nl > 2) break; b++; }
      return /^\s*※/.test(text.slice(a, s)) || NOTICE.test(text.slice(a, b));
    }

    // メニューの 行（第4.316版）：その 言葉の 行に 字の かたまりが 4つ 以上・そのうち ボタンの 言葉（出馬表・オッズ・〜情報・〜日程・メニュー・一覧・結果・レース）が 2つ 以上
    function menuRow(p) {
      var own = null; items.forEach(function (x) { if (!own && x.s <= p && p < x.e) own = x; });
      if (!own) return false;
      var row = items.filter(function (x) { return x.k === own.k; });
      return row.length >= 4 && row.filter(function (x) { return /(出\s*[馬走]\s*表|オッズ|情\s*報|日\s*程|メニュー|一\s*覧|結\s*果|レース|開\s*催|払\s*戻)/.test(x.it.text); }).length >= 3;
    }

    function bareOK(p) {
      var before = text.slice(text.lastIndexOf('\n', p - 1) + 1, p), tb = /(\d{1,2}:\d{2})\s*(?:に|で|まで)?\s*$/.exec(before);
      if (tb && !/発走\s*(?:予定\s*)?(?:時刻|時間)?\s*[:：]?\s*$/.test(before.slice(0, tb.index))) return false;   // 「18:03 締切」（「発走 18:05 締切」は 入れる）
      if (/次\s*(?:の|回)?\s*$/.test(before)) return false;                                                        // 「次の締切」
      var q = p + Math.max(0, text.slice(p).search(/締/)), own = null;
      items.forEach(function (x) { if (!own && x.s <= q && q < x.e) own = x.it; });
      if (!own) return true;
      for (var n = 0; n < items.length; n++) {
        var o = items[n].it, ot; if (o === own) continue;
        if (near(own, o) && AFTER_NG.test(o.text)) return false;                                  // すぐ 下・となりが「18:03」「前」「まで」…
        if (near(o, own) && (((ot = /(\d{1,2}:\d{2})\s*(?:に|で|まで)?$/.exec(o.text)) && !/発走\s*(?:予定\s*)?(?:時刻|時間)?\s*[:：]?\s*$/.test(o.text.slice(0, ot.index))) || /次\s*(?:の|回)?$/.test(o.text))) return false;   // すぐ 上・となりが「18:03」「次の」
      }
      return true;
    }
  }

  // ---- 馬番の 列（第4.228版）----
  //   表の 行の 先頭の 整数（[人気] [枠] 馬番）の 数で いちばん 多い 数（L）の 行の、いちばん 右の 整数の 位置（cx）と 幅（cw）。3行 以上 なければ null
  //   list：[{ n：先頭の 整数の 数, x・xe：いちばん 右の 整数の 左と 右 }]
  function med(a) { a = a.slice().sort(function (p, q) { return p - q; }); return a[a.length >> 1]; }
  function numCol(list) {
    var cnt = {};
    list.forEach(function (x) { if (x.n) cnt[x.n] = (cnt[x.n] || 0) + 1; });
    var L = +Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a] || b - a; })[0] || 0;
    var std = list.filter(function (x) { return x.n === L; });
    if (!L || std.length < 3) return null;
    var cw = Math.max(0.008, med(std.map(function (x) { return x.xe - x.x; })));
    return { L: L, cx: med(std.map(function (x) { return (x.x + x.xe) / 2; })), cw: cw, tol: Math.max(0.6 * cw, 0.015) };
  }

  // ---- 第4.316版：組の 表（3連単・馬単 など）の 見出しの 下の 行（comboZones）----
  //   見出しの 行（数の ない 行）に「組番」「組み合わせ」「組合せ」→ その 下は 組の 表。「馬名」「馬番」「単勝」の 見出しの 行で もどる
  //   （ネットの 3連単の 画面〈「人気 選択 組み合わせ オッズ」〉の 行「1 ☑ 23.0」を 単勝の 行に して、単勝の 表を まちがえて いた）
  var COMBO_H = /組\s*(?:番|み?\s*合\s*わ?\s*せ)/, HORSE_H = /馬\s*名|馬\s*番|単\s*勝/;
  function comboZones(rs) {
    var z = false;
    return rs.map(function (r) {
      var nonum = !r.toks.some(function (t) { return t.k === 'dec' || t.k === 'range' || t.k === 'combo'; });
      if (nonum && COMBO_H.test(r.text)) { z = true; return false; }
      if (nonum && HORSE_H.test(r.text)) z = false;
      return z;
    });
  }
  // ---- 第4.316版：単勝の 表を「単勝の 列の 数」から 読む（bandHorses）----
  //   まさちゃん 12/19 20:14「一枚目〜三枚目、テンゲルで読み取れない … どんなパターンでも解決できるようにして！」：
  //   ・馬の 行が 3段（上＝名前・まん中＝馬番と 単勝・下＝騎手と 斤量／複勝は 上下 2段「1.5」「-2.0」）の アプリ
  //   ・出馬表の 行が 2段（上＝名前・オッズ・馬体重／下＝性齢・騎手・斤量・人気・増減）で、枠の 色の 馬番が 行の まん中
  //   → 1行の 字の 並び（horses）では 馬番と 単勝が べつの 行に なって 読めなかった。
  //   単勝の 見出し（「単勝」「単勝オッズ」・なければ「オッズ」）の 下の 小数の 列（いちばん 近い 列・斤量の 列〈49〜65 の .0／.5〉と（ ）の 中は のぞく）の 数ごとに
  //   1頭の 行（上下は となりの 行との まん中まで）を 作り、その 中の 単勝の 列より 左の 整数（1〜18）の 列の うち、馬番の 見出しに 近い 列
  //   （なければ 値が ばらばらの〈同じ 値が ない〉いちばん 右の 列：[人気] [枠] 馬番 の 順）を 馬番に する。性齢（牡5）・人気（3人気）・R（10R）の 数は 使わない。
  //   取消・除外・中止の 字の 行も 1頭（馬番 だけ：出走頭数の 計算）。同じ 馬番が 2つ → 使わない（べつの 表を 読んで いる）
  function hdrTok(rs, re) {
    var out = [];
    rs.forEach(function (r) {
      if (r.toks.some(function (t) { return t.k === 'dec' || t.k === 'range' || t.k === 'combo'; })) return;
      r.toks.forEach(function (t) { if (re.test(t.t)) out.push({ c: (t.x + t.xe) / 2, yc: t.yc, h: t.h, x: t.x, xe: t.xe }); });
    });
    return out;
  }
  function allToks(rs, area) {
    var T = [];
    rs.forEach(function (r, ri) {
      var tk = r.toks;
      tk.forEach(function (t, j) {
        if (area && t.yc >= area[0] && t.yc <= area[1]) return;
        T.push({ t: t.t, k: t.k, x: t.x, xe: t.xe, c: (t.x + t.xe) / 2, yc: t.yc, h: t.h, ri: ri, prev: tk[j - 1] || null, next: tk[j + 1] || null });
      });
    });
    return T;
  }
  function xClus(list, tol) {
    var s = list.slice().sort(function (a, b) { return a.c - b.c; }), out = [];
    s.forEach(function (q) { var g = out[out.length - 1]; if (g && q.c - g.e <= tol) { g.m.push(q); g.e = q.c; } else out.push({ m: [q], e: q.c }); });
    out.forEach(function (g) {
      g.c = med(g.m.map(function (q) { return q.c; }));
      g.x0 = Math.min.apply(null, g.m.map(function (q) { return q.x; })); g.x1 = Math.max.apply(null, g.m.map(function (q) { return q.xe; }));
    });
    return out;
  }
  function inParen(q) { return !!(q.prev && /[(（]$/.test(q.prev.t) && q.x - q.prev.xe < 0.02) || !!(q.next && /^[)）]/.test(q.next.t)); }
  // 行の しるし（yc の 順）ごとの 上と 下（となりの 行との まん中・行の 間かくの 0.6倍 まで）。返す 値は 行の 間かく
  function bands(an) {
    var ds = []; for (var i = 1; i < an.length; i++) ds.push(an[i].yc - an[i - 1].yc);
    var p = ds.length ? med(ds) : 0.03;
    //   第4.317版（いろいろな 形の 架空の 画面・字の 抜けの まね）：単勝の 読めない 行が 多いと 間かくの まん中の 値が 2行 ぶんに なる（帯が 広がって となりの 行の
    //   馬番が 入った）→ いちばん 小さい 間かくの ほぼ 整数倍に なって いる ときは、それぞれを その 倍の 数で 割った 値の まん中
    if (ds.length >= 3) {
      var mn = Math.min.apply(null, ds.filter(function (d) { return d > 0.003; }));
      if (mn > 0 && mn < 0.75 * p) {
        var fit = ds.filter(function (d) { var k = Math.round(d / mn); return k >= 1 && Math.abs(d / mn - k) < 0.2; });
        if (fit.length >= 0.8 * ds.length) p = med(fit.map(function (d) { return d / Math.round(d / mn); }));
      }
    }
    an.forEach(function (a, k) {
      var up = k ? (a.yc - an[k - 1].yc) / 2 : 0.6 * p, dn = k < an.length - 1 ? (an[k + 1].yc - a.yc) / 2 : 0.6 * p;
      a.y0 = a.yc - Math.min(up, 0.6 * p); a.y1 = a.yc + Math.min(dn, 0.6 * p);
    });
    return p;
  }
  // ---- 第4.317版：数字の つじつま（画面の 形に よらない たしかめ）----
  //   単勝の オッズは 売上の 割合から 決まる ので、全部の 馬の「1 ÷ 単勝」を 足すと 1 ÷ 払戻率（単勝の 払戻率 80% → 約 1.25）。小数の 切りすてで 少し 大きく、
  //   元返し（1.0）が ある と もっと 大きく なる → 1.12〜1.6 を「あり」と する。表の 一部 だけでも 1.6 を こえる ことは ない（複勝の 下の 値の 列・ちがう 数の 列を 単勝に しない）
  var TAN_LO = 1.12, TAN_HI = 1.6;
  //   第4.317版：合計が 下限より 小さくても よい 表＝1番人気が 1.2倍 まで（元返しに 近い レース：合計が 1.1 ほどに なる）
  function lowOK(vs) { return invSum(vs) >= TAN_LO || Math.min.apply(null, vs) <= 1.2; }
  //   第4.317版：取消・除外の 印（単勝の 所が「---」「****」など）
  var SCR_MARK = /^(?:[-ー一]{2,}|\*{2,})$/;
  //   取消・除外の 言葉（せまい 列で 折り返した「発走除」「競走除」も）
  var SCR_WORD = /取消|除外|中止|[発競出]走除|出走取/;
  //   第4.317版：馬番が 1つずつ ふえて 単勝も 上から 下がらない 5頭 以上の 並び＝人気順の 表（3連単の 順位と オッズ）を 単勝に した もの
  //   （馬番の とびは 4つに 1つ まで：表の いちばん 上の 行の 順位〈1〉と 8位〜 など）
  function rankLike(hs) {
    if (!hs || hs.length < 5) return false;
    var s = hs.slice().sort(function (a, b) { return a.no - b.no; }), step = 0;
    for (var i = 1; i < s.length; i++) { if (s[i].tan < s[i - 1].tan) return false; if (s[i].no === s[i - 1].no + 1) step++; }
    return step >= 0.75 * (s.length - 1);
  }
  function clockTok(q) { return !!((q.prev && q.prev.t === ':') || (q.next && q.next.t === ':')); }
  function kinLike(v) { return !!v && v.k === 'dec' && v.v >= 48 && v.v <= 65 && (v.v * 2) % 1 === 0; }
  function invSum(vs) { var s = 0; vs.forEach(function (v) { if (v > 0) s += 1 / v; }); return s; }
  // 第4.316版（2回目）：単勝の 列（見出しの 下の 小数の 列）と その 行の しるし（an）を 出す 所を 分けた（単勝の 表の 読み直し tanSpots でも 使う）
  //   lost＝単勝の 列の 所に 小数が なく 整数 だけ ある 行の 数（GitHub の Mac の 本物の Vision：小さい 字の「1.1」の 点が 読めず「11」）＝表の 行が 抜けて いる
  function tanCol(rs, area) {
    var T = allToks(rs, area), zone = comboZones(rs);
    T = T.filter(function (q) { return !zone[q.ri]; });
    //   第4.317版：英語・略した 見出しも（単勝＝Win・WIN、オッズ＝Odds・ODDS、馬番＝No・No.・NO）
    var hT = hdrTok(rs, /^(?:単\s*勝|win$)/i), hO = hdrTok(rs, /^(?:オッズ|odds)$/i), hN = hdrTok(rs, /^(?:馬\s*番|no\.?|num)$/i), hM = hdrTok(rs, /^馬$/), hB = hdrTok(rs, /^番$/);
    hM.forEach(function (a) { hB.forEach(function (b) { if (Math.abs(a.c - b.c) < 0.03 && b.yc > a.yc && b.yc - a.yc < 3 * Math.max(a.h, b.h)) hN.push({ c: (a.c + b.c) / 2, yc: b.yc, h: b.h }); }); });
    var D = T.filter(function (q) { var v = num(q.t); return q.k === 'dec' && v >= 1 && v <= 9999 && !inParen(q); });
    if (D.length < 2) return null;
    //   第4.316版（3回目・GitHub の Mac）：列を まとめる はばは 字の 大きさに 合わせる（字の 高さの 1.5倍・0.012〜0.035）。パソコン向けの 小さい 字の 表は 単勝と 複勝の 列の 間が
    //   0.033 しか なく、前の はば（0.035）では 単勝・複勝の 3つの 列が 1つに つながった
    var hd = med(D.map(function (q) { return q.h; })), tolD = Math.min(0.035, Math.max(0.012, 1.5 * hd));
    //   第4.317版：左（右）を そろえた 列で 字の 長い 値（「2,460.5」「1088.7」）は 字の まん中が ずれて べつの かたまりに なる → はしが そろう 値は その 列に 入れる
    var cl0 = xClus(D, tolD), etol = Math.max(0.006, 0.4 * hd);
    cl0.forEach(function (g) {
      if (g.m.length < 3) return;
      var L0 = med(g.m.map(function (q) { return q.x; })), R0 = med(g.m.map(function (q) { return q.xe; }));
      var nL = g.m.filter(function (q) { return Math.abs(q.x - L0) < etol; }).length, nR = g.m.filter(function (q) { return Math.abs(q.xe - R0) < etol; }).length;
      var edge = nL >= 0.8 * g.m.length ? 'L' : nR >= 0.8 * g.m.length ? 'R' : null; if (!edge) return;
      cl0.forEach(function (h) {
        if (h === g || h.m.length > 2) return;
        h.m = h.m.filter(function (q) { if (edge === 'L' ? Math.abs(q.x - L0) < etol : Math.abs(q.xe - R0) < etol) { g.m.push(q); g.moved = true; return false; } return true; });
      });
    });
    cl0 = cl0.filter(function (g) { return g.m.length; });
    cl0.forEach(function (g) { if (!g.moved) return; g.c = med(g.m.map(function (q) { return q.c; })); g.x0 = Math.min.apply(null, g.m.map(function (q) { return q.x; })); g.x1 = Math.max.apply(null, g.m.map(function (q) { return q.xe; })); });
    var cl = cl0.filter(function (g) {
      if (g.m.length < 2) return false;
      var w = g.m.filter(function (q) { var v = num(q.t); return v >= 48 && v <= 65 && (v * 2) % 1 === 0; }).length;
      return w < 0.8 * g.m.length;      // 斤量の 列
    });
    if (!cl.length) return null;
    // 単勝の 列：見出し（すぐ 上に ある もの：上の 券種の ボタン「単勝/複勝」は 列の 上に ない）に いちばん 近い 列。見出しが ない ときは 数の いちばん 多い 列
    //   第4.316版（3回目・GitHub の Mac）：「単勝」の 見出しの 下に 列が ない（左の 題名「単勝・複勝」）ときは「オッズ」の 見出しも 見る
    //   （前は 数の いちばん 多い 列に して いた → 読み直しで 複勝も 多く 読めると 単勝と 複勝の つながった 列を 選んだ）
    var col = null, y0 = -1, hx = null;
    [hT, hO].forEach(function (head) {
      if (col || !head.length) return;
      cl.forEach(function (g) {
        head.forEach(function (hh) {
          var below = g.m.filter(function (q) { return q.yc > hh.yc; }); if (below.length < 2) return;
          var top = Math.min.apply(null, below.map(function (q) { return q.yc; }));
          var dx = Math.min(Math.abs(g.c - hh.c), Math.abs(g.x0 - hh.c), Math.abs(g.x1 - hh.c)); if (dx > 0.12) return;
          var sc = dx + 0.5 * (top - hh.yc);
          if (!col || sc < col.sc) col = { g: g, sc: sc, y: hh.yc, hx: hh.c };
        });
      });
    });
    if (col) { y0 = col.y; hx = col.hx; col = col.g; col.hdr = true; }
    //   第4.317版：見出しが ない ときは「1 ÷ 単勝」の 合計が 1.6 まで（単勝 として あり うる）の 列の 中で 数の いちばん 多い 列（同じ なら 左）。
    //   英語の 見出し（Win・Odds）や 見出しの ない アプリでも、複勝の 下の 値の 列（1.0〜3.0 が ならぶ：合計が 大きい）を 単勝に しない
    if (!col) {
      var ok = cl.filter(function (g) { var vs = {}; g.m.forEach(function (q) { var k = Math.round(q.yc * 400); if (!vs[k]) vs[k] = num(q.t); }); return invSum(Object.keys(vs).map(function (k) { return vs[k]; })) <= TAN_HI; });
      //   第4.317版：数が いちばん 多い 列の 8割 以上の 列の 中では 左（単勝は 複勝の 左。単勝が 1つ 読めない ときに、複勝の 上の 値の 列〈数が 1つ 多い〉を 選んだ）
      var pool = ok.length ? ok : cl, mx = Math.max.apply(null, pool.map(function (g) { return g.m.length; }));
      col = pool.filter(function (g) { return g.m.length >= 0.8 * mx; }).sort(function (a, b) { return a.c - b.c; })[0];
    }
    //   第4.316版（3回目）：同じ 行に 小数が 2つ（列が 複勝と つながった）→ 見出しに 近い ほう（見出しが ない ときは 左：単勝は 複勝の 左）
    var an = [];
    col.m.filter(function (q) { return q.yc > y0; }).sort(function (a, b) { return a.yc - b.yc; }).forEach(function (q) {
      var last = an[an.length - 1], it = { yc: q.yc, h: q.h, tan: num(q.t), q: q };
      if (last && q.yc - last.yc <= 0.5 * q.h) { if (hx != null ? Math.abs(q.c - hx) < Math.abs(last.q.c - hx) : q.c < last.q.c) an[an.length - 1] = it; return; }
      an.push(it);
    });
    if (an.length < 2) return null;
    var p0 = med(an.slice(1).map(function (a, k) { return a.yc - an[k].yc; }));
    //   第4.317版：単勝の 列の 印（「---」「****」）も 取消の 行。表の はしから つづけて 取消が 2頭 以上 ある ときも 入る よう、近い ものから 足して いく
    //   印は 単勝の 列の 所か、印 だけの 行（カード・2段の 行の 下の 段が「---」だけ）
    var markOnly = function (q) { return rs[q.ri] && rs[q.ri].toks.every(function (t) { return SCR_MARK.test(t.t); }); };
    var xq = T.filter(function (q) { return q.yc > y0 && (SCR_WORD.test(q.t) || (SCR_MARK.test(q.t) && ((q.c >= col.x0 - 0.03 && q.c <= col.x1 + 0.03) || markOnly(q)))); });
    for (var more = true; more;) {
      more = false;
      var lo = Math.min.apply(null, an.map(function (a) { return a.yc; })), hi = Math.max.apply(null, an.map(function (a) { return a.yc; }));
      xq.forEach(function (q) {
        if (q.used || q.yc < lo - 1.6 * p0 || q.yc > hi + 1.6 * p0) return;
        q.used = true;
        if (an.some(function (a) { return Math.abs(a.yc - q.yc) < 0.5 * p0; })) return;
        an.push({ yc: q.yc, h: q.h, x: true, mk: !SCR_WORD.test(q.t) }); more = true;
      });
    }
    var nmk = an.filter(function (a) { return a.mk; }).length;
    if (nmk > Math.max(2, 0.4 * an.length)) an = an.filter(function (a) { return !a.mk; });      // 印が 多すぎる（発売の 前）
    an.sort(function (a, b) { return a.yc - b.yc; });
    bands(an);
    var lost = 0, lostL = [];
    T.forEach(function (q) {
      if (q.k !== 'int' || q.t.length < 2 || q.t.length > 4 || q.yc <= y0) return;
      if (q.c < col.x0 - 0.01 || q.c > col.x1 + 0.01) return;
      if (clockTok(q)) return;      // 第4.317版：時こく（上の「12:34」・発走 15:40）の 数は 単勝で ない
      if (q.next && kataName(q.next.t) && q.next.x - q.xe < 0.05) return;      // 第4.317版：すぐ あとに 馬の 名前＝馬番（カードの 上の 段）
      if (q.yc < an[0].yc - 1.6 * p0 || q.yc > an[an.length - 1].yc + 1.6 * p0) return;
      if (an.some(function (a) { return q.yc >= a.y0 && q.yc <= a.y1; })) return;      // その 馬の 行の 中（行が 2段・3段の 表の ほかの 段）
      lost++; lostL.push({ yc: q.yc, h: q.h, t: q.t, q: q });      // 第4.317版：点の 読めなかった 整数（bandHorses の amb）
    });
    return { T: T, col: col, an: an, y0: y0, p0: p0, hN: hN, lost: lost, lostL: lostL };
  }
  function bandHorses(rs, area) {
    var C = tanCol(rs, area); if (!C) return null;
    var T = C.T, col = C.col, hN = C.hN;
    //   第4.317版：単勝の 列で 点が 読めなかった 整数（「11」＝1.1 か 11）の 行も 馬番を 探す（amb：parse で「1 ÷ 単勝」の 合計から 決める）
    var an = C.an.concat(C.lostL.map(function (L) { return { yc: L.yc, h: L.h, tan: null, lost: L.t, q: L.q }; })).sort(function (a, b) { return a.yc - b.yc; });
    if (C.lostL.length) bands(an);
    var left = col.x0 - 0.004, I = [];
    an.forEach(function (a, ai) {
      T.forEach(function (q) {
        //   第4.317版：馬番は 数字の まん中が 単勝の 列より 左（つながった 行の 字の 位置の 見積もりで 2けたの「10」の 右はしが 列に かかる：カードの 形）
        if (q.k !== 'int' || q.yc < a.y0 || q.yc > a.y1 || q.c > left) return;
        var v = +q.t; if (!(v >= 1 && v <= 18)) return;
        if (q.prev && /[牡牝騸セン]$/.test(q.prev.t) && q.x - q.prev.xe < 0.02) return;      // 性齢（牡5）
        if (clockTok(q)) return;                                                             // 第4.317版：時こく（上の「12:34」）
        if (q.next && /^(?:人気|番人気|歳|着|kg|R|位)/.test(q.next.t)) return;              // 3人気・10R
        if (inParen(q)) return;                                                              // 第4.317版：かっこの 中の 数（(3)＝人気 など）
        I.push({ c: q.c, x: q.x, xe: q.xe, v: v, yc: q.yc, ai: ai });
      });
    });
    if (!I.length) return null;
    var ic = xClus(I, 0.03).map(function (g) {
      var by = {}; g.m.forEach(function (q) { (by[q.ai] = by[q.ai] || []).push(q); });
      var vals = Object.keys(by).map(function (k) { return by[k][0].v; });
      g.cov = Object.keys(by).length / an.length; g.dist = vals.length ? new Set(vals).size / vals.length : 0; g.by = by;
      return g;
    }).filter(function (g) { return g.cov >= 0.4 && g.dist >= 0.85; });
    if (!ic.length) return null;
    var nc = null;
    if (hN.length) { var nx = hN[0].c; ic.forEach(function (g) { var d = Math.abs(g.c - nx); if (d <= 0.06 && (!nc || d < nc.d)) nc = { g: g, d: d }; }); nc = nc && nc.g; }
    if (!nc) nc = ic.slice().sort(function (a, b) { return b.c - a.c; })[0];
    var out = [], seen = {}, dup = false, sc = 0, miss = 0, names = {}, nn = 0, at = {}, scr = [], amb = [];
    //   第4.317版：馬番が 単勝の 行の 上（下）の 段に ある 表（カード・2段の 行）で、字の 位置の ずれで 馬番が となりとの さかいを こえた 行は、
    //   ほかの 行の 馬番と 単勝の 高さの ずれ（まん中の 値）の 所に いちばん 近い 馬番の 列の 数（まだ どの 行にも 使って いない もの）
    var used = {}, offs = [], pz = an.length > 1 ? med(an.slice(1).map(function (a, k) { return a.yc - an[k].yc; })) : 0;
    //   第4.317版：馬番の 列の 数が 単勝の 行と 同じ 数で、上から 順に 組に した ときの 高さの ずれが そろう（ずれの はばが 行の 間かくの 半分 まで）ときは、
    //   上から 順に 組に する（馬番が 2つの 単勝の 行の ちょうど 間に ある カード：帯で 分けると 字の 位置の ずれで となりの 行に 入った）
    if (pz > 0) {
      var ms = [];
      T.forEach(function (q) {
        if (q.k !== 'int' || Math.abs(q.c - nc.c) > 0.02 || clockTok(q) || inParen(q)) return;
        var v = +q.t; if (!(v >= 1 && v <= 18) || q.yc < an[0].yc - 1.2 * pz || q.yc > an[an.length - 1].yc + 1.2 * pz) return;
        if (q.next && /^(?:人気|番人気|歳|着|kg|R|位)/.test(q.next.t)) return;
        if (q.prev && /[牡牝騸セン]$/.test(q.prev.t) && q.x - q.prev.xe < 0.02) return;
        ms.push({ c: q.c, x: q.x, xe: q.xe, v: v, yc: q.yc });
      });
      ms.sort(function (a, b) { return a.yc - b.yc; });
      //   馬番が 1つ 多い（いちばん 上か 下の 馬の 単勝の 段が 画面の 外）ときは、上か 下を はずして そろう ほう
      //   どの 組み方も 帯で 決めた 馬番（帯の 中に 1つ だけの 行）の 半分 以上と 合う こと。合う 数が 多い ほう（同じ なら 高さの ずれが 小さい ほう）
      var alts = ms.length === an.length ? [ms] : ms.length === an.length + 1 ? [ms.slice(1), ms.slice(0, -1)] : [], bestA = null;
      var one = an.map(function (a, k) { var c = nc.by[k]; return c && c.length === 1 ? c[0] : null; }), nOne = one.filter(Boolean).length;
      alts.forEach(function (A) {
        if (A.length < 3) return;
        var dd = A.map(function (q, k) { return q.yc - an[k].yc; }), sp = Math.max.apply(null, dd) - Math.min.apply(null, dd), mdd = Math.abs(med(dd));
        var agree = A.filter(function (q, k) { return one[k] && one[k].v === q.v && Math.abs(one[k].yc - q.yc) < 1e-6; }).length;
        if (sp >= 0.5 * pz || agree < 0.5 * nOne) return;
        if (!bestA || agree > bestA.agree || (agree === bestA.agree && mdd < bestA.mdd)) bestA = { A: A, agree: agree, mdd: mdd };
      });
      if (bestA) bestA.A.forEach(function (q, k) { q.ai = k; nc.by[k] = [q]; });
    }
    an.forEach(function (a, ai) { if (nc.by[ai] && nc.by[ai].length === 1) offs.push(nc.by[ai][0].yc - a.yc); });
    //   ずれは 行の 7割 以上で そろって いる（ずれの まん中から 行の 間かくの 15% まで）とき だけ（読み直しで 一部の 行の 字が ずれた ときは しない）
    var mo = offs.length >= 3 ? med(offs) : 0, shift = pz > 0 && Math.abs(mo) > 0.15 * pz && offs.filter(function (o) { return Math.abs(o - mo) <= 0.15 * pz; }).length >= 0.7 * offs.length;
    //   帯の 中に 馬番が 2つ ある 行は、ずれの 所に 近い ほう（使わない ほうは となりの 行で 使える）。ずれが ある 表では、ずれの 所から 行の 間かくの 4割 より
    //   はなれた 馬番は その 行の もので ない（となりの 行の 馬番が 帯に 入った）
    an.forEach(function (a, ai) {
      var c = nc.by[ai]; if (!c) return;
      if (shift) c = c.filter(function (q) { return Math.abs(q.yc - a.yc - mo) <= 0.4 * pz; });
      if (!c.length) { delete nc.by[ai]; return; }
      if (c.length > 1) c = [c.slice().sort(function (p, r) { return Math.abs(p.yc - a.yc - mo) - Math.abs(r.yc - a.yc - mo); })[0]];
      nc.by[ai] = c; used[c[0].c.toFixed(4) + ':' + c[0].yc.toFixed(4)] = 1;
    });
    if (shift) an.forEach(function (a, ai) {
      if (nc.by[ai] || a.lost) return;
      var best = null;
      T.forEach(function (q) {
        if (q.k !== 'int' || Math.abs(q.c - nc.c) > 0.02 || used[q.c.toFixed(4) + ':' + q.yc.toFixed(4)] || clockTok(q) || inParen(q)) return;
        var v = +q.t, d = Math.abs(q.yc - (a.yc + mo)); if (!(v >= 1 && v <= 18) || d > 0.35 * pz) return;
        if (q.next && /^(?:人気|番人気|歳|着|kg|R|位)/.test(q.next.t)) return;
        if (!best || d < best.d) best = { q: { c: q.c, x: q.x, xe: q.xe, v: v, yc: q.yc, ai: ai }, d: d };
      });
      if (best) { nc.by[ai] = [best.q]; used[best.q.c.toFixed(4) + ':' + best.q.yc.toFixed(4)] = 1; }
    });
    an.forEach(function (a, ai) {
      var c = nc.by[ai]; if (!c) { if (!a.x && !a.lost) miss++; return; }      // 第4.316版（2回目）：馬番が 読めなかった 行（表の 行が 抜けて いる）
      var nq = c.slice().sort(function (p, r) { return Math.abs(p.yc - a.yc) - Math.abs(r.yc - a.yc); })[0], no = nq.v;
      if (seen[no]) dup = true; seen[no] = 1;
      if (a.lost) { var L = a.lost; amb.push({ no: no, cands: [+(L.slice(0, -1) + '.' + L.slice(-1)), +L], at: a.yc }); return; }
      //   第4.316版（2回目）：その 馬の 行の 中の 馬の 名前（馬番より 右・単勝の 列より 左の カタカナ・いちばん 上の 段）＝名前の 表（3連単の 四角の 下の 名前で 組を 決める）
      var nm = null;
      T.forEach(function (t) {
        if (t.k !== 'text' || t.yc < a.y0 || t.yc > a.y1 || t.x < nq.xe || t.xe > col.x0 + 0.002) return;
        var k = kataName(t.t); if (k && (!nm || t.yc < nm.yc - 0.3 * t.h || (Math.abs(t.yc - nm.yc) <= 0.3 * t.h && t.x < nm.x))) nm = { v: k, yc: t.yc, x: t.x };
      });
      if (nm && !names[no]) { names[no] = nm.v; nn++; }
      if (a.x) { sc++; scr.push(no); return; }
      var fuku = '';
      T.forEach(function (t) { if (!fuku && t.k === 'range' && t.yc >= a.y0 && t.yc <= a.y1 && t.x > a.q.xe) fuku = t.t.replace(/\s/g, '').replace('~', '-').replace(/,/g, ''); });
      out.push({ no: no, tan: a.tan, fuku: fuku }); at[no] = a.yc;
    });
    if (dup || out.length < 2) return null;
    out.sort(function (a, b) { return a.no - b.no; });
    out.scratched = sc; out.gap = miss + C.lost > 0; out.band = true; out.hdr = !!col.hdr; out.names = nn >= 2 ? names : null; out.at = at;
    out.scr = scr; out.amb = amb;      // 第4.317版：取消の 馬番・点の 読めなかった 馬（parse）
    out.cx = col.c;      // 第4.317版：単勝に した 列の 横の 位置（parseOne：見出しの ない 表で 1行の 並びと くらべる）
    return out;
  }

  // ---- 単勝・複勝の表 ----
  // 行の形：[人気] [枠] 馬番 馬名… 単勝 複勝（1.1-1.3 ／ 1.1 1.3 ／ 1.1）[人気]
  function horses(rs, area) {
    // 見出し（単勝・複勝の位置）
    var colTan = null, colFuku = null, sec = secs(rs), hasTan = sec.indexOf('単勝') >= 0 || sec.indexOf('複勝') >= 0;      // 第4.255版：券種の 見出し
    rs.forEach(function (r) {
      r.toks.forEach(function (t) {
        if (t.t === '単勝' && colTan == null) colTan = (t.x + t.xe) / 2;
        if (t.t === '複勝' && colFuku == null) colFuku = (t.x + t.xe) / 2;
      });
    });
    var cand = [], fukuOnly = {}, zone = comboZones(rs);
    rs.forEach(function (r, ri) {
      var tk = r.toks, lead = [], i = 0;
      if (hasCombo(tk)) return;   // 3連単などの組番の行
      if (zone[ri] || (area && r.yc >= area[0] && r.yc <= area[1])) return;   // 第4.316版：組の 表（見出し「組番」「組み合わせ」の 下・3連単と して 読めた 所）の 行
      while (i < tk.length && /^[-~ー一・*＊]+$/.test(tk[i].t)) i++;      // 第4.316版：人気の 所が「--」（取消の 行）
      if (hasTan && sec[ri] && sec[ri] !== '単勝' && sec[ri] !== '複勝') return;   // 第4.255版：組の 券種の 表（枠複・三連単 など）の 行
      //   第4.317版：先頭の 人気が かっこ つき「(3)」→ とばす（あとの 整数が 馬番）
      if (tk[i] && /^[(（]$/.test(tk[i].t) && tk[i + 1] && tk[i + 1].k === 'int' && tk[i + 2] && /^[)）]$/.test(tk[i + 2].t)) i += 3;
      while (i < tk.length && tk[i].k === 'int') { lead.push(+tk[i].t); i++; }
      //   第4.317版：先頭の 数の あとが「番人気」「人気」「位」→ それは 人気（あとの 整数が 馬番：「1番人気 5 ホース 2.3」）
      if (lead.length && tk[i] && /^(?:番人気|人気|位)$/.test(tk[i].t)) { lead = []; i++; while (i < tk.length && tk[i].k === 'int') { lead.push(+tk[i].t); i++; } }
      if (!lead.length) return;
      var i0 = i;
      // 馬番は、先頭に並ぶ整数のいちばん右（[人気] [枠] 馬番 の順で出るので）。枠と馬番がくっついて読めたとき（「47」）は後ろを馬番にする
      var no = lead[lead.length - 1];
      if (no > 18 && lead.length === 1) { var sn = String(no); no = sn.length === 2 ? +sn[1] : +sn.slice(1); }
      if (no < 1 || no > 18) return;
      var vals = [], scratched = false, mark = false, mx0 = null;
      for (; i < tk.length; i++) {
        var t = tk[i];
        if (t.k === 'range') { vals.push({ k: 'range', v: t.t.replace(/\s/g, '').replace('~', '-').replace(/,/g, ''), x: t.x, xe: t.xe, one: t.one }); }
        //   第4.317版（GitHub の Mac の 本物の Vision・字の 抜けの まね）：かっこの 中の 小数（騎手の 斤量「（57.0）」）は 単勝に しない（単勝の 列の 読み方〈tanCol〉と 同じ）
        else if (t.k === 'dec' && tk[i - 1] && /[(（]$/.test(tk[i - 1].t) && tk[i + 1] && /^[)）]/.test(tk[i + 1].t)) continue;
        else if (t.k === 'dec') { vals.push({ k: 'dec', v: num(t.t), s: t.t.replace(/,/g, ''), x: t.x, xe: t.xe, one: t.one }); }
        else if (t.k === 'dash' && vals.length && vals[vals.length - 1].k === 'dec' && tk[i + 1] && tk[i + 1].k === 'dec') {
          var a = vals.pop(); vals.push({ k: 'range', v: a.s + '-' + tk[i + 1].t.replace(/,/g, ''), x: a.x, xe: tk[i + 1].xe, one: a.one && tk[i + 1].one }); i++;
        }
        //   第4.317版：小数の あとに「-」が あって その あとに 小数が ない（「15.0 -」：せまい 列で 複勝の 範囲の 上の 値が 下の 行に 折り返した）→ その 小数は 複勝の 下の 値（単勝に しない）
        else if (t.k === 'dash' && vals.length && vals[vals.length - 1].k === 'dec' && !(tk[i + 1] && tk[i + 1].k === 'dec')) {
          var a2 = vals.pop(); vals.push({ k: 'range', v: a2.s + '-', x: a2.x, xe: t.xe, one: false, half: true });
        }
        else if (SCR_WORD.test(t.t)) scratched = true;
        else if (SCR_MARK.test(t.t)) { mark = true; if (!vals.length && mx0 == null) mx0 = t.xe; }
      }
      if (scratched) { cand.push({ no: no, scratched: true, y: r.yc }); return; }
      //   第4.317版（いろいろな 形の 架空の 画面：横向きの iPad・左に 単勝・右に 3連単）：単勝の 所の 印（「****」「---」）より 前に 小数が なく、
      //   小数が どれも 印から 0.2 より 右（となりの 3連単の 表の オッズ）→ 取消（右の 表の オッズを 単勝に しない）
      if (mx0 != null && vals.length && vals.every(function (v) { return v.x - mx0 > 0.2; })) { cand.push({ no: no, scratched: true, mark: true, y: r.yc }); return; }
      //   第4.317版：単勝の 所が「---」「****」で 小数の ない 行＝取消・除外（サイトに よって 字で なく 印）
      if (!vals.length) { if (mark) cand.push({ no: no, scratched: true, mark: true, y: r.yc }); return; }
      if (vals.length === 1 && vals[0].k === 'range') { fukuOnly[no] = fukuOnly[no] || vals[0].v.replace(/-$/, ''); return; }   // 複勝だけの行（別の表）
      cand.push({ no: no, vals: vals, lead: lead.length, lx: tk[i0 - 1].x, lxe: tk[i0 - 1].xe, y: r.yc, mark: mark });
    });
    // 第4.228版：馬番が 読めず、前の 整数（枠・人気）を 馬番と まちがえた 行は 外す（先頭の 整数が ほかの 行より 少なく、いちばん 右の 整数が 馬番の 列まで とどいて いない）。
    //   外さないと 同じ 馬番が 2つに なって 表 ぜんぶを 使えなく なる。外した 馬は 入力で「読めなかった：単勝の○番」と 出る（gaps で 読み直しも する）。
    //   枠と 馬番が くっついて 読めた「47」は 馬番の 列まで とどいて いる ので 外さない
    var col = numCol(cand.filter(function (c) { return !c.scratched; }).map(function (c) { return { n: c.lead, x: c.lx, xe: c.lxe }; }));
    if (col) cand = cand.filter(function (c) { return c.scratched || c.lead >= col.L || c.lxe >= col.cx - col.cw / 2; });
    var live = cand.filter(function (c) { return !c.scratched; });
    if (live.length < 2) return null;
    // 斤量（55.0 など）が単勝の前に写っているときは外す（半数以上の行で、最初の数が 49〜63 の .0/.5）
    var wt = live.filter(function (c) { var v = c.vals[0]; return v.k === 'dec' && v.v >= 49 && v.v <= 63 && (v.v * 2) % 1 === 0 && c.vals.length >= 2; }).length;
    var kinCol = wt >= Math.ceil(live.length * 0.6);
    //   第4.317版：斤量の 列の ある 表で 小数が 斤量 だけの 行（単勝が 空き・印）は 単勝に しない（印「---」「****」の 行は 取消）。斤量を はずす 前に 見る
    //   （はずした あとで 見ると、単勝が 斤量の 形〈55.5〉の 馬を 消して しまう）
    if (kinCol) live.forEach(function (c) { var v = c.vals[0]; if (c.vals.length === 1 && kinLike(v)) { if (c.mark) { c.scratched = true; c.markS = true; } else c.drop = true; } });
    if (kinCol) live.forEach(function (c) { var v = c.vals[0]; if (v.k === 'dec' && v.v >= 49 && v.v <= 63 && c.vals.length >= 2) c.vals.shift(); });
    //   印の 取消が 多すぎる（4割 こえ）ときは 取消で ない（発売の 前・オッズの 出て いない 表）
    var mks = cand.filter(function (c) { return c.scratched && (c.mark || c.markS); });
    if (mks.length > Math.max(2, 0.4 * cand.length)) mks.forEach(function (c) { c.scratched = false; c.drop = true; });
    var out = [], ys = cand.filter(function (c) { return c.scratched; }).map(function (c) { return c.y; }), at = {};
    live.forEach(function (c) {
      if (c.scratched || c.drop) return;
      var vals = c.vals, tan = null, fuku = '';
      if (colTan != null && colFuku != null && vals.length >= 2) {
        // 見出しの位置に近いものを使う
        var near = function (x) { var best = null; vals.forEach(function (v) { var d = Math.abs(v.x - x); if (!best || d < best.d) best = { v: v, d: d }; }); return best && best.v; };
        var vt = near(colTan), vf = near(colFuku);
        if (vt && vt.k === 'dec') tan = vt.v;
        if (vf && vf !== vt) fuku = vf.k === 'range' ? vf.v.replace(/-$/, '') : vf.s;
      }
      var tq = null;
      if (tan != null) vals.forEach(function (v) { if (!tq && v.k === 'dec' && v.v === tan) tq = v; });
      if (tan == null) {
        var first = vals[0];
        if (first.k === 'dec') { tan = first.v; tq = first; }
        else if (first.k === 'range' && vals.length === 1) return;   // 単勝が読めていない
        var rest = vals.slice(1);
        if (rest.length) {
          if (rest[0].k === 'range') fuku = rest[0].v.replace(/-$/, '');
          else if (rest.length >= 2 && rest[0].k === 'dec' && rest[1].k === 'dec' && rest[1].v >= rest[0].v) fuku = rest[0].s + '-' + rest[1].s;
          else if (rest[0].k === 'dec') fuku = rest[0].s;
        }
      }
      if (tan == null || !(tan >= 1) || tan > 9999) return;
      if (!fuku && fukuOnly[c.no]) fuku = fukuOnly[c.no];
      var nq = null; if (tq) { var ti = vals.indexOf(tq); if (ti >= 0 && vals[ti + 1]) nq = vals[ti + 1]; }
      out.push({ no: c.no, tan: tan, fuku: fuku, tq: tq, nq: nq, nx: (c.lx + c.lxe) / 2, ny: c.y }); ys.push(c.y); at[c.no] = c.y;
    });
    //   第4.317版：単勝の 列より 複勝の 列（単勝の 右の 値の 列）に 近い 所の 値は 単勝で ない（その 行の 単勝が 読めず、となりの 複勝の 値を 単勝に した）
    //   → その 馬は 出さない（読み直しの 所に なる）。くらべるのは 字の まん中の 位置の まん中の 値（読めた 行の 半分 以上で 右に 値が ある とき）。
    //   位置を 使う のは 1つの 字の かたまりの 値 だけ（字が つながった 行の 字の 位置は 字の 数からの 見積もりで ずれる）
    var cen = function (q) { return (q.x + q.xe) / 2; }, tqs = out.filter(function (h) { return h.tq && h.tq.one; }), nqs = out.filter(function (h) { return h.nq && h.nq.one; }), offCol = 0;
    if (tqs.length >= 4 && nqs.length >= Math.max(3, 0.5 * tqs.length)) {
      //   複勝の 列の 位置は 単勝の 右の 値の いちばん 左の かたまり（複勝の 下の 値が 読めない 行では 右の 値が 上の 値に なる）
      var ncs = nqs.map(function (h) { return cen(h.nq); }).sort(function (a, b) { return a - b; });
      var mc = med(tqs.map(function (h) { return cen(h.tq); })), fc = med(ncs.filter(function (v) { return v <= ncs[0] + 0.05; }));
      //   その 行の 右の 値が 複勝の 列の 所に ある ときは、選んだ 値が 単勝（行の 字が つながって 位置が ずれた だけ）
      var ftol = Math.min(0.04, 0.4 * (fc - mc));
      //   第4.317版（いろいろな 形の 架空の 画面：パソコン・iPad の 列の せまい 表）：単勝と 複勝の 列の 間が せまい（0.04 まで）ときも、値の 字の はばの 1.2倍 より 広ければ 分ける
      var mw = med(tqs.map(function (h) { return h.tq.xe - h.tq.x; })), cgap = Math.max(0.02, Math.min(0.04, 1.2 * mw));
      if (fc - mc > cgap) out = out.filter(function (h) {
        var c0 = h.tq && h.tq.one ? cen(h.tq) : null, off = c0 != null && Math.abs(c0 - fc) < Math.abs(c0 - mc) && Math.abs(c0 - mc) > 0.02 && !(h.nq && Math.abs(cen(h.nq) - fc) <= ftol);
        if (off) offCol++; return !off;
      });
    }
    //   第4.317版（GitHub の Mac の 本物の Vision・パソコン向けの 架空の 画面）：馬番の 横の 位置が 行ごとに ばらばら → 表で ない
    //   （3連単の 表の 字が 小さくて ほとんど 読めず、1着・2着・3着の 四角の 数〈行ごとに ちがう 列〉を 馬番に して、その 行の オッズを 単勝に した）。
    //   馬番は 表の 列（同じ 横の 位置）に ならぶ。ほかの 行の 馬番と 横の 位置が 合わない（0.08 より 離れる）馬が 半分 より 多い ときは 出さない。
    //   同じ 行に ほかの 馬が いる 馬（横に 2頭 ならぶ 表）は 数えない
    var lonely = out.filter(function (h) {
      var oth = out.filter(function (g) { return g !== h; });
      if (oth.some(function (g) { return Math.abs(g.ny - h.ny) < 0.004; })) return false;
      return !oth.some(function (g) { return Math.abs(g.nx - h.nx) <= 0.08; });
    }).length;
    if (out.length >= 2 && lonely > 0.5 * out.length) return null;
    var txs = out.filter(function (h) { return h.tq && h.tq.one; }).map(function (h) { return cen(h.tq); });
    var tx = txs.length ? med(txs) : null;      // 第4.317版：単勝に した 値の 横の 位置（parseOne）
    out.forEach(function (h) { delete h.tq; delete h.nq; delete h.nx; delete h.ny; });
    // 同じ馬番が2つ以上あったら、その表は信用しない（別の表を読んでいる）
    var seen = {}, dup = false;
    out.forEach(function (h) { if (seen[h.no]) dup = true; seen[h.no] = 1; });
    if (dup) return null;
    out.sort(function (a, b) { return a.no - b.no; });
    if (out.length < 2) return null;
    //   第4.317版：単勝が ほとんど 斤量の 形（48〜65 の .0／.5）→ 斤量の 列を 単勝に した（左右に 分けた 画面の 片方 など）
    if (out.length >= 3 && out.filter(function (h) { return kinLike({ k: 'dec', v: h.tan }); }).length >= 0.8 * out.length) return null;
    out.scratched = cand.filter(function (c) { return c.scratched; }).length;   // 取消・除外の馬の数（出走頭数は取消を除いた数）
    out.scr = cand.filter(function (c) { return c.scratched; }).map(function (c) { return c.no; });      // 第4.317版：取消の 馬番（画像を つなげる とき）
    // 第4.256版：表の 中で 行が 抜けて いる（読めた 行〈取消の 行も〉の 間が 行の 間かくの 1.7倍 より 広い）→ 読み直す（pwa_shim.js の bandFix）
    ys.sort(function (a, b) { return a - b; });
    var dy = []; for (var q = 1; q < ys.length; q++) dy.push(ys[q] - ys[q - 1]);
    var pm = dy.length >= 3 ? med(dy) : 0;
    out.gap = (pm > 0 && dy.some(function (v) { return v > 1.7 * pm; })) || offCol > 0;
    out.at = at;      // 第4.316版（3回目）：馬番 → 行の 高さ（tanAgree）
    out.tx = tx;
    return out;
  }

  // ---- 馬の 名前（第4.170版：まさちゃん 2026/11/14「名前は読み込んだ画像から割り出せる？」）----
  //   表の 行「[人気／着順] [枠] 馬番 馬名 …」「1着 6 馬名」から 馬番ごとの 名前を 読む（オッズの 表・出馬表・結果の 表）。画面に 書いて ある 字 だけ（名前の 一覧は 持たない）。
  //   ・名前＝馬番の すぐ あとの 文字（数字が 出る 前まで）の うち、はじめの「カタカナ 2〜18字」（日本の 競走馬の 名前は カタカナ 2〜9字・外国の 馬の カナ書きは もっと 長い ことが ある）。
  //     印（◎○▲ など・（地）（外）など）は とばす。名前の 形で ない 文字が 先に あったら その 行は 名前なし。
  //   ・人の 名前（騎手・調教師）は 読まない：数字（性齢・斤量・オッズ・タイム）より あとの 文字は 見ない・性別の「セン」は 名前に しない。
  //   ・カタカナに 見える 漢字・ひらがな・横線（力→カ・口→ロ・二→ニ・一→ー など）は、ほかが カタカナの とき だけ カタカナに 直す。
  //   ・2頭 以上 読めた とき だけ 返す。同じ 馬番に ちがう 名前が 読めたら その 馬番は 返さない（どちらが 正しいか 分からない）。
  var KATA_FIX = { '力': 'カ', '口': 'ロ', '二': 'ニ', '八': 'ハ', '工': 'エ', '夕': 'タ', '卜': 'ト', '一': 'ー', '千': 'チ', '才': 'オ', 'へ': 'ヘ', 'べ': 'ベ', 'ぺ': 'ペ', 'り': 'リ', '-': 'ー', '~': 'ー' };
  var NAME_STOP = ['セン', 'ダート', 'オッズ', 'ワイド', 'レース', 'コース', 'タイム', 'ハンデ', 'ブリンカー'];
  var RE_MARK = /^(?:[◎○〇◯▲△☆★×✕✓✔・*＊]+|[\[(【]?(?:地|外|父|市|抽|混|指|特|B)[\])】]?)$/;
  function kataName(t) {
    var s = String(t || '').normalize('NFKC').replace(/^[\[(【][^\])】]{1,2}[\])】]/, '').replace(/^[\[(【「『<《]+/, '').replace(/[\[(【「『<《\])】」』>》].*$/, '').replace(/[牡牝騸]$/, '');
    if (s.length < 2 || s.length > 18) return null;
    if ((s.match(/[ァ-ヶー]/g) || []).length < Math.ceil(s.length * 0.6)) return null;
    s = s.replace(/[\s\S]/g, function (c) { return KATA_FIX[c] || c; });
    if (!/^[ァ-ヶ][ァ-ヶー]{1,17}$/.test(s) || NAME_STOP.indexOf(s) >= 0) return null;
    return s;
  }
  // 行の トークン tk の i0 番目（馬番）の あとから 名前を さがす
  function nameAfter(tk, i0) {
    var run = [];
    for (var i = i0 + 1; i < tk.length && tk[i].k === 'text'; i++) run.push(tk[i]);
    for (var s = 0; s < run.length; s++) {
      var t = run[s], best = kataName(t.t), joined = t.t, e = s;
      // 名前が 2つに 分かれて 読めた とき（字の 間の すき間）：すぐ となり（すき間が 1字ぶん より せまい）の カタカナ だけ つなぐ
      while (e + 1 < run.length) {
        var a = run[e], b = run[e + 1], cw = (a.xe - a.x) / Math.max(1, a.t.length);
        if (!(b.x - a.xe < cw * 0.9) || !/^[ァ-ヶー]+$/.test(a.t) || !/^[ァ-ヶー]/.test(b.t)) break;
        var j = kataName(joined + b.t); if (!j) break;
        joined += b.t; best = j; e++;
      }
      if (best) return best;
      if (!RE_MARK.test(t.t)) return null;
    }
    return null;
  }
  function nameTable(rs) {
    var got = {}, bad = {};
    rs.forEach(function (r) {
      var tk = r.toks, i = 0, lead = [], at;
      if (hasCombo(tk)) return;
      while (i < tk.length && tk[i].k === 'int') { lead.push(+tk[i].t); i++; }
      if (!lead.length || lead.length > 3) return;
      var no = lead[lead.length - 1]; at = i - 1;
      if (lead.length === 1 && tk[i] && /^着/.test(tk[i].t) && tk[i + 1] && tk[i + 1].k === 'int') { no = +tk[i + 1].t; at = i + 1; }   // 「1着 6 馬名」
      else if (no > 18 && lead.length === 1) { var sn = String(no); no = sn.length === 2 ? +sn[1] : +sn.slice(1); }
      if (!(no >= 1 && no <= 18)) return;
      var nm = nameAfter(tk, at);
      if (!nm) return;
      if (got[no] && got[no] !== nm) bad[no] = 1; else got[no] = nm;
    });
    Object.keys(bad).forEach(function (k) { delete got[k]; });
    return Object.keys(got).length >= 2 ? got : null;
  }
  // 画像ごとの 名前を まとめる：いちばん 多く 読めた 画像を もとに、ほかの 画像の 名前は まだ ない 馬番 だけ 足す
  function mergeNames(list) {
    var tabs = (list || []).filter(Boolean).sort(function (a, b) { return Object.keys(b).length - Object.keys(a).length; });
    if (!tabs.length) return null;
    var out = {};
    tabs.forEach(function (t) { Object.keys(t).forEach(function (k) { if (!out[k]) out[k] = t[k]; }); });
    return out;
  }

  // ---- 券種の 見出し（第4.255版）----
  //   まさちゃん 2026/11/30 20:49「これの3連単のオッズが読めない理由ってなに？必ず改善して」（南関東の 公式アプリの 人気順の 画面）：
  //   その 画面の 三連単の 表は 馬番が 枠の 色の 四角・あいだが 細い「→」。端末の 文字認識が 矢印を 字に しない（「1 10 2 1 48.4」）・白い 四角の 枠線を「|」「[」などに
  //   読む と、区切りの ある 組番（「10-2-1」）に ならず、1位から 全部 読めなかった。
  //   ・券種の 見出し（「三連単オッズ」「三連複オッズ詳細へ」「単勝オッズ」…：組番・オッズの ない 短い 行で 券種の 名前が 1つ だけ）で 表を 区切る（secs）。
  //     切りかえの ボタンの 並び（「単勝 複勝 枠複」…）は 名前が 2つ 以上 なので 見出しに しない
  //   ・3連単の 見出しが ある 画像は その 下の 行 だけを 3連単に する（同じ 画面の 三連複の 表を 3連単に しない）。ない 画像は 今まで どおり（3連複の 見出しの 下は 使わない）
  //   ・単勝・複勝の 見出しが ある 画像は、組の 券種（枠複・馬単・三連単 など）の 見出しの 下の 行を 馬の 行に しない
  var SEC_RE = /単勝|複勝|枠複|枠連|枠単|馬複|馬連|馬単|ワイド|[3三]連複|[3三]連単/g;
  function secOf(r) {
    if (r.toks.some(function (t) { return t.k === 'dec' || t.k === 'combo' || t.k === 'range'; })) return null;
    var tx = r.text.replace(/\s/g, ''); if (tx.length > 24) return null;
    if (/1着.*2着.*3着/.test(tx) && !/単勝|複勝|馬連|馬単|ワイド|[3三]連複/.test(tx)) return '3連単';      // 第4.317版：表の 見出し「1着 2着 3着」（組が 3つの 列）
    var m = tx.match(SEC_RE); if (!m || m.length !== 1) return null;
    return m[0].replace(/^三/, '3').replace('馬連', '馬複').replace('枠連', '枠複');
  }
  function secs(rs) { var cur = null; return rs.map(function (r) { var s = secOf(r); if (s) cur = s; return cur; }); }
  // 第4.317版（いろいろな 形の 架空の 画面：3連単の 表の 見出し「1着 2着 3着 オッズ」が 表の 途中に くり返され、上の 見出しが 写って いない）：
  //   その 見出しより 上の 券種の ない 行も、すぐ 上から つづけて「3つ〈か 4つ〉の 数と オッズ だけ」の 行で、数の 位置が 見出しの 下の 行の 列と 合う あいだは 3連単
  function up3(rs, sec) {
    var h = sec.indexOf('3連単');
    if (h <= 0 || !/1着/.test(rs[h].text) || sec.slice(0, h).some(function (v) { return v != null; })) return sec;
    var shape = function (r) {
      var ints = r.toks.filter(function (t) { return t.k === 'int'; }), decs = r.toks.filter(function (t) { return t.k === 'dec'; });
      if (decs.length !== 1 || (ints.length !== 3 && ints.length !== 4) || r.toks.some(function (t) { return t.k !== 'int' && t.k !== 'dec' && t.k !== 'dash'; })) return null;
      return ints.slice(-3).map(function (t) { return (t.x + t.xe) / 2; });
    };
    var cols = rs.slice(h + 1, h + 6).map(shape).filter(Boolean);
    if (!cols.length) return sec;
    var cx = [0, 1, 2].map(function (k) { return med(cols.map(function (c) { return c[k]; })); });
    //   字が 1つ 読めない 行（数が 2つ・オッズが ない など）は とばして 上へ つづける（数と 区切り だけの 行で、数が どれも 列の 所に ある とき）。
    //   字の ある 行（「人気順」・名前 など）・列に 合わない 数の 行で おわり
    var part = function (r) {
      var nums = r.toks.filter(function (t) { return t.k === 'int' || t.k === 'dec'; });
      if (!nums.length || r.toks.some(function (t) { return t.k !== 'int' && t.k !== 'dec' && t.k !== 'dash'; })) return false;
      var ints = nums.filter(function (t) { return t.k === 'int'; });
      return ints.length <= 4 && nums.length - ints.length <= 1 && ints.every(function (t) { var c = (t.x + t.xe) / 2; return cx.some(function (v) { return Math.abs(c - v) <= 0.03; }) || c < cx[0] - 0.03; });
    };
    var out = sec.slice();
    for (var i = h - 1; i >= 0; i--) {
      var c = shape(rs[i]);
      if (c && !c.some(function (v, k) { return Math.abs(v - cx[k]) > 0.03; })) { out[i] = '3連単'; continue; }
      if (!part(rs[i])) break;
    }
    return out;
  }

  function hasCombo(tk) {
    for (var i = 0; i < tk.length; i++) {
      if (tk[i].k === 'combo') return true;
      if (tk[i].k === 'int' && tk[i + 1] && tk[i + 1].k === 'dash' && tk[i + 2] && tk[i + 2].k === 'int' && tk[i + 3] && tk[i + 3].k === 'dash' && tk[i + 4] && tk[i + 4].k === 'int') return true;
    }
    return false;
  }

  // ---- 3連単の人気順（順位 組番 オッズ） ----
  //   第4.251版（まさちゃん 11/29 22:58「東京の8Rは、3連単オッズの1位が読み取れなかった」）：
  //   ・組番が すき間で 分かれて 読めた（「16-1 1-6」「16 -11-6」「16-11 -6」）ときも 1つに つなぐ（つなぎ目に「-」が ある とき だけ：joinCombo）
  //   ・順位の あとの「位」「.」は とばす（「1位 6-2-10」）・オッズの「37,3」（小数の 点が「,」に 読めた：あとが 1けた）も 読む
  //   ・順位の 数が 読めなかった（細い「1」は 読まれない ことが ある）・読みまちがえた（「1」→「7」）行は、表の 並び（人気順の 表は 上から 1位・2位…・同じ オッズは 同じ 順位）から
  //     決める（rankFix：まわりの 行の 順位が たしかで、決まる 数が 1つ だけの とき）。表に ない 順位は 作らない
  //   ・同じ オッズで 順位が とんだ ところ（「9 9 11」の 10位）は、その 同じ オッズの 行（tieCover）
  var RANK_SFX = /^(?:位|番|番人気|人気|\.|:)$/;
  function joinCombo(tk, i) {
    var s = '', end = i, ok = function (a, b) { return /-$/.test(a) || /^-/.test(b) || (a.indexOf('-') > 0 && b.indexOf('-') > 0); };
    for (var j = i; j < tk.length && j < i + 4; j++) {
      var t = tk[j].t; if (!/^[\d-]+$/.test(t)) break;
      if (j > i && !ok(tk[j - 1].t, t)) break;
      s += t; end = j + 1;
      if (j > i) { var m = RE.combo.exec(s); if (m) return { c: [+m[1], +m[2], +m[3]], end: end }; }
    }
    return null;
  }
  //   第4.317版：組の 数と 区切りの 間が はなれすぎ（0.06 より）→ 1つの 組で ない（順位の「10」と、1着の 数の 読めない「- 5 - 1」を 組「10-5-1」に しない）
  function near5(tk, i) { for (var j = i; j < i + 4; j++) if (tk[j + 1].x - tk[j].xe > 0.06) return false; return true; }
  function triRow(tk) {
    var i, combo = null, at = -1, end = -1, rank = null, odds = null, rx = null;
    for (i = 0; i < tk.length && !combo; i++) {
      var t = tk[i], m;
      if (t.k === 'combo') { m = RE.combo.exec(t.t); combo = [+m[1], +m[2], +m[3]]; at = i; end = i + 1; }
      else if (t.k === 'int' && tk[i + 1] && tk[i + 1].k === 'dash' && tk[i + 2] && tk[i + 2].k === 'int' && tk[i + 3] && tk[i + 3].k === 'dash' && tk[i + 4] && tk[i + 4].k === 'int' && near5(tk, i)) {
        combo = [+t.t, +tk[i + 2].t, +tk[i + 4].t]; at = i; end = i + 5;
      } else if ((m = joinCombo(tk, i))) { combo = m.c; at = i; end = m.end; }
    }
    if (!combo) return null;
    var k = at - 1; while (k >= 0 && RANK_SFX.test(tk[k].t)) k--;
    if (k >= 0 && tk[k].k === 'int') { rank = +tk[k].t; rx = tk[k].x; }
    for (i = end; i < tk.length; i++) {
      // 第4.316版：つぎの 組番より 右の オッズは 使わない（4列の 表で この 組の オッズが 読めない とき、となりの 表の オッズと 組に して いた）
      if (tk[i].k === 'combo' || (tk[i].k === 'int' && tk[i + 1] && tk[i + 1].k === 'dash' && tk[i + 2] && tk[i + 2].k === 'int' && tk[i + 3] && tk[i + 3].k === 'dash')) break;
      if (tk[i].k === 'dec') { odds = num(tk[i].t); break; }
      if (/^\d{1,4},\d$/.test(tk[i].t)) { odds = +tk[i].t.replace(',', '.'); break; }
    }
    return { combo: combo, rank: rank, odds: odds, at: at, rx: rx };
  }
  // 第4.255版：3連単の 見出しの 下の 行は、区切り（矢印・ハイフン）が 読めなくても「[順位] 馬番 馬番 馬番 … オッズ」で 読む。
  //   あいだの 区切り・四角の 枠線・順位の「位」の 字は とばす。ほかの 字（馬の 名前 など）が ある 行・数が 3つか 4つで ない 行は 読まない
  var TRI_JUNK = /^(?:[-~|｜Il\[\]【】()（）「」口□■◻◼一ー]+)$/;
  function triLoose(tk) {
    var ints = [], odds = null;
    for (var i = 0; i < tk.length; i++) {
      var t = tk[i];
      if (t.k === 'dec') { odds = num(t.t); break; }
      if (/^\d{1,4},\d$/.test(t.t)) { odds = +t.t.replace(',', '.'); break; }
      if (t.k === 'int' && tk[i - 1] && /^[(（]$/.test(tk[i - 1].t) && tk[i + 1] && /^[)）]$/.test(tk[i + 1].t)) continue;      // 第4.317版：かっこの 中の 数（人気「(5)」）
      if (t.k === 'int') { ints.push({ v: +t.t, x: t.x }); continue; }
      if (/^-?\d{1,2}(?:-\d{1,2})+-?$/.test(t.t)) { t.t.split('-').filter(Boolean).forEach(function (q) { ints.push({ v: +q, x: t.x }); }); continue; }   // 「10-2」（2つ だけ つながった）
      if (t.k === 'dash' || RANK_SFX.test(t.t) || TRI_JUNK.test(t.t)) continue;
      return null;
    }
    if (odds == null || ints.length < 3 || ints.length > 4) return null;
    var n = ints.length;
    return { combo: ints.slice(n - 3).map(function (q) { return q.v; }), rank: n === 4 ? ints[0].v : null, odds: odds, x0: ints[0].x, n: n };
  }
  // ---- 3連単の 表を 列の 位置で 読む（第4.255版・2回目：triGrid）----
  //   GitHub の Mac（Apple の 文字認識）で 南関東の 公式アプリの 形の 三連単の 表（架空の 見本）を 読んで わかった こと：
  //   ・あいだの「→」は 読める。白い 四角（1枠＝1番）の「1」は 読まない ことが ある・四角の 枠線ごと「11」と 読む ことが ある。細い 順位の 数も 読まない ことが ある
  //   ・数の 並び だけで 読むと、1着が 欠けた 行（「5 → 2 → 10」）の 順位が 組番に まざる（5-2-10 に なる）
  //   → 表の 列（順位・1着・2着・3着）の 位置を 表 全体から 決めて、数を 列に 分ける。欠けた 列が ある 行は 組番を 出さない（順位と オッズは 使う）
  //     列の 位置：矢印の 列が 2つ あれば その 位置（1着＝1つ目の 矢印の 左・2着＝あいだ・3着＝2つ目の 右・順位＝その もっと 左）。
  //     なければ 数の 位置の かたまり（4つ＝順位＋同じ 間かくの 3つ・3つ＝同じ 間かくの 3つ）。わからない ときは 使わない（今まで どおり）
  //   使う 行：3連単の 見出しの 下の「[順位] 数 [→] 数 [→] 数 オッズ」の 行（組番が 1つの 字〈6-2-10〉の 行・名前の ある 行は 今まで どおり）。
  //   見出しの ない 画像は、矢印の 列が 2つ ある 表 だけ
  //   第4.317版（GitHub の Mac の 本物の Vision・3連単の 列の 見本：四角の「9」を「g」と 読んだ）：3連単の 表の 数の 所の まちがえやすい 字（g・q→9、l・I・|→1、O・o→0）
  function digitLike(s) {
    if (!/^[\dgqlI|Oo]{1,2}$/.test(s) || /^\d+$/.test(s)) return null;
    var v = +s.replace(/[gq]/g, '9').replace(/[lI|]/g, '1').replace(/[Oo]/g, '0');
    return v >= 1 && v <= 18 ? v : null;
  }
  function gridRow(r) {
    var ints = [], dashes = [], odds = null, bad = false;
    r.toks.forEach(function (t) {
      if (bad) return;
      if (odds != null) { if (t.k === 'int' || t.k === 'dec') bad = true; return; }      // オッズの 右に 数 → この 表の 行では ない
      var c = (t.x + t.xe) / 2;
      if (t.k === 'dec') { odds = num(t.t); return; }
      if (/^\d{1,4},\d$/.test(t.t)) { odds = +t.t.replace(',', '.'); return; }
      if (t.k === 'int') { ints.push({ v: +t.t, c: c, t: t }); return; }
      var dl = digitLike(t.t); if (dl != null) { ints.push({ v: dl, c: c, t: t }); return; }
      if (t.k === 'dash' || /^[-~一ー]+$/.test(t.t)) { dashes.push(c); return; }
      if (RANK_SFX.test(t.t) || TRI_JUNK.test(t.t)) return;
      bad = true;
    });
    if (bad || odds == null || !(odds >= 1) || !ints.length || ints.length > 5) return null;
    return { ints: ints, dashes: dashes, odds: odds };
  }
  // 1つの 向きの かたまり（並べて、間が gap より 大きい 所で 切る）→ [{ c: まん中, n: 数 }]
  function clus(vs, gap) {
    var s = vs.slice().sort(function (a, b) { return a - b; }), out = [];
    s.forEach(function (v) { var g = out[out.length - 1]; if (g && v - g.e <= gap) { g.v.push(v); g.e = v; } else out.push({ v: [v], e: v }); });
    return out.map(function (g) { return { c: med(g.v), n: g.v.length }; });
  }
  // 列の さかい：b＝[1着の 左, 1着と 2着, 2着と 3着, 3着の 右]（順位は b[0] より 左）
  function gridCols(G, arrowsOnly) {
    var need = Math.max(2, Math.ceil(0.3 * G.length)), D = [], I = [];
    G.forEach(function (g) { D = D.concat(g.dashes); g.ints.forEach(function (q) { I.push(q.c); }); });
    var dc = clus(D, 0.03).filter(function (k) { return k.n >= need; });
    if (dc.length === 2 && dc[1].c - dc[0].c >= 0.04) { var a = dc[0].c, b = dc[1].c, d = b - a; return { b: [a - d, a, b, b + d], by: 'arrow' }; }
    if (arrowsOnly) return null;
    var cs = clus(I, 0.035).filter(function (k) { return k.n >= need; }).map(function (k) { return k.c; });
    var even = function (c) { var p = c[1] - c[0], q = c[2] - c[1]; return p >= 0.04 && q >= 0.04 && p / q > 0.7 && p / q < 1.43; };
    if (cs.length === 4 && even(cs.slice(1))) cs = cs.slice(1);
    else if (!(cs.length === 3 && even(cs))) return null;
    var p = (cs[1] - cs[0]) / 2, q = (cs[2] - cs[1]) / 2;
    return { b: [cs[0] - p, cs[0] + p, cs[1] + q, cs[2] + q], by: 'num' };
  }
  function gridFit(g, B, nmax) {
    var rk = [], sl = [[], [], []], out = false;
    g.ints.forEach(function (q) {
      if (q.c < B[0]) { rk.push(q); return; }
      for (var j = 0; j < 3; j++) if (q.c < B[j + 1]) { sl[j].push(q); return; }
      out = true;
    });
    if (out) return null;                              // 3着の 列より 右に 数 → この 表の 行では ない
    var vals = sl.map(function (a) { return a.length === 1 && a[0].v >= 1 && a[0].v <= nmax ? a[0].v : null; });
    var full = vals.every(function (v) { return v != null; }) && new Set(vals).size === 3;
    return { rank: rk.length === 1 ? rk[0].v : null, combo: full ? vals : null, odds: g.odds, vals: vals, slots: sl, grid: true };
  }
  function triGrid(rs, sec, nmax) {
    var has3 = sec.indexOf('3連単') >= 0, any = sec.some(Boolean), G = [];
    rs.forEach(function (r, ri) {
      if (has3 ? sec[ri] !== '3連単' : any) return;
      var g = gridRow(r); if (g) { g.ri = ri; G.push(g); }
    });
    if (G.length < 3) return null;
    var C = gridCols(G, !has3); if (!C) return null;
    var out = [];
    G.forEach(function (g) { var f = gridFit(g, C.b, nmax || 18); if (f) { f.ri = g.ri; out.push(f); } });
    var cnt = function (f) { return f.vals.filter(function (v) { return v != null; }).length; };
    if (out.filter(function (f) { return cnt(f) >= 2; }).length < 3) return null;
    return { rows: out, b: C.b, by: C.by };
  }
  function triList(rs, nmax) {
    var list = [], sec = up3(rs, secs(rs)), has3 = sec.indexOf('3連単') >= 0, G = triGrid(rs, sec, nmax), gm = {};
    var anySec = sec.some(function (v) { return v != null; });      // 第4.317版：券種の 見出しが どこにも ない 画像（下の loose0）
    if (G) G.rows.forEach(function (f) { gm[f.ri] = f; });
    rs.forEach(function (r, ri) {
      if (has3 ? sec[ri] !== '3連単' : sec[ri] === '3連複') return;      // 第4.255版：3連単の 見出しの 下 だけ（なければ 3連複の 見出しの 下を 使わない）
      var x = gm[ri] || triRow(r.toks);
      if (!x && !G && sec[ri] === '3連単') x = triLoose(r.toks);
      if (!x && !G && !anySec) { x = triLoose(r.toks); if (x) x.loose0 = true; }
      if (!x) return;
      if (x.combo && (x.combo.some(function (v) { return v < 1 || v > 18; }) || new Set(x.combo).size !== 3)) return;
      if (!x.combo && !x.grid) return;
      if (x.odds == null || !(x.odds >= 1)) return;
      var rk = x.rank != null && x.rank >= 1 && x.rank <= 500 ? x.rank : null;
      list.push({ rank: rk, read: rk, combo: x.combo ? x.combo.join('-') : null, odds: x.odds, row: ri, yc: r.yc, h: r.h, x0: x.x0, n: x.n, grid: !!x.grid, rx: x.rx, loose0: !!x.loose0 });
    });
    // 区切りなしで 読んだ 3つの 数の 行の 1つ目が 順位の 列（4つの 数の 行の 1つ目の 位置・第4.317版：区切りの ある 組の 行の 順位の 位置も）に ある
    //   → 馬番が 1つ 読めて いない ので 使わない
    var rx = list.filter(function (x) { return x.n === 4; }).map(function (x) { return x.x0; }).concat(list.filter(function (x) { return x.rx != null; }).map(function (x) { return x.rx; }));
    //   第4.317版：4つの 数の 行で 1つ目（順位）が 順位の 列（区切りの ある 組の 行の 順位の 位置）から はなれて いる → となりの 表の 数が まざった 行
    var rk2 = list.filter(function (x) { return x.rx != null; }).map(function (x) { return x.rx; });
    if (rk2.length >= 3) { var cr = med(rk2); list = list.filter(function (x) { return x.n !== 4 || Math.abs(x.x0 - cr) <= 0.05; }); }
    if (rx.length) { var cx = med(rx); list = list.filter(function (x) { return x.n !== 3 || Math.abs(x.x0 - cx) > 0.05; }); }
    //   第4.317版（GitHub の Mac の 本物の Vision・パソコン向けの 2列の 3連単：四角の 数が 1つずつ べつの 字に 読めて 区切りが そろわない・券種の 見出しが 読めない）：
    //   見出しの ない 画像の 区切りなしの 行（loose0）は、順位＋3つの 数の 行が 3行 以上で、順位が 上から 1つずつ ふえる・オッズが 上から 下がらない・
    //   同じ 馬番が 行の 6割 以上に 出る（人気順の 3連単は 人気の 馬が どの 行にも 入る。単勝の 表の 数〈枠・馬番〉では そう ならない）・
    //   小さい 順 だけで ない（3連複で ない）とき だけ 使う
    var L0 = list.filter(function (x) { return x.loose0; });
    if (L0.length) {
      var L4 = L0.filter(function (x) { return x.n === 4 && x.rank != null; });
      var pr = []; L4.forEach(function (x, i) { if (i && x.rank > L4[i - 1].rank) pr.push((x.yc - L4[i - 1].yc) / (x.rank - L4[i - 1].rank)); });
      var mp = pr.length ? med(pr) : 0;      // 順位 1つ ぶんの 行の 高さ（順位の 差と 行の 間が 合う：0.3行 まで）
      var inc = mp > 0 && L4.every(function (x, i) { return !i || (x.rank > L4[i - 1].rank && Math.abs((x.yc - L4[i - 1].yc) / mp - (x.rank - L4[i - 1].rank)) <= 0.3); });
      var up = L0.every(function (x, i) { return !i || x.odds >= L0[i - 1].odds; });
      var cnt = {}; L0.forEach(function (x) { x.combo.split('-').forEach(function (v) { cnt[v] = (cnt[v] || 0) + 1; }); });
      var fav = Math.max.apply(null, Object.keys(cnt).map(function (k) { return cnt[k]; }));
      var asc = L0.every(function (x) { var c = x.combo.split('-').map(Number); return c[0] < c[1] && c[1] < c[2]; });
      //   表の いちばん 上（1〜3位）から はじまる とき だけ（左右に ならんだ 画面の 下の 行〈となりの 単勝の 表が おわった 所：12位〜〉だけを 3連単に しない）
      var top = L4.length ? Math.min.apply(null, L4.map(function (x) { return x.rank; })) : 99;
      if (!(L4.length >= 3 && top <= 3 && inc && up && fav >= 0.6 * L0.length && !asc)) list = list.filter(function (x) { return !x.loose0; });
    }
    if (G) list.grid = G.by;
    return list;
  }
  // 順位の たしかめと うめ（list は 上から 順）：
  //   ① 読めた 順位の うち、上から 下へ ふえて いく（同じ でも よい）いちばん 長い 並びに 入らない 順位は 読みまちがい → 読めなかった ことに する
  //   ② 読めなかった 行が 1つ だけ はさまれて いる（いちばん 上の 行も）とき：同じ オッズの となりと 同じ 順位・ちがう オッズなら 表の 並びの 順位
  //      （上の 行の 順位の はじめの 行から 数えた 位置。下の 行の 順位と 合う とき だけ・オッズが 上の 行 以上 下の 行 以下の とき だけ）
  function rankFix(list) {
    var n = list.length, idx = [], i, j;
    for (i = 0; i < n; i++) if (list[i].rank != null) idx.push(i);
    var len = idx.map(function () { return 1; }), prv = idx.map(function () { return -1; }), bi = -1;
    for (i = 0; i < idx.length; i++) {
      for (j = 0; j < i; j++) if (list[idx[j]].rank <= list[idx[i]].rank && len[j] + 1 > len[i]) { len[i] = len[j] + 1; prv[i] = j; }
      if (bi < 0 || len[i] > len[bi]) bi = i;
    }
    var keep = {}; for (i = bi; i >= 0; i = prv[i]) keep[idx[i]] = 1;
    idx.forEach(function (k) { if (!keep[k]) { list[k].rank = null; list[k].bad = 1; } });
    //   第4.317版：順位 1つ ぶんの 行の 高さ（読めた 順位の 行から）。間の 行が 1つ 読めない（オッズが 読めず 表に ない）とき も 行の 位置で 順位を 決める
    var K = list.filter(function (x) { return x.rank != null; }), pz = [];
    for (i = 1; i < K.length; i++) if (K[i].rank > K[i - 1].rank && K[i].yc > K[i - 1].yc) pz.push((K[i].yc - K[i - 1].yc) / (K[i].rank - K[i - 1].rank));
    var PZ = pz.length >= 2 ? med(pz) : 0;
    var near1 = function (v) { return Math.abs(v - Math.round(v)) <= 0.25; };
    for (i = 0; i < n; i++) {
      var x = list[i]; if (x.rank != null) continue;
      var p = -1, q = -1;
      for (j = i - 1; j >= 0; j--) if (list[j].rank != null && !list[j].fill) { p = j; break; }
      for (j = i + 1; j < n; j++) if (list[j].rank != null) { q = j; break; }
      if (q < 0 && p < 0) continue;
      var lo = p < 0 ? 0 : p + 1, hi = q < 0 ? n : q, gap = 0;
      for (j = lo; j < hi; j++) if (list[j].rank == null) gap++;
      if (gap !== 1) continue;
      var P = p >= 0 ? list[p] : null, Q = q >= 0 ? list[q] : null, r = null;
      if ((P && x.odds < P.odds) || (Q && x.odds > Q.odds)) continue;
      //   第4.317版：上と 下の 順位が 1つずつ ふえる 番号で ちょうど うまる（8位・□・10位）ときは、同じ オッズでも 位置の 順位（9位）。
      //   同じ オッズを 同じ 順位に する のは 位置の 順位が 上下と 合わない とき（同じ 順位の 表：8位・□・8位）
      var r0 = null;
      if (P) { var f0 = p; while (f0 > 0 && list[f0 - 1].rank === P.rank) f0--; r0 = P.rank + (i - f0); if (Q && Q.rank !== r0 + (q - i)) r0 = null; }
      //   行の 高さで：上と 下の 両方から 見て 同じ 順位（0.25行 まで）なら それ（間の 行が 表に ない ときも：4位・□・〈6位 なし〉・7位 → 5位）
      var ry = null;
      if (PZ > 0 && P && Q) { var a = (x.yc - P.yc) / PZ, b = (Q.yc - x.yc) / PZ; if (near1(a) && near1(b) && Math.round(a) >= 1 && Math.round(b) >= 1 && P.rank + Math.round(a) === Q.rank - Math.round(b)) ry = P.rank + Math.round(a); }
      if (r0 != null && Q) r = r0;
      else if (ry != null) r = ry;
      else if (P && x.odds === P.odds) r = P.rank;
      else if (Q && x.odds === Q.odds) r = Q.rank;
      else if (P) r = r0;
      else if (Q && q === i + 1) r = Q.rank - 1;
      if (r != null && r >= 1) { x.rank = r; x.fill = 1; }
    }
  }
  function tieCover(list, k) {
    var best = null;
    list.forEach(function (x, i) {
      if (x.rank == null || x.rank >= k || (i > 0 && list[i - 1].rank === x.rank)) return;
      var c = 1; while (list[i + c] && list[i + c].rank === x.rank && list[i + c].odds === x.odds) c++;
      if (x.rank + c > k && (!best || x.rank > best.rank)) best = x;
    });
    return best;
  }
  // ---- 第4.316版：3連単の 表を「オッズの 列」から 読む（bandTri）----
  //   まさちゃん 12/19 20:14 の 画面：
  //   ・ネットの 3連単：色の 四角の 組（「2 › 1 › 7」）が 行の 上・その 下に 馬の 名前の 3字・順位と オッズは 行の まん中 → 1行の 字の 並びでは 組と オッズが べつの 行
  //   ・色の 四角と「＞」の アプリ：見出し（組番・3連単）が 画面に なく、「＞」が 読めない と 区切りの ない 数の 並び
  //   ・パソコン向けの 公式サイト：人気順の 表が 4列（組合せ オッズ 人気：順位が オッズの 右）
  //   オッズの 列（左に 数か 組番が ある 小数の 列の うち いちばん 左＝1つ目の 表）の 数ごとに 1行（上下は となりの 行との まん中まで）を 作り、
  //   その 中の 組番の 字（6-2-10）か、表 ぜんぶの 数の 列（順位・1着・2着・3着）から 組を 読む。順位は 組の 左（オッズの 右に「人気」の 見出しが ある 表は 右）。
  //   3連単の 表と きめる のは：組の 見出し・3連単の 見出し・区切りの 矢印・組番の 字の どれかが ある とき。ない ときは 順位が 1つずつ ふえ・オッズが 下がらず・
  //   名前が なく・数の 小さい 順で ない 組（3連複で ない）が ある 5行 以上の とき だけ
  // 第4.316版（2回目・GitHub の Mac の 本物の Vision：ネットの 3連単の 表で 白い 四角の「1」を「し」と 読み、黒い 四角の「2」を 読まなかった）：
  //   組の 四角の 数が 読めない 所は、四角の 下の 馬の 名前（3字 など）から 決める（names＝単勝の 画面で 読めた { 馬番: 名前 }）。
  //   その 列の 所（列の 間かくの 0.45倍 まで）の カタカナが 名前の はじめと 1頭 だけ 合う とき。2つの 名前が つながって 読めた 字（「テンゲハルノ」）は 2つに 分けて みる。
  //   読めた 数と 名前が 合わない 行は 使わない
  function nameNo(t, names) {
    if (!names || t.length < 2) return null;
    var hit = null, n = 0;
    Object.keys(names).forEach(function (k) { if (String(names[k]).indexOf(t) === 0) { hit = +k; n++; } });
    return n === 1 ? hit : null;
  }
  function nameCells(B, hs, names, pk) {
    var sp = hs.length > 1 ? (hs[hs.length - 1] - hs[0]) / (hs.length - 1) : 0.1, tol = 0.45 * sp, got = [];
    B.forEach(function (t) {
      if (t.k !== 'text' || !/^[ァ-ヶー]{2,}$/.test(t.t)) return;
      var L = t.t.length, w = t.xe - t.x, one = nameNo(t.t, names);
      if (one != null) { got.push({ c: t.c, v: one }); return; }
      for (var s = 2; s <= L - 2; s++) {
        var a = nameNo(t.t.slice(0, s), names), b = nameNo(t.t.slice(s), names);
        if (a != null && b != null && a !== b) { got.push({ c: t.x + w * (s / 2) / L, v: a }); got.push({ c: t.x + w * (s + (L - s) / 2) / L, v: b }); return; }
      }
    });
    var out = pk.slice(), bad = false;
    hs.forEach(function (cx, j) {
      var c = got.filter(function (g) { return Math.abs(g.c - cx) <= tol; });
      if (c.length !== 1) return;
      if (out[j] == null) out[j] = c[0].v; else if (out[j] !== c[0].v) bad = true;
    });
    return bad ? pk : out;
  }
  function bandTri(rs, nmax, names) {
    nmax = nmax || 18;
    var T = allToks(rs), sec = secs(rs), has3 = sec.indexOf('3連単') >= 0;
    var hC = hdrTok(rs, COMBO_H), hP = hdrTok(rs, /^人気$/);
    var y0 = hC.length ? Math.min.apply(null, hC.map(function (q) { return q.yc; })) : -1;
    var inSec = function (q) { return has3 ? sec[q.ri] === '3連単' : sec[q.ri] !== '3連複'; };
    var D = T.filter(function (q) { return q.k === 'dec' && num(q.t) >= 1 && q.yc > y0 && inSec(q); });
    if (D.length < 3) return null;
    var cl = xClus(D, 0.035).filter(function (g) { return g.m.length >= 3; }).sort(function (a, b) { return a.c - b.c; });
    var col = null, lx = 0;
    for (var k = 0; k < cl.length && !col; k++) {
      var g = cl[k], l0 = k ? cl[k - 1].x1 : 0;
      var hasL = g.m.filter(function (q) { return T.some(function (t) { return (t.k === 'int' || t.k === 'combo') && Math.abs(t.yc - q.yc) < 2.5 * q.h && t.xe <= g.x0 + 0.002 && t.x >= l0; }); }).length;
      if (hasL >= 0.6 * g.m.length) { col = g; lx = l0; }
    }
    if (!col) return null;
    var an = col.m.slice().sort(function (a, b) { return a.yc - b.yc; }).filter(function (q, i, a) { return !i || q.yc - a[i - 1].yc > 0.5 * q.h; })
      .map(function (q) { return { yc: q.yc, h: q.h, odds: num(q.t), q: q }; });
    if (an.length < 3) return null;
    var pitch = bands(an), rx = 2;
    cl.forEach(function (g) { if (g.c > col.c && g.x0 < rx) rx = g.x0; });
    var rightRank = hP.some(function (q) { return q.c > col.c && q.c < rx; });
    var rows = an.map(function (a) {
      var B = T.filter(function (t) { return t.yc >= a.y0 && t.yc <= a.y1; }), combo = null, ints = [], sep = 0, name = false, after = null;
      B.forEach(function (t) {
        if (t.xe <= col.x0 + 0.002 && t.x >= lx) {
          if (t.k === 'combo') { var m = RE.combo.exec(t.t); if (!combo) combo = { v: [+m[1], +m[2], +m[3]], x: t.x }; }
          else if (t.k === 'int') ints.push({ v: +t.t, c: t.c, x: t.x });
          else if (digitLike(t.t) != null) ints.push({ v: digitLike(t.t), c: t.c, x: t.x });      // 第4.317版：「g」→ 9 など
          else if (t.k === 'dash') sep++;
          else if (/[ァ-ヶ]{2,}|[一-龥]{2,}/.test(t.t) && !RANK_SFX.test(t.t)) name = true;      // 第4.317版：「番人気」は 名前で ない
        } else if (t.k === 'int' && t.x >= a.q.xe - 0.002 && t.xe <= rx && after == null) after = +t.t;
      });
      ints.sort(function (p, q) { return p.c - q.c; });
      return { a: a, combo: combo, ints: ints, sep: sep, name: name, after: after, B: B };
    });
    var I = []; rows.forEach(function (r, i) { if (!r.combo) r.ints.forEach(function (q) { I.push({ c: q.c, x: q.x, xe: q.x, v: q.v, ri: i }); }); });
    var ic = xClus(I, 0.025).filter(function (g) { return g.m.length >= Math.max(2, 0.4 * rows.length); }).sort(function (a, b) { return a.c - b.c; });
    var cols = ic.length >= 4 ? { rk: ic[ic.length - 4].c, h: ic.slice(-3).map(function (g) { return g.c; }) } : ic.length === 3 ? { rk: null, h: ic.map(function (g) { return g.c; }) } : null;
    //   第4.317版：見出しの ない 右の 数（オッズの 右）が 上から 1つずつ ふえる（8割 以上）→ 順位の 列
    var av = rows.filter(function (r) { return r.after != null; }), afterSeq = av.length >= 5 && av.filter(function (r, i) { return !i || r.after === av[i - 1].after + 1 || r.after === av[i - 1].after; }).length >= 0.8 * av.length && av[0].after <= 3;
    var out = [], anyCombo = rows.some(function (r) { return r.combo; });
    rows.forEach(function (r) {
      var combo = r.combo ? r.combo.v : null, rank = null, near = function (cx) { var c = r.ints.filter(function (q) { return Math.abs(q.c - cx) < 0.02; }); return c.length === 1 ? c[0].v : null; };
      if (combo) { var lr = r.ints.filter(function (q) { return q.x < r.combo.x; }); if (lr.length) rank = lr[lr.length - 1].v; }
      else if (cols && !anyCombo) {
        var pk = cols.h.map(near);
        if (names && pk.some(function (v) { return v == null; })) pk = nameCells(r.B, cols.h, names, pk);      // 第4.316版（2回目）：四角の 下の 名前
        if (pk.every(function (v) { return v != null; })) combo = pk; if (cols.rk != null) rank = near(cols.rk);
      }
      // 数の 列が わからない とき：3つか 4つの 数（[順位] 1着 2着 3着）。ほかの 行に 組番の 字（区切り つき）が ある 表では しない（区切りが 読めなかった 行の 数の 分け方は たしかで ない：前と 同じ）
      else if (!anyCombo && (r.ints.length === 3 || r.ints.length === 4)) { combo = r.ints.slice(-3).map(function (q) { return q.v; }); if (r.ints.length === 4) rank = r.ints[0].v; }
      if (rank == null && r.after != null && (rightRank || afterSeq)) rank = r.after;
      if (combo && (combo.some(function (v) { return v < 1 || v > nmax; }) || new Set(combo).size !== 3)) combo = null;
      out.push({ rank: rank, combo: combo, odds: r.a.odds, row: r.a.q.ri, yc: r.a.yc, h: r.a.h, sep: r.sep, name: r.name });
    });
    var got = out.filter(function (x) { return x.combo; });
    if (got.length < 3) return null;
    var ok = hC.length > 0 || has3 || rows.some(function (r) { return r.combo; }) || got.filter(function (x) { return x.sep >= 2; }).length >= 0.6 * got.length;
    if (!ok) {
      var seq = got.filter(function (x, i) { return x.rank != null && (!i || got[i - 1].rank == null || x.rank > got[i - 1].rank); }).length >= 0.8 * got.length;
      var up = got.every(function (x, i) { return !i || x.odds >= got[i - 1].odds; });
      //   第4.317版：順位の 数が どこにも ない 表（券種の 名前も 見えない 切りぬいた 画面）も、オッズが 上から 下がらない・3つの 数の 組が 5行 以上・名前の ない 行
      //   （3連複〈小さい 順〉で ない）なら 3連単の 人気順（行の 位置で 順位を 決める）
      var noRank = got.every(function (x) { return x.rank == null; });
      ok = got.length >= 5 && (seq || noRank) && up && got.every(function (x) { return !x.name; }) && got.some(function (x) { return !(x.combo[0] < x.combo[1] && x.combo[1] < x.combo[2]); });
    }
    if (!ok) return null;
    var res = got.map(function (x) { var rk = x.rank != null && x.rank >= 1 && x.rank <= 500 ? x.rank : null; return { rank: rk, read: rk, combo: x.combo.join('-'), odds: x.odds, row: x.row, yc: x.yc, h: x.h, band: true }; });
    res.pitch = pitch;
    //   第4.317版（GitHub の Mac の 本物の Vision・パソコン向けの 小さい 字の 3連単）：順位と オッズは 読めた のに 組の 四角が 1つ 読めなかった 行（10位の 3着の
    //   四角が 読めず、10位が まるごと 読めなかった）→ holes に 分けて おく（表の 行には 入れない：読み直しの 所・名前からの 組 などは 前と 同じ）。
    //   trifecta で その 順位が ほかに ない とき だけ オッズ だけ 入れる（入力では オッズが 入って「読めなかった：3連単10位の組番」）
    res.holes = out.filter(function (x) { return !x.combo && x.rank != null && x.rank >= 1 && x.rank <= 500; }).map(function (x) { return { rank: x.rank, odds: x.odds, yc: x.yc, row: x.row }; });
    return res;
  }
  // 第4.316版：順位の 数の ない 人気順の 表の 行の 位置 → { 順位: 行 }（行の 間が 行の 間かくの 整数倍・オッズが 上から 下がらない とき だけ。だめなら null）
  //   表の 見出し（組・オッズ・人気・順位：数の ない 行）の すぐ 下の 行が 1位。見出しから 2行 以上 あいて いる → 上の 行が 読めて いない（その ぶん 下の 順位）
  function posRanks(rs, Ls) {
    if (Ls.length < 3) return null;
    var d = []; for (var i = 1; i < Ls.length; i++) d.push(Ls[i].yc - Ls[i - 1].yc);
    var P = med(d); if (!(P > 0.002)) return null;
    //   第4.317版（GitHub の Mac の 本物の Vision・公式サイトの 4列の 3連単：オッズの 読めない 行が 多い）：行の 間かくの まん中の 値が 2行 ぶんに なる と
    //   見出しからの 行の 数を まちがえて 順位が ずれた → いちばん 小さい 間かくの ほぼ 整数倍に なって いる ときは 1行 ぶんの 間かく（bands と 同じ）
    var dmn = Math.min.apply(null, d.filter(function (v) { return v > 0.002; }));
    if (d.length >= 2 && dmn > 0 && dmn < 0.75 * P) {
      var dfit = d.filter(function (v) { var k = Math.round(v / dmn); return k >= 1 && Math.abs(v / dmn - k) < 0.2; });
      if (dfit.length >= 0.8 * d.length) P = med(dfit.map(function (v) { return v / Math.round(v / dmn); }));
    }
    //   第4.317版：ほぼ 整数倍の 間かく（0.25行 まで）を 足して 行の 数で 割った 平均で 1行 ぶんを はかり直す（字の 位置の 丸めで 1行が 0.010・0.011 と ゆれ、
    //   7行 はなれた 行を 7.5行 と みて 表を 切った）
    var dk = d.filter(function (v) { var r = v / P; return Math.round(r) >= 1 && Math.abs(r - Math.round(r)) < 0.25; });
    if (dk.length >= 2) { var sd = 0, sk = 0; dk.forEach(function (v) { sd += v; sk += Math.round(v / P); }); if (sk > 0) P = sd / sk; }
    //   上の 1つ目の 表 だけ（下に つづく 2つ目の 表〈「101〜125件」〉の 前の 見出し・行の 間が 間かくの 整数倍で ない 所で 切る）
    var hdrBetween = function (a, b) { return rs.some(function (r) { return r.yc > a + 0.3 * P && r.yc < b - 0.3 * P && !r.toks.some(function (t) { return t.k === 'dec' || t.k === 'combo'; }) && /組|オッズ|人\s*気|順\s*位|件/.test(r.text); }); };
    var n1 = 1; while (n1 < Ls.length) { var rr = d[n1 - 1] / P; if (Math.round(rr) < 1 || Math.abs(rr - Math.round(rr)) >= 0.3 || hdrBetween(Ls[n1 - 1].yc, Ls[n1].yc)) break; n1++; }
    Ls = Ls.slice(0, n1); if (Ls.length < 3) return null;
    var first = Ls[0], hy = null;
    //   （第4.317版：「1着 2着 3着」の 列の 見出しも 見出し）
    rs.forEach(function (r) { if (r.yc < first.yc - 0.3 * P && r.yc > first.yc - 4 * P && !r.toks.some(function (t) { return t.k === 'dec' || t.k === 'combo'; }) && (/組|オッズ|人\s*気|順\s*位/.test(r.text) || /1\s*着.*2\s*着/.test(r.text))) hy = r.yc; });
    //   第4.317版（GitHub の Mac の 本物の Vision・公式サイトの 4列の 3連単）：上の 4行 より 上の 見出しも、間の 行の 位置の 6割 以上に 組 だけの 行（オッズの 読めない
    //   表の 行）が ある とき だけ 見出しに する（1位〜4位の オッズが 読めず、5位の 行を 1位に した）
    if (hy == null) {
      var far = null;
      rs.forEach(function (r) { if (r.yc <= first.yc - 4 * P && r.yc > first.yc - 9 * P && !r.toks.some(function (t) { return t.k === 'dec' || t.k === 'combo'; }) && /組|オッズ|人\s*気|順\s*位/.test(r.text)) far = r.yc; });
      if (far != null) {
        var fk = Math.round((first.yc - far) / P), fh = 0;
        for (var fj = 1; fj < fk; fj++) { var fy = far + fj * P; if (rs.some(function (r) { return Math.abs(r.yc - fy) < 0.35 * P && r.toks.some(function (t) { return t.k === 'combo'; }); })) fh++; }
        if (fk >= 2 && fh >= Math.max(1, Math.ceil(0.6 * (fk - 1)))) hy = far;
      }
    }
    //   第4.317版：見出しと 表の 間に ある 言葉の 行（「19:22現在」「最終オッズ」：数は 時こく だけ）は 表の 行で ない → その 行から 数える
    //   （前は 見出しから 2行 あいて いる ので 1位が 読めて いないと して、表の いちばん 上を 2位に した）
    if (hy != null) rs.forEach(function (r) {
      if (!(r.yc > hy && r.yc < first.yc - 0.3 * P)) return;
      var tk = r.toks, word = tk.some(function (t) { return t.k === 'text' && /[一-龥ぁ-んァ-ヶA-Za-z]/.test(t.t); });
      var onlyClock = tk.every(function (t, j) { return t.k !== 'int' || (tk[j - 1] && tk[j - 1].t === ':') || (tk[j + 1] && tk[j + 1].t === ':'); });
      if (word && onlyClock && !tk.some(function (t) { return t.k === 'dec' || t.k === 'combo' || t.k === 'range'; })) hy = r.yc;
    });
    //   第4.317版（いろいろな 形の 架空の 画面）：見出しが ならべかえの 札（「人気順」「馬番順」：表の 列の 見出しで ない）だけの 行なら、札と 表の 間の すき間は
    //   行の 抜けで ない（画面の あき）→ 表の いちばん 上を 1位に する（前は 2行 あいて いる ので 1位が 読めて いないと して 2位に した）
    var tabHdr = hy != null && rs.some(function (r) { return Math.abs(r.yc - hy) < 1e-9 && /(?:人\s*気|馬\s*番|オッズ)\s*順/.test(r.text) && !/組|オッズ(?!\s*順)|順\s*位|人\s*気(?!\s*順)|1\s*着/.test(r.text); });
    var p1 = hy == null || tabHdr || first.yc - hy <= 1.5 * P ? 1 : Math.round((first.yc - hy) / P), out = {};
    //   第4.317版：表の いちばん 上の 行の すぐ 上に つづく 組 だけの 行（オッズが 読めなかった 行：「2-3-7」）は 表の 行 → その ぶん 下の 順位
    //   （見出しが ない 表で、1位の オッズが 読めないと 2位の 行を 1位に した）
    var up = 0;
    for (var yy = first.yc - P; ; yy -= P) {
      var rowAt = rs.filter(function (r) { return Math.abs(r.yc - yy) < 0.35 * P && (hy == null || r.yc > hy + 0.3 * P); })[0];
      if (!rowAt || !rowAt.toks.some(function (t) { return t.k === 'combo'; }) || rowAt.toks.some(function (t) { return t.k === 'dec'; })) break;
      up++; if (up > 3) break;
    }
    if (up && p1 < up + 1) p1 = up + 1;
    //   オッズが 上から 下がらない いちばん 長い 並びに 入らない 行（読みまちがい・となりの 表の 数）は 使わない（8割 以上 のこる とき だけ）
    var n = Ls.length, len = [], prv = [], bi = 0;
    for (var a = 0; a < n; a++) { len[a] = 1; prv[a] = -1; for (var b = 0; b < a; b++) if (Ls[b].odds <= Ls[a].odds && len[b] + 1 > len[a]) { len[a] = len[b] + 1; prv[a] = b; } if (len[a] > len[bi]) bi = a; }
    //   第4.317版：表の 上の 行が 読めて いない（見出しから 2行 以上 あく）のに 並びが 合わない → { _top }（trifecta で オッズの 順にも しない：3位を 1位に しない）
    if (len[bi] < 0.8 * n) return p1 > 1 ? { _top: p1 } : null;
    var keep = {}; for (var q = bi; q >= 0; q = prv[q]) keep[q] = 1;
    Ls.forEach(function (x, i) { if (!keep[i]) return; var k = p1 + Math.round((x.yc - first.yc) / P); if (!out[k]) out[k] = x; });
    return out;
  }
  // 第4.316版（2回目）：3連単の 表の 行（行の 並び〈triList〉と オッズの 列〈bandTri〉の よい ほう）。読み直しの 所（triSpots・triMend）でも 同じ 選び方
  function triBest(rs, nmax, names) {
    var list = triList(rs, nmax), lb = bandTri(rs, nmax, names);
    // 第4.316版：オッズの 列から 読んだ 表（bandTri）の ほうが 組の 読めた 行が 多い とき は そちら
    var good = function (L) { return L ? L.filter(function (x) { return x.combo && x.odds; }).length : 0; };
    var rk = function (L) { return L ? L.filter(function (x) { return x.rank != null; }).length : 0; };
    //   順位が 読めた（右の「人気」の 列など）ほうを 先に：順位の ない 表は オッズの 小さい 順に するので、いちばん 上の 行の オッズが 読めないと 2番目を 1位に して しまう
    if (lb && (good(lb) > good(list) || (rk(lb) >= 3 && rk(list) < 3 && good(lb) >= 0.8 * good(list)))) list = lb;
    return list;
  }
  function trifecta(rs, nmax, names) {
    var list = triBest(rs, nmax, names);
    if (!list.length) return null;
    var nr = list.filter(function (x) { return x.rank != null; }).length, byRank = {};
    if (nr >= 3) { rankFix(list); list.forEach(function (x) { if (x.rank != null && !byRank[x.rank]) byRank[x.rank] = x; }); }
    else {
      // 第4.316版：順位の 数が ない 表は、行の 位置（表の 見出しから 何行 下か）で 順位を 決める（いちばん 上の 行が 読めない とき 2番目を 1位に しない）。行の 間が そろわない 表は 前と 同じ（オッズの 小さい 順）
      var byPos = posRanks(rs, list.slice().sort(function (a, b) { return a.yc - b.yc; }));
      //   第4.317版：行の 位置の 順位が 読めた 順位の 数と 2つ 以上 合わない（表の 下の 13位・15位 だけ 読めた 行を 1位に した）→ 位置では 決めない。
      //   その とき は オッズの 順でも 決めない（表の 上の 行が 読めて いない ので、オッズの 小さい 順では 3位を 1位に する）。合わない のが 1つ だけ なら
      //   その 1つを 読みまちがいと する（GitHub の Mac：公式サイトの 4列の 3連単で となりの 列の 数を 順位に した 行）
      var pc = 0, pa = 0, noSort = false;
      if (byPos && byPos._top) { byPos = null; noSort = true; }
      if (byPos) Object.keys(byPos).forEach(function (k) { var r = byPos[k].rank; if (r != null) { if (r === +k) pa++; else pc++; } });
      if (byPos && pc >= 2 && pc >= pa) { byPos = null; noSort = true; }
      if (byPos) Object.keys(byPos).forEach(function (k) { byRank[k] = byPos[k]; });
      //   オッズの 小さい 順に する のは、どの 行も 組が 読めた とき だけ（組の 読めない 行〈列の 位置で 読んだ 表の 穴〉ばかりだと、読めた 行の 中の いちばん 小さい オッズを 1位に して しまう）
      else if (!noSort && list.every(function (x) { return x.combo; })) list.slice().sort(function (a, b) { return a.odds - b.odds || a.row - b.row; }).forEach(function (x, k) { byRank[k + 1] = x; });
    }
    // 第4.316版（まさちゃん 12/19 20:14 の 画面：細い 1けたの 順位〈1〜9〉が 読めず、10位から 下 だけ 読めた）：表の 上から 順の 位置で 1位・5位・10位を 決める。
    //   人気順の 表で、オッズが 上から 下がらず、読めた 順位が どれも その 位置 以下（同じ オッズで 同じ 順位の 表も）・どれかが ちょうど その 位置 → 表の いちばん 上が 1位
    //   ① 行の 高さから：読めた 順位（2つ 以上）と 行の 間かくが 合う 表（行の 高さが そろって いる）は、行の 位置で 順位を 決める（読めない 行が まざって いても よい）
    if (nr >= 2 && (!byRank[1] || !byRank[5] || !byRank[10])) {
      var K = list.filter(function (x) { return x.rank != null && !x.fill; }).sort(function (a, b) { return a.yc - b.yc; }), pp = [];
      for (var ki = 1; ki < K.length; ki++) if (K[ki].rank > K[ki - 1].rank) pp.push((K[ki].yc - K[ki - 1].yc) / (K[ki].rank - K[ki - 1].rank));
      var P = pp.length ? med(pp) : 0;
      if (P > 0.002) {
        var at = function (x) { var b = null; K.forEach(function (k) { if (k !== x && (!b || Math.abs(k.yc - x.yc) < Math.abs(b.yc - x.yc))) b = k; }); return b ? b.rank + (x.yc - b.yc) / P : null; };
        var fit = K.filter(function (k) { var v = at(k); return v != null && Math.abs(v - k.rank) <= 0.25; }).length;
        //   上と 下の 両方に 読めた 順位が ある 行は、どちらから 見ても 同じ 位置（行の 間かくの 1/4 まで）
        var both = function (x) { var up = null, dn = null; K.forEach(function (k) { if (k.yc < x.yc && (!up || k.yc > up.yc)) up = k; if (k.yc > x.yc && (!dn || k.yc < dn.yc)) dn = k; });
          return [up, dn].filter(Boolean).map(function (k) { return k.rank + (x.yc - k.yc) / P; }); };
        if (K.length >= 2 && fit >= Math.max(2, Math.ceil(0.7 * K.length))) {
          [1, 5, 10].forEach(function (k) {
            if (byRank[k]) return;
            var c = list.filter(function (x) { var vs = both(x); return vs.length && vs.every(function (v) { return Math.abs(v - k) <= 0.25; }) && (x.rank == null || x.rank === k); })[0];
            if (c && list.every(function (y) { var v = at(y); return v == null || (v < k - 0.5 ? y.odds <= c.odds : v > k + 0.5 ? y.odds >= c.odds : true); })) { byRank[k] = c; c.pos = 1; }
          });
        }
      }
    }
    // 第4.317版：人気順の オッズは 順位と ともに 小さく ならない。1位・5位・10位の オッズが まわりの 順位 2つ 以上と 合わない ときは 使わない（読み まちがい →
    //   読めなかった に して 読み直す）。1つ だけ 合わない ときは どちらが まちがいか わからない ので 使って「たしかめてね」に 出す
    var oddBad = {}, oddWarn = [];
    [1, 5, 10].forEach(function (k) {
      var x = byRank[k]; if (!x || !(x.odds > 0)) return;
      var v = 0; Object.keys(byRank).forEach(function (j) { j = +j; var y = byRank[j]; if (j === k || !y || !(y.odds > 0)) return; if ((j < k && y.odds > x.odds * 1.001) || (j > k && y.odds < x.odds / 1.001)) v++; });
      if (v >= 2) oddBad[k] = 1; else if (v === 1) oddWarn.push(k);
    });
    var pick = function (k) { if (oddBad[k]) return null; var x = byRank[k] || (nr >= 3 ? tieCover(list, k) : null); return x ? { combo: x.combo, odds: x.odds } : null; };
    //   第4.317版：組の 読めない 行（bandTri の holes：順位と オッズ だけ）は、その 順位が 表に ない とき だけ オッズ だけ 入れる。
    //   順位は 行の 位置と 合う（読めた 順位の 行の 間かくから 見て 0.25行 まで）・オッズは 上の 順位より 小さく なく 下の 順位より 大きく ない とき だけ
    var holes = list.holes || [], HK = list.filter(function (x) { return x.rank != null && !x.fill; }).sort(function (a, b) { return a.yc - b.yc; }), hp = [];
    for (var hi = 1; hi < HK.length; hi++) if (HK[hi].rank > HK[hi - 1].rank) hp.push((HK[hi].yc - HK[hi - 1].yc) / (HK[hi].rank - HK[hi - 1].rank));
    var HP = hp.length >= 2 ? med(hp) : 0;
    var pickH = function (k) {
      if (byRank[k] || !(HP > 0.002)) return null;
      var h = holes.filter(function (x) { return x.rank === k && x.odds > 0; })[0]; if (!h) return null;
      var b = null; HK.forEach(function (x) { if (!b || Math.abs(x.yc - h.yc) < Math.abs(b.yc - h.yc)) b = x; });
      if (!b || Math.abs(b.rank + (h.yc - b.yc) / HP - k) > 0.25) return null;
      var ok = Object.keys(byRank).every(function (j) { j = +j; var y = byRank[j]; if (!y || !(y.odds > 0)) return true; return j < k ? y.odds <= h.odds * 1.001 : y.odds >= h.odds / 1.001; });
      return ok ? { combo: null, odds: h.odds } : null;
    };
    var byr = {}; Object.keys(byRank).forEach(function (k) { var x = byRank[k]; if (x && !oddBad[k]) byr[k] = { combo: x.combo, odds: x.odds }; });
    var ys = list.map(function (x) { return x.yc; }), pt = list.pitch || (function () { var d = []; for (var i = 1; i < ys.length; i++) if (ys[i] > ys[i - 1]) d.push(ys[i] - ys[i - 1]); return d.length ? med(d) : 0.02; })();
    return { s1: pick(1) || pickH(1), s5: pick(5) || pickH(5), s10: pick(10) || pickH(10), count: list.length, ranked: nr >= 3, grid: list.grid || null, band: !!(list[0] && list[0].band),
      area: [Math.min.apply(null, ys) - 0.6 * pt, Math.max.apply(null, ys) + 0.6 * pt],      // 第4.316版：3連単の 表の 所（単勝の 表に しない）
      holes: list.filter(function (x) { return !x.combo; }).length,
      rk: Object.keys(byRank).map(function (k) { return [byRank[k].row, +k]; }),      // 第4.256版：[行, 順位]（読み直しで 1位・5位・10位の 行を 知る）
      ry: Object.keys(byRank).map(function (k) { return [byRank[k].yc, +k]; }),       // 第4.316版（2回目）：[行の 高さ, 順位]（triMend）
      fixed: list.filter(function (x) { return x.fill || x.bad; }).map(function (x) { return { row: x.row, read: x.read, rank: x.rank }; }),
      byr: byr, oddWarn: oddWarn, oddBad: Object.keys(oddBad).map(Number) };      // 第4.317版：順位ごとの 組と オッズ（画像を つなげる）・並びが 合わない 順位
  }

  function parseOne(lines) {
    var rs = rows(lines);
    var all = rs.map(function (r) { return r.text; });
    var H = header(rs, all);
    // 第4.316版：3連単の 表の 所は 単勝の 表に しない。単勝は 1行の 並び（horses）と 単勝の 列から 作った 行（bandHorses）の 多い ほう（同じ なら horses）
    var tri = trifecta(rs), area = tri && tri.count >= 3 ? tri.area : null;
    var h1 = horses(rs, area), h2 = bandHorses(rs, area), cnt = function (h) { return h ? h.length + (h.scratched || 0) : 0; };
    //   第4.317版：見出しの ある 単勝の 列の 値（馬番が 読めなくても：parse で ほかの 画像の 単勝を たしかめる）
    var tcv = null; try { var tc0 = tanCol(rs, area); if (tc0 && tc0.col && tc0.col.hdr) tcv = tc0.an.filter(function (a) { return a.tan != null; }).map(function (a) { return a.tan; }); } catch (e) { tcv = null; }
    //   同じ 数で 単勝が ちがう 馬が ある とき は、見出しの 下の 列で 読んだ bandHorses（2段の 行で 1行の 並びが 斤量を 単勝に した：出馬表）
    var differ = function (a, b) { var m = {}; (a || []).forEach(function (h) { m[h.no] = h.tan; }); return (b || []).some(function (h) { return m[h.no] != null && m[h.no] !== h.tan; }); };
    var hs = cnt(h2) > cnt(h1) || (h2 && h2.hdr && cnt(h2) === cnt(h1) && differ(h1, h2)) ? h2 : h1;
    //   第4.317版（いろいろな 形の 架空の 画面：見出しの ない 表・複勝が 2つの 列）：列で 読んだ ほう（h2）に 見出しが なく、1行の 並び（h1）と 単勝が 3頭 以上 ちがう
    //   → 左の 列の ほう（単勝は 複勝の 左。列で 読む ほうが 単勝の 1つ 読めない 列を 外して 複勝の 上の 値の 列を 選んだ）
    if (h1 && h2 && !h2.hdr && h1.tx != null && h2.cx != null) {
      var m1 = {}; h1.forEach(function (h) { m1[h.no] = h.tan; });
      if (h2.filter(function (h) { return m1[h.no] != null && m1[h.no] !== h.tan; }).length >= 3) hs = h1.tx < h2.cx - 0.02 ? h1 : h2.cx < h1.tx - 0.02 ? h2 : hs;
    }
    //   第4.317版：選んだ ほうの「1 ÷ 単勝」の 合計が 1.6 を こえる（単勝 として ありえない：複勝の 値を 単勝に した など）ときは、もう 一つの あり うる ほう
    var impos = function (h) { return !!(h && h.length >= 3 && invSum(h.map(function (x) { return x.tan; })) > TAN_HI); }, other = hs === h1 ? h2 : h1;
    if (impos(hs) && other && other.length >= 2 && !impos(other)) hs = other;
    //   第4.317版：1行の 並び（horses）を 選んで、見出しの 下の 列で 読んだ ほう（h2・見出し あり）と 単勝が ちがう 馬が 2頭 まで（3頭 以上は 同じ）→
    //   ちがう 馬は 列の ほうの 値（1行の 並びは 行の 最初の 小数：その 行の 単勝が 下の 段に 折り返すと 複勝の 値を 単勝に した）
    if (hs === h1 && h2 && h2.hdr && differ(hs, h2)) {
      var m2 = {}; h2.forEach(function (h) { m2[h.no] = h.tan; });
      var dif = hs.filter(function (h) { return m2[h.no] != null && m2[h.no] !== h.tan; }), same = hs.filter(function (h) { return m2[h.no] === h.tan; });
      if (dif.length <= 2 && same.length >= 3) dif.forEach(function (h) { h.tan = m2[h.no]; h.fuku = null; });
    }
    //   第4.317版：1行の 並び（horses）を 選んだ ときも、単勝の 列で 見つけた 点の 読めなかった 馬（amb）と 取消の 馬番は 使う（同じ 単勝の 馬が 合う とき）
    if (hs && h2 && hs !== h2 && !differ(hs, h2)) {
      var inHs = function (no) { return hs.some(function (h) { return h.no === no; }); };
      if (h2.amb && h2.amb.length) hs.amb = h2.amb.filter(function (a) { return !inHs(a.no); });
      if (h2.scr && h2.scr.length && !(hs.scr && hs.scr.length)) hs.scr = h2.scr.filter(function (n) { return !inHs(n); });
      //   第4.317版：列で 読んだ ほう（h2）だけに ある 馬（同じ 馬の 単勝は ぜんぶ 同じ・取消で ない）を 足す（せまい 列で 名前が 2行に 折り返して、
      //   馬番と 単勝が べつの 行に なった 馬：「1044.8」の 行と「9 □ 262.0」の 行）
      var sc0 = hs.scr || [], addH = h2.filter(function (h) { return !inHs(h.no) && sc0.indexOf(h.no) < 0; });
      if (addH.length && h2.length >= 3 && h2.filter(function (h) { return inHs(h.no); }).length >= 2) {
        addH.forEach(function (h) { hs.push(h); }); hs.sort(function (a, b) { return a.no - b.no; });
        if (h2.at && hs.at) addH.forEach(function (h) { if (h2.at[h.no] != null) hs.at[h.no] = h2.at[h.no]; });
      }
    }
    //   第4.316版（2回目）：名前の 表は 1行の 並び（nameTable）と 単勝の 列の 行（bandHorses：行が 2段・3段の 表）を あわせる。_rs＝行（parse で 名前から 3連単を 読み直す）
    return { venue: H.venue, date: H.date, dateY: !!H.dateY, r: H.r, dist: H.dist, surface: H.surface, baba: H.baba, n: H.n, start: H.start, rname: H.rname, closed: H.closed, soon: H.soon, horses: hs, tri: tri, names: mergeNames([nameTable(rs), h2 ? h2.names : null]), lines: (lines || []).length, _rs: rs, _tcv: tcv };
  }
  // 第4.251版：画像ごとの レース（R・年つきの 日付・開催場〈漢字 2〜3字〉）が ちがう → [{ k, v:[値…], at:[何まい目…] }]（ちがう レースの 画像を いっしょに 選んだ）
  function vkey(v) { return String(v).normalize('NFKC').replace(/\s/g, '').replace(/(競馬場|競馬)$/, ''); }
  function mixOf(docs) {
    var out = [];
    [['r', function (d) { return d.r != null ? String(+d.r) : null; }], ['date', function (d) { return d.date && d.dateY ? d.date : null; }],
      ['venue', function (d) { var v = d.venue ? vkey(d.venue) : ''; return /^[一-龥]{2,3}$/.test(v) ? v : null; }]].forEach(function (p) {
      var seen = [];
      docs.forEach(function (d, i) { var v = p[1](d); if (v != null && !seen.some(function (s) { return s.v === v; })) seen.push({ v: v, i: i }); });
      if (seen.length > 1) out.push({ k: p[0], v: seen.map(function (s) { return p[0] === 'r' ? +s.v : s.v; }), at: seen.map(function (s) { return s.i; }) });
    });
    return out;
  }
  // 第4.317版（まさちゃん 12/20「今までにないパターンで来ても読み取れるようにして！」）：横に 2つの 表が ならんだ 画面（横向きの iPad・パソコン向けの 2段組：
  //   左に 単勝・右に 3連単 など）→ 縦の すき間で 左右に 分けた [左の 字, 右の 字]。字の 箱の かかる 所を 横に 200に 分けて、字の 行が ほとんど かからない
  //   （かかるのは 行の 1割 まで：画面 ぜんぶの 見出しの 帯 など）すき間を 0.2〜0.8 の 中で さがす（はば 0.015 以上）。左右 どちらにも 字の 行が 2割 以上。
  //   すき間を またぐ 字は 両方に 入れる（見出し）。分けて 読む のは、左右 どちらも 表が 読めて 分けない ときより 多く 読める とき だけ（parse）
  function panes(lines) {
    var L = (lines || []).filter(function (l) { return l && l.text != null && norm(l.text) && +l.w > 0; });
    if (L.length < 24) return null;
    var B = 200, cov = [], i; for (i = 0; i < B; i++) cov.push(0);
    L.forEach(function (l) { var a = Math.max(0, Math.floor(+l.x * B)), b = Math.min(B - 1, Math.floor((+l.x + +l.w) * B - 1e-9)); for (var j = a; j <= b; j++) cov[j]++; });
    //   すき間の 候補（はばの 広い 順に 3つ まで）→ [[左, 右], …]。表の 中の すき間（馬名と 単勝の 間 など）の ほうが 広い ことが ある ので、parse で どの 分け方が いちばん 読めるか くらべる
    //   第4.317版：かかって よい 数は 字の 行（高さの 帯）の 1割（前は 字の 数の 1割：行の 少ない 表では 表の 列も「すき間」に なって、全体が 1つの すき間に なった）
    var lim = Math.max(1, Math.floor(0.1 * rows(L).length)), run = null, runs = [];
    //   第4.317版：すき間の 中で かかりの いちばん 少ない 所（同じ なら 長い 所）で 分ける（かかりが 1・2 の 所で すき間が 長く つながると、
    //   となりの 表の 列まで 分け目に 入った：横向きの iPad の カードの 右の「○番人気」が 3連単の 順位に なった）
    var take = function () {
      if (run && (run.b - run.a + 1) / B >= 0.015) {
        var m = Infinity, best = null, cur = null, j;
        for (j = run.a; j <= run.b; j++) m = Math.min(m, cov[j]);
        for (j = run.a; j <= run.b + 1; j++) {
          if (j <= run.b && cov[j] === m) { if (!cur) cur = { a: j, b: j }; else cur.b = j; }
          else if (cur) { if (!best || cur.b - cur.a > best.b - best.a) best = cur; cur = null; }
        }
        if (best && (best.b - best.a + 1 >= 2 || m === 0)) runs.push(best);      // 第4.317版：どの 字も かからない 所なら 1つ（0.005）でも
      }
      run = null;
    };
    for (i = Math.floor(0.2 * B); i <= Math.ceil(0.8 * B); i++) { if (cov[i] <= lim) { if (!run) run = { a: i, b: i }; else run.b = i; } else take(); }
    take();
    var out = [];
    //   第4.317版：候補は 6つ まで（表の 中の 列の すき間〈組と オッズの 間 など〉の ほうが 広くて、左右の 表の 間が 4番目に なる 画面が あった：横向きの iPad）
    runs.sort(function (a, b) { return (b.b - b.a) - (a.b - a.a); }).slice(0, 6).forEach(function (g) {
      var ga = g.a / B, gb = (g.b + 1) / B, left = [], right = [];
      L.forEach(function (l) { var x0 = +l.x, x1 = +l.x + +l.w; if (x1 <= gb + 0.005) left.push(l); else if (x0 >= ga - 0.005) right.push(l); else { left.push(l); right.push(l); } });
      if (left.length >= 0.2 * L.length && right.length >= 0.2 * L.length) out.push([left, right]);
    });
    return out.length ? out : null;
  }
  function content(d) { return (d.horses ? d.horses.length + (d.horses.scratched || 0) : 0) + (d.tri ? d.tri.count : 0); }
  // 第4.317版：字の 高さの まん中（数字の ある 行）。pwa_shim.js の smallFix（字の 小さい 画像を 大きく して 読み直す）
  function textH(lines) { var hs = (lines || []).filter(function (l) { return l && /\d/.test(String(l.text || '')) && +l.h > 0; }).map(function (l) { return +l.h; }); return hs.length ? med(hs) : 0; }
  // 第4.317版：読み取りの よさ（読み直しの 前と あとを くらべる：pwa_shim.js の smallFix）
  function quality(d) {
    if (!d) return 0;
    var q = 0;
    ['venue', 'r', 'dist', 'baba', 'start', 'n'].forEach(function (k) { if (d[k] != null && d[k] !== '') q += 1; });
    q += Math.min(18, (d.horses || []).length) * 0.6;
    //   第4.317版：オッズ だけ（組なし）は 1.5（読み直しで 組が 読めたら よく なる：smallFix は 0.5 より 多く よく なった とき だけ 使う）
    ['s1', 's5', 's10'].forEach(function (k) { var s = d[k]; if (s && s.odds) q += s.combo ? 2.5 : 1.5; });
    if (d._tanGap) q -= 1;
    q -= 2 * (d._warn || []).length;
    return q;
  }
  // 画像（1〜3枚）をまとめる：項目ごとに最初に読めたもの。単勝の表は馬の数がいちばん多い画像、3連単は人気順の行がいちばん多い画像
  //   第4.317版：単勝の 表・3連単の 人気順が 何枚かに 分かれた ときは つなげる（重なる 所が 合う とき）。点の 読めなかった 単勝は「1 ÷ 単勝」の 合計で 決める。
  //   数字の つじつまが 合わない 所は D._warn（入力で「たしかめてね」）
  function parse(images) {
    var docs = [];
    (images || []).forEach(function (lines, ii) {
      //   左右に 分ける のは、分けた ほうが 単勝の 馬が 多く 読める（または 分けないと 3連単が 読めない）とき だけ。1つの 表が 横に ならんだ もの
      //   （公式サイトの 3連単の 人気順 4列）は 分けない（分けると 行の 多い 右の 列〈26位〜〉を 3連単に して しまう）
      var d0 = parseOne(lines), P = panes(lines), pick = null;
      var hz = function (d) { return d.horses ? d.horses.length + (d.horses.scratched || 0) : 0; }, tz = function (d) { return d.tri ? d.tri.count : 0; };
      //   第4.317版：分けて 読んだ 単勝が あり うる（「1 ÷ 単勝」の 合計が 1.6 まで・頭数の ぶん ぜんぶ ある なら 1.12 から）とき だけ。
      //   分けない ままで 単勝が そろって いる（合計が 1.12〜1.6・行の 抜けなし）ときは 3連単が ふえる とき だけ（列の 多い 表の 中の すき間で 分けて 斤量を 単勝に しない）
      var plaus = function (d) { var hs = d.horses; if (!hs || hs.length < 2) return true; var vs = hs.map(function (h) { return h.tan; }); return invSum(vs) <= TAN_HI && !(d.n && hz(d) >= d.n && !lowOK(vs)) && !rankLike(hs); };
      var full0 = (function () { var hs = d0.horses; if (!hs || hs.length < 4 || hs.gap) return false; var vs = hs.map(function (h) { return h.tan; }); return lowOK(vs) && invSum(vs) <= TAN_HI; })();
      //   第4.317版（いろいろな 形の 架空の 画面：横向きの iPad・左に 単勝・右に 3連単）：分けない ままの 3連単が 1位から ない（単勝の 表が おわった 下の 行の
      //   10位〜 だけ）ときは 分けて みる（分けて 1位・5位・10位が ふえる とき だけ 使う：下の tTop）
      var s1d0 = !!(d0.tri && d0.tri.s1);
      if (full0 && tz(d0) >= 3 && s1d0) P = null;
      //   同じ 馬の 数なら 3連単の 1位・5位・10位の 読めた 数・行の 数の 多い 分け方（となりの 表の 字〈カードの「○番人気」〉が まざると 順位が くるう）
      var sf = function (d) { return d.tri ? ['s1', 's5', 's10'].filter(function (k) { return d.tri[k] && d.tri[k].combo; }).length : 0; };
      //   第4.317版：3連単の 順位が 行の 高さと 合わない 数（順位の 列は 行の 間かく ごとに 1つずつ ふえる。となりの 表の「人気」の 数を 順位に すると ずれる：
      //   横向きの iPad で 左の 表が 人気順の とき）。馬の 数が 同じ 分け方では これが 少ない ほう
      var rkBad = function (d) {
        var P = d.tri && d.tri.ry ? d.tri.ry.slice().sort(function (a, b) { return a[0] - b[0]; }) : [];
        if (P.length < 3) return 0;
        var ps = [], i; for (i = 1; i < P.length; i++) { var dr = P[i][1] - P[i - 1][1]; if (dr > 0) ps.push((P[i][0] - P[i - 1][0]) / dr); }
        var p = ps.length >= 2 ? med(ps) : 0; if (!(p > 0)) return P.length;
        var c = med(P.map(function (q) { return q[1] - q[0] / p; }));
        return P.filter(function (q, k) { return Math.abs(q[1] - (q[0] / p + c)) > 0.4 || (k && q[1] <= P[k - 1][1]); }).length;
      };
      //   3連単の 人気順が 横に 2つ 以上の 列に ならぶ 表（パソコン・iPad：左 1〜8位・右 9〜15位）：分けると 1位・5位・10位が ふえる とき（両方 順位の 数が 書いて ある 表）
      //   分けない ままの 単勝が 人気順の 表を 読んだ もの（rankLike：横向きの iPad の 右の 3連単の 順位と オッズ）なら 馬の 数は 0 と して くらべる
      //   ありえない 単勝（頭数の ぶん ある のに「1 ÷ 単勝」の 合計が 1.12 より 小さい：右の 3連単の オッズの 列を 単勝に した）も 0
      var h0 = rankLike(d0.horses) || !plaus(d0) ? 0 : hz(d0);
      var tgain = function (dl, dr) { return !!(dl.tri && dr.tri && dl.tri.ranked && dr.tri.ranked && sf(dl) + sf(dr) > sf(d0) && hz(dl) + hz(dr) >= h0); };
      //   分け方の くらべ：単勝の 馬の 数 → 3連単の 順位の ずれ（rkBad）→ 1位・5位・10位の 数 → 順位の 数が 読めた 3連単 → 3連単の 行の 数。
      //   第4.317版（いろいろな 形の 架空の 画面：横向きの iPad・右の 3連単の「1位」「2位」の 列が 分け目の 左に 入った）：3連単の 行の 数が 同じ くらい（1行 まで）なら
      //   1位・5位・10位の 数より 先に 順位の 数が 読めた 分け方（順位の ない 表は オッズの 順で 順位を 決める ので、1位の 行の オッズが 読めないと 2位を 1位に した）
      var better = function (c, p) {
        if (!p) return true;
        if (c.h !== p.h) return c.h > p.h;
        if (c.rb !== p.rb) return c.rb < p.rb;
        if (c.nb !== p.nb) return c.nb < p.nb;      // 第4.317版：読めた 順位が 表の 並びに 合わず 使わなかった 行の 数（となりの 表の「○番人気」を 順位に した）
        if (c.rk !== p.rk && Math.abs(c.t - p.t) <= 1) return c.rk > p.rk;
        if (c.s !== p.s) return c.s > p.s;
        if (c.rk !== p.rk) return c.rk > p.rk;
        return c.t > p.t;
      };
      //   第4.317版（いろいろな 形の 架空の 画面：2列の 3連単・右の 列の 順位の 数が 分け目の 左に 入った）：片方が 順位の 読めた 3連単で、もう 片方が 順位の ない
      //   3連単（表の つづき）なら、順位の ない ほうの 1位・5位・10位は 使わない（オッズの 順で 決めると 14位を 1位に した）
      var cont = function (a, b) { if (a.tri && b.tri && a.tri.ranked && !b.tri.ranked) b.tri = Object.assign({}, b.tri, { s1: null, s5: null, s10: null, byr: {} }); };
      (P || []).forEach(function (pp) {
        var dl = parseOne(pp[0]), dr = parseOne(pp[1]);
        cont(dl, dr); cont(dr, dl);
        var h = hz(dl) + hz(dr), t = tz(dl) + tz(dr), s = sf(dl) + sf(dr), rb = rkBad(dl) + rkBad(dr);
        //   1位・5位・10位の 数が 同じ なら、順位の 数が 読めた 3連単（ranked）の ほう
        var rk = (dl.tri && dl.tri.ranked ? 1 : 0) + (dr.tri && dr.tri.ranked ? 1 : 0);
        //   第4.317版：分けない ままの 3連単が 2行 まで（左右の 表の 字が まざった 行）で 分けると 3行 以上 → 3連単が ふえる
        var tLess = !tz(d0) || (tz(d0) < 3 && t >= 3);
        //   分けない ままの 3連単に 1位が なく、分けると 1位・5位・10位が ふえる（3連単の ある 側は 順位の 数が 読めた 表：順位の ない 表の オッズの 順で 1位を 決めない）
        var rkd = function (d) { return !d.tri || d.tri.ranked; };
        var tTop = !s1d0 && tz(d0) >= 3 && t > tz(d0) && s > sf(d0) && h >= h0 && rkd(dl) && rkd(dr);
        var gain = (full0 ? (tLess && t >= 3 && h >= h0) || tTop : h > h0 + 1 || (tLess && t >= 3 && h >= h0) || tTop) || tgain(dl, dr);
        //   左右で 同じ 馬番の 単勝が ちがう 分け方は 使わない（片方が 単勝の 表で ない）
        var mL = {}; (dl.horses || []).forEach(function (x) { mL[x.no] = x.tan; });
        var clash = (dr.horses || []).some(function (x) { return mL[x.no] != null && mL[x.no] !== x.tan; });
        var nbad = function (d) { return d.tri ? (d.tri.fixed || []).filter(function (f) { return f.read != null && f.read !== f.rank; }).length : 0; };
        var cand = { dl: dl, dr: dr, h: h, t: t, s: s, rb: rb, rk: rk, nb: nbad(dl) + nbad(dr) };
        if (content(dl) > 0 && content(dr) > 0 && gain && !clash && plaus(dl) && plaus(dr) && better(cand, pick)) pick = cand;
      });
      //   左右に 分けた ときの 見出し（開催場・R・距離…）は 分けない ままの 読み（画面 ぜんぶの 字）を 使う。右の 字 だけの 見出しは 使わない
      //   （上の Rの タブ「1R 2R … 12R」が 左右に 分かれて、右の「7R」を ちがう レースと して 2つの 表を つながなかった）
      if (pick) {
        ['venue', 'date', 'dateY', 'r', 'dist', 'surface', 'baba', 'n', 'start', 'rname', 'closed', 'soon'].forEach(function (k) { pick.dl[k] = d0[k]; pick.dr[k] = k === 'dateY' ? false : null; });
        pick.dl._img = pick.dr._img = ii; pick.dl._pane = pick.dr._pane = true; docs.push(pick.dl, pick.dr); return;
      }
      d0._img = ii; docs.push(d0);
    });
    var mix = mixOf(docs), warn = [];
    var D = { venue: null, date: null, r: null, dist: null, surface: null, baba: null, n: null, start: null, rname: null, closed: null, horses: null, s1: null, s5: null, s10: null, names: null };
    ['venue', 'date', 'r', 'dist', 'surface', 'baba', 'n', 'start', 'rname', 'closed'].forEach(function (k) { docs.forEach(function (d) { if (D[k] == null && d[k] != null) D[k] = d[k]; }); });
    var nHead = D.n;      // 第4.256版：画面の「○頭」（取消の 馬も 入れた 頭数＝枠番の 決め方に 使う）
    // 第4.227版：どれかの 画像に 締切の 前の 表示（「まもなく締切」など）が あれば、ほかの 画像の 言葉でも 締切済みに しない（同じ レースを つづけて 撮った 写真）
    D.soon = docs.some(function (d) { return d.soon; });
    if (D.soon) D.closed = null;
    //   第4.317版：人気順の 表を 単勝に した もの（rankLike）は、ほかの 画像に 単勝の 表が ある ときは 使わない・つなげない
    //   （ほかに 単勝の 表が なくても 使わない：馬番が 1つずつ ふえて 単勝が 下がらない 5頭 以上の 単勝の 表は まず ない。まちがった 値を 出さない）
    //   第4.317版（GitHub の Mac・パソコン向けの 架空の 画面：単勝の 画面の 馬番が 小さくて 読めず、3連単の 画面の「5 … 17.4」の 行を 単勝に した）：
    //   馬番の 読めない 画像に 見出しの ある 単勝の 列（5つ 以上）が ある とき、その 列に ない 単勝ばかり（半分 より 多い）の 画像の 表は 使わない
    //   （単勝の 列が 見えて いる のに その 値で ない＝3連単の オッズなど）
    var tcvs = docs.filter(function (d) { return d._tcv && d._tcv.length >= 5 && !(d.horses && d.horses.length >= 2); }).map(function (d) { return d._tcv; });
    var foreign = function (d) { if (!tcvs.length) return false; var hs = d.horses; return hs.filter(function (h) { return !tcvs.some(function (v) { return v.indexOf(h.tan) >= 0; }); }).length > 0.5 * hs.length; };
    var best = null, rl = function (d) { return rankLike(d.horses); };
    docs.forEach(function (d) { if (d.horses && !rl(d) && !foreign(d) && (!best || d.horses.length > best.length)) best = d.horses; });
    D._tanGap = !!(best && best.gap);      // 第4.256版：単勝の 表の 中で 行が 抜けて いる（読み直す）
    if (best) {
      var merged = best.map(function (h) { return { no: h.no, tan: h.tan, fuku: h.fuku || null }; }), scr = (best.scr || []).slice(), amb = (best.amb || []).slice(), joined = 0, fixed = 0;
      //   第4.317版：単勝の 表が 何枚かに 分かれた（16頭 などで 下まで 写らない）ときは、ほかの 画像の 馬を 馬番で つなげる。ちがう レースの 画像が まざって いない とき、
      //   重なる 馬（同じ 馬番）が 1頭 以上 あって 単勝が みな 近く（撮った とき の ずれで 15% まで）1頭 以上 同じ。重なりが ない ときは 画面の 頭数で ぴったり つながる とき
      if (!mix.length) docs.forEach(function (d) {
        var hs = d.horses; if (!hs || hs === best || rankLike(hs)) return;
        var m = {}; merged.forEach(function (h) { m[h.no] = h; });
        var ov = hs.filter(function (h) { return m[h.no]; }), add = hs.filter(function (h) { return !m[h.no] && scr.indexOf(h.no) < 0; });
        if (!add.length) return;
        var close = ov.every(function (h) { return Math.abs(m[h.no].tan - h.tan) <= 0.15 * Math.max(m[h.no].tan, h.tan); }), same = ov.filter(function (h) { return m[h.no].tan === h.tan; }).length;
        var mx = Math.max.apply(null, merged.map(function (h) { return h.no; }).concat(scr)), mn = Math.min.apply(null, add.map(function (h) { return h.no; }));
        //   第4.317版：続きの 画像が 先（上の 半分）の ときも（多い ほうが 下の 半分：上の 画像の 下の 行が 写りきって いない）
        var mnM = Math.min.apply(null, merged.map(function (h) { return h.no; }).concat(scr)), mxA = Math.max.apply(null, add.map(function (h) { return h.no; }).concat(hs.scr || []));
        var touch = !ov.length && nHead && (mn === mx + 1 || mxA === mnM - 1) && merged.length + scr.length + add.length + (hs.scr || []).length === nHead;
        if (!((ov.length && close && same >= 1) || touch)) return;
        add.forEach(function (h) { merged.push({ no: h.no, tan: h.tan, fuku: h.fuku || null }); });
        (hs.scr || []).forEach(function (n) { if (scr.indexOf(n) < 0) scr.push(n); });
        (hs.amb || []).forEach(function (a) { if (!amb.some(function (b) { return b.no === a.no; })) amb.push(a); });
        joined++;
      });
      amb = amb.filter(function (a) { return !merged.some(function (h) { return h.no === a.no; }) && scr.indexOf(a.no) < 0; });
      var holesOf = function (extra) {
        var acc = {}; merged.forEach(function (h) { acc[h.no] = 1; }); scr.forEach(function (n) { acc[n] = 1; }); (extra || []).forEach(function (n) { acc[n] = 1; });
        var ks = Object.keys(acc).map(Number), mx2 = ks.length ? Math.max.apply(null, ks) : 0, hl = 0; for (var k = 1; k <= mx2; k++) if (!acc[k]) hl++; return hl;
      };
      //   第4.317版：単勝の 列で 点が 読めなかった 整数（「11」＝1.1 か 11）が 1頭 だけ で、ほかの 馬が ぜんぶ そろって いる とき、「1 ÷ 単勝」の 合計が あり うる（1.12〜1.6）
      //   ほうが 1つ だけ なら それに する（入力で「たしかめてね：単勝の ○番」）
      if (amb.length === 1 && merged.length >= 3) {
        var a = amb[0];
        if (holesOf([a.no]) === 0 && (!nHead || merged.length + 1 + scr.length === nHead)) {
          var base = invSum(merged.map(function (h) { return h.tan; }));
          var okc = a.cands.filter(function (v) { return v >= 1 && base + 1 / v >= TAN_LO && base + 1 / v <= TAN_HI; });
          if (okc.length === 1) { merged.push({ no: a.no, tan: okc[0], fuku: null }); warn.push({ k: 'dot', no: a.no }); amb = []; fixed = 1; }
        }
      }
      merged.sort(function (x, y) { return x.no - y.no; });
      var holes = holesOf();
      if (joined || fixed) D._tanGap = holes > 0 || amb.length > 0;
      D.horses = merged;
      D._joined = joined || undefined;
      // 取消・除外の馬があって、表が全部写っている（残り＋取消＝画面の「○頭」）ときの出走頭数は、表に残っている馬の数
      var sc = Math.max(best.scratched || 0, scr.length);
      if (sc > 0 && merged.length + sc === D.n) D.n = merged.length;
      //   第4.317版：「1 ÷ 単勝」の 合計が 1.6 を こえる（一部 だけでも ありえない）・頭数の ぶん ぜんぶ ある のに 1.12 より 小さい → どれかの 単勝の 読み まちがい
      var ts = invSum(merged.map(function (h) { return h.tan; })), fullN = !!nHead && holes === 0 && !amb.length && (merged.length + sc === nHead || merged.length === nHead);
      if (merged.length >= 3 && (ts > TAN_HI || (fullN && merged.length >= 4 && !lowOK(merged.map(function (h) { return h.tan; }))))) warn.push({ k: 'tanSum', s: Math.round(ts * 1000) / 1000 });
    }
    D.names = mergeNames(docs.map(function (d) { return d.names; }));
    //   第4.317版：3連単は 1位の 読めた 画像を 先に（つぎに 行の 多い 画像）。人気順が 2まいに 分かれた とき、続きの 画像（6位〜）の 行の ほうが 多くても 1位の ある 画像
    var bt = null, bd = null, tsc = function (t) { return t.count + (t.s1 ? 50 : 0); };
    docs.forEach(function (d) { if (d.tri && (!bt || tsc(d.tri) > tsc(bt))) { bt = d.tri; bd = d; } });
    // 第4.316版（2回目）：3連単の 1位・5位・10位が 欠けた ときは、組の 四角の 下の 馬の 名前（ほかの 画面で 読めた 馬番と 名前）で 組を 決めて 読み直す（欠けた 所 だけ 使う）
    var noC = function (o) { return !o || !o.combo; };      // 第4.317版：オッズ だけ（組の 読めない 行：trifecta の pickH）も 欠けた 所
    if (bt && bd && bd._rs && D.names && (noC(bt.s1) || noC(bt.s5) || noC(bt.s10))) {
      var bn = trifecta(bd._rs, null, D.names);
      //   第4.317版：名前で 読み直した 3連単は、前の 読みと 両方に ある 順位が ぜんぶ 同じ（組と オッズ）とき だけ 使う（1位の 行が 読めず、名前の 読み直しで
      //   2位の 行を 1位に した：順位が 1つ ずれた）
      var agree = bn && (!bt.byr || !bn.byr || Object.keys(bt.byr).every(function (k) { var a = bt.byr[k], b = bn.byr[k]; return !b || (String(a.combo) === String(b.combo) && a.odds === b.odds); }));
      if (bn && agree) ['s1', 's5', 's10'].forEach(function (k) { if ((!bt[k] || (!bt[k].combo && bt[k].odds === (bn[k] || {}).odds)) && bn[k] && bn[k].combo) { bt[k] = bn[k]; D._byName = (D._byName || []).concat(k); } });
    }
    //   第4.317版：3連単の 人気順が 何枚かに 分かれた ときは、欠けた 1位・5位・10位を ほかの 画像から つなげる。ちがう レースの 画像が まざって いない とき、
    //   両方に ある 順位で 組か オッズが ちがう 画像からは もらわない。順位の 数が 読めた 画像（10位 などの 数が 書いて ある）からは 重なる 順位が なくても、
    //   行の 位置で 順位を 決めた 画像からは 重なる 順位（同じ 組・同じ オッズ）が 1つ 以上 ある とき だけ
    if (bt && bt.byr && !mix.length) docs.forEach(function (d) {
      var t = d.tri; if (!t || t === bt || !t.byr) return;
      var both = Object.keys(t.byr).filter(function (k) { return bt.byr[k] && t.byr[k]; });
      var same = function (k) { var a = bt.byr[k], b = t.byr[k]; return String(a.combo) === String(b.combo) && a.odds === b.odds; };
      var ov = both.filter(same).length;
      if (ov < both.length || (!t.ranked && !ov)) return;
      [[1, 's1'], [5, 's5'], [10, 's10']].forEach(function (p) { var b = t.byr[p[0]], o = bt[p[1]]; if ((!o || (!o.combo && b && o.odds === b.odds)) && b && b.combo && b.odds) { bt[p[1]] = b; D._triJoined = (D._triJoined || []).concat(p[1]); } });
    });
    if (bt) {
      D.s1 = bt.s1; D.s5 = bt.s5; D.s10 = bt.s10;
      (bt.oddWarn || []).forEach(function (k) { if (D['s' + k]) warn.push({ k: 'triOrder', rank: k }); });      // 第4.317版：順位と オッズの 並びが 1つ 合わない
    }
    //   第4.317版：3連単1位の オッズが 単勝1位より 小さい（3連単は 単勝より 当たりにくい：ありえない）→ たしかめてね
    if (D.s1 && D.s1.odds && D.horses && D.horses.length) { var t1 = Math.min.apply(null, D.horses.map(function (h) { return h.tan; })); if (D.s1.odds < 0.9 * t1) warn.push({ k: 's1Low' }); }
    D._nHead = nHead;      // 第4.256版：画面の「○頭」から 読めた 頭数（枠番の 決め方に 使う：単勝の 表の 馬の 数・取消を 引いた 数では ない）
    //   第4.316版（2回目）：単勝の 表の 行が 抜けて いる（_tanGap）ときは 馬の 数を 頭数に しない（GitHub の Mac：馬番が 1つ 読めず 頭数が 7頭〈本当は 8頭〉に なった）
    if (D.n == null && D.horses && D.horses.length >= 4 && !D._tanGap) D.n = D.horses.length;
    //   第4.317版：画像ごと（左右に 分けて 読んだ 画像は 1つに まとめる：pwa_shim.js の 読み直しは 画像の 何番目かで 選ぶ）
    D._docs = (images || []).map(function (lines, ii) {
      var ds = docs.filter(function (d) { return d._img === ii; });
      return { lines: (lines || []).length, horses: Math.max.apply(null, ds.map(function (d) { return d.horses ? d.horses.length : 0; }).concat(0)),
        tri: Math.max.apply(null, ds.map(function (d) { return d.tri ? d.tri.count : 0; }).concat(0)), head: ds.some(function (d) { return !!(d.venue || d.r != null || d.dist || d.n || d.date); }), pane: ds.length > 1 || undefined };
    });
    D._mix = mix;
    if (warn.length) D._warn = warn;
    var tf = bt && bt.fixed && bt.fixed.length ? bt.fixed : null; if (tf) D._tri = tf;      // 第4.251版：表の 並びで 決めた 順位（テストで 見る）
    return D;
  }
  // ---- 結果の画面（着順と払戻）：予約したレースの結果入力に使う（第2弾・12.1 ※仮：見本の画像をもらったら直す） ----
  //  読むもの：1〜3着の馬番（同着も）・取消／除外の馬番・レースの中止・券種ごとの払戻（組番 → 円）
  //  着順の表：「着順 枠 馬番 馬名 …」の行（見出しの「馬番」の位置に近い数字を馬番にする）、見出しがなければ「着順 (枠) 馬番」の数の並び、「1着 6」の形
  //  払戻の表：「単勝 6 240円」「馬単 6-2 1,120円」「3連単 6-2-10 12,340円」…（三連単・枠連 も読む）
  var PAYTYPE = { '単勝': '単勝', '複勝': '複勝', '枠連': '枠複', '枠複': '枠複', '枠単': '枠単', '馬連': '馬連', '馬単': '馬単', 'ワイド': 'ワイド', '3連複': '3連複', '三連複': '3連複', '3連単': '3連単', '三連単': '3連単' };
  var RE_MONEY = /^\d{1,3}(?:,\d{3})+$|^\d{3,7}$/;
  function payType(t) { var k = String(t).replace(/^三/, '3').replace(/\s/g, ''); return PAYTYPE[k] || null; }
  function resultOne(lines) {
    var rs = rows(lines), out = { p: [[], [], []], cancel: [], abandoned: false, pay: {}, places: 0, payRows: 0, names: null };
    out.names = nameTable(rs);   // 第4.170版：着順の 表に 写って いる 馬の 名前（馬番ごと）
    var xNo = null, xWaku = null, inPay = false;
    rs.forEach(function (r) {
      var tk = r.toks, txt = r.text;
      // レースの中止（馬の「競走中止」は別。発走取消・開催中止・レース中止）
      if (/(レース|競走|開催|発走)\s*(中止|取消|取り止め)/.test(txt) && !/\d+\s*着/.test(txt) && !/^\s*\d/.test(txt)) { if (/(開催|レース|発走)/.test(txt)) out.abandoned = true; }
      // 見出し：「馬番」の位置
      var hdr = null; tk.forEach(function (t) { if (/^馬番$/.test(t.t) || t.t === '馬' && tk[tk.indexOf(t) + 1] && tk[tk.indexOf(t) + 1].t === '番') hdr = t; });
      if (hdr && /着/.test(txt)) { xNo = (hdr.x + hdr.xe) / 2; var w = tk.find(function (t) { return /^枠(番)?$/.test(t.t); }); xWaku = w ? (w.x + w.xe) / 2 : null; return; }
      // 払戻の行：先頭が券種
      var ty = tk.length ? payType(tk[0].t) : null;
      if (!ty && tk.length > 1 && tk[0].t === '3' && /^連(単|複)$/.test(tk[1].t)) { ty = PAYTYPE['3' + tk[1].t]; tk = tk.slice(1); }
      if (ty) {
        inPay = true;
        var i = 1, nos = [];
        for (; i < tk.length; i++) { var t = tk[i], pm = /^(\d{1,2})-(\d{1,2})$/.exec(t.t); if (t.k === 'combo') { var m = RE.combo.exec(t.t); nos = [+m[1], +m[2], +m[3]]; i++; break; } if (pm) { nos = [+pm[1], +pm[2]]; i++; break; } if (t.k === 'int' && +t.t >= 1 && +t.t <= 18) { nos.push(+t.t); if (tk[i + 1] && tk[i + 1].k === 'dash') { i++; continue; } i++; break; } if (nos.length) break; }
        var yen = null;
        for (; i < tk.length; i++) { var u = tk[i].t.replace(/円$/, ''); if (RE_MONEY.test(u) && num(u) >= 100 && num(u) % 10 === 0) { yen = num(u); break; } }
        var size = { '単勝': 1, '複勝': 1, '枠複': 2, '枠単': 2, '馬連': 2, '馬単': 2, 'ワイド': 2, '3連複': 3, '3連単': 3 }[ty];
        if (nos.length === size && yen != null) { if (!out.pay[ty]) out.pay[ty] = {}; out.pay[ty][nos.join('-')] = yen; out.payRows++; }
        return;
      }
      if (inPay) return;
      // 着順の行
      var ints = []; tk.forEach(function (t, k) { if (t.k === 'int' && +t.t >= 1 && +t.t <= 18) ints.push({ v: +t.t, k: k, xc: (t.x + t.xe) / 2 }); });
      if (!ints.length) return;
      var scratched = /(取消|除外)/.test(txt) && !/競走中止/.test(txt);
      var place = null, no = null;
      if (tk[ints[0].k + 1] && /^着/.test(tk[ints[0].k + 1].t) && ints.length >= 2) { place = ints[0].v; no = ints[1].v; }   // 「1着 6」
      else if (xNo != null) {
        var cand = ints.slice(); if (ints[0].k === 0 && !scratched) { place = ints[0].v; cand = ints.slice(1); }
        if (cand.length) { var best = cand.reduce(function (a, b) { return Math.abs(b.xc - xNo) < Math.abs(a.xc - xNo) ? b : a; }); no = best.v; }
      } else if (scratched) no = ints[0].k === 0 && ints.length >= 2 ? ints[1].v : ints[0].v;
      else if (ints[0].k === 0) {
        if (ints.length >= 3 && ints[1].k === 1 && ints[2].k === 2 && ints[1].v <= 8) { place = ints[0].v; no = ints[2].v; }
        else if (ints.length >= 2 && ints[1].k === 1) { place = ints[0].v; no = ints[1].v; }
      }
      if (no == null) return;
      if (scratched) { if (out.cancel.indexOf(no) < 0) out.cancel.push(no); return; }
      if (place != null && place >= 1 && place <= 3 && out.p[place - 1].indexOf(no) < 0 && out.p.every(function (g) { return g.indexOf(no) < 0; })) { out.p[place - 1].push(no); out.places++; }
    });
    return out;
  }
  // 画像（1〜3枚）をまとめる：着順はいちばん多く読めた画像、払戻は全部合わせる
  function parseResult(images) {
    var docs = (images || []).map(resultOne), D = { p: [[], [], []], cancel: [], abandoned: false, pay: {}, got: [], names: null };
    D.names = mergeNames(docs.map(function (d) { return d.names; }));   // got（読めた ものの 一覧）には 入れない：名前 だけ 読めた 画面は「読めなかった」の まま
    var best = null; docs.forEach(function (d) { if (!best || d.places > best.places) best = d; });
    if (best && best.places) { D.p = best.p; }
    docs.forEach(function (d) { d.cancel.forEach(function (c) { if (D.cancel.indexOf(c) < 0) D.cancel.push(c); }); if (d.abandoned) D.abandoned = true; Object.keys(d.pay).forEach(function (t) { D.pay[t] = Object.assign(D.pay[t] || {}, d.pay[t]); }); });
    if (D.p[0].length) D.got.push('1着'); if (D.p[1].length) D.got.push('2着'); if (D.p[2].length) D.got.push('3着');
    if (D.cancel.length) D.got.push('取消・除外'); if (D.abandoned) D.got.push('中止');
    var pt = Object.keys(D.pay); if (pt.length) D.got.push('払戻（' + pt.join('・') + '）');
    return D;
  }
  // ---- 読めなかった 馬番の 所（第4.228版）----
  //   単勝の 表で、馬名と 単勝は 読めたのに 前の 馬番が 読めなかった 行（GitHub の Mac の 本物の Vision で、細い 数字の「11」だけ 読まれなかった）。
  //   その 行の 馬番の 所だけ 切り取って もう一度 読む（アプリの 窓口 readText の crop：pwa_shim.js の fixGaps）。
  //   使う 馬番は、読み直しで 画面から 読めた 数字 だけ（行の 順番から 決めない）。読めなければ その 馬は 入れない（入力で「読めなかった」と 知らせる）
  //   gaps(lines) → [{ crop:[x,y,w,h]（その 行の 馬番の 所）, wide:[…]（上と 下の 行の 馬番も 入れた 所・なければ null）, cx, cw, yc, h, have:[読めた 馬番], prev, next, asc }]（多くて 4つ）
  function gaps(lines) {
    var info = [];
    rows(lines).forEach(function (r) {
      var tk = r.toks, i = 0, lead = [];
      if (!tk.length || hasCombo(tk)) return;
      while (i < tk.length && tk[i].k === 'int') { lead.push(tk[i]); i++; }
      if (!tk.slice(i).some(function (t) { return t.k === 'dec'; })) return;      // 単勝（小数）の ない 行は 表の 行で ない
      if (lead.length > 3 || !nameAfter(tk, i - 1)) return;                         // 馬番（または 行の はじめ）の すぐ あとが 馬の 名前の 行 だけ
      var lt = lead[lead.length - 1];
      info.push({ n: lead.length, no: lt ? +lt.t : null, x: lt ? lt.x : null, xe: lt ? lt.xe : null, yc: r.yc, h: r.h, nameX: tk[i].x });
    });
    var col = numCol(info);
    if (!col) return [];
    var num = info.filter(function (x) { return x.n && x.no >= 1 && x.no <= 18 && Math.abs((x.x + x.xe) / 2 - col.cx) <= col.tol; });
    var cand = info.filter(function (x) { return !x.n || (x.n < col.L && x.xe < col.cx - col.cw / 2); });   // 馬番の 列に 数字が ない 行（horses で 外す 行と 同じ）
    if (num.length < 3 || !cand.length) return [];
    var cx = col.cx, cw = col.cw, have = num.map(function (n) { return n.no; });
    var byY = num.slice().sort(function (a, b) { return a.yc - b.yc; });
    var asc = byY.every(function (n, k) { return !k || n.no > byY[k - 1].no; });                  // 馬番の 順に 並んだ 表か
    var nh = med(num.map(function (n) { return n.h; })), gapsY = [];
    byY.forEach(function (n, k) { if (k && n.yc - byY[k - 1].yc > 0.5 * nh) gapsY.push(n.yc - byY[k - 1].yc); });
    var pitch = Math.max(gapsY.length ? med(gapsY) : 3 * nh, 0.01);                               // 行の 間かく（読めた 馬番の 行から）
    var top = byY[0].yc, bot = byY[byY.length - 1].yc, out = [];
    cand.forEach(function (c) {
      if (out.length >= 4 || c.yc < top - 1.6 * pitch || c.yc > bot + 1.6 * pitch) return;     // 表の 中（読めた 馬番の 行の 間・前後 1行）だけ
      if (c.nameX <= cx + cw / 2) return;                                                       // 名前が 馬番の 所に かかって いる（馬番の 列が ない）
      var prev = null, next = null;
      byY.forEach(function (n) { if (n.yc < c.yc) prev = n; else if (!next && n.yc > c.yc) next = n; });
      var m = Math.max(cw, 0.02), x0 = Math.max(0, cx - cw / 2 - m), x1 = Math.min(c.nameX - 0.002, cx + cw / 2 + m);
      var h = Math.max(c.h, nh, 0.01), y0 = Math.max(0, c.yc - 1.2 * h), y1 = Math.min(1, c.yc + 1.2 * h);
      if (x1 - x0 < 0.01) return;
      var near = function (n) { return n && Math.abs(n.yc - c.yc) <= 1.6 * pitch; };
      var w0 = near(prev) ? Math.max(0, prev.yc - 1.2 * h) : y0, w1 = near(next) ? Math.min(1, next.yc + 1.2 * h) : y1;
      out.push({ crop: [x0, y0, x1 - x0, y1 - y0], wide: w0 < y0 || w1 > y1 ? [x0, w0, x1 - x0, w1 - w0] : null, cx: cx, cw: cw, yc: c.yc, h: h,
        have: have, prev: prev ? prev.no : null, next: next ? next.no : null, asc: asc });
    });
    return out;
  }
  // 読み直しで 読めた 字（画像 全体の 位置）から、その 行の 馬番を 1つ 選ぶ。なければ null
  //   ・馬番の 列（cx）の 所・その 行の 高さ（yc）の 整数 1〜18　・もう 表に ある 馬番は 使わない（読みまちがい）
  //   ・馬番の 順の 表なら、上と 下の 行の 馬番の 間（10 と 12 の 間なら 11 だけ）
  function gapHit(g, lines) {
    var best = null;
    (lines || []).forEach(function (l) {
      var text = norm(l && l.text); if (!text) return;
      var x0 = +l.x || 0, w = +l.w || 0, h = +l.h || 0.01, yc = (+l.y || 0) + h / 2;
      var ts = tokens(text), len = Math.max(1, ts.join(' ').length), off = 0;
      ts.forEach(function (t) {
        var x = x0 + w * off / len, xe = x0 + w * (off + t.length) / len, c = (x + xe) / 2; off += t.length + 1;
        if (kind(t) !== 'int') return;
        var no = +t;
        if (!(no >= 1 && no <= 18) || g.have.indexOf(no) >= 0) return;
        if (Math.abs(c - g.cx) > Math.max(0.6 * g.cw, 0.015) || Math.abs(yc - g.yc) > 0.8 * g.h) return;
        if (g.asc && ((g.prev != null && no <= g.prev) || (g.next != null && no >= g.next))) return;
        var d = Math.abs(c - g.cx) + Math.abs(yc - g.yc);
        if (!best || d < best.d) best = { d: d, it: { text: String(no), x: x, y: yc - h / 2, w: xe - x, h: h } };
      });
    });
    return best ? best.it : null;
  }
  // ---- 判定に いる 項目の 読み直し（第4.251版：pwa_shim.js の fixMiss）----
  //   まさちゃん 11/29 22:58「読み込むごとにユーザーのポイントを消費するからレース判定はミスがない仕組みにして！」：馬場・3連単1位が 読めなかった ときは、
  //   その 所を 切り取って 大きく して もう一度 読む（単勝の 馬番の 読み直し〈gaps〉と 同じ しかけ）。使うのは 読み直しで 画面から 読めた 字 だけ
  //   babaSpots(lines) → [{ crop, yc }]：表の 見出しより 上の「天候」「馬場」「ダート」「芝」の 行（多くて 2つ・天候の 行が 先）
  //   triSpots(lines) → [{ crop, yc, pitch, rank: 1 }]：3連単の 人気順の 表で 1位の 行が ない（読めなかった）とき、その 行が ある はずの 所
  //     （いちばん 上の 順位が 2位か 3位・その 行の 上に 行の 間かくで 1位の 行が 入る すき間が ある とき）
  //   triMend(lines, spot, got) → その 行を 読み直しの 字に 置きかえた lines（1位の 行が 読めた とき だけ。だめなら null）
  function babaSpots(lines) {
    var rs = rows(lines), hdr = rs.length, out = [];
    for (var i = 0; i < rs.length; i++) { if (/馬\s*番|組\s*番|馬\s*名/.test(rs[i].text) || (/人\s*気/.test(rs[i].text) && /オッズ|単\s*勝/.test(rs[i].text))) { hdr = i; break; } }
    var pri = function (t) { return /天\s*[候侯]/.test(t) ? 0 : /馬\s*場/.test(t) ? 1 : /ダ\s*[ーｰ一\-~]?\s*[トド卜]|芝/.test(t) ? 2 : 9; };
    rs.slice(0, hdr).map(function (r) { return { r: r, p: pri(r.text) }; }).filter(function (x) { return x.p < 9; })
      .sort(function (a, b) { return a.p - b.p || a.r.yc - b.r.yc; }).slice(0, 2).forEach(function (x) {
        var h = Math.max(x.r.h, 0.012), y0 = Math.max(0, x.r.yc - 1.1 * h), y1 = Math.min(1, x.r.yc + 1.1 * h);
        out.push({ crop: [0, y0, 1, y1 - y0], yc: x.r.yc });
      });
    return out;
  }
  //   第4.316版（2回目）：表は 3連単の 読み方（triBest：オッズの 列 bandTri も）と 同じ・5位と 10位も（GitHub の Mac：ネットの 表で 5位の 行の 四角が 読めなかった）。
  //     5位・10位の 所＝読めた 順位の 行の 間かく（順位 1つ ぶん）から（上の 2位 以内に 読めた 順位・下にも あれば どちらから 見ても 同じ 所）。その 所に 字が ない とき（表の 下の はし）・
  //     ほかの 順位の 行が ある ときは しない
  function triSpots(lines) {
    var rs = rows(lines), list = triBest(rs);
    if (list.length < 3 || list.filter(function (x) { return x.rank != null; }).length < 3) return [];
    rankFix(list);
    var known = list.filter(function (x) { return x.rank != null; });
    var x0 = 1, x1 = 0;
    list.forEach(function (x) { rs[x.row].items.forEach(function (it) { x0 = Math.min(x0, it.x); x1 = Math.max(x1, it.x + it.w); }); });
    x0 = Math.max(0, x0 - 0.08); x1 = Math.min(1, x1 + 0.04);
    var out = [], spot = function (rk, yc, pitch) { var hb = 0.55 * pitch; if (yc - hb < 0.01 || yc + hb > 0.995) return; out.push({ crop: [x0, yc - hb, x1 - x0, 2 * hb], yc: yc, pitch: pitch, rank: rk }); };
    if (!known.some(function (x) { return x.rank === 1; })) {
      var t = known[0], ds = [];
      for (var i = 1; i < list.length; i++) { var dd = list[i].yc - list[i - 1].yc; if (dd > 0) ds.push(dd); }
      var pitch = ds.length ? med(ds) : 0;
      if (t && t.rank >= 2 && t.rank <= 3 && pitch > 0.005) spot(1, t.yc - (t.rank - 1) * pitch, pitch);
    }
    var K = known.slice().sort(function (a, b) { return a.yc - b.yc; }), pp = [];
    for (var j = 1; j < K.length; j++) if (K[j].rank > K[j - 1].rank) pp.push((K[j].yc - K[j - 1].yc) / (K[j].rank - K[j - 1].rank));
    var P = pp.length >= 2 ? med(pp) : 0;
    if (P > 0.005) [5, 10].forEach(function (rk) {
      if (known.some(function (x) { return x.rank === rk; })) return;
      var up = null, dn = null;
      K.forEach(function (x) { if (x.rank < rk && (!up || x.rank > up.rank)) up = x; if (x.rank > rk && (!dn || x.rank < dn.rank)) dn = x; });
      if (!up || rk - up.rank > 2) return;
      var yc = up.yc + (rk - up.rank) * P;
      if (dn && dn.rank - rk <= 2) { var y2 = dn.yc - (dn.rank - rk) * P; if (Math.abs(y2 - yc) > 0.3 * P) return; yc = (yc + y2) / 2; }
      if (list.some(function (x) { return x.rank != null && Math.abs(x.yc - yc) < 0.5 * P; })) return;
      if (!rs.some(function (r) { return Math.abs(r.yc - yc) < 0.45 * P; })) return;
      spot(rk, yc, P);
    });
    return out;
  }
  // ---- 第4.316版（2回目）：単勝の 表の 読み直し（pwa_shim.js の tanFix）----
  //   GitHub の Mac の 本物の Vision で、パソコン向けの 公式サイトの 画面（字が 小さい）の 馬番の 列が まるごと 読めなかった
  //   （最初の 読み取りは 小さい 字を 読まない：TextReader.swift の minimumTextHeight）・単勝「1.1」の 点が 読めず「11」。
  //   tanSpots(lines) → [{ crop, y0, y1, rows }]：単勝の 列（見出しの 下の 小数の 列）が 3行 以上 ある のに 馬が そろわない
  //     （馬番の 列が ない・馬番の ない 行・単勝の 列に 整数 だけの 行）ときの 表の 所（見出しの 1行 上 〜 いちばん 下の 行の 1.6行 下・はばは 画面 ぜんぶ）
  //   tanMend(lines, spot, got) → その 所の 字を 読み直しの 字に 置きかえた lines（読み直しで 字が ない ときは null）
  // ---- 第4.317版（まさちゃん 12/21「直せる方法はない？」）：単勝は 読めた のに 馬番が 読めない 行の 馬番の 所（pwa_shim.js の numFix）----
  //   GitHub の Mac の 本物の Vision が、カードの 黒い 丸の 中の「9」を 何回 読み直しても 読まなかった（8・10 は 読めた）。
  //   → その 行の 馬番の 所（読めた 馬の 馬番の 列・単勝の 行との 高さの ずれ）と、上と 下の 読めた 馬番（前と あとの 数・字の 場所）を 返す。
  //   numSpots(lines) → { spots: [{ x, y, h, tan, prev, next, ay }], known: [{ v, x, xe, yc, h }], sorted } ｜ null
  //   sorted＝読めた 馬番が 上から 小さい 順（馬番順の 表）。読めない 行が 5つ 以上・読めた 馬番が 2つ 未満の ときは null
  function numSpots(lines) {
    var rs = rows(lines), tri = trifecta(rs), area = tri && tri.count >= 3 ? tri.area : null;
    var C = tanCol(rs, area); if (!C || C.an.length < 3) return null;
    var h1 = horses(rs, area), h2 = bandHorses(rs, area);
    var hs = h2 && h2.at && (!h1 || h2.length >= h1.length) ? h2 : h1; if (!hs || hs.length < 2 || !hs.at) return null;
    var T = C.T, p0 = C.p0 || 0.03, known = [];
    hs.forEach(function (h) {
      var ay = hs.at[h.no]; if (ay == null) return;
      var best = null;
      T.forEach(function (q) { if (q.k !== 'int' || +q.t !== h.no || q.c >= C.col.x0) return; var dy = Math.abs(q.yc - ay); if (dy > 0.8 * p0) return; if (!best || dy < best.dy) best = { q: q, dy: dy }; });
      if (best) known.push({ v: h.no, x: best.q.x, xe: best.q.xe, c: best.q.c, yc: best.q.yc, h: best.q.h, ay: ay });
    });
    if (known.length < 2) return null;
    var ncx = med(known.map(function (k) { return k.c; }));
    known = known.filter(function (k) { return Math.abs(k.c - ncx) < 0.04; });      // 馬番の 列から はなれた 字（ほかの 列の 同じ 数）は 使わない
    if (known.length < 2) return null;
    var mo = med(known.map(function (k) { return k.yc - k.ay; })), hh = med(known.map(function (k) { return k.h; }));
    var ays = Object.keys(hs.at).map(function (k) { return hs.at[k]; }), spots = [];
    C.an.forEach(function (a) {
      if (a.x || a.tan == null) return;                                                              // 取消・印の 行
      if (ays.some(function (y) { return Math.abs(y - a.yc) < 0.3 * p0; })) return;                // 馬番の 読めた 行
      var up = null, dn = null;
      known.forEach(function (k) { if (k.ay < a.yc && (!up || k.ay > up.ay)) up = k; if (k.ay > a.yc && (!dn || k.ay < dn.ay)) dn = k; });
      spots.push({ x: ncx, y: a.yc + mo, h: hh, tan: a.tan, prev: up ? up.v : null, next: dn ? dn.v : null, ay: a.yc });
    });
    if (!spots.length || spots.length > 4) return null;
    var K = known.slice().sort(function (a, b) { return a.ay - b.ay; });
    return { spots: spots, known: known.map(function (k) { return { v: k.v, x: k.x, xe: k.xe, yc: k.yc, h: k.h }; }), sorted: K.every(function (k, i) { return !i || k.v > K[i - 1].v; }) };
  }
  //   numRead(lines, slots) → [数 または null]：きれいに した 画像（馬番を 左から ならべた もの）を 読んだ 字から、slots（[{ x0, x1 }]：0〜1）ごとの 数
  //   （g・q→9、l・I・|→1、O・o→0。字の 場所は 行の 字の 数から 見積もる）
  function numRead(lines, slots) {
    var toks = [];
    (lines || []).forEach(function (l) {
      var t = norm(String(l.text || '')).replace(/[gq]/g, '9').replace(/[lI|]/g, '1').replace(/[Oo]/g, '0'), w = +l.w || 0, x = +l.x || 0, len = Math.max(1, t.length), re = /\d+/g, m;
      while ((m = re.exec(t))) toks.push({ v: +m[0], c: x + w * (m.index + m[0].length / 2) / len });
    });
    return slots.map(function (s) { var hit = toks.filter(function (q) { return q.c >= s.x0 && q.c <= s.x1; }); return hit.length === 1 ? hit[0].v : null; });
  }
  function tanSpots(lines) {
    var rs = rows(lines), tri = trifecta(rs), area = tri && tri.count >= 3 ? tri.area : null;
    var C = tanCol(rs, area); if (!C) return [];
    var live = C.an.filter(function (a) { return !a.x; }).length, want = live + C.lost;
    if (want < 3) return [];
    var h2 = bandHorses(rs, area), h1 = horses(rs, area), got = Math.max(h2 ? h2.length : 0, h1 ? h1.length : 0);
    if (got >= want && !(h2 && h2.gap)) return [];
    var p = C.p0, top = C.y0 >= 0 ? C.y0 : C.an[0].yc - p;
    var y0 = Math.max(0, top - p), y1 = Math.min(1, C.an[C.an.length - 1].yc + 1.6 * p);
    if (y1 - y0 < 0.01) return [];
    return [{ crop: [0, y0, 1, y1 - y0], y0: y0, y1: y1, rows: want }];
  }
  //   第4.316版（3回目）：読み直す 前の 字で 読めた 単勝の 列の 値と、読み直した あとの 馬の 単勝が 同じ 行で ちがう → false（その 読み直しは 使わない）
  //   （GitHub の Mac：読み直しで 単勝の 字の 高さが ずれ、1行の 並び〈horses〉が 複勝の 下の 値を 単勝に した：4番 6.4 → 1.2）
  function tanAgree(oldL, newL) {
    var r0 = rows(oldL), t0 = trifecta(r0), C0 = tanCol(r0, t0 && t0.count >= 3 ? t0.area : null);
    if (!C0) return true;
    //   くらべる のは ほぼ 同じ 高さ（行の 間かくの 1/4 まで）の いちばん 近い 馬 だけ（字の 高さが 大きく ずれた 行は くらべない）
    var hs = parseOne(newL).horses || [], at = hs.at || {}, bad = 0;
    C0.an.forEach(function (a) {
      if (a.x) return;
      var best = null;
      hs.forEach(function (h) { var y = at[h.no]; if (y == null) return; var dd = Math.abs(y - a.yc); if (dd < 0.25 * C0.p0 && (!best || dd < best.d)) best = { d: dd, h: h }; });
      if (best && best.h.tan !== a.tan) bad++;
    });
    return bad === 0;
  }
  function tanMend(lines, spot, got) {
    var ycOf = function (l) { return (+l.y || 0) + (+l.h || 0.01) / 2; }, inS = function (l) { var c = ycOf(l); return c >= spot.y0 && c <= spot.y1; };
    var add = (got || []).filter(function (l) { return l && norm(l.text) && inS(l); });
    if (!add.length) return null;
    return (lines || []).filter(function (l) { return !inS(l); }).concat(add.map(function (l) { return { text: l.text, x: +l.x || 0, y: +l.y || 0, w: +l.w || 0, h: +l.h || 0.01 }; }));
  }
  function triMend(lines, spot, got) {
    var band = 0.4 * spot.pitch, cx0 = spot.crop[0], cx1 = spot.crop[0] + spot.crop[2];
    var ycOf = function (l) { return (+l.y || 0) + (+l.h || 0.01) / 2; };
    var add = (got || []).filter(function (l) { return l && norm(l.text) && Math.abs(ycOf(l) - spot.yc) <= band; });
    if (!add.length) return null;
    var keep = (lines || []).filter(function (l) { return !(Math.abs(ycOf(l) - spot.yc) <= band && (+l.x || 0) < cx1 && (+l.x || 0) + (+l.w || 0) > cx0); });
    var out = keep.concat(add.map(function (l) { return { text: l.text, x: +l.x || 0, y: +l.y || 0, w: +l.w || 0, h: +l.h || 0.01 }; }));
    var rk = spot.rank || 1, rs2 = rows(out), list = triList(rs2);
    if (list.filter(function (x) { return x.rank != null; }).length >= 3) {
      rankFix(list);
      var hit = list.filter(function (x) { return x.rank === rk; })[0];
      if (hit && Math.abs(hit.yc - spot.yc) <= band) return out;
    }
    //   第4.316版（2回目）：3連単の 読み方（オッズの 列 bandTri も）で、その 順位の 行（組と オッズ）が その 所に 読めた
    var tf = trifecta(rs2), s = tf && tf['s' + rk];
    if (s && s.combo && s.odds != null && (tf.ry || []).some(function (p) { return p[1] === rk && Math.abs(p[0] - spot.yc) <= band; })) return out;
    return null;
  }
  // ---- 3連単の 表の 白い 四角（第4.255版・2回目：pwa_shim.js の boxFix）----
  //   白い 四角は 1枠（15頭 までは 1番 だけ）。文字認識が 読まない／「11」と 読む ことが ある → 画像の 四角の 色を 見て 決める（pwa_shim.js）
  //   triCells(lines) → { g, rows:[{ y, h, row, cells:[{ x, v, li, multi } ×3] }] }：列の 位置で 読んだ 表の 1着〜3着の 四角の まん中（画像の 0〜1）と 読めた 数
  //     x＝読めた 数の まん中（なければ 列の まん中）・y＝その 行の 数の 高さの まん中・v＝読めた 数（なければ null）
  //     li＝その 数 だけの 字の 行（lines の 何番目・ほかの 字と いっしょなら -1）・multi＝その 列に 数が 2つ 以上（使わない）
  //     g＝数の 字の 高さ（表の まん中の 値・画像の 高さに 対する 割合）
  //   triFix(lines, fixes) → fixes（[{ li, x, y, h, v }]：v＝入れる 数・null＝消す）を 入れた lines（読めなかった 所は 字を 足す・読みまちがいは 置きかえる）
  function triCells(lines) {
    var rs = rows(lines), sec = secs(rs), G = triGrid(rs, sec, 18);
    if (!G) return null;
    var tf = trifecta(rs), rk = {}; ((tf && tf.rk) || []).forEach(function (p) { rk[p[0]] = p[1]; });      // 第4.256版：行の 順位（rankFix の あと）
    var B = G.b, cx = [0, 1, 2].map(function (j) { return (B[j] + B[j + 1]) / 2; }), hs = [];
    [0, 1, 2].forEach(function (j) {
      var a = []; G.rows.forEach(function (f) { if (f.slots[j].length === 1) a.push(f.slots[j][0].c); });
      if (a.length >= 2) cx[j] = med(a);
    });
    G.rows.forEach(function (f) { f.slots.forEach(function (a) { if (a.length === 1 && a[0].t.one) hs.push(a[0].t.h); }); });
    if (hs.length < 3) return null;
    var out = G.rows.map(function (f) {
      var r = rs[f.ri], ys = [];
      f.slots.forEach(function (a) { if (a.length === 1) ys.push(a[0].t.yc); });
      return { y: ys.length ? med(ys) : r.yc, h: r.h, row: f.ri, rank: rk[f.ri] || null, cells: f.slots.map(function (a, j) {
        var t = a.length === 1 ? a[0].t : null;
        return { x: t ? a[0].c : cx[j], v: t ? +t.t : null, li: t && t.one ? t.li : -1, multi: a.length > 1 };
      }) };
    });
    return { g: med(hs), rows: out, by: G.by };
  }
  // ---- 第4.256版：読み落としの 読み直しで 使う 道具（pwa_shim.js の holeFix・bandFix）----
  // 枠番（JRA・地方 共通の 決め方）：8頭 までは 馬番＝枠。9〜16頭は 前から「16−頭数」の 枠が 1頭・のこりは 2頭ずつ。17頭は 8枠が 3頭・18頭は 7枠と 8枠が 3頭
  function wakuOf(v, n) {
    v = +v; n = +n;
    if (!(v >= 1 && n >= 1 && v <= n && n <= 18 && v === Math.floor(v) && n === Math.floor(n))) return null;
    if (n <= 8) return v;
    if (n <= 16) { var s = 16 - n; return v <= s ? v : s + Math.ceil((v - s) / 2); }
    if (n === 17) return v <= 14 ? Math.ceil(v / 2) : 8;
    return v <= 12 ? Math.ceil(v / 2) : v <= 15 ? 7 : 8;
  }
  // 読み直しで 読めた 字（extra）を もとの 字（base）に 足す。もとの 字と 場所が 重なる 字は 足さない（同じ 字を 2回 数えない・もとの 字を かえない）。足した 字どうしも 重ねない
  //   重なる＝重なりが 小さい ほうの 面積の 3割 以上・または まん中が もう 一方の 中。返す 字の 並びの added＝足した 数
  function lineAdd(base, extra) {
    var out = (base || []).slice();
    var box = function (l) { var x = +l.x || 0, y = +l.y || 0; return [x, y, x + (+l.w || 0), y + (+l.h || 0)]; };
    var inside = function (a, b) { var cx = (a[0] + a[2]) / 2, cy = (a[1] + a[3]) / 2; return cx >= b[0] && cx <= b[2] && cy >= b[1] && cy <= b[3]; };
    var hit = function (a, b) {
      var ix = Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])), iy = Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
      var m = Math.min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1]));
      return (m > 0 && ix * iy >= 0.3 * m) || inside(a, b) || inside(b, a);
    };
    var bs = out.filter(Boolean).map(box), added = 0;
    (extra || []).forEach(function (l) {
      if (!l || l.text == null || !norm(l.text)) return;
      var b = box(l); if (bs.some(function (q) { return hit(b, q); })) return;
      out.push({ text: String(l.text), x: +l.x || 0, y: +l.y || 0, w: +l.w || 0, h: +l.h || 0.01 }); bs.push(b); added++;
    });
    out.added = added;
    return out;
  }
  // 3連単の 1つの 行の 1着〜3着に 入る 数（読み直しで 読めた 字 lines から）
  //   spec＝{ y：行の まん中の 高さ, h：行の 高さ, b：[1着の 左, 1・2着の さかい, 2・3着の さかい, 3着の 右] }（画像の 0〜1）
  //   → [数｜null ×3]：その 列に 数が ちょうど 1つ（1〜18）の とき だけ。「10-2」の ように つながって 読めた 字は 字の 位置で 分ける
  function triPick(lines, spec) {
    var out = [null, null, null], cnt = [0, 0, 0], tol = Math.max(0.6 * (+spec.h || 0.01), 0.004);
    rows(lines).forEach(function (r) {
      r.toks.forEach(function (t) {
        if (Math.abs(t.yc - spec.y) > tol) return;
        var ps = [];
        if (t.k === 'int') ps.push({ v: +t.t, c: (t.x + t.xe) / 2 });
        else if (digitLike(t.t) != null) ps.push({ v: digitLike(t.t), c: (t.x + t.xe) / 2 });      // 第4.317版：「g」→ 9 など
        else if (/^\d{1,2}(?:-\d{1,2}){1,2}$/.test(t.t)) { var off = 0, L = t.t.length; t.t.split('-').forEach(function (q) { ps.push({ v: +q, c: t.x + (t.xe - t.x) * (off + q.length / 2) / L }); off += q.length + 1; }); }
        ps.forEach(function (p) { for (var j = 0; j < 3; j++) if (p.c >= spec.b[j] && p.c < spec.b[j + 1]) { cnt[j]++; out[j] = p.v >= 1 && p.v <= 18 ? p.v : null; } });
      });
    });
    return out.map(function (v, j) { return cnt[j] === 1 ? v : null; });
  }
  function triFix(lines, fixes) {
    var out = (lines || []).slice(), add = [];
    (fixes || []).forEach(function (f) {
      if (f.li >= 0 && out[f.li]) { var l = out[f.li]; out[f.li] = f.v == null ? null : { text: String(f.v), x: +l.x || 0, y: +l.y || 0, w: +l.w || 0, h: +l.h || 0.01 }; }
      else if (f.li < 0 && f.v != null) add.push({ text: String(f.v), x: f.x - 0.01, y: f.y - f.h / 2, w: 0.02, h: f.h });
    });
    return out.filter(Boolean).concat(add);
  }
  var API = { parse: parse, parseOne: parseOne, parseResult: parseResult, rows: rows, tokens: tokens, norm: norm, kataName: kataName, nameTable: nameTable, gaps: gaps, gapHit: gapHit, className: className, tanSpots: tanSpots, tanMend: tanMend, numSpots: numSpots, numRead: numRead, tanAgree: tanAgree, _nameCells: nameCells, panes: panes, quality: quality, textH: textH, invSum: invSum,
    babaOf: babaOf, babaSpots: babaSpots, triSpots: triSpots, triMend: triMend, triCells: triCells, triFix: triFix, wakuOf: wakuOf, lineAdd: lineAdd, triPick: triPick, rFix: rFix, rSpots: rSpots, venueOf: venueOf, _bandTri: bandTri, _bandHorses: bandHorses, _horses: horses, _triList: triList, _posRanks: posRanks };      // 第4.316版：_ は テスト 用
  root.TengelOCR = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
