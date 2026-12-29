# Plan my week: days, times and gym, quoted back in the reminders (Melvin, 2026-11-29)

Part of the decision record. [AGENTS.md](../../AGENTS.md) has the rules that apply to every change and the list of topics. Record decisions about this topic here, in the same change as the code.

Melvin picked it from the list of ways to get lifters training more often (idea 1, 2026-11-29): "Plan my week: you pick your days, time and gym, and reminders quote your plan back to you". A commitment device used openly: the lifter writes the plan, the app only repeats it. No guilt-trips, no shaming and no count of missed days, and the same words for everyone (teens included).

## What the lifter sees

- **Today's card** (`WeekPlanCard` in `PlanWeek.tsx`, with the side cards). Once there's a finished workout, a week with no plan gets an offer: Plan my week (Plan next week on the last day of the lifter's week) and Not this week, which hides the offer on this device until the next week (`liftsmith.planWeekDismissed`, wiped on sign-out with the other `liftsmith.*` keys). With a plan, the card shows today's time and gym (or how many days are planned), one chip per planned day (ticked once trained, today highlighted, the state also in words for screen readers), Change (the card's one way into the sheet) and, when today's plan is at another of the lifter's gyms and nothing's been trained today, **Use {gym} today**, which sets the active gym so the plan fits that gym's equipment.
- **The sheet** (`PlanWeekSheet`): This week / Next week chips, then the week's seven days in the lifter's week order. Each day is a switch; a picked day gets a − / + time (15-minute steps, 06:00 to 21:00, the hours a reminder may go out) and, with more than one gym, gym chips. No typing. Days already gone can't be picked. A line under the chips says where the pre-fill came from (the saved plan, last week's plan moved on a week, or the training days and workout time at the active gym), and one line says how the count sits against the weekly goal: none, under ("A lighter week is fine when life is busy"), the goal, or over ("Leave a rest day between hard sessions"). **Commit to this plan** saves it; Clear removes the week's plan.

## Data

- `Profile.weekPlans` (`WeekPlan[]`: `week` is the local midnight of the week's first day by Settings › Workout preferences, `days` are `{ at, gymId?, gym? }`, `setAt` is when it was saved). The gym's name is kept with the day so the reminders and the email can say it without the gym list. It syncs with the profile (last write wins), so every device shows the same plan. Only this week and next are kept; saving drops older weeks (`savePlan`). Changing Monday ↔ Sunday regroups planned days by the week that holds each calendar day (`rekeyPlans`), so a Sunday-start Sunday stays with the previous Monday week and the Monday after it with the next. Launch, a restored backup and a synced profile regroup the same way. `planFor` regroups too, so a plan still stored under the other start still matches, and a Sunday-only plan is not treated as this Monday week. Today's session is also found by calendar day across stored plans.
- Pure functions in `src/lib/weekPlan.ts` (`draftPlan`, `toggleDay`, `stepTime`, `savePlan`, `planDays`, `offerPlan`, `nextPlanned`, `planReminders`), tested in `weekPlan.test.ts`.

## Reminders

- `planInput` (`reminders.ts`) sends `weekPlan` (`planReminders`: the planned weeks, every session in them with its gym's name, the newest `setAt`) to the planner on both channels, and the email subscription carries it to the server (`extras` in `src/server/reminders.ts` checks its shape and drops it when malformed).
- In `plan()` (`messages.ts`), **a planned week replaces the usual training days**: reminders come only on planned days, at each day's planned time, titled "Your plan: 07:30 at Iron Works" (or "Your plan: 07:30 today") with the body "Your week, as you planned it on Sunday: Tuesday and Thursday." A streak warning still takes the body when one applies. The missed-workout nudge and the rehab reminder read the planned days in that week too, so an unplanned day never counts as missed. Weeks without a plan are unchanged.
- **Precedence on a day:** a Lock in next session time (habits.ts) first, then the planned session, then (from the sibling thread "Send reminders at usual training time") the learned usual time, then the picked workout time.
- **Email:** the first morning of a planned week, the weekly email lists the plan day by day ("As you planned it: Tuesday 07:30 at Iron Works and Thursday 07:30 at Iron Works.") instead of the training days. That's the web's version, since the web has email reminders only.
- **What's next on Done** (`nextUp.ts`) and Just 1 lift's "scheduled day" read the plan as well (`nextPlanned`, `planWeekdays`), so Lock in offers the next planned session.

## Parity

Pure web code on the existing local notifications (`@capacitor/local-notifications` on Android and iOS) and the existing email reminders, so Android, iOS and the web get it together. No native code. Free for every lifter.
