import Foundation
import MultipeerConnectivity

// フレンド（第4.260版・まさちゃん 2026/12/03 14:50〜15:08「フレンド機能追加…フレンド同士ならローカル通信を行うごとに更新されるようにできる？」）
//  ・近くに いる iPhone どうしが 直接 つながる（Apple の MultipeerConnectivity：Wi‑Fi・Bluetooth）。サーバーは 使わない・インターネットにも 出ない
//  ・カードバトルの 部屋（Room.swift）と 同じ Bonjour の 名前（_tengel-cb）を 使う。まわりに 知らせる 中身（discoveryInfo）の「k」で 見分ける
//    （部屋の 知らせは「room」・フレンドは「k」＝ "fl"〈フレンドを 追加する 画面：名前〉・"fb"〈近くの フレンドに だけ わかる 合図：10分ごとに かわる 字〉）
//  ・何を 知らせる か・だれと つなぐ か・届いた 字を どう 使うか は Webの 画面（friend.js）が 決める。ここは 知らせる・さがす・つなぐ・字を 送る だけ
//  ・通信は 暗号化（encryptionPreference: .required）。相手に 見える 名前（MCPeerID）は でたらめな 字（端末の 名前・持ち主の 名前は 使わない）
//  ・知らせる 中身を かえる たびに 名前（MCPeerID）も 新しく する（さがし役も 新しい 名前で さがし直す）。MultipeerConnectivity は 同じ 名前の 相手が
//    知らせる 中身を かえても、もう 一度は 知らせて くれない（GitHub の Mac の 2台で 見つけた：追加の 名前〈fl〉→ フレンドの 合図〈fb〉に かえても 相手に 届かなかった）
//  ・Webの 画面からの お願い（window.webkit.messageHandlers.tengel の name: "friend"）：
//      { op: "start", info: { k: …, … } または null }（知らせる 中身を かえる・さがすのは いつも）・{ op: "stop" }
//      { op: "call", id: "p3", ctx: "…" }（見つけた 相手に つなぐ）・{ op: "answer", id: "p3", ok: true/false }（来た 申しこみに 答える）
//      { op: "send", data: "…" }・{ op: "bye" }（つながりを 切る：知らせる・さがすは そのまま）・{ op: "state" }
//  ・Webの 画面への 知らせ（window.__nativeEvent("friend", …)）：
//      { ev: "peer", id, info }・{ ev: "lost", id }・{ ev: "invite", id, ctx }・{ ev: "state", state: "connecting"／"connected"／"failed"／"idle", id }
//      { ev: "data", data }・{ ev: "error", why }
//  ・MultipeerConnectivity の 返事は いろいろな スレッドに 来る → つなぎ役（FriendLink）が 自分の 鍵（NSLock）で 守って、
//    アプリ（メイン）には 文字だけ の できごと（FriendEvent：Sendable）を 渡す（Swift 6 の 厳しい チェックでも 通る 形：Room.swift と 同じ）

/// Bonjour の サービスの 名前（カードバトルの 部屋と 同じ：Package.swift の Bonjour の 名前を ふやさない）
private let friendService = "tengel-cb"

/// つなぎ役から アプリ（メイン）へ 渡す できごと
struct FriendEvent: Sendable {
    let link: Int
    let kind: String          // "peer"・"lost"・"invite"・"state"・"data"・"error"
    let a: String
    let b: String
    let info: [String: String]
}

/// Webの 画面と つなぎ役の あいだ（メイン）
@MainActor
final class Friend {
    static let shared = Friend()

    /// Webの 画面へ
    var onEvent: (([String: Any]) -> Void)?

    private var link: FriendLink?
    private var serial = 0

    func handle(_ p: [String: Any]) -> [String: Any] {
        let op = p["op"] as? String ?? ""
        switch op {
        case "start":
            var info: [String: String]? = nil
            if let d = p["info"] as? [String: Any] {
                var o: [String: String] = [:]
                for (k, v) in d {
                    if let s = v as? String, k.count <= 8, s.utf8.count <= 120 {
                        o[k] = s
                    }
                }
                guard o["k"] != nil, o.count <= 6 else { return ["ok": false, "why": "info"] }
                info = o
            }
            if link == nil {
                serial += 1
                let made = FriendLink(id: serial) { ev in
                    Task { @MainActor in Friend.shared.deliver(ev) }
                }
                link = made
                made.start()
            }
            link?.advertise(info)
            return ["ok": true]
        case "stop":
            link?.stop()
            link = nil
            return ["ok": true]
        case "call":
            guard let link else { return ["ok": false, "why": "off"] }
            let id = p["id"] as? String ?? "", ctx = p["ctx"] as? String ?? ""
            guard ctx.utf8.count <= 2048 else { return ["ok": false, "why": "ctx"] }
            let why = link.call(id, ctx)
            return why.isEmpty ? ["ok": true] : ["ok": false, "why": why]
        case "answer":
            guard let link else { return ["ok": false, "why": "off"] }
            let why = link.answer(p["id"] as? String ?? "", (p["ok"] as? Bool) == true)
            return why.isEmpty ? ["ok": true] : ["ok": false, "why": why]
        case "send":
            guard let link, let text = p["data"] as? String else { return ["ok": false, "why": "off"] }
            return ["ok": link.send(text)]
        case "bye":
            link?.bye()
            return ["ok": true]
        case "state":
            return ["ok": true, "on": link != nil]
        default:
            return ["ok": false, "why": "op"]
        }
    }

    private func deliver(_ ev: FriendEvent) {
        guard ev.link == serial, link != nil else { return }
        switch ev.kind {
        case "peer":
            onEvent?(["ev": "peer", "id": ev.a, "info": ev.info])
        case "lost":
            onEvent?(["ev": "lost", "id": ev.a])
        case "invite":
            onEvent?(["ev": "invite", "id": ev.a, "ctx": ev.b])
        case "state":
            onEvent?(["ev": "state", "state": ev.a, "id": ev.b])
        case "data":
            onEvent?(["ev": "data", "data": ev.a])
        default:
            onEvent?(["ev": "error", "why": ev.a])
        }
    }
}

/// つなぎ役：MultipeerConnectivity の 部品を 持って、返事を 受ける。中の 変わる ものは lock で 守る
final class FriendLink: NSObject, MCSessionDelegate, MCNearbyServiceAdvertiserDelegate, MCNearbyServiceBrowserDelegate, @unchecked Sendable {
    private let id: Int
    private let emit: @Sendable (FriendEvent) -> Void
    private let lock = NSLock()
    private var me: MCPeerID              // 知らせる・さがす ときの 自分の 名前（知らせる 中身を かえる たびに 新しく）
    private var advertiser: MCNearbyServiceAdvertiser?
    private var browser: MCNearbyServiceBrowser?
    private var session: MCSession?       // いまの つながり（1対1）
    private var other: MCPeerID?          // つないで いる（つなぎ中の）相手
    private var connected = false
    private var stopped = false
    private var handles: [MCPeerID: String] = [:]
    private var peers: [String: MCPeerID] = [:]
    private var seq = 0
    private var invites: [String: ((Bool, MCSession?) -> Void, MCPeerID)] = [:]      // まだ 答えて いない 申しこみ（Webの 画面が 決める）と、それを 受けた 自分の 名前

    init(id: Int, emit: @escaping @Sendable (FriendEvent) -> Void) {
        self.id = id
        self.emit = emit
        me = FriendLink.freshPeer()
        super.init()
    }

    /// 相手に 見える 名前：でたらめな 字（端末の 名前・持ち主の 名前は 使わない）
    private static func freshPeer() -> MCPeerID {
        MCPeerID(displayName: "tengel-" + String(UInt32.random(in: 0...UInt32.max), radix: 16))
    }

    func start() {
        browse(me)
    }

    /// さがし役を（新しい 名前で）はじめる。前の さがし役が 見つけて いた 相手は いったん「いなくなった」と 知らせる（新しい さがし役が また 見つける）
    private func browse(_ peer: MCPeerID) {
        let made = MCNearbyServiceBrowser(peer: peer, serviceType: friendService)
        made.delegate = self
        lock.lock()
        if stopped {
            lock.unlock()
            return
        }
        let old = browser
        browser = made
        let gone = old == nil ? [] : Array(handles.values)
        lock.unlock()
        if let old {
            old.stopBrowsingForPeers()
            old.delegate = nil
        }
        for h in gone {
            say("lost", h)
        }
        made.startBrowsingForPeers()
    }

    /// まわりに 知らせる 中身を かえる（nil＝知らせない：さがす だけ）
    func advertise(_ info: [String: String]?) {
        lock.lock()
        if stopped {
            lock.unlock()
            return
        }
        let old = advertiser
        advertiser = nil
        let fresh = info == nil ? nil : FriendLink.freshPeer()
        if let fresh {
            me = fresh
        }
        lock.unlock()
        old?.stopAdvertisingPeer()
        old?.delegate = nil
        guard let info, let fresh else { return }
        browse(fresh)          // 新しい 名前で さがし直す（自分の 知らせを 自分で 見つけない・相手の 今の 知らせを 読み直す）
        let made = MCNearbyServiceAdvertiser(peer: fresh, discoveryInfo: info, serviceType: friendService)
        made.delegate = self
        lock.lock()
        if stopped {
            lock.unlock()
            return
        }
        advertiser = made
        lock.unlock()
        made.startAdvertisingPeer()
    }

    /// 見つけた 相手に つなぐ。返り値：空＝はじめた・ほか＝できない わけ
    func call(_ h: String, _ ctx: String) -> String {
        lock.lock()
        guard !stopped, let b = browser else {
            lock.unlock()
            return "off"
        }
        guard let peer = peers[h] else {
            lock.unlock()
            return "peer"
        }
        if session != nil {
            lock.unlock()
            return "busy"
        }
        let s = MCSession(peer: b.myPeerID, securityIdentity: nil, encryptionPreference: .required)      // さがし役と 同じ 名前
        s.delegate = self
        session = s
        other = peer
        connected = false
        lock.unlock()
        b.invitePeer(peer, to: s, withContext: ctx.data(using: .utf8), timeout: 15)
        say("state", "connecting", h)
        return ""
    }

    /// 来た 申しこみに 答える。返り値：空＝答えた・ほか＝できない わけ
    func answer(_ h: String, _ ok: Bool) -> String {
        lock.lock()
        guard let entry = invites.removeValue(forKey: h) else {
            lock.unlock()
            return "gone"
        }
        let handler = entry.0
        let mine = entry.1
        guard ok, !stopped, let peer = peers[h] else {
            lock.unlock()
            handler(false, nil)
            return ""
        }
        if connected {
            lock.unlock()
            handler(false, nil)
            return "busy"
        }
        let old = session            // こちらから つなぎ中 だった：それは やめて、来た 方を 受ける（2人が 同時に 押した とき）
        let s = MCSession(peer: mine, securityIdentity: nil, encryptionPreference: .required)      // 申しこみを 受けた ときの 自分の 名前（そのあと 名前が かわって いても）
        s.delegate = self
        session = s
        other = peer
        connected = false
        lock.unlock()
        if let old {
            old.delegate = nil
            old.disconnect()
        }
        handler(true, s)
        say("state", "connecting", h)
        return ""
    }

    func send(_ text: String) -> Bool {
        lock.lock()
        let s = connected ? session : nil
        let to = connected ? other : nil
        lock.unlock()
        guard let s, let to, let data = text.data(using: .utf8), data.count <= 65536 else { return false }
        do {
            try s.send(data, toPeers: [to], with: .reliable)
            return true
        } catch {
            return false
        }
    }

    /// つながりを 切る（知らせる・さがすは そのまま）
    func bye() {
        lock.lock()
        let s = session
        let h = other.flatMap { handles[$0] } ?? ""
        session = nil
        other = nil
        connected = false
        lock.unlock()
        guard let s else { return }
        s.delegate = nil
        s.disconnect()
        say("state", "idle", h)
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
        let s = session
        let waiting = invites.values.map { $0.0 }
        advertiser = nil
        browser = nil
        session = nil
        other = nil
        connected = false
        invites = [:]
        lock.unlock()
        for w in waiting {
            w(false, nil)
        }
        a?.stopAdvertisingPeer()
        a?.delegate = nil
        b?.stopBrowsingForPeers()
        b?.delegate = nil
        s?.delegate = nil
        s?.disconnect()
    }

    private func say(_ kind: String, _ a: String, _ b: String = "", _ info: [String: String] = [:]) {
        lock.lock()
        let off = stopped
        lock.unlock()
        if !off {
            emit(FriendEvent(link: id, kind: kind, a: a, b: b, info: info))
        }
    }

    /// 相手ごとの 番号（"p1"…）。lock の 中で よぶ
    private func handleOf(_ peer: MCPeerID) -> String {
        if let h = handles[peer] {
            return h
        }
        seq += 1
        let h = "p" + String(seq)
        if peers.count >= 96 {           // ふえすぎない ように（古い ものから 32こ 消す：つないで いる 相手・答えを 待って いる 相手は のこす）
            let keep = other
            let old = peers.keys.sorted { (Int($0.dropFirst()) ?? 0) < (Int($1.dropFirst()) ?? 0) }.prefix(32)
            for k in old {
                guard let pr = peers[k], pr != keep, invites[k] == nil else { continue }
                peers.removeValue(forKey: k)
                handles.removeValue(forKey: pr)
            }
        }
        handles[peer] = h
        peers[h] = peer
        return h
    }

    // MARK: さがす（まわりの フレンドの 知らせ）

    func browser(_ browser: MCNearbyServiceBrowser, foundPeer peerID: MCPeerID, withDiscoveryInfo info: [String: String]?) {
        guard let info, info["k"] != nil else { return }      // フレンドの 知らせ だけ（カードバトルの 部屋の 知らせは 見ない）
        lock.lock()
        let off = stopped
        let h = off ? "" : handleOf(peerID)
        lock.unlock()
        guard !off else { return }
        say("peer", h, "", info)
    }

    func browser(_ browser: MCNearbyServiceBrowser, lostPeer peerID: MCPeerID) {
        lock.lock()
        let h = handles[peerID]
        lock.unlock()
        if let h {
            say("lost", h)
        }
    }

    func browser(_ browser: MCNearbyServiceBrowser, didNotStartBrowsingForPeers error: Error) {
        say("error", "browse")
    }

    // MARK: 知らせる（つなぎたい 人が 来た）

    func advertiser(_ advertiser: MCNearbyServiceAdvertiser, didReceiveInvitationFromPeer peerID: MCPeerID, withContext context: Data?, invitationHandler: @escaping (Bool, MCSession?) -> Void) {
        let ctx = context.flatMap { String(data: $0, encoding: .utf8) } ?? ""
        lock.lock()
        if stopped || ctx.utf8.count > 2048 {
            lock.unlock()
            invitationHandler(false, nil)
            return
        }
        let h = handleOf(peerID)
        let prev = invites.removeValue(forKey: h)
        invites[h] = (invitationHandler, advertiser.myPeerID)
        lock.unlock()
        prev?.0(false, nil)
        say("invite", h, ctx)
        // 答えが ない まま 25秒 たったら ことわる
        DispatchQueue.global().asyncAfter(deadline: .now() + 25) { [weak self] in
            self?.expire(h)
        }
    }

    private func expire(_ h: String) {
        lock.lock()
        let w = invites.removeValue(forKey: h)
        lock.unlock()
        w?.0(false, nil)
    }

    func advertiser(_ advertiser: MCNearbyServiceAdvertiser, didNotStartAdvertisingPeer error: Error) {
        say("error", "advertise")
    }

    // MARK: つながり

    func session(_ session: MCSession, peer peerID: MCPeerID, didChange state: MCSessionState) {
        var out: String?
        var h = ""
        lock.lock()
        if !stopped && self.session === session && other == peerID {
            h = handles[peerID] ?? ""
            if state == .connected {
                connected = true
                out = "connected"
            } else if state == .notConnected {
                out = connected ? "idle" : "failed"
                connected = false
                other = nil
                self.session = nil
            }
        }
        lock.unlock()
        if let out {
            if out != "connected" {
                session.delegate = nil
            }
            say("state", out, h)
        }
    }

    func session(_ session: MCSession, didReceive data: Data, fromPeer peerID: MCPeerID) {
        lock.lock()
        let mine = !stopped && self.session === session && other == peerID      // つながった 知らせより 先に 字が 来る ことが ある（Webの 画面が 待って 読む）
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
