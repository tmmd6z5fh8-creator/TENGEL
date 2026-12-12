"""ウルトラパックの 動く 壁紙の 絵と 形（まさちゃんの 絵から 作った もの）を、アプリに 入れる 名前で 集める。
     python3 kisekae/ultra/collect_assets.py [作業場のフォルダ（既定 /home/claude/work/pack）]   → ios/ultra_assets/kg_<id>_<名前>
   名前：見本の site/<名前> → kg_<id>_<名前>・site/theme/<名前> → kg_<id>_t_<名前>（アプリの 中の ファイルは 1つの 場所に 並ぶ）。
   ios/ultra_assets/ は リポジトリに 入れない（.gitignore）。build_ios.py が Resources/ に 入れる"""
import os
import shutil
import sys

K = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(os.path.dirname(K))
sys.path.insert(0, K)
from gl_conv import DEMOS  # noqa: E402

WORK = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/pack'
OUT = os.environ.get('ULTRA_ASSETS') or os.path.join(SRC, 'ios', 'ultra_assets')
EXT = ('.webp', '.json', '.png', '.jpg')


def names(tid, folder):
    site = os.path.join(WORK, folder, 'site')
    out = []
    for root, _, fs in os.walk(site):
        for f in sorted(fs):
            if not f.endswith(EXT):
                continue
            rel = os.path.relpath(os.path.join(root, f), site).replace(os.sep, '/')
            out.append((os.path.join(root, f), 'kg_' + tid + '_' + rel.replace('theme/', 't_').replace('/', '_')))
    return out


# 第4.280版：中身が base64 の 形（format・data）の JSON は、中身 そのままの .bin に する（gl_conv.py が 読み方を 直す）
BIN = {'kg_eclipse_wing.json'}


if __name__ == '__main__':
    import base64
    import json
    os.makedirs(OUT, exist_ok=True)
    tot = 0
    for tid, folder in DEMOS.items():
        n = 0
        for a, b in names(tid, folder):
            if b in BIN:
                raw = base64.b64decode(json.load(open(a, encoding='utf8'))['data'])
                open(os.path.join(OUT, b[:-5] + '.bin'), 'wb').write(raw); n += 1; tot += len(raw)
                if os.path.exists(os.path.join(OUT, b)):
                    os.remove(os.path.join(OUT, b))      # 前の 形（.json の 写し）
                continue
            shutil.copyfile(a, os.path.join(OUT, b)); n += 1; tot += os.path.getsize(a)
        print(tid, n)
    print('合計', round(tot / 1e6, 2), 'MB →', OUT)
