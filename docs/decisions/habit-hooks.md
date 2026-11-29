# Habit hooks: Just 1 lift, Lock in next session, open-loop reminders, peak windows and identity notes (Melvin, 2026-11-28)

Part of the decision record. [AGENTS.md](../../AGENTS.md) has the rules that apply to every change and the list of topics. Record decisions about this topic here, in the same change as the code.

Five behavioral levers pointed strictly at helping lifters hit their own weekly goal (`daysPerWeek`), never past recovery or onto muscles marked Fatigued:

1. **Foot-in-the-door ("Just 1 lift")** (`src/lib/habits.ts` `pickOneLift`, `makeOneLiftPlan`, `shouldOfferOneLift`; `store/workout.ts` `startOneLift`, `expandWorkout`; `Today.tsx`, `Workout.tsx`):
   - Offered on Today when starting friction is high: low readiness (`recover`), low energy in today's check-in, weekly goal / streak at risk, 7+ quiet days, or a scheduled training day within 2 hours of (or past) the lifter's workout time. Never shown if already trained today or if today's plan has fewer than 2 exercises.
   - Picks the first compound lift from today's plan (capped at 3 sets, ~8–12 min) and holds the remaining exercises in `Active.keepGoing`.
   - After the last set of that first lift, the finished card offers a one-tap **"I'm warmed up — keep going (+N exercises)"** button that unfolds the rest of the plan seamlessly, while **"Finish workout"** remains one tap away with the weekly goal day already counted.
2. **Explicit pre-commitment ("Lock in next session")** (`Profile.nextCommit`, `NextUp.tsx`, `Today.tsx`, `messages.ts`, `reminders.ts`):
   - `NextUpCard` (on Done and Today's Done view) includes a one-tap **Lock in {day} {time}** toggle stored on `Profile.nextCommit` (`{ at, setAt }`, synced across devices, cleared automatically when a workout finishes on or after that day).
   - On the locked-in day, Today shows a subtle **Locked in for {time}** chip, and the phone's push reminder uses the lifter's own commitment (*"You locked in 18:00 — You locked this in on Sunday — the bar is waiting."*).
3. **Goal-gradient & Zeigarnik "open loops" in reminders** (`closestOpenLoop` in `habits.ts`, `openLoopLine` in `reminders.ts`, `messages.ts`):
   - On push reminders for today or tomorrow (never stale days far out), when no streak warning overrides it, surfaces the single closest milestone today's planned workout can close: a lift mastery star reachable within today's planned sets, a workout/set achievement badge 1 session away, or 1 workout left to hit the weekly goal.
4. **Peak-window framing** (`peakWindow` in `habits.ts`, `insights.ts`, `reminders.ts`, `messages.ts`):
   - Honest readiness urgency instead of guilt: when a lifter has trained in the last 14 days (2+ workouts total), hasn't trained today, still needs days for their weekly goal, and at least two big muscles are 95%+ recovered, surfaces *"Peak window today"* in Coach's notes (suppressed when any warning note is active) and as a fallback push reminder body on today's reminder.
5. **Identity labeling** (`identityPattern` in `habits.ts`, `insights.ts`):
   - Reflects real, earned consistency patterns back as identity in Coach's notes (`good` tone, stable id per week): a 4+ week consecutive weekday chain (*"Monday lifter — You haven't missed a Monday in 4 weeks"*), a 3+ week weekly-goal run (*"3-days-a-week lifter"*), or a 70%+ morning (<10:00) or evening (17:00+) habit across the last 10 workouts.

Pure web code (plus existing local notifications on Android and iOS), so Android, iOS and the web get it together. Free for every lifter.
