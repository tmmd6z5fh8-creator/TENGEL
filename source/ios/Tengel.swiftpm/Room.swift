import Foundation
import MultipeerConnectivity
import UIKit

// 馬カードバトルの「部屋」（第4.176版・まさちゃん 2026/11/15 21:54「部屋を作成して、友達と対戦」）
//  ・近くに いる iPhone どうしが 直接 つながる（Apple の MultipeerConnectivity：Wi‑Fi・Bluetooth）。サーバーは 使わない・インターネットにも 出ない
//  ・部屋を 作る 人（ホスト）＝まわりに「部屋番号」を 知らせる ／ 入る 人（ゲスト）＝同じ 番号の 部屋を さがして 入る。つながるのは 1対1
//  ・通信は 暗号化（encryptionPreference: .required）。送るのは 対戦の 手と 画面に 出す ことだけ（Webの 画面が 作る 文字）。名前や 端末の 名前は 送らない
//  ・Webの 画面からの お願い（window.webkit.messageHandlers.tengel の name: "room"）：
//      { op: "host", room: "1234" }・{ op: "join", room: "1234" }・{ op: "send", data: "…" }・{ op: "stop" }・{ op: "state" }
//  ・Webの 画面への 知らせ（window.__nativeEvent("room", …)）：
//      { ev: "state", state: "hosting"／"searching"／"connecting"／"connected"／"idle" }・{ ev: "data", data: "…" }・{ ev: "error", why: "…" }
//  ・Package.swift の capabilities に .localNetwork（説明の 文と Bonjour の 名前 _tengel-cb._tcp／_udp）が いる（はじめて 使う ときに iOS が「ローカルネットワーク」の 確認を 出す）
//  ・MultipeerConnectivity の 返事は いろいろな スレッドに 来る → つなぎ役（RoomLink）が 自分の 鍵（NSLock）で 守って、
//    アプリ（メイン）には 文字と 数だけ の できごと（RoomEvent：Sendable）を 渡す（Swift 6 の 厳しい チェックでも 通る 形）
//  ・第4.266版（まさちゃん 2026/12/06 01:57「友達テストで、カードバトル部屋作ってやると、部屋は入れるのにすぐに接続切れちゃう…原因を見つけて改善して！」）：
//    iPhone どうしが 直接（同じ Wi‑Fi で なく）つながって いる とき、字が 流れない 間（カードを 選んで いる 間・参加コインを 見て いる 間）に
//    iOS が つながりを 切る ことが ある（iOS 15 から：Apple の 開発者フォーラム「1秒ごとに 合図を 送ると 切れない」）→
//    ①つながって いる 間は 1秒ごとに 小さな 合図（1バイトの 0：ALIVE）を 送る。届いた 合図は Webの 画面に 渡さない（前の 版の アプリには 字の 形で ない ので 読まれない）
//    ②つながっても 部屋を 知らせる・さがす のは 止めない（部屋を 閉じる まで：止めた とたんに 直接の つながりの 道〈AWDL〉が 閉じる ことが ある・2人目は 前と 同じく ことわる）
//    ③自分で 部屋を 閉じた ときも 知らせる（{ ev: "state", state: "closed" }：フレンドの 近況の 交換は 部屋が 終わって から〈friend.js〉）
//    ④つながって いる 間は 画面を 自動で 消さない（isIdleTimerDisabled：相手の 番を 待って いる 間に 画面が 消えると アプリが うしろに 行って つながりが 切れる）。部屋が 終わったら もどす

/// Bonjour の サービスの 名前（15字まで・小文字と 数字と ハイフン）
private let roomService = "tengel-cb"

/// 第4.266版：つながって いる 間の 合図（1秒ごと）。対戦の 字（JSON）は「{」で はじまる ので まざらない
private let roomAlive = Data([0])

/// つなぎ役から アプリ（メイン）へ 渡す できごと
struct RoomEvent: Sendable {
    let link: Int        // どの つなぎ役の できごとか（前の 部屋の 残りを 捨てる ため）
    let kind: String     // "state"・"data"・"error"
    let text: String
}

/// Webの 画面と つなぎ役の あいだ（メイン）
@MainActor
final class Room {
    static let shared = Room()

    /// Webの 画面へ
    var onEvent: (([String: Any]) -> Void)?

    private var link: RoomLink?
    private var serial = 0
    private var state = "idle"
    private var lastAlive = 0      // 第4.266版：前の 部屋で 届いた 合図の 数（GitHub の Mac の たしかめ：{ op: "state" } の alive）

    func handle(_ p: [String: Any]) -> [String: Any] {
        let op = p["op"] as? String ?? ""
        switch op {
        case "host", "join":
            let room = p["room"] as? String ?? ""
            guard room.count == 4, room.allSatisfy({ ("0"..."9").contains($0) }) else {
                return ["ok": false, "why": "room"]
            }
            stop()
            serial += 1
            let host = op == "host"
            let made = RoomLink(id: serial, room: room, host: host) { ev in
                Task { @MainActor in Room.shared.deliver(ev) }
            }
            link = made
            state = host ? "hosting" : "searching"
            made.start()
            return ["ok": true, "state": state]
        case "send":
            guard let link, let text = p["data"] as? String else { return ["ok": false, "why": "off"] }
            return ["ok": link.send(text)]
        case "stop":
            stop()
            return ["ok": true]
        case "state":
            return ["ok": true, "state": state, "alive": link?.aliveHeard ?? lastAlive]
        default:
            return ["ok": false, "why": "op"]
        }
    }

    private func stop() {
        let was = link != nil && state == "connected"
        if let link {
            lastAlive = link.aliveHeard
        }
        link?.stop()
        link = nil
        state = "idle"
        awake(false)
        if was {
            onEvent?(["ev": "state", "state": "closed"])      // 第4.266版：つながって いた 部屋を 自分で 閉じた
        }
    }

    /// 第4.266版：部屋で つながって いる 間は 画面を 自動で 消さない
    private func awake(_ on: Bool) {
        if UIApplication.shared.isIdleTimerDisabled != on {
            UIApplication.shared.isIdleTimerDisabled = on
        }
    }

    private func deliver(_ ev: RoomEvent) {
        guard ev.link == serial, link != nil else { return }
        switch ev.kind {
        case "state":
            state = ev.text
            if ev.text == "connected" {
                awake(true)
            }
            if ev.text == "idle" {
                if let link {
                    lastAlive = link.aliveHeard
                }
                link?.stop()
                link = nil
                awake(false)
            }
            onEvent?(["ev": "state", "state": ev.text])
        case "data":
            onEvent?(["ev": "data", "data": ev.text])
        default:
            stop()
            onEvent?(["ev": "error", "why": ev.text])
        }
    }
}

/// つなぎ役：MultipeerConnectivity の 部品を 持って、返事を 受ける。中の 変わる ものは lock で 守る
final class RoomLink: NSObject, MCSessionDelegate, MCNearbyServiceAdvertiserDelegate, MCNearbyServiceBrowserDelegate, @unchecked Sendable {
    private let id: Int
    private let room: String
    private let host: Bool
    private let emit: @Sendable (RoomEvent) -> Void
    private let lock = NSLock()
    private let me: MCPeerID
    private let session: MCSession
    private var advertiser: MCNearbyServiceAdvertiser?
    private var browser: MCNearbyServiceBrowser?
    private var other: MCPeerID?          // つないで いる（つなぎ中の）相手
    private var connected = false
    private var stopped = false
    private var tries = 0
    private var beat: DispatchSourceTimer?      // 第4.266版：つながって いる 間、1秒ごとに 合図を 送る 時計
    private var heard = 0                       // 第4.266版：届いた 合図の 数（たしかめ 用）

    var aliveHeard: Int {
        lock.lock()
        defer { lock.unlock() }
        return heard
    }

    init(id: Int, room: String, host: Bool, emit: @escaping @Sendable (RoomEvent) -> Void) {
        self.id = id
        self.room = room
        self.host = host
        self.emit = emit
        // 相手に 見える 名前：でたらめな 字（端末の 名前・持ち主の 名前は 使わない）
        me = MCPeerID(displayName: "tengel-" + String(UInt32.random(in: 0...UInt32.max), radix: 16))
        session = MCSession(peer: me, securityIdentity: nil, encryptionPreference: .required)
        super.init()
        session.delegate = self
    }

    func start() {
        if host {
            let made = MCNearbyServiceAdvertiser(peer: me, discoveryInfo: ["room": room, "v": "1"], serviceType: roomService)
            made.delegate = self
            lock.lock()
            advertiser = made
            lock.unlock()
            made.startAdvertisingPeer()
        } else {
            let made = MCNearbyServiceBrowser(peer: me, serviceType: roomService)
            made.delegate = self
            lock.lock()
            browser = made
            lock.unlock()
            made.startBrowsingForPeers()
        }
    }

    func send(_ text: String) -> Bool {
        lock.lock()
        let to = connected ? other : nil
        lock.unlock()
        guard let to, let data = text.data(using: .utf8) else { return false }
        do {
            try session.send(data, toPeers: [to], with: .reliable)
            return true
        } catch {
            return false
        }
    }

    func stop() {
        lock.lock()
        if stopped {
            lock.unlock()
            return
        }
        stopped = true
        let a = advertiser
        let b = browser
        let t = beat
        advertiser = nil
        browser = nil
        beat = nil
        lock.unlock()
        t?.cancel()
        a?.stopAdvertisingPeer()
        a?.delegate = nil
        b?.stopBrowsingForPeers()
        b?.delegate = nil
        session.delegate = nil
        session.disconnect()
    }

    private func say(_ kind: String, _ text: String) {
        lock.lock()
        let off = stopped
        lock.unlock()
        if !off {
            emit(RoomEvent(link: id, kind: kind, text: text))
        }
    }

    // MARK: 第4.266版：つながって いる 間の 合図（1秒ごと）

    private func beatOn() {
        let t = DispatchSource.makeTimerSource(queue: DispatchQueue.global(qos: .userInitiated))      // 混んで いても おくれない 優先度（GitHub の Mac の run 255：低い 優先度では 6秒で 2回 だけ 届いた）
        t.schedule(deadline: .now() + 1, repeating: 1, leeway: .milliseconds(200))
        t.setEventHandler { [weak self] in
            self?.pulse()
        }
        lock.lock()
        let use = !stopped && connected && beat == nil
        if use {
            beat = t
        }
        lock.unlock()
        t.resume()      // 時計は 動かして から 止める（動かさない まま 手ばなすと アプリが 落ちる）
        if !use {
            t.cancel()
        }
    }

    private func pulse() {
        lock.lock()
        let to = connected && !stopped ? other : nil
        lock.unlock()
        guard let to else { return }
        try? session.send(roomAlive, toPeers: [to], with: .reliable)
    }

    // MARK: ホスト（部屋を 作った 人）：入りたい 人が 来た

    func advertiser(_ advertiser: MCNearbyServiceAdvertiser, didReceiveInvitationFromPeer peerID: MCPeerID, withContext context: Data?, invitationHandler: @escaping (Bool, MCSession?) -> Void) {
        let want = context.flatMap { String(data: $0, encoding: .utf8) } ?? ""
        lock.lock()
        let ok = !stopped && other == nil && want == room      // 部屋番号が 同じ・まだ だれも 入って いない
        if ok {
            other = peerID
        }
        lock.unlock()
        invitationHandler(ok, ok ? session : nil)
        if ok {
            say("state", "connecting")
        }
    }

    func advertiser(_ advertiser: MCNearbyServiceAdvertiser, didNotStartAdvertisingPeer error: Error) {
        say("error", "advertise")
    }

    // MARK: ゲスト（部屋に 入る 人）：部屋が 見つかった

    func browser(_ browser: MCNearbyServiceBrowser, foundPeer peerID: MCPeerID, withDiscoveryInfo info: [String: String]?) {
        guard let info, info["room"] == room else { return }
        lock.lock()
        let ok = !stopped && other == nil
        if ok {
            other = peerID
            tries += 1
        }
        lock.unlock()
        guard ok else { return }
        say("state", "connecting")
        browser.invitePeer(peerID, to: session, withContext: room.data(using: .utf8), timeout: 20)
    }

    func browser(_ browser: MCNearbyServiceBrowser, lostPeer peerID: MCPeerID) {
    }

    func browser(_ browser: MCNearbyServiceBrowser, didNotStartBrowsingForPeers error: Error) {
        say("error", "browse")
    }

    // MARK: つながり

    func session(_ session: MCSession, peer peerID: MCPeerID, didChange state: MCSessionState) {
        var out: String?
        var failed = false
        var again: MCNearbyServiceBrowser?
        var beatGo = false
        var beatEnd: DispatchSourceTimer?
        lock.lock()
        if !stopped && other == peerID {
            if state == .connected {
                connected = true
                out = "connected"
                beatGo = true            // 第4.266版：合図を 送りはじめる。知らせる・さがすは 部屋を 閉じる まで 止めない（前は ここで 止めて いた）
            } else if state == .notConnected {
                if connected {
                    connected = false
                    other = nil
                    beatEnd = beat
                    beat = nil
                    out = "idle"         // つながって いた のが 切れた
                } else {
                    other = nil          // つなぐ とちゅうで だめだった：ホストは 次の 人を 待つ・ゲストは もう一度 さがす（5回まで）
                    if host {
                        out = "hosting"
                    } else if tries < 5 {
                        out = "searching"
                        again = browser
                    } else {
                        failed = true
                    }
                }
            }
        }
        lock.unlock()
        beatEnd?.cancel()
        if beatGo {
            beatOn()
        }
        if let again {
            again.stopBrowsingForPeers()
            again.startBrowsingForPeers()
        }
        if let out {
            say("state", out)
        }
        if failed {
            say("error", "connect")
        }
    }

    func session(_ session: MCSession, didReceive data: Data, fromPeer peerID: MCPeerID) {
        if data == roomAlive {
            lock.lock()
            heard += 1
            lock.unlock()
            return      // 第4.266版：つながって いる 間の 合図（Webの 画面には 渡さない）
        }
        lock.lock()
        let mine = connected && other == peerID
        lock.unlock()
        guard mine, data.count <= 65536, let text = String(data: data, encoding: .utf8) else { return }
        say("data", text)
    }

    func session(_ session: MCSession, didReceive stream: InputStream, withName streamName: String, fromPeer peerID: MCPeerID) {
    }

    func session(_ session: MCSession, didStartReceivingResourceWithName resourceName: String, fromPeer peerID: MCPeerID, with progress: Progress) {
    }

    func session(_ session: MCSession, didFinishReceivingResourceWithName resourceName: String, fromPeer peerID: MCPeerID, at localURL: URL?, withError error: Error?) {
    }
}
