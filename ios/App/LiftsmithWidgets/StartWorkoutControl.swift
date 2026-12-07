import AppIntents
import SwiftUI
import WidgetKit

/// iOS 18 Control Center (and Lock Screen / Action button) control that starts today's workout. StartWorkoutControlIntent
/// opens the app, so it runs there; on a finished day it only opens the app (2026-12-07). Android counterpart: the Quick
/// Settings tile (WorkoutTileService.java).
///
/// Its subtitle is today's call from the home-screen widget's snapshot in the App Group (src/lib/widget.ts `tile`):
/// "Push · 45 min", "Rest day", "In progress" or "Done today" (2026-12-07). Without a snapshot for today (an older app,
/// the day has passed, or no App Group yet) it shows only "Start workout", as before.
@available(iOS 18.0, *)
struct StartWorkoutControl: ControlWidget {
    var body: some ControlWidgetConfiguration {
        StaticControlConfiguration(kind: "com.getliftsmith.app.start", provider: TodayLine()) { line in
            ControlWidgetButton(action: StartWorkoutControlIntent()) {
                Label {
                    Text("Start workout")
                    if !line.isEmpty { Text(verbatim: line) }
                } icon: {
                    Image(systemName: "figure.strengthtraining.traditional")
                }
            }
        }
        .displayName("Start workout")
        .description("Start today's workout in Liftsmith.")
    }
}

/// Today's one-line call for the control, read from the snapshot when Control Center asks: no polling.
@available(iOS 18.0, *)
private struct TodayLine: ControlValueProvider {
    var previewValue: String { "" }

    func currentValue() async throws -> String {
        guard let json = UserDefaults(suiteName: "group.com.getliftsmith.app")?.string(forKey: "widget"),
              let data = json.data(using: .utf8),
              let s = try? JSONDecoder().decode(Line.self, from: data), s.v == 1,
              s.day == QuickStartWidget.dayKey(Date()) else { return "" }
        return s.tile ?? ""
    }

    private struct Line: Decodable {
        let v: Int
        let day: String
        let tile: String?
    }
}
