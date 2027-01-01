import Foundation
import WebKit

/// アプリの中の画面を tengel://localhost/ で出す。
/// Web版と同じように保存場所（IndexedDB・localStorage）が使えて、電波がなくても開ける。
final class AppSchemeHandler: NSObject, WKURLSchemeHandler {
    static let scheme = "tengel"
    static let startURL = URL(string: "tengel://localhost/index.html")!

    func webView(_ webView: WKWebView, start urlSchemeTask: WKURLSchemeTask) {
        guard let url = urlSchemeTask.request.url else {
            urlSchemeTask.didFailWithError(URLError(.badURL))
            return
        }
        var path = url.path
        if path.isEmpty || path == "/" {
            path = "/index.html"
        }
        let name = (path as NSString).lastPathComponent
        var body: Data?
        if path == "/__native/autobackup.json" {
            body = AppFiles.readBackup()
        } else if path.hasPrefix("/__selftest/") {
            #if DEBUG
            body = SelfTest.file(named: name)
            #endif
        } else {
            // 第4.109版：ファイルは メモリに 写す だけ（.alwaysMapped）。前は 動画の「Range」の たびに ファイルを まるごと 読み直して いた
            // （11MB の 動画なら 1回ごとに 11MB）→ 写して おけば 使う 所だけ 読む（subdata は その 範囲だけ）。写せない ときは 前と 同じ 読み方
            // 第4.332版：素材（絵・音・動画・字・データ）は 箱（pk_*.bin）の 中から（AppPack）。箱に ない もの（画面の .html・.js）は 今までどおり ファイルから
            body = AppPack.data(named: name) ?? AppFiles.webFile(named: name).flatMap { (try? Data(contentsOf: $0, options: .alwaysMapped)) ?? (try? Data(contentsOf: $0)) }
        }
        if let body {
            // 動画（超神様的中・超プレミアム神様的中の mp4：第5弾）は、再生のしくみが「Range: bytes=〜」で少しずつ読む → その部分だけ 206 で返す
            if let range = Self.byteRange(urlSchemeTask.request.value(forHTTPHeaderField: "Range"), total: body.count) {
                let from = body.startIndex      // 第4.332版：箱の 中の 一部分は、はじまりが 0 では ない
                respond(urlSchemeTask, url: url, status: 206, type: AppFiles.mimeType(for: name), body: body.subdata(in: (from + range.lowerBound)..<(from + range.upperBound)),
                        extra: ["Content-Range": "bytes \(range.lowerBound)-\(range.upperBound - 1)/\(body.count)"])
            } else {
                respond(urlSchemeTask, url: url, status: 200, type: AppFiles.mimeType(for: name), body: body)
            }
        } else {
            respond(urlSchemeTask, url: url, status: 404, type: "text/plain; charset=utf-8", body: Data("not found".utf8))
        }
    }

    func webView(_ webView: WKWebView, stop urlSchemeTask: WKURLSchemeTask) {}

    /// "bytes=100-199"・"bytes=100-"・"bytes=-200" → その範囲（ファイルの中に入るところだけ）。読めないときや範囲外は nil（ぜんぶを 200 で返す）
    static func byteRange(_ header: String?, total: Int) -> Range<Int>? {
        guard let header, total > 0, header.lowercased().hasPrefix("bytes="),
              let spec = header.dropFirst(6).split(separator: ",").first else { return nil }
        let parts = spec.split(separator: "-", maxSplits: 1, omittingEmptySubsequences: false).map { $0.trimmingCharacters(in: .whitespaces) }
        guard parts.count == 2 else { return nil }
        if parts[0].isEmpty {
            guard let suffix = Int(parts[1]), suffix > 0 else { return nil }
            return max(0, total - suffix)..<total
        }
        guard let start = Int(parts[0]), start >= 0, start < total else { return nil }
        let end = parts[1].isEmpty ? total - 1 : min(Int(parts[1]) ?? (total - 1), total - 1)
        guard end >= start else { return nil }
        return start..<(end + 1)
    }

    private func respond(_ task: WKURLSchemeTask, url: URL, status: Int, type: String, body: Data, extra: [String: String] = [:]) {
        // 第4.219版（まさちゃん 2026/11/25「なんか全体的にめちゃくちゃ重い！理由見つけて改善して！」）：アプリの 中の 絵・字・データ（中身が かわらない ファイル）は
        //   WebKit の メモリの キャッシュに のこして 使い回して もらう。前は ぜんぶ no-store だった ので、同じ 絵を 画面に 出す たびに
        //   （着せ替えの タイル・結果ボード・カードバトルの カード …）ここで 読み直して 送り、iPhone が その 絵を ほどき直して いた（同じ 絵が 2か所に あれば 2まいぶん）。
        //   中身が かわる もの（自動バックアップ・テストの 合図）・画面 そのもの（.html）・一部分（206）・見つからない（404）は 今まで どおり no-store
        let fixed = status == 200 && !url.path.hasPrefix("/__native/") && !url.path.hasPrefix("/__selftest/") && !type.hasPrefix("text/html")
        var headers = ["Content-Type": type, "Content-Length": String(body.count), "Cache-Control": fixed ? "max-age=31536000, immutable" : "no-store", "Accept-Ranges": "bytes"]
        for (key, value) in extra {
            headers[key] = value
        }
        guard let response = HTTPURLResponse(url: url, statusCode: status, httpVersion: "HTTP/1.1", headerFields: headers) else {
            task.didFailWithError(URLError(.cannotParseResponse))
            return
        }
        task.didReceive(response)
        task.didReceive(body)
        task.didFinish()
    }
}

/// 第4.332版：素材の 箱。Swift Playground が 1,600こを こえる ファイルの プロジェクトを 読み込めない ことが ある ので、素材は 箱（pk_*.bin）に つないで 入れて ある。
/// 目次＝pack.json（名前 → [箱の 番号, はじまり, 長さ]：ios/appbox.py が 作る）。箱は メモリに 写す だけ（.alwaysMapped）＝ 使う 所だけ 読む
enum AppPack {
    private struct List: Decodable, Sendable {
        let p: [String]
        let f: [String: [Int]]
    }

    private static let list: List? = AppFiles.webFile(named: "pack.json")
        .flatMap { try? Data(contentsOf: $0) }
        .flatMap { try? JSONDecoder().decode(List.self, from: $0) }

    private static let boxes: [Data?] = (list?.p ?? []).map { name in
        AppFiles.webFile(named: name).flatMap { (try? Data(contentsOf: $0, options: .alwaysMapped)) ?? (try? Data(contentsOf: $0)) }
    }

    /// 名前の 素材（箱の 中の その 所）。箱に ない・目次が おかしい ときは nil
    static func data(named name: String) -> Data? {
        guard let e = list?.f[name], e.count == 3, boxes.indices.contains(e[0]), let box = boxes[e[0]],
              e[1] >= 0, e[2] > 0, e[1] <= box.count - e[2] else { return nil }
        return box[(box.startIndex + e[1])..<(box.startIndex + e[1] + e[2])]
    }
}

/// アプリの中のファイル：画面（Resources/）・自動バックアップ・共有するファイル
enum AppFiles {
    // MARK: 画面のファイル（Resources/ の中。名前だけで探す）

    /// 画面のファイルがある場所（アプリの中、またはアプリの中の .bundle）
    static let webRoots: [URL] = {
        var roots: [URL] = []
        // ふつうはアプリ（Bundle.main）。Swift Playgrounds で動かすときのために、このコードが入っている場所も見る
        for base in [Bundle.main.bundleURL, Bundle(for: AppSchemeHandler.self).bundleURL] where !roots.contains(base) {
            roots.append(base)
            roots.append(base.appendingPathComponent("Resources", isDirectory: true))
            if let items = try? FileManager.default.contentsOfDirectory(at: base, includingPropertiesForKeys: nil) {
                for item in items where item.pathExtension == "bundle" {
                    roots.append(item)
                    roots.append(item.appendingPathComponent("Resources", isDirectory: true))
                }
            }
        }
        return roots
    }()

    static func webFile(named name: String) -> URL? {
        guard !name.isEmpty, !name.hasPrefix("."), !name.contains("/") else { return nil }
        for root in webRoots {
            let url = root.appendingPathComponent(name)
            if FileManager.default.fileExists(atPath: url.path) {
                return url
            }
        }
        return nil
    }

    static func mimeType(for name: String) -> String {
        switch (name as NSString).pathExtension.lowercased() {
        case "html", "htm": return "text/html; charset=utf-8"
        case "js", "mjs": return "text/javascript; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "json": return "application/json; charset=utf-8"
        case "svg": return "image/svg+xml"
        case "png": return "image/png"
        case "jpg", "jpeg": return "image/jpeg"
        case "webp": return "image/webp"
        case "gif": return "image/gif"
        case "mp4": return "video/mp4"
        case "m4a": return "audio/mp4"   // 的中ボタンの効果音（第3弾）
        case "mp3": return "audio/mpeg"  // 決戦調査の フィールドの 音（第4.210版）
        case "wav": return "audio/wav"   // レースの ひづめの 音（第4.324版）
        case "woff2": return "font/woff2"
        case "woff": return "font/woff"
        case "ttf": return "font/ttf"
        default: return "application/octet-stream"
        }
    }

    // MARK: 自動バックアップ（記録・買い目・マザーデータ。APIキーは入らない）

    /// アプリの中の「Application Support」（iPhone・iPadのバックアップにも入る場所）
    static var supportDirectory: URL {
        let url = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        try? FileManager.default.createDirectory(at: url, withIntermediateDirectories: true)
        return url
    }

    static var backupURL: URL { supportDirectory.appendingPathComponent("tengel-autobackup.json") }
    static var previousBackupURL: URL { supportDirectory.appendingPathComponent("tengel-autobackup-prev.json") }

    static func writeBackup(_ text: String, keepPrevious: Bool) throws {
        let fm = FileManager.default
        let url = backupURL
        if keepPrevious, fm.fileExists(atPath: url.path) {
            let prev = previousBackupURL
            try? fm.removeItem(at: prev)
            try? fm.copyItem(at: url, to: prev)
        }
        try Data(text.utf8).write(to: url, options: .atomic)
    }

    static func readBackup() -> Data? {
        try? Data(contentsOf: backupURL)
    }

    // MARK: 共有シートで渡すファイル（一時的な場所）

    private static var shareRoot: URL {
        FileManager.default.temporaryDirectory.appendingPathComponent("share", isDirectory: true)
    }

    static func clearSharedFiles() {
        try? FileManager.default.removeItem(at: shareRoot)
    }

    static func shareFile(named rawName: String, text: String) throws -> URL {
        try shareFile(named: rawName, data: Data(text.utf8))
    }

    /// 第4.123版：文字では ない ファイル（マザーデータの 入力用 Excel の ひな形 .xlsx など）も 渡せる ように
    static func shareFile(named rawName: String, data: Data) throws -> URL {
        let dir = shareRoot.appendingPathComponent(UUID().uuidString, isDirectory: true)
        try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        var name = rawName.components(separatedBy: CharacterSet(charactersIn: "/\\:")).joined(separator: "_")
            .trimmingCharacters(in: .whitespacesAndNewlines)
        if name.isEmpty || name.hasPrefix(".") {
            name = "テンゲル.txt"
        }
        let url = dir.appendingPathComponent(name)
        try data.write(to: url, options: .atomic)
        return url
    }
}

#if DEBUG
/// 自動テスト（GitHubのMacのシミュレーターで使う）。起動するときに -tengelSelfTest をつけたときだけ動く
enum SelfTest {
    static var enabled: Bool { ProcessInfo.processInfo.arguments.contains("-tengelSelfTest") }

    static var documents: URL { FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0] }

    @MainActor
    static func install(on config: WKWebViewConfiguration) {
        guard enabled,
              let js = try? String(contentsOf: documents.appendingPathComponent("selftest.js"), encoding: .utf8) else { return }
        config.userContentController.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
    }

    /// テストの合図（CIがスクショを撮り終わったら置く ack-*.txt）を画面から読めるようにする
    static func file(named name: String) -> Data? {
        guard enabled, !name.isEmpty, !name.contains("/"), !name.hasPrefix(".") else { return nil }
        return try? Data(contentsOf: documents.appendingPathComponent(name))
    }

    static func save(_ payload: Any?) {
        guard enabled, let p = payload as? [String: Any], let file = p["file"] as? String, let text = p["text"] as? String,
              !file.isEmpty, !file.contains("/"), !file.hasPrefix(".") else { return }
        try? Data(text.utf8).write(to: documents.appendingPathComponent(file), options: .atomic)
    }
}
#endif
