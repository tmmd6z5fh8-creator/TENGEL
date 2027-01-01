# お試し用の 小さい プロジェクト（ci/CHECKP が ある とき だけ）：6つ＋英数だけの 設計図（7）が Mac で 組み立てられるか・設計図の 答え（JSON）の 大きさ → おわり
say "== checkp"
CHK_LEAN=1 python3 "$ROOT/ci/checkp.py" "$PKG" "$ROOT/chk" 2>&1 | tee -a "$S"
for n in 1 2 3 4 5 6 7; do
  cd "$ROOT/chk/Check$n.swiftpm" || { say "   Check$n: none"; continue; }
  xcodebuild -list > "$OUT/chk$n-list.txt" 2>&1
  SC=$(awk '/Schemes:/{f=1;next} f&&NF{sub(/^ +/,"");print;exit}' "$OUT/chk$n-list.txt")
  xcodebuild -scheme "$SC" -destination "generic/platform=iOS Simulator" -derivedDataPath "$ROOT/ddc$n" -configuration Debug CODE_SIGNING_ALLOWED=NO ARCHS=arm64 ONLY_ACTIVE_ARCH=NO build > "$OUT/chk$n.log" 2>&1; RC=$?
  say "   Check$n: scheme $SC exit $RC errors $(grep -c 'error:' "$OUT/chk$n.log")"
  [ $RC = 0 ] || { grep 'error:' "$OUT/chk$n.log" | head -5 | cut -c1-300 | tee -a "$S"; }
  tail -30 "$OUT/chk$n.log" > "$OUT/chk$n-tail.txt"; rm -f "$OUT/chk$n.log"
done
APP7=$(find "$ROOT/ddc7/Build/Products" -maxdepth 2 -name '*.app' -type d 2>/dev/null | head -1)
if [ -n "$APP7" ]; then
  say "   Check7 app: $(basename "$APP7")"
  for k in CFBundleDisplayName CFBundleName CFBundleIdentifier CFBundleDevelopmentRegion LSApplicationCategoryType NSCameraUsageDescription NSPhotoLibraryAddUsageDescription NSLocalNetworkUsageDescription NSBonjourServices UIDeviceFamily UISupportedInterfaceOrientations CFBundleLocalizations; do say "     $k: $(/usr/libexec/PlistBuddy -c "Print :$k" "$APP7/Info.plist" 2>&1 | tr '\n' ' ' | cut -c1-200)"; done
  ls -la "$APP7/ja.lproj" 2>&1 | tee -a "$S"
  plutil -p "$APP7/ja.lproj/InfoPlist.strings" 2>&1 | tee -a "$S"
fi
APP3=$(find "$ROOT/ddc3/Build/Products" -maxdepth 2 -name '*.app' -type d 2>/dev/null | head -1)
[ -n "$APP3" ] && for k in CFBundleDisplayName CFBundleName CFBundleDevelopmentRegion LSApplicationCategoryType UIDeviceFamily UISupportedInterfaceOrientations; do say "     Check3 $k: $(/usr/libexec/PlistBuddy -c "Print :$k" "$APP3/Info.plist" 2>&1 | tr '\n' ' ' | cut -c1-200)"; done
# 設計図を 動かした 答え（JSON）の 大きさ
find /Applications/Xcode*.app/Contents -name 'AppleProductTypes*' -maxdepth 14 2>/dev/null | head -12 > "$OUT/apt.txt"; find "$(xcode-select -p)" -type d -name ManifestAPI 2>/dev/null > "$OUT/mapi.txt"
API=$(dirname "$(head -1 "$OUT/apt.txt")" 2>/dev/null); PD=$(head -1 "$OUT/mapi.txt"); say "   API ${API##*/Contents/} / ${PD##*/Contents/}"; ls "$API" "$PD" > "$OUT/mapi-ls.txt" 2>&1
for n in 1 2 3 7; do
  xcrun --sdk macosx swiftc -swift-version 5 -package-description-version 5.9.0 -I "$API" -I "$PD" -L "$API" -L "$PD" -lPackageDescription -lAppleProductTypes -Xlinker -rpath -Xlinker "$PD" -Xlinker -rpath -Xlinker "$API" "$ROOT/chk/Check$n.swiftpm/Package.swift" -o "$ROOT/man$n" > "$OUT/man$n.txt" 2>&1 \
  || xcrun --sdk macosx swiftc -swift-version 5 -package-description-version 5.9.0 -I "$API" -I "$PD" -L "$API" -L "$PD" -lPackageDescription -Xlinker -rpath -Xlinker "$PD" -Xlinker -rpath -Xlinker "$API" "$ROOT/chk/Check$n.swiftpm/Package.swift" -o "$ROOT/man$n" >> "$OUT/man$n.txt" 2>&1
  if [ -x "$ROOT/man$n" ]; then "$ROOT/man$n" -fileno 5 5> "$OUT/man$n.json" 2>> "$OUT/man$n.txt"; say "   manifest $n: json $(wc -c < "$OUT/man$n.json" | tr -d ' ') bytes, chars $(python3 -c "print(len(open('$OUT/man$n.json',encoding='utf8').read()))")"; else say "   manifest $n: build failed: $(grep error "$OUT/man$n.txt" | head -2 | cut -c1-200)"; fi
done
say "== done (checkp)"; exit 0
