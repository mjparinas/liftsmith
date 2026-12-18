# Speed

Melvin, 2026-11-13: "i'd like the app to be / feel as snappy and quick as possible."

## How it was measured

The static build (`npm run build:static`) served locally and driven by Playwright's Chromium on a 412 px phone,
with the CPU slowed 4× (about a mid-range Android phone). Two years of history were written straight into
IndexedDB first: four workouts a week, 20 sets each, plus a weigh-in, about 9,600 events. An empty account hides
every problem below, because the app's numbers are worked out from the whole event log every time.

| | Before | After |
| --- | --- | --- |
| Open the app to Today (two years of workouts) | 5.2 s | about 1.2 s |
| Open the app to Today (new account) | 0.5 s | 0.5 s |
| Progress tab | 2.9 s | 0.3 s |
| Back to Today | 2.8 s | 0.3 s |
| Log set, tap to paint | 260 ms | 160 ms (85 ms on a new account) |

## Rules

- **Engine code that reads the whole history must stay linear in it.** Anything that loops over weeks, days or
  sets and scans or sorts the whole event log inside the loop gets slow for exactly the lifters who use the app
  most. Sort once and slice by time (`setsOf` and `firstFrom` in `game.ts`).
- **Cache by the event list itself.** The store replaces `events` on every change and never edits it in place, so a
  `WeakMap` keyed on the array is a safe cache (`SORTED_SETS` and `PROGRESS` in `game.ts`). Never mutate the store's
  array.
- **One game result for the whole app.** `useGame()` (`Achievements.tsx`) shares one `game()` result between every
  caller (Today alone had four, plus the home screen widget and the earned-theme check in `App.tsx`, which now reads
  `useGame().achievements` through `unlockFrom` instead of counting achievements again). Its inputs are deferred
  (`useDeferredValue`), so a Log set paints before the game catches up.
- **The lock-screen look-ahead** (`aheadSteps`, `sessionAhead.ts`) works on this workout's sets plus other workouts'
  cardio distances only, because that's all `afterLog` and `sessionFields` read; a test checks the steps are the
  same with and without a long history.
- To check a change that touches history-wide code, seed a long history and time it, not only an empty account.

## One language at a time (2026-11-13)

Melvin picked it from the list. The six catalogues used to be one 3.5 MB script in the app's first load. Now:

- `scripts/locales.mjs` (`npm run locales`, run before `build` and `build:static`) writes one JSON file per language
  to `src/locales/gen/` (not committed) from the same catalogues. The source stays as it is, every language side by
  side in `src/locales/text/<prefix>.ts`.
- The app reads each language through `src/locales/load/<lang>.ts`, which re-exports the source; the production builds
  swap those for the JSON files (`turbopack.resolveAlias` in `next.config.ts`). Dev and tests read the source.
- `i18n.ts` keeps English loaded (the fallback) and loads another language the first time it's needed
  (`loadLanguage`). The first screen waits for it behind the loading screen (`languagePending`, `App.tsx`), so a
  French phone never flashes English; switching in Settings changes the words when the file arrives (a few
  milliseconds, it's on the device). Tests load every language at the start (`src/test/setup.ts`).
- Code that needs the English text whatever the language uses `english(key)` from `i18n.ts`; importing
  `@/locales/en` (or any catalogue) at run time in app code would bring every language back.

The app's first load went from 5.7 MB of script to about 2.7 MB.

## Battery saver for 3D figures (2026-11-13)

Melvin asked for "a slow phone mode" with a better name. **Settings › Look and feel › Battery saver for 3D figures**
(`profile.liteDemos`, `src/lib/liteDemos.ts`, off by default) draws the exercise demos and the recovery map at one
device pixel per CSS pixel (instead of up to two) and half the frame rate (15 instead of 30, 30 instead of 60 where
the figure can be turned). Shared web code, so Android, iOS and the web app get it together.

**The demo on the workout screen keeps moving during rest** (Melvin, 2026-11-17: "Don't pause the animation of the
model when resting"; it used to stand still between sets to save battery). It pauses only while a sheet covers it (How
to, swap, end workout) or the app is in the background, and the battery saver above still halves its frame rate.

## Maintenance check only where it matters (2026-11-13)

The maintenance proxy (`src/proxy.api.ts`) runs only on API routes and the server-drawn pages, not on every page,
because each page visit paid for a function call (about 70 ms, plus cold starts). Static pages stay up during
maintenance; they never read the database. Melvin chose this.

## Find gyms near you (2026-11-13)

Melvin: "Find a gym near me feels slow". The wait was the phone's position (up to 15 s on a cold fix, usually 1 to 3)
followed by three database trips in a row on the server (the rate limit, listed setups, real gyms; about 0.5 s warm,
1.3 s cold), and nothing on screen meanwhile but "Looking…". Now:

- **The last answer shows at once** (`lastNearby` in `src/lib/gymDirectory.ts`, kept a week in localStorage with its
  spot, already rounded to about 1 km like everything sent), with "Updating for where you are now…" under it.
- **The server is asked for the last spot while the phone finds its position**; when the new fix rounds to the same
  spot (most searches), that answer is used and the wait is the slower of the two rather than both in a row. A new
  spot asks again.
- **The server runs its three database trips at once** (`GET /api/gyms/`), and the answer stays in the phone's own
  cache for two minutes (`private`, because it carries the asking app's CORS header).
- **Two missing indexes**: each nearby gym's setup and club are looked up by place (`public_gyms.place_id`,
  `clubs.place_id`), which scanned both tables for each of up to a thousand gyms. They're made after COLUMNS adds
  those columns (`LATE_SCHEMA` in `db.ts`).
- A first search shows a skeleton of the map and list instead of a bare button.

## Today and Body read each lift once (2026-12-16)

Opening Today or Body with a long history re-read the whole event log once per lift. On two years of training
(about 10,000 events, 40 lifts) a desktop spent about 53 ms on Body's strength score and about 15 ms on Today's
coach's notes, and a mid-range phone several times that, because each lift sorted or scanned the log again
(`setEstimates` / `oneRm` on Body, `sessionsOf`, `layoff` and the plateau check on Today). Afterwards the same
history scores in about 2 ms and the notes in about 4 ms once stats are already derived.

`eventLog` in `src/lib/eventIndex.ts` walks a list once and keeps sets by exercise and session, health by
metric, weigh-ins, efforts and feedback. `dedupe` keeps its array the same way. The store replaces `events`
and never edits it, so the list is the cache key, as with `SORTED_SETS` in `game.ts`. A custom exercise
registered later changes the catalogue size, and the muscle-time cache used for coming back from a break
(`layoff.ts`) is built again. `eventIndex.test.ts` fails if scoring or grouping those lifts walks the log
more than once.

## The Body tab's figure (2026-12-17)

Melvin: "On my phone, clicking on the body takes 2 seconds to load, but the other screens load basically
instantly", still after the event index above. Body's own data work was never the cost (recovery and weekly sets
under 1 ms, the Health view about 15 ms on a desktop). Measured in Chromium with 16,000 events and the CPU slowed
6x, it was the 3D figure's first frame:

- **Barbell plates nobody saw.** The first frame of every new scene built all four bars' stamped plates and a
  dumbbell, even for the standing figure on Muscles and Health (no load). That is six 1024x1024 label canvases
  with blurred text, each read back from the GPU with `getImageData`: a flat 65 ms on a laptop GPU, about 2.3 s
  on a slow one (SwiftShader standing in for a phone GPU), on every visit because the scene is thrown away when the
  tab closes. `draw()` in `scene3d.ts` now builds plates only for a barbell, EZ or trap bar lift and dumbbell heads
  only for a dumbbell lift; `scene3dLoads.test.ts` fails if a standing figure makes a canvas again.
- **The tap looked frozen.** Once the 3D code was loaded, the scene was built and drawn before the new screen's
  first paint, so Today stayed on screen for the whole build. `afterPaint()` (`src/lib/afterPaint.ts`) lets the
  screen paint first in `Body3D` (`RecoveryMap.tsx`) and `LiftDemoCore`.

Repeat visits, 6x slower CPU: Body paints in about 30 ms (Muscles) and 50 ms (Health), was 330 and 300 ms; Progress
is about 105 ms. On the slow GPU, 25 to 50 ms, was about 2.4 s. The figure itself lands about 150 ms after the tap.

Left for later, smaller: every visit still makes a new WebGL context and builds every prop (kettlebells, bars, wheel)
and the figure's meshes (about 100 ms on a phone after the paint); keeping one renderer between visits and warming
shaders at idle (`compileAsync`) would cut that. Plate labels on the workout screen still use 1024 px canvases with a
`getImageData` pass that looks like a no-op (the texture is premultiplied); drawing them smaller and caching them at
module level would speed up barbell demos. The Health figure keeps redrawing at 30 fps for its heartbeat.

## Found and not done yet (ranked)

1. **All app screens are in one bundle** (about 1.1 MB). Loading rarely used screens (trainer, gyms, imports, tools)
   on demand would help the web app's first visit; inside the phone apps the files are local, so the gain is small.
2. **Vercel's per-route timings need Observability Plus**, which is off for the team, so slow API routes can't be
   ranked from production data. The app is offline first, so API speed only shows on Friends (already cached,
   [Friends](friends.md) "Loading fast") and sign-in.
