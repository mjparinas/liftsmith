---
version: 1
slug: "src-components-site-featuresview-tsx"
primary_target: "src/components/site/FeaturesView.tsx"
related_targets: ["src/components/site/FeaturesExplorer.tsx"]
---

# Surface Brief: /features/ (`src/components/site/FeaturesView.tsx`)

- **Scope:** Public features catalog and compatibility page (`/features/` in all 10 site languages).
- **Visitor mode:** Persuade + Read (evaluative product showcase with complete 179-feature reference and compatibility table).
- **Audience & job:** Lifters, coaches, and athletes comparing Liftsmith against their current tracker or checking Free vs. Pro, platform support (Android, iPhone, web), watches, health apps, and Bluetooth gear.
- **Confirmed choices:** Real dark-mode app screenshots per category (no stock photography); full structural upgrade with hero visual proof, compact sticky wayfinding and Free/Pro/Labs + keyword filter, sticky chapter layouts with screens, denser scannable feature index keeping all 179 features visible, and polished compatibility table.
- **Constraints:** Preserve Liftsmith's Midnight Forge tokens (`DESIGN.md`), all 10 languages, all feature/group/connection anchor IDs (`#newest`, `#works-with`, `#<group.id>`, `#f-<id>`, `#c-<row.id>`), `features.test.ts`, `altText.test.ts`, `e2e-gaps.mjs` (no touching bordered cards), and WCAG 2.2 AA (`e2e-a11y.mjs`). No stock photos, no kickers above headings, no section numbers, no nested cards.

## Direction contract

- **THESIS:** Replace a monotonous 179-card spec dump with a visual product atlas where every chapter is anchored by a real Liftsmith app screen gliding beside an open, hairline-separated feature ledger — refusing the SaaS wall-of-identical-cards and 3-row pill-cloud defaults.
- **OWN-WORLD:** Midnight Forge (`#080b10` void, `#10151d` surface, `#18202b` raised, `#232d3a` hairline, Trust Cobalt `#4c8dff` accent and blue-violet primary CTA, semantic tier tints in mint/cyan/violet/ember), sleek dark device bezels with offset shadows, tabular numerals, and drawn 2px stroke icons.
- **STORY:** Within three seconds a visitor sees Liftsmith's real workout, readiness, and 3D recovery screens, grasps that most of the 179 features are free, filters by Free/Pro/Labs or keyword if desired, verifies their watch or health app in the compatibility table, and clicks Start free.
- **FIRST VIEWPORT:** Site breadcrumbs (`Liftsmith › Features`) sit above the hero at the top of `<main>`, matching Blog/Guides/Tools. Below them, an asymmetric 2-column hero inside `max-w-6xl`: left carries extrabold H1 ("Every Liftsmith feature"), concise intro with live tier breakdown, one primary gradient CTA (`Start free`), and a quiet anchor to the compatibility table; right displays a staggered 3-screen composition of real app screenshots (`workout.webp` foreground, `today.webp` and `muscles.webp` flanking). Directly below sits the single-row sticky filter and category bar.
- **FORM:** Sticky-rail visual product atlas with live tier/keyword filtering and unified Newest showcase; chosen directly from user's pinned answers (real screenshots per category, full structural upgrade, all 179 features visible); seed:84fa11e215ce5b2b.
- **FINISH:** finish review disposition `ship` (2026-12-02); ordinary extension of Midnight Forge (DESIGN.md preserved); shipping rasters are pre-existing `public/screens/` + `public/articles/app/` WebPs
