import AVFoundation
import StoreKit
import SwiftUI
import UIKit
import WebKit

/// アプリの中のWeb画面（テンゲルの画面そのもの）
struct TengelWebView: UIViewRepresentable {
    func makeCoordinator() -> WebBridge {
        WebBridge()
    }

    func makeUIView(context: Context) -> WebHostView {
        WebHostView(webView: context.coordinator.makeWebView())
    }

    func updateUIView(_ view: WebHostView, context: Context) {}
}

/// iPad など 広い 画面で 使う「iPhone の 大きさ」（第4.156版・まさちゃん 2026/11/12「アプリ自体、iPadでもiPhoneと同じ大きさで表示されるようにして！」）
/// ・App Store版は iPhone用（iPad では iPadOS が iPhone の 大きさの 窓で 動かす＝互換モード）なので、お客さんの 画面は かわらない。
///   かわる のは iPad の 画面いっぱいの 窓で 動かす とき（Swift Playgrounds の ▶）だけ：アプリを iPhone の 大きさ（390×844）で まん中に 置く（まわりは 黒）
/// ・ねらい：iPad の 広い 幅（834pt など）に 合わせて 壁紙や 動画を 2倍あまりに 引きのばさない ＝ iPhone の お客さんが 見る のと 同じ 見え方を iPad で 確かめられる
///   （390×844 は 壁紙の 舞台の 幅 390・的中の 動画 780×1688 と ぴったり 同じ ＝ iPad の 画面〈2倍〉の 点と 1対1 に なる）
enum PhoneFrame {
    static let size = CGSize(width: 390, height: 844)
    /// これより 広い 幅の とき iPhone の 大きさで 置く（iPhone は いちばん 広くても 440pt。iPad の 細い 窓〈Slide Over 320〜375pt など〉は そのまま 窓いっぱい）
    static let wideWidth: CGFloat = 480
    static func isWide(_ width: CGFloat) -> Bool { width > wideWidth }
}

/// Web画面の入れ物。時計・電波（ステータスバー）やホームバーに重なる分を測って、Webの画面に --top-inset／--bottom-inset（px）として渡す。
/// ふつうは画面の上は安全な範囲の中に置かれるので 0。Swift Playgrounds のプレビューなど、安全な範囲が正しく伝わらないところでも
/// 上の帯やボタンが時計・電波の下に重ならないようにするためのもの（Webの画面は max(env(safe-area-inset-*), var(--*-inset)) で使う）。
final class WebHostView: UIView {
    let webView: WKWebView
    private var sent: (top: Int, bottom: Int) = (-1, -1)

    init(webView: WKWebView) {
        self.webView = webView
        super.init(frame: .zero)
        backgroundColor = .tengelPage
        addSubview(webView)
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { nil }

    /// 広い 画面（iPad の 画面いっぱいの 窓）か：その ときは Webの 画面を iPhone の 大きさで まん中に 置く（PhoneFrame）
    var framed: Bool { PhoneFrame.isWide(bounds.width) }

    override func layoutSubviews() {
        super.layoutSubviews()
        let wide = framed
        let frame = wide ? phoneRect() : bounds
        if webView.frame != frame { webView.frame = frame }
        backgroundColor = wide ? .black : .tengelPage
        pushInsets()
    }

    override func safeAreaInsetsDidChange() {
        super.safeAreaInsetsDidChange()
        setNeedsLayout()
        pushInsets()
    }

    override func didMoveToWindow() {
        super.didMoveToWindow()
        setNeedsLayout()
        pushInsets()
        // 第4.224版：時計・電池の 字の 白／黒（覚えて いる 値）を 窓に 出た ときから
        StatusBarStyle.apply(in: window)
    }

    /// iPhone の 大きさの 置き場：時計の 帯・ホームバーに 重ならない 範囲の まん中（高さが 足りない ときは その 範囲の 高さ まで）。点の ずれが 出ない ように 整数の 位置に 置く
    private func phoneRect() -> CGRect {
        let o = overlap
        let top = CGFloat(o.top), areaH = max(0, bounds.height - top - CGFloat(o.bottom))
        let w = min(PhoneFrame.size.width, bounds.width), h = min(PhoneFrame.size.height, areaH)
        return CGRect(x: ((bounds.width - w) / 2).rounded(), y: (top + (areaH - h) / 2).rounded(), width: w, height: h)
    }

    /// Webの 画面に 渡す 重なり。iPhone の 大きさで 置いた とき（framed）は 時計の 帯・ホームバーを よけて 置く ので 0
    var insets: (top: Int, bottom: Int) {
        framed ? (0, 0) : overlap
    }

    /// 上と下の、重なる分（pt）。上＝時計・電波の帯のうち、この入れ物にかかっている高さ。下＝ホームバーのうち、この入れ物にかかっている高さ
    var overlap: (top: Int, bottom: Int) {
        guard let window, bounds.height > 0, bounds.width > 0 else { return (0, 0) }
        let me = convert(bounds, to: window)
        var top = window.safeAreaInsets.top - me.minY
        if let bar = window.windowScene?.statusBarManager, !bar.isStatusBarHidden, window.frame.origin == .zero {
            let frame = bar.statusBarFrame
            if frame.height > 0, frame.height < 120 {
                top = max(top, frame.maxY - me.minY)
            }
        }
        let bottom = window.safeAreaInsets.bottom - (window.bounds.maxY - me.maxY)
        // iPad で アプリを 画面いっぱいに 動かす とき（Swift Playgrounds の ▶ など）、時計・電池の 帯の 高さが 0 と 返って くる ことが ある
        // → 画面いっぱいの 窓で 上の あきが 0 なら、iPad の 時計の 帯の 高さ（ホームバーの ある iPad は 24pt・ホームボタンの iPad は 20pt）を 足す（第4.59版・まさちゃんの iPad の 画面）
        if top <= 0, me.minY <= 0, UIDevice.current.userInterfaceIdiom == .pad,
           window.frame.origin == .zero, window.bounds.size == (window.windowScene?.screen ?? window.screen).bounds.size {
            top = window.safeAreaInsets.bottom > 0 ? 24 : 20
        }
        return (Int(max(0, top).rounded()), Int(max(0, bottom).rounded()))
    }

    /// Webの画面に重なる分を渡す（変わったときだけ。force はページを開き直したとき）
    func pushInsets(force: Bool = false) {
        let v = insets
        if !force, v == sent { return }
        sent = v
        let js = "(function(){var s=document.documentElement&&document.documentElement.style;if(!s)return;s.setProperty('--top-inset','\(v.top)px');s.setProperty('--bottom-inset','\(v.bottom)px');})()"
        webView.evaluateJavaScript(js, completionHandler: nil)
    }

    /// テスト用：測った値（CIで確かめる）
    var layoutInfo: [String: Any] {
        let v = insets
        let w = window
        return ["top": v.top, "bottom": v.bottom, "safeTop": w?.safeAreaInsets.top ?? -1, "safeBottom": w?.safeAreaInsets.bottom ?? -1,
                "statusBar": w?.windowScene?.statusBarManager?.statusBarFrame.height ?? -1, "y": w.map { convert(bounds, to: $0).minY } ?? -1,
                "height": bounds.height, "windowHeight": w?.bounds.height ?? -1,
                // 第4.156版：iPhone の 大きさで 置いたか（iPad の 広い 窓）・Webの 画面の 置き場
                "framed": framed, "hostWidth": bounds.width, "windowWidth": w?.bounds.width ?? -1,
                "webX": webView.frame.minX, "webY": webView.frame.minY, "webWidth": webView.frame.width, "webHeight": webView.frame.height,
                "statusBarHidden": w?.windowScene?.statusBarManager?.isStatusBarHidden ?? false,
                // 第4.224版：時計・電池の 帯の 色と 字（statusBarStyle：1＝白い 字・3＝黒い 字）
                "statusBarStyle": w?.windowScene?.statusBarManager?.statusBarStyle.rawValue ?? -1, "tint": StatusBarTint.shared.info]
    }
}

/// Webの画面とアプリをつなぐ：共有シート（ファイルに保存）・コピー・自動バックアップ・App Storeの版・画像の文字の読み取り・外のリンク
@MainActor
final class WebBridge: NSObject, WKNavigationDelegate, WKScriptMessageHandler {
    private weak var webView: WKWebView?
    private var backupWritten = false

    func makeWebView() -> WKWebView {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(AppSchemeHandler(), forURLScheme: AppSchemeHandler.scheme)
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.userContentController.add(self, name: "tengel")
        config.userContentController.addUserScript(
            WKUserScript(source: Self.infoScript(), injectionTime: .atDocumentStart, forMainFrameOnly: true)
        )
        #if DEBUG
        SelfTest.install(on: config)
        #endif

        let webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = self
        webView.allowsLinkPreview = false
        webView.isOpaque = false
        webView.backgroundColor = .tengelPage
        webView.scrollView.backgroundColor = .tengelPage
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        #if DEBUG
        if #available(iOS 16.4, *) {
            webView.isInspectable = true
        }
        #endif
        self.webView = webView
        AppFiles.clearSharedFiles()
        // App内課金：新しい取引（更新・返金・ほかの端末での購入）が届いたら、Webの画面に知らせる（台帳に足すのはWeb側）
        Store.shared.onTransaction = { [weak self] tx in self?.event("iap", tx) }
        Store.shared.start()
        // 結果確認のお知らせが押されたら、Webの画面に知らせる（そのレースの結果入力へ）
        Notify.shared.onOpen = { [weak self] p in self?.event("notify", p) }
        // 馬カードバトルの 部屋（第4.176版：近くの iPhone と 直接 つながる）：つながりの ようす・届いた 手を Webの 画面に 知らせる
        Room.shared.onEvent = { [weak self] p in self?.event("room", p) }
        // フレンド（第4.260版：近くの フレンドの iPhone と 直接 つながる）：見つけた・申しこみ・つながりの ようす・届いた 字を Webの 画面に 知らせる
        Friend.shared.onEvent = { [weak self] p in self?.event("friend", p) }
        // キーボードが 出た／しまった を Webの 画面に 知らせる（数字の 欄で キーボードが 出なければ アプリの 中の テンキーを 出す：第4.62版）
        for (name, open) in [(UIResponder.keyboardWillShowNotification, true), (UIResponder.keyboardWillHideNotification, false)] {
            NotificationCenter.default.addObserver(forName: name, object: nil, queue: .main) { [weak self] n in
                let h = (n.userInfo?[UIResponder.keyboardFrameEndUserInfoKey] as? CGRect)?.height ?? 0
                Task { @MainActor in self?.event("keyboard", ["open": open, "height": Double(h)]) }
            }
        }
        // 第4.233版（まさちゃん 2026/11/27 22:48「アプリ開いてる状態で、一度下げて他のアプリ開くと音出なくなるからそれも改善して！」）：
        //   アプリが 前に もどった・ほかの アプリの 音で とぎれた のが おわった → 音の 出口（AVAudioSession）を 起こし直して、Webの 画面に 知らせる（audio）。
        //   Webの 画面は 止まった 音の 出口を resume し直し、動かなければ 作り直す（fx.js の TengelAudioWake）
        NotificationCenter.default.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { [weak self] _ in
            Task { @MainActor in
                AudioWake.activate()
                self?.event("audio", ["why": "active"])
            }
        }
        NotificationCenter.default.addObserver(forName: AVAudioSession.interruptionNotification, object: nil, queue: .main) { [weak self] n in
            let raw = (n.userInfo?[AVAudioSessionInterruptionTypeKey] as? NSNumber)?.uintValue ?? 0
            guard AVAudioSession.InterruptionType(rawValue: raw) == .ended else { return }
            Task { @MainActor in
                // 第4.238版：アプリが 前に いない（電源を 切った・うしろに いる）ときは 起こさない（もどった ときに didBecomeActive で 起こす）
                guard UIApplication.shared.applicationState == .active else { return }
                AudioWake.activate()
                self?.event("audio", ["why": "interruption"])
            }
        }
        // 第4.238版（まさちゃん 11/28 14:46「牧場の名前変えてる時に電源落とすとまた、ビヨーンて変な音なってる！」）：アプリが うしろに 行く
        //   （電源ボタン・ホーム・コントロールセンター・購入の 窓）→ Webの 画面に 知らせる（audio・why: resign）。Webの 画面は 鳴って いる 音の 出口を
        //   すぐ 止める（fx.js の TengelAudioWake.quiet：小さく して いく あいだに iPhone が 音を 止めると 音が ゆがむ）。もどったら 上の active で 起こす
        NotificationCenter.default.addObserver(forName: UIApplication.willResignActiveNotification, object: nil, queue: .main) { [weak self] _ in
            Task { @MainActor in self?.event("audio", ["why": "resign"]) }
        }
        webView.load(URLRequest(url: AppSchemeHandler.startURL))
        return webView
    }

    /// アプリ → Webの画面への知らせ（window.__nativeEvent(name, payload)）
    private func event(_ name: String, _ payload: Any) {
        guard let webView else { return }
        let js = "window.__nativeEvent && window.__nativeEvent(\(Self.jsonLiteral(name)), \(Self.jsonLiteral(payload)))"
        webView.evaluateJavaScript(js, completionHandler: nil)
    }

    /// 拡大（2本指）：ふだんは viewport の決まり（最大3倍）で拡大できる。演出・アプリを開いた時の画面のときは 1倍にもどして止める
    private func zoom(_ p: [String: Any]) {
        guard let webView else { return }
        let sv = webView.scrollView
        if p["reset"] as? Bool == true, sv.zoomScale != 1 {
            sv.setZoomScale(1, animated: true)
        }
        if let lock = p["lock"] as? Bool {
            sv.pinchGestureRecognizer?.isEnabled = !lock
        }
    }

    /// アプリの版などを、Webの画面が読む前に入れておく（window.__NATIVE_INFO）
    private static func infoScript() -> String {
        let info = Bundle.main.infoDictionary ?? [:]
        let fields: [String: String] = [
            "version": info["CFBundleShortVersionString"] as? String ?? "",
            "build": info["CFBundleVersion"] as? String ?? "",
            "device": UIDevice.current.userInterfaceIdiom == .pad ? "pad" : "phone"
        ]
        return "window.__NATIVE_INFO = \(jsonLiteral(fields));"
    }

    /// 値をJavaScriptにそのまま書ける形（JSON）にする
    static func jsonLiteral(_ value: Any) -> String {
        guard JSONSerialization.isValidJSONObject([value]),
              let data = try? JSONSerialization.data(withJSONObject: [value]),
              let text = String(data: data, encoding: .utf8) else { return "null" }
        return String(text.dropFirst().dropLast())   // [値] の [ ] を外す
    }

    // MARK: - ページの移動

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction) async -> WKNavigationActionPolicy {
        guard let url = navigationAction.request.url, let scheme = url.scheme?.lowercased() else {
            return .cancel
        }
        if scheme == AppSchemeHandler.scheme || scheme == "about" || scheme == "blob" || scheme == "data" {
            return .allow
        }
        // テンゲルの外のページ（http・https・メールなど）は、Safariなどアプリの外で開く
        //（説明書は アプリの 中の 重ねた 窓（iframe）で 開くので、その 中の リンクを 押した ときも 外で 開く：第4.62版）
        if navigationAction.targetFrame?.isMainFrame != false || navigationAction.navigationType == .linkActivated {
            UIApplication.shared.open(url, options: [:], completionHandler: nil)
            return .cancel
        }
        return .allow
    }

    /// Web画面の中身が落ちたら、開き直す（記録は保存場所に残っている）
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        webView.reload()
    }

    /// 第4.320版：ページを読み始めた → 押されたお知らせは、画面が聞けるようになるまで取っておく（Notify.swift）
    func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) {
        Notify.shared.pageLoading()
    }

    /// ページを開き終わったら（説明書に行き来したときも）、時計・電波に重なる分をもう一度渡す
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        (webView.superview as? WebHostView)?.pushInsets(force: true)
    }

    // MARK: - Webの画面からのお願い（window.webkit.messageHandlers.tengel）

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any], let name = body["name"] as? String else { return }
        let id = (body["id"] as? NSNumber)?.intValue ?? 0
        let payload = body["payload"]
        switch name {
        case "share":
            share(payload as? [String: Any] ?? [:], id: id)
        case "copy":
            UIPasteboard.general.string = payload as? String ?? ""
            reply(id, ok: true, value: true)
        case "shot":
            // 第4.315版：的中の 結果ボードの ところを 画像に して（下に テンゲルの 帯）共有シートで 渡す。dry＝作るだけ（CI）
            shareShot(payload as? [String: Any] ?? [:], id: id)
        case "review":
            // 第4.315版：評価の お願い（Apple の 窓。本当に 出すか・回数〈1年に 3回まで〉は iOS が 決める）。dry＝出さずに 出せる かだけ
            let dry = ((payload as? [String: Any])?["dry"] as? NSNumber)?.boolValue ?? false
            guard let scene = webView?.window?.windowScene else {
                reply(id, ok: false, value: "画面が見つからなかったよ")
                return
            }
            if !dry { AppStore.requestReview(in: scene) }
            reply(id, ok: true, value: ["scene": true, "dry": dry])
        case "backup":
            guard let text = (payload as? [String: Any])?["text"] as? String else {
                reply(id, ok: false, value: "中身がないよ")
                return
            }
            do {
                // アプリを開いて最初に書くときだけ、前のファイルを「ひとつ前」として残す
                try AppFiles.writeBackup(text, keepPrevious: !backupWritten)
                backupWritten = true
                reply(id, ok: true, value: true)
            } catch {
                reply(id, ok: false, value: "アプリの中に保存できなかったよ（\(error.localizedDescription)）")
            }
        case "store":
            // App Storeに出ている版を調べる（更新そのものは App Store がする）
            Task { [weak self] in
                let info = await StoreCheck.lookup()
                self?.reply(id, ok: true, value: info.dictionary)
            }
        case "ocr":
            // オッズ画面のスクショの文字を、この端末の中で読む（どこにも送らない）
            guard let image = (payload as? [String: Any])?["data"] as? String, !image.isEmpty else {
                reply(id, ok: true, value: ["ok": false, "error": "image_rejected"])
                return
            }
            // 第4.228版：opt＝読み直し（画像の 一部 だけ を 大きく して 読む。馬番 だけ 読めなかった 行）
            let options = ReadOptions((payload as? [String: Any])?["opt"] as? [String: Any])
            Task { [weak self] in
                let result = await TextReader.read(base64: image, options: options)
                self?.reply(id, ok: true, value: result.dictionary)
            }
        case "layout":
            // テスト用：時計・電波・ホームバーに重なる分の測り方
            reply(id, ok: true, value: (webView?.superview as? WebHostView)?.layoutInfo ?? [:])
        case "zoom":
            // 拡大を1倍にもどす・2本指の拡大を止める／もどす（{ reset, lock }）
            zoom(payload as? [String: Any] ?? [:])
            reply(id, ok: true, value: ["zoom": webView?.scrollView.zoomScale ?? 1, "pinch": webView?.scrollView.pinchGestureRecognizer?.isEnabled ?? true])
        case "marker":
            // キーチェーンの「しるし」（初回プレゼント・サブスクの取引の番号）。ユーザーのデータは入れない
            reply(id, ok: true, value: Markers.handle(payload as? [String: Any] ?? [:]))
        case "iap":
            // App内課金（商品・買う・復元・届いている取引・終わらせる）
            let p = payload as? [String: Any] ?? [:]
            Task { [weak self] in
                let r = await Store.shared.handle(p)
                self?.reply(id, ok: true, value: r)
            }
        case "notify":
            // 結果確認のお知らせ（許可・入れ直し・押されたお知らせ）。文はWebの画面が決める
            let p = payload as? [String: Any] ?? [:]
            Task { [weak self] in
                let r = await Notify.shared.handle(p)
                self?.reply(id, ok: true, value: r)
            }
        case "room":
            // 馬カードバトルの 部屋（第4.176版）：部屋を 作る・入る・手を 送る・やめる（Room.swift。近くの iPhone と 直接：サーバーなし）
            reply(id, ok: true, value: Room.shared.handle(payload as? [String: Any] ?? [:]))
        case "friend":
            // フレンド（第4.260版）：知らせる・さがす・つなぐ・答える・字を 送る・切る（Friend.swift。近くの iPhone と 直接：サーバーなし）
            reply(id, ok: true, value: Friend.shared.handle(payload as? [String: Any] ?? [:]))
        case "server":
            // ネットの フレンド（第4.262版）：名前なしの ログイン・Firestore を 読む／書く（Server.swift。サーバーは Google の Firebase：つなぐ 先が アプリに ない ときは 使わない）
            let p = payload as? [String: Any] ?? [:]
            Task { [weak self] in
                let r = await Server.shared.handle(p)
                self?.reply(id, ok: true, value: r)
            }
        case "clock":
            // 時計の 番人（第4.191版）：いまの 時刻と、設定で かえられない 時計（電源を 入れてからの 時間・起動の 番号：Clock.swift）。どこにも 送らない
            // 第4.212版：net が ついて いたら、正しい 時刻を Apple の サーバーに 聞いて から 返す（電源を 入れ直した あと など：Clock.net）
            if let p = payload as? [String: Any], let n = p["net"] as? NSNumber, n.boolValue {
                Task { [weak self] in
                    let net = await Clock.net()
                    var value = Clock.sample()
                    value["net"] = net.dictionary
                    self?.reply(id, ok: true, value: value)
                }
            } else {
                reply(id, ok: true, value: Clock.sample())
            }
        case "statusBar":
            // 第4.224版：時計・電池の 帯の 色（"#RRGGBB"）と 字を 白に するか（light）。Webの 画面が 上の 帯の いちばん 上の 色を はかって 知らせる（kisekae.js）
            let p = payload as? [String: Any] ?? [:]
            let ok = StatusBarTint.shared.set(hex: p["color"] as? String ?? "", light: (p["light"] as? NSNumber)?.boolValue ?? true, window: webView?.window)
            reply(id, ok: ok, value: ok ? StatusBarTint.shared.info : "色の 形が ちがうよ")
        case "unseal":
            // 「データの更新」の ファイルを 開く（iOS に 入って いる 暗号＝Apple CryptoKit の AES-GCM。アプリは 自分の 暗号の 計算を 持たない：DataSeal.swift）
            if let text = DataSeal.open(payload as? [String: Any] ?? [:]) {
                reply(id, ok: true, value: text)
            } else {
                reply(id, ok: false, value: "データの形が違うよ")
            }
        #if DEBUG
        case "selftest":
            SelfTest.save(payload)
        #endif
        default:
            reply(id, ok: false, value: "知らないお願いだよ（\(name)）")
        }
    }

    private func reply(_ id: Int, ok: Bool, value: Any) {
        guard id > 0, let webView else { return }
        let js = "window.__nativeReply && window.__nativeReply(\(id), \(ok ? "true" : "false"), \(Self.jsonLiteral(value)))"
        webView.evaluateJavaScript(js, completionHandler: nil)
    }

    /// ファイルを共有シートで渡す（「ファイル」に保存・AirDrop・LINEなど）。渡したら true、閉じただけなら false を返す
    private func share(_ p: [String: Any], id: Int) {
        // 文字の ファイル（text）か、文字では ない ファイル（base64：第4.123版・Excel の ひな形）
        let bytes: Data? = (p["base64"] as? String).flatMap { Data(base64Encoded: $0) } ?? (p["text"] as? String).map { Data($0.utf8) }
        guard webView != nil, let data = bytes, !data.isEmpty else {
            reply(id, ok: false, value: "中身がないよ")
            return
        }
        let fileURL: URL
        do {
            fileURL = try AppFiles.shareFile(named: p["name"] as? String ?? "テンゲル.txt", data: data)
        } catch {
            reply(id, ok: false, value: "ファイルを作れなかったよ（\(error.localizedDescription)）")
            return
        }
        presentSheet([fileURL], id: id)
    }

    /// 第4.315版：的中の 結果ボードの ところ（rect：画面の 点）を 画像に して、下に テンゲルの 帯を つけて 共有シートで 渡す（X・LINE・写真に 保存 など）。
    /// 文（text：見出し ＋ #テンゲル ＋ App Store の リンク）も いっしょに。dry＝画像を 作るだけ（共有シートは 出さない：CI で 大きさと 明るさを 見る）
    private func shareShot(_ p: [String: Any], id: Int) {
        guard let webView else {
            reply(id, ok: false, value: "画面が見つからなかったよ")
            return
        }
        let r = p["rect"] as? [String: Any] ?? [:]
        func num(_ k: String) -> CGFloat { CGFloat((r[k] as? NSNumber)?.doubleValue ?? 0) }
        var rect = CGRect(x: num("x"), y: num("y"), width: num("w"), height: num("h")).intersection(webView.bounds)
        if rect.isNull || rect.width < 40 || rect.height < 40 { rect = webView.bounds }
        let text = String((p["text"] as? String ?? "").prefix(280))
        let dry = (p["dry"] as? NSNumber)?.boolValue ?? false
        let config = WKSnapshotConfiguration()
        config.rect = rect
        config.afterScreenUpdates = true
        Task { @MainActor [weak self] in
            let shot: UIImage
            do {
                shot = try await webView.takeSnapshot(configuration: config)
            } catch {
                self?.reply(id, ok: false, value: "画像を作れなかったよ（\(error.localizedDescription)）")
                return
            }
            guard let self else { return }
            let card = ShareCard.make(shot)
            if dry {
                self.reply(id, ok: true, value: ShareCard.stats(card, shot: shot))
                return
            }
            self.presentSheet(text.isEmpty ? [card] : [card, text], id: id)
        }
    }

    /// 共有シートを 出す（items：ファイルの URL・画像・文）。渡したら true、閉じただけなら false を 返す
    private func presentSheet(_ items: [Any], id: Int) {
        guard let webView, let presenter = Self.topViewController(from: webView) else {
            reply(id, ok: false, value: "画面が見つからなかったよ")
            return
        }
        let sheet = UIActivityViewController(activityItems: items, applicationActivities: nil)
        // 写真に 保存する 許可の 説明（NSPhotoLibraryAddUsageDescription）が ない アプリで「画像を保存」を 押すと 落ちる ので、ない ときは 出さない
        if Bundle.main.object(forInfoDictionaryKey: "NSPhotoLibraryAddUsageDescription") == nil {
            sheet.excludedActivityTypes = [.saveToCameraRoll]
        }
        sheet.completionWithItemsHandler = { [weak self] _, completed, _, _ in
            guard let bridge = self else { return }
            Task { @MainActor in
                bridge.reply(id, ok: true, value: completed)
            }
        }
        if let pop = sheet.popoverPresentationController {   // iPadは吹き出しで出す
            pop.sourceView = webView
            pop.sourceRect = CGRect(x: webView.bounds.midX, y: webView.bounds.midY, width: 1, height: 1)
            pop.permittedArrowDirections = []
        }
        presenter.present(sheet, animated: true)
    }

    private static func topViewController(from view: UIView) -> UIViewController? {
        var top = view.window?.rootViewController
        while let next = top?.presentedViewController {
            top = next
        }
        return top
    }
}

/// 第4.315版：シェアする 画像（結果ボードの ところ ＋ 下に テンゲルの 帯：アイコンの 深い 青緑と 金）
@MainActor
enum ShareCard {
    static let band = UIColor(red: 0.02, green: 0.10, blue: 0.12, alpha: 1)
    static let gold = UIColor(red: 0.95, green: 0.82, blue: 0.48, alpha: 1)

    static func make(_ shot: UIImage) -> UIImage {
        let w = shot.size.width, bandH = max(56, (w * 0.17).rounded())
        let size = CGSize(width: w, height: shot.size.height + bandH)
        let format = UIGraphicsImageRendererFormat()
        format.scale = shot.scale
        format.opaque = true
        return UIGraphicsImageRenderer(size: size, format: format).image { ctx in
            band.setFill()
            ctx.fill(CGRect(origin: .zero, size: size))
            shot.draw(in: CGRect(origin: .zero, size: shot.size))
            gold.withAlphaComponent(0.85).setFill()
            ctx.fill(CGRect(x: 0, y: shot.size.height, width: w, height: max(1, w / 390 * 1.5)))
            let title = NSAttributedString(string: "テンゲル", attributes: [.font: UIFont.systemFont(ofSize: bandH * 0.36, weight: .heavy), .foregroundColor: gold])
            let sub = NSAttributedString(string: "画像を入れるだけで競馬を自動判定", attributes: [.font: UIFont.systemFont(ofSize: bandH * 0.2, weight: .semibold), .foregroundColor: UIColor.white.withAlphaComponent(0.82)])
            let ts = title.size(), ss = sub.size(), gap = bandH * 0.05
            let top = shot.size.height + (bandH - ts.height - gap - ss.height) / 2
            title.draw(at: CGPoint(x: (w - ts.width) / 2, y: top))
            sub.draw(at: CGPoint(x: (w - ss.width) / 2, y: top + ts.height + gap))
        }
    }

    /// CI 用：できた 画像の 大きさ（ピクセル）と、撮った ところの 明るさ（0〜1：真っ黒＝写らなかった を 見つける）
    static func stats(_ card: UIImage, shot: UIImage) -> [String: Any] {
        var lum = -1.0
        if let cg = shot.cgImage {
            let n = 16
            var buf = [UInt8](repeating: 0, count: n * n * 4)
            buf.withUnsafeMutableBytes { raw in
                guard let c = CGContext(data: raw.baseAddress, width: n, height: n, bitsPerComponent: 8, bytesPerRow: n * 4,
                                        space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { return }
                c.draw(cg, in: CGRect(x: 0, y: 0, width: n, height: n))
            }
            var sum = 0.0
            for i in 0..<(n * n) {
                sum += (0.2126 * Double(buf[i * 4]) + 0.7152 * Double(buf[i * 4 + 1]) + 0.0722 * Double(buf[i * 4 + 2])) / 255
            }
            lum = sum / Double(n * n)
        }
        // 小さい 見本（はば 240 の JPEG：CI の 結果で 見た目を 見る）
        let tw: CGFloat = 240, tsize = CGSize(width: tw, height: (card.size.height * tw / max(1, card.size.width)).rounded())
        let tf = UIGraphicsImageRendererFormat()
        tf.scale = 1
        tf.opaque = true
        let small = UIGraphicsImageRenderer(size: tsize, format: tf).image { _ in card.draw(in: CGRect(origin: .zero, size: tsize)) }
        let thumb = small.jpegData(compressionQuality: 0.7)?.base64EncodedString() ?? ""
        return ["dry": true, "w": Int(card.size.width * card.scale), "h": Int(card.size.height * card.scale),
                "shotW": Int(shot.size.width * shot.scale), "shotH": Int(shot.size.height * shot.scale), "lum": (lum * 1000).rounded() / 1000, "thumb": thumb]
    }
}
