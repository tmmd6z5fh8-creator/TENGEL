import hashlib, importlib.util, json, os, re, shutil, sys
out = sys.argv[1] if len(sys.argv) > 1 else 'pwa'
HERE = os.path.dirname(os.path.abspath(__file__))
# 作る形：web＝Web版（ホーム画面のアプリ・GitHub Pages）／app＝App Store版のアプリの中身（build_ios.py が使う）
TARGET = os.environ.get('TARGET', 'web')
TEST = TARGET == 'app' and os.environ.get('TENGEL_TEST') == '1'   # テスト版（第4.59版）：はじめから 10,000P・設定に「テスト版の道具」。App Store には 出さない
assert TARGET in ('web', 'app'), TARGET


def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


_bm = _load('build_manual', os.path.join(HERE, 'manual', 'build_manual.py'))   # 説明書
_ds_mod = _load('dataseal', os.path.join(HERE, 'dataseal.py'))   # 第4.155版：データの更新の ファイルを 標準の 暗号（AES-GCM）で 封じる（前は datascramble.py の スクランブル）
_bl = _load('build_legal', os.path.join(HERE, 'legal', 'build_legal.py'))      # このアプリについて・公開するページ
_at = _load('app_target', os.path.join(HERE, 'app_target.py'))                 # App Store版：競馬場・団体・版の名前を出さない
# 出力先はまるごと作り直すので、gitの作業フォルダ（.gitがある所）は指定させない
if os.path.exists(os.path.join(out, '.git')): sys.exit('出力先にgitの作業フォルダは指定できないよ（一時フォルダに作ってからコピーしてね）')
shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
page = open('tengel3.html', encoding='utf8').read()
hist = json.load(open(os.environ.get('HIST', 'hist.json'), encoding='utf8'))
# アプリの版：アプリを直したら上げる（iPhoneの「新しい版があるよ」のお知らせに使う）
APP_VER = os.environ.get('APP_VER', '2026.10.14-2')
# アプリに入れておく基盤データの版：Excelから入れ直したら上げる
MOTHER_VER = os.environ.get('MOTHER_VER', '2026-10-09b')
# 重複転記などで消したレース（dropped.json）。iPhoneの中の大井データに残っていたら消す・Excelで入れても入れない（DROP= で無し）
_dp = os.environ.get('DROP', 'dropped.json')
DROP_IDS = [g['date'].replace('-', '') + '-oi-%02d' % r for g in json.load(open(_dp, encoding='utf8')) for r in g['rs']] if _dp else []
# 文言をiPhoneアプリ版に
rep = [
 ("`まさちゃんのExcel（検証データ）から入れた${motherName()}のデータ：", "`このiPhoneに入っている${motherName()}のデータ："),
 ("Excelを更新したら姫に送ってね、入れ直すよ。`", "Excelを更新したら「設定」タブの「マザーデータ」から入れ替えてね（姫に送ってくれてもOK）。`"),
 ("Claudeの画面でこのアプリを開くと、買ったレースの記録が使えるよ。", "アプリを開き直してね。"),
 ("この画面ではデータに接続できないよ。claude.aiでアプリを開いてね", "データが読み込めなかったよ。アプリを開き直してね"),
]
for a, b in rep:
    assert a in page, a; page = page.replace(a, b)
page = page.replace('claude.aiのアプリ画面で開いてね', 'アプリを開き直してね')
if TARGET == 'app':
    # App Store版：フォントはアプリの中のものを使う（Google に通信しない）・「姫に送って」「まさちゃんの」はお客さん向けの言い方に
    for a, b in [(_bm.FONTS, _bm.APP_FONTS),
                 ('（姫に送ってくれてもOK）', ''),
                 ('<p class="hint">Excel（検証データ）を更新したら姫に送ってね。アプリの中の基盤データを入れ直すよ。</p>', '<p class="hint">マザーデータは「設定」タブの「マザーデータ」で入れ替えられるよ。</p>'),
                 ('※まさちゃんのカスタム買い目（設定タブで変更）', '※カスタム買い目（設定タブで変更）')]:
        assert a in page, a[:40]; page = page.replace(a, b)
mother = [{k: v for k, v in r.items()} for r in hist]
MOTHER_HOME = None
# データの更新（App Store版がアプリの更新なしで新しいデータを読む）：公開するデータの場所。Web版が data/mother_app2.json に置く
#   第4.155版：封じ方を 標準の 暗号に かえた ので、ファイルの 名前も かえた（前の data/mother_app.json＝スクランブルは、前の テスト版の ために 公開の 場所に のこす）
DATA_URL = os.environ.get('DATA_URL', 'https://tmmd6z5fh8-creator.github.io/TENGEL/data/mother_app2.json')
if TARGET == 'app':
    # App Store版：アプリに入れるデータは開催場の名前を消して「しるし」だけ残す・消したレースの印（DROP）は使わない（入れるデータが別の開催場でも消さないように）
    mother, MOTHER_HOME = _at.mother(mother)
    DROP_IDS = []
ICONS = ('icon3-180.png', 'icon3-192.png', 'icon3-512.png', 'icon3-maskable-512.png')
# CM（紹介動画）：設定タブから見る。cm_media/ にある動画と表紙を cm/ に置く。中身が変わったら ?v= が変わるので古いのは使われない
CM_SRC = os.path.join(HERE, 'cm_media')
CM = None
if os.path.exists(os.path.join(CM_SRC, 'tengel3_cm.mp4')):
    _h = lambda f: hashlib.md5(open(os.path.join(CM_SRC, f), 'rb').read()).hexdigest()[:8]
    CM = {'src': 'cm/tengel3_cm.mp4?v=' + _h('tengel3_cm.mp4'), 'poster': 'cm/poster.jpg?v=' + _h('poster.jpg'), 'dur': '0:45'}
    # App Store版のアプリの中で見せる版（最後の案内がアプリの言い方）。アプリはこれを公開中のWeb版から読む
    if os.path.exists(os.path.join(CM_SRC, 'tengel3_cm_app.mp4')):
        CM['srcApp'] = 'cm/tengel3_cm_app.mp4?v=' + _h('tengel3_cm_app.mp4')
# App Store版だけ：アプリを開いた時の画面（19章）の入れ物を最初から出しておく（画面が一瞬見えないように。中身は points_ui.js）・
# 2本指の拡大はOK・ダブルタップでは拡大しない（touch-action: manipulation）。第4.267版：2本指も 止めた（viewport の user-scalable=no：下の VIEWPORT）
# 第4.225版（まさちゃん 2026/11/26 13:57「②ダブルタップすると拡大される時がある。」「③タップが重なると、web版のようにコピーみたいな字が出てくることがある。」）：
#   前は body だけ（スクロールする 箱の 中では 効かない：WebKit は スクロールする 箱で 決まりを 切る）→ すべての 要素に（_bm.APP_TOUCH）。
#   字を 選ぶ・コピーの 吹き出しも 止める（入力欄は 今までどおり 選べる）。説明書（manual.html）も 同じ
# 第4.139版（App Store版だけ）：ページの 中に 字と して 入った HTML から スクリプトを 動かせない ように する 守り（Content-Security-Policy）。
#   script-src-attr 'none'＝タグに 書いた onclick・onerror などは 動かさない（アプリは addEventListener だけを 使う：test_native が 確かめる）・
#   base-uri 'none'＝<base> で 読み込み先を かえさせない・object-src 'none'＝<object>・<embed> を 使わせない。
#   ふつうの <script>（このページの 中の もの・tc_bundle.js・fig_bundle.js）は 今までどおり 動く
APP_CSP = '<meta http-equiv="Content-Security-Policy" content="script-src-attr \'none\'; base-uri \'none\'; object-src \'none\'">\n'
APP_HEAD = (APP_CSP + '<style>' + _bm.APP_TOUCH + '#gate{position:fixed;inset:0;z-index:70;background:#16203D;color:#F3F0E6;display:flex;align-items:center;justify-content:center;font-family:"Dela Gothic One","Hiragino Sans",sans-serif;font-size:40px;letter-spacing:.06em}#gate em{font-style:normal;color:#E2A23B;font-family:"Hiragino Sans",sans-serif}</style>'
            if TARGET == 'app' else '')
# App Store版だけ：買い目の組と判定（reserve.js）・買い目カスタムの%（custom_rate.js）。画面（src.html）より先に読む
# 第4.279版（App Store版だけ）：丸い レンズ（ルーペ）を 出さない（loupe_guard.js：iPhone の WebKit の 不具合で 字を 選べない 所でも「タップ → すぐ もう1回 さわる」で 出る）
APP_LIBS = ('\n<script>\n' + open('loupe_guard.js', encoding='utf8').read() + '\n</script>\n<script>\n' + open('reserve.js', encoding='utf8').read() + '\n</script>\n<script>\n' + open('custom_rate.js', encoding='utf8').read() + '\n</script>') if TARGET == 'app' else ''
APP_BODY = '<div id="gate" role="dialog" aria-modal="true" aria-label="初めに">テンゲル<em>Ⅲ</em></div>\n' if TARGET == 'app' else ''
# テスト版だけ（第4.169版：まさちゃん 11/14「テスト版のみに全てをリセットできる機能つけて！」）：ぜんぶ リセット（reset_all.js）。
#   <head> の どの スクリプトより 先に 入れる（開き直した ときに、ほかの コードが 保存場所を 読む 前に 消す）。App Store版・Web版には 1文字も 入らない
RESET_HEAD = ('<script>\n' + open('reset_all.js', encoding='utf8').read() + '\n</script>\n') if TEST else ''
# 第4.267版（まさちゃん 2026/12/06 11:44「ダブルタップして一部ズームされる機能が…その機能は無くして！」）：App Store版は はじめから 拡大しない
#   （user-scalable=no：アプリの WebView は 守る。2本指も ダブルタップも 拡大しない。points_ui.js の lockZoom も 同じ 形）。Web版は 今までどおり
VIEWPORT = 'width=device-width,initial-scale=1,viewport-fit=cover' + (',maximum-scale=1,user-scalable=no' if TARGET == 'app' else '')
head = f'''<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="{VIEWPORT}">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default"><meta name="apple-mobile-web-app-title" content="テンゲルⅢ">
<meta name="theme-color" content="#16203D"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon3-180.png"><link rel="icon" href="icon3-192.png">
<style>:root{{color-scheme:light;--sat:max(env(safe-area-inset-top,0px),var(--top-inset,0px),var(--top-inset2,0px));--sab:max(env(safe-area-inset-bottom,0px),var(--bottom-inset,0px));padding-top:var(--sat);padding-bottom:var(--sab)}}body{{margin:0;font-size:14px;-webkit-tap-highlight-color:transparent}}img{{max-width:100%}}[hidden]{{display:none!important}}</style>
{APP_HEAD}
{RESET_HEAD}<script>window.__APP_VER={json.dumps(APP_VER)};{'window.__TEST=true;' if TEST else ''}window.__CM={json.dumps(CM)};window.__ABOUT={json.dumps(_bl.about(TARGET), ensure_ascii=False)};window.__MOTHER_VER={json.dumps(MOTHER_VER)};window.__MOTHER={json.dumps(mother, ensure_ascii=False)};window.__MOTHER_DROP={json.dumps(DROP_IDS)};{'window.__MOTHER_HOME=' + json.dumps(MOTHER_HOME) + ';window.__DATA_URL=' + json.dumps(DATA_URL) + ';window.__DATA_KEY=' + json.dumps(_ds_mod.load_key().hex()) + ';' if MOTHER_HOME is not None else ''}</script>
<script>
{open('ocr_local.js', encoding='utf8').read()}
</script>{APP_LIBS}
<script>
{open('pwa_shim.js', encoding='utf8').read()}
</script></head><body>
{APP_BODY}'''
html = head + page + '\n<script>\n' + open('pwa_ui.js', encoding='utf8').read() + '\n</script>\n'
if TARGET == 'app':
    # 第4.191版：時計の 番人（clock_guard.js：TengelClock）。iPhone の 時計を 設定で 進めた・もどした ことを、アプリの 設定では かえられない 時計（Clock.swift）と くらべて 見つける。
    #   ポイント（points_ui.js）・ログインボーナス（login_bonus.js）・カードバトルの ミッション（cb/cb_app.js）が 使うので、その 前に 読む（App Store版だけ）
    html += '<script>\n' + open('clock_guard.js', encoding='utf8').read() + '\n</script>\n'
    # 第4.280版（まさちゃん 2026/12/12）：バトルコイン増幅チケット（ctix.js：TengelCTix）。ウルトラパックの 特典（points_ui.js）・トレーニングセンターの 当たり（tc_bundle.js）・
    #   カードバトル（cb_bundle.js）が 使うので、その 前に 読む（App Store版だけ）
    html += '<script>\n' + open('ctix.js', encoding='utf8').read() + '\n</script>\n'
    # ポイント・Pカスタム・ミッション・アプリを開いた時の画面・拡大（App Store版だけ。Web版の動きは変えない）
    html += '<script>\n' + open('points.js', encoding='utf8').read() + '\n</script>\n<script>\n' + open('points_ui.js', encoding='utf8').read() + '\n</script>\n'
    # テンキー（第4.62版）：数字の 欄で iOS の キーボードが 出ない とき（Apple Pencil・Swift Playgrounds の 画面）に アプリの 中の テンキーを 出す（App Store版だけ）
    html += '<script>\n' + open('numpad.js', encoding='utf8').read() + '\n</script>\n'
    # かなキーボード（第4.237版〜第4.241版：kanapad.js）は 第4.242版で アプリに 入れない（まさちゃん 2026/11/29 00:03「牧場の名前普通に打てるからキーボード消して！」：
    #   TestFlight・App Store から 入れた アプリでは iPhone の キーボードで 打てる）。kanapad.js は リポジトリに 残す（もどす とき：ここで 足す ＋ tc_app.js の 欄に data-kana）
    # 的中ボタン（第3弾）：見本の CSS と HTML（kisekae/gen_fx.py・boards.py）を束ねた window.__FX と、動かす fx.js。絵と音は build_ios.py が Resources/ に入れる（リポジトリには入れない）
    sys.path.insert(0, os.path.join(HERE, 'kisekae'))
    import build_fx as _fx
    html += '<script>\n' + _fx.bundle_js() + '\n</script>\n<script>\n' + open('fx.js', encoding='utf8').read() + '\n</script>\n'
    # 第4.296版（まさちゃん 2026/12/16 14:10）：カットイン（cutin.js：TengelCutin）。結果の 欄で 当たりが 決まった 瞬間に くじ（src.html の ciCheck）。絵 cin_<名前>.webp は build_ios.py が Resources/ に 入れる（リポジトリには 入れない）
    html += '<script>\n' + open('cutin.js', encoding='utf8').read() + '\n</script>\n'
    # 第4.327版（まさちゃん 2026/12/30 21:43）：判定の演出（yomi.js：TengelYomi）。オッズ画像を 読み取って 判定が 分かった 瞬間（src.html の #ocrFile）。動画と 絵（ym_*）は build_ios.py が
    #   Resources/ に 入れる（リポジトリには 入れない）。素材が ある 作り方だけ 印（window.__YM）を 入れる ＝ ない とき（CI・ここだけで 作った とき）は 今までどおり
    if os.environ.get('YOMI_ART') == '1':
        html += '<script>window.__YM = 1;</script>\n<script>\n' + open('yomi.js', encoding='utf8').read() + '\n</script>\n'
    # 着せ替え（第4弾）：30テーマの変数・共通の形・@font-face（window.__KS）と kisekae.js。テーマごとの大きい分（壁紙・PUSH・ボード）は ks_<id>.json（下で書く）
    import build_kisekae as _ks
    html += '<script>\n' + _ks.bundle_js() + '\n</script>\n<script>\n' + open('kisekae.js', encoding='utf8').read() + '\n</script>\n'
    # 結果ボード（第4.329版：まさちゃん 2026/12/31 23:18）：35枚 × 銅・銀・金・虹・ハズレ の 画面 いっぱいの 絵（rboard.js：TengelBoard）。前の 飾り（bcx.js・bcx_art.js・kisekae/bcp）と 入れかえた。
    #   絵・音・動画（rb_*）は build_ios.py が Resources/ に 入れる（リポジトリには 入れない）。素材が ある 作り方だけ RB_ART=1 ＝ window.__RB の art が 1（ない ときは 壁紙の ボードの まま）
    import rb_art as _rb
    html += '<script>\n' + _rb.bundle_js() + '\n</script>\n<script>\n' + open('rboard.js', encoding='utf8').read() + '\n</script>\n'
    # トレーニングセンター（第4.130版：まさちゃん 11/08〜11/09）：丸い ボタン（第4.138版から 右上・思い出フィギュアの ボタンも ここの TengelFab で）・作戦会議の 通知・ミッションの 数（tc/tc_launch.js）は index.html に。
    # 本体（馬・フィールド・お世話・説明書・当たりの 演出・作戦会議）は 押した ときに 読む tc_bundle.js（下で 書く）。絵と 音は build_ios.py が Resources/ に 入れる（リポジトリには 入れない）
    html += '<script>\n' + open(os.path.join('tc', 'tc_launch.js'), encoding='utf8').read() + '\n</script>\n'
    # 思い出フィギュア（第4.134版：まさちゃん 11/09）：記録タブの「思い出のレース」の ボタンと 右上の 丸い ボタン（第4.138版：トレーニングセンターの 下・tc_launch.js の TengelFab を 使うので その 後に）から 開く 入口（fig/fig_launch.js）は index.html に。
    # 本体（3D の 描画・ブース・一覧・部屋・作る 画面）は 押した ときに 読む fig_bundle.js（下で 書く）。形と 絵は build_ios.py が Resources/ に 入れる（リポジトリには 入れない）
    html += '<script>\n' + open(os.path.join('fig', 'fig_launch.js'), encoding='utf8').read() + '\n</script>\n'
    # 馬カードバトル（第4.176版：まさちゃん 11/15 21:41「TENGER馬カードバトル …アイコンは推し馬の上に設置して！」）：右下の 丸い ボタンの 列の 1番 上（推し馬の 上・tc_launch.js の TengelFab を 使うので その 後に）の 入口（cb/cb_launch.js）は index.html に。
    # 本体（ルール・コンピュータ・対戦の 進め役・画面）は 押した ときに 読む cb_bundle.js（下で 書く）。絵と 音は build_ios.py が Resources/ に 入れる（リポジトリには 入れない）
    html += '<script>\n' + open(os.path.join('cb', 'cb_launch.js'), encoding='utf8').read() + '\n</script>\n'
    # 第4.242版（まさちゃん 2026/11/29 00:09）：ポイントの お知らせ（pt_note.js：使える ポイントが 2,500P より 少ない とき、上の 帯の ポイントの「！」から 開く・説明書と 同じ 見た目）。
    #   トレーニングセンター（TCOpen）・カードバトル（TengelCB）を 開く ボタンが ある ので その 後に
    html += '<script>\n' + open('pt_note.js', encoding='utf8').read() + '\n</script>\n'
    # ログインボーナス（第4.168版：まさちゃん 11/14）：その 日に はじめて 開いた とき 1回（7日で ひとまわり：200・300・400・500・600・1000・1300P）。points_ui.js の 財布（TengelWallet.grant）を 使う
    html += '<script>\n' + open('login_bonus.js', encoding='utf8').read() + '\n</script>\n'
    # 予約できた 窓（第4.320版：まさちゃん 2026/12/27 09:08）：買い目・単勝5連勝の 予約（src.html）と 作戦会議の やりたい レースの 予約（tc/tc_plan.js）が 使う（window.TengelRsv）
    html += '<script>\n' + open('rsv_ok.js', encoding='utf8').read() + '\n</script>\n'
    # アプリの 中の お知らせ（第4.320版：まさちゃん 2026/12/27 09:19「通知オフの人もアプリ開いた時には通知されるようにできる？」）：画面の 上の 札（window.TengelNote）。もとは window.__noteSrc（src.html・tc/tc_launch.js）
    html += '<script>\n' + open('app_note.js', encoding='utf8').read() + '\n</script>\n'
    # 古い 台帳の リセット（第4.212版：まさちゃん 11/23）：記録タブの 古い レース・ポイントの 履歴を 3年で 自動リセット ＋ 設定の「古い台帳をリセットする」（2年分・1年分・全て）
    html += '<script>\n' + open('old_reset.js', encoding='utf8').read() + '\n</script>\n'
    # 第4.260版（まさちゃん 2026/12/03 14:50〜15:08）：フレンド（friend/friend_core.js：形と 計算・friend/friend.js：上の 帯の「フレンド」の 札・フレンドの 画面・
    #   設定の カード・近くの フレンドの テロップ・近くの iPhone との やりとり〈Friend.swift〉）。App Store版 だけ
    #   第4.262版：ネットの フレンド（friend/friend_net.js：サーバーを 通して 申請・許可・近況〈Server.swift〉）を friend.js の 前に
    for _f in ('friend_core.js', 'friend_net.js', 'friend.js'):
        html += '<script>\n' + open(os.path.join('friend', _f), encoding='utf8').read() + '\n</script>\n'
    # 第4.172版（まさちゃん 11/14 22:05「やっぱりテンゲルBGMも消して！無しでいいや！」）：テンゲルBGM（bgm.js：第4.171版）は アプリに 入れない。設定の 札（src.html の bgmCard）と 説明書の 行も 消した。
    #   bgm.js と 曲を 作る 道具（kisekae/tc/snd/bgm_tengel.py）は リポジトリに 残して ある。もどす とき：ここで bgm.js を 足す ＋ src.html の bgmCard と 説明書の 行（コミット 8bec612）＋ assets_dir.py の きまり
html += '</body></html>\n'
if TARGET == 'app':
    html = _at.app_index(html)   # コメントを消す・競馬場・団体・商標・版の名前を置きかえる・残っていたら止める
open(f'{out}/index.html', 'w', encoding='utf8').write(html)
if TARGET == 'app':   # トレーニングセンターの 本体（コメントを 消して 1つに・出さない 言葉が ないことも 確かめる）
    # 第4.154版：テスト版（TENGEL_TEST=1）だけ、テストの 道具箱（tc/tc_test.js：幻の馬・神様馬を 出す・お世話の 当たりを えらぶ）を 入れる。App Store版の 中身には 入れない
    # 第4.165版：お世話トークンの 購入の 窓（tc/tc_buy.js）
    # 第4.173版：お世話チャレンジ（玉を 落とす 台：tc/tc_drop.js）
    # 第4.280版：射的抽選（tc/tc_shoot.js：ウルトラパック）
    # 第4.323版：脚質・トレーニング・レース（tc/tc_run.js）。きまり（race/skills.js）・6戦（race/series.js）・脚質適性の 画面（race/training-ui.js・panel.css）は レースの 画面（下の tc_race）と 同じ もの
    TC_FILES = ('tc_horse.js', 'tc_field.js', 'tc_care.js', 'tc_guide.js', 'tc_fx.js', 'tc_plan.js', 'tc_buy.js', 'tc_drop.js', 'tc_shoot.js', 'race/skills.js', 'race/cheer.js', 'race/duel.js', 'race/duel_room.js', 'race/series.js', 'race/training-ui.js', 'tc_run.js', 'tc_duel.js') + (('tc_test.js',) if TEST else ()) + ('tc_app.js',)
    _css = lambda *f: re.sub(r'\s*\n\s*', '\n', re.sub(r'/\*.*?\*/', '', '\n'.join(open(os.path.join('tc', 'race', x), encoding='utf8').read() for x in f), flags=re.S)).strip()
    tcb = 'const TC_PANEL_CSS = ' + json.dumps(_css('panel.css'), ensure_ascii=False) + ';\n' + '\n;\n'.join(_at.strip_js_comments(open(os.path.join('tc', f), encoding='utf8').read()) for f in TC_FILES) + '\n'
    tcb += ';window.TCField = TCField; window.TCCare = TCCare; window.TCGuide = TCGuide; window.TCBuy = TCBuy; window.TCDrop = TCDrop; window.TCShoot = TCShoot; window.TCRun = TCRun; window.TCDuel = TCDuel; window.TCApp = TCApp;' + (' window.TCTest = TCTest;' if TEST else '') + '\n'   # const は window に のらない（tc_launch.js・tc_app.js が window. で さがす）
    _at.check_clean(tcb, 'tc_bundle.js')
    open(f'{out}/tc_bundle.js', 'w', encoding='utf8').write(tcb)
    # 第4.323版：レースの 画面（tc_race.html・tc_race.js：まさちゃんの レースの アプリ〈tc/race/〉。第4.324版：応援〈cheer・cheer-ui〉と まさちゃんの 音〈sound〉）。トレーニングセンターが iframe で 開く。絵・動画・3D の 形は rc_*（ios/tc_assets：kisekae/tc/race_prep.py）
    RC_FILES = ('sound', 'skills', 'training-ui', 'host', 'series', 'ui', 'fx', 'names', 'pose', 'nose', 'course', 'wear', 'mesh', 'sprites', 'paper-stage', 'cheer', 'duel', 'cheer-ui', 'racing', 'draw')
    rcb = '\n;\n'.join(_at.strip_js_comments(open(os.path.join('tc', 'race', f + '.js'), encoding='utf8').read()) for f in RC_FILES) + '\n'
    rch = open(os.path.join('tc', 'race', 'race.html'), encoding='utf8').read(); assert rch.count('/*CSS*/') == 1; rch = rch.replace('/*CSS*/', _css('race.css', 'panel.css', 'cheer.css'))
    _at.check_clean(rcb, 'tc_race.js'); _at.check_clean(rch, 'tc_race.html')
    open(f'{out}/tc_race.js', 'w', encoding='utf8').write(rcb); open(f'{out}/tc_race.html', 'w', encoding='utf8').write(rch)
if TARGET == 'app':   # 思い出フィギュアの 本体（コメントを 消して 1つに・出さない 言葉が ないことも 確かめる）
    FIG_FILES = ('fig_render.js', 'fig_app.js')
    fgb = '\n;\n'.join(_at.strip_js_comments(open(os.path.join('fig', f), encoding='utf8').read()) for f in FIG_FILES) + '\n'
    fgb += ';window.FigGL = FigGL; window.FigApp = FigApp;\n'   # const は window に のらない（fig_launch.js が window. で さがす）
    _at.check_clean(fgb, 'fig_bundle.js')
    open(f'{out}/fig_bundle.js', 'w', encoding='utf8').write(fgb)
if TARGET == 'app':   # 馬カードバトルの 本体（第4.176版：コメントを 消して 1つに・出さない 言葉が ないことも 確かめる）
    # 第4.182版：テスト版（TENGEL_TEST=1）だけ、テストの 道具（cb/cb_test.js：デザインカスタムの 画面で バトルコインを ふやす・解放を もとに もどす）を 入れる。App Store版の 中身には 入れない
    CB_FILES = ('cb_rules.js', 'cb_cpu.js', 'cb_net.js') + (('cb_test.js',) if TEST else ()) + ('cb_app.js',)
    cbb = '\n;\n'.join(_at.strip_js_comments(open(os.path.join('cb', f), encoding='utf8').read()) for f in CB_FILES) + '\n'
    cbb += ';window.CBRules = CBRules; window.CBCpu = CBCpu; window.CBNet = CBNet; window.CBApp = CBApp;' + (' window.CBTest = CBTest;' if TEST else '') + '\n'   # const は window に のらない（cb_launch.js が window. で さがす）
    _at.check_clean(cbb, 'cb_bundle.js')
    open(f'{out}/cb_bundle.js', 'w', encoding='utf8').write(cbb)
if TARGET == 'app':   # 第4.280版：ウルトラパックの 動く 壁紙（WebGL：kisekae/ultra/gl/<id>.js）→ ksgl_<id>.js（着せ替えで その 壁紙を 使う ときに kisekae.js が 読む）
    sys.path.insert(0, os.path.join(HERE, 'kisekae'))
    import ultra as _ul
    for _id in _ul.IDS:
        _js = _at.strip_js_comments(open(os.path.join(HERE, 'kisekae', 'ultra', 'gl', _id + '.js'), encoding='utf8').read()) + '\n'
        _at.check_clean(_js, _ul.gl_file(_id))
        open(os.path.join(out, _ul.gl_file(_id)), 'w', encoding='utf8').write(_js)
if TARGET == 'app':   # 第4.335版（まさちゃん 2027/1/2 03:06「まとめてデータ作成は、やっぱりExcelでも入れられるようにできる？…雛形も作成して！」）：Excel の 雛形（templates/make_template.py で 作る）。
    #   「まとめてデータを作成」の「雛形をダウンロード」で 渡す。index.html には 入れない（base64 の 中に 出さない 言葉の 並びが 出る ことが あるので）。Web版には 入れない
    shutil.copy(os.path.join(HERE, 'templates', 'bulk_template.xlsx'), f'{out}/bulk_template.xlsx')
json.dump({"name": "テンゲルⅢ", "short_name": "テンゲルⅢ", "start_url": "./", "scope": "./", "display": "standalone", "background_color": "#16203D", "theme_color": "#16203D", "lang": "ja",
  "icons": [{"src": "icon3-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "icon3-512.png", "sizes": "512x512", "type": "image/png"}, {"src": "icon3-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]},
  open(f'{out}/manifest.webmanifest', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
# 説明書（manual.html・写真は manual/）。アプリの上の「説明書」と設定タブから開く
MAN_IMGS, MAN_VER = _bm.build('app' if TARGET == 'app' else 'pwa', out, APP_VER, mother=mother)
if TARGET == 'app':
    # 第4.243版：使い方の 絵（help/img/hp_*.webp：help/help_art.py が 架空の 画面と 今の アプリで 作る）→ manual/（アプリの Resources に 名前だけで 入る：build_ios.py）。
    #   pt_note.js の TengelHelp（判定・作戦会議の「！」）が「manual/hp_*.webp」で 読む
    _hp = os.path.join(HERE, 'help', 'img')
    for _f in (sorted(os.listdir(_hp)) if os.path.isdir(_hp) else []):
        if _f.startswith('hp_') and _f.endswith('.webp'):
            shutil.copy(os.path.join(_hp, _f), f'{out}/manual/{_f}')
if TARGET == 'app':
    os.makedirs(f'{out}/fonts')
    for f in _bm.APP_FONT_FILES:
        shutil.copy(os.path.join(HERE, 'ios', 'fonts', f), f'{out}/fonts/{f}')
    # 着せ替えの字（しぼった WOFF2：kisekae/build_fonts.py → ios/fonts/ks/）
    for f in _ks.font_files():
        shutil.copy(os.path.join(HERE, 'ios', 'fonts', 'ks', f), f'{out}/fonts/{f}')
    # 着せ替えのテーマごとの分（ks_<id>.json・定番4の止まった絵の SVG）。出さない言葉が無いことも確かめる
    KS_IDS = _ks.write_payloads(out, _fx.load_gen_fx())
    for f in sorted(os.listdir(out)):
        if f.startswith('ks_') and f.endswith('.json'):
            _at.check_clean(open(f'{out}/{f}', encoding='utf8').read(), f)
# 公開するページ（プライバシーポリシー・特定商取引法に基づく表記・サポート）：販売する人の欄（legal/legal.json）が入っているものだけ
LEGAL = _bl.pages(out) if TARGET == 'web' else []
if CM:
    os.makedirs(f'{out}/cm')
    for f in ('tengel3_cm.mp4', 'poster.jpg') + (('tengel3_cm_app.mp4',) if 'srcApp' in CM else ()):
        shutil.copy(os.path.join(CM_SRC, f), f'{out}/cm/{f}')
# 新しい版があるかの確認用（アプリはこのファイルだけを毎回ネットから読む）
json.dump({"app": APP_VER, "mother": MOTHER_VER}, open(f'{out}/version.json', 'w', encoding='utf8'))
# App Store版の「データの更新」で読むデータ（1つ目のマザーデータ）：開催場の名前は消して「しるし」だけ（App Store版に入れるのと同じ形）
if TARGET == 'web':
    _drop = set(DROP_IDS)
    _rows, _home = _at.mother([dict(r) for r in hist if r.get('id') not in _drop])
    _ds = sorted(r['date'] for r in _rows)
    _doc = {'app': 'tengel', 'kind': 'mother', 'ver': MOTHER_VER, 'n': len(_rows), 'first': _ds[0], 'last': _ds[-1], 'home': _home, 'rows': _rows}
    _txt = json.dumps(_doc, ensure_ascii=False, separators=(',', ':'))
    _at.check_clean(_txt, 'データの更新のファイル')
    os.makedirs(f'{out}/data')
    # 第4.155版：鍵が ないと 読めない ように 封じる（dataseal.py：AES-GCM・鍵は リポジトリに 入れない）。前（第4.124〜4.154版）は スクランブル（data/mother_app.json）
    open(f'{out}/data/mother_app2.json', 'w', encoding='utf8').write(_ds_mod.seal_doc(_txt, _ds_mod.load_key()))
open(f'{out}/sw.js', 'w', encoding='utf8').write('''// テンゲルⅢ：電波がなくても開けるようにする。ネットにつながったら、いつも最新の版を読む
// （記録・買い目・基盤データはiPhoneの中のデータベースにあって、ここでは触らない）
const CACHE = 'tengel3-''' + APP_VER + '-' + MOTHER_VER + '''';
// 説明書の写真は別のしまい場所（写真が変わったときだけ入れ直す。アプリの更新のたびには読まない）
const MCACHE = 'tengel3-manual-''' + MAN_VER + '''';
const SHELL = ['./', './index.html', './manual.html', './manifest.webmanifest', ''' + ', '.join("'./%s'" % f for f in ICONS) + (", './" + CM['poster'] + "'" if CM else '') + '''];
const MANUAL = [''' + ', '.join("'./manual/%s'" % f for f in MAN_IMGS) + '''];
self.addEventListener('install', e => {
  const shell = caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting());
  // 説明書の写真：まだないものだけ読む。読めなくてもアプリの更新は止めない
  const man = caches.open(MCACHE).then(c => Promise.all(MANUAL.map(u => c.match(u).then(h => h || c.add(u)).catch(() => null)))).catch(() => null);
  e.waitUntil(Promise.all([shell, man]));
});
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== MCACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin === location.origin && u.pathname.endsWith('/version.json')) return; // 更新の確認は毎回ネットへ
  if (e.request.mode === 'navigate') {
    // ページごとにしまう（説明書を開いても、アプリのページは上書きしない）
    const key = /\\/manual\\.html$/.test(u.pathname) ? './manual.html' : './index.html';
    e.respondWith(fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(key, c)); } return r; })
      .catch(() => caches.match(key).then(h => h || caches.match('./index.html')).then(h => h || caches.match('./'))));
    return;
  }
  // CMの動画は大きいのでしまわない（iPhoneが少しずつ読む＝Rangeのまま、ブラウザにまかせる）
  if (u.origin === location.origin && /\\/cm\\/[^/]+\\.mp4$/.test(u.pathname)) return;
  if (u.origin === location.origin && /\\/manual\\/[^/]+$/.test(u.pathname)) {
    e.respondWith(caches.open(MCACHE).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (u.origin === location.origin || /fonts\\.(googleapis|gstatic)\\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; })));
  }
});
''')
# アイコン：まさちゃんのエンブレム＋金の「TENGER」（icons/ に作ってある）
for f in ICONS:
    shutil.copy(f'icons/{f}', f'{out}/{f}')
print('built', TARGET, out, sorted(os.listdir(out)), len(html), 'APP_VER', APP_VER, 'MOTHER_VER', MOTHER_VER, 'MANUAL', MAN_VER, len(MAN_IMGS), 'CM', CM, 'LEGAL', LEGAL)
