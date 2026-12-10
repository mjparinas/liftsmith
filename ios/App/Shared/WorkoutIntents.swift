import AppIntents
import Foundation

// Shared by the app and the widget extension (LiftsmithWidgets). In the app they back Siri and the App Shortcuts
// (ShortcutIntents.swift); in the extension, the iOS 18 Control Center control runs StartWorkoutControlIntent, which opens
// the app (openAppWhenRun), so perform() always runs in the app process.

/// Carries a shortcut action to the web app. `pending` holds it when the app was cold-started and the plugin
/// hasn't loaded yet; the plugin delivers it on load.
enum ShortcutInbox {
    static let notification = Notification.Name("liftsmith.shortcut")
    static var pending: String?

    static func send(_ action: String) {
        pending = action
        NotificationCenter.default.post(name: notification, object: nil, userInfo: ["action": action])
    }

    /// Widget and Live Activity links: liftsmith://start, log, add30 and muscles (the Recovery widget). Returns whether the URL was ours.
    @discardableResult
    static func open(_ url: URL) -> Bool {
        guard url.scheme == "liftsmith", let a = url.host, ["start", "log", "add30", "muscles", "coach"].contains(a) else { return false }
        send(a)
        return true
    }
}

@available(iOS 16.0, *)
struct StartWorkoutIntent: AppIntent {
    static let title: LocalizedStringResource = "Start workout"
    static let description: IntentDescription? = IntentDescription("Opens Liftsmith and starts today's workout, or the one already running.")
    static let openAppWhenRun = true

    @MainActor
    func perform() async throws -> some IntentResult {
        ShortcutInbox.send("start")
        return .result()
    }
}

/// The Control Center control's start (StartWorkoutControl.swift). On a finished day it only opens the app, which lands
/// on Today with the done state, and never starts another workout: the same as the Android Quick Settings tile
/// (WorkoutTileService.onClick). Otherwise it does what StartWorkoutIntent does. Siri, Shortcuts and the Action button
/// keep StartWorkoutIntent, which still starts, as Android's launcher shortcuts do.
@available(iOS 16.0, *)
struct StartWorkoutControlIntent: AppIntent {
    static let title: LocalizedStringResource = "Start workout"
    static let description: IntentDescription? = IntentDescription("Opens Liftsmith and starts today's workout, or opens Today once it's done.")
    static let openAppWhenRun = true
    static let isDiscoverable = false

    @MainActor
    func perform() async throws -> some IntentResult {
        if !TodayDone.isDone() { ShortcutInbox.send("start") }
        return .result()
    }
}

/// Whether today's workout is done, read from the home-screen widget's snapshot in the App Group (src/lib/widget.ts
/// `kind` "done" and `day`). A missing snapshot, another day or an older app means not done, so the start goes ahead.
enum TodayDone {
    private struct Snapshot: Decodable {
        let v: Int
        let day: String
        let kind: String
    }

    static func isDone(now: Date = Date()) -> Bool {
        guard let json = UserDefaults(suiteName: "group.com.getliftsmith.app")?.string(forKey: "widget"),
              let data = json.data(using: .utf8),
              let s = try? JSONDecoder().decode(Snapshot.self, from: data), s.v == 1, s.kind == "done" else { return false }
        // The same local day as dayKey in src/lib/random.ts: year, month and day with no padding, in the Gregorian calendar.
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = .current
        let c = calendar.dateComponents([.year, .month, .day], from: now)
        return s.day == "\(c.year ?? 0)-\(c.month ?? 0)-\(c.day ?? 0)"
    }
}

@available(iOS 16.0, *)
struct LogSetIntent: AppIntent {
    static let title: LocalizedStringResource = "Log set"
    static let description: IntentDescription? = IntentDescription("Logs the current set as planned. Does nothing when no workout is running.")
    static let openAppWhenRun = true

    @MainActor
    func perform() async throws -> some IntentResult {
        ShortcutInbox.send("log")
        return .result()
    }
}

@available(iOS 16.0, *)
struct AddRestIntent: AppIntent {
    static let title: LocalizedStringResource = "Add 30 seconds of rest"
    static let description: IntentDescription? = IntentDescription("Adds 30 seconds to the rest timer.")
    static let openAppWhenRun = true

    @MainActor
    func perform() async throws -> some IntentResult {
        ShortcutInbox.send("add30")
        return .result()
    }
}

@available(iOS 16.0, *)
struct OpenCoachIntent: AppIntent {
    static let title: LocalizedStringResource = "Liftsmith Coach"
    static let description: IntentDescription? = IntentDescription("Opens Liftsmith Coach.")
    static let openAppWhenRun = true

    @MainActor
    func perform() async throws -> some IntentResult {
        ShortcutInbox.send("coach")
        return .result()
    }
}

/// Log set and +30 s on the Live Activity (iOS 17+): the buttons run these in place, without opening the app. iOS runs
/// a LiveActivityIntent in the app's own process (launching it in the background if it has to), so `LiveTaps.handler`,
/// set by AppDelegate at launch, takes the tap: the web app when it's open, else WorkoutTaps, which keeps the tap with
/// its time for the app to log and moves the Live Activity on by itself. In the widget extension the handler is never
/// set and perform() never runs. Android counterpart: the notification's buttons (WorkoutService.tapped).
enum LiveTaps {
    @MainActor static var handler: ((String) async -> Void)?
}

@available(iOS 17.0, *)
struct LiveLogSetIntent: LiveActivityIntent {
    static let title: LocalizedStringResource = "Log set"
    /// Siri and Shortcuts already have LogSetIntent; this one is only the Live Activity's button.
    static let isDiscoverable = false

    @MainActor
    func perform() async throws -> some IntentResult {
        await LiveTaps.handler?("log")
        return .result()
    }
}

@available(iOS 17.0, *)
struct LiveAddRestIntent: LiveActivityIntent {
    static let title: LocalizedStringResource = "Add 30 seconds of rest"
    static let isDiscoverable = false

    @MainActor
    func perform() async throws -> some IntentResult {
        await LiveTaps.handler?("add30")
        return .result()
    }
}
