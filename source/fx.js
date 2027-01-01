// 的中ボタン（App Store版 第3弾：アップデート指示書 10章・16.2〜16.6）
//   結果を保存したあとに 1つだけ出す（強い順）：神様的中（3連単の当たりの3頭に 超大穴＝10〜12番人気と、ほかに 大穴以上＝7〜12番人気）＞ ど的中（3連単の当たりの3頭に 超大穴）＞ デカ的中（3連単の当たり）＞ 的中（ほかの当たり）／当たりなし＝ハズレ（ボードだけ・音なし）
//   隠れど的中＝デカ的中の 2〜7回に1回（ランダム。数は端末の中だけ：記録・バックアップには入れない）→ 見た目はデカの PUSH・押すと ど的中の演出
//   第5弾（16.3 の 特別な 演出・くじは ※仮）：ど的中の 6回に1回は プレミアムど的中（pc）・その 8回に1回は 超プレミアムど的中（zp：第4.86版で なし）／
//     神様的中の 8回に1回は 超神様的中（sgd：1コマずつ 描いた 動画）・その 4回に1回は 超プレミアム神様的中（spg：超プレミアムの ふり → き！で 昇格の 動画 → 超神様の 動画）
//   第4.66版（まさちゃんの 指定・※仮）：プレミアムに ならなかった ど的中の 2回に1回は ど的中・紫電（sd）。PUSH・ボード・音の 段は ど的中と 同じ
//     第4.70版：② は 1コマずつ 3D で 描いた 動画（sd_film：リアルな 馬の 顔 → 蹄が 画面を 切り裂く → 光の 玉）→ ③ ど！！！的中（CSS と SVG）→ ボード
//     第4.71版：押した 瞬間に ど的中と 同じ プチュン（CSS ＋ 音 sdp）→ はじめから おわりまで 動画（暗闇に 光る 目 → 馬の 顔 → 縦書きの 的中が とんできて 止まる
//       → 蹄が 的と 中の あいだを 切り裂く → 光 → 3D の ど！！！的中）→ ボード
//     どれも PUSH は ど的中と 同じ・どの 着せ替えでも 出る・隠れど的中では 出ない・的中エフェクト オフでは くじを ひかない
//   流れ：PUSH（上下に動く）→ タップ → 演出 → いつものボード（券種ごとの 結果・お金は出さない：16.4）→「とじる」
//   見本（kisekae/gen_fx.py・boards.py・premium_cute.py・super_premium.py・kami.py・kami_super.py）の CSS と HTML は kisekae/build_fx.py が window.__FX に束ねる。
//   舞台は 390×844 を画面に合わせて縮める（16.3 ※仮）
//   音：kisekae/gen_sfx.py の音（m4a・アプリの中のファイル）を Web Audio で。「結果を保存」を押したときに準備する（iPhone は押す操作の中でないと鳴らないことがある）
//   第4.109版：「結果を保存」の たびに 音 15こ・動画 4本・絵 ぜんぶを 先に 読むのを やめた（メモリ 20〜40MB）。押した ときは AudioContext と PUSH の 音 3こ だけ・
//     出す 演出が 決まったら（open → preload）その 演出の 音と 絵と 動画だけ 読む。前の ど的中（fz：フリーズ・ネオンの カット）の 押したあと・音・絵は 入れない
//   動画（超神様的中・超プレミアム神様的中・紫電）：アプリの中の mp4 を <video> で。押した 瞬間（タップの 中）に 再生 → 動きだした 時（playing）を 0秒に して 音と ボードの 時計を そろえる。
//     4秒 たっても 動かない・読めない・視差効果を減らす／控えめ → さいごの 1まい → 1.3秒 ボード（※仮）
//   設定：的中エフェクト（オフ＝PUSH・演出・音なしでボードだけ静かに）・演出を控えめにする（iPhone の視差効果を減らすと同じ形。はじめはその設定に合わせる）・効果音（はじめはオン ※仮）
//   ほかの画面から：window.TengelFx（decide・show・close・prime・get・set…）。Web版（ホーム画面のアプリ）では何もしない
//   第4.86版（まさちゃん「あと一枚目の的中ボタン各種の、赤い×が書いてある演出消して！」）：隠れど的中・超プレミアムど的中・神様的中は なし。
//     デカ的中は いつも デカ的中・プレミアムど的中は 超プレミアムに ならない・神様の 条件（超大穴と ほかに 大穴以上）は 8回に1回 超神様的中
//     （その 4回に1回 超プレミアム神様的中）・のこりは ど的中の くじ（プレミアム／極ど的中／ノーマルど的中）。超プレミアム神様的中の はじめの ふりは 超プレミアムの まま
//   第4.117版：神様極的中（gk：kisekae/kami_kiwami.py）。神様の 条件の レースが 結果を 決めた さいごの レース（その レースまで・中止と 締切済みは 入れない）の 中で
//     2回以上（その レースも 入れて：src.html の godCount → spec.godN）なら 神様極的中（超プレミアム神様・超神様より 先）。第4.118版から G かつ M・さいごの 50レース（前は 神様の 条件・30レース）。
//     PUSH は 超神様と 同じ 虹色の 超デカ PUSH（1.6倍）と その 音。押すと ノーマルど的中と 同じ 押した 画面（.ndt・音 ndt）→ 動画（gk_film）→ 12秒で ボード
//     （見出し「神様極的中！！！」・帯は 超大穴と 大穴の 馬番）。静かな ボード（的中エフェクト オフ）の 見出しも 神様極的中。思い出ボードの わくは 神様馬（god）
//   第4.118版（まさちゃんの 指定・2026/11/03）：くじを やめて 決まった 条件に（くじは プレミアムど的中の 6分の1 だけ）。当たった 組（どの 券種でも）ごとに 見る：
//     G（神様）＝超大穴（10〜12番人気）と ほかに 7〜12番人気が いる 組（超大穴 2頭も）・D（ど）＝超大穴が いる 組（G で ない）・
//     B（デカ）＝大穴（7〜9番人気）が いる 組（超大穴の 組は ない）・H（的中）＝当たりは あるが 7〜12番人気の 馬が いない・M＝当たった 券種が 2つ以上。
//     枠（枠複・枠単）の 組は 枠番なので 人気を 見ない（M には 数える）。人気が わからない 馬・13番人気より 下は 穴に 数えない。強い 順（重ならない）：
//     神様極的中（G・M・さいごの 50レースに G・M が 2つ以上）＞ 超プレミアム神様的中（G・M）＞ 超神様的中（G）＞ 極ど的中（D・M）＞ プレミアムど的中（D の 6分の1）＞
//     ノーマルど的中（D）＞ デカ的中（B）＞ 的中（H）＞ ハズレ。帯と ボードの いちばん 上の 行は その 段を 決めた 組の 券種（TYPE_ORDER の 先の もの）
//   第4.162版（まさちゃん 2026/11/12 22:56「プレミアムど的中／超プレミアム神様的中／この二つ消して！」）：プレミアムど的中（pc）と 超プレミアム神様的中（spg）は なし。
//     くじは ひかない（ぜんぶ 決まった 条件）：G（神様）は M でも M で なくても 超神様的中（神様極的中の 条件は そのまま 先）・D で M で ない ものは いつも ノーマルど的中。
//     強い 順：神様極的中 ＞ 超神様的中（G）＞ 極ど的中（D・M）＞ ノーマルど的中（D）＞ デカ的中（B）＞ 的中（H）＞ ハズレ。
//     押したあと・絵（pm_…）・音（pc・zp・spg・spg_up）・昇格の 動画（spg_up）は アプリに 入れない（kisekae/build_fx.py）。決めて 出す とき（force・ためし）の pc は nd・spg は sgd に する（shown）。
//     前に 記録した 思い出（種類 pc・spg）は そのまま 開ける（思い出ボードの わく・見出し・帯：MEM_FRAME・TITLE_OF・BOARD_OF に のこす）
//     超神様的中の 動画：はじめの 球体の 場面を 消して 金の 爆発から（22:32「一枚目の球体のシーン消して！いきなり2枚目の爆破のシーンに入るようにして！」）・字と 鳥居は まさちゃんの 3D（12.83秒）
//   第4.165版（まさちゃん 2026/11/13 11:52「あと、ノーマル的中の演出消して！」→ 聞いて 決めた：消すのは ノーマルど的中（nd）・その 条件の レースは 極ど的中・極ど的中の 入りは 残す）：
//     D（超大穴が いる 当たり）は M でも M で なくても 極ど的中（sd）。ノーマルど的中は もう 出ない（決めて 出す とき＝テスト・CI の force・ためし の nd・pc・fz・gd も 極ど的中に する：shown）。
//     強い 順：神様極的中 ＞ 超神様的中（G）＞ 極ど的中（D）＞ デカ的中（B）＞ 的中（H）＞ ハズレ。
//     極ど的中の 入り（ノーマルど的中の 幕と 動画の はじめの 5.34秒 → ブラックアウト → 極ど的中：第4.77版）は そのまま ＝ ノーマルど的中の 幕（A.reveal.nd）・動画（nd_film）・音（nd・ndt）は アプリに 残す
//       （→ 第4.250版で 入りも 消した ＝ ノーマルど的中の 幕・動画・音は アプリに 入れない）。
//     前に 記録した ノーマルど的中（rsv.fx が nd）の 札と 思い出ボード（わく ①光の輪の芝コース／②プレミアムかわいい馬）は そのまま（MEM_FRAME・TITLE_OF・BOARD_OF に のこす）
//   第4.250版（まさちゃん 2026/11/29 21:00「極ど的中の演出のプチュンの前消せる？」・21:02「超神様的中と神様極的中の最初に激馬熱馬のプチュン入れて！」「どれも違和感なく仕上げて！」）：
//     ・極ど的中：入り（ノーマルど的中の 押した 画面・幕・動画の はじめの 5.34秒 → ブラックアウト）を 消した ＝ 押した 瞬間に 青白い プチュン（CSS ＋ 音 sdp）→ 動画 sd_film → ボード（第4.71版の 形。
//       動画の はじめの 1.8秒は 黒 ＝ プチュン 約1.0秒 ＋ 真っ暗 0.8秒 → 暗闇に 光る 目）。ノーマルど的中の 幕・動画・音（nd・ndt）は もう どこにも 出ない ので アプリに 入れない（kisekae/build_fx.py）
//     ・超神様的中・神様極的中：押した 瞬間に 激馬熱馬と 同じ 赤と 金の プチュン（PK：線の 形・時刻・音〈第4.251版：tc_se_gk_pchun3.m4a〉は tc/tc_fx.js の GK・GKL を build_fx.py が 束に 入れる）。第4.251版：神様極的中は 線の あと 一拍で 顔へ（END・SFADE）
//       → 真っ暗の まま 1.67秒（音が プツンと 切れる 時）→ 動画。超神様は プツンで 金の 爆発から・神様極的中は 動画の はじめの 真っ暗（0.5秒）を プチュンの 真っ暗に 重ねて、プツンと 同時に 顔が 暗闇から。
//       神様極的中の 押した 画面（.ndt：ボタンが へこむ 画面）は この プチュンに 置きかえた。控えめ・視差効果を減らす ときは プチュンなしで 今までどおり（さいごの 1まい → 1.3秒 ボード）
//   第4.253版（まさちゃん 2026/11/30 12:14「極ど的中のプチュン音のあとの間があって、違和感あるから間をなくして！」）：極ど的中の 動画は はじめの 1.1秒（黒）を とばして 流す
//     ＝ プチュンの 音が 消える 所で ドンッ・線が 消える 所で 暗闇に 目（前は その あと 約1秒 真っ暗で ほぼ 音なし）。ボードは 動きだして 8.95秒（前は 10.05秒）。
//     とばせない ときは とばさずに 流す（ボードは 動画に 合わせて おくらせる：さいごの 1まいには しない）
//   第4.272版（まさちゃん 2026/12/07 09:50「的中演出の発動条件など、超超大穴と超超超大穴が追加されたことで見直しが必要なところがないか確認して！
//     超大穴が条件の中に入っている場合、超大穴以上ってことね！」）：条件の 超大穴＝超大穴 以上（10番人気〜：超大穴・超超大穴 13〜15・超超超大穴 16〜18）。
//     G＝超大穴 以上と ほかに 大穴 以上（7番人気〜）・D＝超大穴 以上（前は 10〜12番人気 だけ：13・14番人気の 3連単が「的中」、13番人気と 8番人気が「デカ的中」だった）。
//     神様極的中（src.html の godCount：decide で 数える）も 同じ。帯の 札は ゾーンの 名前（超大穴・超超大穴・超超超大穴）・単勝5連勝の 帯も
(function () {
  'use strict';
  if (!window.__NATIVE || !window.__FX) return;
  const A = window.__FX;
  const $ = (s, r) => (r || document).querySelector(s);
  const TL = () => window.TengelLocal, WL = () => window.TengelWallet, RS = () => window.TengelReserve;
  // 着せ替え（第4弾・kisekae.js）：いまのテーマの 的中PUSH（面・押したあと・はじけるかけら）と ボードの飾り。いつもの・読めていないときは null（いつもの形）
  const KS = () => { try { const k = window.TengelKisekae; return k && k.on && k.fx ? k.fx() : null; } catch (e) { return null; } };
  // 第4.148版（まさちゃん 2026/11/10 20:36「（画像は1枚だけもらって、「光る・へこむ・はじける」はコードで動かす）これがいいかも！」）：
  //   いまの テーマの PUSHボタンの 絵（まさちゃんの 絵・テーマ 1つに 1まい・いつもの も：kisekae.js の pushArt＝{ src, w, h }）。読めて いる とき だけ。
  //   ない・読めない ときは null ＝ 今までの コードの PUSH（テーマの 色の 四角・いつもの は 赤い PUSH）
  const PA = () => { try { const k = window.TengelKisekae; return k && k.on && k.pushArt ? k.pushArt() : null; } catch (e) { return null; } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // 第4.272版（まさちゃん 2026/12/07 09:50「超大穴が条件の中に入っている場合、超大穴以上ってことね！」）：超大穴＝超大穴 以上（10番人気〜：超大穴 10〜12・超超大穴 13〜15・超超超大穴 16〜18）。
  //   前は 10〜12番人気 だけ（13番人気より 下は 数えて いなかった ＝ 13・14番人気の 3連単が「的中」だけ だった）
  const SUPER = 10;                       // 超大穴 以上＝単勝人気 10番人気〜（判定の J〜R）
  const BIG = [7, 9];                     // 大穴＝7〜9番人気（デカ的中・神様の もう 1頭）
  // 帯の 札の 名前（第4.272版）：超大穴 以上を ゾーンの 名前で（10〜12＝超大穴・13〜15＝超超大穴・16〜＝超超超大穴）。強い ほうから 並べる
  const SUPER_ZONES = [['超超超大穴', 16], ['超超大穴', 13], ['超大穴', 10]];
  const superZone = r => (SUPER_ZONES.find(([, lo]) => r >= lo) || SUPER_ZONES[SUPER_ZONES.length - 1])[0];
  const SETTING = 'fx';
  // PUSHが出たときの音・押したときの音（超神様 など：PUSHは ど的中の音・押すと その音）
  const SND = { hit: ['hit_push', 'hit'], big: ['big_push', 'big'], sgd: ['fz_push', 'sgd'], sd: ['fz_push', 'sd'], gk: ['fz_push', 'gk'] };
  // 第4.109版：演出ごとに 使う 音（出す 演出が 決まったら これだけ 読んで ほどく）・PUSH の 音（「結果を保存」を 押した ときに 読む）
  // 第4.250版：極ど的中は ノーマルど的中の 音（nd・ndt）なし・超神様的中と 神様極的中は 激馬熱馬の プチュンの 音（gkp）。神様極的中の 押した 画面の 音（ndt）は なし
  const NEED = { hit: ['hit_push', 'hit'], big: ['big_push', 'big'], sgd: ['fz_push', 'gkp', 'sgd'], sd: ['fz_push', 'sdp', 'sd'], gk: ['fz_push', 'gkp', 'gk'] };
  const PUSH_SFX = ['hit_push', 'big_push', 'fz_push'];
  const FZ_PUSH = { sgd: 1, sd: 1, gk: 1 };     // PUSH が ど的中の 虹色の 超デカ PUSH の もの
  // ボードの 形（ど的中の 形）・見出し（A.board.titles の キー）。pc・spg は 第4.162版で なくした 演出：前に 記録した 思い出ボード（memory）の ために のこす
  const BOARD_OF = { pc: 'fz', sgd: 'fz', spg: 'fz', sd: 'fz', nd: 'fz', gk: 'fz' };
  const TITLE_OF = { pc: 'fz', spg: 'sgd', sd: 'fz', nd: 'fz' };
  // 第4.118版：帯と ボードの いちばん 上に 出す 券種の 順（段を 決めた 組が いくつかの 券種に ある とき 先の もの）。枠の 券種は 人気を 見ない ので 入らない
  const TYPE_ORDER = ['3連単', '3連複', '馬単', '馬連', 'ワイド', '単勝', '複勝'];
  const ribbonOn = k => BOARD_OF[k] === 'fz' || k === 'fz';               // 帯と 馬番の 虹色の 輪：ど的中の 形の ボード（ど的中〜神様極的中）だけ
  let S = { effects: true, calm: null, sound: true, yomi: true };      // yomi＝判定の演出（第4.327版：yomi.js）
  let cur = null;

  // ---------- CSS（見本の CSS を .fxs の中だけに効かせたもの） ----------
  function css() {
    if ($('#fxCss')) return;
    const st = document.createElement('style'); st.id = 'fxCss';
    st.textContent = A.css + '\n.fxs .ov.quiet .bh,.fxs .ov.quiet .zrib,.fxs .ov.quiet .n.zx,.fxs .ov.quiet .brows li.top::after{animation:none!important}\n'
      + '#fxVh{position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none}\n'
      // 第4.272版：帯の 札と 馬番の かたまり（.zg）。帯が ボードの はばに 入らない とき（超大穴・超超大穴・大穴 など 札が 多い）は かたまりの 間で 2行に
      + '.fxs .rb .zrib{flex-wrap:wrap;row-gap:4px}.fxs .rb .zrib .zg{display:inline-flex;align-items:center;gap:6px;flex:none}\n'
      // 第4.60版：テーマの PUSH を デカ・ど的中・特別な 演出でも 使う。.pbox.pz＝--pz 倍（的中 1・デカ 1.2・ど 1.4・それより 上 1.6）・.pzw＝押された PUSH も 同じ 倍・
      // .rbw＝虹色（うしろに まわる 虹の 光（ぼかし）＋ PUSH の 色が 3秒で 虹を 一周）。点めつは なし
      // 第4.89版：ボタンの 四角に 色が ない テーマ（ツリー・かぼちゃ・牧場・ドット）は .rbf を 重ねず、PUSH の SVG の 中に「絵の 形で 切りぬいた 虹」を 入れる（rbwSvg）
      //   （前は どの テーマも 四角い .rbf を 重ねて いたので、ツリーや かぼちゃの まわりに 四角い 虹が 出て いた）
      + '.fxs .pbox.pz{transform:scale(var(--pz,1));transform-origin:50% 50%}'
      + '.fxs .pzw{position:absolute;inset:0;z-index:3;pointer-events:none;transform:scale(var(--pz,1));transform-origin:50% calc(50% - 40px)}'
      // 第4.168版（まさちゃん 2026/11/14 01:26「七枚目のプッシュ押した後に出るこのエフェクト消して！」＝マスター帯の PUSH を 押した あと、左上に 出る 虹色の 太い 弧）：
      //   テーマの かけら（.clips）の 中の「光の輪」（<i class="ring">・<i class="ring b">：17テーマ）に、デカ的中の 虹の 輪の きまり（.ring：左上へ 150px ずらす margin・
      //   輪の 形の mask・虹色）が いっしょに 効いて、PUSH の まわりに 広がる はずの 輪が 左上に ずれた 弧（上下が まっすぐ 切れた 形）に なって いた。
      //   マスター帯は 色を 上書き して いない ので 虹色の 太い 弧・ほかの 16テーマは 細い 弧。→ かけらの 光の輪は 出さない（火花・かけら・いなずま・横に のびる 光は 今までどおり）。
      //   デカ的中の 虹の 輪 3つ（.ring.r1〜r3：かけらの 外）は そのまま
      + '.fxs .clips .ring{display:none!important}'
      // 第4.325版：日蝕の王座の 宝石・パドックの 記章の かけら（<i class="rb">）に、結果ボード（.rb）の きまり（8px の あき・白い ふち・影・角丸）が いっしょに 効いて、四角い わくが 付いて いた
      + '.fxs .clips i.rb{padding:0;border-radius:0;background-color:transparent;box-shadow:none}'
      + '.fxs .pbox.rbw .rba{position:absolute;z-index:0;left:50%;top:var(--ry);width:var(--rw);height:var(--rh);margin:calc(var(--rh) / -2) 0 0 calc(var(--rw) / -2);border-radius:50%;pointer-events:none;'
      + 'background:conic-gradient(#FF3B3B,#FF9F1A,#FFE53B,#3BE26A,#2FD6FF,#4C6BFF,#B34CFF,#FF3BB8,#FF3B3B);filter:blur(16px);opacity:.9;animation:pzSpin 2.2s linear infinite}'
      + '.fxs .pbox.rbw .push .rbf{position:absolute;inset:0;z-index:4;border-radius:inherit;pointer-events:none;mix-blend-mode:color;opacity:.95;'
      + 'background:repeating-linear-gradient(100deg,#FF3B3B 0,#FF9F1A 42px,#FFE53B 84px,#3BE26A 126px,#2FD6FF 168px,#4C6BFF 210px,#B34CFF 252px,#FF3BB8 294px,#FF3B3B 336px) 0 0/341.2px 100%;animation:pzFlow 1.6s linear infinite}'
      + '.fxs .pbox.rbw .push svg .rbwo{mix-blend-mode:color;opacity:.95}'
      + '@keyframes pzFlow{to{background-position:341.2px 0}}@keyframes pzSpin{to{rotate:360deg}}'
      // 第4.148版：PUSHボタンの 絵（.pim：artOn が つける）。大きさは --pw × --ph（絵ごと：kisekae/push_art.py）・テーマの 四角の 色／ふち／影／まわりの 輪は 出さない・字「PUSH」は 絵の 中。
      //   光る＝うしろに ぼかした 同じ 絵（.pglow：ゆっくり 明るく／暗く）＋ 絵の 形で 切りぬいた 光の すじ（.pshn：3.2秒に 1回 横に 流れる）。へこむ・はじける は 今までの .pressed と かけら（テーマの 動き）。
      //   虹色（.rbw）は .rbf を 絵の 形で 切りぬく（mask：--pm）。控えめ・視差効果を減らす：動かさない（光の すじは 出さない）
      + '.fxs .pbox .push.pim{width:var(--pw);height:var(--ph);background:none!important;box-shadow:none!important;border-radius:0!important;overflow:visible}'
      + '.fxs .pbox .push.pim::after{display:none!important}'
      + '.fxs .pbox .push.pim>span{position:absolute;left:0;top:0;width:1px!important;height:1px!important;padding:0!important;margin:0!important;border:0!important;overflow:hidden;white-space:nowrap;opacity:0;pointer-events:none}'
      + '.fxs .push.pim .pimg,.fxs .pressed.pim .pimg{position:relative;z-index:1;display:block;width:100%;height:100%;pointer-events:none;-webkit-user-select:none;user-select:none;-webkit-user-drag:none}'
      + '.fxs .push.pim .pglow{position:absolute;z-index:0;left:0;top:0;width:100%;height:100%;pointer-events:none;filter:blur(12px) brightness(1.35) saturate(1.25);transform:scale(1.07);opacity:.5;animation:fxpimGlow 2.2s ease-in-out infinite}'
      + '.fxs .push.pim .pshn{position:absolute;z-index:2;inset:0;overflow:hidden;pointer-events:none;-webkit-mask:var(--pm) center/100% 100% no-repeat;mask:var(--pm) center/100% 100% no-repeat}'
      + '.fxs .push.pim .pshn::before{content:"";position:absolute;top:-20%;left:-60%;width:46%;height:140%;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.5) 50%,rgba(255,255,255,0));transform:skewX(-20deg);animation:fxpimShine 3.2s ease-in-out infinite}'
      + '@keyframes fxpimGlow{0%,100%{opacity:.34}50%{opacity:.72}}@keyframes fxpimShine{0%,52%{transform:translateX(0) skewX(-20deg)}82%,100%{transform:translateX(420%) skewX(-20deg)}}'
      + '.fxs .pimb .pshadow{width:calc(var(--pw) * .8)!important}'
      + '.fxs .pressed.pim{width:var(--pw)!important;height:var(--ph)!important;margin:calc(var(--ph) / -2) 0 0 calc(var(--pw) / -2)!important;background:none!important;box-shadow:none!important;border-radius:0!important}'
      + '.fxs .pbox.rbw .push.pim .rbf{border-radius:0;-webkit-mask:var(--pm) center/100% 100% no-repeat;mask:var(--pm) center/100% 100% no-repeat}'
      + '.fxs.calm .push.pim .pglow{animation:none!important;opacity:.45}.fxs.calm .push.pim .pshn{display:none}'
      + '@media (prefers-reduced-motion:reduce){.fxs .push.pim .pglow{animation:none!important;opacity:.45}.fxs .push.pim .pshn{display:none}}'
      + '@media (prefers-reduced-motion:reduce){.fxs .pbox.rbw .rba,.fxs .pbox.rbw .push .rbf{animation:none}}'
      + '.fxs .calm .pbox.rbw .push .rbf{animation-duration:3.2s}.fxs .calm .pbox.rbw .rba{animation-duration:4.4s}'
      // 第4.250版：激馬熱馬の プチュン（超神様的中・神様極的中の はじめ）の 黒い 幕と 線（キャンバス：舞台の いちばん 上・音が 切れる 時に すっと 消える）
      + '.fxs .fxpk{position:absolute;left:0;top:0;width:390px;height:844px;z-index:90;pointer-events:none;opacity:1;transition:opacity var(--pkf,.12s) linear}.fxs .fxpk.off{opacity:0}\n'
      + '#fxOv.pv .ov > .pressed,#fxOv.pv .ov > .clips{display:none!important}\n'      // ためし（preview）は PUSH を 押して いないので、押された PUSH と はじける 絵は 出さない
      // 第4.315版：的中の ボードの「シェア」（閉じるの 右・閉じると 同じ 形）。出る 時は 閉じるに 合わせる（shareBtn の sync）。撮る 間は 閉じる と シェアを かくす（#fxOv.fxshot）
      + '.fxs .fxshare{position:absolute;z-index:8;left:calc(50% + 70px);bottom:64px;height:46px;padding:0 16px;display:flex;align-items:center;gap:6px;border-radius:999px;border:2px solid rgba(255,255,255,.85);background:rgba(0,0,0,.35);color:#FFFFFF;font-family:var(--font),sans-serif;font-weight:800;font-size:15px;line-height:1;cursor:pointer;white-space:nowrap;visibility:hidden;opacity:0;-webkit-tap-highlight-color:transparent}'
      + '.fxs .fxshare svg{width:17px;height:17px;flex:none}.fxs .fxshare.busy{opacity:.55!important}'
      // 撮る 間：閉じる と シェアを かくす・紙吹雪は ボードの うしろへ（ボードの 上の 紙吹雪が 馬番に かかって 読めなく なるので：GitHub の Mac の 画像で 見つけた）・
      //   うしろの アプリの 画面（うすく すける：メニューの 字・上の 帯の ポイント）が 写らない ように、重ねの 下を こい 色で ぬる（グラデーション・光の すじ・紙吹雪は そのまま）
      + '#fxOv.fxshot .fxs .close,#fxOv.fxshot .fxs .fxshare{visibility:hidden!important}#fxOv.fxshot .fxs .conf{z-index:5!important}#fxOv.fxshot .fxs .ov{background:#060412!important}#fxOv.fxshot{background:#060412!important}\n';
    document.head.appendChild(st);
  }
  const reduced = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const calm = () => !!S.calm || reduced();   // iPhone の「視差効果を減らす」が オンなら いつも 控えめ（CSS の @media も 効く）。設定は それに 足す 形
  const rand = () => (typeof window.TengelFx === 'object' && typeof window.TengelFx._rand === 'function' ? window.TengelFx._rand() : Math.random());
  function emit(phase, kind) { try { document.dispatchEvent(new CustomEvent('tengel:fx', { detail: { phase: phase, kind: kind || (cur && cur.kind) || null } })); } catch (e) { /* なし */ } }

  // ---------- 設定 ----------
  async function loadSettings() {
    try { const v = TL() && TL().getSetting ? await TL().getSetting(SETTING) : undefined; if (v && typeof v === 'object') S = Object.assign({}, S, v); } catch (e) { /* はじめの値のまま */ }
    emit('settings');
  }
  function set(patch) {
    S = Object.assign({}, S, patch || {});
    try { if (TL() && TL().putSetting) TL().putSetting(SETTING, S).catch(() => {}); } catch (e) { /* 覚えられなくてもOK */ }
    if (cur) cur.stage.classList.toggle('calm', calm());
    emit('settings');
    return Object.assign({}, S);
  }

  // ---------- どれが出るか（10章・第4.118版：まさちゃんの 指定の 決まった 条件） ----------
  // spec = { r, n（頭数）, rows: [{ t（券種）, state（的中／不的中／返還）, hits: [[馬番…]…], n（点数） }…]（予約した順）, ranks: { 馬番: 人気順位 } }
  // → { kind（sgd／sd／nd／big／hit／miss：神様極的中は show）, tier（g 神様／d ど／b デカ／h 的中／miss）, multi（M：当たった 券種が 2つ以上）,
  //     supers: [{ no, rank }…]（帯の 超大穴）, bigs: [{ no, rank }…]（帯の 大穴）, trig: { t（券種）, c（組） }（段を 決めた 組。的中・ハズレは null） }
  //   当たった 組（どの 券種でも）ごとに 見る。枠の 組は 枠番なので 人気を 見ない。人気が わからない 馬は 穴に 数えない
  //   第4.272版：超大穴＝超大穴 以上（10番人気〜。前は 10〜12番人気 だけで、13番人気より 下は 数えて いなかった）
  const isWaku = t => /^枠/.test(String(t || ''));
  const typeRank = t => { const i = TYPE_ORDER.indexOf(t); return i < 0 ? TYPE_ORDER.length : i; };
  function decide(spec) {
    const rows = (spec && spec.rows) || [], ranks = (spec && spec.ranks) || {};
    const won = rows.filter(x => x.state === '的中');
    if (!won.length) return { kind: 'miss', tier: 'miss', multi: false, supers: [], bigs: [], trig: null };
    const multi = new Set(won.map(x => x.t)).size >= 2;                 // M：当たった 券種が 2つ以上（枠も 数える）
    const rk = no => { const v = ranks[no]; return v == null || v === '' || !isFinite(+v) ? null : +v; };
    const found = { g: [], d: [], b: [] };
    won.forEach(x => {
      if (isWaku(x.t)) return;                                          // 枠の 組は 枠番（人気を 見ない）
      (x.hits || []).forEach(c => {
        const sp = [], bg = [];
        (c || []).forEach(no => { const r = rk(no); if (r == null) return; if (r >= SUPER) sp.push({ no: +no, rank: r }); else if (r >= BIG[0] && r <= BIG[1]) bg.push({ no: +no, rank: r }); });
        const o = { t: x.t, c: c, sp: sp, bg: bg };
        if (sp.length && sp.length + bg.length >= 2) found.g.push(o);   // G：超大穴 以上と、ほかに 大穴 以上（7番人気〜：超大穴 以上 2頭でも）
        else if (sp.length) found.d.push(o);                            // D：超大穴 以上
        else if (bg.length) found.b.push(o);                            // B：大穴（7〜9番人気）
      });
    });
    const tier = found.g.length ? 'g' : found.d.length ? 'd' : found.b.length ? 'b' : 'h';
    const kind = tier === 'g' ? 'sgd' : tier === 'd' ? 'sd' : tier === 'b' ? 'big' : 'hit';   // 第4.162版：G は M でも 超神様的中（超プレミアム神様的中は なし）・第4.165版：D は M で なくても 極ど的中（ノーマルど的中は なし）
    if (tier === 'h') return { kind: kind, tier: tier, multi: multi, supers: [], bigs: [], trig: null };
    const list = found[tier], t = list.slice().sort((p, q) => typeRank(p.t) - typeRank(q.t))[0].t, mine = list.filter(o => o.t === t);
    const supers = [], bigs = [];
    const add = (arr, x) => { if (!arr.some(y => y.no === x.no)) arr.push({ no: x.no, rank: x.rank }); };
    mine.forEach(o => { o.sp.forEach(x => add(supers, x)); o.bg.forEach(x => add(bigs, x)); });
    return { kind: kind, tier: tier, multi: multi, supers: supers, bigs: bigs, trig: { t: t, c: (mine[0].c || []).slice() } };
  }
  // くじは ない（第4.162版：プレミアムど的中を なくした ので、ノーマルど的中の 6分の1 の くじも なくした）。第4.165版：ノーマルど的中も なくした（D は いつも 極ど的中）

  // ---------- ボード（いつもの・お金なし） ----------
  function num(no, n, zx, isWaku) {
    const w = isWaku ? Math.min(Math.max(+no || 1, 1), 8) : (RS() ? RS().waku(+no, +n || 0) : Math.min(+no || 1, 8));
    return `<span class="n w${w}${zx ? ' zx' : ''}">${esc(no)}</span>`;
  }
  function combo(c, t, n, mark) {
    const ordered = !!(RS() && RS().ORDERED[t]) || t === '馬単' || t === '枠単' || t === '3連単', isWaku = t === '枠複' || t === '枠単';
    return `<span class="bc">${c.map(no => num(no, n, mark.indexOf(+no) >= 0, isWaku)).join(`<span class="ar">${ordered ? '→' : '-'}</span>`)}</span>`;
  }
  // 行：予約した券種ごとに 1行（9つまで）。デカ・ど的中・特別な 演出は 段を 決めた 組の 券種の 行を いちばん上（第4.118版。前は いつも 3連単・trig が ない ときは 3連単）。
  // 当たった組番は 3つまで＋「ほか○点」。当たりのない券種は組番なし・うすく。超大穴・大穴の 馬番の 虹色の 輪は ど的中の 形の ボードの いちばん上の 行だけ
  // 第4.251版：単勝5連勝（spec.w5＝5レース：{ mk（①〜⑤）, label（開催場とR）, no（1着の 馬番）, hit, zone（人気・中穴・大穴・超大穴・対象外）, rank, n }）の 行。
  //   当たった レースは 1着の 馬番（穴は 虹色の 輪：ど的中の 形の ボード だけ）と ゾーン・人気。外れは うすく
  function w5RowsHTML(spec, kind) {
    const L = spec.w5 || [], ring = ribbonOn(kind);
    const html = L.map((x, i) => {
      const rs = x.hit ? '<span class="rs hit">的中</span>' : x.no == null ? '<span class="rs ref">—</span>' : '<span class="rs miss">不的中</span>';
      const ana = /穴|対象外/.test(x.zone || '');
      const cs = x.no != null ? `<span class="bc">${num(x.no, x.n, ring && x.hit && ana, false)}</span>${x.zone ? `<span class="more">${esc(x.zone)}${x.rank ? '・' + esc(x.rank) + '番人気' : ''}</span>` : ''}` : '';
      return `<li${x.hit ? '' : ' class="no"'} style="--i:${i}"><span class="bt">${esc((x.mk || '') + ' ' + (x.label || ''))}</span>${rs}${cs}</li>`;
    }).join('');
    return { html: html, n: L.length };
  }
  function w5Ribbon(kind, spec) {
    if (!ribbonOn(kind)) return '';
    const L = (spec.w5 || []).filter(x => x.hit && x.no != null), n = spec.n;
    // 第4.270版：超超大穴・超超超大穴（13〜18番人気）も 超大穴の 札に → 第4.272版：ゾーンの 名前の 札（超超超大穴・超超大穴・超大穴・大穴・中穴：強い ほうから。
    //   19番人気〜は 超超超大穴の 札・人気の 分からない 馬〈対象外〉は 札なし：下の 行に ゾーン）
    const parts = [['超超超大穴', x => x.zone === '超超超大穴' || (x.zone === '対象外' && +x.rank > 18)], ['超超大穴', x => x.zone === '超超大穴'], ['超大穴', x => x.zone === '超大穴'], ['大穴', x => x.zone === '大穴'], ['中穴', x => x.zone === '中穴']].map(([lab, f]) => {
      const xs = L.filter(f); return xs.length ? zgrp(lab, xs.map(x => num(x.no, x.n || n, true)).join('')) : '';
    }).filter(Boolean);
    return parts.length ? `<div class="zrib">${parts.join('')}<span>が単勝5連勝に！</span></div>` : '';
  }
  // 第4.272版：帯の 札と 馬番を 1つの かたまり（.zg）に。帯が ボードの はばに 入らない ときは かたまりの 間で 2行に（css の .zrib）
  const zgrp = (lab, nos) => `<span class="zg"><b class="zt">${lab}</b>${nos}</span>`;
  // 超大穴 以上の 札：ゾーンごと（超超超大穴・超超大穴・超大穴）
  function superTags(supers, n) {
    return SUPER_ZONES.map(([z]) => { const xs = supers.filter(s => superZone(s.rank) === z); return xs.length ? zgrp(z, xs.map(s => num(s.no, n, true)).join('')) : ''; }).filter(Boolean);
  }
  function rowsHTML(spec, kind, supers, bigs, trig) {
    if (spec && Array.isArray(spec.w5)) return w5RowsHTML(spec, kind);
    let rows = ((spec && spec.rows) || []).slice();
    const tt = kind !== 'hit' && kind !== 'miss' ? ((trig && trig.t) || '3連単') : null;
    if (tt) rows.sort((a, b) => (b.t === tt ? 1 : 0) - (a.t === tt ? 1 : 0));
    rows = rows.slice(0, 9);
    const mark = ribbonOn(kind) ? (supers || []).map(s => s.no).concat((bigs || []).map(s => s.no)) : [], n = spec && spec.n;
    const html = rows.map((x, i) => {
      const hit = x.state === '的中', ref = x.state === '返還', hits = x.hits || [];
      const cls = [hit && tt && x.t === tt ? 'top' : '', hit ? '' : 'no'].filter(Boolean).join(' ');
      const rs = hit ? '<span class="rs hit">的中</span>' : ref ? '<span class="rs ref">返還</span>' : '<span class="rs miss">不的中</span>';
      const cs = hit ? hits.slice(0, 3).map(c => combo(c, x.t, n, tt && x.t === tt ? mark : [])).join('') + (hits.length > 3 ? `<span class="more">他${hits.length - 3}点</span>` : '') : '';
      return `<li${cls ? ` class="${cls}"` : ''} style="--i:${i}"><span class="bt">${esc(x.t)}</span>${rs}${cs}</li>`;
    }).join('');
    return { html: html, n: rows.length };
  }
  // 見出し：全角の「！」が3つ続くところは字の間をつめる（.bx3）・最後の字は .bz（全角の「！」なら .bzx：右のあきをつめて まん中に）
  function titleHTML(kind) {
    const t = A.board.titles[TITLE_OF[kind] || kind] || '', head = t.slice(0, -1), last = t.slice(-1);
    const h = t.endsWith('！！！') ? esc(head.slice(0, -2)) + '<span class="bx3">！！</span>' : esc(head);
    return `${h}<span class="bz${last === '！' ? ' bzx' : ''}">${esc(last)}</span>`;
  }
  // 帯：ど的中・極・ノーマル＝超大穴の 馬番と 人気／超神様・神様極的中＝超大穴と 大穴の 馬番（※仮）。前の 思い出の プレミアム（pc）は ど的中・超プレミアム神様（spg）は 超神様と 同じ 形。
  // 第4.118版：「…が（段を 決めた 組の 券種）に！」（前は いつも「が3連単に！」・券種が わからない ときは「が当たりに！」）
  // 第4.272版：超大穴 以上の 馬は ゾーンの 名前の 札（10〜12番人気＝超大穴・13〜15＝超超大穴・16〜＝超超超大穴）。札が 2つ 以上の ときは「○番人気」を 出さない（帯の はば）
  function ribbonHTML(kind, spec, supers, bigs, trig) {
    const n = spec && spec.n;
    if (!ribbonOn(kind) || !supers || !supers.length) return '';
    const where = trig && trig.t ? `が${esc(trig.t)}に！` : 'が当たりに！', tags = superTags(supers, n);
    if (kind === 'sgd' || kind === 'spg' || kind === 'gk') {
      const bg = bigs && bigs.length ? zgrp('大穴', bigs.map(s => num(s.no, n, true)).join('')) : '';
      return `<div class="zrib">${tags.join('')}${bg}<span>${where}</span></div>`;
    }
    return `<div class="zrib">${tags.join('')}<span>${tags.length > 1 ? '' : supers.map(s => esc(s.rank) + '番人気').join('・')}${where}</span></div>`;
  }
  // th（第4.218版）：テーマを 決めて 作る とき（着せ替えの 見本：sample）。ない（undefined）ときは いまの テーマ・null は いつもの
  function boardHTML(kind, spec, supers, bigs, rows, trig, th) {
    const k = BOARD_OF[kind] || kind;
    const w5 = spec && Array.isArray(spec.w5);      // 第4.251版：単勝5連勝
    const sub = w5 ? '単勝5連勝の5レースの結果' : `${esc(spec && spec.r != null ? spec.r : '')}Rの券種ごとの結果`;
    const rib = w5 ? w5Ribbon(kind, spec) : ribbonHTML(kind, spec, supers, bigs, trig);
    const ks = th === undefined ? KS() : th, tid = ks ? ks.tid : 'default', orn = ks ? ks.orn : A.board.orn;   // ボードはそのテーマの形（16.4）。CSS は kisekae.js が入れる
    return `<div class="rb ${k}${w5 ? ' rw5' : ''} t-${tid}"><div class="hd"><div class="bh${kind === 'miss' ? '' : ' logo'}">${titleHTML(kind)}</div><div class="bsub">${sub}</div>${rib}</div><div class="card">${orn}<ul class="brows">${rows}</ul></div></div>`;
  }

  // ---------- 音（Web Audio：先に読んで、押した瞬間を0秒にして動きとそろえる） ----------
  const SX = { raw: {}, buf: {}, ctx: null, src: null, more: [], id: 0, fetched: false, ok: 0 };
  // 第4.109版：音は 使う 分だけ 読む（前は fetchAll で 15こ ぜんぶ 読んで、prime で ぜんぶ ほどいて いた＝ほどいた 音だけで 約40MB）
  function want(keys) {
    if (typeof fetch !== 'function') return;
    (keys || []).forEach(k => { if (A.sfx[k] && !SX.raw[k]) SX.raw[k] = fetch(A.sfx[k], { cache: 'force-cache' }).then(r => (r.ok ? r.arrayBuffer() : null)).catch(() => null); });
  }
  function ready(keys) {   // 読んで、AudioContext が あれば ほどいて おく（押す 前に：鳴らす 時に 遅れない）
    want(keys);
    if (!S.sound || !SX.ctx) return;
    (keys || []).forEach(k => bufOf(SX.ctx, k));
  }
  function decode(c, b) { return new Promise(ok => { try { const q = c.decodeAudioData(b, ok, () => ok(null)); if (q && q.catch) q.catch(() => ok(null)); } catch (e) { ok(null); } }); }
  function actx() {
    if (!SX.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) { try { SX.ctx = new AC(); } catch (e) { SX.ctx = null; } } }
    if (SX.ctx && SX.ctx.state !== 'running' && SX.ctx.resume) { try { const p = SX.ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* なし */ } }
    return SX.ctx;
  }
  function bufOf(c, k) { if (!SX.buf[k] && SX.raw[k]) SX.buf[k] = SX.raw[k].then(b => (b ? decode(c, b.slice(0)) : null)); return SX.buf[k] || Promise.resolve(null); }
  // 「結果を保存」を押したとき（押す操作の中）に呼ぶ：音の準備（消音スイッチなら鳴らさない＝ambient・AudioContext を 起こす）・PUSH の 音 3こ・付けて いる 結果ボードの 絵と 音。
  // 第4.109版：ほかの 音・動画・演出の 絵は 出す 演出が 決まってから（open → preload）。前は ここで 音 15こ・動画 4本（約30MB）・絵 ぜんぶを 毎回 読んで いた
  function prime() {
    try { if (navigator.audioSession && 'type' in navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) { /* 使えないiOS */ }
    want(PUSH_SFX); SX.fetched = true;
    try { Object.keys(A.assets).forEach(k => { const im = new Image(); im.src = A.assets[k]; }); } catch (e) { /* なし */ }
    try { if (window.TengelBoard && window.TengelBoard.prime) window.TengelBoard.prime(); } catch (e) { /* なし */ }   // 第4.329版：付けて いる 結果ボード（ハズレと 的中〈銅〉）の 絵と 音を 先に 読む
    if (!S.sound) return false;
    const c = actx(); if (!c) return false;
    if (!SX.ok) { SX.ok = 1; try { const s0 = c.createBufferSource(); s0.buffer = c.createBuffer(1, 1, 22050); s0.connect(c.destination); s0.start(0); } catch (e) { /* なし */ } }
    PUSH_SFX.forEach(k => bufOf(c, k));
    return true;
  }
  // 音 k を、いまを0秒として from 秒の所から wait 秒後に鳴らす（読むのが0.1秒より遅れたら、遅れたぶん先から鳴らして動きとそろえる）。layer＝前の音を止めずに重ねる（押した 瞬間の 音に 動画の 音を 重ねる）
  //   fade＝[音の 秒, 長さ]：その 所から 長さ 秒で 消して 止める（第4.251版：神様極的中の はじめの プチュンの 音を 動画の 音に つなぐ）
  function sfx(k, from, wait, layer, fade) {
    if (!layer) hush();
    if (!S.sound) return;
    want([k]);
    const c = actx(); if (!c || !SX.raw[k]) return;
    const id = SX.id, t0 = Date.now(); from = from || 0; wait = wait || 0;
    bufOf(c, k).then(buf => {
      if (id !== SX.id || !buf) return;
      const el = (Date.now() - t0) / 1000, late = Math.max(0, el - wait), off = from + (late > .1 ? late : 0);
      if (off >= buf.duration) return;
      const s = c.createBufferSource(), st = c.currentTime + Math.max(0, wait - el); s.buffer = buf;
      let g = null;      // 第4.329版：いつも つまみ（gain）を 通す（結果ボードの 音に ゆずる とき すっと 消す：下の soft）
      if (c.createGain) { try { g = c.createGain(); } catch (e) { g = null; } }
      if (g) { g.gain.setValueAtTime(1, st); if (fade) { const fa = st + Math.max(0, fade[0] - off); g.gain.setValueAtTime(1, fa); g.gain.linearRampToValueAtTime(0, fa + fade[1]); } s.connect(g); g.connect(c.destination); s.__g = g; }
      else s.connect(c.destination);
      s.start(st, off);
      if (g && fade) { try { s.stop(st + Math.max(0, fade[0] - off) + fade[1] + .02); } catch (e) { /* なし */ } }
      if (layer) SX.more.push(s); else SX.src = s;
    });
  }
  function hush() {
    SX.id++;
    if (SX.src) { try { SX.src.stop(); } catch (e) { /* もう止まっている */ } SX.src = null; }
    SX.more.forEach(s => { try { s.stop(); } catch (e) { /* もう止まっている */ } }); SX.more = [];
  }
  // 第4.329版：鳴って いる 演出の 音を sec 秒で すっと 消す（結果ボードが 出て、その ボードの 音が 鳴る 時：rboard.js）。まだ 読んで いる 音は 鳴らさない
  function soft(sec) {
    SX.id++; const c = SX.ctx, l = [SX.src].concat(SX.more).filter(Boolean); SX.src = null; SX.more = [];
    l.forEach(s => { try { const g = s.__g, n = c.currentTime; if (!g) { s.stop(); return; } g.gain.cancelScheduledValues(n); g.gain.setValueAtTime(g.gain.value, n); g.gain.linearRampToValueAtTime(0, n + sec); s.stop(n + sec + .02); } catch (e) { try { s.stop(); } catch (x) { /* もう 止まって いる */ } } });
    return l.length;
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(); vidHidden(); } else vidBack(); });
  window.addEventListener('pagehide', hush);

  // ---------- 第4.233版：音の 出口を 起こす（window.TengelAudioWake）----------
  //   まさちゃん 11/27 22:48「アプリ開いてる状態で、一度下げて他のアプリ開くと音出なくなるからそれも改善して！」
  //   iPhone で アプリを 下げて ほかの アプリを 開いて もどると、音の 出口（AudioContext）が「interrupted」（とぎれた）・「suspended」の まま、
  //   または「running」でも 時計（currentTime）が 止まった まま に なる ことが ある（ほかの アプリが 音を 使った とき：とぎれが おわった 知らせが 来ない ことが ある）。
  //   前は 出口を「suspended」の とき しか 起こさない 所（トレーニングセンター）や、resume() を 呼ぶ だけで 動いたか 見ない 所が あった → 音が 出ない まま。
  //   → 出口を 使う 所（ここの 効果音・トレーニングセンター・カードバトル）は ここに 出口を 知らせる（watch(出口を 返す, いま 使って いるか, 作り直す)）。
  //     もどった とき（画面が かくれて から 見えた・pageshow・アプリからの 知らせ audio：TengelWebView.swift）と、その あと 2分 以内に はじめて 画面に さわった とき に、
  //     使って いる 出口を resume() し直して、0.7秒 あとに 動いて いるか 見る（running で 時計が 進んで いる）。動いて いない ときは 作り直す
  //     （その 所が 新しい 出口を 作って、鳴らして いた BGM を つづける）。作り直しは 1つの 出口で 1分に 3回 まで
  // ---------- 第4.259版：音の 出口の「元栓」（TAP）----------
  //   まさちゃん 2026/12/03 12:43（画面の 録画）「前から言ってるスクロールするとピィーンて音がなるやつ、動画で確認して改善して！」
  //   録画（トレーニングセンター：ホームバーを 上に すべらせて アプリを 切りかえる）の 音を しらべた：すべらせ はじめた しゅんかん（アプリが うしろに 行く 知らせ resign）に、
  //   鳴って いた 牧場の 音が 切れて、375Hz と その 倍音が ならぶ「ビィーン」が 約0.5秒 鳴って いた（2回 / 3回。もう 1回は きれいに 止まって いた）。
  //   375Hz ＝ 48000 ÷ 128 ＝ 音の 出口が 1回に 作る 音の かけら（128 サンプル）。音が 出て いる とちゅうで 出口を 止める（suspend：第4.238版から すぐ 止めて いた）と、
  //   さいごの かけらが くり返し 鳴る ことが ある（「ビヨーン」〈第4.238版〉も 同じ もの）。
  //   → 出口ごとに いちばん 最後に 元栓（音の 大きさ）を 1つ つける。止める ときは 先に 元栓を 0.012秒で しめて 音を 0 に して から、0.15秒 あとに 出口を 止める
  //     （くり返されても 無音）。もどった ときは 元栓を 0.15秒で 開ける。元栓は 出口を 作る ときに つける（AudioContext を 包む：効果音・牧場・カードバトル の 出口 どれも。
  //     その 所の コードは かえない：c.destination が 元栓に なる）
  const TAP = new WeakMap(), SHUT = 0.012, HOLD = 150, OPEN = 0.15;
  (() => {
    const N = window.AudioContext || window.webkitAudioContext;
    if (!N || N.__tgTap) return;
    function T(o) {
      const c = o === undefined ? new N() : new N(o);
      try { const d = c.destination, m = c.createGain(); m.gain.value = 1; m.connect(d); Object.defineProperty(c, 'destination', { value: m, configurable: true }); TAP.set(c, m); } catch (e) { /* 元栓なし（そのまま 使える） */ }
      return c;
    }
    T.prototype = N.prototype; T.__tgTap = true;
    try { if (window.AudioContext) window.AudioContext = T; if (window.webkitAudioContext) window.webkitAudioContext = T; } catch (e) { /* なし */ }
  })();
  // 元栓を しめる（0.012秒で 0 へ）・開ける（0.15秒で 1 へ）。元栓が ない 出口は false
  function tapTo(c, v, sec) {
    const m = c ? TAP.get(c) : null; if (!m) return false;
    try { const n = c.currentTime, g = m.gain; g.cancelScheduledValues(n); g.setValueAtTime(g.value, n); g.linearRampToValueAtTime(v, n + sec); } catch (e) { try { m.gain.value = v; } catch (x) { /* なし */ } }
    return true;
  }
  const Wake = (() => {
    const L = []; let hid = !!document.hidden, backT = -1e9, wakeT = 0, hushed = false;
    const get = w => { try { return w.get(); } catch (e) { return null; } };
    const used = w => { try { return !!w.on(); } catch (e) { return false; } };
    function probe(w) {
      const c = get(w); if (!c || c.state === 'closed' || !used(w)) return;
      if (c.state !== 'running' && c.resume) { try { const p = c.resume(); if (p && p.catch) p.catch(() => { }); } catch (e) { /* なし */ } }
      const t0 = c.currentTime;
      setTimeout(() => {
        // 第4.259版：止めて いる 間（hushed：さわって すぐ アプリが うしろへ・画面が かくれた・pagehide）は、止まって いるのは わざと → 作り直さない
        //   （前は さわった 0.7秒 以内に 止めると、ここで「出口が 動かない」と 見て 新しい 出口を 作り、止めた はずの 出口が 動いて いた）
        if (hushed || document.hidden || get(w) !== c || !used(w) || c.state === 'closed') return;
        if (c.state === 'running' && c.currentTime > t0 + 0.2) return;      // 動いて いる
        const n = Date.now(); w.fix = w.fix.filter(t => n - t < 60000);
        if (w.fix.length >= 3) return;
        w.fix.push(n); w.n++;
        try { w.rebuild(); } catch (e) { /* なし */ }
      }, 700);
    }
    // 第4.238版（まさちゃん 11/28 14:46「牧場の名前変えてる時に電源落とすとまた、ビヨーンて変な音なってる！」）：アプリが うしろに 行く ときは、
    //   鳴って いる 出口を すぐ 止める（quiet：suspend）。前は 画面が かくれて から 0.15秒で 小さく して いた ので、その あいだに iPhone が 音を 止めると
    //   音が ゆがんで「ビヨーン」と 鳴る ことが あった。止める のは アプリ（iOS）の 知らせ audio（why: resign＝電源ボタン・ホーム・コントロールセンター・購入の 窓：
    //   TengelWebView.swift の willResignActive）・画面が かくれた とき・pagehide。もどる（active・画面が 見えた）まで は、とぎれが おわった 知らせ（interruption）でも 起こさない
    //   第4.259版：すぐ 止めずに、先に 元栓を しめて（0.012秒）から 0.15秒 あとに 止める（音が 出て いる とちゅうで 止めると、さいごの 音の かけらが くり返し 鳴る：上の TAP）。
    //     止める 前に もどった（wake）ときは 止めない。元栓が ない 出口は 前と 同じ（すぐ 止める）
    function quiet() {
      hushed = true;
      L.forEach(w => {
        const c = get(w); if (!c || c.state !== 'running' || !c.suspend) return;
        const stop = () => {
          w.qt = 0; if (!hushed || get(w) !== c || c.state !== 'running') return;
          const m = TAP.get(c); w.gs = m ? +m.gain.value : null;      // 止めた ときの 元栓（テスト・GitHub の Mac 用）
          try { const p = c.suspend(); if (p && p.catch) p.catch(() => { }); } catch (e) { /* なし */ }
        };
        clearTimeout(w.qt); w.qt = 0;
        if (tapTo(c, 0, SHUT)) w.qt = setTimeout(stop, HOLD); else stop();
      });
    }
    // もどった：止めて いない 出口も、しめた 元栓を 開ける（止める 前に もどった ときは 止めない）
    function unhush() { hushed = false; L.forEach(w => { clearTimeout(w.qt); w.qt = 0; const c = get(w); if (c && c.state !== 'closed') tapTo(c, 1, OPEN); }); }
    function wake() { if (document.hidden) return; unhush(); const n = Date.now(); if (n - wakeT < 400) return; wakeT = n; backT = n; setTimeout(() => L.forEach(probe), 80); }
    document.addEventListener('visibilitychange', () => { if (document.hidden) { hid = true; quiet(); return; } if (hid) { hid = false; wake(); } });
    window.addEventListener('pageshow', e => { if (e.persisted) wake(); });
    window.addEventListener('pagehide', quiet);
    document.addEventListener('tengel:native', e => {
      const d = e.detail; if (!d || d.name !== 'audio') return; const why = d.payload && d.payload.why;
      if (why === 'resign') quiet(); else if (why === 'interruption' && hushed) return; else wake();
    });
    const touch = () => {      // もどって はじめて さわった とき（指の 操作の 中で resume）。第4.238版：止めた（quiet）まま さわられた ＝ アプリは 前に いる → 起こす
      if (hushed && !document.hidden) { unhush(); backT = -1e9; L.forEach(probe); return; }
      if (Date.now() - backT > 120000) return; backT = -1e9; L.forEach(probe);
    };
    document.addEventListener('pointerdown', touch, true); document.addEventListener('touchend', touch, true);
    return {
      watch(g, on, rebuild, name) { const w = { get: g, on, rebuild, name: name || '', n: 0, fix: [] }; L.push(w); return L.length - 1; },
      wake, quiet,
      get hushed() { return hushed; },
      get list() { return L.map(w => { const c = get(w); return { name: w.name, n: w.n, state: c ? c.state : null, on: used(w) }; }); },      // n＝作り直した 回数
      // 第4.259版：元栓（tap＝元栓が ある・g＝いまの 元栓・gs＝さいごに 止めた ときの 元栓：0 なら 無音で 止めた）
      get taps() { return L.map(w => { const c = get(w), m = c ? TAP.get(c) : null; return { name: w.name, tap: !!m, g: m ? +m.gain.value : null, gs: w.gs == null ? null : w.gs }; }); },
      SHUT, HOLD, OPEN,
      _ctx: i => (L[i] ? get(L[i]) : null),      // テスト 用：i ばんめの 出口
      _tap: c => TAP.get(c) || null,             // テスト 用：出口の 元栓
    };
  })();
  window.TengelAudioWake = Wake;
  Wake.watch(() => SX.ctx, () => !!S.sound, () => {      // ここの 効果音：前の 出口を とじて、ほどいた 音を すてる（次に 鳴らす ときに 新しい 出口で ほどき直す）
    const o = SX.ctx; hush(); SX.ctx = null; SX.buf = {}; SX.ok = 0;
    try { if (o && o.close) { const q = o.close(); if (q && q.catch) q.catch(() => { }); } } catch (e) { /* なし */ }
    actx();
  }, 'fx');

  // ---------- 動画（超神様的中・極ど的中・神様極的中：アプリの中の mp4・押す前から読んでおく） ----------
  const VID = {};
  function holder() { let h = $('#fxVh'); if (!h) { h = document.createElement('div'); h.id = 'fxVh'; h.setAttribute('aria-hidden', 'true'); document.body.appendChild(h); } return h; }
  function video(name) {
    if (!A.films || !A.films[name]) return null;
    let v = VID[name];
    if (!v) {
      v = document.createElement('video'); VID[name] = v;
      v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'auto'; v.loop = false;
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.setAttribute('data-film', name);
      v.addEventListener('playing', () => onPlaying(name, v));
      v.addEventListener('error', () => onError(name));
      holder().appendChild(v);
    }
    if (v.dataset.src !== A.films[name]) { v.dataset.src = A.films[name]; v.src = A.films[name]; try { v.load(); } catch (e) { /* なし */ } }   // ファイル名が かわった（テスト）とき も 読み直す
    return v;
  }
  function park(v) { if (!v) return; try { v.pause(); } catch (e) { /* なし */ } try { v.currentTime = 0; } catch (e) { /* なし */ } v.className = ''; if (v.parentNode !== holder()) holder().appendChild(v); }
  function tryPlay(v, bad) { let p = null; try { p = v.play(); } catch (e) { bad(); return; } if (p && p.catch) p.catch(() => bad()); }
  function wake(v) { try { v.currentTime = 0; } catch (e) { /* なし */ } try { const p = v.play(); if (p && p.catch) p.catch(() => {}); v.pause(); } catch (e) { /* なし */ } }   // タップの 中で 一度 動かして 止めて おく（iPhone で あとから 再生できる ように）
  function later(fn, ms) { const t = setTimeout(() => { if (cur && cur.timers) cur.timers = cur.timers.filter(x => x !== t); fn(); }, ms); if (cur) cur.timers.push(t); return t; }
  function clearTimers() { if (!cur) return; cur.timers.forEach(clearTimeout); cur.timers = []; }
  const sgdOv = () => (cur ? $('.ov.sgd', cur.stage) : null), sdOv = () => (cur ? $('.ov.sd', cur.stage) : null), gkOv = () => (cur ? $('.ov.gk', cur.stage) : null);
  // ど的中・紫電（第4.71版）：押した 瞬間に プチュン（CSS と 音 sdp）・動画（sd_film）を 再生 → 動きだした 時（playing）を 0秒に して 音（sd：プチュンの 音に 重ねる）と ボード（go）。
  // 4秒 たっても 動かない・読めない・控えめ → 動画の さいごの 1まい（still：プチュンは 出さない）→ 1.3秒 ボード
  // 第4.250版：極ど的中は いつも この 形（前の 入り：ノーマルど的中の 押した 画面・幕・動画 → ブラックアウト は 消した）
  // 第4.253版（まさちゃん 2026/11/30 12:14「極ど的中のプチュン音のあとの間があって、違和感あるから間をなくして！」）：動画は はじめの A.t.SDK（1.1）秒を とばして 流す
  //   （動画の はじめの 1.8秒は 黒・1.8秒に ドンッと 目 → プチュンの 音が 消える 所で ドンッ・線が 消える 所で 目：kisekae/shiden.py の SKIP）。
  //   動画の 音は 動きだした 時の currentTime から（onPlaying）・ボードの 時刻は CSS（go から：shiden.py の GO_BOARD）
  //   動画の 形（長さ）が まだ 読めて いない（readyState 0：PUSH が 出て すぐ 押した）ときは 読めた 時に とばす（sdSeek）。
  //   とばす 前に 動きだした（playing）ときは とばして から（seeked）動画の 音と ボードの 時計を そろえる（onPlaying）。
  //   とばせない（ファイルの 一部分 読み〈Range〉に 答えない 所 など：動画の とばせる 所〈seekable〉が とばす 所まで ない）ときは とばさずに 流す
  //   （動画の 音は その 時の currentTime から・ボードの 時計〈go〉は とばせなかった 分 おくらせて 動画に 合わせる ＝ 前の 版と 同じ 間。さいごの 1まいには しない）。
  //   とばす 所へ 動いて いる 間に 動きだした ときは とばし おわる（seeked）まで 待つ。1.2秒 たっても おわらない ときは 待たずに 流す（sdWait）
  const sdSkip = () => +A.t.SDK || 0;
  const sdCan = (v, k) => { try { const r = v.seekable; return !(r && r.length > 0 && r.end(r.length - 1) < k - .05); } catch (e) { return true; } };      // とばせる 所が わかって いて とどかない ときだけ だめ（まだ わからない ときは とばして みる）
  function sdSeek(v) { const k = sdSkip(); if (k > 0 && v.currentTime < k - .05 && sdCan(v, k)) { try { v.currentTime = k; } catch (e) { /* なし */ } } }
  function sdWait(v) {
    const me = cur;
    if (!me.sdW) {
      me.sdW = 1; const t0 = Date.now();
      v.addEventListener('seeked', () => { if (cur === me) onPlaying('sd_film', v); }, { once: true });
      const chk = () => { if (cur !== me || me.on) return; if (v.seeking && Date.now() - t0 < 1200) { later(chk, 300); return; } me.sdNo = 1; onPlaying('sd_film', v); };
      later(chk, 300);
    }
    sdSeek(v);
  }
  function sdGo() {
    const v = video('sd_film'); cur.v = v; cur.on = 0;
    if (!v || v.error || calm()) { sdStill(); return; }
    cur.stage.appendChild(v); v.className = 'sgv';
    if (v.readyState >= 1) sdSeek(v);      // 形が 読めて いる（ふつう：PUSH が 出た 時に 読みはじめる）→ すぐ とばす
    else { const me = cur; v.addEventListener('loadedmetadata', () => { if (cur === me && cur.v === v && !cur.on) sdSeek(v); }, { once: true }); }
    tryPlay(v, sdStill);
    later(() => { if (cur && !cur.on) sdStill(); }, A.t.SG.WAIT_MAX * 1000);
  }
  function sdStill() {
    if (!cur || cur.on === 2) return;
    clearTimers(); cur.on = 2;
    if (cur.v) { try { cur.v.pause(); } catch (e) { /* なし */ } cur.v.classList.remove('on'); }
    const ov = sdOv(); if (ov) ov.classList.add('still');
    sfx('sd', A.t.SDS.FROM, A.t.SDS.WAIT);
    emit('still');
  }
  // 神様極的中（第4.117版）：動画（gk_film：はじめの 0.5秒は 真っ暗）を 再生 → 動きだした 時（playing）を 0秒に して
  // 音（gk：プチュンの 音に 重ねる）と ボード（go：12秒）。4秒 たっても 動かない・読めない・控えめ → 動画の さいごの 1まい（still）→ 1.3秒 ボード
  // 第4.250版：押した 瞬間は 激馬熱馬の プチュン（下の PK・前の 押した 画面〈.ndt・音 ndt〉は なし）。動画は プチュンの 真っ暗の うちに 流しはじめる（pkFilm）
  function gkGo() {
    const v = video('gk_film'); cur.v = v; cur.on = 0;
    if (!v || v.error || calm()) { gkStill(); return; }
    cur.stage.appendChild(v); v.className = 'sgv';
    try { v.currentTime = 0; } catch (e) { /* なし */ }
    tryPlay(v, gkStill);
    later(() => { if (cur && !cur.on) gkStill(); }, A.t.SG.WAIT_MAX * 1000);
  }
  function gkStill() {
    if (!cur || cur.on === 2) return;
    clearTimers(); cur.on = 2;
    if (cur.v) { try { cur.v.pause(); } catch (e) { /* なし */ } cur.v.classList.remove('on'); }
    const ov = gkOv(); if (ov) ov.classList.add('still');
    sfx('gk', A.t.GKS.FROM, A.t.GKS.WAIT, true);
    emit('still');
  }
  // 超神様的中：押した 瞬間に 動画を 再生。動きだした 時（playing）を 0秒に して 音と ボード（go）。4秒 たっても 動かない・視差効果を減らす／控えめ → さいごの 1まい（still）
  // 第4.250版：押した 瞬間は 激馬熱馬の プチュン（下の PK）→ 音が プツンと 切れる 時に 動画を 流しはじめる（金の 爆発から：pkFilm）
  function sgdGo() {
    const v = video('sgd_film'); cur.v = v; cur.on = 0;
    if (!v || v.error || calm()) { sgdStill(); return; }     // 動画が ない・読めなかった（error）・控えめ → さいごの 1まい
    cur.stage.appendChild(v); v.className = 'sgv';
    try { v.currentTime = 0; } catch (e) { /* なし */ }
    tryPlay(v, sgdStill);
    later(() => { if (cur && !cur.on) sgdStill(); }, A.t.SG.WAIT_MAX * 1000);
  }
  function sgdStill() {
    if (!cur || cur.on === 2) return;
    clearTimers(); cur.on = 2;
    if (cur.v) { try { cur.v.pause(); } catch (e) { /* なし */ } cur.v.classList.remove('on'); }
    const ov = sgdOv(); if (ov) ov.classList.add('still');
    sfx('sgd', A.t.SG.STILL_FROM, A.t.SG.STILL_WAIT, !!cur.pk);      // 第4.250版：プチュンの あとは プチュンの 音の のこりを 止めない
    emit('still');
  }
  // ---------- 激馬熱馬の プチュン（第4.250版：超神様的中・神様極的中の はじめ） ----------
  //   まさちゃん 2026/11/29 21:02「超神様的中と神様極的中の最初に激馬熱馬のプチュン入れて！」「どれも違和感なく仕上げて！」
  //   トレーニングセンターの 激馬熱馬の PUSH（tc/tc_fx.js の geki：puchun）と 同じ プチュン。形・時刻・音は tc/tc_fx.js の GK・GKL（kisekae/build_fx.py が A.t.PK・A.sfx.gkp に 入れる）：
  //   ・押した 瞬間に 音（第4.251版：tc_se_gk_pchun3.m4a：重低音インパクト。第4.250版は 電撃ブラックアウト）と 黒い 幕（キャンバス .fxpk：舞台の いちばん 上）。はじめの DIM（0.043）秒は 45% の 黒で うしろ（PUSH の 画面）が
  //     うすく 見える → 真っ黒。まん中に 赤と 金の 横一本の 線（太く 明るい → 細く 暗く・LINE（0.243）秒で 消える）と まん中の 星の 形の 光（gkLine：激馬熱馬と 同じ 太さ・色）
  //   ・真っ黒の 下で 押したあとの 幕（ボードの 入れもの）に 入れかえる（DIM 秒）→ 真っ暗の まま DARK（1.67）秒（音が プツンと 切れる 時）→ 黒い 幕を FADE（0.12）秒で 消す
  //   ・動画：超神様的中は DARK 秒に 流しはじめる（プツンで 金の 爆発から）。神様極的中は 動画の はじめの 真っ暗（LEAD.gk＝0.5秒）を プチュンの 真っ暗に 重ねる
  //     ＝ DARK − 0.5 秒に 流しはじめて、プツンと 同時に 顔が 暗闇から。動画が ない・読めない ときは DARK 秒に さいごの 1まい（→ 1.3秒 ボード）
  //   ・プチュンの 間（pk 1）は 動画の 知らせ（playing・error）を 見ない（タップの 中で 起こした 動画の 知らせ）。動画を 流しはじめたら pk 2
  //   ・音：動画の 音は 動画が 動きだした 時から（プチュンの 音を 止めずに 重ねる）。控えめ・視差効果を減らす ときは プチュンなし（いままで どおり すぐ さいごの 1まい）
  //   ・第4.251版（まさちゃん 2026/11/30 00:56「神様極的中の入りプチュンの後少し間があって演出の迫力が薄いから、いい感じに調整して！」）：神様極的中は 黒い 幕を END.gk（0.55）秒で 消す
  //     ＝ 線が 消えて 一拍で 顔が 暗闇から（動画は END − LEAD＝0.05秒に 流しはじめる）。プチュンの 音は SFADE.gk（音の 0.5秒から 0.2秒で）消して 動画の 音に つなぐ。超神様的中は DARK の まま
  const PKT = A.t.PK || null, PK_FILM = { sgd: 'sgd_film', gk: 'gk_film' };
  const pkOn = k => !!(PKT && PK_FILM[k]) && !calm();
  const gkLine = (() => {                 // 線（tc/tc_fx.js の gkAt・gkLine と 同じ 中身：test_v250 が くらべる）
    const GK = { line: PKT ? PKT.LINE : 0 }, GKL = PKT ? PKT.L : [[0, 0, 0, 0, 0], [1, 0, 0, 0, 0]], TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
    function gkAt(u) {                    // u 秒の 線の 形（コマの 間は なめらかに つなぐ）。おわって いれば null
      if (!(u >= 0) || u >= GK.line) return null;
      let i = 0; while (i + 2 < GKL.length && u >= GKL[i + 1][0]) i++;
      const a = GKL[i], b = GKL[i + 1], q = clamp((u - a[0]) / (b[0] - a[0]), 0, 1);
      return [1, 2, 3, 4].map(j => a[j] + (b[j] - a[j]) * q);
    }
    function gkLine(q, cx, cy, hw, u) {
      const L = gkAt(u); if (!L) return 0;
      const k = hw * 2 / 582, I = L[2], ht = Math.max(1.5, L[1] * k * 0.58), a = clamp(L[0] / (L[1] * 1.16), 0.05, 0.9) / 2, r = Math.max(1, L[3] * k);
      q.save(); q.globalCompositeOperation = 'lighter';
      let gr = q.createLinearGradient(0, cy - ht, 0, cy + ht);      // 線：外＝赤 → 金 → 芯は 白っぽい 金
      gr.addColorStop(0, 'rgba(255,24,16,0)'); gr.addColorStop(0.5 - a, `rgba(255,44,24,${0.55 * I})`); gr.addColorStop(0.5 - a * 0.5, `rgba(255,176,48,${0.9 * I})`); gr.addColorStop(0.5, `rgba(255,246,206,${I})`);
      gr.addColorStop(0.5 + a * 0.5, `rgba(255,176,48,${0.9 * I})`); gr.addColorStop(0.5 + a, `rgba(255,44,24,${0.55 * I})`); gr.addColorStop(1, 'rgba(255,24,16,0)');
      q.fillStyle = gr; q.fillRect(cx - hw, cy - ht, hw * 2, ht * 2);
      const F = Math.min(1, I * 1.6);      // まん中の 光：丸い 光 ＋ 横・たて・ななめの すじ（星の 形）
      gr = q.createRadialGradient(cx, cy, 0, cx, cy, r * 2.3);
      gr.addColorStop(0, `rgba(255,252,236,${F})`); gr.addColorStop(0.3, `rgba(255,214,110,${0.85 * F})`); gr.addColorStop(0.62, `rgba(255,70,30,${0.4 * F})`); gr.addColorStop(1, 'rgba(255,30,16,0)');
      q.fillStyle = gr; q.beginPath(); q.arc(cx, cy, r * 2.3, 0, TAU); q.fill();
      for (const [rot, len, wd, al] of [[0, 6.4, 0.36, 0.9], [Math.PI / 2, 2.4, 0.3, 0.8], [-0.62, 3.4, 0.24, 0.6]]) {
        q.save(); q.translate(cx, cy); q.rotate(rot); q.scale(len, wd);
        const sg = q.createRadialGradient(0, 0, 0, 0, 0, r); sg.addColorStop(0, `rgba(255,250,224,${al * F})`); sg.addColorStop(0.5, `rgba(255,190,70,${0.5 * al * F})`); sg.addColorStop(1, 'rgba(255,60,24,0)');
        q.fillStyle = sg; q.beginPath(); q.arc(0, 0, r, 0, TAU); q.fill(); q.restore();
      }
      q.restore(); return I;
    }
    return gkLine;
  })();
  function pkLater(fn, ms) { const me = cur, t = setTimeout(() => { if (cur === me) fn(); }, ms); cur.pkT.push(t); }   // プチュンの 時計（動画の 時計〈clearTimers〉では 消さない）
  function pkDraw(p, u) {                 // u 秒め：黒（はじめの DIM 秒は 45%）＋ 赤と 金の 線（舞台の まん中：390×844 の 195, 422）
    const g = p.g; if (!g) return;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, p.cv.width, p.cv.height); g.setTransform(p.s, 0, 0, p.s, 0, 0);
    g.fillStyle = `rgba(0,0,0,${u < PKT.DIM ? 0.45 : 1})`; g.fillRect(0, 0, 390, 844);
    gkLine(g, 195, 422, 195, u);
  }
  const pkDark = k => (PKT.END && +PKT.END[k]) || PKT.DARK;      // 第4.251版：黒い 幕を 消す 時（神様極的中は 一拍で 顔へ）
  function pkTap(k) {                     // PUSH を 押した 瞬間（タップの 中）
    const me = cur, cv = document.createElement('canvas');
    const fk = parseFloat(cur.stage.style.getPropertyValue('--fxk')) || 1, s = Math.max(1, Math.min(3, (window.devicePixelRatio || 1) * fk));
    cv.className = 'fxpk'; cv.setAttribute('aria-hidden', 'true'); cv.width = Math.round(390 * s); cv.height = Math.round(844 * s); cv.style.setProperty('--pkf', PKT.FADE + 's');
    let g = null; try { g = cv.getContext('2d'); } catch (e) { g = null; }
    const p = { cv: cv, g: g, s: s, t0: performance.now() };
    cur.phase = 'reveal'; cur.pk = 1; cur.pkp = p;
    cur.stage.appendChild(cv); pkDraw(p, 0);
    sfx('gkp', 0, 0, false, PKT.SFADE && PKT.SFADE[k]);                 // 激馬熱馬と 同じ 音（PUSH の 音は 止める）。神様極的中は 一拍の あと 消して 動画の 音へ（第4.251版）
    const v = video(PK_FILM[k]); if (v && !v.error) wake(v);               // iPhone：タップの 中で 一度 動かして おく（あとで 再生できる ように）
    const tick = () => { if (cur !== me || me.pkp !== p) return; const u = (performance.now() - p.t0) / 1000; pkDraw(p, u); if (u < PKT.LINE + .05) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    pkLater(() => paint(false), PKT.DIM * 1000);                          // 真っ黒の 下で 押したあとの 幕に 入れかえる
    const lead = (PKT.LEAD && +PKT.LEAD[k]) || 0, dk = pkDark(k);
    if (lead > 0) pkLater(() => pkFilm(k, true), Math.max(PKT.DIM + .005, dk - lead) * 1000);   // 神様極的中：動画の はじめの 真っ暗を プチュンの 真っ暗に 重ねる（押したあとの 幕に 入れかえた あと）
    pkLater(() => { pkEnd(); pkFilm(k, false); }, dk * 1000);
    emit('pchun');
  }
  function pkFilm(k, early) {             // 動画を 流しはじめる（early＝プチュンの 真っ暗の うち：読めて いる とき だけ）。ない・読めない → さいごの 1まい（sgdStill・gkStill）
    if (!cur || cur.pk !== 1) return;
    const v = video(PK_FILM[k]);
    if (early && (!v || v.error)) return;
    cur.pk = 2;
    if (k === 'gk') gkGo(); else sgdGo();
  }
  function pkEnd() {                      // 音が プツンと 切れる 時：黒い 幕を すっと 消す（動画が もう 動いて いれば そのまま 見える・まだ なら 幕の 黒）
    const p = cur && cur.pkp; if (!p) return;
    cur.pkp = null; p.cv.classList.add('off');
    setTimeout(() => { if (p.cv.parentNode) p.cv.parentNode.removeChild(p.cv); }, (PKT.FADE + .15) * 1000);
    emit('dark');
  }
  function onPlaying(name, v) {
    if (!cur || cur.phase !== 'reveal' || cur.on || cur.pk === 1) return;   // 第4.250版：プチュンの 間（pk 1）は 見ない
    if (cur.kind === 'sgd' && name === 'sgd_film') {
      cur.on = 1; clearTimers();
      sfx('sgd', v.currentTime || 0, 0, !!cur.pk);                  // 第4.250版：プチュンの あとは プチュンの 音を 止めずに 重ねる
      v.classList.add('on'); const ov = sgdOv(); if (ov) ov.classList.add('go');
      emit('film');
    } else if (cur.kind === 'sd' && name === 'sd_film') {
      const k = sdSkip();
      if (k > 0 && v.currentTime < k - .05 && !cur.sdNo && sdCan(v, k)) { sdWait(v); return; }   // 第4.253版：まだ とばす 前 → とばして から（とばせない ときは とばさずに）
      cur.on = 1; clearTimers();
      sfx('sd', v.currentTime || 0, 0, true);                    // 押した 瞬間の プチュンの 音（sdp）を 止めずに 重ねる
      const ov = sdOv(), lag = Math.max(0, k - (v.currentTime || 0));   // とばせなかった 分（ふだんは 0）
      v.classList.add('on'); if (ov) { if (lag > .05) later(() => ov.classList.add('go'), lag * 1000); else ov.classList.add('go'); }
      emit('film');
    } else if (cur.kind === 'gk' && name === 'gk_film') {        // 第4.117版：神様極的中
      cur.on = 1; clearTimers();
      sfx('gk', v.currentTime || 0, 0, true);                    // 第4.250版：激馬熱馬の プチュンの 音（gkp）を 止めずに 重ねる（動画の はじめの 0.5秒は ほぼ 音なし）
      v.classList.add('on'); const ov = gkOv(); if (ov) ov.classList.add('go');
      emit('film');
    }
  }
  function onError(name) {   // 読めなかったら さいごの 1まい ※仮。第4.250版：プチュンの 間（pk 1）は 見ない（プチュンの あとに 動画を 流す 時に v.error を 見る：pkFilm）
    if (!cur || cur.phase !== 'reveal' || cur.on || cur.pk === 1) return;
    if (cur.kind === 'sgd' && name === 'sgd_film') sgdStill();
    else if (cur.kind === 'sd' && name === 'sd_film') sdStill();
    else if (cur.kind === 'gk' && name === 'gk_film') gkStill();
  }
  function vidHidden() { if (!cur || !(cur.kind === 'sgd' || cur.kind === 'sd' || cur.kind === 'gk')) return; if (cur.on === 1 && cur.v) { try { cur.v.pause(); } catch (e) { /* なし */ } } }
  function vidBack() { if (!cur || cur.on !== 1 || !cur.v) return; try { const p = cur.v.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* なし */ } }

  // ---------- 出す ----------
  // 舞台（390×844）を 画面に 合わせる（縦横の 比は 変えない）。
  //   第4.331版（全体の 点検で 見つけた）：形が ほとんど 同じ 画面（今の iPhone は どれも：ちがいは 1% くらい）は すきまが 出ない 大きさに（前は 1倍に 近いと 1倍の まま → 393×852 などで まわりに 細く うしろの 画面が 見えた）。
  //   形が ちがう 画面（iPhone SE・iPad）は 今までどおり 中に 入る 大きさ ＋ 幕・光・わくを 画面の はしまで 広げる（class wide・--sx／--sy＝舞台の 外の はば：build_fx.py の STAGE_CSS。前は 両わきに うしろの 画面が 明るく 見えた）
  function fit() {
    if (!cur) return;
    const w = window.innerWidth / 390, h = window.innerHeight / 844, a = Math.min(w, h), b = Math.max(w, h), near = b / a < 1.03; let k = near ? b : a; if (!isFinite(k) || k <= 0) k = 1;
    const o = (v, n) => Math.max(0, (v / k - n) / 2).toFixed(1) + 'px';
    cur.stage.style.setProperty('--fxk', k.toFixed(4)); cur.stage.style.setProperty('--sx', o(window.innerWidth, 390)); cur.stage.style.setProperty('--sy', o(window.innerHeight, 844)); cur.ov.classList.toggle('wide', !near);
  }
  // 出る 前に 絵を 読んで おく（紫電と 超神様と 神様極的中の さいごの 1まい・動画）
  function preload(kind) {
    ready(NEED[kind]);                                                   // 第4.109版：その 演出の 音だけ 読んで ほどく
    const names = kind === 'sd' ? A.art.sd : kind === 'gk' ? (A.art.gk || []) : kind === 'sgd' ? A.art.sgd : [];
    try { names.forEach(f => { const im = new Image(); im.src = f; }); } catch (e) { /* なし */ }
    if (kind === 'sgd') video('sgd_film');
    if (kind === 'sd') video('sd_film');                                 // 第4.250版：極ど的中は ノーマルど的中の 動画から 入らない（押した 瞬間に プチュン → この 動画）
    if (kind === 'gk') video('gk_film');                                 // 第4.117版：神様極的中
  }
  function open(kind, spec, supers, bigs, quiet, direct, trig) {
    close(true); css();
    const ov = document.createElement('div'); ov.id = 'fxOv'; ov.className = 'k-' + kind + (quiet ? ' quiet' : '') + (direct ? ' pv' : '');   // pv＝ためし（押された PUSH と はじける 絵は 出さない）
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'レースの結果');
    const stage = document.createElement('div'); stage.className = 'fxs' + (calm() ? ' calm' : '');
    ov.appendChild(stage); document.body.appendChild(ov);
    document.documentElement.classList.add('fxon');
    cur = { kind: kind, spec: spec || {}, supers: supers || [], bigs: bigs || [], trig: trig || null, ov: ov, stage: stage, quiet: !!quiet, phase: '', theme: null, pz: 1, timers: [], on: 0, pk: 0, pkp: null, pkT: [], v: null };
    fit(); window.addEventListener('resize', fit);
    try { if (WL() && WL().lockZoom) WL().lockZoom(true); } catch (e) { /* なし */ }
    if (!quiet) preload(kind);
    if (direct && cur) { cur.bcItem = direct.item || ''; cur.bcV = direct.v || ''; }
    if (!cur.bcItem) { try { if (window.TengelBoard && window.TengelBoard.warm) window.TengelBoard.warm(kind, cur.spec.streak); } catch (e) { /* なし */ } }   // 第4.329版：付けて いる 結果ボードの、この 結果の 色の 絵と 音
    if (kind === 'miss' || quiet || direct) reveal(); else push();
  }
  // PUSH の 大きさの 段（第4.60版・まさちゃん「的中ボタンは今まで通り／ど的中ボタンは、的中ボタンより一回り大きく／ど的中ボタン以降は、ど的中ボタンもう一回り大きく、虹色にして！」※仮）
  // 的中 1.0・デカ的中 1.2・ど的中 1.4・超神様と 神様極的中 1.6＋虹色。画面（390px）に おさまる ように 幅と 高さで 頭打ち（マスター帯の 300px の PUSH は 1.24 まで）
  // 第4.117版：神様極的中は 超神様と 同じ 虹色の 1.6倍（まさちゃん「金のpushボタンはいらない！今まで通りでいいよ！」）
  const PZ = { hit: 1, big: 1.2, sd: 1.4, sgd: 1.6, gk: 1.6 };
  const RBW = { sgd: 1, gk: 1 };
  const PLABEL = { big: 'デカ的中ボタン', sd: 'ど的中ボタン', sgd: '超神様的中ボタン', gk: '神様極的中ボタン' };
  // 壁紙の テーマの PUSH（なければ いつもの 赤い PUSH）＋ 影 ＋「タップ！」
  function pboxHTML(th, label) {
    const pc = th ? ' ' + th.pc : '';
    return `<button class="push${pc}" type="button" data-fx="tap" aria-label="${esc(label)}">${th ? th.push.svg : ''}<span>PUSH</span></button><div class="pshadow${pc}"></div><p class="tap${pc}">タップ！</p>`;
  }
  // 第4.148版：PUSH（el＝.push）か 押された PUSH（el＝.pressed・pressed＝true）を まさちゃんの 絵に する。
  //   .pim と 大きさ（--pw・--ph）・絵の 形の mask（--pm）を つけて、中に 絵（.pimg）を 入れる。PUSH には うしろの 光（.pglow）と 光の すじ（.pshn）も。
  //   まわりの 箱（.pbox／.pzw／.ov）にも 大きさを 渡す（影の 幅：.pimb）
  function artOn(el, art, pressed) {
    if (!el || !art) return false;
    const src = esc(art.src), img = `<img class="pimg" src="${src}" alt="" draggable="false">`;
    el.classList.add('pim');
    [el, el.closest('.pbox') || el.parentNode].forEach((x, i) => {
      if (!x || !x.style) return;
      if (i) x.classList.add('pimb');
      x.style.setProperty('--pw', art.w + 'px'); x.style.setProperty('--ph', art.h + 'px');
    });
    el.style.setProperty('--pm', `url("${art.src}")`);
    if (pressed) el.innerHTML = img;
    else {
      [...el.children].forEach(c => { if (c.tagName !== 'SPAN') c.remove(); });      // コードの 面（<i>・<svg>）が あれば 外す（字の <span> は 読み上げ用に のこす）
      el.insertAdjacentHTML('afterbegin', `<img class="pglow" src="${src}" alt="" aria-hidden="true" draggable="false">${img}<i class="pshn" aria-hidden="true"></i>`);
    }
    return true;
  }
  function push() {
    if (!cur) return;
    const k = cur.kind, ks = KS();
    cur.art = PA();                                      // 第4.148版：その テーマの PUSHボタンの 絵（読めて いれば）
    // PUSH は どの 種類でも そのテーマの 形（第4.60版。前は 的中だけ＝16.2.1）。第4.148版：絵で 出す テーマ（ks.push.img：コードの 面は 入って いない）で 絵が 読めない ときは、いつもの 赤い PUSH
    cur.theme = ks && ks.push && ks.pc && (cur.art || !ks.push.img) ? ks : null;
    if (k === 'hit') { cur.stage.innerHTML = cur.theme ? A.push.hit_t.split('{{PC}}').join(' ' + cur.theme.pc).replace('{{SVG}}', cur.theme.push.svg) : A.push.hit; if (cur.art) artOn(cur.stage.querySelector('.push'), cur.art); }
    else {
      cur.stage.innerHTML = A.push[FZ_PUSH[k] ? 'fz_t' : 'big_t'].replace('{{PBOX}}', pboxHTML(cur.theme, PLABEL[k] || 'PUSH'));
      const box = cur.stage.querySelector('.pbox'), btn = box && box.querySelector('.push');
      if (cur.art) artOn(btn, cur.art);                  // 大きさを 測る 前に（--pz は 絵の 大きさで 決める）
      const w = (btn && btn.offsetWidth) || 200, h = (btn && btn.offsetHeight) || 100;
      cur.pz = Math.max(1, Math.min(PZ[k] || 1, 372 / w, 480 / h));
      if (box) {
        box.style.setProperty('--pz', cur.pz.toFixed(3));
        if (RBW[k]) {   // 虹色：うしろに まわる 虹の 光（ぼかし）＋ PUSH の 面に 流れる 虹の 色（色だけ 重ねる＝形と 明るさは そのテーマの まま）
          box.classList.add('rbw'); box.insertAdjacentHTML('afterbegin', `<i class="rba" aria-hidden="true" style="--rw:${Math.round(w * 1.45)}px;--rh:${Math.round(h * 1.7)}px;--ry:${Math.round(h / 2)}px"></i>`);
          if (btn && cur.art) btn.insertAdjacentHTML('beforeend', '<i class="rbf" aria-hidden="true"></i>');   // 第4.148版：絵の PUSH は 絵の 形で 切りぬいた 虹（CSS の mask）
          else if (btn) {
            const cs = getComputedStyle(btn), solid = cs.backgroundImage !== 'none' || !/^(rgba\(\d+, \d+, \d+, 0\)|transparent)$/.test(cs.backgroundColor);
            if (solid) btn.insertAdjacentHTML('beforeend', '<i class="rbf" aria-hidden="true"></i>');   // ボタンの 四角に 色が ある テーマ：四角に 虹（角の 丸みも 同じ）
            else {   // 四角が すき通った テーマ（第4.89版）：PUSH の 面の 絵（<i class="…f">：ツリー・かぼちゃ・芝・ドットの 台）だけ、絵の 形で 切りぬいた 虹。まわりの 飾り（…d）は そのまま
              let faces = [...btn.querySelectorAll('i')].filter(i => /^[a-z]+f$|^turf$/.test(i.className || '')).map(i => i.querySelector('svg')).filter(Boolean);
              if (!faces.length) faces = [...btn.querySelectorAll('svg')];
              faces.forEach(rbwSvg);
            }
          }
        }
      }
    }
    cur.phase = 'push'; cur.ov.classList.remove('rv');
    sfx(SND[k][0]);
    emit('push');
  }
  // PUSH の SVG の 中に、絵の 形（alpha の mask）で 切りぬいた 虹の 帯を 入れる（第4.89版：ツリー・かぼちゃ など 四角で ない PUSH）。
  //   虹は userSpaceOnUse の くり返しの グラデーション。rect を 1周期ぶん 動かす（SMIL）と 色が 流れる。色だけ 重ねる（mix-blend-mode:color：形と 明るさは 絵の まま）
  let rbwN = 0;
  function rbwSvg(svg) {
    const NS = 'http://www.w3.org/2000/svg', n = ++rbwN;
    let vb = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
    if (vb.length !== 4 || vb.some(v => !isFinite(v))) vb = [0, 0, svg.clientWidth || 200, svg.clientHeight || 100];
    const vx = vb[0], vy = vb[1], vw = vb[2], vh = vb[3];
    const g = document.createElementNS(NS, 'g'); g.id = 'rbwG' + n;
    while (svg.firstChild) g.appendChild(svg.firstChild);
    svg.appendChild(g);
    const defs = document.createElementNS(NS, 'defs');
    const cols = ['#FF3B3B', '#FF9F1A', '#FFE53B', '#3BE26A', '#2FD6FF', '#4C6BFF', '#B34CFF', '#FF3BB8', '#FF3B3B'];
    defs.innerHTML = `<linearGradient id="rbwP${n}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${vw}" y2="${(vh * .25).toFixed(1)}" spreadMethod="repeat">`
      + cols.map((c, i) => `<stop offset="${(i / (cols.length - 1)).toFixed(3)}" stop-color="${c}"/>`).join('') + '</linearGradient>'
      + `<mask id="rbwM${n}" style="mask-type:alpha;-webkit-mask-type:alpha" maskUnits="userSpaceOnUse" x="${vx - vw}" y="${vy - vh}" width="${vw * 3}" height="${vh * 3}"><use href="#rbwG${n}"/></mask>`;
    svg.appendChild(defs);
    const og = document.createElementNS(NS, 'g'); og.setAttribute('class', 'rbwo'); og.setAttribute('mask', `url(#rbwM${n})`);
    const r = document.createElementNS(NS, 'rect');
    r.setAttribute('x', String(vx - vw * 2)); r.setAttribute('y', String(vy - vh)); r.setAttribute('width', String(vw * 4)); r.setAttribute('height', String(vh * 3)); r.setAttribute('fill', `url(#rbwP${n})`);
    if (!reduced()) r.innerHTML = `<animateTransform attributeName="transform" type="translate" from="0 0" to="${vw} 0" dur="${calm() ? 3.2 : 1.6}s" repeatCount="indefinite"/>`;
    og.appendChild(r); svg.appendChild(og);
    // 第4.113版：白い 所（class="rbwf"：パドックの ゼッケン）は 色を かさねても 白の まま なので、その 形で 切りぬいた 虹を 絵の 下に しいて、白を すかす
    //   （まさちゃん「白いpushと書いてあるところも含めて虹色にして！」。その 上の 点線・蹄鉄・びょうは そのまま 色の 虹で 虹色）
    const fills = [...g.querySelectorAll('.rbwf')];
    if (fills.length) {
      const cp = document.createElementNS(NS, 'clipPath'); cp.id = 'rbwC' + n;
      fills.forEach((el, i) => { if (!el.id) el.id = `rbwF${n}_${i}`; const u = document.createElementNS(NS, 'use'); u.setAttribute('href', '#' + el.id); cp.appendChild(u); });
      defs.appendChild(cp);
      const fg = document.createElementNS(NS, 'g'); fg.setAttribute('class', 'rbwf2'); fg.setAttribute('clip-path', `url(#rbwC${n})`);
      const w = document.createElementNS(NS, 'rect'); ['x', 'y', 'width', 'height'].forEach(k => w.setAttribute(k, r.getAttribute(k))); w.setAttribute('fill', '#FFFFFF');
      fg.appendChild(w); fg.appendChild(r.cloneNode(true)); svg.insertBefore(fg, g);
      fills.forEach(el => el.setAttribute('fill-opacity', '0'));
    }
  }
  // 第4.286版（まさちゃん 2026/12/14 11:43「最大ボードや画面上に問題なく収まる件数で、何件まで買い目予約できる？」→「ボードを自動で小さくする」）：
  //   結果ボード（.hb）の 下の はしが「閉じる」の 上（すき間 FIT_GAP）を こえる ときは ボードごと 小さく する（上の はしは そのまま・下を 上げる）。
  //   どの 壁紙でも 券種 9つ（行は 券種ごと・いちばん 多い 9行）まで「閉じる」に かからない。前は 9行で ほとんどの 壁紙が 閉じるに かかって いた（月影の星海は 舞台から はみ出した）。
  //   .hb は 出る 動き（riseUp・bslam など：transform）を 持つ ので、ちぢめるのは 別の 決まり（scale・translate）：まん中から ちぢめた ぶん 上へ もどす ＝ 上の はしは 動かない。
  //   字の 読みこみ など あとから 高さが かわっても 見直す（ResizeObserver：ちぢめても 高さは かわらない ので くり返さない）。
  //   結果ボード（cur.pic：rboard.js が 画面 いっぱいの 絵で 出して いる）と 思い出のレース（.mem：中で 動かせる）は ちぢめない
  const FIT_GAP = 8, FIT_MIN = 0.4, CLOSE_Y = 734;
  function offY(e, root) { let y = 0; while (e && e !== root) { y += e.offsetTop || 0; e = e.offsetParent; } return y; }
  function boardFit() {
    if (!cur || !cur.stage || cur.pic) return;
    const hb = cur.stage.querySelector('.hb'), rb = hb && hb.querySelector('.rb');
    if (!hb || !rb) return;
    hb.style.removeProperty('scale'); hb.style.removeProperty('translate'); delete hb.dataset.fit;
    if (cur.stage.querySelector('.mem')) return;
    const cl = cur.stage.querySelector('[data-fx=close]');
    // 第4.325版：ウルトラパックの 壁紙の ボードの 下の 飾り（暁の天宮の 雲・牧場の 草 など：--ovb）が ある ときは、その 下の はしまで（雲が「閉じる」の 上に 重なって いた）
    const bot = offY(rb, hb) + rb.offsetHeight + (parseFloat(getComputedStyle(rb).getPropertyValue('--ovb')) || 0);
    const top = offY(hb, cur.stage), lim = (cl ? offY(cl, cur.stage) : CLOSE_Y) - FIT_GAP - top;
    if (!(rb.offsetHeight > 0) || !(lim > 0) || bot <= lim) return;
    const s = Math.max(FIT_MIN, Math.floor(lim / bot * 1000) / 1000);
    const oy = parseFloat(String(getComputedStyle(hb).transformOrigin || '').split(' ')[1]);
    hb.style.setProperty('scale', String(s));
    hb.style.setProperty('translate', '0 ' + (-(1 - s) * (isFinite(oy) ? oy : hb.offsetHeight / 2)).toFixed(2) + 'px');
    hb.dataset.fit = String(s);
  }
  function fitWatch() {
    if (!cur) return;
    const hb = cur.stage.querySelector('.hb');
    try { if (cur.fitRO) cur.fitRO.disconnect(); } catch (e) { /* なし */ }
    cur.fitRO = null;
    if (!hb || cur.pic || !window.ResizeObserver) return;
    try { const ro = new ResizeObserver(() => boardFit()); ro.observe(hb); const rb = hb.querySelector('.rb'); if (rb) ro.observe(rb); cur.fitRO = ro; } catch (e) { cur.fitRO = null; }
  }
  // 第4.329版：付けて いる 結果ボード（rboard.js：画面 いっぱいの 絵）を、この 舞台の 上に 出す。cur.pic＝出す ボードの id（'' ＝ 壁紙の ボードの まま）。
  //   見本（cur.bcItem：設定 › 結果ボードの「見る」）は 動画と 演出なしで すぐ 出す。絵が 読めなかった ときは 壁紙の ボードに もどす（back）
  function boardCustom() {
    if (!cur) return;
    const me = cur, T = window.TengelBoard; me.pic = '';
    try { if (T && T.decorate) me.pic = T.decorate(me.stage, { kind: me.kind, n: me.spec.streak, quiet: me.quiet && !me.bcItem, calm: calm(), item: me.bcItem || '', v: me.bcItem ? me.bcV : '', pv: !!me.bcItem, share: shareable(me), back: () => { if (cur !== me) return; me.pic = ''; boardFit(); fitWatch(); } }) || ''; } catch (e) { me.pic = ''; }
  }
  // 押した とき（PUSH を タップ・ためしは すぐ）。第4.250版：超神様的中・神様極的中は 激馬熱馬の プチュンから（pkTap：DIM 秒で 下の paint）。ほかは すぐ 幕を 出して 演出を 動かす
  function reveal() {
    if (!cur || cur.phase === 'reveal') return;
    if (!cur.quiet && pkOn(cur.kind)) { pkTap(cur.kind); return; }
    paint(true);
  }
  // 押したあとの 幕（ボードの 入れもの）を 出す。start＝演出（動画・音）も 動かす（プチュンの あとは pkFilm が 動画を 流す）
  function paint(start) {
    if (!cur) return;
    const k = cur.kind, rows = rowsHTML(cur.spec, k, cur.supers, cur.bigs, cur.trig);
    const th = !cur.quiet && (k === 'hit' || k === 'big') ? (cur.theme || null) : null;
    let tpl = th && k === 'hit' ? A.reveal.hit_t.split('{{PC}}').join(' ' + th.pc).replace('{{PRESSED}}', th.push.pressed).replace('{{BURST}}', th.push.burst) : A.reveal[cur.quiet ? 'miss' : k];
    if (!cur.quiet && k === 'big') tpl = tpl.split('{{PC}}').join(th ? ' ' + th.pc : '').replace('{{PRESSED}}', th ? th.push.pressed : '').replace('{{BURST}}', th ? th.push.burst : '').replace('{{PZ}}', String(cur.pz || 1.2));   // 押された PUSH も そのテーマの 形・同じ 大きさ
    let html = tpl.replace('{{BOARD}}', boardHTML(k, cur.spec, cur.supers, cur.bigs, rows.html, cur.trig)).replace('{{N}}', String(Math.max(1, rows.n)));
    if (cur.quiet) html = html.replace('class="ov miss"', 'class="ov miss quiet"');
    // 第4.250版：ノーマルど的中・極ど的中の 入りと 神様極的中の 押した 画面（.ndt：第4.79版〜）は なし（極ど的中は 青白い プチュン・超神様と 神様極的中は 激馬熱馬の プチュン が 押した 瞬間）
    cur.stage.innerHTML = html;
    if (cur.pkp) cur.stage.appendChild(cur.pkp.cv);                                         // 第4.250版：プチュンの 黒い 幕は いちばん 上の まま（真っ黒の 下で 入れかえた）
    if (cur.art && !cur.quiet) artOn(cur.stage.querySelector('.pressed'), cur.art, true);   // 第4.148版：押された PUSH も 同じ 絵（へこむ 動きは 今までの まま）
    cur.phase = 'reveal'; cur.ov.classList.add('rv');
    boardCustom();
    boardFit(); fitWatch();                                                                 // 第4.286版：閉じるに かからない 大きさに
    shareBtn();                                                                             // 第4.315版：的中なら「シェア」
    try { if (document.fonts && document.fonts.ready) { const c0 = cur; document.fonts.ready.then(() => { if (cur === c0) boardFit(); }); } } catch (e) { /* なし */ }
    if (start && !cur.quiet && k !== 'miss') {
      if (k === 'sgd') sgdGo();                                                             // 控えめ（プチュン なし）：すぐ さいごの 1まい
      else if (k === 'sd') { if (!calm()) sfx('sdp'); sdGo(); }                           // 第4.71版：押した 瞬間に プチュンの 音 → 動画（音は 動画が 動きだした 時から 重ねる）
      else if (k === 'gk') gkGo();                                                          // 控えめ（プチュン なし）：すぐ さいごの 1まい
      else sfx(SND[k][1]);
    }
    emit('reveal');
  }
  function close(silent) {
    hush();
    if (!cur) return;
    const c = cur; cur = null;
    c.timers.forEach(clearTimeout); (c.pkT || []).forEach(clearTimeout);   // 第4.250版：プチュンの 時計も
    try { if (c.fitRO) c.fitRO.disconnect(); } catch (e) { /* なし */ }   // 第4.286版：ボードの 大きさの 見張りも やめる
    park(c.v);
    window.removeEventListener('resize', fit);
    if (c.ov.parentNode) c.ov.parentNode.removeChild(c.ov);
    document.documentElement.classList.remove('fxon');
    try { if (WL() && WL().lockZoom) WL().lockZoom(false); } catch (e) { /* なし */ }
    if (!silent) { emit('close', c.kind); reviewMaybe(c); }   // 第4.315版：的中の ボードを 閉じた 後に 評価の お願い（条件つき）
  }
  // ためす（PUSH なしで すぐ 結果の 画面：テスト版の 道具）。o.item＝結果ボードの 見本（設定 › 結果ボードの「見る」：動画と 演出の 音は なしで、その ボードが すぐ 出る：第4.329版）
  function preview(spec, kind, o) {
    if (!spec) return null;
    const d = decide(spec), k = shown(kind || d.kind, false);
    open(k, spec, d.supers, d.bigs, !!(o && o.item), o || {}, d.trig);
    return k;
  }
  // 第4.329版：その 結果の ボードの 字（HTML）だけ（結果ボードの 見本で 色を かえる とき：rboard.js）
  function board(spec, kind) { const d = decide(spec), k = shown(kind || d.kind, true); return boardHTML(k, spec, d.supers, d.bigs, rowsHTML(spec, k, d.supers, d.bigs, d.trig).html, d.trig, null); }
  // 着せ替えの 見本（第4.218版・まさちゃん 2026/11/24 18:55「壁紙を選ぶところでタップすると、pushボタンと結果ボードを表示されるようにして、見本みたいに見えるようにして！」）：
  //   設定 › 着せ替え（kisekae.js）で タップした 壁紙の 的中の PUSH と 結果ボードを 小さく ならべて 出す ための HTML。演出は 出さない（音・舞台・ほかの 画面は さわらない）。
  //   レースは 見本の 画面（kisekae/mock/Fx_Hit*.dc.html）と 同じ 架空の レース：9R・12頭・馬単 6→2 と 馬連 2-6 が 的中・3連単 6→10→2 は 不的中。
  //   th＝その テーマの { tid, pc, push, orn }（kisekae.js の fx() と 同じ 形）・null は いつもの。art＝その テーマの PUSHボタンの 絵（kisekae.js の pushArt と 同じ 形・
  //   読めた とき だけ）。PUSH の 形の きまりは 的中の 画面（push）と 同じ：絵が あれば 絵（光る・光の すじ）・絵だけの テーマ（img）で 絵が ない ときは いつもの 赤い PUSH。
  //   PUSH は 押せない（data-fx なし・tabindex -1）。押された PUSH・はじける かけら・紙吹雪・「閉じる」・付けて いる 結果ボードは 入れない（壁紙の テーマ だけの 見た目）
  const SAMPLE = { r: 9, n: 12, rows: [{ t: '馬単', state: '的中', hits: [[6, 2]], n: 1 }, { t: '馬連', state: '的中', hits: [[2, 6]], n: 1 }, { t: '3連単', state: '不的中', hits: [], n: 1 }], ranks: { 6: 1, 2: 2, 10: 3 } };
  function sample(th, art) {
    css();
    const a = art && art.src ? art : null;
    const t = th && th.push && th.pc && (a || !th.push.img) ? th : null;
    const box = document.createElement('div');
    box.innerHTML = t ? A.push.hit_t.split('{{PC}}').join(' ' + t.pc).replace('{{SVG}}', t.push.svg) : A.push.hit;
    const btn = box.querySelector('.push');
    if (btn) { btn.removeAttribute('data-fx'); btn.setAttribute('tabindex', '-1'); if (a) artOn(btn, a); }
    const rows = rowsHTML(SAMPLE, 'hit', [], [], null);
    const board = `<div class="ov hit" style="--n:${Math.max(1, rows.n)}"><div class="dim"></div><div class="rays"></div><div class="hb">${boardHTML('hit', SAMPLE, [], [], rows.html, null, th && th.tid ? th : null)}</div></div>`;
    return { push: box.innerHTML, board: board, calm: calm(), art: !!a, theme: t ? t.tid : null };
  }
  // 第4.109版：前の ど的中（fz：フリーズ・ネオンの カット）と 神様的中（gd）の 押したあとは アプリに 入って いない（くじで 出ない）。
  // 決めて 出す とき（テスト・CI の force・ためし）は ノーマルど的中（nd）に する。静かな ボード（的中エフェクト オフ）は ど的中の ボードの まま
  // 第4.162版：なくした 演出（プレミアムど的中 pc → ノーマルど的中 nd・超プレミアム神様的中 spg → 超神様的中 sgd）。静かな ボードでも 同じ（見出しは もとから 同じ）
  // 第4.165版：ノーマルど的中（nd）も なくした → 決めて 出す ときの nd・pc は 極ど的中（sd）・fz・gd も（静かな ボードの fz・gd は ど的中の ボードの まま）
  function shown(kind, quiet) { return kind === 'pc' || kind === 'nd' ? 'sd' : kind === 'spg' ? 'sgd' : !quiet && (kind === 'fz' || kind === 'gd') ? 'sd' : kind; }
  // 結果を保存したあとに呼ぶ。出した種類を返す（出さないときは null）。force＝種類を決めて出す（テスト・CI用）
  // godN（第4.117版・第4.118版）＝G かつ M の レースが 結果を 決めた さいごの 50レース（この レースまで・中止と 締切済みは 入れない）の 中に いくつ あるか（この レースも 入れて：src.html の godCount）。
  //   この レースが G かつ M で godN が 2以上 → 神様極的中（超神様より 先）。ほかは decide の 決まった 種類（第4.162版：くじは ない）。
  //   静かな ボード（的中エフェクト オフ）も 同じ 種類（見出しは その 種類の もの）
  function show(spec) {
    if (!spec) return null;
    const d = decide(spec), quiet = !S.effects;
    let kind = d.kind;
    if (spec.force) kind = shown(spec.force, quiet);
    else if (d.tier === 'g' && d.multi && +spec.godN >= 2) kind = 'gk';
    open(kind, spec, d.supers, d.bigs, quiet, null, d.trig);
    return kind;
  }
  // ---------- 第4.315版（まさちゃん 2026/12/19 14:07）：的中を シェア・評価の お願い ----------
  //   的中の ボード（ハズレ・ためし〈.pv〉・思い出 は なし）の「閉じる」の 右に「シェア」。
  //   押すと ボードの ところ（たて 5：よこ 4 くらい・結果ボード〈rboard.js〉は 絵 ぜんぶ）を アプリが 画像に して 下に テンゲルの 帯を つけ、共有シートへ（X・LINE・写真に 保存 など）。
  //   文は「（ボードの 見出し） #テンゲル」＋ App Store の リンク（出て いる とき だけ：アプリが Apple に 聞く lookup）。ボードに お金は ない ＝ 画像にも お金は 写らない
  const NAT = () => (window.TengelNative && typeof window.TengelNative.call === 'function' ? window.TengelNative : null);
  const SHARE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5v11M7.5 8 12 3.5 16.5 8M5.5 12.5v7h13v-7" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function shareable(c) { return !!(c && NAT() && c.kind !== 'miss' && c.phase !== 'mem' && c.ov && !c.ov.classList.contains('pv') && !c.ov.classList.contains('mem')); }
  function shareBtn() {
    if (!shareable(cur)) return;
    const cl = cur.stage.querySelector('[data-fx=close]');
    if (!cl || cur.stage.querySelector('.fxshare')) return;
    cl.insertAdjacentHTML('afterend', `<button class="fxshare" type="button" data-fx="share" aria-label="結果をシェア">${SHARE_SVG}<span>シェア</span></button>`);
    const b = cur.stage.querySelector('.fxshare'), me = cur;
    if (!b) return;
    // 閉じるの 右（閉じるは 舞台の まん中・translateX(-50%)：右の はし＝offsetLeft ＋ はばの 半分）。舞台（390）から はみ出さない
    const place = () => { const x = cl.offsetLeft + cl.offsetWidth / 2 + 10, w = b.offsetWidth || 104; b.style.left = Math.round(Math.max(0, Math.min(x, 390 - 6 - w))) + 'px'; };
    place();
    try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (cur === me) place(); }); } catch (e) { /* なし */ }
    // 出る 時は 閉じると 同じ（閉じるの 見え方〈opacity・visibility〉を 毎コマ うつす：演出ごとに 閉じるの 出る 時が ちがう）。閉じるが 出きったら おしまい
    const t0 = Date.now();
    (function sync() {
      if (cur !== me || !b.isConnected || me.stage.classList.contains('rbcover')) return;      // rbcover＝結果ボードが 上に 出た（シェアは その 中の もの）
      const cs = getComputedStyle(cl), op = parseFloat(cs.opacity), vis = cs.visibility;
      b.style.opacity = String(isFinite(op) ? op : 1); b.style.visibility = vis;
      if (vis === 'visible' && op >= 0.99) { b.style.opacity = '1'; return; }
      if (Date.now() - t0 < 30000) requestAnimationFrame(sync); else { b.style.opacity = '1'; b.style.visibility = 'visible'; }
    })();
  }
  // App Store の リンク（アプリが Apple に 聞く：まだ 出て いない・つながらない ときは なし＝2.5秒 まで 待つ）。わかったら 覚えて おく
  const URL_KEY = 'tengel_store_url', URL_OK = /^https:\/\/apps\.apple\.com\/[A-Za-z0-9/._%-]+$/;
  let shareUrl = '';
  function storeUrl() {
    if (shareUrl) return Promise.resolve(shareUrl);
    try { const s = localStorage.getItem(URL_KEY) || ''; if (URL_OK.test(s)) { shareUrl = s; return Promise.resolve(s); } } catch (e) { /* なし */ }
    const N = NAT(); if (!N) return Promise.resolve('');
    const ask = N.call('store', {}).then(i => {
      if (!i || typeof i !== 'object' || !i.found) return '';
      const id = String(i.id || '').replace(/\D/g, '');
      return id ? 'https://apps.apple.com/jp/app/id' + id : String(i.url || '').split('?')[0];
    }, () => '');
    return Promise.race([ask, new Promise(r => setTimeout(() => r(''), 2500))]).then(u => {
      u = URL_OK.test(String(u || '')) ? String(u) : '';
      if (u) { shareUrl = u; try { localStorage.setItem(URL_KEY, u); } catch (e) { /* なし */ } }
      return u;
    });
  }
  const shareTitle = kind => String((A.board && A.board.titles && A.board.titles[TITLE_OF[kind] || kind]) || '的中！');
  // ボードの 見える ところの 上と 下（画面の 点）。第4.325版：飾りまで 入れる（シェアの 画像で 牧場の 馬の 耳・歯車時計の 屋根が 切れて いた）：
  //   ウルトラパックの 壁紙の ボードの 上の 飾り（--ovt）と 下の 飾り（--ovb）
  function boardBox(hb) {
    const h = hb.getBoundingClientRect(), rb = hb.querySelector('.rb'); let t = h.top, b = h.bottom;
    if (rb && rb.offsetHeight > 0) {
      const r = rb.getBoundingClientRect(), k = r.height / rb.offsetHeight, cs = getComputedStyle(rb), v = n => (parseFloat(cs.getPropertyValue(n)) || 0) * k;
      t = Math.min(t, r.top - v('--ovt')); b = Math.max(b, r.bottom + v('--ovb'));
    }
    return { top: t, height: b - t };
  }
  // 撮る ところ（画面の 点）：ボードの まん中を 中心に たて＝よこ×1.25（ボードが 高い ときは ボード＋すき間）。結果ボード（rboard.js）は 絵の 見えて いる ところ ぜんぶ
  function shareRect(c) {
    if (c.pic) { try { const r = window.TengelBoard.rect(); if (r) return r; } catch (e) { /* 下の 形で */ } }
    const sr = c.stage.getBoundingClientRect(), hb = c.stage.querySelector('.hb');
    const all = { x: sr.left, y: sr.top, w: sr.width, h: sr.height };
    if (!hb || !(sr.width > 0)) return all;
    const b = boardBox(hb), w = sr.width, h = Math.min(sr.height, Math.max(w * 1.25, b.height + w * 0.12));
    const top = Math.max(sr.top, Math.min(b.top + b.height / 2 - h / 2, sr.bottom - h));
    return { x: sr.left, y: top, w: w, h: h };
  }
  // 動画（極ど的中・超神様・神様極的中：さいごの コマで 止まって いる）は 画像に 写らない ことが ある → 撮る 間だけ 同じ 絵の「さいごの 1まい」（.sds など）に かえる
  const STILL_OF = { sd: '.sds', sgd: '.sgs', gk: '.gks' };
  function stillForShot(c) {
    const v = c.v, sel = STILL_OF[c.kind];
    if (!v || !sel || !v.classList.contains('on')) return () => {};
    const st = c.stage.querySelector(sel); if (!st) return () => {};
    const d0 = st.style.display, o0 = v.style.opacity;
    st.style.display = 'block'; v.style.opacity = '0';
    return () => { st.style.display = d0; v.style.opacity = o0; };
  }
  // 撮る 間だけ 紙吹雪を ボードの 帯（上下 6px を たす：はば ぜんぶ）から 外す。テーマの ボードには 見出しが すき通る もの（月影の星海 など）が あり、
  //   うしろに 回す（z-index 5）だけ では すけて 字に かかる。ボードの 上と 下の 紙吹雪は のこる。もどす 関数を 返す
  function confForShot(c) {
    const hb = c.stage.querySelector('.hb'); if (!hb) return () => {};
    const hr = hb.getBoundingClientRect(), done = [];
    for (const el of c.stage.querySelectorAll('.conf')) {
      const r = el.getBoundingClientRect(), k = el.offsetHeight ? r.height / el.offsetHeight : 0;
      if (!(k > 0)) continue;
      const t = Math.round((hr.top - r.top) / k) - 6, bt = Math.round((hr.bottom - r.top) / k) + 6;
      const g = 'linear-gradient(to bottom,#000 0,#000 ' + t + 'px,transparent ' + t + 'px,transparent ' + bt + 'px,#000 ' + bt + 'px)';
      done.push([el, el.style.webkitMaskImage, el.style.maskImage]);
      el.style.webkitMaskImage = g; el.style.maskImage = g;
    }
    return () => { for (const d of done) { d[0].style.webkitMaskImage = d[1]; d[0].style.maskImage = d[2]; } };
  }
  // o.dry＝画像を 作る だけ（共有シートは 出さない：CI・テスト）。返り値：{ ok, url, text, … アプリの 答え（共有した か・dry の とき 大きさと 明るさ） }
  function shareShot(o) {
    o = o || {};
    const c = cur, N = NAT();
    if (!shareable(c) || !N) return Promise.resolve({ ok: false, why: 'off' });
    if (c.shotBusy) return Promise.resolve({ ok: false, why: 'busy' });
    c.shotBusy = 1;
    const b = (c.pic && c.ov.querySelector('.rbl .rbsh')) || c.stage.querySelector('.fxshare'); if (b) b.classList.add('busy');
    const text = shareTitle(c.kind) + ' #テンゲル';
    return storeUrl().then(url => new Promise(res => {
      const fin = v => { c.ov.classList.remove('fxshot'); back(); c.shotBusy = 0; if (b) b.classList.remove('busy'); res(v); };
      let back = () => {};
      if (cur !== c) { fin({ ok: false, why: 'closed' }); return; }
      if (!c.pic) { const b1 = stillForShot(c), b2 = confForShot(c); back = () => { b1(); b2(); }; }      // 結果ボードは 絵 だけ（動画と 紙吹雪は 下に かくれて いる）
      c.ov.classList.add('fxshot');
      const r = shareRect(c);
      requestAnimationFrame(() => requestAnimationFrame(() => {      // ボタンを かくした 画面が 出てから 撮る
        N.call('shot', { rect: r, text: url ? text + '\n' + url : text, dry: !!o.dry })
          .then(v => fin(Object.assign({ ok: true, url: url, text: text }, v && typeof v === 'object' ? v : { done: v })), e => fin({ ok: false, why: String((e && e.message) || e) }));
      }));
    }));
  }
  // 評価の お願い：的中の ボードを 閉じた 後に Apple の 評価の 窓（3回目の 的中から・前に お願いしてから 120日 あける）。
  //   本当に 出すか・回数（1年に 3回まで）は iOS が 決める。ポイントなどと 交換は しない（Apple の 決まり）。ためし・思い出・ハズレは 数えない
  const RV_KEY = 'tengel_review', RV_MIN = 3, RV_GAP = 120 * 864e5;
  function reviewState() { try { const s = JSON.parse(localStorage.getItem(RV_KEY) || '{}'); return s && typeof s === 'object' ? s : {}; } catch (e) { return {}; } }
  function reviewMaybe(c) {
    const N = NAT();
    if (!shareable(c) || !N || c.phase !== 'reveal') return false;      // ボードを 見た とき だけ（PUSH の 前に 閉じた ときは 数えない）
    const s = reviewState(), now = Date.now();
    s.hits = (+s.hits || 0) + 1;
    const due = s.hits >= RV_MIN && !(+s.at > 0 && now - +s.at < RV_GAP);
    if (due) { s.at = now; s.n = (+s.n || 0) + 1; }
    try { localStorage.setItem(RV_KEY, JSON.stringify(s)); } catch (e) { return false; }
    if (due) setTimeout(() => { try { N.call('review', {}).catch(() => {}); } catch (e) { /* なし */ } }, 800);
    return due;
  }
  document.addEventListener('click', e => {
    if (!cur) return;
    const b = e.target.closest ? e.target.closest('[data-fx]') : null;
    if (!b || !cur.ov.contains(b)) return;
    e.preventDefault();
    if (b.dataset.fx === 'tap') reveal(); else if (b.dataset.fx === 'close') close(); else if (b.dataset.fx === 'share') shareShot();
  });

  // ---------- 解放エフェクト（第4.60版・まさちゃん「ポイントで、解放した時が分かりにくいから、解放エフェクトをつけて！壁紙とかも一緒で！」） ----------
  // ポイントで 券種・マザーデータの枠・壁紙を 解放した とき／ミッションを 受け取った ときに、その 項目（カード・タイル）の 上で：
  //   金の 輪が ふわっと 光って 消える・つやが 1回 走る・少し ふくらむ（.unlk）＋ まん中から 金と 白の 粒が とびちる（.unlkb）＋「解放！」の 字が ポンと 出て 上へ 消える（.unlkt）＋ 短い チャイム（S.sound のとき）
  //   点めつは なし（つやは 1回だけ）・効果は 項目の 大きさだけ（画面の 1割 未満）。「的中エフェクト」が オフなら 字だけ・「控えめ」なら 粒を へらす・「視差効果を減らす」なら ほぼ 動かさない
  const UNLOCK_CSS = '.unlk{position:relative;z-index:1;animation:unlkPop .7s cubic-bezier(.2,1.4,.4,1) both}'
    + '.unlk::before{content:"";position:absolute;inset:-3px;border-radius:inherit;pointer-events:none;z-index:2;border:2px solid rgba(255,214,102,.95);box-shadow:0 0 18px rgba(255,200,70,.8),inset 0 0 16px rgba(255,220,120,.4);animation:unlkRing 1.7s ease-out both}'
    + '.unlk::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:2;background:linear-gradient(105deg,rgba(255,255,255,0) 32%,rgba(255,255,255,.6) 50%,rgba(255,255,255,0) 68%) 120% 0/220% 100% no-repeat;animation:unlkShine 1s ease-out .12s both}'
    + '@keyframes unlkPop{0%{transform:scale(1)}35%{transform:scale(1.035)}100%{transform:scale(1)}}'
    + '@keyframes unlkRing{0%{opacity:0}12%{opacity:1}100%{opacity:0}}'
    + '@keyframes unlkShine{0%{background-position:120% 0}100%{background-position:-120% 0}}'
    + '.unlkb{position:fixed;z-index:9000;pointer-events:none;width:0;height:0;overflow:visible}'
    + '.unlkb i{position:absolute;left:0;top:0;width:var(--s);height:var(--s);margin:calc(var(--s) / -2) 0 0 calc(var(--s) / -2);border-radius:50%;background:var(--c);box-shadow:0 0 8px var(--c);animation:unlkFly var(--d) cubic-bezier(.1,.8,.3,1) var(--w) both}'
    + '.unlkb i.sp{border-radius:0;background:none;box-shadow:none;width:0;height:0;margin:0;font:700 var(--s)/1 sans-serif;color:var(--c);text-shadow:0 0 8px var(--c);transform-origin:50% 50%}'
    + '.unlkb i.sp::before{content:"\\2726";position:absolute;left:calc(var(--s) / -2);top:calc(var(--s) / -2)}'
    + '@keyframes unlkFly{0%{transform:translate(0,0) scale(.3);opacity:0}12%{opacity:1}100%{transform:translate(var(--x),var(--y)) scale(1);opacity:0}}'
    + '.unlkt{position:fixed;z-index:9001;pointer-events:none;transform:translate(-50%,-50%);font:400 28px/1 "Dela Gothic One",sans-serif;letter-spacing:.04em;color:#FFF4C8;white-space:nowrap;'
    + 'text-shadow:-1.5px 0 #7A4E08,1.5px 0 #7A4E08,0 -1.5px #7A4E08,0 1.5px #7A4E08,-1px -1px #7A4E08,1px -1px #7A4E08,-1px 1px #7A4E08,1px 1px #7A4E08,0 3px 0 #5A3806,0 0 10px rgba(255,235,170,.9),0 0 22px rgba(255,190,60,.9),0 0 40px rgba(255,170,30,.6);animation:unlkTxt 1.6s ease-out both}'
    + '@keyframes unlkTxt{0%{opacity:0;transform:translate(-50%,-50%) scale(.4)}18%{opacity:1;transform:translate(-50%,-50%) scale(1.2)}32%{transform:translate(-50%,-50%) scale(1)}70%{opacity:1;transform:translate(-50%,-56%) scale(1)}100%{opacity:0;transform:translate(-50%,-110%) scale(1)}}'
    + '@media (prefers-reduced-motion:reduce){.unlk,.unlk::before,.unlk::after{animation:none!important}.unlkb i{animation-duration:.01s!important}.unlkt{animation:unlkTxtCalm 1.6s ease-out both!important}}'
    + '@keyframes unlkTxtCalm{0%{opacity:0}15%{opacity:1}75%{opacity:1}100%{opacity:0}}';
  function unlockCss() {
    if ($('#fxUnlkCss')) return;
    const st = document.createElement('style'); st.id = 'fxUnlkCss'; st.textContent = UNLOCK_CSS; document.head.appendChild(st);
  }
  // 解放の チャイム（ファイルは 使わず、その場で 作る：C6・E6・G6 の 3つの 音を 少しずつ ずらして・上に 細い きらめき）
  function unlockChime() {
    if (!S.sound) return false;
    const c = actx(); if (!c) return false;
    try {
      const t0 = c.currentTime + .02, g = c.createGain(); g.gain.value = .0001; g.connect(c.destination);
      [[1046.5, 0], [1318.5, .09], [1568, .18], [2093, .3]].forEach(([f, dt], i) => {
        const o = c.createOscillator(); o.type = i === 3 ? 'triangle' : 'sine'; o.frequency.value = f;
        const e = c.createGain(); e.gain.setValueAtTime(.0001, t0 + dt); e.gain.exponentialRampToValueAtTime(i === 3 ? .06 : .16, t0 + dt + .012); e.gain.exponentialRampToValueAtTime(.0001, t0 + dt + (i === 3 ? .9 : .55));
        o.connect(e); e.connect(c.destination); o.start(t0 + dt); o.stop(t0 + dt + 1);
      });
      return true;
    } catch (e) { return false; }
  }
  // el：解放した 項目（カード・タイル）。opts.text：まん中に 出す 字（はじめは「解放！」）・opts.scroll：見える 所へ 動かす（はじめは する）
  // 第4.168版（まさちゃん 2026/11/14 01:26「マザーボード解放の時に、文字がおかしくなる時がある」）：
  //   前は 項目を 見える 所へ 動かし はじめて から 0.26秒 たった ときの 場所に 字と 粒を 置いて いた（画面に 止めた 部品）。画面が まだ 動いて いる 途中（0.26秒より 長く かかる）だと、
  //   項目は その あとも 動いて 行く のに 字は そこに のこる ＝「解放！」が ほかの 行の 字の 上に 重なって 出て いた（項目が 画面の 上下の はしに ある とき だけ ＝ ときどき）。
  //   ・項目が 止まる まで 待つ（0.26秒 たって、場所が 3コマ つづけて 同じ に なったら。長くても 1.2秒）
  //   ・出て いる あいだ（1.7秒）、字と 粒は 項目に ついて いく（その あと 指で 画面を 動かしても 項目の 上）
  //   ・項目が もう ない（その 間に 一覧を 描き直した）ときは 出さない（前は 画面の 左上の すみに 字の 半分が 出た）
  //   ・字（Dela Gothic One）を 先に 読んで おく（読めて いない うちに 出ると、かわりの 字で 出て から 入れかわる）
  function unlock(el, opts) {
    opts = opts || {};
    if (!el || !el.getBoundingClientRect) return false;
    unlockCss();
    try { if (document.fonts && document.fonts.load) { const p = document.fonts.load('400 28px "Dela Gothic One"', opts.text || '解放！'); if (p && p.catch) p.catch(() => {}); } } catch (e) { /* なし */ }
    if (opts.scroll !== false) { try { const r0 = el.getBoundingClientRect(); if (r0.top < 60 || r0.bottom > innerHeight - 60) el.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' }); } catch (e) { /* なし */ } }
    const rectOf = () => { try { if (el.isConnected === false) return null; const q = el.getBoundingClientRect(); return q.width || q.height ? q : null; } catch (e) { return null; } };
    const go = () => {
      const r = rectOf(); if (!r) return;
      let cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const parts = [];
      if (S.effects) {
        el.classList.remove('unlk'); void el.offsetWidth; el.classList.add('unlk');
        setTimeout(() => el.classList.remove('unlk'), 1800);
        const n = reduced() ? 0 : calm() ? 10 : 22, b = document.createElement('div'); b.className = 'unlkb'; b.style.left = cx + 'px'; b.style.top = cy + 'px';
        const cols = ['#FFD966', '#FFF3C4', '#FFC433', '#FFFFFF', '#F6B73C'];
        let hh = '';
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + rand() * .5, d = Math.min(220, Math.max(r.width, r.height) * (.45 + rand() * .55)) + 30 * rand(), sp = i % 4 === 0;
          hh += `<i class="${sp ? 'sp' : ''}" style="--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d * .7 - 10).toFixed(0)}px;--s:${(sp ? 14 + rand() * 10 : 5 + rand() * 7).toFixed(0)}px;--c:${cols[i % cols.length]};--d:${(0.7 + rand() * .5).toFixed(2)}s;--w:${(rand() * .12).toFixed(2)}s"></i>`;
        }
        b.innerHTML = hh; document.body.appendChild(b); setTimeout(() => b.remove(), 1600); parts.push(b);
      }
      const t = document.createElement('div'); t.className = 'unlkt'; t.textContent = opts.text || '解放！'; t.style.left = cx + 'px'; t.style.top = cy + 'px';
      document.body.appendChild(t); setTimeout(() => t.remove(), 1700); parts.push(t);
      const f0 = performance.now(), follow = () => {                     // 項目に ついて いく
        if (performance.now() - f0 > 1700) return;
        const q = rectOf();
        if (q) { const x = q.left + q.width / 2, y = q.top + q.height / 2; if (Math.abs(x - cx) > .25 || Math.abs(y - cy) > .25) { cx = x; cy = y; parts.forEach(p => { p.style.left = cx + 'px'; p.style.top = cy + 'px'; }); } }
        requestAnimationFrame(follow);
      };
      requestAnimationFrame(follow);
      unlockChime();
      emit('unlock');
    };
    if (opts.scroll === false || reduced()) { go(); return true; }
    let last = null, still = 0, done = false; const w0 = performance.now();
    const fire = () => { if (!done) { done = true; go(); } };
    const wait = () => {                                                 // 項目が 止まる まで 待つ
      if (done) return;
      const q = rectOf(), dt = performance.now() - w0;
      still = q && last && Math.abs(q.top - last.top) < .5 && Math.abs(q.left - last.left) < .5 ? still + 1 : 0; last = q;
      if ((dt >= 260 && still >= 3) || dt > 1200) fire(); else requestAnimationFrame(wait);
    };
    requestAnimationFrame(wait);
    setTimeout(fire, 1500);                                              // 画面が 止まって いて コマが 進まない とき（裏に いる など）の ため
    return true;
  }


  // ---------- 思い出ボード（第4.115版・まさちゃん「思い出記録機能を追加する」「思い出レース表示用の思い出ボードを作成する」） ----------
  //   記録タブの「思い出のレース」を 開くと、PUSH・演出・音なしで、そのレースの 結果の ボード（当たりの 大きさの 形：的中・デカ的中・ど的中・ハズレ）と
  //   記録（日付・レース名・買い目・結果・金額：購入と 回収）を 出す。ボードの 下の カード（.memx）が 記録。「とじる」で 閉じる。
  //   まわりの 絵（わく）は 当たりの 大きさごと：的中・デカ的中は いつもの まま／ど的中（ノーマル・プレミアム）は ①光の輪の芝コース か ②プレミアムかわいい馬
  //   （思い出に 記録する ときに 選ぶ・あとから 変えない）／極ど的中は 幻の馬／超神様的中は テンゲルの鳥居／超プレミアム神様的中（第4.162版で なくした：前の 記録 だけ）は 鳥居と プレミアムの馬／
  //   神様極的中（第4.117版：gk）は 神様馬。※ わくの 絵は あとから 足す（いまは 色の 幕と 光の 輪だけ：MEM_CSS の .f-…）。点めつは なし・控えめ／視差効果を減らすでも 同じ
  const MEM_FRAME = { hit: 'hit', big: 'big', nd: 'turf', pc: 'turf', fz: 'turf', sd: 'phantom', sgd: 'torii', gd: 'torii', spg: 'toriicute', gk: 'god', god: 'god', miss: 'miss' };
  const MEM_CSS = '#fxOv.mem{--fxbd:rgba(6,4,18,.9)}'
    // ボードの 箱は 上 150px から「とじる」の 上まで。記録が 長い とき（買い目が 多い）は 箱の 中で 上下に 動かす（#fxOv の touch-action:none は 箱の 外。箱は 自分で 動く）
    //   第4.325版：箱は 舞台の はば いっぱい（前は 366px：ボードの 光と 雲の 絵が 左右で まっすぐ 切れて いた）・上に 10px の あき と、上と 下の はしは すっと うすく（ふちの 光が まっすぐ 切れない）
    + '.fxs .ov.mem .hb{top:140px;bottom:118px;width:390px;margin-left:-195px;padding:10px 20px 40px;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;-webkit-overflow-scrolling:touch;'
    + '-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 10px,#000 calc(100% - 14px),transparent 100%);mask-image:linear-gradient(to bottom,transparent 0,#000 10px,#000 calc(100% - 14px),transparent 100%)}'
    + '.fxs .ov.mem .memhd{position:absolute;z-index:6;left:20px;right:20px;top:86px;text-align:center;color:#FFF8E6;text-shadow:0 1px 3px rgba(0,0,0,.7);font-family:"BIZ UDPGothic",sans-serif;animation:fadeIn .4s ease-out .1s both}'
    + '.fxs .ov.mem .memhd .mlab{display:inline-block;font-size:12px;font-weight:700;letter-spacing:.18em;padding:3px 10px 3px 13px;border-radius:999px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.55)}'
    + '.fxs .ov.mem .memhd .mname{display:block;margin-top:7px;font-size:15px;font-weight:800;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.fxs .rb .card.memx{margin-top:8px;padding:9px 11px 9px;font-family:"BIZ UDPGothic",sans-serif;font-size:12.5px;line-height:1.45;color:var(--ink)}'
    + '.fxs .rb .memx .mx{display:flex;align-items:flex-start;gap:8px;padding:5px 0;border-top:1px solid var(--tagLine)}'
    + '.fxs .rb .memx .mx:first-child{border-top:0;padding-top:0}'
    + '.fxs .rb .memx .mk{flex:none;width:54px;font-weight:800;color:var(--sub);padding-top:2px}'
    + '.fxs .rb .memx .mk.mt{padding-left:6px;font-weight:700}'
    + '.fxs .rb .memx .mv{flex:1;min-width:0;display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px}'
    + '.fxs .rb .memx .mv .bc{gap:2px;padding:1px;border-radius:7px}'
    + '.fxs .rb .memx .mv .bc.mh{box-shadow:0 0 0 2px var(--acc)}'
    + '.fxs .rb .memx .mv .n{min-width:22px;height:22px;font-size:12px}'
    + '.fxs .rb .memx .by{font-size:11px;color:var(--sub)}'
    // 第4.325版：金額の 緑と 赤を 読みやすく（白い カードで 4.1 → 5.4・字が 明るい＝カードが 暗い 壁紙〈.dk〉は 明るい 緑と 赤：黒板は 2.0 だった）
    + '.fxs .rb .memx b.plus{color:#177A33}.fxs .rb .memx b.minus{color:#C62F22}.fxs .rb .memx.dk b.plus{color:#7BE495}.fxs .rb .memx.dk b.minus{color:#FF9A8C}'
    // わく（絵は あとから）：ど的中 ①光の輪の芝コース（緑の 芝に 光の 輪）・②プレミアムかわいい馬（ピンクの 光）・極ど的中 幻の馬（紫の やみ）・超神様 鳥居（朱と 金）・超プレミアム神様（金と ピンク）・神様極的中（白と 金）
    + '.fxs .ov.mem.f-turf .dim{background:radial-gradient(circle at 50% 14%,rgba(255,252,214,.62) 0,rgba(255,250,200,.18) 120px,rgba(0,0,0,0) 190px),linear-gradient(180deg,#0E3A1E 0%,#1F6F38 48%,#2E8B46 70%,#163F24 100%)}'
    + '.fxs .ov.mem.f-turf .mring{position:absolute;z-index:4;left:50%;top:118px;width:360px;height:360px;margin:-180px 0 0 -180px;border-radius:50%;border:14px solid rgba(255,255,255,.6);box-shadow:0 0 44px 18px rgba(255,248,200,.6),inset 0 0 44px 12px rgba(255,248,200,.45);pointer-events:none}'   // ボードの 上に 光の 輪の 上半分が 見える（ボードの うしろ）
    + '.fxs .ov.mem.f-cute .dim{background:radial-gradient(circle at 50% 38%,rgba(255,255,255,.7) 0,rgba(255,214,235,.3) 150px,rgba(0,0,0,0) 240px),linear-gradient(180deg,#FFD4E6 0%,#FF9FC6 55%,#F77FB3 100%)}'
    + '.fxs .ov.mem.f-phantom .dim{background:radial-gradient(circle at 50% 34%,rgba(170,80,240,.55) 0,rgba(60,10,110,.5) 160px,rgba(6,2,16,.98) 420px)}'
    + '.fxs .ov.mem.f-torii .dim{background:radial-gradient(circle at 50% 30%,rgba(255,226,130,.7) 0,rgba(220,90,40,.55) 170px,rgba(70,8,8,.97) 440px)}'
    + '.fxs .ov.mem.f-toriicute .dim{background:radial-gradient(circle at 50% 30%,rgba(255,236,160,.75) 0,rgba(255,150,190,.55) 170px,rgba(120,20,60,.96) 440px)}'
    + '.fxs .ov.mem.f-god .dim{background:radial-gradient(circle at 50% 30%,rgba(255,255,255,.9) 0,rgba(255,230,140,.7) 160px,rgba(150,110,20,.95) 440px)}'
    + '.fxs .ov.mem.f-miss .dim{background:radial-gradient(circle at 50% 46%,rgba(40,40,60,.6),rgba(6,4,18,.9) 70%)}'
    + '.fxs .ov.mem .close{animation-delay:.6s}';
  function memCss() { if ($('#fxMemCss')) return; const st = document.createElement('style'); st.id = 'fxMemCss'; st.textContent = MEM_CSS; document.head.appendChild(st); }
  // 思い出ボードの 種類：出した 演出の 種類（rsv.fx）から。前の ど的中（fz・静かな ボード）は ど的中（nd）・神様の 条件（gd）は 超神様（sgd）。知らない 種類は 的中の 形
  function memKind(k) { k = k === 'fz' ? 'nd' : k === 'gd' ? 'sgd' : k; return MEM_FRAME[k] ? k : 'hit'; }
  function memFrame(k, v) { const f = MEM_FRAME[memKind(k)]; return f === 'turf' && v === 'b' ? 'cute' : f; }
  function mcombo(c, t, n, hit) {
    const ordered = !!(RS() && RS().ORDERED[t]) || t === '馬単' || t === '枠単' || t === '3連単', isWaku = t === '枠複' || t === '枠単';
    return `<span class="bc${hit ? ' mh' : ''}">${c.map(no => num(no, n, false, isWaku)).join(`<span class="ar">${ordered ? '→' : '-'}</span>`)}</span>`;
  }
  // 記録の カード（ボードの 中・買い目の 行の 下）：日付・レース（第4.170版：＋出馬数）・コース（第4.170版）・買い目（券種ごとに 全部の 組。当たった 組に わく）・結果・金額
  function memCard(info, spec) {
    if (Array.isArray(info.w5)) {      // 第4.251版：単勝5連勝の 思い出（買い目＝5レースの 買った 馬・1着に わく）
      let w = `<div class="mx"><span class="mk">日付</span><span class="mv">${esc(info.date || '')}</span></div>`
        + `<div class="mx"><span class="mk">買い目</span><span class="mv">単勝5連勝 ${esc(info.points == null ? '?' : info.points)}点</span></div>`;
      info.w5.forEach(x => {
        const cs = (x.picks || []).map(no => `<span class="bc${(x.win || []).indexOf(+no) >= 0 ? ' mh' : ''}">${num(no, x.n, false, false)}</span>`).join('');
        w += `<div class="mx"><span class="mk mt">${esc((x.mk || '') + ' ' + (x.label || ''))}</span><span class="mv">${cs}<span class="by">${(x.picks || []).length}頭</span></span></div>`;
      });
      w += `<div class="mx"><span class="mk">結果</span><span class="mv">${esc(info.result || '')}</span></div>`
        + `<div class="mx"><span class="mk">金額</span><span class="mv">${info.money || ''}</span></div>`;
      return `<div class="card memx">${w}</div>`;
    }
    const n = spec && spec.n, bets = info.bets || {};
    const types = ((info.types && info.types.length) ? info.types : Object.keys(bets)).filter(t => Array.isArray(bets[t]) && bets[t].length);
    const hitKeys = new Set(); ((spec && spec.rows) || []).forEach(x => (x.hits || []).forEach(c => hitKeys.add(x.t + ':' + c.join('-'))));
    const total = types.reduce((a, t) => a + bets[t].length, 0);
    let h = `<div class="mx"><span class="mk">日付</span><span class="mv">${esc(info.date || '')}</span></div>`
      + `<div class="mx"><span class="mk">レース</span><span class="mv">${esc(info.race || '')}${info.heads ? `（${+info.heads}頭）` : ''}</span></div>`      // 第4.170版：出馬数
      + (info.course ? `<div class="mx"><span class="mk">コース</span><span class="mv">${esc(info.course)}</span></div>` : '')      // 第4.170版：コース（ダート 1,600m）
      + `<div class="mx"><span class="mk">買い目</span><span class="mv">${total ? `${total}点` : 'なし'}</span></div>`;
    types.forEach(t => {
      const list = bets[t], cs = list.slice(0, 24).map(c => mcombo(c, t, n, hitKeys.has(t + ':' + c.join('-')))).join('');
      h += `<div class="mx"><span class="mk mt">${esc(t)}</span><span class="mv">${cs}${list.length > 24 ? `<span class="by">他${list.length - 24}点</span>` : ''}<span class="by">${list.length}点</span></span></div>`;
    });
    h += `<div class="mx"><span class="mk">結果</span><span class="mv">${esc(info.result || '')}</span></div>`
      + `<div class="mx"><span class="mk">金額</span><span class="mv">${info.money || ''}</span></div>`;
    return `<div class="card memx">${h}</div>`;
  }
  // 思い出ボードを 出す。spec＝show と 同じ（r・n・rows・ranks）・info＝{ kind（出した 演出の 種類）, v（ど的中の わく a／b）, name, date, race, types, bets, result, money（HTML） }
  function memory(spec, info) {
    if (!spec) return null;
    close(true); css(); memCss();
    info = info || {};
    const d = decide(spec), k = memKind(info.kind || d.kind), v = info.v === 'b' ? 'b' : 'a', frame = memFrame(k, v);
    const ov = document.createElement('div'); ov.id = 'fxOv'; ov.className = 'k-' + k + ' mem rv';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', '思い出のレース');
    const stage = document.createElement('div'); stage.className = 'fxs mem' + (calm() ? ' calm' : '');
    ov.appendChild(stage); document.body.appendChild(ov);
    document.documentElement.classList.add('fxon');
    cur = { kind: k, spec: spec, supers: d.supers, bigs: d.bigs, trig: d.trig, ov: ov, stage: stage, quiet: true, phase: 'mem', theme: null, pz: 1, timers: [], on: 0, pk: 0, pkp: null, pkT: [], v: null, mem: { v: v, frame: frame } };
    fit(); window.addEventListener('resize', fit);
    try { if (WL() && WL().lockZoom) WL().lockZoom(true); } catch (e) { /* なし */ }
    const rows = rowsHTML(spec, k, d.supers, d.bigs, d.trig);
    let board = boardHTML(k, spec, d.supers, d.bigs, rows.html, d.trig);
    board = board.replace(/<\/div>\s*$/, memCard(info, spec) + '</div>').replace('class="rb ', 'class="rb rbm ');      // 記録の カードは ボードの 中（買い目の 行の 下）。第4.325版：.rbm＝思い出の ボード（ウルトラパックの 上の 絵が 箱の 上で 切れない 形）
    const base = k === 'hit' ? 'ov hit' : k === 'big' ? 'ov big rv' : 'ov miss quiet';   // quiet＝ど的中の ボードの 見出し・帯の 動き（9秒 あとに 出る 形）を 止めて すぐ 見せる
    const extra = k === 'hit' ? '<div class="rays"></div>' : k === 'big' ? '<div class="rbow"></div><div class="glow"></div>' : frame === 'turf' ? '<div class="mring"></div>' : '';
    stage.innerHTML = `<div class="${base} mem f-${frame}" style="--n:${Math.max(1, rows.n)}"><div class="dim"></div>${extra}`
      + `<div class="memhd"><span class="mlab">思い出のレース</span><b class="mname">${esc(info.name || '')}</b></div><div class="hb">${board}</div>`
      + '<button class="close" type="button" data-fx="close">閉じる</button></div>';
    try {      // カードが 暗い 壁紙か（字の 色が 明るい）
      const mx = stage.querySelector('.memx'), c = /(\d+)\D+(\d+)\D+(\d+)/.exec(getComputedStyle(mx).color);
      if (c && +c[1] * .3 + +c[2] * .59 + +c[3] * .11 > 140) mx.classList.add('dk');
    } catch (e) { /* なし */ }
    emit('memory', k);
    return k;
  }

  window.TengelFx = {
    on: true, T: A.t, decide: decide, show: show, preview: preview, sample: sample, board: board, soft: soft, close: close, prime: prime, get: () => Object.assign({}, S), set: set, calm: calm, reduced: reduced, unlock: unlock,
    audio: () => (S.sound ? actx() : null),
    current: () => (cur ? { kind: cur.kind, phase: cur.phase, quiet: cur.quiet, theme: cur.theme ? cur.theme.tid : null, film: cur.on, pk: cur.pk, pz: cur.pz, art: cur.art ? cur.art.src : '', pic: cur.pic || '' } : null),
    tap: () => { if (cur && cur.phase === 'push') reveal(); }, sfxState: () => ({ ctx: !!SX.ctx, fetched: SX.fetched, playing: !!SX.src, more: SX.more.length, keys: Object.keys(SX.raw), bufs: Object.keys(SX.buf) }),
    video: video, _rand: null,
    pkFrame: (cv, u) => { if (!cv || !PKT || !cv.getContext) return false; pkDraw({ cv: cv, g: cv.getContext('2d'), s: cv.width / 390 }, +u || 0); return true; },   // 第4.250版：ためす 用（プチュンの u 秒めを cv に 描く：test_fx_flash・test_v250）
    memory: memory, memKind: memKind, memFrame: memFrame, memInfo: () => (cur && cur.mem ? Object.assign({}, cur.mem) : null),
    share: shareShot, review: reviewState      // 第4.315版：シェア（o.dry＝作る だけ）・評価の お願いの 数（テスト用に 見る）
  };
  css();
  if (TL() && TL().ready) TL().ready.then(loadSettings).catch(loadSettings); else loadSettings();
})();
