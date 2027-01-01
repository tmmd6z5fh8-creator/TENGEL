# 第4.332版：素材（絵・音・動画・字・データ）を 箱（pk_<名前>.bin）に まとめる・もどす
#   わけ（まさちゃん 2027/1/1 16:00〜16:22）：iPad の Swift Playground で 第4.331版（1,646 ファイル）を 開くと「読み込めませんでした」「CouldNotFindNullRecordSeparator」で
#     アップロード できない（空きは 152GB・zip は こわれて いない・展開し直しても 同じ）→ ファイルの 数を 50 くらいに へらす
#   形：Resources/pack.json＝{"v":1,"p":["pk_cb.bin",…],"f":{"cb_bd_crimson.webp":[箱の 番号, はじまり, 長さ],…}}。箱は 中身を そのまま つないだ もの（名前の 順・16 バイトに そろえる）
#     アプリの 中では AppFiles.swift の AppPack が 目次を 見て、その 所だけを メモリに 写して わたす（画面の コードは 前と 同じ 名前で 読む）
#   箱に 入れない もの：画面（.html・.js）・srv.json（Server.swift が じかに 読む）・PrivacyInfo.xcprivacy・ja.lproj
#   python3 ios/appbox.py check <前の Resources か zip> <新しい Resources か zip> … 中身が 同じか 比べる
import io, json, os, sys, zipfile
KEEP_EXT = ('.html', '.js', '.xcprivacy'); KEEP = ('srv.json', 'pack.json'); ALIGN = 16
# 頭の 字 → 箱。同じ 種類を 同じ 箱に（版を 上げても 変わらない 箱は 1バイトも 変わらない ＝ お客さんの アップデートが 小さい）
GROUP = {'cb': 'cb', 'rb': 'rb', 'rc': 'rc', 'tc': 'tc', 'rt': 'tc', 'tk': 'tc', 'hp': 'tc', 'ks': 'ks', 'pb': 'ks', 'kg': 'kg', 'ym': 'ym', 'cin': 'ym',
         'sd': 'fx', 'sgd': 'fx', 'gk': 'fx', 'sfx': 'fx', 's': 'man', 'fg': 'fig', 'fg1': 'fig', 'fg3': 'fig', 'fg4': 'fig', 'fg5': 'fig', 'fg8': 'fig'}


def keep(f): return f in KEEP or f.lower().endswith(KEEP_EXT)


def box_of(f):
    if f.lower().endswith(('.woff2', '.ttf')): return 'font'
    return GROUP.get(f.split('_')[0] if '_' in f else '', 'etc')


def pack(res):
    """Resources の フォルダの 中を まとめる → (箱の 数, 入れた 数, 合計 バイト)"""
    fs = sorted(f for f in os.listdir(res) if os.path.isfile(os.path.join(res, f)) and not keep(f)); by = {}
    assert not any(f.startswith('pk_') for f in fs), 'もう まとめて ある'
    for f in fs: by.setdefault(box_of(f), []).append(f)
    P, F, tot = [], {}, 0
    for i, b in enumerate(sorted(by)):
        name = f'pk_{b}.bin'; P.append(name); at = 0
        with open(os.path.join(res, name), 'wb') as o:
            for f in by[b]:
                d = open(os.path.join(res, f), 'rb').read(); assert d, f
                pad = -at % ALIGN; o.write(b'\0' * pad); at += pad
                o.write(d); F[f] = [i, at, len(d)]; at += len(d); tot += len(d)
    for f in fs: os.remove(os.path.join(res, f))
    open(os.path.join(res, 'pack.json'), 'w', encoding='utf8').write(json.dumps({'v': 1, 'p': P, 'f': F}, ensure_ascii=False, separators=(',', ':')))
    got = unpack(res); assert set(got) >= set(fs) and len(F) == len(fs), 'まとめた 数が ちがう'
    return len(P), len(fs), tot


def unpack(src):
    """Resources の フォルダ（か zip）→ {名前: 中身}。箱が あれば 中身も 出す（pack.json・pk_*.bin は 出さない）"""
    if os.path.isdir(src): R = {f: open(os.path.join(src, f), 'rb').read() for f in os.listdir(src) if os.path.isfile(os.path.join(src, f))}
    else:
        z = zipfile.ZipFile(src); R = {i.filename.split('/Resources/', 1)[1]: z.read(i) for i in z.infolist() if '/Resources/' in i.filename and not i.is_dir()}
    if 'pack.json' not in R: return R
    L = json.loads(R.pop('pack.json').decode('utf8')); B = [R.pop(p) for p in L['p']]
    for f, (i, a, n) in L['f'].items():
        assert f not in R and n > 0 and a + n <= len(B[i]), f; R[f] = B[i][a:a + n]
    return R


if __name__ == '__main__' and sys.argv[1:2] == ['check']:
    a, b = unpack(sys.argv[2]), unpack(sys.argv[3])
    print('前', len(a), '今', len(b), '/ なくなった', sorted(set(a) - set(b))[:8], '/ 新しい', sorted(set(b) - set(a))[:8], '/ 変わった', sorted(f for f in a if f in b and a[f] != b[f])[:12])
