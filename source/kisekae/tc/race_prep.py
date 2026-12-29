# トレーニングセンターの レース・トレーニング・脚質ボードの 絵と 動画と 音を アプリ用に 作る（第4.323版）
#   まさちゃん 2026/12/29 08:23「トレーニングセンターの馬のレース機能を追加して！ 一個目のファイルが、レースのアプリね！これをトレーニングセンターに入れてほしい！
#     2個目のファイルは、全5種類のトレーニングトークンを行う時に流れる演出が入ったファイル。一枚目が脚質ステータスボード・二枚目が脚質ステータスボードのイメージ配置図・
#     三枚目がトレーニングのアイコン・四枚目が出走アイコン・五枚目が出走するか選ぶ画面のデザイン・六枚目が出走チケットのデザイン・七枚目がトレーニングと出走テロップの配置図」
#   python3 kisekae/tc/race_prep.py <材料の フォルダ> [ios/tc_assets] [art,race,train,video で えらぶ]
#   第4.324版（まさちゃん 2026/12/30 05:15「テンゲルのトレーニングセンターのレースアプリ変更点があるからzipから読み取って最新のバージョンにして！」）：新しい zip の ぶんは うしろに 2 を つける：race2,sound2,train2,video2
#     　　　 rc_course2.mp4・rc_cuts2.webp・rc_line2.webp・rc_b000〜054.webp（動画が 使えない ときの 絵）・rc_cheer.webp（応援の カットイン）・rc_snd_*（音：まさちゃんの ファイルの まま）・
#     　　　 tc_train2_<色>.mp4・tc_se_train2_<色>.m4a（森の トレーニング）。前の ものは 置いて おく（アプリには 新しい 方だけ 入る：assets_dir.py の superseded）
#     材料の フォルダ：board.png（1枚目）・icon.png（3枚目）・btn.png（4枚目）・dialog.png（5枚目：画面の 写真 853×1844）・ticket.png（6枚目）・
#       race/（TENGER_Race の web/ の 中身）・train/（01_茶色 … 05_ぶち柄 の mp4）
#   できる もの（ios/tc_assets）：
#     絵　　 tc_fit_board.webp（脚質ボード）・tc_icon_train.webp（トレーニングの 丸）・tc_race_btn.webp（レースへ 出走する）・tc_race_ticket.webp（出走チケット）・
#     　　　 tc_race_dlg.webp（出走確認の 紙：チケット・枚数の 字・ボタンを 消した もの）・tc_race_go.webp・tc_race_no.webp（2つの ボタン）
#     レース rc_*.webp（枠番抽選の 馬の 4色 rc_draw_<色>.webp も）・rc_*.bin・rc_course.mp4（競馬場の 動画：60コマ／秒。38秒 から あとは 表彰台の 絵の 下に かくれるので 止め絵）
#     動画　 tc_train_<色>.mp4（音なし）・tc_se_train_<色>.m4a（その 動画の 音：アプリは 音の スイッチに 合わせて 別に 鳴らす）
#   ・もとの 絵・動画は 読む だけ（まさちゃんの もの：リポジトリに 入れない）。できた ものも リポジトリに 入れない（ios/tc_assets/ は .gitignore）
#   ・**上書きしない**：同じ 名前の ファイルが もう あって 中身が ちがう ときは 止まる（かえる ときは 新しい 名前に して、アプリの 名前も かえる）
import base64, io, os, subprocess, sys
import cv2
import numpy as np
from PIL import Image

Q = 90
COLORS = (('brown', '01_'), ('black', '02_'), ('white', '03_'), ('hada', '04_'), ('madara', '05_'))      # tc_app.js の COLORS の 名前 → 動画の はじめの 番号


def put(out, name, data):
    dst = os.path.join(out, name)
    if os.path.exists(dst):
        if open(dst, 'rb').read() == data:
            print(f'  同じ ものが もう ある：{name}'); return
        raise SystemExit(f'もう ある ファイルと 中身が ちがう（上書きしない）：{dst}')
    with open(dst, 'xb') as fh:
        fh.write(data)
    print(f'  {name}：{len(data):,}B')


def webp(im, q=Q, **k):
    buf = io.BytesIO(); im.save(buf, 'WEBP', quality=q, method=6, alpha_quality=100, **k); return buf.getvalue()


def small(im, w):
    """すき通しを かけた 色で 小さく する（ふちに 外の 色が まざらない）"""
    im = im.convert('RGBA'); h = int(round(im.size[1] * w / im.size[0])); p = np.asarray(im).astype(np.float32); al = p[..., 3:4] / 255
    pm = np.dstack([p[..., :3] * al, p[..., 3]]); ch = [np.asarray(Image.fromarray(pm[..., i]).resize((w, h), Image.LANCZOS)) for i in range(4)]
    a = np.clip(ch[3], 0, 255); rgb = np.dstack(ch[:3]) / np.maximum(a[..., None] / 255, 1e-3)
    o = np.dstack([np.clip(rgb + .5, 0, 255), a + .5]).astype(np.uint8); o[o[..., 3] == 0] = 0
    return Image.fromarray(o, 'RGBA')


def box(im, th=8, pad=2):
    a = np.asarray(im)[..., 3]; ys, xs = np.nonzero(a > th)
    return (max(int(xs.min()) - pad, 0), max(int(ys.min()) - pad, 0), min(int(xs.max()) + 1 + pad, im.size[0]), min(int(ys.max()) + 1 + pad, im.size[1]))


def poly_mask(size, pts, ss=8):
    """角ばった 形の すき通し（ふちは なめらか）"""
    w, h = size; m = np.zeros((h * ss, w * ss), np.uint8); cv2.fillPoly(m, [np.round(np.array(pts, float) * ss).astype(np.int32)], 255)
    return cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA)


# ---------- 5枚目（出走するか 選ぶ 画面）から 紙と ボタンを 切り出す ----------
# 画面の 写真 853×1844 の 中の 角（測った もの）
PANEL = [(49, 753), (49, 1298), (107, 1355.5), (744.5, 1355.5), (802.5, 1298), (802.5, 752.5), (745, 697.5), (675, 697.5), (648.5, 674), (201, 674), (178, 697.5), (107, 697.5)]
GO = [(128, 1117), (128, 1174.5), (168.5, 1214), (684, 1214), (724.5, 1174.5), (724.5, 1117), (682, 1074), (170.5, 1074)]
NO = [(212, 1255), (212, 1289), (240, 1317), (612, 1317), (640.5, 1289), (640.5, 1255), (613.5, 1230.5), (238.5, 1230.5)]
TICKET = (119, 786, 733, 1003)      # チケットの 絵（影も）
NUM = (236, 1012, 624, 1064)        # 「所持枚数 2枚 → 1枚」の 字
UP = 1.5


def dialog(src):
    im = cv2.imread(src); assert im is not None and im.shape[:2] == (1844, 853), im.shape if im is not None else src
    f = im.astype(np.float32); H, W = im.shape[:2]
    # 紙の 地（何も のって いない 所）だけで 色の うつり変わりを 合わせて、チケット・字・ボタンの 下を 紙に もどす
    X0, Y0, X1, Y1 = 104, 772, 750, 1326; yy, xx = np.mgrid[Y0:Y1, X0:X1].astype(np.float32)
    hole = np.zeros((H, W), bool)
    for x0, y0, x1, y1 in (TICKET, NUM, (118, 1064, 736, 1228), (202, 1221, 652, 1330)):
        hole[y0 - 6:y1 + 8, x0 - 6:x1 + 8] = True
    free = ~hole[Y0:Y1, X0:X1]; g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32); bl = cv2.GaussianBlur(g, (0, 0), 6)[Y0:Y1, X0:X1]
    free &= np.abs(g[Y0:Y1, X0:X1] - bl) < 9      # 角の 折り目の 線は 使わない
    u, v = (xx - (X0 + X1) / 2) / 323, (yy - (Y0 + Y1) / 2) / 277
    B = np.stack([np.ones_like(u), u, v, u * u, u * v, v * v, u ** 3, u * u * v, u * v * v, v ** 3], -1)
    out = f.copy(); roi = f[Y0:Y1, X0:X1]; base = np.zeros_like(roi)
    for c in range(3):
        k, *_ = np.linalg.lstsq(B[free], roi[..., c][free], rcond=None); base[..., c] = B @ k
    # 紙の ざらざら：何も ない 所の こまかい もようと 同じ 細かさの もようを 作る（でたらめな 点に もようを かさねる ＝ くり返しが 見えない）
    tx = f[1012:1060, 638:712]; tx = tx - cv2.GaussianBlur(tx, (0, 0), 5); tx = tx * (np.hanning(tx.shape[0])[:, None] * np.hanning(tx.shape[1]))[..., None]
    nz = np.random.default_rng(7).standard_normal((Y1 - Y0, X1 - X0)).astype(np.float32); sp = np.stack([cv2.filter2D(nz, -1, tx[..., c].astype(np.float32)) for c in range(3)], -1)
    sp *= (f[1012:1060, 638:712] - cv2.GaussianBlur(f[1012:1060, 638:712], (0, 0), 5)).std() / max(float(sp.std()), 1e-6); paper = base + np.clip(sp, -8, 8)
    # 穴の ふちは 12画素で なめらかに つなぐ
    hm = hole[Y0:Y1, X0:X1].astype(np.uint8); d = cv2.distanceTransform(1 - hm, cv2.DIST_L2, 5); a = np.clip(1 - d / 12, 0, 1)[..., None]; a = a * a * (3 - 2 * a)
    out[Y0:Y1, X0:X1] = roi * (1 - a) + paper * a

    def cut(a_, pts, pad=3):
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]; x0, y0, x1, y1 = int(min(xs)) - pad, int(min(ys)) - pad, int(np.ceil(max(xs))) + pad + 1, int(np.ceil(max(ys))) + pad + 1
        q = np.clip(a_[y0:y1, x0:x1], 0, 255).astype(np.uint8); w, h = int(round((x1 - x0) * UP)), int(round((y1 - y0) * UP))
        big = cv2.resize(q, (w, h), interpolation=cv2.INTER_LANCZOS4).astype(np.float32); big = np.clip(big + 0.6 * (big - cv2.GaussianBlur(big, (0, 0), 1.2)), 0, 255)
        m = poly_mask((w, h), [((x - x0) * UP, (y - y0) * UP) for x, y in pts]); rgb = big[..., ::-1]
        return Image.fromarray(np.dstack([rgb, m]).astype(np.uint8), 'RGBA'), (x0, y0, x1, y1)
    P = cut(out, PANEL); G = cut(f, GO); N = cut(f, NO)
    return P, G, N


def art(src, out):
    print('■ 絵')
    b = Image.open(os.path.join(src, 'board.png')).convert('RGBA'); b = b.crop(box(b)); print('  ボード', b.size)
    put(out, 'tc_fit_board.webp', webp(small(b, 940)))
    i = Image.open(os.path.join(src, 'icon.png')).convert('RGBA'); i = i.crop(box(i, 40)); put(out, 'tc_icon_train.webp', webp(small(i, 420)))
    n = Image.open(os.path.join(src, 'btn.png')).convert('RGBA'); n = n.crop(box(n)); print('  出走', n.size); put(out, 'tc_race_btn.webp', webp(small(n, 960)))
    t = np.asarray(Image.open(os.path.join(src, 'ticket.png')).convert('RGBA')).copy(); a = np.clip((t[..., 3].astype(np.float32) - 205) / 38, 0, 1); a = a * a * (3 - 2 * a); t[..., 3] = (a * 255 + .5).astype(np.uint8)
    t = Image.fromarray(t, 'RGBA'); t = t.crop(box(t)); print('  チケット', t.size); put(out, 'tc_race_ticket.webp', webp(small(t, 1040)))
    (p, pb), (g, gb), (no, nb) = dialog(os.path.join(src, 'dialog.png'))
    print('  紙', p.size, pb, '・赤', g.size, gb, '・緑', no.size, nb)
    put(out, 'tc_race_dlg.webp', webp(p)); put(out, 'tc_race_go.webp', webp(g)); put(out, 'tc_race_no.webp', webp(no))


# ---------- 枠番抽選の 絵の 馬を 5色に（まさちゃん 08:33「6.は馬が切り替わるたびに、合わせて入れ替わっていく」）----------
#   もとの 絵（origami-draw.webp：1254×1254）の 馬は 茶色。ほかの 4色は、馬の 所だけを ぬり直した 絵（rc_draw_<色>.webp：DRAW_BOX の 所だけ・まわりは すき通し）を 上に 重ねる。
#   折り目・紙の もよう・光の 当たり方は もとの 絵の まま（明るさ → 色 の 表 RAMP で 色だけ かえる）。色は レースの 3D の 馬（coat1〜4）と トレーニングの 動画の 馬に 合わせた
def horse_mask(im):
    """抽選の 絵（1254×1254・BGR）から 馬だけの 形：sil（馬）・kind（1 体・2 たてがみと しっぽ・3 ひづめ・4 目と 鼻の 穴・5 ひたいの 白）"""
    H,W=im.shape[:2]; hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); h,s,v=[hsv[...,i].astype(int) for i in range(3)]
    out=np.array([(610,378),(640,405),(676,384),(682,430),(700,500),(716,585),(680,622),(640,592),(590,560),(565,640),(548,700),(545,742),(612,772),(616,822),(560,905),(560,950),(490,995),(462,930),(498,898),(530,838),(543,805),(480,800),(455,900),(452,960),(446,1040),(500,1105),(488,1118),(410,1116),(385,1045),(388,900),(405,790),(330,790),(285,775),(262,900),(258,960),(276,1040),(330,1090),(318,1102),(245,1100),(222,1030),(190,900),(205,800),(212,790),(180,860),(168,900),(160,960),(146,1030),(186,1108),(170,1118),(100,1116),(84,1045),(105,960),(108,880),(118,860),(72,1052),(56,1040),(28,900),(30,705),(95,605),(190,590),(215,578),(300,590),(312,590),(350,540),(440,480),(500,432),(580,412)],np.int32)
    poly=np.zeros((H,W),np.uint8); cv2.fillPoly(poly,[out],1)
    fg=((h>=4)&(h<=17)&(s>135)&(v>70)|((h<=8)|(h>=170))&(s>50)&(s<170)&(v<125)&(v>25)|(v<75)&(s<110))&(poly>0)
    m=np.where(poly>0,cv2.GC_PR_BGD,cv2.GC_BGD).astype(np.uint8); m[fg]=cv2.GC_PR_FGD; m[cv2.erode(fg.astype(np.uint8),np.ones((9,9),np.uint8))>0]=cv2.GC_FGD
    cv2.setRNGSeed(1); cv2.grabCut(im,m,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
    sil=((m==1)|(m==3)).astype(np.uint8); n,lab,st,_=cv2.connectedComponentsWithStats(sil); sil=(lab==1+np.argmax(st[1:,4])).astype(np.uint8)
    blaze=np.zeros((H,W),np.uint8); n,lab,st,_=cv2.connectedComponentsWithStats(1-sil)
    for i in range(1,n):
        if st[i,4]<3000 and lab[475,650]==i: blaze[lab==i]=1; sil[lab==i]=1
        elif st[i,4]<400: sil[lab==i]=1
    lb=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32); yy=np.arange(H)[:,None]
    # 芝の 前の 足と しっぽ：紙の 明るい ふち・暗い 折り目が ぬけて いる 所を 足す（芝の 緑で ない・柵の 白で ない 画素）
    add=(poly>0)&(lb[...,1]-128>-7)&((lb[...,2]-128>9)|(lb[...,0]<92))&(yy>640)&(yy<1000)&~((np.arange(W)[None]<48)&(yy>900))
    for _ in range(7): sil=(sil|(cv2.dilate(sil,np.ones((3,3),np.uint8))&add.astype(np.uint8)))
    # しっぽの 上〜背中〜たてがみ〜顔〜首の 前〜上げた 前足（うしろが スタンド・花・柵：色では 分けられない）は 手で なぞった 線
    ss=4; big=np.zeros((H*ss,W*ss),np.uint8); full=OUTL+[(520,792),(440,740),(300,700),(120,760),(60,830),(31,830)]
    cv2.fillPoly(big,[np.round(np.array(full,float)*ss).astype(np.int32)],255); big=cv2.dilate(big,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))); ins=cv2.resize(big,(W,H),interpolation=cv2.INTER_AREA)/255.
    ln=np.zeros((H,W),np.uint8); cv2.polylines(ln,[np.round(np.array(OUTL,float)).astype(np.int32)],False,1,1); near=cv2.distanceTransform(1-ln,cv2.DIST_L2,5)<11; near&=~((yy>806)&(np.arange(W)[None]>560))&~((yy>786)&(np.arange(W)[None]<90))
    sil=np.where(near,ins>.5,sil>0).astype(np.uint8)
    big[:]=0; cv2.fillPoly(big,[np.round(np.array(TIP,float)*ss).astype(np.int32)],255); ti=cv2.resize(big,(W,H),interpolation=cv2.INTER_AREA)/255.; xx=np.arange(W)[None]; tz=(yy>=964)&(yy<1050)&(xx>=36)&(xx<=92)      # しっぽの 先（赤い 敷物の 上）
    ins=np.where(tz,ti,ins); near|=tz; sil=np.where(tz,ti>.5,sil>0).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(1-sil)
    for i in range(1,n):
        if st[i,4]<60: sil[lab==i]=1
    n,lab,st,_=cv2.connectedComponentsWithStats(sil); sil=(lab==1+np.argmax(st[1:,4])).astype(np.uint8); blaze&=sil; edge=np.where(near,ins,-1.)
    # 顔の 白い 所は ふちの 1〜2画素も
    b=cv2.cvtColor(im,cv2.COLOR_BGR2LAB)[...,2].astype(np.float32)-128; bs=cv2.GaussianBlur(b,(0,0),1.6)
    kind=np.where(sil>0,1,0).astype(np.uint8); rest=((sil>0)&(bs<=24)).astype(np.uint8); n,lab,st,cen=cv2.connectedComponentsWithStats(rest)
    for i in range(1,n):
        q=lab==i; cx,cy=cen[i]
        if st[i,4]>8000: kind[q]=2
        elif cy>1040 and st[i,4]>300 or (470<cx<560 and 900<cy<1000 and st[i,4]>300): kind[q]=3
        elif 590<cx<640 and 470<cy<520 and st[i,4]>100 or (655<cx<700 and 560<cy<620): kind[q]=4
    kind[blaze>0]=5
    mn=cv2.morphologyEx((kind==2).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); kind[(mn>0)&(kind==1)&(bs<40)]=2; kind[(kind==1)&(np.arange(W)[None]<92)&(yy>700)&(yy<1050)]=2
    hf=cv2.dilate((kind==3).astype(np.uint8),np.ones((5,5),np.uint8)); L=lb[...,0]/255; kind[(hf>0)&(kind==1)&(bs<30)]=3
    return sil,kind,edge
OUTL=[(34.1,790),(37,750),(38.4,720),(37,714.7),(38,712.1),(42,700),(59.1,668.6),(69.1,650),(79.9,633.6),(96,613.1),(99.1,612.9),(120,609),(160,599.1),(192.9,595.1),(211.4,584.1),(213.4,584.1),(240,589.9),(270,595.6),(311.5,602.3),
 (343.3,567.2),(340,565.5),(340.3,564),(393.3,523.9),(394.4,523),(396.7,506.2),(397.8,505.3),(447.2,486.1),(447.8,485.3),(450,465.2),(450.4,464.1),(471.7,455.6),(498,445.5),(500.8,444),(505,439.4),(508.5,433.2),(510.2,430.3),(560,423.3),(587.4,420.9),
 (590,416.7),(600.3,399.7),(609.4,390),(614.4,381.9),(615.9,381.9),(617.2,386.1),(620.6,398.9),(623.6,413.9),(624.1,422.8),(624,429.4),(625,429.7),(625.6,428.3),(628.6,423.9),(640,413.3),(659.4,396.7),(668.3,388.9),(670.6,388.9),(671.4,390.6),(670.6,408.3),(666.7,433.9),(663.9,440),(656.7,452.2),
 (660.6,457.2),(671.7,467.8),(677.2,475),(678.1,481.7),(679.4,497.2),(680.6,506.1),(683,517),(685,525),(688.5,535),(692.5,545),(698.5,560),(705.5,572),(709.5,579.5),(709.8,583),(705,594),(699,603),(694.5,611),(681,612.2),(670,612.5),(659,610.5),(657,609),(650,597),(646,590.5),(643.5,586.5),(636,580),(625,570),(612,558.5),(604,551.5),(591,549.8),
 (590.5,551),(582.5,570),(575,588.5),(569.4,601),(564.4,612.5),(558.8,626),(556.3,632.5),(552.5,645),(550.6,651),(548.1,668.8),(545.9,687.5),(545.6,698.8),(544.4,702.5),(540.6,715.6),(535,735),(531.6,744.6),(550,751.6),(570,760.6),(586.7,767.2),(593.9,770.6),(596.7,773.9),(601.1,788.3),(609.4,816.7)]      # 絵の 画素の 所（左上の 画素の まん中＝0,0 では なく 角）
TIP=[(45.6,956),(49,980),(54.5,1005),(60,1028),(64.4,1045.6),(65.8,1045.6),(69,1030),(75.6,1006.5),(78,997),(80,989),(88.4,956)]
RAMP={  # 明るさ → 色（RGB）。まさちゃんの レースの 3D（track/coat1〜4）と トレーニングの 動画の 馬の 色に 合わせた
 'black':dict(body=[(0,(14,14,24)),(.25,(26,26,40)),(.5,(50,49,68)),(.66,(68,67,90)),(.8,(98,97,124)),(1,(150,150,180))],mane=[(0,(4,4,9)),(.15,(13,13,22)),(.35,(27,28,44)),(.55,(56,58,84)),(.8,(104,107,140)),(1,(150,152,186))]),
 'white':dict(body=[(0,(92,94,120)),(.25,(146,150,178)),(.5,(208,212,228)),(.62,(231,234,245)),(.78,(250,251,255)),(1,(255,255,255))],mane=[(0,(70,72,98)),(.12,(112,116,144)),(.3,(168,173,199)),(.45,(203,208,228)),(.65,(238,241,251)),(1,(255,255,255))]),
 'hada':dict(body=[(0,(84,50,26)),(.25,(152,102,62)),(.5,(218,166,116)),(.62,(238,194,146)),(.78,(254,222,182)),(1,(255,242,218))],mane=[(0,(104,76,44)),(.1,(158,126,82)),(.2,(206,178,130)),(.32,(238,216,168)),(.46,(250,236,198)),(.65,(255,248,222)),(1,(255,253,238))]),
}
def ramp(L,R):
    x=[p for p,_ in R]; return np.dstack([np.interp(L,x,[c[i] for _,c in R]) for i in range(3)])
def patches(shape):
    """まだら：オレンジの まま のこす 所（頭・おしり・うしろ足の 上）。ふちは ぎざぎざ"""
    H,W=shape; m=np.zeros((H,W),np.uint8)
    for p in ([(560,372),(720,372),(730,640),(640,625),(590,560),(566,520),(566,440)],                                  # 頭
              [(110,690),(130,640),(205,585),(262,590),(286,626),(268,660),(296,700),(270,742),(236,752),(222,800),(196,862),(160,900),(140,900),(146,800),(118,750)],      # おしり・うしろ足
              [(345,604),(392,606),(404,640),(376,676),(388,704),(352,716),(332,680),(318,650)],                          # せなか〜おなか
              [(212,800),(250,770),(286,778),(272,830),(244,850),(214,840)]):
        cv2.fillPoly(m,[np.array(p,np.int32)],1)
    d=cv2.distanceTransform(m,cv2.DIST_L2,5)-cv2.distanceTransform(1-m,cv2.DIST_L2,5); r=np.random.default_rng(5); n=np.zeros((H,W),np.float32)
    for sg,k in ((22,1.0),(9,.62),(3.6,.36),(1.5,.16)): q=cv2.GaussianBlur(r.standard_normal((H,W)).astype(np.float32),(0,0),sg); n+=q/q.std()*k
    return np.clip((d+n*9)/1.6+.5,0,1)
def recolor(im,sil,kind,name,edge=None):
    I=im[...,::-1].astype(np.float32); lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32); L=lab[...,0]/255
    out=I.copy(); body=(kind==1); mane=(kind==2)
    if name=='madara':
        w=ramp(L,RAMP['white']['body']); k=patches(sil.shape); k=k[...,None]; out=np.where(body[...,None],I*k+w*(1-k),I)
    else:
        R=RAMP[name]; out=np.where(body[...,None],ramp(L,R['body']),out); out=np.where(mane[...,None],ramp(L,R['mane']),out)
        if name=='black':
            z=(kind==5)[...,None]; out=np.where(z,ramp(L*.62,R['body']),out)      # 黒い 馬は ひたいの 白い 所も 黒（トレーニングの 動画の 馬と 同じ）
        if name=='white': out=np.where((kind==5)[...,None],ramp(L,R['body']),out)
    # ふち：まわりの 色と まざって いる 画素は、まざり方（a）を 計って 新しい 色で まぜ直す（オレンジの ふちが のこらない）
    k3=np.ones((3,3),np.uint8); inn=cv2.erode(sil,k3,iterations=2).astype(np.float32); ext=(1-cv2.dilate(sil,k3,iterations=2)).astype(np.float32); band=(cv2.dilate(sil,k3,iterations=2)>0)&(cv2.erode(sil,k3,iterations=1)==0)
    def nb(a,m,sg=2.2): return cv2.GaussianBlur(a*m[...,None],(0,0),sg)/np.maximum(cv2.GaussianBlur(m,(0,0),sg),1e-4)[...,None]
    F,B,Fn=nb(I,inn),nb(I,ext),nb(out.astype(np.float32),inn); d=F-B; al=np.clip(((I-B)*d).sum(-1)/np.maximum((d*d).sum(-1),1),0,1); al=al*al*(3-2*al)
    if edge is not None: al=np.where(edge>=0,edge,al); band=np.where(edge>=0,(edge>.004)&(edge<.996),band)
    mix=Fn*al[...,None]+B*(1-al[...,None]); out=np.where(band[...,None],mix,out)
    return np.clip(out,0,255).astype(np.uint8),(cv2.dilate(sil,k3,iterations=3))


DRAW_BOX = (16, 368, 724, 1124)      # 馬の 所（左・上・右・下）：アプリの 見た目（race.css の #artCoat）も この 数


def draw_coats(src, out):
    print('■ 枠番抽選の 馬（4色）'); im = cv2.cvtColor(np.asarray(Image.open(os.path.join(src, 'race', 'origami-draw.webp')).convert('RGB')), cv2.COLOR_RGB2BGR); assert im.shape == (1254, 1254, 3), im.shape
    sil, kind, edge = horse_mask(im); x0, y0, x1, y1 = DRAW_BOX
    for n in ('black', 'white', 'hada', 'madara'):
        o, m = recolor(im, sil, kind, n, edge); a = cv2.GaussianBlur(cv2.dilate(m, np.ones((5, 5), np.uint8)).astype(np.float32) * 255, (0, 0), 1.2)
        q = np.dstack([o, np.clip(a, 0, 255).astype(np.uint8)])[y0:y1, x0:x1].copy(); q[q[..., 3] == 0] = 0; put(out, f'rc_draw_{n}.webp', webp(Image.fromarray(q, 'RGBA'), 90))


# ---------- レース ----------
def race(src, out):
    print('■ レースの 絵と 形'); R = os.path.join(src, 'race')
    # 形（まさちゃんの 3D：字の 中に 入って いる）を もとの 形（.bin）で 取り出す
    cmd = ("const fs = require('fs'), vm = require('vm'); const c = vm.createContext({ atob, Uint8Array, ArrayBuffer, Object, Error }); vm.runInContext(fs.readFileSync(process.argv[1], 'utf8') + ';globalThis.__M = tengerModel;', c);"
           "process.stdout.write(Buffer.from(c.__M(process.argv[2] + '.bin')).toString('base64'));")
    for nm in ('track/stage5', 'track/bend', 'backup/outfit'):      # outfit＝騎手と 装備の 絵（ゲートの 前と 直線で つかう）
        put(out, f'rc_{os.path.basename(nm)}.bin', base64.b64decode(subprocess.run(['node', '-e', cmd, os.path.join(R, 'track', 'model-data.js'), nm], capture_output=True, text=True, check=True).stdout))
    keep = {'origami-draw.webp': 'rc_draw.webp', 'course/cuts.webp': 'rc_cuts.webp', 'course/doors.webp': 'rc_doors.webp', 'course/intro.webp': 'rc_intro.webp', 'course/line.webp': 'rc_line.webp',
            'course/origami-stage.webp': 'rc_stage.webp', 'course/paddock.webp': 'rc_paddock.webp'}
    for a, b in keep.items():
        put(out, b, open(os.path.join(R, a), 'rb').read())      # まさちゃんの ファイルの まま
    for k in range(5):
        put(out, f'rc_field{k}.webp', open(os.path.join(R, 'backup', f'field{k}.webp'), 'rb').read())
        put(out, f'rc_victor{k}.webp', webp(Image.open(os.path.join(R, 'backup', f'victor{k}.webp')).convert('RGBA'), 62))      # 3D が 使えない ときだけ 出る 絵：少し 軽く
        put(out, f'rc_coat{k}.webp', webp(Image.open(os.path.join(R, 'track', f'coat{k}.jpg')).convert('RGB'), 88))
    put(out, 'rc_shade.webp', webp(Image.open(os.path.join(R, 'track', 'shade.jpg')).convert('RGB'), 88))
    fs = sorted(os.listdir(os.path.join(R, 'course', 'fallback'))); assert len(fs) == 55, len(fs)
    for f in fs:
        put(out, 'rc_f' + f, open(os.path.join(R, 'course', 'fallback', f), 'rb').read())


def ff(*a):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)


BT = ['-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:v', '+bitexact']


def video(src, out, tmp, no=''):
    print('■ 競馬場の 動画（15分 くらい）'); t = os.path.join(tmp, f'rc_course{no}.mp4')
    if not os.path.exists(t):
        # 38秒 から あとは 表彰台の 絵の 下に かくれて 見えない → 38.1秒の コマで 止める。場面が 切りかわる 時刻（4・8・20・28・30・38秒）に 大きい コマ
        ff('-i', os.path.join(src, 'race', 'course', 'fullhd.mp4'), '-an', '-vf', 'trim=0:38.1,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=11.9,format=yuv420p', '-r', '60',
           '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slower', '-crf', '30', '-g', '600', '-force_key_frames', '0,4,8,20,28,30,38', *BT, t + '.part.mp4')
        os.rename(t + '.part.mp4', t)
    put(out, f'rc_course{no}.mp4', open(t, 'rb').read())


def train(src, out, tmp, no=''):
    print('■ トレーニングの 動画と 音'); T = os.path.join(src, 'train')
    for c, pre in COLORS:
        f = [x for x in os.listdir(T) if x.startswith(pre) and x.endswith('.mp4')]; assert len(f) == 1, (c, f); f = os.path.join(T, f[0])
        v, a = os.path.join(tmp, f'tc_train{no}_{c}.mp4'), os.path.join(tmp, f'tc_se_train{no}_{c}.m4a')
        if not os.path.exists(v):
            ff('-i', f, '-an', '-vf', 'format=yuv420p', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'veryslow', '-crf', '29', '-g', '300', *BT, v + '.part.mp4'); os.rename(v + '.part.mp4', v)
        if not os.path.exists(a):
            ff('-i', f, '-vn', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', a + '.part.m4a'); os.rename(a + '.part.m4a', a)
        put(out, f'tc_train{no}_{c}.mp4', open(v, 'rb').read()); put(out, f'tc_se_train{no}_{c}.m4a', open(a, 'rb').read())


# ---------- 第4.324版：新しい zip（TENGER_Race_FarRail_Plus）の ぶん ----------
SOUNDS = ('draw.mp3', 'press.mp3', 'spin.mp3', 'reveal.mp3', 'crest.mp3', 'cheer.mp3', 'page.mp3', 'stand.mp3', 'field.mp3', 'fanfare.mp3', 'hooves.wav')


def race2(src, out):
    print('■ レースの 絵（第4.324版で かわった もの：まさちゃんの ファイルの まま）'); R = os.path.join(src, 'race')
    for a, b in {'course/cuts.webp': 'rc_cuts2.webp', 'course/line.webp': 'rc_line2.webp', 'cheer-strike.webp': 'rc_cheer.webp'}.items():
        put(out, b, open(os.path.join(R, a), 'rb').read())
    fs = sorted(os.listdir(os.path.join(R, 'course', 'fallback'))); assert len(fs) == 55, len(fs)
    for f in fs:
        put(out, 'rc_b' + f, open(os.path.join(R, 'course', 'fallback', f), 'rb').read())


def sound2(src, out):
    print('■ レースの 音（まさちゃんの ファイルの まま）')
    for f in SOUNDS:
        put(out, 'rc_snd_' + f, open(os.path.join(src, 'race', 'sound', f), 'rb').read())


def main():
    src = sys.argv[1]; root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(root, 'ios', 'tc_assets'); what = (sys.argv[3] if len(sys.argv) > 3 else 'art,race,train,video').split(',')
    tmp = os.path.join(src, 'tmp'); os.makedirs(tmp, exist_ok=True); assert os.path.isdir(out), out
    if 'art' in what: art(src, out)
    if 'race' in what: race(src, out); draw_coats(src, out)
    if 'train' in what: train(src, out, tmp)
    if 'video' in what: video(src, out, tmp)
    if 'race2' in what: race2(src, out)
    if 'sound2' in what: sound2(src, out)
    if 'train2' in what: train(src, out, tmp, '2')
    if 'video2' in what: video(src, out, tmp, '2')


if __name__ == '__main__':
    main()
