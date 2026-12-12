#!/usr/bin/env python3
"""第4.280版：新弾パック「五宝の覚醒」（ウルトラパック）の 絵を ios/ultra_assets/cb2/ に 入れる。

  まさちゃんの カードの 絵（見本の デモ「五宝の覚醒」の img/ に ある もの）を そのまま 写す（作り直さない）。
    ・カード 55種（cb/cb_app.js の NAMES2 と 同じ 名前）× 大きい 絵（_c：800×1200）と 小さい 絵（_s：300×450）
    ・パックの 絵 cb_pack2.webp・ゴッドパックの ロゴ（god_logo.webp → cb_god_logo.webp：アプリの 中は 名前が 1つずつ）
  台帳 ios/ultra_assets/cb2/cb2.json（名前 → SHA-256）。リポジトリには 入れない（ios/ultra_assets/ は .gitignore）

  python3 kisekae/ultra/cb2_assets.py [デモの img フォルダ]
"""
import hashlib
import json
import os
import re
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(os.path.dirname(HERE))
ASSETS = os.environ.get('ULTRA_ASSETS') or os.path.join(SRC, 'ios', 'ultra_assets')
CB2 = os.path.join(ASSETS, 'cb2')
LEDGER = os.path.join(CB2, 'cb2.json')
DEMO = '/home/claude/work/pack/gohou/site/img'

KS = ['1', '2', '3', '4', '5', '6', '7', 'm', 'k']
IDS = ([p + k for p in 'cf' for k in KS] + [p + k + 'r' for p in 'cf' for k in KS]
       + ['x4', 'x6', 'xm', 'xk', 'se2', 'se5', 'u2', 'u5', 'um', 'uk', 'zm1', 'zm2', 'zk1', 'zk2', 'gt1', 'gt3', 'gt7', 'gtm', 'gtk'])
assert len(IDS) == 55 and len(set(IDS)) == 55
OTHER = {'cb_pack2.webp': 'cb_pack2.webp', 'cb_god_logo.webp': 'god_logo.webp'}      # アプリの 名前 → デモの 名前


def names():
    """アプリに 入れる 名前（すべて）"""
    return sorted([f'cb_fc_{i}_{z}.webp' for i in IDS for z in 'cs'] + list(OTHER))


def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def files():
    """ios/ultra_assets/cb2/ に そろって いる 名前（台帳と 同じ 中身の もの だけ）"""
    if not os.path.isfile(LEDGER):
        return []
    led = json.load(open(LEDGER, encoding='utf8'))
    return [n for n in names() if n in led and os.path.isfile(os.path.join(CB2, n))]


def stale():
    """台帳と ちがう ファイルが あれば その 名前（なければ ''）"""
    if not os.path.isfile(LEDGER):
        return ''
    led = json.load(open(LEDGER, encoding='utf8'))
    for n in names():
        p = os.path.join(CB2, n)
        if os.path.isfile(p) and led.get(n) != sha(p):
            return n
    return ''


def check_js(js):
    """cb_app.js の NAMES2 の 名前が この 一覧と 同じか（ちがえば 説明の 文）"""
    m = re.search(r'const NAMES2 = \{(.*?)\};', js, re.S)
    if not m:
        return 'cb_app.js に NAMES2 が ない'
    ids = re.findall(r'(?:^|[,{\s])([a-z0-9]+): \'', m.group(1))
    if sorted(ids) != sorted(IDS):
        return 'cb_app.js の NAMES2 と cb2_assets.IDS が ちがう：' + ' '.join(sorted(set(ids) ^ set(IDS)))
    return ''


def main():
    src = sys.argv[1] if len(sys.argv) > 1 else DEMO
    os.makedirs(CB2, exist_ok=True)
    led = {}
    for n in names():
        s = os.path.join(src, OTHER.get(n, n))
        if not os.path.isfile(s):
            sys.exit('※ ない：' + s)
        d = os.path.join(CB2, n)
        shutil.copyfile(s, d)
        led[n] = sha(d)
    json.dump(led, open(LEDGER, 'w', encoding='utf8'), ensure_ascii=False, indent=1, sort_keys=True)
    tot = sum(os.path.getsize(os.path.join(CB2, n)) for n in led)
    print(f'五宝の覚醒の 絵：{len(led)}こ・{tot / 1e6:.2f}MB → {CB2}')
    err = check_js(open(os.path.join(SRC, 'cb', 'cb_app.js'), encoding='utf8').read())
    if err:
        sys.exit('※ ' + err)


if __name__ == '__main__':
    main()
