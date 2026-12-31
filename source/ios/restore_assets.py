# 作業の 場所が 新しく なって 絵・音・形（リポジトリに 入れない もの）が なくなった ときに、前に 作った App Store版の パッケージ（zip か フォルダ）から 戻す
#   python3 ios/restore_assets.py <Tengel_xxxx.swiftpm.zip か Tengel.swiftpm フォルダ>
#   Resources/ の 名前で 分ける（build_ios.py の 入れ方の 逆）：
#     ks_<32けた>.<形> → ios/kisekae_blobs/<32けた>.<形>（着せ替えの 見本の 絵）
#     build_fx の ASSET_FILES → ios/fx_assets/（的中ボタンの 絵と 音）
#     bcp_app.files() → ios/bcp_assets/（第4.328版までの 結果ボードカスタムの 絵の ボード）
#     rb_*（webp・mp3・mp4）→ ios/rb_assets/（第4.329版：結果ボード 35枚）＋ sb.json（時計の 帯の 色）を index.html の window.__RB から（もとの 素材 src/ は 戻らない）
#     tc_・rt_・tk_ で はじまる 絵・形・音・動画 と bgm_tengel.m4a（テンゲルBGM）→ ios/tc_assets/（トレーニングセンター）
#     fg で はじまる 形・絵 → ios/fig_assets/（思い出フィギュア）
#   データの 鍵（xt/data_key.txt）は claude.ai の Project の「テンゲル_データ更新の鍵」から 戻す（ここでは 戻さない）
#   第4.280版：
#     cb_art.files()・cb_sfx.files() → ios/cb_assets/（馬カードバトルの 絵と 音）
#     pb_<id>.webp → ios/push_assets/（PUSHボタンの 絵）＋ 台帳 pb.json を 作り直す（restored：もとの 絵 src/ は ない。w・h は パッケージの index.html の
#       window.__KS の themes[].pa・iw・ih は 絵の 大きさ。kisekae/push_art.py は restored の 台帳なら もとの 絵 なしで 使う）
#     kg_*（webp・json・bin）→ ios/ultra_assets/（ウルトラパックの 壁紙）＋ 台帳 ultra.json を 作り直す（restored：PUSH の w・h は window.__KS の themes[].pa）
#     cb2_assets.names()（新弾「五宝の覚醒」の カード・パック・ゴッドパックの 字）→ ios/ultra_assets/cb2/ ＋ 台帳 cb2.json（中身の SHA-256）
#   第4.296版：cin_<名前>.webp → ios/cutin_assets/（カットインの 絵）
#   第4.327版：ym_<絵>_<層>.mp4・webp・ym_<絵>.m4a → ios/yomi_assets/（判定の演出。もとの 動画 src/ は 戻らない）
#     srv.json（ネットの フレンドの つなぐ 先）→ xt/srv_restored.plist（build_ios.py の SRV_PLIST に わたす）・Package.swift の teamIdentifier → xt/team_id.txt
#       （xt/ は .gitignore：公開の リポジトリには 入れない。中身は 画面に 出さない。RESTORE_XT=<フォルダ> で ためしに 別の 場所）
#     もう ある ファイルは 上書き しない（新しい 版で 作り直した もの・まさちゃんの もとの 絵を 消さない）。RESTORE_TO=<フォルダ> で ためしに 別の 所へ
import os, re, shutil, sys, zipfile
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(W, 'kisekae')); sys.path.insert(0, os.path.join(W, 'kisekae', 'bcp'))
from build_fx import ASSET_FILES
import bcp_app, cb_art, cb_sfx
FX, BCP, CB = set(ASSET_FILES), set(bcp_app.files()), set(cb_art.files() + cb_sfx.files())
sys.path.insert(0, os.path.join(W, 'kisekae', 'ultra'))
import cb2_assets      # 第4.280版：新弾の カードの 名前
CB2 = set(cb2_assets.names())
XT = os.environ.get('RESTORE_XT') or os.path.join(W, 'xt')
OUT = os.environ.get('RESTORE_TO') or os.path.join(W, 'ios')
skip = {}
src = sys.argv[1]
if src.endswith('.zip'):
    z = zipfile.ZipFile(src); names = {n.split('/')[-1]: n for n in z.namelist() if '/Resources/' in n and not n.endswith('/') and n.count('/Resources/') == 1 and '/' not in n.split('/Resources/')[1]}
    read = lambda f: z.read(names[f])
else:
    res = os.path.join(src, 'Resources'); names = {f: os.path.join(res, f) for f in os.listdir(res) if os.path.isfile(os.path.join(res, f))}
    read = lambda f: open(names[f], 'rb').read()
got = {}
def put(sub, name, f):
    d = os.path.join(OUT, sub); os.makedirs(d, exist_ok=True)
    if os.path.exists(os.path.join(d, name)):      # 第4.280版：もう ある ものは 上書き しない
        skip[sub] = skip.get(sub, 0) + 1; return
    open(os.path.join(d, name), 'wb').write(read(f)); got[sub] = got.get(sub, 0) + 1
for f in sorted(names):
    m = re.fullmatch(r'ks_([0-9a-f]{32})\.(webp|png|jpg|jpeg|gif|svg)', f)
    if m: put('kisekae_blobs', f'{m.group(1)}.{m.group(2)}', f)
    elif f in FX: put('fx_assets', f, f)
    elif f in BCP: put('bcp_assets', f, f)
    elif re.fullmatch(r'rb_[a-z0-9_]+\.(webp|mp3|mp4)', f): put('rb_assets', f, f)      # 第4.329版：結果ボード
    elif (re.match(r'(tc_|rt_|tk_)', f) and f.rsplit('.', 1)[-1].lower() in ('webp', 'json', 'bin', 'm4a', 'mp4') and f != 'tc_bundle.js') or re.fullmatch(r'bgm_tengel\d*\.m4a', f): put('tc_assets', f, f)      # 第4.171版：爆発の 動画（tc_rt_boom.mp4）・テンゲルBGM（bgm_tengel.m4a）も
    elif re.match(r'fg', f) and f.rsplit('.', 1)[-1].lower() in ('webp', 'json', 'bin'): put('fig_assets', f, f)
    elif f in CB: put('cb_assets', f, f)      # 第4.280版
    elif re.fullmatch(r'pb_[a-z0-9_]+\.webp', f): put('push_assets', f, f)
    elif re.fullmatch(r'kg_[a-z0-9_]+\.(webp|json|bin)', f): put('ultra_assets', f, f)      # 第4.280版：ウルトラパックの 壁紙
    elif f in CB2: put(os.path.join('ultra_assets', 'cb2'), f, f)      # 第4.280版：新弾「五宝の覚醒」
    elif re.fullmatch(r'ym_0[12](_[A-Za-z0-9]+)?\.(mp4|webp|m4a)', f): put('yomi_assets', f, f)      # 第4.327版：判定の演出
    elif re.fullmatch(r'cin_[a-z]+(_bolt|_edge)?\.webp', f): put('cutin_assets', f, f)      # 第4.296版：カットインの 絵（もとの PNG src/ は 戻らない：kisekae/cutin_art.py は ある 絵を そのまま 使う）
# 第4.280版：PUSHボタンの 絵の 台帳（restored）
if 'index.html' in names and any(re.fullmatch(r'pb_[a-z0-9_]+\.webp', f) for f in names):
    import json, io
    from PIL import Image
    html = read('index.html').decode('utf8'); i = html.index('window.__KS=') + len('window.__KS='); j = html.index('</script>', i)
    ks = json.loads(html[i:j].strip().rstrip(';'))
    pb = {}
    for t in ks.get('themes', []):
        pa = t.get('pa') or {}
        if str(pa.get('f', '')).startswith('pb_') and pa['f'] in names:
            b = read(pa['f']); im = Image.open(io.BytesIO(b))
            pb[t['id']] = {'f': pa['f'], 'w': pa['w'], 'h': pa['h'], 'iw': im.size[0], 'ih': im.size[1], 'size': len(b), 'src': ''}
    d = os.path.join(OUT, 'push_assets'); os.makedirs(d, exist_ok=True)
    if pb and not os.path.exists(os.path.join(d, 'pb.json')):
        sys.path.insert(0, os.path.join(W, 'kisekae')); import push_art
        json.dump({'restored': True, 'params': push_art.PARAMS, 'files': pb}, open(os.path.join(d, 'pb.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1, sort_keys=True)
        print('PUSHボタンの 台帳（restored）：', len(pb), 'こ')
# 第4.280版：ウルトラパックの 台帳（restored）・新弾の 台帳・ネットの フレンドの つなぐ 先・チーム ID
import json, io, hashlib
ud = os.path.join(OUT, 'ultra_assets')
if 'index.html' in names and any(re.fullmatch(r'kg_[a-z0-9_]+_push\.webp', f) for f in names) and not os.path.exists(os.path.join(ud, 'ultra.json')):
    from PIL import Image
    sys.path.insert(0, os.path.join(W, 'kisekae')); import push_art as _PA
    html = read('index.html').decode('utf8'); i = html.index('window.__KS=') + len('window.__KS='); j = html.index('</script>', i)
    man = {'v': 1, 'restored': True, 'push': {}, 'still': {}}
    for t in json.loads(html[i:j].strip().rstrip(';')).get('themes', []):
        if not t.get('ultra'):
            continue
        pa = t.get('pa') or {}
        if pa.get('f') in names:
            b = read(pa['f']); im = Image.open(io.BytesIO(b)); w, h = pa['w'], pa['h']
            pz = max(1, min(_PA.PZ_MAX, _PA.FIT_W / w, _PA.FIT_H / h))
            man['push'][t['id']] = {'f': pa['f'], 'w': w, 'h': h, 'iw': im.size[0], 'ih': im.size[1], 'pz': round(pz, 3), 'size': len(b)}
        st, th = f"kg_{t['id']}_still.webp", f"kg_{t['id']}_thumb.webp"
        if st in names and th in names:
            man['still'][t['id']] = [len(read(st)), len(read(th))]
    os.makedirs(ud, exist_ok=True)
    json.dump(man, open(os.path.join(ud, 'ultra.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1, sort_keys=True)
    print('ウルトラパックの 台帳（restored）：PUSH', len(man['push']), 'こ・止まった 絵', len(man['still']), 'こ')
cd2 = os.path.join(ud, 'cb2')
if got.get(os.path.join('ultra_assets', 'cb2')) and not os.path.exists(os.path.join(cd2, 'cb2.json')):
    led = {n: hashlib.sha256(open(os.path.join(cd2, n), 'rb').read()).hexdigest() for n in sorted(CB2) if os.path.isfile(os.path.join(cd2, n))}
    json.dump(led, open(os.path.join(cd2, 'cb2.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1, sort_keys=True)
    print('新弾の 台帳：', len(led), '/', len(CB2), 'こ')
_sb = os.path.join(OUT, 'rb_assets', 'sb.json')      # 第4.329版：結果ボードの 時計の 帯の 色
if 'index.html' in names and os.path.isdir(os.path.dirname(_sb)) and not os.path.exists(_sb):
    _t = read('index.html').decode('utf8'); _k = _t.find('window.__RB=')
    _d = json.JSONDecoder().raw_decode(_t[_k + len('window.__RB='):])[0] if _k >= 0 else {}
    if _d.get('sb'): json.dump(_d['sb'], open(_sb, 'w', encoding='utf8'), separators=(',', ':'))
if 'srv.json' in names and not os.path.exists(os.path.join(XT, 'srv_restored.plist')):
    import plistlib
    v = json.loads(read('srv.json')); os.makedirs(XT, exist_ok=True); p = os.path.join(XT, 'srv_restored.plist')
    with open(p, 'wb') as fh:
        plistlib.dump({'API_KEY': v['k'], 'PROJECT_ID': v['p'], 'BUNDLE_ID': v['b'], 'GCM_SENDER_ID': v['n']}, fh)
    os.chmod(p, 0o600); print('ネットの フレンドの つなぐ 先：xt/srv_restored.plist に 戻した（SRV_PLIST に わたす）')
if src.endswith('.zip') and not os.path.exists(os.path.join(XT, 'team_id.txt')):
    _pk = [n for n in z.namelist() if n.endswith('/Package.swift')]
    _m = re.search(r'teamIdentifier:\s*"([A-Z0-9]{10})"', z.read(_pk[0]).decode('utf8')) if _pk else None
    if _m:
        os.makedirs(XT, exist_ok=True); open(os.path.join(XT, 'team_id.txt'), 'w').write(_m.group(1) + '\n'); os.chmod(os.path.join(XT, 'team_id.txt'), 0o600)
        print('チーム ID：xt/team_id.txt に 戻した')
print('戻した：', got)
if skip: print('もう あったので 上書き しなかった：', skip)
print('的中ボタン', got.get('fx_assets', 0), '/', len(FX), '・結果ボード', got.get('rb_assets', 0), '（前の 形', got.get('bcp_assets', 0), '）・カードバトル', got.get('cb_assets', 0), '/', len(CB),
      '・新弾', got.get(os.path.join('ultra_assets', 'cb2'), 0), '/', len(CB2), '・ウルトラパックの 壁紙', got.get('ultra_assets', 0))
