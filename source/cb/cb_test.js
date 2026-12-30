// TENGERカードバトル：テスト版の 道具（第4.182版・まさちゃん 2026/11/16 20:00・20:09「デザインカスタム」）
//   ・テスト版（TENGEL_TEST=1 で 作った アプリ）の cb_bundle.js に だけ 入る（build_pwa.py）。App Store版の 中身には 入らない
//   ・デザインカスタムの 画面の いちばん 下に「テスト版の 道具」の 箱：
//       バトルコイン ＋300・＋1000・0枚に ／ 解放を ぜんぶ もとに もどす（いつもの デザインに）
//       第4.185版：「解放を ぜんぶ もとに もどす」は プレイボードも（いつもの ボードに）
//     ＝ 300枚・500枚 たまるまで コンピュータに 勝たなくても、解放と 使う 流れを ためせる
//   CBTest.html()・CBTest.act(t, api)　api＝cb_app.js の dzApi（add・set・reset・pk）
//   第4.189版：カードパックの「つぎの くじ」を 決める（レア・神様馬／幻の馬の レア・超レア・神様馬／幻の馬の 超レア）＝ 何回も 開けなくても、レア・超レアの 演出を ためせる
//   第4.183版：ミッションの 画面の いちばん 下にも「テスト版の 道具」：コンピュータ／友だちバトルで 1勝・負け（連勝 0）・月が かわった ことに（リセット）
//     ＝ 何回も 対戦しなくても、達成 → バトルコインを もらう 流れと 月の リセットを ためせる。CBTest.msHtml()・CBTest.msAct(t, api)　api＝cb_app.js の msApi（win・lose・next）
const CBTest = (() => {
  'use strict';
  const B = [['add300', 'バトルコイン ＋300'], ['add1000', 'バトルコイン ＋1000'], ['zero', 'バトルコインを0枚に'], ['reset', '解放・集めたカードを全部元に戻す'],
    ['pkr', '次のくじ：レア'], ['pkgr', '次のくじ：神様馬・幻の馬のレア'], ['pksr', '次のくじ：超レア'], ['pkgsr', '次のくじ：神様馬・幻の馬の超レア'],
    // 第4.280版：五宝の覚醒（新弾パック）の レア度・ゴッドパック（次に 開ける 五宝の覚醒 だけに 効く）
    ['pkse', '五宝の覚醒：シークレットレア'], ['pkuse', '五宝の覚醒：ウルトラシークレットレア'], ['pkxus', '五宝の覚醒：超ウルトラシークレットレア'], ['pkgod', '五宝の覚醒：ゴッドパック']];
  function html() {
    return '<div class="cbtst"><b>🧪 テスト版の道具</b><small>App Store版にはないよ（コインを増やす・パックのくじを決めて、レア・超レアの演出を試せる）</small><div class="r">'
      + B.map(([t, l]) => `<button type="button" class="cbb dk sm" data-cb="tst" data-t="${t}">${l}</button>`).join('') + '</div></div>';
  }
  function act(t, api) {
    if (!api) return;
    if (t === 'add300') api.add(300);
    else if (t === 'add1000') api.add(1000);
    else if (t === 'zero') api.set(0);
    else if (t === 'reset') api.reset();
    else if (/^pk(r|gr|sr|gsr|se|use|xus|god)$/.test(t) && api.pk) api.pk(t.slice(2));
  }
  const M = [['mcw', 'コンピュータで1勝'], ['mcl', 'コンピュータで負け'], ['mfw', '友達バトルで1勝'], ['mfl', '友達バトルで負け'], ['mnx', '月が変わったことに（リセット）'], ['mp3', 'コンピュータの連勝を3に（ポイント）'], ['mp5', 'コンピュータの連勝を5に（ポイント）'], ['mp6', 'コンピュータの連勝を6に（ポイント）']];      // 第4.230版：ポイント
  function msHtml() {
    return '<div class="cbtst"><b>🧪 テスト版の道具</b><small>App Store版にはないよ（対戦しなくても、ミッションの達成とリセットを試せる）</small><div class="r">'
      + M.map(([t, l]) => `<button type="button" class="cbb dk sm" data-cb="tstm" data-t="${t}">${l}</button>`).join('') + '</div></div>';
  }
  function msAct(t, api) {
    if (!api) return;
    if (t === 'mcw') api.win('cpu');
    else if (t === 'mfw') api.win('fr');
    else if (t === 'mcl') api.lose('cpu');
    else if (t === 'mfl') api.lose('fr');
    else if (t === 'mnx') api.next();
    else if (/^mp\d$/.test(t) && api.cps) api.cps(+t.slice(2));      // 第4.230版：次に 1勝で 400P（3）・800P（5）・300P（6）
  }
  // 第4.196版：決戦調査の マップの 右上「🧪」→ テスト版の 道具：次の エリアを 討伐済みに・全部 討伐済みに・討伐を 0 に・月が 変わった ことに・戦を「1ターンで 勝てる 手札」に（切りかえ）
  //   ＝ レベル 12 まで 52勝 しなくても、強い 敵・確定カード・勝利の 演出（3段階）を 試せる。CBTest.qHtml(easy)・CBTest.qAct(t, api)　api＝cb_app.js の qApi（clr・all・zero・next・easy）
  const Q = [['qclr', '次のエリアを討伐済みに'], ['qall', '全部討伐済みに'], ['q0', '討伐を0に戻す'], ['qnx', '月が変わったことに（リセット）'], ['qez', ''], ['qt0', '調査隊切符を0枚に'], ['qtf', '調査隊切符を15枚に']];      // 第4.203版：調査隊切符
  function qHtml(easy) {
    return '<div class="cbtst"><b>🧪 テスト版の道具</b><small>App Store版にはないよ（たくさん勝たなくても、強い敵・確定カード・勝利の演出を試せる）</small><div class="r">'
      + Q.map(([t, l]) => `<button type="button" class="cbb dk sm" data-cb="tstq" data-t="${t}">${t === 'qez' ? (easy ? '戦をいつもの手札に戻す' : '戦を「1ターンで勝てる手札」に') : l}</button>`).join('') + '</div></div>';
  }
  function qAct(t, api) {
    if (!api) return;
    if (t === 'qclr') api.clr();
    else if (t === 'qall') api.all();
    else if (t === 'q0') api.zero();
    else if (t === 'qnx') api.next();
    else if (t === 'qez') api.easy();
    else if (t === 'qt0') api.tk0();
    else if (t === 'qtf') api.tkf();
  }
  // 第4.327版：通信対戦の「もらえる確率」の 窓の 下「テスト版の道具」：すぐ対戦で 勝った ことに して 増幅チケットを もらう（くじを 引く・6種類を 決めて）
  //   ＝ 2台で 対戦しなくても、チケットの 札と 枚数が ふえるのを ためせる（勝ち負けの 数・ミッションは かわらない）。CBTest.netHtml()・CBTest.netAct(t, api)　api＝cb_app.js の netApi（win）
  const N = [['nw', 'くじを引く'], ['nw5', '×2を1枚'], ['nw4', '×2を2枚'], ['nw3', '×2を3枚'], ['nw2', '×5を1枚'], ['nw1', '×5を2枚'], ['nw0', '×5を3枚']];
  function netHtml() {
    return '<div class="cbtst"><b>🧪 テスト版の道具</b><small>App Store版にはないよ（すぐ対戦で勝ったことにして、チケットをもらう所を試せる）</small><div class="r">'
      + N.map(([t, l]) => `<button type="button" class="cbb dk sm" data-cb="tstn" data-t="${t}">${l}</button>`).join('') + '</div></div>';
  }
  function netAct(t, api) { if (api && /^nw\d?$/.test(t)) api.win(t.length > 2 ? +t.slice(2) : -1); }
  return { html, act, msHtml, msAct, qHtml, qAct, netHtml, netAct };
})();
