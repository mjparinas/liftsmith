# Simulator

## Public practice page (Melvin, 2026-12-14)

Melvin requested an interactive Liftsmith showcase along the lines of [GridStreamr](https://www.gridstreamr.com/simulator#create) and the Tuned showcase. The site header, footer and Features page link to `/simulator/`. Navigation labels are translated in all ten site languages. The walkthrough is in English.

The simulator uses fictional lifters, gyms and workouts. Changes stay in memory. Only completed lesson IDs persist in the browser, under `liftsmith.simDone`. The simulator has no access to the visitor's Liftsmith account, paired devices or health records. Some features share a practice screen and a description. Sensors, integrations and other people’s activity are illustrated with sample data.

- The phone shows Today, Body, Progress, Friends and Awards, plus workouts, routines, settings and coaching. It uses the app's plate calculator and published exercise stills.
- The watch previews Wear OS, Apple Watch and Garmin, including wrist adjustments, Machine taken, rest and hold countdowns.
- Desktop shows the web layout, a routine builder and the L shortcut for logging a set.

## Lessons and feature links

The 12 lessons in `src/components/site/simulator/lessons.ts` point at controls with `data-sim-t`. Visitors can follow the highlights, use Show me for one step or play a demo. Back restores the previous snapshot. Show me can also restore a step after a visitor explores elsewhere.

- `/simulator/#create` and `/simulator/#lesson-create` open the routine and superset lesson. Other lessons use `#lesson-<id>`.
- `#go-<id>` opens a feature. `#conn-<id>` opens a connection. The searchable directory uses the same catalogue as `/features/`, with filters for tier and category.
- When the catalogue changes, update `src/components/site/simulator/targets.ts`. The simulator tests compare the IDs, check exercise images and walk every lesson. The website accessibility and layout scripts include this page.

The page is part of the public website. It has a sitemap entry and a social card at `public/og/simulator.jpg`. It adds no app release or version bump.
