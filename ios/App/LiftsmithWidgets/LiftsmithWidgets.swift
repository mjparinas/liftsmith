import SwiftUI
import WidgetKit

/// Liftsmith's widget extension: the Today, This week and Recovery widgets (home screen and lock screen), the workout Live Activity, and (iOS 18)
/// a Control Center control. Android counterparts: WorkoutWidget.java, WorkoutService.java, WorkoutTileService.java.
@main
struct LiftsmithWidgets: WidgetBundle {
    var body: some Widget {
        QuickStartWidget()
        WeekWidget()
        RecoveryWidget()
        WorkoutLiveActivity()
        if #available(iOS 18.0, *) {
            StartWorkoutControl()
        }
    }
}

enum Brand {
    static let bg = Color(red: 10 / 255, green: 13 / 255, blue: 18 / 255)
    static let card = Color(red: 22 / 255, green: 27 / 255, blue: 36 / 255)
    static let accent = Color(red: 76 / 255, green: 141 / 255, blue: 255 / 255)
    static let muted = Color(red: 154 / 255, green: 166 / 255, blue: 183 / 255)
    /// Supporting hues for marks (the app's --color-ember, cyan, mint and violet).
    static let ember = Color(red: 255 / 255, green: 138 / 255, blue: 61 / 255)
    static let cyan = Color(red: 56 / 255, green: 214 / 255, blue: 232 / 255)
    static let mint = Color(red: 52 / 255, green: 211 / 255, blue: 153 / 255)
    static let violet = Color(red: 167 / 255, green: 139 / 255, blue: 250 / 255)
    static let start = URL(string: "liftsmith://start")!
    static let log = URL(string: "liftsmith://log")!
    static let add30 = URL(string: "liftsmith://add30")!
    /// Opens the app on Today and nothing else (ShortcutInbox ignores it): "See what's next" once today's workout is done.
    static let open = URL(string: "liftsmith://open")!
}

extension View {
    /// iOS 17 asks widgets for a container background; iOS 16 takes a plain one.
    @ViewBuilder
    func widgetBackground(_ color: Color) -> some View {
        if #available(iOSApplicationExtension 17.0, *) {
            containerBackground(color, for: .widget)
        } else {
            background(color)
        }
    }

    /// The home-screen widgets' surface (WidgetSurface), as the container background on iOS 17+.
    @ViewBuilder
    func widgetSurface() -> some View {
        if #available(iOSApplicationExtension 17.0, *) {
            containerBackground(for: .widget) { WidgetSurface() }
        } else {
            padding().background(WidgetSurface())
        }
    }
}

/// Home-screen widget colours: the app's light and dark tokens (globals.css), following the phone's appearance like
/// the Android widgets (values/colors.xml, values-night/colors.xml). The Live Activity keeps Brand.
enum Look {
    static let bg = Color(light: 0xF4F6F9, dark: 0x0A0D12)
    static let line = Color(light: 0xD3DAE3, dark: 0x1E2733)
    static let glow = Color(light: 0x1D4FC4, dark: 0x4C8DFF, lightAlpha: 0.16, darkAlpha: 0.3)
    static let card = Color(light: 0xFFFFFF, dark: 0x161B24)
    static let ink = Color(light: 0x0E1621, dark: 0xFFFFFF)
    static let muted = Color(light: 0x4B5868, dark: 0xB4BECC)
    static let faint = Color(light: 0x5C6876, dark: 0x9AA6B7)
    static let rest = Color(light: 0x8A96A6, dark: 0x5B6777)
    static let accent = Color(light: 0x1D4FC4, dark: 0x4C8DFF)
    static let onAccent = Color(light: 0xFFFFFF, dark: 0x06122A)
    static let mint = Color(light: 0x0A7350, dark: 0x34D399)
    static let cyan = Color(light: 0x0B6F80, dark: 0x38D6E8)
    static let ember = Color(light: 0xB24A00, dark: 0xFF8A3D)
    static let emberText = Color(light: 0xB24A00, dark: 0xFFB27A)
    static let emberSoft = Color(light: 0xB24A00, dark: 0xFF8A3D, lightAlpha: 0.09, darkAlpha: 0.14)
    static let violet = Color(light: 0x5F3FC4, dark: 0xA78BFA)
    static let violetText = Color(light: 0x5F3FC4, dark: 0xC9B8FF)
    /// The primary gradient (.btn-primary), blue to violet.
    static let gradient = LinearGradient(
        colors: [Color(light: 0x1D4FC4, dark: 0x5B9CFF), Color(light: 0x3A45C8, dark: 0x7F8BFF), Color(light: 0x5A3DC6, dark: 0x9B86FF)],
        startPoint: .topLeading, endPoint: .bottomTrailing)
    /// The space from the leading edge to a headline beside the logo, so lines under it line up.
    static let indent: CGFloat = 32
}

extension Color {
    init(light: UInt32, dark: UInt32, lightAlpha: CGFloat = 1, darkAlpha: CGFloat = 1) {
        func ui(_ hex: UInt32, _ alpha: CGFloat) -> UIColor {
            UIColor(red: CGFloat((hex >> 16) & 0xFF) / 255, green: CGFloat((hex >> 8) & 0xFF) / 255, blue: CGFloat(hex & 0xFF) / 255, alpha: alpha)
        }
        self.init(UIColor { $0.userInterfaceStyle == .dark ? ui(dark, darkAlpha) : ui(light, lightAlpha) })
    }
}

/// The app's background with a soft brand glow from the top-left, behind the logo (the app's .aurora), and a hairline
/// edge so the widget holds its shape on any wallpaper.
struct WidgetSurface: View {
    var body: some View {
        ZStack {
            Look.bg
            GeometryReader { g in
                RadialGradient(colors: [Look.glow, .clear], center: UnitPoint(x: 0.1, y: 0), startRadius: 0,
                               endRadius: max(g.size.width, g.size.height) * 0.9)
            }
            ContainerRelativeShape().strokeBorder(Look.line, lineWidth: 1)
        }
    }
}

/// The app mark (soft anvil with a one-plate loaded barbell, public/icon.svg; same shapes as scripts/make-icons.mjs).
struct LiftsmithMark: Shape {
    func path(in rect: CGRect) -> Path {
        var p = Path()
        for (x, y, w, h, r) in [(210.0, 286.0, 590.0, 48.0, 16.0), (268, 168, 88, 280, 16), (668, 168, 88, 280, 16)] {
            p.addRoundedRect(in: CGRect(x: x, y: y, width: w, height: h), cornerSize: CGSize(width: r, height: r))
        }
        p.move(to: CGPoint(x: 190, y: 470))
        p.addCurve(to: CGPoint(x: 214, y: 454), control1: CGPoint(x: 190, y: 460), control2: CGPoint(x: 200, y: 454))
        p.addCurve(to: CGPoint(x: 372, y: 444), control1: CGPoint(x: 292, y: 454), control2: CGPoint(x: 336, y: 444))
        p.addLine(to: CGPoint(x: 798, y: 444))
        p.addQuadCurve(to: CGPoint(x: 818, y: 464), control: CGPoint(x: 818, y: 444))
        p.addLine(to: CGPoint(x: 818, y: 536))
        p.addQuadCurve(to: CGPoint(x: 798, y: 556), control: CGPoint(x: 818, y: 556))
        p.addCurve(to: CGPoint(x: 650, y: 628), control1: CGPoint(x: 728, y: 556), control2: CGPoint(x: 676, y: 582))
        p.addLine(to: CGPoint(x: 640, y: 668))
        p.addLine(to: CGPoint(x: 720, y: 708))
        p.addQuadCurve(to: CGPoint(x: 736, y: 738), control: CGPoint(x: 736, y: 718))
        p.addLine(to: CGPoint(x: 736, y: 802))
        p.addQuadCurve(to: CGPoint(x: 716, y: 822), control: CGPoint(x: 736, y: 822))
        p.addLine(to: CGPoint(x: 308, y: 822))
        p.addQuadCurve(to: CGPoint(x: 288, y: 802), control: CGPoint(x: 288, y: 822))
        p.addLine(to: CGPoint(x: 288, y: 738))
        p.addQuadCurve(to: CGPoint(x: 304, y: 708), control: CGPoint(x: 288, y: 718))
        p.addLine(to: CGPoint(x: 384, y: 668))
        p.addLine(to: CGPoint(x: 374, y: 628))
        p.addCurve(to: CGPoint(x: 262, y: 550), control1: CGPoint(x: 356, y: 590), control2: CGPoint(x: 314, y: 566))
        p.addCurve(to: CGPoint(x: 190, y: 470), control1: CGPoint(x: 210, y: 534), control2: CGPoint(x: 190, y: 504))
        p.closeSubpath()
        let s = min(rect.width, rect.height) / 628
        return p.applying(CGAffineTransform(translationX: -190, y: -168)
            .concatenating(CGAffineTransform(scaleX: s, y: s))
            .concatenating(CGAffineTransform(translationX: rect.minX, y: rect.minY)))
    }
}

/// The logo in the brand gradient, for the top-left corner of every home-screen widget.
struct WidgetLogo: View {
    var size: CGFloat = 22
    var body: some View {
        LiftsmithMark().fill(Look.gradient).frame(width: size, height: size).widgetAccentable().accessibilityHidden(true)
    }
}

/// The logo and a widget's headline, the first row of every home-screen widget.
struct WidgetHeader: View {
    let title: String
    var lines = 1
    var body: some View {
        HStack(alignment: .center, spacing: 10) {
            WidgetLogo()
            Text(title).font(.headline.weight(.bold)).foregroundStyle(Look.ink).lineLimit(lines).minimumScaleFactor(0.7)
                .monospacedDigit()
            Spacer(minLength: 0)
        }
    }
}

/// A line with its mark in the logo's column: a symbol, or a call-coloured dot.
struct WidgetRow: View {
    let symbol: String?
    let tint: Color
    let text: String
    var colour: Color = Look.muted
    var lines = 2
    var bold = false
    var body: some View {
        HStack(alignment: .firstTextBaseline, spacing: 0) {
            Image(systemName: symbol ?? "circle.fill")
                .font(symbol == nil ? .system(size: 8) : .caption.weight(.semibold))
                .foregroundStyle(tint)
                .frame(width: 22)
            .padding(.trailing, Look.indent - 22)
            .accessibilityHidden(true)
            Text(text).font(bold ? .caption.bold() : .footnote).foregroundStyle(colour).lineLimit(lines)
        }
    }
}

/// The primary (gradient, play mark) or secondary (raised tile, check) widget button face.
struct WidgetButtonFace: View {
    let label: String
    let primary: Bool
    var body: some View {
        Label {
            Text(label).lineLimit(1)
        } icon: {
            Image(systemName: primary ? "play.fill" : "checkmark").font(.caption.weight(.bold))
        }
        .font(.subheadline.bold())
        .foregroundStyle(primary ? Look.onAccent : Look.ink)
        .frame(maxWidth: .infinity, minHeight: 44)
        .background {
            if primary {
                RoundedRectangle(cornerRadius: 14, style: .continuous).fill(Look.gradient)
            } else {
                RoundedRectangle(cornerRadius: 14, style: .continuous).fill(Look.card)
                    .overlay(RoundedRectangle(cornerRadius: 14, style: .continuous).strokeBorder(Look.line, lineWidth: 1))
            }
        }
        .widgetAccentable(primary)
    }
}
