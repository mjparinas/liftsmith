import AVFoundation
import CoreHaptics
import CoreSpotlight
import StoreKit
import Capacitor
import UIKit
import UserNotifications
import WebKit

/// The voice coach (src/lib/voice.ts), iOS side (Android: VoiceCoachPlugin.java). Spoken cues through
/// AVSpeechSynthesizer; other audio (music, podcasts) is ducked while it talks and restored after.
/// iOS suspends the app in the background, so cues are spoken while the app is open (the screen stays on
/// during a workout); the rest-over notification covers the locked screen. See Platform deltas in AGENTS.md.
@objc(VoiceCoachPlugin)
public class VoiceCoachPlugin: CAPPlugin, CAPBridgedPlugin, AVSpeechSynthesizerDelegate {
    public let identifier = "VoiceCoachPlugin"
    public let jsName = "VoiceCoach"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "speak", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stop", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "voices", returnType: CAPPluginReturnPromise),
    ]

    private let synth = AVSpeechSynthesizer()

    override public func load() {
        synth.delegate = self
    }

    @objc func speak(_ call: CAPPluginCall) {
        let text = call.getString("text") ?? ""
        let rate = call.getFloat("rate") ?? 1
        // The app's language (it can differ from the phone's), so a Spanish cue gets a Spanish voice.
        let lang = call.getString("lang") ?? ""
        let voiceId = call.getString("voiceId") ?? ""
        guard !text.isEmpty else { return call.resolve() }
        DispatchQueue.main.async {
            let session = AVAudioSession.sharedInstance()
            try? session.setCategory(.playback, mode: .voicePrompt, options: [.duckOthers, .mixWithOthers])
            try? session.setActive(true)
            if self.synth.isSpeaking { self.synth.stopSpeaking(at: .immediate) }
            let u = AVSpeechUtterance(string: text)
            u.rate = AVSpeechUtteranceDefaultSpeechRate * rate
            if !voiceId.isEmpty, let picked = AVSpeechSynthesisVoice(identifier: voiceId) {
                u.voice = picked
            } else {
                u.voice = AVSpeechSynthesisVoice(language: lang.isEmpty ? Locale.current.identifier.replacingOccurrences(of: "_", with: "-") : lang)
                    ?? AVSpeechSynthesisVoice(language: String(lang.prefix(2)))
            }
            self.synth.speak(u)
            call.resolve()
        }
    }

    @objc func stop(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.synth.stopSpeaking(at: .immediate)
            self.release()
            call.resolve()
        }
    }

    @objc func voices(_ call: CAPPluginCall) {
        let list: [[String: String]] = AVSpeechSynthesisVoice.speechVoices().map { v in
            ["id": v.identifier, "name": v.name, "lang": v.language]
        }
        call.resolve(["voices": list])
    }

    public func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didFinish utterance: AVSpeechUtterance) {
        release()
    }

    public func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didCancel utterance: AVSpeechUtterance) {
        release()
    }

    /// Lets ducked music come back up.
    private func release() {
        guard !synth.isSpeaking else { return }
        try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
    }
}

/// Earned app icons (src/lib/themes.ts), iOS side (Android: AppIconPlugin.java, launcher aliases).
/// The icon sets are AppIcon-<name> in Assets.xcassets, listed in ASSETCATALOG_COMPILER_ALTERNATE_APPICON_NAMES,
/// drawn by scripts/make-icons.mjs. iOS shows its own "You have changed the icon" alert; that can't be hidden.
@objc(AppIconPlugin)
public class AppIconPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "AppIconPlugin"
    public let jsName = "AppIcon"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "set", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "get", returnType: CAPPluginReturnPromise),
    ]

    static let icons = [
        "default", "forge", "glacier", "aurora", "royal", "ember", "embergold",
        "tempest", "tempestsilver", "bloom", "bloommeadow", "solstice", "solsticedusk", "maple", "maplecopper", "obsidian", "obsidianice",
    ]

    @objc func set(_ call: CAPPluginCall) {
        let name = call.getString("name") ?? "default"
        guard Self.icons.contains(name) else { return call.reject("Unknown icon \(name)") }
        DispatchQueue.main.async {
            guard UIApplication.shared.supportsAlternateIcons else { return call.reject("Alternate icons not supported") }
            UIApplication.shared.setAlternateIconName(name == "default" ? nil : "AppIcon-\(name)") { error in
                if let error { call.reject(error.localizedDescription) } else { call.resolve() }
            }
        }
    }

    @objc func get(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let n = UIApplication.shared.alternateIconName?.replacingOccurrences(of: "AppIcon-", with: "") ?? "default"
            call.resolve(["name": n])
        }
    }
}

/// The App Store's own rating prompt, shown at a happy moment after a workout (src/lib/rateApp.ts decides when;
/// docs/decisions/growth.md). iOS decides whether it appears (at most three times a year) and never says, so this
/// always resolves. Android counterpart: StoreReviewPlugin.java (Play In-App Review).
@objc(StoreReviewPlugin)
public class StoreReviewPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "StoreReviewPlugin"
    public let jsName = "StoreReview"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "request", returnType: CAPPluginReturnPromise),
    ]

    @objc func request(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if let scene = UIApplication.shared.connectedScenes
                .first(where: { $0.activationState == .foregroundActive }) as? UIWindowScene {
                SKStoreReviewController.requestReview(in: scene)
            }
            call.resolve()
        }
    }
}

/// "A new version is ready" (src/lib/appUpdate.ts; docs/decisions/app-updates.md), iOS side. Asks the App Store's
/// public lookup, in the background on start, whether a newer version than this one is out for this phone's
/// storefront and iOS version, and opens its App Store page when the lifter taps Update. iOS has no in-app
/// download like Play's, so the App Store does the update. Before the app is in the App Store the lookup finds
/// nothing and nothing shows. Android counterpart: AppUpdatePlugin.java (Play In-App Updates).
@objc(AppUpdatePlugin)
public class AppUpdatePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "AppUpdatePlugin"
    public let jsName = "AppUpdate"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "check", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "start", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "complete", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "open", returnType: CAPPluginReturnPromise),
    ]

    private var storeURL: URL?

    @objc func check(_ call: CAPPluginCall) {
        guard let bundleId = Bundle.main.bundleIdentifier,
              let current = Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String else {
            call.resolve(["available": false])
            return
        }
        var parts = URLComponents(string: "https://itunes.apple.com/lookup")!
        var query = [URLQueryItem(name: "bundleId", value: bundleId)]
        if let region = (Locale.current as NSLocale).countryCode, region.count == 2 {
            query.append(URLQueryItem(name: "country", value: region.lowercased()))
        }
        parts.queryItems = query
        var request = URLRequest(url: parts.url!, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 15)
        request.httpMethod = "GET"
        URLSession.shared.dataTask(with: request) { [weak self] data, _, _ in
            guard let data,
                  let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
                  let first = (json["results"] as? [[String: Any]])?.first,
                  let version = first["version"] as? String else {
                call.resolve(["available": false])
                return
            }
            // Only offer a version this phone can install.
            if let minOS = first["minimumOsVersion"] as? String,
               UIDevice.current.systemVersion.compare(minOS, options: .numeric) == .orderedAscending {
                call.resolve(["available": false])
                return
            }
            let newer = version.compare(current, options: .numeric) == .orderedDescending
            if let link = first["trackViewUrl"] as? String { self?.storeURL = URL(string: link) }
            call.resolve(["available": newer, "version": version, "downloaded": false])
        }.resume()
    }

    /// iOS has no in-app download: Update opens the App Store page.
    @objc func start(_ call: CAPPluginCall) {
        call.resolve(["started": false])
    }

    @objc func complete(_ call: CAPPluginCall) {
        call.resolve()
    }

    @objc func open(_ call: CAPPluginCall) {
        let fallback = URL(string: "https://apps.apple.com/search?term=Liftsmith")!
        let url = storeURL ?? fallback
        DispatchQueue.main.async {
            UIApplication.shared.open(url)
            call.resolve()
        }
    }
}

/// Tells the web app when the lifter takes a screenshot of Liftsmith, so it can offer branded share cards with their
/// invite link (src/lib/screenshots.ts; docs/decisions/sharing.md "Share cards when you take a screenshot"). iOS posts
/// userDidTakeScreenshotNotification after the screenshot is saved, so it's never blocked or changed; this only passes
/// the news on. Android counterpart: ScreenshotsPlugin.java (Activity.ScreenCaptureCallback, Android 14+).
@objc(ScreenshotsPlugin)
public class ScreenshotsPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ScreenshotsPlugin"
    public let jsName = "Screenshots"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "isSupported", returnType: CAPPluginReturnPromise),
    ]

    override public func load() {
        NotificationCenter.default.addObserver(
            self, selector: #selector(tookScreenshot), name: UIApplication.userDidTakeScreenshotNotification, object: nil)
    }

    @objc func tookScreenshot() {
        notifyListeners("screenshot", data: [:])
    }

    @objc func isSupported(_ call: CAPPluginCall) {
        call.resolve(["supported": true])
    }
}

/// Keeps the screen on while a workout, a stretching routine or a timed tool is on screen (keepAwake in
/// src/lib/juice.ts). WKWebView has the Screen Wake Lock only on recent iOS versions, so the app turns off
/// the idle timer instead, which iOS applies only while the app is in front. Android counterpart:
/// ScreenAwakePlugin.java (the window's keep-screen-on flag).
@objc(ScreenAwakePlugin)
public class ScreenAwakePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ScreenAwakePlugin"
    public let jsName = "ScreenAwake"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "set", returnType: CAPPluginReturnPromise),
    ]

    @objc func set(_ call: CAPPluginCall) {
        let on = call.getBool("on") ?? false
        DispatchQueue.main.async {
            UIApplication.shared.isIdleTimerDisabled = on
            call.resolve()
        }
    }
}

/// The number on the app icon (src/lib/iconBadge.ts): what's waiting in Friends and coaching. While the app is
/// closed each push sets it (APNs' `badge`, src/server/push.ts); while it's open the app keeps it equal to what it
/// shows, so reading everything clears it. Needs the notification permission the app already asks for (Capacitor's
/// push plugin asks for alerts, sounds and badges together). Android counterpart: AppBadgePlugin.java (launchers draw
/// the badge from notifications, so it clears seen pushes instead).
@objc(AppBadgePlugin)
public class AppBadgePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "AppBadgePlugin"
    public let jsName = "AppBadge"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "set", returnType: CAPPluginReturnPromise),
    ]

    @objc func set(_ call: CAPPluginCall) {
        let count = max(0, call.getInt("count") ?? 0)
        DispatchQueue.main.async {
            if #available(iOS 16.0, *) {
                UNUserNotificationCenter.current().setBadgeCount(count) { _ in call.resolve() }
            } else {
                UIApplication.shared.applicationIconBadgeNumber = count
                call.resolve()
            }
        }
    }
}

/// Prints a sheet the web layer drew (Print routine, src/lib/print.ts; docs/decisions/printable-plans.md). The app's
/// web view doesn't answer window.print(), so the page's HTML is loaded into a web view of its own, off screen, and
/// its print formatter goes to iOS's print sheet, which can also save or share it as a PDF. The web view is kept until
/// the sheet closes, because the formatter draws from it. Android counterpart: PrintPlugin.java.
@objc(PrintPlugin)
public class PrintPlugin: CAPPlugin, CAPBridgedPlugin, WKNavigationDelegate {
    public let identifier = "PrintPlugin"
    public let jsName = "Print"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "print", returnType: CAPPluginReturnPromise),
    ]

    private var printing: WKWebView?
    private var pending: CAPPluginCall?
    private var jobName = "Liftsmith"

    @objc func print(_ call: CAPPluginCall) {
        guard let html = call.getString("html") else {
            call.reject("Nothing to print")
            return
        }
        jobName = call.getString("name") ?? "Liftsmith"
        DispatchQueue.main.async {
            guard UIPrintInteractionController.isPrintingAvailable else {
                call.reject("Printing isn't available")
                return
            }
            let config = WKWebViewConfiguration()
            config.defaultWebpagePreferences.allowsContentJavaScript = false
            let view = WKWebView(frame: CGRect(x: 0, y: 0, width: 612, height: 792), configuration: config)
            view.navigationDelegate = self
            self.printing = view
            self.pending = call
            view.loadHTMLString(html, baseURL: URL(string: "https://www.getliftsmith.com/"))
        }
    }

    public func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard let call = pending else { return }
        pending = nil
        let info = UIPrintInfo(dictionary: nil)
        info.outputType = .general
        info.jobName = jobName
        let controller = UIPrintInteractionController.shared
        controller.printInfo = info
        controller.printFormatter = webView.viewPrintFormatter()
        let done: UIPrintInteractionController.CompletionHandler = { [weak self] _, _, _ in
            self?.printing = nil
        }
        // An iPad shows the print options in a popover, which needs a place to point from: the middle of the app.
        if UIDevice.current.userInterfaceIdiom == .pad, let host = bridge?.viewController?.view {
            let middle = CGRect(x: host.bounds.midX, y: host.bounds.midY, width: 1, height: 1)
            controller.present(from: middle, in: host, animated: true, completionHandler: done)
        } else {
            controller.present(animated: true, completionHandler: done)
        }
        call.resolve()
    }

    public func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        pending?.reject("Couldn't draw the page")
        pending = nil
        printing = nil
    }
}


/// Named celebration patterns for personal bests, level-ups, finishing a workout and opening a crate
/// (src/lib/juice.ts RICH_HAPTICS). Core Haptics on supported phones; answers { played: false } otherwise so
/// juice falls back to the plain buzz. Android counterpart: RichHapticsPlugin.java.
@objc(RichHapticsPlugin)
public class RichHapticsPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "RichHapticsPlugin"
    public let jsName = "RichHaptics"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "play", returnType: CAPPluginReturnPromise),
    ]

    private var engine: CHHapticEngine?

    override public func load() {
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics else { return }
        engine = try? CHHapticEngine()
        // play() starts the engine on demand, so we don't restart it when iOS idles/stops it.
        engine?.resetHandler = { [weak self] in try? self?.engine?.start() }
    }

    @objc func play(_ call: CAPPluginCall) {
        let pattern = call.getString("pattern") ?? ""
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics,
              let engine = engine,
              let events = Self.events(pattern) else {
            call.resolve(["played": false])
            return
        }
        do {
            try engine.start()
            let p = try CHHapticPattern(events: events, parameters: [])
            try engine.makePlayer(with: p).start(atTime: 0)
            call.resolve(["played": true])
        } catch {
            call.resolve(["played": false])
        }
    }

    /// pr: rise into a slam; levelUp: three climbing taps and a swell; finish: long swell; crate: rattle and pop.
    private static func events(_ pattern: String) -> [CHHapticEvent]? {
        func transient(_ time: TimeInterval, intensity: Float, sharpness: Float) -> CHHapticEvent {
            CHHapticEvent(
                eventType: .hapticTransient,
                parameters: [
                    CHHapticEventParameter(parameterID: .hapticIntensity, value: intensity),
                    CHHapticEventParameter(parameterID: .hapticSharpness, value: sharpness),
                ],
                relativeTime: time
            )
        }
        func continuous(_ time: TimeInterval, duration: TimeInterval, intensity: Float, sharpness: Float) -> CHHapticEvent {
            CHHapticEvent(
                eventType: .hapticContinuous,
                parameters: [
                    CHHapticEventParameter(parameterID: .hapticIntensity, value: intensity),
                    CHHapticEventParameter(parameterID: .hapticSharpness, value: sharpness),
                ],
                relativeTime: time,
                duration: duration
            )
        }
        switch pattern {
        case "pr":
            return [
                transient(0, intensity: 0.35, sharpness: 0.3),
                continuous(0.05, duration: 0.12, intensity: 0.7, sharpness: 0.4),
                transient(0.18, intensity: 1, sharpness: 0.9),
            ]
        case "levelUp":
            return [
                transient(0, intensity: 0.35, sharpness: 0.4),
                transient(0.09, intensity: 0.55, sharpness: 0.5),
                transient(0.18, intensity: 0.8, sharpness: 0.7),
                continuous(0.26, duration: 0.14, intensity: 1, sharpness: 0.5),
            ]
        case "finish":
            return [
                continuous(0, duration: 0.28, intensity: 0.85, sharpness: 0.35),
                transient(0.3, intensity: 0.55, sharpness: 0.2),
            ]
        case "crate":
            return [
                transient(0, intensity: 0.4, sharpness: 0.8),
                transient(0.05, intensity: 0.5, sharpness: 0.7),
                transient(0.1, intensity: 0.55, sharpness: 0.8),
                transient(0.2, intensity: 1, sharpness: 0.5),
            ]
        default:
            return nil
        }
    }
}

/// Indexes the lifter's routines and recent exercises in Spotlight (src/lib/systemSearch.ts). A result opens the
/// matching screen through the same app link the Android dynamic shortcuts use. Cleared on sign-out.
@objc(SystemSearchPlugin)
public class SystemSearchPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "SystemSearchPlugin"
    public let jsName = "SystemSearch"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "index", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "clear", returnType: CAPPluginReturnPromise),
    ]

    private static let domain = "com.getliftsmith.app.search"

    @objc func index(_ call: CAPPluginCall) {
        let raw = call.getArray("items") ?? []
        var searchable: [CSSearchableItem] = []
        for value in raw {
            guard let item = value as? [String: Any],
                  let id = item["id"] as? String, !id.isEmpty,
                  let title = item["title"] as? String,
                  let url = item["url"] as? String else { continue }
            let subtitle = item["subtitle"] as? String
            let attrs = CSSearchableItemAttributeSet(itemContentType: "public.content")
            attrs.title = title
            attrs.contentDescription = subtitle
            attrs.displayName = title
            if let link = URL(string: url) {
                attrs.contentURL = link
            }
            // Include `id` so routines sharing `/app/#/programs` don't collide in Core Spotlight.
            let entry = CSSearchableItem(uniqueIdentifier: "\(id)|\(url)", domainIdentifier: Self.domain, attributeSet: attrs)
            searchable.append(entry)
        }
        let mirror = searchable
        CSSearchableIndex.default().deleteSearchableItems(withDomainIdentifiers: [Self.domain]) { _ in
            guard !mirror.isEmpty else {
                call.resolve()
                return
            }
            CSSearchableIndex.default().indexSearchableItems(mirror) { error in
                if let error = error { call.reject(error.localizedDescription) }
                else { call.resolve() }
            }
        }
    }

    @objc func clear(_ call: CAPPluginCall) {
        CSSearchableIndex.default().deleteSearchableItems(withDomainIdentifiers: [Self.domain]) { _ in
            call.resolve()
        }
    }
}
