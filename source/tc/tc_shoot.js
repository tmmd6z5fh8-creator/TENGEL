// トレーニングセンターの「射的抽選」（第4.280版：ウルトラパック・まさちゃん 2026/12/12「4400円のウルトラパックとして課金式でアプリに入れて！ 入れる内容は、射的抽選、新弾パック、壁紙。」）
//   見本（非公開の 射的抽選 デモ：まさちゃんの 12/08〜12/09 の 指定）を トレーニングセンターの 中で 動く 形に した もの。
//   ・入口：お世話の あとの PUSH の 左下の 入口カード（お世話チャレンジ）と 2枚の 束（⇄ で 入れ替え：tc_care.js）。ウルトラパックを 買った 人 だけ
//   ・舞台（1052×1657：トレーニングセンターと 同じ 形）：空を とぶ お皿（3枚 ずつ）を、画面を ドラッグして ねらい、「タップで撃つ」で 撃つ（2本の 指で 同時に できる）。
//     手前に 3D の 鉄砲（まさちゃんの 3D：tc_sh_gun.json〈決めごと〉と tc_sh_gun.bin〈形〉と 色・法線・金属の 絵）が ねらいの 方を 向いて、撃つと 反動で はねる
//   ・抽選：お皿 1枚に 当たる ＝ お世話トークン 1個 ＝ お世話チャレンジ（玉落とし）と 同じ くじ（tc_app.js の api.drop：いまの 馬の 表・高確ゾーン・幻の馬／神様馬の 上限も 同じ）
//     撃つ だけ（はずれ）では トークンは へらない。当たると 先に 音 → 0.1秒 あとに 保留の 丸に 馬バレの 絵（音の ピに 合わせて つく）。激馬熱馬は 保留の 丸の 中で プチュン
//   ・保留が 5つ たまる か、トークン（抽選の のこり）が なくなったら おわり →「保留結果を見る」→ 1つ ずつ 開ける（ポイントは 札・ルーレット／特化ゾーン／チケット／
//     激馬熱馬は いつもの 演出〈api.show〉）→ 今回の 当たりの 一覧 →「続けてやる」（トークンが あれば）／「終わり」
//   ・途中で 閉じても なくならない・2回 もらえない：当たった 瞬間に api.drop が 保存（st.sh.holds）・わたす たびに 消す（tc_app.js）。前に 閉じた ときの 保留は 次に 開いた ときに「保留結果を見る」から
//   TCShoot.load()・ready()・open(stage, api, opt) → Promise<{ used, aborted }>・close()・isOpen()・covers()
//     api：stock()・left()・drop()→{ ok, z, c }・show(z)→Promise<ポイント>・se(名前, 大きさ)・holds()・quiet(on)・help（なくても よい）
const TCShoot = (() => {
  const W = 1052, H = 1657, TAU = Math.PI * 2;
  const FONT = '"BIZ UDPGothic", BIZ, "Hiragino Sans", "Noto Sans CJK JP", sans-serif';
  const AP = p => (typeof window !== 'undefined' && typeof window.TC_ASSET === 'function' ? window.TC_ASSET(p) : p);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const lerp = (a, b, u) => a + (b - a) * u;
  const backOut = x => { x = clamp(x, 0, 1); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const easeOut = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  // ---------- 舞台と 数（見本と 同じ） ----------
  const HOLD = { x: 196, y: 176, w: 660, img: [1000, 263], circles: [[145.2, 162.8], [323.1, 161.5], [500.5, 164.3], [677.2, 164.3], [855.1, 164.3]], r: 64.5 };
  const AIM_BOX = [40, 400, W - 40, 1120];            // 狙いの 動く 所（空）
  const SPREAD = 96;                                   // 散弾の 広がり（狙いの 円）
  const PLATE_R = 74;                                  // お皿の 大きさ（半分）
  const MAX_HOLD = 5, COOL = 0.36;
  const FIRE = { x: 166, y: 1390, w: 640, h: 230 };    // 「タップで撃つ」
  const NAME = ['はずれ', '青', '緑', '紫', '赤', '金', '虹', '激馬熱馬'];
  // 第4.287版（まさちゃん 2026/12/14 17:43「射的抽選の馬バレ紫は飛んでくるお皿を1.5倍、赤は2倍、虹色は2.5倍、激馬熱馬は3.5倍で飛んでくるようにできる？」・
  //   17:44「やっぱり激馬熱馬はお皿3倍の大きさにして！」・21:46「なんか射的抽選のお皿全部大きくなってて、指示通りになってないよ」→ 答え「当たる前の予告にする」）：
  //   次に 当てた ときの 馬バレの 色（API.peek：アプリが 先に 決めて 保存して おく ＝ くじの 順番も 確率も かわらない）が 紫 以上なら、飛んで いる お皿を ぜんぶ 大きく する
  //   （当たる 広さも・どの お皿に 当てても その 色）。当てたら 次の 色を 聞き直す（はずれ・青・緑なら もとの 大きさに もどる）。
  //   紫 1.5倍・赤 2倍・虹 2.5倍・激馬熱馬 3倍（金は まさちゃんの 指定 なし → 赤と 虹の 間の 2.25倍）。前（17:43 の 版）は 馬バレが 出た あと その 回 ずっと 大きい まま だった
  const BIGP = [1, 1, 1, 1.5, 2, 2.25, 2.5, 3];
  // 馬バレの 拍（お世話チャレンジと 同じ：ピの 数・長い 拍）
  const TONE = [
    { pip: 1, long: 1 }, { pip: 2, long: 1 }, { pip: 3, long: 1 }, { pip: 4, long: 1 }, { pip: 5, long: 1 }, { pip: 7, long: 1 }, { pip: 8, long: 2 }, { pip: 8, long: 2 }];
  const BEAT = 0.1, LONG_GAP = 0.3, BEAT_ON = 0.06, LEAD = 0.1;
  const PC_LINE = 0.243, PC_DARK = 1.67, PC_DIM = 0.043;       // 激馬熱馬の プチュン（お世話チャレンジと 同じ）
  // 第4.322版（まさちゃん 12/29 00:42「玉落とし抽選と射的抽選の保留は、もっと早く開封するようにして！」）：保留を 開く 時間（秒：お世話チャレンジ〈tc_drop.js の SEE〉と 同じ）。ポイント 1つ 1.95秒 → 0.66秒（200P 以上は 0.91秒）
  //   END＝撃ち おわって から「保留結果を見る」が 出る まで：前は いつも 2.0秒 → さいごの 当たりの 音に 合わせて（はずれ・青〜赤 0.8秒・金と 虹 2.0秒・激馬熱馬 3.6秒：プチュンと 音が おわる まで）
  const SEE = { pre: 0.12, show: 0.1, pop: 0.5, big: 0.75, done: 0.06, cue: 0.55, back: 0.2, end: 0.2 }, END = { std: 0.8, gold: 2.0, geki: 3.6 };
  function beats(tn) { const out = [], n = tn.pip, L = tn.long; for (let i = 0; i < n - L; i++) out.push(i * BEAT); let t = (n - L) * BEAT; for (let i = 0; i < L; i++) { out.push(t); t += LONG_GAP; } return out; }
  const calm = () => { try { return !!(window.TengelFx && window.TengelFx.calm && window.TengelFx.calm()); } catch (e) { return false; } };

  // ---------- 読みこみ ----------
  let IM = null, MESH = null, loading = null;
  function img(src) { return new Promise(ok => { const i = new Image(); i.decoding = 'async'; i.onload = () => { if (i.decode) i.decode().then(() => ok(i), () => ok(i)); else ok(i); }; i.onerror = () => ok(null); i.src = AP(src); }); }
  function load() {
    if (loading) return loading;
    loading = (async () => {
      const names = ['bg', 'hold', 'plate', 'btn', 'gun_c', 'gun_n', 'gun_m'].concat([1, 2, 3, 4, 5, 6, 7].map(c => 'uma' + c));
      let mesh = null;
      const [ims] = await Promise.all([Promise.all(names.map(n => img('tc_sh_' + n + '.webp'))),
        Promise.all([fetch(AP('tc_sh_gun.json')).then(r => (r.ok ? r.json() : null)), fetch(AP('tc_sh_gun.bin')).then(r => (r.ok ? r.arrayBuffer() : null))])
          .then(([m, b]) => { mesh = m && m.meta && b ? { meta: m.meta, buf: b } : null; }).catch(() => { mesh = null; })]);   // 第4.280版：形の 中身は .bin（base64 を やめた）
      if (ims.slice(0, 4).some(i => !i)) return false;   // 背景・保留・お皿・ボタンが ないと 遊べない（鉄砲・馬バレの 絵は なくても 動く）
      for (let i = FLASH.im.length; i < FLASH.n; i++) { try { FLASH.im.push(flashMake(4021 + i * 977, 0.3)); } catch (e) { break; } await new Promise(r => setTimeout(r, 0)); }      // 第4.281版：銃口の ほのおの 絵（横から：1まい ずつ 作って 間に 1コマ ゆずる）
      for (let i = FLASH.bu.length; i < 2; i++) { try { FLASH.bu.push(burstMake(7307 + i * 613)); } catch (e) { break; } await new Promise(r => setTimeout(r, 0)); }      // 正面から 見た ほのお（光の 花びら）
      try { if (!FLASH.st) FLASH.st = streakMake(); if (!FLASH.gw) FLASH.gw = glowMake(); if (!FLASH.sm) FLASH.sm = smokeMake(5113); } catch (e) { /* なくても 動く */ }      // 第4.282版：火の粉の すじ・銃口の 光の 玉・けむり（3D の 板に はる 絵）
      IM = {}; names.forEach((n, i) => { IM[n] = ims[i]; });
      MESH = mesh && mesh.meta && mesh.buf ? mesh : null;
      return true;
    })();
    loading.then(ok => { if (!ok) loading = null; });
    return loading;
  }
  const ready = () => !!IM;
  // ---------- 銃口の 火花（第4.281版）----------
  // まさちゃん 2026/12/12 20:21「射的抽選の撃った瞬間の火花の絵が安っぽいからもっとしっかりとリアルな火花にして！」
  //   前：やわらかい 光の 丸 ＋ オレンジの 平たい 三角 9本 ＋ 白い 丸（2コマ）・当たる 所に 白い 丸 7つ
  //   いま：①ほのおの 絵（読みこみで 3まい 作る：乱れた ほのおの 舌・前へ のびる 炎・白く 熱い 芯 → 黄 → オレンジ → 赤い ふち。1発ごとに 1まいを えらび、向き・大きさ・上下を 少し かえる）
  //         ②まわりを 照らす 光（加算・すぐ 消える）③火の粉（銃口から 前へ とびだす 光の すじ：速いほど 長い・空気で おそく なり 重さで 落ちる・白 → 黄 → オレンジ → 赤に 冷えて 消える）
  //         ④当たる 所（散弾の つぶごと）：小さな 光の 十字 ＋ はじける 短い すじ ＋ うすい 土けむり
  //   形は 撃った ときに 決める（コマごとに ちらつかない）。動きを へらす 設定では 前と 同じく 出さない（けむり だけ）
  // 第4.281版の 2（まさちゃん 2026/12/12 21:08「火花は銃口から出して！リアルにね！」＋見本の 画面）：
  //   前は ほのおも 火の粉も 画面の 一番 上（前の 紙）に 平たく 描いて いた ＝ 銃身の 先の 上に かぶさり、銃口より 手前（銃身の 横・上）から 出て 見えた。
  //   火の粉は 画面の 中で 横へ とんで いて（狙いの 方へ 遠ざからない）、鉄砲が はねた あとは 撃った ときの 場所（銃口の 下）から 出て いた
  //   ・ほのおは 鉄砲と 同じ 3D の 中（WebGL：gunDraw の flash3）：銃口の 少し 先から 銃身の 向きへ のびる 板（横から 見た ほのお）＋ 正面から 見た 光の 花びら。
  //     鉄砲と 深さを くらべる ＝ 銃身の 先の うしろに かくれて、銃口の むこうから 吹き出す。遠近も つく（遠くへ むかう ほのおは 短く 見える）
  //   ・火の粉は 3D の 中を とぶ（銃口から 銃身の 向きの 細い 円すいへ・空気で おそく なり 少し 落ちる）→ 画面に うつして 光の すじ（遠い ほど 細く 遅く 見える）。
  //     出る 瞬間の 銃口から 出る（鉄砲が はねても 銃口の 先から）
  const FLASH = { im: [], bu: [], st: null, gw: null, sm: null, n: 3, w: 208, h: 144, ox: 16 };      // ほのおの 絵（im：横から〈左の ox が 銃口・右へ のびる〉・bu：正面から・st：火の粉の すじ・gw：光の 玉・sm：けむり）
  function heat(I, D, o) {                // ほのおの 熱さ → 色（白 → 黄 → オレンジ → 赤）・すき通り
    let R, G, B;
    if (I > 1.1) { R = 255; G = 250; B = 236; }
    else if (I > 0.65) { const k = (I - 0.65) / 0.45; R = 255; G = 212 + 38 * k; B = 120 + 116 * k; }
    else if (I > 0.32) { const k = (I - 0.32) / 0.33; R = 255; G = 138 + 74 * k; B = 42 + 78 * k; }
    else { const k = I / 0.32; R = 150 + 105 * k; G = 38 + 100 * k; B = 10 + 32 * k; }
    const A = Math.min(1, Math.max(0, (I - 0.015) / 0.42)); D[o] = R; D[o + 1] = G; D[o + 2] = B; D[o + 3] = Math.round(A * A * 255);
  }
  function noiseOf(r) {                   // なめらかな 乱れ（64×64 の 格子の 値を まぜる）
    const V = new Float32Array(64 * 64); for (let i = 0; i < V.length; i++) V[i] = r();
    return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), X = xi & 63, Y = yi & 63, X1 = (X + 1) & 63, Y1 = (Y + 1) & 63;
      const p = V[Y * 64 + X], q = V[Y * 64 + X1], s_ = V[Y1 * 64 + X], t_ = V[Y1 * 64 + X1]; return p + (q - p) * u + (s_ + (t_ - s_) * u - p - (q - p) * u) * v; };
  }
  function flashMake(seed, lk) {            // lk：横に ひらく 舌の 強さ（第4.281版の 2：3D の 板では 0.3）
    const { w, h, ox } = FLASH, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d'), id = g.createImageData(w, h), D = id.data;
    let a = seed >>> 0; const r = () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; };
    const N = noiseOf(r);
    const lobes = [], nl = 5 + Math.floor(r() * 3);
    for (let i = 0; i < nl; i++) { const k = nl > 1 ? i / (nl - 1) * 2 - 1 : 0; lobes.push({ th: k * (0.75 + r() * 0.4) + (r() - 0.5) * 0.22, L: 0.2 + r() * 0.26 + (1 - Math.abs(k)) * 0.12, wd: 0.09 + r() * 0.08 }); }
    const S_ = w - ox, cy = h / 2;
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
      const x = (px - ox) / S_, y = (py - cy) / S_; if (x < -0.07) continue;
      const rr = Math.sqrt(x * x + y * y), th = Math.atan2(y, x), xf = Math.max(0, x);
      const wid = 0.03 + 0.17 * xf + 0.25 * xf * xf, plume = Math.exp(-(y * y) / (wid * wid)) * Math.exp(-xf / 0.36) * (x > -0.015 ? 1 : 0.4);      // 前へ のびる 炎（先へ 行くほど ひろがって うすく）
      let lobe = 0; for (const q of lobes) { const d = th - q.th, k = Math.exp(-(d * d) / (q.wd * q.wd)) * Math.exp(-rr / q.L); if (k > lobe) lobe = k; }      // 横に ひらく ほのおの 舌
      const n = N(x * 11 + 2.3, y * 11 + 5.1) * 0.55 + N(x * 26 + 9.7, y * 26 + 1.3) * 0.3 + N(x * 55, y * 55) * 0.15, tq = 0.35 + 1.05 * n;      // 乱れ（炎の ぎざぎざ）
      const core = Math.exp(-(rr * rr) / 0.0028) * 1.6 + Math.exp(-(rr * rr) / 0.012) * 0.5;
      let I = (plume * 1.3 + lobe * (lk == null ? 1 : lk)) * tq + core; I = Math.max(0, I - 0.08) * Math.min(1, (w - 2 - px) / 14) * Math.min(1, Math.min(py - 1, h - 2 - py) / 10);      // 絵の ふちで 切れない ように
      heat(Math.max(0, I), D, (py * w + px) * 4);
    }
    g.putImageData(id, 0, 0); return cv;
  }
  function burstMake(seed) {                // 正面（銃口の うしろ）から 見た ほのお：まん中の 熱い 光 ＋ 乱れた 光の 花びら
    const n = 160, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const g = cv.getContext('2d'), id = g.createImageData(n, n), D = id.data;
    let a = seed >>> 0; const r = () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; };
    const N = noiseOf(r), pet = [], np = 6 + Math.floor(r() * 4);
    for (let i = 0; i < np; i++) pet.push({ th: i / np * TAU + (r() - 0.5) * 0.6, L: 0.2 + r() * 0.22, wd: 0.15 + r() * 0.13 });
    for (let py = 0; py < n; py++) for (let px = 0; px < n; px++) {
      const x = (px - n / 2 + 0.5) / (n / 2), y = (py - n / 2 + 0.5) / (n / 2), rr = Math.sqrt(x * x + y * y), th = Math.atan2(y, x);
      let pl = 0; for (const q of pet) { let d = th - q.th; d = Math.atan2(Math.sin(d), Math.cos(d)); const k = Math.exp(-(d * d) / (q.wd * q.wd)) * Math.exp(-rr / q.L); if (k > pl) pl = k; }
      const nz = N(x * 7 + 3.1, y * 7 + 8.3) * 0.6 + N(x * 17 + 1.7, y * 17 + 4.9) * 0.4, tq = 0.4 + 1.0 * nz;
      const core = Math.exp(-(rr * rr) / 0.01) * 1.6 + Math.exp(-(rr * rr) / 0.05) * 0.5;
      const I = Math.max(0, (pl * 1.15 * tq + core) - 0.06) * Math.min(1, Math.max(0, (0.98 - rr) / 0.2));
      heat(I, D, (py * n + px) * 4);
    }
    g.putImageData(id, 0, 0); return cv;
  }
  function streakMake() {                  // 火の粉の すじ（横 64：左が しっぽ・右が 頭／たて 32：まん中が 熱い 芯・まわりに うすい 光）
    const w = 64, h = 32, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d'), id = g.createImageData(w, h), D = id.data;
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
      const u = (px + 0.5) / w, v = Math.abs((py + 0.5) / h - 0.5) * 2, al = Math.min(1, u / 0.2) * Math.min(1, (1 - u) / 0.12) * (0.35 + 0.65 * u);
      const core = Math.exp(-(v * v) / 0.1), halo = 0.28 * Math.exp(-(v * v) / 0.4), o = (py * w + px) * 4;
      D[o] = 255; D[o + 1] = 255; D[o + 2] = Math.round(255 * (0.8 + 0.2 * core)); D[o + 3] = Math.round(255 * Math.min(1, (core + halo) * al) * Math.min(1, (1 - v) / 0.1));
    }
    g.putImageData(id, 0, 0); return cv;
  }
  function glowMake() {                    // 銃口の 光の 玉（まん中が 白く まわりへ オレンジに うすれる）
    const n = 64, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const g = cv.getContext('2d'), id = g.createImageData(n, n), D = id.data;
    for (let py = 0; py < n; py++) for (let px = 0; px < n; px++) {
      const x = (px - n / 2 + 0.5) / (n / 2), y = (py - n / 2 + 0.5) / (n / 2), rr = Math.sqrt(x * x + y * y);
      heat(Math.max(0, (Math.exp(-(rr * rr) / 0.02) * 1.5 + Math.exp(-(rr * rr) / 0.12) * 0.62) * Math.min(1, Math.max(0, (1 - rr) / 0.25))), D, (py * n + px) * 4);
    }
    g.putImageData(id, 0, 0); return cv;
  }
  function smokeMake(seed) {               // けむりの 玉（ふちが ふわっと 乱れる）
    const n = 64, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const g = cv.getContext('2d'), id = g.createImageData(n, n), D = id.data;
    let a = seed >>> 0; const r = () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; };
    const N = noiseOf(r);
    for (let py = 0; py < n; py++) for (let px = 0; px < n; px++) {
      const x = (px - n / 2 + 0.5) / (n / 2), y = (py - n / 2 + 0.5) / (n / 2), rr = Math.sqrt(x * x + y * y), o = (py * n + px) * 4;
      const nz = N(x * 4 + 7.7, y * 4 + 2.2) * 0.65 + N(x * 9 + 1.1, y * 9 + 6.6) * 0.35, k = Math.max(0, 1 - rr / (0.62 + 0.38 * nz));
      D[o] = 240; D[o + 1] = 236; D[o + 2] = 228; D[o + 3] = Math.round(255 * Math.min(1, k * k * (3 - 2 * k) * (0.7 + 0.5 * nz)));
    }
    g.putImageData(id, 0, 0); return cv;
  }
  function flashShot() {                 // 1発の 火花の 形（撃った ときに 決める）：火の粉は 銃口から 銃身の 向きの 円すいへ（th：銃身から の 角度・ph：まわりの 向き・v：3D の 速さ）
    const em = [];
    for (let i = 0; i < 34; i++) { const wide = rnd() < 0.18;      // 前へ 集まる（ときどき 少し ひろがる）
      em.push({ th: Math.abs(rnd() + rnd() + rnd() - 1.5) * (wide ? 0.5 : 0.17), ph: rnd() * TAU, v: (wide ? 4 : 6) + rnd() * 9, drag: 2.6 + rnd() * 3, life: 0.1 + rnd() * 0.26, sz: 1.2 + rnd() * 2.2, d0: rnd() * 0.03 }); }
    for (let i = 0; i < 7; i++) em.push({ th: rnd() * 0.28, ph: rnd() * TAU, v: 2 + rnd() * 2.4, drag: 1.8 + rnd(), life: 0.3 + rnd() * 0.3, sz: 2.2 + rnd() * 1.5, d0: 0.01 + rnd() * 0.04, slow: true });      // 燃えのこりの 大きな 火の粉（ゆっくり）
    return { fv: Math.floor(rnd() * 3), bv: Math.floor(rnd() * 2), br: rnd() * TAU, fs: 0.9 + rnd() * 0.22, fy: rnd() < 0.5 ? -1 : 1, em };
  }

  // ---------- 3D の 鉄砲（WebGL：見本と 同じ） ----------
  const GUN = { gl: null, ok: false };
  const FOV = 55 * Math.PI / 180, GS = 0.56, B0 = [0.24, -0.40, -0.40], KX = 0.18, BUTT = [0.95, -0.05, 0], BORE_Y = 0.13, FAR = 25;
  const v3 = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    nrm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } };
  const mat3v = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
  function aimDir(ax, ay) { const x = ax / W * 2 - 1, y = 1 - ay / H * 2, t = Math.tan(FOV / 2); return v3.nrm([x * t * W / H, y * t, -1]); }
  function pose(ax, ay, kick) {                        // 肩（台じり）を 中心に 銃身を 狙いへ 向ける ＋ 反動（上へ はねて うしろへ）
    const nx = ax / W * 2 - 1, B = v3.add(B0, [-KX * Math.max(0, nx), 0, 0]);
    const T0 = v3.mul(aimDir(ax, ay), FAR), f = v3.nrm(v3.sub(T0, v3.add(B, [0, (BORE_Y - BUTT[1]) * GS, 0])));
    let u = [0, 1, 0]; u = v3.nrm(v3.sub(u, v3.mul(f, v3.dot(u, f)))); const r = v3.cross(f, u);
    let R = [-f[0], -f[1], -f[2], u[0], u[1], u[2], -r[0], -r[1], -r[2]];
    let t = v3.sub(B, v3.mul(mat3v(R, BUTT), GS));
    if (kick > 0) {
      const ph = 8 * Math.PI / 180 * kick, c = Math.cos(ph), s = Math.sin(ph), a = r;
      const Q = [c + a[0] * a[0] * (1 - c), a[1] * a[0] * (1 - c) + a[2] * s, a[2] * a[0] * (1 - c) - a[1] * s,
        a[0] * a[1] * (1 - c) - a[2] * s, c + a[1] * a[1] * (1 - c), a[2] * a[1] * (1 - c) + a[0] * s,
        a[0] * a[2] * (1 - c) + a[1] * s, a[1] * a[2] * (1 - c) - a[0] * s, c + a[2] * a[2] * (1 - c)];
      const col = i => mat3v(Q, [R[i * 3], R[i * 3 + 1], R[i * 3 + 2]]);
      R = [...col(0), ...col(1), ...col(2)];
      t = v3.sub(v3.add(mat3v(Q, v3.sub(t, B)), B), v3.mul(f, 0.07 * kick));
    }
    return { R, t };
  }
  const world = (P, p) => v3.add(v3.mul(mat3v(P.R, p), GS), P.t);
  const FVS = 'attribute vec3 aP;attribute vec2 aU;uniform mat4 uVP;varying vec2 vU;void main(){vU=aU;gl_Position=uVP*vec4(aP,1.0);}';      // 第4.281版：銃口の ほのお（3D の 板）
  const FFS = 'precision mediump float;varying vec2 vU;uniform sampler2D uT;uniform float uA;uniform vec3 uK;void main(){vec4 c=texture2D(uT,vU);gl_FragColor=vec4(c.rgb*uK*c.a,c.a)*uA;}';      // uK：色（火の粉の 色の うつり）
  const CORNER = [-1, -1, 0, 1, -1, 1, 0, 0, 1, -1, 1, 1, 1, 1, 1, 0];      // 板の 4すみ（u 向きの 符号・v 向きの 符号・絵の u・絵の v）
  function project(w) { const t = Math.tan(FOV / 2), asp = W / H; return [(w[0] / -w[2] / (t * asp) + 1) / 2 * W, (1 - w[1] / -w[2] / t) / 2 * H]; }
  const GVS = 'attribute vec3 aP;attribute vec2 aU;uniform mat4 uVP;uniform mat4 uM;uniform vec3 uQo,uQs;varying vec2 vU;varying vec3 vW;'
    + 'void main(){vec4 w=uM*vec4(uQo+aP*uQs,1.0);vW=w.xyz;vU=aU;gl_Position=uVP*w;}';
  const GFS = 'precision highp float;varying vec2 vU;varying vec3 vW;uniform sampler2D uC,uNm,uMr;uniform mat3 uR;'
    + 'uniform vec3 uL0,uC0,uL1,uC1,uL2,uC2,uEnvLo,uEnvHi,uAmbLo,uAmbHi,uFp;uniform float uTone,uFk;'
    + 'vec3 toLin(vec3 c){return pow(c,vec3(2.2));}'
    + 'vec3 lit(vec3 L,vec3 C,vec3 n,vec3 V,vec3 dif,vec3 F0,float sh){float nl=max(dot(n,L),0.0);vec3 H=normalize(L+V);float nh=max(dot(n,H),0.0);vec3 F=F0+(1.0-F0)*pow(1.0-max(dot(H,V),0.0),5.0);return C*(dif*nl/3.14159+F*pow(nh,sh)*(sh+8.0)/25.1327*nl);}'
    + 'void main(){vec3 base=toLin(texture2D(uC,vU).rgb);vec3 n=normalize(uR*(texture2D(uNm,vU).xyz*2.0-1.0));'
    + 'vec3 mr=texture2D(uMr,vU).rgb;float rough=clamp(mr.g,0.08,1.0),metal=clamp(mr.b,0.0,1.0);'
    + 'vec3 V=normalize(-vW);vec3 dif=base*(1.0-metal);vec3 F0=mix(vec3(0.04),base,metal);float sh=2.0/(rough*rough*rough*rough+0.002)-2.0;'
    + 'vec3 col=lit(uL0,uC0,n,V,dif,F0,sh)+lit(uL1,uC1,n,V,dif,F0,sh)+lit(uL2,uC2,n,V,dif,F0,sh);'
    + 'vec3 Lf=uFp-vW;float df=length(Lf);col+=lit(Lf/df,vec3(3.2,1.8,0.62)*uFk/(1.0+df*df*6.0),n,V,dif,F0,sh);'
    + 'vec3 Rv=reflect(-V,n);float up=Rv.y*0.5+0.5;vec3 env=mix(uEnvLo,uEnvHi,smoothstep(0.3,0.95,up));'
    + 'vec3 Fe=F0+(1.0-F0)*pow(1.0-max(dot(n,V),0.0),5.0)*(1.0-rough);vec3 amb=mix(uAmbLo,uAmbHi,n.y*0.5+0.5);'
    + 'col+=dif*amb+Fe*env*mix(0.3,1.0,metal)*(1.0-rough*0.6);col=col/(1.0+col*uTone);gl_FragColor=vec4(pow(col,vec3(1.0/2.2)),1.0);}';
  function gunInit() {
    GUN.ok = false;
    const D = MESH; if (!D || !IM.gun_c || !IM.gun_n || !IM.gun_m || !cvG) return;
    const gl = cvG.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true }); if (!gl) return;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, GVS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, GFS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    const bin = D.buf, L = D.meta.layout;
    const buf = (type, data) => { const b = gl.createBuffer(); gl.bindBuffer(type, b); gl.bufferData(type, data, gl.STATIC_DRAW); return b; };
    const U = {}; ['uVP', 'uM', 'uQo', 'uQs', 'uC', 'uNm', 'uMr', 'uR', 'uL0', 'uC0', 'uL1', 'uC1', 'uL2', 'uC2', 'uEnvLo', 'uEnvHi', 'uAmbLo', 'uAmbHi', 'uTone', 'uFp', 'uFk'].forEach(n => { U[n] = gl.getUniformLocation(pr, n); });
    const tex = im => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t; };
    Object.assign(GUN, { gl, pr, U, A: { aP: gl.getAttribLocation(pr, 'aP'), aU: gl.getAttribLocation(pr, 'aU') },
      pos: buf(gl.ARRAY_BUFFER, new Uint16Array(bin, L.pos[0], D.meta.v * 3)), uv: buf(gl.ARRAY_BUFFER, new Uint16Array(bin, L.uv[0], D.meta.v * 2)),
      idx: buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(bin, L.idx[0], D.meta.i)), n: D.meta.i, meta: D.meta,
      tc: tex(IM.gun_c), tn: tex(IM.gun_n), tm: tex(IM.gun_m), ok: true });
    try {                                            // 第4.281版：銃口の ほのお（なくても 鉄砲は 動く）
      const fp = gl.createProgram(); gl.attachShader(fp, sh(gl.VERTEX_SHADER, FVS)); gl.attachShader(fp, sh(gl.FRAGMENT_SHADER, FFS)); gl.linkProgram(fp);
      if (!gl.getProgramParameter(fp, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(fp));
      const ftex = cv => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
      const fq = new Float32Array(20), fbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, fbuf); gl.bufferData(gl.ARRAY_BUFFER, fq, gl.DYNAMIC_DRAW);
      Object.assign(GUN, { fp, fA: { aP: gl.getAttribLocation(fp, 'aP'), aU: gl.getAttribLocation(fp, 'aU') }, fU: { uVP: gl.getUniformLocation(fp, 'uVP'), uT: gl.getUniformLocation(fp, 'uT'), uA: gl.getUniformLocation(fp, 'uA'), uK: gl.getUniformLocation(fp, 'uK') },
        fq, fbuf, ft: FLASH.im.map(ftex), fb: FLASH.bu.map(ftex), fs: FLASH.st ? ftex(FLASH.st) : null, fg: FLASH.gw ? ftex(FLASH.gw) : null, fm: FLASH.sm ? ftex(FLASH.sm) : null });
    } catch (e) { GUN.fp = null; }
  }
  const PX1 = 2 * Math.tan(FOV / 2) / H, WHITE3 = [1, 1, 1];      // PX1：奥行き 1 の ところで 画面の 1 が 3D で どれだけか
  function sparkCol(f) {                  // 火の粉の 色（白 → 黄 → オレンジ → 赤：冷えて いく）
    const mix = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
    return f < 0.2 ? mix([1, 0.98, 0.9], [1, 0.86, 0.52], f / 0.2) : f < 0.55 ? mix([1, 0.86, 0.52], [1, 0.6, 0.24], (f - 0.2) / 0.35) : mix([1, 0.6, 0.24], [0.85, 0.28, 0.1], Math.min(1, (f - 0.55) / 0.45));
  }
  function fxBegin(gl, G, VP) {          // 3D の 板を 描く 準備（深さは くらべる・書かない／色は 重ねる）→ 板を 描く 関数
    gl.useProgram(G.fp); gl.uniformMatrix4fv(G.fU.uVP, false, VP); gl.uniform1i(G.fU.uT, 0); gl.activeTexture(gl.TEXTURE0);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ARRAY_BUFFER, G.fbuf); gl.enableVertexAttribArray(G.fA.aP); gl.enableVertexAttribArray(G.fA.aU);
    gl.vertexAttribPointer(G.fA.aP, 3, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(G.fA.aU, 2, gl.FLOAT, false, 20, 12);
    const Q = G.fq;
    return (c, a, b, tex, al, k) => {      // まん中 c・u 向きの 半分 a・v 向きの 半分 b・色 k
      for (let i = 0; i < 4; i++) { const su = CORNER[i * 4], sv = CORNER[i * 4 + 1], o = i * 5;
        Q[o] = c[0] + a[0] * su + b[0] * sv; Q[o + 1] = c[1] + a[1] * su + b[1] * sv; Q[o + 2] = c[2] + a[2] * su + b[2] * sv; Q[o + 3] = CORNER[i * 4 + 2]; Q[o + 4] = CORNER[i * 4 + 3]; }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, Q); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1f(G.fU.uA, al); gl.uniform3fv(G.fU.uK, k || WHITE3); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  }
  function fxEnd(gl, G) { gl.depthMask(true); gl.disable(gl.BLEND); gl.disableVertexAttribArray(G.fA.aP); gl.disableVertexAttribArray(G.fA.aU); }
  function smoke3(gl, G, VP, M, F, u) {      // けむり（3D：銃口の 先に わいて 前へ 流れ 上へ のぼる・銃身の 先の うしろは かくれる）
    if (!G.fp || !G.fm || u < 0 || u >= 0.75) return;
    const quad = fxBegin(gl, G, VP), V = v3.nrm(M), R0 = v3.nrm(v3.cross(V, [0, 1, 0])), U0 = v3.cross(R0, V);
    for (let j = 3; j >= 0; j--) {                 // 遠い 玉から
      const c = v3.add(v3.add(M, v3.mul(F, 0.05 + 0.34 * u * (1 + j * 0.4))), [0, 0.11 * u * (1 + j * 0.3), 0]), r = 0.032 + 0.16 * u * (0.7 + j * 0.25), a = 0.6 * Math.max(0, 1 - u / 0.7) * (1 - j * 0.15);
      const an = j * 1.3 + u * 0.7, ca = Math.cos(an), sa = Math.sin(an);
      quad(c, v3.mul(v3.add(v3.mul(R0, ca), v3.mul(U0, sa)), r), v3.mul(v3.sub(v3.mul(U0, ca), v3.mul(R0, sa)), r), G.fm, a);
    }
    fxEnd(gl, G);
  }
  function flash3(gl, G, VP, M, F, sh, u) {      // 銃口の ほのお・光・火の粉（3D・鉄砲と 深さを くらべる：銃身の 先の うしろに かくれて 銃口の むこうから 吹き出す）。M＝銃口・F＝銃身の 向き（どちらも 鉄砲の 3D の 座標）
    if (!G.fp) return;
    const I = u < 0.017 ? 1 : Math.pow(Math.max(0, 1 - (u - 0.017) / 0.05), 2);
    const ft = G.ft.length ? G.ft[sh.fv % G.ft.length] : null, fb = G.fb.length ? G.fb[sh.bv % G.fb.length] : null;
    const quad = fxBegin(gl, G, VP), V = v3.nrm(M), R0 = v3.nrm(v3.cross(V, [0, 1, 0])), U0 = v3.cross(R0, V);
    if (I > 0.003) {
      if (G.fg) { const hg = 0.17 * sh.fs * (0.85 + 0.3 * (1 - I)); quad(v3.add(M, v3.mul(F, 0.07)), v3.mul(R0, hg), v3.mul(U0, hg), G.fg, Math.min(1, I * 1.2)); }      // 光の 玉（銃口の すぐ 先：銃身の 先が その前に 黒く うかぶ）
      const Sd = v3.cross(F, V), sl = Math.hypot(Sd[0], Sd[1], Sd[2]);
      if (ft && sl > 0.05) {                       // 横から 見た ほのお：銃身の 向きに のびる 板（見る 向きに 面を 向ける）
        const S_ = v3.mul(Sd, 1 / sl), L = 0.95 * sh.fs * (1 + 0.15 * (1 - I)), back = L * FLASH.ox / (FLASH.w - FLASH.ox), hw = L * (FLASH.h / 2) / (FLASH.w - FLASH.ox) * (1 + 0.1 * (1 - I)) * sh.fy;
        quad(v3.add(v3.add(M, v3.mul(F, (L - back) / 2)), v3.mul(V, 0.03)), v3.mul(F, (L + back) / 2), v3.mul(S_, hw), ft, Math.min(1, I * 1.25));      // 板は 少し 奥へ（銃身の まん中を 通る 板が 下の 銃身の ふちに のらない）
      }
      if (fb) {                                     // 正面から 見た ほのお（光の 花びら：こちらを 向く 板・銃口の 少し 先）
        const c = Math.cos(sh.br), s_ = Math.sin(sh.br), hb = 0.26 * sh.fs * (0.9 + 0.25 * (1 - I));
        const ax = v3.add(v3.mul(R0, c), v3.mul(U0, s_)), ay = v3.sub(v3.mul(U0, c), v3.mul(R0, s_));
        quad(v3.add(M, v3.mul(F, 0.1)), v3.mul(ax, hb), v3.mul(ay, hb), fb, Math.min(1, I * 1.3));
        quad(v3.add(M, v3.mul(F, 0.05)), v3.mul(ay, 0.11 * sh.fs), v3.mul(ax, -0.11 * sh.fs), fb, Math.min(1, I * 1.6));      // 熱い 芯（銃口の すぐ 先：銃身の 先の かげから のぞく）
      }
    }
    if (G.fs) {                                     // 火の粉：銃口から 銃身の 向きの 円すいへ とぶ 光の すじ（3D：出た ばかりは 銃身の 先の かげ → 銃口の むこうから 出て くる）
      const A1 = v3.nrm(v3.cross(F, [0, 1, 0])), A2 = v3.cross(A1, F);
      for (const e of sh.em) {
        const q = u - e.d0; if (q < 0 || q >= e.life) continue;
        if (!e.o) { const tn = Math.tan(e.th), c = Math.cos(e.ph) * tn, s_ = Math.sin(e.ph) * tn; e.o = M.slice(); e.dir = v3.nrm([F[0] + A1[0] * c + A2[0] * s_, F[1] + A1[1] * c + A2[1] * s_, F[2] + A1[2] * c + A2[2] * s_]); }      // 出る 瞬間の 銃口と 向き
        const at = tt => { const d = e.v / e.drag * (1 - Math.exp(-e.drag * tt)); return [e.o[0] + e.dir[0] * d, e.o[1] + e.dir[1] * d - (e.slow ? 1.1 : 2.2) * tt * tt, e.o[2] + e.dir[2] * d]; };
        const w1 = at(q), w0 = at(Math.max(0, q - (e.slow ? 0.022 : 0.013))); if (w1[2] > -0.1 || w0[2] > -0.1) continue;      // 前の 位置 → 今の 位置（動きの ぶれ）
        const f = q / e.life, fl = 0.82 + 0.18 * Math.sin(e.v * 7 + q * 90); let al = (f < 0.03 ? f / 0.03 : 1) * (1 - f) * fl;
        const zc = -(w0[2] + w1[2]) / 2; let wpx = e.sz * 4 * Math.min(2, 1.35 / zc); if (wpx < 4.5) { al *= wpx / 4.5; wpx = 4.5; }      // 太さ（画面で 4.5 より 細くは しない：かわりに うすく）
        const hw = wpx / 2 * zc * PX1, d = v3.sub(w1, w0), dl = Math.hypot(d[0], d[1], d[2]), mid = v3.mul(v3.add(w0, w1), 0.5);
        const dn = dl > 1e-6 ? v3.mul(d, 1 / dl) : e.dir; let sd = v3.cross(dn, v3.nrm(mid)); const sl = Math.hypot(sd[0], sd[1], sd[2]); sd = sl > 1e-4 ? v3.mul(sd, 1 / sl) : R0;      // すじの 横（こちらに 面を 向ける）
        quad(mid, v3.mul(dn, dl / 2 + hw), v3.mul(sd, hw), G.fs, Math.min(1, al), sparkCol(f));
      }
    }
    fxEnd(gl, G);
  }

  function gunFree() {                                 // 閉じた とき：GPU の メモリを すぐ 返す
    const G = GUN; GUN.ok = false;
    try { if (G.gl) { const x = G.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } } catch (e) { /* なし */ }
    G.gl = null;
  }
  function gunDraw(ax, ay, kick, fk, sh, tn) {
    const G = GUN; if (!G.ok || !G.gl || G.gl.isContextLost()) return null;
    const gl = G.gl, P = pose(ax, ay, kick), m = G.meta, s = m.norm_s, o = m.norm_off;
    gl.viewport(0, 0, cvG.width, cvG.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
    gl.useProgram(G.pr);
    const t = 1 / Math.tan(FOV / 2), asp = W / H, n = 0.05, f = 50;
    const VP = G.vp || (G.vp = new Float32Array(16)); VP.set([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); gl.uniformMatrix4fv(G.U.uVP, false, VP);
    const R = P.R, k = GS / s;
    const ot = v3.add(mat3v(R, v3.mul(o, GS)), P.t);
    gl.uniformMatrix4fv(G.U.uM, false, new Float32Array([R[0] * k, R[1] * k, R[2] * k, 0, R[3] * k, R[4] * k, R[5] * k, 0, R[6] * k, R[7] * k, R[8] * k, 0, ot[0], ot[1], ot[2], 1]));
    gl.uniformMatrix3fv(G.U.uR, false, new Float32Array(R));
    gl.uniform3fv(G.U.uQo, m.qo); gl.uniform3fv(G.U.uQs, m.qs);
    gl.uniform3fv(G.U.uL0, v3.nrm([0.35, 0.85, 0.45])); gl.uniform3fv(G.U.uC0, [2.5, 2.3, 2.0]);
    gl.uniform3fv(G.U.uL1, v3.nrm([-0.6, 0.25, 0.7])); gl.uniform3fv(G.U.uC1, [0.55, 0.62, 0.8]);
    gl.uniform3fv(G.U.uL2, v3.nrm([-0.3, 0.6, -0.9])); gl.uniform3fv(G.U.uC2, [1.0, 0.85, 0.6]);
    gl.uniform3fv(G.U.uEnvLo, [0.22, 0.2, 0.16]); gl.uniform3fv(G.U.uEnvHi, [0.85, 0.9, 1.0]); gl.uniform3fv(G.U.uAmbLo, [0.16, 0.13, 0.1]); gl.uniform3fv(G.U.uAmbHi, [0.5, 0.56, 0.68]);
    gl.uniform1f(G.U.uTone, 0.3);
    const muz = world(P, [-1.3, BORE_Y + 0.04, 0]); gl.uniform3fv(G.U.uFp, muz); gl.uniform1f(G.U.uFk, fk);      // 第4.282版：ほのおの 光は 銃口の 先から（銃口の 面に 近すぎると 白い 点に なる）
    [[G.tc, 'uC'], [G.tn, 'uNm'], [G.tm, 'uMr']].forEach(([tx, nm], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx); gl.uniform1i(G.U[nm], i); });
    gl.bindBuffer(gl.ARRAY_BUFFER, G.pos); gl.enableVertexAttribArray(G.A.aP); gl.vertexAttribPointer(G.A.aP, 3, gl.UNSIGNED_SHORT, true, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, G.uv); gl.enableVertexAttribArray(G.A.aU); gl.vertexAttribPointer(G.A.aU, 2, gl.UNSIGNED_SHORT, true, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.idx); gl.drawElements(gl.TRIANGLES, G.n, gl.UNSIGNED_SHORT, 0);
    const rec = world(P, [0.15, BORE_Y, 0]), m3 = world(P, [-0.955, BORE_Y, 0]), f3 = v3.nrm(v3.sub(world(P, [-1.955, BORE_Y, 0]), m3));      // 第4.281版：銃口（銃身の 先の 面）と 銃身の 向き（3D）
    const shot = S && S.fxShot; if (shot) smoke3(gl, G, VP, m3, f3, tn - shot.t0);      // 第4.282版：けむりも 3D（銃身の 先の 上に 白い 玉を 置かない）
    if (sh && sh.em) flash3(gl, G, VP, m3, f3, sh, tn - sh.t0);
    return { muz: project(m3), rec: project(rec), m3, f3, glo: project(v3.add(m3, v3.mul(f3, 0.1))) };      // glo：まぶしさの まん中（銃口の 少し 先）
  }

  // ---------- 状態 ----------
  let S = null, API = null, stageEl = null, cvB = null, cvG = null, cvF = null, gB = null, gF = null, K = 1, raf = 0, lastNow = 0, done = null;
  const T = { log: [], manual: false, speed: 1, rnd: Math.random };      // テスト・見本 用（T.rnd：お皿の とび方の 乱数）
  const rnd = () => T.rnd();
  const later = (dt, fn) => { S.sched.push({ t: S.t + dt, fn }); };
  const wait = dt => new Promise(ok => later(dt, ok));
  const se = (name, gain) => { T.log.push(name); if (T.log.length > 200) T.log.splice(0, 100); try { if (API && API.se) API.se(name, gain); } catch (e) { /* なし */ } };
  const canMore = () => !!S && S.holds.length < MAX_HOLD && API.stock() >= 1 && API.left() >= 1;
  function newRound() {
    Object.assign(S, { phase: 'play', rUsed: 0, holds: [], plates: [], shards: [], fx: [], sparks: [], waveT: 0.5, aim: [526, 760], gunAim: [526, 760], shotT: -9, cool: 0, ended: false, endT: null,
      lockT: null, sum: 0, tk: 0, ct: 0, pop: null, cue: null, roundT: S.t, fxShot: null });
    peekNext(); S.bigM = S.bigT;                         // 第4.287版：はじめの 波から 予告の 大きさ
    if (!canMore()) { S.ended = true; S.endT = S.t; later(0.6, toWait); }
  }
  // 次に 当てた ときの 色を 聞く（当てられる 間 だけ：トークン・保留の あき・抽選の 上限）→ お皿の 大きさの 目当て（S.bigT）
  function peekNext() {
    S.nextC = 0;
    if (canMore() && API && API.peek) { try { S.nextC = Math.max(0, Math.min(7, +API.peek() || 0)); } catch (e) { S.nextC = 0; } }
    S.bigT = BIGP[S.nextC] || 1;
  }
  function launchWave() {
    const left = rnd() < 0.5, n = 3, big = S.bigT || 1; let t0 = 0;
    for (let i = 0; i < n; i++) {
      t0 += i ? 0.22 + rnd() * 0.35 : 0;
      const y0 = 820 + rnd() * 330; let peak = 430 + rnd() * 300;
      if (big > 1) peak = Math.max(peak, 352 + PLATE_R * 1.12 * big * 0.9);      // 大きい お皿は 上の 保留の 板（下の はし 350）に 大きく かからない 高さまで
      const g = 520, vy = -Math.sqrt(2 * g * Math.max(60, y0 - peak));
      const tf = (-vy + Math.sqrt(vy * vy + 2 * g * (y0 - 300 > 0 ? 200 : 100))) / g;
      const dist = W * (0.75 + rnd() * 0.45), vx = (left ? 1 : -1) * dist / Math.max(2.3, Math.min(3.6, tf * 0.95));
      const sc0 = 0.82 + rnd() * 0.3, m = PLATE_R * sc0 * Math.max(big, S.bigM || 1) * 1.2;      // sc0＝もとの 大きさ（毎コマ sc＝sc0 × 予告の 倍）
      S.plates.push({ x: left ? -m : W + m, y: y0, vx, vy, g, sc0, sc: sc0 * (S.bigM || 1), big, spin: (rnd() < 0.5 ? -1 : 1) * (1.1 + rnd() * 0.7), ph: rnd(), wait: t0, alive: true, in: false, tilt: (rnd() - 0.5) * 0.25 });
    }
  }
  const locked = () => !!S && S.lockT != null && S.t < S.lockT;      // 激馬熱馬の プチュンの 間は 撃てない
  const canFire = () => !!S && S.phase === 'play' && !S.ended && S.cool <= 0 && !locked() && !S.hold;
  function fire() {
    if (!canFire()) return false;
    S.cool = COOL; S.shotT = S.t; S.press.fire = S.t; se('sh_shot', 0.9);
    S.fxShot = Object.assign({ t0: S.t, aim: S.aim.slice() }, flashShot());      // 第4.281版：火花の 形も 撃った ときに 決める
    for (let i = 0; i < 7; i++) { const a = rnd() * TAU, rr = Math.sqrt(rnd()) * SPREAD * 0.85, d0 = 0.012 + rnd() * 0.03, rot = rnd() * TAU;
      S.sparks.push({ x: S.aim[0] + Math.cos(a) * rr, y: S.aim[1] + Math.sin(a) * rr, t0: S.t + d0, rot, st: [0, 1, 2, 3].map(j => ({ a: rot + j * 1.7 + rnd() * 0.8, v: 260 + rnd() * 380, life: 0.08 + rnd() * 0.1 })) }); }      // 当たる 所（つぶごとに 少し おくれて）
    const hits = S.plates.filter(p => p.alive && p.wait <= 0 && Math.hypot(p.x - S.aim[0], p.y - S.aim[1]) < SPREAD + PLATE_R * p.sc * 0.35)
      .sort((a, b) => Math.hypot(a.x - S.aim[0], a.y - S.aim[1]) - Math.hypot(b.x - S.aim[0], b.y - S.aim[1]));
    hits.forEach((p, i) => { p.alive = false; later(0.03 + i * 0.12, () => hitPlate(p)); });
    return true;
  }
  function hitPlate(p) {
    breakPlate(p);
    if (!S || S.ended || !canMore()) return;
    let r = null; try { r = API.drop(); } catch (e) { r = null; }
    if (!r || !r.ok) { finishShots(); return; }
    S.used += 1; S.rUsed = (S.rUsed || 0) + 1;
    if (r.z && r.c) win(r.z, r.c);
    peekNext();                                        // 第4.287版：次の 色を 聞き直す（飛んで いる お皿も その 大きさへ）
    if (!canMore()) finishShots();
  }
  function breakPlate(p) {
    se('sh_break', 0.8);
    const f = Math.floor(p.ph * 24) % 24, N = 8, base = rnd() * TAU;
    for (let i = 0; i < N; i++) {
      const a0 = base + i * TAU / N, a1 = a0 + TAU / N, mid = (a0 + a1) / 2, sp = 260 + rnd() * 260;
      S.shards.push({ x: p.x, y: p.y, vx: Math.cos(mid) * sp + p.vx * 0.3, vy: Math.sin(mid) * sp - 160 + p.vy * 0.2, a0, a1, rot: 0, vr: (rnd() - 0.5) * 12, f, sc: p.sc, t0: S.t, jag: [0.85 + rnd() * 0.25, 0.8 + rnd() * 0.3] });
    }
    for (let i = 0; i < 16; i++) { const a = rnd() * TAU, sp = 140 + rnd() * 380; S.fx.push({ k: 'dust', x: p.x, y: p.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, t0: S.t, life: 0.45 + rnd() * 0.3, r: 4 + rnd() * 7 }); }
    S.fx.push({ k: 'puff', x: p.x, y: p.y, t0: S.t, life: 0.5 });
  }
  function quiet(on) { if (!API || !API.quiet) return; if (on && !S.quiet) { S.quiet = true; try { API.quiet(true); } catch (e) { /* なし */ } } else if (!on && S.quiet) { S.quiet = false; try { API.quiet(false); } catch (e) { /* なし */ } } }
  function win(z, c) {                                 // 当たり：先に 音 → 0.1秒 あとに 保留の 丸の 馬バレ（お皿の 所には 出さない：まさちゃん 12/08 22:30）
    const slot = S.holds.length, h = { z, c, slot, t0: null, pc: null, state: 'in', at: S.t };
    S.holds.push(h);
    if (c === 7) {                                     // 激馬熱馬：保留の 丸の 中で プチュン → 丸は 真っ暗（音が 切れる まで）→ 虹と 同じ 音で 激馬熱馬の 絵
      quiet(true); se('gk_pchun3'); h.pc = S.t; S.lockT = S.t + PC_DARK + LEAD;
      later(PC_DARK, () => { se('dp_umb6'); later(LEAD, () => { h.t0 = S.t; quiet(false); }); });
    } else {
      se('dp_umb' + Math.min(c, 6));
      later(LEAD, () => { h.t0 = S.t; });
    }
  }
  function finishShots() {                             // 撃ち おわり（保留 5つ・トークンなし・「やめる」）→ 少し まって「保留結果を見る」
    if (S.ended) return; S.ended = true; S.endT = S.t;
    const L = S.holds[S.holds.length - 1], age = L ? S.t - L.at : 9;      // さいごの 当たりが 出て から（トークンが なくなった ときは もう おわって いる ことも ある）
    later(Math.max(END.std, L && L.c === 7 ? END.geki - age : L && L.c >= 5 ? END.gold - age : 0), toWait);
  }
  function toWait() {
    if (!S) return;
    if (!S.holds.length) { S.phase = 'end'; S.endT = S.t; S.more = canMoreNew(); se('dp_open'); return; }
    S.phase = 'wait'; S.unlockT = S.t; se('dp_open');
  }
  const canMoreNew = () => API.stock() >= 1 && API.left() >= 1;
  function pressSee() {
    if (!S || S.phase !== 'wait' || S.t < S.unlockT + 0.3) return false;
    S.phase = 'res'; S.press.see = S.t; se('button');
    runSee(S.gen).catch(() => { });
    return true;
  }
  async function runSee(gen) {                         // 保留を 1つ ずつ 開ける（お世話チャレンジと 同じ）。途中で 閉じた ときは そこで やめる（のこりは アプリが おぼえて いる）
    const live = () => !!S && S.gen === gen;
    await wait(SEE.pre);
    for (const h of S.holds) {
      if (!live()) return;
      h.state = 'show'; h.showT = S.t; await wait(SEE.show); if (!live()) return;
      const z = h.z;
      if (z.k === 'pt') {
        const len = z.v >= 200 ? SEE.big : SEE.pop;
        S.pop = { v: z.v, t0: S.t, c: h.c, len }; se(z.v >= 200 ? 'dedeen' : 'piron');
        let v = 0; try { v = await API.show(z); } catch (e) { v = 0; }
        if (!live()) return;
        S.sum += +z.v || 0; h.got = `＋${(+z.v || 0).toLocaleString('ja-JP')}P`;
        await wait(len);
      } else {
        if (z.k === 'rt' || z.k === 'zn') { S.cue = { t0: S.t, txt: z.k === 'zn' ? '特化ゾーン！' : 'ルーレット！' }; se('kyuin'); await wait(SEE.cue); if (!live()) return; }
        S.hold = true; S.holdT = S.t;                  // いつもの 演出の 間は 射的の 画面を かくす
        let v = 0; try { v = await API.show(z); } catch (e) { v = 0; }
        if (!live()) return;
        S.hold = false; S.holdT = S.t; S.sum += +v || 0;
        if (z.k === 'tk') S.tk += z.n || 1;
        if (z.k === 'ct') S.ct += 1;
        h.got = z.k === 'tk' ? `チケット ×${z.n || 1}` : z.k === 'ct' ? `増幅チケット ×${+z.x === 5 ? 5 : 2}` : `＋${(+v || 0).toLocaleString('ja-JP')}P`;
        await wait(SEE.back);
      }
      if (!live()) return;
      h.state = 'done'; h.doneT = S.t; await wait(SEE.done);
    }
    if (!live()) return;
    await wait(SEE.end); if (!live()) return;
    S.phase = 'end'; S.endT = S.t; S.more = canMoreNew(); se('fold');
  }
  function pressStart() { if (!S || S.phase !== 'title' || S.t < 0.35) return false; se('button'); S.press.start = S.t; newRound(); return true; }
  function pressMore() { if (!S || S.phase !== 'end' || !S.more || S.t < S.endT + 0.35) return false; se('button'); S.press.more = S.t; newRound(); return true; }
  function pressEnd() { if (!S || S.phase !== 'end' || S.t < S.endT + 0.35) return false; se('fold'); finish(); return true; }
  function pressQuit() {                               // 「やめる」：撃つ 前なら 閉じる・撃った あとは そこで おしまい（保留が あれば 保留結果へ）
    if (!S || S.hold) return false;
    if (S.phase === 'title') { se('button'); finish(); return true; }
    if (S.phase !== 'play' || S.ended || locked()) return false;
    se('button'); S.press.quit = S.t;
    if (!S.holds.length && !S.rUsed) { finish(); return true; }      // この 回は まだ 当てて いない：閉じる
    finishShots(); return true;
  }
  const canHelp = () => !!(S && API && API.help && !S.hold && (S.phase === 'title' || S.phase === 'play' || S.phase === 'wait'));
  function pressHelp() { if (!canHelp()) return false; se('button'); S.press.help = S.t; try { API.help(); } catch (e) { /* なし */ } return true; }
  function finish(aborted) {
    if (S) quiet(false);
    const r = { used: S ? S.used : 0, aborted: !!aborted };
    stop();
    const d = done; done = null; S = null;
    if (d) d(r);
  }

  // ---------- 開く・閉じる ----------
  function mkCanvas(cls, label) {
    let c = stageEl.querySelector('canvas.' + cls);
    if (!c) { c = document.createElement('canvas'); c.className = cls; if (label) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', label); } else c.setAttribute('aria-hidden', 'true'); stageEl.insertBefore(c, stageEl.querySelector('canvas.tcfx')); }
    c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;touch-action:none;opacity:1;pointer-events:' + (label ? 'auto' : 'none');
    return c;
  }
  function open(stage, api, opt) {
    opt = opt || {};
    if (!ready() || S) return Promise.resolve({ used: 0, aborted: true });
    stageEl = stage; API = api;
    cvB = mkCanvas('tcshb', ''); cvG = mkCanvas('tcshg', ''); cvF = mkCanvas('tcshf', '射的抽選：画面をドラッグしてねらいを動かし、「タップで撃つ」で撃つ');      // 第4.314版：読み上げの 字の 間の スペースを とった
    gB = cvB.getContext('2d'); gF = cvF.getContext('2d');
    S = { t: 0, gen: (T.gen = (T.gen || 0) + 1), phase: 'title', used: 0, holds: [], plates: [], shards: [], fx: [], sparks: [], sched: [], press: {}, aim: [526, 700], gunAim: [526, 700], shotT: -9, cool: 0,
      ended: false, hold: false, holdT: -9, op: 1, sum: 0, tk: 0, ct: 0, pop: null, cue: null, drag: null, quiet: false, more: false, nextC: 0, bigT: 1, bigM: 1 };
    T.log.length = 0;
    sizeUp();
    try { gunInit(); } catch (e) { GUN.ok = false; }
    const pend = opt.resume && api.holds ? api.holds() : [];
    if (pend.length) {                                 // 前に 閉じた ときに 残った 当たり：すぐ「保留結果を見る」から
      S.holds = pend.slice(0, MAX_HOLD).map((z, i) => ({ z, c: z.c || 1, slot: i, t0: -5, pc: null, state: 'in' }));
      S.ended = true; S.phase = 'wait'; S.unlockT = 0.2;
    }
    cvF.addEventListener('pointerdown', onDown); cvF.addEventListener('pointermove', onMove);
    cvF.addEventListener('pointerup', onUp); cvF.addEventListener('pointercancel', onUp);
    document.addEventListener('visibilitychange', onVis);
    lastNow = 0; raf = requestAnimationFrame(frame);
    return new Promise(ok => { done = ok; });
  }
  function stop() {
    cancelAnimationFrame(raf); raf = 0;
    gunFree();
    for (const c of [cvB, cvG, cvF]) { if (c && c.parentNode) c.parentNode.removeChild(c); }
    if (cvF) { cvF.removeEventListener('pointerdown', onDown); cvF.removeEventListener('pointermove', onMove); cvF.removeEventListener('pointerup', onUp); cvF.removeEventListener('pointercancel', onUp); }
    cvB = cvG = cvF = null; gB = gF = null;
    artFree();                                          // 第4.287版：作って おいた 絵を すてる（メモリを 返す）
    document.removeEventListener('visibilitychange', onVis);
  }
  function close() { if (S) finish(true); }           // 外から（トレーニングセンターを 閉じた）：わたして いない 当たりは アプリが おぼえて いる
  const isOpen = () => !!S;
  const covers = () => !!S && !S.hold && S.op === 1 && S.t >= 0.34;      // 射的の 画面が すっかり おおって いる（下の フィールドを 描かなくて よい）
  function onVis() { if (!S) return; if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) { lastNow = 0; raf = requestAnimationFrame(frame); } }
  function sizeUp() {
    const ref = stageEl.querySelector('canvas.tco'), w = ref ? ref.width : Math.round(stageEl.clientWidth * Math.min(window.devicePixelRatio || 1, 3)), h = Math.round(w * H / W);
    for (const c of [cvB, cvF]) if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const gw = Math.min(w, Math.round(W * 1.5)), gh = Math.round(gw * H / W);      // 鉄砲（3D）は 細かすぎない 大きさ（重く しない）
    if (cvG.width !== gw || cvG.height !== gh) { cvG.width = gw; cvG.height = gh; }
    K = cvB.width / W;
  }

  // ---------- 指 ----------
  const QUIT = { x: 929, y: 1452, w: 220, h: 84 }, HELPC = { x: 929, y: 1562, w: 220, h: 84 }, CARD = { x: 76, y: 500, w: 900 };      // やめる・遊び方（「タップで撃つ」の 右）・札
  const BTN2 = { y: 1060, w: 380, h: 130, gap: 36 };
  const endBY = () => 380 + 160 + (Math.max(1, S.holds.length + 1) - 1) * 62 + 150;      // 今回の 当たり：「続けてやる」「終わり」の まん中（札の 中：当たりの 行の 下）
  function stagePt(e) { const r = cvF.getBoundingClientRect(); if (!r.width) return null; return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
  const inFire = (x, y) => x >= FIRE.x && x <= FIRE.x + FIRE.w && y >= FIRE.y && y <= FIRE.y + FIRE.h;
  function hit(x, y) {
    if (S.hold) return null;
    const box = (cx, cy, w, h) => Math.abs(x - cx) < w / 2 && Math.abs(y - cy) < h / 2;
    if (S.phase === 'title') { if (box(W / 2 - BTN2.w / 2 - BTN2.gap / 2, BTN2.y, BTN2.w, BTN2.h)) return 'start'; if (box(W / 2 + BTN2.w / 2 + BTN2.gap / 2, BTN2.y, BTN2.w, BTN2.h)) return 'quit'; }
    if (S.phase === 'wait' && box(W / 2, BTN2.y, BTN2.w + 80, BTN2.h)) return 'see';
    if (S.phase === 'end') {
      if (S.more && box(W / 2 - BTN2.w / 2 - BTN2.gap / 2, endBY(), BTN2.w, BTN2.h)) return 'more';
      if (box(S.more ? W / 2 + BTN2.w / 2 + BTN2.gap / 2 : W / 2, endBY(), BTN2.w, BTN2.h)) return 'end';
      return null;
    }
    if (API && API.help && canHelp() && box(HELPC.x, HELPC.y, HELPC.w + 12, HELPC.h + 12)) return 'help';
    if (S.phase === 'play' && !S.ended && box(QUIT.x, QUIT.y, QUIT.w + 12, QUIT.h + 12)) return 'quit';
    if (S.phase === 'play' && inFire(x, y)) return 'fire';
    return null;
  }
  function act(what) {
    if (!S) return false;
    if (what === 'fire') return fire();
    if (what === 'start') return pressStart();
    if (what === 'see') return pressSee();
    if (what === 'more') return pressMore();
    if (what === 'end') return pressEnd();
    if (what === 'quit') return pressQuit();
    if (what === 'help') return pressHelp();
    return false;
  }
  function onDown(e) {
    if (!S) return; e.preventDefault(); e.stopPropagation();
    const p = stagePt(e); if (!p) return;
    if (S.phase === 'res' && S.pop && !S.hold) S.skip = S.t;
    const what = hit(p[0], p[1]);
    if (what) { act(what); return; }
    if (S.phase === 'play' && !S.drag) { S.drag = { id: e.pointerId, x: p[0], y: p[1] }; try { cvF.setPointerCapture(e.pointerId); } catch (er) { /* なし */ } }
  }
  function onMove(e) {
    if (!S || !S.drag || e.pointerId !== S.drag.id) return;
    const p = stagePt(e); if (!p) return;
    const dx = (p[0] - S.drag.x) * 1.25, dy = (p[1] - S.drag.y) * 1.25; S.drag.x = p[0]; S.drag.y = p[1];
    S.aim[0] = clamp(S.aim[0] + dx, AIM_BOX[0], AIM_BOX[2]); S.aim[1] = clamp(S.aim[1] + dy, AIM_BOX[1], AIM_BOX[3]);
  }
  function onUp(e) { if (S && S.drag && e.pointerId === S.drag.id) S.drag = null; }

  // ---------- 動き ----------
  function step(dt) {
    S.t += dt;
    for (let i = S.sched.length - 1; i >= 0; i--) if (S.sched[i].t <= S.t) { const f = S.sched[i].fn; S.sched.splice(i, 1); f(); if (!S) return; }
    if (S.skip != null) { if (S.pop) for (const q of S.sched) q.t = Math.min(q.t, S.t + 0.05); S.skip = null; }      // 第4.322版：ポイントの 札を タップで 先へ（前は 押しても 進まなかった：お世話チャレンジと 同じに）
    S.cool = Math.max(0, S.cool - dt);
    if (S.phase === 'title') { const u = S.t * 0.5; S.aim = [526 + Math.sin(u) * 260, 700 + Math.sin(u * 1.7) * 160]; }
    const kk = 1 - Math.exp(-dt * 16); S.gunAim[0] += (S.aim[0] - S.gunAim[0]) * kk; S.gunAim[1] += (S.aim[1] - S.gunAim[1]) * kk;
    if ((S.phase === 'play' && !S.ended) || S.phase === 'title') {      // 3枚 ずつ：3枚 ぜんぶ 当てるか 画面から 出たら、すぐ 次の 3枚（まさちゃん 12/08 15:53）
      if (!S.plates.length) { if (S.waveT == null) S.waveT = 0.15; S.waveT -= dt; if (S.waveT <= 0) { S.waveT = null; launchWave(); } }
    }
    S.bigM += ((S.bigT || 1) - S.bigM) * (1 - Math.exp(-dt * 10)); if (Math.abs((S.bigT || 1) - S.bigM) < 0.002) S.bigM = S.bigT || 1;      // 第4.287版：予告の 大きさへ なめらかに（約0.3秒・近づいたら ぴったり）
    for (const p of S.plates) {
      p.sc = (p.sc0 || p.sc) * S.bigM;
      if (p.wait > 0) { p.wait -= dt; continue; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.ph += p.spin * dt;
      const m = PLATE_R * p.sc * 1.25, out = p.x < -m || p.x > W + m || p.y > H + m;
      if (!out) p.in = true; else if (p.in || p.x < -m * 3 || p.x > W + m * 3) p.alive = false;
    }
    S.plates = S.plates.filter(p => p.alive);
    for (const s of S.shards) { s.vy += 980 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt; }
    S.shards = S.shards.filter(s => S.t - s.t0 < 1.1);
    for (const f of S.fx) if (f.k === 'dust') { f.vy += 700 * dt; f.x += f.vx * dt; f.y += f.vy * dt; }
    S.fx = S.fx.filter(f => S.t - f.t0 < (f.life || 1.4));
    S.sparks = S.sparks.filter(s => S.t - s.t0 < 0.3);
  }
  const kickAt = () => { const ts = S.t - S.shotT; return ts < 0 ? 0 : ts < 0.04 ? ts / 0.04 : Math.exp(-(ts - 0.04) / 0.1); };

  // ---------- 描く ----------
  const PF = 240, PR = 102;                            // お皿の コマ（240 角）と その 中の お皿の 半分の はば
  // 第4.287版（まさちゃん 2026/12/14 17:43「…画面カクカクしても重くなってる、他にも無いかも含めて確認して改善して！」）：
  //   動かない 絵（背景・保留の 板・ボタン・札・字）は 画面の 細かさで 1回 描いて おいて、毎コマ 貼る だけ（前は 毎コマ 絵を のばして 描き、ボタンの グラデーションと 字を 書いて いた）。
  //   光の 丸（土けむり・光の 十字・けむり・銃口の まぶしさ）も 1回 描いた 絵を 貼る（前は 毎コマ グラデーションを 作って いた）
  let BGC = null, BGK = '';
  function bgArt() {
    const key = cvB.width + 'x' + cvB.height;
    if (!BGC || BGK !== key) {
      BGC = document.createElement('canvas'); BGC.width = cvB.width; BGC.height = cvB.height; BGK = key;
      const q = BGC.getContext('2d'); q.imageSmoothingQuality = 'high'; q.setTransform(K, 0, 0, K, 0, 0);
      q.drawImage(IM.bg, 0, 0, W, H);
      const hs = HOLD.w / HOLD.img[0], hh = HOLD.img[1] * hs; q.drawImage(IM.hold, HOLD.x, HOLD.y, HOLD.w, hh);
    }
    return BGC;
  }
  const ARTC = new Map(), ARTMAX = 16e6; let ARTPX = 0;      // 画面の 点 1600万（約 64MB）まで：長く 使って いない ものから すてる・閉じたら ぜんぶ すてる
  function art(key, x0, y0, w, h, paint) {               // 舞台の 四角（x0・y0・w・h）を 1回 描いた 絵（K の 細かさ・画面の 点に そろえる＝にじまない）
    const ox = Math.floor(x0 * K), oy = Math.floor(y0 * K), k = key + '|' + K.toFixed(4) + '|' + ox + ',' + oy; let c = ARTC.get(k);
    if (c) { ARTC.delete(k); ARTC.set(k, c); return c; }
    c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil((x0 + w) * K) - ox); c.height = Math.max(1, Math.ceil((y0 + h) * K) - oy);
    const q = c.getContext('2d'); q.setTransform(K, 0, 0, K, -ox, -oy); paint(q); c.ox = ox / K; c.oy = oy / K;
    ARTC.set(k, c); ARTPX += c.width * c.height;
    for (const [k2, c2] of ARTC) { if ((ARTC.size <= 40 && ARTPX <= ARTMAX) || k2 === k) break; ARTC.delete(k2); ARTPX -= c2.width * c2.height; c2.width = c2.height = 0; }
    return c;
  }
  function artFree() { for (const c of ARTC.values()) c.width = c.height = 0; ARTC.clear(); ARTPX = 0; if (BGC) BGC.width = BGC.height = 0; BGC = null; BGK = ''; }
  const putC = (g, c) => g.drawImage(c, c.ox, c.oy, c.width / K, c.height / K);
  function putArt(g, key, x0, y0, w, h, paint) { putC(g, art(key, x0, y0, w, h, paint)); }
  const DOTC = new Map();
  function dot(rgb0, rgb1, mid) {                         // やわらかい 光の 丸（まん中 rgb0 → ふち rgb1・すき通る）。濃さは globalAlpha
    const key = rgb0 + '|' + rgb1 + '|' + (mid ? JSON.stringify(mid) : ''); let c = DOTC.get(key);
    if (!c) {
      c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), gr = q.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, `rgba(${rgb0},1)`); if (mid) mid.forEach(([t, rgb, a]) => gr.addColorStop(t, `rgba(${rgb},${a})`)); gr.addColorStop(1, `rgba(${rgb1},0)`);
      q.fillStyle = gr; q.fillRect(0, 0, 128, 128); DOTC.set(key, c);
    }
    return c;
  }
  function putDot(g, im, x, y, r, a) { if (a <= 0.002 || r <= 0) return; const a0 = g.globalAlpha; g.globalAlpha = a0 * a; g.drawImage(im, x - r, y - r, r * 2, r * 2); g.globalAlpha = a0; }
  function drawBg() {
    const g = gB; g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(bgArt(), 0, 0);
    g.setTransform(K, 0, 0, K, 0, 0);
    const hs = HOLD.w / HOLD.img[0];
    for (const h of S.holds) drawLamp(g, h, hs);
    for (const p of S.plates) if (p.alive && p.wait <= 0) drawPlate(g, p);
    for (const s of S.shards) drawShard(g, s);
    for (const f of S.fx) drawFx(g, f);
  }
  function drawPlate(g, p) {
    const f = ((Math.floor(p.ph * 24) % 24) + 24) % 24, s = PLATE_R * p.sc / PR;
    g.save(); g.translate(p.x, p.y); g.rotate(p.tilt); g.drawImage(IM.plate, (f % 6) * PF, Math.floor(f / 6) * PF, PF, PF, -PF / 2 * s, -PF / 2 * s, PF * s, PF * s); g.restore();
  }
  function drawShard(g, s) {
    const u = S.t - s.t0, a = u < 0.6 ? 1 : 1 - (u - 0.6) / 0.5; if (a <= 0) return;
    const sc = PLATE_R * s.sc / PR, R0 = PR * 1.02;
    g.save(); g.globalAlpha = a; g.translate(s.x, s.y); g.rotate(s.rot); g.scale(sc, sc);
    const am = (s.a0 + s.a1) / 2; g.translate(-Math.cos(am) * R0 * 0.35, -Math.sin(am) * R0 * 0.35);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(s.a0) * R0 * s.jag[0], Math.sin(s.a0) * R0 * s.jag[0]); g.lineTo(Math.cos(am) * R0, Math.sin(am) * R0); g.lineTo(Math.cos(s.a1) * R0 * s.jag[1], Math.sin(s.a1) * R0 * s.jag[1]); g.closePath(); g.clip();
    g.drawImage(IM.plate, (s.f % 6) * PF, Math.floor(s.f / 6) * PF, PF, PF, -PF / 2, -PF / 2, PF, PF); g.restore();
  }
  function drawFx(g, f) {
    const u = S.t - f.t0;
    if (f.k === 'dust') { const a = 1 - u / f.life; g.fillStyle = `rgba(250,150,60,${0.85 * a})`; g.beginPath(); g.arc(f.x, f.y, f.r * (1 - 0.4 * u / f.life), 0, TAU); g.fill(); }
    else if (f.k === 'puff') { const v = u / f.life, r = 40 + 120 * v; putDot(g, dot('255,240,220', '255,240,220'), f.x, f.y, r, 0.55 * (1 - v)); }
  }
  function drawLamp(g, h, hs) {                        // 保留の 丸：馬バレ（色の 絵が 拍に 合わせて つく）・激馬熱馬は その 上に プチュン
    const c = HOLD.circles[h.slot], x = HOLD.x + c[0] * hs, y = HOLD.y + c[1] * hs, r = HOLD.r * hs;
    if (h.t0 != null) lampBody(g, h, x, y, r);
    if (h.pc != null) drawPc(g, h, x, y, r);
  }
  function drawPc(g, h, x, y, r) {                     // 激馬熱馬の プチュン（お世話チャレンジと 同じ：保留の 丸の 中 だけ）
    const u = S.t - h.pc, on = PC_DARK + LEAD; if (u > on + 0.3) return;
    const k = 1 - sm((u - on) / 0.14);
    g.save(); g.beginPath(); g.arc(x, y, r + 1.5, 0, TAU); g.clip();
    if (u < PC_DIM) { g.fillStyle = 'rgba(255,238,196,0.4)'; g.fillRect(x - r - 2, y - r - 2, r * 2 + 4, r * 2 + 4); }
    else { g.fillStyle = `rgba(4,2,6,${0.92 * k})`; g.fillRect(x - r - 2, y - r - 2, r * 2 + 4, r * 2 + 4); }
    if (u < PC_LINE && window.TCFX && window.TCFX.gkLine) window.TCFX.gkLine(g, x, y, r + 2, u);
    g.restore();
  }
  function lampBody(g, h, x, y, r) {                   // 保留の 丸の まわりの 光は 出さない（まさちゃん 12/08 23:49）。馬バレの 絵が 音の 拍に 合わせて つく・開ける 丸が ふくらむ
    let sc = 1, al = 1;
    if (h.state === 'done') { const v = sm((S.t - h.doneT) / 0.28); if (v >= 1) return; sc = 1 - 0.5 * v; al = 1 - v; }
    if (h.state === 'show') sc = 1.08 + (calm() ? 0 : 0.06 * Math.sin(TAU * 1.2 * (S.t - h.showT)));
    g.save(); g.globalAlpha = al; g.translate(x, y); g.scale(sc, sc); g.translate(-x, -y);
    const tn = TONE[h.c] || TONE[1], u = S.t - h.t0, B = beats(tn), last = B[B.length - 1];
    let br = 1; if (!calm() && u < last + BEAT_ON) { br = 0.1; for (const q of B) if (u >= q && u < q + BEAT_ON) br = 1; }
    const im = IM['uma' + h.c] || IM.uma1;
    if (im) { g.save(); g.beginPath(); g.arc(x, y, r * 0.98, 0, TAU); g.clip(); g.globalAlpha = al * (0.35 + 0.65 * br); g.drawImage(im, x - r, y - r, r * 2, r * 2); g.restore(); }
    g.restore();
  }
  function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function inkText(g, txt, x, y, size, fill, edge, ew, maxW, wt) {
    g.font = `${wt || 800} ${size}px ${FONT}`;
    if (maxW) { const w = g.measureText(txt).width; if (w > maxW) { size = Math.floor(size * maxW / w); g.font = `${wt || 800} ${size}px ${FONT}`; } }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (edge && ew) { g.lineWidth = ew; g.strokeStyle = edge; g.strokeText(txt, x, y); }
    g.fillStyle = fill; g.fillText(txt, x, y);
  }
  function btn(g, cx, cy, w, h, txt, kind, pressed) {   // 紙の 札の ボタン（kind：'red'・'gold'・'paper'）。第4.287版：1回 描いた 絵を 貼る（押した 時は 0.95倍）
    const M = 12, c = art(['btn', cx, cy, w, h, txt, kind].join('|'), cx - w / 2 - M, cy - h / 2 - M, w + 2 * M, h + 2 * M, q => { q.translate(cx, cy); btnPaint(q, w, h, txt, kind); });
    if (!pressed) { putC(g, c); return; }
    g.save(); g.translate(cx, cy); g.scale(0.95, 0.95); g.translate(-cx, -cy); putC(g, c); g.restore();
  }
  function btnPaint(g, w, h, txt, kind) {
    g.fillStyle = 'rgba(40,20,5,0.28)'; rrect(g, -w / 2 + 5, -h / 2 + 8, w, h, h / 2); g.fill();
    const gr = g.createLinearGradient(0, -h / 2, 0, h / 2);
    if (kind === 'red') { gr.addColorStop(0, '#e0412f'); gr.addColorStop(1, '#b0261b'); }
    else if (kind === 'gold') { gr.addColorStop(0, '#ffd76a'); gr.addColorStop(1, '#e2a23b'); }
    else { gr.addColorStop(0, '#fff8ec'); gr.addColorStop(1, '#f1e2c4'); }
    g.fillStyle = gr; rrect(g, -w / 2, -h / 2, w, h, h / 2); g.fill();
    g.lineWidth = 5; g.strokeStyle = kind === 'red' ? '#f3d58e' : '#c8963a'; g.stroke();
    inkText(g, txt, 0, 2, Math.round(h * 0.36), kind === 'red' ? '#ffffff' : '#5b3412', kind === 'red' ? '#7a170f' : null, kind === 'red' ? 6 : 0, w - 40);
  }
  function card(g, y, h, title, lines, a, gap) {       // 第4.287版：中身ごとに 1回 描いた 絵（濃さ a）
    if (a <= 0.002) return;
    g.save(); g.globalAlpha = a;
    putArt(g, ['card', y, h, title, lines.join('\n'), gap || 62].join('|'), CARD.x - 4, y - 4, CARD.w + 14, h + 20, q => cardPaint(q, y, h, title, lines, gap));
    g.restore();
  }
  function cardPaint(g, y, h, title, lines, gap) {
    g.save();
    g.fillStyle = 'rgba(0,0,0,0.35)'; rrect(g, CARD.x + 6, y + 12, CARD.w, h, 34); g.fill();
    g.fillStyle = 'rgba(43,26,11,0.94)'; rrect(g, CARD.x, y, CARD.w, h, 34); g.fill();
    g.lineWidth = 5; g.strokeStyle = '#d9b77c'; g.stroke();
    inkText(g, title, W / 2, y + 74, 58, '#ffe9a8', null, 0, CARD.w - 80);
    lines.forEach((l, i) => inkText(g, l, W / 2, y + 160 + i * (gap || 62), 38, '#fff8ec', null, 0, CARD.w - 80, 700));
    g.restore();
  }
  function drawPop(g) {
    if (S.cue) {
      const u = S.t - S.cue.t0; if (u > SEE.cue + 0.3) S.cue = null; else {
        const a = sm(u / 0.1) * (1 - sm((u - SEE.cue - 0.05) / 0.2)), s = backOut(u / 0.3) * (1 + (calm() ? 0 : 0.04 * Math.sin(TAU * 1.4 * u)));
        g.save(); g.globalAlpha = a; g.translate(W / 2, 740); g.scale(s, s);
        const txt = S.cue.txt;
        putArt(g, 'cue|' + txt, -290, -90, 590, 186, q => {      // 第4.287版：1回 描いた 絵
          q.fillStyle = 'rgba(40,20,5,0.25)'; rrect(q, -275, -72, 560, 158, 24); q.fill();
          q.fillStyle = '#fff8ea'; rrect(q, -280, -80, 560, 158, 24); q.fill(); q.strokeStyle = '#d9b77c'; q.lineWidth = 6; q.stroke();
          inkText(q, txt, 0, 0, 78, '#c2362b', '#fff8ea', 10);
        });
        g.restore();
      }
    }
    if (S.pop) {
      const u = S.t - S.pop.t0; if (u > S.pop.len + 0.2) S.pop = null; else {
        const a = sm(u / 0.06) * (1 - sm((u - S.pop.len) / 0.12)), s = backOut(u / 0.2), P = S.pop;
        g.save(); g.globalAlpha = a; g.translate(W / 2, 760 - 14 * easeOut(u / 0.8)); g.scale(s, s);
        putArt(g, 'pop|' + P.c + '|' + (+P.v || 0), -280, -108, 570, 236, q => {      // 第4.287版：1回 描いた 絵
          q.fillStyle = 'rgba(40,20,5,0.22)'; rrect(q, -265, -88, 540, 200, 26); q.fill();
          q.fillStyle = '#fff8ea'; rrect(q, -270, -98, 540, 200, 26); q.fill();
          q.save(); rrect(q, -270, -98, 540, 200, 26); q.clip(); q.fillStyle = '#f6e8cc'; q.fillRect(-270, 10, 540, 100); q.restore();
          q.strokeStyle = '#d9b77c'; q.lineWidth = 6; rrect(q, -270, -98, 540, 200, 26); q.stroke();
          const im = IM['uma' + P.c]; if (im) q.drawImage(im, -250, -66, 132, 132);
          inkText(q, `＋${(+P.v || 0).toLocaleString('ja-JP')}`, 52, 4, 96, '#c2362b', '#fff8ea', 10, 290); inkText(q, 'P', 228, 18, 60, '#c2362b', '#fff8ea', 8);
        });
        g.restore();
      }
    }
  }
  function drawMuzzle(g, gi, sh, u) {      // 銃口の まぶしさ（第4.282版：ほのお・光の 玉・火の粉は 3D の 中 ＝ gunDraw の flash3。ここは 空気に ちる うすい 光だけ）
    const p = gi.glo || gi.muz, I = u < 0.017 ? 1 : Math.pow(Math.max(0, 1 - (u - 0.017) / 0.05), 2); if (I <= 0.003) return;
    const R = 230 * (0.8 + 0.35 * I);      // 銃口の 少し 先を まん中に（銃身の 上に 白い 点を 置かない）
    g.save(); g.globalCompositeOperation = 'lighter'; putDot(g, dot('255,234,196', '255,120,40', [[0.22, '255,190,110', 0.2 / 0.34], [0.55, '255,140,60', 0.07 / 0.34]]), p[0], p[1], R, 0.34 * I); g.restore();
  }
  function drawImpacts(g, t) {             // 当たる 所の 火花（散弾の つぶごと：光の 十字・はじける すじ・うすい 土けむり）
    if (!S.sparks.length) return;
    g.save(); g.lineCap = 'round';
    for (const s of S.sparks) {
      const q = t - s.t0; if (q < 0 || q > 0.3) continue;
      if (q < 0.26) { const a = 0.32 * (1 - q / 0.26), r = 16 + 70 * q; g.globalCompositeOperation = 'source-over'; putDot(g, dot('214,198,170', '214,198,170'), s.x, s.y + 4, r, a); }      // うすい 土けむり
      g.globalCompositeOperation = 'lighter';
      if (q < 0.09) { const k = 1 - q / 0.09, L = 30 * (0.6 + 0.4 * k);      // 光の 十字（つぶが 当たった 一瞬）
        putDot(g, dot('255,250,232', '255,190,90'), s.x, s.y, 22, 0.95 * k);
        g.strokeStyle = `rgba(255,244,214,${(0.85 * k).toFixed(3)})`;
        for (let j = 0; j < 2; j++) { const a = s.rot + j * Math.PI / 2; g.lineWidth = 2.6 * k + 0.6; g.beginPath(); g.moveTo(s.x - Math.cos(a) * L, s.y - Math.sin(a) * L); g.lineTo(s.x + Math.cos(a) * L, s.y + Math.sin(a) * L); g.stroke(); } }
      for (const e of s.st) {                      // はじける 短い すじ
        if (q >= e.life) continue; const f = q / e.life, d1 = e.v * q * (1 - 0.4 * f), d0 = Math.max(0, d1 - 22), al = 1 - f;
        g.strokeStyle = `rgba(255,${Math.round(236 - 90 * f)},${Math.round(180 - 130 * f)},${al.toFixed(3)})`; g.lineWidth = 2.2 * (1 - f) + 0.6;
        g.beginPath(); g.moveTo(s.x + Math.cos(e.a) * d0, s.y + Math.sin(e.a) * d0 + 260 * q * q); g.lineTo(s.x + Math.cos(e.a) * d1, s.y + Math.sin(e.a) * d1 + 260 * q * q); g.stroke();
      }
    }
    g.restore();
  }
  function drawFront(gi) {
    const g = gF, t = S.t; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvF.width, cvF.height); g.setTransform(K, 0, 0, K, 0, 0);
    const sh = S.fxShot, u = sh ? t - sh.t0 : 9;
    if (gi && sh && sh.em && u < 0.1 && !calm()) drawMuzzle(g, gi, sh, u);      // 第4.282版：銃口の まぶしさ（ほのお・火の粉は 3D）
    if (!calm()) drawImpacts(g, t);                    // 当たる 所の 火花
    else for (const s of S.sparks) { const v = (t - s.t0) / 0.14; if (v < 0 || v > 1) continue; g.fillStyle = `rgba(255,255,230,${0.9 * (1 - v)})`; g.beginPath(); g.arc(s.x, s.y, 8 * (1 - v) + 2, 0, TAU); g.fill(); }      // 動きを へらす 設定：前と 同じ 小さな 光
    // 「タップで撃つ」（撃てない ときは うすく）
    const pf = t - (S.press.fire == null ? -9 : S.press.fire), fs = pf >= 0 && pf < 0.08 ? 0.93 : 1;
    if (S.phase === 'play' || S.phase === 'title') {
      g.save(); g.globalAlpha = S.phase === 'play' && !S.ended && !locked() ? 1 : 0.55; g.translate(FIRE.x + FIRE.w / 2, FIRE.y + FIRE.h / 2 + (fs < 1 ? 6 : 0)); g.scale(fs, fs);
      g.drawImage(IM.btn, -FIRE.w / 2, -FIRE.h / 2, FIRE.w, FIRE.h); g.restore();
    }
    drawPop(g);
    if (S.phase === 'play' && !S.ended) {              // 狙い：白い 円と 赤い 点・まわりの うすい 円が 散弾の 広がり
      const [x, y] = S.aim; g.lineCap = 'round';
      g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, SPREAD, 0, TAU); g.stroke();
      for (const [col, w] of [['rgba(20,30,40,0.8)', 11], ['#fff', 6]]) {
        g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(x, y, 44, 0, TAU); g.stroke();
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.beginPath(); g.moveTo(x + dx * 30, y + dy * 30); g.lineTo(x + dx * 62, y + dy * 62); g.stroke(); }
      }
      g.fillStyle = '#ff4040'; g.strokeStyle = 'rgba(20,30,40,0.85)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); g.stroke();
      // やめる・遊び方・トークン
      btn(g, QUIT.x, QUIT.y, QUIT.w, QUIT.h, 'やめる', 'paper', S.press.quit != null && t - S.press.quit < 0.2);
    }
    if (API && API.help && canHelp() && S.phase !== 'title') btn(g, HELPC.x, HELPC.y, HELPC.w, HELPC.h, '！遊び方', 'paper', S.press.help != null && t - S.press.help < 0.2);
    if (S.phase === 'play' || S.phase === 'title') {       // 左上（保留の 板の 左）：のこりの お世話トークン
      const nk = String(API.stock());
      putArt(g, 'tok|' + nk, 4, 208, 186, 112, q => {      // 第4.287版：数が かわった ときだけ 描き直す
        q.save(); q.fillStyle = 'rgba(58,34,14,0.9)'; rrect(q, 10, 214, 172, 100, 22); q.fill(); q.lineWidth = 4; q.strokeStyle = '#d9b77c'; q.stroke(); q.restore();
        inkText(q, 'トークン', 96, 240, 26, '#e9d6b6', null, 0, 150, 700); inkText(q, nk, 96, 284, 46, '#ffe9a8', null, 0, 150);
      });
    }
    // 札（はじめ・保留結果を見る・今回の 当たり）
    if (S.phase === 'title') {
      const a = sm(t / 0.3);
      card(g, 380, 790, '射的抽選', ['画面をドラッグして狙いを動かして、', '「タップで撃つ」で発射！', 'お皿に当たるとお世話トークン1個で抽選', '（お世話チャレンジと同じ確率）', '保留が5つたまるか、トークンが', 'なくなったら終わり'], a, 58);
      btn(g, W / 2 - BTN2.w / 2 - BTN2.gap / 2, BTN2.y, BTN2.w, BTN2.h, 'はじめる', 'red', S.press.start != null && t - S.press.start < 0.2);
      btn(g, W / 2 + BTN2.w / 2 + BTN2.gap / 2, BTN2.y, BTN2.w, BTN2.h, 'やめる', 'paper');
    } else if (S.phase === 'wait') {
      const a = sm((t - S.unlockT) / 0.3);
      card(g, 760, 380, S.holds.length >= MAX_HOLD ? '保留が5つたまった！' : API.stock() < 1 ? 'トークンがなくなった！' : '撃ち終わり！', [`当たり ${S.holds.length}こ`], a);
      btn(g, W / 2, BTN2.y, BTN2.w + 80, BTN2.h, '保留結果を見る', 'red', S.press.see != null && t - S.press.see < 0.2);
    } else if (S.phase === 'end') {
      const a = sm((t - S.endT) / 0.3);
      const list = S.holds.map(h => `${NAME[h.c]}　${h.got || ''}`);
      const sum = (S.sum ? `ポイント合計 ${S.sum.toLocaleString('ja-JP')}P` : list.length ? 'ポイントの当たりはなし' : '今回は当たりなし') + (S.tk ? `・チケット${S.tk}枚` : '') + (S.ct ? `・増幅チケット${S.ct}枚` : '');
      const by = endBY();
      card(g, 380, by + 115 - 380, '今回の当たり', list.length ? list.concat([sum]) : [sum], a);
      if (S.more) btn(g, W / 2 - BTN2.w / 2 - BTN2.gap / 2, by, BTN2.w, BTN2.h, '続けてやる', 'red', S.press.more != null && t - S.press.more < 0.2);
      btn(g, S.more ? W / 2 + BTN2.w / 2 + BTN2.gap / 2 : W / 2, by, BTN2.w, BTN2.h, '終わり', S.more ? 'paper' : 'red');
    }
  }
  function draw() {
    const t = S.t;
    const hk = S.hold ? sm((t - S.holdT) / 0.25) : 1 - sm((t - S.holdT) / 0.3), op = +(1 - hk).toFixed(3);      // いつもの 演出の 間：射的の 画面を すっと 消す → おわったら もどす
    if (op !== S.op) { S.op = op; const o = String(op); cvB.style.opacity = o; cvG.style.opacity = o; cvF.style.opacity = o; }
    if (op === 0) return;                              // 消えて いる 間は 描かない
    drawBg();
    const kick = kickAt(), fk = Math.pow(Math.max(0, 1 - (t - S.shotT) / 0.07), 1.5);
    let gi = null;
    if (S.phase === 'play' || S.phase === 'title') { try { gi = gunDraw(S.gunAim[0], S.gunAim[1], kick, fk, S.fxShot && !calm() ? S.fxShot : null, t); } catch (e) { GUN.ok = false; } }
    else if (GUN.ok && GUN.gl && !S.gunCleared) { try { GUN.gl.clearColor(0, 0, 0, 0); GUN.gl.clear(GUN.gl.COLOR_BUFFER_BIT); } catch (e) { /* なし */ } }
    S.gunCleared = !(S.phase === 'play' || S.phase === 'title');
    T.gi = gi; drawFront(gi);                         // T.gi：テスト 用（銃口の 画面の 場所）
    const sk = kick > 0.05 && !calm() ? kick * 5 : 0;
    const tr = sk ? `translate(${((rnd() - 0.5) * sk).toFixed(1)}px,${((rnd() - 0.5) * sk).toFixed(1)}px)` : '';
    if (S.tr !== tr) { S.tr = tr; cvB.style.transform = tr; cvG.style.transform = tr; }
  }
  function frame(tn) {
    if (!S) return;
    raf = requestAnimationFrame(frame);
    const dt = lastNow ? clamp((tn - lastNow) / 1000, 0, 0.05) : 1 / 60; lastNow = tn;
    if (T.manual) return;
    sizeUp();
    step(dt * (T.speed || 1));
    if (!S) return;
    draw();
  }
  T.tick = dt => { if (!S) return false; sizeUp(); step(dt); if (S) draw(); return !!S; };      // テスト・見本 用：dt 秒 進めて 1コマ 描く

  return { load, ready, open, close, isOpen, covers, MAX_HOLD, NAME, SEE, END, _t: T, _art: () => ({ n: ARTC.size, px: ARTPX, bg: !!BGC }), get state() { return S; },
    tap: what => !!act(what),                          // テスト 用：'fire'・'start'・'see'・'more'・'end'・'quit'・'help'
    aim: (x, y) => { if (S) { S.aim[0] = clamp(x, AIM_BOX[0], AIM_BOX[2]); S.aim[1] = clamp(y, AIM_BOX[1], AIM_BOX[3]); S.gunAim = S.aim.slice(); } },
    plates: () => (S ? S.plates.filter(p => p.alive && p.wait <= 0).map(p => [Math.round(p.x), Math.round(p.y)]) : []),
    gunOk: () => GUN.ok,
    geo: () => ({ fire: [FIRE.x + FIRE.w / 2, FIRE.y + FIRE.h / 2], quit: [QUIT.x, QUIT.y], help: [HELPC.x, HELPC.y], start: [W / 2 - BTN2.w / 2 - BTN2.gap / 2, BTN2.y], see: [W / 2, BTN2.y],
      more: [W / 2 - BTN2.w / 2 - BTN2.gap / 2, S ? endBY() : 1180], end: [S && S.more ? W / 2 + BTN2.w / 2 + BTN2.gap / 2 : W / 2, S ? endBY() : 1180] }),
    info: () => (S ? { phase: S.phase, t: S.t, used: S.used, holds: S.holds.map(h => [h.c, h.state, h.z.k]), ended: S.ended, hold: S.hold, more: S.more, sum: S.sum, gun: GUN.ok, op: S.op, aim: S.aim.slice(), plates: S.plates.length, nextC: S.nextC, bigT: S.bigT, bigM: S.bigM } : null) };
})();
