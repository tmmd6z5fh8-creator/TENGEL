# 第4.275版（2026.12.07-5）の テスト
#   ① 思い出フィギュア ③ ロイヤルゴールデン（fg4）・④ ロイヤルフォーチュン（fg5）・⑤ 幻の馬＆神様馬（fg8）の ボードの わくを、もとの りんかくの まま 平らに 作り直す
#      まさちゃん 2026/12/07 19:52「このフレームは、花束フィギュアみたいに綺麗にしてほしかったんだよね！形が丸くなりすぎて、元々のりんかくが無くなってる！
#      元々のりんかくのまま、表面のガダガタをなくしてフラットにしてほしいの！」
#   ② 画像の 読み取りの 開催場
#      まさちゃん 2026/12/07 21:06「このレースで何故か名古屋の12Rになった。原因を見つけて改善して！」（南関東の 公式アプリの 人気順の 画面：船橋 12R）
#      原因：開催場の 札「船橋」の 右の 下向きの 印（線の 絵）を Vision が かな（「く」など）に 読む → 開催場の 読み方（名前の すぐ 後に R）に 合わず 開催場が 読めない →
#            R は 前と 同じ 12R なので 同じ レースと 思い、前の レースの 開催場（名古屋）の まま だった
#      直し：ocr_local.js（同じ 行の かなの 印は とばす・かなの 印 だけの 言葉は 開催場に しない・はじめの 候補が だめでも 次を 見る・切りかえの 並びの 左の 名前）・
#            src.html（R が 同じ でも 発走時刻・距離が ちがえば 別の レース／別の レースで 開催場が 読めなければ 空に して「読めなかった：開催場」・読み込む 前の たしかめに 開催場）
#   python3 test_v275.py    （ios/fig_assets が ない とき〈CI〉は 形・描く を とばす）
import base64, json, os, re, shutil, subprocess, sys, time, warnings
import numpy as np
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
sys.path.insert(0, W); sys.path.insert(0, os.path.join(W, 'kisekae')); sys.path.insert(0, os.path.join(W, 'kisekae', 'fig'))
fails, errs = [], []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c:
        fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()
NAME = {4: '③ ロイヤルゴールデン', 5: '④ ロイヤルフォーチュン', 8: '⑤ 幻の馬＆神様馬'}

print('■ ① 道具（kisekae/fig/fig_frame.py）と 手順')
ff, rdm, fr = rd('kisekae/fig/fig_frame.py'), rd('kisekae/fig/README.md'), rd('fig/fig_render.js')
check('「このフレームは、花束フィギュアみたいに綺麗にしてほしかったんだよね！' in ff and 'def run(work, src_d, dst_d, n):' in ff
      and "PAR = {4: dict(UIN=0.0133, RP=0.11, VM=0.13, LOUT=0.75), 5: dict(UIN=0.008, RP=0.12, VM=0.15, LOUT=0.75), 8: dict(UIN=0.012, RP=0.155, VM=0.05, LOUT=0.45)}" in ff
      and 'APRON = (0.012, -0.0008)' in ff and 'B = 48' in ff,
      'fig_frame.py：まさちゃんの 言葉・figN ごとの 内の かべを はかる 高さ・板の 下の すそ（内へ 1.2cm・0.8mm 下）・色の 場所 48×48')
check('def fit_path(' in ff and 'def side_curves(' in ff and 'def mean_curve(' in ff and 'def smooth(' in ff and 'def recipe(n, Q):' in ff
      and 'def columns(profs, tol=0.00006, merge=0.004, crease=30.0, near=0.0012):' in ff and 'def sweep(path, cz, sides, cr, K=24):' in ff
      and 'w = smoothstep(f); p = (1 - w) * sides[sa][0] + w * sides[sb][0]' in ff,
      'fig_frame.py：内の かべに 合う 道 → 辺ごとに 切った 断面の 平均（medoid）→ なめらかに → かくれた 所は となりの 辺の 断面 → 列を そろえて 角は まぜる（K 24）')
check('dele = ((cv3 & rimflag & (smax < 0.012) & (smin > -0.02)) | (cv3 & agree & (smax < 0.004) & (smin > -0.008)) | (cv3 & junc & (smax < 0.012) & (smin > -0.02))) & ~plate_f' in ff
      and 'push = used & covered & (sd_ > -0.002) & (sd_ < 0.0015) & ~platev' in ff and "json.dump(info, open(DST + '_frame.json', 'w'))" in ff,
      'fig_frame.py：もとの わくの 皮（第4.274版の わく・向きが そろう 面・板との つなぎ目）を 消す・新しい 面の すぐ 外の 頂点は 2mm 内へ（板は 動かさない）')
check('10. **第4.275版：' in rdm and 'python3 kisekae/fig/fig_frame.py <作業フォルダ> out274 out275 $n' in rdm
      and 'python3 kisekae/fig/collect_assets.py <作業フォルダ> ios/fig_assets --only $n --sub out275' in rdm and 'test_v275.py' in rdm,
      'kisekae/fig/README.md：作り直しの 手順（10. 第4.275版）')
check("'if(!bd&&uVN>0.5){n=normalize(mix(n,normalize(vN),clamp(1.0-mr.r,0.0,1.0)));}'" in fr and "nrm: L.nrm ? buf(new Int8Array(bin, L.nrm[0], meta.v * 3)) : null" in fr,
      'fig_render.js：そのまま（金属／あらさ の 赤 0 の 所は 頂点の 法線で 光らせる：新しい わくも 赤 0）')

print('■ ② 開催場の 読み取り（コード）')
ocr, src, man, st, run, mk = rd('ocr_local.js'), rd('src.html'), rd('manual/content_app.html'), rd('ios/ci/selftest.js'), rd('ios/ci/run.sh'), rd('testdata/ocr/make_mock.py')
# 第4.316版：開催場は venueOf（同じ 行の「○○ 第N競走」→ 見出し → 切りかえの 並び → R の 見出しの 上 → 前の 形 → 切りかえの 並びの 左はし）。かなの 印に「マ」「ム」も
check(r"(?:[ \t]*[くレンソノへヘシマム]{1,2}\s*|\s*(?:[^\s\d一-龥ぁ-んァ-ヶ]{1,2}\s*)?)(?:第)?\s*\d{1,2}\s*(?:R(?![A-Za-z])|競走|レース)/g" in ocr
      and "while ((m = vre.exec(text))) {" in ocr and "!/^[くレンソノへヘシマム]+$/.test(v)" in ocr and '入金' in ocr
      and "var tv = /^\\s*([一-龥]{2,4})(?:[くレンソノへヘシマム]{1,2})?(?=\\s|[^一-龥ぁ-んァ-ヶ\\d]|\\d{1,2}\\s*R|$)/.exec(L[i]);" in ocr,
      'ocr_local.js：開催場の 名前の 後の 下向きの 印（かなの「く」など：同じ 行 だけ）を とばす・かなの 印 だけは 開催場に しない・ぜんぶの 候補を 見る・切りかえの 並びの 左の 名前')
check("if (!(f.venue || '').trim()) lack.push('開催場');" in src and 'let fresh = false;' in src
      and "if (NATIVE_APP && ocrNewRace(d)) { fresh = true; f.r = '';" in src and "else if (fresh) { f.venue = ''; miss.push('開催場'); }" in src
      and '|| (!!d.start && !!f.start && hm(d.start) !== hm(f.start)) || (+d.dist > 0 && +f.dist > 0 && +d.dist !== +f.dist);' in src
      and '(d.r == null && !!d.start' not in src,
      'src.html：R が 同じ でも 発走時刻・距離が ちがえば 別の レース・別の レースで 開催場が 読めなければ 空（読めなかった：開催場）・読み込む 前の たしかめに 開催場')
check('<summary>開催場が違う（前のレースの開催場のままになる など）</summary>' in man and '「判定に必要な項目が読めなかったよ：開催場」' in man and 'レース情報の「開催場」の欄で直してね' in man,
      '説明書（App Store版）：よくある 質問「開催場が違う」')
check("await step(R, 'ocrcv', async function () {" in st and "fetch('__selftest/p_spat_cv.jpg'" in st and "\nCVPY='" in run and 'o.get("venue") == "船橋"' in run
      and 'say "   ocr venue: $(python3 -c "$CVPY"' in run and "'p_spat_cv': page_p_cv" in mk.replace('"', "'")
      and all(os.path.exists(p) for p in ('testdata/ocr/p_spat_cv.jpg', 'testdata/ocr/p_spat_cv.json', 'ios/ci/ocr/p_spat_cv.jpg'))
      and open('testdata/ocr/p_spat_cv.jpg', 'rb').read() == open('ios/ci/ocr/p_spat_cv.jpg', 'rb').read(),
      'GitHub の Mac：架空の 画面（p_spat_cv：開催場の 札の 下向きの 印が 線の 絵）を 本物の Vision で 読む（ocrcv）→ 船橋 12R')
r = subprocess.run(['node', 'test_ocr_local.js'], capture_output=True, text=True, timeout=900)
nok = r.stdout.count('✅'); nng = r.stdout.count('❌')
check(r.returncode == 0 and nng == 0 and '■ 第4.275版：開催場の 札の 下向きの 印が かなに 読めても 開催場' in r.stdout, f'test_ocr_local.js：{nok} OK・{nng} NG（第4.275版の 開催場）')

print('■ ③ アプリ（App Store版を localhost でアプリ版として 開く）：開催場')
from playwright.sync_api import sync_playwright
SRV = os.path.join(W, 'srv_v275'); PORT = 8898; APP = f'http://localhost:{PORT}/APP/'
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL,
               env=dict({k: v for k, v in os.environ.items() if k != 'TENGEL_TEST'}, HIST='hist_280.json', DROP='', TARGET='app'))
pth = os.path.join(SRV, 'APP', 'index.html'); html = open(pth, encoding='utf8').read()
assert "window.__NATIVE = location.protocol === 'tengel:';" in html
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
srv = subprocess.Popen(['python3', os.path.join(W, 'range_http.py'), str(PORT), SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = re.search(r'\nFAKE = """(.*?)"""', rd(os.path.join(W, 'test_native.py')), re.S).group(1)
GATE_GONE = "() => { const g = document.querySelector('#gate'); return !g || g.hidden || getComputedStyle(g).display === 'none'; }"


def gate(pg):
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'): return
        try: (pg.locator('#gateGo') if pg.locator('#gateGo').count() else g).click(timeout=1500)
        except Exception: pass
        pg.wait_for_timeout(150)


LCV = json.load(open('testdata/ocr/p_spat_cv.json', encoding='utf8'))['lines']
VI = next(i for i, l in enumerate(LCV) if l['text'] == '船橋')                    # 開催場の 札（下向きの 印は 線の 絵）
chev = lambda t: [dict(l, text=t) if i == VI else l for i, l in enumerate(LCV)]   # 本物の Vision は 印を かなに 読む ことが ある
noV = [l for i, l in enumerate(LCV) if i != VI]                                   # 開催場の 札が 読めない
JPG = os.path.join('testdata', 'ocr', 'p_spat_cv.jpg')
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP', timezone_id='Asia/Tokyo', has_touch=True)
        ctx.add_init_script(FAKE); ctx.expose_binding('__saveBackup', lambda s, t: None); ctx.expose_binding('__marker', lambda s, q: {'ok': True, 'has': False, 'value': None})
        ctx.route('**/__native/autobackup.json', lambda route: route.fulfill(status=404, body='not found'))
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(APP); pg.wait_for_timeout(1500); gate(pg); pg.wait_for_function(GATE_GONE, timeout=10000); pg.wait_for_timeout(400)
        pg.evaluate("TengelFx.set({ effects: false })")
        pg.wait_for_function("() => window.TengelWallet && TengelWallet.total", timeout=20000)
        if pg.evaluate('TengelWallet.total()') < 8 * pg.evaluate('TengelWallet.COST.read'):
            pg.evaluate("TengelWallet.grant('test-v275', 8 * TengelWallet.COST.read, 'テストの 足し')"); pg.wait_for_timeout(300)
        print('    ポイント', pg.evaluate('TengelWallet.total()'))
        pg.evaluate("() => document.querySelector('.tabbar button[data-tab=judge]').click()"); pg.wait_for_timeout(400)

        def set_form(venue, r, start, dist):
            pg.locator('#fVenue').fill(venue); pg.locator('#fVenue').dispatch_event('input')
            pg.locator('#fDate').fill('2026-12-07'); pg.locator('#fDate').dispatch_event('input')
            pg.select_option('#fR', r); pg.locator('#fR').dispatch_event('input')
            pg.locator('#fStart').fill(start); pg.locator('#fStart').dispatch_event('input')
            pg.locator('#fDist').fill(dist); pg.locator('#fDist').dispatch_event('input'); pg.wait_for_timeout(400)

        def read(lines):
            """画像を 読む（読み込む 前の たしかめは 手で 見てから「入れる」）→ たしかめの 文・お知らせ・入力"""
            pg.evaluate("(L) => { window.__ocrAskManual = true; window.__ocrLines = [L]; window.__ocrRe = []; window.__ocrCrop = null; document.getElementById('ocrMsg').textContent = ''; }", lines)
            pg.set_input_files('#ocrFile', [JPG]); ask = ''
            for _ in range(80):
                pg.wait_for_timeout(250)
                go = pg.locator('#ocrMsg [data-ocrask=go]')
                if go.count() and not ask:
                    ask = pg.evaluate("() => document.querySelector('#ocrMsg [data-k=ocrask]').innerText"); go.first.click(); pg.wait_for_timeout(300)
                if '読み取った' in (pg.evaluate("() => document.getElementById('ocrMsg').innerText") or ''): break
            pg.wait_for_timeout(800)
            o = pg.evaluate("() => ({ msg: document.getElementById('ocrMsg').innerText, venue: document.getElementById('fVenue').value, f: JSON.parse(localStorage.getItem('tengel.form') || '{}') })")
            o['ask'] = ask; o['pt'] = pg.evaluate('TengelWallet.total()'); pg.evaluate("() => { window.__ocrAskManual = false; }")
            return o

        miss = lambda o: (o['msg'].split('読めなかった：')[1][:60] if '読めなかった：' in o['msg'] else '')
        # ① まさちゃんの 画面と 同じ 形：前の 入力が 名古屋 12R（発走 20:40・1400m）→ 船橋 12R の 画面（印が「く」に 読める）
        for t in ('船橋 く', '船橋く', '船橋 レ'):
            set_form('名古屋', '12', '20:40', '1400')
            o = read(chev(t)); f = o['f']
            print('   ', repr(t), o['venue'], f.get('r'), f.get('start'), f.get('dist'), '| ask', o['ask'][:70].replace('\n', ' '), '| miss', miss(o))
            check(o['venue'] == '船橋' and f.get('venue') == '船橋' and f.get('r') == '12' and f.get('start') == '20:50' and f.get('dist') == '1800' and f.get('n') == '14' and f.get('baba') == '稍重'
                  and '開催場' not in o['ask'] and '開催場' not in miss(o),
                  f'前が 名古屋12R → 開催場の 札が「{t}」と 読める 画面 → 船橋12R（{o["venue"]}・{f.get("r")}R・{f.get("start")}・{f.get("dist")}m）：前の 開催場は のこらない')
        # ② 開催場の 札が 読めない（R は 同じ 12R・発走と 距離が ちがう）→ 別の レース：開催場は 空・「読めなかった：開催場」
        #   （前は R が 同じ なので 同じ レースと 思い、名古屋の まま だった：まさちゃんの 名古屋12R）
        set_form('名古屋', '12', '20:40', '1400')
        o = read(noV); f = o['f']
        print('    noV', repr(o['venue']), f.get('r'), f.get('start'), '| ask', o['ask'][:80].replace('\n', ' '), '| miss', miss(o))
        check(o['venue'] == '' and f.get('venue') == '' and f.get('r') == '12' and f.get('start') == '20:50' and f.get('dist') == '1800' and miss(o).startswith('開催場'),
              f'開催場が 読めない・R は 前と 同じ 12R・発走（20:40 → 20:50）と 距離（1400 → 1800）が ちがう → 別の レース：開催場は 空（前は 名古屋の まま）・「読めなかった：{miss(o)[:12]}…」')
        # ②' ポイントを 使う 別の レース（11R の 画面）で 開催場が 読めない → 読み込む 前の たしかめに「開催場」
        set_form('名古屋', '12', '20:40', '1400')
        L11 = {'12R': '11R', 'テンゲル賞 C1 選抜馬': 'テンゲル特別 C2', '発走予定時刻：20:50\u3000ダート1800m\u300014頭': '発走予定時刻：20:15\u3000ダート1600m\u300014頭'}
        o = read([dict(l, text=L11[l['text']]) if l['text'] in L11 and l['y'] > 0.2 else l for l in noV]); f = o['f']
        print('    noV 11R', repr(o['venue']), f.get('r'), o['pt'], '| ask', o['ask'][:90].replace('\n', ' '), '| miss', miss(o))
        check(o['venue'] == '' and f.get('r') == '11' and f.get('start') == '20:15' and '判定に必要な項目が読めなかったよ' in o['ask'] and '開催場' in o['ask'].split('読めなかったよ')[1][:30] and miss(o).startswith('開催場'),
              f'ポイントを 使う 別の レース（11R・発走 20:15・1600m）で 開催場が 読めない → 読み込む 前に「判定に必要な項目が読めなかったよ：開催場…」と 聞く → 入れても 開催場は 空（{o["pt"]}P）')
        # ③ 同じ レースの 読み直し（開催場・R・発走・距離が 同じ）で 開催場の 札が 読めない → 船橋の まま
        set_form('船橋', '12', '20:50', '1800')
        o = read(noV); f = o['f']
        print('    same', repr(o['venue']), '| ask', o['ask'][:60].replace('\n', ' '), '| miss', miss(o))
        check(o['venue'] == '船橋' and f.get('venue') == '船橋' and not o['ask'] and '開催場' not in miss(o),
              f'同じ レースの 読み直しで 開催場の 札が 読めない → いまの 船橋の まま（「{o["venue"]}」・聞かない）')
        # ④ R が 同じ・発走も 距離も 同じ で 開催場だけ ちがう 画面（名古屋 → 船橋 の 札が 読める）→ 船橋
        set_form('名古屋', '12', '20:50', '1800')
        o = read(LCV); f = o['f']
        check(o['venue'] == '船橋' and f.get('r') == '12', f'前が 名古屋12R（発走・距離も 同じ）→ 札が 読める 画面 → 船橋（{o["venue"]}）')
        check(not errs, f'ページの エラー なし（{errs[:2]}）')
        b.close()
finally:
    srv.terminate(); shutil.rmtree(SRV, ignore_errors=True)

from assets_dir import adir
FULL = os.path.join(W, 'ios', 'fig_assets')
if not os.path.isfile(os.path.join(FULL, 'fg4.json')):
    print('※ 思い出フィギュアの 形と 絵（ios/fig_assets）が ないので ここまで')
    print('FAILS', len(fails), fails); sys.exit(1 if fails else 0)
LITE = adir('fig_assets')
import lite_assets as LA
import fig_rim as FR
from PIL import Image
from scipy import ndimage as nd


def load(d, n):
    m = json.load(open(os.path.join(d, f'fg{n}.json'), encoding='utf8')); raw = LA.unpack_idx(open(os.path.join(d, f'fg{n}.bin'), 'rb').read()); L = m['layout']; v, i = m['v'], m['i']
    P = np.array(m['qo']) + np.frombuffer(raw, np.uint16, v * 3, L['pos'][0]).reshape(-1, 3) / 65535.0 * np.array(m['qs'])
    UV = np.frombuffer(raw, np.uint16, v * 2, L['uv'][0]).reshape(-1, 2) / 65535.0
    N = np.frombuffer(raw, np.int8, v * 3, L['nrm'][0]).reshape(-1, 3) / 127.0 if 'nrm' in L else None
    I = np.frombuffer(raw, np.uint32 if m.get('idx32') else np.uint16, i, L['idx'][0]).reshape(-1, 3).astype(np.int64)
    return m, raw, P, UV, N, I


def img(d, f):
    return np.asarray(Image.open(os.path.join(d, f)).convert('RGB'))


print('■ ④ 形の データ（ios/fig_assets と アプリに 入る 軽い 版）')
#   第4.274版：頂点 69920・87980・90869／三角 83040・103040・103040 → わくの 三角を 消して（4681・3224・3707）新しい わく（25400・32600・30200）を 足す
#   第4.286版：うらの 板の 三角に 板 だけの 頂点を 足した（頂点 → 80534・104104・103342／三角は 同じ：kisekae/fig/fig_back.py・test_v286）
EXP = {4: (80534, 311277, 2292052), 5: (104104, 397248, 2942344), 8: (103342, 388599, 2897844)}
BD = {4: {'c': [0.0008, 0.9542, -0.0816], 'w': 1.23, 'h': 0.74}, 5: {'c': [0.0105, 0.9664, -0.189], 'w': 1.27, 'h': 0.85}, 8: {'c': [-0.0001, 1.0254, 0.1067], 'w': 1.21, 'h': 0.85}}
I274 = {4: 249120, 5: 309120, 8: 309120}
FRM = {4: dict(dele=4681, t=25400, v=13800, cols=128, cr=10, blk=(1048, 1262)), 5: dict(dele=3224, t=32600, v=18400, cols=164, cr=20, blk=(652, 1100)),
       8: dict(dele=3707, t=30200, v=15200, cols=152, cr=0, blk=(1056, 292))}
DATA = {}
for n in (4, 5, 8):
    m, raw, P, UV, N, I = load(FULL, n); L = m['layout']; v, i, size = EXP[n]
    check(list(L) == ['pos', 'uv', 'nrm', 'idx'] and m['v'] == v and m['i'] == i and m['idx32'] and L['idx'][0] + L['idx'][1] == len(raw) == size and m['board'] == BD[n]
          and i == I274[n] - 3 * FRM[n]['dele'] + 3 * FRM[n]['t'],
          f"fg{n}.json（{NAME[n]}）：pos・uv・nrm・idx（頂点 {m['v']}・三角 {m['i'] // 3}：第4.274版の 三角 {I274[n] // 3} − わくの 皮 {FRM[n]['dele']} ＋ 新しい わく {FRM[n]['t']}）・ボードの 板は 同じ 場所")
    ln = np.linalg.norm(N, axis=1)
    check(0.98 < ln.min() and ln.max() < 1.02, f'fg{n}：頂点の 法線の 長さ 1（{ln.min():.3f}〜{ln.max():.3f}）')
    ml, rl, _, _, _, _ = load(LITE, n); lraw = open(os.path.join(LITE, f'fg{n}.bin'), 'rb').read()
    same = all(open(os.path.join(LITE, f'fg{n}{s}'), 'rb').read() == open(os.path.join(FULL, f'fg{n}{s}'), 'rb').read() for s in ('_m.webp', '_n.webp', '_ms.webp', '_ns.webp'))
    check(ml == m and lraw[:4] == b'TGIZ' and rl == raw and len(lraw) < len(raw) and same,
          f'fg{n}：軽い 版（アプリに 入る）は json が 同じ・形は 番号を 詰めた もの（{len(lraw):,} バイト）→ もどすと 同じ・金属／あらさ と 法線の 絵は 同じ')
    DATA[n] = (m, P, UV, N, I)

print('■ ⑤ 新しい わく（もとの りんかくの 断面 × 角の 丸い 四角）')


def slice_tris(P, N, I, axis, val):
    """三角 × 面（axis＝val）の 切れ目の 線分（点と 法線）"""
    a = P[I][..., axis] - val; t = np.nonzero((a.min(1) < 0) & (a.max(1) > 0))[0]; segs, nrms = [], []
    for k in t:
        pts, ns = [], []
        for e0, e1 in ((0, 1), (1, 2), (2, 0)):
            d0, d1 = a[k, e0], a[k, e1]
            if (d0 < 0) != (d1 < 0):
                f = d0 / (d0 - d1); i0, i1 = I[k, e0], I[k, e1]; pts.append(P[i0] + f * (P[i1] - P[i0])); nn = N[i0] + f * (N[i1] - N[i0]); ns.append(nn / np.linalg.norm(nn))
        if len(pts) == 2: segs.append(pts); nrms.append(ns)
    return np.array(segs), np.array(nrms)


def seg_d(p, S2):
    a, b_ = S2[:, 0], S2[:, 1]; ab = b_ - a; t = np.clip(((p[None] - a) * ab).sum(1) / np.maximum((ab * ab).sum(1), 1e-18), 0, 1)
    return float(np.linalg.norm(a + t[:, None] * ab - p[None], axis=1).min())


for n in (4, 5, 8):
    m, P, UV, N, I = DATA[n]; F = FRM[n]; bd = m['board']; cx, cy, cz = bd['c']
    col = img(FULL, f'fg{n}_c.webp'); mr = img(FULL, f'fg{n}_m.webp'); S2, Sm = col.shape[0], mr.shape[0]
    by, bx = F['blk']; y0, x0 = by - 24, bx - 24; uc = UV[I].mean(1) * S2
    sel = (uc[:, 0] >= x0) & (uc[:, 0] <= x0 + 48) & (uc[:, 1] >= y0) & (uc[:, 1] <= y0 + 48)        # 新しい わく ＝ 色の 場所（48×48）を 読む 三角
    fv = np.unique(I[sel].ravel())
    blk = col[y0:y0 + 48, x0:x0 + 48].reshape(-1, 3).astype(int); mb = mr[y0 * Sm // S2:(y0 + 48) * Sm // S2, x0 * Sm // S2:(x0 + 48) * Sm // S2].reshape(-1, 3).astype(int)
    if n != 8:
        cok = np.ptp(blk, 0).max() <= 6 and len(np.unique(mb, axis=0)) == 1 and mb[0, 0] == 0; ctxt = f'色 ひとつ {tuple(int(x) for x in blk[0])}・つや ひとつ {tuple(int(x) for x in mb[0][1:])}'      # 第4.286版：色の ゆれは 6 まで（WebP〈劣化あり〉の ゆれ：④ は 第4.285版でも 4）
    else:
        row = col[by, x0:x0 + 48].astype(int); cok = row[2][2] > row[2][0] and row[-3][0] > row[-3][2] + 60 and (mb[:, 0] == 0).all(); ctxt = f'左 {tuple(int(x) for x in row[2])} → 右 {tuple(int(x) for x in row[-3])}（紫 → 金）'
    check(int(sel.sum()) == F['t'] and len(fv) == F['v'] and cok,
          f'{NAME[n]}：新しい わくの 三角 {int(sel.sum())}・頂点 {len(fv)}（断面の 点 {F["cols"]}・折れ目 {F["cr"]} × 角ごとに 25行）・絵の 場所の {ctxt}・金属／あらさ の 赤 0（頂点の 法線で 光る）')
    # 位置で まとめた 辺：ふちは 断面の 両はしの 輪 だけ（100行 × 2）・3つ 以上の 三角に つく 辺 なし → ぐるりと 閉じた わく（折れ目でも すき間 なし）
    q = np.round(P / 1e-5).astype(np.int64); _, inv = np.unique(q, axis=0, return_inverse=True); inv = inv.ravel()
    Fq = inv[I[sel]]; E = np.sort(np.concatenate([Fq[:, [0, 1]], Fq[:, [1, 2]], Fq[:, [2, 0]]]), 1); _, cnt = np.unique(E, axis=0, return_counts=True)
    a, b_, c_ = P[I[sel, 0]], P[I[sel, 1]], P[I[sel, 2]]; fn = np.cross(b_ - a, c_ - a); ar = np.linalg.norm(fn, axis=1); ok = ar > 1e-12
    fn = fn[ok] / ar[ok, None]; vn = N[I[sel][ok]].mean(1); vn /= np.linalg.norm(vn, axis=1, keepdims=True); aw = float((ar[ok] * ((fn * vn).sum(1) > 0.7)).sum() / ar[ok].sum())
    check(int((cnt == 1).sum()) == 200 and int((cnt > 2).sum()) == 0 and aw > 0.98,
          f'{NAME[n]}：ぐるりと 閉じた わく（ふちの 辺 {int((cnt == 1).sum())}＝断面の 両はし 100行 × 2・3つ 以上の 三角に つく 辺 {int((cnt > 2).sum())}）・頂点の 法線は 面の 向きと 合う（面積で {aw * 100:.1f}%）')
    # まっすぐな 辺：角と 角の 間は 長い 三角 1列（辺に そった 長い 辺〈レール〉で 角の さいごの 行と 次の 角の はじめの 行を つなぐ）
    #   → 7か所で 切った 断面が ぴったり 同じ・断面の 点ごとに レールの 両はしの 法線も 同じ（でこぼこ・波・光の むら なし）
    T = I[sel]; E3 = np.stack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]], 1); L3 = np.linalg.norm(P[E3[..., 0]] - P[E3[..., 1]], axis=2)
    lg = L3.max(1) > 0.4; TL = T[lg]; dl = P[E3[lg, L3[lg].argmax(1)][:, 1]] - P[E3[lg, L3[lg].argmax(1)][:, 0]]; ctr = P[TL].mean(1)
    horiz = np.abs(dl[:, 0]) > np.abs(dl[:, 1])
    out = []
    for side, ts in (('上', horiz & (ctr[:, 1] > cy)), ('下', horiz & (ctr[:, 1] < cy)), ('左', ~horiz & (ctr[:, 0] < cx)), ('右', ~horiz & (ctr[:, 0] > cx))):
        ax, k2 = (0, [1, 2]) if side in ('上', '下') else (1, [0, 2]); vv = P[np.unique(TL[ts].ravel()), ax]
        secs = [slice_tris(P, N, TL[ts], ax, x)[0][..., k2] for x in np.linspace(vv.min() + 0.01, vv.max() - 0.01, 7)]
        dev = max(seg_d(pt, secs[j]) for i_ in range(7) for j in range(7) if i_ != j for pt in secs[i_].reshape(-1, 2)) if all(len(s) for s in secs) else 9
        e = np.unique(np.sort(E3[lg][ts].reshape(-1, 2), 1), axis=0); e = e[np.linalg.norm(P[e[:, 0]] - P[e[:, 1]], axis=1) > 0.4]
        dq = np.linalg.norm(P[e[:, 0]][:, k2] - P[e[:, 1]][:, k2], axis=1); rail = e[dq < 1e-4]
        ang = np.degrees(np.arccos(np.clip((N[rail[:, 0]] * N[rail[:, 1]]).sum(1) / np.linalg.norm(N[rail[:, 0]], axis=1) / np.linalg.norm(N[rail[:, 1]], axis=1), -1, 1)))
        out.append((side, int(ts.sum()), dev * 1000, len(rail), float(ang.max()) if len(ang) else 99, float(np.ptp(vv))))
    print('   ', n, [(o[0], o[1], round(o[2], 4), o[3], round(o[4], 2), round(o[5], 3)) for o in out])
    check(all(o[1] == 2 * (F['cols'] - 1) and o[2] < 0.05 and o[3] >= F['cols'] + F['cr'] and o[4] < 1.5 for o in out),
          f'{NAME[n]}：まっすぐな 辺（上・下・左・右：長さ {"・".join(f"{o[5]:.2f}" for o in out)}）は 長い 三角 {out[0][1]}こ の 1列・7か所で 切った 断面が ぴったり 同じ（ずれ {max(o[2] for o in out):.3f}mm）・'
          f'断面の 点ごとの レール {out[0][3]}本 は 両はしの 法線も 同じ（ちがい {max(o[4] for o in out):.2f}度）＝ でこぼこ・波・光の むら なし')
    # もとの りんかく：前の いちばん 高い 所（板から）・外の はし（第4.274版の わくと 同じ 所）
    zs = []
    for ax, val in ((1, cy), (0, cx)):
        sg = slice_tris(P, N, I[sel], ax, val)[0].reshape(-1, 3); zs.append(sg)
    side_l, side_r = zs[0][zs[0][:, 0] < cx], zs[0][zs[0][:, 0] > cx]; side_b, side_t = zs[1][zs[1][:, 1] < cy], zs[1][zs[1][:, 1] > cy]
    got = [side_l[:, 0].min(), side_r[:, 0].max(), side_l[:, 2].max() - cz, side_r[:, 2].max() - cz, side_t[:, 2].max() - cz]
    EXPZ = {4: (-0.7184, 0.7203, 0.2614, 0.2614, 0.2615), 5: (-0.7511, 0.7542, 0.3001, 0.3004, 0.3041), 8: (-0.7434, 0.7498, 0.1136, 0.1135, 0.1177)}[n]
    OLDH = {4: (0.2614, 0.2614), 5: (0.2993, 0.3003), 8: (0.1141, 0.1138)}[n]       # 第4.274版の わくの 前の いちばん 高い 所（左右の まん中）
    check(np.abs(np.array(got) - np.array(EXPZ)).max() < 0.0005 and abs(got[2] - OLDH[0]) < 0.003 and abs(got[3] - OLDH[1]) < 0.003,
          f'{NAME[n]}：りんかく（左右の まん中）の 外の はし x {got[0]:+.4f}・{got[1]:+.4f}・前の いちばん 高い 所 左 {got[2]:.4f}・右 {got[3]:.4f}・上 {got[4]:.4f}'
          f'（第4.274版の わく：左 {OLDH[0]:.4f}・右 {OLDH[1]:.4f}：高さを 丸く けずらない）')

print('■ ⑥ 描く（WebGL・アプリに 入る 軽い 版）')
from playwright.sync_api import sync_playwright
from skimage.transform import ProjectiveTransform
SRV = os.path.join(W, 'srv_v275g'); shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
shutil.copy('fig/fig_render.js', SRV)
for f in os.listdir(LITE):
    if re.fullmatch(r'fg[458][._].+', f):
        shutil.copy(os.path.join(LITE, f), SRV)
open(os.path.join(SRV, 'p.html'), 'w', encoding='utf8').write("""<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0"><canvas id="cv"></canvas><script>
const Q = new URLSearchParams(location.search), W = +Q.get('w'), H = +Q.get('h'), s = document.createElement('script');
s.src = 'fig_render.js'; document.head.appendChild(s);
s.onload = () => {
  const cv = document.getElementById('cv'); cv.width = W; cv.height = H; const R = FigGL.create(cv); let F = null;
  const prj = (VP, p) => { const x = VP[0]*p[0]+VP[4]*p[1]+VP[8]*p[2]+VP[12], y = VP[1]*p[0]+VP[5]*p[1]+VP[9]*p[2]+VP[13], w = VP[3]*p[0]+VP[7]*p[1]+VP[11]*p[2]+VP[15]; return [(x/w*0.5+0.5)*W, (0.5-y/w*0.5)*H]; };
  window.__load = async n => { F = await R.figure(n, 'l'); return true; };
  window.__shot = (yaw, pitch, zoom) => {
    const cam = R.drawRoom(W, H, { F, boardT: null, yaw, pitch, zoom }), gl = R.gl, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
    let str = ''; for (let i = 0; i < px.length; i += 0x8000) str += String.fromCharCode.apply(null, px.subarray(i, i + 0x8000));
    const b = F.board;
    return { px: btoa(str), c: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => prj(cam.VP, [b.c[0] + sx * b.w / 2, b.c[1] + sy * b.h / 2, b.c[2]])) };
  };
  window.__ready = true;
};
</script></body></html>""")
PORT = 8797
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--directory', SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)


def bands(im, Cz, m, n):
    """前から 見た わくの 帯（左右の まん中）：たての こまかい ゆれ（内 u 0.016〜0.045・外 u 0.045〜0.09：test_v274 と 同じ はかり方）"""
    h, w = im.shape[:2]; bd = m['board']; cx, cy = bd['c'][0], bd['c'][1]; W2, H2 = bd['w'] / 2, bd['h'] / 2
    with warnings.catch_warnings():
        warnings.simplefilter('ignore'); T = ProjectiveTransform(); T.estimate(Cz, np.array([[cx - W2, cy - H2], [cx + W2, cy - H2], [cx + W2, cy + H2], [cx - W2, cy + H2]]))
    yy, xx = np.mgrid[0:h, 0:w]; Bp = T(np.c_[xx.ravel() + 0.5, yy.ravel() + 0.5]).reshape(h, w, 2)
    par = FR.PAR[n]; AX, AY, RP = W2 + par['UIN'] - par['RP'], H2 + par['UIN'] - par['RP'], par['RP']
    qx = np.abs(Bp[..., 0] - cx) - AX; qy = np.abs(Bp[..., 1] - cy) - AY
    u = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - RP
    side = (np.abs(Bp[..., 1] - cy) < 0.25 * bd['h']) & (np.abs(Bp[..., 0] - cx) > W2) & (im[..., 3] == 255)
    lum = im[..., :3] @ [0.299, 0.587, 0.114]; hf = np.abs(lum - nd.gaussian_filter1d(lum, 6, axis=0))
    return [float(hf[side & (u > lo) & (u < hi)].mean()) for lo, hi in ((0.016, 0.045), (0.045, 0.09))], [int((side & (u > lo) & (u < hi)).sum()) for lo, hi in ((0.016, 0.045), (0.045, 0.09))]


BEF = {4: (0.26, 0.39), 5: (0.46, 1.67), 8: (0.52, 1.18)}        # 第4.274版（test_v274 で はかった 数）
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for n in (4, 5, 8):
            pg = b.new_page(viewport={'width': 900, 'height': 700}, device_scale_factor=1)
            pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda x: errs.append(x.text) if x.type == 'error' else None)
            pg.goto(f'http://localhost:{PORT}/p.html?w=900&h=700'); pg.wait_for_function('() => window.__ready', timeout=20000); pg.evaluate(f'window.__load({n})')
            o = pg.evaluate('([y, p, z]) => window.__shot(y, p, z)', [0, 0, 0.42])
            im = np.frombuffer(base64.b64decode(o['px']), np.uint8).reshape(700, 900, 4)[::-1].astype(np.float64)
            hf, cnt = bands(im, np.array(o['c']), DATA[n][0], n)
            check(min(cnt) > 3000 and hf[0] < 0.25 and hf[1] < 0.3 and hf[0] < BEF[n][0] and hf[1] < BEF[n][1],
                  f'{NAME[n]}：前から 見た わくの 帯（左右の まん中）の たての こまかい ゆれ 内 {hf[0]:.2f}・外 {hf[1]:.2f}（第4.274版は {BEF[n][0]}・{BEF[n][1]}）')
            pg.close()
        b.close()
finally:
    srv.terminate()
check(not errs, f'ページの エラー なし（{errs[:2]}）')
shutil.rmtree(SRV, ignore_errors=True)
print('FAILS', len(fails), fails)
sys.exit(1 if fails else 0)
