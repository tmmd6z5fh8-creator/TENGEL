// フレンド（第4.260版）：画面に よらない 部分（node でも 動く：test_friend.js）
//   まさちゃん 2026/12/03 14:50「フレンド機能追加 フレンドに表示のオン、オフあり ①フレンド内ランキング・友達の高額的中・友達の連続的中数・戦績、
//   何レース読み込んで、何レース的中か（それぞれの順位、戦績は10レース以内は最下位扱い）②決戦調査のレベル ③トレーニングセンター・農場の名前・馬の名前・推し馬
//   フレンド同士ならローカル通信を行うごとに更新されるようにできる？」・「もし可能なら思い出フィギュアもフレンドが登録しているものは見れるようにしたい」
//   15:04「1.円 2.最高記録 3.的中率 4.オフから 5.みせる！」
//   ・SHA-256・HMAC（字で 書いた：アプリの 画面では crypto.subtle が 使えない ことが ある）
//   ・近くで フレンドに なる ときの 申しこみ：req（自分の 番号・名前）→ あいさつ hi で 2人の 鍵（pairKey：半分ずつの でたらめ）
//   第4.267版（まさちゃん 2026/12/06 11:30「サーバーあるなら、常に更新されるからフレンドの近況更新いらないよね？」）：近くの 近況の 更新を なくした →
//     近くの フレンドに だけ わかる 合図（10分ごとに かわる 16字）・近況の 更新の 申しこみ・お知らせの オン／オフ（保存の 中の 印）を 消した
//   ・届いた 近況は ここで 形と 長さを たしかめてから 使う（cleanSnap：字は 長さを 切る・見えない 字は 消す・数は 範囲の 中）
//   第4.262版：ネットの フレンド（サーバー）の 部品：フレンドコード（8文字）・サーバーの 番号（uid）・Firestore の 値の 形・申請の たしかめ・保存の net
//     ・サーバーだけで つながった フレンドは 近くの 鍵（bk・pk）が ない → 「同じ 人」の しるし（linkProof）には 使わない（鍵が 空の しるしを 作れて しまう ため）
const FriendCore = (() => {
  'use strict';
  const MAX = 50;                 // フレンドの 人数（姫が 決めた：12/03 17:5x に 伝えた）
  const NAME_MAX = 12;            // フレンドに 見せる 名前（牧場の 名前と 同じ 12文字）
  const LOW = 10;                 // 戦績：読み込んだ レースが この 数 以下は 最下位あつかい（まさちゃん 14:50「10レース以内は最下位扱い」）
  const SHOW = ['pay', 'streak', 'rec', 'quest', 'farm', 'horse', 'oshi', 'fig'];      // フレンドに 見せる 項目（はじめは ぜんぶ オフ：15:04「4.オフから」）
  const FIG_N = [1, 3, 4, 5, 8];

  // ---------- SHA-256・HMAC ----------
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2]);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  function utf8(s) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(String(s));
    const b = [], t = unescape(encodeURIComponent(String(s))); for (let i = 0; i < t.length; i++) b.push(t.charCodeAt(i)); return new Uint8Array(b);
  }
  function sha256(bytes) {
    if (!(bytes instanceof Uint8Array)) bytes = utf8(bytes);
    const l = bytes.length, total = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(total);
    m.set(bytes); m[l] = 0x80;
    const bits = l * 8, hi = Math.floor(bits / 0x100000000), lo = bits >>> 0;
    m[total - 8] = hi >>> 24; m[total - 7] = (hi >>> 16) & 255; m[total - 6] = (hi >>> 8) & 255; m[total - 5] = hi & 255;
    m[total - 4] = lo >>> 24; m[total - 3] = (lo >>> 16) & 255; m[total - 2] = (lo >>> 8) & 255; m[total - 1] = lo & 255;
    const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]), w = new Uint32Array(64);
    for (let i = 0; i < total; i += 64) {
      for (let t = 0; t < 16; t++) w[t] = (m[i + 4 * t] << 24) | (m[i + 4 * t + 1] << 16) | (m[i + 4 * t + 2] << 8) | m[i + 4 * t + 3];
      for (let t = 16; t < 64; t++) {
        const a = w[t - 15], b = w[t - 2];
        w[t] = (w[t - 16] + (rotr(a, 7) ^ rotr(a, 18) ^ (a >>> 3)) + w[t - 7] + (rotr(b, 17) ^ rotr(b, 19) ^ (b >>> 10))) | 0;
      }
      let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (let t = 0; t < 64; t++) {
        const t1 = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[t] + w[t]) | 0;
        const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0; H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    const out = new Uint8Array(32);
    for (let i = 0; i < 8; i++) { out[4 * i] = H[i] >>> 24; out[4 * i + 1] = (H[i] >>> 16) & 255; out[4 * i + 2] = (H[i] >>> 8) & 255; out[4 * i + 3] = H[i] & 255; }
    return out;
  }
  const hex = b => Array.from(b, x => (x < 16 ? '0' : '') + x.toString(16)).join('');
  function unhex(s) { s = String(s || ''); const o = new Uint8Array(s.length >> 1); for (let i = 0; i < o.length; i++) o[i] = parseInt(s.substr(2 * i, 2), 16) || 0; return o; }
  function hmac(key, msg) {
    let k = key instanceof Uint8Array ? key : utf8(key); if (k.length > 64) k = sha256(k);
    const kk = new Uint8Array(64); kk.set(k);
    const mb = msg instanceof Uint8Array ? msg : utf8(msg), inner = new Uint8Array(64 + mb.length), outer = new Uint8Array(96);
    for (let i = 0; i < 64; i++) { inner[i] = kk[i] ^ 0x36; outer[i] = kk[i] ^ 0x5c; }
    inner.set(mb, 64); outer.set(sha256(inner), 64);
    return sha256(outer);
  }
  const mac = (keyHex, msg, n) => hex(hmac(unhex(keyHex), msg)).slice(0, n || 64);
  function rand(n) {      // n バイトの でたらめ（16進）
    const b = new Uint8Array(n);
    try { (typeof crypto !== 'undefined' && crypto.getRandomValues ? crypto : require('crypto').webcrypto).getRandomValues(b); } catch (e) { for (let i = 0; i < n; i++) b[i] = Math.floor(Math.random() * 256); }
    return hex(b);
  }
  // 時間の 等しさを 見ない くらべ方（しるしを 1字ずつ 当てる ことが できない ように）
  function same(a, b) { a = String(a); b = String(b); if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }

  // ---------- 字を きれいに ----------
  function clean(v, max) {
    let t = String(v == null ? '' : v);
    try { t = t.normalize('NFC'); } catch (e) { /* なし */ }
    t = t.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028\u2029\u202a-\u202e\u2060-\u2069\ufeff\ufff0-\uffff]/g, '').replace(/\s+/g, ' ').trim();      // 見えない 字・向きを かえる 字・改行は 入れない
    const a = Array.from(t); if (a.length > max) t = a.slice(0, max).join('').trim();
    return t;
  }
  const int = (v, lo, hi) => { const n = Math.floor(+v); return isFinite(n) && n >= lo && n <= hi ? n : null; };

  // ---------- 名前の 禁止ワード（第4.271版）----------
  //   まさちゃん 2026/12/06 23:19「フレンドの名前、禁止ワードや性的な内容が入力できてしまうからフィルターかけて、そういった名前は使用できないようにして！」
  //   性的な 言葉・ひどい 言葉・なりすまし（運営・公式）・薬物・連絡先（URL・メール・長い 番号）。一覧は 字の まま 書かない（NGB：base64 の JSON [[種類, 字], …]）
  //   形を そろえて から 見る：NFKC・小文字・空白と 記号を とる・伏せ字（○●×＊ など）は「どの 字でも」（3字 以上の 言葉に 1字 まで）
  //     n＝カタカナ→ひらがな・小さい 字→大きい 字・ー を とった 形／k＝カタカナの まま／r＝カタカナの ままに 正規表現（フェラーリ は 通す）／l＝英字（0→o 1→i 3→e 4→a 5→s 7→t）／d＝英数字の まま（3p）
  //   自分の 名前：保存の ときに 止める（前に 保存した 名前に 入って いたら 消す）。フレンドの 名前・牧場・馬・推し馬：届いた とき・保存から 読む ときに「***」
  const NGB = 'W1sibiIsIuOBoeOCk+OBkyJdLFsibiIsIuOBoeOCk+OBvSJdLFsibiIsIuOBoeOCk+OBoeOCkyJdLFsibiIsIuOBoeOCk+OBi+OBmSJdLFsibiIsIuOBvuOCk+OBkyJdLFsibiIsIuOBvuOCk+OBmOOCiyJdLFsibiIsIuOBvuOCk+OBmeOBmCJdLFsibiIsIuOBuuOBq+OBmSJdLFsibiIsIuOBsOOBjuOBqiJdLFsibiIsIuOBj+OCiuOBqOOCiuOBmSJdLFsibiIsIuOBjeOCk+OBn+OBviJdLFsibiIsIuOBn+OBvuOBjeOCkyJdLFsibiIsIuOBiuOBpOOBseOBhCJdLFsibiIsIuOBiuOBpOOBseOBtiJdLFsibiIsIuOBseOBhOOBmuOCiiJdLFsibiIsIuOBteOBiOOCieOBoeOBiiJdLFsibiIsIuOBj+OCk+OBqyJdLFsibiIsIuOBpuOBvuOCkyJdLFsibiIsIuOBiuOBquOBqyJdLFsibiIsIuOBiuOBquOBuyJdLFsibiIsIuOBm+OCk+OBmuOCiiJdLFsibiIsIuOBquOBi+OBoOOBlyJdLFsibiIsIuOBjOOCk+OBl+OChCJdLFsibiIsIuOBr+OCgeOBqeOCiiJdLFsibiIsIuOBseOBk+OBseOBkyJdLFsibiIsIuOBiuOBteOBseOBkyJdLFsibiIsIuOChOOCiuOBvuOCkyJdLFsibiIsIuOChOOCiuOBoeOCkyJdLFsibiIsIuOBs+OBpOOBoSJdLFsibiIsIuOBguOBsOOBmuOCjCJdLFsibiIsIuOCjeOCiuOBk+OCkyJdLFsibiIsIuOBl+OCiOOBn+OBk+OCkyJdLFsibiIsIuOBm+OBpOOBj+OBmSJdLFsibiIsIuOBiOOBpOOBoSJdLFsibiIsIuOBiOOCjeOBhCJdLFsibiIsIuOBguOBuOOBjOOBiiJdLFsibiIsIuOBoeOBj+OBsyJdLFsibiIsIuOBveOCi+OBriJdLFsibiIsIuOBp+OBhOOCi+OBqSJdLFsibiIsIuOBp+OCiuOBuOOCiyJdLFsibiIsIuOCjOOBhOOBtyJdLFsibiIsIuOBm+OBteOCjCJdLFsibiIsIuOBseOBseOBi+OBpCJdLFsibiIsIuOBseOBsea0uyJdLFsibiIsIuOBguOBquOCiyJdLFsibiIsIuOBteOBhuOBnuOBjyJdLFsibiIsIuaAp+S6pCJdLFsibiIsIuaAp+WZqCJdLFsibiIsIumZsOiMjiJdLFsibiIsIumZsOmDqCJdLFsibiIsIumZsOavmyJdLFsibiIsIuiGoyJdLFsibiIsIuiCieajkiJdLFsibiIsIuiCieS+v+WZqCJdLFsibiIsIuWjsuaYpSJdLFsibiIsIuWjsuWlsyJdLFsibiIsIua3q+S5sSJdLFsibiIsIueXtOWlsyJdLFsibiIsIueXtOa8oiJdLFsibiIsIuS5seS6pCJdLFsibiIsIui8quWnpiJdLFsibiIsIuW8t+WnpiJdLFsibiIsIuaPtOS6pCJdLFsibiIsIuaPtOWKqeS6pOmamyJdLFsibiIsIumiqOS/lyJdLFsibiIsIuWkieaFiyJdLFsibiIsIuerpeiyniJdLFsibiIsIuWHpuWlsyJdLFsibiIsIuWLg+i1tyJdLFsibiIsIuWwhOeyviJdLFsibiIsIueyvuWtkCJdLFsibiIsIueyvua2siJdLFsibiIsIuaEm+a2siJdLFsibiIsIuiHquaFsCJdLFsibiIsIuWknOmAmeOBhCJdLFsibiIsIuS5s+mmliJdLFsibiIsIuW3qOS5syJdLFsibiIsIueIhuS5syJdLFsibiIsIuiyp+S5syJdLFsibiIsIuaXqea8jyJdLFsibiIsIuWMheiMjiJdLFsibiIsIuS4reWHuuOBlyJdLFsibiIsIumhlOWwhCJdLFsibiIsIuaJi+OBk+OBjSJdLFsibiIsIui2s+OBk+OBjSJdLFsibiIsIuatu+OBrSJdLFsibiIsIuawj+OBrSJdLFsibiIsIuauuuOBmSJdLFsibiIsIuauuuWusyJdLFsibiIsIuiHquauuiJdLFsibiIsIuOBmOOBleOBpCJdLFsibiIsIuOBjeOBoeOBjOOBhCJdLFsibiIsIuWfuuWcsOWkliJdLFsibiIsIuawl+mBleOBhCJdLFsibiIsIuaxoOayvCJdLFsibiIsIuOBjOOBhOOBmCJdLFsibiIsIuOBpOOCk+OBvCJdLFsibiIsIuOBoeOChOOCk+OBk+OCjSJdLFsibiIsIuOBj+OCjeOCk+OBvCJdLFsibiIsIumBi+WWtiJdLFsibiIsIuWFrOW8jyJdLFsibiIsIueuoeeQhuS6uiJdLFsibiIsIueuoeeQhuiAhSJdLFsibiIsIuimmumGkuWJpCJdLFsibiIsIuimmuOBm+OBhOWJpCJdLFsibiIsIuWkp+m6uyJdLFsibiIsIum6u+iWrCJdLFsibiIsIuOBvuOCiuOBteOBguOBqiJdLFsibiIsIuOBuOOCjeOBhOOCkyJdLFsibiIsIuOBk+OBi+OBhOOCkyJdLFsiayIsIuOCqOODrSJdLFsiayIsIuODnOODg+OCrSJdLFsiciIsIuODleOCp+ODqSg/IeODqikiXSxbImwiLCJmdWNrIl0sWyJsIiwic2hpdCJdLFsibCIsInBvcm4iXSxbImwiLCJwdXNzeSJdLFsibCIsInBlbmlzIl0sWyJsIiwidmFnaW5hIl0sWyJsIiwic2V4Il0sWyJsIiwiYm9vYiJdLFsibCIsInNsdXQiXSxbImwiLCJ3aG9yZSJdLFsibCIsImJpdGNoIl0sWyJsIiwiY3VudCJdLFsibCIsIm5pZ2dlciJdLFsibCIsIm5pZ2dhIl0sWyJsIiwiZmFnZ290Il0sWyJsIiwiaGVudGFpIl0sWyJsIiwiZWNjaGkiXSxbImwiLCJtaWxmIl0sWyJsIiwieHZpZGVvIl0sWyJsIiwiZGlsZG8iXSxbImwiLCJibG93am9iIl0sWyJsIiwiaGFuZGpvYiJdLFsibCIsImN1bXNob3QiXSxbImwiLCJvcmdhc20iXSxbImwiLCJtYXN0dXJiYXQiXSxbImwiLCJoaXRsZXIiXSxbImwiLCJvZmZpY2lhbCJdLFsiZCIsIjNwIl0sWyJkIiwiNHAiXV0=';
  const NG_MASK = '***';
  let NGL = null;
  function ngList() {
    if (NGL) return NGL;
    try {
      const b = typeof atob === 'function' ? atob(NGB) : Buffer.from(NGB, 'base64').toString('binary'), u = new Uint8Array(b.length);
      for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
      NGL = JSON.parse(new TextDecoder().decode(u)).map(([t, w]) => [t, t === 'r' ? new RegExp(w) : w]);
    } catch (e) { NGL = []; }
    return NGL;
  }
  const SMALL = { 'ぁ': 'あ', 'ぃ': 'い', 'ぅ': 'う', 'ぇ': 'え', 'ぉ': 'お', 'っ': 'つ', 'ゃ': 'や', 'ゅ': 'ゆ', 'ょ': 'よ', 'ゎ': 'わ', 'ゕ': 'か', 'ゖ': 'け' };
  const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't' };
  function ngForms(v) {
    let raw = String(v == null ? '' : v); try { raw = raw.normalize('NFKC'); } catch (e) { /* なし */ }
    raw = raw.toLowerCase();
    const keep = raw.replace(/[○〇●◯◎＊*×✕☓□■◇◆]/g, '?').replace(/[ーｰ〜～~]/g, '').replace(/[^\p{L}\p{N}?]/gu, '');
    const hira = keep.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/[ぁぃぅぇぉっゃゅょゎゕゖ]/g, c => SMALL[c]);
    const lat = keep.replace(/[^a-z0-9?]/g, '').replace(/[013457]/g, d => LEET[d]);
    return { raw, keep, hira, lat };
  }
  function hasW(h, w) {      // h の 中に w（h の ? は どの 字でも：1語に 1字 まで・3字 以上の 言葉 だけ）
    const n = h.length, m = w.length;
    for (let i = 0; i + m <= n; i++) {
      let wild = 0, j = 0;
      for (; j < m; j++) { const c = h[i + j]; if (c === w[j]) continue; if (c === '?' && m >= 3 && !wild) { wild = 1; continue; } break; }
      if (m && j === m) return true;
    }
    return false;
  }
  function ngName(v) {
    const f = ngForms(v); if (!f.keep) return false;
    if (/https?:|www\.|line\.me|\.(com|net|org|info|jp|me|ly)\b|[a-z0-9._%+-]+@[a-z0-9-]+\.[a-z]/.test(f.raw.replace(/\s+/g, ''))) return true;      // 連絡先（URL・メール）
    if (/\d{10,}/.test(f.keep.replace(/[^0-9]/g, ''))) return true;      // 電話番号の ような 長い 数
    return ngList().some(([t, w]) => t === 'n' ? hasW(f.hira, w) : t === 'k' ? hasW(f.keep, w) : t === 'r' ? w.test(f.keep) : t === 'l' ? hasW(f.lat, w) : t === 'd' ? hasW(f.keep, w) : false);
  }
  // フレンドの 名前など（届いた・保存から 読んだ）：禁止ワードが あれば「***」
  const safe = (v, max) => { const c = clean(v, max); return c && ngName(c) ? NG_MASK : c; };
  const isFid = v => typeof v === 'string' && /^f[0-9a-f]{16}$/.test(v);
  const isHex = (v, n) => typeof v === 'string' && v.length === n && /^[0-9a-f]+$/.test(v);
  const isUid = v => typeof v === 'string' && /^[A-Za-z0-9]{20,40}$/.test(v);      // サーバーの 番号（Firebase の 名前なしの アカウント）

  // ---------- 申しこみ（近くで フレンドに なる：req だけ。第4.267版：近況の 更新〈up〉は なくした → 読まない）----------
  function parseCtx(txt) {
    let o = null; try { o = JSON.parse(String(txt || '')); } catch (e) { return null; }
    if (!o || typeof o !== 'object' || o.v !== 1) return null;
    if (o.t === 'req' && isFid(o.f)) { const n = safe(o.n, NAME_MAX); return n ? { t: 'req', f: o.f, n } : null; }
    return null;
  }
  // 2人の 半分ずつ の でたらめ → 2人だけの 鍵（どちらの 順でも 同じ）
  const pairKey = (a, b) => hex(sha256(a < b ? a + b : b + a)).slice(0, 32);
  // 第4.262版：近くで フレンドに なった 人が、あとから ネット（コード）でも つながった とき「同じ 人」と わかる しるし（2人の 鍵 pk を 知って いる 人 だけ 作れる）。
  //   近況に { linkKey(pk): linkProof(pk, 自分の サーバーの 番号) } を 入れる（どの フレンドか は 外から わからない）
  const linkKey = pk => mac(pk, 'k', 8);
  const linkProof = (pk, u) => mac(pk, 'l' + u, 16);

  // ---------- 保存（localStorage 'tengel.friend'）----------
  function newMe() { return { fid: 'f' + rand(8), bk: rand(16), name: '' }; }
  function normStore(o) {
    o = o && typeof o === 'object' ? o : {};
    const me = o.me && typeof o.me === 'object' && isFid(o.me.fid) && isHex(o.me.bk, 32) ? { fid: o.me.fid, bk: o.me.bk, name: clean(o.me.name, NAME_MAX) } : newMe();
    if (me.name && ngName(me.name)) me.name = '';      // 第4.271版：前に 保存した 名前に 禁止ワード → 消す（入れ直して もらう）
    const show = {}; SHOW.forEach(k => { show[k] = !!(o.show && o.show[k] === true); });
    const seen = new Set(), friends = [];
    for (const f of Array.isArray(o.friends) ? o.friends : []) {
      if (!f || !isFid(f.fid) || f.fid === me.fid || seen.has(f.fid)) continue;
      const near = isHex(f.bk, 32) && isHex(f.pk, 32), u = isUid(f.u) ? f.u : '';      // 近くの 鍵 か サーバーの 番号の どちらかが いる
      if (!near && !u) continue;
      seen.add(f.fid);
      const e = { fid: f.fid, bk: near ? f.bk : '', pk: near ? f.pk : '', name: safe(f.name, NAME_MAX) || '？', at: int(f.at, 0, 9e15) || 0, up: int(f.up, 0, 9e15) || 0, snap: f.snap ? cleanSnap(f.snap, f.fid) : null };
      if (u) e.u = u;
      if (near && isUid(f.lu) && f.lu !== u) { e.lu = f.lu; e.lx = int(f.lx, 0, 9e15) || 0; }      // 近くで 受けとった 相手の サーバーの 番号（まだ ネットで つないで いない）
      friends.push(e);
      if (friends.length >= MAX) break;
    }
    // 第4.318版：rules＝「フレンドの決まり」に 同意した 版（0＝まだ。friend.js の RULES_V 以上で 同意ずみ）
    return { v: 1, me, show, friends, net: normNet(o.net), rules: int(o.rules, 0, 99) || 0 };      // 第4.267版：near（近くの お知らせの オン／オフ）は なくした（前の 保存に あっても 捨てる）
  }

  // ---------- 近況（交換する 中身）----------
  // 自分の 近況：src＝アプリから 集めた 数（friend.js の collect）・show で オンの 項目 だけ 入れる（オフの 項目は 入れない＝相手の 画面からも 消える）
  function buildSnap(me, show, src, now, u) {
    const s = { v: 1, fid: me.fid, name: me.name, at: Math.floor(+now || Date.now()) };
    if (isUid(u)) s.u = u;
    const sh = SHOW.filter(k => show[k]); if (sh.length) s.sh = sh;      // 第4.271版：見せて いる 項目（中身が まだ ない ときは 相手の 画面で「まだないよ」：前は「見せていないよ」に なった）      // 第4.262版：ネットの フレンドを 始めて いる とき：近くで 交換した 相手が ネットでも つなげる ように
    src = src || {};
    if (show.pay && src.pay && src.pay.yen > 0) s.pay = { yen: Math.round(src.pay.yen), race: clean(src.pay.race, 40) };
    if (show.streak && src.streak != null) s.streak = Math.max(0, Math.round(src.streak));
    if (show.rec && src.rec) s.rec = { reads: Math.max(0, Math.round(src.rec.reads || 0)), hits: Math.max(0, Math.round(src.rec.hits || 0)), dec: Math.max(0, Math.round(src.rec.dec || 0)) };
    if (show.quest && src.quest) s.quest = { m: String(src.quest.m || ''), clr: Math.max(0, Math.round(src.quest.clr || 0)) };
    if (show.farm && src.farm) s.farm = clean(src.farm, NAME_MAX);
    if (show.horse && src.horse) s.horse = clean(src.horse, NAME_MAX);
    if (show.oshi && Array.isArray(src.oshi)) s.oshi = src.oshi.map(x => clean(x, 30)).filter(Boolean).slice(0, 25);
    if (show.fig && Array.isArray(src.fig)) s.fig = src.fig.map(cleanFig).filter(Boolean).slice(0, 40);
    return cleanSnap(s, me.fid);
  }
  function cleanFig(x) {
    if (!x || FIG_N.indexOf(+x.n) < 0) return null;
    const i = x.info && typeof x.info === 'object' ? x.info : {}, info = { v: 2 };
    ['race', 'date', 'sub', 'money', 'kind'].forEach(k => { const t = clean(i[k], k === 'date' ? 24 : 48); if (t) info[k] = t; });
    if (Array.isArray(i.lines)) info.lines = i.lines.map(l => clean(l, 48)).filter(Boolean).slice(0, 6);
    if (i.result != null && typeof i.result === 'string') { const r = clean(i.result, 48); if (r) info.result = r; }
    return { n: +x.n, info, at: int(x.at, 0, 9e15) || 0 };
  }
  // 届いた 近況：形・長さ・範囲を たしかめて 作り直す（だめなら null）
  function cleanSnap(o, fid) {
    if (!o || typeof o !== 'object' || o.v !== 1 || !isFid(o.fid) || (fid && o.fid !== fid)) return null;
    const s = { v: 1, fid: o.fid, name: safe(o.name, NAME_MAX), at: int(o.at, 0, 9e15) || 0 };
    if (isUid(o.u)) s.u = o.u;
    if (Array.isArray(o.sh)) { const sh = SHOW.filter(k => o.sh.indexOf(k) >= 0); if (sh.length) s.sh = sh; }
    if (o.lp && typeof o.lp === 'object' && !Array.isArray(o.lp)) { const lp = {}; let n = 0; for (const k of Object.keys(o.lp)) { if (n >= MAX + 10) break; if (isHex(k, 8) && isHex(o.lp[k], 16)) { lp[k] = o.lp[k]; n++; } } if (n) s.lp = lp; }
    if (o.pay && typeof o.pay === 'object') { const y = int(o.pay.yen, 1, 1e11); if (y != null) s.pay = { yen: y, race: clean(o.pay.race, 40) }; }
    if (o.streak != null) { const n = int(o.streak, 0, 1e6); if (n != null) s.streak = n; }
    if (o.rec && typeof o.rec === 'object') {
      const r = int(o.rec.reads, 0, 1e7), h = int(o.rec.hits, 0, 1e7), d = int(o.rec.dec, 0, 1e7);
      if (r != null && h != null && d != null && h <= d) s.rec = { reads: r, hits: h, dec: d };
    }
    if (o.quest && typeof o.quest === 'object' && /^\d{4}-\d{2}$/.test(String(o.quest.m))) { const c = int(o.quest.clr, 0, 12); if (c != null) s.quest = { m: String(o.quest.m), clr: c }; }
    if (o.farm != null) { const t = safe(o.farm, NAME_MAX); if (t) s.farm = t; }
    if (o.horse != null) { const t = safe(o.horse, NAME_MAX); if (t) s.horse = t; }
    if (Array.isArray(o.oshi)) s.oshi = o.oshi.slice(0, 25).map(x => safe(x, 30)).filter(Boolean);
    if (Array.isArray(o.fig)) s.fig = o.fig.slice(0, 40).map(cleanFig).filter(Boolean);
    return s;
  }

  // ---------- 戦績の 数（記録から）----------
  // list＝[{ date:'YYYY-MM-DD', r, s:'的中'|'不的中'|ほか, pay:円, race:'見出し' }]（friend.js が アプリの 記録から 作る）
  function stats(list) {
    const rows = (list || []).filter(x => x && typeof x === 'object');
    let hits = 0, dec = 0, best = null;
    for (const x of rows) {
      if (x.s === '的中') { hits++; dec++; if ((+x.pay || 0) > 0 && (!best || +x.pay > best.yen)) best = { yen: Math.round(+x.pay), race: x.race || '' }; }
      else if (x.s === '不的中') dec++;
    }
    // 連続的中の 最高記録：結果が 出た 購入レースを 日付・R の 順に（同じ 日の 同じ R は 入れた 順）
    const seq = rows.filter(x => x.s === '的中' || x.s === '不的中').map((x, i) => ({ x, i }))
      .sort((a, b) => String(a.x.date || '').localeCompare(String(b.x.date || '')) || (+a.x.r || 0) - (+b.x.r || 0) || a.i - b.i);
    let run = 0, streak = 0; for (const { x } of seq) { if (x.s === '的中') { run++; if (run > streak) streak = run; } else run = 0; }
    return { reads: rows.length, hits, dec, streak, pay: best };
  }

  // ---------- ランキング ----------
  // rows＝[{ fid, name, me, snap }]。返り値：[{ ...row, rank, v, low }]（v＝くらべる 値・同じ 値は 同じ 順位）
  function ranking(rows, key) {
    const val = r => { const s = r.snap || {}; if (key === 'pay') return s.pay ? s.pay.yen : null; if (key === 'streak') return s.streak != null ? s.streak : null; if (key === 'rec') return s.rec ? (s.rec.dec ? s.rec.hits / s.rec.dec : 0) : null; return null; };
    const list = rows.map(r => ({ r, v: val(r) })).filter(e => e.v != null).map(e => Object.assign({}, e.r, { v: e.v, low: key === 'rec' && e.r.snap.rec.reads <= LOW }));
    const cmp = (a, b) => (a.low === b.low ? 0 : a.low ? 1 : -1) || (a.low ? 0 : b.v - a.v) || (key === 'rec' ? b.snap.rec.hits - a.snap.rec.hits : 0) || (a.me ? -1 : b.me ? 1 : 0) || String(a.name).localeCompare(String(b.name));
    list.sort(cmp);
    let prev = null;
    list.forEach((e, i) => {
      const tie = prev && prev.low === e.low && (e.low || (prev.v === e.v && (key !== 'rec' || prev.snap.rec.hits === e.snap.rec.hits)));
      e.rank = tie ? prev.rank : i + 1; prev = e;
    });
    return list;
  }

  // ---------- ネットの フレンド（第4.262版：サーバー）----------
  const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';      // 0・O・1・I は 使わない（見まちがえ）：32字
  function newCode() { const b = unhex(rand(8)); let s = ''; for (let i = 0; i < 8; i++) s += CODE_ABC[b[i] & 31]; return s; }
  // 打った コード → 8字（全角・小文字・区切りの 字は なおす）。形が ちがえば ''
  function normCode(t) {
    let s = String(t == null ? '' : t); try { s = s.normalize('NFKC'); } catch (e) { /* なし */ }
    s = s.toUpperCase().replace(/[\s\-‐‑–—―ー_・.,]/g, '');
    return /^[A-HJ-NP-Z2-9]{8}$/.test(s) ? s : '';
  }
  const fmtCode = c => (c && c.length === 8 ? c.slice(0, 4) + '-' + c.slice(4) : '');
  // 近況の しるし（時刻を のぞく）：同じ 中身なら サーバーへ 書き直さない
  const snapHash = s => hex(sha256(JSON.stringify(Object.assign({}, s || {}, { at: 0 })))).slice(0, 16);
  // Firestore の 値（REST）
  const fsStr = v => ({ stringValue: String(v) });
  function fsVal(v) {
    if (!v || typeof v !== 'object') return null;
    if ('stringValue' in v) return String(v.stringValue);
    if ('timestampValue' in v) { const t = Date.parse(v.timestampValue); return isFinite(t) ? t : null; }
    if ('integerValue' in v) { const n = +v.integerValue; return isFinite(n) ? n : null; }
    if ('booleanValue' in v) return !!v.booleanValue;
    return null;
  }
  function fsDoc(d) {
    if (!d || typeof d !== 'object' || typeof d.name !== 'string') return null;
    const o = { _id: d.name.split('/').pop() }, f = d.fields && typeof d.fields === 'object' ? d.fields : {};
    for (const k of Object.keys(f)) o[k] = fsVal(f[k]);
    return o;
  }
  // 届いた 申請（サーバーの reqs・保存した 形）：{ f:相手の 番号, n:名前, i:相手の フレンド番号, at }
  function cleanReq(o) {
    if (!o || typeof o !== 'object' || !isUid(o.f)) return null;
    return { f: o.f, n: safe(o.n, NAME_MAX) || '？', i: isFid(o.i) ? o.i : '', at: int(o.at, 0, 9e15) || 0 };
  }
  // 保存の net：{ on, u:自分の 番号, code, upH・upAt:近況を 送った しるし・時刻, syncAt, inbox:[届いた 申請], outbox:[{ t:相手, c:コード, n:名前, at }], blocks:[{ u, n, at }] }
  function normNet(o) {
    o = o && typeof o === 'object' ? o : {};
    const on = o.on === true && isUid(o.u), at = v => int(v, 0, 9e15) || 0;
    if (!on) return { on: false, stop: o.stop === true, u: '', code: '', upH: '', upAt: 0, syncAt: 0, inbox: [], outbox: [], blocks: [] };      // 第4.272版：stop＝「ネットのフレンドをやめる」を 押した（自分からは 始めない）
    const inbox = [], outbox = [], blocks = [], si = new Set(), so = new Set(), sb = new Set();
    for (const x of Array.isArray(o.inbox) ? o.inbox : []) { const q = cleanReq(x); if (q && !si.has(q.f) && q.f !== o.u) { si.add(q.f); inbox.push(q); } if (inbox.length >= 100) break; }
    for (const x of Array.isArray(o.outbox) ? o.outbox : []) { if (!x || !isUid(x.t) || so.has(x.t) || x.t === o.u) continue; so.add(x.t); outbox.push({ t: x.t, c: normCode(x.c), n: safe(x.n, NAME_MAX), at: at(x.at) }); if (outbox.length >= 100) break; }
    for (const x of Array.isArray(o.blocks) ? o.blocks : []) { if (!x || !isUid(x.u) || sb.has(x.u)) continue; sb.add(x.u); blocks.push({ u: x.u, n: safe(x.n, NAME_MAX) || '？', at: at(x.at) }); if (blocks.length >= 200) break; }
    return { on: true, u: o.u, code: normCode(o.code), upH: isHex(o.upH, 16) ? o.upH : '', upAt: at(o.upAt), syncAt: at(o.syncAt), inbox, outbox, blocks };
  }

  // ---------- やりとりの 字 ----------
  const MSG_MAX = 60000;
  function parseMsg(txt) {
    const s = String(txt || ''); if (s.length > MSG_MAX) return null;
    let o = null; try { o = JSON.parse(s); } catch (e) { return null; }
    if (!o || typeof o !== 'object' || typeof o.t !== 'string') return null;
    if (o.t === 'hi') { const n = safe(o.name, NAME_MAX); return isFid(o.fid) && isHex(o.bk, 32) && isHex(o.ph, 32) && n ? { t: 'hi', fid: o.fid, name: n, bk: o.bk, ph: o.ph } : null; }
    if (o.t === 'snap') { const sn = cleanSnap(o.snap); return sn ? { t: 'snap', snap: sn } : null; }
    if (o.t === 'end') return { t: 'end' };
    if (o.t === 'no') return { t: 'no', why: clean(o.why, 16) };
    return null;
  }

  return { MAX, NAME_MAX, LOW, SHOW, FIG_N, sha256, hmac, hex, unhex, mac, rand, same, clean, parseCtx, pairKey,
    newMe, normStore, buildSnap, cleanSnap, cleanFig, stats, ranking, parseMsg, MSG_MAX,
    isFid, isUid, linkKey, linkProof, CODE_ABC, newCode, normCode, fmtCode, snapHash, fsStr, fsVal, fsDoc, cleanReq, normNet, ngName, NG_MASK, safe };
})();
if (typeof window !== 'undefined') window.FriendCore = FriendCore;      // const は window に のらない（friend.js が 使う）
if (typeof module !== 'undefined' && module.exports) module.exports = FriendCore;
