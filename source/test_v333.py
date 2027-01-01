# 第4.333版（2027.01.01-5）の テスト：設計図（Package.swift）は 第4.328版の 文の まま・「近くの端末」の 説明文は ja.lproj/InfoPlist.strings に 書く
#   python3 test_v333.py
#   まさちゃん 2027/1/1 19:53「きえない！」（第4.332版：箱に まとめても 赤い ✕・CouldNotFindNullRecordSeparator）・20:07「ここまでは問題なくできてる！」（第4.328版 ＝ 2026.12.31-1 の zip）
#   第4.328版（大丈夫）と 第4.331版（だめ）の 設計図の ちがいは、第4.330版で 長くした「近くの端末」の 説明文 だけ → 文を もどす・これからも 設計図の 文は かえない
import hashlib, os, re, shutil, subprocess, sys, tempfile, zipfile
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); sys.path.insert(0, os.path.join(W, 'ios')); import appbox as A
fails = []
def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


GOOD = '9fa527a0f3c6c44a6829e41ca9f571d5'      # iPad の Swift Playground で 読めた 設計図（第4.313〜329版）：版の 文字・チーム ID を のぞいた 中身
norm = lambda t: hashlib.md5(re.sub(r'\n            teamIdentifier: "[^"]*",', '', re.sub(r'bundleVersion: "[^"]*"', 'bundleVersion: ""', t)).encode('utf8')).hexdigest()
NET = '近くにいる友達のiPhoneと直接つながって、TENGERカードバトルや馬バトルで対戦したり、フレンドになったりするときに使います。'
print('■ 設計図（Package.swift）'); pk = open('ios/Tengel.swiftpm/Package.swift', encoding='utf8').read()
check(norm(pk) == GOOD, '読めた 設計図と 同じ（かえる ときは：小さい お試し用を iPad で 開いて もらって 赤い ✕ が 出ない ことを 見てから、この 数を 書きかえる）')
check(NET not in pk and '"_tengel-cb._tcp", "_tengel-cb._udp"' in pk and '.camera(purposeString:' in pk and '.photoLibraryAdd(purposeString:' in pk, '長い 説明文は 設計図に 入れない・使う 力（カメラ・写真に 保存・近くの 端末）は 前の まま')
print('■ 組み立て（IOS_PACK=1・ダミーの 鍵）'); O = tempfile.mkdtemp(); E = dict(os.environ, TENGEL_DATA_KEY='0' * 32, APP_VER='2027.01.01-5', IOS_PACK='1', IOS_TOP='Tengel4333'); [E.pop(k, None) for k in ('SRV_PLIST', 'TENGEL_TEST')]; E['IOS_TEAM'] = 'ABCDE12345'
subprocess.run([sys.executable, 'build_ios.py', O], check=True, stdout=subprocess.DEVNULL, env=E); z = os.path.join(O, 'Tengel.swiftpm.zip'); Z = zipfile.ZipFile(z); rd = lambda n: Z.read('Tengel4333.swiftpm/' + n).decode('utf8')
t = rd('Resources/ja.lproj/InfoPlist.strings'); check(f'"NSLocalNetworkUsageDescription" = "{NET}";' in t and t.count(' = ') == 1, '「近くの端末」の 許可の まどの 文（馬バトル・フレンドも）は InfoPlist.strings に')
p = rd('Package.swift'); check(norm(p) == GOOD and 'teamIdentifier: "ABCDE12345"' in p and 'bundleVersion: "20270101.5"' in p, '渡す 形でも、ちがうのは 版の 文字と チーム ID だけ')
check(all(ord(c) >= 32 or c == '\n' for c in p + t) and 'ja.lproj/Localizable.strings' in {n.split('/Resources/')[1] for n in Z.namelist() if '/Resources/' in n}, 'おかしな 字なし・前の Localizable.strings も ある'); shutil.rmtree(O)
print('結果：', 'OK' if not fails else f'NG {len(fails)}'); sys.exit(1 if fails else 0)
