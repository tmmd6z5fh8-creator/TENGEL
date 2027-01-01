# 第4.332版（2027.01.01-4）の テスト：素材を 箱に まとめて ファイルの 数を へらす（ios/appbox.py・AppFiles.swift の AppPack・build_ios.py の IOS_PACK=1）
#   python3 test_v332.py
#   まさちゃん 2027/1/1：16:01「こんなの出てくる… なぜ？」（iPad の Swift Playground で アップロード →「送信できませんでした エラーが起きたため、読み込みに失敗しました」）
#     16:08「これ？」（赤い ✕：読み込めませんでした・CouldNotFindNullRecordSeparator）・16:22「全部やったけど直らないよ もう一度ファイルを確かめて、何か邪魔してない？」（空き 152GB）
import json, os, re, shutil, subprocess, sys, tempfile, zipfile
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, os.path.join(W, 'ios')); import appbox as A
fails = []
def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


print('■ 箱に まとめる・もどす')
T = tempfile.mkdtemp(); r = os.path.join(T, 'r'); os.makedirs(r); S = {}
for n, d in {'index.html': b'<html>', 'cb_bundle.js': b'js', 'srv.json': b'{}', 'PrivacyInfo.xcprivacy': b'<plist/>', 'cb_a.webp': b'RIFF1', 'cb_b.m4a': b'x' * 33, 'rc_c.mp4': bytes(range(256)) * 9, 'ks_d.json': '{"あ":1}'.encode(), 'BIZ-1.woff2': b'wOF2abc', 'poster.jpg': b'\xff\xd8j', 's_m.webp': b'RIFFm'}.items():
    S[n] = d; open(os.path.join(r, n), 'wb').write(d)
n = A.pack(r); L = json.load(open(os.path.join(r, 'pack.json'), encoding='utf8')); ls = sorted(os.listdir(r))
check(n[1] == 7 and ls == sorted(['PrivacyInfo.xcprivacy', 'cb_bundle.js', 'index.html', 'pack.json', 'srv.json'] + L['p']) and set(L['f']) == {'cb_a.webp', 'cb_b.m4a', 'rc_c.mp4', 'ks_d.json', 'BIZ-1.woff2', 'poster.jpg', 's_m.webp'}, f'画面（.html・.js）・srv.json・プライバシーの 申告は 箱に 入れない・ほかは 箱へ（{ls}）')
check(A.unpack(r) == S and all(a % A.ALIGN == 0 for _, a, _ in L['f'].values()), '箱から 出すと 1バイトも 同じ・はじまりは 16 バイトに そろう')
b1 = {p: open(os.path.join(r, p), 'rb').read() for p in L['p']}; r2 = os.path.join(T, 'r2'); os.makedirs(r2)
for n, d in S.items(): open(os.path.join(r2, n), 'wb').write(d if n != 'cb_a.webp' else b'RIFF2new')
A.pack(r2); ch = [p for p in L['p'] if open(os.path.join(r2, p), 'rb').read() != b1[p]]; check(ch == ['pk_cb.bin'], f'1つ かえても、変わる 箱は その 種類 だけ（お客さんの アップデートが 小さい：{ch}）')
try: A.pack(r); ok = False
except AssertionError: ok = True
check(ok, '2回 まとめない'); shutil.rmtree(T)

print('■ アプリの 中（Swift）')
sw = open('ios/Tengel.swiftpm/AppFiles.swift', encoding='utf8').read(); bi = open('build_ios.py', encoding='utf8').read(); st = open('ios/ci/selftest.js', encoding='utf8').read(); rs = open('ios/ci/run.sh', encoding='utf8').read()
check('body = AppPack.data(named: name) ?? AppFiles.webFile(named: name)' in sw and 'let from = body.startIndex' in sw and '(from + range.lowerBound)..<(from + range.upperBound)' in sw and 'options: .alwaysMapped' in sw.split('enum AppPack {')[1].split('enum AppFiles {')[0], '箱を 先に 見る・一部分（Range）は 箱の 中の はじまりから・箱は メモリに 写す だけ')
check('e[1] >= 0, e[2] > 0, e[1] <= box.count - e[2]' in sw and 'boxes.indices.contains(e[0])' in sw, '目次が おかしい ときは 出さない（落ちない）')
check("if os.environ.get('IOS_PACK') == '1':" in bi and 'PH === 8 ? phasePack' in st and 'phase "$IPHONE" iphone 8 700 pack-img bulk-xl report-8' in rs and '-f "$ROOT/ci/FAST"' in rs, 'IOS_PACK=1 で まとめる・GitHub の Mac で 中身を 見る')

print('■ 組み立て（IOS_PACK=1 と なし：素材は 手元に ある もの・ダミーの 鍵）')
O = tempfile.mkdtemp(); E = dict(os.environ, TENGEL_DATA_KEY='0' * 32, APP_VER='2027.01.01-4'); [E.pop(k, None) for k in ('IOS_TEAM', 'SRV_PLIST', 'IOS_PACK', 'TENGEL_TEST')]
for k, e in (('a', E), ('b', dict(E, IOS_PACK='1', IOS_TOP='Tengel4332'))): subprocess.run([sys.executable, 'build_ios.py', os.path.join(O, k)], check=True, stdout=subprocess.DEVNULL, env=e)
za, zb = (os.path.join(O, k, 'Tengel.swiftpm.zip') for k in 'ab'); na, nb = (len([i for i in zipfile.ZipFile(z).infolist() if not i.is_dir()]) for z in (za, zb)); ra, rb = A.unpack(za), A.unpack(zb)
check(ra == rb and len(ra) > 150, f'箱から 出した 中身は、まとめない ときと ぜんぶ 同じ（{len(ra)} こ）'); check(nb <= 60, f'ファイルの 数：{na} → {nb}（60 まで）')
out = lambda z: {i.filename.split('/', 1)[1]: zipfile.ZipFile(z).read(i) for i in zipfile.ZipFile(z).infolist() if '/Resources/' not in i.filename}; top = lambda z: {i.filename.split('/')[0] for i in zipfile.ZipFile(z).infolist()}
check(out(za) == out(zb), 'Swift・設計図（Package.swift）・アイコンは 同じ'); check(top(za) == {'Tengel.swiftpm'} and top(zb) == {'Tengel4332.swiftpm'}, 'zip の 中の いちばん 上の フォルダ：IOS_TOP の 名前（なければ Tengel）'); shutil.rmtree(O)
print('結果：', 'OK' if not fails else f'NG {len(fails)}'); sys.exit(1 if fails else 0)
