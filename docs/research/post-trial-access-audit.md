# Post-trial access audit (2026-12-04)

**Question:** Does Liftsmith already hold this competitor-gap line?

> Never move something free behind Pro, and keep history, export and logging open after a trial ends. That is where StrongLifts, Boostcamp, Caliber and Gymverse earned their one-star reviews.

**Verdict: mostly yes — and yes on the StrongLifts-style failure modes.** History, CSV/JSON export/backup, and Log set stay free after a trial or Pro ends. Fixed programs, routines, personal bests and unlimited history stay free. Soft nags exist (dismissible trial note, Pro tags, optional offer emails). The only clear “something that used to be free became Pro” case in the record is the 2026-11-12 advanced-stats rebalance (charts that the paywall already promised as Pro); history itself was not capped. No code bug found that locks out history, export or logging — nothing to patch in this audit.

Sources: [money.md](../decisions/money.md), [AGENTS.md](../../AGENTS.md) Free vs Pro, [`entitlements.ts`](../../src/lib/entitlements.ts), [`billing.ts`](../../src/lib/billing.ts), trial notes, workout/store paths, Settings export/backup, [`features.ts`](../../src/content/features.ts), and [competitor-audit-2026-12-04.md](./competitor-audit-2026-12-04.md) (copied here from the lifetime-pricing research worktree; `.xlsx` stays there).

---

## 1. Policy (what decisions promise)

### Free forever core (not trial-bait)

From [money.md](../decisions/money.md) and AGENTS.md:

| Promise | Where |
|---|---|
| Free logger, plate math, rest timer / live notification, fixed programs, one adaptive workout a week, Short on time, Health Connect / Apple Health, coach’s notes / reasons | money.md Free tier; `pro.free` catalogue line |
| **No limit on history**; personal bests, strength score, tonnage, 1RM calculator stay free | money.md Free vs Pro rebalance (explicit contrast with Hevy’s 3-month history cap) |
| **No cap on routines** | same |
| Without Pro: free program + logger stay free; adaptive/splits/recovery/coaching tools open the paywall | money.md “Without Pro” |
| Trial decline: “Not now, keep the free plan”; trial-ending reminder: “or do nothing and stay on the free plan” | money.md Trial; `rmd.trialEndsBody` |
| Being a coaching **client** stays free; coaching **clients** (trainer mode) is Pro | money.md; trainer-mode.md |
| Backup / CSV export anytime; import from other apps | features page (`backup`, `import` tier `free`); weekly-emails “Your data” |
| Offline-first event log — history lives on device and syncs; wipe only on sign-out / erase, not on Pro expiry | accounts-and-sign-in / sync architecture in AGENTS.md |

There is **no single sentence** in decisions that says “never move a free feature behind Pro” as a hard rule. Closest firm language:

- money.md: history and routines must not be capped (would fight offline-first).
- adaptive-options.md: basic automatic supersets “are never behind Pro”.
- sessions-with-parts.md: warm-ups / cool-downs / rehab / routines “are free today and stay free”.
- Lifetime-pricing research (sibling): “Promise **export** and free logger forever” / keeping free history/export after trial is the StrongLifts lesson — product intent, not yet a money.md bullet.

`PRO_FEATURES` in [`entitlements.ts`](../../src/lib/entitlements.ts) is the closed gate list. Anything not in that set is not `can()`-gated:

`adaptive`, `recoveryMap`, `advancedStats`, `adaptiveSplits`, `replan`, `plateauDetective`, `goalPlanner`, `healthReadiness`, `labs`, `cloudConnections`, `coaching`, `voiceAmy`.

History, export, backup, Log set, Start workout, fixed programs, routines are **not** in that list.

---

## 2. Code reality after trial / Pro ends

`hasPro()` ([`billing.ts`](../../src/lib/billing.ts)): while billing is live, Pro is the store entitlement (trial or paid) or account Pro (Stripe, lifetime grant, earned Pro, school, etc.), with 3-day offline grace past last expiry. When the entitlement goes inactive, `can(feature)` fails for every `PRO_FEATURES` entry. **Logging and data paths do not call `can()` / `hasPro()`.**

### (a) Open history — yes

- Progress › History calendar: [`History.tsx`](../../src/components/app/History.tsx) — no Pro import or gate; reads `stats.sessions` / events.
- Features catalogue: `bests`, `calendar-history`, `edit-history`, `log-past` are `tier: "free"`.
- Edit past workouts / Log past: no `can()` in EditWorkout / LogPast.
- money.md: “Personal bests, history … stay free”; “no limit on history”.

**What does lock (charts, not history):** Progress weekly sets-per-muscle and exercise trend charts use `can("advancedStats")` → locked card → `#/pro/stats` / `#/pro/lift` ([`Stats.tsx`](../../src/components/app/Stats.tsx), [`ExercisePage.tsx`](../../src/components/app/ExercisePage.tsx)). Totals, estimated max, standards comparison, PRs and the calendar stay usable.

### (b) Export / backup — yes

- Settings › Your data CSV: [`Settings.tsx` `DataGroup`](../../src/components/app/Settings.tsx) → `saveFile(…, setsCsv(…))` — no Pro check.
- Settings › Saving and backup JSON: [`Saving.tsx` `SavingSettings`](../../src/components/app/Saving.tsx) → `backupJson(…)` — no Pro check.
- Sign-out still offers a backup before wipe ([`signOutDevice.ts`](../../src/lib/signOutDevice.ts) / Account) — wipe is sign-out / erase, **not** trial end.
- [`exportData.ts`](../../src/lib/exportData.ts) is pure; entitlement-agnostic.

### (c) Log sets / finish workouts with free core — yes

- [`store/workout.ts` `logSet`](../../src/lib/store/workout.ts): no Pro check; writes set events via `afterLog` / `commit`.
- `start()`: no Pro check; needs a non-empty plan (free program or routine supplies one).
- Only Pro call on the workout path found: `replan` / taken-equipment (`can("replan")`). Short on time sheet itself stays free; the taken-equipment part is Pro (money.md).
- After lapse, [`applyAccess`](../../src/lib/store/plan.ts) parks the adaptive/split plan in `profile.proPlan` and sets `planSource` to `freeProgramFor(gym)` (classic 5×5 / dumbbell full body / calisthenics). Routines and coach programs are left alone. Lifter can still Start and Log set on the free program, a routine, or the weekly free adaptive chip (`freeAdaptive.ts` / `setTryAdaptive`).

Covered by [`App.test.tsx`](../../src/components/app/App.test.tsx): declining the trial lands on classic 5×5 with `proPlan` saved; recovery map locks; Pro restore brings adaptive back. Onboarding → log → finish path does not require Pro.

### Soft-locks after lapse (not StrongLifts-style lockouts)

| Behaviour | Gate | Blocks history / export / log? |
|---|---|---|
| Coach’s note “Your Pro trial has ended” + Get Pro back for ~2 weeks | `trialNotes.ts` / money.md; dismissible (“Got it”) | No — advice says “Today is on the free plan now” (`trl.ended.advice`) |
| Trial-ending push/email | `rmd.trialEndsBody`: keep Pro features **or do nothing and stay on the free plan** | No |
| Pro offer emails/pushes 3/17/31/59 days after | Off by default ([reminders-and-lifecycle-messages.md](../decisions/reminders-and-lifecycle-messages.md)) | No |
| ProTag + paywall on adaptive / recovery / Labs / cloud / advanced stats / coaching | `can()` + `#/pro/<from>` | No — feature locked, app usable |
| Cloud connections pause (“Paused · Resume with Pro”); Disconnect always works; 45-day catch-up when Pro returns | money.md; `connections.ts` pulls require `can("cloudConnections")` | No — Health Connect / Apple Health stay free |
| Labs switches ineffective without Pro (`labOn`) | AGENTS.md Labs | No |

No full-screen hard paywall that prevents opening the app, viewing past workouts, exporting, or logging a set was found.

---

## 3. “Moved behind Pro” risk

### Documented moves

| Change | Direction | Notes |
|---|---|---|
| **Advanced stats → Pro (2026-11-12)** | Free-in-practice → Pro | money.md: paywall already promised advanced stats while the app “gave [them] away”. Charts gated; **history / PRs / 1RM / tonnage / strength score stayed free**; explicitly **no** Hevy-style history cap. Closest cousin to competitor “formerly free” complaints — scoped to analytics charts, not the log. |
| Trainer mode out of Labs → `coaching` Pro (2026-11-12) | Labs → named Pro | **Being a client stayed free** (verified in money.md / entitlements / Trainer gates). |
| Cloud connections → Pro (same rebalance) | Clarified Pro | Health Connect / Apple Health / watch / music stay free. Pause, don’t delete. |
| Short on time → free; taken equipment stays Pro | Toward free | Opposite of clawback. |
| Basic auto-supersets | Stay free | adaptive-options.md forbids putting them behind Pro. |

### Ambiguous / easy-to-misread (not clawbacks of free forever)

- **Daily adaptive vs one free adaptive week:** adaptive was always the Pro headline; free gets `freeAdaptive` + bonus days, not full daily Pro. After trial, losing *daily* adaptive is expected, not “history locked”.
- **Labs:** always Pro-gated experiments; camera counting etc. vanish after trial — expected Labs behaviour.
- **Earned / school / invite Pro:** different from trial; when those expire, same free core remains.

### No evidence found of

- History truncated by age or count for free users.
- Export / backup / CSV requiring Pro.
- Log set / Start workout requiring Pro.
- Wiping the event log when a trial ends.
- Moving fixed programs or the logger behind Pro.

---

## 4. Gap list (what could still earn one-stars)

None are “history/export/logging locked” bugs. Residual review risk:

1. **Advanced-stats clawback narrative** — A lifter who used weekly sets / lift charts during trial (or early builds when charts were ungated) may say “you took my charts.” Mitigation already: locked cards stay visible with ProTag; history calendar and PRs remain. Optional: say explicitly in `pro.free` that history and export stay free (today’s line omits both words).
2. **Adaptive cliff after trial** — Today switches to a free fixed program (`applyAccess`). Copy already frames free plan; still feels like a downgrade. Fitbod-style “limited post-trial access” complaints can appear even when logging works.
3. **Cloud connections pause** — Strava/Oura/etc. stop syncing; “Paused · Resume with Pro” is honest but can read as data hostage if misunderstood. Disconnect works; phone Health stays free.
4. **Labs / Amy voice / recovery map / coaching tools** disappear after trial — expected Pro; still “I had this yesterday.”
5. **Trial-ended coach’s note for two weeks** — soft sell; dismissible. Keep it dismissible; don’t add blocking modals.
6. **Policy hard-rule missing** — Decisions imply “don’t pull history/export/logger,” but there is no money.md bullet that forbids moving *any* free feature behind Pro. Without that, a future rebalance could repeat StrongLifts/Boostcamp/Caliber/Gymverse patterns on a different surface.
7. **No automated regression** that asserts `can` never wraps `logSet` / `backupJson` / History (only behavioural App tests around free plan). A cheap entitlement test would lock the line in CI.

Competitor evidence (same-day audit): StrongLifts 364/408 low-star mentions paywall/value (losing access after earlier purchase); Boostcamp “previously accessible records and analytics moving behind Pro”; Caliber “access to previously free functions”; Gymverse “paywalls on formerly accessible actions.” Liftsmith’s failure mode to avoid is locking the **log and past work**, not gating daily adaptive.

---

## 5. Verdict and hold-firm checklist

**Mostly yes.** On the exact StrongLifts failure — history, export and logging closed after a trial — Liftsmith **already holds the line in both decisions and code**. After Pro/trial ends, the lifter keeps the event log, calendar history, CSV and JSON backup, Start workout, Log set, fixed programs, routines, one free adaptive week, Health Connect/Apple Health and coach’s notes. Pro features retreat to tagged paywall entry points; the free plan is the documented fallback (`applyAccess`, trial-ending copy). The partial “no” is: (1) advanced stats *were* pulled into Pro in a documented rebalance while history stayed free; (2) there is no explicit forever-ban on clawing back other free surfaces; (3) post-trial soft nags and the adaptive cliff can still annoy without blocking data.

### Hold-firm rules (keep)

1. **Never gate Log set / Start workout / finish workout on Pro.**
2. **Never cap or paywall history** (calendar, past sessions, edit/log past, PRs) — offline-first event log stays readable forever on the free plan.
3. **Never put CSV export, JSON backup or restore behind Pro.**
4. **Never wipe or tombstone local history because a trial or subscription ended** (wipe only on sign-out / erase / account delete, with backup offered).
5. **Do not move something already free and shipped for free users behind Pro** without Melvin’s explicit decision and a money.md note — especially logger-adjacent surfaces (routines caps, history windows, export). Advanced-stats-style moves need the same “what stays free” carve-out in writing.
6. **Keep `PRO_FEATURES` the only entitlement gate list**; new Pro items add a row there and a paywall line — do not sprinkle ad-hoc Pro checks on free paths.
7. **After lapse: free program + optional soft note, never a blocking paywall** before Today or the workout screen.
8. **Cloud connections may pause; never strand Health Connect / Apple Health; Disconnect always works; catch up when Pro returns.**
9. **Being a coach’s client stays free** even when coaching tools are Pro.
10. **Say it on the paywall:** free-always line should keep naming logger **and** (recommended) history + export so store reviews can quote the promise.

### Follow-ups done (same day)

1. Hold-firm bullet recorded in [money.md](../decisions/money.md).
2. `pro.free` names history with no limit plus CSV export and a backup file (all ten languages).
3. Regression: [`src/lib/postTrialAccess.test.tsx`](../../src/lib/postTrialAccess.test.tsx) (billing live, no entitlement → log set, export, History calendar).

No entitlement or paywall redesign. No lockout bug found to patch.
