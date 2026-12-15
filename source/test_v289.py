# 第4.289版のテスト
#   python3 test_v289.py [code] [fig]（なしで ぜんぶ）
#   まさちゃん 2026/12/15 11:47（思い出フィギュア ① ロイヤルポニー の 写真 3まい・赤丸）「まだ全然汚いよ このフィギュアは元のデータから色合わせて、指示したところは指示通り綺麗に直して！」
#   赤丸：上の 面の リボンの 青の はみ出し（ぎざぎざ）・筒の 上の 内がわの 青っぽい 三日月・横の 大理石の 上の 角の 暗い きざみ・大理石と リボンの あいだの 金茶色・
#         リボンの きわの 金茶色／白い とげ・うらの わくの 角の 白い すじ・わくの 下の 棒の 白い ぎざぎざ・横の 下の 灰色の かたまり
#   → fig：横の 大理石は 元の 横の 大理石の 色（きれいな 点 だけで 作った 平らな 絵：金茶・ピンク・青 なし・光り方は 法線の 絵＝赤 1）／
#          上の 面の リボンの さかいに 元の 灰色 なし・細い 青い すじ なし／うらの わくの 下の 棒は 金（暗い みぞ・白い 線 なし）・黒は 板の 線の 内 だけ
#     （ios/fig_assets：リポジトリに 入れない → ない とき〈CI〉は code だけ）
import os, sys
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W)
ALLP = ('code', 'fig')
PARTS = [a for a in sys.argv[1:] if a in ALLP] or list(ALLP)
fails = []


def check(c, label):
    print(('  ✅ ' if c else '  ❌ ') + label, flush=True)
    if not c: fails.append(label)


rd = lambda p: open(p, encoding='utf8').read()

if 'code' in PARTS:
    print('■ 書き方（fig_marble.py の 第4.289版）')
    fm, fr, rm = rd('kisekae/fig/fig_marble.py'), rd('kisekae/fig/README.md'), rd('README.md')
    check('def side_images(D0, pimg=None):' in fm and 'def sample_side(SIM, q):' in fm and "SIM, info['side_img'] = side_images(D0, img)" in fm,
          '横の 大理石：元の 横の 絵の きれいな 点 だけで 作る 平らな 絵（side_images）で 塗る')
    check('反対の 横の 元の きれいな 大理石' in fm and 'np.linalg.norm(ch - chm, axis=1) < 0.075' in fm,
          '金茶色の しみ の 所は 反対の 横の きれいな 大理石・きれいな 点は 色みが まん中に 近い 点 だけ')
    check('((fxT > 0.9) & (dxo < 0.008))' in fm and 'sideTop = ' in fm and '& ~sideTop' in fm,
          'まっすぐ 横 向きの 面の 上（8mm まで）は 色に よらず 塗る・金の ふちの 下の かたは 横の 大理石（上の 面に 入れない）')
    check('return val, np.ones(len(q), bool)' in fm and 'onDome = ' in fm and "EX = (fn[:, 1] > 0.25) & (fn[:, 1] > np.abs(fn[:, 0])) & ~TOP & ~sideTop" in fm and 'k &= np.linalg.norm(chq - chm, axis=1) < 0.08' in fm and 'return val, not_gold(W)' in fm,
          '上の 面：塗られた リボンの 青も 大理石（上の 面の 形から 6mm の 上 向きの 三角も・金の 点と 金の ふちは のこす・下の 台の 大理石は 黄土色を 入れない）')
    check('YFB = 0.478' in fm and '(C[:, 1] > YFB)' in fm, 'うらの わく：下の 棒（y 0.478〜）も わく（金 ひとつ）')
    check('def floor_octagon(D, zp, plate, sspot):' in fm and 'def oct_sdf(Q, B):' in fm and 's = oct_sdf(P, B)' in fm and "cut_plate(D, bspot, spot, tsF, tuple(sp['screw']))" in fm,
          'うらの 板：床の ふちの 八角形で 切る（角に 平らな 金の 三角・上に 金の すじ なし）')
    check('YSB = 0.515' in fm, '横の 大理石の 下の はし 0.515（下の まるい はし・前の 下も 大理石）')
    check("NT = (np.abs(C[:, 0]) > 0.7)" in fm and 'notch_col' in fm, 'リボンの 金の ふちの 折れ目の 下の こげ茶 → くらめの 金')
    check('if S < 2048:' in fm and 'cN2.reshape(S, f_, S, f_).any(axis=(1, 3))' in fm and 'nsel2 = ~(sel | fam)' in fm and 'PAINT_FAM[0] = (C[:, 0] > -0.76)' in fm,
          '小さい 絵：台の 外の 島の 点を ふくむ 点は 塗らない・台の 中どうしで 分けあう 点は 塗る')
    check(not os.path.exists('kisekae/fig/fig_marble_tex.py') and 'fig_marble_tex' not in fm, '作り物の 大理石（fig_marble_tex.py）は 消した')
    check('13. **第4.289版' in fr and 'side_images' in fr, '説明：kisekae/fig/README.md の 13')
    check('第4.289版' in rm and 'test_v289.py' in rm, 'README：第4.289版・test_v289.py')

if 'fig' in PARTS:
    print('■ 思い出フィギュア ①：横の 大理石（元の 色）・上の 面の リボンの さかい・うらの わくの 下の 棒')
    FULL = os.path.join(W, 'ios', 'fig_assets')
    if not os.path.isfile(os.path.join(FULL, 'fg1.json')):
        print('※ 思い出フィギュアの 形と 絵（ios/fig_assets）が ないので ここまで')
    else:
        import numpy as np
        from PIL import Image
        from scipy import ndimage as nd
        sys.path.insert(0, os.path.join(W, 'kisekae', 'fig')); sys.path.insert(0, os.path.join(W, 'kisekae'))
        import fig_back as FB, fig_prep as FP
        LIB = FP.lib(); LW = np.array([0.299, 0.587, 0.114])
        D = FB.load(FULL, 1); P, I, UV = D['P'], D['I'], D['UV']; m = D['m']; p8 = m.get('p288') or {}
        pos, cov = FP.mesh_pos(LIB, P, I.astype(np.int32), UV[I], 2048)
        idx = np.arange(len(I) * 3, dtype=np.int32).reshape(-1, 3)
        tid, _ = FP.uv_raster(LIB, UV[I].reshape(-1, 2), idx, np.repeat(np.arange(len(I), dtype=np.float64)[:, None, None], 3, 1), 2048, 2048)
        tid = np.where(cov, np.rint(tid[..., 0]).astype(np.int64), -1)
        fn, _ = FB.face_normals(P, I)
        on = cov & (tid >= 0); iy, ix = np.nonzero(on); Q = pos[on]; T = tid[on]; col = D['tex']['c'][on]; N_ = fn[T]
        mr = D['tex']['m'][iy // 2, ix // 2]
        x, y, z = Q[:, 0], Q[:, 1], Q[:, 2]; mx, mn = col.max(1), col.min(1); sat = (mx - mn) / np.maximum(mx, 1e-6); lum = col @ LW
        check(p8.get('v') == 3 and p8.get('S', 0) > 1000 and p8.get('T', 0) > 500 and p8.get('M', 0) > 1000,
              f"fg1.json の p288：第4.289版（v {p8.get('v')}・横の 三角 {p8.get('S')}・上の 面 {p8.get('T')}・大理石 {p8.get('M')}）")
        # 横の 面（まっすぐ 横 向き・外へ 8mm まで・金の ふちの 下）：大理石の 所 ぜんぶ（うしろの 帯 〜 前の 帯）
        dxo = np.where(x > 0, x - (0.72455 - 0.04048 * z + 0.00287 * y), -(x - (-0.68101 + 0.07246 * z - 0.00260 * y)))
        side = (np.abs(N_[:, 0]) > 0.9) & (np.sign(N_[:, 0]) == np.sign(x)) & (dxo > -0.05) & (dxo < 0.008) & (y > 0.62) & (y < 1.495) & (z > -0.478) & (z < -0.14)
        gold_s = (col[:, 0] > 0.45) & (col[:, 0] > col[:, 2] * 1.8) & (sat > 0.45)           # はっきりした 金
        goldish = (col[:, 0] > col[:, 2] * 1.45) & (sat > 0.32)                              # 金茶色・黄土色（うすい ものも）
        pink = (col[:, 0] > col[:, 1] + 0.12) & (col[:, 2] > col[:, 1] + 0.02)               # ピンクの 落書き
        bl = (col[:, 2] > col[:, 0] * 1.15) & (sat > 0.25)
        front = side & (z > -0.31)                                                            # 元は 金茶色の しみ だった 所（リボンと 大理石の あいだ）
        rate = lambda k, base: float((k & base).sum() / max(base.sum(), 1))
        g_s, t_s, p_s, b_s = rate(gold_s, side), rate(goldish, side), rate(pink, side), rate(bl, side)
        g_f, t_f = rate(gold_s, front), rate(goldish, front)
        #   うすい 金茶色が すこし のこるのは 島の ふちの 点（WebP は 2×2 の 点で 色み 1つ：となりの 島の 金と まざる）
        check(side.sum() > 30000 and g_s < 0.003 and t_s < 0.015 and p_s < 0.003 and b_s < 0.001,
              f'横の 大理石（{int(side.sum()):,}点）：金 {g_s * 100:.2f}%・うすい 金茶色 {t_s * 100:.2f}%（島の ふち）・ピンク {p_s * 100:.2f}%・青 {b_s * 100:.2f}%')
        check(front.sum() > 8000 and g_f < 0.003 and t_f < 0.015, f'大理石と リボンの あいだ（元は 金茶色：{int(front.sum()):,}点）：金 {g_f * 100:.2f}%・うすい 金茶色 {t_f * 100:.2f}%')
        for sg, nm, ref in ((1, '右', np.array([198, 178, 169]) / 255), (-1, '左', np.array([204, 177, 165]) / 255)):
            k = side & (np.sign(x) == sg) & (lum > 0.5)
            med = np.median(col[k], 0)
            check(k.sum() > 10000 and np.abs(med - ref).max() < 0.045, f'{nm}の 横の 大理石の 色の まん中 {np.round(med * 255).astype(int).tolist()}＝元の 横の 大理石 {np.round(ref * 255).astype(int).tolist()} に 近い')
        lm = float(np.median(lum[side])); veins = side & (lum < lm - 0.08) & (sat < 0.3)
        vr = float(veins.sum() / max(side.sum(), 1))
        check(0.01 < vr < 0.2, f'横の 大理石に すじ（まわりより 暗い 灰色の 点 {vr * 100:.1f}%：すじの ない のっぺり で ない）')
        r1 = float((mr[side, 0] > 0.5).mean())
        check(r1 > 0.99, f'横の 大理石の 光り方：法線の 絵（赤 1）{r1 * 100:.1f}%（三角ごとに 明るさが かわらない）')
        # 法線の 絵：となりの 点との ちがいが 小さい（なめらか）
        nm1 = D['tex']['n'] * 2 - 1; sm = np.zeros(nm1.shape[:2], bool); sm[iy[side] // 2, ix[side] // 2] = True
        sm &= nd.binary_erosion(sm, iterations=2)
        a_ = nm1[:, :-1][sm[:, :-1] & sm[:, 1:]]; b_ = nm1[:, 1:][sm[:, :-1] & sm[:, 1:]]
        a_ /= np.linalg.norm(a_, axis=1, keepdims=True); b_ /= np.linalg.norm(b_, axis=1, keepdims=True)
        dang = np.degrees(np.arccos(np.clip((a_ * b_).sum(1), -1, 1)))
        check(len(dang) > 5000 and float(np.percentile(dang, 99)) < 4.0, f'横の 法線の 絵が なめらか（となりとの ちがい 99% が {float(np.percentile(dang, 99)):.2f}° の 中）')
        # 上の 面：リボンの さかいの 灰色・細い 青い すじ
        #   前の はし（z > −0.21：前の ボードと 月桂樹の うしろ・ほかの 形と 絵の 点を 分けあう）は 数えない
        topr = (N_[:, 1] > 0.5) & (y > 1.52) & (y < 1.66) & (z > -0.47) & (z < -0.21) & (np.abs(x) < 0.70)
        grayb = (col[:, 2] >= col[:, 0] - 0.01) & (sat < 0.3) & (lum > 0.25) & (lum < 0.62)
        g_t = float((grayb & topr).sum() / max(topr.sum(), 1))
        check(topr.sum() > 20000 and g_t < 0.003, f'上の 面（{int(topr.sum()):,}点）：元の 青っぽい 灰色 {g_t * 100:.2f}%（リボンの さかいも 白い 大理石）')
        blm = np.zeros(cov.shape, bool); blm[iy[topr & bl], ix[topr & bl]] = True
        thin = blm & ~nd.binary_dilation(nd.binary_opening(blm, structure=np.ones((3, 3), bool), iterations=2), structure=np.ones((3, 3), bool), iterations=2)
        check(int(thin.sum()) < 150, f'上の 面の 細い 青い すじ（落書き）：{int(thin.sum())}点（リボンの 青の 大きな 所は 元の まま）')
        # うらの 板の 線（第4.289版：床の ふちの 八角形）
        rr = p8['rr']
        def sdv_of(X, Y):
            dx_, dy_ = X - rr['cx'], Y - rr['cy']
            if 'k' not in rr:
                qx_, qy_ = np.abs(dx_) - rr['AX'], np.abs(dy_) - rr['AY']
                return np.hypot(np.maximum(qx_, 0), np.maximum(qy_, 0)) + np.minimum(np.maximum(qx_, qy_), 0) - rr['RP']
            kk_ = np.where(dy_ > 0, np.where(dx_ > 0, rr['k'][0], rr['k'][1]), np.where(dx_ > 0, rr['k'][2], rr['k'][3]))
            return np.maximum(np.maximum(np.abs(dx_) - rr['hx'], np.abs(dy_) - rr['hy']), (np.abs(dx_) + np.abs(dy_) - kk_) / np.sqrt(2.0))
        sdv = sdv_of(x, y)
        #   わくの 三角は ぜんぶ わくの 金の 四角（p286 の rim）を 読む → 三角で 見る：下の 棒（板の 線より 下・台の 上の 棒より 上）の うしろ 向きの 三角が 元の 絵（暗い みぞ・白い 線）を 読んで いない
        Cb = P[I].mean(1); u2 = UV[I] * 2048

        def in_sq(sq):
            x0, y0, b = sq; return ((u2[..., 0] >= x0 - 1) & (u2[..., 0] <= x0 + b + 1) & (u2[..., 1] >= y0 - 1) & (u2[..., 1] <= y0 + b + 1)).all(1)
        rim_t, back_t = in_sq(m['p286']['rim']), in_sq(m['p286']['back'])
        barT = (Cb[:, 2] < -0.528) & (Cb[:, 2] > -0.565) & (Cb[:, 1] > 0.48) & (Cb[:, 1] < (rr['cy'] - rr['hy'] if 'hy' in rr else rr['cy'] - rr['AY'] - rr['RP'])) & (np.abs(Cb[:, 0]) < 0.6) & (fn[:, 2] < -0.15)
        rx, ry, rb = m['p286']['rim']; gcol = D['tex']['c'][ry + rb // 2, rx + rb // 2]
        orig_t = barT & ~rim_t & ~back_t
        check(barT.sum() > 30 and int(orig_t.sum()) == 0 and gcol[0] > gcol[2] * 1.8,
              f'うらの わくの 下の 棒（三角 {int(barT.sum())}）：ぜんぶ わくの 金（元の 絵の 暗い みぞ・白い 線を 読む 三角 {int(orig_t.sum())}）')
        plate_out = (lum < 0.15) & (z < -0.535) & (N_[:, 2] < -0.9) & (sdv > 0.004) & (np.abs(x) < 0.75) & (y > 0.49) & (y < 1.62)
        check(int(plate_out.sum()) < 50, f'黒は 板の 線の 内 だけ（線の 外の 黒い 点 {int(plate_out.sum())}）')
        # 板の 床（板の 高さの 平らな 三角）：線の 内に 金の 四角の 三角が ない（角に 平らな 金の 三角 なし：まさちゃん 13:10 の 1・2まいめ）
        flatT = (fn[:, 2] < -0.985) & (np.abs(Cb[:, 2] - float(np.median(Cb[back_t, 2]))) < 0.003) & (np.abs(Cb[:, 0]) < 0.72)
        sdT = sdv_of(Cb[:, 0], Cb[:, 1])
        gin = flatT & rim_t & (sdT < -0.002)
        check('k' in rr and len(rr['k']) == 4 and int(gin.sum()) == 0, f"板の 線は 八角形（角 k {rr.get('k')}）・線の 内の 床に 金の 三角 {int(gin.sum())}")
        # 上の 面に 塗られた リボンの 青（まさちゃん 13:11）：上の まるい 面の 上の 三角の 青い 点
        top_all = (N_[:, 1] > 0.6) & (y > 1.52) & (y < 1.64) & (z > -0.47) & (z < -0.12) & (np.abs(x) < 0.72)
        tsTop = np.zeros(len(I), bool); tsTop[T[top_all]] = True
        bl_s = (col[:, 2] > col[:, 0] * 1.6) & (sat > 0.5)
        b_top = int((bl_s & top_all & np.isin(T, np.nonzero(tsTop)[0])).sum())
        check(b_top < 300, f'上の まるい 面の 青い 点 {b_top}（左右の リボンの 下の 青も 白い 大理石）')
        # 右の 横の 下の 前の ひれ（白い バリ）：三角は 1点に つぶれて いる
        finc = int(p8.get('fin', 0)); A_ = np.linalg.norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), axis=1)
        Cf = P[I].mean(1); hasfin = (Cf[:, 0] > 0.714) & (Cf[:, 0] < 0.756) & (Cf[:, 1] > 0.508) & (Cf[:, 1] < 0.578) & (Cf[:, 2] > -0.25) & (Cf[:, 2] < -0.174) & (A_ > 1e-9) & (fn[:, 0] > 0.85)
        check(finc > 20 and int(hasfin.sum()) == 0, f'右の 横の 下の 前の ひれ（白い バリ）：つぶした 三角 {finc}・のこる 外 向きの 面 {int(hasfin.sum())}')
        # 横の 下の まるい はし（y 0.52〜0.60）：大理石（金 なし）
        dxo2 = np.where(x > 0, x - (0.72455 - 0.04048 * z + 0.00287 * y), -(x - (-0.68101 + 0.07246 * z - 0.00260 * y)))
        band = (N_[:, 0] * np.sign(x) > 0.3) & (y > 0.525) & (y < 0.60) & (z > -0.47) & (z < -0.15) & (dxo2 > -0.08) & (dxo2 < 0.006)
        gb_ = float((gold_s & band).sum() / max(band.sum(), 1))
        check(band.sum() > 3000 and gb_ < 0.01, f'横の 下の まるい はし（{int(band.sum()):,}点）：金 {gb_ * 100:.2f}%（金の とげ なし）')

print()
print('結果：', 'OK' if not fails else f'NG {len(fails)}')
for f in fails: print('  ❌', f)
sys.exit(1 if fails else 0)
