---
target: Liftsmith coach floating icon and chat on Android phone
total_score: 24
max_score: 40
na_heuristics: 
p0_count: 1
p1_count: 3
target_identity: "file:C:\\Users\\mjpar\\.t3\\worktrees\\liftsmith\\t3-7916ef4a-6b5a3123066486be\\src\\components\\app\\CoachAiBubble.tsx"
target_fingerprint: "sha256:b7fe533e0a1b436ceaa394d5747e28e3bf75d3f1f94a565a2b77b0d0ca002fea"
target_path: "C:\\Users\\mjpar\\.t3\\worktrees\\liftsmith\\t3-7916ef4a-6b5a3123066486be\\src\\components\\app\\CoachAiBubble.tsx"
timestamp: 2026-12-09T04-37-30Z
slug: src-components-app-coachaibubble-tsx
closed: true
---
Method: dual-agent (A: 9e0a4ce3-c907-442d-82f3-f963e95fbf1d · B: e32d80b8-76d3-4ab2-93c4-dd6e36a96185)

#### Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 2 | Thinking + credits exist; FAB/minimized tab show no open/unread state; silent status refresh fails |
| 2 | Match System / Real World | 3 | Plain action labels work; credits/Pass vocabulary still mid-ask product economy |
| 3 | User Control and Freedom | 3 | Sheet close, Back, Minimize, Undo, No thanks; Undo expires; rediscovering 24px tab is weak |
| 4 | Consistency and Standards | 2 | Icon-only phone FAB vs labeled desktop launcher; human CoachChat has IME handling, AI chat does not |
| 5 | Error Prevention | 3 | Confirm-gated writes by default; up to 4 action cards invite mis-taps |
| 6 | Recognition Rather Than Recall | 2 | Icon-only kettlebell; Minimize hides coach into a sliver; confirm settings only in Settings |
| 7 | Flexibility and Efficiency | 2 | Try chips help once; no retry, follow-ups, or phone accelerators |
| 8 | Aesthetic and Minimalist Design | 2 | FAB fights Today Start; footer stacks disclaimer + credits + Minimize |
| 9 | Error Recovery | 3 | Plain error copy + Get Pro; model failure forces retype |
| 10 | Help and Documentation | 2 | Empty-state help once; no in-sheet path to confirm mode / share scopes |
| **Total** | | **24/40** | **Acceptable** |

#### Design Specificity Verdict

**LLM assessment**: Confirm cards and kettlebell avatar are Liftsmith. The Android launcher is still a generic floating chat FAB—round surface, icon-only, no AI mark—while desktop gets mascot + "Liftsmith coach". Minimized edge tab feels accidental. Specificity lives in write-gating and copy, not in the phone discover path.

**Deterministic scan**: CLI `impeccable detect` on CoachAiBubble / CoachAiChat / CoachAiSettings: 0 primary, 0 advisory (exit 0). Browser inject on /app/ welcome (Pixel 7 412×915) found 4 anti-patterns (`ai-color-palette`, `dark-glow`, `kicker-above-heading`, `radial-halo`) on setup chrome—not the coach surface (auth + unlock gates). Treat those as false positives for this critique.

**Visual overlays**: Injected on welcome/setup only; coach bubble never appeared. No reliable coach-surface overlay. Android device hub was off—no emulator captures.

#### Overall Impression

The confirm-gated action cards are the right product move. The Android path still fights gym one-handed use: keyboard likely covers the composer, the FAB competes with Start on Today, and Minimize nearly erases the feature. Biggest opportunity: make the phone entry and typing path as careful as the confirm cards.

#### What's Working
1. Confirm-gated ActionCards with plain labels + why + Apply / No thanks.
2. Mascot as in-thread coach identity.
3. Sensible hide rules (no tab bar / stretch / coaching chat; unlock after first workout).

#### Priority Issues
1. **[P0] Composer vs Android IME** — CoachAiChat lacks useKeyboardViewport (CoachChat/TeamChat have it). Fix: reuse keyboard viewport so composer rides the IME. Suggested: /impeccable adapt
2. **[P1] Dual primary on Today** — coach-ai-bubble at nav-h+5.5rem over Start (z-30). Fix: park/hide/raise while Start dock mounts. Suggested: /impeccable layout
3. **[P1] Minimized coach-ai-tab is 24×56** — under 48dp. Fix: ≥48dp peek or mini-FAB. Suggested: /impeccable audit
4. **[P1] Discoverability** — icon-only kettlebell; desktop is labeled. Fix: first-show chip / AI mark. Suggested: /impeccable onboard
5. **[P2] Confirm + credits overload** — up to 4 cards; monetization replaces composer. Fix: one pending action; Pass/Pro out of composer. Suggested: /impeccable distill

#### Persona Red Flags
**Casey**: FAB overlaps Start; 24px tab after Minimize; IME covers ask; Undo expires while app-switching.
**Jordan**: Mute kettlebell ≠ AI coach; ambitious try chips before trust; Minimize vs Close confusion.
**Sam**: Edge tab fails target size; timed Undo; missing IME viewport at large text; bobbing mascot vs reduced motion.

#### Minor Observations
- lsc.ai unused on bubble/header; Send size-11 vs Android 48dp; deny mode can leave pending actions unexplained; no badge when reply arrives while closed; 2000-char silent slice.

#### Questions to Consider
- If Start is sacred, why a permanent FAB in the same thumb cell?
- Should Minimize exist on phone?
- What is one-confirm-at-a-time when the model returns four actions?
- Is the kettlebell enough to say "AI that can change my plan"?
- Why does human coach chat get IME handling and Liftsmith coach does not?
