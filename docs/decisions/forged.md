# Forged (year story) and New Year challenge

Part of the decision record. [AGENTS.md](../../AGENTS.md) has the rules that apply to every change and the list of topics. Record decisions about this topic here, in the same change as the code.

Melvin, 2026-12-07: a Spotify-/Fitbod-Flex-style year experience with Liftsmith branding, Today entry, shareable web page, email, and a Dec–Jan commitment challenge.

## Decided

- **Name: Forged** (proper noun, same family as Forge Score). Title stamp **Forged 2026**; Today/email “Forged 2026 is ready”; code id `forged`; routes `#/forged/2026` and public `/forged/<id>/`. Quiet subtitle “Your year in lifting” is fine; never “Wrapped”, “Flex”, or another app’s name in UI or email.
- **Composition: training-log flipbook** (Impeccable surface roll, 2026-12-07) inside Midnight Forge: phone-width pages that turn, ruled glass pages, tabular display numbers, a thin **month ribbon** in the gutter (Jan–Dec labels; lit months had workouts; ember = best volume month). Same ribbon on every rich page — **not** page progress and **not** a story scrubber that fills ahead with the page index (“Page N of M” covers progress). Not Instagram segment bars as the lead metaphor (those stay an anti-reference).
- **Beats (≤7 + commit):** Cover → Showed up → Lifted → Signature lift (2026-12-07, only when there is a most-trained exercise) → Got stronger → Persona → Share summary → **separate** New Year challenge Join page. Every number page has one interpretive headline, not label+figure alone.
- **Today:** dismissible **card only** for the **first week** of the season (**26 Dec → 1 Jan**, `FORGED_HOME_DAYS`); no auto-open full-screen. Opening the story does **not** dismiss the card — ✕ does. After dismiss or that week ends, the New Year challenge card may own Today. The flipbook, Progress entry and Dec 27 email still use the longer season (**26 Dec → 14 Jan**).
- **Flipbook height** (Melvin, 2026-12-07: fill the viewport, keep room for Next): the log page grows to fill the screen above the tab bar and the Next page button, so there is no empty strip under a short card.
- **Liftsmith Coach stays off Forged** (2026-12-10): the kettlebell chip above the tab bar is hidden on the year story so it never covers Next page.
- **Eligibility:** rich story at **≥5** finished workouts in that calendar year; fewer get a short thin/empty Forged that points at training or the challenge.
- **Stats:** derived only (`forged.ts` on `recap` + month grids, best month, longest week-streak in year, top e1rm gains, persona). **No peer percentiles**, **no workout-calorie hero**. Personal metaphors (`likeA`) and Jan→Dec / prior-year volume stay.
- **Anti-visual:** Fitbod pink/red selection glow, heavy italic athletic display, yellow Top-% pills, neon card borders. Tokens only; light mode uses light tokens; desktop keeps a phone-width panel like the workout.
- **Share:** story share cards via ShareSheet; opt-in public `/forged/<id>/` from a sanitized snapshot (not the event log). The public page is the same flipbook as the app, and it ends on a summary with Try Liftsmith instead of publishing or joining the challenge. Privacy as [Sharing](sharing.md); under-18: no invite on links.
- **Public page** (Melvin, 2026-12-08: as interactive as the in-app flipbook): `/forged/<id>/` is a React page (`src/app/forged/[id]/page.api.tsx`, server build only) that plays `ForgedBook`. Scripts are allowed under the site's normal policy (the old no-script `SHARE_PAGE_CSP` on `/forged/` is gone, because it would block the book). A catalog exercise id in the snapshot powers the signature figure. Older links that lack the richer fields (days, monthly volume, muscles, from/to) still open, with those charts quiet until the lifter publishes the link again. `/api/forged/page/?id=` redirects to the page.
- **Email/push:** year branch on existing **`recap`** kind (once from **27 Dec**), opens `#/forged/Y`; teens allowed like monthly recap. Weekly tip appended when the feature ships.
- **New Year challenge:** **1 Dec → 31 Jan**, pick **4 / 8 / 12** workouts, late join still counts from Dec 1; `yearChallengeJoin` event; badge on completion. Replaces the old auto seasonal `new-year` (Jan 1–7, 3 workouts). Secret “train on 1 January” badge stays.
- **Lean / reduce-motion:** keep pages; cut count-ups, bursts, confetti, page-turn flourish.
- Free; pure web code so Android, iOS and the web get it together.

## Juice (Melvin, 2026-12-07: "kind of boring, not as exciting as our competitors … increase juiciness, delight, animations, confetti, counters, more graphics, animated graphs, our kettlebell mascot, 3D avatars, colours … even celebration or clapping sounds", then "interesting backgrounds")

The flipbook stays; every page now moves and shows more. This widens two earlier lines: the mascot appears on Forged (cover, bests, summary, a joined challenge), and applause is the one sound that isn't the mallet.

- **A backdrop per page** (`Backdrop` in `ForgedJuice.tsx`): a faint barbell-knurl cross-hatch on all of them, then rising embers over a forge glow (cover), a drifting dot grid (showed up), slowly turning weight plates (lifted), an aurora (signature lift), turning rays (got stronger), a spotlight with twinkles (persona) and stars (summary, challenge). Tokens only, CSS only (`fg-*` in `globals.css`), transforms and opacity so a phone's WebView stays smooth, `aria-hidden`.
- **Pages turn**: the page swings in from the side it came from and its lines arrive in turn (`fg-next`, `fg-prev`, `fg-seq`), with a soft page sound.
- **Numbers count up** (`Count`, `useCountUp`): workouts, hours, tonnage, the heaviest bar and each gain's percentage, with a climbing run of notes under the big ones.
- **Graphics from the same derive**: a dot for every day of the year, lit on days trained, month by month (`daysByMonth`, `DotCalendar`); volume by month as bars that grow, the best in ember (`MonthBars`); where the sets went, the top four muscles as bars that fill (`muscles`, `ShareBars`); each most-improved lift with its rank, start → end and a bar that grows (`GainRow`). Still no peer percentiles and no calories.
- **Signature lift**: the 3D figure (the lifter's own body and shape) doing the year's most-trained exercise. It sits under the page-turn areas, so it doesn't take drags; one WebGL figure, and never on the confetti page (see the note in `juice.ts`).
- **Persona reveal**: a medallion with a question mark and a drum roll for a second and a half, then the name springs in with the big confetti, the badge sound, applause and a celebrate haptic, once; a second visit shows it at once. Each persona has an icon.
- **Sparks** burst from the year on the cover and from the personal-best count; joining the New Year challenge gets confetti and applause.
- **Sounds** (`juice.ts`): `page`, `count`, `drum` and `applause` (filtered-noise claps made on the device, nothing downloaded). All follow the Sounds switch; the celebration ones are silent in Lean mode.
- **Fixed on the way**: the invisible page-turn areas covered the outer thirds of the Share, Copy link and goal buttons, so those pages now turn by swipe, arrow keys or their own buttons; Space on a focused button presses it instead of turning the page; month names follow the app's language.
- **Swipe back and Previous** (Melvin, 2026-12-08): a rightward swipe that starts on the left hit-zone still turns back (those zones are marked `data-page-turn` so they don't cancel the swipe); a visible **Previous page** sits beside Next once you're past the cover, and alone on Share / challenge. On the summary page **Forge the new year** is the primary button (Share and Copy public link stay as ghost actions under it). Summary tiles never truncate the lifted total — pound figures use the same short volume form as elsewhere (`fmtVolume`: 36.9k lb, 1.2M lb; kg still reads as tonnes via `fmtTonnage`).
- **Lean mode and reduced motion** keep every page and graphic, finished and still: no count-up, turn, embers, confetti or drum-roll wait.
- The public `/forged/<id>/` page plays this same juice (backdrops, count-ups, the dot calendar, charts, the signature figure, the persona drum-roll). Its last page is the summary plus Try Liftsmith. It does not publish a link and it does not join the New Year challenge.

## Built

Shipping in this change: derive (`forged.ts`), flipbook UI (`ForgedBook.tsx`, used by `Forged.tsx` and the public page), Today + Progress entry, New Year challenge join/progress + badge, story share cards via ShareSheet (`/w/<id>/`), opt-in public flipbook at `/forged/<id>/` (sanitized snapshot in `forgedPublic.ts`, `forgedLinks.ts`; the page is React, with the site's normal scripts), Dec 27 `recap` year email/push, locales, features, What’s new 0.63.4, weekly tip. Today card stays for the first week (✕ to dismiss); flipbook pages fill the viewport above Next.

## See also

[Growth](growth.md) item 5, [Delightful extras](delightful-extras.md), [Sharing](sharing.md), [Reminders and lifecycle messages](reminders-and-lifecycle-messages.md).
