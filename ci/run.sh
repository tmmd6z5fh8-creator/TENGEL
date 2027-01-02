#!/bin/bash
# テンゲル iOSアプリの確認（GitHubのMacで動かす。.github/workflows/ios.yml から呼ぶ）
#  1) Swift 5（いまの Package.swift）でシミュレーター用に作る
#  2) Swift 6 の厳しいチェックでも作れるか（Swift Playgrounds が Package.swift を作り直したとき用）
#  3) 実機（iPhone・iPad）用に Release で作れるか（署名なし）
#  4) iPhoneのシミュレーター：1回目（買い目を予約・的中ボタンの演出・自動バックアップ・画面のスクショ）→ 2回目（開き直しても記録が残る・保存場所を消す）→ 3回目（「戻す？」→ 戻す）
#  5) iPadのシミュレーター：1回目だけ（iPhone用のアプリなので、互換モードで iPhone の大きさの画面になる。スクショで確かめる）
#  6) iPadの 広い 窓（第4.156版）：Package.swift に .pad を 足して 作った もの（Swift Playgrounds の ▶ と 同じ＝iPad の 画面いっぱいの 窓）で、
#     アプリが iPhone の 大きさ（390×844）で まん中に 出るか（Webの 画面の 幅 390・まわりは 黒・スクショ）。出す アプリ（1〜5）は .phone だけの まま
#  7) テスト版の「ぜんぶ リセット」（第4.169版）：消す しかけ（ci/reset_all.js）を テストの スクリプトと いっしょに 入れて、iPhone の シミュレーターで
#     「リセット する」→ 開き直す → 保存場所・端末の おぼえが 空・「はじめる」の 画面・「前の記録が見つかったよ」が 出ない を 見る（出す アプリには 入れない）
#  8) 馬カードバトルの「部屋」（第4.176版）：iPhone と iPad の シミュレーターを 同時に 起こして、iPhone が 部屋を 作る・iPad が 同じ 部屋番号で 入る
#     ＝本物の つなぎ役（Room.swift：MultipeerConnectivity）で つながって、2台とも 自動で さいごまで 対戦する（結果が うらおもてに なって いるか）。
#     つながらない ときは とちゅうの ようす（つながりの できごと・画面の 写真・ログ）を 残す（GitHub の Mac では 近くの 端末を さがす しくみが 止められて いる ことが ある）
#     1回目の 中でも コンピュータとの 対戦を 最後まで 動かす（cb-menu・cb-game・cb-end の 写真）
# 結果は results/（summary.txt・ログ・report-*.json・スクショ）。ワークフローが ios-ci-<ランナー> ブランチに置く
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/results"; rm -rf "$OUT"; mkdir -p "$OUT/shots"
PKG="$ROOT/Tengel.swiftpm"
S="$OUT/summary.txt"
say() { echo "$*" | tee -a "$S"; }

say "== runner: macOS $(sw_vers -productVersion) $(uname -m) (${RUNNER_LABEL:-?})"
say "== xcode: $(xcodebuild -version 2>&1 | tr '\n' ' ')"
ls /Applications | grep -i xcode > "$OUT/xcodes.txt" 2>&1
xcrun simctl list runtimes > "$OUT/runtimes.txt" 2>&1
xcrun simctl list devices available > "$OUT/devices.txt" 2>&1

# いちばん新しいiOSのシミュレーター（好みの機種があればそれ）
pick() {
  xcrun simctl list devices available -j | python3 -c '
import json, re, sys
kind, prefer = sys.argv[1], sys.argv[2]
best = None
for rt, devs in json.load(sys.stdin)["devices"].items():
    m = re.search(r"iOS-(\d+)-(\d+)", rt)
    if not m:
        continue
    v = (int(m.group(1)), int(m.group(2)))
    for d in devs:
        if not d["name"].startswith(kind) or not d.get("isAvailable", True):
            continue
        key = (v, 1 if re.search(prefer, d["name"]) else 0)
        if best is None or key > best[0]:
            best = (key, d["udid"], d["name"])
print("%s|%s|iOS %d.%d" % (best[1], best[2], best[0][0][0], best[0][0][1]) if best else "")
' "$1" "$2"
}
IP=$(pick "iPhone" '^iPhone 1[6-9]$'); PD=$(pick "iPad" '^iPad Air 11|^iPad \(|^iPad Pro 11')
IPHONE=${IP%%|*}; IPAD=${PD%%|*}
say "== iPhone: $IP"
say "== iPad: $PD"

cd "$PKG" || exit 0
xcodebuild -list > "$OUT/xcodebuild-list.txt" 2>&1
SCHEME="テンゲル"
if ! grep -q "テンゲル" "$OUT/xcodebuild-list.txt"; then
  SCHEME=$(awk '/Schemes:/{f=1;next} f&&NF{sub(/^ +/,"");print;exit}' "$OUT/xcodebuild-list.txt")
fi
say "== scheme: $SCHEME"

issues() { grep -E "(error|warning):" "$1" | grep -v "^ld: warning" | sed -E 's#^/[^ ]*/(Tengel[^/]*\.swiftpm|pkg[0-9])/##' | sort -u > "$2"; say "   errors: $(grep -c 'error:' "$2")  warnings: $(grep -c 'warning:' "$2")"; }

# 第4.262版：ネットの フレンド（Server.swift）の つなぐ 先（Firebase）：GitHub の 秘密 TENGEL_SRV が ある ときだけ アプリに 入れる（中身は 結果に 書かない：公開の ブランチ）
if [ -n "${TENGEL_SRV:-}" ] && [ -d "$PKG/Resources" ]; then printf '%s' "$TENGEL_SRV" > "$PKG/Resources/srv.json"; say "== srv: yes (ネットの フレンドを 本物の サーバーで 見る)"; else say "== srv: none (ネットの フレンドは 見ない)"; fi

# 1) Swift 5（いまの形）・シミュレーター
T0=$(date +%s)
xcodebuild -scheme "$SCHEME" -destination "platform=iOS Simulator,id=$IPHONE" -derivedDataPath "$ROOT/dd" -configuration Debug CODE_SIGNING_ALLOWED=NO build > "$OUT/build.log" 2>&1
BUILD=$?
say "== build Swift5 Debug simulator: exit $BUILD ($(( $(date +%s) - T0 ))s)"
issues "$OUT/build.log" "$OUT/build-issues.txt"
tail -60 "$OUT/build.log" > "$OUT/build-tail.txt"

# 2) Swift 6 の厳しいチェック
rm -rf /tmp/p6 && mkdir -p /tmp/p6 && cp -R "$PKG" /tmp/p6/Tengel.swiftpm
sed -i '' '1s#.*#// swift-tools-version: 6.0#' /tmp/p6/Tengel.swiftpm/Package.swift
(cd /tmp/p6/Tengel.swiftpm && xcodebuild -scheme "$SCHEME" -destination "generic/platform=iOS Simulator" -derivedDataPath "$ROOT/dd6" -configuration Debug CODE_SIGNING_ALLOWED=NO build > "$OUT/build6.log" 2>&1)
B6=$?
say "== build Swift6 Debug simulator: exit $B6"
issues "$OUT/build6.log" "$OUT/build6-issues.txt"
[ $B6 -ne 0 ] && tail -60 "$OUT/build6.log" > "$OUT/build6-tail.txt"

# 3) 実機用 Release（App Storeに出すときと同じ形・署名なし）
xcodebuild -scheme "$SCHEME" -destination "generic/platform=iOS" -derivedDataPath "$ROOT/ddr" -configuration Release CODE_SIGNING_ALLOWED=NO build > "$OUT/build-release.log" 2>&1
BR=$?
say "== build Swift5 Release device: exit $BR"
issues "$OUT/build-release.log" "$OUT/build-release-issues.txt"
[ $BR -ne 0 ] && tail -60 "$OUT/build-release.log" > "$OUT/build-release-tail.txt"
RAPP=$(find "$ROOT/ddr/Build/Products" -maxdepth 2 -name "*.app" -type d 2>/dev/null | head -1)
if [ -n "$RAPP" ]; then
  (cd "$RAPP" && find . | sort) > "$OUT/app-files-release.txt"
  say "   release app: $(du -sh "$RAPP" | cut -f1)  selftest in release: $(strings "$RAPP"/* 2>/dev/null | grep -c tengelSelfTest)"
  # 第4.318版：プライバシーの 申告ファイル（PrivacyInfo.xcprivacy）が アプリの いちばん 上に 入って いて、plist と して 読める・UserDefaults の 理由 CA92.1・トラッキング なし
  RPV="$RAPP/PrivacyInfo.xcprivacy"
  say "   privacy manifest (release): $(if [ -f "$RPV" ] && plutil -lint "$RPV" > /dev/null 2>&1; then echo "at ./PrivacyInfo.xcprivacy api=$(plutil -extract NSPrivacyAccessedAPITypes.0.NSPrivacyAccessedAPIType raw "$RPV" 2>/dev/null) reason=$(plutil -extract NSPrivacyAccessedAPITypes.0.NSPrivacyAccessedAPITypeReasons.0 raw "$RPV" 2>/dev/null) tracking=$(plutil -extract NSPrivacyTracking raw "$RPV" 2>/dev/null) types=$(plutil -extract NSPrivacyCollectedDataTypes xml1 -o - "$RPV" 2>/dev/null | grep -c NSPrivacyCollectedDataTypePurposeAppFunctionality) -> OK"; else echo "CHECK ($(grep -i xcprivacy "$OUT/app-files-release.txt" | tr '\n' ' '))"; fi)"
fi

[ $BUILD -ne 0 ] && { say "== build failed: simulator runs skipped"; exit 0; }
APP=$(find "$ROOT/dd/Build/Products" -maxdepth 2 -name "*.app" -type d | head -1)
say "== app: $(basename "$APP")"
(cd "$APP" && find . | sort) > "$OUT/app-files.txt"
plutil -convert xml1 -o "$OUT/Info.plist.xml" "$APP/Info.plist"
BID=$(/usr/libexec/PlistBuddy -c "Print CFBundleIdentifier" "$APP/Info.plist")
say "   bundle id: $BID  version: $(/usr/libexec/PlistBuddy -c 'Print CFBundleShortVersionString' "$APP/Info.plist") ($(/usr/libexec/PlistBuddy -c 'Print CFBundleVersion' "$APP/Info.plist"))"
# iPhone用のアプリ（21章）：UIDeviceFamily は 1（iPhone）だけ・向きは縦だけ・起動の画面の設定（UILaunchScreen。iOS 27 の SDK で作るときに必要）がある
FAM=$(/usr/libexec/PlistBuddy -c "Print UIDeviceFamily" "$APP/Info.plist" 2>/dev/null | grep -E '^\s*[0-9]+' | tr -d ' ' | tr '\n' ',')
ORI=$(/usr/libexec/PlistBuddy -c "Print UISupportedInterfaceOrientations~iphone" "$APP/Info.plist" 2>/dev/null | grep -c UIInterfaceOrientation)
ORIPAD=$(/usr/libexec/PlistBuddy -c "Print UISupportedInterfaceOrientations~ipad" "$APP/Info.plist" 2>/dev/null | grep -c UIInterfaceOrientation)
LS=$(/usr/libexec/PlistBuddy -c "Print UILaunchScreen" "$APP/Info.plist" > /dev/null 2>&1 && echo yes || echo no)
say "   iphone-only: UIDeviceFamily=${FAM:-?} orientations(iphone)=${ORI:-0} orientations(ipad)=${ORIPAD:-0} launchscreen=$LS $([ "$FAM" = "1," ] && [ "${ORI:-0}" = "1" ] && [ "$LS" = "yes" ] && echo OK || echo CHECK)"
say "   web files: $(grep -cE '\.(html|webp|jpg)$' "$OUT/app-files.txt")  index.html at: $(grep 'index.html' "$OUT/app-files.txt" | tr '\n' ' ')"
say "   privacy manifest: $(grep -i 'xcprivacy' "$OUT/app-files.txt" | tr '\n' ' ')$([ -f "$APP/PrivacyInfo.xcprivacy" ] && plutil -lint "$APP/PrivacyInfo.xcprivacy" > /dev/null 2>&1 && echo ' -> OK' || echo ' -> CHECK')"      # 第4.318版
# 第4.62版：アプリの 言葉は 日本語（写真を 選ぶ 窓などが 日本語に なる）：CFBundleDevelopmentRegion=ja・ja.lproj が 入っている
REG=$(/usr/libexec/PlistBuddy -c "Print CFBundleDevelopmentRegion" "$APP/Info.plist" 2>/dev/null)
LPROJ=$(grep -c 'ja.lproj' "$OUT/app-files.txt")
say "   language: CFBundleDevelopmentRegion=${REG:-?} ja.lproj files=$LPROJ localizations=$(/usr/libexec/PlistBuddy -c 'Print CFBundleLocalizations' "$APP/Info.plist" 2>/dev/null | grep -vE '^\s*(Array|\{|\}|\(|\))' | tr -d ' ' | tr '\n' ',') $([ "$REG" = "ja" ] && [ "$LPROJ" -ge 1 ] && echo OK || echo CHECK)"

# 第4.176版：馬カードバトルの 部屋（Room.swift）：近くの iPhone と つながる ための 設定（説明の 文・Bonjour の 名前 2つ）が Info.plist に 入って いる
LNP=$(/usr/libexec/PlistBuddy -c "Print NSLocalNetworkUsageDescription" "$APP/Info.plist" 2>/dev/null)
BJN=$(/usr/libexec/PlistBuddy -c "Print NSBonjourServices" "$APP/Info.plist" 2>/dev/null | grep -c '_tengel-cb\._')
say "   local network: purpose=$([ -n "$LNP" ] && echo yes || echo no) bonjour=${BJN:-0} $([ -n "$LNP" ] && [ "${BJN:-0}" = "2" ] && echo OK || echo CHECK)"
# 第4.315版：的中の「シェア」の 画像を 写真に 保存する ときの 説明（Package.swift の photoLibraryAdd）が Info.plist に 入って いる（ない と「画像を保存」で 落ちる ので アプリは その とき 保存を 出さない）
PLA=$(/usr/libexec/PlistBuddy -c "Print NSPhotoLibraryAddUsageDescription" "$APP/Info.plist" 2>/dev/null)
say "   photo add: purpose=$([ -n "$PLA" ] && echo yes || echo no) $([ -n "$PLA" ] && echo OK || echo CHECK)"
CBPY='
# start の op（相手の 手札）は 7 か 6：コンピュータが もう セットして いれば 6（セットは すぐ 確定する：第4.176版の 流れ。run 143 では 4〈手札 5まいの とき〉だった）
# 第4.178版：5ターン・手札 7まい（山札 16）・メニューの ボタン 6つ（「設定」が ふえた）・設定の 窓（BGM・効果音・エフェクト）・火の あかりの ゆれ・エフェクト オフ／オン・捨て札は 10まい 以上
# 第4.179版：メニューに バトルコインの 行（はじめ 0枚）・コンピュータに 勝ったら 1枚
# 第4.188版：コンピュータに 勝ったら 2枚（1連勝目）・ログインボーナスの バトルコイン（はじめの 日 2枚）を 受け取って いれば その ぶんも（開いた とき：gift0・さいご：state.gifts）
# 第4.185版：設定は BGM・効果音 だけ（エフェクトは なくした）・プレイボードは いつもの 絵（cb_board.webp）
# 第4.202版：決着したら 試合終了（early＝おわった ターン：捨て札は その ターンの 数 × 2 以上）・手札の 効果（7 の 3まい・3）は セットの 前に 聞く（自動の 対戦は「使わない」）
# 第4.196版：メニューに「⚔️ 決戦調査」（ボタンは 9こ：戻る・コンピュータと 対戦・決戦調査・部屋を 作る・部屋に 入る・遊び方・設定・ミッション・デザインカスタム）
# 第4.212版：勝っても お世話トークンは もらえない（トレーニングセンターの 部品を 読まない＝tokens は None・state に owe は ない）・
#   TENGERカードバトルは おもちゃ（3,000P で 解放）：解放の 前は 丸い ボタンに 🔒・押すと 解放の 窓（カードバトルは 開かない・本体も 読まない）→「やめる」→ 解放ずみに して 開く
# 第4.230版：丸い ボタンは 下の タブの すぐ 上に 横 1列（row）・丸は 44〜80px・作戦会議と 着せ替えは 上の 帯の 中（dock：記録 だけ）
# 第4.262版（run 248）：テストの 途中で 日付が かわる（0時〈UTC〉を またぐ）と ログインボーナスの バトルコインが 2日分（gifts 2）→ 2まで よい
# 第4.268版：メニューに「🌐 通信対戦」・CI の ビルドは サーバーの 行き先が ない → 通信対戦の 画面は「準備中」で 押せない
# 第4.327版：メニューに「＋買う」（ボタンは 11こ）・通信対戦の 画面は 参加コインの かわりに もらえる 増幅チケット・バトルコインを 買う 窓（組 4つ）
import json, sys
o = json.load(open(sys.argv[1])).get("cb") or {}
rm = o.get("room") or {}; rb = o.get("roomBad") or {}; st = o.get("start") or {}; au = o.get("auto") or {}; s = o.get("state") or {}
fd = o.get("fd") or []
ok = (o.get("fab") or [])[:4] == ["tcFab", "oshiFab", "cbFab", "figFab"] and (o.get("row") is True or o.get("col") is True or o.get("g2") is True) and len(fd) == 4 and len(set(fd)) == 1 and 36 <= fd[0] <= 80 and o.get("clear") is True and o.get("api") == "object" and rm.get("ok") is True and rm.get("state") == "idle" and rb.get("ok") is False and rb.get("why") == "room" \
     and o.get("open") is True and len(o.get("menu") or []) == 11 and (o.get("menu") or [""] * 4)[1] == "＋買う" and (o.get("menu") or [""] * 4)[3].startswith("🌐 通信対戦") and o.get("net") == {"on": True, "off": True, "q": True, "tk": 1} \
     and o.get("buy") == ["30枚 5,000P", "120枚 15,000P", "360枚 35,000P", "1,200枚 100,000P"] and o.get("buyFit") is True and o.get("buyEnd") is True and o.get("roomBtn") == [True, True] and st.get("hand") == 7 and st.get("op") in (6, 7) and st.get("deck") == 16 and st.get("turn") == 1 and st.get("turns") == 5 and au.get("ended") is True \
     and o.get("res") in ("win", "lose", "draw") and (o.get("discard") or 0) >= 2 * ((o.get("early") or 0) or 5) and bool(o.get("gift")) and (s.get("win", 0) + s.get("lose", 0) + s.get("draw", 0)) == 1 and o.get("closed") is True \
     and o.get("tokens") is None and "owe" not in s and ("バトルコイン %d" % (2 * (o.get("gift0") or 0))) in (o.get("coinl") or "") and o.get("coin0") == 2 * (o.get("gift0") or 0) \
     and s.get("coin") == (2 if o.get("res") == "win" else 0) + 2 * len(s.get("gifts") or []) and len(s.get("gifts") or []) <= 2
se = o.get("sets") or {}; bg = o.get("bgm") or {}; fire = o.get("fire") or []
ok2 = se.get("fx") is False and isinstance(se.get("se"), bool) and isinstance(se.get("bgm"), bool) and bg.get("on") is False and abs((bg.get("len") or 0) - 80.53) < 0.02 and len(fire) == 2 and all(f.startswith("cbfire ") for f in fire) \
      and o.get("gear") == "bgm,se" and o.get("fxBtn") is False and o.get("board") == ["cb_board.webp", False] and not o.get("setsErr")
print("fab %s row %s dock %s column %s 2x2 %s icon %s clear-of-kise %s (view %s kise %s fabs %s) room-api %s bad-room %s open %s start %s played %s res %s wins %s discard %s early %s tokens %s closed %s coin %s->%s gifts %s -> %s" % ((o.get("fab") or [])[:4], o.get("row"), o.get("dock"), o.get("col"), o.get("g2"), fd[:1], o.get("clear"), o.get("view"), o.get("kise"), o.get("fabRect"), rm, rb.get("why"), o.get("open"), st, au.get("kinds"), o.get("res"), o.get("wins"), o.get("discard"), o.get("early"), o.get("tokens"), o.get("closed"), o.get("coin0"), s.get("coin"), len(s.get("gifts") or []), "OK" if ok else "CHECK " + json.dumps(o, ensure_ascii=False)[:400]))
print("   card battle settings: sets %s bgm %s fire %s gear %s fx-button %s board %s err %s -> %s" % (se, bg, fire, o.get("gear"), o.get("fxBtn"), o.get("board"), o.get("setsErr"), "OK" if ok2 else "CHECK"))
ty = o.get("toy") or {}; af = ty.get("after") or {}
ok3 = ty.get("locked") is True and ty.get("lock") is True and "3,000P" in (ty.get("ask") or "") and "TENGERカードバトル" in (ty.get("ask") or "") and ty.get("btn") in ("go,no", "buy,no") and ty.get("cbOpen") is False and ty.get("bundle") is False \
      and af == {"ov": False, "cb": False} and ty.get("opened") == [True] and ty.get("lock2") is False and not o.get("toyErr")
print("   card battle toy: locked %s badge %s points %s ask-buttons %s opened-before-unlock %s after-cancel %s unlocked %s badge-after %s err %s -> %s" % (ty.get("locked"), ty.get("lock"), ty.get("total"), ty.get("btn"), ty.get("cbOpen"), af, ty.get("opened"), ty.get("lock2"), o.get("toyErr"), "OK" if ok3 else "CHECK " + json.dumps(ty, ensure_ascii=False)[:300]))
'
# 第4.221版（まさちゃん 2026/11/25 12:07・12:11・12:13）：データの 札は「テンゲルデータ」だけ・着せ替えの 組は 3つ（壁紙パック 10・ポイント壁紙カスタム 17・帯 3）・
#   トレーニングセンターの 丸に お世話トークンの 数（右上・画面の 中・字 10.5px 以上）・推し馬の 丸に 🔔（作戦会議の レースの お知らせの 時刻が 来た）→ 押すと 作戦会議の 上（予約した レース）・
#   「🔔 まもなく発走」・行き先の 札は 見えた まま（📋 作戦会議／🐴 推し馬 の 色が かわる）・開いたら 🔔 は 消える・カードバトルで 遊んだ あとの 調査隊切符の 枚数（中の 数と 同じ）
#   第4.222版（まさちゃん 2026/11/25 14:39）：丸の 右上の 札（🔔・数）は ほかの ボタンの 名前の 札より 前（front：重なる ところ ごとに [札の ボタン, 名前の 札の ボタン, 重なる 高さ, 前か, 字に かかるか]・z：重なりの 順）
# 第4.318版（まさちゃん 12/22 19:48「テンゲルカードバトルのアイコン右上の通知消して！」）：カードバトルの 丸の 札（調査隊切符の 枚数）は 出ない（cb・qtBadge の t が None）
V221PY='
import json, sys
r = json.load(open(sys.argv[1])); v = r.get("v221") or {}; q = (r.get("cb") or {}).get("qtBadge") or {}
tc, cb, o0, o1, oa, oe, pl, po, pr = (v.get(k) or {} for k in ("tc", "cb", "oshi0", "oshi", "oshiAfter", "oshiEnd", "plan", "planO", "planR"))
bar = lambda x: (x.get("pj") or {}).get("on")
fr = v.get("front"); ov = [(x.get("b"), o.get("l"), o.get("h"), o.get("front"), o.get("text")) for x in (fr if isinstance(fr, list) else []) for o in (x.get("over") or [])]
frok = isinstance(fr, list) and all(o[3] is True for o in ov)
ok = v.get("pill") == "テンゲルデータ" and v.get("ks") == ["ウルトラパック/6", "壁紙パック/10", "ポイント壁紙カスタム/17", "帯/3"] \
     and (tc.get("t") or "").isdigit() and "お世話トークン " + (tc.get("t") or "?") + "個" in (tc.get("al") or "") and tc.get("corner") is True and tc.get("inView") is True and (tc.get("fs") or 0) >= 10.5 \
     and cb.get("t") is None and o0.get("t") is None and o1.get("t") == "🔔" and o1.get("corner") is True and o1.get("inView") is True and oa.get("t") is None and oe.get("t") is None \
     and pl.get("open") is True and pl.get("st") == 0 and pl.get("sn") is True and (pl.get("pj") or {}).get("see") is True and bar(pl) == ["true", "false"] and bar(po) == ["false", "true"] and bar(pr) == ["true", "false"] and pr.get("st") == 0 \
     and q.get("t") is None and q.get("n") is not None and frok and not v.get("error")
print("pill %s groups %s tokens %s (font %s size %s corner %s in %s) bell %s -> open %s -> after %s plan top %s soon %s bar %s tickets %s/%s (corner %s in %s) front %s z %s -> %s" % (v.get("pill"), v.get("ks"), tc.get("t"), tc.get("fs"), tc.get("wh"), tc.get("corner"), tc.get("inView"), o1.get("t"), oa.get("t"), oe.get("t"), pl.get("st"), pl.get("sn"), [bar(x) for x in (pl, po, pr)], q.get("t"), q.get("n"), q.get("corner"), q.get("inView"), [(o[0][:-3], o[1][:-3], o[2], o[3], o[4]) for o in ov] if isinstance(fr, list) else fr, v.get("z"), "OK" if ok else "CHECK " + json.dumps(v, ensure_ascii=False)[:420] + " qt " + json.dumps(q, ensure_ascii=False)[:160]))
'
# 第4.177版：お世話の 札の「描く 命令を 書きとめる 役」（tc/tc_care.js の REC）を 本物の WebKit で：16コマ（描く 8〈はじめの 2コマ・場面が かわった 3コマ・中身の かわる 紙の 2コマ・かくれた あとの 1コマ〉・同じ 絵で 描かない 6・かくれて いて 描かない 2）・
#   じかに 描いた 紙と 1画素も ちがわない（くらべた 14コマ・べつの 紙との 見くらべも 0）・読んだ 値（線の 太さ 2・こさ 0.375）
RECPY='
import json, sys
o = json.load(open(sys.argv[1])).get("hudrec") or {}; s = o.get("stat") or {}; rd = o.get("reads") or []
ok = o.get("have") is True and o.get("ok0") is True and o.get("ok1") is True and s == {"frames": 16, "drawn": 8, "same": 6, "hidden": 2, "forced": 2, "bad": 0} and o.get("checks") == 14 and o.get("diff") == 0 \
     and (o.get("px") or 0) > 0.05 and len(rd) == 3 and rd[0] == 2 and rd[1] == 0.375 and rd[2] == 32
print("have %s ok %s/%s frames %s drawn %s same %s hidden %s forced %s different %s (compared %s) ref-diff %s filled %s reads %s names %s -> %s" % (o.get("have"), o.get("ok0"), o.get("ok1"), s.get("frames"), s.get("drawn"), s.get("same"), s.get("hidden"), s.get("forced"), s.get("bad"), o.get("checks"), o.get("diff"), o.get("px"), rd, o.get("names"), "OK" if ok else "CHECK " + json.dumps(o, ensure_ascii=False)[:400]))
'
# 第4.259版：書きとめ役の 2つ目（上の 紙：手・きらきら・7秒の 輪っか）：7コマ（描く 4〈はじめの 2コマ・場面が かわった 2コマ〉・同じ 3）・じかに 描いた 紙と 1画素も ちがわない（くらべた 7コマ）・
#   1つ目（下の 紙）と まざらない（同じ コマで 交互に 描いた 3コマ：下の 紙は はじめの 2コマ だけ 描く）
REC2PY='
import json, sys
o = (json.load(open(sys.argv[1])).get("hudrec") or {}).get("rec2") or {}
ok = o.get("have") is True and o.get("ok") is True and o.get("stat") == {"frames": 7, "drawn": 4, "same": 3, "bad": 0} and o.get("checks") == 7 and o.get("lo") == {"frames": 3, "drawn": 2}
print("have %s ok %s stat %s compared %s lower %s notes %s -> %s" % (o.get("have"), o.get("ok"), o.get("stat"), o.get("checks"), o.get("lo"), o.get("notes"), "OK" if ok else "CHECK"))
'
# 第4.323版：トレーニングセンターの 脚質・トレーニング・レース（selftest.js の tcrun）：窓の 形（出走確認の 字は 窓の 幅の 4.75%）・レースの 画面との やりとり・枠番は 計算と 同じ・絵の ない ビルドでは「読み込めなかったよ」から 戻れる
#   第4.324版：レースの 音の 出口（snd）・応援の ボタンと カットインの 形（cheerBtn・cheerCut）・押した 所の 記録と 逆転（cheerRec）
TCRPY='
import json, sys
o = json.load(open(sys.argv[1])).get("tcrun") or {}; g = o.get("go") or [0, 0, 0, ""]
ok = o.get("have") is True and o.get("panel") == [True, True, True] and o.get("panelOff") is True and g[0] > 200 and abs(g[0] / max(1, g[1]) - 1142 / 1034) < 0.02 and abs(g[2] - 0.0475) < 0.002 and "暁の蹄賞" in g[3] and "6枚→5枚" in g[3] and o.get("yes") is True \
     and o.get("train") == "done" and o.get("race") is True and all(o.get(k) is True for k in ("name", "drawn", "frameOk", "list", "noart", "again", "back", "gone")) and o.get("why") == "back" and o.get("rank") == 0 and not o.get("errs")
sn, cb, cc, cr = (o.get(k) or [] for k in ("snd", "cheerBtn", "cheerCut", "cheerRec"))
ok2 = sn[:2] == [True, True] and sn[3:] == [0] and cb[:1] == ["応援する！"] and abs(cb[1] - 0.5175) < 0.01 and abs(cb[2] - 3.6) < 0.1 and cb[3] is True and cc[:3] == ["1", True, True] and abs(cc[3] - 1.04) < 0.08 and 0.25 < cc[4] < 0.45 and cc[5] is True and o.get("cheerOff") is True \
     and cr[:2] == [1, "[{\"stage\":1,\"raceTime\":12.5}]"] and cr[3] is True
ok = ok and ok2
print("panel %s confirm %sx%s font %s train %s %sms race %s name %s frame %s %s list %s no-art %s back %s %s se %s snd %s cheer %s %s %s -> %s" % (o.get("panel"), g[0], g[1], g[2], o.get("train"), o.get("trainMs"), o.get("race"), o.get("name"), o.get("frame"), o.get("frameOk"), o.get("list"), o.get("noart"), o.get("back"), o.get("why"), o.get("se"), sn, cb, cc, cr, "OK" if ok else "CHECK " + json.dumps(o, ensure_ascii=False)[:900]))
'
# 第4.331版：全体の 点検で 直した 所（selftest.js の v331）：結果を 入れる 画面・的中の 演出の 幕（iPhone＝すきまなし・iPad＝はしまで 広げる）・回数カウンターの 絵
CKPY='
import json, sys
o = json.load(open(sys.argv[1])).get("v331") or {}; t, fx, c = o.get("time") or [], o.get("fx") or [None, [99]], o.get("cnt") or {}
h, b = c.get("head") or [0, 0, 0], c.get("body") or [0, 0, 0]
q = {"form": o.get("row") is True and o.get("bad") == [] and t[:2] == [True, True] and len(t) == 4 and abs(t[2] - t[3]) <= 8, "fx": fx[0] in (True, False) and max(fx[1]) <= 0.6, "count": c.get("rule") == [50, 6] and c.get("next") == {"left": 20} and h[1] > h[0] + 30 and h[1] > h[2] and min(b) > 180 and not c.get("over") and len(c.get("words") or []) >= 6, "err": not o.get("err") and not o.get("del")}
print("form bad %s time %s fx %s count head %s body %s words %s -> %s" % (o.get("bad"), t, fx, h, b, c.get("words"), "OK" if all(q.values()) else "CHECK " + json.dumps([q, o], ensure_ascii=False)[:900]))
'
# 第4.330版：馬バトル（selftest.js の hbattle）：窓の 形・同じ くじなら node と 同じ 結果（VEC は test_v330.py が 見くらべる）・テスト用の 相手と VS → 抽選 → 出走表 → 2人 そろって 出走 → やめる
HBPY='
import json, sys
VEC = 4041765705
o = json.load(open(sys.argv[1])).get("hbattle") or {}; F = [True, 0, 0]
ok = o.get("have") is True and o.get("vec") == VEC and o.get("pick") == F and o.get("words") == [] and o.get("net") == [True, True] and o.get("join") == [F, 12] and o.get("vs") is True and o.get("vsFit") == F and o.get("vsText") == [True, True, 16] and o.get("race") is True \
     and o.get("bar") == [True, True] and o.get("drawn") is True and o.get("frame") is True and o.get("list") == [True, True] and (o.get("wait") or [0])[0] is True and (o.get("wait") or [0, 0, 0])[2] is True and o.get("go") is True and o.get("noart") is True and not o.get("errs") \
     and o.get("back") is True and o.get("closed") is True and ((o.get("ask") is True and o.get("after") == ["pick", True, True] and o.get("rec") == 0) if not o.get("lk") else (o.get("after") or [0, 0])[:2] == ["end", True])
print("same-rolls %s pick %s join %s vs %s %s bar %s draw %s list %s wait %s go %s no-art %s leave %s %s log %s -> %s" % (o.get("vec") == VEC, o.get("pick"), o.get("join"), o.get("vsFit"), o.get("vsText"), o.get("bar"), o.get("frame"), o.get("list"), o.get("wait"), o.get("go"), o.get("noart"), o.get("ask"), o.get("after"), o.get("log"), "OK" if ok else "CHECK " + json.dumps(o, ensure_ascii=False)[:900]))
'
# 第4.238版：アプリが うしろに 行く ときの 音（電源を 切ると「ビヨーン」）：resign で 鳴って いる 出口を すぐ 止める・interruption では 起こさない・active で 起こす
AUDPY='
import json, sys
o = json.load(open(sys.argv[1])).get("audioQuiet") or {}
s0, s1, s2, s3 = (o.get(k) or [] for k in ("s0", "s1", "s2", "s3"))
f = lambda s: " ".join("%s:%s%s" % (q.get("name"), q.get("state"), "" if q.get("on") else "(off)") for q in s)
ok = o.get("api") is True and any(q.get("on") and q.get("state") == "running" for q in s0) and s1 and all(q.get("state") != "running" for q in s1) and o.get("h1") is True \
     and all(q.get("state") != "running" for q in s2) and o.get("h2") is True and all(q.get("state") == "running" for q in s3 if q.get("on")) and o.get("h3") is False
print("before %s / resign %s / interruption %s / active %s -> %s" % (f(s0), f(s1), f(s2), f(s3), "OK" if ok else "CHECK " + json.dumps(o, ensure_ascii=False)[:500]))
'
# 第4.259版：音の 出口の 元栓（fx.js の TAP）：resign で 元栓を しめて（g1）から 止める（止めた ときの 元栓 gs が 0）・active で 開く（g3）。
#   WebKit で AudioParam の value が 動きに ついて こない ときの ために、ためしの 音（r0：鳴って いる・r1：止めた あと 出口に のこった 音・r3：もどった）でも 見る
#   第4.264版：r0 は ためしの 音が 出口に とどく まで 待って から（2.5秒 まで・r0ms）。run 252 の iPhone は 0.4秒で まだ 0 だった
TAPPY='
import json, sys
o = (json.load(open(sys.argv[1])).get("audioQuiet") or {}).get("tap") or {}
n = lambda k: o.get(k) if isinstance(o.get(k), (int, float)) else None
by_g = n("g1") is not None and n("g1") <= 0.05 and n("gs") is not None and n("gs") <= 0.02 and n("g3") is not None and n("g3") >= 0.9
by_r = n("r0") is not None and n("r0") >= 0.02 and n("r1") is not None and n("r1") <= 0.005 and n("r3") is not None and n("r3") >= 0.02
ok = o.get("has") is True and (by_g or by_r)
print("tap %s g0 %s g1 %s gs %s g3 %s / r0 %s (%sms) r1 %s r3 %s -> %s" % (o.get("has"), n("g0"), n("g1"), n("gs"), n("g3"), n("r0"), o.get("r0ms"), n("r1"), n("r3"), "OK" if ok else "CHECK " + json.dumps(o, ensure_ascii=False)[:400]))
'
# 第4.240版：字・数字の 欄に 入って いる あいだ・記録タブで 記録を 開いて いる あいだは 丸い ボタンの 列を 消す（html.fabhide：tc/tc_launch.js）。
#   s0 はじめ（見える）→ s1 単勝5連勝の 欄に 入る（消える）→ s2 となりの 欄（消えた まま）→ s3 欄から 出る（もどる）→ s4 記録を 開いた 形（消える）→ s5 閉じた（もどる）→ s6 また 開く（消える）→ s7 ほかの タブ（もどる）
FABPY='
import json, sys
o = json.load(open(sys.argv[1])).get("fabHide") or {}
st = [o.get("s%d" % i) or {} for i in range(8)]
want = [False, True, True, False, True, False, True, False]
ok = o.get("api") is True and all(s.get("h") is w and s.get("v") == ("hidden/0" if w else "visible/1") and s.get("hit") is (not w) for s, w in zip(st, want)) and o.get("q") is False
print("%s -> %s" % (" ".join("%d:%s%s" % (i, s.get("v"), "" if s.get("hit") else "(no tap)") for i, s in enumerate(st)), "OK" if ok else "CHECK " + json.dumps(o, ensure_ascii=False)[:500]))
'
# 第4.251版：テンキー（単勝5連勝の 予約した 記録の「結果を入れる」の 1着の 欄：ためしの 予約を 入れて 見て 消す）。
#   前の 版までは 単勝5連勝タブの #w5Win0 で 見て いた → 第4.251版で その 欄が なくなり、印（numpad）が 出ずに 1回目が とちゅうで 止まった（run 229）
NUMPY='
import json, sys
r = json.load(open(sys.argv[1])); o = r.get("numpad") or {}; c = r.get("w5Clean") or {}
ok = o.get("field") is True and o.get("n") == 5 and o.get("shown") is True and bool(o.get("id")) and o.get("target") == o.get("id") and o.get("value") == "7" and o.get("closed") is True \
     and c.get("had") is True and c.get("gone") is True and c.get("row") is False and isinstance(c.get("before"), int) and c.get("bets") == c.get("before")
print("field %s n %s shown %s target %s value %s closed %s / try record removed %s bets %s->%s -> %s" % (o.get("field"), o.get("n"), o.get("shown"), "same" if o.get("id") and o.get("target") == o.get("id") else o.get("target"),
      o.get("value"), o.get("closed"), c.get("gone"), c.get("before"), c.get("bets"), "OK" if ok else "CHECK " + json.dumps({"numpad": o, "w5Clean": c}, ensure_ascii=False)[:500]))
'
# 第4.252版：単勝5連勝の 予約の 欄の「🔔 結果確認のお知らせ」（選ぶ 欄 11こ・初めは 15分後・「時刻を指定する」で 時計の 欄・17:05 を 覚える・15分後に もどす・欄は カードの 中）
NTFPY='
import json, sys
r = json.load(open(sys.argv[1])); o = r.get("w5Ntf") or {}
c, b, s, t = o.get("card") or [0, 0, 0, 0], o.get("box") or [0, 0, 0, 0], o.get("sel") or [0, 0, 0, 0], o.get("time") or [0, 0, 0, 0]
inside = b[2] > 0 and b[0] >= c[0] and b[0] + b[2] <= c[0] + c[2] + 1
ok = o.get("has") is True and o.get("opts") == 11 and o.get("v0") == "15" and o.get("hidden0") is True and o.get("tShown") is True and t[2] >= 60 and t[3] >= 30 and s[2] >= 150 and s[3] >= 30 \
     and o.get("tv") == "17:05" and "17:05にお知らせするよ" in (o.get("note") or "") and o.get("ls") == {"t": "17:05"} and o.get("back") == {"m": 15} and o.get("hidden1") is True and inside
print("opts %s first %s select %sx%s time %sx%s set %s saved %s back %s in-card %s -> %s" % (o.get("opts"), o.get("v0"), s[2], s[3], t[2], t[3], o.get("tv"), o.get("ls"), o.get("back"), inside,
      "OK" if ok else "CHECK " + json.dumps(o, ensure_ascii=False)[:500]))
'
# 第4.315版：的中の「シェア」（閉じるの 右・同じ 行・舞台の 中）→ アプリが 画像に した（dry：大きさ・明るさ）・押した 後は もとに もどる・ハズレには ない・評価の 窓を 出せる（dry）
#   画像の はば：iPhone 17 で 1126px・iPad（iPhone 用の 画面で 動く：ボードの 所が 299pt）で 598px（run 309）→ 500px 以上で よい
# 第4.317版：今までに ない 形の 架空の 画面（ocrnew：暗い 画面・2まいの 16頭・2まいの 3連単・横向きの iPad・カード）を 本物の Vision で 読んだ 結果が、
#   ci/ocr/u_expect.json（make_mock_new.py が 書いた 読めて ほしい 値）と 同じか。ちがう 項目と 読み直し・たしかめてね の 記録を 出す
NEWPY='
import json, sys
o = (json.load(open(sys.argv[1])).get("ocrnew") or {}).get("sets") or {}
E = json.load(open(sys.argv[2]))
parts, bad = [], False
for k, w in E.items():
    d = o.get(k)
    if not d or d.get("skipped"): parts.append("%s ない" % k); bad = True; continue
    diff = [f for f in ("venue", "r", "dist", "baba", "n", "start") if d.get(f) != w.get(f)]
    if w.get("tan"):
        want = " ".join("%s:%s" % (no, ("%g" % v)) for no, v in sorted(((int(a), b) for a, b in w["tan"].items())))
        if d.get("tan") != want: diff.append("tan")
    for s in ("s1", "s5", "s10"):
        if s in w and d.get(s) != w[s]: diff.append(s)
    if d.get("closed"): diff.append("closed")
    if d.get("timeout"): diff.append("timeout")
    if diff: bad = True
    fx = (d.get("fix") or {}).get("fix") or {}
    note = ",".join("%s:%s" % (x, json.dumps(fx[x], ensure_ascii=False, separators=(",", ":"))[:60]) for x in ("tan", "num", "tri", "small", "band") if fx.get(x))
    extra = ",".join(x for x in (("pane" if d.get("pane") else ""), ("joined" if d.get("joined") else ""), ("triJoined" if d.get("triJoined") else ""), ("warn" + json.dumps(d.get("warn"), ensure_ascii=False) if d.get("warn") else "")) if x)
    parts.append("%s %s" % (k, "OK" if not diff else "CHECK(" + ",".join("%s=%s" % (f, d.get(f)) for f in diff) + ")") + (" [" + note + "]" if note else "") + (" {" + extra + "}" if extra else ""))
print(" / ".join(parts) + (" -> OK" if o and not bad else " -> CHECK"))
'
# 第4.317版：いろいろな サイト・アプリの 形を 組み合わせた 架空の 画面 16通り（ocrfuzz）を 本物の Vision で 読んだ 結果が、ci/ocr/fz_expect.json と 同じか。
#   写って いない 馬・順位は 読めなくて よい（読んだ ときは 本当の 値）。頭数は 見出しの 頭数から 取消を 引いた 数（行が 写りきらない ときは 引かない 数でも よい）
FZPY='
import json, sys
o = (json.load(open(sys.argv[1])).get("ocrfuzz") or {}).get("sets") or {}
E = json.load(open(sys.argv[2]))
parts, ok = [], 0
for k, c in E.items():
    d = o.get(k); w = c["want"]; tr = w["truth"]
    if not d or d.get("skipped"): parts.append("%s ない" % k); continue
    diff = [f for f in ("venue", "r", "dist", "baba", "start") if f in w and d.get(f) != w[f]]
    if "n" in w and d.get("n") != w["n"] and d.get("n") not in (w.get("n_any") or []): diff.append("n")
    got = dict((int(a), float(b)) for a, b in (x.split(":") for x in (d.get("tan") or "").split() if ":" in x))
    if any(got.get(int(no)) != v for no, v in w["tan"].items()) or any(float(tr["tan"].get(str(no), -1)) != v for no, v in got.items() if str(no) not in w["tan"]): diff.append("tan")
    for s in ("s1", "s5", "s10"):
        if s in w:
            if d.get(s) != w[s]: diff.append(s)
        elif d.get(s) and d.get(s) != tr[s]: diff.append(s)
    if bool(d.get("closed")) != (c["feats"].get("upd") == "最終オッズ"): diff.append("closed")
    if d.get("timeout"): diff.append("timeout")
    ok += 0 if diff else 1
    fx = (d.get("fix") or {}).get("fix") or {}
    note = ",".join("%s:%s" % (x, json.dumps(fx[x], ensure_ascii=False, separators=(",", ":"))[:50]) for x in ("tan", "num", "tri", "small", "band") if fx.get(x))
    if diff: parts.append("%s CHECK(%s)" % (k, ",".join("%s=%s" % (f, str(d.get(f))[:40]) for f in diff)) + (" [" + note + "]" if note else ""))
print("%d/%d OK" % (ok, len(E)) + ((" / " + " / ".join(parts)) if parts else "") + (" -> OK" if o and ok == len(E) else " -> CHECK"))
'
# 第4.316版：いろいろな アプリ・サイトの 形の 架空の 画面（ocrapps）を 本物の Vision で 読んだ 結果が、見本と 同じか（4つの 形）
APPSPY='
import json, sys
o = (json.load(open(sys.argv[1])).get("ocrapps") or {}).get("sets") or {}
W = {"op": dict(venue="高知", r=10, dist=1600, baba="重", n=8, start="19:45", tan="1:4 2:3.2 3:42.7 4:23.6 5:31 6:2.9 7:7.5 8:8.4", s1="2-1-7/24", s5="2-7-1/30.4", s10="2-7-8/44.8"),
     "rk": dict(venue="高知", r=10, dist=1600, baba="重", n=8, start="19:45", tan="1:4.1 2:3.2 3:38.8 4:20.5 5:29.5 6:2.9 7:7.6 8:8.2", s1="2-1-7/23", s5="1-2-7/30", s10="2-6-7/42.7"),
     "nk": dict(venue="高知", r=10, dist=1600, baba="重", n=8, start="19:45", tan="1:4.6 2:2.5 3:41 4:23.7 5:33.1 6:3 7:9 8:9.3", s1="2-1-7/23", s5="1-2-7/30.1", s10=None),
     "ng": dict(venue="高知", r=11, dist=1600, baba="重", n=8, start="20:20", tan="1:25.8 2:27.6 3:1.1 4:6.4 5:85.8 6:9.5 7:25.5 8:40.5", s1="3-4-6/6.1", s5="3-6-1/18.1", s10="3-6-7/29")}
bad, parts = 0, []
for k, w in W.items():
    d = o.get(k) or {}
    diff = [f for f in w if d.get(f) != w[f]] + (["closed"] if d.get("closed") else [])
    bad += 1 if diff else 0
    fx = (d.get("fix") or {}).get("fix") or {}
    note = ",".join("%s:%s" % (x, json.dumps(fx[x], ensure_ascii=False, separators=(",", ":"))[:80]) for x in ("tan", "num", "tri", "band") if fx.get(x))
    parts.append("%s %s" % (k, "OK" if not diff else "CHECK(" + ",".join("%s=%s" % (f, d.get(f)) for f in diff) + ")") + (" [" + note + "]" if note else ""))
print(" / ".join(parts) + (" -> OK" if o and not bad else " -> CHECK"))
'
SHAREPY='
import json, sys
o = json.load(open(sys.argv[1])).get("share") or {}; s = o.get("shot") or {}; v = o.get("review") or {}; a = o.get("after") or {}
ok = o.get("btn") is True and o.get("txt") == "シェア" and o.get("vis") == "visible" and o.get("op") == "1" and (o.get("gap") if o.get("gap") is not None else -1) >= 4 and o.get("sameRow") is True and o.get("inside") is True \
     and s.get("ok") is True and s.get("dry") is True and (s.get("w") or 0) >= 500 and (s.get("h") or 0) > (s.get("shotH") or 0) > 0 and (s.get("lum") or 0) > 0.04 and "#テンゲル" in (s.get("text") or "") and len(s.get("thumb") or "") > 1000 \
     and a.get("busy") is False and a.get("shot") is False and a.get("vis") == "visible" and o.get("missKind") == "miss" and o.get("missBtn") is False and v.get("scene") is True and v.get("dry") is True
print("btn %s gap %s row %s in %s / shot %sx%s (board %sx%s) lum %s thumb %s text %s / after %s / miss %s %s / review %s -> %s" % (o.get("btn"), o.get("gap"), o.get("sameRow"), o.get("inside"), s.get("w"), s.get("h"), s.get("shotW"), s.get("shotH"), s.get("lum"), len(s.get("thumb") or ""), (s.get("text") or "")[:24], a, o.get("missKind"), o.get("missBtn"), v, "OK" if ok else "CHECK " + json.dumps({k: x for k, x in o.items() if k != "shot"}, ensure_ascii=False)[:400] + " shot " + json.dumps({k: x for k, x in s.items() if k != "thumb"}, ensure_ascii=False)[:300]))
'
# 第4.325版：壁紙の ボード（単勝5連勝の 飾り・「！」と「極」の 書体）。ボードを持つ馬は 第4.329版で なくなった
B325PY='
import json, sys
o = json.load(open(sys.argv[1])).get("board325") or {}; w = o.get("w5") or {}; n = lambda v: v if isinstance(v, (int, float)) else -999
ok = w.get("cls") is True and w.get("text") == "人気・1番人気" and n(w.get("clear")) >= 0 and len(o.get("bang") or []) == 3 and all(0 <= n(v) <= 3 for v in o["bang"]) and n(o.get("goku")) > 60
print("w5 %s move %s clear %s / bang %s goku %s -> %s" % (w.get("text"), w.get("move"), w.get("clear"), o.get("bang"), o.get("goku"), "OK" if ok else "CHECK " + json.dumps(o, ensure_ascii=False)[:700]))
'
# 第4.329版：結果ボード 35枚（素材なしの 形・にせものの 絵で 出方と 場所・シェアの 画像・形を ぬいた 動画・帯・ハズレ・見本の 解放の 確認・設定の カード）
RBPY='
import json, sys
o = json.load(open(sys.argv[1])).get("board") or {}; g = lambda k: o.get(k) or {}; n = lambda v: v if isinstance(v, (int, float)) else -999
i, a, s, m, w, x, p, c = g("info"), g("nine"), g("shot"), g("gear"), g("w5"), g("miss"), g("pv"), g("card"); cl, sh = a.get("close") or [0, 1e9, 0], a.get("share") or [-1, -1, 9]
t = {"card": o.get("n") == 35 and o.get("tiles") == 35 and o.get("secs") == "ultra6,pack10,pt16,band3" and i.get("total") == 10,
     "noart": o.get("art") is False and o.get("noart") == [0, "visible", ""],
     "nine": o.get("run") == "csgrrm" and o.get("shown") is True and a.get("full") is True and a.get("bad") == 0 and a.get("rows") == 9 and a.get("title") == "的中！" and 10 < n(a.get("tw")) < 60 and abs(n(a.get("col"))) < 3 and a.get("clip") == "text" and n(cl[1]) <= n(cl[2]) - 6 and n(sh[0]) >= 4 and n(sh[1]) >= 4 and sh[2] <= 1 and a.get("sb") == "#6A2E12" and a.get("stage") == "none",
     "shot": s.get("ok") is True and abs(n(s.get("ratio")) - n(s.get("want"))) < 0.02 and n(s.get("lum")) > 0.1 and (s.get("after") or [0])[0] == "visible" and "fxshot" not in (s.get("after") or ["", "fxshot"])[1],
     "gear": all(m.get(k) is True for k in ("on", "move", "muted", "loop", "inline", "mask")) and m.get("bad") == 0 and m.get("v") == "s",
     "w5": w.get("v") == "r" and w.get("bad") == 0 and w.get("rows") == 5 and w.get("title") == "神様極的中！！！" and bool(w.get("rib")) and w.get("chips") == 5,
     "miss": x.get("v") == "m" and x.get("share") is None and x.get("bad") == 0 and x.get("title") == "ハズレ" and x.get("sb") == "#12203F",
     "pv": p.get("v") == "s" and p.get("steps") == "銅 1回目|銀 2回目|金 3回目|虹 4回目〜|ハズレ" and p.get("over") == 0 and p.get("title") == "的中！" and p.get("name") == "ひだまり牧場" and p.get("act") == "13,500Pで解放" and "13,500Pを使って解放する？" in (p.get("ask") or "") and p.get("fit") == [True, True],
     "set": c.get("h2") == "結果ボード" and n(c.get("over")) <= 0 and c.get("wide") == 0 and len(c.get("lock") or []) == 2 and "4回目から先＝虹" in (c.get("note") or "") and "のボードだよ" in (c.get("note") or "")}
ng = [k for k in t if not t[k]]
print("%s art %s buy %s / nine k %s bad %s close %s share %s / shot %sx%s ratio %s want %s lum %s / gear %s / w5 %s / pv %s -> %s" % (o.get("secs"), o.get("art"), o.get("buy"), a.get("k"), a.get("bad"), a.get("close"), a.get("share"), s.get("sw"), s.get("sh"), s.get("ratio"), s.get("want"), s.get("lum"), m, w.get("rib"), p.get("ask"), "OK" if not ng else "CHECK " + ",".join(ng) + " " + json.dumps(o, ensure_ascii=False)[:1500]))
'
# 第4.320版：予約できた 窓（開く・OK が 押せる・閉じると「結果待ち」が 光る・「予約済み」の しるし）・アプリの 中の お知らせ（画面の 上・押すと 進む）・トレーニングセンターの お知らせ（25個・金のうんち）を iPhone に 入れる
#   写真は shots/<端末>-1-rsv-ok.jpg・<端末>-1-app-note.jpg
ROKPY='
import json, sys
r = json.load(open(sys.argv[1])); o, g, n, m = r.get("rsvOk") or {}, r.get("rsvOkGo") or {}, r.get("appNote") or {}, r.get("appNoteGo") or {}
t = o.get("text") or ""; sy = m.get("sync") or {}
ok1 = o.get("open") is True and o.get("ng") is False and "予約できたよ！" in t and "予約済み" in t and o.get("inView") is True and o.get("tap") is True \
      and g.get("hit") is True and g.get("closed") is True and g.get("left") == 0 and g.get("zone") == "予約済み" and "予約済み（結果待ち）" in (g.get("band") or "")
ok2 = n.get("open") is True and "お馬さんがお腹が減ってるよ！" in (n.get("text") or "") and n.get("inView") is True and m.get("go") == 1 and m.get("closed") is True
ok3 = "tc-full" in (m.get("items") or []) and sy.get("ok") is True
print("popup %s hit %s zone %s / note %s box %s sat %s auth %s go %s / tc %s in %s min sync %s -> %s" % (o.get("open"), g.get("hit"), g.get("zone"), n.get("open"), n.get("box"), n.get("sat"), n.get("auth"), m.get("go"), m.get("items"), m.get("min"), {k: sy.get(k) for k in ("ok", "scheduled", "auth")}, "OK" if ok1 and ok2 and ok3 else "CHECK " + json.dumps({"rsvOk": o, "go": g, "note": n, "noteGo": m}, ensure_ascii=False)[:900]))
'
# 第4.334版：まず 券種を 選ぶ（番号は まだ 出ない）→ その 券種に 合う 推奨（B層：3連複は 人気－中穴－人気・大穴 の 1つ）・🔒は 解放の 窓。写真は shots/<端末>-1-ty-ask.jpg・-1-ty-3t.jpg
TYPY='
import json, sys
o = json.load(open(sys.argv[1])).get("ty") or {}; u = o.get("unlock") or ""
ok = o.get("ask") is True and o.get("btn") == 9 and o.get("lock") == 6 and o.get("before") == [0, 0, 0] and o.get("fit") is True and o.get("over") == 0 and o.get("ty") == "馬単" \
     and o.get("go0") is True and o.get("sel") == "単勝,3連単" and o.get("mid") == 0 and o.get("go") == "単勝・3連単の買い目を見る" and o.get("secs") == "単勝,3連単" \
     and o.get("tan") == ["人気:3", "中穴:3"] and o.get("san") == ["人気→中穴→人気・大穴:3/3/6", "中穴→人気→人気・大穴:3/3/6"] and o.get("fuku") == ["人気－中穴－人気・大穴"] and o.get("uma") == ["人気→中穴:3/3", "中穴→人気:3/3"] and "3連複" in u and "500P" in u
print("ask %s buttons %s lock %s before %s fit %s over %s / multi %s -> %s / tan %s / 3t %s / 3f %s / uma %s / unlock %s -> %s" % (o.get("ask"), o.get("btn"), o.get("lock"), o.get("before"), o.get("fit"), o.get("over"), o.get("go"), o.get("secs"), o.get("tan"), o.get("san"), o.get("fuku"), o.get("uma"), bool(u), "OK" if ok else "CHECK " + json.dumps(o, ensure_ascii=False)[:900]))
'
# 第4.336版：新しい判定（見本の データ）：決まった レースの 答えが 手もとの node（test_ten.js と 同じ レース）と 同じ・カードに「詳しい判定」4行・％なし
TENPY='
import json, sys
o = json.load(open(sys.argv[1])).get("ten") or {}; r = o.get("rows") or []
ok = o.get("on") is True and o.get("ver") == "2000-01-01s" and o.get("j") == "A,3,true,0.250631306793,true/false/false" and o.get("cls") == "C" and len(r) == 4 and [x.split(" ")[0] for x in r] == ["狙う人気", "層別フィルター", "総合スコア", "両方通過"] and o.get("pct") is False and o.get("over") is False
print("j %s rows %s pct %s -> %s" % (o.get("j"), r, o.get("pct"), "OK" if ok else "CHECK " + json.dumps(o, ensure_ascii=False)[:600]))
'
# 第4.321版：初期の 買い目（画像 12まい）・データごとの 買い目・ポイントの 上限 999,999P・壁紙の 値段・チケット 50%オフ。写真は shots/<端末>-1-v321-zones.jpg
V321PY='
import json, sys
r = json.load(open(sys.argv[1])); o, b = r.get("v321") or {}, r.get("v321b") or {}
W = "A=人気>人気:人気/中穴 人気>中穴:中穴/大穴 | B=人気>中穴:人気/大穴 中穴>人気:人気/大穴 | C0=人気>人気:中穴/大穴 人気>中穴:中穴 | C1=人気>大穴:人気/中穴 大穴>人気:中穴/大穴 人気>中穴:大穴/超大穴 | C2=人気>大穴/超大穴:人気/中穴 大穴>人気:人気/中穴 大穴>中穴:中穴/超大穴"
ch = o.get("chips") or []
ok1 = o.get("zones") == W and o.get("cus") is False and o.get("act") == 1 and o.get("saved") in (None, "null") and o.get("now") is True and o.get("two") == "中穴/大穴" and o.get("back") is True and o.get("c2") is True and o.get("c1") is False
ok2 = len(ch) == 4 and ch[0].startswith("テンゲルデータ") and "使用中" in ch[0] and "カスタム" in ch[1] and o.get("fit") is True
ok3 = b.get("gone") is True and b.get("n") == 16 and b.get("lo") == 17500 and b.get("hi") == 22500 and b.get("half") == 11250 and b.get("cap") == 999999 and "999,999" in (b.get("pill") or "") and b.get("inPill") is True
print("zones %s per-data %s/%s chips %s / walls %s %s-%s half %s cap %s pill %s -> %s" % (o.get("zones") == W, o.get("two"), o.get("back"), ch, b.get("n"), b.get("lo"), b.get("hi"), b.get("half"), b.get("cap"), b.get("inPill"), "OK" if ok1 and ok2 and ok3 else "CHECK " + json.dumps({"a": o, "b": b}, ensure_ascii=False)[:900]))
'
# 第4.254版：単勝5連勝の「レースを入れる」→ 単勝5連勝の ページの 上に 入力の 欄（判定画面は 出ない）→「入力を終える」で 判定画面へ もどる。写真は shots/<端末>-1-w5-edit.jpg
W5EPY='
import json, sys
r = json.load(open(sys.argv[1])); o = r.get("w5Edit") or {}; k = o.get("back") or {}
ok = o.get("btn") is True and o.get("label") == "レースを入れる" and o.get("ed") is True and o.get("col") is True and o.get("body") is True and o.get("judge") is True \
     and o.get("ban") == "単勝5連勝の①レース目を入力中" and o.get("tab") == "true" and o.get("n") == 1 \
     and k.get("ed") is True and k.get("col") is True and k.get("body") is True and k.get("form") is True and k.get("edit") in (None, "null")
print("banner %s input-in-page %s judge-hidden %s back %s -> %s" % (o.get("ban"), o.get("col"), o.get("judge"), k, "OK" if ok else "CHECK " + json.dumps(o, ensure_ascii=False)[:400]))
'
# 第4.242版：ポイントの お知らせ（開く・説明書と 同じ 見た目・3つの 欄・買う ボタン 7こ・閉じる）と「やりたいレースを予約！」の テロップ（作戦会議の 下・着せ替えに 重ならない・帯の 中）
# 第4.243版：使い方（判定の「！」は「オッズ画像から読み取る」の すぐ 右・高さの まん中が そろう〈読み取りの 行が ない 端末は なし〉・判定 4つの 欄と 絵 9まい・作戦会議 2つの 欄と 絵 5まい・
#   お世話チャレンジ 3つの 欄と 色 8つ・いちばん 上〈z 96〉・横に はみ出さない・閉じる）
# 第4.251版：単勝5連勝の 使い方（7つの 欄と 絵 7まい）
# 第4.285版：お世話チャレンジの 説明の 最後に「射的抽選」の 欄（第4.284版から：run 280 の CHECK 2）
HELPPY='
import json, sys
o = json.load(open(sys.argv[1])).get("help") or {}
j, p, d, q, b = o.get("judge") or {}, o.get("plan") or {}, o.get("drop") or {}, o.get("q"), o.get("ob")
w = o.get("w5") or {}
side = (q is None and b is None) or (bool(q and b) and 0 <= q[0] - b[2] <= 14 and abs((q[1] + q[3]) / 2 - (b[1] + b[3]) / 2) <= 3)
good = lambda x, secs, n, rows: x.get("open") is True and x.get("z") == 96 and x.get("secs") == secs and x.get("imgs") == n and x.get("ok") == n and x.get("rows") == rows and x.get("wide") is True
ok = o.get("api") is True and o.get("qTxt") == "!" and side and o.get("closed") is True \
     and good(j, ["① 読み込む画像", "② 買い目予約", "③ 結果入力", "④ 結果記録"], 10, 0) and good(p, ["読み込む画像", "作戦会議でできること"], 5, 0) \
     and good(d, ["遊び方", "色と当たり", "激馬熱馬の瞬間", "射的抽選"], 0, 8) \
     and good(w, ["① 5レースを入れる", "② 予算と買う馬", "③ 買い目予約", "④ 結果入力", "⑤ 結果記録", "全部的中の演出", "思い出"], 7, 0)
print("judge %s/%s plan %s/%s drop %s rows w5 %s/%s / ! %s btn %s closed %s -> %s" % (j.get("ok"), j.get("imgs"), p.get("ok"), p.get("imgs"), d.get("rows"), w.get("ok"), w.get("imgs"), q, b, o.get("closed"), "OK" if ok else "CHECK " + json.dumps(o, ensure_ascii=False)[:500]))
'
PTNPY='
import json, sys
o = json.load(open(sys.argv[1])).get("ptNote") or {}
rv, pl, ks, hd, kl = o.get("rv"), o.get("plan"), o.get("kise"), o.get("hd"), o.get("kl")
lap = lambda a, b: bool(a and b) and a[2] > b[0] and a[0] < b[2] and a[3] > b[1] and a[1] < b[3]
line = bool(rv and kl) and abs(rv[1] - kl[1]) <= 1 and abs(rv[3] - kl[3]) <= 1
place = bool(rv and pl and ks) and rv[1] > pl[1] and not lap(rv, ks) and ((o.get("rvDk") is True and bool(hd) and rv[3] <= hd[3] and line and bool(o.get("pk"))) or (o.get("rvDk") is False and ks[1] >= rv[3]))
ok = o.get("api") is True and o.get("open") is True and o.get("z") == 72 and "Hiragino" in (o.get("ff") or "") and o.get("h2") == "お世話をしてポイント大量ゲットを目指そう！" \
     and o.get("secs") == ["トレーニングセンター", "TENGERカードバトル", "ポイントを購入"] and o.get("buys") == o.get("buysWant") and o.get("buysWant") in (7, 8, 9) and o.get("rt") in ("none", "1") and o.get("closed") is True \
     and o.get("rvTxt") == "やりたいレースを予約！" and o.get("rvSame") is True and place
print("note open %s z %s secs %d buys %s/%s roulette %s closed %s / rv %s dock %s plan %s kise %s label %s line %s pk %s -> %s" % (o.get("open"), o.get("z"), len(o.get("secs") or []), o.get("buys"), o.get("buysWant"), o.get("rt"), o.get("closed"), rv, o.get("rvDk"), pl, ks, kl, line, o.get("pk"), "OK" if ok else "CHECK " + json.dumps(o, ensure_ascii=False)[:500]))
'
# 第4.239版：架空の 出馬表（日付ごとの 開催場の ボタン・「開催選択へ レース選択へ」・1R〜12R の 切りかえ・「5回京都7日」・「12R 3歳以上 2勝クラス」）を 本物の Vision で 読んだ 結果
CARDPY='
import json, sys
o = json.load(open(sys.argv[1])).get("ocrcard") or {}; g = o.get("g_card") or {}; h = o.get("h_card") or {}
ok = g.get("venue") == "京都" and g.get("r") == 12 and g.get("rname") == "3歳以上2勝クラス" and g.get("dist") == 1200 and g.get("start") == "16:15" and g.get("date") == "2026-11-28" \
     and h.get("venue") == "京都" and h.get("r") == 11 and h.get("rname") == "テンゲルステークス" and h.get("dist") == 1600 and h.get("start") == "15:35"
f = lambda d: "%s %sR %s %sm %s %s" % (d.get("venue"), d.get("r"), d.get("rname"), d.get("dist"), d.get("start"), d.get("date"))
print("g_card %s / h_card %s -> %s" % (f(g), f(h), "OK" if ok else "CHECK " + json.dumps(o, ensure_ascii=False)[:500]))
'
# 第4.241版：架空の あすの 出馬表（i_card）を 本物の Vision で 読んだ 結果（日付は 見出しの 2026-11-29・発走 09:55・上の 時計 21:55 は 発走に しない・締切の 言葉 なし）
NEXTPY='
import json, sys
d = json.load(open(sys.argv[1])).get("ocrnext") or {}
ok = d.get("venue") == "東京" and d.get("r") == 2 and d.get("rname") == "2歳未勝利" and d.get("date") == "2026-11-29" and d.get("dist") == 1400 and d.get("start") == "09:55" and d.get("closed") is None
print("i_card %s %sR %s %sm %s %s closed %s -> %s" % (d.get("venue"), d.get("r"), d.get("rname"), d.get("dist"), d.get("start"), d.get("date"), d.get("closed"), "OK" if ok else "CHECK " + json.dumps(d, ensure_ascii=False)[:400]))
'
# 第4.247版：架空の オッズの 画面（j_odds：iPhone・j_odds_a：Android・j_odds_pc：パソコン・j_odds_fin：締切の あと）を 本物の Vision で 読んだ 結果
#   （下の 注意書きの「発売締切」「最終オッズ」では 締切済みに しない・端末の 時計 15:34 を 発走に しない・締切の あとの 見出し「最終オッズ」は 締切済み）
ODDSPY='
import json, sys
o = json.load(open(sys.argv[1])).get("ocrodds") or {}
want = {"j_odds": None, "j_odds_a": None, "j_odds_pc": None, "j_odds_fin": "最終オッズ"}
ok = all((o.get(k) or {}).get("closed") == w and (o.get(k) or {}).get("start") is None and (o.get(k) or {}).get("r") == 12 and (o.get(k) or {}).get("venue") == "東京" for k, w in want.items())
f = lambda k: "%s closed %s start %s %s%sR %s" % (k, (o.get(k) or {}).get("closed"), (o.get(k) or {}).get("start"), (o.get(k) or {}).get("venue"), (o.get(k) or {}).get("r"), (o.get(k) or {}).get("date"))
e = lambda k: " ".join("[%s %s %s]" % (x[0], x[1], x[2]) for x in ((o.get(k) or {}).get("edge") or [])[:6])
print(" / ".join(f(k) for k in want) + " / edge android %s / pc %s" % (e("j_odds_a"), e("j_odds_pc")) + " -> " + ("OK" if ok else "CHECK " + json.dumps(o, ensure_ascii=False)[:500]))      # 第4.248版：上と 下の はしの 字も 出す
'
# 第4.251版（まさちゃん 11/29 22:58：東京の 7R は 馬場・8R は 3連単1位が 読めなかった）：架空の 出馬表（k_card：「天候:晴 ダート:良」）と 3連単の 人気順（m_tri）を 本物の Vision で 読んだ 結果
#   → 馬場 良・東京 7R ／ 3連単 1位 6-2-10（18.5）・5位 2-10-6（41.3）・10位 6-10-7（84）。読めた 字から 馬場・1位の 行を わざと 消しても 切り取って 読み直して もどる（fixB・fixT）
JRAPY='
import json, sys
o = json.load(open(sys.argv[1])).get("ocrjra") or {}
k, m, fb, ft = o.get("k") or {}, o.get("m") or {}, o.get("fixB") or {}, o.get("fixT") or {}
s1 = lambda x: (x or {}).get("s1") or {}
want1, want5, want10 = {"combo": "6-2-10", "odds": 18.5}, {"combo": "2-10-6", "odds": 41.3}, {"combo": "6-10-7", "odds": 84}
ok = k.get("baba") == "良" and k.get("r") == 7 and k.get("venue") == "東京" and s1(m) == want1 and m.get("s5") == want5 and m.get("s10") == want10 \
     and fb.get("baba") == "良" and ((fb.get("re") or {}).get("baba") or {}).get("hit") == 1 and s1(ft) == want1 and ((ft.get("re") or {}).get("tri") or {}).get("hit") == 1
st = "OK" if ok else ("SKIP " + str(o.get("skipped")) if o.get("skipped") else "CHECK " + json.dumps(o, ensure_ascii=False)[:700])
print("k_card baba %s %s%sR / m_tri s1 %s s5 %s s10 %s / reread baba %s %s / reread top %s %s -> %s" % (k.get("baba"), k.get("venue"), k.get("r"), s1(m), m.get("s5"), m.get("s10"), fb.get("baba"), json.dumps(fb.get("re")), s1(ft), json.dumps(ft.get("re")), st))
'
# 第4.255版（まさちゃん 11/30 20:49：南関東の 公式アプリの 人気順の 画面で 三連単が 読めない）：その 形の 架空の 画面（n_spat_*）を 本物の Vision で 読んだ 結果
#   → 三連単 1位 10-2-1（48.4）・5位 1-2-10（66.1）・10位 10-2-7（82.5）／三連複の 表の 下でも 同じ／3枚 いっしょに 大井 12R・重・12頭・ダート2000m・発走 20:50・単勝 12頭（2番 3.1・11番 242.7）
SPATPY='
import json, sys
o = json.load(open(sys.argv[1])).get("ocrspat") or {}
t, x, a = o.get("tri") or {}, o.get("trx") or {}, o.get("all") or {}
w1, w5, w10 = {"combo": "10-2-1", "odds": 48.4}, {"combo": "1-2-10", "odds": 66.1}, {"combo": "10-2-7", "odds": 82.5}
ok = t.get("s1") == w1 and t.get("s5") == w5 and t.get("s10") == w10 and x.get("s1") == w1 and x.get("s5") == w5 and x.get("s10") == w10 \
     and a.get("venue") == "大井" and a.get("r") == 12 and a.get("baba") == "重" and a.get("n") == 12 and a.get("dist") == 2000 and a.get("start") == "20:50" and not a.get("closed") \
     and a.get("horses") == 12 and a.get("t2") == 3.1 and a.get("t11") == 242.7 and a.get("s1") == w1 and a.get("s5") == w5 and a.get("s10") == w10
st = "OK" if ok else ("SKIP " + str(o.get("skipped")) if o.get("skipped") else "CHECK " + json.dumps({"tri": t, "trx": x, "all": a}, ensure_ascii=False)[:900])
L = o.get("lines") or []; X = o.get("xlines") or []
print("tri s1 %s s5 %s s10 %s re %s / trx s1 %s s5 %s re %s / all %s%sR %s %s頭 %s%sm %s 単勝%s頭 s5 %s re %s / ms %s / lines %d: %s / trx %s lines %d: %s -> %s" % (t.get("s1"), t.get("s5"), t.get("s10"), json.dumps(t.get("re")), x.get("s1"), x.get("s5"), json.dumps(x.get("re")), a.get("venue"), a.get("r"), a.get("baba"), a.get("n"), a.get("surface"), a.get("dist"), a.get("start"), a.get("horses"), a.get("s5"), json.dumps(a.get("re")), json.dumps(o.get("ms")), len(L), " | ".join(l[0] for l in L[:24]), o.get("xsize"), len(X), " | ".join(l[0] for l in X[:70]), st))
'
# 第4.256版：3連単の 欠けた 組番（ocrhole：わざと 消した 1位・5位の 数／枠の 色が ちがう「9」・縦に 長い 画像）・判定に いる 項目（ocrband：R・距離・頭数・馬場の 字を 消す）
HOLEPY='
import json, sys
R = json.load(open(sys.argv[1])); o = R.get("ocrhole") or {}; b = R.get("ocrband") or {}
h, x = o.get("hole") or {}, o.get("trx") or {}
w1, w5, w10 = {"combo": "10-2-1", "odds": 48.4}, {"combo": "1-2-10", "odds": 66.1}, {"combo": "10-2-7", "odds": 82.5}
hf = (h.get("re") or {}).get("hole") or {}; xf = (x.get("re") or {}).get("hole") or {}; bf = (b.get("re") or {}).get("band") or {}
ok_h = h.get("s1") == w1 and h.get("s5") == w5 and h.get("s10") == w10 and h.get("n") == 12 and hf.get("waku") == "n" and hf.get("cut") == 0
ok_x = x.get("s1") == w1 and x.get("s5") == w5 and x.get("s10") == w10
ok_b = b.get("r") == 12 and b.get("dist") == 2000 and b.get("n") == 12 and b.get("baba") == "重" and len(b.get("cut") or []) >= 3
ok = ok_h and ok_x and ok_b
st = "OK" if ok else ("SKIP " + str(o.get("skipped") or b.get("skipped")) if (o.get("skipped") or b.get("skipped")) else "CHECK hole %s trx %s band %s" % (ok_h, ok_x, ok_b))
print("hole s1 %s s5 %s s10 %s n %s fix %s info %s clean %s img %s / trx s5 %s fix %s clean %s / band %sR %sm %s頭 %s cut %s fix %s / ms %s %s -> %s" % (
  h.get("s1"), h.get("s5"), h.get("s10"), h.get("n"), json.dumps(h.get("re"), ensure_ascii=False), json.dumps(h.get("info")), json.dumps(h.get("clean"), ensure_ascii=False)[:300], h.get("img"),
  x.get("s5"), json.dumps(x.get("re"), ensure_ascii=False), json.dumps(x.get("clean"), ensure_ascii=False)[:300],
  b.get("r"), b.get("dist"), b.get("n"), b.get("baba"), json.dumps(b.get("cut"), ensure_ascii=False), json.dumps(b.get("re"), ensure_ascii=False), json.dumps(o.get("ms")), b.get("ms"), st))
'
# 第4.269版：中央の 出馬表・オッズの 画面（架空：o_win・o_odds・o_odds_x）を 本物の Vision で 読む → どれも 10R（見出しの「① 10R」・「1OR」・切りかえの 暗い 札）
WINPY='
import json, sys
o = json.load(open(sys.argv[1])).get("ocrwin") or {}
w, q, x, n = (o.get(k) or {} for k in ("o_win", "o_odds", "o_odds_x", "o_win_noR"))
tab = ((x.get("fix") or {}).get("tab") or {})
ok = w.get("r") == 10 and w.get("rname") == "テンゲルステークス" and q.get("r") == 10 and x.get("r") == 10 and tab.get("pick") == 10 and n.get("r") == 10 and len(o.get("cut") or []) >= 1
f = lambda d: "%sR %s %s %sm %s fix %s %sms" % (d.get("r"), d.get("rname"), d.get("venue"), d.get("dist"), d.get("start"), json.dumps(d.get("fix"), ensure_ascii=False)[:260], d.get("ms"))
st = "OK" if ok else ("SKIP" if w.get("skipped") else "CHECK")
print("o_win %s / o_odds %s / o_odds_x %s / noR %s cut %s / raw win %s / raw odds %s -> %s" % (f(w), f(q), f(x), f(n), json.dumps(o.get("cut"), ensure_ascii=False), json.dumps(w.get("raw"), ensure_ascii=False)[:700], json.dumps(q.get("raw"), ensure_ascii=False)[:500], st))
'
# 第4.275版：開催場の 札の 下向きの 印が 線の 絵の 画面（架空：p_spat_cv）を 本物の Vision で 読む → 開催場 船橋・12R・1800m・14頭・稍重（印が かなに 読めても）
CVPY='
import json, sys
o = json.load(open(sys.argv[1])).get("ocrcv") or {}
ok = o.get("venue") == "船橋" and o.get("r") == 12 and o.get("date") == "2026-12-07" and o.get("dist") == 1800 and o.get("n") == 14 and o.get("baba") == "稍重"
st = "OK" if ok else ("SKIP " + str(o.get("skipped")) if o.get("skipped") else "CHECK")
print("%s %sR %s %sm %s頭 %s 発走 %s %sms / raw %s -> %s" % (o.get("venue"), o.get("r"), o.get("date"), o.get("dist"), o.get("n"), o.get("baba"), o.get("start"), o.get("ms"), json.dumps(o.get("raw"), ensure_ascii=False)[:700], st))
'
# 第4.277版：距離が 3けたの 画面（架空：q_spat_900「ダート900m」）を 本物の Vision で 読む → 川崎・2R・900m・ダ・12頭・良（前は 4けた だけ 読めた）
D9PY='
import json, sys
o = json.load(open(sys.argv[1])).get("ocr900") or {}
ok = o.get("venue") == "川崎" and o.get("r") == 2 and o.get("date") == "2026-12-08" and o.get("dist") == 900 and o.get("surface") == "ダ" and o.get("n") == 12 and o.get("baba") == "良"
st = "OK" if ok else ("SKIP " + str(o.get("skipped")) if o.get("skipped") else "CHECK")
print("%s %sR %s %sm %s %s頭 %s 発走 %s %sms / raw %s -> %s" % (o.get("venue"), o.get("r"), o.get("date"), o.get("dist"), o.get("surface"), o.get("n"), o.get("baba"), o.get("start"), o.get("ms"), json.dumps(o.get("raw"), ensure_ascii=False)[:600], st))
'
# 第4.257版：サブスクの 所の 利用規約（Apple の 標準の EULA・Safari で 開く）・プライバシーポリシー（アプリの 中で 重ねて 開く）・このアプリについて の 利用規約
LEGALPY='
import json, sys
o = json.load(open(sys.argv[1])).get("legal") or {}
ok = o.get("win") and o.get("legal") and o.get("href") == "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/" and o.get("target") == "_blank" and o.get("auto") and o.get("about") \
     and o.get("open") and o.get("top") and o.get("txt") and o.get("closed")
print("eula %s target %s auto %s about %s privacy open %s top %s text %s closed %s -> %s" % (o.get("href"), o.get("target"), o.get("auto"), o.get("about"), o.get("open"), o.get("top"), o.get("txt"), o.get("closed"), "OK" if ok else "CHECK " + json.dumps(o, ensure_ascii=False)[:300]))
'
waitfile() { local f="$1" t="${2:-60}" i=0; while [ $i -lt $((t * 4)) ]; do [ -f "$f" ] && return 0; sleep 0.25; i=$((i + 1)); done; return 1; }
shot() {
  local u="$1" name="$2" w="${3:-700}"
  xcrun simctl io "$u" screenshot --type=png "$OUT/shots/$name.png" > /dev/null 2>&1 || return 0
  sips -s format jpeg -s formatOptions 75 --resampleWidth "$w" "$OUT/shots/$name.png" --out "$OUT/shots/$name.jpg" > /dev/null 2>&1 && rm -f "$OUT/shots/$name.png"
}
# 1回分：selftest.js を置いて起動 → 合図（mark）ごとにスクショ → 結果（report）を集める
phase() {
  local U="$1" DEV="$2" PH="$3" W="$4"; shift 4
  local D; D=$(xcrun simctl get_app_container "$U" "$BID" data 2> /dev/null)
  [ -z "$D" ] && { say "   $DEV $PH: app container not found (not installed?)"; return 0; }
  mkdir -p "$D/Documents"; rm -f "$D/Documents"/mark-* "$D/Documents"/report-* "$D/Documents"/ack-*
  # 5回目（第4.169版：テスト版の「ぜんぶ リセット」）だけ：テスト版の 印と 消す しかけ（ci/reset_all.js＝テスト版の index.html の 先頭に 入る ものと 同じ）を 先に 入れる
  { echo "window.__ST_PHASE = $PH; window.__ST_DEVICE = '$DEV';"; if [ "$PH" = "5" ]; then echo "window.__TEST = true;"; cat "$ROOT/ci/reset_all.js"; fi; cat "$ROOT/ci/selftest.js"; } > "$D/Documents/selftest.js"
  cp "$ROOT"/ci/ocr/*.jpg "$D/Documents/" 2> /dev/null   # 画像の読み取りの見本（架空のオッズ画面）
  xcrun simctl launch "$U" "$BID" -tengelSelfTest >> "$OUT/$DEV-launch.txt" 2>&1
  for m in "$@"; do
    case "$m" in
      report-*)
        if waitfile "$D/Documents/$m.json" 90; then cp "$D/Documents/$m.json" "$OUT/$DEV-$m.json"; say "   $DEV $PH: $m"
        else say "   $DEV $PH: $m TIMEOUT"; shot "$U" "$DEV-$PH-timeout-$m" "$W"; break; fi ;;
      *)
        # 第4.256版：points の 前は 画像の 読み取りの 段が 続く（本物の Vision・読み直し：run 238 で 90秒を こえた）→ 7分 待つ
        local tw=90; case "$m" in points|yomi-film) tw=900 ;; esac      # 第4.321版：7分 → 15分（run 334：iPad は 読み取りの 段が 7分を こえた）・第4.327版：読み取りの 段の すぐ 後は yomi-film（run 349：90秒で 止まった）
        if waitfile "$D/Documents/mark-$m.txt" $tw; then sleep 0.8; shot "$U" "$DEV-$PH-$m" "$W"; echo ok > "$D/Documents/ack-$m.txt"
        else say "   $DEV $PH: mark $m TIMEOUT"; shot "$U" "$DEV-$PH-timeout-$m" "$W"; break; fi ;;
    esac
  done
  for f in "$D/Documents"/report-*.json; do [ -f "$f" ] && [ ! -f "$OUT/$DEV-$(basename "$f")" ] && cp "$f" "$OUT/$DEV-$(basename "$f")"; done
  for f in "$D/Documents"/report-crash-*.json; do [ -f "$f" ] && cp "$f" "$OUT/$DEV-$(basename "$f")" && say "   $DEV $PH: CRASH $(basename "$f")"; done
  cp "$D/Library/Application Support/tengel-autobackup.json" "$OUT/$DEV-$PH-autobackup.json" 2> /dev/null
  xcrun simctl terminate "$U" "$BID" > /dev/null 2>&1; sleep 1.5
}
applog() { xcrun simctl spawn "$1" log show --last 15m --style compact --predicate 'process CONTAINS "テンゲル" OR (process CONTAINS "WebContent" AND eventMessage CONTAINS[c] "error")' 2>/dev/null | tail -400 > "$OUT/$2-log.txt"; }

P1="gate-first main ty-ask ty-3t rsv-ok app-note v321-zones rsv-ov fx-push fx-board fx-fz-push fx-fz-result fx-share board-w5 fx-sgd-still fx-sd fx-sd-board fx-gk fx-gk-board rb-nine rb-gear rb-w5 rb-miss rb-ask rb-set ks-judge ks-push ks-board ks-set ks-conf ks-sb-light ks-tengel ks-pack ks-pack-wall ks-news ks-news-big ks-car-sd yomi-film bk points unlock-conf fab-marks plan-soon settings backup about rec rsv-form tc-count numpad w5-edit rv-btn pt-note pt-note-shop help-judge help-plan help-drop help-w5 manual-ov manual-ov-item cb-toy cb-menu cb-net cb-buy cb-game cb-end hbattle-pick hbattle-vs hbattle-draw hbattle-list report-1 manual manual-item report-manual back report-back"
# 第4.332版：素材の 箱：中身が 1バイトも 同じ・一部分（Range）・絵・動画・音・字
PACKPY='
import json, sys
try: o = json.load(open(sys.argv[1]))
except Exception as e: print("no report -> CHECK"); sys.exit(0)
g = o.get("range") or {}; m = o.get("img") or {}; v = o.get("video") or []; a = o.get("audio") or []
ok = o.get("boxes", 0) >= 3 and o.get("files", 0) > 60 and o.get("nbad") == 0 and g.get("s") == [206] * 4 and g.get("same") == [True] * 4 and g.get("c") is True and m.get("n", 0) > 20 and m.get("ok") == m.get("n") and v and all(x[0] > 0 and x[2] == 0 for x in v) and a and all(x > 0 for x in a) and (o.get("font") or [0])[0] > 0 and not o.get("errors")
print("boxes %s files %s bytes %s bad %s %s range %s img %s/%s %s video %s audio %s font %s %sms errors %d -> %s" % (o.get("boxes"), o.get("files"), o.get("bytes"), o.get("nbad"), json.dumps(o.get("bad"), ensure_ascii=False)[:300], json.dumps(g, ensure_ascii=False)[:200], m.get("ok"), m.get("n"), m.get("ng"), v, a, o.get("font"), o.get("ms"), len(o.get("errors") or []), "OK" if ok else "CHECK"))
'
# 第4.335版：まとめてデータを作成の Excel（雛形が 読める・空の 雛形は 断る・小さい Excel が 2レースに・自分で ほどく 所・本物の 画面）
XLPY='
import json, sys
try: o = json.load(open(sys.argv[1]))
except Exception as e: print("no report -> CHECK"); sys.exit(0)
x = o.get("excel") or {}; u = o.get("excelUi") or {}
ok = x.get("ok") is True and x.get("maxp") == 100 and u.get("okRows") == 2 and u.get("row", "").endswith(",1,良,1400,12,2.1,18.5,1,4,2") and len(u.get("btns") or []) == 2 and not [b for b in u["btns"] if "over" in b] and u.get("wide", 9) <= 1
print(json.dumps({k: x.get(k) for k in ("bytes", "blank", "same", "ds", "rows", "exception") if k in x}, ensure_ascii=False)[:330], json.dumps(u, ensure_ascii=False)[:420], "-> OK" if ok else "-> CHECK")
'
# 第4.332版：いそぎの 確かめ（ci/FAST が ある とき だけ）：3通りの 組み立て と 素材の 箱だけ → おわり（10分 くらい。ふだんは 全部）
if [ -f "$ROOT/ci/FAST" ] && [ -n "$IPHONE" ]; then
  xcrun simctl boot "$IPHONE" > /dev/null 2>&1; xcrun simctl bootstatus "$IPHONE" -b > /dev/null 2>&1
  xcrun simctl install "$IPHONE" "$APP" > "$OUT/iphone-install.txt" 2>&1 && say "== iPhone: installed (fast)"
  phase "$IPHONE" iphone 8 700 pack-img bulk-xl report-8; say "   v4.332 pack: $(python3 -c "$PACKPY" "$OUT/iphone-report-8.json" 2>&1)"; say "   v4.335 excel: $(python3 -c "$XLPY" "$OUT/iphone-report-8.json" 2>&1)"
  applog "$IPHONE" iphone; xcrun simctl shutdown "$IPHONE" > /dev/null 2>&1
  find "$HOME/Library/Logs/DiagnosticReports" -name "*.ips" -newer "$S" 2> /dev/null | while read -r f; do grep -q "テンゲル\|AppModule" "$f" && cp "$f" "$OUT/crash-$(basename "$f")"; done
  say "== done (fast)"; exit 0
fi
# 4) iPhone
if [ -n "$IPHONE" ]; then
  xcrun simctl boot "$IPHONE" > /dev/null 2>&1; xcrun simctl bootstatus "$IPHONE" -b > /dev/null 2>&1
  xcrun simctl ui "$IPHONE" appearance light > /dev/null 2>&1
  xcrun simctl install "$IPHONE" "$APP" > "$OUT/iphone-install.txt" 2>&1 && say "== iPhone: installed"
  phase "$IPHONE" iphone 1 700 $P1
  [ -f "$OUT/iphone-report-1.json" ] || say "   iphone 1: no report-1 (stopped before the end) -> CHECK"      # 第4.251版（run 229：印が 出ず とちゅうで 止まった）
  # 第4.170版：本物の 文字認識（Vision）で、見本の 画像（架空の レース）から 馬の 名前（馬番ごと）が 読めたか。12頭の うち 10頭 以上が 見本と 同じ なら OK（読みまちがいは 中身で 見る）
  if [ -f "$OUT/iphone-report-1.json" ]; then
    say "   names: $(python3 -c '
import json, sys
o = json.load(open(sys.argv[1])).get("ocr") or {}; nm = o.get("names") or {}
want = {"1": "サンライズゴールド", "2": "テンゲルクイーン", "3": "ナイトレイン", "4": "ブルーハーバー", "5": "コスモスカイ", "6": "ミラクルアロー", "7": "ハッピーデイズ", "8": "シルバーウィンド", "9": "ドリームキャッチャー", "10": "ロイヤルステップ", "11": "スターダストメモリー", "12": "ラストサムライ"}
same = sum(1 for k, v in want.items() if nm.get(k) == v); bad = {k: nm.get(k) for k in want if nm.get(k) != want[k]}
print("read %d same %d/12 -> %s%s" % (len(nm), same, "OK" if same >= 10 else "CHECK", ("  not same: " + json.dumps(bad, ensure_ascii=False)) if bad else ""))
' "$OUT/iphone-report-1.json" 2>&1)"
    # 第4.227版：まもなく 締切の 架空の 画面（e_soon.jpg）を 本物の Vision で 読む → 締切済みに しない（soon）・上の 時計（17:58）を 発走に しない・9R・12頭
    say "   ocr soon: $(python3 -c '
import json, sys
o = json.load(open(sys.argv[1])).get("ocrsoon") or {}
ok = o.get("closed") is None and o.get("soon") is True and o.get("start") is None and o.get("r") == 9 and o.get("horses") == 12
st = "OK" if ok else ("SKIP " + str(o.get("skipped")) if o.get("skipped") else "CHECK")
miss = [k for k in range(1, 13) if k not in (o.get("nos") or [])]
re_ = o.get("re") or {}
tr = " ".join("%s%s%s:%s" % (t.get("e", ["?"])[0][0], t.get("e", ["", 0])[1], "f" if len(t.get("e", [])) > 2 and t["e"][2] else "", t.get("hit") or ("-" if t.get("ok") else "x")) for t in (o.get("tries") or []))
print("closed %s soon %s start %s r %s dist %s n %s horses %s missing %s reread gaps %s hits %s miss %s tries [%s] -> %s" % (o.get("closed"), o.get("soon"), o.get("start"), o.get("r"), o.get("dist"), o.get("n"), o.get("horses"), miss, re_.get("gaps"), json.dumps(re_.get("hits")), re_.get("miss"), tr, st))
' "$OUT/iphone-report-1.json" 2>&1)"
    # 第4.233版：上に レースの 切りかえ「8R 9R 10R 11R 12R」の ある 架空の 画面（f_tabs.jpg）を 本物の Vision で 読む → 見出しの 11R・開催場 大井・1400m・12頭
    say "   ocr tabs: $(python3 -c '
import json, sys
o = json.load(open(sys.argv[1])).get("ocrtabs") or {}
ok = o.get("r") == 11 and o.get("venue") == "大井" and o.get("dist") == 1400 and o.get("n") == 12 and o.get("horses") == 12
st = "OK" if ok else ("SKIP " + str(o.get("skipped")) if o.get("skipped") else "CHECK")
print("r %s venue %s date %s dist %s n %s baba %s start %s rname %s horses %s top %s -> %s" % (o.get("r"), o.get("venue"), o.get("date"), o.get("dist"), o.get("n"), o.get("baba"), o.get("start"), o.get("rname"), o.get("horses"), json.dumps((o.get("top") or [])[:14], ensure_ascii=False), st))
' "$OUT/iphone-report-1.json" 2>&1)"
    # 第4.239版（まさちゃん 11/28 15:40：作戦会議で 出馬表の 画面から 開催場と R が 読めない）：架空の 出馬表（g_card.jpg・h_card.jpg）を 本物の Vision で 読む →
    #   開催場 京都（「5回京都7日」：前は「ス選択へ」）・12R／11R（1R〜12R の 切りかえ では ない）・レース名「3歳以上2勝クラス」（クラス）／「テンゲルステークス」・距離・発走
    say "   ocr card: $(python3 -c "$CARDPY" "$OUT/iphone-report-1.json" 2>&1)"
    say "   ocr next day: $(python3 -c "$NEXTPY" "$OUT/iphone-report-1.json" 2>&1)"
    say "   ocr odds note: $(python3 -c "$ODDSPY" "$OUT/iphone-report-1.json" 2>&1)"      # 第4.247版：注意書きでは 締切済みに しない・端末の 時計を 発走に しない
    say "   ocr jra: $(python3 -c "$JRAPY" "$OUT/iphone-report-1.json" 2>&1)"      # 第4.251版：馬場・3連単1位（読み直しも）
    say "   ocr spat: $(python3 -c "$SPATPY" "$OUT/iphone-report-1.json" 2>&1)"      # 第4.255版：南関東の 公式アプリの 人気順の 画面（三連単：枠の 色の 四角と 細い 矢印）
    say "   ocr hole: $(python3 -c "$HOLEPY" "$OUT/iphone-report-1.json" 2>&1)"      # 第4.256版：3連単の 欠けた 組番（きれいな 画像で 読み直す）・判定に いる 項目（上・中・下で 読み直す）
    say "   ocr win: $(python3 -c "$WINPY" "$OUT/iphone-report-1.json" 2>&1)"      # 第4.269版：中央の 出馬表・オッズの 画面の 10R（丸数字・「1OR」・切りかえの 暗い 札）
    say "   ocr venue: $(python3 -c "$CVPY" "$OUT/iphone-report-1.json" 2>&1)"      # 第4.275版：開催場の 札の 下向きの 印（線の 絵）が かなに 読めても 開催場
    say "   ocr 900m: $(python3 -c "$D9PY" "$OUT/iphone-report-1.json" 2>&1)"      # 第4.277版：3けたの 距離（ダート900m）も 読む
    say "   legal: $(python3 -c "$LEGALPY" "$OUT/iphone-report-1.json" 2>&1)"      # 第4.257版：サブスクの 所の 利用規約・プライバシーポリシー
    # 第4.172版：テンゲルBGM は なくした → 本物の WebKit で しかけ（window.TengelBgm）と 設定の 札が 入って いない・爆発の 動画の 形（H.264：第4.171版）を 読める
    say "   bgm: $(python3 -c '
import json, sys
o = json.load(open(sys.argv[1])).get("bgm") or {}
ok = ("has" in o) and (not o.get("has")) and (not o.get("card")) and o.get("h264")
print("tengel-bgm api %s card %s (none expected) h264 %s -> %s" % (o.get("has"), o.get("card"), o.get("h264") or "-", "OK" if ok else "CHECK"))
' "$OUT/iphone-report-1.json" 2>&1)"
    # 第4.327版：判定の演出（yomi.js）：先に 読む 間は 何も 出ない → 判定が 分かった 瞬間に 出る → 動画（操作なしで 動きだす・1.6秒の 所まで ちょうどの 速さで 進む：GitHub の Mac が こんでいると 2.8秒 かかった 回が ある〈run 358〉ので 3.6秒まで）→ 判定へ 1回 → 消える（にせものの 素材：kisekae/yomi_dummy.py）
    say "   yomi: $(python3 -c '
import json, sys
o = json.load(open(sys.argv[1])).get("yomi") or {}
ph = [x[0] for x in (o.get("ph") or []) if x[0] and not x[0].startswith("load")]; b = o.get("box") or [0] * 6
ok = (o.get("has") is True and o.get("quiet") is True and o.get("cov") is False and ph == ["openC2", "filmC2", "outC2"] and o.get("phase") == "film" and o.get("src") == "ym_02_C2.mp4" and 1.55 < (o.get("at") or 0) < 2.2 and 1300 < (o.get("took") or 0) < 3600
      and o.get("run") is True and (o.get("popa") if o.get("popa") is not None else 1) < 0.05 and o.get("land") == 1 and o.get("done") is True and o.get("left") is False and o.get("srcAfter") is None and o.get("hit") is True and (o.get("op") or 0) > 0.95
      and abs(b[2] * 16 - b[3] * 9) < 40 and b[2] <= b[4] + 1 and str(o.get("mask") or "").startswith("linear-gradient") and o.get("sb") == "#DCDCC6")
if o.get("has") is False: print("no art (off) row %s overlay %s -> %s" % (o.get("row"), o.get("busy"), "OK" if o.get("row") is False and o.get("busy") is False else "CHECK")); sys.exit()
print("%s box %s at %ss took %sms snd %s rvfc %s w %s -> %s" % (o.get("ph"), b, o.get("at"), o.get("took"), o.get("snd"), o.get("rvfc"), o.get("vw"), "OK" if ok else "CHECK " + json.dumps(o, ensure_ascii=False)[:700]))
' "$OUT/iphone-report-1.json" 2>&1)"
    # 第4.327版：「買い目を予約」だけの 画面（#bkOv）：画面 いっぱい・ゾーンごとの 大きい ボタン・買い目の カードが 中に 入る → 閉じると もとの 所へ
    say "   bk: $(python3 -c '
import json, sys
o = json.load(open(sys.argv[1])).get("bk") or {}
if o.get("has") is False: print("no page (off) -> OK"); sys.exit()
s = o.get("size") or [0, 0]
ok = o.get("open") is True and o.get("cover") == [True, True, True] and o.get("head") == "買い目を予約" and (o.get("zones") or 0) >= 2 and o.get("btn") == o.get("zones") and o.get("card") is True and s[0] > 250 and s[1] >= 44 and o.get("fit") is True and (not o.get("pick") or o.get("cardHid") is True) and o.get("closed") is True and 0 <= (o.get("gap") if o.get("gap") is not None else -1) <= 16
print("%s / %s ask %s zones %s buttons %s (reserved %s) size %s cover %s closed %s gap %s -> %s" % (o.get("head"), o.get("race"), o.get("pick"), o.get("zones"), o.get("btn"), o.get("on"), s, o.get("cover"), o.get("closed"), o.get("gap"), "OK" if ok else "CHECK " + json.dumps(o, ensure_ascii=False)[:600]))
' "$OUT/iphone-report-1.json" 2>&1)"
    # 第4.299版：カットインの 炎（WebGL の 作り方が 通る・1こま 描ける）。CI は 絵なし なので カットインは 出ない → しかけ だけ
    #   第4.300版：帯の 炎（2つめの WebGL）も・第4.301版：雷は なくした
    say "   cutin fx: $(python3 -c '
import json, sys
o = json.load(open(sys.argv[1])).get("cutinFx") or {}
px = o.get("px") or []; pb = o.get("pxb") or []
ok = o.get("gl") is True and len(px) == 4 and px[3] > 0 and o.get("err") == 0 and o.get("glb") is True and len(pb) == 4 and pb[3] > 0 and o.get("errb") == 0
print("gl %s px %s err %s / band gl %s px %s err %s -> %s" % (o.get("gl"), px, o.get("err"), o.get("glb"), pb, o.get("errb"), "OK" if ok else "CHECK"))
' "$OUT/iphone-report-1.json" 2>&1)"
  fi
  [ -f "$OUT/iphone-report-1.json" ] && say "   card battle: $(python3 -c "$CBPY" "$OUT/iphone-report-1.json" 2>&1)"
  # 第4.218版：着せ替えの 見本（タップした 壁紙＝招き馬の PUSH と 結果ボード・架空の レース）が 本物の WebKit で その 行の 下に 出る・押せない・もう一度 押すと 閉じる
  [ -f "$OUT/iphone-report-1.json" ] && say "   kisekae sample: $(python3 -c '
import json, sys
k = json.load(open(sys.argv[1])).get("kisekae") or {}; c = k.get("conf") or {}; p = c.get("pv") or {}
push = (p.get("push") or "").split(); board = (p.get("board") or "").split(); rows = [str(r).replace(" ", "") for r in (p.get("rows") or [])]
ok = p.get("id") == "lucky" and p.get("after") == "lucky" and "kb" in push and p.get("tab") == "-1" and p.get("inert") is True and board == ["rb", "hit", "t-lucky"] \
     and rows == ["馬単的中6→2", "馬連的中2-6", "3連単不的中"] and abs((p.get("w") or 0) - (p.get("gw") or -9)) <= 2 and (p.get("sw") or 0) > 100 and (p.get("sh") or 0) > (p.get("sw") or 0) \
     and 0.2 < (p.get("k") or 0) < 0.6 and p.get("below") is True and (p.get("scrollW") or 999) <= 440 and c.get("pvClosed") is True
print("pv %s after %s push %s board %s rows %d size %sx%s k %s inert %s tab %s closed %s wait %sms -> %s" % (p.get("id"), p.get("after"), p.get("push"), p.get("board"), len(rows), p.get("sw"), p.get("sh"), p.get("k"), p.get("inert"), p.get("tab"), c.get("pvClosed"), p.get("wait"), "OK" if ok else "CHECK " + json.dumps(c, ensure_ascii=False)[:400]))
' "$OUT/iphone-report-1.json" 2>&1)"
  # 第4.219版：上の絵（マスター帯）は 見えて いる 間 だけ 動く（本物の WebKit で：一番 上・下へ スクロール・もどす・画面 ぜんぶを おおう 窓・タップで 閉じる）
  [ -f "$OUT/iphone-report-1.json" ] && say "   kisekae seen: $(python3 -c '
import json, sys
k = json.load(open(sys.argv[1])).get("kisekae") or {}; s = k.get("seen") or {}
t, d, b, c, o = (s.get(x) or {} for x in ("top", "down", "back", "cover", "open"))
n = t.get("run") or 0
ok = n > 0 and t.get("pause") is False and d.get("pause") is True and d.get("run") == 0 and (d.get("bottom") or 0) < 0 and b.get("pause") is False and b.get("run") == n \
     and c.get("pause") is True and c.get("run") == 0 and o.get("pause") is False and o.get("run") == n and (o.get("ms") or 9999) < 1500
# ログインボーナスの 窓（出た ときだけ）：窓の 下では 止まる → OK で 閉じると すぐ 動く
# 第4.264版：受け取る を タップした とき ポイントが 入る（tengel:wallet）→ 夕焼けの まま（selftest.js が 0P で 解放ずみに して おく：ks）
lg = k.get("lg"); l0 = (lg or {}).get("before") or {}; l1 = (lg or {}).get("after") or {}
lgok = not lg or lg.get("skip") is True or (l0.get("pause") is True and l0.get("run") == 0 and l1.get("pause") is False and (l1.get("run") or 0) > 0 and (l1.get("ms") or 9999) < 1500 and l1.get("gone") is True and l1.get("ks", "sunset") == "sunset")
lgs = "none" if not lg else "skip" if lg.get("skip") else "pause %s run %s / OK tap run %s %sms ks %s" % (l0.get("pause"), l0.get("run"), l1.get("run"), l1.get("ms"), l1.get("ks"))
print("top run %s / down pause %s run %s / back run %s / cover pause %s run %s / tap-close run %s %sms / login-bonus %s -> %s" % (n, d.get("pause"), d.get("run"), b.get("run"), c.get("pause"), c.get("run"), o.get("run"), o.get("ms"), lgs, "OK" if ok and lgok else "CHECK " + json.dumps({"seen": s, "lg": lg}, ensure_ascii=False)[:360]))
' "$OUT/iphone-report-1.json" 2>&1)"
  # 第4.234版：競馬新聞の 上の絵の 馬券の 数字（本物の WebKit で：字は Kaisei Tokumin・数字の 層の 動きの 1回りごとに かわる・止めて いる 間は かわらない）
  [ -f "$OUT/iphone-report-1.json" ] && say "   news tickets: $(python3 -c '
import json, re, sys
k = json.load(open(sys.argv[1])).get("kisekae") or {}; n = k.get("newsTk") or {}; an = n.get("anim") or []
ok = bool(n) and re.fullmatch(r"([1-9]|1[0-6])( ([1-9]|1[0-6])){4}", n.get("first") or "") is not None and bool(an) and an[0][0] == "kbnsTk" and an[0][2] == 7000 \
     and n.get("font") is True and "Kaisei Tokumin" in (n.get("ff") or "") and (n.get("changes") or 0) >= 4 and not n.get("bad") and n.get("pauseSame") is True
print("first %s anim %s font %s changes %s bad %s pause-same %s -> %s" % (n.get("first"), an[:1], n.get("font"), n.get("changes"), (n.get("bad") or [])[:2], n.get("pauseSame"), "OK" if ok else "CHECK"))
' "$OUT/iphone-report-1.json" 2>&1)"
  # 第4.253版：競馬新聞の デカ的中の ボードの 見出し（黒い 題字の 箱の 中に 虹の 字：前は 箱だけ ぬって 字が すきとおって いた）。写真は shots/iphone-1-ks-news-big.jpg
  [ -f "$OUT/iphone-report-1.json" ] && say "   news big title: $(python3 -c '
import json, sys
k = json.load(open(sys.argv[1])).get("kisekae") or {}; n = k.get("newsBig") or {}
clip = (n.get("clip") or "").replace(" ", "")
ok = bool(n) and n.get("t") == "デカ的中!!" and "t-news" in (n.get("rb") or "") and clip.startswith("text,") and "gradient" in (n.get("img") or "") and n.get("col") == "rgba(0, 0, 0, 0)" and str(n.get("op")) == "1" and (n.get("r") or [0, 0, 0, 0])[2] > 60
print("title %s clip %s img %s bg %s rect %s -> %s" % (n.get("t"), n.get("clip"), (n.get("img") or "")[:24], n.get("bgc"), n.get("r"), "OK" if ok else "CHECK"))
' "$OUT/iphone-report-1.json" 2>&1)"
  # 第4.253版：メリーゴーランドの 極ど的中の ボードの 見出し（白い 札の 中に 虹の 字・全角の「！」が 細い 字体〈Cherry Bomb One〉なので「！！！」を つめない：前は 重なって いた）。写真は shots/iphone-1-ks-car-sd.jpg
  [ -f "$OUT/iphone-report-1.json" ] && say "   carousel sd title: $(python3 -c '
import json, sys
k = json.load(open(sys.argv[1])).get("kisekae") or {}; c = k.get("carSd") or {}
clip = (c.get("clip") or "").replace(" ", "")
fs = c.get("fs") or 0
ok = bool(c) and c.get("t") == "ど的中！！！" and "t-carousel" in (c.get("rb") or "") and clip.startswith("text,") and c.get("col") == "rgba(0, 0, 0, 0)" \
     and c.get("font") is True and "Cherry Bomb One" in (c.get("ff") or "") and c.get("ls") in ("0px", "normal") and c.get("mr") == "0px" and fs > 0 and (c.get("bx") or 0) >= 0.5 * fs
print("title %s clip %s font %s marks %spx/%spx spacing %s right %s -> %s" % (c.get("t"), c.get("clip"), c.get("font"), c.get("bx"), fs, c.get("ls"), c.get("mr"), "OK" if ok else "CHECK"))
' "$OUT/iphone-report-1.json" 2>&1)"
  # 第4.225版：ダブルタップで 拡大しない・字の 選択を 出さない（ぜんぶの 所が manipulation・字は 選べない・長押しの 吹き出し なし・入力欄と pre は 選べる）
  [ -f "$OUT/iphone-report-1.json" ] && say "   touch: $(python3 -c '
import json, sys
t = json.load(open(sys.argv[1])).get("touch") or {}
ok = t.get("ta") == "manipulation" and t.get("btn") == "manipulation" and t.get("us") == "none" and t.get("tc") in ("none", "") and t.get("inp") == "text" and t.get("pre") == "text"
print("%s / %s" % (json.dumps(t, ensure_ascii=False), "OK" if ok else "CHECK"))
' "$OUT/iphone-report-1.json" 2>&1)"
  # 第4.224版：時計・電池の 帯（ステータスバー）＝ 上の 帯の いちばん 上の 色（いつもの・夕焼け・牧場〈明るい 帯 → 黒い 字〉・マスター帯・いつもの に もどす）。
  #   アプリが 塗った 色（tint）・Webの 画面が 送った 色（js）・はかり直した 色（now）が 同じ・字の 白／黒（statusBarStyle 1 白・3 黒）
  [ -f "$OUT/iphone-report-1.json" ] && say "   status bar: $(python3 -c '
import json, sys
k = json.load(open(sys.argv[1])).get("kisekae") or {}; s = k.get("sb") or {}
want = {"first": True, "sunset": True, "ranch": False, "tengel": True, "back": True}
out, ok = [], True
for name, white in want.items():
    e = s.get(name) or {}; js = e.get("js") or {}; now = e.get("now") or {}; t = e.get("tint") or {}
    good = bool(js.get("color")) and js.get("color") == now.get("color") == t.get("color") and js.get("light") is white and t.get("light") is white and e.get("style") == (1 if white else 3)
    ok = ok and good
    out.append("%s %s %s style %s%s" % (name, t.get("color"), "W" if t.get("light") else "K", e.get("style"), "" if good else "!"))
ok = ok and ((s.get("first") or {}).get("tint") or {}).get("color") == "#16203D" and ((s.get("back") or {}).get("tint") or {}).get("color") == "#16203D"
print(" / ".join(out) + " -> " + ("OK" if ok else "CHECK " + json.dumps(s, ensure_ascii=False)[:700]))
' "$OUT/iphone-report-1.json" 2>&1)"
  # 第4.212版：値段（初回 5,000P・読み込み 400P → 第4.230版：800P・5連も 1レース 800P → 第4.261版：初回 8,000P・読み込み 1,000P・5連も 1レース 1,000P・マザーデータの 枠 23,000P・おもちゃ 3,000P）・Pカスタムの「おもちゃを購入」（2つ）・
  #   設定の「古い台帳をリセットする」の カード（バックアップの すぐ 下・注意書き）・まとめて 消す 口（TengelLocal.delBets）が 本物の アプリの 画面に ある
  [ -f "$OUT/iphone-report-1.json" ] && say "   v212: $(python3 -c '
import json, sys
r = json.load(open(sys.argv[1])); v = r.get("v212") or {}; c = v.get("cost") or {}
toys = [[t.get("id"), t.get("name")] for t in (v.get("toys") or [])]
old = v.get("old") or ""
ok = c.get("gift") == 8000 and c.get("read") == 1000 and c.get("w5") == 1000 and c.get("slot") == 23000 and c.get("toy") == 3000 and toys == [["drop", "お世話チャレンジ"], ["cb", "TENGERカードバトル"]] and v.get("toyItems") == 2 \
     and "古い台帳をリセットする" in old and "3年たった記録と履歴は、自動でリセットされるよ" in old and v.get("oldAfterBackup") is True and v.get("oldApi") == "object" and v.get("delBets") == "function" and not v.get("error")
print("cost %s toys %s toy-items %s old-card %s after-backup %s api %s delBets %s auto-line %s -> %s" % (c, [t[0] for t in toys], v.get("toyItems"), bool(old), v.get("oldAfterBackup"), v.get("oldApi"), v.get("delBets"), ((v.get("oldState") or {}).get("f") or {}).get("line"), "OK" if ok else "CHECK " + json.dumps(v, ensure_ascii=False)[:300]))
' "$OUT/iphone-report-1.json" 2>&1)"
  # 第4.220版：Pカスタムの 解放の 確認（マザーデータ②・23,000P）は 名前・説明の 下に 1列（名前は 項目の はば いっぱい・1行・ボタンは 項目の 中・
  #   「（今 △P）」は ひとまとまり）・「やめる」で 閉じて ポイントは そのまま（前は 名前・説明の はばが 0 に なり 1文字ずつ 縦に ならんで いた）
  [ -f "$OUT/iphone-report-1.json" ] && say "   unlock confirm: $(python3 -c '
import json, sys
v = json.load(open(sys.argv[1])).get("v220") or {}
it, pn, pd, go, no, nw, ls = (v.get(x) or [0, 0, 0, 0] for x in ("item", "pn", "pd", "go", "no", "now", "list"))
inner = v.get("inner") or 0; lh = v.get("lh") or 20; nlh = v.get("nlh") or 20; tx = v.get("text") or ""
one = pn[3] <= lh * 1.6
ok = "cf" in (v.get("cls") or "").split() and inner > 0 and pn[2] >= inner - 1 and pd[2] >= inner - 1 and one and go[1] >= pd[1] + pd[3] - 1 and no[1] >= go[1] \
     and go[0] >= it[0] and go[0] + go[2] <= it[0] + it[2] and no[0] >= it[0] and no[0] + no[2] <= it[0] + it[2] and it[0] + it[2] <= ls[0] + ls[2] + 1 \
     and v.get("now") is not None and nw[3] <= nlh * 1.6 and tx.startswith("23,000Pを使って解放する（今 ") and "\n" not in tx and v.get("closed") is True and v.get("same") is True and not v.get("error")
print("item %s name %s/%s 1-line %s go %s now %s text %s closed %s points-same %s -> %s" % (it, pn[2], inner, one, go, nw, tx, v.get("closed"), v.get("same"), "OK" if ok else "CHECK " + json.dumps(v, ensure_ascii=False)[:360]))
' "$OUT/iphone-report-1.json" 2>&1)"
  [ -f "$OUT/iphone-report-1.json" ] && say "   fab marks: $(python3 -c "$V221PY" "$OUT/iphone-report-1.json" 2>&1)"
  [ -f "$OUT/iphone-report-1.json" ] && say "   care recorder: $(python3 -c "$RECPY" "$OUT/iphone-report-1.json" 2>&1)"
  [ -f "$OUT/iphone-report-1.json" ] && say "   care recorder 2: $(python3 -c "$REC2PY" "$OUT/iphone-report-1.json" 2>&1)"
  [ -f "$OUT/iphone-report-1.json" ] && say "   v4.323 training and race: $(python3 -c "$TCRPY" "$OUT/iphone-report-1.json" 2>&1)"
  [ -f "$OUT/iphone-report-1.json" ] && say "   v4.330 horse battle: $(python3 -c "$HBPY" "$OUT/iphone-report-1.json" 2>&1)"
  [ -f "$OUT/iphone-report-1.json" ] && say "   v4.331 check: $(python3 -c "$CKPY" "$OUT/iphone-report-1.json" 2>&1)"
  [ -f "$OUT/iphone-report-1.json" ] && say "   audio quiet: $(python3 -c "$AUDPY" "$OUT/iphone-report-1.json" 2>&1)"
  [ -f "$OUT/iphone-report-1.json" ] && say "   audio tap: $(python3 -c "$TAPPY" "$OUT/iphone-report-1.json" 2>&1)"
  [ -f "$OUT/iphone-report-1.json" ] && say "   numpad: $(python3 -c "$NUMPY" "$OUT/iphone-report-1.json" 2>&1)"
  [ -f "$OUT/iphone-report-1.json" ] && say "   w5 notify time: $(python3 -c "$NTFPY" "$OUT/iphone-report-1.json" 2>&1)"
  [ -f "$OUT/iphone-report-1.json" ] && say "   pick bet type first: $(python3 -c "$TYPY" "$OUT/iphone-report-1.json" 2>&1)"
  [ -f "$OUT/iphone-report-1.json" ] && say "   v4.336 judge: $(python3 -c "$TENPY" "$OUT/iphone-report-1.json" 2>&1)"
  [ -f "$OUT/iphone-report-1.json" ] && say "   reserve popup and in-app note: $(python3 -c "$ROKPY" "$OUT/iphone-report-1.json" 2>&1)"
  [ -f "$OUT/iphone-report-1.json" ] && say "   v4.321 zones and prices: $(python3 -c "$V321PY" "$OUT/iphone-report-1.json" 2>&1)"
  [ -f "$OUT/iphone-report-1.json" ] && say "   w5 edit in page: $(python3 -c "$W5EPY" "$OUT/iphone-report-1.json" 2>&1)"
  [ -f "$OUT/iphone-report-1.json" ] && say "   fab hide: $(python3 -c "$FABPY" "$OUT/iphone-report-1.json" 2>&1)"
  [ -f "$OUT/iphone-report-1.json" ] && say "   pt note: $(python3 -c "$PTNPY" "$OUT/iphone-report-1.json" 2>&1)"
  [ -f "$OUT/iphone-report-1.json" ] && say "   help: $(python3 -c "$HELPPY" "$OUT/iphone-report-1.json" 2>&1)"
  [ -f "$OUT/iphone-report-1.json" ] && say "   share: $(python3 -c "$SHAREPY" "$OUT/iphone-report-1.json" 2>&1)"
  [ -f "$OUT/iphone-report-1.json" ] && say "   v4.325 boards: $(python3 -c "$B325PY" "$OUT/iphone-report-1.json" 2>&1)"
  [ -f "$OUT/iphone-report-1.json" ] && say "   v4.329 result boards: $(python3 -c "$RBPY" "$OUT/iphone-report-1.json" 2>&1)"
  [ -f "$OUT/iphone-report-1.json" ] && say "   ocr apps: $(python3 -c "$APPSPY" "$OUT/iphone-report-1.json" 2>&1)"      # 第4.316版
  [ -f "$OUT/iphone-report-1.json" ] && say "   ocr new: $(python3 -c "$NEWPY" "$OUT/iphone-report-1.json" "$ROOT/ci/ocr/u_expect.json" 2>&1)"      # 第4.317版
  [ -f "$OUT/iphone-report-1.json" ] && say "   ocr fuzz: $(python3 -c "$FZPY" "$OUT/iphone-report-1.json" "$ROOT/ci/ocr/fz_expect.json" 2>&1)"      # 第4.317版：いろいろな 形 16通り
  phase "$IPHONE" iphone 2 700 report-2
  # 第4.191版：時計の 番人：アプリの 時計（Clock.swift）が 届く・電源を 入れてからの 時間が 進む・アプリを 開き直しても 起動の 番号（boot）と 端末の 番号（dev）は 同じ・
  #   アプリの 番号（proc）は かわる・Webの 画面（TengelClock）は 1回目 first／ok・2回目 ok（同じ 起動）。boot が 空（iOS が 見せない）でも ほかが 合えば OK（その ときは 番号なしで 見はる）
  if [ -f "$OUT/iphone-report-1.json" ] && [ -f "$OUT/iphone-report-2.json" ]; then
    say "   clock: $(python3 -c '
import json, sys
r1 = json.load(open(sys.argv[1])); c1 = r1.get("clock") or {}; c2 = json.load(open(sys.argv[2])).get("clock") or {}
kc = "-34018" in str(((r1.get("wallet") or {}).get("gift") or {}).get("error") or "")      # シミュレーターの 署名なし ビルドは キーチェーンが 使えない（初回プレゼントの しるしも 同じ -34018）→ 端末の 番号は 空で よい
a, b, d = c1.get("a") or {}, c1.get("b") or {}, c2.get("a") or {}
js = c1.get("js") or [0, 0]; s1 = c1.get("st") or {}; s2 = c2.get("st") or {}
wall = isinstance(a.get("wall"), (int, float)) and js[0] - 2000 <= a["wall"] <= js[1] + 2000
# 第4.213版：2回の 読み（a・b）の あいだは、Mac が おそいと 5秒を こえる（run 182 の macOS 26：5.28秒＝アプリの 時計は wall も mono も 同じ だけ 進んで いた）→ 上限は 60秒に して、
#   かわりに「電源を 入れてからの 時間（mono）が 時計（wall）と 同じ だけ 進む（差 0.2秒 まで）」を 見る（Mac の 速さに よらない）
dm = (b.get("mono") or 0) - (a.get("mono") or 0); dw = (b.get("wall") or 0) - (a.get("wall") or 0)
mono = isinstance(a.get("mono"), (int, float)) and a["mono"] > 0 and isinstance(b.get("mono"), (int, float)) and 300 <= dm <= 60000 and abs(dm - dw) <= 200 and isinstance(d.get("mono"), (int, float)) and d["mono"] > b["mono"]
ids = (bool(a.get("dev")) or kc) and a.get("dev") == b.get("dev") == d.get("dev") and a.get("proc") == b.get("proc") and d.get("proc") != a.get("proc") and a.get("boot") == b.get("boot") == d.get("boot")
web = c1.get("has") and c1.get("how") in ("first", "ok", "net") and c2.get("how") in ("ok", "net") and s1.get("dev") == s2.get("dev") == a.get("dev") and abs(c2.get("diff") or 0) < 5000
ok = wall and mono and ids and web
print("wall %s mono %s(+%s ms, wall %+d ms) boot %s dev %s proc %s->%s web %s/%s diff %s -> %s" % (wall, mono, round(dm), round(dm - dw), "yes" if a.get("boot") else "empty", "yes" if a.get("dev") else ("none (keychain -34018 in simulator)" if kc else "NO"), str(a.get("proc"))[:4], str(d.get("proc"))[:4], c1.get("how"), c2.get("how"), c2.get("diff"), "OK" if ok else "CHECK"))
# 第4.212版：インターネットの 時刻（Clock.swift の net）：返事が 届く・Mac の 時計と 15秒 より ずれて いない・Webの 画面は たしかめずみ（u=0・nv あり）。1回目・2回目の 起動の どちらも
n1 = c1.get("net") or {}; n2 = c2.get("net") or {}
okn = all(n.get("ok") is True and isinstance(n.get("rt"), (int, float)) and 0 <= n["rt"] < 8000 for n in (n1, n2)) and all(isinstance(x.get("netDiff"), (int, float)) and abs(x["netDiff"]) < 15000 for x in (c1, c2)) \
      and c1.get("sure") is True and c2.get("sure") is True and (s2.get("u") or 0) == 0 and (s2.get("nv") or 0) > 0
print("   clock net: ok %s/%s why %s/%s rt %s/%s ms diff %s/%s ms sure %s/%s tries %s/%s -> %s" % (n1.get("ok"), n2.get("ok"), n1.get("why") or n1.get("error") or "", n2.get("why") or n2.get("error") or "", round(n1.get("rt") or 0), round(n2.get("rt") or 0), c1.get("netDiff"), c2.get("netDiff"), c1.get("sure"), c2.get("sure"), c1.get("netTries"), c2.get("netTries"), "OK" if okn else "CHECK"))
' "$OUT/iphone-report-1.json" "$OUT/iphone-report-2.json" 2>&1)"
  fi
  phase "$IPHONE" iphone 3 700 offer restored report-3 report-link
  sleep 3; shot "$IPHONE" "iphone-3-link-safari" 700
  # ダークモードで1枚
  xcrun simctl ui "$IPHONE" appearance dark > /dev/null 2>&1
  xcrun simctl launch "$IPHONE" "$BID" > /dev/null 2>&1; sleep 8; shot "$IPHONE" "iphone-dark" 700
  xcrun simctl terminate "$IPHONE" "$BID" > /dev/null 2>&1
  # 7) テスト版の「ぜんぶ リセット」（第4.169版）を 本物の WKWebView で：出す アプリには 消す しかけが ない ので、テストの スクリプトと いっしょに 入れる（phase の 5回目）。
  #    アプリの 中身を ぜんぶ 消す ので、iPhone の さいごに 動かす
  xcrun simctl ui "$IPHONE" appearance light > /dev/null 2>&1
  if [ -f "$ROOT/ci/reset_all.js" ]; then
    phase "$IPHONE" iphone 5 700 reset-confirm report-5a reset-gate reset-main report-5
    if [ -f "$OUT/iphone-report-5.json" ]; then
      say "   reset: $(python3 -c '
import json, os, sys
a = json.load(open(sys.argv[1])) if os.path.exists(sys.argv[1]) else {}; r = json.load(open(sys.argv[2]))
bf = a.get("before") or {}; af = r.get("after") or {}; g = r.get("gate") or {}; d = af.get("did") or {}; m = r.get("main") or {}; bk = r.get("backupAfter") or {}
ok = (a.get("hasReset") is True and bf.get("bets", 0) >= 1 and bf.get("setting") == "x" and "tengel.st5" in (bf.get("ls") or []) and (bf.get("backup") or {}).get("n", 0) >= 1
      and r.get("db") == "ok" and d.get("native") == 4 and g.get("first") is True and af.get("bets") == 0 and af.get("setting") is None and af.get("memOnly") == "" and af.get("offer") is False
      and "tengel.st5" not in (af.get("ls") or ["?"]) and "tengel.wipe" not in (af.get("ls") or ["?"]) and "st5" not in (af.get("ss") or ["?"]) and af.get("total") == 10000 and r.get("write") == 7
      and m.get("offer") is False and m.get("tabbar") is True and bk.get("n") == 0 and bk.get("reset") is False and not r.get("errors") and not r.get("failed"))
print("before bets %s setting %s backup %s -> after db %s native %s first-gate %s bets %s setting %s total %s offer %s write %s backup n %s errors %d -> %s" % (bf.get("bets"), bf.get("setting"), (bf.get("backup") or {}).get("n"), r.get("db"), d.get("native"),
      g.get("first"), af.get("bets"), af.get("setting"), af.get("total"), af.get("offer"), r.get("write"), bk.get("n"), len(r.get("errors") or []), "OK" if ok else "CHECK"))
' "$OUT/iphone-report-5a.json" "$OUT/iphone-report-5.json" 2>&1)"
    else
      say "   reset: report-5 not found CHECK"
    fi
  fi
  # 第4.332版：素材の 箱（pk_*.bin）が 本物の WKWebView で 前と 同じに 読めるか（ほかの 段の 後：はじめの 画面の 確かめに さわらない）
  phase "$IPHONE" iphone 8 700 pack-img bulk-xl report-8; say "   v4.332 pack: $(python3 -c "$PACKPY" "$OUT/iphone-report-8.json" 2>&1)"; say "   v4.335 excel: $(python3 -c "$XLPY" "$OUT/iphone-report-8.json" 2>&1)"
  applog "$IPHONE" iphone
  xcrun simctl shutdown "$IPHONE" > /dev/null 2>&1
fi
# 5) iPad
if [ -n "$IPAD" ]; then
  xcrun simctl boot "$IPAD" > /dev/null 2>&1; xcrun simctl bootstatus "$IPAD" -b > /dev/null 2>&1
  xcrun simctl ui "$IPAD" appearance light > /dev/null 2>&1
  xcrun simctl install "$IPAD" "$APP" > "$OUT/ipad-install.txt" 2>&1 && say "== iPad: installed"
  phase "$IPAD" ipad 1 1000 $P1
  [ -f "$OUT/ipad-report-1.json" ] || say "   ipad 1: no report-1 (stopped before the end) -> CHECK"
  [ -f "$OUT/ipad-report-1.json" ] && say "   card battle (ipad): $(python3 -c "$CBPY" "$OUT/ipad-report-1.json" 2>&1)"
  [ -f "$OUT/ipad-report-1.json" ] && say "   care recorder (ipad): $(python3 -c "$RECPY" "$OUT/ipad-report-1.json" 2>&1)"
  [ -f "$OUT/ipad-report-1.json" ] && say "   care recorder 2 (ipad): $(python3 -c "$REC2PY" "$OUT/ipad-report-1.json" 2>&1)"
  [ -f "$OUT/ipad-report-1.json" ] && say "   v4.323 training and race (ipad): $(python3 -c "$TCRPY" "$OUT/ipad-report-1.json" 2>&1)"
  [ -f "$OUT/ipad-report-1.json" ] && say "   audio quiet (ipad): $(python3 -c "$AUDPY" "$OUT/ipad-report-1.json" 2>&1)"
  [ -f "$OUT/ipad-report-1.json" ] && say "   audio tap (ipad): $(python3 -c "$TAPPY" "$OUT/ipad-report-1.json" 2>&1)"
  [ -f "$OUT/ipad-report-1.json" ] && say "   numpad (ipad): $(python3 -c "$NUMPY" "$OUT/ipad-report-1.json" 2>&1)"
  [ -f "$OUT/ipad-report-1.json" ] && say "   w5 notify time (ipad): $(python3 -c "$NTFPY" "$OUT/ipad-report-1.json" 2>&1)"
  [ -f "$OUT/ipad-report-1.json" ] && say "   pick bet type first (ipad): $(python3 -c "$TYPY" "$OUT/ipad-report-1.json" 2>&1)"
  [ -f "$OUT/ipad-report-1.json" ] && say "   v4.336 judge (ipad): $(python3 -c "$TENPY" "$OUT/ipad-report-1.json" 2>&1)"
  [ -f "$OUT/ipad-report-1.json" ] && say "   reserve popup and in-app note (ipad): $(python3 -c "$ROKPY" "$OUT/ipad-report-1.json" 2>&1)"
  [ -f "$OUT/ipad-report-1.json" ] && say "   v4.321 zones and prices (ipad): $(python3 -c "$V321PY" "$OUT/ipad-report-1.json" 2>&1)"
  [ -f "$OUT/ipad-report-1.json" ] && say "   w5 edit in page (ipad): $(python3 -c "$W5EPY" "$OUT/ipad-report-1.json" 2>&1)"
  [ -f "$OUT/ipad-report-1.json" ] && say "   fab hide (ipad): $(python3 -c "$FABPY" "$OUT/ipad-report-1.json" 2>&1)"
  [ -f "$OUT/ipad-report-1.json" ] && say "   pt note (ipad): $(python3 -c "$PTNPY" "$OUT/ipad-report-1.json" 2>&1)"
  [ -f "$OUT/ipad-report-1.json" ] && say "   help (ipad): $(python3 -c "$HELPPY" "$OUT/ipad-report-1.json" 2>&1)"
  [ -f "$OUT/ipad-report-1.json" ] && say "   share (ipad): $(python3 -c "$SHAREPY" "$OUT/ipad-report-1.json" 2>&1)"
  [ -f "$OUT/ipad-report-1.json" ] && say "   v4.325 boards (ipad): $(python3 -c "$B325PY" "$OUT/ipad-report-1.json" 2>&1)"
  [ -f "$OUT/ipad-report-1.json" ] && say "   v4.330 horse battle (ipad): $(python3 -c "$HBPY" "$OUT/ipad-report-1.json" 2>&1)"
  [ -f "$OUT/ipad-report-1.json" ] && say "   v4.331 check (ipad): $(python3 -c "$CKPY" "$OUT/ipad-report-1.json" 2>&1)"
  [ -f "$OUT/ipad-report-1.json" ] && say "   v4.329 result boards (ipad): $(python3 -c "$RBPY" "$OUT/ipad-report-1.json" 2>&1)"
  [ -f "$OUT/ipad-report-1.json" ] && say "   fab marks (ipad): $(python3 -c "$V221PY" "$OUT/ipad-report-1.json" 2>&1)"
  applog "$IPAD" ipad
  xcrun simctl shutdown "$IPAD" > /dev/null 2>&1
fi
# 6) iPad の 広い 窓（.pad を 足して 作る：リポジトリの Package.swift は かえない）
if [ -n "$IPAD" ]; then
  rm -rf /tmp/pw && mkdir -p /tmp/pw && cp -R "$PKG" /tmp/pw/Tengel.swiftpm
  perl -0pi -e 's/supportedDeviceFamilies:\s*\[\s*\.phone\s*\]/supportedDeviceFamilies: [.pad, .phone]/' /tmp/pw/Tengel.swiftpm/Package.swift
  if grep -q 'supportedDeviceFamilies: \[.pad, .phone\]' /tmp/pw/Tengel.swiftpm/Package.swift; then
    T0=$(date +%s)
    (cd /tmp/pw/Tengel.swiftpm && xcodebuild -scheme "$SCHEME" -destination "platform=iOS Simulator,id=$IPAD" -derivedDataPath "$ROOT/ddw" -configuration Debug CODE_SIGNING_ALLOWED=NO build > "$OUT/build-wide.log" 2>&1)
    BW=$?
    say "== build wide (.pad added) Debug simulator: exit $BW ($(( $(date +%s) - T0 ))s)"
    [ $BW -ne 0 ] && tail -60 "$OUT/build-wide.log" > "$OUT/build-wide-tail.txt"
    WAPP=$(find "$ROOT/ddw/Build/Products" -maxdepth 2 -name "*.app" -type d 2>/dev/null | head -1)
    if [ $BW -eq 0 ] && [ -n "$WAPP" ]; then
      say "   wide app: UIDeviceFamily=$(/usr/libexec/PlistBuddy -c "Print UIDeviceFamily" "$WAPP/Info.plist" 2>/dev/null | grep -E '^\s*[0-9]+' | tr -d ' ' | tr '\n' ',')"
      xcrun simctl boot "$IPAD" > /dev/null 2>&1; xcrun simctl bootstatus "$IPAD" -b > /dev/null 2>&1
      xcrun simctl ui "$IPAD" appearance light > /dev/null 2>&1
      xcrun simctl install "$IPAD" "$WAPP" > "$OUT/ipadwide-install.txt" 2>&1 && say "== iPad wide: installed"
      phase "$IPAD" ipadwide 4 1000 wide-main report-4
      # ダークモードでも 1枚（まわりは 黒・アプリは まん中）
      xcrun simctl ui "$IPAD" appearance dark > /dev/null 2>&1
      xcrun simctl launch "$IPAD" "$BID" > /dev/null 2>&1; sleep 8; shot "$IPAD" "ipadwide-dark" 1000
      xcrun simctl terminate "$IPAD" "$BID" > /dev/null 2>&1
      if [ -f "$OUT/ipadwide-report-4.json" ]; then
        say "   wide: $(python3 -c '
import json, sys
r = json.load(open(sys.argv[1])); b = r.get("basic") or {}; L = r.get("layout") or {}; k = r.get("banner") or {}
ok = b.get("w") == 390 and 0 < (b.get("h") or 0) <= 844 and L.get("framed") is True and L.get("webWidth") == 390 and (L.get("hostWidth") or 0) > 480 and str(L.get("cssTop", "")).strip() in ("0px", "") and not r.get("errors")
print("web %sx%s dpr %s framed %s host %s web@(%s,%s) %sx%s ksk %s errors %d -> %s" % (b.get("w"), b.get("h"), b.get("dpr"), L.get("framed"), L.get("hostWidth"), L.get("webX"), L.get("webY"), L.get("webWidth"), L.get("webHeight"), k.get("k"), len(r.get("errors") or []), "OK" if ok else "CHECK"))
' "$OUT/ipadwide-report-4.json" 2>&1)"
      else
        say "   wide: report-4 not found CHECK"
      fi
      applog "$IPAD" ipadwide
      xcrun simctl shutdown "$IPAD" > /dev/null 2>&1
    fi
  else
    say "== build wide: Package.swift の 書きかえが できなかった CHECK"
  fi
fi
# 8) 馬カードバトルの 部屋（第4.176版）：iPhone（部屋を 作る）と iPad（部屋に 入る）を 同時に 動かす
if [ -n "$IPHONE" ] && [ -n "$IPAD" ]; then
  ROOM=$(( 1000 + RANDOM % 9000 ))
  # 第4.262版：iPhone の フレンドコード（毎回 ちがう）。bash だけで 作る（run 247：`tr … < /dev/urandom | head -c 8` は GitHub の Mac で `tr` が 終わらず、ここで 75分 止まった）
  SA=ABCDEFGHJKLMNPQRSTUVWXYZ23456789; SCODE=""; for _i in 1 2 3 4 5 6 7 8; do SCODE="$SCODE${SA:$(( RANDOM % 32 )):1}"; done
  xcrun simctl boot "$IPHONE" > /dev/null 2>&1; xcrun simctl bootstatus "$IPHONE" -b > /dev/null 2>&1
  xcrun simctl boot "$IPAD" > /dev/null 2>&1; xcrun simctl bootstatus "$IPAD" -b > /dev/null 2>&1
  xcrun simctl ui "$IPHONE" appearance light > /dev/null 2>&1; xcrun simctl ui "$IPAD" appearance light > /dev/null 2>&1
  xcrun simctl install "$IPHONE" "$APP" > /dev/null 2>&1; xcrun simctl install "$IPAD" "$APP" > /dev/null 2>&1      # iPad は 6) で .pad を 足した ものが 入って いる → 出す 形に もどす
  roomprep() {
    local U="$1" DEV="$2" PH="$3" D
    D=$(xcrun simctl get_app_container "$U" "$BID" data 2> /dev/null); [ -z "$D" ] && return 1
    mkdir -p "$D/Documents"; rm -f "$D/Documents"/mark-* "$D/Documents"/report-* "$D/Documents"/ack-*
    { echo "window.__ST_PHASE = $PH; window.__ST_DEVICE = '$DEV'; window.__ST_ROOM = '$ROOM'; window.__ST_CODE = '$SCODE';"; cat "$ROOT/ci/selftest.js"; } > "$D/Documents/selftest.js"
    echo "$D"
  }
  DH=$(roomprep "$IPHONE" iphone 6); DG=$(roomprep "$IPAD" ipad 7)
  if [ -n "$DH" ] && [ -n "$DG" ]; then
    T0=$(date +%s)
    xcrun simctl launch "$IPHONE" "$BID" -tengelSelfTest >> "$OUT/room-launch.txt" 2>&1
    sleep 8
    xcrun simctl launch "$IPAD" "$BID" -tengelSelfTest >> "$OUT/room-launch.txt" 2>&1
    sleep 14; shot "$IPHONE" "room-iphone-wait" 700; shot "$IPAD" "room-ipad-wait" 1000      # つなぐ とちゅう（確認の 窓が 出て いれば ここに 写る）
    waitfile "$DH/Documents/report-6.json" 600 && cp "$DH/Documents/report-6.json" "$OUT/room-iphone-report-6.json"      # 第4.190版：つながる まで 4分 まで 待つ（selftest.js）＋ 対戦 2分半・第4.254版：6分 まで 待つ（run 233）
    waitfile "$DG/Documents/report-7.json" 240 && cp "$DG/Documents/report-7.json" "$OUT/room-ipad-report-7.json"
    sleep 1; shot "$IPHONE" "room-iphone-end" 700; shot "$IPAD" "room-ipad-end" 1000
    say "== room (iPhone hosts $ROOM, iPad joins): $(( $(date +%s) - T0 ))s"
    say "   room: $(python3 -c '
import json, os, sys
def rd(p):
    try: return json.load(open(p))
    except Exception: return None
h, g = rd(sys.argv[1]), rd(sys.argv[2])
if h is None or g is None:
    print("report host %s guest %s -> CHECK" % ("yes" if h else "NO", "yes" if g else "NO")); sys.exit(0)
flip = {"win": "lose", "lose": "win", "draw": "draw"}
bad = lambda r: [e for e in (r.get("errors") or []) if "ResizeObserver loop" not in str(e)]      # 第4.192版：WebKit の「ResizeObserver loop …」の 知らせは 数えない（画面の 大きさの 知らせが 1コマ おくれた だけ：run 160）
ok = (h.get("connected") is True and g.get("connected") is True and h.get("kind") == "host" and g.get("kind") == "guest" and h.get("res") in flip and flip[h["res"]] == g.get("res")
      and h.get("wins") == list(reversed(g.get("wins") or [])) and (h.get("discard") or 0) >= 2 * ((h.get("early") or 0) or 5) and h.get("discard") == g.get("discard") and h.get("early") == g.get("early") and not bad(h) and not bad(g)
      and isinstance(h.get("alive"), int) and isinstance(g.get("alive"), int) and h["alive"] >= 1 and g["alive"] >= 1)      # 第4.266版：つながって いる 間の 合図（1秒ごと）が 2台とも 届いた（Room.swift：対戦は 6秒 ほどで 終わる ことも ある ので 1回 以上）      # 第4.178版：5ターン ＝ 捨て札は 10まい 以上（第4.202版：決着で おわったら その ターンの 数 × 2 以上・2人とも 同じ ターン）
print("host connected %s res %s wins %s discard %s early %s alive %s evs %s / guest connected %s res %s wins %s alive %s gone %s evs %s errors %d -> %s" % (h.get("connected"), h.get("res"), h.get("wins"), h.get("discard"), h.get("early"), h.get("alive"), h.get("evs"), g.get("connected"), g.get("res"), g.get("wins"), g.get("alive"), g.get("gone") or "-", g.get("evs"),
      len(bad(h)) + len(bad(g)), "OK" if ok else "CHECK " + (h.get("text") or "")[:80] + " / " + (g.get("text") or "")[:80]))
' "$OUT/room-iphone-report-6.json" "$OUT/room-ipad-report-7.json" 2>&1)"
    # 第4.260版：フレンド（Friend.swift）：部屋の あと 同じ 2台で 追加 → 近況の 交換（selftest.js の phaseFriend：4分 まで）。第4.267版：近くの 近況の 更新は なくした → 追加を おわったら 無線を 止める（off）
    T1=$(date +%s)
    waitfile "$DH/Documents/report-6f.json" 300 && cp "$DH/Documents/report-6f.json" "$OUT/friend-iphone-report.json"
    waitfile "$DG/Documents/report-7f.json" 90 && cp "$DG/Documents/report-7f.json" "$OUT/friend-ipad-report.json"
    shot "$IPHONE" "friend-iphone-end" 700; shot "$IPAD" "friend-ipad-end" 1000
    say "   friend: $(python3 -c '
import json, sys
def rd(p):
    try: return json.load(open(p))
    except Exception: return None
h, g = rd(sys.argv[1]), rd(sys.argv[2])
if h is None or g is None:
    print("report iphone %s ipad %s -> CHECK" % ("yes" if h else "NO", "yes" if g else "NO")); sys.exit(0)
need = {"at", "fid", "name", "rec", "streak", "v"}
bad = lambda r: [e for e in (r.get("errors") or []) if "ResizeObserver loop" not in str(e)]
fh, fg = h.get("friend") or {}, g.get("friend") or {}
ok = (h.get("pill") is True and g.get("pill") is True and h.get("reg") is True and g.get("reg") is True and fh.get("name") == "あいぱっど" and fg.get("name") == "あいふぉん"
      and need <= set(fh.get("keys") or []) and need <= set(fg.get("keys") or []) and h.get("off") is True and g.get("off") is True and h.get("off2") is True and g.get("off2") is True
      and h.get("sweepBtn") is False and g.get("sweepBtn") is False and not bad(h) and not bad(g)
      and h.get("rulesBox") is True and g.get("rulesBox") is True and h.get("rulesOk") is True and g.get("rulesOk") is True)      # 第4.318版：フレンドの決まり（窓 → 同意）
import time
print("%ss iphone reg %s %s %sms off %s/%s / ipad reg %s %s %sms off %s/%s keys %s rules %s/%s %s/%s errors %d -> %s" % (int(time.time()) - int(sys.argv[3]), h.get("reg"), fh.get("name"), h.get("msReg"), h.get("off"), h.get("off2"), g.get("reg"), fg.get("name"), g.get("msReg"), g.get("off"), g.get("off2"),
      ",".join(fh.get("keys") or []), h.get("rulesBox"), h.get("rulesOk"), g.get("rulesBox"), g.get("rulesOk"), len(bad(h)) + len(bad(g)), "OK" if ok else "CHECK " + str(h.get("evs"))[:160] + " / " + str(g.get("evs"))[:160]))
' "$OUT/friend-iphone-report.json" "$OUT/friend-ipad-report.json" "$T1" 2>&1)"
    # 第4.262版：ネットの フレンド（Server.swift：本物の Firebase）：フレンドの あと 同じ 2台で 始める → コードで 申請 → 許可 → つながる → 近況 → やめる（selftest.js の phaseServer：6分 まで）
    T2=$(date +%s)
    waitfile "$DH/Documents/report-6s.json" 420 && cp "$DH/Documents/report-6s.json" "$OUT/server-iphone-report.json"
    waitfile "$DG/Documents/report-7s.json" 120 && cp "$DG/Documents/report-7s.json" "$OUT/server-ipad-report.json"
    shot "$IPHONE" "server-iphone-end" 700; shot "$IPAD" "server-ipad-end" 1000
    say "   server: $(python3 -c '
import json, sys, time
def rd(p):
    try: return json.load(open(p))
    except Exception: return None
h, g = rd(sys.argv[1]), rd(sys.argv[2])
if h is None or g is None:
    print("report iphone %s ipad %s -> CHECK" % ("yes" if h else "NO", "yes" if g else "NO")); sys.exit(0)
if h.get("skip") or g.get("skip"):
    print("skip (%s) -> SKIP" % (h.get("skip") or g.get("skip"))); sys.exit(0)
bad = lambda r: [e for e in (r.get("errors") or []) if "ResizeObserver loop" not in str(e)]
ok = (h.get("on") is True and g.get("on") is True and h.get("self") is True and g.get("self") is True and h.get("code") is True and g.get("sent") is True and (h.get("got") is True or h.get("auto") is True) and h.get("linked") is True and g.get("linked") is True and h.get("pubN") == 1 and g.get("pubN") == 1
      and h.get("friends") == 1 and g.get("friends") == 1 and h.get("keys") is True and g.get("keys") is True and "name" in (h.get("snapKeys") or []) and "rec" in (g.get("snapKeys") or [])
      and h.get("quit") is True and g.get("quit") is True and not bad(h) and not bad(g))
print("%ss iphone on %s self %s code %s got %s auto %s(%sms) linked %s(%sms) pub %s quit %s / ipad on %s self %s sent %s(%s tries %sms) linked %s(%sms) pub %s quit %s snap %s errors %d -> %s" % (int(time.time()) - int(sys.argv[3]),
      h.get("on"), h.get("self"), h.get("code"), h.get("got"), h.get("auto"), h.get("msGot"), h.get("linked"), h.get("msLink"), h.get("pubN"), h.get("quit"), g.get("on"), g.get("self"), g.get("sent"), g.get("tries"), g.get("msSent"), g.get("linked"), g.get("msLink"), g.get("pubN"), g.get("quit"),
      ",".join(g.get("snapKeys") or []), len(bad(h)) + len(bad(g)), "OK" if ok else "CHECK " + str(h.get("why") or h.get("syncMsg") or "")[:80] + " / " + str(g.get("lastMsg") or g.get("why") or "")[:80]))
' "$OUT/server-iphone-report.json" "$OUT/server-ipad-report.json" "$T2" 2>&1)"
    for f in "$DH/Documents"/report-crash-*.json "$DG/Documents"/report-crash-*.json; do [ -f "$f" ] && cp "$f" "$OUT/room-$(basename "$f")" && say "   room: CRASH $(basename "$f")"; done
    applog "$IPHONE" room-iphone; applog "$IPAD" room-ipad
    # 第4.276版（run 269：iPhone の アプリが ネットの フレンドの はじめで ホーム画面に もどった・クラッシュの 報告は なし）：アプリが 終わった わけ（runningboardd・SpringBoard などの 記録）を のこす
    for _d in "$IPHONE:iphone" "$IPAD:ipad"; do
      xcrun simctl spawn "${_d%%:*}" log show --last 25m --style compact --predicate '(process == "runningboardd" OR process == "SpringBoard" OR process == "ReportCrash" OR process == "launchd_sim") AND (eventMessage CONTAINS[c] "jp.tengel.app" OR eventMessage CONTAINS "テンゲル")' 2>/dev/null \
        | grep -i -E 'terminat|exit|kill|jetsam|crash|reason|memory|suspend|watchdog|signal|quit|background' | tail -80 > "$OUT/room-${_d##*:}-why.txt"
    done
    [ -f "$OUT/server-iphone-report.json" ] || say "   server: iphone why: $(tail -3 "$OUT/room-iphone-why.txt" 2>/dev/null | cut -c1-220 | tr '\n' '|')"
    [ -f "$OUT/server-ipad-report.json" ] || say "   server: ipad why: $(tail -3 "$OUT/room-ipad-why.txt" 2>/dev/null | cut -c1-220 | tr '\n' '|')"
    xcrun simctl spawn "$IPHONE" log show --last 8m --style compact --predicate 'subsystem CONTAINS "MultipeerConnectivity" OR eventMessage CONTAINS[c] "MCNearby" OR eventMessage CONTAINS[c] "local network" OR eventMessage CONTAINS[c] "tengel-cb"' 2>/dev/null | tail -150 > "$OUT/room-iphone-mc-log.txt"
    xcrun simctl terminate "$IPHONE" "$BID" > /dev/null 2>&1; xcrun simctl terminate "$IPAD" "$BID" > /dev/null 2>&1
  else
    say "== room: app container not found CHECK"
  fi
  xcrun simctl shutdown "$IPHONE" > /dev/null 2>&1; xcrun simctl shutdown "$IPAD" > /dev/null 2>&1
fi
find "$HOME/Library/Logs/DiagnosticReports" -name "*.ips" -newer "$S" 2> /dev/null | while read -r f; do grep -q "テンゲル\|AppModule" "$f" && cp "$f" "$OUT/crash-$(basename "$f")"; done
# 第4.262版：結果は 公開の ブランチに 置く → API キーの 形の 字が あれば 消す（アプリの 記録に 道〈URL〉が 出た とき など）
grep -rlE 'AIza[0-9A-Za-z_-]{20,}' "$OUT" 2> /dev/null | while read -r f; do sed -i '' -E 's/AIza[0-9A-Za-z_-]{20,}/AIza(hidden)/g' "$f"; say "   scrub: $(basename "$f")"; done
say "== done"
exit 0
