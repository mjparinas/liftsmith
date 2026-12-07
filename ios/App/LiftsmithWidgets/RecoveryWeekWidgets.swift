import AppIntents
import SwiftUI
import WidgetKit

// The This week and Recovery widgets (Melvin chose both, 2026-11-15), beside the Today widget (QuickStartWidget).
// Both read the same App Group snapshot as Today: the app builds every line (src/lib/widget.ts weekPart and
// recoveryPart) and this only draws it. Android counterparts: WeekWidget.java and RecoveryWidget.java.
//
// Battery: timelines never ask to be woken. This week has entries now and just after midnight; Recovery adds an
// entry at each time an area becomes ready, so it moves areas to "Ready to train" without the app running.

/// The two optional parts of the snapshot. Older app builds don't send them, and the widgets then show only Start.
private struct Parts: Decodable {
    let v: Int
    let day: String
    /// "done" once today's workout is finished (2026-12-07): Start says "See what's next" and opens the app.
    let kind: String?
    let start: String
    let stale: String
    let week: Week?
    let rec: Rec?

    struct Week: Decodable {
        let title: String
        let streak: String
        let why: String
        let days: [Day]
    }

    struct Day: Decodable {
        let l: String
        let m: String
        let today: Bool
    }

    struct Rec: Decodable {
        let ready: String
        let resting: String
        let all: String
        let sep: String
        let areas: [Area]
    }

    struct Area: Decodable {
        let n: String
        /// Milliseconds since 1970 when the area is ready; 0 when it already is.
        let at: Double
        let line: String
    }

    static func load() -> Parts? {
        guard let json = UserDefaults(suiteName: "group.com.getliftsmith.app")?.string(forKey: "widget"),
              let data = json.data(using: .utf8),
              let p = try? JSONDecoder().decode(Parts.self, from: data), p.v == 1 else { return nil }
        return p
    }
}

private struct PartsEntry: TimelineEntry {
    let date: Date
    let parts: Parts?
    var stale: Bool { parts.map { $0.day != QuickStartWidget.dayKey(date) } ?? false }
    var startLabel: String { parts.map { stale ? String(localized: "Start workout") : $0.start } ?? String(localized: "Start workout") }
    /// Today's workout is done: Start becomes the app's own "See what's next", which only opens the app.
    var done: Bool { !stale && parts?.kind == "done" }
}

private struct PartsProvider: TimelineProvider {
    /// Recovery also redraws when each area becomes ready.
    let followRecovery: Bool

    func placeholder(in context: Context) -> PartsEntry { PartsEntry(date: Date(), parts: nil) }
    func getSnapshot(in context: Context, completion: @escaping (PartsEntry) -> Void) {
        completion(PartsEntry(date: Date(), parts: Parts.load()))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<PartsEntry>) -> Void) {
        let now = Date()
        let parts = Parts.load()
        let midnight = Calendar.current.startOfDay(for: now).addingTimeInterval(86_400 + 60)
        var dates = [now, midnight]
        if followRecovery, let areas = parts?.rec?.areas {
            dates += areas.map { Date(timeIntervalSince1970: $0.at / 1000) }.filter { $0 > now && $0 < midnight }
        }
        let entries = Set(dates).sorted().map { PartsEntry(date: $0, parts: parts) }
        completion(Timeline(entries: entries, policy: .never))
    }
}

@ViewBuilder
private func startButton(_ label: String, done: Bool = false) -> some View {
    let body = WidgetButtonFace(label: label, primary: true)
    if done {
        Link(destination: Brand.open) { body }
    } else if #available(iOS 17.0, *) {
        Button(intent: StartWorkoutIntent()) { body }.buttonStyle(.plain)
    } else {
        Link(destination: Brand.start) { body }
    }
}

// MARK: - This week

struct WeekWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "Week", provider: PartsProvider(followRecovery: false)) { entry in
            WeekView(entry: entry)
        }
        .configurationDisplayName("This week")
        .description("Your week at a glance: days trained, your streak and what keeps it going, with Start.")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular])
    }
}

private struct WeekView: View {
    @Environment(\.widgetFamily) private var family
    let entry: PartsEntry

    private var week: Parts.Week? { entry.stale ? nil : entry.parts?.week }

    var body: some View {
        switch family {
        case .accessoryRectangular:
            VStack(alignment: .leading) {
                Text(week?.title ?? String(localized: "This week")).font(.headline).lineLimit(1)
                Text(week.map { $0.streak.isEmpty ? $0.why : $0.streak } ?? String(localized: "This week")).font(.caption).lineLimit(2)
            }
            .widgetURL(Brand.start)
            .widgetBackground(.clear)
        default:
            VStack(alignment: .leading, spacing: 8) {
                HStack(spacing: 6) {
                    WidgetHeader(title: week?.title ?? String(localized: "This week"), lines: family == .systemSmall ? 2 : 1)
                    if let streak = week?.streak, !streak.isEmpty, family != .systemSmall {                        Label(streak, systemImage: "flame.fill")
                            .font(.caption.bold())
                            .monospacedDigit()
                            .foregroundStyle(Look.emberText)
                            .lineLimit(1)
                            .padding(.horizontal, 8)
                            .padding(.vertical, 3)
                            .background(Look.emberSoft, in: Capsule())
                            .fixedSize()
                    }
                }
                if let week { strip(week) }
                Spacer(minLength: 0)
                // What to do, beside Start on the medium size so the strip keeps its room.
                HStack(alignment: .center, spacing: 10) {
                    if let line = week?.why ?? (entry.stale ? entry.parts?.stale : nil), !line.isEmpty {
                        Text(line).font(.footnote).foregroundStyle(Look.muted).lineLimit(family == .systemSmall ? 3 : 2)
                            .frame(maxWidth: .infinity, alignment: .leading)
                    } else {
                        Spacer(minLength: 0)
                    }
                    if family != .systemSmall { startButton(entry.startLabel, done: entry.done).frame(maxWidth: 170) }
                }
                .layoutPriority(1)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
            .widgetURL(entry.done ? Brand.open : Brand.start)
            .widgetSurface()
        }
    }

    /// Each mark has its own shape as well as colour: trained and stretch days a filled disc with a cut-out check,
    /// planned a ring, rest a small dot. Today sits on a raised tile.
    private func strip(_ week: Parts.Week) -> some View {
        HStack(spacing: 2) {
            ForEach(Array(week.days.enumerated()), id: \.offset) { _, d in
                VStack(spacing: 4) {
                    Text(d.l).font(.caption2.bold()).foregroundStyle(d.today ? Look.ink : Look.faint)
                    mark(d.m)
                }
                .padding(.vertical, 5)
                .frame(maxWidth: .infinity)
                .background {
                    if d.today {
                        RoundedRectangle(cornerRadius: 10, style: .continuous).fill(Look.card)
                            .overlay(RoundedRectangle(cornerRadius: 10, style: .continuous).strokeBorder(Look.line, lineWidth: 1))
                    }
                }
            }
        }
        // Read as one line: the title and what to do.
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text("\(week.title). \(week.why)"))
    }

    @ViewBuilder
    private func mark(_ m: String) -> some View {
        switch m {
        case "done": Image(systemName: "checkmark.circle.fill").font(.body).foregroundStyle(Look.mint)
        case "stretch": Image(systemName: "checkmark.circle.fill").font(.body).foregroundStyle(Look.cyan)
        case "plan": Image(systemName: "circle").font(.body.weight(.semibold)).foregroundStyle(Look.accent)
        default: Image(systemName: "circle.fill").font(.system(size: 6)).foregroundStyle(Look.rest).frame(height: 20)
        }
    }
}

// MARK: - Recovery

struct RecoveryWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "Recovery", provider: PartsProvider(followRecovery: true)) { entry in
            RecoveryView(entry: entry)
        }
        .configurationDisplayName("Recovery")
        .description("Which muscles are ready to train and when the rest will be, with Start.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryRectangular])
    }
}

private struct RecoveryView: View {
    @Environment(\.widgetFamily) private var family
    let entry: PartsEntry
    private static let muscles = URL(string: "liftsmith://muscles")!

    private var rec: Parts.Rec? { entry.parts?.rec }
    private var readyNames: [String] {
        let now = entry.date.timeIntervalSince1970 * 1000
        return rec?.areas.filter { $0.at <= now }.map(\.n) ?? []
    }
    private var resting: [String] {
        let now = entry.date.timeIntervalSince1970 * 1000
        return rec?.areas.filter { $0.at > now }.sorted { $0.at < $1.at }.map(\.line) ?? []
    }
    private var readyLine: String {
        guard let rec else { return "" }
        if resting.isEmpty { return rec.all }
        return readyNames.isEmpty ? String(localized: "None ready") : readyNames.joined(separator: rec.sep)
    }

    var body: some View {
        switch family {
        case .accessoryRectangular:
            VStack(alignment: .leading) {
                Text(rec?.ready ?? String(localized: "Recovery")).font(.headline).lineLimit(1)
                Text(rec == nil ? String(localized: "Recovery") : readyLine).font(.caption).lineLimit(2)
            }
            .widgetURL(Self.muscles)
            .widgetBackground(.clear)
        default:
            Group {
                if family == .systemMedium {
                    // Two columns: what's ready under the logo, what's recovering beside it with Start below.
                    HStack(alignment: .top, spacing: 12) {
                        VStack(alignment: .leading, spacing: 4) {
                            WidgetHeader(title: String(localized: "Recovery"))
                            Spacer(minLength: 0)
                            ready
                        }
                        VStack(alignment: .leading, spacing: 4) {
                            recovering(2)
                            Spacer(minLength: 0)
                            startButton(entry.startLabel, done: entry.done)
                        }
                    }
                } else {
                    VStack(alignment: .leading, spacing: 4) {
                        WidgetHeader(title: String(localized: "Recovery")).padding(.bottom, 6)
                        ready
                        if family == .systemLarge { recovering(6).padding(.top, 6) }
                        Spacer(minLength: 0)
                        if family == .systemLarge { startButton(entry.startLabel, done: entry.done) }
                    }
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
            .widgetURL(Self.muscles)
            .widgetSurface()
        }
    }

    @ViewBuilder
    private var ready: some View {
        if let rec {
            WidgetRow(symbol: "heart.fill", tint: Look.mint, text: rec.ready, colour: Look.mint, lines: 1, bold: true)
            Text(readyLine).font(family == .systemMedium ? .subheadline.weight(.bold) : .headline).foregroundStyle(Look.ink)
                .lineLimit(family == .systemSmall ? 3 : 2)
                .padding(.leading, Look.indent)
        }
    }

    @ViewBuilder
    private func recovering(_ count: Int) -> some View {
        if let rec, !resting.isEmpty {
            VStack(alignment: .leading, spacing: 4) {
                WidgetRow(symbol: "clock.fill", tint: Look.ember, text: rec.resting, colour: Look.emberText, lines: 1, bold: true)
                // The medium size's column is narrow, so its lines start under the clock rather than the label.
                ForEach(resting.prefix(count), id: \.self) { line in
                    Text(line).font(.footnote).monospacedDigit().foregroundStyle(Look.muted).lineLimit(1)
                        .padding(.leading, family == .systemMedium ? 4 : Look.indent)
                }
            }
        }
    }
}
