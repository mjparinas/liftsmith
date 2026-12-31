# Mid-workout set adjustment

Part of the decision record. [AGENTS.md](../../AGENTS.md) has the rules that apply to every change and the list of topics. Record decisions about this topic here, in the same change as the code.

## What we found (2026-12-04)

Competitor gap analysis flagged Alpha Progression-style within-workout retargeting as the gap most worth closing. A search of the engine, workout store, progression and decision docs found **no equivalent**:

- **Between sessions**, `progression.ts` already moves weight and reps from the last workout (double progression, feedback, effort).
- **Within a workout**, `afterLog` in `store/workout.ts` only (a) loaded the next ramp step when a program's `setTargets` differ set to set, or (b) for straight sets, kept whatever weight and reps the lifter dialled in on the set just logged. A miss that the lifter entered as fewer reps therefore pre-filled the next set with those lower reps, and a hard set never dropped the weight for sets still to come.
- Closest cousins: warm-up ramps, program percentage ladders, "Short on time" mid-workout replan, Machine taken swaps, and post-exercise feedback that only moves the **next** session. None retarget remaining sets of the same exercise from how earlier sets in this session went.

## What it does

After a working set is logged, if more sets of the **same exercise** remain, the next unlogged set(s) adapt from how that set went (`src/lib/midAdjust.ts`, called from `afterLog`):

- **Miss by 2+** (reps or timed seconds vs the planned target): one loadable step lighter for the rest, reps/time restored to the planned target, with a plain why (`note.midMiss` / timed and bodyweight variants).
- **Plenty left (2+ over)** at the planned weight: one more rep (or a little longer for timed), capped at the lifter's rep range; **at the top of the range, weight goes up one step and reps return to the bottom** (`note.midEasy` / `note.midEasyUp` / timed variants) — the same shape as between-session double progression.
- **Hit, or miss by one**: weight stays; the next set's reps go back to the planned target (so a dialled-down miss doesn't leave the next set pre-filled short).
- **Lifter already chose a different weight** for the set just logged: that weight is kept when they hit or only missed by one (their override wins). A miss by 2+ or a harder effort rating still drops one step from what they actually lifted (safety).
- **Effort / RIR during rest** (Melvin, 2026-12-04): when the lifter rates how the set felt (`rateEffort`), the next set of that exercise is re-aimed if they haven't nudged the steppers since the card was pre-filled. Two or more reps easier than the planned RIR bumps like a crush; one or more harder drops like a miss (`note.midEffortEasy` / `note.midEffortHard`).
- **Next exercise** (Melvin, 2026-12-04; muscle-aware targeting 2026-12-30): when an exercise finishes, `pickNextAdjustIndex` (`midAdjust.ts`) first looks for the earliest untouched (`setsDone === 0 && !midNudged`) exercise in the plan that **shares a primary or secondary muscle** with the finished lift (`sharesMuscle`, even past an unrelated superset partner or leg lift in between), and nudges it via `midAdjustNext` (hard → a step lighter or fewer reps; easy → +1 rep, or weight up at the top of the range; `note.midNextHard` / `note.midNextEasy` / `note.midNextEasyUp`). When nothing left shares a muscle, an easy signal stays local (no cross-muscle bump), while a hard signal eases the next untouched exercise only when whole-session fatigue is indicated (a hard compound lift, or 2+ finished exercises running hard in this session). Each upcoming exercise is nudged at most once before its first set (`PlanItem.midNudged`). Warm-ups on the nudged lift keep their ramp; the working target is what changed. Program ramps, cardio and rehab stay alone.
- **Program ramps** (`setTargets` where the next planned weight or reps already differ from the set just done): left alone — the program owns within-session progression.
- **Warm-ups, bonus drop/rest-pause sets, cardio, AMRAP/challenge last sets, rehab parts**: left alone.
- **Timed sets / cardio wording**: uses dedicated timed keys; no "reps in the tank".

The plan item's remaining `setTargets` (or straight `target`) and its `target.note` update so the workout screen's why line (`workoutWhy`) and the lock-screen / watch ahead payloads (`sessionAhead`, which already runs `afterLog`) stay consistent. No extra tap during a set: Log set still logs what is on the steppers; the next set is pre-filled; the why shows under the target between sets. `Active.midSnap` remembers the last auto-fill so an effort rating doesn't stomp a lifter override.

## Free vs Pro

Free. It is how suggested targets behave during any workout that has them (adaptive, free adaptive day, routines, straight-set programs). It does not move a free behaviour behind Pro.

## Platform

Pure web code in the engine and workout store, so Android, iOS and the web app get it together. Watches and the lock-screen notification follow because they step through `afterLog` / the ahead copy.

## Code

- `src/lib/midAdjust.ts` — pure suggestion from the logged set, effort bias, finished-exercise signal, next-exercise nudge, exercise, gym and profile.
- `src/lib/store/workout.ts` `afterLog` / `rateEffort` — apply same-exercise and next-exercise adjusts; effort re-aims during rest when the card is untouched.
- Notes in `src/locales/text/note.ts` (`note.midMiss`, `note.midEasy`, `note.midEasyUp`, `note.midEffort*`, `note.midNext*`, timed/bodyweight variants).
