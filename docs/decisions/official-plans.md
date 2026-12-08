# Official Plans library (Melvin, 2026-12-04; built)

Part of the decision record. [AGENTS.md](../../AGENTS.md) has the rules that apply to every change.

Melvin asked to close the named-programs gap (competitor audit / [named-programs-seeding-2026-12-04.md](../research/named-programs-seeding-2026-12-04.md)) by seeding ~StrengthLog scale without inventing a third marketplace product, and to add likes that pin favourites to the top, search, who-it's-for copy, and profile-aware ranking. Paid Stripe coach programs may be removed later; official content does not use them.

## What it is

- **~200 first-party plans** in `src/lib/officialPlans/` (workouts and multi-week programs), checked into the app — not UGC DB rows.
- Browse at `#/plans` (`OfficialPlans.tsx`): search, **quick tag filters** (glutes, chest, arms, legs, back, shoulders, full body, home, short sessions, muscle, strength, powerlifting), goal/level chips, **kind** (workout vs program), **days a week**, Fits my gym, sort **For you** / **Popular** / **New**. A card at the foot links to standing programs with built-in progression.
- Each card shows a **one-sentence description** (`about`), up to three **tags** from the plan's focus list, and the detail page keeps **Best for** (`forWhom`). Titles and copy stay generic — famous methodologies appear only in `aka` for search.
- **Like** (star) stores the plan id on `profile.likedPlans` (synced). Liked plans always rank at the top.
- **For you** soft-boosts by experience, training goal, sex-linked focus (glutes/legs vs chest/arms), age band (teens / 60+), priorities, schedule and gym equipment, on top of editorial **popularity** (trendy / high-demand plans such as glute and chest-and-arms blocks sit higher). Never hides valid results.
- **Free vs Pro:** a starter shelf is free; the rest needs Pro feature `planLibrary`. Classic built-in engines in `programs.ts` stay free and unchanged.
- Save days to the lifter's routines (`saveShared`). Progression stays the lifter's own.
- **Templates, not engines** (Melvin, 2026-12-17). Cards and the browse intro say **Template**; saving does not replace a standing program with built-in rules. Glossary `workoutTemplate` and Programs' **Built-in progression** badge keep the two apart.
- **No numbered filler** (2026-12-08). Every plan has its own title, content and Best for line; the "Full body variant N" padding to 200 is gone, replaced by named plans for hotel and minimal kit, machines, short sessions, coming back, arms, powerbuilding, push pull legs by equipment, dumbbells, glutes and more. Their equipment is read from each lift's own needs (`gearOf`), so Fits my gym is right. A test fails on a repeated or "variant" title. Old `/plans/full-variant-N/` URLs (all ten languages) permanently redirect to `/plans/` in `next.config.ts`.
- Famous methodologies appear only in `aka` for search matching — never as titles (same trademark rule as built-ins).
- **Public pages** at `/plans/` and `/plans/<id>/` in all ten site languages (`PlanView.tsx`, words in `src/locales/site/plan.ts`): every day listed, Best for, Free/Pro, FAQ, sitemap + hreflang. Plan titles/about stay English in v1; chrome is translated. Join opens `#/plans/<id>` in the app.

## Not this

- Coach recruiting / Phase 2 marketplace growth.
- Stripe-priced official content (apps cannot show unowned paid digital goods).
- Expanding built-in progression engines beyond the existing ~10.
- Printable `/plans/.../print/` pages (classic programs keep print PDFs; Official Plans open in the app).

## Code

`src/lib/officialPlans/*`, `OfficialPlans.tsx`, route `plans`, entitlement `planLibrary`, features page `official-plans`, site `PlanView.tsx` / `src/app/plans/`.
