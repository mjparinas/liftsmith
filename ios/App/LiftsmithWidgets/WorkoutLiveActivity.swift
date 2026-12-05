import ActivityKit
import AppIntents
import SwiftUI
import WidgetKit

/// The lock-screen and Dynamic Island view of a running workout: the rest countdown, the next set and plates, heart
/// rate, and Log set / +30 s buttons. Android counterpart: WorkoutService.java's ongoing notification.
struct WorkoutLiveActivity: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: WorkoutAttributes.self) { context in
            Group {
                if let summary = context.state.summary {
                    SummaryView(summary: summary, done: context.state.done, total: context.state.total)
                } else {
                    LockScreenView(state: context.state)
                }
            }
            .activityBackgroundTint(Brand.bg)
            .activitySystemActionForegroundColor(.white)
        } dynamicIsland: { context in
            DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(context.state.summary?.title ?? context.state.title)
                            .font(.caption.weight(.semibold))
                            .foregroundStyle(.white)
                            .lineLimit(1)
                        if context.state.summary == nil {
                            Text(context.state.phase(at: Date())?.label ?? context.state.setLabel)
                                .font(.caption2)
                                .foregroundStyle(Brand.muted)
                                .lineLimit(1)
                        }
                    }
                }
                DynamicIslandExpandedRegion(.trailing) {
                    HStack(spacing: 6) {
                        if let hr = context.state.hr, context.state.summary == nil {
                            Label("\(hr)", systemImage: "heart.fill")
                                .font(.caption.monospacedDigit())
                                .foregroundStyle(.red)
                                .numericTransition()
                        }
                        Countdown(state: context.state)
                            .font(.title3.monospacedDigit().weight(.semibold))
                            .foregroundStyle(Brand.accent)
                            .numericTransition()
                    }
                }
                DynamicIslandExpandedRegion(.bottom) {
                    if let summary = context.state.summary {
                        SummaryTiles(summary: summary)
                    } else {
                        VStack(alignment: .leading, spacing: 6) {
                            Text(context.state.next).font(.headline).lineLimit(1)
                            if !context.state.plates.isEmpty {
                                Text(context.state.plates).font(.caption).foregroundStyle(Brand.muted)
                            }
                            WorkoutProgress(state: context.state)
                            Actions()
                        }
                    }
                }
            } compactLeading: {
                CompactMark(state: context.state)
            } compactTrailing: {
                Countdown(state: context.state, compact: true)
                    .monospacedDigit()
                    .numericTransition()
                    .frame(maxWidth: 52)
            } minimal: {
                CompactMark(state: context.state)
            }
            .widgetURL(URL(string: "liftsmith://open"))
        }
        // Smart Stack / StandBy (`supplementalActivityFamilies`) needs iOS 18 and a deployment high enough for the
        // modifier's return type to match; the widget target stays on 16.2 so Live Activities still run on older phones.
        // Recorded in workout-screen.md / open-items.
    }
}

/// Compact Dynamic Island: the set chip while lifting, a rest mark while resting, a check once the workout is done.
struct CompactMark: View {
    let state: WorkoutAttributes.ContentState

    var body: some View {
        if state.summary != nil {
            Image(systemName: "checkmark.circle.fill").foregroundStyle(Brand.accent)
        } else if let until = state.restUntil, until > Date() {
            Image(systemName: "timer").foregroundStyle(Brand.accent)
        } else if let chip = state.chip, !chip.isEmpty {
            Text(chip).font(.caption2.monospacedDigit().weight(.semibold)).foregroundStyle(Brand.accent)
                .numericTransition()
        } else {
            Image(systemName: "dumbbell.fill").foregroundStyle(Brand.accent)
        }
    }
}

/// The rest countdown while resting (the system ticks it, no updates needed), then "Rest over" until the next update
/// (the activity goes stale when rest ends, so the system redraws it; Android says the same in its live card),
/// otherwise the set ("2/4"), or "Lift". The compact Dynamic Island has room only for the set.
struct Countdown: View {
    let state: WorkoutAttributes.ContentState
    var compact = false

    var body: some View {
        let now = Date()
        if state.summary != nil {
            Image(systemName: "checkmark").font(compact ? .body.weight(.bold) : .title3.weight(.bold))
        } else if let until = state.restUntil, until > now {
            Text(timerInterval: now...until, countsDown: true)
        } else if let p = state.phase(at: now) {
            // The set timer (holds, carries, cardio): the system ticks it, and the activity goes stale at the next phase.
            if let to = p.to {
                Text(timerInterval: now...to, countsDown: true)
            } else {
                Text(p.from, style: .timer)
            }
        } else if !compact, state.timerDone(at: now), let over = state.timerOver, !over.isEmpty {
            Text(over).lineLimit(1).minimumScaleFactor(0.5)
        } else if !compact, state.restUntil != nil {
            Text("Rest over").lineLimit(1).minimumScaleFactor(0.5)
        } else if let chip = state.chip, !chip.isEmpty {
            Text(chip)
        } else {
            Text("Lift")
        }
    }
}

/// While resting, a rest bar that empties as rest runs out (the system animates it, no updates needed); otherwise
/// working sets logged of those planned in the whole workout, cut into one segment per exercise when the app sent them.
/// Android shows the same bars in its notification (ProgressStyle segments on Android 16).
struct WorkoutProgress: View {
    let state: WorkoutAttributes.ContentState

    var body: some View {
        if let p = state.phase(at: Date()), let to = p.to {
            ProgressView(timerInterval: p.from...to, countsDown: false) {
                EmptyView()
            } currentValueLabel: {
                EmptyView()
            }
            .tint(Brand.accent)
            .accessibilityLabel(Text(p.label))
        } else if let until = state.restUntil, let from = state.restFrom, until > Date(), from < until {
            ProgressView(timerInterval: from...until, countsDown: true) {
                EmptyView()
            } currentValueLabel: {
                EmptyView()
            }
            .tint(Brand.accent)
            .accessibilityLabel(Text("Rest left"))
        } else if let segs = state.segments, let total = state.total, total > 0 {
            SegmentBar(segs: segs, done: min(state.done ?? 0, total), total: total)
        } else if let total = state.total, total > 0 {
            ProgressView(value: Double(min(state.done ?? 0, total)), total: Double(total))
                .tint(Brand.accent)
                .accessibilityLabel("\(min(state.done ?? 0, total)) of \(total) sets done")
        }
    }
}

/// One capsule per exercise; filled up to the sets logged so far. Same cut as Android 16's progress-style segments.
struct SegmentBar: View {
    let segs: [Int]
    let done: Int
    let total: Int

    var body: some View {
        HStack(spacing: 2) {
            ForEach(Array(segs.enumerated()), id: \.offset) { i, len in
                let before = segs.prefix(i).reduce(0, +)
                let fill = CGFloat(max(0, min(len, done - before))) / CGFloat(max(len, 1))
                GeometryReader { g in
                    ZStack(alignment: .leading) {
                        Capsule().fill(Brand.card)
                        Capsule().fill(Brand.accent).frame(width: g.size.width * fill)
                    }
                }
                .frame(height: 6)
                .frame(maxWidth: .infinity)
                .layoutPriority(Double(len))
            }
        }
        .frame(height: 6)
        .accessibilityLabel("\(done) of \(total) sets done")
    }
}

/// Log set and +30 s. On iOS 17+ they are LiveActivityIntent buttons that act without opening the app; older iOS keeps
/// the liftsmith:// links. Android counterpart: the notification's action buttons (WorkoutService.tapped).
struct Actions: View {
    var body: some View {
        HStack(spacing: 8) {
            if #available(iOS 17.0, *) {
                Button(intent: LiveLogSetIntent()) {
                    Label("Log set", systemImage: "checkmark").frame(maxWidth: .infinity).padding(.vertical, 8)
                        .background(Brand.accent, in: Capsule()).foregroundStyle(Brand.bg)
                }
                .buttonStyle(.plain)
                Button(intent: LiveAddRestIntent()) {
                    Text("+30 s").frame(maxWidth: .infinity).padding(.vertical, 8)
                        .background(Brand.card, in: Capsule()).foregroundStyle(.white)
                }
                .buttonStyle(.plain)
            } else {
                Link(destination: Brand.log) {
                    Label("Log set", systemImage: "checkmark").frame(maxWidth: .infinity).padding(.vertical, 8)
                        .background(Brand.accent, in: Capsule()).foregroundStyle(Brand.bg)
                }
                Link(destination: Brand.add30) {
                    Text("+30 s").frame(maxWidth: .infinity).padding(.vertical, 8)
                        .background(Brand.card, in: Capsule()).foregroundStyle(.white)
                }
            }
        }
        .font(.subheadline.bold())
    }
}

struct LockScreenView: View {
    let state: WorkoutAttributes.ContentState

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                VStack(alignment: .leading, spacing: 2) {
                    Text(state.title).font(.headline).foregroundStyle(.white).lineLimit(1)
                    // While the set timer runs, what it's counting ("Time left", "Switch sides") in place of the set.
                    Text(state.phase(at: Date())?.label ?? state.setLabel).font(.caption).foregroundStyle(Brand.muted)
                }
                Spacer()
                Countdown(state: state).font(.title.monospacedDigit().bold()).foregroundStyle(Brand.accent)
                    .numericTransition()
                    .multilineTextAlignment(.trailing).frame(maxWidth: 110, alignment: .trailing)
            }
            HStack {
                Text("Next: \(state.next)").font(.subheadline).foregroundStyle(.white).lineLimit(1)
                Spacer()
                if let hr = state.hr {
                    Label("\(hr)", systemImage: "heart.fill").font(.subheadline.monospacedDigit()).foregroundStyle(.red)
                        .numericTransition()
                }
            }
            if !state.plates.isEmpty {
                Text(state.plates).font(.caption).foregroundStyle(Brand.muted)
            }
            WorkoutProgress(state: state)
            Actions()
        }
        .padding(16)
    }
}

/// The finished workout's last Live Activity state: "Workout done", time / sets / volume, and new bests. Stays a few
/// minutes (WorkoutAttributes.summaryStays). Android: WorkoutService.showSummary.
struct SummaryView: View {
    let summary: WorkoutAttributes.Summary
    let done: Int?
    let total: Int?

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Image(systemName: "checkmark.circle.fill").foregroundStyle(Brand.accent)
                Text(summary.title).font(.headline).foregroundStyle(.white)
                Spacer()
                if let total, total > 0 {
                    Text("\(min(done ?? total, total))/\(total)")
                        .font(.subheadline.monospacedDigit())
                        .foregroundStyle(Brand.muted)
                        .numericTransition()
                }
            }
            SummaryTiles(summary: summary)
            if let bests = summary.bests, !bests.isEmpty {
                Text(bests).font(.caption).foregroundStyle(Brand.accent)
            }
        }
        .padding(16)
    }
}

struct SummaryTiles: View {
    let summary: WorkoutAttributes.Summary

    var body: some View {
        HStack(spacing: 8) {
            ForEach(Array(summary.tiles.enumerated()), id: \.offset) { _, tile in
                VStack(alignment: .leading, spacing: 2) {
                    Text(tile.k).font(.caption2).foregroundStyle(Brand.muted)
                    Text(tile.v).font(.subheadline.monospacedDigit().weight(.semibold)).foregroundStyle(.white)
                        .numericTransition()
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
        }
    }
}

private extension View {
    /// `contentTransition(.numericText())` is iOS 17+; the widget target still deploys to 16.2.
    @ViewBuilder
    func numericTransition() -> some View {
        if #available(iOSApplicationExtension 17.0, *) {
            self.contentTransition(.numericText())
        } else {
            self
        }
    }
}
