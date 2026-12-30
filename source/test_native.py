# アプリ版（iPhone・iPadのアプリの中の画面）のテスト。アプリ（Swift）のかわりに、にせもののアプリをつなぐ
#  ・設定タブ：「アプリの更新」（App Storeの版を確かめる・Web版の更新の確認はしない）・「データの更新」・自動バックアップの欄
#  ・記録を保存すると、アプリの中に自動バックアップ（APIキーは入れない）
#  ・バックアップを保存／CSVで保存 → 共有シート（アプリ）に渡す・コピーはアプリへ
#  ・保存場所が消えた（記録0件）のに自動バックアップに記録がある → 「戻す？」→ 戻す／戻さない
#  ・CMの動画は公開中のWeb版から読む
#  ・Web版（ブラウザ）は今までどおり（アプリの印は出ない）
#  ・App Store版の中身（TARGET=app）：Google に通信しない（フォントはアプリの中）・「このアプリについて」（免責・20歳・相談先・非公式と商標・プライバシー・フォントのライセンス）
#    ・お客さん向けの言い方（まさちゃん・姫に送って・iPhone を出さない）・説明書はApp Store版（「iPhoneに入れる」なし）
import json, os, re, shutil, subprocess, time
# 第4.272版：買い目の 行を 全部「編集を完了」に する（未完了の 行が あると 予約 できない）
FIN_ALL = """() => { const c = document.querySelector('#recCard'); let n = 0;
  for (let k = 0; k < 40; k++) { const t = c.querySelector('.rline.todo:not(.zero)'); if (!t) break;
    if (!t.classList.contains('open')) t.querySelector('[data-k=rlopen]').click();
    const b = c.querySelector('.rline.open [data-k=rldone]'); if (!b || b.disabled) break; b.click(); n++; }
  return n; }"""
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
SRV = os.path.join(W, 'srv'); PORT = 8791; BASE = f'http://localhost:{PORT}/TENGEL/'
shutil.rmtree(SRV, ignore_errors=True); os.makedirs(SRV)
subprocess.run(['node', 'build.js'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'TENGEL')], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, HIST='hist_280.json', DROP=''))
# App Store版の中身（TARGET=app）。アプリの中（tengel://）のかわりに、localhost でアプリ版として開く
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'APP')], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, HIST='hist_280.json', DROP='', TARGET='app'))
for f in ('index.html', 'manual.html'):
    pth = os.path.join(SRV, 'APP', f); html = open(pth, encoding='utf8').read()
    if f == 'index.html':
        assert "window.__NATIVE = location.protocol === 'tengel:';" in html
        html = html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;')
    open(pth, 'w', encoding='utf8').write(html)
APPURL = f'http://localhost:{PORT}/APP/'
# テスト版（第4.59版：TENGEL_TEST=1）：はじめから 10,000P・設定に「テスト版の道具」。App Store には 出さない
subprocess.run(['python3', 'build_pwa.py', os.path.join(SRV, 'TEST')], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ, HIST='hist_280.json', DROP='', TARGET='app', TENGEL_TEST='1'))
pth = os.path.join(SRV, 'TEST', 'index.html'); html = open(pth, encoding='utf8').read()
assert 'window.__TEST=true;' in html and 'window.__TEST=true;' not in open(os.path.join(SRV, 'APP', 'index.html'), encoding='utf8').read() and 'window.__TEST=true;' not in open(os.path.join(SRV, 'TENGEL', 'index.html'), encoding='utf8').read()
open(pth, 'w', encoding='utf8').write(html.replace("window.__NATIVE = location.protocol === 'tengel:';", 'window.__NATIVE = true;'))
TESTURL = f'http://localhost:{PORT}/TEST/'
# 第5弾：超神様の 動画（H.264）は Chromium で 読めないので、手元の 動画（ios/fx_assets/*.mp4）から 同じ 絵の 小さな webm を 作って（t5/films/ に とっておく）同じ 名前の かわりに 読ませる
FILMS_DIR = os.path.join(W, 't5', 'films')
from assets_dir import adir
sys_path_k = os.path.join(W, 'kisekae')
import sys
if sys_path_k not in sys.path: sys.path.insert(0, sys_path_k)
from build_fx import FILMS as FX_FILMS      # 動画の ファイル名（第4.162版：超神様は 新しい 動画 sgd_film2.mp4・昇格の 動画 spg_up は なし）
import kami_super as SGT                    # 超神様の 動画の 長さ（FILM）と ボードの 時（RES）：第4.162版 12.83秒・12.93秒（前は 14.23秒・14.33秒）
for f in ('sgd_film', 'sd_film', 'gk_film'):   # 第4.70版〜：紫電の 動画も・第4.117版：神様極的中の 動画も（第4.250版：ノーマルど的中の 動画は アプリに ない）
    src = FX_FILMS[f][:-4]                                 # もとの 名前（sgd_film2 など）。小さな webm は その 名前で とっておく（動画を 作り直したら 作り直す）
    mp4, webm = os.path.join(adir('fx_assets'), src + '.mp4'), os.path.join(FILMS_DIR, src + '.webm')   # 第4.146版：アプリに 入れる フォルダ（軽い 版 ios/lite/… が あれば そちら：assets_dir.py）
    if not os.path.exists(webm) and os.path.exists(mp4) and shutil.which('ffmpeg'):
        os.makedirs(FILMS_DIR, exist_ok=True)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp4, '-vf', 'scale=390:844', '-c:v', 'libvpx-vp9', '-deadline', 'realtime', '-cpu-used', '8', '-crf', '40', '-b:v', '0', '-an', '-row-mt', '1', webm], check=False)
    if os.path.exists(webm):
        shutil.copy(webm, os.path.join(SRV, 'APP', f + '.webm'))   # 読ませる 名前は <種類>_film.webm
# 第4.121版：結果ボードカスタムの 絵の ボード（ios/bcp_assets/：まさちゃんの 絵・リポジトリには 入れない）。手元に ある とき だけ 置く。
#   ハズレ⑤「書き換え参戦」（pen）の 絵は わざと 置かない（読めない とき いつもの ボードに もどる 形・CI と 同じ）
import sys; sys.path.insert(0, os.path.join(W, 'kisekae', 'bcp')); import bcp_app as _bcp
BCP_DIR = adir('bcp_assets')
BCP_ON = all(os.path.exists(os.path.join(BCP_DIR, f)) for f in _bcp.files())
BCP_OFF = [f for iid, _k, st in _bcp.ITEMS if iid == 'pen' for _n, n in st for f in _bcp.stage_files(n)] + [_bcp.THUMB.format('pen')]   # 第4.129版：動く 絵も・第4.145版：アプリが 読む 絵（stage_files：止まった 版は もう ない）
if BCP_ON:
    for f in _bcp.files():
        if f not in BCP_OFF:
            shutil.copy(os.path.join(BCP_DIR, f), os.path.join(SRV, 'APP', f))
else:
    print('※ 結果ボードカスタムの 絵（ios/bcp_assets）が ないので、絵のボードの テストは 読めない 形だけ')
# 第4.148版：PUSHボタンの 絵（ios/push_assets/：まさちゃんの 絵・リポジトリには 入れない）。手元に ある とき だけ 置く。
#   ない とき（CI・PUSH_ASSETS=/nonexistent）は コードの PUSH（SVG の 面）の まま ＝ この テストは どちらの 形でも 動く（PIC で 分ける）
sys.path.insert(0, os.path.join(W, 'kisekae')); import push_art as _pa
PB = _pa.files(); PIC = bool(PB)
for _e in PB.values():
    for _d in ('APP', 'TEST'):
        shutil.copy(os.path.join(_pa.ROOT, _e['f']), os.path.join(SRV, _d, _e['f']))
if not PIC:
    print('※ PUSHボタンの 絵（ios/push_assets）が ないので、PUSHは コードの 形（SVG の 面）で テスト')
FACE = '.pimg' if PIC else 'svg'      # PUSH の 面：絵（<img class="pimg">）／コードの 絵（<svg>）
srv = subprocess.Popen(['python3', os.path.join(W, 'range_http.py'), str(PORT), SRV], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)      # 第4.253版：アプリと 同じく Range に 答える（極ど的中の 動画を 1.1秒 とばして 流せる）
fails, errs = [], []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label)
    if not c:
        fails.append(label)


form = {"venue": "大井", "date": "2026-10-10", "r": "8", "dist": "1400", "surface": "ダ", "baba": "稍重", "n": "14", "s1": "41.3", "s1combo": "6-2-10", "s5": "58.2", "s10": "84.0", "rname": "はなまる特別", "start": "15:40",
        "rows": [{"no": no, "tan": str(t), "fuku": f} for no, t, f in [(1, 12.4, '3.0-4.6'), (2, 4.1, '1.6-2.2'), (3, 31.5, '6.1-9.8'), (4, 9.8, '2.6-3.9'), (5, 18.2, '4.0-6.2'), (6, 2.4, '1.1-1.3'), (7, 7.6, '2.1-3.1'), (8, 54.0, '9.4-15.0'), (9, 25.9, '5.2-8.1'), (10, 6.3, '1.9-2.7'), (11, 14.7, '3.3-5.1'), (12, 88.6, '13.2-21.1'), (13, 40.2, '7.7-12.2'), (14, 120.5, '18.4-29.6')]]}
# にせもののアプリ：お願い（共有・コピー・バックアップ）を記録して、少しあとに返事をする
# 第4.242版：使える ポイントが 2,500P より 少ない とき、上の 帯の ポイントの 札に「！」（.pwn）が つく → 札の 字は「！」を のぞいて くらべる
PILL_TXT = "() => { const p = document.querySelector('#ptsPill'); return [p.querySelector('.pl'), p.querySelector('.pv')].map(e => e ? e.innerText.trim() : '').join(' '); }"
FAKE = """
window.__NATIVE_INFO = { version: '1.0', build: '7', device: 'phone' };
window.__bridge = [];
window.__ocrLines = [];   // 画像の文字の読み取り（Vision）のかわり：順に返す「読めた文字と位置」
window.__zoom = [];       // 拡大のお願い（{reset, lock}）
window.__notify = { auth: 'notDetermined', items: [], calls: [], opened: null };   // お知らせ（第2弾）
// 第4.251版：読み込みの 前の 確認（判定に いる 項目が 読めない・ちがう レースの画像：「○P使って入れる／やめる」）は、テストでは すぐ「入れる」を押す
//   （前の 版と同じ流れで 読む。確認 その ものを 見る テストは window.__ocrAskManual = true：test_v251.py）
new MutationObserver(function () { if (window.__ocrAskManual) return; var b = document.querySelector('#ocrMsg [data-ocrask=go]'); if (b && !b.dataset.auto) { b.dataset.auto = '1'; window.__ocrAsked = (window.__ocrAsked || 0) + 1; setTimeout(function () { b.click(); }, 0); } }).observe(document, { childList: true, subtree: true });
// App内課金のかわり：商品・買った結果・届いているのにまだ台帳に入れていない取引・終わらせた取引
window.__iap = { products: [
  { id: 'jp.tengel.app.points500', title: '400ポイント', price: '¥180', kind: 'pack' }, { id: 'jp.tengel.app.points1000', title: '800ポイント', price: '¥350', kind: 'pack' },      // 第4.230版（まさちゃん 11/27 01:07・01:17）：ポイントの 数と 値段
  { id: 'jp.tengel.app.points2000', title: '1,600ポイント', price: '¥700', kind: 'pack' }, { id: 'jp.tengel.app.points4000', title: '3,200ポイント', price: '¥1,400', kind: 'pack' },
  { id: 'jp.tengel.app.sub2000', title: '月3,800Pプラン', price: '¥1,250', kind: 'sub' }, { id: 'jp.tengel.app.sub4400', title: '月7,600Pプラン', price: '¥1,950', kind: 'sub' }, { id: 'jp.tengel.app.sub9200', title: '月12,500Pプラン', price: '¥3,200', kind: 'sub' },
  { id: 'jp.tengel.app.boardcustom', title: '結果ボードカスタム', price: '¥1,500', kind: 'unlock' }, { id: 'jp.tengel.app.wallpack1', title: '壁紙パック', price: '¥1,500', kind: 'unlock' },
  { id: 'jp.tengel.app.bundle1', title: 'お得パック', price: '¥2,200', kind: 'unlock' }],   // 第4.114版：結果ボードカスタム 2,200 → 1,500円・お得パック（2つの セット）2,200円
  buy: {}, unfinished: [], finished: [], current: [], active: [] };
window.webkit = { messageHandlers: { tengel: { postMessage: function (m) {
  window.__bridge.push({ name: m.name, payload: m.payload && m.payload.data ? (m.payload.opt ? { data: '(' + m.payload.data.length + ')', opt: m.payload.opt } : { data: '(' + m.payload.data.length + ')' }) : m.payload });
  var P = m.payload, val = true;
  if (m.name === 'backup') window.__saveBackup(P.text);
  if (m.name === 'share') val = !window.__shareCancel;
  // 第4.228版：opt（読み直し：切り取った 所）は window.__ocrCrop（なければ 何も 読めない）。__ocrLines は減らさない
  if (m.name === 'ocr' && P && P.opt) { (window.__ocrRe = window.__ocrRe || []).push(P.opt); val = typeof window.__ocrCrop === 'function' ? window.__ocrCrop(P.opt) : { ok: true, lines: [], w: 1170, h: 2532, ms: 40 }; }
  else if (m.name === 'ocr') { var L = window.__ocrLines.shift(); val = L ? { ok: true, lines: L, w: 1170, h: 2532, ms: 900 } : { ok: false, error: 'image_rejected' }; }
  if (m.name === 'zoom') { window.__zoom.push(P); val = { zoom: 1, pinch: !P.lock }; }
  if (m.name === 'iap') {
    var I = window.__iap;
    if (P.op === 'products') val = { ok: true, products: I.products };
    else if (P.op === 'buy') { var bf = I.buy[P.id]; val = typeof bf === 'function' ? bf() : (bf || { ok: false, state: 'cancelled' }); }
    else if (P.op === 'unfinished') val = { ok: true, list: I.unfinished };
    else if (P.op === 'finish') { I.finished.push(P.id); I.unfinished = I.unfinished.filter(function (t) { return String(t.id) !== String(P.id); }); val = { ok: true }; }
    else if (P.op === 'restore') val = { ok: true, current: I.current, unfinished: I.unfinished };
    else if (P.op === 'current') val = { ok: true, list: I.current };
    else if (P.op === 'status') val = { ok: true, active: I.active };
    else val = { ok: false, error: 'unknown op' };
  }
  if (m.name === 'notify') {   // 結果確認のお知らせのかわり：許可の状態・入れ直した一覧・押されたお知らせ
    window.__notify = window.__notify || { auth: 'notDetermined', items: [], calls: [], opened: null }; var NN = window.__notify; NN.calls.push(P);
    if (P.op === 'status') val = { ok: true, auth: NN.auth };
    else if (P.op === 'permission') { NN.auth = NN.deny ? 'denied' : 'authorized'; val = { ok: true, granted: NN.auth === 'authorized', auth: NN.auth }; }
    else if (P.op === 'sync') { NN.items = P.items; val = { ok: true, scheduled: P.items.length, auth: NN.auth }; }
    else if (P.op === 'opened') { val = { ok: true, opened: NN.opened }; NN.opened = null; }
    else val = { ok: true, list: NN.items };
  }
  if (m.name === 'marker') {   // キーチェーンのかわり（Python側に持つので、開き直しても残る）
    window.__marker(P).then(function (v) { window.__nativeReply(m.id, true, v); });
    return;
  }
  setTimeout(function () { window.__nativeReply(m.id, true, val); }, 30);
} } } };
"""
OCR_DIR = os.path.join(W, 'testdata', 'ocr')
OCR_LINES = {k: json.load(open(os.path.join(OCR_DIR, k + '.json'), encoding='utf-8'))['lines'] for k in ('a_tanfuku_waku', 'c_sanrentan')}
store = {'backup': None, 'writes': 0, 'markers': {}}
# 結果の画面（にせもの）：6→2→10・払戻（単勝 240円・馬単 1,120円・3連単 12,340円）
RESULT_LINES = [{'text': t, 'x': 0.05, 'y': 0.05 + i * 0.035, 'w': 0.8, 'h': 0.025} for i, t in enumerate(['レース結果 第9競走', '着順 枠 馬番 馬名 性齢 斤量 騎手 タイム 人気', '1 3 6 ハナ 牡4 56.0 きしゅ 1:25.3 1', '2 1 2 フタ 牝3 54.0 きしゅ 1:25.5 2', '3 6 10 トオ 牡5 57.0 きしゅ 1:25.9 3', '4 2 4 ヨン 牡4 56.0 きしゅ 1:26.0 5',
    '払戻金', '単勝 6 240円 1人気', '複勝 6 120円', '馬連 2-6 530円', '馬単 6-2 1,120円', '3連単 6-2-10 12,340円'])]


def gate(pg):
    """アプリを開いた時の画面（19章）：初めては「始める」を押す・2回目からは短い画面をタップ"""
    g = pg.locator('#gate')
    for _ in range(40):
        if not g.count() or g.evaluate('e => e.hidden'):
            return
        if pg.locator('#gateGo').count():
            if not g.evaluate("e => e.classList.contains('fade')"):   # 消えて いく 間（fade）は もう 押さない（消えると ボタンが なくなって 待ちつづける）
                try:
                    pg.locator('#gateGo').click(timeout=3000)
                except Exception:
                    pass
        else:
            try:
                g.click(timeout=500)
            except Exception:
                pass
        pg.wait_for_timeout(150)

try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        # 第4.112版（2026/11/01）：テストの レースは 10月の 日付（2026-10-20・10-21 など）。記録タブは「いまの 月」を 開く ので、
        #   11月に なると 10月の レースが 見えず テストが 止まる → ページの Date だけ 2026/10/01 12:00（日本）から すすめる
        #   （第4.116版：10/30 → 10/01。画像の 読み取りの テストの レース（10月14日 18:05）が「締切済み」に ならない ように、10月の レースが みな 先に なる 日に した）
        #   （時間は ふつうに 流れる。performance・タイマー・アニメーションは そのまま＝Playwright の clock は performance の 記録を 消して しまう ので 使わない）
        _nc = b.new_context
        def _ctx_at_oct01(*a, **k):
            c = _nc(*a, **k)
            c.add_init_script("""(() => { const D = Date, OFF = Date.UTC(2026, 9, 1, 3, 0, 0) - D.now();
              class FD extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + OFF); } static now() { return D.now() + OFF; } }
              FD.UTC = D.UTC; FD.parse = D.parse; window.Date = FD; })();""")
            return c
        b.new_context = _ctx_at_oct01
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ja-JP')

        def save_backup(source, text):
            store['backup'] = text; store['writes'] += 1
        ctx.expose_binding('__saveBackup', save_backup)

        def marker(source, p):
            op, key = p.get('op'), p.get('key')
            if op == 'set':
                store['markers'][key] = p.get('value', '1'); return {'ok': True}
            if op == 'del':
                store['markers'].pop(key, None); return {'ok': True}
            v = store['markers'].get(key)
            return {'ok': True, 'has': v is not None, 'value': v}
        ctx.expose_binding('__marker', marker)
        ctx.route('**/__native/autobackup.json', lambda route: route.fulfill(status=200, content_type='application/json', body=store['backup']) if store['backup'] else route.fulfill(status=404, body='not found'))
        ctx.add_init_script(FAKE)
        ctx.add_init_script("if (!sessionStorage.getItem('seeded')) { localStorage.setItem('tengel.form', %s); sessionStorage.setItem('seeded', '1'); }" % json.dumps(json.dumps(form, ensure_ascii=False)))
        outside = []   # アプリから外への通信（Google のフォントなど）
        ctx.on('request', lambda r: outside.append(r.url) if not r.url.startswith('http://localhost') and not r.url.startswith('data:') and not r.url.startswith('blob:') else None)
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(APPURL); pg.wait_for_timeout(1200)
        # ---- アプリを開いた時の画面（19章）：はじめては3つの文と「はじめる」。拡大は止めている ----
        g = pg.locator('#gate')
        gt = g.inner_text() if g.count() else ''
        check(g.count() == 1 and g.is_visible() and pg.locator('#gateGo').count() == 1 and '競馬の注意' in gt and 'アプリの注意' in gt and 'テンゲルの楽しみ方' in gt and '20歳未満' in gt and '戻せません' in gt and 'お客様が自由に選べます' in gt,
              '初めて開いた：競馬の注意・アプリの注意・楽しみ方と「始める」')
        vp0 = pg.evaluate("document.querySelector('meta[name=viewport]').content")
        check('maximum-scale=1' in vp0 and 'user-scalable=no' in vp0 and any(z.get('lock') for z in pg.evaluate('window.__zoom')), f'開いた時の画面の間は拡大を止める（{vp0}）')
        check(not [w for w in ('大井', 'JRA', 'まさちゃん') if w in gt], '開いた時の画面に出さない言葉がない')
        pg.screenshot(path=os.path.join(W, 't4', 'native_gate.png'))
        gate(pg); pg.wait_for_timeout(500)
        vp1 = pg.evaluate("document.querySelector('meta[name=viewport]').content")
        check(pg.evaluate("document.querySelector('#gate').hidden") and 'maximum-scale=1' in vp1 and 'user-scalable=no' in vp1 and len(pg.evaluate('window.__zoom')) == 1 and all(z.get('lock') and z.get('reset') for z in pg.evaluate('window.__zoom')) and pg.evaluate("getComputedStyle(document.body).touchAction") == 'manipulation',
              f'「始める」→ 画面が開く・第4.267版：拡大は いつも 止めた まま（2本指も ダブルタップも：viewport の user-scalable=no・アプリへの お願いは 1回だけ）（{vp1}）')
        pg.reload(); pg.wait_for_timeout(600)
        g = pg.locator('#gate')
        check(g.count() == 1 and g.is_visible() and pg.locator('#gateGo').count() == 0 and '20歳' in g.inner_text(), '2回目から：短い注意だけ（タップでとばせる）')
        pg.wait_for_timeout(2400)
        check(pg.evaluate("document.querySelector('#gate').hidden"), '約2秒で自動で消える')
        pg.wait_for_timeout(600)
        st = pg.evaluate("({ native: window.__NATIVE, bridge: !!window.TengelNative, sw: !!(navigator.serviceWorker && navigator.serviceWorker.controller), info: window.TengelNative && window.TengelNative.info })")
        check(st['native'] and st['bridge'] and st['info']['version'] == '1.0', f'アプリ版として動く（{st}）')
        pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(300)
        fam = pg.evaluate("[...new Set([...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/[\"']/g, '')))]")
        check({'BIZ UDPGothic', 'Dela Gothic One'} <= set(fam) and not [u for u in outside if 'fonts.g' in u], f'フォントはアプリの中のもの（{fam}）・Google に通信しない（{[u for u in outside if "fonts.g" in u][:2]}）')
        # ---- 設定タブ ----
        pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(500)
        up = pg.locator('#setUpdate')
        check(up.locator('h2').inner_text() == 'アプリの更新' and '1.0（7）' in up.inner_text() and pg.locator('#suCheck').count() == 0 and pg.locator('#nuCheck').count() == 1, '「アプリの更新」：版が出て、Web版の更新ボタン（version.json）はない・App Storeの版を確かめるボタンがある')
        check(pg.locator('#setData h2').inner_text() == 'データの更新', '「データの更新」のカードがある')
        check('アプリを削除すると' in up.inner_text() and 'ホーム画面のアイコン' not in up.inner_text(), 'アプリを削除すると記録が消える注意')
        check(pg.locator('#sbAuto').count() == 1 and '自動でバックアップ' in pg.locator('#setBackup').inner_text(), 'バックアップに「自動バックアップ」の欄')
        # ---- ポイント（4〜8章）：初回プレゼント 8,000P（第4.212版：1,500 → 5,000P・第4.261版：5,000 → 8,000P）・カードの並び・Pカスタム・ミッション ----
        pg.wait_for_timeout(400)
        order = pg.evaluate("[...document.querySelectorAll('#v-set > .card')].slice(0, 3).map(c => c.id)")
        check(order == ['setPoints', 'setCustom', 'setMission'], f'設定タブの上に ポイント・Pカスタム・ミッション（{order}）')
        pt = pg.locator('#setPoints').inner_text()
        check(pg.evaluate('TengelWallet.total()') == 8000 and '8,000P' in pt and pg.evaluate("[...document.querySelectorAll('#setPoints .ptbk b')].map(x => x.innerText)") == ['0P', '0P', '8,000P'] and store['markers'].get('gift-first'), f'初めてのプレゼント 8,000P（獲得ポイント・第4.212版 5,000P → 第4.261版 8,000P）・キーチェーンに印（{list(store["markers"])}）')
        # 第4.59版：上の帯の 所有ポイントと 説明書の 置き場・テスト版の 印は ない
        #   第4.139版（まさちゃん 11/10 11:46「上のところに表示されてる時は、合計のポイントだけ表示するようにして！」）：札は 合計だけ「ポイント 1,500P」（前は「購入 ○P・サブスク ○P」）。内わけは 札の title と、押すと 出る「ポイントの詳細」
        hb = pg.evaluate("(() => { const p = document.querySelector('#ptsPill'), m = document.querySelector('#manBtn'), d = document.querySelector('#dbpill'), b = document.querySelector('header.top .brand'); if (!p || !m || !d) return null; const r = x => x.getBoundingClientRect(); return { txt: p.innerText.replace(/\\s+/g, ' '), afterBrand: b.nextElementSibling === p, order: m.compareDocumentPosition(d) & Node.DOCUMENT_POSITION_FOLLOWING ? 1 : 0, mRight: r(m).right, dLeft: r(d).left, dRight: r(d).right, mTop: r(m).top, dTop: r(d).top, w: innerWidth, tag: !!document.querySelector('#testTag'), gopt: p.dataset.gopt, title: p.title, al: p.getAttribute('aria-label'), segs: p.querySelectorAll('.pp').length }; })()")
        check(hb and hb['txt'] == 'ポイント 8,000P' and hb['segs'] == 1 and '購入' not in hb['txt'] and 'サブスク' not in hb['txt'] and hb['afterBrand'] and hb['gopt'] == 'points' and not hb['tag']
              and all(w in hb['title'] for w in ('合計 8,000P', '購入ポイント 0', 'サブスクポイント 0', '獲得ポイント 8,000', '上限 999,999P')) and 'ポイントの詳細' in hb['al'],
              f'上の帯：ロゴの 右に 所有ポイント「ポイント 8,000P」（合計だけ・1つの 札。内わけは title と 押した 先）・テスト版の 印は ない（{hb}）')
        # 第4.83版（まさちゃん「説明書をポイントの横に配置できない？ その下にミッション、その下にマザーデータ」）：説明書は 所有ポイントの すぐ 右（1段目）・ミッションは 2段目・マザーデータの 札は 3段目（右よせ）
        pg.wait_for_timeout(300)
        hb2 = pg.evaluate("(() => { const r = s => document.querySelector(s).getBoundingClientRect(); const p = r('#ptsPill'), m = r('#manBtn'), d = r('#dbpill'), ms = r('#msBtn'), rv = r('#rsvBtn'), br = r('header.top .brand'); return { pm: Math.abs(p.top - m.top) < 8 && m.left > p.right && m.left - p.right < 20, msBelow: ms.top > m.bottom, dUnder: Math.abs(d.left - br.left) < 1.5 && d.top >= br.bottom && Math.abs((d.top + d.bottom) / 2 - (rv.top + rv.bottom) / 2) < 1.5 && d.right <= rv.left - 6, right: ms.right >= innerWidth - 24, ptsH: Math.round(p.height), order: [...document.querySelector('header.top .top-in').children].map(e => e.id || e.className).join(','),"
                           " manR: +(innerWidth - m.right).toFixed(1), msR: +(innerWidth - ms.right).toFixed(1), pL: +p.left.toFixed(1), brR: +br.right.toFixed(1), rvL: +rv.left.toFixed(1), rvRow: Math.abs(rv.top - ms.top) < 8 && rv.right < ms.left && ms.left - rv.right < 12, pv: +document.querySelector('#ptsPill .pv').getBoundingClientRect().width.toFixed(1), pw: +p.width.toFixed(1) }; })()")
        check(hb and hb['order'] == 1 and hb2['pm'] and hb2['msBelow'] and hb2['dUnder'] and hb2['right'] and hb2['ptsH'] <= 36 and hb2['order'].startswith('brand,ptsPill,manBtn,tbrk2,rsvBtn,msBtn,tbrk,dbpill'),
              f'上の帯：説明書は 所有ポイントの すぐ 右 ／ 2段目に（第4.122版の「結果待ち」と）ミッション ／ データの札は ロゴの 下（第4.230版：まさちゃん 11/26 23:23「テンゲルデータは、テンゲルⅢの文字の下に入れて！」・2段目の 高さ）（{hb2}）')
        # 第4.139版（まさちゃん 11/10 11:32「ポイントと説明書→の方で、画面端に合わせて！」11:37「あと結果待ちと、ポイントの項目の端できるだけ合わせて！」11:38「この一枚目の赤線くらいに合わせて！」）：
        #   説明書は 画面の 右はし（ミッション・マザーデータの 札と 同じ）・ポイントの 札は ロゴの すぐ 右から 説明書まで のびる・結果待ちの 左はしは ポイントの 札の 左はしと 同じ 線
        check(abs(hb2['manR'] - 16) <= 1 and abs(hb2['msR'] - 16) <= 1 and 4 <= hb2['pL'] - hb2['brR'] <= 12 and abs(hb2['rvL'] - hb2['pL']) <= 1 and hb2['rvRow'] and hb2['pw'] >= 130,
              f'第4.139版：説明書・ミッションは 画面の 右はし（右から {hb2["manR"]}・{hb2["msR"]}px）・ポイントの 札は ロゴの すぐ 右（{hb2["brR"]} → {hb2["pL"]}）から のびる（はば {hb2["pw"]}px）・結果待ちの 左はし {hb2["rvL"]} は 札の 左はしと 同じ 線')
        check('アプリを消すと、ポイント・解放したもの・記録はすべて消えて、戻せません' in pt and '1レースの読み込み（画像の読み取りから判定まで）に1,000P使うよ' in pt.replace('\n', '') and '400P' not in pt and '200P' not in pt and '買ったポイントから先に使う' in pt and 'サブスクポイント → 購入ポイント → 獲得ポイント' in pt
              and all(w in pt for w in ('購入ポイント', 'サブスクポイント', '獲得ポイント', 'ポイントは合計999,999Pまで持てるよ', 'あと991,999P入るよ')), 'ポイントのカード：消えることの注意・1レース1,000P（第4.261版）・使う順・内わけ 3つ（購入ポイント・サブスクポイント・獲得ポイント）・上限 999,999P（あと991,999P）')
        cu = pg.locator('#setCustom').inner_text()
        check('Pカスタムで、自分だけのテンゲルを育てよう！' in cu and '初めから：単勝・馬単・3連単' in cu and cu.count('500P') >= 6 and '23,000P' in cu and '15,000P' not in cu and pg.locator('#setCustom [data-pt=unlock1]').count() == 10
              and 'おもちゃを購入' in cu and 'お世話チャレンジ' in cu and 'TENGERカードバトル' in cu and cu.count('1つ 3,000P') == 2 and cu.count('1つ 23,000P') == 2 and pg.locator('#setCustom .ptitem[data-key^="toy:"]').count() == 2,
              'Pカスタム：券種6つ（1つ500P）・マザーデータの枠2つ（23,000P：第4.212版）・おもちゃ 2つ（お世話チャレンジ・TENGERカードバトル：1つ 3,000P）')
        ms = pg.locator('#setMission').inner_text()
        check('今 0レース' in ms and '8レース記録' in ms and '500P' in ms and pg.locator('#setMission [data-pt=claim]').count() == 0, 'ミッション：0レース・次は8レースで500P')
        pg.locator('#setPoints [data-pt=show][data-v=buy]').click(); pg.wait_for_timeout(400)
        pt = pg.locator('#setPoints').inner_text()
        check(pg.locator('#setPoints [data-pt=buy]').count() == 4 and '¥350' in pt and '¥1,400' in pt and '3,200P' in pt and '4,000P' not in pt and '期限なし' in pt, '「ポイントを買う」：パック4つ・App Storeの値段（第4.230版：180・350・700・1,400円で 400・800・1,600・3,200P）')
        pg.locator('#setPoints [data-pt=show][data-v=sub]').click(); pg.wait_for_timeout(400)
        pt = pg.locator('#setPoints').inner_text()
        check(pg.locator('#setPoints [data-pt=buy]').count() == 3 and '月7,600Pプラン' in pt and '月12,500Pプラン' in pt and '¥3,200' in pt and 'おまけ' not in pt and '無料トライアルはないよ' in pt and '30日' in pt, '「サブスク」：3つ（第4.230版：月3,800・7,600・12,500P／おまけの 内わけ なし）・無料トライアルなし・30日')
        pg.locator('#setPoints [data-pt=show][data-v=sub]').click(); pg.wait_for_timeout(200)
        check(pg.locator('#slotList .slotrow.lock').count() == 2 and pg.locator('#slotList .slotrow.lock [data-gopt=custom]').count() == 2, 'マザーデータの2つ目・3つ目は🔒（Pカスタムで解放）')
        pg.screenshot(path=os.path.join(W, 't4', 'native_points.png'), full_page=False)
        pg.wait_for_timeout(1200)
        check(store['writes'] >= 1, f'開いたら自動バックアップを書く（{store["writes"]}回）')
        # ---- このアプリについて ----
        ab = pg.locator('#setAbout')
        last = pg.evaluate("[...document.querySelectorAll('#setExtra > .card')].pop().id")
        check(ab.count() == 1 and last == 'setAbout', f'設定タブの一番下に「このアプリについて」（{last}）')
        at = ab.inner_text()
        check('テンゲル 1.0（7）' in at and 'ご利用にあたって' in at and '約束するものではありません' in at and '馬券は20歳になってから' in at and '0120-683-705' in at, '版・ご利用にあたって（参考情報・20歳・相談先）')
        check(pg.locator('#setAbout a[href^="https://www.cas.go.jp"]').count() == 1 and pg.locator('#setAbout a[href="tel:0120683705"]').count() == 1, '相談窓口のリンクと電話')
        pg.locator('#abNotice summary').click(); pg.wait_for_timeout(100)
        nt = pg.locator('#abNotice').inner_text()
        check('非公式' in nt and '競馬の主催者・団体とは関係ありません' in nt and 'アイホン株式会社のライセンス' in nt and 'Anthropic' not in nt and 'JRA' not in nt and 'WIN5' not in nt,
              '非公式のアプリ・商標の表記（iPhone・Excel。App Store版は競馬の団体・商標の名前を出さない・Claudeも使わない）')
        pg.locator('#abPrivacy summary').click(); pg.wait_for_timeout(100)
        pv = pg.locator('#abPrivacy').inner_text()
        check('CM（紹介動画）' not in pv and '開発者が集めることも、受け取ることもありません' in pv and 'GitHub Pages' in pv and 'Google Fonts' not in pv and pv.count('Google') == pv.count('Google LLC') >= 1 and 'Firebase' in pv and '自動バックアップ' in pv and 'Anthropic' not in pv and 'APIキー' not in pv and '端末の中（iOS・iPadOS の文字認識の機能）で読み取ります' in pv,
              'プライバシーポリシー（App Store版：Google はネットのフレンドの Firebase〈Google LLC〉だけ〈第4.262版〉・Google Fonts なし・自動バックアップ・CMの 項目なし・画像の読み取りは端末の中でAPIキーなし）')
        pg.locator('#abFonts summary').click(); pg.wait_for_timeout(100)
        fo = pg.locator('#abFonts').inner_text()
        check('Kaisei Opti' in fo and 'Kaisei Decol' not in fo and 'M PLUS Rounded 1c' in fo and 'Rounded M+' in fo and '画面で使う文字だけを残した版' in fo and fo.count('Copyright') >= 30, 'フォントのライセンス：着せ替えの字 29ファミリー（使う字だけの版・著作権の表示）も並ぶ（第4弾）')
        check('BIZ UDPGothic' in fo and 'Dela Gothic One' in fo and 'IBM Plex Mono' in fo and 'SIL OPEN FONT LICENSE' in fo and 'Reserved Font Name "Plex"' in fo, 'フォントのライセンス（3つ・OFLの全文）')
        _lg = json.load(open(os.path.join(W, 'legal', 'legal.json'), encoding='utf8'))
        if _lg.get('seller') and _lg.get('email'):      # 第4.258版：販売者名と お問い合わせの メールが 入った
            pg.locator('#abTokusho summary').click(); pg.wait_for_timeout(100)
            tk = pg.locator('#abTokusho').inner_text()
            ml = pg.locator(f'#setAbout a[href="mailto:{_lg["email"]}"]')
            sp = pg.locator(f'#setAbout a[href="{_lg["web"]}support.html"][target=_blank]')
            wv = pg.locator(f'#abPrivacy a[href="{_lg["web"]}privacy.html"][target=_blank]')
            check('販売事業者' in tk and _lg['seller'] in tk and tk.count('請求があった場合は、遅滞なく開示します。') == 2 and _lg['email'] in tk
                  and 'お問い合わせ' in at and ml.count() == 1 and sp.count() == 1 and wv.count() == 1 and '8. お問い合わせ' in pv and _lg['seller'] in pv and _lg['email'] in pv,
                  '販売する人の欄が入った：特商法の表記（販売事業者・所在地と電話番号は「請求があった場合は、遅滞なく開示します。」）・お問い合わせ（メール・サポートのページ）・プライバシーポリシーの お問い合わせと「Webで見る」')
        else:
            check(pg.locator('#abTokusho').count() == 0 and 'お問い合わせ' not in at, '販売する人の欄が空のうちは、特商法の表記・お問い合わせは出さない')
        # ---- 画像の読み取り：App Store版はAPIキーなし（端末の中の文字認識） ----
        oc = pg.locator('#setOcr')
        check(oc.count() == 1 and pg.locator('#soKey').count() == 0 and 'この端末の中' in oc.inner_text() and '料金もかからない' in oc.inner_text() and 'APIキー' not in oc.inner_text(),
              '「画像の読み取り」のカード：APIキーの欄がなく、端末の中で読む・無料と書いてある')
        seturl = pg.evaluate("[...document.querySelectorAll('#v-set .card')].filter(c => c.id !== 'setAbout').map(c => c.innerText).join('\\n')")
        check(not [w for w in ('まさちゃん', '姫に送', 'iPhone', 'LINE') if w in seturl], f'設定タブにお客さん向けでない言い方がない（{[w for w in ("まさちゃん", "姫に送", "iPhone", "LINE") if w in seturl]}）')
        bk0 = json.loads(store['backup'] or '{}')
        check(bk0.get('auto') is True and bk0.get('bets') == [], '最初の自動バックアップは記録0件')
        pg.screenshot(path=os.path.join(W, 't4', 'native_set.png'), full_page=False)
        # ---- 買い目を予約（第2弾・11章）→ 記録に入る → 自動バックアップ ----
        pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(400)
        card = pg.locator('#recCard')
        ct = card.inner_text()
        check(card.locator('h2').inner_text() == '買い目を追加' and pg.locator('#saveJudge').count() == 0 and card.locator('[data-rsv=reserve]').count() == 1 and card.locator('[data-rsv=give]').count() == 1 and '発走 15:40 → 15:55にお知らせ' in ct and card.locator('[data-k=radd] button').count() == 9 and card.locator('.rline').count() == 0 and card.locator('[data-rsv=reserve]').is_disabled(),
              '判定画面の下は「買い目」のカード：「＋券種」9つ（第4.233版：券種ごとの 行を足す・はじめは 行なし＝予約は まだ 押せない）・「買い目を予約」「このレースを諦める」・お知らせの時刻（「判定と結果を保存」はない）')
        check(pg.locator('#result [data-k=zwaku]').count() == 0, '枠複・枠単が 🔒 の間は、判定の ゾーンに 枠を 出さない（第4.122版：解放した 人だけ）')
        check(pg.locator('#result button.hp').count() == 0 and pg.locator('#result #omakaseBtn').count() == 0 and not [t for t in pg.locator('#result .zref').all_inner_texts() if '選んだ馬で' in t],
              '第4.233版：判定の ゾーンは 推奨の 提示だけ（番号を 押して 選ばない・お任せと「選んだ馬で ○%」は 買い目のカードへ）')
        check(card.locator('#omakaseBtn').count() == 1 and pg.locator('#result .rnav').count() == 0, '「テンゲルにお任せ」は 買い目のカードに ある・1つ前のレースはまだない（矢印なし）')
        for t in ('馬単', '馬単', '3連単', '3連単'):
            card.locator(f'[data-k=radd] button[data-v="{t}"]').click(); pg.wait_for_timeout(150)

        def line_pct(i):
            card.locator(f'.rline[data-i="{i}"] [data-k=rlopen]').click(); pg.wait_for_timeout(150)
            x = card.locator(f'.rline[data-i="{i}"] .rlpct'); return x.inner_text() if x.count() else ''
        pct = [line_pct(i) for i in range(4)]
        check([card.locator('.rline .rlt').nth(i).inner_text() for i in range(4)] == ['馬単①', '馬単②', '3連単①', '3連単②'] and pct == ['', '', '', ''],
              f'＋馬単 ×2・＋3連単 ×2 → 推奨（第1・第2）ごとの 行。テンゲルデータの ときは 開いても「選んだ馬で ○%」を 出さない（第4.249版：文字だけ・自分のマザーデータは test_v249：{pct}）')
        card.locator('.rline[data-i="0"] [data-k=rlopen]').click(); pg.wait_for_timeout(150)
        card.locator('.rline[data-i="0"] .rpos[data-side=b] button.num[data-no="6"]').click(); pg.wait_for_timeout(250)
        check(card.locator('.rline[data-i="0"] .rlpct').count() == 0, '馬を 外しても ％は 出ない（テンゲルデータ）')
        card.locator('details[data-k=betsee] summary').click(); pg.wait_for_timeout(200)
        bl = card.locator('.betlist').inner_text()
        check('馬単' in bl and '3連単' in bl and '→' in bl and '合計' in card.locator('.rsvnote').first.inner_text() and '点' not in pg.locator('#result').inner_text(), '「買い目を確認」：券種ごとの組と点数（点数はここだけ・判定の画面には出ない）')
        n0 = store['writes']; pg.evaluate(FIN_ALL); card.locator('[data-rsv=reserve]').click(); pg.wait_for_timeout(900); pg.evaluate("() => { if (window.TengelRsv) TengelRsv.drop(); }")
        check(pg.evaluate('TengelLocal.mem.bets.size') == 1 and pg.evaluate("[...TengelLocal.mem.bets.values()][0].rsv.state") == 'reserved' and pg.evaluate("[...TengelLocal.mem.bets.values()][0].rsv.types.join()") == '馬単,3連単', '「買い目を予約」→ 記録（bets）に rsv（予約中・馬単と3連単）が入る')
        nn = pg.evaluate('window.__notify')
        check([c['op'] for c in nn['calls']][-3:] == ['status', 'permission', 'sync'] and nn['auth'] == 'authorized' and len(nn['items']) == 1 and nn['items'][0]['body'] == '大井 8R はなまる特別' and nn['items'][0]['title'] == '結果を確認しよう！', f'最初の予約で通知を許可 → 発走15分後のお知らせを入れる（{nn["items"][0]["body"] if nn["items"] else "なし"}）')
        import datetime as _dt
        check(nn['items'] and _dt.datetime.utcfromtimestamp(nn['items'][0]['at'] / 1000).strftime('%Y-%m-%d %H:%M') == '2026-10-10 06:55', 'お知らせの時刻＝発走15:40（日本時間）の15分後')
        check('予約済み（結果待ち）' in card.inner_text() and card.locator('[data-rsv=cancel]').count() == 1 and card.locator('[data-rsv=redo]').count() == 1, '予約済みのカード（結果を入れる・予約し直す・予約を消す）')
        check(store['writes'] == n0, 'すぐには書かない（少し待ってまとめて書く）')
        pg.wait_for_timeout(1600)
        bk = json.loads(store['backup'])
        check(store['writes'] == n0 + 1 and len(bk['bets']) == 1 and bk['bets'][0]['id'].startswith('20261010') and bk['bets'][0]['rsv']['state'] == 'reserved', f'予約した記録が自動バックアップに入る（{store["writes"] - n0}回）')
        # APIキーはバックアップに入れない
        pg.evaluate("TengelLocal.ocr.save('sk-ant-test-secret-key', 'std')"); pg.wait_for_timeout(1900)
        check('sk-ant-test-secret-key' not in (store['backup'] or ''), 'APIキーは自動バックアップに入らない')
        pg.evaluate("TengelLocal.ocr.clear()")
        # ---- 画像の読み取り（端末の中）：スクショ2枚（単勝・複勝＋3連単の人気順）→ 入力欄に入る。外には何も送らない ----
        pg.evaluate("window.__ocrLines = %s; window.__bridge = []" % json.dumps([OCR_LINES['a_tanfuku_waku'], OCR_LINES['c_sanrentan']], ensure_ascii=False))
        n_out = len(outside)
        check(pg.locator('#ocrRow').is_visible() and pg.evaluate("typeof window.TengelOCR === 'object' && !!window.TengelOCR.parse"), '「オッズ画像から読み取る」が出ている・表を組み立てる仕組みが入っている')
        pg.locator('#ocrBtn').click(); pg.wait_for_timeout(200)
        check('APIキー' not in pg.locator('#ocrMsg').inner_text(), '押してもAPIキーの案内は出ない（写真を選ぶ）')
        pg.set_input_files('#ocrFile', [os.path.join(OCR_DIR, 'a_tanfuku_waku.jpg'), os.path.join(OCR_DIR, 'c_sanrentan.jpg')]); pg.wait_for_timeout(2500)
        calls = [x for x in pg.evaluate('window.__bridge') if x['name'] == 'ocr']
        got = pg.evaluate("(() => { const f = JSON.parse(localStorage.getItem('tengel.form')); return { venue: document.querySelector('#fVenue').value, r: document.querySelector('#fR').value, dist: document.querySelector('#fDist').value, n: document.querySelector('#fN').value, baba: f.baba, surface: f.surface, rows: f.rows.length, tan6: (f.rows.find(x => x.no === 6) || {}).tan, fuku6: (f.rows.find(x => x.no === 6) || {}).fuku, s1: f.s1, s1c: f.s1combo, s5: f.s5, s10: f.s10, msg: document.querySelector('#ocrMsg').innerText }; })()")
        print('   読み取り:', got)
        check(len(calls) == 2 and all(c['payload']['data'].startswith('(') for c in calls), f'画像2枚をアプリ（端末の中の文字認識）に渡した（{len(calls)}回）')
        check(got['venue'] == '大井' and got['r'] == '9' and got['dist'] == '1400' and got['n'] == '12' and got['baba'] == '良' and got['surface'] == 'ダ', f'レース情報が入力欄に入る（{got["venue"]} {got["r"]}R {got["dist"]}m {got["n"]}頭 {got["baba"]}）')
        # 第4.65版：App Store版は 複勝を 読まない（欄は 空のまま・「読めなかった：複勝」とも 言わない）
        check(got['rows'] == 12 and got['tan6'] == '2.4' and got['fuku6'] == '' and got['s1'] == '18.5' and got['s1c'] == '6-2-10' and got['s5'] == '41.3' and got['s10'] == '84', '単勝12頭と3連単1位・5位・10位が入る・複勝は 読まない（空）')
        check('読み取った' in got['msg'] and '単勝12頭' in got['msg'] and '読めなかった' not in got['msg'] and '複勝' not in got['msg'], f'読み取れたもののお知らせ（複勝の 文字は ない）（{got["msg"][:60]}）')
        # 第4.170版：画像に 写って いた 馬の 名前（馬番ごと）も 入力と いっしょに 持つ（くわしくは test_names.py）
        nm0 = pg.evaluate("(() => { const f = JSON.parse(localStorage.getItem('tengel.form')); return { names: f.names || null, nkey: f.nkey || '' }; })()")
        check(bool(nm0['names']) and len(nm0['names']) == 12 and nm0['names'].get('6') == 'ミラクルアロー' and nm0['names'].get('10') == 'ロイヤルステップ' and bool(nm0['nkey']) and '馬名12頭' in got['msg'],
              f'第4.170版：画像の 馬の名前（馬番ごと 12頭）が 入力に入る・お知らせに「馬名12頭」（{(nm0["names"] or {}).get("6")}）')
        check('単勝と3連単人気順のスクショを1〜3枚' in pg.locator('#ocrHint').inner_text() and '複勝' not in pg.locator('#ocrHint').inner_text(), 'ボタンの 横の 案内は「単勝と3連単人気順のスクショを1〜3枚」')
        check(len(outside) == n_out, '読み取りで外に通信しない')
        # 何も読めない画像（表がない）→ いまの入力はそのまま
        pg.evaluate("window.__ocrLines = [[{ text: 'ようこそ', x: 0.1, y: 0.1, w: 0.3, h: 0.03 }]]")
        pg.set_input_files('#ocrFile', [os.path.join(OCR_DIR, 'c_sanrentan.jpg')]); pg.wait_for_timeout(1500)
        check('見つからなかった' in pg.locator('#ocrMsg').inner_text() and pg.evaluate("JSON.parse(localStorage.getItem('tengel.form')).rows.length") == 12 and pg.locator('#fR').input_value() == '9', '表のない画像：案内を出して、今の入力はそのまま')
        pg.screenshot(path=os.path.join(W, 't4', 'native_ocr.png'), full_page=False)
        # ---- 読み込みで 1,000P を使う（第4.212版：200 → 400P・第4.230版：400 → 800P・第4.261版：800 → 1,000P）・同じレースの読み直しは 0P・券種の🔒・マザーデータの🔒 ----
        check(pg.evaluate('TengelWallet.total()') == 7000 and '1,000P使ったよ' in got['msg'] and '1レース 1,000P' in pg.locator('#ocrHint').inner_text(), f'読み込みで1,000P使った（残り {pg.evaluate("TengelWallet.total()")}P・第4.261版：使った 数も「1,000P」と 3けたごとに「,」）・ボタンの横に残りのP')
        pid = pg.evaluate("JSON.parse(localStorage.getItem('tengel.form')).pid")
        check(bool(pid) and pg.evaluate("TengelWallet.events().filter(e => e.kind === 'spend').length") == 1, '読み込んだしるし（pid）が入力に残る')
        pg.evaluate("window.__ocrLines = %s" % json.dumps([OCR_LINES['a_tanfuku_waku']], ensure_ascii=False))
        pg.set_input_files('#ocrFile', [os.path.join(OCR_DIR, 'a_tanfuku_waku.jpg')]); pg.wait_for_timeout(1800)
        check(pg.evaluate('TengelWallet.total()') == 7000 and '0P' in pg.locator('#ocrMsg').inner_text() and pg.evaluate("JSON.parse(localStorage.getItem('tengel.form')).pid") == pid, '同じレースをもう一度読んでも 0P（同じ pid）')
        check(pg.locator('#fRname').is_visible() and pg.locator('#fStart').input_value() == '18:05', '発走時刻（18:05）が入る・レース名の欄がある')
        # 別のレース（10R）を読む → また1,000P
        def lines_r(src, r):
            return [dict(l, text=l['text'].replace('第9競走', f'第{r}競走').replace('9R', f'{r}R')) for l in src]
        #   第4.251版：別の レースを 読む ときは 前の レースの オッズ（3連単1位）を 引きつがない → 3連単の 画像も いっしょに 読む（前の 版は 9R の 3連単1位が 10R に のこって いた）
        pg.evaluate("window.__ocrLines = %s" % json.dumps([lines_r(OCR_LINES['a_tanfuku_waku'], 10), lines_r(OCR_LINES['c_sanrentan'], 10)], ensure_ascii=False))
        pg.set_input_files('#ocrFile', [os.path.join(OCR_DIR, 'a_tanfuku_waku.jpg'), os.path.join(OCR_DIR, 'c_sanrentan.jpg')]); pg.wait_for_timeout(1800)
        check(pg.evaluate('TengelWallet.total()') == 6000 and pg.locator('#fR').input_value() == '10' and pg.evaluate("JSON.parse(localStorage.getItem('tengel.form')).pid") != pid, '別のレース（10R）を読むと また1,000P・新しい pid')
        # 9Rに戻して記録 → ミッションに数える（200Pを使ったレース）
        pg.evaluate("window.__ocrLines = %s" % json.dumps([OCR_LINES['a_tanfuku_waku'], OCR_LINES['c_sanrentan']], ensure_ascii=False))
        pg.set_input_files('#ocrFile', [os.path.join(OCR_DIR, 'a_tanfuku_waku.jpg'), os.path.join(OCR_DIR, 'c_sanrentan.jpg')]); pg.wait_for_timeout(1800)
        check(pg.evaluate('TengelWallet.total()') == 6000 and pg.locator('#fR').input_value() == '9', '9Rに戻しても 0P（払ったレース）')
        # 第4.230版（まさちゃん 2026/11/27 01:18「1レース読み込み800Pにして！」・答え「5連も800P」）：読み込みが 400 → 800P に なった ぶん（2レースで ＋800P）を テスト用に 足して、
        #   この あとの 数（Pカスタム・おもちゃ・買う・サブスク・ミッション・壁紙）を 前の 版と 同じに する（4,200P から）
        # 第4.261版（まさちゃん 2026/12/03 21:15「1レース読み込み1000Pに変更して！」・「初回プレゼントは5000Pから8000Pに変更して！」）：初回 8,000P・読み込み 1,000P で 9R・10R の あと6,000P
        #   → 財布の 口で 架空の 2レース（2020年1月1日 テスト 1R・2R）を 読んだ ことに して（−2,000P）、テスト用に 200P 足す → 4,200P（この あとの 数は 前の 版と 同じ）
        rf = pg.evaluate("async () => { const a = await TengelWallet.readCharge({ form: {}, ocr: { date: '2020-01-01', venue: 'テスト', r: 1 } }); const b = await TengelWallet.readCharge({ form: {}, ocr: { date: '2020-01-01', venue: 'テスト', r: 2 } }); return [a.charged, b.charged, TengelWallet.total()]; }")
        check(rf == [True, True, 4000] and pg.evaluate("TengelWallet.grant('test-read1000', 200, 'テストの 足し')") is True and pg.evaluate('TengelWallet.total()') == 4200 and pg.evaluate('TengelWallet.balance().free') == 4200,
              f'テスト用に 架空の 2レースを 読んで（−2,000P）200P足す → 4,200P（獲得ポイント 4,200P：この あとは 前の 版と同じ 数）（{rf}）')
        check(pg.locator('#result .rnav').count() == 1 and '前のレース（大井10R）' in pg.locator('#result .rnav').inner_text() and pg.locator('#result [data-rnav=next]').is_disabled(), '1つ前のレース（10R）に戻る矢印が出る')
        card = pg.locator('#recCard')
        tb = card.locator('[data-k=radd] button')
        check(tb.count() == 9 and card.locator('[data-k=radd] button.lock').count() == 6 and card.locator('[data-k=radd] button[data-v=枠複]').count() == 1 and card.locator('[data-k=radd] button[data-v=単勝]:not(.lock)').count() == 1,
              '券種は9つ（枠複・枠単も）。単勝・馬単・3連単の他は🔒')
        card.locator('[data-k=radd] button[data-v=複勝]').click(); pg.wait_for_timeout(200)
        check(card.locator('.rline').count() == 0 and 'Pカスタム' in pg.locator('#toast').inner_text(), '🔒の券種は足せない（Pカスタムの案内）')
        chips = pg.locator('#slotJudge .slotchip')
        check(chips.count() == 4 and pg.locator('#slotJudge .slotchip.lock').count() == 2 and [c.inner_text().replace('\n', ' ') for c in chips.all()] == ['テンゲルデータ', 'マザーデータ① 空', 'マザーデータ② 🔒', 'マザーデータ③ 🔒'],
              f'判定画面の データの 切り替え（第4.123版）：テンゲルデータ（数は 出さない）・マザーデータ①（初めから・空）・②③は🔒（{[c.inner_text().replace(chr(10), " ") for c in chips.all()]}）')
        pg.locator('#slotJudge .slotchip.lock').first.click(); pg.wait_for_timeout(200)
        check('Pカスタム' in pg.locator('#toast').inner_text() and pg.evaluate('TengelLocal.slots.active()') == 1, '🔒の枠は使えない（Pカスタムの案内）')
        for t in ('単勝', '馬単', '馬単'):
            card.locator(f'[data-k=radd] button[data-v="{t}"]').click(); pg.wait_for_timeout(150)
        pg.evaluate(FIN_ALL); card.locator('[data-rsv=reserve]').click(); pg.wait_for_timeout(900); pg.evaluate("() => { if (window.TengelRsv) TengelRsv.drop(); }")
        b9 = pg.evaluate("[...TengelLocal.mem.bets.values()].find(b => b.r === 9) || null")
        check(b9 and b9.get('pid') == pid and b9.get('start') == '18:05' and b9['rsv']['types'] == ['単勝', '馬単'] and pg.evaluate('TengelWallet.countedN()') == 1, f'9Rを予約（単勝・馬単）：記録に pid・発走時刻が入る・ミッションに1レース数えた（{pg.evaluate("TengelWallet.countedN()")}）')
        b8 = pg.evaluate("[...TengelLocal.mem.bets.values()].find(b => b.r === 8) || null")
        check(isinstance(b9.get('names'), dict) and len(b9['names']) == 12 and b9['names'].get('2') == 'テンゲルクイーン' and 'pn' not in b9 and 'names' not in b8,
              '第4.170版：画像を 読んで 予約した 記録（9R）に 馬の名前（names）が 入る・手で入れた 8R には入らない')
        check(pg.evaluate('TengelLocal.mem.bets.size') == 2 and len(pg.evaluate('window.__notify.items')) == 2, '最初の8R（200Pを使っていない）は数えない・お知らせは2件（8R・9R）')
        # ---- 一つ前のレース（11.3）：← で 10R に戻る・→ で 9R へ。ポイントは使わない ----
        pg.locator('#result [data-rnav=prev]').click(); pg.wait_for_timeout(400)
        check(pg.locator('#fR').input_value() == '10' and '1つ前のレース（大井10R）を見ています' in pg.locator('#result .rnav').inner_text() and pg.locator('#result [data-rnav=prev]').is_disabled() and pg.evaluate('TengelWallet.total()') == 4200, '← 前のレース → 10R（ポイントは使わない）')
        pg.locator('#recCard [data-rsv=give]').click(); pg.wait_for_timeout(700)
        b10 = pg.evaluate("[...TengelLocal.mem.bets.values()].find(b => b.r === 10) || null")
        check(b10 and b10['rsv']['state'] == 'given' and '諦めたレース' in pg.locator('#recCard').inner_text() and pg.evaluate('TengelWallet.countedN()') == 2, '戻った10Rを「このレースを諦める」→ 諦めたレース・ミッションに数える（2レース）')
        pg.locator('#result [data-rnav=next]').click(); pg.wait_for_timeout(400)
        check(pg.locator('#fR').input_value() == '9' and '今のレース' in pg.locator('#result .rnav').inner_text(), '次のレース → 9R に戻る')
        # ---- テンゲルにお任せ（第4.233版：買い目の カードの 中）：行ごと・着ごとに 推奨ゾーンの 中から ランダム（どの 行も 1点 以上）----
        pg.locator('#recCard [data-rsv=redo]').click(); pg.wait_for_timeout(300)
        check([pg.locator('#recCard .rline .rlt').nth(i).inner_text() for i in range(pg.locator('#recCard .rline').count())] == ['単勝①', '馬単①', '馬単②'], '「選び直して予約し直す」→ 予約の 行（単勝①・馬単①・馬単②）が もどる')
        pg.locator('#recCard #omakaseBtn').click(); pg.wait_for_timeout(300)
        om = pg.evaluate("(() => { const f = JSON.parse(localStorage.getItem('tengel.form')); return f.rl ? f.rl.lines : null; })()")
        allok = bool(om) and len(om) == 3 and all(len(l['a']) >= 1 and (l['ty'] == '単勝' or len(l['b']) >= 1) for l in om)
        check(allok and 'お任せで選んだよ' in pg.locator('#toast').inner_text(), f'テンゲルにお任せ：行ごと・着ごとに 1頭以上（{json.dumps(om, ensure_ascii=False)[:80]}）')
        pg.evaluate(FIN_ALL); pg.locator('#recCard [data-rsv=reserve]').click(); pg.wait_for_timeout(900); pg.evaluate("() => { if (window.TengelRsv) TengelRsv.drop(); }")
        b9b = pg.evaluate("[...TengelLocal.mem.bets.values()].find(b => b.r === 9)")
        check(pg.evaluate('TengelLocal.mem.bets.size') == 3 and [(l['ty'], l['a'], l['b']) for l in b9b['rsv']['lines']] == [(l['ty'], l['a'], l['b']) for l in om] and pg.evaluate('TengelWallet.countedN()') == 2,
              '選び直して予約し直す → 同じレースは1つ（上書き・お任せで 選んだ 行の まま）・ミッションは1回のまま')
        # 推奨の 馬 ぜんぶ に もどして（単勝・馬単）予約し直す（結果のテストを決まった形にするため）。開き直してから
        pg.reload(); pg.wait_for_timeout(700); gate(pg); pg.wait_for_timeout(1200)
        pg.locator('#recCard [data-rsv=redo]').click(); pg.wait_for_timeout(300)
        for i in range(3):      # 推奨の ボタン（いまの 推奨）を 押すと その 推奨の 馬 ぜんぶ に もどる
            pg.locator(f'#recCard .rline[data-i="{i}"] [data-k=rlopen]').click(); pg.wait_for_timeout(150)
            pg.locator(f'#recCard .rline[data-i="{i}"] [data-k=rltpl] button[aria-pressed=true]').click(); pg.wait_for_timeout(150)
        pg.evaluate(FIN_ALL); pg.locator('#recCard [data-rsv=reserve]').click(); pg.wait_for_timeout(900); pg.evaluate("() => { if (window.TengelRsv) TengelRsv.drop(); }")
        b9c = pg.evaluate("[...TengelLocal.mem.bets.values()].find(b => b.r === 9)")
        check(b9c['rsv']['points'] == 18 and b9c['stake'] == 1800 and len(b9c['rsv']['bets']['単勝']) == 3 and len(b9c['rsv']['bets']['馬単']) == 15, f'A層（人気→人気・人気→中穴）全部で 単勝3点・馬単15点（{b9c["rsv"]["points"]}点・{b9c["stake"]}円）')
        # ---- 記録タブ：予約レース／諦めたレースの欄 → 結果入力（結果の画像・払戻）→ 券種ごとの結果（12章） ----
        pg.click('.tabbar button[data-tab=rec]'); pg.wait_for_timeout(600)
        top = pg.locator('#recList .rsvtop')
        tt = top.inner_text() if top.count() else ''
        check(top.count() == 1 and '予約レース' in tt and '結果待ち 2件' in tt and '諦めたレース（1件）' in tt and top.locator('.lrow').count() == 3 and pg.locator('#recList .dgroup').count() == 0, f'記録タブの上に 予約レース（8R・9R）と 諦めたレース（10R）。月の一覧には出ない（{tt[:40]}）')
        top.locator(f'.lrow[data-id="{b9c["id"]}"] .lmain').click(); pg.wait_for_timeout(500)
        f9 = pg.locator('#recList .rsvf')
        # 第4.65版：まず 結果だけ（mode=result）。金額の 欄は 結果を 決めた あと（演出の あと）に 出る
        check(f9.count() == 1 and f9.get_attribute('data-mode') == 'result' and f9.locator('[data-k=p1]').count() == 1 and f9.locator('[data-k=res]').count() == 0 and f9.locator('details[data-k=betsee]').count() == 0 and f9.locator('[data-k=betsee] [data-k=betshow] button[data-v="0"][aria-pressed=true]').count() == 1 and f9.locator('[data-k=betlist]').is_hidden() and f9.locator('[data-k=stake]').count() == 0 and f9.locator('[data-k=mslot]').count() == 0 and f9.locator('[data-k=note]').count() == 0
              and f9.locator('[data-act=rsave]').inner_text() == '結果を決める' and '金額は後からでも入れられるよ' in f9.inner_text() and '結果待ち' in f9.locator('[data-k=status]').inner_text(),
              '結果入力の欄（第4.65版）：まず 結果だけ（1〜3着の馬番・取消・中止・発走・画像）。買い目は非表示から（第4.241版：「買い目を表示」の オン／オフ は オフ）・金額・マザーデータ・メモの 欄は まだない・「結果を決める」・結果待ち')
        nmv = lambda box: [box.locator(f'[data-k=nm{i}]').input_value() for i in (1, 2, 3)]
        check(f9.locator('.pln .pnr input').count() == 3 and nmv(f9) == ['', '', ''] and '1〜3着の馬の名前' in f9.inner_text(), '第4.170版：結果の 欄に「1〜3着の馬の名前」の欄 3つ（初めは 空）')
        check(f9.locator('[data-act=rdel]').count() == 1 and f9.locator('[data-act=load]').count() == 1 and pg.locator(f'#recList .lrow[data-id="{b9c["id"]}"]').inner_text().count('保存した判定') == 0 and '判定（' not in pg.locator(f'#recList .lrow[data-id="{b9c["id"]}"] .ledit').inner_text(),
              'App Store版：行の 下に「保存した判定（STEP0〜T3）」と 判定の 1行（層・比・ゾーン）は 出さない')
        pg.evaluate("window.__ocrLines = %s" % json.dumps([RESULT_LINES], ensure_ascii=False))
        f9.locator('[data-k=rimgfile]').set_input_files([os.path.join(OCR_DIR, 'c_sanrentan.jpg')]); pg.wait_for_timeout(1800)
        vals = {k: f9.locator(f'[data-k={k}]').input_value() for k in ('p1', 'p2', 'p3', 'cancel')}
        check(vals == {'p1': '6', 'p2': '2', 'p3': '10', 'cancel': ''} and '読み取った' in f9.locator('[data-k=hint]').inner_text() and '1着 6（1番人気）' in f9.locator('[data-k=plab]').inner_text(), f'結果の画像から 1〜3着の馬番が入る（{vals}）')
        check(nmv(f9) == ['ミラクルアロー', 'テンゲルクイーン', 'ロイヤルステップ'] and '馬の名前' in f9.locator('[data-k=hint]').inner_text(),
              f'第4.170版：結果の 画像を 読むと 1〜3着の名前の 欄にも入る（記録に ある オッズの画像の 名前が 先：{nmv(f9)}）')
        b9pay = pg.evaluate("[...TengelLocal.mem.bets.values()].find(b => b.r === 9).rsv.result")
        check('的中' in f9.locator('[data-k=status]').inner_text() and f9.locator('.betlist .hitc').count() == 2 and f9.locator('[data-k=payout]').count() == 0 and '「結果を決める」を押してね' in f9.locator('[data-k=hint]').inner_text(),
              '当たった組（単勝 6・馬単 6→2）に色・的中。払戻の 欄は まだない（画像の 払戻は 次の 金額の 欄に入る）')
        pg.evaluate("window.__fxEv = []; document.addEventListener('tengel:fx', e => window.__fxEv.push(e.detail.phase + ':' + e.detail.kind))")
        f9.locator('[data-act=rsave]').click(); pg.wait_for_timeout(1200)
        b9d = pg.evaluate("[...TengelLocal.mem.bets.values()].find(b => b.r === 9)")
        check(b9d['rsv']['state'] == 'done' and b9d['rsv']['judged']['state'] == '的中' and b9d['rsv']['judged']['per'] == {'単勝': '的中', '馬単': '的中'} and [b9d['n1'], b9d['n2'], b9d['n3']] == [6, 2, 10] and [b9d['p1'], b9d['p2'], b9d['p3']] == [1, 2, 3] and b9d['payout'] is None and b9d['stake'] == 1800 and b9d['rsv']['result']['pay']['単勝'] == {'6': 240},
              f'「結果を決める」→ 券種ごとに的中・着順（馬番と人気）が記録に入る・購入額は 予約の 点数×100円・払戻は まだ 空（画像の 払戻の 表は 記録に）（payout={b9d["payout"]}）')
        check(b9d.get('pn') == ['ミラクルアロー', 'テンゲルクイーン', 'ロイヤルステップ'] and len(b9d.get('names') or {}) == 12 and b9d['names'].get('6') == 'ミラクルアロー', f'第4.170版：記録に 1〜3着の名前（pn）が 入る・馬番ごとの 名前は 記録の まま（{b9d.get("pn")}）')
        # ---- 的中ボタン（第3弾・10章）：単勝・馬単の当たり（3連単なし）→ 的中の PUSH → タップ → いつものボード（券種ごとの結果・お金なし）→ とじる ----
        ov = pg.locator('#fxOv')
        sx = pg.evaluate('TengelFx.sfxState()')
        check(ov.count() == 1 and ov.locator('.fxs .ov .push').count() == 1 and ov.locator('.push.big').count() == 0 and pg.evaluate('TengelFx.current()') == {'kind': 'hit', 'phase': 'push', 'quiet': False, 'theme': None, 'film': 0, 'pk': 0, 'pz': 1, 'art': 'pb_default.webp' if PIC else ''} and ov.locator('.push.pim .pimg').count() == (1 if PIC else 0) and pg.evaluate('document.documentElement.classList.contains("fxon")') and pg.evaluate('window.__zoom').pop().get('lock') is True,
              f'保存 → 的中のPUSH が出る（3連単なしの当たり＝的中・第4.148版：絵が あれば「いつもの」の 絵）・拡大は止める（{pg.evaluate("TengelFx.current()")}）')
        check(sx['ctx'] and sx['fetched'] and 'sfx_hit_push.m4a' in pg.evaluate("performance.getEntriesByType('resource').map(e => e.name).join()"), f'「結果を保存」を押したときに音の準備（AudioContext・音のファイルを読む）（{sx}）')
        # 第4.109版：保存の たびに 音 15こ・動画 4本・絵 ぜんぶを 読むのを やめた → PUSH の 音 3こ ＋ 出す 演出（的中）の 音だけ・動画は 作らない
        res9 = pg.evaluate("performance.getEntriesByType('resource').map(e => e.name.split('/').pop())")
        check(sorted(sx['keys']) == ['big_push', 'fz_push', 'hit', 'hit_push'] and pg.locator('#fxVh video').count() == 0
              and not any(n.endswith('.mp4') or n.startswith(('sfx_sgd', 'sfx_spg', 'sfx_zp', 'sfx_pc', 'sfx_sd', 'sfx_nd', 'sfx_gk', 'sfx_fz.', 'fz_n', 'pm_', 'sgd_last', 'sd_last', 'nd_last', 'gk_last')) for n in res9),
              f'保存の たびに 読むのは PUSHの音 3こと 出す 演出（的中）の 音だけ・他の 演出の 音・動画・絵は 読まない（第4.109版）（{sorted(sx["keys"])}・動画 {pg.locator("#fxVh video").count()}）')
        check(pg.locator('#toast').is_hidden() or '保存できたよ' not in pg.locator('#toast').inner_text(), '演出が出るときは、お知らせの帯は出さない（ボードが結果を見せる）')
        f9 = pg.locator('#recList .rsvf')
        check(f9.get_attribute('data-mode') == 'amount' and '結果を記録したよ（的中）' in f9.locator('[data-k=savemsg]').inner_text() and '単勝 的中' in f9.locator('[data-k=savemsg]').inner_text(), '演出の うしろで 行は 金額の 欄（mode=amount）に 入れかわる・欄の下には 結果を記録したよ（券種ごとの結果）')
        ov.locator('.push').click(force=True); pg.wait_for_timeout(2300)
        rb = ov.locator('.rb')
        rows = ov.locator('.rb .brows li')
        check(ov.locator('.fxs .ov.hit').count() == 1 and rb.count() == 1 and 'hit' in rb.get_attribute('class') and 't-default' in rb.get_attribute('class') and rb.locator('.bh').inner_text() == '的中！' and rb.locator('.bsub').inner_text() == '9Rの券種ごとの結果',
              f'タップ → 的中の演出 → いつものボード「的中！」「9Rの券種ごとの結果」（{rb.locator(".bh").inner_text()}）')
        check(rows.count() == 2 and rows.nth(0).locator('.bt').inner_text() == '単勝' and rows.nth(0).locator('.rs').inner_text() == '的中' and rows.nth(0).locator('.bc .n').all_inner_texts() == ['6'] and rows.nth(1).locator('.bt').inner_text() == '馬単' and rows.nth(1).locator('.bc .n').all_inner_texts() == ['6', '2'] and rows.nth(1).locator('.bc .ar').inner_text() == '→' and '円' not in rb.inner_text() and rb.locator('.btot').count() == 0,
              f'ボードの行は 券種ごと（単勝 的中 6・馬単 的中 6→2）・お金は出さない（{rb.inner_text()[:60]!r}）')
        check(pg.evaluate('window.__fxEv') == ['push:hit', 'reveal:hit'], f'合図：push → reveal（{pg.evaluate("window.__fxEv")}）')
        ov.locator('.close').click(force=True); pg.wait_for_timeout(400)
        b9e = pg.evaluate("[...TengelLocal.mem.bets.values()].find(b => b.r === 9)")
        check(pg.locator('#fxOv').count() == 0 and pg.evaluate('TengelFx.current()') is None and not pg.evaluate('document.documentElement.classList.contains("fxon")') and pg.evaluate('window.__zoom').pop().get('lock') is True and 'user-scalable=no' in pg.evaluate("document.querySelector('meta[name=viewport]').content") and b9e['rsv'].get('fx') == 'hit',
              f'「閉じる」→ 記録の画面に戻る・第4.267版：拡大は 止めた まま・記録に出した印（rsv.fx）（{b9e["rsv"].get("fx")}）')
        # 第4.65版：演出の あとは 金額の 欄（結果の 欄は ない）。払戻は 結果の 画像から（単勝 240・馬単 1120）・購入額は 点数×100円・「金額の入力は後からでもできるよ」
        f9 = pg.locator('#recList .rsvf')
        check(f9.count() == 1 and f9.get_attribute('data-mode') == 'amount' and f9.locator('[data-k=p1]').count() == 0 and f9.locator('[data-k=stake][data-t="単勝"]').input_value() == '300' and f9.locator('[data-k=stake][data-t="馬単"]').input_value() == '1500'
              and f9.locator('[data-k=payout][data-t="単勝"]').input_value() == '240' and f9.locator('[data-k=payout][data-t="馬単"]').input_value() == '1120' and f9.locator('[data-k=mslot]').count() == 1 and f9.locator('[data-k=note]').count() == 1
              and '金額の入力は後からでもできるよ' in f9.inner_text() and f9.locator('[data-act=rsave]').inner_text() == '記録する' and f9.locator('[data-act=rlater]').inner_text() == '後で入れる' and '的中' in f9.locator('[data-k=status]').inner_text(),
              '演出のあと：金額の 欄だけ（券種ごとの 購入額 → 払戻（画像の 払戻が 入っている）・マザーデータ・メモ）・「記録する」「後で入れる」・「金額の入力は後からでもできるよ！」')
        f9.locator('[data-act=rsave]').click(); pg.wait_for_timeout(900)
        b9f = pg.evaluate("[...TengelLocal.mem.bets.values()].find(b => b.r === 9)")
        f9 = pg.locator('#recList .rsvf')
        check(pg.locator('#fxOv').count() == 0 and b9f['payout'] == 1360 and b9f['stake'] == 1800 and b9f['amt']['単勝'] == {'stake': 300, 'payout': 240} and '金額を記録したよ（的中）' in f9.locator('[data-k=savemsg]').inner_text()
              and f9.get_attribute('data-mode') == 'edit' and f9.locator('[data-k=p1]').count() == 1 and f9.locator('[data-k=stake]').count() == 2 and f9.locator('[data-act=rsave]').inner_text() == '記録を保存' and f9.locator('[data-act=rdel]').inner_text() == '記録を消す',
              f'「記録する」→ 払戻の 合計1,360円が 記録に 入る・演出は 出ない・行は 全部の 欄（後から 直す 形・mode=edit）に（payout={b9f["payout"]}）')
        check(b9f.get('pn') == ['ミラクルアロー', 'テンゲルクイーン', 'ロイヤルステップ'] and nmv(f9) == ['ミラクルアロー', 'テンゲルクイーン', 'ロイヤルステップ'], '第4.170版：金額を 記録しても 名前は そのまま・後から 直す 形の 欄に 保存した 名前が出る')
        # 同じ記録を保存し直しても、もう出さない（あとで記録を直したとき）
        f9.locator('[data-act=rsave]').click(); pg.wait_for_timeout(900)
        check(pg.locator('#fxOv').count() == 0 and '保存できたよ' in pg.locator('#toast').inner_text(), '結果を記録済みの記録を保存し直す → 演出は出ない（お知らせの帯だけ）')
        check(pg.evaluate("TengelWallet.board.info().streak") == 1, f'第4.91版 結果ボードカスタムの 連続的中の 数（第4.113版：出世馬は 消した・数は 残す）：結果が 初めて 決まった 的中で 1・金額の 記録・保存し直しでは 数えない（{pg.evaluate("TengelWallet.board.info().streak")}）')
        pg.wait_for_timeout(500)
        # ---- 思い出記録（第4.115版・まさちゃん「思い出記録機能を追加する。記録内容 レース名 日付 買い目 結果 金額:購入、回収」「思い出レース表示用の思い出ボードを作成する」）----
        #      記録を 直す 画面の ボタン → 記録に mem → 思い出のレースの 欄・行の 印 → 思い出ボード（種類の ボード ＋ 記録の カード）→ とじる → 絞り込み → ど的中の わく ①② → 外す → バックアップ
        f9 = pg.locator('#recList .rsvf')
        mc = pg.locator('#rFilters [data-f=mem]')
        d9 = b9c['date']; ymd9 = f'{int(d9[:4])}年{int(d9[5:7])}月{int(d9[8:10])}日'; md9 = f'{int(d9[5:7])}/{int(d9[8:10])}'   # テストの 9R の 日付（記録の まま）
        check(f9.get_attribute('data-mode') == 'edit' and f9.locator('[data-act=memtog]').inner_text() == '思い出のレースに記録する' and f9.locator('[data-act=memopen]').count() == 0 and pg.locator('#recList .memtop').count() == 0
              and mc.count() == 1 and mc.inner_text() == '思い出' and not pg.evaluate("document.querySelector('#rFilters [data-f=mem]').hidden"),
              '第4.115版 思い出記録：記録を 直す 画面（mode=edit）に「思い出のレースに記録する」・まだ 思い出の 欄は ない・絞り込みに「思い出」')
        f9.locator('[data-act=memtog]').click(); pg.wait_for_timeout(800)
        b9m = pg.evaluate("[...TengelLocal.mem.bets.values()].find(b => b.r === 9)")
        mt = pg.locator('#recList .memtop')
        check(isinstance(b9m.get('mem'), dict) and bool(b9m['mem'].get('at')) and 'v' not in b9m['mem'] and pg.locator('#recList .memchoose').count() == 0 and '思い出のレースに記録したよ' in pg.locator('#toast').inner_text(),
              f'押すと 記録に mem（記録した 時だけ・的中は ど的中の わくを 聞かない）・お知らせの 帯（{b9m.get("mem")}）')
        check(mt.count() == 1 and '思い出のレース' in mt.locator('h3').inner_text() and '1件' in mt.locator('h3').inner_text() and mt.locator('.lrow.memrow').count() == 1 and mt.locator('.memrow').get_attribute('data-mid') == b9c['id']
              and mt.locator('.memrow .k').inner_text().startswith(md9) and '的中' in mt.locator('.memrow .s').inner_text() and '1着 6（1番人気）' in mt.locator('.memrow .s').inner_text() and '1,800→1,360' in mt.locator('.memrow .lmoney').inner_text()
              and pg.locator(f'#recList .lrow:not(.memrow)[data-id="{b9c["id"]}"] .chip.memchip').inner_text() == '思い出',
              f'記録タブの 上に「思い出のレース」の 欄（{md9} 9R・的中・1〜3着・購入→回収）・月の 一覧の 行に「思い出」の 印（{mt.locator(".memrow .s").inner_text()[:40]}）')
        f9 = pg.locator('#recList .rsvf')
        check(f9.count() == 1 and f9.get_attribute('data-mode') == 'edit' and f9.locator('[data-act=memopen]').inner_text() == '思い出ボードを見る' and f9.locator('[data-act=memtog]').inner_text() == '思い出から外す',
              '記録した 後の 画面：「思い出ボードを見る」「思い出から外す」（行は 開いた まま）')
        pg.evaluate("window.__fxEv = []")
        mt.locator('.memrow .lmain').click(); pg.wait_for_timeout(1600)
        ov = pg.locator('#fxOv')
        mo = ov.locator('.fxs.mem .ov.hit.mem.f-hit')
        mx = ov.locator('.rb .card.memx')
        mxt = mx.inner_text() if mx.count() else ''
        check(ov.count() == 1 and 'k-hit' in ov.get_attribute('class') and 'mem' in ov.get_attribute('class') and mo.count() == 1 and ov.locator('.push').count() == 0 and ov.locator('.rays').count() == 1
              and ov.locator('.memhd .mlab').inner_text() == '思い出のレース' and ymd9 in ov.locator('.memhd .mname').inner_text() and '9R' in ov.locator('.memhd .mname').inner_text()
              and ov.locator('.rb.hit .bh').inner_text() == '的中！' and ov.locator('.rb .brows li').count() == 2 and ov.locator('.close').inner_text() == '閉じる'
              and pg.evaluate('TengelFx.current()') == {'kind': 'hit', 'phase': 'mem', 'quiet': True, 'theme': None, 'film': 0, 'pk': 0, 'pz': 1, 'art': ''} and pg.evaluate('TengelFx.memInfo()') == {'v': 'a', 'frame': 'hit'}
              and pg.evaluate('window.__fxEv') == ['memory:hit'] and pg.evaluate('document.documentElement.classList.contains("fxon")') and pg.evaluate('window.__zoom').pop().get('lock') is True,
              f'思い出の 行を 押す → 思い出ボード：PUSH なし・的中の 形（光の筋・いつものボード「的中！」券種 2行）・上に「思い出のレース」と レース名・合図 memory・拡大は 止める（{pg.evaluate("TengelFx.current()")}）')
        check(mx.count() == 1 and all(w in mxt for w in ('日付', ymd9, 'レース', '9R', '買い目', '18点', '単勝', '3点', '馬単', '15点', '結果', '1着 6（1番人気）', '2着 2（2番人気）', '3着 10（3番人気）', '的中', '金額', '購入 1,800円', '回収 1,360円', '−440円'))
              and mx.locator('.bc').count() == 18 and mx.locator('.bc.mh').count() == 2 and mx.locator('.bc.mh').nth(0).locator('.n').all_inner_texts() == ['6'] and mx.locator('.bc.mh').nth(1).locator('.n').all_inner_texts() == ['6', '2'] and mx.locator('b.minus').inner_text() == '−440円',
              f'ボードの 中の 記録の カード：日付・レース・買い目（単勝 3点・馬単 15点＝18点。当たった 単勝 6・馬単 6→2 に わく）・結果（1〜3着と 人気）・金額（購入 1,800円 → 回収 1,360円・−440円）（{mxt[:70]!r}）')
        mrow = pg.evaluate("() => [...document.querySelectorAll('#fxOv .memx .mx')].map(e => e.querySelector('.mk').textContent + '｜' + e.querySelector('.mv').textContent.replace(/\\s+/g, ' ').trim()).slice(0, 4)")
        finfo = pg.evaluate("(id) => TengelMem.get(id).info", b9c['id'])
        check(mrow[1].startswith('レース｜') and mrow[1].endswith('9R（12頭）') and mrow[2] == 'コース｜ダート 1,400m' and mrow[3] == '買い目｜18点', f'第4.170版 思い出ボード：「レース」の 行に 出馬数（12頭）・「コース」の 行（ダート 1,400m）（{mrow[1:3]}）')
        check(finfo.get('v') == 2 and finfo['date'] == ymd9 + '（' + '月火水木金土日'[_dt.date(int(d9[:4]), int(d9[5:7]), int(d9[8:10])).weekday()] + '）' and finfo['sub'] == '12頭・ダート 1,400m'
              and finfo['lines'] == ['1着\u30006番 ミラクルアロー', '2着\u30002番 テンゲルクイーン', '3着\u300010番 ロイヤルステップ'] and finfo['money'] == '購入 1,800円 → 回収 1,360円' and 'kind' not in finfo and 'result' not in finfo,
              f'第4.170版 フィギュアの ボードに 書く 文：レース名／日付／出馬数・コース／1〜3着（馬番＋名前）／購入 → 回収（的中の 種類・買い目は ない）（{json.dumps(finfo, ensure_ascii=False)[:150]}）')
        ov.locator('.close').click(force=True); pg.wait_for_timeout(400)
        f9 = pg.locator('#recList .rsvf')
        check(pg.locator('#fxOv').count() == 0 and pg.evaluate('TengelFx.current()') is None and pg.evaluate('TengelFx.memInfo()') is None and not pg.evaluate('document.documentElement.classList.contains("fxon")') and pg.evaluate('window.__fxEv') == ['memory:hit', 'close:hit']
              and pg.evaluate('window.__zoom').pop().get('lock') is True and 'user-scalable=no' in pg.evaluate("document.querySelector('meta[name=viewport]').content") and f9.count() == 1 and f9.get_attribute('data-mode') == 'edit',
              '「閉じる」→ 記録タブに 戻る（行は 開いた まま・第4.267版：拡大は 止めた まま・合図 close）')
        pg.click('#rFilters [data-f=mem]'); pg.wait_for_timeout(400)
        fl = pg.locator('#recList .dgroup .lrow')
        check(fl.count() == 1 and fl.get_attribute('data-id') == b9c['id'] and pg.locator('#recList .memtop').count() == 1 and pg.locator('#rFilters [data-f=mem]').get_attribute('aria-pressed') == 'true',
              f'絞り込み「思い出」→ 月の 一覧は 思い出のレースだけ（{fl.count()}行）')
        pg.click('#rFilters [data-f=all]'); pg.wait_for_timeout(400)
        fr = pg.evaluate("['hit', 'big', 'nd', 'pc', 'fz', 'sd', 'sgd', 'gd', 'spg', 'gk', 'miss', 'zzz'].map(k => TengelFx.memFrame(k, 'a') + '/' + TengelFx.memFrame(k, 'b'))")
        check(fr == ['hit/hit', 'big/big', 'turf/cute', 'turf/cute', 'turf/cute', 'phantom/phantom', 'torii/torii', 'torii/torii', 'toriicute/toriicute', 'god/god', 'miss/miss', 'hit/hit'] and pg.evaluate("['fz', 'gd', 'nd', 'gk', 'zzz'].map(k => TengelFx.memKind(k))") == ['nd', 'sgd', 'nd', 'gk', 'hit'],
              f'思い出ボードの わく：的中・デカ的中は そのまま／ど的中（ノーマル・プレミアム）は ①光の輪の芝コース（turf）か ②プレミアムかわいい馬（cute）／極ど的中は 幻の馬／超神様は 鳥居／超プレミアム神様は 鳥居＋かわいい馬／神様極的中は 神様馬（第4.117版）／ハズレ（{fr}）')
        # ど的中の レース（rsv.fx を nd に して ためす）：記録する ときに ①② を 選ぶ・やめる・② → 思い出ボードは かわいい馬の わく → 外す → ① → 光の輪の 芝コース
        pg.evaluate("(async () => { const b = [...TengelLocal.mem.bets.values()].find(b => b.r === 9); const d = JSON.parse(JSON.stringify(b)); d.rsv.fx = 'nd'; delete d.mem; await TengelLocal.putBets([d]); })()"); pg.wait_for_timeout(400)
        pg.click('#rFilters [data-f=all]'); pg.wait_for_timeout(400)
        f9 = pg.locator('#recList .rsvf')
        check(pg.locator('#recList .memtop').count() == 0 and f9.count() == 1 and f9.locator('[data-act=memtog]').inner_text() == '思い出のレースに記録する', '思い出を 消した 記録（ど的中に した）：欄は 消える・ボタンは「思い出のレースに記録する」に 戻る')
        f9.locator('[data-act=memtog]').click(); pg.wait_for_timeout(500)
        ch = pg.locator('#recList .rsvf .memchoose')
        check(ch.count() == 1 and ch.locator('[data-act=memsave][data-v=a]').inner_text() == '① 光の輪の芝コース' and ch.locator('[data-act=memsave][data-v=b]').inner_text() == '② プレミアムかわいい馬' and ch.locator('[data-act=memcancel]').inner_text() == 'やめる' and '後から変えられないよ' in ch.inner_text()
              and 'mem' not in pg.evaluate("[...TengelLocal.mem.bets.values()].find(b => b.r === 9)") and pg.locator('#recList .memtop').count() == 0,
              'ど的中の レース → 押すと まず わくを 選ぶ 窓（① 光の輪の芝コース／② プレミアムかわいい馬／やめる）。まだ 記録しない')
        ch.locator('[data-act=memcancel]').click(); pg.wait_for_timeout(400)
        check(pg.locator('#recList .rsvf .memchoose').count() == 0 and 'mem' not in pg.evaluate("[...TengelLocal.mem.bets.values()].find(b => b.r === 9)"), '「やめる」→ 窓が 閉じる・記録しない')
        pg.locator('#recList .rsvf [data-act=memtog]').click(); pg.wait_for_timeout(400)
        pg.locator('#recList .rsvf .memchoose [data-act=memsave][data-v=b]').click(); pg.wait_for_timeout(800)
        b9n = pg.evaluate("[...TengelLocal.mem.bets.values()].find(b => b.r === 9)")
        mt = pg.locator('#recList .memtop')
        check(b9n.get('mem', {}).get('v') == 'b' and pg.locator('#recList .rsvf .memchoose').count() == 0 and mt.count() == 1 and 'ど的中' in mt.locator('.memrow .s').inner_text(),
              f'② を選ぶ → 記録に mem.v＝b・思い出の 欄に ど的中の レース（{b9n.get("mem")}）')
        pg.locator('#recList .rsvf [data-act=memopen]').click(); pg.wait_for_timeout(1200)
        ov = pg.locator('#fxOv')
        check(ov.count() == 1 and 'k-nd' in ov.get_attribute('class') and ov.locator('.fxs.mem .ov.miss.quiet.mem.f-cute').count() == 1 and ov.locator('.mring').count() == 0 and ov.locator('.rb.fz .bh').text_content() == 'ど的中！！！' and ov.locator('.rb .zrib').count() == 0
              and pg.evaluate('TengelFx.memInfo()') == {'v': 'b', 'frame': 'cute'} and pg.evaluate('TengelFx.current()')['kind'] == 'nd' and pg.locator('#fxVh video').count() == 0,
              '「思い出ボードを見る」→ ど的中の ボード「ど的中！！！」に ② プレミアムかわいい馬の わく（動画・PUSH なし・帯は 超大穴が ないので なし）')
        ov.locator('.close').click(force=True); pg.wait_for_timeout(400)
        pg.locator('#recList .rsvf [data-act=memtog]').click(); pg.wait_for_timeout(800)
        check('mem' not in pg.evaluate("[...TengelLocal.mem.bets.values()].find(b => b.r === 9)") and pg.locator('#recList .memtop').count() == 0 and pg.locator('#recList .rsvf [data-act=memtog]').inner_text() == '思い出のレースに記録する' and '思い出から外したよ' in pg.locator('#toast').inner_text()
              and pg.locator(f'#recList .lrow:not(.memrow)[data-id="{b9c["id"]}"] .chip.memchip').count() == 0,
              '「思い出から外す」→ 記録から mem が 消える・欄と 印も 消える（レースの記録は そのまま）')
        pg.locator('#recList .rsvf [data-act=memtog]').click(); pg.wait_for_timeout(400)
        pg.locator('#recList .rsvf .memchoose [data-act=memsave][data-v=a]').click(); pg.wait_for_timeout(800)
        pg.evaluate("TengelFx.set({ calm: true })")
        pg.locator('#recList .rsvf [data-act=memopen]').click(); pg.wait_for_timeout(1200)
        ov = pg.locator('#fxOv')
        check(pg.evaluate("[...TengelLocal.mem.bets.values()].find(b => b.r === 9).mem.v") == 'a' and ov.locator('.fxs.mem.calm .ov.miss.quiet.mem.f-turf').count() == 1 and ov.locator('.mring').count() == 1 and pg.evaluate('TengelFx.memInfo()') == {'v': 'a', 'frame': 'turf'},
              'もう一度 記録して ① を選ぶ → 光の輪の 芝コースの わく（光の 輪）・控えめでも 同じ ボード（calm）')
        ov.locator('.close').click(force=True); pg.wait_for_timeout(300)
        pg.evaluate("TengelFx.set({ calm: null })")
        pg.evaluate("(async () => { const b = [...TengelLocal.mem.bets.values()].find(b => b.r === 9); const d = JSON.parse(JSON.stringify(b)); d.rsv.fx = 'hit'; await TengelLocal.putBets([d]); })()"); pg.wait_for_timeout(2400)
        bkm = json.loads(store['backup'] or '{}').get('bets', [])
        check(any(isinstance(x.get('mem'), dict) and x['mem'].get('v') == 'a' for x in bkm if x.get('r') == 9), f'思い出（mem）は 自動バックアップにも入る（{[x.get("mem") for x in bkm if x.get("r") == 9]}）')
        pg.click('#rFilters [data-f=all]'); pg.wait_for_timeout(300)
        # どれが出るか（第4.118版・まさちゃんの 指定：決まった 条件）：当たった 組（どの 券種でも）ごとに 見る。G＝超大穴（10〜12）と ほかに 7〜12番人気・D＝超大穴（G で ない）・
        #   B＝大穴（7〜9）・H＝当たりは あるが 7〜12番人気が いない・M＝当たった 券種が 2つ以上。枠の 組は 枠番（人気を 見ない・M には 数える）・人気が わからない 馬と 13番人気より 下は 数えない
        #   第4.272版（まさちゃん 2026/12/07 09:50「超大穴が条件の中に入っている場合、超大穴以上ってことね！」）：超大穴＝超大穴 以上（10番人気〜：13〜18番人気も 数える）
        RK = {str(i): i for i in range(1, 19)}   # 馬番＝人気順位（18.2 の例と同じ読み方）・第4.272版：18番人気まで
        def spec(tri, others=(), ranks=RK):
            rows = [{'t': '3連単', 'state': '的中' if tri else '不的中', 'hits': [tri] if tri else [], 'n': 18}] + [{'t': t, 'state': st_, 'hits': h, 'n': 9} for t, st_, h in others]
            return {'r': 9, 'n': 14, 'rows': rows, 'ranks': ranks}
        def rsp(rows, ranks=RK):   # 3連単の 行なし（券種を 自由に）
            return {'r': 9, 'n': 14, 'rows': [{'t': t, 'state': st_, 'hits': h, 'n': 9} for t, st_, h in rows], 'ranks': ranks}
        D = lambda sp: pg.evaluate("(s) => { const d = TengelFx.decide(s); return [d.tier, d.kind, d.multi ? 'M' : '', d.trig ? d.trig.t : '', d.supers.map(x => x.no).join(','), d.bigs.map(x => x.no).join(',')].join('|'); }", sp)
        DCASES = [
            ('3連単 11・8・2', spec([11, 8, 2]), 'g|sgd||3連単|11|8'),
            ('3連単 11・12・2（超大穴 2頭 → G）', spec([11, 12, 2]), 'g|sgd||3連単|11,12|'),
            ('3連単 11・10・7', spec([11, 10, 7]), 'g|sgd||3連単|11,10|7'),
            ('3連単 11・6・2', spec([11, 6, 2]), 'd|sd||3連単|11|'),
            ('3連単 8・5・2', spec([8, 5, 2]), 'b|big||3連単||8'),
            ('3連単 8・7・2', spec([8, 7, 2]), 'b|big||3連単||8,7'),
            ('3連単 1・6・2', spec([1, 6, 2]), 'h|hit||||'),
            ('3連単 13・8・2（第4.272版：13番人気は 超大穴 以上 → G）', spec([13, 8, 2]), 'g|sgd||3連単|13|8'),
            ('3連単 13・14・2（超大穴 以上 2頭 → G）', spec([13, 14, 2]), 'g|sgd||3連単|13,14|'),
            ('3連単 11・13・2（超大穴と 超超大穴 → G）', spec([11, 13, 2]), 'g|sgd||3連単|11,13|'),
            ('3連単 16・6・2（16番人気＝超超超大穴 → D）', spec([16, 6, 2]), 'd|sd||3連単|16|'),
            ('3連単 14・6・2（14番人気＝超超大穴 → D）', spec([14, 6, 2]), 'd|sd||3連単|14|'),
            ('単勝 18（超超超大穴）', rsp([('単勝', '的中', [[18]])]), 'd|sd||単勝|18|'),
            ('ワイド 15-1（超超大穴）', rsp([('ワイド', '的中', [[15, 1]])]), 'd|sd||ワイド|15|'),
            ('馬単 1→17・3連単 8・17・2（超超超大穴と 大穴 → G）', spec([8, 17, 2], [('馬単', '的中', [[1, 17]])]), 'g|sgd|M|3連単|17|8'),
            ('3連単 11・6・99（人気が 分からない 馬は 数えない）', spec([11, 6, 99]), 'd|sd||3連単|11|'),
            ('3連単 99・8・2', spec([99, 8, 2]), 'b|big||3連単||8'),
            ('馬単だけ 11→8', rsp([('馬単', '的中', [[11, 8]])]), 'g|sgd||馬単|11|8'),
            ('馬単だけ 11→6', rsp([('馬単', '的中', [[11, 6]])]), 'd|sd||馬単|11|'),
            ('馬単だけ 6→2', rsp([('馬単', '的中', [[6, 2]])]), 'h|hit||||'),
            ('ワイド 6-2・11-8', rsp([('ワイド', '的中', [[6, 2], [11, 8]])]), 'g|sgd||ワイド|11|8'),
            ('ワイド 8-2', rsp([('ワイド', '的中', [[8, 2]])]), 'b|big||ワイド||8'),
            ('単勝 11', rsp([('単勝', '的中', [[11]])]), 'd|sd||単勝|11|'),
            ('単勝 8', rsp([('単勝', '的中', [[8]])]), 'b|big||単勝||8'),
            ('単勝 6', rsp([('単勝', '的中', [[6]])]), 'h|hit||||'),
            ('複勝 11・6・2', rsp([('複勝', '的中', [[11], [6], [2]])]), 'd|sd||複勝|11|'),
            ('単勝 11＋複勝 11（M）', rsp([('単勝', '的中', [[11]]), ('複勝', '的中', [[11]])]), 'd|sd|M|単勝|11|'),
            ('枠単 8→7（枠番なので 人気を 見ない）', rsp([('枠単', '的中', [[8, 7]])]), 'h|hit||||'),
            ('枠複 8-7＋馬単 1→2', rsp([('枠複', '的中', [[8, 7]]), ('馬単', '的中', [[1, 2]])]), 'h|hit|M|||'),
            ('3連単 11・6・2＋枠複 8-7（枠も M に数える）', spec([11, 6, 2], [('枠複', '的中', [[8, 7]])]), 'd|sd|M|3連単|11|'),
            ('3連単 11・8・2＋馬単 11→8', spec([11, 8, 2], [('馬単', '的中', [[11, 8]])]), 'g|sgd|M|3連単|11|8'),
            ('3連単 不的中・馬単 11→8＋ワイド 11-8', spec(None, [('馬単', '的中', [[11, 8]]), ('ワイド', '的中', [[11, 8]])]), 'g|sgd|M|馬単|11|8'),
            ('3連単 1・2・3＋馬単 11→8', spec([1, 2, 3], [('馬単', '的中', [[11, 8]])]), 'g|sgd|M|馬単|11|8'),
            ('3連単 11・6・2（D）＋ワイド 11-8（G）', spec([11, 6, 2], [('ワイド', '的中', [[11, 8]])]), 'g|sgd|M|ワイド|11|8'),
            ('3連単 8・5・2（B）＋単勝 11（D）', spec([8, 5, 2], [('単勝', '的中', [[11]])]), 'd|sd|M|単勝|11|'),
            ('3連単 1・2・3＋馬単 1→2', spec([1, 2, 3], [('馬単', '的中', [[1, 2]])]), 'h|hit|M|||'),
            ('当たりなし', spec(None, [('馬単', '不的中', [])]), 'miss|miss||||'),
            ('返還だけ', spec(None, [('馬単', '返還', [])]), 'miss|miss||||'),
        ]
        dgot = [D(sp_) for _, sp_, _ in DCASES]
        dbad = [(nm, g_, e_) for (nm, _, e_), g_ in zip(DCASES, dgot) if g_ != e_]
        check(not dbad, f'どれが出るか（第4.118版・第4.162版：G は M でも 超神様的中）：G／D／B／H・M・段を 決めた 券種・帯の 超大穴と 大穴（馬単だけ・ワイド・単勝・複勝・枠は 人気を 見ない・人気の 分からない 馬は 数えない・第4.272版：超大穴は 超大穴 以上〈13〜18番人気も〉・超大穴 2頭は G・2券種で M）{len(DCASES)}こ（おかしい：{dbad}）')
        gdd = pg.evaluate("(s) => TengelFx.decide(s)", spec([11, 8, 2], [('馬単', '的中', [[11, 8]])]))
        check(gdd == {'kind': 'sgd', 'tier': 'g', 'multi': True, 'supers': [{'no': 11, 'rank': 11}], 'bigs': [{'no': 8, 'rank': 8}], 'trig': {'t': '3連単', 'c': [11, 8, 2]}},
              f'decide の中身：種類・段（tier）・M（multi）・帯の 超大穴と 大穴・段を 決めた 組（trig：券種と 組）（{gdd}）')
        # 第4.86版（まさちゃん「…赤い×が書いてある演出消して！」）：隠れど的中は なし（デカ的中は いつも デカ的中・数も 数えない）・超プレミアムど的中も なし（乱数 0 でも プレミアム）
        pg.evaluate("localStorage.removeItem('tengel.fxhidden'); TengelFx._rand = () => 0")
        seq = []
        for tri in ([8, 5, 2], [8, 5, 2], [11, 6, 2], [8, 5, 2], [8, 5, 2]):
            seq.append(pg.evaluate("(s) => TengelFx.show(s)", spec(tri))); pg.wait_for_timeout(150)
            pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(100)
        check(seq == ['big', 'big', 'sd', 'big', 'big'] and pg.evaluate("typeof TengelFx.lottery") == 'undefined' and pg.evaluate("localStorage.getItem('tengel.fxhidden')") is None and pg.evaluate("typeof TengelFx.hidden") == 'undefined',
              f'第4.86版：隠れど的中は なし（デカ的中はいつも デカ的中・数も 数えない）・第4.162版：くじは ない（TengelFx.lottery も ない）・第4.165版：D は M で なくても 極ど的中（ノーマルど的中は なし）（{seq}）')
        pg.evaluate("TengelFx._rand = () => 0.99")   # ここからは くじを 外す（第4.77版：くじの ど的中は ノーマルど的中（nd）なので、CSS の ど的中は force で 出す）
        pg.wait_for_timeout(1900)
        # ど的中：第4.109版から 前の CSS の ど的中（fz：フリーズ・ネオンの カット）は アプリに 入れない（くじで 出ない）→ force:'fz' は ノーマルど的中（nd）。
        #   PUSH は ど的中の 形（そのテーマの PUSH を 1.4倍）・動画が 読めない（テストの mp4）→ さいごの 1まい → 1.3秒で ボード（超大穴の帯・3連単の行の超大穴の馬番に輪）
        kf = pg.evaluate("(s) => TengelFx.show(Object.assign({ force: 'fz' }, s))", spec([11, 6, 2], [('馬単', '的中', [[11, 6], [6, 2]]), ('ワイド', '不的中', [])])); pg.wait_for_timeout(200)
        fo = pg.locator('#fxOv')
        check(kf == 'sd' and fo.locator('.ov.fz .pbox.pz .push').count() == 1 and fo.locator('.push.fz').count() == 0 and fo.locator('.pbox.rbw').count() == 0 and fo.locator('.aura, .prays, .edge, .frame').count() == 4 and fo.locator('.tap').inner_text() == 'タップ！' and 'k-sd' in fo.get_attribute('class') and pg.evaluate('TengelFx.current()')['pz'] == 1.4
              and pg.evaluate("window.__FX.reveal.fz") is None and pg.evaluate("window.__FX.push.fz") is None and pg.evaluate("window.__FX.push.big") is None and pg.evaluate("window.__FX.sfx.fz") is None and pg.evaluate("window.__FX.assets.nglow") is None,
              f'ど的中（第4.109版・第4.165版）：force の fz は 極ど的中（sd：ノーマルど的中は なし）・そのテーマの PUSHを 1.4倍（虹色ではない）・前の ど的中の 押したあと・テーマの ない PUSH・音・ネオンの 絵は 入っていない（{kf}）')
        fo.locator('.push').click(force=True); pg.wait_for_function("() => document.querySelectorAll('#fxOv .ov.sd.still').length === 1", timeout=9000); pg.wait_for_timeout(2200)      # ボードは さいごの 1まいが 出て 1.3秒 → 0.5秒で 出おわる
        zx = fo.locator('.rb .brows li.top .n.zx')
        check(fo.locator('.fxs .ov.sd.still').count() == 1 and fo.locator('.fxs .ov.nd').count() == 0 and fo.locator('.nic').count() == 0 and fo.locator('.rb.fz .bh').text_content() == 'ど的中！！！' and '超大穴' in fo.locator('.rb .zrib').text_content() and '11番人気が3連単に！' in fo.locator('.rb .zrib').text_content() and zx.count() == 1 and zx.text_content() == '11' and fo.locator('.rb .brows li').nth(1).locator('.bc').count() == 2
              and pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.sd .hb')).opacity") == '1',
              f'ど的中の ボード（動画が 読めない → 極ど的中の 最後の1枚 → 1.3秒）：「ど的中！！！」・帯「超大穴 11 11番人気が3連単に！」・3連単の 11 に虹色の輪・馬単の当たり2つ（{fo.locator(".rb .zrib").text_content()}）')
        pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(100)
        # 設定：的中エフェクト オフ → PUSH・演出なしでボードだけ静かに／演出を控えめにする → .calm／効果音
        pg.evaluate("TengelFx.set({ effects: false })"); pg.wait_for_timeout(100)
        k = pg.evaluate("(s) => TengelFx.show(s)", spec([8, 5, 2])); pg.wait_for_timeout(300)
        qo = pg.locator('#fxOv')
        check(k == 'big' and qo.locator('.push').count() == 0 and qo.locator('.fxs .ov.miss.quiet').count() == 1 and qo.locator('.rb.big .bh').inner_text() == 'デカ的中!!' and pg.evaluate('TengelFx.current()')['quiet'] is True and pg.evaluate("localStorage.getItem('tengel.fxhidden')") is None,
              '的中エフェクト オフ：PUSH・演出なしで、ボード（見出しは当たりの強さのまま）だけ静かに')
        pg.evaluate('TengelFx.close()')
        pg.evaluate("TengelFx.set({ effects: true, calm: true })"); pg.wait_for_timeout(100)
        pg.evaluate("(s) => TengelFx.show(Object.assign({ force: 'fz' }, s))", spec([11, 6, 2])); pg.wait_for_timeout(200)
        check(pg.locator('#fxOv .fxs.calm .ov.fz .pbox.pz .push').count() == 1 and pg.evaluate("getComputedStyle(document.querySelector('#fxOv .aura')).animationName") == 'none', '演出を控えめにする：ど的中の まわりの 動きが止まる（視差効果を減らすと同じ形）')
        pg.evaluate('TengelFx.tap()'); pg.wait_for_timeout(200)
        cfz = pg.evaluate('TengelFx.current()')
        cfz['pc'] = pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.sd .pc')).display"); cfz['ndt'] = pg.locator('#fxOv .ndt').count()
        check(cfz['kind'] == 'sd' and cfz['film'] == 2 and pg.locator('#fxOv .ov.sd.still').count() == 1 and pg.locator('#fxOv .ov.nd').count() == 0 and pg.locator('#fxOv video.sgv').count() == 0 and cfz['pc'] == 'none' and cfz['ndt'] == 0,
              f'控えめ：ど的中（force の fz ＝ 極ど的中）は 入りの 幕・押した 画面・プチュン・動画を 出さず 最後の1枚（still）→ ボード（{cfz}）')
        pg.evaluate('TengelFx.close()')
        # ---- 第5弾（16.3）・第4.118版：特別な 演出は 決まった 条件（第4.162版：くじは ない）→ PUSH は ど的中と 同じ → 押したあと → ど的中の 形の ボード ----
        pg.evaluate("window.__seq = arr => { let i = 0; TengelFx._rand = () => arr[Math.min(i++, arr.length - 1)]; }")   # 乱数を 順に 決める
        SHOWC = "(s) => { const k = TengelFx.show(s); TengelFx.close(); return k; }"
        PCS = []
        for a, sp_ in (([0.16], spec([11, 6, 2])), ([0.17], spec([11, 6, 2])), ([0], rsp([('単勝', '的中', [[11]])])), ([0], spec([11, 6, 2], [('馬単', '的中', [[11, 6]])])), ([0], spec([11, 8, 2])), ([0], spec([8, 5, 2])), ([0], spec([1, 6, 2]))):   # G・M は 下の 神様極的中の テストで
            pg.evaluate("(a) => window.__seq(a)", a)
            PCS.append(pg.evaluate(SHOWC, sp_)); pg.wait_for_timeout(60)
        check(PCS == ['sd', 'sd', 'sd', 'sd', 'sgd', 'big', 'hit'],
              f'出す 種類（第4.118版・第4.162版・第4.165版）：D は M でも M で なくても どの 乱数でも 極ど的中（ノーマルど的中・プレミアムど的中は なし・単勝だけでも）／G → 超神様・B → デカ・H → 的中（{PCS}）')
        pg.evaluate("TengelFx._rand = () => 0.99")
        kk = pg.evaluate("(s) => TengelFx.show(s)", spec([11, 8, 2], [('馬単', '不的中', []), ('ワイド', '不的中', [])])); pg.wait_for_timeout(300)
        so = pg.locator('#fxOv')
        check(kk == 'sgd' and so.locator('.ov.fz .pbox.rbw .push .rbf').count() == 1 and so.locator('.pbox .rba').count() == 1 and 'k-sgd' in so.get_attribute('class') and pg.evaluate('TengelFx.current()')['kind'] == 'sgd' and pg.evaluate('TengelFx.current()')['pz'] == 1.6, f'3連単 11・8・2 だけ（G・M で ない）→ 超神様的中（PUSHはそのテーマの PUSHを 1.6倍・虹色）（{kk}）')
        pg.evaluate('TengelFx.close()')
        # 第4.118版：帯と ボードの いちばん 上の 行は 段を 決めた 組の 券種（3連単で ない とき）・超大穴と 大穴の 輪も その 行
        RB = "(() => { const o = document.querySelector('#fxOv'); const z = o.querySelector('.rb .zrib'); return { rib: z ? z.textContent.replace(/\\s+/g, '') : '', rows: [...o.querySelectorAll('.rb .brows li')].map(li => li.querySelector('.bt').textContent + (li.classList.contains('top') ? '*' : '') + (li.querySelectorAll('.n.zx').length ? ':' + [...li.querySelectorAll('.n.zx')].map(n => n.textContent).join(',') : '')) }; })()"
        RBS = []
        for kd, sp_ in (('sgd', spec(None, [('ワイド', '的中', [[11, 8]]), ('馬単', '的中', [[11, 8]]), ('単勝', '不的中', [])])),
                        ('sd', rsp([('単勝', '不的中', []), ('馬単', '的中', [[11, 6]]), ('ワイド', '不的中', [])])),
                        ('sd', spec([8, 5, 2], [('単勝', '的中', [[11]])])),
                        ('big', rsp([('単勝', '不的中', []), ('ワイド', '的中', [[8, 2]])])),
                        ('hit', rsp([('馬単', '的中', [[6, 2]]), ('単勝', '的中', [[6]])]))):
            pg.evaluate("TengelFx.set({ effects: false })")   # 静かな ボード（すぐ 出る）で 見る
            k_ = pg.evaluate("(s) => TengelFx.show(s)", sp_); pg.wait_for_timeout(250)
            RBS.append((k_, pg.evaluate(RB))); pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(60)
        pg.evaluate("TengelFx.set({ effects: true })")
        check(RBS == [('sgd', {'rib': '超大穴11大穴8が馬単に！', 'rows': ['馬単*:11,8', '3連単', 'ワイド', '単勝']}),
                      ('sd', {'rib': '超大穴1111番人気が馬単に！', 'rows': ['馬単*:11', '単勝', 'ワイド']}),
                      ('sd', {'rib': '超大穴1111番人気が単勝に！', 'rows': ['単勝*:11', '3連単']}),
                      ('big', {'rib': '', 'rows': ['ワイド*', '単勝']}),
                      ('hit', {'rib': '', 'rows': ['馬単', '単勝']})],
              f'帯「…が（段を 決めた 券種）に！」と その 券種の 行が 一番上（虹色の 輪も その 行）・デカ的中は 帯なし・的中は 予約した 順（第4.118版）（{RBS}）')
        # 的中エフェクト オフ（第4.118版）：同じ 決まった 種類・見出しは その 種類の もの・PUSH なしで すぐ ボード
        pg.evaluate("TengelFx.set({ effects: false })"); pg.evaluate("TengelFx._rand = () => 0")   # 前は くじで プレミアムに なった 乱数
        QB = "(() => { const o = document.querySelector('#fxOv'); const z = o.querySelector('.rb .zrib'); return [document.querySelectorAll('#fxOv .push').length, document.querySelectorAll('#fxOv .fxs .ov.miss.quiet').length, o.querySelector('.rb .bh').textContent.replace(/\\s+/g, ''), z ? z.textContent.replace(/\\s+/g, '') : ''].join('|'); })()"
        QKS = []
        for sp_ in (spec([11, 8, 2]), spec([11, 8, 2], [('馬単', '的中', [[11, 8]])]), dict(spec([11, 8, 2], [('馬単', '的中', [[11, 8]])]), godN=2), spec([11, 6, 2], [('馬単', '的中', [[11, 6]])]),
                    spec([11, 6, 2]), spec([8, 5, 2]), spec([1, 6, 2]), spec(None, [('馬単', '不的中', [])])):
            k_ = pg.evaluate("(s) => TengelFx.show(s)", sp_); pg.wait_for_timeout(200)
            QKS.append(k_ + '|' + pg.evaluate(QB)); pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(60)
        pg.evaluate("TengelFx.set({ effects: true })"); pg.evaluate("TengelFx._rand = () => 0.99")
        check(QKS == ['sgd|0|1|超神様的中！！！|超大穴11大穴8が3連単に！', 'sgd|0|1|超神様的中！！！|超大穴11大穴8が3連単に！', 'gk|0|1|神様極的中！！！|超大穴11大穴8が3連単に！', 'sd|0|1|ど的中！！！|超大穴1111番人気が3連単に！',
                      'sd|0|1|ど的中！！！|超大穴1111番人気が3連単に！', 'big|0|1|デカ的中!!|', 'hit|0|1|的中！|', 'miss|0|1|ハズレ|'],
              f'的中エフェクト オフ（第4.118版・第4.162版・第4.165版）：同じ 種類（G・M も 超神様的中・D は M で なくても 極ど的中）・見出しは その 種類の もの（{QKS}）')
        # 第4.162版（まさちゃん「プレミアムど的中／超プレミアム神様的中／この二つ消して！」）：なくした 演出を 決めて 出す とき（force・前の 道具）は プレミアムど的中 → ノーマルど的中・超プレミアム神様的中 → 超神様的中。
        #   押したあと・絵・音・昇格の 動画は 束に 入って いない。静かな ボード（的中エフェクト オフ）でも 同じ
        GONE = []
        for fx_on in (True, False):
            pg.evaluate("(v) => TengelFx.set({ effects: v })", fx_on)
            for kd in ('pc', 'spg'):
                GONE.append(pg.evaluate("(a) => { const k = TengelFx.show(Object.assign({ force: a[0] }, a[1])); const c = TengelFx.current(); const r = k + '/' + c.kind + '/' + document.querySelector('#fxOv').className.split(' ')[0]; TengelFx.close(); return r; }", [kd, spec([11, 8, 2])])); pg.wait_for_timeout(60)
        pg.evaluate("TengelFx.set({ effects: true })")
        fxb = pg.evaluate("(() => { const A = window.__FX; return { reveal: Object.keys(A.reveal).sort(), sfx: Object.keys(A.sfx).sort(), films: Object.keys(A.films).sort(), art: Object.keys(A.art).sort(), t: Object.keys(A.t).sort(), sg: Object.keys(A.t.SG).sort(), css: ['.pm ', '.zp', '.spu', '.spz', 'pm_'].filter(x => A.css.includes(x)), names: [A.films.sgd_film, A.art.sgd[0], A.sfx.sgd] }; })()")
        check(GONE == ['sd/sd/k-sd', 'sgd/sgd/k-sgd'] * 2 and fxb == {'reveal': ['big', 'gk', 'hit', 'hit_t', 'miss', 'sd', 'sgd'], 'sfx': ['big', 'big_push', 'fz_push', 'gk', 'gkp', 'hit', 'hit_push', 'sd', 'sdp', 'sgd'],      # 第4.250版：ノーマルど的中（nd・ndt）なし・激馬熱馬の プチュン（gkp・PK）
                                                                         'films': ['gk_film', 'sd_film', 'sgd_film'], 'art': ['gk', 'sd', 'sgd'], 't': ['GK', 'GKB', 'GKS', 'PK', 'R', 'SD', 'SDK', 'SDS', 'SG'],
                                                                         'sg': ['FILM', 'RES', 'STILL_BOARD', 'STILL_FROM', 'STILL_WAIT', 'WAIT_MAX'], 'css': [], 'names': ['sgd_film2.mp4', 'sgd_last2.webp', 'sfx_sgd2.m4a']}
              and pg.evaluate("window.__FX.t.SG.FILM") == 12.8333 and pg.evaluate("window.__FX.t.SG.RES") == 12.9333,
              f'第4.162版：プレミアムど的中・超プレミアム神様的中は なし（決めて 出すと 極ど的中〈第4.165版：ノーマルど的中も なし〉・超神様的中に なる：{GONE}）・押したあと／音／絵／昇格の 動画／CSS は 束に ない・超神様の 動画は 新しい もの（12.83秒・ボード 12.93秒：{fxb["names"]}）')
        # 控えめ（calm のまま）：超神様 → 動画を 出さず さいごの 1まい（still）→ 1.3秒で ボード
        pg.evaluate("(s) => TengelFx.show(Object.assign({ force: 'sgd' }, s))", spec([11, 8, 2])); pg.wait_for_timeout(200); pg.evaluate('TengelFx.tap()'); pg.wait_for_timeout(400)
        cst = pg.evaluate('TengelFx.current()')
        check(cst['film'] == 2 and pg.locator('#fxOv .ov.sgd.still').count() == 1 and pg.locator('#fxOv .ov.sgd.go').count() == 0 and pg.locator('#fxOv video.sgv').count() == 0 and pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.sgd .sgs')).display") == 'block' and pg.locator('#fxOv .rb.fz .bh').inner_text() == '超神様的中！！！',
              f'控えめの 超神様的中：動画を 出さず 最後の1枚（still）・見出し「超神様的中！！！」（{cst}）')
        pg.wait_for_timeout(1500)
        check(pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.sgd .hb')).opacity") == '1' and pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.sgd .hb')).visibility") == 'visible', '控えめの 超神様的中：1.3秒で ボードが ふわっと 出る')
        pg.evaluate('TengelFx.close()')
        pg.evaluate("(s) => TengelFx.show(Object.assign({ force: 'sd' }, s))", spec([11, 6, 2])); pg.wait_for_timeout(200); pg.evaluate('TengelFx.tap()'); pg.wait_for_timeout(400)
        csd = pg.evaluate('TengelFx.current()')
        check(csd['film'] == 2 and pg.locator('#fxOv .ov.sd.still').count() == 1 and pg.locator('#fxOv video.sgv').count() == 0 and pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.sd .sds')).display") == 'block' and pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.sd .pc')).display") == 'none',
              f'控えめの 紫電：プチュンも 動画も 出さず 動画の 最後の1枚（still）（第4.71版）（{csd}）')
        pg.wait_for_timeout(1500)
        check(pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.sd .hb')).opacity") == '1' and pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.sd .sdk')).opacity") == '1', '控えめの 紫電：1.3秒で ボードが ふわっと 出る（うしろは 少し 暗く）')
        pg.evaluate('TengelFx.close()')
        pg.evaluate("TengelFx.set({ calm: null })")
        # 動画（Chromium では H.264 が 読めないので、同じ 絵の webm を 同じ 名前の かわりに 読ませる。なければ 動かない 時の 形を 確かめる）
        pg.evaluate("window.__FX.films = { sgd_film: 'sgd_film.webm' }")
        HAVE_FILMS = pg.evaluate("fetch('sgd_film.webm', { method: 'HEAD' }).then(r => r.ok).catch(() => false)")
        pg.evaluate("window.__fxEv = []; document.addEventListener('tengel:fx', e => window.__fxEv.push(e.detail.phase + ':' + e.detail.kind))")
        pg.evaluate("(s) => TengelFx.show(Object.assign({ force: 'sgd' }, s))", spec([11, 8, 2], [('馬単', '的中', [[11, 8]])])); pg.wait_for_timeout(300)
        pg.evaluate('TengelFx.prime()')
        check(pg.locator('#fxVh video[data-film=sgd_film]').count() == 1 and pg.evaluate("document.querySelector('#fxVh video').preload") == 'auto' and pg.evaluate("document.querySelector('#fxVh video').muted") is True, '超神様の 動画は 出る 前に <video>（muted・playsinline・preload=auto）を 作って 読んでおく')
        pg.evaluate('TengelFx.tap()')
        pk0 = pg.evaluate("(() => ({ pk: TengelFx.current().pk, cv: !!document.querySelector('#fxOv canvas.fxpk'), film: TengelFx.current().film }))()")
        check(pk0 == {'pk': 1, 'cv': True, 'film': 0}, f'第4.250版：超神様的中は 押すと まず 激馬熱馬の プチュン（黒い 幕と 赤金の 線：音が プツンと 切れる 1.67秒まで）（{pk0}）')
        if HAVE_FILMS:
            pg.wait_for_function("() => (TengelFx.current() || {}).film === 1", timeout=6000)
            v = pg.evaluate("(() => { const v = document.querySelector('#fxOv video.sgv.on'); return v ? { paused: v.paused, t: v.currentTime, cls: v.className } : null; })()")
            check(v is not None and v['paused'] is False and pg.locator('#fxOv .ov.sgd.go').count() == 1 and pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.sgd')).backgroundColor") == 'rgba(0, 0, 0, 0)' and 'film:sgd' in pg.evaluate('window.__fxEv')
                  and (lambda ev: all(x in ev for x in ('pchun:sgd', 'dark:sgd', 'film:sgd')) and ev.index('pchun:sgd') < ev.index('dark:sgd') < ev.index('film:sgd'))(pg.evaluate('window.__fxEv')),
                  f'超神様的中：プチュン（pchun）→ 音が 切れる 時（dark）→ 動画が 舞台で 動きだす（playing）→ go（幕が すきとおる・音と ボードの 時計は ここから）（{v}）')
            check(pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.sgd .hb')).opacity") == '0', '動画の 間は ボードはまだ 見えない（12.93秒から：第4.162版）')
            pg.wait_for_timeout(int((SGT.RES + 1.27) * 1000))   # ボード 12.93秒 →「とじる」13.38＋0.24＋0.3秒（第4.162版。前は 14.33秒・14.78秒）
            v2 = pg.evaluate("(() => { const v = document.querySelector('#fxOv video.sgv'); return { ended: v.ended || v.paused, t: Math.round(v.currentTime * 10) / 10 }; })()")
            check(pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.sgd .hb')).opacity") == '1' and pg.evaluate("getComputedStyle(document.querySelector('#fxOv .close')).visibility") == 'visible' and v2['ended'] and SGT.FILM - .4 <= v2['t'] <= SGT.FILM + .2, f'12.93秒 ボード →「閉じる」・動画（12.83秒：球体の 場面なし）は 最後の1枚で 止まる（{v2}）')
        else:
            print('  ⚠️ 動画の webm がない（ffmpeg で 作ると 動画の 流れも 確かめる）')
        pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(200)
        check(pg.locator('#fxOv').count() == 0 and pg.locator('#fxVh video[data-film=sgd_film]').count() == 1 and pg.locator('#fxVh video[data-film=spg_up]').count() == 0 and pg.evaluate("[...document.querySelectorAll('#fxVh video')].every(v => v.paused && v.currentTime === 0 && !v.className)"), '（第4.162版：昇格の 動画 spg_up はもう ない）「閉じる」→ 動画は 止めて 初めに 戻して 置き場へ（動画は 出す 演出の 分だけ 作る）')
        # 動画が 読めない 時（ファイルが ない）→ さいごの 1まい → 1.3秒 ボード
        pg.evaluate("window.__FX.films = { sgd_film: 'nai_sgd_film.webm' }")   # ない 名前 → error → still
        pg.evaluate("(s) => TengelFx.show(Object.assign({ force: 'spg' }, s))", spec([11, 8, 2])); pg.wait_for_timeout(200); pg.evaluate('TengelFx.tap()'); pg.wait_for_timeout(2000)      # 第4.250版：プチュン（1.67秒）の あとに さいごの 1まい
        cst2 = pg.evaluate('TengelFx.current()')
        check(cst2['kind'] == 'sgd' and cst2['film'] == 2 and pg.locator('#fxOv .ov.sgd.still').count() == 1 and pg.locator('#fxOv .ov.spz, #fxOv .ov.spg, #fxOv video.spu').count() == 0, f'動画が 読めない（force は 前の 超プレミアム神様的中 → 超神様的中に なる）→ 最後の1枚 → ボード（{cst2}）')
        pg.wait_for_timeout(1900)   # 押して 3.9秒（プチュン 1.67秒 → さいごの 1まい → 1.3秒 ボード → 1.6秒 見出し → 1.7秒 帯）
        bh2 = pg.evaluate("(() => { const e = document.querySelector('#fxOv .ov.sgd .rb .bh'), z = document.querySelector('#fxOv .ov.sgd .rb .zrib'); const s = getComputedStyle(e); return { op: s.opacity, vis: s.visibility, t: e.innerText, rib: z ? getComputedStyle(z).opacity : null, ribt: z ? z.innerText.replace(/\\s+/g, '') : null }; })()")
        check(bh2['op'] == '1' and bh2['vis'] == 'visible' and bh2['t'] == '超神様的中！！！' and bh2['rib'] == '1' and bh2['ribt'] == '超大穴11大穴8が3連単に！', f'最後の1枚のときの ボードの 見出し「超神様的中！！！」と 帯は ボードと 一緒に出る（ど的中の 7.2秒を 待たない）（{bh2}）')
        pg.evaluate('TengelFx.close()')
        # 第4.71版：紫電は 押した 瞬間に プチュン（CSS・動画を 待たない）→ 動画（sd_film）が 動きだしたら go（幕が すきとおる）→ 10.05秒 ボード／読めない → さいごの 1まい（still）→ 1.3秒 ボード
        # 第4.77版〜第4.249版：極ど的中は ノーマルど的中の 幕と 動画（nd_film・音 nd）から 入って いた →
        # 第4.250版（まさちゃん 2026/11/29 21:00「極ど的中の演出のプチュンの前消せる？」）：入りを 消した ＝ 押した 瞬間に プチュン（第4.71版の 形）。ノーマルど的中の 幕・動画・音は アプリに ない
        pg.evaluate("window.__FX.films = { sgd_film: 'sgd_film.webm', sd_film: 'sd_film.webm' }")
        HAVE_SD = pg.evaluate("fetch('sd_film.webm', { method: 'HEAD' }).then(r => r.ok).catch(() => false)")
        pg.evaluate("(s) => TengelFx.show(Object.assign({ force: 'sd' }, s))", spec([11, 6, 2], [('馬単', '的中', [[11, 6]])])); pg.wait_for_timeout(300)
        check(pg.locator('#fxVh video[data-film=sd_film]').count() == 1 and pg.evaluate("document.querySelector('#fxVh video[data-film=sd_film]').preload") == 'auto' and pg.locator('#fxVh video[data-film=nd_film]').count() == 0,
              '極ど的中（紫電）の 動画は 出る 前に <video>（preload=auto）を 作って 読んでおく（第4.70版）・第4.250版：入りの ノーマルど的中の 動画は 作らない')
        pg.evaluate("window.__fxEv = []"); pg.evaluate('TengelFx.tap()'); pg.wait_for_timeout(120)
        pr0 = pg.evaluate("(() => { const o = document.querySelector('#fxOv .ov.sd'); const h = o && o.querySelector('.hb'); const p = o && o.querySelector('.pc'); const a = p && p.getAnimations ? p.getAnimations({ subtree: true }) : []; return { sd: !!o, nd: document.querySelectorAll('#fxOv .ov.nd, #fxOv .ndt').length, pc: p ? getComputedStyle(p).visibility : '', run: a.some(x => x.playState === 'running'), hb: !h || getComputedStyle(h).visibility === 'hidden' || getComputedStyle(h).opacity === '0', pk: TengelFx.current().pk, push: document.querySelectorAll('#fxOv .pbox .push').length, cv: document.querySelectorAll('#fxOv canvas.fxpk').length }; })()")
        check(pr0['sd'] and pr0['nd'] == 0 and pr0['pc'] == 'visible' and pr0['run'] and pr0['hb'] and pr0['pk'] == 0 and pr0['push'] == 0 and pr0['cv'] == 0,
              f'極ど的中（第4.250版）：押した 瞬間に 極ど的中の 幕で 青白い プチュン（ノーマルど的中の 幕・押した 画面・赤金のプチュンは なし・ボードはまだ）（{pr0}）')
        if HAVE_SD:
            pg.wait_for_function("() => (TengelFx.current() || {}).film === 1", timeout=6000)
            v = pg.evaluate("(() => { const v = document.querySelector('#fxOv video.sgv.on'); return v ? { paused: v.paused, film: v.getAttribute('data-film'), t: v.currentTime } : null; })()")
            # 第4.253版：動画は はじめの 1.1秒（黒）を とばして 流す（プチュンの あとの 間を なくす）
            check(v is not None and 1.05 <= v['t'] <= 1.6 and pg.evaluate("window.__FX.t.SDK") == 1.1, f'極ど的中（第4.253版）：動画は 1.1秒から 流れる（動きだした 時 {v and round(v["t"], 2)}秒）')
            check(v is not None and v['paused'] is False and v['film'] == 'sd_film' and pg.locator('#fxOv .ov.sd.go').count() == 1 and pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.sd')).backgroundColor") == 'rgba(0, 0, 0, 0)' and 'film:sd' in pg.evaluate('window.__fxEv')
                  and pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.sd .hb')).opacity") == '0' and pg.locator('#fxOv video').count() == 1 and not {'pre:sd', 'blackout:sd', 'up:sd'} & set(pg.evaluate('window.__fxEv')),
                  f'極ど的中：すぐ 動画が 舞台で 動きだす（go・幕が すきとおる）・ボードはまだ 出ない・入りの 合図（pre・blackout・up）は ない（{v}）')
            pg.wait_for_timeout(1500)
            check(pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.sd .pc')).visibility") == 'hidden', '紫電：プチュンは 約1秒で 終わる（あとは 動画）')
            pg.wait_for_timeout(6900)
            check(pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.sd .hb')).opacity") == '0', '紫電：8.4秒すぎ（ど！！！的中の 2.5秒）は まだ ボードを出さない（第4.253版：動画を 1.1秒 とばす ので ボードは8.95秒）')
            pg.wait_for_timeout(1700)      # ボード 8.95秒・「閉じる」 9.79秒（行の はじまり 9.25秒 ＋ 3行 ＋ 0.3秒）
            check(pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.sd .hb')).opacity") == '1' and pg.evaluate("getComputedStyle(document.querySelector('#fxOv .close')).visibility") == 'visible' and pg.locator('#fxOv .rb.fz .bh').inner_text() == 'ど的中！！！',
                  '紫電：8.95秒で ボード「ど的中！！！」→「閉じる」（第4.253版：前は 10.05秒）')
        else:
            print('  ⚠️ 紫電の 動画の webm がない（ffmpeg で 作ると 動画の 流れも 確かめる）')
        pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(200)
        check(pg.evaluate("[...document.querySelectorAll('#fxVh video')].every(v => v.paused && v.currentTime === 0)") and pg.locator('#fxOv').count() == 0, '極ど的中：「閉じる」→ 動画を 止めて 置き場へ')
        # プチュンの とちゅうで とじる → 動画と 時刻の しかけが のこらない
        pg.evaluate("(s) => TengelFx.show(Object.assign({ force: 'sd' }, s))", spec([11, 6, 2])); pg.wait_for_timeout(200); pg.evaluate('TengelFx.tap()'); pg.wait_for_timeout(500)
        pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(2500)
        check(pg.locator('#fxOv').count() == 0 and pg.evaluate("[...document.querySelectorAll('#fxVh video')].every(v => v.paused)"), '極ど的中：プチュンの 途中で「閉じる」→ 後から 動画・ボードが出て こない')
        pg.evaluate("window.__FX.films = { sgd_film: 'sgd_film.webm', sd_film: 'nai_sd_film.webm' }")   # ない 名前 → error → still
        pg.evaluate("(s) => TengelFx.show(Object.assign({ force: 'sd' }, s))", spec([11, 6, 2])); pg.wait_for_timeout(200); pg.evaluate('TengelFx.tap()'); pg.wait_for_timeout(1600)
        cst3 = pg.evaluate('TengelFx.current()')
        check(cst3['kind'] == 'sd' and cst3['film'] == 2 and cst3['pk'] == 0 and pg.locator('#fxOv .ov.sd.still').count() == 1 and pg.locator('#fxOv .ov.sd.go').count() == 0 and pg.locator('#fxOv .ov.nd').count() == 0 and pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.sd .sds')).display") == 'block',
              f'紫電で 動画が 読めない → 極ど的中の 最後の1枚（still）（{cst3}）')
        pg.wait_for_timeout(1400)
        bh3 = pg.evaluate("(() => { const e = document.querySelector('#fxOv .ov.sd .rb .bh'); const s = getComputedStyle(e); return { op: s.opacity, vis: s.visibility, t: e.innerText, hb: getComputedStyle(document.querySelector('#fxOv .ov.sd .hb')).opacity }; })()")
        check(bh3['op'] == '1' and bh3['hb'] == '1' and bh3['t'] == 'ど的中！！！' and pg.evaluate("window.__FX.t.SDUP") is None, f'紫電の still：1.3秒で ボード・見出しも ボードと 一緒に（第4.250版：入りの 時刻 SDUP はない）（{bh3}）')
        pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(100)
        # 第4.165版（まさちゃん 2026/11/13 11:52「あと、ノーマル的中の演出消して！」）：D で M で ない レース（前は ノーマルど的中：くじは ない）→ 極ど的中。決めて 出す nd も 極ど的中（静かな ボードでも）
        #   第4.250版：極ど的中の 入り（ノーマルど的中の 幕と 動画）も なし
        pg.evaluate("window.__FX.films = { sgd_film: 'sgd_film.webm', sd_film: 'sd_film.webm' }")
        pg.evaluate("window.__seq([0.5, 0.9])")
        kn = pg.evaluate("(s) => TengelFx.show(s)", spec([11, 6, 2], [('馬単', '不的中', [])])); pg.wait_for_timeout(300)
        po = pg.locator('#fxOv')
        check(kn == 'sd' and pg.locator('#fxVh video[data-film=nd_film]').count() == 0 and pg.locator('#fxVh video[data-film=sd_film]').count() == 1
              and po.locator('.ov.fz .pbox.pz .push').count() == 1 and po.locator('.pbox.rbw').count() == 0 and 'k-sd' in po.get_attribute('class') and pg.evaluate('TengelFx.current()')['pz'] == 1.4,
              f'第4.165版：D でM で ない（3連単 11・6・2 だけ：前は ノーマルど的中）→ 極ど的中（{kn}）・PUSHは ど的中の 形（1.4倍）・極ど的中の 動画（sd_film）を 出る 前に 読んでおく（第4.250版：入りの 動画は 読まない）')
        pg.evaluate("window.__fxEv = []"); pg.evaluate('TengelFx.tap()'); pg.wait_for_timeout(150)
        nd0 = pg.evaluate("(() => { const c = TengelFx.current(); return { nd: !!document.querySelector('#fxOv .ov.nd'), sd: !!document.querySelector('#fxOv .ov.sd'), kind: c.kind, pk: c.pk, ndt: document.querySelectorAll('#fxOv .ndt').length, pc: document.querySelectorAll('#fxOv .ov.sd .pc').length, push: document.querySelectorAll('#fxOv .pbox .push').length }; })()")
        check(not nd0['nd'] and nd0['sd'] and nd0['kind'] == 'sd' and nd0['pk'] == 0 and nd0['ndt'] == 0 and nd0['pc'] == 1 and nd0['push'] == 0 and pg.evaluate("window.__FX.sfx.ndt") is None,
              f'押すと すぐ 極ど的中の プチュン（第4.250版：ノーマルど的中の 幕と 押した 画面の 入りはなし）（{nd0}）')
        pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(200)
        NDK = []
        for fx_on in (True, False):
            pg.evaluate("(v) => TengelFx.set({ effects: v })", fx_on)
            NDK.append(pg.evaluate("(s) => { const k = TengelFx.show(Object.assign({ force: 'nd' }, s)); const c = TengelFx.current(); const r = k + '/' + c.kind + '/' + document.querySelector('#fxOv').className.split(' ')[0]; TengelFx.close(); return r; }", spec([11, 6, 2]))); pg.wait_for_timeout(60)
        pg.evaluate("TengelFx.set({ effects: true })")
        check(NDK == ['sd/sd/k-sd'] * 2, f'決めて 出す ノーマルど的中（force の nd：前の 道具・試し）も 極ど的中に なる（静かな ボードでも）（{NDK}）')
        pg.evaluate("window.__FX.films = { sgd_film: 'sgd_film.webm', sd_film: 'nai_sd_film.webm' }")   # ない 名前 → error → 極ど的中の さいごの 1まい
        pg.evaluate("(s) => TengelFx.show(Object.assign({ force: 'nd' }, s))", spec([11, 6, 2])); pg.wait_for_timeout(200); pg.evaluate('TengelFx.tap()'); pg.wait_for_timeout(1600)
        cst4 = pg.evaluate('TengelFx.current()')
        check(cst4['kind'] == 'sd' and cst4['film'] == 2 and pg.locator('#fxOv .ov.sd.still').count() == 1 and pg.locator('#fxOv .ov.nd').count() == 0 and pg.locator('#fxOv .ov.nd.still').count() == 0,
              f'動画が 読めないとき：ノーマルど的中の 最後の1枚は 出ない → 極ど的中の 最後の1枚（still）（{cst4}）')
        pg.wait_for_timeout(1400)
        bh4 = pg.evaluate("(() => { const e = document.querySelector('#fxOv .ov.sd .rb .bh'); const s = getComputedStyle(e); return { op: s.opacity, t: e.innerText, hb: getComputedStyle(document.querySelector('#fxOv .ov.sd .hb')).opacity }; })()")
        check(bh4['op'] == '1' and bh4['hb'] == '1' and bh4['t'] == 'ど的中！！！' and pg.evaluate("[window.__FX.art.nd, window.__FX.t.ND, window.__FX.t.NDS, window.__FX.sfx.nd, window.__FX.sfx.ndt, window.__FX.films.nd_film, window.__FX.reveal.nd].every(x => x === undefined)")
              and pg.evaluate("window.__FX.css.includes('fxsdBoard .5s cubic-bezier(.2,.9,.3,1.1) 8.95s both')") and not pg.evaluate("window.__FX.css.includes('.ov.fz.nd')"),
              f'1.3秒で ボード「ど的中！！！」・第4.250版：ノーマルど的中の 幕／CSS／動画／音（極ど的中の 入りに 使っていた）と 押した 画面の 音は 束に ない（{bh4}）')
        pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(100)
        # ---- 第4.117版：神様極的中（gk）----
        #   神様の 条件（decide の gd）で godN（結果を 決めた さいごの 30レースの 中の 神様の 数：src.html の godCount）が 2以上 → くじを ひかずに gk（超神様・超プレミアム神様より 先）。
        #   PUSH は 超神様と 同じ 虹色の 1.6倍（まさちゃん「金のpushボタンはいらない！今まで通りでいいよ！」）→ 押すと ノーマルど的中と 同じ 押した 画面（.ndt・音 ndt）
        #   → 動画（gk_film）→ 12秒で ボード「神様極的中！！！」（帯は 超大穴と 大穴）／読めない → さいごの 1まい（still）→ 1.3秒 ボード
        #   第4.250版（まさちゃん 2026/11/29 21:02「超神様的中と神様極的中の最初に激馬熱馬のプチュン入れて！」）：押した 画面は なし ＝ 押すと 激馬熱馬の プチュン（音 gkp）→
        #   1.17秒に 動画（はじめの 0.5秒の 真っ暗が 黒い 幕の 下）→ 1.67秒（音が プツンと 切れる）に 黒い 幕が 消えて 顔が 暗闇から（ボードは 動画が 動きだして 12.93秒）
        pg.evaluate("window.__FX.films = { sgd_film: 'sgd_film.webm', sd_film: 'sd_film.webm', gk_film: 'gk_film.webm' }")
        HAVE_GK = pg.evaluate("fetch('gk_film.webm', { method: 'HEAD' }).then(r => r.ok).catch(() => false)")
        GS = spec([11, 8, 2], [('馬単', '的中', [[11, 8]]), ('ワイド', '不的中', [])])
        gks = []
        for gn, rnd in ((None, [0]), (0, [0]), (1, [0.99]), (1, [0]), (2, [0]), (2, [0.99]), (7, [0.5])):
            pg.evaluate("(a) => window.__seq(a)", rnd)
            gks.append(pg.evaluate("(s) => { const k = TengelFx.show(s); TengelFx.close(); return k; }", GS if gn is None else dict(GS, godN=gn))); pg.wait_for_timeout(60)
        pg.evaluate("TengelFx._rand = () => 0.99")
        gfz = [pg.evaluate("(s) => { const k = TengelFx.show(s); TengelFx.close(); return k; }", dict(sp_, godN=9)) for sp_ in (spec([11, 8, 2]), spec([11, 6, 2], [('馬単', '的中', [[11, 6]])]), spec([11, 6, 2]), spec([8, 5, 2], [('馬単', '的中', [[8, 5]])]))]
        check(gks == ['sgd', 'sgd', 'sgd', 'sgd', 'gk', 'gk', 'gk'] and gfz == ['sgd', 'sd', 'sd', 'big'],
              f'神様極的中の 出かた（第4.118版）：G・M で godN 2以上 → 神様極的中（超神様より 先）・godN 0・1・なし → 超神様的中（第4.162版：超プレミアム神様的中は なし）・G でM で ない／D／B は godN が あっても その 種類（{gks}・{gfz}）')
        kg = pg.evaluate("(s) => TengelFx.show(s)", dict(GS, godN=2)); pg.wait_for_timeout(300)
        PB = "(() => { const b = document.querySelector('#fxOv .pbox'), p = b && b.querySelector('.push'); return { box: b ? b.className : '', pz: b ? b.style.getPropertyValue('--pz') : '', push: p ? p.className : '', rbf: document.querySelectorAll('#fxOv .pbox .push .rbf').length, rba: document.querySelectorAll('#fxOv .pbox .rba').length, cur: TengelFx.current().pz, label: p ? p.getAttribute('aria-label') : '', fz: !!document.querySelector('#fxOv .ov.fz .pbox') }; })()"
        pbg = pg.evaluate(PB)
        gsx = pg.evaluate('TengelFx.sfxState()')
        check(kg == 'gk' and 'k-gk' in pg.locator('#fxOv').get_attribute('class') and pbg['fz'] and 'rbw' in pbg['box'] and pbg['rbf'] == 1 and pbg['rba'] == 1 and pbg['cur'] == 1.6 and pbg['label'] == '神様極的中ボタン'
              and pg.locator('#fxVh video[data-film=gk_film]').count() == 1 and pg.evaluate("document.querySelector('#fxVh video[data-film=gk_film]').preload") == 'auto' and {'fz_push', 'gkp', 'gk'} <= set(gsx['keys']) and 'ndt' not in gsx['keys']
              and pg.evaluate("window.__FX.sfx.gk") == 'sfx_gk4.m4a' and pg.evaluate("window.__FX.sfx.fz_push") == 'sfx_fz_push.m4a',      # 第4.215版：寄りを ゆっくりに した 動画の 時刻の 音（sfx_gk2.m4a）→ 第4.216版：寄りを 1つ 0.6秒 に した 動画の 音（sfx_gk3.m4a）→ 第4.251版：0.5秒（sfx_gk4.m4a）
              f'神様極的中のPUSH：超神様と 同じ 虹色の PUSH（1.6倍・まわる 虹・面に 流れる 虹）・名前「神様極的中ボタン」・音は ど的中のPUSHの 音（fz_push）・出る 前に 動画と 音（第4.250版：激馬熱馬の プチュン gkp・gk）を 読んでおく（{pbg}）')
        pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(100)
        pg.evaluate("(s) => TengelFx.show(Object.assign({ force: 'sgd' }, s))", GS); pg.wait_for_timeout(300)
        pbs = pg.evaluate(PB)
        pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(100)
        check({k: v for k, v in pbg.items() if k != 'label'} == {k: v for k, v in pbs.items() if k != 'label'} and pbs['label'] == '超神様的中ボタン',
              f'第4.117版（まさちゃん「金のpushボタンはいらない！今まで通りでいいよ！」）：神様極的中のPUSHは 超神様的中と 同じ 形・大きさ・虹色（金の PUSHはなし）（{pbs}）')
        pg.evaluate("(s) => TengelFx.show(s)", dict(GS, godN=3)); pg.wait_for_timeout(300)
        pg.evaluate("window.__fxEv = []"); pg.evaluate('TengelFx.tap()'); pg.wait_for_timeout(150)
        gk0 = pg.evaluate("(() => { const o = document.querySelector('#fxOv .ov.gk'); const h = getComputedStyle(o.querySelector('.hb')); const cv = document.querySelector('#fxOv canvas.fxpk'); return { cls: o.className, bg: getComputedStyle(o).backgroundColor, hb: h.visibility === 'hidden' || h.opacity === '0', img: [...o.querySelectorAll('img')].map(i => i.src.split('/').pop()), ndt: document.querySelectorAll('#fxOv .ndt, #fxOv .pressed').length, cv: !!cv, cz: cv ? getComputedStyle(cv).zIndex : '', pk: TengelFx.current().pk, push: document.querySelectorAll('#fxOv .pbox .push').length, sr: (o.querySelector('.sr') || {}).textContent || '', oz: getComputedStyle(o).zIndex }; })()")
        # 第4.251版：動画は 押して 0.05秒から プチュンの 黒い 幕（キャンバス：z-index 90）の 下で 流しはじめる ＝ 0.15秒では もう pk 2・幕は すきとおって いる こと（go）が ある（黒は キャンバス）
        check('fz' in gk0['cls'] and (gk0['bg'] == 'rgb(0, 0, 0)' or (HAVE_GK and 'go' in gk0['cls'])) and gk0['hb'] and gk0['img'] == ['gk_last3.webp'] and gk0['ndt'] == 0 and gk0['cv'] and gk0['cz'] == '90'
              and gk0['pk'] == (2 if HAVE_GK else 1) and gk0['push'] == 0 and '神様極的中' in gk0['sr'] and gk0['oz'] == '31',
              f'神様極的中（第4.250版）：押すと 激馬熱馬の プチュン（いちばん 上の 黒い 幕と 赤金の 線）・押した 画面（.ndt・押された PUSH）は なし・ボードはまだ・絵は 動画の 最後の1枚だけ・'
              f'第4.251版：動画は 0.05秒から 黒い 幕の 下で（pk {gk0["pk"]}）（{gk0}）')
        if HAVE_GK:
            pg.wait_for_function("() => (TengelFx.current() || {}).film === 1", timeout=6000)
            v = pg.evaluate("(() => { const v = document.querySelector('#fxOv video.sgv.on'); return v ? { paused: v.paused, film: v.getAttribute('data-film'), t: v.currentTime } : null; })()")
            check(v is not None and v['paused'] is False and v['film'] == 'gk_film' and pg.locator('#fxOv .ov.gk.go').count() == 1 and pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.gk')).backgroundColor") == 'rgba(0, 0, 0, 0)' and 'film:gk' in pg.evaluate('window.__fxEv')
                  and pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.gk .hb')).opacity") == '0' and pg.locator('#fxOv video').count() == 1,
                  f'神様極的中：動画が 舞台で 動きだす（go・幕が すきとおる）・ボードはまだ（{v}）')
            pg.evaluate("window.__goT = performance.now()")
            pg.wait_for_function("() => !document.querySelector('#fxOv canvas.fxpk')", timeout=3000)
            tcv = pg.evaluate("performance.now() - window.__goT")
            check(250 < tcv < 1300 and 'dark:gk' in pg.evaluate('window.__fxEv'), f'神様極的中：動画は プチュンの 黒い 幕の 下で 動きだし、約0.5秒 あと（第4.251版：押して0.55秒）に 黒い 幕が 消える（{tcv:.0f}ms）')
            pg.wait_for_function("() => performance.now() - window.__goT > 12100", timeout=15000)      # 第4.215版：寄りを ゆっくりに した ぶん 1.73秒 おそい（ボードは 13.73秒）→ 第4.216版：寄り 1つ 0.6秒（ボードは 12.93秒）→ 第4.251版：0.5秒（12.53秒）
            hb114 = pg.evaluate("(() => { const h = getComputedStyle(document.querySelector('#fxOv .ov.gk .hb')); return { op: h.opacity, k: getComputedStyle(document.querySelector('#fxOv .ov.gk .gkk')).opacity, t: Math.round(performance.now() - window.__goT) }; })()")
            check(hb114['op'] == '0' and hb114['k'] == '0', f'神様極的中：12.1秒（最後の 場面：虹色の 極と 雷）は まだ ボードを出さない（{hb114}）')
            pg.wait_for_function("() => performance.now() - window.__goT > 14500", timeout=5000)
            gb = pg.evaluate("(() => { const z = document.querySelector('#fxOv .ov.gk .rb .zrib'); return { hb: getComputedStyle(document.querySelector('#fxOv .ov.gk .hb')).opacity, close: getComputedStyle(document.querySelector('#fxOv .close')).visibility, t: document.querySelector('#fxOv .rb.fz .bh').innerText, rib: z ? z.innerText.replace(/\\s+/g, '') : '', zx: [...document.querySelectorAll('#fxOv .rb .brows li.top .n.zx')].map(n => n.innerText) }; })()")
            check(gb['hb'] == '1' and gb['close'] == 'visible' and gb['t'] == '神様極的中！！！' and gb['rib'] == '超大穴11大穴8が3連単に！' and gb['zx'] == ['11', '8'],
                  f'神様極的中：12.53秒で ボード「神様極的中！！！」（帯は 超大穴11と 大穴 8・3連単の 11と8に 虹色の 輪）→「閉じる」（{gb}）')
        else:
            print('  ⚠️ 神様極的中の 動画の webm がない（ffmpeg で 作ると 動画の 流れも 確かめる）')
        pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(200)
        check(pg.locator('#fxOv').count() == 0 and pg.evaluate("[...document.querySelectorAll('#fxVh video')].every(v => v.paused && v.currentTime === 0 && !v.className)"), '神様極的中：「閉じる」→ 動画を 止めて 初めに 戻して 置き場へ')
        pg.evaluate("window.__FX.films = Object.assign({}, window.__FX.films, { gk_film: 'nai_gk_film.webm' })")   # ない 名前 → error → still
        pg.evaluate("(s) => TengelFx.show(Object.assign({ force: 'gk' }, s))", GS); pg.wait_for_timeout(200); pg.evaluate('TengelFx.tap()'); pg.wait_for_timeout(1000)      # 第4.250版：プチュン（1.67秒）の あとに さいごの 1まい → 第4.251版：神様極的中の プチュンは 0.55秒（一拍で 顔へ）
        cg = pg.evaluate('TengelFx.current()')
        check(cg['kind'] == 'gk' and cg['film'] == 2 and pg.locator('#fxOv .ov.gk.still').count() == 1 and pg.locator('#fxOv .ov.gk.go').count() == 0 and pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.gk .gks')).display") == 'block' and pg.evaluate("getComputedStyle(document.querySelector('#fxOv .ov.gk .hb')).opacity") == '0',
              f'神様極的中で 動画が 読めない → 動画の 最後の1枚（still）・ボードはまだ（{cg}）')
        pg.wait_for_timeout(1900)   # 押して 2.9秒（第4.251版：プチュン 0.55秒 → さいごの 1まい → 1.3秒 ボード → 1.6秒 見出し → 1.7秒 帯）
        bhg = pg.evaluate("(() => { const e = document.querySelector('#fxOv .ov.gk .rb .bh'), z = document.querySelector('#fxOv .ov.gk .rb .zrib'); const s = getComputedStyle(e); return { op: s.opacity, vis: s.visibility, t: e.innerText, rib: z ? getComputedStyle(z).opacity : null, ribt: z ? z.innerText.replace(/\\s+/g, '') : null, hb: getComputedStyle(document.querySelector('#fxOv .ov.gk .hb')).opacity, k: getComputedStyle(document.querySelector('#fxOv .ov.gk .gkk')).opacity }; })()")
        check(bhg['op'] == '1' and bhg['vis'] == 'visible' and bhg['hb'] == '1' and bhg['t'] == '神様極的中！！！' and bhg['rib'] == '1' and bhg['ribt'] == '超大穴11大穴8が3連単に！' and bhg['k'] == '1'
              and pg.evaluate("window.__FX.t.GKS") == {'FROM': 12.28, 'WAIT': 1.0} and pg.evaluate("window.__FX.t.GK") == 12.38 and pg.evaluate("window.__FX.t.GKB") == 12.53 and pg.evaluate("window.__FX.art.gk") == ['gk_last3.webp']
              and pg.evaluate("window.__FX.films.gk_film") is not None and pg.evaluate("window.__FX.css.includes('fxsdBoard .5s cubic-bezier(.2,.9,.3,1.1) 12.53s both')"),
              f'神様極的中の still：1.3秒で ボード（うしろは 少し 暗く）・見出し「神様極的中！！！」と 帯（超大穴と 大穴）も 一緒に・音は sfx_gk4 の12.28秒から・ボードは 動画の 12.53秒（第4.251版：寄りを 1つ 0.5秒）（{bhg}）')
        pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(100)
        pg.evaluate("TengelFx.set({ calm: true })")
        pg.evaluate("(s) => TengelFx.show(s)", dict(GS, godN=2)); pg.wait_for_timeout(200); pg.evaluate('TengelFx.tap()'); pg.wait_for_timeout(300)
        cgc = pg.evaluate('TengelFx.current()')
        cgc['ndt'] = pg.locator('#fxOv .ndt').count(); cgc['cv'] = pg.locator('#fxOv canvas.fxpk').count()
        check(cgc['kind'] == 'gk' and cgc['film'] == 2 and pg.locator('#fxOv .fxs.calm .ov.gk.still').count() == 1 and pg.locator('#fxOv video.sgv').count() == 0 and cgc['ndt'] == 0 and cgc['cv'] == 0 and cgc['pk'] == 0,
              f'控えめの 神様極的中：プチュンも 動画も 出さず 最後の1枚（still）→ 1.3秒 ボード（{cgc}）')
        pg.evaluate('TengelFx.close()'); pg.evaluate("TengelFx.set({ calm: null, effects: false })"); pg.wait_for_timeout(100)
        kq = [pg.evaluate("(s) => TengelFx.show(s)", dict(GS, godN=2))]; pg.wait_for_timeout(300)
        qg = pg.evaluate("(() => ({ push: document.querySelectorAll('#fxOv .push').length, quiet: document.querySelectorAll('#fxOv .fxs .ov.miss.quiet').length, t: document.querySelector('#fxOv .rb.fz .bh').textContent.replace(/\\s+/g, ''), rib: document.querySelector('#fxOv .rb .zrib').textContent.replace(/\\s+/g, '') }))()")   # 第4.118版：textContent（重い ときは 0.3秒で まだ 描かれて いない ことが ある）
        pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(100)
        kq.append(pg.evaluate("(s) => { const k = TengelFx.show(s); TengelFx.close(); return k; }", dict(GS, godN=1)))
        pg.evaluate("TengelFx.set({ effects: true })")
        check(kq == ['gk', 'sgd'] and qg == {'push': 0, 'quiet': 1, 't': '神様極的中！！！', 'rib': '超大穴11大穴8が3連単に！'},
              f'的中エフェクト オフ（TengelFx.show を 直接 呼んだ 時）：godN 2以上なら 静かな ボードの 見出しが「神様極的中！！！」（帯は 超大穴と 大穴）・1つ だけなら 超神様的中の ボード（第4.162版）（{kq}・{qg}）')
        pg.evaluate("window.__FX.films = { sgd_film: 'sgd_film.webm', sd_film: 'sd_film.webm' }")
        # 紫電（CSS と SVG）：押したあとの 部品と ボード（第4.86版：超プレミアムど的中・神様的中は なし・第4.162版：プレミアムど的中・超プレミアム神様的中も なし）
        check(sorted(pg.evaluate("Object.keys(window.__FX.reveal)")) == ['big', 'gk', 'hit', 'hit_t', 'miss', 'sd', 'sgd'] and pg.evaluate("window.__FX.art.gd") is None and pg.evaluate("window.__FX.sfx.gd") is None
              and pg.evaluate("['zp', 'pc', 'spg', 'spg_up'].filter(k => window.__FX.sfx[k]).length + (window.__FX.art.pm ? 1 : 0) + (window.__FX.films.spg_up ? 1 : 0)") == 0 and 'gd' not in pg.evaluate("Object.keys(window.__FX.board.titles)") and 'hidden' not in pg.evaluate("Object.keys(window.__FX.board.titles)"),
              '第4.86版：隠れど的中・超プレミアムど的中・神様的中の 押したあと・神様の 絵と 音・見出しは 入っていない・第4.162版：プレミアムど的中・超プレミアム神様的中の 押したあと・音（pc・zp・spg・spg_up）・絵（pm）・昇格の 動画も 入っていない')
        for kind, cls, parts, title, ribs in (('sd', 'sd', ('.sds', '.sdk', '.pc'), 'ど的中！！！', '11番人気が3連単に！'),):
            pg.evaluate("(s) => TengelFx.show(Object.assign({ force: '%s' }, s))" % kind, spec([11, 6, 2], [('馬単', '的中', [[11, 6]])])); pg.wait_for_timeout(200)
            po = pg.locator('#fxOv')
            okp = (po.locator('.ov.fz .pbox.rbw .push .rbf').count() == (0 if kind == 'sd' else 1)) and f'k-{kind}' in po.get_attribute('class') and (kind != 'sd' or pg.evaluate('TengelFx.current()')['pz'] == 1.4)   # 紫電の PUSH は ど的中と 同じ（1.4倍・虹色なし）
            pg.evaluate('TengelFx.tap()'); pg.wait_for_timeout(400)
            if kind == 'sd':   # 第4.250版：極ど的中は 押した 瞬間に 極ど的中の 幕（入りは なし）
                pg.wait_for_function("() => !!document.querySelector('#fxOv .ov.sd')", timeout=8000)
            have = {p_: po.locator(f'.ov.{cls} {p_}').count() for p_ in parts}
            imgs_bad = pg.evaluate("[...document.querySelectorAll('#fxOv img')].filter(i => i.complete && i.naturalWidth === 0 && !/sgd_last|pm_|gd_|sd_/.test(i.src)).length")
            check(okp and po.locator(f'.fxs .ov.fz.{cls}').count() == 1 and all(have.values()) and po.locator('.rb.fz .bh').text_content() == title and ribs in po.locator('.rb .zrib').text_content() and imgs_bad == 0 and po.locator('.rb .brows li.top .bt').text_content() == '3連単',   # ボードは まだ 見えない（text_content）
                  f'{kind}：PUSHは ど的中と 同じ → 押した後の 部品（{"・".join(parts)}）→ ボード「{title}」・3連単の 行が 一番上（{have}）')
            if kind == 'sd':   # 第4.71版：紫電は 絵を 使わない（ど！！！的中も 動画の 中の 3D）。さいごの 1まいと プチュン（ど的中と 同じ 部品）・ボードは 10.05秒
                srcs = pg.evaluate("[...new Set([...document.querySelectorAll('#fxOv .ov.sd img')].map(i => i.src.split('/').pop()))].sort()")
                check(srcs == ['sd_last4.webp'] and po.locator('.ov.sd .pc .pcl').count() == 1 and po.locator('.ov.sd .pc .pca path').count() > 20
                      and po.locator('.ov.sd .sdC, .ov.sd .sdlogo, .ov.sd .sdbt, .ov.sd .sdar').count() == 0
                      and pg.evaluate("window.__FX.css.includes('fxsdBoard .5s cubic-bezier(.2,.9,.3,1.1) 8.95s both')") and pg.evaluate("window.__FX.t.SD") == 9.9
                      and pg.evaluate("window.__FX.art.sd") == ['sd_last4.webp'] and pg.evaluate("window.__FX.t.SDS") == {'FROM': 9.8, 'WAIT': 1.0} and pg.evaluate("window.__FX.sfx.sdp") == 'sfx_sdp4.m4a',      # 第4.245版：オリジナルの ガガガ振動（sfx_sdp2）→ 第4.246版：重低音フリーズ（sfx_sdp3）
                      f'紫電（第4.71版）：絵は 最後の1枚だけ（{srcs}）・押した 瞬間の プチュンは ど的中と 同じ 部品・音は sfx_sdp4（第4.251版：青い稲妻）・ボードは8.95秒（第4.253版）')
            pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(100)
        pg.evaluate("TengelFx._rand = null")
        # 着せ替えの テーマで：超神様的中（第4.162版：前は プレミアムど的中で ためして いた）の ボードは その テーマの ど的中の 形（第4弾・16.4）
        #   第4.147版：桜を 外した ので 夕焼け（のこった「季節・行事」の 壁紙）で
        pg.evaluate("TengelKisekae.apply('sunset')"); pg.wait_for_timeout(600)
        pg.evaluate("(s) => TengelFx.show(Object.assign({ force: 'sgd' }, s))", spec([11, 8, 2])); pg.wait_for_timeout(200); pg.evaluate('TengelFx.tap()'); pg.wait_for_timeout(300)
        rbk = pg.locator('#fxOv .rb')
        check(rbk.count() == 1 and 't-sunset' in rbk.get_attribute('class') and 'fz' in rbk.get_attribute('class') and pg.locator('#fxOv .ov.sgd').count() == 1 and rbk.locator('.bh').text_content() == '超神様的中！！！', f'夕焼けの テーマでも 超神様的中は 同じ・ボードは 夕焼けの ど的中の 形（{rbk.get_attribute("class")}）')
        pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(100)
        # 第4.89版：ボタンの 四角が すき通った テーマ（ドットの 馬：第4.147版で クリスマスの ツリーを 外した ので ドットで）の 虹は、四角い .rbf を 重ねず、SVG の 中に 絵の 形で 切りぬいた 虹（.rbwo・mask）
        pg.evaluate("""(async () => { const w = await TengelLocal.getMeta('wallet'); w.events.push({ id: 'unlock-theme:pixel', kind: 'unlock', bucket: '', amount: 0, at: new Date().toISOString(), use: { paid_sub: 0, paid_pack: 0, free: 0 }, what: 'theme:pixel', device: 'x' }); await TengelLocal.putMeta(w); })()""")
        pg.wait_for_timeout(400); pg.evaluate("TengelKisekae.apply('pixel')"); pg.wait_for_timeout(800)
        pg.evaluate("(s) => TengelFx.show(Object.assign({ force: 'sgd' }, s))", spec([11, 8, 2])); pg.wait_for_timeout(400)
        if PIC:      # 第4.148版：絵の PUSH は、絵の 形で 切りぬいた 虹（.rbf に CSS の mask）。SVG の 面は ない
            rb = pg.evaluate("""() => { const f = document.querySelector('#fxOv .pbox.rbw .push.pim .rbf'), cs = f ? getComputedStyle(f) : null; return { rbf: document.querySelectorAll('#fxOv .pbox.rbw .push .rbf').length, rbw: document.querySelectorAll('#fxOv .pbox.rbw').length,
              svg: document.querySelectorAll('#fxOv .pbox.rbw .push svg').length, img: (document.querySelector('#fxOv .pbox.rbw .push.pim .pimg') || { getAttribute: () => '' }).getAttribute('src'), mask: cs ? (cs.webkitMaskImage || cs.maskImage || '') : '',
              bg: getComputedStyle(document.querySelector('#fxOv .pbox.rbw .push')).backgroundColor }; }""")
            check(rb['rbw'] == 1 and rb['rbf'] == 1 and rb['svg'] == 0 and rb['img'] == 'pb_pixel.webp' and 'pb_pixel.webp' in rb['mask'] and rb['bg'] in ('rgba(0, 0, 0, 0)', 'transparent'),
                  f'第4.148版：ドットの 超神様的中のPUSHは 絵（ドットの 馬）・虹は 絵の 形で 切りぬく（四角い 虹に ならない）（{rb}）')
        else:
            rb = pg.evaluate("""() => ({ rbf: document.querySelectorAll('#fxOv .pbox.rbw .push .rbf').length, rbw: document.querySelectorAll('#fxOv .pbox.rbw').length, svg: document.querySelectorAll('#fxOv .pbox.rbw .push svg').length,
              o: document.querySelectorAll('#fxOv .pbox.rbw .push svg .rbwo').length, mask: document.querySelectorAll('#fxOv .pbox.rbw .push svg mask use').length, anim: document.querySelectorAll('#fxOv .pbox.rbw .push svg .rbwo animateTransform').length,
              blend: getComputedStyle(document.querySelector('#fxOv .pbox.rbw .push svg .rbwo')).mixBlendMode, bg: getComputedStyle(document.querySelector('#fxOv .pbox.rbw .push')).backgroundColor })""")
            check(rb['rbw'] == 1 and rb['rbf'] == 0 and rb['svg'] == 2 and rb['o'] == 1 and rb['mask'] == 1 and rb['anim'] == 1 and rb['blend'] == 'color' and rb['bg'] in ('rgba(0, 0, 0, 0)', 'transparent'),
                  f'第4.89版：ドットの 超神様的中のPUSHは 四角い 虹（.rbf）なし・面の 絵（ドットの 馬）だけに 絵の 形の 虹（まわりの 飾りは そのまま）（{rb}）')
        pg.evaluate('TengelFx.close()'); pg.evaluate("TengelKisekae.apply('default')"); pg.wait_for_timeout(400)
        pg.evaluate("TengelFx.set({ calm: null })")
        sv = pg.evaluate("TengelLocal.getSetting('fx')")
        check(sv == {'effects': True, 'calm': None, 'sound': True, 'yomi': True} and pg.evaluate('TengelFx.calm()') is False, f'設定は保存される（{sv}）')
        pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(500)
        fc = pg.locator('#setFx')
        check(fc.count() == 1 and fc.locator('.seg[data-fx]').count() == 3 and fc.locator('.seg[data-fx=effects] button[data-v="1"]').get_attribute('aria-pressed') == 'true' and fc.locator('.seg[data-fx=calm] button[data-v="0"]').get_attribute('aria-pressed') == 'true' and fc.locator('.seg[data-fx=sound] button[data-v="1"]').get_attribute('aria-pressed') == 'true' and pg.evaluate("(() => { let e = document.querySelector('#setNotify').nextElementSibling; if (e && e.id === 'setFriend') e = e.nextElementSibling; return e && e.id; })()") == 'setFx',
              '設定に「的中の演出」（的中エフェクト オン・控えめ オフ・効果音 オン）が、お知らせのカードの次にある（第4.260版：あいだに フレンドの カード）')
        fc.locator('.seg[data-fx=sound] button[data-v="0"]').click(); pg.wait_for_timeout(300)
        check(pg.evaluate("TengelLocal.getSetting('fx')")['sound'] is False and '効果音をオフ' in pg.locator('#toast').inner_text() and fc.locator('.seg[data-fx=sound] button[data-v="0"]').get_attribute('aria-pressed') == 'true', '効果音 オフ → 保存・お知らせ')
        fc.locator('.seg[data-fx=sound] button[data-v="1"]').click(); pg.wait_for_timeout(200)
        pg.click('.tabbar button[data-tab=rec]'); pg.wait_for_timeout(400)
        tt2 = pg.locator('#recList .rsvtop').inner_text()
        check('結果待ち 1件' in tt2 and pg.locator('#recList .dgroup').count() == 1 and len(pg.evaluate('window.__notify.items')) == 1 and pg.evaluate('window.__notify.items')[0]['race'] != b9c['id'], '結果を記録した9Rは月の一覧へ・予約レースは8Rだけ・9Rのお知らせは消える')
        # 押されたお知らせ → そのレースの結果入力へ
        b8id = pg.evaluate("[...TengelLocal.mem.bets.values()].find(b => b.r === 8).id")
        pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(300)
        pg.evaluate("window.__nativeEvent('notify', { race: %s })" % json.dumps(b8id)); pg.wait_for_timeout(600)
        check(pg.locator('#v-rec').is_visible() and pg.locator(f'#recList .lrow[data-id="{b8id}"] .rsvf').count() == 1, 'お知らせを押す → 記録タブで そのレース（8R）の結果入力が開く')
        # 諦めたレース → やっぱり予約する
        pg.locator('#recList .rsvtop details.given summary').click(); pg.wait_for_timeout(200)
        pg.locator(f'#recList .lrow[data-id="{b10["id"]}"] [data-act=load]').click(); pg.wait_for_timeout(600)
        check(pg.locator('#v-judge').is_visible() and pg.locator('#fR').input_value() == '10' and pg.locator('#recCard [data-rsv=redo]').inner_text() == 'やっぱり予約する', '諦めたレース →「やっぱり予約する」→ 判定画面で10R')
        pg.locator('#recCard [data-rsv=redo]').click(); pg.wait_for_timeout(300)
        check(pg.locator('#recCard .rline').count() == 0 and pg.locator('#recCard [data-rsv=reserve]').is_disabled(), '第4.233版：諦めたレースの「やっぱり予約する」は 行なし から（＋で 足す）')
        pg.locator('#recCard [data-k=radd] button[data-v=馬単]').click(); pg.wait_for_timeout(200); pg.evaluate(FIN_ALL); pg.locator('#recCard [data-rsv=reserve]').click(); pg.wait_for_timeout(900); pg.evaluate("() => { if (window.TengelRsv) TengelRsv.drop(); }")
        check(pg.evaluate("[...TengelLocal.mem.bets.values()].find(b => b.r === 10).rsv.state") == 'reserved' and len(pg.evaluate('window.__notify.items')) == 2, '10Rを予約 → 予約中・お知らせ2件')
        # 結果を記録したレースは上書きしない
        pg.click('.tabbar button[data-tab=rec]'); pg.wait_for_timeout(400)
        pg.locator(f'#recList .lrow[data-id="{b9c["id"]}"] .lmain').click(); pg.wait_for_timeout(300)
        pg.locator(f'#recList .lrow[data-id="{b9c["id"]}"] [data-act=load]').click(); pg.wait_for_timeout(600)
        check(pg.locator('#fR').input_value() == '9' and '結果を記録済み（的中）' in pg.locator('#recCard').inner_text() and pg.locator('#recCard [data-rsv=reserve]').count() == 0, '結果を記録した9R：判定画面では「結果を記録済み」（予約し直せない）')
        # 設定：結果確認のお知らせ オフ → 待っていたお知らせが消える → オン
        pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(500)
        nc = pg.locator('#setNotify')
        check(nc.count() == 1 and '発走15分後' in nc.inner_text() and '通知は許可されているよ' in nc.inner_text() and '2件' in nc.inner_text(), f'設定に「結果確認のお知らせ」（許可済み・予約中2件）')
        nc.locator('#notifySeg button[data-v="0"]').click(); pg.wait_for_timeout(700)
        check(pg.evaluate('window.__notify.items') == [] and pg.evaluate("TengelLocal.getSetting('notify')") is False, 'オフ → 待っていたお知らせを全部消す')
        nc.locator('#notifySeg button[data-v="1"]').click(); pg.wait_for_timeout(700)
        check(len(pg.evaluate('window.__notify.items')) == 2, 'オン → 入れ直す（2件）')
        # 予約中の8Rを判定画面に戻しておく（このあとの券種のテストは買い目のカードで）
        pg.click('.tabbar button[data-tab=rec]'); pg.wait_for_timeout(400)
        pg.locator(f'#recList .lrow[data-id="{b8id}"] .lmain').click(); pg.wait_for_timeout(300)
        pg.locator(f'#recList .lrow[data-id="{b8id}"] [data-act=load]').click(); pg.wait_for_timeout(600)
        check(pg.locator('#fR').input_value() == '8' and '予約済み' in pg.locator('#recCard').inner_text(), '予約中の8Rを判定画面で開く')
        # 足りないとき：Pカスタムで2つ解放（500P×2）→ 3,200P → おもちゃ 1つ（3,000P・第4.212版）→ 200P → 新しいレース（1,000P）は読めない → ポイントを買う
        pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(400)
        for tp in ('複勝', '枠複'):
            pg.locator(f'#setCustom [data-pt=unlock1][data-key="type:{tp}"]').click(); pg.wait_for_timeout(150)
            pg.locator(f'#setCustom [data-pt=unlock2][data-key="type:{tp}"]').click(); pg.wait_for_timeout(500)
        check(pg.evaluate('TengelWallet.total()') == 3200 and pg.evaluate("TengelWallet.unlocked('type:複勝') && TengelWallet.unlocked('type:枠複') && !TengelWallet.unlocked('type:馬連')") and '解放済み' in pg.locator('#setCustom').inner_text(), '券種を2つ解放（500P×2）→ 残り3,200P')
        # 第4.212版（まさちゃん 11/23 10:12「⑤おもちゃを購入を追加 パチンコとテンゲルカードバトルとポイント解放型にして、3000Pで解放にする！」・答え「1つずつ 3,000P」）：
        #   Pカスタムの カードの「おもちゃを購入」から お世話チャレンジを 解放（2回 押し：3,000P）→ 200P。カードバトルは まだ 🔒（丸い ボタンに しるし）
        ty0 = pg.evaluate("() => ({ list: TengelWallet.toy.list().map(t => t.id + ':' + t.name + ':' + t.on).join('|'), cost: TengelWallet.toy.cost, lock: document.querySelector('#cbFab').classList.contains('lock'), cbl: TengelCB.locked(), al: document.querySelector('#cbFab').getAttribute('aria-label') })")
        check(ty0['list'] == 'drop:お世話チャレンジ:false|cb:TENGERカードバトル:false' and ty0['cost'] == 3000 and ty0['lock'] and ty0['cbl'] and 'おもちゃ' in ty0['al'],
              f'おもちゃは 2つ（お世話チャレンジ・TENGERカードバトル）・1つ 3,000P・まだ どちらも 解放していない（カードバトルの 丸い ボタンに 🔒）（{ty0}）')
        pg.locator('#setCustom [data-pt=unlock1][data-key="toy:drop"]').click(); pg.wait_for_timeout(150)
        ty1 = pg.locator('#setCustom [data-pt=unlock2][data-key="toy:drop"]')
        check(ty1.count() == 1 and '3,000Pを使って解放する（今 3,200P）' in ty1.inner_text() and pg.evaluate('TengelWallet.total()') == 3200, f'おもちゃの「解放」を押すと「3,000Pを使って解放する（今 3,200P）」（もう 1回 押す まで 何も 減らない）')
        # 第4.220版（まさちゃん 11/25 10:01「解放しようとすると、文字がおかしく表示される！改善して！」・iPad の 写真）：確認の あいだは 1列（名前・説明の 下に ボタン）。
        #   前は 右の ボタン（「○Pを使って解放する（今 △P）」は 折り返さない）が 広がって、名前・説明の はばが 0 に なり 1文字ずつ 縦に ならんで いた
        #   「（今 △P）」は ひとまとまり（せまい ときは その 前で 次の 行へ）・ボタンは 項目の 中・「やめる」も ある。券種（500P）・マザーデータ（23,000P：いちばん 長い）も 見る
        ULC = """key => {
          const it = document.querySelector(`#setCustom .ptitem[data-key="${key}"]`); if (!it) return null;
          const r = e => { if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; };
          const pn = it.querySelector('.pn'), pd = it.querySelector('.pd'), go = it.querySelector('[data-pt=unlock2]'), no = it.querySelector('[data-pt=unlock0]'), nw = go && go.querySelector('.ptnow'), cs = getComputedStyle(it);
          return { cls: it.className, item: r(it), inner: Math.round(it.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)), pn: r(pn), pd: r(pd), go: r(go), no: r(no), now: r(nw),
            lh: parseFloat(getComputedStyle(pn).lineHeight), nlh: nw ? parseFloat(getComputedStyle(nw).lineHeight) : 0, text: go ? go.innerText : '', list: r(it.parentNode) };
        }"""
        def ulc_ok(u):
            return bool(u) and 'cf' in u['cls'].split() and u['pn'][2] >= u['inner'] - 1 and u['pd'][2] >= u['inner'] - 1 and u['pn'][3] <= u['lh'] * 1.6 \
                and u['go'][1] >= u['pd'][1] + u['pd'][3] - 1 and u['no'][1] >= u['go'][1] and u['go'][0] >= u['item'][0] and u['go'][0] + u['go'][2] <= u['item'][0] + u['item'][2] \
                and u['no'][0] >= u['item'][0] and u['no'][0] + u['no'][2] <= u['item'][0] + u['item'][2] and u['item'][0] + u['item'][2] <= u['list'][0] + u['list'][2] + 1 \
                and u['now'] is not None and u['now'][3] <= u['nlh'] * 1.6 and '\n' not in u['text']
        u1 = pg.evaluate(ULC, 'toy:drop')
        check(ulc_ok(u1), f'第4.220版：おもちゃの 確認は 名前・説明の 下に 1列（名前の はば {u1 and u1["pn"][2]}／{u1 and u1["inner"]}・1行・ボタンは 項目の 中・「（今 △P）」は ひとまとまり）（{u1}）')
        pg.locator('#setCustom [data-pt=unlock0]').click(); pg.wait_for_timeout(150)
        ulx = {}
        for k2 in ('type:馬連', 'slot:3'):
            pg.locator(f'#setCustom [data-pt=unlock1][data-key="{k2}"]').click(); pg.wait_for_timeout(150)
            ulx[k2] = pg.evaluate(ULC, k2)
            pg.locator('#setCustom [data-pt=unlock0]').click(); pg.wait_for_timeout(150)
        u0 = pg.evaluate("() => ({ cf: document.querySelectorAll('#setCustom .ptitem.cf').length, go: document.querySelectorAll('#setCustom [data-pt=unlock2]').length, total: TengelWallet.total() })")
        check(all(ulc_ok(v) for v in ulx.values()) and '23,000Pを使って解放する（今 3,200P）' == ulx['slot:3']['text'] and '500Pを使って解放する（今 3,200P）' == ulx['type:馬連']['text'] and u0 == {'cf': 0, 'go': 0, 'total': 3200},
              f'第4.220版：券種（500P）・マザーデータ（23,000P）の 確認も 1列・「やめる」で もとの 形に もどる（何も 減らない）（{ {k: (v["pn"][2], v["inner"], v["go"][3]) for k, v in ulx.items()} }・{u0}）')
        pg.locator('#setCustom [data-pt=unlock1][data-key="toy:drop"]').click(); pg.wait_for_timeout(150)
        ty1 = pg.locator('#setCustom [data-pt=unlock2][data-key="toy:drop"]')
        ty1.click(); pg.wait_for_timeout(500)
        ty2 = pg.evaluate("() => ({ total: TengelWallet.total(), drop: TengelWallet.toy.has('drop'), cb: TengelWallet.toy.has('cb'), toast: document.querySelector('#toast').innerText, item: document.querySelector('#setCustom .ptitem[data-key=\"toy:drop\"]').innerText.replace(/\\s+/g, ' '), on: document.querySelector('#setCustom .ptitem[data-key=\"toy:drop\"]').classList.contains('on'), ev: TengelWallet.events().filter(e => e.id === 'unlock-toy:drop').map(e => e.amount + ':' + e.what).join(), lock: document.querySelector('#cbFab').classList.contains('lock') })")
        check(ty2['total'] == 200 and ty2['drop'] and not ty2['cb'] and 'おもちゃ「お世話チャレンジ」を解放したよ（残り 200P）' in ty2['toast'] and ty2['on'] and '解放済み' in ty2['item'] and '遊べるよ' in ty2['item'] and ty2['ev'] == '-3000:toy:drop' and ty2['lock'],
              f'おもちゃ「お世話チャレンジ」を 解放（−3,000P → 残り 200P）・カードは「解放済み・遊べるよ」・台帳に 1件・カードバトルは まだ 🔒（{ty2}）')
        check(pg.locator('#setCustom [data-pt=unlock1]').count() == 7 and pg.locator('#setCustom [data-pt=unlock1]').first.inner_text() == 'Pが足りない' and pg.locator('#setCustom [data-pt=unlock1][data-key="toy:cb"]').inner_text() == 'Pが足りない', '足りないときは「Pが足りない」（券種 4つ・マザーデータの 枠 2つ・おもちゃ 1つ）')
        pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(400)
        card = pg.locator('#recCard')
        if card.locator('[data-rsv=redo]').count(): card.locator('[data-rsv=redo]').click(); pg.wait_for_timeout(300)
        check(card.locator('[data-k=radd] button.lock').count() == 4 and card.locator('[data-k=radd] button[data-v=複勝]:not(.lock)').count() == 1, '解放した複勝・枠複は🔒が取れる')
        zw = pg.locator('#result [data-k=zwaku]')
        check(zw.count() == pg.locator('#result .zone').count() and zw.count() >= 2 and zw.first.locator('[data-t=枠複]').count() == 1 and pg.locator('#result [data-k=zwaku] [data-t=枠単]').count() == 0 and '通り' not in zw.first.inner_text() and '点' not in pg.locator('#result').inner_text(),
              f'第4.122版：枠複を 解放 → 判定の ゾーンごとに 枠と 枠複の 組（解放していない 枠単は 出ない・通り数／点数は 判定の 画面に 出さない）（{zw.first.inner_text()[:60] if zw.count() else "なし"}）')
        card.locator('[data-rsv=back]').click(); pg.wait_for_timeout(200)
        pg.evaluate("window.__ocrLines = %s" % json.dumps([lines_r(OCR_LINES['a_tanfuku_waku'], 11)], ensure_ascii=False))
        pg.set_input_files('#ocrFile', [os.path.join(OCR_DIR, 'a_tanfuku_waku.jpg')]); pg.wait_for_timeout(1800)
        om = pg.locator('#ocrMsg').inner_text()
        check('ポイントが足りないよ' in om and '1,000P' in om and pg.locator('#ocrMsg [data-gopt=points]').count() == 1 and pg.locator('#fR').input_value() == '8' and pg.evaluate('TengelWallet.total()') == 200, '200Pでは新しいレース（1,000P）を読めない（入力はそのまま＝8R・「ポイントを買う」）')
        pg.locator('#ocrMsg [data-gopt=points]').click(); pg.wait_for_timeout(600)
        # 第4.84版（まさちゃん「このポイントの欄タップしたら、所持ポイントの確認と、ポイント&サブスクの購入選択画面が出てくるようにして！」）：「ポイントを買う」も 上の帯の 所有ポイントも ポイントの 窓
        po = pg.locator('#ptOv')
        pot = po.inner_text() if po.count() else ''
        check(po.count() == 1 and po.get_attribute('role') == 'dialog' and '合計 200P' in pot and 'ポイントの詳細' in pot and po.locator('#ptDetail h2').inner_text() == 'ポイントの詳細' and pg.evaluate("[...document.querySelectorAll('#ptOv #ptDetail .ptbk > div > span')].map(x => x.firstChild.textContent)") == ['購入ポイント', 'サブスクポイント', '獲得ポイント'] and 'ポイントは合計999,999Pまで持てるよ' in pot and 'ポイントを買う' in pot and 'サブスク（毎月とどく）' in pot and po.locator('#ptBuy [data-pt=buy]').count() == 4 and po.locator('#ptSub [data-pt=buy]').count() == 3 and po.locator('[data-pt=buy][data-id="jp.tengel.app.points1000"]').count() == 1,
              f'「ポイントを買う」→ ポイントの窓（第4.139版：一番 上に「ポイントの詳細」＝合計 200P と 購入ポイント・サブスクポイント・獲得ポイントの 3つ・上限の 行 ／ パック 4つ・サブスク 3つ）')
        # 買う（App内課金のかわり）：1,000P → 届く → finish（窓の 中で）
        pg.evaluate("window.__txn = 500; window.__iap.buy['jp.tengel.app.points1000'] = () => ({ ok: true, state: 'ok', tx: { id: String(++window.__txn), originalId: 'o1', product: 'jp.tengel.app.points1000', kind: 'pack', date: new Date().toISOString(), revoked: false } }); 0")
        pg.evaluate("window.__bridge = []")
        po.locator('[data-pt=buy][data-id="jp.tengel.app.points1000"]').click(); pg.wait_for_timeout(700)
        fin = [x for x in pg.evaluate('window.__bridge') if x['name'] == 'iap' and x['payload']['op'] == 'finish']
        check(pg.evaluate('TengelWallet.total()') == 1000 and len(fin) == 1 and fin[0]['payload']['id'] == '501' and pg.evaluate("[...document.querySelectorAll('#ptOv .ptbk b')].map(x => x.innerText)") == ['800P', '0P', '200P'] and '合計 1,000P' in po.inner_text() and pg.evaluate(PILL_TXT) == 'ポイント 1,000P' and pg.locator('#ptsPill .pwn').count() == 1, '窓で 1,000Pのパックを買う → 1,200P（窓の 内わけ＝購入ポイント 1,000・獲得ポイント 200 と上の帯の 合計も 変わる）・台帳に書いてから取引を終わらせる（finish）')
        po.locator('[data-pt=buy][data-id="jp.tengel.app.points1000"]').click(); pg.wait_for_timeout(700)
        check(pg.evaluate('TengelWallet.total()') == 1800, 'もう一度買う（別の取引）→ 1,800P（第4.230版：800Pのパック）')
        pg.evaluate("window.__iap.buy['jp.tengel.app.points500'] = () => ({ ok: false, state: 'cancelled' }); 0")
        po.locator('[data-pt=buy][data-id="jp.tengel.app.points500"]').click(); pg.wait_for_timeout(500)
        check(pg.evaluate('TengelWallet.total()') == 1800, 'やめたら何も変わらない')
        po.locator('[data-ms=close]').click(); pg.wait_for_timeout(300)
        check(pg.locator('#ptOv').count() == 0 and not pg.evaluate("document.documentElement.classList.contains('mson')"), 'ポイントの窓を 閉じる')
        pg.click('#ptsPill'); pg.wait_for_timeout(500)
        # 第4.242版：2,500P より 少ない とき 札は ポイントの お知らせ（pt_note.js）→ いちばん 下の「ポイントの 詳細・履歴」で ポイントの 窓
        note1 = pg.locator('#ptNote').count() == 1 and pg.locator('#ptOv').count() == 0
        pg.locator('#ptNote [data-pn=pts]').click(); pg.wait_for_timeout(600)
        pd = pg.evaluate("() => { const o = document.querySelector('#ptOv'), d = o && o.querySelector('#ptDetail'), b = o && o.querySelector('.msb'); if (!d) return null; const r = d.getBoundingClientRect(), h = o.querySelector('.msh').getBoundingClientRect(); return { top: Math.round(r.top - h.bottom), first: b.firstElementChild === d, st: b.scrollTop, big: d.querySelector('.ptbig').innerText.replace(/\\s+/g, ''), rows: [...d.querySelectorAll('.ptbk > div')].map(x => x.innerText.replace(/\\s+/g, ' ')) }; }")
        check(note1 and pg.locator('#ptNote').count() == 0 and pg.locator('#ptOv').count() == 1 and '合計 1,800P' in pg.locator('#ptOv').inner_text() and bool(pd) and pd['first'] and pd['st'] == 0 and 0 <= pd['top'] <= 40 and pd['big'] == '1,800P'
              and pd['rows'] == ['購入ポイント パック・期限なし 1,600P', 'サブスクポイント 届いた日から30日 0P', '獲得ポイント 初めてのプレゼント・ミッション 200P'],
              f'上の帯の 所有ポイントを 押すと（1,800P：2,500Pより少ないので 第4.242版のポイントのお知らせ →「ポイントの詳細・履歴」）ポイントの窓（今 1,800P）。第4.139版（まさちゃん 11/10 11:46「ポイント欄を押すと、ポイントの詳細が分かる欄を作ってそこに飛ぶようにして！」）：開くと 一番 上が「ポイントの詳細」（購入ポイント 1,600P・サブスクポイント 0P・獲得ポイント 200P）（{pd}）')
        pg.locator('#ptOv [data-ms=hist]').click(); pg.wait_for_timeout(600)
        check(pg.locator('#ptOv').count() == 0 and pg.locator('#v-set').is_visible() and pg.locator('#setPoints [data-pt=restore]').count() == 0 and '壁紙&ボード着せ替え」のとなり' in pg.locator('#setPoints').inner_text() and pg.locator('#rsBtn').count() == 1,
              '窓の「ポイントの履歴」→ 設定タブのポイント（詳しく）。第4.285版：購入を復元は 上の 1か所（#rsBtn）・ここは 場所の 案内だけ')
        pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(300)
        # 上の帯の マザーデータの 札 → 設定タブの マザーデータ（まさちゃん「マザーデータをタップしたら設定のマザーデータのところに飛ぶようにして！」）
        pg.click('#dbpill'); pg.wait_for_timeout(600)
        mo = pg.evaluate("() => { const m = document.querySelector('#setMother'), r = m.getBoundingClientRect(); return { set: !document.querySelector('#v-set').hidden, top: Math.round(r.top), gopt: document.querySelector('#dbpill').dataset.gopt, role: document.querySelector('#dbpill').getAttribute('role') }; }")
        check(mo['set'] and mo['gopt'] == 'mother' and mo['role'] == 'button' and -40 <= mo['top'] <= 200, f'上の帯の マザーデータの札を 押すと設定タブの マザーデータへ（{mo}）')
        pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(300)
        # 届いているのにまだ台帳に入れていない取引（サブスク 7,600P：第4.230版の 製品ID sub4400）→ 開き直すと入る。同じ取引は2回入れない
        pg.evaluate("window.__iap.unfinished = [{ id: '900', originalId: 'o9', product: 'jp.tengel.app.sub4400', kind: 'sub', date: new Date().toISOString(), revoked: false }]")
        sub_tx = "[{ id: '900', originalId: 'o9', product: 'jp.tengel.app.sub4400', kind: 'sub', date: new Date().toISOString(), revoked: false }]"
        pg.add_init_script("window.__iap.unfinished = %s;" % sub_tx)
        pg.reload(); pg.wait_for_timeout(800); gate(pg); pg.wait_for_timeout(1500)
        check(pg.evaluate('TengelWallet.total()') == 9400 and pg.evaluate("TengelWallet.balance().paid_sub") == 7600 and json.loads(store['markers'].get('granted-sub', '[]')) == ['900'], f'サブスクの取引（7,600P）が開いたときに入る・キーチェーンに取引の番号（{store["markers"].get("granted-sub")}）')
        pg.reload(); pg.wait_for_timeout(800); gate(pg); pg.wait_for_timeout(1500)
        check(pg.evaluate('TengelWallet.total()') == 9400, '同じ取引がまた届いても2回入れない')
        pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(400)
        pt = pg.locator('#setPoints').inner_text()
        check(pg.evaluate("[...document.querySelectorAll('#setPoints .ptbk b')].map(x => x.innerText)") == ['1,600P', '7,600P', '200P'] and 'サブスクポイント：7,600Pは' in pt and 'まで' in pt and pg.locator('#ptsPill').inner_text().replace('\n', ' ') == 'ポイント 9,400P', f'ポイントのカード：内わけ（購入ポイント 2,000・サブスクポイント 4,400・獲得ポイント 200）と サブスクの期限・上の帯は 合計「ポイント 6,600P」（{pt[:120]}…）')
        pg.locator('#setPoints [data-pt=show][data-v=hist]').click(); pg.wait_for_timeout(300)
        hist = pg.locator('#setPoints .pthist').inner_text()
        check('初回プレゼント' in hist and '+8,000P' in hist and '800ポイントを買った' in hist and '+800P' in hist and '-4,000P' in hist and '解放' in hist and '-3,000P' in hist and 'おもちゃ「お世話チャレンジ」' in hist and '月7,600Pプラン' in hist and '3年より前の分を自動で1行にまとめる' in pg.locator('#setPoints').inner_text() and pg.locator('#setPoints [data-pt=restore]').count() == 0 and '壁紙&ボード着せ替え」のとなりにあるよ' in pg.locator('#setPoints').inner_text(),
              f'詳しく：履歴（プレゼント +8,000P・買った・使った −4,000P〈読み込み 1,000P×4：架空の 2レースも〉・解放・おもちゃ −3,000P・サブスク）・3年より 前は 1行に まとめる 注意（第4.212版）・第4.285版：購入を復元の 場所の 案内（ボタンは 上の 1か所）（{hist[:160]}）')
        # ミッション：8レース数えた状態にして受け取る（数え方は test_points.js。ここは画面）
        pg.evaluate("""(async () => { const w = await TengelLocal.getMeta('wallet'); for (let i = 1; i <= 8; i++) w.counted['2026-10-0' + i + '||1'] = new Date().toISOString(); await TengelLocal.putMeta(w); })()""")
        pg.reload(); pg.wait_for_timeout(800); gate(pg); pg.wait_for_timeout(1200)
        check(pg.locator('.tabbar [data-tab=set] .tbdg').count() == 1, '受け取れるミッションがあると設定タブに印')
        # 第4.82版：上の帯の「ミッション」（説明書の 左・つぎまでの 数・受け取れる 数の 赤い 印）→ 押すと ミッションの 窓（ポイント・壁紙・見直し基準）→ そこで 受け取る
        mb = pg.evaluate("() => { const b = document.querySelector('#msBtn'); if (!b) return null; const R = s => document.querySelector(s).getBoundingClientRect(); const r = R('#msBtn'), m = R('#manBtn'), pt = R('#ptsPill'), br = R('.brand'), db = R('#dbpill'); const bd = b.querySelector('.mbd'); return { t: b.innerText.replace(/\\s+/g, ' '), title: b.title, hot: b.classList.contains('hot'), bd: (bd || {}).innerText, bdc: bd && getComputedStyle(bd).color, bdbg: bd && getComputedStyle(bd).backgroundColor, bdsvg: !!(bd && bd.querySelector('svg')), row1: Math.abs(m.y - pt.y) < 8 && Math.abs(pt.y - br.y) < 8 && pt.left > br.right && m.left > pt.right && m.right <= innerWidth - 8, row2: r.y > m.bottom && r.right > innerWidth / 2, row3: db.y >= br.bottom && Math.abs(db.left - br.left) < 1.5 && db.right < r.left, inTop: !!b.closest('header.top'), hdr: Math.round(R('header.top').height) }; }")
        # 第4.139版（まさちゃん 11/10 11:59「上のミッションの◯/◯のところは合計ミッション分にして、追加がある場合は、追加していけるようにして！」）：
        #   ◯/◯＝達成した 数／ミッションの 合計（前は 記録の 数／つぎの 記録ミッションの 数「10/15」）。合計は 表から 数える（記録 12・帯 3・壁紙の 枚数 8・結果ボード 5・トレーニングセンター 4・思い出フィギュア 3＝35。第4.147版：壁紙を 10枚 外して 枚数の 行が 10 → 8＝37 → 35。第4.214版：結果ボードカスタムが 12こに なって「15こ解放」の 行が ない：結果ボード 5 → 4＝34）
        mall = pg.evaluate("() => { const P = TengelPoints; return P.MISSIONS.length + P.WALL_MISSIONS.length + P.WALLP_MISSIONS.length + P.BOARD_MISSIONS.length + P.TC_MISSIONS.length + P.FIG_MISSIONS.length; }")
        check(mall == 34 and bool(mb) and mb['t'] == f'ミッション 1/{mall} 1' and mb['hot'] and mb['bd'] == '1' and mb['bdc'] == 'rgb(31, 58, 14)' and mb['bdbg'] == 'rgb(212, 245, 166)' and mb['bdsvg'] and mb['row1'] and mb['row2'] and mb['row3'] and mb['inTop'] and mb['hdr'] <= 175
              and '達成 1／全部で34' in mb['title'],
              f'上の帯：ロゴ・所有ポイント・説明書が 1段目 ／ 2段目の 右に「ミッション」（達成 1／合計 {mall}・受け取れる 1は 薄い 黄緑の 四角に ふきだしの 絵と 数）／ ロゴの 下に マザーデータの札（第4.230版：3段目は 作戦会議・着せ替え：上の帯の 高さ {mb["hdr"] if mb else "-"}）（{mb}）')
        rb = pg.evaluate("() => { const b = document.querySelector('#rsvBtn'), m = document.querySelector('#msBtn'); if (!b || !m) return null; const r = b.getBoundingClientRect(), q = m.getBoundingClientRect(); return { t: b.innerText.replace(/\\s+/g, ''), n: [...TengelLocal.mem.bets.values()].filter(x => x.rsv && x.rsv.state === 'reserved').length, has: b.classList.contains('has'), row: Math.abs(r.top - q.top) < 6 && r.right <= q.left + 1 && r.left >= 8, next: (b.nextElementSibling || {}).id }; }")
        check(bool(rb) and rb['n'] >= 1 and rb['t'] == f'結果待ち{rb["n"]}' and rb['has'] and rb['row'] and rb['next'] == 'msBtn', f'第4.122版：2段目の「ミッション」の 左に「結果待ち」と 予約済み・結果待ちのレースの 数（{rb}）')
        pg.click('#msBtn'); pg.wait_for_timeout(500)
        ov = pg.locator('#msOv')
        ovt = ov.inner_text() if ov.count() else ''
        check(ov.count() == 1 and ov.get_attribute('role') == 'dialog' and '受け取れるのが1つ' in ovt and ov.locator('.msn').inner_text().replace('\n', '・') == '達成 1/34・受け取れるのが1つ！' and 'ポイントミッション' in ovt and '壁紙ミッション' in ovt and '見直し' not in ovt and ov.locator('#msRev').inner_text().strip() == '' and '今 10レース' in ovt and ov.locator('#msPts [data-pt=claim]').count() == 1 and ov.locator('#msWall .msrow').count() == 3 and pg.evaluate("document.documentElement.classList.contains('mson')"),
              '「ミッション」を押すと ミッションの窓：ポイントミッション（受け取る 1つ）・壁紙ミッション（3つ）。見直し基準は 出さない（第4.291版：仕組みが 分かる ので）')
        ov.locator('#msPts [data-pt=claim]').click(); pg.wait_for_timeout(700)
        mb2 = pg.evaluate("() => { const b = document.querySelector('#msBtn'); return { t: b.innerText.replace(/\\s+/g, ' '), hot: b.classList.contains('hot') }; }")
        check(pg.evaluate('TengelWallet.total()') == 9900 and pg.evaluate("TengelWallet.balance().free") == 700 and ov.locator('[data-pt=claim]').count() == 0 and '受け取り済み' in ov.inner_text() and pg.locator('.tabbar [data-tab=set] .tbdg').count() == 0 and mb2['t'] == 'ミッション 1/34' and not mb2['hot'] and ov.locator('.msn').inner_text().strip() == '達成 1/34',
              f'窓で「受け取る」→ 500P（獲得ポイント）・窓の行は受け取り済み・上の「ミッション」の 印と設定タブの印が消える（達成の 数 1/34 はそのまま：第4.147版で 37 → 35・第4.214版で 34）（{mb2}）')
        pg.screenshot(path=os.path.join(W, 't4', 'native_mission_ov.png'), full_page=False)
        ov.locator('[data-ms=close]').click(); pg.wait_for_timeout(300)
        check(pg.locator('#msOv').count() == 0 and not pg.evaluate("document.documentElement.classList.contains('mson')") and pg.evaluate("document.activeElement && document.activeElement.id") == 'msBtn', '「閉じる」で窓が閉じる（「ミッション」に戻る）')
        pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(400)
        ms = pg.locator('#setMission')
        check('今 10レース' in ms.inner_text() and ms.locator('[data-pt=claim]').count() == 0 and '次は15レース' in ms.inner_text() and '画面の上の' in ms.inner_text(), '設定タブのミッションも 受け取り済み・次は15レース（上の「ミッション」の案内つき）')
        pg.screenshot(path=os.path.join(W, 't4', 'native_mission.png'), full_page=False)
        pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(300)
        # ---- 着せ替え（第4弾・9章・16.1・16.1.1・16.2.1・16.4）：設定の「着せ替え」・30テーマ（第4.147版：壁紙を 10枚 外した・第4.160版：ネオンも 外した）・名前と値段（9.1）・解放（P）→ 着せ替わる・上の絵（動く壁紙）・テーマの的中PUSHとボード・帯のミッション（8.3） ----
        pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(400)
        ks = pg.locator('#setKisekae')
        NPK = pg.evaluate("TengelKisekae.pack().ids.length")                # 第4.92版：壁紙パックの テーマ（買う まで カギ）
        NUL = pg.evaluate("TengelKisekae.ultra().ids.length")               # 第4.280版：ウルトラパックの テーマ（いちばん 上の 組・買う まで カギ）
        #   第4.147版（まさちゃん 2026/11/10 22:12「壁紙 ホワイトデー・バレンタインデー・ハロウィン・正月・クリスマス・雪・紅葉・桜・海 これら全部消して！」「七夕も消して！」）：41 → 31テーマ（ポイント 26 → 17枚・壁紙パック 11 → 10枚）
        #   第4.160版（まさちゃん 2026/11/12 14:31「壁紙のネオン消して！」）：31 → 30テーマ（ポイント 17 → 16枚）
        check(ks.count() == 1 and NPK == 10 and NUL == 6 and ks.locator('.kst').count() == 20 + NPK + NUL and ks.locator('.ksg').count() == 4 and pg.evaluate("[...document.querySelectorAll('#setKisekae .ksg')].map(h => h.firstChild.textContent)") == ['ウルトラパック', '壁紙パック', 'ポイント壁紙カスタム', '帯'] and ks.locator('.kst.on').get_attribute('data-ks') == 'default' and ks.locator('.kst.lock').count() == 19 + NPK + NUL and pg.evaluate("TengelKisekae.current()") == 'default' and pg.evaluate("document.documentElement.dataset.ks") is None,
              f'設定に「着せ替え」：4つの組（第4.280版：ウルトラパック・壁紙パック・ポイント壁紙カスタム・帯：第4.221版 まさちゃん 11/25 12:11「項目ごとに分けずに並べて！」）・{20 + NPK + NUL}テーマ・いつものが使用中・他の{19 + NPK + NUL}はカギ')
        check(not any(ks.locator(f'.kst[data-ks={t}]').count() for t in ('sakura', 'sea', 'autumn', 'snow', 'newyear', 'xmas', 'halloween', 'valentine', 'whiteday', 'tanabata', 'neon'))
              and not any(n in ks.inner_text() for n in ('桜', '紅葉', 'お正月', 'クリスマス', 'ハロウィン', 'バレンタイン', 'ホワイトデー', '七夕', 'ネオン')) and pg.evaluate("TengelKisekae.list().length") == 36
              and not pg.evaluate("TengelKisekae.usable('neon')"),
              '第4.147版・第4.160版：外した壁紙 11枚（桜・海・紅葉・雪・お正月・クリスマス・ハロウィン・バレンタイン・ホワイトデー・七夕・ネオン）は 一覧に ない（全部で36テーマ：第4.280版で ウルトラパックの 6つを 足した）')
        names = ks.locator('.kst .ksn').all_inner_texts()
        check(names[:NUL] == ['歯車時計', '牧場', '日蝕の王座', 'テンゲルカードバトル', '月影の星海', '暁の天宮'], f'第4.280版：ウルトラパックの 名前と 並び（6種類：まさちゃんの 指定の 順：{names[:NUL]}）')
        names = names[NUL:]
        PKN = ['海賊', '競馬場', '宇宙', 'パドック', '深海', '恐竜時代', '切り絵', '浮世絵風', 'スチームパンク', '近未来都市']
        check(names[:NPK] == [n for n, t in zip(PKN, ['pirate', 'course', 'space', 'paddock', 'deepsea', 'dino', 'kirie', 'ukiyoe', 'steam', 'future']) if t in pg.evaluate("TengelKisekae.pack().ids")] and len(names[:NPK]) == 10, f'壁紙パックの 名前と 並び（10枚：{names[:NPK]}）')
        names = names[NPK:]
        check(names[:5] == ['いつもの', '牧場', 'かわいいお馬さん', '毛糸のお馬とロボット', 'ぷりけつのお馬'] and names[5:7] == ['夕焼け', '花火']
              and names[7:11] == ['ナイター', '競馬新聞', '勝負服', '招き馬'] and names[11:13] == ['水墨画', '大理石の馬'] and names[13:17] == ['ドット', '黒板', 'メリーゴーランド', '星座'] and names[17:] == ['シルバー帯', 'ゴールド帯', 'マスター帯'],
              f'9.1 の名前と並び（ポイント壁紙カスタム 17：いつもの・牧場 … 星座〔第4.160版：ネオンを 外した・第4.221版：組を 1つに〕・帯3）：{names[:7]}…')
        locks = ks.locator('.kst .kslock').all_inner_texts()
        check(locks.count('🔒 1,000P') == 0 and locks.count('🔒 2,000P') == 0 and locks.count('🔒 3,000P') == 0 and locks.count('🔒 4,000P') == 0 and locks.count('🔒 7,000P') == 0
              and locks.count('🔒 17,500P') == 6 and locks.count('🔒 18,500P') == 3 and locks.count('🔒 19,500P') == 4 and locks.count('🔒 22,500P') == 3 and locks.count('🔒 10,500P') == 0 and locks.count('🔒 15,500P') == 0 and locks.count('🔒 8,500P') == 0 and locks.count('🔒 9,500P') == 0 and locks.count('🔒 13,500P') == 0 and locks.count('🔒 6,500P') == 0 and locks.count('🔒 7,500P') == 0 and locks.count('🔒 4,500P') == 0 and locks.count('🔒 5,500P') == 0 and locks.count('🔒 壁紙を5枚あつめると') == 1 and locks.count('🔒 壁紙を10枚あつめると') == 1 and locks.count('🔒 壁紙を15枚あつめると') == 1 and locks.count('🔒 壁紙を16枚あつめると') == 0 and locks.count('🔒 壁紙パック') == NPK and locks.count('🔒 ウルトラパック') == NUL
              and pg.evaluate('TengelKisekae.count()') == 0 and '解放した壁紙' not in ks.inner_text(),      # 第4.284版：上の 説明文（0/26枚 など）は 出さない
              '値段（9.1・第4.230版：ぜんぶ ＋2,000P〈まさちゃん 11/27 00:18「壁紙もポイントで購入するタイプはそれぞれ2000P増やして！」〉・さらに ＋2,000P〈02:23「更に2000P高くして！」〉・第4.261版：さらに ＋2,000P〈12/03 21:15「あと壁紙もそれぞれ2000Pずつ増やして！」〉・第4.321版：さらに ＋7,000P〈12/28 14:10「全ての壁紙をあと7000Pずつ高くして！」〉）：17,500P×6・18,500P×3・19,500P×4・22,500P×3（前の 値段の 札は ない）・帯は 5・10・15枚・壁紙パック（買い切り）・解放した壁紙 0/26枚')
        check(ks.locator('.kst[data-ks=sunset] .ksth').get_attribute('src') == 'ks_5f93d2cbb5295e4148858bf5daf03c5a.webp' and ks.locator('.kst[data-ks=ranch] .ksth').get_attribute('src') == 'ks_banner_ranch.svg' and ks.locator('.kst[data-ks=default] .ksth').get_attribute('src') == 'ks_1a751ea1ce289886fc010bcfa4df9bf7.webp',
              '小さな絵：新しいテーマは止まった上の絵（WebP）・定番は SVG・いつものは見本と同じ')
        # 招き馬（15,500P・いま 15,500P）→ タップした タイルの 中（カギの 下）に 確認が出る（第4.64版：前は 一覧の 上の 帯）→ やめる。
        #   第4.212版：壁紙は ぜんぶ ＋2,500P → 第4.230版：さらに ＋2,000P を 2回（招き馬 9,500 → 13,500P・夕焼け 4,500 → 8,500P）。いま 9,900P（第4.230版：ポイントの 数）なので、先に 足りない ときの 確認（「Pが足りないよ」「ポイントを買う」）を 見てから、
        #   3,600P を 足して（トレーニングセンターの 当たりと 同じ 口）ちょうど 13,500P に する（このあとの 合計は 前の 版と 同じ 数に なる：夕焼けの あと5,000P）
        #   第4.261版：さらに ＋2,000P（招き馬 15,500P・夕焼け 10,500P）→ 5,600P を 足して ちょうど 15,500P（夕焼けの あとは 前と 同じ 5,000P）
        #   第4.321版：さらに ＋7,000P（招き馬 22,500P・夕焼け 17,500P）→ 12,600P を 足して ちょうど 22,500P（夕焼けの あとは 前と 同じ 5,000P）
        ks.locator('.kst[data-ks=lucky]').click(); pg.wait_for_timeout(300)
        cf0 = ks.locator('.ksconf')
        check(cf0.count() == 1 and '22,500P' in cf0.inner_text() and '今 9,900P' in cf0.inner_text() and cf0.locator('[data-ksact=unlock]').count() == 0 and 'ポイントを買う' in cf0.inner_text() and pg.evaluate('TengelWallet.total()') == 9900,
              f'足りないとき（招き馬 22,500P・今 9,900P）：「解放する」は 出ない・「ポイントを買う」（{cf0.inner_text()[:60]!r}）')
        ks.locator('.kst[data-ks=lucky]').click(position={'x': 10, 'y': 10}); pg.wait_for_timeout(200)
        check(pg.evaluate("TengelWallet.grant('tc-test-212', 12600, 'テストの 当たり')") is True and pg.evaluate('TengelWallet.total()') == 22500 and pg.evaluate('TengelWallet.balance().free') == 13300, 'テスト用に12,600Pを足す → 22,500P（獲得ポイント 13,300P）')
        pg.wait_for_timeout(200)
        check(ks.locator('.kst').first.evaluate("e => e.tagName + '/' + e.getAttribute('role') + '/' + e.tabIndex") == 'DIV/button/0', '壁紙の タイルは <div role=button tabindex=0>（中に 本物の ボタンを 置くため）')
        ks.locator('.kst[data-ks=lucky]').click(); pg.wait_for_timeout(300)
        cf = ks.locator('.ksconf')
        check(cf.count() == 1 and ks.locator('.kst[data-ks=lucky].cf .ksconf').count() == 1 and ks.locator('.kst[data-ks=lucky]').get_attribute('aria-expanded') == 'true'
              and '22,500Pを使って解放する？' in cf.inner_text() and '今 22,500P' in cf.inner_text() and cf.locator('[data-ksact=unlock]').count() == 1 and cf.locator('[data-ksact=cancel]').count() == 1,
              f'カギの壁紙をタップ → その タイルの 中に 「○○Pを使って解放する？ 今 △△P」「解放する」「やめる」（{cf.inner_text()[:50]!r}）')
        cfb = ks.locator('.kst[data-ks=lucky]').bounding_box(); unb = cf.locator('[data-ksact=unlock]').bounding_box(); lkb = ks.locator('.kst[data-ks=lucky] .kslock').bounding_box()
        check(cfb and unb and lkb and unb['y'] > lkb['y'] + lkb['height'] - 1 and unb['x'] >= cfb['x'] and unb['x'] + unb['width'] <= cfb['x'] + cfb['width'] + 1 and unb['y'] + unb['height'] <= cfb['y'] + cfb['height'] + 1,
              '「解放する」は カギ（🔒 22,500P）の 下・タイルの 中')
        check(ks.locator('.ksbody > .ksconf').count() == 0 and ks.locator('.ksbody > div.ksconf').count() == 0, '一覧の 上の 確認の 帯は ない')
        # 第4.89版：選ぶ画面の 壁紙は ふだん 止まった 絵。タップして 選んだ タイル（解放前＝確認を 開いた タイル）だけ、判定タブと 同じ 動く 壁紙を 小さく 重ねて 動かす
        pg.wait_for_timeout(900)
        lv = pg.evaluate("""() => { const t = document.querySelector('#setKisekae .kst.lv'); const el = t && t.querySelector('.kslv');
          const run = el ? el.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length : -1;
          const others = [...document.querySelectorAll('#setKisekae .kst:not(.lv)')].reduce((n, e) => n + e.getAnimations({ subtree: true }).length, 0);
          const st = document.querySelector('#ksPrev'); const css = st ? st.textContent : '';
          return { id: t ? t.dataset.ks : null, n: document.querySelectorAll('#setKisekae .kst.lv').length, run: run, others: others, scoped: css.indexOf('#setKisekae .kslv') >= 0 && css.indexOf('#ksBnr') < 0, kp: /@keyframes kpkb/.test(css),
            kss: el ? parseFloat(getComputedStyle(el).getPropertyValue('--kss')) : 0, img: !!document.querySelector('#setKisekae .kst.lv .ksth') }; }""")
        check(lv['id'] == 'lucky' and lv['n'] == 1 and lv['run'] > 0 and lv['others'] == 0 and lv['scoped'] and lv['kp'] and 0.3 < lv['kss'] < 1 and lv['img'],
              f'第4.89版：確認を 開いた カギの タイル（招き馬）だけ 動く 壁紙が 重なる（他の タイルは 止まった 絵・CSS は #setKisekae .kslv に・@keyframes は kp…）（{lv}）')
        # 第4.218版（まさちゃん 2026/11/24 18:55「①壁紙カスタム 壁紙を選ぶところでタップすると、pushボタンと結果ボードを表示されるようにして、見本みたいに見えるようにして！」）：
        #   タップした 壁紙の 行の すぐ 下に 見本（その テーマの 的中の PUSH と 結果ボード・架空の レース 9R：馬単 6→2・馬連 2-6 が 的中・3連単は 不的中）
        PVQ = """(id) => { const c = document.querySelector('#setKisekae'), p = c && c.querySelector('.kspv'), t = c && c.querySelector(`.kst[data-ks="${id}"]`);
          if (!p || !t) return { p: !!p, n: c ? c.querySelectorAll('.kspv').length : -1, pv: TengelKisekae.pv(), css: (document.querySelector('#ksPvFx') || {}).textContent || '' };
          const g = p.parentElement, r = p.getBoundingClientRect(), tr = t.getBoundingClientRect(), gr = g.getBoundingClientRect(), tiles = [...g.querySelectorAll('.kst')];
          const pw = p.querySelector('[data-pvk=push] .fxs'), bw = p.querySelector('[data-pvk=board] .fxs'), btn = pw && pw.querySelector('.push'), hd = document.querySelector('header.top'), tb = document.querySelector('.tabbar');
          return { p: true, n: c.querySelectorAll('.kspv').length, pv: TengelKisekae.pv(), live: TengelKisekae.live(), prev: p.previousElementSibling ? p.previousElementSibling.dataset.ks : null,
            below: r.top >= tr.bottom - 1, full: Math.abs(r.width - gr.width) < 1.5, row: tiles.filter(x => Math.abs(x.getBoundingClientRect().top - tr.top) < 1).map(x => x.dataset.ks),
            after: tiles.filter(x => x.getBoundingClientRect().top > r.bottom - 1).slice(0, 2).map(x => x.dataset.ks),
            push: btn ? btn.className : '', face: !!(btn && btn.querySelector('.pimg, svg')), tab: btn ? btn.getAttribute('tabindex') : null, dfx: btn ? btn.hasAttribute('data-fx') : null, inert: !!(pw && pw.hasAttribute('inert') && bw.hasAttribute('inert')),
            board: bw && bw.querySelector('.rb') ? bw.querySelector('.rb').className : '', title: bw && bw.querySelector('.bh') ? bw.querySelector('.bh').innerText : '',
            rows: bw ? [...bw.querySelectorAll('.brows li')].map(li => li.innerText.replace(/\\s+/g, ' ').trim()) : [], css: (document.querySelector('#ksPvFx') || {}).textContent || '',
            k: pw ? parseFloat(pw.style.getPropertyValue('--fxk')) : 0, sw: pw ? Math.round(pw.parentElement.getBoundingClientRect().width) : 0, sh: pw ? Math.round(pw.parentElement.getBoundingClientRect().height) : 0,
            vis: r.top >= (hd ? hd.getBoundingClientRect().bottom : 0) - 1 && r.bottom <= (tb ? tb.getBoundingClientRect().top : innerHeight) + 1,
            text: p.innerText.replace(/\\s+/g, ' '), sx: document.documentElement.scrollWidth, run: p.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length,
            bg: (p.querySelector('.kspvbg') || {}).getAttribute ? p.querySelector('.kspvbg').getAttribute('src') : null, tile: t.querySelector('.ksth').getAttribute('src') }; }"""
        pg.wait_for_timeout(900)
        pvl = pg.evaluate(PVQ, 'lucky')
        check(pvl['p'] and pvl['n'] == 1 and pvl['pv'] == 'lucky' and pvl['live'] == 'lucky' and pvl['prev'] == 'lucky' and pvl['below'] and pvl['full']
              and 'kb' in pvl['push'].split() and ('pim' in pvl['push'].split()) == PIC and pvl['face'] and pvl['tab'] == '-1' and pvl['dfx'] is False and pvl['inert']
              and pvl['board'].split() == ['rb', 'hit', 't-lucky'] and pvl['title'].replace('\n', '') == '的中！' and pvl['rows'] == ['馬単 的中 6 → 2', '馬連 的中 2 - 6', '3連単 不的中']
              and '.fxs .rb.t-lucky' in pvl['css'] and '.fxs .push.kb' in pvl['css'] and 0.3 < pvl['k'] < 0.5 and pvl['sw'] > 120 and pvl['sh'] > pvl['sw'] and pvl['sx'] <= 390 and pvl['run'] > 0
              and '見本：招き馬' in pvl['text'] and '架空のレース' in pvl['text'] and 'PUSHボタン' in pvl['text'] and '結果ボード' in pvl['text'] and '閉じる' in pvl['text'] and pvl['bg'] == pvl['tile'] and pvl['vis'],
              f'第4.218版：カギの 壁紙（招き馬）を タップ → その 行の 下に 見本（招き馬の PUSH〈押せない〉と 結果ボード・架空の レース）・上の 帯と 下の タブに かくれない（{ {k: v for k, v in pvl.items() if k not in ("css", "text")} }）')
        ks.locator('.kst[data-ks=lucky]').click(position={'x': 10, 'y': 10}); pg.wait_for_timeout(200)
        check(ks.locator('.ksconf').count() == 0 and ks.locator('.kst.cf').count() == 0 and ks.locator('.kst.lv').count() == 0 and pg.evaluate("document.querySelector('#ksPrev').textContent") == '',
              'もう一度 タイルを タップ → 閉じる（動く 壁紙も 消える：いつものは 動く 絵が ないので どの タイルも 止まった まま）')
        pv0 = pg.evaluate(PVQ, 'lucky')
        check(not pv0['p'] and pv0['n'] == 0 and pv0['pv'] == '' and pv0['css'] == '', f'第4.218版：もう一度 タップ → 見本も 閉じる（見本の CSS も消える）（{pv0}）')
        ks.locator('.kst[data-ks=lucky]').click(); pg.wait_for_timeout(300)
        ks.locator('.ksconf [data-ksact=cancel]').click(); pg.wait_for_timeout(200)
        check(ks.locator('.ksconf').count() == 0 and pg.evaluate('TengelWallet.total()') == 22500 and pg.evaluate("TengelKisekae.current()") == 'default', 'やめると何も変わらない')
        check(ks.locator('.kspv').count() == 0 and pg.evaluate("TengelKisekae.pv()") == '', '第4.218版：「やめる」で 見本も 閉じる')
        # 第4.218版：行の まん中の タイル（定番の 1行目：いつもの・牧場・かわいいお馬さん の 牧場）でも、見本は その 行の 下（行は 欠けない：grid の dense）
        ks.locator('.kst[data-ks=ranch]').click(); pg.wait_for_timeout(1400)
        pvr = pg.evaluate(PVQ, 'ranch')
        check(pvr['p'] and pvr['prev'] == 'ranch' and pvr['row'] == ['default', 'ranch', 'cute'] and pvr['after'] == ['kids', 'gold'] and pvr['below'] and pvr['full'] and 'gr' in pvr['push'].split()
              and pvr['board'].split() == ['rb', 'hit', 't-ranch'] and '.fxs .rb.t-ranch' in pvr['css'] and '.fxs .rb.t-lucky' not in pvr['css'] and pvr['sx'] <= 390 and pvr['vis'],
              f'第4.218版：牧場（行の まん中）を タップ → 見本は 1行目（いつもの・牧場・かわいいお馬さん）の 下・2行目（毛糸のお馬とロボット・ぷりけつのお馬）はその 下（{ {k: pvr[k] for k in ("row", "after", "prev", "push", "board", "vis")} }）')
        # 見本の「閉じる」→ 見本だけ 閉じる（解放の 確認は のこる）
        ks.locator('.kspv [data-ksact=pvx]').click(); pg.wait_for_timeout(300)
        check(ks.locator('.kspv').count() == 0 and ks.locator('.kst.cf[data-ks=ranch] .ksconf').count() == 1 and pg.evaluate("TengelKisekae.pv()") == '' and pg.evaluate("document.querySelector('#ksPvFx').textContent") == '',
              '第4.218版：見本の「閉じる」で 見本だけ 閉じる（牧場の 解放の 確認は のこる・見本の CSS は消える）')
        ks.locator('.ksconf [data-ksact=cancel]').click(); pg.wait_for_timeout(200)
        # 使用中の タイル（いつもの）：前は 押しても 何も しなかった → 見本を 開く／もう一度で 閉じる。いつもの は 赤い PUSH（絵が あれば 絵）と いつもの ボード
        ks.locator('.kst[data-ks=default]').click(); pg.wait_for_timeout(1400)
        pvd = pg.evaluate(PVQ, 'default')
        check(pvd['p'] and pvd['prev'] == 'default' and pvd['pv'] == 'default' and pvd['board'].split() == ['rb', 'hit', 't-default'] and pvd['push'].split()[0] == 'push' and ('pim' in pvd['push'].split()) == PIC
              and pvd['css'] == '' and pg.evaluate("TengelKisekae.current()") == 'default' and '見本：いつもの' in pvd['text'],
              f'第4.218版：使用中の いつもの をタップ → 見本（いつもの PUSHとボード・テーマの CSS は 足さない）（{ {k: pvd[k] for k in ("push", "board", "pv")} }）')
        ks.locator('.kst[data-ks=default]').click(); pg.wait_for_timeout(300)
        check(ks.locator('.kspv').count() == 0 and pg.evaluate("TengelKisekae.pv()") == '' and pg.evaluate("TengelKisekae.current()") == 'default', '第4.218版：使用中の タイルを もう一度 タップ → 見本を 閉じる（テーマは そのまま）')
        # ほかの タブへ 行くと 見本は 閉じる（もどった ときは 閉じた 形）
        ks.locator('.kst[data-ks=ranch]').click(); pg.wait_for_timeout(700)
        pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(300)
        pvt = pg.evaluate("[document.querySelectorAll('#setKisekae .kspv').length, TengelKisekae.pv(), document.querySelector('#ksPvFx').textContent.length]")
        pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(400)
        check(pvt == [0, '', 0] and ks.locator('.kspv').count() == 0 and ks.locator('.ksconf').count() == 1, f'第4.218版：ほかの タブへ 行くと 見本は 閉じる（もどっても 閉じた まま・解放の 確認は 前と 同じく のこる）（{pvt}）')
        ks.locator('.ksconf [data-ksact=cancel]').click(); pg.wait_for_timeout(200)
        # 夕焼け（17,500P：第4.321版）を解放 → 着せ替わる（第4.147版：桜を 外した ので、のこった「季節・行事」の 夕焼けで）
        ks.locator('.kst[data-ks=sunset]').click(); pg.wait_for_timeout(300)
        ks.locator('.ksconf [data-ksact=unlock]').click(); pg.wait_for_timeout(1200)
        check(pg.evaluate('TengelWallet.total()') == 5000 and pg.evaluate("TengelWallet.unlocked('theme:sunset')") and pg.evaluate("document.documentElement.dataset.ks") == 'sunset' and pg.evaluate("TengelKisekae.current()") == 'sunset' and pg.evaluate("TengelKisekae.loaded()")
              and ks.locator('.kst.on').get_attribute('data-ks') == 'sunset' and ks.locator('.kst[data-ks=sunset] .kslock').count() == 0 and ks.locator('.kst[data-ks=sunset] .ksbadge').inner_text() == '使用中' and pg.evaluate('TengelKisekae.count()') == 1 and pg.evaluate("localStorage.getItem('tengel.kisekae')") == 'sunset',
              f'解放する → 17,500P使って（22,500 → 5,000P）夕焼けに着せ替わる（台帳 unlock-theme:sunset・使用中・解放した壁紙 1枚・端末に覚える）')
        check(pg.evaluate("getComputedStyle(document.body).backgroundColor") == 'rgb(255, 243, 234)' and 'Zen Kaku Gothic New' in pg.evaluate("getComputedStyle(document.body).fontFamily") and 'Kaisei Opti' in pg.evaluate("getComputedStyle(document.querySelector('.brand h1')).fontFamily")
              and pg.evaluate("getComputedStyle(document.querySelector('.tabbar button[aria-selected=true]')).backgroundColor") == 'rgba(255, 154, 92, 0.16)',
              '夕焼けの色と字：背景・本文（Zen Kaku Gothic New）・見出し（Kaisei Opti）・タブ')
        pg.wait_for_timeout(900)
        lv = pg.evaluate("""() => { const t = document.querySelector('#setKisekae .kst.lv'); const el = t && t.querySelector('.kslv');
          return { id: t ? t.dataset.ks : null, on: !!(t && t.classList.contains('on')), run: el ? el.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length : -1,
            others: [...document.querySelectorAll('#setKisekae .kst:not(.lv)')].reduce((n, e) => n + e.getAnimations({ subtree: true }).length, 0), ranch: document.querySelector('#setKisekae .kst[data-ks=ranch] .ksth').getAttribute('src') }; }""")
        check(lv['id'] == 'sunset' and lv['on'] and lv['run'] > 0 and lv['others'] == 0 and lv['ranch'] == 'ks_banner_ranch.svg',
              f'第4.89版：解放して 使用中に なった 夕焼けの タイルだけ 動く（他は 止まった 絵）（{lv}）')
        check(pg.evaluate("document.fonts.check('700 16px \"Kaisei Opti\"') || [...document.fonts].some(f => f.family.replace(/\"/g, '') === 'Kaisei Opti')") and 'KaiseiOpti-700.woff2' in pg.evaluate("[...document.styleSheets].map(s => { try { return [...s.cssRules].filter(r => r instanceof CSSFontFaceRule).map(r => r.cssText).join() } catch (e) { return '' } }).join()"),
              'テーマの字はアプリの中のフォント（fonts/KaiseiOpti-700.woff2・Google に通信しない）')
        # 帯：シルバー帯をタップ → ミッションの案内（まだ使えない）
        ks.locator('.kst[data-ks=silver]').click(); pg.wait_for_timeout(300)
        check('壁紙を5枚あつめて、ミッションで受け取ると使えるよ（今 1枚）' in pg.locator('#toast').inner_text() and pg.evaluate("TengelKisekae.current()") == 'sunset', '帯の壁紙をタップ → ミッションの案内（5枚・今 1枚）')
        pg.locator('#setPoints [data-pt=show][data-v=hist]').click(); pg.wait_for_timeout(300)
        check('解放：壁紙「夕焼け」' in pg.locator('#setPoints .pthist').inner_text() and '-17,500P' in pg.locator('#setPoints .pthist').inner_text() and '-8,500P' not in pg.locator('#setPoints .pthist').inner_text() and '-6,500P' not in pg.locator('#setPoints .pthist').inner_text(), 'ポイントの履歴に「解放：壁紙「夕焼け」」（−17,500P）')
        pg.locator('#setPoints [data-pt=show][data-v=hist]').click(); pg.wait_for_timeout(200)
        pg.screenshot(path=os.path.join(W, 't4', 'native_kisekae_set.png'), full_page=False)
        # 判定タブ：上の帯 → 夕焼けの上の絵（動く壁紙・390×160）→ レース情報
        pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(600)
        bn = pg.locator('#ksBnr')
        bb = bn.bounding_box()
        check(bn.count() == 1 and not bn.evaluate('e => e.hidden') and bn.locator('.ssw').count() == 1 and bn.locator('img.bnr').get_attribute('src') == 'ks_5f93d2cbb5295e4148858bf5daf03c5a.webp' and abs(bb['height'] - 160) < 1 and abs(bb['width'] - 390) < 1
              and pg.evaluate("document.querySelector('#ksBnr').getAnimations({ subtree: true }).length") > 10 and bn.evaluate("e => e.previousElementSibling") is None and bn.evaluate("e => e.nextElementSibling.classList.contains('judge-grid')"),      # 第4.254版：単勝5連勝の 入力中の 帯（#w5Banner）は 判定画面に ない
              f'判定タブの一番上に 夕焼けの上の絵（390×160・夕日と馬と鳥の動き・{pg.evaluate("document.querySelector(\'#ksBnr\').getAnimations({ subtree: true }).length")}の動き）')
        check(pg.evaluate("document.documentElement.scrollWidth") <= 390 and pg.evaluate("document.querySelector('#fxCss') !== null && document.querySelector('#ksTheme').textContent.includes('.fxs .rb.t-sunset')"), '横にはみ出さない・テーマのボードの CSS が入っている')
        # 「演出を控えめにする」→ 壁紙も止まった絵（.calm）。もどすと動く。アプリが裏（判定タブ以外）では .pause
        pg.evaluate("TengelFx.set({ calm: true })"); pg.wait_for_timeout(100)
        check(bn.evaluate("e => e.classList.contains('calm')"), '演出を控えめにする → 壁紙は止まった絵（.calm）')
        pg.evaluate("TengelFx.set({ calm: false })"); pg.wait_for_timeout(100)
        check(not bn.evaluate("e => e.classList.contains('calm')"), '戻すと動く')
        pg.click('.tabbar button[data-tab=rec]'); pg.wait_for_timeout(200)
        check(bn.evaluate("e => e.classList.contains('pause')"), '判定タブが見えていない間は壁紙の動きを止める（.pause ※仮）')
        pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(200)
        check(not bn.evaluate("e => e.classList.contains('pause')"), '判定タブに戻ると動く')
        # 的中ボタン：夕焼けの PUSH（面の SVG・はじける 光）→ 夕焼けのボード。デカ的中の PUSH も 夕焼けの PUSH・ボードは夕焼け
        pg.evaluate("(s) => TengelFx.show(s)", spec(None, [('馬単', '的中', [[6, 2]]), ('単勝', '的中', [[6]])])); pg.wait_for_timeout(300)
        fk = pg.locator('#fxOv')
        check(fk.locator(f'.push.ss {FACE}').count() >= 1 and fk.locator('.push.ss.pim').count() == (1 if PIC else 0) and fk.locator('.pshadow.ss').count() == 1 and fk.locator('.tap.ss').inner_text() == 'タップ！' and pg.evaluate('TengelFx.current()')['theme'] == 'sunset', '的中 → 夕焼けの PUSH（夕日の面・タップ！）')
        pg.screenshot(path=os.path.join(W, 't4', 'native_kisekae_push.png'), full_page=False)
        fk.locator('.push').click(force=True); pg.wait_for_timeout(2300)
        check(fk.locator(f'.pressed.ss {FACE}').count() >= 1 and fk.locator('.fxs .ov.hit .clips.ss').count() >= 1 and 't-sunset' in fk.locator('.rb').get_attribute('class') and fk.locator('.rb .bh').text_content() == '的中！' and fk.locator('.rb .orn').count() == 1 and fk.locator('.rb .brows li').count() == 3,
              '押すと 夕焼けの 光が はじけて → 夕焼けのボード（すみに 飾り・券種ごとの行）')
        pg.screenshot(path=os.path.join(W, 't4', 'native_kisekae_board.png'), full_page=False)
        pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(200)
        pg.evaluate("(s) => TengelFx.show(s)", spec([8, 5, 2])); pg.wait_for_timeout(300)
        check(fk.locator(f'.ov.big .pbox.pz .push.ss {FACE}').count() >= 1 and fk.locator('.push.big').count() == 0 and pg.evaluate('TengelFx.current()')['theme'] == 'sunset' and pg.evaluate('TengelFx.current()')['pz'] == 1.2 and fk.locator('.ov.big .spk').count() == 1, 'デカ的中のPUSH も 夕焼けの PUSH（1.2倍・まわりは デカ的中の きらめき・第4.60版）')
        fk.locator('.push').click(force=True); pg.wait_for_timeout(800)
        check('t-sunset' in fk.locator('.rb').get_attribute('class') and fk.locator('.rb.big .bh').text_content() == 'デカ的中!!', 'デカ的中のボードは夕焼け')
        pg.evaluate('TengelFx.close()'); pg.wait_for_timeout(200)
        # 開き直しても夕焼け（起動の瞬間から色が出る）
        pg.reload()
        ks0 = pg.evaluate("document.documentElement.dataset.ks")
        pg.wait_for_timeout(800); gate(pg); pg.wait_for_timeout(1200)
        check(ks0 == 'sunset' and pg.evaluate("TengelKisekae.current()") == 'sunset' and not pg.locator('#ksBnr').evaluate('e => e.hidden'), f'開き直しても夕焼け（開いた瞬間から：{ks0}）')
        # 壁紙のミッション（8.3）：ポイントで解放した壁紙が 5枚 より 多い（8枚）→ 「受け取る」→ シルバー帯が使える（帯は枚数に数えない）。第4.147版：帯は 8・16・25 → 5・10・16枚・id は 帯の 名前（mission-wall-silver）。第4.160版：マスター帯は 16 → 15枚
        pg.evaluate("""(async () => { const w = await TengelLocal.getMeta('wallet'); for (const t of ['news', 'ink', 'stars', 'carousel', 'gold', 'ranch', 'silks']) w.events.push({ id: 'unlock-theme:' + t, kind: 'unlock', bucket: '', amount: 0, at: new Date().toISOString(), use: { paid_sub: 0, paid_pack: 0, free: 0 }, what: 'theme:' + t, device: 'x' }); await TengelLocal.putMeta(w); })()""")
        pg.reload(); pg.wait_for_timeout(800); gate(pg); pg.wait_for_timeout(1200)
        check(pg.evaluate("TengelKisekae.count()") == 8 and pg.locator('.tabbar [data-tab=set] .tbdg').count() == 1, '壁紙を8枚解放 → 受け取れるミッションの印')
        pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(400)
        wm = pg.locator('#setMission')
        check('壁紙のミッション' in wm.inner_text() and '今 8枚' in wm.inner_text() and '壁紙を5枚あつめる' in wm.inner_text() and '壁紙を10枚あつめる' in wm.inner_text() and '壁紙を15枚あつめる' in wm.inner_text() and '壁紙を16枚あつめる' not in wm.inner_text() and '壁紙を8枚あつめる' not in wm.inner_text() and '壁紙を25枚あつめる' not in wm.inner_text()
              and wm.locator('[data-pt=claim][data-id="mission-wall-silver"]').count() == 1 and wm.locator('[data-pt=claim][data-id="mission-wall-golden"]').count() == 0 and 'あと2枚（8/10）' in wm.inner_text() and 'あと7枚（8/15）' in wm.inner_text(),
              'ミッションに「壁紙のミッション」：5枚（シルバー帯）で「受け取る」・10枚（ゴールド帯）は あと2枚・15枚（マスター帯）は あと7枚')
        check(wm.locator('.msrow[data-mid^="mission-wallp-"]').count() == 8 and wm.locator('.msrow[data-mid="mission-wallp-29"]').count() == 1 and wm.locator('.msrow[data-mid="mission-wallp-30"]').count() == 0 and wm.locator('.msrow[data-mid="mission-wallp-35"]').count() == 0 and wm.locator('.msrow[data-mid="mission-wallp-40"]').count() == 0
              and '壁紙 29枚解放' in wm.inner_text() and '壁紙 30枚解放' not in wm.inner_text() and '壁紙 35枚解放' not in wm.inner_text() and '壁紙 40枚解放' not in wm.inner_text(), '第4.147版・第4.160版：壁紙の枚数の ミッションは29枚まで（8こ：最後は 30 → 29枚・35枚・40枚の 行は ない）')
        check(pg.evaluate("() => { const b = document.querySelector('#msBtn'); return b.classList.contains('hot') && b.querySelector('.mbd').innerText === '3'; }") and wm.locator('[data-pt=claim][data-id="mission-wallp-3"]').count() == 1 and wm.locator('[data-pt=claim][data-id="mission-wallp-6"]').count() == 1 and wm.locator('[data-pt=claim][data-id="mission-wallp-9"]').count() == 0,
              '上の「ミッション」にも 受け取れる 3 の印（シルバー帯・第4.114版の 壁紙 3枚と 6枚）')
        wm.locator('[data-pt=claim][data-id="mission-wall-silver"]').click(); pg.wait_for_timeout(700)
        check(pg.evaluate("TengelWallet.unlocked('theme:silver')") and pg.evaluate("TengelKisekae.usable('silver')") and pg.evaluate("TengelKisekae.count()") == 8 and pg.evaluate('TengelWallet.total()') == 5000 and wm.locator('[data-pt=claim]').count() == 3 and wm.locator('[data-pt=claim][data-id="mission-wall-golden"]').count() == 0 and 'シルバー帯の壁紙を受け取ったよ' in pg.locator('#toast').inner_text()
              and pg.evaluate("TengelWallet.events().some(e => e.id === 'mission-wall-silver' && e.kind === 'mission' && e.amount === 0)"),
              '受け取る → シルバー帯が使える（0P・枚数は8のまま・残りは 第4.114版の 枚数の ミッション 3つ（帯の1枚で 9枚に））')
        # 第4.114版：壁紙の 枚数の ミッション（帯も 数える：8 ＋ シルバー 1 ＝ 9枚 → 3・6・9 が 受け取れる）
        check(wm.locator('[data-pt=claim][data-id="mission-wallp-9"]').count() == 1 and '今 9枚' in wm.inner_text(), '帯の1枚も 枚数に 数える → 9枚で「壁紙 9枚解放」も 受け取れる')
        for mid, add in (('mission-wallp-3', 800), ('mission-wallp-6', 1200), ('mission-wallp-9', 1500)):
            t0 = pg.evaluate('TengelWallet.total()'); f0 = pg.evaluate('TengelWallet.balance().free')
            wm.locator(f'[data-pt=claim][data-id="{mid}"]').click(); pg.wait_for_timeout(700)
            check(pg.evaluate('TengelWallet.total()') == t0 + add and pg.evaluate('TengelWallet.balance().free') == f0 + add and f'{add:,}P' in pg.locator('#toast').inner_text() and wm.locator(f'.msrow[data-mid="{mid}"] .md').inner_text() == '受け取り済み',
                  f'第4.114版：「{mid}」を 受け取る → +{add:,}P（もらったP）・受け取り済み')
        check(wm.locator('[data-pt=claim]').count() == 0 and pg.locator('.tabbar [data-tab=set] .tbdg').count() == 0 and pg.evaluate('TengelWallet.total()') == 8500, '受け取れる ものが なくなると 印が 消える（合計 8,500P）')
        check(ks.locator('.kst[data-ks=silver] .kslock').count() == 0 and ks.locator('.kst[data-ks=golden] .kslock').inner_text() == '🔒 壁紙を10枚あつめると' and ks.locator('.kst[data-ks=tengel] .kslock').inner_text() == '🔒 壁紙を15枚あつめると', '着せ替えのカード：シルバー帯のカギが外れる・ゴールド帯は10枚・マスター帯は15枚')
        ks.locator('.kst[data-ks=silver]').click(); pg.wait_for_timeout(1200)
        check(pg.evaluate("TengelKisekae.current()") == 'silver' and pg.evaluate("document.documentElement.dataset.ks") == 'silver' and ks.locator('.kst.on').get_attribute('data-ks') == 'silver', 'シルバー帯に着せ替わる')
        pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(500)
        check(pg.locator('#ksBnr .mxsw').count() == 1 and pg.evaluate("document.documentElement.scrollWidth") <= 390, 'シルバー帯の上の絵（像と きらめき）・横にはみ出さない')
        # 全テーマ：文字と背景のコントラスト 4.5以上（判定・設定の主な文字）・横にはみ出さない・馬番の枠の色は同じ・絵がなくても落ちない（この srv には絵がない）
        CONTRAST = """() => {
          const lum = c => { const m = c.match(/[\\d.]+/g); if (!m || m.length < 3) return null; const a = m.length > 3 ? +m[3] : 1; if (a < .99) return null; const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(+m[0]) + .7152 * f(+m[1]) + .0722 * f(+m[2]); };
          const bgOf = el => { for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.backgroundImage !== 'none') return 'img'; const L = lum(cs.backgroundColor); if (L != null) return L; } return lum(getComputedStyle(document.body).backgroundColor); };
          const out = [];
          const sels = ['.brand h1', '.card h2', '.f > label', '.hint', '.btn.primary', '.seg button[aria-pressed=true]', '.tabbar button', '.tabbar button[aria-selected=true]', '.chip', '.fchip', '.zrank', '.zflow', '.lbadge .ll', 'input[type=number]', '.ocrHint, #ocrHint', '.ptnote', '#setKisekae .ksn', '#setKisekae .ksd', '#setKisekae .kslock', '.msrow .md', '.pthist li'];
          sels.forEach(s => { const el = document.querySelector(s); if (!el || !el.offsetParent) return; const cs = getComputedStyle(el); const L1 = lum(cs.color), bg = bgOf(el); if (L1 == null || bg == null || bg === 'img') return; const c = (Math.max(L1, bg) + .05) / (Math.min(L1, bg) + .05); out.push([s, +c.toFixed(2)]); });
          return out; }"""
        low, wide, wk = [], [], []
        for tid in pg.evaluate("TengelKisekae.list().map(t => t.id)"):
            pg.evaluate("(id) => TengelKisekae.apply(id)", tid); pg.wait_for_timeout(350)
            for tab in ('judge', 'set'):
                pg.click(f'.tabbar button[data-tab={tab}]'); pg.wait_for_timeout(120)
                for sel, c in pg.evaluate(CONTRAST):
                    if c < (3.0 if '.lbadge' in sel else 4.5): low.append(f'{tid} {tab} {sel} {c}')   # 層の字（46px）は大きい字＝3.0 以上
                if pg.evaluate("document.documentElement.scrollWidth") > 390: wide.append(tid + ' ' + tab)
            w2 = pg.evaluate("[1,2,3,4,5,6,7,8].map(i => { const e = document.createElement('span'); e.className = 'num w' + i; document.body.appendChild(e); const c = getComputedStyle(e).backgroundColor; e.remove(); return c; })")
            if w2 != ['rgb(255, 255, 255)', 'rgb(26, 26, 26)', 'rgb(211, 35, 45)', 'rgb(30, 91, 190)', 'rgb(243, 207, 30)', 'rgb(29, 138, 59)', 'rgb(240, 126, 25)', 'rgb(243, 141, 182)']: wk.append(tid)
        check(not low, f'全36テーマ：主な文字と背景のコントラスト 4.5以上（層の大きい字は 3.0以上）（{len(low)}個 低い：{low[:6]}）')
        check(not wide and not wk, f'全36テーマ：横にはみ出さない（{wide[:4]}）・馬番の枠の色はどのテーマでも同じ（{wk[:4]}）')
        pg.evaluate("TengelKisekae.apply('default')"); pg.wait_for_timeout(500)
        check(pg.evaluate("document.documentElement.dataset.ks") is None and pg.locator('#ksBnr').evaluate('e => e.hidden') and pg.evaluate("document.querySelector('#ksTheme').textContent === ''"), 'いつものに戻す → 上の絵なし・テーマの CSS なし')
        pg.click('.tabbar button[data-tab=judge]'); pg.wait_for_timeout(300)
        # ---- 第4.165版：作戦会議の 推し馬（tc_launch.js の TCOshi）も バックアップに 入る（まさちゃん 11/13 11:46「作戦会議の中に、推し馬、の欄を作成して、推し馬を25頭まで登録できるようにして！」）----
        n_o = store['writes']
        osv = pg.evaluate("""() => { const ped = Array.from({ length: 14 }, (_, i) => 'けっとう' + (i + 1)); const out = TCOshi.save([{ id: 'o1', name: 'はなまるスター', ped, memo: '先行が とくい\\n左回り', at: '2026-11-13T12:00:00.000Z' }]);
          return { n: out.length, max: TCOshi.MAX, ped: TCOshi.PED, saved: JSON.parse(localStorage.getItem('tengel.oshi')) }; }""")
        pg.wait_for_timeout(2600)
        bko = json.loads(store['backup']).get('oshi') or []
        check(osv['n'] == 1 and osv['max'] == 25 and osv['ped'] == 14 and osv['saved']['v'] == 1 and store['writes'] > n_o and len(bko) == 1 and bko[0]['name'] == 'はなまるスター' and bko[0]['ped'][13] == 'けっとう14' and bko[0]['memo'] == '先行が とくい\n左回り',
              f'推し馬を登録 → アプリの 中の 自動バックアップにも入る（{[o["name"] for o in bko]}・親と 先祖 {len(bko[0]["ped"]) if bko else 0}頭・備考も）')
        # ---- バックアップを保存（共有シート） ----
        pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(300)
        pg.evaluate('window.__bridge = []')
        pg.click('#pwaBackup'); pg.wait_for_timeout(500)
        sh = [x for x in pg.evaluate('window.__bridge') if x['name'] == 'share']
        check(len(sh) == 1 and sh[0]['payload']['name'].startswith('テンゲル記録_') and sh[0]['payload']['name'].endswith('.json'), 'バックアップを保存 → 共有シートにファイルを渡す')
        shared = json.loads(sh[0]['payload']['text']) if sh else {}
        check(len(shared.get('bets', [])) == 3 and 'sk-ant' not in sh[0]['payload']['text'] and 'wallet' not in shared, 'ファイルの中身（記録3件・APIキーなし・ポイントの台帳は入れない）')
        check(len(shared.get('oshi', [])) == 1 and shared['oshi'][0]['name'] == 'はなまるスター' and shared['oshi'][0]['id'] == 'o1', '書き出す バックアップの ファイルにも 推し馬が入る（第4.165版）')
        check('wallet' in json.loads(store['backup']) and json.loads(store['backup'])['wallet']['events'], 'アプリの中の自動バックアップにはポイントの台帳が入る')
        check('記録3件' in pg.locator('#pwaBkInfo').inner_text() and pg.locator('#sbLast').inner_text() != 'まだしてないよ', f'保存したらお知らせ・最後のバックアップ（{pg.locator("#pwaBkInfo").inner_text()}）')
        pg.evaluate('window.__shareCancel = true; window.__bridge = []; document.querySelector("#pwaBkInfo").textContent = ""')
        pg.click('#pwaBackup'); pg.wait_for_timeout(500)
        check(pg.locator('#pwaBkInfo').inner_text() == '', '共有シートを閉じただけなら「保存した」と言わない')
        pg.evaluate('window.__shareCancel = false')
        auto_txt = pg.locator('#sbAuto').inner_text()
        check('記録3件' in auto_txt, f'自動バックアップの欄（{auto_txt}）')
        # ---- CSVで保存・コピー ----
        pg.click('.tabbar button[data-tab=rec]'); pg.wait_for_timeout(500)
        pg.click('#recExportBtn'); pg.wait_for_timeout(300)
        check(pg.locator('#recSave').is_visible(), '記録タブの書き出しに「CSVで保存」が出る')
        pg.evaluate('window.__bridge = []'); pg.click('#recSave'); pg.wait_for_timeout(500)
        sh = [x for x in pg.evaluate('window.__bridge') if x['name'] == 'share']
        check(len(sh) == 1 and sh[0]['payload']['name'].endswith('.csv') and sh[0]['payload']['text'].startswith('﻿日付') and sh[0]['payload']['text'].split('\r\n')[0].endswith('予約'), 'CSVで保存 → 共有シートにCSVを渡す（App Store版は「予約」の列つき）')
        pg.evaluate('window.__bridge = []'); pg.click('#recCopy'); pg.wait_for_timeout(400)
        cp = [x for x in pg.evaluate('window.__bridge') if x['name'] == 'copy']
        check(len(cp) == 1 and cp[0]['payload'].startswith('日付') and 'コピーしたよ' in pg.locator('#toast').inner_text(), 'コピー → アプリのクリップボードへ')
        # ---- CM：App Store版の 設定には 出さない（2026/10/25 まさちゃん「設定に入ってるCMを見る機能消して！」。Web版は 今までどおり） ----
        pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(300)
        check(pg.locator('#setCM').count() == 0 and pg.locator('#cmModal').count() == 0 and 'CMを見る' not in pg.locator('#v-set').inner_text(), 'App Store版：設定に「テンゲルのCM」の カードは ない')
        # ---- 保存場所が消えた → 「戻す？」 → 戻す ----
        before = store['backup']
        pg.evaluate("new Promise(r => { const q = indexedDB.deleteDatabase('tengel3'); q.onsuccess = q.onerror = q.onblocked = () => r(); })")
        pg.evaluate("() => localStorage.removeItem('tengel.oshi')")          # 第4.165版：推し馬の 置き場も 消えた ことに する（戻す ときに いっしょに 戻る）
        pg.reload(); pg.wait_for_timeout(800); gate(pg); pg.wait_for_timeout(900)
        check(pg.evaluate("() => TCOshi.load().length") == 0, '推し馬の 置き場が 消えた（0頭）')
        box = pg.locator('#nativeRestore')
        check(box.count() == 1 and '3件' in box.inner_text() and 'ポイントの台帳が' in box.inner_text(), f'記録0件で自動バックアップに記録 → 「戻す？」（{box.inner_text()[:60] if box.count() else "なし"}）')
        check(pg.evaluate('TengelWallet.total()') == 0 and pg.evaluate('TengelWallet.isEmpty()'), '保存場所が消えても、初回の8,000Pはもう一度は出ない（キーチェーンの印）')
        pg.screenshot(path=os.path.join(W, 't4', 'native_restore.png'))
        pg.wait_for_timeout(2200)
        check(store['backup'] == before, '聞いている間は自動バックアップを書かない（前の記録を守る）')
        box.locator('[data-nr=yes]').click(); pg.wait_for_timeout(1200); rs_toast = pg.locator('#toast').inner_text()
        check(pg.locator('#nativeRestore').count() == 0 and pg.evaluate('TengelLocal.mem.bets.size') == 3 and '記録3件を戻したよ' in pg.locator('#toast').inner_text() and 'ポイント（8,500P）も戻したよ' in pg.locator('#toast').inner_text() and pg.evaluate('TengelWallet.total()') == 8500, '「記録を戻す」→ 記録とポイントの台帳が戻る（着せ替えで 4,500P使って、第4.114版の 枚数の ミッションで3,500Pもらった 後）')
        pg.wait_for_timeout(800)
        check(len(json.loads(store['backup'])['bets']) == 3 and json.loads(store['backup'])['wallet']['events'], '戻したあとも自動バックアップに記録と台帳')
        ors = pg.evaluate("() => { const l = TCOshi.load(); return { n: l.length, name: l[0] && l[0].name, ped: l[0] && l[0].ped.length, memo: l[0] && l[0].memo, again: TCOshi.merge(l), n2: TCOshi.load().length }; }")
        check('推し馬1頭も戻したよ' in rs_toast and ors == {'n': 1, 'name': 'はなまるスター', 'ped': 14, 'memo': '先行が とくい\n左回り', 'again': 0, 'n2': 1} and len(json.loads(store['backup']).get('oshi') or []) == 1,
              f'「記録を戻す」で 推し馬も 戻る（お知らせ「推し馬1頭も戻したよ」・{ors["name"]}・もう いる 馬は 足さない {ors["again"]}）・戻した 後の 自動バックアップにも入る')
        # ---- もう一度消えた → 「戻さない」 ----
        pg.evaluate("new Promise(r => { const q = indexedDB.deleteDatabase('tengel3'); q.onsuccess = q.onerror = q.onblocked = () => r(); })")
        pg.reload(); pg.wait_for_timeout(800); gate(pg); pg.wait_for_timeout(900)
        check(pg.locator('#nativeRestore').count() == 1, 'また「戻す？」')
        pg.locator('#nativeRestore [data-nr=no]').click(); pg.wait_for_timeout(1900)
        check(pg.locator('#nativeRestore').count() == 0 and json.loads(store['backup'])['bets'] == [], '「戻さない」→ 今の状態（0件）をバックアップ')
        pg.reload(); pg.wait_for_timeout(800); gate(pg); pg.wait_for_timeout(900)
        check(pg.locator('#nativeRestore').count() == 0, 'もう聞かない')
        pg.click('.tabbar button[data-tab=set]'); pg.wait_for_timeout(400)
        check(pg.evaluate('TengelWallet.total()') == 0 and '受け取り済みだよ' in pg.locator('#setPoints').inner_text(), '戻さなかったので0P・初めてのプレゼントは受け取り済みの案内')
        check(pg.locator('#setAbout #abGate').count() == 1 and '競馬の注意' in pg.locator('#setAbout #abGate').inner_text(), '「このアプリについて」にも、初めの文（競馬の注意など）')
        # ---- Web版（ブラウザ）は今までどおり ----
        ctx2 = b.new_context(viewport={'width': 390, 'height': 844}, locale='ja-JP')
        p2 = ctx2.new_page(); p2.on('pageerror', lambda e: errs.append('WEB ' + str(e)))
        p2.goto(BASE); p2.wait_for_timeout(1500)
        w = p2.evaluate("({ native: window.__NATIVE, bridge: window.TengelNative, dl: null })")
        p2.click('.tabbar button[data-tab=set]'); p2.wait_for_timeout(400)
        check(w['native'] is False and w['bridge'] is None and p2.locator('#suCheck').count() == 1 and p2.locator('#sbAuto').count() == 0 and p2.locator('#setUpdate h2').inner_text() == 'アプリの更新', 'Web版：アプリの印は出ない（更新の確認・バックアップは今までどおり）')
        check(p2.evaluate("(() => { const n = document.querySelector('#ocrNote'); return !n || n.hidden; })()") and p2.evaluate("(() => { const t = document.body.innerText || ''; return !t.includes('締切済み') && !document.querySelector('#recList .rsvtop details[data-k=closed]'); })()"), 'Web版：締切済みレースの ※の 注意は 出ない・締切済みの 判定も しない（第4.116版）')
        check(p2.locator('#setNotify').count() == 0 and p2.evaluate("typeof window.TengelReserve === 'undefined' && typeof window.TengelCustomRate === 'undefined'"), 'Web版：お知らせの設定・予約の仕組みは入らない')
        check(p2.locator('#setFx').count() == 0 and p2.evaluate("typeof window.TengelFx === 'undefined' && typeof window.__FX === 'undefined' && !document.querySelector('#fxCss')"), 'Web版：的中ボタン（演出・設定）は入らない')
        check(p2.locator('#ptsPill').count() == 0 and p2.locator('#testTag').count() == 0 and p2.locator('#ptsCss').count() == 0 and p2.locator('#rsvBtn').count() == 0 and p2.locator('[data-k=rself], [data-k=zwaku]').count() == 0 and p2.evaluate("getComputedStyle(document.querySelector('#dbpill')).marginLeft") != '0px', 'Web版：上の帯の 所有ポイント・説明書の 置き場は かわらない（第4.122版の「結果待ち」・自己入力・枠も ない）')
        check(p2.locator('#setKisekae').count() == 0 and p2.locator('#ksBnr').count() == 0 and p2.evaluate("typeof window.TengelKisekae === 'undefined' && typeof window.__KS === 'undefined' && !document.querySelector('#ksCss') && !document.documentElement.dataset.ks"), 'Web版：着せ替え（カード・上の絵・テーマの CSS）は入らない')
        check(p2.locator('#rFilters [data-f=mem]').count() == 1 and p2.evaluate("document.querySelector('#rFilters [data-f=mem]').hidden") is True and p2.evaluate("typeof memTopHTML === 'function' ? memTopHTML() : ''") == '' and p2.locator('#recList .memtop').count() == 0,
              'Web版：思い出記録は 入らない（絞り込みの「思い出」は かくす・思い出の 欄は 出ない）')
        # 第4.60版：Web版は WIN5 の まま・判定画面の「全STEPを表示」も 実測④の C層×非該当も 見直し基準の 数も 今までどおり
        p2.click('.tabbar button[data-tab=stats]'); p2.wait_for_timeout(900)
        w46 = p2.evaluate("(() => { const c4 = [...document.querySelectorAll('#statsBody .card')].find(c => (c.querySelector('h2') || {}).textContent.includes('④')); return { c0: c4 ? c4.innerText.includes('C層×非該当') : null, prog: [...document.querySelectorAll('.prog .pl b')].map(b => b.textContent), hint: !!document.querySelector('.prog') && document.querySelector('.prog').previousElementSibling.tagName !== 'P' }; })()")
        check(p2.locator('.tabbar button[data-tab=win5]').inner_text().strip() == 'WIN5' and w46['c0'] is True and w46['prog'] and w46['prog'][2] != '0/20' and w46['hint'], f'Web版：WIN5・実測④に C層×非該当の 行・見直し基準は 基盤データで 数える（{w46}）')
        p2.click('.tabbar button[data-tab=judge]'); p2.wait_for_timeout(400)
        p2.click('#sampleBtn'); p2.wait_for_timeout(900)
        check(p2.locator('#result details.full').count() == 1 and p2.locator('#result .rankbox').count() == 0, 'Web版：判定画面に「全STEPを表示」が あって、人気順位の 表は ない')
        check(p2.evaluate("typeof window.TengelNumpad === 'undefined' && typeof window.TengelManual === 'undefined' && !document.querySelector('#numPad')") and p2.locator('#manBtn').get_attribute('href') == 'manual.html', 'Web版：テンキーと 説明書の 重ねた 窓は 入らない（説明書は ページを 移る）')
        check(p2.locator('#setCM').count() == 1 and '▶ CMを見る' in p2.locator('#setCM').inner_text(), 'Web版：設定の「テンゲルのCM」は 今までどおり')
        check('単勝・複勝と3連単人気順のスクショを1〜3枚' in p2.locator('#ocrHint').inner_text(), 'Web版：読み取りの 案内は 単勝・複勝の まま（複勝も 読む）')
        check(p2.locator('#recCard h2').inner_text().startswith('結果・収支の記録') and p2.locator('#omakaseBtn').count() == 0 and p2.locator('#result .rnav').count() == 0 and not [t for t in p2.locator('#result .zref').all_inner_texts() if '選んだ馬で' in t] and p2.locator('#saveJudge').count() == 1, 'Web版：判定画面は今までどおり（結果・収支の記録・お任せなし・矢印なし・%なし・判定と結果を保存）')
        p2.click('.tabbar button[data-tab=rec]'); p2.wait_for_timeout(300); p2.click('#recExportBtn'); p2.wait_for_timeout(300)
        check(not p2.locator('#recSave').is_visible(), 'Web版：「CSVで保存」は出ない（今までどおり）')
        p2.click('.tabbar button[data-tab=set]'); p2.wait_for_timeout(300)
        p2.locator('#abPrivacy summary').click(); p2.wait_for_timeout(100)
        wv = p2.locator('#setAbout').inner_text()
        check('ご利用にあたって' in wv and 'Google Fonts' in wv and p2.locator('#abFonts').count() == 0, 'Web版の「このアプリについて」（Google Fonts の説明・フォントのライセンスはなし）')
        # ---- 第4.59版：iPad で 画面いっぱいに 動かす とき（幅 700px 以上・時計の 帯の 高さが 0 と 伝わる）→ 上の帯を 24px あける ----
        ctx4 = b.new_context(viewport={'width': 820, 'height': 1180}, device_scale_factor=1, locale='ja-JP'); ctx4.add_init_script(FAKE)
        ctx4.expose_binding('__saveBackup', lambda s, t: None); ctx4.expose_binding('__marker', marker)
        p4 = ctx4.new_page(); p4.on('pageerror', lambda e: errs.append('IPAD ' + str(e)))
        p4.goto(APPURL); p4.wait_for_timeout(1200); gate(p4); p4.wait_for_timeout(400)
        ip = p4.evaluate("(() => { const r = document.querySelector('header.top').getBoundingClientRect(); return { top: r.top, ti2: document.documentElement.style.getPropertyValue('--top-inset2'), pill: !!document.querySelector('#ptsPill') }; })()")
        check(ip['ti2'] == '24px' and abs(ip['top'] - 24) < 1 and ip['pill'], f'iPad の 幅（820px）で 上の あきが 0 なら24px あけて、上の帯が 時計と 重ならない（{ip}）')
        p4.evaluate("document.querySelector('#ptsPill').click()"); p4.wait_for_timeout(500)
        # 第4.242版：使える ポイントが 2,500P より 少ない ときは 札 → ポイントの お知らせ（いちばん 下の「ポイントの 詳細・履歴」→ ポイントの 窓）
        low4 = p4.evaluate("TengelWallet.avail() < TengelWallet.LOW"); n4 = p4.locator('#ptNote').count() == 1
        if low4 and n4: p4.locator('#ptNote [data-pn=pts]').click(); p4.wait_for_timeout(500)
        check(p4.locator('#ptOv').count() == 1 and p4.locator('#ptOv #ptBuy [data-pt=buy]').count() == 4 and (n4 if low4 else True), f'所有ポイントを 押すとポイントの窓（第4.84版：iPad でも・2,500Pより少ないときは お知らせ から：{low4}）')
        p4.evaluate("TengelWallet.closePoints()"); p4.wait_for_timeout(200)
        ctx4.close()
        # ---- 第4.91版：結果ボードカスタム（買い切り 2,200円・非消耗型）：設定の カード → ためす（▶ 見る）→ 買う → 読み込みで 番号の 順に 解放 → 選ぶ → 結果の ボードに つく ----
        #   第4.113版（まさちゃんの 指定）：16こ（1〜15 は じゅんび中・16「ボードを持つ馬」）・6レースごとに 1つ・的中の とき／ハズレの とき を べつべつに 選ぶ
        #   第4.120版（まさちゃんの 指定 2026/11/04）：15こ（1〜14 は じゅんび中・15「ボードを持つ馬」・全部で 90レース）
        #   第4.214版（まさちゃんの 指定 2026/11/24 00:13「結果ボードカスタム 消す物 ・出世馬結果ボード ・結果ボードを廻る ・隠蔽工作」）：12こ（1〜11 は 絵の ボード・12「ボードを持つ馬」・全部で 72レース）。
        #     消した 3こ（ring・climb・cover）は タイルも「▶ 見る」も ない・入れる 絵にも ない・付けて いた 人は いま 解放して いる 中の はじめの 飾りに
        #   出る ときの きまり（的中の 所＝ハズレ いがいの 結果 ぜんぶ・ハズレの 所＝ハズレ）・控えめは 止まった 形・「とじる」は 動かない・前の 版の 台帳（1つの 選択）・返金で 使えなくなる・購入を復元
        m6 = {}
        def marker6(source, q):
            op, key = q.get('op'), q.get('key')
            if op == 'set': m6[key] = q.get('value', '1'); return {'ok': True}
            if op == 'del': m6.pop(key, None); return {'ok': True}
            v = m6.get(key); return {'ok': True, 'has': v is not None, 'value': v}
        ctx6 = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP'); ctx6.add_init_script(FAKE)
        ctx6.expose_binding('__saveBackup', lambda s, t: None); ctx6.expose_binding('__marker', marker6)
        p6 = ctx6.new_page(); p6.on('pageerror', lambda e: errs.append('BOARD ' + str(e)))

        def reopen6():   # 台帳を 書きかえた あと 開き直す（タブの 帯が 出るまで 待つ。出なければ もう一度）
            for _ in range(3):
                p6.goto(APPURL); p6.wait_for_timeout(800); gate(p6)
                try:
                    p6.wait_for_selector('.tabbar button[data-tab=set]', timeout=15000); p6.wait_for_timeout(1000); return
                except Exception as e:
                    print('   （開き直し もう一度：', p6.evaluate("() => document.title + ' ' + location.href"), str(e)[:80], '）')
        p6.goto(APPURL); p6.wait_for_timeout(1500); gate(p6); p6.wait_for_timeout(700)
        p6.click('.tabbar button[data-tab=set]'); p6.wait_for_timeout(500)
        BCI = """() => { const c = document.querySelector('#setBoard'); if (!c) return null; return { after: c.previousElementSibling && c.previousElementSibling.id, tiles: c.querySelectorAll('.bct').length, locks: c.querySelectorAll('.bct .bclk').length,
          prep: c.querySelectorAll('.bct.prep').length, buy: (c.querySelector('[data-bcact=buy]') || {}).innerText || '', bun: (c.querySelector('[data-bcact=bundle]') || {}).innerText || '', restore: !!c.querySelector('[data-bcact=restore]'), see: c.querySelectorAll('[data-bcact=see]').length, fit: c.querySelectorAll('.bcmi.fit').length,
          on: [...c.querySelectorAll('.bct.on')].map(e => e.dataset.bc), prog: (c.querySelector('.bcprog') || {}).innerText || '', news: c.querySelectorAll('.bcnew').length,
          slots: [...c.querySelectorAll('.bcslot')].map(e => e.dataset.slot + ':' + e.querySelector('.bcsn').innerText), picks: [...c.querySelectorAll('[data-bcact=use]')].map(e => e.dataset.id + ':' + e.dataset.slot + ':' + e.getAttribute('aria-pressed')),
          names: [...c.querySelectorAll('.bct .bcn')].map(x => x.innerText.replace(/^\\d+/, '').replace('NEW', '').trim()), pics: c.querySelectorAll('.bcmini.pic').length, bad: c.querySelectorAll('.bcmini.pic.bad').length,
          thumbs: [...c.querySelectorAll('.bcmini.pic img')].filter(i => i.complete && i.naturalWidth > 0).length,
          secs: [...c.querySelectorAll('.bcsec')].map(x => x.dataset.sec + ':' + x.querySelectorAll('.bct').length + ':' + ((x.querySelector('.bck') || {}).innerText || '')) }; }"""
        BSEL = "(() => { const i = TengelWallet.board.info(); return [i.selHit, i.selMiss, i.n, TengelWallet.board.active('hit'), TengelWallet.board.active('miss')]; })()"
        SEE6 = "() => { const hb = document.querySelector('#fxOv .hb'), c = TengelFx.current(); return hb && c && { bcx: hb.dataset.bcx || '', kind: c.kind, phase: c.phase }; }"
        PIC_NAMES6 = ['馬達の祝杯', '馬レース結果ボード', '自撮り結果ボード', 'スタンプ結果ボード', 'トロフィー結果ボード', '馬が運ぶ結果ボード', '花束結果ボード',
                      '二人でしょんぼり', '次…！', 'ボード結果待ち', '書き換え参戦']
        GONE6 = ['結果ボードを廻る', '出世馬結果ボード', '隠蔽作戦']      # 第4.214版で 消した 3こ（id：ring・climb・cover）
        p6.wait_for_timeout(800)
        bi = p6.evaluate(BCI)
        # 第4.125版：一覧は「的中ボード」と「ハズレボード」に 分ける（さいごの「ボードを持つ馬」は どちらにも）。第4.214版：的中ボード（8種：1〜7・12）・ハズレボード（5種：8〜11・12）
        check(bool(bi) and bi['after'] == 'setKisekae' and bi['tiles'] == 13 and bi['locks'] == 13 and bi['prep'] == 0 and bi['buy'] == '¥1,500で買う' and bi['bun'] == '¥2,200で買う' and not bi['restore'] and bi['see'] == 13 and bi['fit'] == 2
              and bi['secs'] == ['hit:8:的中ボード（8種）', 'miss:5:ハズレボード（5種）']
              and bi['names'] == PIC_NAMES6[:7] + ['ボードを持つ馬'] + PIC_NAMES6[7:] + ['ボードを持つ馬'] and not (set(GONE6) & set(bi['names'])) and not bi['slots'] and not bi['picks'] and bi['pics'] == 11 and ((bi['thumbs'] == 10 and bi['bad'] == 1) if BCP_ON else bi['bad'] == 11)
              and p6.locator('#setBoard .bct[data-bc=ring], #setBoard .bct[data-bc=climb], #setBoard .bct[data-bc=cover], #setBoard [data-id=ring], #setBoard [data-id=climb], #setBoard [data-id=cover]').count() == 0,
              f'第4.214版：設定の「結果ボードカスタム」は 着せ替えの 下・12こ（1〜11は まさちゃんの 絵のボード・12「ボードを持つ馬」・🔒）・消した 3こ（結果ボードを廻る・出世馬結果ボード・隠蔽作戦）は ない・¥1,500で買う（第4.114版）・お得パック ¥2,200で買う・購入を復元・▶ 見る・'
              f'絵のボードの 見本（たて 3:4 の絵・読めないとき 名前だけ）（{bi and {k: bi[k] for k in ("after", "tiles", "locks", "prep", "buy", "see", "fit", "names", "pics", "bad", "thumbs")}}）')
        p6.locator('#setBoard .bct[data-bc=toast] .bcn').click(); p6.wait_for_timeout(300)
        t_prep = p6.locator('#toast').inner_text()
        p6.locator('#setBoard .bct[data-bc=carry][data-sec=miss] .bcn').click(); p6.wait_for_timeout(300)
        t_carry = p6.locator('#toast').inner_text()
        check('買うと' in t_prep and '「馬達の祝杯」は6レース' in t_prep and '買うと' in t_carry and '72レース' in t_carry, f'買う前に タイルを 押す → 案内（「馬達の祝杯」は 6レース・「ボードを持つ馬」は72レース）（{t_prep}・{t_carry}）')
        # 第4.121版：絵の ボードの「▶ 見る」：押す たびに つぎの 段（的中＝1〜4連勝・ハズレ＝1〜4回目。第4.214版：7段 あった 出世馬は 消した）。絵が 読める（.bcpic）・読めない（pen）→ いつもの ボード
        SEEP = "() => { const hb = document.querySelector('#fxOv .hb'), c = TengelFx.current(); return hb && c ? [hb.dataset.bcx || '', hb.dataset.bcp || '', c.kind, hb.classList.contains('bcpic')] : null; }"
        def see_all(iid, n):
            out = []
            for _ in range(n):
                lab0 = p6.locator(f'#setBoard [data-bcact=see][data-id={iid}]').inner_text()
                p6.locator(f'#setBoard [data-bcact=see][data-id={iid}]').click(); p6.wait_for_timeout(900)
                out.append([lab0] + (p6.evaluate(SEEP) or [])); p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(250)
            return out + [p6.locator(f'#setBoard [data-bcact=see][data-id={iid}]').inner_text()]
        sr6, sm6, sp6 = see_all('toast', 4), see_all('rain', 4), see_all('pen', 1)
        exp_r = [[f'▶ 見る（{l}）', 'toast', d, 'hit', True] for l, d in (('1連勝', 'toast1'), ('2連勝', 'toast2'), ('3連勝', 'toast3'), ('4連勝〜', 'toast4'))] + ['▶ 見る（1連勝）']
        exp_m = [[f'▶ 見る（{l}）', 'rain', d, 'miss', True] for l, d in (('1回目', 'miss1'), ('2回目', 'miss1_2'), ('3回目', 'miss1_3'), ('4回目〜', 'miss1_4'))] + ['▶ 見る（1回目）']
        if not BCP_ON:
            exp_r, exp_m = [[(x[:2] + ['', x[3], False]) if isinstance(x, list) else x for x in e] for e in (exp_r, exp_m)]
        check(sr6 == exp_r and sm6 == exp_m and sp6 == [['▶ 見る（1回目）', 'pen', '', 'miss', False], '▶ 見る（2回目）'],
              f'第4.121版：絵のボードの「▶ 見る」は押すたびに次の 段（1〜4連勝〜・ハズレ 1〜4回目〜）・絵が 読めないとき（pen）は いつものボード（{sr6}・{sm6[-2:]}・{sp6}）')
        # 第4.125版：さいごの「ボードを持つ馬」（第4.214版：12）は 的中ボード・ハズレボードの 両方に 出る → その 一覧の 結果で ためす（見本の 絵も その 結果）
        p6.locator('#setBoard .bct[data-sec=hit] [data-bcact=see][data-id=carry]').click(); p6.wait_for_timeout(1600)
        sv1 = p6.evaluate(SEE6); p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(300)
        lab = p6.locator('#setBoard .bct[data-sec=hit] [data-bcact=see][data-id=carry]').inner_text()
        p6.locator('#setBoard .bct[data-sec=miss] [data-bcact=see][data-id=carry]').click(); p6.wait_for_timeout(1600)
        sv2 = p6.evaluate(SEE6); p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(300)
        p6.locator('#setBoard .bct[data-sec=miss] [data-bcact=see][data-id=carry]').click(); p6.wait_for_timeout(1600)
        sv3 = p6.evaluate(SEE6); p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(300)
        thh = p6.evaluate("[...document.querySelectorAll('#setBoard .bct[data-bc=carry] .bcfake .fh')].map(e => e.innerText)")
        check(sv1 == {'bcx': 'carry', 'kind': 'hit', 'phase': 'reveal'} and sv2 == {'bcx': 'carry', 'kind': 'miss', 'phase': 'reveal'} and sv3 == sv2 and lab == '▶ 見る' and thh == ['的中！', 'ハズレ'],
              f'買う 前でも「▶ 見る」で 試せる（PUSH なしで すぐ 結果のボード）・「ボードを持つ馬」は 的中ボードの 所では 的中・ハズレボードの 所では ハズレ（見本の 絵も）（{sv1}・{sv2}・{lab}・{thh}）')
        # 買う（App内課金の かわり）→ 台帳に tx-7001（0P）→ 終わらせる（finish）
        p6.evaluate("window.__iap.buy['jp.tengel.app.boardcustom'] = () => ({ ok: true, state: 'ok', tx: { id: '7001', originalId: 'o7001', product: 'jp.tengel.app.boardcustom', kind: 'unlock', date: new Date().toISOString(), revoked: false } }); window.__bridge = []; 0")
        p6.locator('#setBoard [data-bcact=buy]').click(); p6.wait_for_timeout(900)
        fin6 = [x for x in p6.evaluate('window.__bridge') if x['name'] == 'iap' and x['payload']['op'] == 'finish']
        bi = p6.evaluate(BCI)
        check(p6.evaluate("TengelWallet.board.info().owned") and p6.evaluate('TengelWallet.total()') == 8000 and len(fin6) == 1 and fin6[0]['payload']['id'] == '7001' and '買ったよ' in p6.locator('#toast').inner_text() and not bi['buy'] and not bi['bun'] and not p6.evaluate("TengelWallet.bundle.offer()") and p6.locator('#setKisekae .kspk [data-ksact=bundle]').count() == 0
              and '解放 0/12' in bi['prog'] and '次の「馬達の祝杯」まであと6レース' in bi['prog'] and bi['slots'] == ['hit:なし（いつものボード）', 'miss:なし（いつものボード）'] and not bi['picks'],
              f'¥1,500で買う → 持っている（ポイントは8,000Pのまま）・取引を 終わらせる・カードは 進み具合（解放 0/12・次の「馬達の祝杯」まであと6レース）と 的中のとき／ハズレの とき（どちらも なし）・お得パックは 2つの 買う 所から消える（{bi["prog"]!r}・{bi["slots"]}）')
        RD = "(r) => TengelWallet.readCharge({ form: { date: '2026-10-20', venue: '大井', r: r }, ocr: {} })"
        for r in range(1, 6): p6.evaluate(RD, r)
        p6.wait_for_timeout(200)
        check(p6.evaluate("TengelWallet.board.info().reads") == 5 and p6.evaluate("TengelWallet.board.info().n") == 0 and p6.locator('#bcNote').count() == 0, '5レース読み込む → まだ解放 なし')
        # 結果の ボード：まだ 何も 選んで いない ときは 飾りなし（「とじる」の 場所の もと）
        SPEC6 = {'r': 9, 'n': 14, 'rows': [{'t': '3連単', 'state': '不的中', 'hits': [], 'n': 18}, {'t': '馬単', 'state': '的中', 'hits': [[6, 2]], 'n': 9}], 'ranks': {str(i): i for i in range(1, 15)}}
        MISS6 = {'r': 9, 'n': 14, 'rows': [{'t': '3連単', 'state': '不的中', 'hits': [], 'n': 18}, {'t': '馬単', 'state': '不的中', 'hits': [], 'n': 9}], 'ranks': {str(i): i for i in range(1, 15)}}
        SHOW6 = "(a) => { TengelFx.show(Object.assign({ force: a[0] }, a[1])); if (a[0] !== 'miss') TengelFx.tap(); }"
        HB6 = "() => { const hb = document.querySelector('#fxOv .hb'), c = document.querySelector('#fxOv .close'); if (!hb) return null; const r = c && c.getBoundingClientRect(); return { bcx: hb.dataset.bcx || '', cls: hb.className, parts: hb.querySelectorAll('.bcx').length, close: r && [Math.round(r.left), Math.round(r.top)], cb: r && [Math.round(r.left + r.width / 2), Math.round(r.bottom)], inHb: !!(c && hb.contains(c)) }; }"
        p6.evaluate(SHOW6, ['hit', SPEC6]); p6.wait_for_timeout(2600)
        h0 = p6.evaluate(HB6)
        p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(300)
        check(h0 and h0['bcx'] == '' and h0['parts'] == 0 and not h0['inHb'], f'まだ 選んでいない → 結果のボードは いつもの 形（{h0}）')
        # 第4.168版（まさちゃん 2026/11/14 01:26「マザーボード解放の時に、文字がおかしくなる時がある」）：同じ 所に 出る お知らせ 2つ（結果ボードの 解放 #bcNote・壁紙パックの 解放 #ksNote）は 上下に ならべる
        #   （前は 同じ レースで 両方 解放されると 字が 重なった）。ここは 壁紙パックの お知らせが 先に 出て いる 形（にせもの）で、結果ボードの お知らせが その 下に 出るかを 見る
        p6.evaluate("() => { const d = document.createElement('div'); d.id = 'ksNote'; d.style.cssText = 'position:fixed;left:50%;top:14px;width:240px;height:52px;transform:translateX(-50%)'; document.body.appendChild(d); }")
        rr = p6.evaluate(RD, 6); p6.wait_for_timeout(500)
        st6 = p6.evaluate("() => { const k = document.getElementById('ksNote'), b = document.getElementById('bcNote'); if (!k || !b) return null; const a = k.getBoundingClientRect(), c = b.getBoundingClientRect(); k.remove(); return [a.bottom, c.top, b.style.top]; }")
        check(st6 is not None and st6[1] >= st6[0] + 6 and st6[2] == '74px', f'第4.168版：壁紙パックの お知らせが 出ている ときは、結果ボードの お知らせは その 下（{st6}）＝字が 重ならない')
        bi = p6.evaluate(BCI)
        check(rr['charged'] and p6.evaluate(BSEL) == ['toast', '', 1, 'toast', ''] and p6.locator('#bcNote').count() == 1 and '馬達の祝杯' in p6.locator('#bcNote').inner_text() and bi['locks'] == 12 and '解放 1/12' in bi['prog'] and bi['on'] == ['toast']
              and bi['slots'] == ['hit:馬達の祝杯', 'miss:なし（いつものボード）'] and bi['picks'] == ['toast:hit:true'],
              f'第4.121版：6レース目 → 1「馬達の祝杯」（第4.214版）が 解放：お知らせ・まだ 選んでいない 的中のとき にそのまま 使う（ハズレの とき には つかない）（{bi["prog"]!r}・{bi["slots"]}・{bi["picks"]}）')
        rr = p6.evaluate(RD, 6)
        check(not rr['charged'] and p6.evaluate("TengelWallet.board.info().reads") == 6 and p6.evaluate('TengelWallet.total()') == 2000, '同じレースの読み直し（0P）は 数えない（6レース 読んで 8,000 − 1,000×6 ＝ 2,000P：第4.261版）')
        # 解放の 順番：66レース（11こ：1〜11 の 絵の ボード）→ 12「ボードを持つ馬」は あと6レース → 72レース目で 解放（第4.214版。前は 84レースで 14こ・90レース目）
        p6.evaluate("""(async () => { const w = await TengelLocal.getMeta('wallet'); w.board.reads = 66; w.events.push({ id: 'gift-test6', kind: 'gift', bucket: 'free', amount: 20000, at: new Date().toISOString(), what: 'テスト' }); await TengelLocal.putMeta(w); })()""")
        reopen6()
        p6.click('.tabbar button[data-tab=set]'); p6.wait_for_timeout(500)
        p6.locator('#setBoard .bct[data-bc=carry][data-sec=hit] .bcn').click(); p6.wait_for_timeout(300)
        bi = p6.evaluate(BCI)
        pk11 = ['toast:hit:true'] + [f'{x}:hit:false' for x in ('race', 'snap', 'seal', 'cup', 'hoist', 'bloom')] + [f'{x}:miss:false' for x in ('rain', 'next', 'wait', 'pen')]
        check(p6.evaluate(BSEL) == ['toast', '', 11, 'toast', ''] and 'あと6レース' in p6.locator('#toast').inner_text() and bi['locks'] == 2 and '次の「ボードを持つ馬」まであと6レース' in bi['prog'] and bi['picks'] == pk11,
              f'66レース → 11個解放（1〜7 は 的中の ボタン・8〜11は ハズレの ボタン）・12「ボードを持つ馬」はあと6レース（{p6.locator("#toast").inner_text()}・{bi["prog"]!r}・{bi["picks"]}）')
        for r in range(7, 12): p6.evaluate(RD, r)
        p6.wait_for_timeout(200)
        check(p6.evaluate("TengelWallet.board.info().n") == 11 and p6.locator('#bcNote').count() == 0, '71レース → まだ（お知らせも なし）')
        p6.evaluate(RD, 12); p6.wait_for_timeout(600)
        bi = p6.evaluate(BCI)
        check(p6.evaluate(BSEL) == ['toast', 'carry', 12, 'toast', 'carry'] and p6.locator('#bcNote').count() == 1 and 'ボードを持つ馬' in p6.locator('#bcNote').inner_text() and bi['on'] == ['toast', 'carry'] and bi['news'] >= 1
              and bi['slots'] == ['hit:馬達の祝杯', 'miss:ボードを持つ馬'] and bi['picks'] == pk11[:7] + ['carry:hit:false'] + pk11[7:] + ['carry:miss:true'] and '解放 12/12' in bi['prog'] and '全部解放したよ' in bi['prog'],
              f'72レース目 → 12「ボードを持つ馬」が解放（画面の 上に お知らせ・まだ 選んでいない ハズレの とき にそのまま 使う・的中のとき は「馬達の祝杯」の まま）（{bi["slots"]}・{bi["picks"][-2:]}）')
        p6.evaluate("TengelWallet.board.select('carry', 'hit')"); p6.wait_for_timeout(300)
        check(p6.evaluate(BSEL) == ['carry', 'carry', 12, 'carry', 'carry'], '的中のとき にも「ボードを持つ馬」を 選ぶ（ここから 下は 前の 版と同じ 試し）')
        # 結果の ボードに つく：的中の 所は 的中・デカ的中（ハズレ いがい）・ハズレの 所は ハズレ。「とじる」は 動かない
        p6.evaluate(SHOW6, ['hit', SPEC6]); p6.wait_for_timeout(2600); h1 = p6.evaluate(HB6); p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(300)
        p6.evaluate(SHOW6, ['big', SPEC6]); p6.wait_for_timeout(3600); h3 = p6.evaluate(HB6); p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(300)
        p6.evaluate(SHOW6, ['miss', MISS6]); p6.wait_for_timeout(1800); h2 = p6.evaluate(HB6); p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(300)
        check(h1 and h1['bcx'] == 'carry' and 'bcgo' in h1['cls'] and h3 and h3['bcx'] == 'carry' and h2 and h2['bcx'] == 'carry' and h1['close'] == h0['close'] and not h1['inHb'],
              f'結果のボード：的中・デカ的中・ハズレに「ボードを持つ馬」・「閉じる」の 場所は 同じ（ボードの 外）（{h1 and h1["bcx"]}・{h3 and h3["bcx"]}・{h2 and h2["bcx"]}）')
        # ハズレの とき →「なし」（カードの ボタン）：ハズレには つかない・的中には つく
        p6.locator('#setBoard [data-bcact=none][data-slot=miss]').click(); p6.wait_for_timeout(400)
        tn = p6.locator('#toast').inner_text()
        p6.evaluate(SHOW6, ['hit', SPEC6]); p6.wait_for_timeout(2600); h1 = p6.evaluate(HB6); p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(300)
        p6.evaluate(SHOW6, ['miss', MISS6]); p6.wait_for_timeout(1800); h2 = p6.evaluate(HB6); p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(300)
        bi = p6.evaluate(BCI)
        check(p6.evaluate(BSEL) == ['carry', 'none', 12, 'carry', ''] and 'ハズレのときはいつものボード' in tn and h1['bcx'] == 'carry' and h2['bcx'] == ''
              and bi['slots'] == ['hit:ボードを持つ馬', 'miss:なし（いつものボード）'] and [x for x in bi['picks'] if x.startswith('carry:')] == ['carry:hit:true', 'carry:miss:false'],
              f'ハズレの とき →「なし」：ハズレのボードは いつもの 形・的中は そのまま（別々）（{tn}・{bi["slots"]}）')
        # タイルの「的中」を もう一度 押す → 的中も なし／「ハズレ」を 押す → ハズレだけ
        p6.locator('#setBoard [data-bcact=use][data-id=carry][data-slot=hit]').click(); p6.wait_for_timeout(400)
        p6.locator('#setBoard [data-bcact=use][data-id=carry][data-slot=miss]').click(); p6.wait_for_timeout(400)
        tm = p6.locator('#toast').inner_text()
        p6.evaluate(SHOW6, ['hit', SPEC6]); p6.wait_for_timeout(2600); h1 = p6.evaluate(HB6); p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(300)
        p6.evaluate(SHOW6, ['miss', MISS6]); p6.wait_for_timeout(1800); h2 = p6.evaluate(HB6); p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(300)
        bi = p6.evaluate(BCI)
        check(p6.evaluate(BSEL) == ['none', 'carry', 12, '', 'carry'] and 'ハズレのときに「ボードを持つ馬」を使うよ' in tm and h1['bcx'] == '' and h2['bcx'] == 'carry'
              and [x for x in bi['picks'] if x.startswith('carry:')] == ['carry:hit:false', 'carry:miss:true'] and bi['on'] == ['carry'] and bi['slots'] == ['hit:なし（いつものボード）', 'miss:ボードを持つ馬'],
              f'タイルの「的中」「ハズレ」：押すとその 所に 使う・もう一度押すと なし（的中はいつもの 形・ハズレだけ「ボードを持つ馬」）（{tm}・{bi["picks"]}）')
        # 的中の とき／ハズレの とき の「▶ 見る」：選んで いる もの を その 結果の ボードで
        p6.locator('#setBoard [data-bcact=seeslot][data-slot=miss]').click(); p6.wait_for_timeout(1600); s1 = p6.evaluate(SEE6); p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(300)
        p6.locator('#setBoard [data-bcact=seeslot][data-slot=hit]').click(); p6.wait_for_timeout(1600); s2 = p6.evaluate(SEE6); p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(300)
        sk6 = [p6.evaluate("(a) => TengelWallet.board.select(a[0], a[1])", a) for a in (['prep3', 'hit'], ['orbit', 'miss'], ['carry', 'hit'], ['ring', 'hit'], ['climb', 'hit'], ['cover', 'miss'])]
        check(s1 == {'bcx': 'carry', 'kind': 'miss', 'phase': 'reveal'} and s2 == {'bcx': '', 'kind': 'hit', 'phase': 'reveal'} and sk6 == [False, False, True, False, False, False] and p6.evaluate(BSEL) == ['carry', 'carry', 12, 'carry', 'carry'],
              f'的中のとき／ハズレの とき の「▶ 見る」は その結果のボードで（なし なら いつもの 形）・準備中と 消した 飾り（第4.214版の 3こも）は 選べない（{s1}・{s2}・{sk6}）')
        # さいごの「ボードを持つ馬」（第4.214版：12）：的中にも ハズレにも つく・頭と首・後ろ足・しっぽ・前足の 部品・「とじる」は 動かない。この テストは 絵（ios/fx_assets の bcx_hb_*.webp）を 置かないので SVG の 馬（.bchbv）
        #   第4.150版（まさちゃん 2026/11/11 02:36「結果カスタムボードの動き全部無くして！ボードを持つ馬も含めて！」）：いつも 動かない（.bcst）＝下から 出て こない（.bce-carry なし・
        #   いつもの ボードと 同じ 出方）・ぷるぷる しない・しっぽを ふらない・まばたき しない・ボードを 落としそうに ならない（bcHbSlip なし）。前は 控えめ だけ 止まった 形 だった
        CR6 = """() => { const hb = document.querySelector('#fxOv .hb'), c = document.querySelector('#fxOv .close'); if (!hb) return null; const r = c.getBoundingClientRect(), vis = s => [...hb.querySelectorAll(s)].filter(e => e.getClientRects().length).length;
          const an = [...hb.querySelectorAll('.bcx, .rb')].reduce((n, e) => n + e.getAnimations({ subtree: e.classList.contains('bcx') }).length, 0);      // 飾りの 部品（中も）と ボードの 板に ついた 動き
          return { bcx: hb.dataset.bcx || '', cls: hb.className, an: getComputedStyle(hb).animationName, head: vis('.bc-hbh'), legs: vis('.bc-hbl'), tail: vis('.bc-hbt'), imgs: hb.querySelectorAll('img.bchbi').length, close: [Math.round(r.left), Math.round(r.top)],
            moves: an, rbAn: getComputedStyle(hb.querySelector('.rb')).animationName }; }"""
        SLIP6 = "() => { const rb = document.querySelector('#fxOv .hb .rb'); return rb ? rb.getAnimations().filter(a => a.animationName === 'bcHbSlip').length : -1; }"
        p6.evaluate(SHOW6, ['hit', SPEC6]); p6.wait_for_timeout(500); c1 = p6.evaluate(CR6); p6.wait_for_timeout(2400); c1b = p6.evaluate(CR6)
        p6.wait_for_timeout(1800); c1c = p6.evaluate(CR6); sl1 = p6.evaluate(SLIP6)      # 前は 出おわって 1.5秒後に ボードを 落としそうに なった：もう 起きない
        p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(300)
        p6.evaluate(SHOW6, ['miss', MISS6]); p6.wait_for_timeout(1800); c2 = p6.evaluate(CR6); p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(300)
        p6.evaluate("TengelFx.set({ calm: true })")
        p6.evaluate(SHOW6, ['hit', SPEC6]); p6.wait_for_timeout(2600); c3 = p6.evaluate(CR6); p6.wait_for_timeout(2600); c3s = p6.evaluate(SLIP6); c3a = p6.evaluate("getComputedStyle(document.querySelector('#fxOv .hb .rb')).animationName")
        p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(300)
        p6.evaluate("TengelFx.set({ calm: false })")
        check(c1 and c1['bcx'] == 'carry' and 'bcst' in c1['cls'] and 'bce-carry' not in c1['cls'] and not c1['an'].startswith('bcECarry') and 'bcgo' in c1b['cls'] and 'bchbv' in c1b['cls'] and c1b['imgs'] == 5
              and c1b['head'] >= 1 and c1b['legs'] >= 1 and c1b['tail'] >= 1 and c2 and c2['bcx'] == 'carry' and 'bcst' in c2['cls'] and 'bcgo' in c2['cls'] and c1b['close'] == h0['close'] and c2['close'] == h0['close']
              and c3['bcx'] == 'carry' and 'bcst' in c3['cls'] and 'bce-carry' not in c3['cls'],
              f'「ボードを持つ馬」（12）は 的中にも ハズレにも つく・頭と首・後ろ足・しっぽ（絵が ないときは SVG の馬）・「閉じる」は 動かない／第4.150版：いつも 止まった 形（.bcst）＝下から 出て こない（{c1 and c1["cls"]}・{c1b["cls"]}・{c3["cls"]}）')
        check(all(x['moves'] == 0 and x['rbAn'] == 'none' for x in (c1, c1b, c1c, c2, c3)) and sl1 == 0 and c3s == 0 and c3a == 'none' and c1c['close'] == h0['close'],
              f'第4.150版：「ボードを持つ馬」は 動かない（飾りの 部品と ボードの 板に 動きが 1つも ない：出はじめ・出おわり・その1.8秒後・ハズレ・控えめ＝{[x["moves"] for x in (c1, c1b, c1c, c2, c3)]}）・'
              f'ボードを 落としそうに ならない（{sl1}・{c3s}・{c3a}）')
        # 連続的中の 数（第4.113版）・続けて ハズレた 数（第4.121版：絵の ボードの 段）：同じ レースは 1回・的中で 連続的中 +1 と ハズレの 数 0・ハズレで ハズレの 数 +1 と 連続的中 0。
        #   返す 数は その 結果の 連続（的中 → 連続的中・ハズレ → 続けて ハズレた 数）
        sk = [p6.evaluate("(a) => TengelWallet.board.result(a[0], a[1])", a) for a in (['x1', True], ['x1', True], ['x2', True], ['x3', False], ['x4', True], ['x5', False], ['x6', False], ['x6', False], ['x7', True])]
        ski = p6.evaluate("(() => { const i = TengelWallet.board.info(); return [i.streak, i.mstreak]; })()")
        check(sk == [1, 1, 2, 1, 1, 1, 2, 2, 1] and ski == [1, 0], f'第4.121版：連続的中の 数と 続けてハズレた数（的中 +1・ハズレで 0／ハズレ +1・的中で 0・同じレースは 1回・返す 数は その結果の 連続）（{sk}・{ski}）')
        # 第4.121版：絵の ボードの 段は 結果の 連続の 数（spec.streak：src.html が board.result の 数を 渡す）で きまる。的中は 4連勝から 上は 4連勝・ハズレは 4回目から 上は 4回目
        #   第4.214版：7段（1・2・3・4・8・16・24連勝）の 出世馬は 消した → ここは「とじる」の 色を 持つ「馬が運ぶ結果ボード」（hoist：carry1〜4）で 見る
        #   的中エフェクト オフ（静かな ボード）・控えめ でも 同じ 絵（止まった 形）。「とじる」の 場所は 同じ（色だけ その 絵に 合わせる）。絵が 読めない（pen）→ いつもの ボード
        p6.evaluate("TengelWallet.board.select('hoist', 'hit')"); p6.evaluate("TengelWallet.board.select('rain', 'miss')"); p6.wait_for_timeout(300)
        BCP6 = """() => { const hb = document.querySelector('#fxOv .hb'), ov = hb && hb.parentNode, rb = hb && hb.querySelector('.rb'), bg = hb && hb.querySelector('.bcpbg'), c = document.querySelector('#fxOv .close'), r = c && c.getBoundingClientRect();
          return hb ? [hb.dataset.bcx || '', hb.dataset.bcp || '', hb.classList.contains('bcpic'), !!(ov && ov.classList.contains('bcpdone')), !!(bg && bg.naturalWidth), rb ? rb.style.transform.slice(0, 9) : '', hb.classList.contains('bcst'),
            r ? [Math.round(r.left + r.width / 2), Math.round(r.bottom)] : null, (document.getElementById('bcxDyn') || {}).textContent || '',
            (() => { const w = hb.querySelector('.bcpw'), ch = w ? [...w.querySelectorAll('.chrw')] : [];      // 第4.129版：動く 絵のボード
              return { n: ch.length, go: !!(w && w.classList.contains('chrgo')), mo: (w && w.dataset.mo) || '', bg: bg ? (bg.getAttribute('src') || '').split('/').pop() : '',
                an: ch.filter(e => e.getAnimations({ subtree: true }).length).length, oc: w ? w.querySelectorAll('.chroc').length : 0, ot: w ? w.querySelectorAll('.chrot').length : 0,
                ld: !!(w && w.classList.contains('bcpld')), vis: bg ? getComputedStyle(bg).visibility : '',      // 第4.145版：部品が そろって 絵が 出ている（.bcpld が 外れている）
                srcs: w ? [...w.querySelectorAll('img')].map(i => (i.getAttribute('src') || '').split('/').pop()) : [], bad: w ? [...w.querySelectorAll('img')].filter(i => !(i.complete && i.naturalWidth > 0)).length : 0 }; })()] : null; }"""
        stg = []
        for kd, sp_, n_, setv in (('hit', SPEC6, 1, None), ('hit', SPEC6, 3, None), ('big', SPEC6, 5, None), ('hit', SPEC6, 16, None), ('hit', SPEC6, 40, None), ('miss', MISS6, 1, None), ('miss', MISS6, 2, None), ('miss', MISS6, 7, None),
                                  ('hit', SPEC6, 2, {'effects': False}), ('miss', MISS6, 3, {'calm': True})):
            if setv: p6.evaluate("(o) => TengelFx.set(o)", setv)
            p6.evaluate(SHOW6, [kd, dict(sp_, streak=n_)]); p6.wait_for_timeout(3000 if kd == 'big' else 2600); stg.append(p6.evaluate(BCP6)); p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(300)
            if setv: p6.evaluate("(o) => TengelFx.set(o)", {k: (not v) for k, v in setv.items()})
        p6.evaluate("TengelWallet.board.select('pen', 'miss')"); p6.wait_for_timeout(300)
        p6.evaluate(SHOW6, ['miss', dict(MISS6, streak=1)]); p6.wait_for_timeout(2600); stp = p6.evaluate(BCP6); p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(300)
        cl16 = _bcp.design('carry4')['cl'][0]      # 「とじる」の 色を 持つ 絵（第4.214版：出世馬 16連勝 → 馬が運ぶ結果ボード）
        want6 = ['carry1', 'carry3', 'carry4', 'carry4', 'carry4', 'miss1', 'miss1_2', 'miss1_4', 'carry2', 'miss1_3']      # 第4.214版：的中は 4連勝から 上は 同じ 絵
        ok6 = all(x and x[0] == ('rain' if i in (5, 6, 7, 9) else 'hoist') and x[7] == h0['cb'] for i, x in enumerate(stg))   # 「とじる」の まん中と 下の はし（ふちが 太い 絵も ある）
        if BCP_ON:
            ok6 = ok6 and [x[1] for x in stg] == want6 and all(x[2] and x[3] and x[4] and x[5] == 'matrix3d(' for x in stg) and [x[6] for x in stg] == [True] * 10 and cl16 in stg[3][8] and cl16 not in stg[5][8]      # 第4.150版：いつも 止まった 形（.bcst）
        else:
            ok6 = ok6 and all(x[1] == '' and not x[2] and not x[3] for x in stg)
        check(ok6 and stp and stp[0] == 'pen' and stp[1] == '' and not stp[2] and not stp[3] and stp[7] == h0['cb'],
              f'第4.121版：絵のボードの 段は 連続の 数（的中 1→1・3→3・5・16・40→4連勝〜／ハズレ 1・2・7→1・2・4回目）・オフと 控えめは 止まった 形・「閉じる」の 場所は 同じ（馬が運ぶ結果ボードは その 色・ハズレの 絵には つかない）・'
              f'絵が 読めない → いつものボード（{[x and x[:8] for x in stg]}・{stp and stp[:4]}・{h0["cb"]}・{cl16 in stg[3][8]}・{cl16 in stg[5][8]}）')
        # 第4.150版（まさちゃん 2026/11/11 02:36「結果カスタムボードの動き全部無くして！…その代わり、画質あげて！」）：絵の ボードは 動かない＝止まった 絵 1まい（bcp_<デザイン>.webp）と
        #   前の 絵（_fg.webp）だけ。キャラの 入れもの（.chrw）・動かない 物（.chroc・.chrot）・まわりの 光と 雲（canvas.chramb）・動きの CSS（style.bcmCss）は ない。
        #   （第4.129版〜第4.149版は キャラが 動いた：キャラなしの 背景＋キャラの 部品を 重ねて いた）
        mo6 = [x and x[9] for x in stg]
        ALLD6 = [n for _i, _k, st_ in _bcp.ITEMS for _c, n in st_]

        def _need6(n):   # その デザインで アプリが 読む 絵（止まった 絵・前の 絵）
            return _bcp.stage_files(n)
        ex6 = p6.evaluate("() => ({ cv: document.querySelectorAll('canvas.chramb').length, css: document.querySelectorAll('style.bcmCss').length })")
        if BCP_ON:
            okm = all(m['n'] == 0 and not m['go'] and m['mo'] == '' and m['an'] == 0 and m['oc'] == 0 and m['ot'] == 0 and m['bg'] == _bcp.pics(want6[i])[0] for i, m in enumerate(mo6))
            # 絵は 出て いる（背景が 見える・読めない 絵 0）・読む 絵は 止まった 絵と 前の 絵 だけ
            okm = okm and all((not m['ld']) and m['vis'] == 'visible' and m['bad'] == 0 and sorted(m['srcs']) == sorted(_need6(want6[i])) for i, m in enumerate(mo6))
            okm = okm and all(_need6(n) == [f'bcp_{n}_{"b3" if n in _bcp.REDO3 else "b2"}.webp' if _bcp.blank(n) else f'bcp_{n}.webp'] + ([f'bcp_{n}_{"f3" if n in _bcp.FRONT3_OF else "f2"}.webp'] if _bcp.cfg(n).get('fg') else []) for n in ALLD6)      # 第4.153版：ボードの 中を ぬり直した 絵。第4.215版：光の 線・床・ボードに 重なる 光を 直した 絵（うしろ _b2・前の 絵 _f2）。第4.216版：すじ・板の ふち・右上を 描き直した 11デザインは _b3（花束①・④は 前の 絵も _f3）
        else:
            okm = all(m['n'] == 0 and not m['go'] for m in mo6)
        check(okm and stp[9]['n'] == 0 and not stp[9]['go'] and ex6 == {'cv': 0, 'css': 0},
              f'第4.150版：絵のボードは 動かない（キャラの 入れもの 0・動かない 物の 層 0・光と 雲 0・動きの CSS 0）・読む 絵は 止まった 絵と 前の 絵 だけ（{[dict(m, srcs=len(m["srcs"])) for m in mo6]}・{stp[9]}・{ex6}）')
        # アプリに 入れる 絵（bcp_app.py の files）：見本 11＋止まった 絵 44＋前の 絵 31＝86（動く 絵の 部品は 入れない。第4.214版：3こ 消して 108 → 86）。bcx.js が 読む 絵（_picSrcs）と 44デザイン ぜんぶ 同じ・
        #   アプリの データ（window.__BCP）に 動きの データ（mo）は ない
        ps6 = p6.evaluate("(ns) => ns.map(n => TengelBoard._picSrcs(n))", ALLD6)
        so6 = _bcp.stills_out(); fl6 = _bcp.files()
        mo_n = p6.evaluate("() => Object.keys(window.__BCP.d).filter(n => window.__BCP.d[n].mo).length")
        mf6 = {f for n in _bcp.MOTION for f in _bcp.motion_files(n)}
        gone6 = [f for f in fl6 if f.startswith(('bcp_ring', 'bcp_shusse', 'bcp_miss3', 'bcp_t_ring', 'bcp_t_climb', 'bcp_t_cover'))]      # 第4.214版で 消した 3こ の 絵
        gd6 = p6.evaluate("(ns) => ns.filter(n => window.__BCP.d[n]).length + ['ring', 'climb', 'cover'].filter(i => (window.__BCP.items || {})[i]).length", list(_bcp.GONE))
        check(len(ALLD6) == 44 and all(len(a) == len(set(a)) and sorted(a) == sorted(_need6(n)) for n, a in zip(ALLD6, ps6)) and so6 == [] and len(fl6) == len(set(fl6)) == 86
              and sum(1 for f in fl6 if f.endswith(('_f2.webp', '_f3.webp'))) == 31 and sum(1 for f in fl6 if f.endswith('_f3.webp')) == len(_bcp.FRONT3_OF) and sum(1 for f in fl6 if f.startswith('bcp_t_') and f.endswith(('_c.webp', '_d.webp'))) == 11 and all(_bcp.pics(n)[0] in fl6 for n in ALLD6)
              and sum(1 for f in fl6 if f.endswith(('_b2.webp', '_b3.webp'))) == 44 and sum(1 for f in fl6 if f.endswith('_b3.webp')) == len(_bcp.REDO3) == 11 and not [f for f in fl6 if f.endswith(('_bl.webp', '_fg.webp', '_b.webp'))] and not (set(fl6) & mf6) and mo_n == 0
              and gone6 == [] and gd6 == 0 and not (set(ALLD6) & set(_bcp.GONE)),
              f'第4.150版：アプリが 読む 絵は bcx.js と bcp_app.py で 同じ（44デザイン）・入れる 絵 {len(fl6)}（見本 11・止まった 絵 44・前の 絵 31）・動く 絵の 部品（{len(mf6)}枚）は 入れない・動きの データ なし（{mo_n}）・'
              f'第4.214版：消した 3こ の 絵と データは 入っていない（{gone6}・{gd6}）')
        # 先に 読む 絵（prime：「結果を保存」を 押した とき）：つぎの 的中（連続的中＋1）と ハズレ（続けて ハズレた 数＋1）の 部品 ぜんぶ。もう一度 よんでも ふえない・えらび直すと 前の ぶんは はなす
        p6.evaluate("TengelWallet.board.select('bloom', 'hit')"); p6.evaluate("TengelWallet.board.select('rain', 'miss')"); p6.wait_for_timeout(300)
        ski2 = p6.evaluate("(() => { const i = TengelWallet.board.info(); return [i.streak, i.mstreak]; })()")
        nx6 = lambda iid, n: [nm for c, nm in [st_ for i_, _k, st_ in _bcp.ITEMS if i_ == iid][0] if n >= c][-1]
        w1 = p6.evaluate("(() => { TengelBoard.prime(); return TengelBoard._warm(); })()"); w2 = p6.evaluate("(() => { TengelBoard.prime(); return TengelBoard._warm(); })()")
        p6.evaluate("TengelWallet.board.select('toast', 'hit')"); p6.wait_for_timeout(300)
        w3 = p6.evaluate("(() => { TengelBoard.prime(); return TengelBoard._warm(); })()")
        e1 = _need6(nx6('bloom', ski2[0] + 1)) + _need6(nx6('rain', ski2[1] + 1)); e3 = _need6(nx6('toast', ski2[0] + 1)) + _need6(nx6('rain', ski2[1] + 1))
        check(sorted(w1) == sorted(e1) and w2 == w1 and sorted(w3) == sorted(e3) and len(w1) == len(set(w1)) and len(w3) == len(set(w3)) and 2 <= len(e1) <= 4 and not (set(w1 + w3) & mf6),
              f'先に 読む 絵は 次の 的中と ハズレの 絵（第4.150版：止まった 絵と 前の 絵 だけ：花束 {len(_need6(nx6("bloom", ski2[0] + 1)))}枚＋二人でしょんぼり {len(_need6(nx6("rain", ski2[1] + 1)))}枚）・もう一度 よんでも 同じ・選び直すと 入れかわる（{len(w1)}・{len(w2)}・{len(w3)}）')
        # 前の 版の 台帳（1つの 選択 sel）：その とき 的中にも ハズレにも ついて いた ので 両方へ・消した 飾り（1〜21）は まだ 選んで いない と 同じ
        p6.evaluate("""(async () => { const w = await TengelLocal.getMeta('wallet'); w.board = { reads: 146, sel: 'carry', streak: 3, res: [] }; await TengelLocal.putMeta(w); })()""")
        reopen6()
        lg1 = p6.evaluate(BSEL)
        p6.evaluate("""(async () => { const w = await TengelLocal.getMeta('wallet'); w.board = { reads: 146, sel: 'orbit', streak: 0, res: [] }; await TengelLocal.putMeta(w); })()""")
        reopen6()
        lg2 = p6.evaluate(BSEL)
        p6.evaluate(SHOW6, ['hit', SPEC6]); p6.wait_for_timeout(2600); h1 = p6.evaluate(HB6); p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(300)
        check(lg1 == ['carry', 'carry', 12, 'carry', 'carry'] and lg2 == ['', '', 12, '', ''] and h1['bcx'] == '',
              f'前の 版の 台帳：「ボードを持つ馬」を選んで いた → 的中・ハズレの 両方に・消した 飾り（ボードを一周 など）→ なし（{lg1}・{lg2}）')
        # 第4.214版：消した 3こ（ring・climb・cover）を 付けて いた 人 → いま 解放して いる 中で その 所に 使える はじめの 飾り（的中＝馬達の祝杯・ハズレ＝二人でしょんぼり）。
        #   まだ ハズレの 絵を 解放して いない（30レース＝5こ）→ ハズレは なし（つぎに 解放した ハズレの 飾りを そのまま 使う）。設定の カード・結果の ボードも その 形
        gl = []
        for rd_, sh_, sm_ in ((146, 'ring', 'cover'), (146, 'climb', 'cover'), (30, 'climb', 'cover'), (146, 'ring', 'none')):
            p6.evaluate("""(async (a) => { const w = await TengelLocal.getMeta('wallet'); w.board = Object.assign({}, w.board, { reads: a[0], selHit: a[1], selMiss: a[2], streak: 0, mstreak: 0, res: [] }); delete w.board.sel; await TengelLocal.putMeta(w); })""", [rd_, sh_, sm_])
            reopen6(); gl.append(p6.evaluate(BSEL))
        p6.click('.tabbar button[data-tab=set]'); p6.wait_for_timeout(500)
        p6.evaluate("""(async () => { const w = await TengelLocal.getMeta('wallet'); w.board = Object.assign({}, w.board, { reads: 146, selHit: 'ring', selMiss: 'cover' }); await TengelLocal.putMeta(w); })()""")
        reopen6(); p6.click('.tabbar button[data-tab=set]'); p6.wait_for_timeout(500)
        big = p6.evaluate(BCI)
        p6.evaluate(SHOW6, ['hit', dict(SPEC6, streak=1)]); p6.wait_for_timeout(2600); gh = p6.evaluate(HB6); p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(300)
        p6.evaluate(SHOW6, ['miss', dict(MISS6, streak=1)]); p6.wait_for_timeout(1800); gm = p6.evaluate(HB6); p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(300)
        check(gl == [['toast', 'rain', 12, 'toast', 'rain'], ['toast', 'rain', 12, 'toast', 'rain'], ['toast', '', 5, 'toast', ''], ['toast', 'none', 12, 'toast', '']]
              and big['slots'] == ['hit:馬達の祝杯', 'miss:二人でしょんぼり'] and big['on'] == ['toast', 'rain'] and gh and gh['bcx'] == 'toast' and gm and gm['bcx'] == 'rain',
              f'第4.214版：消した 3こ を 付けて いた 人 → 的中は「馬達の祝杯」・ハズレは「二人でしょんぼり」（まだ ハズレの 絵が ないときは なし・「なし」は そのまま）・設定の カードと 結果のボードも その 形（{gl}・{big["slots"]}・{gh and gh["bcx"]}・{gm and gm["bcx"]}）')
        p6.evaluate("""(async () => { const w = await TengelLocal.getMeta('wallet'); w.board = Object.assign({}, w.board, { reads: 146, selHit: '', selMiss: '' }); await TengelLocal.putMeta(w); })()""")
        reopen6()
        # 返金 → 使えなくなる（飾りなし）・購入を復元 → もどる
        p6.evaluate("TengelWallet.board.select('carry', 'hit')"); p6.wait_for_timeout(200)
        p6.evaluate("window.__nativeEvent('iap', { id: '7001', originalId: 'o7001', product: 'jp.tengel.app.boardcustom', kind: 'unlock', date: new Date().toISOString(), revoked: true, revokedAt: new Date().toISOString() })"); p6.wait_for_timeout(700)
        p6.evaluate(SHOW6, ['hit', SPEC6]); p6.wait_for_timeout(2600); h1 = p6.evaluate(HB6); p6.evaluate('TengelFx.close()'); p6.wait_for_timeout(300)
        check(not p6.evaluate("TengelWallet.board.info().owned") and h1['bcx'] == '' and '返金' in p6.locator('#toast').inner_text() and p6.locator('#setBoard [data-bcact=buy]').count() == 1, f'返金 → 使えなくなる（飾りなし・カードは また「買う」）（{p6.locator("#toast").inner_text()}）')
        p6.evaluate("window.__iap.current = [{ id: '7002', originalId: 'o7001', product: 'jp.tengel.app.boardcustom', kind: 'unlock', date: new Date().toISOString(), revoked: false }]; 0")
        p6.locator('#rsBtn').click(); p6.wait_for_timeout(900)      # 第4.285版：購入を復元は 上の 1か所
        check(p6.evaluate("TengelWallet.board.info().owned") and '戻したよ' in p6.locator('#toast').inner_text() and p6.evaluate(BSEL) == ['carry', '', 12, 'carry', ''], f'購入を復元 → 戻る（この端末の 進み具合と 選んだ ものは そのまま）（{p6.locator("#toast").inner_text()}）')
        p6.screenshot(path=os.path.join(W, 't4', 'native_board_custom.png'), full_page=False)
        ctx6.close()
        # ---- 第4.92版：壁紙パック（買い切り 1,500円・非消耗型 jp.tengel.app.wallpack1）：着せ替えの いちばん上の 組・買う／購入を復元・読み込み 5レースごとに 1枚ずつ 解放・
        #      帯の 壁紙の ミッションに 数える・返金で 使えなくなる・復元で もどる ----
        m7 = {}

        def marker7(source, q):
            op, key = q.get('op'), q.get('key')
            if op == 'set': m7[key] = q.get('value', '1'); return {'ok': True}
            if op == 'del': m7.pop(key, None); return {'ok': True}
            v = m7.get(key); return {'ok': True, 'has': v is not None, 'value': v}
        ctx7 = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP'); ctx7.add_init_script(FAKE)
        ctx7.expose_binding('__saveBackup', lambda s, t: None); ctx7.expose_binding('__marker', marker7)
        p7 = ctx7.new_page(); p7.on('pageerror', lambda e: errs.append('PACK ' + str(e)))
        p7.goto(APPURL); p7.wait_for_timeout(1500); gate(p7); p7.wait_for_timeout(700)
        p7.click('.tabbar button[data-tab=set]'); p7.wait_for_timeout(600)
        PKI = """() => { const c = document.querySelector('#setKisekae'); if (!c) return null; const gs = [...c.querySelectorAll('h3.ksg')].map(h => h.firstChild.textContent); const box = c.querySelector('.kspk:not(.ksul)');
          const pk = TengelKisekae.pack(); const tiles = pk.ids.map(id => c.querySelector(`.kst[data-ks="${id}"]`)).filter(Boolean);
          return { first: gs[0] || '', second: gs[1] || '', buy: (c.querySelector('.kspk [data-ksact=pkbuy]') || {}).innerText || '', bun: (c.querySelector('.kspk [data-ksact=bundle]') || {}).innerText || '', restore: !!c.querySelector('.kspk [data-ksact=pkrestore]'),
            box: box ? box.innerText : '', ids: pk.ids, order: pk.order, tiles: tiles.length, locks: tiles.filter(t => t.querySelector('.kslock')).map(t => t.querySelector('.kslock').innerText),
            owned: pk.owned, n: pk.n, reads: pk.reads }; }"""
        k0 = p7.evaluate(PKI)
        check(bool(k0) and k0['first'] == 'ウルトラパック' and k0['second'] == '壁紙パック' and k0['buy'] == '¥1,500で買う' and k0['bun'] == '¥2,200で買う' and not k0['restore'] and k0['tiles'] == len(k0['ids']) >= 1 and all('壁紙パック' in x for x in k0['locks']) and len(k0['locks']) == len(k0['ids'])
              and k0['order'][:2] == ['pirate', 'course'] and k0['order'][-1] == 'future' and len(k0['order']) == 10 and 'tanabata' not in k0['order'] and not k0['owned'],
              f'第4.92版：着せ替えの 上に「壁紙パック」の 組（第4.280版：一番上は ウルトラパック・その 次・¥1,500で買う・第4.114版：お得パック ¥2,200で買う・第4.285版：購入を復元は 上の 1か所・カギの 壁紙 {k0 and k0["tiles"]}枚・解放の 順は 海賊 → 競馬場 → … → 近未来都市 の10枚：第4.147版で 七夕を 外した）（{k0 and {k: k0[k] for k in ("first", "second", "buy", "bun", "tiles", "ids")}}）')
        check(not p7.evaluate("TengelKisekae.usable('pirate')") and p7.evaluate("TengelKisekae.usable('default')"), '買う 前は 壁紙パックの壁紙は 使えない（ポイントでも 解放できない）')
        p7.locator('#setKisekae .kst[data-ks=pirate]').click(); p7.wait_for_timeout(400)
        check(p7.locator('#setKisekae .kst.cf[data-ks=pirate] [data-ksact=pkbuy]').count() == 1, 'カギの 壁紙を 押すとその 下に「¥1,500で買う」')
        p7.evaluate("window.__iap.buy['jp.tengel.app.wallpack1'] = () => ({ ok: true, state: 'ok', tx: { id: '8001', originalId: 'o8001', product: 'jp.tengel.app.wallpack1', kind: 'unlock', date: new Date().toISOString(), revoked: false } }); window.__bridge = []; 0")
        p7.locator('#setKisekae .kst.cf [data-ksact=pkbuy]').click(); p7.wait_for_timeout(900)
        fin7 = [x for x in p7.evaluate('window.__bridge') if x['name'] == 'iap' and x['payload']['op'] == 'finish']
        k1 = p7.evaluate(PKI)
        check(k1['owned'] and k1['n'] == 0 and p7.evaluate('TengelWallet.total()') == 8000 and len(fin7) == 1 and fin7[0]['payload']['id'] == '8001' and '買ったよ' in p7.locator('#toast').inner_text()
              and '解放 0/10' in k1['box'] and 'あと5レース' in k1['box'] and not k1['buy'] and not k1['bun'] and k1['locks'][0] == '🔒 あと5レース' and not p7.evaluate("TengelWallet.bundle.offer()") and p7.locator('#setBoard [data-bcact=bundle]').count() == 0 and p7.locator('#setBoard [data-bcact=buy]').inner_text() == '¥1,500で買う',
              f'¥1,500で買う → 持っている（ポイントは8,000Pのまま）・取引を 終わらせる・箱は 進み具合（解放 0/10・次の「海賊」まであと5レース）・お得パックは 消えて 結果ボードカスタムの 単品だけ（{k1["box"]!r}）')
        p7.locator('#setKisekae .kst[data-ks=pirate]').click(); p7.wait_for_timeout(300)
        check('あと5レース' in p7.locator('#toast').inner_text(), f'買った あと・解放 前に 押す → あと 何レースか（{p7.locator("#toast").inner_text()}）')
        RD7 = "(r) => TengelWallet.readCharge({ form: { date: '2026-10-21', venue: '大井', r: r }, ocr: {} })"
        for r in range(1, 5): p7.evaluate(RD7, r)
        p7.wait_for_timeout(200)
        check(p7.evaluate("TengelKisekae.pack().reads") == 4 and p7.evaluate("TengelKisekae.pack().n") == 0 and not p7.evaluate("TengelKisekae.usable('pirate')"), '4レース読み込む → まだ解放 なし')
        p7.evaluate("() => { const d = document.createElement('div'); d.id = 'bcNote'; d.style.cssText = 'position:fixed;left:50%;top:14px;width:240px;height:52px;transform:translateX(-50%)'; document.body.appendChild(d); }")      # 第4.168版：結果ボードの お知らせが 先に 出て いる 形（にせもの）
        p7.evaluate(RD7, 5); p7.wait_for_timeout(500)
        st7 = p7.evaluate("() => { const k = document.getElementById('ksNote'), b = document.getElementById('bcNote'); if (!k || !b) return null; const a = b.getBoundingClientRect(), c = k.getBoundingClientRect(); b.remove(); return [a.bottom, c.top, k.style.top]; }")
        check(st7 is not None and st7[1] >= st7[0] + 6 and st7[2] == '74px', f'第4.168版：結果ボードの お知らせが 出ている ときは、壁紙パックの お知らせは その 下（{st7}）＝字が 重ならない')
        t7 = p7.locator('#ksNote').inner_text() if p7.locator('#ksNote').count() else ''
        check(p7.evaluate("TengelKisekae.pack().n") == 1 and p7.evaluate("TengelKisekae.usable('pirate')") and '「海賊」' in t7 and p7.locator('#ksNote [data-ksnote=pirate]').count() == 1 and p7.evaluate("TengelPoints.wallCount(TengelWallet.events(), TengelWallet.pack.info().n)") == 1,
              f'5レース目 → 1枚目「海賊」が解放（画面の 上に 小さな 絵と「着せ替える」の お知らせ・帯の ミッションの枚数 1）（{t7!r}）')
        p7.locator('#ksNote [data-ksnote=pirate]').click(); p7.wait_for_timeout(1500)
        check(p7.evaluate("TengelKisekae.current()") == 'pirate' and p7.locator('#ksNote').count() == 0, 'お知らせの「着せ替える」→ すぐ「海賊」に 着せ替わる')
        p7.evaluate("TengelKisekae.apply('default')"); p7.wait_for_timeout(600)
        rr7 = p7.evaluate(RD7, 5)
        check(not rr7['charged'] and p7.evaluate("TengelKisekae.pack().reads") == 5, '同じレースの読み直し（0P）は 数えない')
        rw7 = p7.evaluate("() => TengelWallet.readCharge({ form: { date: '2026-10-21', venue: '大井', r: 9 }, ocr: {}, w5: { date: '2026-10-21', n: 1 } })")
        check(rw7['charged'] and p7.evaluate("TengelKisekae.pack().reads") == 5 and p7.evaluate('TengelWallet.total()') == 8000 - 1000 * 6, '第4.212版：5連の 入力の 中の 読み込み（1,000P：第4.261版）は 壁紙パックの 数に 数えない（今まで どおり）')
        p7.locator('#setKisekae .kst[data-ks=pirate]').click(); p7.wait_for_timeout(1500)
        check(p7.evaluate("TengelKisekae.current()") == 'pirate' and p7.evaluate("document.documentElement.dataset.ks") == 'pirate' and p7.evaluate("!!document.querySelector('#ksBnr .prw')"), '解放した「海賊」に 着せ替えられる（上の 絵も）')
        # 35レース（7枚）＋ ポイントで 1枚 ＝ 8枚 → シルバー帯（5枚）の ミッションが 受け取れる・ゴールド帯（10枚）は まだ（第4.147版：帯は 5・10・16枚・第4.160版：5・10・15枚）
        p7.evaluate("""(async () => { const w = await TengelLocal.getMeta('wallet'); w.pack.reads = 35; w.events.push({ id: 'unlock-theme:gold', kind: 'unlock', bucket: '', amount: -2000, at: new Date().toISOString(), use: { paid_sub: 0, paid_pack: 0, free: 2000 }, what: 'theme:gold', device: 'x' }); await TengelLocal.putMeta(w); })()""")
        for _ in range(3):
            p7.goto(APPURL); p7.wait_for_timeout(900); gate(p7)
            try:
                p7.wait_for_selector('.tabbar button[data-tab=set]', timeout=15000); p7.wait_for_timeout(1000); break
            except Exception:
                pass
        wm7 = p7.evaluate("(() => { const w = TengelWallet; return TengelPoints.wallMissions(TengelPoints.wallCount(w.events(), w.pack.info().n), w.events()).map(m => [m.n, m.claimable]); })()")
        check(p7.evaluate("TengelKisekae.pack().n") == 7 and wm7[0] == [5, True] and wm7[1] == [10, False] and wm7[2] == [15, False], f'壁紙パックの7枚 ＋ ポイントの 1枚 ＝ 8枚 → シルバー帯（5枚）の 壁紙が ミッションで 受け取れる・ゴールド帯（10枚）は まだ（{wm7}）')
        # 第4.147版：前の 版で 55レース 読み込んで 11枚 解放して いた 人（七夕が さいごの 1枚）→ 10枚 ぜんぶ 解放の まま（数は 10・つぎは ない・七夕は 使えない）
        p7.evaluate("""(async () => { const w = await TengelLocal.getMeta('wallet'); w.pack.reads = 55; await TengelLocal.putMeta(w); })()""")
        for _ in range(3):
            p7.goto(APPURL); p7.wait_for_timeout(900); gate(p7)
            try:
                p7.wait_for_selector('.tabbar button[data-tab=set]', timeout=15000); p7.wait_for_timeout(1000); break
            except Exception:
                pass
        p7.click('.tabbar button[data-tab=set]'); p7.wait_for_timeout(500)
        k55 = p7.evaluate(PKI)
        check(k55['n'] == 10 and k55['reads'] == 55 and '解放 10/10' in k55['box'] and not k55['locks'] and p7.evaluate("TengelKisekae.usable('future')") and not p7.evaluate("TengelKisekae.usable('tanabata')")
              and p7.evaluate("TengelWallet.pack.info().next") is None and p7.evaluate("TengelPoints.wallCount(TengelWallet.events(), TengelWallet.pack.info().n)") == 11,
              f'第4.147版：55レース読み込んで いた 人 → 10枚全部解放（解放 10/10・カギなし・次は ない・七夕は もう ない）・帯の 枚数は 10＋ポイントの 1枚 ＝ 11（{k55["box"]!r}）')
        p7.evaluate("""(async () => { const w = await TengelLocal.getMeta('wallet'); w.pack.reads = 35; await TengelLocal.putMeta(w); })()""")
        for _ in range(3):
            p7.goto(APPURL); p7.wait_for_timeout(900); gate(p7)
            try:
                p7.wait_for_selector('.tabbar button[data-tab=set]', timeout=15000); p7.wait_for_timeout(1000); break
            except Exception:
                pass
        # 返金 → 使えなくなる（いつもの に もどる）・購入を復元 → もどる（この 端末の 進み具合は そのまま）
        p7.evaluate("window.__nativeEvent('iap', { id: '8001', originalId: 'o8001', product: 'jp.tengel.app.wallpack1', kind: 'unlock', date: new Date().toISOString(), revoked: true, revokedAt: new Date().toISOString() })"); p7.wait_for_timeout(900)
        check(not p7.evaluate("TengelKisekae.pack().owned") and not p7.evaluate("TengelKisekae.usable('pirate')") and p7.evaluate("TengelKisekae.current()") == 'default' and '返金' in p7.locator('#toast').inner_text(),
              f'返金 → 壁紙パックの壁紙は 使えなくなる（いつもの に戻る）（{p7.locator("#toast").inner_text()}）')
        p7.click('.tabbar button[data-tab=set]'); p7.wait_for_timeout(500)
        p7.evaluate("window.__iap.current = [{ id: '8002', originalId: 'o8001', product: 'jp.tengel.app.wallpack1', kind: 'unlock', date: new Date().toISOString(), revoked: false }]; 0")
        p7.locator('#rsBtn').click(); p7.wait_for_timeout(900)      # 第4.285版：購入を復元は 上の 1か所
        check(p7.evaluate("TengelKisekae.pack().owned") and p7.evaluate("TengelKisekae.pack().n") == 7 and '戻したよ' in p7.locator('#toast').inner_text(), f'購入を復元 → 戻る（解放 7枚 のまま）（{p7.locator("#toast").inner_text()}）')
        p7.screenshot(path=os.path.join(W, 't4', 'native_wall_pack.png'), full_page=False)
        ctx7.close()
        # ---- 第4.147版（まさちゃん 2026/11/10 22:12「壁紙 ホワイトデー・バレンタインデー・ハロウィン・正月・クリスマス・雪・紅葉・桜・海 これら全部消して！ミッションも減った分調整して！」「七夕も消して！」）：
        #      外した 壁紙を 前の 版で 解放して いた 人が 新しい 版を 開いた とき（points.js の GONE_THEMES・goneUnlocks → points_ui.js の goneBack・kisekae.js）----
        #   ・ポイントで 解放して いた → 使った ポイントが 返る（獲得ポイント・1つの 壁紙に 1回 だけ＝台帳の back-theme:<名前>）・チケットで 解放して いた（0P）→ チケットが 1枚 返る
        #   ・使って いた 壁紙は「いつもの」に もどる（端末と 設定の DB も 覚え直す）・枚数（帯の ミッション・壁紙の 枚数の ミッション）には 数えない・のこった 壁紙は そのまま
        #   ・前の 版で 受け取った 帯（mission-wall-8・unlock-theme:silver）は 受け取りずみ の まま（もう一度は 受け取れない）
        #   ・上限（999,999P）を こえる ぶんは あずかる・チケットを 返せない とき（トレーニングセンターの 記録が ない）は しるしを 書かずに つぎに 開いた とき
        mW = {}

        def markerW(source, q):
            op, key = q.get('op'), q.get('key')
            if op == 'set': mW[key] = q.get('value', '1'); return {'ok': True}
            if op == 'del': mW.pop(key, None); return {'ok': True}
            v = mW.get(key); return {'ok': True, 'has': v is not None, 'value': v}
        ctxW = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP'); ctxW.add_init_script(FAKE)
        ctxW.expose_binding('__saveBackup', lambda s, t: None); ctxW.expose_binding('__marker', markerW)
        pW = ctxW.new_page(); pW.on('pageerror', lambda e: errs.append('GONE ' + str(e)))

        def reopenW(wait_back=None):
            ks0 = '?'
            for _ in range(3):
                pW.goto(APPURL); ks0 = pW.evaluate("document.documentElement.dataset.ks || null"); pW.wait_for_timeout(800); gate(pW)      # ks0＝開いた 瞬間の テーマ
                try:
                    pW.wait_for_selector('.tabbar button[data-tab=set]', timeout=15000); break
                except Exception as e:
                    print('   （開き直し もう一度：', str(e)[:80], '）')
            if wait_back:
                try:
                    pW.wait_for_function("(id) => TengelWallet.events().some(e => e.id === id)", arg=wait_back, timeout=10000)
                except Exception:
                    pass
                pW.wait_for_timeout(500)
            else:
                pW.wait_for_timeout(2600)      # 返す ものが ない とき：返す 所（開いて 0.6秒＋はじめの 画面が 消える まで）が 動きおわる まで 待つ
            return ks0
        GINJ = """(async (o) => { const w = await TengelLocal.getMeta('wallet'); const at = new Date().toISOString();
          const un = (t, amt) => ({ id: 'unlock-theme:' + t, kind: 'unlock', bucket: '', amount: -amt, at, use: { paid_sub: 0, paid_pack: 0, free: amt }, what: 'theme:' + t, device: 'x' });
          const ms = (id, amt, what) => ({ id, kind: 'mission', bucket: 'free', amount: amt, at, what });
          for (const e of o.ev) w.events.push(e[0] === 'un' ? un(e[1], e[2]) : ms(e[1], e[2], e[3]));
          await TengelLocal.putMeta(w);
          if (o.ks) { localStorage.setItem('tengel.kisekae', o.ks); await TengelLocal.putSetting('kisekae', { id: o.ks }); }
          if (o.tc !== undefined) { if (o.tc === null) localStorage.removeItem('tengel.tc'); else localStorage.setItem('tengel.tc', JSON.stringify({ v: 1, tickets: o.tc })); }
          return w.events.length; })"""
        GST = """(async () => { const W = TengelWallet, ev = W.events(); const s = await TengelLocal.getSetting('kisekae').catch(() => null); const t = document.querySelector('#toast');
          return { total: W.total(), free: W.balance().free, back: ev.filter(e => /^back-theme:/.test(e.id)).map(e => [e.id, e.kind, e.bucket, e.amount, e.held || 0, e.what]), hold: W.hold().free, tk: window.TCInfo ? TCInfo.tickets() : -1,
            toast: !t || t.hidden ? '' : t.innerText, cur: TengelKisekae.current(), ks: document.documentElement.dataset.ks || null, ls: localStorage.getItem('tengel.kisekae'), db: s && s.id, count: TengelKisekae.count(),
            wall: TengelPoints.wallMissions(TengelPoints.wallCount(ev, W.pack.info().n), ev).map(m => [m.id, m.n, m.done, m.claimed, m.claimable]), n: ev.length, countAll: TengelPoints.wallCountAll(ev, W.pack.info().n) }; })()"""
        pW.goto(APPURL); pW.wait_for_timeout(1500); gate(pW); pW.wait_for_timeout(900)
        g0 = pW.evaluate(GST)
        check(g0['total'] == 8000 and not g0['back'] and g0['n'] == 1 and g0['cur'] == 'default', f'外した壁紙を 解放していない 人：開いても 何も 返さない（初回プレゼントの8,000P だけ）（{g0["total"]}・{g0["n"]}件）')
        # 1) 前の 版の 台帳：8レースの ミッション（ここでは 10,000P に して おく）・桜 1,000P・クリスマス 4,000P・ハロウィン（チケットで 解放＝0P）・ぷりけつのお馬 2,000P（のこる 壁紙）・
        #    シルバー帯を 前の id（mission-wall-8）で 受け取りずみ・使用中は ネオン・チケットは 2枚
        #    第4.160版（まさちゃん 2026/11/12 14:31「壁紙のネオン消して！」）：ネオン 3,000P も 解放して いて、使用中は ネオン
        pW.evaluate(GINJ, {'ev': [['ms', 'mission-rec-8', 10000, '8レース記録'], ['un', 'sakura', 1000], ['un', 'xmas', 4000], ['un', 'halloween', 0], ['un', 'neon', 3000], ['un', 'gold', 2000], ['ms', 'mission-wall-8', 0, 'シルバー帯の壁紙'], ['un', 'silver', 0]], 'ks': 'neon', 'tc': 2})
        ksw0 = reopenW('back-theme:neon')
        g1 = pW.evaluate(GST)
        check(g1['total'] == 8000 + 10000 - 1000 - 4000 - 3000 - 2000 + 8000 and g1['free'] == g1['total'] and g1['hold'] == 0
              and g1['back'] == [['back-theme:sakura', 'mission', 'free', 1000, 0, 'なくなった壁紙「桜」のポイントを返した'], ['back-theme:xmas', 'mission', 'free', 4000, 0, 'なくなった壁紙「クリスマス」のポイントを返した'], ['back-theme:halloween', 'mission', 'free', 0, 0, 'なくなった壁紙「ハロウィン」のチケットを返した'],
                                 ['back-theme:neon', 'mission', 'free', 3000, 0, 'なくなった壁紙「ネオン」のポイントを返した']]
              and g1['toast'] == 'なくなった壁紙（桜・クリスマス・ハロウィン・ネオン）の8,000Pとチケット 1枚を返したよ',
              f'第4.147版・第4.160版：桜（1,000P）・クリスマス（4,000P）・ネオン（3,000P）の ポイントが 返る（獲得ポイント +8,000P・合計 {g1["total"]:,}P）・ハロウィンは 0Pの印 だけ・お知らせ（{g1["toast"]!r}）')
        check(g1['tk'] == 3, f'チケットで解放して いた ハロウィン → チケットが 1枚 返る（2 → {g1["tk"]}枚）')
        check(ksw0 is None and g1['cur'] == 'default' and g1['ks'] is None and g1['ls'] == 'default' and g1['db'] == 'default' and pW.locator('#ksBnr').evaluate('e => e.hidden'),
              f'使っていた ネオン → 開いた 瞬間から「いつもの」（端末の 覚え {g1["ls"]}・設定の DB {g1["db"]} も「いつもの」に 覚え直す）')
        check(g1['count'] == 1 and g1['countAll'] == 2 and g1['wall'] == [['mission-wall-silver', 5, False, True, False], ['mission-wall-golden', 10, False, False, False], ['mission-wall-tengel', 15, False, False, False]]
              and pW.evaluate("TengelKisekae.usable('gold')") and pW.evaluate("TengelKisekae.usable('silver')") and not pW.evaluate("TengelKisekae.usable('sakura')") and not pW.evaluate("TengelKisekae.usable('neon')"),
              f'枚数：外した 4枚は 数えない（残りは ぷりけつのお馬の 1枚・帯も 数えると 2枚）・前の 版で 受け取った シルバー帯は 受け取り済み のまま（もう一度は 受け取れない）・残った 壁紙は 使える（{g1["wall"][0]}）')
        pW.click('.tabbar button[data-tab=set]'); pW.wait_for_timeout(500)
        pW.locator('#setPoints [data-pt=show][data-v=hist]').click(); pW.wait_for_timeout(300)
        hW = pW.locator('#setPoints .pthist').inner_text(); kW = pW.locator('#setKisekae').inner_text()
        check('解放：壁紙「ネオン」（なくなった壁紙）' in hW and 'なくなった壁紙「ネオン」のポイントを返した' in hW and '+3,000P' in hW and '壁紙 neon' not in hW,
              'ポイントの 履歴（第4.160版）：ネオンの 解放は「壁紙「ネオン」（なくなった壁紙）」・返した行は「なくなった壁紙「ネオン」のポイントを返した +3,000P」')
        check('解放：壁紙「桜」（なくなった壁紙）' in hW and '解放：壁紙「クリスマス」（なくなった壁紙）' in hW and 'なくなった壁紙「桜」のポイントを返した' in hW and 'なくなった壁紙「クリスマス」のポイントを返した' in hW and 'なくなった壁紙「ハロウィン」のチケットを返した' in hW
              and 'ミッション：なくなった壁紙' not in hW and '+1,000P' in hW and '+4,000P' in hW and '解放：壁紙「ぷりけつのお馬」' in hW and '壁紙 sakura' not in hW,
              'ポイントの 履歴：前の 解放は「壁紙「桜」（なくなった壁紙）」・返した行は「なくなった壁紙「桜」のポイントを返した +1,000P」（「ミッション：」は 付けない）')
        check(pW.evaluate('TengelKisekae.count()') == 1 and '解放した壁紙' not in kW and '今のテーマ' not in kW and '桜' not in kW and 'クリスマス' not in kW and 'ネオン' not in kW and pW.locator('#setKisekae .kst.on').get_attribute('data-ks') == 'default' and pW.locator('#setKisekae .kst[data-ks=gold] .kslock').count() == 0 and pW.locator('#setKisekae .kst[data-ks=silver] .kslock').count() == 0,
              '着せ替えの カード：解放した壁紙 1枚（第4.284版：上の 説明文は 出さない）・外した壁紙は ない・「いつもの」が 使用中・ぷりけつのお馬と シルバー帯は カギなし')
        pW.screenshot(path=os.path.join(W, 't4', 'native_wall_gone.png'), full_page=False)
        reopenW()
        g2 = pW.evaluate(GST)
        check(g2['total'] == g1['total'] and g2['n'] == g1['n'] and g2['back'] == g1['back'] and g2['tk'] == 3 and 'なくなった壁紙' not in g2['toast'] and pW.evaluate("TengelWallet.goneBack()") is None and pW.evaluate("TengelWallet.total()") == g1['total'],
              f'もう一度開いても 2回は 返さない（合計 {g2["total"]:,}P・チケット {g2["tk"]}枚・台帳 {g2["n"]}件 のまま・自分で よんでも 何も しない）')
        # 2) 上限の 近く（あきが 499P）で ホワイトデー（4,000P）を 返す → 入る ぶん だけ 入れて、のこりは あずかる（2回は 返さない）。使用中は のこった 壁紙（ぷりけつのお馬）→ そのまま
        pW.evaluate(GINJ, {'ev': [['un', 'whiteday', 4000], ['ms', 'mission-rec-15', 987500, '15レース記録']], 'ks': 'gold'})      # 第4.261版：初回が 8,000P に なった ので 90,500 → 87,500P・第4.321版：上限 9999,999P → 987,500P（16,000 − 4,000 ＋ 987,500 ＝ 999,500P ＝ あき 499P）
        reopenW('back-theme:whiteday')
        g3 = pW.evaluate(GST)
        check(g3['total'] == 999999 and g3['hold'] == 3501 and ['back-theme:whiteday', 'mission', 'free', 499, 3501, 'なくなった壁紙「ホワイトデー」のポイントを返した'] in g3['back'] and pW.evaluate("TengelWallet.avail()") == 999999
              and g3['toast'] == 'なくなった壁紙（ホワイトデー）の4,000Pを返したよ（上限999,999Pなので、うち3,501Pは預かったよ。ミッションの窓で補充できるよ）',
              f'上限（999,999P）の 近く：499P だけ 入って 3,501P は預かりポイントに（{g3["toast"]!r}）')
        check(g3['cur'] == 'gold' and g3['ks'] == 'gold' and g3['ls'] == 'gold' and g3['db'] == 'gold', f'残った 壁紙（ぷりけつのお馬）を 使っていた 人はそのまま（{g3["cur"]}）')
        reopenW()
        g4 = pW.evaluate(GST)
        check(g4['total'] == 999999 and g4['hold'] == 3501 and g4['n'] == g3['n'] and 'なくなった壁紙' not in g4['toast'], f'預かった ぶんも「返した」に数える（もう一度開いても 2回は 返さない：合計 {g4["total"]:,}P・預かり {g4["hold"]:,}P）')
        r5 = pW.evaluate("(async () => { const ok = await TengelWallet.unlock('theme:news', 2000); const moved = await TengelWallet.refill(); return { ok, moved, total: TengelWallet.total(), hold: TengelWallet.hold().free, rel: TengelWallet.events().filter(e => /^rel-back-theme:/.test(e.id)).map(e => [e.id, e.amount, e.bucket]) }; })()")
        check(r5['ok'] and r5['moved'] == 2000 and r5['total'] == 999999 and r5['hold'] == 1501 and r5['rel'] == [['rel-back-theme:whiteday-1', 2000, 'free']], f'使って あきが できたら、預かった 分を 補充できる（2,000P使う → 2,000P 補充・預かり残り 1,501P）（{r5}）')
        # 3) チケットで 解放して いた バレンタイン（0P）・トレーニングセンターの 記録が ない（チケットを 返せない）→ しるしを 書かない → 記録が できたら つぎに 開いた ときに 返る。
        #    壁紙パックの 七夕を 使って いた → 「いつもの」に もどる（七夕は 台帳に できごとが ない ので 返す ものは ない）
        pW.evaluate(GINJ, {'ev': [['un', 'valentine', 0]], 'ks': 'tanabata', 'tc': None})
        reopenW()
        g5 = pW.evaluate(GST)
        check(not any(x[0] == 'back-theme:valentine' for x in g5['back']) and g5['tk'] == 0 and 'なくなった壁紙' not in g5['toast'] and g5['total'] == r5['total'],
              f'チケットを 返せないとき（トレーニングセンターの 記録が ない）：印を 書かない・ポイントも 変わらない（チケット {g5["tk"]}枚）')
        check(g5['cur'] == 'default' and g5['ks'] is None and g5['ls'] == 'default' and g5['db'] == 'default' and not pW.evaluate("TengelKisekae.usable('tanabata')"), f'壁紙パックの 七夕を 使っていた → 「いつもの」に 戻る（{g5["ls"]}・{g5["db"]}）')
        pW.evaluate("localStorage.setItem('tengel.tc', JSON.stringify({ v: 1, tickets: 0 }))")
        reopenW('back-theme:valentine')
        g6 = pW.evaluate(GST)
        check(['back-theme:valentine', 'mission', 'free', 0, 0, 'なくなった壁紙「バレンタイン」のチケットを返した'] in g6['back'] and g6['tk'] == 1 and g6['toast'] == 'なくなった壁紙（バレンタイン）のチケット 1枚を返したよ' and g6['total'] == r5['total'],
              f'トレーニングセンターの 記録が できた 後に 開く → チケットが 1枚 返る（{g6["toast"]!r}）')
        reopenW()
        g7 = pW.evaluate(GST)
        check(g7['tk'] == 1 and g7['n'] == g6['n'] and len(g7['back']) == 6 and 'なくなった壁紙' not in g7['toast'], f'チケットも 1回だけ（もう一度開いても {g7["tk"]}枚 のまま・返した 印は 6つ：桜・クリスマス・ハロウィン・ネオン・ホワイトデー・バレンタイン）')
        # 4) チケットを 返した すぐ あとに アプリが 閉じた（台帳の しるしが 保存される 前）→ つぎに 開いた とき：端末の 覚え（tengel.gonetk）が ある ので 2枚目は 返さない・しるし だけ 書く
        check(pW.evaluate("JSON.parse(localStorage.getItem('tengel.gonetk') || '[]').join()") == 'halloween,valentine', 'チケットを 返した壁紙は 端末にも 覚える（tengel.gonetk：halloween・valentine）')
        pW.evaluate("""(async () => { const w = await TengelLocal.getMeta('wallet'); w.events = w.events.filter(e => e.id !== 'back-theme:valentine'); await TengelLocal.putMeta(w); })()""")
        reopenW('back-theme:valentine')
        g8 = pW.evaluate(GST)
        check(g8['tk'] == 1 and any(x[0] == 'back-theme:valentine' for x in g8['back']) and g8['n'] == g7['n'] and g8['total'] == g7['total'] and 'なくなった壁紙' not in g8['toast'], f'台帳の 印が 保存される 前に 閉じても、チケットは2枚目を 返さない（{g8["tk"]}枚 のまま・印は 書き直す・お知らせは 出さない）')
        ctxW.close()
        # ---- 第4.114版（まさちゃん 2026/11/01）：お得パック（jp.tengel.app.bundle1・2,200円＝壁紙パックと 結果ボードカスタムの セット）：単品を どちらも 持って いない ときだけ 2つの 買う 所に 出る・
        #      買うと 2つとも 持って いる・読み込みで 2つとも 進む・返金で 2つとも 使えなくなる・購入を復元で もどる。ミッション：結果ボードカスタムの 解放の 数（3〜16こ）・壁紙の 枚数（3〜45枚・帯も 数える）----
        m8 = {}

        def marker8(source, q):
            op, key = q.get('op'), q.get('key')
            if op == 'set': m8[key] = q.get('value', '1'); return {'ok': True}
            if op == 'del': m8.pop(key, None); return {'ok': True}
            v = m8.get(key); return {'ok': True, 'has': v is not None, 'value': v}
        ctx8 = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP'); ctx8.add_init_script(FAKE)
        ctx8.expose_binding('__saveBackup', lambda s, t: None); ctx8.expose_binding('__marker', marker8)
        p8 = ctx8.new_page(); p8.on('pageerror', lambda e: errs.append('BUNDLE ' + str(e)))

        def reopen8():
            for _ in range(3):
                p8.goto(APPURL); p8.wait_for_timeout(800); gate(p8)
                try:
                    p8.wait_for_selector('.tabbar button[data-tab=set]', timeout=15000); p8.wait_for_timeout(1000); return
                except Exception as e:
                    print('   （開き直し もう一度：', str(e)[:80], '）')
        p8.goto(APPURL); p8.wait_for_timeout(1500); gate(p8); p8.wait_for_timeout(700)
        p8.click('.tabbar button[data-tab=set]'); p8.wait_for_timeout(600)
        BUN = """() => { const q = s => document.querySelector(s), t = s => (q(s) || {}).innerText || ''; const W = TengelWallet;
          return { offer: W.bundle.offer(), owned: W.bundle.owned(), bOwn: W.board.info().owned, pOwn: TengelKisekae.pack().owned, bN: W.board.info().n, bR: W.board.info().reads, pN: TengelKisekae.pack().n, pR: TengelKisekae.pack().reads,
            bBuy: t('#setBoard [data-bcact=buy]'), bBun: t('#setBoard [data-bcact=bundle]'), bBunTxt: t('#setBoard .bcbun'), pBuy: t('#setKisekae .kspk [data-ksact=pkbuy]'), pBun: t('#setKisekae .kspk [data-ksact=bundle]'), pBunTxt: t('#setKisekae .kspku'),
            bProg: t('#setBoard .bcprog'), pBox: t('#setKisekae .kspk:not(.ksul)'), total: W.total(), free: W.balance().free, badge: t('#msBtn .mbd'), hot: !!(q('#msBtn') && q('#msBtn').classList.contains('hot')) }; }"""
        u0 = p8.evaluate(BUN)
        check(u0['offer'] and not u0['owned'] and not u0['bOwn'] and not u0['pOwn'] and u0['bBuy'] == '¥1,500で買う' and u0['bBun'] == '¥2,200で買う' and u0['pBuy'] == '¥1,500で買う' and u0['pBun'] == '¥2,200で買う'
              and 'お得パック' in u0['bBunTxt'] and 'セット' in u0['bBunTxt'] and '壁紙パック（新しい壁紙 10枚）' in u0['bBunTxt'] and 'お得パック' in u0['pBunTxt'] and 'セット' in u0['pBunTxt'],
              f'第4.114版：どちらも 持っていない → 結果ボードカスタムの カード（¥1,500で買う）と 壁紙パックの 箱（¥1,500で買う）の 中に「お得パック」（2つの セット・¥2,200で買う）（{ {k: u0[k] for k in ("bBuy", "bBun", "pBuy", "pBun")} }）')
        p8.evaluate("window.__iap.buy['jp.tengel.app.bundle1'] = () => ({ ok: true, state: 'ok', tx: { id: '9001', originalId: 'o9001', product: 'jp.tengel.app.bundle1', kind: 'unlock', date: new Date().toISOString(), revoked: false } }); window.__bridge = []; 0")
        p8.locator('#setBoard [data-bcact=bundle]').click(); p8.wait_for_timeout(1000)
        fin8 = [x for x in p8.evaluate('window.__bridge') if x['name'] == 'iap' and x['payload']['op'] == 'finish']
        u1 = p8.evaluate(BUN); t8 = p8.locator('#toast').inner_text()
        check(u1['owned'] and u1['bOwn'] and u1['pOwn'] and not u1['offer'] and u1['total'] == 8000 and len(fin8) == 1 and fin8[0]['payload']['id'] == '9001' and 'お得パック' in t8 and '買ったよ' in t8
              and not u1['bBuy'] and not u1['bBun'] and not u1['pBuy'] and not u1['pBun'] and '解放 0/12' in u1['bProg'] and '解放 0/10' in u1['pBox'],
              f'「お得パック ¥2,200で買う」→ 壁紙パックも 結果ボードカスタムも 持っている（ポイントは8,000Pのまま・取引を 終わらせる）・2つとも 進み具合の 表示に（買うの ボタンは消える）（{t8}）')
        p8.locator('#setPoints [data-pt=show][data-v=hist]').click(); p8.wait_for_timeout(300)
        check('お得パック' in p8.locator('#setPoints .pthist').inner_text(), 'ポイントの 履歴に「解放：お得パック（壁紙パックと結果ボードカスタム・買い切り）」')
        RD8 = "(r) => TengelWallet.readCharge({ form: { date: '2026-10-22', venue: '大井', r: r }, ocr: {} })"
        for r in range(1, 7): p8.evaluate(RD8, r)
        p8.wait_for_timeout(500)
        u2 = p8.evaluate(BUN)
        check(u2['bR'] == 6 and u2['bN'] == 1 and u2['pR'] == 6 and u2['pN'] == 1 and p8.evaluate("TengelKisekae.usable('pirate')") and u2['total'] == 2000,
              f'6レース読み込む → 壁紙パック 1枚（5レース目）も 結果ボードカスタム 1こ（6レース目）も 進む（{ {k: u2[k] for k in ("bR", "bN", "pR", "pN")} }）')
        # 第4.214版：結果ボードカスタムは 12こ（72レースで 全部）→ 84レースで 12こ・「15こ解放」の 行は ない（前は 14こ・15こ は まだ）
        # ミッション：結果ボードカスタム 12こ（84レース）・壁紙パック 10枚（50レース以上）→ 結果ボードカスタム 3・6・9・12（4つ）・壁紙の 枚数 3・6・9（3つ）・帯の シルバー（5枚）と ゴールド（10枚）（2つ）＝9つ（第4.120版：全部で 15こ・第4.147版：壁紙パック 10枚・帯は 5・10・16枚・第4.160版：5・10・15枚）
        p8.evaluate("""(async () => { const w = await TengelLocal.getMeta('wallet'); w.board.reads = 84; w.pack.reads = 100; await TengelLocal.putMeta(w); })()""")
        reopen8()
        p8.click('.tabbar button[data-tab=set]'); p8.wait_for_timeout(600)   # 設定タブを 開く（App Store の 表示価格を 読む）
        u3 = p8.evaluate(BUN)
        check(u3['bN'] == 12 and u3['pN'] == 10 and u3['badge'] == '9' and u3['hot'] and p8.locator('.tabbar [data-tab=set] .tbdg').count() == 1,
              f'結果ボードカスタム 12個・壁紙 10枚 → 上の「ミッション」に 受け取れる 9（結果ボードカスタム 4・壁紙の枚数 3・シルバー帯 1・ゴールド帯 1）（{u3["badge"]}）')
        p8.click('#msBtn'); p8.wait_for_timeout(600)
        ov8 = p8.locator('#msOv')
        MSI = """() => { const ov = document.querySelector('#msOv'); if (!ov) return null; const rows = s => [...ov.querySelectorAll(s + ' .msrow')].map(r => r.dataset.mid + (r.classList.contains('can') ? '*' : '')); const txt = s => (ov.querySelector(s) || {}).innerText || '';
          return { n: txt('.msn'), board: rows('#msBoard'), wallp: rows('#msWallp'), wall: rows('#msWall'), h2: [...ov.querySelectorAll('h2')].map(h => h.innerText.trim()), last: txt('#msWallp .msrow[data-mid="mission-wallp-29"] .md'), has45: !!ov.querySelector('.msrow[data-mid="mission-wallp-45"], .msrow[data-mid="mission-wallp-40"], .msrow[data-mid="mission-wallp-35"]'), mp: (document.querySelector('#msBtn .mp') || {}).innerText || '', b3: txt('#msBoard .msrow[data-mid="mission-board-3"] .mn'), w3: txt('#msWallp .msrow[data-mid="mission-wallp-3"] .mn'),
            bhint: txt('#msBoard .hint'), whint: txt('#msWallp .hint'), claims: ov.querySelectorAll('[data-pt=claim]').length }; }"""
        mi = p8.evaluate(MSI)
        # 第4.139版：壁紙の 枚数の 行は 40枚まで → 第4.147版（壁紙を 10枚 外した）：8こ（30枚まで・35枚・40枚・45枚の 行は ない）・帯は 5・10・16枚（id は 帯の 名前）・
        #   第4.160版（ネオンを 外した）：さいごの 行は 30 → 29枚・マスター帯は 16 → 15枚・
        #   窓の 上は「達成 n/34」（前は 37：枚数の 2行が へった → 35・第4.214版：結果ボードの 1行が へった → 34）と 受け取れる 数（上の「ミッション」の ◯/◯ と 同じ 数）
        check(bool(mi) and re.fullmatch(r'達成 (\d+)/34\n受け取れるのが9つ！', mi['n']) and mi['n'].split('\n')[0] == '達成 ' + mi['mp'] and int(mi['mp'].split('/')[0]) >= 9
              and mi['board'] == ['mission-board-3*', 'mission-board-6*', 'mission-board-9*', 'mission-board-12*'] and len(mi['wallp']) == 8 and mi['wallp'][:4] == ['mission-wallp-3*', 'mission-wallp-6*', 'mission-wallp-9*', 'mission-wallp-12']
              and mi['wallp'][-1] == 'mission-wallp-29' and not mi['has45']
              and mi['wall'] == ['mission-wall-silver*', 'mission-wall-golden*', 'mission-wall-tengel'] and '（10/29）' in mi['last'] and '結果ボードカスタム 3こ解放' in mi['b3'] and '500P' in mi['b3'] and '壁紙 3枚解放' in mi['w3'] and '800P' in mi['w3']
              and '今 12個' in mi['bhint'] and '今 10枚' in mi['whint'] and '29枚まで' in mi['whint'] and mi['claims'] == 9 and any('結果ボードカスタム' in h for h in mi['h2']),
              f'ミッションの 窓：「結果ボードカスタムミッション」（3・6・9・12 受け取れる・第4.214版：15の行は ない）・壁紙ミッションの 下に 枚数の 8行（3・6・9 受け取れる・最後は 29枚・35枚より 上の 行は ない）・帯の 3行（シルバー 5枚・ゴールド 10枚が 受け取れる・マスター 15枚は まだ）・上は「達成 n/34」（{mi and {k: mi[k] for k in ("n", "mp", "board", "wall", "last", "claims")}}）')
        ov8.locator('#msBoard [data-pt=claim][data-id="mission-board-3"]').click(); p8.wait_for_timeout(800)
        t8b = p8.locator('#toast').inner_text(); u4 = p8.evaluate(BUN)
        ov8.locator('#msWallp [data-pt=claim][data-id="mission-wallp-9"]').click(); p8.wait_for_timeout(800)
        t8w = p8.locator('#toast').inner_text(); u5 = p8.evaluate(BUN); mi2 = p8.evaluate(MSI)
        check('結果ボードカスタム 3こ解放' in t8b and '500P' in t8b and u4['free'] == u3['free'] + 500 and u4['badge'] == '8' and '壁紙 9枚解放' in t8w and '1,500P' in t8w and u5['free'] == u3['free'] + 2000 and u5['total'] == u3['total'] + 2000 and u5['badge'] == '7'
              and mi2['board'][0] == 'mission-board-3' and mi2['wallp'][2] == 'mission-wallp-9' and mi2['n'].endswith('受け取れるのが7つ！') and mi2['mp'] == mi['mp'] and p8.evaluate("TengelWallet.events().filter(e => /^mission-(board|wallp)-/.test(e.id)).map(e => e.id + ':' + e.amount + ':' + e.bucket).join()") == 'mission-board-3:500:free,mission-wallp-9:1500:free',
              f'窓で 受け取る → 結果ボードカスタム 3個 500P・壁紙 9枚 1,500P（獲得ポイント）・行は 受け取り済み・上の 数は 9 → 8 → 7（達成の 数は 受け取っても 同じ）（{t8b}／{t8w}）')
        # 帯の シルバーを 受け取る → 帯も 枚数に 数える（10 → 11枚：12枚は まだ・上の 数は 7 → 6）→ ゴールドも 受け取る（11 → 12枚）→ 壁紙 12枚が 受け取れる（6 − 1 ＋ 1 ＝ 6）
        ov8.locator('#msWall [data-pt=claim][data-id="mission-wall-silver"]').click(); p8.wait_for_timeout(800)
        mi3a = p8.evaluate(MSI); u6a = p8.evaluate(BUN)
        check(mi3a['wall'] == ['mission-wall-silver', 'mission-wall-golden*', 'mission-wall-tengel'] and mi3a['wallp'][3] == 'mission-wallp-12' and '今 11枚' in mi3a['whint'] and u6a['badge'] == '6' and p8.evaluate("TengelKisekae.usable('silver')") and not p8.evaluate("TengelKisekae.usable('golden')"),
              f'シルバー帯を 受け取る → 帯の1枚も 枚数に 数えて 11枚（壁紙12枚は まだ・上の 数は 7 → 6）（{mi3a["whint"]}）')
        ov8.locator('#msWall [data-pt=claim][data-id="mission-wall-golden"]').click(); p8.wait_for_timeout(800)
        mi3 = p8.evaluate(MSI); u6 = p8.evaluate(BUN)
        check(mi3['wall'] == ['mission-wall-silver', 'mission-wall-golden', 'mission-wall-tengel'] and mi3['wallp'][3] == 'mission-wallp-12*' and '今 12枚' in mi3['whint'] and u6['badge'] == '6' and p8.evaluate("TengelKisekae.usable('golden')") and u6['total'] == u5['total']
              and p8.evaluate("TengelWallet.events().filter(e => /^mission-wall-/.test(e.id)).map(e => e.id + ':' + e.amount).join()") == 'mission-wall-silver:0,mission-wall-golden:0',
              f'ゴールド帯（10枚）も 受け取る → 帯の2枚も 枚数に 数えて 12枚 → 壁紙12枚の ミッションが 受け取れる（上の 数は 6のまま・ポイントは 変わらない）（{mi3["whint"]}）')
        ov8.locator('[data-ms=close]').click(); p8.wait_for_timeout(300)
        ms8 = p8.locator('#setMission').inner_text()
        check('結果ボードカスタムのミッション' in ms8 and '壁紙 12枚解放' in ms8 and '結果ボードカスタム 6こ解放' in ms8 and p8.locator('#setMission [data-pt=claim][data-id="mission-wallp-12"]').count() == 1 and p8.locator('#setMission .msrow[data-mid="mission-board-3"] .md').inner_text() == '受け取り済み',
              '設定タブのミッションにも 壁紙の枚数と 結果ボードカスタムの 行（受け取り済み・受け取る）')
        # 返金 → 2つとも 使えなくなる（お得パックが また 出る・受け取った ミッションは そのまま）・購入を復元 → 2つとも もどる（進み具合は そのまま）
        p8.evaluate("window.__nativeEvent('iap', { id: '9001', originalId: 'o9001', product: 'jp.tengel.app.bundle1', kind: 'unlock', date: new Date().toISOString(), revoked: true, revokedAt: new Date().toISOString() })"); p8.wait_for_timeout(900)
        u7 = p8.evaluate(BUN); t8r = p8.locator('#toast').inner_text()
        check(not u7['owned'] and not u7['bOwn'] and not u7['pOwn'] and u7['offer'] and '返金' in t8r and 'お得パック' in t8r and u7['bBuy'] == '¥1,500で買う' and u7['bBun'] == '¥2,200で買う' and u7['pBuy'] == '¥1,500で買う' and u7['pBun'] == '¥2,200で買う'
              and not p8.evaluate("TengelKisekae.usable('pirate')") and u7['free'] == u6['free'] and p8.evaluate("TengelPoints.boardMissions(0, TengelWallet.events())[0].claimed") and u7["badge"] == "",
              f'お得パックの 返金 → 壁紙パックも 結果ボードカスタムも 使えなくなる（買う 所に お得パックが また 出る・受け取った ポイントと ミッションはそのまま）（{t8r}）')
        p8.evaluate("window.__iap.current = [{ id: '9002', originalId: 'o9001', product: 'jp.tengel.app.bundle1', kind: 'unlock', date: new Date().toISOString(), revoked: false }]; 0")
        p8.locator('#rsBtn').click(); p8.wait_for_timeout(1000)      # 第4.285版：購入を復元は 上の 1か所
        u8 = p8.evaluate(BUN); t8s = p8.locator('#toast').inner_text()
        check(u8['owned'] and u8['bOwn'] and u8['pOwn'] and not u8['offer'] and '戻したよ' in t8s and '結果ボードカスタム' in t8s and '壁紙パック' in t8s and u8['bN'] == 12 and u8['pN'] == 10 and u8['badge'] == '6',
              f'購入を復元（第4.285版：上の ボタン）→ お得パックで 2つとも 戻る（進み具合は そのまま・ミッションも 戻る）（{t8s}）')
        p8.screenshot(path=os.path.join(W, 't4', 'native_bundle.png'), full_page=False)
        ctx8.close()
        # ---- 第4.116版（まさちゃん 2026/11/01 07:50「画像読み取りで締切済みレースは締切済みレースに記録される。買い目予約と結果&記録ができない。ポイントは200p消費する。※で注意事項を表示」）：
        #      ページの いまは 2026/10/01 12:00（上の Date）。①発走時刻を すぎた レース（10月1日 09:00）→ 200P は 使う・判定は 出る（「締切済み」の 印）・馬を 選ぶ 行と「買い目を予約」は 出ない・
        #      記録タブの「締切済みレース」に 入る（ミッションに 数えない・月の 一覧と 収支に 入らない・自動バックアップには 入る）・「判定を見る」「消す」 ②画面に「発売締切」→ 同じ ③「締切 18:03」（締切の 時刻）は 締切済みに しない・ふつうに 予約できる ----
        m9 = {}

        def marker9(source, q):
            op, key = q.get('op'), q.get('key')
            if op == 'set': m9[key] = q.get('value', '1'); return {'ok': True}
            if op == 'del': m9.pop(key, None); return {'ok': True}
            v = m9.get(key); return {'ok': True, 'has': v is not None, 'value': v}
        bk9 = {'backup': None}
        ctx9 = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP', timezone_id='Asia/Tokyo'); ctx9.add_init_script(FAKE)
        ctx9.expose_binding('__saveBackup', lambda s, t: bk9.__setitem__('backup', t)); ctx9.expose_binding('__marker', marker9)
        p9 = ctx9.new_page(); p9.on('pageerror', lambda e: errs.append('CLOSED ' + str(e)))
        p9.goto(APPURL); p9.wait_for_timeout(1500); gate(p9); p9.wait_for_timeout(700)
        note9 = p9.locator('#ocrNote')
        check(note9.count() == 1 and note9.is_visible() and note9.inner_text().startswith('※') and '締切済み' in note9.inner_text() and '買い目の予約と結果の記録はできない' in note9.inner_text() and '1,000P' in note9.inner_text() and '800P' not in note9.inner_text() and '400P' not in note9.inner_text() and '200P' not in note9.inner_text()
              and p9.evaluate("(() => { const n = document.querySelector('#ocrNote'), r = document.querySelector('#ocrRow'); return n.getBoundingClientRect().top >= r.getBoundingClientRect().bottom - 1; })()"),
              f'読み取りの ボタンの 下に ※の 注意（締切済みは 予約と 記録が できない・1,000Pは 使う：第4.261版）（{note9.inner_text()[:50]}…）')

        def lines9(r, date=None, start=None, extra=None):
            L = [dict(l, text=l['text'].replace('第9競走', f'第{r}競走').replace('9R', f'{r}R')) for l in OCR_LINES['a_tanfuku_waku']]
            if date or start: L = [dict(l, text=l['text'].replace('10月14日(水)', date or '10月14日(水)').replace('発走 18:05', f'発走 {start}' if start else '発走 18:05')) for l in L]
            if extra: L.append({'text': extra, 'x': 0.62, 'y': 0.955, 'w': 0.3, 'h': 0.03})
            return L

        def tri9(r):      # 第4.251版：3連単の 画像も いっしょに 読む（別の レースを 読む ときは 前の 入力〈入力例〉の 3連単1位を 引きつがない）
            return [dict(l, text=l['text'].replace('9R', f'{r}R')) for l in OCR_LINES['c_sanrentan']]
        JPG9 = [os.path.join(OCR_DIR, 'a_tanfuku_waku.jpg'), os.path.join(OCR_DIR, 'c_sanrentan.jpg')]
        CL9 = """() => { const q = s => document.querySelector(s), t = s => (q(s) || {}).innerText || ''; const f = JSON.parse(localStorage.getItem('tengel.form') || '{}');
          const bets = [...TengelLocal.mem.bets.values()]; return { total: TengelWallet.total(), counted: TengelWallet.countedN(), msg: t('#ocrMsg'), chips: [...document.querySelectorAll('#result .chip')].map(c => c.innerText), hp: document.querySelectorAll('#result .hpnote, #recCard [data-k=radd]').length,
            reserve: document.querySelectorAll('#recCard [data-rsv=reserve], #recCard [data-rsv=give], #recCard [data-rsv=redo]').length, card: t('#recCard'), closed: f.closed || null, r: q('#fR').value, date: f.date, start: f.start, toast: t('#toast'),
            bets: bets.map(b => ({ id: b.id, r: b.r, state: b.rsv ? b.rsv.state : null, by: b.rsv ? b.rsv.by : null, word: b.rsv ? b.rsv.word : null, types: b.types, stake: b.stake, p1: b.p1 })) }; }"""
        # ① 発走時刻を すぎた レース（10月1日 発走 09:00・いまは 12:00）
        p9.evaluate("window.__ocrLines = %s" % json.dumps([lines9(9, date='10月1日(木)', start='09:00'), tri9(9)], ensure_ascii=False))
        p9.set_input_files('#ocrFile', JPG9); p9.wait_for_timeout(2600)
        c1 = p9.evaluate(CL9)
        print('   締切済み①:', {k: c1[k] for k in ('total', 'counted', 'chips', 'hp', 'reserve', 'closed', 'date', 'start', 'bets')})
        check(c1['total'] == 7000 and '1,000P使ったよ' in c1['msg'] and c1['date'] == '2026-10-01' and c1['start'] == '09:00' and c1['r'] == '9', f'発走 09:00 のレース（10月1日）を 読む → 読み込みの1,000Pは 使う（残り {c1["total"]}P）・日付と 発走時刻が 入る')
        check('締切済みのレース' in c1['msg'] and '発走 09:00を過ぎている' in c1['msg'] and '買い目の予約と結果の記録はできないよ' in c1['msg'] and '1,000Pは使うよ' in c1['msg'], f'読み取りの お知らせに「締切済みのレースだよ（発走 09:00を過ぎている）」と ※の 注意（{c1["msg"][-90:]}）')
        check(bool(c1['closed']) and c1['closed']['by'] == 'time' and c1['closed']['start'] == '09:00' and '締切済み' in c1['chips'] and c1['hp'] == 0 and c1['reserve'] == 0 and '締切済み' in c1['card'] and '発走 09:00を過ぎている' in c1['card'] and '判定は見られるよ' in c1['card'],
              f'判定は出る（「締切済み」の 印）・馬を選ぶ 行と お任せ・「買い目を予約」「諦める」は 出ない・買い目のカードは「締切済み」と ※の 注意（{c1["chips"]}／hp {c1["hp"]}／ボタン {c1["reserve"]}）')
        check(len(c1['bets']) == 1 and c1['bets'][0]['state'] == 'closed' and c1['bets'][0]['by'] == 'time' and c1['bets'][0]['r'] == 9 and c1['bets'][0]['types'] == [] and c1['bets'][0]['stake'] is None and c1['bets'][0]['p1'] is None and c1['counted'] == 0
              and '締切済みレース' in c1['toast'] and '「締切済みレース」に入っているよ' in c1['card'],
              f'「締切済みレース」として 記録に 入る（買い目・金額・結果は なし）・ミッションには数えない（{c1["bets"]}／{c1["toast"]}）')
        id9 = c1['bets'][0]['id']
        bkj = json.loads(bk9['backup'] or '{}')
        check(any(x.get('id') == id9 and (x.get('rsv') or {}).get('state') == 'closed' for x in bkj.get('bets', [])), '締切済みレースも 自動バックアップに 入る')
        # 記録タブ：上の「締切済みレース」に 出る・月の 一覧と 収支には 入らない・「判定を見る」→ 判定画面・「消す」→ 消える
        p9.click('.tabbar button[data-tab=rec]'); p9.wait_for_timeout(700)
        top9 = p9.locator('#recList .rsvtop details[data-k=closed]')
        tt9 = top9.inner_text() if top9.count() else ''
        check(top9.count() == 1 and '締切済みレース（1件）' in tt9 and p9.locator('#recList .rsvtop .lrow').count() == 1 and p9.locator('#recList .dgroup').count() == 0 and '結果待ち 0件' in p9.locator('#recList .rsvtop').inner_text() and p9.locator('#recSummary').inner_text() == '',
              f'記録タブの 上に「締切済みレース（1件）」（予約レースは 0件）・月の 一覧と 収支には 出ない（{tt9[:40]}…）')
        top9.locator('summary').click(); p9.wait_for_timeout(300)
        tt9 = top9.inner_text()
        row9 = top9.locator(f'.lrow[data-id="{id9}"]')
        rt9 = row9.inner_text() if row9.count() else ''
        check(row9.count() == 1 and '9R' in rt9 and '締切済み（発走 09:00を過ぎている）' in rt9 and row9.locator('[data-act=load]').inner_text() == '判定を見る' and row9.locator('[data-act=rdel]').inner_text() == '消す' and row9.locator('.rsvf, .recf, input').count() == 0
              and '買い目の予約と結果の記録はできないよ' in tt9 and '判定だけ残しているよ' in tt9,
              f'行は 9R・締切済み（発走 09:00を過ぎている）・「判定を見る」「消す」だけ（結果の 欄は ない）・欄の 上に ※の 注意（{rt9[:60]}）')
        row9.locator('[data-act=load]').click(); p9.wait_for_timeout(800)
        c2 = p9.evaluate(CL9)
        check(p9.evaluate("document.querySelector('.tabbar button[data-tab=judge]').getAttribute('aria-selected')") == 'true' and c2['r'] == '9' and '締切済み' in c2['chips'] and c2['reserve'] == 0 and '「締切済みレース」に入っているよ' in c2['card'] and c2['total'] == 7000,
              '「判定を見る」→ 判定画面に 戻る（締切済みの 印・予約の ボタンは ない・ポイントは使わない）')
        p9.click('.tabbar button[data-tab=rec]'); p9.wait_for_timeout(600)
        top9 = p9.locator('#recList .rsvtop details[data-k=closed]'); top9.locator('summary').click(); p9.wait_for_timeout(200)
        row9 = top9.locator(f'.lrow[data-id="{id9}"]')
        row9.locator('[data-act=rdel]').click(); p9.wait_for_timeout(200)
        check(row9.locator('[data-act=rdel]').inner_text() == '本当に消す？', '「消す」→「本当に消す？」')
        row9.locator('[data-act=rdel]').click(); p9.wait_for_timeout(900)
        c3 = p9.evaluate(CL9)
        check(len(c3['bets']) == 0 and '締切済みレースから消したよ' in c3['toast'] and p9.locator('#recList .rsvtop details[data-k=closed]').count() == 0, f'もう一度押す → 締切済みレースから消える（{c3["toast"]}）')
        p9.click('.tabbar button[data-tab=judge]'); p9.wait_for_timeout(800)
        c4 = p9.evaluate(CL9)
        check(len(c4['bets']) == 0 and '締切済み' in c4['chips'] and c4['reserve'] == 0 and '締切済み' in c4['card'] and '入っているよ' not in c4['card'], '消した 後に 判定画面に 戻っても、入れ直さない（印と ※は そのまま・予約も できない）')
        # ② 画面に「発売締切」（日付は きょう 10月1日・発走 18:05 の 前）→ 言葉で 締切済み
        #   第4.241版（まさちゃん 11/28 21:58「一枚目の日付が翌日になってても、締め切り済みレースに登録されちゃう」）：画像の 日付が あした 以降の レースは 言葉でも 締切済みに しない
        #   → 前の「先の 日付（10月14日）＋ 発売締切 → 締切済み」は 逆に なった（test_v241 で 見る）。ここは きょうの 画面で 言葉の 締切済みを 見る（③・読み直しも 同じ）
        p9.evaluate("window.__ocrLines = %s" % json.dumps([lines9(10, date='10月1日(木)', extra='発売締切'), tri9(10)], ensure_ascii=False))
        p9.set_input_files('#ocrFile', JPG9); p9.wait_for_timeout(2600)
        c5 = p9.evaluate(CL9)
        print('   締切済み②:', {k: c5[k] for k in ('total', 'counted', 'chips', 'reserve', 'closed', 'date', 'start', 'bets')})
        check(c5['total'] == 6000 and c5['r'] == '10' and c5['date'] == '2026-10-01' and bool(c5['closed']) and c5['closed']['by'] == 'kw' and c5['closed']['word'] == '発売締切' and '画面に「発売締切」' in c5['msg'] and '締切済み' in c5['chips'] and c5['reserve'] == 0
              and len(c5['bets']) == 1 and c5['bets'][0]['state'] == 'closed' and c5['bets'][0]['by'] == 'kw' and c5['bets'][0]['word'] == '発売締切' and c5['bets'][0]['r'] == 10 and c5['counted'] == 0,
              f'画面に「発売締切」の ある 10R（10月1日・発走 18:05の 前）→ 1,000Pは 使う（残り {c5["total"]}P）・「画面に「発売締切」」で 締切済み → 締切済みレースに 入る（{c5["closed"]}）')
        # ③「締切 18:03」（締切の 時刻の 表示）は 締切済みに しない → ふつうに 予約できる・ミッションに 数える
        p9.evaluate("window.__ocrLines = %s" % json.dumps([lines9(11, date='10月1日(木)', extra='締切 18:03'), tri9(11)], ensure_ascii=False))
        p9.set_input_files('#ocrFile', JPG9); p9.wait_for_timeout(2600)
        c6 = p9.evaluate(CL9)
        check(c6['total'] == 5000 and c6['r'] == '11' and c6['closed'] is None and '締切済み' not in c6['chips'] and '締切済み' not in c6['msg'] and c6['hp'] >= 1 and p9.locator('#recCard [data-rsv=reserve]').count() == 1 and len(c6['bets']) == 1,
              f'「締切 18:03」（締切の 時刻）の11Rは 締切済みに しない（馬を選ぶ 行と「買い目を予約」が出る・残り {c6["total"]}P）')
        p9.locator('#recCard [data-k=radd] button[data-v=馬単]').click(); p9.wait_for_timeout(200)
        p9.evaluate(FIN_ALL); p9.locator('#recCard [data-rsv=reserve]').click(); p9.wait_for_timeout(1000); p9.evaluate("() => { if (window.TengelRsv) TengelRsv.drop(); }")
        c7 = p9.evaluate(CL9)
        b11 = [x for x in c7['bets'] if x['r'] == 11]
        check(len(b11) == 1 and b11[0]['state'] == 'reserved' and c7['counted'] == 1 and len(c7['bets']) == 2, f'11Rは 普通に 予約できる・ミッションに 1レース 数える（締切済みの10R は数えない）（{c7["counted"]}）')
        p9.click('.tabbar button[data-tab=rec]'); p9.wait_for_timeout(700)
        rt = p9.locator('#recList .rsvtop').inner_text()
        check('予約レース' in rt and '締切済みレース（1件）' in rt and p9.locator('#recList .rsvtop details[data-k=closed] .lrow').count() == 1 and p9.locator('#recList .dgroup').count() == 0, f'記録タブ：予約レース（11R）と 締切済みレース（10R）が 分かれて 出る（{rt[:60]}…）')
        p9.locator('#recList .rsvtop details[data-k=closed] summary').click(); p9.wait_for_timeout(300)
        p9.screenshot(path=os.path.join(W, 't4', 'native_closed_rec.png'), full_page=False)
        p9.click('.tabbar button[data-tab=judge]'); p9.wait_for_timeout(500)
        p9.evaluate("window.__ocrLines = %s" % json.dumps([lines9(10, date='10月1日(木)', extra='発売締切'), tri9(10)], ensure_ascii=False))
        p9.set_input_files('#ocrFile', JPG9); p9.wait_for_timeout(2200)
        c8 = p9.evaluate(CL9)
        check(c8['total'] == 5000 and c8['r'] == '10' and '0P' in c8['msg'] and '締切済み' in c8['chips'] and len(c8['bets']) == 2, '締切済みの10R を読み直しても 0P（同じレース）・締切済みの まま')
        p9.screenshot(path=os.path.join(W, 't4', 'native_closed_judge.png'), full_page=False)
        ctx9.close()
        # Web版（ブラウザ）には ※の 注意を 出さない（締切済みの 仕組みは App Store版だけ）→ 下の ctx2 で 見る
        # ---- 第4.122版（まさちゃん 2026/11/04 07:36「予約済み結果待ちレースの項目を作成する。予約したタップすれば買い目が一目で分かるように表示して！」
        #      「買い目、自己入力機能を追加する。判定の層とズレていても、自己入力を押すと、どの番号でも選択できるようにする」「結果、層の欄は自己入力の項目を増やす」
        #      「枠連、枠複を自動で割り出せるようにする！」）：上の帯の「結果待ち」→ 窓（ゾーンごとの 1着・2着・3着の 馬・点数・組）・買い目の カードの「✏️ 自己入力」・
        #      層別の収支の「自己入力」の 行・判定の ゾーンごとの 枠（枠複・枠単を 解放した 人だけ） ----
        mR = {}

        def markerR(source, q):
            op, key = q.get('op'), q.get('key')
            if op == 'set': mR[key] = q.get('value', '1'); return {'ok': True}
            if op == 'del': mR.pop(key, None); return {'ok': True}
            v = mR.get(key); return {'ok': True, 'has': v is not None, 'value': v}
        ctxR = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP'); ctxR.add_init_script(FAKE)
        ctxR.expose_binding('__saveBackup', lambda s, t: None); ctxR.expose_binding('__marker', markerR)
        ctxR.add_init_script("if (!sessionStorage.getItem('seeded')) { localStorage.setItem('tengel.form', %s); sessionStorage.setItem('seeded', '1'); }" % json.dumps(json.dumps(form, ensure_ascii=False)))
        pR = ctxR.new_page(); pR.on('pageerror', lambda e: errs.append('RSV ' + str(e)))
        pR.goto(APPURL); pR.wait_for_timeout(1500); gate(pR); pR.wait_for_timeout(900)
        HB = """() => { const b = document.querySelector('#rsvBtn'), m = document.querySelector('#msBtn'); if (!b || !m) return null; const r = b.getBoundingClientRect(), q = m.getBoundingClientRect();
          return { t: b.innerText.replace(/\\s+/g, ''), has: b.classList.contains('has'), svg: !!b.querySelector('svg'), top: !!b.closest('header.top'), next: (b.nextElementSibling || {}).id, row: Math.abs(r.top - q.top) < 6 && r.right <= q.left + 1, al: b.getAttribute('aria-label') }; }"""
        h0 = pR.evaluate(HB)
        check(bool(h0) and h0['t'] == '結果待ち0' and not h0['has'] and h0['svg'] and h0['top'] and h0['next'] == 'msBtn' and h0['row'] and '0件' in h0['al'], f'上の帯の「ミッション」の 左に「結果待ち 0」（{h0}）')
        pR.click('#rsvBtn'); pR.wait_for_timeout(400)
        o0 = pR.locator('#rsvOv')
        check(o0.count() == 1 and o0.get_attribute('role') == 'dialog' and '0件' in o0.inner_text() and '結果待ちのレースはないよ' in o0.inner_text() and pR.evaluate("document.documentElement.classList.contains('mson')"), '押すと 窓「予約済み・結果待ち」（まだ 0件）')
        pR.keyboard.press('Escape'); pR.wait_for_timeout(250)
        check(pR.locator('#rsvOv').count() == 0 and not pR.evaluate("document.documentElement.classList.contains('mson')") and pR.evaluate("document.activeElement && document.activeElement.id") == 'rsvBtn', 'Esc で 窓を 閉じる（「結果待ち」に 戻る）')
        # 自己入力（第4.233版：推奨なしの 行）：判定の ゾーンと 関係なく どの 番号でも（B層の 8R：推奨は 第4.321版から 人気→中穴・中穴→人気）
        cR = pR.locator('#recCard')
        for t in ('馬単', '馬単', '馬単', '3連単', '3連単', '3連単'):
            cR.locator(f'[data-k=radd] button[data-v="{t}"]').click(); pR.wait_for_timeout(150)
        LZ = "() => [...document.querySelectorAll('#recCard .rline')].map(l => [l.querySelector('.rlt').innerText, l.querySelector('.rlz').innerText, l.querySelector('.rln').innerText])"
        lz = pR.evaluate(LZ)
        check(lz == [['馬単①', '第1 人気→中穴', '9点'], ['馬単②', '第2 中穴→人気', '9点'], ['馬単③', '推奨なし', '0点'], ['3連単①', '第1 人気→中穴', '45点'], ['3連単②', '第2 中穴→人気', '45点'], ['3連単③', '推奨なし', '0点']],
              f'＋馬単 ×3・＋3連単 ×3 → 推奨（第1・第2）の 行と、推奨を 使いきった あとの「推奨なし」の 行（空・0点）（{lz}）')
        pk = cR.locator('.rline[data-i="5"]')
        check(pk.locator('.rpos').count() == 3 and [pk.locator('.rpos').nth(i).get_attribute('data-side') for i in range(3)] == ['a', 'b', 't'] and pk.locator('.rpos[data-side=a] button.num').count() == 14
              and pk.locator('button.num[aria-pressed=true]').count() == 0 and pk.locator('.rzr.rec').count() == 0 and '1着を選んでね' in pk.locator('.rlw').inner_text(),
              '推奨なしの3連単③：1着・2着・3着 × 14頭 全部の 番号（人気〜超大穴・対象外の 段）・はじめは 何も 選んでいない・推奨の 段は ない・「1着を 選んでね」')
        cR.locator('.rline[data-i="2"] [data-k=rlopen]').click(); pR.wait_for_timeout(150)
        for line, side, nos in ((2, 'a', [3, 9]), (2, 'b', [1, 6, 12])):
            for no in nos:
                cR.locator(f'.rline[data-i="{line}"] .rpos[data-side={side}] button.num[data-no="{no}"]').click(); pR.wait_for_timeout(120)
        cR.locator('.rline[data-i="5"] [data-k=rlopen]').click(); pR.wait_for_timeout(150)
        for side, nos in (('a', [3, 9]), ('b', [1, 6, 12])):
            for no in nos:
                cR.locator(f'.rline[data-i="5"] .rpos[data-side={side}] button.num[data-no="{no}"]').click(); pR.wait_for_timeout(120)
        check('3着を選んでね' in cR.locator('.rline[data-i="5"] .rlw').inner_text() and pR.evaluate(LZ)[5][2] == '0点', '3連単③：1着・2着だけ → まだ 0点（「3着を 選んでね」）')
        cR.locator('.rline[data-i="5"] .rpos[data-side=t] button.num[data-no="13"]').click(); pR.wait_for_timeout(150)
        lz2 = pR.evaluate(LZ); sm = [x.inner_text() for x in cR.locator('.rline .rls').all()]
        check(lz2[2][2] == '6点' and lz2[5][2] == '6点' and cR.locator('.rline[data-i="5"] .rlw').count() == 0 and sm[2] == '1着 3・9　2着 1・6・12' and sm[5] == '1着 3・9　2着 1・6・12　3着 13',
              f'ゾーンに ない 馬（3＝10番人気・9・12＝13番人気）も選べる・行の まとめ（馬単③ 6点・3連単③ 6点：{sm[5]}）')
        pR.screenshot(path=os.path.join(W, 't4', 'native_self_pick.png'), full_page=True)
        cR.locator('details[data-k=betsee] summary').click(); pR.wait_for_timeout(250)
        blR = cR.locator('.betlist').inner_text()
        check('3→1' in blR and '9→12' in blR and '3→6→13' in blR and '9→12→13' in blR, '買い目の 組に 推奨なしの 行の 組が 入る（馬単 3→1・9→12、3連単 3→6→13・9→12→13 など）')
        pR.evaluate(FIN_ALL); cR.locator('[data-rsv=reserve]').click(); pR.wait_for_timeout(1200); pR.evaluate("() => { if (window.TengelRsv) TengelRsv.drop(); }")
        rR = pR.evaluate("() => { const b = [...TengelLocal.mem.bets.values()].find(x => x.r === 8); if (!b) return null; const rs = b.rsv; return { id: b.id, state: rs.state, zones: rs.zones, lines: rs.lines.map(l => [l.ty, l.k, l.own, l.pts]), legs: rs.legs.map(l => l.l), um: rs.bets['馬単'].length, sr: rs.bets['3連単'].length, pts: rs.points, stake: b.stake, buyZ: b.buyZ }; }")
        check(bool(rR) and rR['state'] == 'reserved' and rR['zones'] == ['人気→中穴', '中穴→人気', '自己入力'] and rR['lines'] == [['馬単', '人気→中穴', False, 9], ['馬単', '中穴→人気', False, 9], ['馬単', None, True, 6], ['3連単', '人気→中穴', False, 45], ['3連単', '中穴→人気', False, 45], ['3連単', None, True, 6]]
              and rR['legs'] == ['馬単①', '馬単②', '馬単③', '3連単①', '3連単②', '3連単③'] and rR['um'] == 24 and rR['sr'] == 96 and rR['pts'] == 120 and rR['stake'] == 12000 and rR['buyZ'] == rR['zones'],
              f'「買い目を予約」→ 記録に 行ごとの 馬（rsv.lines・rsv.legs）・推奨なしの 行が ある ので rsv.zones に「自己入力」・馬単 24点（推奨 18＋推奨なし 6）・3連単 96点（推奨 90＋推奨なし 6）（{rR}）')
        h1 = pR.evaluate(HB)
        check(h1['t'] == '結果待ち1' and h1['has'] and '1件' in h1['al'], f'予約すると上の帯が「結果待ち 1」（{h1["t"]}）')
        pR.click('#rsvBtn'); pR.wait_for_timeout(500)
        ovR = pR.locator('#rsvOv'); otR = ovR.inner_text(); lgR = ovR.locator('.rvleg')
        check(ovR.locator('.rvcard').count() == 1 and ovR.locator('.msn').inner_text() == '1件' and '8R' in otR and 'はなまる特別' in otR and '発走 15:40' in otR and lgR.count() == 6
              and lgR.nth(0).locator('.rvl').inner_text() == '馬単①\u3000第1 人気→中穴' and lgR.nth(5).locator('.rvl.self').inner_text().startswith('3連単③\u3000推奨なし')
              and [lgR.nth(3).locator('.rvs').nth(i).locator('.num').count() for i in range(3)] == [3, 3, 6] and [x.inner_text() for x in lgR.nth(5).locator('.rvs').nth(0).locator('.num').all()] == ['3', '9'] and lgR.nth(5).locator('.rvs').count() == 3 and lgR.nth(2).locator('.rvs').count() == 2
              and [x.inner_text() for x in lgR.nth(3).locator('.rvsl').all()] == ['1着', '2着', '3着'] and '馬単 24点・3連単 96点' in otR and '合計 120点' in otR and ovR.locator('details.rvd').count() == 1 and not ovR.locator('details.rvd').evaluate('d => d.open'),
              f'「結果待ち」を押すと 窓：レースごとに 行（馬単①…）の1着・2着（・3着）の 馬（枠の 色）・点数の まとめ・「組を見る」（{otR[:150]}…）')
        pR.screenshot(path=os.path.join(W, 't4', 'native_rsv_ov.png'), full_page=False)
        ovR.locator('details.rvd summary').click(); pR.wait_for_timeout(200)
        check('3→1' in ovR.locator('details.rvd .betlist').inner_text(), '「組を見る」で 券種ごとの 組（推奨なしの 行の 組も）')
        ovR.locator('[data-rv=result]').click(); pR.wait_for_timeout(900)
        check(pR.locator('#rsvOv').count() == 0 and pR.locator('#v-rec').is_visible() and pR.locator(f'#recList .lrow[data-id="{rR["id"]}"] .rsvf').count() == 1, '「結果を入れる（記録タブ）」→ 窓が 閉じて 記録タブで そのレースの 結果入力が 開く')
        check('予約：馬単①（人気→中穴）・馬単②（中穴→人気）・馬単③（推奨なし）・3連単①' in pR.locator(f'#recList .lrow[data-id="{rR["id"]}"]').inner_text(), '記録の 行にも「予約：馬単①（人気→中穴）・…・馬単③（推奨なし）…」')
        # 層別の収支：自己入力を 含む レースは A・B・C に 入れずに「自己入力」の 行
        pR.click('.tabbar button[data-tab=stats]'); pR.wait_for_timeout(900)
        mo = pR.evaluate("""() => { const c = [...document.querySelectorAll('#moneyBody .card')].find(x => x.querySelector('h2') && x.querySelector('h2').innerText.startsWith('層別')); if (!c) return null;
          const rows = [...c.querySelectorAll('tbody tr')].map(r => [...r.children].map(td => td.innerText.trim().replace(/\\s+/g, ' '))); return { rows, hint: (c.querySelector('.hint') || {}).innerText || '' }; }""")
        rowsR = {r[0]: r for r in (mo or {}).get('rows', [])}
        check(bool(mo) and rowsR.get('自 自己入力', [None, None])[1] == '1' and rowsR.get('B 警戒', [None, None])[1] == '0' and rowsR['自 自己入力'][4] == '12,000' and '自己入力' in mo['hint'],
              f'層別の収支に「自己入力」の 行（購入 1・購入額 12,000）・B層の 行には入らない・下に 説明（{mo and mo["rows"]}）')
        # 枠：枠複・枠単を Pカスタムで 解放した 人だけ、判定の ゾーンごとに 枠と 組
        pR.click('.tabbar button[data-tab=judge]'); pR.wait_for_timeout(500)
        check(pR.locator('#result [data-k=zwaku]').count() == 0, '解放する 前は 判定の ゾーンに 枠が 出ない')
        pR.click('.tabbar button[data-tab=set]'); pR.wait_for_timeout(400)
        for tp in ('枠複', '枠単'):
            pR.locator(f'#setCustom [data-pt=unlock1][data-key="type:{tp}"]').click(); pR.wait_for_timeout(150)
            pR.locator(f'#setCustom [data-pt=unlock2][data-key="type:{tp}"]').click(); pR.wait_for_timeout(500)
        pR.click('.tabbar button[data-tab=judge]'); pR.wait_for_timeout(600)
        zwR = pR.locator('#result [data-k=zwaku]')
        zr = [{'w': [[x.inner_text() for x in z.locator('.zw1').first.locator('.num').all()]], 'fk': z.locator('[data-t=枠複] .zwc').inner_text(), 'ft': z.locator('[data-t=枠単] .zwc').inner_text()} for z in zwR.all()]
        z0, z1 = (zr + [{}, {}])[:2]
        check(zwR.count() == 2 and z0.get('w') == [['4', '2', '6', '5', '3', '1']] and z0.get('fk') == '1-2・1-4・1-6・2-3・2-5・3-4・3-6・4-5・5-6' and z0.get('ft') == '2→1・2→3・2→5・4→1・4→3・4→5・6→1・6→3・6→5'
              and z1.get('w') == [['5', '3', '1', '4', '2', '6']] and z1.get('fk') == z0.get('fk') and z1.get('ft') == '1→2・1→4・1→6・3→2・3→4・3→6・5→2・5→4・5→6',
              f'設定タブで 解放して 判定タブに 戻ると ゾーンごとに 枠：第1 人気→中穴（6・2・10 → 7・4・1）＝ 枠 4・2・6 → 5・3・1・枠複 9つ・枠単 9つ（14頭の 枠）・第2 中穴→人気は その 逆（{z0 or "なし"}）')
        # 同じ 枠の 2頭（4-4・6-6）：第4.321版の 初期の B層には 人気→大穴が ない ので、買い目を B層の 第2 だけ 人気→大穴に 変えて 見る
        pR.evaluate("() => { const z = { v: 2, act: 1, slots: { 1: { B: [{ a: '人気', b: ['中穴'], t: ['人気', '大穴'] }, { a: '人気', b: ['大穴'], t: ['人気', '大穴'] }] } } }; localStorage.setItem('tengel.zones', JSON.stringify(z)); document.dispatchEvent(new CustomEvent('tengel:zones', { detail: z })); }"); pR.wait_for_timeout(700)
        zr = [{'fk': z.locator('[data-t=枠複] .zwc').inner_text(), 'ft': z.locator('[data-t=枠単] .zwc').inner_text()} for z in zwR.all()]; z1 = (zr + [{}, {}])[1]
        check(z1.get('fk') == '2-4・2-6・2-7・4-4・4-6・4-7・6-6・6-7' and z1.get('ft') == '2→4・2→6・2→7・4→4・4→6・4→7・6→4・6→6・6→7' and zwR.count() and '通り' not in zwR.first.inner_text() and '点' not in pR.locator('#result').inner_text(),
              f'第2を 人気→大穴に 変えた とき：同じ 枠の 2頭（6と5＝4枠・10と9＝6枠）は 4-4・6-6 も入る・通り数／点数は 判定の 画面に 出さない（{z1.get("fk")}）')
        if zwR.count():
            zwR.first.scroll_into_view_if_needed(); pR.wait_for_timeout(200)
            pR.locator('#result .zone').first.screenshot(path=os.path.join(W, 't4', 'native_zwaku.png'))
        ctxR.close()
        # ---- 第4.59版：テスト版（TENGEL_TEST=1）：はじめから 10,000P・テスト版の 印・設定の いちばん上に「テスト版の道具」（10,000P 足す・的中ボタンを ためす）----
        store['markers'].clear()
        ctx5 = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP'); ctx5.add_init_script(FAKE)
        ctx5.expose_binding('__saveBackup', lambda s, t: None); ctx5.expose_binding('__marker', marker)
        p5 = ctx5.new_page(); p5.on('pageerror', lambda e: errs.append('TEST ' + str(e)))
        p5.goto(TESTURL); p5.wait_for_timeout(1500); gate(p5); p5.wait_for_timeout(700)
        tb = p5.evaluate("(() => ({ total: TengelWallet.total(), tag: (document.querySelector('#testTag') || {}).innerText, pill: document.querySelector('#ptsPill').innerText.replace(/\\s+/g, ' '), first: document.querySelector('#v-set > .card').id, btns: [...document.querySelectorAll('#setTest [data-test=fx]')].map(x => x.innerText), kinds: [...document.querySelectorAll('#setTest [data-test=fx]')].map(x => x.dataset.kind), ev: TengelWallet.events().map(e => e.id + ':' + e.amount) }))()")
        check(tb['total'] == 10000 and tb['tag'] == 'テスト版' and tb['pill'] == 'ポイント 10,000P' and tb['first'] == 'setTest' and tb['btns'] == ['的中', 'デカ的中', '極ど的中', 'ハズレ', '超神様的中', '神様極的中'] and tb['kinds'] == ['hit', 'big', 'sd', 'miss', 'sgd', 'gk'] and tb['ev'] == ['gift-first:8000', 'gift-test:2000']
              and p5.locator('#setTest [data-test=tcopen]').count() == 1 and 'トレーニングセンター' in p5.locator('#setTest [data-test=tcopen]').inner_text(),
              f'テスト版：初めから ちょうど 10,000P（初回の 8,000P＋テスト版の 2,000P：第4.261版）・上の帯に「テスト版」の 印・設定の 一番上に「テスト版の道具」（的中ボタン 6こ：第4.86版 隠れど的中・超プレミアムど的中・神様的中は なし・第4.117版 神様極的中・第4.162版 プレミアムど的中・超プレミアム神様的中は なし・第4.165版 ノーマルど的中は なし）・「トレーニングセンターのテスト道具を開く」（{tb}）')
        p5.click('.tabbar button[data-tab=set]'); p5.wait_for_timeout(300)
        p5.locator('#setTest [data-test=pts]').click(); p5.wait_for_timeout(400)
        check(p5.evaluate('TengelWallet.total()') == 20000 and p5.locator('#ptsPill').inner_text().replace('\n', ' ') == 'ポイント 20,000P', 'テスト版：「10,000P足す」で 20,000P（上の帯の 合計も 変わる）')
        # 第4.114版：テスト版の 道具「お得パック：買ったことにする」→ 壁紙パックも 結果ボードカスタムも 持って いる（App Store の 買い物は しない）
        p5.locator('#setTest [data-test=uown]').click(); p5.wait_for_timeout(600)
        ub = p5.evaluate("({ own: TengelWallet.bundle.owned(), b: TengelWallet.board.info().owned, p: TengelKisekae.pack().owned, st: document.querySelector('#testBundle').innerText, toast: document.querySelector('#toast').innerText, buy: document.querySelectorAll('#setBoard [data-bcact=buy], #setBoard [data-bcact=bundle], #setKisekae .kspk [data-ksact=pkbuy], #setKisekae .kspk [data-ksact=bundle]').length })")
        check(ub['own'] and ub['b'] and ub['p'] and ub['st'] == '買った' and 'お得パック' in ub['toast'] and ub['buy'] == 0 and p5.evaluate('TengelWallet.total()') == 20000, f'第4.114版：テスト版の「お得パック：買ったことにする」→ 2つとも 持っている（買うの ボタンは消える・ポイントは そのまま）（{ub}）')
        p5.locator('#setTest [data-test=fx][data-kind=sgd]').click(); p5.wait_for_timeout(500)
        check(p5.locator('#fxOv .ov.fz .pbox.rbw .push .rbf').count() == 1 and p5.evaluate("TengelFx.current().kind") == 'sgd', 'テスト版：「超神様的中」を押すと 虹色の PUSH（超神様的中）が 出る（くじは引かない）')
        p5.evaluate('TengelFx.close()'); p5.wait_for_timeout(200)
        for kd, nm in (('sd', '極ど的中'), ('gk', '神様極的中')):   # 第4.81版：極ど的中の ボタン（くじは ひかない）・第4.117版：神様極的中（第4.165版：ノーマルど的中の ボタンは なし）
            p5.locator(f'#setTest [data-test=fx][data-kind={kd}]').click(); p5.wait_for_timeout(500)
            check(p5.evaluate("TengelFx.current() && TengelFx.current().kind") == kd and p5.locator('#fxOv .ov.fz .pbox .push').count() >= 1 and (kd != 'gk' or (p5.locator('#fxOv .ov.fz .pbox.rbw .push .rbf').count() == 1 and p5.evaluate('TengelFx.current().pz') == 1.6)),
                  f'テスト版：「{nm}」を押すと {nm}（{kd}）の PUSHが出る（くじは引かない{"・虹色の 1.6倍" if kd == "gk" else ""}）')
            p5.evaluate('TengelFx.close()'); p5.wait_for_timeout(200)
        p5.locator('#setTest [data-test=fx][data-kind=miss]').click(); p5.wait_for_timeout(600)
        check(p5.locator('#fxOv .rb.miss').count() == 1 and p5.locator('#fxOv .rb .bh').inner_text() == 'ハズレ', 'テスト版：「ハズレ」で ハズレのボード')
        p5.evaluate('TengelFx.close()')
        check(p5.evaluate("!!document.querySelector('#setTest')") and pg.evaluate("!document.querySelector('#setTest') && !window.__TEST"), 'App Store版（普通の 作り方）には テスト版の道具も 印も ない')
        # ---- 第4.60版：iPad の テスト（2026/10/25）の 7つの 直し ----
        # ① 5重勝 → 単勝5連勝（タブ・画面・説明書）
        p5.click('.tabbar button[data-tab=win5]'); p5.wait_for_timeout(500)
        w5t = p5.evaluate("({ tab: document.querySelector('.tabbar button[data-tab=win5]').innerText.trim(), h2: document.querySelector('#w5Body h2 > span').innerText, has5: document.body.innerText.includes('5重勝') })")
        check(w5t['tab'] == '単勝5連勝' and w5t['h2'] == '単勝5連勝' and not w5t['has5'], f'第4.60版：「5重勝」→「単勝5連勝」（タブ・画面に 5重勝は 残らない・第4.251版：見出しの 字は「!」の 左の span）（{w5t}）')
        # ---- 第4.62版：テンキー（数字の 欄で キーボードが 出ない とき）。Chromium には キーボードが ないので、欄に 入って 0.65秒で 出る ----
        #   第4.251版：App Store版の 単勝5連勝は 予約した 記録の「結果を入れる」の 中に 1着の 欄（前の 版の #w5Win0〜・#w5Stake は ない）→ 予約を 1つ 入れて その 欄で 見る・金額の 欄は 予算（#w5Budget）
        W5F = [{"venue": v, "date": "2026-11-15", "r": str(r), "dist": "1600", "surface": "芝", "baba": "良", "n": "12", "tan1": "", "s1": "12.0", "s1combo": "", "s5": "", "s5combo": "", "s10": "", "s10combo": "",
                "rows": [{"no": (i * 5) % 12 + 1, "tan": str(round(1.8 + 1.9 * i + 0.35 * i * i, 1)), "fuku": ""} for i in range(12)]} for v, r in (('ひがし', 9), ('にし', 10), ('ひがし', 10), ('にし', 11), ('ひがし', 11))]
        W5NP = {'id': '20261115-win5-np', 'kind': 'win5', 'date': '2026-11-15', 'budget': 3000, 'mode': 'pick', 'points': 1, 'stake': 100, 'payout': None, 'other': '', 'note': '',
                'races': [{'form': f, 'sel': ['人気'], 'picks': [1], 'win': '', 'label': f"{f['venue']}{f['r']}R"} for f in W5F], 'rsv': {'state': 'reserved', 'at': '2026-11-15T00:00:00.000Z', 'start': ''},
                'createdAt': '2026-11-15T00:00:00.000Z', 'updatedAt': '2026-11-15T00:00:00.000Z'}
        p5.evaluate("(d) => TengelLocal.putBets([d])", W5NP); p5.wait_for_timeout(700)
        p5.click(f'#w5ListCard .w5rec[data-id="{W5NP["id"]}"] [data-w5act=res]'); p5.wait_for_timeout(600)
        WI = p5.evaluate("[...document.querySelectorAll('#w5ListCard .w5f [data-w5w]')].map(e => e.id)")
        check(len(WI) == 5 and p5.locator('#w5ListCard .w5f[data-mode=result]').count() == 1, f'第4.251版：予約した 単勝5連勝の「結果を入れる」→ 1着の 欄 5つ（{WI[:2]}）')
        V = lambda i: p5.evaluate("(id) => document.getElementById(id).value", WI[i])
        p5.focus('#' + WI[0]); p5.wait_for_timeout(950)
        np0 = p5.evaluate('TengelNumpad.state()')
        for k in ('7', '1'): p5.click(f'#numPad button[data-k="{k}"]'); p5.wait_for_timeout(80)
        np1 = p5.evaluate("({ active: document.activeElement.id, open: TengelNumpad.state().open, keys: [...document.querySelectorAll('#numPad button')].map(b => b.dataset.k) })"); np1['v'] = V(0)
        check(np0['open'] and np0['target'] == WI[0] and np1['v'] == '71' and np1['active'] == WI[0] and np1['open'] and np1['keys'] == ['7', '8', '9', 'bs', '4', '5', '6', '-', '1', '2', '3', '.', 'next', '0', 'done'], f'第4.62版：数字の 欄に 入って キーボードが出なければ テンキー（7 8 9 ⌫／4 5 6 -／1 2 3 .／次へ 0 完了）。押すと 欄に入る（フォーカスは そのまま）（{np0}・{np1}）')
        p5.click('#numPad button[data-k="bs"]'); p5.wait_for_timeout(60); p5.click('#numPad button[data-k="next"]'); p5.wait_for_timeout(200)
        np2 = p5.evaluate("({ active: document.activeElement.id, target: TengelNumpad.state().target })"); np2['v0'] = V(0)
        p5.click('#numPad button[data-k="done"]'); p5.wait_for_timeout(150)
        np3 = p5.evaluate("({ open: TengelNumpad.state().open, active: document.activeElement.tagName })")
        check(np2['v0'] == '7' and np2['active'] == WI[1] and np2['target'] == WI[1] and not np3['open'] and np3['active'] == 'BODY', f'第4.62版：テンキーの ⌫・「次へ」（次の 数字の 欄へ）・「完了」（しまって 欄から 出る）（{np2}・{np3}）')
        p5.fill('#w5Budget', ''); p5.evaluate('document.activeElement && document.activeElement.blur()'); p5.wait_for_timeout(150)
        p5.focus('#w5Budget'); p5.wait_for_timeout(950)
        for k in ('3', '0', '0', '0'): p5.click(f'#numPad button[data-k="{k}"]'); p5.wait_for_timeout(50)
        check(p5.evaluate("document.querySelector('#w5Budget').value") == '3000' and p5.evaluate("document.querySelector('#w5Budget').type") == 'number', '第4.62版：金額の 欄（type=number：単勝5連勝の 予算）にも テンキーで 入る')
        p5.click('#numPad button[data-k="done"]'); p5.wait_for_timeout(150)
        p5.focus('#' + WI[1]); p5.wait_for_timeout(950); np4 = p5.evaluate('TengelNumpad.state().open')
        p5.keyboard.press('5'); p5.wait_for_timeout(150); np5 = p5.evaluate('TengelNumpad.state()')
        p5.evaluate('document.activeElement.blur()'); p5.focus('#' + WI[2]); p5.wait_for_timeout(950); np6 = p5.evaluate('TengelNumpad.state().open')
        check(np4 and not np5['open'] and np5['hw'] and V(1) == '5' and not np6, f'第4.62版：キーボードで 打てたら テンキーは しまって、その あとは 出さない（{np5}）')
        p5.evaluate('TengelNumpad._reset(); document.activeElement && document.activeElement.blur()'); p5.wait_for_timeout(150)
        # アプリ（iOS）が「キーボードが 出た」と 知らせたら 出さない／出ていても しまう。「しまった」の あとは また 出る
        p5.focus('#' + WI[2]); p5.evaluate("window.__nativeEvent('keyboard', { open: true, height: 320 })"); p5.wait_for_timeout(950); np7 = p5.evaluate('TengelNumpad.state()')
        p5.evaluate("window.__nativeEvent('keyboard', { open: false, height: 0 }); document.activeElement.blur()"); p5.wait_for_timeout(150)
        p5.focus('#' + WI[0]); p5.wait_for_timeout(950); np8 = p5.evaluate('TengelNumpad.state().open')
        p5.evaluate("window.__nativeEvent('keyboard', { open: true, height: 320 })"); p5.wait_for_timeout(100); np9 = p5.evaluate('TengelNumpad.state()')
        check(not np7['open'] and np7['kb'] is True and np8 and not np9['open'] and np9['kb'] is True, f'第4.62版：アプリ（iOS）が「キーボードが 出た」と 知らせたら テンキーは 出さない・出ていたら しまう。「しまった」の あとは また 出る（{np7}・{np8}・{np9}）')
        p5.evaluate('TengelNumpad._reset(); document.activeElement && document.activeElement.blur()')
        # ---- 第4.62版：説明書は アプリの 中の 重ねた 窓で 開く（ページを 移らない → 戻っても アプリを 開いた 時の 画面は 出ない）----
        p5.click('#manBtn'); p5.wait_for_timeout(1800)
        mo = p5.evaluate("({ ov: !!document.querySelector('#manOv'), src: (document.querySelector('#manOv iframe') || {}).src || '', url: location.href, tab: document.querySelector('.tabbar button[aria-selected=true]').dataset.tab, over: document.documentElement.classList.contains('manon') })")
        fr = p5.frame_locator('#manOv iframe')
        check(mo['ov'] and mo['src'].endswith('/manual.html') and mo['url'] == TESTURL and mo['tab'] == 'win5' and mo['over'] and fr.locator('#toApp').is_visible() and fr.locator('#home').count() == 1, f'第4.62版：説明書は 重ねた 窓（iframe）で 開く。アプリの ページは そのまま（{mo}）')
        fr.locator('.mrow').first.click(); p5.wait_for_timeout(600)
        check(fr.locator('#page').is_visible() and fr.locator('#closeApp').is_visible(), '説明書の 項目を 開ける（窓の 中で）')
        fr.locator('#closeApp').click(); p5.wait_for_timeout(500)
        mc = p5.evaluate("({ ov: !!document.querySelector('#manOv'), url: location.href, tab: document.querySelector('.tabbar button[aria-selected=true]').dataset.tab, gate: !!document.querySelector('#gateGo'), over: document.documentElement.classList.contains('manon') })")
        check(not mc['ov'] and mc['url'] == TESTURL and mc['tab'] == 'win5' and not mc['gate'] and not mc['over'], f'第4.62版：「アプリに戻る」で 窓が 閉じて、そのまま アプリ（開いた 時の 画面は 出ない）（{mc}）')
        # ② 実測④（と ③）に C層×非該当の 行を 出さない ／ ③ 見直し基準の 進み具合は 0 から（使う人が 入れた レースだけ）
        #   第4.123版：テンゲルデータの ときは 実測を 出さない → マザーデータ①（2つ目）に ファイルの データを 入れて 使う
        p5.click('.tabbar button[data-tab=stats]'); p5.wait_for_timeout(800)
        fx46 = p5.evaluate("(() => ({ body: document.querySelector('#statsBody').innerText, per: document.querySelector('#perChips').hidden, title: document.querySelector('#motherTitle').innerText, tables: document.querySelectorAll('#statsBody table').length }))()")
        check(fx46['per'] and fx46['tables'] == 0 and 'テンゲルデータの実測' in fx46['title'] and '中身（レースの数・実測①〜⑤）は見られないよ' in fx46['body'] and not re.search(r'\d+走', fx46['body']), f'第4.123版：テンゲルデータの ときは 実測（①〜⑦）と 見直し基準を 出さない（期間の ボタンも 隠す）（{fx46}）')
        p5.evaluate("(async () => { const L = TengelLocal.slots; const rows = L.rows(1).map(r => Object.assign({}, r, { id: r.id.replace('-m1-', '-m2-'), src: undefined })); await L.replace(2, rows, { source: 'excel', file: 'テスト.xlsx' }); await L.setActive(2); })()"); p5.wait_for_timeout(1500)
        p5.click('.tabbar button[data-tab=judge]'); p5.wait_for_timeout(300); p5.click('.tabbar button[data-tab=stats]'); p5.wait_for_timeout(1000)
        # 第4.291版：App Store版の 実測は ①〜⑤（④ レース判定 → ②）・見直し基準の 札は 出さない（仕組みが 分かる ので）
        st46 = p5.evaluate("(() => { const cards = [...document.querySelectorAll('#statsBody .card')]; const f = m => cards.find(c => (c.querySelector('h2') || {}).textContent.includes(m)); const c4 = f('区分ごとのレース判定'), c3 = f('推奨ゾーンの的中'), pr = f('見直し基準'); return { c4: c4 ? /C層×?①|C層[×・]非該当/.test(c4.innerText) : null, c4rows: c4 ? c4.querySelectorAll('tbody tr').length : 0, c3: c3 ? /C層①|C層・非該当/.test(c3.innerText) : null, pr: !!pr, h4: c4 ? c4.querySelector('h2').textContent : '', nm: c4 ? [...c4.querySelectorAll('tbody tr td:first-child')].map(e => e.textContent) : [] }; })()")
        check(st46['c4'] is False and st46['c4rows'] == 4 and st46['c3'] is False and st46['nm'][2:] == ['C層②', 'C層③'] and st46['h4'].startswith('② 区分ごとのレース判定'), f'第4.60版：実測の レース判定（第4.291版から ②）と ③ に C層①（第4.326版の 名前・前は C層×非該当）の 行は 出さない（A層・B層・C層②・C層③の 4行）（{st46}）')
        check(st46['pr'] is False, f'第4.291版：見直し基準の 進み具合は App Store版に 出さない（{st46}）')
        # ④「くわしく」→「詳しく」 ／ ⑦ 解放エフェクト（券種・マザーデータ・壁紙・ミッション）
        p5.click('.tabbar button[data-tab=set]'); p5.wait_for_timeout(500)
        check(p5.locator('#setPoints button[data-v=hist]').inner_text().strip() == '詳しく' and p5.evaluate("typeof TengelFx.unlock === 'function'"), '第4.60版：ポイントの「詳しく」→「詳しく」・TengelFx.unlock がある')
        p5.locator('#setCustom .ptitem[data-key="type:複勝"] [data-pt=unlock1]').click(); p5.wait_for_timeout(200)
        p5.locator('#setCustom .ptitem[data-key="type:複勝"] [data-pt=unlock2]').click()
        p5.wait_for_function("() => !!document.querySelector('.unlkt')", timeout=5000); p5.wait_for_timeout(120)      # 第4.168版：項目が 止まって から 出る（0.26秒〜）
        uf = p5.evaluate("({ unlk: !!document.querySelector('#setCustom .ptitem[data-key=\"type:複勝\"].unlk'), on: !!document.querySelector('#setCustom .ptitem[data-key=\"type:複勝\"].on'), burst: document.querySelectorAll('.unlkb i').length, text: (document.querySelector('.unlkt') || {}).innerText, css: !!document.querySelector('#fxUnlkCss') })")
        check(uf['unlk'] and uf['on'] and uf['burst'] >= 10 and uf['text'] == '解放！' and uf['css'], f'第4.60版：券種を 解放すると、その 項目の 上に 解放エフェクト（金の 輪と つや・粒・「解放！」）（{uf}）')
        p5.wait_for_timeout(2000)
        check(p5.evaluate("!document.querySelector('.unlk') && !document.querySelector('.unlkb') && !document.querySelector('.unlkt')"), '第4.60版：解放エフェクトは 2秒で 消える')
        ksid = p5.evaluate("(() => { const t = [...document.querySelectorAll('#setKisekae .kst.lock')].find(e => { const x = TengelKisekae.list().find(x => x.id === e.dataset.ks) || {}; return x.price && !x.ultra; }); return t ? t.dataset.ks : null; })()")   # ポイントで 解放する 壁紙（壁紙パックの カギは 買う・第4.280版：ウルトラパックも 先に 買う）
        p5.locator(f'#setKisekae .kst[data-ks="{ksid}"]').click(); p5.wait_for_timeout(300)
        p5.locator('#setKisekae [data-ksact=unlock]').click()
        try: p5.wait_for_function("() => !!document.querySelector('.unlkt')", timeout=6000)
        except Exception: pass
        p5.wait_for_timeout(300)
        kf = p5.evaluate(f"({{ unlk: !!document.querySelector('#setKisekae .kst[data-ks=\"{ksid}\"].unlk'), on: !!document.querySelector('#setKisekae .kst[data-ks=\"{ksid}\"].on'), text: (document.querySelector('.unlkt') || {{}}).innerText, cur: TengelKisekae.current() }})")
        check(kf['unlk'] and kf['on'] and kf['text'] == '解放！' and kf['cur'] == ksid, f'第4.60版：壁紙を 解放すると、その タイルの 上に 解放エフェクト（着せ替えも される）（{kf}）')
        p5.wait_for_timeout(2000)
        # ミッション：壁紙を 5枚（第4.147版：シルバー帯は 8 → 5枚。10,000P を 足して、安い 壁紙から 解放して から「受け取る」を 押す）→ 受け取った 行に エフェクト
        for _ in range(4): p5.locator('#setTest [data-test=pts]').click(); p5.wait_for_timeout(250)
        p5.evaluate("(async () => { const ts = TengelKisekae.list().filter(t => t.price && !TengelWallet.unlocked('theme:' + t.id)).sort((a, b) => a.price - b.price); let n = TengelKisekae.count(); for (const t of ts) { if (n >= 5) break; if (await TengelWallet.unlock('theme:' + t.id, t.price)) n++; } return n; })()")
        p5.wait_for_timeout(600)
        p5.locator('#setMission [data-pt=claim][data-id=mission-wall-silver]').click()
        try: p5.wait_for_function("() => !!document.querySelector('.unlkt')", timeout=6000)
        except Exception: pass
        p5.wait_for_timeout(200)
        mf = p5.evaluate("({ unlk: !!document.querySelector('#setMission .msrow[data-mid=mission-wall-silver].unlk'), text: (document.querySelector('.unlkt') || {}).innerText, done: document.querySelector('#setMission .msrow[data-mid=mission-wall-silver] .md').innerText })")
        check(mf['unlk'] and mf['text'] == '受け取り！' and mf['done'] == '受け取り済み', f'第4.60版：ミッションの「受け取る」でも、その 行の 上に 解放エフェクト（「受け取り！」）（{mf}）')
        # 第4.168版（まさちゃん 2026/11/14 01:26「マザーボード解放の時に、文字がおかしくなる時がある」）：解放エフェクトの 字は、項目が 止まって から 出す（画面が 動いて いる 途中の 場所に 出さない）・
        #   出た あとも 項目に ついて いく（画面を 動かしても ずれない）・もう 画面に ない 項目（かき直されて 外れた）には 出さない（画面の すみに 字が 出ない）
        p5.wait_for_timeout(2200); p5.evaluate("() => window.scrollTo(0, 0)"); p5.wait_for_timeout(400)
        uq = p5.evaluate("""async () => { const el = document.querySelector('#setCustom .ptitem[data-key="type:複勝"]'); const raf = () => new Promise(r => requestAnimationFrame(r)), wait = ms => new Promise(r => setTimeout(r, ms));
          const ctr = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, pos = e => [parseFloat(e.style.left), parseFloat(e.style.top)];
          el.scrollIntoView({ block: 'center' }); await wait(300);
          const t0 = performance.now(), ret = TengelFx.unlock(el, { text: '解放！' }), early = !!document.querySelector('.unlkt'); await wait(120); const at120 = !!document.querySelector('.unlkt');
          for (let i = 0; i < 300 && !document.querySelector('.unlkt'); i++) await raf();
          const t1 = performance.now() - t0, tx = document.querySelector('.unlkt'), bs = document.querySelector('.unlkb'); if (!tx) return { none: true, t1 };
          const a = [ctr(el), pos(tx)]; window.scrollBy(0, 60); await raf(); await raf(); await raf(); await raf();
          const b = [ctr(el), pos(tx), bs ? pos(bs) : null], fixed = getComputedStyle(tx).position;
          await wait(2000); const gone = !document.querySelector('.unlkt') && !document.querySelector('.unlkb') && !el.classList.contains('unlk');
          const ghost = document.createElement('div'); ghost.style.cssText = 'width:100px;height:40px'; document.body.appendChild(ghost); ghost.remove();      // もう 画面に ない 項目
          const r2 = TengelFx.unlock(ghost, {}); await wait(1800); const none2 = !document.querySelector('.unlkt') && !document.querySelector('.unlkb');
          window.scrollTo(0, 0); return { ret, early, at120, t1, a, b, fixed, gone, r2, none2 }; }""")
        dd = lambda q: max(abs(q[0][0] - q[1][0]), abs(q[0][1] - q[1][1])) if q and q[1] else 99
        check(not uq.get('none') and uq['ret'] is True and not uq['early'] and not uq['at120'] and 250 <= uq['t1'] <= 1700 and dd(uq['a']) < 1 and dd(uq['b']) < 1 and abs(uq['b'][0][1] - uq['a'][0][1]) > 30
              and (uq['b'][2] is None or max(abs(uq['b'][2][0] - uq['b'][0][0]), abs(uq['b'][2][1] - uq['b'][0][1])) < 1) and uq['gone'] and uq['none2'],
              f'第4.168版：解放エフェクトは 項目が 止まって から 出る（{uq.get("t1", 0):.0f}ミリ秒 あと・すぐには 出ない）・字は 項目の 真ん中（ずれ {dd(uq.get("a")):.2f}px）・画面を 60px 動かしても ついて いく（ずれ {dd(uq.get("b")):.2f}px）・'
              f'2秒で 消える・もう 画面に ない 項目には 出さない')
        ctx5.close()
        # ---- 第4.117版・第4.118版：神様極的中の 数え方（src.html の godCount → TengelFx.show の godN）。記録の 画面で 結果を 決める（ふつうの 流れ）----
        #   結果を 決めた さいごの 50レース（日付と 発走時刻の 順・この レースまで・この レースも 入れる）の 中の G・M の レース（第4.118版：前は 30レース・神様の 条件）。2つ以上 → 神様極的中。
        #   予約中・結果待ち・諦めた・締切済み・中止は 入れない・あとの 日付（同じ 日の あとの 発走）の レースも 入れない・
        #   的中エフェクト オフで 決めた レース（rsv.fx なし）も 記録から 決め直して 数える
        import copy as _copy
        mG = {}

        def markerG(source, q):
            op, key = q.get('op'), q.get('key')
            if op == 'set': mG[key] = q.get('value', '1'); return {'ok': True}
            if op == 'del': mG.pop(key, None); return {'ok': True}
            v = mG.get(key); return {'ok': True, 'has': v is not None, 'value': v}
        ctxG = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP'); ctxG.add_init_script(FAKE)
        ctxG.expose_binding('__saveBackup', lambda s, t: None); ctxG.expose_binding('__marker', markerG)
        pG = ctxG.new_page(); pG.on('pageerror', lambda e: errs.append('GK ' + str(e)))
        pG.goto(APPURL); pG.wait_for_timeout(1500); gate(pG); pG.wait_for_timeout(700)
        pG.evaluate("(() => { const o = TengelFx.show; TengelFx.show = s => { window.__gkSpec = JSON.parse(JSON.stringify(s)); return o(s); }; })()")
        pG.click('.tabbar button[data-tab=rec]'); pG.wait_for_timeout(600)
        H14 = [{'no': i, 'tan': round(i + 0.4, 1), 'fuku': None} for i in range(1, 15)]   # 馬番＝人気（11＝超大穴・8＝大穴）

        def grec(date, r, start, state, tri=(11, 8, 2), abandoned=False, fx=None, types=('3連単', '馬単')):
            # 第4.118版：3連単（3頭）と 馬単（はじめの 2頭）を 買って、結果が その 3頭 → 2つとも 当たり（M）。11・8・2 なら G・M
            d = _copy.deepcopy(b9c)
            for k in ('mem', 'pid', 'mslot', 'mid', 'umatanPay', 'sanrenPay'):
                d.pop(k, None)
            bets = {t: [list(tri) if t == '3連単' else list(tri[:2])] for t in types}
            d.update(id=date.replace('-', '') + '-oi-' + str(r).zfill(2), date=date, r=r, n=14, horses=H14, start=start, rname='神様テスト', types=list(types), amt={t: {'stake': 100, 'payout': None} for t in types}, stake=100 * len(types), payout=None, other='',
                     p1=None, p2=None, p3=None, n1=None, n2=None, n3=None)
            rs = {'state': state, 'at': '2026-09-01T00:00:00.000Z', 'key': f'{date}|神様テスト|1400|{start}', 'start': start}
            if state == 'closed':
                rs.update(by='time', word='')
            if state in ('given', 'closed'):
                d.update(types=[], amt={}, stake=None)
            else:
                rs.update(types=list(types), zones=_copy.deepcopy(b9c['rsv'].get('zones')), bets=bets, points=len(types), hp=None)
                if state == 'done':
                    jst = '返還' if abandoned else '的中'
                    rs.update(result={'p': [[], [], []] if abandoned else [[x] for x in tri], 'cancel': [], 'abandoned': abandoned, 'pay': {}}, judged={'state': jst, 'per': {t: jst for t in types}})
                    if fx:
                        rs['fx'] = fx
            d['rsv'] = rs
            return d
        CUR = grec('2026-09-30', 11, '20:10', 'reserved')
        G1 = grec('2026-09-10', 5, '15:00', 'done', fx='spg')                                     # G・M（3連単 11・8・2 ＋ 馬単 11→8）。出した 印は 前の 版の 超プレミアム神様的中（spg）の まま：数え方は 印を 見ない
        GX = grec('2026-09-15', 1, '12:00', 'done', fx='sgd', types=('3連単',))                   # G だけ（M で ない：3連単だけ）→ 数えない
        NS = [grec('2026-09-20', i + 1, '', 'done', tri=(1, 2, 3)) for i in range(48)]            # G で ない（的中・M）48レース（09/20・発走時刻なし＝その日の さいご）

        def gcycle(put, cur=CUR, rnd=0.99, shown=True):
            pG.evaluate("(a) => { TengelFx._rand = () => a; }", rnd)
            pG.evaluate("(l) => TengelLocal.putBets(l)", put + [cur]); pG.wait_for_timeout(500)
            pG.click('#rFilters [data-f=all]'); pG.wait_for_timeout(400)
            if pG.locator(f'#recList .rsvf[data-id="{cur["id"]}"]').count() == 0:
                pG.locator(f'#recList .rsvtop .lrow[data-id="{cur["id"]}"] .lmain').click(); pG.wait_for_timeout(500)
            pG.evaluate("(id) => { const f = document.querySelector('#recList .rsvf[data-id=\"' + id + '\"]'); [['p1', '11'], ['p2', '8'], ['p3', '2']].forEach(([k, v]) => { const i = f.querySelector('[data-k=' + k + ']'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); }); window.__gkSpec = null; }", cur['id'])
            pG.locator(f'#recList .rsvf[data-id="{cur["id"]}"] [data-act=rsave]').click()
            # 保存は 記録 → お知らせ → 連続の 数 → 演出 の 順（重い ときは 1秒より かかる）：演出が 出るまで（オフなら 記録が 決まって 少し あと まで）待つ
            if shown:
                pG.wait_for_function("() => window.__gkSpec !== null && !!TengelFx.current()", timeout=20000)
            else:
                pG.wait_for_function("(id) => { const b = TengelLocal.mem.bets.get(id); return !!(b && b.rsv && b.rsv.state === 'done'); }", arg=cur['id'], timeout=20000); pG.wait_for_timeout(2000)
            pG.wait_for_timeout(300)
            sp, cu = pG.evaluate('window.__gkSpec'), pG.evaluate('TengelFx.current()')
            sv = pG.evaluate("(id) => TengelLocal.mem.bets.get(id)", cur['id'])
            pG.evaluate('TengelFx.close()'); pG.wait_for_timeout(300)
            return (sp or {}).get('godN'), (cu or {}).get('kind'), (sv or {}).get('rsv', {}).get('state'), (sv or {}).get('rsv', {}).get('fx')
        r1 = gcycle(NS[:3] + [GX], rnd=0)
        check(r1 == (1, 'sgd', 'done', 'sgd'), f'神様極的中の 数え方（第4.118版）：G・M はこの レースだけ（他は 的中 3レースと G だけ（3連単だけ）の09/15）→ godN 1 → 超神様的中（第4.162版：超プレミアム神様的中は なし・乱数 0 でも くじなし）（{r1}）')
        r2 = gcycle([G1], rnd=0)
        check(r2 == (2, 'gk', 'done', 'gk'), f'09/10の G・M のレース＋この レース → godN 2 → 神様極的中・記録に 出した 印 gk（{r2}）')
        r3 = gcycle(NS[3:])
        check(r3 == (1, 'sgd', 'done', 'sgd'), f'間に G・M で ない 49レース（的中 48・09/15の G だけ）→ 09/10の G・M のレースは 51レース目で 外れる → godN 1 → 超神様的中（{r3}）')
        RS_, GV_ = grec('2026-09-25', 1, '18:00', 'reserved'), grec('2026-09-25', 2, '18:30', 'given')
        r4 = gcycle([grec('2026-09-20', 1, '', 'closed'), RS_, GV_])
        check(r4 == (2, 'gk', 'done', 'gk'), f'間の 1つを 締切済みに（他に 予約中・諦めた）→ 数えないので09/10の G・M のレースが ちょうど 50レース目 → godN 2 → 神様極的中（{r4}）')
        r4b = gcycle([NS[0], grec('2026-09-20', 2, '', 'done', tri=(1, 2, 3), abandoned=True)])
        check(r4b == (2, 'gk', 'done', 'gk'), f'締切済みを 戻して、他の 1つを 中止（全部 返還）に → 中止は 数えない → 50レース目 → godN 2 → 神様極的中（{r4b}）')
        r4c = gcycle([NS[1]])
        check(r4c == (1, 'sgd', 'done', 'sgd'), f'中止を 戻す → また 51レース目で 外れる → godN 1（{r4c}）')
        GF, GSL = grec('2026-10-01', 1, '10:00', 'done'), grec('2026-09-30', 12, '20:45', 'done')
        r5 = gcycle([grec('2026-09-10', 5, '15:00', 'given'), GF, GSL])
        check(r5 == (1, 'sgd', 'done', 'sgd'), f'後の レース（10/01・同じ 日の 後の発走 20:45）の G・M は数えない → godN 1（{r5}）')
        pG.evaluate("TengelFx.set({ effects: false })")
        r6 = gcycle([], shown=False)
        check(r6 == (None, None, 'done', None) and pG.locator('#fxOv').count() == 0, f'的中エフェクト オフ：演出も ボードも 出さず（show は 呼ばない）・記録は 決まる（出した 印なし）（{r6}）')
        pG.evaluate("TengelFx.set({ effects: true })")
        CUR2 = grec('2026-09-30', 13, '21:20', 'reserved')
        r7 = gcycle([grec('2026-09-30', 12, '20:45', 'given')], cur=CUR2)
        check(r7 == (2, 'gk', 'done', 'gk'), f'的中エフェクト オフで 決めた G・M のレース（出した 印なし）も 記録から 決め直して 数える → godN 2 → 神様極的中（{r7}）')
        pG.evaluate("(id) => { const d = JSON.parse(JSON.stringify(TengelLocal.mem.bets.get(id))); d.mem = { at: new Date().toISOString() }; return TengelLocal.putBets([d]); }", CUR2['id']); pG.wait_for_timeout(500)
        pG.click('#rFilters [data-f=all]'); pG.wait_for_timeout(500)
        mr = pG.locator(f'#recList .memtop .memrow[data-mid="{CUR2["id"]}"]')
        mrs = mr.locator('.s').inner_text() if mr.count() else ''
        check(mr.count() == 1 and mrs.startswith('神様極的中'), f'思い出のレース：神様極的中の レースは「神様極的中」（{mrs[:30]}）')
        mr.locator('.lmain').click(); pG.wait_for_timeout(1200)
        mo = pG.evaluate("(() => { const o = document.querySelector('#fxOv'); const z = o && o.querySelector('.rb .zrib'); return o ? { cls: o.className, frame: !!o.querySelector('.fxs.mem .ov.miss.quiet.mem.f-god'), t: o.querySelector('.rb.fz .bh').innerText, rib: z ? z.innerText.replace(/\\s+/g, '') : '', push: o.querySelectorAll('.push').length, vid: document.querySelectorAll('#fxOv video').length, dim: getComputedStyle(o.querySelector('.ov.mem .dim')).backgroundImage.slice(0, 15), info: TengelFx.memInfo() } : null; })()")
        check(mo is not None and 'k-gk' in mo['cls'] and mo['frame'] and mo['t'] == '神様極的中！！！' and mo['rib'] == '超大穴11大穴8が3連単に！' and mo['push'] == 0 and mo['vid'] == 0 and mo['dim'].startswith('radial-gradient') and mo['info'] == {'v': 'a', 'frame': 'god'},
              f'神様極的中の 思い出ボード：神様馬の わく（f-god）・見出し「神様極的中！！！」・帯は 超大穴と 大穴（PUSH・動画なし）（{mo}）')
        pG.evaluate('TengelFx.close()')
        ctxG.close()
        # ---- 第4.139版：上限 99,999P・あずかりポイント（まさちゃん 11/10 11:46「ポイントの上限は、99999までにして！」「事前に、99999まで入るようにして作ってみて！」・
        #      12:27「99999pに到達しながらサブスクに入っている人は、ミッションのところで超えてしまっているポイントが溜まっていくようにして！で、使って減った分は、溜まってるポイントから補充できるようによろしく！」）----
        mC = {}
        def markerC(source, q):
            op, key = q.get('op'), q.get('key')
            if op == 'set': mC[key] = q.get('value', '1'); return {'ok': True}
            if op == 'del': mC.pop(key, None); return {'ok': True}
            v = mC.get(key); return {'ok': True, 'has': v is not None, 'value': v}
        ctxC = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP'); ctxC.add_init_script(FAKE)
        ctxC.expose_binding('__saveBackup', lambda s, t: None); ctxC.expose_binding('__marker', markerC)
        pC = ctxC.new_page(); pC.on('pageerror', lambda e: errs.append('CAP ' + str(e)))
        pC.goto(TESTURL); pC.wait_for_timeout(1500); gate(pC); pC.wait_for_timeout(700)
        pC.click('.tabbar button[data-tab=set]'); pC.wait_for_timeout(300)
        CI = """() => { const b = TengelWallet.balance(), t = document.querySelector('#toast'), m = document.querySelector('#msBtn'), bd = m.querySelector('.mbd');
          return { total: b.total, pack: b.paid_pack, sub: b.paid_sub, free: b.free, hold: TengelWallet.hold(), avail: TengelWallet.avail(), pill: document.querySelector('#ptsPill').innerText.replace(/\\s+/g, ' '),
            badge: bd ? bd.innerText : '', toast: t && !t.hidden ? t.textContent : '' }; }"""
        pC.locator('#setTest [data-test=pts100]').click(); pC.wait_for_timeout(500)
        c1 = pC.evaluate(CI)
        hg = pC.evaluate("""() => { const R = s => document.querySelector(s).getBoundingClientRect(); const p = R('#ptsPill'), v = R('#ptsPill .pv'), l = R('#ptsPill .pl'), m = R('#manBtn'), br = R('header.top .brand'), rv = R('#rsvBtn');
          return { row: Math.abs(p.top - m.top) < 8 && Math.abs(p.top - br.top) < 12, inside: l.left >= p.left + 3 && v.right <= p.right - 3 && l.right <= v.left, manR: +(innerWidth - m.right).toFixed(1), pL: +p.left.toFixed(1), rvL: +rv.left.toFixed(1), cls: document.querySelector('#ptsPill').className, sw: document.documentElement.scrollWidth }; }""")
        check(c1['total'] == 999999 and c1['pill'] == 'ポイント 999,999P' and c1['hold']['total'] == 0 and '989,999P' in c1['toast'] and pC.evaluate('TengelPoints.CAP') == 999999,
              f'テスト版：「上限（999,999P）まで足す」→ ちょうど 999,999P（上の帯「ポイント 999,999P」）（{c1}）')
        check(hg['row'] and hg['inside'] and abs(hg['manR'] - 16) <= 1 and abs(hg['rvL'] - hg['pL']) <= 1 and hg['cls'] == '' and hg['sw'] <= 390,
              f'上の帯：999,999P でも 札の 中に 入る（「ポイント」と 数が 札の 中・つめない）・説明書は 同じ 段の 右はし・結果待ちの 左はしは 札と 同じ 線・横に はみ出さない（{hg}）')
        pC.locator('#setTest [data-test=pts]').click(); pC.wait_for_timeout(400)
        c2 = pC.evaluate(CI)
        check(c2['total'] == 999999 and 'いっぱい' in c2['toast'], f'上限の ときは「10,000P足す」を押しても 増えない（「いっぱい」と 知らせる）（{c2["toast"]}）')
        # 買う：上限を こえる パック・サブスクは 買う 前に 止める（App Store を よばない）
        pC.evaluate("window.__bridge = []"); pC.click('#ptsPill'); pC.wait_for_timeout(600)
        pb = pC.evaluate("""() => { const o = document.querySelector('#ptOv'); const dis = s => [...o.querySelectorAll(s + ' [data-pt=buy]')].map(b => b.disabled); o.querySelectorAll('[data-pt=buy]').forEach(b => b.click());
          return { pack: dis('#ptBuy'), sub: dis('#ptSub'), tb: o.querySelector('#ptBuy').innerText, ts: o.querySelector('#ptSub').innerText, det: o.querySelector('#ptDetail').innerText }; }""")
        pC.wait_for_timeout(300)
        buys = [x for x in pC.evaluate('window.__bridge') if x['name'] == 'iap' and x['payload'].get('op') == 'buy']
        check(pb['pack'] == [True] * 4 and pb['sub'] == [True] * 3 and '足すと超えるパックは買えないよ' in pb['tb'] and 'プランは始められないよ' in pb['ts'] and '今いっぱい' in pb['det'] and not buys,
              f'上限の とき：ポイントの 窓の「買う」4つ・「始める」3つは 押せない（わけを 出す）・App Store は よばない（{len(buys)}回）')
        pC.evaluate("TengelWallet.closePoints()"); pC.wait_for_timeout(200)
        # ミッション：入らない あいだは 受け取りを 待つ（消えない）
        pC.evaluate("() => { localStorage.setItem('tengel.tc', JSON.stringify({ v: 1, total: 80 })); document.dispatchEvent(new CustomEvent('tengel:tc')); }"); pC.wait_for_timeout(300)
        pC.evaluate("TengelWallet.claim('mission-tc-50')"); pC.wait_for_timeout(500)
        c3 = pC.evaluate(CI)
        check(c3['total'] == 999999 and c3['badge'] == '1' and '超えるよ' in c3['toast'] and 'ミッションは消えないよ' in c3['toast'] and not pC.evaluate("TengelWallet.events().some(e => e.id === 'mission-tc-50')"),
              f'上限の とき：ミッション（500P）は 受け取れない（後で 受け取れる・上の 数は 1のまま）（{c3["toast"]}）')
        # サブスクの 更新が 届く（上限）→ こえた ぶんは あずかりポイント
        pC.locator('#setTest [data-test=ptsub]').click(); pC.wait_for_timeout(600)
        c4 = pC.evaluate(CI)
        check(c4['total'] == 999999 and c4['hold'] == {'total': 12500, 'paid_sub': 12500, 'paid_pack': 0, 'free': 0} and c4['avail'] == 999999 and '預かったよ' in c4['toast'] and '12,500P' in c4['toast'] and c4['badge'] == '1' and c4['pill'] == 'ポイント 999,999P',
              f'上限の ときに サブスク12,500Pが 届く → 台帳は 999,999Pのまま・12,500Pは預かりポイント（知らせる・上の 数は まだ 増えない）（{c4["hold"]}）')
        pC.click('#msBtn'); pC.wait_for_timeout(600)
        HC = """() => { const c = document.querySelector('#msHoldCard'), b = c && c.querySelector('[data-pt=refill]'), r = c && c.querySelector('.msrow[data-mid=hold]');
          return c ? { hidden: c.hidden, first: document.querySelector('#msOv .msb').firstElementChild === c, h2: c.querySelector('h2').innerText, t: c.innerText.replace(/\\s+/g, ' '), dis: b ? b.disabled : null, can: r ? r.classList.contains('can') : null, msn: document.querySelector('#msOv .msn').innerText } : null; }"""
        h1 = pC.evaluate(HC)
        check(bool(h1) and not h1['hidden'] and h1['first'] and h1['h2'] == '預かりポイント' and '預かり中 12,500P' in h1['t'] and 'サブスクポイント 12,500P' in h1['t'] and '今はいっぱい' in h1['t'] and h1['dis'] is True and h1['can'] is False
              and '補充した日から30日' in h1['t'], f'ミッションの 窓の 一番 上に「預かりポイント」（預かり中 12,500P・サブスクポイント）。いっぱいの 間は「補充する」は 押せない（{h1 and h1["t"][-60:]}）')
        pC.evaluate("TengelWallet.closeMissions()"); pC.wait_for_timeout(200)
        # 使う（500P）→ あきが できる → 上の 数に 1つ ふえる → 補充する
        okU = pC.evaluate("TengelWallet.unlock('type:複勝', 500)"); pC.wait_for_timeout(500)
        c5 = pC.evaluate(CI)
        check(okU and c5['total'] == 999499 and c5['hold']['total'] == 12500 and c5['avail'] == 999999 and c5['badge'] == '2' and c5['pill'] == 'ポイント 999,499P', f'500P使う → 999,499P・上の「ミッション」の 数が 1 → 2（預かりを 補充できる）（{c5}）')
        pC.click('#msBtn'); pC.wait_for_timeout(600)
        h2 = pC.evaluate(HC)
        check(h2['dis'] is False and h2['can'] is True and '今補充できるのは500P' in h2['t'] and h2['msn'].endswith('受け取れるのが2つ！'), f'預かりポイント：「今 補充できるのは500P」・「補充する」が 押せる（{h2["msn"]}）')
        pC.locator('#msHoldCard [data-pt=refill]').click(); pC.wait_for_timeout(900)
        c6 = pC.evaluate(CI); h3 = pC.evaluate(HC)
        rel = pC.evaluate("TengelWallet.events().filter(e => e.from === 'hold').map(e => ({ id: e.id, kind: e.kind, bucket: e.bucket, amount: e.amount, days: Math.round((Date.parse(e.expires) - Date.parse(e.at)) / 86400000), product: e.product }))")
        check(c6['total'] == 999999 and c6['sub'] == 500 and c6['hold'] == {'total': 12000, 'paid_sub': 12000, 'paid_pack': 0, 'free': 0} and c6['badge'] == '1' and '補充したよ' in c6['toast'] and '500P' in c6['toast'] and '残り 12,000P' in c6['toast']
              and len(rel) == 1 and rel[0]['id'].startswith('rel-tx-test-') and rel[0]['id'].endswith('-1') and rel[0]['kind'] == 'sub' and rel[0]['bucket'] == 'paid_sub' and rel[0]['amount'] == 500 and rel[0]['days'] == 30 and rel[0]['product'] == 'jp.tengel.app.sub9200'      # 第4.230版：月12,500Pプランの 製品ID は 前の まま（sub9200）
              and '預かり中 12,000P' in h3['t'] and h3['dis'] is True,
              f'「補充する」→ 500Pが サブスクポイントに 入って 999,999P・預かり 12,000P（期限は 補充した日から30日・上の 数は 2 → 1）（{c6["toast"]}・{rel}）')
        pC.evaluate("TengelWallet.closeMissions()"); pC.wait_for_timeout(200)
        # ポイントの詳細・履歴に あずかりポイント
        pC.click('#ptsPill'); pC.wait_for_timeout(500)
        dt = pC.locator('#ptOv #ptDetail').inner_text().replace('\n', ' ')
        check('預かりポイント：12,000P' in dt and '「ミッション」で補充できるよ' in dt and '預かり 12,000P' in pC.evaluate("document.querySelector('#ptsPill').title"), 'ポイントの詳細に「預かりポイント：12,000P」（札の title にも）')
        pC.evaluate("TengelWallet.closePoints()"); pC.wait_for_timeout(200)
        pC.evaluate("() => { const b = document.querySelector('#setPoints [data-pt=show][data-v=hist]'); if (b.getAttribute('aria-pressed') !== 'true') b.click(); }"); pC.wait_for_timeout(400)
        hs = pC.evaluate("[...document.querySelectorAll('#setPoints .pthist li')].map(x => x.innerText.replace(/\\s+/g, ' '))")
        check(any('預かりポイントから補充（月12,500Pプラン' in x and x.endswith('+500P') for x in hs) and any('月12,500Pプラン（12,500Pは預かり）' in x for x in hs),
              f'履歴：「預かりポイントから補充（月12,500Pプラン…）+500P」・届いた 行は「月12,500Pプラン（12,500Pは預かり）」（{hs[:3]}）')
        # トレーニングセンターの 当たり（上限）→ あずかり（獲得ポイント）・同じ id は 2回 入らない
        g1 = pC.evaluate("TengelWallet.grant('tc-cap-1', 300, 'トレーニングセンターのお世話')"); pC.wait_for_timeout(400)
        c7 = pC.evaluate(CI); g2 = pC.evaluate("TengelWallet.grant('tc-cap-1', 300, 'トレーニングセンターのお世話')")
        check(g1 is True and g2 is False and c7['total'] == 999999 and c7['hold'] == {'total': 12300, 'paid_sub': 12000, 'paid_pack': 0, 'free': 300} and '預かったよ' in c7['toast'],
              f'上限の ときの トレーニングセンターの 当たり 300P → 消さずに 預かる（獲得ポイント）・同じ 当たりは 2回 入らない（{c7["hold"]}）')
        # あとから 届いた パック（上限）→ あずかり・台帳には 0P の できごと・取引は 終わらせる。返金 → あずかりも 消える
        pC.evaluate("window.__iap.finished = []; window.__nativeEvent('iap', { id: '7001', originalId: 'o7', product: 'jp.tengel.app.points1000', kind: 'pack', date: new Date().toISOString(), revoked: false })"); pC.wait_for_timeout(700)
        c8 = pC.evaluate(CI)
        e8 = pC.evaluate("(e => e && { amount: e.amount, held: e.held, kind: e.kind })(TengelWallet.events().find(e => e.id === 'tx-7001'))")
        check(c8['total'] == 999999 and c8['hold']['paid_pack'] == 800 and c8['hold']['total'] == 13100 and e8 == {'amount': 0, 'held': 800, 'kind': 'purchase'} and pC.evaluate("window.__iap.finished") == ['7001'] and '預かったよ' in c8['toast'],
              f'上限の ときに 届いた パック 800P → 預かり（購入ポイント）・台帳には 0Pの できごと（同じ 取引は 2回 入らない）・取引は 終わらせる（{e8}）')
        pC.evaluate("window.__nativeEvent('iap', { id: '7001', originalId: 'o7', product: 'jp.tengel.app.points1000', kind: 'pack', date: new Date().toISOString(), revoked: true, revokedAt: new Date().toISOString() })"); pC.wait_for_timeout(700)
        c9 = pC.evaluate(CI)
        check(c9['total'] == 999999 and c9['hold'] == {'total': 12300, 'paid_sub': 12000, 'paid_pack': 0, 'free': 300}, f'そのパックが 返金 → 預かりの 800Pも消える（他の 預かりは そのまま）（{c9["hold"]}）')
        # 足りなくて 使えない ときは、あずかりから 先に 補充してから 使う（「使えるか」は 財布＋あずかりで 見る）
        pC.evaluate("TengelWallet.unlock('test:big', 999600)"); pC.wait_for_timeout(400)
        c10 = pC.evaluate(CI)
        okA = pC.evaluate("TengelWallet.unlock('type:枠複', 500)"); pC.wait_for_timeout(500)
        c11 = pC.evaluate(CI)
        check(c10['total'] == 399 and c10['avail'] == 12699 and okA and c11['total'] == 399 + 12300 - 500 and c11['hold']['total'] == 0 and c11['badge'] == '1',
              f'財布 399P・預かり12,300Pのときに500Pの解放 → 預かりから 先に 補充（12,300P）してから 使う → 12,199P・預かり 0（{c10["total"]}／{c10["avail"]} → {c11["total"]}）')
        # あきが できた ので ミッションを 受け取れる・開き直しても あずかりは 残る
        pC.evaluate("TengelWallet.claim('mission-tc-50')"); pC.wait_for_timeout(500)
        check(pC.evaluate("TengelWallet.events().some(e => e.id === 'mission-tc-50')") and pC.evaluate('TengelWallet.total()') == 12199 + 500, 'あきが できたら 待っていた ミッション（500P）を受け取れる')
        pC.locator('#setTest [data-test=pts100]').click(); pC.wait_for_timeout(400); pC.locator('#setTest [data-test=ptsub]').click(); pC.wait_for_timeout(600)
        pC.reload(); pC.wait_for_timeout(1500); gate(pC); pC.wait_for_timeout(900)
        c12 = pC.evaluate(CI)
        check(c12['total'] == 999999 and c12['hold']['total'] == 12500 and c12['hold']['paid_sub'] == 12500 and pC.evaluate("TengelWallet.snapshot().hold.length") == 1, f'開き直しても 預かりポイントは 残る（台帳と 一緒に 保存・自動バックアップにも入る）（{c12["hold"]}）')
        ctxC.close()
        # ---- 第4.139版：ポイントを 不正に ふやせる 抜け穴を ふさぐ（まさちゃん 11/10 12:27「販売版で、ポイントを不正に増やせる抜け穴みたいのって今のテンゲルに存在する？防ぐための仕組みが必要ならアイディアを出してから組み込んでみて！」）----
        mS = {}
        def markerS(source, q):
            op, key = q.get('op'), q.get('key')
            if op == 'set': mS[key] = q.get('value', '1'); return {'ok': True}
            if op == 'del': mS.pop(key, None); return {'ok': True}
            v = mS.get(key); return {'ok': True, 'has': v is not None, 'value': v}
        ctxS = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale='ja-JP'); ctxS.add_init_script(FAKE)
        ctxS.expose_binding('__saveBackup', lambda s, t: None); ctxS.expose_binding('__marker', markerS)
        pS = ctxS.new_page(); pS.on('pageerror', lambda e: errs.append('SEC ' + str(e)))
        pS.goto(APPURL); pS.wait_for_timeout(1500); gate(pS); pS.wait_for_timeout(700)
        # ① 書きかえた バックアップの ファイル：ポイントの 台帳（auto の しるし つき）は 読まない・字は 無害に する（タグに ならない）
        XS = '"><i data-xss="1">X</i><img src="x" data-xss="2">'
        forged = {'app': 'tengel3', 'appVer': 'x', 'at': '2026-10-01T03:00:00.000Z', 'auto': True,
                  'wallet': {'id': 'wallet', 'v': 1, 'device': 'evil', 'events': [{'id': 'gift-first', 'kind': 'gift', 'bucket': 'free', 'amount': 1500, 'at': '2026-10-01T03:00:00.000Z'}, {'id': 'gift-x', 'kind': 'gift', 'bucket': 'free', 'amount': 98499, 'at': '2026-10-01T03:00:00.000Z'}], 'paid': [], 'counted': {}},
                  'bets': [{'id': 'xs' + str(i), 'date': '2026-10-0' + str(i + 1), 'venue': 'V' + XS, 'r': str(7 + i) + XS, 'rname': 'N' + XS, 'n': '14' + XS, 'types': ['馬単' + XS], 'n1': 5, 'n2': 2, 'n3': 1, 'p1': 3, 'p2': 1, 'p3': 2, 'stake': '600', 'payout': '0', 'horses': [],
                            'snap': {'L': 'A' + XS, 'kubun': 'A'}, 'rsv': {'state': st_, 'types': ['馬単'], 'bets': {'馬単' + XS: [[5, 2]]}, 'at': '2026-10-01T03:00:00.000Z', 'start': '23:59'}, 'mem': {'at': '2026-10-01T03:00:00.000Z', 'v': 'a'}}
                           for i, st_ in enumerate(['done', 'reserved', 'given'])],
                  'settings': {'zones': None}, 'slots': {'names': {'2': 'S' + XS}, 'active': 1, 'data': {}}}
        ffn = os.path.join(W, 't4', 'forged_backup.json'); open(ffn, 'w', encoding='utf8').write(json.dumps(forged, ensure_ascii=False))
        pS.click('.tabbar button[data-tab=set]'); pS.wait_for_timeout(300)
        t0 = pS.evaluate('TengelWallet.total()'); emp = pS.evaluate('TengelWallet.isEmpty()')
        pS.set_input_files('#pwaRestoreFile', ffn); pS.wait_for_timeout(1500)
        fi = pS.evaluate("""() => ({ total: TengelWallet.total(), ev: TengelWallet.events().map(e => e.id), bets: TengelLocal.mem.bets.size, info: document.querySelector('#pwaBkInfo').textContent,
          bad: [...TengelLocal.mem.bets.values()].filter(b => [b.r, b.venue, b.rname, b.n, (b.types || []).join(), Object.keys(b.rsv.bets).join(), (b.snap || {}).L].some(v => /[<>"'`]/.test(String(v)))).length,
          r: String([...TengelLocal.mem.bets.values()].map(b => b.r)[0]) })""")
        check(emp and t0 == 8000 and fi['total'] == 8000 and fi['ev'] == ['gift-first'] and fi['bets'] == 3 and '記録3件を戻したよ' in fi['info'] and 'ポイント' not in fi['info'],
              f'抜け穴①：書きかえた バックアップ（ポイントの 台帳 99,999P と auto の印）を「バックアップから戻す」で 読ませても ポイントは 増えない（記録だけ 戻る）（{fi["total"]}P・{fi["info"][:40]}）')
        check(fi['bad'] == 0 and '＜' in fi['r'] and '”' in fi['r'], f'ファイルから 読んだ 字は < > " \' ` を 全角に 変えてから入れる（数の 欄・券種の 名前・見出しの 名前も）（{fi["r"][:24]}…）')
        XN = "() => document.querySelectorAll('[data-xss]').length"
        pS.click('.tabbar button[data-tab=rec]'); pS.wait_for_timeout(500)
        pS.evaluate("() => { const b = document.querySelector('button[data-ym=m][data-v=\"0\"]'); if (b) b.click(); }"); pS.wait_for_timeout(500)
        x1 = pS.evaluate(XN); seen1 = pS.evaluate("() => (document.body.innerText.match(/data-xss/g) || []).length")
        pS.evaluate("() => { document.querySelectorAll('#recList details').forEach(d => { d.open = true; }); const r = document.querySelector('#recList .lrow .lmain'); if (r) r.click(); }"); pS.wait_for_timeout(500)
        x2 = pS.evaluate(XN)
        pS.evaluate("() => document.querySelector('#rsvBtn').click()"); pS.wait_for_timeout(600); x3 = pS.evaluate(XN)
        pS.evaluate("() => { const b = document.querySelector('.tgov [data-ms=close], .tgov .btn'); if (b) b.click(); }"); pS.wait_for_timeout(300)
        pS.evaluate("() => document.querySelector('.tabbar button[data-tab=stats]').click()"); pS.wait_for_timeout(500); x4 = pS.evaluate(XN)
        pS.evaluate("() => document.querySelector('.tabbar button[data-tab=set]').click()"); pS.wait_for_timeout(500); x5 = pS.evaluate(XN)
        check(seen1 >= 3 and [x1, x2, x3, x4, x5] == [0, 0, 0, 0, 0], f'読ませた 字は どの 画面でも タグに ならない（字として 出る：記録の 一覧・開いた 行・結果待ちの 窓・実測・設定）（字 {seen1}個・タグ {[x1, x2, x3, x4, x5]}）')
        # 台帳に じかに 入った おかしな 字（前の 版の データなど）でも、記録の 一覧の R・層の 札は タグに ならない
        pS.evaluate("""(C) => TengelLocal.putBets([{ id: 'xsraw', date: '2026-10-05', venue: 'V', r: '9' + C, rname: 'N', n: 14, types: ['馬単'], n1: 5, n2: 2, n3: 1, p1: 3, p2: 1, p3: 2, stake: '600', payout: '0', horses: [], snap: { L: 'B' + C, kubun: 'B' },
          rsv: { state: 'done', types: ['馬単'], bets: { '馬単': [[5, 2]] }, result: { p: [[5], [2], [1]] }, fx: 'miss', at: new Date().toISOString() }, mem: { at: new Date().toISOString(), v: 'a' } }])""", XS); pS.wait_for_timeout(400)
        pS.evaluate("() => document.querySelector('.tabbar button[data-tab=rec]').click()"); pS.wait_for_timeout(600)
        check(pS.evaluate(XN) == 0 and pS.evaluate("() => (document.querySelector('#recList').innerText.match(/data-xss/g) || []).length") >= 2, '台帳に じかに 入った 字でも、記録の 一覧の R・層の 札は 字として 出る（タグに ならない）')
        # 第4.211版（まさちゃん 11/22 21:36「抜け穴は無いか全部細かく徹底的に確認して！」）：じかに 入った 字（層の 札・券種の 名前・組の 馬番・3連単の 組番）でも、
        #   予約済み・結果待ちの 窓／そこから 開いた 判定画面の 人気順位の 表／記録の 行の 組の 一覧で タグに ならない（前は この 4か所が 字を そのまま 画面に 入れて いた）
        XS2 = '"\'><i data-xss="1">X</i>'
        pS.evaluate("""async (C) => {
          const now = new Date().toISOString(), d = new Date(), ym = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
          const horses = Array.from({ length: 14 }, (_, i) => ({ no: i + 1, tan: +(1.8 + i * 2.7).toFixed(1), fuku: null }));
          const mk = (i, state) => ({ id: 'xsrsv' + i, date: ym + '-0' + (i + 1), venue: 'V', r: 7 + i, rname: 'N', n: 14, dist: 1200, surface: 'ダ', baba: '良', tan1: 1.8, s1: 30.5, s5: 60.2, s10: 90.4, s1combo: '6-2-10' + C, s5combo: '1-2-3' + C, s10combo: '3-2-1' + C,
            horses: horses, types: ['馬単'], n1: 5, n2: 2, n3: 1, p1: 3, p2: 1, p3: 2, stake: '600', payout: '0', start: '23:5' + i, snap: { L: 'B' + C, kubun: 'B', zones: [] },
            rsv: { state: state, types: ['馬単' + C], bets: { ['馬単' + C]: [[5, 2], ['3' + C, 1]] }, legs: [{ k: 'x' + C, l: 'L' + C, a: ['5' + C], b: [2] }], at: now, start: '23:5' + i, result: state === 'done' ? { p: [[5], [2], [1]] } : undefined, fx: state === 'done' ? 'miss' : undefined }, updatedAt: now, createdAt: now });
          await TengelLocal.putBets([mk(0, 'reserved'), mk(1, 'done')]); }""", XS2); pS.wait_for_timeout(500)
        TXN = "(sel) => ((document.querySelector(sel) || {}).innerText || '').split('data-xss').length - 1"
        pS.evaluate("() => document.querySelector('#rsvBtn').click()"); pS.wait_for_timeout(700)
        pS.evaluate("() => document.querySelectorAll('#rsvOv details').forEach(d => { d.open = true; })"); pS.wait_for_timeout(200)
        r1 = [pS.evaluate(XN), pS.evaluate(TXN, '#rsvOv')]
        pS.evaluate("() => { const b = [...document.querySelectorAll('#rsvOv .rvcard')].filter(c => c.dataset.id === 'xsrsv0')[0]; if (b) b.querySelector('[data-rv=open]').click(); }"); pS.wait_for_timeout(900)
        r2 = [pS.evaluate(XN), pS.evaluate("() => ((document.querySelector('#result .rankbox') || {}).innerText || '').split('data→xss').length - 1"), pS.evaluate("() => !!document.querySelector('#result .rankbox')")]      # 組番の「-」は「→」に なる（data→xss）
        pS.evaluate("() => document.querySelector('.tabbar button[data-tab=rec]').click()"); pS.wait_for_timeout(600)
        pS.evaluate("() => { const b = document.querySelector('button[data-ym=m][data-v=\"0\"]'); if (b) b.click(); }"); pS.wait_for_timeout(400)      # 年間（今月の 記録も 出る）
        pS.evaluate("() => { document.querySelectorAll('#recList details').forEach(d => { d.open = true; }); document.querySelectorAll('#recList .lrow').forEach(r => { if (/^xsrsv/.test(r.dataset.id || '')) { const b = r.querySelector('.lmain'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); } }); }"); pS.wait_for_timeout(700)
        pS.evaluate("() => document.querySelectorAll('#recList details').forEach(d => { d.open = true; })"); pS.wait_for_timeout(200)
        r3 = [pS.evaluate(XN), pS.evaluate("() => [...document.querySelectorAll('#recList .betrow .bt')].filter(e => e.textContent.indexOf('data-xss') >= 0).length")]
        check(r1[0] == 0 and r1[1] >= 4 and r2[0] == 0 and r2[2] and r2[1] == 3 and r3[0] == 0 and r3[1] >= 1,
              f'じかに 入った 字でも タグに ならない：予約済み・結果待ちの 窓（層の 札・券種・組：タグ {r1[0]}・字 {r1[1]}）・そこから 開いた 判定画面の 人気順位の 表（3連単の 組番：タグ {r2[0]}・字 {r2[1]}）・記録の 行の 組の 一覧（タグ {r3[0]}・字 {r3[1]}）')
        pS.evaluate("() => document.querySelector('.tabbar button[data-tab=rec]').click()"); pS.wait_for_timeout(300)
        # ② タグに 書いた スクリプト（onerror など）は 動かない（Content-Security-Policy）・ページに タグの スクリプトは ない
        csp = pS.evaluate("(document.querySelector('meta[http-equiv=\"Content-Security-Policy\"]') || {}).content || ''")
        pS.evaluate("() => { window.__xssRan = 0; const d = document.createElement('div'); d.id = 'cspProbe'; d.innerHTML = '<img src=\"missing-x.png\" onerror=\"window.__xssRan = 1\"><button id=\"cspBtn\" onclick=\"window.__xssRan = 2\">x</button>'; document.body.appendChild(d); document.querySelector('#cspBtn').click(); }")
        pS.wait_for_timeout(700)
        ran = pS.evaluate("window.__xssRan"); pS.evaluate("document.querySelector('#cspProbe').remove()")
        html_app = open(os.path.join(SRV, 'APP', 'index.html'), encoding='utf8').read()
        inl = re.findall('[\\s"\'<]on[a-z]{3,14}\\s*=\\s*["\'\\\\]', html_app)
        check(csp == "script-src-attr 'none'; base-uri 'none'; object-src 'none'" and ran == 0 and not inl and html_app.index('Content-Security-Policy') < html_app.index('<script'),
              f'抜け穴②の 守り：App Store版の ページは タグに 書いた スクリプト（onerror・onclick）を 動かさない（{csp}・動いた {ran}・ページの 中の タグの スクリプト {len(inl)}個）')
        check('Content-Security-Policy' not in open(os.path.join(SRV, 'TENGEL', 'index.html'), encoding='utf8').read(), 'Web版の ページにはこの 守りを 入れて いない（App Store版だけ）')
        # ③ ミッション（記録の 数）：200P の 読み込み 1回で 数える のは 1レースだけ（日付・R を 手で かえて 何レースも 数えさせない）
        rc = pS.evaluate("""async () => {
          const W = TengelWallet, n0 = W.countedN(), t0 = W.total();
          const a = await W.readCharge({ form: { date: '2026-10-20', venue: 'あ', r: 8 }, ocr: { date: '2026-10-20', venue: 'あ', r: 8 } });
          const c1 = await W.countRace({ date: '2026-10-20', venue: 'あ', r: 8, pid: a.pid });
          const c2 = await W.countRace({ date: '2026-10-20', venue: 'あ', r: 9, pid: a.pid });        // Rをかえた
          const c3 = await W.countRace({ date: '2026-10-21', venue: 'あ', r: 8, pid: a.pid });        // 日付を かえた
          const c4 = await W.countRace({ date: '2026-10-20', venue: 'い', r: 8, pid: a.pid });        // 開催場を かえた
          const c5 = await W.countRace({ date: '2026-10-20', venue: 'あ', r: 8, pid: a.pid });        // 同じレースを もう一度
          const n1 = W.countedN();
          const b = await W.readCharge({ form: { date: '2026-10-20', venue: 'あ', r: 9 }, ocr: { date: '2026-10-20', venue: 'あ', r: 9 } });
          const c6 = await W.countRace({ date: '2026-10-20', venue: 'あ', r: 9, pid: b.pid });
          return { a: [a.ok, a.charged], b: [b.ok, b.charged], c: [c1, c2, c3, c4, c5, c6], n: [n0, n1, W.countedN()], spent: t0 - W.total() }; }""")
        check(rc['a'] == [True, True] and rc['b'] == [True, True] and rc['c'] == [True, False, False, False, False, True] and rc['n'] == [0, 1, 2] and rc['spent'] == 2000,
              f'抜け穴③：1回の 読み込み（1,000P）で 数える のは1レースだけ。同じ 読み込みの 印で R・日付・開催場を 変えた 記録は 数えない（別の 読み込みを したレースは 数える）（{rc}）')
        # ④ 年：2026〜2036年を いつも 選べる（まさちゃん 11/10 12:47「年号2036年までできるようにして！」）
        pS.evaluate("() => document.querySelector('.tabbar button[data-tab=rec]').click()"); pS.wait_for_timeout(500)
        ys = pS.evaluate("[...document.querySelectorAll('#v-rec select[data-ym=y] option')].map(o => o.textContent)")
        pS.select_option('#v-rec select[data-ym=y]', '2036'); pS.wait_for_timeout(500)
        y2 = pS.evaluate("({ ttl: document.querySelector('#v-rec .ym-top .ttl').innerText, sel: document.querySelector('#v-rec select[data-ym=y]').value, empty: (document.querySelector('#recList .empty .big') || {}).innerText || '' })")
        pS.evaluate("() => document.querySelector('.tabbar button[data-tab=stats]').click()"); pS.wait_for_timeout(500)
        ys2 = pS.evaluate("[...document.querySelectorAll('#v-stats select[data-ym=y] option')].map(o => o.textContent)")
        check(ys == [f'{y}年' for y in range(2026, 2037)] and y2['ttl'].startswith('2036年') and y2['sel'] == '2036' and 'まだないよ' in y2['empty'] and ys2 == ys,
              f'年：2026年〜2036年（11個・古い 順）を 選べる・2036年を 選ぶと その 年に なる（記録タブ・実測タブ）（{ys[0]}〜{ys[-1]}・{y2}）')
        # ⑤ 台帳の ならび（第4.139版）：その日 1回 使った あとに ポイントが 届いても、そのあと 使った ぶんは へる（前は その日の のこりが 0P で 読めた）
        so = pS.evaluate("""async () => {
          const W = TengelWallet, rd = r => W.readCharge({ form: { date: '2026-10-22', venue: 'う', r }, ocr: { date: '2026-10-22', venue: 'う', r } });
          let r = 1; while (W.total() >= 1000 && r < 40) await rd(r++);                // のこりが1,000Pより少なくなるまで 読む（第4.261版：読み込み 1,000P）
          const low = W.total();
          await W.grant('sec-order-1', 1100, 'テスト');                                  // そのあとで 1,100Pが 届く（第4.261版：前は 900P・読み込み1,000Pが かならず 1回はできる 数）
          const t1 = W.total(), got = [];
          for (let i = 0; i < 5; i++) { const x = await rd(50 + i); got.push(x.ok && x.charged ? 1 : 0); }
          const ev = W.events();
          return { low, t1, got, total: W.total(), sp: ev.filter(e => e.kind === 'spend').map(e => e.amount), ns: ev.map(e => e.n) }; }""")
        kS = so['t1'] // 1000
        check(so['low'] < 1000 and so['t1'] == so['low'] + 1100 and kS >= 1 and so['got'] == [1] * kS + [0] * (5 - kS) and so['total'] == so['t1'] - 1000 * kS and len(so['sp']) >= 2 and so['sp'][-1] == -1000 * kS
              and sorted(so['ns']) == list(range(1, len(so['ns']) + 1)),
              f'抜け穴⑤：使った後に 届いた 1,100P も、使えば 減る（{so["t1"]}P → 読めるのは {kS}回だけ → {so["total"]}P）・届いた後の「使った」は 新しい 1件・できごとに 書いた 順の 番号（{so}）')
        # ⑥ 読み直しの 見分け（第4.140版・11/10 14:22 まさちゃん「きびしくする（人気の並びが前とぜんぜん違ったら200P。同じレースの読み直しは0Pのまま）これで！」）：
        #    切り取った 画像（日付・R が 写って いない）で 別の レースを 読むと、前は 入力の 日付・R で 同じ レースと 見て 0P だった → 読んだ 単勝の 表が ぜんぜん ちがえば 200P
        fpq = pS.evaluate("""async () => {
          const W = TengelWallet; await W.grant('sec-fp-1', 6000, 'テスト'); const t0 = W.total(), out = [];      // 第4.261版：読み込み 1,000P × 4回 ＝ 4,000P ＋ この あとの 画面で 2回 ＝ 2,000P（前は 4,800P 足した）
          const rows = a => a.map((t, i) => ({ no: i + 1, tan: String(t) }));
          const A = rows([12.4, 4.1, 31.5, 9.8, 18.2, 2.4, 7.6, 54.0, 25.9, 6.3, 14.7, 88.6]), A2 = rows([13.1, 3.8, 35.2, 10.4, 16.9, 2.6, 7.1, 61.3, 24.0, 6.8, 15.5, 97.4]);
          const B = rows([3.3, 45.2, 5.8, 120.4, 2.2, 66.1, 15.5, 8.9, 4.7, 30.3, 99.9, 11.1]), C = rows([31, 77, 12.8, 5.4, 190, 15, 9.1, 6.7, 21.5, 44, 2.2, 3.9]);      // A・A2・B の どれとも 人気の 順が ぜんぜん ちがう（相関 −0.39〜−0.46）
          const K = { date: '2026-10-25', venue: 'え', r: 3 }, K2 = { date: '2026-10-25', venue: 'え', r: 4 };
          const rd = async (form, ocr, r) => { const x = await W.readCharge({ form, ocr, rows: r }); out.push([x.ok, !!x.charged, x.free || '', !!x.diff].join()); return x; };
          const a = await rd(K, K, A);                                   // 1) 3Rを 読む：200P
          await rd({ ...K, pid: a.pid }, {}, A2);                        // 2) 同じレース（オッズが 動いた・画像に 日付や R なし）：0P
          const b = await rd({ ...K, pid: a.pid }, {}, B);               // 3) 切り取った 別の レース（入力は 3R のまま）：200P（別の レースと して）
          await rd({ ...K, pid: b.pid }, {}, B);                         // 4) その 読み直し：0P
          await rd({ ...K2, pid: b.pid }, {}, B);                        // 5) 入力の Rを 4R に 直して 同じ 表：0P（その 読み込みが 4R の読み込みに なる）
          await rd(K, K, A2);                                            // 6) 3Rを しるし なしで：0P
          await rd(K2, K2, B);                                           // 7) 4Rを しるし なしで：0P
          const c = await rd(K, {}, C);                                  // 8) 入力は 3R・別の 表（しるし なし）：200P（別の レースと して）
          await rd(K2, {}, C);                                           // 9) 入力は 4R・その 表（しるし なし）：8) の読み込みは レースが わからないので 出さない → 4Rの 表と ちがう → 200P
          await rd(K, {}, null);                                         // 10) 単勝の 表が ない 読み込み（3連単だけ）：くらべられない → 0P
          const n0 = W.countedN(), c1 = await W.countRace({ date: '2026-10-25', venue: 'え', r: 7, pid: c.pid });   // 8) の読み込みで 7R の記録を 保存 → 7R の読み込みに なる
          await rd({ date: '2026-10-25', venue: 'え', r: 7 }, {}, C);    // 11) 7Rを しるし なしで：0P
          return { out, spent: t0 - W.total(), counted: [c1, W.countedN() - n0] }; }""")
        check(fpq['out'] == ['true,true,,false', 'true,false,session,false', 'true,true,,true', 'true,false,session,false', 'true,false,session,false', 'true,false,same,false', 'true,false,same,false',
                             'true,true,,true', 'true,true,,true', 'true,false,same,false', 'true,false,same,false'] and fpq['spent'] == 4000 and fpq['counted'] == [True, 1],
              f'抜け穴⑥：読み直しは 中身も 見る。同じレース（オッズが 動いた だけ）は 0P・切り取った 別の レースは 1,000P・その 読み直しは0P・入力の Rを 直して 読み直しても 0P・記録を 保存するとそのレースの読み込みに なる（{fpq}）')
        # 画面でも：9R を 読む（200P）→ 日付・R の 写って いない 別の レースの 表（200P・わけを 出す）→ もう一度（0P）→ 9R（0P）
        def lines_other(src, head=True):      # 別の レース：単勝の 数を ぜんぶ かえる（head=False＝いちばん 上の 2行＝開催場・R・日付を 切り取る）
            alt = iter(['3.3', '45.2', '5.8', '120.4', '2.2', '66.1', '15.5', '8.9', '4.7', '30.3', '99.9', '11.1'])
            out = []
            for l in src:
                if not head and ('競走' in l['text'] or '発走' in l['text']): continue
                out.append(dict(l, text=next(alt)) if 0.66 < l['x'] < 0.71 and re.fullmatch(r'\d+\.\d', l['text']) else l)
            return out
        pS.evaluate("() => document.querySelector('.tabbar button[data-tab=judge]').click()"); pS.wait_for_timeout(400)
        def readS(lines):
            pS.evaluate("window.__ocrLines = %s" % json.dumps([lines], ensure_ascii=False))
            pS.set_input_files('#ocrFile', [os.path.join(OCR_DIR, 'a_tanfuku_waku.jpg')]); pS.wait_for_timeout(1900)
            return pS.evaluate("({ total: TengelWallet.total(), msg: document.querySelector('#ocrMsg').innerText, r: document.querySelector('#fR').value, tan6: (JSON.parse(localStorage.getItem('tengel.form')).rows.find(x => x.no === 6) || {}).tan })")
        u0 = pS.evaluate('TengelWallet.total()')
        u1 = readS(OCR_LINES['a_tanfuku_waku']); u2 = readS(lines_other(OCR_LINES['a_tanfuku_waku'], head=False)); u3 = readS(lines_other(OCR_LINES['a_tanfuku_waku'], head=False)); u4 = readS(OCR_LINES['a_tanfuku_waku'])
        check(u1['total'] == u0 - 1000 and u1['tan6'] == '2.4' and '別のレース' not in u1['msg'], f'画面：9Rを 読む → 1,000P（{u0} → {u1["total"]}）')
        check(u2['total'] == u0 - 2000 and u2['tan6'] == '66.1' and u2['r'] == '9' and '人気の並びが全然違うので、別のレースとして1,000P使ったよ' in u2['msg'],
              f'画面：日付・Rの 写っていない 別の レースの 表 → 1,000P・わけを 出す（{u2["msg"][-70:]}）')
        check(u3['total'] == u0 - 2000 and '同じレースの読み直しなので0P' in u3['msg'] and u4['total'] == u0 - 2000 and u4['tan6'] == '2.4' and '0P' in u4['msg'], f'画面：その 表を もう一度 → 0P・9Rの 表を もう一度 → 0P（{u3["total"]}・{u4["total"]}）')
        # ⑥の2 第4.212版（まさちゃん 11/23 10:12「⑦単勝5連勝も、1レースごとに400P消費するようにして！」）：5連の 入力の 中の 読み込みも 1レースごとに 400P（第4.230版：800P）
        #    （前は 1つの 予想で 200P ＝ 5連の 入力の 中なら その 日は 何レース 読んでも 0P だった）。同じ レースの 読み直しは 0P・ふつうの 判定で 読んだ レースを 入れても 0P
        pS.evaluate("TengelWallet.grant('sec-w5-1', 4000, 'テスト')"); pS.wait_for_timeout(200)      # 第4.261版：読み込み 1,000P × 4回（前は 3,000P）
        pS.evaluate("() => document.querySelector('.tabbar button[data-tab=win5]').click()"); pS.wait_for_timeout(500)
        pS.locator('#v-win5 [data-w5act=edit][data-i="0"]').click(); pS.wait_for_timeout(600)
        # 第4.254版（まさちゃん 11/30 13:40「三枚目単勝5連勝は、単勝5連勝のページでのみ表示されるようにして！通常判定のページには表示しないで！読み込みも、単勝5連勝と通常の判定は別にして！」）：
        #   判定画面へ 行かない ＝ 単勝5連勝の ページの 上（#w5Edit）に 入力の 欄（判定と 同じ 欄を 借りる）。判定の 入力（tengel.form）は かわらない
        f0 = pS.evaluate("JSON.parse(localStorage.getItem('tengel.form'))")
        w5b = pS.evaluate("({ edit: (JSON.parse(localStorage.getItem('tengel.w5edit')) || {}).n, ed: !document.querySelector('#w5Edit').hidden && !!document.querySelector('#w5Edit .input-col #ocrFile'), body: document.querySelector('#w5Body').hidden, judge: !document.querySelector('#v-judge').hidden, tab: document.querySelector('.tabbar button[data-tab=win5]').getAttribute('aria-selected') })")
        v0 = pS.evaluate('TengelWallet.total()')
        wtag = "() => TengelWallet.snapshot().paid.filter(e => e.ws).map(e => e.ws.replace(/^w5:[^:]*:/, '') + ':' + e.r).sort()"
        x1 = readS(lines_r(OCR_LINES['a_tanfuku_waku'], 1)); tg1 = pS.evaluate(wtag)
        x1b = readS(lines_r(OCR_LINES['a_tanfuku_waku'], 1))
        check(w5b == {'edit': 1, 'ed': True, 'body': True, 'judge': False, 'tab': 'true'} and x1['total'] == v0 - 1000 and '1,000P使ったよ' in x1['msg'] and x1['r'] == '1' and tg1 == ['1:1'] and x1b['total'] == v0 - 1000 and '同じレースの読み直しなので0P' in x1b['msg'],
              f'5連の 1レース目に 1Rを 読む → 1,000P（{v0} → {x1["total"]}）・読み込みに 5連の 1レース目の しるし（{tg1}）・読み直しは0P')
        pS.locator('#w5Edit [data-w5go="2"]').click(); pS.wait_for_timeout(500)
        x2 = readS(lines_r(OCR_LINES['a_tanfuku_waku'], 2)); tg2 = pS.evaluate(wtag)
        check(pS.evaluate("(JSON.parse(localStorage.getItem('tengel.w5edit')) || {}).n") == 2 and x2['total'] == v0 - 2000 and '1,000P使ったよ' in x2['msg'] and x2['r'] == '2' and tg2 == ['1:1', '2:2'],
              f'5連の 2レース目に 2Rを 読む → また 1,000P（前の 版は 同じ 予想の 中は 0P）（{x1["total"]} → {x2["total"]}・しるし {tg2}）')
        x3 = readS(OCR_LINES['a_tanfuku_waku']); tg3 = pS.evaluate(wtag)
        check(x3['total'] == v0 - 2000 and x3['r'] == '9' and '同じレースの読み直しなので0P' in x3['msg'] and tg3 == ['1:1', '2:9'],
              f'ふつうの 判定で 読んだ 9Rを 5連の 2レース目に 入れる → 0P（同じレースは どちらで 読んでも 1回だけ）・2レース目の しるしは 9R の読み込みへ（{tg3}）')
        x4 = readS(lines_r(OCR_LINES['a_tanfuku_waku'], 2)); tg4 = pS.evaluate(wtag)
        check(x4['total'] == v0 - 2000 and x4['r'] == '2' and '0P' in x4['msg'] and tg4 == ['1:1', '2:2'], f'もう 1回 2R にもどす → 0P（もう 読んだレース）（{x4["total"]}・{tg4}）')
        w5api = pS.evaluate("""async () => {
          const W = TengelWallet, t0 = W.total(), D = '2026-11-01';
          const a = await W.readCharge({ form: { date: D, venue: 'か', r: 1 }, ocr: { date: D, venue: 'か', r: 1 }, w5: { date: D, n: 3 } });            // 5連の 3レース目：1,000P
          const b = await W.readCharge({ form: { date: D, venue: 'か', r: 1 }, ocr: {}, w5: { date: D, n: 3 } });                                   // 画像に Rが 写っていない 読み直し：0P
          const c = await W.readCharge({ form: { date: D, venue: 'か', r: 1 }, ocr: { date: D, venue: 'か', r: 1 } });                               // ふつうの 判定で 同じレース：0P
          const d = await W.readCharge({ form: { date: D, venue: 'か', r: 2 }, ocr: { date: D, venue: 'か', r: 2 }, w5: { date: D, n: 3 } });            // 3レース目に 別の レース：1,000P
          const s = W.snapshot(), ev = s.events.filter(e => e.kind === 'spend').slice(-1)[0];
          return { out: [a, b, c, d].map(x => [x.ok, !!x.charged, x.free || ''].join()), spent: t0 - W.total(), what: ev && ev.what, cost: [W.COST.read, W.COST.w5] }; }""")
        check(w5api['out'] == ['true,true,', 'true,false,session', 'true,false,same', 'true,true,'] and w5api['spent'] == 2000 and w5api['cost'] == [1000, 1000] and '単勝5連勝の読み込み' in str(w5api['what']),
              f'5連の 読み込み（財布の 口）：1レース目 1,000P・読み直し 0P・ふつうの 判定で 同じレース 0P・同じ 枠に 別の レース 1,000P（履歴は「5連の予想の読み込み …」）（{w5api}）')
        f1 = pS.evaluate("JSON.parse(localStorage.getItem('tengel.form'))")
        check(f1 == f0, f'第4.254版：5連の 入力の 中で 読んでも 判定の 入力（tengel.form）は かわらない（{f0.get("r")}Rのまま）')
        pS.locator('#w5Edit .w5eh [data-w5back]').click(); pS.wait_for_timeout(500)
        endw = pS.evaluate("({ n: (JSON.parse(localStorage.getItem('tengel.w5edit') || 'null') || {}).n || 0, ed: document.querySelector('#w5Edit').hidden, body: document.querySelector('#w5Body').hidden, col: !!document.querySelector('#v-judge .judge-grid > .input-col'), r: document.querySelector('#fR').value })")
        check(endw == {'n': 0, 'ed': True, 'body': False, 'col': True, 'r': str(f0.get('r'))}, f'「入力を終える」で 5連の 入力を 終わる → 入力の 欄は 判定画面に もどって 判定の 入力（{endw["r"]}R）に もどる（{endw}）')
        pS.evaluate("() => document.querySelector('.tabbar button[data-tab=judge]').click()"); pS.wait_for_timeout(300)
        # ⑦ マザーデータの 枠（第4.140版・11/10 14:28 まさちゃん「…マザーデータの解放…この上記の解放するための抜け穴があるか確認して！」）：
        #    解放して いない 枠（②・③＝3つ目・4つ目）は「レースが 入って いれば 解放ずみ」と 見る ので、記録に その 枠の 番号（mslot）が 残って いると
        #    記録を 保存した ときに その 枠へ レースが 入って、15,000P を 使わずに 解放できた → どの 入口からも 入れない（枠に 入れる 口で 止める）
        sl = pS.evaluate("""async () => {
          const W = TengelWallet, L = TengelLocal.slots, M = TengelMother, out = {};
          const row = { id: 'x1', date: '2026-10-25', venue: 'え', r: 3, baba: '良', dist: 1400, surface: 'ダ', n: 12, tan1: 2.4, s1: 18.5, p1: 1, p2: 2, p3: 3 };
          const race = { date: '2026-10-25', r: 3, baba: '良', dist: 1400, surface: 'ダ', n: 12, tan1: 2.4, s1: 18.5, p1: 1, p2: 2, p3: 3 };
          const tryIt = async f => { try { await f(); return 'ok'; } catch (e) { return String(e && e.message || e); } };
          out.locked = [W.slotUnlocked(1), W.slotUnlocked(2), W.slotUnlocked(3), W.slotUnlocked(4)];
          out.put3 = await tryIt(() => M.put(3, race)); out.up3 = await tryIt(() => L.upsert(3, [row])); out.rep4 = await tryIt(() => L.replace(4, [row], { source: 'excel' }));
          out.rows = [L.rows(3).length, L.rows(4).length]; out.after = [W.slotUnlocked(3), W.slotUnlocked(4)];
          out.put2 = await tryIt(() => M.put(2, race)); out.rows2 = L.rows(2).length;
          await L.remove(2, L.rows(2).map(x => x.id));
          // 記録に 3つ目の 枠の 番号が 残っている とき：入れ先の えらぶ 欄は「入れない」になる・3つ目は 出さない
          out.fld = typeof motherFieldHTML === 'function' ? (() => { const d = document.createElement('div'); d.innerHTML = motherFieldHTML({ mslot: 3, upay: '', spay: '' }, { defSlot: 0 }); const s = d.querySelector('select'); return s ? [s.value, [...s.options].map(o => o.value).join()] : null; })() : 'nofn';
          return out; }""")
        check(sl['locked'] == [True, True, False, False] and all('解放すると使えるよ' in sl[k] for k in ('put3', 'up3', 'rep4')) and sl['rows'] == [0, 0] and sl['after'] == [False, False] and sl['put2'] == 'ok' and sl['rows2'] == 1,
              f'抜け穴⑦：解放していない 枠（3つ目・4つ目）には、記録からも・足すのも・入れ替えも できない（枠は 空の まま＝解放されない）。解放済みの 枠（2つ目）には 入る（{sl}）')
        check(sl['fld'] == 'nofn' or (sl['fld'] is not None and sl['fld'][0] == '0' and '3' not in sl['fld'][1].split(',')), f'記録に 解放していない 枠の 番号が 残って いても、入れ先は「入れない」（{sl["fld"]}）')
        ctxS.close()
        # ---- App Store版の説明書 ----
        p3 = ctx.new_page(); p3.on('pageerror', lambda e: errs.append('MANUAL ' + str(e)))
        p3.goto(APPURL + 'manual.html'); p3.wait_for_timeout(1200)
        mt = p3.locator('#home').inner_text()
        check('iPhoneに入れる' not in mt and '大井のデータを新しくする' not in mt and '記録を守る' in mt and '姫に送' not in p3.content(), '説明書（App Store版）：「iPhoneに入れる」「大井のデータを新しくする」なし・姫に送るなし')
        p3.goto(APPURL + 'manual.html#backup'); p3.wait_for_timeout(600)
        check('自動バックアップ' in p3.locator('#s-backup').inner_text() and 'LINE' not in p3.locator('#s-backup').inner_text(), '説明書：バックアップの項目はアプリ版（自動バックアップ・LINEなし）')
        check(not [u for u in outside if 'fonts.g' in u], '説明書もGoogleに通信しない')
        b.close()
finally:
    srv.terminate()
check(not errs, 'ページのエラーなし' + (f'：{errs[:3]}' if errs else ''))
print('結果：', 'OK' if not fails else f'{len(fails)}件おかしい')
raise SystemExit(1 if fails else 0)
