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
        // Sent when the application is about to move from active to inactive state. This can occur for certain types of temporary interruptions (such as an incoming phone call or SMS message) or when the user quits the application and it begins the transition to the background state.
        // Use this method to pause ongoing tasks, disable timers, and invalidate graphics rendering callbacks. Games should use this method to pause the game.
    }

    func applicationDidEnterBackground(_ application: UIApplication) {
        // Use this method to release shared resources, save user data, invalidate timers, and store enough application state information to restore your application to its current state in case it is terminated later.
        // If your application supports background execution, this method is called instead of applicationWillTerminate: when the user quits.
    }

    func applicationWillEnterForeground(_ application: UIApplication) {
        // Called as part of the transition from the background to the active state; here you can undo many of the changes made on entering the background.
    }

    func applicationDidBecomeActive(_ application: UIApplication) {
        // Restart any tasks that were paused (or not yet started) while the application was inactive. If the application was previously in the background, optionally refresh the user interface.
    }

    func applicationWillTerminate(_ application: UIApplication) {
        // Called when the application is about to terminate. Save data if appropriate. See also applicationDidEnterBackground:.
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
