# 第4.316版：いろいろな アプリ・サイトの オッズ画面の 形（まさちゃん 2026/12/19 20:14「一枚目〜三枚目、テンゲルで読み取れない … ユーザーは色々なソフトを使用する可能性があるから、
#   どんなパターンでも解決できるようにして！」・20:15「このパターンとか！」）の 架空の 見本を 作る（make_mock.py と 同じ しかけ：写真〈JPEG〉と DOM から 読めた 字と 位置〈JSON〉）。
#   馬・騎手・調教師・レースの 名前は 架空。残高・アプリの 名前・ロゴ・サイトの アドレスは 入れない（形と 数の 並び だけ まさちゃんの 画面と 同じ）
#   v_op_top／v_op_tan／v_op_tri＝馬の 行が 3段（名前・単勝・騎手）の アプリ（単勝は 馬番順・複勝は 上下 2段・3連単は 色の 四角と「＞」・2列目が 画面の 右で 切れる）
#   v_rk_top／v_rk_tan／v_rk_tri＝見出しに「第12回高知競馬第1日」・「ダ 1,600m 天候：曇 ダ：重」・単勝は 人気順（取消の 馬は 表に ない）・3連単は「2→1→7」
#   v_nk_card／v_nk_tan／v_nk_tri＝出馬表（オッズと 人気・馬体重が 上下 2段）・単勝（取消の 行の 人気が「--」）・3連単（色の 四角と「›」・下に 馬の 名前の 3字）
#   v_nr_tan／v_nr_tri＝パソコン向けの 公式サイトを iPhone の ブラウザで 見た 形（開催場の ボタン・1R〜12R の ボタン・「高　知　第11競走」・メニューの「当日払戻金」・
#     3連単は 人気順 4列〈組合せ オッズ 人気〉）
#   python3 make_mock_apps.py <出力フォルダ> [画面の 名前 …]
import json, os, sys
from playwright.sync_api import sync_playwright
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
ONLY = sys.argv[2:]

# ---- 高知 10R（3つの アプリ：同じ レース）----
H9 = [(1, 'ハルノヒカリ', '山田一郎', '57.0'), (2, 'テンゲルカズサ', '佐藤次郎', '57.0'), (3, 'ファストマーチ', '☆鈴木三郎', '54.0'), (4, 'アオイサラ', '高橋四郎', '55.0'),
      (5, 'ディアベルテ', '◇田中花子', '55.0'), (6, 'フライングスター', '伊藤五郎', '57.0'), (7, 'ブライトキッド', '渡辺六郎', '57.0'), (8, 'トップエース', '中村七郎', '57.0'),
      (9, 'コリンドール', '小林八郎', '55.0')]
NM = {n: nm for n, nm, j, w in H9}
WK9 = {1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 8}
OP_TAN = {1: ('4.0', '1.5', '2.0'), 2: ('3.2', '1.4', '1.8'), 3: ('42.7', '3.7', '4.8'), 4: ('23.6', '10.4', '13.3'), 5: ('31.0', '2.0', '2.7'), 6: ('2.9', '1.7', '2.2'),
          7: ('7.5', '1.6', '2.1'), 8: ('8.4', '1.5', '1.9')}
OP_TRI = [((2, 1, 7), '24.0'), ((2, 1, 6), '25.5'), ((2, 1, 8), '28.2'), ((1, 2, 7), '30.0'), ((2, 7, 1), '30.4'), ((2, 6, 1), '35.1'), ((1, 2, 8), '36.4'), ((1, 2, 6), '36.4'),
          ((2, 8, 1), '40.7'), ((2, 7, 8), '44.8')]
OP_TRI2 = [(2, 6), (2, 6), (2, 7), (1, 7), (6, 2), (2, 8), (7, 2), (1, 6), (2, 8), (8, 2)]
RK_TAN = [(6, '2.9', '1.7-2.3'), (2, '3.2', '1.3-1.7'), (1, '4.1', '1.5-2.0'), (7, '7.6', '1.6-2.2'), (8, '8.2', '1.5-2.0'), (4, '20.5', '9.3-12.3'), (5, '29.5', '2.0-2.8'), (3, '38.8', '3.5-4.7')]
RK_TRI = [('2→1→7', '23.0'), ('2→1→6', '23.9'), ('2→1→8', '28.4'), ('2→7→1', '29.7'), ('1→2→7', '30.0'), ('2→6→1', '31.3'), ('1→2→6', '35.8'), ('1→2→8', '37.1'), ('2→8→1', '39.8'),
          ('2→6→7', '42.7'), ('2→7→8', '45.0'), ('2→6→8', '45.5'), ('2→7→6', '47.0'), ('6→2→1', '48.8'), ('2→8→6', '50.3'), ('1→7→2', '50.9'), ('2→8→7', '54.3'), ('1→6→2', '55.0'),
          ('6→1→2', '59.0'), ('7→2→1', '59.3')]
NK_CARD = [(1, '4.6', 3, '482', '-4', '牡5'), (2, '2.5', 1, '487', '-7', '牡9'), (3, '41.0', 8, '464', '-1', '牝4'), (4, '23.7', 6, '485', '+1', '牝7')]
NK_TAN = [(2, '2.5', '1.2 - 1.5'), (6, '3.0', '1.5 - 2.1'), (1, '4.6', '1.6 - 2.3'), (7, '9.0', '1.5 - 2.1'), (8, '9.3', '1.6 - 2.2'), (4, '23.7', '9.1 - 12.8'), (5, '33.1', '2.2 - 3.1'), (3, '41.0', '3.8 - 5.5')]
NK_TRI = [((2, 1, 7), '23.0'), ((2, 1, 6), '23.8'), ((2, 1, 8), '28.4'), ((2, 7, 1), '29.8'), ((1, 2, 7), '30.1'), ((2, 6, 1), '31.3'), ((1, 2, 6), '35.7'), ((1, 2, 8), '37.2'), ((2, 8, 1), '40.0')]
# ---- 高知 11R（公式サイトの 形：べつの レース 8頭）----
NR_H = [(1, 'ユキノハナ', '25.8', '1.5', '7.6', '牝6', '494', '-6', '52.0', '▲山本太郎', '田中一'), (2, 'ビッグスター', '27.6', '1.7', '8.4', '牡5', '454', '-4', '57.0', '木下二郎', '森三郎'),
        (3, 'ガラスノクツ', '1.1', '1.0', '1.0', '牡7', '500', '-3', '57.0', '永井三郎', '川上四郎'), (4, 'マイネルソラ', '6.4', '1.2', '4.1', '牡6', '500', '0', '57.0', '宮本四郎', '川上四郎'),
        (5, 'クラウンドーン', '85.8', '5.6', '34.0', 'セン6', '458', '+3', '57.0', '木村五郎', '原五郎'), (6, 'カールトン', '9.5', '1.9', '9.9', '牡8', '460', '-9', '57.0', '加藤六郎', '倉田六郎'),
        (7, 'ウォーターリリー', '25.5', '1.9', '9.7', '牡6', '460', '-3', '57.0', '山崎七郎', '川口七郎'), (8, 'ムサシカゼ', '40.5', '3.4', '19.6', '牡8', '515', '-1', '56.0', '☆阿部八郎', '森三郎')]
NR_TRI = [('3-4-6', '6.1'), ('3-6-4', '8.9'), ('3-4-1', '12.2'), ('3-4-7', '17.5'), ('3-6-1', '18.1'), ('3-1-4', '23.0'), ('3-1-6', '24.4'), ('3-4-2', '26.2'), ('3-4-8', '26.9'), ('3-6-7', '29.0'),
          ('3-7-4', '32.2'), ('3-6-2', '36.0'), ('3-6-8', '36.1'), ('4-3-6', '37.8'), ('3-7-6', '44.6'), ('3-1-8', '49.1'), ('3-2-4', '53.8'), ('3-8-4', '54.0'), ('3-1-7', '55.1'), ('4-3-1', '58.5'),
          ('3-8-6', '61.5'), ('3-2-6', '63.0'), ('3-7-1', '63.5'), ('3-8-1', '64.0'), ('6-3-4', '68.5')]
NR_TRI_B = [('3-4-5', '69.9'), ('4-3-7', '76.8'), ('4-6-3', '83.1'), ('3-1-2', '84.7'), ('3-2-1', '97.1'), ('3-7-2', '103.5'), ('3-2-7', '103.9'), ('6-4-3', '104.6'), ('3-6-5', '109.1'), ('4-3-2', '111.0'),
            ('4-3-8', '121.3'), ('3-7-8', '123.4'), ('6-3-1', '147.9'), ('4-1-3', '150.1'), ('3-8-7', '154.3'), ('3-2-8', '157.1'), ('3-1-5', '163.5'), ('1-3-4', '170.9'), ('3-8-2', '182.5'), ('4-7-3', '184.6'),
            ('6-3-7', '198.1'), ('7-3-4', '200.0'), ('3-5-4', '203.9'), ('4-3-5', '204.2'), ('1-4-3', '235.6')]
NR_TRI_C = [('1-3-6', '239.5'), ('6-3-8', '242.7'), ('6-3-2', '243.1'), ('3-7-5', '244.7'), ('7-4-3', '252.0'), ('3-2-5', '285.4'), ('6-1-3', '290.0'), ('4-2-3', '295.3'), ('4-6-1', '297.7'), ('3-5-6', '321.6'),
            ('3-5-1', '324.5'), ('1-6-3', '339.8'), ('8-3-4', '360.1'), ('2-3-4', '362.8'), ('7-3-6', '368.4'), ('4-8-3', '373.2'), ('3-8-5', '374.1'), ('4-6-7', '376.1'), ('3-5-7', '394.6'), ('8-3-1', '406.8'),
            ('1-3-8', '417.4'), ('8-3-6', '421.0'), ('7-3-1', '426.0'), ('1-3-7', '429.8'), ('4-6-2', '432.4')]
NR_TRI_D = [('4-1-6', '433.7', 76), ('6-4-1', '458.5', 77), ('2-4-3', '461.4', 78), ('6-7-3', '464.4', 79), ('6-2-3', '471.9', 80), ('2-3-6', '491.2', 81), ('3-5-8', '492.9', 82), ('3-5-2', '494.6', 83),
            ('6-4-7', '545.0', 84), ('8-4-3', '545.0', 84), ('6-1-4', '559.8', 86), ('4-1-7', '564.1', 87), ('4-7-6', '564.1', 87), ('6-8-3', '580.0', 89), ('4-6-8', '591.9', 90), ('1-3-2', '604.3', 91),
            ('4-7-1', '619.8', 92), ('7-6-3', '627.9', 93), ('2-6-3', '662.5', 94), ('7-3-2', '662.5', 94), ('8-1-3', '665.5', 96), ('6-4-2', '671.7', 97), ('2-3-1', '674.9', 98), ('1-8-3', '681.2', 99),
            ('7-1-3', '694.3', 100)]

CSS = '''<style>*{box-sizing:border-box}body{margin:0;font-family:-apple-system,"Hiragino Sans","Noto Sans CJK JP",sans-serif;background:#fff;color:#111}
.sb{display:flex;justify-content:space-between;align-items:center;height:47px;padding:0 30px 0 40px;font-weight:700;font-size:17px}.sb i{font-style:normal;font-size:14px}
.chk{display:inline-block;width:28px;height:28px;border:1px solid #bbb;border-radius:5px;background:#eee;color:#ccc;font-size:16px;line-height:26px;text-align:center}
.w1{background:#fff;color:#111}.w2{background:#333;color:#fff}.w3{background:#e04848;color:#fff}.w4{background:#3c7de0;color:#fff}.w5{background:#f6c93b;color:#111}.w6{background:#3d9a58;color:#fff}.w7{background:#e8792c;color:#fff}.w8{background:#e06aa8;color:#fff}
/* v_op：黒い 上の 帯・緑の R・3段の 行 */
.op{background:#eee;font-size:14px}.op .sb{background:#333;color:#fff}.op .top{display:flex;align-items:center;height:56px;padding:0 14px;background:#333;color:#fff}.op .top .bk{font-size:30px;width:40px}
.op .top .bal{font-size:13px;line-height:18px;font-weight:700}.op .top .in{margin-left:auto;background:#ffd800;color:#333;border-radius:20px;padding:6px 14px;font-weight:700;font-size:17px}
.op .ven{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:#eee}.op .ven b{font-size:21px}.op .ven span{background:#fff;border-radius:6px;padding:8px 12px;font-weight:700;font-size:14px;box-shadow:0 1px 2px #ccc}
.op .race{display:flex;gap:12px;padding:12px;background:#fff}.op .rl{display:flex;flex-direction:column;align-items:center;gap:4px}.op .rb{background:#1e9a3a;color:#fff;font-size:22px;font-weight:700;padding:4px 10px;border-radius:4px}
.op .ss{border:1px solid #e33;border-radius:4px;color:#e33;font-size:11px;text-align:center;width:58px}.op .ss b{display:block;background:#e33;color:#fff;font-size:12px}
.op .rr{display:flex;flex-direction:column;gap:6px;font-size:13px}.op .rr b{font-size:17px;letter-spacing:2px}.op .rr .red{color:#e33}
.op .tabs{display:grid;grid-template-columns:repeat(4,1fr);background:#333;color:#aaa;text-align:center;font-size:13px;padding:8px 0 6px}.op .tabs .on{color:#fff;border-bottom:3px solid #fff}
.op .kinds{display:grid;grid-template-columns:repeat(8,1fr);margin:12px;background:#fff;border-radius:6px;font-size:12px;text-align:center;align-items:center}.op .kinds span{padding:10px 0;border-right:1px solid #ddd}.op .kinds .on{background:#333;color:#fff;border-radius:6px}
.op .sort{display:flex;justify-content:space-between;align-items:flex-end;padding:0 12px 6px}.op .sort span{background:#fff;border-radius:6px;padding:8px 14px;font-weight:700;width:116px}.op .sort i{font-style:normal;font-size:14px}
.op table{width:100%;border-collapse:collapse;background:#fff}.op th{font-size:12px;text-align:left;padding:6px 4px;border-bottom:1px solid #ddd;font-weight:700;line-height:15px}
.op td{border-bottom:1px solid #ddd;padding:0 4px;height:41px}.op td.no{width:18px;padding:0;text-align:center;font-weight:700;font-size:13px}.op td.nm{font-size:14px;font-weight:700;line-height:17px}.op td.nm small{display:block;color:#2266cc;font-size:13px;font-weight:700}
.op td.od{width:66px;text-align:right;font-weight:700;font-size:15px}.op td.r{color:#e33}.op td.c{width:36px;text-align:center}.op td.fk{width:56px;text-align:right;font-weight:700;font-size:13px;line-height:16px;color:#e33}
.op tr.x td{background:#ccc}.op tr.x td.od{color:#e33;text-align:center}.op .bt{display:flex;justify-content:flex-end;gap:16px;padding:12px}.op .bt span{border:1px solid #333;border-radius:5px;padding:6px 12px;background:#fff}
.op .nv{display:grid;grid-template-columns:repeat(5,1fr);background:#fff;text-align:center;font-size:12px;padding:12px 0 26px;border-top:1px solid #ddd}.op .nv .vote{color:#fff;background:#f07020;border-radius:30px;margin:-24px 6px 0;padding:22px 0}
.op .stk{display:flex;justify-content:space-between;padding:10px 14px;background:#fff;font-size:14px;font-weight:700}.op .stk .red{color:#e33}
.op .t3 .rt{display:flex;margin:10px 12px;background:#fff;border-radius:20px;font-size:13px;text-align:center}.op .t3 .rt span{flex:1;padding:8px 0}.op .t3 .rt .on{background:#333;color:#fff;border-radius:20px}
.op .t3 .cols{display:flex;gap:10px;width:390px;overflow:hidden}.op .t3 table{flex:none;width:266px}.op .t3 td{white-space:nowrap}.op .t3 td{height:40px;font-size:14px}.op .t3 td.rk{width:30px;text-align:center;font-weight:700}
.op .bx{display:inline-block;width:24px;height:24px;line-height:24px;text-align:center;border-radius:4px;font-weight:700;font-size:14px;vertical-align:middle}.op .bx.w1{box-shadow:inset 0 0 0 1px #999}.op .gt{color:#888;margin:0 4px;font-size:13px}
/* v_rk：緑の 上の 帯・赤い 締切の 帯 */
.rk{font-size:14px}.rk .sb{background:#2aa800;color:#fff}.rk .top{display:flex;align-items:center;height:44px;padding:0 14px;background:#2aa800;color:#fff;font-weight:700;font-size:20px}.rk .top b{margin:0 auto}
.rk .lim{background:#b80000;color:#fff;font-weight:700;text-align:center;padding:8px;font-size:15px}.rk .sel{display:flex;gap:10px;padding:10px;background:#e8e6e2}.rk .sel span{background:#fff;border-radius:6px;padding:8px 12px;font-size:15px}
.rk .race{display:flex;gap:12px;padding:12px}.rk .rbx{background:#333;color:#fff;text-align:center;width:72px;padding:6px 0}.rk .rbx b{display:block;font-size:24px}.rk .ret{background:#e85540;color:#fff;font-size:10px;text-align:center;margin-top:4px}
.rk .ri{font-size:12px;color:#444;display:flex;flex-direction:column;gap:4px}.rk .ri b{font-size:17px;color:#111}.rk .ri .red{color:#e00;font-weight:700;font-size:14px}.rk .ri .vote{background:#7a5a50;color:#fff;border-radius:5px;padding:8px;text-align:center;font-size:15px}
.rk .info{padding:8px 10px;font-size:12px;color:#444;border-top:1px solid #ddd}.rk .info .red{color:#d00}.rk .live{margin:6px 10px;border:1px solid #999;border-radius:5px;text-align:center;padding:6px;font-weight:700}
.rk .tabs{display:grid;grid-template-columns:repeat(3,1fr);text-align:center;color:#2aa800;font-size:15px;margin-top:10px}.rk .tabs .on{background:#2aa800;color:#fff;border-radius:6px;padding:6px 0}
.rk .kinds{display:grid;grid-template-columns:repeat(4,1fr);margin:12px 20px;border:2px solid #2aa800;border-radius:6px;text-align:center;font-size:13px;color:#2aa800}.rk .kinds span{padding:8px 0;border:1px solid #2aa800}.rk .kinds .on{background:#2aa800;color:#fff}.rk .kinds .off{background:#ddd;color:#999}
.rk .srt{display:grid;grid-template-columns:repeat(3,1fr);margin:6px 20px;border:2px solid #2aa800;border-radius:6px;text-align:center;font-size:14px;color:#2aa800}.rk .srt span{padding:8px 0}.rk .srt .on{background:#2aa800;color:#fff}
.rk .upd{display:flex;justify-content:flex-end;align-items:center;gap:12px;padding:8px 20px;font-size:13px}.rk .upd b{border:1px solid #999;border-radius:5px;padding:6px 10px;color:#0a6de0}
.rk table{width:calc(100% - 40px);margin:0 20px;border-collapse:collapse;font-size:13px}.rk th{background:#333;color:#fff;font-weight:400;padding:6px 2px;border:1px solid #ccc;line-height:14px}.rk td{border:1px solid #ccc;padding:4px 4px;height:28px}
.rk td.r{color:#e00;text-align:right}.rk td.c{text-align:center}.rk td.no{width:22px;text-align:center;padding:0}.rk td.cb{text-align:center;font-size:14px}.rk td.od{text-align:center;font-size:14px}.rk tr:nth-child(odd) td{background:#f4f4f4}.rk tr td.no.w1{background:#fff}.rk tr td.no.w2{background:#333}.rk tr td.no.w3{background:#e04848}.rk tr td.no.w4{background:#3c7de0}.rk tr td.no.w5{background:#f6c93b}.rk tr td.no.w6{background:#3d9a58}.rk tr td.no.w7{background:#e8792c}.rk tr td.no.w8{background:#e06aa8}
.rk .nv{display:grid;grid-template-columns:repeat(5,1fr);text-align:center;font-size:12px;color:#999;padding:12px 0 26px;border-top:1px solid #ddd;margin-top:18px}.rk .nv span:first-child{color:#2aa800}
/* v_nk：青い 帯・2段の 行・名前つきの 四角 */
.nk{font-size:14px}.nk .bar{display:flex;justify-content:space-between;align-items:center;height:50px;padding:0 20px;font-size:26px;color:#555;border-bottom:1px solid #ddd}
.nk .blue{display:flex;gap:5px;padding:8px 6px;background:#3355bb;color:#fff;font-weight:700;font-size:15px}.nk .blue span{background:#4466cc;border-radius:5px;padding:6px 7px;white-space:nowrap}
.nk .rh{display:flex;align-items:center;gap:10px;padding:14px 10px}.nk .rh .r{background:#3355bb;color:#fff;font-weight:700;font-size:20px;padding:8px 6px;border-radius:4px}.nk .rh b{font-size:19px}.nk .rh small{display:block;font-size:13px}.nk .rh .or{color:#c86400}
.nk .menu{display:grid;grid-template-columns:repeat(5,1fr);background:#3a4566;color:#fff;text-align:center;font-weight:700;font-size:13px;padding:6px 0}.nk .menu span{padding:12px 0 6px}.nk .menu .on{background:#fff;color:#111;border-radius:5px;margin:0 4px}
.nk .sub{display:flex;gap:16px;padding:12px 8px;font-size:15px;color:#444}.nk .sub .on{background:#3a4566;color:#fff;border-radius:16px;padding:2px 10px}
.nk table{width:100%;border-collapse:collapse}.nk th{background:#eee;font-size:12px;padding:8px 2px;border:1px solid #ddd;line-height:15px}.nk td{border:1px solid #ddd;padding:4px;font-size:14px}
.nk td.no{width:24px;text-align:center;font-weight:700;padding:0}.nk td.ck{width:52px;text-align:center}.nk td.nm b{display:block;color:#2244bb;font-size:16px}.nk td.nm span{display:flex;justify-content:space-between;color:#333;font-size:13px}.nk td.nm span i{font-style:normal;color:#2244bb}
.nk td.od{width:62px;text-align:center;font-size:15px;line-height:24px}.nk td.od b{display:block;color:#d22;font-size:16px}.nk td.od b.k{color:#222}.nk td.wt{width:46px;text-align:center;font-size:14px;line-height:24px}
.nk .info{margin:10px;border:1px solid #ccc;border-radius:5px;padding:10px;color:#2244bb;font-weight:700;font-size:15px}
.nk .kinds{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:6px 10px}.nk .kinds span{background:#eee;border-radius:5px;text-align:center;padding:8px 0;font-weight:700}.nk .kinds .on{background:#3355bb;color:#fff}
.nk .band{background:#5560aa;color:#fff;font-weight:700;font-size:19px;padding:10px}.nk .band.g{background:#4aa055}.nk td.ps{width:28px;text-align:center}.nk td.mk{width:30px;text-align:center;background:#eef}.nk td.r{color:#d22;text-align:right;font-weight:700}.nk td.c{text-align:center}
.nk tr.x td{background:#e5e5ea;color:#999}
.nk td.cb{text-align:center;padding:8px 0}.nk .cb3{display:inline-flex;align-items:flex-start;gap:4px}.nk .cb3 > span.gt{line-height:24px;color:#555;font-size:13px}.nk .cb3 > span{display:inline-flex;flex-direction:column;align-items:center;font-size:12px;font-weight:700}.nk .cb3 em{font-style:normal;color:#888;margin-top:2px}
.nk .bx{display:inline-block;width:26px;height:24px;line-height:24px;text-align:center;font-weight:700;font-size:14px}.nk .bx.w1{box-shadow:inset 0 0 0 1px #999}
.nk .foot{display:flex;justify-content:center;gap:10px;background:#333;color:#fff;padding:10px}.nk .foot b{background:#e55;border-radius:5px;padding:8px 26px}.nk .foot span{background:#fff;color:#111;border-radius:5px;padding:8px 18px}
.nk .nv{display:grid;grid-template-columns:repeat(4,1fr);text-align:center;font-size:12px;color:#999;padding:12px 0 26px;border-top:1px solid #ddd}.nk .nv span:first-child{color:#3355bb}
/* v_nr：パソコン向けの 公式サイト（はば 1100 の ページを 縮めて 見る）・上と 下に ブラウザの 帯 */
.nr{font-size:14px;width:1100px}.nr .url{display:flex;align-items:center;justify-content:space-between;height:200px;padding:60px 40px 20px;background:#f6f6f6;font-size:44px}.nr .url b{background:#fff;border-radius:60px;padding:24px 60px;box-shadow:0 2px 6px #ccc}
.nr .sbn{display:flex;justify-content:space-between;align-items:center;height:130px;padding:0 120px 0 120px;font-weight:700;font-size:52px;background:#fff}
.nr .hd{display:flex;align-items:center;gap:14px;background:#2b2b2b;color:#fff;padding:10px 12px}.nr .hd b{font-size:30px;letter-spacing:2px}.nr .hd .go{background:#a88a2a;padding:10px 16px;font-weight:700}.nr .hd i{display:inline-block;width:100px;height:60px;background:#fff;border-radius:3px}
.nr .gm{display:flex;gap:30px;padding:12px;border-bottom:6px solid #333;font-weight:700;font-size:13px}.nr .sm{display:flex;gap:46px;padding:12px 34px;background:#eee;font-weight:700;font-size:14px}
.nr .vb{display:flex;gap:10px;padding:12px 14px;margin:20px 28px 0;background:#eee;width:300px}.nr .vb span{background:#3a6fc8;color:#fff;font-weight:700;padding:8px 14px;font-size:13px}.nr .vb span.on{background:#fff;color:#3a6fc8;border:2px solid #e8c440}
.nr .rb{display:flex;gap:10px;padding:10px 14px;margin:0 28px;background:#eee;width:820px}.nr .rb span{background:#3a6fc8;color:#fff;font-weight:700;padding:6px 18px;font-size:13px}.nr .rb span.on{background:#fff;color:#3a6fc8;border:2px solid #e8c440}
.nr .dt{padding:20px 28px;font-weight:700;font-size:18px;word-spacing:8px}.nr .nm{padding:16px 28px 6px;font-weight:700;font-size:22px;border-bottom:2px solid #555;margin:0 0 0 28px}
.nr .bx{margin:0 28px;background:#eee;padding:8px 12px;font-size:12px;line-height:20px}.nr .bx span{margin-right:28px}
.nr .bt{display:flex;gap:8px;padding:10px 14px;margin:12px 28px;background:#eee;width:960px;align-items:center}.nr .bt span{background:#3a6fc8;color:#fff;font-weight:700;padding:8px 10px;font-size:12px}.nr .bt span.on{background:#fff;color:#3a6fc8;border:2px solid #e8c440}.nr .bt span.off{background:#ccc;color:#eee}.nr .bt b{font-size:12px;margin:0 6px}
.nr .tt{padding:16px 28px 10px;font-weight:700;font-size:16px;border-bottom:1px solid #999;margin-right:0}
.nr table.t{margin:12px 0 0 38px;border-collapse:collapse;font-size:15px}.nr .t th{background:#555;color:#fff;font-size:13px;padding:6px 8px;border:1px solid #888;line-height:16px}.nr .t td{border:1px solid #bbb;padding:6px 8px;white-space:nowrap}
.nr .t td.r{color:#d00}.nr .t td.n{text-align:right}.nr .t td.c{text-align:center}
.nr .k1{background:#fff}.nr .k2{background:#ddd}.nr .k3{background:#f7a0a0}.nr .k4{background:#a7dcf7}.nr .k5{background:#f7f0a0}.nr .k6{background:#a8eaa8}.nr .k7{background:#f7cf9a}.nr .k8{background:#f2b7e5}
.nr .note{padding:30px 60px;font-size:13px;line-height:22px}.nr .ft{background:#333;color:#fff;text-align:center;padding:30px;font-size:13px;line-height:30px}
.nr .tb3{display:grid;grid-template-columns:repeat(4,252px);gap:8px;margin:10px 0 0 38px}.nr .tb3 h4{margin:6px 0;color:#d00;font-size:14px}.nr .tb3 table{border-collapse:collapse;width:100%;font-size:13px}
.nr .tb3 th{background:#555;color:#fff;font-weight:400;padding:6px 0;border:1px solid #888}.nr .tb3 td{border:1px solid #bbb;padding:4px 8px;text-align:right}.nr .tb3 td.c{text-align:center}.nr .tb3 td.r{color:#d00}.nr .tb3 td.b{color:#2255cc}
.nr .grid{margin:10px 0 0 22px;display:flex;gap:0}.nr .grid table{border-collapse:collapse;font-size:12px}.nr .grid td,.nr .grid th{border:1px solid #bbb;width:36px;text-align:center;padding:4px 0}.nr .grid td.v{writing-mode:vertical-rl;height:150px;letter-spacing:1px}
.nr .grid .side{border:1px solid #bbb;width:240px;padding:20px;font-size:12px;text-align:center}.nr .grid .side div{margin:12px 0}.nr .grid .side b{display:block;background:#3a6fc8;color:#fff;padding:8px}
</style>'''


def op_head():
    return ('<div class="sb"><span>19:33</span><i>5G ▮▮</i></div><div class="top"><span class="bk">‹</span><span class="bal">残高　－－円<br>ポイント　－－円</span><span class="in">入金＋</span></div>')


def op_kinds():
    return '<div class="kinds">' + ''.join(f'<span class="{"on" if k == "単勝/<br>複勝" else ""}">{k}</span>' for k in ['単勝/<br>複勝', '枠連', '枠単', '馬連', '馬単', 'ワイド', '３連複', '３連単']) + '</div>'


def op_rows(nos):
    out = ''
    for n in nos:
        nm, jk, wt = NM[n], H9[n - 1][2], H9[n - 1][3]
        if n not in OP_TAN:
            out += f'<tr class="x"><td class="no w{WK9[n]}">{n}</td><td class="nm">{nm} ›<small>{jk}({wt})</small></td><td class="od" colspan="2">取消</td><td class="od" colspan="2">取消</td></tr>'
            continue
        t, f0, f1 = OP_TAN[n]
        out += (f'<tr><td class="no w{WK9[n]}">{n}</td><td class="nm">{nm} ›<small>{jk}({wt})</small></td><td class="od{" r" if float(t) < 10 else ""}">{t}</td>'
                f'<td class="c"><span class="chk">✓</span></td><td class="fk">{f0}<br>-{f1}</td><td class="c"><span class="chk">✓</span></td></tr>')
    return out


OP_TH = '<tr><th>馬<br>番</th><th>馬名<br>騎手名（負担重量）</th><th>単勝<br>オッズ</th><th></th><th>複勝<br>オッズ</th><th></th></tr>'
OP_NV = '<div class="nv"><span>TOP</span><span>出走表</span><span class="vote">投票</span><span>レース一覧</span><span>カート</span></div>'


def page_op_top():
    return (f'<div class="op">{op_head()}<div class="ven"><b>高知 ∨</b><span>▶ レース映像選択 ∨</span></div>'
            '<div class="race"><div class="rl"><span class="rb">10R</span><span class="ss"><b>発売中</b>締切 9分前</span></div>'
            '<div class="rr"><b>Ｂ－３Ｂ－３</b><span>曇 重 ダ 1600m 右回り 9頭</span><span>2026年12月19日（土）　発走 19:45　<span class="red">締切 19:43</span></span></div></div>'
            '<div class="tabs"><span>出走表</span><span class="on">オッズ</span><span>予想</span><span>結果</span></div>'
            f'{op_kinds()}<div class="sort"><span>馬番順 ∨</span><i>19:33現在</i></div><table>{OP_TH}{op_rows(range(1, 8))}</table>{OP_NV}</div>')


def op_stk():
    return '<div class="stk"><span>‹　高知 10R</span><span>発売中</span><span>発走 19:45</span><span class="red">締切 19:43　›</span></div>'


def page_op_tan():
    return (f'<div class="op">{op_head()}{op_stk()}{op_kinds()}<div class="sort"><span>馬番順 ∨</span><i>19:33現在</i></div><table>{OP_TH}{op_rows(range(1, 10))}</table>'
            '<div class="bt"><span>クリア</span><span>全</span><span>全</span></div><div style="padding:16px 20px;font-size:16px">⟳　最新情報に更新する</div>' + OP_NV + '</div>')


def op_box(n):
    return f'<span class="bx w{WK9[n]}">{n}</span>'


def page_op_tri():
    left = ''.join(f'<tr><td class="rk">{i + 1}</td><td>{op_box(c[0])}<span class="gt">＞</span>{op_box(c[1])}<span class="gt">＞</span>{op_box(c[2])}</td>'
                   f'<td class="od">{o}</td><td class="c"><span class="chk">✓</span></td></tr>' for i, (c, o) in enumerate(OP_TRI))
    right = ''.join(f'<tr><td class="rk">{i + 11}</td><td>{op_box(a)}<span class="gt">＞</span>{op_box(b)}<span class="gt">＞</span>{op_box(1)}</td><td class="od">60.0</td><td></td></tr>'
                    for i, (a, b) in enumerate(OP_TRI2))
    return (f'<div class="op">{op_head()}{op_stk()}<div class="t3"><div class="rt"><span class="on">人気順</span><span>オッズ表</span><span>高配当順</span><span>検索</span></div>'
            '<div class="sort"><span><span class="chk">✓</span> オッズで絞る</span><i>19:33現在</i></div>'
            f'<div class="cols"><table>{left}</table><table>{right}</table></div></div><div class="bt"><span>クリア</span><span>全選択</span></div>'
            '<div style="padding:16px 20px;font-size:16px">⟳　最新情報に更新する</div>' + OP_NV + '</div>')


def rk_head(left='8:08'):
    return (f'<div class="sb"><span>19:34</span><i>5G ▮▮</i></div><div class="top"><span>‹</span><b>オッズ</b></div><div class="lim">締切まで残り{left}です　　×</div>')


RK_KINDS = ('<div class="kinds"><span class="on">単勝/複勝</span><span class="off">枠複</span><span class="off">枠単</span><span>馬複</span><span>馬単</span><span>ワイド</span><span>三連複</span><span>三連単</span></div>')
RK_NV = '<div class="nv"><span>ホーム</span><span>投票</span><span>オッズ</span><span>ライブ映像</span><span>その他</span></div>'


def page_rk_top():
    return (f'<div class="rk">{rk_head()}<div class="sel"><span>2026/12/19 ≡</span><span>高知 ≡</span><span>10R ≡</span></div>'
            '<div class="race"><div><div class="rbx">高知<b>10R</b></div><div class="ret">最大1%還元</div></div><div class="ri"><span>2026年12月19日第12回高知競馬第1日</span>'
            '<b>Ｂ－３　Ｂ　－３</b><span>サラブレッド系　一般</span><span class="red">まもなく締切 19:43</span><span class="vote">このレースに投票</span></div></div>'
            '<div class="info">ダ 1,600m　天候：曇　ダ：重　発走時刻19:45<br><span class="red">⚠ 9番　出走取消　コリンドール</span></div><div class="live">ライブ映像を見る</div>'
            f'<div class="tabs"><span>出馬表</span><span class="on">オッズ</span><span>競走成績</span></div>{RK_KINDS}'
            '<div class="srt"><span class="on">枠・馬番</span><span>人気順</span><span>高配当順</span></div><div class="upd">19:33時点 <b>オッズ更新</b></div>' + RK_NV + '</div>')


def page_rk_tan():
    rows = ''.join(f'<tr><td class="c">{i + 1}</td><td class="no w{WK9[n]}">{n}</td><td>{NM[n]}</td><td class="r">{t}</td><td class="r">{f}</td></tr>' for i, (n, t, f) in enumerate(RK_TAN))
    return (f'<div class="rk">{rk_head("8:02")}<div class="info"><span class="red">⚠ 9番　出走取消　コリンドール</span></div><div class="live">ライブ映像を見る</div>'
            f'<div class="tabs"><span>出馬表</span><span class="on">オッズ</span><span>競走成績</span></div>{RK_KINDS}'
            '<div class="srt"><span>枠・馬番</span><span class="on">人気順</span><span>高配当順</span></div><div class="upd">19:33時点 <b>オッズ更新</b></div>'
            f'<table><tr><th>順<br>位</th><th>馬<br>番</th><th>馬名</th><th>単勝</th><th>複勝</th></tr>{rows}</table>' + RK_NV + '</div>')


def page_rk_tri():
    rows = ''.join(f'<tr><td class="c">{i + 1}</td><td class="cb">{c}</td><td class="od">{o}</td></tr>' for i, (c, o) in enumerate(RK_TRI))
    return (f'<div class="rk">{rk_head("7:59")}<div class="upd">19:33時点 <b>オッズ更新</b></div>'
            f'<table><tr><th>順位</th><th>組番</th><th>オッズ</th></tr>{rows}</table>' + RK_NV + '</div>')


def nk_bar():
    return '<div class="sb"><span>19:35</span><i>5G ▮▮</i></div><div class="bar"><span>‹</span><span style="margin-left:auto;margin-right:40px">⇪</span><span>✕</span></div>'


NK_NV = '<div class="nv"><span>レース情報</span><span>投票シート</span><span>ライブ</span><span>Myレース</span></div>'


def page_nk_card():
    rows = ''
    for n, t, pop, w, dw, sx in NK_CARD:
        jk, wt = H9[n - 1][2], H9[n - 1][3]
        rows += (f'<tr><td class="no w{WK9[n]}">{n}</td><td class="ck"><span class="chk">✓</span></td><td class="nm"><b>{NM[n]}</b><span>{sx}　🐎<i>{jk}</i> {wt}</span></td>'
                 f'<td class="od"><b class="{"" if float(t) < 10 else "k"}">{t}</b>{pop}人気</td><td class="wt">{w}<br>({dw})</td></tr>')
    return (f'<div class="nk">{nk_bar()}<div style="height:60px"></div><div class="blue"><span>12/19(土) ▼</span><span>高知 ▼</span><span>▦</span><span>◀ 9R</span><span>11R ▶</span><span style="margin-left:auto">▦</span></div>'
            '<div class="rh"><span class="r">10R</span><span><b>Ｂ―３</b><small>19:45 <span class="or">ダ1600m</span> 右 9頭 曇 ☁重</small></span></div>'
            '<div class="menu"><span class="on">出馬表</span><span>予想</span><span>オッズ・購入</span><span>データ分析</span><span>結果払戻</span></div>'
            '<div class="sub"><span class="on">通常</span><span>新聞</span><span>タイム指数</span><span>メモ</span><span>掲示板</span><span>専門紙</span></div>'
            f'<table><tr><th>馬<br>番</th><th>チェック<br>切替</th><th>馬名<br>年齢 騎手 斤量</th><th>オッズ<br>⟳19:34</th><th>馬体重<br>(増減)</th></tr>{rows}</table>' + NK_NV + '</div>')


def page_nk_tan():
    rows = ''.join(f'<tr><td class="ps">{i + 1}</td><td class="no w{WK9[n]}">{n}</td><td class="mk">--</td><td style="color:#2244bb;font-weight:700">{NM[n]}</td><td class="r">{t}</td><td class="r">{f}</td></tr>'
                   for i, (n, t, f) in enumerate(NK_TAN))
    rows += f'<tr class="x"><td class="ps">--</td><td class="no w8">9</td><td></td><td>コリンドール</td><td class="c" colspan="2">取消</td></tr>'
    return (f'<div class="nk">{nk_bar()}<div class="info">ⓘ　【12/10更新】お知らせ</div>'
            '<div class="kinds"><span class="on">上位人気</span><span>単勝・複勝</span><span>枠連</span><span>馬連</span><span>ワイド</span><span>馬単</span><span>3連複</span><span>3連単</span></div>'
            f'<div class="band">単勝・複勝</div><table><tr><th>人<br>気</th><th>馬<br>番</th><th>印</th><th>馬名</th><th>単勝<br>オッズ</th><th>複勝<br>オッズ</th></tr>{rows}</table>'
            '<div class="band g">枠連</div><table><tr><th>人気</th><th>組み合わせ</th><th>オッズ</th></tr></table>' + NK_NV + '</div>')


def nk_box(n):
    return f'<span><span class="bx w{WK9[n]}">{n}</span><em>{NM[n][:3]}</em></span>'


def page_nk_tri():
    rows = ''.join(f'<tr><td class="ps">{i + 1}</td><td class="ck"><span class="chk">✓</span></td><td class="cb"><span class="cb3">{nk_box(c[0])}<span class="gt">›</span>{nk_box(c[1])}<span class="gt">›</span>{nk_box(c[2])}</span></td>'
                   f'<td class="r" style="font-size:17px">{o}</td></tr>' for i, (c, o) in enumerate(NK_TRI))
    return (f'<div class="nk">{nk_bar()}<table><tr><th>人<br>気</th><th>選択</th><th>組み合わせ</th><th>オッズ</th></tr>{rows}</table>'
            '<div class="foot"><span style="background:none;color:#fff">選択済：0件</span></div><div class="foot"><b>金額入力へすすむ</b><span>＋ 買い目追加</span></div>' + NK_NV + '</div>')


def nr_head(clock='20:15'):
    return (f'<div class="sbn"><span>{clock}</span><i style="font-style:normal">5G ▮▮</i></div><div class="url"><span>✕</span><b>🔒　…example.jp　🔖　⇪</b><span>…</span></div>'
            '<div class="hd"><span>地方競馬<br><b>情報サイト</b></span><span class="go">ネット投票<br>はこちら</span><i></i><i></i><i></i><i></i></div>'
            '<div class="gm"><span>レース情報</span><span>開催日程</span><span>ライブ中継</span><span>ダートグレード競走</span><span>シリーズ・重賞競走</span><span>データ検索</span><span>競馬場ガイド</span></div>')


NR_INFO = ('<div class="nm">テンゲル特別Ｂ－２</div><div class="bx"><span>ダート　1600m（右）</span><span>天候：曇</span><span>馬場：重</span><span>サラブレッド系　一般 定量</span><span>＊電話投票コード：55#</span><br>'
           '<span>賞金　1着1,400,000円　2着560,000円　3着420,000円　4着280,000円　5着140,000円</span></div>')


def nr_buttons(on):
    ks = ['単・複', '馬連複', '馬連単', 'ワイド', '三連複', '三連単']
    return ('<div class="bt"><span>出馬表</span><span>対戦表</span><span>印刷用出馬表</span><span class="on">ライブ中継</span><span class="off">競走成績</span><b>｜　オッズ</b>'
            + ''.join(f'<span class="{"on" if k == on else ""}">{k}</span>' for k in ks) + '</div>')


def page_nr_tan():
    rows = ''.join(f'<tr><td class="c k{n}">{n}</td><td class="c">{n}</td><td>{nm}</td><td class="n{" r" if float(t) < 10 else ""}">{t}</td><td class="n{" r" if float(f1) < 10 else ""}">{f0}-　{f1}</td>'
                   f'<td class="c{" r" if sx.startswith("牝") else ""}">{sx}</td><td>{w}　({dw})</td><td class="c">{kg}</td><td>{jk}（高知）</td><td class="c">高知</td><td class="c">{tr}</td></tr>'
                   for n, nm, t, f0, f1, sx, w, dw, kg, jk, tr in NR_H)
    return (f'<div class="nr">{nr_head()}<div class="sm"><span>本日のレース情報</span><span>月別開催日程</span><span>当日メニュー</span><span>当日払戻金</span></div>'
            '<div class="vb"><span>◉ 帯広ば</span><span class="on">◉ 高知</span><span>◉ 佐賀</span></div>'
            '<div class="rb">' + ''.join(f'<span class="{"on" if r == 11 else ""}">{r}R</span>' for r in range(1, 13)) + '</div>'
            '<div class="dt">2026年12月19日（土）　　高　知　第11競走　20:20発走</div>' + NR_INFO + nr_buttons('単・複') +
            '<div class="tt">単勝・複勝　オッズ（20:14 現在）</div>'
            '<table class="t"><tr><th>枠</th><th>馬番</th><th style="width:200px">馬名</th><th>単勝<br>オッズ</th><th>複勝オッズ<br>(3着払い)</th><th>性齢</th><th>馬体重<br>(増減)</th><th>負担<br>重量</th>'
            f'<th>騎手<br>(所属)</th><th>所属</th><th>調教師</th></tr>{rows}</table>'
            '<div class="note">※オッズは発売締切前のもので、変動することがあります。<br>※単勝オッズでの順位です。<br>※減量騎手の負担重量は、減じたものを表示しています。<br>'
            '※表示は主催者発表のものと照合してください。</div><div class="ft">HOME　｜　サイトマップ　｜　関連リンク　｜　利用規約<br>copyright 2026</div>'
            '<div class="sbn" style="height:240px;font-size:60px"><span>‹</span><span>›</span><span>質問</span><span>⌂</span><span>▢</span></div></div>')


def tb3(title, rows, start):
    body = ''
    for i, r in enumerate(rows):
        c, o = r[0], r[1]
        rk = r[2] if len(r) > 2 else start + i
        cl = 'r' if float(o) < 69 else ('b' if float(o) >= 1000 else '')
        body += f'<tr><td class="c">{c}</td><td class="{cl}">{o}</td><td>{rk}</td></tr>'
    return f'<div><h4>{title}</h4><table><tr><th>組合せ</th><th>オッズ</th><th>人気</th></tr>{body}</table></div>'


def page_nr_tri():
    names = ''.join(f'<td class="v">{nm}</td>' for n, nm, *_ in NR_H)
    grid = ('<table><tr><th>枠</th>' + ''.join(f'<td class="k{n}">{n}</td>' for n in range(1, 9)) + '<td rowspan="2">全<br>頭</td><td rowspan="2">全<br>消</td></tr>'
            '<tr><th>馬番</th>' + ''.join(f'<td>{n}</td>' for n in range(1, 9)) + '</tr>'
            + ''.join(f'<tr><th>{k}</th>' + '<td>☐</td>' * 8 + '<td>全</td><td>消</td></tr>' for k in ['1着', '2着', '3着'])
            + f'<tr><th>馬名</th>{names}<td></td><td></td></tr></table>')
    side = '<div class="side"><div>組合せ:0通り</div><div style="border:1px solid #bbb;text-align:left;padding:6px">人気順　　　▼</div><b>オッズを表示</b></div>'
    return (f'<div class="nr">{nr_head()}' + NR_INFO + nr_buttons('三連単') +
            '<div class="tt">三連単　オッズ（20:15 現在）　　　　　　　　　　フォーメーション ｜ ボックス ｜ 軸1頭流し ｜ 軸2頭流し ｜ 馬番順</div>'
            f'<div class="grid">{grid}{side}</div>'
            '<div class="tb3">' + tb3('1〜25件', NR_TRI, 1) + tb3('26〜50件', NR_TRI_B, 26) + tb3('51〜75件', NR_TRI_C, 51) + tb3('76〜100件', NR_TRI_D, 76) + '</div>'
            '<div class="sbn" style="height:240px;font-size:60px"><span>‹</span><span>›</span><span>質問</span><span>⌂</span><span>▢</span></div></div>')


PAGES = {'v_op_top': page_op_top(), 'v_op_tan': page_op_tan(), 'v_op_tri': page_op_tri(), 'v_rk_top': page_rk_top(), 'v_rk_tan': page_rk_tan(), 'v_rk_tri': page_rk_tri(),
         'v_nk_card': page_nk_card(), 'v_nk_tan': page_nk_tan(), 'v_nk_tri': page_nk_tri(), 'v_nr_tan': page_nr_tan(), 'v_nr_tri': page_nr_tri()}
# iPhone（390×844・3倍）。公式サイトは はば 1100 の ページを iPhone の はば（1170 px）に 縮めた 形
VIEW = {'v_nr_tan': (1100, 2381, 1170 / 1100), 'v_nr_tri': (1100, 2381, 1170 / 1100)}
LEAF_JS = '''() => {
  const out = []; const H = document.documentElement.scrollHeight, W = document.documentElement.scrollWidth;
  const walk = n => { for (const c of n.childNodes) { if (c.nodeType === 3) { const t = c.textContent.trim(); if (!t) continue; const r = document.createRange(); r.selectNodeContents(c);
      for (const b of r.getClientRects()) { if (b.width > 0 && b.height > 0 && b.right <= W + 1) out.push({ text: t, x: (b.left + scrollX) / W, y: (b.top + scrollY) / H, w: b.width / W, h: b.height / H }); } } else walk(c); } };
  walk(document.body); return { lines: out, W, H };
}'''
with sync_playwright() as p:
    b = p.chromium.launch(); pgs = {}
    for name, body in PAGES.items():
        if ONLY and name not in ONLY: continue
        vw, vh, sc = VIEW.get(name, (390, 844, 3))
        if (vw, vh, sc) not in pgs: pgs[(vw, vh, sc)] = b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=sc, locale='ja-JP').new_page()
        pg = pgs[(vw, vh, sc)]
        pg.set_content('<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">' + CSS + '</head><body>' + body + '</body></html>')
        pg.wait_for_timeout(300)
        d = pg.evaluate(LEAF_JS)
        json.dump(d, open(f'{OUT}/{name}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
        pg.screenshot(path=f'{OUT}/{name}.jpg', full_page=True, type='jpeg', quality=85)
        print(name, len(d['lines']), d['W'], d['H'], os.path.getsize(f'{OUT}/{name}.jpg') // 1024, 'KB')
    b.close()
