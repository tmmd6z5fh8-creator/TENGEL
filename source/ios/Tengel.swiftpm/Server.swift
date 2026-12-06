import Foundation
import Security

/// ネットの フレンド（第4.262版）：サーバー（Google の Firebase：名前なしの ログイン・Firestore）に、この アプリから 直接 つなぐ（REST）。
///  ・つなぐ 先（srv.json：API キー・プロジェクト ID・バンドル ID）は アプリを 作る ときに 入れる（公開の リポジトリには 入れない）。ない ときは 使わない
///  ・ログインの しるし（更新用の トークン）は キーチェーン（この 端末 だけ）。アプリを 消して 入れ直したら 新しい アカウント（UserDefaults の 印で 見る）
///  ・何を 読む・書くかは Webの 画面（friend_net.js）が 決める。ここは ログインと 通信 だけ（だれが 何を 読めるかは サーバーの ルール：source/server/firestore.rules）
///  ・第4.268版：カードバトルの ネット対戦（{ op: "battle", b: {…} }）：ログインの しるしを つけて テンゲルの 対戦サーバー（Cloud Run・日本：source/server/battle）へ そのまま 送る。
///    行き先は srv.json の n（プロジェクトの 番号）から 決まる https://tengel-battle-<n>.asia-northeast1.run.app（n が ない ビルドでは 使わない）
@MainActor
final class Server {
    static let shared = Server()

    struct Config {
        let key: String
        let project: String
        let bundle: String
        let battle: String?      // 第4.268版：ネット対戦の サーバー（なければ 使わない）
    }

    struct Fail: Error {
        let why: String
        var status: Int = 0
        var msg: String = ""
    }

    let config: Config? = Server.loadConfig()
    private var uid: String?
    private var refresh: String?
    private var idToken: String?
    private var idUntil = Date.distantPast
    private var loaded = false
    private var signing: Task<String, Error>?
    private var pending: Task<String, Error>?

    private static let service = "jp.tengel.app.server"
    private static let hereKey = "tengel.server.here"      // この インストールで 使った 印（アプリを 消すと 消える）
    private static let spareKey = "tengel.server.s"        // キーチェーンに 書けない ときだけ（シミュレーターの 署名なし ビルド など）

    /// キャッシュも クッキーも 持たない 通信
    private let session: URLSession = {
        let c = URLSessionConfiguration.ephemeral
        c.timeoutIntervalForRequest = 15
        c.timeoutIntervalForResource = 25
        c.waitsForConnectivity = false
        c.httpCookieStorage = nil
        c.urlCache = nil
        c.requestCachePolicy = .reloadIgnoringLocalCacheData
        return URLSession(configuration: c)
    }()

    nonisolated static func loadConfig() -> Config? {
        guard let url = Bundle.main.url(forResource: "srv", withExtension: "json"),
              let data = try? Data(contentsOf: url),
              let o = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any],
              let k = o["k"] as? String, let p = o["p"] as? String, let b = o["b"] as? String,
              k.count >= 20, k.count <= 80, !p.isEmpty, p.count <= 64, !b.isEmpty, b.count <= 128,
              k.range(of: "^[A-Za-z0-9_-]+$", options: .regularExpression) != nil,
              p.range(of: "^[a-z0-9-]+$", options: .regularExpression) != nil else { return nil }
        var battle: String?
        if let n = o["n"] as? String, n.range(of: "^[0-9]{6,16}$", options: .regularExpression) != nil {
            battle = "https://tengel-battle-" + n + ".asia-northeast1.run.app"
        }
        return Config(key: k, project: p, bundle: b, battle: battle)
    }

    /// Webの 画面からの お願い：{ op: 'info'|'signin'|'fs'|'drop'|'forget'|'battle', ... }
    func handle(_ p: [String: Any]) async -> [String: Any] {
        let op = p["op"] as? String ?? ""
        guard let config else { return ["ok": false, "why": "off"] }
        do {
            switch op {
            case "info":
                load()
                return ["ok": true, "on": true, "uid": uid ?? "", "p": config.project, "bt": config.battle != nil]
            case "battle":
                return try await battle(p)
            case "signin":
                let u = try await ensureUser()
                return ["ok": true, "uid": u, "p": config.project]
            case "fs":
                return try await firestore(p)
            case "drop":
                let gone = try await dropAccount()
                return ["ok": true, "gone": gone]
            case "forget":
                forget()
                return ["ok": true]
            default:
                return ["ok": false, "why": "op"]
            }
        } catch let f as Fail {
            return ["ok": false, "why": f.why, "status": f.status, "msg": f.msg]
        } catch {
            return ["ok": false, "why": "net", "msg": String(String(describing: error).prefix(200))]
        }
    }

    // MARK: - ログインの しるし

    private func load() {
        guard !loaded else { return }
        loaded = true
        let d = UserDefaults.standard
        if !d.bool(forKey: Self.hereKey) {
            // 初めて／入れ直した：前の インストールの ログインは 使わない（アプリを 消すと データも 消える）
            Self.kcDelete()
            d.removeObject(forKey: Self.spareKey)
            d.set(true, forKey: Self.hereKey)
        }
        guard let raw = Self.kcRead() ?? d.string(forKey: Self.spareKey),
              let data = raw.data(using: .utf8),
              let o = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any],
              let u = o["u"] as? String, let r = o["r"] as? String, !u.isEmpty, !r.isEmpty else { return }
        uid = u
        refresh = r
    }

    private func save() {
        guard let uid, let refresh,
              let data = try? JSONSerialization.data(withJSONObject: ["u": uid, "r": refresh]),
              let text = String(data: data, encoding: .utf8) else { return }
        if Self.kcWrite(text) == errSecSuccess {
            UserDefaults.standard.removeObject(forKey: Self.spareKey)
        } else {
            UserDefaults.standard.set(text, forKey: Self.spareKey)
        }
    }

    private func forget() {
        uid = nil
        refresh = nil
        idToken = nil
        idUntil = .distantPast
        Self.kcDelete()
        UserDefaults.standard.removeObject(forKey: Self.spareKey)
        UserDefaults.standard.set(true, forKey: Self.hereKey)
        loaded = true
    }

    private static func kcQuery() -> [String: Any] {
        [kSecClass as String: kSecClassGenericPassword,
         kSecAttrService as String: service,
         kSecAttrAccount as String: "s"]
    }

    private static func kcRead() -> String? {
        var q = kcQuery()
        q[kSecReturnData as String] = kCFBooleanTrue
        q[kSecMatchLimit as String] = kSecMatchLimitOne
        var out: CFTypeRef?
        guard SecItemCopyMatching(q as CFDictionary, &out) == errSecSuccess, let data = out as? Data else { return nil }
        return String(data: data, encoding: .utf8)
    }

    private static func kcWrite(_ text: String) -> OSStatus {
        let data = Data(text.utf8)
        let q = kcQuery()
        var st = SecItemUpdate(q as CFDictionary, [kSecValueData as String: data] as CFDictionary)
        if st == errSecItemNotFound {
            var add = q
            add[kSecValueData as String] = data
            // この 端末 だけ（バックアップを べつの 端末に もどしても 入らない・iCloud キーチェーンで 同期しない）
            add[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
            st = SecItemAdd(add as CFDictionary, nil)
        }
        return st
    }

    private static func kcDelete() {
        _ = SecItemDelete(kcQuery() as CFDictionary)
    }

    // MARK: - ログイン（名前なしの アカウント）

    private func ensureUser() async throws -> String {
        load()
        if let uid, refresh != nil { return uid }
        if let signing { return try await signing.value }
        let t = Task { () throws -> String in try await self.signUp() }
        signing = t
        defer { signing = nil }
        return try await t.value
    }

    private func signUp() async throws -> String {
        let o = try await post("https://identitytoolkit.googleapis.com/v1/accounts:signUp", json: ["returnSecureToken": true])
        guard let id = o["idToken"] as? String, let r = o["refreshToken"] as? String, let u = o["localId"] as? String, !u.isEmpty else {
            throw Fail(why: "auth", msg: "signup")
        }
        uid = u
        refresh = r
        idToken = id
        let sec = Double(o["expiresIn"] as? String ?? "") ?? 3600
        idUntil = Date().addingTimeInterval(max(60, sec - 300))
        save()
        return u
    }

    /// サーバーに 見せる しるし（1時間で 切れる → 更新用の トークンで 新しく する）
    private func token(force: Bool = false) async throws -> String {
        _ = try await ensureUser()
        if !force, let idToken, Date() < idUntil { return idToken }
        if let pending { return try await pending.value }
        let t = Task { () throws -> String in try await self.refreshToken() }
        pending = t
        defer { pending = nil }
        return try await t.value
    }

    private func refreshToken() async throws -> String {
        guard refresh != nil else { throw Fail(why: "auth", msg: "none") }
        let rt = refresh?.addingPercentEncoding(withAllowedCharacters: .alphanumerics) ?? ""
        let (status, o) = try await keyed("https://securetoken.googleapis.com/v1/token", type: "application/x-www-form-urlencoded",
                                          body: Data(("grant_type=refresh_token&refresh_token=" + rt).utf8))
        guard (200..<300).contains(status), let id = o["id_token"] as? String else {
            let m = Self.errMessage(o)
            if ["TOKEN_EXPIRED", "USER_DISABLED", "USER_NOT_FOUND", "INVALID_REFRESH_TOKEN"].contains(where: { m.hasPrefix($0) }) {
                forget()      // この ログインは もう 使えない（Webの 画面が 新しい アカウントに するか 決める）
                throw Fail(why: "gone", status: status, msg: m)
            }
            throw Fail(why: "auth", status: status, msg: m)
        }
        if let r = o["refresh_token"] as? String, !r.isEmpty, r != self.refresh {
            self.refresh = r
            save()
        }
        idToken = id
        let sec = Double(o["expires_in"] as? String ?? "") ?? 3600
        idUntil = Date().addingTimeInterval(max(60, sec - 300))
        return id
    }

    /// アカウントを 消す（サーバーの データは Webの 画面が 先に 消す）。消せなくても この 端末の ログインは 忘れる
    private func dropAccount() async throws -> Bool {
        load()
        guard refresh != nil else {
            forget()
            return true
        }
        var gone = false
        do {
            let tok = try await token()
            _ = try await post("https://identitytoolkit.googleapis.com/v1/accounts:delete", json: ["idToken": tok])
            gone = true
        } catch let f as Fail where f.why == "net" {
            throw f      // つながらない：消さずに 待つ（あとで もう一度）
        } catch {
            gone = false      // 古い ログインで 消せない など：中身の ない アカウントの 形 だけ 残る
        }
        forget()
        return gone
    }

    // MARK: - Firestore（REST）

    private func firestore(_ p: [String: Any]) async throws -> [String: Any] {
        guard let config else { throw Fail(why: "off") }
        let method = (p["m"] as? String ?? "GET").uppercased()
        guard ["GET", "POST", "PATCH", "DELETE"].contains(method) else { throw Fail(why: "bad", msg: "method") }
        let path = p["p"] as? String ?? ""
        guard path.count <= 700,
              path.range(of: "^(/[A-Za-z0-9_-]{1,128}){0,8}(:commit|:runQuery|:batchGet)?$", options: .regularExpression) != nil else {
            throw Fail(why: "bad", msg: "path")
        }
        guard var comps = URLComponents(string: "https://firestore.googleapis.com/v1/projects/\(config.project)/databases/(default)/documents" + path) else {
            throw Fail(why: "bad", msg: "url")
        }
        var items: [URLQueryItem] = []
        if let q = p["q"] as? [String: Any] {
            if let n = (q["pageSize"] as? NSNumber)?.intValue, n > 0, n <= 300 { items.append(URLQueryItem(name: "pageSize", value: String(n))) }
            if let t = q["pageToken"] as? String, t.count <= 400 { items.append(URLQueryItem(name: "pageToken", value: t)) }
        }
        if !items.isEmpty { comps.queryItems = items }
        guard let url = comps.url else { throw Fail(why: "bad", msg: "url") }
        var body: Data?
        if let b = p["b"] {
            guard JSONSerialization.isValidJSONObject(b) else { throw Fail(why: "bad", msg: "body") }
            body = try JSONSerialization.data(withJSONObject: b)
            guard (body?.count ?? 0) <= 900_000 else { throw Fail(why: "bad", msg: "size") }
        }
        for attempt in 0..<2 {
            let tok = try await token(force: attempt == 1)
            var req = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 15)
            req.httpMethod = method
            req.setValue("Bearer " + tok, forHTTPHeaderField: "Authorization")
            req.setValue(config.bundle, forHTTPHeaderField: "X-Ios-Bundle-Identifier")
            if let body {
                req.setValue("application/json", forHTTPHeaderField: "Content-Type")
                req.httpBody = body
            }
            let (status, out) = try await send(req)
            if status == 401 && attempt == 0 { continue }      // しるしが 古かった：新しく して もう 1回
            return ["ok": (200..<300).contains(status), "status": status, "body": out]
        }
        throw Fail(why: "auth", status: 401, msg: "token")
    }

    // MARK: - ネット対戦（第4.268版）

    /// { b: {op, …} } を 対戦サーバーへ（POST /api・ログインの しるし つき）→ { ok, status, r: サーバーの 返事 }
    private func battle(_ p: [String: Any]) async throws -> [String: Any] {
        guard let config, let base = config.battle, let url = URL(string: base + "/api") else { throw Fail(why: "nobattle") }
        guard let b = p["b"] as? [String: Any], JSONSerialization.isValidJSONObject(b) else { throw Fail(why: "bad", msg: "body") }
        let body = try JSONSerialization.data(withJSONObject: b)
        guard body.count <= 32_000 else { throw Fail(why: "bad", msg: "size") }
        for attempt in 0..<2 {
            let tok = try await token(force: attempt == 1)
            var req = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 12)
            req.httpMethod = "POST"
            req.setValue("Bearer " + tok, forHTTPHeaderField: "Authorization")
            req.setValue("application/json", forHTTPHeaderField: "Content-Type")
            req.httpBody = body
            let (status, out) = try await send(req)
            if status == 401 && attempt == 0 { continue }      // しるしが 古かった：新しく して もう 1回
            return ["ok": status == 200, "status": status, "r": out]
        }
        throw Fail(why: "auth", status: 401, msg: "token")
    }

    // MARK: - 通信

    /// API キーを 見せる 通信：キーは 見出し（X-Goog-Api-Key）で わたす（道〈URL〉に 入れない＝記録に 残らない）。受けとって もらえない ときだけ 道に 入れて もう 1回
    private func keyed(_ address: String, type: String, body: Data) async throws -> (Int, [String: Any]) {
        guard let config else { throw Fail(why: "off") }
        for inURL in [false, true] {
            guard let url = URL(string: inURL ? address + "?key=" + config.key : address) else { throw Fail(why: "off") }
            var req = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 15)
            req.httpMethod = "POST"
            req.setValue(type, forHTTPHeaderField: "Content-Type")
            req.setValue(config.bundle, forHTTPHeaderField: "X-Ios-Bundle-Identifier")
            if !inURL { req.setValue(config.key, forHTTPHeaderField: "X-Goog-Api-Key") }
            req.httpBody = body
            let (status, raw) = try await send(req)
            let o = raw as? [String: Any] ?? [:]
            let m = Self.errMessage(o).lowercased()
            if !inURL && (status == 400 || status == 401 || status == 403) && (m.contains("api key") || m.contains("api_key")) { continue }
            return (status, o)
        }
        throw Fail(why: "auth", msg: "key")
    }

    private func post(_ address: String, json: [String: Any]) async throws -> [String: Any] {
        let (status, o) = try await keyed(address, type: "application/json", body: try JSONSerialization.data(withJSONObject: json))
        guard (200..<300).contains(status) else {
            let m = Self.errMessage(o)
            // 名前なしの ログインが Firebase で 有効に なって いない
            let off = m.hasPrefix("ADMIN_ONLY_OPERATION") || m.hasPrefix("OPERATION_NOT_ALLOWED")
            throw Fail(why: off ? "auth_off" : "auth", status: status, msg: m)
        }
        return o
    }

    private func send(_ req: URLRequest) async throws -> (Int, Any) {
        let result: (Data, URLResponse)
        do {
            result = try await session.data(for: req)
        } catch {
            throw Fail(why: "net", msg: String(String(describing: error).prefix(160)))
        }
        let (data, resp) = result
        let status = (resp as? HTTPURLResponse)?.statusCode ?? 0
        let body: Any = data.isEmpty ? NSNull() : ((try? JSONSerialization.jsonObject(with: data, options: [.fragmentsAllowed])) ?? NSNull())
        return (status, body)
    }

    private static func errMessage(_ o: [String: Any]) -> String {
        if let e = o["error"] as? [String: Any], let m = e["message"] as? String { return String(m.prefix(120)) }
        if let e = o["error"] as? String { return String(e.prefix(120)) }
        return ""
    }
}
