import UIKit
import Capacitor
import UserNotifications

@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        excludeWebStorageFromBackup()
        // A Log set or +30 s on the rest-over alert can launch the app in the background, before any web view exists;
        // this delegate catches it (WorkoutTaps) until Capacitor's bridge sets its own.
        UNUserNotificationCenter.current().delegate = EarlyNotifications.shared
        // The same for Log set and +30 s from the Apple Watch, which can wake the app before there's a web view.
        // The plugin takes these over when it loads (WorkoutSessionPlugin.load).
        WatchLink.shared.onAction = { a, data in DispatchQueue.main.async { WorkoutTaps.tapped(a, data: data) } }
        WatchLink.shared.start()
        // Live Activity Log set / +30 s (iOS 17+ LiveActivityIntent): runs in the app process without opening the
        // screen. The widget extension never sets this, so its buttons only compile there.
        if #available(iOS 17.0, *) {
            LiveTaps.handler = { action in await WorkoutTaps.live(action) }
        }
        return true
    }

    /// Keeps the web view's storage (IndexedDB, localStorage: workouts, health readings, injuries,
    /// cycle logs, progress photos and the account session token) out of iCloud and computer backups,
    /// like Android's data_extraction_rules.xml. Signing in and sync carry the data instead.
    /// Excluding the folder covers everything WebKit writes inside it later.
    private func excludeWebStorageFromBackup() {
        guard let library = FileManager.default.urls(for: .libraryDirectory, in: .userDomainMask).first else { return }
        var webKit = library.appendingPathComponent("WebKit", isDirectory: true)
        do {
            try FileManager.default.createDirectory(at: webKit, withIntermediateDirectories: true)
            var values = URLResourceValues()
            values.isExcludedFromBackup = true
            try webKit.setResourceValues(values)
        } catch {
            NSLog("Liftsmith: could not exclude web storage from backup: \(error)")
        }
    }

    // Remote push for Friends (docs/decisions/friends.md): hands the APNs token, or the reason there isn't one, to
    // Capacitor's PushNotifications plugin, which passes it to the web layer (src/lib/push.ts).
    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        NotificationCenter.default.post(name: .capacitorDidRegisterForRemoteNotifications, object: deviceToken)
    }

    func application(_ application: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {
        NotificationCenter.default.post(name: .capacitorDidFailToRegisterForRemoteNotifications, object: error)
    }

    func applicationWillResignActive(_ application: UIApplication) {
    }

    func applicationDidEnterBackground(_ application: UIApplication) {
    }

    func applicationWillEnterForeground(_ application: UIApplication) {
    }

    func applicationDidBecomeActive(_ application: UIApplication) {
    }

    func applicationWillTerminate(_ application: UIApplication) {
    }

    func application(_ application: UIApplication,
                     configurationForConnecting connectingSceneSession: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: "Default Configuration",
                                          sessionRole: connectingSceneSession.role)
        config.delegateClass = SceneDelegate.self
        return config
    }
}
