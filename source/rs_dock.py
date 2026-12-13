# テスト用：第4.285版（まさちゃん 2026/12/13 09:44「ボード着せ替えを左に寄せて、赤四角くらいの空いたスペースに、購入を復元、配置できない？できるならその1箇所でいいよ！」）
#   上の 帯の 3段目（iPhone）の 決まり＝tc/tc_launch.js の dockFit と 同じ：ミッションの 下に「壁紙&ボード着せ替え」（左よせ）と「購入を復元」（#rsBtn：右はし）。
#   入らない ときは 着せ替えを 左へ（作戦会議の 見える 札か テロップの 右 4px まで）→ 3段目を そろって 0.01 ずつ 小さく（0.6 まで）→ それでも だめなら 名前の 札の 下（右よせ）
#   使い方：probe の JS に RS_JS を 入れて rs（購入を復元の 場所）・rvw（テロップの 幅）を とる → fit(...) で 大きさと 着せ替えの 左 → kise_x_ok(...)
PW, PH, INK = 118, 47, (16 / 500, 30 / 200, 483 / 500, 170 / 200)      # 作戦会議の 絵の 大きさ・見える 札の 場所（tc/tc_launch.js と 同じ）
PLAN_PK = (1 - 2 * 4 / 163) * 36 / ((INK[3] - INK[1]) * PH)
RS_GAP = 3
RS_JS = ("rs: (() => { const e = document.getElementById('rsBtn'); if (!e || e.hidden) return null; const r = e.getBoundingClientRect(); return r.width ? [r.left, r.top, r.right, r.bottom] : null; })(), "
         "rvw: (() => { const e = document.getElementById('rvBtn'); return e && !e.hidden ? e.getBoundingClientRect().width : 0; })()")


def rsw(s):
    """購入を復元の 札の 幅（tc/tc_launch.js の rsW）"""
    return 3 * max(7.5, 9.5 * s) + 8 * s + 2


def fit(rv, ms, k, lab_w, rv_w, has_rs=True):
    """(3段目の 大きさ, 着せ替えの 見える 左 L)。購入を復元が ない・入らない ときは (min(1, 結果待ち・ミッションの 幅 ÷ 110), None)
       rv・ms：結果待ち・ミッションの 場所／k：いまの 大きさ（--dk）／lab_w：着せ替えの 名前の 札の 幅／rv_w：テロップの 幅"""
    kw = int(min(1, (rv[2] - rv[0]) / 110, (ms[2] - ms[0]) / 110) * 100) / 100
    if not has_rs or not lab_w: return kw, None
    em = (lab_w - 12 * k - 2) / max(7.5, 9.5 * k)
    emv = (rv_w - 14 * k - 2) / max(7.5, 9.5 * k) if rv_w else 0
    cx = (rv[0] + rv[2]) / 2; s = kw
    while s >= 0.6 - 1e-9:
        ink_r = cx + max((INK[2] - INK[0]) * PW * s * PLAN_PK, emv * max(7.5, 9.5 * s) + 14 * s + 2 if emv else 0) / 2
        kwid = max(100 * s, em * max(7.5, 9.5 * s) + 12 * s + 2)
        L = min(ms[0], ms[2] - kwid - RS_GAP - rsw(s))
        if L >= ink_r + 4 - 0.01: return s, L
        s = round(s * 100 - 1) / 100
    return kw, None


def kise_x_ok(cap, lab, ms, rs, L):
    """着せ替えの よこの 場所：購入を復元が 右はしに 入る ときは 左よせ（見える 左＝L）・入らない ときは ミッションの まん中・購入を復元は 名前の 札の 下"""
    kl, kr = min(cap[0], lab[0]), max(cap[2], lab[2])
    if rs and L is not None:
        return abs(rs[2] - ms[2]) <= 1 and kr <= rs[0] - 2 and abs(kl - L) <= 1.5 and abs((rs[1] + rs[3]) / 2 - (cap[1] + cap[3]) / 2) <= 1.5
    return abs((kl + kr) / 2 - (ms[0] + ms[2]) / 2) <= 1 and (not rs or (rs[1] >= lab[3] and abs(rs[2] - ms[2]) <= 1))
