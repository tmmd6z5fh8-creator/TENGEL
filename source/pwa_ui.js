// ===== iPhoneアプリ版だけの機能（設定タブ）：マザーデータ（3つ）の切り替え・名前・入れ替え（Excelファイル・貼り付け）・アプリの更新・バックアップ =====
(function () {
  'use strict';
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const z2h = s => String(s == null ? '' : s).replace(/[０-９．／－]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0));
  const pad = n => ('0' + n).slice(-2);
  const md = (d, y) => d ? (y ? d.slice(0, 4) + '/' : '') + (+d.slice(5, 7)) + '/' + (+d.slice(8, 10)) : '—';
  // 年をまたぐデータ（JRAなど）は年も出す
  const span2 = (a, b) => { const y = !!(a && b && a.slice(0, 4) !== b.slice(0, 4)); return md(a, y) + '〜' + md(b, y); };
  const APP_VER = window.__APP_VER || '';
  // アプリ版（iPhone・iPadのアプリの中）。Web版では false
  const NATIVE = !!(window.__NATIVE && window.TengelNative);
  function toast(m, ms) { const t = $('#toast'); if (!t) return; t.textContent = m; t.hidden = false; clearTimeout(t._tm); t._tm = setTimeout(() => { t.hidden = true; }, ms || 3000); }
  function when(iso) {
    if (!iso) return '';
    const d = new Date(iso), now = new Date();
    const day = d.toDateString() === now.toDateString() ? '今日' : (d.getMonth() + 1) + '/' + d.getDate();
    return day + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  // ---------- 1行（Excelの検証データ A〜P列）→ 基盤データの1レース ----------
  const BABA = ['良', '稍重', '重', '不良'];
  const serialISO = (n, d1904) => new Date((d1904 ? Date.UTC(1904, 0, 1) : Date.UTC(1899, 11, 30)) + Math.round(n) * 864e5).toISOString().slice(0, 10);
  function parseDate(v, d1904) {
    if (v == null || v === '') return null;
    if (typeof v === 'number') return v > 20000 && v < 80000 ? serialISO(v, d1904) : null;
    const s = z2h(v).trim(); let m;
    if (/^\d{5}(\.\d+)?$/.test(s)) return serialISO(+s, d1904);
    if ((m = s.match(/^(\d{4})[\/\-.年](\d{1,2})[\/\-.月](\d{1,2})/))) return m[1] + '-' + pad(m[2]) + '-' + pad(m[3]);
    if ((m = s.match(/^(\d{1,2})[\/\-.月](\d{1,2})/))) { const t = new Date(), y = t.getFullYear(); return (new Date(y, +m[1] - 1, +m[2]) - t > 31 * 864e5 ? y - 1 : y) + '-' + pad(m[1]) + '-' + pad(m[2]); }      // 年が ない：今年・1か月より 先なら 前の 年（第4.329版：年が 明けた 後の「12/28」）
    return null;
  }
  function num(v) {
    if (v == null || typeof v === 'boolean') return null;
    if (typeof v === 'number') return isFinite(v) ? v : null;
    const s = z2h(v).replace(/[,円\s]/g, '');
    if (s === '' || s === '-' || s === '—') return null;
    const n = Number(s); return isFinite(n) ? n : null;
  }
  // 返り値：レース（読めた）／'bad'（日付はあるのにRや馬場が読めない行）／null（見出しや空の行）
  // tag：入れるマザーデータの印（1つ目＝大井 'oi'、2・3つ目＝'m2' 'm3'。開催場の列がないので venue は空）
  const tagOf = n => +n === 1 ? { venue: '大井', key: 'oi' } : { venue: '', key: 'm' + n };
  function rowToRec(c, d1904, tag) {
    tag = tag || tagOf(1);
    const date = parseDate(c[0], d1904);
    if (!date) return null;
    const r = num(c[1]), baba = String(c[2] == null ? '' : c[2]).trim();
    if (!r || r < 1 || r > 16 || r % 1 || BABA.indexOf(baba) < 0) return 'bad';
    const cnt = num(c[15]);
    return { id: date.replace(/-/g, '') + '-' + tag.key + '-' + pad(r), date, venue: tag.venue, r, baba, dist: num(c[3]), surface: 'ダ', n: num(c[4]), tan1: num(c[5]), s1: num(c[6]),
      p1: num(c[7]), p2: num(c[8]), p3: num(c[9]), s5: num(c[10]), s10: num(c[11]), umatanPay: num(c[12]), sanrenPay: num(c[13]),
      note: c[14] == null ? '' : String(c[14]).trim(), cnt: cnt == null ? 1 : cnt };
  }
  function toRecs(rows, d1904, tag) {
    const recs = [], seen = {}; let bad = 0;
    rows.forEach(c => { const x = rowToRec(c || [], d1904, tag); if (x === 'bad') bad++; else if (x) recs.push(x); });
    // 同じ日付・Rが2回あっても、どちらも消さない（2つめ以降に印をつける）
    recs.forEach(r => { if (seen[r.id]) { seen[r.id]++; r.id = r.id + '-' + seen[r.id]; } else seen[r.id] = 1; });
    return { recs, bad };
  }
  const parsePaste = (text, tag) => { const rows = text.split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t').map(x => x.trim())); return Object.assign({ shape: shapeOf(rows) }, toRecs(rows, false, tag)); };
  // 第4.123版：見出し（A〜P列）は あるのに レースの 行が ない とき（入力用の ひな形を そのまま 選んだ など）
  const EMPTY_KEN = () => 'A〜P列の見出しはあるけど、レースの行（A列に日付が入っている行）が見つからなかったよ。' + (NATIVE ? '入力用のExcel（ひな形）なら、黄色い行（5行目から）に1行＝1レースで入れて保存してから選んでね。' : '');
  // ---------- CSVファイル（このアプリの「書き出す」で作ったもの・ExcelでCSVに保存したもの。A〜P列） ----------
  const isCsv = f => /\.(csv|txt)$/i.test(f.name || '') || /csv|text\/plain/i.test(f.type || '');
  function parseCSV(text) {
    const rows = []; let row = [], cell = '', q = false;
    const s = String(text || '').replace(/^\uFEFF/, '');
    const sep = s.split(/\r?\n/, 1)[0].indexOf('\t') >= 0 && s.split(/\r?\n/, 1)[0].indexOf(',') < 0 ? '\t' : ',';
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (q) { if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; continue; }
      if (c === '"' && cell === '') q = true;
      else if (c === sep) { row.push(cell.trim()); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(cell.trim()); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell.trim()); rows.push(row); }
    return rows.filter(r => r.some(x => x !== ''));
  }
  async function readCsv(file, tag) {
    const buf = await file.arrayBuffer();
    let text = new TextDecoder('utf-8').decode(buf);
    // ExcelのCSV（Shift_JIS）のとき
    if (text.indexOf('\uFFFD') >= 0) { try { text = new TextDecoder('shift_jis').decode(buf); } catch (_) { /* そのまま */ } }
    const rows = parseCSV(text), res = toRecs(rows, false, tag), sp = shapeOf(rows);
    if (!res.recs.length) { const e = new Error((sp === 'kensho' ? EMPTY_KEN() : '') || shapeMsg(sp) || 'レースの行が見つからなかったよ。'); e.html = true; throw e; }
    return Object.assign({ sheet: '', shape: sp }, res);
  }

  // ---------- Excelファイル（.xlsx）をiPhoneの中で読む（どこにも送らない） ----------
  async function unzip(file) {
    const buf = new Uint8Array(await file.arrayBuffer()), dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    let eocd = -1;
    for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('Excelファイル（.xlsx）じゃないみたい');
    const cnt = dv.getUint16(eocd + 10, true), ents = {}, td = new TextDecoder('utf-8');
    let p = dv.getUint32(eocd + 16, true);
    for (let k = 0; k < cnt && p + 46 <= buf.length; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const nlen = dv.getUint16(p + 28, true), elen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true);
      const name = td.decode(buf.subarray(p + 46, p + 46 + nlen));
      ents[name.toLowerCase()] = { method: dv.getUint16(p + 10, true), csize: dv.getUint32(p + 20, true), size: dv.getUint32(p + 24, true), loff: dv.getUint32(p + 42, true) };
      p += 46 + nlen + elen + clen;
    }
    async function text(name) {
      const e = ents[String(name).toLowerCase()]; if (!e) return null;
      const o = e.loff, start = o + 30 + dv.getUint16(o + 26, true) + dv.getUint16(o + 28, true);
      const data = buf.subarray(start, start + e.csize);
      if (e.method === 0) return td.decode(data);
      if (e.method !== 8) throw new Error('読めない圧縮形式だよ');
      if (typeof DecompressionStream === 'undefined') { if (NATIVE) return td.decode(inflateRaw(data, e.size)); throw new Error('このiPhoneではExcelファイルを直接読めないよ（iOSを新しくするか、下の「貼り付け」で入れてね）'); }      // 第4.335版：アプリは iOS 16.0 から なので 自分で ほどく
      const out = await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
      return td.decode(out);
    }
    return { text, has: name => !!ents[String(name).toLowerCase()] };
  }
  // 生の Deflate（RFC 1951）を ほどく。DecompressionStream（iOS 16.4〜）が ない 端末で Excel を 読む ため（第4.335版・App Store版）
  function inflateRaw(src, size) {
    let out = new Uint8Array(size > 0 && size < 2e8 ? size : Math.max(1024, src.length * 8)), op = 0, pos = 0, hold = 0, nb = 0;
    const bits = n => { while (nb < n) { if (pos >= src.length) throw new Error('ファイルが途中で切れているみたい'); hold |= src[pos++] << nb; nb += 8; } const v = hold & ((1 << n) - 1); hold >>>= n; nb -= n; return v; };
    const room = n => { if (op + n > out.length) { const t = new Uint8Array(Math.max(out.length * 2, op + n)); t.set(out.subarray(0, op)); out = t; } };
    const tree = lens => { const cnt = new Uint16Array(16), off = new Uint16Array(16), sym = new Uint16Array(lens.length); for (const l of lens) cnt[l]++; cnt[0] = 0; for (let i = 1; i < 16; i++) off[i] = off[i - 1] + cnt[i - 1]; lens.forEach((l, i) => { if (l) sym[off[l]++] = i; }); return { cnt, sym }; };
    const read = t => { let code = 0, first = 0, at = 0; for (let l = 1; l < 16; l++) { code |= bits(1); const c = t.cnt[l]; if (code - first < c) return t.sym[at + code - first]; at += c; first = (first + c) << 1; code <<= 1; } throw new Error('ファイルの中身がこわれているみたい'); };
    const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
    const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
    for (let last = 0; !last;) {
      last = bits(1); const type = bits(2);
      if (type === 0) { hold = 0; nb = 0; const n = src[pos] | (src[pos + 1] << 8); pos += 4; if (pos + n > src.length) throw new Error('ファイルが途中で切れているみたい'); room(n); out.set(src.subarray(pos, pos + n), op); op += n; pos += n; continue; }
      let lt, dt;
      if (type === 1) { const a = []; for (let i = 0; i < 288; i++) a.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8); lt = tree(a); dt = tree(new Array(30).fill(5)); }
      else if (type === 2) {
        const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, cl = new Array(19).fill(0), OR = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15], a = [];
        for (let i = 0; i < nc; i++) cl[OR[i]] = bits(3);
        const ct = tree(cl);
        while (a.length < nl + nd) { const q = read(ct); if (q < 16) a.push(q); else { const v = q === 16 ? a[a.length - 1] : 0, n = q === 16 ? 3 + bits(2) : q === 17 ? 3 + bits(3) : 11 + bits(7); for (let i = 0; i < n; i++) a.push(v || 0); } }
        lt = tree(a.slice(0, nl)); dt = tree(a.slice(nl, nl + nd));
      } else throw new Error('ファイルの中身がこわれているみたい');
      for (;;) {
        const q = read(lt); if (q < 256) { room(1); out[op++] = q; continue; } if (q === 256) break;
        const n = LB[q - 257] + bits(LX[q - 257]), e = read(dt), back = DB[e] + bits(DX[e]); if (!(back <= op)) throw new Error('ファイルの中身がこわれているみたい');
        room(n); for (let i = 0; i < n; i++, op++) out[op] = out[op - back];
      }
    }
    return out.subarray(0, op);
  }
  function xml(s) { const d = new DOMParser().parseFromString(s, 'application/xml'); if (d.getElementsByTagName('parsererror').length) throw new Error('ファイルの中身が読めなかったよ'); return d; }
  const tags = (el, n) => Array.from(el.getElementsByTagName(n));
  function relId(el) { for (const a of Array.from(el.attributes)) if (a.localName === 'id' && /relationships/.test(a.namespaceURI || '')) return a.value; return el.getAttribute('r:id'); }
  function colIdx(ref) { const m = /^([A-Z]+)/.exec(ref || ''); if (!m) return -1; let n = 0; for (const ch of m[1]) n = n * 26 + (ch.charCodeAt(0) - 64); return n - 1; }
  const tText = el => tags(el, 't').filter(t => !(t.parentNode && t.parentNode.localName === 'rPh')).map(t => t.textContent).join('');
  async function readXlsx(file, tag) {
    const z = await unzip(file);
    const wbx = await z.text('xl/workbook.xml'); if (!wbx) throw new Error('Excelファイル（.xlsx）じゃないみたい');
    const wb = xml(wbx), pr = tags(wb, 'workbookPr')[0], d1904 = !!(pr && /^(1|true)$/i.test(pr.getAttribute('date1904') || ''));
    const rmap = {}; const relx = await z.text('xl/_rels/workbook.xml.rels');
    if (relx) tags(xml(relx), 'Relationship').forEach(r => { rmap[r.getAttribute('Id')] = r.getAttribute('Target'); });
    const sheets = tags(wb, 'sheet').map(s => { const t = rmap[relId(s)] || ''; return { name: s.getAttribute('name') || '', path: t.charAt(0) === '/' ? t.slice(1) : 'xl/' + t.replace(/^\.\//, '') }; });
    const sst = []; const sx = await z.text('xl/sharedStrings.xml');
    if (sx) tags(xml(sx), 'si').forEach(si => sst.push(tText(si)));
    async function sheetRows(path) {
      const s = await z.text(path); if (!s) return [];
      return tags(xml(s), 'row').map(row => {
        const vals = []; let seq = 0;
        for (const c of Array.from(row.children)) {
          if (c.localName !== 'c') continue;
          const ci = c.hasAttribute('r') ? colIdx(c.getAttribute('r')) : seq; seq = ci + 1;
          if (ci < 0 || ci > 15) continue;
          const t = c.getAttribute('t'), v = tags(c, 'v')[0], vt = v ? v.textContent : null;
          let val = null;
          if (t === 's') val = vt == null ? null : (sst[+vt] != null ? sst[+vt] : null);
          else if (t === 'inlineStr') { const is = tags(c, 'is')[0]; val = is ? tText(is) : null; }
          else if (t === 'str' || t === 'd') val = vt;
          else if (t === 'b') val = vt === '1';
          else if (t === 'e') val = null;
          else val = (vt == null || vt === '') ? null : Number(vt);
          vals[ci] = val;
        }
        return vals;
      });
    }
    const first = sheets.filter(s => /検証データ/.test(s.name)), rest = sheets.filter(s => !/検証データ/.test(s.name));
    let best = null, shape = '', ken = false;
    for (const sh of first.concat(rest)) {
      const rows = await sheetRows(sh.path), res = toRecs(rows, d1904, tag), sp = shapeOf(rows);
      if (sp === 'kensho') ken = true;
      if (!shape && sp && sp !== 'kensho') shape = sp;
      if (res.recs.length && (!best || res.recs.length > best.recs.length)) best = Object.assign({ sheet: sh.name, shape: sp }, res);
      if (best && first.indexOf(sh) >= 0) break; // 検証データのシートで読めたら、それを使う
    }
    if (!best) { const e = new Error((ken && !shape ? EMPTY_KEN() : '') || shapeMsg(shape) || 'レースの行が見つからなかったよ。'); e.html = true; throw e; }
    return best;
  }
  // ---------- 形のちがうファイル（分析シート・分析表・フィルターの元データ）を見分ける ----------
  // 返り値：'sheet'＝分析シート／'hyo'＝分析表／'filter'＝距離・馬場フィルターの元データ／'kensho'＝検証データ／''＝わからない
  function shapeOf(rows) {
    for (const c of rows.slice(0, 15)) {
      if (!c) continue;
      const L = i => String(c[i] == null ? '' : c[i]).replace(/\s/g, '');
      if (!/^日付?$/.test(L(0))) continue;
      if (/^1R$/i.test(L(1))) return 'hyo';
      if (/結果/.test(L(5))) return 'sheet';
      if (/着人気/.test(L(5))) return 'filter';
      if (/単勝/.test(L(5)) && /3連単/.test(L(6))) return 'kensho';
    }
    for (const c of rows.slice(0, 15)) if (c && /単勝/.test(String(c[1] || '')) && /3連単/.test(String(c[2] || ''))) return 'hyo';
    return '';
  }
  const SHAPE_NAME = { sheet: '「分析シート」の形（日付・R・馬場・距離・出馬数・結果）', hyo: '「分析表」の形（1日1行で、Rごとに単勝1位・3連単1位・結果）', filter: '距離・馬場フィルターの元データの形（日付・R・馬場・距離・頭数・1〜3着人気）' };
  const SHAPE_MISS = { sheet: '単勝1位・3連単1位が入っていない', hyo: '馬場・距離・頭数が入っていない', filter: '単勝1位・3連単1位が入っていない' };
  function shapeMsg(shape, what) {
    what = what || 'このファイル';
    const head = SHAPE_NAME[shape] ? `${what}は${SHAPE_NAME[shape]}だよ。${SHAPE_MISS[shape]}から、このままマザーデータには入れられないの。` : `${what}には、単勝1位（F列）・3連単1位（G列）・1着人気（H列）・2着人気（I列）がちゃんと入っていないみたい。`;
    if (NATIVE) return esc(head) + '<br>マザーデータに入れられるのは、<b>検証データの形（A〜P列：日付・R・馬場・距離・頭数・単勝1位・3連単1位・1着人気・2着人気…）のExcel</b>だよ。';
    return esc(head) + '<br>マザーデータに入れられるのは、<b>姫フィルターのExcel（検証データのシートがあるもの）</b>だよ。分析シートと分析表に打ち込んだ新しいレースは、姫に送ってね（日付とRで合わせて入れるよ）。';
  }
  // 読み取った中身が「判定に使える形」か調べる。だめなら理由（HTML）を返す
  function badShape(res, what) {
    const recs = res.recs, n = recs.length;
    const odds = recs.filter(r => r.tan1 > 0 && r.s1 > 0).length, got = recs.filter(r => r.p1 > 0 && r.p2 > 0).length;
    const sane = recs.filter(r => r.tan1 >= 1 && r.tan1 < 1000 && r.s1 >= r.tan1).length;
    if (n && odds >= n / 2 && got >= n / 2 && sane >= n / 2) return '';
    return shapeMsg(res.shape, what);
  }
  const KEEP = '<br><b>いまのデータはそのまま</b>だよ（なにも変えていないよ）。';

  // ---------- 入れる先のマザーデータと比べる ----------
  const CMP = ['date', 'r', 'baba', 'dist', 'n', 'tan1', 's1', 'p1', 'p2', 'p3', 's5', 's10', 'umatanPay', 'sanrenPay', 'note', 'cnt'];
  const norm = v => (v === undefined || v === '') ? null : v;
  function diff(recs, n) {
    const cur = new Map(TengelLocal.slots.rows(n).map(r => [r.id, r])), nmap = new Map(recs.map(r => [r.id, r]));
    let add = 0, chg = 0, del = 0;
    nmap.forEach((r, id) => { const o = cur.get(id); if (!o) add++; else if (CMP.some(k => norm(o[k]) !== norm(r[k]))) chg++; });
    cur.forEach((o, id) => { if (!nmap.has(id)) del++; });
    return { add, chg, del };
  }
  const span = recs => { const ds = recs.map(r => r.date).sort(); return span2(ds[0], ds[ds.length - 1]); };
  const usable = recs => recs.filter(r => Number(r.cnt) === 1 && r.p1 && r.p2).length;

  /*@web-only*/
  // ---- 画像の読み取り（Web版：まさちゃんのAPIキーで Claude が読む）。App Store版にはこの部分は入れない（端末の中で読む） ----
  var WEB_OCR_CARD = `<div class="card setsec ocrset" id="setOcr">
  <h2>画像の読み取り（オッズのスクショ）</h2>
  <p class="hint" style="margin:0">判定タブの<b>「オッズ画像から読み取る」</b>で、スクショ（1〜3枚）から開催場・R・距離・馬場・頭数・単勝・複勝・3連単の人気順を読み取って、入力欄に入れるよ。読み取りはClaude（Anthropic）にしてもらうから、<b>AnthropicのAPIキー</b>を1回だけ入れてね。</p>
  <dl class="kvs"><dt>APIキー</dt><dd id="soState">まだ入っていないよ</dd><dt>料金のめやす</dt><dd>標準：1回約1〜4円／節約：1回 1円未満<br><span class="small muted">Anthropicへの支払い。スクショの枚数で変わるよ</span></dd></dl>
  <label for="soKey" class="small muted" style="font-weight:700">APIキー（sk-ant- ではじまる文字）</label>
  <div class="namerow" style="margin-top:4px"><input id="soKey" type="password" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="sk-ant-…"><button class="btn primary" type="button" id="soSave">保存して試す</button></div>
  <div style="margin-top:10px"><span class="small muted" style="font-weight:700">読み取りのモデル</span><div class="seg" id="soModel" style="margin-top:4px"><button type="button" data-v="std" aria-pressed="true">標準（正確）</button><button type="button" data-v="eco" aria-pressed="false">節約（安い）</button></div></div>
  <div class="row" style="margin-top:10px"><button class="btn" type="button" id="soTest" hidden>いまのキーで試す</button><button class="btn danger" type="button" id="soDel" hidden>キーを消す</button></div>
  <p class="small" id="soMsg" style="margin:8px 0 0"></p>
  <details style="margin-top:10px"><summary class="small" style="cursor:pointer;font-weight:700">APIキーの作り方（5分くらい）</summary>
    <ol class="small steps">
      <li>Safariで<b>platform.claude.com</b>を開いてログイン（はじめてならアカウントを作る）</li>
      <li>Settingsの<b>Billing</b>で、クレジットカードを登録してクレジット（残高）を入れる。5ドルあれば、標準でも200回以上読めるよ</li>
      <li>Settingsの<b>API keys</b> →「Create key」でキーを作って、出てきた <b>sk-ant-…</b> をコピー（1回しか表示されないよ）</li>
      <li>この上の欄に貼り付けて「保存して試す」</li>
    </ol>
  </details>
  <p class="hint">キーは<b>${NATIVE ? 'この端末' : 'このiPhone'}の中だけ</b>に保存するよ（バックアップのファイルにも入れないよ）。スクショは読み取りのためにAnthropicへ直接送るだけだよ。キーは人に見せないでね。</p>
</div>`;
  // ---- 画像の読み取り（APIキー） ----
  function wireOcr() {
    const O = TengelLocal.ocr; let model = 'std';
    const mask = k => k ? k.slice(0, 10) + '…' + k.slice(-4) : '';
    function paint() {
      const s = O.get(); if (s) model = s.model;
      $('#soState').innerHTML = s ? `入っているよ（<span class="mono">${esc(mask(s.key))}</span>）` : 'まだ入っていないよ';
      $('#soTest').hidden = !s; const d = $('#soDel'); d.hidden = !s; delete d.dataset.ok; d.textContent = 'キーを消す';
      $$('#soModel button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === model)));
    }
    const MSG = { bad_key: 'このキーは使えないみたい。コピーし直して、もう一度貼ってね', no_credit: 'クレジット（残高）が足りないみたい。platform.claude.comのBillingで入れてね', network: '通信できなかったよ。電波がいいところでもう一度試してね', busy: 'Anthropicが混み合ってるみたい。少し待ってから試してね', rate_limited: '少し混み合ってるみたい。時間をおいてから試してね', bad_model: 'モデルが見つからなかったよ。「標準」にして試してね' };
    const msgOf = e => MSG[e && e.code] || ('うまくいかなかったよ：' + (e && (e.message || e.code) || e));
    async function tryKey(key, m, saveIt) {
      const msg = $('#soMsg'); msg.innerHTML = '<span class="spin"></span> 試しているよ…（数秒）';
      $('#soSave').disabled = true;
      try {
        await O.test(key, m);
        if (saveIt) await O.save(key, m);
        msg.textContent = saveIt ? '✅ 保存したよ。判定タブの「オッズ画像から読み取る」が使えるよ✨' : '✅ このキーで読み取れるよ✨';
        if (saveIt) $('#soKey').value = '';
      } catch (e) {
        // キーは正しそう（残高・電波・混雑）なら、保存だけはしておく
        if (saveIt && e && /^(no_credit|network|busy|rate_limited)$/.test(e.code)) { await O.save(key, m).catch(() => {}); $('#soKey').value = ''; msg.textContent = '⚠️ キーは保存したよ。でも' + msgOf(e); }
        else msg.textContent = '❌ ' + msgOf(e);
      } finally { $('#soSave').disabled = false; paint(); }
    }
    $('#soSave').onclick = () => {
      const k = $('#soKey').value.replace(/\s/g, '');
      if (!/^sk-ant-/.test(k)) { $('#soMsg').textContent = '「sk-ant-」ではじまるキーを貼ってね'; return; }
      tryKey(k, model, true);
    };
    $('#soTest').onclick = () => { const s = O.get(); if (s) tryKey(s.key, s.model, false); };
    $('#soModel').onclick = e => {
      const b = e.target.closest('button'); if (!b) return; model = b.dataset.v;
      $$('#soModel button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      const s = O.get(); if (s) O.save(s.key, model).then(() => toast(model === 'eco' ? '節約モデルで読み取るよ' : '標準モデルで読み取るよ')).catch(err => toast('保存できなかったよ：' + (err && err.message || err), 3600));
    };
    $('#soDel').onclick = ev => {
      const b = ev.currentTarget; if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'ほんとに消す？（もう一度押してね）'; return; }
      O.clear().then(() => { $('#soMsg').textContent = 'キーを消したよ'; paint(); }).catch(err => toast('消せなかったよ：' + (err && err.message || err), 3600));
    };
    TengelLocal.ready.then(paint).catch(() => {});
  }
  /*@/web-only*/

  // ---------- 設定タブの中身 ----------
  function build() {
    const box = $('#setExtra'); if (!box) return;
    box.innerHTML = `
<div class="card setsec" id="setMother" style="margin-top:var(--gap)">
  ${NATIVE ? `<h2>テンゲルデータ・マザーデータ</h2>
  <p class="hint" style="margin:0">「使う」を押したデータで判定するよ（参考的中率などの%は、マザーデータ①〜③を使っているときに出るよ）。判定タブと実測タブの上でも切り替えられるよ。<b>テンゲルデータ</b>（アプリに入っているデータ）は、中身や%を見たり、レースを足したりはできないよ。<b>マザーデータ①〜③</b>には、判定して着順を入れたレースや、「まとめてデータを作成」の表に打ちこんだレースを入れて使えるよ（②・③はPカスタムで解放）。買ったレースの記録は、どれを使っても共通だよ。買い目は、データごとに分けて決められるよ（「買い目編集」）。</p>
  <div class="bgentry"><button class="btn primary" type="button" id="bgOpenBtn">📝 まとめてデータを作成</button><button class="bgq" type="button" id="bgHelpBtn" aria-label="まとめてデータの説明" title="説明">!</button></div>
  <p class="hint" style="margin:4px 0 10px">判定していないレースも、表に1行＝1レースで打ちこんで、まとめて自分のマザーデータに入れられるよ（着順は馬の人気順）。Excelの雛形で入れることもできるよ。</p>` : `<h2>マザーデータ（3つ）</h2>
  <p class="hint" style="margin:0">「使う」を押したマザーデータで、判定の参考的中率と実測（①〜⑦）を計算するよ。判定タブと実測タブの上でも切り替えられるよ。買ったレースの記録と買い目の設定は、3つとも共通だよ。</p>`}
  <div class="slotlist" id="slotList"></div>
  <div class="slotedit" id="slotEdit"></div>
</div>
${NATIVE ? `<div class="card setsec" id="setOcr">
  <h2>画像の読み取り（オッズのスクショ）</h2>
  <p class="hint" style="margin:0">判定タブの<b>「オッズ画像から読み取る」</b>で、スクショ（1〜3枚）から開催場・R・距離・馬場・頭数・単勝・複勝・3連単の人気順を読み取って、入力欄に入れるよ。文字は<b>この端末の中</b>で読むよ（Appleの文字認識）。<b>どこにも送らないし、料金もかからないよ</b>。</p>
  <dl class="kvs" style="margin-top:10px"><dt>読み取り</dt><dd>この端末の中（ネット不要・無料）</dd><dt>送るもの</dt><dd>なし（画像も読んだ文字も、外に出ないよ）</dd></dl>
  <details style="margin-top:10px"><summary class="small" style="cursor:pointer;font-weight:700">うまく読み取るコツ</summary>
    <ul class="small" style="margin:6px 0 0;padding-left:18px">
      <li><b>単勝・複勝の表</b>（馬番・単勝・複勝のオッズが並んだ画面）と、<b>3連単の人気順</b>（1位から順に組番とオッズが並んだ画面）を、それぞれ大きく写す</li>
      <li>画面を拡大して、1枚に表がおさまるように。文字が小さいときは2枚に分けてもOK（最大3枚）</li>
      <li>読み取ったあとは、オッズと頭数だけ画面と見比べてね。ちがっていたら、その欄だけ手で直せるよ</li>
    </ul>
  </details>
</div>` : (typeof WEB_OCR_CARD === 'string' ? WEB_OCR_CARD : '')}
${NATIVE ? nativeUpdateCard() : `<div class="card setsec" id="setUpdate">
  <h2>アプリの更新</h2>
  <dl class="kvs"><dt>いまの版</dt><dd>${esc(APP_VER || '—')}（第13改訂版）</dd><dt>最後に確認</dt><dd id="suChecked">まだ</dd></dl>
  <div class="row"><button class="btn" type="button" id="suCheck">新しい版があるか確認</button><button class="btn primary" type="button" id="suApply" hidden>新しい版にする</button></div>
  <p class="small" id="suMsg" style="margin:8px 0 0"></p>
  <p class="hint">更新しても、<b>買ったレースの記録・買い目の設定・マザーデータ（3つとも）は消えないよ</b>（このiPhoneの中にそのまま残るよ）。新しい版があるときは、アプリを開いたときに上にお知らせが出るよ。</p>
  <div class="banner warn">⚠️ ホーム画面のアイコンは消さないでね。アイコンを消すと、中の記録も一緒に消えちゃうの。</div>
</div>`}
<div class="card setsec" id="setBackup">
  <h2>バックアップ（記録を守る）</h2>
  ${NATIVE ? '<p class="hint">記録はこのアプリの中に入っているよ。アプリの中にも<b>自動でバックアップ</b>しているけど、機種変更やアプリを消しちゃったときのために、ときどき<b>ファイルに保存</b>してね（「ファイル」アプリやメールなど）。買い目の設定・マザーデータの名前・自分で入れたマザーデータも一緒に保存するよ。ポイント・解放したものはファイルには入らないよ（この端末の中だけ）。</p>'
    : '<p class="hint">記録はこのiPhoneの中だけに入っているよ。ときどき保存しておくと、機種変更やアイコンを消しちゃったときに戻せるよ（ファイルアプリやLINEのKeepなどに保存してね）。買い目の設定・マザーデータの名前・Excelで入れたマザーデータも一緒に保存するよ。</p>'}
  <dl class="kvs"><dt>記録</dt><dd id="sbCount">—</dd><dt>最後のバックアップ</dt><dd id="sbLast">まだしてないよ</dd>${NATIVE ? '<dt>自動バックアップ</dt><dd id="sbAuto">—</dd>' : ''}</dl>
  <div class="row"><button class="btn primary" type="button" id="pwaBackup">バックアップを保存</button><button class="btn" type="button" id="pwaRestore">バックアップから戻す</button><input type="file" id="pwaRestoreFile" accept=".json,application/json" hidden></div>
  <p class="small" id="pwaBkInfo" style="margin:8px 0 0"></p>
</div>`;
    wireSlots(); if (!NATIVE && typeof wireOcr === 'function') wireOcr(); wireUpdate(); wireNativeUpdate(); wireBackup();
  }

  // 判定タブなどから設定タブの各カードへ飛ぶ
  function goSettings(sec) {
    const tb = document.querySelector('.tabbar [data-tab=set]');
    if (tb && getComputedStyle(tb.parentNode).display !== 'none') tb.click(); else { const t2 = document.querySelector('.tabs-top [data-tab=set]'); if (t2) t2.click(); }
    setTimeout(() => { const s = document.getElementById({ ocr: 'setOcr', backup: 'setBackup', mother: 'setMother', data: 'setData', update: 'setUpdate', points: 'setPoints', custom: 'setCustom', mission: 'setMission' }[sec] || 'setMother'); if (s) s.scrollIntoView({ block: 'start' }); }, 60);
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-goset]'); if (b) { e.preventDefault(); goSettings(b.dataset.goset); } });

  // ---- マザーデータ（3つ） ----
  let pending = null, editN = null;
  const L = () => TengelLocal.slots;
  const curEdit = () => editN || L().active();
  const srcText = s => (s.n === 1 && s.source === 'app' ? 'アプリに入っていた大井データ' : s.source === 'excel' ? `Excel${s.file ? '「' + esc(s.file) + '」' : ''}から（${when(s.at)}）` : s.source === 'csv' ? `CSV${s.file ? '「' + esc(s.file) + '」' : ''}から（${when(s.at)}）` : s.source === 'paste' ? `貼り付けで（${when(s.at)}）` : s.source === 'input' ? 'アプリで入力' : '')
    + (s.inputN && s.source !== 'input' ? `・自分で足したレース ${s.inputN}走` : '');
  // マザーデータの枠（2つ目・3つ目）はApp Store版ではPカスタムで解放（15,000P）。解放していない枠は🔒で、編集も使うもできない
  const slotLocked = n => !!(NATIVE && window.TengelWallet && !window.TengelWallet.slotUnlocked(n));
  // 第4.123版（App Store版）：1つ目は テンゲルデータ（中身は 見せない・編集なし）。2〜4つ目は マザーデータ①〜③
  const isFixed = n => !!(L().fixed && L().fixed(n));
  const SNO = n => NATIVE ? (['', 'T', '①', '②', '③'][n] || n) : n;
  const LABEL = n => NATIVE ? (['', 'テンゲルデータ', 'マザーデータ①', 'マザーデータ②', 'マザーデータ③'][n] || 'マザーデータ') : `マザーデータ${n}`;
  const EDIT1 = () => { const ns = []; for (let i = 1; i <= (L().N || 3); i++) if (!isFixed(i) && !slotLocked(i)) ns.push(i); return ns[0] || 1; };
  function slotRowHTML(s, en) {
    if (s.fixed) return `<div class="slotrow fixed${s.active ? ' on' : ''}" data-n="${s.n}">
      <div><div class="sr-name"><span class="sr-no">${SNO(s.n)}</span><b>${esc(s.name)}</b>${s.active ? '<span class="chip cus">使用中</span>' : ''}</div>
        <div class="sr-sub">アプリに入っているデータだよ。中身は見られないよ（レースを足すこともできないよ）</div></div>
      <div class="sr-act">${!s.active && s.count ? '<button class="btn primary" type="button" data-sact="use">使う</button>' : ''}</div>
    </div>`;
    const how = s.count ? `${s.count}走（${span2(s.first, s.last)}）・集計対象 ${s.usable}走${s.formed ? '' : '<br><span class="warnline">⚠️ 判定に使えない形のデータだよ</span>'}` : 'まだ空だよ';
    const src = s.count ? srcText(s) : '';
    if (slotLocked(s.n)) return `<div class="slotrow lock" data-n="${s.n}">
      <div><div class="sr-name"><span class="sr-no">${SNO(s.n)}</span><b>${esc(s.name)}</b></div>
        <div class="sr-sub">Pカスタムで解放すると使えるよ（15,000P）。判定したレースや「まとめてデータを作成」の表で、自分だけのマザーデータを作れるよ</div></div>
      <div class="sr-act"><button class="btn primary" type="button" data-gopt="custom">解放する</button></div>
    </div>`;
    return `<div class="slotrow${s.active ? ' on' : ''}${en === s.n ? ' edit' : ''}" data-n="${s.n}">
      <div><div class="sr-name"><span class="sr-no">${SNO(s.n)}</span><b>${esc(s.name)}</b>${s.active ? '<span class="chip cus">使用中</span>' : ''}</div>
        <div class="sr-sub">${how}${src ? '<br>' + src : ''}</div></div>
      <div class="sr-act">${!s.active && s.count ? '<button class="btn primary" type="button" data-sact="use">使う</button>' : ''}<button class="btn" type="button" data-sact="edit" aria-pressed="${en === s.n}">${en === s.n ? '編集中' : '編集'}</button></div>
    </div>`;
  }
  function paintSlots(forcePanel) {
    const box = $('#slotList'); if (!box) return;
    let en = curEdit(); const list = L().info();
    if (slotLocked(en)) { editN = null; en = curEdit(); if (slotLocked(en)) en = 1; }
    if (isFixed(en)) { if (editN === en) editN = null; en = EDIT1(); }
    box.innerHTML = list.map(s => slotRowHTML(s, en)).join('');
    const ed = $('#slotEdit');
    const busy = ed.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if (forcePanel || ed.dataset.n !== String(en)) renderEdit(en);
    else if (!busy) paintEditMeta(en);
  }
  function paintEditMeta(n) {
    const s = L().info().find(x => x.n === n); if (!s) return;
    const h = $('#seTitle'); if (h) h.textContent = NATIVE ? `${LABEL(n)}${s.name !== LABEL(n) ? `「${s.name}」` : ''}の編集` : `${n}つ目「${s.name}」の編集`;
    const m = $('#seMeta'); if (m) m.innerHTML = s.count ? `<dt>いまのデータ</dt><dd><b>${s.count}走</b>（${span2(s.first, s.last)}）・集計対象 ${s.usable}走${s.formed ? '' : '<br><span class="warnline">⚠️ 判定に使えない形のデータだよ（単勝・3連単・着順が入っていない）</span>'}</dd><dt>入れ方</dt><dd>${srcText(s) || '—'}</dd>` : '<dt>いまのデータ</dt><dd>まだ空だよ</dd>';
    const ud = $('#seUndo'), pv = L().prev(n);
    if (ud) { ud.hidden = !pv; if (pv) ud.textContent = `ひとつ前のデータに戻す（${pv.n}走・${span2(pv.first, pv.last)}）`; delete ud.dataset.ok; }
    const emb = window.__MOTHER || [], rv = $('#seRevert'), cl = $('#seClear');
    if (rv) { rv.hidden = !(n === 1 && s.source !== 'app' && emb.length); rv.textContent = `アプリに入っている大井データ（${emb.length}走）に戻す`; delete rv.dataset.ok; }
    if (cl) { cl.hidden = !(n !== 1 && s.count); cl.textContent = 'このマザーデータを空にする'; delete cl.dataset.ok; }
  }
  function renderEdit(n) {
    const ed = $('#slotEdit'), s = L().info().find(x => x.n === n); if (!ed || !s) return;
    if (s.fixed) { ed.dataset.n = String(n); ed.innerHTML = ''; return; }   // テンゲルデータは 編集の 枠を 出さない
    pending = null; ed.dataset.n = String(n);
    ed.innerHTML = `<h3 id="seTitle"></h3>
      <label for="seName" class="small muted" style="font-weight:700">名前（16文字まで）</label>
      <div class="namerow" style="margin-top:4px"><input id="seName" maxlength="16" autocomplete="off" value="${esc(s.name)}"><button class="btn" type="button" id="seNameSave">名前を保存</button></div>
      <dl class="kvs" id="seMeta"></dl>
      <div class="mdtools">
        <div class="mdt-h">${NATIVE ? 'レースのデータ' : 'レースのデータ（1レースずつ）'}</div>
        <div class="row"><button class="btn primary" type="button" id="mdOpenBtn">レースを見る・直す</button><button class="btn" type="button" id="mdAddBtn">＋レースを1つ入れる</button>${NATIVE ? `<button class="btn" type="button" id="mdBulkBtn">まとめてデータを作成（表）${bgCount() ? `（下書き ${bgCount()}レース）` : ''}</button>` : ''}<button class="btn ghost" type="button" id="mdExpBtn">書き出す（CSV）</button></div>
        <p class="hint">${NATIVE ? '判定したレースは、記録タブで結果を入れたあとの金額の欄の「マザーデータにも入れる」で選んで「記録する」と、ここに入るよ。' : '判定したレースは、判定画面の「結果・収支の記録」で着順を入れて保存すると、ここに入るよ（「マザーデータにも入れる」）。'}判定していないレースは「＋レースを1つ入れる」${NATIVE ? '（たくさんあるときは「まとめてデータを作成（表）」：表に1行＝1レースで打ちこんで、まとめて入れる）' : ''}から入れてね。</p>
        <div id="mdExport" hidden></div>
      </div>
      ${NATIVE ? '<div id="smPreview"></div>' : `      <p class="hint">${n === 1 ? (NATIVE ? '大井のデータ（Excel）を新しくしたら、ファイルを選ぶだけで入れ替えられるよ。' : '大井の姫フィルター（Excel）を更新したら、ファイルを選ぶだけで入れ替えられるよ。') + '<b>検証データ</b>シートのA〜P列（日付〜集計対象）を読むよ。' : 'このマザーデータに入れるデータを選んでね。大井の<b>検証データと同じA〜P列</b>（日付・R・馬場・距離・頭数・単勝1位・3連単1位・1着人気・2着人気・3着人気・3連単5位・3連単10位・馬単払戻・3連単払戻・備考・集計対象）の形なら入るよ。入れ直すと、まるごと新しいデータに替わるよ。'}ファイルは${NATIVE ? 'この端末' : 'このiPhone'}の中で読むだけで、どこにも送らないよ。</p>
      <div class="row" style="margin-top:10px"><button class="btn primary" type="button" id="smPick">Excel・CSVファイルを選ぶ</button><input type="file" id="smFile" accept=".xlsx,.xlsm,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv" hidden></div>
      <div id="smPreview"></div>
      <details style="margin-top:12px"><summary class="small" style="cursor:pointer;font-weight:700">ファイルが選べないとき：コピーして貼り付け</summary>
        <p class="hint">Excelの<b>A〜P列</b>を全部コピーして貼り付けてね。</p>
        <textarea id="smText" rows="4" placeholder="2026/10/08	1	良	1200	12	2.1	18.5	1	3	2	…"></textarea>
        <div class="row" style="margin-top:8px"><button class="btn" type="button" id="smParse">読み取る</button></div>
      </details>`}
      <div class="row" style="margin-top:12px"><button class="btn" type="button" id="seUndo" hidden></button><button class="btn ghost" type="button" id="seRevert" hidden></button><button class="btn danger" type="button" id="seClear" hidden></button></div>`;
    paintEditMeta(n);
    const saveName = () => {
      const v = $('#seName').value;
      L().rename(n, v).then(name => { $('#seName').value = name; toast(`名前を「${name}」にしたよ`); }).catch(e => toast('名前を保存できなかったよ：' + (e && e.message || e), 3600));
    };
    $('#seNameSave').onclick = saveName;
    $('#seName').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); saveName(); e.target.blur(); } };
    $('#mdOpenBtn').onclick = () => mdOpen(n);
    $('#mdAddBtn').onclick = () => mdOpen(n, { add: true });
    if ($('#mdBulkBtn')) $('#mdBulkBtn').onclick = () => bgOpen(n);      // 第4.249版：表で まとめて（入れる 先の 候補は この 枠）
    $('#mdExpBtn').onclick = () => { const p = $('#mdExport'); p.hidden = !p.hidden; if (!p.hidden) mdExportPanel(n, p); };
    if ($('#smPick')) $('#smPick').onclick = () => $('#smFile').click();      // 第4.249版：Excel・CSV・貼り付けで 入れるのは Web版 だけ（App Store版は 表で まとめて）
    // 第4.249版：入力用の Excel の ひな形（第4.123版：「入力用のExcel（ひな形）を保存」）は なくした（App Store版は 表で まとめて 入れる）
    if ($('#smFile')) $('#smFile').onchange = e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      const box = $('#smPreview'); box.innerHTML = '<p class="small" style="margin:8px 0 0"><span class="spin"></span> 「' + esc(f.name) + '」を読んでいるよ…</p>';
      (isCsv(f) ? readCsv(f, tagOf(n)) : readXlsx(f, tagOf(n))).then(res => {
        const why = badShape(res);
        if (why) { pending = null; box.innerHTML = `<div class="banner bad">❌ 「${esc(f.name)}」は入れられないよ。<br>${why}${KEEP}</div>`; return; }
        showPreview(n, res, res.sheet ? `「${f.name}」の${res.sheet}シート` : `「${f.name}」`, { source: isCsv(f) ? 'csv' : 'excel', file: f.name });
      }).catch(err => { pending = null; box.innerHTML = `<div class="banner bad">❌ 読めなかったよ：${err && err.html ? err.message : esc(err && err.message || err)}${KEEP}</div>`; });
    };
    if ($('#smParse')) $('#smParse').onclick = () => {
      const res = parsePaste($('#smText').value, tagOf(n)), box = $('#smPreview');
      if (!res.recs.length) { pending = null; box.innerHTML = `<div class="banner bad">読み取れる行がなかったよ。A〜P列をそのまま貼ってね${res.shape ? '<br>' + shapeMsg(res.shape, '貼り付けた内容') : ''}</div>`; return; }
      const why = badShape(res, '貼り付けた内容');
      if (why) { pending = null; box.innerHTML = `<div class="banner bad">❌ 貼り付けた内容は入れられないよ。<br>${why}${KEEP}</div>`; return; }
      showPreview(n, res, '貼り付けた内容', { source: 'paste' });
    };
    $('#seUndo').onclick = ev => {
      const b = ev.currentTarget, pv = L().prev(n); if (!pv) return;
      if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'ほんとに戻す？（もう一度押してね）'; return; }
      L().undo(n).then(() => { toast(`ひとつ前のデータ（${pv.n}走）に戻したよ`); $('#smPreview').innerHTML = ''; }).catch(e => toast('戻せなかったよ：' + (e && e.message || e), 3600));
    };
    $('#seRevert').onclick = ev => {
      const b = ev.currentTarget, emb = window.__MOTHER || [];
      if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'ほんとに戻す？（もう一度押してね）'; return; }
      const mine = L().rows(1).filter(r => r && r.src).length;
      TengelLocal.replaceRaces(emb, { source: 'app', keepUser: true }).then(() => { toast(`アプリに入っている大井データ（${emb.length}走）に戻したよ${mine ? `。自分で入れたレース（${mine}走）はそのままだよ` : ''}`, 3600); $('#smPreview').innerHTML = ''; });
    };
    $('#seClear').onclick = ev => {
      const b = ev.currentTarget, nm = L().info().find(x => x.n === n).name;
      if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = `ほんとに「${nm}」を空にする？（もう一度押してね）`; return; }
      L().clear(n).then(() => { toast(`「${nm}」を空にしたよ`); $('#smPreview').innerHTML = ''; }).catch(e => toast('空にできなかったよ：' + (e && e.message || e), 3600));
    };
  }
  // 1つ目（大井）：重複転記で消したレース（9/2など）は入れない
  const DROP = new Set(window.__MOTHER_DROP || []);
  function showPreview(n, res, label, info) {
    let dupNote = '';
    if (+n === 1 && DROP.size) {
      const gone = res.recs.filter(r => DROP.has(r.id));
      if (gone.length) {
        const ds = [...new Set(gone.map(r => r.date))].sort().map(x => (+x.slice(5, 7)) + '/' + (+x.slice(8, 10))).join('・');
        res = Object.assign({}, res, { recs: res.recs.filter(r => !DROP.has(r.id)) });
        dupNote = `<br>重複していた${ds}の${gone.length}走は入れないよ。`;
      }
    }
    const d = diff(res.recs, n), box = $('#smPreview'), nm = L().info().find(x => x.n === n).name, empty = !L().rows(n).length, noUse = !usable(res.recs);
    pending = { n, recs: res.recs, info };
    const same = !d.add && !d.chg && !d.del;
    box.innerHTML = `<div class="banner info">${esc(label)}から<b>${res.recs.length}走</b>（${span(res.recs)}）を読み取ったよ。集計対象 ${usable(res.recs)}走。${dupNote}<br>${empty ? `「${esc(nm)}」は空だから、このデータがそのまま入るよ。` : `いまの「${esc(nm)}」と比べて：新しいレース <b>${d.add}</b>走・中身が変わったレース <b>${d.chg}</b>走・なくなるレース <b>${d.del}</b>走${same ? '<br>（いまと同じ内容だよ）' : ''}`}</div>
      ${d.del && !empty ? `<div class="banner warn">いまの「${esc(nm)}」にあって、このファイルにないレースが${d.del}走あるよ。入れ替えると、そのレースは消えるよ（買ったレースの記録は消えないよ）。</div>` : ''}
      ${res.bad ? `<p class="small muted" style="margin:6px 0 0">日付はあるのにRや馬場が読めなかった行が${res.bad}行あったよ（飛ばしたよ）。</p>` : ''}
      ${noUse ? `<div class="banner warn">集計対象（P列）が全部0だから、このままだと判定の参考値や実測（${NATIVE ? '①〜⑤' : '①〜⑦'}）には使われないよ。</div>` : ''}
      <div class="row" style="margin-top:10px">${!empty && (d.add || d.chg) ? `<button class="btn primary" type="button" id="smMerge">足す（いまのレースは残す・新しい${d.add}走${d.chg ? `・変わる${d.chg}走` : ''}）</button>` : ''}<button class="btn ${!empty && (d.add || d.chg) ? '' : 'primary'}" type="button" id="smApply">${empty ? `「${esc(nm)}」に入れる` : '入れ替える（ファイルのとおりにする）'}</button><button class="btn ghost" type="button" id="smCancel">やめる</button></div>
      ${L().rows(n).length ? '<p class="small muted" style="margin:6px 0 0">「足す」は、いまのレースを残したまま、ファイルの新しいレース・変わったレースだけ入れるよ。「入れ替える」は、ファイルの中身だけにするよ（入れたあとでも「ひとつ前のデータに戻す」で、いまのデータに戻せるよ）。</p>' : ''}`;
    $('#smCancel').onclick = () => { pending = null; box.innerHTML = ''; };
    const mg = $('#smMerge');
    if (mg) mg.onclick = ev => {
      if (!pending) return;
      const b = ev.currentTarget, p = pending, cur = new Map(L().rows(p.n).map(r => [r.id, r]));
      const add = p.recs.filter(r => { const o = cur.get(r.id); return !o || CMP.some(k => norm(o[k]) !== norm(r[k])); }).map(r => Object.assign({}, r, { src: 'file', at: new Date().toISOString() }));
      b.disabled = true; b.textContent = '足しているよ…';
      L().upsert(p.n, add).then(() => {
        toast(`「${nm}」に${add.length}走を足したよ`, 3600);
        box.innerHTML = `<div class="banner info">✅ 「${esc(nm)}」に${add.length}走を足したよ（いまのレースはそのまま）。全部で${L().rows(p.n).length}走になったよ。</div>`;
        pending = null;
      }).catch(e => { b.disabled = false; b.textContent = '足す（いまのレースは残す）'; box.insertAdjacentHTML('beforeend', `<div class="banner bad">❌ 足せなかったよ：${esc(e && e.message || e)}</div>`); });
    };
    $('#smApply').onclick = ev => {
      if (!pending) return;
      const b = ev.currentTarget, p = pending;
      if (p.n === 1 && p.recs.length < 50 && !b.dataset.ok) { b.dataset.ok = '1'; b.textContent = `ほんとに入れ替える（${p.recs.length}走だけになるよ）`; return; }
      if (noUse && !b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'それでも入れる（もう一度押してね）'; return; }
      b.disabled = true; b.textContent = '入れているよ…';
      L().replace(p.n, p.recs, p.info).then(() => {
        const act = L().active() === p.n;
        toast(`「${nm}」に${p.recs.length}走を入れたよ`, 3600);
        box.innerHTML = `<div class="banner info">✅ 「${esc(nm)}」に${p.recs.length}走を入れたよ（${when(new Date().toISOString())}）。${act ? `判定と実測（${NATIVE ? '①〜⑤' : '①〜⑦'}）は、このデータで計算しているよ。` : `<div class="row" style="margin-top:8px"><button class="btn primary" type="button" id="smUse">「${esc(nm)}」を使う</button></div>`}</div>`;
        const u = $('#smUse'); if (u) u.onclick = () => L().setActive(p.n).then(() => { toast(`マザーデータを「${nm}」にしたよ`); u.closest('.row').remove(); });
        pending = null;
      }).catch(e => { b.disabled = false; b.textContent = empty ? `「${nm}」に入れる` : '入れ替える（ファイルのとおりにする）'; box.insertAdjacentHTML('beforeend', `<div class="banner bad">❌ 入れられなかったよ：${esc(e && e.message || e)}</div>`); });
    };
  }
  function wireSlots() {
    $('#slotList').onclick = e => {
      const b = e.target.closest('[data-sact]'); if (!b) return;
      const n = +b.closest('.slotrow').dataset.n;
      if (slotLocked(n)) { toast('この枠は、設定タブの「Pカスタム」で解放すると使えるよ（15,000P）', 3600); return; }
      if (isFixed(n) && b.dataset.sact !== 'use') return;
      if (b.dataset.sact === 'use') {
        const nm = L().info().find(x => x.n === n).name;
        L().setActive(n).then(() => toast(`マザーデータを「${nm}」にしたよ`)).catch(err => toast('切り替えられなかったよ：' + (err && err.message || err), 3600));
      } else if (b.dataset.sact === 'edit') {
        editN = n; paintSlots(true);
        const ed = $('#slotEdit'); if (ed) ed.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
    };
    // 第4.249版：設定の「📝 まとめてデータを作成」と 横の「!」（App Store版）。入れる 先の 候補は 編集して いる 枠（テンゲルデータ・🔒 の ときは なし）
    const bo = $('#bgOpenBtn'), bh = $('#bgHelpBtn');
    if (bo) { bgCss(); bgLabels(); bo.onclick = () => { const e = curEdit(); bgOpen(isFixed(e) || slotLocked(e) ? 0 : e); }; }
    if (bh) bh.onclick = () => { if (window.TengelHelp && window.TengelHelp.open('bulk', bh)) return; toast('表に1行＝1レースで打ちこんで「まとめてデータをこれで作成する」を押してね', 4200); };
    TengelLocal.ready.then(() => paintSlots(true)).catch(() => {});
  }

  // ---- マザーデータの中身：レースの一覧・直す・消す・1つずつ入れる・書き出す ----
  // 中身は Excel の検証データと同じ A〜P列（日付・R・馬場・距離・頭数・単勝1位・3連単1位・1着人気・2着人気・3着人気・3連単5位・3連単10位・馬単払戻・3連単払戻・備考・集計対象）
  const AP_HEAD = ['日付', 'R', '馬場', '距離', '頭数', '単勝1位', '3連単1位', '1着人気', '2着人気', '3着人気', '3連単5位', '3連単10位', '馬単払戻', '3連単払戻', '備考', '集計対象'];
  const apRow = r => [String(r.date || '').replace(/-/g, '/'), r.r, r.baba, r.dist, r.n, r.tan1, r.s1, r.p1, r.p2, r.p3, r.s5, r.s10, r.umatanPay, r.sanrenPay, r.note || '', r.cnt == null ? 1 : r.cnt].map(v => v == null ? '' : String(v));
  const sortRows = rows => rows.slice().sort((a, b) => String(a.date).localeCompare(String(b.date)) || a.r - b.r || String(a.id).localeCompare(String(b.id)));
  const idOf = (n, date, r) => String(date).replace(/-/g, '') + '-' + tagOf(n).key + '-' + pad(+r);
  const fmtO = v => v == null || v === '' ? '—' : String(v);
  const fmtY = v => v == null || v === '' ? '—' : (+v).toLocaleString('ja-JP') + '円';
  const resOf = r => r.p1 != null && r.p2 != null ? [r.p1, r.p2, r.p3].filter(v => v != null).join('-') + '人気' : '着順まだ';
  const dlab = d => { const t = new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)); return `${+d.slice(5, 7)}/${+d.slice(8, 10)}（${'日月火水木金土'[t.getDay()]}）`; };
  const today = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const safeName = s => String(s || 'マザーデータ').replace(/[\\/:*?"<>|\s]+/g, '_');
  const derive = r => { try { return T.derive(Object.assign({ id: 'x', venue: '' }, r)); } catch (_) { return null; } };
  // 区切りなしの着順（142 など）を分ける（読み方が1つだけのとき）
  function splitRes(d, max) {
    for (const k of [3, 2]) {
      const found = [];
      const walk = (i, acc) => {
        if (acc.length === k) { if (i === d.length) found.push(acc.slice()); return; }
        for (const w of [1, 2]) { const t = d.slice(i, i + w); if (t.length !== w || t[0] === '0') continue; const x = +t; if (x < 1 || x > max || acc.includes(x)) continue; acc.push(x); walk(i + w, acc); acc.pop(); }
      };
      walk(0, []);
      if (found.length === 1) return found[0];
      if (found.length > 1) return null;
    }
    return null;
  }
  let mdS = null;   // 開いているマザーデータの一覧 { n, ym, open, add }
  function mdCss() {
    if (document.getElementById('mdCss')) return;
    const st = document.createElement('style'); st.id = 'mdCss';
    st.textContent = '#mdSheet{position:fixed;inset:0;z-index:45;background:rgba(8,12,26,.5);display:flex;justify-content:center;align-items:stretch;padding-top:calc(env(safe-area-inset-top,0px) + 10px)}'
      + '#mdSheet .mdbox{width:100%;max-width:780px;background:var(--bg);border-radius:16px 16px 0 0;display:flex;flex-direction:column;min-height:0;box-shadow:0 -8px 30px rgba(0,0,0,.3)}'
      + '#mdSheet .mdhead{display:flex;align-items:center;gap:10px;padding:12px 14px 10px 16px;border-bottom:1px solid var(--line);background:var(--surface);border-radius:16px 16px 0 0}'
      + '#mdSheet .mdhead h3{margin:0;font-size:16px;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
      + '#mdSheet .mdx{flex:none;width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:var(--surface-2);font-size:22px;line-height:1;cursor:pointer;color:var(--ink)}'
      + '#mdSheet .mdbody{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:12px 16px calc(env(safe-area-inset-bottom,0px) + 28px)}'
      + '#mdSheet .mdbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center}#mdSheet .mdbar select{width:auto;min-width:10em;font-weight:700}'
      + '#mdSheet .mdnew{margin-top:12px;border:2px solid var(--lamp);border-radius:var(--r);background:var(--surface);padding:12px}'
      + '#mdSheet .mdnew h4{margin:0 0 10px;font-size:14.5px}'
      + '.mdrow+.mdrow{border-top:1px solid var(--line)}.mdrow.flash{animation:mdfl 1.6s ease-out}@keyframes mdfl{from{background:rgba(226,162,59,.35)}to{background:transparent}}'
      + '.mdmain{width:100%;display:grid;grid-template-columns:2.6em 1.9em minmax(0,1fr) auto;gap:10px;align-items:center;padding:10px 12px;border:0;background:none;cursor:pointer;text-align:left;color:var(--ink)}'
      + '.mdmain:hover{background:var(--surface-2)}.mdf{padding:10px 12px 14px;background:var(--surface-2);border-top:1px dashed var(--line)}'
      + '.mdform .fields{margin-bottom:8px}.mdpv{margin:4px 0 10px;min-height:1.4em}.chip.mdsrc{background:var(--A-bg);color:var(--A);border-color:transparent}'
      + '.mdtools{margin:10px 0 4px;padding:10px 12px;border-radius:10px;border:1px dashed var(--line);background:var(--surface-2)}.mdt-h{font-size:12.5px;font-weight:700;color:var(--muted);margin-bottom:6px}'
      + '.mdo{display:block;font-size:12px;color:var(--muted);line-height:1.45}.mdtsv{font-family:var(--font-mono);font-size:12px;white-space:pre;overflow-x:auto}'
      + '.updbar .nbx{border:0;background:none;color:inherit;font-size:20px;line-height:1;padding:0 2px 0 4px;cursor:pointer;opacity:.75}.updbar a.btn{text-decoration:none}'
      + '@media (prefers-reduced-motion: reduce){.mdrow.flash{animation:none}}';
    document.head.appendChild(st);
  }
  function mdOpen(n, opt) {
    opt = opt || {}; mdCss();
    let sh = $('#mdSheet');
    if (!sh) {
      sh = document.createElement('div'); sh.id = 'mdSheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-labelledby', 'mdTitle');
      sh.innerHTML = '<div class="mdbox"><div class="mdhead"><h3 id="mdTitle"></h3><button class="mdx" type="button" aria-label="閉じる">×</button></div>'
        + '<div class="mdbody"><div class="mdbar"><select id="mdYM" aria-label="月"></select><button class="btn primary" type="button" id="mdNew">＋レースを入れる</button></div>'
        + '<p class="small muted" id="mdSum" style="margin:8px 0 0"></p><div id="mdNewBox"></div><div id="mdList"></div></div></div>';
      document.body.appendChild(sh);
      mdS = { back: document.activeElement, ov: document.documentElement.style.overflow };
      document.documentElement.style.overflow = 'hidden';
      sh.addEventListener('click', mdClick);
      sh.addEventListener('input', e => { const fm = e.target.closest('.mdform'); if (fm) mdPreview(fm); });
      sh.addEventListener('change', e => {
        if (e.target.id === 'mdYM') { mdS.ym = e.target.value; mdS.open = null; mdRender(); return; }
        const fm = e.target.closest('.mdform'); if (fm) mdPreview(fm);
      });
      document.addEventListener('keydown', mdKey);
    }
    const rows = L().rows(n), r0 = opt.id ? rows.find(r => r.id === opt.id) : null;
    Object.assign(mdS, { n, open: r0 ? r0.id : null, add: !!opt.add, ym: r0 ? String(r0.date).slice(0, 7) : (mdS.n === n ? mdS.ym : ''), flash: r0 ? r0.id : null });
    mdRender();
    const x = sh.querySelector('.mdx'); if (x && !opt.add && !r0) x.focus({ preventScroll: true });
    if (opt.add) { const d = $('#mdNewBox input[data-k=date]'); if (d) d.focus({ preventScroll: true }); }
    if (r0) setTimeout(() => { const el = sh.querySelector(`.mdrow[data-id="${CSS.escape(r0.id)}"]`); if (el) el.scrollIntoView({ block: 'start' }); }, 30);
  }
  function mdKey(e) { if (e.key === 'Escape' && $('#mdSheet')) mdClose(); }
  function mdClose() {
    const sh = $('#mdSheet'); if (!sh) return;
    sh.remove(); document.removeEventListener('keydown', mdKey);
    if (mdS) { document.documentElement.style.overflow = mdS.ov || ''; if (mdS.back && mdS.back.focus) mdS.back.focus({ preventScroll: true }); }
    mdS = null;
  }
  // データが変わったら（ほかの画面で保存したときなど）一覧を出し直す。入力中は出し直さない
  function mdRefresh() {
    const sh = $('#mdSheet'); if (!sh || !mdS) return;
    const a = document.activeElement;
    if (a && sh.contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && a.id !== 'mdYM') return;
    mdRender();
  }
  function mdRender() {
    const sh = $('#mdSheet'); if (!sh || !mdS) return;
    const n = mdS.n, s = L().info().find(x => x.n === n); if (!s) return;
    $('#mdTitle').textContent = `「${s.name}」のレース`;
    const rows = L().rows(n);
    const yms = [...new Set(rows.map(r => String(r.date).slice(0, 7)))].sort().reverse();
    if (!mdS.ym || (mdS.ym !== 'all' && !yms.includes(mdS.ym))) mdS.ym = yms[0] || 'all';
    $('#mdYM').innerHTML = yms.map(ym => `<option value="${ym}"${ym === mdS.ym ? ' selected' : ''}>${ym.slice(0, 4)}年${+ym.slice(5, 7)}月（${rows.filter(r => String(r.date).startsWith(ym)).length}走）</option>`).join('')
      + `<option value="all"${mdS.ym === 'all' ? ' selected' : ''}>すべて（${rows.length}走）</option>`;
    $('#mdSum').textContent = rows.length ? `${rows.length}走（${span2(s.first, s.last)}）・集計対象 ${s.usable}走${s.inputN ? `・うち自分で入れた ${s.inputN}走` : ''}。レースを押すと、直したり消したりできるよ` : 'まだレースが入っていないよ。「＋レースを入れる」から入れてね';
    // 新しいレースを入れる欄
    const nb = $('#mdNewBox');
    if (mdS.add) {
      if (!nb.querySelector('.mdform')) {
        const t = today(), same = rows.filter(r => r.date === t), lastR = same.reduce((m, r) => Math.max(m, +r.r || 0), 0);
        const base = { date: t, r: Math.min(16, lastR + 1 || 1), baba: same.length ? same[same.length - 1].baba : '', cnt: 1 };
        nb.innerHTML = `<div class="mdnew"><h4>レースを1つ入れる</h4>${mdFormHTML(base, true)}</div>`;
        mdPreview(nb.querySelector('.mdform'));
      }
    } else nb.innerHTML = '';
    // 一覧（日付ごと・新しい日が上）
    const list = sortRows(rows.filter(r => mdS.ym === 'all' || String(r.date).startsWith(mdS.ym))).reverse();
    const groups = new Map(); list.forEach(r => { if (!groups.has(r.date)) groups.set(r.date, []); groups.get(r.date).push(r); });
    let h = '';
    groups.forEach((rs, d) => { h += `<div class="dgroup"><h3>${dlab(d)}<span class="muted">${rs.length}レース</span></h3><div class="lrows">${rs.slice().sort((a, b) => a.r - b.r).map(mdRowHTML).join('')}</div></div>`; });
    $('#mdList').innerHTML = h || '';
    $$('#mdList .mdform').forEach(mdPreview);
    if (mdS.flash) { const el = $(`#mdList .mdrow[data-id="${CSS.escape(mdS.flash)}"]`); if (el) el.classList.add('flash'); mdS.flash = null; }
  }
  function mdRowHTML(r) {
    const open = mdS.open === r.id, dv = derive(r), Ly = dv ? dv.L : '?';
    const hit = dv && dv.has12 ? (dv.hit ? `第${dv.hit}的中` : '外れ') : '';
    return `<div class="mdrow" data-id="${esc(r.id)}"><button class="mdmain" type="button" aria-expanded="${open}"><span class="lr-r">${esc(r.r)}R</span><span class="lb L${Ly}">${Ly}</span>
      <span class="lmid"><span class="k">${esc(r.baba || '—')}・${r.dist ? esc(r.dist) + 'm' : '—'}・${r.n ? esc(r.n) + '頭' : '—'}</span>
      <span class="mdo">単勝1位 ${esc(fmtO(r.tan1))}・3連単1位 ${esc(fmtO(r.s1))}</span>
      <span class="mdo">${esc(resOf(r))}${dv && dv.has12 ? '（' + esc(dv.pair) + '）' : ''}${r.umatanPay != null || r.sanrenPay != null ? `<br>払戻：馬単 ${esc(fmtY(r.umatanPay))}・3連単 ${esc(fmtY(r.sanrenPay))}` : ''}</span></span>
      <span class="lend">${hit ? `<span class="stc ${dv.hit ? 'hit' : 'miss'}">${hit}</span>` : ''}${r.src ? '<span class="chip mdsrc">自分で入力</span>' : ''}${Number(r.cnt == null ? 1 : r.cnt) !== 1 ? '<span class="chip">集計外</span>' : ''}</span></button>
      ${open ? `<div class="mdf">${mdFormHTML(r, false)}</div>` : ''}</div>`;
  }
  function mdFormHTML(r, isNew, btns, compact) {
    const v = k => r[k] == null ? '' : String(r[k]);
    const cnt = Number(r.cnt == null ? 1 : r.cnt) === 1;
    const res = r.p1 != null ? [r.p1, r.p2, r.p3].filter(x => x != null).join('-') : '';
    // compact（まとめて入力の カード）：見本の 数は「例 …」・払戻と 記録用の 欄は「あれば」に たたむ（1画面で 入れて 次へ）
    const f = (s, lab, k, im, ph, extra) => `<div class="f ${s}"><label>${lab}</label><input type="number" inputmode="${im}" data-k="${k}" value="${esc(v(k))}"${ph ? ` placeholder="${compact && /^[0-9.]+$/.test(ph) ? '例 ' + ph : ph}"` : ''}${extra || ''}></div>`;
    const more = `${f('s3', '馬単の払戻（100円）', 'umatanPay', 'numeric', 'あれば')}${f('s3', '3連単の払戻（100円）', 'sanrenPay', 'numeric', 'あれば')}
        ${f('s3', '3連単5位オッズ（記録用）', 's5', 'decimal', '', ' step="0.1"')}${f('s3', '3連単10位オッズ（記録用）', 's10', 'decimal', '', ' step="0.1"')}
        <div class="f s6"><label>備考</label><input data-k="note" maxlength="200" value="${esc(v('note'))}"></div>
        <div class="f s6"><span class="lab">集計（参考的中率・実測）</span><div class="seg" data-k="cnt"><button type="button" data-v="1" aria-pressed="${cnt}">集計に入れる</button><button type="button" data-v="0" aria-pressed="${!cnt}">入れない</button></div></div>`;
    const moreOpen = !cnt || ['umatanPay', 'sanrenPay', 's5', 's10', 'note'].some(k => v(k) !== '');
    return `<div class="mdform" data-id="${esc(isNew ? '' : r.id)}">
      <div class="fields">
        <div class="f s3"><label>日付</label><input type="date" data-k="date" value="${esc(v('date'))}"></div>
        <div class="f s3"><label>レース</label><select data-k="r">${Array.from({ length: 16 }, (_, i) => `<option value="${i + 1}"${+r.r === i + 1 ? ' selected' : ''}>${i + 1}R</option>`).join('')}</select></div>
        <div class="f s6"><span class="lab">馬場状態</span><div class="seg" data-k="baba">${BABA.map(b => `<button type="button" data-v="${b}" aria-pressed="${r.baba === b}">${b}</button>`).join('')}</div></div>
        ${f('s3', '距離(m)', 'dist', 'numeric', '1200')}${f('s3', '出走頭数', 'n', 'numeric', '12')}
        ${f('s3', '単勝1位オッズ', 'tan1', 'decimal', '2.1', ' step="0.1"')}${f('s3', '3連単1位オッズ', 's1', 'decimal', '28.6', ' step="0.1"')}
        <div class="f s6"><label>着順（人気）1着-2着-3着</label><input data-k="res" inputmode="decimal" data-dash autocomplete="off" value="${esc(res)}" placeholder="例 1.4.2（「.」で区切る・3着はなくてもOK）"></div>
        ${compact ? `<details class="f s6 mdmore"${moreOpen ? ' open' : ''}><summary>払戻・3連単5位／10位・備考・集計（あれば）</summary><div class="fields">${more}</div></details>` : more}
      </div>
      <p class="small mdpv" data-k="pv"></p>
      ${btns != null ? btns : `<div class="row"><button class="btn primary" type="button" data-md="save">${isNew ? 'このレースを入れる' : '保存'}</button><button class="btn ghost" type="button" data-md="cancel">やめる</button>${isNew ? '' : '<button class="btn danger" type="button" data-md="del">このレースを消す</button>'}</div>`}
    </div>`;
  }
  // フォームを読む（足りない・おかしいところは errs、注意は warns）
  function mdRead(fm) {
    const g = k => { const el = fm.querySelector(`[data-k="${k}"]`); return el ? String(el.value).trim() : ''; };
    const seg = k => { const b = fm.querySelector(`[data-k="${k}"] button[aria-pressed="true"]`); return b ? b.dataset.v : ''; };
    const errs = [], warns = [];
    const date = g('date'), r = +g('r'), baba = seg('baba'), n = num(g('n')), dist = num(g('dist')), tan1 = num(g('tan1')), s1 = num(g('s1'));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) errs.push('日付');
    if (!(r >= 1 && r <= 16)) errs.push('レース');
    if (BABA.indexOf(baba) < 0) errs.push('馬場状態');
    if (!(dist > 0)) errs.push('距離');
    if (!(n >= 2 && n <= 18 && n % 1 === 0)) errs.push('出走頭数（2〜18）');
    if (!(tan1 >= 1)) errs.push('単勝1位オッズ');
    if (!(s1 >= 1)) errs.push('3連単1位オッズ');
    else if (tan1 >= 1 && s1 < tan1) errs.push('3連単1位オッズ（単勝1位より小さいよ）');
    let p = [null, null, null];
    const raw = z2h(g('res')).trim();
    let rs = raw.split(/[^0-9]+/).filter(Boolean).map(Number);
    if (rs.length === 1 && /^\d{2,}$/.test(raw)) { const sp = splitRes(raw, n || 18); if (sp) rs = sp; }
    if (rs.length) {
      const xs = rs.slice(0, 3);
      if (xs.length < 2) errs.push('着順（1着と2着は入れてね）');
      else if (new Set(xs).size !== xs.length) errs.push('着順（同じ人気が重なっているよ）');
      else if (xs.some(x => x < 1 || (n && x > n))) errs.push('着順（頭数より大きい人気があるよ）');
      else p = [xs[0], xs[1], xs[2] == null ? null : xs[2]];
    }
    const cnt = seg('cnt') === '0' ? 0 : 1;
    if (cnt === 1 && p[0] == null && !errs.length) warns.push('着順がないと、集計（参考的中率・実測）には入らないよ');
    const pay = k => { const x = num(g(k)); if (x != null && x < 0) errs.push('払戻'); return x; };
    const row = { date, r, baba, dist, n, tan1, s1, p1: p[0], p2: p[1], p3: p[2], s5: num(g('s5')), s10: num(g('s10')), umatanPay: pay('umatanPay'), sanrenPay: pay('sanrenPay'), note: g('note'), cnt };
    return { row, errs, warns };
  }
  // 入れる前に、そのレースの判定と結果を見せる（入れ間違いに気づけるように）
  function mdPreview(fm) {
    const el = fm.querySelector('[data-k=pv]'); if (!el) return;
    const { row, errs, warns } = mdRead(fm);
    if (errs.length) { el.innerHTML = `<span class="warnline">入れてね：${esc(errs.join('・'))}</span>`; return; }
    const dv = window.TengelZones && mdS ? window.TengelZones.use(mdS.n, () => derive(row)) : derive(row); if (!dv) { el.textContent = ''; return; }      // 第4.321版：入れる 先の データの 買い目で 見る
    const parts = [`${T.KUBUN_LABEL[dv.kubun] || ''}（比 ${dv.hi != null ? dv.hi.toFixed(1) : '—'}）`];
    if (dv.has12) parts.push(`着順 ${dv.pair}${dv.z3 ? '→' + dv.z3 : ''}：${dv.hit ? `第${dv.hit}ゾーン的中${dv.tri ? '・3連単ゾーンも的中' : ''}` : '推奨ゾーンの外'}`);
    el.innerHTML = '→ ' + esc(parts.join('　')) + (warns.length ? `<br><span class="warnline">${esc(warns.join('・'))}</span>` : '');
  }
  async function mdClick(e) {
    if (e.target.closest('.mdx') || e.target.id === 'mdSheet') { mdClose(); return; }
    if (e.target.closest('#mdNew')) { mdS.add = true; mdS.open = null; mdRender(); const d = $('#mdNewBox input[data-k=date]'); if (d) { d.focus({ preventScroll: true }); $('#mdNewBox').scrollIntoView({ block: 'nearest' }); } return; }
    const sb = e.target.closest('.mdform .seg button');
    if (sb) { $$('button', sb.parentElement).forEach(x => x.setAttribute('aria-pressed', String(x === sb))); mdPreview(sb.closest('.mdform')); return; }
    const main = e.target.closest('.mdmain');
    if (main) { const id = main.closest('.mdrow').dataset.id; mdS.open = mdS.open === id ? null : id; mdS.add = false; mdRender(); return; }
    const b = e.target.closest('[data-md]'); if (!b) return;
    const fm = b.closest('.mdform'), n = mdS.n, oldId = fm.dataset.id || '';
    if (b.dataset.md === 'cancel') { if (oldId) mdS.open = null; else mdS.add = false; mdRender(); return; }
    if (b.dataset.md === 'del') {
      if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'ほんとに消す？（もう一度押してね）'; return; }
      b.disabled = true;
      try { const r = L().rows(n).find(x => x.id === oldId); await L().remove(n, [oldId]); mdS.open = null; mdRender(); toast(`${r ? dlab(r.date) + ' ' + r.r + 'R' : 'レース'}を消したよ`); }
      catch (err) { b.disabled = false; toast('消せなかったよ：' + (err && err.message || err), 4200); }
      return;
    }
    // 保存
    const { row, errs } = mdRead(fm);
    if (errs.length) { mdPreview(fm); toast('入れてね：' + errs.join('・'), 3600); return; }
    const t = tagOf(n), id = idOf(n, row.date, row.r), rows = L().rows(n);
    const exist = rows.find(x => x.id === id), old = oldId ? rows.find(x => x.id === oldId) : null;
    if (exist && id !== oldId && !b.dataset.ok) { b.dataset.ok = '1'; b.textContent = `${dlab(row.date)} ${row.r}Rはもう入っているよ。上書きする？（もう一度押してね）`; return; }
    const rec = Object.assign({}, old || exist || {}, row, { id, venue: t.venue, surface: (old && old.surface) || 'ダ', src: 'input', at: new Date().toISOString() });
    b.disabled = true;
    try {
      await L().upsert(n, [rec]);
      if (oldId && oldId !== id) await L().remove(n, [oldId]);
      toast(`${dlab(row.date)} ${row.r}Rを${old ? '直した' : '入れた'}よ`);
      Object.assign(mdS, { open: null, add: false, ym: row.date.slice(0, 7), flash: id });
      mdRender();
    } catch (err) { b.disabled = false; toast('保存できなかったよ：' + (err && err.message || err), 4200); }
  }
  // ---- まとめてデータを作成（表・App Store版・第4.249版） ----
  // まさちゃん（2026/11/29 18:01）「1番改善したいのが、まとめてデータを入れるのがExcelだとやっぱり分かりにくいし使いにくい。…アプリ内にExcelのような雛壇の項目を作成し、
  //   まとめてデータを作成する。の項目をタップすると、1ページ分のスマホでも打ちやすい大きさのデータを打ち込む雛壇が表示されて、2ページ目も必要な場合は、➕ボタンで2ページ目を追加、
  //   最大何ページまで追加できるかは、アプリの動作に影響が出ない範囲で姫の判断に任せる。…まとめてデータをこれで作成する、のボタンを設置して、タップすると、どのマザーデータに追加するか
  //   選べるようにする。あと、着順は馬番じゃなく、馬の人気順で打ち込んでね！みたいな説明を上に追加してほしい！…最初のまとめてデータを作成のボタンの隣にビックリマーク」
  //   ・1ページ＝10レース（1行＝1レース・Excel の 検証データと 同じ 列）。➕で ページを 足す：20ページ（200レース）まで → 第4.335版から 100ページ（1,000レース）まで。見せるのは 今の ページ だけ（重く ならない）
  //   ・日付・馬場は 空けると 上の 行を 引きつぐ・R は 空けると 上の 行の ＋1（うすい 字で 見せる）。打ちまちがいは 赤（行の 番号に「!」・下に 何が ちがうか）
  //   ・下書きは この 端末の 中（localStorage：tengel.bulkgrid）。前の カードの まとめて入力（第4.124版：tengel.bulk）の 下書きは 表に 引きつぐ
  //   ・「まとめてデータをこれで作成する」→ 入れる マザーデータを 選ぶ（テンゲルデータには 入れられない・解放して いない 枠は 🔒）→ もう 入って いる レースは「上書き」か「とばす」
  //     入れた 行は 下書きから 外す（赤い 行は 残る）
  //   ・第4.335版（まさちゃん 2027/1/2 03:06「まとめてデータ作成は、やっぱりExcelでも入れられるようにできる？ できる場合は、雛形も作成して！」）：
  //     表の 上の「Excelから入れる」「雛形をダウンロード」（下の bgXl…）。上限は 100ページ（1,000レース：見せるのは 今の 10行 だけ なので 重く ならない）
  const BG_ROWS = 10, BG_MAXP = 100, BG_KEY = 'tengel.bulkgrid', BG_MAX = BG_ROWS * BG_MAXP;
  // 列：[キー, 見出し, 打ち方（numeric・decimal・sel・text）, 幅（px）, 1行目の 例]
  const BG_COLS = [['d', '日付', 'decimal', 86, '11/29'], ['r', 'R', 'numeric', 54, '1'], ['b', '馬場', 'sel', 84, ''], ['dist', '距離', 'numeric', 78, '1200'], ['n', '頭数', 'numeric', 62, '12'],
    ['t1', '単勝1位', 'decimal', 82, '2.1'], ['s1', '3連単1位', 'decimal', 90, '28.6'], ['p1', '1着', 'numeric', 58, '1'], ['p2', '2着', 'numeric', 58, '4'], ['p3', '3着', 'numeric', 58, '2'],
    ['s5', '3連単5位', 'decimal', 90, ''], ['s10', '3連単10位', 'decimal', 96, ''], ['um', '馬単払戻', 'numeric', 96, ''], ['sp', '3連単払戻', 'numeric', 104, ''], ['note', '備考', 'text', 160, '']];
  const BG_KEYS = BG_COLS.map(c => c[0]), BG_NAME = BG_COLS.reduce((o, c) => (o[c[0]] = c[1], o), {});
  let bgS = null;   // { rows, page, pre（入れる 先の 候補の 枠）, pick（入れる 先を 選んで いる）, ask（上書きの 確かめ）, back, ov }
  const bgBlank = () => BG_KEYS.reduce((o, k) => (o[k] = '', o), {});      // ほかに c＝'0'（Excel の 集計対象が 0：集計に 入れない 行）が つく ことが ある
  const bgStr = v => v == null ? '' : String(v);
  const bgIsEmpty = r => !r || BG_KEYS.every(k => bgStr(r[k]).trim() === '');
  const bgShort = iso => { const y = +iso.slice(0, 4), m = +iso.slice(5, 7), d = +iso.slice(8, 10); return (y === +today().slice(0, 4) ? '' : y + '/') + m + '/' + d; };
  function bgLoadRaw() { try { const o = JSON.parse(localStorage.getItem(BG_KEY) || 'null'); return o && Array.isArray(o.rows) ? o : null; } catch (_) { return null; } }
  function bgPad(rows) {
    const out = (rows || []).slice(0, BG_MAX).map(r => { const o = bgBlank(); BG_KEYS.forEach(k => { o[k] = bgStr(r && r[k]); }); if (r && bgStr(r.c) === '0') o.c = '0'; return o; });
    const need = Math.max(BG_ROWS, Math.ceil(out.length / BG_ROWS) * BG_ROWS);
    while (out.length < need) out.push(bgBlank());
    return out;
  }
  const bgUsed = rows => { let last = rows.length; while (last > 0 && bgIsEmpty(rows[last - 1])) last--; return last; };
  function bgSaveNow() {
    if (!bgS) return;
    try { const k = bgUsed(bgS.rows); if (!k) localStorage.removeItem(BG_KEY); else localStorage.setItem(BG_KEY, JSON.stringify({ v: 1, rows: bgS.rows.slice(0, k), page: bgS.page })); } catch (_) { /* 下書きは 残せないだけ */ }
  }
  let bgT = 0;
  const bgSave = () => { clearTimeout(bgT); bgT = setTimeout(bgSaveNow, 300); };
  const bgCount = () => { const o = bgLoadRaw(); return o ? o.rows.filter(r => !bgIsEmpty(r)).length : 0; };
  // 前の カードの まとめて入力（第4.124版：tengel.bulk＝{ 枠: [行] }）の 下書きを 表の 行に（日付・R・馬場も 書いて おく）
  function bgMigrate(rows) {
    let old = null; try { old = JSON.parse(localStorage.getItem('tengel.bulk') || 'null'); } catch (_) { old = null; }
    if (!old || typeof old !== 'object') return rows;
    const add = [];
    Object.keys(old).forEach(n => (Array.isArray(old[n]) ? old[n] : []).forEach(r => {
      if (!r || !/^\d{4}-\d{2}-\d{2}$/.test(r.date || '') || !r.r) return;
      add.push({ d: r.date.replace(/-0?/g, '/'), r: bgStr(r.r), b: r.baba || '', dist: bgStr(r.dist), n: bgStr(r.n), t1: bgStr(r.tan1), s1: bgStr(r.s1), p1: bgStr(r.p1), p2: bgStr(r.p2), p3: bgStr(r.p3),
        s5: bgStr(r.s5), s10: bgStr(r.s10), um: bgStr(r.umatanPay), sp: bgStr(r.sanrenPay), note: bgStr(r.note) });
    }));
    try { localStorage.removeItem('tengel.bulk'); } catch (_) { /* なし */ }
    return add.length ? rows.slice(0, bgUsed(rows)).concat(add) : rows;
  }
  // 日付の 打ち方：「11/29」「11.29」「1129」「2026/11/29」「2026.11.29」「20261129」（年が ない ときは 上の 行に 一番 近い 年・上の 行が なければ 今年で、1か月より 先なら 前の 年）
  function bgDate(raw, prevIso) {
    const t = z2h(raw).trim().replace(/[年月]/g, '/').replace(/[日\s]/g, '').replace(/\/$/, ''); if (!t) return null;
    let y = null, m, d, x;
    if ((x = /^(\d{4})[\/.\-](\d{1,2})[\/.\-](\d{1,2})$/.exec(t)) || (x = /^(\d{4})(\d{2})(\d{2})$/.exec(t))) { y = +x[1]; m = +x[2]; d = +x[3]; }
    else if ((x = /^(\d{1,2})[\/.\-](\d{1,2})$/.exec(t)) || (x = /^(\d{1,2})(\d{2})$/.exec(t))) { m = +x[1]; d = +x[2]; }
    else return 'bad';
    if (!(m >= 1 && m <= 12 && d >= 1 && d <= 31)) return 'bad';
    if (y == null) {
      const now = Date.parse(today()), at = v => Date.UTC(v, m - 1, d), DAY = 864e5;
      if (!prevIso) { y = +today().slice(0, 4); if (at(y) - now > 31 * DAY) y -= 1; }
      else {      // 第4.335版：上の 行に 一番 近い 年（12/31 の 次の「1/5」は 次の 年・1/5 の 次の「12/28」は 前の 年）。今日より 後の 日は、ほかに 近い 日が ない ときだけ（1か月 先まで）
        const t0 = Date.parse(prevIso), py = +prevIso.slice(0, 4), cs = [py, py + 1, py - 1].filter(v => at(v) - now <= 31 * DAY).sort((a, b) => Math.abs(at(a) - t0) - Math.abs(at(b) - t0));
        const past = cs.filter(v => at(v) <= now && Math.abs(at(v) - t0) <= 200 * DAY);
        y = past.length ? past[0] : cs.length ? cs[0] : py;
      }
    }
    const dt = new Date(Date.UTC(y, m - 1, d));
    return y >= 2000 && y <= 2100 && dt.getUTCMonth() === m - 1 ? y + '-' + pad(m) + '-' + pad(d) : 'bad';
  }
  // 日付を 表に 書く 字：今年の 日付は 年を 書かない（11/29）。上の 行の 日付（prev）に 近い 年で 読むと ちがう 年に なる ときは 年も 書く（第4.335版）
  const bgPut = (iso, prev) => { const t = bgShort(iso); return bgDate(t, prev) === iso ? t : iso.replace(/-0?/g, '/'); };
  // 表を 読む：行ごとに { i, empty, rec（マザーデータの 1レース）, errs:[[列, 文]], warn, inh:{ d, r, b }（引きつぐ 値） }
  function bgParse(rows) {
    // 引きつぐ 値（最後に ちゃんと 読めた 日付・R・馬場）。打った 値が おかしい（赤い）ときは そこで 引きつぎを 止める：下の 行が もっと 上の 日付で 入って しまわない ように（第4.335版）
    const out = [], seen = {}; let pd = '', pr = null, pb = '', dx = false, rx = false, bx = false;
    rows.forEach((c, i) => {
      const g = k => bgStr(c[k]).trim();
      const nextR = !rx && pr != null && pr < 16 ? pr + 1 : null;      // 16R の 次は 引きつがない（R を 打ってね）
      const inh = { d: dx ? '' : pd, r: nextR != null ? String(nextR) : '', b: bx ? '' : pb };
      if (bgIsEmpty(c)) { out.push({ i, empty: true, inh, errs: [] }); return; }
      const errs = [], E = (k, m) => { if (!errs.some(e => e[0] === k)) errs.push([k, m]); };
      let date = g('d') ? bgDate(g('d'), pd) : dx ? null : (pd || null);
      if (date === 'bad') { E('d', '日付（1129・11.29・11/29の形）'); date = null; } else if (!date) E('d', dx ? '日付（上の赤い日付を直してね）' : '日付');
      const nd = !!(g('d') && date && pd && date !== pd); if (nd) inh.r = '1';      // 日付を 打って 新しい 日に なった 行の R は 1R から（12R の 次の 日が 13R に ならない：第4.335版）
      const r = g('r') ? num(g('r')) : nd ? 1 : nextR;
      if (!(r >= 1 && r <= 16 && r % 1 === 0)) E('r', !g('r') && rx ? 'R（上の赤いRを直してね）' : 'R（1〜16）');
      const baba = g('b') || (bx ? '' : pb);
      if (BABA.indexOf(baba) < 0) E('b', g('b') ? `馬場（「${g('b').slice(0, 8)}」を選び直してね）` : bx ? '馬場（上の赤い馬場を直してね）' : '馬場');
      const dist = num(g('dist')), n = num(g('n')), tan1 = num(g('t1')), s1 = num(g('s1'));
      if (!(dist > 0)) E('dist', '距離');
      if (!(n >= 2 && n <= 18 && n % 1 === 0)) E('n', '頭数（2〜18）');
      if (!(tan1 >= 1)) E('t1', '単勝1位オッズ');
      if (!(s1 >= 1)) E('s1', '3連単1位オッズ'); else if (tan1 >= 1 && s1 < tan1) E('s1', '3連単1位オッズ（単勝1位より小さいよ）');
      const PK = ['p1', 'p2', 'p3'], ps = PK.map(k => g(k) === '' ? null : num(g(k)));
      let p = [null, null, null], warn = '';
      if (PK.some(k => g(k) !== '')) {      // 数で ない 字（「的中」など）も まちがいに する（前は 空と 同じに 見て いた：第4.335版）
        const badAt = ps.findIndex((x, j) => g(PK[j]) !== '' && !(x >= 1 && x % 1 === 0 && (!(n >= 2) || x <= n)));
        const xs = ps.filter(x => x != null);
        if (badAt >= 0) E(PK[badAt], '着順（1〜頭数の人気）');
        else if (ps[0] == null || ps[1] == null) E(ps[0] == null ? 'p1' : 'p2', '着順（1着と2着は入れてね）');
        else if (new Set(xs).size !== xs.length) E(ps[2] != null && (ps[2] === ps[0] || ps[2] === ps[1]) ? 'p3' : 'p2', '着順（同じ人気が重なっているよ）');
        else p = ps;
      } else warn = '着順なし';
      const opt = k => { const v = g(k); if (v === '') return null; const x = num(v); if (x == null || x < 0) { E(k, BG_NAME[k]); return null; } return x; };
      const rec = { date, r, baba, dist, n, tan1, s1, p1: p[0], p2: p[1], p3: p[2], s5: opt('s5'), s10: opt('s10'), umatanPay: opt('um'), sanrenPay: opt('sp'), note: g('note').slice(0, 200), cnt: bgStr(c.c) === '0' ? 0 : 1 };
      const key = date && r >= 1 ? date + '|' + r : '';
      if (key && seen[key] != null) E('r', `同じ日付・Rが${seen[key] + 1}行目にあるよ`);
      else if (key) seen[key] = i;
      out.push({ i, empty: false, rec, errs, warn, inh, over: !g('r') && !nd && !rx && pr === 16 });
      if (date) { pd = date; dx = false; } else if (g('d')) dx = true;
      if (r >= 1 && r <= 16 && r % 1 === 0) { pr = r; rx = false; } else if (g('r')) rx = true;
      if (BABA.indexOf(baba) >= 0) { pb = baba; bx = false; } else if (g('b')) bx = true;
    });
    return out;
  }
  // 行を 抜き出す：上に 来る 行が 変わっても、日付・R・馬場が 変わらない ように 書いて おく（第4.335版）
  //   Pz＝元の 表を 読んだ もの（bgParse）から 抜き出す 行・rows＝元の 表・prev＝上に 来る 行の 日付（なければ ''）
  //   cut＝false：作成した あとに 残る 赤い 行（とびとび なので、引きついで いた 値を どの 行にも 書く）
  //   cut＝true ：Excel の つづいた 行（はじめの 行だけ 書く。ファイルの 中でも 分からない 所は「？」＝赤。下書きの 日付を だまって 引きつがない）
  function bgAlone(Pz, rows, prev, cut) {
    return Pz.map((x, j) => {
      const r = Object.assign({}, rows[x.i]), c = x.rec, no = k => bgStr(r[k]).trim() === '', put = !cut || !j;
      if (c.date && (put || !no('d'))) r.d = bgPut(c.date, prev); else if (cut && !j && no('d')) r.d = '？';
      if (c.date) prev = c.date;
      if (put && no('r')) r.r = c.r >= 1 && c.r <= 16 ? String(c.r) : x.over ? '17' : cut ? '？' : '';      // 16R の 下の 空の R は「17」（赤い まま）
      if (put && no('b')) r.b = c.baba || (cut ? '？' : '');
      return r;
    });
  }
  // ---- Excel から 入れる・雛形（第4.335版・App Store版） ----
  // まさちゃん（2027/1/2 03:06）「まとめてデータ作成は、やっぱりExcelでも入れられるようにできる？ できる場合は、雛形も作成して！」
  //   ・「Excelから入れる」：選んだ ファイル（.xlsx・CSV）の レースを 表に 入れる → 赤い 行は 表で 直して、いつもの「まとめてデータをこれで作成する」。端末の 中で 読むだけ（どこにも 送らない）
  //     列は 見出しの 名前で 見る（日付・R・馬場・距離・頭数・単勝1位・3連単1位・1着〜3着・3連単5位・10位・払戻・備考・集計対象）。見出しが ない ファイルは「書き出す（CSV）」と 同じ A〜P列の 順
  //     着順は「結果」の 1列（1位-4位-2位・1-4-2）でも 読む。レースの シートが 何枚も ある ときは、どれを 入れるか 聞く（全部 つなげる ことも できる）
  //     A列が「例」で 始まる 行（雛形の 記入例）は とばす。1,000レースより 多い ファイルは、どこから 入れるか 選ぶ。打ちかけの 下書きが ある ときは「後ろに足す」か「入れ替える」
  //   ・「雛形をダウンロード」（03:21「雛形はダウンロードできるようにしてね！」）：アプリの 中の bulk_template.xlsx（templates/make_template.py）を 共有シートで 渡す（「ファイル」に保存・AirDrop など）
  const XL_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', XL_TPL = 'テンゲル_まとめてデータ_雛形.xlsx', XL_BIG = 25e6;
  const XL_HEAD = { d: ['日付', '日付け', '日', '月日', '開催日', '年月日'], r: ['R', 'レース', 'レース番号'], b: ['馬場', '馬場状態'], dist: ['距離'], n: ['頭数', '出走頭数', '出馬数', '出馬頭数'],
    t1: ['単勝1位', '単勝1番'], s1: ['3連単1位', '3連単1番'], p1: ['1着'], p2: ['2着'], p3: ['3着'], s5: ['3連単5位', '3連単5番'], s10: ['3連単10位', '3連単10番'],
    um: ['馬単払戻'], sp: ['3連単払戻'], note: ['備考', 'メモ'], c: ['集計対象', '集計'], res: ['結果', '着順'] };
  const XL_NEED = ['d', 'r', 'b', 'dist', 'n', 't1', 's1'], XL_ORDER = ['d', 'r', 'b', 'dist', 'n', 't1', 's1', 'p1', 'p2', 'p3', 's5', 's10', 'um', 'sp', 'note', 'c'];
  const nk = v => String(v == null ? '' : v).normalize('NFKC');
  const xlName = v => nk(v).replace(/\s+/g, '').replace(/\([^)]*\)/g, '').replace(/三連単/g, '3連単').replace(/(オッズ|人気|順位|金)+$/, '').toUpperCase();
  const xlErr = m => { const e = new Error(m); e.xl = true; return e; };
  // 1つの セル → 表に 打つ 字（数は そのまま・「3番人気」「1400m」「12頭」「2.1倍」「¥1,230」の ような 字は 数だけに。読めない 字は そのまま 入れて 赤く する）
  function xlCell(k, v) {
    if (v == null || typeof v === 'boolean') return '';
    if (typeof v === 'number') return isFinite(v) ? String(+v.toFixed(6)) : '';
    if (k === 'note') return String(v).replace(/\s+/g, ' ').trim().slice(0, 200);
    const t = nk(v).replace(/\s+/g, ''); let m;
    if (/^[-―—–ー]+$/.test(t)) return '';
    if (k === 'b') return ({ 稍: '稍重', 不: '不良', 良馬場: '良', 稍重馬場: '稍重', 重馬場: '重', 不良馬場: '不良' })[t] || t;
    if (k === 'r') return (m = /^第?(\d{1,2})(R|レース|競走)?$/i.exec(t)) ? String(+m[1]) : t;
    if (k === 'dist') return (m = /^(?:ダート|ダ|芝)?(\d{1,2},?\d{3}|\d{3,4})(?:m|M|メートル)?$/.exec(t)) ? m[1].replace(',', '') : t;
    if (k === 'n') return (m = /^(\d{1,2})頭(?:立て)?$/.exec(t)) ? m[1] : t;
    if (/^p[123]$/.test(k)) return (m = /^(\d{1,2})(?:番?人気|番)?$/.exec(t)) ? String(+m[1]) : t;
    return (m = /^[¥\\]?([\d,]+(?:\.\d+)?)(?:倍|円)?$/.exec(t)) ? m[1].replace(/,/g, '') : t;      // オッズ・払戻
  }
  // 日付の セル → 表に 打つ 字。Excel の 日付（通し番号）・「2027/1/5」「1/5（火）」「2027年1月5日」・20270105。読めない ときは そのまま（赤く なる）
  function xlDate(v, d1904, prev) {
    if (v == null || v === '' || typeof v === 'boolean') return { s: '', iso: null };
    let raw, iso = null;
    if (typeof v === 'number') {
      if (v >= 20000 && v < 80000) iso = new Date((d1904 ? Date.UTC(1904, 0, 1) : Date.UTC(1899, 11, 30)) + Math.floor(v + 1e-6) * 864e5).toISOString().slice(0, 10);      // 時刻つき（46392.75）は その 日
      raw = iso ? '' : v % 1 && !/\.\d\d$/.test(String(v)) ? v + '？' : String(v);      // 11.3 は「11/3」か「11/30」か 分からない：赤く して 直して もらう
    } else {
      raw = nk(v).trim().replace(/[（(][^)）]*[)）]/g, '').replace(/^(\d{4}-\d{2}-\d{2})T.*$/, '$1').replace(/\s+\d{1,2}:\d{2}(:\d{2})?$/, '').trim();
      if (!raw || /^[-―—–ー]+$/.test(raw)) return { s: '', iso: null };
      if (/^\d{5}(\.\d+)?$/.test(raw) && +raw >= 20000 && +raw < 80000) return xlDate(+raw, d1904, prev);
    }
    if (!iso) { const x = bgDate(raw, prev); if (!x || x === 'bad') return { s: raw, iso: null }; iso = x; }
    return { s: bgPut(iso, prev), iso };
  }
  // 1列に まとめた 着順（「1位-4位-2位」「1-4-2」「1.4.2」「1位4位2位」）→ [1着, 2着, 3着]。読めない 字は 1着の 欄に そのまま 入れて 赤く する
  function xlRes(v) {
    const t = nk(v).replace(/\s+/g, ''); if (!t || /^[-―—–ー]+$/.test(t)) return ['', '', ''];
    const a = t.split(/[^\d]+/).filter(Boolean); return a.length >= 2 && a.length <= 3 && a.every(x => x.length <= 2) && typeof v === 'string' ? [0, 1, 2].map(i => a[i] ? String(+a[i]) : '') : [t, '', ''];
  }
  // 見出しの 行を さがす（はじめの 30行）：{ at: 何行目, m: { 列の 名前: 何列目 } }。なければ null
  function xlFindHead(rows) {
    let best = null;
    rows.slice(0, 30).forEach((c, at) => {
      if (!c) return; const m = {}; let k0 = 0;
      for (let i = 0; i < c.length; i++) { if (typeof c[i] !== 'string') continue; const nm = xlName(c[i]); if (!nm) continue; for (const k of XL_ORDER.concat('res')) if (m[k] == null && XL_HEAD[k].indexOf(nm) >= 0) { m[k] = i; k0++; break; } }
      if (m.d != null && k0 >= 4 && (!best || k0 > best.k0)) best = { at, m, k0 };
    });
    return best;
  }
  // 1枚の シート（行の 配列）→ { rows: 表の 行 }／{ miss: [たりない 列] }／{ empty: true }（見出しは あるのに レースが ない）／null（レースの 表では ない）
  function xlRows(rows, d1904) {
    const h = xlFindHead(rows); let m, from = 0;
    if (h) {
      const miss = XL_NEED.filter(k => h.m[k] == null); if (miss.length) return { miss };
      m = h.m; from = h.at + 1;
    } else {      // 見出しが ない：A〜P列の 順（日付・R・馬場が 読める 行が ある ときだけ）
      m = XL_ORDER.reduce((o, k, i) => (o[k] = i, o), {});
      if (!rows.some(c => c && xlDate(c[0], d1904, '').iso && /^([1-9]|1[0-6])$/.test(xlCell('r', c[1])) && BABA.indexOf(xlCell('b', c[2])) >= 0)) return null;
    }
    const out = []; let prev = '', only = '';
    for (const c of rows.slice(from)) {
      if (!c || /^例/.test(nk(c[m.d]).trim()) || xlName(c[m.d]) === '日付') continue;      // 記入例・見出しの くりかえし
      const o = bgBlank(), dt = xlDate(c[m.d], d1904, prev); o.d = dt.s;
      XL_ORDER.forEach(k => { if (k !== 'd' && k !== 'c' && m[k] != null) o[k] = xlCell(k, c[m[k]]); });
      if (m.p1 == null && m.res != null) [o.p1, o.p2, o.p3] = xlRes(c[m.res]);
      if (XL_ORDER.every(k => k === 'd' || k === 'note' || k === 'c' || !o[k])) { if (dt.iso) { prev = dt.iso; only = dt.s; } continue; }      // 空の 行・「※」などの 文だけの 行。日付だけの 行（日ごとの 見出し）は 下の 行に 引きつぐ
      if (o.d) only = ''; else if (only) { o.d = only; only = ''; }
      if (m.c != null && num(c[m.c]) === 0) o.c = '0';
      if (dt.iso) prev = dt.iso;
      out.push(o);
    }
    return out.length ? { rows: out } : { empty: true };
  }
  // ファイル → { rows, sheet }。読めない ときは 理由を 投げる
  async function xlRead(f) {
    const nm = f.name || '';
    if (f.size > XL_BIG) throw xlErr('ファイルが大きすぎるよ（25MBまで）。レースの表だけのファイルにしてね');
    if (/\.numbers$/i.test(nm)) throw xlErr('Numbersの形のままだと読めないの。Numbersの「書き出す」で Excel（.xlsx）にしてから選んでね');
    const list = [];      // [シートの 名前, 行の 配列, 1904年の 日付か]
    if (isCsv(f)) {
      const buf = await f.arrayBuffer(); let text = new TextDecoder('utf-8').decode(buf);
      if (text.indexOf('\uFFFD') >= 0) { try { text = new TextDecoder('shift_jis').decode(buf); } catch (_) { /* そのまま */ } }
      list.push(['', parseCSV(text), false]);
    } else {
      const head = new Uint8Array(await f.slice(0, 8).arrayBuffer());
      if (head[0] === 0xD0 && head[1] === 0xCF) throw xlErr('古い形のExcel（.xls）か、パスワードつきのExcelだよ。パスワードなしの .xlsx で保存し直してね');
      if (head[0] !== 0x50 || head[1] !== 0x4B) throw xlErr('Excelファイル（.xlsx）かCSVを選んでね');
      await xlBook(f, (name, rows, d1904) => { list.push([name, rows, d1904]); });
    }
    let best = null, miss = null, empty = false; const more = [];
    for (const [name, rows, d4] of list) {
      const x = xlRows(rows, d4); if (!x) continue;
      if (x.rows) { more.push({ rows: x.rows, sheet: name }); if (!best || x.rows.length > best.rows.length) best = more[more.length - 1]; }
      else if (x.empty) empty = true; else if (!miss || x.miss.length < miss.length) miss = x.miss;
    }
    if (best) return { rows: best.rows, sheet: best.sheet, sheets: more.length > 1 ? more : null };      // sheets：レースの シートが 2枚 以上（どれを 入れるか 聞く）
    if (empty) throw xlErr('レースの行が見つからなかったよ。見出しの下（雛形なら黄色い所）に、1行＝1レースで打ち込んで保存してから選んでね');
    if (miss) throw xlErr(`「${miss.map(k => k === 'd' ? '日付' : BG_NAME[k]).join('」「')}」の列が見つからなかったよ。雛形と同じ見出しの表にしてね`);
    throw xlErr('レースの表が見つからなかったよ。「雛形をダウンロード」の表に打ち込んでから選んでね');
  }
  // Excel ファイルの ぜんぶの シートを 読んで 渡す（行の 配列・60列まで）。見えて いない シートも 見る
  async function xlBook(file, put) {
    const z = await unzip(file), wbx = await z.text('xl/workbook.xml');
    if (!wbx) throw xlErr(z.has('Index/Document.iwa') ? 'Numbersの形のままだと読めないの。Numbersの「書き出す」で Excel（.xlsx）にしてから選んでね' : 'Excelファイル（.xlsx）じゃないみたい');
    const wb = xml(wbx), pr = tags(wb, 'workbookPr')[0], d1904 = !!(pr && /^(1|true)$/i.test(pr.getAttribute('date1904') || '')), rmap = {}, relx = await z.text('xl/_rels/workbook.xml.rels'), sst = [], sx = await z.text('xl/sharedStrings.xml');
    if (relx) tags(xml(relx), 'Relationship').forEach(r => { rmap[r.getAttribute('Id')] = r.getAttribute('Target'); });
    if (sx) tags(xml(sx), 'si').forEach(si => sst.push(tText(si)));
    for (const s of tags(wb, 'sheet')) {
      const t = rmap[relId(s)] || '', x = t ? await z.text(t.charAt(0) === '/' ? t.slice(1) : 'xl/' + t.replace(/^\.\//, '')) : null; if (!x) continue;
      const rows = tags(xml(x), 'row').map(row => {
        const vals = []; let seq = 0;
        for (const c of Array.from(row.children)) {
          if (c.localName !== 'c') continue;
          const ci = c.hasAttribute('r') ? colIdx(c.getAttribute('r')) : seq; seq = ci + 1; if (ci < 0 || ci > 59) continue;
          const ty = c.getAttribute('t'), v = tags(c, 'v')[0], vt = v ? v.textContent : null, is = ty === 'inlineStr' ? tags(c, 'is')[0] : null;
          vals[ci] = ty === 's' ? (vt != null && sst[+vt] != null ? sst[+vt] : null) : ty === 'inlineStr' ? (is ? tText(is) : null) : ty === 'str' || ty === 'd' ? vt : ty === 'b' || ty === 'e' ? null : vt == null || vt === '' ? null : Number(vt);
        }
        return vals;
      });
      put(s.getAttribute('name') || '', rows, d1904);
    }
  }
  function bgCss() {
    if (document.getElementById('bgCss')) return;
    const st = document.createElement('style'); st.id = 'bgCss';
    st.textContent = '#bgSheet{position:fixed;inset:0;z-index:45;background:rgba(8,12,26,.5);display:flex;justify-content:center;align-items:stretch;padding-top:calc(env(safe-area-inset-top,0px) + 10px)}'
      + '#bgSheet .mdbox{position:relative;width:100%;max-width:980px;background:var(--bg);border-radius:16px 16px 0 0;display:flex;flex-direction:column;min-height:0;box-shadow:0 -8px 30px rgba(0,0,0,.3)}'
      + '#bgSheet .mdhead{display:flex;align-items:center;gap:10px;padding:12px 14px 10px 16px;border-bottom:1px solid var(--line);background:var(--surface);border-radius:16px 16px 0 0}'
      + '#bgSheet .mdhead h3{margin:0;font-size:16px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#bgSheet .mdhead .sp{flex:1}'
      + '#bgSheet .mdx{flex:none;width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:var(--surface-2);font-size:22px;line-height:1;cursor:pointer;color:var(--ink)}'
      + '.bgq{flex:none;display:inline-grid;place-items:center;width:34px;height:34px;padding:0;margin:0;border-radius:50%;border:2px solid #fff;background:linear-gradient(180deg,#ffd76a,#e2a23b);color:#3a2405;font-weight:900;font-size:19px;line-height:1;cursor:pointer;box-shadow:0 2px 7px rgba(0,0,0,.28);-webkit-tap-highlight-color:transparent;-webkit-appearance:none;appearance:none}'
      + '.bgq:active{transform:translateY(1px)}.bgq:focus-visible{outline:2px solid var(--focus,#E2A23B);outline-offset:2px}'
      + '#bgSheet .mdbody{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:12px 14px 16px}'
      + '.bgnote{margin:0 0 6px;padding:10px 12px;border-radius:10px;background:rgba(226,162,59,.16);border:1px solid rgba(226,162,59,.55);font-size:14.5px;line-height:1.55}'
      + '.bgnote b{color:var(--ink)}.bgsub{margin:0 0 10px;font-size:12.5px;color:var(--muted);line-height:1.5}'
      + '.bgpg{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 8px}.bgpg .btn{min-height:42px;padding:0 14px}.bgpg .pgl{font-weight:700;font-size:14px;min-width:6.5em;text-align:center}'
      + '.bgpg .bgadd{margin-left:auto}'
      + '.bgwrap{overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;border:1px solid var(--line);border-radius:12px;background:var(--surface);max-height:calc(100dvh - 300px);min-height:220px}'
      + '.bgt{border-collapse:separate;border-spacing:0;font-size:13px}'
      + '.bgt th{position:sticky;top:0;z-index:2;background:var(--surface-2);color:var(--muted);font-weight:700;font-size:12px;padding:8px 4px;border-bottom:1px solid var(--line);white-space:nowrap;text-align:center}'
      + '.bgt td{padding:4px 3px;border-bottom:1px solid var(--line);vertical-align:middle}'
      + '.bgt tr:last-child td{border-bottom:0}'
      + '.bgt th:first-child,.bgt td:first-child{position:sticky;left:0;z-index:1;background:var(--surface);border-right:1px solid var(--line)}.bgt th:first-child{z-index:3;background:var(--surface-2)}'
      + '.bgno{display:flex;flex-direction:column;align-items:center;justify-content:center;width:40px;font-weight:700;font-size:13px;line-height:1.1;color:var(--muted)}'
      + '.bgno i{font-style:normal;font-size:13px;height:14px}.bgrow.ok .bgno i{color:#2e9d5b}.bgrow.err .bgno{color:#d23c3c}.bgrow.err .bgno i{color:#d23c3c}'
      + '.bgt input,.bgt select{display:block;box-sizing:border-box;height:44px;margin:0;padding:0 6px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font-size:16px;font-family:var(--font-mono,inherit)}'
      + '.bgt.yd [data-k=d]{width:124px!important}.bgt.yd [data-k=d]::placeholder{font-size:14px}.bgt input[data-k=note]{font-family:inherit}.bgt select{padding:0 2px;font-family:inherit}'
      + '.bgt input::placeholder{color:var(--muted);opacity:.55}'
      + '.bgt .bad{border-color:#d23c3c;background:rgba(210,60,60,.08)}'
      + '.bgt tr.look td{background-color:rgba(210,60,60,.16)}.bgt tr.look td:first-child{background:linear-gradient(rgba(210,60,60,.16),rgba(210,60,60,.16)),var(--surface)}'
      + '.bgt .pcol{background:rgba(226,162,59,.10)}.bgt th.pcol{color:#a86c00;background:linear-gradient(rgba(226,162,59,.16),rgba(226,162,59,.16)),var(--surface-2)}'
      + '.bgerr{margin:10px 0 0;font-size:13px;line-height:1.6}.bgerr .e{color:#d23c3c}.bgerr .w{color:var(--muted)}'
      + '#bgSheet .bgfoot{flex:none;display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 14px calc(env(safe-area-inset-bottom,0px) + 12px);border-top:1px solid var(--line);background:var(--surface)}'
      + '#bgSheet .bgfoot .btn.primary{flex:1;min-height:48px}#bgSheet .bgfoot .bgsum{flex-basis:100%;font-size:12.5px;color:var(--muted)}'
      + '.bgpick{position:absolute;inset:0;z-index:5;background:rgba(8,12,26,.45);display:flex;align-items:flex-end;justify-content:center;border-radius:16px 16px 0 0}'
      + '.bgpbox{width:100%;max-width:560px;background:var(--surface);border-radius:16px 16px 0 0;padding:16px 16px calc(env(safe-area-inset-bottom,0px) + 16px);box-shadow:0 -6px 24px rgba(0,0,0,.3)}'
      + '.bgpbox h4{margin:0 0 4px;font-size:16px;overflow-wrap:anywhere}.bgpbox .bgpl{max-height:52vh;overflow:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:8px;margin:12px 0}'
      + '.bgpbox .bgpl .btn{min-height:50px;justify-content:flex-start;text-align:left;display:flex;flex-direction:column;align-items:flex-start;gap:2px}'
      + '.bgpbox .bgpl .btn small{font-weight:400;font-size:12px;color:var(--muted)}.bgpbox .bgpl .btn.pre{border-color:var(--lamp)}'
      + '.bgask{margin:10px 0;padding:10px 12px;border-radius:10px;border:1px solid rgba(226,162,59,.6);background:rgba(226,162,59,.12);font-size:14px}.bgask .row{margin-top:8px}'
      + '.bgentry{display:flex;align-items:center;gap:10px;margin:12px 0 2px}.bgentry .btn{min-height:46px;min-width:0}.bgentry .btn,#mdBulkBtn{max-width:100%;flex-wrap:wrap;gap:0;white-space:normal;line-height:1.35}#mdBulkBtn{min-height:42px}'      // 「（下書き 1,000レース）」が つくと 画面の はばから はみ出して いた（第4.335版）
      + '.bgxl{margin:0 0 12px;padding:10px 12px 11px;border:1px solid var(--line);border-radius:12px;background:var(--surface)}'
      + '.bgxl .row{gap:8px;flex-wrap:nowrap}.bgxl .btn{flex:1 1 0;min-width:0;min-height:46px;padding:4px 8px;font-size:14px;line-height:1.3;white-space:normal}.bgxl p{margin:8px 0 0;font-size:12.5px;line-height:1.5;color:var(--muted)}'
      + '.bgxlm{margin:8px 0 0;padding:9px 11px;border-radius:9px;font-size:13.5px;line-height:1.55;background:rgba(46,157,91,.12);border:1px solid rgba(46,157,91,.5);color:var(--ink);overflow-wrap:anywhere}.bgxlm.bad{background:rgba(210,60,60,.1);border-color:rgba(210,60,60,.5)}.bgxlm .btn{min-height:40px;margin-top:8px}'
      + '.bgerr .btn{min-height:40px;margin-top:6px;font-size:13px}';
    document.head.appendChild(st);
  }
  function bgOpen(pre) {
    mdCss(); bgCss();
    let sh = $('#bgSheet');
    if (!sh) {
      sh = document.createElement('div'); sh.id = 'bgSheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-labelledby', 'bgTitle');
      sh.innerHTML = '<div class="mdbox"><div class="mdhead"><h3 id="bgTitle">まとめてデータを作成</h3><button class="bgq" type="button" data-bg="help" aria-label="まとめてデータの説明">!</button><span class="sp"></span>'
        + '<button class="mdx" type="button" data-bg="close" aria-label="閉じる">×</button></div><div class="mdbody" id="bgBody"></div><div class="bgfoot" id="bgFoot"></div><div id="bgPickBox"></div><div id="bgXlBox"></div></div>'
        + '<input type="file" id="bgFile" accept=".xlsx,.xlsm,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv" hidden>';
      document.body.appendChild(sh);
      bgS = { back: document.activeElement, ov: document.documentElement.style.overflow };
      document.documentElement.style.overflow = 'hidden';
      sh.addEventListener('click', bgClick);
      sh.addEventListener('input', bgInput);
      sh.addEventListener('change', bgInput);
      sh.addEventListener('focusout', bgBlur);
      $('#bgFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) bgXlFile(f); };
      document.addEventListener('keydown', bgKey);
    }
    const raw = bgLoadRaw(), rows = bgMigrate(raw ? raw.rows : []);
    Object.assign(bgS, { rows: bgPad(rows), page: 0, pre: pre || 0, pick: false, ask: null, xl: null, msg: null });
    bgS.page = Math.min(raw && raw.page > 0 ? raw.page : 0, bgS.rows.length / BG_ROWS - 1);
    bgSaveNow(); bgRender(true);
  }
  function bgKey(e) { if (e.key === 'Escape' && $('#bgSheet')) { if (bgS && bgS.xl) { bgS.xl = null; bgXlPaint(); } else if (bgS && bgS.pick) { bgS.pick = false; bgS.ask = null; bgPickPaint(); } else bgClose(); } }
  function bgClose() {
    const sh = $('#bgSheet'); if (!sh) return;
    clearTimeout(bgT); bgSaveNow(); sh.remove(); document.removeEventListener('keydown', bgKey);
    if (bgS) { document.documentElement.style.overflow = bgS.ov || ''; if (bgS.back && bgS.back.focus && document.contains(bgS.back)) bgS.back.focus({ preventScroll: true }); }
    bgS = null; bgLabels();
  }
  // ボタンの 字（設定の「まとめてデータを作成」・マザーデータの 編集の「まとめてデータを作成（表）」）に 下書きの 数
  function bgLabels() {
    const k = bgCount(), d = k ? `<span>（下書き ${k.toLocaleString('ja-JP')}レース）</span>` : '';
    const a = $('#bgOpenBtn'); if (a) a.innerHTML = '<span>📝 まとめてデータを作成</span>' + d;
    const b = $('#mdBulkBtn'); if (b) b.innerHTML = '<span>まとめてデータを作成（表）</span>' + d;
  }
  const bgPages = () => bgS.rows.length / BG_ROWS;
  function bgCell(c, row, gi) {
    const [k, , im, w, ex] = c, v = bgStr(row[k]), first = gi === 0, pc = /^p[123]$/.test(k) ? ' pcol' : '';
    const lab = `${gi + 1}行目の${BG_NAME[k]}`;
    if (im === 'sel') return `<td class="c-${k}${pc}"><select data-k="${k}" data-i="${gi}" aria-label="${esc(lab)}" style="width:${w}px"><option value="">—</option>${BABA.map(b => `<option value="${b}"${v === b ? ' selected' : ''}>${b}</option>`).join('')}${v && BABA.indexOf(v) < 0 ? `<option value="${esc(v)}" selected>${esc(v.slice(0, 6))}</option>` : ''}</select></td>`;
    const type = im === 'text' ? 'text' : 'text', mode = im === 'text' ? '' : ` inputmode="${im}"`;
    return `<td class="c-${k}${pc}"><input type="${type}"${mode} data-k="${k}" data-i="${gi}" value="${esc(v)}" aria-label="${esc(lab)}" autocomplete="off" autocorrect="off" spellcheck="false"${k === 'note' ? ' maxlength="200"' : ''}${first && ex ? ` placeholder="${esc(ex)}"` : ''} style="width:${w}px"></td>`;
  }
  function bgRender(top) {
    const body = $('#bgBody'); if (!body || !bgS) return;
    const P = bgPages(), pg = bgS.page, from = pg * BG_ROWS;
    let h = '<p class="bgnote">📝 <b>着順は馬番じゃなく、馬の人気順で打ち込んでね！</b><br>（例：1着が3番人気・2着が1番人気なら、1着「3」・2着「1」）</p>'
      + '<p class="bgsub">1行＝1レース。<b>日付</b>は「1129」や「11.29」でOK。<b>日付・馬場</b>は空けると上の行と同じ、<b>R</b>は空けると上の行の ＋1（新しい日付なら1R）だよ（うすい字）。3連単5位・10位・払戻・備考は右にスクロールするとあるよ（なくてもOK）。</p>';
    h += '<div class="bgxl"><div class="row"><button class="btn" type="button" data-bg="xl">📗 Excelから入れる</button><button class="btn" type="button" data-bg="tpl">雛形をダウンロード</button></div>'
      + '<p>Excelの雛形に打ち込んで保存したら、「Excelから入れる」で選んでね。下の表に入るよ。</p><div id="bgXlMsg" aria-live="polite"></div></div>';
    h += `<div class="bgpg"><button class="btn" type="button" data-bg="prev"${pg <= 0 ? ' disabled' : ''} aria-label="前のページ">◀</button><span class="pgl" id="bgPgl">${pg + 1}／${P}ページ</span>`
      + `<button class="btn" type="button" data-bg="next"${pg >= P - 1 ? ' disabled' : ''} aria-label="次のページ">▶</button>`
      + `<button class="btn bgadd" type="button" data-bg="add"${P >= BG_MAXP ? ' disabled' : ''}>${P >= BG_MAXP ? `${BG_MAXP}ページまで` : '➕ ページを足す'}</button></div>`;
    h += '<div class="bgwrap" id="bgWrap"><table class="bgt"><thead><tr><th>No.</th>' + BG_COLS.map(c => `<th class="${/^p[123]$/.test(c[0]) ? 'pcol' : ''}">${c[1]}${/^p[123]$/.test(c[0]) ? '<br><small>（人気）</small>' : ''}</th>`).join('') + '</tr></thead><tbody>';
    for (let j = 0; j < BG_ROWS; j++) {
      const gi = from + j, row = bgS.rows[gi];
      h += `<tr class="bgrow" data-i="${gi}"><td><span class="bgno">${gi + 1}<i></i></span></td>${BG_COLS.map(c => bgCell(c, row, gi)).join('')}</tr>`;
    }
    h += '</tbody></table></div><div class="bgerr" id="bgErr" aria-live="polite"></div>';
    body.innerHTML = h;
    if (top) { body.scrollTop = 0; const w = $('#bgWrap'); if (w) { w.scrollTop = 0; w.scrollLeft = 0; } }
    bgPaint();
  }
  // 入力を 作り直さずに、印（✓・!・赤い 枠）・引きつぐ 値の うすい 字・まちがいの 文・作成の ボタンを 直す
  function bgPaint() {
    if (!bgS || !$('#bgSheet')) return;
    const Pz = bgParse(bgS.rows), pg = bgS.page, from = pg * BG_ROWS;
    for (let j = 0; j < BG_ROWS; j++) {
      const gi = from + j, x = Pz[gi], tr = $(`#bgBody tr.bgrow[data-i="${gi}"]`); if (!tr || !x) continue;
      tr.classList.toggle('ok', !x.empty && !x.errs.length); tr.classList.toggle('err', !x.empty && x.errs.length > 0);
      const mk = tr.querySelector('.bgno i'); if (mk) mk.textContent = x.empty ? '' : x.errs.length ? '!' : '✓';
      const bad = new Set(x.errs.map(e => e[0]));
      $$('input,select', tr).forEach(el => el.classList.toggle('bad', bad.has(el.dataset.k)));
      // 引きつぐ 値の うすい 字は、入って いる 行と、その すぐ 下の 空の 行（次に 打つ 行）だけ（その 下の 空の 行は 何も 出さない）
      const dI = tr.querySelector('[data-k=d]'), rI = tr.querySelector('[data-k=r]'), bS = tr.querySelector('[data-k=b]'), sh = !x.empty || (gi > 0 && Pz[gi - 1] && !Pz[gi - 1].empty);
      if (gi > 0 || !BG_COLS[0][4]) { if (dI) dI.placeholder = sh && x.inh.d ? '↑' + bgShort(x.inh.d) : ''; if (rI) rI.placeholder = sh && x.inh.r ? '↑' + x.inh.r : ''; }
      if (bS && bS.options[0]) bS.options[0].textContent = sh && x.inh.b ? '↑' + x.inh.b : '—';
    }
    // 年つきの 日付（2026/12/28・↑2026/12/28）が ある ページは、日付の 欄を 広げる（去年の レースを 入れると 日が 切れて 見えなかった：第4.335版）
    const tb = $('#bgBody .bgt'); if (tb) tb.classList.toggle('yd', $$('[data-k=d]', tb).some(el => el.value.trim().length > 6 || (!el.value && el.placeholder.length > 6)));
    const here = Pz.slice(from, from + BG_ROWS).filter(x => !x.empty && x.errs.length);
    const okN = Pz.filter(x => !x.empty && !x.errs.length).length, errAll = Pz.filter(x => !x.empty && x.errs.length);
    const other = errAll.filter(x => x.i < from || x.i >= from + BG_ROWS), noRes = Pz.filter(x => !x.empty && !x.errs.length && x.warn).length;
    let e = here.map(x => `<div class="e">${x.i + 1}行目：${esc(x.errs.map(q => q[1]).join('・'))}</div>`).join('');
    const op = [...new Set(other.map(x => Math.floor(x.i / BG_ROWS) + 1))];
    if (other.length) e += `<div class="e">ほかのページにも赤い行が${other.length}行あるよ（${op.slice(0, 6).join('・')}${op.length > 6 ? '…' : ''}ページ目）<br><button class="btn" type="button" data-bg="nextbad">次の赤い行へ ▶</button></div>`;
    if (noRes) e += `<div class="w">着順がない行（${noRes}行）は、入れても集計（参考的中率・実測）には入らないよ</div>`;
    const off = Pz.filter(x => !x.empty && x.rec && x.rec.cnt === 0).length; if (off) e += `<div class="w">ファイルの「集計対象」が0の行（${off}行）は、集計に入れない形で入るよ</div>`;
    const er = $('#bgErr'); if (er && er._h !== e) { er.innerHTML = e; er._h = e; }      // 同じ 中身なら 作り直さない（「次の赤い行へ」を 押した すぐ あとに 消えない ように）
    bgXlMsg(Pz);
    // 下の ボタンは 作り直さない（字と 押せるか だけ 直す）：欄を 打った すぐ あとに「作成する」を 押すと、欄を 離れた 時の 書きかえで ボタンが 入れかわって 押した のが 消えない ように
    const foot = $('#bgFoot');
    if (foot) {
      if (!foot.querySelector('[data-bg=make]')) foot.innerHTML = '<div class="bgsum" id="bgSum"></div><button class="btn primary" type="button" data-bg="make"></button><button class="btn ghost" type="button" data-bg="reset">下書きを消す</button>';
      const N = v => v.toLocaleString('ja-JP'), sum = `入力 ${N(okN)}レース${errAll.length ? `・赤い行 ${N(errAll.length)}行（直すまで入らないよ）` : ''}`, mk = foot.querySelector('[data-bg=make]'), rs = foot.querySelector('[data-bg=reset]');
      foot.querySelector('#bgSum').textContent = sum;
      mk.disabled = !okN; mk.textContent = 'まとめてデータをこれで作成する' + (okN ? `（${N(okN)}レース）` : '');
      rs.hidden = !bgUsed(bgS.rows); if (rs.hidden) { delete rs.dataset.ok; rs.textContent = '下書きを消す'; }
    }
    bgPickPaint();
  }
  // 入れる 先を 選ぶ（テンゲルデータには 入れられない・解放して いない 枠は 🔒）・もう 入って いる レースの 上書き／とばす
  function bgPickPaint() {
    const box = $('#bgPickBox'); if (!box || !bgS) return;
    if (!bgS.pick) { box.innerHTML = ''; return; }
    const Pz = bgParse(bgS.rows), okN = Pz.filter(x => !x.empty && !x.errs.length).length, W = window.TengelWallet;
    const open = n => { try { return !W || typeof W.slotUnlocked !== 'function' || W.slotUnlocked(+n); } catch (_) { return true; } };
    const list = L().info().map(s => {
      if (s.fixed) return `<button class="btn" type="button" disabled>${esc(s.name)}<small>テンゲルデータには入れられないよ</small></button>`;
      if (!open(s.n)) return `<button class="btn" type="button" disabled>🔒 ${esc(s.name)}<small>設定タブの「Pカスタム」で解放すると使えるよ</small></button>`;
      return `<button class="btn${+bgS.pre === s.n ? ' pre' : ''}" type="button" data-bgn="${s.n}">${esc(s.name)}<small>いま ${s.count}走${s.active ? '・判定で使っているデータ' : ''}</small></button>`;
    }).join('');
    const A = bgS.ask, nm = A ? ((L().info().find(x => x.n === A.n) || {}).name || '') : '';
    const ask = A ? `<div class="bgask">「${esc(nm)}」には、同じ日付・Rのレースが<b>${A.dup}走</b>もう入っているよ。<div class="row"><button class="btn primary" type="button" data-bgdo="over">上書きする</button><button class="btn" type="button" data-bgdo="skip">とばす（前のまま）</button></div></div>` : '';
    box.innerHTML = `<div class="bgpick" data-bg="pickbg"><div class="bgpbox" role="dialog" aria-label="入れるマザーデータを選ぶ"><h4>どのマザーデータに入れる？</h4><p class="small muted" style="margin:0">${okN.toLocaleString('ja-JP')}レースを入れるよ。</p>`
      + `<div class="bgpl">${list}</div>${ask}<button class="btn ghost" type="button" data-bg="pickx">やめる</button></div></div>`;
  }
  function bgInput(e) {
    const el = e.target; if (!bgS || !el || !el.dataset || el.dataset.i == null) return;
    const i = +el.dataset.i, k = el.dataset.k; if (!bgS.rows[i] || BG_KEYS.indexOf(k) < 0 || bgS.rows[i][k] === el.value) return;
    bgS.rows[i][k] = el.value; bgS.ask = null; bgSave();
    const rs = $('#bgFoot [data-bg=reset]'); if (rs && rs.dataset.ok) { delete rs.dataset.ok; rs.textContent = '下書きを消す'; }
    bgPaint();
  }
  // 日付は 打ち終わったら 見やすい 形（11/29）に
  function bgBlur(e) {
    const el = e.target; if (!bgS || !el || el.dataset.k !== 'd' || el.dataset.i == null) return;
    const i = +el.dataset.i, v = bgStr(bgS.rows[i] && bgS.rows[i].d).trim(); if (!v) return;
    const Pz = bgParse(bgS.rows), prev = Pz.slice(0, i).reverse().find(x => !x.empty && x.rec && x.rec.date), iso = bgDate(v, prev && prev.rec.date);
    if (iso && iso !== 'bad') { const s = bgPut(iso, prev && prev.rec.date); if (s !== v) { bgS.rows[i].d = s; el.value = s; bgSave(); bgPaint(); } }
  }
  async function bgClick(e) {
    if (!bgS) return;
    if (e.target.closest('[data-bg=close]') || e.target.id === 'bgSheet') { bgClose(); return; }
    const nb = e.target.closest('[data-bgn]'); if (nb && !nb.disabled) { await bgApply(+nb.dataset.bgn); return; }
    const db = e.target.closest('[data-bgdo]'); if (db && bgS.ask) { await bgApply(bgS.ask.n, db.dataset.bgdo); return; }
    const b = e.target.closest('[data-bg]'); if (!b || b.disabled) return;
    const act = b.dataset.bg;
    if (act === 'pickbg') { if (e.target === b) { bgS.pick = false; bgS.ask = null; bgPickPaint(); } return; }
    if (act === 'help') { if (window.TengelHelp && window.TengelHelp.open('bulk', b)) return; toast('表に1行＝1レースで打ちこんで「まとめてデータをこれで作成する」を押してね', 4200); return; }
    if (act === 'xl') { const f = $('#bgFile'); if (f) f.click(); return; }
    if (act === 'tpl') { await bgTemplate(b); return; }
    if (act === 'nextbad' || act === 'tobad') { bgGoBad(act === 'nextbad'); return; }
    if (act === 'xlbg') { if (e.target === b) { bgS.xl = null; bgXlPaint(); } return; }
    if (act === 'xlx') { bgS.xl = null; bgXlPaint(); return; }
    if (act === 'xlsheet' && bgS.xl && bgS.xl.sheets) { bgXlSheet(+b.dataset.at); return; }
    if (act === 'xlpart' && bgS.xl) { bgS.xl.at = +b.dataset.at; bgS.xl.rows = bgS.xl.all.slice(bgS.xl.at, bgS.xl.at + BG_MAX); bgXlStep(); return; }
    if (act === 'xladd' || act === 'xlnew') { if (bgS.xl && bgS.xl.rows) bgXlFill(act === 'xladd'); return; }
    if (act === 'prev' || act === 'next') { bgS.page = Math.max(0, Math.min(bgPages() - 1, bgS.page + (act === 'next' ? 1 : -1))); bgSaveNow(); bgRender(true); return; }
    if (act === 'add') {
      if (bgPages() >= BG_MAXP) { toast(`${BG_MAXP}ページ（${BG_MAX.toLocaleString('ja-JP')}レース）までだよ。いったん作成してから続けてね`, 4200); return; }
      for (let j = 0; j < BG_ROWS; j++) bgS.rows.push(bgBlank());
      bgS.page = bgPages() - 1; bgSaveNow(); bgRender(true);
      toast(`${bgS.page + 1}ページ目を足したよ（${BG_MAXP}ページまで）`); return;
    }
    if (act === 'reset') {
      if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'ほんとに消す？（もう一度押してね）'; return; }
      bgS.rows = bgPad([]); bgS.page = 0; bgS.msg = null; bgSaveNow(); bgRender(true); toast('下書きを消したよ'); return;
    }
    if (act === 'make') { bgS.pick = true; bgS.ask = null; bgPickPaint(); const f = $('#bgPickBox .bgpl .btn:not([disabled])'); if (f) f.focus({ preventScroll: true }); return; }
    if (act === 'pickx') { bgS.pick = false; bgS.ask = null; bgPickPaint(); }
  }
  // 入れる：ちゃんと 入って いる 行（赤く ない 行）を その マザーデータへ（mode：over＝上書き・skip＝もう ある レースは とばす）
  async function bgApply(n, mode) {
    const Pz = bgParse(bgS.rows), okR = Pz.filter(x => !x.empty && !x.errs.length);
    if (!okR.length) { toast('入れられる行がないよ'); return; }
    const t = tagOf(n), have = new Map(L().rows(n).map(r => [r.id, r])), now = new Date().toISOString();
    const recs = okR.map(x => { const id = idOf(n, x.rec.date, x.rec.r), ex = have.get(id); return { x, ex, rec: Object.assign({}, ex || {}, x.rec, { id, venue: t.venue, surface: (ex && ex.surface) || 'ダ', src: 'input', at: now }) }; });
    const dup = recs.filter(q => q.ex).length;
    if (dup && !mode) { bgS.ask = { n, dup }; bgPickPaint(); return; }
    const put = mode === 'skip' ? recs.filter(q => !q.ex) : recs;
    $$('#bgPickBox button').forEach(x => { x.disabled = true; });
    try { if (put.length) await L().upsert(n, put.map(q => q.rec), { keepPrev: true }); }      // 第4.335版：まちがえて 入れても「ひとつ前のデータに戻す」で 戻せる
    catch (err) { bgPickPaint(); toast('入れられなかったよ：' + (err && err.message || err), 4200); return; }
    // 入れた 行（とばした 行も）を 下書きから 外す。残る 行（赤い 行）は 引きついで いた 日付・R・馬場を 書いて おく（上の 行が なく なっても 同じ）
    const done = new Set(recs.map(q => q.x.i));
    bgS.rows = bgPad(bgAlone(Pz.filter(x => !x.empty && !done.has(x.i)), bgS.rows, '', false));
    bgS.page = 0; bgS.pick = false; bgS.ask = null; bgS.msg = null; bgSaveNow();
    const nm = (L().info().find(x => x.n === n) || {}).name || '';
    toast(`「${nm}」に${put.length}走入れたよ${mode === 'skip' && dup ? `（もうあった${dup}走はとばしたよ）` : dup ? `（上書き ${dup}走）` : ''}`, 4000);
    if (typeof paintSlots === 'function') { try { paintSlots(); } catch (_) { /* 設定の 表示は 次に 開いた とき */ } }
    if (!bgUsed(bgS.rows)) bgClose(); else bgRender(true);
  }
  // ---- Excel：選んだ 後の 動き（読む → 聞く → 表に 入れる）・雛形 ----
  function bgXlMsg(Pz) {
    const el = $('#bgXlMsg'); if (!el || !bgS) return;
    const M = bgS.msg; let h = '';
    if (M && M.busy) h = `<div class="bgxlm"><span class="spin"></span> 「${esc(M.name)}」を読んでいるよ…</div>`;
    else if (M && M.err) h = `<div class="bgxlm bad">❌ 「${esc(M.name)}」は入れられなかったよ。<br>${esc(M.err)}</div>`;
    else if (M) {
      const bad = (Pz || bgParse(bgS.rows)).filter(x => !x.empty && x.errs.length).length;
      const N = v => v.toLocaleString('ja-JP');
      h = `<div class="bgxlm">✅ 「${esc(M.name)}」${M.sheet ? `の「${esc(M.sheet)}」` : ''}から<b>${N(M.n)}レース</b>${M.from || M.next ? `（${N(M.from + 1)}〜${N(M.from + M.n)}レース目）` : ''}を下の表に入れたよ。${M.next ? `続き（${N(M.next + 1)}レース目から）は、これを作成してから、もう一度同じファイルを選んでね。` : ''}${bad ? `<br>赤い行が${bad}行あるよ。表で直してね（直した行から入るよ）。<br><button class="btn" type="button" data-bg="tobad">赤い行へ ▶</button>` : '<br>確かめたら、一番下の「まとめてデータをこれで作成する」を押してね。'}</div>`;
    }
    if (el._h !== h) { el.innerHTML = h; el._h = h; }
  }
  async function bgXlFile(f) {
    if (!bgS) return;
    const S = bgS; S.xl = null; S.pick = false; S.ask = null; S.msg = { name: f.name || 'ファイル', busy: true }; bgXlPaint(); bgPickPaint(); bgXlMsg(); const top = () => { const b = $('#bgBody'); if (b) b.scrollTop = 0; }; top();
    try {
      const r = await xlRead(f); if (bgS !== S) return;
      S.msg = null; S.xl = { name: f.name || 'ファイル', sheets: r.sheets, sheet: '', all: r.rows, at: 0, rows: r.rows.length > BG_MAX ? null : r.rows };
      bgXlMsg(); bgXlStep();
    } catch (err) {
      if (bgS !== S) return;
      S.msg = { name: f.name || 'ファイル', err: err && err.message || String(err) }; bgXlMsg(); top();
    }
  }
  // 聞く ことが なければ そのまま 表へ（1,000レースより 多い → どこから／打ちかけの 下書きが ある → 足すか 入れ替えるか）
  // シートを 選ぶ（i＝何枚目・-1＝全部 つなげる：2枚目 からの はじめの 行は、前の シートの 日付を 引きつがない）
  function bgXlSheet(i) {
    const X = bgS.xl, L2 = X.sheets; let all = [];
    (i < 0 ? L2 : [L2[i]]).forEach((q, j) => { const up = j ? bgParse(all).reverse().find(x => x.rec && x.rec.date) : null; all = all.concat(j ? bgAlone(bgParse(q.rows).filter(x => !x.empty), q.rows, up ? up.rec.date : '', true) : q.rows); });
    Object.assign(X, { sheets: null, sheet: i < 0 ? '' : L2[i].sheet, all, at: 0, rows: all.length > BG_MAX ? null : all }); bgXlStep();
  }
  function bgXlStep() { const X = bgS && bgS.xl; if (!X) return; if (!X.sheets && X.rows && !bgUsed(bgS.rows)) { bgXlFill(false); return; } bgXlPaint(); const b = $('#bgXlBox .bgpl .btn:not([disabled])'); if (b) b.focus({ preventScroll: true }); }
  function bgXlPaint() {
    const box = $('#bgXlBox'); if (!box) return; const X = bgS && bgS.xl; if (!X) { box.innerHTML = ''; return; }
    const N = v => v.toLocaleString('ja-JP'); let list = '', t = '';
    if (X.sheets) {
      const sum = X.sheets.reduce((q, x) => q + x.rows.length, 0);
      t = `レースの表が${X.sheets.length}枚あるよ。どれを入れるか選んでね。`;
      list = X.sheets.map((q, i) => `<button class="btn" type="button" data-bg="xlsheet" data-at="${i}">${esc(q.sheet)}<small>${N(q.rows.length)}レース</small></button>`).join('') + `<button class="btn" type="button" data-bg="xlsheet" data-at="-1">全部入れる<small>上から順につなげて、合わせて${N(sum)}レース</small></button>`;
    } else if (!X.rows) {
      t = `${N(X.all.length)}レースあるよ。1回に入れられるのは${N(BG_MAX)}レースまでだから、どこから入れるか選んでね。`;
      for (let a = 0; a < X.all.length; a += BG_MAX) list += `<button class="btn" type="button" data-bg="xlpart" data-at="${a}">${N(a + 1)}〜${N(Math.min(a + BG_MAX, X.all.length))}レース目</button>`;
    } else {
      const k = bgS.rows.filter(r => !bgIsEmpty(r)).length, all = bgUsed(bgS.rows) + X.rows.length, over = all > BG_MAX;
      t = `${N(X.rows.length)}レースを読んだよ。表には、打ちかけの下書きが${N(k)}レースあるよ。`;
      list = `<button class="btn" type="button" data-bg="xladd"${over ? ' disabled' : ''}>下書きの後ろに足す<small>${over ? `合わせて${N(BG_MAX)}レースをこえるから、先に下書きを作成してね` : `合わせて${N(k + X.rows.length)}レースになるよ`}</small></button>`
        + `<button class="btn" type="button" data-bg="xlnew">下書きを消して入れ替える<small>表は、このファイルの${N(X.rows.length)}レースだけになるよ</small></button>`;
    }
    box.innerHTML = `<div class="bgpick" data-bg="xlbg"><div class="bgpbox" role="dialog" aria-label="Excelから入れる"><h4>${esc(X.name)}</h4><p class="small muted" style="margin:0">${t}</p><div class="bgpl">${list}</div><button class="btn ghost" type="button" data-bg="xlx">やめる</button></div></div>`;
  }
  function bgXlFill(add) {
    const X = bgS.xl, from = add ? bgUsed(bgS.rows) : 0; let rows = X.rows;
    if (from || X.at) {
      const up = bgParse(bgS.rows.slice(0, from)).reverse().find(x => !x.empty && x.rec.date);
      rows = bgAlone(bgParse(X.all).slice(X.at, X.at + X.rows.length), X.all, up ? up.rec.date : '', true);
    }
    const next = X.at + X.rows.length; bgS.rows = bgPad(bgS.rows.slice(0, from).concat(rows)); bgS.page = Math.floor(from / BG_ROWS); bgS.xl = null;
    bgS.msg = { name: X.name, sheet: X.sheet, n: rows.length, from: X.at, next: next < X.all.length ? next : 0 }; bgS.badI = null;
    bgXlPaint(); bgSaveNow(); bgRender(true);
  }
  // 赤い 行へ：page＝ほかの ページの 赤い 行（今の ページより 後ろ → なければ はじめから）・それ以外＝押す たびに 次の 赤い 行。赤い 欄が 見える 所まで 動かす
  function bgGoBad(page) {
    const bad = bgParse(bgS.rows).filter(x => !x.empty && x.errs.length); if (!bad.length) return;
    const go = page ? bad.find(x => Math.floor(x.i / BG_ROWS) > bgS.page) || bad[0] : bad.find(x => x.i > (bgS.badI == null ? -1 : bgS.badI)) || bad[0];
    bgS.badI = go.i; bgS.page = Math.floor(go.i / BG_ROWS); bgSaveNow(); bgRender(false);
    const tr = $(`#bgBody tr.bgrow[data-i="${go.i}"]`), w = $('#bgWrap'), body = $('#bgBody'); if (!tr || !w) return;
    const el = tr.querySelector('.bad'); w.scrollTop = Math.max(0, tr.offsetTop - 70); w.scrollLeft = el ? Math.max(0, el.closest('td').offsetLeft - 130) : 0;
    body.scrollTop += tr.getBoundingClientRect().top - body.getBoundingClientRect().top - body.clientHeight * .4;
    tr.classList.add('look'); setTimeout(() => tr.classList.remove('look'), 1600);
  }
  async function bgTemplate(b) {
    b.disabled = true;
    try {
      const r = await fetch('bulk_template.xlsx'); if (!r.ok) throw new Error('雛形が見つからなかったよ');
      const u = new Uint8Array(await r.arrayBuffer()); let bin = ''; for (let i = 0; i < u.length; i += 8192) bin += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
      if (await window.TengelNative.shareData(XL_TPL, btoa(bin), XL_MIME)) toast('雛形をダウンロードしたよ。黄色い所に打ち込んで保存したら「Excelから入れる」で選んでね', 4200);
    } catch (err) { toast('雛形をダウンロードできなかったよ：' + (err && err.message || err), 4200); }
    finally { b.disabled = false; }
  }
  // 説明（pt_note.js の TengelHelp の 'bulk'）・テストから 使う
  window.TengelBulkGrid = { ROWS: BG_ROWS, MAXP: BG_MAXP, open: pre => bgOpen(pre), close: () => bgClose(), count: () => bgCount(), isOpen: () => !!$('#bgSheet'), file: f => bgXlFile(f), read: f => xlRead(f), parse: rows => bgParse(bgPad(rows)), inflate: inflateRaw };
  // 書き出す（A〜P列。CSV＝Excel・Numbersで開ける／コピー＝Excelに貼り付け）
  function saveFile(name, text, mime) {
    if (NATIVE) return window.TengelNative.share(name, text, mime);
    const file = new File([text], name, { type: mime });
    if (navigator.canShare && navigator.canShare({ files: [file] })) return navigator.share({ files: [file], title: name }).then(() => true).catch(() => false);
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    return Promise.resolve(true);
  }
  function mdExportPanel(n, box) {
    const s = L().info().find(x => x.n === n), rows = sortRows(L().rows(n));
    if (!rows.length) { box.innerHTML = '<p class="small muted" style="margin:8px 0 0">まだレースが入っていないよ。</p>'; return; }
    const tsv = [AP_HEAD].concat(rows.map(apRow)).map(r => r.join('\t')).join('\n');
    box.innerHTML = `<p class="small" style="margin:8px 0 6px">「${esc(s.name)}」の${rows.length}走を、Excelと同じA〜P列（日付〜集計対象）で書き出すよ。CSVはExcel・Numbersで開けて${NATIVE ? '、ほかのアプリでも見られるよ' : '、下の「Excel・CSVファイルを選ぶ」からまた入れられるよ'}。</p>
      <div class="row"><button class="btn primary" type="button" data-mx="csv">CSVで保存</button><button class="btn" type="button" data-mx="copy">コピー（Excelに貼り付け）</button></div>
      <textarea class="mdtsv" rows="4" wrap="off" readonly style="margin-top:8px" aria-label="書き出す内容">${esc(tsv)}</textarea>`;
    box.onclick = async e => {
      const b = e.target.closest('[data-mx]'); if (!b) return;
      if (b.dataset.mx === 'copy') {
        try { await navigator.clipboard.writeText(tsv); toast('コピーしたよ。Excelに貼り付けてね'); }
        catch (_) { const a = box.querySelector('textarea'); a.focus(); a.select(); toast('選択したよ。コピーしてね', 3000); }
        return;
      }
      const q = v => /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
      const csv = '\uFEFF' + [AP_HEAD].concat(rows.map(apRow)).map(r => r.map(q).join(',')).join('\r\n');
      saveFile(`${safeName(s.name)}_${today().replace(/-/g, '')}.csv`, csv, 'text/csv').then(ok => { if (ok) toast('保存したよ'); }).catch(err => toast('保存できなかったよ：' + (err && err.message || err), 3600));
    };
  }
  // 判定画面・記録タブから使う：判定したレース＋着順を、マザーデータに1行入れる
  window.TengelMother = {
    on: () => !!(window.TengelLocal && TengelLocal.slots && !TengelLocal.memOnly()),
    tag: n => tagOf(n),
    idOf: (n, date, r) => idOf(n, date, r),
    find: (n, date, r) => isFixed(+n) ? null : (L().rows(n) || []).find(x => x.id === idOf(n, date, r)) || null,   // テンゲルデータに 入って いるかは 見せない
    has: (n, id) => !!(n && id && !isFixed(+n) && (L().rows(n) || []).some(x => x.id === id)),
    // race：{date, r, baba, dist, surface, n, tan1, s1, s5, s10, p1, p2, p3, umatanPay, sanrenPay}／prev：前に入れた先 {n, id}（入れ先を変えたとき、前のを消す）
    async put(n, race, prev) {
      n = +n; if (isFixed(n)) throw new Error('テンゲルデータにはデータを追加できないよ');
      if (slotLocked(n)) throw new Error('この枠は、設定タブの「Pカスタム」で解放すると使えるよ');      // 第4.140版：解放して いない 枠には 入れない
      const t = tagOf(n), id = idOf(n, race.date, race.r), old = L().rows(n).find(x => x.id === id) || null;
      const keep = (v, k) => v == null || v === '' ? (old && old[k] != null ? old[k] : null) : num(v);
      const row = Object.assign({}, old || {}, {
        id, date: race.date, venue: t.venue, r: +race.r, baba: race.baba, dist: num(race.dist), surface: race.surface === '芝' ? '芝' : 'ダ', n: num(race.n),
        tan1: num(race.tan1), s1: num(race.s1), s5: keep(race.s5, 's5'), s10: keep(race.s10, 's10'),
        p1: race.p1 == null ? null : +race.p1, p2: race.p2 == null ? null : +race.p2, p3: race.p3 == null ? null : +race.p3,
        umatanPay: keep(race.umatanPay, 'umatanPay'), sanrenPay: keep(race.sanrenPay, 'sanrenPay'),
        note: old ? (old.note || '') : '', cnt: old && old.cnt != null ? old.cnt : 1, src: 'input', at: new Date().toISOString() });
      if (prev && prev.n && (+prev.n !== n || prev.id !== id) && !isFixed(prev.n)) {
        const o = (L().rows(prev.n) || []).find(x => x.id === prev.id);
        if (o && o.src === 'input') await L().remove(prev.n, [prev.id]);
      }
      await L().upsert(n, [row]);
      return { id, n, count: L().rows(n).length, updated: !!old };
    },
    open: (n, id) => { if (isFixed(+n)) return; mdOpen(+n, id ? { id } : {}); },
    fixed: n => isFixed(+n), label: n => LABEL(+n)
  };

  // ---- アプリの更新 ----
  let lastCheck = 0, newer = null;
  function setSuMsg(t) { const m = $('#suMsg'); if (m) m.textContent = t; }
  function showBar(v) {
    let bar = $('#updBar');
    if (!bar) {
      // ヘッダーの中（いつも見える所）にお知らせを出す
      bar = document.createElement('div'); bar.id = 'updBar'; bar.className = 'updbar';
      $('header.top .top-in').appendChild(bar);
    }
    const data = v.mother && window.__MOTHER_VER && v.mother !== window.__MOTHER_VER;   // アプリに入っている大井データも新しくなる版
    bar.innerHTML = `<span>✨ 新しい版（<b>${esc(v.app)}</b>）があるよ。${data ? '大井のデータも新しくなるよ。' : ''}記録はそのまま残るよ</span><button class="btn" type="button" id="updGo">更新する</button>`;
    bar.hidden = false; $('#updGo').onclick = applyUpdate;
    const ap = $('#suApply'); if (ap) ap.hidden = false;
  }
  function checkUpdate(manual) {
    if (NATIVE) return Promise.resolve();   // アプリ版は、新しい版がアプリの更新で届く
    if (!manual && (Date.now() - lastCheck < 10 * 60e3 || navigator.onLine === false)) return Promise.resolve();
    lastCheck = Date.now();
    if (manual) setSuMsg('確認しているよ…');
    return fetch('version.json?t=' + Date.now(), { cache: 'no-store' })
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(v => {
        const c = $('#suChecked'); if (c) c.textContent = when(new Date().toISOString());
        if (v && v.app && v.app > APP_VER) { newer = v; showBar(v); setSuMsg(`新しい版（${v.app}）があるよ。${v.mother && window.__MOTHER_VER && v.mother !== window.__MOTHER_VER ? '大井のデータも新しくなるよ。' : ''}「新しい版にする」を押してね`); }
        else { newer = null; const bar = $('#updBar'); if (bar) bar.hidden = true; if (manual) setSuMsg('いまの版が最新だよ✨'); }
      })
      .catch(() => { if (manual) setSuMsg('確認できなかったよ。電波がいいところでもう一度押してね'); });
  }
  function applyUpdate() {
    setSuMsg('新しい版にしているよ…'); toast('新しい版にしているよ…');
    const go = () => location.reload();
    if (!('serviceWorker' in navigator)) return go();
    navigator.serviceWorker.getRegistration().then(reg => {
      if (!reg) return go();
      const t = setTimeout(go, 4000);
      navigator.serviceWorker.addEventListener('controllerchange', () => { clearTimeout(t); go(); });
      reg.update().then(() => { if (!reg.installing && !reg.waiting) { clearTimeout(t); go(); } }).catch(() => { clearTimeout(t); go(); });
    }).catch(go);
  }
  function wireUpdate() {
    if (NATIVE) return;
    $('#suCheck').onclick = () => checkUpdate(true);
    $('#suApply').onclick = applyUpdate;
    if (newer) showBar(newer);
  }
  // アプリ版の「アプリの更新」カード：App Storeに新しい版が出ているか確かめる（更新そのものはApp Storeがする）
  // と「データの更新」カード：1つ目のマザーデータ（アプリに入っているデータ）の新しい版を、アプリの更新なしで入れる
  function nativeUpdateCard() {
    const ni = window.TengelNative.info || {};
    return `<div class="card setsec" id="setUpdate">
  <h2>アプリの更新</h2>
  <dl class="kvs"><dt>いまの版</dt><dd>${esc(ni.version || '—')}${ni.build ? `（${esc(ni.build)}）` : ''}<br><span class="small muted">中身 ${esc(APP_VER || '—')}（第13改訂版）</span></dd><dt>App Store</dt><dd id="nuStore">まだ確かめていないよ</dd></dl>
  <div class="row"><button class="btn" type="button" id="nuCheck">新しい版があるか確認</button><a class="btn primary" id="nuOpen" hidden target="_blank" rel="noopener" href="#">App Storeで更新する</a></div>
  <p class="small" id="nuMsg" style="margin:8px 0 0"></p>
  <p class="hint">アプリの新しい版は、App Storeから届くよ（端末の設定でAppの自動アップデートをオンにしておくと、自動で新しくなるよ）。更新しても、<b>買ったレースの記録・買い目の設定・マザーデータ①〜③は消えないよ</b>。</p>
  <div class="banner warn">⚠️ アプリを削除すると、中の記録・ポイント・解放したものも一緒に消えて、もどせないの。削除する前に、下の「バックアップを保存」で記録をファイルに保存してね（ポイントはファイルに入らないよ）。</div>
</div>
<div class="card setsec" id="setData">
  <h2>データの更新</h2>
  <dl class="kvs"><dt>いまのデータ</dt><dd id="sdCur">—</dd><dt>最後に確認</dt><dd id="sdChecked">まだ</dd></dl>
  <div class="row"><button class="btn" type="button" id="sdCheck">新しいデータがあるか確認</button><button class="btn primary" type="button" id="sdApply" hidden>新しいデータを入れる</button></div>
  <p class="small" id="sdMsg" style="margin:8px 0 0"></p>
  <p class="hint">テンゲルデータ（アプリに入っているデータ）は、アプリを更新しなくても、ここで新しい版にできるよ。読むのはデータだけ。入れても、<b>マザーデータ①〜③・買ったレースの記録・買い目の設定はそのまま</b>。</p>
</div>`;
  }
  // 版の番号をくらべる（1.10 ＞ 1.9）
  const verCmp = (a, b) => {
    const x = String(a || '0').split('.').map(Number), y = String(b || '0').split('.').map(Number);
    for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0 ? 1 : -1; }
    return 0;
  };
  let storeNew = null, dataNew = null;
  const NCHK = 'tengel.nchk';
  // App Storeの版を確かめる（アプリにお願いする）
  async function checkStore(manual) {
    const msg = $('#nuMsg'); if (manual && msg) msg.innerHTML = '<span class="spin"></span> 確かめているよ…';
    try {
      const s = await window.TengelNative.storeInfo();
      const cur = (window.TengelNative.info || {}).version || '';
      const st = $('#nuStore');
      if (!s || !s.found) {
        storeNew = null;
        if (st) st.textContent = s && s.error ? '確かめられなかったよ' : 'まだApp Storeに出ていないよ';
        if (manual && msg) msg.textContent = s && s.error ? '確かめられなかったよ。電波がいいところでもう一度押してね' : 'App Storeでは、まだ見つからなかったよ（公開されると、ここで確かめられるよ）';
      } else if (verCmp(s.version, cur) > 0) {
        storeNew = s;
        if (st) st.innerHTML = `<b>新しい版 ${esc(s.version)}</b>があるよ`;
        if (manual && msg) msg.textContent = `App Storeに新しい版（${s.version}）があるよ。「App Storeで更新する」を押してね`;
      } else {
        storeNew = null;
        if (st) st.textContent = `${s.version}（いまの版が最新だよ）`;
        if (manual && msg) msg.textContent = 'いまの版が最新だよ✨';
      }
      paintStoreBtn();
      return storeNew;
    } catch (e) {
      if (manual && msg) msg.textContent = '確かめられなかったよ：' + (e && e.message || e);
      return null;
    }
  }
  function paintStoreBtn() {
    const a = $('#nuOpen'); if (!a) return;
    a.hidden = !(storeNew && storeNew.url); if (storeNew && storeNew.url) a.href = storeNew.url;
  }
  // データの更新：いまのデータの表示
  function paintDataCard() {
    const c = $('#sdCur'); if (!c || !TengelLocal.data) return;
    const s = L().info().find(x => x.n === 1); if (!s) return;
    const own = s.source !== 'app';
    if (s.fixed) c.innerHTML = `${esc(s.name)}（アプリに入っているデータ）${own ? '<br><span class="small muted">自分で入れたファイルのデータが入っているよ</span>' : ''}`;   // 第4.123版：テンゲルデータの 数・日付・版は 出さない
    else c.innerHTML = `${s.count}走（${span2(s.first, s.last)}）${s.inputN ? `・うち自分で入れた ${s.inputN}走` : ''}${own ? '<br><span class="small muted">自分で入れたファイルのデータが入っているよ</span>' : `<br><span class="small muted">データの版 ${esc(TengelLocal.data.ver() || '—')}</span>`}`;
    const ap = $('#sdApply'); if (ap) { ap.hidden = !dataNew; delete ap.dataset.ok; ap.textContent = dataNew && dataNew.own ? '新しいデータに入れ替える' : '新しいデータを入れる'; }
  }
  async function checkData(manual) {
    if (!TengelLocal.data || !TengelLocal.data.url()) return null;
    const msg = $('#sdMsg'); if (manual && msg) msg.innerHTML = '<span class="spin"></span> 確かめているよ…';
    try {
      const r = await TengelLocal.data.check();
      const ck = $('#sdChecked'); if (ck) ck.textContent = when(new Date().toISOString());
      dataNew = r.newer ? r : null;
      const fx = isFixed(1);
      if (manual && msg) msg.textContent = r.none ? 'いまは新しいデータはないよ✨' : r.newer ? `新しいデータ${fx ? '' : `（${r.n}走・${md(r.last)}まで）`}があるよ。${r.own ? 'いまは自分で入れたデータが入っているから、入れると入れ替わるよ' + (fx ? '' : '（ひとつ前に戻せるよ）') : '「新しいデータを入れる」を押してね'}` : 'いまのデータが最新だよ✨';
      paintDataCard();
      return dataNew;
    } catch (e) {
      if (manual && msg) msg.textContent = (e && e.message) || '確かめられなかったよ';
      return null;
    }
  }
  async function applyData(btn) {
    if (!dataNew) return;
    if (dataNew.own && btn && !btn.dataset.ok) { btn.dataset.ok = '1'; btn.textContent = 'ほんとに入れ替える？（もう一度押してね）'; return; }
    if (btn) btn.disabled = true;
    const msg = $('#sdMsg'); if (msg) msg.innerHTML = '<span class="spin"></span> 入れているよ…';
    try {
      const r = await TengelLocal.data.apply(dataNew.doc);
      dataNew = null;
      const fx = isFixed(1);
      const t = fx ? `${L().names()[1]}を新しくしたよ` : `新しいデータ（${r.n}走・${md(r.last)}まで）を入れたよ${r.kept ? `。自分で入れたレース（${r.kept}走）はそのままだよ` : ''}`;
      if (msg) msg.textContent = '✅ ' + t + (fx ? '' : '。前のデータは「ひとつ前のデータに戻す」で戻せるよ');
      toast(t, 4200); hideNBar('data');
    } catch (e) {
      if (msg) msg.textContent = '❌ 入れられなかったよ：' + (e && e.message || e);
    } finally { if (btn) btn.disabled = false; paintDataCard(); }
  }
  // 上のお知らせ（アプリ版）：App Storeの新しい版・新しいデータ。go＝押したときにすること（文字列ならそのページをアプリの外で開く）
  function showNBar(kind, html, btnText, go) {
    let bar = $('#nBar_' + kind);
    if (!bar) { const top = $('header.top .top-in'); if (!top) return; bar = document.createElement('div'); bar.id = 'nBar_' + kind; bar.className = 'updbar nbar'; top.appendChild(bar); }
    const btn = typeof go === 'string' ? `<a class="btn" href="${esc(go)}" target="_blank" rel="noopener">${esc(btnText)}</a>` : `<button class="btn" type="button">${esc(btnText)}</button>`;
    bar.innerHTML = `<span>${html}</span>${btn}<button class="nbx" type="button" aria-label="閉じる">×</button>`;
    bar.hidden = false;
    if (typeof go === 'function') bar.querySelector('button.btn').onclick = go;
    bar.querySelector('.nbx').onclick = () => { bar.hidden = true; };
  }
  function hideNBar(kind) { const b = $('#nBar_' + kind); if (b) b.hidden = true; }
  async function nativeChecks(force) {
    if (!NATIVE || navigator.onLine === false) return;
    let last = 0; try { last = +localStorage.getItem(NCHK) || 0; } catch (_) { /* 使えなければ毎回 */ }
    if (!force && Date.now() - last < 12 * 3600e3) return;
    try { localStorage.setItem(NCHK, String(Date.now())); } catch (_) { /* 覚えられなくてもOK */ }
    const s = await checkStore(false);
    if (s && s.url) showNBar('app', `✨ App Storeに新しい版（<b>${esc(s.version)}</b>）があるよ。記録はそのまま残るよ`, 'App Storeで更新', s.url);
    const d = await TengelLocal.ready.then(() => checkData(false)).catch(() => null);
    if (d) showNBar('data', isFixed(1) ? `✨ ${esc(L().names()[1])}の新しいデータがあるよ` : `✨ 新しいデータがあるよ（<b>${d.n}走・${md(d.last)}まで</b>）`, d.own ? '見る' : '入れる', () => { if (d.own) goSettings('data'); else applyData(null); });
  }
  function wireNativeUpdate() {
    if (!NATIVE) return;
    $('#nuCheck').onclick = () => checkStore(true);
    $('#sdCheck').onclick = () => checkData(true);
    $('#sdApply').onclick = ev => applyData(ev.currentTarget);
    paintStoreBtn(); TengelLocal.ready.then(paintDataCard).catch(() => {});
  }

  // ---- バックアップ ----
  function paintBackup() {
    const n = TengelLocal.mem.bets.size, c = $('#sbCount'); if (c) c.textContent = n + '件';
    TengelLocal.getMeta('backup').then(b => { const l = $('#sbLast'); if (l) l.textContent = b && b.at ? when(b.at) + '（' + b.n + '件）' : 'まだしてないよ'; }).catch(() => {});
    if (NATIVE) paintAuto();
  }
  // バックアップの中身（記録・買い目の設定・マザーデータの名前と使う番号・2・3つ目・Excelで入れた大井データ）。APIキーは入れない
  // auto＝アプリの中の自動バックアップ：ポイントの台帳（wallet）も入れる。書き出すバックアップ（共有シート）には入れない（書きかえて増やせないように）
  async function makeBackup(auto) {
    const bets = Array.from(TengelLocal.mem.bets.values());
    const zones = await TengelLocal.getSetting('zones').catch(() => undefined);
    const meta = await TengelLocal.motherMeta().catch(() => null);
    const data = { app: 'tengel3', appVer: APP_VER, at: new Date().toISOString(), bets, settings: { zones: zones === undefined ? null : zones } };
    if (isFixed(1)) { /* 第4.123版：テンゲルデータの 中身は バックアップにも 入れない */ }
    else if (meta && meta.source !== 'app') data.mother = { meta, rows: L().rows(1) };
    else { const add = L().rows(1).filter(r => r && r.src); if (add.length) data.motherAdd = add; }   // アプリに入っているデータに、自分で足したレース
    data.slots = { names: L().names(), active: L().active(), data: {} };
    for (let n = 2; n <= (L().N || 3); n++) { const doc = L().doc(n); if (doc && doc.rows && doc.rows.length) data.slots.data[n] = doc; }
    if (auto && window.TengelWallet) { const w = window.TengelWallet.snapshot(); if (w) data.wallet = w; }
    // 第4.165版：作戦会議の 推し馬（tc_launch.js の TCOshi：アプリ版 だけ）。1頭でも いれば 入れる（アプリの 中の 自動バックアップにも・書き出す バックアップにも）
    if (NATIVE && window.TCOshi) { try { const o = window.TCOshi.load(); if (o.length) data.oshi = o; } catch (e) { /* なし */ } }
    return { data, zones, nSlots: Object.keys(data.slots.data).length };
  }
  // 第4.139版（抜け穴を ふさぐ）：ファイルから 読んだ バックアップの 字（値と 見出しの 名前）は、HTML の しるしに なる 字（< > " ' `）を 全角に かえてから 使う。
  //   書きかえた ファイルの 数の 欄（R など）に タグを 書いて 読ませると、記録の 一覧で その タグが そのまま 画面に 入って スクリプトを 動かせた（→ ポイントを 作れる）。
  //   どの 欄でも・どの 画面でも タグに ならない ように、入口で 止める。ポイントの 台帳（wallet）と 自動バックアップの しるし（auto）は ファイルからは 読まない
  const HTML_CH = { '<': '\uFF1C', '>': '\uFF1E', '"': '\u201D', "'": '\u2019', '`': '\uFF40' };      // 全角の ＜ ＞ ” ’ ｀（字の 番号で 書く：しぼった 字（着せ替えの フォント）に 入れなくて よい ように）
  const cleanStr = v => String(v).replace(/[<>"'`]/g, c => HTML_CH[c]);
  function cleanImport(v, depth) {
    depth = depth || 0; if (depth > 40) return null;
    if (typeof v === 'string') return cleanStr(v);
    if (Array.isArray(v)) return v.map(x => cleanImport(x, depth + 1));
    if (v && typeof v === 'object') { const o = {}; for (const k of Object.keys(v)) { if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue; o[cleanStr(k)] = cleanImport(v[k], depth + 1); } return o; }
    return typeof v === 'number' || typeof v === 'boolean' || v === null ? v : null;
  }
  // バックアップから戻す（同じレースの記録は新しい方を残す・マザーデータは新しいときだけ）。返り値＝お知らせの文
  //   fromAuto＝アプリの中の自動バックアップから（offerRestore だけが true を 渡す）。ポイントの 台帳は この ときだけ 戻す。
  //   第4.139版（抜け穴を ふさぐ）：前は ファイルの 中の「auto」の しるしを 見て いた ので、書き出した ファイルに「auto」と 台帳を 書き足して
  //   「記録を戻す」で 読ませると ポイントを 作れた → よぶ 側が 決める（ファイルの 中の しるし・台帳は 見ない）
  async function restoreFromData(d, fromAuto) {
    const list = Array.isArray(d) ? d : d && d.bets;
    if (!Array.isArray(list)) throw new Error('テンゲルのバックアップじゃないみたい');
    const cur = TengelLocal.mem.bets;
    const add = list.filter(b => { if (!b || !b.id) return false; const o = cur.get(b.id); return !o || String(b.updatedAt || '') >= String(o.updatedAt || ''); });
    await TengelLocal.putBets(add);
    const msg = [`記録${add.length}件を戻したよ（同じレースは新しい方を残したよ）`];
    if (d.settings && Object.prototype.hasOwnProperty.call(d.settings, 'zones')) {
      document.dispatchEvent(new CustomEvent('tengel:zones', { detail: d.settings.zones }));
      msg.push(d.settings.zones ? '買い目の設定も戻したよ' : '買い目は初期の設定にしたよ');
    }
    const last = rs => rs.reduce((m, r) => r.date > m ? r.date : m, '');
    // 第4.165版：推し馬（もう いる 馬は そのまま・いない 馬を 25頭まで 足す。字は TCOshi が そろえる：長さ・制御の 字）
    if (NATIVE && window.TCOshi && d && Array.isArray(d.oshi) && d.oshi.length) { try { const n = window.TCOshi.merge(d.oshi); if (n) msg.push(`推し馬${n}頭も戻したよ`); } catch (e) { /* なし */ } }
    // ポイントの台帳（アプリの中の自動バックアップにだけ入っている）。書き出したファイルには入っていない
    if (d.wallet && fromAuto === true && window.TengelWallet) {
      const w = window.TengelWallet;
      if (w.isEmpty()) { const ok = await w.restore(d.wallet).catch(() => false); if (ok) msg.push(`ポイント（${w.total().toLocaleString('ja-JP')}P）も戻したよ`); }
    }
    if (d.slots) {
      const NN = []; for (let i = 1; i <= (L().N || 3); i++) NN.push(i);
      for (const n of NN) if (d.slots.names && d.slots.names[n] && !isFixed(n)) await L().rename(n, d.slots.names[n]);
      for (const n of NN.filter(i => i >= 2)) {
        const doc = d.slots.data && d.slots.data[n]; if (!doc || !Array.isArray(doc.rows) || !doc.rows.length) continue;
        if (slotLocked(n)) { msg.push(`「${L().names()[n]}」の枠は解放していないので、そのデータは入れなかったよ`); continue; }
        const cur = L().rows(n), bl = last(doc.rows), cl = last(cur);
        if (!cur.length || bl > cl || (bl === cl && doc.rows.length > cur.length)) { await L().replace(n, doc.rows, { source: doc.source || 'excel', file: doc.file || '' }); msg.push(`「${L().names()[n]}」のデータ${doc.rows.length}走も戻したよ`); }
      }
    }
    if (isFixed(1)) { /* テンゲルデータには 戻さない（前の 版の バックアップの 1つ目の レース） */ }
    else if (Array.isArray(d.motherAdd) && d.motherAdd.length) {
      const have = new Set(L().rows(1).map(r => r.id));
      const add = d.motherAdd.filter(r => r && r.id && r.date && r.r && !have.has(r.id));
      if (add.length) { await L().upsert(1, add); msg.push(`「${L().names()[1]}」に、自分で入れたレース${add.length}走も戻したよ`); }
    }
    if (d.mother && Array.isArray(d.mother.rows) && d.mother.rows.length && !isFixed(1)) {
      const curRows = L().rows(1);
      const bl = last(d.mother.rows), cl = last(curRows);
      if (bl > cl || (bl === cl && d.mother.rows.length > curRows.length)) {
        await TengelLocal.replaceRaces(d.mother.rows, { source: (d.mother.meta && d.mother.meta.source) || 'excel', file: (d.mother.meta && d.mother.meta.file) || '' });
        msg.push(`大井データも${d.mother.rows.length}走に戻したよ`);
      }
    }
    return msg;
  }
  function wireBackup() {
    paintBackup();
    $('#pwaBackup').onclick = async () => {
      const { data, zones, nSlots } = await makeBackup(false);
      const bets = data.bets, d0 = new Date(), name = 'テンゲル記録_' + d0.getFullYear() + ('0' + (d0.getMonth() + 1)).slice(-2) + ('0' + d0.getDate()).slice(-2) + '.json', text = JSON.stringify(data);
      const doneMsg = how => { $('#pwaBkInfo').textContent = `記録${bets.length}件${zones ? '・買い目の設定' : ''}・マザーデータの名前${data.mother ? '・大井データ' : ''}${data.motherAdd ? `・自分で入れたレース${data.motherAdd.length}走` : ''}${nSlots ? `・マザーデータ${nSlots}つ分` : ''}を${how}よ`; TengelLocal.putMeta({ id: 'backup', at: data.at, n: bets.length }).then(paintBackup); };
      if (NATIVE) {
        // アプリ版：共有シート（「ファイル」に保存・AirDrop・LINEなど）
        window.TengelNative.share(name, text, 'application/json').then(ok => { if (ok) doneMsg('保存した'); }).catch(err => { $('#pwaBkInfo').textContent = '保存できなかったよ：' + (err && err.message || err); });
        return;
      }
      const file = new File([text], name, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: name }).then(() => doneMsg('保存した')).catch(() => {});
      } else {
        const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
        doneMsg('書き出した');
      }
    };
    $('#pwaRestore').onclick = () => $('#pwaRestoreFile').click();
    $('#pwaRestoreFile').onchange = e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      f.text().then(t => { const d = cleanImport(JSON.parse(t)); if (d && typeof d === 'object' && !Array.isArray(d)) { delete d.wallet; delete d.auto; } return restoreFromData(d, false); }).then(msg => {
        $('#pwaBkInfo').textContent = msg.join('。');
        paintBackup();
      }).catch(err => { $('#pwaBkInfo').textContent = '戻せなかったよ：' + (err && err.message || err); });
    };
  }

  // ---- アプリ版：アプリの中の自動バックアップ ----
  // 記録や設定を保存するたびに（少し待ってから）、アプリの中のファイルにも書いておく（iPhoneの中の保存場所が消えても戻せるように）
  // 開いたときに記録が0件なのに自動バックアップに記録があったら、「戻す？」と聞く（聞いている間は自動バックアップを書かない）
  let autoT = null, autoHold = true, autoChain = Promise.resolve(), lastAuto = null;
  function paintAuto() { const a = $('#sbAuto'); if (a) a.textContent = lastAuto && lastAuto.at ? `${when(lastAuto.at)}（記録${lastAuto.n}件）` : 'まだだよ'; }
  function scheduleAuto(ms) { if (!NATIVE) return; clearTimeout(autoT); autoT = setTimeout(runAuto, ms == null ? 1500 : ms); }
  // 第4.254版（まさちゃん 2026/11/30 14:34「トレーニングセンター抽選中にポイントをゲットしたタイミングで抽選のタップをすると、重くなることがあるから改善して！」）：
  //   トレーニングセンターで 遊んで いる 間（開いて いて、さいごに さわってから 6秒 たって いない）は 自動バックアップを 書かない。全部の 記録と ポイントの 台帳を 1つに まとめて
  //   アプリへ わたすので 重い（ポイントが 当たって 台帳を 保存した 1.5秒 あと＝つづけて PUSH を 押して いる 最中に 画面が 止まって いた）。
  //   手が 止まったら（2秒ごとに 見る）・閉じたら（'tengel:tc'）すぐ 書く。アプリを 裏に 回す ときは いつも どおり 待たずに 書く（now）
  let tapAt = 0;
  document.addEventListener('pointerdown', () => { tapAt = performance.now(); }, true);
  const tcBusy = () => !!document.querySelector('#tcOv.on') && performance.now() - tapAt < 6000;
  document.addEventListener('tengel:tc', () => { if (autoT) scheduleAuto(800); });
  function runAuto(now) {
    autoT = null;
    if (now !== true && tcBusy()) { autoT = setTimeout(runAuto, 2000); return autoChain; }
    autoChain = autoChain.then(async () => {
      if (autoHold || TengelLocal.memOnly()) return;
      if (window.TengelWallet) await window.TengelWallet.ready;
      const { data } = await makeBackup(true); data.auto = true;
      await window.TengelNative.saveBackup(JSON.stringify(data));
      lastAuto = { at: data.at, n: data.bets.length }; paintAuto();
    }).catch(() => { /* 次に保存したときに、また書く */ });
    return autoChain;
  }
  function offerRestore(saved) {
    if ($('#nativeRestore')) return;
    if (!document.getElementById('nrCss')) {
      const st = document.createElement('style'); st.id = 'nrCss';
      st.textContent = '#nativeRestore{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top,0px) + 16px) 16px calc(env(safe-area-inset-bottom,0px) + 16px);background:rgba(8,12,26,.5)}'
        + '#nativeRestore .nrbox{width:100%;max-width:520px;background:var(--surface);color:var(--ink);border:2px solid var(--lamp);border-radius:16px;padding:18px 18px 16px;box-shadow:0 14px 40px rgba(0,0,0,.35)}'
        + '#nativeRestore h3{margin:0 0 8px;font-size:17px}#nativeRestore p{margin:0 0 14px;font-size:14.5px;line-height:1.65}';
      document.head.appendChild(st);
    }
    const n = saved.bets.length, box = document.createElement('div');
    const wn = saved.wallet && Array.isArray(saved.wallet.events) ? saved.wallet.events.length : 0;
    box.id = 'nativeRestore'; box.setAttribute('role', 'alertdialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'nrTitle');
    box.innerHTML = `<div class="nrbox"><h3 id="nrTitle">前の記録が見つかったよ</h3><p>このアプリの中の自動バックアップに、買ったレースの記録が<b>${n}件</b>${wn ? 'とポイントの台帳が' : ''}あるよ（${esc(when(saved.at) || '日時不明')}）。いまのアプリには記録が入っていないの。戻す？</p>`
      + '<div class="row"><button class="btn primary" type="button" data-nr="yes">記録を戻す</button><button class="btn ghost" type="button" data-nr="no">戻さない</button></div></div>';
    document.body.appendChild(box);
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-nr]'); if (!b) return;
      if (b.dataset.nr === 'no') { box.remove(); autoHold = false; scheduleAuto(); return; }
      $$('#nativeRestore button').forEach(x => { x.disabled = true; }); b.textContent = '戻しているよ…';
      restoreFromData(saved, true).then(msg => {
        box.remove(); toast(msg.join('。'), 5200); paintBackup();
        autoHold = false; scheduleAuto(300);
      }).catch(err => {
        $$('#nativeRestore button').forEach(x => { x.disabled = false; }); b.textContent = '記録を戻す';
        toast('戻せなかったよ：' + (err && err.message || err), 4200);
      });
    });
    const y = box.querySelector('[data-nr=yes]'); if (y) y.focus({ preventScroll: true });
  }
  function nativeBoot() {
    if (!NATIVE) return;
    window.__tengelWrote = () => scheduleAuto();
    // アプリを閉じる（裏に回る）ときは、待たずにすぐ書く
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && autoT) { clearTimeout(autoT); runAuto(true); } });
    TengelLocal.ready.then(() => {
      if (TengelLocal.memOnly()) return;
      return window.TengelNative.loadBackup().then(async saved => {
        const n = saved && Array.isArray(saved.bets) ? saved.bets.length : 0;
        if (saved && saved.at) lastAuto = { at: saved.at, n };
        paintAuto();
        // 記録が0件なのに自動バックアップに記録がある（保存場所が消えた）→ 戻す？（ポイントの台帳も一緒に戻る）
        const W = window.TengelWallet; if (W) await W.ready;
        // 台帳に 初回の プレゼント（gift-first）しか ない ときは「中身あり」と 見ない（開き直す たびに「戻す？」が 出て しまう：第5弾で 直した）
        const sw = saved && saved.wallet;
        const wn = sw ? ((Array.isArray(sw.events) ? sw.events.filter(e => e && !/^gift-(first|test)/.test(e.id)).length : 0) + (Array.isArray(sw.paid) ? sw.paid.length : 0) + (sw.counted && typeof sw.counted === 'object' ? Object.keys(sw.counted).length : 0)) : 0;
        if (!TengelLocal.mem.bets.size && (n || (wn && W && W.isEmpty()))) { offerRestore(saved); return; }
        autoHold = false; scheduleAuto(800);
      });
    }).catch(() => {});
  }

  // ---- 説明書を アプリの 中で 開く（App Store版・第4.62版）：ページを 移らず、重ねた 窓（iframe）で 開いて、「アプリに戻る」で そのまま 戻る ----
  // 前は manual.html に 移っていたので、戻ると アプリが 開き直されて「アプリを 開いた 時の 画面」が また 出た（まさちゃん「説明書開くと一度アプリ立ち上げ画面になってしまう、そのままアプリに戻せるようにして！」）。
  // Web版（ホーム画面の アプリ）は 今までどおり ページを 移る
  let manPrev = null;
  function openManual(href) {
    if ($('#manOv')) return;
    if (!$('#manOvCss')) {
      const st = document.createElement('style'); st.id = 'manOvCss';
      st.textContent = '#manOv{position:fixed;inset:0;z-index:60;background:#0a1b22}'   /* 説明書の 背景の 色（manual.css の --bg）：時計の 帯と 下の あきも 同じ 色に */
        + '#manOv iframe{position:absolute;left:0;top:var(--sat,0px);width:100%;height:calc(100% - var(--sat,0px) - var(--sab,0px));border:0;background:#0a1b22}'
        + 'html.manon{overflow:hidden}';
      document.head.appendChild(st);
    }
    const ov = document.createElement('div'); ov.id = 'manOv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', '説明書');
    const fr = document.createElement('iframe'); fr.title = '説明書'; fr.src = href || 'manual.html'; ov.appendChild(fr);
    manPrev = { focus: document.activeElement, overflow: document.documentElement.style.overflow };
    document.documentElement.classList.add('manon'); document.body.appendChild(ov);
    fr.addEventListener('load', () => { try { const u = String(fr.contentWindow.location.href); if (u && !/manual\.html/.test(u)) closeManual(); } catch (e) { /* 読めなければ そのまま */ } });   // 中で アプリの ページに 行ったら 閉じる（念のため）
    try { fr.focus(); } catch (e) { /* なし */ }
  }
  function closeManual() {
    const ov = $('#manOv'); if (!ov) return;
    ov.remove(); document.documentElement.classList.remove('manon');
    if (manPrev) { document.documentElement.style.overflow = manPrev.overflow || ''; const f = manPrev.focus; manPrev = null; const b = $('#manBtn'); if (b && b.focus) b.focus({ preventScroll: true }); else if (f && f.focus) f.focus({ preventScroll: true }); }
  }
  if (NATIVE) {
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
      const href = a.getAttribute('href') || ''; if (!/^manual\.html(#|$)/.test(href)) return;
      e.preventDefault(); openManual(href);
    });
    window.addEventListener('message', e => { if (e.data && e.data.tengel === 'manual-close') closeManual(); });
    window.TengelManual = { open: openManual, close: closeManual, isOpen: () => !!$('#manOv') };
  }

  // ---- 説明書（manual.html）への入口：上のバーと設定タブ ----
  const BOOK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/></svg>';
  function manualEntry() {
    if (!document.getElementById('manCss')) {
      const st = document.createElement('style'); st.id = 'manCss';
      st.textContent = '.manbtn{display:inline-flex;align-items:center;gap:5px;margin-left:auto;padding:4px 12px 4px 9px;border-radius:999px;border:1px solid rgba(226,162,59,.65);background:rgba(226,162,59,.14);color:var(--night-ink);text-decoration:none;font-size:12.5px;font-weight:700;line-height:1.5;white-space:nowrap}'
        + '.manbtn svg{width:15px;height:15px;color:var(--lamp)}.manbtn:focus-visible{outline:2px solid var(--lamp);outline-offset:2px}'
        + '@media (min-width:900px){.manbtn{order:9;margin-left:0}}'
        + '#setManual{margin-bottom:var(--gap)}#setManual .btn{text-decoration:none;color:var(--primary-ink);background:var(--primary);border-color:var(--primary)}#setManual .btn svg{width:17px;height:17px}';
      document.head.appendChild(st);
    }
    const top = $('header.top .top-in'), pill = $('#dbpill');
    if (top && !$('#manBtn')) {
      const a = document.createElement('a'); a.id = 'manBtn'; a.className = 'manbtn'; a.href = 'manual.html'; a.setAttribute('aria-label', '説明書を開く');
      a.innerHTML = BOOK + '説明書';
      top.insertBefore(a, pill && pill.parentNode === top ? pill : null);
    }
    const set = $('#v-set');
    if (set && !$('#setManual')) {
      const c = document.createElement('div'); c.className = 'card setsec'; c.id = 'setManual';
      c.innerHTML = '<h2>説明書</h2><p class="hint" style="margin:0 0 10px">アプリの使い方を、項目ごとに画面の写真つきで見られるよ。知りたい項目を押すと説明が出るよ。電波がなくても読めるよ。</p>'
        + '<div class="row"><a class="btn primary" href="manual.html">' + BOOK + '説明書を開く</a></div>';
      set.insertBefore(c, set.firstChild);
    }
  }

  // ---- CM（紹介動画）：設定タブの説明書の下から見る。動画は大きいので、見るときにネットから読む（iPhoneにはしまわない） ----
  //      App Store版には 出さない（2026/10/25 まさちゃん「設定に入ってるCMを見る機能消して！」。Web版は 今までどおり）
  function cmEntry() {
    if (NATIVE) return;
    const CM = window.__CM; if (!CM) return;
    if (!document.getElementById('cmCss')) {
      const st = document.createElement('style'); st.id = 'cmCss';
      st.textContent = '#setCM{margin-bottom:var(--gap)}.cmrow{display:flex;gap:14px;align-items:center}.cmtext{flex:1 1 auto;min-width:0}'
        + '.cmthumb{position:relative;flex:0 0 auto;width:92px;height:164px;padding:0;border:0;border-radius:12px;overflow:hidden;background:#0b1020;cursor:pointer;box-shadow:0 0 0 1px rgba(226,162,59,.65),0 6px 16px rgba(0,0,0,.22)}'
        + '.cmthumb img{width:100%;height:100%;object-fit:cover;display:block}'
        + '.cmthumb .cmplay{position:absolute;left:50%;top:50%;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;background:rgba(0,0,0,.5);box-shadow:0 0 0 2px rgba(255,255,255,.9)}'
        + '.cmthumb .cmplay::after{content:"";position:absolute;left:15px;top:12px;border-style:solid;border-width:8px 0 8px 13px;border-color:transparent transparent transparent #fff}'
        + '.cmthumb .cmdur{position:absolute;right:6px;bottom:6px;padding:1px 6px;border-radius:6px;background:rgba(0,0,0,.62);color:#fff;font-size:11px;font-weight:700}'
        + '.cmthumb:focus-visible{outline:2px solid var(--lamp);outline-offset:2px}'
        + '#cmModal{position:fixed;inset:0;z-index:2000;background:rgba(0,0,0,.95);display:flex;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top,0px) + 58px) 10px calc(env(safe-area-inset-bottom,0px) + 14px)}'
        + '#cmModal video{width:100%;height:100%;max-width:min(100%,calc((100vh - 96px) * 9 / 16));object-fit:contain;background:#000;border-radius:10px}'
        + '#cmModal .cmclose{position:absolute;top:calc(env(safe-area-inset-top,0px) + 10px);right:12px;width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.55);background:rgba(255,255,255,.14);color:#fff;font-size:24px;line-height:1;cursor:pointer}'
        + '#cmModal .cmerr{position:absolute;left:16px;right:66px;top:calc(env(safe-area-inset-top,0px) + 12px);margin:0;padding:8px 12px;border-radius:10px;background:rgba(170,30,30,.85);color:#fff;font-size:13px;line-height:1.55}';
      document.head.appendChild(st);
    }
    const set = $('#v-set');
    if (set && !$('#setCM')) {
      const c = document.createElement('div'); c.className = 'card setsec'; c.id = 'setCM';
      c.innerHTML = '<h2>テンゲルのCM</h2><div class="cmrow">'
        + '<button class="cmthumb" type="button" data-cm="play" aria-label="CMを再生する"><img src="' + CM.poster + '" alt="" decoding="async"><span class="cmplay"></span><span class="cmdur">' + CM.dur + '</span></button>'
        + '<div class="cmtext"><p class="hint" style="margin:0 0 10px">テンゲルの紹介動画だよ（' + CM.dur + '・音が出るよ）。動画はネットから読むので、見るときは電波が必要だよ。</p>'
        + '<div class="row"><button class="btn primary" type="button" data-cm="play">▶ CMを見る</button></div></div></div>';
      const man = $('#setManual');
      set.insertBefore(c, man ? man.nextSibling : set.firstChild);
      c.addEventListener('click', e => { if (e.target.closest('[data-cm=play]')) openCM(); });
      const pim = c.querySelector('.cmthumb img'); if (pim) pim.addEventListener('error', () => { pim.style.visibility = 'hidden'; });      // 第4.139版：タグの onerror は やめた（App Store版は タグに 書いた スクリプトを 動かさない）
    }
  }
  // アプリ版は動画をアプリに入れていないので、公開中のWeb版から読む
  const CM_WEB = 'https://tmmd6z5fh8-creator.github.io/TENGEL/';
  function openCM() {
    const CM = window.__CM; if (!CM || $('#cmModal')) return;
    if (navigator.onLine === false) { toast('CMは電波があるときに見られるよ', 3200); return; }
    const src = NATIVE ? new URL(CM.srcApp || CM.src, CM_WEB).href : CM.src;   // アプリはアプリ用の版（最後の案内がアプリの言い方）
    const back = document.activeElement, html = document.documentElement, ov = html.style.overflow;
    const m = document.createElement('div'); m.id = 'cmModal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'テンゲルのCM');
    m.innerHTML = '<video src="' + esc(src) + '" poster="' + CM.poster + '" controls playsinline preload="auto"></video><button class="cmclose" type="button" aria-label="閉じる">×</button>';
    document.body.appendChild(m); html.style.overflow = 'hidden';
    const v = m.querySelector('video');
    const onKey = e => { if (e.key === 'Escape') close(); };
    function close() {
      try { v.pause(); } catch (_) { /* もう止まっている */ }
      v.removeAttribute('src'); try { v.load(); } catch (_) { /* 読みこみを止めるだけ */ }
      m.remove(); html.style.overflow = ov; document.removeEventListener('keydown', onKey);
      if (back && back.focus) back.focus({ preventScroll: true });
    }
    m.querySelector('.cmclose').addEventListener('click', close);
    m.addEventListener('click', e => { if (e.target === m) close(); });
    document.addEventListener('keydown', onKey);
    v.addEventListener('error', () => { if (!m.querySelector('.cmerr')) m.insertAdjacentHTML('beforeend', '<p class="cmerr">動画を読めなかったよ。電波を確かめて、もう一度「CMを見る」を押してね。</p>'); });
    const p = v.play(); if (p && p.catch) p.catch(() => { /* 自動で始まらないときは、動画の▶を押せば見られる */ });
    m.querySelector('.cmclose').focus({ preventScroll: true });
  }

  // ---- このアプリについて：ご利用にあたって（免責・20歳・相談先）・非公式と商標・プライバシーポリシー・特定商取引法に基づく表記・フォントのライセンス ----
  // 中身は legal/build_legal.py（build_pwa.py が window.__ABOUT に入れる）。App Store版とWeb版で少しちがう
  // 第4.257版：App Store版は「利用規約」（Apple の 標準の 利用規約〈EULA〉への リンク：links.eula）も（サブスクの 所にも 同じ リンク：points_ui.js）
  function aboutEntry() {
    const A = window.__ABOUT; if (!A || $('#setAbout')) return;
    if (!document.getElementById('aboutCss')) {
      const st = document.createElement('style'); st.id = 'aboutCss';
      st.textContent = '#setAbout .aboutimp{margin:10px 0 12px;padding:10px 12px 4px;border-radius:10px;border:1px solid var(--line);background:var(--surface-2);font-size:13.5px;line-height:1.7}'
        + '#setAbout .aboutimp ul,#setAbout details ul{margin:6px 0 8px;padding-left:1.2em}#setAbout .aboutimp li,#setAbout details li{margin:3px 0}'
        + '#setAbout details{border-top:1px solid var(--line);padding:2px 0}#setAbout details:last-of-type{border-bottom:1px solid var(--line)}'
        + '#setAbout summary{cursor:pointer;font-weight:700;padding:10px 2px;list-style-position:inside}#setAbout details>div{font-size:13px;line-height:1.75;padding:0 2px 10px}'
        + '#setAbout details h3{font-size:13.5px;margin:12px 0 4px}#setAbout details p{margin:0 0 8px}#setAbout a{color:var(--A)}'
        + '#setAbout table.tk{width:100%;border-collapse:collapse;font-size:12.5px}#setAbout table.tk th,#setAbout table.tk td{border-top:1px solid var(--line);padding:7px 4px;text-align:left;vertical-align:top}#setAbout table.tk th{width:34%;font-weight:700}'
        + '@media (max-width:560px){#setAbout table.tk th,#setAbout table.tk td{display:block;width:auto}#setAbout table.tk th{padding-bottom:0}#setAbout table.tk td{border-top:0;padding-top:2px}}'
        + '#setAbout pre.ofl{white-space:pre-wrap;word-break:break-word;font-size:10.5px;line-height:1.5;max-height:320px;overflow:auto;background:var(--surface-2);border:1px solid var(--line);border-radius:8px;padding:8px}'
        + '#setAbout .ablink{display:inline-block;margin-top:2px}';
      document.head.appendChild(st);
    }
    const ni = NATIVE ? (window.TengelNative.info || {}) : {};
    const ver = NATIVE ? `${esc(ni.version || '—')}${ni.build ? `（${esc(ni.build)}）` : ''}` : esc(APP_VER || '—');
    const lk = (u, t) => u ? `<p><a class="ablink" href="${esc(u)}" target="_blank" rel="noopener">${t}</a></p>` : '';
    const L = A.links || {};
    const c = document.createElement('div'); c.className = 'card setsec'; c.id = 'setAbout';
    c.innerHTML = `<h2>このアプリについて</h2>
  <dl class="kvs"><dt>アプリ</dt><dd>${esc(A.appName || 'テンゲル')} ${ver}</dd></dl>
  <div class="aboutimp"><b>ご利用にあたって</b>${A.disclaimer || ''}</div>
  <details id="abNotice"><summary>非公式のアプリです・商標について</summary><div>${A.notices || ''}</div></details>
  <details id="abPrivacy"><summary>プライバシーポリシー</summary><div>${A.privacy || ''}${lk(L.privacy, 'Webで見る')}</div></details>
  ${L.eula ? `<details id="abEula"><summary>利用規約</summary><div><p>本アプリの利用規約は、Appleの標準の利用規約（EULA）です。</p>${lk(L.eula, '利用規約（EULA）を見る')}</div></details>` : ''}
  ${A.tokushoho ? `<details id="abTokusho"><summary>特定商取引法に基づく表記</summary><div>${A.tokushoho}</div></details>` : ''}
  ${A.fonts ? `<details id="abFonts"><summary>フォントのライセンス</summary><div>${A.fonts}</div></details>` : ''}
  ${A.email ? `<p class="small" style="margin:10px 0 0">お問い合わせ：<a href="mailto:${esc(A.email)}">${esc(A.email)}</a>${L.support ? `・<a href="${esc(L.support)}" target="_blank" rel="noopener">サポートのページ</a>` : ''}</p>` : ''}`;
    const box = $('#setExtra') || $('#v-set'); if (box) box.appendChild(c);
  }

  function boot() {
    mdCss();
    build();
    manualEntry();
    cmEntry();
    aboutEntry();
    // 記録タブには、バックアップの場所だけ案内する
    const rec = $('#v-rec'), list = $('#recList');
    if (rec && list) {
      const row = document.createElement('div'); row.className = 'row'; row.style.marginTop = 'var(--gap)';
      row.innerHTML = '<button class="btn ghost" type="button" data-goset="backup">💾 記録のバックアップ（設定タブ）</button>';
      rec.insertBefore(row, list);
    }
    document.addEventListener('tengel:tab', e => { if (e.detail === 'set') { TengelLocal.ready.then(() => { paintSlots(false); paintBackup(); paintDataCard(); }).catch(() => {}); } });
    document.addEventListener('tengel:slots', () => { if ($('#slotList')) TengelLocal.ready.then(() => { paintSlots(false); paintDataCard(); mdRefresh(); }).catch(() => {}); });
    TengelLocal.ready.then(() => { paintSlots(false); paintBackup(); (TengelLocal.notices || []).forEach(n => toast(n, 4200)); }).catch(() => {});
    nativeBoot();
    setTimeout(() => checkUpdate(false), 2500);
    if (NATIVE) setTimeout(() => nativeChecks(false), 3000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { checkUpdate(false); if (NATIVE) nativeChecks(false); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
