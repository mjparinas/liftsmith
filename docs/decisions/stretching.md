# Stretching

Melvin asked on 2026-11-11: "add all kinds of different stretches, this should be available either before or after the workout. maybe add suggested stretches based on the muscle groups being worked out that day. users can choose to skip it or not. they should also be able to select stretches from a library and do them adhoc (not necessarily during a workout day)", and then "the stretch library should include 3d examples as well".

## The library

- **61 stretches** in `src/lib/stretches.ts`, two kinds:
  - *Warm-up moves* (`warm`, 30): dynamic stretches and drills for before lifting (marching, jumping jacks, arm circles, leg swings, lunge with a reach, toy soldiers, side lunges, downward dog pedal, 90/90 hip switches, hip circles, band pass-throughs, wall slides, chin tucks, …). Some raise the pulse (`pulse`); a warm-up starts with one.
  - *Cool-down holds* (`cool`, 31): static stretches for after a workout or a rest day (doorway chest, cross-body shoulder, overhead triceps, child's pose, cobra, pigeon, figure-four, half-kneeling hip flexor, butterfly, wall calf, downward dog, couch stretch, frog, deep squat hold, sleeper, standing side bend, chin-to-armpit neck stretch, wrist extensor, bent-knee calf, …), 30 to 45 seconds, per side where it's one-sided.
- **Every app muscle has at least one of each kind** (a test checks), so a warm-up or cool-down can cover any day.
- Each stretch has its muscles (`for`), a dose (hold seconds or reps, `eachSide`) and any kit it needs (`needs`: bands, a pull-up bar, a bench). Suggestions leave out what the gym can't do; the library shows everything.
- The general warm-up's drills (the old `warmupRoutine.ts`) became the first 18 warm-up moves and kept their `warm.*` text. Everything else is `str.*` (`src/locales/text/str.ts`), in all six languages.
- Stretches are **not** exercises: they aren't in `EXERCISES`, the generator or the exercise browser, so the two libraries grow without touching each other (agreed with the exercise-library thread, 2026-11-11).

- **Gap review, 2026-11-26** (Melvin: "go through the stretching library, are we missing any other common stretches?"). Hips, shoulder mobility, the neck, wrists and the soleus were thin. Melvin picked 13 to add: 90/90 hip switches, standing hip circles, band pass-throughs (needs a band), wall slides and chin tucks as warm-up moves; couch stretch, frog, deep squat hold, sleeper, standing side bend, chin-to-armpit neck stretch, wrist extensor and bent-knee calf as holds. Two on the first list were already here under other names and were swapped for hip circles and chin tucks: open book (the warm-up's open-book rotations) and the Cossack squat (side lunges, which borrow its motion). Not added (offered, not picked): happy baby, lizard, puppy pose, wall biceps, heel drop off a step, kneeling shin stretch. The couch stretch, sleeper and bent-knee calf are drawn on the left (`DRAWN_LEFT`).

## 3D demos

- Every stretch plays on the same 3D figure as the exercises (male or female from Settings; name only without GPU WebGL). Motions are in `src/lib/demo/stretchMotions.ts`: 53 of their own, and eight that are the same movement as an exercise borrow its motion (band pull-aparts, dead hang, bodyweight squat, glute bridge, dead bug, side lunge, wall slides, deep squat hold).
- The demo is asked for `stretch:<id>` (`demoId`), so a stretch and an exercise with the same id ("glute-bridge") can't collide; the engine asks `stretchMotion` first. The stretch's muscles light up on the figure.
- Floor and front-to-back stretches show side-on (`stretchView`); the rest keep the three-quarter view.
- `stretchMotions.test.ts` checks every stretch on both bodies through its whole cycle: limbs keep their length, hands and feet reach their targets, nothing goes through the floor.

## Where it shows

- **Before a workout:** Today's "Warm up first" chip opens the warm-up for today's plan (`#/stretch/warmup`). Settings › Workout › *Warm up before every workout* (off by default) makes Start open it first. Either way it's a list with a reason under each stretch, a Start button and **Skip and start lifting**; the end screen's button is Start workout. If a workout is already running, Start workout returns to that session instead of starting another (`start` in the store leaves an active workout alone). A cool-down opened over a workout that isn't in its cool-down part returns to the workout instead of ending it. Off by default because Start must stay one tap for everyone else ("Focus on the workout").
- **After a workout:** Done shows a *Cool down* card for the muscles just trained (`#/stretch/cooldown`). Settings › Workout › *Offer a cool-down* (on by default) hides it.
- **Rest days:** Today's rest-day card offers *Stretch today* (`#/stretch/rest`): holds for what trained in the last two days, or the whole body.
- **Any day:** a *Stretch library* card on Today (under the plan, every day but during a workout; Melvin, 2026-11-14: "Can you add it on today") and Progress › All tools › *Stretch library* (`#/stretch`). Filter by kind and muscle, tap a stretch for its demo and how-to (and *Do this one*), or tick several and *Start*. Picks stay for the session.
- Suggestions are about five minutes (eight on a rest day), seeded by day, picked to cover the most of the day's muscles. The lifter can drop any before starting.

## The player

- One stretch at a time: the figure, the name, why it's there, a countdown, how to do it, Pause and Next, and what's next. One-sided stretches split the time and say "Switch sides" halfway. Rep moves get about three seconds a rep.
- **Get ready** (Melvin, 2026-11-17: "Should give stretches a few seconds between each one for users to get ready"). Before every stretch, the first one included, and before the second side of a one-sided stretch, a short countdown shows the stretch (name, figure, how to) with "Get ready" and the seconds in cyan, so the lifter can get into position before the hold starts. The last three seconds tick like the end of rest; Start now begins the hold at once, and Pause and Next work as in the hold. Settings › Workout › *Get ready time*: Off, 3, 5 (default) or 10 seconds (`training.stretchReady`, missing means 5; `readySeconds` in `stretches.ts`). The lock screen and watches count the get-ready time and then the hold as two timer phases. The "about N min" length of a routine doesn't count it.
- Sounds and haptics from the shared set (a switch-on pair for switching sides, the log pair for the next stretch, the goal-done run at the end). **The screen stays on for the whole routine** (Melvin, 2026-11-17: "Stretching routines should keep the screen on"): the player holds `keepAwake` and asks again when the app comes back to the front, like the workout screen. In the Android and iOS apps `keepAwake` goes through the native `ScreenAwake` plugin (the window's keep-screen-on flag in `ScreenAwakePlugin.java`, the idle timer in `ScreenAwakePlugin` in `DelightPlugins.swift`), because the browser's Screen Wake Lock isn't in every WebView; the web uses the Screen Wake Lock. That also keeps the workout screen, fitness tests and the interval timer on in the apps. A polite live region names each new stretch and side for screen readers; the countdown is a `timer`.
- Finishing saves a `stretch` event (moment, ids, seconds), which syncs like any other event. Nothing reads it yet; it's there for streaks or insights later.

## The figure shows the side named (Melvin, 2026-11-17)

Melvin: "Lying twist stretch says left side and right side but you do them both at the same time", and "for stretches like standing quad stretch, it says stretch left side the animation should be left side then when it switches to right side so should the animation". Two fixes:

- **Lying twist:** both knees used one mirrored knee pole, so they fell apart, one to each side, which looked like both sides at once. Now both poles point the same way and both knees fall to the one side together.
- **Every one-side stretch mirrors itself.** Each motion is drawn on one side (`drawnSide` in `stretchMotions.ts`: the side being stretched or worked; the right for most, the left for the wall calf stretch and the kneeling hip flexor stretch). The player asks for `demoId(id, "L")` on Left side and `demoId(id, "R")` on Right side, and `mirrorMotion` flips the other one (z negated, left and right joints swapped, roll, turn and props mirrored). The library and other previews show the motion as drawn. Borrowed exercise motions (dead bug, the lateral lunge) already go both ways in one rep and aren't mirrored. A new one-side stretch drawn on the left goes in `DRAWN_LEFT`; `stretchMotions.test.ts` checks every one-side stretch mirrors exactly, the twist's knees go to the named side and the standing quad stretch lifts the named leg.

## Why lines

Every suggested stretch says why (AGENTS.md "Every recommendation says why"), from `stretchWhy`: a pulse raiser "raises your heart rate", a warm-up move "readies today's muscles: …", a cool-down hold "worked today: …", a rest-day hold "trained in the last two days: …", and a library stretch "stretches: …". The muscle list goes after a colon so no language needs agreement with it.

## Search

The library has a search box like the exercise browser's (PR #185), using the same `fold()` so accents and case don't matter (`searchStretches` in `stretches.ts`). Every word typed must match the stretch's name in the app's language or English, or a muscle it's for. It combines with the kind and muscle chips, and a search that finds nothing says so. Typing is optional: the chips alone narrow the list.

## Platforms

Shared web code: Android, iOS and the web app get the same screens. The only native code is `ScreenAwake` (above), on both phones.

## Public stretching library (2026-12-27)

The website publishes all 61 stretches at `/stretches/<slug>/`, with an index at `/stretches/`, ten body-area collections (such as `/stretches/hips/`) and five warm-up routines (before squats, bench press, deadlift, running and overhead press), in all ten site languages. `src/lib/stretchLibrary.ts` holds the public slugs and extra notes; `src/lib/seoAdditions/stretches.ts` registers the sitemap routes and reuses existing preview cards. Each stretch page shows the app's translated instructions, muscles and dose, plus equipment, position, tips, common mistakes, a 3D demo, related stretches and a link to the app's library (`/app/#/stretch`). English pages add two notes specific to each stretch; the other languages use translated position and body-area tips. Seven stretches that share an exercise's movement fall back to that exercise's still without 3D; the others show their name. The words around them are in `src/locales/site/stretches/`. The stretching blog posts, muscle pages, exercise pages and both footers link into the library. `src/components/site/stretchLibrary.test.tsx` checks unique slugs, routes, translations, links and metadata.

Without a GPU, every public stretch page shows a still: the matching exercise's still for the seven stretches that share its movement, and `public/stills/stretch-<id>.webp` for the rest, drawn by `scripts/og-images.mjs --missing`.

## Follow-ups

- The library's muscle chips and the exercise browser's are two copies of the same row; pull them into one shared component if a third place needs it.
