# App Storeの製品ページ（紹介ページ）・ポイント版（CM第7弾の内容）：App Store Connect に入れる文と答え
#   python3 store/listing7.py <出力フォルダ>  → listing7.json（掲載キットのページが読む）・掲載テキスト_ポイント版.txt（そのまま貼れる文）
# ポイント・サブスクは、アプリ（Fableで作る）ができてから、この文と画面が本物と同じか確かめて出す（審査 2.3・3.1）
# 作るたびに確かめる：文字数（Appleの上限）・キーワードのバイト数・出さない言葉（app_target.FORBIDDEN）・ほかの会社の名前
import importlib.util, json, os, sys
D = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('app_target', os.path.join(os.path.dirname(D), 'app_target.py')); AT = importlib.util.module_from_spec(spec); spec.loader.exec_module(AT)
LEGAL = json.load(open(os.path.join(os.path.dirname(D), 'legal', 'legal.json'), encoding='utf-8'))
WEB = LEGAL['web']
EULA = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/'   # Appleの標準の利用規約（自分の規約を作ったら差しかえる）

# ---- ポイントとApp内課金（まさちゃんの指定。第4.230版〈まさちゃん 2026/11/27 01:07〉から 値段は 税込で 持つ＝App Store の 日本の 値段・お客さんに 出る 値段） ----
GIFT = 8000     # 第4.261版（まさちゃん 2026/12/03 21:15「初回プレゼントは5000Pから8000Pに変更して！」）：5,000 → 8,000P
READ = 1000     # 1レースの 読み込み（points.js の COST.read・COST.w5：第4.230版 400 → 800P・第4.261版 800 → 1,000P）
USE = [('レースの判定（画像の読み取りから記録まで）', '1レース1,000P'), ('単勝5連勝', '1レースごとに1,000P'),
       ('Pカスタム：記録できる券種を増やす', '1つ500P'), ('自分だけのマザーデータを作る', '1つ23,000P'),
       ('おもちゃの解放（お世話チャレンジ・TENGERカードバトル）', '1つ3,000P'),
       ('着せ替え（壁紙）の解放', '1枚17,500〜22,500P'), ('結果ボードの解放', '1枚12,500〜17,500P'), ('トレーニングセンターのお世話トークン', '1個100P'),
       ('カードバトルのバトルコイン', '30枚5,000P〜1,200枚100,000P'),      # 第4.327版（points.js の COIN_PACKS）
       ('思い出フィギュア', '1体22,000P（幻の馬＆神様馬は36,000P）')]      # 第4.212版：アプリの 中の 値段と 同じ（points.js の COST・TOKEN_PACKS・kisekae/build_kisekae.py の PRICE・fig_app.js の PRICE）
PACKS = [  # 製品ID（前の まま：App Store Connect の ID は かえられない）・参照名・表示名・説明・ポイント・税込（第4.230版：400・800・1,600・3,200P）
    ('jp.tengel.app.points500', 'ポイント400', '400ポイント', 'レースの判定などに使える400P', 400, 180),
    ('jp.tengel.app.points1000', 'ポイント800', '800ポイント', 'レースの判定などに使える800P', 800, 350),
    ('jp.tengel.app.points2000', 'ポイント1600', '1,600ポイント', 'レースの判定などに使える1,600P', 1600, 700),
    ('jp.tengel.app.points4000', 'ポイント3200', '3,200ポイント', 'レースの判定などに使える3,200P', 3200, 1400),
    # 第4.294版（まさちゃん 2026/12/16 00:47「3200円で7800P 10500円 33000P を追加して！」）：新しい 製品ID（App Store Connect に 消耗型で 作る）
    ('jp.tengel.app.points7800', 'ポイント7800', '7,800ポイント', 'レースの判定などに使える7,800P', 7800, 3200),
    ('jp.tengel.app.points33000', 'ポイント33000', '33,000ポイント', 'レースの判定などに使える33,000P', 33000, 10500),
]
SUBS = [  # 製品ID（前の まま）・参照名・表示名・説明・毎月のポイント・うちボーナス・税込（1か月・自動更新。第4.230版：3,800・7,600・12,500P／1,250・1,950・3,200円）
    ('jp.tengel.app.sub2000', '月3800Pプラン', '月3,800Pプラン', '毎月3,800Pが届く（1か月・自動更新）', 3800, 0, 1250),
    ('jp.tengel.app.sub4400', '月7600Pプラン', '月7,600Pプラン', '毎月7,600Pが届く（1か月・自動更新）', 7600, 0, 1950),
    ('jp.tengel.app.sub9200', '月12500Pプラン', '月12,500Pプラン', '毎月12,500Pが届く（1か月・自動更新）', 12500, 0, 3200),
]
tax = lambda y: y                  # 第4.230版：値段は もう 税込（前は 税抜 × 1.1）
exc = lambda y: round(y / 1.1)     # 税抜の めやす（キットの 表 だけ）
yen = lambda y: f'{y:,}円'

NAME = 'テンゲル｜競馬予想・オッズ判定'
SUBTITLE = 'スクショで即判定。買い目と収支を記録'
# 第4.258版：前の 文（【初回ダウンロードで5000Pプレゼント】… 1着→2着の …）で App Store Connect に「無効な文字」と 言われた → 記号（【】・→）を 使わない 文に した
PROMO = ('初回ダウンロードで8000Pプレゼント！オッズ・距離・馬場のスクショを入れるだけで、レースを3つの層に判定。'
         '1着・2着のゾーンと馬番、3着まで一発で。単勝5連勝や収支の記録も、このアプリひとつで。')
PROMO_NG = '【】→'   # プロモーション用テキストに 入れない 記号
DESCRIPTION = f'''【スクショを入れるだけで、レースを判定！】
オッズ・距離・馬場のスクショを選ぶだけで、レースの「荒れやすさ」を3つの層（A層＝堅・B層＝警戒・C層＝穴）に判定。推奨の買い目ゾーン（1着→2着と3着）と馬番を一画面で見られる競馬の判定アプリです。自分で入れたデータ（マザーデータ）を使えば、そのデータでの参考的中率も出ます。

◆初回ダウンロードで{GIFT:,}Pプレゼント
はじめてアプリを入れた方に{GIFT:,}ポイントをプレゼント。すぐに{GIFT // READ}レース分の判定を試せます。

◆できること
・画像の読み取り：出馬表（距離・馬場・出走頭数）、単勝・複勝オッズ、3連単オッズ（人気順）のスクショを選ぶと、入力欄に自動で入ります。読み取りは端末の中で行い、画像はどこにも送りません
・3つの層に判定：3連単1位と単勝1位のオッズの比や馬場などから、決まったルールで判定
・推奨ゾーンと馬番：馬単の1着→2着のゾーン（人気・中穴・大穴・超大穴）と3連単の3着、あてはまる馬番
・参考的中率：自分で入れたデータ（マザーデータ）で、そのゾーンが実際に出た割合（アプリに入っているデータでは、%は出さずに推奨ゾーンだけを表示）
・買う馬を選ぶ：番号を押して、買う馬・買わない馬を切り替え
・買い目編集：区分ごとに、1着→2着と3着を自由に変更。マザーデータを使っているときは、その場でそのデータでの的中数を計算
・単勝5連勝：5つのレースを読み取るだけで、予算に合わせて組み立て。ゾーンは「自分で選ぶ」か「ランダム」
・収支の記録：券種ごとの購入額・回収額と、月ごと・年ごとの回収率
・マザーデータ：参考値のもとになる自分のデータ。結果を記録したレースがそのまま入るほか、アプリの表やExcelファイル（.xlsx）・CSVから、まとめて入れられます（一度に1,000レースまで・Excelの雛形つき）
・説明書つき：画面の写真つきの説明書を、アプリの中でいつでも読めます
・着せ替え：36のテーマ（色・字・絵・的中の演出）。ポイントで解放（壁紙パックの10テーマは買い切り・ウルトラパックの6テーマは買ったあとにポイントで解放・壁紙チケットで50%オフ）
・ウルトラパック（買い切り）：トレーニングセンターの射的抽選・TENGERカードバトルの新弾パック「五宝の覚醒」・新しい壁紙6種類と結果ボード6枚。購入特典つき（壁紙チケット・ポイント・バトルコイン増幅チケット）
・的中の演出と結果ボード：結果を記録すると、的中・デカ的中などの演出と、券種ごとの結果ボード。壁紙とおそろいの絵のボード（35枚）にも変えられます（ポイントや、買い切りの結果ボードカスタムなどで解放）
・レースの予約とお知らせ：買い目を予約すると、発走15分後に「結果を確認しよう！」のお知らせ
・ミッション・ログインボーナス：レースの記録や毎日のログインでポイントがもらえます
・TENGERカードバトル：コンピュータや、近くの友達のiPhoneと対戦するカードゲーム（ポイントで解放。バトルコインは遊んでもらえるほか、ポイントで買うこともできます。カードパックの出る確率はアプリの中に掲載。コンピュータに連勝するとポイントももらえます。友達との対戦・決戦調査はポイントなし）
・トレーニングセンター：馬のお世話でポイントが当たるチャンス（お世話トークンはポイントで購入・当たりの確率はアプリの中に掲載。お世話チャレンジはポイントで解放）
・思い出フィギュア：記録したレースを、ポイントで3Dのフィギュアにして飾れます

◆ポイントについて
''' + '\n'.join(f'・{a}：{b}' for a, b in USE) + '''
・Pカスタムで記録をふやせる券種：複勝・枠複・枠単・馬連・ワイド・3連複（はじめは単勝・馬単・3連単）
・購入したポイントに有効期限はありません。ポイントはお金に換えられません

◆ポイントの購入（価格は税込）
''' + '\n'.join(f'・{p[4]:,}P：{yen(tax(p[5]))}' for p in PACKS) + '''

◆サブスク（1か月・自動更新・価格は税込）
''' + '\n'.join(f'・{s[2]}：月額{yen(tax(s[6]))}' + (f'（うちボーナス{s[5]:,}P）' if s[5] else '') for s in SUBS) + '''
・サブスクで届いたポイントは、届いた日から30日間使えます（次の月のポイントが届いても、期限までは残ります）
・無料トライアルはありません
・ポイントはこの端末の中だけに保存されます。アプリを削除すると、ポイント・解放したもの・記録は消え、もどせません

◆自動更新のサブスクについて
・お支払い：購入を確定したときに、Apple Accountに請求されます
・自動更新：期間の終了日の24時間以上前に自動更新をオフにしない限り、自動で更新されます。更新の料金は、終了日の前24時間以内に請求されます
・確認と解約：「設定」→ 自分の名前 →「サブスクリプション」から、いつでも確認・解約できます。アプリを削除しても解約にはなりません
・期間の途中で解約しても、終了日まではそのまま使えます

◆ご利用にあたって
・本アプリは、過去のデータから傾向を分析して表示する道具です。参考的中率などは過去の実測で、これからの的中や利益を約束するものではありません
・馬券を買うかどうか、何を買うかは、ご自身の判断でお決めください。本アプリに馬券を買う機能はありません
・馬券は20歳になってから。20歳未満の方は、法律により馬券を購入できません
・競馬は無理のない範囲で楽しみましょう。のめり込みが心配なときは、ギャンブル依存症予防回復支援センター「サポートコール」0120-683-705（24時間・通話料無料）へ
・本アプリは個人が開発した非公式のアプリで、競馬の主催者・団体とは関係ありません
・レースの記録は直近の3年分を残します。3年たった記録は、30日前からお知らせしたうえで自動で消えます（思い出のレースは残ります）
・画面の写真は架空のレースの例です

◆プライバシー
記録・設定・マザーデータは、すべて端末の中に保存します。画像の読み取りも端末の中で行い、画像はどこにも送りません。新しい版・新しいデータ・正しい時刻の確認のために通信します。ネットのフレンドとTENGERカードバトルの通信対戦を使うときだけ、フレンドに見せる名前と近況（見せる項目に選んだ戦績など）・対戦のデータを、開発者のサーバー（Google Firebase・日本）に保存します。それ以外の記録や個人の情報は送りません。本名・メール・電話番号は使いません（ネットのフレンドをやめるとサーバーから消えます）。お支払いはAppleが処理し、開発者がカードなどの情報を受け取ることはありません。広告・アクセス解析はありません。

◆利用規約・プライバシーポリシー
利用規約：''' + EULA + '''
プライバシーポリシー：''' + WEB + '''privacy.html

◆対応OS
iOS 16以降のiPhone（iPadOS 16以降のiPadでも、iPhoneと同じ画面で使えます）'''
KEYWORDS = '3連単,三連単,万馬券,回収率,オッズ分析,データ分析,競馬アプリ,穴狙い,牧場,育成,馬,カードゲーム'   # 第4.258版：まさちゃんが 4つ 足した（牧場・育成・馬・カードゲーム）
SUPPORT_URL = WEB + 'support.html'
PRIVACY_URL = WEB + 'privacy.html'
COPYRIGHT = '2026 ' + (LEGAL.get('seller') or '（Apple Developerに登録した名前）')   # 第4.258版：販売者名（legal.json の seller）
# 第4.318版：審査 1.2（ユーザーが 作る 中身）に 合わせて「フレンドの決まり」への 同意・通報は 24時間 以内に 確かめて 消す／アカウントを 止める を 足した。
#   4,000 バイトに おさめる ため：「はじめる」・アプリの 警告・iOS の 視差効果を減らす・同じ Wi-Fi・アプリの更新の 文を 外した。「Reading a race」→「Judging a race」（判定の ポイント）
#   12/22 の 見直し（Apple の「App Review ヘルプ」2026年12月：試した 端末と iOS・外の サービス・国による 違いを 書く）：日本だけ・試した iPhone（XX は 出す人が 書きかえる）・外の サービス を 足して、
#   ボタンの 名前を 今の アプリと 同じ 字に した（「出る確率」「説明書を見る（当たりの確率）」）。着せ替えの 1行・記録の オフライン・対戦の 連勝の 文は 外した（ポイントが もらえる ことは Points の 段に ある）
# 第4.334版（2027/1/1）：判定の 後に 券種を 選ぶ 形に なったので、予約の 段と 見方の 1番に 足した（「Records are never sent.」は 長さの ため 外した：画像を 送らない ことは 2番に ある）
REVIEW_NOTES = '''This app analyzes horse-racing odds that the user enters (or reads on the device from their own screenshots) and shows suggested popularity "zones" for the chosen bet types, based on race statistics on the device. For adults (18+). Sold in Japan only; same features for everyone.
iPhone-only, portrait (iPad: compatibility mode). Tested on: iPhone XX (iOS XX).
External services: Google Firebase (optional online features), GitHub Pages (data file, support and legal pages). No ads, analytics or AI services.

No real-money gambling: no betting, no ticket purchase, no link to any betting service, no cash-out. Users only record their own results and spending. The first-launch notice: betting is 20+ in Japan, play responsibly, no tickets sold, no profit promised.

Points (in-app currency, never convertible to money):
- 8,000 on first launch. Judging a race: 1,000. Unlocks: bet types 500, data slots 23,000, themes 17,500-42,000, result boards 12,500-37,000, mini games 3,000 each, care tokens 100 each, 3D figures 22,000/36,000.
- Consumable IAPs and monthly auto-renewable subscriptions (Settings > ポイント). Purchased points never expire; subscription points last 30 days. No free trial. Missions, login bonuses and Card Battle streaks also give points.
- Points and unlocks stay on the device (lost on deletion).
- Non-consumables: ウルトラパック (4,400 yen: 射的抽選 game, card set, 6 themes, 6 boards, bonus), 壁紙パック and 結果ボードカスタム (1,500 yen each: 10 themes / 10 boards, one per 5 races read), お得パック (2,200 yen, both; shown only while the user owns neither). 「購入を復元」 restores them.

Reservations and results: after a judgment the user picks bet types and horses, then taps 「買い目を予約」. A local notification comes 15 minutes after the start time. Entering the result shows a short animation and board. Flashing (under 3 per second) can be turned off (Settings > 的中の演出).

Mini games (no real money):
- TENGER Card Battle (3,000-point unlock): vs the computer, a nearby friend (local network), or 通信対戦 (online via our server). Battle coins: from play, missions and the login bonus, or bought with points (30 for 5,000 to 1,200 for 100,000); never wagered or cashed out. Card packs cost coins; odds shown (「出る確率」). Online quick-match wins give random booster tickets (odds shown).
- Training Center: care for virtual horses with tokens bought with points; some cares give points or tickets by chance, odds shown before buying (「説明書を見る」). お世話チャレンジ needs a 3,000-point unlock. Grown horses run virtual races (6 free tickets, no wager; 1st: 5,000-20,000 points). 馬バトル (free, no limit): the same race vs. a nearby friend or online; an online quick-match win gives a 5-token ticket.
- 3D figures of saved races.

Optional online features (opt-in; anonymous sign-in; data stored in Japan; no real name, email or phone): ネットのフレンド (friend codes; nickname and chosen status items are shared only with friends) and 通信対戦 (Card Battle, 馬バトル; no names shown). Before saving a friend name, users must agree to 「フレンドの決まり」: zero tolerance for objectionable names, status or abusive users. Banned-word filter, block and report; we review reports within 24 hours, delete the content and disable the account. 「ネットのフレンドをやめる」 deletes the server data. Testing needs two devices.

How to review (no account needed):
1. 判定 tab > 「入力例を入れる」, then pick bet types: full judgment for a fictional race.
2. 「オッズ画像から読み取る」 reads text in the user's screenshots on the device (Vision); images never leave it.
3. Settings > データの更新 downloads past-race data (JSON only, no code). Races can be imported (.xlsx/.csv, on device).
4. Card Battle (the launch gift covers its unlock) works alone vs the computer.'''

FIELDS = [  # (区分, 項目, 値, 上限, 単位, メモ)
    ('App情報', '名前', NAME, 30, 'chars', 'ホーム画面の名前は「テンゲル」のまま'),
    ('App情報', 'サブタイトル', SUBTITLE, 30, 'chars', ''),
    ('バージョン 1.0', 'プロモーション用テキスト', PROMO, 170, 'chars', '審査なしで、あとからいつでも変えられる（キャンペーンはここに書く）。記号の【】と→は使わない（第4.258版：「無効な文字」と言われた）'),
    ('バージョン 1.0', '概要', DESCRIPTION, 4000, 'chars', 'ポイントの値段・サブスクの説明・利用規約とプライバシーのリンクはサブスクがあるアプリに必要（審査 3.1.2）'),
    ('バージョン 1.0', 'キーワード', KEYWORDS, 100, 'chars', '名前・サブタイトルの言葉は入れなくても検索される。App Store Connect の画面は文字数で数える（第4.258版：12こ）'),
    ('バージョン 1.0', 'サポートURL', SUPPORT_URL, None, None, '公開ずみ（第4.258版：販売者名とお問い合わせのメールを入れた）'),
    ('アプリのプライバシー', 'プライバシーポリシーURL', PRIVACY_URL, None, None, '左のメニューの「App Store」→「信頼と安全」→「アプリのプライバシー」→ プライバシーポリシーの横の「編集」（公開ずみ）'),
    ('バージョン 1.0', '著作権', COPYRIGHT, None, None, '「©」は自動で付く。名前は販売者名（legal.json の seller＝Apple Developerに登録した名前）'),
    ('バージョン 1.0', 'App Reviewへのメモ（英語）', REVIEW_NOTES, 4000, 'bytes', 'ポイントの仕組みをアプリで作ったあと、本物と同じか確かめる'),
]
# 紹介特典（アプリで作ったら、プロモーション用テキストに入れる候補。審査 3.1.1 に合うかを先に確かめる）
LATER = {'紹介特典（プロモーション用テキストの候補）': '【ユーザー紹介特典】サブスク入会＆紹介で1,600P、紹介で入会すると1,000Pプレゼント！'}


def nbytes(s):
    return len(s.encode('utf-8'))


def check():
    bad = []
    for sec, k, v, lim, unit, _ in FIELDS:
        n = nbytes(v) if unit == 'bytes' else len(v)
        if lim and n > lim:
            bad.append(f'{k}：{n}{unit} > {lim}')
        w = [x for x in AT.FORBIDDEN if x in v]
        if w:
            bad.append(f'{k}：出さない言葉 {w}')
    OTHERS = ['netkeiba', 'ネットケイバ', 'JRA-VAN', 'SPAT4', 'オッズパーク', '楽天', 'ウマニティ', 'うまい馬券', 'TARGET', '競馬ブック', 'iPhone', 'iPad', 'Apple', 'Anthropic', 'Claude']
    for k, v in (('名前', NAME), ('サブタイトル', SUBTITLE), ('キーワード', KEYWORDS), ('プロモーション用テキスト', PROMO)):
        w = [x for x in OTHERS if x.lower() in v.lower()]
        if w:
            bad.append(f'{k}：ほかの会社・サービスの名前 {w}')
    kws = KEYWORDS.split(',')
    if len(set(kws)) != len(kws) or any(' ' in x for x in kws):
        bad.append('キーワード：重複か空白')
    if any(c in PROMO for c in PROMO_NG):
        bad.append(f'プロモーション用テキスト：使わない記号 {[c for c in PROMO_NG if c in PROMO]}')
    for pid, ref, disp, desc, *_ in PACKS + [s[:4] + (0,) for s in SUBS]:
        if len(disp) > 30 or len(desc) > 45:
            bad.append(f'App内課金 {pid}：表示名{len(disp)}/30・説明{len(desc)}/45')
        w = [x for x in AT.FORBIDDEN if x in disp + desc]
        if w:
            bad.append(f'App内課金 {pid}：出さない言葉 {w}')
    if bad:
        raise SystemExit('掲載の文がAppleの決まりに合っていないよ：\n' + '\n'.join(bad))
    return {k: (nbytes(v) if unit == 'bytes' else len(v), lim, unit) for sec, k, v, lim, unit, _ in FIELDS}


IAP = {
    'consumable': [{'id': p[0], 'ref': p[1], 'name': p[2], 'desc': p[3], 'points': p[4], 'ex': exc(p[5]), 'inc': tax(p[5])} for p in PACKS],
    'subs_group': 'テンゲル ポイントのサブスク',
    'subs': [{'id': s[0], 'ref': s[1], 'name': s[2], 'desc': s[3], 'points': s[4], 'bonus': s[5], 'ex': exc(s[6]), 'inc': tax(s[6]), 'level': 3 - i} for i, s in enumerate(SUBS)],
    'use': USE, 'gift': GIFT,
}
ANSWERS = {
    'カテゴリ': ['プライマリ：スポーツ', 'セカンダリ：ユーティリティ'],
    '年齢制限指定': [      # 2026/12/17（第4.314版）→ 12/22（第4.318版）：App Store Connect の 今の 項目名と 新しい 質問（2026/07 ソーシャルメディア・2026/11 位置情報を共有と 出会い系と恋愛系）に 合わせた
        'アプリ内コントロール：ペアレンタルコントロール・年齢確認は 選ばない',
        '機能：無制限のWebアクセス「いいえ」・ユーザー生成コンテンツ「はい」（フレンドに 見せる 名前と 近況：フレンドコードで つながった フレンド だけ。決まりへの 同意・禁止ワード・ブロック・通報 あり）・ソーシャルメディア「いいえ」（フィード なし）・メッセージとチャット「いいえ」（字の やりとり なし）・位置情報を共有「いいえ」・広告「いいえ」',
        '内容（成人向けのテーマ・出会い系と恋愛系・医療やウェルネス・性的な内容・暴力 など）：すべて「なし」「いいえ」',
        '運や偶然に基づくアクティビティ：疑似ギャンブル「まれ」（トレーニングセンターの ルーレット・玉落としの 抽選：お金も コインも 賭けない。第4.327版で 通信対戦の 参加コインは なくした）・コンテスト「まれ」（フレンド内ランキング・対戦）・ギャンブル（本物の お金）「いいえ」・ルートボックス「はい」（カードパック・お世話の 当たり：確率を 出して いる）',
        '年齢カテゴリと上書き：「より高い年齢に上書き」→ 18+（日本では馬券は20歳から）。「子ども向け」は 選ばない',
    ],
    'アプリのプライバシー（「App Store」→「信頼と安全」）': [
        'データを収集していますか？：「はい」（第4.262版の ネットのフレンド・第4.268版の 通信対戦から：使う 人 だけ・サーバーは Google Firebase〈日本〉）',
        '識別子 › ユーザID（フレンドコード・サーバーの 番号・フレンドに 見せる 名前）：アプリの機能／ユーザに関連付け「はい」／トラッキング「いいえ」',
        'ユーザコンテンツ › その他のユーザコンテンツ（近況〈見せる 項目に 選んだ 戦績 など〉・フレンド申請・通報）：アプリの機能／関連付け「はい」／トラッキング「いいえ」',
        'ユーザコンテンツ › ゲームプレイのコンテンツ（通信対戦の 部屋・対戦の データ）：アプリの機能／関連付け「はい」／トラッキング「いいえ」',
        'それ以外（連絡先・位置・購入・使用状況・診断 など）は 集めない（記録・画像は 端末の 中 だけ・購入は Apple が 処理）。プライバシーポリシーは 第4.262版・第4.268版で 直して ある',
    ],
    'App内課金（App Store Connect の「App内課金」）': [f'{p[1]}：製品ID {p[0]}・消耗型・表示名「{p[2]}」・説明「{p[3]}」・価格 {yen(tax(p[5]))}（税込）' for p in PACKS] + [
        '非消耗型：製品ID jp.tengel.app.wallpack1・参照名「壁紙パック」・表示名「壁紙パック」・価格 1,500円（第4.92版）',
        '非消耗型：製品ID jp.tengel.app.boardcustom・参照名「結果ボードカスタム」・表示名「結果ボードカスタム」・説明「壁紙とおそろいの結果ボード10枚を順に解放できる」・価格 1,500円（第4.329版：中身を 新しい 結果ボード 10枚に 入れかえた ので 説明を 直す）',
        '非消耗型：製品ID jp.tengel.app.bundle1・参照名「お得パック」・表示名「お得パック（壁紙パックと結果ボードカスタム）」・価格 2,200円（第4.114版：新しく 作る。アプリは 持って いれば 2つとも 持って いる 扱い）',
        '非消耗型：製品ID jp.tengel.app.ultra1・参照名「ウルトラパック」・表示名「ウルトラパック」・説明「射的抽選・新弾パック・壁紙と結果ボード6種類ずつ・購入特典」・価格 4,400円（第4.280版：新しく 作る。審査用の 写真は 着せ替えの ウルトラパックの 箱）',
    ],
    'サブスクリプション（グループ「テンゲル ポイントのサブスク」）': [f'{s[1]}：製品ID {s[0]}・1か月・表示名「{s[2]}」・説明「{s[3]}」・価格 月額{yen(tax(s[6]))}（税込）・レベル{3 - i}' for i, s in enumerate(SUBS)],
    '価格および配信状況': ['配信する国と地域：日本だけ（EUで配信すると住所・電話が製品ページに出る）', 'アプリ本体：無料（ポイントとサブスクで収益）。有料Appの契約・口座・税の登録が先に必要'],
    '先に決めること': [
        'App Storeで選べる価格：日本の 値段は 50円から 2,000円までは 10円きざみ・100円から 1万5,000円は 100円きざみ → 第4.230版（まさちゃん 11/27 01:17「確実な単価にしていいよ！」）で 選べる 値段に した（176・352・704・1,408円 → 180・350・700・1,400円・3,150円 → 3,200円）。アプリの 画面は App Store の 値段を そのまま 出す',
        '第4.230版（まさちゃん 11/27 01:07・01:17・01:18）：パック 180・350・700・1,400円で 400・800・1,600・3,200P／サブスク 1,250・1,950・3,200円で 3,800・7,600・12,500P／読み込みは 1レース 800P（単勝5連勝も 1レースごとに 800P）。紹介の 動画（CM第7弾：「初回 1500P」「1レース200P」「5レースまとめて200P」「通常購入：500P 176円（税込）から」「サブスクはボーナスつき」）と 画面写真の 値段は 前の まま → 出す 前に 作り直す',
        '第4.321版（まさちゃん 12/28 14:10・14:17・14:09）：ポイントで 解放する 壁紙 17,500〜22,500P（ぜんぶ ＋7,000P）・壁紙チケットは 1つ解放 → 50%オフ・ポイントの 上限 999,999P。説明文の「着せ替え」「ポイントについて」の 行を 直した（もう 貼って いたら 入れ替える）',
        '第4.261版（まさちゃん 12/03 21:15）：初回プレゼント 8,000P・読み込みは 1レース 1,000P（単勝5連勝も 1レースごとに 1,000P）・ポイントで 解放する 壁紙 10,500〜15,500P（16枚 ぜんぶ ＋2,000P）。プロモーション用テキスト・説明文・審査への メモの 値段も 新しく した（App Store Connect の 文も 貼り直す）',
        'ポイントの期限：審査3.1.1で「買ったポイントは期限切れにできない」。説明文は「購入したポイントは期限なし・サブスクで届いたポイントは30日」にしてある',
        '紹介特典：作り方（サーバー／Appleのオファーコード）と審査3.1.1に合うかを確かめてから、プロモーション用テキストに入れる',
        '結果確認のお知らせ：ローカル通知だけ（プッシュ通知の権限・サーバーは使わない）。お知らせのために集めるデータはない（「アプリのプライバシー」の答えは上のとおり）',
        '的中ボタン（第3弾）：演出は CSS と SVG・音はアプリの中の m4a（通信なし・お金は出さない・1秒に3回までの点めつ・設定でオフと控えめ）。審査へのメモに書いてある',
    ],
}
MEDIA = {
    'preview_iphone': {'file': 'tengel_preview7_iphone_886x1920.mp4', 'size': '886×1920', 'where': 'iPhone 6.9インチの「Appプレビュー」（いちばん左＝最初に出る）。ポスターフレーム：9.6秒（「ゾーンまで判定!!」）'},
    'preview_ipad': {'file': 'tengel_preview7_ipad_1200x1600.mp4', 'size': '1200×1600', 'where': 'iPad 13インチの「Appプレビュー」。ポスターフレーム：9.6秒'},
    'shots_iphone69': {'dir': 'iphone_6.9', 'size': '1320×2868', 'where': 'iPhone 6.9インチのスクリーンショット（01〜10の順）'},
    'shots_ipad13': {'dir': 'ipad_13', 'size': '2064×2752', 'where': 'iPad 13インチのスクリーンショット（01〜10の順）'},
}


def main(out):
    counts = check()
    os.makedirs(out, exist_ok=True)
    data = {'fields': [{'sec': s, 'key': k, 'value': v, 'limit': lim, 'unit': u, 'note': n, 'count': counts[k][0]} for s, k, v, lim, u, n in FIELDS],
            'answers': ANSWERS, 'iap': IAP, 'later': LATER, 'media': MEDIA}
    json.dump(data, open(os.path.join(out, 'listing7.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    lines = ['テンゲル（ポイント版）　App Store Connect に入れる文（そのまま貼れる）', '']
    for s, k, v, lim, u, n in FIELDS:
        c = counts[k][0]
        lines += [f'■ {k}（{s}）' + (f'　{c}/{lim}{"バイト" if u == "bytes" else "文字"}' if lim else ''), v, '']
    for k, vs in ANSWERS.items():
        lines += [f'■ {k}'] + ['・' + x for x in vs] + ['']
    for k, v in LATER.items():
        lines += [f'■ {k}', v, '']
    open(os.path.join(out, '掲載テキスト_ポイント版.txt'), 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
    for k, (c, lim, u) in counts.items():
        print(f'{k}: {c}' + (f'/{lim} {u}' if lim else ''))


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(D, 'out7'))
