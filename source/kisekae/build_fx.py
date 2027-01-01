"""的中ボタン（App Store版 第3弾：アップデート指示書 10章・16.2〜16.6）：見本（gen_fx.py・boards.py）の CSS と HTML を、
   アプリの画面（source/fx.js）が使う形に束ねる。
     python3 build_fx.py <出力.json>     … 確かめる用（build_pwa.py は TARGET=app のとき bundle() を呼んで index.html に入れる）
   束ねるもの
     css   … 見本の COMMON_CSS（重ねる画面から）・HIT_CSS・MISS_CSS・BIG_CSS・BURST_CSS・fz_css()（FREEZE_CSS＋ネオンのカット）・
             いつもの（default）のボード（boards.py）・アプリ用の足し（舞台・お金なしの行）。
             全部の選択子を .fxs（390×844 の舞台）の中だけに効かせ、@keyframes の名前に fx を付ける（アプリの CSS とかぶらない）。
             「視差効果を減らす」の @media の中身は .fxs.calm にも効かせる（設定の「演出を控えめにする」：16.6）
     push  … PUSHの画面（hit・hit_t・big_t・fz_t）。第4.109版：テーマの ない big・fz の PUSH は 入れない（使って いない）
     reveal… 押したあと（hit・big・miss・特別な 演出）。{{BOARD}} にボード・{{N}} に行の数が入る。第4.109版：前の ど的中（fz）は 入れない（くじで 出ない）
     board … ボードの部品（すみの飾り・見出し）。行は fx.js が作る（券種ごとの 結果・お金なし：16.4）
     sfx   … 効果音のファイル名（アプリの Resources に入れる。リポジトリには入れない：1章の11）
   見本の /_blob/… の絵は、アプリの中のファイルに置きかえる（第4.109版：ネオンの カットの 絵 fz_nglow・fz_ncore と その CSS（.nic）は 入れない）。
   第5弾（16.3 の 特別な 演出）：プレミアムど的中（pc・premium_cute.py）・超プレミアムど的中（zp・super_premium.py）・神様的中（gd・kami.py）・
     超神様的中（sgd・kami_super.py：動画）・超プレミアム神様的中（spg：超プレミアムの ①〜③ → 昇格の 動画 → 超神様の 動画）の CSS と 押したあとの HTML も 束ねる。
     絵（premium_blobs.json・kami_blobs.json の 名前.webp）・動画（sgd_film.mp4・spg_up.mp4）・さいごの 1まい（sgd_last.webp）・音 6こ も Resources に 入れる
     （build_fx_assets.py・build_fx_films.py で 手元に 作る）。動画は fx.js が <video> を 作って 舞台に 置く（art＝先に 読む 絵・films＝動画・t＝秒の きまり）
   第4.66版：ど的中・紫電（sd・shiden.py）。絵（shiden_blobs.json）と 音 1こ（sfx_sd）を 足す。
   第4.70版：紫電の ② は 動画（sd_film.mp4・flat/shiden_film.py）＋ ③ の 絵 4まい。動画は 超神様と 同じく fx.js が <video class="sgv"> で 舞台に 置く
   第4.71版：紫電は はじめから おわりまで 動画（ど！！！的中も 3D）＋ さいごの 1まい（sd_last.webp）。押した 瞬間に ど的中と 同じ プチュン（FZ_HTML）と その 音（sfx_sdp）
   第4.117版：神様極的中（gk・kami_kiwami.py）：動画 gk_film.mp4・さいごの 1まい gk_last.webp・音 sfx_gk.m4a。押した 画面は ノーマルど的中と 同じ（.ndt・音 sfx_ndt）
   第4.162版（まさちゃん 2026/11/12 22:56「プレミアムど的中／超プレミアム神様的中／この二つ消して！」・22:32「一枚目の球体のシーン消して！…鳥居とか文字関係はこのファイルのデータを使って！」）：
     ・プレミアムど的中（pc）と 超プレミアム神様的中（spg）は アプリに 入れない：押したあと（reveal_pc・reveal_spg）・CSS（pc_css・zp_css・spg_css）・絵（pm_….webp 43まい）・
       音（sfx_pc・sfx_zp・sfx_spg・sfx_spg_up）・昇格の 動画（spg_up.mp4）。作る 道具（premium_cute.py・super_premium.py・kami_super.py の spg_…）と もとの ファイルは のこす
     ・超神様の 動画は 新しい もの（球体の 場面なし・字と 鳥居は まさちゃんの 3D：385コマ・12.83秒）＝ sgd_film2.mp4・さいごの 1まい sgd_last2.webp・音 sfx_sgd2.m4a。
       前の もの（sgd_film.mp4・sgd_last.webp・sfx_sgd.m4a）は もとの フォルダに のこして アプリには 入れない（assets_dir.py の superseded）
   第4.250版（まさちゃん 2026/11/29 21:00「極ど的中の演出のプチュンの前消せる？」・21:02「超神様的中と神様極的中の最初に激馬熱馬のプチュン入れて！」「どれも違和感なく仕上げて！」）：
     ・極ど的中の 入り（ノーマルど的中の 押した 画面・幕・動画の はじめ → ブラックアウト）を 消した ＝ ノーマルど的中の 押したあと（reveal_nd）・CSS（normal_do.nd_css）・
       動画（nd_film4.mp4）・音（sfx_nd.m4a）と 押した 画面の 音（sfx_ndt.m4a：神様極的中の 押した 画面も なくした）は アプリに 入れない（名前は 作る 道具の ために ND_OFF に のこす）
     ・超神様的中・神様極的中の はじめは 激馬熱馬の プチュン：tc/tc_fx.js の GK（dim・line・dark・fade・sePc）と GKL（線の 形）を 読んで t.PK と sfx.gkp に 入れる（geki_pchun）。
       音の ファイル（第4.251版：tc_se_gk_pchun3.m4a・第4.250版は tc_se_gk_pchun2.m4a）は トレーニングセンターの 素材（ios/tc_assets）に ある ＝ ASSET_FILES（的中ボタンの 素材 ios/fx_assets）には 入れない"""
import json
import os
import re
import sys

K = os.path.dirname(os.path.abspath(__file__))
# 第4.109版：前の ど的中（fz）の ネオンの カットの 絵（fz_nglow.webp・fz_ncore.webp）は アプリに 入れない（その 押したあと reveal.fz は くじで 出ない ので 消した）
ASSETS = {}
#   第4.108版〜第4.328版：結果ボードカスタム「ボードを持つ馬」の 部品（bcx_hb_*.webp：頭と首・前足・後ろ足・しっぽ・目を とじた 所：r3d/fx/board_horse_parts.py）。
#   第4.329版で 結果ボードを 35枚に 入れかえた（rboard.js・rb_art.py）ので アプリに 入れない（もとの フォルダには 残す）
#   第4.113版：「出世馬」の 幻の 馬の 絵（bcx_ph0・bcx_ph1.webp：極ど的中の 動画の コマ）は 出世馬と いっしょに 消した
# 第4.109版：前の ど的中の 音（sfx_fz.m4a）は 入れない（ど的中の PUSH の 音 fz_push は プレミアム・紫電・ノーマル・超神様が 使う）
SFX = dict(hit_push='sfx_hit_push.m4a', hit='sfx_hit.m4a', big_push='sfx_big_push.m4a', big='sfx_big.m4a', fz_push='sfx_fz_push.m4a',
           sgd='sfx_sgd2.m4a',                                                                                               # 第5弾：超神様的中の 音（16.5）。第4.162版：新しい 動画の 音（前の sfx_sgd.m4a は 入れない）・
                                                                                                                             #  プレミアム（pc）・超プレミアム（zp）・超プレミアム神様（spg・spg_up）の 音は なし
           sd='sfx_sd.m4a', sdp='sfx_sdp4.m4a',                                                                              # 第4.66版：ど的中・紫電の 音・第4.71版：押した 瞬間の プチュンの 音
                                                                                                                             #  第4.245版（まさちゃん 2026/11/29 12:36「qで！」）：プチュンは テンゲルの オリジナル「ガガガ振動」（sfx_sdp2.m4a：kisekae/tc/snd/sfx_sdp_alt.py の Q・低音と 振動）。前の sfx_sdp.m4a は 入れない
                                                                                                                             #  第4.246版（14:24「やっぱり青白プチュンの音、qからpに変更できる？」）：同じ 道具の P「重低音フリーズ」（sfx_sdp3.m4a）に かえた。Q の sfx_sdp2.m4a は 入れない（もとの フォルダには 残す）
                                                                                                                             #  第4.251版（11/30 01:06「青白プチュン音をpからxに変更して！」）：同じ 道具の X「青い稲妻」（sfx_sdp4.m4a）に かえた。P の sfx_sdp3.m4a は 入れない（もとの フォルダには 残す）
           gk='sfx_gk4.m4a')                                                                                                 # 第4.117版：神様極的中の 音。第4.215版：寄りを ゆっくりに した 動画（第15稿）の 時刻の 音（前の sfx_gk.m4a は 入れない）
                                                                                                                             #  第4.216版：寄りを 1つ 0.6秒に した 動画（第16稿）の 時刻の 音（前の sfx_gk2.m4a は 入れない）
                                                                                                                             #  第4.251版：寄りを 1つ 0.5秒に した 動画（第17稿）の 時刻の 音（前の sfx_gk3.m4a は 入れない）
FILMS = dict(sgd_film='sgd_film2.mp4',                          # 第5弾：超神様の 動画。第4.162版：新しい 動画（球体の 場面なし・まさちゃんの 3D の 字と 鳥居）・昇格の 動画（spg_up）は なし
             sd_film='sd_film5.mp4',                            # 第4.70版：ど的中・紫電の 動画（flat/shiden_film.py：第4.71版 ど！！！的中まで）。第4.163版：新しい 動画（馬と 字は まさちゃんの 3D）。第4.164版：字を 明るく（…3）
                                                                #   第4.195版（まさちゃん 2026/11/18 12:02「極ど的中の演出、このファイルの3Dと入れ替えて！」）：顔の 場面（54〜113コマ）だけ 新しい 馬
                                                                #   （flat/shiden_thunder.py）＝ …5。うしろは …4 と 同じ ＝ さいごの 1まいは sd_last4.webp の まま
             gk_film='gk_film5.mp4')                             # 第4.117版：神様極的中の 動画（kami_kiwami.py・できた 動画から build_fx_films.py の gk_film）
                                                                #   第4.215版（まさちゃん 2026/11/24 01:35）：顔の まだら・かけら・寄りを ゆっくり（第15稿：kisekae/gk15/）＝ …3（413コマ・13.77秒）
                                                                #   第4.216版（まさちゃん 2026/11/24 11:01・12:23）：はじめの 顔を 3D から（下向き → 上へ）・寄りを 1つ 0.6秒（第16稿：kisekae/gk16/）＝ …4（389コマ・12.97秒）
                                                                #   第4.251版（まさちゃん 2026/11/30 00:57「神、様、的、中、のカットインもう少し早くして！リズムよく！」）：寄りを 1つ 0.5秒（第17稿：GK_CU_N=15 kisekae/gk16/）＝ …5（377コマ・12.57秒）
STILL = dict(sgd_last='sgd_last2.webp', sd_last='sd_last4.webp', nd_last='nd_last4.webp',  # 超神様（第4.162版：新しい 動画の）・紫電・ノーマルど的中（第4.163版 → 第4.164版：新しい 動画の）の さいごの 1まい（視差効果を減らす 時・動画が 動かない 時）
             gk_last='gk_last3.webp')                                                    # 第4.117版：神様極的中（第4.215版：第15稿の さいごの コマ ＝ 絵は …2 と 同じ 場面。第4.216版：第16稿も さいごの 場面は 同じ ＝ …3 の まま）


def blob_names():
    """見本の 絵の 名前（premium_blobs.json・kami_blobs.json）→ {名前: id}"""
    out = {}
    for fn in ('premium_blobs.json', 'kami_blobs.json'):
        out.update(json.load(open(os.path.join(K, fn), encoding='utf-8')))
    return out


# 第4.86版（まさちゃん「あと一枚目の的中ボタン各種の、赤い×が書いてある演出消して！」）：隠れど的中・超プレミアムど的中・神様的中は アプリから 消した
#  （くじで 出ない・テスト版の ボタンも なし）。神様的中の 絵 24まい（約1.7MB）・音・CSS・押したあと（reveal_gd）と 超プレミアムど的中の 押したあと（reveal_zp）は
#  アプリに 入れない（作る 道具 kami.py・kami_art.py・super_premium.py は のこす）
# 第4.162版：プレミアムど的中の 絵（pm_….webp：premium_blobs.json の 43まい・約2.3MB）も 入れない
# 第4.175版：ノーマルど的中の さいごの 1まい（STILL['nd_last']）は 入れない。第4.250版：ノーマルど的中は 動画・音も 入れない（下の ND_OFF）＝ ART に nd は ない
ART = dict(sd=[STILL['sd_last']],                                                                                  # ど的中・紫電の 動画の さいごの 1まい（第4.71版）
           sgd=[STILL['sgd_last']],
           gk=[STILL['gk_last']])                                                                                  # 神様極的中の 動画の さいごの 1まい（第4.117版）
ART_FILES = sorted(set(ART['sd'] + ART['sgd'] + ART['gk']))
# 第4.250版（まさちゃん 2026/11/29 21:00「極ど的中の演出のプチュンの前消せる？」）：極ど的中の 入り（ノーマルど的中の 押した 画面・幕・動画の はじめの 5.34秒）を 消した。
#   ノーマルど的中の 動画・音（第4.77版）と 押した 画面の 音（第4.79版：神様極的中の 押した 画面も 激馬熱馬の プチュンに 置きかえた）は アプリの どこにも 出ない ので 入れない。
#   名前は 作る 道具（build_fx_films.py の nd）の ために のこす。もとの ファイル（ios/fx_assets）は 消さない・上書きしない（軽い 版には 入れない：assets_dir.py の FX_GONE）
ND_OFF = dict(nd_film='nd_film4.mp4', nd='sfx_nd.m4a', ndt='sfx_ndt.m4a')
ASSET_FILES = sorted(ASSETS.values()) + sorted(SFX.values()) + ART_FILES + sorted(FILMS.values())


def load_gen_fx():
    """gen_fx.py を読む（読むときに sys.argv[1] の fx_blobs.json を開くので、いったん差しかえる）"""
    if 'gen_fx' in sys.modules:
        return sys.modules['gen_fx']
    argv, path0 = sys.argv, list(sys.path)
    sys.argv = ['gen_fx.py', os.path.join(K, 'fx_blobs.json')]
    if K not in sys.path:
        sys.path.insert(0, K)
    try:
        import gen_fx as G
    finally:
        sys.argv = argv
    return G


# ---------------------------------------------------------------- CSS を舞台（.fxs）の中だけに効かせる
def split_top(s, sep):
    """かっこ・引用符の外の sep で分ける"""
    out, cur, depth, q = [], '', 0, ''
    for ch in s:
        if q:
            cur += ch
            if ch == q:
                q = ''
            continue
        if ch in '"\'':
            q = ch
        elif ch == '(':
            depth += 1
        elif ch == ')':
            depth -= 1
        elif ch == sep and depth == 0:
            out.append(cur)
            cur = ''
            continue
        cur += ch
    if cur.strip():
        out.append(cur)
    return out


def split_rules(css):
    """CSS → [(選択子または @…, 中身)]（いちばん外のブロックごと。コメントは消す）"""
    css = re.sub(r'/\*[\s\S]*?\*/', '', css)
    out, i, n = [], 0, len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0:
            break
        sel = css[i:j].strip()
        depth, k, q = 0, j, ''
        while k < n:
            c = css[k]
            if q:
                if c == '\\':
                    k += 2
                    continue
                if c == q:
                    q = ''
            elif c in '"\'':
                q = c
            elif c == '{':
                depth += 1
            elif c == '}':
                depth -= 1
                if depth == 0:
                    break
            k += 1
        out.append((sel, css[j + 1:k]))
        i = k + 1
    return out


def scope(css, prefix='.fxs', kf='fx'):
    """選択子に prefix を付け、@keyframes の名前に kf を付ける。prefers-reduced-motion の @media の中身は prefix.calm にも効かせる"""
    rules = split_rules(css)
    names = set()

    def collect(rs):
        for sel, body in rs:
            if sel.startswith('@keyframes'):
                names.add(sel.split()[1])
            elif sel.startswith('@media'):
                collect(split_rules(body))
    collect(rules)

    def rename(body):
        def fix(m):
            segs = []
            for s in split_top(m.group(2), ','):
                toks = s.strip().split(None, 1)
                if toks and toks[0] in names:
                    toks[0] = kf + toks[0]
                segs.append(' '.join(toks))
            return m.group(1) + ','.join(segs)
        return re.sub(r'(animation(?:-name)?\s*:)([^;}]*)', fix, body)

    calm_rules = []   # 「視差効果を減らす」の中身を .fxs.calm にも（いちばん最後に置く：ふつうの行より あとに 効かせる）

    def emit(rs, pre, calm):
        out = []
        for sel, body in rs:
            if sel.startswith('@keyframes'):
                out.append(f'@keyframes {kf}{sel.split()[1]}{{{body}}}')
            elif sel.startswith('@media'):
                inner = split_rules(body)
                out.append(sel + '{' + '\n'.join(emit(inner, pre, False)) + '}')
                if calm and 'prefers-reduced-motion' in sel:
                    calm_rules.extend(emit(inner, pre + '.calm', False))
            elif sel.startswith('@'):
                out.append(sel + '{' + body + '}')
            else:
                out.append(','.join(f'{pre} {s.strip()}' for s in split_top(sel, ',')) + '{' + rename(body) + '}')
        return out
    main = emit(rules, prefix, True)
    return '\n'.join(main + ['/* 設定の「演出を控えめにする」＝視差効果を減らすと同じ形（16.6） */'] + calm_rules) + '\n'


def drop_rules(css, bad):
    """CSS から 選択子が bad の 行を 消す（いくつかの 選択子の うち bad の ものだけ 消す・@media の 中も。コメントは 消える）"""
    out = []
    for sel, body in split_rules(css):
        if sel.startswith('@media'):
            inner = drop_rules(body, bad)
            if inner.strip():
                out.append(sel + '{' + inner + '}')
        elif sel.startswith('@'):
            out.append(sel + '{' + body + '}')
        else:
            segs = [x.strip() for x in split_top(sel, ',') if not bad(x)]
            if segs:
                out.append(','.join(segs) + '{' + body + '}')
    return '\n'.join(out) + '\n'


def kf_names(css):
    """CSS の @keyframes の 名前（@media の 中も）"""
    names = set()

    def collect(rs):
        for sel, body in rs:
            if sel.startswith('@keyframes'):
                names.add(sel.split()[1])
            elif sel.startswith('@media'):
                collect(split_rules(body))
    collect(split_rules(css))
    return names


def rename_inline(html, names, kf='fx'):
    """HTML の style="animation:…" の 中の @keyframes の 名前にも kf を 付ける（見本の 押したあとは 行ごとに 秒を 入れた inline の animation が 多い）"""
    def fix_style(m):
        st = m.group(1)

        def fix(mm):
            segs = []
            for seg in split_top(mm.group(2), ','):
                toks = seg.strip().split(None, 1)
                if toks and toks[0] in names:
                    toks[0] = kf + toks[0]
                segs.append(' '.join(toks))
            return mm.group(1) + ','.join(segs)
        st = re.sub(r'(animation(?:-name)?\s*:)([^;"]*)', fix, st)
        return f'style="{st}"'
    return re.sub(r'style="([^"]*)"', fix_style, html)


# ---------------------------------------------------------------- アプリ用の足し
# 舞台：画面のまん中に 390×844 を置いて、縦横の比を変えずに画面に入る大きさにする（--fxk は fx.js が決める：16.3「画面の大きさ」※仮）
# 的中（k-hit）の ボードの まわりも デカ的中と 同じ 暗さ（2026/10/25 まさちゃん「的中の結果ボードの背景がおかしい。デカ的中以降の結果ボードの背景と形合わせて！」）
# .fxs .ov.hit の もどし（第4.64版）：的中の 重ねる画面（.ov.hit）に、アプリの 記録の 札の CSS（src.html の .hit＝角の丸み 999px・字 12px・内がわの あき）が
#   かかっていた。overflow:hidden と 合わさって 暗さと 光の筋が 丸い カプセルに 切りぬかれ、iPad の 縦長の 画面では 四すみが 明るいまま だった
#   （2026/10/25 まさちゃん「的中ボタンだけ画面角が丸くなってるから、デカ的中以降と合わせて」）
STAGE_CSS = r'''
#fxOv{position:fixed;inset:0;z-index:80;background:var(--fxbd,rgba(24,14,4,.62));overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none}
#fxOv.rv.k-hit,#fxOv.rv.k-big{--fxbd:rgba(6,4,18,.86)}
#fxOv.rv.k-fz{--fxbd:#000000}
#fxOv.k-fz:not(.rv){--fxbd:rgba(5,2,14,.9)}
/* 第4.331版：形が ちがう 画面（iPhone SE・iPad：fx.js の fit が wide・--sx・--sy を 付ける）：幕・光・わくを 画面の はしまで。動画の 演出は 両わきを 黒に */
#fxOv.wide .fxs,#fxOv.wide .fxs>.ov{overflow:visible}
#fxOv.wide .fxs .ov>.dim,#fxOv.wide .fxs .ov>.flash,#fxOv.wide .fxs .ov>.edge,#fxOv.wide .fxs .ov>.frame,#fxOv.wide .fxs .ov>.mfl,#fxOv.wide .fxs .ov>.rfl{left:calc(-1*var(--sx,0px));right:calc(-1*var(--sx,0px));top:calc(-1*var(--sy,0px));bottom:calc(-1*var(--sy,0px))}
#fxOv.wide.rv.k-sd,#fxOv.wide.rv.k-sgd,#fxOv.wide.rv.k-gk{--fxbd:#000000}
#fxOv.wide .fxs .frame b{width:1300px;height:1300px;margin:-650px 0 0 -650px}
html.fxon,html.fxon body{overflow:hidden!important}
.fxs{position:absolute;left:50%;top:50%;width:390px;height:844px;margin:-422px 0 0 -195px;transform:scale(var(--fxk,1));transform-origin:50% 50%;overflow:hidden;
  font-family:"BIZ UDPGothic",sans-serif;-webkit-font-smoothing:antialiased;color:#1B2238}
.fxs *{box-sizing:border-box}
.fxs .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.fxs .ov{z-index:20}
/* 的中の 重ねる画面（.ov.hit）に かかる アプリの 記録の 札の CSS（src.html の .hit）を もとに もどす（下の Python の コメント） */
.fxs .ov.hit{border-radius:0;padding:0;font-size:inherit;font-weight:inherit;white-space:normal}
.fxs button{-webkit-appearance:none;appearance:none;font-family:inherit}
.fxs .push span{display:block}
/* ボード：お金は出さない（16.4・第4.53版）。券種ごとに 1行：券種・結果（的中／不的中／返還）・当たった 組番（3つまで＋ほか○点）。当たりのない 券種は うすく */
.fxs .rb .bsub{font-size:12px}
.fxs .rb .brows li{gap:3px 6px}
.fxs .rb .rs{flex:none;display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:999px;font-size:11.5px;font-weight:800;letter-spacing:.02em;background:var(--acc);color:var(--accInk,#FFFFFF)}
.fxs .rb .rs.miss,.fxs .rb .rs.ref{background:transparent;color:var(--sub);border:1px solid var(--tagLine)}
.fxs .rb .brows li.no{opacity:.72}
.fxs .rb .brows li.no .bt{color:var(--sub)}
.fxs .rb .more{margin-left:auto;font-size:11px;font-weight:700;color:var(--sub);white-space:nowrap}
.fxs .rb .bc{flex-wrap:wrap}
.fxs .rb.miss .rs{background:transparent;color:var(--sub);border:1px solid var(--tagLine)}
.fxs .rb .zrib .n{margin:0 1px}
'''

PUSH_HIT = '''<div class="ov">
  <div class="dim"></div>
  <div class="pbox">
    <button class="push" type="button" data-fx="tap" aria-label="的中ボタン"><span>PUSH</span></button>
    <div class="pshadow"></div>
    <p class="tap">タップ！</p>
  </div>
</div>'''


# テーマの的中PUSH（第4弾・16.2.1）：{{PC}}＝クラスの頭（' sk' など）・{{SVG}}＝面の SVG（kisekae.js が ks_<id>.json から渡す）
PUSH_HIT_T = '''<div class="ov">
  <div class="dim"></div>
  <div class="pbox">
    <button class="push{{PC}}" type="button" data-fx="tap" aria-label="的中ボタン">{{SVG}}<span>PUSH</span></button>
    <div class="pshadow{{PC}}"></div>
    <p class="tap{{PC}}">タップ！</p>
  </div>
</div>'''


def push_big(G):
    return f'''<div class="ov big">
  <div class="dim"></div>
  <div class="spk">{G.sparkles(22, 5)}</div>
  <div class="pbox">
    <button class="push big" type="button" data-fx="tap" aria-label="デカ的中ボタン"><i class="halo" aria-hidden="true"><i><b></b></i></i><span>PUSH</span></button>
    <div class="pshadow big"></div>
    <p class="tap big">タップ！</p>
  </div>
</div>'''


def push_big_t(G):
    """デカ的中（と 隠れど的中）の PUSH の 画面：壁紙の テーマの PUSH（{{PBOX}}＝fx.js が そのテーマの PUSH・影・「タップ！」を 入れて、.pbox を --pz 倍に）
       第4.60版・まさちゃん「的中ボタン以降も壁紙のテーマにあったpushボタンで作成して！」。まわり（暗さ・きらめき）は デカ的中の まま"""
    return f'''<div class="ov big">
  <div class="dim"></div>
  <div class="spk">{G.sparkles(22, 5)}</div>
  <div class="pbox pz">{{{{PBOX}}}}</div>
</div>'''


def push_fz(G):
    h = G.fz_push().replace('onClick="{{toReveal}}"', 'data-fx="tap"')
    assert 'data-fx="tap"' in h and '{{' not in h
    return f'<div class="ov fz">\n    {h}\n  </div>'


def push_fz_t(G):
    """ど的中・特別な 演出（極ど的中・超神様・神様極的中）の PUSH の 画面：壁紙の テーマの PUSH（{{PBOX}}）。まわり（暗さ・虹の 光・光の すじ・ふち・わく・きらめき）は ど的中の まま。
       ど的中は 的中より 一回り 大きく（--pz）、それより 上は もう一回り 大きく 虹色（.rbw：fx.js が つける）"""
    h = G.fz_push().replace('onClick="{{toReveal}}"', 'data-fx="tap"')
    h2 = re.sub(r'<div class="pbox">[\s\S]*?<p class="tap fz">タップ!!</p>\s*</div>', '<div class="pbox pz">{{PBOX}}</div>', h)
    assert h2 != h and '{{PBOX}}' in h2 and 'class="push fz"' not in h2 and '.pbox' not in h2
    return f'<div class="ov fz">\n    {h2}\n  </div>'


CLOSE = '<button class="close" type="button" data-fx="close">閉じる</button>'      # 第4.192版：漢字に そろえる（とじる → 閉じる）


def reveal_hit(G):
    return f'''<div class="ov hit" style="--n:{{{{N}}}}">
    <div class="dim"></div>
    <div class="rays"></div>
    <div class="pressed"></div>
    <div class="hb">{{{{BOARD}}}}</div>
    <div class="conf">{G.confetti(28, 2)}</div>
    {CLOSE}
  </div>'''


def reveal_hit_t(G):
    """テーマの的中の押したあと（16.2.1）：{{PRESSED}}＝押したあとの面・{{BURST}}＝そのテーマの はじけるかけら（見本の page() と同じ重ね方）"""
    return f'''<div class="ov hit" style="--n:{{{{N}}}}">
    <div class="dim"></div>
    <div class="rays"></div>
    <div class="pressed{{{{PC}}}}">{{{{PRESSED}}}}</div>{{{{BURST}}}}
    <div class="hb">{{{{BOARD}}}}</div>
    <div class="conf">{G.confetti(28, 2)}</div>
    {CLOSE}
  </div>'''


def reveal_big(G):
    layers = ('<div class="rbow"></div><div class="glow"></div><div class="ring r1"></div><div class="ring r2"></div><div class="ring r3"></div>'
              '<div class="spk">' + G.sparkles(26, 9) + '</div>'
              + G.burst(195, 371, .04, 600, '#FFF6C8', '#FFB21A', 5, n=18, z=5)          # 押した瞬間の爆発
              + G.burst(195, 420, .55, 660, '#FFFFFF', '#FF3BB8', 6, n=14, star=False, z=5)   # ボードの着地（ボードのうしろ・輪と光の破片だけ）
              + G.burst(195, 316, .7, 300, '#FFFFFF', '#FFE53B', 7, n=0, star=False, z=7))   # 「デカ的中!!」の輪
    return f'''<div class="ov big rv" style="--n:{{{{N}}}}">
    <div class="dim"></div>
    {layers}
    <div class="pzw" style="--pz:{{{{PZ}}}}"><div class="pressed{{{{PC}}}}">{{{{PRESSED}}}}</div>{{{{BURST}}}}</div>
    <div class="hb">{{{{BOARD}}}}</div>
    <div class="conf">{G.confetti(34, 3, rainbow=True)}</div>
    <div class="flash"></div>
    {CLOSE}
  </div>'''


REVEAL_MISS = f'''<div class="ov miss" style="--n:{{{{N}}}}">
    <div class="dim"></div>
    <div class="hb">{{{{BOARD}}}}</div>
    {CLOSE}
  </div>'''


def reveal_fz(G):
    """ど的中・隠れど的中の押したあと（見本の fz_layers と同じ重ね方。ボードは {{BOARD}}）"""
    R = G.FZ_T['R']
    return f'''<div class="ov fz" style="--n:{{{{N}}}}">
    {G.bz_defs()}<div class="blk"></div>
    <div class="fin"><div class="fsk">
      <div class="fb"></div><div class="frr"></div><div class="frg"><i style="--d:{G.fz_sec(R + .1)}"></i><i style="--d:{G.fz_sec(R + 1)}"></i></div>
      {G.burst(195, 330, R + .02, 520, '#FFFFFF', '#FF3BD2', 90, n=22)}
      <div class="emb">{G.embers(36, 11)}</div>
      <div class="conf cb">{G.coins(22, 8, R)}</div>
      <div class="hb">{{{{BOARD}}}}</div>
      {G.dlogo()}
      <div class="conf">{G.confetti(40, 7, rainbow=True, d0=R)}</div>
    </div></div>
    {G.MT['html']}
    {G.FZ_HTML}
    <div class="xf" aria-hidden="true"><div class="rfl"></div></div>
    {CLOSE}
  </div>'''


# ---------------------------------------------------------------- 第5弾：特別な 演出の 押したあと（16.3）。ボードは {{BOARD}}（fx.js が そのテーマの ど的中の ボードを 入れる）
def reveal_pc(G):   # 第4.162版から アプリに 入れない（プレミアムど的中は なし）
    """プレミアムど的中（かわいいど的中）：premium_cute.py の pc_layers（絵は pm_….webp）"""
    return f'''<div class="ov fz pm" style="--n:{{{{N}}}}">
    {G.PC.pc_layers('{{BOARD}}')}
    {CLOSE}
  </div>'''


def reveal_zp(G):   # 第4.86版から アプリに 入れない（超プレミアムど的中は なし）
    """超プレミアムど的中（手書き・鉛筆）：super_premium.py の zp_layers（絵なし）"""
    return f'''<div class="ov fz zp" style="--n:{{{{N}}}}">
    {G.SP.zp_layers('{{BOARD}}')}
    {CLOSE}
  </div>'''


def reveal_gd(G):   # 第4.86版から アプリに 入れない（神様的中は なし）
    """神様的中：kami.py の gd_layers（絵は gd_….webp）"""
    return f'''<div class="ov fz gd" style="--n:{{{{N}}}}">
    {G.GD.gd_layers('{{BOARD}}')}
    {CLOSE}
  </div>'''


def reveal_sgd(G):
    """超神様的中：kami_super.py の sgd_layers（動画 <video class="sgv"> は fx.js が 舞台に 置く。go＝動画が 動きだした・still＝さいごの 1まい）"""
    return f'''<div class="ov fz sgd" style="--n:{{{{N}}}}">
    {G.SG.sgd_layers('{{BOARD}}', STILL['sgd_last'])}
    {CLOSE}
  </div>'''


def reveal_sd(G):
    """ど的中・紫電（第4.66版）：shiden.py の sd_layers（動画 <video class="sgv"> は fx.js が 舞台に 置く。go＝動画が 動きだした・still＝さいごの 1まい）。
       第4.71版：押した 瞬間の プチュン（ど的中と 同じ FZ_HTML・動画を 待たずに 動く）。
       第4.77版：極ど的中は 押すと まず ノーマルど的中の 幕（reveal_nd）と 動画（fx.js の sdPre）→ 光に つつまれた 瞬間に ブラックアウト（sdBlack）→ 0.5秒 → この 幕に 入れかわって プチュン（sdUp）
       第4.250版：その 入りを 消した ＝ 押した 瞬間に この 幕で プチュン（第4.71版の 形）"""
    return f'''<div class="ov fz sd" style="--n:{{{{N}}}}">
    {G.SD.sd_layers('{{BOARD}}', STILL['sd_last'], G.FZ_HTML)}
    {CLOSE}
  </div>'''


# 第4.250版：ノーマルど的中の 押したあと（reveal_nd：normal_do.py の nd_layers）は 入れない（極ど的中の 入りを 消した）。作る 道具（normal_do.py）は のこす


def reveal_gk(G):
    """神様極的中（第4.117版）：kami_kiwami.py の gk_layers（動画 <video class="sgv"> は fx.js が 舞台に 置く。go＝動画が 動きだした・still＝さいごの 1まい）。
       第4.250版：押した 画面（.ndt）は なし ＝ 押した 瞬間は 激馬熱馬の プチュン（fx.js の pkTap：キャンバス）"""
    import kami_kiwami as KK
    return f'''<div class="ov fz gk" style="--n:{{{{N}}}}">
    {KK.gk_layers('{{BOARD}}', STILL['gk_last'])}
    {CLOSE}
  </div>'''


def reveal_spg(G):   # 第4.162版から アプリに 入れない（超プレミアム神様的中は なし）
    """超プレミアム神様的中：超プレミアムど的中の ①〜③（spz：き！で stop → 昇格の 動画が 動きだしたら gone）＋ 超神様（spg）。動画 2つ（spu・sgv）は fx.js が 舞台に 置く"""
    return f'''<div class="ov fz zp spz">
    {G.SP.zp_layers('', upto=3, sr=G.SG.SPG_SR)}
  </div>
  <div class="ov fz sgd spg" style="--n:{{{{N}}}}">
    {G.SG.sgd_layers('{{BOARD}}', STILL['sgd_last'], sr=G.SG.SPG_SR)}
    {CLOSE}
  </div>'''


def blob_files(G):
    """見本の /_blob/<id> → アプリの 中の ファイル名"""
    m = {G.blobs[k]: v for k, v in (('sgd_last', STILL['sgd_last']),) if k in G.blobs}   # 第4.109版：ネオンの 絵（fz_nglow・fz_ncore）は もう 使わない
    m.update({G.blobs[k]: v for k, v in FILMS.items() if k in G.blobs})     # 見本の ページに ある 動画（紫電の 動画は アプリだけ）
    m.update({bid: name + '.webp' for name, bid in blob_names().items()})
    return m


def deblob(text, G, what):
    for bid, name in blob_files(G).items():
        text = text.replace('/_blob/' + bid, name)
    assert '/_blob/' not in text, f'{what}：見本の絵が残っているよ'
    return text


def board_parts():
    import boards
    t = boards.BY_ID['default']
    vb, body = t['orn']
    oc = ' o34' if vb.endswith('44 34') else ' o40' if vb.endswith('40 40') else ''
    orn = f'<svg class="orn{oc}" viewBox="{vb}" aria-hidden="true">{body}</svg>' if body else ''
    return dict(orn=orn, titles={k: v for k, v in boards.TITLES.items() if k not in ('hidden', 'gd')})   # 第4.86版：隠れど的中・神様的中は なし


def css_all(G):
    import boards
    common = G.COMMON_CSS
    i = common.index('/* ---------- 重ねる画面 ---------- */')
    head, tail = common[:i], common[i:]
    m = re.search(r'\.ph\{--pushA[\s\S]*?\}', head)
    assert m, 'COMMON_CSS の --pushA の行が見つからないよ'
    vars_rule = m.group(0).replace('.ph{', '.fxs{', 1)
    css = vars_rule + '\n' + tail + G.HIT_CSS + G.MISS_CSS + G.BIG_CSS + G.BURST_CSS + G.fz_css() + boards.board_css(['default'])
    # 第5弾：特別な 演出（16.3）。動画の 入れもの .ph .sgv は 舞台（.fxs）の 中の .sgv に
    # 第4.162版：プレミアムど的中（pc_css）・超プレミアム（zp_css：超プレミアム神様の はじめの ふり）・超プレミアム神様（spg_css）の CSS は 入れない
    import kami_kiwami as KK
    css += G.SG.sgd_css().replace('.ph .sgv', '.sgv') + G.SD.sd_css() + KK.gk_css()   # 第4.117版：神様極的中・第4.250版：ノーマルど的中（G.ND.nd_css）は 入れない
    assert '.ph ' not in css, '見本の ページの 入れもの（.ph）が 残っているよ'
    # 第4.109版：前の ど的中（fz）の ネオンの カット（.nic・絵 fz_nglow／fz_ncore）の 行は 入れない（その 押したあと reveal.fz を 消した）
    css = drop_rules(css, lambda sel: re.search(r'\.nic\b', sel))
    for key in ('fz_nglow', 'fz_ncore'):
        assert '/_blob/' + G.blobs[key] not in css, key
    # 見本の絵（キャンバスの /_blob/…）→ アプリの中のファイル
    css = deblob(css, G, 'css')
    out = scope(css)
    # 選択子に付けた .fxs は、舞台そのもの（.fxs{…}）にも付いてしまう → 舞台の変数の行だけ直す
    out = out.replace('.fxs .fxs{', '.fxs{')
    return STAGE_CSS + out, kf_names(css)


def geki_pchun():
    """第4.250版：激馬熱馬の プチュン（tc/tc_fx.js の GK・GKL）→（t.PK, 音の ファイル名）。
       DIM＝はじめの うすい 黒（うしろが 見える）・LINE＝線が 消える・DARK＝音が プツンと 切れる（真っ暗の おわり）・FADE＝黒い 幕が 消える 速さ（秒）・L＝線の 形（GKL）"""
    src = open(os.path.join(os.path.dirname(K), 'tc', 'tc_fx.js'), encoding='utf-8').read()
    gk = re.search(r'const GK = \{(.*?)\};', src, re.S).group(1)
    num = lambda k: float(re.search(r'\b' + k + r': ([0-9.]+)\s*[,}]', gk + ',').group(1))
    L = json.loads(re.search(r'const GKL = (\[\[.*?\]\]);', src, re.S).group(1))
    snd = re.search(r"sePc: '([^']+)'", gk).group(1)
    pk = dict(DIM=num('dim'), LINE=num('line'), DARK=num('dark'), FADE=num('fade'), L=L)
    assert 0 < pk['DIM'] < pk['LINE'] < pk['DARK'] < 3 and 0 < pk['FADE'] < .5 and len(L) >= 2 and all(len(r) == 5 for r in L) and L[0][0] == 0 and abs(L[-1][0] - pk['LINE']) < 1e-9, pk
    assert snd.endswith('.m4a') and snd.startswith('tc_se_gk_pchun'), snd
    return pk, snd


def bundle():
    G = load_gen_fx()
    css, names = css_all(G)
    fx5 = {k: deblob(rename_inline(fn(G), names), G, k) for k, fn in (('sgd', reveal_sgd), ('sd', reveal_sd), ('gk', reveal_gk))}   # 第4.86版：zp・gd は なし・第4.117版：神様極的中・第4.162版：pc・spg は なし・第4.250版：nd は なし
    for k, h in fx5.items():
        assert '{{BOARD}}' in h and '{{N}}' in h and 'data-fx="close"' in h, k
    SG = G.SG
    import kami_kiwami as KK
    # 第4.109版：テーマの ない PUSH（big・fz）と 前の ど的中の 押したあと（fz：フリーズ・ネオンの カット）は 入れない
    #   （PUSH は いつも big_t・fz_t の 中に テーマの PUSH か いつもの 赤い PUSH（fx.js の pboxHTML）・ど的中は 決まった 条件で sd に なる）
    pk, pk_snd = geki_pchun()
    pk['LEAD'] = dict(gk=KK.FILM['DARK'], sgd=0)      # 第4.250版：プチュンの 真っ暗に 重ねる 動画の はじめの 真っ暗（神様極的中 0.5秒・超神様は 金の 爆発から）
    # 第4.251版（まさちゃん 2026/11/30 00:56「神様極的中の入りプチュンの後少し間があって演出の迫力が薄いから、いい感じに調整して！」）：
    #   END＝黒い 幕を 消す 時（演出ごと・なければ DARK）・SFADE＝プチュンの 音を 消す（音の 秒, 長さ）。神様極的中 だけ 一拍で 顔へ（kami_kiwami.py の PK_END・PK_SFADE）
    pk['END'] = dict(gk=KK.PK_END)
    pk['SFADE'] = dict(gk=list(KK.PK_SFADE))
    assert pk['LINE'] < pk['END']['gk'] < pk['DARK'] and pk['END']['gk'] - pk['LEAD']['gk'] > pk['DIM'] and 0 < pk['SFADE']['gk'][1] < .5, pk
    return dict(css=css, push=dict(hit=PUSH_HIT, hit_t=PUSH_HIT_T, big_t=push_big_t(G), fz_t=push_fz_t(G)),
                reveal=dict(hit=reveal_hit(G), hit_t=reveal_hit_t(G), big=reveal_big(G), miss=REVEAL_MISS, **fx5),
                board=board_parts(), sfx=dict(SFX, gkp=pk_snd), assets=dict(ASSETS), art=dict(ART), films=dict(FILMS),
                t=dict(R=G.FZ_T['R'], SD=G.SD.SD_T['RES'], SDS=dict(FROM=G.SD.STILL_FROM, WAIT=G.SD.STILL_WAIT),
                       SDK=G.SD.SKIP,                                                                # 第4.253版：極ど的中の 動画は はじめの SKIP 秒を とばして 流す（プチュンの あとの 間を なくす）
                       PK=pk,                                                                        # 第4.250版：激馬熱馬の プチュン（tc/tc_fx.js の GK・GKL）
                       GK=KK.RES, GKS=dict(FROM=KK.STILL_FROM, WAIT=KK.STILL_WAIT), GKB=KK.BOARD,   # 第4.117版：神様極的中（ボードの 音・さいごの 1まいの 時・ボードが 出る 時）
                       SG=dict(FILM=round(SG.FILM, 4), RES=round(SG.RES, 4), STILL_FROM=round(SG.STILL_FROM, 4), STILL_WAIT=SG.STILL_WAIT, STILL_BOARD=round(SG.STILL_BOARD, 4),
                               WAIT_MAX=SG.WAIT_MAX)))


def bundle_js():
    """index.html に入れる形（<script> の中。文字列は JSON なので、コメント消しで消えない）"""
    s = json.dumps(bundle(), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    return 'window.__FX=' + s + ';'


if __name__ == '__main__':
    b = bundle()
    if len(sys.argv) > 1:
        json.dump(b, open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print({k: (len(v) if isinstance(v, str) else {kk: len(vv) if isinstance(vv, str) else vv for kk, vv in v.items()}) for k, v in b.items()})
