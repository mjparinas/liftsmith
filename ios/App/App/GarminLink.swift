import Capacitor
import ConnectIQ
import Foundation
import UIKit

/// Phone side of the Garmin watch app (garmin/, a Connect IQ app), through Garmin's Connect IQ SDK. iOS can't ask
/// Garmin Connect for its watches, so the lifter picks them once (Connected apps › Garmin › Choose my watch, which
/// opens Garmin Connect and comes back on liftsmith-ciq://); they're kept on this phone. The live workout goes to
/// each picked watch, the watch app is asked to open when a workout starts, and Log set, +30 s and heart rate come
/// back like the Apple Watch's. The SDK talks Bluetooth, so it only starts once a watch was picked (no Bluetooth
/// prompt for lifters without a Garmin). Android counterpart: GarminLink.java.
final class GarminLink: NSObject, IQAppMessageDelegate, IQUIOverrideDelegate {
    static let shared = GarminLink()
    static let appId = UUID(uuidString: "a818f484-8205-4d7f-a025-f6b704934614")!
    static let scheme = "liftsmith-ciq"
    private static let devicesKey = "garmin.devices"

    var onAction: ((String, [String: Any]?) -> Void)?
    /// A workout the watch ran with the phone away was kept (WatchWorkouts).
    var onWorkout: (() -> Void)?
    var onHeartRate: ((Int) -> Void)?
    /// The picked watches changed (Connected apps refreshes).
    var onChange: (() -> Void)?

    private let lock = NSLock()
    private var started = false
    private var devices: [IQDevice] = []
    private var last: [String: Any]?
    private var lastAt = Date.distantPast
    private var launchedFor: String?

    var garminConnectInstalled: Bool {
        guard let url = URL(string: "gcm-ciq://") else { return false }
        return UIApplication.shared.canOpenURL(url)
    }

    /// Called at launch: starts the SDK only if this phone already has picked watches.
    func restore() {
        let loaded = Self.loadDevices()
        lock.lock()
        devices = loaded
        lock.unlock()
        if !loaded.isEmpty { start() }
    }

    private func start() {
        lock.lock()
        if started {
            lock.unlock()
            return
        }
        started = true
        let devs = devices
        lock.unlock()
        ConnectIQ.sharedInstance().initialize(withUrlScheme: Self.scheme, uiOverrideDelegate: self)
        listen(devs)
    }

    private func listen(_ devs: [IQDevice]) {
        ConnectIQ.sharedInstance().unregister(forAllAppMessages: self)
        for d in devs { ConnectIQ.sharedInstance().register(forAppMessages: app(d), delegate: self) }
    }

    private func app(_ device: IQDevice) -> IQApp {
        IQApp(uuid: Self.appId, store: nil, device: device)
    }

    /// Opens Garmin Connect's watch picker (or its App Store page when it's missing).
    func choose() {
        start()
        let picker = NSSelectorFromString("showConnectIQDeviceSelection")
        let store = NSSelectorFromString("showAppStoreForConnectMobile")
        let sdk = ConnectIQ.sharedInstance()!
        if garminConnectInstalled, sdk.responds(to: picker) {
            sdk.perform(picker)
        } else if sdk.responds(to: store) {
            sdk.perform(store)
        }
    }

    /// Garmin Connect's answer to the picker. True when the link was ours.
    @discardableResult
    func open(_ url: URL) -> Bool {
        guard url.scheme == Self.scheme else { return false }
        start()
        if let picked = ConnectIQ.sharedInstance().parseDeviceSelectionResponse(from: url) as? [IQDevice] {
            lock.lock()
            devices = picked
            lock.unlock()
            Self.save(picked)
            listen(picked)
            onChange?()
        }
        return true
    }

    /// For Connected apps: {app: "missing" | "ready", devices: [{name, connected, installed}]}.
    func status(_ done: @escaping ([String: Any]) -> Void) {
        let connect = garminConnectInstalled ? "ready" : "missing"
        lock.lock()
        let devs = devices
        lock.unlock()
        guard !devs.isEmpty else { return done(["app": connect, "devices": []]) }
        start()
        var rows: [[String: Any]] = []
        let group = DispatchGroup()
        for d in devs {
            let connected = ConnectIQ.sharedInstance().getDeviceStatus(d) == .connected
            var row: [String: Any] = ["name": d.friendlyName ?? d.modelName ?? "Garmin", "connected": connected, "installed": false]
            guard connected else {
                rows.append(row)
                continue
            }
            group.enter()
            var answered = false
            let finish: (Bool) -> Void = { installed in
                DispatchQueue.main.async {
                    guard !answered else { return }
                    answered = true
                    row["installed"] = installed
                    rows.append(row)
                    group.leave()
                }
            }
            ConnectIQ.sharedInstance().getAppStatus(app(d)) { s in finish(s?.isInstalled ?? false) }
            DispatchQueue.main.asyncAfter(deadline: .now() + 4) { finish(false) }
        }
        group.notify(queue: .main) { done(["app": connect, "devices": rows]) }
    }

    /// The workout as the watch shows it (WorkoutSession.update).
    func update(_ state: [String: Any]) {
        let now = Date()
        let next = GarminMessages.state(state, now: now)
        let devs: [IQDevice]
        var shouldSend = false
        var shouldOpen = false
        lock.lock()
        guard started, !devices.isEmpty else {
            lock.unlock()
            return
        }
        devs = devices
        if GarminMessages.worthSending(last, next, since: now.timeIntervalSince(lastAt)) {
            last = next
            lastAt = now
            shouldSend = true
        }
        if let id = state["sessionId"] as? String, !id.isEmpty, id != launchedFor {
            launchedFor = id
            shouldOpen = true
        }
        lock.unlock()
        if shouldSend { send(next, to: devs) }
        if shouldOpen {
            for d in connected(devs) { ConnectIQ.sharedInstance().openAppRequest(app(d)) { _ in } }
        }
    }

    /// Today's call last sent, so an unchanged snapshot doesn't cross Bluetooth again.
    private var lastToday: String?

    /// Today's call for the Garmin glance, from the widget's snapshot. Nothing until a watch has been picked.
    func today(_ snapshot: String) {
        let json = WatchMessages.today(snapshot) ?? ""
        let devs: [IQDevice]
        lock.lock()
        guard started, !devices.isEmpty, json != lastToday else {
            lock.unlock()
            return
        }
        lastToday = json
        devs = devices
        lock.unlock()
        send(WatchMessages.garminToday(json), to: devs)
    }

    /// Today's carried plan last sent, so an unchanged plan doesn't cross Bluetooth again.
    private var lastCarry: String?

    /// Today's plan worked out set by set, for a workout on the watch with the phone away (GarminMessages.carry).
    func carry(_ json: String) {
        let c = WatchMessages.carry(json) ?? ""
        let devs: [IQDevice]
        lock.lock()
        guard started, !devices.isEmpty, c != lastCarry else {
            lock.unlock()
            return
        }
        lastCarry = c
        devs = devices
        lock.unlock()
        send(GarminMessages.carry(c), to: devs)
    }

    /// The workout ended: the watch goes back to "No workout running".
    /// The workout ended, with "Workout done" and its summary under "cd" when there is one; a watch app from before
    /// it only reads "end".
    func stop(done: [String: Any]? = nil) {
        let devs: [IQDevice]
        lock.lock()
        launchedFor = nil
        last = nil
        guard started else {
            lock.unlock()
            return
        }
        devs = devices
        lock.unlock()
        var m: [String: Any] = ["end": true]
        if let done { m["cd"] = WatchMessages.garminMoment(done) }
        send(m, to: devs)
    }

    private func connected(_ devs: [IQDevice]) -> [IQDevice] {
        devs.filter { ConnectIQ.sharedInstance().getDeviceStatus($0) == .connected }
    }

    private func send(_ message: [String: Any], to devs: [IQDevice]) {
        for d in connected(devs) {
            ConnectIQ.sharedInstance().sendMessage(message, to: app(d), progress: { _, _ in }, completion: { _ in })
        }
    }

    // IQAppMessageDelegate. The selector is spelled out so a renamed Swift import can't silently drop messages.
    @objc(receivedMessage:fromApp:)
    func receivedMessage(_ message: Any!, from app: IQApp!) {
        let dict = message as? [String: Any] ?? [:]
        DispatchQueue.main.async {
            if let a = WatchMessages.tapAction(dict["a"]), let data = WatchMessages.data(a, dict) { self.onAction?(a, data.isEmpty ? nil : data) }
            if let b = GarminMessages.bpm(dict["hr"]) { self.onHeartRate?(b) }
            // The watch app opened and asks for today's plan again, in case it was closed when the plan last changed.
            if dict["wq"] != nil {
                self.lock.lock()
                let c = self.lastCarry
                let devs = self.devices
                self.lock.unlock()
                if let c, !c.isEmpty { self.send(GarminMessages.carry(c), to: devs) }
            }
            // A workout the watch ran with the phone away: kept for the web app, then the watch is told it arrived.
            if let done = GarminMessages.result(dict["wd"]), WatchWorkouts.add(done), let id = WatchWorkouts.parse(done).flatMap(WatchWorkouts.id) {
                self.onWorkout?()
                self.lock.lock()
                let devs = self.devices
                self.lock.unlock()
                self.send(["wk": id], to: devs)
            }
        }
    }

    // IQUIOverrideDelegate: no SDK alert when Garmin Connect is missing; Connected apps says so instead.
    @objc func needsToInstallConnectMobile() {}

    private static func loadDevices() -> [IQDevice] {
        guard let data = UserDefaults.standard.data(forKey: devicesKey),
              let list = try? NSKeyedUnarchiver.unarchivedObject(ofClasses: [NSArray.self, IQDevice.self], from: data) as? [IQDevice]
        else { return [] }
        return list
    }

    private static func save(_ list: [IQDevice]) {
        if let data = try? NSKeyedArchiver.archivedData(withRootObject: list as NSArray, requiringSecureCoding: true) {
            UserDefaults.standard.set(data, forKey: devicesKey)
        }
    }
}

/// What goes to and comes from the Garmin watch (same keys as GarminMessages.java): "t" title, "s" set label, "n"
/// the set, "p" plates, "r" seconds of rest left, "h" heart rate from a Bluetooth monitor, "v" vibrate when rest ends,
/// "w" a heads-up buzz 10 s before rest ends, "k" the set timer's phases as [seconds from now to its start, to its end or -1 for a count-up, label], "ki" which timer,
/// and "re", "ke" and "z": rest's end, the phases and when this was sent, on the phone's clock in seconds since 1970.
enum GarminMessages {
    static let hrOnly: TimeInterval = 10

    static func state(_ s: [String: Any], now: Date) -> [String: Any] {
        let restUntil = (s["restUntil"] as? Double ?? 0) / 1000
        let left = restUntil - now.timeIntervalSince1970
        // The set timer (holds, carries, cardio), in seconds from now like rest, so the two clocks never have to agree.
        var k: [[Any]] = []
        // The same phases on the phone's clock in whole seconds since 1970, for a watch whose clock agrees ("z").
        var ke: [[Any]] = []
        var first = 0.0
        if left <= 0 {
            for case let p as [String: Any] in (s["timer"] as? [Any] ?? []).prefix(8) {
                guard let from = (p["from"] as? NSNumber)?.doubleValue, from > 0 else { continue }
                let to = (p["to"] as? NSNumber)?.doubleValue
                if let to, to <= from { continue }
                if first == 0 { first = from }
                let start = Int(((from / 1000) - now.timeIntervalSince1970).rounded(.down))
                // A phase already over says 0, never a negative number, which the watch would read as a count-up.
                let end = to.map { max(0, Int((($0 / 1000) - now.timeIntervalSince1970).rounded(.up))) } ?? -1
                k.append([start, end, p["label"] as? String ?? ""])
                ke.append([Int((from / 1000).rounded()), to.map { Int(($0 / 1000).rounded()) } ?? -1, p["label"] as? String ?? ""])
            }
        }
        var base: [String: Any] = [
            "k": k,
            "ke": ke,
            // When this was sent and when rest ends, on the phone's clock (watch-apps.md "Same second as the phone").
            "z": Int(now.timeIntervalSince1970.rounded()),
            "re": left > 0 ? Int(restUntil.rounded()) : 0,
            "ki": first > 0 ? String(Int64(first)) : "",
            "t": s["title"] as? String ?? "",
            "s": s["setLabel"] as? String ?? "",
            "n": s["next"] as? String ?? "",
            "p": s["plates"] as? String ?? "",
            "r": left > 0 ? Int(left.rounded(.up)) : 0,
            "h": s["hr"] as? Int ?? 0,
            "v": s["vibrate"] as? Bool ?? true,
            "w": s["warn"] as? Bool ?? false,
            // Machine taken (src/lib/takenSwap.ts): what UP swaps to, and why the exercise is there after a swap.
            "x": s["taken"] as? String ?? "",
            "y": s["why"] as? String ?? "",
        ]
        // A personal best the last set made ("cp": [id, title, line, line], "ci" its id): the watch marks it once.
        let pr = WatchMessages.moment(s["pr"] as? [String: Any])
        base["ci"] = pr?["id"] as? String ?? ""
        if let pr { base["cp"] = WatchMessages.garminMoment(pr) }
        return base.merging(adjust(s, resting: left > 0)) { a, _ in a }.merging(timerOffer(s, resting: left > 0)) { a, _ in a }
    }

    /// Start timer on the watch (sessionNotify.ts TimerOffer), in Android's keys: "tk" the set's key, "tn" the seconds
    /// (each side), "td" 2 for each side, "tu" a count-up, "tl" the button's words, "tb" the phase labels, "to" time's up.
    static func timerOffer(_ s: [String: Any], resting: Bool) -> [String: Any] {
        guard !resting, let ts = s["ts"] as? [String: Any], let key = ts["key"] as? String, !key.isEmpty else { return [:] }
        let n = { (k: String) in (ts[k] as? NSNumber)?.intValue ?? 0 }
        return [
            "tk": key, "tn": max(1, n("s")), "td": n("d") == 2 ? 2 : 1, "tu": n("u") == 1, "tl": ts["l"] as? String ?? "",
            "tb": ((ts["lb"] as? [Any]) ?? []).prefix(4).map { $0 as? String ?? "" }, "to": ts["o"] as? String ?? "",
        ]
    }

    /// Adjust and rate a set (watchAdjust.ts), in the same short keys as Android's GarminMessages: "ay" the set's key,
    /// "ak" the weight ladder in kg, "aw" its words, "ai" where the set's own weight is, "ar" the reps, "ars" the word
    /// after them; "qe" the exercise asked about, "q" the question, "qo" its three answers.
    static func adjust(_ s: [String: Any], resting: Bool) -> [String: Any] {
        var m: [String: Any] = [:]
        if let adj = s["adj"] as? [String: Any], !resting {
            m["ay"] = adj["key"] as? String ?? ""
            m["ak"] = ((adj["kg"] as? [Any]) ?? []).prefix(24).map { ($0 as? NSNumber)?.doubleValue ?? 0 }
            m["aw"] = ((adj["w"] as? [Any]) ?? []).prefix(24).map { $0 as? String ?? "" }
            m["ai"] = (adj["i"] as? NSNumber)?.intValue ?? 0
            m["ar"] = (adj["reps"] as? NSNumber)?.intValue ?? 0
            m["ars"] = adj["rs"] as? String ?? ""
        }
        if let ask = s["ask"] as? [String: Any] {
            m["qe"] = ask["ex"] as? String ?? ""
            m["q"] = ask["q"] as? String ?? ""
            m["qo"] = ((ask["o"] as? [Any]) ?? []).prefix(3).map { $0 as? String ?? "" }
        }
        return m
    }

    static func worthSending(_ last: [String: Any]?, _ next: [String: Any], since: TimeInterval) -> Bool {
        guard let last else { return true }
        for k in ["t", "s", "n", "p", "ki", "x", "y", "ay", "qe", "tk", "ci"] where last[k] as? String != next[k] as? String { return true }
        if last["ai"] as? Int != next["ai"] as? Int || last["ar"] as? Int != next["ar"] as? Int { return true }
        if last["v"] as? Bool != next["v"] as? Bool || last["w"] as? Bool != next["w"] as? Bool { return true }
        let a = last["r"] as? Int ?? 0, b = next["r"] as? Int ?? 0
        if (a > 0) != (b > 0) || (b > 0 && abs(Double(b) + since - Double(a)) > 1.5) { return true }
        return last["h"] as? Int != next["h"] as? Int && since >= hrOnly
    }

    static func action(_ value: Any?) -> String? { WatchMessages.action(value) }

    /// Today's carried plan under "wc", with lists instead of named fields to stay small (Android: GarminMessages.carry).
    /// An empty dictionary under "wc" takes it off the watch.
    static func carry(_ json: String) -> [String: Any] {
        guard let data = json.data(using: .utf8), let c = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else {
            return ["wc": [String: Any]()]
        }
        let str = { (k: String) in c[k] as? String ?? "" }
        let ex: [[Any]] = ((c["ex"] as? [[String: Any]]) ?? []).prefix(24).map { x in
            [x["n"] as? String ?? "", x["rt"] as? String ?? "", x["q"] as? String ?? "",
             ((x["kg"] as? [NSNumber]) ?? []).prefix(24).map { Float(truncating: $0) },
             ((x["w"] as? [String]) ?? []).prefix(24).map { $0 }, x["rs"] as? String ?? ""]
        }
        let st: [[Any]] = ((c["st"] as? [[String: Any]]) ?? []).prefix(80).map { x in
            let n = { (k: String, d: Int) in (x[k] as? NSNumber)?.intValue ?? d }
            // Then whether it's a timed hold (0, or 1 or 2 sides) and Start timer's words (set-timer.md).
            return [n("e", 0), x["l"] as? String ?? "", x["t"] as? String ?? "", n("i", 0), n("r", 1), n("s", 0), n("f", 0) == 1, n("a", 0) == 1, n("c", 0) == 1,
                    n("m", 0) == 2 ? 2 : n("m", 0) == 1 ? 1 : 0, x["tt"] as? String ?? ""]
        }
        let w: [String: Any] = [
            "id": str("id"), "d": str("day"), "t": str("title"), "y": str("why"),
            "v": (c["vib"] as? Bool) ?? true, "w": (c["warn"] as? Bool) ?? false,
            "o": (c["o"] as? [String]) ?? [], "dn": str("done"), "fn": str("fin"), "tl": (c["tl"] as? [String]) ?? [], "ex": ex, "st": st,
        ]
        return ["wc": w]
    }

    /// A workout the watch ran with the phone away, as JSON the web app reads (src/lib/watchWorkout.ts WatchResult),
    /// or nil. The watch's times are seconds (Connect IQ numbers are 32-bit); they become milliseconds here.
    static func result(_ value: Any?) -> String? {
        guard let r = value as? [String: Any], let id = r["id"] as? String, let c = r["c"] as? String else { return nil }
        let num = { (o: Any?) -> Double in (o as? NSNumber)?.doubleValue ?? -1 }
        let ms = { (o: Any?) -> Double in ((o as? NSNumber)?.doubleValue ?? 0) * 1000 }
        var sets: [[Double]] = []
        for x in (r["sets"] as? [[Any]]) ?? [] {
            guard x.count >= 5 else { return nil }
            var set = [num(x[0]), ms(x[1]), num(x[2]), num(x[3]), ms(x[4])]
            // A hold stopped short on its second side: that side's seconds.
            if x.count >= 6, let right = x[5] as? NSNumber { set.append(right.doubleValue) }
            sets.append(set)
        }
        let rates: [[Double]] = ((r["rates"] as? [[Any]]) ?? []).compactMap { $0.count >= 2 ? [num($0[0]), num($0[1])] : nil }
        let hr: [Double] = ((r["hr"] as? [Any]) ?? []).map(num)
        let out: [String: Any] = ["id": id, "c": c, "start": ms(r["s"]), "end": ms(r["e"]), "sets": sets, "rates": rates, "hr": hr]
        guard let data = try? JSONSerialization.data(withJSONObject: out), let json = String(data: data, encoding: .utf8),
              WatchWorkouts.parse(json) != nil else { return nil }
        return json
    }

    static func bpm(_ value: Any?) -> Int? {
        if let n = value as? NSNumber { return WatchMessages.bpm(n.intValue) }
        return nil
    }
}

/// Connected apps' Garmin row (src/lib/garmin.ts).
@objc(GarminPlugin)
public class GarminPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "GarminPlugin"
    public let jsName = "Garmin"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "choose", returnType: CAPPluginReturnPromise),
    ]

    override public func load() {
        GarminLink.shared.onChange = { [weak self] in self?.notifyListeners("change", data: [:]) }
    }

    @objc func status(_ call: CAPPluginCall) {
        DispatchQueue.main.async { GarminLink.shared.status { call.resolve($0) } }
    }

    @objc func choose(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            GarminLink.shared.choose()
            call.resolve()
        }
    }
}
