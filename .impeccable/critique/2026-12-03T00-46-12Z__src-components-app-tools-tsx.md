---
target: "Tools hub + sub-tools (#/tools)"
total_score: 26
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 3
p2_count: 2
target_identity: "file:/Users/melvinparinas/.t3/worktrees/liftsmith/t3-e4be8317-9b7f72665bb77ce9/src/components/app/Tools.tsx"
target_fingerprint: "sha256:48e09dea265a831a5ac094d5781709952987f16adb93c4cc212b416a740570f5"
target_path: /Users/melvinparinas/.t3/worktrees/liftsmith/t3-e4be8317-9b7f72665bb77ce9/src/components/app/Tools.tsx
timestamp: 2026-12-03T00-46-12Z
slug: src-components-app-tools-tsx
closed: true
---
# Critique: Tools hub + sub-tools

Method: dual-agent (A: 3569e416-6618-40e5-a777-7a95f4c4dde3 · B: ddc4331f-3af1-40b6-b4c8-04eedcaa52bd)

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 3 | Interval Start can sit under the tab bar; hub has weak place orientation |
| 2 | Match System / Real World | 3 | Gym language strong in tools; hub leads with TDEE/FFMI/DOTS acronyms |
| 3 | User Control and Freedom | 3 | Consistent ‹ Tools back; TDEE fat debounce lacks explicit undo |
| 4 | Consistency and Standards | 2 | Plate/Warmup skip ToolScreen; TDEE Off/On Chips vs Switch; reused icons |
| 5 | Error Prevention | 3 | BumpField clamps and gym-aware plate loads are solid |
| 6 | Recognition Rather Than Recall | 2 | 13 equal tools, no search/recents; acronyms force translation |
| 7 | Flexibility and Efficiency | 2 | No favourites or jump list for frequent gym tools |
| 8 | Aesthetic and Minimalist Design | 2 | Hub wall of equal cards; OneRm empty trends dominate; Interval stacks setup above Start |
| 9 | Error Recovery | 3 | Empty states point to Gyms / Add stats |
| 10 | Help and Documentation | 3 | Blurbs + glossary Info; hub does not expand acronyms |
| **Total** | | **26/40** | **Acceptable** |

## Design Specificity Verdict

**LLM:** Hub is category-interchangeable calculator directory. Sub-tools (especially PlateTool, Advice why-lines, gym-aware loads) are authored for Liftsmith.

**Deterministic scan:** `impeccable detect --json` on Tools.tsx + tools/ exited 0 with zero findings. No mechanical slop rules fired.

**Visual overlays:** Not available. Live detect.js injection blocked on production HTTPS by CSP (`script-src` self + hashes) and mixed-content (http://localhost:8400/detect.js). Preflight mutation worked; detector script never executed.

## Overall Impression

Operate craft shows up once you open a tool; the index wastes gym-floor attention. Biggest opportunity: turn `#/tools` into a sectioned launcher that puts rack tools first, and keep Interval Start above the tab bar.

## What's Working

1. PlateTool — gym-aware, large controls, PlateBar, clear "Each side".
2. Advice + why wiring matches product principles.
3. Shared ToolScreen / FieldRow / Figure grammar across most calculators.

## Priority Issues

### P1 — Hub is a 13-item wall with no IA hierarchy
Why: Gym jobs compete equally with desk nutrition. Fix: Section On the floor / Numbers / Body / Calm or promote 2–3 now tools. Suggested: layout, distill.

### P1 — Interval Start CTA can sit under the tab bar
Why: 240px Ring + Kind/Plan sections push Start below nav on phone. Fix: pin Start above --nav-h or compress first screen. Suggested: layout, harden.

### P1 — Gym-critical tools ranked mid-list after calories
Why: Operating context is the rack; hub leads with TDEE/Macros. Fix: Plate/Warmup/Interval first on phone. Suggested: layout, adapt.

### P2 — OneRm empty trends eat the operate task
Why: Empty "Trends appear here" above Try a set. Fix: lead with calculator; hide empty trends. Suggested: distill, clarify.

### P2 — Acronym-first hub labels + reused icons
Why: TDEE/FFMI/DOTS and shared layers/dumbbell icons hurt recognition. Fix: plain titles, unique icons. Suggested: clarify.

## Persona Red Flags

Casey: scrolls past nutrition for plates; Interval Start may be under nav.
Jordan: acronyms + double empty Macros cards feel broken.
Alex: no pin/recent/search across 13 tools.

## Minor Observations

Phone hub back is ‹ Progress; Plate/Warmup skip ToolScreen; Macros redundant missing-stats cards; Stretch/Challenges look like peer calculator rows.

## Questions to Consider

If Tools existed only to finish today's set faster, would TDEE still own row one?
Should the hub be a rack assistant or a grouped directory?
