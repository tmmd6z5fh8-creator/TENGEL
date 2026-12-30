# 第4.286版のテスト
#   python3 test_v286.py [code] [board] [app] [ultra] [win5] [fig]（なしで ぜんぶ）
#   まさちゃん 2026/12/14 11:42：①「壁紙チケットの画像はデータあるでしょ？その画像にして！」（購入画面の 購入特典）
#     ②「買い目予約の画面にも買い目追加の項目配置して！」→「編集中の行の中にも置く」
#     ③「買い目追加の項目、タップしても演出がないから買い目追加されているか分かりにくい。タップしたら買い目追加されたことが分かる演出いれて！」
#     ④「の画面の時は赤丸のあたりに◯↓矢印を置いて、タップすると1番下の買い目のところまでスクロールされるようにしてほしい！」（11:46 Claude の アプリの 白い 丸の ↓）
#     ⑤「判定へ戻るボタンが出てくるところで、矢印は消して！」
#   11:43「最大ボードや画面上に問題なく収まる件数で、何件まで買い目予約できる？」→「ボードを自動で小さくする」（⑥：結果ボードが 閉じるに かからない）
#   12:55「単勝5連勝は①〜⑤までのレースをタップしたらレースの詳細が出るようにして！」（⑦）
#   14:28「1〜5枚目のフィギュアの背面がガタガタしていて汚いから表面をフラットに綺麗に直して！ 2枚めの背面のビスが金色だから、周りに合わせてシルバーに綺麗に直して！
#     6枚目、枠の表示がガタガタしていて汚いから表面をフラットに綺麗に直して！」（⑧：思い出フィギュアの 形と 絵＝ios/fig_assets：リポジトリに 入らない → 絵が ない ときは とばす）
import os, re, sys, json, shutil, subprocess, time
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
ALLP = ('code', 'board', 'app', 'ultra', 'win5', 'fig', 'moon', 'close')
PARTS = [a for a in sys.argv[1:] if a in ALLP] or list(ALLP)
SHOT = os.environ.get('SHOT')
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
src, fx, pui, man = rd('src.html'), rd('fx.js'), rd('points_ui.js'), rd('manual/content_app.html')

if 'code' in PARTS:
    print('■ 書き方')
    check("const FIT_GAP = 8, FIT_MIN = 0.4, CLOSE_Y = 734;" in fx and 'function boardFit() {' in fx and 'function fitWatch() {' in fx
          and "hb.style.setProperty('scale', String(s));" in fx and "if (hb.classList.contains('bcpic') || cur.stage.querySelector('.mem')) return;" in fx
          and "    boardFit(); fitWatch();" in fx and "try { if (c.fitRO) c.fitRO.disconnect(); } catch (e) { /* なし */ }" in fx,
          '⑥fx.js：結果ボードを 閉じるの 上（8px）に おさまる 大きさに（scale・translate：出る 動きの transform は そのまま）・絵の ボードと 思い出のレースは しない・閉じたら 見張りを やめる')
    check("const raddBtns = (k = 'radd') => `<div class=\"toggles bettypes\" data-k=\"${k}\">" in src and '<span class="lab">券種の行を足す（🔒はPカスタムで解放）</span>${raddBtns()}' in src
          and '<div class="radd rladd"><span class="lab">続けて券種の行を足す</span>${raddBtns(\'raddl\')}</div>' in src
          and "const ab = e.target.closest('[data-k=radd] button, [data-k=raddl] button');" in src,
          '②編集中の 行の 下に「続けて券種の行を足す」（data-k="raddl"・上の 欄と 同じ ボタン・同じ 動き）')
    check('function rlAdded(at, t, inLine, lab) {' in src and "rlAdded(at, t, inLine, lineLabels(d.lines)[at]);" in src and "toast(`＋${lab || t}の行を足したよ`);" in src
          and '.rline.rlnew{animation:rlIn' in src and '.bettypes button.rpop{animation:rPop' in src and 'rlFocus(at, false);' in src,
          '③足したら：ボタンが はずむ（rpop）・行が 光って 出る（rlnew）・「＋馬単②の行を足したよ」・見えなければ その 行まで 動かす')
    check('<div class="minidn" id="minidn" hidden><button type="button" id="dnBtn" aria-label="下の買い目へ">' in src and 'function dnUpdate() {' in src
          and '.minidn button{position:relative;pointer-events:auto;display:grid;place-items:center;width:44px;height:44px;' in src and "background:#FFFFFF;" in src
          and "$('#dnBtn').addEventListener('click', () => {" in src,
          '④白い 丸の「↓」（#minidn：判定の 帯と 同じ 所・押すと 買い目の カードへ）')
    check('<span class="go">判定へ</span>' in src and "判定へ${up ? '↑' : '↓'}" not in src, '⑤判定の 帯の 字は「判定へ」（矢印なし）')
    check('<img class="ultki" src="tk_ticket.webp" alt="" decoding="async" data-alt="ultk"><span class="ultk" aria-hidden="true" hidden>🎫</span><b>壁紙チケット ×${U.wallTickets}</b>' in pui
          and "const alt = im.dataset.alt && im.parentNode && im.parentNode.querySelector('.' + im.dataset.alt); if (alt) { alt.hidden = false; im.remove(); return; }" in pui,
          '①購入特典の 壁紙チケットは 壁紙チケットの 絵（tk_ticket.webp）・読めない ときは 前の 札')
    check('function w5DetSrc(el) {' in src and 'function w5DetHTML(s) {' in src and 'function w5Detail(el) {' in src and "const dt = t.closest('[data-w5det]'); if (dt) { w5Detail(dt); return; }" in src
          and '<button type="button" class="w5nm" data-w5det="${i}"' in src and 'class="w5bln" data-w5det="${i}"' in src and 'class="w5dbtn" data-w5det="${r.i}" data-cur="1"' in src
          and 'class="rvl w5rvl" data-w5det="${i}"' in src and "const dt = e.target.closest('[data-w5det]'); if (dt) { w5Detail(dt); return; }      // 第4.286版：WIN5の" in src,
          '⑦単勝5連勝の ①〜⑤（上の カードの 見出し・WIN5の記録の 行・結果の 欄の 買い目・結果待ちの 一覧）を 押すと レースの 詳細（#w5DetOv）')
    check('<b>「続けて券種の行を足す」</b>' in man and '{{i:spark}}下の買い目へ</span>' in man and '白い丸の<span class="ui alt">↓</span>' in man and '{{i:spark}}レースの詳細</span>①〜⑤のレース' in man, '説明書：続けて足す・白い 丸の ↓・単勝5連勝の レースの 詳細')
    # 新しい 字は 本文の 字（chars_body.txt）に ある
    cb = rd('ios/fonts/ks/chars_body.txt')
    words = ['続けて券種の行を足す', '＋馬単②の行を足したよ', '下の買い目へ', '判定へ', '壁紙チケット', 'レースの詳細', '詳細›', '出走馬（単勝の人気順）', '選んだ1着ゾーン', '推奨の1着ゾーン', '○ 的中', '× 外れ', '番人気・', '単勝オッズの一覧が入っていないよ。', 'このレースの内容が見つからないよ']
    miss = sorted({c for w in words for c in w if c not in cb and not c.isascii()})
    check(not miss, f'新しい 字は 本文の 字に ある（{miss}）')

if 'fig' in PARTS:
    print('■ ⑧思い出フィギュア：うらの 板・① の ビス・① の わく（ios/fig_assets）')
    FA = os.path.join(W, 'ios', 'fig_assets')
    if not os.path.exists(os.path.join(FA, 'fg1.bin')):
        print('  （フィギュアの 絵が ない：とばす）')
    else:
        import numpy as np
        sys.path.insert(0, os.path.join(W, 'kisekae', 'fig'))
        import fig_back as FB
        fbs = rd('kisekae/fig/fig_back.py')
        check('def fix_back(D, n, info):' in fbs and 'def fix_rim1(D, info, extra):' in fbs and 'FS2.dome((0, 0), 1.0, 0.0, FS2.HR)' in fbs, '⑧fig_back.py：うらの 板・① の ビス（まるい 頭の シルバー）・① の わく')
        # 絵の 書き方（webp_yuv.py）：かえた 所 だけ 作り直し・ほかは もとの Y・U・V の まま → 書き直しで ぼやけない
        import io, tempfile
        import webp_yuv as WY
        from PIL import Image
        check('WY.patch(D[\'src\'][k], old8, new8, p, q)' in fbs and "shutil.copyfile(D['src'][k], p)" in fbs, '⑧fig_back.py：かえて いない 絵は もとの まま・かえた 絵は YUV の まま 書く（webp_yuv.py）')
        from scipy import ndimage as ndi
        rng = np.random.default_rng(286)
        nz = np.stack([ndi.gaussian_filter(rng.standard_normal((256, 256)), 0.8) for _ in range(3)], 2); base = 128 + 40 * nz / nz.std()      # こまかい 色の ゆれ（法線の 絵の かわり）
        tdir = tempfile.mkdtemp(); p0, p1 = os.path.join(tdir, 'a.webp'), os.path.join(tdir, 'b.webp')
        Image.fromarray(np.clip(base, 0, 255).astype(np.uint8)).save(p0, 'WEBP', quality=92, method=6)
        old = np.asarray(Image.open(p0).convert('RGB')); new = old.copy(); new[100:148, 60:108] = (120, 122, 128)
        cnt = WY.patch(p0, old, new, p1, 92); got = np.asarray(Image.open(p1).convert('RGB')).astype(float)
        out_ = np.ones((256, 256), bool); out_[92:156, 52:116] = False
        ps = 10 * np.log10(255 ** 2 / max(((got - old)[out_] ** 2).mean(), 1e-9))
        bio = io.BytesIO(); Image.fromarray(new).save(bio, 'WEBP', quality=92, method=6); rgbw = np.asarray(Image.open(io.BytesIO(bio.getvalue())).convert('RGB')).astype(float)
        ps2 = 10 * np.log10(255 ** 2 / max(((rgbw - old)[out_] ** 2).mean(), 1e-9))
        inn = got[108:140, 68:100].reshape(-1, 3)
        check(cnt == 48 * 48 and ps > 45 and ps > ps2 + 10 and np.abs(inn - (120, 122, 128)).max() <= 4,
              f'⑧webp_yuv.py：かえた 点 {cnt}（48×48）・かえて いない 所は もとに 近い（PSNR {ps:.1f}dB：ふつうに 書き直すと {ps2:.1f}dB）・かえた 所は 新しい 色（ずれ {np.abs(inn - (120, 122, 128)).max():.0f}）')
        for n in (1, 3, 4, 5, 8):
            D = FB.load(FA, n); P, UV, N, I = D['P'], D['UV'], D['N'], D['I']; fn, ar = FB.face_normals(P, I); C = P[I].mean(1)
            bd = D['m']['board']; cx, cy, cz = bd['c']; hw, hh = bd['w'] / 2, bd['h'] / 2
            ins = (np.abs(C[:, 0] - cx) < hw * 0.9) & (np.abs(C[:, 1] - cy) < hh * 0.9)
            back = ins & (fn[:, 2] < -0.95) & (C[:, 2] < cz - 0.02)
            zp = float(np.median(C[back, 2]))
            cm3 = np.median(FB.tex_at(D['tex']['c'], UV[I]).reshape(-1, 3, 3), 1); silver = (cm3.max(1) > 0.4) & ((cm3.max(1) - cm3.min(1)) < 0.12 * cm3.max(1))
            plate = back & (np.abs(C[:, 2] - zp) < 0.005) & ~silver      # ビスの 銀の 絵の 所は のぞく（板の 高さの 平らな 所が ある：②）
            uvc = UV[I[plate]].mean(1); col = FB.tex_at(D['tex']['c'], uvc); mr = FB.tex_at(D['tex']['m'], uvc)
            nv = N[np.unique(I[plate])]; spread = float(np.ptp(uvc, 0).max() * 2048)
            share = float(ar[plate][np.abs(col - np.median(col, 0)).max(1) < 0.03].sum() / ar[plate].sum())
            print(f'    fig{n}：板の 三角 {int(plate.sum())}・UV の ひろがり {spread:.1f}点・同じ 色の 面積 {share:.3f}・金属／あらさ の 赤 {mr[:, 0].max():.3f}・法線 z {nv[:, 2].max():+.3f}')
            check(plate.sum() > 150 and spread < 48 and share > 0.99 and mr[:, 0].max() < 0.02 and nv[:, 2].max() < -0.99,
                  f'⑧{FB.NAME[n]}：うらの 板は 色 ひとつ・頂点の 法線（まうしろ）で 光る＝ひび・しみ なし（板の 三角 {int(plate.sum())}）')
            if n == 1:
                # ① の うらの ビス：板の 4すみ の、板より うしろへ 出た 銀の まるい 頭（ビスの 四角〈fgN.json の p286〉の 絵）・そのまわり 1.3R に 金の 頭が のこって いない
                pk = D['m'].get('p286', {}); uva = UV[I].mean(1) * 2048
                inr = lambda r: (uva[:, 0] >= r[0]) & (uva[:, 0] < r[0] + r[2]) & (uva[:, 1] >= r[1]) & (uva[:, 1] < r[1] + r[2])
                beh = (C[:, 2] < zp - 0.002) & (C[:, 2] > zp - 0.06)
                cc = np.median(FB.tex_at(D['tex']['c'], UV[I]).reshape(-1, 3, 3), 1); sat = cc.max(1) - cc.min(1)
                sil = []
                if 'screw' in pk:
                    sq = beh & inr(pk['screw'])
                    for sx in (-1, 1):
                        for sy in (-1, 1):
                            q = sq & (np.sign(C[:, 0] - cx) == sx) & (np.sign(C[:, 1] - cy) == sy)
                            if not q.any(): sil.append((0, 0, 1.0, 0.0)); continue
                            vv = np.unique(I[q]); c0 = P[vv, :2].mean(0); R = float(np.hypot(P[vv, 0] - c0[0], P[vv, 1] - c0[1]).max())
                            nearg = beh & ~sq & (np.hypot(C[:, 0] - c0[0], C[:, 1] - c0[1]) < R * 1.3) & (sat > 0.2)
                            sil.append((int(q.sum()), int(nearg.sum()), round(float(np.median(sat[q])), 3), round(float(zp - P[vv, 2].min()), 4)))
                print('    ① の ビス（三角・まわりの 金の 三角・あざやかさ・高さ）:', sil)
                check(len(sil) == 4 and all(t[0] >= 500 and t[1] == 0 and t[2] < 0.06 and 0.008 < t[3] < 0.03 for t in sil), f'⑧① の うらの ビスは まるい 頭の シルバー 4こ・もとの 金の 頭は ない（{sil}）')
                # ① の 前の わく：わくの 四角（p286 の rim）の 絵を 読む 三角＝金 ひとつ・赤 0・頂点の 法線は 長さ 1
                rq = inr(pk['rim']) if 'rim' in pk else np.zeros(len(I), bool)
                cr = FB.tex_at(D['tex']['c'], UV[I[rq]].mean(1)); mrr = FB.tex_at(D['tex']['m'], UV[I[rq]].mean(1)); front = rq & (C[:, 2] > cz - 0.11)
                nl = np.linalg.norm(N[np.unique(I[rq])], axis=1) if rq.any() else np.array([0.0])
                print(f'    ① の わく：三角 {int(rq.sum())}（前 {int(front.sum())}）・色の ちらばり {np.ptp(cr, 0).max() if rq.any() else 9:.3f}・赤 {mrr[:, 0].max() if rq.any() else 9:.3f}・法線の 長さ {nl.min():.3f}〜{nl.max():.3f}')
                check(front.sum() > 1500 and rq.any() and np.ptp(cr, 0).max() < 0.03 and mrr[:, 0].max() < 0.02 and nl.min() > 0.97, f'⑧① の 前の わくは 金 ひとつ・頂点の 法線（断面で そろえた）で 光る（{int(front.sum())} 三角）')
FAKE_N = re.search(r'\nFAKE = """(.*?)"""', rd('test_native.py'), re.S).group(1)
V233 = rd('test_v233.py')
FORM = eval(re.search(r'\nFORM = (\{.*?\})\n', V233, re.S).group(1))
DATE_AT = re.search(r'\nDATE_AT = """(.*?)"""', V233, re.S).group(1)


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
        except Exception: pass
        pg.wait_for_timeout(150)


if [x for x in PARTS if x in ('board', 'app', 'ultra', 'win5', 'moon', 'close')]:
    from playwright.sync_api import sync_playwright
    srvd = os.path.join(W, 'srv_v286t'); shutil.rmtree(srvd, ignore_errors=True); os.makedirs(srvd)
    subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
    env = dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, TARGET='app', HIST='hist_280.json', DROP='', TENGEL_TEST='1')
    APPD = os.path.join(srvd, 'APP')
    subprocess.run(['python3', 'build_pwa.py', APPD], check=True, stdout=subprocess.DEVNULL, env=env)
    pth = os.path.join(APPD, 'index.html'); h = rd(pth)      # 先に 読む（open(…, 'w') が 先に 空に する）
    open(pth, 'w', encoding='utf8').write(h.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
    TK = os.path.join(W, 'ios', 'tc_assets', 'tk_ticket.webp'); art = os.path.exists(TK)
    if art: shutil.copy(TK, APPD)
    PORT = 8986
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', srvd], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
            if 'board' in PARTS:
                print('■ ⑥結果ボード：どの 壁紙・どの 的中でも 券種 9つ（9行）まで 閉じるに かからない')
                ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo')
                ctx.add_init_script(FAKE_N); ctx.expose_binding('__saveBackup', lambda s_, t: None); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False})
                pg = ctx.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)))
                pg.goto(f'http://localhost:{PORT}/APP/'); pg.wait_for_timeout(1600); gate(pg); pg.wait_for_timeout(1200)
                T9 = ['単勝', '複勝', '枠複', '枠単', '馬連', '馬単', 'ワイド', '3連複', '3連単']
                HT = {'単勝': [[6]], '複勝': [[6], [2], [10], [1]], '枠複': [[1, 5]], '枠単': [[5, 1]], '馬連': [[2, 6]], '馬単': [[6, 2]], 'ワイド': [[2, 6], [6, 10], [2, 10], [1, 2]], '3連複': [[2, 6, 10]], '3連単': [[6, 10, 2]]}
                def spec(n, miss=False):
                    return {'id': 'x', 'r': 9, 'n': 12, 'rows': [{'t': t, 'state': '不的中' if miss else '的中', 'hits': [] if miss else HT[t], 'n': 4} for t in T9[9 - n:]], 'ranks': {'6': 1, '2': 2, '10': 11, '1': 4, '5': 5}}
                M = """() => { const st = document.querySelector('.fxs'); const ov = st && st.querySelector('.ov'); if (!ov) return null; const hb = ov.querySelector('.hb'), rb = ov.querySelector('.rb'), cl = ov.querySelector('[data-fx=close]');
                  const offY = (e, root) => { let y = 0; while (e && e !== root) { y += e.offsetTop; e = e.offsetParent; } return y; };
                  const s = hb.dataset.fit ? +hb.dataset.fit : 1, top = offY(hb, st), bot = offY(rb, hb) + rb.offsetHeight + (parseFloat(getComputedStyle(rb).getPropertyValue('--ovb')) || 0), cs = getComputedStyle(hb);      // 第4.325版：下に 出る 飾り（--ovb：牧場の 草・暁の 雲）も 入れて 見る
                  return { top, h: rb.offsetHeight, s, scale: cs.scale, cl: cl ? offY(cl, st) : null, bottom: top + s * bot, ubot: top + bot, rows: ov.querySelectorAll('.brows li').length }; }"""
                ids = [t['id'] for t in pg.evaluate('TengelKisekae.list()')]
                bad, scaled, mins, n_ok = [], 0, 1, 0
                for tid in ids:
                    pg.evaluate(f"() => TengelKisekae.apply('{tid}')"); pg.wait_for_timeout(500)
                    for kind in ('hit', 'big', 'gk', 'miss'):
                        for n in (1, 9):
                            pg.evaluate("() => { try { TengelFx.close(); } catch (e) {} }"); pg.wait_for_timeout(40)
                            pg.evaluate("([s, k]) => TengelFx.preview(s, k, { quiet: true })", [spec(n, kind == 'miss'), kind])
                            try: pg.wait_for_function("(n) => { const o = document.querySelector('.fxs .ov'); return o && o.querySelectorAll('.brows li').length === n; }", arg=n, timeout=2500)
                            except Exception: pass
                            pg.wait_for_timeout(120)
                            m = pg.evaluate(M)
                            if not m or m['rows'] != n: bad.append((tid, kind, n, 'rows', m and m['rows'])); continue
                            lim = (m['cl'] or 734) - 8
                            if m['bottom'] > lim + 0.5: bad.append((tid, kind, n, 'over', round(m['bottom'], 1)))
                            elif m['s'] < 1 and m['ubot'] <= lim: bad.append((tid, kind, n, 'shrunk', m['s']))
                            else: n_ok += 1
                            if m['s'] < 1: scaled += 1; mins = min(mins, m['s'])
                pg.evaluate("() => { try { TengelFx.close(); } catch (e) {} }")
                print(f'    壁紙 {len(ids)}・ためし {len(ids) * 8}・ちぢめた {scaled}・いちばん 小さい {mins}')
                check(len(ids) >= 36 and not bad and n_ok == len(ids) * 8, f'⑥どの 壁紙（{len(ids)}）× 的中・デカ的中・神様極的中・ハズレ：1行も 9行も ボードの 下は 閉じるの 8px 上より 上・はみ出さない ときは ちぢめない（{bad[:4]}）')
                check(scaled > 0 and mins >= 0.6, f'⑥9行で はみ出す 壁紙は ちぢめる（{scaled}こ・いちばん 小さくて {mins}：字が 読める 大きさ）')
                # 上の はしは 動かない・あとから 高さが かわっても 見直す・絵の ボードは ちぢめない・閉じたら 見張りを やめる
                pg.evaluate("() => TengelKisekae.apply('moon')"); pg.wait_for_timeout(500)
                pg.evaluate("([s, k]) => TengelFx.preview(s, k, {})", [spec(9), 'hit']); pg.wait_for_timeout(2600)
                v = pg.evaluate("""() => { const st = document.querySelector('.fxs'), hb = st.querySelector('.hb'), rb = hb.querySelector('.rb'), k = st.getBoundingClientRect().height / 844, s0 = st.getBoundingClientRect().top;
                  const r = hb.getBoundingClientRect(); return { fit: +hb.dataset.fit, top: (r.top - s0) / k, bot: (rb.getBoundingClientRect().bottom - s0) / k, w: r.width / k }; }""")
                check(v['fit'] < 0.8 and abs(v['top'] - 196) < 1.5 and v['bot'] <= 726.5 and abs(v['w'] - 350 * v['fit']) < 2,
                      f'⑥ちぢめても ボードの 上の はしは そのまま（{round(v["top"], 1)}）・出おわった あとの 下の はし {round(v["bot"], 1)} ≦ 726（月影の星海・的中・9行：{v["fit"]}倍）')
                v2 = pg.evaluate("""async () => { const hb = document.querySelector('.fxs .hb'), ul = hb.querySelector('.brows'), f0 = +hb.dataset.fit;
                  for (let i = 0; i < 2; i++) ul.appendChild(ul.lastElementChild.cloneNode(true));
                  await new Promise(r => setTimeout(r, 300)); const f1 = +hb.dataset.fit;
                  hb.classList.add('bcpic'); ul.appendChild(ul.lastElementChild.cloneNode(true)); await new Promise(r => setTimeout(r, 300));
                  return { f0, f1, pic: hb.dataset.fit || '', sc: hb.style.scale || '' }; }""")
                check(v2['f1'] < v2['f0'] and v2['pic'] == '' and v2['sc'] == '', f'⑥あとから 行が ふえたら もう一度 ちぢめる（{v2["f0"]} → {v2["f1"]}）・絵の ボード（bcpic）は ちぢめない')
                pg.evaluate("() => TengelFx.close()"); pg.wait_for_timeout(200)
                check(not er and pg.evaluate("() => !document.querySelector('#fxOv')"), f'⑥閉じても エラーなし（{er[:2]}）')
                ctx.close()
            if 'app' in PARTS:
                print('■ ②〜⑤判定の 画面・買い目の カード')
                ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True, is_mobile=True)
                ctx.add_init_script(DATE_AT); ctx.add_init_script(FAKE_N)
                ctx.add_init_script("if (!sessionStorage.getItem('seeded')) { localStorage.setItem('tengel.form', %s); sessionStorage.setItem('seeded', '1'); }" % json.dumps(json.dumps(FORM, ensure_ascii=False)))
                ctx.expose_binding('__saveBackup', lambda s_, t: None); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False})
                pg = ctx.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:300]))
                pg.goto(f'http://localhost:{PORT}/APP/'); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(1200)
                try: pg.evaluate("() => { const o = document.querySelector('#lgOv [data-lg=ok]'); if (o) o.click(); }")
                except Exception: pass
                pg.wait_for_timeout(500)
                S = """() => { const bar = document.getElementById('minibar'), dn = document.getElementById('minidn'), btn = dn.querySelector('button'), hd = document.querySelector('header.top').getBoundingClientRect();
                  const rc = document.getElementById('recCard').getBoundingClientRect(), rs = document.getElementById('result').getBoundingClientRect(), col = document.getElementById('fabCol'), cr = col ? col.getBoundingClientRect() : null;
                  const b = dn.hidden ? null : btn.getBoundingClientRect(), cs = getComputedStyle(btn);
                  return { bar: !bar.hidden, go: (bar.querySelector('.go') || {}).textContent || '', dn: !dn.hidden, b: b && [b.left, b.top, b.right, b.bottom], bg: cs.backgroundColor, br: cs.borderTopLeftRadius, w: b && b.width,
                    hd: hd.bottom, rc: rc.top, rsT: rs.top, rsB: rs.bottom, ih: innerHeight, col: cr && [cr.left, cr.top, cr.right, cr.bottom], y: scrollY }; }"""
                def to(sel, off=8):
                    pg.evaluate("([q, off]) => { const e = document.querySelector(q), h = document.querySelector('header.top').getBoundingClientRect().bottom; window.scrollTo(0, scrollY + e.getBoundingClientRect().top - h - off); }", [sel, off])
                    pg.wait_for_timeout(700)
                pg.evaluate('() => window.scrollTo(0, 0)'); pg.wait_for_timeout(700)
                s0 = pg.evaluate(S)
                check(s0['bar'] and s0['go'] == '判定へ' and not s0['dn'], f'⑤ページの 上（入力）：判定の 帯の 字は「判定へ」（矢印なし）・白い 丸の ↓ は 出ない（{s0["go"]}）')
                to('#result')
                s1 = pg.evaluate(S)
                print('    判定が 見える:', {k: s1[k] for k in ('bar', 'dn', 'b', 'rc', 'ih', 'col')})
                cx = (s1['b'][0] + s1['b'][2]) / 2 if s1['b'] else 0
                check(not s1['bar'] and s1['dn'] and s1['rc'] > s1['ih'] - 60 and abs(cx - 195) < 2 and s1['w'] == 44 and s1['bg'] == 'rgb(255, 255, 255)' and s1['br'] == '50%'
                      and (s1['col'][1] - 14 <= s1['b'][3] <= s1['col'][1] - 2 if s1['col'] else s1['b'][3] > s1['ih'] - 140),
                      f'④判定が 見えて 買い目の カードが 下に ある：判定の 帯の 所（下の まん中・丸い ボタンの 列の すぐ 上）に 白い 丸の ↓（中心 x {round(cx)}・{s1["w"]}px）')
                if SHOT: os.makedirs(SHOT, exist_ok=True); pg.screenshot(path=os.path.join(SHOT, 'v286_down.png'))
                pg.locator('#dnBtn').click(); pg.wait_for_timeout(1200)
                s2 = pg.evaluate(S)
                check(4 <= s2['rc'] - s2['hd'] <= 12 and not s2['dn'],
                      f'④↓を 押す → 買い目の カードの 上の はしが 上の 帯の すぐ 下（{round(s2["rc"] - s2["hd"], 1)}px）・↓は 消える')
                to('#result')
                s3 = pg.evaluate(S)
                check(s3['dn'] and not s3['bar'], '④判定へ もどると また ↓')
                pg.evaluate('() => window.scrollTo(0, 0)'); pg.wait_for_timeout(700)
                pg.locator('#miniBtn').click(); pg.wait_for_timeout(1200)
                s4 = pg.evaluate(S)
                check(not s4['bar'] and s4['dn'] and 4 <= s4['rsT'] - s4['hd'] <= 12, f'⑤「判定へ」を 押すと 判定へ（上の はし {round(s4["rsT"] - s4["hd"], 1)}px）→ 帯は 消えて ↓ が 出る')
                pg.evaluate("() => document.querySelector('.tabbar button[data-tab=rec]').click()"); pg.wait_for_timeout(600)
                check(not pg.evaluate(S)['dn'], '④ほかの タブ（記録）では ↓ は 出ない')
                pg.evaluate("() => document.querySelector('.tabbar button[data-tab=judge]').click()"); pg.wait_for_timeout(700)
                # ②③ 券種の 行を 足す
                to('#recCard')
                C = """() => { const c = document.querySelector('#recCard'), ls = [...c.querySelectorAll('.rline')];
                  return { lines: ls.map(l => ({ t: l.querySelector('.rlt').textContent, open: l.classList.contains('open'), nw: l.classList.contains('rlnew'), inl: l.querySelectorAll('[data-k=raddl] button').length, top: l.getBoundingClientRect().top })),
                    top: c.querySelectorAll('[data-k=radd] button').length, raddl: c.querySelectorAll('[data-k=raddl]').length, lock: c.querySelectorAll('[data-k=raddl] button.lock').length,
                    lab: (c.querySelector('.rladd .lab') || {}).textContent || '', pop: [...c.querySelectorAll('[data-k=radd] button.rpop')].map(b => b.dataset.v), toast: document.getElementById('toast').hidden ? '' : document.getElementById('toast').textContent,
                    ih: innerHeight, hd: document.querySelector('header.top').getBoundingClientRect().bottom }; }"""
                pg.locator('#recCard [data-k=radd] button[data-v=馬単]').click(); pg.wait_for_timeout(120)
                c1 = pg.evaluate(C)
                print('    ＋馬単:', c1['lines'], c1['pop'], c1['toast'])
                check(len(c1['lines']) == 1 and c1['lines'][0]['t'] == '馬単①' and c1['lines'][0]['open'] and c1['lines'][0]['nw'] and c1['pop'] == ['馬単'] and c1['toast'] == '＋馬単①の行を足したよ',
                      f'③上の「＋馬単」：馬単①の 行が 開いて 光る・押した ボタンが はずむ・「＋馬単①の行を足したよ」（{c1["toast"]}）')
                check(c1['top'] == 9 and c1['raddl'] == 1 and c1['lines'][0]['inl'] == 9 and c1['lock'] == 6 and c1['lab'] == '続けて券種の行を足す',
                      f'②編集中の 行の 下に「続けて券種の行を足す」（9つ・🔒6つは 上と 同じ・上の 欄は 9つの まま）（{c1["lab"]}）')
                if SHOT: pg.locator('#recCard .rline.open').screenshot(path=os.path.join(SHOT, 'v286_line.png'))
                pg.wait_for_timeout(1800)
                check(not pg.evaluate(C)['lines'][0]['nw'], '③光るのは 少しの 間だけ（1.7秒で もとに もどる）')
                pg.locator('#recCard .rline.open [data-k=raddl] button[data-v="3連単"]').click(); pg.wait_for_timeout(700)
                c2 = pg.evaluate(C)
                print('    行の 中の ＋3連単:', c2['lines'], c2['toast'])
                ok2 = len(c2['lines']) == 2 and [l['t'] for l in c2['lines']] == ['馬単①', '3連単①'] and not c2['lines'][0]['open'] and c2['lines'][1]['open'] and c2['lines'][1]['nw']
                check(ok2 and c2['lines'][0]['inl'] == 0 and c2['lines'][1]['inl'] == 9 and c2['toast'] == '＋3連単①の行を足したよ' and c2['hd'] - 2 <= c2['lines'][1]['top'] < c2['ih'] - 60,
                      f'②③行の 中の「＋3連単」：3連単①が 開いて 光る（馬単①は 閉じる）・ボタンは 新しい 行の 下へ・「＋3連単①の行を足したよ」・足した 行が 画面に 見える（{round(c2["lines"][1]["top"]) if len(c2["lines"]) > 1 else None}）')
                pg.locator('#recCard .rline.open [data-k=raddl] button[data-v=馬単]').click(); pg.wait_for_timeout(700)
                c3 = pg.evaluate(C)
                check([l['t'] for l in c3['lines']] == ['馬単①', '馬単②', '3連単①'] and c3['lines'][1]['open'] and c3['toast'] == '＋馬単②の行を足したよ',
                      f'③行の 中の「＋馬単」：馬単②（券種の 順に 入る）・「＋馬単②の行を足したよ」（{c3["toast"]}）')
                pg.locator('#recCard .rline.open [data-k=raddl] button[data-v=複勝]').click(); pg.wait_for_timeout(200)
                c4 = pg.evaluate(C)
                check(len(c4['lines']) == 3 and 'Pカスタム' in c4['toast'], f'②🔒の 券種（行の 中の 複勝）は 足せない（Pカスタムの 案内）')
                check(not er, f'エラーなし（{er[:2]}）')
                ctx.close()
            if 'ultra' in PARTS:
                print('■ ①購入画面の 購入特典：壁紙チケットの 絵')
                for abort in ((False, True) if art else (True,)):
                    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo')
                    ctx.add_init_script(FAKE_N); ctx.expose_binding('__saveBackup', lambda s_, t: None); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False})
                    if abort: ctx.route(re.compile(r'.*/tk_ticket\.webp$'), lambda r: r.abort())
                    pg = ctx.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:300]))
                    pg.goto(f'http://localhost:{PORT}/APP/'); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(800)
                    pg.evaluate("() => { TengelWallet.ultra.guide({ from: 'custom' }); }"); pg.wait_for_timeout(1200)
                    g = pg.evaluate("""() => { const o = document.querySelector('#ulOv'); if (!o) return null; const t = [...o.querySelectorAll('.ulgi')].find(e => e.textContent.includes('壁紙チケット'));
                      const im = t && t.querySelector('img'), sp = t && t.querySelector('.ultk'), r = im && im.getBoundingClientRect();
                      return { img: im ? im.getAttribute('src') + ':' + (im.complete && im.naturalWidth) : '', w: r ? Math.round(r.width) : 0, h: r ? Math.round(r.height) : 0, css: !!sp && !sp.hidden && getComputedStyle(sp).display !== 'none', txt: t ? t.textContent : '' }; }""")
                    if not abort:
                        check(g and g['img'] == 'tk_ticket.webp:1325' and 100 <= g['w'] <= 118 and 50 <= g['h'] <= 59 and not g['css'] and '壁紙チケット ×1' in g['txt'],
                              f'①壁紙チケットは 壁紙チケットの 絵（tk_ticket.webp・{g and g["w"]}×{g and g["h"]}）・前の 札は 出さない')
                        if SHOT: pg.locator('#ulOv .ulg').screenshot(path=os.path.join(SHOT, 'v286_gift.png'))
                    else:
                        check(g and g['img'] == '' and g['css'] and '壁紙チケット ×1' in g['txt'], f'①絵が 読めない ときは 前の 札（CSS の チケット）に もどる（{g}）')
                    check(not er, f'エラーなし（{er[:2]}）')
                    ctx.close()
            if 'win5' in PARTS:
                print('■ ⑦単勝5連勝：①〜⑤の レースを 押すと レースの 詳細')
                D1 = '2026-12-20'
                def w5odds(n, tan1):
                    xs = [tan1] + [round(tan1 + 1.9 * i + 0.35 * i * i, 1) for i in range(1, n)]
                    return [{"no": (i * 5) % n + 1, "tan": str(x), "fuku": ""} for i, x in enumerate(xs)]
                RACES = [('ひがし', 9, 1600, 12, '良', 1.8, 12.0, '14:25'), ('にし', 10, 1800, 14, '良', 2.0, 30.0, '14:50'), ('ひがし', 10, 1400, 12, '稍重', 3.0, 70.0, '15:05'),
                         ('にし', 11, 2000, 16, '良', 3.2, 80.0, '15:25'), ('ひがし', 11, 1600, 12, '良', 1.5, 9.0, '15:40')]
                FORMS = [{"venue": v, "date": D1, "r": str(r), "dist": str(d), "surface": "芝", "baba": bb, "n": str(n), "rows": w5odds(n, t1), "tan1": "", "s1": str(s1), "s1combo": "", "s5": "", "s5combo": "",
                          "s10": "", "s10combo": "", "start": stt, "rname": f"テスト{r}R特別"} for v, r, d, n, bb, t1, s1, stt in RACES]
                PICKS = [[1, 6], [1], [1, 6, 11], [1], [1]]
                WINS = ['', '', '6', '7', '']
                now = '2026-12-19T10:00:00.000Z'; RID = '20261220-win5-d1'
                DOC = {'id': RID, 'kind': 'win5', 'date': D1, 'budget': 3000, 'mode': 'pick', 'points': 6, 'stake': 600, 'payout': None, 'other': '', 'note': '',
                       'races': [{'form': FORMS[k], 'sel': ['人気'], 'picks': PICKS[k], 'win': WINS[k], 'label': f"{FORMS[k]['venue']}{FORMS[k]['r']}R", 'L': 'A', 'kubun': 'A'} for k in range(5)],
                       'rsv': {'state': 'reserved', 'at': now, 'start': '15:40'}, 'createdAt': now, 'updatedAt': now}
                ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True, is_mobile=True)
                ctx.add_init_script(DATE_AT); ctx.add_init_script(FAKE_N)
                W5 = {"id": None, "fixed": False, "date": D1, "budget": "3000", "mode": "pick", "randAll": False, "stake": "", "payout": "", "other": "", "note": "",
                      "races": [{"form": FORMS[0] if k == 0 else None, "sel": None, "win": "", "picks": None, "man": None} for k in range(5)]}
                ctx.add_init_script("if (!sessionStorage.getItem('w5s')) { sessionStorage.setItem('w5s', '1'); localStorage.setItem('tengel.win5', %s); }" % json.dumps(json.dumps(W5, ensure_ascii=False)))
                ctx.expose_binding('__saveBackup', lambda s_, t: None); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False})
                pg = ctx.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:300]))
                pg.goto(f'http://localhost:{PORT}/APP/'); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_timeout(1000)
                try: pg.evaluate("() => { const o = document.querySelector('#lgOv [data-lg=ok]'); if (o) o.click(); }")
                except Exception: pass
                pg.evaluate("(L) => TengelLocal.putBets(L)", [DOC]); pg.wait_for_timeout(900)
                pg.evaluate("() => document.querySelector('.tabbar button[data-tab=win5]').click()"); pg.wait_for_timeout(800)
                rec = f'#w5ListCard .w5rec[data-id="{RID}"]'
                nm = pg.evaluate(f"() => [...document.querySelectorAll('{rec} .w5nm')].map(b => b.tagName + ':' + b.dataset.w5det + ':' + b.textContent)")
                print('    記録の ①〜⑤:', nm)
                check(len(nm) == 5 and all(x.startswith('BUTTON:') for x in nm) and nm[2] == 'BUTTON:2:③ひがし10R ○' and nm[3] == 'BUTTON:3:④にし11R ×', f'⑦WIN5の記録の ①〜⑤は 押せる ボタン（○・× も そのまま）')
                DET = """() => { const o = document.getElementById('w5DetOv'); if (!o) return null; const q = s => [...o.querySelectorAll(s)];
                  return { h2: o.querySelector('.msh h2').textContent, msn: o.querySelector('.msn').textContent, t: o.querySelector('.msb').innerText.replace(/\\s+/g, ' '), rows: q('.w5dt tbody tr').length,
                    buy: q('.w5dt tr.buy').map(r => +r.children[1].textContent), win: q('.w5dt tr.win').map(r => +r.children[1].textContent), res: (o.querySelector('.w5dres') || {}).innerText || '',
                    lb: (o.querySelector('.w5dj .lb') || {}).textContent || '', top: document.body.lastElementChild.id, mson: document.documentElement.classList.contains('mson'),
                    full: (() => { const r = o.getBoundingClientRect(); return r.left === 0 && r.top === 0 && r.width === innerWidth && r.height === innerHeight; })(), z: getComputedStyle(o).zIndex }; }"""
                pg.locator(f'{rec} .w5nm[data-w5det="2"]').click(); pg.wait_for_timeout(400)
                d = pg.evaluate(DET)
                print('    ③の 詳細:', d and {k: d[k] for k in ('h2', 'msn', 'rows', 'buy', 'win', 'res', 'lb', 'full', 'z')}); print('     ', d and d['t'][:200])
                check(d and d['h2'] == '③ レースの詳細' and d['msn'] == 'ひがし10R' and d['full'] and d['mson'] and 'テスト10R特別' in d['t'] and '12/20（日）' in d['t'] and '発走 15:05' in d['t'] and '1400m 芝・稍重・12頭' in d['t'],
                      f'⑦③を 押す → 全面の「③ レースの詳細」（ひがし10R・レース名・日付・発走・距離・馬場・頭数）')
                check(d and d['lb'] == 'C' and 'C層' in d['t'] and '推奨ゾーン 第1 人気→大穴' in d['t'] and '推奨の1着ゾーン' in d['t'] and '参考判定' in d['t'] and '予約したときはA層（固定）' in d['t']
                      and '選んだ1着ゾーン 人気' in d['t'] and '買う馬（3頭）' in d['t'],
                      '⑦判定（いまの 判定の 層・推奨ゾーン・推奨の 1着ゾーン・参考判定。予約した ときと 区分が ちがえば「予約したときは…」）・選んだ 1着ゾーンと 買う 馬（3頭）')
                check(d and d['rows'] == 12 and sorted(d['buy']) == [1, 6, 11] and d['win'] == [6] and '1着' in d['res'] and '2番人気・人気' in d['res'] and '○ 的中' in d['res'],
                      f'⑦出走馬 12頭（単勝の 人気順・買う 馬 3頭に 印）・結果：1着 6番（2番人気・人気）○ 的中（{d and d["res"]}）')
                if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v286_w5det.png'), full_page=False)
                pg.locator('#w5DetOv [data-w5d=close]').click(); pg.wait_for_timeout(300)
                check(pg.evaluate("() => !document.getElementById('w5DetOv') && !document.documentElement.classList.contains('mson')"), '⑦とじる で もどる')
                pg.locator(f'{rec} .w5nm[data-w5det="3"]').click(); pg.wait_for_timeout(400)
                d = pg.evaluate(DET)
                check(d and d['h2'] == '④ レースの詳細' and d['rows'] == 16 and d['buy'] == [1] and d['win'] == [7] and '× 外れ' in d['res'], f'⑦④：外れの 結果（1着 7番・× 外れ）（{d and d["res"]}）')
                pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
                check(pg.evaluate("() => !document.getElementById('w5DetOv')"), '⑦Esc でも とじる')
                pg.locator(f'{rec} .w5nm[data-w5det="0"]').click(); pg.wait_for_timeout(400)
                d = pg.evaluate(DET)
                check(d and d['h2'] == '① レースの詳細' and not d['res'] and '結果' not in d['t'].replace('結果待ち', '') and sorted(d['buy']) == [1, 6], '⑦①：結果が まだ ない ときは 結果の 欄なし')
                pg.locator('#w5DetOv [data-w5d=close]').click(); pg.wait_for_timeout(300)
                # 結果の 欄の 買い目の ①〜⑤
                pg.locator(f'{rec} [data-w5act=res]').click(); pg.wait_for_timeout(500)
                fb = f'#w5ListCard .w5f[data-id="{RID}"]'
                try: pg.locator(f'{fb} [data-k=w5show] button[data-v="1"]').click(); pg.wait_for_timeout(300)
                except Exception: pass
                bl = pg.locator(f'{fb} .w5bln[data-w5det="4"]')
                ok5 = bl.count() == 1
                if ok5: bl.click(); pg.wait_for_timeout(400)
                d = pg.evaluate(DET)
                check(ok5 and d and d['h2'] == '⑤ レースの詳細' and d['msn'] == 'ひがし11R', '⑦結果の 欄の 買い目の ⑤ を 押しても 詳細')
                if d: pg.locator('#w5DetOv [data-w5d=close]').click(); pg.wait_for_timeout(300)
                # 結果待ちの 一覧（上の 帯）
                pg.locator('#rsvBtn').click(); pg.wait_for_timeout(500)
                rv = pg.locator('#rsvOv .w5rvl[data-w5det="1"]')
                okr = rv.count() == 1
                if okr: rv.click(); pg.wait_for_timeout(400)
                d = pg.evaluate(DET)
                check(okr and d and d['h2'] == '② レースの詳細' and d['top'] == 'w5DetOv', '⑦結果待ちの 一覧の WIN5 の ② を 押すと 一覧の 上に 詳細')
                if d: pg.locator('#w5DetOv [data-w5d=close]').click(); pg.wait_for_timeout(300)
                check(pg.evaluate("() => !!document.getElementById('rsvOv') && document.documentElement.classList.contains('mson')"), '⑦詳細を とじると 結果待ちの 一覧に もどる')
                pg.locator('#rsvOv [data-rv=close]').click(); pg.wait_for_timeout(300)
                # 上の レースの カード（いま 入れて いる WIN5：①だけ 入って いる）
                check(pg.evaluate("() => !document.getElementById('rsvOv')"), '結果待ちの 一覧を とじる')
                pg.evaluate("() => document.querySelector('.tabbar button[data-tab=win5]').click()"); pg.wait_for_timeout(500)
                cb = pg.locator('#w5Races .w5race[data-i="0"] .w5dbtn[data-cur="1"]')
                n_pk = pg.locator('#w5Races .w5race[data-i="0"] .w5picks .num:not(.off)').count()
                okc = cb.count() == 1 and '詳細' in cb.inner_text()
                if okc: cb.click(); pg.wait_for_timeout(400)
                d = pg.evaluate(DET)
                check(okc and d and d['h2'] == '① レースの詳細' and d['rows'] == 12 and len(d['buy']) == n_pk and f'買う馬（{n_pk}頭）' in d['t'] and '発走 14:25' in d['t'],
                      f'⑦上の レースの カードの 見出し（①・詳細）を 押しても 詳細（買う 馬 {n_pk}頭は カードと 同じ）')
                if d: pg.locator('#w5DetOv [data-w5d=close]').click(); pg.wait_for_timeout(300)
                check(not er, f'エラーなし（{er[:2]}）')
                ctx.close()
            if 'moon' in PARTS:
                print('■ ⑨月影の星海：幻の馬の カードが 神様馬の 国に 行ったら 3秒は 帰って こない（kisekae/ultra/gl/moon.js）')
                js = rd('kisekae/ultra/gl/moon.js')
                check('tRet = tGone + lerp(3.0, 3.2, r())' in js and js.count('lerp(9.6, 16.6, trR())') == 2 and 'lerp(0.45, 0.65' not in js and 'lerp(7, 14, trR())' not in js,
                      '⑨moon.js：神様馬の 国に いる 間 3.0〜3.2秒（前 0.45〜0.65）・出発から 次の 出発まで 9.6〜16.6秒（前 7〜14：のびた ぶん）')
                UA = os.path.join(W, 'ios', 'ultra_assets')
                if not os.path.exists(os.path.join(UA, 'kg_moon_bg2.webp')):
                    print('  （ウルトラパックの 絵が ない：動きの ためしは とばす）')
                else:
                    gd = os.path.join(srvd, 'GL'); os.makedirs(gd, exist_ok=True)
                    for f in os.listdir(UA):
                        if f.startswith('kg_moon_'): shutil.copy(os.path.join(UA, f), gd)
                    shutil.copy(os.path.join(W, 'kisekae', 'ultra', 'gl', 'moon.js'), os.path.join(gd, 'mod.js'))
                    open(os.path.join(gd, 'index.html'), 'w', encoding='utf8').write(
                        '<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0}#box{position:relative;width:390px;height:160px;overflow:hidden}#box canvas{position:absolute;inset:0;width:100%;height:100%}</style></head>'
                        '<body><div id="box"></div><script src="mod.js"></script><script>window.T = { ready: 0, fail: "" };'
                        'const ctl = { hold: true, reduce: false, onReady: () => { T.ready++; }, fail: t => { T.fail = t; } };'
                        'window.I = KSGL.moon(document.getElementById("box"), "kg_moon_", ctl);</script></body></html>')
                    ctx = b.new_context(viewport={'width': 390, 'height': 300}); pg = ctx.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)))
                    pg.goto(f'http://localhost:{PORT}/GL/')
                    try: pg.wait_for_function('() => T.ready > 0 || T.fail', timeout=60000)
                    except Exception: pass
                    st = pg.evaluate("() => ({ ready: T.ready, fail: T.fail, api: !!(window.I && I.api && I.api.trips) })")
                    check(st['ready'] == 1 and not st['fail'] and st['api'], f'⑨月影の星海の 動く 壁紙が 読めた（{st}）')
                    if st['api']:
                        tr = pg.evaluate('() => I.api.trips(600)')
                        stay = [round(x['tRet'] - x['tGone'], 3) for x in tr]
                        legs = all(abs(x['tL'] - x['t0'] - 0.4) < 1e-6 and abs(x['tGone'] - x['tL'] - 2.45) < 1e-6 and abs(x['tLand'] - x['tRet'] - 2.45) < 1e-6 and abs(x['tE'] - x['tLand'] - 0.45) < 1e-6 for x in tr)
                        gaps = [round(tr[i + 1]['t0'] - tr[i]['t0'], 2) for i in range(len(tr) - 1)]
                        idle = [round(tr[i + 1]['t0'] - tr[i]['tE'], 2) for i in range(len(tr) - 1)]
                        print(f'    旅 {len(tr)}回（600秒）・神様馬の 国に いる 間 {min(stay)}〜{max(stay)}秒・出発の 間 {min(gaps)}〜{max(gaps)}秒・手もとに ある 間 {min(idle)}〜{max(idle)}秒')
                        check(len(tr) >= 30 and all(3.0 <= x <= 3.2 for x in stay) and legs and all(9.6 <= g <= 16.6 for g in gaps) and min(idle) >= 0.7,
                              f'⑨カードの 旅：神様馬の 国に いる 間は いつも 3.0〜3.2秒（{min(stay)}〜{max(stay)}）・行き 2.45秒・帰り 2.45秒は 前の まま・旅が 重ならない（手もとに ある 間 {min(idle)}秒〜）')
                        T0 = tr[2]
                        ph = pg.evaluate('''(T) => { const out = []; for (const dt of [0.2, 1.0, 2.0, 2.9]) { const t = T.tGone + dt; const c = I.api.card(t); out.push([dt, c.on, c.phase, I.api.held(t)]); }
                          const b = I.api.card(T.tRet + 0.4), l = I.api.card(T.tLand + 0.2); return { away: out, back: [b.on, b.phase], land: [l.on, l.phase], home: I.api.held(T.tE + 0.1) }; }''', T0)
                        okp = all((not on) and phase == 'away' and not held for _, on, phase, held in ph['away']) and ph['back'] == [True, 'back'] and ph['land'][1] == 'land' and ph['home']
                        check(okp, f'⑨神様馬の 国に 着いて から 0.2・1・2・2.9秒は カードが 見えない（away）・手もとにも ない → 3秒 たって 帰って くる（back → land → 手もと）（{ph}）')
                        cn = pg.evaluate('''(T) => { const t = T.tE + 0.3; const ok = I.api.callCard(t); const L = I.api.trips(t + 30).filter(x => x.t0 > t - 1); return { ok, stay: L.length ? L[0].tRet - L[0].tGone : null }; }''', tr[5])
                        check(cn['ok'] and cn['stay'] is not None and 3.0 <= cn['stay'] <= 3.2, f'⑨今すぐ 飛ばした（callCard）カードも 神様馬の 国に 3秒（{cn}）')
                    check(not er, f'⑨エラーなし（{er[:2]}）')
                    ctx.close()
            if 'close' in PARTS:
                print('■ ⑩上に 開く 画面（ミッション など）の 右上の「閉じる」：どの 壁紙でも 帯の 上で 見やすい')
                ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo')
                ctx.add_init_script(FAKE_N); ctx.expose_binding('__saveBackup', lambda s_, t: None); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False})
                pg = ctx.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)))
                pg.goto(f'http://localhost:{PORT}/APP/'); pg.wait_for_timeout(1600); gate(pg); pg.wait_for_timeout(1000)
                CR = r'''() => { const ov = document.getElementById('msOv'); if (!ov) return null; const btn = ov.querySelector('[data-ms=close]'), hd = ov.querySelector('.msh');
                  const P = s => (s.match(/rgba?\([^)]*\)/g) || []).map(x => { const n = x.match(/[\d.]+/g).map(Number); return [n[0], n[1], n[2], n.length > 3 ? n[3] : 1]; });
                  const L = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
                  const over = (a, b) => [a[0] * a[3] + b[0] * (1 - a[3]), a[1] * a[3] + b[1] * (1 - a[3]), a[2] * a[3] + b[2] * (1 - a[3])];
                  const cs = getComputedStyle(btn), hs = getComputedStyle(hd); let stops = P(hs.backgroundImage); if (!stops.length) stops = P(hs.backgroundColor);
                  const ink = P(cs.color)[0], bg = P(cs.backgroundColor)[0] || [0, 0, 0, 0];
                  let mn = 99; for (const h of stops) { const back = over(bg, h.slice(0, 3)), a = L(ink), b2 = L(back); mn = Math.min(mn, (Math.max(a, b2) + 0.05) / (Math.min(a, b2) + 0.05)); }
                  return { cr: Math.round(mn * 100) / 100, color: cs.color, border: cs.borderTopColor, bw: cs.borderTopWidth }; }'''
                ids = [t['id'] for t in pg.evaluate('TengelKisekae.list()')]
                res, bad = {}, []
                for tid in ids:
                    pg.evaluate(f"() => TengelKisekae.apply('{tid}')"); pg.wait_for_timeout(250)
                    pg.evaluate('() => TengelWallet.openMissions()'); pg.wait_for_timeout(250)
                    m = pg.evaluate(CR); res[tid] = m
                    if not m or m['cr'] < 3.5: bad.append((tid, m and m['cr']))
                    if tid == 'moon':
                        if SHOT: pg.screenshot(path=os.path.join(SHOT, 'v286_moon_close.png'), clip={'x': 0, 'y': 0, 'width': 390, 'height': 120})
                    pg.evaluate('() => TengelWallet.closeMissions()'); pg.wait_for_timeout(150)
                mo = res.get('moon') or {}
                print(f"    月影の星海 {mo}・牧場 {res.get('farm', {}).get('cr')}・暁の天宮 {res.get('dawn', {}).get('cr')}・黒板 {res.get('chalk', {}).get('cr')}・いちばん 低い {min((v['cr'] for v in res.values() if v), default=0)}")
                check(mo.get('cr', 0) >= 7 and mo.get('color') == 'rgb(244, 238, 255)' and '244, 238, 255' in mo.get('border', ''),
                      f"⑩月影の星海：「閉じる」は 帯の 字の 色（明るい 白むらさき）・明るい 枠・字と 帯の コントラスト {mo.get('cr')}（前 1.4：むらさきの 帯に こい むらさき）")
                check(len(res) >= 36 and not bad, f'⑩どの 壁紙（{len(res)}）でも「閉じる」の 字と 帯の コントラスト 3.5 以上（{bad[:4]}）')
                check(not er, f'⑩エラーなし（{er[:2]}）')
                ctx.close()
            b.close()
    finally:
        srv.terminate()
        shutil.rmtree(srvd, ignore_errors=True)

print()
print('ぜんぶ OK' if not fails else f'NG {len(fails)}こ', flush=True)
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
