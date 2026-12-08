# 画像の読み取り（アプリ版・端末の中の文字認識）のテスト用：架空のオッズ画面（いろいろな並び）を作って、写真（JPEG）と「読めた文字と位置」（DOMから。Visionの代わり）を出す
# 出したものは testdata/ocr/ に入れておく（test_ocr_local.js・test_native.py が使う。JPEG は ios/ci/ocr/ にもコピーして、GitHubのMacで本物のVisionで読む）
#   python3 make_mock.py <出力フォルダ> [画面の 名前 …]
import json, os, sys
from playwright.sync_api import sync_playwright
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
W, H = 390, 844   # iPhone の点（撮るときは3倍）

HORSES = [(1, 'サンライズゴールド', 12.4, '3.0-4.6'), (2, 'テンゲルクイーン', 4.1, '1.6-2.2'), (3, 'ナイトレイン', 31.5, '6.1-9.8'), (4, 'ブルーハーバー', 9.8, '2.6-3.9'),
          (5, 'コスモスカイ', 18.2, '4.0-6.2'), (6, 'ミラクルアロー', 2.4, '1.1-1.3'), (7, 'ハッピーデイズ', 7.6, '2.1-3.1'), (8, 'シルバーウィンド', 54.0, '9.4-15.0'),
          (9, 'ドリームキャッチャー', 25.9, '5.2-8.1'), (10, 'ロイヤルステップ', 6.3, '1.9-2.7'), (11, 'スターダストメモリー', 14.7, '3.3-5.1'), (12, 'ラストサムライ', 88.6, '13.2-21.1')]
WAKU = {1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 7, 9: 8, 10: 8, 11: 6, 12: 5}
TRI = [('6-2-10', 18.5), ('6-10-2', 24.1), ('2-6-10', 29.0), ('6-2-7', 33.6), ('2-10-6', 41.3), ('6-7-2', 45.8), ('10-6-2', 52.0), ('6-2-4', 55.2), ('2-6-7', 61.9), ('6-10-7', 84.0),
       ('7-6-2', 92.5), ('6-4-2', 101.3), ('2-7-6', 118.0), ('10-2-6', 125.4), ('6-2-1', 140.2)]
CSS = '''<style>*{box-sizing:border-box}body{margin:0;font-family:-apple-system,"Hiragino Sans",sans-serif;background:#fff;color:#111}
.a{font-size:15px}.a .hd{background:#1a3a6e;color:#fff;padding:14px 12px;font-weight:700;font-size:17px}.a .sub{padding:8px 12px;background:#eef2f8;font-size:13px;color:#333}
.a table{width:100%;border-collapse:collapse}.a th{background:#dfe6f0;font-size:12px;padding:8px 4px;text-align:center}.a td{padding:10px 4px;border-bottom:1px solid #ddd;text-align:center;white-space:nowrap}
.a td.n{text-align:left;font-size:13px}.wk{display:inline-block;width:22px;height:22px;line-height:22px;color:#fff;border-radius:3px;font-weight:700}
.w1{background:#fff;color:#000;border:1px solid #999}.w2{background:#000}.w3{background:#d00}.w4{background:#06c}.w5{background:#e6b800;color:#000}.w6{background:#0a0}.w7{background:#f80}.w8{background:#f6a}
.b{font-size:14px}.b .hd{display:flex;justify-content:space-between;padding:12px;background:#222;color:#fff;font-weight:700}.b .meta{padding:8px 12px;font-size:12px;color:#444;background:#f3f3f3}
.b .row{display:grid;grid-template-columns:28px 26px 30px 1fr 52px 76px;align-items:center;padding:9px 8px;border-bottom:1px solid #e3e3e3;font-size:13px}.b .row.h{background:#eee;font-size:11px;color:#555}
.b .row .nm{font-size:12px;overflow:hidden;white-space:nowrap}.b .pop{color:#c00;font-weight:700}
.c{font-size:15px}.c .hd{background:#0d6b3a;color:#fff;padding:14px 12px;font-weight:700}.c .ttl{padding:10px 12px;font-weight:700;border-bottom:2px solid #0d6b3a}
.c .row{display:grid;grid-template-columns:44px 1fr 90px;padding:10px 12px;border-bottom:1px solid #ddd;align-items:center}.c .row.h{font-size:12px;color:#666;background:#f5f5f5}.c .odds{text-align:right;font-weight:700}
.c .cb{letter-spacing:1px}.c.arrow .cb{letter-spacing:0}
.e{font-size:14px}.e .sb{display:flex;justify-content:space-between;align-items:center;height:47px;padding:0 26px 0 34px;font-weight:700;font-size:17px}.e .sb i{font-style:normal;font-size:13px}
.e .hd{display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:#1a3a6e;color:#fff;font-weight:700;font-size:17px}
.e .soon{background:#d00;color:#fff;font-size:12px;line-height:15px;padding:3px 8px;border-radius:4px;text-align:center}.e .meta{padding:8px 12px;font-size:13px;color:#333;background:#eef2f8}
.e .row{display:grid;grid-template-columns:34px 1fr 60px 84px;align-items:center;padding:9px 10px;border-bottom:1px solid #e3e3e3;font-size:13px}.e .row.h{background:#eee;font-size:11px;color:#555}
.f{font-size:14px}.f .sb{display:flex;justify-content:space-between;align-items:center;height:47px;padding:0 26px 0 34px;font-weight:700;font-size:17px;background:#1d4f9c;color:#fff}.f .sb i{font-style:normal;font-size:13px}
.f .nav{display:flex;align-items:center;gap:14px;padding:12px 10px;border-bottom:1px solid #ccc}.f .pill{border:1px solid #888;border-radius:18px;padding:5px 12px;font-weight:700;font-size:15px}.f .pill s{text-decoration:none;color:#666}
.f .tb{color:#1d4f9c;font-weight:700;font-size:15px;padding:4px 6px}.f .tb.on{border-bottom:3px solid #1d4f9c}
.f .hd{display:flex;gap:14px;padding:14px 12px}.f .big{color:#1d4f9c;font-size:22px;font-weight:700;border-right:3px solid #1d4f9c;padding-right:12px;display:flex;align-items:center}
.f .tx{display:flex;flex-direction:column;gap:4px;font-size:13px}.f .tx b{font-size:15px}.f .meta{padding:8px 12px;font-size:13px;color:#333;background:#eef2f8}.f .ttl{padding:10px 12px;font-weight:700;font-size:16px}
.f .row{display:grid;grid-template-columns:34px 40px 1fr 70px;align-items:center;padding:9px 10px;border-bottom:1px solid #e3e3e3;font-size:13px}.f .row.h{background:#eee;font-size:11px;color:#555}.f .od{text-align:right}
.g{font-size:14px;background:#fff}.g .sb{display:flex;justify-content:space-between;align-items:center;height:47px;padding:0 26px 0 34px;font-weight:700;font-size:17px;background:#0b6b55;color:#fff}.g .sb i{font-style:normal;font-size:13px}
.g .top{display:flex;align-items:center;gap:16px;height:60px;padding:0 14px;background:#0b6b55;color:#fff;font-size:24px}.g .tt{background:linear-gradient(#5bb33a,#2c7a12);color:#fff;text-align:center;font-weight:700;font-size:19px;padding:6px 0}
.g .day{text-align:center;font-size:18px;margin:6px 0 4px}.g .vs{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;padding:0 6px}.g .vs span{border:1px solid #bbb;border-radius:4px;background:#f1f1f1;text-align:center;font-weight:700;font-size:18px;padding:7px 0}
.g .vs span.on{background:#444;color:#fff}.g .lk{text-align:right;color:#2233cc;font-size:15px;padding:8px 6px;word-spacing:14px}
.g .rt{display:grid;grid-template-columns:repeat(6,1fr);gap:3px;padding:0 3px}.g .rt span{border:1px solid #ccc;background:#f1f1f1;text-align:center;font-size:19px;padding:8px 0}.g .rt span.on{background:#333;color:#fff}
.g .kd{border-left:6px solid #3a8a1a;margin:8px 0;padding:6px 10px;font-weight:700;font-size:19px;border-bottom:1px solid #3a8a1a}
.g .rn{background:#f6f3dc;padding:10px 12px;display:flex;align-items:baseline;gap:10px}.g .rn b{font-size:24px}.g .rn span{font-weight:700;font-size:15px}
.g .cd{padding:6px 8px;font-size:15px;line-height:1.45}.g .bt{display:flex;justify-content:flex-end;gap:8px;padding:8px}.g .bt span{background:#2233aa;color:#fff;font-weight:700;padding:6px 18px;border-radius:4px}
.g .row{display:grid;grid-template-columns:30px 30px 1fr;border:1px solid #bbb;font-size:13px}.g .row.h{background:#dcdcb0;font-weight:700;font-size:12px}.g .row div{padding:4px}.g .nm{color:#2233cc;font-size:17px}.g .od{float:right}
.g .nv{display:grid;grid-template-columns:repeat(5,1fr);background:#0b6b55;color:#fff;text-align:center;font-size:12px;font-weight:700;padding:14px 0 26px}
.j{font-size:14px;background:#fff}.j .sb{display:flex;justify-content:space-between;align-items:center;height:47px;padding:0 26px 0 34px;font-weight:700;font-size:17px;background:#0b6b55;color:#fff}.j .sb i{font-style:normal;font-size:13px}
.j .sb.an{height:26px;padding:0 10px;font-size:13px;font-weight:400}.j .sb.an i{font-size:12px}
.j .top{display:flex;align-items:center;gap:16px;height:56px;padding:0 14px;background:#0b6b55;color:#fff;font-size:22px}
.j .tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:8px 6px}.j .tabs span{border:1px solid #bbb;background:#f1f1f1;text-align:center;font-weight:700;font-size:16px;padding:8px 0}.j .tabs span.on{background:#444;color:#fff}
.j .kd{border-left:6px solid #3a8a1a;margin:8px 0;padding:6px 10px;border-bottom:1px solid #3a8a1a}.j .kd small{display:block;font-size:15px}.j .kd b{font-size:19px}
.j .rn{background:#f6f3dc;padding:10px 12px;display:flex;justify-content:space-between;align-items:center}.j .rn b{font-size:21px}.j .rn span{background:#2233aa;color:#fff;font-weight:700;padding:5px 16px;border-radius:4px}
.j .buy{display:flex;justify-content:center;gap:10px;padding:12px;font-size:15px}.j .buy span{border:1px solid #999;padding:6px 14px}.j .buy b{background:#2a7a12;color:#fff;padding:6px 14px}
.j .row{display:grid;grid-template-columns:40px 40px 1fr 76px 120px;border:1px solid #bbb;font-size:15px}.j .row div{padding:5px 4px;text-align:center}.j .row .nm{text-align:left;color:#2233cc}
.j .row.h{background:#dcdcb0;font-weight:700;font-size:13px}.j .red{color:#d00}.j .nt{padding:12px 10px;font-size:15px;line-height:1.5}
.j .nv{display:grid;grid-template-columns:repeat(5,1fr);background:#0b6b55;color:#fff;text-align:center;font-size:12px;font-weight:700;padding:14px 0 26px}
.j .task{display:flex;justify-content:flex-end;align-items:center;height:44px;background:#1f2a36;color:#fff;padding:0 18px}.j .task span{display:flex;flex-direction:column;align-items:flex-end;font-size:12px;line-height:16px}
.j .r3{display:grid;grid-template-columns:52px 1fr 110px;border:1px solid #bbb;font-size:16px}.j .r3 div{padding:7px 6px;text-align:center}.j .r3 .cb{letter-spacing:1px}.j .r3 .od{text-align:right;font-weight:700}
.j .r3.h{background:#dcdcb0;font-weight:700;font-size:13px}.j .sort{display:flex;justify-content:flex-end;gap:8px;padding:6px 10px;font-size:13px;color:#555}
.n{font-size:15px;background:#fff;color:#222}
.n .sb{display:flex;justify-content:space-between;align-items:center;height:47px;padding:0 30px 0 38px;font-weight:700;font-size:17px;background:#1d4c97;color:#fff}.n .sb i{font-style:normal;font-size:14px}
.n .ab{display:flex;align-items:center;height:50px;padding:0 16px;background:#1d4c97;color:#fff}.n .ab .bk{font-size:30px;width:40px}.n .ab .lg{width:66px;height:30px;border-radius:6px;background:#e9eef7;margin:0 auto 0 54px}
.n .ab .pl{background:#ececec;color:#555;border-radius:18px;padding:6px 18px;font-weight:700;font-size:13px;margin-right:22px}.n .ab .bl{width:18px;height:20px;border-radius:9px 9px 3px 3px;border:2px solid #fff}
.n .nav{display:flex;align-items:center;gap:30px;padding:14px 16px;border-bottom:1px solid #ccc}.n .pill{border:1px solid #999;border-radius:22px;padding:6px 20px;font-weight:700;font-size:17px;background:#f2f2f2;white-space:nowrap}.n .pill s{text-decoration:none;color:#555;margin-left:16px}
.n .tb{color:#1d4c97;font-weight:700;font-size:16px;padding:4px 6px}.n .tb.on{border-bottom:3px solid #1d4c97}
.n .hd{display:flex;gap:14px;padding:16px 16px 10px 26px}.n .big{color:#1d4c97;font-size:19px;font-weight:700;border-right:3px solid #1d4c97;padding:4px 12px 0 0}
.n .tx{display:flex;flex-direction:column;gap:6px;font-size:14px}.n .tx b{font-size:18px}.n .tx .red{color:#e02020;font-weight:700}
.n .wx{display:flex;align-items:center;padding:10px 12px 14px;font-weight:700;font-size:14px}.n .wx .bt{margin-left:auto;display:flex;gap:10px}.n .wx .bt span{border:1px solid #aaa;border-radius:18px;padding:7px 20px;background:#f4f4f4}
.n .menu{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:10px 8px;background:#dfe9f6}.n .menu span{background:#fff;border-radius:10px;padding:14px 0;text-align:center;font-weight:700;font-size:13px}.n .menu span.on{box-shadow:inset 0 0 0 2px #1d4c97}
.n .tabs{display:grid;grid-template-columns:repeat(3,1fr);margin:12px 16px 0;border-bottom:1px solid #ccc}.n .tabs span{text-align:center;font-weight:700;font-size:16px;padding:10px 0;border:1px solid #ccc;border-bottom:0}.n .tabs span.on{box-shadow:inset 0 -3px 0 #1d4c97}
.n .kinds{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:16px 10px}.n .kinds span{border:1px solid #aaa;border-radius:20px;background:#eee;text-align:center;padding:10px 0;font-weight:700;font-size:13px;color:#555}
.n .sh{display:flex;align-items:center;gap:10px;padding:14px 12px}.n .sh .ic{width:24px;height:24px;position:relative;flex:none}.n .sh .ic:before{content:"";position:absolute;left:0;top:0;width:12px;height:12px;background:#0b3a8c}.n .sh .ic:after{content:"";position:absolute;right:0;bottom:0;width:12px;height:12px;background:#2a9fdc}
.n .sh b{font-size:20px}.n .sh .top{margin-left:auto;color:#1d4c97;font-size:13px}
.n table{width:calc(100% - 20px);margin:0 10px;border-collapse:collapse}.n th{background:#ededed;font-size:12px;padding:8px 2px;border:1px solid #ccc;font-weight:700}.n td{border:1px solid #ccc;padding:0 4px;height:38px;text-align:center;font-size:15px}
.n td.no{color:#fff;padding:0;width:26px}.n td.no.k1{color:#111}.n td.nm{text-align:left;color:#1d4c97;font-weight:700;position:relative}.n td.nm i{position:absolute;right:6px;top:6px;width:24px;height:24px;border:1px solid #999;border-radius:12px;font-style:normal;font-size:12px;color:#888;line-height:22px;text-align:center}
.n td.od.r{color:#e02020}.n td.cb{white-space:nowrap}
.n .bx{display:inline-block;width:22px;height:22px;line-height:22px;font-size:16px;color:#fff;vertical-align:middle}.n .ar{display:inline-block;margin:0 10px;vertical-align:middle;line-height:0}.n .ar svg{display:block}.n .ar.t{width:auto;height:auto;font-size:13px;color:#222}.n .ar.t:before,.n .ar.t:after{display:none}
.n .k1{background:#fff;color:#111}.n .bx.k1{box-shadow:inset 0 0 0 1px #111}.n .k2{background:#222}.n .k3{background:#e53935}.n .k4{background:#2f6fe0}.n .k5{background:#fdd835}.n .k6{background:#43a047}.n .k7{background:#f39230}.n .k8{background:#ea67c8}
.n .more{margin:22px auto;width:244px;border:2px solid #1d4c97;border-radius:22px;color:#1d4c97;text-align:center;font-weight:700;font-size:15px;padding:8px 0}
.n .ft{display:grid;grid-template-columns:repeat(5,1fr);border-top:3px solid #1d4c97;padding:8px 0 30px;font-size:12px;color:#777;text-align:center}.n .ft span:first-child{color:#1d4c97;font-weight:700}.n .gap{height:40px;background:#f2f2f2}
.o .rt{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;padding:4px 4px}.o .rt span{border:1px solid #ccc;background:linear-gradient(#fafafa,#e8e8e8);text-align:center;font-size:20px;padding:9px 0}.o .rt span.on{background:linear-gradient(#a3aaa5,#202a22);color:#fff;border-color:#888}.o .w5l{font-style:italic;font-weight:900;font-size:17px;color:#2a8a2a;letter-spacing:-1px;margin-right:4px;font-family:Arial,sans-serif}.o .w5l em{font-style:italic;color:#5b2d8e;font-size:24px}.o .rn.w b,.o .rn.w span{font-size:21px;font-weight:700}.o .kinds{display:grid;grid-template-columns:2fr 1fr 1fr;gap:4px;padding:6px 4px}.o .kinds span{border:1px solid #ccc;background:linear-gradient(#fafafa,#e8e8e8);text-align:center;font-weight:700;font-size:16px;padding:9px 0}.o .kinds span.on{background:linear-gradient(#a3aaa5,#202a22);color:#fff}.o .kinds.b{grid-template-columns:1fr 1fr 1fr 1fr}
.n .pill .cv{display:inline-block;margin-left:12px;vertical-align:middle;line-height:0}.n .big em{display:block;font-style:normal;color:#e02020;font-size:17px;margin-top:6px}
</style>'''


def page_a():
    rows = ''.join(f'<tr><td><span class="wk w{WAKU[n]}">{WAKU[n]}</span></td><td><b>{n}</b></td><td class="n">{nm}</td><td>{t}</td><td>{f}</td></tr>' for n, nm, t, f in HORSES)
    return f'<div class="a"><div class="hd">大井競馬 第9競走</div><div class="sub">ダ1400m　12頭　馬場:良　発走 18:05　10月14日(水)</div>' \
           f'<table><tr><th>枠</th><th>馬番</th><th>馬名</th><th>単勝</th><th>複勝</th></tr>{rows}</table><div class="sub">オッズは締切前のものです</div></div>'


def page_b():
    hs = sorted(HORSES, key=lambda x: x[2])
    rows = ''.join(f'<div class="row"><span class="pop">{i + 1}</span><span class="wk w{WAKU[n]}">{WAKU[n]}</span><span><b>{n}</b></span><span class="nm">{nm}</span><span>{t}</span><span>{f.replace("-", " - ")}</span></div>'
                   for i, (n, nm, t, f) in enumerate(hs))
    rows += '<div class="row"><span class="pop"></span><span class="wk w8">8</span><span><b>13</b></span><span class="nm">ゴールデンメテオ</span><span>取消</span><span>---</span></div>'
    return f'<div class="b"><div class="hd"><span>大井 9R</span><span>単勝・複勝</span></div><div class="meta">2026/10/14　ダート 1,400m　良　13頭（取消1）</div>' \
           f'<div class="row h"><span>人気</span><span>枠</span><span>馬番</span><span>馬名</span><span>単勝</span><span>複勝</span></div>{rows}</div>'


def page_c(arrow=False, rank=True):
    rows = ''.join(f'<div class="row"><span>{(str(i + 1) + "位") if rank else ""}</span><span class="cb">{c.replace("-", "→") if arrow else c}</span><span class="odds">{o}</span></div>' for i, (c, o) in enumerate(TRI))
    return f'<div class="c{" arrow" if arrow else ""}"><div class="hd">大井競馬場 9R　3連単</div><div class="ttl">人気順（オッズの低い順）</div>' \
           f'<div class="row h"><span>順位</span><span>組番</span><span>オッズ</span></div>{rows}</div>'


# 第4.227版：まもなく 締切の 画面（いちばん 上に iPhone の 時計と 電池・見出しの 右に 2段の 札「まもなく／締切」・発走の 時刻と 日付は ない）
#   読めた 文字では：締切済みに しない（soon）・時計を 発走に しない（start は null）。JPEG は GitHubのMacの 本物の Vision でも 読む（ios/ci/selftest.js の ocrsoon）
def page_e():
    rows = ''.join(f'<div class="row"><span><b>{n}</b></span><span class="nm">{nm}</span><span>{t}</span><span>{f}</span></div>' for n, nm, t, f in HORSES)
    return f'<div class="e"><div class="sb"><span>17:58</span><i>5G 87</i></div><div class="hd"><span>大井 9R</span><span class="soon">まもなく<br>締切</span></div>' \
           f'<div class="meta">ダート 1,400m　良　12頭</div><div class="row h"><span>馬番</span><span>馬名</span><span>単勝</span><span>複勝</span></div>{rows}</div>'


# 第4.233版（まさちゃん 11/27 20:20：11R の 画面が 9R に なった）：いちばん 上に 開催場の 札「大井 ⌄」と レースの 切りかえ「8R 9R 10R 11R 12R」（選んで いる 11R は 下線 だけ）・
#   その 下の 見出しに 大きく「11R」と 日付・レース名・発走・距離・頭数。読めた 文字では：11R（切りかえの 並びの 8R・9R に しない）・大井。JPEG は GitHubのMacの 本物の Vision でも 読む（ios/ci/selftest.js の ocrtabs）
def page_f():
    hs = sorted(HORSES, key=lambda x: x[2])
    tabs = ''.join(f'<span class="tb{" on" if r == 11 else ""}">{r}R</span>' for r in range(8, 13))
    rows = ''.join(f'<div class="row"><span>{i + 1}</span><span><b>{n}</b></span><span class="nm">{nm}</span><span class="od">{t}</span></div>' for i, (n, nm, t, f) in enumerate(hs))
    return f'<div class="f"><div class="sb"><span>20:10</span><i>5G 87</i></div><div class="nav"><span class="pill">大井 <s>⌄</s></span>{tabs}</div>' \
           f'<div class="hd"><span class="big">11R</span><span class="tx"><span>2026年10月14日(水)</span><b>テンゲル特別 A1</b><span>発走予定時刻：20:15　ダート1400m　12頭</span></span></div>' \
           f'<div class="meta">天候：晴　馬場状態：良</div><div class="ttl">単勝オッズ</div><div class="row h"><span>人気</span><span>馬番</span><span>馬名</span><span>オッズ</span></div>{rows}</div>'


# 第4.239版（まさちゃん 11/28 15:40：作戦会議で 出馬表の 画面〈日付ごとの 開催場の ボタン・1R〜12R の 切りかえ・「2026年11月28日(土曜) 5回京都7日」・
#   大きく「12R」と「3歳以上 2勝クラス」〉から 開催場と R が 読めない）：その 形の 架空の 画面（馬の 名前は 架空）。
#   g_card＝特別で ない レース（名前は クラス「3歳以上2勝クラス」）・g_card_t＝ほかの 開催場が 選ばれて いる 日（東京）・h_card＝特別の レース（名前「テンゲルステークス」）
# 第4.241版（まさちゃん 11/28 21:58「一枚目の日付が翌日になってても、締め切り済みレースに登録されちゃう」）：i_card＝あすの レース（2つ目の 日の 開催場が 選ばれて いる・
#   見出し「2026年11月29日(日曜) 5回東京8日」・朝の 発走 9:55・上の 時計は 夜の 21:55）。day＝選ばれて いる 日（0＝11/28・1＝11/29）・kd＝見出し・clock＝上の 時計・wx＝天候と 馬場の 行
def page_g(venue='京都', r=12, band='3歳以上 2勝クラス', cond='(混合)(特指) 定量', course='コース 1200m 芝・右 発走16:15', prize='本賞金(万円):1190、480、300、180、119',
           day=0, kd=None, clock='15:34', wx='天候:晴 芝:良', rn=None, cls='g'):
    btn = lambda vs, on: '<div class="vs">' + ''.join(f'<span class="{"on" if v == on else ""}">{v}</span>' for v in vs) + '</div>'
    tabs = ''.join(f'<span class="{"on" if k == r else ""}">{k}R</span>' for k in range(1, 13))
    hs = [(1, 1, 'サンライズゴールド', '38.7 (15番人気)', '牝4 / 鹿 434kg(0)', '(2,2,3,8)', 'テンゲル太郎(56.0) 星野一郎(栗東)'),
          (1, 2, 'テンゲルクイーン', '2.6 (1番人気)', '牡3 / 鹿 534kg(-2)', '(2,1,1,4)', '月夜次郎(57.0) 花田三郎(栗東)')]
    rows = ''.join(f'<div class="row"><div>{w}</div><div>{n}</div><div><span class="nm">{nm}</span><span class="od">{od}</span><br>{sx}<br>{rc}<br>{jk}</div></div>' for w, n, nm, od, sx, rc, jk in hs)
    kd = kd or f'2026年11月28日(土曜) 5回{venue}7日'
    return f'<div class="g {cls}"><div class="sb"><span>{clock}</span><i>4G</i></div><div class="top"><span>←</span><span>出馬表</span></div>' \
           f'<div class="day">11月28日(土曜)</div>{btn(["東京", "京都"], venue if day == 0 else None)}<div class="day">11月29日(日曜)</div>{btn(["東京", "京都"], venue if day == 1 else None)}' \
           f'<div class="day">11月30日(月曜)</div>{btn(["東京"], None)}<div class="lk">開催選択へ レース選択へ</div><div class="rt">{tabs}</div>' \
           f'<div class="kd">{kd}</div>' + (rn or f'<div class="rn"><b>{r}R</b><span>{band}</span></div>') + \
           f'<div class="cd">{cond}<br>{course}<br>{wx}<br>{prize}</div><div class="bt"><span>オッズ</span><span>詳細出馬表</span></div>' \
           f'<div class="row h"><div>枠</div><div>馬番</div><div>馬名 / 単勝オッズ(人気)<br>性齢 / 毛色 / 馬体重<br>戦績(1着, 2着, 3着, 4着以下)<br>騎手名(負担重量) / 調教師名</div></div>{rows}' \
           f'<div class="nv"><span>ホーム</span><span>調教・レース</span><span>馬券購入</span><span>レースライブ</span><span>アプリ設定</span></div></div>'


# 第4.247版（まさちゃん 11/29 15:34 の スクショ：オッズの 画面の 下の 注意書き「発売締切直後に表示される最終オッズは、その後に競走除外が発生した場合、変動します。」で、
#   締切前の レースが 締切済みに なった・16:01「iPhone以外の端末の場合でも改善できるようにできないかな？」）：その 形の 架空の オッズの 画面（馬の 名前・レース名は 架空）。
#   j_odds＝iPhone（上に 時計「15:34」と「4G」・見出し「5回東京8日 12R 15:33現在オッズ」・下に 注意書き 3つ）／j_odds_fin＝締切の あと（見出しが「最終オッズ」）／
#   j_odds_a＝Android（上の 細い 帯に 時計と アイコン「15:34 ✉ ⊙」・「▼◢ 87%」）／j_odds_pc＝パソコン（広い 画面：注意書きが 1行・上の 時計 なし・下の タスクバーの 右に「15:34」「2026/11/29」）
def page_j(kind='iphone', clock='15:34', when='15:33現在オッズ'):
    hs = sorted(HORSES, key=lambda x: x[2])
    rows = ''.join(f'<div class="row"><div>{i + 1}</div><div>{n}</div><div class="nm">{nm}</div><div class="{"red" if t < 10 else ""}">{t}</div><div>{f.replace("-", " - ")}</div></div>' for i, (n, nm, t, f) in enumerate(hs))
    tabs = ''.join(f'<span class="{"on" if k == 0 else ""}">{t}</span>' for k, t in enumerate(['単勝・複勝', '枠連', '馬連', 'ワイド', '馬単', '3連複', '3連単', '人気順']))
    if kind == 'android': sb = f'<div class="sb an"><span>{clock} ✉ ⊙</span><i>▼◢ 87%</i></div>'
    elif kind == 'pc': sb = ''
    else: sb = f'<div class="sb"><span>{clock}</span><i>4G</i></div>'
    notes = '単勝オッズの赤表示は、10倍未満を示します。<br>発売締切直後に表示される最終オッズは、その後に競走除外が発生した場合、変動します。<br>特定の馬番・組番に人気が著しく集中した場合、プラス10の対象にならないことがあります。'
    task = '<div class="task"><span><b>15:34</b><b>2026/11/29</b></span></div>' if kind == 'pc' else ''
    nav = '' if kind == 'pc' else '<div class="nv"><span>ホーム</span><span>調教・レース</span><span>馬券購入</span><span>レースライブ</span><span>アプリ設定</span></div>'
    return f'<div class="j">{sb}<div class="top"><span>←</span><span>オッズ</span></div><div class="tabs">{tabs}</div>' \
           f'<div class="kd"><small>2026年11月29日(日曜)</small><b>5回東京8日 12R　{when}</b></div><div class="rn"><b>テンゲルカップ GI</b><span>出馬表</span></div>' \
           f'<div class="buy"><span>買い方</span><span>人気順</span><b>移動</b></div>' \
           f'<div class="row h"><div>人気</div><div>馬番</div><div>馬名</div><div>単勝</div><div>複勝(3着払い)</div></div>{rows}<div class="nt">{notes}</div>{nav}{task}</div>'


# 第4.251版（まさちゃん 11/29 22:58「単勝5連勝で①東京の7Rは、馬場を読み取れず ②東京の8Rは、3連単オッズの1位が読み取れなかった」）：
#   k_card＝出馬表（「天候:晴 ダート:良」の 行・2つ目の 日の 東京 7R）・m_tri＝3連単の 人気順（東京 8R：人気・組番・オッズの 表。1位の 行は 見出しの すぐ 下・赤い オッズは 100倍 未満）。
#   本物の Vision で 読む（ios/ci/selftest.js の ocrjra：読めた 字から 馬場・1位の 行を わざと 消して、切り取って 読み直す〈pwa_shim.js の fixMiss〉ことも 見る）
def page_m(r=8, when='13:30現在オッズ'):
    rows = ''.join(f'<div class="r3"><div>{i + 1}</div><div class="cb">{c}</div><div class="od{" red" if o < 100 else ""}">{o}</div></div>' for i, (c, o) in enumerate(TRI))
    tabs = ''.join(f'<span class="{"on" if k == 6 else ""}">{t}</span>' for k, t in enumerate(['単勝・複勝', '枠連', '馬連', 'ワイド', '馬単', '3連複', '3連単', '人気順']))
    return f'<div class="j"><div class="sb"><span>13:31</span><i>4G</i></div><div class="top"><span>←</span><span>オッズ</span></div><div class="tabs">{tabs}</div>' \
           f'<div class="kd"><small>2026年11月29日(日曜)</small><b>5回東京8日 {r}R　{when}</b></div><div class="rn"><b>3歳以上 1勝クラス</b><span>出馬表</span></div>' \
           f'<div class="sort"><span>並び順：人気順</span></div><div class="r3 h"><div>人気</div><div>組番</div><div>オッズ</div></div>{rows}' \
           f'<div class="nv"><span>ホーム</span><span>調教・レース</span><span>馬券購入</span><span>レースライブ</span><span>アプリ設定</span></div></div>'


# 第4.255版（まさちゃん 2026/11/30 20:49「これの3連単のオッズが読めない理由ってなに？必ず改善して」：南関東の 公式アプリの 人気順の 画面）：その 形の 架空の 画面
#   （レース名・馬の 名前は 架空・アプリの 名前と 絵は 入れない。オッズの 数と 並びは まさちゃんの 画面と 同じ）
#   n_spat_top＝上の 見出し（大井 9R〜12R の 切りかえ・12R・発走 20:50・ダート2000m 12頭・締切6分前・天候：晴 馬場状態：重・券種の ボタン・単勝の 表の 2行）
#   n_spat_tan＝単勝の 表（12頭：馬番は 枠の 色の 欄・名前の 右に ☆）・n_spat_tri＝三連単の 表（馬番は 枠の 色の 四角・あいだは 細い「→」）・n_spat_trx＝三連複の 表の 下に 三連単の 表
SPAT_TAN = [(2, 'ブルーフェザー', 3.1), (10, 'ミントキャンディ', 4.2), (1, 'サンライトベル', 5.1), (5, 'ミラクルステップ', 6.9), (7, 'ウィンドアップル', 10.4), (3, 'スターダスター', 14.2),
            (8, 'メイプルタビビト', 14.8), (6, 'ポップルリズム', 22.7), (9, 'アレグロソング', 29.2), (4, 'サウスウインダー', 29.8), (12, 'イチバンボシ', 99.1), (11, 'スミレノハナ', 242.7)]
SPAT_WAKU = {1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 5, 7: 6, 8: 6, 9: 7, 10: 7, 11: 8, 12: 8}
SPAT_TRI = [((10, 2, 1), 48.4), ((10, 1, 2), 57.5), ((2, 10, 1), 64.7), ((2, 1, 10), 65.8), ((1, 2, 10), 66.1), ((1, 2, 3), 68.4), ((2, 1, 3), 71.2), ((10, 2, 5), 72.1), ((1, 10, 2), 82.4), ((10, 2, 7), 82.5)]
SPAT_TRIO = [((1, 2, 10), 9.6), ((1, 2, 3), 14.1), ((2, 3, 10), 18.8), ((1, 3, 10), 19.5), ((1, 2, 5), 21.3), ((2, 5, 10), 23.0), ((1, 2, 7), 24.4), ((2, 7, 10), 26.9), ((1, 5, 10), 29.7), ((1, 7, 10), 31.2)]
SPAT_FT = '<div class="ft"><span>HOME</span><span>レース</span><span>ポイント</span><span>動画</span><span>マイページ</span></div>'
SPAT_TH = '<tr><th style="width:28px">人<br>気</th><th style="width:28px">馬<br>番</th><th style="width:28px">印</th><th>馬名</th><th style="width:74px">オッズ</th></tr>'


def spat_head(clock='20:43'):
    return f'<div class="sb"><span>{clock}</span><i>5G ▮▮</i></div><div class="ab"><span class="bk">‹</span><span class="lg"></span><span class="pl">入金</span><span class="bl"></span></div>'


def spat_sec(title):
    return f'<div class="sh"><span class="ic"></span><b>{title}</b><span class="top">ページTOPへ ︿</span></div>'


def spat_tan_rows(k=12):
    return ''.join(f'<tr><td>{i + 1}</td><td class="no k{SPAT_WAKU[n]}">{n}</td><td></td><td class="nm">{nm}<i>★</i></td><td class="od{" r" if t < 10 else ""}">{t}</td></tr>'
                   for i, (n, nm, t) in enumerate(SPAT_TAN[:k]))


def spat_combo(L, sep):
    head = '<tr><th style="width:44px">人気</th><th>組み合わせ</th><th style="width:90px">オッズ</th></tr>'
    sp = ('<span class="ar"><svg width="17" height="7" viewBox="0 0 51 21"><path d="M0 10.5H49M41 3.5L49 10.5L41 17.5" stroke="#222" stroke-width="2" fill="none"/></svg></span>'
          if sep == '→' else f'<span class="ar t">{sep}</span>')
    return '<table>' + head + ''.join(f'<tr><td>{i + 1}</td><td class="cb">{sp.join(f"<span class=\"bx k{SPAT_WAKU[n]}\">{n}</span>" for n in c)}</td><td>{o}</td></tr>'
                                      for i, (c, o) in enumerate(L)) + '</table>'


def page_n_top():
    tabs = ''.join(f'<span class="tb{" on" if r == 12 else ""}">{r}R</span>' for r in range(9, 13))
    kinds = ''.join(f'<span>{k}</span>' for k in ['単勝', '複勝', '枠複', '枠単', '馬複', '馬単', 'ワイド', '三連複', '三連単'])
    return f'<div class="n">{spat_head()}<div class="nav"><span class="pill">大井<s>⌄</s></span>{tabs}</div>' \
           f'<div class="hd"><span class="big">12R</span><span class="tx"><span>2026年11月30日(月)</span><b>テンゲル賞 B2(二) 選抜特別</b><span>発走予定時刻：20:50　ダート2000m　12頭</span><span class="red">締切6分前</span></span></div>' \
           f'<div class="wx"><span>天候：晴　馬場状態：重</span><span class="bt"><span>LIVE</span><span>更新</span></span></div>' \
           f'<div class="menu"><span>出走表</span><span class="on">オッズ</span><span>投票</span><span>結果/払戻</span></div>' \
           f'<div class="tabs"><span class="on">人気順</span><span>オッズ詳細</span><span>オッズ検索</span></div><div class="kinds">{kinds}</div>' \
           f'{spat_sec("単勝オッズ")}<table>{SPAT_TH}{spat_tan_rows(2)}</table>{SPAT_FT}</div>'


def page_n_tan():
    return f'<div class="n">{spat_head()}{spat_sec("単勝オッズ")}<table>{SPAT_TH}{spat_tan_rows()}</table><div class="more">単勝オッズ詳細へ</div>{spat_sec("複勝オッズ")}{SPAT_FT}</div>'


def page_n_tri(trio=False):
    pre = f'{spat_sec("三連複オッズ")}{spat_combo(SPAT_TRIO, "-")}' if trio else ''
    return f'<div class="n">{spat_head()}{pre}<div class="more" style="margin-top:6px">三連複オッズ詳細へ</div>{spat_sec("三連単オッズ")}{spat_combo(SPAT_TRI, "→")}' \
           f'<div class="more">三連単オッズ詳細へ</div><div class="gap"></div>{SPAT_FT}</div>'


# 第4.275版（まさちゃん 12/07 21:06「このレースで何故か名古屋の12Rになった。原因を見つけて改善して！」：南関東の 公式アプリの 人気順の 画面〈開催場の 札「○○ ∨」〉）：
#   p_spat_cv＝n_spat_top の 形で、開催場の 札の 下向きの 印を 字（⌄）で なく 細い 線の 絵に（本物の 画面と 同じ：端末の 文字認識が かなの「く」「レ」などに 読む ことが ある）・
#   見出しの 12R の 下に「確定」・天候：小雨 馬場状態：稍重・ダート1800m 14頭（レース名・馬の 名前は 架空）
def page_p_cv():
    tabs = ''.join(f'<span class="tb{" on" if r == 12 else ""}">{r}R</span>' for r in range(9, 13))
    kinds = ''.join(f'<span>{k}</span>' for k in ['単勝', '複勝', '枠複', '枠単', '馬複', '馬単', 'ワイド', '三連複', '三連単'])
    cv = '<span class="cv"><svg width="15" height="9" viewBox="0 0 15 9"><path d="M1.5 1.5L7.5 7.5L13.5 1.5" stroke="#666" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg></span>'
    return f'<div class="n">{spat_head("21:05")}<div class="nav"><span class="pill">船橋{cv}</span>{tabs}</div>' \
           f'<div class="hd"><span class="big">12R<em>確定</em></span><span class="tx"><span>2026年12月7日(月)</span><b>テンゲル賞 C1 選抜馬</b><span>発走予定時刻：20:50　ダート1800m　14頭</span></span></div>' \
           f'<div class="wx"><span>天候：小雨　馬場状態：稍重</span><span class="bt"><span>LIVE</span><span>更新</span></span></div>' \
           f'<div class="menu"><span>出走表</span><span class="on">オッズ</span><span>投票</span><span>結果/払戻</span></div>' \
           f'<div class="tabs"><span class="on">人気順</span><span>オッズ詳細</span><span>オッズ検索</span></div><div class="kinds">{kinds}</div>' \
           f'{spat_sec("単勝オッズ")}<table>{SPAT_TH}{spat_tan_rows(2)}</table>{SPAT_FT}</div>'


# 第4.277版（まさちゃん 12/08 18:20「レース読み込みで900m代の場合、mを読み込めないことがある 原因を明確にして改善して！」）：
#   q_spat_900＝n_spat_top の 形で、距離が 3けた（ダート900m）・川崎 2R・天候：晴 馬場状態：良・12頭（レース名・馬の 名前は 架空）
def page_q_900():
    tabs = ''.join(f'<span class="tb{" on" if r == 2 else ""}">{r}R</span>' for r in range(1, 5))
    kinds = ''.join(f'<span>{k}</span>' for k in ['単勝', '複勝', '枠複', '枠単', '馬複', '馬単', 'ワイド', '三連複', '三連単'])
    return f'<div class="n">{spat_head("15:02")}<div class="nav"><span class="pill">川崎<s>⌄</s></span>{tabs}</div>' \
           f'<div class="hd"><span class="big">2R</span><span class="tx"><span>2026年12月8日(火)</span><b>テンゲル特別 C3(一)</b><span>発走予定時刻：15:10　ダート900m　12頭</span><span class="red">締切8分前</span></span></div>' \
           f'<div class="wx"><span>天候：晴　馬場状態：良</span><span class="bt"><span>LIVE</span><span>更新</span></span></div>' \
           f'<div class="menu"><span>出走表</span><span class="on">オッズ</span><span>投票</span><span>結果/払戻</span></div>' \
           f'<div class="tabs"><span class="on">人気順</span><span>オッズ詳細</span><span>オッズ検索</span></div><div class="kinds">{kinds}</div>' \
           f'{spat_sec("単勝オッズ")}<table>{SPAT_TH}{spat_tan_rows(2)}</table>{SPAT_FT}</div>'


# 第4.269版（まさちゃん 12/06 14:52「このレース10Rじゃなくて、1Rになってしまう原因明確にして改善して！」：中央の 出馬表・オッズの 画面で 10R が 1R に なった）：その 形の 架空の 画面
#   （レース名・馬の 名前は 架空。開催場は ほかの 見本と 同じ 東京）
#   o_win＝出馬表：1R〜12R の 切りかえ（10R が 暗い 札）・見出し「（斜めの ロゴ）① 10R テンゲルステークス」
#   o_odds＝オッズ：上に 7R〜12R の 切りかえ（10R が 暗い 札）・券種の 札・見出し「5回東京8日 10R　14:38現在オッズ」／o_odds_x＝見出しに R が ない（切りかえの 札 だけ）
def page_q(hdr_r=True):
    hs = sorted(HORSES, key=lambda x: x[2])
    rows = ''.join(f'<div class="row"><div>{i + 1}</div><div>{n}</div><div class="nm">{nm}</div><div class="{"red" if t < 10 else ""}">{t}</div><div>{f.replace("-", " - ")}</div></div>' for i, (n, nm, t, f) in enumerate(hs))
    rt = ''.join(f'<span class="{"on" if k == 10 else ""}">{k}R</span>' for k in range(7, 13))
    k1 = ''.join(f'<span class="{"on" if k == 0 else ""}">{t}</span>' for k, t in enumerate(['単勝・複勝', '枠連', '馬連']))
    k2 = ''.join(f'<span>{t}</span>' for t in ['ワイド', '馬単', '3連複', '3連単'])
    head = '5回東京8日 10R　14:38現在オッズ' if hdr_r else '5回東京8日　14:38現在オッズ'
    return f'<div class="j o"><div class="sb"><span>14:40</span><i>5G</i></div><div class="top"><span>←</span><span>オッズ</span></div><div class="rt">{rt}</div>' \
           f'<div class="kinds">{k1}</div><div class="kinds b">{k2}</div>' \
           f'<div class="kd"><small>2026年11月29日(日曜)</small><b>{head}</b></div><div class="rn"><b>テンゲルステークス</b><span>出馬表</span></div>' \
           f'<div class="buy"><span>買い方</span><span>人気順</span><b>移動</b></div>' \
           f'<div class="row h"><div>人気</div><div>馬番</div><div>馬名</div><div>単勝</div><div>複勝(3着払い)</div></div>{rows}' \
           f'<div class="nv"><span>ホーム</span><span>調教・レース</span><span>馬券購入</span><span>レースライブ</span><span>アプリ設定</span></div></div>'


PAGES = {'a_tanfuku_waku': page_a(), 'b_tanfuku_ninki': page_b(), 'c_sanrentan': page_c(), 'd_sanrentan_arrow': page_c(arrow=True, rank=False), 'e_soon': page_e(), 'f_tabs': page_f(),
         'g_card': page_g(), 'g_card_t': page_g('東京', 12, '3歳以上 1勝クラス', '(混合)[指定] 定量', 'コース 2400m 芝・左 発走16:01', '本賞金(万円):820、330、210、120、82'),
         'h_card': page_g('京都', 11, 'テンゲルステークス', '3歳以上 オープン (混合)(特指) 別定', 'コース 1600m 芝・右 発走15:35', '本賞金(万円):2300、920、580、350、230'),
         'i_card': page_g('東京', 2, '2歳 未勝利', '(混合)[指定] 馬齢', 'コース 1400m ダート・左 発走9:55', '本賞金(万円):560、220、140、84、56',
                          day=1, kd='2026年11月29日(日曜) 5回東京8日', clock='21:55', wx='天候:晴 ダート:稍重'),
         'j_odds': page_j(), 'j_odds_fin': page_j(clock='15:39', when='最終オッズ'), 'j_odds_a': page_j('android'), 'j_odds_pc': page_j('pc'),
         'k_card': page_g('東京', 7, '2歳 未勝利', '(混合)[指定] 馬齢', 'コース 1400m ダート・左 発走12:50', '本賞金(万円):560、220、140、84、56',
                          day=1, kd='2026年11月29日(日曜) 5回東京8日', clock='11:02', wx='天候:晴 ダート:良'),
         'o_win': page_g('東京', 10, '', '3歳以上 3勝クラス (混合)[指定] ハンデ', 'コース 1800m ダート・右 発走14:45', '本賞金(万円):1870、750、470、280、187',
                         day=1, kd='2026年11月29日(日曜) 5回東京8日', clock='14:39', wx='天候:曇 ダート:良', cls='o',
                         rn='<div class="rn w"><span><span class="w5l">WIN<em>5</em></span><b>①</b></span><b>10R</b><span>テンゲルステークス</span></div>'),
         'o_odds': page_q(), 'o_odds_x': page_q(False),
         'm_tri': page_m(), 'n_spat_top': page_n_top(), 'n_spat_tan': page_n_tan(), 'n_spat_tri': page_n_tri(), 'n_spat_trx': page_n_tri(trio=True), 'p_spat_cv': page_p_cv(), 'q_spat_900': page_q_900()}
VIEW = {'j_odds_a': (412, 915, 2.625), 'j_odds_pc': (1280, 800, 1)}      # 第4.247版：Android（412×915・2.625倍）・パソコン（1280×800・1倍）。ほかは iPhone（390×844・3倍）
ONLY = sys.argv[2:]      # 第4.227版：作る 画面を しぼる（python3 make_mock.py <出力フォルダ> e_soon）。前の 画面の 見本は 作り直さない
LEAF_JS = '''() => {
  const out = []; const H = document.documentElement.scrollHeight, W = document.documentElement.scrollWidth;
  const walk = n => { for (const c of n.childNodes) { if (c.nodeType === 3) { const t = c.textContent.trim(); if (!t) continue; const r = document.createRange(); r.selectNodeContents(c); const b = r.getBoundingClientRect();
      if (b.width > 0 && b.height > 0) out.push({ text: t, x: (b.left + scrollX) / W, y: (b.top + scrollY) / H, w: b.width / W, h: b.height / H }); } else walk(c); } };
  walk(document.body); return { lines: out, W, H };
}'''
with sync_playwright() as p:
    b = p.chromium.launch(); pgs = {}
    for name, body in PAGES.items():
        if ONLY and name not in ONLY: continue
        vw, vh, sc = VIEW.get(name, (W, H, 3))
        if (vw, vh, sc) not in pgs: pgs[(vw, vh, sc)] = b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=sc, locale='ja-JP').new_page()
        pg = pgs[(vw, vh, sc)]
        pg.set_content('<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">' + CSS + '</head><body>' + body + '</body></html>')
        pg.wait_for_timeout(300)
        d = pg.evaluate(LEAF_JS)
        json.dump(d, open(f'{OUT}/{name}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
        pg.screenshot(path=f'{OUT}/{name}.jpg', full_page=True, type='jpeg', quality=85)
        print(name, len(d['lines']), d['W'], d['H'], os.path.getsize(f'{OUT}/{name}.jpg') // 1024, 'KB')
    b.close()
