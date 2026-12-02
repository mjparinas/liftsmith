---
name: Liftsmith
description: Dark, trustworthy strength training UI — Midnight Forge glass with Trust Cobalt accent
colors:
  bg: "#080b10"
  surface: "#10151d"
  raised: "#18202b"
  line: "#232d3a"
  ink: "#eef2f7"
  muted: "#94a1b2"
  faint: "#808c9d"
  primary: "#4c8dff"
  primary-light: "#1d4fc4"
  accent-2: "#8b7bff"
  accent-ink: "#06122a"
  btn-ink: "#06122a"
  forge-violet: "#a78bfa"
  rest-cyan: "#38d6e8"
  ember: "#ff8a3d"
  done-mint: "#34d399"
  warn: "#f5b544"
  bad: "#f0605d"
  gold: "#f2c14e"
  grad-a: "#5b9cff"
  grad-b: "#7f8bff"
  grad-c: "#9b86ff"
  light-bg: "#f4f6f9"
  light-surface: "#ffffff"
  light-raised: "#eaeef3"
  light-line: "#d3dae3"
  light-ink: "#0e1621"
typography:
  display:
    fontFamily: "Inter, Roboto, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "clamp(2rem, 6vw, 3rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
  screen-title:
    fontFamily: "Inter, Roboto, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  sheet-title:
    fontFamily: "Inter, Roboto, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  card-title:
    fontFamily: "Inter, Roboto, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.375
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Inter, Roboto, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  label:
    fontFamily: "Inter, Roboto, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "0.12em"
rounded:
  card: "20px"
  control: "1rem"
  pill: "999px"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2rem"
  gap-cards: "1rem"
  desk-col: "42rem"
  desk-btn: "25rem"
components:
  button-primary:
    backgroundColor: "linear-gradient(135deg, {colors.grad-a} 0%, {colors.grad-b} 55%, {colors.grad-c} 100%)"
    textColor: "{colors.btn-ink}"
    rounded: "{rounded.control}"
    padding: "12px 20px"
  button-secondary:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "12px 20px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "16px"
  chip:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "8px 14px"
  input:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "12px 14px"
---

# Design System: Liftsmith

<!-- impeccable:design-map -->
Name: Liftsmith
Colors: primary: primary #4c8dff; secondary: accent-2 #8b7bff; tertiary: warn #f5b544; neutral: bg #080b10; primary: primary-light #1d4fc4; primary: grad-a #5b9cff; primary: grad-b #7f8bff (+20 more in the sidecar)
Fonts: Inter (display, screen-title, sheet-title, card-title, body, label)
Spacing: xs 0.25rem, sm 0.5rem, md 1rem, lg 1.5rem, xl 2rem, gap-cards 1rem, desk-col 42rem, desk-btn 25rem
Radius: card 20px, control 1rem, pill 999px
North Star: "The Midnight Forge"
Rules:
- The One Accent Rule. Trust Cobalt (and its gradient) is the only brand accent on a screen; supporting hues are tints for marks and card glows, never body copy.
- The Status Means Status Rule. Mint, amber, and coral communicate recovery and feedback only — never pure decoration on core workout chrome.
- The Token Rule. Every colour is a CSS variable in `globals.css` with dark and light values; never hard-code a hex in a component.
- The One Title Scale Rule. Never invent heading sizes by hand — use `ScreenHeader`, `Section`, `Sheet`, or the shared title classes.
- The Tabular Numbers Rule. Any weight, rep, timer, or readiness figure uses tabular numerals.
- The No Touching Cards Rule. Two bordered rounded surfaces never sit closer than a visible gap (CI `e2e-gaps.mjs`).
- The One Primary Rule. Exactly one primary action per screen.
- The Soft Glass Rule. Prefer hairline + sheen + short shadow over large multi-layer drop shadows.
- The Calm Motion Rule. Springs and bursts are short; Lean mode and `prefers-reduced-motion` cut them.
- The Glass Tile Rule. Cards are rounded rectangles with sheen — not floating opaque blobs or hard Material cards.
Elevation:
- Card lift: inset 0 1px 0 var(--sheen-edge), 0 8px 24px -16px var(--shadow)
- Tinted card lift (same inset + coloured soft shadow): .card-tint with --tint.
- Primary glow: 0 10px 28px -10px
- Toast float: 0 8px 24px var(--shadow)
Don't:
- Don't hard-code hex colours in components.
- Don't use competitor names, art, or look-alikes; don't put emoji in app chrome.
- Don't add a second control that opens the same sheet/page already reachable on that screen.
- Don't animate for decoration during a set, or stretch desktop side-page buttons past 25rem.
- Don't invent purple-on-white, cream-serif wellness, or neon gamification for core workout UI.
Full: .impeccable/design-full.md (read a section when you need its detail)
