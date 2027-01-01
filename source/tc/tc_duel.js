// トレーニングセンター：馬バトル（第4.330版）＝ レースで 友達や ネットの 相手と 競走する
//   まさちゃん 2027/1/1 01:25「あと、トレーニングセンターの馬バトルで友達とバトルと通信対戦入れられない？」
//     → 姫の 3つの 質問（出られる 馬・出走権・ごほうび）の 答え 01:35「①そう！ ②A ③A25個のトークンチケット×1枚」・01:38「5段階目の馬だけ 育てた馬の脚質ステータスもバトルに引き継いでね！」・
//       01:54「お世話トークンチケットは25枚じゃなくて、お世話トークン5個×1枚にして！」
//   ■ 決まり（race/duel.js）：2人の 馬が 同じ 16頭の レースに 出て、先に ゴールした 方の 勝ち。脚質の メーター・仲良しと トレーニングの スイッチは 育てた まま（枠と 脚質が 合うと 1着に なりやすい）。応援は 最初の直線と コーナー
//     ・出られるのは 5段階目の 大きさの 馬だけ・出走権は 使わない（何回でも）
//   ■ 友達とバトル：近くの iPhone と 部屋番号（4けた）で 直接 つながる（カードバトルの 部屋と 同じ Room.swift。はじめの あいさつ g:'hb' で カードバトルの 部屋と 分ける）。進め役（race/duel_room.js）は 部屋を 作った 人の アプリの 中
//   ■ 通信対戦：テンゲルの サーバー（server/battle/horse.js）が 進め役。「すぐ対戦」（だれとでも・勝つと お世話トークン5個チケット×1枚）・「番号を作る／番号で入る」（友達と・ごほうびは なし：わざと 負けて ふやせない ように）
//     ・相手の 馬の 名前は 出さない（「相手の馬」）。サーバーに 送るのは 馬の 毛の 色・脚質メーター・仲良しと トレーニングの 回数 だけ
//     ・すぐ対戦の あとは「次の相手を探す」（同じ 相手とは 続けない）・番号の 友達と 近くの 友達は「もう1回」
//   ■ ごほうび：勝った 試合の 番号ごとに 1回 だけ（tc_app.js の DUEL.win）。レースの 途中で アプリを 閉じても、次に 開いた ときに サーバーに 聞いて 受け取れる（recover）
//   TCDuel.init(A)・open()・close()・isOpen()・back()・recover()
const TCDuel = (() => {
  const D = TengerDuel, RM = TengerDuelRoom;
  const TK = 5;                                        // ごほうびの チケット 1枚＝お世話トークン 5こ
  const EVERY = 2000, Q_MS = 120000, R_MS = 600000;    // サーバーに 聞く 間・すぐ 対戦で 探す 長さ・番号で 待つ 長さ
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const now = () => (T.now ? T.now() : Date.now());
  const T = { link: null, net: null, now: null, room: null, every: 0, vs: 0 };      // テスト：つなぐ 部品・にせの サーバー・時計・部屋番号・見に 行く 間・VS の 長さ
  let A = null, root = null, P = null, M = null, F = null, netOk = null;      // P＝いまの 画面・M＝試合・F＝レースの 画面（iframe）

  const CSS = `
#tcd{position:absolute;inset:0;z-index:47;display:none;align-items:center;justify-content:center;pointer-events:auto;touch-action:manipulation;font-family:"BIZ UDPGothic",BIZ,"Hiragino Sans","Noto Sans CJK JP",sans-serif;color:#4a2f18}
#tcd .dbk{position:absolute;inset:0;background:rgba(18,22,40,.62)}
#tcd .dsh{position:relative;width:calc(100% - 20px);max-width:430px;max-height:calc(100% - 14px);background:#fff8ec;border-radius:18px;box-shadow:0 6px 18px rgba(0,0,0,.35);overflow:hidden;display:flex;flex-direction:column}
#tcd .dhd{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px 6px 14px;background:linear-gradient(#0e7a55,#005a41);border-bottom:3px solid #f0c763}
#tcd .dhd b{font-size:17px;color:#fff3c9;letter-spacing:.04em}
#tcd .dx{flex:none;min-width:36px;height:34px;border-radius:17px;background:#fff8ec;border:2px solid #f0c763;color:#6b3f1d;font:700 14px/1 "BIZ UDPGothic","Hiragino Sans",sans-serif;padding:0 10px}
#tcd .dbd{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:10px 12px 12px}
#tcd p{margin:0 0 8px;font-size:13px;line-height:1.55}#tcd p.c{text-align:center}#tcd p.s{font-size:11.5px;line-height:1.5;color:#7a5a3a;margin:0 0 3px}
#tcd h4{display:flex;align-items:center;gap:8px;margin:12px 0 6px;font-size:14px;color:#0c5a34}#tcd h4::after{content:"";flex:1;height:2px;background:#ead7b2}
#tcd .db{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:100%;min-height:50px;margin:0;padding:6px 8px;border:0;border-radius:14px;background:#c2456f;color:#fff;font:700 16px/1.25 "BIZ UDPGothic","Hiragino Sans",sans-serif;box-shadow:0 3px 0 #8f2f4f;-webkit-tap-highlight-color:transparent}
#tcd .db small{font-size:11.5px;font-weight:700;opacity:.95}#tcd .db:active{transform:translateY(2px);box-shadow:0 1px 0 #8f2f4f}#tcd .db:disabled{opacity:.5}
#tcd .db.g{background:#2f8f5a;box-shadow:0 3px 0 #1f6640}#tcd .db.g:active{box-shadow:0 1px 0 #1f6640}#tcd .db.w{background:#fff8ec;color:#7a4520;border:2px solid #d9b77c;box-shadow:none}
#tcd .dr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin:8px 0 0}
#tcd .dh{display:grid;grid-template-columns:104px minmax(0,1fr);gap:10px;align-items:center;padding:8px;background:#fffdf7;border:1.5px solid #ead7b2;border-radius:14px}
#tcd .hp{position:relative;overflow:hidden;border-radius:10px;aspect-ratio:1/1.04;background:#7fc4ea;isolation:isolate}
#tcd .hp img{position:absolute;display:block;max-width:none;pointer-events:none;-webkit-user-drag:none}#tcd .hp .bg{left:-1%;top:-47.4%;width:170%}#tcd .hp .ct{left:1.17%;top:2.5%;width:96%}#tcd .hp.fl{transform:scaleX(-1)}
#tcd .hn{margin:0 0 5px;font-size:15px;font-weight:700;line-height:1.3;overflow-wrap:anywhere}
#tcd .hm{display:grid;grid-template-columns:auto minmax(0,1fr);gap:3px 7px;align-items:center;margin:0;padding:0;list-style:none;font-size:11.5px;font-weight:700;line-height:1.2}
#tcd .hm i{display:grid;grid-template-columns:repeat(4,1fr);gap:2px;height:9px}#tcd .hm i u{display:block;border-radius:3px;background:#e9dcc2}#tcd .hm i u.on{background:var(--c)}
#tcd .hs{margin:5px 0 0;font-size:11px;line-height:1.4;color:#7a5a3a}
#tcd .rec{margin:7px 0 0;text-align:center;font-size:12.5px;font-weight:700;color:#7a4520}
#tcd .num{margin:4px 0 10px;text-align:center;font:700 44px/1.15 "BIZ UDPGothic","Hiragino Sans",sans-serif;letter-spacing:.14em;text-indent:.14em;color:#0c5a34;font-variant-numeric:tabular-nums}
#tcd .num.in{display:flex;justify-content:center;gap:7px;letter-spacing:0;text-indent:0;font-size:30px}#tcd .num.in span{display:grid;place-items:center;width:42px;height:50px;border-radius:10px;border:2px solid #d9b77c;background:#fffdf7}#tcd .num.in.n6 span{width:39px}#tcd .num.in span.cur{border-color:#2f8f5a;box-shadow:0 0 0 2px rgba(47,143,90,.25)}
#tcd .st{display:flex;align-items:center;justify-content:center;gap:8px;min-height:26px;margin:0 0 8px;font-size:14px;font-weight:700;text-align:center;line-height:1.45}#tcd .ms{color:#b0445f}
#tcd .sp{flex:none;width:17px;height:17px;border-radius:50%;border:3px solid #ead7b2;border-top-color:#2f8f5a;animation:tcdsp 1s linear infinite}@keyframes tcdsp{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){#tcd .sp{animation-duration:3s}}
#tcd .ks{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;max-width:290px;margin:0 auto}#tcd .ks button{height:46px;border:2px solid #d9b77c;border-radius:12px;background:#fffdf7;color:#4a2f18;font:700 21px/1 "BIZ UDPGothic","Hiragino Sans",sans-serif;-webkit-tap-highlight-color:transparent}#tcd .ks button:active{background:#f3e4c4}#tcd .ks .go{background:#2f8f5a;border-color:#1f6640;color:#fff;font-size:16px}#tcd .ks .go:disabled{opacity:.45}
#tcd .vs{display:grid;grid-template-columns:minmax(0,1fr) 40px minmax(0,1fr);gap:4px;align-items:stretch}#tcd .vs>b{align-self:center;text-align:center;font:700 20px/1 "Dela Gothic One","BIZ UDPGothic",sans-serif;color:#c8202b}
#tcd .vc{padding:7px;background:#fffdf7;border:2.5px solid #2f8f5a;border-radius:14px;min-width:0}#tcd .vc.foe{border-color:#c8202b}#tcd .vc em{display:block;margin:0 0 5px;border-radius:99px;background:#2f8f5a;color:#fff;font-style:normal;font-size:12px;font-weight:700;line-height:21px;text-align:center}#tcd .vc.foe em{background:#c8202b}#tcd .vc .hn{margin:6px 0 5px;font-size:13.5px;text-align:center}
#tcd .rs{margin:2px 0 4px;text-align:center;font:700 30px/1.25 "Dela Gothic One","BIZ UDPGothic",sans-serif;color:#c8202b}#tcd .rs.lose{color:#3f57a8}#tcd .pl{display:flex;justify-content:center;gap:14px;margin:0 0 10px;font-size:14px;font-weight:700}
#tcd .gf{display:grid;grid-template-columns:58px minmax(0,1fr);gap:10px;align-items:center;margin:0 0 10px;padding:9px 11px;border:2px solid #f0b93a;border-radius:14px;background:#fff4d2}#tcd .gf .tk{display:grid;place-items:center;height:44px;border-radius:9px;background:#2f8f5a;box-shadow:inset 0 0 0 2px #fff,0 0 0 2px #1f6640;color:#fff;font:700 17px/1 "BIZ UDPGothic",sans-serif}#tcd .gf b{display:block;font-size:14px;line-height:1.4}#tcd .gf small{display:block;font-size:11.5px;line-height:1.45;color:#7a5a3a}
#tcdRace{position:absolute;inset:0;z-index:48;background:#00241f}#tcdRace iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;background:#00241f}
#tcdAsk{position:absolute;inset:0;z-index:49;display:flex;align-items:center;justify-content:center;background:rgba(6,14,20,.6)}#tcdAsk>div{width:min(84%,330px);padding:16px;border-radius:16px;background:#fff8ec;box-shadow:0 6px 18px rgba(0,0,0,.4);text-align:center}
`;
  const AP = p => (typeof window !== 'undefined' && typeof window.TC_ASSET === 'function' ? window.TC_ASSET(p) : p);
  const COL = ['#3b87ea', '#e64a43', '#f0b820', '#3cb35c'], STYLE = tengerSkills.styles;
  const COATF = { '黒': 'black', '白': 'white', '月毛': 'hada', 'ぶち柄': 'madara' };
  const pic = (coat, flip) => `<div class="hp${flip ? ' fl' : ''}"><img class="bg" alt="" src="${AP('rc_draw.webp')}">${COATF[coat] ? `<img class="ct" alt="" src="${AP('rc_draw_' + COATF[coat] + '.webp')}">` : ''}</div>`;      // レースの 抽選の 絵の 馬（毛の 色ごと）
  const bars = m => `<ul class="hm" aria-label="脚質メーター">${STYLE.map((s, i) => `<li style="display:contents"><span>${s}</span><i style="--c:${COL[i]}" role="img" aria-label="${m[i]}">${[0, 1, 2, 3].map(k => `<u${k < m[i] ? ' class="on"' : ''}></u>`).join('')}</i></li>`).join('')}</ul>`;
  const rate = (t, n) => { const x = t.find(q => n >= q[0]); return x ? '1/' + x[1] : 'まだ'; };
  const sw = p => `<p class="hs">本気スイッチ ${rate(tengerSkills.rates.bond, p.bond)}<br>努力スイッチ ${rate(tengerSkills.rates.training, p.training)}</p>`;
  const spin = t => `<div class="st"><i class="sp"></i><span>${t}</span></div>`;

  function build() {
    if (!document.getElementById('tcd-css')) { const s = document.createElement('style'); s.id = 'tcd-css'; s.textContent = CSS; document.head.appendChild(s); }
    if (root) { if (root.parentNode !== A.ov()) A.ov().appendChild(root); return; }
    root = document.createElement('div'); root.id = 'tcd'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', '馬バトル');
    root.innerHTML = '<div class="dbk"></div><div class="dsh"><div class="dhd"><b>馬バトル</b><button type="button" class="dx" data-d="x">閉じる</button></div><div class="dbd" aria-live="polite"></div></div>';
    A.ov().appendChild(root);
    for (const e of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) root.addEventListener(e, x => x.stopPropagation());
    root.addEventListener('click', e => { e.stopPropagation(); if (performance.now() - openT < 350) return; const b = e.target.closest('[data-d],[data-k]'); if (!b || b.disabled) return; if (b.dataset.k) key(b.dataset.k); else act(b.dataset.d); });
  }
  let openT = -1e9;
  const isOpen = () => !!P;
  const body = h => { if (root) { const b = root.querySelector('.dbd'); b.innerHTML = h; b.scrollTop = 0; } };
  const xText = t => { if (root) root.querySelector('.dx').textContent = t; };
  // いまの 馬（トレーニングセンターの 馬）：名前・毛の 色・脚質メーター・仲良しと トレーニングの 達成
  const mine = () => { const h = A.horse(); return D.horse({ name: h.name, coat: h.coat, bond: h.bond, training: h.training, meters: h.meters }) || D.horse({ name: 'テンゲルのお馬さん', coat: h.coat, bond: h.bond, training: h.training, meters: h.meters }); };

  function open() {
    if (P || !A) return; build(); P = { s: 'pick', msg: '', code: '', gen: 1, tm: 0, t0: 0, fails: 0 }; openT = performance.now(); root.style.display = 'flex'; paint(); netCheck().then(() => { if (P && P.s === 'pick') paint(); });
  }
  function close() {                                   // 閉じる（試合の 途中なら やめる）
    if (!P) return; stopStep(); endMatch(true); raceEnd(); askEnd(); P = null; if (root) root.style.display = 'none'; if (A.onClose) A.onClose();
  }
  function stopStep() {                                // 待って いる ものを やめる
    if (!P) return; clearTimeout(P.tm); P.tm = 0; P.gen += 1;
    if (P.s === 'q') call({ op: 'hqx' }); if (P.s === 'rc' && P.code) call({ op: 'hrx', code: P.code });
    if (P.nr) { try { P.nr.cancel(); } catch (e) { /* なし */ } P.nr = null; }
  }
  function to(s, o) { P = Object.assign({ s, msg: '', code: '', gen: (P ? P.gen : 0) + 1, tm: 0, t0: now(), fails: 0, nr: null }, o || {}); paint(); }
  function back() {                                    // 上の「← 戻る」。true＝ここで うけた
    if (F) { if (F.done || !M || !M.cur || M.cur.lk) finish(); else ask(); return true; }
    if (!P) return false; if (P.s === 'pick') close(); else act('b'); return true;
  }

  // ---------- 画面 ----------
  function paint() {
    if (!P || !root) return; root.style.display = P.s === 'race' ? 'none' : 'flex';      // レースの 間は 窓と 幕を しまう（上の「← 戻る」と 🔊 が 押せる）
    const s = P.s, sec = Math.max(0, Math.floor((now() - P.t0) / 1000)); xText(s === 'pick' ? '閉じる' : s === 'vs' || s === 'race' || s === 'end' ? 'やめる' : '← 戻る');
    const dg = n => Array.from({ length: n }, (_, i) => `<span class="${i === P.code.length ? 'cur' : ''}">${P.code.charAt(i)}</span>`).join('');
    const keys = n => '<div class="ks">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'go'].map(k => (k === 'del' ? '<button type="button" data-k="del" aria-label="1字消す">⌫</button>' : k === 'go' ? `<button type="button" class="go" data-k="go"${P.code.length === n ? '' : ' disabled'}>入る</button>` : `<button type="button" data-k="${k}">${k}</button>`)).join('') + '</div>';
    if (s === 'pick') {
      const h = mine(), r = A.record(), off = netOk === false;
      body(`<div class="dh">${pic(h.coat)}<div><p class="hn">${esc(h.name)}</p>${bars(h.meters)}${sw(h)}</div></div>`
        + (r.win + r.lose > 0 ? `<p class="rec">これまで ${r.win}勝${r.lose}敗</p>` : '')
        + (P.msg ? `<p class="c ms" style="margin-top:8px">${esc(P.msg)}</p>` : '')
        + '<p style="margin-top:8px">2頭が同じ16頭のレースに出て、<b>先にゴールした方の勝ち</b>。育てた脚質メーターとスイッチは、そのままバトルで使えるよ。</p>'
        + '<h4>友達とバトル（近くのiPhone）</h4><div class="dr" style="margin-top:0"><button type="button" class="db g" data-d="host">部屋を作る</button><button type="button" class="db g" data-d="join">部屋に入る</button></div>'
        + `<h4>通信対戦（離れていてもOK）</h4>${off ? '<p class="ms c">今は通信対戦を使えないよ（準備中）</p>' : ''}<button type="button" class="db" data-d="q"${off ? ' disabled' : ''}>すぐ対戦<small>勝つとお世話トークン${TK}個チケット×1枚</small></button>`
        + `<div class="dr"><button type="button" class="db w" data-d="rc"${off ? ' disabled' : ''}>番号を作る<small>友達と対戦</small></button><button type="button" class="db w" data-d="rj"${off ? ' disabled' : ''}>番号で入る<small>友達と対戦</small></button></div>`
        + '<p class="s" style="margin-top:10px">・出走権は使わないよ。何回でも遊べるよ</p><p class="s">・応援できるのは、最初の直線とコーナーの2回</p><p class="s">・通信対戦では、馬の名前は相手に出ないよ。友達とのバトルは、ご褒美なし</p>');
    } else if (s === 'host') {
      body(`<p class="c"><b>部屋を作ったよ</b><br>この番号を友達に教えてね</p><div class="num" aria-label="部屋番号 ${P.code}">${P.code}</div>`
        + (P.step === 'fail' ? '<p class="c ms">部屋を作れなかったよ</p><button type="button" class="db g" data-d="host">もう一度作る</button>' : spin(P.step === 'found' ? '友達が来たよ！つないでいるよ…' : '友達を待っているよ…'))
        + '<p class="s">友達も、トレーニングセンターの「レースへ出走する」→「馬バトル」→「部屋に入る」で、この番号を入れるよ。</p><p class="s">近くにいる友達と直接つながるよ（2人ともWi‑FiかBluetoothをオンに）</p>'
        + (P.slow ? '<p class="s">つながらないとき：iPhoneの「設定」→「テンゲル」→「ローカルネットワーク」をオンにしてね</p>' : ''));
    } else if (s === 'join') {
      const busy = P.step === 'wait' || P.step === 'found';
      body(`<p class="c"><b>部屋に入る</b><br>友達の部屋番号（4桁）を入れてね</p><div class="num in" aria-label="部屋番号 ${P.code}">${dg(4)}</div>`
        + (busy ? spin(P.step === 'found' ? '部屋を見つけたよ！つないでいるよ…' : '部屋を探しているよ…') + '<p class="s">見つからないときは、番号と、2人ともWi‑FiかBluetoothがオンか確かめてね</p>' : (P.step === 'fail' ? '<p class="c ms">部屋に入れなかったよ</p>' : '') + keys(4))
        + (P.slow ? '<p class="s">つながらないとき：iPhoneの「設定」→「テンゲル」→「ローカルネットワーク」をオンにしてね</p>' : ''));
    } else if (s === 'q') {
      body(`${P.note ? `<p class="c ms">${esc(P.note)}</p>` : ''}<p class="c"><b>すぐ対戦</b></p>${spin(`相手を探しているよ…（${sec}秒）`)}<p class="c">2分まで探すよ。相手が来たら、すぐ始まるよ。</p><p class="s">友達と遊ぶときは「番号を作る」が確実だよ</p>`);
    } else if (s === 'go') { body(spin(P.text || 'サーバーにつないでいるよ…'));
    } else if (s === 'rc') {
      body(`<p class="c"><b>番号を作ったよ</b><br>この番号を友達に教えてね</p><div class="num" aria-label="番号 ${P.code}">${P.code}</div>${spin('友達を待っているよ…')}<p class="s">友達は「通信対戦」の「番号で入る」でこの番号を入れるよ（離れていても遊べるよ）</p>`);
    } else if (s === 'rj') {
      body(`<p class="c"><b>番号で入る</b><br>友達の番号（6桁）を入れてね</p><div class="num in n6" aria-label="番号 ${P.code}">${dg(6)}</div>${P.msg ? `<p class="c ms">${esc(P.msg)}</p>` : ''}${keys(6)}`);
    } else if (s === 'vs') {
      const c = M.cur, me = c.E.ps[c.me], foe = c.E.ps[1 - c.me], card = (p, n, f) => `<div class="vc${f ? ' foe' : ''}"><em>${f ? '相手' : 'あなた'}</em>${pic(p.coat, f)}<p class="hn">${esc(n)}</p>${bars(p.meters)}</div>`;
      body(`<div class="vs">${card(me, M.name, false)}<b>VS</b>${card(foe, M.foe, true)}</div><p class="c" style="margin:10px 0 8px">枠番の抽選で、枠と脚質が合うとチャンス！</p><button type="button" class="db" data-d="race">レースへ！</button>`);
    } else if (s === 'end') {
      const c = M.cur, w = c.win, q = M.quick, un = w == null;
      body(`<p class="rs${w === false ? ' lose' : ''}">${un ? 'バトル終了' : w ? 'あなたの勝ち！' : '相手の勝ち'}</p>`
        + (c.rank ? `<div class="pl"><span>あなた ${c.rank}着</span><span>相手 ${c.foeRank}着</span></div>` : '')
        + (c.gift ? `<div class="gf"><span class="tk">×${TK}</span><div><b>お世話トークン${TK}個チケットを<br>1枚もらったよ！</b><small>${c.used ? `使ったよ！お世話トークンが${TK}個増えたよ` : `今 ${A.tickets()}枚。いつでも「お世話トークン購入」の窓で使えるよ`}</small></div></div>${!c.used && A.room() >= TK ? '<button type="button" class="db g" data-d="use" style="margin-bottom:9px">今すぐ使う</button>' : ''}` : '')
        + (P.msg ? `<p class="c">${esc(P.msg)}</p>` : un ? '<p class="c">つながりが切れたので、結果は数えないよ</p>' : w ? '' : '<p class="c">惜しかったね。次は勝とう！</p>')
        + (q ? '<button type="button" class="db" data-d="q">次の相手を探す</button>' : M.gone ? '' : M.again ? spin('相手の返事を待っているよ…') : `<button type="button" class="db" data-d="again">もう1回${M.foeAgain ? '<small>相手はもう1回やりたいって！</small>' : ''}</button>`)
        + '<div style="height:9px"></div><button type="button" class="db w" data-d="pick">馬バトルの初めに戻る</button>');
    }
  }
  function key(k) {
    if (!P || (P.s !== 'join' && P.s !== 'rj') || P.step === 'wait' || P.step === 'found') return; const n = P.s === 'join' ? 4 : 6;
    if (k === 'del') P.code = P.code.slice(0, -1); else if (k === 'go') { if (P.code.length === n) (n === 4 ? near : netJoin)(); return; } else if (P.code.length < n) P.code += k;
    P.step = ''; P.msg = ''; A.se('button'); paint();
  }
  function act(d) {
    if (!P) return; if (d !== 'race') A.se('button');
    if (d === 'x' && P.s === 'pick') { close(); return; }
    if (d === 'x' || d === 'b' || d === 'pick') { stopStep(); endMatch(true); to('pick'); return; }
    if (d === 'host') { stopStep(); to('host', { code: T.room || roomNumber(), step: 'wait' }); near(); return; }
    if (d === 'join') { stopStep(); to('join', { step: '' }); return; }
    if (d === 'q') { stopStep(); endMatch(true); quick(); return; }
    if (d === 'rc') { netRoom(); return; }
    if (d === 'rj') { stopStep(); to('rj'); return; }
    if (d === 'race' && P.s === 'vs') { raceOpen(); return; }
    if (d === 'use' && P.s === 'end' && M && M.cur.gift && !M.cur.used) { const r = A.use(); if (r && r.ok) M.cur.used = true; paint(); return; }
    if (d === 'again' && P.s === 'end' && M && !M.again) { M.again = true; M.send({ t: 'ag' }); if (P) paint(); }
  }
  function roomNumber() { let n = 0; try { const a = new Uint16Array(1); crypto.getRandomValues(a); n = a[0]; } catch (e) { n = Math.floor(Math.random() * 65536); } return String(1000 + n % 9000); }

  // ---------- 近くの 友達（Swift の Room.swift）----------
  function nativeRoom() {
    const N = window.TengelNative; let link = null, done = null, fail = null, onStep = null, live = false;
    function on(e) {
      const d = e.detail; if (!d || d.name !== 'room' || !live) return; const p = d.payload || {};
      if (p.ev === 'state') {
        if (p.state === 'connected' && done) { link = { send: t => { N.call('room', { op: 'send', data: t }).catch(() => { }); }, onText: null, onLost: null, close: stop }; const ok = done; done = fail = null; ok(link); }
        else if (p.state === 'idle' && link) { const l = link; link = null; if (l.onLost) l.onLost(); }
        else if (onStep && p.state === 'connecting') onStep('found'); else if (onStep && (p.state === 'hosting' || p.state === 'searching')) onStep('wait');
      } else if (p.ev === 'data' && link && link.onText) link.onText(String(p.data || ''));
      else if (p.ev === 'error' && fail) { const ng = fail; done = fail = null; stop(); ng(new Error(p.why || 'room')); }
    }
    function stop() { if (!live) return; live = false; if (window.__roomStop === stop) window.__roomStop = null; document.removeEventListener('tengel:native', on); if (N) N.call('room', { op: 'stop' }).catch(() => { }); }
    return {
      open: (mode, room, step) => new Promise((ok, ng) => {
        if (!N || !window.__NATIVE) return ng(new Error('none'));
        if (window.__roomStop) window.__roomStop();      // 第4.331版：前の 部屋の「閉じる」が まだ なら 先に すませる（cb/cb_net.js と 同じ しるし）
        window.__roomStop = stop; onStep = step; done = ok; fail = ng; live = true; document.addEventListener('tengel:native', on);
        const bad = w => { const f = fail; done = fail = null; stop(); if (f) f(new Error(w)); };
        N.call('room', { op: mode, room: String(room) }).then(r => { if (!r || !r.ok) bad((r && r.why) || 'room'); }).catch(() => bad('room'));
      }),
      cancel: () => { const f = fail; done = fail = null; stop(); if (f) f(new Error('cancel')); }
    };
  }
  function near() {
    const p = P, mode = p.s === 'host' ? 'host' : 'join'; p.step = 'wait'; p.slow = false; paint();
    clearTimeout(p.tm); p.tm = setTimeout(() => { if (P === p) { p.slow = true; paint(); } }, 20000);
    const nr = (T.link || nativeRoom)(); p.nr = nr;
    nr.open(mode, p.code, s => { if (P !== p) return; p.step = s; paint(); }).then(link => {
      if (P !== p) { try { link.close(); } catch (e) { /* なし */ } return; }
      clearTimeout(p.tm); p.nr = null; start(link, { host: mode === 'host', near: true });
    }).catch(() => { if (P !== p) return; clearTimeout(p.tm); p.step = 'fail'; p.nr = null; paint(); });
  }

  // ---------- 通信対戦（テンゲルの サーバー）----------
  function call(b) {
    if (T.net) return Promise.resolve(T.net(b)).catch(() => ({ ok: false, why: 'net' }));
    const N = window.TengelNative; if (!N || typeof N.call !== 'function' || !window.__NATIVE) return Promise.resolve({ ok: false, why: 'none' });
    return Promise.resolve(N.call('server', { op: 'battle', b })).then(r => (r && r.ok && r.r && typeof r.r === 'object' ? r.r : { ok: false, why: (r && (r.why || (r.status ? 's' + r.status : ''))) || 'net' })).catch(() => ({ ok: false, why: 'net' }));
  }
  let hbOk = false;                                    // サーバーに 馬バトルが あるか（op 'v' の hb：前の サーバーには ない）
  async function netCheck() {
    if (netOk != null && (netOk || hbOk)) return netOk;
    if (T.net) return (netOk = true);
    const N = window.TengelNative; let ok = false;
    try { const r = N && window.__NATIVE ? await N.call('server', { op: 'info' }) : null; ok = !!(r && r.ok && r.bt); } catch (e) { ok = false; }
    return (netOk = ok);
  }
  async function ready(gen) {                          // すぐ 対戦・番号の 前：サーバーに つながるか・馬バトルが あるか
    if (hbOk) return true; const r = await call({ op: 'v' }); if (!P || P.gen !== gen) return false;
    if (r && r.ok && r.hb === D.V) { hbOk = true; return true; }
    to('pick', { msg: r && r.ok ? (r.hb ? 'アプリかサーバーの版が違うよ。アプリを新しくしてね' : '今は馬バトルの通信対戦を使えないよ（準備中）') : why(r) }); return false;
  }
  const why = r => (r && (r.why === 'none' || r.why === 'nobattle') ? '今は通信対戦を使えないよ（準備中）' : 'サーバーにつながらなかったよ（通信を確かめてね）');
  async function quick() {
    to('go'); let g = P.gen, note = ''; if (!await ready(g)) return;
    // 前の 対戦（途中で やめた・つながりが 切れた）の 結果が まだ なら、先に 聞く（つぎの 対戦で 上書きして チケットを なくさない）。応援が しまる まで（長くて 28秒）待つ
    for (let i = 0; i < 18 && A.pending(); i++) {
      P.text = '前の対戦の結果を確かめているよ…'; paint(); if (await recover()) note = `🎫 前の対戦で勝っていたよ！お世話トークン${TK}個チケットを1枚もらったよ`; if (!P || P.gen !== g) return;
      if (A.pending()) { await new Promise(r => setTimeout(r, T.every || EVERY)); if (!P || P.gen !== g) return; }
    }
    to('q', { note }); g = P.gen; const p = P;
    const tick = async () => {
      if (P !== p || p.gen !== g) return; const r = await call({ op: 'hq' }); if (P !== p || p.gen !== g) { if (r && r.ok && r.mid) call({ op: 'hx', mid: r.mid }); return; }
      if (r && r.ok && r.mid) return start(serverLink(r.mid), { quick: true, mid: r.mid });
      if (!r || !r.ok) { p.fails += 1; if (p.fails >= 4) return to('pick', { msg: why(r) }); }
      if (now() - p.t0 > Q_MS) { call({ op: 'hqx' }); return to('pick', { msg: '今は相手がいないみたい。少し経ってから試してね' }); }
      paint(); p.tm = setTimeout(tick, T.every || EVERY);
    };
    tick();
  }
  async function netRoom() {
    stopStep(); to('go'); let g = P.gen; if (!await ready(g)) return;
    const r = await call({ op: 'hrc' }); if (!P || P.gen !== g) { if (r && r.ok && r.code) call({ op: 'hrx', code: r.code }); return; }
    if (!r || !r.ok || !r.code) return to('pick', { msg: why(r) });
    to('rc', { code: String(r.code) }); g = P.gen; const p = P;
    const tick = async () => {
      if (P !== p || p.gen !== g) return; const w = await call({ op: 'hrw', code: p.code }); if (P !== p || p.gen !== g) return;
      if (w && w.ok && w.mid) return start(serverLink(w.mid), { mid: w.mid });
      if (w && w.why === 'gone') return to('pick', { msg: '番号が使えなくなったよ。もう一度作ってね' });
      if (!w || !w.ok) { p.fails += 1; if (p.fails >= 4) return to('pick', { msg: why(w) }); }
      if (now() - p.t0 > R_MS) { call({ op: 'hrx', code: p.code }); return to('pick', { msg: '10分たったので番号をしまったよ' }); }
      p.tm = setTimeout(tick, T.every || EVERY);
    };
    tick();
  }
  async function netJoin() {
    const code = P.code; to('go'); const g = P.gen; if (!await ready(g)) return;
    const r = await call({ op: 'hrj', code }); if (!P || P.gen !== g) { if (r && r.ok && r.mid) call({ op: 'hx', mid: r.mid }); return; }
    if (r && r.ok && r.mid) return start(serverLink(r.mid), { mid: r.mid });
    if (r && (r.why === 'none' || r.why === 'self' || r.why === 'code')) return to('rj', { msg: r.why === 'self' ? '自分で作った番号だよ' : 'その番号は見つからないよ。もう一度確かめてね' });
    to('pick', { msg: why(r) });
  }
  // サーバーの 試合（知らせは 番号つき：同じ ものを 2回 受けとらない）。送る ものは 順に
  function serverLink(mid) {
    let k = 0, closed = false, tm = 0, failAt = 0, chain = Promise.resolve();
    const L = { onText: null, onLost: null, slow: false, send: t => { if (!closed) chain = chain.then(() => go({ op: 'hs', mid, m: t })); }, close: () => { closed = true; clearTimeout(tm); } };
    const lost = () => { closed = true; clearTimeout(tm); if (L.onLost) L.onLost(); };
    async function go(b) {
      const r = await call(Object.assign({}, b, { k })); if (closed) return;
      if (!r || r.ok !== true) { if (r && r.why === 'none') return lost(); if (!failAt) failAt = Date.now(); else if (Date.now() - failAt > 30000) lost(); return; }
      failAt = 0; for (const x of Array.isArray(r.m) ? r.m : []) { if (closed || !Array.isArray(x) || typeof x[0] !== 'number' || typeof x[1] !== 'string' || x[0] <= k) continue; k = x[0]; if (L.onText) L.onText(x[1]); }
    }
    async function loop() { if (closed) return; chain = chain.then(() => go({ op: 'hp', mid })); await chain; if (!closed) tm = setTimeout(loop, (T.every ? T.every / 2 : 900) * (L.slow ? 3 : 1)); }
    tm = setTimeout(loop, 0); return L;
  }

  // ---------- 試合 ----------
  //   o＝{ host：この 端末が 進め役, near, quick, mid }。M.cur＝いまの レース｛ g, E, me, lk：応援が しまった, win, rank, foeRank, gift ｝
  function start(link, o) {
    const h = mine(), m = M = Object.assign({ link, name: h.name, foe: '相手の馬', cur: null, over: false, gone: false, again: false, foeAgain: false, tm: 0, dead: 0 }, o);
    const hear = t => { if (typeof t !== 'string' || t.length > 20000) return null; try { const x = JSON.parse(t); return x && typeof x === 'object' && !Array.isArray(x) && typeof x.t === 'string' ? x : null; } catch (e) { return null; } };
    if (o.host) {                                      // 進め役：自分＝0・友達＝1
      const S = RM.fresh('n' + Math.floor(Math.random() * 1e9).toString(36) + Date.now().toString(36), true), rng = Math.random;
      const send = (j, x) => { if (j === 0) setTimeout(() => { if (M === m) event(m, x); }, 0); else link.send(JSON.stringify(x)); };
      m.send = x => { RM.on(S, 0, x, Date.now(), rng, send); };
      link.onText = t => { const x = hear(t); if (!x || M !== m) return; if (x.t === 'hello') event(m, x); else RM.on(S, 1, x, Date.now(), rng, send); };      // hello：カードバトルの 部屋に 入ろうと した 人
      m.tm = setInterval(() => RM.tick(S, Date.now(), send), 500);
      link.onLost = () => { if (M !== m) return; if (S.st === 'run') RM.leave(S, 1, Date.now(), send); lost(m); };
    } else {
      m.send = x => link.send(JSON.stringify(x));
      link.onText = t => { const x = hear(t); if (x && M === m) event(m, x); };
      link.onLost = () => { if (M === m) lost(m); };
    }
    to('go', { text: '相手とつないでいるよ…' }); A.se('join');
    m.dead = setTimeout(() => { if (M === m && !m.cur) fail(m, '相手とつながらなかったよ'); }, 35000);
    m.send({ t: 'in', v: D.V, g: 'hb', p: { name: o.near ? h.name : undefined, coat: h.coat, bond: h.bond, training: h.training, meters: h.meters.slice() } });
  }
  function event(m, x) {
    const c = m.cur, same = c && x.g === c.g;
    if (x.t === 'hello') { fail(m, 'カードバトルの部屋とつながったよ。友達も「馬バトル」の部屋に入っているか確かめてね'); return; }
    if (x.t === 'up') {
      if (!D.good(x.E) || (x.me !== 0 && x.me !== 1) || !Number.isInteger(x.g) || (c && x.g <= c.g)) { fail(m, 'うまくつながらなかったよ'); return; }
      clearTimeout(m.dead); raceEnd(); m.cur = { g: x.g, E: x.E, me: x.me, lk: false, win: null, rank: 0, foeRank: 0, gift: false, out: [] }; m.again = m.foeAgain = m.gone = false; if (m.link) m.link.slow = false;
      if (m.near) { const q = x.E.ps[1 - x.me], W = window.FriendCore; if (W && W.ngName(q.name)) q.name = '友達の馬'; m.foe = q.name; }      // 友達の 馬の 名前：フレンドの 名前と 同じ ふるい
      to('vs'); const p = P; p.tm = setTimeout(() => { if (P === p) raceOpen(); }, T.vs || 6000); return;
    }
    if (x.t === 'ver') { fail(m, 'アプリの版が違うよ。2人とも新しくしてね'); return; }
    if (x.t === 'ag') { m.foeAgain = true; if (P && P.s === 'end') paint(); return; }
    if (x.t === 'bye') {
      m.gone = true;
      if (c && c.lk) { if (P && P.s === 'end') { P.msg = P.msg || '相手は帰ったよ。また遊ぼうね'; m.again = false; paint(); } return; }      // 結果は もう 決まって いる
      if (c && c.go) { toRace('solo', {}); return; }
      fail(m, c ? '相手がやめたので、このバトルはなしになったよ' : '相手とつながらなかったよ'); return;
    }
    if (!same) return;
    if (x.t === 'opr') toRace('foeready', {});
    else if (x.t === 'go') { c.go = true; if (m.quick) A.pend({ mid: m.mid, g: c.g }); toRace('go', { in: Math.max(0, Math.min(6000, +x.in || 0)) }); }
    else if (x.t === 'opc') toRace('foecheer', { stage: x.s });
    else if (x.t === 'lk') {
      const us = [0, 1].map(i => D.stages(x.us && x.us[i])); c.lk = true; c.win = (x.win === 0 || x.win === 1 ? x.win : D.final(c.E, us).win) === c.me;
      if (m.quick) A.pend({ mid: m.mid, g: c.g, win: c.win }); toRace('lock', { us });
      if (m.link) { if (m.quick) { const l = m.link; m.link = null; setTimeout(() => { try { l.close(); } catch (e) { /* なし */ } }, 0); } else m.link.slow = true; }      // すぐ 対戦は ここで おわり（同じ 相手との「もう1回」は ない ので、もう 聞きに 行かない）
    }
  }
  function lost(m) {                                   // つながりが 切れた
    const c = m.cur; m.gone = true; if (m.link) m.link = null;
    if (c && c.lk) { if (P && P.s === 'end') { m.again = false; paint(); } return; }
    if (c && c.go && F) { toRace('solo', {}); return; }
    fail(m, 'つながりが切れたよ');
  }
  function fail(m, msg) { if (M !== m) return; endMatch(true); raceEnd(); askEnd(); if (P) to('pick', { msg }); }
  function endMatch(bye) {
    const m = M; if (!m) return; M = null; clearInterval(m.tm); clearTimeout(m.dead);
    if (bye && m.link) { try { m.send({ t: 'bye' }); } catch (e) { /* なし */ } }
    const l = m.link; if (l) setTimeout(() => { try { l.close(); } catch (e) { /* なし */ } }, 400);
  }

  // ---------- レースの 画面（tc_race.html：馬バトルの 形）----------
  function raceOpen() {
    const m = M; if (!m || !m.cur || F || !P || P.s !== 'vs') return; clearTimeout(P.tm); to('race'); const c = m.cur;
    const el = document.createElement('div'); el.id = 'tcdRace'; const f = document.createElement('iframe'); f.title = '馬バトルのレース'; f.setAttribute('allow', 'autoplay');
    const R = F = { el, f, c, m, sent: false, done: false, tm: 0 };
    R.on = e => {
      const d = e.data; if (e.source !== f.contentWindow || !d || typeof d !== 'object' || !d.tengelRace) return; const k = d.tengelRace;
      if (k === 'ready') {
        if (R.sent) return; R.sent = true; clearTimeout(R.tm); const p = c.E.ps[c.me];
        f.contentWindow.postMessage({ tengelRace: 'entry', entry: { protocol: 1, raceId: c.E.id, profile: { horseId: 'h', name: m.name, coat: p.coat, bond: p.bond, training: p.training, meters: p.meters }, duel: { E: c.E, me: c.me, mine: m.name, foe: m.foe } } }, '*');
        c.out.splice(0).forEach(x => f.contentWindow.postMessage(x, '*'));
      } else if (k === 'bad') fail(m, 'レースを読み込めなかったよ');
      else if (d.raceId !== c.E.id) return;
      else if (k === 'ready2') m.send({ t: 'rd', g: c.g });
      else if (k === 'cheer') m.send({ t: 'ch', g: c.g, s: d.stage });
      else if (k === 'close') m.send({ t: 'cl', g: c.g, s: D.stages(d.stages) });
      else if (k === 'result') { R.done = true; c.rank = d.rank | 0; c.foeRank = d.foeRank | 0; if (c.win == null && !m.quick && !m.mid) c.win = !!d.won; f.contentWindow.postMessage({ tengelRace: 'ack', raceId: c.E.id }, '*'); }
      else if (k === 'exit') { A.se('button'); finish(); }
    };
    window.addEventListener('message', R.on); R.tm = setTimeout(() => { if (F === R) fail(m, 'レースを読み込めなかったよ'); }, 20000);
    A.bgm(true); f.src = AP('tc_race.html'); el.appendChild(f); (A.box ? A.box() : A.ov()).appendChild(el);      // いつもの レースと 同じ 所（上の「← 戻る」と 🔊 は 見える まま）
  }
  function toRace(k, o) { const c = M && M.cur; if (!c) return; const x = Object.assign({ tengelRace: k, raceId: c.E.id }, o); if (F && F.sent) F.f.contentWindow.postMessage(x, '*'); else c.out.push(x); }
  function raceEnd() {
    const R = F; if (!R) return; F = null; clearTimeout(R.tm); window.removeEventListener('message', R.on);
    try { const q = R.f.contentWindow.tengerSound; if (q) q.dispose(); } catch (e) { /* なし */ } try { R.f.src = 'about:blank'; } catch (e) { /* なし */ } R.el.remove(); if (A.bgm) A.bgm(false);
  }
  function finish() {                                  // レースを 見おわった → 結果と ごほうび
    const m = M, R = F; askEnd(); raceEnd(); if (!m || !m.cur || !R) return; const c = m.cur;
    if (!c.told) { c.told = true; if (c.win != null) A.count(c.win); if (m.quick && c.win && c.lk) c.gift = A.win(m.mid + '-' + c.g); if (m.quick && c.lk) A.pend(null); if (c.win) A.se('win'); }
    to('end', { msg: m.gone && c.lk ? '相手は帰ったよ。また遊ぼうね' : '' });
  }
  // レースの 途中の「← 戻る」
  let askEl = null;
  function ask() {
    if (askEl) { askEnd(); return; } const q = askEl = document.createElement('div'); q.id = 'tcdAsk'; q.setAttribute('role', 'dialog');
    q.innerHTML = '<div><p style="margin:0 0 12px;font:700 15px/1.6 \'BIZ UDPGothic\',\'Hiragino Sans\',sans-serif;color:#4a2f18">バトルをやめて戻る？</p><p style="margin:0 0 14px;font:400 12.5px/1.6 \'BIZ UDPGothic\',\'Hiragino Sans\',sans-serif;color:#7a5a3a">レースが始まった後にやめても、結果はそのまま決まるよ</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:9px"><button type="button" data-a="n" style="min-height:44px;border-radius:12px;border:2px solid #d9b77c;background:#fffdf7;color:#7a4520;font:700 15px/1 \'BIZ UDPGothic\',sans-serif">続ける</button><button type="button" data-a="y" style="min-height:44px;border-radius:12px;border:0;background:#c2456f;color:#fff;font:700 15px/1 \'BIZ UDPGothic\',sans-serif">やめる</button></div></div>';
    for (const e of ['pointerdown', 'pointermove', 'pointerup']) q.addEventListener(e, x => x.stopPropagation());
    q.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-a]'); if (!b) return; A.se('button'); askEnd(); if (b.dataset.a === 'y') { endMatch(true); raceEnd(); if (P) to('pick', { msg: 'バトルをやめたよ' }); } });
    A.ov().appendChild(q);
  }
  function askEnd() { if (askEl) { askEl.remove(); askEl = null; } }

  // 前の すぐ 対戦の 結果（レースの 途中で アプリを 閉じた・つながりが 切れた）：しまった ときの 勝ちか、サーバーに 聞いて、勝って いれば チケットを わたす。返り値＝もらった か
  let recBusy = false;
  async function recover() {
    const p = A.pending(); if (!p || recBusy || (M && M.mid === p.mid)) return false; recBusy = true;
    try {
      let win = typeof p.win === 'boolean' ? p.win : null;
      if (win == null) {
        if (!await netCheck()) return false; const r = await call({ op: 'hr', mid: p.mid });
        if (r && r.ok) { const v = Array.isArray(r.rs) ? r.rs[p.g - 1] : null; if (v !== 'win' && v !== 'lose') { if (!r.done && r.st === 'run') return false; A.pend(null); return false; } win = v === 'win'; }
        else if (r && r.why === 'none') { A.pend(null); return false; } else return false;
      }
      if (A.pending() !== p) return false; A.count(win); const got = win ? A.win(p.mid + '-' + p.g) : false; A.pend(null); return got;
    } finally { recBusy = false; }
  }
  T.solo = (link, quick) => { stopStep(); start(link, { host: true, near: !quick, quick: !!quick, mid: 'solo' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36) }); };      // テスト版の 道具（1人で 試す）
  function sndRefresh() { try { const q = F && F.f.contentWindow.tengerSound; if (q) q.refresh(); } catch (e) { /* なし */ } }      // 音の 出口を 作り直した とき
  T.nativeRoom = nativeRoom;                           // 確かめる 用（test_v331.py）
  return { init: a => { A = a; }, open, close, isOpen, back, recover, sndRefresh, raceOn: () => !!F, TK, D, _t: T, get _p() { return P; }, get _m() { return M; }, get _f() { return F; } };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = TCDuel;
