# 前の 初期の 買い目（第13改訂版）を 入れて おく 道具（テストの 部品：これ だけでは 何も しない）
#   第4.321版で App Store版の 初期の 買い目が かわった。買い目の 中身に よらない 前からの テスト（予約の 行・枠・点数・使わない ゾーンの 字 など）は、
#   前の 初期を「買い目編集で 変えた 設定」（tengel.zones の 新しい 形：データごと）として 先に 入れて おいて、前と 同じ 形で 見る。新しい 初期は test_v321.py・test_native.py で 見る
#   使い方：from test_oldz import OLDZ → ctx.add_init_script(OLDZ)
import json
P, M, O, S = '人気', '中穴', '大穴', '超大穴'
_r = lambda a, b, t: {'a': a, 'b': b, 't': t}
OLD = {'A': [_r(P, [P], [P, M]), _r(P, [M], [P, M])],
       'B': [_r(M, [P], [P, O]), _r(P, [O], [P, O])],
       'C0': [_r(P, [P], []), _r(P, [M], [])],
       'C1': [_r(P, [O], [P, M]), _r(M, [M], [P, O]), _r(O, [P], [P, M])],
       'C2': [_r(P, [O, S], [P, M]), _r(M, [O, S], [P, S]), _r(O, [P], [P, M])]}
SAVED = {'v': 2, 'act': 1, 'slots': {n: OLD for n in '1234'}}
OLDZ = "if (!sessionStorage.getItem('oldz')) { localStorage.setItem('tengel.zones', %s); sessionStorage.setItem('oldz', '1'); }" % json.dumps(json.dumps(SAVED, ensure_ascii=False))
if __name__ == '__main__':
    print('OK')
