# Fresh starts: a clean slate and an easier first week after a break or a short month (Melvin, 2026-11-29)

Part of the decision record. [AGENTS.md](../../AGENTS.md) has the rules that apply to every change and the list of topics. Record decisions about this topic here, in the same change as the code.

Idea 5 of the "get lifters training more often" list (Melvin picked 1, 3, 5 and 6 on 2026-11-29): "a 'clean slate' note and an easier first week after a break or on the 1st of the month". Coming back should feel like a new start, not a debt. Built on what was already there: lighter loads after a break (`layoff.ts`, since 2026-11-09), the 7, 14, 21 and 30-day comeback reminders and the 14 and 21-day win-back emails (`messages.ts`, left as they were so the sibling reminder threads don't collide), and Just 1 lift ([Habit hooks](habit-hooks.md)).

Code: `src/lib/freshStart.ts` (rules), `insights.ts` (the notes), `store/plan.ts` `replan` (the easier plan), `why.ts` (the reasons), `FreshStart.tsx` (Today's chip and sheet), text in `src/locales/text/fs.ts` (all ten languages). Tests in `freshStart.test.ts`.

## After a break

- **A break** is 10 days or more with no lifting workout (`BREAK_DAYS`, the same gap `layoff.ts` uses for lighter weights, so the two agree). Only sets count: workouts from other apps and 30-day challenge days don't end a break.
- **Clean slate** (a Coach's note, `info`, id `fresh-break-<last workout before the break>`): "{n} days since your last workout. Nothing to make up: this week starts fresh," and what the easier week does. No button: the week is already on.
- **The easier week** is automatic and lasts seven days (`EASY_DAYS`) from the first workout back, or from today while the lifter hasn't come back yet, so the first workout back is always eased. It never asks the lifter to make up missed sets.

## The start of a month

- On the first three days of a month (`MONTH_DAYS`, the lifter's own clock), a lifter who trained before last month began and did under 75% of their weekly goal last month (`SHORT_SHARE`; goal = days a week × the month's weeks) gets **New month, clean slate** with last month's count and **Ease me in this week**. A month that met the goal gets nothing ("nothing is shown when nothing needs doing"). A lifter coming back from a break sees the break's note instead, never both.
- Ease me in is opt-in, because a lifter who trained a little last month may want to push. It saves `Profile.freshStart = { at }` (synced like the rest of the profile) and turns the easier week on for seven days from the tap.

## What the easier week changes

- Each lifting exercise: **one set fewer, never under two** (a 2-set exercise stays at 2), **every set 2+ reps in reserve** (`EASY_RIR`; a higher target is kept), and **no challenge or AMRAP set**. The day's call can't be Push, the same rule as pregnancy mode. Weights are left to `layoff.ts`, which already starts about 10% lighter per week missed (at most 30%) and builds back over three sessions, so loads have one source.
- It applies to the adaptive plan and the built-in programs. **Saved routines, coach programs and a physio's rehab routine run as written**, and a deload week is already easier, so it's left alone. Rehab and cardio parts beside the lifting aren't touched.
- **Every change says why**: each eased exercise's set line on Today and under the target during the workout is "a set fewer and 2+ reps in reserve for an easier week" (`fs.why.sets`). Today shows an **Easier week · N days left** chip only while today's plan is actually eased; it's the one control that opens the sheet explaining the week, with **Train as usual**. After a break that saves `{ at: <the break's id>, off: true }`, so it holds for that break only and the next break eases again; after Ease me in it clears the choice.
- It never changes the weekly goal, the streak or XP: a workout in the easier week counts like any other.

Pure web code, so Android, iOS and the web get it together. Free for every lifter, not behind an unlock (a new lifter has no break to come back from).
