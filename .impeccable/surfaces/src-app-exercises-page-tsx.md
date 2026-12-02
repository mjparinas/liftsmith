---
version: 1
slug: "src-app-exercises-page-tsx"
primary_target: "src/app/exercises/page.tsx"
related_targets: []
---

# Surface Brief: /exercises/ (`src/app/exercises/page.tsx`)

- **Scope:** Public exercise library index page (`/exercises/`).
- **Visitor mode:** Persuade + Read (evaluative library overview that proves Liftsmith's 3D form demos and muscle mapping immediately, then lets visitors browse 986 exercises by popular guides or muscle group).
- **Audience & job:** Lifters searching for exercise form cues, muscle targets, and alternatives, evaluating whether Liftsmith's library covers their lifts and gives clear 3D guidance.
- **Confirmed choices:** Add a hero image composition similar to `/features/` (`src/components/site/FeaturesView.tsx`) using real dark-mode app screenshots (`exercises.webp`, `exercise.webp`, `muscles.webp`) inside an asymmetric 2-column `max-w-6xl` hero with live library counts, one primary CTA (`Get today's workout`), and a quiet jump link to the popular guides.
- **Constraints:** Preserve Midnight Forge tokens (`DESIGN.md`), existing intro copy, links (`/muscles/`, `/equipment/`, `/exercises/vs/`), `ItemList` JSON-LD, popular guides and per-muscle sections, `seoPages.test.tsx`, `altText.test.ts`, `sitePerf.test.ts`, `e2e-gaps.mjs`, and WCAG 2.2 AA (`e2e-a11y.mjs`). No stock photography, no kickers above headings, no competing primary CTA in the first viewport, no nested cards.

## Direction contract

- **THESIS:** Pair the Exercise library heading and live scope with immediate visual proof of Liftsmith's real 3D form demo, in-app exercise list, and 3D muscle map — matching `/features/`'s Midnight Forge product-atlas hero and refusing a text-only index page with a boxed banner sitting between the title and the lifts.
- **OWN-WORLD:** Midnight Forge (`#080b10` void, `#10151d` surface, `#18202b` raised, `#232d3a` hairline, Trust Cobalt `#4c8dff` accent and radial top glow, blue-violet primary CTA, tabular numerals, dark device bezels with soft offset shadows).
- **STORY:** Within three seconds a visitor sees real 3D back-squat form guidance alongside the exercise list and 3D muscle map, grasps the scale of the library (986 exercises, 58 full guides, 18 muscle groups, equipment coverage), and either starts their workout in the app or jumps straight into the guides and muscle directory.
- **FIRST VIEWPORT:** Site breadcrumbs (`Liftsmith › Exercises`) sit above the hero at the top of `<main>`, matching Blog/Guides/Tools. Below them, an asymmetric 2-column hero inside `max-w-6xl` (`lg:grid-cols-[1.08fr_0.92fr]`): left carries extrabold H1 ("Exercise library"), concise intro with browse links, live inline count readout with semantic dots, one primary gradient CTA (`Get today's workout`), and a quiet anchor (`Browse lifts ↓`); right holds the staggered 3-screen composition of real app screenshots (`exercise.webp` foreground 3D back squat demo, `exercises.webp` left flanking list, `muscles.webp` right flanking 3D muscle map) over a soft Trust Cobalt radial wash, grounded by a hairline divider into the popular guides below.
- **FORM:** Asymmetric 2-column hero with staggered 3-screen real-app composition extending `/exercises/` directly from `/features/`; seed: none (pinned) "similar to the features page, add a hero image to https://www.getliftsmith.com/exercises/".
- **FINISH:** finish review disposition `ship` (2026-12-02); ordinary extension of Midnight Forge (DESIGN.md preserved); shipping rasters are pre-existing `public/articles/app/` WebPs with provenance sidecars
