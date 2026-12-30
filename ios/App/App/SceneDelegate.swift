import UIKit
import Capacitor
import CoreSpotlight

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = MainViewController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
        // Widget and Live Activity links (liftsmith://start, log, add30) that cold-started the app.
        connectionOptions.urlContexts.forEach { ShortcutInbox.open($0.url) }
        // Garmin Connect coming back from its watch picker (GarminLink.swift).
        connectionOptions.urlContexts.forEach { GarminLink.shared.open($0.url) }
        // Home-screen quick actions (UIApplicationShortcutItems in Info.plist).
        if let item = connectionOptions.shortcutItem {
            _ = Self.open(shortcut: item)
        }
        // Spotlight result that cold-started the app.
        connectionOptions.userActivities.forEach { Self.open(spotlight: $0, in: scene) }
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
        URLContexts.forEach { ShortcutInbox.open($0.url) }
        URLContexts.forEach { GarminLink.shared.open($0.url) }
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
        Self.open(spotlight: userActivity, in: scene)
    }

    /// Routes a Core Spotlight tap into Capacitor's universal-link handler instead of Safari.
    private static func open(spotlight activity: NSUserActivity, in scene: UIScene) {
        guard activity.activityType == CSSearchableItemActionType,
              let raw = activity.userInfo?[CSSearchableItemActivityIdentifier] as? String else { return }
        let link = raw.firstIndex(of: "|").map { String(raw[raw.index(after: $0)...]) } ?? raw
        guard let url = URL(string: link) else { return }
        let web = NSUserActivity(activityType: NSUserActivityTypeBrowsingWeb)
        web.webpageURL = url
        SceneDelegateProxy.shared.scene(scene, continue: web)
    }

    func windowScene(_ windowScene: UIWindowScene,
                     performActionFor shortcutItem: UIApplicationShortcutItem,
                     completionHandler: @escaping (Bool) -> Void) {
        completionHandler(Self.open(shortcut: shortcutItem))
    }

    /// Maps a home-screen quick action to the same liftsmith:// action Android's shortcuts.xml uses.
    @discardableResult
    static func open(shortcut item: UIApplicationShortcutItem) -> Bool {
        let action: String
        switch item.type {
        case "com.getliftsmith.app.start": action = "start"
        case "com.getliftsmith.app.log": action = "log"
        case "com.getliftsmith.app.add30": action = "add30"
        case "com.getliftsmith.app.coach": action = "coach"
        default: return false
        }
        ShortcutInbox.send(action)
        return true
    }
}
