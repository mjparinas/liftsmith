# Forged (year story) and New Year challenge

Part of the decision record. [AGENTS.md](../../AGENTS.md) has the rules that apply to every change and the list of topics. Record decisions about this topic here, in the same change as the code.

Melvin, 2026-12-07: a Spotify-/Fitbod-Flex-style year experience with Liftsmith branding, Today entry, shareable web page, email, and a Dec–Jan commitment challenge.

## Decided

- **Name: Forged** (proper noun, same family as Forge Score). Title stamp **Forged 2026**; Today/email “Forged 2026 is ready”; code id `forged`; routes `#/forged/2026` and public `/forged/<id>/`. Quiet subtitle “Your year in lifting” is fine; never “Wrapped”, “Flex”, or another app’s name in UI or email.
- **Composition: training-log flipbook** (Impeccable surface roll, 2026-12-07) inside Midnight Forge: phone-width pages that turn, ruled glass pages, tabular display numbers, a thin **month ribbon** in the gutter (Jan–Dec labels; lit months had workouts; ember = best volume month). Same ribbon on every rich page — **not** page progress and **not** a story scrubber that fills ahead with the page index (“Page N of M” covers progress). Not Instagram segment bars as the lead metaphor (those stay an anti-reference).
- **Beats (≤6 + commit):** Cover → Showed up → Lifted → Got stronger → Persona → Share summary → **separate** New Year challenge Join page. Every number page has one interpretive headline, not label+figure alone.
- **Today:** dismissible **card only** in the Forged window (**26 Dec → 14 Jan**); no auto-open full-screen. After the card is dismissed or the story has been opened once, the New Year challenge card may own Today.
- **Eligibility:** rich story at **≥5** finished workouts in that calendar year; fewer get a short thin/empty Forged that points at training or the challenge.
- **Stats:** derived only (`forged.ts` on `recap` + month grids, best month, longest week-streak in year, top e1rm gains, persona). **No peer percentiles**, **no workout-calorie hero**. Personal metaphors (`likeA`) and Jan→Dec / prior-year volume stay.
- **Anti-visual:** Fitbod pink/red selection glow, heavy italic athletic display, yellow Top-% pills, neon card borders. Tokens only; light mode uses light tokens; desktop keeps a phone-width panel like the workout.
- **Share:** story share cards via ShareSheet; opt-in public multi-page `/forged/<id>/` from a sanitized snapshot (not the event log). Privacy as [Sharing](sharing.md); under-18: no invite on links.
- **Email/push:** year branch on existing **`recap`** kind (once from **27 Dec**), opens `#/forged/Y`; teens allowed like monthly recap. Weekly tip appended when the feature ships.
- **New Year challenge:** **1 Dec → 31 Jan**, pick **4 / 8 / 12** workouts, late join still counts from Dec 1; `yearChallengeJoin` event; badge on completion. Replaces the old auto seasonal `new-year` (Jan 1–7, 3 workouts). Secret “train on 1 January” badge stays.
- **Lean / reduce-motion:** keep pages; cut count-ups, bursts, confetti, page-turn flourish.
- Free; pure web code so Android, iOS and the web get it together.

## Built

Shipping in this change: derive (`forged.ts`), flipbook UI (`Forged.tsx`), Today + Progress entry, New Year challenge join/progress + badge, story share cards via ShareSheet (`/w/<id>/`), opt-in public multi-page flipbook at `/forged/<id>/` (sanitized snapshot in `forgedPublic.ts`, `forgedLinks.ts`, CSS radio pages, no scripts), Dec 27 `recap` year email/push, locales, features, What’s new 0.63.0, weekly tip.

## See also

[Growth](growth.md) item 5, [Delightful extras](delightful-extras.md), [Sharing](sharing.md), [Reminders and lifecycle messages](reminders-and-lifecycle-messages.md).
